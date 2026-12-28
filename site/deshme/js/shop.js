/* d'eshme collection page: /collections/all, /collections/<handle>, search (?focus=search, ?q=) and the wishlist (?saved=1) */
(function () {
  'use strict';
  const D = window.Deshme, { $, esc, inr } = D, qs = new URLSearchParams(location.search), root = $('shop');
  const NONE = { cat: 'all', saved: false, scent: '', sizes: [], max: null, stock: false, q: '' };
  const f = { ...NONE, q: qs.get('q') || '', saved: qs.get('saved') === '1', sort: 'featured' };
  const SORTS = [['featured', 'Most popular'], ['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['rating', 'Top rated']];
  let data, io;
  const fromPath = () => { const m = location.pathname.match(/^\/collections\/([a-z0-9-]+)/); f.cat = m ? m[1] : 'all'; };
  const price = (p) => D.mainVariant(p).price, flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const opt = (attr, on, label) => `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" ${attr}>${label}</button>`;

  /* the filter panel stands outside the page, so it stays in place whatever the page does */
  document.querySelector('.sp-sheet')?.remove();
  const sheet = document.createElement('div'); sheet.className = 'sp-sheet'; sheet.inert = true;
  sheet.innerHTML = `<div class="sp-box" role="dialog" aria-modal="true" aria-label="Filter"><header><h2>Filter</h2><button type="button" data-shut aria-label="Close filter">✕</button></header>
    <fieldset><legend>Sort by</legend><div class="sp-opts" id="sorts"></div></fieldset>
    <fieldset id="colSet"><legend>Collection</legend><div class="sp-opts" id="cols"></div></fieldset>
    <fieldset id="sizeSet"><legend>Size</legend><div class="sp-opts" id="sizes"></div></fieldset>
    <fieldset id="priceSet"><legend>Price up to <span id="priceNow"></span></legend><input type="range" id="priceRange" step="10" aria-label="Highest price"></fieldset>
    <fieldset><label>Only my wishlist<input type="checkbox" id="savedOnly"></label><label>In stock only<input type="checkbox" id="stockOnly"></label></fieldset>
    <div class="sp-foot"><button type="button" data-clear>Clear all</button><button type="button" data-shut id="showBtn"></button></div></div>`;
  document.body.append(sheet);
  function open(on) {
    sheet.classList.toggle('open', on); sheet.inert = !on; $('filterBtn').setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : '';
    (on ? sheet.querySelector('[data-shut]') : $('filterBtn')).focus({ preventScroll: true });
  }

  function card(p, i) {
    const v = D.mainVariant(p), off = D.offPct(v), ok = D.inStock(p), on = D.wished(p.handle), sc = D.scentsOf(p).slice(0, 3).join(', ');
    const tag = !ok ? '<span class="sp-tag out">Sold out</span>' : off ? `<span class="sp-tag off">${off}% off</span>` : p.tags.some((t) => /^new$/i.test(t)) ? '<span class="sp-tag">New</span>' : '';
    return `<article class="sp-card${ok ? '' : ' gone'}" style="--k:${i % 4}"><span class="sp-pic">${D.pic(p)}</span>
      <h2><a href="${esc(p.url)}">${esc(p.title)}</a></h2><p>${[tag, esc(v.title), sc].filter(Boolean).join(' · ')}</p>
      <div class="sp-row"><b>${inr(v.price)}${off ? `<s>${inr(v.compare)}</s>` : ''}</b>${p.soon ? `<a class="sp-wa" href="${D.orderLink(p)}" target="_blank" rel="noopener">WhatsApp</a>` : ok ? `<button type="button" class="sp-add" data-put="${v.id}" aria-label="Add ${esc(p.title)} to bag">+</button>` : ''}</div>
      <button type="button" class="p-heart ${on ? 'wished' : ''}" data-wish="${esc(p.handle)}" aria-pressed="${on}" aria-label="Save ${esc(p.title)}">${on ? '♥' : '♡'}</button></article>`;
  }

  function render(quiet) {
    if (!data || !root.isConnected) return;
    const all = data.products, grid = $('grid');
    if (data.failed || !all.length) {
      grid.innerHTML = data.failed ? '<div class="sp-none"><p>The perfumes could not load. Please check your internet and try again.</p><button type="button" class="sp-again" onclick="location.reload()">Try again</button></div>' : '<p class="sp-none">New perfumes are coming soon.</p>';
      return;
    }
    const title = f.saved ? 'Your wishlist' : f.cat === 'all' ? '' : D.colTitle(f.cat) || 'Perfumes';
    $('title').textContent = title || 'Our perfumes'; document.title = (title || 'Shop perfumes') + " | d'eshme"; $('filterBtn').hidden = false;
    const scents = D.SCENTS.map((s) => s[0]).filter((s) => all.some((p) => D.scentsOf(p).includes(s)));
    $('chips').innerHTML = scents.length ? opt('data-scent=""', !f.scent, 'All') + scents.map((s) => opt(`data-scent="${s}"`, f.scent === s, s)).join('') : '';

    const sizes = [...new Set(all.flatMap((p) => p.variants.map((v) => v.title)).filter(Boolean))].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b));
    const low = Math.floor(Math.min(...all.map(price)) / 10) * 10, high = Math.ceil(Math.max(...all.map(price)) / 10) * 10, top = Math.min(f.max ?? high, high);
    $('sorts').innerHTML = SORTS.filter(([k]) => k !== 'rating' || all.some((p) => p.rating)).map(([k, t]) => opt(`data-sort="${k}"`, f.sort === k, t)).join('');
    $('colSet').hidden = !data.collections.length; $('cols').innerHTML = opt('data-cat="all"', f.cat === 'all', 'All') + data.collections.map((c) => opt(`data-cat="${esc(c.handle)}"`, f.cat === c.handle, esc(c.title))).join('');
    $('sizeSet').hidden = sizes.length < 2; $('sizes').innerHTML = sizes.map((s) => opt(`data-size="${esc(s)}"`, f.sizes.includes(s), esc(s))).join('');
    $('priceSet').hidden = low === high; Object.assign($('priceRange'), { min: low, max: high }); $('priceRange').value = top; $('priceNow').textContent = inr(top);
    $('savedOnly').checked = f.saved; $('stockOnly').checked = f.stock;

    const word = f.q.toLowerCase(), list = all.filter((p) => (!f.saved || D.wished(p.handle)) && (f.cat === 'all' || p.collections.includes(f.cat)) && (!f.scent || D.scentsOf(p).includes(f.scent))
      && (!f.sizes.length || p.variants.some((v) => f.sizes.includes(v.title))) && price(p) <= top && (!f.stock || D.inStock(p))
      && (!word || [p.title, p.short, p.type, ...p.tags, ...D.scentsOf(p)].join(' ').toLowerCase().includes(word)));
    const by = { low: (a, b) => price(a) - price(b), high: (a, b) => price(b) - price(a), new: (a, b) => b.created.localeCompare(a.created), rating: (a, b) => (b.rating || 0) - (a.rating || 0), featured: (a, b) => b.sold - a.sold };
    list.sort(by[f.sort]);
    const used = f.sizes.length + (top < high) + f.stock + f.saved + (f.cat !== 'all') + (f.sort !== 'featured'), n = list.length;
    $('filterBtn').lastElementChild.textContent = used ? `Filter (${used})` : 'Filter'; $('count').textContent = n; $('count').setAttribute('aria-label', `${n} perfumes`); $('showBtn').textContent = n ? `Show ${n} perfume${n > 1 ? 's' : ''}` : 'Nothing matches';
    grid.classList.toggle('quiet', !!quiet || D.calm);
    grid.innerHTML = n ? list.map(card).join('') + `<aside class="sp-help" style="--c:${n % 4 && n % 4 < 3 ? 4 - n % 4 : 4}"><div><h2>Not sure which one?</h2><p>Tell us what you like and we will suggest a scent.</p></div><a href="${D.waLink("Hello d'eshme! Please help me choose a scent.")}" target="_blank" rel="noopener">Ask on WhatsApp</a></aside>`
      : `<div class="sp-none"><p>${f.saved ? 'Nothing saved yet. Tap the heart on a perfume to keep it here.' : 'No perfume matches this.'}</p><button type="button" class="sp-again" data-clear>See all perfumes</button></div>`;
    io?.disconnect(); const cards = [...grid.querySelectorAll('.sp-card')];
    if (quiet || D.calm || !('IntersectionObserver' in window)) cards.forEach((e) => e.classList.add('in'));
    else { io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -4% 0px' }); cards.forEach((e) => io.observe(e)); }
  }

  const go = () => history.pushState(null, '', '/collections/' + f.cat + (f.saved ? '?saved=1' : ''));
  const toTop = () => { const g = $('grid').getBoundingClientRect().top, h = $('chips').getBoundingClientRect().bottom; if (g < h - 4) scrollBy({ top: g - h, behavior: 'instant' }); };      // start at the first card, not in the middle of the new list
  const find = (on) => { $('find').hidden = !on; if (on) $('findInput').focus(); else if (f.q) { f.q = $('findInput').value = ''; render(); } };
  function click(e) {
    const b = e.target.closest('[data-scent],[data-sort],[data-cat],[data-size],[data-clear],[data-shut],[data-put]'); if (!b) return;
    const d = b.dataset; let again = '';
    if ('shut' in d) { open(false); return toTop(); }
    if (d.put) {
      b.disabled = true;
      D.add(d.put, 1, b).then((ok) => { b.disabled = false; if (!ok) return; D.toast('Added to your bag'); b.classList.add('done'); b.textContent = '✓'; setTimeout(() => { b.classList.remove('done'); b.textContent = '+'; }, 1400); });
      return;
    }
    if ('scent' in d) { f.scent = f.scent === d.scent ? '' : d.scent; again = `[data-scent="${f.scent}"]`; }
    else if (d.sort) { f.sort = d.sort; again = `[data-sort="${d.sort}"]`; }
    else if (d.cat) { f.cat = d.cat; go(); again = `[data-cat="${d.cat}"]`; }
    else if (d.size) { f.sizes = flip(f.sizes, d.size); again = `[data-size="${CSS.escape(d.size)}"]`; }
    else { Object.assign(f, NONE, { sort: 'featured' }); $('findInput').value = ''; $('find').hidden = true; go(); }
    const x = $('chips').scrollLeft; render(); $('chips').scrollLeft = 'clear' in d ? 0 : x;
    const el = again ? document.querySelector(again) : null; el?.focus({ preventScroll: true });       // the buttons were drawn again
    if ('scent' in d) { toTop(); const c = $('chips'), r = el.getBoundingClientRect(); c.scrollBy({ left: r.left + r.width / 2 - c.clientWidth / 2, behavior: D.calm ? 'auto' : 'smooth' }); }
  }
  root.addEventListener('click', click); sheet.addEventListener('click', (e) => { if (e.target === sheet) open(false); else click(e); });
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
  $('filterBtn').onclick = () => open(true);
  $('priceRange').addEventListener('input', (e) => { f.max = +e.target.value; render(true); });
  $('stockOnly').addEventListener('change', (e) => { f.stock = e.target.checked; render(); });
  $('savedOnly').addEventListener('change', (e) => { f.saved = e.target.checked; go(); render(); });
  $('findInput').addEventListener('input', (e) => { f.q = e.target.value.trim(); render(true); }); $('findClose').onclick = () => find(false);
  document.querySelector('.hdr-icon[aria-label="Search"]')?.addEventListener('click', (e) => { if (!root.isConnected) return; e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); find(true); });
  document.addEventListener('deshme:wish', () => { if (f.saved) render(true); });
  addEventListener('popstate', () => { fromPath(); f.saved = new URLSearchParams(location.search).get('saved') === '1'; render(); });
  const measure = () => root.style.setProperty('--hh', $('siteHeader').offsetHeight + 'px'); measure(); addEventListener('resize', measure);
  fromPath(); if (f.q) { $('findInput').value = f.q; $('find').hidden = false; } if (qs.get('focus') === 'search') find(true);
  D.load().then((d) => { data = d; render(); });
})();
