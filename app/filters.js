// Filtering and sorting for the deal board. Pure functions over the deal
// list, so the list view and the counts stay in agreement.

import { pctOff } from "./format.js";

// The verdict order a shopper cares about: true lows first.
export const SIGNAL_RANK = { "new-low": 0, strong: 1, good: 2, routine: 3 };

export const SIGNAL_LABEL = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  good: "GOOD DEAL",
  routine: "ROUTINE SALE",
};

// A blank filter state: everything shown.
export function blankState() {
  return { q: "", cat: "All", store: "All", min: 0, sort: "verdict" };
}

// Read the filter state out of the list hash, e.g.
//   #/?q=sony&cat=Audio&store=Amazon&min=40&sort=discount
export function stateFromHash(hash) {
  const state = blankState();
  const query = hash.startsWith("#/?") ? hash.slice(3) : "";
  for (const [key, value] of new URLSearchParams(query)) {
    if (key === "q") state.q = value;
    if (key === "cat") state.cat = value;
    if (key === "store") state.store = value;
    if (key === "min") state.min = Number(value) || 0;
    if (key === "sort") state.sort = value;
  }
  return state;
}

// Write a filter state back into a list hash.
export function hashFromState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min > 0) params.set("min", String(state.min));
  if (state.sort !== "verdict") params.set("sort", state.sort);
  const tail = params.toString();
  return tail ? `#/?${tail}` : "#/";
}

// The deals that pass every active filter.
export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.min > 0 && pctOff(d) < state.min) return false;
    return true;
  });
}

// Order the shown deals. Default is verdict first, then biggest cut.
export function sortDeals(shown, sort) {
  const rows = [...shown];
  if (sort === "discount") {
    rows.sort((a, b) => pctOff(b) - pctOff(a) || a.price - b.price);
  } else if (sort === "price-low") {
    rows.sort((a, b) => a.price - b.price || pctOff(b) - pctOff(a));
  } else if (sort === "price-high") {
    rows.sort((a, b) => b.price - a.price || pctOff(b) - pctOff(a));
  } else if (sort === "saving") {
    rows.sort((a, b) => b.was - b.price - (a.was - a.price));
  } else if (sort === "az") {
    rows.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // Verdict first; a monthly streaming plan never leads the board, so
    // products sort ahead of subscriptions inside the same verdict.
    rows.sort(
      (a, b) =>
        SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] ||
        (a.category === "Streaming") - (b.category === "Streaming") ||
        pctOff(b) - pctOff(a) ||
        a.price - b.price,
    );
  }
  return rows;
}

// Distinct store names in the order they first appear.
export function storeNames(deals) {
  return [...new Set(deals.map((d) => d.store))];
}
