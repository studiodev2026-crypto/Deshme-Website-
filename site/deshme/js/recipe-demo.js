/* Views 30 to 34: the whole recipe of Golden Vanilla (notes, oil, alcohol, mixing, bottling), told in five ways.
   Uses the glass and pouring tools of fill-demo.js. Heights inside the bottle are pixels of the bottle photo. */
window.SPOT_RECIPES = ({ TAU, cl, ss, rg, mix, out, rnd, bounce, IMG, made, PUFF, DROP, word, ground, pin, INK, LOW, TOP, glass, ripple, mouth, pour, line, inner, bubbles, tear }) => {
  INK.clear = ['#8fb3b8', '#ffffff', '#b7d2d4']; INK.oil0 = ['#b8371a', '#ff9a6b', '#dc5228']; INK.oil1 = ['#6e3010', '#c98550', '#95481c']; INK.oil2 = ['#c9b062', '#fff8d8', '#e8d48e']; INK.oil3 = ['#7a4a10', '#e0a94e', '#a86a1a'];
  const N = [['blood0', 'BLOOD ORANGE'], ['cinnamon0', 'CINNAMON'], ['flower0', 'VANILLA ORCHID'], ['pod0', 'VANILLA BEAN']], STEP = ['NOTES', 'OIL', 'ALCOHOL', 'MIX', 'BOTTLE'];
  // liquids in other colours: the empty bottle photo, tinted
  const tint = (k, col) => IMG[k] || (IMG[k] = made(348, 861, (g) => { g.drawImage(IMG.empty, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 262, 348, 482); g.globalCompositeOperation = 'destination-in'; g.drawImage(IMG.empty, 0, 0); }));
  const tints = () => { if (IMG.pale) return; tint('pale', '#cfe6e8'); tint('oil0', '#f0683a'); tint('oil1', '#a85a28'); tint('oil2', '#f6e19a'); tint('oil3', '#c07d22'); tint('deep', '#d98a14'); };
  const OIL = LOW - 100;                                                    // 22% of the bottle
  const lerp = (a, b, t) => `rgb(${a.map((x, i) => mix(x, b[i], t) | 0)})`, PALE = [214, 232, 232], GOLD = [233, 160, 40], DEEP = [205, 125, 22];

  /* the step name on top and the five steps at the bottom. list: [start, step, name] */
  function steps(v, t, list, names = STEP) {
    let s = list[0]; for (const q of list) if (t >= q[0]) s = q; pin(v, `STEP ${s[1] + 1} OF 5`, s[2]);
    const { c, W, H } = v, w = Math.min(74, (W - 24) / 5), x0 = W / 2 - w * 2.5, y = H - 40; c.font = '600 12px "Plus Jakarta Sans",system-ui,sans-serif'; c.textAlign = 'center';
    names.forEach((n, i) => { const on = i <= s[1]; c.fillStyle = on ? '#BD7D3F' : '#d3c39b'; c.fillRect(x0 + i * w + 3, y, w - 6, 3); c.fillStyle = i === s[1] ? '#0A1C1F' : on ? '#8E5B28' : '#877a5f'; c.fillText(n, x0 + i * w + w / 2, y + 19); });
  }
  const veil = (v, t, L) => { const a = Math.max(1 - rg(t, 0, .25), rg(t, L - .4, L)); if (a > 0) { v.c.globalAlpha = a; v.c.fillStyle = '#ECE1C9'; v.c.fillRect(0, 0, v.W, v.H); v.c.globalAlpha = 1; } };
  const note = (v, i, x, y, s, r = 0, a = 1) => { const { c } = v, m = IMG[N[i][0]], h = s * m.height / m.width; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(r); c.drawImage(m, -s / 2, -h / 2, s, h); c.restore(); };
  /* a note shows itself large, then drops to (x, y) between t0 and t0 + d */
  function present(v, i, t, t0, d, x, y, end, clipY) {
    const a = rg(t, t0, t0 + d); if (a <= 0 || a >= 1) return; const { c, cx, cy, bh } = v, on = out(rg(a, 0, .3)), go = rg(a, .55, 1), hx = mix(cx + (i % 2 ? 1 : -1) * v.W * .6, cx, on), hy = cy - bh * .43;
    c.save(); if (clipY) { c.beginPath(); c.rect(0, 0, v.W, clipY); c.clip(); } note(v, i, mix(hx, x, ss(rg(go, 0, .6))), mix(hy, y, go * go) - Math.sin(Math.PI * rg(go, 0, .5)) * bh * .03, bh * mix(.27, end, ss(go)), (i % 2 ? 1 : -1) * (.25 * (1 - on) * 6 + go * 2.4)); c.restore();
  }

  /* open glass vessel. The pouring lip is the point (x, y); r tips it over that lip. side 1: body to the right, -1: to the left */
  function vessel(v, o, liquid) {
    const { c } = v, { x, y, r = 0, w, h, side = 1, round = .12 } = o, q = w * round, shape = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .03, h * .06); c.lineTo(w * .03, h - q); c.quadraticCurveTo(w * .03, h, w * .03 + q, h); c.lineTo(w * .97 - q, h); c.quadraticCurveTo(w * .97, h, w * .97, h - q); c.lineTo(w * .97, h * .06); c.lineTo(w, 0); };
    const set = () => { c.translate(x, y); c.scale(side, 1); c.rotate(-r); };
    const low = y + Math.max(0, h * Math.cos(r), h * Math.cos(r) - w * Math.sin(r), -w * Math.sin(r));
    c.save(); set(); shape(); c.fillStyle = 'rgba(255,255,255,.36)'; c.fill(); c.clip(); c.rotate(r); c.scale(side, 1); c.translate(-x, -y); if (liquid) liquid(low); c.restore();
    c.save(); set(); shape(); c.lineWidth = Math.max(1.6, w * .014); c.strokeStyle = '#7f9492'; c.stroke(); c.globalAlpha = .75; c.fillStyle = '#fff'; c.fillRect(w * .1, h * .12, w * .035, h * .68);
    if (o.marks) { c.fillStyle = '#7f9492'; for (let i = 1; i < 8; i++) c.fillRect(w * .82, h * (.14 + i * .1), w * (i % 2 ? .06 : .1), 1.4); }
    c.restore();
  }
  function pool(v, y, low, col, t, amp = 2, a = 1) { const { c, W } = v; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.moveTo(-50, low + 40); for (let x = -50; x <= W + 60; x += 9) c.lineTo(x, y + Math.sin(x * .07 + t * 6) * amp + Math.sin(x * .12 - t * 5) * amp * .5); c.lineTo(W + 60, low + 40); c.fill(); c.globalAlpha *= .4; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.restore(); }
  /* a small vessel that comes in, pours to (tx, ty) from t0 to t1 and leaves */
  function tipper(v, t, t0, t1, tx, ty, o) {
    const { bh, W } = v, side = o.side || 1, k = out(rg(t, t0 - .65, t0 - .1)) * (1 - ss(rg(t, t1 + .1, t1 + .65))); if (k <= 0) return;
    const tip = ss(rg(t, t0 - .35, t0 + .15)) * (1 - ss(rg(t, t1 - .05, t1 + .35))), used = rg(t, t0, t1), x = mix(tx + side * W * .75, tx + side * bh * .02, k), y = ty - bh * (o.up || .1), h = bh * o.h, r = tip * mix(1.05, 1.62, used);
    const s = rg(t, t0, t0 + .18), e = rg(t, t1 - .12, t1 + .06); if (s > 0 && e < 1) pour(v, line(x + side * 1, mix(y, ty, e), tx, mix(y, ty + 3, s), 8), bh * (o.wid || .02), o.ink, t);
    vessel(v, { x, y, r, w: bh * o.w, h, side, round: o.round }, (low) => pool(v, mix(mix(y + h * .2, y + 1, tip), low, used * 1.02), low, o.col, t, 1.5));
  }
  /* after the oil is in: alcohol, mixing, cap. Times: a = pouring from/to, m = mixing from/to, k = cap */
  function finish(t, a, m, k) {
    const al = ss(rg(t, ...a)), mx = ss(rg(t, ...m)), up = mix(OIL, TOP, al), stir = Math.sin(Math.PI * rg(t, m[0], m[1] + .3));
    return { al, mx, stir, cap: mix(-520, 0, bounce(rg(t, k, k + .85))), up, fill: [{ img: 'pale', lv: al > 0 ? up : LOW, surf: ripple(t, 9 * Math.sin(Math.PI * al) + 8 * stir) }, { img: 'deep', lv: OIL, a: 1 - mx, surf: ripple(t, 3 + 5 * al + 60 * mx) }, { img: 'golden-open', lv: up, a: mx, surf: ripple(t, 8 * stir) }] };
  }
  const swirl = (g, t, k, lv) => { if (k <= .02) return; g.save(); g.beginPath(); g.rect(10, lv + 10, 328, 725 - lv); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 24; i++) { const y = mix(lv + 25, 725, i / 23), a = t * 8 + i * .8; g.globalAlpha = k * .6; g.strokeStyle = i % 2 ? '#fff4cf' : '#c07a12'; g.lineWidth = 2 + rnd(i, 1) * 4; g.beginPath(); g.ellipse(174, y, 150 * (.75 + .25 * Math.sin(i * 1.7)), 16, 0, a, a + 1.6); g.stroke(); } g.restore(); };
  /* sun and moon pass over: the perfume rests */
  function days(v, t, t0, t1, n = 2) { const p = rg(t, t0, t1); if (p <= 0 || p >= 1) return; const { c, W, cx, cy, bh, H } = v, a = Math.min(1, p * 7, (1 - p) * 7), q = p * n * 2, i = q | 0, f = q - i, x = mix(-.05, 1.05, f) * W, y = cy - bh * .3 - Math.sin(Math.PI * f) * bh * .19, r = bh * .042;
    c.save(); c.globalAlpha = a * (i % 2 ? .2 : 0) * Math.sin(Math.PI * f); c.fillStyle = '#1C4A52'; c.fillRect(0, 0, W, H); c.globalAlpha = a; if (i % 2) { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, r, .6, TAU - 1.4); c.quadraticCurveTo(x - r * .2, y - r * .1, x + r * Math.cos(.6), y + r * Math.sin(.6)); c.fill(); } else { c.fillStyle = '#e79a1f'; c.beginPath(); c.arc(x, y, r * .75, 0, TAU); c.fill(); c.strokeStyle = '#e79a1f'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let k = 0; k < 10; k++) { const h = k / 10 * TAU + t; c.beginPath(); c.moveTo(x + Math.cos(h) * r, y + Math.sin(h) * r); c.lineTo(x + Math.cos(h) * r * 1.35, y + Math.sin(h) * r * 1.35); c.stroke(); } } c.restore(); }
  const FLASK = { w: .17, h: .27, ink: 'clear', col: lerp(PALE, PALE, 0), wid: .024 };

  const views = [
    ['Recipe in the bottle', 'Every step happens inside the bottle: four notes, oil, alcohol, a swirl, a rest and the cap.', 13.5, (v, t) => {
      const D = 1.15, my = mouth(v), F = finish(t, [6.5, 8.1], [8.5, 10], 11.7); let f = 0, amp = 0; N.forEach((_, i) => { const a = t - .2 - (i + 1) * D + .08; if (a > 0) { f += ss(rg(a, 0, .4)) / 4; amp += 11 * Math.exp(-a * 3); } });
      const lv = mix(LOW, OIL, f); word(v); days(v, t, 9.9, 11.7); ground(v); if (F.al === 0) F.fill = [{ img: 'deep', lv, surf: ripple(t, Math.min(11, amp)) }];
      glass(v, { r: Math.sin((t - 8.4) * 7) * .07 * F.stir, fill: F.fill, cap: F.cap, pre: (g) => { bubbles(g, t, F.al ? F.up : lv, 26, F.al ? .7 * (1 - F.mx) : f); swirl(g, t, F.stir, TOP); if (t > 6.6 && t < 8.05) inner(g, F.up, 'clear', 9); } });
      N.forEach((_, i) => present(v, i, t, .2 + i * D, D, v.cx, my + v.bh * .04, .075, my + 4)); tipper(v, t, 6.5, 8.1, v.cx, my, FLASK);
      steps(v, t, [...N.map((n, i) => [i * D + .2, 0, n[1]]), [4.75, 1, '22% PERFUME OIL'], [5.95, 2, 'PERFUME ALCOHOL'], [8.4, 3, 'SWIRL TOGETHER'], [10, 3, 'LET IT REST'], [11.6, 4, 'GOLDEN VANILLA']]); veil(v, t, 13.5);
    }],

    ['Lab beaker', 'The notes are mixed in a glass beaker, stirred with a rod and poured into the bottle.', 14, (v, t) => {
      const { c, W, cx, cy, bh } = v, D = .85, my = mouth(v), w0 = bh * .56, h0 = bh * .58, base = cy + bh * .46, lift = ss(rg(t, 8.3, 9.3)), s = mix(1, .52, lift), tip = ss(rg(t, 9.2, 9.8)) * (1 - ss(rg(t, 11.4, 11.8))), used = rg(t, 9.55, 11.4), gone = ss(rg(t, 11.5, 12.2)), w = w0 * s, h = h0 * s;
      const x = mix(cx - w0 / 2, cx + bh * .02, lift) + gone * W, y = mix(base - h0, my - bh * .1, lift), oil = ss(rg(t, 3.7, 4.7)), al = ss(rg(t, 5.3, 6.7)), mx = ss(rg(t, 6.9, 8.1)), stir = Math.sin(Math.PI * rg(t, 6.8, 8.3)), f = ss(rg(t, 9.65, 11.4));
      word(v); ground(v, undefined, 1.3 - .3 * lift, .3);
      if (lift > 0) glass(v, { x: mix(-bh * .4, cx, out(rg(t, 8.4, 9.3))), lv: mix(LOW, TOP, f), surf: ripple(t, 10 * Math.sin(Math.PI * f)), cap: mix(-520, 0, bounce(rg(t, 12, 12.85))), pre: (g) => { if (f > 0.01 && f < .98) inner(g, mix(LOW, TOP, f)); } });
      if (t > 9.6 && t < 11.45) pour(v, line(x, mix(y, my, rg(t, 11.25, 11.45)), cx, mix(y, my + 3, rg(t, 9.6, 9.75)), 8), bh * .024, 'golden', t);
      if (gone < 1) vessel(v, { x, y, r: tip * mix(1.05, 1.6, used), w, h, marks: 1 }, (low) => {
        const full = mix(low - h0 * .14 * oil, base - h0 * .7, al), yy = lift ? mix(mix(y + h * .3, y + 1, tip), low, used * 1.02) : full;
        if (oil > 0) { pool(v, yy, low, lerp(PALE, GOLD, mx), t, 2 + 5 * stir); if (mx < 1) pool(v, low - h0 * (.14 + .1 * mx) * oil, low, lerp(DEEP, GOLD, mx), t, 2 + 20 * mx, 1 - mx * .9); }
        N.forEach((_, i) => { const a = t - .2 - (i + 1) * D; if (a < 0 || oil >= 1) return; note(v, i, cx + [-.15, .13, -.04, .06][i] * bh, base - bh * [.075, .07, .17, .2][i] + Math.abs(Math.sin(a * 9)) * -9 * Math.exp(-a * 5), bh * .2 * (1 - oil * .5), [.2, -.3, .5, .1][i], 1 - oil); });
        if (stir > 0) { c.save(); c.globalAlpha = stir * .8; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = t * 9 + i * .8; c.strokeStyle = i % 2 ? '#fff6d8' : '#c98a22'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(cx, mix(full + 14, base - 14, i / 15), w0 * .36, 9, 0, a, a + 1.5); c.stroke(); } c.restore(); }
      });
      if (stir > .001) { const a = t * 9, k = out(rg(t, 6.8, 7.1)) * (1 - ss(rg(t, 8, 8.3))), px = cx + Math.cos(a) * w0 * .24, dy = -(1 - k) * bh * .9; c.save(); c.lineCap = 'round'; c.strokeStyle = '#8ea3a1'; c.lineWidth = bh * .02; c.beginPath(); c.moveTo(px, base - bh * .06 + dy); c.lineTo(cx + Math.cos(a) * w0 * .1 + bh * .06, base - h0 - bh * .2 + dy); c.stroke(); c.strokeStyle = '#ffffffd0'; c.lineWidth = bh * .008; c.stroke(); c.restore(); }
      N.forEach((_, i) => present(v, i, t, .2 + i * D, D, cx + [-.15, .13, -.04, .06][i] * bh, base - bh * [.075, .07, .17, .2][i], .2)); tipper(v, t, 5.3, 6.7, cx, base - h0 * .95, { ...FLASK, up: .06, wid: .03 });
      steps(v, t, [...N.map((n, i) => [i * D + .2, 0, n[1]]), [3.65, 1, '22% PERFUME OIL'], [4.8, 2, 'PERFUME ALCOHOL'], [6.8, 3, 'STIR SLOWLY'], [8.4, 4, 'INTO THE BOTTLE'], [12, 4, 'GOLDEN VANILLA']]); veil(v, t, 14);
    }],

    ['Copper still', 'Heat turns the notes to vapour, the vapour turns to oil, and alcohol makes it perfume.', 15, (v, t) => {
      const { c, W, cx, cy, bh } = v, D = .8, shift = ss(rg(t, 7.7, 8.7)), s = mix(.6, 1, shift), base = cy + bh * .46, bx = mix(cx + Math.min(W * .25, bh * .27), cx, shift), by = base + bh * .04 - bh * s / 2, bm = by + (244 - 430.5) * v.u * s, px = cx - Math.min(W * .22, bh * .24) - shift * W, R = bh * .155, pyC = base - bh * .06 - R, lid = bounce(rg(t, 3.5, 4.1)), heat = ss(rg(t, 4.1, 4.6)) * (1 - ss(rg(t, 7.2, 7.7))), f = ss(rg(t, 5, 7.4)), F = finish(t, [9.3, 10.9], [11.2, 12.6], 13), top = pyC - R * .72;
      word(v); ground(v, base + bh * .03, 1.5 * (1 - shift * .35)); if (F.al === 0) F.fill = [{ img: 'deep', lv: mix(LOW, OIL, f), surf: ripple(t, 5 * heat) }];
      const drops = heat > .2 && t > 4.9; glass(v, { x: bx, y: by, s, r: Math.sin((t - 11.1) * 7) * .06 * F.stir, fill: F.fill, cap: F.cap, pre: (g) => { swirl(g, t, F.stir, TOP); bubbles(g, t, F.up, 22, F.al * (1 - F.mx) * .7); if (t > 9.4 && t < 10.85) inner(g, F.up, 'clear', 9); } });
      if (shift < 1) {
        // fire
        for (let i = 0; i < 9; i++) { const h = bh * (.05 + .035 * Math.sin(t * 13 + i * 2.1)) * heat, x = px + (i - 4) * R * .2, y0 = base + bh * .025; if (h < 1) continue; [['#e2571c', 1], ['#ffb02e', .62], ['#fff0b0', .3]].forEach(([col, k]) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - R * .12 * k, y0); c.quadraticCurveTo(x - R * .1 * k, y0 - h * .5 * k, x + Math.sin(t * 9 + i) * 3, y0 - h * k); c.quadraticCurveTo(x + R * .12 * k, y0 - h * .5 * k, x + R * .12 * k, y0); c.fill(); }); }
        c.strokeStyle = '#2b2119'; c.lineWidth = bh * .012; c.lineCap = 'round'; [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(px + d * R * .7, pyC + R * .7); c.lineTo(px + d * R * .95, base + bh * .03); c.stroke(); });
        // pipe
        const ly = (lid - 1) * bh * .95, hx = px, hy = top - bh * .17 + ly, pipe = () => { c.beginPath(); c.moveTo(hx, hy + bh * .06); c.bezierCurveTo(hx, hy - bh * .15, bx - bh * .02, hy - bh * .16, bx, hy + bh * .02); c.lineTo(bx, bm - bh * .05 + ly); }; c.lineCap = 'butt';
        [['#7d3a17', .04], ['#c8703a', .031], ['#f5b98a', .009]].forEach(([col, k]) => { c.strokeStyle = col; c.lineWidth = bh * k; pipe(); c.stroke(); });
        // vapour inside the pipe, shown as light running along it
        if (heat > 0) { c.save(); c.setLineDash([bh * .03, bh * .06]); c.lineDashOffset = -t * bh * .35; c.strokeStyle = `rgba(255,250,232,${heat * .85})`; c.lineWidth = bh * .013; c.lineCap = 'round'; pipe(); c.stroke(); c.restore(); }
        // pot
        const g = c.createLinearGradient(px - R, 0, px + R, 0); g.addColorStop(0, '#7a3412'); g.addColorStop(.28, '#f0a878'); g.addColorStop(.45, '#c96f38'); g.addColorStop(1, '#6b2c0e');
        N.forEach((_, i) => { const a = t - .2 - (i + 1) * D; if (a > -.02 && lid < .8) note(v, i, px + [-.05, .05, 0, .03][i] * bh, top - bh * .005 * i + a * bh * .03, bh * .1, i, 1 - rg(a, .25, .7)); });
        c.fillStyle = g; c.beginPath(); c.arc(px, pyC, R, -.93, Math.PI + .93); c.closePath(); c.fill(); c.fillStyle = '#5b250b'; c.fillRect(px - R * .66, top - bh * .012, R * 1.32, bh * .024); c.fillStyle = '#f2b283'; c.fillRect(px - R * .4, top - bh * .012, R * .2, bh * .024);
        c.fillStyle = '#ffdcbf55'; c.beginPath(); c.ellipse(px - R * .48, pyC - R * .05, R * .1, R * .4, .2, 0, TAU); c.fill();
        c.fillStyle = g; c.beginPath(); c.moveTo(px - R * .6, top - bh * .01 + ly); c.quadraticCurveTo(px - R * .62, top - bh * .1 + ly, px - bh * .022, top - bh * .125 + ly); c.lineTo(px + bh * .022, top - bh * .125 + ly); c.quadraticCurveTo(px + R * .62, top - bh * .1 + ly, px + R * .6, top - bh * .01 + ly); c.fill();
        if (drops) for (let k = 0; k < 2; k++) { const a = (t * 1.9 + k * .5) % 1; c.save(); c.beginPath(); c.rect(0, bm - bh * .06, W, bh * .065); c.clip(); tear(v, bx, bm - bh * .045 + a * a * bh * .07, bh * .009); c.restore(); }
        if (lid < 1) N.forEach((_, i) => present(v, i, t, .2 + i * D, D, px + [-.05, .05, 0, .03][i] * bh, top, .1));
      }
      tipper(v, t, 9.3, 10.9, cx, mouth(v), FLASK);
      steps(v, t, [...N.map((n, i) => [i * D + .2, 0, n[1]]), [3.6, 1, 'HEAT AND VAPOUR'], [5.2, 1, '22% PERFUME OIL'], [8.5, 2, 'PERFUME ALCOHOL'], [11.1, 3, 'SWIRL TOGETHER'], [12.9, 4, 'GOLDEN VANILLA']]); veil(v, t, 15);
    }],

    ['Four little vials', 'Each note has its own vial of oil. They go in one by one, then the alcohol.', 13.4, (v, t) => {
      const { bh, cx, cy, W } = v, D = 1.25, T0 = .85, my = mouth(v), F = finish(t, [6.6, 8.2], [8.5, 10.4], 11), h = 25; word(v); ground(v);
      const lay = N.map((_, i) => ({ img: 'oil' + i, lv: LOW - h * i - h * ss(rg(t, T0 + i * D + .1, T0 + i * D + .75)), a: 1 - F.mx, on: t > T0 + i * D + .1, surf: ripple(t + i, 3 + 6 * F.al + 50 * F.mx) })).filter((l) => l.on).reverse(); F.fill.splice(1, 1, ...lay); if (F.al === 0) F.fill = lay;
      glass(v, { r: Math.sin((t - 8.5) * 7) * .07 * F.stir, fill: F.fill, cap: F.cap, pre: (g) => { swirl(g, t, F.stir, TOP); N.forEach((_, i) => { const a = T0 + i * D; if (t > a + .12 && t < a + .72) inner(g, LOW - h * i, 'oil' + i, 8); }); if (t > 6.7 && t < 8.15) inner(g, F.up, 'clear', 9); } });
      N.forEach((_, i) => { const a = T0 + i * D, side = i % 2 ? -1 : 1, k = out(rg(t, a - .65, a - .1)) * (1 - ss(rg(t, a + .75, a + 1.25))); tipper(v, t, a, a + .7, cx, my, { w: .075, h: .24, round: .45, ink: 'oil' + i, col: INK['oil' + i][2], side, up: .07, wid: .016 }); if (k > 0) note(v, i, cx - side * bh * .27 - side * (1 - k) * W * .5, cy - bh * .39 + Math.sin(t * 3) * 3, bh * .25, side * (-.15 + (1 - k) * 1.5), k); });
      tipper(v, t, 6.6, 8.2, cx, my, FLASK);
      steps(v, t, [...N.map((n, i) => [i ? T0 + i * D - .6 : 0, 0, n[1] + ' OIL']), [T0 + 4 * D - .45, 1, '22% PERFUME OIL'], [6, 2, 'PERFUME ALCOHOL'], [8.4, 3, 'SWIRL TOGETHER'], [10.9, 4, 'GOLDEN VANILLA']]); veil(v, t, 13.4);
    }],

    ['Steeping jar', 'The notes soak in alcohol until it turns gold, then a filter clears it.', 15, (v, t) => {
      const { c, W, cx, cy, bh } = v, D = .85, w0 = bh * .5, h0 = bh * .66, base = cy + bh * .46, al = ss(rg(t, 4.2, 5.7)), st = rg(t, 5.9, 8.9), lift = ss(rg(t, 9, 9.9)), s = mix(1, .46, lift), tip = ss(rg(t, 9.8, 10.3)) * (1 - ss(rg(t, 12.3, 12.7))), used = rg(t, 10.15, 12.3), gone = ss(rg(t, 12.3, 12.9)), f = ss(rg(t, 10.5, 12.6)), w = w0 * s, h = h0 * s, my = mouth(v), fy = my - bh * .19, x = mix(cx - w0 / 2, cx + bh * .03, lift) + gone * W, y = mix(base - h0, fy - bh * .06, lift);
      word(v); days(v, t, 5.8, 9, 3); ground(v, undefined, 1.25 - .25 * lift);
      if (lift > 0) { glass(v, { x: mix(-bh * .4, cx, out(rg(t, 9, 9.8))), lv: mix(LOW, TOP, f), surf: ripple(t, 8 * Math.sin(Math.PI * f)), cap: mix(-520, 0, bounce(rg(t, 13, 13.85))), pre: (g) => { if (f > 0.01 && f < .98) inner(g, mix(LOW, TOP, f), 'golden', 7); } });
        const k = out(rg(t, 9.3, 9.9)) * (1 - ss(rg(t, 12.6, 13))), dy = -(1 - k) * bh * .6, r = bh * .12; if (k > 0) { c.save(); c.globalAlpha = Math.min(1, k * 1.5); c.translate(cx, dy); c.fillStyle = '#c89a4b'; c.beginPath(); c.moveTo(-r, fy); c.lineTo(r, fy); c.lineTo(bh * .022, my - bh * .05); c.lineTo(bh * .018, my + 3); c.lineTo(-bh * .018, my + 3); c.lineTo(-bh * .022, my - bh * .05); c.fill(); c.fillStyle = '#f3d79a'; c.beginPath(); c.moveTo(-r * .72, fy); c.lineTo(-r * .45, fy); c.lineTo(-bh * .008, my - bh * .05); c.lineTo(-bh * .016, my - bh * .05); c.fill(); c.fillStyle = '#fffdf5'; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(mix(-r * 1.02, r * 1.02, i / 12), fy - (i % 2 ? bh * .028 : bh * .012)); c.lineTo(r, fy + 2); c.lineTo(-r, fy + 2); c.fill(); c.restore(); } }
      if (t > 10.2 && t < 12.35) pour(v, line(x, mix(y, fy, rg(t, 12.2, 12.35)), cx, mix(y, fy - bh * .012, rg(t, 10.2, 10.3)), 6), bh * .024, 'golden', t);
      const put = [[-.13, .07, .2], [.11, .065, .21], [-.05, .19, .22], [.09, .22, .21]];
      if (gone < 1) vessel(v, { x, y, r: tip * mix(1.05, 1.6, used), w, h, round: .2 }, (low) => { const full = mix(low + 4, base - h0 * .8, al), yy = lift ? mix(mix(y + h * .2, y + 1, tip), low, used * 1.02) : full; const notes = (a) => N.forEach((_, i) => { const q = t - .2 - (i + 1) * D; if (q < 0) return; const fl = al * (1 - st * .3); note(v, i, lift ? x + w * (.5 + [-.2, .2, -.08, .1][i]) : cx + put[i][0] * bh + Math.sin(t * 1.3 + i * 2) * 5 * fl, lift ? low - h * (.12 + i * .05) : base - bh * (put[i][1] + fl * [.12, .22, .16, .08][i]) + Math.sin(t * 1.7 + i) * 4 * fl, bh * put[i][2] * s, [.2, -.3, .5, .1][i] + Math.sin(t + i) * .15 * fl, a * (1 - tip)); });
        notes(1); if (al > 0) pool(v, yy, low, lerp(PALE, GOLD, ss(st)), t, 2 + 4 * Math.sin(Math.PI * al), mix(.5, .8, st)); if (st > 0 && st < 1) for (let i = 0; i < 40; i++) { const a = (st * 5 + rnd(i, 1)) % 1; c.globalAlpha = .5 * Math.sin(a * Math.PI); c.fillStyle = '#d98a14'; c.beginPath(); c.arc(cx + (rnd(i, 2) - .5) * w0 * .85 + Math.sin(a * 6 + i) * 8, mix(base - 12, full + 12, a), 2 + rnd(i, 3) * 5, 0, TAU); c.fill(); } c.globalAlpha = 1; });
      N.forEach((_, i) => present(v, i, t, .2 + i * D, D, cx + put[i][0] * bh, base - bh * put[i][1], put[i][2])); tipper(v, t, 4.3, 5.7, cx, base - h0 * .97, { ...FLASK, up: .05, wid: .03 });
      steps(v, t, [...N.map((n, i) => [i * D + .2, 0, n[1]]), [3.7, 1, 'PERFUME ALCOHOL'], [5.9, 2, 'DAYS OF REST'], [9.1, 3, 'FILTER'], [12.9, 4, 'GOLDEN VANILLA']], ['NOTES', 'ALCOHOL', 'REST', 'FILTER', 'BOTTLE']); veil(v, t, 15);
    }],
  ];
  return views.map(([n, d, L, f]) => [n, d, L, (v, t) => { tints(); f(v, t); }]);      // the photos are loaded by the time a view is drawn
};
