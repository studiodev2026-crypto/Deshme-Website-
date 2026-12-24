/* The profile picture: a small round face with the d'eshme bottle cap. It looks around, smells the perfume and smiles.
   DeshmeAvatar(canvas) starts it. Box 120x120, face centre 60,66. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, R = 44;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back = (u) => u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, soft = (u) => u * u * (3 - 2 * u);
  /* lx,ly look · el,er eyes open · h closed-eye curve · sm smile · mo mouth open · mw mouth width · o round mouth · br brows · rot tilt · x,y move · sq squash · ch cheeks · one loop is F.len seconds */
  const BASE = { lx: 0, ly: 0, el: 1, er: 1, h: 1, sm: 1, mo: 0, mw: 11, o: 0, br: 0, rot: 0, x: 0, y: 0, sq: 0, ch: .55 };
  const blink = (t) => [[t, { el: 0, er: 0, h: 0 }, .07], [t + .13, { el: 1, er: 1, h: 1 }, .1]];
  const happy = { el: 0, er: 0, h: 1, mo: .75, mw: 14, ch: 1 };

  const P = (g, f, d) => { g.fillStyle = f; g.fill(new Path2D(d)); };
  const dot = (g, f, x, y, rx, ry = rx, a = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU); g.fill(); };
  /* skin light, skin, skin edge, hair, hair light, ink */
  const F = {
    c: ['#FFF0C9', '#F9CE74', '#E3A63A', '#26262A', '#55555C', '#4A2C0C'], len: 6.4,
      out(g, c) { P(g, '#D9A441', 'M-12-46H12V-38H-12Z'); const q = g.createRadialGradient(-6, -58, 1, 0, -53, 14); q.addColorStop(0, '#8A8A92'); q.addColorStop(.4, '#2E2E33'); q.addColorStop(1, '#17171A'); dot(g, q, 0, -52, 11.5); },
      hair(g) { P(g, '#FFF9E8', 'M-50-24Q0-38 50-24V-60H-50Z'); P(g, '#EBC06A', 'M-50-24Q0-38 50-24V-20Q0-34-50-20Z'); },
      k: [...blink(.4), [1, { lx: .8, ly: -.3 }], [1.6, { el: 0, er: 0, h: .9, sm: .7, mw: 7, lx: .5, ly: -.5, sq: -.07, y: -4, rot: 6, br: .7 }, .7], [2.7, { sq: .03, y: 0 }, .3], [2.9, { sq: -.07, y: -4 }, .6], [3.8, { ...happy, sq: 0, y: 0, lx: 0, ly: 0, rot: -5, br: 0 }, .3], [4.3, { rot: 5 }], [4.8, { rot: 0 }], [5.3, { el: 1, er: 1, mo: 0, mw: 11, ch: .7, sm: 1 }]],
      fx(g, T) { for (let i = 0; i < 9; i++) { const u = (T - .9 - i * .24) / 1.5; if (u <= 0 || u >= 1) continue; const x = lerp(52, 12, soft(u)), y = lerp(-20 + (i % 3) * 14, 4, soft(u)) + Math.sin(u * 8 + i) * 3; g.globalAlpha = Math.sin(u * Math.PI) * .9; dot(g, ['#EDB145', '#F58CA6', '#69BE9E'][i % 3], x, y, 3.2 * (1 - u * .5)); } g.globalAlpha = 1; },
  };
  const at = (T) => { const s = { ...BASE }; for (const [t, to, d = .28] of F.k) { if (T <= t) break; const u = back(clamp((T - t) / d)); for (const p in to) s[p] = lerp(s[p], to[p], u); } return s; };

  function draw(g, time) {
    const c = F.c, T = time % F.len, s = at(T), ink = c[5];
    s.y += Math.sin(time * 2.1) * .7;
    g.save(); g.translate(60, 118); g.scale(.91, .91); g.translate(-60, -116); g.save(); g.translate(60 + s.x, 66 + s.y); g.rotate(s.rot * Math.PI / 180); g.translate(0, R); g.scale(1 + s.sq, 1 - s.sq); g.translate(0, -R);
    F.out(g, c);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); const q = g.createRadialGradient(-12, -8, 6, 0, 0, R * 1.05); q.addColorStop(0, c[0]); q.addColorStop(.6, c[1]); q.addColorStop(1, c[2]); g.fillStyle = q; g.fill(); g.clip();
    const X = s.lx * 7, Y = s.ly * 6;
    for (const m of [-1, 1]) { const x = m * 26 + X * .8, y = 10 + Y * .8, z = g.createRadialGradient(x, y, 0, x, y, 10); z.addColorStop(0, '#FF6B78'); z.addColorStop(1, '#FF6B7800'); g.globalAlpha = clamp(.55 * s.ch); g.fillStyle = z; g.fillRect(x - 10, y - 10, 20, 20); g.globalAlpha = 1; }
    g.save(); g.translate(s.lx * 2.5, s.ly * 1.5); F.hair(g); g.restore();
    /* eyes */
    g.lineCap = g.lineJoin = 'round';
    [[-1, s.el], [1, s.er]].forEach(([m, e]) => {
      const x = m * 15 + X, y = -2 + Y;
      g.save(); g.translate(x, y);
      if (e > .16) { dot(g, ink, 0, 0, 4.9 * Math.min(1.12, .85 + e * .15), 6.2 * e); if (e > .5) { dot(g, '#fff', 1.6 + s.lx, -2.2 * e + s.ly, 1.75); dot(g, '#ffffffa0', -1.6, 2.4 * e, .9); } }
      else { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-6, s.h * 2); g.quadraticCurveTo(0, -s.h * 6.5, 6, s.h * 2); g.stroke(); }
      g.restore();
      if (s.br > .05) { g.strokeStyle = ink; g.lineWidth = 2.6; g.globalAlpha = clamp(s.br * 2); const b = y - 11 - s.br * 3; g.beginPath(); g.moveTo(x - 5, b + 1); g.quadraticCurveTo(x, b - 3, x + 5, b + 1); g.stroke(); g.globalAlpha = 1; }
    });
    /* mouth */
    const w = s.mw * (1 - s.o * .25), my = 13 + Y * .9 - s.o * -2, u = s.sm * 7 * (1 - s.o) - s.o * s.mo * 16, l = s.sm * 7 * (1 - s.o) + s.mo * lerp(20, 18, s.o); g.save(); g.translate(X * .9, my - s.sm * 1.5 * (1 - s.o));
    const mouth = new Path2D(s.o > .5 ? `M${-w} 0C${-w} ${u} ${w} ${u} ${w} 0C${w} ${l} ${-w} ${l} ${-w} 0Z` : `M${-w} 0Q0 ${lerp(u, 2.5, clamp(s.mo * 2))} ${w} 0Q0 ${l} ${-w} 0Z`);
    g.fillStyle = g.strokeStyle = ink; g.lineWidth = 3.2; if (s.mo > .06) g.fill(mouth);
    if (s.mo > .25) { g.save(); g.clip(mouth); dot(g, '#F2566B', 0, l * .62, w * .62, 5 + s.mo * 2); if (s.o < .5) { g.fillStyle = '#fff'; g.fillRect(-w, -2, w * 2, 3.6 + s.mo * 1.5); } g.restore(); }
    g.stroke(mouth); g.restore();
    dot(g, '#ffffff55', -24, -30, 8, 4, -.7); g.restore();
    g.restore();
    g.save(); g.translate(60, 66); F.fx(g, T); g.restore(); g.restore();
  }

  const all = new Set(); let on = false;
  const seen = new IntersectionObserver((e) => e.forEach((x) => { x.target.show = x.isIntersecting; }));
  function loop(now) {
    if (!all.size) { on = false; return; }
    for (const a of all) {
      const v = a.canvas; if (!v.isConnected) { all.delete(a); seen.unobserve(v); continue; }
      if (v.show === false || !v.clientWidth) continue;
      if (calm && a.done) continue; const px = Math.round(v.clientWidth * Math.min(3, devicePixelRatio || 1)); if (v.width !== px) v.width = v.height = px;
      const g = v.getContext('2d'); g.setTransform(px / 120, 0, 0, px / 120, 0, 0); g.clearRect(0, 0, 120, 120); draw(g, calm ? 0 : (now - a.t0) / 1000); a.done = true;
    }
    requestAnimationFrame(loop);
  }
  window.DeshmeAvatar = (canvas) => { all.add({ canvas, t0: performance.now() }); seen.observe(canvas); if (!on) { on = true; requestAnimationFrame(loop); } };
})();
