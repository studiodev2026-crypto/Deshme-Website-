/* Deshme demo storefront: shared header, footer, cart drawer and product helpers. */
(function () {
  'use strict';
  var P = window.DESHME_PRODUCTS || [];
  var FREE_SHIP = 999;
  var CATS = { men: 'For Him', women: 'For Her', unisex: 'Unisex' };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function find(slug) { for (var i = 0; i < P.length; i++) { if (P[i].slug === slug) return P[i]; } return null; }
  function off(p, ml) { return Math.round((1 - p.prices[ml] / p.was[ml]) * 100); }
  function stars(r) { var f = Math.round(r); return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f); }

  /* Perfume bottle drawn in SVG, coloured per product (no photos needed for the demo). */
  function bottle(p, cls) {
    var id = 'g' + Math.random().toString(36).slice(2, 8);
    return '<svg class="bottle ' + (cls || '') + '" viewBox="0 0 120 190" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + p.color + '" stop-opacity=".95"/>' +
      '<stop offset=".55" stop-color="' + p.color + '" stop-opacity=".78"/><stop offset="1" stop-color="' + p.color + '"/></linearGradient></defs>' +
      '<rect x="44" y="6" width="32" height="30" rx="5" fill="' + p.cap + '"/>' +
      '<rect x="50" y="34" width="20" height="14" fill="' + p.cap + '" opacity=".75"/>' +
      '<rect x="14" y="46" width="92" height="136" rx="20" fill="url(#' + id + ')" stroke="rgba(255,255,255,.55)" stroke-width="2"/>' +
      '<rect x="22" y="54" width="12" height="112" rx="6" fill="#fff" opacity=".22"/>' +
      '<rect x="28" y="100" width="64" height="42" rx="6" fill="#ffffff" opacity=".96"/>' +
      '<text x="60" y="119" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-weight="800" font-size="15" letter-spacing="-.3" fill="#ff3131">d\'eshme</text>' +
      '<text x="60" y="133" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-weight="600" font-size="7" letter-spacing=".6" fill="#141414">' + esc(p.name).toUpperCase() + '</text>' +
      '</svg>';
  }

  function card(p) {
    return '<article class="card">' +
      '<a class="card__img" href="/products/' + p.slug + '">' + bottle(p) +
      (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
      '<span class="off">-' + off(p, 50) + '%</span></a>' +
      '<div class="card__body">' +
      '<span class="card__cat">' + CATS[p.cat] + '</span>' +
      '<a class="card__name" href="/products/' + p.slug + '">' + esc(p.name) + '</a>' +
      '<span class="card__short">' + esc(p.short) + '</span>' +
      '<span class="stars">' + stars(p.rating) + ' <small>' + p.rating + ' (' + p.reviews + ')</small></span>' +
      '<div class="price"><b>' + inr(p.prices[50]) + '</b><s>' + inr(p.was[50]) + '</s><small class="tax">50 ml</small></div>' +
      '<button class="card__add" type="button" data-add="' + p.slug + '" data-ml="50">Add to cart</button>' +
      '</div></article>';
  }

  /* ---------- cart (kept in this browser only: demo) ---------- */
  var KEY = 'deshme_cart';
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} draw(); }
  function add(slug, ml, qty) {
    var c = read(), hit = null;
    c.forEach(function (l) { if (l.slug === slug && l.ml === ml) hit = l; });
    if (hit) hit.qty += qty; else c.push({ slug: slug, ml: ml, qty: qty });
    save(c);
    openCart();
  }
  function setQty(i, q) { var c = read(); if (!c[i]) return; if (q < 1) c.splice(i, 1); else c[i].qty = Math.min(q, 20); save(c); }
  function count() { return read().reduce(function (n, l) { return n + l.qty; }, 0); }
  function subtotal() { return read().reduce(function (n, l) { var p = find(l.slug); return n + (p ? p.prices[l.ml] * l.qty : 0); }, 0); }

  function draw() {
    var n = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = n; b.setAttribute('data-n', n); });
    var body = document.getElementById('cartBody'), foot = document.getElementById('cartFoot');
    if (!body) return;
    var c = read();
    if (!c.length) {
      body.innerHTML = '<div class="empty"><p>Your cart is empty.</p><a class="btn btn--ghost" href="/collections/all">Shop perfumes</a></div>';
      foot.hidden = true;
      return;
    }
    body.innerHTML = c.map(function (l, i) {
      var p = find(l.slug); if (!p) return '';
      return '<div class="line"><a class="line__img" href="/products/' + p.slug + '">' + bottle(p) + '</a>' +
        '<div><div class="line__name">' + esc(p.name) + '</div><div class="line__meta">' + l.ml + ' ml · ' + inr(p.prices[l.ml]) + '</div>' +
        '<div class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Less">−</button><input value="' + l.qty + '" readonly aria-label="Quantity"><button type="button" data-q="' + i + '" data-d="1" aria-label="More">+</button></div></div>' +
        '<div style="text-align:right"><b>' + inr(p.prices[l.ml] * l.qty) + '</b><br><button class="line__rm" type="button" data-rm="' + i + '">Remove</button></div></div>';
    }).join('');
    var s = subtotal(), left = Math.max(0, FREE_SHIP - s);
    foot.hidden = false;
    foot.innerHTML = '<div class="ship-bar">' + (left ? 'Add <b>' + inr(left) + '</b> more for free shipping' : '🎉 You get <b>free shipping</b>') +
      '<i><b style="width:' + Math.min(100, s / FREE_SHIP * 100) + '%"></b></i></div>' +
      '<div class="total"><span>Subtotal</span><b>' + inr(s) + '</b></div>' +
      '<button class="btn btn--block" type="button" data-checkout>Checkout</button>' +
      '<p class="tax" style="text-align:center;margin:10px 0 0">COD available · Taxes included</p>';
  }

  function openCart() { document.body.classList.add('cart-open'); }
  function closeAll() { document.body.classList.remove('cart-open', 'menu-open'); }

  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- shared header / footer ---------- */
  var ICON = {
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  function header() {
    var here = location.pathname;
    function on(h) { return (h === '/' ? here === '/' : here.indexOf(h) === 0) ? ' class="on"' : ''; }
    return '<div class="announce">Free shipping above ₹999 · Cash on delivery across India</div>' +
      '<header class="hdr"><div class="wrap hdr__in">' +
      '<button class="icon-btn menu-btn" type="button" data-menu aria-label="Menu">' + ICON.menu + '</button>' +
      '<a class="logo" href="/" aria-label="d\'eshme home"><img src="/deshme/img/logo.png" alt="d\'eshme" width="162" height="34"></a>' +
      '<nav class="nav"><a href="/"' + on('/') + '>Home</a><a href="/collections/all"' + on('/collections/all') + '>Shop all</a>' +
      '<a href="/collections/men"' + on('/collections/men') + '>For him</a><a href="/collections/women"' + on('/collections/women') + '>For her</a>' +
      '<a href="/collections/unisex"' + on('/collections/unisex') + '>Unisex</a></nav>' +
      '<div class="hdr__icons"><a class="icon-btn" href="/collections/all" aria-label="Search">' + ICON.search + '</a>' +
      '<button class="icon-btn" type="button" data-open-cart aria-label="Cart">' + ICON.bag + '<span class="badge" data-cart-count></span></button></div>' +
      '</div></header>';
  }
  function footer() {
    return '<footer class="ftr"><div class="wrap"><div class="ftr__in">' +
      '<div><a class="logo" href="/"><img src="/deshme/img/logo-white.png" alt="d\'eshme" width="143" height="30"></a><p>Long-lasting perfumes, made in India.<br>Crafted to be remembered.</p></div>' +
      '<div><h4>Shop</h4><ul><li><a href="/collections/all">All perfumes</a></li><li><a href="/collections/men">For him</a></li><li><a href="/collections/women">For her</a></li><li><a href="/collections/unisex">Unisex</a></li></ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="#">Track order</a></li><li><a href="#">Shipping</a></li><li><a href="#">Returns</a></li><li><a href="#">Contact us</a></li></ul></div>' +
      '<div><h4>Follow</h4><ul><li><a href="#">Instagram</a></li><li><a href="#">Facebook</a></li><li><a href="#">YouTube</a></li></ul></div>' +
      '</div><div class="ftr__bottom"><span>© ' + new Date().getFullYear() + ' d\'eshme. All rights reserved.</span><span>First edition · Est. 2026</span></div></div></footer>';
  }
  function chrome() {
    var h = document.getElementById('site-header'), f = document.getElementById('site-footer');
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    document.body.insertAdjacentHTML('beforeend',
      '<div class="scrim" data-close></div>' +
      '<nav class="mnav" aria-label="Menu"><a href="/">Home</a><a href="/collections/all">Shop all</a><a href="/collections/men">For him</a><a href="/collections/women">For her</a><a href="/collections/unisex">Unisex</a></nav>' +
      '<aside class="drawer" aria-label="Cart"><div class="drawer__head"><h3>Your cart</h3><button class="icon-btn" type="button" data-close aria-label="Close">' + ICON.close + '</button></div>' +
      '<div class="drawer__body" id="cartBody"></div><div class="drawer__foot" id="cartFoot" hidden></div></aside>' +
      '<div class="toast" id="toast" role="status"></div>');
    draw();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.hasAttribute('data-add')) { add(t.getAttribute('data-add'), Number(t.getAttribute('data-ml') || 50), 1); toast('Added to cart'); }
    else if (t.hasAttribute('data-open-cart')) openCart();
    else if (t.hasAttribute('data-menu')) document.body.classList.add('menu-open');
    else if (t.hasAttribute('data-close')) closeAll();
    else if (t.hasAttribute('data-q')) { var i = Number(t.getAttribute('data-q')); setQty(i, read()[i].qty + Number(t.getAttribute('data-d'))); }
    else if (t.hasAttribute('data-rm')) setQty(Number(t.getAttribute('data-rm')), 0);
    else if (t.hasAttribute('data-checkout')) toast('Demo store: checkout will be connected soon');
  });
  document.addEventListener('click', function (e) { if (e.target.classList && e.target.classList.contains('scrim')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  window.Deshme = { P: P, CATS: CATS, esc: esc, inr: inr, find: find, off: off, stars: stars, bottle: bottle, card: card, add: add, toast: toast };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();
})();
