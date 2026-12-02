# BNS Explorer

A free, open-source website to search and understand the **Bharatiya Nyaya Sanhita, 2023** —
India's penal code that replaced the Indian Penal Code on 1 July 2024.

Built with **React + Vite**, deployed on **GitHub Pages** (pure static site — no backend, no database).

## Features

- **Full-text search** across all 356 sections, with ranked results and match highlighting
- **Filters** by chapter and by topic (subgroup, e.g. "Of Sexual offences")
- **Three layouts** to explore: cards, list with snippets, and a chapter tree
- **Glossary**: 38 statutory definitions from Section 2 + 11 curated concept explainers
- **Updates timeline**: amendments and milestones (curated, easy to extend)
- Dark mode, mobile-responsive, works offline after first load

## Run locally

```bash
npm install
npm run dev        # development server
npm run build      # production build in dist/
npm run preview    # preview the production build
```

## Deploy to GitHub Pages

1. Create a GitHub repository named **`bns-explorer`** (the name must match `base` in `vite.config.js`).
2. Push this folder to it (`git init && git add -A && git commit -m "init" && git push`).
3. In the repo: **Settings → Pages → Source: GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and deploys automatically.
5. Your site goes live at `https://<your-username>.github.io/bns-explorer/`.

If you rename the repository, update `base` in `vite.config.js` and the `homepage` field in `package.json`.

## Editing the content

All content lives in `public/data/` as JSON — edit these and push:

| File | Contents |
|---|---|
| `sections.json` | All sections (auto-generated, see below) |
| `chapters.json` | Chapter list with section ranges (auto-generated) |
| `glossary.json` | Glossary terms and definitions |
| `updates.json` | News / milestones for the Updates page |

## Regenerating data from the PDF

The section text was extracted from the official PDF of the Bill
(`Bharatiya_Nyaya_Sanhita,_2023.pdf`, Lok Sabha Bill No. 121 of 2023) by a custom parser:

```bash
pdftotext -raw "Bharatiya_Nyaya_Sanhita,_2023.pdf" ../bns_raw.txt
python scripts/parse_bns.py       # → sections.json + chapters.json
python scripts/build_extras.py    # → glossary.json + seed updates.json
```

## Disclaimer

Educational reference only, **not legal advice**. The site text is digitised from the
Bill as introduced in the Lok Sabha; the enacted Act differs slightly (358 sections).
Verify against the official Gazette for legal work.
