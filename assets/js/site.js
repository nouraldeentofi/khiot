(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), WA = document.body.dataset.wa;
  const smooth = () => calm.matches ? 'auto' : 'smooth';
  const seen = (el, fn, o) => new IntersectionObserver((e) => e.forEach(x => fn(x.isIntersecting, x)), o || {}).observe(el);

  /* ظهور الأقسام */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => io.observe(e));

  /* الحركة توقف برا الشاشة: أخف على البطارية والجوال */
  $$('main>section').forEach(x => seen(x, v => x.classList.toggle('far', !v), { rootMargin: '120px 0px' }));

  /* الدرزة فوق: تمشي مع القراءة */
  const th = $('.thread'), dock = $('.dock'), heroEnd = $('[data-hero]'); let tick = 0, quiet = new Set();
  const cssBar = CSS.supports('animation-timeline:scroll()') && !calm.matches;
  function onScroll() {
    tick = 0; const y = scrollY;
    root.classList.toggle('scrolled', y > 24);
    if (th && !cssBar) { const m = root.scrollHeight - innerHeight; th.style.setProperty('--p', m > 0 ? Math.min(1, y / m).toFixed(4) : 0); }
  }
  let past = false; const setDock = () => dock && dock.classList.toggle('on', past && !quiet.size);
  if (heroEnd) seen(heroEnd, (v, e) => { past = !v && e.boundingClientRect.bottom < 41; setDock(); }, { rootMargin: '-40px 0px 0px 0px' });
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(onScroll); }, { passive: true });
  addEventListener('resize', onScroll); onScroll();
  $$('[data-quiet]').forEach(q => seen(q, (v) => { v ? quiet.add(q) : quiet.delete(q); setDock(); }));

  /* نوافذ */
  const sheet = $('#menu');
  function open(d) { d.showModal(); root.classList.add('lock'); }
  $$('dialog').forEach(d => {
    d.addEventListener('close', () => { root.classList.remove('lock'); const f = $('.fr', d); if (f) f.textContent = ''; });
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
  });
  $$('[data-menu]').forEach(b => b.addEventListener('click', () => open(sheet)));
  if (sheet) $$('a', sheet).forEach(a => a.addEventListener('click', () => sheet.close()));
  const vid = $('#video');
  $$('[data-yt]').forEach(b => b.addEventListener('click', () => {
    $('.bar b', vid).textContent = b.dataset.t;
    const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&hl=ar'; f.title = b.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    $('.fr', vid).replaceChildren(f); open(vid);
  }));

  /* مجموعة خيارات: أسهم الكيبورد */
  function radios(box, pick) {
    const it = $$('[role=radio]', box);
    const set = (i, foc) => { it.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); if (foc) it[i].focus(); pick(it[i], i); };
    it.forEach((b, i) => {
      b.addEventListener('click', () => set(i));
      b.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); set((i + d + it.length) % it.length, true); } });
    });
    return set;
  }

  /* تبويبات */
  $$('[data-tabs]').forEach(box => {
    const bar = $('.tabs', box), tabs = $$('[role=tab]', bar), pans = $$('.panel', box), ink = $('.ink', bar);
    const place = t => { ink.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth})`; };
    const set = (i, foc) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; pans[k].classList.toggle('on', k === i); pans[k].inert = k !== i; });
      const t = tabs[i]; place(t);
      bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: smooth() }); if (foc) t.focus({ preventScroll: true });
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => set(i)); t.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); set((i + d + tabs.length) % tabs.length, true); } }); });
    const cur = () => tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const h = location.hash.slice(1), k = tabs.findIndex(t => t.dataset.k === h); set(k > -1 ? k : 0);
    addEventListener('resize', () => place(tabs[cur()])); if (document.fonts) document.fonts.ready.then(() => place(tabs[cur()]));
    $$('.arr button', box).forEach(b => b.addEventListener('click', () => { const r = $('.panel.on .row', box); r.scrollBy({ left: b.dataset.d * r.clientWidth * .8, behavior: smooth() }); }));
  });

  /* أي ماكينة */
  $$('[data-pick]').forEach(box => {
    const show = k => ['.mstack img', '.hp', '.md'].forEach(s => $$(s, box).forEach(e => { const on = e.dataset.k === k; e.classList.toggle('on', on); if (s === '.md') e.inert = !on; }));
    radios($('.opts', box), b => show(b.dataset.k)); show($('[aria-checked=true]', box).dataset.k);
  });

  /* عدّاد */
  $$('[data-n]').forEach(e => {
    const end = +e.dataset.n, pre = e.dataset.p || '', f = v => pre + String(v).replace(/\B(?=(\d{3})+$)/g, ','); if (calm.matches) return;
    e.style.minWidth = e.offsetWidth + 'px'; let done = 0;
    seen(e, v => { if (!v || done) return; done = 1; const t0 = performance.now(); (function go(t) { const k = Math.min(1, (t - t0) / 1300); e.textContent = f(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(go); })(t0); }, { threshold: .6 });
  });

  /* الآراء: تتحرك لحالها، وتوقف متى ما بغيتي */
  $$('[data-auto]').forEach(box => {
    const tr = $('.tags', box), it = $$('.tag', tr), dots = $$('.dots i', box), pb = $('[data-pause]', box); let i = 0, ht = 0, vis = false, hold = false, off = calm.matches;
    const go = n => { i = (n + it.length) % it.length; const a = it[i].getBoundingClientRect(), b = tr.getBoundingClientRect(); tr.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: smooth() }); };
    const mark = () => { const b = tr.getBoundingClientRect(), m = b.left + b.width / 2; let q = 0, w = 1e9; it.forEach((t, k) => { const r = t.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - m); if (d < w) { w = d; q = k; } }); const e = tr.scrollWidth - tr.clientWidth; if (Math.abs(tr.scrollLeft) < 4) q = 0; else if (e - Math.abs(tr.scrollLeft) < 4) q = it.length - 1; i = q; dots.forEach((d, k) => d.classList.toggle('on', k === q)); };
    let t = 0; tr.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; mark(); }); }, { passive: true }); mark();
    $$('[data-go]', box).forEach(b => b.addEventListener('click', () => { hold = true; go(i + +b.dataset.go); clearTimeout(ht); ht = setTimeout(() => hold = false, 6000); }));
    const ui = () => { pb.setAttribute('aria-label', off ? 'شغّلي الحركة' : 'وقّفي الحركة'); pb.firstElementChild.firstElementChild.setAttribute('href', off ? '#i-play' : '#i-pause'); }; ui();
    pb.addEventListener('click', () => { off = !off; ui(); });
    ['pointerenter', 'focusin', 'touchstart'].forEach(e => tr.addEventListener(e, () => hold = true, { passive: true }));
    ['pointerleave', 'focusout', 'touchend'].forEach(e => tr.addEventListener(e, () => setTimeout(() => hold = false, 2500), { passive: true }));
    seen(tr, v => vis = v, { threshold: .4 });
    setInterval(() => { if (vis && !hold && !off && !document.hidden) go(i + 1); }, 4600);
  });

  /* القائمة المنسدلة */
  const sels = $$('.sel').map(box => {
    const b = $('button', box), ul = $('ul', box), li = $$('li', ul), out = $('.v', b); let a = 0, val = '';
    const act = n => { a = (n + li.length) % li.length; li.forEach((x, k) => x.classList.toggle('act', k === a)); b.setAttribute('aria-activedescendant', li[a].id); li[a].scrollIntoView({ block: 'nearest' }); };
    const tog = o => { box.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (matchMedia('(max-width:680px)').matches) root.classList.toggle('lock', o); if (o) act(Math.max(0, li.findIndex(x => x.getAttribute('aria-selected') === 'true'))); };
    const set = k => { li.forEach((x, q) => x.setAttribute('aria-selected', q === k)); val = li[k].dataset.v; out.textContent = li[k].textContent.trim(); box.dispatchEvent(new Event('change')); };
    b.addEventListener('click', () => tog(!box.classList.contains('open')));
    b.addEventListener('keydown', e => { const o = box.classList.contains('open'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); o ? act(a + (e.key === 'ArrowDown' ? 1 : -1)) : tog(true); } else if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); set(a); tog(false); } else if (o && (e.key === 'Escape' || e.key === 'Tab')) tog(false); });
    li.forEach((x, k) => x.addEventListener('click', () => { set(k); tog(false); b.focus({ preventScroll: true }); }));
    document.addEventListener('pointerdown', e => { if (box.classList.contains('open') && (!box.contains(e.target))) tog(false); });
    box.val = () => val; return box;
  });

  /* الرسالة تنكتب قدامها */
  $$('[data-ask]').forEach(f => {
    const bub = $('.bub'), stage = $('.chips', f), nm = $('[name=n]', f), q = $('[name=q]', f), sel = $('.sel', f), er = $('.err', f), chk = $('[data-consent]', f); let st = null, ok = !chk;
    const line = () => {
      const o = ['السلام عليكم' + (nm.value.trim() ? '، أنا ' + nm.value.trim() : '') + '.'];
      if (st) o.push(st.dataset.m);
      const acc = $('[name=a]', f); if (acc && acc.value.trim()) o.push('حسابي: ' + acc.value.trim());
      if (sel && sel.val()) o.push('ماكينتي: ' + sel.val());
      if (q.value.trim()) o.push(q.value.trim());
      if (chk && ok) o.push('أوافق على نشر الصورة وحسابي في موقع خيوط.');
      return o.join('\n');
    };
    const up = () => { bub.textContent = line(); };
    if (stage) { radios(stage, b => { st = b; er.textContent = ''; up(); }); const w = new URLSearchParams(location.search).get('stage') || f.dataset.stage; const b = w && $(`[data-s="${w}"]`, stage); if (b) b.click(); }
    if (chk) chk.addEventListener('click', () => { ok = !ok; chk.setAttribute('aria-checked', ok); er.textContent = ''; up(); });
    f.addEventListener('input', up); if (sel) sel.addEventListener('change', up); up();
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (stage && !st) { er.textContent = 'اختاري مرحلتك أول، عشان نعرف كيف نساعدك.'; $('[role=radio]', stage).focus(); return; }
      if (chk && !nm.value.trim()) { er.textContent = 'اكتبي اسمك مثل ما تبينه يظهر.'; nm.focus(); return; }
      if (chk && !ok) { er.textContent = 'نحتاج موافقتك قبل ما ننشر شي.'; chk.focus(); return; }
      er.textContent = ''; window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(line()), '_blank', 'noopener');
    });
  });

  /* الطارة: الاسم يتطرّز غرزة غرزة */
  $$('[data-hoop]').forEach(async box => {
    const S = window.Stitch, cv = $('canvas', box), hoop = $('.hoop', box), nd = $('.needle', box), form = $('form', box), cloth = $('.cloth', box), say = $('[data-say]', box);
    const D = innerWidth < 700 ? 640 : 800, x = cv.getContext('2d'), G = D / 230; cv.width = cv.height = D;
    const words = (box.dataset.hoop || 'خيوط').split('|'); let w = 0, col = '#753846', plan = [], at = 0, raf = 0, mine = false, vis = true, timer = 0;
    try { await document.fonts.load('80px Lalezar', 'خيوط'); } catch (e) { }
    function sew(t, now) {
      cancelAnimationFrame(raf); clearTimeout(timer); cv.classList.add('off');
      const m = S.textMask(t, D, D, { font: 'Lalezar', size: D * .5, fit: .74, fitH: .5, cy: .5, dir: /[a-z]/i.test(t) ? 'ltr' : 'rtl' });
      plan = S.plan(S.alphaOf(m), D, D, { gap: G, rtl: !/[a-z]/i.test(t) }); at = 0; cv.setAttribute('aria-label', 'كلمة «' + t + '» مطرّزة على القماش');
      if (calm.matches || now) { x.clearRect(0, 0, D, D); plan.forEach(s => S.draw(x, s, col, G)); cv.classList.remove('off'); at = plan.length; return; }
      timer = setTimeout(() => { x.clearRect(0, 0, D, D); cv.classList.remove('off'); hoop.classList.add('sewing'); step(); }, 430);
    }
    // الاسم الجديد يتحضّر بس لما الطارة قدام العين والصفحة واقفة، عشان التمرير ما يعلق
    let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
    function next(ms) { timer = setTimeout(() => { if (!vis || performance.now() - moved < 400) return next(500); sew(words[w = (w + 1) % words.length]); }, ms); }
    let box0; const size = () => { box0 = [cloth.clientWidth / D, cloth.offsetLeft, cloth.offsetTop]; }; new ResizeObserver(size).observe(cloth); size();
    function step() {
      if (!vis) return;
      const n = Math.max(4, Math.ceil(plan.length / 170)); let s;
      for (let k = 0; k < n && at < plan.length; k++) S.draw(x, s = plan[at++], col, G);
      if (s) { const [r, o, top] = box0, up = at % 2; nd.style.transform = `translate(${o + (up ? s.x1 : s.x2) * r}px,${top + (up ? s.y1 : s.y2) * r - (up ? 5 : 0)}px)`; }
      if (at < plan.length) raf = requestAnimationFrame(step);
      else { hoop.classList.remove('sewing'); if (!mine) next(3400); }
    }
    seen(hoop, v => { const was = vis; vis = v; if (v && !was) { if (at < plan.length && hoop.classList.contains('sewing')) step(); } });
    const inp = form && $('input', form);
    if (form) {
      form.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim().replace(/\s+/g, ' '); if (!t) { say.textContent = 'اكتبي اسم أول، وبعدها نطرّزه.'; inp.focus(); return; } say.textContent = ''; mine = true; words[w] = t; sew(t); if (innerWidth < 700) inp.blur(); });
      const cur = () => mine ? words[w] : words[w];
      radios($('[data-thread]', box), b => { col = b.dataset.c; sew(cur()); });
      radios($('[data-cloth]', box), b => { cloth.style.setProperty('--c', b.dataset.c); const t = $('[data-thread] [aria-checked=true]', box); if (b.dataset.t && t.dataset.c === b.dataset.x) $(`[data-thread] [data-c="${b.dataset.t}"]`, box).click(); });
    }
    if ('requestIdleCallback' in window) requestIdleCallback(() => sew(words[0]), { timeout: 700 }); else setTimeout(() => sew(words[0]), 200);
  });
})();
