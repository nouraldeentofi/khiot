/* المتجر: قسم، ماركة، ترتيب. البطاقات بتنزلق لمكانها الجديد، والشريط فوق ما بيتحرك */
(function () {
  'use strict';
  const box = document.querySelector('[data-shop]'); if (!box) return;
  const $$ = (s, r) => [...(r || box).querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)');
  const grid = box.querySelector('.pg'), bar = box.querySelector('.fbs'), all = [...grid.children], cards = all.filter(e => e.classList.contains('pc')), heads = all.filter(e => !e.classList.contains('pc')), tile = box.querySelector('.tile');
  const fb = $$('.fb'), bb = $$('.bb0'), sel = box.querySelector('[data-sort]'), cnt = box.querySelector('.cnt');
  const TO = { all: '', course: 'courses', pkg: 'packages', mach: 'machines', train: 'training' };
  let g = 'all', b = 'all', s = 'default', busy = false;
  const L = JSON.parse(box.dataset.count), label = n => (n < 3 ? L[n - 1] : n < 11 ? L[2] : L[3]).replace('{n}', `<span class="n" dir="ltr">${n}</span>`);
  /* بطاقة «ماكينتك مو هنا؟» بتكمّل السطر الأخير، قد ما بقي فيه */
  const fill = () => { const c = getComputedStyle(grid).gridTemplateColumns.split(' ').length, r = cards.filter(x => !x.hidden && x.dataset.g === 'train').length % c; tile.style.gridColumn = r ? 'span ' + (c - r) : '1/-1'; tile.classList.toggle('wd', !r || c - r > 1); };

  function paint(move) {
    const y0 = new Map(), H = innerHeight, near = r => r.bottom > -200 && r.top < H + 200;
    if (move) all.forEach(e => { if (!e.hidden) y0.set(e, e.getBoundingClientRect()); });
    const flat = s !== 'default', on = c => (g === 'all' || c.dataset.g === g) && (g !== 'train' || b === 'all' || c.dataset.b === b);
    /* نفس السعر؟ بيبقى الترتيب المقترح */
    const list = flat ? [...cards].sort((x, y) => (x.dataset.p - y.dataset.p) * (s === 'low' ? 1 : -1) || cards.indexOf(x) - cards.indexOf(y)) : all;
    if (flat) grid.append(...heads, ...list); else grid.append(...all);
    let n = 0; cards.forEach(c => { c.hidden = !on(c); n += !c.hidden; }); heads.forEach(h => { h.hidden = flat || (g !== 'all' && h.dataset.g !== g); });
    box.dataset.g = g; box.toggleAttribute('data-flat', flat); fill(); fb.forEach(x => x.setAttribute('aria-pressed', x.dataset.f === g)); bb.forEach(x => x.setAttribute('aria-pressed', x.dataset.b === b)); cnt.innerHTML = label(n);
    const f = fb.find(x => x.dataset.f === g), r = f.parentElement; r.scrollTo({ left: f.offsetLeft - (r.clientWidth - f.offsetWidth) / 2, behavior: move && !calm.matches ? 'smooth' : 'instant' });
    if (!move) return;
    /* الشريط ملزوق فوق؟ النتائج بتبلّش تحته مباشرة */
    const under = bar.getBoundingClientRect().bottom, first = all.find(e => !e.hidden && e.getBoundingClientRect().height), top = grid.getBoundingClientRect().top, row = innerWidth < 1280 ? 72 : 0;
    if (first && top < under + row - 4) scrollBy({ top: top - under - row, behavior: 'instant' });
    if (calm.matches) return;
    all.forEach(e => {
      if (e.hidden) return; const a = y0.get(e), z = e.getBoundingClientRect(); if (!near(z)) return;
      if (a && near(a)) { const dx = a.left - z.left, dy = a.top - z.top; if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.75,.25,1)' }); }
      else e.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)' });
    });
  }
  const save = () => history.replaceState({ g, b, s, y: scrollY }, '', location.pathname + location.search + (TO[g] ? '#' + TO[g] + (g === 'train' && b !== 'all' ? '-' + b : '') : ''));
  const read = () => { const m = /^#([a-z]+)(?:-([a-z]+))?$/.exec(location.hash) || [], k = Object.keys(TO).find(x => TO[x] && TO[x] === m[1]); g = k || 'all'; b = k === 'train' && bb.some(x => x.dataset.b === m[2]) ? m[2] : 'all'; };

  fb.forEach(x => x.addEventListener('click', () => { if (g === x.dataset.f) return; g = x.dataset.f; b = 'all'; if (g === 'train' && s !== 'default') { s = 'default'; busy = true; sel.pick && sel.pick('default'); busy = false; } paint(true); save(); }));
  bb.forEach(x => x.addEventListener('click', () => { if (b === x.dataset.b) return; b = x.dataset.b; paint(true); save(); }));
  sel.addEventListener('change', () => { if (busy || s === sel.val()) return; s = sel.val(); paint(true); save(); });
  addEventListener('hashchange', () => { read(); s = 'default'; paint(false); scrollTo(0, 0); });
  addEventListener('pagehide', save); addEventListener('resize', fill);

  /* رجعت من صفحة منتج: نفس القسم ونفس المكان */
  const was = history.state; read(); if (was && was.g) { ({ g, b, s } = was); history.scrollRestoration = 'manual'; }
  paint(false);
  addEventListener('load', () => { if (s !== 'default' && sel.pick) { busy = true; sel.pick(s); busy = false; } if (was && was.y) scrollTo({ top: was.y, behavior: 'instant' }); });
})();
