# Akash Saini — Portfolio

Plain, fast, zero-dependency static portfolio and repository index for Akash Saini (AI/ML Engineer, M.Sc. Mathematics, BITS Pilani).

- **Live site:** https://aksainibits-ai.github.io/portfolio/
- **Repository:** https://github.com/aksainibits-ai/portfolio

## Files

- `index.html` — intro, selected projects, filterable public repository directory, experience, skills, contact
- `projects/` — individual technical write-ups for RAG Document Q&A, Fake News Detection, Energy Forecasting, and SmartHelioDS
- `data/repos.json` — structured list of repositories currently indexed (16 public repos across `Akash12740` and `aksainibits-ai`; excludes this `portfolio` repo itself and the `updategreen` fork)
- `assets/css/styles.css` — flat stylesheet using system sans and monospace fonts (no external font CDNs, no build step)
- `assets/js/main.js` — table filter/search, copy email button, print button
- `assets/resume-akash-saini.pdf` — downloadable resume PDF

## Local preview

```bash
python3 -m http.server 8000
```

## Notes before sharing with hiring managers

- Clean up lines 1–14 of `Akash12740/energy-demand-time-series-forecasting/forecast.py` (accidentally pasted markdown/PowerShell text).
- Consider removing the `updategreen` fork on `Akash12740` (its description jokes about faking GitHub commit activity).
- Update `assets/resume-akash-saini.pdf` with the portfolio URL and the RAG Document Q&A project link.
