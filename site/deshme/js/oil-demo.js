/* Views 35 to 39: perfume oil and alcohol become perfume. No drawn props: only the bottle photo and liquid.
   Two small WebGL programs do the liquid: LIQ (streams and floating drops, ray marched) and INK (how oil spreads inside the bottle). */
window.SPOT_FROM = 34;
window.SPOT_RECIPES = ({ TAU, cl, ss, rg, mix, out, bounce, IMG, made, word, ground, pin, LOW, TOP, glass, ripple, mouth, plain, once }) => {
  const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  function program(frag) {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!g) return null;
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, VERT)); g.attachShader(p, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    const at = {}; return (w, h, u) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h); for (const k in u) { at[k] = at[k] || g.getUniformLocation(p, k); const x = [].concat(u[k]); g['uniform' + x.length + 'fv'](at[k], x); } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); return cv; };
  }

  /* Units: bottle height = 1, origin at the mouth, y up. str: radius, twist radius, top, bottom. ball: x, y, radius */
  const LIQ = () => once('liq', () => program(`precision highp float;varying vec2 v;uniform vec2 box,mid;uniform vec4 strA,strB;uniform vec3 ballA,ballB;uniform float t,melt,gold;
    float strand(vec3 p,vec4 s,float side){if(s.x<=0.)return 9.;float y=p.y,k=y*17.-t*5.+side*3.1416,open=smoothstep(.0,.16,y);vec2 c=s.y*open*vec2(cos(k),sin(k));float r=s.x*(1.+.07*sin(y*24.+t*11.)+.03*sin(y*39.+t*17.))*mix(1.,mix(.55,1.,smoothstep(-.04,.1,y)),side);
      r*=1.-.45*smoothstep(.3,-.05,y);float e=max(y-s.z,s.w-y);float d=length(p.xz-c)-r;return (length(vec2(d+r,max(e,0.)))-r)*.6;}
    float ball(vec3 p,vec3 b,float q){if(b.z<=0.)return 9.;vec3 o=p-vec3(b.xy,0.);float w=sin(o.x*13./(b.z*9.+.2)+t*2.1+q)*sin(o.y*11./(b.z*9.+.2)-t*1.7)*sin(o.z*9.+t*1.3+q);return length(o)-b.z*(1.+.09*w);}
    float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
    vec2 parts(vec3 p){return vec2(sm(strand(p,strA,0.),ball(p,ballA,0.),.05),sm(strand(p,strB,1.),ball(p,ballB,2.),.05));}
    float map(vec3 p){vec2 d=parts(p);return sm(d.x,d.y,.012+melt*.09);}
    vec3 room(vec3 d){vec3 c=mix(vec3(.62,.5,.34),vec3(1.,.97,.9),smoothstep(-.7,.8,d.y));c+=vec3(1.5)*smoothstep(.09,.0,abs(d.x+.62)-.13)*smoothstep(-.75,-.35,d.y);c+=vec3(.9)*smoothstep(.06,.0,abs(d.x-.75)-.05);c*=1.-.55*smoothstep(.55,.95,abs(d.x));return c;}
    void main(){vec2 q=mid+v*box;vec3 p=vec3(q,.4);float d=1.;bool hit=false;for(int i=0;i<72;i++){d=map(p);if(d<.0012){hit=true;break;}p.z-=d;if(p.z<-.4)break;}
      if(!hit){gl_FragColor=vec4(0.);return;}
      vec2 e=vec2(.0016,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
      vec2 w=parts(p);float oil=smoothstep(-.02-melt*.05,.02+melt*.05,w.y-w.x+melt*.075*sin(q.x*26.+2.4*sin(q.y*21.+t*1.6)+t));oil=mix(oil,1.,gold);float f=pow(1.-max(n.z,0.),3.);vec3 r=reflect(vec3(0.,0.,-1.),n);vec3 sp=room(r);
      float glow=clamp(.42+.5*dot(n.xy,normalize(vec2(.55,-.83)))+.25*n.z,0.,1.);
      vec3 am=mix(vec3(.45,.19,.01),vec3(.93,.55,.06),smoothstep(0.,.55,glow));am=mix(am,vec3(1.,.83,.38),smoothstep(.55,1.,glow));am=mix(am,sp,.1+.5*f);am+=pow(max(dot(r,normalize(vec3(-.5,.62,.6))),0.),60.)*1.1;
      vec3 cl=mix(vec3(.8,.88,.88),vec3(1.),smoothstep(.2,.9,glow));cl=mix(cl,sp*.95,.25+.4*f);cl=mix(cl,vec3(.36,.45,.46),smoothstep(.45,.95,1.-n.z)*.45);float hi=pow(max(dot(r,normalize(vec3(-.5,.62,.6))),0.),50.);cl+=hi;
      float ac=clamp(.34+.6*(1.-n.z)+hi,0.,1.);float a=mix(ac,.985,oil)*smoothstep(.0,.38,n.z);gl_FragColor=vec4(clamp(mix(cl,am,oil),0.,1.)*a,a);}`));

  /* Oil density inside the bottle, as alpha. x, y are pixels of the bottle photo / 100 */
  const INK = () => once('ink', () => program(`precision highp float;varying vec2 v;uniform float t,bloom,line,stir,mixd,level;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
    void main(){vec2 p=vec2((v.x*.5+.5)*3.48,mix(7.45,2.62,v.y*.5+.5));float d=0.;
      if(bloom>0.){float g=bloom;vec2 q=p-vec2(1.74,0.);vec2 w=vec2(fb(p*1.1+vec2(0.,-t*.28)),fb(p*1.1+vec2(5.2,1.3-t*.2)))-.47;vec2 w2=vec2(fb(p*2.6+w*3.+t*.12),fb(p*2.6+w*3.+7.-t*.1))-.47;q+=w*(.5+2.2*g)+w2*(.25+.7*g);
        float head=mix(2.7,7.1,1.-pow(1.-min(g*1.5,1.),2.2));float up=head-q.y;float wide=.1+1.5*g*g+.34*exp(-pow((up-.15)/.5,2.))*(.5+1.6*g)+max(q.y-6.2,0.)*g*2.;
        float col=exp(-pow(q.x/wide,2.))*smoothstep(-.25,.2,up);float fil=.45+.9*smoothstep(.25,.75,fb(p*3.4+w*5.+w2*2.));d=max(d,clamp(col*fil*1.25,0.,1.));}
      if(line>0.){vec2 c=vec2(1.74,(level+7.42)*.5);vec2 q=p-c;float r=length(q*vec2(1.,.8));float a=stir*3.4*exp(-r*.5);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q+=c;vec2 w=vec2(fb(q*1.3+t*.25),fb(q*1.3+9.-t*.2))-.47;vec2 w2=vec2(fb(q*2.4+w*3.),fb(q*2.4+w*3.+4.))-.47;q+=(w*3.6+w2*2.2)*stir;q.y+=(fb(q*3.4+t*.3)-.47)*stir*1.3;float soft=.03+stir*.35;d=max(d,smoothstep(-soft,soft,q.y-line+sin(p.x*3.+t*3.)*.025*(1.+stir*4.)));}
      d=mix(d,1.,mixd);gl_FragColor=vec4(d);}`));
  const deep = () => IMG.oil || (IMG.oil = made(348, 861, (g) => { g.drawImage(plain('golden-open'), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(176,92,0,.34)'; g.fillRect(0, 262, 348, 483); }));
  const water = () => IMG.water || (IMG.water = made(348, 861, (g) => { g.drawImage(plain('empty'), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(206,232,234,.42)'; g.fillRect(0, 262, 348, 483); }));
  const clearGlass = () => IMG.air || (IMG.air = made(348, 861, (g) => { g.drawImage(plain('empty'), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(243,234,212,.62)'; g.fillRect(0, 262, 348, 483); g.clearRect(0, 745, 348, 120); g.clearRect(0, 0, 348, 262); }));
  const pad = made(348, 483, () => 0), pg = pad.getContext('2d');

  /* the bottle: lv = height of the liquid, k = settings of INK, lab = label opacity, cap = cap height */
  function flask(v, t, o) {
    glass(v, { ...o, plain: 1, lv: LOW, pre: (g) => {
      g.drawImage(clearGlass(), 0, 0);
      const lv = o.lv ?? LOW, s = o.surf || (() => 0); if (lv < LOW - 1) {
        g.beginPath(); g.moveTo(-2, 800); for (let x = -2; x <= 352; x += 8) g.lineTo(x, Math.max(262, lv + s(x))); g.lineTo(352, 800); g.closePath(); g.save(); g.clip(); g.drawImage(water(), 0, 0);
        const k = { bloom: 0, line: 0, stir: 0, mixd: 0, ...o.k }, ink = INK();
        if (ink && k.mixd < 1) { const m = ink(174, 242, { t, bloom: k.bloom, line: k.line / 100, stir: k.stir, mixd: k.mixd, level: lv / 100 }); [[deep(), 1 - k.mixd], [plain('golden-open'), k.mixd]].forEach(([img, a]) => { if (a <= 0) return; pg.globalCompositeOperation = 'source-over'; pg.globalAlpha = 1; pg.clearRect(0, 0, 348, 483); pg.imageSmoothingQuality = 'high'; pg.drawImage(m, 0, 0, 348, 483); pg.globalCompositeOperation = 'source-in'; pg.drawImage(img, 0, 262, 348, 483, 0, 0, 348, 483); g.globalAlpha = img === deep() ? 1 : Math.sqrt(a); g.drawImage(pad, 0, 262); }); }
        else if (k.mixd > 0) g.drawImage(plain('golden-open'), 0, 0);
        g.restore();
        g.globalAlpha = .55; g.strokeStyle = '#fff8e2'; g.lineWidth = 2.5; if (lv > 300) { g.beginPath(); for (let x = 8; x <= 340; x += 8) g.lineTo(x, lv + s(x)); g.stroke(); } g.globalAlpha = 1;
      }
      if (o.lab > 0) { g.globalAlpha = o.lab; g.drawImage(IMG['golden-open'], 38, 411, 272, 255, 38, 411, 272, 255); g.globalAlpha = 1; }
      if (o.lab > .99 && o.sheen > 0 && o.sheen < 1) { const x = mix(-150, 500, o.sheen), q = g.createLinearGradient(x - 70, 0, x + 70, 40); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.rect(14, 330, 320, 400); g.fill(); }
    } });
  }
  /* streams and drops, drawn over a box around the mouth; lo = how far down inside the bottle */
  function liquid(v, t, u) {
    const f = LIQ(); if (!f) return; const { c, W, cx, bh } = v, my = mouth(v), hi = my / bh + .02, lo = -.6, d = Math.min(2, v.d), w = Math.min(W, bh * 1.1), hh = (hi - lo) * bh;
    const im = f(Math.round(w * d), Math.round(hh * d), { t, box: [w / 2 / bh, (hi - lo) / 2], mid: [0, (hi + lo) / 2], strA: [0, 0, 0, 0], strB: [0, 0, 0, 0], ballA: [0, 0, 0], ballB: [0, 0, 0], melt: 0, gold: 0, ...u }); c.drawImage(im, cx - w / 2, my - hi * bh, w, hh);
  }
  /* a stream that starts at t0 and stops at t1, falling to the liquid surface */
  const fall = (v, t, t0, t1, r, tw, lv) => { if (t < t0 || t > t1 + .5) return [0, 0, 0, 0]; const top = mouth(v) / v.bh + .1, end = -(lv - 244) / 861 - .004, a = rg(t, t0, t0 + .42), b = rg(t, t1, t1 + .45); return [r * Math.min(1, (1 - b) * 5), tw, mix(top, end, b * b), mix(top, end, a * a)]; };
  const surfOf = (t, a) => ripple(t, a);
  const words = (v, t, list) => { let s = list[0]; for (const q of list) if (t >= q[0]) s = q; pin(v, s[1], s[2]); let near = 1; list.forEach((q, i) => { if (i) near = Math.min(near, Math.abs(t - q[0]) / .28); }); const el = v.el.querySelector('.a').style; el.opacity = Math.min(1, near); el.top = 'auto'; el.bottom = '4%'; };
  const veil = (v, t, L) => { const a = Math.max(1 - rg(t, 0, .35), rg(t, L - .5, L)); if (a > 0) { v.c.globalAlpha = a; v.c.fillStyle = '#ECE1C9'; v.c.fillRect(0, 0, v.W, v.H); v.c.globalAlpha = 1; } };
  const close = (t, a) => ({ lab: ss(rg(t, a, a + .8)), cap: mix(-520, 0, bounce(rg(t, a + .7, a + 1.55))), sheen: rg(t, a + 1.7, a + 2.6) });

  return [
    ['Oil bloom', 'One heavy drop of perfume oil falls into clear alcohol and opens like smoke.', 10.5, (v, t) => {
      const f = ss(rg(t, .75, 2.5)), lv = mix(LOW, TOP, f), hang = out(rg(t, 2.7, 3.5)), a = rg(t, 3.75, 4.12), hit = t - 4.1, g = rg(t, 4.1, 7.6), top = v.bh ? mouth(v) / v.bh : .6;
      word(v); ground(v); flask(v, t, { lv, surf: surfOf(t, 9 * Math.sin(Math.PI * rg(t, .7, 2.9)) + (hit > 0 ? 9 * Math.exp(-hit * 2.2) : 0)), k: { bloom: g > 0 ? 1 - (1 - g) ** 1.8 + .001 : 0, mixd: ss(rg(t, 6.1, 7.7)) }, ...close(t, 7.5) });
      liquid(v, t, { strB: fall(v, t, .35, 2.25, .021, .004, lv), ballA: hang > 0 && hit < .02 ? [0, mix(mix(top + .08, .2, hang), -.05, a * a), .062 * hang * (1 - .35 * a)] : [0, 0, 0] });
      words(v, t, [[0, 'FIRST', 'PERFUME ALCOHOL'], [2.75, 'THEN', 'PERFUME OIL'], [7.4, '[01] SIGNATURE', 'GOLDEN VANILLA']]); veil(v, t, 10.5);
    }],
    ['Twin pour', 'Golden oil and clear alcohol twist around each other on the way into the bottle.', 9, (v, t) => {
      const f = ss(rg(t, .8, 4)), lv = mix(LOW, TOP, f); word(v); ground(v);
      flask(v, t, { lv, surf: surfOf(t, 11 * Math.sin(Math.PI * rg(t, .7, 4.6))), k: { line: f > 0 ? mix(lv, LOW, .5) : 0, stir: .55 + .5 * rg(t, 1, 5), mixd: ss(rg(t, 3.7, 5.6)) }, ...close(t, 5.5) });
      liquid(v, t, { strA: fall(v, t, .35, 3.7, .021, .032, lv), strB: fall(v, t, .35, 3.7, .024, .032, lv), melt: .15 });
      words(v, t, [[0, 'TOGETHER', 'PERFUME OIL + ALCOHOL'], [5.4, '[01] SIGNATURE', 'GOLDEN VANILLA']]); veil(v, t, 9);
    }],
    ['Two drops', 'A drop of oil and a drop of alcohol float, meet and pour in as one.', 9.5, (v, t) => {
      const come = out(rg(t, .1, 1.5)), meet = ss(rg(t, 1.9, 3.2)), f = ss(rg(t, 3.4, 5.4)), k = Math.cbrt(Math.max(0, 1 - f)), lv = mix(LOW, TOP, f), y = mix(.27, .13, f), X = Math.min(.3, v.W / v.bh * .3), gap = mix(X, .0, meet), sp = t * 1.2; word(v); ground(v);
      flask(v, t, { lv, surf: surfOf(t, 10 * Math.sin(Math.PI * rg(t, 3.3, 6))), k: { line: f > 0 ? mix(lv, LOW, .45) : 0, stir: .5 + .6 * rg(t, 3.4, 6), mixd: ss(rg(t, 4.9, 6.6)) }, ...close(t, 6.2) });
      const off = 1.6 * (1 - come), jet = f > 0 && f < .985 ? [.02 * Math.min(1, f * 12), 0, y, mix(y, -(lv - 244) / 861, rg(f, 0, .05))] : [0, 0, 0, 0];
      liquid(v, t, { ballA: k > .12 ? [-gap - off - .035 * meet * k * Math.cos(sp), y + .02 * Math.sin(t * 2) + .035 * meet * k * Math.sin(sp), .088 * k] : [0, 0, 0], ballB: k > .12 ? [gap + off + .035 * meet * k * Math.cos(sp), y + .02 * Math.sin(t * 2 + 2) * (1 - meet) - .035 * meet * k * Math.sin(sp), .108 * k] : [0, 0, 0], strA: jet, melt: ss(rg(t, 2.3, 3.3)), gold: ss(rg(t, 3.3, 5)) });
      words(v, t, [[0, 'TWO THINGS ONLY', 'PERFUME OIL + ALCOHOL'], [6.1, '[01] SIGNATURE', 'GOLDEN VANILLA']]); veil(v, t, 9.5);
    }],
    ['Layer and turn', 'Oil lies under clear alcohol like honey, then the bottle rocks and both turn to gold.', 11, (v, t) => {
      const o = ss(rg(t, .8, 2.4)), al = ss(rg(t, 3, 4.7)), OIL = LOW - 100, lv = al > 0 ? mix(OIL, TOP, al) : mix(LOW, OIL, o), a = t - 5.1, sw = a > 0 ? Math.sin(a * 2.6) * Math.exp(-a * .55) * ss(rg(a, 0, .3)) : 0, r = .24 * sw; word(v); ground(v);
      flask(v, t, { lv, r, x: v.cx + Math.sin(r) * v.bh * .47, y: v.cy + v.bh * .47 * (1 - Math.cos(r)) - Math.abs(Math.sin(r)) * v.bh * .05, surf: (x) => Math.tan(-r) * (x - 174) + surfOf(t, 6 * Math.sin(Math.PI * o) + 7 * Math.sin(Math.PI * al))(x), k: { line: mix(lv, OIL, al > 0 ? 1 : 0) - (al > 0 ? 0 : 5), stir: ss(rg(t, 5.2, 8)) * 1.1, mixd: ss(rg(t, 6.6, 8.3)) }, ...close(t, 8) });
      liquid(v, t, { strA: fall(v, t, .35, 2.1, .019, .005, al > 0 ? OIL : lv), strB: fall(v, t, 2.6, 4.45, .025, .004, lv) });
      words(v, t, [[0, 'FIRST', '22% PERFUME OIL'], [2.6, 'THEN', 'PERFUME ALCOHOL'], [5, 'SLOWLY', 'THEY BECOME ONE'], [8, '[01] SIGNATURE', 'GOLDEN VANILLA']]); veil(v, t, 11);
    }],
    ['Close-up', 'The camera starts close on the pouring oil and pulls back to the finished bottle.', 11, (v, t) => {
      const { c, cx, cy, bh, W, H } = v, z = mix(2.5, 1, ss(rg(t, 5.2, 7.8))) - .25 * ss(rg(t, 0, 4)) * (1 - ss(rg(t, 5.2, 7.8))), fy = mix(cy + bh * .2, cy, ss(rg(t, 5.2, 7.8))), o = ss(rg(t, .9, 2.8)), al = ss(rg(t, 3.2, 5)), OIL = LOW - 100, lv = al > 0 ? mix(OIL, TOP, al) : mix(LOW, OIL, o);
      c.save(); c.translate(cx, H / 2); c.scale(z, z); c.translate(-cx, -fy); word(v); ground(v);
      flask(v, t, { lv, surf: surfOf(t, 5 * Math.sin(Math.PI * o) + 9 * Math.sin(Math.PI * rg(t, 3.1, 5.6))), k: { line: al > 0 ? OIL : lv - 5, stir: ss(rg(t, 3.5, 7)) * 1.15, mixd: ss(rg(t, 5.8, 7.6)) }, ...close(t, 7.7) });
      const dd = v.d; v.d = Math.max(2, v.d); liquid(v, t, { strA: fall(v, t, .4, 2.6, .024, .006, al > 0 ? OIL : lv), strB: fall(v, t, 2.9, 4.75, .028, .005, lv) }); v.d = dd; c.restore();
      words(v, t, [[0, 'FIRST', '22% PERFUME OIL'], [2.9, 'THEN', 'PERFUME ALCOHOL'], [5.6, 'SLOWLY', 'THEY BECOME ONE'], [7.8, '[01] SIGNATURE', 'GOLDEN VANILLA']]); veil(v, t, 11);
    }],
  ];
};
