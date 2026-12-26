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
  const imgs = $$('.mz-rig img', ana), notes = $$('.mz-note', ana), intro = $('.mz-in', ana), end = $('.mz-end', ana);
  // each part: [x, y, width] inside the closed bottle, then taken apart
  const PART = {
    cap: [[-151, -443, 302], [-115, -603, 230]], pump: [[-52, -300, 110], [-52, -381, 110]],
    ball: [[-95, 20, 187], [-95, -89, 187]], glass: [[-192, -255, 386], [-132, 124, 266]],
  };
  function runAna(p, t) {
    const small = innerWidth <= 800, u = innerHeight * (small ? 0.58 : 0.78) / 1186;
    const f = Math.min(ss(rg(p, 0.07, 0.15)), 1 - ss(rg(p, 0.87, 0.94)));   // photo of the closed bottle fades into the four parts
    const e = Math.min(ss(rg(p, 0.12, 0.34)), 1 - ss(rg(p, 0.72, 0.88)));   // the parts move apart and back
    imgs.forEach((m, i) => {
      const k = m.dataset.k;
      if (k === 'whole') { m.style.width = 348 * u + 'px'; m.style.transform = `translate(${-174 * u}px,${-430 * u}px)`; return show(m, 1 - f); }
      const [a, b] = PART[k], v = a.map((n, j) => (n + (b[j] - n) * e) * u), bob = calm ? 0 : e * Math.sin(t * 1.2 + i * 1.7) * 4;
      m.style.width = v[2] + 'px'; m.style.transform = `translate(${v[0]}px,${v[1] + bob}px)`; show(m, cl(f * 2));
    });
    const mid = innerHeight * (small ? 0.45 : 0.51);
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
