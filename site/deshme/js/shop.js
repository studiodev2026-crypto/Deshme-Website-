/* d'eshme collection page: /collections/all, /collections/<handle>, search (?focus=search, ?q=) and the wishlist (?saved=1) */
(function () {
  'use strict';
  const D = window.Deshme, { $, esc, inr } = D, qs = new URLSearchParams(location.search), root = $('shop');
  const NONE = { cat: 'all', saved: false, scent: '', sizes: [], max: null, stock: false, q: '', who: '', occ: '', last: false };
  /* Who it is for, when to wear it, and how long it lasts. Tags set in Admin > Products decide ("For him", "Party",
     "Long lasting", "8 hours"); a perfume without such tags is placed by its scent family. */
  const WHO = [['her', 'For her', /\b(for )?(her|women|woman|female|ladies)\b/i], ['him', 'For him', /\b(for )?(him|men|man|male|gents)\b/i], ['unisex', 'Unisex', /\bunisex\b/i]];
  const OCC = [['daily', 'Daily wear', /\b(daily|office|work|everyday|day ?time|college)\b/i, ['Citrus', 'Fresh']], ['party', 'Party', /\b(party|night|evening|club)\b/i, ['Woody', 'Spicy']],
    ['date', 'Date night', /\b(date|romantic|romance)\b/i, ['Sweet', 'Fruity', 'Floral']], ['festive', 'Festive', /\b(wedding|festive|festival|diwali|eid|shaadi)\b/i, ['Woody', 'Floral', 'Spicy']], ['gift', 'Gifting', /\bgift/i, []]];
  const LAST = /long[ -]?lasting|\b(\d{1,2}) ?\+? ?(hours?|hrs?)\b|extrait|\bparfum\b|eau de parfum|\bedp\b/i;
  const words = (p) => [...p.tags, ...p.collections, p.type || ''].join(' | ');
  const whoOf = (p) => {
    const w = words(p), set = WHO.filter((x) => x[2].test(w)).map((x) => x[0]); if (set.length) return set.includes('unisex') || set.length > 1 ? ['unisex'] : set;
    const sc = D.scentsOf(p), her = sc.some((s) => ['Floral', 'Sweet', 'Fruity'].includes(s)), him = sc.some((s) => ['Woody', 'Spicy'].includes(s));
    return [her && !him ? 'her' : him && !her ? 'him' : 'unisex'];
  };
  const occOf = (p) => {
    const w = words(p) + ' ' + (p.short || ''), set = OCC.filter((x) => x[2].test(w)).map((x) => x[0]); if (set.length) return set;
    const sc = D.scentsOf(p); return OCC.filter((x) => x[3].some((s) => sc.includes(s))).map((x) => x[0]);
  };
  const lastsOf = (p) => LAST.test(words(p) + ' ' + (p.short || '') + ' ' + (p.description || ''));
  const cache = new Map(), facts = (p) => { if (!cache.has(p)) cache.set(p, { who: whoOf(p), occ: occOf(p), last: lastsOf(p) }); return cache.get(p); };
  const ICON = { all: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>', her: '<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>', him: '<circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/>', unisex: '<circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
    last: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', daily: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5h6v2"/>', party: '<path d="M8 21h8M12 15v6M6 3h12l-6 12z"/>',
    date: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>', festive: '<path d="M12 3l2.500 5.500L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.500-.5z"/>', gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11M12 9c-2-4-6-3-4 0M12 9c2-4 6-3 4 0"/>' };
  const ico = (k) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const f = { ...NONE, q: qs.get('q') || '', saved: qs.get('saved') === '1', sort: 'featured', who: qs.get('for') || '', occ: qs.get('occasion') || '', last: qs.get('lasting') === '1' };
  const SORTS = [['featured', 'Most popular'], ['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['rating', 'Top rated']];
  let data, io;
  /* the six perfumes of d'eshme, one for every moment; the shop shows only these when they are in the catalog */
  const SIX = [['emerald-woods', 'office', 'emerald'], ['azure-citrus', 'everyday', 'azure'], ['velvet-orchid', 'date night', 'violet'], ['ruby-spice', 'party', 'ruby'], ['golden-vanilla', 'cozy days', 'golden'], ['copy-of-desmi-royal-oud', 'weddings', 'clear']];
  const six = (p) => { const i = SIX.findIndex((x) => x[0] === p.handle); return i < 0 ? 99 : i; };
  const forOf = (p) => (SIX.find((x) => x[0] === p.handle) || [])[1];
  const fromPath = () => { const m = location.pathname.match(/^\/collections\/([a-z0-9-]+)/); f.cat = m ? m[1] : 'all'; };
  const price = (p) => D.mainVariant(p).price, flip = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const opt = (attr, on, label) => `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" ${attr}>${label}</button>`;

  /* the filter panel stands outside the page, so it stays in place whatever the page does */
  document.querySelector('.sp-sheet')?.remove();
  const sheet = document.createElement('div'); sheet.className = 'sp-sheet'; sheet.inert = true;
  sheet.innerHTML = `<div class="sp-box" role="dialog" aria-modal="true" aria-label="Filter"><header><h2>Filter</h2><button type="button" data-shut aria-label="Close filter">✕</button></header>
    <fieldset><legend>Sort by</legend><div class="sp-opts" id="sorts"></div></fieldset>
    <fieldset id="scentSet"><legend>Scent</legend><div class="sp-opts" id="scents"></div></fieldset>
    <fieldset id="whoSet"><legend>For</legend><div class="sp-opts" id="whos"></div></fieldset>
    <fieldset id="occSet"><legend>Occasion</legend><div class="sp-opts" id="occs"></div></fieldset>
    <fieldset id="colSet"><legend>Collection</legend><div class="sp-opts" id="cols"></div></fieldset>
    <fieldset id="sizeSet"><legend>Size</legend><div class="sp-opts" id="sizes"></div></fieldset>
    <fieldset id="priceSet"><legend>Price up to <span id="priceNow"></span></legend><input type="range" id="priceRange" step="10" aria-label="Highest price"></fieldset>
    <fieldset><label id="lastRow">Long lasting only<input type="checkbox" id="lastOnly"></label><label>Only my wishlist<input type="checkbox" id="savedOnly"></label><label>In stock only<input type="checkbox" id="stockOnly"></label></fieldset>
    <div class="sp-foot"><button type="button" data-clear>Clear all</button><button type="button" data-shut id="showBtn"></button></div></div>`;
  document.body.append(sheet);
  function open(on) {
    sheet.classList.toggle('open', on); sheet.inert = !on; $('filterBtn').setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : '';
    (on ? sheet.querySelector('[data-shut]') : $('filterBtn')).focus({ preventScroll: true });
  }

  function card(p, i) {
    const v = D.mainVariant(p), off = D.offPct(v), ok = D.inStock(p), on = D.wished(p.handle), sc = D.scentsOf(p).slice(0, 3).join(', '), fx = facts(p), who = { her: 'For her', him: 'For him', unisex: 'Unisex' }[fx.who[0]];
    const tag = !ok ? '<span class="sp-tag out">Sold out</span>' : off ? `<span class="sp-tag off">${off}% off</span>` : p.tags.some((t) => /^new$/i.test(t)) ? '<span class="sp-tag">New</span>' : '';
    return `<article class="sp-card${ok ? '' : ' gone'}" style="--k:${i % 4}"><span class="sp-pic">${D.pic(p)}</span>
      ${forOf(p) ? `<small class="sp-for">For ${forOf(p)}</small>` : ''}<h2><a href="${esc(p.url)}">${esc(p.title)}</a></h2><p class="sp-meta">${!ok || off ? tag : ''}</p>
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
    const named = { her: 'Perfumes for her', him: 'Perfumes for him', unisex: 'Unisex perfumes' }[f.who] || (f.occ && (OCC.find((x) => x[0] === f.occ) || [])[1] + ' perfumes') || (f.last && 'Long lasting perfumes');
    const title = f.saved ? 'Your wishlist' : f.cat === 'all' ? named || '' : D.colTitle(f.cat) || 'Perfumes';
    $('title').textContent = title || 'The collection'; document.title = (title || 'Shop perfumes') + " | d'eshme"; $('filterBtn').hidden = false;
    const scents = D.SCENTS.map((s) => s[0]).filter((s) => all.some((p) => D.scentsOf(p).includes(s)));
    $('scentSet').hidden = !scents.length; $('scents').innerHTML = scents.map((s) => opt(`data-scent="${s}"`, f.scent === s, s)).join('');
    $('chips').innerHTML = scents.length ? opt('data-scent=""', !f.scent, 'All') + scents.map((s) => opt(`data-scent="${s}"`, f.scent === s, s)).join('') : '';

    const count = (fn) => all.filter(fn).length;
    const tiles = [['all', 'all', 'All', all.length], ['last', '1', 'Long lasting', count((p) => facts(p).last)],
      ...OCC.map(([k, t]) => ['occ', k, t, count((p) => facts(p).occ.includes(k))])].filter((x) => x[3]);
    const isOn = ([g, k]) => (g === 'all' ? !f.occ && !f.last : g === 'last' ? f.last : f[g] === k);
    $('by').innerHTML = tiles.length > 1 ? tiles.map((x) => `<button type="button" class="by-${x[1] === '1' ? 'last' : x[1]}${isOn(x) ? ' on' : ''}" aria-pressed="${isOn(x)}" data-by="${x[0]}" data-k="${x[1]}"><i>${ico(x[1] === '1' ? 'last' : x[1])}</i><b>${x[2].replace(' & ', ' &amp; ')}</b><small>${x[3]} perfume${x[3] > 1 ? 's' : ''}</small></button>`).join('') : '';
    const whos = WHO.filter(([k]) => count((p) => facts(p).who.includes(k))), occs = OCC.filter(([k]) => count((p) => facts(p).occ.includes(k)));
    $('whoSet').hidden = !whos.length; $('whos').innerHTML = whos.map(([k, t]) => opt(`data-by="who" data-k="${k}"`, f.who === k, t)).join('');
    $('occSet').hidden = !occs.length; $('occs').innerHTML = occs.map(([k, t]) => opt(`data-by="occ" data-k="${k}"`, f.occ === k, t)).join('');
    $('lastRow').hidden = !count((p) => facts(p).last); $('lastOnly').checked = f.last;
    const sizes = [...new Set(all.flatMap((p) => p.variants.map((v) => v.title)).filter(Boolean))].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b));
    const low = Math.floor(Math.min(...all.map(price)) / 10) * 10, high = Math.ceil(Math.max(...all.map(price)) / 10) * 10, top = Math.min(f.max ?? high, high);
    $('sorts').innerHTML = SORTS.filter(([k]) => k !== 'rating' || all.some((p) => p.rating)).map(([k, t]) => opt(`data-sort="${k}"`, f.sort === k, t)).join('');
    $('colSet').hidden = !data.collections.length; $('cols').innerHTML = opt('data-cat="all"', f.cat === 'all', 'All') + data.collections.map((c) => opt(`data-cat="${esc(c.handle)}"`, f.cat === c.handle, esc(c.title))).join('');
    $('sizeSet').hidden = sizes.length < 2; $('sizes').innerHTML = sizes.map((s) => opt(`data-size="${esc(s)}"`, f.sizes.includes(s), esc(s))).join('');
    $('priceSet').hidden = low === high; Object.assign($('priceRange'), { min: low, max: high }); $('priceRange').value = top; $('priceNow').textContent = inr(top);
    $('savedOnly').checked = f.saved; $('stockOnly').checked = f.stock;

    const word = f.q.toLowerCase(), list = all.filter((p) => (!f.saved || D.wished(p.handle)) && (f.cat === 'all' || p.collections.includes(f.cat)) && (!f.scent || D.scentsOf(p).includes(f.scent)) && (!f.who || facts(p).who.includes(f.who)) && (!f.occ || facts(p).occ.includes(f.occ)) && (!f.last || facts(p).last)
      && (!f.sizes.length || p.variants.some((v) => f.sizes.includes(v.title))) && price(p) <= top && (!f.stock || D.inStock(p))
      && (!word || [p.title, p.short, p.type, ...p.tags, ...D.scentsOf(p)].join(' ').toLowerCase().includes(word)));
    const by = { low: (a, b) => price(a) - price(b), high: (a, b) => price(b) - price(a), new: (a, b) => b.created.localeCompare(a.created), rating: (a, b) => (b.rating || 0) - (a.rating || 0), featured: (a, b) => (six(a) - six(b)) || b.sold - a.sold };
    list.sort(by[f.sort]);
    const used = !!f.scent + !!f.who + !!f.occ + f.last + f.sizes.length + (top < high) + f.stock + f.saved + (f.cat !== 'all') + (f.sort !== 'featured'), n = list.length;
    $('filterBtn').lastElementChild.textContent = used ? `Filter (${used})` : 'Filter'; $('count').textContent = n; $('count').setAttribute('aria-label', `${n} perfumes`); $('showBtn').textContent = n ? `Show ${n} perfume${n > 1 ? 's' : ''}` : 'Nothing matches';
    grid.classList.toggle('quiet', !!quiet || D.calm);
    grid.innerHTML = n ? list.map(card).join('') + `<aside class="sp-help" style="--c:${n % 4 && n % 4 < 3 ? 4 - n % 4 : 4}"><div><h2>Not sure which one?</h2><p>Tell us what you like and we will suggest a scent.</p></div><a href="${D.waLink("Hello d'eshme! Please help me choose a scent.")}" target="_blank" rel="noopener">Ask on WhatsApp</a></aside>`
      : `<div class="sp-none"><p>${f.saved ? 'Nothing saved yet. Tap the heart on a perfume to keep it here.' : 'No perfume matches this.'}</p><button type="button" class="sp-again" data-clear>See all perfumes</button></div>`;
    io?.disconnect(); const cards = [...grid.querySelectorAll('.sp-card')];
    if (quiet || D.calm || !('IntersectionObserver' in window)) cards.forEach((e) => e.classList.add('in'));
    else { io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -4% 0px' }); cards.forEach((e) => io.observe(e)); }
  }

  const go = () => { const u = new URLSearchParams(); if (f.saved) u.set('saved', '1'); if (f.who) u.set('for', f.who); if (f.occ) u.set('occasion', f.occ); if (f.last) u.set('lasting', '1'); history.pushState(null, '', '/collections/' + f.cat + (u.size ? '?' + u : '')); const here = location.pathname + location.search; document.querySelectorAll('#hcNav a').forEach((x) => x.toggleAttribute('aria-current', x.getAttribute('href') === here)); };
  const toTop = () => { const g = $('grid').getBoundingClientRect().top, h = $('siteHeader').getBoundingClientRect().bottom + 8; if (g < h - 4) scrollBy({ top: g - h, behavior: 'instant' }); };      // start at the first card, not in the middle of the new list
  const find = (on) => { $('find').hidden = !on; if (on) $('findInput').focus(); else if (f.q) { f.q = $('findInput').value = ''; render(); } };
  function click(e) {
    const b = e.target.closest('[data-by],[data-scent],[data-sort],[data-cat],[data-size],[data-clear],[data-shut],[data-put]'); if (!b) return;
    const d = b.dataset; let again = '';
    if ('shut' in d) { open(false); return toTop(); }
    if (d.put) {
      b.disabled = true;
      D.add(d.put, 1, b).then((ok) => { b.disabled = false; if (!ok) return; D.toast('Added to your bag'); b.classList.add('done'); b.textContent = '✓'; setTimeout(() => { b.classList.remove('done'); b.textContent = '+'; }, 1400); });
      return;
    }
    if (d.by) { if (d.by === 'all') { f.who = f.occ = ''; f.last = false; } else if (d.by === 'last') f.last = !f.last; else f[d.by] = f[d.by] === d.k ? '' : d.k; go(); again = `[data-by="${d.by}"][data-k="${d.k}"]`; }
    else if ('scent' in d) { f.scent = f.scent === d.scent ? '' : d.scent; again = `[data-scent="${f.scent}"]`; }
    else if (d.sort) { f.sort = d.sort; again = `[data-sort="${d.sort}"]`; }
    else if (d.cat) { f.cat = d.cat; go(); again = `[data-cat="${d.cat}"]`; }
    else if (d.size) { f.sizes = flip(f.sizes, d.size); again = `[data-size="${CSS.escape(d.size)}"]`; }
    else { Object.assign(f, NONE, { sort: 'featured' }); $('findInput').value = ''; $('find').hidden = true; go(); }
    const x = $('chips').scrollLeft; render(); $('chips').scrollLeft = 'clear' in d ? 0 : x;
    const el = again ? document.querySelector(again) : null; el?.focus({ preventScroll: true });       // the buttons were drawn again
    
  }
  root.addEventListener('click', click); sheet.addEventListener('click', (e) => { if (e.target === sheet) open(false); else click(e); });
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
  $('filterBtn').onclick = () => open(true);
  $('priceRange').addEventListener('input', (e) => { f.max = +e.target.value; render(true); });
  $('lastOnly').addEventListener('change', (e) => { f.last = e.target.checked; go(); render(); });
  $('stockOnly').addEventListener('change', (e) => { f.stock = e.target.checked; render(); });
  $('savedOnly').addEventListener('change', (e) => { f.saved = e.target.checked; go(); render(); });
  $('findInput').addEventListener('input', (e) => { f.q = e.target.value.trim(); render(true); }); $('findClose').onclick = () => find(false);
  document.querySelector('.hdr-icon[aria-label="Search"]')?.addEventListener('click', (e) => { if (!root.isConnected) return; e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); find(true); });
  document.addEventListener('deshme:wish', () => { if (f.saved) render(true); });
  addEventListener('popstate', () => { fromPath(); const u = new URLSearchParams(location.search); Object.assign(f, { saved: u.get('saved') === '1', who: u.get('for') || '', occ: u.get('occasion') || '', last: u.get('lasting') === '1' }); render(); });
  const measure = () => root.style.setProperty('--hh', $('siteHeader').offsetHeight + 'px'); measure(); addEventListener('resize', measure);
  fromPath(); if (f.q) { $('findInput').value = f.q; $('find').hidden = false; } if (qs.get('focus') === 'search') find(true);
  $('offer').href = D.waLink("Hi d'eshme! Please send me today's crazy discount.");
  D.load().then((d) => {
    const combo = d.products.find((p) => /\b(combo|bundle|gift ?set|set of (6|7|six|seven)|week box|discovery set)\b/i.test([p.title, ...(p.tags || [])].join(' ')));
    const mine = SIX.map((x) => d.products.find((p) => p.handle === x[0])).filter(Boolean);
    if (mine.length >= 4) d = { ...d, products: mine };          // only the six perfumes on this page
    data = d; render(); comboBox(mine, combo);
  });
  $('combo').addEventListener('click', (e) => { const c = $('spCombo'); if (c.hidden) return; e.preventDefault(); c.scrollIntoView({ behavior: D.calm ? 'auto' : 'smooth', block: 'center' }); });

  /* ---------- the surprise combo at the end: a closed box that opens when it comes into view ---------- */
  function comboBox(mine, combo) {
    const box = $('spCombo'), stage = $('cbStage');
    const worth = SIX.reduce((t, x) => { const p = mine.find((q) => q.handle === x[0]); return t + (p ? price(p) : 0); }, 0);
    const set = combo ? price(combo) : 2500;
    if (!mine.length || worth <= set) return;
    box.hidden = false;
    $('cbBottles').innerHTML = SIX.map((x, i) => `<img src="/deshme/img/bottles/${x[2]}.webp" alt="" style="--i:${i}"${x[2] === 'clear' ? ' class="oud"' : ''}>`).join('');
    $('cbList').innerHTML = SIX.map((x) => { const p = mine.find((q) => q.handle === x[0]); return p ? `<li><a href="${esc(p.url)}">${esc(p.title)}</a><small>for ${x[1]}</small></li>` : ''; }).join('');
    $('cbSet').textContent = inr(set); $('cbWorth').textContent = inr(worth); $('cbSave').textContent = 'Save ' + inr(worth - set);
    $('cbEach').textContent = `That is ${inr(Math.round(set / SIX.length))} a perfume, instead of up to ${inr(Math.max(...mine.map(price)))}.`;
    $('leadP').textContent = `One perfume for every moment, from office to wedding. Or get all 6 in a gift-ready box for ${inr(set)}.`;
    const go = $('cbGo');
    if (combo && D.inStock(combo)) {
      go.textContent = 'Add the combo · ' + inr(set); go.removeAttribute('target'); go.href = combo.url;
      go.addEventListener('click', (e) => { e.preventDefault(); D.add(D.mainVariant(combo).id, 1, go).then((ok) => { if (ok) D.openBag?.(); }); });
    } else {
      go.textContent = 'Get all 6 · ' + inr(set) + ' on WhatsApp';
      go.href = D.waLink(`Hi d'eshme! I want the surprise combo: all 6 perfumes in the gift box for ${inr(set)}.`);
    }
    const open = () => {
      if (stage.classList.contains('open')) return;
      stage.classList.add('open');
      if (D.calm) return;
      const sp = $('cbSpark'); sp.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--a:${(i * 360 / 22 + Math.random() * 10).toFixed(0)}deg;--r:${(90 + Math.random() * 120).toFixed(0)}px;--d:${(Math.random() * .25).toFixed(2)}s;--c:${['#E9C27E', '#FF3131', '#ffffff', '#1F8F4E'][i % 4]}"></i>`).join('');
    };
    $('cbTap').addEventListener('click', open);
    if (D.calm || !('IntersectionObserver' in window)) { open(); return; }
    const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(open, 350); io2.disconnect(); } }, { threshold: .55 });
    io2.observe(stage);
  }

  /* the video beside the chips: its address can be changed in Admin > Online Store > Home page */
  const vid = $('vidEl'), snd = $('vidSnd'), own = (window.DESHME_SITE || {}).video;
  if (own) vid.src = own; else { vid.poster = '/deshme/video/shop-poster.webp'; vid.src = '/deshme/video/shop.mp4'; }
  const play = () => { const p = vid.play(); if (p) p.catch(() => {}); };
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting && !D.calm) play(); else vid.pause(); }, { threshold: .25 }).observe(vid);
  else if (!D.calm) play();
  if (D.calm) { vid.controls = true; }
  snd.onclick = () => { vid.muted = !vid.muted; if (!vid.muted) play(); snd.setAttribute('aria-pressed', String(!vid.muted)); snd.setAttribute('aria-label', vid.muted ? 'Sound on' : 'Sound off'); };
  vid.addEventListener('error', () => { $('vid').hidden = true; });
})();
