/* home v11 (MET-3456 · 24.12) Метамер in depth, runs INSIDE the frame home/mettamer.html after home/lift/mettamer.js. See metta.css.
   Step 1: Метта (inside, 4) or Мета (outside, 8): two buttons, or a tap on the disc itself. Step 2: a tap on a coin: the hand goes to it and stays there, then its card opens.
   A tap on the middle (0) goes back to 0: both discs, no hand, choose again. A tap on a coin before step 1 chooses its disc too, so no tap is lost. */
(function () {
  'use strict';
  var stage = document.getElementById('mm-stage'); if (!stage || window.__metta3d) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reduced=1/.test(location.search);
  var nodes = [].slice.call(stage.querySelectorAll('.mm-skel .mm-n')), tray = stage.querySelector('.lift-tray');
  var marks = nodes.map(function (g) {
    return { n: +g.dataset.n, a: +g.dataset.a, da: +g.dataset.da, ring: +g.dataset.r1 < 118 ? 'inner' : 'outer', name: g.querySelector('.nm').textContent.trim(), tg: g.querySelector('.tg'), hit: stage.querySelector('.mm-hit .mm-a[data-n="' + g.dataset.n + '"]') };
  });
  if (marks.length !== 12 || !tray) return;
  var R = 100, IN = .565;   // the disc in its own drawing units; the inner disc's share
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function rad(a) { return a * Math.PI / 180; }
  function pt(a, r) { return (Math.sin(rad(a)) * r).toFixed(2) + ' ' + (-Math.cos(rad(a)) * r).toFixed(2); }
  function face(kind) {
    var r = R, s = '<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="m3f-' + kind + '" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="#3a2a14"/><stop offset=".5" stop-color="#1d160c"/><stop offset="1" stop-color="#0d0a08"/></radialGradient>' +
      '<radialGradient id="m3g-' + kind + '"><stop offset=".62" stop-color="#E8C77E" stop-opacity="0"/><stop offset=".9" stop-color="#E8C77E" stop-opacity=".3"/><stop offset="1" stop-color="#fff5d6" stop-opacity=".85"/></radialGradient>' +
      '<linearGradient id="m3r-' + kind + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff5d6"/><stop offset=".3" stop-color="#E8C77E"/><stop offset=".6" stop-color="#8a6a2e"/><stop offset="1" stop-color="#E8C77E"/></linearGradient></defs>';
    s += '<circle r="100" fill="url(#m3f-' + kind + ')"/><circle class="m3-glow" r="100" fill="url(#m3g-' + kind + ')"/><g fill="none" stroke="url(#m3r-' + kind + ')"><circle r="98.4" stroke-width="3"/><circle r="93" stroke-width=".7"/>';
    var i, n = kind === 'outer' ? 8 : 4, first = marks.filter(function (m) { return m.ring === kind; })[0].a;
    for (i = 0; i < (kind === 'outer' ? 96 : 60); i++) { var step = 360 / (kind === 'outer' ? 96 : 60), big = i % (kind === 'outer' ? 6 : 5) === 0; s += '<path stroke-width="' + (big ? 1 : .5) + '" d="M' + pt(i * step, 93) + 'L' + pt(i * step, big ? 88.5 : 90.5) + '"/>'; }
    for (i = 0; i < n; i++) s += '<path stroke-width=".8" stroke-opacity=".7" d="M' + pt(first + (i + .5) * 360 / n, kind === 'outer' ? 58 : 27) + 'L' + pt(first + (i + .5) * 360 / n, 93) + '"/>';
    if (kind === 'outer') { s += '<circle r="59" stroke-width="1.2"/><path stroke-width=".7" d="M'; for (i = 0; i < 8; i++) s += (i ? 'L' : '') + pt(first + (i + .5) * 45, 62.5); s += 'Z"/>'; } else s += '<circle r="27" stroke-width="1.2"/><circle r="68" stroke-width=".5" stroke-dasharray=".6 3" stroke-linecap="round"/>';
    return s + '</g></svg>';
  }
  var YY = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" fill="#1d160c" stroke="#E8C77E" stroke-width="2"/><path d="M0 -43A43 43 0 0 1 0 43A21.5 21.5 0 0 1 0 0A21.5 21.5 0 0 0 0 -43Z" fill="#E8C77E"/><circle cy="-21.5" r="6.5" fill="#E8C77E"/><circle cy="21.5" r="6.5" fill="#1d160c"/></svg>';

  var box = el('div', 'm3'); box.dataset.ring = '';
  var world = el('div', 'm3-world', box), rings = {};
  ['outer', 'inner'].forEach(function (k) {
    var g = el('div', 'm3-ring ' + k, world), f; if (k === 'inner') rings.shade = el('div', 'm3-shade', rings.outer.g);
    f = el('div', 'm3-face', g); f.innerHTML = face(k); f.addEventListener('click', function () { choose(k); });
    rings[k] = { g: g, f: f };
  });
  var hand = el('div', 'm3-hand', rings.inner.g);
  hand.innerHTML = '<svg viewBox="0 0 32 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="m3h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a6a2e"/><stop offset=".5" stop-color="#E8C77E"/><stop offset="1" stop-color="#fff5d6"/></linearGradient></defs><path d="M16 0L22 34L18.4 30L18.4 200L13.6 200L13.6 30L10 34Z" fill="url(#m3h)" style="filter:drop-shadow(0 0 5px #E8C77E)"/></svg>';
  var heart = el('button', 'm3-heart', rings.inner.g); heart.type = 'button'; heart.innerHTML = YY; heart.setAttribute('aria-label', 'Нулата: обратно към избора Метта или Мета'); heart.addEventListener('click', zero);
  marks.forEach(function (m) {
    var b = m.el = el('button', 'm3-coin', rings[m.ring].g); b.type = 'button'; b.dataset.n = m.n; b.setAttribute('aria-label', m.name);
    el('i', '', b).style.backgroundImage = 'url(/event-mettamer/metta-art/' + m.n + '.webp)'; el('b', '', b).textContent = m.name.charAt(0) + m.name.slice(1).toLowerCase();
    b.addEventListener('click', function (e) { e.stopPropagation(); goTo(m); });
  });
  stage.appendChild(box); stage.classList.add('m3-on');

  var two = el('div', 'm3-two', stage); two.setAttribute('role', 'group'); two.setAttribute('aria-label', 'Метта или Мета');
  var btn = {}; [['inner', 'Метта', 'навътре · 4'], ['outer', 'Мета', 'навън · 8']].forEach(function (x) {
    var b = btn[x[0]] = el('button', '', two); b.type = 'button'; b.innerHTML = x[1] + '<small>' + x[2] + '</small>'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { choose(x[0]); });
  });
  [].forEach.call(tray.children, function (s) { var m = marks.filter(function (q) { return q.name === s.title; })[0]; if (m) s.dataset.ring = m.ring; });
  tray.dataset.ring = '';

  /* ── where everything stands ── */
  var ring = '', at = null, angle = 0, S = 1, T = 50, extra = 0, timer = 0;
  var LEVEL = {   // [height of the outer disc, its scale, height of the inner disc, its scale]
    '': [-30, 1, 72, .98], inner: [-40, .97, 34, 1.42], outer: [-16, 1.01, -4, .74]
  };
  function pose() {
    var L = LEVEL[ring], ro = R * 1.78 * S, ri = ro * IN;
    rings.outer.g.style.transform = 'translateZ(' + L[0] * S + 'px) scale(' + L[1] + ')';
    rings.inner.g.style.transform = 'translateZ(' + (L[2] * S + (ring === '' ? extra * .8 : 0)) + 'px) scale(' + L[3] + ')';
    rings.shade.style.transform = 'translate3d(0,' + (L[2] - L[0]) * .22 * S + 'px,1px) scale(' + L[3] * 1.12 + ')'; rings.shade.style.opacity = ring === 'outer' ? .75 : .9;
    marks.forEach(function (m) {
      var r = m.ring === 'outer' ? ro * .775 : ri * .69, own = m.ring === ring, scale = L[m.ring === 'outer' ? 1 : 3];
      var k = (ring === '' ? .8 : own ? (m.ring === 'inner' ? 1.3 : .95) : .6) * (m === at ? 1.2 : 1) / scale;
      m.el.style.setProperty('--x', Math.sin(rad(m.a)) * r + 'px'); m.el.style.setProperty('--y', -Math.cos(rad(m.a)) * r + 'px'); m.el.style.setProperty('--k', k.toFixed(3));
      m.el.classList.toggle('at', m === at); m.el.tabIndex = ring && !own ? -1 : 0;
    });
    hand.style.setProperty('--a', angle + 'deg'); hand.style.setProperty('--len', (ring === 'outer' ? ro * .66 / L[3] : ri * .50) + 'px');
    hand.style.visibility = at ? '' : 'hidden'; box.dataset.ring = ring; tray.dataset.ring = ring;
    btn.inner.setAttribute('aria-pressed', String(ring === 'inner')); btn.outer.setAttribute('aria-pressed', String(ring === 'outer'));
  }
  function say() { try { var h = window.frameElement.closest('.scr').querySelector('.howto'); if (h) h.textContent = ring ? 'Докоснете сфера. Картата ѝ се отваря.' : 'Изберете: Метта, навътре, или Мета, навън.'; } catch (e) {} }
  function change() { pose(); say(); window.dispatchEvent(new Event('metta3d')); }
  function choose(k) { if (ring === k) return; clearTimeout(timer); ring = k; if (at && at.ring !== k) at = null; change(); }
  function zero() { clearTimeout(timer); ring = ''; at = null; change(); }
  function goTo(m) {   // the hand goes to the touched mark the short way and stays on it; the card opens when it is there
    clearTimeout(timer); var late = ring === m.ring ? 0 : 500; ring = m.ring; at = m;
    var d = (m.a - angle) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; angle += d; change();
    timer = setTimeout(function () { m.hit.dispatchEvent(new Event('click')); }, still ? 0 : 480 + late);   // the donor opens its card 460 ms after this
  }
  /* size: called by mettamer.js on every layout; gives back the height of the discs and the two buttons */
  function size(w, short) {
    S = Math.min(w / 390, 1.45) * (short || 1);
    /* a frame is never lower than 60 % of the screen (flat.js): on a tall screen the discs lean less and float higher, so no empty band stays under the buttons */
    var room = Math.max(330 * S, .6 * window.innerHeight - 82), rr = R * 1.78 * S, flat = Math.max(rr * .643, Math.min(rr * .731, (room - 190 * S) / 1.15)), hs = Math.round(room);
    T = Math.acos(flat / rr) * 180 / Math.PI; extra = Math.max(0, room - (flat * 1.15 + 193 * S)); var cy = hs - flat * 1.15 - 47 * S - extra * .35;
    box.style.setProperty('--fs', Math.round(16 * Math.min(S, 1.35)) + 'px'); box.style.setProperty('--hs', hs + 'px'); box.style.setProperty('--cy', Math.round(cy) + 'px'); box.style.setProperty('--tilt', T + 'deg'); box.style.setProperty('--c', Math.round(50 * S) + 'px');
    var ro = R * 1.78 * S, ri = ro * IN;
    [[rings.outer.f, ro], [rings.inner.f, ri], [heart, ri * .25], [rings.shade, ri]].forEach(function (x) { var q = x[0].style; q.left = q.top = -x[1] + 'px'; q.width = q.height = 2 * x[1] + 'px'; });
    two.style.top = hs + 6 + 'px'; pose(); return hs + 6 + 68;
  }
  /* depth under the finger and with the page: the world turns a few degrees */
  function sway(v) { box.style.setProperty('--sway', v.toFixed(2) + 'deg'); }
  if (!still) {
    stage.addEventListener('pointermove', function (e) { var r = stage.getBoundingClientRect(); if (e.pointerType === 'mouse') sway(((e.clientX - r.left) / r.width - .5) * -10); }, { passive: true });
    stage.addEventListener('pointerleave', function () { sway(0); });
  }
  window.__metta3d = { size: size, choose: choose, zero: zero, state: function () { return { ring: ring, at: at ? at.name : '', angle: ((angle % 360) + 360) % 360 }; }, marks: marks.map(function (m) { return [m.n, m.name, m.ring, m.a]; }) };
  say(); window.dispatchEvent(new Event('metta3d'));
})();
