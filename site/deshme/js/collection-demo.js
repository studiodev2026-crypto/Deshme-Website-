/* Demo page: thirty animated looks (128 to 157) for the collection section of the home page.
   Every look is a function of P, the place in the line of perfumes (2.5 = halfway from the third to the fourth), so a finger can hold it anywhere. */
(() => {
  'use strict';
  const { sin, cos, abs, min, max, floor, round, PI, sqrt, atan2 } = Math, TAU = PI * 2;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (x) => (x = cl(x), x * x * (3 - 2 * x)), rg = (x, a, b) => cl((x - a) / (b - a)), S = (x, a, b) => ss(rg(x, a, b)), mix = (a, b, k) => a + (b - a) * k, md = (a, n) => ((a % n) + n) % n;
  const rnd = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
  const SERIF = '"Deshme Text",Didot,serif', BIG = '"Deshme Display",Didot,serif', SANS = '"Plus Jakarta Sans",sans-serif';
  /* soft = light wall colour, deep = strong colour of the perfume; notes: picture, x, y (from the middle, 1 = edge), size, turn */
  const L = [
    { k: 'ruby', name: 'Ruby Spice', price: '₹799', by: 'Red apple, blood orange, cinnamon', soft: '#F0CFC8', deep: '#9A1D30', n: [['apple0', .68, -.1, .34, .1], ['blood0', -.7, -.42, .27, -.2], ['cinnamon1', -.66, .3, .3, -.15], ['anise0', .6, .62, .18, .4], ['anise1', .5, -.74, .15, -.4]] },
    { k: 'azure', name: 'Azure Citrus', price: '₹749', by: 'Lemon, lime, green leaves', soft: '#D3E4F1', deep: '#2F6FC0', n: [['lemon1', -.7, -.3, .32, -.15], ['lemon2', .7, .36, .3, .15], ['leaf0', .62, -.46, .3, .3], ['lime0', -.62, .5, .2, -.3], ['lime1', .2, -.84, .13, .2]] },
    { k: 'emerald', name: 'Emerald Woods', price: '₹849', by: 'Lime, green leaves, sandalwood', soft: '#CFE0D0', deep: '#1D6B49', n: [['leaf0', -.7, -.36, .36, -.2], ['wood0', .7, .1, .36, -.1], ['lime2', -.62, .46, .22, .2], ['anise0', .62, .66, .15, .4], ['lime1', .56, -.62, .17, .3]] },
    { k: 'golden', name: 'Golden Vanilla', price: '₹899', by: 'Blood orange, cinnamon, vanilla', soft: '#F4DDAE', deep: '#B9741D', n: [['blood1', .7, .28, .32, .2], ['pod0', -.68, -.38, .4, 0], ['flower1', .64, -.5, .28, .2], ['cinnamon0', -.68, .4, .28, .1], ['anise1', -.24, -.86, .13, .4]] },
    { k: 'violet', name: 'Velvet Orchid', price: '₹849', by: 'Red apple, vanilla orchid, sandalwood', soft: '#E0D2EC', deep: '#65379F', n: [['flower0', .68, -.2, .38, .1], ['apple1', -.7, -.36, .3, -.15], ['wood1', -.66, .4, .28, .15], ['pod1', .66, .52, .28, -.1], ['flower1', -.3, -.86, .16, -.4]] }
  ], N = L.length;
  const pics = {}, ready = [], pic = (n) => pics[n] ||= (() => { const m = new Image(); ready.push(new Promise((r) => { m.onload = m.onerror = r; })); m.src = 'img/' + n + '.webp'; return m; })();
  L.forEach((p) => { pic('bottles/' + p.k); p.n.forEach((n) => pic('notes/' + n[0])); });
  const btl = (i) => pics['bottles/' + L[md(i, N)].k], AR = 348 / 861;
  const sheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(h)); f?.(c.getContext('2d'), c.width, c.height); return c; };
  const memo = {}, once = (key, f) => memo[key] ||= f();
  const tinted = (i, col, a) => once(`t${md(i, N)}${col}${a}`, () => sheet(174, 430, (q, w, h) => { q.drawImage(btl(i), 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = a; q.fillStyle = col; q.fillRect(0, 0, w, h); }));
  const soft = (i) => once('s' + md(i, N), () => { const a = sheet(26, 58, (q, w, h) => q.drawImage(btl(i), 3, 3, w - 6, h - 6)), b = sheet(104, 232); const q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [3, 2], [-3, 2], [2, -3], [-2, -3]]) { q.globalAlpha = .36; q.drawImage(a, x, y, 104, 232); } return b; });
  const blob = (col) => once('b' + col, () => sheet(128, 128, (q) => { const f = q.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, `rgba(${col},1)`); f.addColorStop(.4, `rgba(${col},.5)`); f.addColorStop(1, `rgba(${col},0)`); q.fillStyle = f; q.fillRect(0, 0, 128, 128); }));
  const puff = (n, col) => once('p' + n + col, () => sheet(200, 200, (q) => { for (let i = 0; i < 46; i++) { const a = rnd(i, n) * TAU, r = sqrt(rnd(i, n + 9)) * 58, s = 18 + rnd(i, n + 5) * 34; q.globalAlpha = .1 + rnd(i, n + 2) * .12; q.drawImage(blob(col), 100 + cos(a) * r - s, 100 + sin(a) * r * .8 - s, s * 2, s * 2); } }));

  const $ = (s) => document.getElementById(s), stage = $('stage'), cv = stage.querySelector('canvas'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let E = {}, hits = [], back = {}, view = 0, P = 0, vel = 0, T = 0, still = 0, goal = 0, tw = null, wait = 0;
  const off = (i) => md(i - P + N / 2, N) - N / 2;            // how far bottle i is from the middle (-2.5 to 2.5)

  /* ---- things the looks share ---- */
  const spot = (x, y, rx, ry, col, a) => { if (a <= .004) return; g.globalAlpha = a; g.drawImage(blob(col), x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; };
  const shade = (x, y, w, a = 1, col = '70,42,16') => { spot(x, y, w * .95, w * .16, col, .4 * a); spot(x, y - w * .015, w * .56, w * .07, col, .75 * a); };
  function bot(i, x, foot, h, o = {}) {
    const a = o.a ?? 1; if (a <= .004 || h < 4) return; const w = h * AR; g.save(); g.globalAlpha *= a; g.translate(x, foot); if (o.rot) g.rotate(o.rot); if (o.sx != null) g.scale(o.sx, 1);
    const m = o.img || btl(i); if (o.soft) g.drawImage(m, -w * .57, -h * 1.05, w * 1.13, h * 1.1); else g.drawImage(m, -w / 2, -h, w, h); g.restore(); if (a > .3) hits.push([md(i, N), x - w / 2, foot - h, w, h]);
  }
  const note = (n, x, y, s, r, a = 1) => { if (a <= .004 || s < 2) return; const m = pics['notes/' + n], h = s * m.height / m.width; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r); g.drawImage(m, -s / 2, -h / 2, s, h); g.restore(); };
  /* a part that never moves is painted once for this size */
  const fixed = (key, f) => { const b = back[key] ||= sheet(E.W * E.d, E.H * E.d, (q) => { q.scale(E.d, E.d); f(q); }); g.drawImage(b, 0, 0, E.W, E.H); };
  const grad = (q, x0, y0, x1, y1, ...c) => { const f = q.createLinearGradient(x0, y0, x1, y1); c.forEach((s, i) => Array.isArray(s) ? f.addColorStop(s[0], s[1]) : f.addColorStop(i / (c.length - 1), s)); return f; };
  const wall = (q, a, b, c, y = E.floor) => { q.fillStyle = grad(q, 0, 0, 0, E.H, a, b); q.fillRect(0, 0, E.W, E.H); if (c) { q.fillStyle = grad(q, 0, y, 0, E.H, c[0], c[1]); q.fillRect(0, y, E.W, E.H - y); } const s = q.createRadialGradient(E.cx, E.mid, 0, E.cx, E.mid, E.bh * 1.05); s.addColorStop(0, 'rgba(255,253,246,.85)'); s.addColorStop(1, 'rgba(255,253,246,0)'); q.fillStyle = s; q.fillRect(0, 0, E.W, y); };
  const lay = (f) => L.map((_, i) => ({ i, o: off(i) })).map((r) => Object.assign(r, f(r.o, r.i))).sort((a, b) => a.z - b.z);
  const rr = (q, x, y, w, h, r) => { q.beginPath(); q.roundRect(x, y, w, h, r); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, k) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => round(mix(v, y[i], k)))})`; };
  const tone = (key) => { const a = floor(P); return blend(L[md(a, N)][key], L[md(a + 1, N)][key], ss(P - a)); };
  const pair = () => { const a = floor(P + 1e-6), f = cl(P - a); return [a, a + 1, f < 1e-4 ? 0 : f]; };

  const IV = { ink: '#33271A', low: '#5f4c36', gold: '#8E5B28', btn: '#33271A', on: '#FFF6E4' }, DK = { ink: '#FBF1E0', low: '#E3D5BF', gold: '#E3B070', btn: '#E3B070', on: '#22140a' };

  /* ---- the twenty looks: name, colours, place of the words on a computer, picture ---- */
  const V = [];
  const add = (name, theme, side, draw) => V.push({ name, theme, side, draw });

  add('Turning stage', IV, 1, () => {
    const { cx, floor: F, bh, W, rw } = E, R = min(rw * .36, bh * .9), ry = R * .2, y = F - ry * 1.5, D = R * 1.3; fixed('a', (q) => wall(q, '#FDF7EC', '#EBDBBB', ['#EEDFC2', '#DCC79F'], y - ry * 2));
    shade(cx, y + ry * 1.2, D * 1.15, .9);
    g.fillStyle = grad(g, cx - D, 0, cx + D, 0, '#B9925A', '#F3E2BF', '#D9B77C', '#8F6733'); g.beginPath(); g.ellipse(cx, y + D * .1, D, D * .26, 0, 0, TAU); g.fill(); g.fillRect(cx - D, y, D * 2, D * .1);
    g.fillStyle = grad(g, cx - D, y - D * .2, cx + D, y + D * .2, '#FFFDF7', '#F0E2C6'); g.beginPath(); g.ellipse(cx, y, D, D * .26, 0, 0, TAU); g.fill(); g.strokeStyle = '#C79A58'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.ellipse(cx, y, D * .86, D * .223, 0, 0, TAU); g.stroke();
    g.fillStyle = '#B98645'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU - P / N * TAU; g.beginPath(); g.ellipse(cx + sin(a) * D * .93, y + cos(a) * D * .242, 2.2, 1.3, 0, 0, TAU); g.fill(); }
    for (const r of lay((o) => { const a = o / N * TAU; return { x: sin(a), z: cos(a) }; })) { const k = (r.z + 1) / 2, h = bh * mix(.46, .9, k), x = cx + r.x * R, f = y + r.z * ry; shade(x, f, h * AR, mix(.5, 1, k)); bot(r.i, x, f, h); if (k < .8) bot(r.i, x, f, h, { img: tinted(r.i, '#F3E6CB', .8), a: (1 - k) * .6 }); }
  });

  add('Lit cabinet', IV, 0, () => {
    const { cx, top, floor: F, rw } = E, w = min(rw * .94, (F - top) * 1.12), x0 = cx - w / 2, h = F - top, rows = [[0, 1, 2], [3, 4]], ch = h / 2, slot = []; rows.forEach((r, j) => r.forEach((i, c) => { const cw = w / 3 * .86; slot[i] = [cx + (c - (r.length - 1) / 2) * w / 3 * (r.length === 2 ? 1.25 : 1), top + ch * (j + 1) - ch * .07, cw, ch * .86]; }));
    const arch = (q, [x, y, sw, sh]) => { q.beginPath(); q.moveTo(x - sw / 2, y); q.lineTo(x - sw / 2, y - sh + sw / 2); q.arc(x, y - sh + sw / 2, sw / 2, PI, TAU); q.lineTo(x + sw / 2, y); q.closePath(); };
    fixed('a', (q) => { wall(q, '#F6EBD6', '#E2CDA6'); q.shadowColor = 'rgba(90,60,25,.35)'; q.shadowBlur = 30 * E.d; q.shadowOffsetY = 10 * E.d; rr(q, x0 - 8, top - 4, w + 16, h + 6, 12); q.fillStyle = grad(q, x0, top, x0 + w, F, '#FBF4E4', '#E8D5AF'); q.fill(); q.shadowColor = 'transparent'; q.strokeStyle = '#C39655'; q.lineWidth = 2; q.stroke(); slot.forEach((s) => { arch(q, s); q.fillStyle = grad(q, 0, s[1] - s[3], 0, s[1], '#A98A5E', '#C9AC7B'); q.fill(); q.strokeStyle = '#B98A48'; q.lineWidth = 2; q.stroke(); }); });
    slot.forEach((s, i) => { const k = ss(1 - abs(off(i))), [x, y, sw, sh] = s; g.save(); arch(g, s); g.clip(); g.globalAlpha = k; g.fillStyle = grad(g, 0, y - sh, 0, y, '#FFF9EA', '#F7DCA2'); g.fillRect(x - sw / 2, y - sh, sw, sh); spot(x, y - sh, sw * .8, sh * .75, '255,226,150', k * .9); g.globalAlpha = 1; const bh = min(sh * .86, sw / AR * .86) * mix(.92, 1, k); shade(x, y - 3, bh * AR, 1); bot(i, x, y - 3, bh); bot(i, x, y - 3, bh, { img: tinted(i, '#5d4524', .55), a: (1 - k) * .75 }); g.restore(); if (k > .02) { g.globalAlpha = k; g.strokeStyle = '#FFE9B8'; g.lineWidth = 3; arch(g, s); g.stroke(); g.globalAlpha = 1; } hits.push([i, x - sw / 2, y - sh, sw, sh]); });
  });

  add('Notes come out', IV, 1, () => {
    const { cx, floor: F, bh, rw, mid } = E, h = bh * .84, f0 = F - bh * .05; fixed('a', (q) => wall(q, '#FEF9F0', '#EFE0C4')); g.globalAlpha = .75; g.fillStyle = tone('soft'); g.beginPath(); g.arc(cx, mid, min(rw * .43, bh * .5), 0, TAU); g.fill(); g.globalAlpha = 1;
    const rows = lay((o) => ({ z: -abs(o) })), pop = (r, front) => { const k = S(1 - abs(r.o) * 1.9, 0, 1); if (!k) return; L[r.i].n.forEach((n, j) => { if ((j % 2 === 0) !== front) return; const e = S(k, j * .08, .62 + j * .08), b = e * (1 + sin(e * PI) * .12), q = T * .9 + j * 1.9; note(n[0], cx + n[1] * rw * .47 * b, mid + n[2] * bh * .5 * b + sin(q) * 5, n[3] * min(rw * .62, bh * .66) * mix(.3, 1, e), n[4] + (1 - e) * 2.2 * (j % 2 ? 1 : -1) + sin(q * .7) * .05, rg(e, .05, .4)); }); };
    rows.forEach((r) => pop(r, false)); rows.forEach((r) => { const k = ss(1 - abs(r.o)), x = cx + r.o * rw * .9; if (abs(r.o) > 1.2) return; const a = E.fade(x); shade(x, f0, h * AR * mix(.7, 1, k), k * a); bot(r.i, x, f0, h * mix(.7, 1, k), { rot: r.o * .12, a }); }); rows.forEach((r) => pop(r, true));
  });

  add('Stack of cards', IV, 0, () => {
    const { cx, top, floor: F, rw } = E, h = (F - top) * .87, w = min(rw * .7, h * .74), y = F - 4; fixed('a', (q) => wall(q, '#F7EDDA', '#DFC99F'));
    const card = (i) => once(`card${i}${round(w)}x${round(h)}`, () => sheet(w * E.d, h * E.d, (q) => { q.scale(E.d, E.d); rr(q, 0, 0, w, h, 14); q.fillStyle = '#FFFCF5'; q.fill(); rr(q, 9, 9, w - 18, h - 18, 8); q.fillStyle = grad(q, 0, 0, 0, h, L[i].soft, '#FDF6E8'); q.fill(); q.strokeStyle = '#C79A58'; q.lineWidth = 1; q.stroke(); q.imageSmoothingQuality = 'high'; const b = min(h * .8, w * .62 / AR), f = q.createRadialGradient(0, 0, 0, 0, 0, b * .3); f.addColorStop(0, 'rgba(70,42,16,.5)'); f.addColorStop(1, 'rgba(70,42,16,0)'); q.save(); q.translate(w / 2, h * .92); q.scale(1, .14); q.fillStyle = f; q.fillRect(-b, -b, b * 2, b * 2); q.restore(); q.drawImage(btl(i), w / 2 - b * AR / 2, h * .92 - b, b * AR, b); }));
    const R = L.map((_, i) => ({ i, d: md(i - P, N) })).map((r) => (r.d > N - 1 ? { i: r.i, d: r.d - N } : r)).sort((a, b) => b.d - a.d);
    R.forEach(({ i, d }) => { const u = max(0, -d), b = max(0, d); g.save(); g.globalAlpha = b > 3 ? 4 - b : 1; g.translate(cx - ss(u) * (E.W * .62 + w * .6) + (i % 2 ? 1 : -1) * min(b, 1) * 7, y - b * h * .035 - sin(u * PI) * 26); g.rotate(-ss(u) * .42 + (i % 2 ? .03 : -.03) * min(1, b)); const k = 1 - b * .045; g.scale(k, k); spot(0, -h * .02, w * .62, h * .06, '80,50,18', .55); g.drawImage(card(i), -w / 2, -h, w, h); g.restore(); }); hits.push([md(round(P) + 1, N), cx - w / 2, top, w, h]);
  });

  add('Spray change', IV, 1, () => {
    const { cx, floor: F, bh, rw } = E, [a, b, f] = pair(), h = bh * .86, f0 = F - bh * .04; fixed('a', (q) => wall(q, '#F1DDB8', '#CFA96B', ['#DDBB82', '#B98B4C'])); shade(cx, f0, h * AR); const m = S(f, .38, .56); bot(a, cx, f0, h, { a: 1 - m }); if (f) bot(b, cx, f0, h, { a: m });
    const y0 = f0 - h * .77; for (let j = 0; j < 17 && f; j++) { const s = rnd(j) * .24, q = rg(f, s, s + .7); if (q <= 0 || q >= 1) continue; const e = 1 - (1 - q) ** 3, an = -PI / 2 + (rnd(j, 1) - .5) * TAU * .98, r = e * bh * (.12 + rnd(j, 2) * .5), z = min(bh * (.12 + e * .4), 230); g.globalAlpha = sin(q * PI) ** .8 * .95; g.drawImage(puff(j % 4, '255,252,244'), cx + cos(an) * r * 1.0 - z, mix(y0, E.mid, e) + sin(an) * r - z, z * 2, z * 2); } g.globalAlpha = 1;
  });

  add('Silk curtain', IV, 0, () => {
    const { cx, top, floor: F, bh, rw, W, H } = E, [a, b, f] = pair(), c = f ? S(f, 0, .46) * (1 - S(f, .54, 1)) : 0, h = bh * .84, f0 = F - bh * .05, w = min(W * .5, rw * .62) + 4, y0 = top + 6, cw = mix(w * .34, w + 9, c); fixed('a', (q) => wall(q, '#FCF4E4', '#EAD9B6', ['#E9D6B0', '#D3BA8B'], F - bh * .12));
    spot(cx, f0 - h * .55, bh * .7, bh * .62, '255,246,214', .9); shade(cx, f0, h * AR); bot(f > .5 ? b : a, cx, f0, h * mix(1, .94, c));
    const silk = once('silk', () => sheet(420, 500, (q, sw, sh) => { const n = 6; for (let x = 0; x < sw; x++) { const v = (x / sw * n + .1 * sin(x * .05)) % 1, k = .5 + .5 * cos(v * TAU); q.fillStyle = `rgb(${round(mix(158, 253, k))},${round(mix(116, 240, k))},${round(mix(66, 212, k))})`; q.fillRect(x, 0, 1.3, sh); } q.fillStyle = grad(q, 0, 0, 0, sh, 'rgba(110,72,28,.35)', 'rgba(110,72,28,0)', 'rgba(110,72,28,0)', 'rgba(110,72,28,.18)'); q.fillRect(0, 0, sw, sh); }));
    for (const s of [-1, 1]) { g.save(); g.translate(cx + s * w, 0); g.scale(-s, 1); const yb = F + 4, n = round((yb - y0) / 3); for (let j = 0; j < n; j++) { const k = j / n, ww = cw * (1 - (1 - c) * .4 * sin(PI * cl(k * 1.35)) ** 2) + sin(T * 1.2 + k * 5) * 2.4 * k; g.drawImage(silk, 0, k * 500, 420, 500 / n, 0, y0 + (yb - y0) * k, ww, (yb - y0) / n + 1); } if (c < .9) { g.globalAlpha = 1 - c; g.fillStyle = '#B07A38'; const yt = y0 + (yb - y0) * .37; rr(g, -2, yt - 5, cw * .64, 10, 5); g.fill(); g.globalAlpha = 1; } g.restore(); }
    g.fillStyle = grad(g, 0, y0 - 9, 0, y0 + 3, '#F1D49A', '#8E5B28'); rr(g, cx - w - 14, y0 - 8, w * 2 + 28, 10, 5); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * (w + 12), y0 - 3, 9, 0, TAU); g.fill(); }
  });

  add('Marble table', IV, 1, () => {
    const { cx, floor: F, bh, W, H } = E, [a, b, f] = pair(), h = bh * .86, f0 = F - bh * .02, y = F - bh * .16;
    fixed('a', (q) => { wall(q, '#FBF5EA', '#E9DCC4'); for (let i = 0; i < 4; i++) { q.fillStyle = 'rgba(255,255,255,.38)'; const x = E.cx - bh * .9 + i * bh * .36; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + bh * .2, 0); q.lineTo(x + bh * .75, y); q.lineTo(x + bh * .5, y); q.fill(); } q.save(); q.beginPath(); q.rect(0, y, W, H); q.clip(); q.fillStyle = grad(q, 0, y, 0, H, '#FFFFFF', '#E9E4DB'); q.fillRect(0, y, W, H); for (let j = 0; j < 8; j++) { let x = rnd(j) * W * 1.2 - W * .1, v = y - 10; const lean = rnd(j, 8) - .2; q.strokeStyle = j % 4 ? `rgba(120,108,92,${.1 + rnd(j, 3) * .18})` : 'rgba(189,125,63,.4)'; q.lineWidth = .6 + rnd(j, 5) * 2; q.beginPath(); q.moveTo(x, v); while (v < H) { x += lean * 26 + sin(v * .05 + j * 2) * 9 + (rnd(v | 0, j) - .5) * 9; v += 7; q.lineTo(x, v); } q.stroke(); } q.restore(); q.fillStyle = grad(q, 0, y - 4, 0, y + 3, '#C79A58', '#F0D9A8'); q.fillRect(0, y - 3, W, 4); });
    const put = (i, u) => { const z = u * (F + 60), k = 1 - cl(u * 2.4); shade(cx, f0, h * AR * (1 + u), k); g.save(); g.beginPath(); g.restore(); for (let j = 0, m = 8, l = bh * .1; j < m; j++) { g.globalAlpha = .26 * k * (1 - j / m); g.drawImage(btl(i), 0, 861 - (j + 1) * l / m / h * 861, 348, l / m / h * 861, cx - h * AR / 2, f0 + z * .3 + j * l / m, h * AR, l / m + .6); } g.globalAlpha = 1; bot(i, cx, f0 - z, h, { rot: u * .1 }); };
    if (f) { put(a, S(f, 0, .5) ** 1.4); const d = 1 - rg(f, .36, 1); put(b, d * d * d); } else { put(a, 0); const r = still * 1.3; if (r < 1 && !calm) { g.globalAlpha = (1 - r) * .6; g.strokeStyle = '#BD7D3F'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, f0, h * AR * (.5 + r * .7), h * AR * (.08 + r * .12), 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
  });

  add('Magazine page', IV, 0, () => {
    const { cx, top, floor: F, rw, W } = E, h = F - top - 6, w = min(rw * .92, h * .82), x0 = cx - w / 2, [a, b, f] = pair(); fixed('a', (q) => wall(q, '#EFE2C9', '#CDB283')); spot(cx, F - 2, w * .62, 26, '70,42,16', .6);
    const page = (i) => { i = md(i, N); return once(`page${i}${round(w)}x${round(h)}`, () => sheet(w * E.d, h * E.d, (q) => { q.scale(E.d, E.d); q.fillStyle = '#FFFCF6'; q.fillRect(0, 0, w, h); q.fillStyle = grad(q, 0, 0, 0, h, L[i].soft, '#FFF9EE'); q.fillRect(w * .34, 0, w * .66, h); q.imageSmoothingQuality = 'high'; const b = min(h * .57, w * .56 / AR), p = L[i].name.split(' '); q.fillStyle = L[i].deep; q.textBaseline = 'alphabetic'; let z = 100; q.font = `500 100px ${BIG}`; z = min(100 * w * .84 / max(...p.map((s) => q.measureText(s).width)), h * .18); q.font = `500 ${z}px ${BIG}`; q.fillText(p[0], w * .06, h * .07 + z * .75); const f2 = q.createRadialGradient(0, 0, 0, 0, 0, b * .3); f2.addColorStop(0, 'rgba(70,42,16,.45)'); f2.addColorStop(1, 'rgba(70,42,16,0)'); q.save(); q.translate(w * .67, h * .96); q.scale(1, .13); q.fillStyle = f2; q.fillRect(-b, -b, 2 * b, 2 * b); q.restore(); q.drawImage(btl(i), w * .67 - b * AR / 2, h * .96 - b, b * AR, b); q.globalAlpha = .96; q.fillText(p[1], w * .06, h * .09 + z * 1.6); q.globalAlpha = 1; q.fillStyle = '#4a3a28'; const fs = max(12, min(15, w * .042)); q.font = `500 ${fs}px ${SANS}`; L[i].by.split(', ').forEach((s, j) => q.fillText(s, w * .06, h * .95 - (2 - j) * fs * 1.6)); q.fillStyle = grad(q, 0, 0, w * .12, 0, 'rgba(80,55,25,.28)', 'rgba(80,55,25,0)'); q.fillRect(0, 0, w * .12, h); })); };
    g.fillStyle = '#F5EAD5'; for (let i = 3; i; i--) g.fillRect(x0 + i * 2, top + 6 - 3 + i * 2, w, h); if (!f) { g.drawImage(page(a), x0, top + 3, w, h); } else {
      g.drawImage(page(b), x0, top + 3, w, h); const u = ss(f), sx = cos(u * PI), k = sin(u * PI); g.fillStyle = `rgba(60,38,12,${.3 * (1 - u)})`; g.fillRect(x0, top + 3, w, h);
      const n = 24; for (let j = 0; j < n; j++) { const t0 = j / n, X = (t) => sx * t + k * .16 * sin(t * PI), Y = (t) => -k * .13 * t; const x1 = x0 + X(t0) * w, x2 = x0 + X((j + 1) / n) * w, y = top + 3 + Y(t0) * h, hh = h * (1 + k * .2 * t0); const l = min(x1, x2), ww = abs(x2 - x1) + .8; if (sx > 0) g.drawImage(page(a), t0 * w * E.d, 0, w * E.d / n, h * E.d, l, y, ww, hh); else { g.fillStyle = '#FFFAF0'; g.fillRect(l, y, ww, hh); } g.fillStyle = `rgba(70,45,15,${k * (.08 + .26 * t0)})`; g.fillRect(l, y, ww, hh); } }
  });

  add('Gift box', IV, 1, () => {
    const { cx, floor: F, bh, W } = E, [a, b, f] = pair(), h = bh * .8, w = h * .56, bxh = h * .3, y = F - bxh, dp = w * .16, sink = f ? S(f, 0, .32) * (1 - S(f, .66, 1)) : 0, shut = f ? S(f, .24, .46) * (1 - S(f, .54, .74)) : 0; fixed('a', (q) => wall(q, '#FBF3E3', '#E6D2AB', ['#E3CDA3', '#CDB07A'], F - bh * .1));
    shade(cx, F, w * 1.4); g.fillStyle = '#5a3c1c'; g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx - w / 2 + dp, y - dp * .7); g.lineTo(cx + w / 2 - dp, y - dp * .7); g.lineTo(cx + w / 2, y); g.fill();
    g.save(); g.beginPath(); g.rect(0, -99, W, y + 99); g.clip(); bot(f > .5 ? b : a, cx, y + h * .16 + sink * h * 1.02, h); g.restore();
    g.fillStyle = '#FFFDF7'; for (let i = 0; i < 9; i++) { const x = cx - w / 2 + (i + .5) * w / 9, z = 8 + rnd(i) * 12; g.globalAlpha = .92 * (1 - shut); g.beginPath(); g.moveTo(x - w * .09, y + 3); g.lineTo(x + (rnd(i, 2) - .5) * 12, y - z); g.lineTo(x + w * .09, y + 3); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = grad(g, cx - w / 2, 0, cx + w / 2, 0, '#FFFBF0', '#F1E1C0', '#DDC394'); g.fillRect(cx - w / 2, y, w, bxh); g.strokeStyle = '#C79A58'; g.lineWidth = 1; g.strokeRect(cx - w / 2 + 6, y + 6, w - 12, bxh - 12); g.fillStyle = '#F03A34'; g.textAlign = 'center'; g.font = `700 ${w * .16}px ${SANS}`; g.fillText("d'eshme", cx, y + bxh * .6); g.textAlign = 'left';
    const lx = mix(cx + w * .62, cx, shut), ly = mix(F, y + 6, shut) - sin(shut * PI) * h * .28, r = mix(1.32, 0, shut), lw = w * 1.08, lh = h * .1; g.save(); g.translate(lx, ly); g.rotate(-r); g.fillStyle = grad(g, 0, -lh, 0, 0, '#FFFDF6', '#E8D3A8'); if (r > .7) g.translate(lw / 2, 0); g.fillRect(-lw / 2, -lh, lw, lh); g.fillStyle = '#B9823E'; g.fillRect(-lw / 2, -lh * .42, lw, 3); if (shut > .4) { g.globalAlpha = rg(shut, .4, .9); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(0, -lh); g.bezierCurveTo(s * w * .3, -lh - w * .3, s * w * .34, -lh + w * .04, 0, -lh); } g.fill(); } g.restore();
  });

  add('Long gold shelf', IV, 0, () => {
    const { cx, floor: F, bh, W, rw } = E, sp = min(rw * .43, bh * .56), y = F - bh * .06; fixed('a', (q) => wall(q, '#FEFAF2', '#EFE1C6')); g.save(); g.globalAlpha = .6; for (let i = -3; i < 6; i++) { const x = cx + (i - md(P, 1)) * sp * .8 * 1.6 - bh * .3; g.fillStyle = 'rgba(255,240,205,.9)'; g.beginPath(); g.moveTo(x - bh * .08, -9); g.lineTo(x + bh * .22, -9); g.lineTo(x + bh * .52, y); g.lineTo(x + bh * .22, y); g.fill(); } g.restore();
    g.fillStyle = grad(g, 0, y, 0, y + bh * .06, '#F3DBA6', '#C1924F', '#8E5B28'); g.fillRect(0, y, W, bh * .055); g.fillStyle = '#FFF3D2'; g.fillRect(0, y, W, 2); g.fillStyle = grad(g, 0, y + bh * .055, 0, y + bh * .15, 'rgba(90,58,22,.32)', 'rgba(90,58,22,0)'); g.fillRect(0, y + bh * .055, W, bh * .1);
    for (const r of lay((o) => ({ z: -abs(o) }))) { const k = ss(1 - abs(r.o) / 1.15), h = bh * mix(.56, .93, k), x = cx + r.o * sp * (1 + .16 * (1 - k)), a = cl(2.5 - abs(r.o), 0, .5) * 2; g.globalAlpha = 1; shade(x, y + 2, h * AR, a); bot(r.i, x, y + 2, h, { a }); }
  });

  add('On still water', IV, 1, () => {
    const { cx, floor: F, bh, W, H, rw } = E, h = bh * .74, y = F - bh * .24; fixed('a', (q) => { wall(q, '#FDF3E0', '#F2D9AE'); q.fillStyle = grad(q, 0, y, 0, H, '#F1DDB4', '#D8B67B', '#C9A469'); q.fillRect(0, y, W, H); const s = q.createRadialGradient(cx, y - bh * .4, 0, cx, y - bh * .4, bh * .46); s.addColorStop(0, '#FFFDF4'); s.addColorStop(.72, '#FFF1CC'); s.addColorStop(.74, 'rgba(255,241,204,.25)'); s.addColorStop(1, 'rgba(255,241,204,0)'); q.fillStyle = s; q.fillRect(0, 0, W, y); });
    for (const r of lay((o) => ({ z: -abs(o) }))) { if (abs(r.o) > 1.3) continue; const x = cx + r.o * rw * .95, m = btl(r.i), n = 26, al = E.fade(x), len = F - y + 4, dip = y + bh * .03 + sin(T * 1.3) * 2, wob = 1 + min(3, abs(vel)) * 1.4; for (let j = 0; j < n; j++) { const k = j / n, dx = sin(j * .75 - T * 3.2) * (1 + k * 9) * .55 * wob; const sh = 861 * len / h * 1.25; g.globalAlpha = .6 * (1 - k) * al; g.drawImage(m, 0, 861 - (k + 1 / n) * sh, 348, sh / n, x - h * AR / 2 + dx, dip + k * len, h * AR, len / n + .7); } g.globalAlpha = 1; bot(r.i, x, dip, h, { a: al });
      for (let j = 0; j < 4; j++) { const q = md(T * .28 + j / 4, 1), R = h * AR * (.5 + q * 1.5); g.strokeStyle = `rgba(255,250,232,${(1 - q) * .85 * al})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, dip + 1, R, R * .17, 0, 0, TAU); g.stroke(); } }
    g.fillStyle = 'rgba(255,252,238,.8)'; for (let j = 0; j < 34; j++) { const k = rnd(j, 4), yy = y + k * k * (H - y) * .8 + 6, a = .5 + .5 * sin(T * 1.6 + j * 2); g.globalAlpha = a * .5; g.fillRect(md(rnd(j) * W + T * 5 * (k + .3), W), yy, 8 + k * 26, 1.4); } g.globalAlpha = 1;
  });

  add('One big, four small', IV, 0, () => {
    const { cx, top, floor: F, rw } = E, h = F - top, w = min(rw * .94, h * 1.5), x0 = cx - w / 2, gp = 9, wide = w > h * 1.1; fixed('a', (q) => wall(q, '#FAF2E3', '#EBDDC2'));
    const sw = (w - gp * 3) / 4, bw = w * .56, qw = (w - bw - gp * 2) / 2, qh = (h - gp) / 2, sl = wide ? [[x0, top, bw, h], [x0 + bw + gp, top, qw, qh], [x0 + bw + gp * 2 + qw, top, qw, qh], [x0 + bw + gp, top + qh + gp, qw, qh], [x0 + bw + gp * 2 + qw, top + qh + gp, qw, qh]] : [[x0, top, w, h * .68], ...[0, 1, 2, 3].map((j) => [x0 + j * (sw + gp), top + h * .68 + gp, sw, h * .32 - gp])];
    L.map((p, i) => { const d = md(i - P, N), a = floor(d), k = ss(d - a), A = sl[a], B = sl[(a + 1) % N]; return { i, r: A.map((v, j) => mix(v, B[j], k)), big: 1 - min(1, min(d, N - d)) }; }).sort((a, b) => a.big - b.big).forEach(({ i, r: [x, y, rwi, rh], big }) => { g.save(); rr(g, x, y, rwi, rh, 16); g.fillStyle = grad(g, 0, y, 0, y + rh, blend(L[i].soft, '#FFFFFF', .35), L[i].soft); g.fill(); g.clip(); spot(x + rwi / 2, y + rh * .5, rwi * .5, rh * .5, '255,255,250', .8); const b = min(rh * .88, rwi * .74 / AR), f = y + rh * .95; if (big > .3) L[i].n.slice(0, 4).forEach((n, j) => note(n[0], x + rwi / 2 + n[1] * rwi * .46, y + rh / 2 + n[2] * rh * .38 + sin(T + j * 2) * 4, n[3] * rh * .72, n[4] + sin(T * .6 + j) * .06, rg(big, .5, 1))); shade(x + rwi / 2, f, b * AR); bot(i, x + rwi / 2, f, b); g.restore(); hits.push([i, x, y, rwi, rh]); });
  });

  add('Circles of colour', IV, 1, () => {
    const { cx, floor: F, bh, W, H, mid } = E, [a, b, f] = pair(), R = Math.hypot(W, H), h = bh * .86, f0 = F - bh * .03, A = L[md(a, N)], B = L[md(b, N)], e = S(f, .1, .95); g.fillStyle = A.soft; g.fillRect(0, 0, W, H); const rings = (c, k) => { for (let j = 5; j; j--) { g.globalAlpha = .16 + (5 - j) * .07; g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(cx, mid, max(0, (j * bh * .155 + sin(T * .9 - j * .7) * 5) * k), 0, TAU); g.fill(); } g.globalAlpha = .75; g.strokeStyle = c; g.lineWidth = 1; for (const j of [2, 4]) { g.beginPath(); g.arc(cx, mid, max(0, (j * bh * .155 + sin(T * .9 - j * .7) * 5) * k), 0, TAU); g.stroke(); } g.globalAlpha = 1; };
    rings(A.deep, 1); if (f) { g.save(); g.beginPath(); g.arc(cx, mid, e * R, 0, TAU); g.clip(); g.fillStyle = B.soft; g.fillRect(0, 0, W, H); rings(B.deep, S(f, .3, 1)); g.restore(); if (e < .98) { g.strokeStyle = '#FFFDF6'; g.lineWidth = 5; g.beginPath(); g.arc(cx, mid, e * R, 0, TAU); g.stroke(); } }
    const u = S(f, 0, .42), v = S(f, .36, 1); shade(cx, f0, h * AR, f ? max(1 - u * 1.5, rg(v, .5, 1)) : 1); if (u < 1) bot(a, cx, mix(f0, mid + h * .1, u), h * (1 - u * .8), { rot: -u * 1.1, a: 1 - rg(u, .7, 1) }); if (v > 0) bot(b, cx, mix(mid + h * .1, f0, v), h * mix(.2, 1, v), { rot: (1 - v) * 1.1, a: rg(v, 0, .3) });
  });

  add('Jodhpur arches', IV, 0, () => {
    const { cx, top, floor: F, bh, W, H, rw } = E, sp = min(rw * .92, bh * .86), aw = sp * .76, ah = min((F - top) * .88, aw * 1.75), y = F - 8, R = aw / 2;
    fixed('a', (q) => { q.fillStyle = grad(q, 0, 0, 0, H, '#FFF3D6', '#F9D79B', '#EDB878'); q.fillRect(0, 0, W, H); });
    const hill = (k, c, s, hh) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) { const u = (x + P * sp * k) / s; g.lineTo(x, y - hh * (.55 + .28 * sin(u) + .17 * sin(u * 2.3 + 1))); } g.lineTo(W, H); g.fill(); }; hill(.12, '#E9BE85', 150, bh * .5);
    g.fillStyle = '#DDA768'; { const x = cx - bh * .2 - sin(P / N * TAU) * 40, b = y - bh * .28; for (let i = 0; i < 9; i++) { const q = x + i * bh * .062 - bh * .06, z = bh * (.1 + rnd(i, 7) * .11); g.fillRect(q, b - z, bh * .06, z + bh * .3); if (i % 2) { g.beginPath(); g.arc(q + bh * .03, b - z, bh * .03, PI, TAU); g.fill(); } } } hill(.3, '#D59A5B', 95, bh * .3);
    const arch = (q, x, m) => { const r = R + m, s = y - ah + R * 1.02, n = 7, tip = s - r * 1.12, pt = (k) => { const a = PI - k * PI; return [x + cos(a) * r, s - sin(a) ** .8 * (s - tip)]; }; q.moveTo(x - r, y); q.lineTo(x - r, s); for (let j = 0; j < n; j++) { const [ax, ay] = pt(j / n), [bx, by] = pt((j + 1) / n), mx = (ax + bx) / 2, my = (ay + by) / 2, dx = mx - x, dy = my - (s - r * .1), l = sqrt(dx * dx + dy * dy) || 1; q.quadraticCurveTo(mx + dx / l * r * .3, my + dy / l * r * .3, bx, by); } q.lineTo(x + r, y); };
    const I = [-2, -1, 0, 1, 2], xs = I.map((j) => cx + (j - (P - round(P))) * sp); I.forEach((j, q) => { const i = round(P) + j, x = xs[q]; if (abs(x - cx) > W) return; const h = min(ah * .82, aw * .8 / AR); spot(x, y - h * .5, aw * .62, ah * .5, '255,248,222', .85); shade(x, y - 2, h * AR); bot(i, x, y - 2, h); });
    g.beginPath(); g.rect(-9, -9, W + 18, H + 18); xs.forEach((x) => { arch(g, x, 0); g.closePath(); }); g.fillStyle = grad(g, 0, 0, 0, H, '#F9ECD5', '#EBD2AB', '#DDBC8C'); g.fill('evenodd'); xs.forEach((x) => { for (const [m, c, l] of [[0, '#A8743A', 2], [8, '#C9A067', 1.2]]) { g.beginPath(); arch(g, x, m); g.strokeStyle = c; g.lineWidth = l; g.stroke(); } const p = x + sp / 2; g.fillStyle = grad(g, p - 14, 0, p + 14, 0, '#FFF9EC', '#D2AE79'); const pw = (sp - aw) * .3; rr(g, p - pw / 2, y - ah * .56, pw, ah * .56, 3); g.fill(); for (const k of [.56, .02]) { rr(g, p - pw * .8, y - ah * k - 5, pw * 1.6, 10, 3); g.fill(); } }); g.fillStyle = grad(g, 0, y, 0, y + 12, '#FFF7E6', '#B98B50'); g.fillRect(0, y, W, 11);
  });

  let sw = 0, sv = 0;
  add('Gold swing', IV, 1, (dt) => {
    const { cx, top, floor: F, bh, rw, W } = E, h = bh * .7, y0 = top + 4, len = F - h - y0 - bh * .07; sv += (-sw * 26 - sv * 1.5 - vel * 1.7) * dt; sw = cl(sw + sv * dt, -.6, .6); fixed('a', (q) => wall(q, '#FCF5E8', '#EAD8B4', ['#E8D5AE', '#D5BB88'], F - bh * .05)); const an = sw + sin(T * 1.1) * .035;
    for (const r of lay((o) => ({ z: -abs(o) }))) { const k = ss(1 - abs(r.o)), x = cx + r.o * rw * .72; const fa = E.fade(x); if (abs(r.o) > 1.6 || !fa) continue; const a = an * mix(.6, 1, k), hh = h * mix(.72, 1, k), R = len + hh; shade(x + sin(a) * R, F + bh * .012, hh * AR, .8 * fa); g.save(); g.globalAlpha = fa; g.translate(x, y0); g.rotate(-a); g.strokeStyle = '#B5813F'; g.lineWidth = 1.6; const w = hh * AR * .62; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w, len + hh * 1); g.moveTo(0, 0); g.lineTo(w, len + hh * 1); g.stroke(); bot(r.i, 0, len + hh, hh); g.fillStyle = grad(g, 0, len + hh, 0, len + hh + 9, '#F6E0AE', '#9A6830'); rr(g, -w - 8, len + hh - 1, w * 2 + 16, 9, 4); g.fill(); g.restore(); hits.pop(); hits.push([r.i, x - 60, y0, 120, F - y0]); g.globalAlpha = fa; g.fillStyle = '#B5813F'; g.beginPath(); g.arc(x, y0, 6, 0, TAU); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = grad(g, 0, y0 - 9, 0, y0 + 1, '#F6E0AE', '#9A6830'); const l = W > 800 ? cx - rw * .6 : -9; g.fillRect(l, y0 - 7, W - l + 9, 8);
  });

  add('Running names', IV, 0, () => {
    const { cx, top, floor: F, bh, W, H } = E, [a, b, f] = pair(), h = F - top, n = 4, z = h / n; g.fillStyle = blend('#FFFFFF', L[md(a, N)].soft, .55); g.fillStyle = tone('soft'); g.fillRect(0, 0, W, H); fixed('v', (q) => { q.fillStyle = grad(q, 0, 0, 0, H, 'rgba(255,253,246,.8)', 'rgba(255,253,246,.3)', 'rgba(255,253,246,.75)'); q.fillRect(0, 0, W, H); });
    const line = (i, j, al, dy) => { if (al <= 0) return; const p = L[md(i, N)], fs = z * .92, s = once(`run${md(i, N)}${j % 2}${round(fs)}`, () => { const q0 = sheet(1, 1).getContext('2d'), fo = `500 ${fs}px ${BIG}`; q0.font = fo; const t = p.name + '   ', w = q0.measureText(t).width; return sheet(w * E.d, z * 1.25 * E.d, (q) => { q.scale(E.d, E.d); q.font = fo; q.textBaseline = 'alphabetic'; if (j % 2) { q.fillStyle = p.deep; q.fillText(t, 0, z * .92); } else { q.strokeStyle = p.deep; q.lineWidth = 1.1; q.strokeText(t, 0, z * .92); } }); }), w = s.width / E.d; g.save(); g.beginPath(); g.rect(0, top + j * z - z * .08, W, z * 1.16); g.clip(); g.globalAlpha = (j % 2 ? .62 : .6) * al; for (let x = -md((j % 2 ? -1 : 1) * (T * 34 + P * 130) + j * 90, w); x < W; x += w) g.drawImage(s, x, top + j * z + dy * z, w, s.height / E.d); g.restore(); };
    for (let j = 0; j < n; j++) { const u = S(f, j * .1, .5 + j * .1); line(a, j, 1 - u, -u); if (f) line(b, j, u, 1 - u); }
    for (const r of lay((o) => ({ z: -abs(o) }))) { if (abs(r.o) >= 1) continue; const k = ss(1 - abs(r.o)), hh = bh * .97; shade(cx + r.o * W * .8, F, hh * AR, k); bot(r.i, cx + r.o * W * .8, F, hh, { rot: r.o * .25 }); }
  });

  add('Silk ribbon', IV, 1, () => {
    const { cx, floor: F, bh, W, rw } = E, h = bh * .78, base = F - bh * .16, l = min(rw * .95, bh * 1.15) / TAU * 1.0, wv = (x, k = 0) => base + sin((x - cx) / l + P * 2.2 + .9 * sin(P * PI) + k) * bh * .05 + sin((x - cx) / l * .5 - T * .8 + k) * bh * .025; fixed('a', (q) => wall(q, '#FEF9EF', '#F0E2C8'));
    const band = (d0, d1, k0, k1, c) => { g.fillStyle = c; g.beginPath(); for (let x = -10; x <= W + 10; x += 9) g.lineTo(x, wv(x, k0) + d0); for (let x = W + 10; x >= -10; x -= 9) g.lineTo(x, wv(x, k1) + d1); g.fill(); }; const u = bh * .01; g.globalAlpha = .25; band(u * 9, u * 24, .1, .5, '#8a6030'); g.globalAlpha = 1; band(-u * 3, u * 15, -.25, .55, grad(g, 0, 0, W, 0, '#D9AE68', '#F9E5B8', '#C08D48', '#F6DCA4', '#D4A65F')); band(u * 1, u * 6, -.05, .2, 'rgba(255,250,232,.6)'); band(u * 11, u * 15, .35, .55, 'rgba(130,85,30,.35)');
    for (const r of lay((o) => ({ z: -abs(o) }))) { const x = cx + r.o * min(rw * .72, bh * .8); if (x < -90 || x > W + 90 || abs(r.o) > 2) continue; const k = ss(1 - abs(r.o) / 1.4), y = wv(x, .05) + u * 5, hh = h * mix(.66, 1, k), s = atan2(wv(x + 12) - wv(x - 12), 24); const a = rg(abs(r.o), 2, 1.5) * E.fade(x); shade(x, y, hh * AR, .8 * a); bot(r.i, x, y, hh, { rot: s * .45, a }); }
  });

  add('Spotlight', DK, 0, () => {
    const { cx, top, floor: F, bh, W, H, rw } = E, sp = min(rw / 5.1, bh * .4), y = F - bh * .05, xi = (i) => cx + (i - 2) * sp, q = md(P, N), a = floor(q), f = ss(q - a), x = mix(xi(a), xi((a + 1) % N), f);
    fixed('a', (c) => { c.fillStyle = grad(c, 0, 0, 0, H, '#24140B', '#3B2212', '#1A0E07'); c.fillRect(0, 0, W, H); c.fillStyle = grad(c, 0, y - bh * .1, 0, H, '#4A2C17', '#1A0E07'); c.fillRect(0, y - bh * .1, W, H); });
    const near = L.map((_, i) => ss(1 - abs(off(i)) * 1.15)); L.forEach((_, i) => { if (near[i] < .99) { const h = min(bh * .62, sp / AR * .92); shade(xi(i), y - bh * .04, h * AR, 1, '10,5,2'); bot(i, xi(i), y - bh * .04, h, { img: tinted(i, '#1c0f07', .72), a: 1 - near[i] }); } });
    const lx = cx + sin(T * .5) * 6, ly = top - 8, b = bh * .26; g.globalCompositeOperation = 'lighter'; g.fillStyle = grad(g, 0, ly, 0, y, 'rgba(255,214,140,.5)', 'rgba(255,196,110,.1)'); g.beginPath(); g.moveTo(lx - 9, ly); g.lineTo(lx + 9, ly); g.lineTo(x + b, y); g.ellipse(x, y, b, b * .2, 0, 0, PI); g.fill(); spot(x, y, b * 1.25, b * .28, '255,205,125', .8); spot(x, y - bh * .4, bh * .42, bh * .55, '255,180,90', .3); for (let j = 0; j < 26; j++) { const k = md(rnd(j) + T * .02 * (1 + rnd(j, 2)), 1); spot(mix(lx, x, k) + (rnd(j, 3) - .5) * 2 * mix(9, b, k), mix(ly, y, k), 3, 3, '255,230,180', .5 * (.5 + .5 * sin(T * 2 + j))); } g.globalCompositeOperation = 'source-over';
    L.forEach((_, i) => { if (near[i] > .01) { const h = mix(min(bh * .62, sp / AR * .92), bh * .84, near[i]); shade(xi(i), y, h * AR, near[i], '12,6,2'); bot(i, cl(xi(i), h * AR / 2 + 8, W - h * AR / 2 - 8), y, h, { a: near[i] }); } });
  });

  add('Falling petals', IV, 1, () => {
    const { cx, floor: F, bh, W, H, mid } = E, [a, b, f] = pair(), h = bh * .86, f0 = F - bh * .03, c = f ? sin(f * PI) : 0, m = S(f, .42, .58); fixed('a', (q) => wall(q, '#FFF9F2', '#F1DDCB', ['#F0DCC8', '#DFC2A9'], F - bh * .1)); shade(cx, f0, h * AR); const pt = (n) => once('pet' + n, () => sheet(60, 80, (q) => { q.translate(30, 40); q.beginPath(); q.moveTo(0, 36); q.bezierCurveTo(-34, 12, -26, -34, 0, -34 + n * 4); q.bezierCurveTo(26, -34, 34, 12, 0, 36); q.fillStyle = grad(q, -20, -30, 14, 36, ...[['#FFFDF8', '#F6D8C8'], ['#FFF1EA', '#E9B3A3'], ['#FFFFFF', '#F2E2C2']][n]); q.fill(); q.strokeStyle = 'rgba(170,100,80,.28)'; q.beginPath(); q.moveTo(0, 34); q.quadraticCurveTo(4, 0, 0, -26); q.stroke(); }));
    const fall = (front) => { for (let j = 0; j < 58; j++) { const fr = j % 2 === 0; if (fr !== front) continue; const v = .035 + rnd(j, 1) * .05, y = md(rnd(j) + T * v, 1) * (F + 60) - 30, x = rnd(j, 2) * W + sin(T * .8 + j) * 26, an = j * 2.399 + f * 7, r = bh * (.06 + .4 * sqrt(rnd(j, 5))), k = S(c, .1, .95), px = mix(x, cx + cos(an) * r * .75, k), py = mix(y, mid + sin(an) * r * 1.12, k), z = (8 + rnd(j, 3) * 13) * mix(1, 2.3, k); g.save(); g.globalAlpha = fr ? .95 : .7; g.translate(px, py); g.rotate(T * (rnd(j, 4) - .5) * 1.6 + j + k * 3); g.scale(1, .55 + .45 * abs(cos(T * 1.1 + j))); g.drawImage(pt(j % 3), -z, -z * 1.33, z * 2, z * 2.66); g.restore(); } };
    fall(false); bot(a, cx, f0, h, { a: 1 - m }); if (m) bot(b, cx, f0, h, { a: m }); fall(true);
  });

  add('Rising steps', IV, 0, () => {
    const { cx, floor: F, bh, W, rw } = E, w = min(rw * .29, bh * .42); fixed('a', (q) => wall(q, '#FBF3E4', '#E5D2AD', ['#E2CDA2', '#D0B481'], F - 14));
    for (const r of lay((o) => ({ z: -abs(o) }))) { const k = ss(1 - abs(r.o) / 1.6), a = rg(abs(r.o), 2.5, 2.05); if (!a) continue; const x = cx + r.o * w * 1.04, hh = bh * mix(.08, .25, k), h = min(bh * .72, w / AR * 1.02) * mix(.72, 1, k), y = F - hh, e = w * .1; g.globalAlpha = a; g.fillStyle = grad(g, x - w / 2, 0, x + w / 2, 0, '#FFFCF4', '#EFDFC0', '#CFB07C'); g.fillRect(x - w / 2, y, w, hh + 4); g.fillStyle = '#FFFEFA'; g.beginPath(); g.moveTo(x - w / 2, y + 1); g.lineTo(x - w / 2 + e, y - e * 1.4); g.lineTo(x + w / 2 - e, y - e * 1.4); g.lineTo(x + w / 2, y + 1); g.fill(); g.fillStyle = '#C08D48'; g.fillRect(x - w / 2, y, w, 3); g.globalAlpha = 1; shade(x, y - e * .5, h * AR, a); bot(r.i, x, y - e * .5, h, { a }); }
  });

  /* ---- ten more in the way of 137: every perfume in one line on a shelf, each time moving differently (148 to 157) ---- */
  pic('bottles/cap'); pic('bottles/pump');
  const row = (sp, small, big, f) => lay((o) => ({ z: -abs(o) })).forEach((r) => { const k = ss(1 - abs(r.o) / 1.15), a = cl(2.5 - abs(r.o), 0, .5) * 2; f(r.i, E.cx + r.o * sp * (1 + .16 * (1 - k)), E.bh * mix(small, big, k), a, k, r.o); });
  const gap = () => min(E.rw * .43, E.bh * .56);
  const SH = { gold: ['#F3DBA6', '#C1924F', '#8E5B28', '#FFF3D2'], stone: ['#FFFFFF', '#F1ECE3', '#D3CABB', '#FFFFFF'], wood: ['#B98455', '#8E5C35', '#5F3A1E', '#D9AB7C'], rose: ['#F8E0D2', '#DDB19A', '#B47F67', '#FFF4EC'] };
  const shelf = (y, c, t = .055, x = 0, w = E.W) => { const { bh } = E, [a, b, d, e] = SH[c]; g.fillStyle = grad(g, 0, y, 0, y + bh * t, a, b, d); g.fillRect(x, y, w, bh * t); g.fillStyle = e; g.fillRect(x, y, w, 2); g.fillStyle = grad(g, 0, y + bh * t, 0, y + bh * (t + .1), 'rgba(90,58,22,.3)', 'rgba(90,58,22,0)'); g.fillRect(x, y + bh * t, w, bh * .1); };
  const big = (o) => rg(1 - abs(o), .35, 1);                 // 0 while it is on its way, 1 when it stands in the middle

  add('Notes on the shelf', IV, 0, () => {
    const { floor: F, bh, cx, rw } = E, y = F - bh * .06, sp = min(rw * .62, bh * .74); fixed('a', (q) => wall(q, '#FEFAF2', '#EFE1C6')); shelf(y, 'gold'); row(sp, .5, .86, (i, x, h, a) => { shade(x, y + 2, h * AR, a); bot(i, x, y + 2, h, { a }); });
    L.forEach((p, i) => { const o = off(i), k = big(o), bx = cx + o * sp; if (!k) return; p.n.slice(0, 4).forEach((n, j) => { const e = rg(k, j * .1, .7 + j * .1), sd = [1, -1, 1, -1][j], q = pics['notes/' + n[0]], s = min(rw * .2, bh * .235) * [1.15, 1.1, .72, .74][j], hh = s * q.height / q.width, tx = bx + sd * min(rw * [.35, .355, .23, .235][j], bh * [.38, .385, .26, .265][j]), jump = sin(e * PI) * bh * .34 + (e > .72 ? abs(sin((e - .72) / .28 * PI)) * bh * .035 : 0), yy = y + 3 - hh * .46 + (j > 1 ? bh * .028 : 0); if (e <= 0) return; shade(mix(bx, tx, e), y + 3 + (j > 1 ? bh * .02 : 0), s * .8, e * .8); note(n[0], mix(bx, tx, ss(e)), yy - jump, s * mix(.4, 1, e), (1 - e) * sd * 4 + n[4] * .4, rg(e, 0, .2)); }); });
  });

  add('Hopping bottles', IV, 0, () => {
    const { floor: F, bh, W } = E, y = F - bh * .07; fixed('a', (q) => { wall(q, '#FFFDFA', '#EDE7DC'); q.save(); q.beginPath(); q.rect(0, y, W, bh * .06); q.clip(); q.restore(); }); shelf(y, 'stone', .07); g.fillStyle = '#C79A58'; g.fillRect(0, y + bh * .068, W, 3);
    const f = P - floor(P), up = sin(f * PI), land = f ? 0 : max(0, 1 - still * 3.2) * sin(min(1, still * 3.2) * PI); row(gap(), .56, .86, (i, x, h, a, k, o) => { const d = cl(f * 1.25 - abs(o) * .06), j = sin(cl(d) * PI) * bh * (.13 + .07 * k), sq = 1 + (up > .02 ? sin(f * TAU) * -.02 : land * -.05); shade(x, y + 2, h * AR * (1 - j / bh), a * (1 - j / bh * 2.4)); bot(i, x, y + 2 - j, h * sq, { a, rot: sin(f * TAU) * .09 * (k + .3) }); });
  });

  add('Two shelves', IV, 0, () => {
    const { floor: F, top, bh, cx, W, rw } = E, y = F - bh * .05, y2 = top + bh * .35, sp = min(rw * .25, bh * .24), h2 = min(bh * .29, sp * .9 / AR); fixed('a', (q) => wall(q, '#FBF3E3', '#E8D6B2')); shelf(y2, 'gold', .03); shelf(y, 'gold');
    for (let j = -8; j <= 8; j++) { const c = round(-P) + j, o = c + P, x = cx + o * sp; if (x < -60 || x > W + 60) continue; const id = md(-c, N); shade(x, y2 + 2, h2 * AR); bot(id, x, y2 + 2, h2); const k = ss(1 - abs(o)); if (k > .02) { g.globalAlpha = k; g.fillStyle = '#C1924F'; g.beginPath(); g.moveTo(x, y2 + bh * .075); g.lineTo(x - 7, y2 + bh * .05); g.lineTo(x + 7, y2 + bh * .05); g.fill(); g.globalAlpha = 1; } }
    row(min(rw * .5, bh * .5), .34, .55, (i, x, h, a) => { shade(x, y + 2, h * AR, a); bot(i, x, y + 2, h, { a }); });
  });

  add('Ring of light', IV, 0, () => {
    const { floor: F, bh, cx, W } = E, y = F - bh * .06, R = bh * .4, my = y - bh * .47, f = abs(P - round(P)), k = ss(1 - f * 2); fixed('a', (q) => { q.fillStyle = grad(q, 0, 0, 0, E.H, '#F6E9D2', '#DFC79C'); q.fillRect(0, 0, W, E.H); });
    spot(cx, my, R * 1.9, R * 1.9, '255,246,214', .35 + .65 * k); g.lineCap = 'round'; g.strokeStyle = '#D9BE8C'; g.lineWidth = 7; g.beginPath(); g.arc(cx, my, R, 0, TAU); g.stroke(); const a0 = -PI / 2; for (const [w, c] of [[20, 'rgba(255,240,196,.45)'], [11, 'rgba(255,248,220,.8)'], [5, '#FFFFFF']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, my, R, a0 - k * PI, a0 + k * PI); if (k > .01) g.stroke(); } g.lineCap = 'butt';
    shelf(y, 'gold'); spot(cx, y + 3, bh * .7, bh * .04, '255,250,225', k); row(gap(), .54, .88, (i, x, h, a, q) => { shade(x, y + 2, h * AR, a); bot(i, x, y + 2, h, { a }); bot(i, x, y + 2, h, { img: tinted(i, '#7a5a2c', .5), a: a * (1 - q) * .5 }); });
  });

  add('Little gold carts', IV, 0, () => {
    const { floor: F, bh, W, cx } = E, sp = gap() * 1.12, y = F - bh * .04, rr0 = bh * .036, top = y - rr0 * 2 - bh * .035; fixed('a', (q) => wall(q, '#FEF8EE', '#EED9BE')); g.fillStyle = '#A9753A'; for (let i = -1; i < W / 34 + 2; i++) g.fillRect(i * 34 - md(P * sp, 34), y + 4, 15, bh * .022); g.fillStyle = grad(g, 0, y - 1, 0, y + 6, '#F6E0AE', '#9A6830'); g.fillRect(0, y - 1, W, 6);
    const lean = cl(-vel * .05, -.13, .13); row(sp, .5, .8, (i, x, h, a, k) => { const w = h * AR * 1.2, s = h / bh / .8; g.globalAlpha = a; shade(x, y + 2, w, a * .8); g.globalAlpha = a; const ty = y - rr0 * s * 2 - bh * .03 * s; g.fillStyle = grad(g, 0, ty, 0, ty + bh * .035 * s, '#FBE9C0', '#C1924F', '#8E5B28'); rr(g, x - w / 2, ty, w, bh * .035 * s, 5); g.fill(); for (const d of [-.32, .32]) { const wx = x + d * w, r = rr0 * s, an = P * sp / r; g.fillStyle = '#7A4B20'; g.beginPath(); g.arc(wx, y - r, r, 0, TAU); g.fill(); g.strokeStyle = '#F0D39A'; g.lineWidth = 1.8; g.beginPath(); g.arc(wx, y - r, r * .8, 0, TAU); for (let j = 0; j < 3; j++) { const b = -an + j * PI / 3; g.moveTo(wx + cos(b) * r * .8, y - r + sin(b) * r * .8); g.lineTo(wx - cos(b) * r * .8, y - r - sin(b) * r * .8); } g.stroke(); } g.globalAlpha = 1; shade(x, ty + 1, h * AR, a); bot(i, x, ty + 2, h, { a, rot: lean * (.6 + .4 * k) }); });
  });

  add('Round hill', IV, 0, () => {
    const { floor: F, bh, W, H, cx, rw } = E, R = W >= 800 ? rw * 2 : max(rw * .95, bh * 1.15), y = F - bh * .1, cy = y + R, st = min(.5, rw * .47 / R); fixed('a', (q) => wall(q, '#FFF8F0', '#F1DACB')); g.fillStyle = 'rgba(120,75,50,.18)'; g.beginPath(); g.arc(cx, cy + 6, R + 9, 0, TAU); g.fill(); g.fillStyle = grad(g, 0, y, 0, y + R * .45, '#FFF7F0', '#EBC9B6', '#D2A48E'); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.strokeStyle = '#C79A58'; g.lineWidth = 3; g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R - 12, 0, TAU); g.stroke();
    g.fillStyle = '#C08D48'; for (let j = -60; j < 60; j++) { const a = j * TAU / 120 - md(P * st, TAU / 120); if (abs(a) > 1.2) continue; g.beginPath(); g.arc(cx + sin(a) * (R - 6), cy - cos(a) * (R - 6), 1.7, 0, TAU); g.fill(); }
    lay((o) => ({ z: -abs(o) })).forEach(({ i, o }) => { const a = o * st, k = ss(1 - abs(o) / 1.2), h = bh * mix(.55, .84, k), al = cl(2.5 - abs(o), 0, .4) / .4; g.save(); g.translate(cx, cy); g.rotate(a); shade(0, -R + 1, h * AR, al); bot(i, 0, -R + 2, h, { a: al }); g.restore(); if (al > .3) hits.pop(); hits.push([i, cx + sin(a) * (R + h / 2) - h * AR / 2, cy - cos(a) * (R + h / 2) - h / 2, h * AR, h]); });
  });

  add('Shining glass shelf', IV, 0, () => {
    const { floor: F, bh, W, H, cx } = E, y = F - bh * .14; fixed('a', (q) => { wall(q, '#FFFEFB', '#ECE3D3'); }); const shine = (i, x, foot, h, u) => { if (u <= 0 || u >= 1) return; const c = memo.sh ||= sheet(174, 430), q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 174, 430); q.drawImage(btl(i), 0, 0, 174, 430); q.globalCompositeOperation = 'source-in'; const p = mix(-120, 300, u); q.fillStyle = grad(q, p - 46, 0, p + 46, 26, 'rgba(255,255,255,0)', 'rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); q.fillRect(0, 0, 174, 430); g.drawImage(c, x - h * AR / 2, foot - h, h * AR, h); };
    row(gap(), .54, .84, (i, x, h, a, k) => { const n = 9, l = bh * .16; for (let j = 0; j < n; j++) { g.globalAlpha = a * .34 * (1 - j / n); g.drawImage(btl(i), 0, 861 - (j + 1) * l / n / h * 861, 348, l / n / h * 861, x - h * AR / 2, y + bh * .02 + j * l / n, h * AR, l / n + .6); } g.globalAlpha = 1; });
    g.fillStyle = grad(g, 0, y - 2, 0, y + bh * .035, 'rgba(255,255,255,.95)', 'rgba(205,226,222,.5)', 'rgba(150,186,180,.75)'); g.fillRect(0, y - 1, W, bh * .032); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(0, y - 1, W, 1.6); g.fillStyle = 'rgba(120,160,154,.8)'; g.fillRect(0, y + bh * .03, W, 1.4); for (const x of [cx - W * .38, cx + W * .38]) { g.fillStyle = grad(g, x - 7, 0, x + 7, 0, '#F6E0AE', '#9A6830'); rr(g, x - 7, y - 6, 14, bh * .032 + 12, 4); g.fill(); }
    row(gap(), .54, .84, (i, x, h, a, k, o) => { shade(x, y + 1, h * AR, a * .8); bot(i, x, y + 1, h, { a }); if (abs(o) < .02 && !calm) shine(i, x, y + 1, h, md(still, 2.8) / 1.1); });
  });

  add('Coming from far', IV, 0, () => {
    const { floor: F, top, bh, W, H, cx, rw } = E, hx = cx + rw * .3, hy = top + bh * .3, y = F - bh * .08, at = (d) => { const s = 1 / (1 + d * .85); return [mix(hx, cx - rw * .04, s), mix(hy, y, s), s]; }; fixed('a', (q) => { q.fillStyle = grad(q, 0, 0, 0, H, '#FFFBF3', '#F2E4C9'); q.fillRect(0, 0, W, H); q.fillStyle = grad(q, 0, hy, 0, H, '#F6EBD6', '#DCC598'); q.fillRect(0, hy, W, H - hy); });
    g.save(); g.beginPath(); g.rect(0, 0, W, F - bh * .025); g.clip(); const edge = (d, e) => { const [x, yy, s] = at(d); return [x + e * bh * .36 * s, yy + bh * .02 * s]; }; g.beginPath(); g.moveTo(...edge(40, -1)); g.lineTo(...edge(-.72, -1)); g.lineTo(...edge(-.72, 1)); g.lineTo(...edge(40, 1)); g.closePath(); g.fillStyle = grad(g, 0, hy, 0, H, '#FFF9EA', '#E9CD97', '#C79A58'); g.fill(); g.strokeStyle = '#B07A38'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(142,91,40,.4)'; g.lineWidth = 1.4; for (let j = 0; j < 9; j++) { const d = j - md(P, 1) - .5; if (d < -.7) continue; g.beginPath(); g.moveTo(...edge(d, -1)); g.lineTo(...edge(d, 1)); g.stroke(); } g.restore(); g.fillStyle = grad(g, 0, F - bh * .025, 0, F, '#C1924F', '#8E5B28'); const p0 = -(1 / ((F - bh * .025 - hy - 0) / (y + bh * .02 - hy)) - 1) / -.85, e0 = edge(p0, -1), e1 = edge(p0, 1); g.fillRect(e0[0], F - bh * .025, e1[0] - e0[0], bh * .022);
    L.map((_, i) => { const d = md(i - P + .9, N) - .9; return { i, d }; }).sort((a, b) => b.d - a.d).forEach(({ i, d }) => { const u = max(0, -d), [x, yy, s] = at(max(d, -.0)), h = bh * .86 * s * (1 + u * .5), a = d < 0 ? 1 - ss(u / .85) : cl((4.1 - d) * 2); shade(x - u * rw * .7, yy + u * bh * .03, h * AR, a); bot(i, x - u * rw * .7, yy + u * bh * .03, h, { a }); if (d > .4) bot(i, x, yy, h, { img: tinted(i, '#F6EBD4', .85), a: a * cl(d * .17, 0, .6) }); });
  });

  add('Cap opens, sprays', IV, 0, () => {
    const { floor: F, bh, W } = E, y = F - bh * .06; fixed('a', (q) => wall(q, '#F5E4C3', '#D9B87F')); shelf(y, 'wood');
    const open = (i) => once('open' + i, () => sheet(348, 861, (q) => { const m = pics['bottles/pump'], dk = sheet(110, 245, (z) => { z.drawImage(m, 0, 0, 110, 245); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#4d3110'; z.fillRect(0, 0, 110, 245); }); q.save(); q.beginPath(); q.rect(0, 0, 348, 240); q.clip(); for (const z of [dk, dk, m]) q.drawImage(z, 119, 132, 110, 245); q.restore(); q.drawImage(btl(i), 0, 235, 348, 626, 0, 235, 348, 626); }));
    row(gap() * 1.05, .52, .78, (i, x, h, a, k, o) => { const e = calm ? 0 : S(1 - abs(o), .86, 1) * (abs(o) < .001 ? S(still, .1, .8) * (1 - S(still, 2.1, 2.7)) : 0); shade(x, y + 2, h * AR, a); if (e < .003) return bot(i, x, y + 2, h, { a }); bot(i, x, y + 2, h, { img: open(i) }); const c = h * 237 / 861, sw2 = h * AR; g.save(); g.translate(x + e * h * .16, y + 2 - h + c / 2 - e * h * .2); g.rotate(e * .42); g.drawImage(pics['bottles/cap'], -sw2 / 2, -c / 2, sw2, c); g.restore();
      const t = still - .85; if (t > 0 && t < 2) for (let j = 0; j < 13; j++) { const s = rnd(j) * .35, q = rg(t, s, s + 1.45); if (q <= 0 || q >= 1) continue; const g1 = 1 - (1 - q) ** 3, an = PI + (rnd(j, 1) - .5) * .8, r = g1 * h * (.25 + rnd(j, 2) * .5), z = h * (.03 + g1 * .17); g.globalAlpha = sin(q * PI) * .9; g.drawImage(puff(j % 4, '255,253,247'), x - h * .05 + cos(an) * r - z, y - h * .82 + sin(an) * r - z, z * 2, z * 2); } g.globalAlpha = 1; });
  });

  add('Picture gallery', IV, 0, () => {
    const { floor: F, top, bh, W, cx, rw } = E, y = F - bh * .05, sp = min(rw * .74, bh * .8), fw = min(sp * .86, bh * .66), fh = bh * .8, fy = max(top + 14, y - bh * .1 - fh); fixed('a', (q) => { wall(q, '#F7F1E6', '#E3D6BE'); q.strokeStyle = 'rgba(160,125,75,.22)'; q.lineWidth = 1; });
    const f = P - round(P); for (let j = -2; j <= 2; j++) { const o = j - f, i = md(round(P) + j, N), x = cx + o * sp * 1.12, k = ss(1 - abs(o)); if (abs(x - cx) > W) continue; const x0 = x - fw / 2; g.fillStyle = 'rgba(80,52,20,.2)'; g.fillRect(x0 + 6, fy + 9, fw, fh); g.fillStyle = grad(g, x0, fy, x0 + fw, fy + fh, '#F3DBA6', '#B98645', '#EBCB8D'); g.fillRect(x0, fy, fw, fh); g.fillStyle = '#FFFDF7'; g.fillRect(x0 + 7, fy + 7, fw - 14, fh - 14); g.save(); g.beginPath(); g.rect(x0 + 18, fy + 18, fw - 36, fh - 36); g.clip(); g.fillStyle = L[i].soft; g.fillRect(x0, fy, fw, fh); L[i].n.forEach((n, q) => note(n[0], x + n[1] * fw * .42 - o * fw * .22, fy + fh * .46 + n[2] * fh * .44, n[3] * fw * 1.05, n[4] + o * .5)); g.restore(); spot(x, fy + fh * .1, fw * .7, fh * .5, '255,246,214', .55 * k); g.fillStyle = grad(g, 0, fy - 14, 0, fy - 4, '#F6E0AE', '#9A6830'); rr(g, x - fw * .17, fy - 12, fw * .34, 8, 4); g.fill(); }
    shelf(y, 'gold', .045); for (const r of lay((o) => ({ z: -abs(o) }))) { const k = ss(1 - abs(r.o)), x = cx + r.o * sp * 1.36, h = bh * mix(.55, .74, k), a = rg(abs(r.o), 2.2, 1.8); shade(x, y + 2, h * AR, a); bot(r.i, x, y + 2, h, { a }); }
  });

  /* ---- page ---- */
  const FROM = +document.body.dataset.from || 128; V.splice(0, FROM - 128); let shown = -1;   // data-from: show only the looks from this number on
  function info() {
    const i = md(round(P), N); if (i === shown) return; shown = i; const p = L[i], t = $('txt'); t.querySelector('h3').textContent = p.name; t.querySelector('p').textContent = p.by; $('price').innerHTML = `${p.price}<span>20 ml</span>`; $('buy').textContent = 'Add to bag';
    for (const e of [t, $('price')]) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } $('dots').querySelectorAll('[data-i]').forEach((b, j) => b.setAttribute('aria-current', j === i));
  }
  function size() {
    const W = stage.clientWidth, H = stage.clientHeight, d = min(devicePixelRatio || 1, 2), box = stage.getBoundingClientRect(), hd = $('head').getBoundingClientRect(), nf = $('info').getBoundingClientRect(), side = V[view].side && W >= 800; cv.width = round(W * d); cv.height = round(H * d); back = {};
    const top = side ? 40 : hd.bottom - box.top + 12, F = side ? H - 46 : nf.top - box.top - 14, x0 = side ? W * .4 : 0; E = { W, H, d, top, floor: F, rw: min(side ? W * .58 : W, 980), cx: side ? W * .69 : W / 2 }; E.bh = min(F - top, E.rw * 1.18); E.mid = F - E.bh * .47; E.fade = (x) => (side ? rg(x, W * .36, W * .5) : 1);   // on a computer nothing passes behind the words on the left
  }
  function draw(dt) { g.setTransform(E.d, 0, 0, E.d, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; hits = []; V[view].draw(dt); info(); }
  const go = (to, sp = 1.35) => { goal = to; tw = calm ? null : { a: P, b: to, s: 0, d: sp }; if (calm) { P = to; draw(0); } wait = 0; };
  let drag = null;
  function step(dt) {
    const was = P; T += dt; if (tw) { tw.s += dt / tw.d; const k = cl(tw.s); P = mix(tw.a, tw.b, k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); if (k >= 1) { P = goal = tw.b; tw = null; still = 0; } } else if (!drag) { still += dt; wait += dt; if (wait > 2.6) go(goal + 1); }
    vel = dt ? mix(vel, (P - was) / dt, .4) : 0; draw(dt);
  }
  function show(n) {
    view = md(n, V.length); const v = V[view]; for (const k in v.theme) document.documentElement.style.setProperty('--' + k, v.theme[k]); stage.classList.toggle('side', !!v.side); $('name').textContent = `${FROM + view} · ${v.name}`; $('count').textContent = `${view + 1} / ${V.length} · swipe the bottles`;
    history.replaceState(null, '', '#' + (FROM + view)); P = goal = round(P); tw = null; wait = 1.2; still = 9; sw = sv = vel = 0; size(); draw(0);
  }
  $('dots').innerHTML = `<button type="button" class="ar" data-o="-1" aria-label="Previous perfume">&#8592;</button>${L.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p.name}"><i></i></button>`).join('')}<button type="button" class="ar" data-o="1" aria-label="Next perfume">&#8594;</button>`;
  const near = (i) => go(goal + md(i - goal + 2, N) - 2);
  $('dots').onclick = (e) => { const b = e.target.closest('button'); if (b) b.dataset.o ? go(goal + +b.dataset.o) : near(+b.dataset.i); };
  $('buy').onclick = () => { $('buy').textContent = 'Added (demo)'; wait = 0; };
  $('prev').onclick = () => show(view - 1); $('next').onclick = () => show(view + 1);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(goal + 1); if (e.key === 'ArrowLeft') go(goal - 1); });
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, p: P, m: 0 }; tw = null; });
  addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (abs(dx) > 6) drag.m = 1; if (drag.m && !calm) P = drag.p - cl(dx / (E.rw * .62), -1, 1); });
  const drop = (e) => { if (!drag) return; const q = drag, dx = e.clientX - q.x; drag = null; if (e.type === 'pointercancel') return go(round(P), .5); if (q.m) return go(round(q.p) + (abs(dx) > 36 ? -Math.sign(dx) : 0), .75); const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, h = hits.filter(([, a, b, w, z]) => x > a && x < a + w && y > b && y < b + z).pop(); if (h && h[0] !== md(goal, N)) near(h[0]); else go(goal); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('resize', () => { size(); draw(0); });
  const start = () => { show(max(0, (+location.hash.slice(1) || FROM) - FROM)); if (calm) return; let last = performance.now(); requestAnimationFrame(function f(ms) { const dt = min(.05, max(0, (ms - last) / 1000)); last = ms; if (!document.hidden && !window.deshmeHold) step(dt); requestAnimationFrame(f); }); };
  window.deshmeColl = { show, n: V.length, at(p, t, s = 9) { P = p; T = t; still = s; draw(.016); }, get P() { return P; } };
  Promise.race([Promise.all([...ready, document.fonts?.load(`500 40px ${BIG}`, 'Ruby'), document.fonts?.load(`500 40px ${SERIF}`, 'Ruby')]), new Promise((r) => setTimeout(r, 6000))]).then(start);
})();
