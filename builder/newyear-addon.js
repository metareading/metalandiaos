/* MET-3456 · /newyear/ only. The built page stays as it is; this adds, after the shell has drawn it:
   the home film with the promotion · the choice of one or two programs · the 2027 calendar · before and after · the prices in gold. The heart and the attentiometer hold the five programs (MET-3679).
   His words 31.12 „Yes, all taps“: every tap gives golden dust on the main stage, then an artifact with its card (the Лавиномер way).
   Words of the promotion: the live /christmas/ offer: 34 / 21 / 13 % stand only for a parent and a child; two programs have „най-добрата цена“ and no number. */
(function () {
  'use strict';
  var P = [   // program, its sign or golden figure of the home, the hero of /home-cine/, dates as shown, first day as sent
    { id: 'mr', name: 'Метачетене', hero: 'reader', sign: 'book', when: '4 пъти · от 29.01', times: 4, from: '29.01', day: '29.01.2027' },
    { id: 'mt', name: 'Метатийн', hero: 'teen', sign: 'masks', fig: 'teen', when: '4 пъти · от 29.01 · Банско', times: 4, from: '29.01', day: '29.01.2027' },
    { id: 'nw', name: 'Нова Жена', hero: 'woman', sign: 'rose', fig: 'woman', when: '4 пъти · от 10.02', times: 4, from: '10.02', day: '10.02.2027' },
    { id: 'mw', name: 'Метаписане', hero: 'writer', sign: 'quill', when: '4 пъти · от 10.02', times: 4, from: '10.02', day: '10.02.2027' },
    { id: 'i4', name: 'И4', hero: 'director', sign: 'spiral', when: '5 пъти · от 20.01', times: 5, from: '20.01', day: '20.01.2027' }
  ];
  // 2027: the decided dates · [days, what, decided]
  var YEAR = [
    [['20–24', 'И4', 1], ['29.01–02.02', 'Метачетене и Метатийн', 1]],
    [['10–14', 'Нова Жена и Метаписане', 1], ['24–28', 'И4', 1]],
    [['10–14', 'Метатийн и Метачетене', 1]],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    []
  ];
  var MONTHS = ['Януари','Февруари','Март','Април','Май','Юни','Юли','Август','Септември','Октомври','Ноември','Декември'];
  var CLUBS = [['spiral', 'И4', 'всеки петък', 'от 08.01'], ['masks', 'Метатийн · Метачетене', 'вторник, редуват се', 'дати за януари–март'], ['rose', 'Нова Жена', 'понеделник, през седмица', 'от 04.01']];
  var LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var PROPOSED = false;
  var DEADLINE = '6 януари 2027';   // the last day of the New Year price: his word „06 Jan“ (MET-3456). Empty = nothing on the live page, a marked gap in the local preview
  function until(long) { var t = DEADLINE ? 'Важи до ' + DEADLINE : LOCAL ? 'Срок: ______' + (long ? ' (чака Вашата дата)' : '') : ''; return t ? '<span class="nx-until">' + t + '</span>' : ''; }
  var RATE = 106.42, RATE_LINE = 'Курс: 106,42 € за грам злато · 30.12.2026';   // gold-api.com 30.12 (3539,95 $/oz) · ECB 1,0695 $ of 24.12
  var picked = [], way = '', TEEN = 'teen · mother · mr+mt', MINE = 'me · reader · mr';   // way: how a parent pays, empty until tapped
  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function h(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function byId(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function chosen() { return picked.map(byId); }
  function has(id) { return picked.indexOf(id) > -1; }
  function names(sep) { return chosen().map(function (p) { return p.name; }).join(sep); }
  function add(id) { if (has(id)) return; picked.push(id); if (picked.length > 2) picked.shift(); }

  /* ── golden dust on a 2D canvas: the grains stand where the ink of a sign is, or where a golden figure of the home is bright.
        One canvas each and no WebGL, so the four controls of the page keep their contexts. ── */
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TONES = ['#7d4b16', '#b77d26', '#dea341', '#ffdf93'];
  function line(x, w, p) { x.lineWidth = w; x.beginPath(); p.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); }
  function ring(x, cx, cy, r, w) { x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
  function disc(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  var SIGNS = {
    book: function (x) { [1, -1].forEach(function (s) { x.lineWidth = 18; x.beginPath(); x.moveTo(300, 160); x.bezierCurveTo(300 + s * 80, 100, 300 + s * 190, 100, 300 + s * 280, 140); x.lineTo(300 + s * 280, 450); x.bezierCurveTo(300 + s * 190, 410, 300 + s * 80, 415, 300, 475); x.closePath(); x.stroke(); for (var k = 0; k < 4; k++) { x.lineWidth = 9; x.beginPath(); x.moveTo(300 + s * 50, 208 + k * 55); x.quadraticCurveTo(300 + s * 135, 180 + k * 55, 300 + s * 232, 204 + k * 55); x.stroke(); } }); },
    masks: function (x) { [[200, 245, 1], [405, 355, -1]].forEach(function (m) { x.lineWidth = 18; x.beginPath(); x.moveTo(m[0] - 135, m[1] - 150); x.quadraticCurveTo(m[0], m[1] - 195, m[0] + 135, m[1] - 150); x.quadraticCurveTo(m[0] + 148, m[1] + 95, m[0], m[1] + 170); x.quadraticCurveTo(m[0] - 148, m[1] + 95, m[0] - 135, m[1] - 150); x.stroke(); disc(x, m[0] - 55, m[1] - 45, 27); disc(x, m[0] + 55, m[1] - 45, 27); x.beginPath(); x.moveTo(m[0] - 66, m[1] + 66); x.quadraticCurveTo(m[0], m[1] + 66 + m[2] * 66, m[0] + 66, m[1] + 66); x.stroke(); }); },
    rose: function (x) { var i, a; for (i = 0; i < 28; i++) { a = i * 2.4; x.lineWidth = 11; x.beginPath(); x.arc(300 + Math.cos(a) * i, 200 + Math.sin(a) * i, 20 + i * 5.8, a, a + 2.2); x.stroke(); } line(x, 17, [[300, 380], [288, 465], [312, 590]]); x.lineWidth = 12; [1, -1].forEach(function (s) { x.beginPath(); x.moveTo(298, 490); x.quadraticCurveTo(298 + s * 110, 405, 298 + s * 190, 472); x.quadraticCurveTo(298 + s * 100, 535, 298, 490); x.stroke(); }); },
    quill: function (x) { line(x, 17, [[110, 560], [190, 450], [300, 330], [500, 60]]); x.beginPath(); x.moveTo(175, 465); x.bezierCurveTo(125, 240, 300, 55, 515, 35); x.bezierCurveTo(540, 245, 385, 410, 175, 465); x.stroke(); for (var k = 0; k < 7; k++) { var t = k / 7, px = 205 + t * 265, py = 430 - t * 345; line(x, 9, [[px, py], [px - 68, py - 50]]); line(x, 9, [[px, py], [px + 74, py + 6]]); } line(x, 10, [[60, 580], [280, 580]]); },
    spiral: function (x) { var a, p = []; for (a = 0; a < 19; a += .1) { var r = 7 * Math.exp(a * .195); p.push([300 + r * Math.cos(a), 300 + r * Math.sin(a)]); } line(x, 22, p); disc(x, 300, 300, 24); },
    create: function (x) { ring(x, 300, 300, 120, 18); for (var k = 0; k < 12; k++) { var a = k * Math.PI / 6; line(x, 16, [[300 + 165 * Math.cos(a), 300 + 165 * Math.sin(a)], [300 + 270 * Math.cos(a), 300 + 270 * Math.sin(a)]]); } disc(x, 300, 300, 40); },
    mountain: function (x) { line(x, 19, [[15, 520], [220, 170], [320, 320], [420, 100], [585, 520], [15, 520]]); line(x, 11, [[170, 255], [212, 285], [252, 238]]); line(x, 11, [[372, 185], [418, 228], [462, 190]]); ring(x, 115, 95, 55, 17); },
    fibonacci: function (x) { x.lineWidth = 11; x.strokeRect(120, 30, 360, 540); line(x, 9, [[120, 390], [480, 390]]); line(x, 9, [[260, 390], [260, 570]]); line(x, 9, [[120, 480], [260, 480]]); line(x, 9, [[200, 390], [200, 480]]); x.lineWidth = 17; x.beginPath(); x.moveTo(120, 30); x.bezierCurveTo(320, 30, 480, 200, 480, 390); x.bezierCurveTo(480, 490, 385, 570, 260, 570); x.bezierCurveTo(182, 570, 120, 510, 120, 480); x.bezierCurveTo(120, 430, 155, 390, 200, 390); x.bezierCurveTo(232, 390, 260, 415, 260, 450); x.stroke(); },
    storm: function (x) { for (var k = 0; k < 3; k++) { var a, p = []; for (a = 0; a < 11; a += .12) { var r = 14 + a * 24; p.push([300 + r * .62 * Math.cos(a + k * 2.1), 300 + r * Math.sin(a + k * 2.1)]); } line(x, 8, p); } },
    screen: function (x) { x.lineWidth = 19; x.strokeRect(60, 110, 480, 320); line(x, 19, [[20, 495], [580, 495]]); x.beginPath(); x.moveTo(250, 195); x.lineTo(395, 270); x.lineTo(250, 345); x.closePath(); x.fill(); },
    halls: function (x) { line(x, 19, [[30, 190], [300, 35], [570, 190], [30, 190]]); [90, 195, 300, 405, 510].forEach(function (i) { line(x, 24, [[i, 230], [i, 500]]); }); line(x, 19, [[25, 540], [575, 540]]); },
    heap: function (x) { x.beginPath(); x.moveTo(15, 500); x.bezierCurveTo(165, 470, 190, 110, 300, 100); x.bezierCurveTo(410, 110, 435, 470, 585, 500); x.closePath(); x.fill(); }
  };
  var LADY = '/home/ctl/golden-lady/v1/', FIGS = { teen: ['/home/lift/golden/teen-lit.webp'], woman: [LADY + 'still-pale.webp'].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return LADY + 'still-part-' + n + '.webp'; })) };
  var CACHE = {};
  function ink(draw, w) { var c = document.createElement('canvas'); c.width = w || 600; c.height = 600; var x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x); return c; }
  /* key → { p: [x, y, light] of every bright pixel, cut to its own box; w, h: that box } */
  function cut(c, floor) {
    var W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, p = [], a = W, b = H, e = 0, f = 0, i, j, l, k;
    for (j = 0; j < H; j += 2) for (i = 0; i < W; i += 2) { k = (j * W + i) * 4; l = d[k + 3] / 255 * (d[k] * .5 + d[k + 1] * .4 + d[k + 2] * .1); if (l > floor) { p.push([i, j, l]); if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; } }
    return { p: p.map(function (q) { return [q[0] - a, q[1] - b, q[2]]; }), w: e - a || 1, h: f - b || 1 };
  }
  function source(key) {
    if (CACHE[key]) return CACHE[key];
    if (key.charAt(0) === '=') { var t = key.slice(1); return CACHE[key] = Promise.resolve(cut(ink(function (x) { x.font = '700 260px Georgia'; x.fillText(t, 600, 300); }, 1200), 90)); }   // a number or a word
    if (FIGS[key]) return CACHE[key] = Promise.all(FIGS[key].map(function (u) { var i = new Image(); i.src = u; return i.decode().then(function () { return i; }); })).then(function (list) {
      var c = document.createElement('canvas'); c.width = list[0].width; c.height = list[0].height; var x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter'; list.forEach(function (i) { x.drawImage(i, 0, 0); }); return cut(c, 30);
    }).catch(function () { delete CACHE[key]; return source('rose'); });
    return CACHE[key] = Promise.resolve(cut(ink(SIGNS[key]), 90));
  }
  /* the heart (v5) draws five files of light grains. Its own hook DustV2.files gives it the signs of the five programs instead: the package stays as it is.
     A row: x y z tone light, int16 of value * 8192, in random order. AT undoes the place and the size the heart gives each name. The attentiometer reads „monster“ too, so its second program is Метатийн as well. */
  var AT = { goal: ['rose', 0, -.06, .92], monster: ['masks', 0, -.02, 1.08], guide: ['book', -.04, -.10, .90], plan: ['quill', 0, .06, .86], act: ['spiral', -.06, .02, .92] };
  function grains(name) {
    var a = AT[name], s = cut(ink(SIGNS[a[0]]), 90), k = 1.62 / Math.max(s.w, s.h), n = 24000, out = new Int16Array(n * 5), R = Math.random, i, q, v;
    for (i = 0; i < n; i++) {
      q = s.p[R() * s.p.length | 0]; var air = R() < .06 ? .05 : .006;
      v = [((q[0] - s.w / 2) * k + (R() - .5) * air - a[1]) / a[3], ((s.h / 2 - q[1]) * k + (R() - .5) * air - .04 - a[2]) / a[3], (R() - .5) * .16, .9 + 2 * R() * R(), .3 + .7 * R()];
      out.set(v.map(function (x) { return Math.round(x * 8192); }), i * 5);
    }
    return out.buffer;
  }
  function seals(D) { if (!D || !D.files) return; Object.keys(AT).forEach(function (n) { D.files['look/signs/' + n + '.i16'] = grains(n); }); }
  (function () { var lib = window.DustV2; seals(lib); Object.defineProperty(window, 'DustV2', { configurable: true, enumerable: true, get: function () { return lib; }, set: function (v) { lib = v; seals(v); } }); })();   // before anything asks for a sign

  function focus(el) { if (el) el.focus({ preventScroll: true }); }
  function shownNow(el) { return el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
  var tapped = null;   // what opens a card: a click does not move the focus in every browser. A click on a hidden element (the built price card) is the page's own
  document.addEventListener('click', function (e) { var b = e.target.closest('button, a, summary, [tabindex]'); if (!b || b.getClientRects().length) tapped = b; }, true);

  /* a canvas that fills its box · show(key) · still: a small sign, drawn once · size: how much of the box it takes */
  function Dust(box, still, size) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), G = [], key = '', src = null, t0 = 0, raf = 0, W = 0, H = 0, seen = true, off = false;
    c.className = 'nx-dust'; c.setAttribute('aria-hidden', 'true'); box.appendChild(c);
    function lay() {
      var r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (!src || r.width < 4 || r.height < 4) return;
      W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var s = Math.min(W / src.w, H / src.h) * (size || .92), ox = (W - src.w * s) / 2, oy = (H - src.h * s) / 2, long = Math.max(src.w, src.h) * s;
      var fine = !!FIGS[key], n = Math.round(Math.min(still ? 3600 : fine ? 26000 : 15000, long * (still ? 30 : fine ? 46 : 32))), grain = Math.max(still ? 1 : .8, long / (fine ? 440 : 270)), i, q, R = Math.random;
      G = [];
      for (i = 0; i < n; i++) { q = src.p[R() * src.p.length | 0]; var tone = q[2] > 200 ? (R() < .25 ? 3 : 2) : q[2] > 110 ? (R() < .6 ? 2 : 1) : q[2] > 60 ? 1 : 0; if (R() < .18) tone = 1;
        G.push([ox + q[0] * s + (R() - .5) * grain * 1.6, oy + q[1] * s + (R() - .5) * grain * 1.6, R() * W, R() * H, R() * .45, tone, grain * (.55 + R() * .9), R() * 6.3]); }
      for (i = 0; i < n * .1; i++) { var a = R() * 6.283, m = .45 + .35 * R(); G.push([W / 2 + Math.cos(a) * m * src.w * s * (.8 + R() * .5), H / 2 + Math.sin(a) * m * src.h * s * (.8 + R() * .5), R() * W, R() * H, R() * .45, R() < .7 ? 1 : 2, grain * (.3 + R() * .7), R() * 6.3]); }
      G.sort(function (p, q) { return p[5] - q[5]; });
    }
    function paint(now) {
      var e = still || CALM ? 9 : (now - t0) / 1500, tone = -1, i, g, u, px, py;
      x.clearRect(0, 0, W, H); x.globalAlpha = .92;
      for (i = 0; i < G.length; i++) { g = G[i]; if (g[5] !== tone) { tone = g[5]; x.fillStyle = TONES[tone]; }
        u = Math.min(1, Math.max(0, (e - g[4]) / .55)); u = u * u * (3 - 2 * u); px = g[2] + (g[0] - g[2]) * u; py = g[3] + (g[1] - g[3]) * u;
        if (!still && !CALM) { px += Math.sin(now / 900 + g[7]) * .7; py += Math.cos(now / 1100 + g[7]) * .7; }
        x.fillRect(px, py, g[6], g[6]); }
    }
    function loop(now) { raf = 0; if (!seen || !c.isConnected) return; paint(now); if (!still && !CALM) raf = requestAnimationFrame(loop); }
    function go() { if (!raf && seen && !off && W) raf = requestAnimationFrame(loop); }
    var last = '';
    var sized = new ResizeObserver(function () { var r = box.getBoundingClientRect(), k = Math.round(r.width) + 'x' + Math.round(r.height); if (k === last) return; last = k; lay(); go(); }), watched = null;
    sized.observe(box);
    if (window.IntersectionObserver) { watched = new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; go(); }); watched.observe(box); }
    function stop() { off = true; cancelAnimationFrame(raf); raf = 0; }
    return { stop: stop, free: function () { stop(); sized.disconnect(); if (watched) watched.disconnect(); key = ''; src = null; G = []; }, show: function (k, again) { off = false; if (k === key) { if (again) t0 = performance.now(); go(); return; } key = k; source(k).then(function (s) { if (key !== k) return; src = s; t0 = performance.now(); lay(); go(); }); } };
  }
  function sign(box, key, size) { Dust(box, true, size).show(key); }

  /* ── a screen: title · stage (the big Eidolon) · panel (the small game elements) · card (the artifact of a tap) ── */
  function screen(id, title, cls) {
    var s = h('<div class="nx-s ' + (cls || '') + '" id="' + id + '"><h2 class="nx-h">' + title + '</h2><div class="nx-stage"><div class="nx-rest"></div><div class="nx-show"></div></div><div class="nx-panel"></div><div class="nx-card" role="group" aria-label="Нов артефакт" hidden></div></div>');
    var show = $('.nx-show', s), card = $('.nx-card', s), dust = null, from = null; card.tabIndex = -1;
    var api = { el: s, stage: $('.nx-stage', s), rest: $('.nx-rest', s), panel: $('.nx-panel', s),
      figure: function (key, again) { s.classList.toggle('nx-figure', !!key); if (!key) { if (dust) dust.stop(); return; } if (!dust) dust = Dust(show); dust.show(key, again); },
      close: function () {
        var was = !card.hidden, el = from; from = null;
        card.hidden = true; s.classList.remove('nx-open'); api.figure(null); if (api.back) api.back();
        if (was && el && shownNow(el)) focus(el);
      },
      /* o: key (what the dust becomes) · tag · title · lines · cta · more (another button: [text, action]) */
      reveal: function (o) {
        var a = tapped || document.activeElement; if (a && a !== document.body && !card.contains(a)) from = a;   // read before „nx-open“ hides the panel
        s.classList.add('nx-open'); api.figure(o.key, true);
        card.innerHTML = '<small>Нов артефакт' + (o.tag ? ' · ' + o.tag : '') + '</small><h3>' + o.title + '</h3>' + o.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') +
          (o.more ? '<button type="button" class="nx-go nx-more-go">' + o.more[0] + '</button>' : '<a class="nx-go" href="#form">Капарирайте ✦</a>') + '<button type="button" class="nx-x">затвори</button>';
        card.hidden = false; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
        $('.nx-x', card).onclick = api.close; if (o.more) $('.nx-more-go', card).onclick = o.more[1];
        focus(card);
        var r = s.getBoundingClientRect(); if (Math.abs(r.top - 56) > 40) scrollBy({ top: r.top - 56, behavior: CALM ? 'auto' : 'smooth' });
      } };
    return api;
  }
  function tile(cls, label, key, size, attrs) { var b = h('<button type="button" class="' + cls + '" ' + (attrs || '') + '><i></i><span>' + label + '</span></button>'); sign($('i', b), key, size); return b; }

  function film(open) {
    var s = h('<section id="nx-film" class="nx-screen">' +
      '<div class="g"><picture><source media="(min-aspect-ratio:4/5)" srcset="/home/lift/opening/gallery-wide.webp"><img src="/home/lift/opening/gallery.webp" alt="Галерия с осем класически картини. В средата жена гледа изгрева."></picture>' +
      '<video src="/home/lift/opening/film-10s.mp4" muted playsinline autoplay preload="auto" aria-hidden="true"></video></div>' +
      '<div class="t"><h1 class="nx-h">Нова година,<br><em>ново умение</em></h1><button type="button" class="nx-34" aria-label="до 34% за родител и дете"><i></i><span>за родител и дете</span></button><p class="nx-two">Две програми: най-добрата цена</p>' + until(true) +
      '<br><a class="nx-go" href="#nx-choose">Изберете две програми ↓</a></div></section>');
    open.parentNode.insertBefore(s, open);
    sign($('.nx-34 i', s), '=до 34%', 1);
    $('.nx-34', s).addEventListener('click', function () { var t = screens.choose; t.el.scrollIntoView({ block: 'center' }); percent(t, 0); });
    var v = $('video', s); v.addEventListener('playing', function () { v.classList.add('on'); });
    var go = v.play(); if (go) go.catch(function () {});   // no film: the painting stays
  }

  var screens = {}, WAYS = { 34: 'до 34% наведнъж', 21: '21% на 3 вноски', 13: '13% с годишен абонамент' };
  var PCT = [['34', 'наведнъж', 'до '], ['21', '3 вноски', '−'], ['13', 'годишно', '−']];
  function percent(on, i, set) {   // set: a tap on the three buttons of the prices. The other „до 34%“ only show the card
    var w = PCT[i], teen = has('mt');
    if (teen && set) { way = w[0]; draw(true); }
    on.reveal({ key: '=' + w[2] + w[0] + '%', title: w[2] + w[0] + '%', lines: ['само за родител и дете', WAYS[w[0]].replace(/^.*% /, ''), teen ? 'Точната сума Ви казваме лично.' : 'Родител и дете = Метачетене и Метатийн.'].concat(until() ? [until()] : []),
      more: teen ? null : ['Изберете родител и дете ✦', function () { picked = ['mr', 'mt']; if (set) way = w[0]; screens.choose.close(); draw(); on.close(); }] });
  }

  var frame, ready = false, asked = {};   // asked: heroes this page sent to the film; their echo is not a new tap
  function toFrame(id) { if (!ready) return; asked[id] = Date.now(); frame.contentWindow.postMessage({ type: 'choose', hero: id }, '*'); }
  function picks(p) {   // the card of the program just tapped
    var two = picked.length === 2, teen = has('mt'), t = screens.choose;
    t.reveal({ key: p.fig || p.sign, tag: picked.length + ' от 2', title: two ? names(' + ') : p.name,
      lines: two ? [chosen().map(function (q) { return q.name + ': ' + q.when; }).join('<br>'), teen ? 'Родител и дете: до 34% по-малко.' : 'Две програми: най-добрата цена.']
                 : [p.times + ' пъти през 2027 · от ' + p.from, 'Добавете втора програма: най-добрата цена.'],
      more: two ? null : ['Изберете втора ✦', t.close] });
  }
  function choice(open) {
    open.classList.add('nx-pick'); open.id = 'nx-choose';
    var t = screens.choose = screen('nx-s-choose', 'Изберете <em>две</em>', 'nx-s-choose');
    open.appendChild(t.el);
    t.rest.innerHTML = '<iframe src="/home-cine/index.html" title="Изберете своя герой" allow="autoplay"></iframe><p class="nx-name"></p>';
    frame = $('iframe', t.rest);
    var signs = h('<div class="nx-signs" role="group" aria-label="Програми"></div>');
    P.forEach(function (p) { signs.appendChild(tile('nx-sign', p.name, p.sign, .96, 'data-prog="' + p.id + '" aria-pressed="false"')); });
    t.panel.appendChild(signs); t.panel.appendChild(h('<p class="nx-win" aria-live="polite"></p>'));
    signs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-prog]'); if (!b) return;
      var id = b.dataset.prog;
      if (has(id)) { picked.splice(picked.indexOf(id), 1); draw(); t.close(); return; }
      add(id); toFrame(byId(id).hero); draw(); picks(byId(id));
    });
    t.back = function () { draw(true); };
    addEventListener('message', function (e) {
      if (e.source !== frame.contentWindow) return; var m = e.data || {};
      if (m.type === 'ready') { ready = true; frame.classList.add('on'); }
      if (m.type === 'metahero' && !(Date.now() - asked[m.hero] < 3000)) {   // a painting tapped in the film adds its program; the mother brings her own and the child's
        var ids = m.hero === 'mother' ? ['mr', 'mt'] : P.filter(function (p) { return p.hero === m.hero; }).map(function (p) { return p.id; });
        if (!ids.length) return; tapped = frame; ids.forEach(add); draw(); picks(byId(ids[ids.length - 1]));
      }
    });
  }

  /* keep = the visitor has just answered „За кого“ in the form: that answer stays */
  function draw(keep) {
    var c = chosen(), teen = has('mt'), all = names(' + '), t = screens.choose;
    if (!teen) way = '';
    $$('[data-prog]').forEach(function (b) { b.setAttribute('aria-pressed', has(b.dataset.prog)); });
    t.el.classList.toggle('nx-some', c.length > 0);
    var win = $('.nx-win', t.el), full = teen || c.length === 2;
    win.classList.toggle('on', full);
    win.innerHTML = teen ? '<a href="#form">✦ Родител и дете: до 34% по-малко</a>' : full ? '<a href="#form">✦ Две програми: най-добрата цена</a>' : c.length ? 'добавете втора: най-добрата цена' : 'докоснете програма';
    var p = c[c.length - 1];
    $('.nx-name', t.el).innerHTML = p ? '<b>' + p.name + '</b><small>' + p.when + '</small>' : '';
    if (!t.el.classList.contains('nx-open')) t.figure(p ? p.fig || p.sign : null);
    formHead(); heapState();
    $$('.nx-pcts [data-way]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.way === way); });
    $$('#form .ff-day .ev-d, #form .fcard .ev-d').forEach(function (d) { if (!d.dataset.own) d.dataset.own = d.textContent; d.textContent = c.length ? c.map(function (p) { return p.name + ' · ' + p.when; }).join(' | ') : d.dataset.own; });
    var bar = $('.ev-bar small'); if (bar) bar.textContent = all || '29.01 – 02.02 · Банско';
    if (keep !== true) who(teen ? TEEN : has('mr') ? MINE : '');
    offer();
  }

  /* what the visitor does in each program with the habit picked at the time thief: the lines of the program pages (their „echo“) */
  var AGAINST = {
    nw: 'В играта излизате насреща на {form}.', mt: 'Тийнът назовава крадеца: {form}.', mr: 'Вадите ключови думи и въпроси: това е Вашият план. Пред Вас стои {form}.',
    mw: 'Назовавате какво пречи на героя. Вашата спънка днес: {form}.', i4: 'Вземате задача, в която {form} Ви бави, и с нея срещате първия си асистент.'
  };
  var habit = '', DATA = JSON.parse($('#event-data').textContent), ACT = {};   // ACT: the plain line of each seal, from the page; the date comes from P
  function part(name) { return DATA.screens.filter(function (s) { return s.control === name; })[0].data; }
  part('heart').steps.forEach(function (q) { ACT[q.id] = q.line; });
  function ev() { var e = $$('*').filter(function (q) { return q.ev && q.ev.set; })[0]; return e && e.ev; }
  function offer() {
    var e = ev(), c = P.filter(function (p) { return has(p.id); }); if (!e) return;
    P.forEach(function (p) { e.set('heart.' + p.id, (habit ? AGAINST[p.id].replace('{form}', habit) : ACT[p.id]) + ' От ' + p.from + (p.id === 'mt' ? ', Банско.' : '.')); });
    e.set('wheel.after', c.length ? c[0].name + ' · ' + AGAINST[c[0].id] : null);
    $$('.nx-take').forEach(function (b) { var p = byId(b.dataset.take); if (!p) return; b.setAttribute('aria-pressed', has(p.id)); b.textContent = has(p.id) ? '✓ ' + p.name + ' е избрана' : 'Изберете ' + p.name; });
    $$('.nx-have').forEach(function (s) { s.textContent = c.length ? 'Избрани: ' + c.map(function (p) { return p.name; }).join(' + ') : ''; });
    yearState();
  }
  /* a tap on a seal or a number only shows. This button chooses, and it stands only for the program just tapped */
  function take(name) {
    var host = $('[data-c=' + name + ']'); if (!host) return;
    var box = h('<div class="nx-takes" hidden><button type="button" class="nx-go nx-take"></button><small class="nx-have"></small></div>'), b = $('.nx-take', box);
    host.after(box);
    function on(id) { box.hidden = !byId(id); if (byId(id)) { b.dataset.take = id; offer(); } }
    host.addEventListener('control:pick', function (e) { on(e.detail.id); });
    host.addEventListener('control:change', function (e) { var d = e.detail; if (d.step && d.step !== b.dataset.take) box.hidden = true; if (d.id && d.by === 'tap') on(d.id); else if (d.id && d.id !== b.dataset.take) box.hidden = true; });
    b.onclick = function () { var id = b.dataset.take; if (has(id)) picked.splice(picked.indexOf(id), 1); else { add(id); toFrame(byId(id).hero); } draw(); };
  }
  function thief() {
    var host = $('[data-c=wheel]'), items = part('wheel').items;
    if (host) host.addEventListener('control:pick', function (e) { var i = items.filter(function (q) { return String(q.id) === String(e.detail.id); })[0]; if (i) { habit = i.form; offer(); } });
  }

  /* „За кого“ in the form and the picks above say the same */
  var own = false;
  function who(v) {
    $$('#ff input[name=who]').forEach(function (r) { if (r.value !== v || r.checked) return; own = true; r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); own = false; });
  }
  function fromForm() {
    var r = $('#ff input[name=who]:checked'), v = r ? r.value : '';
    if (v === TEEN && !has('mt')) picked = ['mr', 'mt'];
    if (v === MINE) { picked = picked.filter(function (id) { return id !== 'mt'; }); if (!picked.length) picked = ['mr']; }
  }

  /* over the form: the signs of what is picked */
  var head = null, shown = '';
  function formHead() {
    var f = $('#form'); if (!f) return;
    if (!head) { head = h('<div class="nx-head"><div class="nx-two-signs"></div><p><b></b><small></small></p></div>'); f.insertBefore(head, f.firstChild); f.classList.add('nx-form'); }
    var c = chosen(), keys = (c.length ? c.map(function (p) { return p.sign; }) : ['book', 'masks']);
    if (keys.join() !== shown) { shown = keys.join(); var box = $('.nx-two-signs', head); box.innerHTML = ''; keys.forEach(function (k) { var i = h('<i></i>'); box.appendChild(i); sign(i, k, .95); }); }
    $('b', head).textContent = c.length ? names(' + ') : 'Изберете две програми';
    $('small', head).textContent = c.length === 1 ? 'добавете втора: най-добрата цена' : has('mt') ? (pack() === 'online' ? '' : 'Капаро 143,90 € пази и двете места. ') + 'До 34% по-малко, важи до ' + DEADLINE + '.' : c.length ? 'две програми: най-добрата цена' : 'най-добрата цена';
  }

  function visible(i) { return YEAR[i].filter(function (y) { return y[2] || PROPOSED; }); }
  function signOf(what) { var p = P.filter(function (q) { return what.indexOf(q.name) > -1; }); return p.length ? p.map(function (q) { return q.sign; }) : [/тийн/.test(what) ? 'masks' : /Film/.test(what) ? 'screen' : 'mountain']; }
  function progsOf(what) { return P.filter(function (q) { return what.indexOf(q.name) > -1; }).map(function (q) { return q.id; }); }
  function together(list) {   // some signs in one drawing
    return function (x) { var n = list.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), k = 1 / cols; list.forEach(function (s, i) { var r = i / cols | 0, inRow = r === rows - 1 ? n - r * cols : cols; x.save(); x.translate(((i % cols) + (cols - inRow) / 2) * 600 * k + 18 * k, r * 600 * k + 18 * k); x.scale(k * .94, k * .94); SIGNS[s](x); x.restore(); }); };
  }
  function yearState() {
    var t = screens.year; if (!t) return;
    $$('.nx-m', t.el).forEach(function (b, i) { b.classList.toggle('on', visible(i).some(function (y) { return progsOf(y[1]).some(has); })); });
    $$('.nx-run[data-ids]', t.el).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ids.split(' ').every(has)); });
  }
  /* the year: twelve months stand as the signs of their programs. A tap opens the month: each program large, with its days. A tap there chooses it */
  function year(open) {
    var t = screens.year = screen('nx-s-year', 'Вашата <em>2027</em>', 'nx-s-year'), title = $('.nx-h', t.el);
    var s = h('<section class="nx-screen" id="nx-year"></section>'); s.appendChild(t.el); open.parentNode.insertBefore(s, open.nextSibling);
    var all = h('<div class="nx-months" role="group" aria-label="Месеците на 2027"></div>'), one = h('<div class="nx-month" hidden></div>');
    MONTHS.forEach(function (m, i) {
      var list = visible(i), set = []; list.forEach(function (y) { signOf(y[1]).forEach(function (g) { if (set.indexOf(g) < 0) set.push(g); }); });
      var b = h('<button type="button" class="nx-m' + (set.length ? '' : ' nx-soon') + '"><i></i><span>' + m + '</span></button>');
      if (set.length) { SIGNS['m' + i] = together(set); sign($('i', b), 'm' + i, .94); } else b.insertBefore(h('<small>предстои</small>'), $('span', b));
      b.onclick = function () { show(i); focus($('.nx-run:not([disabled])', one) || $('[data-to="0"]', nav)); }; all.appendChild(b);
    });
    all.classList.toggle('nx-few', !!$('.nx-soon', all) && $$('.nx-m', all).slice(3).every(function (b) { return b.classList.contains('nx-soon'); }));
    t.rest.appendChild(all); t.rest.appendChild(one);
    var home = h('<div class="nx-year-all"><div class="nx-clubs" role="group" aria-label="Клубове"></div><p class="nx-rate">докоснете месец' + (PROPOSED ? ' · ◦ предварителна дата' : '') + '</p></div>');
    CLUBS.forEach(function (c) { var b = tile('nx-club', c[1] + '<small>' + c[2] + '</small>', c[0], .95); b.onclick = function () { t.reveal({ key: c[0], tag: 'клуб', title: c[1], lines: [c[2], c[3]] }); }; $('.nx-clubs', home).appendChild(b); });
    var nav = h('<div class="nx-year-one" hidden><p class="nx-have"></p><div class="nx-nav"><button type="button" data-to="-1" aria-label="Предишен месец">‹</button><button type="button" data-to="0">цялата година</button><button type="button" data-to="1" aria-label="Следващ месец">›</button></div></div>'), at = 0;
    t.panel.appendChild(home); t.panel.appendChild(nav); t.panel.appendChild(h('<a class="nx-go" href="#form">Капарирайте ✦</a>'));
    var dusts = [];   // of the month that is open
    function show(i) {
      var back = i < 0; if (!back) at = i;
      all.hidden = home.hidden = !back; one.hidden = nav.hidden = back; title.innerHTML = back ? 'Вашата <em>2027</em>' : MONTHS[i] + ' <em>2027</em>'; dusts.forEach(function (d) { d.free(); }); dusts = []; one.innerHTML = ''; if (back) return;
      var list = visible(i); one.dataset.n = list.length;
      if (!list.length) one.appendChild(h('<p class="nx-none">програмата предстои</p>'));
      list.forEach(function (y) {
        var ids = progsOf(y[1]), g = signOf(y[1]), key = g.length > 1 ? 'r-' + g.join('-') : g[0]; if (g.length > 1) SIGNS[key] = together(g);
        var b = h('<button type="button" class="nx-run"' + (ids.length ? ' data-ids="' + ids.join(' ') + '" aria-pressed="false"' : ' disabled') + '><i></i><b>' + y[0] + (y[2] ? '' : ' ◦') + '</b><span>' + y[1] + '</span></button>');
        one.appendChild(b); var d = Dust($('i', b), false, .92); dusts.push(d); d.show(key);
        if (ids.length) b.onclick = function () { if (ids.every(has)) picked = picked.filter(function (p) { return ids.indexOf(p) < 0; }); else ids.forEach(add); draw(); };
      });
      offer();
    }
    $$('[data-to]', nav).forEach(function (b) { b.onclick = function () { var d = +b.dataset.to; show(d ? (at + d + 12) % 12 : -1); focus(d ? b : $$('.nx-m', all)[at]); }; });
  }

  function numbers() {
    var s = $('#chisla'), list = $('.ev-facts', s); if (!list) return;
    var rows = $$('li', list).map(function (li) {
      var v = $('b', li).textContent.split('→').map(function (x) { return x.trim(); });
      return { was: v[0], is: v[1], name: $('span', li).childNodes[0].textContent.trim() };
    });
    var t = screens.numbers = screen('nx-s-numbers', 'Преди <em>и след</em>', 'nx-s-numbers');
    s.classList.add('nx-own'); s.appendChild(t.el);
    t.rest.innerHTML = '<i></i><p class="nx-name"><b>' + rows[0].name + '</b><small>преди: ' + rows[0].was + '</small></p>';
    var big = $('i', t.rest); sign(big, '=' + rows[0].is, 1);
    function card(r, key) { t.reveal({ key: key, title: r.is + (/думи/.test(r.name) ? ' думи' : ''), lines: [r.name, 'преди: ' + r.was, 'средно за Метачетене, не гаранция'] }); }
    var pair = h('<div class="nx-pair2"></div>');
    [['storm', 'преди'], ['fibonacci', 'след']].forEach(function (p, i) { var b = tile('nx-ba', p[1], p[0], .96); b.onclick = function () { t.reveal({ key: p[0], title: p[1] === 'след' ? 'След курса' : 'Преди курса', lines: rows.map(function (r) { return r.name + ': ' + (i ? r.is : r.was); }).concat(['средно за Метачетене, не гаранция']) }); }; pair.appendChild(b); });
    var nums = h('<div class="nx-nums"></div>');
    rows.forEach(function (r) { var b = h('<button type="button" class="nx-num" aria-label="' + r.name + '">' + r.is + '</button>'); b.onclick = function () { card(r, '=' + r.is); }; nums.appendChild(b); });
    big.onclick = function () { card(rows[0], '=' + rows[0].is); };
    var deal = h('<div class="nx-deal"><button type="button" class="nx-34" aria-label="до 34% за родител и дете"><i></i></button><p>родител и дете<br>' + until() + '</p></div>');
    sign($('.nx-34 i', deal), '=до 34%', 1); $('button', deal).onclick = function () { percent(t, 0); };
    [pair, nums, h('<p class="nx-rate">средно за Метачетене, не гаранция</p>'), deal, h('<a class="nx-go" href="#form">Капарирайте ✦</a>')].forEach(function (x) { t.panel.appendChild(x); });
  }

  function pack() { var r = $('#ff input[name=package]:checked'); return r ? r.value : ''; }
  function heapState() { var v = pack(); $$('.nx-heap').forEach(function (b) { b.setAttribute('aria-pressed', !!v && b.dataset.pack === v); }); }
  var PSIGN = { online: 'screen', 'course-in-person': 'book', retreat: 'mountain', 'retreat-12-months': 'create' }, PNAME = { online: 'Онлайн', 'course-in-person': 'Курс', retreat: 'Ритрийт', 'retreat-12-months': '+12 месеца' };
  function prices() {
    var s = $('#ceni'), cards = $('.ev-cards', s);
    var t = screens.prices = screen('nx-s-prices', 'Четири начина <em>и цените</em>', 'nx-s-prices');
    t.rest.innerHTML = '<i></i><p class="nx-name"><small>докоснете купчина злато</small></p>'; sign($('i', t.rest), 'halls', .95);
    var heaps = h('<div class="nx-heaps" role="group" aria-label="Цени в злато"></div>');
    var list = $$('.ev-card', s).map(function (b) {
      var eur = parseInt($('em', b).textContent, 10), note = $('small', b);
      return { card: b, id: b.dataset.value, eur: eur, g: eur / RATE, name: $('b', b).textContent, note: note ? note.textContent : '' };
    }).sort(function (a, b) { return a.eur - b.eur; });
    var max = list[list.length - 1].g;
    list.forEach(function (p) {
      var grams = p.g.toFixed(2).replace('.', ','), b = tile('nx-heap', '<b>' + grams + ' г</b><small>' + p.eur + ' €<br>' + PNAME[p.id] + '</small>', 'heap', 1, 'data-pack="' + p.id + '" aria-pressed="false"');
      $('i', b).style.setProperty('--k', Math.sqrt(p.g / max).toFixed(3));
      b.onclick = function () {
        if (pack() !== p.id) p.card.click();   // the built card chooses the package in the form; a second click on it would take it back
        heapState();
        t.reveal({ key: PSIGN[p.id], title: p.name, lines: [grams + ' г злато · ' + p.eur + ' €', p.id === 'retreat' ? 'пет дни · природа · тишина' : p.note] });
      };
      heaps.appendChild(b);
    });
    var pcts = h('<div class="nx-nums nx-pcts"></div>');
    PCT.forEach(function (w, i) { var b = h('<button type="button" class="nx-num" data-way="' + w[0] + '">' + w[2] + w[0] + '%<small>' + w[1] + '</small></button>'); b.setAttribute('aria-pressed', 'false'); b.onclick = function () { percent(t, i, true); }; pcts.appendChild(b); });
    [heaps, pcts, h('<p class="nx-rate">родител и дете ' + until() + '</p>'), h('<a class="nx-go nx-ask" href="#form">Капарирайте · 143,90 € ✦</a>')].forEach(function (x) { t.panel.appendChild(x); });
    s.insertBefore(t.el, s.firstChild); s.classList.add('nx-own-prices');
    var rest = [], n = cards.nextSibling; while (n) { rest.push(n); n = n.nextSibling; }
    var d = h('<details class="nx-more"><summary>Какво влиза и условия</summary><p class="nx-rate">' + RATE_LINE + '</p></details>'); rest.forEach(function (x) { d.appendChild(x); }); cards.parentNode.appendChild(d);
  }

  /* the form sends what was picked: the programs, their days, who they are for, and the way of paying a parent has tapped */
  var MODE = { live: 'Присъствено · Банско', online: 'Онлайн', unsure: 'Още не знам', question: 'Въпрос' };
  function told(b) {
    var c = P.filter(function (p) { return has(p.id); });   // always in the order of the list: mr+mt, never mt+mr
    var teen = has('mt'), mr = has('mr'), pack = ($('#ff input[name=package]:checked') || {}).value || '';
    var tag = [teen ? 'teen · mother' : mr ? 'me · reader' : 'me', c.map(function (p) { return p.id; }).join('+')].join(' · ');
    var days = c.map(function (p) { return p.day; }).filter(function (d, i, all) { return all.indexOf(d) === i; }).join(' + ');
    var more = 'Програми: ' + c.map(function (p) { return p.name + ' (' + p.when + ')'; }).join(' + ') + (teen && way ? ' · по-малко: ' + WAYS[way] : '');
    if (!teen && !mr && !pack && b.mode === 'live') b.mode = 'unsure';
    b.variant = teen ? 'mother' : mr ? 'reader' : '';
    b.variant_label = teen ? 'Майка · ' + c.map(function (p) { return p.name; }).join(' и ') + ' (Метатийн е само на живо, в Банско)' : mr ? 'Читател' : '';
    b.spheres = ['КОЛЕДА 2026 · landing', tag, pack, days, b.variant_label, MODE[b.mode], more].filter(Boolean).join(' · ');
    b.source = ['christmas-2026 · landing', days, tag, pack, more].filter(Boolean).join(' · ');
    return b;
  }
  /* the thank-you page after the sign-up: without Метатийн, and without Метачетене alone, „За кого“ names no hero, so the link takes it from the picks (MET-3679). Метачетене with one other programme (mr+nw, mr+mw, mr+i4) takes its hero and both programmes in p= */
  function thanks() {
    var a = $('.ff-on'); if (!a) return;
    if (!a.dataset.own) a.dataset.own = a.getAttribute('href');
    var c = P.filter(function (p) { return has(p.id); }), other = c.length && !has('mt') && !(has('mr') && c.length === 1);
    a.setAttribute('href', other ? a.dataset.own.replace('{who.code}', c[0].hero + '&p=' + c.map(function (p) { return p.id; }).join(',')) : a.dataset.own);
  }
  var real = window.fetch;
  window.fetch = function (url, o) {
    if (/\/webhook\/christmas/.test(String(url))) thanks();
    if (/\/webhook\/christmas/.test(String(url)) && o && o.body && picked.length) {
      try { o = Object.assign({}, o, { body: JSON.stringify(told(JSON.parse(o.body))) }); } catch (e) { console.error(e); }
    }
    return real.call(window, url, o);
  };

  var tries = 0;
  function start() {
    var open = $('.ev-open');
    if (!open || !$('#ceni .ev-card')) { if (++tries < 300) setTimeout(start, 100); return; }   // 30 s; without the shell the built page stays as it is
    choice(open); film(open); year(open); numbers(); prices(); take('heart'); take('attentiometer'); thief(); fromForm(); draw();   // a reload or an ad (?hero=) has already answered „За кого“
    $('#ff').addEventListener('change', function (e) { if (e.target.name === 'package') { heapState(); formHead(); } if (own || e.target.name !== 'who') return; fromForm(); draw(true); });
  }
  start();
})();
