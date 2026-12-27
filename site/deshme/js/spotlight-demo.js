/* Ten looks for the home page bottle section (#spotlightSection), as a demo. Every view is a pure function of its own time,
   so it loops cleanly and costs nothing while it is off screen. */
(() => {
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (t) => (t = cl(t), t * t * (3 - 2 * t)), rg = (x, a, b) => cl((x - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
  const out = (t) => 1 - (1 - cl(t)) ** 3, rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const bounce = (t) => { t = cl(t); return t < .55 ? (t / .55) ** 2 : t < .82 ? 1 - .1 * (1 - ((t - .685) / .135) ** 2) : 1 - .025 * (1 - ((t - .91) / .09) ** 2); };
  const BG = '#ECE1C9', RED = '#FF3131', WORD = new Path2D(WORD_PATH), CUTS = [0, 66.5, 88, 149.5, 205, 268.5, 370, 430];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const IMG = {}, load = (k, src) => new Promise((ok) => { const m = IMG[k] = new Image(); m.onload = m.onerror = ok; m.src = 'img/' + src + '.webp'; });
  const NOTE = ['cinnamon0', 'flower0', 'anise0', 'pod0', 'blood0', 'wood0', 'flower1', 'anise1'];
  const ready = Promise.all([...['golden', 'golden-open', 'cap', 'pump', 'ruby', 'azure', 'emerald', 'violet'].map((k) => load(k, 'bottles/' + k)), ...NOTE.map((k) => load(k, 'notes/' + k))]);
  const made = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  const PUFF = [0, 1, 2].map((n) => made(140, 140, (g) => { for (let i = 0; i < 24; i++) { const a = rnd(i, n) * TAU, d = rnd(i, n + 9) * 44, r = 10 + rnd(i, n + 5) * 20, x = 70 + Math.cos(a) * d, y = 70 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,253,246,.34)'); q.addColorStop(1, 'rgba(255,253,246,0)'); g.fillStyle = q; g.fillRect(0, 0, 140, 140); } }));
  const DROP = made(48, 48, (g) => { const q = g.createRadialGradient(17, 15, 1, 24, 24, 22); q.addColorStop(0, '#fff6d8'); q.addColorStop(.25, '#ffc95a'); q.addColorStop(.75, '#e08f12'); q.addColorStop(1, '#a35f06'); g.fillStyle = q; g.beginPath(); g.arc(24, 24, 22, 0, TAU); g.fill(); });
  function prepare() {
    // empty bottle: the same photo without colour; shadow: its silhouette, blurred by scaling it down
    IMG.empty = made(348, 861, (g) => { g.drawImage(IMG['golden-open'], 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.fillRect(0, 0, 348, 861); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(247,244,236,.55)'; g.fillRect(0, 262, 348, 470); g.globalCompositeOperation = 'destination-in'; g.drawImage(IMG['golden-open'], 0, 0); });
    const s = made(52, 110, (g) => { g.drawImage(IMG.golden, 9, 12, 34, 86); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a2f12'; g.fillRect(0, 0, 52, 110); });
    IMG.shadow = made(208, 440, (g) => { g.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]]) { g.globalAlpha = .3; g.drawImage(s, x, y, 208, 440); } });
  }

  /* c: canvas, W x H: size, bh: bottle height, u: one photo pixel, cx/cy: bottle centre */
  const word = (v, o = {}) => { const { c, W, cx, cy, bh } = v, z = Math.min(W * .92, bh * 1.5) / 430; c.save(); c.translate(cx + (o.x || 0), cy + bh * .02 + (o.y || 0)); c.scale(z, z); c.translate(-215, -42); c.globalAlpha = o.a ?? 1; c.fillStyle = RED; c.fill(WORD, 'evenodd'); c.restore(); };
  const ground = (v, y = v.cy + v.bh / 2, k = 1, a = .3) => { const { c, cx, bh } = v; c.save(); c.translate(cx, y); c.scale(1, .13); const r = bh * .3 * k, q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(90,58,20,${a})`); q.addColorStop(1, 'rgba(90,58,20,0)'); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
  function bottle(v, o = {}) {
    const { c, u } = v, x = o.x ?? v.cx, y = o.y ?? v.cy, k = u * (o.s || 1), cap = o.cap;
    c.save(); c.globalAlpha = o.a ?? 1; c.translate(x, y); c.rotate(o.r || 0); c.scale(k * (o.sx || 1), k * (o.sy || 1)); c.translate(-174, -430.5);
    if (cap) {
      if (cap.pump !== false) c.drawImage(IMG.pump, 123.5, 131 + (cap.press || 0) * 13, 101, 225);
      c.drawImage(IMG[o.img || 'golden-open'], 0, 0);
      if (o.inside) o.inside(c);
      c.save(); c.translate(174 + cap.x, 118 + cap.y); c.rotate(cap.r || 0); c.globalAlpha = (o.a ?? 1) * (cap.a ?? 1); c.drawImage(IMG.cap, -174, -118); c.restore();
    } else c.drawImage(IMG[o.img || 'golden'], 0, 0, 348, 861);
    c.restore();
  }
  const pin = (v, a, b) => { if (v.k1 !== a + b) { v.k1 = a + b; v.el.querySelector('.a small').textContent = a; v.el.querySelector('.a strong').textContent = b; } };
  const FIVE = [['golden', '[01] SIGNATURE', 'GOLDEN VANILLA', '#ECE1C9'], ['ruby', '[02] SPICY', 'RUBY SPICE', '#F0CDC3'], ['azure', '[03] CITRUS', 'AZURE CITRUS', '#C9DCEB'], ['emerald', '[04] WOODY', 'EMERALD WOODS', '#CBE2CF'], ['violet', '[05] FLORAL', 'VELVET ORCHID', '#DDCFEC']];

  // fill-demo.js (loaded first on fill-demo.html) brings its own list of views and uses the same tools
  const FROM = window.SPOT_RECIPES ? window.SPOT_FROM || 29 : window.SPOT_VIEWS ? 10 : 0;
  const VIEWS = window.SPOT_VIEWS ? window.SPOT_VIEWS({ TAU, cl, ss, rg, mix, out, rnd, bounce, IMG, NOTE, made, PUFF, DROP, word, ground, pin, FIVE }) : [
    ['Spray', 'The cap lifts, the pump presses and a soft mist comes out.', 5.6, (v, t) => {
      const { c, bh, u, cx, cy } = v, e = ss(rg(t, .2, 1.1)) * (1 - ss(rg(t, 4.5, 5.4))), press = ss(rg(t, 1.35, 1.5)) * (1 - ss(rg(t, 2.6, 2.8))), rot = -.15 * e, x = cx - bh * .06 * e, y = cy + bh * .05 * e;
      word(v); ground(v, cy + bh * .52, 1, .28 * (1 - e * .4));
      bottle(v, { x, y, r: rot, s: 1 - .07 * e, cap: { x: -70 * e, y: -128 * e, r: -.3 * e, press } });
      const k = u * (1 - .07 * e), nx = 22 * k, ny = (158 - 430.5) * k, x0 = x + nx * Math.cos(rot) - ny * Math.sin(rot), y0 = y + nx * Math.sin(rot) + ny * Math.cos(rot);
      for (let i = 0; i < 120; i++) { const a = t - 1.45 - i / 120 * 1.2; if (a < 0) continue; const l = 1.5 + rnd(i, 1) * 1.3; if (a > l) continue; const d = -.2 + (rnd(i, 2) - .5) * .34, s = bh * (.32 + rnd(i, 3) * .34) * (1 - Math.exp(-a * 2.6)), r = bh * (.014 + (.07 + rnd(i, 4) * .09) * (1 - Math.exp(-a * 2.2))); c.globalAlpha = Math.min(1, a * 12) * (1 - a / l) ** 1.3 * .62; c.save(); c.translate(x0 + Math.cos(d) * s + a * bh * .03, y0 + Math.sin(d) * s); c.rotate(i + a * .4); c.drawImage(PUFF[i % 3], -r, -r, r * 2, r * 2); c.restore(); }
      for (let i = 0; i < 260; i++) { const a = t - 1.45 - i / 260 * 1.2, l = .5 + rnd(i, 6) * .9; if (a < 0 || a > l) continue; const d = -.2 + (rnd(i, 7) - .5) * .5, s = bh * (.25 + rnd(i, 8) * .55) * (1 - Math.exp(-a * 2.4)); c.globalAlpha = (1 - a / l) * .85; c.fillStyle = i % 3 ? '#c98a2b' : '#fffaf0'; c.beginPath(); c.arc(x0 + Math.cos(d) * s, y0 + Math.sin(d) * s + a * a * bh * .09, .6 + rnd(i, 9) * 1.2, 0, TAU); c.fill(); }
    }],

    ['Silk ribbon', 'A gold satin ribbon winds around the bottle, front and back.', 6.4, (v, t) => {
      const { c, W, bh, cx, cy } = v, to = ss(rg(t, .2, 2.8)), from = ss(rg(t, 4.3, 6.2)), S = 170, L = 9, bw = bh * 348 / 861, wid = bh * .105;
      const at = (q) => { const th = q * TAU * 1.25 + .59, m = Math.abs(q - .5) * 2, R = bw * .66 + W * .75 * m ** 7; return [cx + Math.cos(th) * R, cy - bh * .3 + q * bh * .72 + Math.sin(th) * bh * .03, Math.sin(th), th]; };
      const band = (front) => { c.lineWidth = .8;
        for (let i = 0; i < S; i++) { const q = i / S; if (q < from || q > to) continue; const a = at(q), b = at((i + 1) / S); if ((a[2] > 0) !== front) continue; const wd = (k) => wid * Math.max(.02, Math.min(1, (to - k) * 7, from ? (k - from) * 7 : 1)), w = wd(q), w2 = wd(q + 1 / S), lit = .5 + .5 * Math.cos(a[3] - 1.1 + Math.sin(t) * .3);
          for (let j = 0; j < L; j++) { const f = (j + .5) / L - .5, f0 = j / L - .5, f1 = (j + 1) / L - .5, sh = cl(lit * .75 + .25 * Math.sin(f * 7 + a[3] * 2 + t) + (front ? .12 : -.22)); c.fillStyle = c.strokeStyle = `rgb(${mix(146, 255, sh) | 0},${mix(92, 226, sh) | 0},${mix(24, 150, sh) | 0})`; c.beginPath(); c.moveTo(a[0], a[1] + f0 * w); c.lineTo(b[0], b[1] + f0 * w2); c.lineTo(b[0], b[1] + f1 * w2); c.lineTo(a[0], a[1] + f1 * w); c.closePath(); c.fill(); c.stroke(); } } };
      word(v); ground(v); band(false); bottle(v, { r: Math.sin(t / 6.4 * TAU) * .02 }); band(true);
      for (let i = 0; i < 26; i++) { const a = (t * .3 + rnd(i, 1)) % 1; c.globalAlpha = Math.sin(a * Math.PI) * to * (1 - from); c.fillStyle = '#d99a2c'; c.beginPath(); c.arc(cx + (rnd(i, 2) - .5) * bw * 2.6, cy + (rnd(i, 3) - .5) * bh - a * 30, 1 + rnd(i, 4) * 1.8, 0, TAU); c.fill(); }
    }],

    ['Orbiting notes', 'The perfume ingredients circle the bottle.', 8, (v, t) => {
      const { c, W, bh, cx, cy } = v, R = Math.min(W * .4, bh * .52), list = NOTE.map((k, i) => { const a = i / 8 * TAU + t / 8 * TAU; return { k, i, a, z: Math.sin(a) }; }).sort((a, b) => a.z - b.z);
      const put = (n) => { const m = IMG[n.k], s = bh * .2 * (.78 + .3 * n.z), h = s * m.height / m.width, x = cx + Math.cos(n.a) * R, y = cy + bh * .2 + n.z * bh * .13 + Math.cos(n.a) * bh * .1 + Math.sin(n.a * 2 + n.i) * 5; c.save(); c.globalAlpha = n.z < 0 ? .75 + .25 * (1 + n.z) : 1; c.translate(x, y); c.rotate(Math.sin(n.a + n.i) * .5); c.drawImage(m, -s / 2, -h / 2, s, h); c.restore(); };
      word(v); ground(v); list.filter((n) => n.z < 0).forEach(put); bottle(v, { y: cy + Math.sin(t / 8 * TAU * 2) * 5 }); list.filter((n) => n.z >= 0).forEach(put);
    }],

    ['Colour change', 'All five perfumes, one after another, with their own background.', 9, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, D = 1.8, i = Math.min(4, t / D | 0), f = t - i * D, e = ss(rg(f, 1.05, 1.75)), n = (i + 1) % 5;
      c.fillStyle = FIVE[i][3]; c.fillRect(0, 0, W, H); c.fillStyle = FIVE[n][3]; c.beginPath(); c.arc(cx, cy, Math.hypot(W, H) * .52 * e, 0, TAU); c.fill();
      word(v); ground(v, undefined, 1, .3 * Math.abs(1 - 2 * e));
      bottle(v, { img: FIVE[i][0], x: cx - W * .85 * e, r: -.5 * e }); if (e > 0) bottle(v, { img: FIVE[n][0], x: cx + W * .85 * (1 - e), r: .5 * (1 - e) });
      pin(v, ...FIVE[e > .5 ? n : i].slice(1, 3));
    }],

    ['Filling up', 'Golden perfume pours into an empty bottle, then the cap drops on.', 6.6, (v, t) => {
      const { c, bh, u, cx, cy } = v, f = ss(rg(t, .7, 3.6)), empty = ss(rg(t, 5.9, 6.5)), lv = mix(738, 288, f), y0 = cy - bh / 2;
      word(v); ground(v); const capY = t < 5.9 ? mix(-520, 0, bounce(rg(t, 3.9, 4.8))) : mix(0, -520, ss(rg(t, 5.9, 6.6)));
      bottle(v, { img: 'empty', cap: { x: 0, y: capY, pump: false, a: capY < -480 ? 0 : 1 }, inside: (g) => {
        g.save(); g.globalAlpha = 1 - empty; g.beginPath(); g.moveTo(-5, 870); g.lineTo(-5, lv); const w = 9 * Math.sin(Math.PI * rg(t, .6, 4.4)); for (let x = 0; x <= 350; x += 10) g.lineTo(x, lv + Math.sin(x * .035 + t * 7) * w + Math.sin(x * .06 - t * 5) * w * .5); g.lineTo(355, 870); g.closePath(); g.clip(); g.drawImage(IMG['golden-open'], 0, 0); g.restore();
        g.drawImage(IMG['golden-open'], 38, 411, 272, 255, 38, 411, 272, 255);     // the label keeps its colour
        for (let i = 0; i < 22; i++) { const a = (t * .55 + rnd(i, 1)) % 1, y = mix(730, lv + 20, a); if (t < 1.2 || t > 4.6 || lv > 700) continue; const x = i % 2 ? 16 + rnd(i, 2) * 14 : 320 + rnd(i, 2) * 12; g.globalAlpha = .7 * Math.sin(a * Math.PI); g.strokeStyle = '#fff3cf'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 3 + rnd(i, 3) * 4, 0, TAU); g.stroke(); }
      } });
      const s = ss(rg(t, .35, .75)), z = ss(rg(t, 3.2, 3.55)), top = y0 + mix(-90, 246, z) * u, end = y0 + mix(-90, 250, s) * u;
      if (end - top > 1) { const q = c.createLinearGradient(cx - 7, 0, cx + 7, 0); q.addColorStop(0, '#b36f0c'); q.addColorStop(.35, '#ffd27a'); q.addColorStop(1, '#c47d12'); c.fillStyle = q; c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(cx - 4.5 - Math.sin(k * .9 - t * 16), mix(top, end, k / 12)); for (let k = 12; k >= 0; k--) c.lineTo(cx + 4.5 + Math.sin(k * .8 - t * 14), mix(top, end, k / 12)); c.fill(); }
    }],

    ['Splash', 'The bottle drops into a pool of perfume and throws up gold drops.', 5.4, (v, t) => {
      const { c, H, bh, cx, cy } = v, hit = .85, a = t - hit, fy = cy + bh * .46, up = ss(rg(t, 4.4, 5.3)), y = a < 0 ? mix(-bh * .7, cy, (t / hit) ** 2) : cy + Math.sin(Math.min(a, 2.4) * 7) * 16 * Math.exp(-a * 2.6) - up * (cy + bh * .7);
      const pool = ss(rg(t, 0, .5)) * (1 - ss(rg(t, 4.6, 5.3))) * (1 + .18 * out(a)); word(v);
      c.save(); c.translate(cx, fy); c.scale(1, .2); const R = bh * .44 * pool; if (R > 1) { const q = c.createRadialGradient(-R * .2, -R * .3, 0, 0, 0, R); q.addColorStop(0, '#ffd98a'); q.addColorStop(.6, '#eda62d'); q.addColorStop(1, '#c47f16'); c.fillStyle = q; c.beginPath(); for (let k = 0; k <= 60; k++) { const h = k / 60 * TAU; c.lineTo(Math.cos(h) * R * (1 + .025 * Math.sin(h * 5 + t * 2)), Math.sin(h) * R * (1 + .04 * Math.sin(h * 3 - t * 2))); } c.fill();
        if (a > 0) for (let k = 0; k < 4; k++) { const p = (a - k * .22) / 1.7; if (p > 0 && p < 1) { c.strokeStyle = `rgba(255,243,205,${(1 - p) * .9})`; c.lineWidth = 5 * (1 - p) + 1; c.beginPath(); c.arc(0, 0, R * (.35 + .62 * out(p)), 0, TAU); c.stroke(); } } } c.restore();
      const drops = (front) => { if (a <= 0) return; for (let i = 0; i < 110; i++) { const h = rnd(i, 1) * TAU; if ((Math.sin(h) > 0) !== front) continue; const vy = -bh * (.9 + rnd(i, 2) * 1.5), g = bh * 3.4, x = cx + Math.cos(h) * bh * (.17 + a * (.12 + rnd(i, 3) * .42)), yy = fy + Math.sin(h) * bh * .05 + vy * a + g * a * a / 2; if (yy > fy + bh * .06) continue; const r = bh * (.006 + rnd(i, 4) ** 3 * .028), sp = Math.min(1.7, 1 + Math.abs(vy + g * a) / bh * .3); c.drawImage(DROP, x - r, yy - r * sp, r * 2, r * 2 * sp); } };
      drops(false); c.save(); c.beginPath(); c.rect(0, 0, v.W, a > 0 && up < .02 ? fy + bh * .035 : H); c.clip(); bottle(v, { y }); c.restore(); drops(true);
    }],

    ['Falling letters', "The letters of d'eshme drop in, then the bottle rises and catches the light.", 6, (v, t) => {
      const { c, W, H, bh, cx, cy, u } = v, z = Math.min(W * .92, bh * 1.5) / 430, back = ss(rg(t, 5.2, 5.9)), e = out(rg(t, 1.3, 2.3)) * (1 - back);
      CUTS.slice(0, 7).forEach((x, i) => { const f = bounce(rg(t, .1 + i * .11, .95 + i * .11)), dy = mix(-(cy + 90), 0, f) + ss(rg(t, 5.1 + i * .05, 5.6 + i * .05)) * H * .8; c.save(); c.translate(cx, cy + bh * .02 + dy); c.scale(z, z); c.translate(-215, -42); c.beginPath(); c.rect(x, -4, CUTS[i + 1] - x, 94); c.clip(); c.fillStyle = RED; c.fill(WORD, 'evenodd'); c.restore(); });
      const y = mix(H + bh * .6, cy, e); ground(v, undefined, 1, .3 * ss(rg(e, .8, 1))); bottle(v, { y });
      const s = rg(t, 2.6, 3.7); if (s > 0 && s < 1) { const L = v.shine || (v.shine = made(348, 861, () => 0)), g = L.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 348, 861); g.drawImage(IMG.golden, 0, 0); g.globalCompositeOperation = 'source-in'; const x = mix(-350, 700, ss(s)), q = g.createLinearGradient(x - 110, 0, x + 110, 80); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 348, 861); c.drawImage(L, cx - 174 * u, y - bh / 2, 348 * u, bh); }
    }],

    ['Sunlight', 'Window light moves across the wall and the shadow turns with it.', 8, (v, t) => {
      const { c, W, H, bh, u, cx, cy } = v, s = Math.sin(t / 8 * TAU), base = cy + bh * .47;
      c.fillStyle = '#d9c49c'; c.fillRect(0, 0, W, H); c.save(); c.transform(1, 0, -.32 - s * .12, 1, W * .16 + s * W * .3, 0); c.fillStyle = '#f6ecd4';
      for (let i = -1; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(W * .2 + i * W * .46, H * (.05 + j * .31), W * .41, H * .285); c.restore();
      c.fillStyle = 'rgba(160,118,60,.16)'; c.fillRect(0, base - bh * .12, W, H); word(v);
      c.save(); c.translate(cx, base); c.transform(1, 0, s * 1.15, .62 - .12 * Math.abs(s), 0, 0); c.globalAlpha = .42; c.drawImage(IMG.shadow, -bh * .29, -bh * 1.09, bh * .58, bh * 1.2); c.restore();
      const gx = cx - s * bh * .34, q = c.createRadialGradient(0, 0, 0, 0, 0, bh * .26); q.addColorStop(0, 'rgba(255,176,40,.75)'); q.addColorStop(1, 'rgba(255,176,40,0)'); c.save(); c.translate(gx, base - bh * .03); c.scale(1, .26); c.fillStyle = q; c.fillRect(-bh * .3, -bh * .3, bh * .6, bh * .6); c.restore();
      ground(v, base + bh * .02, .9, .45); bottle(v);
    }],

    ['Carousel', 'All five bottles turn on a ring; the front one shows its name.', 9, (v, t) => {
      const { c, W, bh, cx, cy } = v, D = 1.8, i = Math.min(4, t / D | 0), p = i + ss(rg(t - i * D, .85, 1.75)), R = Math.min(W * .34, bh * .5);
      word(v, { y: -bh * .02 }); const all = FIVE.map((f, k) => { const a = (k - p) / 5 * TAU; return { f, z: Math.cos(a), x: Math.sin(a) }; }).sort((a, b) => a.z - b.z);
      all.forEach(({ f, z, x }) => { const s = .5 + .4 * (z + 1) / 2, y = cy + bh * (.06 + z * .1 - (1 - s) * .12); ground({ ...v, cx: cx + x * R }, y + bh * s / 2, s, .3); bottle(v, { img: f[0], x: cx + x * R, y, s }); });
      pin(v, ...FIVE[Math.round(p) % 5].slice(1, 3));
    }],

    ['Gold dust', 'Gold dust flies in, becomes the bottle, and blows away again.', 7, (v, t) => {
      const { c, W, H, bh, u, cx, cy } = v, solid = ss(rg(t, 2.1, 2.9)) * (1 - ss(rg(t, 4.7, 5.3))), P = BOTTLE_POINTS, z = Math.max(2, bh * .0085); word(v); ground(v, undefined, 1, .3 * solid);
      for (let i = 0; i < P.length; i += 3) { const k = i / 3, X = cx + (P[i] - 174) * u, Y = cy + (P[i + 1] - 430.5) * u, a = out(rg(t, rnd(k, 1) * .9, 1.5 + rnd(k, 1) * .9)), dl = P[i + 1] / 861 * .5 + rnd(k, 2) * .4, b = rg(t, 4.7 + dl, 6 + dl), w = 1 - a, sw = rnd(k, 3) * TAU + w * 4;
        const x = X + Math.cos(sw) * w * W * .75 + b * b * W * (.5 + rnd(k, 4) * .6) + Math.sin(b * 5 + k) * b * 24, y = Y + Math.sin(sw) * w * H * .5 - b * bh * (.1 + rnd(k, 5) * .35), al = Math.min(1, a * 2.2) * (1 - b) * (1 - solid * .98); if (al < .02) continue;
        const col = P[i + 2], m = Math.max(w, b) ** .35; c.globalAlpha = al; c.fillStyle = `rgb(${mix((col >> 8) * 17, 214, m) | 0},${mix((col >> 4 & 15) * 17, 146, m) | 0},${mix((col & 15) * 17, 40, m) | 0})`; const s = z * (1.1 - .45 * m); c.fillRect(x - s / 2, y - s / 2, s, s); }
      if (solid > 0) bottle(v, { a: solid });
    }],
  ];

  document.getElementById('nav').innerHTML = VIEWS.map((_, i) => `<a href="#v${i + 1 + FROM}" aria-label="View ${i + 1 + FROM}">${i + 1 + FROM}</a>`).join('');
  document.getElementById('views').innerHTML = VIEWS.map(([n, d], i) => `<article id="v${i + 1 + FROM}"><div class="cap"><b>${i + 1 + FROM}</b><div><h2>${n}</h2><p>${d}</p></div></div><div class="stage"><canvas></canvas><div class="pin a"><small>[01] SIGNATURE</small><strong>GOLDEN VANILLA</strong></div><div class="pin z"><small>[02] FLORAL</small><strong>VELVET ORCHID</strong></div></div></article>`).join('');
  const nav = [...document.querySelectorAll('nav a')], S = [...document.querySelectorAll('.stage')].map((el, i) => ({ el, i, t: 0, on: false, cv: el.firstChild, c: el.firstChild.getContext('2d') }));
  (FROM > 10 ? S.map((_, i) => i) : FROM ? [2] : [3, 8]).forEach((i) => S[i].el.querySelector('.z').remove());      // these two show every name in the top line

  function draw(v, t) {
    const d = Math.min(devicePixelRatio || 1, 2), W = v.cv.clientWidth, H = v.cv.clientHeight; if (v.W !== W || v.H !== H || v.d !== d) { v.W = W; v.H = H; v.d = d; v.cv.width = W * d; v.cv.height = H * d; }
    v.bh = Math.min(H * .62, W * 1.12); v.u = v.bh / 861; v.cx = W / 2; v.cy = H * .5; v.c.setTransform(d, 0, 0, d, 0, 0); v.c.globalAlpha = 1; v.c.fillStyle = BG; v.c.fillRect(0, 0, W, H); VIEWS[v.i][3](v, t % VIEWS[v.i][2]); v.c.globalAlpha = 1;
  }
  ready.then(() => {
    prepare();
    if (/[?&]rec/.test(location.search)) { document.body.className = 'rec'; window.demo = { len: VIEWS.map((x) => x[2]), show: (i) => S.forEach((s, j) => s.el.parentNode.classList.toggle('show', i === j)), draw: (i, t) => draw(S[i], t) }; return; }
    if (calm) { const still = () => S.forEach((v) => draw(v, FROM ? VIEWS[v.i][2] * .8 : [2.4, 3.4, 2, .5, 5.3, 3.2, 4.4, 1, .5, 3.6][v.i])); still(); addEventListener('resize', still); return; }
    S.forEach((v) => (v.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.on) v.t = 0; v.on = e.isIntersecting; }, { threshold: .15 })).observe(v.el));
    S.forEach((v) => { draw(v, 0); v.el.onclick = () => { v.t = 0; }; });
    let shown = -1, last = 0; requestAnimationFrame(function f(ms) { const dt = Math.min(.05, (ms - last) / 1000); last = ms; let best = 0, near = 1e9;
      S.forEach((v) => { if (!v.on) return; v.t += dt; draw(v, v.t); const r = v.el.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (q < near - 1) { near = q; best = v.i; } });
      if (best !== shown) { shown = best; nav.forEach((a, i) => a.classList.toggle('on', i === best)); const bar = nav[0].parentNode; bar.scrollLeft = nav[best].offsetLeft - bar.clientWidth / 2 + 22; } requestAnimationFrame(f); });
  });
})();
