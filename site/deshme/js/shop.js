/* d'eshme collection page: /collections/all, /collections/<handle>, and the wishlist (?saved=1) */
(function () {
  'use strict';
  const D = window.Deshme, { $, esc, inr } = D, qs = new URLSearchParams(location.search);
  const f = { cat: 'all', scents: [], sizes: [], max: null, stock: false, q: qs.get('q') || '', saved: qs.get('saved') === '1', sort: 'featured' };
  let data;
  const fromPath = () => { const m = location.pathname.match(/^\/collections\/([a-z0-9-]+)/); f.cat = m ? m[1] : 'all'; };
  const flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const chip = (attr, on, label) => `<button type="button" class="filter-chip ${on ? 'active' : ''}" aria-pressed="${on}" ${attr}>${label}</button>`;
  $('productSearchInput').value = f.q;
  if (qs.get('focus') === 'search') $('productSearchInput').focus();

  function render() {
    if (!data) return;
    const all = data.products;
    if (data.failed || !all.length) {
      $('shopFilters').hidden = true; document.querySelector('.shop-bar').hidden = true;
      $('collectionGrid').innerHTML = data.failed ? '<div class="shop-empty"><p>The perfumes could not load. Please check your internet and try again.</p><button type="button" class="btn-black-pill" onclick="location.reload()">Try again</button></div>' : '<div class="shop-empty"><p>New perfumes are coming soon.</p></div>';
      return;
    }
    const title = f.saved ? 'Your wishlist' : f.cat === 'all' ? '' : D.colTitle(f.cat) || 'Perfumes';
    $('title').innerHTML = title ? esc(title) : "Every <em>d'eshme</em> fragrance";
    document.title = (title || 'Shop perfumes') + " | d'eshme";
    $('categoryFilterBar').innerHTML = chip('data-cat="all"', f.cat === 'all' && !f.saved, `All (${all.length})`) + data.collections.map((c) => chip(`data-cat="${esc(c.handle)}"`, f.cat === c.handle && !f.saved, `${esc(c.title)} (${c.count})`)).join('') + chip('data-saved', f.saved, '♡ Wishlist');
    const scents = D.SCENTS.filter(([s]) => all.some((p) => D.scentsOf(p).includes(s)));
    $('scentSet').hidden = !scents.length;
    $('scentFilterBar').innerHTML = scents.map(([s, , art]) => chip(`data-scent="${s}"`, f.scents.includes(s), D.noteImg(art) + s)).join('');
    const sizes = [...new Set(all.flatMap((p) => p.variants.map((v) => v.title)).filter(Boolean))].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b));
    $('sizeSet').hidden = sizes.length < 2;
    $('sizeFilterBar').innerHTML = sizes.map((s) => chip(`data-size="${esc(s)}"`, f.sizes.includes(s), esc(s))).join('');
    const prices = all.map((p) => D.mainVariant(p).price), low = Math.floor(Math.min(...prices) / 10) * 10, high = Math.ceil(Math.max(...prices) / 10) * 10, top = Math.min(f.max ?? high, high);
    $('priceSet').hidden = low === high;
    Object.assign($('priceRange'), { min: low, max: high }); $('priceRange').value = top;
    $('priceNow').textContent = inr(top); $('priceLow').textContent = inr(low); $('priceHigh').textContent = inr(high);
    $('stockOnly').checked = f.stock;

    const q = f.q.toLowerCase();
    const list = all.filter((p) => (f.saved ? D.wished(p.handle) : f.cat === 'all' || p.collections.includes(f.cat))
      && (!f.scents.length || f.scents.some((s) => D.scentsOf(p).includes(s)))
      && (!f.sizes.length || p.variants.some((v) => f.sizes.includes(v.title)))
      && D.mainVariant(p).price <= top && (!f.stock || D.inStock(p))
      && (!q || [p.title, p.short, p.type, ...p.tags, ...D.scentsOf(p)].join(' ').toLowerCase().includes(q)));
    const price = (p) => D.mainVariant(p).price;
    if (f.sort === 'low') list.sort((a, b) => price(a) - price(b));
    if (f.sort === 'high') list.sort((a, b) => price(b) - price(a));
    if (f.sort === 'new') list.sort((a, b) => b.created.localeCompare(a.created));
    if (f.sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (f.sort === 'featured') list.sort((a, b) => b.sold - a.sold);

    const used = f.scents.length + f.sizes.length + (top < high) + f.stock + (f.cat !== 'all' || f.saved);
    $('filterTitle').textContent = used ? `Filters (${used})` : 'Filters';
    document.querySelector('#shopFilters [data-clear-filters]').hidden = !used;
    const n = list.length;
    $('collectionCountLabel').textContent = n === all.length ? `${n} product${n === 1 ? '' : 's'}` : `${n} of ${all.length} products`;
    // the last tile fills whatever is left of the row
    $('collectionGrid').innerHTML = n ? list.map(D.card).join('') + `<aside class="help-tile" style="--c3:${3 - n % 3};--c2:${2 - n % 2}"><h3>Not sure which one?</h3><p>Tell us what you like and we will suggest a scent on WhatsApp.</p><a class="btn-wa" href="${D.waLink("Hello d'eshme! Please help me choose a scent.")}" target="_blank" rel="noopener">Ask on WhatsApp</a></aside>`
      : `<div class="shop-empty"><p>${f.saved ? 'Nothing saved yet. Tap the heart on a perfume to keep it here.' : 'Nothing matches these filters.'}</p><button type="button" class="btn-black-pill" data-clear-filters>${f.saved ? 'See all perfumes' : 'Clear all filters'}</button></div>`;
  }

  const go = (cat, saved) => { f.cat = cat; f.saved = !!saved; history.pushState(null, '', '/collections/' + cat + (saved ? '?saved=1' : '')); };
  document.querySelector('main').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat],[data-saved],[data-scent],[data-size],[data-clear-filters]'); if (!b) return;
    const d = b.dataset; let again = '';
    if (d.cat) { go(d.cat); again = `[data-cat="${d.cat}"]`; }
    else if ('saved' in d) { go('all', !f.saved); again = '[data-saved]'; }
    else if (d.scent) { f.scents = flip(f.scents, d.scent); again = `[data-scent="${d.scent}"]`; }
    else if (d.size) { f.sizes = flip(f.sizes, d.size); again = `[data-size="${CSS.escape(d.size)}"]`; }
    else { Object.assign(f, { scents: [], sizes: [], max: null, stock: false, q: '' }); $('productSearchInput').value = ''; go('all'); }
    render();
    if (again) document.querySelector(again)?.focus({ preventScroll: true });       // the chips were drawn again
  });
  $('priceRange').addEventListener('input', (e) => { f.max = +e.target.value; render(); });
  $('stockOnly').addEventListener('change', (e) => { f.stock = e.target.checked; render(); });
  $('productSearchInput').addEventListener('input', (e) => { f.q = e.target.value.trim(); render(); });
  $('sortSelect').addEventListener('change', (e) => { f.sort = e.target.value; render(); });
  document.addEventListener('deshme:wish', () => { if (f.saved) render(); });
  addEventListener('popstate', () => { fromPath(); f.saved = new URLSearchParams(location.search).get('saved') === '1'; render(); });
  $('shopFilters').open = innerWidth > 900;
  fromPath();
  D.load().then((d) => { data = d; render(); });
})();
