# trueprice-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/to-rubot/trueprice-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/to-rubot/trueprice-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

TRUEPRICE is a static Black Friday deal finder built from deals that were actually found and checked on Black Friday, 27 November 2026. It lists 30 real Black Friday and Cyber Monday deals across Amazon, Best Buy, Walmart, Target, Home Depot and Away — each with its product, store, a link to it at the store, the sale price, the usual price, the discount, the time the price was checked, where the price was read, and an honest verdict signal (ALL-TIME LOW, REAL DEAL, DECENT, or THINK TWICE for inflated anchors and routine sales) with the evidence behind it. The board is searchable and filterable by text, category, store, discount and verdict, sortable four ways, every deal has its own page, and a method page teaches the 10-second fake-deal test the verdicts were graded with. It runs entirely from static files with no network request, on desktop and phone.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && node serve.ts
```

Then open http://localhost:8080 — `node serve.ts` serves `app/`; `main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` for the make.fun scorer.

---

<sub>Entered on [make.fun](https://make.fun/?ref=brisk-fox-91&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
