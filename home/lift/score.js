(() => {
  'use strict';
  const safe = fn => (...args) => { try { return fn(...args); } catch {} };
  const doc = globalThis.document;
  const one = (selector, root = doc) => root.querySelector(selector);
  const on = (el, type, fn) => el?.addEventListener(type, safe(fn), true);
  const make = (parent, tag, text = '') => {
    const el = doc.createElement(tag);
    el.textContent = text;
    parent?.append(el);
    return el;
  };
  const count = v => (typeof v==='number' || typeof v==='string') &&
    Number.isSafeInteger(+v) && +v>0 ? +v : 0;

  function start() {
    const go = one('#bar .row .go');
    if (!go || window.__homeScore || one('#home-score')) return;
    const button = make(null, 'button');
    button.id = 'home-score';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'home-cards');
    button.setAttribute('aria-live', 'polite');
    const strip = make(button, 'span');
    const units = ['светлина', 'злато', 'карти'];
    const marks = ['✧', '◆', '▢'];
    const digits = units.map((label, i) => {
      if (i) make(strip, 'i', '·');
      const pill = make(strip, 'span');
      make(pill, 'i', marks[i]);
      const n = make(pill, 'b', '0');
      make(pill, 'small', label);
      return n;
    });
    go.before(button);
    const fit = safe(() => {
      strip.style.transform = 'scale(' + Math.min(1, button.clientWidth / strip.offsetWidth) + ')';
    });
    if (window.ResizeObserver) {
      const resize = new ResizeObserver(fit);
      resize.observe(button);
      resize.observe(strip);
    } else on(window, 'resize', fit);

    const sheet = make(doc.body, 'dialog');
    sheet.id = 'home-cards';
    sheet.setAttribute('aria-label', 'Вашите карти');
    const close = make(sheet, 'button', '×');
    close.setAttribute('aria-label', 'Затвори');
    close.type = 'button';
    make(sheet, 'h2', 'Вашите карти');
    const summary = make(sheet, 'div');
    const album = make(sheet, 'div');
    const monsters = ['Его Илюзорков','Бега Илюзоркова','Емо Илюзорков','Нема Илюзоркова',
      'Умчо Вълчев','Ума Лисева','Станка Ученеврозова','Барон Страхил Прегорялконен'];
    const problems = ['Вътрешен','Външен','Философски'];
    let areas = [], ids = [], description = '';
    const wheel = [0,0,0], map = [0,0,0], extra = [0,0,0];

    function draw() {
      summary.textContent = description;
      album.replaceChildren();
      function group(label, size) {
        make(album, 'h3', label + ' · ' + size);
        return make(album, 'div');
      }
      function card(row, seal, title, name) {
        const item = make(row, 'div');
        make(item, 'i', seal).setAttribute('aria-hidden', 'true');
        make(item, 'b', title);
        if (name) make(item, 'small', name);
      }
      if (areas.length) {
        const row = group('Метамер', areas.length);
        for (const [n, title] of areas) card(row, n, title[0] + title.slice(1).toLowerCase());
      }
      if (ids.length) {
        const row = group('Чудовище', ids.length);
        for (const id of [...ids].sort()) {
          const [k, i] = id.split(':');
          card(row, ['I','II','III'][i], problems[i], monsters[k]);
        }
      }
      if (extra[2]) group('Други карти', extra[2]);
      if (!album.childElementCount)
        make(album, 'p', 'Докоснете област в Метамер или отворете проблем на чудовището. Тук ще откриете първата си карта.');
    }
    on(button, 'click', () => {
      draw();
      sheet.showModal();
      sheet.scrollTop = 0;
    });
    on(close, 'click', () => sheet.close());
    on(sheet, 'keydown', e => { if (e.key==='Escape') sheet.close(); });
    on(sheet, 'click', e => {
      if (e.target !== sheet) return;
      const r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        sheet.close();
    });

    // Convert a control's centre (including a same-origin frame) to viewport pixels.
    function point(el) {
      if (typeof el === 'string') el = safe(one)(el);
      if (el?.getBoundingClientRect) {
        const r = el.getBoundingClientRect();
        const f = el.ownerDocument !== doc && el.ownerDocument.defaultView.frameElement?.getBoundingClientRect();
        return [r.left + r.width/2 + (f?.left || 0), r.top + r.height/2 + (f?.top || 0)];
      }
      return [el?.clientX ?? el?.x ?? innerWidth/2, el?.clientY ?? el?.y ?? innerHeight*.6];
    }
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const fly = safe((from, i, amount) => {
      if (still?.matches || doc.hidden || !button.animate) return;
      const pill = digits[i].parentNode;
      const [x,y] = Array.isArray(from) ? from : point(from);
      const [tx,ty] = point(pill);
      const sx = Math.min(innerWidth-16, Math.max(16, x));
      const sy = Math.min(innerHeight-16, Math.max(ty+35, y));
      const path = Array.from({length:17}, (_,k) => {
        const t = k/16, arc = Math.sin(t*Math.PI);
        const dx = (tx-sx)*t + (i-1)*38*arc;
        const dy = (ty-sy)*t - 17*arc;
        return {transform:'translate('+dx+'px,'+dy+'px)', opacity:Math.min(1,t*10,(1-t)*9)};
      });
      const grain = make(doc.body, 'span');
      grain.className = 'home-grain';
      grain.setAttribute('aria-hidden', 'true');
      grain.style.left = sx+'px';
      grain.style.top = sy+'px';
      setTimeout(() => grain.remove(), 1300);
      for (let j=0; j<5; j++) {
        const dust = make(grain, j ? 'i' : 'b', j ? '' : '+'+amount);
        const flight = dust.animate(path, {duration:730, delay:i*65+j*26,
          easing:'cubic-bezier(.42,0,.51,1)', fill:'both'});
        if (!j) flight.finished.then(safe(() => {
          if (!still?.matches) pill.animate([{}, {scale:'1.13', boxShadow:'0 0 16px #e8c77e99'}, {}], 340);
        }), () => {});
      }
    });

    function render() {
      const total = units.map((_,i) => wheel[i] + map[i] + extra[i]);
      total.forEach((v,i) => { digits[i].textContent = v; });
      const cardLabel = total[2]===1 ? 'карта' : 'карти';
      digits[2].nextSibling.textContent = cardLabel;
      description = total.map((v,i) => (i===2 ? '' : marks[i]+' ') + v + ' ' +
        (i===2 ? cardLabel : units[i])).join(' · ');
      button.setAttribute('aria-label', 'Вашите карти. ' + description);
      fit();
      if (sheet.open) draw();
    }
    function update(source, next, from, animate = true) {
      const gains = next.map((n,i) => n-source[i]);
      source.splice(0,3,...next);
      render();
      if (animate) gains.forEach((n,i) => { if (n>0) fly(from,i,n); });
    }
    window.__homeScore = {add:safe(({light,gold,cards,from}) => {
      update(extra, [light,gold,cards].map((n,i) => extra[i]+count(n)), from);
    })};
    render();

    // The local storage event skips the writer. Its #monscore redraw is synchronous.
    const key = 'maitapp.home.points';
    const score = one('#monscore');
    let previous, clicked, tapTime, picked;
    on(one('#faces'), 'click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      clicked = point(b);
      tapTime = Date.now();
      picked = monsters.indexOf(one('#mh-n')?.textContent) + ':' + b.dataset.f;
    });
    const getRaw = safe(() => localStorage.getItem(key));
    const valid = k => {
      if (!k || !/^\d+:\d+$/.test(k)) return false;
      const [m,p] = k.split(':');
      return monsters[m] && problems[p];
    };
    const readWheel = safe(redrawn => {
      const raw = getRaw();
      let next;
      // A full store can still be read even though the host's write failed.
      const unsaved = raw===previous && redrawn===true && one('#monscore .pop:not([data-k="o"])');
      if ((raw===undefined || unsaved) && score) {
        next = ['l','g','c'].map(k => count(one('[data-k="'+k+'"]',score)?.textContent));
        if (next.every((v,i) => v===wheel[i])) return;
        if (next[2]>wheel[2] && valid(picked) && !ids.includes(picked)) ids.push(picked);
      } else {
        if (raw===previous) return;
        const data = safe(JSON.parse)(raw) || {};
        ids = Object.keys(data.cards || {}).filter(k => valid(k) && data.cards[k]);
        next = [count(data.light), count(data.gold), ids.length];
      }
      const from = Date.now()-tapTime < 500 ? clicked : one('#faces .on') || one('#faces');
      update(wheel, next, from, previous!==undefined || raw===undefined);
      previous = raw;
    });
    readWheel();
    on(window, 'storage', readWheel);
    if (score && window.MutationObserver)
      new MutationObserver(() => readWheel(true)).observe(score,{childList:true});

    // Rebind on late mount, navigation or HUD replacement. Never add a snapshot twice.
    let bound, observer, nodes = [], origin, when, timer;
    const bind = safe(() => {
      const frame = one('iframe[data-src="/home/mettamer.html"]');
      const d = frame?.contentDocument;
      const targets = ['#hud-l','#hud-g','.lift-tray'].map(s => d && one(s,d));
      const fresh = d !== bound;
      if (!fresh && targets.every((v,i) => v===nodes[i]) && observer) return;
      observer?.disconnect();
      nodes = targets;
      if (fresh) {
        bound = d;
        when = 0;
        clearTimeout(timer);
        timer = 0;
        on(d,'click', e => { origin = point(e.target); when = Date.now(); });
        // The donor rolls the HUD for 600 ms, the lift restores its session bonus at 660 ms.
        on(d,'нж:точки', () => {
          clearTimeout(timer);
          timer = setTimeout(() => { timer = 0; read(); },710);
        });
      }
      const read = safe((animate = true) => {
        if (bound !== d || timer) return;
        const [l,g] = nodes;
        const tray = nodes[2] || (d && one('.lift-tray',d));
        const slots = tray?.querySelectorAll('.lift-slot:not(:disabled)') || [];
        const next = Array.from(slots, slot => [one('b',slot)?.textContent || '✧',
          slot.title || slot.getAttribute('aria-label') || 'Област']);
        const earned = next.find(([n]) => !areas.some(a => a[0]===n));
        const coin = earned && count(earned[0]) && one('.mm-n[data-n="'+earned[0]+'"] .rbg',d);
        areas = next;
        const from = coin || (Date.now()-when < 1300 ? origin : frame);
        // The lift also restores saved HUD values when it first creates the tray.
        const restore = !nodes[2] && tray && !next.length && !when;
        update(map, [count(l?.textContent), count(g?.textContent), areas.length], from, animate && !restore);
      });
      read(!fresh);
      if (!window.MutationObserver) return;
      observer = new MutationObserver(() => read());
      for (const node of targets) if (node) observer.observe(node, {
        subtree:true, childList:true, characterData:true, attributeFilter:['disabled']
      });
    });
    bind();
    on(doc, 'load', e => { if (e.target?.tagName==='IFRAME') bind(); });
    setInterval(() => { readWheel(); bind(); }, 750);
  }
  safe(() => doc.readyState==='loading' ? on(doc,'DOMContentLoaded',start) : start())();
})();
