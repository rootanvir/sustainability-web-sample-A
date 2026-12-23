# Sample A - Cargill-inspired editorial website

Self-contained AKIJ Resource ESG & Sustainability sample. No dependencies or install step are required.

## Run

From this folder (`sample-a-cargill`):

```powershell
npm run dev
```

Open **http://127.0.0.1:4181/**.

- Default port: **4181**
- Use another port if needed:

  ```powershell
  $env:PORT = 5181; npm run dev
  ```

- Requires Node.js 18 or newer. `npm install` is not needed because there are no dependencies.
- `npm start` is an alias for `npm run dev`.
- If Windows PowerShell blocks `npm.ps1` ("running scripts is disabled on this system"), run `npm.cmd run dev` instead, or use Command Prompt.

## Deploy on Vercel

The folder is ready to deploy as a static site plus one serverless function:

- `vercel.json` - disables framework/server auto-detection (`framework: null`), keeps security headers, and registers `api/contact.js`.
- `api/contact.js` - Vercel serverless version of `POST /api/contact` (same validation, honeypot, origin check and rate limiting as `server.mjs`).
- `.vercelignore` - keeps `server.mjs`, `.data` and docs out of the deployment.

Deploy with the Vercel CLI (`vercel --prod`) or by importing the Git repo; no build command or output directory is needed.

> On Vercel the project filesystem is read-only. Contact submissions are written to `/tmp` (ephemeral) and printed to the function logs, so they will not survive cold starts. For durable storage, connect a database, Vercel Blob/KV, or an email service inside `api/contact.js`.

Locally, `npm run dev` / `server.mjs` still works unchanged and saves submissions to `.data/contact-submissions.jsonl`.

## What is inside

- `index.html`, `styles.css`, `app.js` - the Sample A website (hash-based router, no build step)
- `assets/` - this site's own copy of images, video, fonts, PDFs, shared CSS and JS
- `server.mjs` - zero-dependency static server plus the local contact form endpoint (`POST /api/contact`)
- Contact form submissions are saved locally to `.data/contact-submissions.jsonl`
# sustainablie-web-sample-A
