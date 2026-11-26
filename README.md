# NusaStats — Indonesia national statistics
[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Alter2728/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Alter2728/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

NusaStats is a national statistics site for Indonesia: population, economic growth,
inflation, jobs, poverty, life expectancy and inequality, plus a searchable table of
all 38 provinces. Every figure names its source and year (BPS — Statistics Indonesia,
2024 releases), and the data explorer offers the same numbers as a CSV download.

The site is plain static files with no build step and no network requests: all data
is embedded in `app/data.js`, charts are inline SVG built by `app/charts.js`, pages
are hash routes rendered by `app/views.js` and wired by `app/main.js`.

## Run it

- Preview: `node serve.ts`, then open the printed address.
- Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `app/` and
  `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `app/index.html` — page shell and navigation
- `app/style.css` — layout, responsive down to phone widths
- `app/data.js` — every figure, with sources
- `app/charts.js` — SVG line, bar, pyramid and share charts
- `app/views.js` — one render function per page
- `app/main.js` — hash router and control wiring
- `screenshots/` — renders of the site (see `shots.json`)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

License: MIT (see LICENSE).

---
<sub>Entered on [make.fun](https://make.fun/?ref=6e6p7qpw&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
