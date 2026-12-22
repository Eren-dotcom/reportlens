# ReportLens — SLAY HACKS

Your lab report, in plain Hindi/English: values flagged low / normal / high,
doctor questions ready, never a diagnosis.

**Live:** https://eren-dotcom.github.io/reportlens/ ·
**Devpost:** https://devpost.com/software/reportlens ·
**Demo video:** https://youtu.be/J6zngklR6C8

![ReportLens live UI — Sample A loaded, 13 values found, 7 outside usual range](screenshot.png)

## Judge path (60 seconds)
1. Open the live link — labelled Sample A is already loaded and explained
   (13 values, 7 outside usual range, 6 normal).
2. Tap **हिंदी में देखें** — every card and doctor question switches to Hindi.
3. Paste your own lines (e.g. `SGPT: 80 U/L`, `Ferritin 12 ng/mL`) and press
   **Explain my report** — aliases resolve, unknown tests are ignored.
4. Scroll to the trend view, switch the test, then **Export summary**.

## Verified numbers (rerun 2026-12-22)
| Claim | Result |
|---|---|
| Automated tests | **25/25 pass** — `node tests/test_reportlens.js` |
| Tests recognised | **25** common CBC / LFT / KFT / lipid / thyroid / glucose / vitamin tests, 65 aliases (SGPT→ALT, FBS, Hb…) |
| Sample A parse | 13 values, 7 abnormal, each with a doctor question in English and Hindi |
| Backend / accounts | None. Zero-backend static app; report data never leaves the browser |
| OCR | Tesseract.js, lazy-loaded from CDN only when a photo is chosen; paste-text path works offline |

CI runs the same test command on every push (`.github/workflows/test.yml`).

## How it works
Photograph/upload a lab report (OCR in-browser) or paste its text. A deterministic
parser matches test names and aliases (longest-alias-first, so ferritin is never
read as iron and HbA1c never as Hb), flags each value against a baked-in
reference-range table, and explains it with rule-based English/Hindi templates.
Abnormal values come with "questions to ask your doctor". A trend view plots a
chosen test across 3 labelled anonymized sample reports. One-click summary
export/copy carries the no-diagnosis guardrail.

Rule-based templates instead of an LLM, on purpose: medical explanations must be
predictable and auditable, never hallucinated.

## Run
```bash
python3 -m http.server 8931   # open http://localhost:8931
# or just open index.html in a browser (OCR needs internet for the Tesseract CDN)
```

## Test
```bash
node tests/test_reportlens.js   # 25 tests: parser, aliases, unit conversion, flagging, guardrails, trend, export
```

## Honest limits
- **Not a diagnosis.** Explanations are information only; the banner, every
  abnormal card and the export say so, and direct the user to their doctor.
- Reference ranges are typical adult ranges baked into `app.js`; real ranges vary
  by lab, age, sex, pregnancy and medicines. The lab's printed range wins.
- OCR can misread digits — the UI tells users to verify every value; the
  paste-text path is exact.
- Parser covers 25 common tests and common aliases; unknown tests are ignored,
  never guessed.
- Sample reports/trend are anonymized samples, labelled as such everywhere.
- `reportlens-demo.mp4` (42s) is an animated explainer built from real Sample A
  states, not a screen recording; `screenshot.png` is a live UI capture.

## QA
2026-12-21 headless Chrome click-through: sample A/C load, custom paste
(SGPT→ALT, ferritin), Hindi toggle, trend switch, empty-input + export guards —
all pass, zero console errors. Tests rerun 2026-12-22: 25/25 (deeper pass: word-boundary aliases, reference-range stripping, g/L, mmol/L, umol/L, nmol/L, lakh and x10^9/L conversion).

MIT licensed — see `LICENSE`. Devpost submission text: `SUBMISSION.md`.
