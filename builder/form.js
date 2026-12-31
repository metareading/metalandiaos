/* The one form of the pages made by builder/ (MET-3538). What it asks, where it sends and what it sends stand in #form-data, written from builder/pages/<key>.json.
   It works without the shell. Nothing is sent before the visitor presses the button. In this browser alone it keeps which door and way were chosen (so a reload loses nothing) and, with "hand_on", the choices of the controls for the thank-you page; never a name, an address or a number. The sphere, the mask and the feeling go on to the thank-you page behind # (a browser never sends that part). */
(function () {
  'use strict';
  var C = JSON.parse(document.getElementById('form-data').textContent), box = document.getElementById('ev-form'), form = document.getElementById('ff'), page = box.closest('.ev') || document.body, zone = 'Europe/Sofia', busy = false;
  function now() { var t = Date.now(); return C.dates.map(function (q, i) { return { from: +new Date(q.start), to: +new Date(q.start) + q.minutes * 6e4, place: C.place[i], iso: q.start.slice(0, 10) }; }).filter(function (q) { return t < q.to; })[0]; }
  function over() { var no = C.dates.length > 0 && !now(); if (no) page.classList.add('ev-off'); return no; }   // a page without a date never shuts
  function sweep() { over(); box.querySelectorAll('[data-until]').forEach(function (e) { if (Date.now() >= +new Date(e.dataset.until)) e.remove(); }); }
  sweep(); setInterval(sweep, 3e4); document.addEventListener('visibilitychange', sweep);

  /* the hour in the guest's own calendar, made on this device */
  function calendar(join) {
    var g = box.querySelector('.ff-g'), i = box.querySelector('.ff-i'), D = now(); if (!g || !D) return;
    function utc(t) { return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''); }
    function ics(t) { return String(t).replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n'); }
    g.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.calendar) + '&dates=' + utc(D.from) + '/' + utc(D.to) + '&details=' + encodeURIComponent(C.page) + (D.place ? '&location=' + encodeURIComponent(D.place) : '');
    i.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metalandia//Pages//BG', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:' + i.download.replace('.ics', '') + '-' + utc(D.from) + '@metareading.com', 'DTSTAMP:' + utc(Date.now()), 'DTSTART:' + utc(D.from), 'DTEND:' + utc(D.to), 'SUMMARY:' + ics(C.calendar)]
      .concat(D.place ? 'LOCATION:' + ics(D.place) : [], 'DESCRIPTION:' + ics(join || C.page), ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ics(C.calendar), 'TRIGGER:-PT60M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR']).join('\r\n'));
  }
  calendar(); if (!form) return;

  var status = form.querySelector('.ff-status'), button = form.querySelector('button[type=submit]'), after = box.querySelector('.ff-after');
  function wrong(k, t) { var e = form.querySelector('[data-for="' + k + '"]'), f = form.elements[k]; if (e) e.textContent = t; if (f && f.setAttribute) t ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); }
  function say(t, bad) { status.textContent = t; status.classList.toggle('bad', !!bad); }
  form.addEventListener('input', function (e) { if (e.target.name) wrong(e.target.name, ''); say(''); });

  /* The buttons of the form are the one state. Doors and price cards only press them; cards, lists and texts ("follow") read them. A choice counts for the texts only after the visitor made it */
  var root = document.getElementById('event'), touched = {}, last = {}, asking = false, win = box.querySelector('.ff-win'), card = box.querySelector('.fcard'), spot = document.createComment('card');
  function radio(n, v) { return [].slice.call(form.querySelectorAll('input[type=radio]')).filter(function (r) { return r.name === n && (v === undefined ? r.checked : r.value === v); })[0]; }
  function chosen(n) { var r = touched[n] && radio(n); return r ? r.value : ''; }
  function fits(w) { return Object.keys(w).every(function (k) { return chosen(k) === w[k]; }); }
  function read(e, k) { return JSON.parse(e.getAttribute(k) || '{}'); }
  function follow() {
    page.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', chosen(b.dataset.pick) === b.dataset.value); });
    form.querySelectorAll('.ff-way').forEach(function (e) { var r = e.querySelector('input:checked'); e.querySelector('b').textContent = r ? r.dataset.text : ''; });
    page.querySelectorAll('.ev-holds').forEach(function (e) {
      var v = chosen(e.dataset.of), r = v && radio(e.dataset.of); e.hidden = !v; if (!v) return; e.querySelector('b').textContent = '„' + (r.dataset.text || r.parentNode.textContent) + '“';
      e.querySelectorAll('li').forEach(function (li) { li.hidden = read(li, 'data-in').indexOf(v) < 0 || !fits(read(li, 'data-when')); });
    });
    var want = {}; ((root.ev || {}).follow || []).forEach(function (r) { var on = fits(r.when); Object.keys(r.set).forEach(function (k) { if (on) want[k] = r.set[k]; else if (!(k in want)) want[k] = null; }); });
    Object.keys(want).forEach(function (k) {
      if ((k in last ? last[k] : null) === want[k]) return; last[k] = want[k]; var es = page.querySelectorAll('[data-t="' + k + '"]');
      if (!es.length) return root.ev.set(k, want[k]);
      es.forEach(function (e) { if (e.first === undefined) e.first = e.innerHTML; e.innerHTML = want[k] === null ? e.first : want[k]; });
    });
  }
  function keep() { if (!C.keep) return; var q = {}; Object.keys(touched).forEach(function (k) { q[k] = chosen(k); }); try { sessionStorage.setItem(C.keep, JSON.stringify({ at: location.search, q: q })); } catch (e) {} }
  function choose(n, v) { var r = radio(n, v); if (!r) return; r.checked = true; touched[n] = true; wrong(n, ''); var A = ((C.also || {})[n] || {})[v]; if (A) Object.keys(A).forEach(function (k) { radio(k, A[k]).checked = touched[k] = true; }); follow(); keep(); }
  form.addEventListener('change', function (e) { if (e.target.type === 'radio') choose(e.target.name, e.target.value); });
  page.addEventListener('click', function (e) { var b = e.target.closest('[data-pick]'); if (b) choose(b.dataset.pick, b.getAttribute('aria-pressed') === 'true' && radio(b.dataset.pick, '') ? '' : b.dataset.value); });
  /* where a visit begins: the same address = as it was left; another address (a new ad) = what it names */
  (function () {
    var old = {}, Q = new URLSearchParams(location.search), P = C.param || {}; try { old = C.keep && JSON.parse(sessionStorage.getItem(C.keep)) || {}; } catch (e) {}
    Object.keys(old.q || {}).forEach(function (n) { var r = radio(n, old.q[n]); if (r) { r.checked = true; touched[n] = true; } });
    if (old.at !== location.search) Object.keys(P).forEach(function (k) { var r = Q.get(k) && [].slice.call(form.querySelectorAll('input[type=radio]')).filter(function (x) { return x.name === P[k] && x.value.split(' · ').indexOf(Q.get(k)) > -1; })[0]; if (r) { r.checked = true; touched[P[k]] = true; } });
    follow(); root.addEventListener('ev:ready', follow);
  })();

  /* one window over the page: the card itself steps into it and back, so there is one form and one consent */
  function open() { if (!win || !win.showModal || win.open) return false; card.before(spot); win.append(card); win.showModal(); return true; }
  if (win) { win.querySelector('.ff-x').addEventListener('click', function () { win.close(); }); win.addEventListener('click', function (e) { if (e.target === win) win.close(); }); win.addEventListener('close', function () { spot.replaceWith(card); ask(false); if (form.hidden) after.scrollIntoView({ block: 'center' }); }); }
  /* „Задайте въпрос“: the same form, only the question is asked and must be there */
  function ask(on) {
    var b = form.querySelector('.ff-askgo'); if (!b || asking === on) return; asking = on; var h = form.querySelector('h3'), q = form.elements.question, l = form.querySelector('label[for=f-question]');
    [[h, b.dataset.title], [l, b.dataset.label]].forEach(function (x) { if (x[0].first === undefined) x[0].first = x[0].innerHTML; if (on) x[0].textContent = x[1]; else x[0].innerHTML = x[0].first; });
    if (q.must === undefined) q.must = q.required; q.required = on || q.must; form.classList.toggle('ff-asking', on); Object.keys(C.wrong).forEach(function (k) { wrong(k, ''); }); say('');
  }
  form.addEventListener('click', function (e) { if (!e.target.closest('.ff-askgo')) return; ask(true); open(); form.elements.question.focus(); });

  function values() { var v = {}; new FormData(form).forEach(function (x, k) { v[k] = k === 'email' ? String(x).trim() : String(x).replace(/[\\"<>\u0000-\u0009\u000b-\u001f]+/g, ' ').replace(/ +/g, ' ').trim(); }); return v; }
  function faults(v) {
    var need = function (k) { var f = form.elements[k]; return !f || f.required === undefined || f.required; };
    return Object.keys(C.wrong).filter(function (k) {
      if (k === 'consent') return form.elements.consent && !form.elements.consent.checked;
      if (!v[k]) return C.choices[k] ? !asking && v[k] === undefined : need(k);
      if (k === 'email') return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v[k]);
      if (k === 'phone') return v[k].replace(/\D/g, '').length < 10;
      return /name$/i.test(k) && v[k].length < 2;
    });
  }
  /* "send" of the data file, its marks filled in. A list = one line, its empty parts left out */
  function marks(v, D) {
    var d = D.iso.split('-'), M = { firstName: v.firstName, lastName: v.lastName, name: v.name || [v.firstName, v.lastName].filter(Boolean).join(' '), email: v.email, email_lower: (v.email || '').toLowerCase(), phone: (v.phone || '').replace(/[^\d+]/g, ''), phone_typed: v.phone, phone_intl: (v.phone || '').replace(/[^\d+]/g, '').replace(/^00/, '+').replace(/^0(\d{9})$/, '+359$1').replace(/^359(\d{9})$/, '+359$1'), question: v.question, company: v.company, choices: (document.querySelector('.ev-pick b') || {}).textContent,
      date: D.iso, date_short: d[2] ? d[2] + '.' + d[1] : '', date_long: d[2] ? d[2] + '.' + d[1] + '.' + d[0] : '', page: location.href.split('#')[0], now: new Date().toISOString() };
    Object.keys(C.choices).forEach(function (k) { M[k] = v[k] || ''; M[k + '.label'] = C.choices[k][v[k]] || ''; M[k + '.code'] = C.codes[k][v[k]] || ''; M[k + '.key'] = ((C.keys || {})[k] || {})[v[k]] || ''; });
    (C.ticks || []).forEach(function (k) { M[k] = !!v[k]; });
    (C.instead || []).forEach(function (r) {   // an option that is sent otherwise beside a second choice
      if (v[r.of] !== r.value || !Object.keys(r.when).every(function (k) { return v[k] === r.when[k]; })) return;
      ['label', 'code'].forEach(function (f) { if (f in r) M[r.of + '.' + f] = r[f]; });
    });
    return M;
  }
  function payload(v, D) {
    var M = marks(v, D), out = {}, none = Object.keys(C.choices).every(function (k) { return !v[k]; }), S = Object.assign({}, C.send, none && C.blank, asking && C.ask);
    function put(t) { var one = /^\{(\w+)\}$/.exec(t); if (one && typeof M[one[1]] === 'boolean') return M[one[1]]; return typeof t === 'string' ? t.replace(/\{([^}]+)\}/g, function (m, k) { return M[k] || ''; }).replace(/ +/g, ' ').trim() : t; }
    Object.keys(S).forEach(function (k) { out[k] = Array.isArray(S[k]) ? S[k].map(put).filter(Boolean).join(' · ') : put(S[k]); });
    if ('consent' in out) out.consent = !!(form.elements.consent && form.elements.consent.checked);   // the visitor's own tick, never a fixed yes
    if (v.company) out.company = v.company;
    return out;
  }
  function post(url, body, ms) { var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms); return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal }).finally(function () { clearTimeout(t); }); }

  /* behind # the thank-you page gets the sphere, the mask and the feeling as their ids in the data of this page */
  function carried() {
    var out = root.dataset.sphere ? ['sfera=' + root.dataset.sphere] : [], P = {}, E = document.getElementById('event-data');
    (root.ev ? root.ev.picks() : []).forEach(function (p) { P[p[0]] = p[1]; });
    ((E && JSON.parse(E.textContent).screens) || []).forEach(function (s) {
      if (s.control === 'wheel') s.data.items.forEach(function (m) { if (m.label === P.wheel) out.push('maska=' + m.id); });
      if (s.control === 'attentiometer') s.data.actions.forEach(function (a) { a.say.forEach(function (w, k) { if (P.attentiometer === a.name + ': ' + w.toLowerCase()) out.push('chuvstvo=' + a.id + '.' + k); }); });
    });
    return out.length ? '#' + out.join('&') : '';
  }

  /* after the sign-up: the card says it, the rest of the invitation goes away */
  function done(v, D, answer) {
    var join = answer && /^https:\/\/([a-z0-9-]+\.)*zoom\.us\//i.test(answer.join_url || '') ? answer.join_url : '', on = after.querySelector('.ff-on'), door = after.querySelector('.ff-join'), mine = document.querySelector('.ev-pick'), M = marks(v, D), way = on && on.getAttribute('href').replace(/\{([^}]+)\}/g, function (m, k) { return encodeURIComponent(M[k] || ''); }), ready = Promise.resolve();
    if (door && join) { door.href = join; door.hidden = false; }
    if (Object.keys(C.asked).length) after.querySelector('.ff-day').textContent = Object.keys(v).map(function (k) { return C.asked[v[k]]; }).filter(Boolean)[0] || '';
    var h = after.querySelector('h3'), H = C.hand_on || {}; if (/\{firstName\}/.test(h.textContent)) h.textContent = h.textContent.replace('{firstName}', v.firstName || '');
    try { if (H.flag) sessionStorage.setItem(H.flag, new Date().toISOString()); if (H.choices && root.ev) localStorage.setItem(H.choices, JSON.stringify({ rows: root.ev.picks().map(function (p) { return [(H.names || {})[p[0]] || '', p[1]]; }) })); } catch (e) {}
    after.querySelector('.ff-mine').textContent = mine ? mine.textContent : ''; calendar(door ? join : '');
    /* the personal way into the thank-you page: only with the link of the meeting, else the page opens in its public form */
    if (on && C.register && answer && answer.join_url) ready = post(C.register, { email: v.email, event: D.iso, join_url: answer.join_url }, 8000).then(function (r) { return r.json().then(function (j) { if (r.ok && j && j.ok && /^[a-f0-9]{32}$/.test(j.tk || '')) way += '?tk=' + j.tk + '&karta=1'; }); }).catch(function () {});
    return ready.then(function () {
      if (on) on.href = way + (C.hand_on ? (root.dataset.sphere ? '#sfera=' + root.dataset.sphere : '') : carried());   // a page that reads hand_on gets the address it had
      form.hidden = true; after.hidden = false; page.classList.add('signed'); if (win && win.open || C.window && open()) return after.focus(); after.focus({ preventScroll: true }); after.scrollIntoView({ block: after.offsetHeight > innerHeight - 140 ? 'start' : 'center' });
    });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; if (over()) return say(C.words.over, true);
    var v = values(), D = now() || { iso: '' }, bad = faults(v); Object.keys(C.wrong).forEach(function (k) { wrong(k, bad.indexOf(k) < 0 ? '' : C.wrong[k]); });
    if (bad.length) { var f = form.elements[bad[0]]; f = f.length && !f.tagName ? f[0] : f; say(C.words.check, true); f.focus({ preventScroll: true }); return f.scrollIntoView({ block: 'center' }); }
    busy = button.disabled = true; say(C.words.sending);
    post(C.target, payload(v, D), 20000).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return null; }); }).then(function (answer) {
      if (C.lead && typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: payload(v, D).webinar_type || C.lead });
      return done(v, D, answer).then(function () { form.reset(); say(''); });
    }).catch(function (e) { say(e.message === '429' ? C.words.busy : C.words.failed, true); }).then(function () { busy = button.disabled = false; });
  });
})();
