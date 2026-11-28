// Money helpers: every price on the site is formatted here, and every
// discount is computed from the two prices, so a card can never show a
// discount that does not match its prices.
export function usd(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function usdFull(n) {
  return '$' + n.toFixed(2);
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.list) * 100);
}

export function savings(deal) {
  return deal.list - deal.sale;
}

export function categoryLabel(id, categories) {
  const found = categories.find((c) => c.id === id);
  return found ? found.label : id;
}
