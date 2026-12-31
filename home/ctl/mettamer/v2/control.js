/* Mettamer · controls/mettamer/v2 (v1, and the word of the sign where the needle is) · one control = one package (PACKAGE.md) · from the home r4 (metta.js and mettamer.js, 15245fb), MET-3456 · MET-2667
   const c = mountMettamer(element, data, options) → c.set(part) · c.pick(id) · c.destroy() · c.ready
   data: examples/home.bg.json. Two spheres, four places in the first and eight in the second, clockwise (the four from the upper left, the eight from the top).
     set takes the same keys, and level: '' or the id of a sphere, asleep: true while a card lies over the control. won = all won ids; a new one flies to its place.
   options: still: true (no motion) · auto: false (it does not play by itself) · height, scale: numbers or functions (the free height of the window; a smaller piece when that is short)
   out: control:pick {control, id, label, value} · control:change {control, level} or {control, landed} for a line or a count that the page keeps
   The piece is drawn by holo.js (WebGL2), the dust by play.js, the look comes from controls/_look/v1. Here are the choice, the taps, the needle, the levels, the turn under the finger, the sleep.
   2: the heart of two halves; 4: the first sphere comes forward; 8: the second. After the first card of the four the eight lights up as the next step. A tap on the middle goes back to the two.
   The word: only one, the large one on the lower arc, and it names the sign where the needle is; the mouse and the keyboard draw the needle to their sign. box.dataset.word = the word that stands now.
   The needle is a weight on a spring: at rest it goes round, sign after sign; on a pick it swings past, trembles and settles before the sign, never over it.
   Without WebGL: text-free still pictures, the words of the data over them, the same taps. Reduced motion: whole and still. All of it sleeps off the screen. */
(function () {
  'use strict';
  if (window.mountMettamer) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null;
  var SLOTS = [[12, 1, 9, 4], [3, 8, 6, 11, 2, 10, 7, 5]], RELIEFS = ['staff', 'wave', 'labyrinth', 'sword', 'lyre', 'wheat', 'people', 'lily', 'mountain', 'feather', 'nautilus', 'eye'];
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   // everything the control needs, once for a page; what the page has put in by itself is not asked for again
    var M = mountMettamer; return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-mettamer-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-mettamer-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v1/look.js', function () { return window.ControlLook; }).then(function () { return Promise.all([script(HERE + 'play.js', function () { return M.play; }), window.ControlLook.font()]); }).then(function () { return script(HERE + 'holo.js', function () { return M.holo; }); })
    ]));
  }
  window.mountMettamer = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; }); });
    return api;
  };

  function start(host, data, opt, whenReady) {
  var LOOK = window.ControlLook, off = new AbortController(), motion = LOOK.motion, bye = false;
  function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
  function ask(v, other) { v = typeof v === 'function' ? v() : v; return v > 0 ? v : other; }
  function tell(kind, d) { d.control = 'mettamer'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
  var stage = document.createElement('div'); stage.className = 'mettamer'; host.appendChild(stage);
  var flat = false; function still() { return flat || opt.still === true || motion.matches; }   // flat: no 3D here, so the still pictures stand and nothing moves
  // the places: n = the fixed place in the piece, id = the name the data gives it
  var marks = []; SLOTS.forEach(function (list, s) { list.forEach(function (n, i) { marks.push({ n: n, s: s, i: i, ring: s ? 'outer' : 'inner' }); }); });
  function sphere(k) { return data.spheres[k === 'outer' ? 1 : 0]; }
  function ringOf(id) { return !id ? '' : id === sphere('outer').id ? 'outer' : id === sphere('inner').id ? 'inner' : null; }
  function read() {   // the data tells each place its id, its words, its value and its relief
    marks.forEach(function (m) { var p = data.spheres[m.s].places[m.i]; if (!p) throw new Error('mettamer: 4 and 8 places are fixed in v1'); m.id = String(p.id); m.name = String(p.label); m.value = p.value === undefined ? null : p.value; m.relief = p.relief === undefined ? m.n : typeof p.relief === 'number' ? p.relief : RELIEFS.indexOf(p.relief) + 1; if (!(m.relief >= 1 && m.relief <= 12)) throw new Error('mettamer: no relief ' + p.relief); });
  }
  function line(k) { var q = sphere(k); return q.name + (q.line ? ' · ' + q.line : ''); }
  read();
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; if (into) into.appendChild(e); return e; }
  function rad(a) { return a * Math.PI / 180; }
  function put(e, x, y, r) { var q = e.style, d = (2 * r).toFixed(1); if (e.m3d !== d) { e.m3d = d; q.width = q.height = d + 'px'; } q.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)'; }

  /* ── the picture ── */
  var box = el('div', 'mtm'); box.dataset.ring = ''; var STILL = { '': 'rest', inner: 'four', outer: 'eight' }, stills = {}, view = el('div', 'mtm-view', box); view.setAttribute('aria-hidden', 'true');
  function poster(k) { var i = stills[k]; if (!i) { i = stills[k] = el('img', 'mtm-poster'); i.alt = ''; i.decoding = 'async'; i.onload = words; i.src = LOOK.url(HERE, 'mettamer/still-' + STILL[k] + '.webp'); view.insertBefore(i, view.firstChild); } return i; }
  var cv = el('canvas', 'mtm-cv', view), live = false, seen3d = false, H = mountMettamer.holo(cv, HERE, ready), paper = null;

  /* ── the places to tap ── */
  var rings = {}, HALF = { inner: 'M0 -50A50 50 0 0 0 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0 -50Z', outer: 'M0 -50A50 50 0 0 1 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0 -50Z' };
  ['outer', 'inner'].forEach(function (k) {
    var g = el('div', 'mtm-ring ' + k, box), f = el('div', 'mtm-face', g); rings[k] = { g: g, f: f };
    hear(f, 'click', function (e) { if (ring !== k) return choose(k); var m = nearest(e); if (m) goTo(m); });
  });
  marks.forEach(function (m) {
    var b = m.el = el('button', 'mtm-coin', rings[m.ring].g); b.type = 'button'; b.dataset.n = m.n;
    hear(b, 'click', function (e) { e.stopPropagation(); goTo(m); });
    hear(b, 'pointerenter', function (e) { if (e.pointerType === 'mouse') shine(m, .45); }); hear(b, 'pointerleave', function () { shine(m, 0); });
    hear(b, 'focus', function () { if (b.matches(':focus-visible')) shine(m, .45); }); hear(b, 'blur', function () { shine(m, 0); });
  });
  function shine(m, v) { m.warm = v; light(); if (flat) words(); }
  function light() { marks.forEach(function (m) { H.glim(m.n, Math.max(m.warm || 0, m === seen ? .4 : 0, box.dataset.next === 'outer' && m.ring === 'outer' && ring !== 'outer' ? .42 : 0)); }); if (still()) paint(); }
  var core = el('div', 'mtm-ring mtm-core', box), yy = el('div', 'mtm-yy', core);
  yy.innerHTML = '<svg viewBox="-53 -53 106 106"><g class="mtm-half" data-k="inner" role="button" tabindex="0"><path d="' + HALF.inner + '"/></g><g class="mtm-half" data-k="outer" role="button" tabindex="0"><path d="' + HALF.outer + '"/></g></svg>';
  [].forEach.call(yy.querySelectorAll('.mtm-half'), function (h) { function go() { choose(h.dataset.k); } hear(h, 'click', go); hear(h, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  var heart = el('button', 'mtm-heart', core); heart.type = 'button'; hear(heart, 'click', zero);
  stage.appendChild(box);
  var two = el('div', 'mtm-two', stage); two.setAttribute('role', 'group');
  var btn = {}; ['inner', 'outer'].forEach(function (k) { var b = btn[k] = el('button', '', two); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); hear(b, 'click', function () { choose(k); }); });

  // the places of the collar: a won coin lies there, a tap on it picks it again. They run as the disc does, clockwise from the top
  var tray = el('div', 'mtm-tray', stage); tray.setAttribute('role', 'group');
  marks.slice(4).concat(marks.slice(0, 4)).forEach(function (m) { var s = m.slot = el('button', 'mtm-slot', tray); s.type = 'button'; s.disabled = true; hear(s, 'click', function () { pick(m); }); });
  function pick(m) { tell('pick', { id: m.id, label: m.name, value: m.value }); }
  hear(tray, 'click', function (e) {   // the places stand close to one another at the ends of the row: a finger always opens the nearest won coin
    if (!e.isTrusted || !e.detail) return; var best = null, d0 = 1e9; marks.forEach(function (m) { if (!m.slot || m.slot.disabled) return; var r = m.slot.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < d0) { d0 = d; best = m.slot; } });
    if (best && !best.contains(e.target)) { e.stopPropagation(); e.preventDefault(); best.click(); }
  }, { capture: true });

  /* ── where everything stands ── */
  var ring = '', at = null, S = 1, HS = 390, W = 390, DPR = 2, timer = 0, open = { inner: false, outer: false }, wins = { inner: 0, outer: 0 };
  function lay() {   // each place to tap lies where its body is seen now
    var d = H.disc(), u = H.unit(); put(rings.outer.f, d.x, d.y, d.r); put(rings.inner.f, d.x, d.y, u * (ring === 'inner' ? .82 : ring ? .405 : .665));
    marks.forEach(function (m) { var c = H.coin(m.n); put(m.el, c.x, c.y, c.r); m.el.style.setProperty('--pad', Math.max(3, 24 - c.r).toFixed(1) + 'px'); m.el.style.pointerEvents = c.r < 1.5 ? 'none' : ''; });
    put(yy, d.hx, d.hy, d.hr * 1.06); put(heart, d.hx, d.hy, ring ? d.hr : d.hr * .19); heart.style.setProperty('--grow', ring ? Math.max(0, 26 - d.hr).toFixed(1) + 'px' : '0px');
    ['inner', 'outer'].forEach(function (k, i) { var t = H.tablet(i), e = btn[k].style; e.width = t.w + 'px'; e.height = t.h + 'px'; e.left = x0 + t.x + 'px'; e.top = t.y + 'px'; });
    H.wells().forEach(function (w) { var m = byN(+w.n); if (m) { put(m.slot, x0 + w.x, w.y, Math.max(14, w.r)); } });
  }
  function pose() {
    marks.forEach(function (m) { m.el.classList.toggle('at', m === at); m.el.tabIndex = ring && m.ring !== ring ? -1 : 0; });
    ['outer', 'inner'].forEach(function (k) { rings[k].g.classList.toggle('open', open[k]); });
    box.dataset.ring = ring; box.dataset.next = wins.inner && !open.outer ? 'outer' : ''; box.classList.toggle('level', !!ring);
    btn.inner.setAttribute('aria-pressed', String(ring === 'inner')); btn.outer.setAttribute('aria-pressed', String(ring === 'outer'));
    [].forEach.call(yy.querySelectorAll('.mtm-half'), function (h) { h.setAttribute('tabindex', ring ? -1 : 0); });
    if (flat) { poster(ring); Object.keys(stills).forEach(function (k) { stills[k].classList.toggle('on', k === ring); }); words(); }
    light(); lay();
  }


  /* ── the needle: a spring pulls it, it swings past, trembles and settles ── */
  var th = 8, v = 0, goal = 0, k = 7, c = 1.5, shiver = .4, hold = 0, frame = 0, last = 0, now = 0, seen = null, lit = 0, reach = .2, rv = 0, aimed = null, beat = 0, slow = 0, count = 0;
  function near(a, from) { var d = (a - from) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return from + d; }
  function glimpse(m) { if (seen === m) return; seen = m; light(); }
  function far(a) {   // how long the needle may be here: it ends before a sign that is awake
    var q = H.home[ring], up = H.lift(), R = ring === 'inner' ? q.r4 : q.r8 - up, r = ring === 'inner' ? q.c4 : q.c8, best = (ring ? R + r * .4 : .665) - q.h; marks.forEach(function (m) {
      if (ring && m.ring !== ring) return; var i = m.ring === 'inner', R_ = i ? q.r4 : q.r8 - up, r_ = i ? q.c4 : q.c8, d = Math.abs(near(H.angle(m.n), a) - a); if (d < 90 && Math.sin(rad(d)) * R_ < r_ + .035) best = Math.min(best, R_ - r_ - q.h - .012); }); return Math.max(.012, best);
  }
  function warm_() { return ring && !at && !held ? marks.filter(function (m) { return m.warm && m.ring === ring; })[0] : null; }   // the sign under the mouse or with the focus of the keyboard
  function still_() { return marks.filter(function (m) { return m.warm && m.ring === ring; })[0] || at; }   // the still picture: the word of the focused sign, or else of the chosen one
  function time(m) { return Math.min(2.2, Math.max(1.6, 1.25 + .1 * m.name.length)); }   // how long the needle is at a sign, so that its word is read
  function seek() {   // nobody has chosen: it goes round as the clock does, from sign to sign, and leaves none out; the sign it comes to answers with a little light
    var list = marks.filter(function (m) { return m.ring === (ring || 'outer'); }), i = list.indexOf(aimed), m = list[(i + 1) % list.length];
    if (i < 0) m = ahead(list, th + 8); aimed = m; goal = near(H.angle(m.n), th); k = 7; c = 2; shiver = .42; hold = now + time(m); if (!ring) { glimpse(null); hold += 1.6; lit = now + 1.05; seek.m = m; }
  }
  function ahead(list, a) { return list.slice().sort(function (p, q) { return ((H.angle(p.n) - a) % 360 + 360) % 360 - ((H.angle(q.n) - a) % 360 + 360) % 360; })[0]; }   // the first sign that the needle meets after the angle a
  var over = null, stay = 0, told = null;
  function passing(dt) {   // whose word stands. The nearest sign, with 4 degrees of patience; one that the needle only flies over is not named
    if (!ring || !at && (auto || held)) { over = null; return say(null); } if (at) return say(at);   // the levels that play by themselves are as in v1
    var w = warm_(), best = null, b = 1e9, mine = 1e9; if (w) { over = w; stay = 1; return say(w); }
    marks.forEach(function (m) { if (m.ring !== ring) return; var d = Math.abs(near(H.angle(m.n), th) - th); if (d < b) { b = d; best = m; } if (m === over) mine = d; });
    if (best !== over && !(over && over.ring === ring && mine - b < 4)) { over = best; stay = 0; } else stay += dt;
    if (over && (over === aimed && Math.abs(v) < 150 || stay > .34)) say(over);
  }
  function say(m) { if (told === m) return; told = m; if (ring && !at) glimpse(m); H.say(m ? m.n : null); }
  function written() { var q = H.word(), t = q[1] && q[0] > .5 ? byN(+q[1]).name : ''; if (box.dataset.word !== t) box.dataset.word = t; }
  /* ── the turn: a slow sway at rest, the finger, the mouse ── */
  var spin = 0, spinV = 0, drag = null, dragged = -1e9, lean = [0, 0], leanTo = [0, 0], calm = 1;
  function tick(t) {
    frame = 0; if (bye) return; if (asleep()) { last = 0; return; }
    var raw = last ? (t - last) / 1000 : .016, dt = Math.min(.1, raw), n = Math.max(1, Math.ceil(dt / .006)), h = dt / n, i, w_; last = t; now += dt;
    drive();
    if (held) { goal = near(H.angle(held.n), th); k = 60; c = 11; shiver = .25; } else if (!at) { if ((w_ = warm_())) { aimed = w_; k = 20; c = 4.2; hold = now + 1; } else if (now > hold) seek(); if (aimed) goal = near(H.angle(aimed.n), goal); }
    if (!held && !at && seek.m && now > lit) { glimpse(seek.m); seek.m = null; }
    for (i = 0; i < n; i++) { v += (-k * (th - goal) - c * v) * h; th += v * h; if (!drag || !drag.on) { spinV += (-11 * spin - 4.6 * spinV) * h; spin += spinV * h; } }
    passing(dt); var want = far(th); for (i = 0; i < n; i++) { rv += ((want < reach ? -900 : -110) * (reach - want) - (want < reach ? 58 : 19) * rv) * h; reach += rv * h; }
    for (i = 0; i < 2; i++) lean[i] += (leanTo[i] - lean[i]) * Math.min(1, dt * 5);
    var busy = drag && drag.on ? 0 : 1; calm += (busy - calm) * Math.min(1, dt * 3);
    H.needle(th + shiver * Math.sin(now * 37) * (.55 + .45 * Math.sin(now * 2.3)) * Math.max(.25, 1 - Math.abs(th - goal) / 30), Math.max(.012, reach));
    look(dt); H.turn(rad(spin + lean[0] + view_[0] * far_ + calm * (1 - .8 * far_) * (ring ? 6 : 10) * Math.sin(now * .62)), rad(lean[1] + view_[1] * far_ + calm * 1.8 * Math.sin(now * .47 + 1)), 1 + .0052 * view_[1] * far_);
    H.step(dt); written(); if (live) { H.draw(); pace(raw); }
    if (++beat % 6 === 0) lay();
    frame = requestAnimationFrame(tick);
  }
  var auto = !still() && opt.auto !== false, held = null, stage_ = 0, turnNo = 0, idx = 0, wait = 1.6, idle = 0, pend = null, rest_ = 0, SHOW = { inner: [[1, 12], [4, 9]], outer: [[2, 10], [7, 5], [3, 8], [6, 11]] };
  function lightOn(m) { held = m; glimpse(null); H.light(m ? m.n : null); }
  function byN(n) { return marks.filter(function (m) { return m.n === n; })[0]; }
  /* once, after the first full loop: the look rises over the piece, goes to its left and its right side and comes back. A touch ends it softly; a slow phone does not get it. */
  var tour = -1, toured = false, far_ = 0, WAY = [[0, 0, 0], [.22, 0, 24], [.34, 0, 24], [.54, -36, 13], [.78, 36, 13], [1, 0, 0]], view_ = [0, 0];
  function look(dt) { if (tour >= 0) { tour += dt / 10; if (tour >= 1 || !auto) { tour = -1; } } far_ += ((tour >= 0 ? 1 : 0) - far_) * Math.min(1, dt * 3); if (tour < 0) return; for (var i = 1; i < WAY.length; i++) if (tour <= WAY[i][0]) { var a = WAY[i - 1], b = WAY[i], q = (tour - a[0]) / (b[0] - a[0]); q = q * q * (3 - 2 * q); view_ = [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; return; } }
  function drive() {   // with no touch the piece goes through its levels: 2, 4, 8 and back; a touch stops it, 25 s of quiet start it again
    var d = now - (drive.t || now); drive.t = now; if (pend) { if (!H.riding()) { rest_ += d; if (rest_ > (quick ? .3 : 1.25)) { var p = pend; pend = null; pick(p); } } else rest_ = 0; return; }
    if (!auto) { idle += d; if (opt.auto !== false && idle > 25 && !(drag && drag.on)) { auto = true; idle = 0; wait = 0; idx = 9; } return; }
    if (H.riding()) return; wait -= d; if (wait > 0) return;
    var list = ring ? SHOW[ring][turnNo % SHOW[ring].length] : [];
    if (ring && idx < list.length) { lightOn(byN(list[idx])); idx++; wait = H.play() * .97; return; }
    if (!ring && turnNo && !toured) { toured = true; if (DPR > 1.3 || DPR >= Math.min(2, window.devicePixelRatio || 1)) { tour = 0; wait = 10.2; return; } }
    haste(false); idx = 0; wait = ring === 'outer' ? 1.6 : .12; if (ring === 'outer') turnNo++; at = aimed = null; lightOn(null); level(ring === '' ? 'inner' : ring === 'inner' ? 'outer' : ''); if (!ring) wait = 1.6; change();
  }
  var quick = false; function touched() { auto = false; idle = 0; haste(false); }
  function haste(v) { quick = v; H.hurry(v ? 1.9 : 1); }   // a sign tapped from another level: its level, its roll and its card come in under 3 s; the play of the dust waits behind the card
  hear(stage, 'pointerdown', touched, { passive: true, capture: true }); hear(stage, 'keydown', touched, { capture: true });
  function pace(dt) {   // a slow phone gets a little less sharpness, not fewer frames
    if (dt > .25) return; slow += dt; if (++count < 50) return; var m = slow / count; slow = count = 0; if (m > .027 && DPR > 1.25) { DPR = Math.max(1.25, DPR * .8); fitView(); }
  }
  function paint() { if (!live) return; var m = still_(); H.whole(); H.say(m && m.ring === ring ? m.n : null, true); written(); H.needle(goal, far(goal)); H.turn(0, 0); H.draw(); }
  function wake() { if (still()) { th = goal; v = 0; H.go(ring, true); H.turn(0, 0); if (at) H.pick(at.n); paint(); lay(); return; } if (!frame && !asleep()) { last = 0; frame = requestAnimationFrame(tick); } }
  function name_() {   // the words of the data go into the piece and into the names for a reader
    stage.setAttribute('lang', data.lang || ''); var q = data.say || {};
    marks.forEach(function (m) { var t = m.name + (m.value === null || m.value === '' ? '' : ' · ' + m.value); m.el.setAttribute('aria-label', t); m.slot.setAttribute('aria-label', t); m.slot.title = m.name; m.el.dataset.id = m.slot.dataset.id = m.id; });
    ['inner', 'outer'].forEach(function (k) { btn[k].setAttribute('aria-label', line(k)); yy.querySelector('[data-k="' + k + '"]').setAttribute('aria-label', line(k)); });
    heart.setAttribute('aria-label', q.back || data.title || ''); two.setAttribute('aria-label', q.choose || ''); count_();
    var map = {}; marks.forEach(function (m) { map[m.n] = m.relief; }); H.reliefs(map);
    H.words({ title: data.title || '', top: [sphere('inner').name, sphere('inner').line || ''], low: [sphere('outer').name, sphere('outer').line || ''] }, data.lang || '');
    if (H.ready && !H.lost) H.names(marks.map(function (m) { return [m.n, m.name, m.ring]; }));
  }
  function count_() { tray.setAttribute('aria-label', ((data.say || {}).won || '') + ' ' + marks.filter(function (m) { return m.won; }).length + '/' + marks.length); }
  function ready(ok) {   // the light can start: the first time it is seen it rises from the bowl
    if (bye) return; if (!ok) { flat = true; box.classList.add('flat'); H.go(ring, true); name_(); pose(); whenReady(); return; }
    name_(); live = true; if (still()) H.whole(); else if (!asleep()) H.lit(); H.draw(); box.classList.add('live'); wake(); whenReady();
    H.onland = function (n) { tell('change', { landed: byN(+n).id }); };   // the coin lies in its place: a count on the page may answer
    H.onlost = function () { live = false; flat = true; clearTimeout(timer); var p = pend; pend = held = null; box.classList.remove('live'); box.classList.add('flat'); H.go(ring, true); H.turn(0, 0); pose(); if (p) pick(p); };
  }
  /* no 3D: the words of the data over the still picture; a relief that the data has moved is taken from its own place in the pictures */
  var from_ = null; function words() {
    if (!flat || !size.on) return; if (!paper) { paper = el('canvas', 'mtm-cv mtm-paper', view); paper.lang = ''; }
    var b = HS + 132, w = parseFloat(view.style.width), k = Math.min(2, window.devicePixelRatio || 1), x, moved = marks.filter(function (m) { return m.relief !== m.n; }); paper.width = Math.round(w * k); paper.height = Math.round(b * k); x = paper.getContext('2d'); H.turn(0, 0);
    if (moved.length) {
      from_ = {}; ['inner', 'outer'].forEach(function (r) { H.go(r, true); marks.forEach(function (m) { if (m.ring === r) from_[m.n] = [r, H.coin(m.n)]; }); }); H.go(ring, true); var wells = H.wells();
      moved.forEach(function (m) {
        var f = from_[m.relief], i = poster(f[0]), q = 1044 / b, c = f[1], to = H.coin(m.n), well = wells.filter(function (o) { return +o.n === m.n; })[0]; if (!i.complete || !i.naturalWidth) return;
        [[to, 1, 0], [well, .93, m.won ? 0 : .74]].forEach(function (t) { var o = t[0]; if (o.r < 1.5) return; x.save(); x.setTransform(k, 0, 0, k * t[1], o.x * k, o.y * k); x.beginPath(); x.arc(0, 0, o.r, 0, 7); x.clip(); x.drawImage(i, (c.x - w / 2) * q + 390 - c.r * q, (c.y - c.r) * q, 2 * c.r * q, 2 * c.r * q, -o.r, -o.r, 2 * o.r, 2 * o.r); if (t[2]) { x.fillStyle = LOOK.ground; x.globalAlpha = t[2]; x.fillRect(-o.r, -o.r, 2 * o.r, 2 * o.r); } x.restore(); });
      });
    }
    var said = still_(); H.flat(x, k, said && said.ring === ring ? said.name : ''); box.dataset.word = said && said.ring === ring ? said.name : '';
  }

  function change() { pose(); wake(); tell('change', { level: ring ? sphere(ring).id : '' }); }
    function level(k0) { pend = null; held = null; if (ring === k0) return; ring = k0; if (k0) open[k0] = true; H.light(null); H.go(k0, still()); }
  function choose(k0) { touched();   // the ring wakes, the needle is thrown and then seeks among its signs
    if (ring === k0) return; clearTimeout(timer); at = aimed = null; seek.m = null; glimpse(null); level(k0);
    aimed = ahead(marks.filter(function (m) { return m.ring === k0; }), th + 90); goal = near(H.angle(aimed.n), th + 135); if (still()) th = goal; k = 16; c = 2.6; v += 420; shiver = .5; hold = now + 1.8 + time(aimed); change();
  }
  function zero() { touched();
    clearTimeout(timer); heart.classList.remove('beat'); void heart.offsetWidth; heart.classList.add('beat'); seek.m = null; at = aimed = null; glimpse(null); level('');
    goal = near(0, th - 60); k = 14; c = 2.6; v -= 300; shiver = .4; hold = now + 1.8; change();
  }
  function goTo(m) { touched(); if (pend === m) { if (!H.riding()) rest_ = 9; return; }   // a second tap does not start the wait again: the card opens at once
      // the needle swings past the sign, trembles and settles, the sign and its name light, then its card opens
    clearTimeout(timer); var late = ring === m.ring ? 0 : 520; seek.m = null; at = aimed = m; glimpse(null); haste(ring !== m.ring); level(m.ring);
    goal = near(H.angle(m.n), th); var way = goal === th ? 1 : Math.sign(goal - th); k = 64; c = 5.4; v = way * Math.max(420, 860 - 3.4 * Math.abs(goal - th)); shiver = .55; change();
    lightOn(m); if (still()) { paint(); timer = setTimeout(function () { pick(m); }, 0); } else { pend = m; rest_ = 0; }
  }
  function nearest(e) {   // a tap on a name, or anywhere in a field, is a tap on its coin
    var best = null, d0 = 1e9; marks.forEach(function (m) { if (m.ring !== ring) return; var r = m.el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < d0) { d0 = d; best = m; } });
    return d0 < (ring === 'inner' ? .78 : .46) * H.unit() ? best : null;
  }

  /* the size: as wide as its element, and not higher than the window leaves; the element gets the height of the piece */
  var x0 = 0; function fitView() { var b = HS + 132, w = Math.min(W, Math.max(390, b * 1.5)); view.style.width = w + 'px'; view.style.height = b + 'px'; box.style.width = w + 'px'; box.style.height = stage.style.height = b + 'px'; H.size(w, b, b / 522, DPR); x0 = box.offsetLeft; }
  function size() {
    var w = stage.clientWidth, tall = ask(opt.height, window.innerHeight); if (!w) return; S = Math.min(w / 390, Math.max(1.36, (.93 * tall - 212) / 360)) * ask(opt.scale, 1); W = w;
    HS = Math.round((360 + (w < 450 ? Math.min(30, Math.max(0, (tall - 700) * .45 / S)) : 0)) * S); DPR = Math.min(DPR, Math.min(2, window.devicePixelRatio || 1)); if (!size.on) { size.on = 1; DPR = Math.min(2, window.devicePixelRatio || 1); }
    fitView(); pose(); if (still()) wake(); else if (live && asleep()) H.draw();
  }

  /* A sideways drag turns the piece; up and down is the page (touch-action: pan-y). After a drag the click is not a tap. */
  var seen_ = !window.IntersectionObserver, eye = null, ro = null;
  function asleep() { return bye || document.hidden || !seen_ || !!data.asleep || still(); }
  function drop() { if (drag && drag.on) { dragged = performance.now(); box.classList.remove('turning'); } drag = null; }
  hear(box, 'pointerdown', function (e) { if (!e.isPrimary || e.button || asleep()) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: spin, on: false, t: e.timeStamp, px: e.clientX }; }, { passive: true });
  hear(box, 'pointermove', function (e) {
    if (!e.isPrimary || asleep()) return;
    if (drag && drag.id === e.pointerId) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dx) < Math.abs(dy) * 1.2) { drag = null; return; } drag.on = true; drag.x = e.clientX; dx = 0; leanTo = [0, 0]; box.classList.add('turning'); try { box.setPointerCapture(e.pointerId); } catch (x) {} }
      var to = 62 * Math.tanh((drag.from + dx * .34 / S) / 62), ms = Math.max(4, e.timeStamp - drag.t); spinV = spinV * .6 + .4 * (to - spin) / ms * 1000; spinV = Math.max(-260, Math.min(260, spinV)); spin = to; drag.t = e.timeStamp;
    } else if (e.pointerType === 'mouse') { var r = box.getBoundingClientRect(), f = function (q) { return Math.min(1, Math.max(-1, q)); }; leanTo = [f((e.clientX - r.left - r.width / 2) / (175 * S)) * 7, f((e.clientY - r.top - r.height / 2) / (175 * S)) * 3]; }
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { hear(box, n, drop, { passive: true }); });
  hear(box, 'pointerleave', function () { leanTo = [0, 0]; }, { passive: true });
  hear(box, 'click', function (e) { if (performance.now() - dragged < 350) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
  function pause() {
    stage.classList.toggle('stop', asleep()); if (asleep()) { drop(); leanTo = [0, 0]; if (still()) wake(); } else wake();
    if (document.hidden || ((!seen_ || data.asleep) && !still())) clearTimeout(timer);   // a scroll away during the flight must not open a card and pull the page back
  }
  hear(document, 'visibilitychange', pause); hear(motion, 'change', function () { auto = auto && !still(); pause(); }); hear(window, 'resize', size);
  if (window.IntersectionObserver) { eye = new IntersectionObserver(function (e) { seen_ = e[e.length - 1].isIntersecting; pause(); }); eye.observe(stage); }
  if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (stage.clientWidth !== W || !size.on) size(); }); ro.observe(stage); }

  function win(list, quiet) {   // all won ids; a new one flies to its place in the collar
    list = (list || []).map(String); marks.forEach(function (m) {
      var on = list.indexOf(m.id) >= 0; if (on === !!m.won) return; m.won = on; m.slot.disabled = !on; m.el.classList.toggle('won', on); wins[m.ring] += on ? 1 : -1;
      if (!on) H.won(m.n, true); else if (quiet || still()) H.won(m.n); else H.fly(m.n);
    }); data.won = list; box.dataset.next = wins.inner && !open.outer ? 'outer' : ''; count_(); light(); if (flat) words();
  }
  function set(d) {
    if (bye || !d) return; d = JSON.parse(JSON.stringify(d)); var was = data; data = Object.assign({}, data, d); delete data.level;
    if (d.spheres || d.title !== undefined || d.lang !== undefined || d.say) { try { read(); } catch (e) { data = was; read(); throw e; } name_(); if (d.spheres && !d.won) win(data.won, true); pose(); if (still()) paint(); }
    if (d.won) win(d.won); if (d.level !== undefined) { var k = ringOf(d.level); if (k === '') { if (ring) zero(); } else if (k) choose(k); }
    if (d.asleep !== undefined) pause();
  }
  win(data.won, true); if (data.level) { ring = ringOf(data.level) || ''; if (ring) { open[ring] = true; H.go(ring, true); } } size(); pause();
  return {
    set: set, pick: function (id) { var m = marks.filter(function (q) { return q.id === String(id); })[0]; if (m) goTo(m); },
    destroy: function () { bye = true; off.abort(); clearTimeout(timer); cancelAnimationFrame(frame); if (eye) eye.disconnect(); if (ro) ro.disconnect(); H.end(); stage.remove(); }
  };
  }
})();
