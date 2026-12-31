/* Wheel · controls/wheel/v1 · one control = one package (PACKAGE.md) · from the agreed moving sketch 6786256 (home/ctl/sketch3/wheel), MET-2667, 26.12.2026
   const c = mountWheel(element, data, options) → c.set(part) · c.pick(id) · c.destroy() · c.ready
   data: examples/home.bg.json. Eight items, clockwise. set takes the same keys, and taps: {id: how often}, asleep: true while a card lies over the control, view: {turn, at} for a scene.
     A count that grows by set moves the wheel as a tap does, without an event; so a host that keeps the count itself gives options.count = false and answers control:pick with set({taps}).
     tones: four colours [ember, warm, pale, white]; the fine line of the rim is the third. ink: the colours of the words. ground: the colour behind, for the shade round a name (the control itself is transparent).
   options: still: true (no motion) · count: false (see above) · film: true (only the wheel and its names, no other words) · height: number or function (px of the wheel; else it follows the window)
   out: control:pick {control, id, label, value} for every tap · control:change {control, id, taps, order, left} after the count moved
   The wheel is round and stands in space: the near mask is large, the far ones small, and a near face may cover a part of a far one. Each name lies on the chin of its mask, always in the same place, and stays free.
   Without WebGL the same grains are drawn once on paper (a 2D canvas); reduced motion: one still view for each state. It sleeps off the screen. */
(function () {
  'use strict';
  if (window.mountWheel) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null, MASKS = ['speaker', 'sleeper', 'weeper', 'calm', 'wolf', 'cat', 'glasses', 'crown'];
  /* the outline of each mask, 48 steps round, from the left */
  var SHELLS = [[.772,.74,.72,.709,.705,.709,.721,.739,.764,.794,.827,.859,.886,.91,.946,.99,1.031,1.013,.91,.825,.762,.719,.69,.675,.673,.684,.698,.718,.743,.77,.795,.814,.822,.825,.83,.835,.842,.851,.862,.875,.889,.905,.921,.937,.949,.942,.87,.813],
    [.734,.706,.687,.675,.67,.672,.679,.691,.707,.725,.741,.754,.766,.791,.829,.88,.942,1.002,.929,.814,.717,.646,.612,.591,.58,.576,.581,.591,.608,.63,.658,.688,.719,.749,.779,.805,.828,.848,.868,.888,.908,.927,.944,.957,.944,.878,.82,.772],
    [.737,.755,.776,.803,.837,.881,.937,1.006,1.06,1.076,1.034,.991,.951,.912,.873,.833,.794,.753,.719,.694,.676,.666,.662,.666,.679,.699,.73,.772,.829,.899,.907,.914,.918,.919,.916,.911,.908,.907,.911,.913,.908,.89,.856,.814,.775,.745,.728,.725],
    [.704,.703,.724,.761,.812,.878,.963,1.072,1.086,1.036,.983,.946,.922,.906,.898,.892,.885,.867,.829,.794,.765,.744,.731,.726,.73,.744,.767,.804,.85,.885,.907,.92,.928,.933,.936,.935,.93,.919,.899,.869,.83,.786,.742,.709,.708,.707,.706,.705],
    [.597,.584,.577,.575,.58,.619,.785,.929,1.002,1.051,.987,.922,.843,.708,.582,.517,.482,.466,.467,.487,.539,.602,.653,.687,.708,.726,.753,.789,.833,.88,.924,.95,.946,.91,.854,.796,.744,.701,.669,.7,.783,.763,.735,.712,.689,.665,.637,.614],
    [.603,.601,.602,.606,.614,.625,.64,.659,.682,.709,.74,.775,.813,.854,.893,.929,.958,.964,.951,.911,.834,.734,.711,.697,.685,.674,.66,.64,.615,.635,.7,.773,.847,.902,.629,.56,.56,.562,.566,.575,.792,.996,.951,.866,.775,.692,.626,.609],
    [.624,.613,.643,.685,.741,.814,.902,.992,.994,.966,.937,.917,.903,.892,.878,.854,.814,.773,.742,.721,.707,.701,.703,.712,.728,.752,.786,.825,.857,.884,.904,.918,.928,.934,.937,.935,.928,.913,.89,.86,.822,.781,.741,.704,.674,.65,.631,.683],
    [.745,.789,.781,.778,.778,.781,.787,.797,.81,.827,.847,.87,.898,.928,.961,.995,1.028,.992,.904,.818,.742,.679,.631,.597,.593,.596,.608,.627,.654,.69,.733,.769,.733,.827,.792,.84,.704,.625,.641,.661,.682,.703,.726,.753,.785,.825,.819,.782]];
  var PI = Math.PI, TAU = PI * 2, STEP = TAU / 8, N = 14000, sin = Math.sin, cos = Math.cos, rnd = Math.random;
  var RM = .93, OFF = .27, LO = 1.10, HI = 1.33, ZR = .12, MR = .40, AHEAD = .23;
  var PLACE = [-0.035, 0.434, 0.315, -0.52, -0.063, 0.04, 0.124, 0.03, -0.032, 0.004, 0.015, 0.101, -0.017, 0.006, 0.038, 0.034],
      SIZE = [-0.334, 0.131, 0.06, 0.084, -0.322, 0.274, 0.208, -0.118, -0.033, 0.067, 0.099, -0.024, -0.061, 0.077, 0.016, 0.034, -0.026, 0.045];
  function unit(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function ease(t) { t = unit(t); return t * t * (3 - 2 * t); } function mix(a, b, u) { return a + (b - a) * u; } function gauss() { return rnd() + rnd() + rnd() - 1.5; }

  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   // once for a page; what the page has put in by itself is not asked for again
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-wheel-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-wheel-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v2/dust.js', function () { return window.DustV2; }).then(function () { return Promise.all([window.DustV2.bytes(HERE + 'masks.bin', 'wheel/masks.bin'), window.DustV2.font()]); }).then(function (r) { return grains(r[0]); })
    ]).then(function (r) { return r[1]; }).catch(function (e) { parts = null; throw e; }));
  }
  function grains(buf) {   // 4 bytes a grain: x 10 bits, y 11, z 6, light 5 (make/pack-masks.py); a breath of chance hides the steps
    var q = new Uint32Array(buf), G = new Float32Array(q.length * 4), i, v;
    for (i = 0; i < q.length; i++) { v = q[i]; G[i * 4] = ((v & 1023) + rnd() - .5) / 1023 * 2.4 - 1.2; G[i * 4 + 1] = ((v >>> 10 & 2047) + rnd() - .5) / 2047 * 2.4 - 1.2; G[i * 4 + 2] = ((v >>> 21 & 63) + rnd() - .5) / 63 - .5; G[i * 4 + 3] = ((v >>> 27) + rnd() * .9 - .45) / 31; }
    return G;
  }
  window.mountWheel = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function (G) { if (over) return api; real = start(host, JSON.parse(JSON.stringify(data)), options || {}, G); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; return api; });
    return api;
  };

  /* ── the shape on the stage: pure sums, the same for every picture. o = {turn, at, W, H, wide[8] (names at full size), name (height of a name), close} ── */
  function shape(o) {
    var W = o.W, H = o.H, m = 8, c = cos(o.turn), cc = c * c, az = 54 * c * PI / 180, el = -(4 + 36 * (1 - cc)) * PI / 180, dist = 2.42 - .16 * (o.close || 0), s = [];
    var e = [sin(az) * cos(el), sin(el), cos(az) * cos(el)], R = [cos(az), 0, -sin(az)], U = [e[1] * R[2], e[2] * R[0] - e[0] * R[2], -e[1] * R[0]], fa = Math.atan2(e[0], e[1]), foc = 200, tall = 1, x0, x1, y0, y1, i, j, z, a, q, r;
    function pr(p) { var w = dist - (p[0] * e[0] + p[1] * e[1] + p[2] * e[2]); return [(p[0] * R[0] + p[2] * R[2]) / w, (p[0] * U[0] + p[1] * U[1] + p[2] * U[2]) / w, 1 / w]; }
    /* the masks share the rim: f = how far a mask is from the front, in turns of the rim. A smooth curve gives its place and its size, so nothing can jump; the near ones take more of the rim, the far ones give way.
       The numbers were found by a search over the whole travel: no name on another name or on a nearer face, the middle of every mask free for a tap. */
    function slide(f) { var v = f; for (var n = 1; n < 5; n++) v += (PLACE[n * 4 - 4] + PLACE[n * 4 - 3] * cc) * sin(n * f) + c * (PLACE[n * 4 - 2] + PLACE[n * 4 - 1] * cc) * cos(n * f); return v; }
    function big(f) { var v = SIZE[0] + SIZE[1] * cc; for (var n = 1; n < 5; n++) v += (SIZE[n * 4 - 2] + SIZE[n * 4 - 1] * cc) * cos(n * f) + c * (SIZE[n * 4] + SIZE[n * 4 + 1] * cc) * sin(n * f); return MR * Math.exp(v); }
    for (j = 0; j < 5; j++) {   // a round wheel: it may grow a tenth taller where the stage has room, never more; what is left of the stage stays black
      x0 = y0 = 9; x1 = y1 = -9;
      for (i = 0; i < 48; i++) {
        z = i * TAU / 48; a = fa + slide(z); q = pr([sin(a) * RM, cos(a) * RM * tall, OFF]); r = big(z) * q[2]; x0 = Math.min(x0, q[0] - r * .8); x1 = Math.max(x1, q[0] + r * .8); y0 = Math.min(y0, q[1] - r - o.name / foc); y1 = Math.max(y1, q[1] + r); a = z;
        for (z = -1; z < 2; z += 2) { q = pr([sin(a) * HI, cos(a) * HI * tall, z * ZR]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      }
      var kx = (W - 2 * m) / (x1 - x0), ky = (H - 2 * m) / (y1 - y0); foc = Math.min(kx, ky); tall = Math.max(1, Math.min(1.1, tall * ky / kx));
    }
    var cx = W / 2 - (x0 + x1) / 2 * foc, cy = H / 2 + (y0 + y1) / 2 * foc, rot = fa - o.at * STEP;
    for (i = 0; i < 8; i++) {
      z = (i - o.at) * STEP; a = fa + slide(z); var p = [sin(a) * RM, cos(a) * RM * tall, OFF], t = { k: i, a: a, p: p, near: unit((cos(a - fa) + 1) / 2) }; q = pr(p); s.push(t);
      t.x = cx + q[0] * foc; t.y = cy - q[1] * foc; t.s = q[2] * foc; t.r = big(z) * t.s; t.fs = Math.min(1.08, Math.max(.77, .6 + .0042 * t.r * 20 / o.name * .8)); t.hw = o.wide[i] * t.fs / 2;
      t.ny = t.y + t.r * .84 + o.name / 2; t.nx = t.x;   // the name lies on the chin
    }
    q = s.map(function (t) { return s.reduce(function (d, v) { var ox = t.hw + v.hw + 3 - Math.abs(t.x - v.x), oy = o.name * (t.fs + v.fs) / 2 + 1 - Math.abs(t.ny - v.ny); return v !== t && ox > 0 && oy > 0 ? d + Math.min(ox / 2, oy) * (t.x < v.x ? -1 : 1) : d; }, 0); });
    s.forEach(function (t, i) { t.nx = Math.max(t.hw + 3, Math.min(W - t.hw - 3, t.x + q[i])); });   // two names side by side make a little room; at the edge a name moves in
    q = pr([-sin(fa) * .1, -cos(fa) * .1 * tall, 0]); return {   // mid: the emptiest place, a little behind the middle
      seats: s, tall: tall, foc: foc, cx: cx, cy: cy, dist: dist, e: e, R: R, U: U, rot: rot, mid: [cx + q[0] * foc, cy - q[1] * foc] };
  }
  mountWheel.shape = shape;

  /* ── paper: the same grains without WebGL, drawn once on a 2D canvas. It answers to the few calls of the engine that the wheel uses. ── */
  function Paper(canvas, o) {
    var x = canvas.getContext('2d'); if (!x) return null; var W = 1, H = 1, dpr = 1, cam = null, list = [], tones = o.tones, P = { paper: true, lost: false, quiet: [], list: list, mul: DustV2.mul, model: DustV2.model };
    P.tones = function (t) { tones = t; }; P.camera = function (q) { cam = q; };
    P.resize = function () { dpr = Math.min(2, window.devicePixelRatio || 1); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); };
    P.cloud = function (q) { var c = { n: q.n, count: q.n, q: q, show: true, model: null, gain: 1, tint: 0, grow: 1, to: function () {}, free: function () {} }; list.push(c); return c; };
    P.shell = function () { return { show: true, free: function () {} }; };
    P.draw = function () {
      var g = cam.shape, pal = []; for (var i = 0; i < 31; i++) pal.push('rgb(' + DustV2.tint(i / 10, tones).map(function (v) { return Math.round(v * 255); }) + ')');
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      function at(M, a, b, c) { var X = M[0] * a + M[4] * b + M[8] * c + M[12], Y = M[1] * a + M[5] * b + M[9] * c + M[13], Z = M[2] * a + M[6] * b + M[10] * c + M[14], w = g.dist - (X * g.e[0] + Y * g.e[1] + Z * g.e[2]); return [g.cx + (X * g.R[0] + Z * g.R[2]) / w * g.foc, g.cy - (X * g.U[0] + Y * g.U[1] + Z * g.U[2]) / w * g.foc, g.foc / w, w]; }
      var one = DustV2.model(), all = list.filter(function (c) { return c.show && c.gain > .002; }), far = function (c) { return c.face ? at(c.model, 0, 0, 0)[3] : 1e3; };
      all.sort(function (a, b) { return far(b) - far(a); }).forEach(function (c) {
        var M = c.model || one, q = c.q, n = Math.min(c.n, c.count | 0), i, v, d, a, k;
        if (c.face) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.beginPath(); c.face.forEach(function (r, i) { var t = -PI + i / 48 * TAU, p = at(M, cos(t) * r, sin(t) * r, -.1); x.lineTo(p[0], p[1]); }); x.fill(); }
        x.globalCompositeOperation = c.face ? 'lighter' : 'source-over';
        for (i = 0; i < n; i++) {
          if (q.size[i] > .04) continue; v = at(M, q.pos[i * 3], q.pos[i * 3 + 1], q.pos[i * 3 + 2]); if (v[3] < .3) continue; d = Math.max(1 / dpr, q.size[i] * c.grow * v[2] * .82); a = Math.min(1, q.light[i] * c.gain * .72);
          for (k = 0; k < P.quiet.length; k++) { var z = P.quiet[k]; a *= unit((Math.hypot((v[0] - z[0]) / z[2], (v[1] - z[1]) / z[3]) - .7) / .38); }
          if (a < .02) continue; x.globalAlpha = a; x.fillStyle = pal[Math.round(Math.min(3, Math.max(0, q.tone[i] + c.tint)) * 10)]; x.fillRect(v[0] - d / 2, v[1] - d / 2, d, d);
        }
      });
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    };
    P.free = function () { list.length = 0; canvas.width = canvas.height = 0; };
    P.resize(); return P;
  }

  function start(host, data, opt, G) {
    var motion = DustV2.motion, off = new AbortController(), bye = false, timers = [], E = null, W = 0, H = 0;
    function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
    function tell(kind, d) { d.control = 'wheel'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
    function el(tag, cls, into, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (into) into.appendChild(e); return e; }
    function still() { return opt.still === true || motion.matches || !!(E && E.paper); }

    /* ── words and places ── */
    var root = el('div', 'wheel'), head = el('div', 'whl-title', root), meter = el('div', 'whl-meter', root), mName = el('b', '', meter), mNum = el('span', 'whl-num', meter), mSay = el('span', 'whl-say', meter);
    var stage = el('div', 'whl-stage', root), cv = null, hint = el('p', 'whl-hint', root), rowsBox = el('div', 'whl-rows', root), note = el('p', 'whl-note', root);
    head.setAttribute('role', 'heading'); head.setAttribute('aria-level', '2'); stage.setAttribute('role', 'group'); rowsBox.setAttribute('aria-live', 'polite');
    if (opt.film) root.classList.add('film');
    var seats = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) {
      var b = el('button', 'whl-mask', stage), t = el('span', 'whl-name', stage); b.type = 'button'; t.setAttribute('aria-hidden', 'true'); hear(b, 'click', function () { tap(k); });
      var row = el('div', 'whl-row'); el('b', '', row); el('span', '', row); return { k: k, b: b, t: t, row: row, lit: 0, pulse: -9, w: 90, x: 0, y: 0, r: 40, near: 0 };
    });
    var fmt, minus, items;
    function read() {
      items = data.items; if (!items || items.length !== 8) throw new Error('wheel: eight items are fixed in v1');
      var P = data.power || {}, ink = data.ink || {}, say = data.say || {}; fmt = new Intl.NumberFormat(data.lang || document.documentElement.lang || 'en', { maximumFractionDigits: 1 }); minus = '−' + fmt.format(12.5) + ' %';
      if (data.lang) root.lang = data.lang; [['title', '--w-title'], ['word', '--w-word'], ['quiet', '--w-quiet'], ['line', '--w-line'], ['top', '--w-top']].forEach(function (x) { if (ink[x[0]]) root.style.setProperty(x[1], ink[x[0]]); else root.style.removeProperty(x[1]); }); if (data.ground) root.style.setProperty('--w-ground', data.ground);
      head.textContent = data.title || ''; mName.textContent = P.name || ''; hint.textContent = data.hint || ''; note.textContent = data.note || ''; [head, hint, note].forEach(function (e) { e.hidden = !e.textContent; }); meter.hidden = !data.power;
      stage.setAttribute('aria-label', say.wheel || data.title || ''); if (say.rows) rowsBox.setAttribute('aria-label', say.rows);
      seats.forEach(function (s, k) {
        var m = items[k], q = m.mask === undefined ? k : typeof m.mask === 'number' ? m.mask - 1 : MASKS.indexOf(m.mask); if (!(q >= 0 && q < 8)) throw new Error('wheel: no mask ' + m.mask);
        s.id = String(m.id); s.label = String(m.label); s.value = m.value === undefined ? null : m.value; if (s.mask !== q) { s.mask = q; s.fresh = true; } s.b.dataset.id = s.id; s.b.setAttribute('aria-label', s.label + (m.name ? ' · ' + m.name : '')); s.t.textContent = s.label; s.row.lastChild.textContent = m.name || '';
      });
    }

    /* ── the grains: eight parts of the rim, a fine line that stays, eight masks, dust and sky ── */
    var line = [], part = [], face = [], body = [], motes, sky, echo, phone = false, born = -1;
    function cloud(n, f, o) {
      var p = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), s = new Float32Array(n), k;
      for (var i = 0; i < n; i++) { var g = f(i); p[i * 3] = g[0]; p[i * 3 + 1] = g[1]; p[i * 3 + 2] = g[2]; t[i] = g[3]; l[i] = g[4]; s[i] = g[5]; }
      var c = E.cloud({ n: n, pos: p, tone: t, light: l, size: s }); c.pos = p; c.light = l; for (k in o) c[k] = o[k]; return c;
    }
    function rim(k, z) {
      var a = k * STEP + (rnd() - .5) * STEP + gauss() * .07, u = rnd(), v, r, d, t, l, s;   // the parts melt into one another
      if (u < .60) {            // streams of light on the four edges, the near ones strong
        v = rnd(); if (v < .36) { r = HI; d = ZR; } else if (v < .66) { r = LO; d = ZR; } else if (v < .84) { r = HI; d = -ZR; } else { r = LO; d = -ZR; }
        v = rnd(); v = v < .7 ? .0055 : .020; r += gauss() * v; d += gauss() * v; u = rnd(); t = 1.02 + 1.75 * u * u; l = (d > 0 ? 1 : .62) * (.55 + .45 * rnd()); s = .0050 + .0062 * u * u * u;
      } else if (u < .93) {    // the band between them, denser toward its edges
        v = rnd(); v = v < .5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v); v = rnd() < .5 ? v * v * .5 : 1 - v * v * .5; if (rnd() < .66) { r = mix(LO, HI, v); d = ZR; } else { r = rnd() < .5 ? LO : HI; d = (v * 2 - 1) * ZR; }
        r += gauss() * .012; d += gauss() * .012; u = rnd(); t = .55 + 1.25 * u * u; l = .44 + .56 * u * u * u; s = .0050 + .0064 * u * u * u * u;
      } else { r = rnd() < .6 ? HI : LO; d = ZR; r += gauss() * .02; t = 1; l = .056; s = .078; }   // the glow round the edges
      return [sin(a) * r, cos(a) * r, d, t, l, s * z];
    }
    function build() {
      var Q = data.tones && data.tones.length === 4 ? data.tones : null, o = { maxDpr: 2, nearZ: .5, wide: 40 }, k, z; if (Q) o.tones = Q; if (cv) cv.remove(); cv = null; if (E) E.free(); E = null; cv = el('canvas', 'whl-cv'); cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, stage.firstChild);
      if (!build.flat) try { E = DustV2(cv, o); } catch (e) { console.warn(e); E = null; } else E = null;
      if (!E) { cv.remove(); cv = el('canvas', 'whl-cv'); cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, stage.firstChild); E = Paper(cv, o); }
      var mine = cv; if (!E.paper) hear(cv, 'webglcontextlost', function () { if (bye || cv !== mine || build.flat) return; build.flat = true; later(function () { build(); wake(); }, 0); });
      phone = stage.clientWidth < 600; z = phone ? 1.22 : 1; line = []; part = []; face = []; body = []; born = time;
      for (k = 0; k < 8; k++) (function (k) {
        part.push(cloud(phone ? 2900 : 4100, function () { return rim(k, z); }, { live: .003, spread: .5, gather: 0 }));
        line.push(cloud(phone ? 460 : 560, function () { var a = (k + rnd() - .5) * STEP, r = HI + gauss() * .0028, u = rnd(); return [sin(a) * r, cos(a) * r, ZR + gauss() * .0028, 2, .5 + .3 * u, (.0046 + .0022 * u) * z]; }, { live: .002, gather: 0 }));
        if (seats[k].taps && !part[k].fell) { part[k].fell = -9; part[k].show = false; }
      })(k);
      motes = cloud(phone ? 1000 : 1700, function () { var a = rnd() * TAU, u = rnd(), r = 1.22 + gauss() * .2 + u * u * .3; return [sin(a) * r, cos(a) * r, gauss() * .22, .6 + 1.2 * rnd(), .15 + .5 * u * u, (.0028 + .009 * Math.pow(rnd(), 6)) * z]; }, { live: .03, gather: 0 });
      sky = cloud(phone ? 700 : 1500, function () { var a = rnd() * TAU, b = Math.acos(2 * rnd() - 1), r = 1.9 + 9 * rnd(), u = rnd(); return [sin(b) * sin(a) * r, cos(b) * r, sin(b) * cos(a) * r, 1 + 2 * u, .12 + .6 * u * u * u, .003 * r + .004 * u]; }, { live: .01 });
      echo = cloud(600, function () { return [0, 0, 0, 2, 0, .006 * z]; }, { show: false, live: .01 }); seats.forEach(mask); E.resize();
    }
    function mask(s, k) {
      if (face[k]) { face[k].free(); body[k].free(); } s.fresh = false; var S = SHELLS[s.mask], z = phone ? 1.30 : 1;
      face[k] = cloud(N, function (i) { var j = (s.mask * N + i) * 4, l = G[j + 3], u = rnd(); if (i % 70 === 5 && l > .6) return [G[j], G[j + 1], G[j + 2] + .02, 1.1, .10, .080]; return [G[j], G[j + 1], G[j + 2], .52 + 1.46 * l + (l > .8 ? .6 * u : 0), .30 + .85 * l * l, (.0036 + .0024 * u + .0050 * Math.pow(u, 14)) * (.8 + .3 * l) * z]; }, { live: .0016, gather: 0, spread: 1.1, face: S });
      var tri = new Float32Array(48 * 27), o = 0; function pt(i, f, z) { var a = -PI + (i % 48) / 48 * TAU, r = S[i % 48] * f; tri[o++] = cos(a) * r; tri[o++] = sin(a) * r; tri[o++] = z; }
      for (var i = 0; i < 48; i++) { pt(i, .975, -.24); pt(i + 1, .975, -.24); pt(i, .6, 0); pt(i + 1, .975, -.24); pt(i + 1, .6, 0); pt(i, .6, 0); pt(i, .6, 0); pt(i + 1, .6, 0); pt(0, 0, .06); } body[k] = E.shell(tri); body[k].show = false;
    }

    /* ── the view: it travels from one side round the front to the other, and one mask after another comes near ── */
    var time = 0, last = 0, turn = 0, at = 1.55, pace = 1, aim = null, hold = -9, close = 0, drag = null, spin = 0, moved = false, cam = null, fixed = false, asleep = false, seen = true, raf = 0;
    function travel(dt) {
      if (fixed) return; var h = time < hold, f; pace += ((h || drag ? .16 : 1) - pace) * unit(dt * 2); turn += dt * pace * TAU / 36; close += ((h ? 1 : 0) - close) * unit(dt * 1.6);
      if (drag) aim = null; else if (aim != null) { at += (aim - at) * (1 - Math.exp(-dt * 3.4)); if (!h && Math.abs(aim - at) < .02) aim = null; }
      else if (Math.abs(spin) > .05) { at += spin * dt; spin *= Math.exp(-dt * 2.2); } else { f = at - Math.floor(at); at += dt / 3.7 * (.3 + 1.4 * Math.pow(sin(PI * f), 2)); }
    }
    function scene(dt) {
      cam = shape({ turn: turn, at: at, W: W, H: H, wide: seats.map(function (s) { return s.w; }), name: seats[0].h, close: close });
      var g = cam, wheel = E.mul(new Float32Array([1, 0, 0, 0, 0, g.tall, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), E.model({ rz: -g.rot })), up = ease(time / 1.5), rest = 0, i, r, calm = still(), all = phone ? 29000 : 47000;
      seats.forEach(function (s, k) { var t = g.seats[k], on = cur === k ? 1 : s.taps ? .55 : 0; s.x = t.x; s.y = t.y; s.r = t.r; s.p = t.p; s.near = t.near; s.nx = t.nx; s.ny = t.ny; s.fs = t.fs; s.hw = t.hw; s.unit = t.r / t.s; s.lit += (on - s.lit) * unit(dt * 5); rest += s.r * s.r; });
      E.camera({ shape: g, eye: [g.e[0] * g.dist, g.e[1] * g.dist, g.e[2] * g.dist], at: [0, 0, 0], fov: 2 * Math.atan(H / 2 / g.foc) * 180 / PI, shift: [g.cx / W * 2 - 1, 1 - g.cy / H * 2] });
      E.quiet = seats.map(function (s) { return [s.nx, s.ny + 1, s.hw * 1.12 + 3, s.h * s.fs * .72 + 1]; });
      for (i = 0; i < 8; i++) {
        var s = seats[i], c = part[i], front = Math.pow(s.near, 6), n = line[i], gone = c.fell != null, by = (1 + cos((i - at) * STEP)) / 2;   // by = how near this part of the rim is: near it is thick and bright, far it is fine and faint
        if (c.due != null && !gone && (time - c.due > 1.1 || (time - c.due > .25 && (aim == null || Math.abs(aim - at) < .3)))) { fall(i); gone = true; }   // first the mask comes to you, then its part of the rim falls
        n.model = wheel; n.gather = c.gather = up; n.gain = .4 + .6 * by + (gone ? .6 : 0); n.grow = gone ? 1.3 - .2 * by : 1;
        if (!gone) { c.model = wheel; c.gain = .62 + .68 * by; c.grow = 1 + .35 * by; } else { c.gain = 1.5 * (1 - ease((time - c.fell - 1.5) / 1.3)); if (time - c.fell > 2.85) c.show = false; }
        var m = face[i], open = calm ? 1 : ease((time - born) / 1.5 - i * .04), beat = calm ? 0 : Math.max(0, 1 - (time - s.pulse) / .9), sway = calm ? 0 : 1, ahead = s.ahead = AHEAD / s.unit, S = s.unit * ahead * (1 + .05 * sin(beat * PI)), eye = s.p.map(function (v, j) { return mix(g.e[j] * g.dist, v, ahead); });   // the mask stands a little nearer to the eye and is smaller by as much: it looks the same, but the rim runs behind the face, and of two faces the larger one is always in front
        var yaw = sway * .22 * sin(time * .55 + i * 1.7) + .10 * (s.x - W / 2) / (W / 2), pit = sway * .07 * sin(time * .43 + i), rol = sway * .035 * sin(time * .7 + i * 2.3);
        m.model = E.mul(new Float32Array([g.R[0], g.R[1], g.R[2], 0, g.U[0], g.U[1], g.U[2], 0, g.e[0], g.e[1], g.e[2], 0, eye[0], eye[1], eye[2], 1]), E.model({ rx: pit, ry: yaw, rz: rol, scale: S }));
        m.gather = open; m.live = .0016 + .02 * beat; m.count = Math.round(Math.min(N, Math.max(phone ? 1900 : 3000, all * s.r * s.r / rest))); m.grow = (1.45 - .4 * s.near) * ahead; m.tint = .42 * front + .62 * s.lit; m.gain = (1 + .45 * front + (phone ? .4 : .5) * s.lit) * (.74 + .42 * s.near); body[i].model = m.model; body[i].show = open > .93;
      }
      if (calm) line.concat(part, motes).forEach(function (c) { c.gather = 1; });
      else motes.gather = up; motes.model = E.model({ rz: at * STEP * .4 - time * .05 }); if (echo.show && time - echo.t > 1.6) echo.show = false; if (echo.show) { r = seats[echo.k].ahead; echo.model = new Float32Array([r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, (1 - r) * g.e[0] * g.dist, (1 - r) * g.e[1] * g.dist, (1 - r) * g.e[2] * g.dist, 1]); echo.grow = r; }
    }
    function names(dt) {
      var q = ease(time / 1.2); seats.forEach(function (s) {
        s.t.style.opacity = still() ? 1 : q * (.84 + .16 * s.near); s.t.style.transform = 'translate(' + s.nx.toFixed(1) + 'px,' + s.ny.toFixed(1) + 'px) translate(-50%,-50%) scale(' + s.fs.toFixed(3) + ')';
        s.b.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) scale(' + (Math.max(23, s.r * .84) / 50).toFixed(3) + ')'; s.b.style.zIndex = Math.round(s.r);
      });
      flights = flights.filter(function (f, i) {   // „−12,5 %“ rises in the empty middle, from the side of its mask: the one place that is free of names and faces at every view
        var u = (time - f.at) / 1.6, s = seats[f.k], q = .13 * (1 - u); if (still() || u >= 1 || i < flights.length - 1) { f.t.remove(); return false; }
        f.t.style.opacity = ease(u * 5) * ease((1 - u) * 3.2); f.t.style.transform = 'translate(' + mix(cam.mid[0], s.x, q).toFixed(1) + 'px,' + (mix(cam.mid[1], s.y, q) + 5 - 10 * u).toFixed(1) + 'px) translate(-50%,-50%)'; return true; });
    }

    /* ── the count: how often each was tapped; the first time takes an eighth of the power ── */
    var cur = -1, clock = 0, opened = 0, number = null, goal = 0, shown = 0, origin = 0, started = 0, flights = [];
    function paintNumber(p) { var n = Math.round(100 - p * 100), P = data.power || {}; if (p === goal) n = Math.round(100 - 12.5 * opened); if (n === number) return; number = n; mNum.textContent = fmt.format(n) + ' %'; mSay.textContent = (P.line || '') + (n < 100 ? ' · ' : ''); if (n < 100) el('i', '', mSay, fmt.format(100 - n) + ' %'); }
    function order() { return seats.filter(function (s) { return s.taps; }).sort(function (a, b) { return b.taps - a.taps || b.when - a.when; }); }
    function count(to, quiet) {   // to = {id: how often}; the one that grew comes to the front
      var grew = null, was = {}; seats.forEach(function (s) { var v = to[s.id]; was[s.k] = s.taps || 0; if (v === undefined) v = s.taps || 0; v = Math.max(0, Math.floor(+v || 0)); if (v > was[s.k]) { s.when = ++clock; grew = s; } s.taps = v; });
      opened = seats.filter(function (s) { return s.taps; }).length;
      seats.forEach(function (s) {
        var c = part[s.k]; if (!c) return;
        if (!s.taps && c.fell != null) { c.fell = null; c.show = true; c.fall = c.tint = 0; c.to({ pos: c.pos, light: c.light }, .01, { spread: .5 }); }
        if (s.taps && !was[s.k]) { if (quiet || s !== grew) { c.fell = -9; c.show = false; } else if (still()) { c.fell = -9; c.show = false; } else c.due = time; }
        if (!s.taps) c.due = null;
      });
      if (!quiet && grew) { cur = grew.k; bring(cur); grew.pulse = time; if (!was[cur]) { if (!still()) flights.push({ t: el('span', 'whl-take', stage, minus), k: cur, at: time }), flights[flights.length - 1].t.setAttribute('aria-hidden', 'true'); } else sparks(cur); }
      var next = opened / 8; if (quiet || next < goal || still()) { goal = shown = next; paintNumber(goal); } else if (next !== goal) { origin = shown; started = time; goal = next; }
      var list = order(), tie = list.length > 1 && list[0].taps === list[1].taps; rowsBox.hidden = !list.length;
      seats.forEach(function (s) { s.t.classList.toggle('met', s.taps > 0); if (!s.taps && s.row.parentNode) s.row.remove(); });
      list.forEach(function (s, i) { var top = !tie && i === 0; s.row.classList.toggle('top', top); s.row.style.setProperty('--t', s.taps); s.row.firstChild.textContent = (i + 1) + ' · ' + s.label + (top && data.top ? ' · ' + data.top : ''); if (rowsBox.children[i] !== s.row) rowsBox.insertBefore(s.row, rowsBox.children[i] || null); });
    }
    function tap(k) {
      var s = seats[k]; tell('pick', { id: s.id, label: s.label, value: s.value }); if (bye || opt.count === false) return;
      var to = {}; to[s.id] = (s.taps || 0) + 1; count(to); wake(); var taps = {}; seats.forEach(function (s) { taps[s.id] = s.taps; }); tell('change', { id: s.id, taps: taps, order: order().map(function (s) { return s.id; }), left: 100 - 12.5 * opened });
    }
    function bring(k) { aim = at + (((k - at) % 8) + 12) % 8 - 4; spin = 0; hold = time + 6.5; fixed = false; if (still()) { at = aim; aim = null; } }
    function fall(k) {        // the eighth of this mask leaves the wheel as sand of light: down, and toward you
      var c = part[k]; if (c.fell != null) return; c.fell = time; c.due = null; var n = c.n, to = new Float32Array(n * 3), g = cam, Z = cos(-g.rot), z = sin(-g.rot);
      for (var i = 0; i < n; i++) { var x = c.pos[i * 3], y = c.pos[i * 3 + 1], X = Z * x - z * y, Y = z * x + Z * y, v = rnd(), f = .15 + .75 * v * v; X += gauss() * .22 + g.e[0] * f; Y += (-.35 - 1.1 * rnd() * rnd() - .4 * rnd()) / Math.max(1, g.tall * g.tall) + g.e[1] * f * .3; to[i * 3] = Z * X + z * Y; to[i * 3 + 1] = -z * X + Z * Y; to[i * 3 + 2] = c.pos[i * 3 + 2] + gauss() * .14 + g.e[2] * f; }
      c.fall = 1; c.tint = .2; c.gain = 1.5; c.grow = 1.5; c.to({ pos: to, light: c.light.map(function (l) { return l < .1 ? 0 : .6; }) }, 2.9, { spread: .10 });
    }
    function later(f, ms) { var id = setTimeout(function () { timers.splice(timers.indexOf(id), 1); if (!bye) f(); }, ms); timers.push(id); }
    function sparks(k) {      // said again: a breath of sand gathers on the mask
      if (still() || !cam) return; var s = seats[k], n = echo.n, A = new Float32Array(n * 3), l = new Float32Array(n), i, j;
      for (i = 0; i < n; i++) { var a = rnd() * TAU, r = s.unit * (.8 + .5 * rnd()); for (j = 0; j < 3; j++) A[i * 3 + j] = s.p[j] + (cam.R[j] * cos(a) + cam.U[j] * sin(a)) * r + cam.e[j] * .1; l[i] = .9 * rnd(); }
      echo.to({ pos: A, light: l }, .01, { spread: .02 }); echo.t = time; echo.k = k; echo.show = true; later(function () { var B = A.slice(); for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) B[i * 3 + j] = s.p[j] + (A[i * 3 + j] - s.p[j]) * .35; echo.to({ pos: B, light: new Float32Array(n) }, 1.3, { spread: .12 }); }, 60);
    }

    /* ── a swipe turns the wheel ── */
    hear(stage, 'pointerdown', function (e) { if (e.isPrimary === false) return; drag = { x: e.clientX, x0: e.clientX, t: e.timeStamp, on: false }; moved = false; });
    hear(window, 'pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(e.clientX - drag.x0) < 8) return; drag.on = moved = true; hold = -9; aim = null; fixed = false; dx = 0; }
      var d = dx / (W * .36); at += d; spin = mix(spin, d / Math.max(.008, (e.timeStamp - drag.t) / 1000), .4); drag.x = e.clientX; drag.t = e.timeStamp; if (still()) wake();
    });
    function up() { if (!drag) return; if (!drag.on) spin = 0; spin = still() ? 0 : Math.max(-5, Math.min(5, spin)); drag = null; }
    hear(window, 'pointerup', up); hear(window, 'pointercancel', up);
    hear(stage, 'click', function (e) { if (moved && e.detail) { e.stopPropagation(); e.preventDefault(); } moved = false; }, { capture: true });

    /* ── time ── */
    function measure() { seats.forEach(function (s) { s.w = s.t.offsetWidth || 90; s.h = s.t.offsetHeight || 16; }); }
    function size() {
      var h = typeof opt.height === 'function' ? opt.height() : opt.height; stage.style.height = h > 0 ? h + 'px' : ''; W = stage.clientWidth || 1; H = stage.clientHeight || 1; root.classList.toggle('broad', W >= 600);
      if (E && phone !== W < 600) build(); else if (E) E.resize(); measure();
    }
    function frame(now) {
      raf = 0; if (bye) return; var dt = Math.min(.05, Math.max(0, (now - last) / 1000)), calm = still(); last = now;
      if (calm) { time = Math.max(time, 9); if (!fixed && turn === 0) turn = .95; if (aim != null) { at = aim; aim = null; } dt = 1; close = 0; } else { time += dt; travel(dt); }
      if (shown !== goal) { var t = calm ? 1 : unit((time - started) / 1.06); shown = t === 1 ? goal : origin + (goal - origin) * ease(t); } paintNumber(shown);
      scene(dt); names(dt); E.draw(time); if (!calm) go();
    }
    function go() { if (!raf && !bye && seen && !asleep && !document.hidden) raf = requestAnimationFrame(frame); }
    function wake() { if (raf && !still()) return; last = performance.now(); go(); }

    read(); host.appendChild(root); size(); build(); count(data.taps || {}, true); if (data.view) look(data.view); if (data.asleep) asleep = true; frame(performance.now());
    function look(v) { if (!v) { fixed = false; return; } if (v.turn != null) turn = +v.turn; if (v.at != null) { at = +v.at; aim = null; spin = 0; } fixed = v.hold !== false; }
    var ro = new ResizeObserver(function () { size(); wake(); }), io = new IntersectionObserver(function (x) { seen = x[x.length - 1].isIntersecting; if (seen) wake(); }); ro.observe(stage); io.observe(stage);
    hear(document, 'visibilitychange', wake); hear(motion, 'change', wake); hear(window, 'resize', function () { size(); wake(); });
    return {
      set: function (d) {
        d = d || {}; var words = false, k; for (k in d) if (k !== 'taps' && k !== 'asleep' && k !== 'view') { data[k] = JSON.parse(JSON.stringify(d[k])); words = true; }
        if (words) { read(); number = null; if (d.tones !== undefined) E.tones(data.tones || DustV2.TONES); measure(); if (d.items) seats.forEach(function (s, k) { if (s.fresh) mask(s, k); }); count({}, true); }
        if (d.taps) count(d.taps); if ('view' in d) look(d.view); if ('asleep' in d) { asleep = !!d.asleep; if (asleep && raf) { cancelAnimationFrame(raf); raf = 0; } } wake();
      },
      pick: function (id) { var s = seats.filter(function (q) { return q.id === String(id); })[0]; if (s) tap(s.k); },
      destroy: function () { bye = true; off.abort(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); ro.disconnect(); io.disconnect(); if (E) E.free(); root.remove(); }
    };
  }
})();
