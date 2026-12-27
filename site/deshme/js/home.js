/* d'eshme home page: pouring hero, collection slider, reviews, scent finder and the scroll movement between them. */
(function () {
  'use strict';
  const D = window.Deshme, { $, esc, inr } = D, wide = () => innerWidth > 1024, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const B = '/deshme/img/bottles/';
  /* The slider: the owner's slides (Admin > Online Store > Home page), else the five signature perfumes. As soon as Admin has an Active product with the same name, its price, link and "Add to bag" appear here. */
  const SLIDES = [
    ['ruby', 'Ruby', 'Spice', 'Crisp red apple and blood orange over cinnamon and star anise, settling into soft vanilla.'],
    ['azure', 'Azure', 'Citrus', 'Sparkling lemon and lime with green leaves, resting on a smooth sandalwood base.'],
    ['emerald', 'Emerald', 'Woods', 'Fresh lime and crushed leaves, a touch of star anise and creamy sandalwood.'],
    ['golden', 'Golden', 'Vanilla', 'Blood orange and cinnamon wrapped in vanilla orchid and warm vanilla bean.'],
    ['violet', 'Velvet', 'Orchid', 'Red apple and vanilla orchid on a soft base of sandalwood and vanilla.']
  ];

  /* opening curtain: once per visit */
  const pre = $('preloader');
  let seen = false; try { seen = !!sessionStorage.getItem('deshme_seen'); sessionStorage.setItem('deshme_seen', '1'); } catch { /* private mode */ }
  if (seen) pre.remove(); else { requestAnimationFrame(() => { $('preBarFill').style.width = '100%'; }); setTimeout(() => pre.classList.add('done'), 450); setTimeout(() => pre.remove(), 1600); }

  let P = [], idx = 0, showBottle = () => {};
  D.load().then((data) => {
    P = data.products;
    const matched = [];
    const own = window.DESHME_SITE?.slides?.map((s) => [s.look, s.a, s.b, s.d, s.p, s.img]);
    const slides = (own || SLIDES).map(([rain, a, b, desc, handle, img]) => {
      const p = D.find(handle) || D.byName(`${a} ${b}`.trim()), v = p && D.mainVariant(p);
      if (p) matched.push({ id: p.id, url: p.url, price: v.price, variant: v.title || 'In stock' });
      return { rain, titleLine1: a, titleLine2Italic: b, desc, image: img || `${B}${rain}.webp`, productId: p ? p.id : null };
    });
    window.deshmeHero(slides, matched, inr);
    showBottle = window.deshmeFinder($('sfBottle'), slides);

    document.querySelectorAll('[data-sig]').forEach((el) => { const p = D.byName(el.querySelector('strong').textContent.trim()) || D.byName(el.dataset.sig); if (p) el.href = p.url; });
    const gold = D.byName('Golden Vanilla');
    if (gold && D.inStock(gold)) {
      const v = D.mainVariant(gold);
      $('goldLine').textContent = [inr(v.price), v.title].filter(Boolean).join(' · ');
      $('goldBtn').outerHTML = gold.soon ? `<a class="mz-btn" href="${D.orderLink(gold)}" target="_blank" rel="noopener">Order on WhatsApp</a>` : `<button type="button" class="mz-btn" data-add="${v.id}">Add to bag</button>`;
    }
    if (P.length) { drawSlide(0); auto(); } else $('sliderSection').hidden = true;
    drawFinder();
    onScroll();
  });

  /* ---------- the collection slider ---------- */
  function slideHTML(i) {
    const n = P.length, k = ((i % n) + n) % n, p = P[k], v = D.mainVariant(p);
    return `<a class="noct-frame" href="${esc(p.url)}"><span class="noct-meta-row"><span>N°${String(k + 1).padStart(2, '0')}</span><span>${esc(v.title)}</span></span><span class="noct-img-wrap">${D.pic(p)}</span></a>
      <h3><a href="${esc(p.url)}">${esc(p.title)}</a></h3>
      <p class="noct-notes">${esc((D.notesOf(p).map((n) => n.name).slice(0, 3).join(' · ')) || D.scentsOf(p).slice(0, 3).join(' · '))}</p>
      <div class="noct-foot"><strong>${inr(v.price)}</strong>${p.soon ? `<a class="noct-bag-btn" href="${D.orderLink(p)}" target="_blank" rel="noopener">ORDER ON WHATSAPP</a>` : D.inStock(p) ? `<button type="button" class="noct-bag-btn" data-add="${v.id}">[+] ADD TO BAG</button>` : '<span>Sold out</span>'}</div>`;
  }
  const stage = $('singleSlideStage');
  function drawSlide(i, dir) {
    const n = P.length; idx = ((i % n) + n) % n;
    $('sliderCounter').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    [['noctFlankLeft', -1], ['noctFeaturedCard', 0], ['noctFlankRight', 1]].forEach(([id, o]) => { const e = $(id); e.hidden = o !== 0 && n < 3; if (!e.hidden) e.innerHTML = slideHTML(idx + o); });
    $('slideDotsRow').innerHTML = P.length > 1 && P.length <= 12 ? P.map((_, k) => `<button type="button" class="slide-dot ${k === idx ? 'active' : ''}" data-dot="${k}" aria-label="Perfume ${k + 1}"></button>`).join('') : '';
    document.querySelector('.nocturne-slider-bar').hidden = n < 2;
    if (!dir) return;
    stage.classList.remove('is-sliding-next', 'is-sliding-prev'); void stage.offsetWidth; stage.classList.add('is-sliding-' + dir);
  }
  let timer; const mouse = matchMedia('(hover:hover)').matches;      // a finger leaves "hover" and focus behind, so only a real mouse or keyboard holds the slider
  function auto() {
    clearInterval(timer); if (D.calm || P.length < 2) return;
    timer = setInterval(() => {
      const s = $('sliderSection'), r = s.getBoundingClientRect();
      if (!document.hidden && r.top < innerHeight * .8 && r.bottom > 140 && !(mouse && stage.matches(':hover')) && !s.querySelector(':focus-visible')) drawSlide(idx + 1, 'next');
    }, 5200);
  }
  const go = (i, dir) => { drawSlide(i, dir); auto(); };
  $('sliderPrevBtn').onclick = () => go(idx - 1, 'prev');
  $('sliderNextBtn').onclick = () => go(idx + 1, 'next');
  $('slideDotsRow').onclick = (e) => { const b = e.target.closest('[data-dot]'); if (b) go(+b.dataset.dot, +b.dataset.dot < idx ? 'prev' : 'next'); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-jump]'); if (!b || !P.length) return; e.preventDefault(); go(+b.dataset.jump, 'next'); $('sliderSection').scrollIntoView({ behavior: D.calm ? 'auto' : 'smooth' }); });
  let tx = 0, ty = 0;
  stage.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (P.length > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev'); }, { passive: true });

  /* ---------- reviews: the real published reviews from Admin > Reviews. While there are fewer than three, cards that ask
     for a review of a signature perfume fill the fan. They carry no stars and no customer name, so nobody takes them for a review. ---------- */
  let R = [], ri = 0;
  function drawReviews(dir) {
    const n = R.length, at = (o) => R[((ri + o) % n + n) % n];
    [['revSlotLeft', -1], ['revSlotCenter', 0], ['revSlotRight', 1]].forEach(([id, o]) => {
      const e = $(id), r = at(o); e.hidden = o !== 0 && n < 3; if (e.hidden) return;
      if (r.ask) { e.innerHTML = `<i class="rv-mono" aria-hidden="true">d’</i><p>${esc(r.text)}</p><div class="sig-script">${esc(r.ask)}</div><small><a href="${D.waLink(`Hi d'eshme! My review of ${r.ask}: `)}" target="_blank" rel="noopener">Write a review →</a></small>`; return; }
      e.innerHTML = `<i class="rv-mono" aria-hidden="true">d’</i>${D.starsHTML(r.rating)}<p>${esc(r.text.length > 220 ? r.text.slice(0, 219) + '…' : r.text)}</p><div class="sig-script">${esc(r.author)}</div><small>${esc(r.product)}${r.verified ? ' · Verified buyer' : ''}</small>`;
    });
    $('revCounter').textContent = `${String(ri + 1).padStart(2, '0')} | ${String(n).padStart(2, '0')}`;
    document.querySelector('.reviews-pager').hidden = n < 2;
    if (dir) { const d = $('reviewsDeck'); d.classList.remove('is-shuffling-next', 'is-shuffling-prev'); void d.offsetWidth; d.classList.add('is-shuffling-' + dir); }
  }
  const turn = (o) => { ri = (ri + o + R.length) % R.length; drawReviews(o < 0 ? 'prev' : 'next'); };
  $('revPrevBtn').onclick = () => turn(-1); $('revNextBtn').onclick = () => turn(1);
  const ASK = [['Ruby Spice', 'Red apple, cinnamon and soft vanilla. Have you worn it? Tell us how it felt on you.'], ['Azure Citrus', 'Lemon, lime and green leaves on sandalwood. Wearing it these days? We would love your words here.'], ['Golden Vanilla', 'Blood orange wrapped in warm vanilla. Did someone ask what you were wearing? Tell us the story.'], ['Emerald Woods', 'Fresh lime, star anise and creamy sandalwood. How long did it stay with you? Share it with us.'], ['Velvet Orchid', 'Vanilla orchid and red apple on soft sandalwood. Be the first to tell others about it.']].map(([ask, text]) => ({ ask, text }));
  const showReviews = (list) => { R = list.length < 3 ? [...list, ...ASK] : list; ri = list.length ? 0 : 1; $('reviewsLingerSection').hidden = false; drawReviews(); };
  fetch('/deshme/api.php?a=reviews').then((r) => (r.ok ? r.json() : {})).then((j) => showReviews(j.reviews || [])).catch(() => showReviews([]));

  /* ---------- scent finder: only choices that a perfume in the shop really matches ---------- */
  function drawFinder() {
    const want = [['Spicy', 'WARM AND SPICY'], ['Floral', 'SOFT AND FLORAL'], ['Citrus', 'FRESH AND CITRUS'], ['Woody', 'DEEP AND WOODY'], ['Sweet', 'SWEET AND CREAMY']];
    const used = new Set(), opts = [];
    want.forEach(([s, label]) => { const all = P.filter((p) => D.inStock(p) && D.scentsOf(p).includes(s)), p = all.find((x) => !used.has(x.id)); if (p) { used.add(p.id); opts.push({ label, p }); } });
    if (opts.length < 2) return;
    $('scentFinderSection').hidden = false;
    $('quizOptions').innerHTML = opts.map((o, i) => `<button type="button" class="sf-opt" data-i="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${o.label}</button>`).join('');
    const pick = (i) => {
      const { p } = opts[i], v = D.mainVariant(p);
      $('quizOptions').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-pressed', k === i); });
      $('quizResultBox').innerHTML = `<a href="${esc(p.url)}"><strong>Match: ${esc(p.title)} · ${inr(v.price)}</strong></a>`; $('quizGoBtn').href = p.url; showBottle(p.id);
    };
    $('quizOptions').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); };
  }

  /* ---------- scroll movement ---------- */
  const q = (s) => document.querySelector(s), rail = $('scrollProgressFill'), svr = $('svrTrack');
  const spot = $('spotlightSection'), word = q('.spotlight-wordmark'), bottle = q('.spotlight-bottle-wrap'), pins = [q('.callout-pin.left'), q('.callout-pin.right')];
  const ritual = q('.editorial-ritual-banner'), rimg = ritual.querySelector('img'), sf = $('scentFinderSection');
  let pending = false;
  function move() {
    pending = false;
    const H = innerHeight, w = wide();
    rail.style.width = scrollY / Math.max(1, document.documentElement.scrollHeight - H) * 100 + '%';
    if (D.calm) return;
    svr.style.transform = `translate3d(${-(scrollY * .42 % (svr.scrollWidth / 2)).toFixed(1)}px,0,0)`;
    let r = spot.getBoundingClientRect();
    if (r.bottom > 0 && r.top < H) {
      const n = cl((r.top + r.height / 2 - H / 2) / H, -1, 1);
      word.style.transform = `translate(-50%,-50%) translate3d(${(n * -115).toFixed(1)}px,0,0)`;
      bottle.style.transform = w ? `translate3d(0,${(n * 32).toFixed(1)}px,0) rotate(${(n * 4.5).toFixed(2)}deg)` : '';
      pins.forEach((p, i) => { p.style.transform = w ? `translate3d(${((i ? 1 : -1) * Math.abs(n) * 28).toFixed(1)}px,${((i ? 16 : -16) * n).toFixed(1)}px,0)` : ''; });
    }
    r = ritual.getBoundingClientRect();
    if (r.bottom > 0 && r.top < H) { const o = cl((H * .88 - r.top) / (H * .55)); ritual.style.clipPath = `inset(${((1 - o) * 6).toFixed(2)}% ${((1 - o) * 5).toFixed(2)}% round ${((1 - o) * 20).toFixed(1)}px)`; rimg.style.transform = `scale(${(1.12 - o * .1).toFixed(3)})`; }
    r = sf.getBoundingClientRect();
    if (r.height) { const o = w ? cl((H - r.top) / (H * .85)) : 1; $('sfLeftWord').style.transform = `translate3d(${((1 - o) * 145).toFixed(1)}px,0,0)`; $('sfRightWord').style.transform = `translate3d(${(-(1 - o) * 145).toFixed(1)}px,0,0)`; $('sfQuizCard').style.transform = `scale(${(.84 + o * .16).toFixed(3)})`; $('sfQuizCard').style.opacity = (.3 + o * .7).toFixed(2); }
  }
  function onScroll() { if (!pending) { pending = true; requestAnimationFrame(move); } }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  if ('IntersectionObserver' in window && !D.calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal-up').forEach((el) => { el.classList.add('will-reveal'); io.observe(el); });
  }
})();
