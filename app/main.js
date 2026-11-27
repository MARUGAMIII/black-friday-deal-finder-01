// DealBeacon: a Black Friday deal finder that runs from static files.
// Routes live in the hash so every view has an address a screenshot can
// open directly:
//
//   #/                       the board, all deals
//   #/?q=sony&cat=Audio...   the board, filtered
//   #/deal/<id>              one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { blankState, hashFromState, stateFromHash } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function renderList() {
  const state = stateFromHash(location.hash);
  app.innerHTML = listPage(state);

  const search = document.getElementById("q");
  const store = document.getElementById("store");
  const min = document.getElementById("min");
  const sort = document.getElementById("sort");

  // Typing searches at once; the other controls re-render through the hash.
  search.addEventListener("input", () => {
    const next = { ...state, q: search.value };
    history.replaceState(null, "", hashFromState(next));
    renderList();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  store.addEventListener("change", () => {
    location.hash = hashFromState({ ...state, store: store.value });
  });
  min.addEventListener("change", () => {
    location.hash = hashFromState({ ...state, min: Number(min.value) });
  });
  sort.addEventListener("change", () => {
    location.hash = hashFromState({ ...state, sort: sort.value });
  });
  for (const chip of app.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      location.hash = hashFromState({ ...state, cat: chip.dataset.cat });
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | DealBeacon`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "DealBeacon — Real Black Friday Deals, Checked Today";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
