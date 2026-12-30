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
        ${o.occ && o.occ.length ? `<p class="sx-occ">Best for ${o.occ.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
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
    clearTimeout(st.t); clearTimeout(st.t2); el.classList.remove('sprayed'); void el.offsetWidth; el.classList.add('spraying', 'opened');
    const R = el.getBoundingClientRect(), b = el.querySelector('.sx-bottle').getBoundingClientRect(), W = R.width, H = R.height, dpr = Math.min(2, devicePixelRatio || 1);
    /* the nozzle sits just under the cap; one friend: the mist goes away from them and up, two: straight up between them */
    const two = el.classList.contains('two'), dir = 1, ang = -.32;
    const nx = b.left - R.left + b.width * .6, ny = b.top - R.top + b.height * .29;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';   /* fixed size: the box grows when the story opens, the mist must not stretch */ const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rgb = o.tint.match(/\w\w/g).map((h) => parseInt(h, 16));
    /* one soft puff, drawn once and stamped many times */
    if (!st.blob) {
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(.5, `rgba(${Math.min(255, rgb[0] + 120)},${Math.min(255, rgb[1] + 120)},${Math.min(255, rgb[2] + 120)},.16)`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); st.blob = c;
    }
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    /* two presses of the pump, each a fast, narrow jet of droplets that slows into a cloud */
    const puff = () => {
      if (calm) return;
      for (let f = 0; f < 10; f++) setTimeout(() => {
        for (let i = 0; i < 18; i++) {
          const a = ang + gauss() * .16, v = 5 + Math.random() * 9;
          st.parts.push({ x: nx, y: ny, vx: Math.cos(a) * v * (two ? 1 : dir), vy: Math.sin(a) * v, r: .6 + Math.random() * 1.2, life: 0, max: 95 + Math.random() * 60, s: Math.random() * 6.28, m: Math.random() < .3 });
        }
      }, f * 16);
    };
    puff(); st.t2 = setTimeout(puff, 430); const until = performance.now() + 700;
    cancelAnimationFrame(st.raf);
    const tick = () => {
      g.clearRect(0, 0, W, H); 
      st.parts = st.parts.filter((q) => q.life < q.max);
      for (const q of st.parts) {
        q.life++;
        const sp = Math.hypot(q.vx, q.vy);
        q.vx *= sp > 2 ? .885 : .955; q.vy *= sp > 2 ? .885 : .955;
        q.vy -= sp > 2 ? .01 : .012;                                   /* the mist drifts up softly */
        q.vx += Math.sin(q.s + q.life * .05) * .02; q.vy += Math.cos(q.s * 1.7 + q.life * .04) * .015;   /* and curls */
        if (sp <= 2.2 && q.m && !q.d) { q.d = 1; q.vx += gauss() * .9; q.vy += gauss() * .7; }       /* spreads out as it slows */
        q.x += q.vx; q.y += q.vy;
        const k = q.life / q.max, fade = k < .1 ? k / .1 : 1 - (k - .1) / .9;
        if (sp > 2.2) {                                                /* still a droplet: a short bright streak */
          g.strokeStyle = `rgba(255,255,255,${.5 * fade})`; g.lineWidth = q.r; g.beginPath(); g.moveTo(q.x - q.vx * .9, q.y - q.vy * .9); g.lineTo(q.x, q.y); g.stroke();
        } else if (!q.m) q.life = q.max;                               /* most droplets just vanish */
        else {                                                         /* the rest hang as a soft growing mist */
          q.r = Math.min(q.r + .38, 30); g.globalAlpha = .15 * fade * fade; g.drawImage(st.blob, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); g.globalAlpha = 1;
        }
      }
      g.globalCompositeOperation = 'source-over';
      if (st.parts.length || performance.now() < until) st.raf = requestAnimationFrame(tick);
    };
    tick();
    const x0 = nx + Math.cos(ang) * 60, y0 = ny + Math.sin(ang) * 60;

    /* the notes: their own pictures where there are some, else beads with the first letter */
    const box = el.querySelector('.sx-notes'), sr = box.getBoundingClientRect(); box.innerHTML = '';
    const list = (o.notes.length ? o.notes : o.fam.map((name) => ({ name }))).slice(0, 7);
    list.forEach((n, i) => {
      const d = document.createElement('span'); d.className = 'sx-note';
      d.innerHTML = (n.art ? `<img src="/deshme/img/notes/${n.art}0.webp" alt="">` : `<i>${esc(n.name[0])}</i>`) + `<b>${esc(n.name)}</b>`;
      box.append(d);
      const k = list.length > 1 ? i / (list.length - 1) : .5;
      const fx = Math.min(W - 40, Math.max(40, W / 2 + (k - .5) * (W - 90))), fy = Math.max(i % 2 ? 50 : 36, y0 - 70 - Math.sin(k * Math.PI) * 30 - Math.random() * 20);
      const sx = x0 - (sr.left - R.left), sy = y0 - (sr.top - R.top);
      d.style.left = sx + 'px'; d.style.top = sy + 'px';
      if (calm) { d.style.transform = `translate(${fx - x0}px,${fy - y0}px)`; d.style.opacity = 1; return; }
      d.animate([{ transform: 'translate(0,0) scale(.2) rotate(-40deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${fx - x0}px,${fy - y0}px) scale(1) rotate(${(Math.random() - .5) * 20}deg)`, opacity: 1 }],
        { duration: 1400, delay: 520 + i * 100, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'forwards' });
    });
    st.t = setTimeout(() => { el.classList.remove('spraying'); el.classList.add('sprayed', 'told'); }, calm ? 0 : 1700);
  }

  window.DeshmeSurprise = { mount };
})();
