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

## What is inside

- `index.html`, `styles.css`, `app.js` - the Sample A website (hash-based router, no build step)
- `assets/` - this site's own copy of images, video, fonts, PDFs, shared CSS and JS
- `server.mjs` - zero-dependency static server plus the local contact form endpoint (`POST /api/contact`)
- Contact form submissions are saved locally to `.data/contact-submissions.jsonl`
# sustainablie-web-sample-A
