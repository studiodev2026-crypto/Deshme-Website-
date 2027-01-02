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

  /* the colour of the liquid in the bottle, read from the name; it tints the glass and the light on the page */
  const TINTS = [[/ruby|red|rose|cherry/i, '#D8323F', 'ruby'], [/azure|blue|aqua|ocean|marine/i, '#2F6FD6', 'azure'], [/emerald|green|verde|forest/i, '#17955A', 'emerald'], [/golden|gold|vanilla|amber|honey/i, '#E39B2A', 'golden'], [/velvet|orchid|violet|purple|lavender/i, '#8A4FD6', 'violet'], [/noir|black|midnight|oud/i, '#4A3426', '']];
  const tintOf = (p) => TINTS.find((t) => t[0].test(p.title)) || [null, '#B9741D', ''];
  /* who it is for: Admin tags decide (For her, For him, Unisex); without them, the scent family does */
  function whoOf(p) {
    const g = String(p.details?.gender || '').toLowerCase();
    if (g) return /unisex|both|all/.test(g) ? 'unisex' : /\b(her|women|female)\b/.test(g) ? 'her' : /\b(him|men|male)\b/.test(g) ? 'him' : 'unisex';
    const w = [...p.tags, ...p.collections, p.type || ''].join(' | ');
    const her = /\b(for )?(her|women|woman|female|ladies)\b/i.test(w), him = /\b(for )?(him|men|man|male|gents)\b/i.test(w);
    if (/\bunisex\b/i.test(w) || (her && him)) return 'unisex'; if (her) return 'her'; if (him) return 'him';
    const sc = D.scentsOf(p), f = sc.some((x) => ['Floral', 'Sweet', 'Fruity'].includes(x)), m = sc.some((x) => ['Woody', 'Spicy'].includes(x));
    return f && !m ? 'her' : m && !f ? 'him' : 'unisex';
  }
  const lasts = (p) => /long[ -]?lasting|\b\d{1,2} ?\+? ?(hours?|hrs?)\b|extrait|\bparfum\b|eau de parfum|\bedp\b/i.test([...p.tags, p.short || '', p.description || ''].join(' '));
  const isCombo = (x) => /\b(combo|bundle|duo|trio|gift ?set|set of \d|pack of \d)\b/i.test([x.title, ...x.tags, x.type || ''].join(' '));

  const ico = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = { ret: ico('<path d="M3 12a9 9 0 1 0 3-6.700"/><path d="M3 4v5h5"/>'), ship: ico('<path d="M2 7h11v9H2zM13 10h4l4 3v3h-8z"/><circle cx="6" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>'),
    cod: ico('<rect x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.600"/><path d="M6 9.500v5M18 9.500v5"/>'), tax: ico('<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>') };
  /* the six perfumes of the gift box, as on the collection page */
  const SIX = ['emerald-woods', 'azure-citrus', 'velvet-orchid', 'ruby-spice', 'golden-vanilla', 'copy-of-desmi-royal-oud'];
  const SIXART = ['emerald', 'azure', 'violet', 'ruby', 'golden', 'clear'];
  function show(p, reviews, data) {
    document.title = `${p.seoTitle || p.title} | d'eshme`;
    let v = D.mainVariant(p), qty = 1;
    const plain = document.createElement('div'); plain.innerHTML = (p.description || p.short || '').replace(/</g, ' <');
    const words = plain.textContent.replace(/\s+/g, ' ').trim().replace(/^description:\s*/i, ''), lead = words.length <= 200 ? words : (words.match(/^.{20,200}?[.!?](?=\s)/) || [p.short])[0];      // the first sentence
    const longer = words.length > lead.length + 20 || /<(img|ul|ol|table|h[1-6]|iframe|video)\b/i.test(p.description || '');      // a short text is already on the first screen: not twice
    const dt = p.details || {}, arr = (x) => (Array.isArray(x) ? x : x ? String(x).split(/\s*,\s*/) : []).filter(Boolean);
    const tiers = [['Top', arr(dt.top_notes)], ['Heart', arr(dt.heart_notes)], ['Base', arr(dt.base_notes)]].filter((t) => t[1].length);
    const pics = p.images, notes = tiers.length ? tiers.flatMap((t) => t[1]).map((name) => ({ name, art: D.noteArt(name) })) : notesIn(p, words), fam = arr(dt.accords).length ? arr(dt.accords) : D.scentsOf(p), on = D.wished(p.handle), n = reviews.length;
    const avg = p.rating || (n ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / n * 10) / 10 : 0), total = p.reviews || n;
    const others = data.products.filter((x) => x.handle !== p.handle).map((x) => ({ x, s: D.scentsOf(x).filter((k) => fam.includes(k)) })).sort((a, b) => D.inStock(b.x) - D.inStock(a.x) || b.s.length - a.s.length).slice(0, 4);
    const [, tint, art] = tintOf(p), who = whoOf(p), WHO = { her: 'For her', him: 'For him', unisex: 'Unisex' };
    box.style.setProperty('--tint', tint);
    const combo = isCombo(p) ? null : data.products.filter((x) => x.handle !== p.handle && isCombo(x) && (D.inStock(x) || x.soon)).sort((a, b) => D.mainVariant(a).price - D.mainVariant(b).price)[0];
    const occ = arr(dt.occasion_list);
    const chips = [WHO[who], lasts(p) && 'Long lasting', ...fam.slice(0, 3)].filter(Boolean);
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
        <div class="pp-name" data-a><h1>${esc(p.title)}</h1><div class="pp-buyrow"><div class="pp-price" id="price"></div>${p.soon ? '' : `<div class="pp-qty" role="group" aria-label="Quantity"><button type="button" data-step="-1" aria-label="One less">−</button><output id="qty" aria-live="polite">1</output><button type="button" data-step="1" aria-label="One more">+</button></div>`}</div></div>
        ${total ? `<div data-a><${n ? 'a href="#reviews"' : 'span'} class="pp-stars">★ ${esc(avg)} · ${total} review${total > 1 ? 's' : ''}</${n ? 'a' : 'span'}></div>` : ''}
        ${p.variants.length > 1 ? `<div class="pp-sizes" data-a role="group" aria-label="Size">${p.variants.map((x) => `<button type="button" data-v="${x.id}" ${x.available ? '' : 'disabled'}>${esc(x.title)}</button>`).join('')}</div>` : ''}
        <div class="pp-try" data-a id="try"><div id="sxBox"></div></div>
        <ul class="pp-trust" data-a>
          <li><a href="/pages/return-exchange"><i>${ICO.ret}</i><span><b>7-day easy returns</b><small>Return policy</small></span></a></li>
          ${data.shipFrom ? `<li><a href="/pages/shipping-policy"><i>${ICO.ship}</i><span><b>Free shipping</b><small>Above ${inr(data.shipFrom)}</small></span></a></li>` : ''}
          ${data.cod ? `<li><i>${ICO.cod}</i><span><b>Cash on delivery</b><small>Or UPI, card</small></span></li>` : ''}
          <li><i>${ICO.tax}</i><span><b>All taxes included</b><small>No extra at checkout</small></span></li>
        </ul>
        ${isCombo(p) ? '' : `<a class="pp-combo" data-a id="ppCombo" href="/collections/all#spCombo"></a>`}
      </div>
      <div class="pp-rest">
        ${longer ? sec('About this scent', '<div class="pp-desc" id="desc"></div>') : ''}
        ${sec('How to wear it', `<ol class="pp-how" data-a>${['Spray on clean, moisturised skin from about 15 cm away.', 'Aim for the pulse points: neck, wrists and behind the ears.', 'Let it dry on its own. Rubbing dulls the scent.'].map((x, i) => `<li style="--i:${i}"><b>${i + 1}</b>${x}</li>`).join('')}</ol>`)}
        ${n ? sec(`Customer reviews (${total})`, `<div class="pp-rv">${reviews.map((r) => `<article data-a><header><div><strong>${esc(r.author)}</strong><small>${esc(r.date)}${r.verified ? ' · Verified buyer' : ''}</small></div>${D.starsHTML(r.rating)}</header>${r.title ? `<p><strong>${esc(r.title)}</strong></p>` : ''}<p>${esc(r.text)}</p></article>`).join('')}</div>`, 'reviews') : ''}
        ${others.length ? sec('You may also love', `<div class="pp-row">${others.map(({ x, s }, i) => { const w = D.mainVariant(x), h = D.wished(x.handle); return `<article class="pp-card" data-a style="--k:${i}"><a href="${esc(x.url)}"><span class="pp-pic">${D.pic(x)}</span><strong>${esc(x.title)}</strong><small>${s.length ? `Also ${list(s.slice(0, 2)).toLowerCase()}` : "More from d'eshme"}</small></a>
          <button type="button" class="pp-heart ${h ? 'wished' : ''}" data-wish="${esc(x.handle)}" aria-pressed="${h}" aria-label="Save ${esc(x.title)}">${h ? '♥' : '♡'}</button>
          <div><span>${inr(w.price)}</span>${x.soon ? `<a href="${D.orderLink(x)}" target="_blank" rel="noopener">WhatsApp</a>` : D.inStock(x) ? `<button type="button" data-add="${w.id}" aria-label="Add ${esc(x.title)} to bag">Add to bag</button>` : '<small>Sold out</small>'}</div></article>`; }).join('')}</div><a class="pp-all" href="/collections/all">View all perfumes</a>`) : ''}
      </div>`;
    { const top = document.createElement('div'); top.className = 'pp-top'; box.prepend(top); top.append(box.querySelector('.pp-photo'), box.querySelector('.pp-sheet')); }      // the photo stays beside the details only, not over the sections below
    if ($('desc')) $('desc').innerHTML = p.description;      // written by the owner in Admin

    const bar = document.createElement('div'); bar.className = 'pp-bar'; bar.inert = true;
    bar.innerHTML = `<p><b>${esc(p.title)}</b><span>${inr(v.price)}</span></p>${p.soon ? `<a class="pp-bar-wa" href="${D.orderLink(p)}" target="_blank" rel="noopener">Order on WhatsApp</a>` : '<button type="button">Add to bag</button>'}`; document.body.append(bar);

    const photo = box.querySelector('.pp-photo'), strip = box.querySelector('.pp-strip'), thumbs = [...box.querySelectorAll('.pp-thumbs button')];
    const toPic = (i) => strip.scrollTo({ left: i * strip.clientWidth, behavior: D.calm ? 'auto' : 'smooth' });
    const mark = () => { const k = Math.round(strip.scrollLeft / strip.clientWidth); thumbs.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); }); };
    strip.addEventListener('scroll', mark, { passive: true }); mark();
    const sx = $('sxBox') && window.DeshmeSurprise?.mount($('sxBox'), { p, who, tint, art, notes, fam, lead, occ, price: inr(v.price), add: null });
    /* first only the little friend with the bottle; a moment after it comes into view it sprays by itself and the notes and accords follow */
    if (sx) {
      if (D.calm || !('IntersectionObserver' in window)) sx.spray();
      else { const sio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sio.disconnect(); setTimeout(() => sx.spray(), Math.max(2200, 4000 - performance.now())); } }, { threshold: .6 }); sio.observe($('sxBox')); }
    }

    function paint() {
      const ok = v.available, off = D.offPct(v);
      $('price').innerHTML = inr(v.price) + (off ? `<s>${inr(v.compare)}</s><em>${off}% off</em>` : '');
      $('kind').textContent = [p.type || 'Perfume', v.title].filter(Boolean).join(', ');
      $('stock').className = ok ? '' : 'out'; $('stock').textContent = ok ? 'In stock' : 'Sold out';
      const sa = box.querySelector('.sx-add'); if (sa) { sa.textContent = `Add to bag · ${inr(v.price)}`; sa.hidden = !ok; }
      if (!p.soon) {
        bar.querySelector('span').textContent = inr(v.price);
        bar.querySelector('button').textContent = ok ? 'Add to bag' : 'Sold out'; bar.querySelector('button').disabled = !ok;
      }
      if ($('ppCombo')) {
        const six = SIX.map((h) => data.products.find((x) => x.handle === h)).filter(Boolean), worth = six.reduce((t, x) => t + D.mainVariant(x).price, 0);
        const set = combo ? D.mainVariant(combo).price : 2500;
        if (six.length < 4 || worth <= set) $('ppCombo').remove();
        else {
          $('ppCombo').innerHTML = `<span class="pc-box" aria-hidden="true"><span class="pc-lid"></span><span class="pc-base"></span><span class="pc-peek">${SIXART.map((a, i) => `<img src="/deshme/img/bottles/${a}.webp" alt="" style="--i:${i}"${a === 'clear' ? ' class="oud"' : ''}>`).join('')}</span></span>
            <span class="pc-t"><small>Surprise combo</small><b>All 6 in a gift box</b><span><em>${inr(set)}</em><s>${inr(worth)}</s><u>Save ${inr(worth - set)}</u></span></span><span class="pc-go" aria-hidden="true">→</span>`;
          if (combo && D.inStock(combo)) { $('ppCombo').href = combo.url; }
        }
      }
      if (false) {
        const c = D.mainVariant(combo), was = c.compare && c.compare > c.price ? c.compare : 0, save = was ? was - c.price : 0;
        $('bundle').innerHTML = `<div class="pb-top"><span class="pb-kick">Bundle &amp; save</span>${save ? `<b class="pb-save">Save ${inr(save)}</b>` : ''}</div>
          <a class="pb-name" href="${esc(combo.url)}">${esc(combo.title)}</a>
          <div class="pb-cmp"><div><small>This bottle</small><span>${inr(v.price)}</span></div><i>vs</i><div class="pb-best"><small>Bundle</small><span>${inr(c.price)}${was ? `<s>${inr(was)}</s>` : ''}</span></div></div>
          ${combo.soon ? `<a class="pb-add" href="${D.orderLink(combo)}" target="_blank" rel="noopener">Order the bundle on WhatsApp</a>` : `<button type="button" class="pb-add" data-bundle="${c.id}">Add the bundle · ${inr(c.price)}</button>`}`;
      }
      box.querySelectorAll('[data-v]').forEach((b) => { const x = +b.dataset.v === v.id; b.classList.toggle('active', x); b.setAttribute('aria-pressed', x); });
    }
    box.addEventListener('click', (e) => {
      const q = e.target.closest('[data-step]');
      if (q) { qty = Math.max(1, Math.min(10, qty + +q.dataset.step)); $('qty').textContent = qty; box.querySelector('[data-step="-1"]').disabled = qty < 2; return; }
      const s = e.target.closest('[data-v]'), t = e.target.closest('[data-i]');
      if (s) {
        v = p.variants.find((x) => x.id === +s.dataset.v); paint();
        if (v.image && pics.length) { const k = pics.findIndex((im) => im.src === v.image); if (k < 0) strip.firstElementChild.src = v.image; toPic(Math.max(0, k)); }
      }
      if (t) toPic(+t.dataset.i);
      const bb = e.target.closest('[data-bundle]');
      if (bb) { bb.disabled = true; D.add(+bb.dataset.bundle, 1, bb).then((ok) => { bb.disabled = false; if (ok) D.openBag(); }); }
      /* the hidden surprise: the bottle, a little friend and a spray of notes */
      if (e.target.closest('.pp-strip') && !e.target.closest('button,a')) {
        $('sxBox')?.scrollIntoView({ behavior: D.calm ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => sx?.spray(), D.calm ? 0 : 650);
      }
    });
    if (!p.soon) {
      bar.querySelector('button').onclick = (e) => { const b = e.currentTarget; b.disabled = true; D.add(v.id, qty, b).then((ok) => { paint(); if (ok) D.openBag(); }); };
    }

    /* the buy bar is the page's one Add to bag: always there, until the footer comes */
    const head = $('siteHeader'); let wait = false;
    const measure = () => box.style.setProperty('--hh', head.offsetHeight + 'px');
    const move = () => {
      wait = false; if (!photo.isConnected) return;
      const f = document.querySelector('.parfs-footer')?.getBoundingClientRect().top ?? 1e6;
      bar.classList.add('on'); bar.inert = false; void f;          // the Add to bag bar stays at the bottom the whole time
    };
    const soon = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', () => { measure(); soon(); mark(); }); measure(); paint(); setTimeout(soon, D.calm ? 0 : 1300);

    const a = [...box.querySelectorAll('[data-a]')]; box.querySelectorAll('.pp-sheet [data-a]').forEach((e, i) => e.style.setProperty('--k', 4 + i));
    if (D.calm || !('IntersectionObserver' in window)) a.forEach((e) => e.classList.add('in'));
    else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }); a.forEach((e) => io.observe(e)); }
    if (location.hash === '#reviews') $('reviews')?.scrollIntoView();
  }
})();
