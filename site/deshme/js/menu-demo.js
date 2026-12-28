/* Demo page: twenty animated looks (158 to 177) for the side menu. Each look is a name, some extra pieces (art) and its own css.
   Closed is the plain state and #menu.open the other one, so a look plays backwards by itself when the menu closes. */
{
  const $ = (s) => document.getElementById(s), menu = $('menu'), stage = $('stage');
  const LINKS = ['Home', 'Collection', 'Full collection', 'My Profile', 'Our Story', 'Contact', 'Track Order'];
  const OF = ['golden', 'ruby', 'azure', 'emerald', 'golden', 'violet', 'azure'];                 // the bottle that goes with each link
  const NOTE = ['apple0', 'lemon1', 'blood0', 'flower0', 'cinnamon0', 'lime0', 'pod0'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = (k, c = '') => `<img class="b ${c}" data-k="${k}" src="img/bottles/${k}.webp" alt="">`, N = (k, s = '') => `<img class="n" src="img/notes/${k}.webp" alt="" style="${s}">`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* a palm branch: leaves along a bent stem */
  const palm = (() => {
    let d = '';
    for (let i = 0; i < 17; i++) { const t = i / 16, x = 20 + 300 * t, y = 210 - 150 * t + 70 * t * t, l = 125 * Math.sin(.5 + t * 2.3); for (const s of [-1, 1]) { const a = -.35 + s * (1.15 - t * .55), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, nx = -Math.sin(a) * 7, ny = Math.cos(a) * 7; d += `M${x} ${y}Q${(x + ex) / 2 + nx} ${(y + ey) / 2 + ny} ${ex} ${ey}Q${(x + ex) / 2 - nx} ${(y + ey) / 2 - ny} ${x} ${y}`; } }
    return (c) => `<svg class="${c}" viewBox="0 -60 460 400"><path d="${d}" fill="#7a5327"/></svg>`;
  })();
  const bow = '<svg class="bow" viewBox="0 0 200 130"><defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E9CB8E"/><stop offset=".5" stop-color="#B98238"/><stop offset="1" stop-color="#E4C182"/></linearGradient></defs><g fill="url(#gd)" stroke="#9C6A28" stroke-width="1"><path d="M96 48L62 126 80 118 92 128 106 54zM104 48L138 126 120 118 108 128 94 54z"/><path d="M98 44C70 4 20-4 10 22 4 50 60 66 98 48zM102 44C130 4 180-4 190 22 196 50 140 66 102 48z"/><path d="M96 45C72 26 44 18 32 26M104 45C128 26 156 18 168 26" fill="none"/><rect x="88" y="32" width="24" height="28" rx="8"/></g></svg>';
  const wave = '<svg viewBox="0 0 800 40" preserveAspectRatio="none"><path d="M0 22C70 0 130 0 200 22S330 44 400 22 530 0 600 22 730 44 800 22V41H0z"/></svg>';

  const LOOKS = [
    ['Bottle beside the links', `<div class="sh"></div>${['golden', 'ruby', 'azure', 'emerald', 'violet'].map((k) => B(k)).join('')}`, `
.bg{background:radial-gradient(80% 60% at 85% 60%,#FFF9EC,#EBD9BB)}
.b{height:62cqh;right:-54px;bottom:9cqh;transform:translateY(120%);opacity:0;transition:transform .6s var(--io),opacity .35s}
.open .b{transform:none;transition:transform 1.1s .3s var(--e),opacity .4s}.b.on{opacity:1}
.sh{right:-60px;bottom:6.5cqh;width:270px;height:44px;border-radius:50%;background:radial-gradient(closest-side,#6b451c77,#6b451c00);opacity:0;transition:opacity .6s}.open .sh{opacity:1;transition-delay:.8s}`],

    ['Silk curtains close', '<div class="l"></div><div class="r"></div><div class="s"></div>', `
.bg{background:none}.art div{top:0;bottom:0}.l,.r{width:50.2%;background:repeating-linear-gradient(90deg,#F9F0DF 0,#FFFBF2 14px,#EFE0C6 30px,#E3CFAC 38px,#F9F0DF 46px);transition:transform .8s var(--io)}
.l{left:0;transform:translateX(-101%)}.r{right:0;transform:translateX(101%) scaleX(-1)}.open .l{transform:none;transition-duration:1.1s}.open .r{transform:scaleX(-1);transition-duration:1.1s}
.pan:after{content:"";position:absolute;inset:0;background:radial-gradient(75% 55% at 50% 48%,#FFFAF0f2 45%,#FFFAF000);opacity:0;transition:opacity .3s}.open .pan:after{opacity:1;transition:opacity .7s .8s}
.s{left:50%;width:2px;margin-left:-1px;background:linear-gradient(#B9813700,#B98137,#B9813700);transform:scaleY(0);transition:transform .4s}.open .s{transform:none;transition:transform .9s .75s var(--io)}
nav{align-items:center;--d:.95s}`],

    ['Perfume fills the screen', `<div class="q"><div class="w1">${wave}</div><div class="w2">${wave}</div><div class="f"></div>${many(16, (i) => `<u style="left:${rnd(i) * 96}%;width:${5 + rnd(i, 3) * 11}px;animation-duration:${4 + rnd(i, 5) * 5}s;animation-delay:-${rnd(i, 7) * 8}s"></u>`)}</div>`, `
.bg{background:linear-gradient(#FFFDF8,#FAF0DD)}.q{inset:92px 0 0;transform:translateY(112%);transition:transform .8s var(--io)}.open .q{transform:none;transition:transform 1.9s .35s cubic-bezier(.3,.5,.2,1)}
.q>*{position:absolute}.f{inset:0;background:linear-gradient(#F7DFA6,#EDC272 55%,#DDA148)}
.w1,.w2{left:0;width:200%;height:26px;bottom:calc(100% - 1px);animation:wv 5s linear infinite}.w1{animation-duration:8s;animation-direction:reverse;opacity:.5}.w1 svg,.w2 svg{width:100%;height:100%;display:block;fill:#F7DFA6}
@keyframes wv{to{transform:translateX(-50%)}}u{bottom:0;aspect-ratio:1;border-radius:50%;border:1px solid #fff9;background:#ffffff40;animation:up linear infinite}@keyframes up{0%{transform:translateY(20px);opacity:0}15%{opacity:1}85%{opacity:.8}to{transform:translateY(-80cqh);opacity:0}}
nav{inset:110px 28px 82px;--d:.9s}.foot,.foot b{color:#3d2508}nav a.on{color:#9A1018}`],

    ['Sprayed onto the page', `<div class="bx">${B('pump')}${B('golden-open')}</div><div class="m">${many(18, (i) => `<u style="--x:${-96 + rnd(i) * 104}cqw;--y:${-72 + rnd(i, 4) * 78}cqh;--t:${rnd(i, 2) * .5}s;--s:${.7 + rnd(i, 6) * .7}"></u>`)}</div>`, `
.bg{transform:none;opacity:0;transition:opacity .6s;background:linear-gradient(#FFFDF8,#F5EAD6)}.open .bg{opacity:1;transition:opacity .9s .75s}
.bx{height:44cqh;aspect-ratio:348/861;right:2cqw;bottom:-7cqh;transform:translateY(110%);transition:transform .6s .1s var(--io);z-index:2}.open .bx{transform:none;transition:transform .55s var(--e)}.b{position:absolute;inset:0;height:100%}.b[data-k=pump]{height:auto;width:29%;left:35.5%;top:15.2%;filter:drop-shadow(0 0 1px #6b431a99)}.open .b[data-k=pump]{animation:prs .5s .55s}
@keyframes prs{45%{transform:translateY(7px)}}
.m{right:calc(2cqw + 8.9cqh);bottom:29cqh;width:0;height:0}u{position:absolute;width:86cqw;aspect-ratio:1;margin:-43cqw;border-radius:50%;background:radial-gradient(closest-side,#FFF6E4,#FBE9C8aa 45%,#FBE9C800);transform:scale(.03);opacity:0;transition:transform .5s,opacity .4s}
.open u{transform:translate(var(--x),var(--y)) scale(var(--s));opacity:.85;transition:transform 1.5s calc(.75s + var(--t)) cubic-bezier(.1,.7,.3,1),opacity .3s calc(.75s + var(--t))}
nav{--d:1.15s;right:0;bottom:120px}nav a{filter:blur(14px);transform:scale(1.12);transform-origin:0 50%;transition:opacity .3s,filter .3s}.open nav a{filter:blur(0);transition:opacity .9s calc(var(--d) + var(--i)*.09s),transform 1.1s calc(var(--d) + var(--i)*.09s),filter 1.1s calc(var(--d) + var(--i)*.09s)}.foot{right:46cqw}`],

    ['Gold rings from the button', '<div class="a"></div><div class="b2"></div><div class="c"></div>', `
.bg{background:none}.art div{inset:0;clip-path:circle(0 at 32px 32px);transition:clip-path .7s var(--io)}.open .art div{clip-path:circle(150cqh at 32px 32px);transition:clip-path 1.25s var(--io)}
.a{background:linear-gradient(135deg,#E8C88B,#B98138)}.open .art .b2{transition-delay:.14s}.open .art .c{transition-delay:.28s}.b2{background:#F2DFBD}.c{background:radial-gradient(circle at 32px 32px,#0000 40cqw,#D9B77A66 calc(40cqw + 1px),#0000 calc(40cqw + 2px),#0000 78cqw,#D9B77A55 calc(78cqw + 1px),#0000 calc(78cqw + 2px),#0000 122cqw,#D9B77A44 calc(122cqw + 1px),#0000 calc(122cqw + 2px)),linear-gradient(#FFFDF8,#F5EBD9)}
nav{--d:.6s}nav a{transform:translate(-40px,-26px)}`],

    ['Palm shadow on an ivory wall', palm('p1') + palm('p2') + palm('p3'), `
.bg{background:linear-gradient(115deg,#EADCC2,#FFFBF1 45%,#F1E3CA)}svg{filter:blur(5px);opacity:0;transition:opacity .4s}.open svg{opacity:.27;transition:opacity 1.6s .45s}
.p1{width:125cqw;right:-50cqw;top:-6cqh;transform:rotate(150deg);animation:sw 7s ease-in-out infinite}.p2{width:120cqw;right:-62cqw;bottom:-4cqh;transform:rotate(205deg);animation:sw2 9s ease-in-out infinite}.p3{width:90cqw;left:-40cqw;bottom:-12cqh;transform:rotate(-40deg);animation:sw3 8s ease-in-out infinite;filter:blur(9px)}
@keyframes sw{50%{transform:rotate(156deg) translate(8px,6px)}}@keyframes sw2{50%{transform:rotate(199deg) translate(-6px,8px)}}@keyframes sw3{50%{transform:rotate(-34deg)}}nav{--d:.6s}`],

    ['The bottle label is the menu', `${B('golden')}<div class="lb"></div>`, `
.bg{background:linear-gradient(#FFF9EC,#E6CFA6)}.art{--w:min(106cqw,64cqh)}
.b{width:var(--w);left:50%;top:50%;margin:calc(var(--w)*-1.6) 0 0 calc(var(--w)*-.5);transform-origin:50% 64%;transform:scale(.3);opacity:0;transition:transform .8s var(--io),opacity .4s}.open .b{transform:none;opacity:1;transition:transform 1.4s .35s var(--io),opacity .4s .3s}
.lb{left:50%;top:50%;width:calc(var(--w)*.84);height:min(66cqh,470px);transform:translate(-50%,-50%) scaleY(.2);background:linear-gradient(100deg,#F3EEE2,#FFFDF7 40%,#EFE8D8);box-shadow:0 1px 3px #6b3c1a66,0 18px 40px #6b3c1a33;opacity:0;transition:.4s var(--io)}.open .lb{opacity:1;transform:translate(-50%,-50%);transition:transform .8s 1.35s var(--e),opacity .3s 1.3s}
.top{left:0;right:0;top:0;height:78px;padding:0 10px 18px 24px;background:linear-gradient(#FFF9ECee 55%,#FFF9EC00)}nav{--d:1.6s;inset:0 50%;width:0;align-items:center;gap:clamp(0px,.6cqh,8px)}nav a{font-size:clamp(21px,3.5cqh,27px)}.foot{display:none}`],

    ['Links on gold shelves', '', `
.bg{background:linear-gradient(#FFFCF5,#F4E6CC)}nav{inset:62px 0 76px;gap:0}nav a{flex:1;padding:0 24px;opacity:1;transform:none}nav a span{opacity:0;transition:opacity .2s}.open nav a span{opacity:1;transition:opacity .6s calc(.75s + var(--i)*.09s)}
nav a:after{content:"";position:absolute;left:0;right:0;bottom:0;height:6px;background:linear-gradient(#F3DDAE,#C28F45 40%,#94622A);box-shadow:0 7px 12px #6b3c1a40;transform:scaleX(0);transform-origin:0;transition:transform .35s var(--io)}.open nav a:after{transform:none;transition:transform .8s calc(.4s + var(--i)*.09s) var(--io)}
nav a i{display:block;position:absolute;right:26px;bottom:5px;height:82%;aspect-ratio:1;background:var(--note) 50% 100%/contain no-repeat;transform:translateX(60cqw) rotate(500deg);transition:transform .4s}.open nav a i{transform:none;transition:transform 1.2s calc(.7s + var(--i)*.09s) cubic-bezier(.2,.8,.3,1.05)}`],

    ['A stack of cards', '', `
.bg{background:linear-gradient(#FBF4E6,#EAD9BA)}nav{inset:66px 12px 0;display:block}nav a{position:absolute;left:0;right:0;top:calc(var(--i)*14%);height:34%;align-items:flex-start;padding:max(10px,1.5cqh) 22px;border-radius:24px 24px 0 0;background:linear-gradient(var(--c),#fff8 160%),#FFFDF8;box-shadow:0 -8px 22px #6b3c1a26,inset 0 1px #fff;transform:translateY(110cqh) rotate(5deg);opacity:1;transition:transform .5s calc((6 - var(--i))*.03s) var(--io)}
.open nav a{transform:none;transition:transform .95s calc(.3s + var(--i)*.085s) cubic-bezier(.2,.9,.25,1.04)}.open nav a.on,.open nav a:hover{transform:translateY(-10px);transition:transform .35s}
nav a i{display:block;position:absolute;right:16px;top:6px;width:clamp(40px,8.4cqh,62px);aspect-ratio:1;background:var(--note) center/contain no-repeat}.foot{display:none}`],

    ['Photo tiles turn over', '', `
.bg{background:#F7EEDD}nav{inset:62px 16px 78px;display:grid;grid-template:1.45fr 1.45fr 1fr 1fr/1fr 1fr;gap:10px;perspective:900px}nav a{border-radius:16px;overflow:hidden;align-items:flex-end;padding:12px 14px;font-size:21px;background:linear-gradient(#FFFDF8,#EBDABB);box-shadow:0 5px 14px #6b3c1a22;transform:rotateY(-95deg);transition:transform .35s,opacity .2s}
.open nav a{transition:transform .9s calc(.4s + var(--i)*.09s) var(--e),opacity .1s calc(.4s + var(--i)*.09s)}nav a span{position:relative}nav a i{position:absolute;background:center/contain no-repeat}
nav a:nth-child(2) i{display:block;inset:5% 0 28%;background-image:url(img/bottles/ruby.webp),url(img/bottles/golden.webp),url(img/bottles/violet.webp);background-position:14% 100%,50% 100%,86% 100%;background-size:auto 78%,auto 100%,auto 78%}
nav a:nth-child(3) i{display:block;inset:5% 0 28%;background-image:url(img/bottles/azure.webp),url(img/bottles/emerald.webp);background-position:27% 100%,73% 100%;background-size:auto 96%}
nav a:nth-child(5){order:-1;color:#fff}nav a:nth-child(5) i{display:block;inset:0;background:linear-gradient(#0000 40%,#2b1608c4),url(img/about.webp) 62% 50%/cover}nav a:nth-child(5).on{color:#fff}
nav a:nth-child(1){order:-2;}nav a:nth-child(1) i{display:block;inset:5% 0 28%;background-image:url(img/bottles/clear.webp)}
nav a:nth-child(6) i,nav a:nth-child(4) i,nav a:nth-child(7) i{display:block;right:6px;top:6px;width:42%;height:56%;background-image:var(--note)}nav a:nth-child(4){grid-column:1/-1}nav{grid-template:1.5fr 1.5fr .8fr 1fr/1fr 1fr}`],

    ['Fruits and flowers fall in', [['blood0', 0, -1, 34], ['apple0', 24, 0, 30], ['lemon1', 48, -1, 31], ['blood1', 70, -1, 35], ['lime0', 14, 11, 24], ['cinnamon0', 36, 12, 28], ['flower0', 60, 12, 29], ['anise0', 82, 14, 20], ['pod0', -5, 16, 26]].map(([k, x, y, w], i) => N(k, `left:${x}%;bottom:${y}cqh;width:min(${w}cqw,${w * .56}cqh);--t:${(.45 + i * .1).toFixed(2)}s;--r:${(i % 2 ? 1 : -1) * (120 + i * 30)}deg`)).join(''), `
.bg{background:linear-gradient(#FFFDF8,#F3E4C9)}.n{transform:translateY(-120cqh) rotate(var(--r));transition:transform .5s;filter:drop-shadow(0 6px 6px #6b3c1a40)}.open .n{transform:none;transition:transform 1.15s var(--t) cubic-bezier(.35,1.25,.5,1)}
nav{bottom:28cqh;--d:.8s;gap:0}nav a{min-height:0;flex:0 1 52px;font-size:clamp(21px,3.7cqh,29px)}.foot{display:none}`],

    ['Turning wheel', `<div class="ring"></div>${B('golden')}`, `
.bg{background:radial-gradient(70% 45% at 0 50%,#FFF3D6,#F6EBD7)}.ring{left:0;top:0;border:1px solid #C9A15E;border-radius:50%;opacity:0;transition:opacity .4s}.open .ring{opacity:1;transition-delay:.7s}
.foot{display:none}.b{height:min(33cqh,74cqw);left:min(5cqw,24px);top:34.5cqh;transform:translateX(-160%);transition:transform .5s var(--io)}.open .b{transform:none;transition:transform 1s .4s var(--e)}
nav{inset:0;display:block;touch-action:none;cursor:grab}nav a{position:absolute;left:0;top:0;height:48px;margin-top:-24px;transform-origin:0 50%;transform:translate(var(--x),var(--y)) rotate(var(--a)) scale(var(--z));opacity:0;font-size:clamp(25px,4.4cqh,32px)}
.open nav a{transform:translate(var(--x),var(--y)) rotate(var(--a)) scale(var(--z));opacity:var(--o);transition:opacity .4s .5s,color .25s}nav.live a{transition:color .25s!important}`],

    ['An old book opens', '<div class="cv"><img src="img/logo.png" alt=""><small>Perfumes from Jodhpur</small></div>', `
.pan{perspective:1500px}.bg{background:linear-gradient(90deg,#CDB68D,#F4E9D3 5%,#FFFCF4 16%,#FBF3E3)}.bg:after{content:"";position:absolute;inset:12px 12px 12px 20px;border:1px solid #C9A15E;outline:1px solid #C9A15E77;outline-offset:-6px}
.art{z-index:4}.cv{inset:0;transform-origin:0 50%;transform:translateX(-101%);backface-visibility:hidden;background:linear-gradient(90deg,#B98B4C,#EBD3A4 6%,#DDBE86 9%,#F2E0BC 40%,#E7CD9B);display:grid;place-content:center;justify-items:center;gap:12px;color:#6b431a;font-weight:600;transition:transform .6s var(--io)}
.cv:after{content:"";position:absolute;inset:22px 22px 22px 40px;border:2px solid #A8742F;border-radius:4px}.cv img{width:190px}.cv small{font-size:15px}
.open .cv{animation:bk 1.9s var(--io) forwards}@keyframes bk{0%{transform:translateX(-101%)}36%,44%{transform:none}to{transform:rotateY(-112deg)}}
.top{left:40px;right:22px;top:20px}nav{inset:84px 40px 92px 44px;--d:1.25s}nav a{border-bottom:1px solid #C9A15E66;flex:0 1 58px}.foot{left:44px;bottom:36px}.foot b{display:none}`],

    ['The shop steps back', '', `
.dim{background:linear-gradient(120deg,#FFFDF8,#EAD6B3);z-index:-1;pointer-events:none}.bg{background:none}.pan{width:56%;max-width:480px;pointer-events:none}.pan a,.pan button{pointer-events:auto}
nav{right:0;--d:.35s}nav a{transform:translateX(-60px);font-size:clamp(20px,min(4cqh,12cqw),32px)}.top{right:auto;gap:0}.top button{position:absolute;left:-14px;top:44px}.foot{right:8px}`],

    ['Seven champagne bands', '', `
.bg{background:none}.top{height:56px;top:0;left:0;right:0;padding:0 10px 0 24px;background:#FFFDF8}nav{inset:56px 0 0;gap:0}nav a{flex:1;padding:0 24px;opacity:1;background:linear-gradient(100deg,var(--b1),var(--b2));transform:translateX(-102%);transition:transform .5s calc((6 - var(--i))*.04s) var(--io)}nav a:nth-child(even){transform:translateX(102%)}
.open nav a{transform:none;transition:transform .85s calc(.1s + var(--i)*.075s) var(--io)}nav a span{transition:transform .35s var(--e)}nav a:hover span,nav a.on span{transform:translateX(12px)}nav a.on{color:#9A1018}
nav a:after{content:"→";margin-left:auto;font:500 20px "Plus Jakarta Sans",sans-serif}.foot{display:none}`],

    ['Big words, letter by letter', '', `
.bg{background:#FFFBF2}nav{gap:0}nav a{flex:0 1 82px;font:500 min(12.1cqw,7.8cqh,60px)/1.15 "Deshme Display",Didot,serif;opacity:1;transform:none;letter-spacing:-.015em}nav a span{overflow:hidden;display:block;padding:.04em 0 .12em}
nav a em{display:inline-block;font-style:normal;white-space:pre;transform:translateY(120%) rotate(8deg);transition:transform .3s}.open nav a em{transform:none;transition:transform .85s calc(.45s + var(--i)*.09s + var(--j)*.028s) var(--e)}
nav a.on span{background:linear-gradient(#B98138,#B98138) 0 92%/100% 2px no-repeat}`],

    ['Gift box is opened', `<div class="lid"><div class="v"></div><div class="h"></div>${bow}</div>`, `
.pan{perspective:1300px}.bg{background:radial-gradient(90% 70% at 50% 45%,#FFFDF8,#F0E1C6);box-shadow:inset 0 0 60px #b9813855}.art{z-index:4}
.lid{inset:0;transform-origin:50% 0;background:linear-gradient(115deg,#FBF3E2,#EAD6B1 60%,#F6E9CF);transform:translateY(101%);transition:transform .5s var(--io)}.lid>*{position:absolute}.v,.h{background:linear-gradient(90deg,#C08C43,#EBCF95 30%,#B98138 70%,#DDB873)}.v{left:calc(50% - 21px);width:42px;top:0;bottom:0}.h{background:linear-gradient(#C08C43,#EBCF95 30%,#B98138 70%,#DDB873);top:calc(42% - 21px);height:42px;left:0;right:0}.bow{width:230px;left:calc(50% - 115px);top:calc(42% - 66px);filter:drop-shadow(0 8px 8px #6b3c1a55)}
.open .lid{animation:ld 2.2s var(--io) forwards}@keyframes ld{0%{transform:translateY(101%)}28%,62%{transform:none}to{transform:translateY(-102%) rotateX(35deg)}}
.open .v{animation:rv .45s 1.05s var(--io) both}.open .h{animation:rh .45s .95s var(--io) both}.open .bow{animation:bw .5s .75s var(--io) both}@keyframes rv{98%{opacity:1}to{transform:translateY(102%);opacity:0}}@keyframes rh{98%{opacity:1}to{transform:translateX(102%);opacity:0}}@keyframes bw{40%{transform:scale(1.12)}to{transform:scale(.2) rotate(30deg);opacity:0}}
nav{align-items:center;--d:1.55s}.foot{text-align:center}`],

    ['Rises from the bottom', `<div class="sheet"></div><div class="row">${['ruby', 'azure', 'golden', 'emerald', 'violet'].map((k) => B(k)).join('')}</div>`, `
.bg{display:none}.sheet{inset:17cqh 0 0;border-radius:30px 30px 0 0;background:linear-gradient(#FFFDF8,#F3E6CE);transform:translateY(101%);transition:transform .6s var(--io)}.open .sheet{transform:none;transition:transform .85s var(--e)}
.row{left:18px;right:18px;top:7cqh;height:27cqh;display:flex;justify-content:center;gap:2.4cqw;align-items:flex-end}.row .b{position:static;height:86%;transform:translateY(100cqh);transition:transform .45s,height .35s;filter:drop-shadow(0 8px 7px #6b3c1a44)}.row .b.on{height:100%}
.open .row .b{transform:none;transition:transform 1s calc(.25s + var(--j)*.08s) cubic-bezier(.2,.9,.25,1.06),height .35s}
.top{top:auto;bottom:10px;left:24px;height:52px}.top button{background:#2B2118;color:#FBF3E6;border-radius:50%;margin-right:10px}
nav{inset:36cqh 18px 74px;display:grid;grid-template-columns:1fr 1fr;gap:min(1.4cqh,10px);--d:.5s}nav a{border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1px #E3CFA8;justify-content:center;font-size:clamp(19px,3cqh,23px)}nav a:first-child{grid-column:1/-1;}.foot{display:none}`],

    ['Evening photo and ivory page', '<div class="ph"></div><div class="fd"></div>', `
.bg{background:#FBF4E7}.ph{inset:0 0 auto;height:43cqh;background:url(img/ritual.webp) 34% 40%/cover;clip-path:inset(0 0 100%);transform:scale(1.25);transform-origin:50% 40%;transition:clip-path .5s var(--io),transform .5s}.open .ph{clip-path:inset(0);transform:none;transition:clip-path 1.1s .45s var(--io),transform 4s .45s var(--e)}
.fd{left:0;right:0;top:29cqh;height:14.6cqh;background:linear-gradient(#FBF4E700,#FBF4E7 88%);opacity:0;transition:opacity .3s}.open .fd{opacity:1;transition:opacity .5s .6s}
.top{background:none;color:#FBF3E6}.top img{filter:brightness(0) invert(.96)}nav{top:40cqh;bottom:64px;gap:0;--d:.9s}nav a{min-height:0;flex:0 1 50px;font-size:clamp(20px,3.6cqh,28px)}.foot b{display:none}`],

    ['Golden thread', '<svg class="th"><path pathLength="1"/></svg>' + B('golden'), `
.bg{background:linear-gradient(#FFFDF8,#F3E6CE)}.th{width:100%;height:100%}.th path{fill:none;stroke:#BF8C42;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .5s}.open .th path{stroke-dashoffset:0;transition:stroke-dashoffset 2s .4s var(--io)}
nav{inset:0;display:block}nav a{position:absolute;left:var(--x);top:var(--y);margin:-24px 0 0 -8px;height:48px;gap:14px;transform:none;transition:opacity .2s}.open nav a{transition:opacity .5s calc(.65s + var(--i)*.17s),color .25s}nav a i{display:block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF1CC,#D9A650 45%,#94622A);box-shadow:0 3px 6px #6b3c1a55;transform:scale(0);transition:transform .2s}.open nav a i{transform:none;transition:transform .5s calc(.6s + var(--i)*.17s) cubic-bezier(.3,1.8,.5,1)}
.b{height:22cqh;left:var(--bx);top:var(--by);margin-left:-4.45cqh;transform-origin:50% 0;transform:rotate(0) scale(.6);opacity:0;transition:opacity .25s}.open .b{opacity:1;transform:rotate(0);animation:sg 4s 2s ease-in-out infinite;transition:opacity .5s 1.9s,transform .7s 1.9s var(--e)}@keyframes sg{25%{transform:rotate(5deg)}75%{transform:rotate(-5deg)}}.foot{left:44%}`],
  ];

  /* every rule of a look is kept to that look */
  const keep = (css, v) => css.replace(/@keyframes [\w]+\{(?:[^{}]*\{[^{}]*\})*\}/g, (k) => (frames.push(k), '')).replace(/([^{}]+)(\{[^{}]*\})/g, (_, sel, body) => sel.trim().split(',').map((x) => v + (x.startsWith('.open') ? '' : ' ') + x.trim()).join(',') + body + '\n');
  const frames = []; $('looks').textContent = LOOKS.map(([, , css], n) => keep(css, '.v' + (158 + n))).join('') + frames.join('\n');
  $('pick').innerHTML = LOOKS.map(([t], n) => `<option value="${n}">${158 + n} · ${t}</option>`).join('');

  const TINT = ['#FBF1DD', '#F8E7CC', '#F6DDC4', '#F3D6B0', '#EFCFA6', '#EAC79C', '#E2BA88'];
  const BAND = ['#FFFBF2', '#FCF3E1', '#F9EACF', '#F5E0BC', '#F0D5A7', '#EAC991', '#E2BB7A', '#D9AC64'];
  let n = 0, cur = 0, raf = 0, P = 0, t1 = 0;

  function build(k, show = true) {
    n = (k + LOOKS.length) % LOOKS.length; cancelAnimationFrame(raf); clearTimeout(t1);
    const [, art] = LOOKS[n], letters = n === 15;
    menu.className = 'reset v' + (158 + n); $('site').style.cssText = ''; cur = 0;
    menu.innerHTML = `<button class="dim" data-x tabindex="-1" aria-label="Close menu"></button><div class="pan"><div class="bg"></div><div class="art" aria-hidden="true">${art}</div>
      <div class="top"><img src="img/logo.png" alt="d'eshme"><button data-x aria-label="Close menu"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6"><path d="M2 2l16 16M18 2L2 18"/></svg></button></div>
      <nav>${LINKS.map((t, i) => `<a href="#${158 + n}" data-i="${i}" ${i ? '' : 'class="on" aria-current="page"'} aria-label="${t}" style="--i:${i};--c:${TINT[i]};--b1:${BAND[i]};--b2:${BAND[i + 1]};--note:url(${new URL(`img/notes/${NOTE[i]}.webp`, location.href)})"><i></i><span>${letters ? [...t].map((c, j) => `<em style="--j:${j}">${c}</em>`).join('') : t}</span></a>`).join('')}</nav>
      <div class="foot"><b>First edition, 2026</b>Free shipping above ₹999 · Cash on delivery</div></div>`;
    menu.querySelectorAll('.row .b').forEach((e, j) => e.style.setProperty('--j', j));
    $('pick').value = n; bottle(0); place(); menu.offsetWidth; menu.classList.remove('reset');
    if (show) t1 = setTimeout(() => open(true), calm ? 0 : 420); else open(false);
  }
  function open(on) {
    clearTimeout(t1); menu.classList.toggle('open', on); menu.inert = !on;
    if (n === 13) { const w = stage.clientWidth, x = w * (w > 700 ? .3 : .47); Object.assign($('site').style, on ? { transform: `translateX(${x}px) scale(.8) rotateY(-14deg)`, borderRadius: '26px', boxShadow: '-20px 30px 60px #6b3c1a66' } : { transform: '', borderRadius: '', boxShadow: '' }); }
    if (n === 11) { if (on) spin(calm ? 0 : -3.5, 0, calm ? 0 : 1500, 350); }
  }
  const bottle = (i) => { const k = OF[i], bs = [...menu.querySelectorAll('.art .b')]; if (bs.length > 2) bs.forEach((b) => b.classList.toggle('on', b.dataset.k === k)); };
  function choose(i) { cur = i; menu.querySelectorAll('nav a').forEach((a, j) => { a.classList.toggle('on', j === i); if (j === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); bottle(i); }

  /* looks that need sums: the wheel (169) and the thread (177) */
  function place() {
    const pan = menu.querySelector('.pan'), W = pan.clientWidth, H = pan.clientHeight, as = menu.querySelectorAll('nav a');
    if (n === 11) {
      const R = Math.min(H * .43, 350), edge = Math.min(W * .41, 178), cx = edge - R;
      as.forEach((a, i) => { const o = ((i - P + 3.5) % 7 + 7) % 7 - 3.5, t = o * .31, near = Math.max(0, 1 - Math.abs(o)); const st = a.style; st.setProperty('--x', (cx + R * Math.cos(t)).toFixed(1) + 'px'); st.setProperty('--y', (H * .51 + R * Math.sin(t)).toFixed(1) + 'px'); st.setProperty('--a', (t * 24).toFixed(1) + 'deg'); st.setProperty('--z', (.78 + near * .3).toFixed(3)); st.setProperty('--o', Math.min(1, (3.5 - Math.abs(o)) * 1.6).toFixed(2)); });
      const r = menu.querySelector('.ring'), Q = R - 16; r.style.cssText = `width:${Q * 2}px;height:${Q * 2}px;left:${cx - Q}px;top:${H * .51 - Q}px`;
    }
    if (n === 19) {
      const y0 = 92, gap = (H * .74 - y0) / 6, X = (y) => W * .15 + Math.sin((y - y0) / gap * 1.25) * W * .085; let d = 'M152 -10'; const end = H * .74 + 14;
      for (let y = 0; y <= end; y += 6) { const k = Math.min(1, Math.max(0, (y - 28) / (y0 - 28))), s = k * k * (3 - 2 * k); d += `L${(X(Math.max(y, y0)) * s + 152 * (1 - s)).toFixed(1)} ${y}`; } menu.querySelector('.th path').setAttribute('d', d);
      as.forEach((a, i) => { const y = y0 + i * gap; a.style.setProperty('--x', X(y) + 'px'); a.style.setProperty('--y', y + 'px'); }); const b = menu.querySelector('.art .b'); b.style.setProperty('--bx', X(end) + 'px'); b.style.setProperty('--by', end - 3 + 'px');
    }
  }
  function spin(a, b, ms, wait = 0) {
    cancelAnimationFrame(raf); menu.querySelector('nav').classList.toggle('live', !wait); const t0 = performance.now() + wait; P = a; place();
    const f = (t) => { const k = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1; P = a + (b - a) * (1 - (1 - k) ** 3); place(); if (k < 1) raf = requestAnimationFrame(f); else { P = b; choose(((Math.round(b) % 7) + 7) % 7); } }; raf = requestAnimationFrame(f);
  }
  let drag = null, moved = 0;
  menu.addEventListener('pointerdown', (e) => { moved = 0; if (n === 11 && e.target.closest('nav')) { cancelAnimationFrame(raf); drag = { y: e.clientY, p: P, v: 0, l: e.clientY }; } });
  menu.addEventListener('dragstart', (e) => e.preventDefault());      // a link or picture must not be picked up while the wheel is turned
  addEventListener('pointermove', (e) => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientY - drag.y)); drag.v = drag.v * .6 + (drag.l - e.clientY) * .4; drag.l = e.clientY; P = drag.p - (e.clientY - drag.y) / 80; place(); });
  const drop = () => { if (!drag) return; const v = drag.v; drag = null; if (moved > 6) spin(P, Math.round(P + v / 14), 500); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  menu.addEventListener('wheel', (e) => { if (n === 11) spin(P, Math.round(P) + Math.sign(e.deltaY), 350); }, { passive: true });

  const say = (t) => { const s = $('say'); s.textContent = t; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 1500); };
  menu.addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) { open(false); $('burger').focus({ preventScroll: true }); return; }
    const a = e.target.closest('nav a'); if (!a) return; e.preventDefault(); if (moved > 6) return; const i = +a.dataset.i;
    if (n === 11) { const o = ((i - P + 3.5) % 7 + 7) % 7 - 3.5; spin(P, Math.round(P + o), 500); } else choose(i); say('Opens ' + LINKS[i]);
  });
  menu.addEventListener('pointerover', (e) => { const a = e.target.closest?.('nav a'); if (a && e.pointerType === 'mouse') bottle(+a.dataset.i); });
  menu.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && e.target.closest?.('nav a')) bottle(cur); });
  $('burger').onclick = () => open(true); $('site').addEventListener('click', (e) => { if (n === 13 && menu.classList.contains('open') && !e.target.closest('#burger')) open(false); });
  $('prev').onclick = () => go(n - 1); $('next').onclick = () => go(n + 1); $('again').onclick = () => build(n); $('pick').onchange = (e) => go(+e.target.value);
  const go = (k) => { build(k); try { history.replaceState(null, '', '#' + (158 + n)); } catch { /* the address is only a convenience */ } };
  addEventListener('keydown', (e) => { if (e.target.id === 'pick') return; if (e.key === 'ArrowRight') go(n + 1); if (e.key === 'ArrowLeft') go(n - 1); if (e.key === 'Escape') open(false); });
  addEventListener('hashchange', () => { const k = +location.hash.slice(1) - 158; if (k >= 0 && k < 20 && k !== n) build(k); }); addEventListener('resize', place);
  const h = +location.hash.slice(1) - 158; build(h >= 0 && h < 20 ? h : 0);
  window.menuDemo = { go, open };
}
