/* MET-3538 · the choices of the home stay on the evening page (pages with "brought" in builder/pages/<key>.json; the hook: Page.brought in build.py). It runs BEFORE event-jan/shell.js and changes no file of it.
   In: sessionStorage „maitapp.choices“ = {v: 1, sphere: {id}, trap: {id}, face: {id}, hero: {id}}, each part optional. Only ids are read and only those this page knows; every word comes from the page.
   sphere and trap: the Mettamer and the wheel get the same pick() as a tap, unless the visitor has already touched that control. face: only named in the line. hero "woman": the opening of "brought".woman.
   Nothing is stored, sent or put into the address. Unknown id, empty or broken storage: nothing is changed. */
(function () {
  'use strict';
  try {
    var root = document.getElementById('event'), node = document.getElementById('event-data'), words = document.getElementById('brought-data'); if (!root || !node || !words) return;
    var C = JSON.parse(words.textContent), q = JSON.parse(sessionStorage.getItem('maitapp.choices')); if (!q || q.v !== 1) return;
    var E = JSON.parse(node.textContent), woman = C.woman && q.hero && q.hero.id === 'woman' && C.woman, picks = [], names = [], line = '';
    var find = function (control, part, list) {
      var s = E.screens.filter(function (o) { return o.control === control; })[0]; return s && part ? list(s.data).filter(function (p) { return String(p.id) === String(part.id); })[0] : null;
    };
    var sphere = find('mettamer', q.sphere, function (d) { return [].concat.apply([], d.spheres.map(function (o) { return o.places; })); }), trap = find('wheel', q.trap, function (d) { return d.items; });
    if (sphere) { picks.push(['mountMettamer', String(sphere.id)]); names.push(sphere.label); }
    if (trap) {
      picks.push(['mountWheel', String(trap.id)]); names.push(trap.label);
      if (q.face && Object.prototype.hasOwnProperty.call(C.faces, q.face.id)) names.push(C.faces[q.face.id]);
    }
    if (!woman && !names.length) return;
    if (woman) { E.opening.title = woman.title; E.opening.line = woman.line; }
    if (names.length) { line = C.say.replace('{names}', names.join(' · ')); E.form.unpicked = E.form.picked + ' ' + names.join(' · '); }
    node.textContent = JSON.stringify(E);   // the shell reads it next

    /* the opening as it stands now: first the one of the file, then the one the shell builds */
    var show = function () {
      var h = root.querySelector('.ev-scr .ev-h'), p = root.querySelector('.ev-scr .ev-p'); if (!p) return;
      if (woman) { h.innerHTML = woman.title; p.innerHTML = woman.line; }
      if (line) { var e = document.createElement('p'); e.className = 'ev-for ev-brought'; e.textContent = line; p.after(e); }
    };
    root.addEventListener('ev:ready', show); if (woman) { root.querySelector('.ev-scr .ev-h').innerHTML = woman.title; root.querySelector('.ev-scr .ev-p').innerHTML = woman.line; }

    /* a control gives its handle only to the shell: its mount function is wrapped when its file sets it. A Proxy, so what the package hangs on the function stays there */
    picks.forEach(function (x) {
      var wrapped;
      Object.defineProperty(window, x[0], { configurable: true, enumerable: true, get: function () { return wrapped; }, set: function (mount) {
        wrapped = new Proxy(mount, { apply: function (f, self, a) {
          var c = Reflect.apply(f, self, a), touched = false, mine = function () { touched = true; };
          a[0].addEventListener('pointerdown', mine, true); a[0].addEventListener('keydown', mine, true);
          c.ready.then(function () { if (!touched) c.pick(x[1]); }).catch(function () {});
          return c;
        } });
      } });
    });
  } catch (e) { /* the page as it is */ }
})();
