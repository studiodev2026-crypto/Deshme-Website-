/* Gift box hero. The box opens, the six bottles rise out of it into a row, then the set's price comes in.
   Tap a bottle: it lifts, sprays, and tells its mood and notes. Prices and notes come from Admin > Products. */
(function () {
  'use strict';
  const D = window.Deshme, root = document.getElementById('gx');
  if (!root || !D) return;
  const { esc, inr } = D, calm = D.calm;

  /* the six, in the order they stand; mood lines are the shop's own words */
  const SIX = [
    { h: 'velvet-orchid', img: 'violet', name: 'Velvet Orchid', mood: 'Sweet and floral, for date nights', price: 849 },
    { h: 'golden-vanilla', img: 'golden', name: 'Golden Vanilla', mood: 'Warm and cosy, for winter evenings', price: 899 },
    { h: 'ruby-spice', img: 'ruby', name: 'Ruby Spice', mood: 'Fruity with a little spice, for parties', price: 799 },
    { h: 'copy-of-desmi-royal-oud', img: 'clear', oud: true, name: 'Royal Oud', mood: 'Rich oud and amber, for big days', price: 1499 },
    { h: 'emerald-woods', img: 'emerald', name: 'Emerald Woods', mood: 'Fresh and green, for every day', price: 849 },
    { h: 'azure-citrus', img: 'azure', name: 'Azure Citrus', mood: 'Bright and zesty, for summer', price: 749 },
  ];
  const SET = 2500;

  const scene = root.querySelector('.gx-scene'), wrap = root.querySelector('.gx-bottles'), tip = root.querySelector('.gx-tip'), cv = root.querySelector('.gx-mist');
  wrap.innerHTML = SIX.map((b, i) => `<button type="button" class="gx-b${b.oud ? ' oud' : ''}" data-i="${i}" aria-label="${esc(b.name)}"><img src="/deshme/img/bottles/${b.img}.webp" alt="" draggable="false"></button>`).join('');
  const els = [...wrap.children];

  /* where each bottle starts (inside the box) and ends (standing on its rim, a soft arc) */
  function spots() {
    const W = scene.clientWidth, H = scene.clientHeight, gap = W * .148;
    return els.map((_, i) => {
      const k = i - 2.5, arc = Math.cos((k / 2.5) * 1.1) * H * .035;
      return { a: `translate(calc(-50% + ${k * W * .085}px), ${H * .12}px) scale(.8)`, b: `translate(calc(-50% + ${k * gap}px), ${-(H * .22 + arc)}px) rotate(${k * 2.2}deg)` };
    });
  }

  let shown = false;
  function play() {
    root.classList.remove('done', 'open'); void root.offsetWidth; shown = false; hideTip();
    const sp = spots();
    els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    if (calm) { els.forEach((el, i) => { el.style.transform = sp[i].b; el.style.opacity = 1; }); root.classList.add('open', 'done', 'calm'); shown = true; return; }
    const lid = root.querySelector('.gx-lid'); lid.style.animation = 'none'; void lid.offsetWidth; lid.style.animation = '';
    root.classList.add('open');
    els.forEach((el, i) => {
      el.animate([
        { transform: sp[i].a, opacity: 0 },
        { transform: sp[i].a, opacity: 1, offset: .08 },
        { transform: sp[i].a.replace(/, [-\d.]+px\)/, `, ${-scene.clientHeight * .02}px)`), offset: .45 },
        { transform: sp[i].b, opacity: 1 },
      ], { duration: 1500, delay: 1350 + Math.abs(i - 2.5) * 140, easing: 'cubic-bezier(.25,.9,.3,1.12)', fill: 'both' })
        .finished.then(() => { if (i === 0) settle(); }).catch(() => {});
    });
  }
  function settle() {
    root.classList.add('done'); shown = true; els.forEach((el) => { el.style.opacity = 1; });
    const sp = spots();
    els.forEach((el, i) => el.animate([{ transform: sp[i].b }, { transform: sp[i].b.replace(/px\) rotate/, `px) translateY(-6px) rotate`) }],
      { duration: 2600 + i * 180, delay: i * 120, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out', fill: 'forwards' }));
  }

  /* tapping a bottle: it glows, sprays a little mist, and the card shows */
  const info = {};
  function hideTip() { tip.classList.remove('on'); els.forEach((e) => e.classList.remove('on')); }
  function pick(i) {
    if (!shown) return;
    const b = SIX[i], p = info[b.h], el = els[i];
    els.forEach((e) => e.classList.toggle('on', e === el));
    const d = p?.details || {}, notes = [d.top_notes, d.heart_notes, d.base_notes].flat().filter(Boolean).slice(0, 5);
    tip.innerHTML = `<b>${esc(p?.title?.replace(/^DESMI\s+/i, '') || b.name)}</b><i>${esc(b.mood)}</i>${notes.length ? `<span>${notes.map(esc).join(' · ')}</span>` : ''}${p ? `<a href="${esc(p.url)}">See this perfume →</a>` : ''}`;
    tip.classList.add('on');
    mist(el);
  }
  function mist(el) {
    if (calm) return;
    const R = scene.getBoundingClientRect(), r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = R.width * dpr; cv.height = R.height * dpr; cv.style.width = R.width + 'px'; cv.style.height = R.height + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x0 = r.left - R.left + r.width * .62, y0 = r.top - R.top + r.height * .29, ps = [];
    for (let i = 0; i < 90; i++) { const a = -.5 + (Math.random() - .5) * .5, v = 3 + Math.random() * 7; ps.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .8, l: 0, m: 60 + Math.random() * 50 }); }
    const tick = () => {
      g.clearRect(0, 0, R.width, R.height);
      for (const q of ps) {
        q.l++; const s = Math.hypot(q.vx, q.vy); q.vx *= s > 2 ? .88 : .95; q.vy = q.vy * (s > 2 ? .88 : .95) - .01; q.x += q.vx; q.y += q.vy;
        const f = Math.max(0, 1 - q.l / q.m);
        if (s > 2) { g.strokeStyle = `rgba(255,255,255,${.5 * f})`; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x - q.vx, q.y - q.vy); g.lineTo(q.x, q.y); g.stroke(); }
        else { q.r = Math.min(q.r + .4, 18); g.fillStyle = `rgba(255,236,210,${.05 * f * f})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill(); }
      }
      if (ps.some((q) => q.l < q.m)) requestAnimationFrame(tick); else g.clearRect(0, 0, R.width, R.height);
    };
    tick();
  }
  wrap.addEventListener('click', (e) => { const b = e.target.closest('.gx-b'); if (b) pick(+b.dataset.i); });
  root.addEventListener('click', (e) => { if (!e.target.closest('.gx-b,.gx-tip')) hideTip(); });
  root.querySelector('.gx-replay').onclick = (e) => { e.stopPropagation(); play(); };
  addEventListener('resize', () => { if (shown) { els.forEach((el) => el.getAnimations().forEach((a) => a.cancel())); settle(); } });

  /* the header's height, so the hero fills the first screen */
  const head = document.getElementById('siteHeader');
  const measure = () => head && root.style.setProperty('--hh', head.offsetHeight + 'px');
  measure(); addEventListener('resize', measure);

  /* real prices and notes; the set's price is the combo product in Admin when there is one */
  D.load().then((data) => {
    let worth = 0;
    SIX.forEach((b) => { const p = data.products.find((x) => x.handle === b.h); if (p) { info[b.h] = p; b.price = D.mainVariant(p).price; } worth += b.price; });
    const combo = data.products.find((x) => /\b(combo|bundle|gift ?set|set of 6|discovery set)\b/i.test([x.title, ...x.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : SET;
    root.querySelector('.gx-price').innerHTML = `<strong>${inr(set)}</strong>${worth > set ? `<s>${inr(worth)}</s><em>Save ${inr(worth - set)}</em>` : ''}`;
    const go = root.querySelector('.gx-go');
    if (combo && !combo.soon && D.inStock(combo)) {
      go.textContent = `Add all 6 · ${inr(set)}`;
      go.onclick = (e) => { e.preventDefault(); go.disabled = true; D.add(D.mainVariant(combo).id, 1, go).then((ok) => { go.disabled = false; if (ok) D.openBag(); }); };
    } else {
      go.textContent = `Get all 6 · ${inr(set)}`;
      go.href = D.waLink(`Hi d'eshme! I want the set of all 6 perfumes for ${inr(set)}.`); go.target = '_blank'; go.rel = 'noopener';
    }
    const f = root.querySelector('.gx-fine');
    f.innerHTML = ['6 × 20 ml', data.shipFrom && set >= data.shipFrom ? 'Free shipping' : '', data.cod ? 'Cash on delivery' : '', '7-day returns'].filter(Boolean).map((x) => `<li>${x}</li>`).join('');
  });

  /* start when the bottles have loaded, so nothing pops in half-drawn */
  Promise.all(els.map((b) => { const im = b.firstChild; return im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }); })).then(() => requestAnimationFrame(play));
})();
