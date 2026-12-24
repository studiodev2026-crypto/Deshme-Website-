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
  const say = (text) => { const e = $('acErr'); e.textContent = text; e.hidden = !text; };

  /* ---------- login: the big red name behind the bottle. The picture stays while the steps change ---------- */
  function room(step, html) {
    clearInterval(timer); let s = box.querySelector('.ac-stage');
    if (!s) {
      box.className = ''; box.innerHTML = `<section class="ac-stage"><div class="ac-scene" aria-hidden="true"><div class="ac-name">${document.querySelector('.center-brand-link svg').outerHTML}</div><img class="ac-bottle" src="/deshme/img/bottles/golden.webp" alt=""></div><div class="ac-body"></div><div class="ac-foot" aria-hidden="true"><img src="/deshme/img/bottles/golden.webp" alt=""></div></section>`;
      s = box.firstElementChild;
    }
    s.className = 'ac-stage ' + step; s.querySelector('.ac-body').innerHTML = html; if (scrollY > 60) scrollTo({ top: 0, behavior: 'instant' }); fit();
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

  /* ---------- 3. logged in: the parcel on top, a simple list below. Each row opens its own page (#orders, #track-1042, ...) ---------- */
  let me = null;
  const STEPS = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'], WORD = { delivered: 'Delivered', cancelled: 'Cancelled', rto: 'Returned to us' };
  const stepOf = (o) => o.status === 'delivered' ? 4 : o.out ? 3 : ({ packed: 1, shipped: 2 }[o.status] || 0), stateOf = (o) => WORD[o.status] || STEPS[stepOf(o)];
  const day = (s, year = true) => { const d = new Date(String(s).replace(' ', 'T')); return !s || isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }); };
  const PATHS = { box: '<path d="M4 8l8-4 8 4v8.500l-8 4-8-4zM4 8l8 4 8-4M12 12v8.500"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 16.700v.1"/>', mail: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3.500 7l8.500 6 8.500-6"/>', wa: '<path d="M4 20l1.200-4A8.300 8.300 0 1 1 8.300 19z"/><path d="M9.300 8.500c-.6 1.200.2 3 1.700 4.400s3.200 2.100 4.300 1.400l-.4-1.500-1.700-.500-.8.700c-1-.500-1.600-1.200-2-2l.7-.8-.4-1.700z"/>', edit: '<path d="M4 20l1-4L16.500 4.500l3 3L8 19zM14.500 6.500l3 3"/>', out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', gift: '<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>', back: '<path d="M14.500 5l-7 7 7 7"/>', go: '<path d="M9.500 6l6 6-6 6"/>' };
  const icon = (n, c = '') => `<svg class="${c}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${PATHS[n]}</svg>`, go = icon('go', 'go');
  const row = (href, name, label, note = '', out = false) => `<a class="pf-row" href="${esc(href)}"${out ? ' target="_blank" rel="noopener"' : ''}>${name ? icon(name) : ''}<b>${label}</b>${note ? `<span>${esc(note)}</span>` : ''}${go}</a>`;
  const photo = (i) => { const src = i.img.replace(/^\/cdn\/img\/([^?]+).*/, '/uploads/$1'); return src ? `<img src="${esc(src)}" alt="">` : '<i aria-hidden="true">d\'</i>'; };
  const pics = (o) => `<span class="pf-pics">${o.items.slice(0, 2).map(photo).join('') || photo({ img: '' })}</span>`, names = (o) => esc(o.items.map((i) => i.title).join(', ') || 'Order ' + o.number);
  const wa = (text) => waLink(text), key = (o) => encodeURIComponent(o.number), find = (n) => me.orders.find((o) => key(o) === n);
  const when = (o) => o.etd && day(o.etd) ? 'Arriving ' + day(o.etd, false) : 'Ordered on ' + day(o.date, false);

  const home = () => {
    const c = me.customer, name = [c.first_name, c.last_name].filter(Boolean).join(' '), moving = me.orders.filter((o) => !WORD[o.status]), n = me.orders.length;
    return `<section class="pf-me"><div class="pf-face">${window.DeshmeAvatar(c.avatar)}</div><div><h1>${esc(name || 'Welcome')}</h1><p>+91 ${esc(c.phone.slice(0, 5) + ' ' + c.phone.slice(5))}</p></div></section>
      ${moving.map((o) => `<a class="pf-parcel" href="#track-${key(o)}" aria-label="Track order ${esc(o.number)}: ${stateOf(o)}">${pics(o)}<div><b>${stateOf(o)}</b><span>${when(o)}</span></div>${go}<div class="pf-bar">${STEPS.map((_, i) => `<i${i <= stepOf(o) ? ' class="on"' : ''}></i>`).join('')}</div></a>`).join('')}
      ${n ? '' : '<div class="pf-none"><p>Your first order will show here.</p><a class="pf-btn" href="/collections/all">See the perfumes</a></div>'}
      <nav class="pf-list" aria-label="Your profile">${n ? row('#orders', 'box', 'My orders', n + (n === 1 ? ' order' : ' orders')) : ''}${c.credit?.balance > 0 ? `<p class="pf-row">${icon('gift')}<b>Store credit</b><span>${inr(c.credit.balance)}</span></p>` : ''}
        ${row(wa("Hi d'eshme, I need help."), 'wa', 'WhatsApp', window.Deshme.contact.whatsapp, true)}${row('#contact', 'mail', 'Contact us')}${row('#help', 'help', 'Help')}${row('#edit', 'edit', name ? 'Edit profile' : 'Add your name')}<button type="button" class="pf-row out" id="acOut">${icon('out')}<b>Logout</b></button></nav>`;
  };
  const page = (title, html, back = '#') => `<div class="pf-head"><a href="${back}" aria-label="Back">${icon('back')}</a><h1>${title}</h1></div>${html}`;
  const orders = () => page('My orders', me.orders.map((o) => `<a class="pf-order" href="#order-${key(o)}">${pics(o)}<div><b>${names(o)}</b><span>${day(o.date)} · ${inr(o.total)}</span></div><em${WORD[o.status] ? '' : ' class="on"'}>${stateOf(o)}</em></a>`).join('') || '<p class="pf-mu">You have no orders yet.</p>');
  const track = (o) => { const n = stepOf(o); return page('Track my parcel', `<p class="pf-mu">Order ${esc(o.number)} · ${names(o)}</p><ol class="pf-steps">${STEPS.map((s, i) => `<li class="${i <= n ? 'on' : ''}${i === n ? ' now' : ''}"${i === n ? ' aria-current="step"' : ''}><b>${s}</b><span>${i === 0 ? day(o.date, false) : i === 4 && o.etd && day(o.etd) ? 'Expected ' + day(o.etd, false) : ''}</span></li>`).join('')}</ol>
      <p class="pf-mu">${o.awb ? `${esc(o.courier || 'Courier')} · tracking number <b>${esc(o.awb)}</b>` : 'The tracking number appears here once your parcel is shipped.'}</p>${o.track_url ? `<a class="pf-btn" href="${esc(o.track_url)}" target="_blank" rel="noopener">Track on the courier's website</a>` : ''}
      <div class="pf-list plain">${row('#order-' + key(o), '', 'Order details')}${row(wa(`Hi d'eshme, where is my order ${o.number}?`), '', 'Ask on WhatsApp', '', true)}</div>`); };
  const order = (o) => page('Order ' + esc(o.number), `<p class="pf-mu">${day(o.date)} · ${stateOf(o)}</p><ul class="pf-items">${o.items.map((i) => `<li>${photo(i)}<div>${i.url ? `<a href="${esc(i.url)}">${esc(i.title)}</a>` : `<b>${esc(i.title)}</b>`}<small>${[i.variant && i.variant !== 'Default Title' ? esc(i.variant) : '', 'Qty ' + i.qty].filter(Boolean).join(' · ')}</small></div><span>${inr(i.price * i.qty)}</span></li>`).join('')}</ul>
      <dl class="pf-bill">${[['Subtotal', o.subtotal], ['Discount', -o.discount], ['Shipping', o.shipping], ['COD fee', o.cod_fee], ...(o.tax_added ? [['Tax', o.tax]] : [])].filter(([k, n]) => n || k === 'Subtotal').map(([k, n]) => `<div><dt>${k}</dt><dd>${n < 0 ? '−' : ''}${inr(Math.abs(n))}</dd></div>`).join('')}<div class="t"><dt>Total</dt><dd>${inr(o.total)}</dd></div><div><dt>Payment</dt><dd>${esc(o.payment)}</dd></div></dl>
      ${o.address.length ? `<h2>Delivery address</h2><p class="pf-mu">${esc(o.address.join(', '))}</p>` : ''}<div class="pf-list plain">${WORD[o.status] ? '' : row('#track-' + key(o), '', 'Track my parcel')}${row(wa(`Hi d'eshme, I need help with order ${o.number}.`), '', 'Help with this order', '', true)}</div>`, '#orders');
  const helpPage = () => page('Help', `<div class="pf-list plain">${row(wa("Hi d'eshme, I have a problem with my order. Order number:"), '', 'Problem with an order', 'WhatsApp', true)}${row('/pages/return-exchange', '', 'Return or exchange')}${row('/pages/shipping-policy', '', 'Delivery time')}</div>`);
  const contact = () => page('Contact us', `<div class="pf-list plain">${row(wa("Hi d'eshme, I need help."), '', 'WhatsApp', window.Deshme.contact.whatsapp, true)}${row('mailto:' + window.Deshme.contact.email, '', 'Email', window.Deshme.contact.email)}</div>`);
  const edit = () => { const c = me.customer, now = window.DeshmeAvatar.names[c.avatar] ? c.avatar : 'bottle'; return page('Edit profile', `<form class="pf-form" id="acForm" novalidate><fieldset><legend>Your character</legend><div class="pf-kinds">${Object.entries(window.DeshmeAvatar.names).map(([k, label]) => `<label><input type="radio" name="avatar" value="${k}" aria-label="${label}"${k === now ? ' checked' : ''}>${window.DeshmeAvatar(k)}</label>`).join('')}</div></fieldset>
      <label for="acFirst">First name</label><input id="acFirst" autocomplete="given-name" maxlength="100" value="${esc(c.first_name)}"><label for="acLast">Last name</label><input id="acLast" autocomplete="family-name" maxlength="100" value="${esc(c.last_name)}">
      <label for="acMail">Email (optional)</label><input id="acMail" type="email" inputmode="email" autocomplete="email" maxlength="200" value="${esc(c.email)}"><p class="pf-err" id="acErr" role="alert" hidden></p><button class="pf-btn" id="acSave">Save</button></form>`); };

  const plain = () => history.replaceState(null, '', location.pathname);
  const gone = () => { me = null; phone = ''; plain(); guest(); };
  function draw() {
    if (!me) return;
    const [, what, no] = location.hash.match(/^#(\w+)(?:-(.+))?$/) || [], o = no && find(no);
    const html = what === 'orders' ? orders() : what === 'track' && o ? track(o) : what === 'order' && o ? order(o) : what === 'help' ? helpPage() : what === 'contact' ? contact() : what === 'edit' ? edit() : home();
    show(`<div class="pf ac-in">${html}</div>`, 'in'); scrollTo({ top: 0, behavior: 'instant' });
    if ($('acOut')) $('acOut').onclick = async () => { $('acOut').disabled = true; try { await api('logout', {}); } catch (err) { toast(err.message); $('acOut').disabled = false; return; } gone(); toast('You are logged out'); };
    if ($('acForm')) $('acForm').onsubmit = async (e) => {
      e.preventDefault(); say(''); $('acSave').disabled = true;
      try { me = await api('profile', { first_name: $('acFirst').value.trim(), last_name: $('acLast').value.trim(), email: $('acMail').value.trim(), avatar: box.querySelector('[name=avatar]:checked').value }); plain(); draw(); toast('Your details are saved'); }
      catch (err) { if (err.status === 401) { gone(); toast(err.message); return; } say(err.message); $('acSave').disabled = false; }
    };
  }
  function profile(d) { me = d; draw(); }
  addEventListener('hashchange', draw);

  api('me').then(profile, (err) => { if (err.status === 401) { plain(); guest(); } else show(`<div class="ac-card"><h1>Your profile</h1><p>${esc(err.message)}</p><button type="button" class="pf-btn" onclick="location.reload()">Try again</button></div>`); });
})();
