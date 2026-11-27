// Small formatting helpers, kept apart so views stay about layout.

// Escape a string before it goes into the page.
export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// "$1,049" or "$79.99" (cents only when the price has them).
export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

// Whole-number percent off, from the two prices.
export function pctOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

// Dollars saved.
export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

// "27 Nov 2026, 08:30 UTC" from an ISO timestamp.
export function checkedLabel(iso) {
  const dt = new Date(iso);
  const day = dt.getUTCDate();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hh = String(dt.getUTCHours()).padStart(2, "0");
  const mm = String(dt.getUTCMinutes()).padStart(2, "0");
  return `${day} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()}, ${hh}:${mm} UTC`;
}
