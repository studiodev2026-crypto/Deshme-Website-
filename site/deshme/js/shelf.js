/* Home page, the collection (#sliderSection): the perfumes stand in one line on a gold shelf. The one in the middle is big, and its notes jump out
   from behind the bottle and land beside it. Finger, mouse, dots and arrows move the line; left alone it goes on by itself.
   deshmeShelf(section, items, calm) -> { go(i) }. items = [{ look, img, name, notes, price, size, url, buy }], buy = the button as HTML. */
(() => {
  'use strict';
  const { sin, abs, min, max, floor, round, PI } = Math, TAU = PI * 2;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (x) => (x = cl(x), x * x * (3 - 2 * x)), rg = (x, a, b) => cl((x - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, md = (a, n) => ((a % n) + n) % n;
  /* two big notes, two small ones: right, left, right, left; the number turns the picture */
  const NOTES = {
    ruby: [['apple0', .04], ['blood0', -.08], ['cinnamon1', -.06], ['anise0', .16]],
    azure: [['lemon1', -.06], ['lemon2', .06], ['leaf0', .12], ['lime0', -.12]],
    emerald: [['leaf0', -.08], ['wood0', -.04], ['lime2', .08], ['anise0', .16]],
    golden: [['blood1', .08], ['pod0', 0], ['flower1', .08], ['cinnamon0', .04]],
    violet: [['flower0', .04], ['apple1', -.06], ['wood1', .06], ['pod1', -.04]]
  };
  const pics = {}, blob = document.createElement('canvas'); blob.width = blob.height = 128;
  { const q = blob.getContext('2d'), f = q.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, 'rgba(70,42,16,1)'); f.addColorStop(.4, 'rgba(70,42,16,.5)'); f.addColorStop(1, 'rgba(70,42,16,0)'); q.fillStyle = f; q.fillRect(0, 0, 128, 128); }

  window.deshmeShelf = function (box, items, calm) {
    const N = items.length, stage = box.querySelector('.shelf-stage'), cv = stage.querySelector('canvas'), g = cv.getContext('2d'), $ = (s) => box.querySelector(s), head = $('.shelf-head'), info = $('.shelf-info'), dots = $('.shelf-dots');
    let E = null, wall = null, P = 0, goal = 0, tw = null, wait = 0, drag = null, shown = -1, seen = false, id = 0, last = 0, dirty = true, hits = [];
    const pic = (src) => pics[src] ||= (() => { const m = new Image(); m.onload = () => { dirty = true; run(); }; m.src = src; return m; })();
    const load = () => items.forEach((p) => { pic(p.img); (NOTES[p.look] || []).forEach((n) => pic(`/deshme/img/notes/${n[0]}.webp`)); });
    const off = (i) => md(i - P + N / 2, N) - N / 2;                      // how far perfume i is from the middle

    function size() {
      const W = stage.clientWidth, H = stage.clientHeight; if (!W) return false; const d = min(devicePixelRatio || 1, 2), b = stage.getBoundingClientRect(), top = head.getBoundingClientRect().bottom - b.top + 12, F = info.getBoundingClientRect().top - b.top - 14, rw = min(W, 980), bh = max(120, min(F - top, rw * 1.18)), y = F - bh * .06;
      if (E && E.W === W && E.H === H && E.d === d && abs(E.F - F) < 1) return true;
      E = { W, H, d, F, bh, y, cx: W / 2, sp: min(rw * .62, bh * .74), rw }; cv.width = round(W * d); cv.height = round(H * d);
      wall = document.createElement('canvas'); wall.width = cv.width; wall.height = cv.height; const q = wall.getContext('2d'), G = (y0, y1, ...c) => { const f = q.createLinearGradient(0, y0, 0, y1); c.forEach((s, i) => f.addColorStop(i / (c.length - 1), s)); return f; }; q.scale(d, d);
      q.fillStyle = G(0, H, '#FEFAF2', '#EFE1C6'); q.fillRect(0, 0, W, H); const s = q.createRadialGradient(E.cx, F - bh * .47, 0, E.cx, F - bh * .47, bh * 1.05); s.addColorStop(0, 'rgba(255,253,246,.85)'); s.addColorStop(1, 'rgba(255,253,246,0)'); q.fillStyle = s; q.fillRect(0, 0, W, y);
      q.fillStyle = G(y, y + bh * .055, '#F3DBA6', '#C1924F', '#8E5B28'); q.fillRect(0, y, W, bh * .055); q.fillStyle = '#FFF3D2'; q.fillRect(0, y, W, 2); q.fillStyle = G(y + bh * .055, y + bh * .155, 'rgba(90,58,22,.3)', 'rgba(90,58,22,0)'); q.fillRect(0, y + bh * .055, W, bh * .1); return true;
    }
    const spot = (x, y, rx, ry, a) => { if (a <= .004) return; g.globalAlpha = a; g.drawImage(blob, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; }, shade = (x, y, w, a) => { spot(x, y, w * .95, w * .16, .4 * a); spot(x, y - w * .015, w * .56, w * .07, .75 * a); };

    function draw() {
      if (!size()) return; const { W, H, d, bh, y, cx, sp, rw } = E; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(wall, 0, 0, W, H); hits = [];
      const line = items.map((p, i) => ({ p, i, o: off(i) })).sort((a, b) => abs(b.o) - abs(a.o));
      for (const { p, i, o } of line) {
        const m = pic(p.img), a = rg(abs(o), 2.5, 2) * (N > 1 ? rg(N / 2 - abs(o), 0, .3) : 1); if (!a || !m.naturalWidth) continue;
        const k = ss(1 - abs(o) / 1.15), h = bh * mix(.5, .86, k), w = h * m.naturalWidth / m.naturalHeight, x = cx + o * sp * (1 + .16 * (1 - k)); shade(x, y + 2, w, a); g.globalAlpha = a; g.drawImage(m, x - w / 2, y + 2 - h, w, h); g.globalAlpha = 1; hits.push([i, x - w / 2, y - h, w, h]);
      }
      /* the notes: up behind the bottle's shoulders, down onto the shelf, one small bounce */
      for (const { p, o } of line) {
        const k = rg(1 - abs(o), .35, 1); if (!k) continue; const bx = cx + o * sp;
        (NOTES[p.look] || []).forEach(([n, turn], j) => {
          const e = rg(k, j * .1, .7 + j * .1), q = pic(`/deshme/img/notes/${n}.webp`); if (e <= 0 || !q.naturalWidth) return;
          const side = j % 2 ? -1 : 1, s = min(rw * .2, bh * .235) * [1.15, 1.1, .72, .74][j], hh = s * q.naturalHeight / q.naturalWidth, x = mix(bx, bx + side * min(rw * [.35, .355, .23, .235][j], bh * [.38, .385, .26, .265][j]), ss(e)), up = sin(e * PI) * bh * .34 + (e > .72 ? abs(sin((e - .72) / .28 * PI)) * bh * .035 : 0), z = s * mix(.4, 1, e);
          shade(x, y + 3 + (j > 1 ? bh * .02 : 0), s * .8, e * .8); g.save(); g.globalAlpha = rg(e, 0, .2); g.translate(x, y + 3 - hh * .46 + (j > 1 ? bh * .028 : 0) - up); g.rotate((1 - e) * side * 4 + turn); g.drawImage(q, -z / 2, -hh * z / s / 2, z, hh * z / s); g.restore();
        });
      }
      words();
    }
    function words() {
      const i = md(round(P), N); if (i === shown) return; const first = shown < 0; shown = i; const p = items[i], a = $('.shelf-name a'); a.textContent = p.name; a.href = p.url; $('.shelf-notes').textContent = p.notes; $('.shelf-price').innerHTML = p.price; const s = document.createElement('span'); s.textContent = p.size; $('.shelf-price').append(s); $('.shelf-buy').innerHTML = p.buy;
      dots.querySelectorAll('[data-i]').forEach((b, j) => b.setAttribute('aria-current', j === i)); if (first) return; for (const e of [$('.shelf-txt'), $('.shelf-price')]) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
    }

    const go = (to, sec = 1.35) => { wait = 0; goal = to; if (calm) { P = to; dirty = true; } else tw = { a: P, b: to, s: 0, d: sec }; run(); }, near = (i) => go(goal + md(i - goal + floor(N / 2), N) - floor(N / 2));
    const mouse = matchMedia('(hover:hover)').matches, busy = () => (mouse && info.matches(':hover')) || !!stage.querySelector(':focus-visible');
    function step(ms) {
      id = 0; if (!seen || document.hidden) return; const dt = min(.05, max(0, (ms - last) / 1000)); last = ms;
      if (tw) { tw.s += dt / tw.d; const k = cl(tw.s); P = mix(tw.a, tw.b, k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); if (k >= 1) { P = goal = md(tw.b, N); tw = null; } dirty = true; }
      else if (!drag && !calm && N > 1) { if (!busy()) wait += dt; if (wait > 3.4) go(goal + 1); }
      if (dirty) { dirty = false; draw(); } if (!id && (!calm || tw)) id = requestAnimationFrame(step);
    }
    function run() { if (seen && !id) { last = performance.now(); id = requestAnimationFrame(step); } }

    dots.innerHTML = N > 1 ? `<button type="button" class="ar" data-o="-1" aria-label="Previous perfume">&#8592;</button>${items.map((_, i) => `<button type="button" data-i="${i}"><i></i></button>`).join('')}<button type="button" class="ar" data-o="1" aria-label="Next perfume">&#8594;</button>` : ''; dots.querySelectorAll('[data-i]').forEach((b, i) => b.setAttribute('aria-label', items[i].name));
    dots.onclick = (e) => { const b = e.target.closest('button'); if (b) b.dataset.o ? go(goal + +b.dataset.o) : near(+b.dataset.i); };
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, p: P, m: false }; tw = null; });
    addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (abs(dx) > 6) drag.m = true; if (drag.m && N > 1 && !calm) { P = drag.p - cl(dx / E.sp, -1, 1); dirty = true; run(); } });
    const drop = (e) => {
      if (!drag) return; const q = drag, dx = e.clientX - q.x; drag = null; if (e.type === 'pointercancel') return go(round(P), .5); if (q.m) return go(round(q.p) + (N > 1 && abs(dx) > 36 ? -Math.sign(dx) : 0), .8);
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, h = abs(e.clientY - q.y) < 9 && hits.filter(([, a, b, w, z]) => x > a && x < a + w && y > b && y < b + z).pop(); if (!h) return go(round(P), .5); if (h[0] === md(round(P), N) && abs(P - round(P)) < .1) location.href = items[h[0]].url; else near(h[0]);
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('resize', () => { dirty = true; run(); }); document.addEventListener('visibilitychange', run); document.fonts?.ready.then(() => { dirty = true; run(); });
    words();
    if ('IntersectionObserver' in window) { new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(); }).observe(stage); new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(stage); } else { seen = true; load(); run(); }
    return { go: (i) => near(cl(i, 0, N - 1)) };
  };
})();
