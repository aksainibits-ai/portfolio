# Akash Saini — AI/ML & Full-Stack Engineering Portfolio

Fast, zero-build, dual-theme static portfolio with live interactive ML labs, five technical case studies, and a GitHub-synced repository directory.

- **Live site:** https://aksainibits-ai.github.io/portfolio/
- **Repository:** https://github.com/aksainibits-ai/portfolio

## Highlights

- **Light / Dark theme toggle** honoring OS preference via `color-scheme` and `light-dark()` with zero flash on load.
- **5 flagship case studies:**
  1. [RAG Document Q&A Assistant](projects/rag-document-qa.html) — includes an in-browser cosine similarity gate simulator (`min_score` slider + `INSUFFICIENT_CONTEXT` abstention).
  2. [Bilingual Legal Info & AI Platform (`ashu-website`)](projects/ashu-legal-platform.html) — Next.js 15, React 19, TypeScript, Supabase Auth/Postgres RLS, OpenAI API + curated KB, and 7 contract-test scripts.
  3. [Fake News Detection Pipeline](projects/fake-news-detection.html) — includes a live `TextPreprocessor` token-cleaning trace.
  4. [Energy Demand Forecasting](projects/energy-forecasting.html) — ADF stationarity & SARIMAX methodology walkthrough.
  5. [Solar Shadow Modeling & PV Anomaly Detection (`SmartHelioDS`)](projects/smarthelio-solar-ml.html) — interactive detector comparison chart & inverter-dropout visuals.
- **Live GitHub-synced Repository Directory (`data/repos.json` + `assets/js/repos.js`):** Search, category & language filters, sorting, Table/Cards view switch, dynamic language distribution bar, and optional live sync against `Akash12740` and `aksainibits-ai` (auto-excluding `portfolio` and `updategreen`).
- **Print-ready CSS** (`@media print`) formatting any page into a clean white executive handout.

## Local Preview

```bash
python3 -m http.server 8000
```

## Notes Before Sending Job Applications

- Clean up lines 1–14 of `Akash12740/energy-demand-time-series-forecasting/forecast.py` (accidentally pasted markdown/PowerShell text).
- Consider removing the `updategreen` fork on `Akash12740` (its description jokes about faking commit activity).
- Update `assets/resume-akash-saini.pdf` to include the portfolio URL, the RAG Q&A project, and `ashu-website`.
