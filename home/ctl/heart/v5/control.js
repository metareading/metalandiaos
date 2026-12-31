/* Heart · controls/heart/v5 · one control = one package (PACKAGE.md) · from the moving sketch of 26.12 (cdf4524) · MET-2667
   const c = mountHeart(element, data, options) → c.set(part) · c.pick(id) · c.destroy() · c.ready
   data: examples/home.bg.json. title, how, go, next: a line that is left out takes no room. Five steps, clockwise from the top: id, mark, label, line, value, sign (goal, monster, guide, plan, act).
     tones: four colours from ember to white. set takes the same keys, and step: an id (goes there and holds, no event) or '' (the clock goes on), asleep: true while a card lies over the control.
   options: still: true (no motion) · auto: false (the clock waits for a tap) · read: seconds from a tap to „go“ (2)
   out: control:pick {control, id, label, value} once for a tap · control:change {control, step} when the clock comes to a step · control:change {control, go: id} 2 seconds after a tap, or at once by the button; a touch, scroll or key in between keeps the visitor here
   One heart of light grains on a transparent ground. It beats; with each step a fifth of it gathers and a light runs along it; thinner hearts lead into the depth and beat a moment later; in the middle one Eidolon turns into the next.
   3.4 seconds for a step. A tap goes to that step and holds; a second tap on it lets the clock go on.
   No WebGL: the same grains drawn once for each step. Reduced motion: whole and still. All of it sleeps off the screen. */
(function () {
  'use strict';
  if (window.mountHeart) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), LOOK = HERE + '../../_look/v2/', parts = null;
  var TICK = 3.4, WHOLE = 4.4, DIST = 6.2, SN = 24000, tau = Math.PI * 2;   // seconds on a step, on the last one; the eye; rows of a sign
  var SEAL = [[0, 1.66], [1.57, -.13], [.68, -1.12], [-.68, -1.12], [-1.57, -.13]], NAME = [[0, 31], [-8, 40], [25, 31], [-25, 31], [8, 40]], MARK = ['I', 'II', 'III', 'IV', 'V'];
  var SIGN = { goal: [0, -.06, .92], monster: [0, -.02, 1.08], guide: [-.04, -.10, .90], plan: [0, .06, .86], act: [-.06, .02, .92] };   // where each stands and how large
  var TONES = ['#9e5421', '#e8bd73', '#ffe6b3', '#fffbf2'], DZ = [-1.3, -3.1, -6, -10.5, -17, -28];
  var rnd = Math.random, cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, sm = function (a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var gs = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(tau * rnd()); }, ex = function () { return -Math.log(1 - rnd()); };

  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   // everything the control needs, once for a page; what the page has put in by itself is not asked for again
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-heart-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-heart-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(LOOK + 'dust.js', function () { return window.DustV2; }).then(function () { return DustV2.font(); })
    ]));
  }
  window.mountHeart = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; }); });
    return api;
  };

  /* ── the curve of today's heart, by length: s 0 at the notch, on over the right side, 1 at the notch again ── */
  function C(t) { return [16 * Math.pow(Math.sin(t), 3) * .1, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.72) * .1]; }
  var M = 2000, arc = [0]; for (var j = 1; j <= M; j++) { var a0 = C((j - 1) / M * tau), b0 = C(j / M * tau); arc.push(arc[j - 1] + Math.hypot(b0[0] - a0[0], b0[1] - a0[1])); }
  function T(s) { s = (s - Math.floor(s)) * arc[M]; var a = 0, b = M; while (b - a > 1) { var m = a + b >> 1; if (arc[m] < s) a = m; else b = m; } return (a + (s - arc[a]) / (arc[b] - arc[a] || 1)) / M * tau; }
  function out(t) { var a = C(t - .001), b = C(t + .001), x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }
  function room(p, o) { return Math.abs(p[0]) / Math.max(.05, Math.abs(o[0])); }   // how wide the light may be here before it crosses the middle line: at the tip and in the notch the two halves meet and do not cross

  /* ── forms of light ── */
  function heartDust(n, big) {   // a tube lit at its edges with a few folds; the second form is whole, the first loose like smoke
    var A = new Float32Array(n * 3), B = new Float32Array(n * 3), ta = new Float32Array(n), tb = new Float32Array(n), la = new Float32Array(n), lb = new Float32Array(n), sz = new Float32Array(n), od = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var s = (i + rnd()) / n, t = T(s), q = rnd() * tau, r = rnd(); if (r < .34) q = (rnd() < .5 ? 0 : Math.PI) + gs() * .30;   // more grains on the two edges
      var p = C(t), o = out(t), full = .19 * (.12 + .88 * Math.pow(Math.max(0, Math.sin(Math.min(t, tau - t))), .62)), w0 = room(p, o) * .90, r0 = full * w0 / Math.pow(Math.pow(full, 4) + Math.pow(w0, 4), .25), slim = cl(r0 / .07, 0, 1);
      var fold = 1 + (.10 * Math.sin(q * 5 + t * 9) + .05 * Math.sin(q * 11 - t * 14)) * slim, c = Math.cos(q), z = Math.sin(q), x = p[0] + o[0] * c * r0 * fold, y = p[1] + o[1] * c * r0 * fold, zz = z * r0 * 1.5 * fold;
      var nx = o[0] * c, ny = o[1] * c, edge = Math.pow(1 - Math.abs(z), 2), ridge = Math.pow(.5 + .5 * Math.cos(q * 5 + t * 9), 3), lam = cl(-.55 * nx + .55 * ny + .5 * z, 0, 1), s2 = rnd(), calm = .45 + .55 * slim;
      B.set([x, y, zz], i * 3); lb[i] = cl((z > -.2 ? 1 : .35) * (.34 + .70 * edge + .7 * ridge * lam) * (.40 + 1.1 * s2 * s2) * calm, 0, 1); tb[i] = cl(.88 + 1.25 * edge * (.6 + .7 * lam) + 1.3 * lam * ridge + .8 * (s2 - .5), 0, 3);
      var core = rnd() < .5, e = ex(), am = (core ? 1.8 * e : (4 + 2.6 * e * e) * (.45 + 1.1 * Math.pow(Math.sin(t * 9 + q * .7), 2))) / 99, wx = Math.sin(t * 5 + q * 2 + 1) * .045 * (rnd() < .5 ? .3 : 1), wy = Math.cos(t * 6 - q) * .04;
      A.set([x + (o[0] * .9 + nx * .3) * am + wx, y + (o[1] * .9 + ny * .3) * am + wy, zz * 1.6 + gs() * (core ? .06 : .42)], i * 3); la[i] = cl((core ? .80 : .85 * Math.exp(-am / .5)) * (.35 + s2), 0, 1); ta[i] = cl(.40 + .95 * s2 + (core ? .30 : 0), 0, 2.2); var g = rnd();
      sz[i] = (.0125 + .016 * Math.pow(rnd(), 5) + (core ? 0 : .012 * Math.pow(rnd(), 7))) * big; od[i] = s * 5; if (g < .035) { sz[i] = .085 + .06 * rnd(); lb[i] = .13 * calm; tb[i] = .8; la[i] = .10; ta[i] = .6; } else if (g < .06) { sz[i] = .03 + .035 * rnd(); la[i] = .30; lb[i] = .22 * calm; }
    }
    return { n: n, pos: A, pos2: B, tone: ta, tone2: tb, light: la, light2: lb, size: sz, order: od };
  }
  function thinHeart(n, k, big) {   // three threads of light woven round the same curve
    var P = new Float32Array(n * 3), t0 = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n);
    for (var i = 0; i < n; i++) { var t = T(rnd()), p = C(t), o = out(t), h = i % 3, f = rnd() < .2 ? ex() * .06 * (rnd() < .45 ? -1 : 1) : gs() * .008, lim = room(p, o) * .85, w = cl((h - 1) * .028 * Math.sin(t * 2 + k), -lim, lim) + f * Math.min(1, lim / .05 + .1), g = .5 + .5 * Math.pow(Math.sin(t * 2.5 + k + h * 1.3), 2), s = rnd();
      P.set([p[0] + o[0] * w, p[1] + o[1] * w, .10 * Math.sin(t * 3 + h) + gs() * .03], i * 3); t0[i] = cl(.7 + 1.5 * s * g + k * .12, 0, 3); l[i] = cl(g * (.25 + .9 * s * s) * (.2 + .8 * sm(.05, .5, Math.min(t, tau - t))), 0, 1); z[i] = (.012 + .012 * Math.pow(s, 5)) * (1 + k * .32) * big; }
    return { n: n, pos: P, tone: t0, light: l, size: z };
  }
  function ball(n, r, tone) { var P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n); for (var i = 0; i < n; i++) { var a = rnd() * tau, h = rnd() * 2 - 1, q = ex() * r, c = Math.sqrt(1 - h * h); P.set([q * c * Math.cos(a), q * c * Math.sin(a), q * h], i * 3); t[i] = cl(tone - q / r * .4, .5, 3); l[i] = cl(Math.exp(-q / r / 2.4), .05, 1); z[i] = .011 + .015 * Math.pow(rnd(), 4); } return { n: n, pos: P, tone: t, light: l, size: z }; }
  function ring(n, r) {   // a closed ring of warm light with a fine glow outside it: clear at rest, white and larger when its step is on
    var P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n);
    for (var i = 0; i < n; i++) { var a = (i + rnd()) / n * tau * 3, glow = rnd() < .22, q = r + (glow ? ex() * .026 : gs() * .0018); P.set([q * Math.cos(a), q * Math.sin(a), gs() * .01], i * 3); t[i] = glow ? .8 + .5 * rnd() : 1.05 + .55 * rnd() + .5 * Math.max(0, Math.cos(a - 2.2)); l[i] = glow ? .35 * rnd() : (.80 + .20 * Math.cos(a - 2.2)) * (.72 + .28 * rnd()); z[i] = glow ? .014 : .0165; }
    return { n: n, pos: P, tone: t, light: l, size: z };
  }

  function start(host, data, opt, whenReady) {
  var off = new AbortController(), motion = matchMedia('(prefers-reduced-motion: reduce)'), bye = false;
  function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
  function tell(kind, d) { d.control = 'heart'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; if (into) into.appendChild(e); return e; }
  var stage = el('section', 'heartc', host), cv = el('canvas', 'hrt-cv', stage), title = el('h2', 'hrt-title', stage), box = el('div', 'hrt-seals', stage), how = el('p', 'hrt-how', stage), book = el('div', 'hrt-book', stage), head = el('h3', '', book), line = el('p', '', book), go = el('button', 'hrt-go', stage), next = el('p', 'hrt-next', stage);
  cv.setAttribute('aria-hidden', 'true'); box.setAttribute('role', 'group'); go.type = 'button'; var bar = el('i', '', go), goWord = el('span', '', go), READ = opt.read > 0 ? +opt.read : 2; stage.style.setProperty('--read', READ + 's');
  function still() { return !D || opt.still === true || motion.matches; }
  function asleep() { return bye || document.hidden || !seen || !!data.asleep || still(); }

  var D = DustV2(cv, { maxDpr: 2, tones: tones() }), seals = [], nameW = [], signs = {}, W = 0, H = 0, CY = 0, unit = 0, wide = null, seen = false;
  var cur = -1, held = false, soft = false, now = 0, until = 0, flow = .25, flowA = .25, flowB = .25, flowAt = 0, flowFor = 1, hit = -9, raf = 0, last = 0, readTimer = 0;
  function tones() { return data.tones && data.tones.length === 4 ? data.tones : TONES; }

  /* ── words and places ── */
  MARK.forEach(function (m, k) { var b = el('button', 'hrt-seal', box); b.type = 'button'; b.mark = el('b', '', b); b.word = el('span', '', b); b.setAttribute('aria-pressed', 'false'); hear(b, 'click', function () { tap(k); }); seals.push(b); });
  function read() {   // the data gives every place its id, its words and its sign
    if (!data.steps || data.steps.length !== 5) throw new Error('heart: five steps are fixed in v5');
    data.steps.forEach(function (s, k) { if (!SIGN[s.sign]) throw new Error('heart: no sign ' + s.sign); var b = seals[k], m = s.mark == null ? MARK[k] : String(s.mark); b.dataset.id = s.id; b.mark.textContent = m; b.word.textContent = s.label; b.setAttribute('aria-label', m + ' · ' + s.label); });
    var say = data.say || {}; stage.lang = data.lang || ''; if (say.control || data.title) stage.setAttribute('aria-label', say.control || data.title.replace(/\s+/g, ' ')); if (say.steps) box.setAttribute('aria-label', say.steps);
    [[title, data.title], [how, data.how], [next, data.next]].forEach(function (e) { e[0].textContent = e[1] || ''; e[0].hidden = !e[1]; }); goWord.textContent = data.go || ''; go.hidden = !data.go;
    tones().forEach(function (c, i) { stage.style.setProperty('--t' + i, c); });
  }
  function words() { var s = data.steps[cur]; if (!s) return; head.textContent = seals[cur].mark.textContent + ' · ' + s.label; line.textContent = s.line || ''; }
  function layout() {   // everything follows from the width of the place the page gives
    var w = host.clientWidth; if (!w) return false; W = w; unit = Math.min(W * .245, W < 600 ? 108 : 118);
    var small = W < 600, top = small ? 62 : 26, k = unit / 95.55, y = data.title ? top + (title.offsetHeight || 72) : 8; title.style.top = top + 'px';
    CY = Math.round(y + 1.66 * unit + (small ? 61 * k : 50)); H = Math.round(CY + 286 * k); cv.style.height = H + 'px'; y = CY + (small ? 208 * k : 1.9 * unit); how.style.top = y + 'px'; y += data.how ? (small ? 40 : 32) : 10; book.style.top = y + 'px'; y += Math.max(82, book.offsetHeight); if (data.go) { go.style.top = y + 'px'; y += 44; } if (data.next) { y += small ? 10 : 2; next.style.top = y + 'px'; y += next.offsetHeight; } stage.style.height = Math.round(y + (small ? 26 : 16)) + 'px';
    nameW = seals.map(function (b) { b.word.style.fontSize = ''; var n = b.word.offsetWidth, most = W * .36; if (n > most) { b.word.style.fontSize = Math.max(14, 19 * most / n).toFixed(1) + 'px'; n = b.word.offsetWidth; } return n; }); return true;
  }
  function placeAll(at, big) {   // the seals and their names, never past the edge; gives back the places where no grain may lie
    var quiet = []; seals.forEach(function (b, i) {
      var p = at(i), a = big(i), w = nameW[i] / 2 + 1, x = cl(p.x, 28, W - 28), y = p.y, k = Math.min(1.15, unit / 95.55); b.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
      var nx = cl(x + NAME[i][0] * k, w, W - w), ny = y + NAME[i][1] * k + a * 4; b.word.style.transform = 'translate(-50%,-50%) translate(' + (nx - x).toFixed(2) + 'px,' + (ny - y).toFixed(2) + 'px)'; quiet.push([x, y, 18 + 6 * a, 18 + 6 * a], [nx, ny, w + 3, 17]); b.x = x; });
    return quiet;
  }

  /* ── light ── */
  var far, deep, tube, comet, cover, eido, rings, many;
  function build() {   // at most 60 000 grains under 600 px, 90 000 above
    if (eido) { [far, tube, cover, eido].concat(deep, comet, rings).forEach(function (c) { c.free(); }); cover = eido = null; }
    wide = W >= 600; deep = []; comet = []; rings = []; many = wide ? { far: 2000, tube: 40000, deep: [4200, 3400, 2700, 2100, 1600, 1100], eido: SN, cover: 3000, ring: 440, big: 1 } : { far: 900, tube: 27000, deep: [3300, 2600, 2000, 1500, 1100, 700], eido: 16000, cover: 2200, ring: 300, big: 1.13 };
    var i, n = many.far, P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n), span = Math.max(6, W / unit * 1.15);
    for (i = 0; i < n; i++) { var d = i < 90 ? 1 + rnd() * 3.2 : -rnd() * 16, w = (DIST - d) / DIST, near = i > n - 60; if (near) d = 1.4 + rnd() * 2; P.set([(rnd() - .5) * span * w, (rnd() - .5) * 6 * w, d], i * 3); t[i] = .4 + 1.8 * rnd(); l[i] = .15 + .6 * rnd() * rnd(); z[i] = near ? .05 + .05 * rnd() : i < 90 ? .016 + .03 * rnd() * rnd() : .012 + .02 * rnd() + w * .004; }
    far = D.cloud({ n: n, pos: P, tone: t, light: l, size: z }); far.live = .07;
    DZ.slice().reverse().forEach(function (z, k) { k = DZ.length - 1 - k; var c = D.cloud(thinHeart(many.deep[k], k + 1, many.big)); c.z = z; c.k = k; c.dense = .7; deep.push(c); });
    tube = D.cloud(heartDust(many.tube, many.big)); tube.lap = 5; tube.live = .005; tube.dense = .8;
    for (i = 0; i < 5; i++) { var c = D.cloud(ball(i ? 90 : 240, i ? .035 : .055, 3)); c.lag = i * .035; c.loud = true; comet.push(c); }
    SEAL.forEach(function (s, i) { var c = D.cloud(ring(many.ring, .165)); c.loud = true; c.live = .0008; c.dense = .75; c.a = i === cur ? 1 : 0; rings.push(c); });
    if (cur >= 0) show(data.steps[cur].sign);
  }
  function take(name, g) {   // the rows of a sign, moved to its place
    var o = SIGN[name], n = g.n, P = new Float32Array(n * 3), Q = new Float32Array(3000 * 3);
    for (var i = 0; i < n; i++) { P[i*3] = g.pos[i*3] * o[2] + o[0]; P[i*3+1] = g.pos[i*3+1] * o[2] + o[1]; P[i*3+2] = g.pos[i*3+2] * o[2]; if (i < 3000) Q.set([P[i*3], P[i*3+1], P[i*3+2] - .06], i * 3); }
    signs[name] = { pos: P, tone: g.tone, light: g.light, back: Q };
  }
  function show(name) {
    var g = signs[name]; if (!g || !D || !tube) return; var n = many.eido, m = many.cover, f = { pos: g.pos.subarray(0, n * 3), tone: g.tone.subarray(0, n), light: g.light.subarray(0, n) }, b = g.back.subarray(0, m * 3);
    if (!eido) {   // the first one gathers out of nothing
      var z = new Float32Array(n); for (var i = 0; i < n; i++) z[i] = (.0115 + .010 * Math.pow(rnd(), 5)) * many.big; var loose = !still();
      cover = D.cloud({ n: m, pos: b, tone: 0, light: 1, size: .070, loose: loose }); cover.cover = .9; cover.live = 0; cover.loud = true;
      eido = D.cloud({ n: n, pos: f.pos, tone: f.tone, light: f.light, size: z, loose: loose }); eido.live = .0035; eido.dense = .85; eido.born = now; cover.spread = eido.spread = 1.1; return;
    }
    var sec = still() ? .001 : 1.15; eido.to(f, sec, { spread: .42, turn: 2.6 }); cover.to({ pos: b }, sec, { spread: .42, turn: 2.6 });
  }

  /* ── steps ── */
  function step(k, quiet) {
    var first = cur < 0; cur = k; until = now + (k === 4 ? WHOLE : TICK);
    flowA = flow; flowB = k + 1.35; flowAt = now; flowFor = still() ? .001 : first ? 1.5 : Math.max(1.3, Math.min(1.9, Math.abs(flowB - flowA) * .5));
    seals.forEach(function (b, i) { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', String(i === k)); });
    book.setAttribute('aria-live', held ? 'polite' : 'off'); words(); book.classList.remove('in'); void book.offsetWidth; book.classList.add('in');
    show(data.steps[k].sign); if (still()) paint(); if (!quiet) tell('change', { step: data.steps[k].id });
  }
  function calm() { clearTimeout(readTimer); readTimer = 0; go.classList.remove('run'); }
  function leave() { calm(); if (!bye && cur >= 0) tell('change', { go: data.steps[cur].id }); }
  function free_() { held = false; until = now + .9; calm(); go.classList.remove('show'); }
  function tap(k, byPage) {
    calm(); hit = now; if (held && !soft && k === cur && !byPage) return free_();   // a step that the page holds (soft) still waits for its first tap
    held = true; soft = false; if (k !== cur) step(k, true); else book.setAttribute('aria-live', 'polite');
    void go.offsetWidth; go.classList.add('show', 'run'); readTimer = setTimeout(leave, READ * 1000);
    var s = data.steps[k]; tell('pick', { id: s.id, label: s.label, value: s.value === undefined ? null : s.value });
  }
  hear(go, 'click', leave); ['pointerdown', 'wheel', 'keydown', 'scroll'].forEach(function (n) { hear(window, n, calm, { capture: true, passive: true }); });

  /* ── every frame ── */
  function beat(t) { var p = (t / 1.25) % 1; if (p < 0) p++; return Math.exp(-Math.pow((p - .12) / .055, 2)) + .55 * Math.exp(-Math.pow((p - .34) / .065, 2)); }
  function flowAnim(t) { var x = cl((t - flowAt) / flowFor, 0, 1); x = x < .5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2; return flowA + (flowB - flowA) * x; }
  function pose(t, st) {
    var sway = st ? .12 : Math.sin(t * .42) * .30, e = cl((now - flowAt) / 1.7, 0, 1), dolly = st ? 0 : .22 * Math.sin(t * .31) - .34 * Math.sin(Math.PI * e), d = DIST - dolly, up = st ? .1 : .10 + .10 * Math.sin(t * .29 + 1), y0 = (CY - H / 2) / unit;
    D.camera({ eye: [Math.sin(sway) * d, y0 + up * d * .6, Math.cos(sway) * d], at: [0, y0, 0], fov: 2 * Math.atan(H / (2 * unit * DIST)) * 180 / Math.PI, roll: st ? 0 : .012 * Math.sin(t * .5) });
    var b = st ? 0 : beat(t), tapK = st ? 0 : Math.exp(-Math.pow((now - hit - .14) / .10, 2)), m = D.model({ scale: 1 + .026 * b + .03 * tapK, ry: st ? 0 : .05 * Math.sin(t * .7) });
    tube.model = m; tube.flow = flow; tube.gain = 1 + .22 * b + .3 * tapK; tube.wave = (t * .8) % 5; tube.waveGain = st ? 0 : .8; tube.front = st ? .25 : .25 + 1.35 * (1 - sm(flowAt + flowFor * .55, flowAt + flowFor + .5, now));
    deep.forEach(function (c) { var q = st ? 0 : beat(t - .10 * (c.k + 1)), z = c.z; c.model = D.model({ scale: 1 + (.03 + .008 * c.k) * q, at: [.5 * Math.sin(sway) * z, .020 * -z, z] }); c.gain = [1, 1.05, 1.15, 1.3, 1.5, 1.8][c.k] * (.85 + .8 * q); });
    var o = D.project([0, .12, 0]); deep.forEach(function (c) { c.veil = [o.x, o.y, unit * .80, unit * .95, .72]; });
    comet.forEach(function (c) { var f = flowAt + flowFor, a = cl((now - flowAt) / .2, 0, 1) * (1 - sm(f - .35, f + .15, now)), s = flowAnim(now - c.lag), p = C(T(cl(s - .3, 0, 5) / 5)); c.model = D.mul(m, D.model({ at: [p[0], p[1], .16] })); c.gain = st ? 0 : a * (c.lag ? .55 : 1); });
    if (eido) { if (eido.born != null) { eido.gather = cover.gather = st ? 1 : cl((now - eido.born) / 1.5, 0, 1); }
      eido.model = cover.model = D.model({ ry: st ? 0 : sway * .45 + .10 * Math.sin(t * .9), scale: 1 + .012 * b + .02 * tapK, at: [0, st ? 0 : .015 * Math.sin(t * 1.1), .12] }); eido.gain = .92 + .12 * b; }
    var at = [], quiet = placeAll(function (i) { return at[i] = D.project([SEAL[i][0], SEAL[i][1], .05], m); }, function (i) { var c = rings[i]; return c.a += ((i === cur ? 1 : 0) - c.a) * (st ? 1 : .09); });
    rings.forEach(function (c, i) { c.model = D.mul(m, D.model({ at: [SEAL[i][0] + (seals[i].x - at[i].x) / at[i].scale, SEAL[i][1], .05], rz: t * .15, scale: 1 + .30 * c.a + .05 * b * c.a })); c.gain = 1.5 + .5 * c.a; c.tint = 1.3 * c.a; });
    if (data.title) quiet.push([W / 2, parseFloat(title.style.top) + title.offsetHeight / 2, 158, title.offsetHeight / 2 + 12]); D.quiet = quiet;
  }
  function paint() {   // the still picture of this step
    if (!W && !layout()) return; if (!D) return plain(); if (!tube) build();
    flow = flowB; now = Math.max(now, flowAt + 9); D.resize(); pose(4, true); D.draw(4); D.draw(5);   // the second one ends a change of the sign
  }
  var flat;
  function plain() {   // no WebGL: the same grains drawn once for each step, standing still
    var x2 = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), col = tones(), quiet = placeAll(function (i) { return { x: W / 2 + SEAL[i][0] * unit, y: CY - SEAL[i][1] * unit }; }, function (i) { return i === cur ? 1 : 0; });
    if (!x2) return; flat = flat || { tube: heartDust(30000, 1.1), deep: DZ.slice(0, 4).map(function (z, k) { return thinHeart(2600 - k * 450, k + 1, 1); }), ring: ring(700, .165) };
    cv.width = W * dpr; cv.height = H * dpr; x2.setTransform(dpr, 0, 0, dpr, 0, 0);
    function put(x, y, z, tone, light, size) { var k = DIST / (DIST - z) * unit, r = size * k * .8; if (r > 3) return; x2.globalAlpha = Math.min(1, light); x2.fillStyle = col[cl(Math.round(tone), 0, 3)]; x2.fillRect(W / 2 + x * k - r / 2, CY - y * k - r / 2, r, r); }
    flat.deep.forEach(function (q, k) { for (var i = 0; i < q.n; i++) { var z = DZ[k], x = q.pos[i*3] - .055 * z, y = q.pos[i*3+1] - .06 * z; put(x, y, z, q.tone[i], q.light[i] * .8, q.size[i]); } });
    var q = flat.tube, i; for (i = 0; i < q.n; i++) { var w = q.order[i] < cur + 1, P = w ? q.pos2 : q.pos; put(P[i*3], P[i*3+1], P[i*3+2], (w ? q.tone2 : q.tone)[i], (w ? q.light2 : q.light)[i], q.size[i]); }
    var g = signs[data.steps[cur].sign]; if (g) { x2.globalAlpha = 1; x2.globalCompositeOperation = 'destination-out'; for (i = 0; i < 3000; i++) { x2.beginPath(); x2.arc(W / 2 + g.back[i*3] * unit, CY - g.back[i*3+1] * unit, .03 * unit, 0, 7); x2.fill(); } x2.globalCompositeOperation = 'source-over'; for (i = 0; i < SN; i++) put(g.pos[i*3], g.pos[i*3+1], g.pos[i*3+2], g.tone[i], g.light[i], .012); }
    x2.globalAlpha = 1; x2.globalCompositeOperation = 'destination-out'; x2.filter = 'blur(3px)'; quiet.forEach(function (z, i) { x2.beginPath(); x2.ellipse(z[0], z[1], z[2] - (i % 2 ? 2 : 0), z[3] - (i % 2 ? 4 : 0), 0, 0, 7); x2.fill(); }); x2.filter = 'none'; x2.globalCompositeOperation = 'source-over';
    seals.forEach(function (b, k) { var a = k === cur ? 1.3 : 1, r = flat.ring, y = CY - SEAL[k][1] * unit; for (var i = 0; i < r.n; i++) put((b.x - W / 2) / unit + r.pos[i*3] * a, (CY - y) / unit + r.pos[i*3+1] * a, 0, r.tone[i] + (a > 1 ? 1.3 : 0), r.light[i], r.size[i]); }); x2.globalAlpha = 1;
  }
  function frame(ms) {
    raf = 0; if (asleep()) { last = 0; return; } if (D.lost) return lost();
    var dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; now += dt;
    if (!held && opt.auto !== false && now > until) step((cur + 1) % 5);
    flow = flowAnim(now); D.resize(); pose(now); D.draw(now); raf = requestAnimationFrame(frame);
  }
  function lost() { D = null; tube = eido = null; var c = cv.cloneNode(false); cv.replaceWith(c); cv = c; paint(); }   // the 3D has gone: the still picture on a fresh canvas
  function wake() { if (bye || cur < 0) return; if (data.asleep || document.hidden || !seen) calm(); if (still()) { cancelAnimationFrame(raf); raf = 0; paint(); return; } if (asleep()) return; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  /* ── begin, change, end ── */
  function fit() { if (bye || !layout()) return; if (D && (W >= 600) !== wide) build(); if (still()) paint(); else if (D && cur >= 0) { D.resize(); pose(now); D.draw(now); } }
  read(); layout(); if (D && W) build();
  function at(id) { return data.steps.findIndex(function (s) { return s.id === id; }); }
  function hold(id) { var k = at(id); if (k < 0) { if (held) free_(); return; } held = soft = true; calm(); go.classList.add('show'); if (k !== cur) step(k, true); }
  held = soft = at(data.step) >= 0; step(Math.max(0, at(data.step)), true); if (held) go.classList.add('show');
  var eye = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }); eye.observe(stage);
  var size = new ResizeObserver(function () { if (host.clientWidth !== W) fit(); }); size.observe(host);
  hear(document, 'visibilitychange', wake); hear(motion, 'change', function () { stage.classList.toggle('still', still()); wake(); }); stage.classList.toggle('still', still());
  if (document.fonts) document.fonts.ready.then(fit);
  var order = data.steps.slice(cur).concat(data.steps.slice(0, cur)).map(function (s) { return s.sign; }).filter(function (s, i, l) { return l.indexOf(s) === i; }), told = false;
  function fetchSigns(list) { return list.reduce(function (p, name) { return p.then(function () { return signs[name] ? 0 : DustV2.sign(name).then(function (g) { if (bye) return; take(name, g); if (data.steps[cur].sign === name) { show(name); if (still()) paint(); } if (!told) { told = true; whenReady(); } }); }); }, Promise.resolve()).catch(function (e) { if (!told) { told = true; whenReady(); } console.warn('heart: ' + e.message); }); }
  fetchSigns(order);
  return {
    set: function (d) {
      var was = data.steps[cur] && data.steps[cur].sign; Object.keys(d).forEach(function (k) { data[k] = d[k]; }); read();
      if (d.tones && D) D.tones(tones()); if (d.steps) { fetchSigns(data.steps.map(function (s) { return s.sign; })); words(); if (data.steps[cur].sign !== was) show(data.steps[cur].sign); }
      layout(); if (d.step !== undefined) hold(d.step); delete data.step; wake();
    },
    pick: function (id) { var k = at(id); if (k >= 0) tap(k, true); },
    destroy: function () { bye = true; if (!told) { told = true; whenReady(); } calm(); cancelAnimationFrame(raf); off.abort(); eye.disconnect(); size.disconnect(); if (D) D.free(); D = null; signs = {}; flat = null; stage.remove(); }
  };
  }
})();
