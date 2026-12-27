/* Views 11 to 29: the bottle is filled in nineteen different ways. Runs on the tools of spotlight-demo.js.
   Heights inside the bottle are in pixels of the bottle photo (348 x 861): mouth 246, full 288, bottom 738. */
window.SPOT_VIEWS = ({ TAU, cl, ss, rg, mix, out, rnd, bounce, IMG, NOTE, made, PUFF, DROP, word, ground, pin, FIVE }) => {
  const LOW = 742, TOP = 288, lvl = (f) => mix(LOW, TOP, f);
  const INK = { golden: ['#b36f0c', '#ffd27a', '#c47d12'], ruby: ['#8d0c14', '#ff7a72', '#b0121c'], azure: ['#0f3f9c', '#7db4ff', '#1b56c4'], emerald: ['#0a5a3a', '#6fdca6', '#0f7a4e'], violet: ['#42158a', '#b78bff', '#5a22b4'] };
  const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
  const bead = (k) => k === 'golden' ? DROP : once('d' + k, () => made(48, 48, (g) => { const q = g.createRadialGradient(17, 15, 1, 24, 24, 22); q.addColorStop(0, '#fff'); q.addColorStop(.3, INK[k][1]); q.addColorStop(1, INK[k][0]); g.fillStyle = q; g.beginPath(); g.arc(24, 24, 22, 0, TAU); g.fill(); }));
  // the bottle without its label: the row of liquid above the label, stretched down over it
  const plain = (src) => once(src + 'plain', () => made(348, 861, (g) => { g.drawImage(IMG[src], 0, 0); g.drawImage(IMG[src], 28, 388, 292, 6, 28, 394, 292, 286); g.globalCompositeOperation = 'destination-in'; g.drawImage(IMG[src], 0, 0); }));

  /* the glass. lv: liquid height, surf(x): shape of the surface, la: liquid opacity, cap: cap height (0 = closed) */
  function glass(v, o = {}) {
    const { c, u } = v, k = u * (o.s || 1);
    c.save(); c.globalAlpha = o.a ?? 1; c.translate(o.x ?? v.cx, o.y ?? v.cy); c.rotate(o.r || 0); c.scale(k * (o.sx || 1), k * (o.sy || 1)); c.translate(-174, -430.5);
    c.drawImage(o.plain ? plain('empty') : IMG.empty, 0, 0);
    for (const p of o.fill || [{ lv: o.lv ?? LOW }]) { if (p.lv >= LOW - 1 && !p.surf) continue; c.save(); c.globalAlpha = (o.a ?? 1) * (o.la ?? 1) * (p.a ?? 1); const f = p.surf || o.surf; c.beginPath(); c.moveTo(-2, 800); for (let x = -2; x <= 352; x += 10) c.lineTo(x, Math.max(262, p.lv + (f ? f(x) : 0))); c.lineTo(352, 800); c.closePath(); c.clip(); const m = p.img || 'golden-open'; c.drawImage(o.plain ? plain(m) : IMG[m], 0, 0, 348, 861); c.restore(); }
    if (o.pre) { c.save(); o.pre(c); c.restore(); }
    if (!o.plain) c.drawImage(IMG['golden-open'], 38, 411, 272, 255, 38, 411, 272, 255);
    if (o.post) { c.save(); o.post(c); c.restore(); }
    const h = o.cap ?? 0; if (h > -520) { c.globalAlpha = (o.a ?? 1) * rg(h, -520, -400); c.drawImage(IMG.cap, 0, h); }
    c.restore();
  }
  const off = (t, L) => ss(rg(t, L - .75, L - .08));                       // the end of a loop: cap off, liquid gone
  const shut = (t, L, at) => ({ cap: t < L - .75 ? mix(-520, 0, bounce(rg(t, at, at + .85))) : mix(0, -520, off(t, L)), la: 1 - off(t, L) });
  const ripple = (t, a) => (x) => (Math.sin(x * .035 + t * 7) + .5 * Math.sin(x * .06 - t * 5)) * a;
  const mouth = (v) => v.cy + (244 - 430.5) * v.u;
  function pour(v, pts, wid, k, t) {                                        // a stream along points
    const { c } = v; c.lineCap = c.lineJoin = 'round'; INK[k].forEach((col, j) => { c.strokeStyle = col; c.lineWidth = wid * [1, .34, .5][j]; if (j === 2) return; c.beginPath(); pts.forEach(([x, y], i) => c.lineTo(x + Math.sin(i * .9 - t * 15) * wid * .1 - (j ? wid * .14 : 0), y)); c.stroke(); });
  }
  const line = (x0, y0, x1, y1, n = 14) => Array.from({ length: n + 1 }, (_, i) => [mix(x0, x1, i / n), mix(y0, y1, i / n)]);
  const inner = (g, lv, k = 'golden', w = 9) => { if (lv < 262) return; g.globalAlpha = .85; g.strokeStyle = INK[k][2]; g.lineWidth = w; g.beginPath(); g.moveTo(174, 250); g.lineTo(174, lv + 8); g.stroke(); };
  const bubbles = (g, t, lv, n = 22, a = 1) => { g.strokeStyle = '#fff3cf'; g.lineWidth = 2; for (let i = 0; i < n; i++) { const q = (t * (.4 + rnd(i, 5) * .4) + rnd(i, 1)) % 1, y = mix(730, lv + 14, q); if (lv > 690) return; const low = i % 3 === 0; g.globalAlpha = a * .75 * Math.sin(q * Math.PI); g.beginPath(); g.arc(low ? 40 + rnd(i, 2) * 268 : i % 2 ? 14 + rnd(i, 2) * 18 : 318 + rnd(i, 2) * 16, y, 2.5 + rnd(i, 3) * 4.5, 0, TAU); g.stroke(); } };
  const tear = (v, x, y, r, k = 'golden', st = 1) => { const { c } = v; c.fillStyle = INK[k][2]; c.beginPath(); c.moveTo(x, y - r * 2.3 * st); c.quadraticCurveTo(x + r * .35, y - r, x + r * .92, y - r * .25); c.lineTo(x - r * .92, y - r * .25); c.quadraticCurveTo(x - r * .35, y - r, x, y - r * 2.3 * st); c.fill(); c.drawImage(bead(k), x - r * 1.07, y - r * 1.07, r * 2.14, r * 2.14); };

  // recipe-demo.js (loaded before this file on recipe-demo.html) uses the same glass, pouring and bubbles for its own views
  if (window.SPOT_RECIPES) return window.SPOT_RECIPES({ plain, once, TAU, cl, ss, rg, mix, out, rnd, bounce, IMG, NOTE, made, PUFF, DROP, word, ground, pin, INK, LOW, TOP, glass, ripple, mouth, pour, line, inner, bubbles, tear });

  return [
    ['Drop by drop', 'Big golden drops fall in one at a time; the level jumps with each one.', 6.2, (v, t) => {
      const N = 6, my = mouth(v), r = v.bh * .026; let f = 0, amp = 0; for (let i = 0; i < N; i++) { const a = t - .75 - i * .5; if (a > 0) { f += ss(rg(a, 0, .4)) / N; amp += 15 * Math.exp(-a * 3.4); } }
      word(v); ground(v); glass(v, { lv: lvl(f), surf: ripple(t, Math.min(14, amp)), ...shut(t, 6.2, 3.95) });
      for (let i = 0; i < N; i++) { const a = t - .3 - i * .5; if (a > 0 && a < .45) { v.c.save(); v.c.beginPath(); v.c.rect(0, 0, v.W, my + 3); v.c.clip(); tear(v, v.cx, mix(-r * 2, my + r * 3, (a / .45) ** 2), r); v.c.restore(); } const b = t - .73 - i * .5; if (b > 0 && b < .45) for (let j = 0; j < 8; j++) { const x = v.cx + (j - 3.5) * v.bh * .05 * b * 2.2, y = my - Math.sin(b / .45 * Math.PI) * v.bh * (.03 + rnd(j, i) * .06), q = r * .22; v.c.drawImage(DROP, x - q, y - q, q * 2, q * 2); } }
    }],

    ['Whirlpool', 'The perfume spins up from the bottom like a whirlpool, then goes calm.', 6, (v, t) => {
      const f = ss(rg(t, .2, 3)), sp = ss(rg(t, .1, .8)) * (1 - ss(rg(t, 2.7, 4))), lv = lvl(f);
      word(v); ground(v); glass(v, { r: Math.sin(t * 13) * .008 * sp, lv, surf: (x) => sp * (120 * Math.exp(-(((x - 174 - Math.sin(t * 9) * 16) / 62) ** 2)) - 26 + 10 * Math.sin(x * .03 + t * 11)), ...shut(t, 6, 3.7),
        pre: (g) => { g.beginPath(); g.rect(10, lv + 20, 328, Math.max(0, 730 - lv - 20)); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = mix(lv + 30, 725, i / 25), R = 155 * (.75 + .25 * Math.sin(i * 1.7)), a = t * 10 + i * .75; g.globalAlpha = sp * .6; g.strokeStyle = i % 2 ? '#fff0bd' : '#b8730f'; g.lineWidth = 2 + rnd(i, 1) * 4; g.beginPath(); g.ellipse(174, y, R, 17, 0, a, a + 1.5); g.stroke(); } } });
    }],

    ['Five colours', 'One bottle, five perfumes: each new colour rises and pushes the last one out.', 9, (v, t) => {
      const D = 1.8, i = Math.min(4, t / D | 0), n = (i + 1) % 5, f = ss(rg(t - i * D, .5, 1.7)), lv = mix(LOW + 30, 250, f);
      word(v); ground(v); glass(v, { fill: [{ img: FIVE[i][0], lv: 262 }, { img: FIVE[n][0], lv, surf: ripple(t, 13 * Math.sin(Math.PI * f)) }], pre: (g) => bubbles(g, t, Math.min(lv, 680), 26, Math.sin(Math.PI * f)) });
      pin(v, ...FIVE[f > .5 ? n : i].slice(1, 3));
    }],

    ['Colour layers', 'Five colours settle in layers, then melt together into gold.', 7.4, (v, t) => {
      const K = ['violet', 'azure', 'emerald', 'ruby', 'golden'], D = .62, blend = ss(rg(t, 3.7, 4.9)), h = (LOW - TOP) / 5, my = mouth(v), fill = [];
      for (let i = 4; i >= 0; i--) { const f = ss(rg(t, .35 + i * D, .35 + (i + 1) * D)); if (f > 0 && blend < 1) fill.push({ img: K[i], lv: LOW - (i + f) * h, surf: ripple(t + i, 5 + blend * 26) }); }
      fill.push({ img: 'golden-open', lv: TOP, a: blend, surf: ripple(t, 4 * (1 - rg(t, 4.6, 5.4))) }); const i = Math.floor((t - .35) / D);
      word(v); ground(v); if (i >= 0 && i < 5) pour(v, line(v.cx, -10, v.cx, my + 3), v.bh * .022, K[i], t);
      glass(v, { fill, ...shut(t, 7.4, 4.9), pre: (g) => { if (i >= 0 && i < 5) inner(g, LOW - (t - .35) / D * h, K[i]); } });
    }],

    ['Notes go in', 'Flower, spice, wood and orange drop into the bottle and turn into perfume.', 6.8, (v, t) => {
      const N = 7, my = mouth(v); let f = 0, amp = 0; for (let i = 0; i < N; i++) { const a = t - .95 - i * .45; if (a > 0) { f += ss(rg(a, 0, .45)) / N; amp += 13 * Math.exp(-a * 3); } }
      word(v); ground(v); glass(v, { lv: lvl(f), surf: ripple(t, Math.min(13, amp)), pre: (g) => bubbles(g, t, lvl(f), 34, 1 - rg(t, 4.6, 5.4)), ...shut(t, 6.8, 4.4) });
      const { c } = v; c.save(); c.beginPath(); c.rect(0, 0, v.W, my + 4); c.clip();
      for (let i = 0; i < N; i++) { const a = rg(t, .1 + i * .45, .98 + i * .45); if (a <= 0 || a >= 1) continue; const m = IMG[NOTE[i]], s = v.bh * mix(.27, .07, ss(rg(a, .3, 1))), x = v.cx + (i % 2 ? 1 : -1) * v.W * .3 * (1 - ss(a * 1.12)), y = mix(-s, my + s * .6, a * a * .75 + a * .25); c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * a * 5 + i); c.drawImage(m, -s / 2, -s * m.height / m.width / 2, s, s * m.height / m.width); c.restore(); } c.restore();
    }],

    ['Dropper', 'A glass dropper comes down, gives a few squeezes and leaves.', 7, (v, t) => {
      const { c, cx, bh, u } = v, my = mouth(v), inn = ss(rg(t, .1, .9)) - ss(rg(t, 3.9, 4.6)); let f = 0, sq = 0, amp = 0; for (let i = 0; i < 5; i++) { const a = t - 1 - i * .55; sq += Math.sin(Math.PI * rg(a, 0, .4)); if (a > .35) { f += ss(rg(a, .35, .8)) / 5; amp += 12 * Math.exp(-(a - .35) * 3); } }
      word(v); ground(v); glass(v, { lv: lvl(f), surf: ripple(t, Math.min(12, amp)), ...shut(t, 7, 4.7) });
      const tip = mix(-bh * .1, my - bh * .035, inn), z = bh * .001, y = (n) => tip - n * z; if (inn > 0) {
        for (let i = 0; i < 5; i++) { const a = t - 1.2 - i * .55; if (a > 0 && a < .26) { c.save(); c.beginPath(); c.rect(0, 0, v.W, my + 3); c.clip(); tear(v, cx, tip + 6 * z + (a / .26) ** 2 * bh * .07, bh * .013); c.restore(); } }
        const tube = () => { c.beginPath(); c.moveTo(cx - 5 * z, y(0)); c.lineTo(cx - 6 * z, y(40)); c.quadraticCurveTo(cx - 22 * z, y(55), cx - 22 * z, y(80)); c.lineTo(cx - 22 * z, y(240)); c.lineTo(cx + 22 * z, y(240)); c.lineTo(cx + 22 * z, y(80)); c.quadraticCurveTo(cx + 22 * z, y(55), cx + 6 * z, y(40)); c.lineTo(cx + 5 * z, y(0)); c.closePath(); };
        c.save(); tube(); c.fillStyle = '#ffffff99'; c.fill(); c.clip(); const g = c.createLinearGradient(cx - 22 * z, 0, cx + 22 * z, 0); INK.golden.forEach((k, i) => g.addColorStop([0, .35, 1][i], k)); c.fillStyle = g; const h = mix(215, 45, f); c.fillRect(cx - 30 * z, y(h), 60 * z, h * z + 2); c.restore(); tube(); c.strokeStyle = '#7d6a4a'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#ffffffb0'; c.fillRect(cx - 15 * z, y(225), 5 * z, 140 * z);
        c.fillStyle = '#c89a4b'; c.fillRect(cx - 36 * z, y(275), 72 * z, 42 * z); c.fillStyle = '#f0d08d'; c.fillRect(cx - 26 * z, y(275), 9 * z, 42 * z);
        const w = 30 * (1 - .3 * cl(sq)); c.fillStyle = '#17130f'; c.beginPath(); c.moveTo(cx - 24 * z, y(274)); c.bezierCurveTo(cx - w * z * 1.35, y(310), cx - w * z * 1.35, y(400), cx, y(405)); c.bezierCurveTo(cx + w * z * 1.35, y(400), cx + w * z * 1.35, y(310), cx + 24 * z, y(274)); c.fill(); c.fillStyle = '#ffffff44'; c.beginPath(); c.ellipse(cx - w * z * .5, y(345), 4 * z, 30 * z, .06, 0, TAU); c.fill(); }
    }],

    ['Filling line', 'Bottles roll in on a belt, get filled, get a cap and roll on.', 3.8, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v, s = .8, gap = W * .5 + bh * .18, m = 1 - ss(rg(t, 0, .85)), f = ss(rg(t, 1.15, 2.45)), y = cy + bh * .1, base = y + bh * s / 2, my = y + (244 - 430.5) * u * s, noz = mix(my - bh * .26, my - bh * .035, ss(rg(t, .85, 1.12)) * (1 - ss(rg(t, 2.5, 2.72))));
      word(v, { y: -bh * .02 }); const nW = Math.ceil(W / gap / 2) + 1;
      c.fillStyle = '#1C4A52'; c.fillRect(0, base - 3, W, bh * .05); c.fillStyle = '#123740'; c.fillRect(0, base + bh * .05 - 3, W, bh * .018); c.fillStyle = '#c89a4b'; const st = gap / 6; for (let q = -2; q < W / st + 3; q++) c.fillRect((((cx % st) + q * st) - m * gap % st), base + bh * .013, 3, bh * .018);
      for (let i = -nW; i <= nW; i++) { const o = i < 0 ? { lv: LOW, cap: -999 } : i > 0 ? { lv: TOP, cap: 0 } : { lv: lvl(f), cap: mix(-520, 0, bounce(rg(t, 2.75, 3.5))), surf: ripple(t, 9 * Math.sin(Math.PI * rg(t, 1.1, 2.8))), pre: (g) => { if (t > 1.2 && t < 2.45) inner(g, lvl(f), 'golden', 12); } }; glass(v, { ...o, s, x: cx + (i - m) * gap, y }); }
      if (t > 1.12 && t < 2.45) pour(v, line(cx, noz, cx, my + 3, 6), bh * .018, 'golden', t);
      const z = bh * .001, g = c.createLinearGradient(cx - 34 * z, 0, cx + 34 * z, 0); g.addColorStop(0, '#8f8371'); g.addColorStop(.3, '#fffdf6'); g.addColorStop(.65, '#c3b69f'); g.addColorStop(1, '#7c705d'); const ca = 1 - ss(rg(t, 2.6, 2.85)) + ss(rg(t, 3.55, 3.8)); c.globalAlpha = cl(ca); c.fillStyle = g; c.fillRect(cx - 34 * z, -5, 68 * z, noz - 38 * z + 5); c.beginPath(); c.moveTo(cx - 34 * z, noz - 38 * z); c.lineTo(cx + 34 * z, noz - 38 * z); c.lineTo(cx + 13 * z, noz); c.lineTo(cx - 13 * z, noz); c.fill(); c.globalAlpha = 1;
    }],

    ['Liquid ball', 'A floating ball of perfume wobbles above the bottle and melts into it.', 6.4, (v, t) => {
      const { c, cx, bh, cy } = v, my = mouth(v), born = out(rg(t, .1, 1)), f = ss(rg(t, 1.5, 3.7)), R = bh * .15 * born * Math.cbrt(Math.max(0, 1 - f)), y = mix(cy - bh * .47, my - bh * .06, f ** 1.4) + Math.sin(t * 2.4) * 5 * (1 - f), wob = .07 + .05 * Math.sin(t * 3);
      word(v); ground(v); if (f > 0 && f < .995) { const w = bh * .013 + R * .1, up = y + R * .7; c.fillStyle = INK.golden[2]; c.beginPath(); c.moveTo(cx - R * .62, up); c.quadraticCurveTo(cx - w, up + (my - up) * .3, cx - w * .8, mix(up, my + 4, rg(f, 0, .06))); c.lineTo(cx + w * .8, mix(up, my + 4, rg(f, 0, .06))); c.quadraticCurveTo(cx + w, up + (my - up) * .3, cx + R * .62, up); c.fill(); }
      glass(v, { lv: lvl(rg(f, .05, 1)), surf: ripple(t, 11 * Math.sin(Math.PI * f)), pre: (g) => { if (f > .05 && f < .98) inner(g, lvl(f)); }, ...shut(t, 6.4, 4) });
      if (R > 2) { const q = c.createRadialGradient(cx - R * .35, y - R * .4, R * .05, cx, y, R * 1.12); q.addColorStop(0, '#fff8dc'); q.addColorStop(.25, '#ffcf6b'); q.addColorStop(.75, '#e39a1d'); q.addColorStop(1, '#a9690c'); c.fillStyle = q; c.beginPath(); for (let k = 0; k <= 70; k++) { const a = k / 70 * TAU, r = R * (1 + wob * Math.sin(a * 2 + t * 2.1) + .035 * Math.sin(a * 3 - t * 3.4)); c.lineTo(cx + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); c.strokeStyle = '#fffbe9b0'; c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath(); c.arc(cx, y, R * .72, Math.PI * 1.08, Math.PI * 1.36); c.stroke(); }
      if (t < 1.2) for (let i = 0; i < 26; i++) { const a = rnd(i, 1) * TAU, d = (1 - out(rg(t, rnd(i, 2) * .3, .95))) * v.W * .5, r = bh * .008 * (1 - rg(t, .8, 1.1)); c.drawImage(DROP, cx + Math.cos(a) * d - r, cy - bh * .47 + Math.sin(a) * d - r, r * 2, r * 2); }
    }],

    ['Golden rain', 'Golden rain falls over the whole scene and collects in the bottle.', 6.6, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, f = ss(rg(t, .6, 3.9)), on = ss(rg(t, 0, .5)) * (1 - ss(rg(t, 3.5, 4.1))), fl = cy + bh * .5, my = mouth(v);
      const rain = (a, b) => { for (let i = a; i < b; i++) { const p = (t * (1.1 + rnd(i, 1) * .5) + rnd(i, 2)) % 1, x = rnd(i, 3) * W, gy = fl + (rnd(i, 4) - .4) * bh * .14, len = bh * (.02 + rnd(i, 5) * .025), y = p / .82 * gy; const over = Math.abs(x - cx) < bh * .2; if (over && a > 0) continue; c.globalAlpha = on * .9; if (p < .82) { c.strokeStyle = i % 3 ? '#d6952a' : '#f1c25f'; c.lineWidth = 1.3 + rnd(i, 6) * 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - len); c.lineTo(x, y); c.stroke(); } else { const q = (p - .82) / .18; c.globalAlpha = on * (1 - q); c.strokeStyle = '#c98a22'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, gy, 14 * q + 1, 4 * q + .5, 0, 0, TAU); c.stroke(); } } c.globalAlpha = 1; };
      word(v); rain(0, 90); ground(v); glass(v, { lv: lvl(f), surf: ripple(t, 7 * on), ...shut(t, 6.6, 4.2) }); rain(90, 140);
      c.save(); c.beginPath(); c.rect(0, 0, W, my + 3); c.clip(); for (let i = 0; i < 9; i++) { const p = (t * 1.6 + i / 9) % 1, x = cx + (rnd(i, 7) - .5) * bh * .13, r = bh * .008; c.globalAlpha = on; tear(v, x, p * (my + 14), r); } c.restore(); c.globalAlpha = 1;
    }],

    ['Line drawing', 'A gold line draws the bottle, the drawing fills and becomes real.', 6.8, (v, t) => {
      const { c, u, cx, cy } = v, real = ss(rg(t, 1.7, 2.4)), f = ss(rg(t, 2, 3.9)), gone = off(t, 6.8), S = once('line', () => ['M174 4 A134 134 0 0 1 262 237 L86 237 A134 134 0 0 1 174 4', 'M82 240 L266 240 Q276 240 276 254 L276 276 Q344 290 345 372 L345 812 Q345 857 300 857 L48 857 Q3 857 3 812 L3 372 Q4 290 72 276 L72 254 Q72 240 82 240', 'M38 411 L310 411 L310 666 L38 666 Z', 'M8 744 Q174 766 340 744'].map((d) => new Path2D(d)));
      word(v); ground(v, undefined, 1, .3 * real * (1 - gone)); glass(v, { a: real * (1 - gone), lv: lvl(f), surf: ripple(t, 10 * Math.sin(Math.PI * f)), cap: 0, pre: (g) => bubbles(g, t, lvl(f), 18, 1 - rg(t, 3.6, 4.4)) });
      if (real < 1 || gone > 0) { c.save(); c.translate(cx, cy); c.scale(u, u); c.translate(-174, -430.5); c.lineCap = 'round'; c.strokeStyle = '#a86b16'; c.lineWidth = 5; S.forEach((p, i) => { const L = [830, 1950, 1060, 340][i], q = ss(rg(t, .1 + i * .22, 1.1 + i * .25)); c.setLineDash([L * q, L * 2]); c.globalAlpha = (1 - real) * (q > 0 ? 1 : 0); c.stroke(p); }); c.restore(); }
    }],

    ['Rocking bottle', 'The filled bottle rocks from side to side and the perfume stays level.', 7, (v, t) => {
      const { bh, cy } = v, f = ss(rg(t, .5, 1.9)), a = t - 2.7, r = a > 0 ? .3 * Math.sin(a * 3.6) * Math.exp(-a * .62) * ss(rg(a, 0, .3)) : 0, sl = a > 0 ? .16 * Math.sin(a * 7.2 + 1) * Math.exp(-a * .7) * ss(rg(a, 0, .3)) : 0, my = mouth(v), lv = mix(LOW, 350, f), E = shut(t, 7, 1.85);
      word(v); ground(v); const px = v.cx + Math.sin(r) * bh * .47, py = cy + bh * .47 - Math.cos(r) * bh * .47 - Math.abs(Math.sin(r)) * bh * .06;
      if (t > .3 && t < 2) pour(v, line(v.cx, mix(-20, my, ss(rg(t, 1.75, 2))), v.cx, mix(-20, my + 3, ss(rg(t, .3, .55)))), bh * .024, 'golden', t);
      glass(v, { x: px, y: py, r, lv, surf: (x) => -(x - 174) * Math.tan(r + sl) + (a < 0 ? ripple(t, 9 * Math.sin(Math.PI * rg(t, .4, 2.6)))(x) : 5 * Math.sin(x * .05 + t * 9) * Math.exp(-a * .6)), pre: (g) => { if (t > .55 && t < 1.95) inner(g, lv); }, ...E });
    }],

    ['Golden wave', 'A wave of perfume floods the screen, then drains into the bottle.', 6.4, (v, t) => {
      const { c, W, H, bh, cy } = v, up = ss(rg(t, .1, 1.5)), f = ss(rg(t, 1.7, 3.6)), y = mix(H + 30, H * .2, up) + (H * .8 + 50) * f, A = H * .022 * (1 - f * .5); word(v);
      [[.55, 0, '#f3c566', 14], [.75, 2, '#e9a735', 6], [1, 4, '#d98f17', 0]].forEach(([a, p, col, dy], j) => { const g = c.createLinearGradient(0, y, 0, y + H * .7); g.addColorStop(0, col); g.addColorStop(1, '#b97311'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.moveTo(0, H + 5); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y - dy * 1.5 + A * (Math.sin(x / W * 7 + t * 4 + p) + .5 * Math.sin(x / W * 13 - t * 3 + p))); c.lineTo(W, H + 5); c.fill(); }); c.globalAlpha = 1;
      if (f < 1) { c.strokeStyle = '#fff3cf'; for (let i = 0; i < 40; i++) { const q = (t * (.25 + rnd(i, 1) * .3) + rnd(i, 2)) % 1, by = mix(H, y + 20, q); if (by < y + 10) continue; c.globalAlpha = .6 * Math.sin(q * Math.PI); c.beginPath(); c.arc(rnd(i, 3) * W, by, 2 + rnd(i, 4) * 5, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
      ground(v, undefined, 1, .3 * f); glass(v, { y: cy - Math.sin(t * 2.6) * 7 * up * (1 - f), r: Math.sin(t * 2) * .04 * up * (1 - f), lv: lvl(f), surf: ripple(t, 12 * Math.sin(Math.PI * f)), ...shut(t, 6.4, 3.8) });
    }],

    ['Mist to perfume', 'A spray played backwards: mist is drawn into the bottle and turns liquid.', 6.6, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, my = mouth(v), f = ss(rg(t, 1, 3.9)); word(v); ground(v); glass(v, { lv: lvl(f), surf: ripple(t, 7 * Math.sin(Math.PI * f)), ...shut(t, 6.6, 4.25) });
      const way = (i, a) => { const e = a ** 1.7, th = rnd(i, 1) * TAU + e * 3.2, R = Math.max(W * .55, bh * .45) * (.6 + rnd(i, 2) * .6) * (1 - e), top = my - bh * .19 * Math.sin(Math.PI * Math.min(1, e * 1.05)) * (1 - e * .4); return [cx + Math.cos(th) * R, mix(cy - bh * .25 + Math.sin(th) * R * .75, top, ss(rg(e, .35, .97))), e]; };
      c.save(); for (let i = 0; i < 130; i++) { const a = rg(t - i / 130 * 2.5, .1, 1.6); if (a <= 0 || a >= 1) continue; const [x, y, e] = way(i, a), r = bh * mix(.1 + rnd(i, 3) * .06, .02, e); c.globalAlpha = Math.min(1, a * 5) * .7 * (1 - rg(a, .96, 1)); c.drawImage(PUFF[i % 3], x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 240; i++) { const a = rg(t - i / 240 * 2.5, .15, 1.6); if (a <= 0 || a >= 1) continue; const [x, y] = way(i + 500, a), r = 1 + rnd(i, 4) * 1.6; c.globalAlpha = Math.min(1, a * 4); c.fillStyle = '#cd8c26'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); c.globalAlpha = 1;
    }],

    ['Label goes on last', 'A bare bottle is filled, the label is pressed on, then the cap.', 7, (v, t) => {
      const { bh, W, u } = v, f = ss(rg(t, .6, 2.6)), my = mouth(v), s = ss(rg(t, .3, .6)), z = ss(rg(t, 2.4, 2.65)), e = out(rg(t, 2.75, 3.55)), hit = Math.sin(Math.PI * rg(t, 3.5, 3.75)), lv = lvl(f), o = off(t, 7);
      word(v); ground(v); if (t > .3 && z < 1) pour(v, line(v.cx, mix(-20, my, z), v.cx, mix(-20, my + 3, s)), bh * .026, 'golden', t);
      glass(v, { plain: 1, s: 1 - hit * .018, lv, surf: ripple(t, 10 * Math.sin(Math.PI * rg(t, .5, 3.3))), pre: (g) => { bubbles(g, t, lv, 26, 1 - rg(t, 2.8, 3.6)); if (t > .6 && z < .5) inner(g, lv, 'golden', 11); }, ...shut(t, 7, 3.95),
        post: (g) => { if (e <= 0) return; g.translate(174 + (1 - e) * W * .75 / u + o * W / u, 538 - Math.sin(Math.PI * e) * 40); g.rotate((1 - e) * .5 + o * .4); const k = 1 + .22 * Math.sin(Math.PI * Math.min(1, e * 1.02)) ; g.scale(k, k); g.shadowColor = 'rgba(70,40,8,.4)'; g.shadowBlur = 26 * (1 - rg(t, 3.4, 3.7)); g.shadowOffsetY = 10 * (1 - rg(t, 3.4, 3.7)); g.drawImage(IMG['golden-open'], 38, 411, 272, 255, -136, -127, 272, 255); } });
    }],

    ['Spiral pour', 'A ribbon of perfume climbs around the bottle and dives into the neck.', 6.8, (v, t) => {
      const { c, W, cx, cy, bh } = v, my = mouth(v), to = ss(rg(t, .1, 2)) , from = ss(rg(t, 2.4, 4)), f = ss(rg(t, 1.75, 3.9)), N = 150, bw = bh * .404, w = bh * .03;
      const at = (q) => { if (q < .78) { const p = q / .78, th = p * TAU * 1.75 + 2.4, R = bw * .62 + W * .6 * (1 - p) ** 6; return [cx + Math.cos(th) * R, cy + bh * mix(.44, -.27, p) + Math.sin(th) * bh * .03, Math.sin(th)]; } const p = (q - .78) / .22, A = at(.7799); return [mix(A[0], cx, ss(p)), mix(A[1], my + 4, p * p) - Math.sin(Math.PI * p) * bh * .14, 1]; };
      const run = (fr) => { INK.golden.slice(0, 2).forEach((col, j) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < N; i++) { const q = i / N; if (q < from || q > to) continue; const a = at(q), b = at(q + 1 / N); if ((a[2] >= 0) !== fr) continue; c.lineWidth = w * (1 + .16 * Math.sin(q * 60 - t * 9)) * Math.min(1, (to - q) * 25 + (to >= 1 ? 1 : .2), (q - from) * 25 + (from ? .2 : 1)) * (j ? .3 : 1); const d = j ? -w * .16 : 0; c.beginPath(); c.moveTo(a[0], a[1] + d); c.lineTo(b[0], b[1] + d); c.stroke(); } }); };
      word(v); ground(v); run(false); glass(v, { lv: lvl(f), surf: ripple(t, 10 * Math.sin(Math.PI * f)), pre: (g) => { if (f > 0.01 && f < .98) inner(g, lvl(f)); }, ...shut(t, 6.8, 4.25) }); run(true);
    }],

    ['Stacked slices', 'The full bottle builds itself up in slices, from the base to the cap.', 5.6, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v, CUT = [861, 738, 670, 580, 495, 410, 340, 237, 0], o = rg(t, 4.55, 5.5); word(v); ground(v, undefined, 1, .3 * ss(rg(t, .2, .8)) * (1 - ss(o)));
      for (let i = 0; i < 8; i++) { const y1 = CUT[i], y0 = CUT[i + 1], a = rg(t, .1 + i * .27, .85 + i * .27), e = out(a), x = (i % 2 ? 1 : -1) * W * (1 - e) * .95 + (i % 2 ? -1 : 1) * W * ss(rg(o, i * .05, .6 + i * .05)), hop = Math.sin(Math.PI * rg(t, 2.9 + (8 - i) * .02, 3.3 + (8 - i) * .02)) * i * 2.6, y = -(1 - e) * bh * .06 - hop; if (a <= 0) continue; c.save(); c.translate(cx + x, cy + y + ((y0 + y1) / 2 - 430.5) * u); c.rotate((i % 2 ? 1 : -1) * (1 - e) * .25); c.drawImage(IMG.golden, 0, y0, 348, y1 - y0, -174 * u, -(y1 - y0) / 2 * u, 348 * u, (y1 - y0) * u + .6); c.restore(); }
    }],

    ['Fizz', 'The perfume bubbles up like champagne and foam pops out of the neck.', 6.4, (v, t) => {
      const { c, cx, bh } = v, my = mouth(v), f = ss(rg(t, .2, 2.7)), on = ss(rg(t, .1, .5)) * (1 - ss(rg(t, 3, 3.9))), lv = lvl(f); word(v); ground(v);
      glass(v, { lv, surf: ripple(t, 9 * on), pre: (g) => { bubbles(g, t * 1.9, lv, 90, on); g.beginPath(); g.moveTo(-5, 262); g.lineTo(353, 262); g.lineTo(353, 740); g.lineTo(-5, 740); g.clip(); for (let i = 0; i < 80; i++) { const x = 12 + rnd(i, 1) * 324, y = lv - rnd(i, 2) * 34 * on + Math.sin(t * 6 + i) * 3, r = (5 + rnd(i, 3) * 11) * on; if (r < .5 || x < 12 + (y < 300 ? (300 - y) * 1.6 : 0) || x > 336 - (y < 300 ? (300 - y) * 1.6 : 0)) continue; g.globalAlpha = .9; g.fillStyle = i % 3 ? '#fff6dd' : '#ffe3a1'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#d9a44a'; g.lineWidth = 1; g.stroke(); } }, ...shut(t, 6.4, 4) });
      for (let i = 0; i < 60; i++) { const a = t - 1.5 - i / 60 * 1.7, l = .8 + rnd(i, 1) * .9; if (a < 0 || a > l) continue; const q = a / l, x = cx + (rnd(i, 2) - .5) * bh * (.13 + q * .55) + Math.sin(a * 5 + i) * 5, y = my - bh * (.02 + (.12 + rnd(i, 3) * .3) * out(q)), r = bh * (.006 + rnd(i, 4) * .02) * (q > .92 ? 1.35 : 1); c.globalAlpha = q > .92 ? .4 : .9; c.fillStyle = 'rgba(255,224,150,.45)'; c.strokeStyle = '#c98a22'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); c.fill(); } c.globalAlpha = 1;
    }],

    ['Two streams', 'A red and a golden stream meet in the neck and mix into one perfume.', 6.8, (v, t) => {
      const { W, H, cx, bh } = v, my = mouth(v), f = ss(rg(t, .75, 3.3)), a = ss(rg(t, .15, .75)), z = ss(rg(t, 3, 3.45)), mixd = ss(rg(t, 2.5, 4.3)), lv = lvl(f);
      const arc = (d) => { const p = []; for (let i = 0; i <= 34; i++) { const q = mix(z, a, i / 34); p.push([mix(cx + d * (W * .5 + 24), cx + d * bh * .012, q), mix(my - bh * .16, my + 4, q * q) - Math.sin(Math.PI * q) * bh * .17]); } return p; };
      word(v); ground(v); glass(v, { fill: [{ img: 'golden-open', lv, surf: ripple(t, 11 * Math.sin(Math.PI * f)) }], ...shut(t, 6.8, 4.15), pre: (g) => { if (f > 0 && mixd < 1) { const s = ripple(t, 11 * Math.sin(Math.PI * f)); g.globalAlpha = 1 - mixd; g.beginPath(); g.moveTo(-2, 742); for (let x = -2; x <= 176; x += 10) g.lineTo(x, Math.max(262, lv + s(x))); for (let y = Math.max(262, lv + s(174)); y <= 745; y += 12) g.lineTo(174 + Math.sin(y * .025 + t * 4) * (26 + 110 * mixd), y); g.closePath(); g.clip(); g.drawImage(IMG.ruby, 0, 0, 348, 861); } } });
      if (z < 1 && a > 0) { pour(v, arc(-1), bh * .022, 'ruby', t); pour(v, arc(1), bh * .022, 'golden', t); }
    }],

    ['Gold sand', 'Gold sand trickles in like an hourglass and melts into perfume.', 7, (v, t) => {
      const { c, cx, bh } = v, my = mouth(v), f = ss(rg(t, .5, 3.2)), melt = ss(rg(t, 3.2, 4.2)), on = t > .25 && t < 3.3, lv = mix(lvl(f * .93), TOP, melt), cone = (x) => (1 - melt) * (Math.abs(x - 174) * .42 - 42) * Math.min(1, f * 5) + melt * ripple(t, 9 * Math.sin(Math.PI * melt))(x);
      word(v); ground(v); glass(v, { lv, surf: cone, ...shut(t, 7, 4.35), pre: (g) => { if (f <= 0 || melt >= 1) return; g.globalAlpha = 1 - melt; for (let i = 0; i < 900; i++) { const x = 8 + rnd(i, 1) * 332, y = 270 + rnd(i, 2) * 468; if (y < lv + cone(x) + 2) continue; g.fillStyle = ['#8f5a0c', '#ffe6a6', '#c98518'][i % 3]; g.fillRect(x, y, 3.6, 3.6); } if (on) for (let i = 0; i < 50; i++) { const y = 250 + ((t * 900 + rnd(i, 3) * 500) % 500); if (y < lv - 40) { g.fillStyle = '#b8780f'; g.fillRect(174 + (rnd(i, 4) - .5) * 12, y, 4, 4); } } } });
      if (on) for (let i = 0; i < 260; i++) { const p = (t * 1.7 + rnd(i, 5)) % 1, y = p * p * (my + 6), born = t - p / 1.7; if (born < .1 || born > 2.95) continue; const x = cx + (rnd(i, 6) - .5) * bh * mix(.05, .022, p), s = 1.4 + rnd(i, 7) * 1.6; c.fillStyle = ['#a86c10', '#e6ab3c', '#c98518'][i % 3]; c.fillRect(x, y, s, s); }
    }],
  ];
};
