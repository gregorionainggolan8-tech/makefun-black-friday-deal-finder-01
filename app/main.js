// FrostFind boot: hash routing, search, filters and sorting.
// List state lives in the hash (#/?q=…&cat=…&store=…&min=…&sort=…), so a
// filtered view is a shareable link and loads filtered on first paint.
import { CATEGORIES, DEALS, STORES } from './deals.js';
import { discountPct, savings } from './money.js';
import { renderDetail, renderList } from './render.js';

const view = document.getElementById('view');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const sortSelect = document.getElementById('sort');
const countLine = document.getElementById('count');

const SORTS = {
  discount: { label: 'Biggest discount', fn: (a, b) => discountPct(b) - discountPct(a) },
  saving: { label: 'Biggest saving ($)', fn: (a, b) => savings(b) - savings(a) },
  priceAsc: { label: 'Lowest price', fn: (a, b) => a.sale - b.sale },
  priceDesc: { label: 'Highest price', fn: (a, b) => b.sale - a.sale },
};

function defaultState() {
  return { q: '', cat: 'all', store: 'all', min: 0, sort: 'discount' };
}

function readHash() {
  const state = defaultState();
  const raw = window.location.hash || '';
  if (raw.startsWith('#/deal/')) return { route: 'deal', id: raw.slice(7).split('?')[0] };
  const query = raw.startsWith('#/?') ? raw.slice(3) : '';
  const params = new URLSearchParams(query);
  state.q = (params.get('q') || '').slice(0, 80);
  state.cat = params.get('cat') || 'all';
  state.store = params.get('store') || 'all';
  state.min = Number(params.get('min') || 0) || 0;
  state.sort = SORTS[params.get('sort')] ? params.get('sort') : 'discount';
  return { route: 'list', state };
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat !== 'all') params.set('cat', state.cat);
  if (state.store !== 'all') params.set('store', state.store);
  if (state.min > 0) params.set('min', String(state.min));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const query = params.toString();
  window.location.hash = query ? '#/?' + query : '#/';
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let out = DEALS.filter((d) => {
    if (state.cat !== 'all' && d.category !== state.cat) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.product + ' ' + d.store).toLowerCase().includes(q)) return false;
    return true;
  });
  out = out.slice().sort(SORTS[state.sort].fn);
  return out;
}

function fillSelect(select, options, allLabel) {
  select.textContent = '';
  const all = document.createElement('option');
  all.value = 'all';
  all.textContent = allLabel;
  select.appendChild(all);
  for (const o of options) {
    const opt = document.createElement('option');
    opt.value = o.id || o;
    opt.textContent = o.label || o;
    select.appendChild(opt);
  }
}

function syncControls(state) {
  searchInput.value = state.q;
  categorySelect.value = state.cat;
  storeSelect.value = state.store;
  discountSelect.value = String(state.min);
  sortSelect.value = state.sort;
}

function render() {
  const parsed = readHash();
  const controls = document.getElementById('controls');
  if (parsed.route === 'deal') {
    controls.hidden = true;
    const deal = DEALS.find((d) => d.id === parsed.id);
    if (!deal) {
      view.textContent = '';
      const p = document.createElement('p');
      p.textContent = 'That deal is not here. ';
      const a = document.createElement('a');
      a.href = '#/';
      a.textContent = 'Back to all deals';
      p.appendChild(a);
      view.appendChild(p);
      document.title = 'Deal not found · FrostFind';
      return;
    }
    renderDetail(view, deal);
    document.title = deal.product + ' — ' + deal.store + ' · FrostFind';
    return;
  }
  controls.hidden = false;
  const state = parsed.state;
  syncControls(state);
  const deals = applyFilters(state);
  countLine.textContent = deals.length + ' deal' + (deals.length === 1 ? '' : 's') + ' found';
  renderList(view, deals);
  document.title = 'FrostFind — Black Friday & Cyber Monday deal finder';
}

function currentState() {
  const parsed = readHash();
  return parsed.route === 'list' ? parsed.state : defaultState();
}

searchInput.addEventListener('input', () => {
  const state = currentState();
  state.q = searchInput.value;
  writeHash(state);
});
categorySelect.addEventListener('change', () => {
  const state = currentState();
  state.cat = categorySelect.value;
  writeHash(state);
});
storeSelect.addEventListener('change', () => {
  const state = currentState();
  state.store = storeSelect.value;
  writeHash(state);
});
discountSelect.addEventListener('change', () => {
  const state = currentState();
  state.min = Number(discountSelect.value);
  writeHash(state);
});
sortSelect.addEventListener('change', () => {
  const state = currentState();
  state.sort = sortSelect.value;
  writeHash(state);
});

fillSelect(categorySelect, CATEGORIES, 'All categories');
fillSelect(storeSelect, STORES, 'All stores');
for (const [value, label] of [['0', 'Any discount'], ['20', '20% off or more'], ['40', '40% off or more'], ['50', '50% off or more']]) {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = label;
  discountSelect.appendChild(opt);
}
for (const [value, sort] of Object.entries(SORTS)) {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = sort.label;
  sortSelect.appendChild(opt);
}

window.addEventListener('hashchange', render);
render();
