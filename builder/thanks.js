/* The thank-you pages of builder/ (type „thanks“). Runs before event-jan/shell.js.
   The choices of the evening page arrive behind # (#sfera=5&maska=1&chuvstvo=a3.1), stay in this browser alone and are not asked again.
   With ?tk= the guest's own Zoom link comes from her row. No name, address or number is read into the page or kept. */
(function () {
  'use strict';
  var C = JSON.parse(document.getElementById('thanks-data').textContent), data = document.getElementById('event-data'), E = JSON.parse(data.textContent), card = document.querySelector('.ev-now');
  function has(n, v) { return !!(C.known[n] && Object.prototype.hasOwnProperty.call(C.known[n], v)); }
  var mine = {};
  try { var old = JSON.parse(localStorage.getItem(C.key)) || {}; Object.keys(old).forEach(function (n) { if (has(n, old[n])) mine[n] = old[n]; }); } catch (e) {}
  var taken = false;
  location.hash.slice(1).split('&').forEach(function (p) { var q = p.split('='); if (has(q[0], q[1])) { mine[q[0]] = q[1]; taken = true; } });
  function keep() { try { localStorage.setItem(C.key, JSON.stringify(mine)); } catch (e) {} }
  if (taken) { keep(); history.replaceState(null, '', location.pathname + location.search); }

  /* what she chose, said with the evening page's own sentences; a sentence without its choice is not there. The asked one is not carried → its control stays */
  var said = ['sfera', 'maska', 'chuvstvo'].filter(function (n) { return mine[n] !== undefined && C.said[n]; }).map(function (n) { var v = C.known[n][mine[n]]; return C.said[n].replace(/\{(label|form|level)\}/g, function (m, k) { return v[k] || ''; }); });
  var s = E.screens[0], asked = mine[C.ask] !== undefined && C.known[C.ask][mine[C.ask]];
  if (asked) s.keep = C.mine.replace(/\{(label|form|level)\}/g, function (m, k) { return asked[k] || ''; });   // the task names her own choice
  if (mine[C.ask] !== undefined) {
    E.screens = []; E.order[E.order.indexOf(s.control)] = 'small';
    E.facts.unshift({ id: 'small', title: s.title, line: '', body: said.map(function (t) { return '<p class="ev-mine">' + t + '</p>'; }).join('') + '<p class="ev-task">' + s.keep + '</p>' });
  } else if (said.length) s.keep = '<span class="ev-mine">' + said.join(' ') + '</span> ' + s.keep;
  data.textContent = JSON.stringify(E);

  /* an answer given here is not asked again either */
  if (E.screens.length) document.addEventListener('click', function () {
    setTimeout(function () {
      var root = document.getElementById('event'), p = root.ev && root.ev.picks()[0]; if (!p) return;
      Object.keys(C.known[C.ask]).forEach(function (id) { var v = C.known[C.ask][id]; if (p[1] === (v.level ? v.label + ': ' + v.level.toLowerCase() : v.label)) { mine[C.ask] = id; keep(); } });
    }, 300);
  });

  /* the hour in the guest's own calendar, made on this device; with her link when the row has it */
  function now() { var t = Date.now(); return C.dates.map(function (q, i) { return { from: +new Date(q.start), to: +new Date(q.start) + q.minutes * 6e4, place: C.place[i] }; }).filter(function (q) { return t < q.to; })[0]; }
  function calendar(join) {
    var g = card.querySelector('.ff-g'), i = card.querySelector('.ff-i'), D = now(); if (!D) return;
    function utc(t) { return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''); }
    function ics(t) { return String(t).replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n'); }
    function alarm(m) { return ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ics(C.calendar), 'TRIGGER:-PT' + m + 'M', 'END:VALARM']; }
    var text = C.note + '\n' + (join || C.page);
    g.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.calendar) + '&dates=' + utc(D.from) + '/' + utc(D.to) + '&details=' + encodeURIComponent(text) + (D.place ? '&location=' + encodeURIComponent(D.place) : '');
    i.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metalandia//Pages//BG', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:' + C.of + '-' + utc(D.from).slice(0, 8) + '@metareading.com', 'DTSTAMP:' + utc(Date.now()), 'DTSTART:' + utc(D.from), 'DTEND:' + utc(D.to), 'SUMMARY:' + ics(C.calendar)]
      .concat(D.place ? 'LOCATION:' + ics(D.place) : [], 'DESCRIPTION:' + ics(text), alarm(60), alarm(10), ['END:VEVENT', 'END:VCALENDAR']).join('\r\n'));
  }
  calendar('');

  var tk = new URLSearchParams(location.search).get('tk') || '';
  if (!/^[a-f0-9]{32}$/.test(tk)) return;
  fetch(C.row + '?tk=' + tk).then(function (r) { if (!r.ok) throw new Error('row ' + r.status); return r.json(); }).then(function (row) {
    /* as the older page did: the row learns once that the page was opened */
    if (!row.unlocked_1) fetch(C.choice, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tk: tk, karta: 1, opened: 1 }) }).catch(function () {});
    if (!/^https:\/\/([a-z0-9-]+\.)*zoom\.us\//i.test(row.join_url || '')) throw new Error('no link');
    card.querySelectorAll('.ff-join').forEach(function (a) { a.href = row.join_url; a.hidden = false; }); calendar(row.join_url);
  }).catch(function () { card.querySelector('.ev-nolink').hidden = false; });
})();
