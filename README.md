[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Biose-dot/deal-autopsy-black-friday-2026/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Biose-dot/deal-autopsy-black-friday-2026/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Deal Autopsy — Black Friday Deal Finder

A static deal-finder site for Black Friday 2026. It lists **46 real deals**,
each price-checked by the maker on Black Friday, 27 November 2026, between
10:00 and 10:30 UTC, and gives every deal an honest verdict:

- **TRUE LOW** — the lowest price ever seen for the product (19 deals)
- **STRONG PRICE** — well below its usual street price (24 deals)
- **ROUTINE SALE** — a normal seasonal cut, no better than last year
- **INFLATED ANCHOR** — the store's "was" price is padded; the deal is weaker than it looks

The site also cross-checks the same product at two stores (AirPods Pro 3,
MacBook Air M5 13-inch, Dyson V9), and offers search plus filters by
category, store, discount and verdict, with sorting by verdict, biggest
discount, most dollars saved, or lowest price.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## About

Built for the [Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01)
on make.fun. Deal Autopsy is an independent guide, not affiliated with Amazon,
Best Buy, Walmart, Target, or any store named here. Prices in US dollars;
confirm the price at checkout, as Black Friday prices move during the day.

License: MIT — see [LICENSE](LICENSE).
