/* الخيوط الحيّة: خلفية الموقع كله.
   لوحة وحدة ثابتة ورا المحتوى، يرسمها كرت الشاشة (WebGL) فما تثقل الصفحة:
   شرايط حرير تنفتل، وخيوط مبرومة تنسحب، وإبرة تعبر كل شوي وتترك غرز.
   نفس الخيط يمر بكل الأقسام، وكل قسم إله ألوانه، والخيوط تبهت حوالين الكلام. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(hover:none)').matches;
  const cv = document.createElement('canvas'), opt = { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  const gl = cv.getContext('webgl', opt); if (!gl) return;
  cv.className = 'live'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);

  /* الألوان: خيط مبروم [لون، ظل، لمعة، شفافية] مرتين · حرير [ثلاث ألوان] وشفافيته */
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), yn = (a, b, c, d) => [hex(a), hex(b), hex(c), d];
  const pal = (y1, y2, s, a, nd) => ({ y: [yn(...y1), yn(...y2)], s: s.map(hex), a, nd: hex(nd) });
  const PAL = {
    wine: pal(['#d3aa75', '#6b4524', '#fff3dc', .72], ['#cfc4c5', '#5f4a50', '#ffffff', .54], ['#ecd8ba', '#d08f9c', '#d3aa75'], .42, '#f1ebe9'),
    deep: pal(['#d3aa75', '#5a3a1e', '#fff3dc', .66], ['#a85f71', '#3a1822', '#f6d3da', .7], ['#d3aa75', '#9c5566', '#cbbfc0'], .42, '#f1ebe9'),
    gold: pal(['#7d3d4c', '#3d1722', '#e0adb8', .56], ['#fff6e6', '#a37a45', '#ffffff', .8], ['#ffffff', '#753846', '#fff1d8'], .46, '#8d7a6a'),
    light: pal(['#d3aa75', '#94703f', '#fffaf0', .58], ['#c08b97', '#7d4552', '#fdeef1', .5], ['#d3aa75', '#b0707f', '#c9b08c'], .5, '#8d8084')
  };
  const kind = e => e.classList.contains('wine') ? PAL.wine : e.classList.contains('deep') ? PAL.deep : e.classList.contains('goldb') ? PAL.gold : PAL.light;

  const PRE = 'precision highp float;\n';
  /* a: مكان النقطة على الخيط (0–1)، أي جهة منه (−1/1)، ورقم الخيط: 0–12 حرير · 20 مبروم · 30 غرز الإبرة */
  const VS = PRE + `attribute vec3 a;uniform vec2 S;uniform vec4 A,F,P;uniform vec3 s0,s1,s2;uniform float M,W,E;varying vec3 v,c;varying float k;
const float T=6.2831853;
float mid(float u){return A.x+A.y*(u-.5)+A.z*(sin(T*(u*F.x+P.x))+.45*sin(T*(u*F.y+P.y)));}
float f(float u){if(a.z>25.)return A.x+A.y*(u-.5)+A.z*sin(T*(u*F.x+P.x));if(a.z>15.)return mid(u)+A.w*1.15*sin(T*(u*F.z*.72+P.w));float q=a.z/(M-1.)*2.-1.;return mid(u)+A.w*q*sin(T*(u*F.z+P.z)+q*.55);}
void main(){float u=a.x*1.06-.03,e=.004,y=f(u),d=f(u+e)-y;vec2 t=normalize(vec2(e*S.x,d)),n=vec2(-t.y,t.x);float w=a.z>25.?E:a.z>15.?W:.52,x=w+(a.z>15.&&a.z<25.?4.:1.);vec2 p=vec2(u*S.x,y)+n*a.y*x;
float m=mod(a.z,3.);c=m<.5?s0:m<1.5?s1:s2;v=vec3(a.y*x,u*S.x,u);k=a.z<M||a.z>15.?a.z:-1.;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,k<0.?2.:0.,1.);}`;
  const FS = PRE + `varying vec3 v,c;varying float k;uniform vec3 y0,y1,y2;uniform float ya,sa,W,E,O,G,D;uniform vec4 N;
void main(){float d=v.x,o=.6/D;vec3 l;float a;
if(k>25.){float z=v.y-N.x;a=(1.-smoothstep(E-o,E+o,abs(d)))*smoothstep(0.,1.2,N.z-abs(mod(v.y,N.w)-N.z))*step(6.,z)*clamp(1.-z/N.y,0.,1.);l=y0;}
else if(k>15.){float q=clamp(d/W,-1.,1.),r=sqrt(1.-q*q*.96),g=fract((v.y+d*1.15+q*q*q*W*.5-O)/(W*2.1)),h=abs(g-.5)*2.,b=1.-smoothstep(W-o,W+o,abs(d));
l=mix(y1,y0,.3+.7*r);l=mix(l,y1,smoothstep(.62,1.,h)*.72);l=mix(l,y2,smoothstep(.55,0.,abs(g-.42)*2.)*(1.-abs(q+.3))*.62);l*=1.+.05*sin(v.y*2.3+d*4.);
float s=(v.z-G)/.045;l=mix(l,vec3(1.),exp(-s*s)*r*.75);float sh=(1.-smoothstep(W-1.5,W+3.6,abs(d-1.4)))*.3;a=b*ya+(1.-b)*sh*ya;l=mix(y1*.6,l,b);}
else{a=(1.-smoothstep(.5-o,.5+o,abs(d)))*sa;l=c;}
gl_FragColor=vec4(l*a,a);}`;
  /* الستارة: مستطيلات ناعمة الحواف تخفي الخيوط حوالين الكلام */
  const VT = PRE + 'attribute vec4 a;attribute vec2 b;uniform vec3 S;varying vec4 v;void main(){v=vec4(a.zw,b);gl_Position=vec4(a.x/S.x*2.-1.,1.-(a.y-S.z)/S.y*2.,0.,1.);}';
  const FT = PRE + 'varying vec4 v;uniform float q;void main(){vec2 z=abs(v.zw),e=smoothstep(vec2(0.),min(vec2(v.z<0.?96.:24.,24.),z*.5),min(v.xy,z-v.xy));gl_FragColor=vec4(0.,0.,0.,e.x*e.y*q);}';
  /* الإبرة نفسها */
  const VN = PRE + 'attribute vec3 a;uniform vec2 S;uniform vec4 N;varying vec2 v;void main(){v=a.xy*vec2(N.w,4.);float c=cos(N.z),s=sin(N.z);vec2 p=N.xy+vec2(v.x*c-v.y*s,v.x*s+v.y*c);gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);}';
  const FN = PRE + 'varying vec2 v;uniform vec4 N;uniform vec3 y0;uniform float D;void main(){float x=v.x/N.w,w=2.1*sqrt(clamp(x*14.,0.,1.))*pow(clamp(1.-x,0.,1.),.55),o=.6/D,a=1.-smoothstep(w-o,w+o,abs(v.y));float e=(1.-smoothstep(.4,.9,abs(v.y)))*step(.07,x)*step(x,.22);vec3 l=mix(y0,vec3(1.),(1.-smoothstep(0.,1.,abs(v.y+.7)))*.7);l=mix(l,vec3(.17,.07,.1),e);gl_FragColor=vec4(l*a,a);}';

  const SEG = 110, MAX = 13; let P, Q, R, strands, quad, veils, count = 0, order = 0;
  function prog(v, f) {
    const p = gl.createProgram(), u = {}; [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  }
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  function init() {
    P = prog(VS, FS); Q = prog(VT, FT); R = prog(VN, FN); if (!P || !Q || !R) return false;
    const d = [], one = k => { for (let i = 0; i <= SEG; i++) for (const s of [-1, 1]) { if (!i && s < 0 && d.length) d.push(0, s, k); d.push(i / SEG, s, k); } d.push(1, 1, k); };
    for (let k = 0; k < MAX; k++) one(k); one(20); order = d.length / 3; one(30); strands = buf(new Float32Array(d)); count = d.length / 3;
    quad = buf(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0])); veils = buf(); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); return true;
  }

  let W = 0, H = 0, D = 1, zones = [], boxes = 0, phone = false, last = -1, vel = 0, push = 0, busy = false, dead = false, at = 0, prev = 0, pace = 16, qual = 1;
  const bands = [...document.querySelectorAll('main>*:not(.split), main>.split>.band, body>footer')], whole = '.sws, .ctl, .ct a, .soc a, .wab, .hoopf, .b-line, .bdc a, .byl, img, .faq>div:last-child, .fix, .lst, .mdet, .sdots, .facts ul, .hd .logo, .hd .nav, .hd-e';
  const words = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main .tabs button, main .go, .hoopf .lb, main summary, main .cap, main .quote, main img.ink, main .ehoop>span, main .bh span, main .sl b, main .sl span, footer p, footer h2, footer .ls a, .soc a, .sws, .ctl, .ct a, .wab, .hoopf, main .b-line, main .bdc a, main .byl, main .faq>div:last-child, main .fix, main .lst, main .mdet, main .sdots, main .facts ul, main figcaption, main .cplh, main .o-toc a, .hd .logo, .hd .nav, .hd-e')].filter(e => !e.closest('.patch, .les, .tag, .pfoot .btn, .cmp, .photo'));
  const blocks = [...document.querySelectorAll('main .sh, main .ph0 .g>div:first-child, main .ph0.np .wrap')];
  /* كلام لاصق بلا كرت وراه (عنوان الأسئلة، فهرس الخصوصية) بيمشي مع التمرير، فالستارة بتغطي كل مشواره */
  const stuck = e => { const s = e.closest('.faq .sh, .o-toc'); return s && getComputedStyle(s).position === 'sticky' ? s.parentElement : null; };
  function measure() {
    if (dead) return; const y = scrollY, rg = document.createRange(), v = [];
    zones = bands.map(e => { const r = e.getBoundingClientRect(); return { a: r.top + y, b: r.bottom + y, p: kind(e) }; });
    for (const e of cv.clientWidth < 700 ? [...words, ...blocks] : words) {
      const box = e.matches(whole), px = box ? 26 : 22, py = box ? 26 : 18, top = e.closest('.hd') ? 0 : y; let r; if (box) r = e.getBoundingClientRect(); else { rg.selectNodeContents(e); r = rg.getBoundingClientRect(); }
      if (r.width < 4 || r.height < 4) continue; const s = stuck(e); if (s) { const q = s.getBoundingClientRect(); r = { left: r.left - 60, width: r.width + 120, top: q.top, bottom: q.bottom, height: q.height }; } const l = r.left - px, up = blocks.includes(e) && e.closest('.ph0'), t = up ? 0 : r.top + top - py, w = r.width + px * 2, h = up ? r.bottom + top + py : r.height + py * 2, c = (i, j) => [l + w * i, t + h * j, w * i, h * j, s ? -w : w, h];
      v.push(...c(0, 0), ...c(1, 0), ...c(0, 1), ...c(0, 1), ...c(1, 0), ...c(1, 1));
    }
    boxes = v.length / 6; gl.bindBuffer(gl.ARRAY_BUFFER, veils); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    phone = w < 700; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.4e6 / (w * h))) * qual;
    if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    last = -1;
  }

  /* عشوائي ثابت: الشريط رقم n دايماً نفسه */
  const rnd = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, fr = v => v - Math.floor(v), TAU = Math.PI * 2;
  function ribbon(n, y0, t, tight) {
    const amp = (phone ? 46 : 62) * tight, tilt = (n % 2 ? 1 : -1) * (phone ? 250 : Math.min(330, W * .2)) * (.75 + rnd(n, 1) * .5), R = (phone ? 40 : 62) * (.8 + rnd(n, 7) * .5);
    const f1 = (phone ? .75 : 1.05) + rnd(n, 2) * .3, w = .045 + rnd(n, 6) * .02, p3 = t * .06 + rnd(n, 5);
    return { n, y0, reach: Math.abs(tilt) * .53 + amp * 1.5 + R * 1.2 + 14, A: [y0, tilt, amp, R], F: [f1, f1 * 1.9, phone ? 1.05 : 1.55, 0], P: [fr(t * w + rnd(n, 3)), fr(t * w * 1.7 + rnd(n, 4)), fr(p3), fr(p3 * .72 + .2)], G: 1.25 - fr(t * .045 + rnd(n, 8)) * 1.5 };
  }

  const MOVE = .34, t0 = Date.now() / 1000 % 5000;
  function draw(now, still) {
    if (dead) return; const y = scrollY, dy = last < 0 ? 0 : y - last; last = y;
    vel += (dy - vel) * .14; push += Math.min(60, Math.abs(vel)) * .0066;
    /* الوقت من الساعة نفسها، فالخيوط تكمّل مكانها لما تنتقلين لصفحة ثانية. ومع التمرير تنشد وتسرع */
    const t = still ? 40 : t0 + now / 1000 + push, tight = 1 - Math.min(.42, Math.abs(vel) / 90), gap = Math.max(phone ? 330 : 400, H * (phone ? .46 : .52)), base = still ? 0 : y * MOVE, out = [];
    for (let n = Math.floor((base - 420) / gap); n * gap - base < H + 420; n++) { const r = ribbon(n, n * gap - base + gap * .35, t, tight); if (r.y0 + r.reach > 0 && r.y0 - r.reach < H) out.push(r); }
    /* الإبرة: من اليمين لليسار، والغرز تثبت بمكانها وتبهت وراها */
    let nd = null; if (!still) {
      const TT = phone ? 13 : 17, n = Math.floor(t / TT), k = (t - n * TT) / (phone ? 7 : 9), len = phone ? 230 : 420;
      if (k < 1.6) { const a = H * .05, y0 = H * (.24 + rnd(n, 9) * .5), til = H * .16 * (n % 2 ? 1 : -1), p = rnd(n, 3), g = u => y0 + til * (u - .5) + a * Math.sin(TAU * (u * 1.1 + p)), hx = W * (1.12 - k * 1.24), gy = g(hx / W); if (hx + len > 0) nd = { A: [y0, til, a, 0], F: [1.1, 0, 0, 0], P: [p, 0, 0, 0], N: [hx, len, phone ? 5.5 : 7, phone ? 19 : 24], Q: [hx, gy, Math.atan2(g((hx - 6) / W) - gy, -6), phone ? 34 : 46] }; }
    }
    const w = phone ? 2.7 : 3.5, u = P.u; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
    for (const z of zones) {
      const a = Math.max(0, z.a - y), b = Math.min(H, z.b - y); if (b - a < 1) continue;
      const lo = Math.round((H - b) * D), hi = Math.round((H - a) * D); gl.scissor(0, lo, cv.width, hi - lo); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, strands); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.S, W, H); gl.uniform1f(u.M, phone ? 9 : 13); gl.uniform1f(u.W, w); gl.uniform1f(u.E, phone ? 1.1 : 1.4); gl.uniform1f(u.D, D); gl.uniform1f(u.O, -(t * 16 % (w * 2.1))); gl.uniform1f(u.sa, z.p.a);
      gl.uniform3fv(u.s0, z.p.s[0]); gl.uniform3fv(u.s1, z.p.s[1]); gl.uniform3fv(u.s2, z.p.s[2]);
      const set = r => { gl.uniform4fv(u.A, r.A); gl.uniform4fv(u.F, r.F); gl.uniform4fv(u.P, r.P); }, dye = c => { gl.uniform3fv(u.y0, c[0]); gl.uniform3fv(u.y1, c[1]); gl.uniform3fv(u.y2, c[2]); gl.uniform1f(u.ya, c[3]); };
      for (const r of out) if (r.y0 + r.reach > a && r.y0 - r.reach < b) { set(r); dye(z.p.y[Math.abs(r.n) % 2]); gl.uniform1f(u.G, r.G); gl.drawArrays(gl.TRIANGLE_STRIP, 0, order); }
      if (nd) {
        set(nd); dye(z.p.y[0]); gl.uniform4fv(u.N, nd.N); gl.drawArrays(gl.TRIANGLE_STRIP, order, count - order);
        gl.useProgram(R.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.uniform2f(R.u.S, W, H); gl.uniform4fv(R.u.N, nd.Q); gl.uniform3fv(R.u.y0, z.p.nd); gl.uniform1f(R.u.D, D); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    gl.disable(gl.SCISSOR_TEST);
    if (boxes) { gl.useProgram(Q.p); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, veils); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.uniform3f(Q.u.S, W, H, y); gl.uniform1f(Q.u.q, phone ? .95 : .93); gl.drawArrays(gl.TRIANGLES, 0, boxes); }
  }

  /* وهي واقفة: 60 بالثانية على اللابتوب و30 على الجوال، توفير للبطارية. ومع التمرير: كل إطار */
  function loop(now) {
    if (calm.matches || dead) { busy = false; return; }
    requestAnimationFrame(loop); if (document.documentElement.classList.contains('lock')) return;
    /* جهاز ضعيف: الخيوط تخفف دقتها لحالها، والصفحة تبقى سلسة */
    const gap = now - prev; prev = now; if (gap < 250) pace += (gap - pace) * .04;
    if (pace > 40 && qual > .5) { qual *= .7; pace = 16; measure(); }
    if (Math.abs(vel) < .3 && scrollY === last && now - at < (touch ? 30 : 13)) return;
    at = now; draw(now);
  }
  function start() {
    measure(); if (!W || dead) return;
    if (calm.matches) draw(0, true); else if (!busy) { busy = true; requestAnimationFrame(loop); }
    cv.classList.add('on');
  }
  if (!init()) { cv.remove(); return; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; cv.style.display = 'none'; });
  cv.addEventListener('webglcontextrestored', () => { dead = !init(); if (!dead) { cv.style.display = ''; start(); } });
  const ro = new ResizeObserver(() => { measure(); if (calm.matches && W) draw(0, true); }); bands.forEach(b => ro.observe(b)); ro.observe(cv);
  addEventListener('scroll', () => { if (calm.matches && W) draw(0, true); }, { passive: true });
  if (document.fonts) document.fonts.ready.then(measure);
  calm.addEventListener('change', start); start();
})();
