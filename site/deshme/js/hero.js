/* d'eshme home hero. Five bottles stand on a marble stand; every few seconds the next one is chosen.
   Choosing a bottle sprays a mist, the scene wipes into its colours and its notes fly out and settle. */
(function () {
  var hx = document.getElementById('hx'); if (!hx) return;
  var IMG = '/deshme/img/hero/';
  var PIECE = { apple: 'n-apple-half', leaf: 'n-leaf', cinnamon: 'n-cinnamon', anise: 'n-anise', orange: 'n-orange', orange2: 'n-orange2', lemon: 'n-lemon', lime: 'n-lime', orchid: 'n-orchid', vanilla: 'n-vanilla', sandal: 'n-sandal', spice: 'n-spice' };
  var SCALE = { apple: 1, leaf: 1.05, cinnamon: 1.5, anise: .8, orange: 1, orange2: .95, lemon: .95, lime: .9, orchid: 1.05, vanilla: 1.6, sandal: 1.6, spice: 1.5 };
  var NOTE = { 'Red apple': 'apple', 'Blood orange': 'orange', 'Cinnamon': 'cinnamon', 'Star anise': 'anise', 'Vanilla': 'vanilla', 'Lemon': 'lemon', 'Lime': 'lime', 'Green leaves': 'leaf', 'Sandalwood': 'sandal', 'Vanilla orchid': 'orchid', 'Vanilla bean': 'vanilla' };
  var P = [
    { name: ['Ruby', 'Spice'], fam: 'Warm · Spicy', img: 'b-red', price: '₹799', short: 'Crisp red apple and blood orange over cinnamon and star anise, settling into soft vanilla.',
      bg: '#3d0a0f', bg2: '#8e1b22', ink: '#fbeee6', acc: '#e8c27a', glow: 'rgba(255,80,70,.55)', cu: ['#7d1018', '#3d0508', '#b02a30'],
      pyr: [['Top', ['Red apple', 'Blood orange']], ['Heart', ['Cinnamon', 'Star anise']], ['Base', ['Vanilla']]],
      fly: ['spice', 'apple', 'orange', 'cinnamon', 'anise', 'leaf', 'orange2', 'apple', 'leaf'] },
    { name: ['Azure', 'Citrus'], fam: 'Fresh · Citrus', img: 'b-blue', price: '₹749', short: 'Sparkling lemon and lime with green leaves, resting on a smooth sandalwood base.',
      bg: '#0b1f3d', bg2: '#2a5d9c', ink: '#eef4fb', acc: '#c9d6e6', glow: 'rgba(110,170,255,.55)',
      pyr: [['Top', ['Lemon', 'Lime']], ['Heart', ['Green leaves']], ['Base', ['Sandalwood']]],
      fly: ['sandal', 'lemon', 'lime', 'leaf', 'lemon', 'lime', 'leaf', 'lemon', 'lime'] },
    { name: ['Emerald', 'Woods'], fam: 'Green · Woody', img: 'b-green', price: '₹849', short: 'Fresh lime and crushed leaves, a touch of star anise and creamy sandalwood.',
      bg: '#0c2a1c', bg2: '#1f6b45', ink: '#ecf6ee', acc: '#e1c77d', glow: 'rgba(90,220,140,.5)',
      pyr: [['Top', ['Lime', 'Green leaves']], ['Heart', ['Star anise']], ['Base', ['Sandalwood']]],
      fly: ['sandal', 'lime', 'leaf', 'lime', 'anise', 'leaf', 'lemon', 'anise', 'leaf'] },
    { name: ['Golden', 'Vanilla'], fam: 'Gourmand · Amber', img: 'b-amber', price: '₹899', short: 'Blood orange and cinnamon wrapped in vanilla orchid and warm vanilla bean.',
      bg: '#e9a43b', bg2: '#fbe3b0', ink: '#2a1a06', acc: '#7a4a08', glow: 'rgba(255,190,80,.6)', light: true,
      pyr: [['Top', ['Blood orange']], ['Heart', ['Cinnamon', 'Vanilla orchid']], ['Base', ['Vanilla bean']]],
      fly: ['vanilla', 'spice', 'orange', 'orchid', 'cinnamon', 'orange2', 'orchid', 'cinnamon', 'orange'] },
    { name: ['Velvet', 'Orchid'], fam: 'Floral · Soft', img: 'b-violet', price: '₹849', short: 'Red apple and vanilla orchid on a soft base of sandalwood and vanilla.',
      bg: '#251238', bg2: '#6a3a9c', ink: '#f3ecfb', acc: '#d8c3f2', glow: 'rgba(190,140,255,.55)',
      pyr: [['Top', ['Red apple']], ['Heart', ['Vanilla orchid']], ['Base', ['Sandalwood', 'Vanilla']]],
      fly: ['vanilla', 'sandal', 'orchid', 'apple', 'orchid', 'leaf', 'apple', 'orchid', 'leaf'] }
  ];
  var AUTO = 7000;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('hxStage'), shelf = $('hxShelf'), tags = $('hxTags'), notesEl = $('hxNotes'), ctl = $('hxCtl');
  var wipe = hx.querySelector('.hx__wipe'), spot = hx.querySelector('.hx__spot'), standTop = hx.querySelector('.hx__stand-top');
  var fx = [].slice.call(hx.querySelectorAll('.hx__fx')), nameEl = $('hxName'), cta = $('hxCta');
  var cur = -1, busy = false, paused = false, timer = null, t0 = 0, left = AUTO, notes = [];
  var ratio = {};

  /* ---------- build ---------- */
  shelf.innerHTML = P.map(function (p, i) {
    var name = p.name.join(' ');
    return '<button class="btl" type="button" data-i="' + i + '" aria-label="' + name + '" style="--glow:' + p.glow + '">' +
      '<img src="' + IMG + p.img + '.webp" alt="' + name + ' perfume bottle" draggable="false">' +
      '<span class="btl__rf" aria-hidden="true"><img src="' + IMG + p.img + '.webp" alt=""></span></button>';
  }).join('');
  tags.innerHTML = P.map(function (p, i) {
    return '<button class="tag" type="button" data-i="' + i + '"><span>' + p.name[0] + '</span><i><b></b></i></button>';
  }).join('');
  var btls = [].slice.call(shelf.children), tgs = [].slice.call(tags.children);

  function load(src) {
    return new Promise(function (res) {
      var im = new Image(); im.onload = function () { ratio[src] = im.naturalWidth / im.naturalHeight; res(); };
      im.onerror = function () { ratio[src] = 1; res(); }; im.src = src;
    });
  }
  var pre = Object.keys(PIECE).map(function (k) { return load(IMG + PIECE[k] + '.webp'); })
    .concat(P.map(function (p) { return load(IMG + p.img + '.webp'); }));

  /* ---------- theme and copy ---------- */
  function setVars(el, p) {
    el.style.setProperty('--bg', p.bg); el.style.setProperty('--bg2', p.bg2);
    el.style.setProperty('--ink', p.ink); el.style.setProperty('--acc', p.acc);
  }
  function applyInk(p) {
    // Chrome can keep stale inherited custom properties on recently animated nodes; set them directly too.
    fx.concat([nameEl, cta]).forEach(function (el) { el.style.setProperty('--ink', p.ink); el.style.setProperty('--acc', p.acc); el.style.color = p.ink; });
    cta.style.background = p.ink; cta.style.setProperty('color', p.bg, 'important');
    hx.style.setProperty('--ink', p.ink); hx.style.setProperty('--acc', p.acc); hx.style.color = p.ink;
    hx.classList.toggle('is-dark', !p.light);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = p.bg;
  }
  function applyBg(p) {
    hx.classList.add('hx--instant');
    hx.style.setProperty('--bg', p.bg); hx.style.setProperty('--bg2', p.bg2);
    void hx.offsetWidth; hx.classList.remove('hx--instant');
  }
  function chip(n) {
    var k = NOTE[n]; return '<span class="hx__chip">' + (k ? '<img src="' + IMG + PIECE[k] + '.webp" alt="" loading="lazy">' : '') + n + '</span>';
  }
  function renderCopy(i) {
    var p = P[i];
    $('hxNum').textContent = '0' + (i + 1);
    $('hxFam').textContent = p.fam;
    nameEl.innerHTML = p.name.map(function (w, k) {
      return '<span class="w' + (k ? ' w--i' : '') + '">' + w.split('').map(function (c) { return '<span class="c">' + c + '</span>'; }).join('') + '</span>';
    }).join('');
    $('hxShort').textContent = p.short;
    $('hxPyr').innerHTML = p.pyr.map(function (r) { return '<div class="hx__row"><b>' + r[0] + '</b><div class="hx__chips">' + r[1].map(chip).join('') + '</div></div>'; }).join('');
    $('hxPrice').textContent = p.price;
    cta.setAttribute('aria-label', 'Discover ' + p.name.join(' '));
  }
  function copyOut() {
    if (reduce) return Promise.resolve();
    var a = [].slice.call(nameEl.querySelectorAll('.c')).map(function (c, k) {
      return c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-105%)', opacity: 0 }], { duration: 420, delay: k * 14, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished;
    });
    fx.forEach(function (el, k) { a.push(el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 350, delay: k * 40, easing: 'ease-in', fill: 'forwards' }).finished); });
    return Promise.all(a);
  }
  function copyIn() {
    if (reduce) return;
    [].slice.call(nameEl.querySelectorAll('.c')).forEach(function (c, k) {
      c.animate([{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 60 + k * 26, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
    fx.forEach(function (el, k) {
      el.getAnimations().forEach(function (an) { an.cancel(); });
      el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 220 + k * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }

  /* ---------- geometry ---------- */
  function box(el) {
    var r = el.getBoundingClientRect(), h = hx.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  }
  function bh() { return btls[0].querySelector('img').getBoundingClientRect().height / (btls[0].classList.contains('on') ? 1.14 : 1) || 200; }
  function nozzle(i) {
    // Top of the chosen bottle, as it will be once lifted and scaled.
    var b = btls[i], img = b.querySelector('img');
    var x = b.offsetLeft + shelf.offsetLeft + stage.offsetLeft + b.offsetWidth / 2;
    var bottom = box(shelf).y + shelf.offsetHeight - 4;
    var h = img.offsetHeight * 1.14;
    return { x: x, y: bottom - h + h * .1, h: h };
  }
  var seed = 1;
  function rng(n) { return function () { n |= 0; n = n + 0x6D2B79F5 | 0; var t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function slots() {
    // A fresh, evenly spread arrangement for every perfume; the same seed gives the same layout on resize.
    var R = rng(seed), s = box(stage), H = bh(), mob = innerWidth <= 900;
    var standY = s.y + s.h - H * .46 + 12, top = standY - 14 - H;
    var flip = R() < .5;
    var gx = [s.x + s.w * (mob ? .06 : -.03), s.x + s.w * (mob ? .94 : .99)];
    if (flip) gx.reverse();
    var out = [
      { x: gx[0], y: standY + (mob ? H * .2 : 6), g: 1, side: flip ? 1 : -1 },
      { x: gx[1], y: standY + (mob ? H * .2 : 6), g: 1, side: flip ? -1 : 1 }
    ];
    var hdr = box(hx.querySelector('.hx__hdr')), buy = box(hx.querySelector('.hx__buy'));
    var x0 = s.x + s.w * (mob ? .05 : .0), x1 = s.x + s.w * (mob ? .9 : .92);
    var y0 = mob ? buy.y + buy.h + H * .25 : hdr.y + hdr.h + H * .42, y1 = top - H * .12;
    if (y1 - y0 < H * .6) y0 = y1 - H * .6;
    var pts = [], min = Math.min(H * (mob ? .5 : .46), Math.sqrt((x1 - x0) * (y1 - y0) / 7) * .95), tries = 0;
    while (pts.length < 7 && tries < 3000) {
      tries++; if (tries % 400 === 0) min *= .88;
      var p = { x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0) };
      if (pts.every(function (q) { return Math.hypot(q.x - p.x, (q.y - p.y) * 1.2) > min; })) pts.push(p);
    }
    pts.sort(function (a, b) { return a.x - b.x; });
    var ds = [.6, .75, .9, 1, 1.15, 1.35, 1.6].sort(function () { return R() - .5; });
    pts.forEach(function (p, t) { out.push({ x: p.x, y: p.y, g: 0, d: ds[t], blur: !mob && ds[t] < .7 }); });
    return out;
  }
  function sizeOf(k, g, d) {
    var H = bh(), mob = innerWidth <= 900;
    var base = g ? H * (mob ? .42 : .5) : H * (mob ? .36 : .34) * (d > 1.3 ? 1.1 : d < .75 ? .8 : 1);
    return base * SCALE[k] / (g ? 1.4 : 1);
  }
  function place(n) {
    var w = n.w, h = w / n.r, s = n.s;
    return { x: s.x - w / 2, y: s.g ? s.y - h : s.y - h / 2 };
  }

  /* ---------- mist ---------- */
  var cv = document.createElement('canvas'); cv.className = 'hx__mist'; cv.setAttribute('aria-hidden', 'true');
  notesEl.parentNode.insertBefore(cv, notesEl);
  var cx = cv.getContext('2d'), parts = [], raf = 0, dpr = 1, lighter = true;
  var sprite = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  })();
  function sizeCanvas() {
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = hx.clientWidth * dpr; cv.height = hx.clientHeight * dpr;
    cv.style.width = hx.clientWidth + 'px'; cv.style.height = hx.clientHeight + 'px';
  }
  function spray(o, light) {
    if (reduce) return;
    lighter = !light;
    var H = o.h, now = performance.now();
    for (var k = 0; k < 130; k++) {
      var fine = k >= 40, a = -Math.PI / 2 + (Math.random() - .5) * (fine ? .9 : .75), sp = H * (fine ? 1.7 : 1.3) * (.5 + Math.random() * .9);
      parts.push({ x: o.x + (Math.random() - .5) * 8, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, born: now + Math.random() * 650,
        life: (fine ? 700 : 1700) + Math.random() * 900, r: fine ? .8 + Math.random() * 1.4 : H * (.04 + Math.random() * .04), grow: fine ? 0 : H * (.4 + Math.random() * .35), fine: fine });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.globalCompositeOperation = 'source-over';
    var last = tick.last || now, dt = Math.min(.05, (now - last) / 1000); tick.last = now;
    parts = parts.filter(function (p) {
      var age = now - p.born; if (age < 0) return true; if (age > p.life) return false;
      var t = age / p.life;
      var dr = Math.pow(p.fine ? .2 : .32, dt); p.vx *= dr; p.vy *= dr; p.vy += (p.fine ? 140 : -12) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      var r = p.r + p.grow * t, al = (p.fine ? .8 : .055) * (t < .25 ? t / .25 : 1 - (t - .25) / .75);
      if (!lighter) al *= p.fine ? .9 : 1.5;
      cx.globalAlpha = Math.max(0, al);
      cx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
      return true;
    });
    if (parts.length) raf = requestAnimationFrame(tick); else { raf = 0; tick.last = 0; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ---------- notes ---------- */
  function noteEl(k, n) {
    var el = document.createElement('div');
    el.className = 'nt' + (n.s.g ? ' nt--g' : '') + (n.s.blur ? ' nt--blur' : '');
    el.innerHTML = '<div class="nt__p" style="--d:' + (n.s.d || 0) + '"><div class="nt__f" style="--t:' + (6 + Math.random() * 5).toFixed(1) + 's;--dl:-' + (Math.random() * 6).toFixed(1) + 's;--ax:' + Math.round((Math.random() - .5) * 44) + 'px;--ay:' + Math.round(12 + Math.random() * 18) + 'px;--ar:' + Math.round((Math.random() - .5) * 22) + 'deg">' +
      '<img src="' + IMG + PIECE[k] + '.webp" alt="" draggable="false" style="width:' + Math.round(n.w) + 'px"></div></div>';
    return el;
  }
  function dropOld() {
    var old = notes; notes = [];
    old.forEach(function (n, k) {
      var p = place(n), rot = (Math.random() - .5) * 120;
      var a = n.el.animate([
        { transform: 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + n.rot + 'deg)', opacity: 1 },
        { transform: 'translate(' + (p.x + (Math.random() - .5) * 80) + 'px,' + (hx.clientHeight + 60) + 'px) rotate(' + (n.rot + rot) + 'deg)', opacity: .9 }
      ], { duration: 700 + Math.random() * 300, delay: k * 25, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
      a.finished.then(function () { n.el.remove(); }, function () { n.el.remove(); });
    });
  }
  function flyNew(i, o) {
    var p = P[i]; seed = (Math.random() * 1e9) | 0; var S = slots();
    p.fly.forEach(function (k, j) {
      var s = S[j]; if (!s) return;
      var n = { k: k, s: s, idx: j, r: ratio[IMG + PIECE[k] + '.webp'] || 1, rot: s.g ? (s.side * 4) : (Math.random() - .5) * 50 };
      n.w = sizeOf(k, s.g, s.d);
      n.el = noteEl(k, n); notesEl.appendChild(n.el); notes.push(n);
      var end = place(n), w = n.w, h = w / n.r;
      var tr = function (x, y, r, sc) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + sc + ')'; };
      n.el.style.transform = tr(end.x, end.y, n.rot, 1);
      if (reduce) return;
      var sx = o.x - w / 2, sy = o.y - h / 2;
      var apx = sx + (end.x - sx) * .45 + (Math.random() - .5) * 60;
      var apy = Math.min(end.y, o.y) - o.h * (.6 + Math.random() * .5) - (s.g ? 0 : o.h * .2);
      var spin = (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 200);
      n.el.animate([
        { transform: tr(sx, sy, n.rot - spin, .15), opacity: 0, easing: 'cubic-bezier(.15,.6,.35,1)' },
        { transform: tr(apx, apy, n.rot - spin * .35, 1.05), opacity: 1, offset: .38, easing: 'cubic-bezier(.55,0,.9,.55)' },
        { transform: tr(end.x, end.y, n.rot, 1), offset: .8, easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: tr(end.x, end.y - h * (s.g ? .08 : .12), n.rot + (s.g ? 0 : 3), 1), offset: .9, easing: 'cubic-bezier(.6,0,.8,.4)' },
        { transform: tr(end.x, end.y, n.rot, 1), opacity: 1 }
      ], { duration: 1500 + j * 60, delay: 80 + j * 70, fill: 'backwards' });
    });
  }
  function relayout() {
    sizeCanvas();
    var S = slots();
    notes.forEach(function (n) {
      n.s = S[n.idx]; n.w = sizeOf(n.k, n.s.g, n.s.d);
      n.el.querySelector('img').style.width = Math.round(n.w) + 'px';
      var p = place(n); n.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + n.rot + 'deg) scale(1)';
    });
    if (cur >= 0) markSpot(cur);
  }

  /* ---------- bottles, wipe, timer ---------- */
  function markSpot(i) {
    var b = btls[i], x = b.offsetLeft + b.offsetWidth / 2 + shelf.offsetLeft;
    spot.style.setProperty('--spx', x + 'px');
    var st = standTop.parentNode; standTop.style.setProperty('--sx', ((x - st.offsetLeft) / st.offsetWidth * 100).toFixed(1) + '%');
  }
  function mark(i) {
    shelf.classList.add('has-on');
    btls.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
    tgs.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    markSpot(i);
  }
  function wipeTo(p, o) {
    if (reduce) { applyBg(p); return Promise.resolve(); }
    setVars(wipe, p); wipe.style.visibility = 'visible';
    var at = o.x + 'px ' + o.y + 'px', R = Math.hypot(hx.clientWidth, hx.clientHeight) * 1.05 + 'px';
    return wipe.animate([{ clipPath: 'circle(0px at ' + at + ')' }, { clipPath: 'circle(' + R + ' at ' + at + ')' }],
      { duration: 1150, easing: 'cubic-bezier(.65,0,.25,1)' }).finished.then(function () { applyBg(p); wipe.style.visibility = 'hidden'; });
  }
  function bar(i, from) {
    tgs.forEach(function (t, k) { var b = t.querySelector('b'); b.getAnimations().forEach(function (a) { a.cancel(); }); b.style.transform = k === i ? '' : 'scaleX(0)'; });
    var b = tgs[i].querySelector('b');
    return b.animate([{ transform: 'scaleX(' + from + ')' }, { transform: 'scaleX(1)' }], { duration: AUTO * (1 - from), easing: 'linear', fill: 'forwards' });
  }
  var barAnim = null;
  function schedule(ms) {
    clearTimeout(timer); if (paused) return;
    t0 = performance.now(); left = ms;
    barAnim = bar(cur, 1 - ms / AUTO);
    timer = setTimeout(function () { go((cur + 1) % P.length, 'auto'); }, ms);
  }
  function setPaused(v) {
    paused = v; ctl.classList.toggle('paused', v);
    ctl.setAttribute('aria-label', v ? 'Play the slideshow' : 'Pause the slideshow');
    if (v) { clearTimeout(timer); left = Math.max(300, left - (performance.now() - t0)); if (barAnim) barAnim.pause(); }
    else if (!busy) schedule(left);
  }

  function go(i, why) {
    if (busy || (i === cur && why !== 'intro')) return;
    busy = true; clearTimeout(timer);
    var p = P[i], first = cur < 0;
    var o = nozzle(i);
    mark(i);
    if (!first || why === 'intro') {
      btls[i].classList.remove('spray'); void btls[i].offsetWidth; btls[i].classList.add('spray');
      setTimeout(function () { spray(o, p.light); }, 160);
    }
    dropOld();
    var done = [];
    if (first) { applyBg(p); applyInk(p); renderCopy(i); copyIn(); }
    else {
      done.push(wipeTo(p, o));
      done.push(copyOut().then(function () { renderCopy(i); applyInk(p); copyIn(); }));
    }
    setTimeout(function () { flyNew(i, o); }, first && why !== 'intro' ? 0 : 260);
    cur = i;
    Promise.all(done).then(function () { setTimeout(function () { busy = false; schedule(AUTO); }, first ? 600 : 200); });
  }

  /* ---------- intro curtain ---------- */
  function openCurtain() {
    var c = $('hxCurtain'); if (!c) return Promise.resolve();
    if (reduce) { c.remove(); return Promise.resolve(); }
    var l = c.querySelector('.cu--l'), r = c.querySelector('.cu--r'), v = c.querySelector('.cu-v'), lg = c.querySelector('.cu-logo');
    var e = 'cubic-bezier(.7,0,.2,1)';
    lg.animate([{ opacity: .95, transform: 'translate(-50%,-50%)' }, { opacity: 0, transform: 'translate(-50%,-60%) scale(.96)' }], { duration: 500, fill: 'forwards' });
    var a = l.animate([{ transform: 'none' }, { transform: 'translateX(-100%) scaleX(.35)' }], { duration: 1500, delay: 380, easing: e, fill: 'forwards' });
    r.animate([{ transform: 'none' }, { transform: 'translateX(100%) scaleX(.35)' }], { duration: 1500, delay: 380, easing: e, fill: 'forwards' });
    v.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 1100, delay: 900, easing: e, fill: 'forwards' });
    return a.finished.then(function () { c.remove(); });
  }

  /* ---------- events ---------- */
  shelf.addEventListener('click', function (e) { var b = e.target.closest('.btl'); if (b) go(+b.dataset.i, 'click'); });
  tags.addEventListener('click', function (e) { var b = e.target.closest('.tag'); if (b) go(+b.dataset.i, 'click'); });
  ctl.addEventListener('click', function () { setPaused(!paused); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearTimeout(timer); if (barAnim) barAnim.pause(); left = Math.max(300, left - (performance.now() - t0)); }
    else if (!paused && !busy && cur >= 0) schedule(left);
  });
  if (matchMedia('(hover: hover)').matches) {
    hx.addEventListener('pointermove', function (e) {
      var r = hx.getBoundingClientRect();
      notesEl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      notesEl.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
  }
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(relayout, 120); });

  setVars(hx, P[0]); applyInk(P[0]); renderCopy(0);
  var c0 = $('hxCurtain'); if (c0) { c0.style.setProperty('--cu', P[0].cu[0]); c0.style.setProperty('--cu-d', P[0].cu[1]); c0.style.setProperty('--cu-l', P[0].cu[2]); }
  Promise.race([Promise.all(pre), new Promise(function (r) { setTimeout(r, 2500); })]).then(function () {
    return document.fonts ? document.fonts.ready : null;
  }).then(function () {
    sizeCanvas();
    openCurtain();
    setTimeout(function () { go(0, 'intro'); }, reduce ? 0 : 900);
  });
})();
