/* The page behind a personal review link, /r/CODE. Admin > Reviews makes the link for one order; the code in it stands for the
   customer, so no login is needed. Reads and saves through /tm-review/link (backend/app/Services/Reviews.php). */
(() => {
  const D = window.Deshme, { $, esc } = D, code = (location.pathname.match(/^\/r\/([A-Za-z0-9]{8})$/) || [])[1] || '';
  const help = D.waLink("Hi d'eshme! I want to write a review, but my review link does not open.");
  const WORDS = ['', 'Not for me', 'Could be better', 'Good', 'Very good', 'I love it'];
  /* nginx serves /uploads itself; the resizer address (/cdn/img) does not answer on this server */
  const pic = (u) => String(u || '').replace(/^\/cdn\/img\//, '/uploads/').replace(/\?width=\d+$/, '');
  const call = (url, opt) => fetch(url, opt).then((r) => r.json()).then((j) => { if (!j.ok) throw new Error(j.error); return j.data; }, () => { throw new Error('Could not connect. Please check your internet and try again.'); });
  function end(title, text, btn) {
    $('rvForm').hidden = true; $('rvIntro').hidden = true; $('rvDone').hidden = false;
    $('rvDone').innerHTML = `<h2>${title}</h2><p>${esc(text)}</p>${btn}`; scrollTo({ top: 0, behavior: 'instant' });
  }
  const shop = '<a class="btn-gold-pill" href="/collections/all">See all perfumes</a>';
  let items = [];
  function paint(box) {
    const n = +(box.querySelector('input:checked')?.value || 0);
    box.querySelectorAll('.rv-pick label').forEach((l, i) => l.classList.toggle('on', i < n));
    box.querySelector('.rv-word').textContent = WORDS[n] || 'Tap the stars'; box.querySelector('.rv-more').hidden = !n;
  }
  call('/tm-review/link?c=' + encodeURIComponent(code)).then((d) => {
    items = d.items;
    if (!items.length) return end('Nothing to review here', 'The perfumes of this order are no longer in our shop.', shop);
    if (d.name) $('rvTitle').innerHTML = `${esc(d.name)}, how was <em>it?</em>`;
    $('rvIntro').textContent = `Order ${d.order}. Tap the stars and write a few words${items.length > 1 ? '. You can skip a perfume you have not tried yet' : ''}.`;
    $('rvItems').innerHTML = items.map((p, i) => `<section class="rv-item" data-i="${i}">
      <div class="rv-top2">${p.img ? `<img src="${esc(pic(p.img))}" alt="">` : ''}<div><h2>${esc(p.title)}</h2>
        <fieldset class="rv-pick" aria-label="Stars for ${esc(p.title)}">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="s${i}" value="${n}" aria-label="${n} star${n > 1 ? 's' : ''}" ${p.mine?.rating === n ? 'checked' : ''}><span aria-hidden="true">★</span></label>`).join('')}</fieldset>
        <small class="rv-word" aria-live="polite"></small></div></div>
      <div class="rv-more"><label for="b${i}">Your review</label><textarea id="b${i}" maxlength="2000" placeholder="How does it smell on you? How long did it stay?">${esc(p.mine?.body || '')}</textarea>
        <label for="t${i}">Title (optional)</label><input id="t${i}" maxlength="120" value="${esc(p.mine?.title || '')}"></div></section>`).join('');
    document.querySelectorAll('.rv-item').forEach((b) => { b.addEventListener('change', () => paint(b)); paint(b); });
    $('rvForm').hidden = false;
  }).catch((e) => end('This link did not open', e.message, `<a class="btn-gold-pill" href="${help}" target="_blank" rel="noopener">Ask us on WhatsApp</a>`));
  const fail = (text, el) => { $('rvErr').textContent = text; $('rvErr').hidden = false; el?.focus(); };
  $('rvForm').addEventListener('submit', (e) => {
    e.preventDefault(); $('rvErr').hidden = true;
    const list = [];
    for (const [i, p] of items.entries()) {
      const rating = +(document.querySelector(`input[name=s${i}]:checked`)?.value || 0), body = $('b' + i).value.trim();
      if (!rating) continue;
      if (body.length < 3) return fail(`Please write a few words about ${p.title}.`, $('b' + i));
      list.push({ product_id: p.id, rating, title: $('t' + i).value.trim(), body });
    }
    if (!list.length) return fail('Please tap the stars for at least one perfume.', document.querySelector('.rv-pick input'));
    const b = $('rvSend'); b.disabled = true; b.textContent = 'Sending…';
    call('/tm-review/link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, reviews: list }) }).then((d) => {
      const live = d.reviews.every((r) => r.status === 'published');
      end('Thank you', live ? 'Your review is now on our website. It helps others choose their scent.' : 'We have received your review and our team will read it.', shop);
    }).catch((x) => { fail(x.message); b.disabled = false; b.textContent = 'Send my review'; });
  });
})();
