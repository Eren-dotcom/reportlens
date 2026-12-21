# ReportLens — SLAY HACKS

Photograph/upload a lab report (OCR in-browser via Tesseract.js CDN) or paste its text.
ReportLens parses 25 common CBC / LFT / KFT / lipid / thyroid / glucose / vitamin tests,
flags each value low / normal / high against a deterministic reference-range table, and
explains it in plain English or Hindi (rule-based templates). Abnormal values come with
"questions to ask your doctor". Includes a trend view over 3 labelled anonymized sample
reports and one-click summary export/copy.

## Run
```bash
cd ~/workspace/hacklist/reportlens
python3 -m http.server 8931   # open http://localhost:8931
# or just open index.html in a browser (OCR needs internet for the Tesseract CDN)
```

## Test
```bash
node tests/test_reportlens.js   # 16 tests: parser, aliases, flagging, guardrails, trend, export
```

## Honest limits
- **Not a diagnosis.** Explanations are information only; every abnormal card and the
  export say so, and direct the user to their doctor.
- Reference ranges are typical adult ranges baked into `app.js`; real ranges vary by
  lab, age, sex, pregnancy and medicines. The lab's printed range wins.
- OCR can misread digits — UI tells users to verify every value; paste-text path is exact.
- Parser covers 25 common tests and common aliases (SGPT→ALT etc.); unknown tests are
  ignored, never guessed. No data leaves the browser; zero backend.
- Sample reports/trend are anonymized samples, labelled as such everywhere.

## Demo
- `reportlens-demo.mp4` — 42s animated walkthrough (real Sample A states).
- `screenshot.png` — live UI capture.
- `SUBMISSION.md` — Devpost submission text.

## QA (2026-12-21)
Headless Chrome click-through: sample A/C load, custom paste (SGPT→ALT, ferritin),
Hindi toggle, trend switch, empty-input + export guards — all pass, zero console
errors. `node tests/test_reportlens.js` → 16/16.
