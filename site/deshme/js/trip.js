/* The bottle's trip down the home page. The bottle in the hero's window (the moment showing, or the one the customer
   picked) falls out of it as the page scrolls, stands beside its stories, then drops into the box below and becomes
   the seven. Stories are that perfume's moment, how to wear it, its notes, its real reviews (Admin > Reviews) and a
   card asking for one: nothing here is a review unless a customer wrote it. */
(function () {
  'use strict';
  const D = window.Deshme, hero = document.getElementById('oh'), os = document.getElementById('osStories'), ob = document.getElementById('obSet');
  if (!D || !hero || !os || !ob || !window.deshmeWeek) return;
  const WEEK = window.deshmeWeek, { esc, inr } = D, calm = D.calm;
  const cls = (x) => (x.oud ? 'oud' : x.noir ? 'noir' : '');
  const src = (x) => `/deshme/img/bottles/${x.img}.webp`;
  const STORY = {
    'emerald-woods': ['Monday, 9:58. You walk into the room and it <em>already feels like a good day.</em>', 'Two sprays on the neck before you leave home. Fresh, not loud.'],
    'azure-citrus': ['A regular Tuesday. Someone at the next desk asks <em>what smells so fresh.</em>', 'One spray on the neck, one on the wrist. Top up after lunch if you like.'],
    'desmi-midnight-noir': ['Dinner runs late. The talk is good, and so is <em>the way you smell.</em>', 'Two sprays on the neck, one on the chest. Made for the evening.'],
    'velvet-orchid': ['First date. You lean in to say something, and <em>they lean in too.</em>', 'One spray behind each ear and one on the wrist. Up close is the point.'],
    'ruby-spice': ['Saturday, midnight. The music is loud, and <em>you still get noticed.</em>', 'Two sprays on the neck and one on your clothes, then go.'],
    'golden-vanilla': ['Sunday, slow. Chai, a blanket, nowhere to be. <em>It smells like home.</em>', 'One spray on the wrist and one on your scarf. Warm and easy.'],
    'copy-of-desmi-royal-oud': ['The wedding. Everyone is dressed up, and someone asks <em>what you are wearing.</em>', 'One spray on the neck is enough. Oud is rich, a little goes a long way.'],
  };
  const IC = {
    moment: '<svg viewBox="0 0 24 24"><path d="M12 2l2.400 7.400H22l-6.200 4.500 2.400 7.400L12 16.800l-6.200 4.500 2.400-7.400L2 9.400h7.600z"/></svg>',
    wear: '<svg viewBox="0 0 24 24"><path d="M9 3h6v4H9zM7 7h10v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path d="M15 4.500h4"/></svg>',
    notes: '<svg viewBox="0 0 24 24"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z"/><path d="M4 20 14 10"/></svg>',
    review: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 1 3 6.200L3 20l1.600-4.400A7.900 7.900 0 0 1 4 12z"/></svg>',
  };

  let w = WEEK[+hero.dataset.i || 0], prod = {}, reviews = [];
  if (calm) document.documentElement.classList.add('bx-calm');

  /* ---------- the box ---------- */
  const tray = ob.querySelector('.ob-tray');
  tray.innerHTML = WEEK.map((x) => `<a class="ob-slot" href="/collections/all" data-h="${x.h}"><img src="${src(x)}" alt="${esc(x.name)}" class="${cls(x)}"><small>${x.day}</small><span>${esc(x.name)}</span></a>`).join('');
  const slots = [...tray.querySelectorAll('img')];

  /* ---------- the stories ---------- */
  const card = os.querySelector('.os-card'), nav = os.querySelector('.os-nav'), simg = os.querySelector('.os-slot img');
  let list = [], ci = 0, ct = 0, seen = false;
  function build() {
    const p = prod[w.h], st = STORY[w.h] || ['', ''], d = (p && p.details) || {};
    const mine = reviews.filter((r) => p && r.product && r.product.toLowerCase().includes(w.name.toLowerCase()));
    list = [
      `<span class="os-tag">${IC.moment}${esc(w.what)}</span><blockquote>${st[0]}</blockquote><p>${esc(w.why)}</p>`,
      `<span class="os-tag">${IC.wear}How to wear it</span><blockquote>${esc(st[1])}</blockquote><p>Spray on skin from a hand's length away. Don't rub it in.</p>`,
    ];
    const tiers = [['Top', d.top_notes], ['Heart', d.heart_notes], ['Base', d.base_notes]].filter((x) => Array.isArray(x[1]) && x[1].length);
    if (tiers.length) list.push(`<span class="os-tag">${IC.notes}What's inside</span><ul class="os-notes">${tiers.map(([k, v]) => `<li><b>${k}</b><span>${esc(v.join(', '))}</span></li>`).join('')}</ul>`);
    mine.slice(0, 4).forEach((r) => list.push(`<span class="os-tag">${IC.review}Customer review</span><span class="os-stars" aria-label="${r.rating} out of 5">${'★'.repeat(Math.round(r.rating))}${'☆'.repeat(5 - Math.round(r.rating))}</span><blockquote>${esc(r.text.length > 180 ? r.text.slice(0, 179) + '…' : r.text)}</blockquote><div class="os-who">${esc(r.author)} <small>${r.verified ? '· Verified buyer' : ''}</small></div>`));
    list.push(`<span class="os-tag">${IC.review}Your story</span><blockquote>${mine.length ? `Wore ${esc(w.name)} too? <em>Tell us how it went.</em>` : `Be the first to tell <em>the ${esc(w.name)} story.</em>`}</blockquote><p>Your words help the next person choose.</p><a class="os-cta" href="${D.waLink(`Hi d'eshme! My review of ${w.name}: `)}" target="_blank" rel="noopener">Write a review →</a>`);
    nav.innerHTML = list.map((_, i) => `<i role="tab" data-i="${i}" aria-label="Story ${i + 1}"></i>`).join('');
    go(0, false);
  }
  function go(i, anim) {
    ci = (i + list.length) % list.length;
    [...nav.children].forEach((d, k) => d.classList.toggle('on', k === ci));
    const put = () => { card.innerHTML = list[ci]; card.classList.remove('out'); if (anim) { card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); } };
    if (anim && !calm) { card.classList.add('out'); setTimeout(put, 430); } else put();
    clearTimeout(ct); if (seen && !calm) ct = setTimeout(() => go(ci + 1, true), 4800);
  }
  nav.addEventListener('click', (e) => { const d = e.target.closest('i'); if (d) go(+d.dataset.i, true); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; clearTimeout(ct); if (seen && !calm) ct = setTimeout(() => go(ci + 1, true), 4800); }, { threshold: .35 }).observe(os);

  function setBottle() {
    tb.className = `trip-b ${cls(w)}`; timg.src = src(w);
    simg.src = src(w); simg.className = cls(w); simg.alt = w.name;
    os.querySelector('.os-name').innerHTML = `${esc(w.name)}<small>${esc(w.day)} · ${esc(w.what)}</small>`;
    os.style.setProperty('--c', w.c[0]);
    build();
  }

  /* ---------- the trip ---------- */
  const tb = document.createElement('div'); tb.className = 'trip-b'; tb.setAttribute('aria-hidden', 'true'); tb.innerHTML = '<img alt="">'; document.body.append(tb);
  const timg = tb.firstChild, slotB = os.querySelector('.os-slot'), core = ob.querySelector('.ob-core');
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mix = (a, b, t) => a + (b - a) * t;
  let raf = 0, full = false;
  function burst() {
    if (full) return; full = true; ob.classList.add('full');
    if (calm) return;
    const c = core.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    slots.forEach((im, i) => {
      const r = im.getBoundingClientRect(), s = c.height / Math.max(1, r.height);
      im.animate([{ transform: `translate(${cx - (r.left + r.width / 2)}px, ${cy - (r.top + r.height / 2)}px) scale(${s})`, opacity: 0, filter: 'brightness(2) blur(4px)' }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }],
        { duration: 1000, delay: i * 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards', composite: 'replace' });
    });
  }
  function frame() {
    raf = 0;
    if (calm) return;
    const vh = innerHeight, y = scrollY, A = (hero.querySelector('.oh-b:not(.out)') || slotB).getBoundingClientRect();
    const B = slotB.getBoundingClientRect(), C = core.getBoundingClientRect();
    const endB = Math.max(1, y + B.top + B.height / 2 - vh / 2), endC = Math.max(endB + 2, y + C.top + C.height / 2 - vh * .5), startC = Math.max(endB + 1, endC - vh * .62);
    let from, to, t, lean;
    if (y < endB) { from = A; to = B; t = y / endB; lean = -14; }
    else if (y < startC) { from = to = B; t = 0; lean = 0; }
    else if (y < endC) { from = B; to = C; t = (y - startC) / (endC - startC); lean = 12; }
    else { tb.style.display = 'none'; hero.classList.add('away'); burst(); return; }
    if (y < endC - 60 && full) { full = false; ob.classList.remove('full'); }
    const fly = y > 2;
    hero.classList.toggle('away', fly);
    tb.style.display = fly ? 'block' : 'none';
    if (!fly) return;
    const e = ease(Math.min(1, Math.max(0, t))), h = mix(from.height, to.height, e), wd = h * 348 / 861;
    const x = mix(from.left + from.width / 2, to.left + to.width / 2, e) - wd / 2, yy = mix(from.top + from.height / 2, to.top + to.height / 2, e) - h / 2;
    tb.style.width = wd + 'px'; tb.style.height = h + 'px';
    tb.style.transform = `translate3d(${x}px, ${yy}px, 0) rotate(${Math.sin(e * Math.PI) * lean}deg)`;
    tb.style.setProperty('--glow', lean > 0 && e > .8 ? ((e - .8) / .2).toFixed(3) : 0);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  document.addEventListener('deshme:moment', (e) => { if (hero.classList.contains('away')) return; w = e.detail; setBottle(); ask(); });
  if (calm) ob.classList.add('full');
  else new IntersectionObserver(([e]) => { if (!e.isIntersecting && scrollY < 10) { full = false; ob.classList.remove('full'); } }, {}).observe(ob);

  /* ---------- prices and reviews ---------- */
  setBottle(); ask();
  D.load().then((data) => {
    let worth = 0;
    WEEK.forEach((x) => { const p = data.products.find((q) => q.handle === x.h); if (p) prod[x.h] = p; worth += p ? D.mainVariant(p).price : x.price; });
    tray.querySelectorAll('.ob-slot').forEach((a) => { const p = prod[a.dataset.h]; if (p) a.href = p.url; });
    const combo = data.products.find((q) => /\b(combo|bundle|gift ?set|set of (6|7|six|seven)|week box|discovery set)\b/i.test([q.title, ...q.tags].join(' ')));
    const set = combo ? D.mainVariant(combo).price : 2500, go7 = ob.querySelector('.ob-go');
    ob.querySelector('.ob-price').innerHTML = `<strong>${inr(set)}</strong>${worth > set ? `<s>${inr(worth)}</s><em>Save ${inr(worth - set)}</em>` : ''}`;
    ob.querySelector('.ob-each').textContent = `That is ${inr(Math.round(set / 7))} a perfume.`;
    if (combo && !combo.soon && D.inStock(combo)) {
      go7.href = combo.url; go7.textContent = `Add the box · ${inr(set)}`;
      go7.onclick = (e) => { e.preventDefault(); D.add(D.mainVariant(combo).id, 1, go7).then((ok) => ok && D.openBag()); };
    } else {
      go7.textContent = `Get all 7 · ${inr(set)}`;
      go7.href = D.waLink(`Hi d'eshme! I want the week box of all 7 perfumes for ${inr(set)}.`); go7.target = '_blank'; go7.rel = 'noopener';
    }
    ob.querySelector('.ob-fine').innerHTML = [data.shipFrom && set >= data.shipFrom ? 'Free shipping' : '', data.cod ? 'Cash on delivery' : '', '7-day returns', 'Gift-ready box'].filter(Boolean).map((x) => `<li>${x}</li>`).join('');
    build();
  });
  fetch('/deshme/api.php?a=reviews').then((r) => (r.ok ? r.json() : {})).then((j) => { reviews = j.reviews || []; if (reviews.length) build(); }).catch(() => {});
})();
