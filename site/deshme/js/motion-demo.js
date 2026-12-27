/* Motion demo page only: golden smoke, spray mist, note heap and gold ribbons, drawn on canvas (no library, no video file). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (t) => (t = cl(t), t * t * (3 - 2 * t)), rg = (x, a, b) => cl((x - a) / (b - a));
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- perfumes ---------- */
  const P = [
    ['golden', 'Golden Vanilla', '#4b2a10', '#8d5a22'], ['ruby', 'Ruby Spice', '#3c0a0e', '#7d1f22'],
    ['azure', 'Azure Citrus', '#0b2247', '#2a5590'], ['emerald', 'Emerald Woods', '#07301f', '#1f6a48'], ['violet', 'Velvet Orchid', '#25103f', '#573184']];
  $('#rail').innerHTML = P.map(([k, n, a, b]) => `<article class="card" style="--a:${a};--b:${b}"><div><img src="img/bottles/${k}.webp" alt="${n} bottle"></div><h3>${n}</h3><span>Extrait de parfum</span></article>`).join('');
  $('#shelf').innerHTML = P.map(([k, n]) => `<article class="item"><img src="img/bottles/${k}.webp" alt=""><h3>${n}</h3><p>Extrait de parfum</p></article>`).join('');
  $('#dots').innerHTML = P.map(() => '<i></i>').join('');

  const rail = $('#rail'), cards = $$('.card'), dots = $$('#dots i');
  let cur = 0;
  const mark = (i) => { cur = i; cards.forEach((c, j) => c.classList.toggle('on', j === i)); dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
  const go = (i) => { i = (i + P.length) % P.length; const c = cards[i]; rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); mark(i); };
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
  rail.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); } };
  let settle; rail.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(() => {
    // the ends cannot reach the middle on a wide screen, so keep the chosen card while it is in view
    const r = rail.getBoundingClientRect(), m = r.left + r.width / 2, d = cards.map((c) => { const q = c.getBoundingClientRect(); return Math.abs(q.left + q.width / 2 - m); });
    const q = cards[cur].getBoundingClientRect(); if (q.left < r.left - 4 || q.right > r.right + 4) mark(d.indexOf(Math.min(...d))); }, 120); }, { passive: true });
  mark(0);

  /* ---------- canvas helpers ---------- */
  function layer(c) {
    const g = c.getContext('2d'), L = { c, g, w: 0, h: 0 };
    L.fit = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = c.clientWidth, h = c.clientHeight; if (L.w !== w || L.h !== h || L.d !== d) { L.w = w; L.h = h; L.d = d; c.width = w * d; c.height = h * d; } g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); };
    return L;
  }
  function dot(size, stops) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, s]) => r.addColorStop(p, s)); g.fillStyle = r; g.fillRect(0, 0, size, size); return c; }
  const SPARK = dot(48, [[0, 'rgba(255,248,220,1)'], [.18, 'rgba(255,214,130,.85)'], [.5, 'rgba(235,150,50,.2)'], [1, 'rgba(235,150,50,0)']]);
  // three lumpy cloud pictures for the mist
  const PUFF = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
    for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), d = rnd(0, 52), r = rnd(9, 26), x = 80 + Math.cos(a) * d, y = 80 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(246,226,194,.2)'); q.addColorStop(1, 'rgba(244,222,186,0)'); g.fillStyle = q; g.fillRect(0, 0, 160, 160); } return c; });

  /* A silk band: many hair-thin gold lines across a curve that twists.  pts = 4 bezier points, wid = half width, from..to = part drawn */
  function silk(g, pts, wid, to, t, o) {
    if (to <= .002) return;
    const n = o.lines, S = 46, line = [];
    for (let i = 0; i <= S; i++) {
      const u = i / S * to, v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
      const x = b.reduce((s, k, j) => s + k * pts[j][0], 0), y = b.reduce((s, k, j) => s + k * pts[j][1], 0);
      const d = [3 * v * v, 6 * v * u, 3 * u * u], dx = d.reduce((s, k, j) => s + k * (pts[j + 1][0] - pts[j][0]), 0), dy = d.reduce((s, k, j) => s + k * (pts[j + 1][1] - pts[j][1]), 0), m = Math.hypot(dx, dy) || 1;
      line.push([x, y, -dy / m, dx / m, Math.sin(u * o.turn + o.ph + t * o.sp), Math.sin(u * 9 + t * 1.3 + o.ph) * wid * o.wave, Math.min(1, (to - u) * 4 + (to >= 1 && !o.tip ? 1 : 0)) ** .7 * (o.tail ? Math.min(1, u * 4) : 1)]);
    }
    g.lineWidth = o.lw || 1.3;
    for (let k = 0; k < n; k++) {
      const q = k / (n - 1) * 2 - 1, glow = .5 + .5 * Math.sin(q * 5 + o.ph + t * .7);
      g.strokeStyle = `rgba(${o.rgb || [222 + glow * 33 | 0, 142 + glow * 70 | 0, 38 + glow * 90 | 0]},${(o.a * (.22 + glow * .6) * (Math.abs(q) > .97 ? 2 : 1)).toFixed(3)})`;
      g.beginPath();
      line.forEach(([x, y, nx, ny, tw, wv, tip], i) => { const r = q * wid * tw * tip + wv + Math.sin(i * .16 + q * 3 + t) * wid * .07 * o.rough; i ? g.lineTo(x + nx * r, y + ny * r) : g.moveTo(x + nx * r, y + ny * r); });
      g.stroke();
    }
  }

  /* ---------- the three canvas scenes ---------- */
  const box = (s) => { const b = $('[data-b]', s.el), h = b.offsetHeight; return { b, h, cx: b.offsetLeft + b.offsetWidth / 2, cy: b.offsetTop + h / 2, u: h / 861 }; };
  const small = () => innerWidth <= 800;

  const RUN = {
    hero(s, dt) {
      const t = s.t, { b, h, cx, cy, u } = box(s), W = s.F.w, H = s.F.h, lift = ss(rg(t, 1.1, 2.4)), breathe = Math.sin(t * .9);
      $('.open', b).style.transform = `translateY(${-6 * lift + breathe * 3}px)`;
      $('.cap', b).style.transform = `translate(${26 * u * lift}px,${(-78 * lift) * u - 6 * lift + breathe * 6}px) rotate(${9 * lift}deg)`;
      const g = s.B.g; g.globalCompositeOperation = 'lighter';
      const k = ss(rg(t, 0, 2.2)), n = small() ? 44 : 80;
      silk(g, [[W * 1.04, -H * .05], [cx + h * .75, H * .3], [cx - h * .1, cy - h * .5], [cx - h * .52, cy + h * .52]], h * .2, k, t * .5, { lines: n, turn: 5, ph: .5, sp: .5, wave: .16, a: .17, lw: 2.6, tip: 1, rough: 2.4 });
      silk(g, [[W * 1.02, H * .98], [cx + h * .55, cy + h * .1], [cx + h * .1, cy - h * .15], [cx + h * .34, -H * .08]], h * .17, k, t * .5, { lines: n, turn: 6, ph: 2.2, sp: .4, wave: .2, a: .15, lw: 2.6, rough: 2.8 });
      const f = s.F.g; f.globalCompositeOperation = 'lighter';
      silk(f, [[cx - h * 1.05, cy + h * .62], [cx - h * .35, cy + h * .36], [cx + h * .2, cy + h * .68], [W * 1.03, cy + h * .3]], h * .08, k, t * .5, { lines: n >> 1, turn: 7, ph: 1, sp: .6, wave: .3, a: .2, lw: 2.4, tail: 1, rough: 2.4 });
      if (!calm && s.p.length < (small() ? 50 : 110)) s.p.push({ x: rnd(cx - h, W), y: H + 8, vx: rnd(-14, 14), vy: -rnd(28, 95), r: rnd(1.5, 6), a: 0, l: rnd(4, 8), q: rnd(0, 9) });
      s.p = s.p.filter((e) => (e.a += dt) < e.l);
      s.p.forEach((e) => { e.x += (e.vx + Math.sin(e.a * 2 + e.q) * 16) * dt; e.y += e.vy * dt; f.globalAlpha = Math.sin(e.a / e.l * Math.PI) * (.6 + .4 * Math.sin(e.a * 9 + e.q)); f.drawImage(SPARK, e.x - e.r * 2, e.y - e.r * 2, e.r * 4, e.r * 4); });
    },

    spray(s, dt) {
      const t = s.t, { b, h, cx, cy, u } = box(s), e = ss(rg(t, .15, 1.3)), T = 5.2, c = (t - 1.5) % T, on = t > 1.5 && c < 1.35;
      const press = on ? Math.min(1, c * 9, (1.35 - c) * 6) : 0, tilt = -9 * e, sway = Math.sin(t * .8) * 6;
      b.style.transform = `translateY(${sway}px) rotate(${tilt}deg)`;
      $('.pump', b).style.transform = `translateY(${press * 14 * u}px)`;
      $('.cap', b).style.transform = `translate(${-30 * u * e}px,${-150 * u * e - Math.sin(t * 1.1) * 5}px) rotate(${-14 * e}deg)`;
      $$('.bit', s.el).forEach((m, i) => { const [x, y, w, r] = [[-.47, -.2, .13, 0], [.52, .16, .22, 25], [-.44, .26, .2, -30]][i], z = w * h * (small() ? .8 : 1);
        m.style.width = z + 'px'; m.style.opacity = e; m.style.transform = `translate(${cx + x * h * e * (small() ? .62 : 1) - z / 2}px,${cy + y * h * e + Math.sin(t * 1.1 + i * 2) * 9 - z / 2}px) rotate(${r + Math.sin(t * .6 + i) * 12}deg)`; });
      // nozzle hole: 162 across, 152 down in the bottle photo, turned with the bottle
      const a = tilt * Math.PI / 180, nx = (196 - 174) * u, ny = (150 - 430.5 + press * 14) * u, x0 = cx + nx * Math.cos(a) - ny * Math.sin(a), y0 = cy + sway + nx * Math.sin(a) + ny * Math.cos(a);
      const dir = -.2;
      if (on && !calm) {
        s.e = (s.e || 0) + dt * 90; const puffs = s.e | 0; s.e -= puffs;
        for (let i = 0; i < puffs; i++) { const v = rnd(.75, 1.35) * h * 1.5, d = dir + rnd(-.13, .13); const j = Math.random() / 60; s.p.push({ k: 0, x: x0 - Math.cos(d) * v * j, y: y0 - Math.sin(d) * v * j, vx: Math.cos(d) * v, vy: Math.sin(d) * v, a: rnd(0, .03), l: rnd(2.2, 3.8), r: h * .012, gr: rnd(.12, .24) * h, q: rnd(0, TAU), im: Math.random() * 3 | 0, sp: rnd(-.5, .5) }); }
        for (let i = 0; i < puffs * 4; i++) { const v = rnd(.5, 1.7) * h * 1.5, d = dir + rnd(-.2, .2); const j = Math.random() / 40; s.p.push({ k: 1, x: x0 - Math.cos(d) * v * j, y: y0 - Math.sin(d) * v * j, vx: Math.cos(d) * v, vy: Math.sin(d) * v, a: 0, l: rnd(.5, 1.7), r: rnd(.5, 1.5) }); }
      }
      const g = s.F.g; s.p = s.p.filter((p) => (p.a += dt) < p.l);
      s.p.forEach((p) => {
        const drag = Math.exp(-dt * (p.k ? 2.1 : 2.5)); p.vx *= drag; p.vy = p.vy * drag + (p.k ? h * .22 : -h * .015) * dt; p.x += (p.vx + (p.k ? 0 : h * .03)) * dt; p.y += (p.vy + (p.k ? 0 : Math.sin(p.a * 1.6 + p.q) * h * .03)) * dt;
        const f = p.a / p.l;
        if (p.k) { g.globalAlpha = (1 - f) * .8; g.fillStyle = '#ffe9c2'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); return; }
        const r = p.r + p.gr * (1 - Math.exp(-p.a * 2.4)); g.save(); g.globalAlpha = Math.min(1, p.a * 14) * (1 - f) ** 1.6 * .26; g.translate(p.x, p.y); g.rotate(p.q + p.sp * p.a); g.drawImage(PUFF[p.im], -r, -r, r * 2, r * 2); g.restore();
      });
      g.globalAlpha = 1;
    },

    ribbon(s, dt) {
      const t = s.t, { h, cx, cy } = box(s), W = s.F.w, H = s.F.h, g = s.B.g, f = s.F.g, n = small() ? 46 : 80, k = small() ? .75 : 1;
      const o = (ph, more) => ({ lines: n, turn: 4.2, ph, sp: .35, wave: .06, a: .4, lw: 1.9, rough: .8, ...more });
      g.globalCompositeOperation = f.globalCompositeOperation = 'lighter';
      silk(g, [[W + 20, H * .1], [cx + h * .8, cy - h * .3], [cx + h * .4, cy + h * .1], [cx - h * .1, cy + h * .06]], h * .17 * k, ss(rg(t, .3, 1.7)), t, o(1.2));
      silk(g, [[-20, cy + h * .5], [cx - h * .9, cy + h * .42], [cx - h * .5, cy + h * .2], [cx + h * .1, cy + h * .14]], h * .17 * k, ss(rg(t, .5, 1.9)), t, o(1.6));
      silk(f, [[small() ? -20 : cx - h * 1.05, small() ? H * .36 : -20], [cx - h * .5, cy - h * .28], [cx - h * .15, cy + h * .42], [cx + h * .76 * k, cy + h * .34]], h * .12 * k, ss(rg(t, 1.8, 3.4)), t, o(1.9, { a: .34, tip: 1 }));
      // ring of light behind the cap
      const R = h * .33, yy = cy - h * .27, p = ss(rg(t, 1.5, 3)), N = 260;
      for (let i = 0; i < N * p; i++) { const a = -Math.PI * 1.15 + i / N * TAU, j = Math.sin(i * 12.9898) * 43758.5453, q = j - Math.floor(j), w = Math.sin(t * 3 + q * 40), r = R + (q - .5) * h * .035 + w * 2, z = 3 + q * 6; g.globalAlpha = .45 + w * .4; g.drawImage(SPARK, cx + Math.cos(a + t * .12) * r - z / 2, yy + Math.sin(a + t * .12) * r - z / 2, z, z); }
      if (t > 2 && !calm && s.p.length < 70) s.p.push({ x: rnd(cx - h * .9, cx + h * .7), y: rnd(cy - h * .5, cy + h * .4), a: 0, l: rnd(1.5, 3.5), r: rnd(2, 6) });
      s.p = s.p.filter((e) => (e.a += dt) < e.l); s.p.forEach((e) => { e.y += 12 * dt; f.globalAlpha = Math.sin(e.a / e.l * Math.PI) * .8; f.drawImage(SPARK, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2); });
      g.globalAlpha = f.globalAlpha = 1;
    },
  };
  const S = $$('[data-scene]').map((el) => ({ el, run: RUN[el.dataset.scene], B: layer($('.back', el)), F: layer($('.front', el)), t: calm ? 4 : 0, p: [], live: false }));
  $('#press').onclick = () => { const s = S[1]; s.t = 1.5; };

  /* ---------- notes heap + sideways slide ---------- */
  const HEAP = [['wood0', -190, -150, 230, -12], ['cinnamon0', 175, 130, 270, -18], ['anise0', 10, 10, 220, 10], ['flower0', 185, -120, 210, 14], ['pod0', -190, 125, 240, 6], ['anise1', 20, 215, 120, 40], ['cinnamon1', -20, -205, 170, 30]];
  const heap = $('#heap'), pin = $('#notes'), track = $('#track');
  heap.innerHTML = HEAP.map(([k]) => `<img src="img/notes/${k}.webp" alt="">`).join('') + '<img src="img/bottles/part-ball.webp" alt="">';
  HEAP.push(['ball', 95, 75, 84, 0]);
  let slide = null;
  function notes(t, dt) {
    const r = pin.getBoundingClientRect(), H = innerHeight; if (r.bottom < 0 || r.top > H) { slide = null; return; }
    const goal = cl(-r.top / (r.height - H)); slide = slide == null || calm ? goal : slide + (goal - slide) * (1 - Math.exp(-dt * 9));
    const inn = calm ? 1 : rg(-r.top, -H * .75, H * .12), z = Math.min(H / 800, innerWidth / (small() ? 700 : 1250));
    [...heap.children].forEach((m, i) => { const [, x, y, w, a] = HEAP[i], e = 1 - (1 - cl(inn * 1.7 - i * .09)) ** 3, far = 1 + (1 - e) * 2.2, fl = calm ? 0 : Math.sin(t * .9 + i * 1.3) * 5;
      m.style.width = w * z + 'px'; m.style.opacity = e; m.style.transform = `translate(-50%,-50%) translate(${x * z * far}px,${y * z * far + fl}px) rotate(${a + (1 - e) * 120 * (i % 2 ? 1 : -1) + fl * .5}deg)`; });
    track.style.transform = `translateX(${-ss(rg(slide, .22, .92)) * (track.scrollWidth - innerWidth)}px)`;
  }

  /* ---------- one clock ---------- */
  let T = 0;
  function step(dt) {
    T += dt; const H = innerHeight;
    S.forEach((s) => { const r = s.el.getBoundingClientRect(), v = Math.min(r.bottom, H) - Math.max(r.top, 0);
      if (v <= 0) { if (s.live) { s.live = false; s.p = []; if (!calm) s.t = 0; } return; }
      if (!s.live && v < Math.min(H, r.height) * .35) { if (s.t === 0) { s.B.fit(); s.F.fit(); s.run(s, 0); } return; }   // starts when a third is in view
      s.live = true; if (!calm) s.t += dt; s.B.fit(); s.F.fit(); s.run(s, dt); });
    notes(T, dt);
  }
  if (/[?&]rec/.test(location.search)) { window.demoStep = step; return; }      // the recorder drives the clock itself
  let last = 0; requestAnimationFrame(function f(ms) { step(Math.min(.05, (ms - last) / 1000)); last = ms; requestAnimationFrame(f); });
})();
