/* Home hero: a week of moments, one perfume each (the idea: people don't buy notes, they ask "is it right for me?").
   Each moment takes the screen in turn; tap a day to hold it; add that one or take all six. Prices come from Admin. */
(function () {
  'use strict';
  const D = window.Deshme, root = document.getElementById('oh');
  if (!root || !D) return;
  const { esc, inr } = D, calm = D.calm;

  /* line signs, drawn big behind the bottle and small on the day buttons (24 × 24) */
  const SIGN = {
    case: '<rect pathLength="1" x="3" y="7.500" width="18" height="12.500" rx="2.500"/><path pathLength="1" d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500"/><path pathLength="1" d="M3 12.500h7.500M13.500 12.500H21"/><rect class="g" pathLength="1" x="10.500" y="11" width="3" height="3" rx=".800"/>',
    sun: '<circle pathLength="1" cx="12" cy="12" r="3.800"/><g class="r"><path pathLength="1" d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"/></g>',
    glass: '<g class="t"><path pathLength="1" d="M7 3h10l-.500 5.500a4.500 4.500 0 0 1-9 0z"/><path pathLength="1" d="M7.400 6.800h9.200"/><path pathLength="1" d="M12 13v7.500M8.500 20.500h7"/></g><path class="g" pathLength="1" d="M19.500 2.500v2M18.500 3.500h2"/>',
    heart: '<path class="t" pathLength="1" d="M12 20.500 4.900 13.500a4.600 4.600 0 0 1 6.500-6.500l.6.600.6-.6a4.600 4.600 0 0 1 6.500 6.500z"/><path class="g" pathLength="1" d="M19.500 3v2.400M18.300 4.200h2.400"/>',
    moon: '<path class="t" pathLength="1" d="M20 14.200A8 8 0 1 1 9.800 4a6.500 6.500 0 0 0 10.200 10.200z"/><path class="g" pathLength="1" d="M17 3l.600 1.500 1.500.6-1.500.6-.6 1.500-.6-1.500-1.500-.6 1.500-.6z"/>',
    cup: '<path pathLength="1" d="M4.500 10h11v4.500A4.500 4.500 0 0 1 11 19H9a4.500 4.500 0 0 1-4.500-4.500z"/><path pathLength="1" d="M15.500 11h1.200a2.400 2.400 0 0 1 0 4.800h-1.500"/><path pathLength="1" d="M3 21.500h15"/><g class="st"><path pathLength="1" d="M8 3.500c-.900 1 .900 1.900 0 3.200"/><path pathLength="1" d="M11.500 3.500c-.900 1 .900 1.900 0 3.200"/></g>',
    disco: '<path pathLength="1" d="M12 1.500v3.500"/><circle class="t" pathLength="1" cx="12" cy="13.500" r="7.500"/><path pathLength="1" d="M4.800 11h14.400M4.800 16h14.400M9.200 6.500c-1.500 4.500-1.500 9.500 0 14M14.800 6.500c1.500 4.500 1.500 9.500 0 14"/>',
    rings: '<circle pathLength="1" cx="9" cy="15" r="5"/><circle pathLength="1" cx="15" cy="15" r="5"/><path class="g" pathLength="1" d="M15 4.500l1.800 2-1.800 2.200-1.800-2.200z"/><path pathLength="1" d="M15 8.700V10"/>',
  };
  /* full-colour icons for the day buttons: one set of gradients, shared */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="ohLeather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A0672F"/><stop offset="1" stop-color="#5E3A1A"/></linearGradient>
    <linearGradient id="ohGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".5" stop-color="#E8B84A"/><stop offset="1" stop-color="#B8862F"/></linearGradient>
    <radialGradient id="ohSun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFF4B0"/><stop offset=".55" stop-color="#FFC53D"/><stop offset="1" stop-color="#FF8A1C"/></radialGradient>
    <linearGradient id="ohWine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0245E"/><stop offset="1" stop-color="#7A0C2E"/></linearGradient>
    <linearGradient id="ohHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FA8"/><stop offset=".5" stop-color="#FF3D6A"/><stop offset="1" stop-color="#C8103A"/></linearGradient>
    <linearGradient id="ohMoon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C4"/><stop offset="1" stop-color="#F2B92E"/></linearGradient>
    <linearGradient id="ohGem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#BDEBFF"/><stop offset="1" stop-color="#5CC2F0"/></linearGradient>
    <linearGradient id="ohDisco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F1FF"/><stop offset=".5" stop-color="#B9A8E0"/><stop offset="1" stop-color="#6E5AA8"/></linearGradient>
    <linearGradient id="ohCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E9DCCB"/></linearGradient>
  </defs></svg>`;
  const ICON = {
    case: '<path d="M8.600 7.500V5.800A2 2 0 0 1 10.600 3.800h2.800a2 2 0 0 1 2 2v1.700" fill="none" stroke="#5E3A1A" stroke-width="1.700"/><rect x="2.500" y="7.500" width="19" height="13" rx="2.600" fill="url(#ohLeather)"/><rect x="2.500" y="12" width="19" height="1.700" fill="#4A2C12"/><rect x="4.200" y="9" width="6" height="1.100" rx=".550" fill="#fff" opacity=".28"/><rect class="g" x="10.200" y="10.800" width="3.600" height="4" rx=".900" fill="url(#ohGold)" stroke="#8A6220" stroke-width=".4"/>',
    sun: '<g class="r" stroke="#FFB31A" stroke-width="2" stroke-linecap="round"><path d="M12 1.800v2.400M12 19.800v2.400M1.800 12h2.400M19.800 12h2.400M4.800 4.800l1.700 1.700M17.500 17.500l1.700 1.700M4.800 19.200l1.700-1.700M17.500 6.500l1.700-1.700"/></g><circle cx="12" cy="12" r="4.900" fill="url(#ohSun)"/><circle cx="10.300" cy="10.300" r="1.400" fill="#fff" opacity=".55"/>',
    glass: '<g class="t"><path d="M6.300 2.800h11.400l-.6 5.800a5.100 5.100 0 0 1-10.200 0z" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-opacity=".85" stroke-width=".8"/><path d="M6.900 6.800h10.200l-.3 2a4.800 4.800 0 0 1-9.600 0z" fill="url(#ohWine)"/><path d="M8.200 3.800l.3 3.600" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/><rect x="11.300" y="13.500" width="1.400" height="6.300" rx=".500" fill="#F1ECF7"/><ellipse cx="12" cy="20.300" rx="4.200" ry="1.200" fill="#F1ECF7"/></g><path class="g" d="M20 1.500l.5 1.300 1.300.5-1.300.5-.5 1.300-.5-1.300-1.300-.5 1.300-.5z" fill="url(#ohGold)"/>',
    heart: '<path class="t" d="M12 21 4.600 13.700a4.900 4.900 0 0 1 6.900-6.900l.5.500.5-.5a4.900 4.900 0 0 1 6.900 6.900z" fill="url(#ohHeart)"/><ellipse cx="8.400" cy="10" rx="1.900" ry="1.200" transform="rotate(-40 8.400 10)" fill="#fff" opacity=".55"/><path class="g" d="M19.800 1.800l.5 1.300 1.300.5-1.300.5-.5 1.300-.5-1.300-1.300-.5 1.300-.5z" fill="url(#ohGold)"/>',
    moon: '<path class="t" d="M20.400 14.400A8.500 8.500 0 1 1 9.600 3.600a6.900 6.900 0 0 0 10.800 10.800z" fill="url(#ohMoon)"/><circle cx="8.200" cy="13.500" r="1.200" fill="#E0A82A" opacity=".45"/><circle cx="11.500" cy="17.300" r=".800" fill="#E0A82A" opacity=".45"/><path class="g" d="M17.300 2.200l.8 1.900 1.900.8-1.900.8-.8 1.900-.8-1.900-1.900-.8 1.900-.8z" fill="#FFE27A"/>',
    cup: '<g class="st" fill="none" stroke="#C4AE93" stroke-width="1.300" stroke-linecap="round"><path d="M8.500 2.500c-.9 1 .9 1.900 0 3.200"/><path d="M12 2.500c-.9 1 .9 1.900 0 3.200"/></g><ellipse cx="10.800" cy="20.700" rx="8" ry="1.500" fill="#EADCC8"/><path d="M15.500 10.600h1.500a2.700 2.700 0 0 1 0 5.400h-1.800" fill="none" stroke="#fff" stroke-width="1.700"/><path d="M4.200 8.800h12.300v5.300A5 5 0 0 1 11.500 19h-2.300a5 5 0 0 1-5-5z" fill="url(#ohCup)"/><ellipse cx="10.350" cy="8.900" rx="6.150" ry="1.300" fill="#6F4327"/><rect x="5.600" y="11" width="1.200" height="4.500" rx=".600" fill="#fff" opacity=".8"/>',
    disco: '<path d="M12 1v4" stroke="#D9C9E8" stroke-width="1.200"/><circle cx="12" cy="13.500" r="8" fill="url(#ohDisco)"/><path d="M4.500 11h15M4.300 14.500h15.400M5.500 18h13M9 6.200c-1.600 4.500-1.600 10 0 14.600M15 6.200c1.600 4.500 1.600 10 0 14.600M12 5.500v16" stroke="#fff" stroke-opacity=".55" stroke-width=".7" fill="none"/><rect x="8" y="9.200" width="3" height="2.600" fill="#fff" opacity=".8"/><path class="g" d="M20.500 3l.6 1.500 1.500.6-1.500.6-.6 1.500-.6-1.500-1.500-.6 1.500-.6z" fill="url(#ohGold)"/>',
    rings: '<circle cx="9" cy="15" r="5.100" fill="none" stroke="url(#ohGold)" stroke-width="2.100"/><circle cx="15" cy="15" r="5.100" fill="none" stroke="url(#ohGold)" stroke-width="2.100"/><path d="M15 8.600v1.400" stroke="#B8862F" stroke-width="1.400"/><path class="g" d="M15 3.300l2.300 2.500-2.300 2.900-2.300-2.900z" fill="url(#ohGem)" stroke="#fff" stroke-width=".5"/>',
  };
  /* the little things that float up */
  const FX = {
    heart: 'M12 21s-8-4.900-8-11A4.600 4.600 0 0 1 12 7.300 4.600 4.600 0 0 1 20 10c0 6.100-8 11-8 11z',
    star: 'M12 2l2.400 7.400H22l-6.200 4.500 2.400 7.400L12 16.800l-6.200 4.500 2.400-7.400L2 9.400h7.600z',
    spark: 'M12 1c.8 6.200 4.800 10.200 11 11-6.200.8-10.200 4.800-11 11-.8-6.200-4.800-10.200-11-11 6.200-.8 10.200-4.800 11-11z',
    dot: 'M12 4a8 8 0 1 0 .01 0z',
    leaf: 'M4 20C4 10 10 4 20 4c0 10-6 16-16 16z',
    confetti: 'M7 4h10v16H7z',
    petal: 'M12 1.500C17 6 18 13 12 22.500 6 13 7 6 12 1.500z',
  };
  const WEEK = [
    { what: 'Office', sign: 'case', scene: 'city', fx: { k: ['bubble', 'spark'], c: ['#FFFFFF'], n: 10 }, q: 'Big <em>meeting?</em>', h: 'emerald-woods', img: 'emerald', name: 'Emerald Woods', why: 'Fresh, clean and sure of itself.', c: ['#62C894', '#0A3A25'], price: 849 },
    { what: 'Everyday', sign: 'sun', scene: 'sun', fx: { k: ['bubble', 'bubble', 'spark'], c: ['#FFFFFF'], n: 14 }, q: 'Just another <em>day?</em>', h: 'azure-citrus', img: 'azure', name: 'Azure Citrus', why: 'Bright and zesty, it makes any day better.', c: ['#74B6F4', '#0B285A'], price: 749 },
    { what: 'Date night', sign: 'heart', scene: 'candle', fx: { k: ['heart', 'heart', 'spark'], c: ['#FF5C85', '#FFB3C6', '#FFFFFF'], n: 16 }, q: 'Date <em>night?</em>', h: 'velvet-orchid', img: 'violet', name: 'Velvet Orchid', why: 'Soft and sweet, made for up close.', c: ['#B886EE', '#2C1152'], price: 849 },
    { what: 'Party', sign: 'disco', scene: 'party', fx: { k: ['confetti', 'confetti', 'spark'], c: ['#FFD54F', '#FF5C85', '#6FD3FF', '#B8F28A', '#FFFFFF'], n: 26, fall: true }, q: 'Party <em>tonight?</em>', h: 'ruby-spice', img: 'ruby', name: 'Ruby Spice', why: 'Fruity with a little fire, made for late.', c: ['#F2646E', '#4E0A13'], price: 799 },
    { what: 'Cozy day', sign: 'cup', scene: 'lights', fx: { k: ['dot', 'dot', 'spark'], c: ['#FFE2A8', '#FFFFFF'], n: 14 }, q: 'Cozy <em>day in?</em>', h: 'golden-vanilla', img: 'golden', name: 'Golden Vanilla', why: 'Warm and cosy, like a hug.', c: ['#F4BE5E', '#6E3B0C'], price: 899 },
    { what: 'Wedding', sign: 'rings', scene: 'fairy', fx: { k: ['petal', 'petal', 'spark'], c: ['#FF9A1F', '#FFC233', '#FFE9A8'], n: 22, fall: true }, q: 'Wedding <em>guest?</em>', h: 'copy-of-desmi-royal-oud', img: 'clear', oud: true, name: 'Royal Oud', why: 'Rich and deep. Everyone will ask.', c: ['#C99258', '#241207'], price: 1499 },
  ];
  WEEK.forEach((w) => { w.day = w.what; });
  window.deshmeWeek = WEEK;
  const SET = 2500, STEP = 4600;
  const week = root.querySelector('.oh-week'), stage = root.querySelector('.oh-stage'), fx = root.querySelector('.oh-fx'), say = root.querySelector('.oh-say'), cv = root.querySelector('.oh-mist');
  root.style.setProperty('--t', STEP + 'ms');
  week.innerHTML = WEEK.map((w, i) => `<li><button type="button" data-i="${i}" data-s="${w.sign}" style="animation-delay:${.9 + i * .07}s"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[w.sign]}</svg><span>${w.what}</span></button></li>`).join('');
  root.querySelector('.oh-minis').innerHTML = WEEK.map((w) => `<img src="/deshme/img/bottles/${w.img}.webp" alt=""${w.oud ? ' class="oud"' : w.noir ? ' class="noir"' : ''}>`).join('');
  root.insertAdjacentHTML('afterbegin', DEFS);
  const days = [...week.querySelectorAll('button')];
  const prod = {};
  let cur = -1, timer = 0, hold = false;

  function floaters(w) {
    fx.innerHTML = '';
    if (calm) return;
    const o = w.fx, n = Math.round(o.n * (innerWidth < 960 ? 1 : 1.4)), H = stage.clientHeight;
    for (let k = 0; k < n; k++) {
      const shape = o.k[k % o.k.length], col = o.c[k % o.c.length];
      const sz = shape === 'bubble' ? 8 + Math.random() * 20 : shape === 'confetti' ? 7 + Math.random() * 6 : shape === 'petal' ? 10 + Math.random() * 8 : shape === 'dot' ? 4 + Math.random() * 5 : 9 + Math.random() * 10;
      const body = shape === 'bubble' ? '<circle cx="12" cy="12" r="10.500"/><ellipse class="hi" cx="8.500" cy="8" rx="3" ry="1.800" transform="rotate(-35 8.500 8)"/>' : `<path d="${FX[shape]}"/>`;
      fx.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 24 24" class="${shape === 'bubble' ? 'bub' : ''}${o.fall ? ' fall' : ''}" style="left:${3 + Math.random() * 94}%;--s:${sz}px;--d:${(o.fall ? 3.500 : 5) + Math.random() * 4}s;--w:${(k < n / 2 ? k * .1 : -Math.random() * 6).toFixed(2)}s;--x:${Math.round((Math.random() - .5) * 90)}px;--h:${Math.round(H * (.75 + Math.random() * .4))}px;--r:${Math.round((Math.random() - .5) * (o.fall ? 720 : 120))}deg;--o:${shape === 'dot' ? .7 : .95};--f:${col}">${body}</svg>`);
    }
  }

  /* each moment's little world, inside the glass */
  const rnd = (a, b) => a + Math.random() * (b - a);
  function scene(w) {
    let h = '';
    if (w.scene === 'city') {
      let x = 0, b = '';
      while (x < 100) { const bw = rnd(9, 16), bh = rnd(18, 50); b += `<rect x="${x}" y="${60 - bh}" width="${bw - 1.500}" height="${bh}" fill="rgba(255,255,255,.16)"/>`;
        for (let wy = 60 - bh + 3; wy < 57; wy += 4.500) for (let wx = x + 2; wx < x + bw - 3; wx += 3.500) if (Math.random() < .45) b += `<rect class="win" x="${wx}" y="${wy}" width="1.600" height="2" style="animation-delay:${rnd(-6, 0).toFixed(2)}s;animation-duration:${rnd(3, 7).toFixed(1)}s"/>`;
        x += bw; }
      h = `<svg class="sc-city" viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice">${b}</svg>`;
    } else if (w.scene === 'sun') {
      h = '<i class="sc-rays"></i><i class="sc-sun"></i><i class="sc-cloud"></i><i class="sc-cloud c2"></i>';
    } else if (w.scene === 'candle') {
      h = '<i class="sc-bokeh"></i>' + [18, 82].map((l, k) => `<span class="sc-candle" style="left:${l}%;--ch:${k ? 16 : 22}%"><i class="fl"></i></span>`).join('');
    } else if (w.scene === 'party') {
      h = '<i class="sc-beam b1"></i><i class="sc-beam b2"></i><i class="sc-beam b3"></i><i class="sc-ball"></i>';
    } else if (w.scene === 'lights') {
      let b = ''; for (let k = 0; k <= 8; k++) { const t = k / 8, x = 4 + t * 92, y = 8 + Math.sin(t * Math.PI) * 14; b += `<circle class="bulb" cx="${x}" cy="${y + 2.500}" r="2.200" style="animation-delay:${(k * .35).toFixed(2)}s"/>`; }
      h = `<svg class="sc-lights" viewBox="0 0 100 40"><path d="M4 8 Q50 36 96 8" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".6"/>${b}</svg><i class="sc-glow"></i>`;
    } else if (w.scene === 'fairy') {
      let b = ''; for (let k = 0; k < 9; k++) { const x = 6 + k * 11; const len = rnd(30, 62); b += `<path d="M${x} 0V${len}" stroke="rgba(255,240,200,.28)" stroke-width=".35"/>`; for (let y = 4; y < len; y += 6) b += `<circle class="fa" cx="${x}" cy="${y}" r=".9" style="animation-delay:${rnd(-3, 0).toFixed(2)}s"/>`; }
      h = `<svg class="sc-fairy" viewBox="0 0 100 100" preserveAspectRatio="none">${b}</svg>`;
    }
    const old = stage.querySelector('.oh-scene:not(.out)'); if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 700); }
    stage.insertAdjacentHTML('afterbegin', `<div class="oh-scene" data-sc="${w.scene}" aria-hidden="true">${h}</div>`);
  }
  function show(i) {
    if (i === cur) return;
    const w = WEEK[i];
    stage.querySelectorAll('.oh-b:not(.out)').forEach((el) => { el.classList.add('out'); setTimeout(() => el.remove(), 600); });
    scene(w);
    const b = document.createElement('button');
    b.type = 'button'; b.className = `oh-b in${w.oud ? ' oud' : ''}${w.noir ? ' noir' : ''}`; b.setAttribute('aria-label', `Spray ${w.name}`);
    b.innerHTML = `<img src="/deshme/img/bottles/${w.img}.webp" alt="${esc(w.name)}">`;
    stage.insertBefore(b, cv);
    root.style.setProperty('--c1', w.c[0]); root.style.setProperty('--c2', w.c[1]);
    days.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-pressed', k === i); });
    cur = i; paintSay(); floaters(w);
    root.dataset.i = i; document.dispatchEvent(new CustomEvent('deshme:moment', { detail: w }));
    setTimeout(() => mist(b), 1000);
  }
  function paintSay() {
    const w = WEEK[cur], p = prod[w.h], price = p ? D.mainVariant(p).price : w.price, url = p ? p.url : '/collections/all';
    const canAdd = p && !p.soon && D.inStock(p);
    say.innerHTML = `<h2>${w.q}</h2><p>Wear <b>${esc(w.name)}</b>. ${esc(w.why)}</p><div class="oh-act">${canAdd ? `<button type="button" class="oh-add">Add to bag · ${inr(price)}</button>` : `<a class="oh-add" href="${esc(url)}">Shop · ${inr(price)}</a>`}<a class="oh-view" href="${esc(url)}">View</a></div><small class="oh-trust">Cash on delivery · 7-day returns · Free shipping over ₹999</small>`;
    say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
    const add = say.querySelector('button.oh-add');
    if (add) add.onclick = () => { add.disabled = true; D.add(D.mainVariant(p).id, 1, add).then((ok) => { add.disabled = false; if (ok) D.openBag(); }); };
  }
  function next() { clearTimeout(timer); if (hold || calm) return; timer = setTimeout(() => { if (!root.classList.contains('away')) show((cur + 1) % WEEK.length); next(); }, STEP); }

  function mist(el, power = .7) {
    if (calm || !el.isConnected) return;
    const R = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = R.width * dpr; cv.height = R.height * dpr; cv.style.width = R.width + 'px'; cv.style.height = R.height + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x0 = r.left - R.left + r.width * .62, y0 = r.top - R.top + r.height * .29, ps = [];
    for (let i = 0; i < 110 * power; i++) { const a = -.4 + (Math.random() - .5) * .5, v = 3 + Math.random() * 7; ps.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .8, l: 0, m: 60 + Math.random() * 50 }); }
    const tick = () => {
      g.clearRect(0, 0, R.width, R.height);
      for (const q of ps) {
        q.l++; const s = Math.hypot(q.vx, q.vy), k = s > 2 ? .88 : .955; q.vx *= k; q.vy = q.vy * k - .014; q.x += q.vx; q.y += q.vy;
        const f = Math.max(0, 1 - q.l / q.m);
        if (s > 2) { g.strokeStyle = `rgba(255,255,255,${.8 * f})`; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x - q.vx, q.y - q.vy); g.lineTo(q.x, q.y); g.stroke(); }
        else { q.r = Math.min(q.r + .45, 18); g.fillStyle = `rgba(255,255,255,${.1 * f * f})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill(); }
      }
      if (ps.some((q) => q.l < q.m)) requestAnimationFrame(tick); else g.clearRect(0, 0, R.width, R.height);
    };
    tick();
  }

  week.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    hold = true; root.classList.add('hold'); clearTimeout(timer); show(+t.dataset.i);
    clearTimeout(root._let); root._let = setTimeout(() => { hold = false; root.classList.remove('hold'); next(); }, 10000);
  });
  stage.addEventListener('click', (e) => { const b = e.target.closest('.oh-b'); if (b) mist(b, 1.2); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else next(); });
  const head = document.getElementById('siteHeader');
  const measure = () => head && root.style.setProperty('--hh', head.offsetHeight + 'px');
  measure(); addEventListener('resize', measure);

  D.load().then((data) => {
    let worth = 0;
    WEEK.forEach((w) => { const p = data.products.find((x) => x.handle === w.h); if (p) prod[w.h] = p; worth += p ? D.mainVariant(p).price : w.price; });
    const combo = data.products.find((x) => /\b(combo|bundle|gift ?set|set of 6|set of six|discovery set)\b/i.test([x.title, ...x.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : SET, link = root.querySelector('.oh-set');
    root.querySelector('.oh-set-t').innerHTML = `<b>All 6, one for every moment</b>${inr(set)}${worth > set ? ` <s>${inr(worth)}</s> · save ${inr(worth - set)}` : ''}`;
    link.href = '#obSet';
    link.onclick = (e) => { const t = document.getElementById('obSet'); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); };
    if (cur >= 0) paintSay();
  });

  show(0);
  next();
})();
