/* Attentiometer · controls/attentiometer/v5 · one control = one package (PACKAGE.md) · MET-2667, 26.12.2026
   const c = mountAttentiometer(element, data, options) → c.set(part) · c.pick(id, value) · c.destroy() · c.ready · c.state()
   data: examples/home.bg.json. Five levels (value, long), five actions (id, name, n, scene, say: the five sentences of the levels).
     scene = what stands on her way: goal (a star over the peak) · monster · guide · path · climb. rated = {id: value} for what is saved already. tones = four colours, ember to white.
     next: false → the walk stays with one action; true → at the end of the scale the next action comes by itself.
     set takes the same keys, and action: id · level: value · play: true or false · asleep: true while a card lies over the control.
   options: still: true (no motion) · auto: false (it does not play by itself) · film: true (only the arch and the world, no words, no buttons; set() drives it)
   out: control:pick {control, id, label, value} = a value is saved for an action · control:change {control, id, level, by: 'tap' | 'walk' | 'set'} = what is shown now; nothing is saved
   The world is drawn by world.js and _look/v2/dust.js. Reduced motion: one still picture for each choice. Without 3D: ready pictures in still/. The control sleeps off the screen. */
(function () {
  'use strict';
  if (window.mountAttentiometer) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null, STEP = 2400;
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   // everything the control needs, once for a page; what the page has put in by itself is not asked for again
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-attentiometer-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-attentiometer-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v2/dust.js', function () { return window.DustV2; }).then(function () { return window.DustV2.font(); }), script(HERE + 'world.js', function () { return mountAttentiometer.world; })
    ]).catch(function (e) { parts = null; throw e; }));
  }
  window.mountAttentiometer = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', [d]]); }, pick: function (id, v) { if (real) real.pick(id, v); else early.push(['pick', [id, v]]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }, state: function () { return real ? real.state() : null; }, still: function () { return real && real.still.apply(null, arguments); }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]].apply(null, e[1]); }); early = []; }); });
    return api;
  };
  function el(tag, cls, into, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; if (into) into.appendChild(e); return e; }
  function sign(v) { return (v > 0 ? '+' : '') + v; }
  function has(v) { return typeof v === 'number'; }

  function start(host, data, opt, whenReady) {
    var Dust = window.DustV2, off = new AbortController(), bye = false, motion = Dust.motion, X = null, flat = false, W = 0, SC = mountAttentiometer.world.scenes;
    function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
    function still() { return flat || opt.still === true || motion.matches; }
    function tell(kind, d) { d.control = 'attentiometer'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
    if (!data.levels || data.levels.length !== 5 || !data.actions || data.actions.length !== 5) throw new Error('attentiometer: five levels and five actions are fixed in v5');

    /* ── the body ── */
    var root = el('div', 'atm' + (opt.film ? ' film' : ''), host), world = el('div', 'atm-world', root), cv = el('canvas', 'atm-cv', world), bloom = el('canvas', 'atm-bloom', world), img = null, stage = el('div', 'atm-stage', world), tags = el('div', 'atm-tags', world);
    cv.setAttribute('aria-hidden', 'true'); bloom.setAttribute('aria-hidden', 'true'); root.setAttribute('role', 'group');
    var top = el('div', 'atm-top', root), title = el('p', 'atm-title', top), kicker = el('p', 'atm-kicker', top), ask = el('p', 'atm-ask', top); title.setAttribute('role', 'heading'); title.setAttribute('aria-level', '2');
    var low = el('div', 'atm-low', root), go = el('button', 'atm-go', low), gs = el('span', '', go);
    gs.innerHTML = '<svg viewBox="0 0 17 17" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8.5" cy="8.5" r="7.7"/><path stroke="none"/></svg>'; var icon = gs.querySelector('path'), goText = el('i', '', gs);
    var how = el('p', 'atm-how', low), line = el('p', 'atm-line', low), save = el('button', 'atm-save', low), saveText = el('span', '', save), long = el('p', 'atm-long', low), count = el('p', 'atm-count', low), notes = el('div', 'atm-notes', low); line.setAttribute('role', 'status'); count.setAttribute('aria-live', 'polite');
    var nums = [0, 1, 2, 3, 4].map(function (i) { var b = el('button', 'atm-n', tags); el('i', '', b); hear(b, 'click', function () { halt(); level(i, 'tap'); }); return b; });
    var seals = [0, 1, 2, 3, 4].map(function (k) { var b = el('button', 'atm-s', tags); el('u', '', b); el('b', '', b); el('em', '', b); hear(b, 'click', function () { halt(); action(k, 'tap'); }); return b; });

    /* ── state ── */
    function where(v, d) { var i = data.levels.findIndex(function (l) { return l.value === v; }); return i < 0 ? d : i; }
    function which(id) { return data.actions.findIndex(function (a) { return String(a.id) === String(id); }); }
    function rated(k) { return (data.rated || {})[data.actions[k].id]; }
    function kind(k) { var i = SC.indexOf(data.actions[k].scene); return i < 0 ? k : i; }
    var lv = where(data.level, 2), cur = Math.max(0, which(data.action)), run = !still() && opt.auto !== false && data.play !== false && !(opt.film && opt.auto !== true), dir = 1, saved = false, timer = 0, flash = 0;
    var val = lv, mark = cur, act = [0, 0, 0, 0, 0], born = 0, t = 0, last = 0, frame = 0, seen = true, asleep = !!data.asleep;
    function name(k) { return String(data.actions[k].name); }
    function sentence(k, i) { return sign(data.levels[i].value) + ' · ' + data.actions[k].say[i]; }
    function fit(e, size, room) { e.style.fontSize = ''; var g = document.createRange(); g.selectNodeContents(e); var w = g.getBoundingClientRect().width; if (w > room && room > 0) e.style.fontSize = Math.floor(size * room / w * 10) / 10 + 'px'; }
    function put(e, s) { if (e.textContent === s) return false; e.textContent = s; return true; }
    function words() {
      if (bye) return; var S = data.say || {}, room = Math.min(root.clientWidth, 640) - 14, n = 0;
      root.lang = data.lang || ''; root.setAttribute('aria-label', data.kicker || data.title || ''); put(title, data.title || ''); put(kicker, data.kicker || ''); put(ask, (data.ask || '').replace('{name}', name(cur))); fit(title, 24.5, room); fit(ask, 21, room);
      var fresh = put(line, sentence(cur, lv)); fit(line, 24, room); if (fresh && !still() && line.animate) line.animate([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' });
      nums.forEach(function (b, i) { put(b.firstChild, sign(data.levels[i].value)); b.dataset.value = data.levels[i].value; b.setAttribute('aria-pressed', String(i === lv)); b.setAttribute('aria-label', sentence(cur, i)); });
      seals.forEach(function (b, k) { var v = rated(k), e = b.lastChild; if (has(v)) n++; b.dataset.id = data.actions[k].id; b.setAttribute('aria-pressed', String(k === cur)); put(b.firstChild, has(v) ? sign(v) : ''); put(b.children[1], data.actions[k].n || ''); if (put(e, name(k)) || !e.style.fontSize) fit(e, 16, 72); });
      put(goText, run ? S.stop : S.next); icon.setAttribute('d', run ? 'M5.7 5h2v7h-2zM9.3 5h2v7h-2z' : 'M6.4 4.8l5.4 3.7-5.4 3.7z'); put(how, S.how || ''); how.hidden = !run || !S.how; put(long, data.levels[lv].long || ''); long.hidden = run || saved || !data.levels[lv].long;
      put(saveText, has(rated(cur)) ? S.change : S.save); put(count, (S.count || '').replace('{n}', n).replace('{total}', 5)); count.hidden = !S.count;
      var all = data.notes || []; if (notes.textContent !== all.join('')) { notes.textContent = ''; all.forEach(function (s) { el('p', '', notes, s); }); }
      if (still()) picture();
    }
    function tones() { var T = data.tones; ['ember', 'gold', 'soft', 'line'].forEach(function (n, i) { if (!T) return root.style.removeProperty('--atm-' + n); root.style.setProperty('--atm-' + n, 'rgb(' + Dust.tint([.35, 1.45, 1.6, .75][i], T).map(function (c) { return Math.round(c * 255 * (i === 2 ? .82 : 1)); }) + ')'); }); if (X) X.tones(T || null); }
    function changed(by) { tell('change', { id: data.actions[cur].id, level: data.levels[lv].value, by: by }); }
    function level(i, by) { lv = i; saved = false; words(); changed(by); }
    function action(k, by) { cur = k; var v = rated(k); saved = has(v); if (saved) lv = where(v, lv); words(); changed(by); }
    function halt() { if (!run) return false; run = false; clearInterval(timer); if (X && !flat) lv = Math.max(0, Math.min(4, Math.round(val))); words(); return true; }
    function play() { if (run || still()) return; run = true; saved = false; clock(); words(); }
    function clock() { clearInterval(timer); if (run) timer = setInterval(stroll, STEP); }
    function resting() { return bye || asleep || !seen || document.hidden; }
    function stroll() {   // the star goes from one end to the other; at the end the next action comes, if the data wants it
      if (!run || resting()) return; if (lv + dir > 4 || lv + dir < 0) { dir = -dir; if (data.next !== false) { cur = (cur + 1) % 5; saved = false; words(); changed('walk'); return; } } lv += dir; words(); changed('walk');
    }
    function rate() { halt(); var a = data.actions[cur], v = data.levels[lv].value; data.rated = data.rated || {}; data.rated[a.id] = v; saved = true; flash = 1; words(); tell('pick', { id: a.id, label: a.name, value: v }); }
    hear(go, 'click', function () { if (!halt()) level((lv + 1) % 5, 'tap'); }); hear(stage, 'click', function () { if (!opt.film && !halt()) level((lv + 1) % 5, 'tap'); }); hear(save, 'click', rate);
    hear(root, 'keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !opt.film) { e.preventDefault(); halt(); level(Math.max(0, Math.min(4, lv + d)), 'tap'); } });

    /* ── the picture ── */
    function place(e, q) { e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; }
    function lay(num, seal) { var h = Math.min(W, 1200) / 2; for (var i = 0; i < 5; i++) { place(nums[i], num(i)); var q = seal(i); q.x = Math.max(W / 2 - h + (i ? 38 : 28), Math.min(W / 2 + h - 37, q.x)); place(seals[i], q); } }
    function had() { return [0, 1, 2, 3, 4].map(function (k) { return has(rated(k)); }); }
    function show(dt, calm) { if (!X || X.lost()) return; X.draw({ t: t, dt: dt, born: born, val: val, act: act, mark: mark, flash: flash, had: had(), still: calm }); lay(X.num, X.seal); }
    function goal() { return act.map(function (x, i) { return i === kind(cur) ? 1 : 0; }); }
    function picture() {   // nothing moves: the picture of this choice, at once
      if (bye) return; if (X && !flat) { val = lv; mark = cur; act = goal(); flash = 0; born = 9; t = 3; show(0, true); return; }
      if (!flat) return; if (!img) { img = el('img', 'atm-still', null); img.alt = ''; img.decoding = 'async'; world.insertBefore(img, stage); } var u = Dust.files['attentiometer/still/' + SC[kind(cur)] + '-' + lv + '.webp'] || HERE + 'still/' + SC[kind(cur)] + '-' + lv + '.webp'; if (img.getAttribute('src') !== u) img.src = u;
      lay(function (i) { var q = mountAttentiometer.world.num(i); q.x += W / 2; return q; }, function (i) { var q = mountAttentiometer.world.seal(i); q.x += W / 2; return q; });
    }
    function tick(now) {
      frame = 0; if (bye || still()) return; if (resting()) { last = 0; return; }
      var raw = last ? Math.min(.25, (now - last) / 1000) : .016, k = function (s) { return 1 - Math.exp(-raw * s); }, g = goal(), i; last = now; t += raw; born += raw;
      val += (lv - val) * k(3.4); mark += (cur - mark) * k(4.5); for (i = 0; i < 5; i++) act[i] += (g[i] - act[i]) * k(2.3); flash *= Math.exp(-raw * 1.8);
      show(raw, false); frame = requestAnimationFrame(tick);
    }
    function wake() { if (still()) { picture(); return; } if (!frame && !resting() && X) { last = 0; frame = requestAnimationFrame(tick); } }
    function without() { if (flat) return; flat = true; run = false; clearInterval(timer); cv.style.display = bloom.style.display = 'none'; words(); }
    hear(cv, 'webglcontextlost', function () { if (!bye) without(); });
    hear(document, 'visibilitychange', wake); hear(motion, 'change', function () { if (still()) { run = false; clearInterval(timer); } words(); wake(); });
    var sight = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '80px' }); sight.observe(root);
    var sizes = new ResizeObserver(function () { if (bye || root.clientWidth === W) return; W = root.clientWidth; if (X) X.size(); words(); wake(); }); sizes.observe(root); W = root.clientWidth;
    tones(); words(); clock();

    mountAttentiometer.world.load(Dust, HERE).then(function (S) { if (bye) return; X = mountAttentiometer.world.make(Dust, cv, bloom, S, data.tones || null); if (!X) return without(); if (still()) picture(); else { show(0, false); wake(); } }).catch(function (e) { console.warn('attentiometer: ' + e.message); if (!bye) without(); }).then(whenReady);

    return {
      set: function (d) {
        d = JSON.parse(JSON.stringify(d || {})); var a = d.action, l = d.level, p = d.play, moved = false; if ('asleep' in d) { asleep = !!d.asleep; } ['action', 'level', 'play', 'asleep'].forEach(function (k) { delete d[k]; }); Object.assign(data, d); if ('tones' in d) tones();
        if (a != null || l != null) halt(); if (a != null && which(a) >= 0) { cur = which(a); saved = has(rated(cur)); if (saved && l == null) lv = where(rated(cur), lv); moved = true; } if (l != null) { lv = where(l, lv); saved = false; moved = true; }
        if (p === false) halt(); if (p === true) play(); words(); if (moved) changed('set'); wake();
      },
      pick: function (id, v) { var k = which(id); if (k < 0) throw new Error('attentiometer: no action ' + id); halt(); cur = k; if (v != null) lv = where(v, lv); rate(); },   // the same as a tap on the action, a level and the save button
      state: function () { return { action: data.actions[cur].id, level: data.levels[lv].value, rated: Object.assign({}, data.rated), playing: run, flat: flat, live: !!X && !flat, val: val, grains: X ? X.facts.grains : 0, sun: X ? X.facts.sun : null }; },
      still: function (k, i, type, q) { cur = k; lv = i; val = i; mark = k; act = goal(); flash = 0; born = 9; t = 3; show(0, true);
        var o = document.createElement('canvas'), x = o.getContext('2d'); o.width = cv.width; o.height = Math.round(cv.height * 560 / 724); x.fillStyle = '#000'; x.fillRect(0, 0, o.width, o.height); x.drawImage(cv, 0, 0); x.filter = 'blur(' + 8 * cv.width / W + 'px) brightness(1.45)'; x.globalAlpha = .58; x.globalCompositeOperation = 'lighter'; x.drawImage(bloom, 0, 0, cv.width, cv.height); return o.toDataURL(type, q); },   // how the pictures in still/ are made
      destroy: function () { if (bye) return; bye = true; clearInterval(timer); cancelAnimationFrame(frame); off.abort(); sight.disconnect(); sizes.disconnect(); if (X) X.free(); X = null; root.remove(); }
    };
  }
})();
