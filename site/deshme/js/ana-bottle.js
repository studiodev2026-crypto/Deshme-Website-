/* d'eshme motion layer: drives the opening-bottle section (#anatomySection), only while it is on screen. */
(function () {
  const ana = document.getElementById('anatomySection');
  if (!ana) return;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (t) => (t = cl(t), t * t * (3 - 2 * t)), rg = (x, a, b) => cl((x - a) / (b - a));
  const show = (e, o) => { e.style.opacity = o; e.style.visibility = o < 0.01 ? 'hidden' : ''; };

  // Opening bottle. Units: the closed bottle photo is 348 x 861, measured from the centre of the stage
  const imgs = $$('.mz-rig img', ana), notes = $$('.mz-note', ana), glow = $('.mz-glow', ana), intro = $('.mz-in', ana), end = $('.mz-end', ana);
  // each part: [x, y, width] inside the closed bottle, then taken apart
  const PART = {
    cap: [[-151, -443, 302], [-115, -603, 230]], pump: [[-52, -300, 110], [-52, -381, 110]],
    ball: [[-95, 20, 187], [-95, -89, 187]], glass: [[-192, -255, 386], [-132, 124, 266]],
  };

  /* ---------- the spray: soft puffs and fine drops on a canvas over the parts. Each press is drawn from its own age only ---------- */
  const cv = $('.mz-mist', ana), c = cv.getContext('2d'), { sin, cos, exp, min, max } = Math, EVERY = 3.3, LIFE = 3.1;
  const rnd = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  let MIST = '', hole = [0, 0], puffs = null, since = null, clean = true;
  function makePuffs() {   // six uneven clouds, made once
    const N = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ss(x - i), g = ss(y - j), h = (a, b) => rnd(a * 7.3 + b * 157.1, 3), m = (a, b, q) => a + (b - a) * q; return m(m(h(i, j), h(i + 1, j), f), m(h(i, j + 1), h(i + 1, j + 1), f), g); };
    return Array.from({ length: 6 }, (_, k) => {
      const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), d = g.createImageData(96, 96), col = MIST.split(',');
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const X = (x - 47.5) / 48, Y = (y - 47.5) / 48, a = cl(1 - Math.hypot(X, Y)), n = N(X * 2.2 + k * 9 + 20, Y * 2.2 + 30) * .55 + N(X * 4.6 + k * 5 + 50, Y * 4.6 + 9) * .3 + N(X * 10 + 80, Y * 10 + k * 3 + 60) * .15, i = (y * 96 + x) * 4; d.data[i] = col[0]; d.data[i + 1] = col[1]; d.data[i + 2] = col[2]; d.data[i + 3] = 255 * ss(a) * cl(n * 2.1 - .42); }
      g.putImageData(d, 0, 0); return e;
    });
  }
  /* x y = the hole of the pump, L = how far it flies, A = strength, s = seconds since the press */
  function mist(x, y, L, A, s, t) {
    const W = cv.clientWidth, H = cv.clientHeight, d = min(devicePixelRatio || 1, 2), DIR = .13, WIDE = .44;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); if (!clean) c.clearRect(0, 0, W, H); clean = true;
    if (A < .01 || s < 0) return; clean = false; const col = ana.dataset.mist || '255,236,206'; if (MIST !== col) { MIST = col; puffs = makePuffs(); }
    if (s < .75) {   // the jet at the pump
      const k = min(1, s * 9) * (1 - rg(s, .4, .75)) * A, R = L * .75, q = c.createLinearGradient(0, 0, R, 0); q.addColorStop(0, `rgba(${MIST},${.75 * k})`); q.addColorStop(.35, `rgba(${MIST},${.22 * k})`); q.addColorStop(1, `rgba(${MIST},0)`);
      c.save(); c.translate(x, y); c.rotate(DIR); c.fillStyle = q; c.globalAlpha = .5; for (const w of [.08, .16, .24]) { c.beginPath(); c.moveTo(0, -1); c.lineTo(R, -R * w); c.lineTo(R, R * w); c.lineTo(0, 1); c.fill(); } c.restore();
    }
    for (let j = 0; j < 64; j++) {
      const a = s - rnd(j, 1) * .5; if (a <= 0 || a >= LIFE) continue;
      const k = 1 - exp(-a * (1.7 + rnd(j, 5) * 1.6)), g = DIR + WIDE * (rnd(j, 2) + rnd(j, 3) - 1) * (.75 + k * .4), D = L * (.12 + rnd(j, 4) * .95) * k, z = L * (.035 + k * (.08 + rnd(j, 6) * .15) + a * .025), q = j * 2.4;
      c.save(); c.globalAlpha = min(1, .5 * A * min(1, a * 12) * (1 - a / LIFE) ** 1.5); c.translate(x + cos(g) * D + sin(t * .7 + j) * a * L * .012, y + sin(g) * D + .03 * a * a * L); c.rotate(q); c.drawImage(puffs[j % 6], -z, -z, z * 2, z * 2); c.restore();
    }
    c.fillStyle = `rgb(${MIST})`;
    for (let j = 0; j < 100; j++) {
      const a = s - rnd(j, 11) * .42; if (a <= 0 || a > 1.9) continue;
      const k = 1 - exp(-a * (2.6 + rnd(j, 15) * 2)), g = DIR + WIDE * 1.15 * (rnd(j, 12) + rnd(j, 13) - 1), D = L * (.3 + rnd(j, 14) * .95) * k;
      c.globalAlpha = A * .85 * (1 - a / 1.9) * rnd(j, 17); c.beginPath(); c.arc(x + cos(g) * D, y + sin(g) * D + a * a * L * .07, .5 + rnd(j, 16) ** 3 * 1.7, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;
  }

  function runAna(p, t) {
    const small = innerWidth <= 800, u = innerHeight * (small ? (innerHeight < 700 ? 0.62 : 0.66) : 0.78) / 1186;
    const f = Math.min(ss(rg(p, 0.07, 0.15)), 1 - ss(rg(p, 0.87, 0.94)));   // photo of the closed bottle fades into the four parts
    const e = Math.min(ss(rg(p, 0.12, 0.34)), 1 - ss(rg(p, 0.72, 0.88)));   // the parts move apart and back
    /* the pump is pressed again and again while its name is on the screen and until the parts go back */
    const A = rg(p, .39, .41) * (1 - rg(p, .70, .76)) * (p > .53 ? .75 : 1); if (A > 0) since ??= t; else since = null;
    const s = since == null ? -1 : calm ? 1 : (t - since) % EVERY, push = s < 0 || calm ? 0 : ss(s / .09) * (1 - ss(rg(s, .32, .6)));
    imgs.forEach((m, i) => {
      const k = m.dataset.k;
      if (k === 'whole') { m.style.width = 348 * u + 'px'; m.style.transform = `translate(${-174 * u}px,${-430 * u}px)`; return show(m, 1 - f); }
      const [a, b] = PART[k], v = a.map((n, j) => (n + (b[j] - n) * e) * u), bob = calm ? 0 : e * Math.sin(t * 1.2 + i * 1.7) * 4;
      m.style.width = v[2] + 'px'; m.style.transform = `translate(${v[0]}px,${v[1] + bob + (k === 'pump' ? push * 6 : 0)}px)`; if (k === 'pump') hole = [v[0] + v[2] * .5, v[1] + bob + push * 6 + v[2] * .21]; show(m, cl(f * 2));
    });
    const mid = innerHeight * (small ? 0.47 : 0.51);
    glow.style.opacity = f; mist(innerWidth / 2 + hole[0], mid + hole[1], small ? innerWidth * .6 : innerHeight * .48, A, s, t);
    if (small) ana.style.setProperty('--gap', 120 * u + 16 + 'px');
    notes.forEach((n, i) => {
      const a = rg(p, 0.32 + i * 0.07, 0.39 + i * 0.07) * (1 - rg(p, 0.7, 0.75)), side = n.classList.contains('l') ? -1 : 1;
      n.style.top = mid + n.dataset.y * u - 18 + 'px'; n.style.setProperty('--w', 174 - n.dataset.h * u + 'px');
      show(n, a); n.style.transform = `translateX(${(1 - a) * 50 * side}px)`;
    });
    show(intro, 1 - rg(p, 0.08, 0.15)); show(end, rg(p, 0.92, 0.98));
  }

  const secs = [{ el: ana, run: runAna }];
  requestAnimationFrame(function frame(ms) {
    const y = scrollY, H = innerHeight;
    secs.forEach((s) => {
      const top = s.el.offsetTop, h = s.el.offsetHeight;
      if (!h || y + H < top - 40 || y > top + h + 40) { s.p = null; return; }
      const goal = cl((y - top) / Math.max(1, h - H));
      s.p = calm || s.p == null ? goal : s.p + (goal - s.p) * 0.12;
      s.run(s.p, ms / 1000);
    });
    requestAnimationFrame(frame);
  });
})();
