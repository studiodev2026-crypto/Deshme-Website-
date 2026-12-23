/* d'eshme motion layer: drives the opening-bottle section (#anatomySection), only while it is on screen. */
(function () {
  const ana = document.getElementById('anatomySection');
  if (!ana) return;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (t) => (t = cl(t), t * t * (3 - 2 * t)), rg = (x, a, b) => cl((x - a) / (b - a));
  const show = (e, o) => { e.style.opacity = o; e.style.visibility = o < 0.01 ? 'hidden' : ''; };

  // Opening bottle. Units are pixels of the 348 x 861 bottle photo, measured from its centre
  const imgs = $$('.mz-rig img', ana), notes = $$('.mz-note', ana), intro = $('.mz-in', ana), end = $('.mz-end', ana);
  const PART = { open: [-174, -430, 348, 150], cap: [-174, -430, 348, -150], pump: [-45, -313, 90.5, 18], whole: [-174, -430, 348, 0] }; // x, y closed, width, y shift when open
  function runAna(p, t) {
    const small = innerWidth <= 800, u = innerHeight * (small ? 0.58 : 0.8) / 1160;
    const e = Math.min(ss(rg(p, 0.1, 0.34)), 1 - ss(rg(p, 0.72, 0.92)));
    imgs.forEach((m) => {
      const k = m.dataset.k, g = PART[k], bob = calm ? 0 : e * Math.sin(t * 1.2 + g[3]) * 4;
      m.style.visibility = (k === 'whole') === e < 0.004 ? '' : 'hidden';
      m.style.width = g[2] * u + 'px';
      m.style.transform = `translate(${g[0] * u}px,${(g[1] + g[3] * e) * u + bob}px)`;
    });
    const mid = innerHeight * (small ? 0.45 : 0.51);
    if (small) ana.style.setProperty('--gap', 174 * u + 12 + 'px');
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
      const goal = cl((y - top) / (h - H));
      s.p = calm || s.p == null ? goal : s.p + (goal - s.p) * 0.12;
      s.run(s.p, ms / 1000);
    });
    requestAnimationFrame(frame);
  });
})();
