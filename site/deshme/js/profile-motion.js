/* The moving picture of the login.
   DeshmeRope(canvas): the OTP numbers drop on a rope. Wrong OTP: it snaps. Right OTP: it throws them up, they make one round and become the tick. */
(() => {
  const TAU = Math.PI * 2, GOLD = '#C4A47C', DEEP = '#A9824C', OK = '#0F4B3C', BAD = '#D8342B';
  const DROP = { amber: ['#FFE3A0', '#EDB145', '#C07F1C', '#4A2A08'], pine: ['#4E9C85', '#1B6B56', '#0F4B3C', '#FFFFFF'], red: ['#FF9A8F', '#E8483D', '#BE2A20', '#FFFFFF'] };      // light, body, edge, number
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const soft = (t) => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); }, ease = (t) => 1 - (1 - clamp(t)) ** 3;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); t = clamp(t); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t)))})`; };
  const herm = (p0, v0, p1, v1, u, D) => { const a = u * u, b = a * u; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + u) * D * v0 + (3 * a - 2 * b) * p1 + (b - a) * D * v1; };

  /* draws while the canvas is on the page and on screen */
  function run(canvas, w, h, frame) {
    const g = canvas.getContext('2d'); let last = 0, seen = true, size = 0;
    const io = new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; }); io.observe(canvas);
    requestAnimationFrame(function loop(now) {
      if (!canvas.isConnected) { io.disconnect(); return; }
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (seen && canvas.clientWidth) {
        const px = Math.round(canvas.clientWidth * Math.min(2.5, devicePixelRatio || 1));
        if (px !== size) { size = px; canvas.width = px; canvas.height = Math.round(px * h / w); }
        g.setTransform(px / w, 0, 0, px / w, 0, 0); g.clearRect(0, 0, w, h); frame(g, dt);
      }
      requestAnimationFrame(loop);
    });
  }

  function paper(near) {                     /* celebration: two poppers, from the left and the right edge of the screen */
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const c = document.createElement('canvas'), g = c.getContext('2d'), w = document.documentElement.clientWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), box = near.getBoundingClientRect();
    c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h + 'px;pointer-events:none;z-index:300'; c.width = w * d; c.height = h * d; g.scale(d, d); document.body.append(c);
    const reach = Math.min(w / 2, 420), y0 = box.top + box.height * .72, COL = ['#EDB145', '#FFDE95', '#C4A47C', '#0F4B3C', '#5FA88F', '#FF3131', '#FF8A80'], all = [];
    for (let i = 0; i < 120; i++) { const m = i % 2 ? -1 : 1, a = (38 + Math.random() * 44) * Math.PI / 180, v = 1 + Math.random() * 1.6; all.push({ x: m > 0 ? -8 : w + 8, y: y0 + Math.random() * 30, vx: m * Math.cos(a) * reach * v * 2.1, vy: -Math.sin(a) * 430 * v, z: 4 + Math.random() * 4, k: i % 5 === 0, c: COL[i % 7], a: Math.random() * TAU, s: Math.random() * 10 - 5, f: Math.random() * TAU, q: 7 + Math.random() * 8, t: -Math.floor(i / 2) * .006 }); }
    let last = 0, age = 0;
    requestAnimationFrame(function loop(now) {
      const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; age += dt; g.clearRect(0, 0, w, h);
      for (const p of all) {
        p.t += dt; if (p.t < 0) continue; const e = Math.exp(-2.6 * dt); p.vx *= e; p.vy = p.vy * e + 520 * dt; p.x += (p.vx + Math.sin(p.f) * 26) * dt; p.y += p.vy * dt; p.f += p.q * dt * .6; p.a += p.s * dt;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.f)); g.globalAlpha = clamp((3.2 - age) * 1.6); g.fillStyle = p.c;
        if (p.k) { g.beginPath(); g.arc(0, 0, p.z * .75, 0, TAU); g.fill(); } else g.fillRect(-p.z, -p.z * .6, p.z * 2, p.z * 1.2); g.restore();
      }
      if (age < 3.2) requestAnimationFrame(loop); else c.remove();
    });
  }

  window.DeshmeRope = (canvas) => {
    const W = 360, H = 350, N = 61, X0 = 24, X1 = 336, Y = 206, DX = (X1 - X0) / (N - 1), C = [W / 2, 98], R = 68;
    const M = 14, T = 20000, G = 1500, h = 1 / 240, mid = (N - 1) / 2, PULL = .42;       // M: weight of a number, T: how tight the rope is
    const FLY = .62;
    const nx = (i) => X0 + i * DX, sx = (i) => 62 + i * 47.2;
    let b, y, v, r, t, cut, thrown, L, party, left = 0;
    const reset = () => { b = []; y = new Float64Array(N); v = new Float64Array(N); r = t = L = 0; cut = null; thrown = party = false; };
    reset();
    const under = (o) => { const f = (o.x - X0) / DX, i = Math.floor(f); return Y + lerp(y[i], y[i + 1], f - i); };

    function snap() {
      cut = [0, 1].map((d) => { const p = [];
        for (let j = 0; j <= mid; j++) { const i = d ? N - 1 - j : j, px = nx(i), py = Y + y[i]; p.push({ x: px, y: py, ox: px + (d ? -1 : 1) * .25 * (j / mid) ** 2, oy: py - v[i] * h }); }
        p.forEach((q, j) => { q.l = j < mid ? Math.hypot(p[j + 1].x - q.x, p[j + 1].y - q.y) : 0; }); return p; });
    }
    function step() {
      if (r) t += h;
      const f = new Float64Array(N), go = r > 0 && t >= PULL, pull = r && t < PULL ? Math.sin(t / PULL * Math.PI / 2) ** 2 * (r > 0 ? 26000 : 12000) : 0;
      if (go && !thrown) { b.forEach((o) => { o.y = under(o) - 17; }); if (y[mid] <= 6) { thrown = true; L = t; b.forEach((o) => { o.sx = o.x; o.sy = o.y; o.sv = Math.min(-260, v[Math.round((o.x - X0) / DX)]); }); } }
      if (r < 0 && t >= PULL && !cut) snap();
      if (!go) for (const o of b) {
        if (o.free) continue;
        if (cut) { if (t > PULL + Math.abs(o.i - 2.5) * .055) { o.free = true; o.vx = (o.i - 2.5) * 9 + Math.random() * 28 - 14; o.vy = Math.max(0, o.vy * .3); } continue; }
        o.vy += G * h; const d = o.y + 17 - under(o); if (d > 0) o.hold = true;
        if (o.hold) {
          const q = (o.x - X0) / DX, c = Math.round(q), F = 60000 * d + 260 * (o.vy - v[c]), w = []; let sum = 0;
          for (let i = c - 4; i <= c + 4; i++) if (i > 0 && i < N - 1) { const k = Math.exp(-((i - q) ** 2) / 5); w.push([i, k]); sum += k; }
          for (const [i, k] of w) f[i] += F * k / sum; o.vy += (pull - F) / M * h;
        }
        o.y += o.vy * h;
      }
      if (!cut) { for (let i = 1; i < N - 1; i++) v[i] += (T * (y[i - 1] - 2 * y[i] + y[i + 1]) + f[i] - (go ? 3.2 : 5) * v[i] + 90 * (v[i - 1] - 2 * v[i] + v[i + 1])) * h; for (let i = 1; i < N - 1; i++) y[i] += v[i] * h; }
      else cut.forEach((p, d) => {
        for (const q of p) { const vx = (q.x - q.ox) * .994, vy = (q.y - q.oy) * .994; q.ox = q.x; q.oy = q.y; q.x = clamp(q.x + vx, 6, W - 6); q.y = Math.min(H - 8, q.y + vy + 1100 * h * h); }
        for (let k = 0; k < 30; k++) { for (let i = 0; i < p.length - 1; i++) { const a = p[i], c = p[i + 1], dx = c.x - a.x, dy = c.y - a.y, e = Math.hypot(dx, dy) || 1, m = (e - a.l) / e / 2; a.x += dx * m; a.y += dy * m; c.x -= dx * m; c.y -= dy * m; } p[0].x = d ? X1 : X0; p[0].y = Y; }
      });
      fall();
    }
    function fall() {                        /* loose numbers: floor, walls and each other */
      const F = H - 8 - 17;
      for (const o of b) if (o.free) { o.vy += G * h; o.x += o.vx * h; o.y += o.vy * h; o.a = (o.a || 0) + o.vx * h / 17; if (o.y > F) { o.y = F; o.vy *= -.5; o.vx *= .82; if (Math.abs(o.vy) < 40) o.vy = 0; } if (o.x < 18 || o.x > W - 18) { o.x = clamp(o.x, 18, W - 18); o.vx *= -.6; } }
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const p = b[i], q = b[j]; if (!p.free || !q.free) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d >= 34) continue; const k = (34 - d) / 2 / d; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; const u = ((q.vx - p.vx) * dx + (q.vy - p.vy) * dy) / d * .8; if (u < 0) { p.vx += u * dx / d; p.vy += u * dy / d; q.vx -= u * dx / d; q.vy -= u * dy / d; } }
    }
    const line = (g, p, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p.at(-1)); g.stroke(); };
    const ring = (g, rad, from, to) => { g.beginPath(); g.arc(...C, rad, from, to); };
    function ball(g, o, to, k) {             /* a drop of perfume: amber, turning green or red */
      if (o.r < 2) return; const q = o.r || 17, [hi, body, edge, ink] = DROP.amber.map((c, i) => mix(c, DROP[to][i], k));
      if (o.free) { const z = clamp(1 - (H - 25 - o.y) / 90); g.fillStyle = '#5A3A12'; g.globalAlpha = .22 * z; g.beginPath(); g.ellipse(o.x, H - 7, q * (1.3 - .4 * z), 3.5, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
      g.save(); g.translate(o.x, o.y); const s = g.createRadialGradient(-q * .3, -q * .35, q * .1, 0, 0, q); s.addColorStop(0, hi); s.addColorStop(.55, body); s.addColorStop(1, edge); g.fillStyle = s; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill();
      g.strokeStyle = '#ffffff88'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, q - 1, 0, TAU); g.stroke(); g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(-q * .38, -q * .6, q * .26, q * .12, -.6, 0, TAU); g.fill();
      g.rotate(o.a || 0); g.fillStyle = ink; g.font = `700 ${q * 1.05}px "Plus Jakarta Sans",system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.ch, 0, 1); g.restore();
    }
    const rope = (g, p, c) => { line(g, p, c, 4); g.save(); g.translate(0, -.9); line(g, p, '#ffffff80', 1.1); g.restore(); };
    run(canvas, W, H, (g, dt) => {
      for (left += dt; left > h; left -= h) step();
      const lost = clamp((t - PULL) * 4);
      if (cut) cut.forEach((p) => rope(g, p.map((q) => [q.x, q.y]), mix(DEEP, BAD, lost))); else rope(g, Array.from(y, (q, i) => [nx(i), Y + q]), DEEP);
      for (const x of [X0, X1]) { g.fillStyle = GOLD; g.beginPath(); g.arc(x, Y, 7, 0, TAU); g.fill(); g.fillStyle = '#FBF6EC'; g.beginPath(); g.arc(x, Y, 2.6, 0, TAU); g.fill(); }
      if (!thrown) b.forEach((o) => ball(g, o, 'red', cut ? lost : 0));
      else {
        g.save(); write(g, t - L); g.restore();
      }
      const x = r < 0 ? t - PULL - .3 : 0;
      if (x > 0) {
        const u = soft(x / .45), z = 15; g.strokeStyle = BAD; g.lineCap = 'round'; g.lineWidth = 4; g.globalAlpha = u; ring(g, 44, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.globalAlpha = .09 * u; g.fillStyle = BAD; ring(g, 44, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 8;
        [clamp((x - .25) * 5), clamp((x - .45) * 5)].forEach((k, i) => { if (!k) return; const m = i ? -1 : 1; g.beginPath(); g.moveTo(C[0] - z * m, C[1] - z); g.lineTo(C[0] - z * m + 2 * z * k * m, C[1] - z + 2 * z * k); g.stroke(); });
      }
    });
    /* ---- right OTP: the rope throws the numbers up, one after another they write the tick, then paper flies in from both sides ---- */
    const [CX, CY] = C, Z = 92, P = [[-.42, .02], [-.12, .32], [.46, -.34]].map(([a, q]) => [CX + a * Z, CY + q * Z]);
    const on = (u) => u < 1 / 3 ? [lerp(P[0][0], P[1][0], u * 3), lerp(P[0][1], P[1][1], u * 3)] : [lerp(P[1][0], P[2][0], (u - 1 / 3) * 1.5), lerp(P[1][1], P[2][1], (u - 1 / 3) * 1.5)], SPOT = [0, 1 / 6, 1 / 3, .5555, .7777, 1];
    const up = (t, a, d) => clamp((t - a) / d), back = (u) => { u = clamp(u); return 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };
    const fly = (o, x, y, s, d = FLY, vx = 0, vy = 0) => { const u = clamp(s / d); return s < 0 ? [o.sx, under(o) - 17] : [herm(o.sx, 0, x, vx, u, d), herm(o.sy, Math.max(o.sv, -900), y, vy, u, d)]; };
    const put = (g, o, [x, y], q = 17, k = 0) => ball(g, { ch: o.ch, i: o.i, x, y, r: q }, 'pine', k);
    const mark = (g, k, c = '#fff', w = 13) => { if (k <= 0) return; const m = clamp(k * 3), n = clamp((k - 1 / 3) * 1.5); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); g.lineTo(lerp(P[0][0], P[1][0], m), lerp(P[0][1], P[1][1], m)); if (n) g.lineTo(lerp(P[1][0], P[2][0], n), lerp(P[1][1], P[2][1], n)); g.stroke(); };
    const halo = (g, u, q = 62) => { if (u <= 0) return; g.globalAlpha = .13 * clamp(u); g.fillStyle = OK; ring(g, q * (1 + 2.4 * (Math.min(u, 1) - 1) ** 3 + 1.4 * (Math.min(u, 1) - 1) ** 2), 0, TAU); g.fill(); g.globalAlpha = 1; };
    const wave = (g, u, q = 62) => { if (u <= 0 || u >= 1) return; g.globalAlpha = .4 * (1 - u); g.strokeStyle = OK; g.lineWidth = 3; ring(g, q + 22 * ease(u), 0, TAU); g.stroke(); g.globalAlpha = 1; };
    const DONE = 1.26;                       // the tick is fully written
    const write = (g, s) => { halo(g, up(s, .3, .5)); const D = .13, k = b.map((o) => up(s, .55 + o.i * D - .08, .16)), n = k.filter((v) => v >= 1).length, f = n ? SPOT[n - 1] : 0, e = n && n < 6 ? lerp(f, SPOT[n], k[n]) : f; if (n) mark(g, e || .01, OK); b.forEach((o) => { const v = s - o.i * D; if (k[o.i] < 1) put(g, o, fly(o, ...on(SPOT[o.i]), v, .56), lerp(17, 7, soft(k[o.i])), soft(up(v, .2, .3))); }); wave(g, up(s, 1.28, .6)); if (s > DONE && !party) { party = true; paper(canvas); } };
    return {
      set(code) { const now = b.map((o) => o.ch).join(''); if (r || !code.startsWith(now)) { let k = 0; while (!r && k < now.length && now[k] === code[k]) k++; if (r) reset(); else b.length = k; } [...code.slice(b.length)].forEach((ch) => { const i = b.length; b.push({ ch, i, x: sx(i), y: -20, vx: 0, vy: 260 }); }); },
      end(ok) { r = ok ? 1 : -1; t = 0; }, reset, okSeconds: PULL + .2 + DONE, badSeconds: 2.3,
    };
  };
})();
