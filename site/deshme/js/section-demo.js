/* Twenty new looks (40 to 59) for the home page bottle section (#spotlightSection), as a demo page.
   Every view is a pure function of its own time: it loops cleanly and costs nothing while it is off screen. */
(() => {
  const FROM = 40, TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (t) => (t = cl(t), t * t * (3 - 2 * t)), rg = (x, a, b) => cl((x - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
  const out = (t) => 1 - (1 - cl(t)) ** 3, rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, sin = Math.sin, cos = Math.cos;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lerp = (a, b, t) => { a = hex(a); b = hex(b); return '#' + a.map((x, i) => Math.round(mix(x, b[i], t)).toString(16).padStart(2, '0')).join(''); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, FACE = '"Deshme Display",Didot,serif', TEXT = '"Deshme Text",Didot,serif', SANS = '"Plus Jakarta Sans",sans-serif';
  const made = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); f(c.getContext('2d')); return c; };

  const IMG = {}, load = (k, src) => new Promise((ok) => { const m = IMG[k] = new Image(); m.onload = m.onerror = ok; m.src = 'img/' + src + '.webp'; });
  const NOTE = ['cinnamon0', 'flower0', 'flower1', 'anise0', 'anise1', 'pod0', 'blood0', 'blood1', 'blood2', 'wood0', 'leaf0', 'leaf1', 'apple0', 'lemon0', 'lime0', 'lime2'];
  const ready = Promise.all([...['golden', 'ruby', 'azure', 'emerald', 'violet'].map((k) => load(k, 'bottles/' + k)), ...NOTE.map((k) => load(k, 'notes/' + k)), document.fonts.load('500 60px "Deshme Display"'), document.fonts.load('500 30px "Deshme Text"')].map((p) => p.catch?.(() => 0) ?? p));

  /* name, sky (top, middle, bottom), light behind the bottle, ink of the letters */
  const P = {
    golden: { a: 'Golden', b: 'Vanilla', sky: ['#f0c981', '#dfa04a', '#a9521a'], glow: '#ffe3a8', ink: '#3a1c08', ink2: '#ffedcd', big: '#fde2b2' },
    violet: { a: 'Velvet', b: 'Orchid', sky: ['#7a48b8', '#54278c', '#1f0a40'], glow: '#a273dc', ink: '#f3e8ff', big: '#c3a0ee' },
    ruby: { a: 'Ruby', b: 'Spice', sky: ['#b8273c', '#8c1428', '#3d060e'], glow: '#de5a69', ink: '#ffe9e6', big: '#f3a0a6' },
    azure: { a: 'Azure', b: 'Citrus', sky: ['#8fc0ec', '#bfdcf5', '#eef6fb'], glow: '#ffffff', ink: '#0b2747', big: '#5b9fe0' },
    emerald: { a: 'Emerald', b: 'Woods', sky: ['#1b5d44', '#0f3f2d', '#041a13'], glow: '#338a64', ink: '#e8fbf1', big: '#58b58c' }
  };
  const DUO = ['golden', 'violet'], ALL = ['golden', 'ruby', 'azure', 'emerald', 'violet'];

  /* ---- shared pieces ---- */
  const B = (v, k, o = {}) => { const { c, u } = v, s = u * (o.s || 1); c.save(); c.globalAlpha *= o.a ?? 1; c.translate(o.x ?? v.cx, o.y ?? v.cy); c.rotate(o.r || 0); c.scale(s * (o.sx || 1), s); c.drawImage(typeof k === 'string' ? IMG[k] : k, -174, -430.5, 348, 861); c.restore(); };
  const ground = (v, o = {}) => { const { c, bh } = v, s = o.s || 1; c.save(); c.globalAlpha *= o.a ?? 1; c.translate(o.x ?? v.cx, (o.y ?? v.cy) + bh * s * .487); c.scale(1, .12); const r = bh * .34 * s, q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(25,10,4,.55)'); q.addColorStop(1, 'rgba(25,10,4,0)'); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
  const lin = (c, x0, y0, x1, y1, stops) => { const q = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (stops.length - 1), s)); return q; };
  const rad = (c, x, y, r, stops) => { const q = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s) => q.addColorStop(s[0], s[1])); return q; };
  const wall = (v, k, c = v.c) => { const { W, H, cx, cy, bh } = v; c.fillStyle = lin(c, 0, 0, 0, H, P[k].sky); c.fillRect(0, 0, W, H); c.fillStyle = rad(c, cx, cy, bh * .85, [[0, P[k].glow + 'cc'], [.5, P[k].glow + '44'], [1, P[k].glow + '00']]); c.fillRect(0, 0, W, H); };
  const text = (c, s, x, y, z, o = {}) => { c.save(); c.globalAlpha *= o.a ?? 1; c.font = `${o.w || 500} ${z}px ${o.f || FACE}`; c.textAlign = o.al || 'center'; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = (o.ls || 0) + 'px'; if (o.line) { c.strokeStyle = o.col; c.lineWidth = o.line; c.strokeText(s, x, y); } else { c.fillStyle = o.col || '#1b120c'; c.fillText(s, x, y); } c.restore(); };
  /* the perfume name, one word above the bottle and one below. up: 0 hidden, 1 in place */
  const title = (v, k, up = 1, o = {}) => { const { c, W, H } = v; if (up <= 0) return; const z = Math.min(W * .2, H * .115), col = o.col || P[k].ink, low = o.low || P[k].ink2 || col, e = 1 - out(up); [[P[k].a, H * .13], [P[k].b, H * .945]].forEach(([s, y]) => { c.save(); c.beginPath(); c.rect(0, y - z, W, z * 1.32); c.clip(); text(c, s, v.cx, y + e * z * 1.2, z, { col: y > H / 2 ? low : col, f: TEXT }); c.restore(); }); };
  const sheet = (v, key, f) => { const id = `${v.W}x${v.H}x${v.d}`; v.sh = v.sh?.id === id ? v.sh : { id }; return v.sh[key] || (v.sh[key] = made(Math.round(v.W * v.d), Math.round(v.H * v.d), (c) => { c.setTransform(v.d, 0, 0, v.d, 0, 0); f({ ...v, c }); })); };
  const poster = (v, k) => sheet(v, 'p' + k, (w) => { wall(w, k); title(w, k); ground(w); B(w, k); });
  const put = (v, img) => v.c.drawImage(img, 0, 0, v.W, v.H);
  const note = (c, k, x, y, z, r = 0) => { const m = IMG[k], q = z / Math.max(m.naturalWidth, m.naturalHeight); c.save(); c.translate(x, y); c.rotate(r); c.scale(q, q); c.drawImage(m, -m.naturalWidth / 2, -m.naturalHeight / 2); c.restore(); };

  function prepare() {
    /* silhouette for shadows, and each bottle without its label (for the turning bottle) */
    const s = made(52, 110, (g) => { g.drawImage(IMG.golden, 9, 12, 34, 86); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a1206'; g.fillRect(0, 0, 52, 110); });
    IMG.shadow = made(208, 440, (g) => { g.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]]) { g.globalAlpha = .3; g.drawImage(s, x, y, 208, 440); } });
    ALL.forEach((k) => {
      const bare = (y) => made(348, 300, (g) => g.drawImage(IMG[k], 0, y, 348, 3, 0, 0, 348, 300)), low = bare(676); { const g = low.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(g, 0, 20, 0, 280, ['#0000', '#000']); g.fillRect(0, 0, 348, 300); }
      IMG['bare_' + k] = made(348, 861, (g) => { g.drawImage(IMG[k], 0, 0); g.save(); g.beginPath(); g.rect(26, 392, 296, 286); g.clip(); g.drawImage(bare(388), 0, 390, 348, 290); g.drawImage(low, 0, 390, 348, 290); g.restore(); });
    });
  }

  /* soft moving colour, drawn by the graphics chip at a quarter of the size */
  let GL; const smokeSheet = (w, h, ph, night) => {
    if (GL === undefined) { const cv = made(2, 2, () => 0), n = document.createElement('canvas'), gl = n.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true }); GL = null; void cv;
      if (gl) { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
        gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
        gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float p,n;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float N(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*N(q);q=mat2(1.6,1.2,-1.2,1.6)*q;a*=.5;}return s;}
void main(){vec2 q=(gl_FragCoord.xy-.5*r)/r.y;vec2 o=vec2(cos(p),sin(p));vec2 s=q*vec2(2.6,1.9)+3.;
vec2 a=vec2(F(s+o*.55),F(s+4.7-o.yx*.55));vec2 b=vec2(F(s+2.6*a+1.7+o*.35),F(s+2.6*a+8.3));float f=F(s+2.8*b);
float d=smoothstep(.34,1.02,f*f*1.7+.42*length(a)*f+.05);d*=smoothstep(.95,.1,length(q*vec2(1.15,.85)));
vec3 c0=mix(vec3(.985,.945,.87),vec3(.085,.03,.17),n);vec3 c1=mix(vec3(.93,.60,.16),vec3(.45,.20,.78),n);vec3 c2=mix(vec3(.62,.25,.05),vec3(.80,.56,.98),n);
vec3 c=mix(c0,c1,smoothstep(0.,.62,d));c=mix(c,c2,smoothstep(.55,1.,d)*(.35+.65*b.x));gl_FragColor=vec4(c,1.);}`)); gl.linkProgram(p);
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); GL = { n, gl, u: (x) => gl.getUniformLocation(p, x) }; } } }
    if (!GL) return null; const { n, gl, u } = GL; w = Math.round(w); h = Math.round(h); if (n.width !== w || n.height !== h) { n.width = w; n.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(u('r'), w, h); gl.uniform1f(u('p'), ph); gl.uniform1f(u('n'), night); gl.drawArrays(gl.TRIANGLES, 0, 3); return n;
  };

  const VIEWS = [
    ['Day and night', 'Golden Vanilla for the day, Velvet Orchid for the night. The sun and the moon pass behind the bottle.', 10, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v, p = t / 10, S = [[0, '#f7c89a', '#fbe3bf', '#f3b071'], [.22, '#8fc6e6', '#f6e7c4', '#f0c98a'], [.42, '#e98a5c', '#f7b679', '#c95d3c'], [.56, '#1b1440', '#4a2a7c', '#8a4c93'], [.78, '#0d0a2a', '#2c1a5c', '#5a3687'], [.93, '#4a3a78', '#d58c86', '#f0a878'], [1, '#f7c89a', '#fbe3bf', '#f3b071']];
      let i = 0; while (p > S[i + 1][0]) i++; const f = ss(rg(p, S[i][0], S[i + 1][0])), col = [1, 2, 3].map((k) => lerp(S[i][k], S[i + 1][k], f)), night = ss(rg(p, .47, .56)) * (1 - ss(rg(p, .9, .97)));
      c.fillStyle = lin(c, 0, 0, 0, H * .85, col); c.fillRect(0, 0, W, H); const base = cy + bh * .487;
      for (let k = 0; k < 90; k++) { c.globalAlpha = night * (.35 + .65 * Math.abs(sin(t * 1.3 + k * 2.1))) * (.4 + rnd(k, 3) * .6); c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(k, 1) * W, rnd(k, 2) * H * .72, .5 + rnd(k, 4) * 1.2, 0, TAU); c.fill(); } c.globalAlpha = 1;
      const orb = (q, moon) => { if (q <= -.1 || q >= 1.1) return; const x = mix(-W * .25, W * 1.25, q), y = base - sin(q * Math.PI) * bh * .82 + bh * .06, r = bh * .17; c.fillStyle = rad(c, x, y, r * 4.2, moon ? [[0, 'rgba(214,196,255,.5)'], [1, 'rgba(214,196,255,0)']] : [[0, 'rgba(255,232,170,.85)'], [1, 'rgba(255,214,140,0)']]); c.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4); c.fillStyle = moon ? '#efe6ff' : '#fff3cf'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (moon) { c.fillStyle = 'rgba(150,120,205,.28)'; [[-.42, -.3, .2], [-.12, -.12, .13], [.3, .22, .24], [.5, -.05, .1], [-.3, .4, .11], [.12, -.55, .12]].forEach(([a, b, z]) => { c.beginPath(); c.arc(x + a * r, y + b * r, z * r, 0, TAU); c.fill(); }); } };
      orb(rg(p, 0, .5) || (p > .97 ? 0 : 0), false); orb((p - .5) / .47, true);
      [[.1, .055, 2.1, .3], [.035, .045, 3.1, 1.9], [-.03, .03, 1.7, 4]].forEach(([y, a, fr, ph], k) => { c.fillStyle = lerp(lerp(col[2], '#8a4a1f', .28 + k * .2), '#120824', night * (.55 + k * .12)); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, base - bh * y + sin(x / W * fr * 2 + ph) * bh * a); c.lineTo(W + 10, H); c.fill(); });
      const sx = p < .5 ? mix(1.3, -1.3, p * 2) : mix(1.3, -1.3, rg(p, .5, .97)); c.save(); c.translate(cx, base); c.transform(1, 0, -sx, .4, 0, 0); c.scale(1, -1); c.globalAlpha = .4 * (1 - night * .4); c.scale(1, -1); c.drawImage(IMG.shadow, -bh * .29, -bh * 1.09, bh * .58, bh * 1.2); c.restore();
      ground(v); B(v, 'golden'); if (night > 0) B(v, 'violet', { a: night }); title(v, 'golden', (1 - rg(p, .4, .47)) * 1 || rg(p, .95, 1), { col: '#4a210a' }); title(v, 'violet', rg(p, .55, .62) * (1 - rg(p, .86, .92)));
    }],

    ['Endless zoom', 'The camera flies into the label, and inside it is the next perfume, again and again.', 12.5, (v, t) => {
      const { c, W, H, cx, cy, u } = v, D = 2.5, i = Math.floor(t / D) % 5, f = ss(rg(t % D, .75, 2.45)), lw = 268 * u, lh = 250 * u, Lx = cx, Ly = cy + (539 - 430.5) * u, Z = Math.max(W / lw, H / lh) * 1.03;
      const qx = (Lx - cx / Z) / (1 - 1 / Z), qy = (Ly - H / 2 / Z) / (1 - 1 / Z), z = Z ** f; c.save(); c.translate(qx, qy); c.scale(z, z); c.translate(-qx, -qy); put(v, poster(v, ALL[i]));
      const a = ss(rg(f, .02, .3)); if (a > 0) { c.beginPath(); c.roundRect(Lx - lw / 2, Ly - lh / 2, lw, lh, 3 * u); c.clip(); c.globalAlpha = a; c.translate(Lx, Ly); c.scale(1 / Z, 1 / Z); c.translate(-cx, -H / 2); put(v, poster(v, ALL[(i + 1) % 5])); } c.restore();
    }],

    ['Foggy glass', 'A hand wipes the wet glass and the perfume behind it becomes clear.', 9, (v, t) => {
      const { c, W, H, cx, cy, bh, d } = v, k = 'golden', clear = sheet(v, 'nt', (w) => { wall(w, k); ground(w); B(w, k); }), fog = sheet(v, 'fog', (w) => { const s = made(20, Math.round(20 * H / W), (g) => { g.imageSmoothingQuality = 'high'; g.drawImage(made(80, Math.round(80 * H / W), (q) => { q.imageSmoothingQuality = 'high'; q.drawImage(clear, 0, 0, q.canvas.width, q.canvas.height); }), 0, 0, g.canvas.width, g.canvas.height); }), g = w.c; g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W, H); g.fillStyle = 'rgba(255,248,236,.42)'; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 900; i++) { const x = rnd(i, 1) * W, y = rnd(i, 2) * H, r = .5 + rnd(i, 3) ** 6 * 5; g.fillStyle = `rgba(90,45,12,${.1 + rnd(i, 5) * .12})`; g.beginPath(); g.arc(x + r * .2, y + r * .3, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r * .1, y - r * .1, r * .72, 0, TAU); g.fill(); } });
      const m = v.mask?.width === clear.width ? v.mask : (v.mask = made(clear.width, clear.height, () => 0)), g = m.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, m.width, m.height); g.setTransform(d, 0, 0, d, 0, 0);
      const Q = []; for (let j = 0; j <= 160; j++) { const s = j / 160, y = cy - bh * .56 + s * bh * 1.12; Q.push([cx + sin(s * 5.5 * Math.PI) * Math.min(W * .32, bh * .3), y]); }
      const n = Math.floor(ss(rg(t, .7, 3.4)) * 160), back = ss(rg(t, 6.9, 8.7)); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#000';
      if (n > 1) { [[1, .25], [.9, .5], [.78, 1]].forEach(([wd, al]) => { g.globalAlpha = al; g.lineWidth = bh * .27 * wd; g.beginPath(); Q.slice(0, n).forEach((q, j) => (j ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); });
        for (let i = 0; i < 9; i++) { const j = 18 + i * 15; if (n < j) continue; const a = Math.max(0, t - .7 - 2.7 * (j / 160) - .3), L = bh * (.1 + rnd(i, 8) * .5) * (1 - Math.exp(-a * .6)); g.globalAlpha = 1; g.lineWidth = 3 + rnd(i, 7) * 4; g.beginPath(); g.moveTo(Q[j][0] + (rnd(i, 6) - .5) * 50, Q[j][1] + bh * .1); g.lineTo(Q[j][0] + (rnd(i, 6) - .5) * 50, Q[j][1] + bh * .1 + L); g.stroke(); } }
      g.globalCompositeOperation = 'source-in'; g.globalAlpha = 1; g.drawImage(clear, 0, 0, W, H); put(v, fog); c.globalAlpha = 1 - back; put(v, m); c.globalAlpha = 1; title(v, k, rg(t, 2.6, 3.3) * (1 - rg(t, 7, 7.5)), { low: '#3a1c08' });
    }],

    ['Lamp in the dark', 'A lamp swings in a dark room until it finds the bottle.', 9, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, off = ss(rg(t, 8.2, 9)), on = ss(rg(t, .1, .5)) * (1 - off), th = .62 * cos(t * 1.75) * Math.exp(-t * .3) * (1 - ss(rg(t, 5, 6.4))), px = cx, py = -H * .12, L = H * .2, lx = px + sin(th) * L, ly = py + cos(th) * L, base = cy + bh * .487;
      c.fillStyle = '#0c0705'; c.fillRect(0, 0, W, H); c.fillStyle = lin(c, 0, base - bh * .04, 0, H, ['#150c07', '#070403']); c.fillRect(0, base - bh * .04, W, H);
      const hx = lx + Math.tan(th) * (base - ly), near = Math.exp(-(((hx - cx) / (bh * .34)) ** 2)) * on;
      c.save(); c.globalAlpha = on; c.translate(hx, base); c.scale(1, .2); c.fillStyle = rad(c, 0, 0, bh * .56, [[0, 'rgba(255,196,110,.75)'], [.6, 'rgba(230,140,50,.35)'], [1, 'rgba(200,110,30,0)']]); c.fillRect(-bh, -bh, bh * 2, bh * 2); c.restore();
      const dark = IMG.dim || (IMG.dim = made(348, 861, (g) => { g.drawImage(IMG.golden, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(9,4,2,.9)'; g.fillRect(0, 0, 348, 861); })); const shine = (m) => { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(lx, ly); c.rotate(-th); const R = base - ly + bh * .1; c.globalAlpha = on * m; for (const [w, a] of [[.42, .1], [.34, .12], [.24, .14]]) { c.fillStyle = lin(c, 0, 0, 0, R, [`rgba(255,206,130,${a * 2.2})`, `rgba(255,180,90,${a * .7})`, 'rgba(255,170,80,0)']); c.beginPath(); c.moveTo(-bh * .04, 0); c.lineTo(-R * w, R); c.lineTo(R * w, R); c.lineTo(bh * .04, 0); c.fill(); }
      for (let i = 0; i < 70; i++) { const y = (rnd(i, 1) + t * .02 * (1 + rnd(i, 4))) % 1, x = (rnd(i, 2) - .5) * .7 * y * R + sin(t * .8 + i) * 6; c.globalAlpha = on * (.15 + rnd(i, 3) * .5) * sin(y * Math.PI); c.fillStyle = '#ffdca0'; c.beginPath(); c.arc(x, y * R, .6 + rnd(i, 5) * 1.3, 0, TAU); c.fill(); } c.restore(); }; shine(1); ground(v, { a: near }); B(v, dark); B(v, 'golden', { a: near }); shine(.16);
      c.strokeStyle = '#3a261a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(lx, ly); c.stroke(); c.save(); c.translate(lx, ly); c.rotate(-th); c.fillStyle = lin(c, -bh * .1, 0, bh * .1, 0, ['#3a2413', '#c98f45', '#3a2413']); c.beginPath(); c.moveTo(-bh * .025, -bh * .07); c.lineTo(bh * .025, -bh * .07); c.quadraticCurveTo(bh * .1, -bh * .02, bh * .105, bh * .015); c.lineTo(-bh * .105, bh * .015); c.quadraticCurveTo(-bh * .1, -bh * .02, -bh * .025, -bh * .07); c.fill(); c.globalAlpha = on; c.fillStyle = '#fff1cf'; c.beginPath(); c.ellipse(0, bh * .016, bh * .09, bh * .012, 0, 0, TAU); c.fill(); c.restore();
      const n = ss(rg(t, 3.9, 4.7)) * (1 - off); text(c, 'Golden Vanilla', cx, H * .945, Math.min(W * .125, H * .08), { col: '#f3cf92', f: TEXT, a: n });
    }],

    ['Water mirror', 'The bottle stands on still water. One drop falls and the reflection trembles.', 8, (v, t) => {
      const { c, W, H, cx, bh, d } = v, s = .8, y0 = H * .68, top = sheet(v, 'top', (w) => { const g = w.c; g.fillStyle = lin(g, 0, 0, 0, y0, ['#5b3a7e', '#c9708a', '#f6b47c', '#ffe0ac']); g.fillRect(0, 0, W, H); g.fillStyle = rad(g, cx, y0, bh * .75, [[0, 'rgba(255,240,200,.95)'], [.3, 'rgba(255,214,150,.55)'], [1, 'rgba(255,190,120,0)']]); g.fillRect(0, 0, W, H); [[.05, '#b7647f', 1.3], [.028, '#8d4a72', 2.7]].forEach(([a, k, f], i) => { g.fillStyle = k; g.globalAlpha = .55; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= W; x += 6) g.lineTo(x, y0 - H * a * (.45 + .55 * Math.abs(sin(x / W * 4 * f + i * 2)))); g.lineTo(W, y0); g.fill(); }); g.globalAlpha = 1; B(w, 'golden', { s, y: y0 - bh * s * .485 }); });
      c.drawImage(top, 0, 0, W, H); const hit = 2, a = t - hit, amp = (a > 0 ? Math.exp(-a * .75) * 7 : 0) + 1.1, h = H - y0; c.save(); c.beginPath(); c.rect(0, y0, W, h); c.clip();
      for (let y = 0; y < h; y += 2) { const q = y / h, dx = sin(y * .16 / (1 + q) - t * 3.6) * amp * (.3 + q * 1.8) + sin(y * .07 + t * 2) * amp * q, sy = Math.max(0, y0 - y * 1.02 - 2 + sin(y * .11 - t * 3) * amp * .5); c.drawImage(top, 0, sy * d, W * d, 2 * d, dx - 6, y0 + y, W + 12, 2.6); }
      c.fillStyle = lin(c, 0, y0, 0, H, ['rgba(70,30,80,.12)', 'rgba(34,14,52,.72)']); c.fillRect(0, y0, W, h); c.translate(cx, y0 + h * .3); c.scale(1, .2);
      if (a > 0) for (let k = 0; k < 6; k++) { const q = (a - k * .28) / 3.6; if (q <= 0 || q >= 1) continue; c.strokeStyle = `rgba(255,236,205,${(1 - q) ** 1.6 * .8})`; c.lineWidth = 1 + 4 * (1 - q); c.beginPath(); c.arc(0, 0, out(q) * W * .85, 0, TAU); c.stroke(); } c.restore();
      const f = rg(t, 1.45, hit); if (f > 0 && f < 1) { const y = mix(-20, y0 + h * .3, f * f); c.fillStyle = '#ffce7a'; c.beginPath(); c.ellipse(cx, y, 4, 7 + f * 7, 0, 0, TAU); c.fill(); }
      const n = ss(rg(t, .4, 1.2)) * (1 - ss(rg(t, 7.3, 8))); text(c, 'Golden', cx, H * .125, Math.min(W * .2, H * .115), { col: '#fff1d6', f: TEXT, a: n }); text(c, 'Vanilla', cx, H * .95, Math.min(W * .2, H * .115), { col: '#ffdca6', f: TEXT, a: n });
    }],

    ['Palace arches', 'You walk through the arches of a Jodhpur palace towards the bottle.', 8, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, base = cy + bh * .487, vy = cy - bh * .02, K = 1.42, fr = t / 8 * 4, day = .5 - .5 * cos(t / 8 * TAU), ramp = (s) => { const q = cl((Math.log(s) / Math.log(K) + 2.5) / 7), S = ['#fff0cf', '#f9d7a0', '#f0b27c', '#dd8264', '#b9535a', '#7a3155', '#3b1a3f']; const j = Math.min(5, q * 6 | 0); return lerp(S[j], S[j + 1], q * 6 - j); };
      c.fillStyle = lin(c, 0, 0, 0, H, ['#fff6dd', '#ffe7b8', '#f2c083']); c.fillRect(0, 0, W, H); c.fillStyle = rad(c, cx, cy, bh * .7, [[0, '#fffbee'], [1, 'rgba(255,240,200,0)']]); c.fillRect(0, 0, W, H);
      const arch = (s) => { const w = bh * .3 * s, top = vy - bh * .62 * s, sp = vy - bh * .18 * s, bot = H + 50, fl = vy + (base - vy) * 1.06 * s; c.save(); c.shadowColor = 'rgba(70,20,20,.45)'; c.shadowBlur = 26 * Math.min(s, 2); c.shadowOffsetY = 6 * s; c.fillStyle = lin(c, 0, vy - bh * s, 0, fl, [lerp(ramp(s), '#2a0f22', .22), ramp(s)]); c.beginPath(); c.rect(-60, -60, W + 120, Math.max(0, fl + 60)); c.moveTo(cx - w, Math.min(bot, fl + 1)); c.lineTo(cx - w, sp);
        const n = 9, pt = (j) => { const q = j / n, a = Math.PI * (1 - q), x = cx + cos(a) * w, y = sp - (sin(a) ** .82) * (sp - top) * (1 + .1 * Math.exp(-(((q - .5) / .06) ** 2))); return [x, y]; }; for (let j = 0; j < n; j++) { const [x0, y0] = pt(j), [x1, y1] = pt(j + 1), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = mx - cx, ny = my - (sp - (sp - top) * .1), l = Math.hypot(nx, ny) || 1, e = w * .15; c.quadraticCurveTo(mx + nx / l * e, my + ny / l * e, x1, y1); }
        c.lineTo(cx + w, Math.min(bot, fl + 1)); c.closePath(); c.fill('evenodd'); c.restore(); };
      const at = []; for (let j = -3; j < 6; j++) at.push(K ** (j + (fr % 1))); const fy = vy + (base - vy) * 1.06 * at[0]; c.fillStyle = lin(c, 0, fy, 0, H, ['#ffe3b0', '#e19a68', '#8c3f4c']); c.fillRect(0, fy, W, H);
      at.filter((s) => s < 1).forEach(arch); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + day * .15; c.fillStyle = rad(c, cx, cy, bh * .55, [[0, 'rgba(255,225,160,.8)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, W, H); c.restore(); ground(v); B(v, 'golden'); at.filter((s) => s >= 1).forEach(arch);
      text(c, 'Golden', cx, H * .12, Math.min(W * .17, H * .1), { col: '#fff0d2', f: TEXT }); text(c, 'Vanilla', cx, H * .95, Math.min(W * .17, H * .1), { col: '#fff0d2', f: TEXT });
    }],

    ['Velvet curtain', 'A velvet curtain opens on one perfume, closes, and opens on the other.', 10, (v, t) => {
      const { c, W, H, cx, cy, bh } = v, i = t < 5 ? 0 : 1, q = t % 5, o = ss(rg(q, .35, 1.7)) * (1 - ss(rg(q, 4, 5))), k = DUO[1 - i]; put(v, poster(v, k)); c.fillStyle = `rgba(10,3,16,${.6 * (1 - o)})`; c.fillRect(0, 0, W, H);
      const half = W / 2 + 14, w = half * mix(1, .17, o), N = 170, folds = 5; for (const side of [-1, 1]) for (let j = N - 1; j >= 0; j--) { const a = j / N, wave = a * folds * TAU + sin(t * 1.6 + a * 5) * .5 * (.35 + sin(o * Math.PI)), sh = .5 + .5 * cos(wave), rim = Math.max(0, cos(wave + .6)) ** 4, x0 = a * w, x1 = (j + 1) / N * w, l = .2 + .5 * sh ** 1.2 + rim * .1 + .05 * sin(wave * 3.3), x = side < 0 ? -14 + x0 : W + 14 - x1; const T = [92, 24, 104]; c.fillStyle = `rgb(${T.map((z, n) => Math.min(255, z * l * 1.55 + rim * [22, 10, 22][n]) | 0)})`; c.fillRect(x, 0, x1 - x0 + 1, H - 6 - (1 - sh) * 9); }
      const sh = 46; [[w - 14, 1], [W + 14 - w, -1]].forEach(([x, s]) => { c.fillStyle = lin(c, x, 0, x + s * sh, 0, [`rgba(8,2,14,${.6 * o})`, 'rgba(8,2,14,0)']); c.fillRect(Math.min(x, x + s * sh), 0, sh, H); });
      c.fillStyle = lin(c, 0, 0, 0, H, [[0, 'rgba(8,2,14,.6)'], [.22, 'rgba(8,2,14,0)'], [.7, 'rgba(8,2,14,0)'], [1, 'rgba(8,2,14,.4)']]); c.save(); c.beginPath(); c.rect(0, 0, w - 14, H); c.rect(W + 14 - w, 0, w, H); c.clip(); c.fillRect(0, 0, W, H); c.restore();
    }],

    ['Colour smoke', 'Golden smoke moves behind the bottle and slowly turns to violet.', 12, (v, t) => {
      const { c, W, H } = v, n = ss(rg(t, 4.6, 6.2)) * (1 - ss(rg(t, 10.6, 12))), m = smokeSheet(W / 2, H / 2, t / 12 * TAU, n); c.imageSmoothingQuality = 'high'; if (m) c.drawImage(m, 0, 0, W, H); else wall(v, n > .5 ? 'violet' : 'golden');
      ground(v); B(v, 'golden', { y: v.cy + sin(t / 12 * TAU * 2) * 4 }); if (n > 0) B(v, 'violet', { a: n, y: v.cy + sin(t / 12 * TAU * 2) * 4 }); title(v, 'golden', Math.max(1 - rg(t, 4.4, 5), rg(t, 11.5, 12)), { low: '#3a1c08' }); title(v, 'violet', rg(t, 5.7, 6.4) * (1 - rg(t, 10.4, 10.9)));
    }],

    ['Two in one', 'One bottle, half golden and half violet. A finger or the mouse can move the line.', 8, (v, t) => {
      const { c, W, H, cy } = v, p = v.px != null ? v.px : .5 + .36 * sin(t / 8 * TAU), k = H * .16; put(v, poster(v, 'golden')); const x = p * W; c.save(); c.beginPath(); c.moveTo(x + k / 2, 0); c.lineTo(W + 200, 0); c.lineTo(W + 200, H); c.lineTo(x - k / 2, H); c.closePath(); c.clip(); put(v, poster(v, 'violet')); c.restore();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + k / 2, 0); c.lineTo(x - k / 2, H); c.stroke(); const y = H * .8, xx = x - k * .3; c.fillStyle = '#fff'; c.beginPath(); c.arc(xx, y, 21, 0, TAU); c.fill(); c.strokeStyle = '#3a1c08'; c.lineWidth = 2; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(xx - 5, y - 5); c.lineTo(xx - 10, y); c.lineTo(xx - 5, y + 5); c.moveTo(xx + 5, y - 5); c.lineTo(xx + 10, y); c.lineTo(xx + 5, y + 5); c.stroke();
    }],

    ['Rows of words', 'Rows of large names run left and right behind the bottle.', 10, (v, t) => {
      const { c, W, H, cx, cy, d } = v, n = ss(rg(t, 4.5, 5.2)) * (1 - ss(rg(t, 9.4, 10))), rows = 7, z = H / rows * 1.22, draw = (k, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; wall(v, k); c.translate(cx, H / 2); c.rotate(-.11); const s = `${P[k].a} ${P[k].b}  ·  `.toUpperCase(); c.font = `500 ${z}px ${FACE}`; const w = c.measureText(s).width; for (let r = -4; r <= 4; r++) { const off = ((t / 10 * (r % 2 ? 1 : -1) + rnd(r, 2) + 9) % 1) * w; for (let x = -w * 2 + off; x < W + H; x += w) text(c, s, x, r * z * .82 + z * .32, z, { al: 'left', col: P[k].big, a: r % 2 ? .95 : .45 }); } c.restore(); };
      draw('golden', 1); draw('violet', n); ground(v, { s: 1.12 }); B(v, 'golden', { s: 1.12, r: sin(t / 10 * TAU) * .03 }); B(v, 'violet', { s: 1.12, r: sin(t / 10 * TAU) * .03, a: n });
    }],

    ['Words around the bottle', 'The name turns around the bottle in rings, in front of it and behind it.', 10, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v; wall(v, 'emerald'); text(c, 'Emerald Woods', cx, H * .1, Math.min(W * .1, H * .062), { col: '#e8fbf1', f: TEXT }); const R = Math.min(W * .43, bh * .42), col = '#c9f2dc', rings = [[-.2, 'EMERALD WOODS · ', 1, .115, .15], [.5, '22% PERFUME OIL · ', -1, .085, -.08]];
      const ring = (front) => rings.forEach(([y, s, dir, z, tilt]) => { const px = bh * z; c.font = `500 ${px}px ${TEXT}`; const w = [...s].map((q) => c.measureText(q).width), one = w.reduce((a, b) => a + b, 0), reps = Math.max(1, Math.round(TAU * R / one)), sc = TAU * R / (one * reps), n = s.length * reps; let acc = 0; for (let j = 0; j < n; j++) { const cw = w[j % s.length] * sc, a = (acc + cw / 2) / R + dir * t / 10 * TAU; acc += cw; const zz = cos(a); if ((zz > 0) !== front) continue; const x = cx + sin(a) * R, yy = cy + y * bh + zz * bh * .035 + sin(a) * tilt * R, k = Math.max(.04, Math.abs(zz)); c.save(); c.translate(x, yy); c.rotate(Math.atan(tilt) * .9); c.scale(k * sc * (front ? 1 : -1), 1); text(c, s[j % s.length], 0, px * .35, px, { col, f: TEXT, a: front ? .55 + .45 * zz : .32 }); c.restore(); } });
      ring(false); ground(v); B(v, 'emerald', { s: .98 }); ring(true);
    }],

    ['Magnifying lens', 'A golden lens moves over the bottle and shows the cap, the label and the glass up close.', 10, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v; wall(v, 'azure'); const S = [[0, 250, -90, 0], [1, 120, 95, 1], [2.4, 215, 130, 1], [3.1, 150, 545, 1], [4.7, 215, 545, 1], [5.4, 90, 300, 1], [6.9, 110, 306, 1], [7.6, 110, 745, 1], [9, 230, 770, 1], [10, 250, 990, 0]], shot = [['Polished black cap', .9, 2.5], ['Made in Jodhpur', 3, 4.8], ['22% perfume oil', 5.3, 7], ['Heavy glass base', 7.5, 9.1]];
      let i = 0; while (t > S[i + 1][0]) i++; const f = ss(rg(t, S[i][0], S[i + 1][0])), a = mix(S[i][1], S[i + 1][1], f), b = mix(S[i][2], S[i + 1][2], f), on = mix(S[i][3], S[i + 1][3], f), tx = cx + (a - 174) * u, ty = cy + (b - 430.5) * u, r = bh * .2, Z = 2.1; ground(v); B(v, 'azure');
      c.save(); c.shadowColor = 'rgba(10,30,60,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = '#cfe4f6'; c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill(); c.restore(); c.save(); c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.clip(); c.translate(tx, ty); c.scale(Z, Z); c.translate(-tx, -ty); wall(v, 'azure'); B(v, 'azure'); c.restore();
      c.fillStyle = rad(c, tx, ty, r, [[0, 'rgba(255,255,255,0)'], [.8, 'rgba(255,255,255,.02)'], [1, 'rgba(255,255,255,.35)']]); c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill(); c.save(); c.lineWidth = bh * .02; c.strokeStyle = lin(c, tx - r, ty - r, tx + r, ty + r, ['#fff0c0', '#b97f2c', '#ffdf96', '#8a5514', '#f3c878']); c.beginPath(); c.arc(tx, ty, r + bh * .008, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(tx, ty, r * .86, 3.7, 4.5); c.stroke(); c.restore();
      shot.forEach(([s, x, y]) => text(c, s, cx, H * .945, Math.min(W * .1, H * .062), { col: '#0b2747', f: TEXT, a: ss(rg(t, x, x + .4)) * (1 - ss(rg(t, y - .4, y))) })); title({ ...v, c }, 'azure', 0); text(c, 'Azure Citrus', cx, H * .1, Math.min(W * .1, H * .062), { col: '#0b2747', f: TEXT });
    }],

    ['Film trailer', 'Short close shots, like a perfume film, then the full bottle.', 9.5, (v, t) => {
      const { c, W, H, cx, cy, bh, u } = v, shots = [[0, 1.5, 'ruby', 100, 90, 150, 130, 2, 'Spice'], [1.5, 3, 'ruby', 90, 560, 250, 540, 2.1, 'Red apple'], [3, 4.5, 'ruby', 200, 330, 150, 300, 2.2, 'Star anise'], [4.5, 6, 'ruby', 120, 700, 200, 760, 2.1, 'Vanilla'], [6, 9.5, 'ruby', 174, 430, 174, 430, 1, '']], s = shots.find((x) => t < x[1]) || shots[4], f = rg(t, s[0], s[1]), last = s[7] === 1, z = last ? mix(1.12, 1, out(f * 2)) : s[7] * (1 + f * .08), k = last ? .5 : ss(f) * .3 + f * .7, a = mix(s[3], s[5], k), b = mix(s[4], s[6], k);
      c.save(); wall(v, s[2]); if (!last) { c.fillStyle = rad(c, W * (.2 + f * .5), H * .4, W * .9, [[0, 'rgba(255,150,130,.35)'], [1, 'rgba(255,150,130,0)']]); c.fillRect(0, 0, W, H); } else ground(v, { a: 1 }); c.translate(cx, H / 2); c.scale(z, z); c.translate(-cx - (a - 174) * u, -cy - (b - 430.5) * u); B(v, s[2]); c.restore();
      const bar = H * mix(.14, 0, last ? ss(rg(f, 0, .3)) : 0); if (bar > 1) { c.fillStyle = '#0d0305'; c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar); text(c, s[8], cx, H - bar * .36, bar * .42, { col: '#ffd9d3', f: TEXT, a: Math.min(1, f * 5) * (1 - rg(f, .85, 1)) }); }
      const cut = Math.max(0, 1 - (t - s[0]) / .16); c.fillStyle = `rgba(255,236,225,${cut * .55})`; c.fillRect(0, 0, W, H); if (last) title(v, s[2], rg(f, .12, .35) * (1 - rg(f, .93, 1)));
    }],

    ['Flower wreath', 'Orchids, leaves and orange grow into a wreath around the bottle.', 9, (v, t) => {
      const { c, W, H, cx, cy, bh } = v; c.fillStyle = lin(c, 0, 0, 0, H, ['#f8efdf', '#efdcc0', '#d9b48c']); c.fillRect(0, 0, W, H); c.fillStyle = rad(c, cx, cy, bh * .7, [[0, '#fffaf0'], [1, 'rgba(255,250,240,0)']]); c.fillRect(0, 0, W, H);
      const Rx = Math.min(W * .385, bh * .46), Ry = bh * .5, back = rg(t, 7.6, 9), item = (k, a, z, ph, r, sw = 0) => { const g = out(rg(t, ph, ph + .9)) * (1 - ss(rg(back, ph / 6, ph / 6 + .5))); if (g > 0) note(c, k, cx + cos(a) * Rx * (1 + sw), cy + sin(a) * Ry * (1 + sw), bh * z * g, r + (1 - g) * 1.6 + sin(t * 1.1 + a * 3) * .05); };
      for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + i / 30 * TAU; item(i % 2 ? 'leaf0' : 'leaf1', a, .19, .2 + i * .07, a + (i % 2 ? 1.2 : -.4) + rnd(i) * .6, (rnd(i, 3) - .5) * .16); }
      const L = ['flower0', 'blood0', 'flower1', 'anise0', 'flower0', 'cinnamon0', 'flower1', 'blood1']; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i + .5) / 16 * TAU, k = L[i % 8]; item(k, a, k[0] === 'f' ? .21 : k[0] === 'b' ? .14 : k[0] === 'c' ? .17 : .1, .8 + i * .13, a + Math.PI / 2 + (rnd(i, 5) - .5) * .7, (rnd(i, 6) - .5) * .08); }
      ground(v, { s: .8 }); B(v, 'golden', { s: .8 }); const z = Math.min(W * .1, H * .06), n = ss(rg(t, 3, 3.8)) * (1 - ss(rg(t, 7.6, 8.2))); text(c, 'Golden Vanilla', cx, H * .965, z, { f: TEXT, col: '#3a1c08', a: n });
    }],

    ['Kaleidoscope', 'Orange, orchid and spice make a turning mirror pattern around the bottle.', 12, (v, t) => {
      const { c, W, H, cx, cy, bh, d } = v, R = Math.hypot(W, H) * .56, n = 12, A = TAU / n, q = t / 12 * TAU, s = v.kal?.width === Math.round(R * d) ? v.kal : (v.kal = made(Math.round(R * d), Math.round(R * d), () => 0)), g = s.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = lin(g, 0, 0, R, 0, ['#f7d79a', '#c4483b', '#5a1440', '#2a0c33']); g.fillRect(0, 0, R, R);
      [['leaf0', .5, .34, .3], ['blood0', .42, .1, .24], ['flower0', .66, .3, .3], ['anise0', .56, .02, .16], ['lemon0', .8, .12, .22], ['cinnamon0', .74, .46, .26], ['blood2', .95, .36, .25], ['flower1', .3, .2, .2], ['lime2', .97, .06, .2]].forEach(([k, r, a, z], i) => { const aa = (a * 1.1 + .17 * sin(q + i * 1.7)) * A * 1.4, rr = R * (r + .06 * sin(q * 2 + i)); note(g, k, cos(aa) * rr, sin(aa) * rr, R * z, q * (i % 2 ? 1 : -1) + i); });
      c.save(); c.translate(cx, cy); c.rotate(q / n * 2); for (let i = 0; i < n; i++) { c.save(); c.rotate(i * A); if (i % 2) { c.rotate(A); c.scale(1, -1); } c.beginPath(); c.moveTo(0, 0); c.lineTo(R * 1.1, -.8); c.lineTo(cos(A) * R * 1.1, sin(A) * R * 1.1 + .8); c.clip(); c.drawImage(s, 0, 0, R, R); c.restore(); } c.restore();
      c.save(); c.shadowColor = 'rgba(30,5,20,.6)'; c.shadowBlur = 40; c.fillStyle = '#fbf0dc'; const r = Math.min(W * .36, bh * .42); c.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU; c.lineTo(cx + cos(a + q / 6) * r * (1 + .035 * cos(a * 12)), cy + sin(a + q / 6) * r * (1 + .035 * cos(a * 12))); } c.fill(); c.restore(); ground(v, { s: .8 }); B(v, 'golden', { s: .8 });
      const z = Math.min(W * .1, H * .06); c.fillStyle = '#fbf0dc'; c.beginPath(); c.roundRect(cx - z * 3.6, H - z * 2.1, z * 7.2, z * 1.6, z); c.fill(); text(c, 'Golden Vanilla', cx, H - z * .97, z, { f: TEXT, col: '#3a1c08' });
    }],

    ['Brush strokes', 'Wide brush strokes paint the wall and the perfume appears with them.', 9, (v, t) => {
      const { c, W, H, cx, cy, bh, d } = v; c.fillStyle = '#f6eee0'; c.fillRect(0, 0, W, H); const run = (k, t0, seed) => { const e = rg(t, t0, t0 + 1.7); if (e <= 0) return; const pal = P[k].sky, n = 6, m = v.br?.width === Math.round(W * d) ? v.br : (v.br = made(Math.round(W * d), Math.round(H * d), () => 0)); void m;
        for (let r = 0; r < n; r++) { const p = ss(rg(e, r / n * .72, r / n * .72 + .28)); if (p <= 0) continue; const y = H * (.08 + r * .168), th = H * .2, dir = (r + seed) % 2 ? 1 : -1; for (let b = 0; b < 46; b++) { const f = b / 45, o = (f - .5) * th, a = rnd(b + r * 60, seed), len = Math.min(1, p * (1.04 + a * .1) - (a > .8 ? .05 : 0)); if (len <= 0) continue; const x0 = dir > 0 ? -20 : W + 20, x1 = x0 + dir * (W + 40) * len; c.strokeStyle = lerp(pal[a > .55 ? 0 : 1], r > 3 ? pal[2] : pal[1], .15 + a * .4); c.globalAlpha = f < .06 || f > .94 ? .55 : .97; c.lineCap = 'round'; c.lineWidth = th / 45 * (1.3 + a * 1.4); c.beginPath(); c.moveTo(x0, y + o + W * .03 * dir); c.quadraticCurveTo((x0 + x1) / 2, y + o - H * .02, x1, y + o - W * .02 * dir * len + (a - .5) * 5); c.stroke(); } } c.globalAlpha = 1; };
      const e1 = ss(rg(t, 1.1, 2)), e2 = ss(rg(t, 5.2, 6.1)); run('golden', .3, 1); run('violet', 4.4, 4); const wash = ss(rg(t, 8.4, 9)); ground(v, { a: e1 * (1 - wash) }); c.save(); c.beginPath(); c.rect(0, 0, W, H * mix(0, 1.05, e1)); c.clip(); B(v, 'golden', { a: (1 - e2) }); c.restore(); if (e2 > 0) { c.save(); B(v, 'golden', { a: 1 }); c.beginPath(); c.rect(0, 0, W, H * 1.05 * e2); c.clip(); B(v, 'violet'); c.restore(); }
      title(v, 'golden', rg(t, 1.7, 2.3) * (1 - rg(t, 4.2, 4.5))); title(v, 'violet', rg(t, 5.8, 6.4) * (1 - rg(t, 8.2, 8.5))); c.fillStyle = `rgba(246,238,224,${wash})`; c.fillRect(0, 0, W, H);
    }],

    ['Turning bottle', 'The bottle turns around like on a stand. Each turn brings the next perfume.', 12.5, (v, t) => {
      const { c, W, H, cx, cy, u } = v, D = 2.5, i = Math.floor(t / D) % 5, f = t % D, k = ALL[i], n = ALL[(i + 1) % 5], e = rg(f, 1.15, 2.45), rot = ss(e) * TAU, sw = ss(rg(e, .34, .66)); put(v, sheet(v, 'w' + k, (w) => wall(w, k))); if (sw > 0) { c.globalAlpha = sw; put(v, sheet(v, 'w' + n, (w) => wall(w, n))); c.globalAlpha = 1; }
      title(v, k, 1 - rg(f, 1.15, 1.45)); title(v, n, rg(f, 2.05, 2.5)); ground(v); if (e <= 0 || e >= 1) { B(v, e ? n : k); return; } B(v, 'bare_' + k); if (sw > 0) B(v, 'bare_' + n, { a: sw });
      const src = IMG[e > .5 ? n : k], R = 164, M = 56 * Math.PI / 180, st = M * 2 / 72; for (const front of [false, true]) for (let j = 0; j < 72; j++) { const a = -M + j * st, b = a + rot, z = cos(b + st / 2); if ((z > .02) !== front) continue; const px = u * v.d, snap = (x) => Math.round((cx + (x - 174) * u) * v.d) / px - cx / u + 174; const s0 = 174 + sin(a) * R, s1 = 174 + sin(a + st) * R, x0 = snap(174 + sin(b) * R), x1 = snap(174 + sin(b + st) * R); if (x0 === x1) continue; c.save(); c.translate(cx, cy); c.scale(u, u); c.translate(-174, -430.5); c.globalAlpha = front ? 1 : .2; c.beginPath(); c.rect(12, 380, 324, 310); c.clip(); const bow = (1 - Math.abs(z)) * -4; c.drawImage(src, s0, 404, Math.max(.5, s1 - s0), 266, Math.min(x0, x1), 404 + bow, Math.abs(x1 - x0), 266); if (front) { const dk = (1 - z) ** 1.6 * .5; c.fillStyle = `rgba(40,25,15,${dk})`; c.fillRect(Math.min(x0, x1), 412 + bow, Math.abs(x1 - x0), 252); } c.restore(); }
      const m = sin(e * Math.PI); if (m > .02) { c.save(); c.translate(cx, cy); c.scale(u, u); c.translate(-174, -430.5); c.globalCompositeOperation = 'lighter'; for (let q = 0; q < 3; q++) { const x = 174 + sin(rot * 1 + q * 2.1) * 150; if (cos(rot + q * 2.1) < 0) continue; c.fillStyle = lin(c, x - 26, 0, x + 26, 0, ['rgba(255,255,255,0)', `rgba(255,255,255,${.2 * m})`, 'rgba(255,255,255,0)']); c.fillRect(x - 26, 300, 52, 430); } c.restore(); }
    }],

    ['Sliding strips', 'The picture is cut in strips. They slide up and down and become the next perfume.', 10, (v, t) => {
      const { c, W, H, d } = v, D = 2, i = Math.floor(t / D) % 5, f = t % D, a = poster(v, ALL[i]), b = poster(v, ALL[(i + 1) % 5]), n = 9, w = W / n; for (let j = 0; j < n; j++) { const e = rg(f, .8 + j * .045, 1.55 + j * .045), q = e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2, dir = j % 2 ? 1 : -1, x = j * w, y = dir * q * H; const part = (m, yy) => c.drawImage(m, x * d, 0, w * d, H * d, x, yy, w + .6, H); part(a, y); if (q > 0) part(b, y - dir * H); if (q > 0 && q < 1) { c.fillStyle = lin(c, x, 0, x + w, 0, [`rgba(0,0,0,${.28 * sin(q * Math.PI)})`, 'rgba(0,0,0,0)']); c.fillRect(x, 0, w, H); } }
    }],

    ['Turning tiles', 'A wall of small tiles turns over, from the middle outwards, to the next perfume.', 11, (v, t) => {
      const { c, W, H, d } = v, D = 2.2, i = Math.floor(t / D) % 5, f = t % D, a = poster(v, ALL[i]), b = poster(v, ALL[(i + 1) % 5]), nx = Math.max(6, Math.round(W / 66)), z = W / nx, ny = Math.ceil(H / z); c.fillStyle = P[ALL[(i + 1) % 5]].sky[2]; c.fillRect(0, 0, W, H);
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const q = Math.hypot(x - nx / 2 + .5, (y - ny / 2 + .5)) / Math.hypot(nx / 2, ny / 2), e = ss(rg(f, .7 + q * .75, 1.3 + q * .75)), k = cos(e * Math.PI), s = Math.max(.01, Math.abs(k)), m = e < .5 ? a : b, X = x * z, Y = y * z, h = Math.min(z, H - Y), g = sin(e * Math.PI) * -.1; c.save(); c.translate(X + z / 2, Y + h / 2); c.scale(s * (1 + g), 1 + g); c.drawImage(m, X * d, Y * d, z * d, h * d, -z / 2 - .3, -h / 2 - .3, z + .6, h + .6); if (e > 0 && e < 1) { c.fillStyle = e < .5 ? `rgba(0,0,0,${(1 - s) * .55})` : `rgba(255,255,255,${(1 - s) * .4})`; c.fillRect(-z / 2, -h / 2, z, h); } c.restore(); }
    }],

    ['Swinging bottles', 'Three perfumes hang in a row and tap each other, one side then the other.', 4, (v, t) => {
      const { c, W, H, cx, bh } = v; c.fillStyle = lin(c, 0, 0, 0, H, ['#f8efdf', '#f0dfc3', '#dbbd93']); c.fillRect(0, 0, W, H); const w = Math.min(W * .235, H * .25), s = w / (348 * v.u), h = bh * s, L = H * .27, py = -H * .02, a = .27 * cos(t / 4 * TAU), base = H * .8; c.fillStyle = rad(c, cx, H * .5, H * .5, [[0, 'rgba(255,252,244,.9)'], [1, 'rgba(255,252,244,0)']]); c.fillRect(0, 0, W, H);
      const o = ['golden', 'emerald', 'violet']; o.forEach((k, i) => { const th = i === 0 ? Math.max(0, a) : i === 2 ? Math.min(0, a) : sin(t / 4 * TAU * 2) * .006, px = cx + (i - 1) * w * .985; c.save(); c.translate(px - Math.sin(th) * (L + h), base); c.scale(1, .13); c.fillStyle = rad(c, 0, 0, w * .8, [[0, `rgba(90,50,20,${.32 * cos(th)})`], [1, 'rgba(90,50,20,0)']]); c.fillRect(-w, -w, w * 2, w * 2); c.restore(); c.save(); c.translate(px, py); c.rotate(th); c.strokeStyle = '#a8763a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, L + 2); c.stroke(); c.translate(0, L + h / 2); B({ ...v, cx: 0, cy: 0 }, k, { s, x: 0, y: 0 }); c.restore(); });
      text(c, 'Which one is yours?', cx, H * .93, Math.min(W * .1, H * .062), { f: TEXT, col: '#3a1c08' });
    }]
  ];

  document.getElementById('nav').innerHTML = VIEWS.map((_, i) => `<a href="#v${i + FROM}" aria-label="View ${i + FROM}">${i + FROM}</a>`).join('');
  document.getElementById('views').innerHTML = VIEWS.map(([n, d], i) => `<article id="v${i + FROM}"><div class="cap"><b>${i + FROM}</b><div><h2>${n}</h2><p>${d}</p></div></div><div class="stage"><canvas role="img" aria-label="${n}"></canvas></div></article>`).join('');
  const nav = [...document.querySelectorAll('nav a')], S = [...document.querySelectorAll('.stage')].map((el, i) => ({ el, i, t: 0, on: false, cv: el.firstChild, c: el.firstChild.getContext('2d') }));
  function draw(v, t) {
    const d = Math.min(devicePixelRatio || 1, 2), W = v.cv.clientWidth, H = v.cv.clientHeight; if (!W) return; if (v.W !== W || v.H !== H || v.d !== d) { v.W = W; v.H = H; v.d = d; v.cv.width = Math.round(W * d); v.cv.height = Math.round(H * d); }
    v.bh = Math.min(H * .62, W * 1.12); v.u = v.bh / 861; v.cx = W / 2; v.cy = H * .505; const { c } = v; c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; VIEWS[v.i][3](v, t % VIEWS[v.i][2]);
  }
  const free = (v) => { v.sh = v.kal = v.mask = v.br = null; };            // a view that left the screen gives its memory back
  ready.then(() => {
    prepare();
    if (/[?&]rec/.test(location.search)) { document.body.className = 'rec'; window.demo = { len: VIEWS.map((x) => x[2]), show: (i) => S.forEach((s, j) => s.el.parentNode.classList.toggle('show', i === j)), draw: (i, t) => draw(S[i], t) }; return; }
    if (calm) { const still = () => S.forEach((v) => draw(v, VIEWS[v.i][2] * .4)); still(); addEventListener('resize', still); return; }
    S.forEach((v) => { new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.on) v.t = 0; v.on = e.isIntersecting; if (!v.on) free(v); }, { threshold: .12 }).observe(v.el); if (VIEWS[v.i][0] === 'Two in one') { const mv = (e) => { const r = v.el.getBoundingClientRect(); v.px = cl((e.clientX - r.left) / r.width, .02, .98); }; v.el.addEventListener('pointermove', mv); v.el.addEventListener('pointerdown', mv); v.el.addEventListener('pointerleave', () => { v.px = null; }); } else v.el.onclick = () => { v.t = 0; }; });
    let shown = -1, last = 0; requestAnimationFrame(function f(ms) { const dt = Math.min(.05, (ms - last) / 1000); last = ms; let best = 0, near = 1e9;
      S.forEach((v) => { if (!v.on) return; v.t += dt; draw(v, v.t); const r = v.el.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (q < near - 1) { near = q; best = v.i; } });
      if (best !== shown) { shown = best; nav.forEach((a, i) => a.classList.toggle('on', i === best)); const bar = nav[0].parentNode; bar.scrollLeft = nav[best].offsetLeft - bar.clientWidth / 2 + 22; } requestAnimationFrame(f); });
  });
})();
