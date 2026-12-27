/* صفحات الطلب: السلة، إتمام الطلب، الشكر، والسياسات.
   أول رسمة بتصير جوّا الصفحة نفسها (KO)، وهون بس اللي بيصير بعدها */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), K = window.KO, C = window.Cart;
  const put = (k, v, b) => { try { (b ? sessionStorage : localStorage).setItem(k, v); return true; } catch (e) { return false; } }, forget = (k, b) => { try { (b ? sessionStorage : localStorage).removeItem(k); } catch (e) { } };
  const say = $('#say'), tell = t => { say.textContent = ''; requestAnimationFrame(() => { say.textContent = t; }); };
  /* الشريط تحت مكتوب بعد الصفحة، فبياخد رقمه ورابطه من هون */
  const dock = () => { const l = K.read(); $$('.dock [data-total]').forEach(e => { e.textContent = K.fmt(K.sum(l)); }); $$('.dock [data-pay]').forEach(e => { e.href = C.pay(); }); };
  if (K) dock();

  /* الرقم بيعدّ للجديد، وما بيحرّك شي حواليه */
  function roll(e, to) {
    const from = +e.textContent.replace(/\D/g, '') || 0; cancelAnimationFrame(e.raf || 0);
    if (calm.matches || from === to || !e.offsetParent) { e.textContent = K.fmt(to); return; }
    const t0 = performance.now(), go = t => { const k = Math.min(1, Math.max(0, t - t0) / 560); e.textContent = K.fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))); if (k < 1) e.raf = requestAnimationFrame(go); }; e.raf = requestAnimationFrame(go);
  }

  /* ───── رجعت من صفحة الدفع؟ بنسألها، وما بنفضّي شي من عنّا */
  const sent = $('#sent');
  document.addEventListener('click', e => { if (K && e.target.closest('[data-pay]')) put('khiot-sent', K.list(K.read())); });
  if (sent) $('[data-yes]', sent).addEventListener('click', () => { forget('khiot-sent'); C.clear(); K.paint(); scrollTo(0, 0); $('.o-empty h1').focus({ preventScroll: true }); });

  /* ───── السلة */
  const rows = $('#rows');
  if (rows) {
    const all = () => $$('.o-row', rows), num = e => +$('[data-f=q]', e).textContent, hide = (e, on) => { e.classList.toggle('o-off', on); e.inert = on; };
    const steps = (e, q) => { const [a, b] = $$('.o-q button', e); a.setAttribute('aria-disabled', q <= 1); b.setAttribute('aria-disabled', q >= C.max(e.dataset.id)); };
    const fold = (e, on) => { e.classList.toggle('gone', on); $('.o-fc', e).inert = on; $('.o-bk', e).inert = !on; };
    const sync = () => {
      const l = C.items(), has = new Map(l.map(x => [String(x.id), x.q])), k = K.kinds(l), sum = K.sum(l);
      if (l.length) root.classList.add('hold');
      all().forEach(e => { const q = has.get(e.dataset.id); fold(e, !q); if (q) { $('[data-f=q]', e).textContent = q; steps(e, q); roll($('[data-f=pr]', e), q * K.I[e.dataset.id][1]); } has.delete(e.dataset.id); });
      has.forEach((q, id) => { const e = K.row('t-row', { id, q }); rows.append(e); steps(e, q); });
      $$('[data-total]').forEach(e => roll(e, sum)); $$('[data-count]').forEach(e => { e.textContent = l.length ? K.many(K.count(l)) : ''; });
      /* الملاحظات والتنبيه بيختفو بمكانهم، فما بيتحرك شي تحت إيدها */
      $$('[data-if]').forEach(e => { const on = e.dataset.if.split(' ').some(x => k.has(x)); if (on) e.hidden = false; hide(e, !on); });
      const h = $('#hint'), r = K.hint(l); if (!h.hidden) hide(h, !r || $('p', h).textContent !== r.t);
      const go = $('[data-go]'); go.classList.toggle('has', !l.length); go.href = l.length ? 'checkout.html' : 'shop.html';
    };
    const drop = e => { C.drop(e.dataset.id); $('[data-undo]', e).focus({ preventScroll: true }); tell($('.o-bk b', e).textContent + '، ' + $('.o-bk span', e).textContent); };
    rows.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; const e = b.closest('.o-row'), id = e.dataset.id;
      if (b.matches('[data-out]')) drop(e);
      /* رجّعيه: نفس المكان ونفس العدد، من ترتيب الأسطر */
      else if (b.matches('[data-undo]')) { const on = new Set(C.items().map(x => String(x.id))); C.put(all().filter(x => x === e || on.has(x.dataset.id)).map(x => ({ id: +x.dataset.id, q: num(x) }))); $('[data-out]', e).focus({ preventScroll: true }); }
      else { const q = num(e) + +b.dataset.d; if (q >= 1 && q <= C.max(id)) C.set(id, q); }
    });
    $('#hint button').addEventListener('click', () => { const e = all().find(x => x.dataset.id === $('#hint').dataset.d); if (e) drop(e); });
    all().forEach(e => steps(e, num(e))); document.addEventListener('cart', sync);
    addEventListener('pageshow', e => { if (e.persisted) { sync(); sent.hidden = !K.sent(K.read()); } });
  }

  /* ───── إتمام الطلب */
  const form = $('#wf');
  if (form) {
    const b = $('#hb'), pa = $('#pa'), bub = $('#bub'), nm = $('#wn'), ct = $('#wc'), nt = $('#wt'), E = JSON.parse($('#oe').textContent), M = K.D.m, ship = () => K.kinds(K.read()).has('s');
    const how = () => { root.dataset.how = b.checked ? 'b' : 'a'; pa.inert = b.checked; form.inert = !b.checked; };
    const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]), val = e => e.value.trim().replace(/\s+/g, ' '), pay = () => $('[name=p]:checked', form);
    const text = () => {
      const l = K.read(), o = [M.hello, ...l.map(x => fill(M.line, { name: K.I[x.id][0].replace(/\w$/, '$&\u200f'), q: x.q, sum: K.fmt(x.q * K.I[x.id][1]) })), fill(M.total, { total: K.fmt(K.sum(l)) })];
      if (val(nm)) o.push(fill(M.name, { name: val(nm) })); if (ship() && val(ct)) o.push(fill(M.city, { city: val(ct) }));
      if (pay()) o.push(fill(M.pay, { pay: pay().value })); if (val(nt)) o.push(fill(M.note, { note: val(nt) })); return o.join('\n');
    };
    const up = end => { bub.textContent = text(); const c = bub.parentElement; c.scrollTop = end ? c.scrollHeight : 0; };
    /* الخطأ بيطلع بس بعد الضغطة، تحت الخانة اللي ناقصة، والمؤشر عليها */
    const er = $('#oer'), miss = (el, t) => { el.closest('.fl').append(er); er.textContent = t; if (el.name !== 'p') el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'oer'); el.focus(); };
    form.addEventListener('input', e => { er.textContent = ''; $$('[aria-describedby=oer]', form).forEach(x => { x.removeAttribute('aria-describedby'); x.removeAttribute('aria-invalid'); }); up(1); });
    form.addEventListener('submit', ev => {
      ev.preventDefault(); if (val(nm).length < 2) return miss(nm, E.n); if (ship() && val(ct).length < 2) return miss(ct, E.c); if (!pay()) return miss($('[name=p]', form), E.p);
      const t = text(); window.open(K.wa(t), '_blank', 'noopener'); if (put('khiot-msg', t, 1)) location.href = 'thanks.html';
    });
    $$('[name=how]').forEach(r => r.addEventListener('change', how));
    const more = $('.o-more'), mis = $('.o-mis'); more.addEventListener('click', () => { mis.classList.add('all'); more.hidden = true; mis.tabIndex = 0; mis.focus({ preventScroll: true }); });
    const all = () => { mis.classList.remove('all'); K.paint(); dock(); up(); }; document.addEventListener('cart', all); addEventListener('pageshow', () => { all(); how(); }); how(); up();
  }

  /* ───── الشكر: السلة بتفضى بس لما هي تقول أرسلتها */
  const clear = $('#clear');
  if (clear) clear.addEventListener('click', () => { C.clear(); forget('khiot-msg', 1); forget('khiot-sent'); root.dataset.sent = 1; $('p.o-ok').focus({ preventScroll: true }); });

  /* ───── السياسات: الإبرة بتنزل بقائمة الأقسام مع القراءة */
  const toc = $('[data-spy]');
  if (toc) {
    const a = $$('a', toc), s = a.map(x => $(x.getAttribute('href'))), n = $('i', toc); let was = -1, t = 0;
    const mark = () => {
      t = 0; let k = 0; s.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .36) k = i; }); if (scrollY + innerHeight > root.scrollHeight - 8) k = s.length - 1; if (k === was) return; was = k;
      a.forEach((x, i) => i === k ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); const li = a[k].parentElement; n.style.transform = `translateY(${li.offsetTop + li.offsetHeight / 2}px)`;
    };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(mark); }, { passive: true }); addEventListener('resize', () => { was = -1; mark(); }); mark();
  }
})();
