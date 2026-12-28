/* Demo only: ten colours (118 to 127) for the wall behind the opening bottle, with a bar to change them. The animation stays the same. */
(() => {
  /* name, wall (middle, between, edge), words, small words, gold, mist, light behind the perfume, light wall? */
  const L = [
    ['Dark chocolate', '#6E3B1D', '#3A1D0E', '#1E0E07', '#FBF1E0', '#E6D8C4', '#E0A664', '255,236,206', '255,170,70,.5'],
    ['Wine red', '#74202F', '#3E0F19', '#20070C', '#FBEDE6', '#EACFC8', '#E6AE78', '255,232,222', '255,150,80,.45'],
    ['Black and gold', '#4A3216', '#19120A', '#0B0906', '#FBF1E0', '#DDD2BF', '#DDA85E', '255,238,208', '255,180,80,.5'],
    ['Cognac', '#C5834A', '#8A4F23', '#522B10', '#FFF6E8', '#FBE6CC', '#FFD59A', '255,243,224', '255,205,120,.5'],
    ['Olive green', '#6B6A3E', '#3A3A20', '#1D1D10', '#F8F3E0', '#DDD9C2', '#E0B56C', '250,244,220', '255,190,90,.42'],
    ['Warm taupe', '#A28A70', '#6B5745', '#43352A', '#FFF8EC', '#F1E5D5', '#F5CB92', '255,246,232', '255,205,130,.42'],
    ['Ivory', '#FFFBF3', '#F2E6CD', '#DDC9A3', '#33271A', '#574530', '#8E5B28', '214,158,76', '255,196,96,.5', 1],
    ['Champagne gold', '#F6E4BC', '#DBBB7F', '#B08A4C', '#2F1D0A', '#432D14', '#6B4012', '255,251,240', '255,236,180,.7', 1],
    ['Rose beige', '#FBEDE2', '#E9CBB8', '#C99E87', '#3A2018', '#553428', '#8A4B2C', '255,250,246', '255,205,140,.6', 1],
    ['Pearl white', '#FFFFFF', '#F3EFE9', '#D9D1C6', '#2B2622', '#524A42', '#8E5B28', '206,160,96', '255,206,120,.42', 1]
  ];
  const ana = document.getElementById('anatomySection'), st = document.createElement('style'), bar = document.createElement('nav'); let i = Math.max(0, L.findIndex((_, k) => '#' + (118 + k) === location.hash));
  bar.id = 'cbar'; bar.innerHTML = '<button type="button" aria-label="Previous colour">&#9664;&#xFE0E;</button><div aria-live="polite"><b></b><small></small></div><button type="button" aria-label="Next colour">&#9654;&#xFE0E;</button>';
  const base = `#cbar{position:fixed;inset:auto 0 0;height:66px;z-index:900;background:#F6EFE0;color:#2b2016;display:grid;grid-template-columns:60px minmax(0,330px) 60px;justify-content:center;align-items:center;gap:10px;padding:0 12px;box-shadow:0 -1px 0 #0002;font:600 16px/1.25 "Plus Jakarta Sans",sans-serif}
#cbar button{height:48px;border:0;border-radius:12px;background:#2b2016;color:#F6EFE0;font-size:20px;cursor:pointer}#cbar button:focus-visible{outline:3px solid #BD7D3F;outline-offset:2px}#cbar div{text-align:center}#cbar b{display:block}#cbar small{font-size:13px;font-weight:500;color:#5c4d3c}
.mz-ana .mz-cp{bottom:calc(clamp(30px,7vh,72px) + 56px)}.ask-deshme-pill{bottom:82px!important}@media(max-width:800px){.mz-ana .mz-cp{bottom:84px}}`;
  function put(n) {
    i = (n + L.length) % L.length; const [name, a, b, c, ink, low, gold, mist, glow, light] = L[i]; ana.dataset.mist = mist; ana.toggleAttribute('data-dark', !light);
    st.textContent = base + `.mz-ana,.mz-ana .mz-cp h2{color:${ink}}.mz-ana{background:${c}}.mz-ana .mz-stage{background:radial-gradient(circle at 50% 50%,${a} 0,${b} 48%,${c} 100%)}
.mz-ana .mz-note span,.mz-ana .mz-cp p{color:${low}}.mz-ana .mz-kick,.mz-ana .mz-cp h2 em{color:${gold}}.mz-ana .mz-note s{background:${gold}}.mz-ana .mz-btn{background:${light ? '#33271A' : gold};color:${light ? '#FFF6E4' : '#1d1005'}}
.mz-glow{background:radial-gradient(closest-side,rgba(${glow}),rgba(${glow.replace(/[\d.]+$/, (x) => x * .36)}) 45%,transparent)}
${light ? '.mz-rig img[data-k=pump]{filter:drop-shadow(0 0 0 #4d3110) drop-shadow(0 0 0 #4d3110)}.mz-rig img[data-k=ball]{filter:drop-shadow(0 0 0 #b86f10) drop-shadow(0 0 0 #b86f10) contrast(1.08)}.mz-rig img[data-k=glass]{filter:brightness(.5) sepia(.45) saturate(1.25) contrast(1.25)}' : ''}`;
    bar.querySelector('b').textContent = `${118 + i} · ${name}`; bar.querySelector('small').textContent = `${i + 1} / ${L.length} · scroll to see it move`; dispatchEvent(new Event('scroll'));
  }
  const near = () => { const y = scrollY, a = ana.offsetTop, m = a + ana.offsetHeight - innerHeight; if (y < a - 60 || y > m + 60) scrollTo({ top: a + (m - a) * .55, behavior: 'instant' }); };
  const [prev, next] = bar.querySelectorAll('button'); prev.onclick = () => { put(i - 1); near(); }; next.onclick = () => { put(i + 1); near(); };
  document.head.append(st); document.body.append(bar); put(i); window.deshmeColour = put;
  history.scrollRestoration = 'manual'; addEventListener('load', () => setTimeout(() => scrollTo({ top: ana.offsetTop, behavior: 'instant' }), 300));
})();
