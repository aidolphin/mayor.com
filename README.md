# Bheerkot Vision 2084: Sagar Thapa (Dolphin)

Public site for the 2084 BS mayoral candidacy in Bheerkot Municipality (Syangja): a plain, ward-by-ward
sector plan, education, employment & digital work, agriculture, roads & water, public health & insurance,
Swarek paragliding tourism ("Sky Bheerkot"), digital services, inclusion, environment, and the budget principle.

**Full sector documentation (copy-ready):** [`docs/BHEERKOT-VISION-2084.md`](docs/BHEERKOT-VISION-2084.md)

## Project layout

```
index.html                  Public single-page site
src/styles/main.css         Clean document-style CSS (no frameworks)
src/scripts/main.js         Mobile nav + form note only
src/scripts/i18n.js         EN/नेपाली switcher and translations
src/data/candidate.json     Candidate, sourced facts, "not claimed" list
src/config.json             Project notes / house rules
docs/BHEERKOT-VISION-2084.md  Full vision documentation + sources + publish checklist
```

## House rules (from review)

- No invented figures: no prices, ward percentages/altitudes, budget totals, election dates, or demo data.
- Every statistic on the page cites its source (Facts & sources table).
- Targets are labelled targets; baselines measured in Year 1.
- No hype language ("smartest town", "model municipality", "working systems" for prototypes).
- Candidate's company named once in his bio, with an open-tender / conflict-of-interest statement.
  No product names (LeafOS, KrishiAI, WardWatch) on the public page.
- Nepali heading + one-line summary on the English view; the EN/नेपाली switcher (top bar) translates the
  whole page. Nepali is the default language; the choice is remembered. Nepali text uses plain, locally
  spoken words with checked grammar (byakaran), नगरप्रमुख for mayor, व्यावहारिक spelling.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
# or simply open index.html
```

## Key resolved facts

- Population **22,645 (2021)**, 25,583 was 2011 (NSO Year Book 2025). Declared **1 Ashoj 2072 BS (18 Sep 2015)**.
- **Swarek Maidan, Ward 5**: take-off 1,630 m, landing 732 m; Babu Adventures school HQ in Bheerkot-5.
- PMEP replaced Dec 2025 by the National Employment Promotion Programme (Directive 2082).
