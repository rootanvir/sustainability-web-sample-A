"use strict";

/**
 * Vercel Serverless Function: POST /api/contact
 *
 * Mirrors the validation logic in server.mjs (used for local `npm run dev`).
 * On Vercel the project filesystem is read-only (except os.tmpdir(), which is
 * ephemeral), so submissions are written to /tmp for the lifetime of the
 * instance and logged to the Vercel function logs.
 */

const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const ALLOWED_CATEGORIES = new Set([
  "General enquiry",
  "Grievance",
  "Whistleblowing",
  "Supplier concern",
  "Community concern"
]);
const rateBuckets = new Map();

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
  "content-security-policy":
    "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
};

function sendJson(res, status, payload, extra = {}) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "content-type": "application/json; charset=utf-8",
    "content-length": body.length,
    "cache-control": "no-store",
    ...extra
  });
  res.end(body);
}

function cleanSingleLine(value, max) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanMessage(value, max) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]+/g, "")
    .trim()
    .slice(0, max);
}

function clientKey(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || "local";
}

function rateLimited(req) {
  const key = clientKey(req);
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(key, recent);
    return {
      limited: true,
      retryAfter: Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000)
    };
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return { limited: false, retryAfter: 0 };
}

function isSameOrigin(req) {
  const origin = req.headers.origin || "";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (!origin) {
    return req.headers["sec-fetch-site"] === "same-origin";
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      return Promise.resolve(req.body);
    }
    const raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
    return Promise.resolve(JSON.parse(raw));
  }

  return new Promise((resolve, reject) => {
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
        const err = new Error("too_big");
        err.code = "TOO_BIG";
        reject(err);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error("invalid_json");
        err.code = "INVALID_JSON";
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { ok: false, error: "Method not allowed." }, { allow: "POST" });
    return;
  }

  const contentType = req.headers["content-type"] || "";
  if (!/^application\/json\b/i.test(contentType)) {
    sendJson(res, 415, { ok: false, error: "Unsupported content type." });
    return;
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    sendJson(res, 413, { ok: false, error: "Message is too long." });
    return;
  }

  if (!isSameOrigin(req)) {
    sendJson(res, 403, { ok: false, error: "Request blocked." });
    return;
  }

  const limit = rateLimited(req);
  if (limit.limited) {
    sendJson(
      res,
      429,
      { ok: false, error: "Too many messages. Please try again later." },
      { "retry-after": String(limit.retryAfter) }
    );
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err && err.code === "TOO_BIG") {
      sendJson(res, 413, { ok: false, error: "Message is too long." });
      return;
    }
    sendJson(res, 400, { ok: false, error: "Invalid request." });
    return;
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    sendJson(res, 400, { ok: false, error: "Invalid request." });
    return;
  }

  const honeypot = cleanSingleLine(body.website, 200);
  if (honeypot) {
    sendJson(res, 200, { ok: true, id: "received" });
    return;
  }

  const name = cleanSingleLine(body.name, 120);
  const contact = cleanSingleLine(body.contact, 200);
  const rawCategory = cleanSingleLine(body.category, 80);
  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "General enquiry";
  const message = cleanMessage(body.message, 4000);
  if (message.length < 10) {
    sendJson(res, 400, {
      ok: false,
      error: "Please include a message of at least 10 characters."
    });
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

  // Vercel only allows writes to /tmp (ephemeral). The console log keeps the
  // submission visible in the Vercel dashboard function logs.
  try {
    const inbox = path.join(os.tmpdir(), "contact-submissions.jsonl");
    fs.appendFileSync(inbox, JSON.stringify(record) + "\n", { encoding: "utf8" });
  } catch {
    // Ignore write failures: /tmp is best-effort storage on serverless.
  }
  console.log("[contact]", JSON.stringify(record));

  sendJson(res, 201, { ok: true, id: record.id });
};
