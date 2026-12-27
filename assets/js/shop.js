/* السلة: محفوظة بمتصفحها هي، والدفع بصفحة الدفع الحقيقية على khiot.net */
(function () {
  'use strict';
  /* رقم المنتج: [الاسم، السعر، الصورة، الصفحة، النوع (c دورة · m ماكينة · p بكج)] */
  const KH = {"4230":["ماكينة Janome Memory Craft 400E",5500,"m400.webp","machine-400e.html","m"],"4222":["ماكينة Janome Memory Craft 450E",6300,"m450.webp","machine-450e.html","m"],"4219":["ماكينة Janome Memory Craft 550E",7500,"m550.webp","machine-550e.html","m"],"4226":["ماكينة Janome Memory Craft 9900",9500,"m9900.webp","machine-9900.html","m"],"3115":["بكج الإبداع",7500,"m400.webp","package-creativity.html","p"],"3111":["البكج الفضي",9500,"m450.webp","package-silver.html","p"],"2721":["البكج الذهبي",10800,"m550.webp","package-gold.html","p"],"2818":["البكج الألماسي",11500,"m9900.webp","package-diamond.html","p"],"2720":["بكج البرنامج",2500,"art-digit1.webp","package-software.html","p"],"1127":["تدريب ماكينة براذر 370",350,"x-b370.webp","course-brother-370.html","c"],"2816":["ورشة طقم المدرسة",150,"art-school.webp","course-school.html","c"],"2815":["تدريب ماكينة جانومي 550",350,"m550.webp","course-janome-550.html","c"],"2814":["تدريب ماكينة جانومي 400",350,"m400.webp","course-janome-400.html","c"],"2813":["دورة برنامج أرتيستيك",1000,"art-digit2.webp","course-artistic.html","c"],"2812":["تدريب ماكينة سنجر كمبيوتر",350,"x-singer-c.webp","course-singer-computer.html","c"],"4815":["تدريب ماكينة جانومي 9900",350,"m9900.webp","course-janome-9900.html","c"],"540":["تدريب ماكينة براذر NV880",350,"x-nv880.webp","course-brother-nv880.html","c"],"536":["تدريب ماكينة براذر PE500",350,"x-pe500.webp","course-brother-pe500.html","c"],"547":["تدريب ماكينة براذر NV2700",350,"x-nv2700.webp","course-brother-nv2700.html","c"],"624":["تدريب ماكينة جانومي 450",350,"m450.webp","course-janome-450.html","c"],"736":["دورة تقنيات التطريز",750,"art-silk.webp","course-techniques.html","c"],"774":["تدريب ماكينة براذر 180",350,"x-b180.webp","course-brother-180.html","c"],"817":["تدريب ماكينة جانومي 350",350,"x-t350.webp","course-janome-350.html","c"],"850":["تدريب ماكينة جانومي 230",350,"x-t230.webp","course-janome-230.html","c"],"874":["تدريب ماكينة جانومي 370",350,"x-t370j.webp","course-janome-370.html","c"],"937":["باقة التخرج الفريدة",350,"art-gradcap.webp","course-graduation.html","c"],"1085":["تدريب ماكينة براذر 770",350,"x-b770.webp","course-brother-770.html","c"],"1034":["تدريب ماكينة سنجر للتطريز",350,"x-singer.webp","course-singer.html","c"]}, PAY = "https://khiot.net/checkout-link/?products=", TX = {"added": "في سلتك الحين", "open_cart": "افتحي السلة", "keep": "كمّلي تصفّح"}, KEY = 'khiot-cart';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), fmt = n => n.toLocaleString('en-US');
  /* المتصفح مسكّر التخزين؟ الأزرار بتفتح صفحة الدفع الحقيقية بالمنتج نفسه */
  const ok = (() => { try { localStorage.setItem('khiot-t', 1); localStorage.removeItem('khiot-t'); return true; } catch (e) { return false; } })();
  const read = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(x => KH[x.id] && x.q > 0); } catch (e) { return []; } };
  const write = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { } document.dispatchEvent(new CustomEvent('cart', { detail: l })); };
  const Cart = window.Cart = {
    KH, ok, fmt, items: read,
    max: id => KH[id][4] === 'c' ? 1 : 9,
    has: id => read().some(x => x.id == id),
    add(id, q) { const l = read(), x = l.find(y => y.id == id); if (x) x.q = Math.min(Cart.max(id), x.q + (q || 1)); else l.push({ id: +id, q: q || 1 }); write(l); },
    set(id, q) { const l = read(), x = l.find(y => y.id == id); if (x) x.q = Math.max(1, Math.min(Cart.max(id), q)); write(l); },
    drop(id) { write(read().filter(x => x.id != id)); },
    put(l) { write(l); },
    clear() { write([]); },
    count: () => read().reduce((s, x) => s + x.q, 0),
    total: () => read().reduce((s, x) => s + x.q * KH[x.id][1], 0),
    pay: () => PAY + read().map(x => x.id + ':' + x.q).join(',')
  };

  /* رقم السلة بالرأس وبالقائمة، وحالة كل زر شراء */
  const badges = $$('[data-badge]'), bag = $('.hd .cart');
  function sync() {
    const n = Cart.count();
    badges.forEach(b => { b.textContent = n; b.classList.toggle('on', n > 0); });
    if (bag) bag.setAttribute('aria-label', n ? 'السلة، فيها ' + n : 'السلة، فاضية');
    $$('[data-add]').forEach(b => { const on = Cart.has(b.dataset.add); b.classList.toggle('has', on); b.setAttribute('href', on ? 'cart.html' : b.dataset.href); });
    $$('[data-in],[data-when]').forEach(b => b.classList.toggle('on', Cart.has(b.dataset.in || b.dataset.when)));
    document.documentElement.dataset.cart = n ? 'full' : 'empty';
  }
  $$('[data-add]').forEach(b => { b.dataset.href = b.getAttribute('href'); });
  document.addEventListener('cart', sync); addEventListener('storage', e => { if (e.key === KEY) document.dispatchEvent(new CustomEvent('cart', { detail: read() })); }); addEventListener('pageshow', sync); sync();

  /* الخيط يطير من الزر للشنطة، والشنطة تهتز لما يوصل */
  function fly(from) {
    if (calm.matches || !bag || !from.animate) return bump();
    const a = from.getBoundingClientRect(), b = bag.getBoundingClientRect(), x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height * .6;
    const cx = (x1 + x2) / 2 + (x1 < x2 ? -1 : 1) * Math.min(160, Math.abs(x2 - x1) * .35), cy = Math.min(y1, y2) + Math.abs(y1 - y2) * .22, d = `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'fly'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<path class="f1" d="${d}"/><path class="f2" d="${d}"/><g><path d="M0-2.400 30-.9a.9.9 0 0 1 0 1.800L0 2.400a2.400 2.400 0 0 1 0-4.800z"/></g>`; document.body.append(s);
    const p = $('.f1', s), L = p.getTotalLength(), ms = 760, ez = 'cubic-bezier(.5,.05,.3,1)';
    const mask = $('.f2', s); [p, mask].forEach(q => { q.style.strokeDasharray = L; });
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: .62 }, { strokeDashoffset: -L }], { duration: ms * 1.6, easing: ez, fill: 'forwards' });
    mask.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: .62 }, { strokeDashoffset: -L }], { duration: ms * 1.6, easing: ez, fill: 'forwards' });
    const g = $('g', s); g.style.offsetPath = `path('${d}')`; g.animate([{ offsetDistance: '0%', opacity: 1 }, { offsetDistance: '100%', opacity: 1, offset: .96 }, { offsetDistance: '100%', opacity: 0 }], { duration: ms, easing: ez, fill: 'forwards' });
    setTimeout(bump, ms - 60); setTimeout(() => s.remove(), ms * 1.6 + 60);
  }
  function bump() { if (!bag) return; bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); }

  /* بطاقة صغيرة: انضافت لسلتك */
  let toast, timer = 0;
  function say(id) {
    const p = KH[id];
    if (!toast) {
      toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status');
      document.body.append(toast); const stay = () => clearTimeout(timer), go = () => { clearTimeout(timer); timer = setTimeout(hide, 3200); };
      toast.addEventListener('pointerenter', stay); toast.addEventListener('pointerleave', go); toast.addEventListener('focusin', stay); toast.addEventListener('focusout', go);
    }
    toast.innerHTML = `<svg class="st" aria-hidden="true"><rect width="100%" height="100%" rx="12"/></svg><span class="ti"><img src="assets/img/${p[2]}" alt=""></span><span class="tt"><b>${TX.added || 'في سلتك الحين'}</b><span></span></span><a class="btn b-gold" href="cart.html">${TX.open_cart || 'افتحي السلة'}</a><button class="ibtn" type="button" aria-label="سكّري">×</button>`;
    $('.tt span', toast).textContent = p[0]; $('button', toast).addEventListener('click', hide);
    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('on'))); clearTimeout(timer); timer = setTimeout(hide, 5200);
  }
  function hide() { if (toast) toast.classList.remove('on'); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });

  /* آخر شي شافته: بينكتب مكان السطر الأصلي، فما بيتحرك شي */
  const item = document.body.dataset.item; let last = 0; try { last = localStorage.getItem('khiot-seen'); if (item) localStorage.setItem('khiot-seen', item); } catch (e) { }
  if (last && KH[last] && last !== item) $$('[data-seen]').forEach(b => { const p = KH[last], a = document.createElement('a'); a.href = p[3]; a.className = 'seen'; a.innerHTML = `<img src="assets/img/${p[2]}" alt=""><span>آخر شي شفتيه: <b></b> · <span class="n" dir="ltr">${fmt(p[1])}</span> ريال</span>`; $('b', a).textContent = p[0]; b.replaceChildren(a); b.classList.add('on'); });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-now]'); if (!b || !ok || e.metaKey || e.ctrlKey) return;
    if (b.dataset.now) { e.preventDefault(); if (!Cart.has(b.dataset.now)) Cart.add(b.dataset.now); location.href = 'checkout.html'; return; }
    if (b.classList.contains('has')) return;
    e.preventDefault(); const q = $('[data-q]', b.closest('[data-buy]') || b); Cart.add(b.dataset.add, q ? +q.value || 1 : 1); fly(b); say(b.dataset.add);
  });
})();
