/* d'eshme product page. Everything shown about a perfume comes from Admin > Products and Admin > Reviews. */
(function () {
  'use strict';
  const D = window.Deshme, { $, esc, inr } = D, box = $('productDetailContainer');
  const handle = (location.pathname.match(/^\/products\/([a-z0-9-]+)/) || [])[1] || '';
  D.load().then((data) => {
    if (data.failed) return empty('This page could not load', 'Please check your internet and try again.', '<button type="button" class="btn-black-pill" onclick="location.reload()">Try again</button>');
    const base = D.find(handle);
    if (!base) return empty('Product not found', 'It may have moved or is not on sale right now.', '<a class="btn-black-pill" href="/collections/all">Shop all perfumes</a>');
    if (base.soon) return show(base, [], data);
    return fetch('/deshme/api.php?a=product&handle=' + encodeURIComponent(handle)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => show({ ...base, ...(j.product || {}) }, j.reviews || [], data));
  });
  function empty(t, p, btn) { box.innerHTML = `<div class="shop-empty"><h1 class="ed-h2">${t}</h1><p>${p}</p>${btn}</div>`; document.title = `${t} | d'eshme`; }

  function show(p, reviews, data) {
    document.title = `${p.seoTitle || p.title} | d'eshme`;
    let v = D.mainVariant(p), qty = 1;
    const plain = document.createElement('div'); plain.innerHTML = p.description || '';
    const words = plain.textContent.replace(/\s+/g, ' ').trim(), lead = words.length <= 160 ? words : (words.match(/^.{20,200}?[.!?](?=\s)/) || [p.short])[0];      // the first sentence
    const col = p.collections.find((h) => D.colTitle(h)), pics = p.images, notes = D.notesOf(p), on = D.wished(p.handle), n = reviews.length;
    const avg = p.rating || (n ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / n * 10) / 10 : 0), total = p.reviews || n;
    const others = data.products.filter((x) => x.handle !== p.handle).map((x) => ({ x, s: D.scentsOf(x).filter((k) => D.scentsOf(p).includes(k)) })).sort((a, b) => D.inStock(b.x) - D.inStock(a.x) || b.s.length - a.s.length).slice(0, 4);
    const order = `<a class="btn-black-pill" href="${D.orderLink(p)}" target="_blank" rel="noopener">Order on WhatsApp · ${inr(v.price)}</a>`;
    box.innerHTML = `
      <div class="detail-breadcrumb"><a class="back-link" href="/collections/all">← Back to Collection</a>
        <span class="detail-trail"><a href="/collections/all">Collection</a>${col ? ` / <a href="/collections/${esc(col)}">${esc(D.colTitle(col))}</a>` : ''} / ${esc(p.title)}</span></div>
      <div class="detail-grid">
        <div class="detail-gallery-col">
          <div class="detail-img-box" id="tilt">${D.pic(p, true)}</div>
          ${pics.length > 1 ? `<div class="detail-thumbs">${pics.slice(0, 8).map((im, i) => `<button type="button" class="${i ? '' : 'on'}" data-src="${esc(im.src)}" aria-label="Photo ${i + 1}"><img src="${esc(im.thumb)}" alt=""></button>`).join('')}</div>` : ''}
        </div>
        <div class="detail-info">
          <span class="ed-tag">${esc(p.type || "d'eshme")}</span>
          <h1>${esc(p.title)}</h1>
          <div class="detail-price-bar"><span class="detail-price" id="price"></span><span class="stock-pill" id="stock"></span>${total ? `<a href="#reviews" class="detail-rating-link">★ ${esc(avg)} (${total} review${total > 1 ? 's' : ''} ↓)</a>` : ''}</div>
          <p class="tax-line">Inclusive of all taxes</p>
          ${lead ? `<p class="detail-lead-desc">${esc(lead)}</p>` : ''}
          ${notes.length ? `<div class="note-tiles">${notes.map((x) => `<div class="note-tile">${D.noteImg(x.art)}${x.name}</div>`).join('')}</div>` : ''}
          ${p.variants.length > 1 ? `<div class="size-row" role="group" aria-label="Size">${p.variants.map((x) => `<button type="button" class="filter-chip" data-v="${x.id}" ${x.available ? '' : 'disabled'}>${esc(x.title)} · ${x.available ? inr(x.price) : 'Sold out'}</button>`).join('')}</div>` : ''}
          ${p.soon ? `<div class="detail-purchase-row">${order}</div>` : ''}
          <div class="detail-purchase-row" ${p.soon ? 'hidden' : ''}>
            <div class="detail-qty-stepper" role="group" aria-label="Quantity"><button type="button" id="minus" aria-label="One less">−</button><span id="qty" aria-live="polite">1</span><button type="button" id="plus" aria-label="One more">+</button></div>
            <button type="button" class="btn-black-pill" id="addBtn"></button>
          </div>
          <div class="detail-cta-stack">
            <button type="button" class="btn-gold-pill" id="buyBtn" ${p.soon ? 'hidden' : ''}>Buy Now →</button>
            <a class="btn-wa" href="${D.waLink(`Hello d'eshme! I have a question about ${p.title}.`)}" target="_blank" rel="noopener">Ask on WhatsApp ↗</a>
            <button type="button" class="btn-outline-dark ${on ? 'wished' : ''}" data-wish="${esc(p.handle)}" data-label="1" aria-pressed="${on}">${on ? '♥ Saved' : '♡ Wishlist'}</button>
          </div>
          <div class="detail-trust-grid">
            ${data.shipFrom ? `<div class="detail-trust-tile"><strong>Free shipping</strong><span>Above ${inr(data.shipFrom)}</span></div>` : ''}
            <div class="detail-trust-tile"><strong>${data.cod ? 'Cash on delivery' : 'Secure payment'}</strong><span>${data.cod ? 'Or pay online' : 'UPI, card, net banking'}</span></div>
            <div class="detail-trust-tile"><strong>Easy returns</strong><span><a href="/pages/return-exchange">See the policy</a></span></div>
          </div>
        </div>
      </div>
      <div class="detail-deep-band"><div class="detail-story-specs-grid">
        <div class="detail-story-panel"><h2>About this scent</h2><div class="rte" id="desc"></div></div>
        <div class="detail-specs-panel"><h2>How to wear it</h2><ol class="ritual-steps"><li>Spray on clean, moisturised skin from about 15 cm away.</li><li>Aim for the pulse points: neck, wrists and behind the ears.</li><li>Let it dry on its own. Rubbing dulls the scent.</li></ol>
          <p class="p-muted ship-line">Shipping times and charges are in our <a href="/pages/shipping-policy">shipping policy</a>.</p></div>
      </div></div>
      ${n ? `<div class="detail-reviews-band" id="reviews"><div class="detail-sec-head"><h2>Customer <em>Reviews</em> (${total})</h2></div><div class="rv-list">${reviews.map((r) => `
        <article class="rv-card"><div class="rv-top"><span class="rv-face" aria-hidden="true">${esc([...(r.author || '?')][0].toUpperCase())}</span><div><strong>${esc(r.author)}</strong><small>${esc(r.date)}${r.verified ? ' · Verified buyer' : ''}</small></div>${D.starsHTML(r.rating)}</div>${r.title ? `<strong>${esc(r.title)}</strong>` : ''}<p>${esc(r.text)}</p></article>`).join('')}</div></div>` : ''}
      ${others.length ? `<div class="detail-suggestions-band"><div class="suggestions-head"><h2>You May Also <em>Love</em></h2><a class="btn-outline-dark" href="/collections/all">View all →</a></div>
        <div class="suggestions-grid">${others.map(({ x, s }, i) => `<div class="suggest"><span class="suggest-why">${s.length ? `Also ${s.slice(0, 2).join(' and ').toLowerCase()}` : "More from d'eshme"}</span>${D.card(x, i)}</div>`).join('')}</div></div>` : ''}`;
    $('desc').innerHTML = p.description || `<p>${esc(p.short || p.title)}</p>`;      // written by the owner in Admin
    if (total && !n) document.querySelector('.detail-rating-link').removeAttribute('href');

    const main = () => document.querySelector('#tilt img');
    function paint() {
      const ok = v.available, off = D.offPct(v);
      $('price').innerHTML = inr(v.price) + (off ? ` <s>${inr(v.compare)}</s> <em>${off}% off</em>` : '');
      $('stock').className = 'stock-pill' + (ok ? '' : ' is-out'); $('stock').innerHTML = `<i></i>${ok ? 'In stock' : 'Sold out'}`;
      $('qty').textContent = qty;
      $('addBtn').textContent = ok ? `Add to Bag · ${inr(v.price * qty)}` : 'Sold out'; $('addBtn').disabled = $('buyBtn').disabled = !ok;
      box.querySelectorAll('[data-v]').forEach((b) => { const x = +b.dataset.v === v.id; b.classList.toggle('active', x); b.setAttribute('aria-pressed', x); });
    }
    box.addEventListener('click', (e) => {
      const s = e.target.closest('[data-v]'), t = e.target.closest('[data-src]');
      if (s) { v = p.variants.find((x) => x.id === +s.dataset.v); if (v.image && main()) main().src = v.image; paint(); }
      if (t) { main().src = t.dataset.src; box.querySelectorAll('[data-src]').forEach((b) => b.classList.toggle('on', b === t)); }
    });
    $('minus').onclick = () => { qty = Math.max(1, qty - 1); paint(); };
    $('plus').onclick = () => { qty = Math.min(20, qty + 1); paint(); };
    $('addBtn').onclick = (e) => { const b = e.currentTarget; b.disabled = true; D.add(v.id, qty, b).then((ok) => { paint(); if (ok) D.openBag(); }); };
    $('buyBtn').onclick = (e) => { e.currentTarget.disabled = true; D.buyNow(v.id, qty).then(paint); };
    const tilt = $('tilt');
    if (!D.calm && matchMedia('(hover:hover)').matches) {
      tilt.onpointermove = (e) => { const r = tilt.getBoundingClientRect(); tilt.style.transform = `perspective(1000px) rotateX(${(-((e.clientY - r.top) / r.height - .5) * 5).toFixed(2)}deg) rotateY(${(((e.clientX - r.left) / r.width - .5) * 6).toFixed(2)}deg)`; };
      tilt.onpointerleave = () => { tilt.style.transform = ''; };
    }
    paint();
  }
})();
