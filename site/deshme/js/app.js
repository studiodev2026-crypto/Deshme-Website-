/* d'eshme storefront: shared header, footer, cart drawer, product data and helpers.
 *
 * Products come from Admin > Products (/deshme/api.php). While the admin has no Active product yet, the
 * 8 demo perfumes in products.js are shown instead (demo mode: the cart stays in this browser, no checkout).
 * With real products the cart is the shop's own cart (/cart.js) and "Checkout" opens /checkout (Cashfree, COD, coupons).
 */
(function () {
  'use strict';
  var FREE_SHIP = 999;
  var DEMO_COLS = [{ handle: 'men', title: 'For Him' }, { handle: 'women', title: 'For Her' }, { handle: 'unisex', title: 'Unisex' }];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }

  /* ---------- data ---------- */
  var DATA = null;
  function demoData() {
    var list = (window.DESHME_PRODUCTS || []).map(function (d) {
      return {
        id: d.slug, handle: d.slug, title: d.name, type: '', short: d.short, image: null, images: [], demo: d,
        variants: [20, 50, 100].map(function (ml) { return { id: d.slug + ':' + ml, title: ml + ' ml', price: d.prices[ml], compare: d.was[ml], available: true }; }),
        collections: [d.cat], tags: d.tag ? [d.tag] : [], rating: d.rating, reviews: d.reviews, sold: d.reviews, created: ''
      };
    });
    return { demo: true, products: list, collections: DEMO_COLS.map(function (c) { return { handle: c.handle, title: c.title, count: list.filter(function (p) { return p.collections.indexOf(c.handle) >= 0; }).length }; }) };
  }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('/deshme/api.php?a=catalog', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('api'); return r.json(); })
      .then(function (j) { if (j.ship_from > 0) { FREE_SHIP = j.ship_from; } DATA = j.products && j.products.length ? { demo: false, products: j.products, collections: j.collections || [] } : demoData(); return DATA; })
      .catch(function () { DATA = demoData(); return DATA; });
  }
  function find(handle) { if (!DATA) return null; for (var i = 0; i < DATA.products.length; i++) { if (DATA.products[i].handle === handle) return DATA.products[i]; } return null; }
  function colTitle(h) { var c = (DATA ? DATA.collections : []).filter(function (x) { return x.handle === h; })[0]; return c ? c.title : ''; }

  /* the size shown on cards: 50 ml when there is one, else the cheapest available */
  function mainVariant(p) {
    var v = p.variants.filter(function (x) { return /^50\s*ml$/i.test(x.title) && x.available; })[0];
    if (v) return v;
    var av = p.variants.filter(function (x) { return x.available; });
    return (av.length ? av : p.variants).slice().sort(function (a, b) { return a.price - b.price; })[0];
  }
  function minPrice(p) { return Math.min.apply(null, p.variants.map(function (v) { return v.price; })); }
  function offPct(v) { return v.compare && v.compare > v.price ? Math.round((1 - v.price / v.compare) * 100) : 0; }
  function stars(r) { var f = Math.round(r || 0); return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f); }
  function inStock(p) { return p.variants.some(function (v) { return v.available; }); }

  /* Perfume bottle drawn in SVG (used when a product has no picture yet). */
  var PALETTE = [['#5a3a2e', '#c9a45c'], ['#2b2230', '#d8b46a'], ['#c2566f', '#e8c48a'], ['#4f6b57', '#d9d2c3'], ['#8b3a3a', '#f0d9a8'], ['#b88a5a', '#3c2a1e'], ['#e9dfe8', '#b98aa6'], ['#f1c75b', '#6e8b3d']];
  function bottleColors(p) {
    if (p.demo) return [p.demo.color, p.demo.cap];
    var h = 0; String(p.handle).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    return PALETTE[h % PALETTE.length];
  }
  function bottle(p, cls) {
    var c = bottleColors(p), id = 'g' + Math.random().toString(36).slice(2, 8);
    return '<svg class="bottle ' + (cls || '') + '" viewBox="0 0 120 190" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + c[0] + '" stop-opacity=".95"/>' +
      '<stop offset=".55" stop-color="' + c[0] + '" stop-opacity=".78"/><stop offset="1" stop-color="' + c[0] + '"/></linearGradient></defs>' +
      '<rect x="44" y="6" width="32" height="30" rx="5" fill="' + c[1] + '"/>' +
      '<rect x="50" y="34" width="20" height="14" fill="' + c[1] + '" opacity=".75"/>' +
      '<rect x="14" y="46" width="92" height="136" rx="20" fill="url(#' + id + ')" stroke="rgba(255,255,255,.55)" stroke-width="2"/>' +
      '<rect x="22" y="54" width="12" height="112" rx="6" fill="#fff" opacity=".22"/>' +
      '<rect x="28" y="100" width="64" height="42" rx="6" fill="#ffffff" opacity=".96"/>' +
      '<text x="60" y="119" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-weight="800" font-size="15" letter-spacing="-.3" fill="#ff3131">d\'eshme</text>' +
      '<text x="60" y="133" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-weight="600" font-size="7" letter-spacing=".6" fill="#141414">' + esc(p.title).toUpperCase().slice(0, 22) + '</text>' +
      '</svg>';
  }
  /* the product picture, or the drawn bottle when there is none */
  function pic(p, cls, big) {
    var src = big ? (p.images[0] && p.images[0].src) : p.image;
    return src ? '<img class="pimg ' + (cls || '') + '" src="' + esc(src) + '" alt="' + esc(p.title) + '" loading="lazy">' : bottle(p, cls);
  }

  function card(p) {
    var v = mainVariant(p), off = offPct(v), many = p.variants.length > 1;
    var label = p.tags.filter(function (t) { return /^(new|bestseller|best seller|gift favourite|summer pick|limited)/i.test(t); })[0] || '';
    var col = p.collections[0] ? colTitle(p.collections[0]) : (p.type || '');
    return '<article class="card">' +
      '<a class="card__img" href="/products/' + esc(p.handle) + '">' + pic(p) +
      (label ? '<span class="tag">' + esc(label) + '</span>' : '') +
      (off ? '<span class="off">-' + off + '%</span>' : '') +
      (inStock(p) ? '' : '<span class="soldout">Sold out</span>') + '</a>' +
      '<div class="card__body">' +
      (col ? '<span class="card__cat">' + esc(col) + '</span>' : '') +
      '<a class="card__name" href="/products/' + esc(p.handle) + '">' + esc(p.title) + '</a>' +
      (p.short ? '<span class="card__short">' + esc(p.short) + '</span>' : '') +
      (p.reviews ? '<span class="stars">' + stars(p.rating) + ' <small>' + p.rating + ' (' + p.reviews + ')</small></span>' : '') +
      '<div class="price">' + (many && v.title !== '50 ml' ? '<small class="tax">From</small>' : '') + '<b>' + inr(v.price) + '</b>' + (v.compare ? '<s>' + inr(v.compare) + '</s>' : '') + (v.title ? '<small class="tax">' + esc(v.title) + '</small>' : '') + '</div>' +
      (inStock(p) ? '<button class="card__add" type="button" data-add="' + esc(v.id) + '">Add to cart</button>' : '<button class="card__add" type="button" disabled>Sold out</button>') +
      '</div></article>';
  }

  /* ---------- cart ---------- */
  /* demo mode: kept in this browser. real mode: the shop's cart (/cart.js), the same one /checkout shows. */
  var KEY = 'deshme_cart';
  var Cart = {
    lines: [], total: 0, count: 0, save: 0, offers: [],
    refresh: function () {
      if (!DATA) return Promise.resolve();
      if (DATA.demo) {
        var c; try { c = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { c = []; }
        Cart.lines = c.map(function (l) {
          var p = find(l.id.split(':')[0]); if (!p) return null;
          var v = p.variants.filter(function (x) { return x.id === l.id; })[0]; if (!v) return null;
          return { key: l.id, qty: l.qty, title: p.title, size: v.title, price: v.price, line: v.price * l.qty, url: '/products/' + p.handle, p: p, img: null };
        }).filter(Boolean);
        return Promise.resolve(Cart.sum());
      }
      return fetch('/cart.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (j) {
        Cart.lines = (j.items || []).map(function (it) {
          return { key: it.key, qty: it.quantity, title: it.product_title, size: it.product_has_only_default_variant ? '' : it.variant_title, price: it.original_price / 100, line: it.original_line_price / 100,
            url: it.url, p: find(it.handle) || { handle: it.handle, title: it.product_title, variants: [] }, img: it.image ? (it.image.indexOf('/uploads/') === 0 ? '/cdn/img/' + it.image.slice(9) + '?width=200' : it.image) : null };
        });
        Cart.save = (j.total_discount || 0) / 100;
        Cart.offers = ((j.tm_bundle && j.tm_bundle.applied) || []).map(function (a) { return a.title || a.name; });
        Cart.sum(j.total_price / 100);
      }).catch(function () {});
    },
    sum: function (total) {
      Cart.count = Cart.lines.reduce(function (n, l) { return n + l.qty; }, 0);
      Cart.total = total != null ? total : Cart.lines.reduce(function (n, l) { return n + l.line; }, 0);
    },
    add: function (id, qty) {
      if (DATA.demo) {
        var c; try { c = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { c = []; }
        var hit = c.filter(function (l) { return l.id === id; })[0];
        if (hit) hit.qty += qty; else c.push({ id: id, qty: qty });
        try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
        return Promise.resolve();
      }
      return fetch('/cart/add.js', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: Number(id), quantity: qty }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || 'Could not add this size.'); }); });
    },
    change: function (key, qty) {
      if (DATA.demo) {
        var c; try { c = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { c = []; }
        c = c.map(function (l) { if (l.id === key) l.qty = Math.min(qty, 20); return l; }).filter(function (l) { return l.qty > 0; });
        try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
        return Promise.resolve();
      }
      return fetch('/cart/change.js', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) }).then(function () {});
    }
  };

  function drawCart() {
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = Cart.count; b.setAttribute('data-n', Cart.count); });
    var body = document.getElementById('cartBody'), foot = document.getElementById('cartFoot');
    if (!body) return;
    if (!Cart.lines.length) {
      body.innerHTML = '<div class="empty"><p>Your cart is empty.</p><a class="btn btn--ghost" href="/collections/all">Shop perfumes</a></div>';
      foot.hidden = true;
      return;
    }
    body.innerHTML = Cart.lines.map(function (l) {
      return '<div class="line"><a class="line__img" href="' + esc(l.url) + '">' + (l.img ? '<img src="' + esc(l.img) + '" alt="">' : bottle(l.p)) + '</a>' +
        '<div><div class="line__name">' + esc(l.title) + '</div><div class="line__meta">' + (l.size ? esc(l.size) + ' · ' : '') + inr(l.price) + '</div>' +
        '<div class="qty"><button type="button" data-q="' + esc(l.key) + '" data-to="' + (l.qty - 1) + '" aria-label="Less">−</button><input value="' + l.qty + '" readonly aria-label="Quantity"><button type="button" data-q="' + esc(l.key) + '" data-to="' + (l.qty + 1) + '" aria-label="More">+</button></div></div>' +
        '<div style="text-align:right"><b>' + inr(l.line) + '</b><br><button class="line__rm" type="button" data-q="' + esc(l.key) + '" data-to="0">Remove</button></div></div>';
    }).join('');
    var s = Cart.total, left = Math.max(0, FREE_SHIP - s);
    foot.hidden = false;
    foot.innerHTML = '<div class="ship-bar">' + (left ? 'Add <b>' + inr(left) + '</b> more for free shipping' : '🎉 You get <b>free shipping</b>') +
      '<i><b style="width:' + Math.min(100, s / FREE_SHIP * 100) + '%"></b></i></div>' +
      (Cart.save > 0 ? '<div class="total total--save"><span>' + (Cart.offers.length ? esc(Cart.offers.join(', ')) : 'Offer') + '</span><b>−' + inr(Cart.save) + '</b></div>' : '') +
      '<div class="total"><span>Subtotal</span><b>' + inr(s) + '</b></div>' +
      '<button class="btn btn--block" type="button" data-checkout>Checkout</button>' +
      '<p class="tax" style="text-align:center;margin:10px 0 0">Coupons, COD and online payment at checkout</p>';
  }
  function refreshCart() { return Cart.refresh().then(drawCart); }

  function add(id, qty) {
    return Cart.add(String(id), qty || 1).then(refreshCart).then(function () { openCart(); toast('Added to cart'); }, function (e) { toast(e.message || 'Could not add to cart'); });
  }
  function checkout() {
    if (DATA && DATA.demo) { toast('Demo store: add your products in the admin to switch on checkout'); return; }
    location.href = '/checkout';
  }

  function openCart() { document.body.classList.add('cart-open'); }
  function closeAll() { document.body.classList.remove('cart-open', 'menu-open'); }
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2800);
  }

  /* ---------- shared header / footer ---------- */
  var ICON = {
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  function navLinks() {
    var cols = DATA ? DATA.collections.filter(function (c) { return c.count > 0; }).slice(0, 4) : [];
    return [['/', 'Home'], ['/collections/all', 'Shop all']].concat(cols.map(function (c) { return ['/collections/' + c.handle, c.title]; }));
  }
  function drawNav() {
    var here = location.pathname, links = navLinks();
    var on = function (h) { return (h === '/' ? here === '/' : here.indexOf(h) === 0) ? ' class="on"' : ''; };
    var top = document.querySelector('.nav'), side = document.querySelector('.mnav');
    if (top) top.innerHTML = links.map(function (l) { return '<a href="' + l[0] + '"' + on(l[0]) + '>' + esc(l[1]) + '</a>'; }).join('');
    if (side) side.innerHTML = links.map(function (l) { return '<a href="' + l[0] + '">' + esc(l[1]) + '</a>'; }).join('');
    var shop = document.getElementById('ftrShop');
    if (shop) shop.innerHTML = links.slice(1).map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + '</a></li>'; }).join('');
  }
  function header() {
    return '<div class="announce">Free shipping above ₹999 · Cash on delivery across India</div>' +
      '<header class="hdr"><div class="wrap hdr__in">' +
      '<button class="icon-btn menu-btn" type="button" data-menu aria-label="Menu">' + ICON.menu + '</button>' +
      '<a class="logo" href="/" aria-label="d\'eshme home"><img src="/deshme/img/logo.png" alt="d\'eshme" width="162" height="34"></a>' +
      '<nav class="nav"></nav>' +
      '<div class="hdr__icons"><a class="icon-btn" href="/collections/all?focus=search" aria-label="Search">' + ICON.search + '</a>' +
      '<button class="icon-btn" type="button" data-open-cart aria-label="Cart">' + ICON.bag + '<span class="badge" data-cart-count></span></button></div>' +
      '</div></header>';
  }
  function footer() {
    return '<footer class="ftr"><div class="wrap"><div class="ftr__in">' +
      '<div><a class="logo" href="/"><img src="/deshme/img/logo-white.png" alt="d\'eshme" width="143" height="30"></a><p>Long-lasting perfumes, made in India.<br>Crafted to be remembered.</p></div>' +
      '<div><h4>Shop</h4><ul id="ftrShop"></ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="/pages/contact">Contact us</a></li><li><a href="/pages/about">About us</a></li><li><a href="/pages/shipping-policy">Shipping policy</a></li><li><a href="/pages/return-exchange">Return &amp; Refund</a></li><li><a href="/pages/terms">Terms &amp; Conditions</a></li><li><a href="/pages/privacy-policy">Privacy policy</a></li><li><a href="https://wa.me/919079289790?text=Hi%20d\'eshme%2C%20where%20is%20my%20order%3F%20Order%20number%3A" target="_blank" rel="noopener">Track order</a></li></ul></div>' +
      '<div><h4>Follow</h4><ul><li><a href="#">Instagram</a></li><li><a href="#">Facebook</a></li><li><a href="#">YouTube</a></li></ul></div>' +
      '</div><div class="ftr__legal">d\'eshme is a brand of <b>Aadhya Shakti Global</b>, a proprietorship of <b>Hitendra Balout</b> · GSTIN 08CMLPB1729G1Z6<br>Khasara No 76, Plot No 45/2, Urja Vihar, Pal Road, near Urja Vihar Seva Samiti, Bhadu Market, Jodhpur, Rajasthan 342008, India · <a href="mailto:support@deshme.com">support@deshme.com</a> · WhatsApp <a href="https://wa.me/919079289790" target="_blank" rel="noopener">+91 90792 89790</a></div>' +
      '<div class="ftr__bottom"><span>© ' + new Date().getFullYear() + ' Aadhya Shakti Global. All rights reserved.</span><span>First edition · Est. 2026</span></div></div></footer>';
  }
  function chrome() {
    var h = document.getElementById('site-header'), f = document.getElementById('site-footer');
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    document.body.insertAdjacentHTML('beforeend',
      '<div class="scrim" data-close></div><nav class="mnav" aria-label="Menu"></nav>' +
      '<aside class="drawer" aria-label="Cart"><div class="drawer__head"><h3>Your cart</h3><button class="icon-btn" type="button" data-close aria-label="Close">' + ICON.close + '</button></div>' +
      '<div class="drawer__body" id="cartBody"></div><div class="drawer__foot" id="cartFoot" hidden></div></aside>' +
      '<div class="toast" id="toast" role="status"></div>');
    drawNav();
    load().then(function () { drawNav(); refreshCart(); });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.hasAttribute('data-add')) { t.disabled = true; add(t.getAttribute('data-add'), 1).then(function () { t.disabled = false; }); }
    else if (t.hasAttribute('data-open-cart')) openCart();
    else if (t.hasAttribute('data-menu')) document.body.classList.add('menu-open');
    else if (t.hasAttribute('data-close')) closeAll();
    else if (t.hasAttribute('data-q')) { Cart.change(t.getAttribute('data-q'), Number(t.getAttribute('data-to'))).then(refreshCart); }
    else if (t.hasAttribute('data-checkout')) checkout();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  window.Deshme = { load: load, find: find, colTitle: colTitle, esc: esc, inr: inr, mainVariant: mainVariant, minPrice: minPrice, offPct: offPct, stars: stars,
    inStock: inStock, bottle: bottle, pic: pic, card: card, add: add, toast: toast, data: function () { return DATA; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();
})();
