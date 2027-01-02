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
  const detailText = (p) => Object.values(p.details || {}).flat().join(' ');
  const textOf = (p) => { const d = document.createElement('div'); d.innerHTML = (p.description || '').replace(/</g, ' <'); return [p.title, p.type, p.short, d.textContent, ...p.tags, detailText(p)].join(' '); };
  /* a note's picture, when there is one */
  const noteArt = (name) => (NOTES.find((n) => n[1].test(name)) || [])[2] || '';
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
    $('bagCount').textContent = n ? `${n} item${n > 1 ? 's' : ''}` : '';
    $('drawerCartBody').innerHTML = items.map((it) => {
      const img = it.image || find(it.handle)?.image, size = it.product_has_only_default_variant ? '' : it.variant_title, key = esc(it.key);
      return `<div class="cart-row-card">
        <a href="/products/${esc(it.handle)}">${img ? `<img src="${esc(img)}" alt="">` : '<span class="no-pic">d\'eshme</span>'}</a>
        <div><strong>${esc(it.product_title)}</strong><small>${size ? esc(size) + ' · ' : ''}${inr(it.original_price / 100)}</small><button type="button" class="bag-rm" data-q="${key}" data-to="0">Remove</button></div>
        <div class="qty-box"><button type="button" data-q="${key}" data-to="${it.quantity - 1}" aria-label="One less">−</button><span>${it.quantity}</span><button type="button" data-q="${key}" data-to="${it.quantity + 1}" aria-label="One more">+</button></div>
      </div>`;
    }).join('') + '<div id="bagCombo"></div>';
    bagCombo(items);
    const from = DATA?.shipFrom || 0, left = Math.max(0, from - total);
    $('shipBar').hidden = !from;
    $('shipBar').innerHTML = `<span>${left ? `Add <b>${inr(left)}</b> more for free shipping` : 'You get <b>free shipping</b>'}</span><i><u style="width:${Math.min(100, from ? total / from * 100 : 0)}%"></u></i>`;
    $('bagSave').hidden = !(save > 0);
    $('bagSave').innerHTML = `<span>You save</span><strong>−${inr(save)}</strong>`;
    $('drawerCartTotal').textContent = inr(total);
  }

  /* the surprise combo in the bag: all six d'eshme perfumes in one gift box */
  const SIX = [['emerald-woods', 'emerald'], ['azure-citrus', 'azure'], ['velvet-orchid', 'violet'], ['ruby-spice', 'ruby'], ['golden-vanilla', 'golden'], ['copy-of-desmi-royal-oud', 'clear']];
  const COMBO = /\b(combo|bundle|gift ?set|set of (6|7|six|seven)|week box|discovery set)\b/i;
  function bagCombo(items) {
    load().then((d) => {
      const el = $('bagCombo'); if (!el || d.failed) return;
      const combo = d.products.find((p) => COMBO.test([p.title, ...(p.tags || [])].join(' ')));
      const six = SIX.map(([h]) => d.products.find((p) => p.handle === h)).filter(Boolean);
      const worth = six.reduce((t, p) => t + mainVariant(p).price, 0), set = combo ? mainVariant(combo).price : 2500;
      const inBag = (h) => items.some((it) => it.handle === h);
      if (six.length < 4 || worth <= set || (combo && inBag(combo.handle)) || six.every((p) => inBag(p.handle))) { el.innerHTML = ''; return; }
      const cv = combo && inStock(combo) ? mainVariant(combo) : null;
      el.innerHTML = `<div class="bc">
        <span class="bc-box" aria-hidden="true"><span class="bc-lid"></span><span class="bc-base"></span><span class="bc-peek">${SIX.map(([, a], i) => `<img src="/deshme/img/bottles/${a}.webp" alt="" style="--i:${i}"${a === 'clear' ? ' class="oud"' : ''}>`).join('')}</span></span>
        <div class="bc-t"><small>Surprise combo</small><b>All 6 in a gift box</b><span><em>${inr(set)}</em><s>${inr(worth)}</s><u>Save ${inr(worth - set)}</u></span></div>
        ${cv ? `<button type="button" class="bc-go" data-add="${cv.id}">Add</button>` : `<a class="bc-go" href="${waLink(`Hi d'eshme! I want the surprise combo: all 6 perfumes in a gift box for ${inr(set)}.`)}" target="_blank" rel="noopener">Get it</a>`}
      </div>${cv ? '' : '<p class="bc-note">Ordered on WhatsApp · free shipping · COD</p>'}`;
    });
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
  const LOGO = `<svg class="deshme-svg header-svg" viewBox="0 0 430 85.0" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M27.9 84.7C16.1 83.7 7.5 78.1 3.3 68.9C3.1 68.3 2.7 67.4 2.5 67.0C-1.0 59.6 -0.8 46.9 2.9 39.3C7.6 29.5 16.4 24.2 27.6 24.1C34.5 24.1 39.8 26.3 43.4 30.5C43.8 31.0 44.3 31.4 44.4 31.4C44.6 31.4 44.6 27.9 44.7 16.1L44.8 0.8L53.5 0.8L62.3 0.8L62.3 26.9C62.4 57.9 62.3 59.5 60.7 64.3C60.4 65.2 60.2 66.0 60.2 66.1C60.2 66.2 59.9 66.9 59.5 67.7C59.1 68.5 58.8 69.3 58.7 69.5C58.1 71.3 53.8 76.6 51.4 78.5C49.6 79.9 44.4 82.8 43.7 82.8C43.6 82.8 42.8 83.1 41.9 83.4C40.0 84.0 37.9 84.4 34.2 84.7C31.1 85.0 31.3 85.0 27.9 84.7ZM121.3 83.4C118.5 83.2 115.0 82.7 113.8 82.4C113.3 82.2 112.3 81.9 111.7 81.7C110.2 81.3 109.7 81.1 108.3 80.5C107.7 80.2 107.2 80.0 107.1 80.0C106.4 80.0 101.3 76.5 99.3 74.6C95.6 71.1 92.6 65.7 91.8 61.2C91.2 58.4 91.2 57.6 91.2 54.5C91.1 43.1 95.4 34.4 103.9 28.7C110.2 24.5 120.3 22.9 127.9 24.8C128.3 24.9 128.9 25.0 129.3 25.1C140.7 28.0 148.2 39.3 148.2 53.4C148.2 55.5 147.8 59.5 147.6 59.8C147.5 60.0 141.8 60.0 128.6 60.0C111.3 60.0 109.7 60.1 109.7 60.3C109.7 62.8 112.8 66.3 116.0 67.6C118.8 68.8 119.0 68.8 130.5 68.9C138.9 68.9 141.1 69.0 141.2 69.2C141.4 69.3 141.4 71.6 141.4 76.4L141.3 83.5L131.7 83.5C126.4 83.5 121.7 83.5 121.3 83.4ZM152.9 83.3C152.9 83.2 152.9 80.1 152.9 76.4L152.9 69.7L167.4 69.6C182.8 69.5 182.4 69.6 183.5 68.6C185.7 66.7 185.3 63.4 182.7 62.2C181.9 61.8 181.6 61.8 176.7 61.8C163.4 61.8 158.5 60.4 154.2 55.3C150.2 50.6 149.3 42.0 152.2 35.9C154.6 30.8 159.6 26.9 165.2 25.7C166.7 25.4 195.5 25.1 196.6 25.4L197.0 25.5L197.0 32.4L196.9 39.3L183.9 39.4C176.8 39.4 170.7 39.5 170.4 39.6C169.6 39.9 168.4 41.1 168.2 42.0C167.7 43.6 168.3 45.0 169.7 46.0L170.5 46.6L178.0 46.7C184.5 46.8 185.8 46.9 187.6 47.2C195.7 48.7 200.0 52.4 201.8 59.9C204.5 70.7 197.6 81.3 186.8 83.2C184.2 83.6 153.1 83.8 152.9 83.3ZM207.3 83.4C207.1 83.3 207.1 1.2 207.3 0.9C207.4 0.8 209.3 0.7 216.1 0.8L224.7 0.8L224.8 14.9C224.8 22.6 225.0 28.9 225.0 28.9C225.1 28.9 225.8 28.5 226.5 28.0C231.0 25.1 235.6 23.9 241.6 24.1C251.0 24.4 257.4 28.2 261.7 35.8C262.2 36.6 262.6 37.4 262.6 37.5C262.6 37.7 262.7 38.1 262.9 38.5C263.5 39.9 263.7 40.6 264.5 44.5C265.0 46.7 265.1 51.7 265.0 67.2L265.0 83.5L256.2 83.5L247.4 83.5L247.4 66.1C247.3 46.8 247.4 47.9 246.1 45.4C241.3 36.3 227.6 37.9 225.2 47.8C224.8 49.3 224.8 49.6 224.8 66.4L224.8 83.5L216.1 83.5C211.3 83.5 207.3 83.5 207.3 83.4ZM272.5 65.3C272.5 47.7 272.6 45.6 273.1 43.5C274.7 36.7 278.3 31.7 283.9 28.2C284.7 27.7 285.4 27.3 285.4 27.3C285.5 27.3 286.1 27.0 286.9 26.6C289.3 25.5 292.3 24.7 295.6 24.3C300.4 23.8 305.8 24.2 309.3 25.3C310.1 25.6 310.9 25.8 311.0 25.8C311.9 25.8 317.1 28.9 318.9 30.4C320.1 31.6 320.2 31.6 321.4 30.4C323.2 28.9 328.5 25.8 329.3 25.8C329.4 25.8 330.2 25.6 331.1 25.3C334.8 24.1 339.9 23.7 344.9 24.3C357.3 25.8 365.8 33.5 367.8 45.1C367.9 45.8 368.0 53.0 368.0 64.9L368.0 83.5L359.2 83.5L350.5 83.5L350.4 77.3C350.4 73.9 350.4 65.8 350.3 59.3C350.3 46.2 350.3 47.2 349.1 44.9C345.0 37.2 333.7 37.6 330.0 45.5C329.3 47.0 329.3 47.1 329.2 65.5L329.1 83.5L320.3 83.5L311.6 83.5L311.5 65.8C311.4 49.4 311.4 47.9 311.1 47.0C310.2 44.0 307.6 41.2 304.8 40.1C303.0 39.4 302.5 39.4 300.8 39.4C297.8 39.4 295.7 40.2 293.2 42.3C291.9 43.5 290.6 46.0 290.2 48.1C290.1 48.9 290.0 54.4 290.0 66.4L290.0 83.5L281.3 83.5L272.5 83.5L272.5 65.3ZM402.9 83.4C402.5 83.4 401.5 83.3 400.7 83.2C399.9 83.1 398.7 82.9 397.9 82.8C397.2 82.7 396.2 82.5 395.6 82.4C391.6 81.2 389.3 80.3 387.5 79.2C386.8 78.9 386.3 78.6 386.3 78.6C386.2 78.6 385.7 78.2 385.1 77.8C375.5 71.4 371.1 60.2 373.4 47.8C376.2 32.1 389.7 22.4 406.3 24.2C413.3 25.0 419.6 28.3 423.4 33.1C423.8 33.6 424.2 34.1 424.4 34.3C425.8 36.0 428.1 41.0 429.0 44.9C430.0 48.9 430.2 57.6 429.4 59.8C429.3 60.0 427.3 60.0 410.4 60.0L391.5 60.0L391.6 60.7C392.0 63.8 395.6 67.2 399.5 68.2C399.9 68.3 400.5 68.5 401.0 68.6C401.5 68.7 405.5 68.8 412.5 68.9L423.1 69.0L423.1 76.2L423.1 83.5L413.4 83.5C408.1 83.5 403.4 83.5 402.9 83.4ZM34.4 69.3C40.7 67.7 44.3 62.3 44.3 54.4C44.3 45.4 39.1 39.5 31.2 39.5C21.6 39.5 15.7 48.9 18.5 59.6C20.5 67.0 27.2 71.1 34.4 69.3ZM131.1 48.7C131.1 48.1 130.6 46.0 130.2 44.8C127.5 36.7 114.9 35.9 110.8 43.6C110.1 45.0 108.9 48.7 109.2 48.9C109.2 48.9 114.2 49.0 120.2 49.0C130.5 49.0 131.1 49.0 131.1 48.7ZM412.9 48.8C412.9 48.6 412.2 45.3 412.0 44.7C411.6 43.7 410.4 41.9 409.4 40.9C404.3 36.2 394.9 37.9 392.3 44.1C391.6 45.8 391.2 47.2 391.1 48.0L390.9 49.0L401.9 49.0C408.0 49.0 412.9 48.9 412.9 48.8ZM70.4 12.7L70.4 0.2L70.8 0.1C71.0 0.0 74.2 0.0 77.9 0.0L84.7 0.1L84.7 12.7L84.8 25.3L77.6 25.3L70.4 25.3L70.4 12.7Z"/></svg>`;
  const icon = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${d}</svg>`;
  const SITE = window.DESHME_SITE || {}, TXT = SITE.text || {};      // the owner's menu and wording: Admin > Online Store > Home page
  const TRACK = waLink("Hi d'eshme, where is my order? Order number:");

  function chrome() {
    if (!document.querySelector('link[href*="/css/bag.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/deshme/css/bag.css?v=1">');
    $('site-header').outerHTML = `
      <header class="parfs-header classic" id="siteHeader">
        <div class="hc-announce"><p data-perks>Long-lasting perfumes, made in India</p></div>
        <div class="parfs-hdr-inner">
          <div class="hc-left">
            <button type="button" class="parfs-burger" data-menu aria-label="Open menu"><span></span><span></span><span></span></button>
            <a class="hdr-icon" href="/collections/all?focus=search" aria-label="Search">${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</a>
          </div>
          <a href="/" class="center-brand-link" aria-label="d'eshme home">${LOGO}</a>
          <div class="hdr-nav-right">
            <a class="hdr-icon hc-acc" href="/account" aria-label="Your profile">${icon('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>')}</a>
            <a class="hdr-icon" href="/collections/all?saved=1" aria-label="Wishlist">${icon('<path d="M12 21s-7-4.5-9-9.5C1.2 7.2 4.5 3.5 8.4 4.500 10.3 5 11.400 6.200 12 7.500c.6-1.300 1.700-2.500 3.600-3 3.900-1 7.200 2.700 5.400 7-2 5-9 9.500-9 9.500Z"/>')}<span class="mini-dot" id="wishlistCount" hidden></span></a>
            <button type="button" class="hdr-icon" id="openCartDrawerBtn" data-open-bag aria-label="Bag">${icon('<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/>')}<span class="mini-dot gold" id="cartCount" hidden></span></button>
          </div>
        </div>
        <nav class="hc-nav" id="hcNav" aria-label="Main"></nav>
      </header>`;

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
        <div class="container parfs-giant-footer-logo">${LOGO.replace('header-svg', 'foot-svg')}</div>
        <div class="container foot-legal">d'eshme is a brand of <b>Aadhya Shakti Global</b>, a proprietorship of <b>Hitendra Balout</b> · GSTIN 08CMLPB1729G1Z6<br>Khasara No 76, Plot No 45/2, Urja Vihar, Pal Road, near Urja Vihar Seva Samiti, Bhadu Market, Jodhpur, Rajasthan 342008, India</div>
        <div class="container foot-bot"><span>© ${new Date().getFullYear()} Aadhya Shakti Global. All rights reserved.</span><span>First edition · Est. 2026</span></div>
      </footer>`;

    document.body.insertAdjacentHTML('beforeend', `
      <div class="menu-back"></div><div class="menu-card"></div>
      <aside class="nav-overlay" id="menu" aria-label="Menu" inert>
        <div class="nav-overlay-backdrop" data-close></div>
        <div class="nav-drawer-panel">
          <div class="nav-drawer-top"><span>${TXT.menuTop ? esc(TXT.menuTop) : LOGO}</span><button type="button" data-close aria-label="Close menu"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18"/></svg></button></div>
          <nav class="drawer-links" id="menuLinks"></nav>
          <div class="nav-drawer-foot"><small>${esc(TXT.menuFoot || 'FIRST EDITION · EST. 2026')}</small><p data-perks></p></div>
        </div>
      </aside>
      <aside class="cart-drawer" id="bag" aria-label="Your bag" inert>
        <div class="drawer-backdrop" data-close></div>
        <div class="drawer-panel">
          <div class="drawer-head"><h3>Your Bag <small id="bagCount"></small></h3><button type="button" class="close-btn" data-close aria-label="Close">✕</button></div>
          <div class="drawer-body" id="drawerCartBody"></div>
          <div class="drawer-foot" id="drawerFoot" hidden>
            <div class="ship-bar" id="shipBar"></div>
            <div class="bag-total" id="bagSave" hidden></div>
            <div class="bag-total"><span>Subtotal</span><strong id="drawerCartTotal"></strong></div>
            <a class="btn-gold-pill full" href="/checkout"><span>Checkout</span><b aria-hidden="true">→</b></a>
            <ul class="bag-trust"><li>Secure payment</li><li>Cash on delivery</li><li>7-day returns</li></ul>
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
    const menu = SITE.menu || [['Home', '/'], ['Collection', '/collections/all'], ['', '#collections'], ['My Profile', '/account'], ['Our Story', '/pages/about'], ['Contact', '/pages/contact'], ['Track Order', '#track']].map(([t, u]) => ({ t, u }));
    const links = menu.flatMap(({ t, u }) => (u === '#collections' ? (DATA?.collections || []).slice(0, 4).map((c) => ['/collections/' + c.handle, c.title]) : [[u === '#track' ? TRACK : u, t]]));
    const nav = $('hcNav');
    if (nav) {
      const top = [['/', 'Home'], ['/collections/all?for=her', 'For her'], ['/collections/all?for=him', 'For him'], ['/collections/all?for=unisex', 'Unisex'], ['/pages/contact', 'Contact']];
      const here = location.pathname + location.search;
      nav.innerHTML = top.map(([h, t]) => `<a href="${esc(h)}"${h === here ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('');
    }
    $('menuLinks').innerHTML = links.map(([h, t], i) => `<a href="${esc(h)}"${h === location.pathname ? ' aria-current="page"' : ''}${/^https:/.test(h) ? ' target="_blank" rel="noopener"' : ''} style="--i:${i}">${esc(t)}</a>`).join('');
  }
  /* step back: the page becomes a tilted card at the right while the menu is open. The page is header, main and footer, so all three
     turn around the same point, the middle of the screen, and are cut to the screen: together they look like one card. */
  let away = false, backT = 0, sized = false;
  const layers = () => ['.menu-card', '.parfs-header', 'main', '.parfs-footer'].map((q) => document.querySelector(q)).filter(Boolean);
  function cut() {
    const W = innerWidth, H = innerHeight, R = 26, x = document.documentElement.clientWidth * (W > 700 ? .3 : .47);
    layers().forEach((e, i) => {
      const top = i < 2 ? 0 : e.offsetTop - scrollY, h = e.offsetHeight, a = top <= 0 ? R : 0, b = top + h >= H ? R : 0;
      e.style.transformOrigin = `50% ${H / 2 - top}px`;
      if (i) e.style.clipPath = `inset(${Math.max(0, -top)}px 0 ${Math.max(0, top + h - H)}px round ${a}px ${a}px ${b}px ${b}px)`;
      e.style.transform = `perspective(1300px) translateX(${away ? x : 0}px) scale(${away ? .8 : 1}) rotateY(${away ? -14 : 0}deg)`;
    });
  }
  function stepBack(on) {
    if (on === away) return; clearTimeout(backT);
    if (on) { layers().forEach((e) => e.classList.add('stepped')); document.documentElement.classList.add('stepping'); cut(); document.body.offsetWidth; }
    away = on; cut();
    if (!on) backT = setTimeout(() => {
      document.documentElement.classList.remove('stepping'); layers().forEach((e) => { e.classList.remove('stepped'); e.style.transform = e.style.transformOrigin = e.style.clipPath = ''; });
      if (sized) { sized = false; dispatchEvent(new Event('resize')); }        // drawings that measured themselves on the tilted card do it again
    }, calm ? 0 : 920);
  }
  const onCard = () => document.documentElement.classList.contains('stepping');
  addEventListener('scroll', () => { if (onCard()) cut(); }, { passive: true });
  addEventListener('resize', () => { if (onCard()) { sized = true; cut(); } });

  let opener = null;
  function panel(id) {
    stepBack(id === 'menu');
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
  addEventListener('pageshow', (e) => { if (e.persisted) { panel(null); refreshBag(); } });      // back from the checkout: the bag may have changed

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
  $('menu').addEventListener('wheel', (e) => { if (!e.target.closest('.nav-drawer-panel')) e.preventDefault(); }, { passive: false });
  window.Deshme = { contact: { whatsapp: WA_SHOW, email: EMAIL }, $, esc, inr, waLink, orderLink, calm, load, find, byName, colTitle, mainVariant, offPct, inStock, starsHTML, SCENTS, scentsOf, notesOf, noteArt, noteImg, pic, card, add, buyNow, toast, paintWish, wished: (h) => wish.includes(h), openBag: () => panel('bag') };
})();
