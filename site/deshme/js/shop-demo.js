/* Demo page: five looks (A to E) for the collection page. Photos, names and prices are the ones in the shop. */
{
  const $ = (s) => document.getElementById(s), page = $('page'), q = (s) => page.querySelector(s), qa = (s) => [...page.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), inr = (x) => '₹' + x.toLocaleString('en-IN');
  const P = [['ruby-spice', 'Ruby Spice', 799, 'Fruity Spicy Sweet Citrus', 1], ['golden-vanilla', 'Golden Vanilla', 899, 'Sweet Spicy Floral Citrus', 1], ['royal-oud', 'DESMI Royal Oud', 1499, 'Woody'], ['emerald-woods', 'Emerald Woods', 849, 'Fresh Citrus Woody Spicy', 1], ['azure-citrus', 'Azure Citrus', 749, 'Citrus Fresh Woody', 1], ['midnight-noir', 'DESMI Midnight Noir', 1499, 'Fresh Citrus Woody'], ['velvet-orchid', 'Velvet Orchid', 849, 'Floral Fruity Sweet Woody', 1], ['aqua-verve', 'DESMI Aqua Verve', 1499, 'Fresh Citrus Woody']]
    .map(([h, name, price, s, cut]) => ({ h, name, price, s: s.split(' '), cut }));
  const pic = (p) => `<button class="ph" data-open aria-label="${p.name}"><img class="${p.cut ? 'cut' : ''}" src="photo/${p.h}.webp" alt=""></button>`;
  const heart = (p) => `<button class="hb ${wish.has(p.h) ? 'on' : ''}" data-w="${p.h}" aria-label="Save ${p.name}" aria-pressed="${wish.has(p.h)}"><i>${wish.has(p.h) ? '♥' : '♡'}</i></button>`, isNew = (p) => p.cut ? '<span class="new">New</span>' : '';
  const plus = (p) => `<button class="pl" data-add="${p.h}" aria-label="Add ${p.name} to bag">+</button>`, bag = (p) => `<button class="bt" data-add="${p.h}">Add to bag</button>`, sc = (p) => `<p class="sc">${p.s.slice(0, 3).join(', ')}</p>`;
  let wish = new Set(), n = 3, fam = 'All', sort = 'Popular', saved = false, count = 0, io = null, stop = null;
  const small = (p, i) => `<article class="it" style="--k:${i % 2}">${pic(p)}${heart(p)}<p class="nm">${p.name}</p>${sc(p)}<div class="ro"><span class="pr">${inr(p.price)}</span>${plus(p)}</div></article>`;
  const big = (p) => `<article class="it bg">${pic(p)}${isNew(p)}${heart(p)}<div class="cp"><div><p class="nm">${p.name}</p>${sc(p)}</div><div class="ro"><span class="pr">${inr(p.price)}</span>${bag(p)}</div></div></article>`;

  const LOOKS = [
    ['A · One big photo at a time', (l) => l.map(big).join(''), `
.ls{display:grid;gap:34px}.bg .ph{height:min(112vw,calc(var(--H)*.62))}.in .ph{animation:open 1.1s cubic-bezier(.65,0,.25,1) both}.ph img{transform:scale(calc(1 + var(--p,0)*.16)) translateY(calc(var(--p,0)*-3%))}.cp{padding:14px 2px 0}.cp .nm{font-size:30px}.cp .ro{margin-top:8px}.cp .pr{font-size:21px}.in .cp{animation:rise .8s .35s var(--e) both}
.wide .ls{gap:56px;max-width:1180px;margin:auto}.wide .bg{display:grid;grid-template-columns:1.25fr 1fr;gap:56px;align-items:center}.wide .bg .ph{height:calc(var(--H)*.68)}.wide .bg:nth-child(even) .ph{order:2}.wide .bg:nth-child(even) .hb{right:8px}.wide .bg:nth-child(odd) .hb{right:calc(44.4% + 34px)}.wide .bg:nth-child(even) .new{left:calc(44.4% + 45px)}.wide .cp .nm{font-size:52px}.wide .cp .ro{justify-content:flex-start;gap:26px;margin-top:20px}`,
      () => { const f = () => { const H = page.clientHeight; qa('.bg').forEach((e) => { const r = e.getBoundingClientRect(); e.style.setProperty('--p', cl((r.top + r.height / 2 - H / 2) / H, -.2, 1).toFixed(3)); }); }; if (calm) return null; page.addEventListener('scroll', f, { passive: true }); f(); return () => page.removeEventListener('scroll', f); }],

    ['B · Two in a row, clean cards', (l) => l.map(small).join(''), `
.ls{display:grid;grid-template-columns:1fr 1fr;gap:24px 12px}.ph{height:min(58vw,300px);margin-bottom:10px}.sc{font-size:13px}.nm{font-size:19px}.ro{margin-top:4px}.in{animation:rise .8s calc(var(--k)*.12s) var(--e) both}.in .ph img{animation:zoom 1.3s calc(var(--k)*.12s) var(--e) both}
.wide .ls{grid-template-columns:repeat(4,1fr);gap:34px 20px;max-width:1240px;margin:auto}.wide .ph{height:330px}.wide .nm{font-size:22px}`],

    ['C · Gold shelves', (l, w) => { const r = [], c = w ? 4 : 2; for (let i = 0; i < l.length; i += c) r.push(l.slice(i, i + c)); return r.map((x) => `<section class="rw"><div class="st">${x.map((p, i) => `<div class="on1" style="--k:${i}">${heart(p)}<button class="bo ${p.cut ? '' : 'fr'}" data-open aria-label="${p.name}"><img src="photo/${p.h}.webp" alt=""></button></div>`).join('')}</div><i class="pk"></i><div class="lb">${x.map((p) => `<div><p class="nm">${p.name}</p><div class="ro"><span class="pr">${inr(p.price)}</span>${plus(p)}</div></div>`).join('')}</div></section>`).join(''); }, `
.ls{padding:0 0 60px;background:linear-gradient(#FBF5EA,#F3E6CC 200px)}.rw{padding-top:16px}.st,.lb{display:grid;grid-template-columns:1fr 1fr;padding:0 14px;gap:0 12px}.st{align-items:end}.on1{position:relative;display:grid;justify-items:center}.bo{position:relative;z-index:1;display:block}.bo img{height:min(66vw,290px);filter:drop-shadow(0 5px 4px #5a371255)}.fr{padding:7px 7px 0;background:linear-gradient(130deg,#EBCF95,#B98138);border-radius:12px 12px 0 0}.fr img{width:min(41vw,220px);height:min(54vw,250px);object-fit:cover;border-radius:7px 7px 0 0;filter:none}.hb{top:-4px;right:-4px}
.pk{display:block;height:16px;position:relative;background:linear-gradient(#F6E1B0,#D3A75F 22%,#B07B36);box-shadow:0 16px 22px -6px #6b3c1a55}.in .pk{animation:plank 1s cubic-bezier(.65,0,.25,1) both}.in .bo{animation:drop .9s calc(.45s + var(--k)*.16s) both}.lb{padding-top:18px}.lb>div{padding:0 4px}.lb .nm{font-size:19px}.lb .ro{margin-top:5px}.in .lb{animation:rise .7s .7s var(--e) both}
.wide .st,.wide .lb{grid-template-columns:repeat(4,1fr);max-width:1240px;margin:auto;padding:0 34px;gap:0 34px}.wide .bo img{height:340px}.wide .fr img{width:230px;height:290px}.wide .rw{padding-top:34px}.wide .lb{padding-top:22px}`],

    ['D · One big, then two small', (l) => l.map((p, i) => i % 3 ? small(p, i + 1) : big(p)).join(''), `
.ls{display:grid;grid-template-columns:1fr 1fr;gap:22px 12px}.bg{grid-column:1/-1;overflow:hidden;border-radius:26px}.bg .ph{height:min(118vw,calc(var(--H)*.68));border-radius:26px}.bg .ph img.cut{padding:18px 0 118px}.bg .ph img{transition:none}.in.bg .ph{animation:open 1.1s cubic-bezier(.65,0,.25,1) both}.in.bg .ph img{animation:zoom 1.6s var(--e) both}.cp{position:absolute;left:10px;right:10px;bottom:10px;z-index:2;padding:13px 12px 12px 18px;border-radius:20px;background:#FFFDF8f2;display:flex;justify-content:space-between;align-items:center;gap:10px}.cp .nm{font-size:24px}.cp .ro{display:grid;justify-items:end;gap:4px}.in .cp{animation:rise .8s .55s var(--e) both}
.it:not(.bg) .ph{height:min(56vw,300px);margin-bottom:10px}.it:not(.bg) .nm{font-size:19px}.it:not(.bg) .sc{font-size:13px}.it:not(.bg) .ro{margin-top:4px}.in:not(.bg){animation:rise .8s calc(var(--k)*.14s) var(--e) both}
.wide .ls{grid-auto-flow:dense;grid-template-columns:repeat(3,1fr);gap:26px 20px;max-width:1200px;margin:auto}.wide .bg{grid-column:span 2;grid-row:span 2}.wide .bg .ph{position:absolute;inset:0;height:100%}.wide .bg{min-height:620px}.wide .ls.even6 .bg:nth-child(6n+4){grid-column:2/4}.wide .cp{left:20px;right:20px;bottom:20px;padding:18px 20px 18px 26px}.wide .cp .nm{font-size:36px}.wide .cp .ro{display:flex;gap:20px}`],

    ['E · Swipe cards', (l) => `<div class="tr" tabindex="0" aria-label="Perfumes">${l.map(big).join('')}</div><p class="ct" aria-live="polite"></p>`, `
.ls{padding:0 0 20px;overflow:hidden}.tr{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:8px 9vw 26px;gap:12px;perspective:1100px}.bg{flex:0 0 82vw;scroll-snap-align:center;border-radius:28px;background:#FFFDF8;box-shadow:0 14px 26px #6b3c1a2b;transform:rotateY(calc(var(--d,0)*-26deg)) scale(calc(1 - var(--a,0)*.1));opacity:1!important}.bg .ph{height:calc(var(--H) - 392px);min-height:230px;border-radius:28px 28px 0 0}.ph img{transform:translateX(calc(var(--d,0)*-34px))}.cp{padding:14px 18px 18px}.cp .nm{font-size:28px}.cp .ro{margin-top:6px}.cp .pr{font-size:20px}.ct{text-align:center;font:500 22px/1 var(--serif)}
.wide .tr{padding:8px calc(50vw - 210px) 26px;gap:26px}.wide .bg{flex-basis:420px}.wide .bg .ph{height:calc(var(--H) - 400px)}`,
      (l) => { const t = q('.tr'), c = [...t.children]; let k = 0; const f = () => { if (!t.isConnected) return; const m = t.scrollLeft + t.clientWidth / 2; let b = 9; c.forEach((e, i) => { const x = cl((e.offsetLeft - t.offsetLeft + e.offsetWidth / 2 - m) / e.offsetWidth, -1, 1); e.style.setProperty('--d', x.toFixed(3)); e.style.setProperty('--a', Math.abs(x).toFixed(3)); if (Math.abs(x) < b) { b = Math.abs(x); k = i; } }); q('.ct').textContent = `${k + 1} / ${l.length}`; }; t.addEventListener('scroll', f, { passive: true });
        t.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); c[cl(k + s, 0, c.length - 1)].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } }); f(); return null; }],
  ];
  const keep = (css, v) => css.replace(/([^{}]+)(\{[^{}]*\})/g, (_, s, b) => s.trim().split(',').map((x) => v + (x.trim().startsWith('.wide') ? '' : ' ') + x.trim()).join(',') + b + '\n');
  $('looks').textContent = LOOKS.map(([, , css], i) => keep(css, '.v' + i)).join('');
  $('pick').innerHTML = LOOKS.map(([t], i) => `<option value="${i}">${t}</option>`).join('');

  const FAM = ['All', 'Citrus', 'Woody', 'Spicy', 'Sweet', 'Floral', 'Fruity', 'Fresh'];
  function list() {
    let l = P.filter((p) => (fam === 'All' || p.s.includes(fam)) && (!saved || wish.has(p.h))); if (sort !== 'Popular') l = [...l].sort((a, b) => (a.price - b.price) * (sort === 'Price, low to high' ? 1 : -1));
    stop?.(); stop = null; io?.disconnect(); const e = q('.ls'); e.className = 'ls' + (l.length % 3 === 0 || l.length > 5 ? ' even6' : '');
    e.innerHTML = l.length ? LOOKS[n][1](l, page.classList.contains('wide')) : '<p class="no">No perfume here yet. Try another scent.</p>'; q('.hd small').textContent = l.length;
    qa('.ch button').forEach((b) => { const on = b.textContent === fam; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const a = qa('.it,.rw'); if (calm) a.forEach((x) => x.classList.add('in')); else { io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { root: page, threshold: .08 }); a.forEach((x) => io.observe(x)); }
    if (l.length) stop = LOOKS[n][3]?.(l) || null;
  }
  function build(k) {
    n = (k + 5) % 5; page.className = `v${n}${page.clientWidth >= 800 ? ' wide' : ''}`; page.scrollTop = 0; $('pick').value = n;
    page.innerHTML = `<div class="head"><span class="m"></span><img src="img/logo.png" alt="d'eshme"><div class="g"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500"><path d="M6 7h12l1 13H5L6 7ZM9 7V6a3 3 0 0 1 6 0v1"/></svg><b></b></div></div>
      <div class="top"><div class="hd"><h1>Our perfumes<small></small></h1><button class="fb"><svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.700" fill="none"><path d="M1 5h16M1 13h16"/><circle cx="6" cy="5" r="2.200" fill="#FBF5EA"/><circle cx="12" cy="13" r="2.200" fill="#FBF5EA"/></svg>Filter</button></div><div class="ch">${FAM.map((f) => `<button>${f}</button>`).join('')}</div></div><div class="ls"></div>`;
    if (count) { q('.g b').textContent = count; q('.g b').classList.add('on'); } list();
  }
  const say = (t) => { const s = $('say'); s.textContent = t; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 1500); };
  $('sh').innerHTML = `<form><h2>Filter</h2>${['Popular', 'Price, low to high', 'Price, high to low'].map((t, i) => `<label>${t}<input type="radio" name="s" value="${t}" ${i ? '' : 'checked'}></label>`).join('')}<label>Only my wishlist<input type="checkbox" name="w"></label><button class="bt">Show perfumes</button></form>`;
  const sheet = (on) => { $('sh').classList.toggle('on', on); $('sh').inert = !on; }; sheet(false);
  $('sh').onclick = (e) => { if (e.target.id === 'sh') sheet(false); }; $('sh').firstChild.onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); sort = f.get('s'); saved = !!f.get('w'); sheet(false); page.scrollTop = 0; list(); };
  page.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('.fb')) return sheet(true); if (t.closest('.ch')) { fam = t.textContent; page.scrollTop = 0; list(); if (!calm) q('.ch .on').scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); return; }
    const w = t.dataset.w; if (w) { wish.has(w) ? wish.delete(w) : wish.add(w); const on = wish.has(w); t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); t.firstChild.textContent = on ? '♥' : '♡'; return say(on ? 'Saved to your wishlist' : 'Removed from your wishlist'); }
    if (t.dataset.add) { count++; const b = q('.g b'); b.textContent = count; b.classList.add('on'); const o = t.textContent; if (o !== '✓' && o !== 'Added') { t.classList.add('ok'); t.textContent = t.matches('.pl') ? '✓' : 'Added'; setTimeout(() => { t.classList.remove('ok'); t.textContent = o; }, 1300); } return say('Added to your bag'); }
    if ('open' in t.dataset) say('Opens the product page');
  });
  $('prev').onclick = () => build(n - 1); $('next').onclick = () => build(n + 1); $('again').onclick = () => build(n); $('pick').onchange = (e) => build(+e.target.value);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); if (e.target.id === 'pick' || $('sh').classList.contains('on')) return; if (e.key === 'ArrowRight') build(n + 1); if (e.key === 'ArrowLeft') build(n - 1); });
  addEventListener('resize', () => { if (page.classList.contains('wide') !== page.clientWidth >= 800) build(n); });
  build(0); window.shopDemo = { go: build };
}
