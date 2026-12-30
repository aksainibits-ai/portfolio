# Akash Saini — AI/ML Engineer Portfolio

A focused, zero-dependency, multi-page static portfolio built for hiring managers and technical reviewers evaluating Akash Saini for full-time **AI/ML Engineer**, **Applied LLM Engineer**, and **Data Science** roles.

- **Live Site:** https://aksainibits-ai.github.io/portfolio/
- **Repository:** https://github.com/aksainibits-ai/portfolio

## Structure

```text
.
├── index.html                           # Overview, profile.yml card, case studies, experience, stack, contact
├── 404.html                             # Minimal GitHub Pages 404 page
├── projects/
│   ├── rag-document-qa.html             # [01] RAG Document Q&A Assistant
│   ├── fake-news-detection.html         # [02] Fake News Detection Pipeline
│   ├── energy-forecasting.html          # [03] Energy Demand Time-Series Forecasting
│   └── smarthelio-solar-ml.html         # [04] Solar Shadow & PV Anomaly Detection
├── assets/
│   ├── css/styles.css                   # Dark engineering theme + print stylesheet
│   ├── js/main.js                       # Adaptive navbar popover + copy buttons + print trigger
│   ├── img/akash-saini.{webp,jpg}       # Optimized portrait
│   ├── img/og-preview.png               # 1200×630 Open Graph preview card
│   └── resume-akash-saini.pdf           # Downloadable resume PDF
├── .nojekyll                            # Disable Jekyll processing on GitHub Pages
├── robots.txt
└── sitemap.xml
```

All internal links and asset paths are relative (`./` and `../`), so this site deploys unchanged at any root domain or subpath (including copying into `Akash12740/portfolio` later).

## Local Preview

```bash
python3 -m http.server 8000
```

## Pre-Application Checklist

- [ ] **Clean up `Akash12740/energy-demand-time-series-forecasting/forecast.py`:** Remove lines 1–14 (accidentally pasted markdown/PowerShell text) so the script parses cleanly when reviewers click through.
- [ ] **Update `assets/resume-akash-saini.pdf`:** Add this portfolio URL next to LinkedIn/GitHub and include the **RAG Document Q&A Assistant** project + live Hugging Face Space link.
- [ ] **Optional mirror to `Akash12740/portfolio`:** Copy these files to a repo under `Akash12740` and swap `https://aksainibits-ai.github.io/portfolio` → `https://akash12740.github.io/portfolio` in `index.html`, `projects/*.html`, `robots.txt`, and `sitemap.xml`.
