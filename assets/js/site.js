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
  /* بصفحة المنتج: الشريط يطلع كل ما كان زر الشراء برا الشاشة، قبله وبعده */
  if (heroEnd) { const cta = heroEnd.classList.contains('cta'); seen(heroEnd, (v, e) => { past = !v && (cta || e.boundingClientRect.bottom < 41); setDock(); }, { rootMargin: `-40px 0px ${cta ? -72 : 0}px 0px` }); }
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
    const at = () => tabs.findIndex(t => t.dataset.k === location.hash.slice(1)), k = at(); set(k > -1 ? k : 0);
    const jump = () => { const n = at(); if (n < 0) return; set(n); box.scrollIntoView({ block: 'start' }); }; addEventListener('hashchange', jump); if (k > -1) addEventListener('load', jump);
    addEventListener('resize', () => place(tabs[cur()])); if (document.fonts) document.fonts.ready.then(() => place(tabs[cur()]));
    $$('.arr button', box).forEach(b => b.addEventListener('click', () => { const r = $('.panel.on .row', box); r.scrollBy({ left: b.dataset.d * r.clientWidth * .8, behavior: smooth() }); }));
  });

  /* أي ماكينة */
  $$('[data-pick]').forEach(box => {
    const show = k => ['.mstack img', '.hp', '.pkl', '.md'].forEach(s => $$(s, box).forEach(e => { const on = e.dataset.k === k; e.classList.toggle('on', on); if (s === '.md') e.inert = !on; }));
    radios($('.opts', box), b => show(b.dataset.k)); show($('[aria-checked=true]', box).dataset.k);
  });

  /* عدّاد */
  $$('[data-n]').forEach(e => {
    const end = +e.dataset.n, pre = e.dataset.p || '', f = v => pre + String(v).replace(/\B(?=(\d{3})+$)/g, ','); if (calm.matches) return;
    e.style.minWidth = e.offsetWidth + 'px'; let done = 0;
    seen(e, v => { if (!v || done) return; done = 1; const t0 = performance.now(); (function go(t) { const k = Math.min(1, (t - t0) / 1300); e.textContent = f(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(go); })(t0); }, { threshold: .6 });
  });

  /* الآراء: الخيط يسحب البطاقات وحدة ورا وحدة، لحالها وبدون نهاية. الماوس ما يوقفها، والزر يوقفها */
  $$('[data-auto]').forEach(box => {
    const tr = $('.tags', box), it = $$('.tag', tr), rail = $('.rail', box), dots = $$('.dots i', box), pb = $('[data-pause]', box), N = it.length, small = matchMedia('(max-width:680px)');
    let pos = 0, from = 0, to = 0, t0 = 0, dur = 1050, wide = 370, vis = false, off = calm.matches, wait = 900, last = 0, raf = 0, v0 = 0, ang = 0, spin = 0, drag = null, keys = false;
    tr.classList.add('run');
    const size = () => { wide = it[0].offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 22); put(0); };
    const put = t => {
      it.forEach((e, k) => { let d = ((k - pos) % N + N) % N; if (d > N / 2) d -= N; e.style.transform = `translateX(${(-d * wide).toFixed(1)}px) rotate(${(ang + (calm.matches ? 0 : Math.sin(t / 1100 + k * 1.7) * .7)).toFixed(2)}deg)`; });
      rail.style.setProperty('--rx', (pos * wide % 14).toFixed(1) + 'px');
      const q = ((Math.round(pos) % N) + N) % N; dots.forEach((d, k) => d.classList.toggle('on', k === q));
    };
    const go = (n, ms) => { from = pos; to = n; t0 = 0; dur = ms || 1050; if (calm.matches) { pos = to; put(0); } };
    function frame(now) {
      raf = vis ? requestAnimationFrame(frame) : 0; const dt = Math.min(.034, (now - (last || now)) / 1000); last = now; const was = pos;
      if (!drag && pos !== to) { t0 = t0 || now; const k = Math.min(1, (now - t0) / dur), z = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; pos = k < 1 ? from + (to - from) * z : to; if (k === 1) { pos = to = ((to % N) + N) % N; } }
      else if (!drag && !off && !keys) { wait -= dt * 1000; if (wait <= 0) { wait = small.matches ? 3700 : 2500; go(to + 1); } }
      /* البطاقة معلّقة بالخيط: لما ينسحب تتأرجح وترجع */
      if (dt) { const v = (pos - was) * wide / dt, d = Math.abs(v) > 9000 ? 0 : v, a = (d - v0) / dt; v0 = d; spin += (-34 * ang - 3.2 * spin - Math.max(-9000, Math.min(9000, a)) * .02) * dt; ang = Math.max(-7, Math.min(7, ang + spin * dt)); }
      put(now);
    }
    seen(tr, v => { vis = v; if (v && !raf && !calm.matches) { last = 0; raf = requestAnimationFrame(frame); } }, { threshold: .15 });
    const ui = () => { pb.setAttribute('aria-label', off ? 'شغّلي الحركة' : 'وقّفي الحركة'); pb.firstElementChild.firstElementChild.setAttribute('href', off ? '#i-play' : '#i-pause'); }; ui();
    pb.addEventListener('click', () => { off = !off; wait = 300; ui(); });
    $$('[data-go]', box).forEach(b => b.addEventListener('click', () => { wait = 5000; go(Math.round(to) + +b.dataset.go, 700); }));
    tr.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(to) + d, 700); } });
    tr.addEventListener('focus', () => { keys = tr.matches(':focus-visible'); }); tr.addEventListener('blur', () => { keys = false; });
    tr.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, p: pos, t: performance.now(), v: 0, lx: e.clientX, on: false }; });
    tr.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.x, n = performance.now(); if (!drag.on && Math.abs(dx) > 6) { drag.on = true; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); }
      if (drag.on) { pos = drag.p + dx / wide; drag.v = drag.v * .7 + (e.clientX - drag.lx) / Math.max(1, n - drag.t) * .3; drag.t = n; drag.lx = e.clientX; if (calm.matches) put(0); }
    });
    const drop = () => { if (!drag) return; const d = drag; drag = null; tr.classList.remove('drag'); wait = 5000; if (d.on || pos !== to) go(Math.round(pos + d.v * 160 / wide * 1.6), 620); };
    tr.addEventListener('pointerup', drop); tr.addEventListener('pointercancel', drop); addEventListener('blur', drop);
    new ResizeObserver(size).observe(tr); size();
  });

  /* نقاط الصفوف اللي تنسحب بالإصبع */
  $$('.sdots').forEach(b => {
    const row = b.previousElementSibling, ds = $$('i', b), ch = [...row.children]; let t = 0;
    const mark = () => { t = 0; const m = row.getBoundingClientRect(), e = row.scrollWidth - row.clientWidth, s = Math.abs(row.scrollLeft); let q = 0, w = 1e9; ch.forEach((c, k) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - m.left - m.width / 2); if (d < w) { w = d; q = k; } }); if (s < 6) q = 0; else if (e - s < 6) q = ch.length - 1; ds.forEach((d, k) => d.classList.toggle('on', k === q)); };
    row.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(mark); }, { passive: true }); ds[0] && ds[0].classList.add('on');
  });

  /* القائمة المنسدلة */
  const sels = $$('.sel').map(box => {
    const b = $('button', box), ul = $('ul', box), li = $$('li', ul), out = $('.v', b); let a = 0, val = '';
    const act = n => { a = (n + li.length) % li.length; li.forEach((x, k) => x.classList.toggle('act', k === a)); b.setAttribute('aria-activedescendant', li[a].id); li[a].scrollIntoView({ block: 'nearest' }); };
    const tog = o => { if (o) box.classList.toggle('dn', innerHeight - b.getBoundingClientRect().bottom > 330); box.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (matchMedia('(max-width:680px) and (min-height:501px), (max-width:559px)').matches) root.classList.toggle('lock', o); if (o) act(Math.max(0, li.findIndex(x => x.getAttribute('aria-selected') === 'true'))); };
    const set = k => { li.forEach((x, q) => x.setAttribute('aria-selected', q === k)); val = li[k].dataset.v; out.textContent = li[k].textContent.trim(); box.dispatchEvent(new Event('change')); };
    b.addEventListener('click', () => tog(!box.classList.contains('open')));
    b.addEventListener('keydown', e => { const o = box.classList.contains('open'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); o ? act(a + (e.key === 'ArrowDown' ? 1 : -1)) : tog(true); } else if (o && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); act(e.key === 'Home' ? 0 : -1); } else if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); set(a); tog(false); } else if (o && (e.key === 'Escape' || e.key === 'Tab')) tog(false); });
    li.forEach((x, k) => x.addEventListener('click', () => { set(k); tog(false); b.focus({ preventScroll: true }); }));
    document.addEventListener('pointerdown', e => { if (box.classList.contains('open') && (!box.contains(e.target))) tog(false); });
    box.val = () => val; box.pick = v => { const k = li.findIndex(x => x.dataset.v === v); if (k > -1) set(k); }; return box;
  });

  /* الرسالة تنكتب قدامها */
  $$('[data-ask]').forEach(f => {
    const bub = $('.bub'), stage = $('.chips', f), nm = $('[name=n]', f), q = $('[name=q]', f), sel = $('.sel', f), er = $('.err', f), chk = $('[data-consent]', f); let st = null, ok = !chk;
    const line = () => {
      const o = ['السلام عليكم' + (nm.value.trim() ? '، أنا ' + nm.value.trim() : '') + '.'];
      if (st) o.push(st.dataset.m);
      const acc = $('[name=a]', f); if (acc && acc.value.trim()) o.push('حسابي: ' + acc.value.trim());
      if (f.dataset.about) o.push('سؤالي عن ' + f.dataset.about + '.');
      if (sel && sel.val()) o.push('ماكينتي: ' + sel.val());
      if (q.value.trim()) o.push(q.value.trim());
      if (chk && ok) o.push('أوافق على نشر الصورة وحسابي في موقع خيوط.');
      return o.join('\n');
    };
    const up = () => { bub.textContent = line(); const c = bub.parentElement; c.scrollTop = c.scrollHeight; };
    /* الخطأ بيوقف جنب الخانة اللي ناقصة، والمؤشر عليها */
    const tell = (el, t) => { el.closest('.fl').append(er); er.textContent = t; (el.matches('[role=radiogroup]') ? $('[role=radio]', el) : el).focus(); };
    if (stage) { radios(stage, b => { st = b; er.textContent = ''; up(); }); const w = new URLSearchParams(location.search).get('stage') || f.dataset.stage; const b = w && $(`[data-s="${w}"]`, stage); if (b) b.click(); }
    if (chk) chk.addEventListener('click', () => { ok = !ok; chk.setAttribute('aria-checked', ok); er.textContent = ''; up(); });
    f.addEventListener('input', () => { er.textContent = ''; up(); }); if (sel) { sel.addEventListener('change', () => { up(); if (sel.val() === 'ماكينة ثانية' && !q.value) { q.placeholder = 'اكتبي موديل ماكينتك، وسؤالك عنها'; setTimeout(() => q.focus(), 0); } }); if (f.dataset.mach) sel.pick(f.dataset.mach); } up();
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (stage && !st) return tell(stage, 'اختاري مرحلتك أول، عشان نعرف كيف نساعدك.');
      if (chk && !nm.value.trim()) return tell(nm, 'اكتبي اسمك مثل ما تبينه يظهر.');
      if (chk && !ok) return tell(chk, 'نحتاج موافقتك قبل ما ننشر شي.');
      er.textContent = ''; window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(line()), '_blank', 'noopener');
    });
  });

  /* دروس الدورة: فتح كل الأقسام، والبحث باسم الدرس */
  $$('[data-syl]').forEach(box => {
    const gs = $$('.sy', box), all = $('[data-all]', box), inp = $('#fnd', box), say = $('.fnd p', box), full = () => gs.every(g => g.open);
    if (all) all.addEventListener('click', () => { const o = !full(); gs.forEach(g => { g.open = o; }); });
    gs.forEach(g => g.addEventListener('toggle', () => all && all.setAttribute('aria-expanded', full())));
    /* رابط لدرس بعينه: قسمه ينفتح، والدرس يتعلّم */
    const to = () => { const m = /^#l-\d+$/.exec(location.hash), li = m && $(m[0], box); if (!li) return; box.classList.add('now'); li.closest('.sy').open = true; $$('.at', box).forEach(x => x.classList.remove('at')); li.classList.add('at'); requestAnimationFrame(() => { li.scrollIntoView({ block: 'center', behavior: 'instant' }); box.classList.remove('now'); }); };
    addEventListener('hashchange', to); if (/^#l-/.test(location.hash)) { to(); addEventListener('load', to); }
    if (!inp) return;
    const pl = s => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
    const was = gs.map(g => g.open), li = $$('li', box).map(e => ({ e, g: e.closest('.sy'), x: $('.lx', e), t: $('.lx', e).textContent }));
    inp.addEventListener('input', () => {
      const q = pl(inp.value.trim()), hit = new Set(); let n = 0;
      li.forEach(o => {
        const p = pl(o.t), i = q ? p.indexOf(q) : 0; o.e.hidden = i < 0; o.x.textContent = o.t; if (!q || i < 0) return; n++; hit.add(o.g);
        if (p.length === o.t.length) { const m = document.createElement('mark'); m.textContent = o.t.slice(i, i + q.length); o.x.replaceChildren(o.t.slice(0, i), m, o.t.slice(i + q.length)); }
      });
      gs.forEach((g, k) => { g.hidden = !!q && !hit.has(g); g.open = q ? hit.has(g) : was[k]; });
      say.textContent = !q ? '' : !n ? 'ما لقينا درس بهذا الاسم. جرّبي كلمة ثانية.' : n === 1 ? 'درس واحد' : n === 2 ? 'درسين' : n + (n < 11 ? ' دروس' : ' درس');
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
      form.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim().replace(/\s+/g, ' '); if (!t) { say.textContent = 'اكتبي الاسم أول، وبعدها نطرّزه.'; inp.focus(); return; } say.textContent = ''; mine = true; words[w] = t; sew(t); if (innerWidth < 700) inp.blur(); });
      const cur = () => mine ? words[w] : words[w];
      radios($('[data-thread]', box), b => { col = b.dataset.c; sew(cur()); });
      radios($('[data-cloth]', box), b => { cloth.style.setProperty('--c', b.dataset.c); const t = $('[data-thread] [aria-checked=true]', box); if (b.dataset.t && t.dataset.c === b.dataset.x) $(`[data-thread] [data-c="${b.dataset.t}"]`, box).click(); });
    }
    if ('requestIdleCallback' in window) requestIdleCallback(() => sew(words[0]), { timeout: 700 }); else setTimeout(() => sew(words[0]), 200);
  });
})();
