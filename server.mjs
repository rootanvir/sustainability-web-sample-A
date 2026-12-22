import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const PORT = Number(process.env.PORT || 4181);
const HOST = process.env.HOST || "127.0.0.1";
const DATA_DIR = path.join(ROOT, ".data");
const CONTACT_INBOX = path.join(DATA_DIR, "contact-submissions.jsonl");
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const ALLOWED_CATEGORIES = new Set(["General enquiry", "Grievance", "Whistleblowing", "Supplier concern", "Community concern"]);
const rateBuckets = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-resource-policy": "same-origin",
  "cross-origin-embedder-policy": "require-corp",
  "x-permitted-cross-domain-policies": "none",
  "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
};

const BLOCKED_ROOT_FILES = new Set(["server.mjs", "start.cmd", "readme.md", "package.json", "package-lock.json", ".gitignore"]);

function sendText(req, res, status, text, extra = {}) {
  const body = Buffer.from(text, "utf8");
  const headers = {
    ...SECURITY_HEADERS,
    "content-type": "text/plain; charset=utf-8",
    "content-length": body.length,
    "cache-control": "no-store",
    ...extra
  };
  res.writeHead(status, headers);
  if (req.method === "HEAD") res.end();
  else res.end(body);
}

function sendJson(req, res, status, payload, extra = {}) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  const headers = {
    ...SECURITY_HEADERS,
    "content-type": "application/json; charset=utf-8",
    "content-length": body.length,
    "cache-control": "no-store",
    ...extra
  };
  res.writeHead(status, headers);
  if (req.method === "HEAD") res.end();
  else res.end(body);
}

function cleanSingleLine(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function cleanMessage(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]+/g, "").trim().slice(0, max);
}

function clientKey(req) {
  return (req.socket && req.socket.remoteAddress) || "local";
}

function rateLimited(req) {
  const key = clientKey(req);
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(key, recent);
    return { limited: true, retryAfter: Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return { limited: false, retryAfter: 0 };
}

function handleContact(req, res) {
  const host = req.headers.host || "";
  const origin = req.headers.origin || "";
  const expectedOrigin = "http://" + host;
  const sameOrigin = origin === expectedOrigin;
  const missingOriginTrusted = !origin && req.headers["sec-fetch-site"] === "same-origin";
  if (!sameOrigin && !missingOriginTrusted) {
    sendJson(req, res, 403, { ok: false, error: "Request blocked." });
    return;
  }

  const contentType = req.headers["content-type"] || "";
  if (!/^application\/json\b/i.test(contentType)) {
    sendJson(req, res, 415, { ok: false, error: "Unsupported content type." });
    return;
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    sendJson(req, res, 413, { ok: false, error: "Message is too long." });
    return;
  }

  const limit = rateLimited(req);
  if (limit.limited) {
    sendJson(req, res, 429, { ok: false, error: "Too many messages. Please try again later." }, { "retry-after": String(limit.retryAfter) });
    return;
  }

  let raw = "";
  let bytes = 0;
  let tooBig = false;
  req.on("data", (chunk) => {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      tooBig = true;
      return;
    }
    raw += chunk.toString("utf8");
  });
  req.on("end", () => {
    if (tooBig) {
      sendJson(req, res, 413, { ok: false, error: "Message is too long." });
      return;
    }
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      sendJson(req, res, 400, { ok: false, error: "Invalid request." });
      return;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      sendJson(req, res, 400, { ok: false, error: "Invalid request." });
      return;
    }

    const honeypot = cleanSingleLine(body.website, 200);
    if (honeypot) {
      sendJson(req, res, 200, { ok: true, id: "received" });
      return;
    }

    const name = cleanSingleLine(body.name, 120);
    const contact = cleanSingleLine(body.contact, 200);
    const rawCategory = cleanSingleLine(body.category, 80);
    const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "General enquiry";
    const message = cleanMessage(body.message, 4000);
    if (message.length < 10) {
      sendJson(req, res, 400, { ok: false, error: "Please include a message of at least 10 characters." });
      return;
    }

    const record = {
      id: "MSG-" + Date.now().toString(36) + "-" + crypto.randomBytes(3).toString("hex"),
      receivedAt: new Date().toISOString(),
      category,
      name,
      contact,
      message
    };
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.appendFileSync(CONTACT_INBOX, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 0o600 });
    } catch {
      sendJson(req, res, 500, { ok: false, error: "Message could not be saved." });
      return;
    }
    sendJson(req, res, 201, { ok: true, id: record.id });
  });
  req.on("error", () => {
    if (!res.headersSent) sendJson(req, res, 400, { ok: false, error: "Invalid request." });
  });
}

const server = http.createServer((req, res) => {
  const method = req.method || "GET";

  let url;
  try {
    url = new URL(req.url || "/", "http://localhost");
  } catch {
    sendText(req, res, 400, "Bad request\n");
    return;
  }

  if (url.pathname === "/api/contact") {
    if (method !== "POST") {
      sendJson(req, res, 405, { ok: false, error: "Method not allowed." }, { allow: "POST" });
      return;
    }
    handleContact(req, res);
    return;
  }

  if (method !== "GET" && method !== "HEAD") {
    sendText(req, res, 405, "Method not allowed\n", { allow: "GET, HEAD" });
    return;
  }

  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    sendText(req, res, 400, "Bad request\n");
    return;
  }

  if (rel.includes("\0")) {
    sendText(req, res, 400, "Bad request\n");
    return;
  }

  rel = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!rel) rel = "index.html";

  const segments = rel.split("/");
  if (segments.some((segment) => segment === ".." || segment.startsWith("."))) {
    sendText(req, res, 403, "Forbidden\n");
    return;
  }
  if (BLOCKED_ROOT_FILES.has(rel.toLowerCase()) || /\.(mjs|cmd|md|json)$/i.test(rel)) {
    sendText(req, res, 404, "Not found\n");
    return;
  }

  let target = path.resolve(ROOT, rel);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
    sendText(req, res, 403, "Forbidden\n");
    return;
  }

  try {
    const st = fs.statSync(target);
    if (st.isDirectory()) target = path.join(target, "index.html");
  } catch {}

  fs.readFile(target, (err, data) => {
    if (err) {
      sendText(req, res, 404, "Not found\n");
      return;
    }
    const ext = path.extname(target).toLowerCase();
    const headers = {
      ...SECURITY_HEADERS,
      "content-type": MIME[ext] || "application/octet-stream",
      "content-length": data.length,
      "cache-control": "no-store"
    };
    res.writeHead(200, headers);
    if (method === "HEAD") res.end();
    else res.end(data);
  });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Run with another port, for example PORT=${PORT + 10} npm run dev`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, HOST, () => {
  console.log(`AKIJ ESG - Sample A (Cargill-inspired): http://${HOST}:${PORT}/`);
});
