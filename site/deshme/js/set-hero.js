/* Home hero, campaign style: each of the six takes the whole screen in turn — its colour, its bottle in a pool of light,
   its ingredients hanging around it at different depths. The offer for all six stays on glass. Tap a bar to hold one,
   tap the bottle to spray it, tap the name to open it. Prices and links come from Admin > Products. */
(function () {
  'use strict';
  const D = window.Deshme, root = document.getElementById('sh');
  if (!root || !D) return;
  const { esc, inr } = D, calm = D.calm;

  const SIX = [
    { h: 'golden-vanilla', img: 'golden', c: ['#F4BE5E', '#6E3B0C'], word: 'Vanilla', name: 'Golden Vanilla', mood: 'Warm and cosy', n: [['Vanilla', 'pod0'], ['Blood orange', 'blood0'], ['Cinnamon', 'cinnamon0'], ['Orchid', 'flower0']], price: 899 },
    { h: 'velvet-orchid', img: 'violet', c: ['#B886EE', '#2C1152'], word: 'Orchid', name: 'Velvet Orchid', mood: 'Sweet and floral', n: [['Orchid', 'flower1'], ['Red apple', 'apple0'], ['Vanilla', 'pod1'], ['Sandalwood', 'wood0']], price: 849 },
    { h: 'ruby-spice', img: 'ruby', c: ['#F2646E', '#560B15'], word: 'Ruby', name: 'Ruby Spice', mood: 'Fruity with a little spice', n: [['Red apple', 'apple1'], ['Cinnamon', 'cinnamon1'], ['Blood orange', 'blood1'], ['Star anise', 'anise0'], ['Vanilla', 'pod0']], price: 799 },
    { h: 'copy-of-desmi-royal-oud', img: 'clear', oud: true, c: ['#CF9A5E', '#2A1509'], word: 'Oud', name: 'Royal Oud', mood: 'Rich, deep and royal', n: [['Oud', 'wood1'], ['Rose', 'flower0'], ['Sandalwood', 'wood0']], price: 1499 },
    { h: 'emerald-woods', img: 'emerald', c: ['#62C894', '#0A3A25'], word: 'Emerald', name: 'Emerald Woods', mood: 'Fresh and green', n: [['Green leaves', 'leaf0'], ['Lime', 'lime0'], ['Sandalwood', 'wood1'], ['Star anise', 'anise1']], price: 849 },
    { h: 'azure-citrus', img: 'azure', c: ['#74B6F4', '#0B285A'], word: 'Azure', name: 'Azure Citrus', mood: 'Bright and zesty', n: [['Lemon', 'lemon0'], ['Lime', 'lime1'], ['Green leaves', 'leaf1'], ['Lemon', 'lemon1']], price: 749 },
  ];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'], SET = 2500, STEP = 4200;
  /* where the ingredients hang: x, y (share of the stage), size (share of its width), blur, layer, how much it follows the finger */
  const SLOTS = [[.15, .2, .3, 1.800, 1, .35], [.87, .68, .32, 2, 1, .35], [.85, .2, .22, 0, 2, .8], [.13, .66, .22, 0, 2, .8], [.8, .9, .15, 0, 4, 1.6], [.25, .44, .13, 0, 4, 1.6]];
  const stage = root.querySelector('.sh-stage'), info = root.querySelector('.sh-info'), word = root.querySelector('.sh-word'), seg = root.querySelector('.sh-seg'), cv = root.querySelector('.sh-mist');

  seg.innerHTML = SIX.map((b, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(b.name)}"></button></li>`).join('');
  root.style.setProperty('--t', STEP + 'ms');
  const bars = [...seg.querySelectorAll('button')];
  const prod = {};
  let cur = -1, timer = 0, hold = false;

  function ingredients(i, delay) {
    stage.querySelectorAll('.sh-ing:not(.gone)').forEach((el) => {
      el.classList.add('gone');
      if (calm) return el.remove();
      const big = +el.style.zIndex > 2;
      el.animate([{ opacity: 1 }, { opacity: 0, transform: big ? 'scale(1.5)' : 'scale(.7)', filter: 'blur(8px)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished.then(() => el.remove());
    });
    const W = stage.clientWidth, H = stage.clientHeight, list = SIX[i].n;
    SLOTS.forEach(([x, y, w, bl, z, d], k) => {
      const [name, pic] = list[k % list.length], px = Math.min(W * w, H * w * 1.1);
      const el = document.createElement('div'); el.className = 'sh-ing'; el.style.zIndex = z;
      el.style.cssText += `--x:${x * 100}%;--y:${y * 100}%;--w:${px}px;--bl:${bl}px;--d:${d};--r:${Math.round((Math.random() - .5) * 50)}deg;--f:${5 + Math.random() * 3}s;--fd:${-Math.random() * 4}s`;
      el.innerHTML = `<span><img src="/deshme/img/notes/${pic}.webp" alt="${esc(name)}"></span>`;
      stage.append(el);
      if (calm) return;
      const fx = (x - .5) * 120, fy = (y - .5) * 120;
      el.animate([{ opacity: 0, transform: `translate(${-fx}px, ${-fy}px) scale(.4)`, filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 1300, delay: delay + k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }

  function show(i, first) {
    if (i === cur) return;
    const b = SIX[i];
    const old = stage.querySelector('.sh-b:not(.out)');
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 650); }
    const el = document.createElement('button');
    el.type = 'button'; el.className = `sh-b ${first ? 'first' : 'in'}${b.oud ? ' oud' : ''}`; el.setAttribute('aria-label', `Spray ${b.name}`);
    el.innerHTML = `<img src="/deshme/img/bottles/${b.img}.webp" alt="${esc(b.name)}">`;
    stage.insertBefore(el, cv);
    root.style.setProperty('--c1', b.c[0]); root.style.setProperty('--c2', b.c[1]);
    word.textContent = b.word; word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
    info.innerHTML = `<small>No. ${ROMAN[i]} of six</small><b>${esc(b.name)}</b><span>${esc([...new Set(b.n.map((x) => x[0]))].slice(0, 4).join(' · '))}</span>`;
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
    bars.forEach((t, k) => { t.className = k === i ? 'on' : k < i ? 'done' : ''; t.setAttribute('aria-pressed', k === i); });
    cur = i;
    ingredients(i, first ? 900 : 250);
    if (!first) setTimeout(() => mist(el), 900);
  }
  function next() { clearTimeout(timer); if (hold || calm) return; timer = setTimeout(() => { show((cur + 1) % SIX.length); next(); }, STEP); }

  /* a soft puff from the nozzle */
  function mist(el, power = .7) {
    if (calm || !el.isConnected) return;
    const R = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = R.width * dpr; cv.height = R.height * dpr; cv.style.width = R.width + 'px'; cv.style.height = R.height + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x0 = r.left - R.left + r.width * .62, y0 = r.top - R.top + r.height * .29, ps = [];
    for (let i = 0; i < 110 * power; i++) { const a = -.4 + (Math.random() - .5) * .5, v = 3 + Math.random() * 7; ps.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .8, l: 0, m: 60 + Math.random() * 50 }); }
    const tick = () => {
      g.clearRect(0, 0, R.width, R.height);
      for (const q of ps) {
        q.l++; const s = Math.hypot(q.vx, q.vy), k = s > 2 ? .88 : .955; q.vx *= k; q.vy = q.vy * k - .014; q.x += q.vx; q.y += q.vy;
        const f = Math.max(0, 1 - q.l / q.m);
        if (s > 2) { g.strokeStyle = `rgba(255,255,255,${.8 * f})`; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x - q.vx, q.y - q.vy); g.lineTo(q.x, q.y); g.stroke(); }
        else { q.r = Math.min(q.r + .45, 18); g.fillStyle = `rgba(255,255,255,${.1 * f * f})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill(); }
      }
      if (ps.some((q) => q.l < q.m)) requestAnimationFrame(tick); else g.clearRect(0, 0, R.width, R.height);
    };
    tick();
  }

  /* the ingredients lean with the finger or mouse */
  if (!calm) root.addEventListener('pointermove', (e) => {
    const R = root.getBoundingClientRect();
    stage.style.setProperty('--px', ((e.clientX - R.left) / R.width - .5) * -18 + 'px');
    stage.style.setProperty('--py', ((e.clientY - R.top) / R.height - .5) * -14 + 'px');
  });
  seg.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; hold = true; root.classList.add('hold'); clearTimeout(timer); show(+t.dataset.i); clearTimeout(root._let); root._let = setTimeout(() => { hold = false; root.classList.remove('hold'); next(); }, 9000); });
  stage.addEventListener('click', (e) => { const b = e.target.closest('.sh-b'); if (b) mist(b, 1.2); });
  info.addEventListener('click', () => { const p = prod[SIX[cur].h]; if (p) location.href = p.url; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else next(); });

  const head = document.getElementById('siteHeader');
  const measure = () => head && root.style.setProperty('--hh', head.offsetHeight + 'px');
  measure(); addEventListener('resize', measure);

  D.load().then((data) => {
    let worth = 0;
    SIX.forEach((b) => { const p = data.products.find((x) => x.handle === b.h); if (p) { prod[b.h] = p; b.price = D.mainVariant(p).price; } worth += b.price; });
    const combo = data.products.find((x) => /\b(combo|bundle|gift ?set|set of 6|set of six|discovery set)\b/i.test([x.title, ...x.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : SET;
    root.querySelector('.sh-price').innerHTML = `<strong>${inr(set)}</strong>${worth > set ? `<s>${inr(worth)}</s>` : ''}`;
    root.querySelector('.sh-each').innerHTML = worth > set ? `You save <b>${inr(worth - set)}</b> · ${inr(Math.round(set / 6))} a perfume` : `${inr(Math.round(set / 6))} a perfume`;
    const go = root.querySelector('.sh-go');
    go.textContent = 'Get all 6';
    if (combo && !combo.soon && D.inStock(combo)) {
      go.onclick = (e) => { e.preventDefault(); go.disabled = true; D.add(D.mainVariant(combo).id, 1, go).then((ok) => { go.disabled = false; if (ok) D.openBag(); }); };
    } else {
      go.href = D.waLink(`Hi d'eshme! I want the set of all 6 perfumes for ${inr(set)}.`); go.target = '_blank'; go.rel = 'noopener';
    }
    root.querySelector('.sh-fine').innerHTML = [data.shipFrom && set >= data.shipFrom ? 'Free shipping' : '', data.cod ? 'Cash on delivery' : '', '7-day returns'].filter(Boolean).map((x) => `<li>${x}</li>`).join('') + '<li class="one"><a href="/collections/all">Pick one →</a></li>';
  });

  show(0, true);
  if (!calm) timer = setTimeout(() => { if (!hold) { show(1); next(); } }, 1200 + STEP);
})();
