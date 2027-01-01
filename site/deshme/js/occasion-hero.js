/* Home hero: a week of moments, one perfume each (the idea: people don't buy notes, they ask "is it right for me?").
   Each moment takes the screen in turn; tap a day to hold it; add that one or take all six. Prices come from Admin. */
(function () {
  'use strict';
  const D = window.Deshme, root = document.getElementById('oh');
  if (!root || !D) return;
  const { esc, inr } = D, calm = D.calm;

  /* line signs, drawn big behind the bottle and small on the day buttons (24 × 24) */
  const SIGN = {
    case: '<path pathLength="1" d="M3.5 8.500h17v11h-17z"/><path pathLength="1" d="M9 8.500V6.300a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.200"/><path pathLength="1" d="M3.500 13.500h17"/>',
    sun: '<circle pathLength="1" cx="12" cy="12" r="4"/><path pathLength="1" d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
    heart: '<path pathLength="1" d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z"/>',
    moon: '<path pathLength="1" d="M19 14.500A7.500 7.500 0 1 1 9.500 5a6 6 0 0 0 9.500 9.500z"/><path pathLength="1" d="M17 4.500v3M15.500 6h3"/>',
    cup: '<path pathLength="1" d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path pathLength="1" d="M16 11h1.500a2.500 2.500 0 0 1 0 5H15"/><path pathLength="1" d="M8.500 3.500c-1 1.200 1 2 0 3.500M12 3.500c-1 1.200 1 2 0 3.500"/>',
    glass: '<path pathLength="1" d="M7.500 3h9l-.600 5.500a3.900 3.900 0 0 1-7.800 0z"/><path pathLength="1" d="M12 12.400V20M8.500 20.500h7"/>',
    rings: '<circle pathLength="1" cx="9" cy="14.500" r="5"/><circle pathLength="1" cx="15" cy="14.500" r="5"/><path pathLength="1" d="M7.500 6.500 9 4.500l1.500 2L9 8z"/>',
  };
  /* the little things that float up */
  const FX = {
    heart: 'M12 21s-8-4.900-8-11A4.600 4.600 0 0 1 12 7.300 4.600 4.600 0 0 1 20 10c0 6.100-8 11-8 11z',
    star: 'M12 2l2.400 7.400H22l-6.200 4.500 2.400 7.400L12 16.800l-6.200 4.500 2.400-7.400L2 9.400h7.600z',
    spark: 'M12 1c.8 6.200 4.800 10.200 11 11-6.200.8-10.200 4.800-11 11-.8-6.200-4.800-10.200-11-11 6.200-.8 10.200-4.800 11-11z',
    dot: 'M12 4a8 8 0 1 0 .01 0z',
    leaf: 'M4 20C4 10 10 4 20 4c0 10-6 16-16 16z',
  };
  const WEEK = [
    { day: 'MON', what: 'Meeting', sign: 'case', fx: ['leaf', 'dot'], q: 'Monday <em>meeting?</em>', h: 'emerald-woods', img: 'emerald', name: 'Emerald Woods', why: 'Fresh, clean and sure of itself.', c: ['#62C894', '#0A3A25'], price: 849 },
    { day: 'TUE', what: 'Every day', sign: 'sun', fx: ['spark', 'dot'], q: 'Just a <em>Tuesday?</em>', h: 'azure-citrus', img: 'azure', name: 'Azure Citrus', why: 'Bright and zesty, for any day at all.', c: ['#74B6F4', '#0B285A'], price: 749 },
    { day: 'WED', what: 'Dinner out', sign: 'glass', fx: ['spark', 'dot', 'dot'], q: 'Dinner <em>out?</em>', h: 'desmi-midnight-noir', img: 'clear', noir: true, name: 'Midnight Noir', why: 'Dark and smooth, for evenings that run long.', c: ['#7D8AA8', '#0A0E1A'], price: 1499 },
    { day: 'FRI', what: 'First date', sign: 'heart', fx: ['heart', 'heart', 'dot'], q: 'First <em>date?</em>', h: 'velvet-orchid', img: 'violet', name: 'Velvet Orchid', why: 'Soft and sweet, made for up close.', c: ['#B886EE', '#2C1152'], price: 849 },
    { day: 'SAT', what: 'Night out', sign: 'moon', fx: ['star', 'spark', 'dot'], q: 'Saturday <em>night?</em>', h: 'ruby-spice', img: 'ruby', name: 'Ruby Spice', why: 'Fruity with a little fire, made for late.', c: ['#F2646E', '#4E0A13'], price: 799 },
    { day: 'SUN', what: 'Slow day', sign: 'cup', fx: ['dot', 'dot', 'spark'], q: 'Slow <em>Sunday?</em>', h: 'golden-vanilla', img: 'golden', name: 'Golden Vanilla', why: 'Warm and cosy, like a hug.', c: ['#F4BE5E', '#6E3B0C'], price: 899 },
    { day: 'BIG DAY', what: 'Wedding', sign: 'rings', fx: ['spark', 'star', 'dot'], q: 'Wedding <em>guest?</em>', h: 'copy-of-desmi-royal-oud', img: 'clear', oud: true, name: 'Royal Oud', why: 'Rich and deep. Everyone will ask.', c: ['#C99258', '#241207'], price: 1499 },
  ];
  window.deshmeWeek = WEEK;
  const SET = 2500, STEP = 4600;
  const week = root.querySelector('.oh-week'), stage = root.querySelector('.oh-stage'), fx = root.querySelector('.oh-fx'), say = root.querySelector('.oh-say'), cv = root.querySelector('.oh-mist');
  root.style.setProperty('--t', STEP + 'ms');
  week.innerHTML = WEEK.map((w, i) => `<li><button type="button" data-i="${i}" style="animation-delay:${.9 + i * .07}s"><svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[w.sign]}</svg><small>${w.day}</small><span>${w.what}</span></button></li>`).join('');
  root.querySelector('.oh-minis').innerHTML = WEEK.map((w) => `<img src="/deshme/img/bottles/${w.img}.webp" alt=""${w.oud ? ' class="oud"' : w.noir ? ' class="noir"' : ''}>`).join('');
  const days = [...week.querySelectorAll('button')];
  const prod = {};
  let cur = -1, timer = 0, hold = false;

  function floaters(w) {
    fx.innerHTML = '';
    if (calm) return;
    const n = innerWidth < 960 ? 18 : 26;
    for (let k = 0; k < n; k++) {
      const shape = w.fx[k % w.fx.length], s = shape === 'dot' ? 4 + Math.random() * 6 : 10 + Math.random() * 16;
      fx.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 24 24" style="left:${4 + Math.random() * 92}%;--s:${s}px;--d:${5 + Math.random() * 5}s;--w:${(k < n / 2 ? k * .12 : -Math.random() * 6).toFixed(2)}s;--x:${Math.round((Math.random() - .5) * 90)}px;--h:${Math.round(stage.clientHeight * (.7 + Math.random() * .4))}px;--r:${Math.round((Math.random() - .5) * 120)}deg;--o:${shape === 'dot' ? .55 : .9}"><path d="${FX[shape]}"/></svg>`);
    }
  }
  function show(i) {
    if (i === cur) return;
    const w = WEEK[i];
    stage.querySelectorAll('.oh-b:not(.out), .oh-sign:not(.out)').forEach((el) => { el.classList.add('out'); setTimeout(() => el.remove(), 600); });
    stage.insertAdjacentHTML('afterbegin', `<svg class="oh-sign" viewBox="0 0 24 24" aria-hidden="true">${SIGN[w.sign]}</svg>`);
    const b = document.createElement('button');
    b.type = 'button'; b.className = `oh-b in${w.oud ? ' oud' : ''}${w.noir ? ' noir' : ''}`; b.setAttribute('aria-label', `Spray ${w.name}`);
    b.innerHTML = `<img src="/deshme/img/bottles/${w.img}.webp" alt="${esc(w.name)}">`;
    stage.insertBefore(b, cv);
    root.style.setProperty('--c1', w.c[0]); root.style.setProperty('--c2', w.c[1]);
    days.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-pressed', k === i); });
    cur = i; paintSay(); floaters(w);
    root.dataset.i = i; document.dispatchEvent(new CustomEvent('deshme:moment', { detail: w }));
    setTimeout(() => mist(b), 1000);
  }
  function paintSay() {
    const w = WEEK[cur], p = prod[w.h], price = p ? D.mainVariant(p).price : w.price, url = p ? p.url : '/collections/all';
    const canAdd = p && !p.soon && D.inStock(p);
    say.innerHTML = `<h2>${w.q}</h2><p>Wear <b>${esc(w.name)}</b>. ${esc(w.why)}</p><div class="oh-act">${canAdd ? `<button type="button" class="oh-add">Add to bag · ${inr(price)}</button>` : `<a class="oh-add" href="${esc(url)}">Shop · ${inr(price)}</a>`}<a class="oh-view" href="${esc(url)}">View</a></div>`;
    say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
    const add = say.querySelector('button.oh-add');
    if (add) add.onclick = () => { add.disabled = true; D.add(D.mainVariant(p).id, 1, add).then((ok) => { add.disabled = false; if (ok) D.openBag(); }); };
  }
  function next() { clearTimeout(timer); if (hold || calm) return; timer = setTimeout(() => { if (!root.classList.contains('away')) show((cur + 1) % WEEK.length); next(); }, STEP); }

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

  week.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    hold = true; root.classList.add('hold'); clearTimeout(timer); show(+t.dataset.i);
    clearTimeout(root._let); root._let = setTimeout(() => { hold = false; root.classList.remove('hold'); next(); }, 10000);
  });
  stage.addEventListener('click', (e) => { const b = e.target.closest('.oh-b'); if (b) mist(b, 1.2); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else next(); });
  const head = document.getElementById('siteHeader');
  const measure = () => head && root.style.setProperty('--hh', head.offsetHeight + 'px');
  measure(); addEventListener('resize', measure);

  D.load().then((data) => {
    let worth = 0;
    WEEK.forEach((w) => { const p = data.products.find((x) => x.handle === w.h); if (p) prod[w.h] = p; worth += p ? D.mainVariant(p).price : w.price; });
    const combo = data.products.find((x) => /\b(combo|bundle|gift ?set|set of 6|set of six|discovery set)\b/i.test([x.title, ...x.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : SET, link = root.querySelector('.oh-set');
    root.querySelector('.oh-set-t').innerHTML = `<b>All seven, one for every day</b>${inr(set)}${worth > set ? ` <s>${inr(worth)}</s> · save ${inr(worth - set)}` : ''}`;
    link.href = '#obSet';
    link.onclick = (e) => { const t = document.getElementById('obSet'); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); };
    if (cur >= 0) paintSay();
  });

  show(0);
  next();
})();
