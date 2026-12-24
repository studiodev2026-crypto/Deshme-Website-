/* Login page picture: the bottle on calm water at sunrise. Every digit typed sends a ring across the water.
   DeshmeWater(canvas, { digits(), box() }): box() gives the room the picture has, { top, bottom } in px. */
window.DeshmeWater = (canvas, o) => {
  'use strict';
  const TAU = Math.PI * 2, AR = 348 / 861, clamp = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
  const { calm } = window.Deshme, load = (src) => Object.assign(new Image(), { src }), bottle = load('/deshme/img/bottles/golden.webp'), flower = load('/deshme/img/notes/flower0.webp');
  const name = new Path2D(document.querySelector('.center-brand-link svg path').getAttribute('d'));
  const g = canvas.getContext('2d'), mirror = document.createElement('canvas'), shine = document.createElement('canvas');
  let t = 0, last = 0, n = 0, rings = [], next = 0, top, H, pw = 0, ph = 0;

  const drawBottle = (c, x, y, h) => { if (bottle.naturalWidth) c.drawImage(bottle, x - h * AR / 2, y - h, h * AR, h); };
  const drawFlower = (x, y, z, r) => { if (!flower.naturalWidth) return; const k = z / Math.max(flower.naturalWidth, flower.naturalHeight), w = flower.naturalWidth * k, h = flower.naturalHeight * k; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(flower, -w / 2, -h / 2, w, h); g.restore(); };
  const fill = (y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([a, c]) => q.addColorStop(a, c)); return q; };

  /* a band of light crossing the glass */
  function gleam(x, y, h, u) {
    if (u <= 0 || u >= 1 || !bottle.naturalWidth || h < 8) return;
    const w = Math.round(h * AR), q = shine.getContext('2d'), X = lerp(-w * .8, w * 1.8, u), l = q.createLinearGradient(X - w * .3, 0, X + w * .3, h * .16);
    shine.width = w; shine.height = h; q.drawImage(bottle, 0, 0, w, h); q.globalCompositeOperation = 'source-in';
    l.addColorStop(0, '#fff0'); l.addColorStop(.5, '#ffffffa8'); l.addColorStop(1, '#fff0'); q.fillStyle = l; q.fillRect(0, 0, w, h); g.drawImage(shine, x - w / 2, y - h, w, h);
  }

  function draw(W, CH) {
    const A = Math.max(20, H - top), wl = H - A * .27, h = Math.min(A * .68, W * .8), X = W / 2, sr = Math.min(A * .3, W * .32), sy = wl - h * .62 + Math.sin(t * .3) * 4, lw = Math.min(W * .9, h * 2);
    /* sky, sun, name */
    g.fillStyle = fill(0, wl, [[0, '#FFF7EA'], [.7, '#FFE6C6'], [1, '#FFD6AE']]); g.fillRect(0, 0, W, wl + 1);
    const glow = g.createRadialGradient(X, sy, 0, X, sy, sr * 2.4); glow.addColorStop(0, 'rgba(255,238,190,.9)'); glow.addColorStop(1, 'rgba(255,238,190,0)'); g.fillStyle = glow; g.fillRect(X - sr * 2.4, sy - sr * 2.4, sr * 4.8, sr * 4.8);
    g.fillStyle = fill(sy - sr, sy + sr, [[0, '#FFE9B4'], [1, '#FFC98E']]); g.beginPath(); g.arc(X, sy, sr, 0, TAU); g.fill();
    g.save(); g.translate(X - lw / 2, wl - h * .55 - lw * .1); g.scale(lw / 430, lw / 430); g.fillStyle = '#FF3131'; g.fill(name, 'evenodd'); g.restore();
    /* water, fading into the page behind the form */
    g.fillStyle = fill(wl, CH, [[0, '#FFD9B0'], [.22, '#FBE7CF'], [.6, '#F7EDDF'], [1, '#F3E7D6']]); g.fillRect(0, wl, W, CH - wl);
    g.save(); g.beginPath(); g.rect(0, wl, W, H - wl + 10); g.clip();
    rings = rings.filter((r) => t - r.t < 3.4); if (t >= next) { next = t + 1.7; rings.push({ t, k: .7, x: X }); }
    const d = o.digits(); if (d > n && !calm) rings.push({ t, k: 1.5, x: X + ((d * 37 % 10) / 10 - .5) * W * .5 }); n = d;
    /* mirror picture, drawn back strip by strip so that it ripples */
    const mw = mirror.width = Math.ceil(W), mh = mirror.height = Math.ceil(A * .3 + 14), m = mirror.getContext('2d'); m.scale(1, -1); m.globalAlpha = .9; m.fillStyle = '#FFD79C'; m.beginPath(); m.arc(X, sy - wl, sr, 0, TAU); m.fill(); drawBottle(m, X, 0, h);
    for (let y = 0; y < mh; y += 2) {
      const u = y / mh; let dx = Math.sin(y * .32 - t * 3.2) * (1 + u * 5) + Math.sin(y * .13 + t * 1.7) * u * 4;
      for (const r of rings) { const a = t - r.t, e = y - a * 34; dx += Math.exp(-e * e / 90) * r.k * 9 * (1 - a / 3.4) * Math.sin(e * .7); }
      g.globalAlpha = .82 * (1 - u) ** 1.25; g.drawImage(mirror, 0, y, mw, 2, dx, wl + y, W, 2.3);
    }
    for (const r of rings) { const a = (t - r.t) / 3.4; for (let k = 0; k < 3; k++) { const v = a - k * .07, rx = h * .22 + v * W * .62; if (v <= 0) continue; g.globalAlpha = .625 * (1 - a) * r.k; g.strokeStyle = k % 2 ? '#fff' : '#E9A765'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(r.x, wl + 4 + (r.x === X ? 0 : A * .07), rx, rx * .12, 0, 0, TAU); g.stroke(); } }
    g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const a = Math.sin(t * 1.5 + i * 2.1); if (a > 0) { g.globalAlpha = a * .7; g.fillRect(X + Math.sin(i * 7.3) * W * .42, wl + 6 + (i / 16) ** 1.4 * A * .25, 16 + i * 1.6, 1.4); } }
    g.restore();
    drawBottle(g, X, wl + 3, h); gleam(X, wl + 3, h, (t % 5) / 1.5);
    const fx = X - Math.min(W * .33, h * .7) + Math.sin(t * .4) * 8, fy = wl + A * .055 + Math.sin(t * 1.2) * 1.6;
    g.save(); g.globalAlpha = .3; g.translate(fx, fy + h * .13); g.scale(1, -.7); drawFlower(0, 0, h * .24, 0); g.restore(); drawFlower(fx, fy - h * .02, h * .24, Math.sin(t * 1.1) * .06);
  }

  requestAnimationFrame(function loop(now) {
    if (!canvas.isConnected) return; requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0), W = canvas.clientWidth, CH = canvas.clientHeight; last = now;
    const to = W && CH && o.box(); if (!to) return;                       // hidden, or on the OTP step
    t = calm ? 1.6 : t + dt; const k = calm ? 1 : clamp(dt * 14), d = Math.min(2.5, devicePixelRatio || 1);
    if (pw !== Math.round(W * d) || ph !== Math.round(CH * d)) { pw = canvas.width = Math.round(W * d); ph = canvas.height = Math.round(CH * d); }
    top = top === undefined ? to.top : lerp(top, to.top, k); H = H === undefined ? to.bottom : lerp(H, to.bottom, k);
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, CH); draw(W, CH);
  });
};
