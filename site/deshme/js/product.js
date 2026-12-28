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
  function empty(t, p, btn) { box.innerHTML = `<div class="shop-empty"><h1>${t}</h1><p>${p}</p>${btn}</div>`; document.title = `${t} | d'eshme`; }

  /* notes that have no picture of their own: they show as a gold bead */
  const MORE = ['Oud', 'Rose', 'Jasmine', 'Mogra', 'Lavender', 'Tuberose', 'Neroli', 'Iris', 'Bergamot', 'Mandarin', 'Grapefruit', 'Pineapple', 'Peach', 'Plum', 'Cherry', 'Lychee', 'Saffron', 'Cardamom', 'Clove', 'Black pepper', 'Pink pepper', 'Ginger', 'Nutmeg', 'Mint', 'Tobacco', 'Leather', 'Cedar', 'Cedarwood', 'Vetiver', 'Patchouli', 'Amber', 'Musk', 'Tonka', 'Honey', 'Caramel', 'Coffee', 'Chocolate', 'Almond', 'Coconut', 'Sea salt', 'Aquatic', 'Citrus', 'Woody'];
  function notesIn(p, words) {
    const t = `${words} ${p.title}`.toLowerCase(), at = (n) => { const k = t.search(new RegExp('\\b' + n.toLowerCase() + '\\b')); return k < 0 ? 1e6 : k; };
    const art = D.notesOf(p).map((n) => ({ ...n, k: Math.min(at(n.name), n.name === 'Star anise' ? at('anise') : n.name === 'Green leaves' ? at('leaves') : 1e6) }));
    return [...art, ...MORE.map((name) => ({ name, k: at(name) })).filter((n) => n.k < 1e6)].sort((a, b) => a.k - b.k).slice(0, 10);      // in the order the owner wrote them
  }

  function show(p, reviews, data) {
    document.title = `${p.seoTitle || p.title} | d'eshme`;
    let v = D.mainVariant(p), qty = 1;
    const plain = document.createElement('div'); plain.innerHTML = (p.description || p.short || '').replace(/</g, ' <');
    const words = plain.textContent.replace(/\s+/g, ' ').trim().replace(/^description:\s*/i, ''), lead = words.length <= 200 ? words : (words.match(/^.{20,200}?[.!?](?=\s)/) || [p.short])[0];      // the first sentence
    const longer = words.length > lead.length + 20 || /<(img|ul|ol|table|h[1-6]|iframe|video)\b/i.test(p.description || '');      // a short text is already on the first screen: not twice
    const pics = p.images, notes = notesIn(p, words), fam = D.scentsOf(p), on = D.wished(p.handle), n = reviews.length;
    const avg = p.rating || (n ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / n * 10) / 10 : 0), total = p.reviews || n;
    const others = data.products.filter((x) => x.handle !== p.handle).map((x) => ({ x, s: D.scentsOf(x).filter((k) => fam.includes(k)) })).sort((a, b) => D.inStock(b.x) - D.inStock(a.x) || b.s.length - a.s.length).slice(0, 4);
    const list = (a) => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '';
    const sec = (title, body, id = '') => `<section class="pp-sec" data-a${id && ` id="${id}"`}><h2>${title}</h2>${body}</section>`;
    const facts = [data.shipFrom && [`Free shipping above ${inr(data.shipFrom)}`, 'Times and charges are in our <a href="/pages/shipping-policy">shipping policy</a>.'], data.cod ? ['Cash on delivery', 'Or pay online with UPI, card or net banking.'] : ['Easy payment', 'UPI, card or net banking.'],
      ['7-day returns', 'For an unopened bottle. Broken or wrong item: tell us within 48 hours of delivery. <a href="/pages/return-exchange">Return policy</a>'], ['Not sure which scent?', `<a href="${D.waLink(`Hi d'eshme! I have a question about ${p.title}.`)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>`]].filter(Boolean);

    box.innerHTML = `
      <div class="pp-photo">
        <div class="pp-strip" tabindex="${pics.length > 1 ? 0 : -1}">${pics.length ? pics.map((im, i) => `<img src="${esc(im.src)}" alt="${esc(im.alt || p.title)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('') : D.pic(p, true)}</div>
        <a class="pp-back" href="/collections/all" aria-label="Back to the collection">←</a>
        <button type="button" class="pp-heart ${on ? 'wished' : ''}" data-wish="${esc(p.handle)}" aria-pressed="${on}" aria-label="Save ${esc(p.title)}">${on ? '♥' : '♡'}</button>
        ${pics.length > 1 ? `<div class="pp-thumbs">${pics.map((im, i) => `<button type="button" data-i="${i}" aria-label="Photo ${i + 1}"><img src="${esc(im.thumb)}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="pp-sheet">
        <div class="pp-kind" data-a><span id="kind"></span><b id="stock"></b></div>
        <div class="pp-name" data-a><h1>${esc(p.title)}</h1><div class="pp-price" id="price"></div></div>
        ${total ? `<div data-a><${n ? 'a href="#reviews"' : 'span'} class="pp-stars">★ ${esc(avg)} · ${total} review${total > 1 ? 's' : ''}</${n ? 'a' : 'span'}></div>` : ''}
        ${lead ? `<p class="pp-lead" data-a>${esc(lead)}</p>` : ''}
        ${p.variants.length > 1 ? `<div class="pp-sizes" data-a role="group" aria-label="Size">${p.variants.map((x) => `<button type="button" data-v="${x.id}" ${x.available ? '' : 'disabled'}>${esc(x.title)}</button>`).join('')}</div>` : ''}
        <div class="pp-buy" data-a>
          ${p.soon ? '' : `<div class="pp-qty" role="group" aria-label="Quantity"><button type="button" id="minus" aria-label="One less">−</button><span id="qty" aria-live="polite">1</span><button type="button" id="plus" aria-label="One more">+</button></div>
          <button type="button" class="pp-add" id="addBtn"></button>`}
          <div class="pp-two">${p.soon ? '' : '<button type="button" id="buyBtn">Buy now</button>'}<a class="pp-wa" id="waBtn" target="_blank" rel="noopener">Order on WhatsApp</a></div>
        </div>
        <p class="pp-ok" data-a>Inclusive of all taxes. ${[data.shipFrom && `Free shipping above ${inr(data.shipFrom)}`, data.cod && 'cash on delivery', '7-day returns'].filter(Boolean).join(', ')}.</p>
      </div>
      <div class="pp-rest">
        ${longer ? sec('About this scent', '<div class="pp-desc" id="desc"></div>') : ''}
        ${notes.length ? sec('Notes inside', `${fam.length ? `<p class="pp-fam">A ${list(fam).toLowerCase()} perfume.</p>` : ''}<ul class="pp-notes" data-a>${notes.map((x, i) => `<li style="--i:${i}"><span><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="39" pathLength="1"/></svg>${x.art ? D.noteImg(x.art) : '<i></i>'}</span>${x.name}</li>`).join('')}</ul>`) : ''}
        ${sec('How to wear it', `<ol class="pp-how" data-a>${['Spray on clean, moisturised skin from about 15 cm away.', 'Aim for the pulse points: neck, wrists and behind the ears.', 'Let it dry on its own. Rubbing dulls the scent.'].map((x, i) => `<li style="--i:${i}"><b>${i + 1}</b>${x}</li>`).join('')}</ol>`)}
        ${sec('Delivery and returns', `<dl class="pp-facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}
        ${n ? sec(`Customer reviews (${total})`, `<div class="pp-rv">${reviews.map((r) => `<article data-a><header><div><strong>${esc(r.author)}</strong><small>${esc(r.date)}${r.verified ? ' · Verified buyer' : ''}</small></div>${D.starsHTML(r.rating)}</header>${r.title ? `<p><strong>${esc(r.title)}</strong></p>` : ''}<p>${esc(r.text)}</p></article>`).join('')}</div>`, 'reviews') : ''}
        ${others.length ? sec('You may also love', `<div class="pp-row">${others.map(({ x, s }, i) => { const w = D.mainVariant(x), h = D.wished(x.handle); return `<article class="pp-card" data-a style="--k:${i}"><a href="${esc(x.url)}"><span class="pp-pic">${D.pic(x)}</span><strong>${esc(x.title)}</strong><small>${s.length ? `Also ${list(s.slice(0, 2)).toLowerCase()}` : "More from d'eshme"}</small></a>
          <button type="button" class="pp-heart ${h ? 'wished' : ''}" data-wish="${esc(x.handle)}" aria-pressed="${h}" aria-label="Save ${esc(x.title)}">${h ? '♥' : '♡'}</button>
          <div><span>${inr(w.price)}</span>${x.soon ? `<a href="${D.orderLink(x)}" target="_blank" rel="noopener">WhatsApp</a>` : D.inStock(x) ? `<button type="button" data-add="${w.id}" aria-label="Add ${esc(x.title)} to bag">Add to bag</button>` : '<small>Sold out</small>'}</div></article>`; }).join('')}</div><a class="pp-all" href="/collections/all">View all perfumes</a>`) : ''}
      </div>`;
    if ($('desc')) $('desc').innerHTML = p.description;      // written by the owner in Admin

    const bar = document.createElement('div'); bar.className = 'pp-bar'; bar.inert = true;
    if (!p.soon) { bar.innerHTML = `<p><b>${esc(p.title)}</b><span></span></p><button type="button">Add to bag</button>`; document.body.append(bar); }

    const photo = box.querySelector('.pp-photo'), strip = box.querySelector('.pp-strip'), thumbs = [...box.querySelectorAll('.pp-thumbs button')];
    const toPic = (i) => strip.scrollTo({ left: i * strip.clientWidth, behavior: D.calm ? 'auto' : 'smooth' });
    const mark = () => { const k = Math.round(strip.scrollLeft / strip.clientWidth); thumbs.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); }); };
    strip.addEventListener('scroll', mark, { passive: true }); mark();

    function paint() {
      const ok = v.available, off = D.offPct(v);
      $('price').innerHTML = inr(v.price) + (off ? `<s>${inr(v.compare)}</s><em>${off}% off</em>` : '');
      $('kind').textContent = [p.type || 'Perfume', v.title].filter(Boolean).join(', ');
      $('stock').className = ok ? '' : 'out'; $('stock').textContent = ok ? 'In stock' : 'Sold out';
      $('waBtn').href = D.waLink(`Hi d'eshme! I want to order ${qty} x ${p.title}${v.title ? ` (${v.title})` : ''}, ${inr(v.price * qty)}.`);
      if (!p.soon) {
        $('qty').textContent = qty; bar.querySelector('span').textContent = inr(v.price * qty);
        $('addBtn').textContent = ok ? `Add to bag · ${inr(v.price * qty)}` : 'Sold out'; $('addBtn').disabled = $('buyBtn').disabled = bar.querySelector('button').disabled = !ok;
      }
      box.querySelectorAll('[data-v]').forEach((b) => { const x = +b.dataset.v === v.id; b.classList.toggle('active', x); b.setAttribute('aria-pressed', x); });
    }
    box.addEventListener('click', (e) => {
      const s = e.target.closest('[data-v]'), t = e.target.closest('[data-i]');
      if (s) {
        v = p.variants.find((x) => x.id === +s.dataset.v); paint();
        if (v.image && pics.length) { const k = pics.findIndex((im) => im.src === v.image); if (k < 0) strip.firstElementChild.src = v.image; toPic(Math.max(0, k)); }
      }
      if (t) toPic(+t.dataset.i);
    });
    if (!p.soon) {
      const add = (b) => { b.disabled = true; D.add(v.id, qty, b).then((ok) => { paint(); if (ok) D.openBag(); }); };
      $('minus').onclick = () => { qty = Math.max(1, qty - 1); paint(); };
      $('plus').onclick = () => { qty = Math.min(20, qty + 1); paint(); };
      $('addBtn').onclick = (e) => add(e.currentTarget); bar.querySelector('button').onclick = (e) => add(e.currentTarget);
      $('buyBtn').onclick = (e) => { e.currentTarget.disabled = true; D.buyNow(v.id, qty).then(paint); };
    }

    /* the sheet slides over the photo, which steps back a little; the buy bar is there whenever the button is not (and the footer is not yet) */
    const small = matchMedia('(max-width:899px)'), head = $('siteHeader'); let wait = false;
    const measure = () => box.style.setProperty('--hh', head.offsetHeight + 'px');
    const move = () => {
      wait = false; if (!photo.isConnected) return;
      photo.style.setProperty('--s', small.matches ? Math.min(1, Math.max(0, scrollY / photo.offsetHeight)).toFixed(3) : 0);
      if (p.soon) return; const r = $('addBtn').getBoundingClientRect(), f = document.querySelector('.parfs-footer').getBoundingClientRect().top;
      const show = v.available && (r.top > innerHeight - 30 || r.bottom < head.offsetHeight) && f > innerHeight - 40; bar.classList.toggle('on', show); bar.inert = !show;
    };
    const soon = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', () => { measure(); soon(); mark(); }); measure(); paint(); setTimeout(soon, D.calm ? 0 : 1300);

    const a = [...box.querySelectorAll('[data-a]')]; box.querySelectorAll('.pp-sheet [data-a]').forEach((e, i) => e.style.setProperty('--k', 4 + i));
    if (D.calm || !('IntersectionObserver' in window)) a.forEach((e) => e.classList.add('in'));
    else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }); a.forEach((e) => io.observe(e)); }
    if (location.hash === '#reviews') $('reviews')?.scrollIntoView();
  }
})();
