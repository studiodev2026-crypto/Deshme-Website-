/* Profile page (/account): mobile number -> OTP on the rope -> name, orders and tracking. Server side: backend/app/Theme/AccountFront.php */
(() => {
  const { $, esc, inr, waLink, toast, calm } = window.Deshme, box = $('acc');
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  let phone = '', loginOpen = true, timer = 0;

  async function api(action, body) {
    let r, j;
    try {
      r = await fetch('/tm-account/' + action, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}); j = await r.json();
    } catch { throw Object.assign(new Error('No connection. Please check your internet and try again.'), { status: 0 }); }
    if ('login_open' in j) loginOpen = j.login_open;
    if (!j.ok) throw Object.assign(new Error(j.error), { status: r.status });
    return j.data;
  }
  const show = (html, cls = '') => { clearInterval(timer); box.className = 'container page-pad inner-top ac-page ' + cls; box.innerHTML = html; };
  const face = '<canvas class="ac-face" id="acFace" width="150" height="150" aria-hidden="true"></canvas>';
  const say = (text) => { const e = $('acErr'); e.textContent = text; e.hidden = !text; };
  const help = (text, label) => `<a class="ac-link" href="${esc(waLink(text))}" target="_blank" rel="noopener">${label}</a>`;

  /* ---------- login: the big red name behind the bottle. The picture stays while the steps change ---------- */
  function room(step, html) {
    clearInterval(timer); let s = box.querySelector('.ac-stage');
    if (!s) {
      box.className = ''; box.innerHTML = `<section class="ac-stage"><div class="ac-scene" aria-hidden="true"><div class="ac-name">${document.querySelector('.center-brand-link svg').outerHTML}</div><img class="ac-bottle" src="/deshme/img/bottles/golden.webp" alt=""></div><div class="ac-body"></div></section>`;
      s = box.firstElementChild;
    }
    s.className = 'ac-stage ' + step; s.lastElementChild.innerHTML = html; if (scrollY > 60) scrollTo({ top: 0, behavior: 'instant' }); fit();
  }

  /* The phone's keyboard covers the lower half: draw the whole login again inside the part that is still visible */
  const vv = window.visualViewport, touch = matchMedia('(pointer:coarse)'); let tall = 0, wide = 0;
  function fit() {
    const s = box.querySelector('.ac-stage'); if (!s || !vv || !touch.matches || vv.scale > 1.05) return;
    if (wide !== innerWidth) { wide = innerWidth; tall = 0; } tall = Math.max(tall, innerHeight, vv.height);
    const on = vv.height < tall - 130; s.classList.toggle('kb', on); s.classList.toggle('low', on && vv.height < 230); s.style.setProperty('--vv', vv.height + 'px');
    if (on && scrollY) scrollTo({ top: 0, behavior: 'instant' }); s.style.top = on && vv.offsetTop > 1 ? vv.offsetTop + 'px' : '';
  }
  vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);

  /* ---------- 1. mobile number ---------- */
  function guest() {
    if (!loginOpen) return room('phone', `<div class="ac-in"><h1>Welcome</h1><p>Login opens soon. Until then we will gladly check your order on WhatsApp.</p><a class="ac-pine" href="${esc(waLink("Hi d'eshme, where is my order? Order number:"))}" target="_blank" rel="noopener">Track my order on WhatsApp</a></div>`);
    room('phone', `<form class="ac-in" novalidate><h1>Welcome <em>back</em></h1><p>Enter your mobile number to see your orders.</p>
      <label for="acPhone">Mobile number</label><div class="ac-phone"><span>+91</span><input id="acPhone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" placeholder="98765 43210" value="${esc(phone)}"></div>
      <p class="ac-err" id="acErr" role="alert" hidden></p><button class="ac-pine" id="acSend">Send OTP</button></form>`);
    $('acPhone').oninput = () => say('');
    box.querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); phone = $('acPhone').value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
      if (!/^[6-9]\d{9}$/.test(phone)) return say('Enter your 10-digit mobile number.');
      say(''); $('acSend').disabled = true; $('acSend').textContent = 'Sending…';
      try { askCode((await api('otp', { phone })).wait || 30); } catch (err) { if (!loginOpen) return guest(); say(err.message); $('acSend').disabled = false; $('acSend').textContent = 'Send OTP'; }
    };
  }

  /* ---------- 2. the OTP on the rope ---------- */
  function askCode(seconds) {
    room('otp', `<div class="ac-head ac-in"><h1>Enter <em>the OTP</em></h1><p>Sent to <b>+91 ${esc(phone.slice(0, 5) + ' ' + phone.slice(5))}</b> <button type="button" class="ac-link in" id="acEdit">Change</button></p></div>
      ${calm ? '' : '<canvas class="ac-rope" id="acRope" width="360" height="350" aria-hidden="true"></canvas>'}
      <div class="ac-tray"><p class="ac-say" id="acSay" role="status">Type the 6 digits</p>
      <div class="ac-code"><input id="acCode" aria-label="6-digit OTP" inputmode="numeric" autocomplete="one-time-code" maxlength="6">${'<i aria-hidden="true"></i>'.repeat(6)}</div>
      <button type="button" class="ac-link" id="acAgain" disabled></button></div>`);
    const input = $('acCode'), rope = calm ? null : window.DeshmeRope($('acRope')), tell = (text, cls = '') => { if (!input.isConnected) return; $('acSay').textContent = text; $('acSay').className = 'ac-say ' + cls; };
    let busy = false; input.focus({ preventScroll: true });
    const cells = () => box.querySelectorAll('.ac-code i').forEach((c, i) => { c.textContent = input.value[i] || ''; c.classList.toggle('on', i === Math.min(5, input.value.length)); }); cells(); $('acEdit').onclick = guest;
    const count = (n) => { clearInterval(timer); const b = $('acAgain'), draw = () => { b.disabled = n > 0; b.textContent = n > 0 ? `Resend OTP in ${n}s` : 'Resend OTP'; if (n-- <= 0) clearInterval(timer); }; draw(); timer = setInterval(draw, 1000); };
    count(seconds);
    $('acAgain').onclick = async () => { $('acAgain').disabled = true; try { const r = await api('otp', { phone }); tell('A new OTP is on its way'); count(r.wait || 30); } catch (err) { tell(err.message, 'bad'); count(10); } };
    input.oninput = async () => {
      if (busy) { input.value = input.dataset.code; return; }
      const code = input.value = input.value.replace(/\D/g, '').slice(0, 6); rope?.set(code); cells(); tell(code.length < 6 ? 'Type the 6 digits' : 'Checking…'); if (code.length < 6) return;
      busy = true; input.dataset.code = code;
      const job = api('verify', { phone, code }).then((d) => ({ d }), (err) => ({ err })); await wait(rope ? .95 : 0); const { d, err } = await job; if (!input.isConnected) return;
      if (d) { clearInterval(timer); $('acAgain').style.visibility = 'hidden'; $('acEdit').hidden = true; rope?.end(true); await wait(rope ? rope.okSeconds - .75 : 0); tell('Verified. Welcome!', 'ok'); input.blur(); await wait(rope ? .75 : .4); if (input.isConnected) profile(d); return; }
      if (err.status) { rope?.end(false); await wait(rope ? .55 : 0); tell(err.message, 'bad'); await wait(rope ? rope.badSeconds - .55 : 0); if (!input.isConnected) return; rope?.reset(); input.value = ''; cells(); tell('Type the 6 digits'); } else tell(err.message, 'bad');
      busy = false; if (!err.status) { input.value = input.value.slice(0, 5); rope?.set(input.value); cells(); }
    };
  }

  /* ---------- 3. logged in ---------- */
  const STEPS = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  const stepOf = (o) => o.status === 'delivered' ? 4 : o.out ? 3 : ({ packed: 1, shipped: 2 }[o.status] || 0);
  const day = (s) => { const d = new Date(String(s).replace(' ', 'T')); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const photo = (i) => { const src = i.img.replace(/^\/cdn\/img\/([^?]+).*/, '/uploads/$1'); return src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '<span class="ac-nopic" aria-hidden="true">d\'eshme</span>'; };
  const items = (o) => o.items.map((i) => `<li>${photo(i)}<div>${i.url ? `<a href="${esc(i.url)}">${esc(i.title)}</a>` : `<b>${esc(i.title)}</b>`}<small>${[i.variant && i.variant !== 'Default Title' ? esc(i.variant) : '', 'Qty ' + i.qty].filter(Boolean).join(' · ')}</small></div><span>${inr(i.price * i.qty)}</span></li>`).join('');
  const bill = (o) => `<dl class="ac-bill">${[['Subtotal', o.subtotal], ['Discount', -o.discount], ['Shipping', o.shipping], ['COD fee', o.cod_fee], ...(o.tax_added ? [['Tax', o.tax]] : [])].filter(([k, n]) => n || k === 'Subtotal').map(([k, n]) => `<div><dt>${k}</dt><dd>${n < 0 ? '−' : ''}${inr(Math.abs(n))}</dd></div>`).join('')}<div class="t"><dt>Total</dt><dd>${inr(o.total)}</dd></div></dl><p class="ac-small">${esc(o.payment)}${o.address.length ? ' · ' + esc(o.address.join(', ')) : ''}</p>`;
  const track = (o) => { const n = stepOf(o); return `<ol class="ac-thread" style="--n:${n}">${STEPS.map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"${i === n ? ' aria-current="step"' : ''}><i></i>${s}</li>`).join('')}</ol>`; };
  const live = (o) => `<article class="ac-live"><header><div><small>Order ${esc(o.number)} · ${day(o.date)}</small><h3>${STEPS[stepOf(o)] === 'Ordered' ? 'We are preparing your order' : STEPS[stepOf(o)] === 'Shipped' ? 'On the way to you' : STEPS[stepOf(o)]}</h3></div>${o.etd && day(o.etd) ? `<p>Expected<b>${day(o.etd)}</b></p>` : ''}</header>${track(o)}<ul class="ac-items">${items(o)}</ul>
    <footer>${o.awb ? `<p class="ac-small">${esc(o.courier || 'Courier')} · ${esc(o.awb)}</p>` : '<p class="ac-small">The tracking number appears here once your parcel is shipped.</p>'}${o.track_url ? `<a class="btn-gold-pill" href="${esc(o.track_url)}" target="_blank" rel="noopener">Track parcel</a>` : ''}</footer><details><summary>Bill and address</summary>${bill(o)}</details></article>`;
  const WORD = { delivered: 'Delivered', cancelled: 'Cancelled', rto: 'Returned to us' };
  const past = (o) => `<details class="ac-past"><summary><span class="ac-pics">${o.items.slice(0, 2).map(photo).join('')}</span><span><b>${esc(o.items.map((i) => i.title).join(', ') || 'Order ' + o.number)}</b><small>${day(o.date)} · ${inr(o.total)}</small></span><em class="${esc(o.status)}">${WORD[o.status] || 'Delivered'}</em></summary><ul class="ac-items">${items(o)}</ul>${bill(o)}<p class="ac-small">Order ${esc(o.number)} · ${help(`Hi d'eshme, I need help with order ${o.number}.`, 'Need help with this order?')}</p></details>`;

  function profile(d) {
    const c = d.customer, name = [c.first_name, c.last_name].filter(Boolean).join(' '), moving = d.orders.filter((o) => !WORD[o.status]), old = d.orders.filter((o) => WORD[o.status]);
    show(`<section class="ac-top ac-in">${face}<div><h1>${name ? `Hello, <em>${esc(c.first_name || name)}</em>` : 'Welcome'}</h1><p>+91 ${esc(c.phone.slice(0, 5) + ' ' + c.phone.slice(5))}</p></div><button type="button" class="ac-out" id="acOut">Logout</button></section>
      ${c.credit?.balance > 0 ? `<p class="ac-credit">Store credit <b>${inr(c.credit.balance)}</b></p>` : ''}
      <section class="ac-sec ac-in" style="--d:.12s"><h2>${moving.length ? 'On its way' : 'Your orders'}</h2>${moving.map(live).join('') || (old.length ? '<p class="ac-none">No parcel is on the way right now.</p>' : '<div class="ac-empty"><p>You have no orders yet. Your first perfume will show here.</p><a class="btn-gold-pill" href="/collections/all">See the perfumes</a></div>')}</section>
      ${old.length ? `<section class="ac-sec ac-in" style="--d:.22s"><h2>Past orders</h2>${old.map(past).join('')}</section>` : ''}
      <section class="ac-sec ac-in" style="--d:.32s"><h2>My details</h2><form class="ac-form" id="acForm" novalidate>
        <div><label for="acFirst">First name</label><input id="acFirst" autocomplete="given-name" maxlength="100" value="${esc(c.first_name)}"></div><div><label for="acLast">Last name</label><input id="acLast" autocomplete="family-name" maxlength="100" value="${esc(c.last_name)}"></div>
        <div class="w"><label for="acMail">Email (optional)</label><input id="acMail" type="email" autocomplete="email" maxlength="200" value="${esc(c.email)}"></div><p class="rv-err w" id="acErr" role="alert" hidden></p><button class="btn-gold-pill" id="acSave">Save details</button></form></section>`, 'in');
    const f = window.DeshmeFace($('acFace')); f.fill((name || 'd').trim()[0].toUpperCase()); scrollTo({ top: 0, behavior: 'instant' });
    $('acOut').onclick = async () => { $('acOut').disabled = true; try { await api('logout', {}); } catch (err) { toast(err.message); $('acOut').disabled = false; return; } phone = ''; guest(); toast('You are logged out'); };
    $('acForm').onsubmit = async (e) => { e.preventDefault(); say(''); $('acSave').disabled = true; try { const n = await api('profile', { first_name: $('acFirst').value.trim(), last_name: $('acLast').value.trim(), email: $('acMail').value.trim() }); profile(n); toast('Your details are saved'); } catch (err) { say(err.message); $('acSave').disabled = false; } };
  }

  api('me').then(profile, (err) => { if (err.status === 401) guest(); else show(`<div class="ac-card"><h1>Your profile</h1><p>${esc(err.message)}</p><button type="button" class="btn-gold-pill ac-go" onclick="location.reload()">Try again</button></div>`); });
})();
