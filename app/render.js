// Rendering: turns the deal list into cards and detail pages. No network,
// no templates from outside — plain DOM building from the local data.
import { CATEGORIES, CHECKED_NOTE, DEALS, STORES, VERDICTS } from './deals.js';
import { categoryLabel, discountPct, savings, usd } from './money.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  const chip = el('span', 'verdict verdict-' + deal.verdict, v.label);
  chip.title = v.hint;
  return chip;
}

function storeLink(deal) {
  const a = document.createElement('a');
  a.className = 'store-btn';
  a.href = deal.url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = 'View at ' + deal.store + ' ↗';
  return a;
}

export function dealCard(deal) {
  const card = el('article', 'deal-card');
  const top = el('div', 'card-top');
  top.appendChild(verdictChip(deal));
  top.appendChild(el('span', 'card-cat', categoryLabel(deal.category, CATEGORIES)));
  card.appendChild(top);

  const title = el('h3', 'card-title');
  const link = document.createElement('a');
  link.href = '#/deal/' + deal.id;
  link.textContent = deal.product;
  title.appendChild(link);
  card.appendChild(title);

  const store = el('p', 'card-store', deal.store);
  card.appendChild(store);

  const prices = el('div', 'card-prices');
  prices.appendChild(el('span', 'sale-price', usd(deal.sale)));
  const was = el('span', 'list-price', usd(deal.list));
  prices.appendChild(was);
  const pct = el('span', 'pct-badge', '−' + discountPct(deal) + '%');
  prices.appendChild(pct);
  card.appendChild(prices);

  card.appendChild(el('p', 'card-save', 'You save ' + usd(savings(deal))));

  const meta = el('p', 'card-meta', 'Checked ' + deal.checked + ' · ' + deal.source);
  card.appendChild(meta);

  const actions = el('div', 'card-actions');
  actions.appendChild(storeLink(deal));
  const details = document.createElement('a');
  details.className = 'details-link';
  details.href = '#/deal/' + deal.id;
  details.textContent = 'Why this verdict →';
  actions.appendChild(details);
  card.appendChild(actions);
  return card;
}

export function renderList(root, deals) {
  root.textContent = '';
  const stats = el('div', 'list-stats');
  const total = DEALS.length;
  const best = DEALS.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a), DEALS[0]);
  stats.appendChild(el('p', null,
    deals.length + ' of ' + total + ' deals shown · ' + STORES.length +
    ' stores · biggest cut: ' + best.product + ' at −' + discountPct(best) + '%'));
  root.appendChild(stats);

  if (deals.length === 0) {
    const empty = el('div', 'empty');
    empty.appendChild(el('p', null, 'No deals match those filters.'));
    const clear = document.createElement('a');
    clear.href = '#/';
    clear.textContent = 'Clear all filters';
    empty.appendChild(clear);
    root.appendChild(empty);
    return;
  }

  const grid = el('div', 'deal-grid');
  for (const deal of deals) grid.appendChild(dealCard(deal));
  root.appendChild(grid);

  const foot = el('p', 'list-foot', CHECKED_NOTE);
  root.appendChild(foot);
}

export function renderDetail(root, deal) {
  root.textContent = '';
  const back = document.createElement('a');
  back.className = 'back-link';
  back.href = '#/';
  back.textContent = '← All deals';
  root.appendChild(back);

  const panel = el('article', 'detail-panel');
  const top = el('div', 'card-top');
  top.appendChild(verdictChip(deal));
  top.appendChild(el('span', 'card-cat', categoryLabel(deal.category, CATEGORIES)));
  panel.appendChild(top);
  panel.appendChild(el('h2', 'detail-title', deal.product));
  panel.appendChild(el('p', 'card-store', deal.store));

  const prices = el('div', 'card-prices detail-prices');
  prices.appendChild(el('span', 'sale-price', usd(deal.sale)));
  prices.appendChild(el('span', 'list-price', usd(deal.list)));
  prices.appendChild(el('span', 'pct-badge', '−' + discountPct(deal) + '%'));
  panel.appendChild(prices);
  panel.appendChild(el('p', 'card-save', 'You save ' + usd(savings(deal)) + ' off the ' + usd(deal.list) + ' list price.'));

  const verdict = el('div', 'verdict-box');
  verdict.appendChild(el('h3', null, 'Is it really a deal? ' + VERDICTS[deal.verdict].label));
  verdict.appendChild(el('p', null, deal.evidence));
  panel.appendChild(verdict);

  const facts = el('dl', 'facts');
  const rows = [
    ['Store', deal.store],
    ['Sale price', usd(deal.sale)],
    ['Usual price', usd(deal.list)],
    ['Discount', '−' + discountPct(deal) + '% (save ' + usd(savings(deal)) + ')'],
    ['Price checked', deal.checked],
    ['Source', deal.source],
  ];
  for (const [k, v] of rows) {
    facts.appendChild(el('dt', null, k));
    facts.appendChild(el('dd', null, v));
  }
  panel.appendChild(facts);

  if (deal.note) panel.appendChild(el('p', 'detail-note', deal.note));

  const actions = el('div', 'card-actions');
  actions.appendChild(storeLink(deal));
  panel.appendChild(actions);
  panel.appendChild(el('p', 'card-meta',
    'Checked ' + deal.checked + ' · ' + deal.source + '. ' + CHECKED_NOTE));
  root.appendChild(panel);

  // Same product at other stores — a shopper should see every price for it.
  const others = DEALS.filter((d) => d.family === deal.family && d.id !== deal.id);
  if (others.length > 0) {
    const cmp = el('section', 'compare');
    cmp.appendChild(el('h3', null, 'Same product at other stores'));
    const table = document.createElement('table');
    table.className = 'compare-table';
    const head = document.createElement('tr');
    for (const h of ['Store', 'Price', 'Discount', 'Checked']) head.appendChild(el('th', null, h));
    table.appendChild(head);
    const all = [deal, ...others].sort((a, b) => a.sale - b.sale);
    for (const d of all) {
      const row = document.createElement('tr');
      if (d.id === deal.id) row.className = 'current-row';
      const storeCell = document.createElement('td');
      const a = document.createElement('a');
      a.href = d.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = d.store;
      storeCell.appendChild(a);
      row.appendChild(storeCell);
      row.appendChild(el('td', null, usd(d.sale)));
      row.appendChild(el('td', null, '−' + discountPct(d) + '%'));
      row.appendChild(el('td', null, d.checked));
      table.appendChild(row);
    }
    cmp.appendChild(table);
    cmp.appendChild(el('p', 'compare-note',
      'Lowest price first. Links open each store’s own listing for this product.'));
    root.appendChild(cmp);
  }
}
