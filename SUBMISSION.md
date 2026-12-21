# ReportLens — Devpost submission text (SLAY HACKS, deadline Dec 26, 2026 03:30 IST)

**Project name:** ReportLens
**Tagline:** Your lab report, in plain Hindi/English — values flagged, doctor questions ready, never a diagnosis.

## Inspiration
Lab reports in India arrive as dense tables of numbers. Families Google each value
one by one, panic at red flags, and reach the doctor without knowing what to ask.
ReportLens turns that table into plain words in the language people actually speak
at home.

## What it does
- Upload a photo/scan of a lab report (OCR runs in your browser via Tesseract.js,
  nothing is uploaded) or paste the report text.
- A deterministic parser recognises 25 common CBC / LFT / KFT / lipid / thyroid /
  glucose / vitamin tests, including aliases (SGPT→ALT, FBS, Hb).
- Each value is flagged low / normal / high against a baked-in reference-range
  table and explained in plain English or Hindi (one-tap toggle).
- Every abnormal value generates a specific "question to ask your doctor" in both
  languages.
- Trend view plots a chosen test across 3 labelled anonymized sample reports
  (Jan/Apr/Jul) against the usual upper limit.
- One-click export/copy of a summary that carries the no-diagnosis guardrail and
  the doctor questions.

## How we built it
Zero-backend static web app: vanilla HTML/CSS/JS, no build step, no server, no
accounts. Rule-based templates instead of an LLM, on purpose — medical explanations
must be predictable and auditable, never hallucinated. 16 automated Node tests cover
the parser, aliases, flagging boundaries, guardrails, trend and export. OCR is
lazy-loaded from CDN only when a photo is chosen; the paste-text path works fully
offline.

## Challenges
- Alias collisions (ferritin must not parse as iron; HbA1c must not parse as Hb) —
  solved with longest-alias-first matching and regression tests.
- OCR can misread digits, so the UI forces a verify-every-value step and the exact
  paste path is always available.
- Keeping the medical line: every abnormal card, the banner and the export say
  "not a diagnosis" and route the user to their doctor.

## Accomplishments
- Working end-to-end flow verified by headless click-through: sample load, custom
  paste, Hindi toggle, trend switch, empty-input and export guards, zero console
  errors.
- Privacy by architecture: report data never leaves the browser.

## What we learned
Deterministic rules beat generative text for safety-critical explanation, and
bilingual output is a feature, not a translation afterthought.

## What's next
More panels (hormones, coagulation), lab-specific range import from the printed
report, and a printable one-page doctor sheet.

## Built with
javascript, html, css, tesseract.js, node (tests)

## Links (fill at submit)
- Live demo: <DEPLOY URL — pending Vercel/GitHub Pages deploy approval>
- Repo: <PUBLIC REPO URL — pending creation approval>
- Demo video: reportlens-demo.mp4 in repo root (42s walkthrough)

## Honest limits (also in README)
Not a diagnosis. Typical adult reference ranges; the lab's printed range wins.
OCR needs verification. Sample trend data is anonymized and labelled. Deadline/prize
figures on the Devpost page conflict (sidebar Dec 26 vs body Dec 7); submitting
against the sidebar date per the page's own rule.
