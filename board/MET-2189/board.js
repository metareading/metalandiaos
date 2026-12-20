/* MET-2268 · the board of one Scene = the prototype's page script (MET-2260 maitapp.tpl.html) extended, not rebuilt.
   Kept: screen 1 (the Scene), screen 2 (bench · Antiagent hero · ground row · reel · won row · Agent hero · hand of 8),
   the hand tap (who wins a ticket with no sphere), the flight of a won card. Added: the thin board frame, the arena row
   with the Scene as its ground, the duel (card + meta card as one frame) on drop or tap, the one write (POST
   /board-api/comment → bin/linear comment „Решение:“), the Antiagent's turn (the rebuilt data.js re-read every 2 s: the
   Време bars of the overdue cards move, a Done card flies to the won row), the game moment through the frame's dust
   driver (frame/dust-driver.js, called, never changed). Reduced motion: no flight, no effect, bars jump.
   WOW (his word 09.11 „go wild … golden ratio … holographic principle … classical art“), nameable in one sentence: the played
   card winds into the Scene along a golden spiral (radius ÷ φ per quarter turn), the two spotlights swing onto it, the whole
   Scene shows through behind the part (Лозанов: Цяло → Част → Цяло), the painting settles first, and on Времетрон's turn the
   hourglass medallion of the board turns while the reel reads „Ход на Времетрон“. Nothing of it touches the box, the frame
   layer or the credits. */
(function () {
  'use strict';
  let D = window.BOARD;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VARS = ['att', 'time', 'light', 'gold'];
  const API = '/board-api';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const S = { hero: D.scene.sphere ?? 5, open: null, just: null, api: null, apiNote: '', busy: false, order: {}, log: [], ribbon: null, ribbonT: 0 };
  const PHI = 1.618033988749895;
  const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const ground = () => D.tickets.filter(t => !t.won);
  const won = () => D.tickets.filter(t => t.won);
  const antiOf = t => t.anti === 'V' ? D.vremetron : D.anti[t.anti];
  const winnerOf = t => t.sphere != null ? t.sphere : S.hero;
  const villageOf = t => D.agents[winnerOf(t)].name;
  const board = () => $('#board');

  /* ── markup: the prototype's card + the frame layer (frame.css) ── */
  function frameHtml(fr, cls, fields) {
    const style = VARS.map(k => `--${k}:${(+fr.pct[k] || 0).toFixed(3)}`).join(';');
    return `<div class="mf-frame ${cls || ''}" style="${style}">` +
      ['top', 'right', 'bottom', 'left'].map(e => `<i class="mf-bar mf-${e}"></i>`).join('') +
      (fields ? VARS.map(k => `<b class="mf-field mf-${k}">${esc(fr.number[k])}</b>`).join('') : '') + '</div>';
  }
  function card(o, cls = '', attrs = '', tag = 'div', frame = null) {
    const fr = frame && o.frame ? frameHtml(o.frame, '', frame === 'full') : '';
    return `<${tag} class="card ${cls}" ${attrs}>
    <div class="pic"><img src="${esc(o.pic)}" alt=""></div>
    <div class="txt"><h3 class="name"${[...o.name].length > 9 ? ` style="font-size:max(8px,${(110 / [...o.name].length).toFixed(1)}cqw)"` : ''}>${esc(o.name)}</h3><p class="line">${esc(o.line)}</p><p class="credit">${esc(o.credit)}</p></div>${fr}</${tag}>`;
  }
  const tcard = (t, frame = 'bars') => card(t, (t.won ? 'won' : 'ground') + (S.just === t.id ? ' just' : '') + (t.over ? ' over' : '') + (t.pretend ? ' pretend' : ''),
    `data-id="${t.id}" data-village="${esc(villageOf(t))}" data-time="${esc(t.numbers.time)}" data-next="${esc(JSON.stringify(t.next))}" style="--over:${t.over || 0}" role="button" tabindex="0" aria-label="${esc(t.name)}: ${esc(t.summary)}"`,
    'article', frame);

  function holders() {
    const m = new Map();
    for (const t of ground()) { if (!m.has(t.anti)) m.set(t.anti, []); m.get(t.anti).push(t); }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }

  /* ── screen 1 · the Scene: the whole (the prototype) ── */
  function renderScene() {
    const h = holders(), top = h[0] ? antiOf(h[0][1][0]) : null;
    $('#scene').innerHTML = `
    <p class="eyebrow">Сцена · ${D.scene.id} · I4</p>
    <h1>Кой държи земята?</h1>
    <p class="lede">${D.tickets.length} тикета. ${top ? `${esc(top.name)} държи ${ground().length}.` : 'Земята е свободна.'} ${esc(D.scene.action_line)}</p>
    ${card(D.scene, 'scene', `data-scene="${D.scene.id}"`)}
    <a class="go" href="#board">Към дъската ↓</a>`;
  }

  /* ── screen 2 · the board: the prototype's rows + the thin frame + the arena row ── */
  const reelText = () => `${ground().length} земя · ${won().length} спечелени · ${esc(D.scene.action_short)}`;
  function renderBoard() {
    const h = holders();
    const lead = h[0] ? (h[0][0] === 'V' ? D.vremetron : D.anti[h[0][0]]) : D.vremetron;
    const idle = D.anti.filter((a, i) => !h.some(([k]) => k === i));
    const hero = D.agents[S.hero];
    const mine = won();
    const slots = Math.max(0, 5 - mine.length);
    board().innerHTML = frameHtml(D.board, 'mf-board', true) + `
    <div class="bench" title="Антиагенти без земя: тикетите нямат сфера">
      <div class="minis">${idle.map(a => `<div class="mini"><img src="${a.pic}" alt=""></div>`).join('')}</div>
      <span>${idle.length} Илюзоркови без земя</span></div>
    <div class="hero"><div class="coin anti" title="земя">${ground().length}</div>${card(lead, 'anti')}<div class="who"><b>${esc(lead.name)}</b><span>държи земята</span></div></div>
    <div class="row" id="opp" aria-label="Земята на антиагентите">${ground().map(t => tcard(t)).join('')}</div>
    <div class="reel${S.ribbon && Date.now() < S.ribbon.until ? ' ' + S.ribbon.who : ''}" id="reel">${S.ribbon && Date.now() < S.ribbon.until ? esc(S.ribbon.text) : reelText()}</div>
    <div class="arena" id="arena" aria-label="Арената"><span>Арена · пусни карта върху сцената</span>${card({ ...D.scene, line: D.scene.action_line }, 'scene', `data-scene="${D.scene.id}"`)}<span class="r">${esc(D.scene.name)} · ${D.tickets.length} карти</span></div>
    <div class="row" id="mine" aria-label="Спечелените карти">${mine.map(t => tcard(t)).join('')}${'<div class="slot"></div>'.repeat(slots)}</div>
    <div class="hero"><div class="coin" title="спечелени">${mine.length}</div>${card(hero, 'agent')}<div class="who"><b>${esc(hero.name)}</b><span>${esc(hero.line.replace(/\.$/, ''))}</span></div></div>
    <div class="hand" id="hand" aria-label="Агентите">${D.agents.map((a, i) => {
      const k = i - 3.5, x = k * 34 - 28, y = Math.abs(k) * Math.abs(k) * 1.6, r = k * 6;
      return card(a, i === S.hero ? 'on' : '', `type="button" data-agent="${i}" aria-label="Избери ${esc(a.name)}" style="transform:translate(${x}px,${y}px) rotate(${r}deg)"`, 'button');
    }).join('')}</div>`;
  }

  /* ── the duel: card above, meta card below, one frame round both ── */
  function options(t) {
    if (!S.order[t.id]) {           // randomized order, drawn once per opening (his word: equally developed, randomized)
      const idx = t.options.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      S.order[t.id] = idx;
    }
    return S.order[t.id].map(i => t.options[i]);
  }
  function renderDuel() {
    const el = $('#duel'), t = D.tickets.find(x => x.id === S.open);
    if (!t) { el.hidden = true; el.innerHTML = ''; return; }
    const L = t.links, F = D.fields, n = t.numbers, w = D.agents[winnerOf(t)];
    el.hidden = false;
    el.style.setProperty('--whole', `url("${D.scene.pic}")`);          // WOW · the whole Scene shows through behind the part
    el.innerHTML = `<div class="duelin" role="dialog" aria-modal="true" aria-label="${esc(t.name)}">${frameHtml(t.frame, '', true)}
      ${card(t, t.won ? 'won' : 'ground', `data-id="${t.id}" data-village="${esc(villageOf(t))}" data-next="${esc(JSON.stringify(t.next))}"`, 'article', 'full')}
      <section class="meta" id="meta">
        <h2 class="summary">${esc(t.summary)}</h2>
        <p class="change"><b>Последна промяна</b>${t.latest_at ? ' · ' + esc(t.latest_at) : ''}: ${esc(t.latest)}</p>
        <p class="ask">${esc(t.question)}</p>
        <div class="choices">${options(t).map(o => `<button type="button" class="choice" data-opt="${esc(o.label)}"${S.api ? '' : ' disabled'}>
          <b>${esc(o.label)}</b><span>${esc(o.line)}</span><em>${o.weight != null ? o.weight + ' %' : '—'} · ${esc(o.source)}</em></button>`).join('')}</div>
        <p class="note" id="note">${S.api ? 'Изборът се записва в Linear като „Решение:“ и картата се връща с преместени ленти.' : esc(S.apiNote)}</p>
        <p class="links"><a href="${esc(L.ticket)}" target="_blank" rel="noopener">Картата в Linear</a> ·
          <a href="${esc(L.ticket)}#comments" target="_blank" rel="noopener">Последен резултат${L.ready ? ' · ' + esc(L.ready) : ' · няма'}</a> ·
          <a href="${esc(L.ticket)}#comments" target="_blank" rel="noopener">Последен пуск${L.card ? ' · ' + esc(L.card) : ' · няма'}</a></p>
        <dl class="nums">
          <div><dt>${esc(F.attention.label)}</dt><dd>${n.cost !== '' ? esc(n.cost) + ' мин' : '—'}</dd></div>
          <div><dt>${esc(F.gold.label)}</dt><dd>${n.gold !== '' ? '$' + esc(n.gold) : '—'}</dd></div>
          <div><dt>${esc(F.time.label)}</dt><dd>${n.time !== '' ? esc(n.time) + ' д.' : '—'}</dd></div>
          <div><dt>${esc(F.light.label)}</dt><dd>${n.xp !== '' ? esc(n.xp) + ' XP' : '—'}</dd></div>
        </dl>
        <p class="note">${t.id} · ${esc(t.state)} · част от ${esc(D.scene.name)} (${D.tickets.length} карти) · държи ${esc(antiOf(t).name)} · печели ${esc(w.name)}${t.sphere == null ? ' (тикетът няма сфера)' : ''}</p>
        <p class="acts"><button type="button" id="back">Върни картата</button></p>
      </section></div>`;
  }
  function render() { renderScene(); renderBoard(); renderDuel(); }

  /* ── motion: the prototype's flight, the breath of the board, the game moment through the dust driver ── */
  /* WOW · the golden spiral flight: the card winds into its place along a logarithmic spiral whose radius shrinks by φ every
     quarter turn (the golden spiral) for the first 61.8 % of the way, then glides the last 38.2 % straight into the centre;
     it turns with the spiral and grows to its new size. Every flight is logged (keyframes) for check_board.py. */
  function spiral(a, b, nS = 8, nG = 5) {
    const dx = a.x - b.x, dy = a.y - b.y, r0 = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx), dir = dx < 0 ? -1 : 1;
    const pts = [];
    for (let i = 0; i <= nS; i++) {                                   // the quarter turn: r(θ) = r0 · φ^(−2θ/π)
      const th = Math.PI / 2 * i / nS, r = r0 * Math.pow(PHI, -2 * th / Math.PI);
      pts.push({ x: b.x + r * Math.cos(a0 + dir * th), y: b.y + r * Math.sin(a0 + dir * th), rot: dir * th * 0.382, u: 0.618 * i / nS });
    }
    const e = pts[nS];
    for (let i = 1; i <= nG; i++) {                                   // the glide: from the spiral's end straight to the centre
      const u = i / nG;
      pts.push({ x: e.x + (b.x - e.x) * u, y: e.y + (b.y - e.y) * u, rot: e.rot * (1 - u), u: 0.618 + 0.382 * u });
    }
    return { pts, r0, r1: Math.hypot(e.x - b.x, e.y - b.y) };
  }
  function fly(src, dst, done) {
    if (!src || !dst) { done(); return; }
    const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
    const A = { x: a.left + a.width / 2, y: a.top + a.height / 2 }, B = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    const sp = spiral(A, B);
    S.log.push({ at: performance.now(), what: 'fly', rm: RM, r0: sp.r0, r1: sp.r1, n: sp.pts.length, to: [B.x, B.y],
      pts: sp.pts.map(p => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]) });
    if (RM) { done(); return; }
    const ghost = src.cloneNode(true);
    ghost.classList.add('ghost'); ghost.classList.remove('drag');
    Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', transform: 'none' });
    document.body.appendChild(ghost);
    src.style.visibility = 'hidden';
    const k = Math.min(1.6, Math.max(.6, Math.min(b.width, 2 * a.width) / a.width));
    const frames = sp.pts.map(p => ({ offset: p.u, transform: `translate(${p.x - A.x}px, ${p.y - A.y}px) rotate(${p.rot}rad) scale(${1 + (k - 1) * p.u})` }));
    ghost.animate(frames, { duration: 900, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => { ghost.remove(); done(); };
  }
  /* WOW · the turn: the reel reads whose turn it was for 2.6 s; on Времетрон's turn the board's hourglass medallion turns once */
  function ribbon(who, text) {
    S.ribbon = { who, text, until: Date.now() + 2600 };
    S.log.push({ at: performance.now(), what: 'turn', who, text });
    const r = $('#reel'); if (!r) return;
    r.textContent = text; r.className = 'reel ' + who + (RM ? '' : ' flip');
    clearTimeout(S.ribbonT);
    S.ribbonT = setTimeout(() => { S.ribbon = null; const r2 = $('#reel'); if (r2) { r2.className = 'reel'; r2.innerHTML = reelText(); } }, 2600);
  }
  function hourglass() {
    const f = $('#board .mf-board .mf-time'); if (!f || RM) return;
    f.classList.remove('turn'); void f.offsetWidth; f.classList.add('turn');
    setTimeout(() => f.classList.remove('turn'), 1300);
  }
  const lit = on => document.body.classList.toggle('lit', on);        // WOW · the spotlights swing onto the played card
  function breathe(colour) {
    const b = board(); b.style.setProperty('--village', colour);
    if (RM) return;
    b.classList.remove('breathe'); void b.offsetWidth; b.classList.add('breathe');
  }
  function veins(fr) {
    const b = fr.getBoundingClientRect();
    return ['top', 'right', 'bottom', 'left'].map(e => {
      const r = fr.querySelector('.mf-' + e).getBoundingClientRect();
      const x0 = r.left - b.left, y0 = r.top - b.top, x1 = r.right - b.left, y1 = r.bottom - b.top;
      return (e === 'top' || e === 'bottom') ? [x0, (y0 + y1) / 2, x1, (y0 + y1) / 2] : [(x0 + x1) / 2, y0, (x0 + x1) / 2, y1];
    });
  }
  function setBars(fr, pct) { VARS.forEach(k => fr.style.setProperty('--' + k, (+pct[k]).toFixed(3))); }
  function setNumbers(fr, num) { VARS.forEach(k => { const f = fr.querySelector('.mf-field.mf-' + k); if (f) f.textContent = num[k]; }); }
  function moment(el, kind, after) {
    const fr = el && el.querySelector('.mf-frame'), fx = el && D.effects[el.dataset.village];
    const dust = window.__i4dust && window.__i4dust.burst;
    if (!fr || !fx || !dust) { if (after) after(); return null; }
    let grow = null, end = after || null;
    if (kind === 'level_up' && el.dataset.next) {
      const nx = JSON.parse(el.dataset.next), old = {};
      VARS.forEach(k => { old[k] = parseFloat(fr.style.getPropertyValue('--' + k)) || 0; });
      grow = k => setBars(fr, Object.fromEntries(VARS.map(v => [v, old[v] + (nx.pct[v] - old[v]) * k])));
      end = () => { setBars(fr, nx.pct); setNumbers(fr, nx.number); if (after) after(); };
    }
    const rec = dust(fr, { id: (el.dataset.id || 'card') + ':' + kind, kind: fx.kind, col: rgb(fx.colour), ms: fx.duration_s * 1000, lines: veins(fr), onFrame: grow, onEnd: end });
    if (!rec && end) end();        // still: the bars jump to the new value
    return rec;
  }

  /* ── his turn: play a card (drop or tap) → the board breathes, the card flies to the Scene, the meta card unfolds ── */
  function play(id, fromEl) {
    if (S.busy || S.open) return;
    const t = D.tickets.find(x => x.id === id); if (!t) return;
    S.busy = true;
    breathe(D.effects[villageOf(t)].colour);
    lit(true);
    S.log.push({ at: performance.now(), what: 'play', id });
    fly(fromEl, $('#arena .card'), () => {
      S.open = id; S.order[id] = null; renderDuel();
      moment($('#duel .card'), 'play');
      S.busy = false;
      const c = $('#duel .choice:not([disabled])') || $('#back'); if (c) c.focus();
    });
  }
  function closeDuel(reason) {
    const id = S.open; if (!id) return;
    const c = $('#duel .card'), dst = $(`#opp [data-id="${id}"], #mine [data-id="${id}"]`);
    S.open = null;
    lit(false);
    fly(c, dst, () => {
      render();
      if (reason) ribbon('mine', reason);
      document.querySelectorAll('.arena .card').forEach(x => x.classList.add('just'));   // back to the whole: the Scene glows once
    });
  }
  async function choose(opt) {
    const t = D.tickets.find(x => x.id === S.open); if (!t || !S.api || S.busy) return;
    S.busy = true;
    document.querySelectorAll('#duel .choice').forEach(b => { b.disabled = true; });
    const note = $('#note'); note.textContent = 'Записва се…';
    let r, j = {};
    try {
      r = await fetch(API + '/comment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: t.id, option: opt }) });
      j = await r.json().catch(() => ({}));
    } catch (e) { r = { ok: false, status: String(e) }; }
    if (!r.ok) {
      note.textContent = 'Записът не мина: ' + (j.error || r.status) + '. Картата остава на арената.';
      document.querySelectorAll('#duel .choice').forEach(b => { b.disabled = false; });
      S.busy = false; return;
    }
    note.textContent = `Записано: Решение „${opt}“. Картата се връща с преместени ленти.`;
    S.log.push({ at: performance.now(), what: 'choose', id: t.id, opt, target: j.target });
    // the card returns with its bars moved: the level-up step of frame.yaml, the village effect, the flight home
    moment($('#duel .card'), 'level_up', () => {
      t.frame = t.next; t.latest = `Решение: „${opt}“ · от /board`; t.latest_at = D.today;
      S.busy = false; setTimeout(() => closeDuel(`Твой ход · ${t.name} · ${opt}`), 500);
    });
  }

  /* ── the Antiagent's turn: the rebuilt data (the poller's tick) ── */
  function apply(N) {
    const old = new Map(D.tickets.map(t => [t.id, t]));
    const newlyWon = N.tickets.filter(t => t.won && old.get(t.id) && !old.get(t.id).won);
    let moved = 0;
    N.tickets.forEach(t => {                      // bars move in place on the open cards
      const o = old.get(t.id); if (!o || t.won) return;
      if (JSON.stringify(o.frame) !== JSON.stringify(t.frame) || o.over !== t.over) {
        moved++;
        const el = document.querySelector(`#opp [data-id="${t.id}"]`);
        if (el) { setBars(el.querySelector('.mf-frame'), t.frame.pct); el.style.setProperty('--over', t.over || 0); el.classList.toggle('over', !!t.over); el.dataset.time = t.numbers.time; }
      }
    });
    S.log.push({ at: performance.now(), what: 'rebuild', built: N.built, won: newlyWon.map(t => t.id), moved });
    const finish = () => {
      D = N; S.just = newlyWon[0] ? newlyWon[0].id : null; render();
      if (moved) { ribbon('anti', `Ход на Времетрон · ${moved} карти · −1 ден`); hourglass(); }
      if (S.just) {                               // back to the whole: the board breathes in the winner's colour, the Scene glows
        const t = N.tickets.find(x => x.id === S.just);
        breathe(D.effects[villageOf(t)].colour);
        if (!moved) ribbon('mine', `Твой ход · ${t.name} е спечелена`);
        document.querySelectorAll('.arena .card, #scene .card').forEach(c => c.classList.add('just'));
        setTimeout(() => { S.just = null; }, 2600);
      }
    };
    if (newlyWon.length && !S.open) {
      const t = newlyWon[0], src = document.querySelector(`#opp [data-id="${t.id}"]`), dst = $('#mine .slot') || $('#mine');
      fly(src, dst, finish);
    } else finish();
  }
  function poll() {
    if (S.busy) return;
    const s = document.createElement('script');
    s.src = `${D.scene.id}.data.js?t=${Date.now()}`;
    s.onload = () => { const N = window.BOARD; s.remove(); if (N && N.built !== D.built) apply(N); };
    s.onerror = () => s.remove();
    document.head.appendChild(s);
  }

  /* ── the write path: only where the server has one ── */
  async function detectApi() {
    if (location.protocol === 'file:') {
      S.api = false; S.apiNote = 'Отговорът се записва само през dev сървъра (board/serve.py). От file:// изборът е изключен; отговори в Linear.';
    } else {
      try { const r = await fetch(API + '/ping', { cache: 'no-store' }); S.api = r.ok; } catch (e) { S.api = false; }
      if (!S.api) S.apiNote = 'На този сървър няма път за запис на коментар (staging): изборът е изключен; отговори в Linear.';
    }
    if (S.open) renderDuel();
  }

  /* ── input: drag to the arena, tap, the hand, keyboard ── */
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const c = e.target.closest('#opp .card, #mine .card'); if (!c || S.open || S.busy) return;
    drag = { c, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    c.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; drag.c.classList.add('drag'); board().style.setProperty('--village', D.effects[drag.c.dataset.village].colour); }
    if (drag.moved) { drag.c.style.transform = `translate(${dx}px, ${dy}px)`; $('#arena').classList.toggle('hot', overArena(e)); }
  });
  function overArena(e) { const r = $('#arena').getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { c, moved } = drag, hit = moved && overArena(e);
    c.classList.remove('drag'); c.style.transform = ''; $('#arena').classList.remove('hot');
    drag = null;
    if (!moved || hit) play(c.dataset.id, c);
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) { drag.c.classList.remove('drag'); drag.c.style.transform = ''; drag = null; } });
  document.addEventListener('click', e => {
    const ag = e.target.closest('[data-agent]');
    if (ag) { S.hero = +ag.dataset.agent; renderBoard(); return; }
    const ch = e.target.closest('#duel .choice'); if (ch) { choose(ch.dataset.opt); return; }
    if (e.target.id === 'back' || e.target.id === 'duel') closeDuel();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.open) { closeDuel(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#opp .card, #mine .card')) { e.preventDefault(); play(e.target.dataset.id, e.target); }
  });

  render(); detectApi();
  setInterval(poll, 2000);
  window.__board = { play: id => play(id, document.querySelector(`#opp [data-id="${id}"], #mine [data-id="${id}"]`)), choose, close: closeDuel,
    state: () => ({ open: S.open, api: S.api, busy: S.busy, built: D.built, hero: S.hero, lit: document.body.classList.contains('lit'), ribbon: S.ribbon, log: S.log.slice() }) };
})();
