/* d'eshme storefront: shared header, footer, menu, bag drawer, product data and helpers (every page loads this).
 *
 * Products come from Admin > Products (/deshme/api.php). The bag is the shop's own cart, the same one /checkout shows
 * (online payment, COD and coupons are there).
 * The cart is called WITHOUT ".js" (/cart/add, /cart/change, /cart/update): the server's nginx answers every address that
 * ends in .js itself with 404, so /cart.js never reaches the shop.
 */
(function () {
  'use strict';
  const WA = '919079289790', WA_SHOW = '+91 90792 89790', EMAIL = 'support@deshme.com';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- products ---------- */
  /* The five signature perfumes with their launch price. They show with "Order on WhatsApp" only until the first of them is Active in
     Admin > Products (same name): from then on the shop shows just what is in Admin. */
  const SIG = [
    ['ruby', 'Ruby Spice', 799, 'Crisp red apple and blood orange over cinnamon and star anise, settling into soft vanilla.'],
    ['azure', 'Azure Citrus', 749, 'Sparkling lemon and lime with green leaves, resting on a smooth sandalwood base.'],
    ['emerald', 'Emerald Woods', 849, 'Fresh lime and crushed leaves, a touch of star anise and creamy sandalwood.'],
    ['golden', 'Golden Vanilla', 899, 'Blood orange and cinnamon wrapped in vanilla orchid and warm vanilla bean.'],
    ['violet', 'Velvet Orchid', 849, 'Red apple and vanilla orchid on a soft base of sandalwood and vanilla.']];
  const sigIndex = (p) => { const i = SIG.findIndex((s) => s[1].toLowerCase() === p.title.trim().toLowerCase()); return i < 0 ? 99 : i; };
  function withSignature(d) {
    if (!d.failed && !d.products.some((p) => sigIndex(p) < 99)) {
      d.products.push(...SIG.map(([art, title, price, text], i) => { const src = `/deshme/img/bottles/${art}.webp`; return { id: 'sig-' + art, soon: true, handle: title.toLowerCase().replace(' ', '-'), title, type: '', vendor: '', short: text, description: `<p>${text}</p>`, image: src, images: [{ src, thumb: src, alt: '' }], variants: [{ id: -1 - i, title: '20 ml', price, compare: null, available: true, image: null }], collections: [], tags: ['New'], rating: null, reviews: 0, sold: 0, created: '' }; }));
    }
    d.products.sort((a, b) => sigIndex(a) - sigIndex(b));
    return d;
  }
  const orderLink = (p) => waLink(`Hi d'eshme! I want to order ${p.title} (${p.variants[0].title}, ${inr(p.variants[0].price)}).`);
  let DATA = null, loading = null;
  function load() {
    loading = loading || fetch('/deshme/api.php?a=catalog', { headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw new Error('api'); return r.json(); })
      .then((j) => ({ products: j.products || [], collections: (j.collections || []).filter((c) => c.count > 0), shipFrom: j.ship_from || 0, cod: !!j.cod }))
      .catch(() => ({ products: [], collections: [], shipFrom: 0, cod: false, failed: true }))
      .then(withSignature).then((d) => { d.products.forEach((p) => { p.url = '/products/' + p.handle; }); return (DATA = d); });
    return loading;
  }
  const find = (handle) => (DATA ? DATA.products.find((p) => p.handle === handle) : null) || null;
  const byName = (name) => (DATA ? DATA.products.find((p) => p.title.trim().toLowerCase() === name.toLowerCase()) : null) || null;
  const colTitle = (h) => (DATA?.collections.find((c) => c.handle === h) || {}).title || '';
  const inStock = (p) => p.variants.some((v) => v.available);
  /* the size shown on cards: 50 ml when there is one, else the cheapest one in stock */
  function mainVariant(p) {
    const ok = p.variants.filter((v) => v.available);
    return ok.find((v) => /^50\s*ml$/i.test(v.title)) || (ok.length ? ok : p.variants).slice().sort((a, b) => a.price - b.price)[0];
  }
  const offPct = (v) => (v.compare && v.compare > v.price ? Math.round((1 - v.price / v.compare) * 100) : 0);
  const starsHTML = (n) => { const f = Math.round(n); return `<span class="rv-stars" role="img" aria-label="${esc(n)} out of 5 stars">${'★'.repeat(f)}<i>${'★'.repeat(5 - f)}</i></span>`; };

  /* Scent families and ingredient pictures. Both are read from the words the owner wrote (title, tags, description). */
  const SCENTS = [['Citrus', /lemon|lime\b|orange|citrus|bergamot|petitgrain|grapefruit/i, 'lemon'], ['Fruity', /apple|berry|peach|fruit|plum|cherry|lychee/i, 'apple'], ['Spicy', /cinnamon|anise|saffron|clove|pepper|cardamom|spic/i, 'anise'], ['Floral', /orchid|\brose\b|jasmine|mogra|flower|floral|lavender|tuberose|neroli/i, 'flower'], ['Woody', /wood|\boud\b|cedar|vetiver|patchouli/i, 'wood'], ['Fresh', /leaf|leaves|mint|eucalyptus|aqua|sea salt|fresh/i, 'leaf'], ['Sweet', /vanilla|honey|caramel|almond|tonka/i, 'pod']];
  const NOTES = [['Lemon', /\blemon/i, 'lemon'], ['Lime', /\blimes?\b/i, 'lime'], ['Blood orange', /\bblood orange/i, 'blood'], ['Red apple', /\bapple/i, 'apple'], ['Cinnamon', /\bcinnamon/i, 'cinnamon'], ['Star anise', /\banise/i, 'anise'], ['Orchid', /\borchid/i, 'flower'], ['Green leaves', /\bgreen (leaf|leaves)|crushed leaves/i, 'leaf'], ['Sandalwood', /\bsandalwood/i, 'wood'], ['Vanilla', /\bvanilla/i, 'pod']];
  const textOf = (p) => { const d = document.createElement('div'); d.innerHTML = (p.description || '').replace(/</g, ' <'); return [p.title, p.type, p.short, d.textContent, ...p.tags].join(' '); };
  const scentsOf = (p) => SCENTS.filter((s) => s[1].test(textOf(p))).map((s) => s[0]);
  const notesOf = (p) => { const t = textOf(p); return NOTES.filter((n) => n[1].test(t)).map(([name, , art]) => ({ name, art })); };
  const noteImg = (k) => `<img src="/deshme/img/notes/${k}0.webp" alt="" loading="lazy">`;

  function pic(p, big) {
    const src = big ? p.images[0]?.src : p.image;
    return src ? `<img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy">` : `<span class="no-pic" role="img" aria-label="${esc(p.title)}">d'eshme</span>`;
  }

  /* a tall, narrow picture is a bottle cut out of its background (like the signature perfumes): show it whole on a soft glow, never cropped */
  document.addEventListener('load', (e) => { const m = e.target; if (m.tagName === 'IMG') m.classList.toggle('cutout', m.naturalWidth < m.naturalHeight * .55); }, true);

  /* ---------- wishlist: product handles, kept in this browser ---------- */
  const WISH = 'deshme_wish';
  let wish = [];
  try { wish = JSON.parse(localStorage.getItem(WISH)) || []; } catch { /* private mode */ }
  function toggleWish(h) {
    const on = !wish.includes(h);
    wish = on ? [...wish, h] : wish.filter((x) => x !== h);
    try { localStorage.setItem(WISH, JSON.stringify(wish)); } catch { /* private mode */ }
    document.querySelectorAll('[data-wish]').forEach((b) => { if (b.dataset.wish === h) paintWish(b, on); });
    drawWishCount();
    toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist');
    document.dispatchEvent(new CustomEvent('deshme:wish'));
  }
  function paintWish(b, on) { b.classList.toggle('wished', on); b.setAttribute('aria-pressed', on); b.textContent = (on ? '♥' : '♡') + (b.dataset.label ? (on ? ' Saved' : ' Wishlist') : ''); }
  function drawWishCount() { const n = DATA && !DATA.failed ? wish.filter(find).length : wish.length; $('wishlistCount').textContent = n; $('wishlistCount').hidden = !n; }

  /* ---------- product card ---------- */
  function card(p, i = 0) {
    const v = mainVariant(p), off = offPct(v), on = wish.includes(p.handle), ok = inStock(p);
    const label = p.tags.find((t) => /^(new|bestseller|best seller|gift favourite|summer pick|limited)/i.test(t));
    const left = colTitle(p.collections[0]) || p.type || "d'eshme";
    return `
      <article class="p-card" style="--stagger:${i}">
        <div class="p-thumb">
          <a href="${esc(p.url)}" aria-label="${esc(p.title)}">${pic(p)}<span class="p-thumb-sheen" aria-hidden="true"></span><span class="p-thumb-quick" aria-hidden="true">View details →</span></a>
          ${ok ? (off ? `<span class="p-badge-left">-${off}%</span>` : label ? `<span class="p-badge-left">${esc(label)}</span>` : '') : '<span class="p-badge-left">Sold out</span>'}
          <button type="button" class="p-wish-btn ${on ? 'wished' : ''}" data-wish="${esc(p.handle)}" aria-pressed="${on}" aria-label="Save ${esc(p.title)}">${on ? '♥' : '♡'}</button>
        </div>
        <div class="p-meta"><span>${esc(v.title || left)}</span>${p.reviews ? `<span>★ ${esc(p.rating)} (${p.reviews})</span>` : ''}</div>
        <h3 class="p-title"><a href="${esc(p.url)}">${esc(p.title)}</a></h3>
        <p class="p-desc">${esc(p.short)}</p>
        <div class="p-notes-row">${scentsOf(p).slice(0, 3).map((n) => `<span>${n}</span>`).join('')}</div>
        <div class="p-footer">
          <span class="p-price">${inr(v.price)}${v.compare ? ` <s>${inr(v.compare)}</s>` : ''}</span>
          <div class="p-btns">${p.soon ? `<a class="p-btn-buy" href="${orderLink(p)}" target="_blank" rel="noopener">Order on WhatsApp</a>` : ok ? `<button type="button" class="p-btn-add" data-add="${v.id}">+ Bag</button><button type="button" class="p-btn-buy" data-buy="${v.id}">Buy Now</button>` : '<span class="sold-out">Sold out</span>'}</div>
        </div>
      </article>`;
  }

  /* ---------- bag ---------- */
  const post = (url, body) => fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
    .then((r) => r.json().catch(() => ({})).then((j) => { if (!r.ok) throw new Error(j.description || j.message || 'Something went wrong. Please try again.'); return j; }));
  const refreshBag = () => post('/cart/update', {}).then(drawBag, () => {});

  function drawBag(cart) {
    const n = cart.item_count || 0, items = cart.items || [], total = (cart.total_price || 0) / 100, save = (cart.total_discount || 0) / 100;
    $('cartCount').textContent = n; $('cartCount').hidden = !n;
    $('drawerFoot').hidden = !items.length;
    if (!items.length) { $('drawerCartBody').innerHTML = '<div class="bag-empty"><p>Your bag is empty.</p><a class="btn-black-pill" href="/collections/all">Shop perfumes</a></div>'; return; }
    $('drawerCartBody').innerHTML = items.map((it) => {
      const img = it.image || find(it.handle)?.image, size = it.product_has_only_default_variant ? '' : it.variant_title, key = esc(it.key);
      return `<div class="cart-row-card">
        <a href="/products/${esc(it.handle)}">${img ? `<img src="${esc(img)}" alt="">` : '<span class="no-pic">d\'eshme</span>'}</a>
        <div><strong>${esc(it.product_title)}</strong><small>${size ? esc(size) + ' · ' : ''}${inr(it.original_price / 100)}</small><button type="button" class="bag-rm" data-q="${key}" data-to="0">Remove</button></div>
        <div class="qty-box"><button type="button" data-q="${key}" data-to="${it.quantity - 1}" aria-label="One less">−</button><span>${it.quantity}</span><button type="button" data-q="${key}" data-to="${it.quantity + 1}" aria-label="One more">+</button></div>
      </div>`;
    }).join('');
    const from = DATA?.shipFrom || 0, left = Math.max(0, from - total);
    $('shipBar').hidden = !from;
    $('shipBar').innerHTML = `<span>${left ? `Add <b>${inr(left)}</b> more for free shipping` : 'You get <b>free shipping</b>'}</span><i><u style="width:${Math.min(100, from ? total / from * 100 : 0)}%"></u></i>`;
    $('bagSave').hidden = !(save > 0);
    $('bagSave').innerHTML = `<span>You save</span><strong>−${inr(save)}</strong>`;
    $('drawerCartTotal').textContent = inr(total);
  }

  function flyToBag(from, src) {
    if (calm || !from || !src) return;
    const a = from.getBoundingClientRect(), b = $('openCartDrawerBtn').getBoundingClientRect(), o = document.createElement('div');
    const x = a.left + a.width / 2 - 29, y = a.top + a.height / 2 - 29, x2 = b.left + b.width / 2 - 29, y2 = b.top + b.height / 2 - 29;
    o.className = 'fly-bag-orb'; o.innerHTML = `<img src="${esc(src)}" alt="">`; document.body.append(o);
    o.animate([{ transform: `translate(${x}px,${y}px) scale(.9)`, opacity: 1 }, { transform: `translate(${x + (x2 - x) * .36 - 24}px,${Math.min(y, y2) - 64}px) scale(1.18) rotate(320deg)`, opacity: 1, offset: .42 }, { transform: `translate(${x2}px,${y2}px) scale(.24) rotate(720deg)`, opacity: .25 }],
      { duration: 680, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = () => o.remove();
  }
  /* returns true when the size is in the bag */
  function add(id, qty = 1, from = null) {
    const p = DATA?.products.find((x) => x.variants.some((v) => v.id === Number(id)));
    return post('/cart/add', { id: Number(id), quantity: qty }).then(() => { flyToBag(from, p?.image); refreshBag(); return true; }, (e) => { toast(e.message); return false; });
  }
  const buyNow = (id, qty = 1) => add(id, qty).then((ok) => { if (ok) location.href = '/checkout'; return ok; });

  let toastT;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3000); }

  /* ---------- header, menu, footer, bag drawer ---------- */
  const LOGO = `<svg class="deshme-svg header-svg" viewBox="0 0 430 88" fill="currentColor" aria-hidden="true"><path d="M52 12H67V76H52V68C46 74 39 77 30 77C13 77 2 65 2 49C2 33 13 21 30 21C39 21 46 24 52 30V12ZM33 34C22 34 16 40 16 49C16 58 22 64 33 64C44 64 52 58 52 49C52 40 44 34 33 34Z"/><path d="M75 12h12v23H75z"/><path d="M120 21C138 21 149 33 149 49V53H106C108 60 114 65 123 65C130 65 135 62 139 58L148 67C141 74 133 77 121 77C103 77 91 65 91 49C91 33 103 21 120 21ZM106 43H134C133 36 127 32 120 32C113 32 108 36 106 43Z"/><path d="M159 60C165 64 171 66 178 66C184 66 188 64 188 60C188 56 183 55 174 53C162 51 155 46 155 37C155 27 165 21 178 21C186 21 194 23 199 28L192 37C188 34 183 32 177 32C172 32 169 34 169 37C169 40 173 41 182 43C194 45 202 50 202 60C202 71 191 77 177 77C167 77 158 74 152 69L159 60Z"/><path d="M210 12H225V30C230 24 237 21 245 21C258 21 267 30 267 44V76H252V46C252 38 247 34 240 34C231 34 225 40 225 49V76H210V12Z"/><path d="M277 22H291V29C295 24 301 21 308 21C316 21 322 24 326 30C331 24 338 21 346 21C358 21 366 30 366 44V76H351V46C351 38 347 34 340 34C333 34 329 39 329 46V76H314V46C314 38 310 34 303 34C296 34 292 39 292 46V76H277V22Z"/><path d="M401 21C419 21 430 33 430 49V53H387C389 60 395 65 404 65C411 65 416 62 420 58L429 67C422 74 414 77 402 77C384 77 372 65 372 49C372 33 384 21 401 21ZM387 43H415C414 36 408 32 401 32C394 32 389 36 387 43Z"/></svg>`;
  const icon = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${d}</svg>`;
  const TRACK = waLink("Hi d'eshme, where is my order? Order number:");

  function chrome() {
    $('site-header').outerHTML = `
      <header class="parfs-header" id="siteHeader"><div class="parfs-hdr-inner">
        <button type="button" class="parfs-burger" data-menu aria-label="Open menu"><span></span><span></span></button>
        <a href="/" class="center-brand-link" aria-label="d'eshme home">${LOGO}</a>
        <div class="hdr-nav-right">
          <a class="hdr-icon" href="/collections/all?focus=search" aria-label="Search">${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</a>
          <a class="hdr-icon" href="/collections/all?saved=1" aria-label="Wishlist">${icon('<path d="M12 21s-7-4.5-9-9.5C1.2 7.2 4.5 3.5 8.4 4.500 10.3 5 11.400 6.200 12 7.500c.6-1.300 1.700-2.500 3.600-3 3.900-1 7.200 2.700 5.400 7-2 5-9 9.500-9 9.500Z"/>')}<span class="mini-dot" id="wishlistCount" hidden></span></a>
          <button type="button" class="hdr-icon" id="openCartDrawerBtn" data-open-bag aria-label="Bag">${icon('<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/>')}<span class="mini-dot gold" id="cartCount" hidden></span></button>
        </div>
      </div></header>`;

    $('site-footer').outerHTML = `
      <footer class="parfs-footer" data-dark>
        <div class="container parfs-foot-grid">
          <div class="foot-contact-col"><h4>CONTACT US</h4><a href="mailto:${EMAIL}">→ ${EMAIL}</a><a href="${waLink("Hi d'eshme, I need help.")}" target="_blank" rel="noopener">→ WhatsApp ${WA_SHOW}</a></div>
          <div class="maison-sub-box"><h3>TALK TO THE MAISON</h3><small>SCENT ADVICE · GIFTING · NEW LAUNCHES</small><a class="sub-wa" href="${waLink("Hi d'eshme! Please tell me about new launches and offers.")}" target="_blank" rel="noopener">MESSAGE US ON WHATSAPP →</a></div>
          <div class="parfs-foot-right">
            <div><h4>EXPLORE</h4><a href="/">HOME</a><a href="/collections/all">COLLECTION</a><a href="/pages/about">OUR STORY</a></div>
            <div><h4>HELP</h4><a href="/pages/contact">CONTACT</a><a href="${TRACK}" target="_blank" rel="noopener">TRACK ORDER</a><a href="/checkout">CHECKOUT</a></div>
            <div><h4>POLICIES</h4><a href="/pages/shipping-policy">SHIPPING</a><a href="/pages/return-exchange">RETURNS</a><a href="/pages/privacy-policy">PRIVACY</a><a href="/pages/terms">TERMS</a></div>
          </div>
        </div>
        <div class="container parfs-giant-footer-logo"><div class="giant-serif-footer" aria-hidden="true">d'eshme</div></div>
        <div class="container foot-legal">d'eshme is a brand of <b>Aadhya Shakti Global</b>, a proprietorship of <b>Hitendra Balout</b> · GSTIN 08CMLPB1729G1Z6<br>Khasara No 76, Plot No 45/2, Urja Vihar, Pal Road, near Urja Vihar Seva Samiti, Bhadu Market, Jodhpur, Rajasthan 342008, India</div>
        <div class="container foot-bot"><span>© ${new Date().getFullYear()} Aadhya Shakti Global. All rights reserved.</span><span>First edition · Est. 2026</span></div>
      </footer>`;

    document.body.insertAdjacentHTML('beforeend', `
      <aside class="nav-overlay" id="menu" aria-label="Menu" inert>
        <div class="nav-overlay-backdrop" data-close></div>
        <div class="nav-drawer-panel">
          <div class="nav-drawer-top"><span>MAISON d'eshme</span><button type="button" data-close aria-label="Close menu">✕</button></div>
          <nav class="drawer-links" id="menuLinks"></nav>
          <div class="nav-drawer-foot"><small>FIRST EDITION · EST. 2026</small><p data-perks></p></div>
        </div>
      </aside>
      <aside class="cart-drawer" id="bag" aria-label="Your bag" inert>
        <div class="drawer-backdrop" data-close></div>
        <div class="drawer-panel">
          <div class="drawer-head"><h3>Your Bag</h3><button type="button" class="close-btn" data-close aria-label="Close">✕</button></div>
          <div class="drawer-body" id="drawerCartBody"></div>
          <div class="drawer-foot" id="drawerFoot" hidden>
            <div class="ship-bar" id="shipBar"></div>
            <div class="bag-total" id="bagSave" hidden></div>
            <div class="bag-total"><span>Subtotal</span><strong id="drawerCartTotal"></strong></div>
            <a class="btn-gold-pill full" href="/checkout">Checkout →</a>
            <p class="bag-note">Coupons and payment are on the next page</p>
          </div>
        </div>
      </aside>
      <a class="ask-deshme-pill" href="${waLink("Hello d'eshme! Please help me choose a scent.")}" target="_blank" rel="noopener" aria-label="Ask d'eshme on WhatsApp"><span class="ask-dot">✦</span><span>ASK D’ÉSHME</span></a>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`);
    drawMenu(); drawWishCount(); drawBag({});
    document.querySelectorAll('[data-perks]').forEach((e) => { e.textContent = 'Long-lasting perfumes, made in India'; });
    load().then((d) => {
      drawMenu(); drawWishCount(); refreshBag();
      const perks = [d.shipFrom && `Free shipping above ${inr(d.shipFrom)}`, d.cod && 'Cash on delivery'].filter(Boolean);
      document.querySelectorAll('[data-perks]').forEach((e) => { if (perks.length) e.textContent = perks.join(' · '); });
    });
  }
  function drawMenu() {
    const links = [['/', 'Home'], ['/collections/all', 'Collection'], ...(DATA?.collections || []).slice(0, 4).map((c) => ['/collections/' + c.handle, c.title]), ['/pages/about', 'Our Story'], ['/pages/contact', 'Contact'], [TRACK, 'Track Order']];
    $('menuLinks').innerHTML = links.map(([h, t], i) => `<a href="${esc(h)}"${h === location.pathname ? ' aria-current="page"' : ''}${h === TRACK ? ' target="_blank" rel="noopener"' : ''}>${String(i + 1).padStart(2, '0')} / ${esc(t)}</a>`).join('');
  }
  let opener = null;
  function panel(id) {
    if (id) opener = document.activeElement;
    ['menu', 'bag'].forEach((x) => { const e = $(x), on = x === id; e.classList.toggle('open', on); e.inert = !on; });
    if (id) $(id).querySelector('button[data-close]').focus(); else opener?.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-buy],[data-wish],[data-open-bag],[data-menu],[data-close],[data-q]'); if (!t) return;
    const d = t.dataset, busy = (job) => { t.disabled = true; job.then(() => { t.disabled = false; }); };
    if (d.add) busy(add(d.add, 1, t).then((ok) => { if (ok) toast('Added to your bag'); }));
    else if (d.buy) busy(buyNow(d.buy));
    else if (d.wish) toggleWish(d.wish);
    else if ('openBag' in d) panel('bag');
    else if ('menu' in d) panel('menu');
    else if ('close' in d) panel(null);
    else if (d.q) { t.disabled = true; post('/cart/change', { id: d.q, quantity: Number(d.to) }).then(drawBag, (err) => { toast(err.message); refreshBag(); }); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('#menu.open,#bag.open')) panel(null); });
  addEventListener('pageshow', (e) => { if (e.persisted) refreshBag(); });      // back from the checkout: the bag may have changed

  /* header: light icons over dark sections; js/hero-rain.js decides while its hero is on screen */
  let pending = false;
  function onScroll() {
    if (pending) return; pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const h = $('siteHeader'); h.classList.toggle('scrolled', scrollY > 40);
      if (document.body.classList.contains('in-zoom')) return;
      h.classList.toggle('over-dark', [...document.querySelectorAll('[data-dark]')].some((el) => { const r = el.getBoundingClientRect(); return r.height && r.top <= 36 && r.bottom >= 36; }));
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  chrome(); onScroll();
  window.Deshme = { $, esc, inr, waLink, orderLink, calm, load, find, byName, colTitle, mainVariant, offPct, inStock, starsHTML, SCENTS, scentsOf, notesOf, noteImg, pic, card, add, buyNow, toast, paintWish, wished: (h) => wish.includes(h), openBag: () => panel('bag') };
})();
