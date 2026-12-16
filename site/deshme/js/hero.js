/* d'eshme home hero. Five bottles on a table; the scene takes the colours of the chosen perfume.
   Click a bottle: its notes fly out, a velvet curtain in its colour falls and opens on the new scene.
   On its own the hero moves to the next perfume every few seconds (paused while the pointer is on the table). */
(function () {
  'use strict';

  var AUTO = 7000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = function () { return window.matchMedia('(max-width: 900px)').matches; };

  var P = [
    { slug: 'oud-royale', name: 'Oud Royale', fam: 'Woody · Oriental', price: 399, shape: 'tower', liquid: '#8a4a1c', capc: '#c9a45c',
      short: 'Smoky Assam oud and Kashmiri saffron, laid over warm amber and soft leather. Made for long evenings.',
      bg: '#1d120d', bg2: '#5e3523', ink: '#f4e7d3', acc: '#e3b064', cu: '#6c1d1a', dark: true,
      notes: [[['Saffron', 'saffron'], ['Pink pepper', 'pepper']], [['Oud', 'wood'], ['Rose', 'rose']], [['Amber', 'amber'], ['Leather', 'leather']]] },
    { slug: 'rose-attar', name: 'Rose Attar', fam: 'Floral · Gourmand', price: 399, shape: 'round', liquid: '#e0607e', capc: '#eaa3b6',
      short: 'Kannauj rose picked at dawn, with juicy lychee and a slow trail of wild honey.',
      bg: '#e4a6b2', bg2: '#fdf0f1', ink: '#3a0f1d', acc: '#a8213f', cu: '#931a3a', dark: false,
      notes: [[['Lychee', 'lychee'], ['Mandarin', 'mandarin']], [['Damask rose', 'rose'], ['Geranium', 'petal']], [['Honey', 'honey'], ['Patchouli', 'patchouli']]] },
    { slug: 'citrus-bloom', name: 'Citrus Bloom', fam: 'Citrus · Aquatic', price: 299, shape: 'pill', liquid: '#f6cd3f', capc: '#5f7d2e',
      short: 'Sun-warmed lemon and pink grapefruit, neroli blossom and a breath of sea salt.',
      bg: '#efbf3c', bg2: '#fcefb6', ink: '#2b2608', acc: '#4b6a12', cu: '#d27a12', dark: false,
      notes: [[['Lemon', 'lemon'], ['Grapefruit', 'grapefruit']], [['Neroli', 'neroli'], ['Sea salt', 'salt']], [['Cedar', 'cedar']]] },
    { slug: 'vetiver-rain', name: 'Vetiver Rain', fam: 'Green · Earthy', price: 349, shape: 'block', liquid: '#7f9e5c', capc: '#d8cfbd',
      short: 'Wet earth after the first monsoon rain. Khus roots, crushed lime and cool green sage.',
      bg: '#121e18', bg2: '#38563f', ink: '#e6ecdf', acc: '#c3d69a', cu: '#1f3b2b', dark: true,
      notes: [[['Petrichor', 'drop'], ['Lime', 'lime']], [['Vetiver', 'grass'], ['Clary sage', 'sage']], [['Oakmoss', 'moss'], ['Cedar', 'cedar']]] },
    { slug: 'mogra-mist', name: 'Mogra Mist', fam: 'White floral · Musk', price: 349, shape: 'dome', liquid: '#e2cdec', capc: '#c39fd0',
      short: 'Fresh mogra buds strung at dusk, tuberose and green leaves, wrapped in clean white musk.',
      bg: '#d7c8df', bg2: '#f9f5fa', ink: '#2b2032', acc: '#814a77', cu: '#5d3c68', dark: false,
      notes: [[['Bergamot', 'bergamot'], ['Green leaves', 'leaf']], [['Mogra', 'jasmine'], ['Tuberose', 'tuberose']], [['White musk', 'musk']]] }
  ];

  /* ---------- colour helpers ---------- */
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function shade(h, a) {
    var c = rgb(h).map(function (v) { return Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a); });
    return 'rgb(' + c.join(',') + ')';
  }
  function f1(n) { return Math.round(n * 10) / 10; }

  /* ---------- note illustrations (viewBox 0 0 100 100) ---------- */
  var I = {};
  function petals(n, rx, ry, dist, fill, stroke, off) {
    var s = '';
    for (var i = 0; i < n; i++) {
      s += '<ellipse cx="50" cy="' + (50 - dist) + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + f1(i * 360 / n + (off || 0)) + ' 50 50)" fill="' + fill + '" stroke="' + stroke + '" stroke-width=".8"/>';
    }
    return s;
  }
  function citrus(rind, pith, flesh) {
    var s = '<circle cx="50" cy="50" r="44" fill="' + rind + '"/><circle cx="50" cy="50" r="39.5" fill="' + pith + '"/>';
    for (var i = 0; i < 9; i++) {
      var a0 = (i * 40 + 3.5) * Math.PI / 180, a1 = ((i + 1) * 40 - 3.5) * Math.PI / 180, R = 35, r = 5;
      var p = function (a, d) { return f1(50 + Math.cos(a) * d) + ' ' + f1(50 + Math.sin(a) * d); };
      s += '<path d="M' + p(a0, r) + 'L' + p(a0, R) + 'A' + R + ' ' + R + ' 0 0 1 ' + p(a1, R) + 'L' + p(a1, r) + 'Z" fill="' + flesh + '"/>';
      s += '<path d="M' + p((a0 + a1) / 2, 9) + 'L' + p((a0 + a1) / 2, 30) + '" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>';
    }
    return s + '<circle cx="50" cy="50" r="4" fill="' + pith + '"/><circle cx="50" cy="50" r="44" fill="url(#nShine)"/><circle cx="50" cy="50" r="43.2" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/>';
  }
  function leafShape(fill, rot) {
    return '<g transform="rotate(' + rot + ' 50 50)"><path d="M50 6C80 26 84 64 50 94C16 64 20 26 50 6Z" fill="' + fill + '"/>' +
      '<path d="M50 14V90" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>' +
      '<path d="M50 34l-16-10M50 34l16-10M50 52l-20-12M50 52l20-12M50 70l-17-11M50 70l17-11" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/></g>';
  }
  var DROP = 'M50 6C50 6 84 48 84 64A34 34 0 0 1 16 64C16 48 50 6 50 6Z';
  function cube(x, y, s) {
    var h = s * 0.5, v = s * 1.1;
    return '<path d="M' + x + ' ' + y + 'l' + s + ' ' + (-h) + 'l' + s + ' ' + h + 'l' + (-s) + ' ' + h + 'z" fill="#fff"/>' +
      '<path d="M' + x + ' ' + y + 'l' + s + ' ' + h + 'v' + v + 'l' + (-s) + ' ' + (-h) + 'z" fill="#e1e8ef"/>' +
      '<path d="M' + (x + s) + ' ' + (y + h) + 'l' + s + ' ' + (-h) + 'v' + v + 'l' + (-s) + ' ' + h + 'z" fill="#bfcbd7"/>';
  }

  I.rose = function () {
    var s = '', i;
    for (i = 0; i < 6; i++) s += '<ellipse cx="50" cy="28" rx="19" ry="23" transform="rotate(' + (i * 60) + ' 50 50)" fill="url(#nRose)" stroke="#7a1030" stroke-opacity=".35"/>';
    for (i = 0; i < 5; i++) s += '<ellipse cx="50" cy="38" rx="13" ry="15" transform="rotate(' + (i * 72 + 30) + ' 50 50)" fill="url(#nRoseIn)" stroke="#5a0b1f" stroke-opacity=".3"/>';
    return s + '<circle cx="50" cy="50" r="10" fill="#7d1230"/><path d="M50 43c5 0 8 4 6 8s-9 3-9-1 4-5 7-3" fill="none" stroke="#4a0716" stroke-width="2" stroke-linecap="round"/>';
  };
  I.petal = function () {
    return '<g transform="rotate(-24 50 50)"><path d="M50 10C76 28 80 64 50 90C20 64 24 28 50 10Z" fill="url(#nRose)"/>' +
      '<path d="M50 22V82" stroke="#7a1030" stroke-width="1.2" opacity=".4"/><path d="M50 40l-10-8M50 52l12-9M50 64l-11-8" stroke="#7a1030" stroke-width="1" opacity=".3" fill="none"/></g>';
  };
  I.jasmine = function () { return petals(5, 13, 21, 19, 'url(#nWhite)', '#d6cdb8') + '<circle cx="50" cy="50" r="7" fill="#e9e290"/><circle cx="50" cy="50" r="3.2" fill="#a6b246"/>'; };
  I.tuberose = function () { return petals(6, 8, 23, 21, 'url(#nWhite)', '#e2c9cf') + petals(6, 6, 13, 10, '#fbf3f4', '#e8cfd5', 30) + '<circle cx="50" cy="50" r="5" fill="#f0d0b8"/>'; };
  I.neroli = function () {
    var s = petals(5, 12, 20, 19, 'url(#nWhite)', '#d6cdb8', 18) + '<circle cx="50" cy="50" r="8" fill="#f4b04a"/>';
    for (var i = 0; i < 7; i++) {
      var a = i * 51.4 * Math.PI / 180, x = f1(50 + Math.cos(a) * 14), y = f1(50 + Math.sin(a) * 14);
      s += '<line x1="50" y1="50" x2="' + x + '" y2="' + y + '" stroke="#d99a3a" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="#b8661a"/>';
    }
    return s;
  };
  I.lemon = function () { return citrus('#f0c214', '#fff6cf', '#f8db48'); };
  I.lime = function () { return citrus('#4c8a1c', '#ebf5c9', '#a8cf44'); };
  I.mandarin = function () { return citrus('#ef7a10', '#ffe6c4', '#ff9a2a'); };
  I.grapefruit = function () { return citrus('#f29e55', '#fff0e2', '#f2675b'); };
  I.bergamot = function () { return citrus('#b5c437', '#f4f6d4', '#dee47a'); };
  I.leaf = function () { return leafShape('url(#nLeaf)', 28); };
  I.patchouli = function () { return leafShape('url(#nLeafD)', -20); };
  I.sage = function () {
    return '<g fill="url(#nSage)"><path d="M50 8C64 30 64 70 50 92C36 70 36 30 50 8Z" transform="rotate(-28 50 70)"/><path d="M50 8C64 30 64 70 50 92C36 70 36 30 50 8Z" transform="rotate(22 50 70) scale(.92) translate(4 6)"/></g>' +
      '<g stroke="#fff" stroke-opacity=".4" stroke-width="1.2"><path d="M50 16V86" transform="rotate(-28 50 70)"/><path d="M50 20V84" transform="rotate(22 50 70)"/></g>';
  };
  I.grass = function () {
    return '<g fill="url(#nGrass)"><path d="M48 96C44 70 30 40 12 18C34 36 50 62 54 96Z"/><path d="M52 96C52 64 56 34 66 4C64 36 60 66 58 96Z"/>' +
      '<path d="M56 96C62 70 74 50 92 34C78 54 66 74 62 96Z"/><path d="M44 96C40 76 34 62 20 50C36 60 46 76 50 96Z"/><path d="M50 96C48 74 44 52 36 30C46 50 54 74 55 96Z"/></g>';
  };
  I.moss = function () {
    var s = '', c = [[30, 62, 14], [48, 52, 17], [68, 58, 15], [40, 74, 13], [60, 75, 14], [52, 37, 11], [77, 44, 9], [23, 47, 9]];
    c.forEach(function (k) { s += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="url(#nMoss)"/>'; });
    for (var i = 0; i < 30; i++) {
      var x = 50 + Math.sin(i * 12.9898) * 30, y = 58 + Math.cos(i * 78.233) * 22;
      s += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="1.6" fill="#d8ec9c" opacity=".55"/>';
    }
    return s;
  };
  I.saffron = function () {
    return '<g fill="none" stroke="url(#nSaff)" stroke-linecap="round"><path d="M22 84C34 60 46 40 72 14" stroke-width="5"/><path d="M30 90C50 70 62 54 88 42" stroke-width="4.5"/><path d="M12 70C26 52 38 32 48 10" stroke-width="4"/></g>' +
      '<g fill="#b8101a"><ellipse cx="72" cy="14" rx="5.5" ry="3.5" transform="rotate(-40 72 14)"/><ellipse cx="88" cy="42" rx="5" ry="3.2" transform="rotate(-25 88 42)"/><ellipse cx="48" cy="10" rx="4.5" ry="3" transform="rotate(-60 48 10)"/></g>';
  };
  I.pepper = function () {
    var s = '', c = [[34, 40, 13], [60, 34, 12], [50, 60, 14], [74, 58, 11], [30, 68, 10]];
    c.forEach(function (k) {
      s += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="url(#nPep)"/><circle cx="' + f1(k[0] - k[2] * .35) + '" cy="' + f1(k[1] - k[2] * .35) + '" r="' + f1(k[2] * .28) + '" fill="#fff" opacity=".6"/>';
    });
    return s;
  };
  function wood(g) {
    return '<path d="M14 40L64 16L90 36L84 74L34 88L10 64Z" fill="url(#' + g + ')"/><path d="M14 40L64 16L90 36L40 58Z" fill="#fff" opacity=".16"/>' +
      '<path d="M40 58L34 88" stroke="#000" stroke-opacity=".22"/><g fill="none" stroke="#000" stroke-width="1.2" stroke-opacity=".28"><path d="M18 60C40 54 60 60 86 48"/><path d="M20 70C42 64 62 70 84 60"/><path d="M28 80C44 76 60 80 78 70"/><path d="M26 42C40 36 54 32 70 26"/></g>';
  }
  I.wood = function () { return wood('nWood'); };
  I.cedar = function () { return wood('nCedar'); };
  I.amber = function () {
    return '<path d="M50 8L84 30L80 72L46 92L16 66L18 26Z" fill="url(#nAmber)"/><g stroke="#fff" stroke-opacity=".35" fill="none" stroke-width="1.2"><path d="M50 8L46 50L84 30M46 50L46 92M46 50L16 66M46 50L18 26M46 50L80 72"/></g>' +
      '<ellipse cx="34" cy="32" rx="9" ry="4" fill="#fff" opacity=".55" transform="rotate(-35 34 32)"/>';
  };
  I.honey = function () { return '<path d="' + DROP + '" fill="url(#nHoney)"/><ellipse cx="37" cy="58" rx="6" ry="12" fill="#fff" opacity=".5" transform="rotate(20 37 58)"/>'; };
  I.drop = function () { return '<path d="' + DROP + '" fill="url(#nWater)" stroke="#8fc6ef" stroke-width="1.2"/><ellipse cx="37" cy="60" rx="6" ry="12" fill="#fff" opacity=".8" transform="rotate(20 37 60)"/>'; };
  I.leather = function () {
    return '<g transform="rotate(-12 50 50)"><rect x="14" y="22" width="72" height="56" rx="10" fill="url(#nLeather)"/><rect x="14" y="22" width="72" height="56" rx="10" fill="url(#nShine)" opacity=".5"/>' +
      '<rect x="20.5" y="28.5" width="59" height="43" rx="6" fill="none" stroke="#e6c08f" stroke-width="1.4" stroke-dasharray="4 3"/></g>';
  };
  I.lychee = function () {
    var s = '<circle cx="50" cy="55" r="36" fill="url(#nLych)"/>';
    for (var row = 0; row < 10; row++) {
      for (var col = 0; col < 10; col++) {
        var x = 18 + col * 7 + (row % 2 ? 3.5 : 0), y = 24 + row * 7, dx = x - 50, dy = y - 55;
        if (dx * dx + dy * dy < 31 * 31) s += '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#5e0a16" opacity=".35"/>';
      }
    }
    return s + '<circle cx="50" cy="55" r="36" fill="url(#nShine)"/><path d="M50 19c2-6 8-10 15-10" stroke="#5b3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  };
  I.salt = function () { return cube(16, 54, 16) + cube(44, 36, 18) + cube(52, 72, 12); };
  I.musk = function () { return '<g fill="url(#nCloud)"><circle cx="32" cy="58" r="18"/><circle cx="54" cy="46" r="24"/><circle cx="74" cy="60" r="16"/><rect x="24" y="58" width="58" height="18" rx="9"/></g>'; };

  function noteSvg(type, size) { return '<svg viewBox="0 0 100 100"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '>' + I[type]() + '</svg>'; }

  /* ---------- bottles (viewBox 0 0 120 230, base at y 222) ---------- */
  var SH = {
    tower: { b: [24, 70, 72, 152, 5], nk: [48, 52, 24, 22], cap: 'box' },
    round: { b: [12, 98, 96, 124, 46], nk: [47, 62, 26, 40], cap: 'gem' },
    pill: { b: [28, 74, 64, 148, 18], nk: [49, 56, 22, 22], cap: 'cyl' },
    block: { b: [14, 98, 92, 124, 16], nk: [45, 74, 30, 28], cap: 'stone' },
    dome: { b: [20, 92, 80, 130, 0], nk: [49, 58, 22, 38], cap: 'sphere', arch: true }
  };
  function shapeEl(s, ins, attrs) {
    var b = s.b, x = b[0] + ins, y = b[1] + ins, w = b[2] - ins * 2, h = b[3] - ins * 2;
    if (s.arch) { var r = w / 2; return '<path d="M' + x + ' ' + (y + h) + 'V' + (y + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + w + ' 0V' + (y + h) + 'z" ' + attrs + '/>'; }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.max(b[4] - ins, 2) + '" ' + attrs + '/>';
  }
  function cap(p, s, id) {
    switch (s.cap) {
      case 'box': return '<rect x="30" y="4" width="60" height="50" rx="3" fill="url(#dGold)"/><rect x="30" y="4" width="60" height="7" rx="3" fill="#fff" opacity=".3"/><rect x="30" y="48" width="60" height="6" fill="#000" opacity=".22"/><rect x="35" y="9" width="3" height="40" fill="#fff" opacity=".35"/>';
      case 'gem': return '<rect x="44" y="57" width="32" height="8" fill="url(#dGold)"/><path d="M36 58H84L92 30L60 2L28 30Z" fill="url(#' + id + 'r)"/><path d="M60 2L50 58M60 2L70 58M28 30H92M44 30L50 58M76 30L70 58" stroke="#fff" stroke-opacity=".45" fill="none" stroke-width="1"/>';
      case 'cyl': return '<rect x="34" y="8" width="52" height="50" rx="7" fill="url(#' + id + 'c)"/><ellipse cx="60" cy="11" rx="23" ry="2.6" fill="#fff" opacity=".22"/><g stroke="#000" stroke-opacity=".12"><path d="M42 12V54M50 12V55M70 12V55M78 12V54"/></g>';
      case 'stone': return '<rect x="30" y="20" width="60" height="56" rx="5" fill="url(#' + id + 'c)"/><g fill="none" stroke="#000" stroke-opacity=".12"><path d="M34 34C50 30 70 38 86 32M34 52C52 48 66 56 86 50M38 64C54 62 66 66 84 62"/></g><rect x="30" y="70" width="60" height="6" fill="#000" opacity=".2"/>';
      default: return '<rect x="46" y="54" width="28" height="8" fill="url(#dGold)"/><circle cx="60" cy="31" r="25" fill="url(#' + id + 'r)"/><ellipse cx="51" cy="21" rx="8" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 51 21)"/>';
    }
  }
  function bottle(p, id) {
    var s = SH[p.shape], b = s.b, lq = p.liquid, fy = b[1] + b[3] * 0.24;
    var lw = Math.min(b[2] * 0.7, 64), lx = 60 - lw / 2, ly = b[1] + b[3] * 0.47, nm = p.name.toUpperCase();
    var fs = Math.min(4.6, (lw - 8) / (nm.length * 0.86));
    var d = '<defs><clipPath id="' + id + 'i">' + shapeEl(s, 5, '') + '</clipPath><clipPath id="' + id + 'o">' + shapeEl(s, 0, '') + '</clipPath>' +
      '<linearGradient id="' + id + 'l" x1="0" x2="1"><stop offset="0" stop-color="' + shade(lq, -.45) + '"/><stop offset=".3" stop-color="' + shade(lq, .2) + '"/><stop offset=".62" stop-color="' + lq + '"/><stop offset="1" stop-color="' + shade(lq, -.5) + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'c" x1="0" x2="1"><stop offset="0" stop-color="' + shade(p.capc, -.4) + '"/><stop offset=".35" stop-color="' + shade(p.capc, .3) + '"/><stop offset=".6" stop-color="' + p.capc + '"/><stop offset="1" stop-color="' + shade(p.capc, -.5) + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'r" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="' + shade(p.capc, .65) + '"/><stop offset=".55" stop-color="' + p.capc + '"/><stop offset="1" stop-color="' + shade(p.capc, -.45) + '"/></radialGradient></defs>';
    var nk = s.nk;
    var o = '<rect x="' + nk[0] + '" y="' + nk[1] + '" width="' + nk[2] + '" height="' + nk[3] + '" fill="url(#dGold)"/>' +
      shapeEl(s, 0, 'fill="' + lq + '" fill-opacity=".14"') +
      '<g clip-path="url(#' + id + 'i)"><rect x="0" y="' + f1(fy) + '" width="120" height="230" fill="url(#' + id + 'l)"/><ellipse cx="60" cy="' + f1(fy) + '" rx="' + (b[2] / 2) + '" ry="2.6" fill="' + shade(lq, .5) + '" opacity=".75"/></g>' +
      '<g clip-path="url(#' + id + 'o)"><rect x="0" y="' + (b[1] + b[3] - 11) + '" width="120" height="12" fill="#fff" opacity=".22"/>' +
      '<rect x="' + (b[0] + 7) + '" y="' + (b[1] + 12) + '" width="5" height="' + (b[3] - 34) + '" rx="2.5" fill="#fff" opacity=".5"/>' +
      '<rect x="' + (b[0] + b[2] - 11) + '" y="' + (b[1] + 18) + '" width="2" height="' + (b[3] - 50) + '" rx="1" fill="#fff" opacity=".35"/>' +
      '<rect class="gl" x="-40" y="' + b[1] + '" width="22" height="' + b[3] + '" fill="url(#dGlint)"/></g>' +
      shapeEl(s, 0, 'fill="url(#dGlass)" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"') +
      '<rect x="' + f1(lx) + '" y="' + f1(ly) + '" width="' + f1(lw) + '" height="36" rx="1.5" fill="#f7f2e8"/>' +
      '<rect x="' + f1(lx + 2) + '" y="' + f1(ly + 2) + '" width="' + f1(lw - 4) + '" height="32" fill="none" stroke="' + p.acc + '" stroke-width=".6"/>' +
      '<text x="60" y="' + f1(ly + 17) + '" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="700" font-size="11" fill="#ff3131">d\'eshme</text>' +
      '<text x="60" y="' + f1(ly + 27) + '" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="600" font-size="' + f1(fs) + '" letter-spacing="' + f1(fs * .22) + '" fill="#2a2a2a">' + nm + '</text>' +
      cap(p, s, id);
    return '<svg viewBox="0 0 120 230" aria-hidden="true" focusable="false">' + d + o + '</svg>';
  }

  /* ---------- elements ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var hero = $('hx'), shelf = $('hxShelf'), tagsBox = $('hxTags'), stage = $('hxStage'), layer = $('hxNotes'), curt = $('hxCurtain');
  var nameEl = $('hxName'), ctl = $('hxCtl'), spot = hero.querySelector('.hx__spot'), top = hero.querySelector('.hx__top');
  var cuL = curt.querySelector('.cu--l'), cuR = curt.querySelector('.cu--r'), cuV = curt.querySelector('.cu-v'), cuLogo = curt.querySelector('.cu-logo');
  var meta = document.querySelector('meta[name=theme-color]');

  shelf.innerHTML = P.map(function (p, i) {
    return '<button class="btl" type="button" data-i="' + i + '" aria-label="' + p.name + '" aria-pressed="false"><span class="btl__sh"></span>' + bottle(p, 'b' + i) +
      '<span class="btl__rf">' + bottle(p, 'r' + i) + '</span></button>';
  }).join('');
  tagsBox.innerHTML = P.map(function (p, i) { return '<button class="tag" type="button" data-i="' + i + '" tabindex="-1"><span>' + p.name + '</span><i><b></b></i></button>'; }).join('');
  var bottles = shelf.querySelectorAll('.btl'), tags = tagsBox.querySelectorAll('.tag');

  /* ---------- theme and copy ---------- */
  function applyInk(i) {
    var p = P[i];
    hero.style.setProperty('--ink', p.ink); hero.style.setProperty('--acc', p.acc);
    hero.classList.toggle('is-dark', p.dark);
    // also set on the animated blocks: Chrome can keep an old inherited value on elements it has just animated
    hero.querySelectorAll('.hx__fx, .hx__cta').forEach(function (e) { e.style.setProperty('--ink', p.ink); e.style.setProperty('--acc', p.acc); });
  }
  function applyTheme(i, instant) {
    var p = P[i];
    if (instant) hero.classList.add('hx--instant');
    hero.style.setProperty('--bg', p.bg); hero.style.setProperty('--bg2', p.bg2);
    if (instant) applyInk(i);
    if (meta) meta.setAttribute('content', p.bg);
    if (instant) { void hero.offsetWidth; requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.remove('hx--instant'); }); }); }
  }
  function curtainColour(p) {
    curt.style.setProperty('--cu', p.cu); curt.style.setProperty('--cu-d', shade(p.cu, -.45)); curt.style.setProperty('--cu-l', shade(p.cu, .22));
  }
  function renderCopy(i) {
    var p = P[i];
    $('hxNum').textContent = ('0' + (i + 1)).slice(-2);
    $('hxFam').textContent = p.fam;
    $('hxShort').textContent = p.short;
    $('hxPrice').textContent = '₹' + p.price;
    var cta = $('hxCta'); cta.href = '/products/' + p.slug; cta.firstChild.textContent = 'Discover ' + p.name;
    nameEl.innerHTML = p.name.split(' ').map(function (w, k) {
      return '<span class="w' + (k ? ' w--i' : '') + '">' + w.split('').map(function (c) { return '<span class="c">' + c + '</span>'; }).join('') + '</span>';
    }).join('');
    $('hxPyr').innerHTML = ['Top', 'Heart', 'Base'].map(function (lbl, k) {
      return '<div class="hx__row"><b>' + lbl + '</b><div class="hx__chips">' + p.notes[k].map(function (n) {
        return '<span class="hx__chip">' + noteSvg(n[1]) + n[0] + '</span>';
      }).join('') + '</div></div>';
    }).join('');
  }
  var EASE = 'cubic-bezier(.2,.8,.2,1)';
  function copyIn(delay) {
    if (reduce) return;
    nameEl.querySelectorAll('.c').forEach(function (c, k) {
      c.animate([{ transform: 'translateY(112%) rotate(7deg)' }, { transform: 'none' }], { duration: 1100, delay: delay + k * 34, easing: EASE, fill: 'backwards' });
    });
    hero.querySelectorAll('.hx__fx').forEach(function (e, k) {
      e.getAnimations().forEach(function (a) { a.cancel(); });
      e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: delay + 160 + k * 90, easing: EASE, fill: 'backwards' });
    });
  }
  function copyOut() {
    if (reduce) return Promise.resolve();
    var list = [];
    nameEl.querySelectorAll('.c').forEach(function (c, k) {
      list.push(c.animate([{ transform: 'none' }, { transform: 'translateY(-112%)' }], { duration: 460, delay: k * 14, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished);
    });
    hero.querySelectorAll('.hx__fx').forEach(function (e) {
      list.push(e.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished);
    });
    return Promise.all(list);
  }

  /* ---------- bottle on / spotlight ---------- */
  function placeSpot(i) {
    var b = bottles[i].getBoundingClientRect(), s = stage.getBoundingClientRect(), t = top.getBoundingClientRect();
    var cx = b.left + b.width / 2;
    spot.style.setProperty('--spx', (cx - s.left) + 'px');
    top.style.setProperty('--sx', ((cx - t.left) / t.width * 100).toFixed(1) + '%');
  }
  function markBottle(i) {
    shelf.classList.add('has-on');
    bottles.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    tags.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    placeSpot(i);
  }

  /* ---------- notes ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  /* spread the notes over free parts of the scene: a jittered grid, so they never pile up */
  function cells(x0, x1, y0, y1, cols, rows, W, H) {
    var out = [], cw = (x1 - x0) / cols, ch = (y1 - y0) / rows;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) out.push([W * (x0 + cw * (c + rnd(.15, .85))), H * (y0 + ch * (r + rnd(.15, .85)))]);
    return out;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function spots(W, H, m) {
    if (m) {
      var hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect(), cr = hero.querySelector('.hx__copy').getBoundingClientRect();
      var y0 = (cr.bottom - hr.top) / H + .03, y1 = (sr.top - hr.top + sr.height * .32) / H;
      return shuffle(cells(.05, .95, y0, Math.max(y1, y0 + .1), 4, 2, W, H));
    }
    return shuffle(cells(.47, .97, .1, .44, 4, 3, W, H)).concat(shuffle(cells(.2, .44, .11, .17, 2, 1, W, H)).slice(0, 1), shuffle(cells(.05, .4, .9, .97, 3, 1, W, H)).slice(0, 2));
  }
  function burst(i) {
    var p = P[i], m = mobile(), icons = [];
    p.notes.forEach(function (g) { g.forEach(function (n) { icons.push(n[1]); }); });
    var hr = hero.getBoundingClientRect(), br = bottles[i].getBoundingClientRect();
    var ox = br.left - hr.left + br.width / 2, oy = br.top - hr.top + br.height * 0.12, W = hr.width, H = hr.height;
    var pts = spots(W, H, m), n = pts.length;
    for (var k = 0; k < n; k++) {
      var d = rnd(.22, 1), size = Math.round(m ? 26 + d * 32 : 34 + d * 60), tg = pts[k];
      var el = document.createElement('div');
      el.className = 'nt' + (d < 0.36 ? ' nt--blur' : '');
      el.style.setProperty('--d', d.toFixed(2));
      el.innerHTML = '<div class="nt__p"><div class="nt__f" style="--t:' + rnd(5, 9).toFixed(1) + 's;--dl:-' + rnd(0, 6).toFixed(1) + 's">' + noteSvg(icons[k % icons.length], size) + '</div></div>';
      layer.appendChild(el);
      var cx = (ox + tg[0]) / 2 + (Math.random() - .5) * W * .22, cy = Math.min(oy, tg[1]) - H * rnd(.1, .26), rot = rnd(-140, 140);
      var frames = [];
      for (var s = 0; s <= 8; s++) {
        var t = s / 8, u = 1 - t;
        var x = u * u * ox + 2 * u * t * cx + t * t * tg[0], y = u * u * oy + 2 * u * t * cy + t * t * tg[1];
        frames.push({ transform: 'translate(' + f1(x) + 'px,' + f1(y) + 'px) translate(-50%,-50%) scale(' + (0.08 + 0.92 * Math.min(1, t * 1.6)).toFixed(2) + ') rotate(' + f1(rot * t) + 'deg)', opacity: t === 0 ? 0 : 1 });
      }
      el.animate(frames, { duration: reduce ? 0 : rnd(1500, 2400), delay: reduce ? 0 : k * 55, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'both' });
    }
  }
  function dropNotes() {
    layer.querySelectorAll('.nt').forEach(function (el) {
      if (el.dataset.out) return;
      el.dataset.out = '1';
      var pe = el.firstChild;
      pe.animate([{ opacity: 1, transform: 'translateY(0) rotate(0deg)' }, { opacity: 0, transform: 'translateY(' + rnd(90, 200).toFixed(0) + 'px) rotate(' + rnd(-60, 60).toFixed(0) + 'deg)' }],
        { duration: reduce ? 0 : rnd(650, 1100), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.then(function () { el.remove(); });
    });
  }

  /* ---------- curtain ---------- */
  function anim(e, k, o) { o.fill = 'forwards'; return e.animate(k, o).finished; }
  function clearCurtain() { [cuL, cuR, cuV, cuLogo].forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function closeCurtain() {
    clearCurtain(); curt.classList.remove('closed'); curt.classList.add('run');
    var e = 'cubic-bezier(.7,0,.25,1)', drop = [{ transform: 'translateY(-102%)' }, { transform: 'translateY(0)' }];
    return Promise.all([
      anim(cuL, drop, { duration: 760, easing: e }), anim(cuR, drop, { duration: 760, easing: e, delay: 50 }),
      anim(cuV, [{ transform: 'translateY(-105%)' }, { transform: 'translateY(0)' }], { duration: 640, easing: e, delay: 140 })
    ]);
  }
  function openCurtain(withLogo) {
    var e = 'cubic-bezier(.62,0,.18,1)';
    var side = [{ transform: 'translateY(0) scaleX(1)', opacity: 1 }, { transform: 'translateY(0) scaleX(.12)', opacity: 1, offset: .78 }, { transform: 'translateY(-6%) scaleX(.1)', opacity: 0 }];
    var list = [anim(cuL, side, { duration: 1500, easing: e }), anim(cuR, side, { duration: 1500, easing: e }),
      anim(cuV, [{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], { duration: 900, delay: 520, easing: 'cubic-bezier(.7,0,.25,1)' })];
    if (withLogo) list.push(anim(cuLogo, [{ opacity: .95, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.92)' }], { duration: 450, easing: 'ease-in' }));
    return Promise.all(list).then(function () { clearCurtain(); curt.classList.remove('run', 'closed'); });
  }

  /* ---------- switching ---------- */
  var cur = -1, busy = true, paused = false, hover = false, bar = null;
  function sync() {
    if (!bar) return;
    if (paused || hover || busy || document.hidden) { if (bar.playState === 'running') bar.pause(); }
    else if (bar.playState === 'paused') bar.play();
  }
  function startTimer() {
    if (bar) bar.cancel();
    var b = tags[cur].querySelector('b');
    bar = b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: AUTO, fill: 'forwards' });
    bar.onfinish = function () { go((cur + 1) % P.length, 'auto'); };
    sync();
  }
  function go(i, mode) {
    if (busy || i === cur) return;
    cur = i;
    if (bar) { bar.cancel(); bar = null; }
    markBottle(i);
    dropNotes();
    if (mode === 'click' && !reduce) {
      busy = true;
      curtainColour(P[i]);
      burst(i);
      closeCurtain()
        .then(function () { applyTheme(i, true); renderCopy(i); copyIn(620); return wait(240); })
        .then(function () { return openCurtain(false); })
        .then(function () { busy = false; startTimer(); });
    } else {
      busy = true;
      applyTheme(i, false);
      burst(i);
      copyOut().then(function () { applyInk(i); renderCopy(i); copyIn(0); busy = false; startTimer(); });
    }
  }

  shelf.addEventListener('click', function (e) { var b = e.target.closest('.btl'); if (b) go(+b.dataset.i, 'click'); });
  tagsBox.addEventListener('click', function (e) { var b = e.target.closest('.tag'); if (b) go(+b.dataset.i, 'click'); });
  shelf.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var k = [].indexOf.call(bottles, document.activeElement); if (k < 0) return;
    bottles[(k + (e.key === 'ArrowRight' ? 1 : P.length - 1)) % P.length].focus(); e.preventDefault();
  });
  stage.addEventListener('mouseenter', function () { hover = true; sync(); });
  stage.addEventListener('mouseleave', function () { hover = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  ctl.addEventListener('click', function () {
    paused = !paused; ctl.classList.toggle('paused', paused);
    ctl.setAttribute('aria-label', paused ? 'Play the slideshow' : 'Pause the slideshow'); sync();
  });
  var raf = 0;
  hero.addEventListener('pointermove', function (e) {
    if (raf || e.pointerType !== 'mouse') return;
    raf = requestAnimationFrame(function () {
      raf = 0; var r = hero.getBoundingClientRect();
      layer.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
      layer.style.setProperty('--my', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
    });
  });
  window.addEventListener('resize', function () { if (cur >= 0) placeSpot(cur); });

  /* ---------- opening: curtain with the logo opens on the first perfume ---------- */
  cur = 0;
  curtainColour(P[0]); applyTheme(0, true); renderCopy(0); markBottle(0);
  function start() {
    if (reduce) { clearCurtain(); curt.classList.remove('run', 'closed'); burst(0); busy = false; startTimer(); return; }
    copyIn(900);
    setTimeout(function () { burst(0); }, 650);
    openCurtain(true).then(function () { busy = false; startTimer(); });
  }
  var started = false;
  function once() { if (!started) { started = true; setTimeout(start, 350); } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(once);
  setTimeout(once, 1500);
})();
