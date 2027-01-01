/* Home hero: the six take turns in the arched window, the light takes each one's colour, the offer sits beside.
   Tap a small bottle to hold it; tap the big one to spray it. Prices and links come from Admin > Products. */
(function () {
  'use strict';
  const D = window.Deshme, root = document.getElementById('sh');
  if (!root || !D) return;
  const { esc, inr } = D, calm = D.calm;

  const SIX = [
    { n: [['Blood orange', 'blood0'], ['Cinnamon', 'cinnamon0'], ['Orchid', 'flower0'], ['Vanilla', 'pod0']], h: 'golden-vanilla', img: 'golden', tint: '#E39B2A', name: 'Golden Vanilla', mood: 'Warm and cosy · winter evenings', price: 899 },
    { n: [['Red apple', 'apple0'], ['Orchid', 'flower1'], ['Sandalwood', 'wood0'], ['Vanilla', 'pod1']], h: 'velvet-orchid', img: 'violet', tint: '#8A4FD6', name: 'Velvet Orchid', mood: 'Sweet and floral · date nights', price: 849 },
    { n: [['Red apple', 'apple1'], ['Blood orange', 'blood1'], ['Cinnamon', 'cinnamon1'], ['Star anise', 'anise0'], ['Vanilla', 'pod0']], h: 'ruby-spice', img: 'ruby', tint: '#D8323F', name: 'Ruby Spice', mood: 'Fruity with a little spice · parties', price: 799 },
    { n: [['Rose', 'flower0'], ['Oud', 'wood1'], ['Sandalwood', 'wood0']], h: 'copy-of-desmi-royal-oud', img: 'clear', oud: true, tint: '#8A5A2B', name: 'Royal Oud', mood: 'Rich oud and amber · big days', price: 1499 },
    { n: [['Lime', 'lime0'], ['Green leaves', 'leaf0'], ['Star anise', 'anise1'], ['Sandalwood', 'wood1']], h: 'emerald-woods', img: 'emerald', tint: '#17955A', name: 'Emerald Woods', mood: 'Fresh and green · every day', price: 849 },
    { n: [['Lemon', 'lemon0'], ['Lime', 'lime1'], ['Green leaves', 'leaf1'], ['Sandalwood', 'wood0']], h: 'azure-citrus', img: 'azure', tint: '#2F6FD6', name: 'Azure Citrus', mood: 'Bright and zesty · summer', price: 749 },
  ];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'], SET = 2500, STEP = 3200;
  const glass = root.querySelector('.sh-glass'), label = root.querySelector('.sh-name'), no = root.querySelector('.sh-no'), thumbs = root.querySelector('.sh-thumbs'), cv = root.querySelector('.sh-mist');

  thumbs.innerHTML = SIX.map((b, i) => `<li><button type="button" class="${b.oud ? 'oud' : ''}" style="animation-delay:${1.3 + i * .07}s" data-i="${i}" aria-label="${esc(b.name)}"><img src="/deshme/img/bottles/${b.img}.webp" alt=""><svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21.500" pathLength="1"/></svg></button></li>`).join('');
  const tb = [...thumbs.querySelectorAll('button')];

  /* gold dust */
  const dust = root.querySelector('.sh-dust');
  if (!calm) dust.innerHTML = Array.from({ length: 16 }, () => `<i style="left:${Math.random() * 100}%;top:${30 + Math.random() * 65}%;--z:${2 + Math.random() * 3}px;--d:${7 + Math.random() * 7}s;--w:${-Math.random() * 12}s;--x:${(Math.random() - .5) * 60}px"></i>`).join('');

  /* the notes: they burst out of the spray and float around the window, then drift away for the next bottle */
  const stage = root.querySelector('.sh-stage'), arch = root.querySelector('.sh-arch'), notesBox = root.querySelector('.sh-notes');
  const SLOTS = [[-.2, .16], [1.2, .2], [-.25, .46], [1.25, .5], [-.17, .76], [1.18, .8]];
  function notes(i, delay) {
    notesBox.querySelectorAll('.sh-note:not(.gone)').forEach((d, k) => {
      d.classList.add('gone');
      if (calm) return d.remove();
      d.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${(Math.random() - .5) * 40}px, -60px) scale(.6) rotate(${(Math.random() - .5) * 60}deg)` }], { duration: 600, delay: k * 40, easing: 'ease-in', fill: 'forwards' }).finished.then(() => d.remove());
    });
    const S = stage.getBoundingClientRect(), A = arch.getBoundingClientRect(), ax = A.left - S.left, ay = A.top - S.top;
    const ox = ax + A.width / 2, oy = ay + A.height * .34, list = SIX[i].n;
    const order = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, list.length);
    list.forEach(([name, pic], k) => {
      let [fx, fy] = SLOTS[order[k]]; if (innerWidth >= 960) fx = fx < 0 ? fx * .62 : 1 + (fx - 1) * .62;
      /* never past the screen's edge, label included */
      const y = ay + A.height * fy, x = Math.min(innerWidth - 36 - S.left, Math.max(36 - S.left, ax + A.width * fx));
      const d = document.createElement('span'); d.className = 'sh-note';
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--f', `${3 + Math.random() * 2}s`); d.style.setProperty('--r', `${(Math.random() - .5) * 16}deg`);
      d.innerHTML = `<i><img src="/deshme/img/notes/${pic}.webp" alt=""></i><b>${esc(name)}</b>`;
      notesBox.append(d);
      if (calm) return;
      d.animate([{ transform: `translate(${ox - x}px, ${oy - y}px) scale(.15) rotate(-90deg)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }],
        { duration: 1100, delay: delay + k * 90, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' });
    });
  }

  let cur = -1, timer = 0, hold = false;
  function bottle(i, cls) {
    const b = SIX[i], el = document.createElement('button');
    el.type = 'button'; el.className = `sh-b ${cls}${b.oud ? ' oud' : ''}`; el.setAttribute('aria-label', `Spray ${b.name}`);
    el.innerHTML = `<img src="/deshme/img/bottles/${b.img}.webp" alt=""><span class="ref" aria-hidden="true"><img src="/deshme/img/bottles/${b.img}.webp" alt=""></span>`;
    return el;
  }
  function show(i, first) {
    if (i === cur) return;
    const old = glass.querySelector('.sh-b:not(.out)');
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 650); }
    const b = SIX[i], el = bottle(i, first ? 'first' : 'in');
    glass.insertBefore(el, label);
    root.style.setProperty('--tint', b.tint);
    no.textContent = `No. ${ROMAN[i]}`;
    const p = info[b.h];
    label.innerHTML = `<b>${esc(b.name)}</b><small>${esc(b.mood)}</small>`;
    label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap');
    tb.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', k === i); });
    const ring = tb[i].querySelector('circle'); ring.style.animation = 'none'; void ring.offsetWidth; ring.style.animation = '';
    cur = i;
    if (!first) setTimeout(() => mist(el, .5), 380);
    notes(i, first ? 1900 : 420);
    if (p) el.dataset.url = p.url;
  }
  function next() { clearTimeout(timer); if (hold || calm) return; timer = setTimeout(() => { show((cur + 1) % SIX.length); next(); }, cur < 0 ? 0 : STEP); }

  /* a soft puff from the nozzle */
  function mist(el, power = 1) {
    if (calm || !el.isConnected) return;
    const R = glass.getBoundingClientRect(), r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = R.width * dpr; cv.height = R.height * dpr; cv.style.width = R.width + 'px'; cv.style.height = R.height + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x0 = r.left - R.left + r.width * .62, y0 = r.top - R.top + r.height * .29, ps = [];
    for (let i = 0; i < 80 * power; i++) { const a = -.45 + (Math.random() - .5) * .5, v = 2.5 + Math.random() * 6; ps.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .8, l: 0, m: 55 + Math.random() * 45 }); }
    const tick = () => {
      g.clearRect(0, 0, R.width, R.height);
      for (const q of ps) {
        q.l++; const s = Math.hypot(q.vx, q.vy); q.vx *= s > 2 ? .88 : .95; q.vy = q.vy * (s > 2 ? .88 : .95) - .012; q.x += q.vx; q.y += q.vy;
        const f = Math.max(0, 1 - q.l / q.m);
        if (s > 2) { g.strokeStyle = `rgba(255,255,255,${.75 * f})`; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x - q.vx, q.y - q.vy); g.lineTo(q.x, q.y); g.stroke(); }
        else { q.r = Math.min(q.r + .4, 16); g.fillStyle = `rgba(255,255,255,${.09 * f * f})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill(); }
      }
      if (ps.some((q) => q.l < q.m)) requestAnimationFrame(tick); else g.clearRect(0, 0, R.width, R.height);
    };
    tick();
  }

  thumbs.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; hold = true; root.classList.add('hold'); clearTimeout(timer); show(+t.dataset.i); });
  glass.addEventListener('click', (e) => { const b = e.target.closest('.sh-b'); if (b) mist(b, 1.2); });
  label.addEventListener('click', () => { const u = glass.querySelector('.sh-b:not(.out)')?.dataset.url; if (u) location.href = u; });
  /* let go after a while, so the window keeps turning */
  root.addEventListener('pointerleave', () => { if (hold) { hold = false; root.classList.remove('hold'); next(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else next(); });

  const head = document.getElementById('siteHeader');
  const measure = () => head && root.style.setProperty('--hh', head.offsetHeight + 'px');
  measure(); addEventListener('resize', measure);

  const info = {};
  D.load().then((data) => {
    let worth = 0;
    SIX.forEach((b) => { const p = data.products.find((x) => x.handle === b.h); if (p) { info[b.h] = p; b.price = D.mainVariant(p).price; } worth += b.price; });
    const combo = data.products.find((x) => /\b(combo|bundle|gift ?set|set of 6|set of six|discovery set)\b/i.test([x.title, ...x.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : SET;
    root.querySelector('.sh-price').innerHTML = `<strong>${inr(set)}</strong>${worth > set ? `<s>${inr(worth)}</s><em>Save ${inr(worth - set)}</em>` : ''}`;
    root.querySelector('.sh-each').innerHTML = `That is <b>${inr(Math.round(set / 6))}</b> a perfume, in a gift-ready box.`;
    const go = root.querySelector('.sh-go');
    if (combo && !combo.soon && D.inStock(combo)) {
      go.textContent = `Get all 6 · ${inr(set)}`;
      go.onclick = (e) => { e.preventDefault(); go.disabled = true; D.add(D.mainVariant(combo).id, 1, go).then((ok) => { go.disabled = false; if (ok) D.openBag(); }); };
    } else {
      go.textContent = `Get all 6 · ${inr(set)}`;
      go.href = D.waLink(`Hi d'eshme! I want the set of all 6 perfumes for ${inr(set)}.`); go.target = '_blank'; go.rel = 'noopener';
    }
    root.querySelector('.sh-fine').innerHTML = [data.shipFrom && set >= data.shipFrom ? 'Free shipping' : '', data.cod ? 'Cash on delivery' : '', '7-day returns'].filter(Boolean).map((x) => `<li>${x}</li>`).join('');
    const u = info[SIX[cur]?.h]?.url; const el = glass.querySelector('.sh-b:not(.out)'); if (u && el) el.dataset.url = u;
  });

  show(0, true);
  if (!calm) timer = setTimeout(() => { if (!hold) { show(1); next(); } }, 1400 + STEP);
})();
