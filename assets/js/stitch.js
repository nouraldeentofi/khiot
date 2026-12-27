/* محرّك التطريز: يحوّل أي شكل أو كلمة إلى غرز ساتان حقيقية الاتجاه واللمعة */
(function (root) {
  'use strict';
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function tone(c, k) { // k<1 darker, k>1 lighter
    return 'rgb(' + c.map(v => Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1))).join(',') + ')';
  }
  /* labels: كل جزء متصل من الكلمة يتطرّز لحاله، من اليمين لليسار */
  function label(a, W, H) {
    const st = 2, w = Math.ceil(W / st), h = Math.ceil(H / st), L = new Int32Array(w * h), right = [0], q = new Int32Array(w * h);
    let n = 0;
    for (let i = 0; i < w * h; i++) {
      if (L[i] || !a[((i / w | 0) * st) * W + (i % w) * st]) continue;
      n++; let qs = 0, qe = 0, r = 0; q[qe++] = i; L[i] = n;
      while (qs < qe) {
        const p = q[qs++], x = p % w, y = p / w | 0; if (x > r) r = x;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const j = Y * w + X; if (!L[j] && a[(Y * st) * W + X * st]) { L[j] = n; q[qe++] = j; }
        }
      }
      right.push(r);
    }
    return { at: (x, y) => L[Math.min(h - 1, y / st | 0) * w + Math.min(w - 1, x / st | 0)] || 0, right };
  }
  function plan(alpha, W, H, o) {
    const g = o.gap, ang = (o.angle == null ? 52 : o.angle) * Math.PI / 180, max = o.max || g * 24, R = rng(o.seed || 7);
    const dx = Math.cos(ang), dy = -Math.sin(ang), nx = -dy, ny = dx, a = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) a[i] = alpha[i] > 120 ? 1 : 0;
    const lab = o.rtl === false ? null : label(a, W, H), out = [];
    let lo = 1e9, hi = -1e9, sl = 1e9, sh = -1e9;
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { const t = x * nx + y * ny, s = x * dx + y * dy; lo = Math.min(lo, t); hi = Math.max(hi, t); sl = Math.min(sl, s); sh = Math.max(sh, s); }
    let row = 0;
    for (let t = lo; t < hi; t += g, row++) {
      let start = null;
      for (let s = sl; s <= sh; s += .75) {
        const x = t * nx + s * dx | 0, y = t * ny + s * dy | 0, inside = x >= 0 && y >= 0 && x < W && y < H && a[y * W + x];
        if (inside && start === null) start = s;
        if ((!inside || s + .75 > sh) && start !== null) {
          const e = s, len = e - start;
          if (len > g * .7) {
            const cuts = [start - .5];
            if (len > max) { const off = (row % 3) / 3 * max * .8 + max * .35; for (let c = start + off; c < e - g * 2; c += max * .8) cuts.push(c + (R() - .5) * g); }
            cuts.push(e + .5);
            for (let k = 0; k < cuts.length - 1; k++) {
              const s1 = cuts[k] + (R() - .5) * .5, s2 = cuts[k + 1] + (R() - .5) * .5, mx = t * nx + (s1 + s2) / 2 * dx, my = t * ny + (s1 + s2) / 2 * dy;
              const c = lab ? lab.at(Math.max(0, mx), Math.max(0, my)) : 0;
              out.push({ e1: k === 0, e2: k === cuts.length - 2, x1: t * nx + s1 * dx, y1: t * ny + s1 * dy, x2: t * nx + s2 * dx, y2: t * ny + s2 * dy, k: .93 + R() * .14, r: lab ? lab.right[c] : 0, c, t });
            }
          }
          start = null;
        }
      }
    }
    if (lab) out.sort((p, q) => q.r - p.r || p.c - q.c || q.t - p.t);
    return out;
  }
  function draw(ctx, s, col, g) {
    const c = typeof col === 'string' ? hex(col) : col;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(20,6,10,.30)'; ctx.lineWidth = g * 1.45;
    ctx.beginPath(); ctx.moveTo(s.x1 + g * .22, s.y1 + g * .5); ctx.lineTo(s.x2 + g * .22, s.y2 + g * .5); ctx.stroke();
    const G = ctx.createLinearGradient(s.x1, s.y1, s.x2, s.y2), k = s.k;
    G.addColorStop(0, tone(c, (s.e1 ? .62 : .86) * k)); G.addColorStop(.28, tone(c, .98 * k)); G.addColorStop(.5, tone(c, 1.26 * k)); G.addColorStop(.72, tone(c, .96 * k)); G.addColorStop(1, tone(c, (s.e2 ? .58 : .84) * k));
    ctx.strokeStyle = G; ctx.lineWidth = g * 1.08;
    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
  }
  function textMask(text, W, H, o) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); let size = o.size || H * .5;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = o.dir || 'rtl';
    for (let i = 0; i < 30; i++) { x.font = size + 'px ' + o.font; const m = x.measureText(text), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; if (Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) <= W * (o.fit || .8) && h <= H * (o.fitH || .6)) break; size *= .94; }
    const m = x.measureText(text), y = (o.cy || .5) * H + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    x.fillStyle = '#000'; x.fillText(text, W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y);
    if (o.bold) { x.lineWidth = o.bold; x.lineJoin = 'round'; x.strokeText(text, W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y); }
    return c;
  }
  function alphaOf(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return a; }
  root.Stitch = { plan, draw, textMask, alphaOf, hex, rng };
})(window);
