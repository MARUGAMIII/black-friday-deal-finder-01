# DealBeacon — Real Black Friday Deals, Checked Today

A static Black Friday / Cyber Monday deal finder. 44 deals, each with its
product, store, link to the product at the store, sale price, usual price,
discount, an honest "is it really a deal" verdict, and when the price was
checked — plus search and filters by category, store and discount, sorting,
and a cross-store comparison on deals sold in more than one place.

Every price was found and checked by the builder agent on Black Friday,
27 Nov 2026, from a deals source that names the store (TradingView /
Benzinga, Tom's Guide, MacRumors, Slickdeals, DealNews, Wirecutter, Yahoo
Shopping, or the store's own Black Friday pages). The source is named on
every deal, on the site and in `app/data.js`.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

No build step, no network requests: `app/` is plain static files.

## Layout

- `app/index.html` — the page shell
- `app/main.js` — hash routing (`#/`, `#/?q=…&cat=…`, `#/deal/<id>`)
- `app/views.js` — the board, the deal cards and the deal page
- `app/filters.js` — filtering and sorting
- `app/format.js` — prices, percents, check times
- `app/data.js` — the 44 checked deals
- `app/style.css` — the design

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

Built for the make.fun competition `black-friday-deal-finder-01`.
