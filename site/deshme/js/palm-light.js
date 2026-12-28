/* Home page, signature bottle (.palm): the sun shines through the perfume onto an ivory wall and palm leaves move in front of it.
   The wall and the shadow are drawn once. Only the light inside the shadow and the leaves are drawn again for every picture.
   The shadow is made from the bottle photo: cap and label stop the light, the perfume lets it through and colours it gold. */
(() => {
  'use strict';
  const box = document.querySelector('.palm'); if (!box) return;
  const cv = box.querySelector('canvas'), img = box.querySelector('img'), c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { PI, sin, min, max, floor } = Math;
  const sheet = (w, h) => { const s = document.createElement('canvas'); s.width = max(1, Math.round(w)); s.height = max(1, Math.round(h)); return s; };

  const FRAG = `precision highp float;uniform vec2 r,z;uniform float t,H,k,sh;uniform vec3 b;uniform sampler2D m;
vec3 C(float x,float y,float w){return vec3(x,y,w)/255.;}
float ca(vec2 p,float s){p=mod(p,6.2831853)-250.;vec2 i=p;float c=1.;for(int n=0;n<5;n++){float q=s*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=5.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);}
vec2 SH(vec2 q){vec2 a=vec2(0.);float h=max(0.,b.y-.012-q.y);if(abs(q.x-b.x-sh*h)>b.z*.37||h>b.z*1.25||q.y>b.y+.05)return a;for(int i=0;i<16;i++){float f=float(i),g=f*2.39996;vec2 p=q+vec2(cos(g),sin(g))*sqrt((f+.5)/16.)*.04*(.05+h*1.25);float y=b.y-.012-p.y;vec2 u=vec2((p.x-b.x-sh*y)/(b.z*.4042)+.5,1.-y/b.z);a+=texture2D(m,clamp((u*vec2(116.,287.)+24.)/vec2(164.,335.),0.,1.)).rg;}return a/16.;}
void main(){vec2 q=(vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/k+z)/H,p=q-b.xy;float f=b.y-.05;vec3 up=C(253.,247.,236.),dn=C(243.,229.,202.);
vec3 c=q.y<f?mix(up,dn,q.y/f):mix(dn*vec3(.965,.945,.91),dn*vec3(.90,.855,.78),(q.y-f)/(1.-f));c*=1.-.05*smoothstep(.018,.0,abs(q.y-f));
float e=length((q-vec2(b.x-.30,b.y-b.z*.95))*vec2(.9,1.));c=mix(c,C(255.,253.,245.),exp(-e*e*4.)*.7);
vec2 s=SH(q);c*=mix(vec3(1.),vec3(.70,.63,.54),clamp(s.x-s.y,0.,1.)*.9);c=mix(c,C(243.,170.,62.),clamp(s.y*.86,0.,1.));
if(s.y>.004)c=mix(c,C(255.,232.,168.),clamp(ca(vec2((p.x+sh*p.y)*8.,p.y*6.5),t*.36+8.)*s.y*1.6,0.,.9));gl_FragColor=vec4(c,1.);}`;

  /* what the bottle does to light: red = stopped, green = goes through the perfume; soft edges */
  function mask() {
    const w = 116, h = 287, m = 24, W = w + m * 2, H = h + m * 2, s = sheet(W, H), g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(img, m, m, w, h);
    const d = g.getImageData(0, 0, W, H), n = W * H; let A = new Float32Array(n), L = new Float32Array(n);
    for (let i = 0; i < n; i++) { const [r, q, b, a] = d.data.subarray(i * 4, i * 4 + 4), M = max(r, q, b, 1), x = (i % W - m) / w, y = (floor(i / W) - m) / h; let e = min(1, max(0, ((M - min(r, q, b)) / M - .35) / .4)); e *= e * (3 - 2 * e); A[i] = a / 255; L[i] = y > .47 && y < .785 && x > .1 && x < .9 ? 0 : e * a / 255; }
    const blur = (s0, st, len) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = st === 1 ? i % W : floor(i / W); let a = 0; for (let j = -3; j <= 3; j++) if (p + j >= 0 && p + j < len) a += s0[i + j * st]; o[i] = a / 7; } return o; };
    for (let k = 0; k < 3; k++) { A = blur(blur(A, 1, W), W, H); L = blur(blur(L, 1, W), W, H); }
    for (let i = 0; i < n; i++) { d.data[i * 4] = A[i] * 255; d.data[i * 4 + 1] = L[i] * 255; d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); return s;
  }

  let chip = null;
  function start() {
    try {
      const n = document.createElement('canvas'), g = n.getContext('webgl', { alpha: false, preserveDrawingBuffer: true }); if (!g) return;
      const p = g.createProgram(), add = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
      add(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); add(g.FRAGMENT_SHADER, FRAG); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mask()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      const u = {}; for (const k of ['r', 'z', 't', 'H', 'k', 'b', 'sh']) u[k] = g.getUniformLocation(p, k); chip = { n, g, u }; n.addEventListener('webglcontextlost', () => { chip = null; });   // the last wall stays; the leaves go on
    } catch { chip = null; }
  }
  /* part x, y, w, h of the box; k = detail */
  function light(x, y, w, h, k, t) { const { n, g, u } = chip, a = Math.round(w * k), b = Math.round(h * k); if (n.width !== a || n.height !== b) { n.width = a; n.height = b; } g.viewport(0, 0, a, b); g.uniform2f(u.r, a, b); g.uniform2f(u.z, x, y); g.uniform1f(u.t, t); g.uniform1f(u.H, V.H); g.uniform1f(u.k, k); g.uniform1f(u.sh, V.sh); g.uniform3f(u.b, V.cx / V.H, V.foot / V.H, V.bh / V.H); g.drawArrays(g.TRIANGLES, 0, 3); return n; }

  let V = {}, wall = null, leaf = null, T = 0;
  function size() {
    const W = box.clientWidth, H = box.clientHeight, d = min(devicePixelRatio || 1, 2), bh = img.offsetHeight, foot = img.offsetTop + bh; if (!W || !bh) return false;
    if (V.W === W && V.H === H && V.d === d && V.bh === bh) return true;
    const slim = W < 700, q = slim ? 4 : 6;   // phones: the sun stands higher, so the whole shadow fits beside the bottle
    V = { W, H, d, bh, foot, slim, q, cx: img.offsetLeft, sh: slim ? min(.6, max(.3, (W * .985 - img.offsetLeft - bh * .17) / (bh * .87))) : .6 }; cv.width = Math.round(W * d); cv.height = Math.round(H * d); leaf = sheet(W / q, H / q); wall = null;
    if (chip) { const k = min(1, .6 * d, Math.sqrt(520000 / (W * H))), n = light(0, 0, W, H, k, 0); wall = sheet(n.width, n.height); wall.getContext('2d').drawImage(n, 0, 0); }
    /* the part of the wall where the light moves */
    const x = max(0, V.cx - bh * .26), y = foot - bh * 1.02; V.part = [x, y, min(W, V.cx + bh * (.26 + V.sh)) - x, bh * 1.0]; return true;
  }
  const spot = (x, y, r, sy, col, a, mid) => { c.save(); c.translate(x, y); c.scale(1, sy); const q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.45, `rgba(${col},${a * mid})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
  function frond(g, x, y, L, a, bend, sw, n = 26) {
    const at = (q) => [q * L, bend * L * q * q]; g.save(); g.translate(x, y); g.rotate(a + sw); g.lineWidth = L * .012; g.beginPath(); g.moveTo(0, 0); for (let i = 1; i <= n; i++) g.lineTo(...at(i / n)); g.stroke(); g.beginPath();
    const fat = L * .016 * 26 / n; for (let i = 3; i <= n; i++) for (const s of [-1, 1]) { const q = i / n, [px, py] = at(q), l = L * .34 * sin(PI * min(1, q * .86 + .14)) ** .7, b = Math.atan2(2 * bend * q, 1) + s * (1.05 - q * .55) + sw * 1.6 * sin(i), cb = Math.cos(b), sb = sin(b), P = (u, w) => [px + u * cb - w * sb, py + u * sb + w * cb]; g.moveTo(px, py); g.quadraticCurveTo(...P(l * .4, -fat), ...P(l, s * l * .1)); g.quadraticCurveTo(...P(l * .4, fat), px, py); }
    g.fill('nonzero'); g.restore();
  }
  function draw(t) {
    if (!size()) return; const { W, H, d, bh, foot, cx, slim, q } = V; c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'high'; if (wall) c.drawImage(wall, 0, 0, W, H); else c.clearRect(0, 0, W, H);
    if (chip && wall) { const [x, y, w, h] = V.part; c.drawImage(light(x, y, w, h, min(1, .6 * d), t), x, y, w, h); }
    /* leaves: drawn very small and shown large, so their edges are soft like a real shadow */
    const g = leaf.getContext('2d'), L = min(W * .95, H * .62), s = (i) => sin(t * .75 + i * 1.7) * .045 + sin(t * 1.9 + i) * .012; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, leaf.width, leaf.height); g.setTransform(1 / q, 0, 0, 1 / q, 0, 0); g.fillStyle = g.strokeStyle = 'rgb(126,92,50)';
    if (slim) { frond(g, -W * .16, H * .27, W * .74, .16, .34, s(0), 19); frond(g, -W * .14, H * .60, W * .52, -.16, .4, s(1), 17); frond(g, W * 1.12, H * .235, W * .50, PI - .04, -.34, s(2), 17); }
    else {
      frond(g, -W * .08, H * .20, L, .28, .34, s(0)); frond(g, -W * .10, H * .42, L * .9, .02, .42, s(1));
      frond(g, W * 1.08, H * .10, L * .95, PI - .42, -.36, s(2)); frond(g, W * 1.1, H * .34, L * .72, PI - .02, -.4, s(3));
      frond(g, W * .1, -H * .08, L * .9, 1.0, .1, s(4)); frond(g, W * .9, -H * .1, L * .9, PI - 1.0, -.1, s(5));
    }
    c.globalAlpha = .34; c.drawImage(leaf, 0, 0, W, H); c.globalAlpha = 1;
    spot(cx + .4 * V.sh * bh, foot + bh * .012, bh * .34, .15, '244,170,54', .8, .4); spot(cx, foot - bh * .012, bh * .36, .1, '74,48,20', .42, .38);
  }

  let on = false, last = 0, id = 0; const step = (ms) => { id = 0; if (!on || document.hidden) return; T += min(.05, (ms - last) / 1000); last = ms; draw(T); id = requestAnimationFrame(step); }, go = () => { if (on && !id && !calm) { last = performance.now(); id = requestAnimationFrame(step); } };
  if (!calm) box.classList.add('wait');
  const ok = () => { start(); draw(calm ? 5 : 0);
    if (calm) { addEventListener('resize', () => draw(5)); return; }
    addEventListener('resize', () => { if (!id) draw(T); }); document.addEventListener('visibilitychange', go);
    new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '80px 0px' }).observe(box);
  };
  if (!calm) new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { box.classList.remove('wait'); io.disconnect(); } }, { threshold: .15 }).observe(box);
  if (img.complete && img.naturalWidth) ok(); else img.addEventListener('load', ok, { once: true });
})();
