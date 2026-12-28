/* Home page slider: one bottle, every scroll pours the next perfume. The liquid fills from below, the old ingredients drop,
   a wave carries the new colour up, the new ingredients come out from behind the bottle and the big name rises.
   home.js calls deshmeHero(slides, products, fmt) once, and deshmeFinder(slides) for the bottle beside the scent finder. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, rg = (x, a, b) => cl((x - a) / (b - a));
  const ss = (t) => t * t * (3 - 2 * t), out = (t) => 1 - Math.pow(1 - t, 3), rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const FACE = '"Deshme Display","Bodoni Moda",Didot,"Playfair Display",serif';

  /* seconds from the start of one change */
  const T = { liquid: [0, .36], fall: .05, textOut: [.36, .5], wave: [.48, .92], notes: .56, name: [.86, 1.12], word: [1.08, 1.38], end: 1.42 };

  /* sky: top, middle, bottom. glow: light behind the bottle. dk: light text.
     n = [picture, x, y, size, turn] : x and y from the middle of the screen (-1 to 1), size against the screen height */
  const LOOK = {
    intro: { img: 'clear', sky: ['#e9ddcd', '#dcc3ae', '#bd8f74'], glow: '#f3e8da', word: '#f9efe0', n: [['blood0', -.66, -.3, .19, -10], ['flower0', .6, -.42, .17, 12], ['cinnamon0', -.48, .16, .17, 8], ['pod0', .62, .5, .4, 0], ['lime2', .34, -.02, .085, 14]] },
    ruby: { sky: ['#a81f33', '#8c1428', '#40060f'], glow: '#d2495a', word: '#f0929a', dk: 1, n: [['apple0', .6, -.02, .33, 6], ['blood0', -.66, -.26, .2, -14], ['cinnamon1', -.52, .28, .24, -8], ['anise0', .36, .52, .12, 20], ['anise1', -.36, -.62, .1, -20], ['apple2', .84, .58, .12, 14]] },
    azure: { sky: ['#8fc0ec', '#bfdcf5', '#f3f8fb'], glow: '#ffffff', word: '#5b9fe0', n: [['lemon1', -.63, -.14, .29, -8], ['lemon2', .62, .32, .28, 8], ['leaf0', .56, -.5, .2, 18], ['lime0', -.86, .3, .11, -16], ['lime1', -.3, .5, .1, 10], ['lemon0', .88, -.12, .09, 24]] },
    emerald: { sky: ['#17533c', '#0f3f2d', '#041a13'], glow: '#2c7a58', word: '#3f9f77', dk: 1, smoke: 3, n: [['leaf0', -.62, -.2, .3, -10], ['lime2', -.42, .34, .16, 12], ['anise0', -.86, .3, .1, 20], ['wood0', .64, .06, .33, -4], ['lime1', .4, -.6, .1, 14], ['leaf1', .78, .58, .15, 24]] },
    golden: { sky: ['#e6b25c', '#dc9c48', '#a9521a'], glow: '#f0c47c', word: '#fcdba6', n: [['pod0', -.62, -.26, .4, 2], ['blood1', .62, .3, .27, 10], ['flower1', .58, -.44, .2, 14], ['cinnamon0', -.5, .3, .2, 6], ['blood2', .88, -.06, .09, -20], ['anise1', .34, .62, .09, 20]] },
    violet: { sky: ['#6d3bab', '#54278c', '#210a43'], glow: '#9864d2', word: '#b991ea', dk: 1, n: [['flower0', .62, -.08, .38, 6], ['apple1', -.64, -.2, .24, -8], ['wood1', -.5, .34, .19, 8], ['pod1', .6, .56, .22, -6], ['flower1', -.36, -.62, .11, -24], ['apple0', .88, .38, .08, 18]] }
  };
  /* the same ingredients on a phone: beside, above and below the bottle */
  const TALL = [[.74, .12, .72], [-.76, -.1, .8], [-.74, .27, .74], [.7, -.3, .85], [.76, .5, .95], [-.78, -.37, 1]];

  const pics = {}, pic = (src) => { if (!pics[src]) { const m = new Image(); m.decoding = 'async'; m.src = src; pics[src] = m; } return pics[src]; };
  const ok = (m) => m && m.complete && m.naturalWidth > 0, note = (k) => pic(`/deshme/img/notes/${k}.webp`);
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* one picture frame with a bottle. looks = [{...LOOK, img, word text}] */
  function Scene(canvas, looks, opt = {}) {
    const g = canvas.getContext('2d'); let W = 0, H = 0, F = 0, d = 1, G = {}, skies = [], spark;
    const S = { from: -1, to: 0, s: 0, hold: 0, clock: 0, want: 0, spray: 9, hit: [0, 0], px: 0, py: 0 };
    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
      const k = Math.min(devicePixelRatio || 1, 2); if (w === W && h === F && k === d) return true;
      W = w; F = h; d = k; canvas.width = Math.round(W * d); canvas.height = Math.round(F * d);
      H = F - (opt.plain ? 0 : parseFloat(getComputedStyle(canvas.parentNode).paddingBottom) || 0);      // F: the whole picture, H: the part that shows while the phone's browser bar is there
      const tall = W < H * .95, bh = opt.plain ? Math.min(H * .8, W * 1.6) : tall ? Math.min(H * .53, W * 1.25) : H * .72;
      const cy = opt.plain ? H * .52 : tall ? H * .525 : H * .53;
      G = { tall, bh, bw: bh * 348 / 861, cx: W / 2, cy, top: cy - bh / 2, u: bh / 861 };
      skies = []; spark = null; return true;
    }
    function sky(i) {
      if (skies[i]) return skies[i];
      const c = sheet(W / 2, F / 2), x = c.getContext('2d'), L = looks[i]; x.scale(c.width / W, c.height / F);
      let f = x.createLinearGradient(0, 0, 0, F); L.sky.forEach((k, j) => f.addColorStop(j / 2, k)); x.fillStyle = f; x.fillRect(0, 0, W, F);
      f = x.createRadialGradient(G.cx, G.cy, 0, G.cx, G.cy, Math.max(G.bh * .95, W * .3)); f.addColorStop(0, L.glow + 'd0'); f.addColorStop(.5, L.glow + '55'); f.addColorStop(1, L.glow + '00'); x.fillStyle = f; x.fillRect(0, 0, W, F);
      return (skies[i] = c);
    }
    /* the big name. up: 0 hidden under its line, 1 in place */
    function word(i, up) {
      const t = looks[i].text; if (opt.plain || !t || up <= 0) return;
      g.font = `500 100px ${FACE}`; const m = g.measureText(t), a = m.actualBoundingBoxAscent || 70, w = m.width || 300;
      const k = Math.min(W * (G.tall ? .92 : .86) / w, (G.tall ? H * .15 : H * .34) / 70), h = a * k, base = G.tall ? G.top + G.bh * .07 : G.cy - G.bh * .03 + 35 * k - H * .03;
      g.save(); g.beginPath(); g.rect(0, base - h - 4, W, h + (k * (m.actualBoundingBoxDescent || 0)) + 6); g.clip();
      g.font = `500 ${100 * k}px ${FACE}`; g.fillStyle = looks[i].word; g.textAlign = 'center'; g.fillText(t, G.cx, base + (1 - up) * h * 1.12); g.restore();
    }
    function notes(i, front, pose) {
      if (opt.plain) return;
      looks[i].n.forEach((n, j) => {
        const p = pose(j); if (!p || p.front !== front || p.a <= 0) return;
        const m = note(n[0]); if (!ok(m)) return;
        const at = spot(i, j), z = at.z * p.k / Math.max(m.naturalWidth, m.naturalHeight), depth = .4 + at.z / H * 2;
        const x = mix(G.cx, at.x, p.e) + S.px * depth * 14, y = mix(G.cy, at.y, p.e) + p.dy + S.py * depth * 10 + Math.sin(S.clock * .9 + j * 1.9) * H * .005;
        g.save(); g.globalAlpha = p.a; g.translate(x, y); g.rotate((n[4] + Math.sin(S.clock * .7 + j * 2.3) * 1.6) * Math.PI / 180 + p.r); g.scale(z, z); g.drawImage(m, -m.naturalWidth / 2, -m.naturalHeight / 2); g.restore();
      });
    }
    function spot(i, j) {
      const n = looks[i].n[j];
      if (!G.tall) return { x: G.cx + n[1] * Math.min(W / 2, H * 1.05), y: H * .52 + n[2] * H * .5, z: n[3] * H };
      const order = looks[i].n.map((q, k) => [q[3], k]).sort((a, b) => b[0] - a[0]).findIndex((q) => q[1] === j), t = TALL[order % 6];
      return { x: G.cx + t[0] * W * .5, y: G.cy + t[1] * G.bh, z: Math.min(n[3] * H * t[2], W * .36) };
    }
    /* two thin lines of smoke above the wood */
    function smoke(i, a) {
      const j = looks[i].smoke; if (opt.plain || j == null || a <= 0) return; const p = spot(i, j), h = p.y - p.z * .2;
      g.save(); g.lineCap = 'round'; g.strokeStyle = '#e9f5ee';
      for (let k = 0; k < 2; k++) for (let w = 0; w < 3; w++) {
        g.beginPath(); g.globalAlpha = a * [.05, .08, .16][w]; g.lineWidth = [9, 4, 1.2][w];
        for (let q = 0; q <= 40; q++) { const f = q / 40, x = p.x + p.z * .05 + Math.sin(f * 5.5 - S.clock * 1.1 + k * 2.6) * p.z * .17 * f + (k ? 1 : -1) * p.z * .12 * f * f; q ? g.lineTo(x, h - f * h * 1.05) : g.moveTo(x, h); }
        g.stroke();
      }
      g.restore();
    }
    const fit = (x, m) => { const k = Math.min(348 / m.naturalWidth, 861 / m.naturalHeight), w = m.naturalWidth * k, h = m.naturalHeight * k; x.drawImage(m, (348 - w) / 2, 861 - h, w, h); };
    function bottle(a, b, level) {
      const A = a >= 0 && pic(looks[a].img), B = pic(looks[b].img);
      let f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(20,8,4,.5)'); f.addColorStop(1, 'rgba(20,8,4,0)');
      g.save(); g.translate(G.cx, G.top + G.bh * .985); g.scale(G.bw * .72, G.bh * .03); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
      g.save(); g.translate(G.cx, G.top + G.bh); g.rotate(Math.sin(S.clock * .8) * .011 + (opt.plain ? 0 : S.px * .008)); g.scale(G.u, G.u); g.translate(-174, -861);
      if (level >= 1 || !ok(A)) { if (ok(B)) fit(g, B); } else {
        const y = mix(752, 262, level), amp = 7 * Math.sin(Math.PI * cl(level * 1.1)), top = () => { for (let x = 0; x <= 348; x += 12) g.lineTo(x, y + Math.sin(x * .021 + S.clock * 13) * amp + Math.sin(x * .05 - S.clock * 9) * amp * .3); };
        g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y); top(); g.lineTo(348, 0); g.clip(); fit(g, A); g.restore();
        if (ok(B)) { g.save(); g.beginPath(); g.moveTo(0, 861); g.lineTo(0, y); top(); g.lineTo(348, 861); g.clip(); fit(g, B); g.restore(); }
        if (level > .01 && level < .985) { g.save(); g.beginPath(); g.rect(12, 262, 324, 484); g.rect(330, 398, -312, 256); g.clip('evenodd'); g.beginPath(); top(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.5; g.stroke(); g.restore(); }
      }
      /* bubbles, never over the label */
      const age = S.s < T.end ? S.s : T.end + S.hold, bub = rg(age, .1, .3) * (1 - rg(age, 1.3, 2.3));
      if (bub > 0 && a >= 0 && !calm) {
        g.save(); g.beginPath(); g.rect(24, 300, 300, 436); g.rect(330, 396, -312, 260); g.clip('evenodd');
        for (let k = 0; k < 34; k++) { const t = (age * (.35 + rnd(k) * .5) + rnd(k + 40)) % 1, x = 30 + rnd(k + 80) * 288 + Math.sin(t * 9 + k) * 5, y = 735 - t * 435; if (y < mix(752, 300, level)) continue; g.globalAlpha = bub * .75; g.beginPath(); g.arc(x, y, 1.6 + rnd(k + 120) * 3, 0, TAU); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .8; g.stroke(); }
        g.restore();
      }
      /* the light that slides over the glass */
      const sw = S.s >= T.end ? rg(S.hold % 6, .25, 1.15) : 0;
      if (sw > 0 && sw < 1 && ok(B) && !calm) {
        const c = spark || (spark = sheet(G.bw * d, G.bh * d)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(c.width / 348, 0, 0, c.height / 861, 0, 0);
        fit(x, B); x.globalCompositeOperation = 'source-in'; const q = mix(-260, 620, ss(sw)), l = x.createLinearGradient(q, 420, q + 170, 500); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.5)'); l.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = l; x.fillRect(0, 0, 348, 861); x.globalCompositeOperation = 'source-over';
        g.drawImage(c, 0, 0, 348, 861);
      }
      g.restore();
    }
    function wave(k) {
      const y = mix(F * 1.07, -H * .09, k), a = H * .035; g.beginPath(); g.moveTo(0, F); g.lineTo(0, y + Math.sin(S.to * 2) * a);
      for (let x = 0; x <= W + 16; x += 16) { const f = x / W; g.lineTo(x, y + Math.sin(f * 5.2 + S.to * 2 + S.s * 3.4) * a + Math.sin(f * 2.3 - S.s * 2) * a * .5); }
      g.lineTo(W, F); g.closePath();
    }
    function spray() {
      const t = S.spray; if (t > 2.4) return; const x0 = G.cx - G.bw * .17, y0 = G.top + G.bh * .235, r = G.bh * .55; g.save();
      for (let k = 0; k < 7; k++) { const e = 1 - Math.exp(-t * (2.2 + rnd(k) * 1.5)), x = x0 - r * e * (.25 + k * .11), y = y0 + (rnd(k + 9) - .6) * r * .5 * e, q = r * (.08 + e * .24), f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, '#fff'); f.addColorStop(1, '#fff0'); g.globalAlpha = .2 * rg(t, 0, .1) * (1 - rg(t, .5, 1.7)); g.fillStyle = f; g.fillRect(x - q, y - q, q * 2, q * 2); }
      g.fillStyle = '#fff';
      for (let k = 0; k < 130; k++) { const t0 = rnd(k + 300) * .22; if (t < t0) continue; const q = t - t0, e = 1 - Math.exp(-q * (1.6 + rnd(k) * 2.6)), an = (rnd(k + 60) - .56) * 1.05; g.globalAlpha = (.35 + rnd(k + 5) * .6) * (1 - rg(q, .7 + rnd(k + 7) * .6, 2)); g.beginPath(); g.arc(x0 - Math.cos(an) * r * e * (.35 + rnd(k + 20) * .85), y0 + Math.sin(an) * r * e * .9 + q * q * H * .012, .7 + rnd(k + 90) * 1.7, 0, TAU); g.fill(); }
      const k = rg(t, 0, .5); if (k < 1) { g.globalAlpha = (1 - k) * .9; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(S.hit[0], S.hit[1], 6 + out(k) * 26, 0, TAU); g.stroke(); }
      g.restore();
    }
    S.draw = function () {
      if (!size()) return; const { from: a, to: b, s } = S, first = a < 0, wv = first ? 1 : ss(rg(s, ...T.wave)), up = ss(rg(s, ...T.word));
      g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high';
      if (wv < 1) { g.drawImage(sky(a), 0, 0, W, F); word(a, 1); }
      if (wv > 0) { g.save(); if (wv < 1) { wave(wv); g.clip(); } g.drawImage(sky(b), 0, 0, W, F); g.restore(); }
      word(b, up);
      const come = (j) => { const e = out(rg(s, T.notes + j * .035, T.notes + j * .035 + .62)); return { e, k: mix(.25, 1, e), r: (1 - e) * (j % 2 ? 2.4 : -2.4), a: rg(e, .02, .3), dy: 0, front: e > .72 }; };
      const drop = (j) => { const t = Math.max(0, s - T.fall - (j * 7 % 5) * .035); return { e: 1, k: 1, r: t * t * (j % 2 ? .9 : -.9), a: 1, dy: t * t * H * 3.6, front: true }; };
      smoke(b, rg(s, 1, T.end)); if (!first && s < 1) smoke(a, 1 - rg(s, 0, .3));
      notes(b, false, come); bottle(a, b, first ? 1 : ss(rg(s, ...T.liquid))); if (!first && s < 1.1) notes(a, true, drop); notes(b, true, come); spray();
    };
    S.step = function (dt) {
      S.clock += dt; S.spray += dt;
      if (S.s < T.end) { S.s += dt * (S.want !== S.to ? 1.7 : 1); if (calm || S.s >= T.end) { S.s = T.end; S.hold = 0; } } else S.hold += dt;
      if (S.want !== S.to && S.s >= T.end) { S.from = S.to; S.to = S.want; S.s = calm ? T.end : 0; S.hold = 0; }
      S.draw();
    };
    S.on = (x, y) => Math.abs(x - G.cx) < G.bw * .6 && y > G.top && y < G.top + G.bh;
    S.puff = (x, y) => { S.spray = 0; S.hit = [x, y]; };
    S.G = () => G;
    return S;
  }
  /* run only while it is on the screen */
  function play(el, step) {
    let last = 0, seen = true; if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }).observe(el);
    requestAnimationFrame(function f(ms) { const dt = Math.min(.04, (ms - last) / 1000 || .016); last = ms; if (seen && !document.hidden && !window.deshmeHold) step(dt); requestAnimationFrame(f); });
  }
  const theme = (s) => ({ ...(LOOK[s.rain] || LOOK.ruby), img: s.image, text: String(s.titleLine1 || '').toUpperCase() });
  const CLEAR = { ...LOOK.intro, img: '/deshme/img/bottles/clear.webp', text: "D'ESHME" };

  window.deshmeHero = function (slides, products, fmt) {
    const hero = document.getElementById('hero'), stage = hero.querySelector('.pour'), cv = stage.querySelector('canvas'), texts = stage.querySelector('.pour-texts'), nav = stage.querySelector('.pour-nav');
    const N = slides.length, TXT = window.DESHME_SITE?.text || {}, count = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][N] || String(N);
    const looks = [CLEAR, ...slides.map(theme)], S = Scene(cv, looks);
    looks.slice(0, 2).forEach((l) => { pic(l.img); l.n.forEach((n) => note(n[0])); });
    const rest = () => looks.forEach((l) => { pic(l.img); l.n.forEach((n) => note(n[0])); }); document.readyState === 'complete' ? rest() : addEventListener('load', rest);
    document.fonts?.load(`500 100px "Deshme Display"`, "D'ESHME");

    const line = (t) => `<span class="ln"><span>${esc(t)}</span></span>`;
    texts.innerHTML = `<div class="pt"><p class="ps">${esc(TXT.endC || 'Pick the one that feels like you.')}</p><h1>${line(TXT.endA || `${count} scent${N > 1 ? 's' : ''}.`)}${line(TXT.endB || 'One bottle.')}</h1></div>` + slides.map((s) => {
      const p = products.find((x) => x.id === s.productId), name = [s.titleLine1, s.titleLine2Italic].filter(Boolean).join(' ');
      return `<div class="pt"><h2>${line(name)}</h2><p class="pb"><a href="${esc(p ? p.url : '/collections/all')}">${p ? 'Shop now' : 'Explore'}<span class="sr"> ${esc(name)}</span></a>${p ? `<b>${fmt(p.price)}</b><span>${esc(p.variant)}</span>` : ''}</p></div>`;
    }).join('');
    const E = [...texts.children].map((e) => ({ e, l: [...e.querySelectorAll('.ln>span')], r: [...e.querySelectorAll('.ps,.pb')] }));
    nav.innerHTML = `<button type="button" data-o="-1" aria-label="Previous perfume"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12.500 4l-6 6 6 6"/></svg></button>${looks.map((_, i) => `<button type="button" class="dot" data-i="${i}" aria-label="${i ? esc(E[i].l[0].textContent) : 'Start'}"><i></i></button>`).join('')}<button type="button" data-o="1" aria-label="Next perfume"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7.500 4l6 6-6 6"/></svg></button>`;
    hero.style.height = `calc(100vh + ${N * 78}vh)`;

    const run = () => Math.max(1, hero.offsetHeight - stage.offsetHeight), aim = () => cl(Math.round((scrollY - hero.offsetTop) / run() * N), 0, N);
    const go = (i) => scrollTo({ top: hero.offsetTop + cl(i, 0, N) / N * run(), behavior: 'instant' });
    nav.onclick = (e) => { const b = e.target.closest('button'); if (b) go(b.dataset.i != null ? +b.dataset.i : S.want + +b.dataset.o); };
    addEventListener('keydown', (e) => { if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && scrollY < hero.offsetTop + run() + 40 && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) go(S.want + (e.key === 'ArrowRight' ? 1 : -1)); });
    let sx = null, sy = 0; const at = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button')) [sx, sy] = at(e); });
    addEventListener('pointerup', (e) => { if (sx == null) return; const [x, y] = at(e), dx = x - sx, dy = y - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(S.want + (dx < 0 ? 1 : -1)); else if (Math.hypot(dx, dy) < 9 && S.on(x, y)) S.puff(x, y); });
    addEventListener('pointercancel', () => { sx = null; });
    let mx = 0, my = 0; stage.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const [x, y] = at(e); mx = x / stage.offsetWidth * 2 - 1; my = y / stage.offsetHeight * 2 - 1; cv.style.cursor = S.on(x, y) ? 'pointer' : ''; });

    let shown = -1;
    function paint() {
      const s = S.s, inn = rg(s, ...T.name), gone = S.from < 0 ? 1 : rg(s, ...T.textOut);
      E.forEach((o, i) => {
        const v = i === S.to ? inn : i === S.from ? 1 - gone : 0; o.e.style.visibility = v > 0 ? '' : 'hidden'; if (!v) return;
        o.l.forEach((l, j) => { const k = i === S.to ? out(rg(v, j * .2, .8 + j * .2)) : 1; l.style.transform = k < 1 ? `translateY(${((1 - k) * 110).toFixed(1)}%)` : ''; });
        o.e.style.opacity = i === S.to ? 1 : v; o.r.forEach((r) => { r.style.opacity = i === S.to ? rg(v, .4, 1) : 1; });
      });
      const now = S.s > .7 || S.from < 0 ? S.to : S.from, dark = !!looks[now].dk; stage.classList.toggle('dk', dark);
      const up = S.from < 0 || ss(rg(s, ...T.wave)) > .9 ? S.to : S.from; document.body.classList.toggle('hero-dk', !!looks[up].dk);   // the header changes when the colour reaches the top
      if (shown !== S.want) { shown = S.want; nav.querySelectorAll('.dot').forEach((b, i) => b.setAttribute('aria-current', i === shown)); }
    }
    window.deshmePour = { S, paint, go, T };
    play(stage, (dt) => { S.want = aim(); S.px += (mx - S.px) * .06; S.py += (my - S.py) * .06; S.step(dt); paint(); });
    const top = () => { const y = scrollY - hero.offsetTop < hero.offsetHeight - 40; document.body.classList.toggle('in-zoom', y); if (y) document.getElementById('siteHeader')?.classList.remove('over-dark'); };
    addEventListener('scroll', top, { passive: true }); top();
  };

  /* the bottle beside the scent finder: returns show(product id) */
  window.deshmeFinder = function (cv, slides) {
    const S = Scene(cv, [CLEAR, ...slides.map(theme)], { plain: 1 }); S.s = T.end; play(cv, (dt) => S.step(dt));
    return (id) => { const i = slides.findIndex((s) => s.productId === id); if (i >= 0) S.want = i + 1; };
  };
})();
