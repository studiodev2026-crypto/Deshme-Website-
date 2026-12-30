/* The surprise box in the product page details. A little friend (a boy for him, a girl for her, both for unisex) stands
   with the bottle. Tap: the kid presses it, it sprays, the notes fly out of the mist, and the scent's story opens below.
   window.DeshmeSurprise.mount(box, { p, who, tint, art, notes, fam, lead, price, add }); .spray() plays it from elsewhere. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ACC = { Citrus: '#E8C238', Fruity: '#E8605A', Spicy: '#C4532C', Floral: '#E58FB5', Woody: '#8B6141', Fresh: '#4DB6A2', Sweet: '#D99A52' };

  /* a small, round, smiling kid. g: 'boy' or 'girl'. The raised arm holds the bottle. */
  function kid(g, tint) {
    const skin = '#FFD7B5', hair = g === 'girl' ? '#4A2A1A' : '#2E1D14';
    const body = g === 'girl'
      ? `<path d="M58 128Q80 118 102 128L122 192Q80 202 38 192Z" fill="${tint}"/><path d="M58 128Q80 118 102 128L104 140Q80 132 56 140Z" fill="#fff" opacity=".35"/>`
      : `<path d="M52 130Q80 118 108 130L111 190Q80 196 49 190Z" fill="${tint}"/><path d="M70 124L80 140L90 124" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    const top = g === 'girl'
      ? `<circle cx="30" cy="66" r="17" fill="${hair}"/><circle cx="130" cy="66" r="17" fill="${hair}"/><path d="M34 74Q30 26 80 24Q130 26 126 74Q120 50 98 46Q84 58 62 52Q44 54 34 74Z" fill="${hair}"/>
         <path d="M112 34l14-8-2 14zM112 34l-2-15 13 7z" fill="${tint}"/><circle cx="114" cy="33" r="4" fill="${tint}"/>`
      : `<path d="M34 76Q30 26 80 24Q130 26 126 76Q122 54 104 50Q98 58 82 54Q86 46 78 44Q70 56 50 56Q40 62 34 76Z" fill="${hair}"/>`;
    return `<svg class="sx-kid" viewBox="0 0 160 230" aria-hidden="true">
      <ellipse cx="80" cy="222" rx="44" ry="6" fill="#000" opacity=".12"/>
      <rect x="63" y="184" width="13" height="30" rx="6" fill="#3A2B22"/><rect x="84" y="184" width="13" height="30" rx="6" fill="#3A2B22"/>
      <ellipse cx="68" cy="216" rx="12" ry="6" fill="#2B2118"/><ellipse cx="92" cy="216" rx="12" ry="6" fill="#2B2118"/>
      ${body}
      <path d="M56 140Q42 160 46 178" fill="none" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>
      <g class="sx-arm"><path d="M104 138Q124 128 130 106" fill="none" stroke="${skin}" stroke-width="12" stroke-linecap="round"/><circle cx="130" cy="104" r="8" fill="${skin}"/></g>
      <g class="sx-head">
        <circle cx="34" cy="84" r="9" fill="${skin}"/><circle cx="126" cy="84" r="9" fill="${skin}"/>
        <circle cx="80" cy="78" r="46" fill="${skin}"/>${top}
        <g class="sx-open"><ellipse cx="64" cy="86" rx="6" ry="7.500" fill="#2B2118"/><ellipse cx="96" cy="86" rx="6" ry="7.500" fill="#2B2118"/><circle cx="66" cy="83" r="2.200" fill="#fff"/><circle cx="98" cy="83" r="2.200" fill="#fff"/></g>
        <g class="sx-shut" fill="none" stroke="#2B2118" stroke-width="3" stroke-linecap="round"><path d="M57 88Q64 81 71 88"/><path d="M89 88Q96 81 103 88"/></g>
        <ellipse cx="54" cy="100" rx="8" ry="5" fill="#FF8FA0" opacity=".55"/><ellipse cx="106" cy="100" rx="8" ry="5" fill="#FF8FA0" opacity=".55"/>
        <path class="sx-smile" d="M71 101Q80 110 89 101" fill="none" stroke="#2B2118" stroke-width="3" stroke-linecap="round"/>
        <ellipse class="sx-ooh" cx="80" cy="104" rx="5" ry="6" fill="#8A3A2A"/>
      </g></svg>`;
  }

  function mount(host, o) {
    const p = o.p, kids = o.who === 'unisex' ? ['boy', 'girl'] : [o.who === 'her' ? 'girl' : 'boy'];
    const bottle = o.art ? `/deshme/img/bottles/${o.art}.webp` : (p.images[0]?.src || '/deshme/img/bottles/clear.webp');
    const fam = o.fam.length ? o.fam : ['Fresh'];
    const el = document.createElement('div'); el.className = 'sx' + (kids.length > 1 ? ' two' : ''); el.style.setProperty('--tint', o.tint);
    el.innerHTML = `<canvas class="sx-mist" aria-hidden="true"></canvas>
      <div class="sx-stage">
        <div class="sx-k sx-k1">${kid(kids[0], o.tint)}</div><img class="sx-bottle" src="${bottle}" alt="">${kids[1] ? `<div class="sx-k sx-k2">${kid(kids[1], o.tint)}</div>` : ''}
        <div class="sx-notes" aria-hidden="true"></div>
      </div>
      <button type="button" class="sx-tap"><i>✦</i><span>Tap to spray</span></button>
      <div class="sx-card" aria-live="polite">
        <small>${{ her: 'For her', him: 'For him', unisex: 'For him and her' }[o.who]}</small>
        <h3>${esc(p.title)}</h3>
        ${o.lead ? `<p class="sx-lead">${esc(o.lead)}</p>` : ''}
        <div class="sx-acc">${fam.map((f, i) => `<div style="--w:${Math.max(42, 100 - i * 17)}%;--c:${ACC[f] || o.tint};--i:${i}"><span>${esc(f)}</span></div>`).join('')}</div>
        ${o.notes.length ? `<p class="sx-nl">${o.notes.slice(0, 8).map((n) => esc(n.name)).join(' · ')}</p>` : ''}
        ${o.add ? `<div class="sx-do"><button type="button" class="sx-add">Add to bag · ${o.price}</button></div>` : ''}
      </div>`;
    host.replaceChildren(el);
    const st = { el, cv: el.querySelector('canvas'), raf: 0, parts: [], t: 0, o };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.sx-add');
      if (b) { b.disabled = true; o.add(b).then(() => { b.disabled = false; }); }
      else if (e.target.closest('.sx-tap,.sx-bottle,.sx-kid')) spray(st);
    });
    return { spray: () => spray(st) };
  }

  /* mist from the nozzle, notes flying out, the kids smell it and smile, then the story opens */
  function spray(st) {
    const { el, cv, o } = st;
    clearTimeout(st.t); el.classList.remove('sprayed'); void el.offsetWidth; el.classList.add('spraying', 'opened');
    const R = el.getBoundingClientRect(), b = el.querySelector('.sx-bottle').getBoundingClientRect();
    const x0 = b.left - R.left + b.width / 2, y0 = b.top - R.top + b.height * .18, W = R.width, H = R.height, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rgb = o.tint.match(/\w\w/g).map((h) => parseInt(h, 16));
    if (!calm) for (let i = 0; i < 150; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 1.8 + Math.random() * 4.2;
      st.parts.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 6, life: 0, max: 60 + Math.random() * 60, w: Math.random() < .5 });
    }
    cancelAnimationFrame(st.raf);
    const tick = () => {
      g.clearRect(0, 0, W, H);
      st.parts = st.parts.filter((q) => q.life < q.max);
      for (const q of st.parts) {
        q.life++; q.x += q.vx; q.y += q.vy; q.vx *= .965; q.vy = q.vy * .965 - .012; q.r += .2;
        const a = (1 - q.life / q.max) * .55;
        g.fillStyle = q.w ? `rgba(255,255,255,${a})` : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * .5})`;
        g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill();
      }
      if (st.parts.length) st.raf = requestAnimationFrame(tick);
    };
    tick();

    /* the notes: their own pictures where there are some, else beads with the first letter */
    const box = el.querySelector('.sx-notes'), sr = box.getBoundingClientRect(); box.innerHTML = '';
    const list = (o.notes.length ? o.notes : o.fam.map((name) => ({ name }))).slice(0, 7);
    list.forEach((n, i) => {
      const d = document.createElement('span'); d.className = 'sx-note';
      d.innerHTML = (n.art ? `<img src="/deshme/img/notes/${n.art}0.webp" alt="">` : `<i>${esc(n.name[0])}</i>`) + `<b>${esc(n.name)}</b>`;
      box.append(d);
      const k = list.length > 1 ? i / (list.length - 1) : .5;
      const fx = Math.min(W - 40, Math.max(40, x0 + (k - .5) * (W - 90))), fy = Math.max(i % 2 ? 50 : 36, y0 - 70 - Math.sin(k * Math.PI) * 30 - Math.random() * 20);
      const sx = x0 - (sr.left - R.left), sy = y0 - (sr.top - R.top);
      d.style.left = sx + 'px'; d.style.top = sy + 'px';
      if (calm) { d.style.transform = `translate(${fx - x0}px,${fy - y0}px)`; d.style.opacity = 1; return; }
      d.animate([{ transform: 'translate(0,0) scale(.2) rotate(-40deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${fx - x0}px,${fy - y0}px) scale(1) rotate(${(Math.random() - .5) * 20}deg)`, opacity: 1 }],
        { duration: 1300, delay: 200 + i * 100, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'forwards' });
    });
    st.t = setTimeout(() => { el.classList.remove('spraying'); el.classList.add('sprayed'); }, calm ? 0 : 1400);
  }

  window.DeshmeSurprise = { mount };
})();
