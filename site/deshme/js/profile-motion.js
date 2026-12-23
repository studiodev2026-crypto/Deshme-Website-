/* The two moving pictures of the profile page.
   DeshmeRope(canvas): the OTP numbers drop on a rope. Wrong OTP: it snaps. Right OTP: it throws them up, they make one round and become the tick.
   DeshmeFace(canvas): the round profile picture that fills with perfume after login. */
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

  window.DeshmeRope = (canvas) => {
    const W = 360, H = 350, N = 61, X0 = 24, X1 = 336, Y = 206, DX = (X1 - X0) / (N - 1), C = [W / 2, 98], R = 68;
    const M = 14, T = 20000, G = 1500, h = 1 / 240, mid = (N - 1) / 2, PULL = .42;       // M: weight of a number, T: how tight the rope is
    const SPIN = 4.2, FLY = .66, ROUND = Math.PI / SPIN, TICK = .62;                      // half a turn: the six arcs close the round exactly once
    const at = [1, .7777, .5555, 1 / 3, 0, 1 / 6], order = [0, 1, 2, 3, 5, 4];            // where on the tick each number lands
    const tickAt = (t) => { const p = [-.5, .02], q = [-.14, .36], r = [.54, -.36]; return t < 1 / 3 ? p.map((v, i) => lerp(v, q[i], t * 3)) : q.map((v, i) => lerp(v, r[i], (t - 1 / 3) * 1.5)); };
    const nx = (i) => X0 + i * DX, sx = (i) => 62 + i * 47.2, ang = (i) => (120 + i * 60) * Math.PI / 180;
    let b, y, v, r, t, cut, thrown, L, left = 0;
    const reset = () => { b = []; y = new Float64Array(N); v = new Float64Array(N); r = t = L = 0; cut = null; thrown = false; };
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
      if (go && !thrown) { b.forEach((o) => { o.y = under(o) - 17; }); if (y[mid] <= 6) { thrown = true; L = t; b.forEach((o) => { o.sy = o.y; o.sv = Math.min(-260, v[Math.round((o.x - X0) / DX)]); }); } }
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
    function place(o, s) {                   /* s: seconds since the rope let go */
      const a = ang(o.i), V = R * SPIN, vx = -Math.sin(a) * V, vy = Math.cos(a) * V; o.r = 17;
      if (s < FLY) { const u = s / FLY; o.x = herm(sx(o.i), 0, C[0] + Math.cos(a) * R, vx, u, FLY); o.y = herm(o.sy, o.sv, C[1] + Math.sin(a) * R, vy, u, FLY); return; }
      s -= FLY; if (s < ROUND) { o.x = C[0] + Math.cos(a + s * SPIN) * R; o.y = C[1] + Math.sin(a + s * SPIN) * R; return; }
      const u = clamp((s - ROUND) / TICK), [x, z] = tickAt(at[o.i]); o.x = herm(C[0] - Math.cos(a) * R, -vx, C[0] + x * 74, 0, u, TICK); o.y = herm(C[1] - Math.sin(a) * R, -vy, C[1] + z * 74, 0, u, TICK); o.r = lerp(17, 7, soft((u - .3) / .7));
    }
    const line = (g, p, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p.at(-1)); g.stroke(); };
    const ring = (g, rad, from, to) => { g.beginPath(); g.arc(...C, rad, from, to); };
    function ball(g, o, to, k) {             /* a drop of perfume: amber, turning green or red */
      const q = o.r || 17, [hi, body, edge, ink] = DROP.amber.map((c, i) => mix(c, DROP[to][i], k));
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
        const s = t - L, turn = clamp((s - FLY) / ROUND), e = soft((s - FLY - ROUND + .1) / .5), join = soft((s - FLY - ROUND - TICK + .28) / .32);
        b.forEach((o) => place(o, s)); g.lineCap = 'round';
        if (e) { g.globalAlpha = .13 * e; g.fillStyle = OK; ring(g, R, 0, TAU); g.fill(); g.globalAlpha = 1; }
        if (turn) { g.strokeStyle = OK; g.lineWidth = lerp(3, 5, e); for (let i = 0; i < 6; i++) { const a = ang(i) + turn * Math.PI; ring(g, R, a - turn * TAU / 6, a); g.stroke(); } }
        if (join) { g.strokeStyle = OK; g.lineJoin = 'round'; g.lineWidth = 14 * join; g.beginPath(); order.forEach((i) => g.lineTo(b[i].x, b[i].y)); g.stroke(); }
        if (join < 1) b.forEach((o) => ball(g, o, 'pine', soft((s - .15) / .55)));
        const w = clamp((s - FLY - ROUND - TICK) * 1.5); if (w > 0 && w < 1) { g.globalAlpha = .4 * (1 - w); g.strokeStyle = OK; g.lineWidth = 3; ring(g, R + 4 + 20 * ease(w), 0, TAU); g.stroke(); g.globalAlpha = 1; }
      }
      const x = r < 0 ? t - PULL - .3 : 0;
      if (x > 0) {
        const u = soft(x / .45), z = 15; g.strokeStyle = BAD; g.lineCap = 'round'; g.lineWidth = 4; g.globalAlpha = u; ring(g, 44, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.globalAlpha = .09 * u; g.fillStyle = BAD; ring(g, 44, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 8;
        [clamp((x - .25) * 5), clamp((x - .45) * 5)].forEach((k, i) => { if (!k) return; const m = i ? -1 : 1; g.beginPath(); g.moveTo(C[0] - z * m, C[1] - z); g.lineTo(C[0] - z * m + 2 * z * k * m, C[1] - z + 2 * z * k); g.stroke(); });
      }
    });
    return {
      set(code) { const now = b.map((o) => o.ch).join(''); if (r || !code.startsWith(now)) { let k = 0; while (!r && k < now.length && now[k] === code[k]) k++; if (r) reset(); else b.length = k; } [...code.slice(b.length)].forEach((ch) => { const i = b.length; b.push({ ch, i, x: sx(i), y: -20, vx: 0, vy: 260 }); }); },
      end(ok) { r = ok ? 1 : -1; t = 0; }, reset, okSeconds: PULL + .2 + FLY + ROUND + TICK + .55, badSeconds: 2.3,
    };
  };

  window.DeshmeFace = (canvas) => {
    const Q = 75, R = 58; let T = 0, k = 0, to = 0, ch = '';
    run(canvas, 150, 150, (g, dt) => {
      T += dt; k += clamp(to - k, -dt / 1.5, dt / 1.5); const e = soft(k);
      g.fillStyle = '#EAE0D2'; g.beginPath(); g.arc(Q, Q, R, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(Q, Q, R, 0, TAU); g.clip();
      g.globalAlpha = 1 - clamp(e * 1.6); g.fillStyle = '#A9987F'; g.beginPath(); g.arc(Q, Q - 14 + Math.sin(T * 1.6) * 1.5, 17, 0, TAU); g.fill(); g.beginPath(); g.ellipse(Q, Q + 46, 34, 32, 0, Math.PI, TAU); g.fill(); g.globalAlpha = 1;
      for (const [c, o, d] of [['#D9BE95', 1.6, 6], ['#A57E48', 0, 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= 150; x += 3) g.lineTo(x, lerp(Q + R - 8, Q - R + 20, e) - d + Math.sin(x * .06 + T * 2.6 + o) * lerp(3, 5, e)); g.lineTo(150, 150); g.fill(); }
      const f = clamp(e * 2 - 1); if (f) { g.globalAlpha = f; g.fillStyle = '#fff'; g.font = '600 58px "Cormorant Garamond",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, Q, Q + 3); } g.restore();
      const a = T * .9; g.strokeStyle = GOLD; g.lineCap = 'round'; g.globalAlpha = .35; g.lineWidth = 1.5; g.beginPath(); g.arc(Q, Q, R + 8, 0, TAU); g.stroke(); g.globalAlpha = 1; g.lineWidth = 3; g.beginPath(); g.arc(Q, Q, R + 8, a, a + lerp(1, 2.4, e)); g.stroke(); g.fillStyle = OK; g.beginPath(); g.arc(Q + Math.cos(a + lerp(1, 2.4, e)) * (R + 8), Q + Math.sin(a + lerp(1, 2.4, e)) * (R + 8), 4, 0, TAU); g.fill();
    });
    return { fill(letter) { ch = letter; to = 1; }, empty() { to = 0; } };
  };
})();
