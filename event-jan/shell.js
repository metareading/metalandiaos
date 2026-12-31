/* Event page · the shell (MET-3498 · 26.12.2026). One shell, one data file per event: <main id="event" data-event="/event-jan/<event>.json">.
   The four controls are the packages of the home, unedited in /home/ctl/. They know only their data; here is what a tap means on an event page: the choice is said back in the next screens and at the form.
   Nothing the visitor picks is stored or sent by the shell. The id of the chosen sphere stands on #event as data-sphere; /nzh-ep6/ hands it to its own thank-you page behind # in the address (never sent to a server). The form, its script and its message window belong to the page file: the shell only moves the block #ev-form into the last screen and never touches a field.
   Without this file, or when the data does not come, the static opening and the form of the page file stay.
   Pages of builder/ (MET-3538) use this same shell. For them only: the data stands in the page (#event-data) · data-base = where home/ctl/ lies · "order" = the order of the parts · "facts" and "voices" = two more parts · "dates" = more than one date, the first that is not over counts, [] = no date · "home" = the name in the bar is a link · data-until = a text that leaves at its time · opening.ways = buttons under the first sentence · keep = the part of a line that stays when the answer of a control comes · #event.ev and the event ev:ready = what builder/form.js needs. A data file without them gives the page it gave before. */
(function () {
  'use strict';
  var root = document.getElementById('event'), form = document.getElementById('ev-form'); if (!root || !form) return;
  var page = root.closest('.ev') || document.body, CTL = (root.dataset.base || '/') + 'home/ctl/', V = {}, FN = { mettamer: 'mountMettamer', wheel: 'mountWheel', heart: 'mountHeart', attentiometer: 'mountAttentiometer' };
  (root.dataset.controls || '').split(' ').forEach(function (x) { V[x.split('/')[0]] = x; });   // the versions: builder/use.json, written into the page by build.py
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reduced=1/.test(location.search), E, T, picks = {}, live = {}, says = {}, trails = [], recap, open;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function script(url) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }

  /* every date and hour on the page comes from start and minutes of the data file; when the event is over a text with a date goes away (the opening then shows opening.passed) */
  function current() { var now = Date.now(); return E.dates.filter(function (q) { return now < +new Date(q.start) + q.minutes * 6e4; })[0] || E.dates[E.dates.length - 1]; }
  function sweep() { page.querySelectorAll('[data-until]').forEach(function (e) { if (Date.now() >= +new Date(e.dataset.until)) e.remove(); }); }
  function times(start, minutes) {
    var d = new Date(start), z = 'Europe/Sofia', part = function (x, o) { return new Intl.DateTimeFormat('bg-BG', Object.assign({ timeZone: z }, o)).format(x); };
    var hour = function (x) { return new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit' }).format(x); };
    if (isNaN(d) || +new Date() >= +d + minutes * 6e4) return { on: false, from: '', to: '', day: '', weekday: '' };
    var w = part(d, { weekday: 'long' });
    return { on: true, day: part(d, { day: 'numeric', month: 'long' }), weekday: w.charAt(0).toUpperCase() + w.slice(1), from: hour(d), to: hour(new Date(+d + minutes * 6e4)) };
  }
  /* the date marks ({days} and {short} only with "dates"), in every text of the data file, also inside the data of a control; other marks ({label}, {name}, {n} …) stay for whoever owns them */
  function dates(v) {
    if (typeof v === 'string') return !T.on && /\{(day|weekday|from|to|days|short)\}/.test(v) ? '' : v.replace(/\{(day|weekday|from|to|days|short)\}/g, function (m, k) { return T[k]; });
    if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { v[k] = dates(v[k]); });
    return v;
  }
  /* {label} {form} {level} of a choice; a sentence that asks for a part which is not chosen yet waits */
  function fill(t, p) { var whole = true; t = (t || '').replace(/\{(\w+)\}/g, function (m, k) { if (!p[k]) whole = false; return p[k]; }); return whole ? t : ''; }

  /* ── what was chosen ── */
  /* a step of the heart is read, not chosen: it stays out of „Вашият избор“. "choice": true or false in a screen says otherwise */
  function counts(s) { return s.choice === undefined ? s.control !== 'heart' : s.choice; }
  function labels(upto) { return E.screens.slice(0, upto).map(function (s) { return counts(s) && picks[s.control] && picks[s.control].text; }).filter(Boolean); }
  function chosen(e, all) { e.textContent = ''; if (!all.length) return; e.append(E.form.picked + ' '); var b = el('b'); b.textContent = all.join(' · '); e.append(b); }
  function tell() {
    trails.forEach(function (t, k) { chosen(t, labels(k)); });
    E.screens.forEach(function (s) { var p = picks[s.control], t = p ? fill(p.top && s.afterTop !== undefined ? s.afterTop : s.after, p) : s.before || ''; if (says[s.control].textContent !== t) says[s.control].textContent = t; });
    var all = labels(E.screens.length); chosen(recap, all); if (!all.length) recap.textContent = E.form.unpicked || '';
  }
  function pick(s, p) { picks[s.control] = p; tell(); E.screens.forEach(function (o) { if (o.steps && o.steps.from === s.control) echo(o); }); }
  function echo(o) { var p = picks[o.steps.from], c = live[o.control]; if (!p) return; o.data.steps.forEach(function (q) { if (q.id === o.steps.step) q.line = fill(o.steps.line, p); }); if (c) c.set({ steps: o.data.steps }); }

  /* ── the size: after „Нататък“ a screen stands at the top of the window, and its control with its last button ends inside it ── */
  var win = { w: innerWidth, h: innerHeight };   // the address bar of a phone comes and goes: that is not a new window
  function top(host) { return host.getBoundingClientRect().top - host.parentNode.getBoundingClientRect().top; }
  function two() { return win.w >= 1000 && !!E.order; }   // pages of builder/ on a wide screen: the words stand left, the control takes the whole height at the right
  function room(host) { var a = host.dataset.c === 'attentiometer'; return two() ? win.h - top(host) - 60 : win.h - top(host) - (a ? (win.h >= 760 ? 84 : E.order ? 46 : 6) : 52); }   // „Нататък“ under the control; at the attentiometer words come under its last button after a tap: a high window keeps 84 px for them and for „Нататък“; a low one 46 for „Нататък“ alone (an event page without "order": 6). On a wide screen „Нататък“ stands under the control: 60
  function stage(host) { return Math.max(430, Math.min(two() ? 760 : win.w >= 1000 ? 620 : 470, room(host) - 92)); }   // the wheel: 50 px for its first line and 42 for the row that comes after a tap; its package does not go under 430, below that the whole piece gets smaller
  function own(host) { return Math.min(host.clientWidth / 390, Math.max(1.36, (.93 * innerHeight - 212) / 360)); }   // the Mettamer: 360 to 390 parts high and 132 px of air
  function scale(host) { return Math.max(.5, Math.min(1, (room(host) - 132) / (win.w >= 450 ? 360 : 390) / own(host))); }
  /* the height a control will have. It is kept before the control comes AND after, so nothing on the page moves when it comes */
  function tall(host) {
    var c = host.dataset.c, S; if (c === 'wheel') return Math.min(room(host), stage(host) + 92);
    if (c === 'mettamer') { S = own(host) * scale(host); return 132 + S * (360 + (win.w < 450 ? Math.min(30, Math.max(0, (innerHeight - 700) * .45 / S)) : 0)); }
    return Math.min(room(host), (c === 'heart' ? (win.w < 600 ? 555 : 586) : 657) * most()) + (c === 'attentiometer' && !(E.order && (two() || win.h < 760)) ? 40 : 0);
  }
  function most() { return two() ? 1.25 : 1; }
  function keep(host) {
    if (host.classList.contains('lost')) return; var rows = host.dataset.c === 'wheel' && host.querySelector('.whl-rows'), low = rows && rows.offsetHeight > 0 ? rows.getBoundingClientRect().bottom - host.getBoundingClientRect().top + 6 : 0;   // the names under the wheel take a second line after a few masks: „Нататък“ goes under them. Rows that are not drawn yet have no place: measured, they gave the distance already scrolled and a black hole under the wheel
    host.style.minHeight = Math.round(Math.max(tall(host), low)) / (+host.style.zoom || 1) + 'px';   // zoom counts for this height too
  }
  function shrink(host, name) {   // heart and attentiometer have one natural size, the wheel a smallest one: the browser makes the whole piece smaller, taps included
    if (name === 'heart' && E.order && win.w < 1000) return slim(host); var last = name === 'attentiometer' && host.querySelector('.atm-save'), end = last || host.firstElementChild, k = 1, i; if (!end) return; host.style.zoom = ''; host.style.setProperty('--z', 1);
    if (name === 'wheel') { k = Math.max(.6, Math.min(1, room(host) / (stage(host) + 92))); if (k < 1) host.style.zoom = k; return keep(host); }
    for (i = 0; i < 3; i++) { var tall = end.getBoundingClientRect().bottom - host.getBoundingClientRect().top, want = Math.max(.6, Math.min(most(), k * room(host) / tall)); if (Math.abs(want - k) < .005) break; k = want; host.style.zoom = k; host.style.setProperty('--z', k); }   // --z: page.css keeps small words readable in a smaller piece
    keep(host); if (last && E.order) spread(host);
  }
  /* pages of builder/ on a phone: two long words beside each other under the arch step apart, so none lies over the other */
  function spread(host) {
    var es = [].slice.call(host.querySelectorAll('.atm-s em')), z = +host.style.zoom || 1, d = [], r; es.forEach(function (e) { e.style.translate = ''; }); if (win.w >= 1000) return;
    r = es.map(function (e) { var g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
    r.forEach(function (b, i) { var a = r[i - 1]; d[i] = a && a.top < b.bottom && b.top < a.bottom ? Math.max(0, a.right + d[i - 1] + 3 - b.left) : 0; });
    var m = Math.max.apply(null, d) / 2; if (m) es.forEach(function (e, i) { e.style.translate = (d[i] - m) / z + 'px'; });
  }
  /* pages of builder/ on a phone: the heart gets narrower, not smaller, so its seals keep 48 px and more for a finger; 428 px high at a width of 390, and the words under it */
  function slim(host) {
    host.style.zoom = host.style.width = ''; host.style.width = Math.round(Math.max(270, Math.min(host.clientWidth, 390 * (room(host) - (win.h < 760 ? 128 : 150)) / 428))) + 'px';
    var end = host.firstElementChild, k = Math.max(.85, Math.min(1, room(host) / (end ? end.getBoundingClientRect().height : 1))); if (k < .995) host.style.zoom = k; keep(host);
  }
  var fits = [], hosts = [], later = 0;
  /* a smaller piece has more parts in its width and lays itself out anew a moment later: measured again then */
  function settle() { [80, 400].forEach(function (ms) { setTimeout(function () { fits.forEach(function (f) { f(); }); }, ms); }); }
  function refit() { fits.forEach(function (f) { f(); }); hosts.forEach(keep); settle(); }
  addEventListener('resize', function () {
    if (innerWidth === win.w && Math.abs(innerHeight - win.h) < 140) return; win = { w: innerWidth, h: innerHeight };
    clearTimeout(later); later = setTimeout(function () { refit(); window.dispatchEvent(new Event('resize')); }, 120);
  });

  /* pages of builder/: on a wide screen the words of a step stand beside the heart, under the title (page.css shows one of the two) */
  function beside(host) {
    var book = host.querySelector('.hrt-book'), step = el('div', 'ev-step'); if (!book) return;
    function copy() { step.innerHTML = '<b></b><span></span>'; step.firstChild.textContent = book.querySelector('h3').textContent; step.lastChild.textContent = book.querySelector('p').textContent; }
    step.setAttribute('aria-live', 'polite'); says.heart.parentNode.after(step); copy(); new MutationObserver(copy).observe(book, { childList: true, characterData: true, subtree: true });
  }
  /* ── one control: its data, its place, what its tap means ── */
  function mount(s, host) {
    if (host.on) return; host.on = true; var name = s.control, data = JSON.parse(JSON.stringify(s.data)), opt = { still: still }, won = [];
    data.lang = E.lang; if (E.tones && name !== 'mettamer') data.tones = E.tones;   // the Mettamer is always gold
    if (name === 'wheel') opt.height = function () { return stage(host); };
    if (name === 'mettamer') opt.scale = function () { return scale(host); };
    script(CTL + V[name] + '/control.js').then(function () {
      var c = live[name] = window[FN[name]](host, data, opt);
      if (name === 'wheel') host.addEventListener('control:pick', function () { setTimeout(function () { keep(host); }, 60); });
      host.addEventListener('control:pick', function (e) {
        var d = e.detail; if (d.control && d.control !== name) return;
        if (name === 'attentiometer') { own[d.id] = d.value; return feel(d.id); }
        if (name === 'mettamer' && won.indexOf(d.id) < 0) c.set({ won: won = won.concat(d.id) });
        take(d.id);
      });
      function take(id) {
        var list = name === 'mettamer' ? [].concat.apply([], data.spheres.map(function (q) { return q.places; })) : name === 'wheel' ? data.items : data.steps, item = list.filter(function (p) { return String(p.id) === String(id); })[0];
        if (item && name === 'mettamer') root.dataset.sphere = item.id;   // for the page file: the thank-you page may carry the sphere on
        if (item) pick(s, { text: item.label, label: item.label, form: item.form || item.label });
      }
      /* the Mettamer tells its choice only when its needle has come to rest, and not at all when the guest goes on before that. So the shell takes the tap itself: right after a tap the package marks the coin with „at“ (a drag is no tap) */
      if (name === 'mettamer') host.addEventListener('control:change', function () { if (!touch) return; var m = host.querySelector('.mtm-coin.at'); if (m) take(m.dataset.id); });
      /* the attentiometer walks by itself: a level counts only after a tap on a level, an arrow key or the button that saves; a tap on a situation chooses the situation alone */
      var own = {}, touch = '';
      function mark(e) { var t = e.target; touch = e.type === 'keydown' ? (/^Arrow(Left|Right)$/.test(e.key) ? 'level' : '') : t.closest('.atm-n') ? 'level' : t.closest('.atm-s') ? 'one' : 'other'; setTimeout(function () { touch = ''; }, 0); }
      host.addEventListener('click', mark, true); host.addEventListener('keydown', mark, true);
      if (name === 'attentiometer') host.addEventListener('control:change', function (e) { if (touch === 'level') own[e.detail.id] = e.detail.level; if (touch === 'level' || touch === 'one') feel(e.detail.id); });
      function feel(id) {
        var a = data.actions.filter(function (p) { return p.id === id; })[0], k = data.levels.findIndex(function (l) { return l.value === own[id]; }); if (!a) return;
        pick(s, k < 0 ? { text: a.name, label: a.name } : { text: a.name + ': ' + a.say[k].toLowerCase(), label: a.name, level: a.say[k], top: k === data.levels.length - 1 });
      }
      return c.ready;
    }).then(function () { host.classList.add('up'); if (name === 'heart' && E.order) beside(host); if (name === 'mettamer') return keep(host); var f = function () { shrink(host, name); }; fits.push(f); f(); settle(); }).catch(function (e) { console.warn('event: ' + e.message); host.style.minHeight = ''; host.classList.add('up', 'lost'); });
  }

  /* ── the way to a screen: a link of the page goes to where its screen stands NOW, in every frame, not to where it stood at the tap ──
     Then the screen keeps its place in the window while something above it still changes its height. A guest who scrolls by hand is never pulled back: the kept place is always the one she left it at */
  var held = null, off = 0, fly = 0, at = 0;
  function gap() { return held.getBoundingClientRect().top; }
  function put(d) { if (Math.abs(d) >= .5) scrollTo({ top: scrollY + d, behavior: 'instant' }); at = scrollY; }
  function rest() { if (!held) return; off = gap(); at = scrollY; if (off > innerHeight || held.getBoundingClientRect().bottom < 0) held = null; }
  function go(to, now) {
    cancelAnimationFrame(fly); fly = 0; held = to; off = 0; var y0 = scrollY, t0 = 0; if (still || now) return put(gap());
    fly = requestAnimationFrame(function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 700), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; put((y0 - scrollY) * (1 - e) + gap() * e); fly = k < 1 ? requestAnimationFrame(step) : 0; });
  }
  function stop() { if (!fly) return; cancelAnimationFrame(fly); fly = 0; rest(); }
  function target(hash) { var e = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1))); return e && e.classList.contains('ev-scr') ? e : null; }
  function ways() {
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, stop, { passive: true, capture: true }); });
    addEventListener('scroll', function () { if (!fly && Math.abs(scrollY - at) > 1) rest(); }, { passive: true });
    new ResizeObserver(function () { if (held && !fly) put(gap() - off); }).observe(root);
    addEventListener('hashchange', function () { var to = target(location.hash); if (to) go(to); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'), to = a && (root.contains(a) || a.closest('.ev-bar')) && !form.contains(a) && target(a.getAttribute('href')); if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); to.tabIndex = -1; to.focus({ preventScroll: true }); go(to);
    });
  }

  /* golden dust over the opening; no 3D = the painting alone */
  function dust(box) {
    script(CTL + '_look/v2/dust.js').then(function () {
      var cv = el('canvas', 'ev-dust'); cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv); var D = window.DustV2(cv, { maxDpr: 2, nearZ: .5, tones: E.tones }); if (!D) return cv.remove();
      var n = 900, pos = new Float32Array(n * 3), light = new Float32Array(n), size = new Float32Array(n), tone = new Float32Array(n), i, seen = true, raf = 0, R = Math.random;
      for (i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 9; pos[i * 3 + 1] = (R() - .5) * 6; pos[i * 3 + 2] = (R() - .5) * 3; light[i] = .14 + 1.1 * Math.pow(R(), 2.6); size[i] = .008 + .012 * R() + (R() > .985 ? .02 : 0); tone[i] = 1 + 1.8 * R(); }
      var c = D.cloud({ n: n, pos: pos, tone: tone, light: light, size: size }); c.live = .09; D.camera({ eye: [0, 0, 7], at: [0, 0, 0], fov: 46 }); D.resize();
      function step(t) { raf = 0; if (D.lost) return; D.draw(t / 1000); if (seen && !still && !document.hidden) raf = requestAnimationFrame(step); }
      addEventListener('resize', function () { D.resize(); if (!raf) raf = requestAnimationFrame(step); }); document.addEventListener('visibilitychange', function () { if (!raf) raf = requestAnimationFrame(step); });
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(step); }).observe(box); raf = requestAnimationFrame(step);
    }).catch(function () {});
  }
  function picture(p) { var i = el('img', 'ev-pic'); i.src = p.src; i.alt = p.alt; i.decoding = 'async'; if (p.at) i.style.objectPosition = p.at; if (p.raise) i.style.setProperty('--raise', p.raise); return i; }

  /* pages of builder/: one line that the guest writes under a control. It stays on this screen and stands again at the form */
  function write(q) {
    var box = el('div', 'fcard ev-write', '<label class="ff-row"></label><p class="ev-frame" aria-live="polite"></p><p class="ff-small"></p>'), i = el('input'), back = el('p', 'ev-pick'); i.type = 'text'; i.maxLength = 90; i.autocomplete = 'off'; i.placeholder = q.hint || '';
    box.firstChild.append(el('b', '', q.label), i); box.lastChild.textContent = q.small;
    i.addEventListener('input', function () { var v = i.value.trim(); function put(t) { return v ? t.split('{text}').join(v) : ''; } box.children[1].textContent = put(q.line); back.textContent = put(q.echo); if (!back.parentNode) recap.after(back); });
    return box;
  }
  function build() {
    var x;
    if (E.dates && E.dates.length) { x = current(); E.start = x.start; E.minutes = x.minutes; } T = E.dates && !x ? { on: true } : times(E.start, E.minutes);   /* "dates": [] = a page without a date: it is never over */ if (x) { T.days = x.days; T.short = x.short; } E = dates(E); open = T.on && E.open !== false; var o = E.opening, g = E.guide, f = E.form, near = [], bar = el('header', 'ev-bar'), first = el('section', 'ev-scr ev-open'), made = {}, order = E.order || E.screens.map(function (s) { return s.control; }).concat('guide', 'form');
    /* the form has its own date, hours and name (its script is the page's): both must be the same evening. check.py stops it before a push; here it is said aloud, and on this machine it stands on the page */
    try {
      var bad = []; if (MRPG_EVENT.startIso && +new Date(MRPG_EVENT.startIso) !== +new Date(E.start)) bad.push('start'); if (MRPG_EVENT.endAt && +MRPG_EVENT.endAt !== +new Date(E.start) + E.minutes * 6e4) bad.push('minutes'); if (MRPG_EVENT.eventName && MRPG_EVENT.eventName.indexOf(E.name) < 0) bad.push('name');
      if (bad.length) { console.error('event: the form and the data file differ: ' + bad.join(', ')); if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) document.body.append(el('p', 'ev-bad', 'The form and the data file differ: ' + bad.join(', '))); }
    } catch (e) { /* a form without MRPG_EVENT */ }
    if (E.tones) page.style.setProperty('--main', E.tones[1]);
    var lead = o.door && (!o.until || Date.now() < +new Date(o.until)), cta = open ? '<a class="ev-go" href="#form">' + f.button + '</a>' : T.on && f.closed && !lead ? '<p class="ev-when">' + f.closed + '</p>' : ''; if (T.on && !open) cta += '<a class="ev-go" href="#' + E.screens[0].control + '">' + E.next + ' ↓</a>';   // sign-up shut: the opening still shows the way on; while a door to another page leads, it does not begin with „shut“
    if (!T.on) page.classList.add('ev-off');
    if (lead) { first.classList.add('ev-with-door'); ways.door = o.bar; cta = o.door + cta.replace('class="ev-go"', 'class="ev-go ev-second"'); }
    bar.innerHTML = (E.home ? '<a class="ev-name" href="' + E.home + '">' : '<div class="ev-name">') + E.name + '<small>' + (E.bar || '') + '</small>' + (E.home ? '</a>' : '</div>') + (ways.door ? '<a class="ev-go"' + (o.until ? ' data-until="' + o.until + '"' : ' data-lead') + ' href="' + o.bar.href + '">' + o.bar.text + '</a>' : '') + (open ? '<a class="ev-go" href="#form">' + f.short + '</a>' : '');
    x = el('div', 'ev-txt', '<h1 class="ev-h">' + o.title + '</h1><p class="ev-when">' + ((T.on || !E.dates) && o.when || o.passed || '') + '</p><p class="ev-p">' + o.line + '</p>' + (o.ways || '') + cta + '<p class="ev-for">' + o.who + '</p>' + (o.picture.credit ? '<p class="ev-cred">' + o.picture.credit + '</p>' : ''));
    first.append(picture(o.picture), x); var out = [first];
    E.screens.forEach(function (s, k) {
      var sec = el('section', 'ev-scr ev-play'), t = el('div', 'ev-txt'), tr = el('p', 'ev-trail'), line = el('div', 'ev-line'), host = el('div', 'ev-ctl'), say = el('p', 'ev-say'), next = el('a', 'ev-down', E.next + ' ↓');
      sec.id = s.control; host.dataset.c = s.control; tr.setAttribute('aria-hidden', 'true'); say.setAttribute('aria-live', 'polite'); next.href = '#' + order[order.indexOf(s.control) + 1];
      line.append(say, el('p', 'ev-p', s.line)); if (k) t.append(tr); t.append(el('h2', 'ev-h', s.title)); if (s.keep) t.append(el('p', 'ev-p ev-keep', s.keep)); t.append(line); sec.append(t, host, next); if (s.write) next.before(write(s.write)); hosts.push(host); trails.push(tr); says[s.control] = say; made[s.control] = sec; near.push([host, s]);
    });
    (E.facts || []).concat(E.voices || []).forEach(function (q) { x = el('section', 'ev-scr ev-more'); x.id = q.id; x.append(el('div', 'ev-txt', '<h2 class="ev-h">' + q.title + '</h2>' + (q.line ? '<p class="ev-p">' + q.line + '</p>' : '') + q.body)); made[q.id] = x; });
    x = el('section', 'ev-scr ev-guide'); x.id = 'guide';
    if (g) x.append(picture(g.picture), el('div', 'ev-txt', '<h2 class="ev-h">' + g.title + '</h2><p class="ev-p">' + g.line + '</p><p class="ev-when">' + g.takeTitle + '</p><ul class="ev-list">' + g.take.map(function (q) { return '<li>' + q + '</li>'; }).join('') + '</ul>')); made.guide = x;
    x = el('section', 'ev-scr ev-form'); x.id = 'form'; recap = el('p', 'ev-pick'); var t = el('div', 'ev-txt', '<h2 class="ev-h">' + f.title + '</h2><p class="ev-p">' + f.line + '</p>'), note = f.note; t.append(recap); if (note) t.append(el('p', 'ev-for', note)); x.append(t, form); made.form = x; order.forEach(function (k) { if (made[k]) out.push(made[k]); });
    out.push(el('footer', 'ev-foot', E.foot));
    root.replaceChildren.apply(root, out); if (root.dataset.bar !== 'no') page.prepend(bar); root.classList.add('ready'); if (E.order) root.classList.add('ev-two'); sweep(); setInterval(sweep, 3e4); document.addEventListener('visibilitychange', sweep); ways(); tell(); hosts.forEach(keep); dust(first); if (document.fonts) document.fonts.ready.then(refit);
    if (location.hash) { var to = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (to) go(to, true); }
    root.ev = { follow: E.follow || [], set: function (slot, text) { var id = slot.split('.')[1]; if (id === 'after') { var w = E.screens.filter(function (o) { return o.control === slot.split('.')[0]; })[0]; if (w.was === undefined) w.was = w.after; w.after = text === null ? w.was : text; return tell(); } E.screens.forEach(function (o) { if (o.control !== 'heart') return; o.data.steps.forEach(function (q) { if (q.id !== id) return; if (q.first === undefined) q.first = q.line; q.line = text === null ? q.first : text; }); if (live.heart) live.heart.set({ steps: o.data.steps }); }); }, picks: function () { return E.screens.filter(function (s) { return counts(s) && picks[s.control]; }).map(function (s) { return [s.control, picks[s.control].text]; }); } };
    root.dispatchEvent(new Event('ev:ready', { bubbles: true }));
    new IntersectionObserver(function (e) { bar.classList.toggle('at-form', e[0].isIntersecting); }, { rootMargin: '0px 0px -60% 0px' }).observe(x);
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { see.unobserve(e.target); near.forEach(function (q) { if (q[0] === e.target) mount(q[1], q[0]); }); } }); }, { rootMargin: '90% 0px' }); near.forEach(function (q) { see.observe(q[0]); });
  }
  var here = document.getElementById('event-data'); if (here) { E = JSON.parse(here.textContent); return build(); }
  fetch(root.dataset.event).then(function (r) { if (!r.ok) throw new Error('no data ' + r.status); return r.json(); }).then(function (d) { E = d; build(); }).catch(function (e) { console.error('event: ' + e.message); });
})();
