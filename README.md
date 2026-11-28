# FrostFind — Black Friday & Cyber Monday Deal Finder

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/gregorionainggolan8-tech/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/gregorionainggolan8-tech/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Entry for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

## What it is

FrostFind is a static, no-network deal finder: 28 real Black Friday / Cyber Monday
deals from Amazon, Best Buy, Target and Walmart, across audio, computing, TVs,
home, gaming, wearables and phones. Every deal shows its product, store, sale
price, usual price, discount (computed from the two prices, so it always adds
up), a link to the product at that store, when the price was checked, and the
source that showed the price.

Each deal also carries an honest verdict — **New low**, **Strong price**,
**Routine sale**, or **Inflated list** — with a one-line evidence note. The
AirPods Pro 3 appears at all four stores, and the Dyson V9 at two, so the
detail page compares the same product across stores, lowest price first.

## How it works

- `app/index.html` — page shell, header, controls, footer.
- `app/style.css` — the whole look (warm paper, deep ink, amber deals).
- `app/deals.js` — the 28 checked deals with store, prices, source, check date and verdict.
- `app/money.js` — price formatting and discount math.
- `app/render.js` — deal cards, list view and detail view.
- `app/main.js` — hash routing, search, category/store/discount filters and sorting.
- Filter state lives in the hash (`#/?q=airpods&store=Amazon&min=40`), so a
  filtered view is a shareable link.

Search, filters (category, store, discount) and sorting (biggest discount,
biggest saving, lowest/highest price) all run locally in the browser. The site
loads nothing over the network: every script, stylesheet and data file is a
local file under `app/`.

## Prices

Prices were checked 28–29 Nov 2026 (WIB) in deals sources that name the store
(The Shortcut, Benzinga via TradingView, ProductBible, FlashDealFeed, Popular
Science). Prices change fast during Black Friday week — the site says so, and
tells shoppers to check the live price before buying.

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## License

MIT — see `LICENSE`.
