/* Demo page: six looks (A to F) for the account page, each with login, OTP and profile. The customer and the orders are samples. */
{
  const $ = (s) => document.getElementById(s), page = $('page'), q = (s) => page.querySelector(s), qa = (s) => [...page.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), inr = (x) => '₹' + x.toLocaleString('en-IN');
  const P = { ruby: ['Ruby Spice', 799, 'ruby-spice', 1], golden: ['Golden Vanilla', 899, 'golden-vanilla', 1], emerald: ['Emerald Woods', 849, 'emerald-woods', 1], azure: ['Azure Citrus', 749, 'azure-citrus', 1], violet: ['Velvet Orchid', 849, 'velvet-orchid', 1], oud: ['DESMI Royal Oud', 1499, 'royal-oud', 0] };
  const O = [{ n: 1042, i: ['ruby'], d: '26 Dec 2026', s: 'Shipped' }, { n: 1031, i: ['golden', 'emerald'], d: '8 Dec 2026', s: 'Delivered' }, { n: 1017, i: ['oud'], d: '14 Nov 2026', s: 'Delivered' }];
  const STEPS = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'], SAY = ['We have your order', 'Packed and ready', 'On its way to you', 'Arriving today', 'It is with you'];
  const img = (k) => `<img class="${P[k][3] ? 'cut' : ''}" src="photo/${P[k][2]}.webp" alt="">`, im = (k) => `<span class="im">${img(k)}</span>`, sum = (o) => o.i.reduce((a, k) => a + P[k][1], 0), names = (o) => o.i.map((k) => P[k][0]).join(', ');
  const D = { help: '<path d="M4 20l1.200-4A8.300 8.300 0 1 1 8.300 19z"/>', edit: '<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>', heart: '<path d="M12 20S4 15 4 9a4.200 4.200 0 0 1 8-2 4.200 4.200 0 0 1 8 2c0 6-8 11-8 11z"/>', out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>' };
  const ic = (n) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${D[n]}</svg>`;

  /* pieces every look can use */
  const steps = (d = 3) => `<div class="st up" style="--d:${d}">${STEPS.map((s, i) => `<button data-st="${i}">${s}</button>`).join('')}</div>`;
  const parcel = (d = 2) => `<button class="pc up" style="--d:${d}" data-o="0">${im('ruby')}<span><b>On its way to you</b><span class="lo">Ruby Spice, arriving 31 Dec</span></span><span class="ba">${STEPS.map((_, i) => `<i style="--k:${i}" class="${i < 3 ? 'on' : ''}"></i>`).join('')}</span></button>`;
  const orders = (from = 0, d = 4) => `<h2 class="up" style="--d:${d}">My orders</h2>${O.slice(from).map((o, i) => `<button class="od up" style="--d:${d + 1 + i}" data-o="${i + from}">${im(o.i[0])}<div><b>${names(o)}</b><span>${o.d} · ${inr(sum(o))}</span></div><em>${o.s}</em></button>`).join('')}`;
  const menu = (d = 7) => `<div class="mn up" style="--d:${d};margin-top:26px"><button data-say="Opens WhatsApp">${ic('help')}Help on WhatsApp</button><button data-say="Opens your saved perfumes">${ic('heart')}My wishlist</button><button data-say="Opens your name and email">${ic('edit')}Edit profile</button><button class="out" data-out>${ic('out')}Logout</button></div>`;
  const hello = (t = 'Hello, <br>Aarav', p = '+91 98765 43210') => `<h1 class="up">${t}</h1><p class="lo up" style="--d:1">${p}</p>`;
  let num = '', code = '', step = 2, stop = [], auto = 0;
  const every = (f) => { let on = true, t0 = 0; stop.push(() => { on = false; }); requestAnimationFrame(function r(t) { if (!on) return; t0 ||= t; f((t - t0) / 1000); requestAnimationFrame(r); }); };
  const paintSteps = () => qa('.st button').forEach((b, i) => { b.classList.toggle('on', i <= step); b.classList.toggle('now', i === step); });

  /* the bottle that fills: level 0 to 1 */
  const bottleHTML = '<div class="bot"><img src="photo/clear.webp" alt=""><img class="gd" src="photo/golden-vanilla.webp" alt=""></div>';
  let want = 0;
  const fill = (from) => { let l = from; const g = q('.gd'); every((t) => { const go = (want - l) * .045; l += go; const a = .5 + cl(Math.abs(go) * 260, 0, 2.4), y = 87.4 - l * 57.2; g.style.clipPath = l > .985 ? 'none' : `polygon(0 100%,${Array.from({ length: 13 }, (_, i) => `${(i / 12 * 100).toFixed(1)}% ${(y + Math.sin(i * .75 + t * 4) * a * .5).toFixed(2)}%`).join(',')},100% 100%)`; }); };
  /* the golden thread: ten beads for the number, five stops for the parcel */
  const TH = 'M-20 60 C80 10 150 40 190 110 S330 200 300 270 S60 270 70 350 S260 430 420 380';
  const card = (home) => `<div class="cw"><div class="card"><div class="fr"><img src="img/logo.png" alt=""><b class="nu"></b><span class="cn">${home ? 'Aarav Shah' : 'Your name'}</span></div><div class="bk"><img src="img/logo.png" alt=""></div></div></div>`;
  const fmt = () => (num + '··········').slice(0, 10).replace(/(.{5})/, '$1 ');

  /* [name, css, { login(), home(), init(view), digits(n), step(i), ok: seconds of the welcome, hi, sub }] */
  const LOOKS = [
    ['A · Bottle fills', `
.vA .art{background:radial-gradient(circle at 50% 46%,#FFFDF8,#F1E2C4 78%);display:grid;place-items:center;padding:18px 0}.vA .bot{height:100%}.vA .home .art{height:min(54vh,430px);margin:0;border-radius:0 0 34px 34px}
.vA .home .art .bot{height:min(48vh,380px);animation:rise 1s var(--e) both}.vA .now-t{display:block;font:500 28px/1.1 var(--serif);margin-top:20px}.wide .vA .home .art{height:var(--W);border-radius:34px}.wide .vA .art .bot{height:74%}.wide .vA .home .art .bot{height:74%}`,
      { hi: 'Welcome', sub: 'Your number fills the bottle.', login: () => bottleHTML, home: () => [bottleHTML, `${hello('Hello, Aarav')}<b class="now-t up" style="--d:2"></b><p class="lo up" style="--d:2">Ruby Spice, arriving 31 Dec</p>${steps()}${orders()}${menu()}`],
        init(v) { want = v === 'home' ? .2 + step * .2 : num.length / 10; fill(v === 'home' ? 0 : want); }, digits(n) { want = n / 10; }, step(i) { want = .2 + i * .2; q('.now-t').textContent = SAY[i]; }, ok: 1 }],
    ['B · Gold card', `
.vB .art{display:grid;place-items:center;perspective:1000px;background:#FBF5EA;padding:20px}.vB .cw{width:min(100%,370px);transition:transform .2s}.vB .card{position:relative;aspect-ratio:1.586;transform-style:preserve-3d;animation:cin 1.2s var(--e) both}
.vB .fr,.vB .bk{position:absolute;inset:0;border-radius:22px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;background:linear-gradient(125deg,#FFF9EA,#EBCF95 46%,#F8E9C6 60%,#D3A95E);box-shadow:0 26px 40px -20px #6b461a99,inset 0 0 0 1px #fff9,inset 0 0 0 7px #ffffff2e}.vB .fr:after{content:"";position:absolute;inset:-40% -10%;background:linear-gradient(100deg,#fff0 42%,#ffffffc4 50%,#fff0 58%);transform:translateX(-90%);animation:shine 4.5s 1.1s infinite}
.vB .bk{transform:rotateY(180deg);display:grid;place-items:center}.vB .bk img{width:58%}.vB .fr img{position:absolute;left:24px;top:24px;width:96px}.vB .nu{position:absolute;left:24px;bottom:54px;font:600 clamp(20px,6.2vw,25px)/1 "Plus Jakarta Sans";letter-spacing:.06em;color:#4b3212;text-shadow:0 1px 0 #fff9}.vB .cn{position:absolute;left:24px;bottom:22px;font:500 19px/1 var(--serif);color:#4b3212}
.vB .turn .card{animation:turn 1.3s var(--e) both}.vB .home .art{height:auto;padding:26px 20px 8px}.vB .home .card{animation:cback 1.5s var(--e) both}.wide .vB .home .art{height:var(--W)}
@keyframes cin{from{transform:translateY(60px) rotateX(50deg);opacity:0}}@keyframes turn{to{transform:rotateY(180deg)}}@keyframes cback{from{transform:rotateY(180deg)}}@keyframes shine{40%,to{transform:translateX(90%)}}`,
      { hi: 'Welcome', sub: 'Your number appears on your card.', login: () => card(), home: () => [card(1), `${hello('Hello, Aarav', 'Good to see you again.')}<div style="height:18px"></div>${parcel()}${orders(1)}${menu()}`],
        init(v) { q('.nu').textContent = fmt(); const a = q('.art'), c = q('.cw'); a.onpointermove = (e) => { const r = a.getBoundingClientRect(); c.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 18}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)`; }; a.onpointerleave = () => { c.style.transform = ''; }; }, digits() { q('.nu').textContent = fmt(); }, done() { q('.art').classList.add('turn'); }, ok: 1.2 }],
    ['C · Shelf', `
.vC .art{background:linear-gradient(#FFFBF1,#F0DFBD)}.vC .sf{position:absolute;left:0;right:0;bottom:26px;display:flex;justify-content:center;align-items:flex-end;gap:2.5%;height:calc(100% - 50px);padding:0 14px}.vC .sf:after{content:"";position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(#E9C987,#B07A34);box-shadow:0 14px 16px -6px #6b461a55;animation:plank .8s var(--e) both}
.vC .sf>*{flex:0 1 auto;height:min(100%,29vw*1.6,230px)}.vC .login .sf img{width:17.5%;height:min(92%,190px);object-fit:contain;object-position:50% 100%;opacity:0;transform:translateY(-120px)}.vC .login .sf img.on{opacity:1;transform:none;animation:drop .7s both}
.vC .home .art{height:290px}.vC .home .sf button{height:auto;width:21.5%;animation:drop .9s calc(var(--k)*.16s + .5s) both}.vC .home .sf img{width:100%;height:min(42vw,200px);object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 4px 5px #5a371230)}.vC .home .sf img:not(.cut){height:min(31vw,150px);object-fit:cover;object-position:50%;border:4px solid #DDB871;border-bottom:0;border-radius:10px 10px 0 0;filter:none}.vC .home .sf .on img{transform:translateY(-14px)}.vC .sf img{transition:transform .4s var(--e)}
.vC .pick{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;margin:16px 0 0;border-radius:22px;background:var(--paper);box-shadow:inset 0 0 0 1px #EFE0BF}.vC .pick b{display:block;font:500 22px/1.15 var(--serif)}.vC .pick button{flex:none;height:46px;padding:0 20px;border-radius:99px;background:var(--ink);color:#FBF3E6;font-weight:700}
.wide .vC .home .art{height:var(--W)}.wide .vC .sf{bottom:28%;height:60%}.wide .vC .art:after{content:"";position:absolute;inset:auto 0 0;height:calc(28% - 14px);background:linear-gradient(#ECDAB4,#F6EAD0)}.wide .vC .home .sf img{height:250px}.wide .vC .home .sf img:not(.cut){height:170px}.wide .vC .login .sf img{height:260px}`,
      { hi: 'Welcome', sub: 'Your perfumes are waiting on your shelf.', login: () => `<div class="sf">${['ruby', 'azure', 'golden', 'emerald', 'violet'].map(img).join('')}</div>`, home: () => [`<div class="sf">${['ruby', 'golden', 'emerald', 'oud'].map((k, i) => `<button data-pk="${k}" style="--k:${i}" aria-label="${P[k][0]}">${img(k)}</button>`).join('')}</div>`, `${hello("Aarav's shelf", 'Tap a bottle to buy it again.')}<div class="pick up" style="--d:2"></div><div style="height:14px"></div>${parcel(3)}${orders()}${menu()}`],
        init(v) { if (v === 'home') this.tap('golden'); else this.digits(num.length); }, digits(n) { qa('.sf img').forEach((e, i) => e.classList.toggle('on', n >= (i + 1) * 2)); }, tap(k) { qa('[data-pk]').forEach((b) => b.classList.toggle('on', b.dataset.pk === k)); q('.pick').innerHTML = `<div><b>${P[k][0]}</b><span class="lo">${inr(P[k][1])}</span></div><button data-say="Added to your bag">Buy again</button>`; }, ok: .9 }],
    ['D · Letter', `
.vD .art{display:grid;place-items:center;background:radial-gradient(circle at 50% 50%,#FFFBF1,#F0E1C3)}.vD .env{position:relative;width:min(78%,330px);aspect-ratio:1.5;perspective:900px;animation:rise .9s var(--e) both}.vD .env i{position:absolute;inset:0}.vD .in{background:#D9B878;border-radius:12px}
.vD .let{position:absolute;left:6%;right:6%;top:8%;height:84%;background:#FFFEFA;border-radius:8px;padding:12% 0;text-align:center;font:500 24px/1.1 var(--serif);box-shadow:0 4px 12px #6b461a33;transition:transform 1s .55s var(--e)}
.vD .bo{background:linear-gradient(#F6E6C3,#EBD09A);clip-path:polygon(0 0,50% 54%,100% 0,100% 100%,0 100%);border-radius:12px}.vD .fl{background:linear-gradient(#EFD6A2,#F8EACB);clip-path:polygon(0 0,100% 0,50% 62%);transform-origin:50% 0;transition:transform .7s var(--e);border-radius:12px 12px 0 0}
.vD .ad{position:absolute;left:0;right:0;bottom:11%;text-align:center;font:600 clamp(17px,5vw,21px)/1 "Plus Jakarta Sans";letter-spacing:.05em;color:#4b3212}.vD .wx{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-22px 0 0 -29px;border-radius:47% 53% 50% 50%/52% 48% 52% 48%;background:radial-gradient(circle at 36% 30%,#E8BD6C,#A86F28);box-shadow:0 5px 9px #5a371266,inset 0 0 0 5px #ffffff26;color:#FFF6E2;display:grid;place-items:center;font:500 24px/1 var(--serif);transform:scale(2.2);opacity:0;transition:.4s cubic-bezier(.3,1.5,.5,1)}.vD .wx.on{transform:none;opacity:1}
.vD .op .fl{transform:rotateX(178deg);z-index:0}.vD .op .wx{opacity:0;transform:scale(.6)}.vD .op .let{transform:translateY(-62%)}
.vD .home .art{height:auto;padding:26px 18px 0;overflow:visible}.vD .pg{position:relative;width:100%;padding:34px 26px 30px;background:#FFFEFA;border-radius:6px;box-shadow:0 18px 34px -20px #6b461a99,inset 0 0 0 1px #F0E4CA;animation:pgin 1.2s var(--e) both}.vD .pg:after{content:"d'";position:absolute;right:22px;bottom:-20px;width:58px;height:58px;border-radius:48% 52% 50% 50%;background:radial-gradient(circle at 36% 30%,#E8BD6C,#A86F28);box-shadow:0 5px 9px #5a371266,inset 0 0 0 5px #ffffff26;color:#FFF6E2;display:grid;place-items:center;font:500 24px/1 var(--serif);animation:stamp .5s 1.5s cubic-bezier(.3,1.5,.5,1) both}.vD .pg h1{margin-bottom:12px}.vD .pg p{font:500 21px/1.42 var(--serif)}.vD .pg p span{animation:fade .5s calc(var(--w)*.045s + .6s) both}.vD .home .bd{padding-top:44px}.wide .vD .home .art{height:var(--W);padding:0 28px}
@keyframes pgin{from{transform:translateY(55%) rotateX(-40deg);opacity:0}}@keyframes stamp{from{transform:scale(2.4);opacity:0}}`,
      { hi: 'You have a letter', sub: 'Enter your mobile number to open it.', login: () => `<div class="env"><i class="in"></i><div class="let">Hello, Aarav</div><i class="bo"></i><i class="fl"></i><b class="ad"></b><span class="wx">d'</span></div>`,
        home: () => [`<div class="pg"><h1>Dear Aarav,</h1><p>${'your Ruby Spice left us on 27 December. It should reach you by 31 December.'.split(' ').map((w, i) => `<span style="--w:${i}">${w}</span>`).join(' ')}</p></div>`, `${parcel(6)}${orders(1, 7)}${menu(9)}`],
        init(v) { if (v !== 'home') this.digits(num.length); }, digits(n) { q('.ad').textContent = fmt(); q('.wx').classList.toggle('on', n >= 10); }, done() { q('.env').classList.add('op'); }, ok: 1.9 }],
    ['E · Thread', `
.vE .art{background:linear-gradient(#FFFBF2,#F5E7CB)}.vE svg.th{position:absolute;inset:0;width:100%;height:100%}.vE .ln{fill:none;stroke:#E3CB98;stroke-width:3}.vE .gl{fill:none;stroke:url(#gg);stroke-width:5;stroke-linecap:round}.vE .be{fill:#FBF5EA;stroke:#CDA65F;stroke-width:2;transition:.4s}.vE .be.on{fill:#C78F3E;stroke:#8E5B28}.vE text{font:600 15px "Plus Jakarta Sans";fill:#6f5a42}.vE text.on{fill:#2B2118}.vE .dg{font:600 17px "Plus Jakarta Sans";fill:#FFF8E8;text-anchor:middle}
.vE .home .art{height:min(104vw,430px)}.wide .vE .home .art{height:var(--W)}.vE .now-t{display:block;font:500 25px/1.15 var(--serif);margin:14px 0 2px}`,
      { hi: 'Welcome', sub: 'Your number goes on the golden thread.', login: () => this_thread(10), home: () => [this_thread(5), `${hello('Hello, Aarav')}<b class="now-t up" style="--d:2"></b><p class="lo up" style="--d:2">Ruby Spice, arriving 31 Dec</p>${orders()}${menu()}`],
        init(v) {
          const p = q('.gl'), L = p.getTotalLength(), home = v === 'home', N = home ? 5 : 10, at = (i) => home ? .13 + i * .185 : .08 + i * .092; let l = 0; p.style.strokeDasharray = L; this.t = home ? at(step) : at(num.length - 1);
          qa('.be').forEach((c, i) => { const o = p.getPointAtLength(L * at(i)); c.setAttribute('cx', o.x); c.setAttribute('cy', o.y); const x = qa('.tx')[i]; if (home) { const [dx, dy, an] = [[20, 0, 'start'], [-20, 16, 'end'], [6, 32, 'middle'], [20, -4, 'start'], [0, 25, 'middle']][i]; x.setAttribute('x', o.x + dx); x.setAttribute('y', o.y + dy); x.setAttribute('text-anchor', an); } else { x.setAttribute('x', o.x); x.setAttribute('y', o.y + 6); } });
          this.at = at; every(() => { l += (this.t - l) * .035; p.style.strokeDashoffset = L * (1 - l); qa('.be').forEach((c, i) => { const on = l > at(i) - .012; c.classList.toggle('on', on); c.setAttribute('r', home ? 9 : on ? 17 : 9); if (home) qa('.tx')[i].classList.toggle('on', on); else qa('.tx')[i].textContent = on ? num[i] || '' : ''; }); const b = q('.box'); if (b) { const o = p.getPointAtLength(L * l); b.setAttribute('transform', `translate(${o.x},${o.y - 16})`); } });
        }, digits(n) { this.t = n ? this.at(n - 1) : 0; }, step(i) { if (this.at) this.t = this.at(i); q('.now-t').textContent = SAY[i]; }, ok: 1 }],
    ['F · Big name', `
.vF .art{background:radial-gradient(circle at 50% 50%,#FFF9EC,#EFD9AE 88%)}.vF .wd{position:absolute;left:0;right:0;top:12%;text-align:center;font-family:var(--big);line-height:1;white-space:nowrap;color:#D3A862;overflow:hidden}.vF .wd span{display:inline-block;animation:wup .9s calc(var(--k)*.07s + .2s) var(--e) both}
.vF .art>img{position:absolute;left:50%;bottom:4%;height:82%;transform:translateX(-50%);filter:drop-shadow(0 14px 12px #5a371247);transition:transform .8s var(--e)}.vF .login .out-b{transform:translate(-50%,-130%)}.vF .nt{position:absolute;width:21%;height:auto!important;bottom:auto!important;animation:nin .9s calc(var(--k)*.12s + .5s) var(--e) both}
.vF .home .art{height:min(58vh,460px)}.vF .home .bd{margin-top:-30px;padding-top:26px;border-radius:30px 30px 0 0;background:#FBF5EA}.wide .vF .home .art{height:var(--W)}.wide .vF .home .bd{margin:0;padding-top:48px}.vF .two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.vF .two button{height:54px;border-radius:99px;font-weight:700;box-shadow:inset 0 0 0 1.5px var(--ink)}.vF .two button:first-child{background:var(--ink);color:#FBF3E6}
@keyframes wup{from{transform:translateY(105%)}}@keyframes nin{from{transform:translate(-50%,0) scale(.2) rotate(120deg);opacity:0}}`,
      { hi: 'Welcome back', sub: 'Enter your mobile number to see your orders.', login: () => big('HELLO', 'golden'), home: () => [big('AARAV', 'ruby'), `<h1 class="up">On its way to you</h1><p class="lo up" style="--d:1">Ruby Spice, arriving 31 Dec</p>${steps(2)}<div class="two up" style="--d:4"><button data-o="0">Track parcel</button><button data-say="Added to your bag">Buy again</button></div>${orders(1)}${menu()}`],
        init() { const w = q('.wd'), a = q('.art'); w.style.fontSize = '100px'; const s = [...w.children].reduce((t, e) => t + e.offsetWidth, 0); w.style.fontSize = Math.min(a.clientWidth * .92 / s * 100, a.clientHeight * .5) + 'px'; page.onscroll = () => { const i = q('.art>img.cut'); if (i && !page.classList.contains('wide')) i.style.transform = `translate(-50%,${page.scrollTop * .18}px)`; }; }, digits() {}, step(i) { q('h1').textContent = SAY[i]; }, done() { q('.art>img.cut').classList.add('out-b'); }, ok: .7 }]
  ];
  function this_thread(n) { return `<svg class="th" viewBox="0 0 390 430" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="gg"><stop stop-color="#E7BE6E"/><stop offset="1" stop-color="#A86F28"/></linearGradient></defs><path class="ln" d="${TH}"/><path class="gl" d="${TH}"/>${'<circle class="be" r="9"/>'.repeat(n)}${Array.from({ length: n }, (_, i) => `<text class="tx ${n === 10 ? 'dg' : ''}">${n === 5 ? STEPS[i] : ''}</text>`).join('')}${n === 5 ? '<g class="box"><path d="M-17-8L0-16 17-8V11L0 19-17 11Z" fill="#E9C27A" stroke="#6d4615" stroke-width="1.500" stroke-linejoin="round"/><path d="M-17-8L0 0 17-8M0 0V19" fill="none" stroke="#6d4615" stroke-width="1.500"/><path d="M-9-12L8-4V3" fill="none" stroke="#C8242B" stroke-width="3"/></g>' : ''}</svg>`; }
  function big(w, k) { const N = k === 'ruby' ? ['apple0', 'cinnamon1', 'anise0'] : ['blood0', 'flower0', 'cinnamon0']; return `<div class="wd" aria-hidden="true">${[...w].map((c, i) => `<span style="--k:${i}">${c}</span>`).join('')}</div>${N.map((n, i) => `<img class="nt" src="notes/${n}.webp" alt="" style="--k:${i};left:${[14, 87, 85][i]}%;top:${[52, 36, 66][i]}%">`).join('')}${img(k)}`; }

  let cur = 0, view = 'login'; const L = () => LOOKS[cur][2];
  const head = '<div class="head"><i class="m"></i><img src="img/logo.png" alt="d\'eshme"></div>';
  function draw() {
    stop.forEach((f) => f()); stop = []; page.onscroll = null; clearTimeout(auto); sheet(); page.scrollTop = 0;
    page.className = ''; const o = L(), home = view === 'home', h = home && o.home(); page.classList.toggle('wide', page.clientWidth >= 900); document.body.classList.toggle('wide', page.clientWidth >= 900);
    page.innerHTML = `${head}<div class="v${'ABCDEF'[cur]}"><main class="sc ${view}"><div class="art">${home ? h[0] : o.login()}</div><div class="bd">${home ? h[1] : ''}</div></main></div>`;
    if (home) { num = '9876543210'; } else form(); o.init(view); if (home) { o.step?.(step); paintSteps(); }
    $('view').textContent = home ? 'Login' : 'Profile'; $('pick').value = cur;
  }
  /* login: the number, then the OTP. It types by itself until a person takes over */
  let hands = false;
  const typing = (to, set, then, gap = 190) => { let i = 0; (function t() { if (hands) return; set(to.slice(0, ++i)); auto = setTimeout(i < to.length ? t : then, i < to.length ? gap : 800); })(); };
  function form() {
    num = code = ''; hands = calm; const b = q('.bd');
    b.innerHTML = `<form novalidate><h1 class="up">${L().hi}</h1><p class="lo up" style="--d:1">${L().sub}</p><label class="f up" style="--d:2"><span>+91</span><input id="ph" type="tel" inputmode="numeric" maxlength="11" placeholder="98765 43210" aria-label="Mobile number"></label><button class="go up" style="--d:3">Send OTP</button></form>`;
    const i = $('ph'), set = (v) => { num = v.replace(/\D/g, '').slice(0, 10); i.value = num.replace(/(\d{5})(?=\d)/, '$1 '); L().digits(num.length); };
    i.onfocus = () => { if (!hands) { hands = true; clearTimeout(auto); set(''); } }; i.oninput = () => set(i.value);
    q('form').onsubmit = (e) => { e.preventDefault(); if (num.length < 10) return say('Enter 10 digits (any number works here)'); clearTimeout(auto); otp(); };
    auto = setTimeout(() => typing('9876543210', set, otp), 1300);
  }
  function otp() {
    q('.bd').innerHTML = `<form novalidate><h1 class="up">Enter the OTP</h1><p class="lo up" style="--d:1">Sent to +91 ${num.replace(/(\d{5})/, '$1 ')}</p><div class="cd up" style="--d:2"><input id="cd" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="6-digit OTP">${'<i></i>'.repeat(6)}</div><button class="go up" style="--d:3">Open my account</button></form>`;
    const i = $('cd'), b = q('.go'); let busy = false; const set = (v) => { code = v.replace(/\D/g, '').slice(0, 6); i.value = code; qa('.cd i').forEach((c, k) => { c.textContent = code[k] || ''; c.classList.toggle('on', !!code[k]); }); if (code.length === 6) fin(); };
    const fin = () => { if (busy) return; busy = true; clearTimeout(auto); b.textContent = 'Welcome'; b.classList.add('ok'); i.blur(); auto = setTimeout(() => { L().done?.(); auto = setTimeout(() => { view = 'home'; draw(); }, L().ok * 1000); }, 450); };
    i.onfocus = () => { if (!hands) { hands = true; clearTimeout(auto); set(''); } }; i.oninput = () => set(i.value); q('form').onsubmit = (e) => { e.preventDefault(); code.length < 6 ? say('Enter 6 digits (any OTP works here)') : fin(); };
    if (hands && !calm) i.focus({ preventScroll: true }); else auto = setTimeout(() => typing('482913', set, () => {}, 200), 900);
  }
  let sayT; const say = (t) => { $('say').textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), 1800); };
  function sheet(o) {
    $('sh').classList.toggle('on', !!o); if (!o) return;
    $('sh').innerHTML = `<div role="dialog" aria-label="Order ${o.n}"><div class="tp"><h2>Order ${o.n}</h2><button class="x" data-x aria-label="Close">✕</button></div><p class="lo" style="margin-bottom:10px">${o.d} · ${o.s}</p>${o.i.map((k) => `<div class="od">${im(k)}<div><b>${P[k][0]}</b><span>Qty 1</span></div><strong>${inr(P[k][1])}</strong></div>`).join('')}<dl><div><dt>Total</dt><dd><b>${inr(sum(o))}</b></dd></div></dl><button class="go" data-say="${o.s === 'Delivered' ? 'Added to your bag' : "Opens the courier's website"}">${o.s === 'Delivered' ? 'Buy again' : 'Track parcel'}</button></div>`;
    $('sh').querySelector('[data-x]').focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    if (e.target === $('sh')) return sheet(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('x' in d) sheet(); else if (d.say) say(d.say); else if (d.o) sheet(O[d.o]); else if ('out' in d) { view = 'login'; draw(); } else if (d.st) { step = +d.st; paintSteps(); L().step?.(step); } else if (d.pk) L().tap(d.pk);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(); });
  const go = (i, v = 'login') => { cur = (i + LOOKS.length) % LOOKS.length; view = v; step = 2; draw(); };
  $('pick').innerHTML = LOOKS.map((l, i) => `<option value="${i}">${l[0]}</option>`).join(''); $('looks').textContent = LOOKS.map((l) => l[1]).join('\n');
  $('pick').onchange = (e) => go(+e.target.value); $('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1); $('again').onclick = () => go(cur, view); $('view').onclick = () => go(cur, view === 'home' ? 'login' : 'home');
  let W = innerWidth; addEventListener('resize', () => { if (W !== innerWidth) { W = innerWidth; draw(); } });
  window.accDemo = { go }; document.fonts.load('500 40px "Deshme Display"').finally(() => go(0));
}
