// HTML for the board: the deal cards, the list page and the deal page.
// Every value from the data is escaped before it reaches the page.

import { CATEGORIES, CHECKED_AT, deals } from "./data.js";
import { checkedLabel, esc, pctOff, saved, usd } from "./format.js";
import { SIGNAL_LABEL, applyFilters, sortDeals, storeNames } from "./filters.js";

const STORES = storeNames(deals);
const TOTAL_SAVED = deals.reduce((sum, d) => sum + (d.was - d.price), 0);
// Spotlight deal: the biggest cut among products (subscriptions excluded,
// a $2.99/month plan makes a poor hero).
const TOP_DEAL = [...deals]
  .filter((d) => d.category !== "Streaming")
  .sort((a, b) => pctOff(b) - pctOff(a))[0];

// One deal card: product, store, prices, verdict, check time, store link.
export function card(d) {
  const off = pctOff(d);
  const per = d.per ? esc(d.per) : "";
  return `<article class="card signal-${d.signal}">
  <div class="card-top">
    <span class="store">${esc(d.store)}</span>
    <span class="cat">${esc(d.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <p class="price-row">
    <span class="price">${usd(d.price)}${per}</span>
    <s class="was">${usd(d.was)}${per}</s>
    <span class="off">−${off}%</span>
  </p>
  <p class="save">You save ${usd(saved(d))}${d.per ? "/mo" : ""}</p>
  <p class="verdict verdict-${d.signal}">${SIGNAL_LABEL[d.signal]}</p>
  <p class="evidence">${esc(d.evidence)}</p>
  <p class="meta">Checked ${checkedLabel(d.checked)} · ${esc(d.source)}</p>
  <p class="actions">
    <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </p>
</article>`;
}

// The filter bar: search, category chips, store, discount, sort.
function controls(state, shownCount) {
  const chips = ["All", ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.cat === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`,
    )
    .join("");
  const stores = ["All", ...STORES]
    .map((s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`)
    .join("");
  const sorts = [
    ["verdict", "Best verdict first"],
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
    ["az", "Name A–Z"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  const mins = [0, 20, 30, 40, 50, 60]
    .map(
      (m) =>
        `<option value="${m}"${state.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`,
    )
    .join("");
  return `<section class="controls" aria-label="Find a deal">
  <label class="search">Search deals
    <input id="q" type="search" value="${esc(state.q)}" placeholder="Try “headphones”, “TV”, “Dyson”…">
  </label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${stores}</select></label>
    <label>Discount <select id="min">${mins}</select></label>
    <label>Sort by <select id="sort">${sorts}</select></label>
  </div>
  <p class="count"><strong>${shownCount}</strong> of ${deals.length} deals shown</p>
</section>`;
}

// The board: hero, spotlight deal, controls and the card grid.
export function listPage(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  const cards = shown.map(card).join("\n");
  const empty =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see all ${deals.length} deals.</p>`
      : "";
  const top = TOP_DEAL;
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY · 27 NOV 2026 — CYBER MONDAY · 30 NOV 2026</p>
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">${deals.length} deals at ${STORES.length} named stores. Every card shows the sale price,
  the usual price, the discount, an honest verdict and when the price was read.</p>
  <ul class="stats">
    <li><strong>${deals.length}</strong> deals checked</li>
    <li><strong>${STORES.length}</strong> stores</li>
    <li><strong>${usd(Math.round(TOTAL_SAVED))}</strong> total savings</li>
    <li><strong>−${pctOff(top)}%</strong> biggest cut</li>
  </ul>
</section>
<section class="spotlight">
  <div class="spot-main">
    <p class="kicker">DEAL OF THE DAY</p>
    <h2><a href="#/deal/${encodeURIComponent(top.id)}">${esc(top.title)}</a></h2>
    <p class="evidence">${esc(top.evidence)}</p>
  </div>
  <div class="spot-side">
    <p class="price-row"><span class="price">${usd(top.price)}</span> <s class="was">${usd(top.was)}</s>
    <span class="off">−${pctOff(top)}%</span></p>
    <p class="actions"><a class="btn" href="${esc(top.url)}" target="_blank" rel="noopener">View at ${esc(top.store)} ↗</a>
    <a class="details" href="#/deal/${encodeURIComponent(top.id)}">Why it is a deal</a></p>
  </div>
</section>
${controls(state, shown.length)}
<section class="grid">${cards}</section>
${empty}`;
}

// One deal, full page: prices, verdict, cross-store comparison, source.
export function dealPage(d) {
  const off = pctOff(d);
  const per = d.per ? esc(d.per) : "";
  const compare =
    d.alsoAt && d.alsoAt.length
      ? `<h2>Same product elsewhere</h2>
<table class="compare">
  <tr><th>Store</th><th>Price</th><th>Difference</th></tr>
  <tr class="best"><td>${esc(d.store)} (this deal)</td><td>${usd(d.price)}${per}</td><td>—</td></tr>
  ${d.alsoAt
    .map((row) => {
      const diff = Math.round((row.price - d.price) * 100) / 100;
      const note = diff > 0 ? `+${usd(diff)} more` : diff < 0 ? `${usd(-diff)} cheaper` : "Same price";
      return `<tr><td>${esc(row.store)}</td><td>${usd(row.price)}${per}</td><td>${note}</td></tr>`;
    })
    .join("")}
</table>`
      : "";
  return `<p class="back"><a href="#/">&larr; All ${deals.length} deals</a></p>
<article class="detail">
  <p class="card-top"><span class="store">${esc(d.store)}</span> <span class="cat">${esc(d.category)}</span></p>
  <h1>${esc(d.title)}</h1>
  <p class="price-row big"><span class="price">${usd(d.price)}${per}</span> <s class="was">${usd(d.was)}${per}</s>
  <span class="off">−${off}%</span></p>
  <p class="save">You save ${usd(saved(d))}${per} off the usual price of ${usd(d.was)}${per}.</p>
  <p class="verdict verdict-${d.signal}">${SIGNAL_LABEL[d.signal]}</p>
  <p class="evidence big">${esc(d.evidence)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Category</dt><dd>${esc(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${per}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${per}</dd>
    <dt>Discount</dt><dd>${off}% off — you save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Read in</dt><dd>${esc(d.source)}</dd>
  </dl>
  ${compare}
  <p class="actions"><a class="btn big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a></p>
  <p class="note">Prices move during Black Friday. Check the price at checkout before you buy;
  this page records the price as read on ${checkedLabel(CHECKED_AT)}.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}
