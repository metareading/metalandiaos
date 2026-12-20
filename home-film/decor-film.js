import { studio } from './studio.js';
import { eidolon } from './eidolon-engine-maitapp-v3.js';
import { silhouette } from './relief.js';
import * as THREE from 'three';
import { ART, canvas2d, drawCover, fitFont, rgba, gildedFrame, varnish, smooth, lerp } from './shared/art-kit.js';

/* ═════════ cinematic-v9 · THE FILM DECOR WITH LIVING PAINTINGS (drops in for home-now/decor-film.js) ═════════
   Base = the cinematic film control of the home (control/home-now): the same engine.js with touch cancellation fixed, the same night film set
   (dome · turning deck with the film strip · rails · lamps with beams · truss · the beam of the Heart), the same seam decor(scene, config).
   The look of each card = the v6 gallery (MET-3065): the whole painting on a parchment mount in one gilded frame, a gold thread and a knot, the name in serif.
   New in v9 (all on the engine's one rAF, through step(F)):
   · living painting: a shader on the card breathes around the figure, a slow warm light glides across the varnish, the candle light trembles;
   · the painting assembles from its own coloured dust when it comes to the front (the engine's grains, sampled from the painting) and the dust settles;
   · dust rises from the gilded frame;
   · the next card is seen coming as a cloud of its own colours;
   · a pick: the chosen painting steps out to the camera, its colour lights the stage (lamps, pools, the Heart beam). */

const HEROES = n => n.split('|').map(s => { const [id, name, production, accent] = s.split(':'); return { id, name, production, accent }; });
const PW = 780, PH = 1000, FB = 812;                     // the card canvas (1.6 : 2.05 as the engine's plane) · FB = bottom of the frame

function layout(art) {                                    // the frame hugs the whole painting (never cropped) · a thin parchment mount · it stands on the name
  const m = 31, pad = 9, maxW = PW - 24 - 2 * m - 2 * pad, maxH = FB - 10 - 2 * m - 2 * pad;
  let iw = maxW, ih = iw / art.aspect; if (ih > maxH) { ih = maxH; iw = ih * art.aspect; }
  const fw = iw + 2 * pad + 2 * m, fh = ih + 2 * pad + 2 * m, fx = (PW - fw) / 2, fy = FB - fh, wx = fx + m, wy = fy + m;
  return { m, pad, fx, fy, fw, fh, wx, wy, ww: fw - 2 * m, wh: fh - 2 * m, ix: wx + pad, iy: wy + pad, iw, ih };
}
function mountBoard(x, L) {                               // the v6 parchment mount: warm, darker to the edges, a bevel line round the painting
  let g = x.createLinearGradient(0, L.wy, 0, L.wy + L.wh); g.addColorStop(0, '#dcc99a'); g.addColorStop(.5, '#cbb682'); g.addColorStop(1, '#a98f58'); x.fillStyle = g; x.fillRect(L.wx, L.wy, L.ww, L.wh);
  x.save(); x.shadowColor = 'rgba(30,18,6,.55)'; x.shadowBlur = 12; x.shadowOffsetY = 4; x.fillStyle = '#1a120a'; x.fillRect(L.ix - 2, L.iy - 2, L.iw + 4, L.ih + 4); x.restore();
  x.lineWidth = 1.5; x.strokeStyle = 'rgba(122,92,38,.9)'; x.strokeRect(L.ix - 6, L.iy - 6, L.iw + 12, L.ih + 12);
}

/* the story in one frame (holographic principle): the 4 corners of the gilded frame carry 4 Metalandia game icons ·
   monster (bottom left) → path (bottom right) → guide (top right) → treasure (top left) */

function corners(L) { const q = L.m * .5; return [[L.fx + q, L.fy + L.fh - q, 'monster'], [L.fx + L.fw - q, L.fy + L.fh - q, 'path'], [L.fx + L.fw - q, L.fy + q, 'guide'], [L.fx + q, L.fy + q, 'treasure']]; }
function medallion(x, cx, cy, r, kind, accent, glow) {
  x.save(); x.translate(cx, cy);
  if (!glow) { const g = x.createRadialGradient(-r * .2, -r * .25, 1, 0, 0, r); g.addColorStop(0, '#2c2014'); g.addColorStop(1, '#0d0a08'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.shadowColor = accent; x.shadowBlur = r * .5; }
  x.strokeStyle = glow ? '#fff5d6' : '#e8c77e'; x.lineWidth = r * .1; x.beginPath(); x.arc(0, 0, r - x.lineWidth / 2, 0, 7); x.stroke(); x.shadowBlur = 0;
  if (glow) { x.restore(); return; }
  x.lineWidth = 1.5; x.strokeStyle = 'rgba(232,199,126,.5)'; x.beginPath(); x.arc(0, 0, r * .8, 0, 7); x.stroke();
  x.strokeStyle = '#f2d796'; x.fillStyle = '#f2d796'; x.lineWidth = r * .085; x.lineCap = x.lineJoin = 'round'; const u = r * .5;
  if (kind === 'monster') {            // the monster: a horned eye that watches
    x.beginPath(); x.moveTo(-u * 1.05, u * .15); x.quadraticCurveTo(0, -u * .75, u * 1.05, u * .15); x.quadraticCurveTo(0, u * .9, -u * 1.05, u * .15); x.stroke();
    x.beginPath(); x.arc(0, u * .12, u * .28, 0, 7); x.fill();
    x.beginPath(); x.moveTo(-u * .55, -u * .3); x.quadraticCurveTo(-u * .9, -u * .9, -u * .45, -u * 1.25); x.moveTo(u * .55, -u * .3); x.quadraticCurveTo(u * .9, -u * .9, u * .45, -u * 1.25); x.stroke();
  } else if (kind === 'path') {        // the path: a winding road with steps to a star
    x.beginPath(); x.moveTo(-u * .9, u * 1.05); x.bezierCurveTo(u * .9, u * .55, -u * .9, -u * .2, u * .45, -u * .75); x.stroke();
    for (const [a, b] of [[-u * .25, u * .72], [u * .1, u * .22], [-u * .2, -u * .25]]) { x.beginPath(); x.arc(a, b, u * .09, 0, 7); x.fill(); }
    star(x, u * .62, -u * .95, u * .3);
  } else if (kind === 'guide') {       // the guide: a wanderer's staff with a star
    x.beginPath(); x.moveTo(-u * .1, u * 1.15); x.lineTo(u * .1, -u * .45); x.stroke(); x.beginPath(); x.moveTo(u * .1, -u * .45); x.quadraticCurveTo(u * .55, -u * .55, u * .45, -u * .1); x.stroke();
    star(x, -u * .35, -u * .8, u * .38);
  } else {                             // the treasure: a cut stone
    x.beginPath(); x.moveTo(-u, -u * .25); x.lineTo(-u * .55, -u * .8); x.lineTo(u * .55, -u * .8); x.lineTo(u, -u * .25); x.lineTo(0, u * 1.05); x.closePath(); x.stroke();
    x.lineWidth = r * .05; x.beginPath(); x.moveTo(-u, -u * .25); x.lineTo(u, -u * .25); x.moveTo(-u * .55, -u * .8); x.lineTo(-u * .25, -u * .25); x.lineTo(0, u * 1.05); x.lineTo(u * .25, -u * .25); x.lineTo(u * .55, -u * .8); x.stroke();
  }
  x.restore();
}
function star(x, cx, cy, r) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .42 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }

export default function decor(scene, config) {
const { renderer, game, carousel, cards, N, U, R_RIDE, CW, CH, CY, canvasTex } = config;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrapPi = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
const css = getComputedStyle(document.documentElement), tok = n => css.getPropertyValue(n).trim();
const WHEN = {}; try { for (const s of (window.__v9config || { sets: [] }).sets) for (const h of s.heroes) WHEN[h.id] = h.when || ''; } catch (_) {}
const T = { sans: tok('--sans'), bg: tok('--bg'), bg2: tok('--bg2'), gold: tok('--gold'), gold3: tok('--gold3'), light: tok('--light'), dark: tok('--parchink'), serif: tok('--serif') };
/* the phone (< 900 px) has its own camera, light and text pins · desktop never reads these */
const TUNE = window.__tune || {}, PHONE = { y: TUNE.y ?? 2.0, ly: TUNE.ly ?? 2.42, z: TUNE.z ?? 9.2, wf: TUNE.wf ?? .854, hf: TUNE.hf ?? .675, strip: TUNE.strip ?? .18, base: TUNE.base ?? .9, hand: TUNE.hand ?? .91, up: TUNE.up ?? .226, beam: TUNE.beam ?? .24, cyc: TUNE.cyc ?? .5, relief: TUNE.relief ?? 14000, sz: TUNE.sz ?? .75, al: TUNE.al ?? .6 };
const RING = Math.max(1, (Math.PI * 2 / N) / (Math.PI / 4));   // r12: the ring spacing against the 8-card set (6 productions → 60°); the side-card light and turn are read as at 45°
const props=studio(), spirit=eidolon();
const R_DECK = 3.3, BEAMS = [], v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), cAcc = new THREE.Color(), cGold = new THREE.Color(T.gold), cLight = new THREE.Color(T.light);
for (const c of cards) { c.accent = c.el.dataset.accent || T.gold; c.heroes = HEROES(c.el.dataset.heroes); c.art = ART.bySet[c.i][0]; c.lay = layout(c.art); c.col = new THREE.Color(c.accent); }
const fade = (stops, radial) => canvasTex(canvas2d(radial ? 256 : 4, 256, (x, w, h) => { const g = radial ? x.createRadialGradient(128, 128, 2, 128, 128, 127) : x.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }));

/* the card: the gallery frame with the whole painting · the gold thread and the knot · the name and the master under it (no plaque box) */
function paintCard(c, glow) {
  return canvas2d(PW, PH, (x, W) => { const L = c.lay, h = c.heroes[0];
    // Film gate with brass registration corners. Leave the entire oil visible.
    x.fillStyle='#0a0c11';x.fillRect(L.fx,L.fy,L.fw,L.fh);
    x.strokeStyle='#c39855';x.lineWidth=2;x.strokeRect(L.fx,L.fy,L.fw,L.fh);
    for(const sign of [-1,1]){
      const u=sign<0?L.fx+3:L.ix+L.iw+3;
      x.fillStyle='#dfb975';
      for(let y=L.iy+24;y<L.iy+L.ih-20;y+=24)x.fillRect(u,y,Math.max(3,L.ix-L.fx-6),7);
    }
    drawCover(x, c.art.img, L.ix, L.iy, L.iw, L.ih);    // glow too: the grains take the colours of the painting → it assembles from its own dust
    if (glow) { x.fillStyle = T.gold; x.fillRect(W / 2 - 150, FB + 25, 300, 2); for (const [a, b, k] of corners(L)) medallion(x, a, b, 30, k, c.accent, true); return; }
    x.strokeStyle="#f1ca7b";x.strokeRect(L.ix-2,L.iy-2,L.iw+4,L.ih+4); drawCover(x, c.art.img, L.ix, L.iy, L.iw, L.ih); varnish(x, L.ix, L.iy, L.iw, L.ih, .6);
    for (const [a, b, k] of corners(L)) medallion(x, a, b, 30, k, c.accent, false);
    const g = x.createRadialGradient(W / 2, 905, 20, W / 2, 905, 330); g.addColorStop(0, 'rgba(13,10,8,.78)'); g.addColorStop(1, 'rgba(13,10,8,0)'); x.fillStyle = g; x.fillRect(0, FB + 4, W, PH - FB - 4);   // a pool of night behind the words, no box
    const th = x.createLinearGradient(W / 2 - 170, 0, W / 2 + 170, 0); th.addColorStop(0, rgba(T.gold, 0)); th.addColorStop(.5, rgba(T.gold, .95)); th.addColorStop(1, rgba(T.gold, 0));
    x.fillStyle = th; x.fillRect(W / 2 - 170, FB + 25, 340, 2);
    x.save(); x.shadowColor = c.accent; x.shadowBlur = 16; x.fillStyle = T.gold; x.beginPath(); x.arc(W / 2, FB + 26, 6, 0, 7); x.fill(); x.restore();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const when = (WHEN[h.id] || '').toUpperCase(), yN = when ? 906 : 912, yC = when ? 984 : 962;   // the production · its next date · the master (no agent: his word 14.12)
    fitFont(x, h.name, 600, 76, 48, T.serif, W - 120); x.fillStyle = T.light; x.shadowColor = rgba(c.accent, .85); x.shadowBlur = 22; x.fillText(h.name, W / 2, yN); x.shadowBlur = 0;
    if (when) { x.save(); x.font = `600 27px ${T.sans}`; if ('letterSpacing' in x) x.letterSpacing = '3px'; x.fillStyle = T.light; x.globalAlpha = .9; x.fillText(when, W / 2, 960); x.restore(); }
    x.fillStyle = rgba(T.gold, .92); fitFont(x, c.art.credit, 'italic 500', when ? 26 : 30, 20, T.serif, W - 90); if (!when) x.fillText(c.art.credit, W / 2, yC);
  });
}

  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(T.bg, 1); scene.fog = new THREE.Fog(T.bg, 16, 46);

  /* ═══ the night film set of home-now, kept as it is ═══ */
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16, 0, Math.PI * 2, 0, Math.PI * .6), new THREE.MeshBasicMaterial({ map: fade([[0, T.bg], [.7, T.bg2], [1, T.dark]]), side: THREE.BackSide, fog: false }));
    sky.position.y = -5; scene.add(sky);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: T.dark, roughness: .92 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const cyc = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map: fade([[0, rgba(T.gold3, .5)], [.5, rgba(T.gold3, .14)], [1, rgba(T.gold3, 0)]], true), transparent: true, depthWrite: false, fog: false }));
    cyc.position.set(0, 6, -17); scene.add(cyc); if (innerWidth < 900) cyc.material.opacity = PHONE.cyc; }
  scene.add(new THREE.HemisphereLight(T.light, T.bg, .34));
  const key = new THREE.PointLight(T.gold, 70, 30, 1.9); key.position.set(0, 5.2, 0); scene.add(key);
  const fill = new THREE.PointLight(T.light, 60, 40, 2); fill.position.set(3.4, 4.2, 12); scene.add(fill);
  const M = { dark: new THREE.MeshStandardMaterial({ color: T.dark, roughness: .78 }),
    gold: new THREE.MeshStandardMaterial({ color: T.gold, roughness: .4, metalness: .4, emissive: T.gold3, emissiveIntensity: .7 }),
    rail: new THREE.MeshStandardMaterial({ color: T.gold3, roughness: .45, metalness: .5, emissive: T.gold3, emissiveIntensity: .25 }) };
  const add = (geo, mat, y, parent = carousel) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m; };
  { const deck = canvasTex(canvas2d(1024, 1024, (x, Z) => { const o = Z / 2;
      const g = x.createRadialGradient(o, o, 30, o, o, o); g.addColorStop(0, T.gold3); g.addColorStop(.22, T.dark); g.addColorStop(1, T.bg2); x.fillStyle = g; x.fillRect(0, 0, Z, Z);
      [[.97, 5, T.gold], [.6, 2, T.gold3], [.3, 2, T.gold3]].forEach(([r, w, col]) => { x.beginPath(); x.arc(o, o, o * r, 0, 7); x.lineWidth = w; x.strokeStyle = col; x.stroke(); });
      for (const c of cards) { const px = o + Math.sin(c.a) * o * R_RIDE / R_DECK, py = o + Math.cos(c.a) * o * R_RIDE / R_DECK;   // the mark „a hero stands here“, in the hero's colour
        x.save(); x.translate(px, py); x.rotate(-c.a); x.strokeStyle = c.accent; x.lineWidth = 7; x.lineCap = 'round';
        x.beginPath(); x.moveTo(-26, 40); x.lineTo(26, 40); x.moveTo(0, 14); x.lineTo(0, 66); x.stroke(); x.restore(); } }));
    add(new THREE.CylinderGeometry(R_DECK, R_DECK, .2, 64), M.dark, .5);
    add(new THREE.CircleGeometry(R_DECK, 64), new THREE.MeshStandardMaterial({ map: deck, roughness: .62, emissive: 0xffffff, emissiveMap: deck, emissiveIntensity: .16 }), .602).rotation.x = -Math.PI / 2;
    const strip = canvasTex(canvas2d(1024, 96, (x, W, H) => { x.fillStyle = T.bg; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 64; k++) { x.fillStyle = T.gold; x.fillRect(k * 16 + 4, 8, 8, 12); x.fillRect(k * 16 + 4, H - 20, 8, 12); }
      for (let k = 0; k < 16; k++) { x.fillStyle = rgba(T.gold, k % 2 ? .1 : .2); x.fillRect(k * 64 + 5, 30, 54, 36); } }));
    strip.wrapS = THREE.RepeatWrapping; strip.repeat.x = 2;
    add(new THREE.CylinderGeometry(R_DECK + .02, R_DECK + .1, .4, 64, 1, true), new THREE.MeshStandardMaterial({ map: strip, roughness: .6, emissive: 0xffffff, emissiveMap: strip, emissiveIntensity: innerWidth < 900 ? PHONE.strip : .55 }), .38);   // phone: the film strip is seen close, so it stays quiet
    add(new THREE.TorusGeometry(R_DECK, .035, 8, 64), M.gold, .61).rotation.x = Math.PI / 2; }
  { const poolTex = fade([[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']], true), poolGeo = new THREE.CircleGeometry(1.25, 32);
    for (const c of cards) { const p = new THREE.Mesh(poolGeo, new THREE.MeshBasicMaterial({ map: poolTex, color: c.accent, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      p.rotation.x = -Math.PI / 2; p.position.set(Math.sin(c.a) * R_RIDE, .615, Math.cos(c.a) * R_RIDE); carousel.add(p); c.pool = p; }
    var stagePool = new THREE.Mesh(new THREE.CircleGeometry(8, 40), new THREE.MeshBasicMaterial({ map: poolTex, color: T.gold, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }));
    stagePool.rotation.x = -Math.PI / 2; stagePool.position.y = .012; scene.add(stagePool); }
  const beamTex = fade([[0, 'rgba(255,255,255,.9)'], [.5, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]);
  const beamMat = (col, op) => new THREE.MeshBasicMaterial({ map: beamTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  { add(new THREE.TorusGeometry(.46, .03, 8, 24), M.gold, .63).rotation.x = Math.PI / 2;
    const heart = add(new THREE.CylinderGeometry(.42, 1.7, 8, 32, 1, true), beamMat(T.gold, .26), 4.62); heart.rotation.x = Math.PI; BEAMS.push({ m: heart.material, o: .26, ph: 0, base: cGold }); }
  for (const r of [4.5, 4.86]) { const rail = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 96), M.rail); rail.rotation.x = Math.PI / 2; rail.position.y = .05; scene.add(rail); }
  { const tie = new THREE.BoxGeometry(.5, .03, .09); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, m = new THREE.Mesh(tie, M.dark); m.position.set(Math.sin(a) * 4.68, .03, Math.cos(a) * 4.68); m.rotation.y = a + Math.PI / 2; scene.add(m); } }
  const lens = new THREE.MeshBasicMaterial({ color: T.light, toneMapped: false, fog: false });
  if (innerWidth < 900) lens.color.set(T.gold).multiplyScalar(.5);   // phone: the lamps stand at the screen edges, so their lenses glow warm instead of white discs
  function lamp(px, pz, h, col, len, op) {
    const g = new THREE.Group(); g.position.set(px, 0, pz); scene.add(g);
    add(new THREE.CylinderGeometry(.035, .035, h, 6), M.dark, h / 2, g);
    add(new THREE.ConeGeometry(.7, 1.3, 3, 1, true), new THREE.MeshBasicMaterial({ color: T.dark, wireframe: true }), .65, g);
    const head = new THREE.Group(); head.position.y = h; g.add(head);
    v1.set(-px, 2.4 - h, -pz).normalize(); head.quaternion.setFromUnitVectors(v2.set(0, -1, 0), v1);
    add(new THREE.CylinderGeometry(.2, .3, .5, 16), M.dark, .1, head); add(new THREE.CircleGeometry(.27, 20), lens, -.16, head).rotation.x = Math.PI / 2;
    const geo = new THREE.ConeGeometry(len * .3, len, 28, 1, true); geo.translate(0, -len / 2 - .12, 0);
    const m = beamMat(col, op); head.add(new THREE.Mesh(geo, m)); BEAMS.push({ m, o: op, ph: px, base: new THREE.Color(col) });
  }
  lamp(-2.5, -5, 5.6, T.gold, 9, .26); lamp(2.7, -5.6, 6.3, T.light, 10, .2); lamp(-7.4, 1.4, 5.2, T.light, 9, .16); lamp(7.6, .6, 5.8, T.gold, 9, .16);
  { const sil = new THREE.MeshBasicMaterial({ color: T.bg, fog: false }), z = -14;
    for (const y of [8.3, 8.9]) { const b = new THREE.Mesh(new THREE.BoxGeometry(26, .09, .09), sil); b.position.set(0, y, z); scene.add(b); }
    for (let i = -13; i <= 13; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .85, .06), sil); b.position.set(i, 8.6, z); b.rotation.z = i % 2 ? .6 : -.6; scene.add(b); }
    for (const px of [-12.6, 12.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.3, 9, .3), sil); b.position.set(px, 4.5, z); scene.add(b); }
    for (const px of [-7.5, -3.6, 0, 3.6, 7.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .6, .4), sil); b.position.set(px, 7.85, z); scene.add(b);
      const geo = new THREE.ConeGeometry(1.5, 7, 20, 1, true); geo.translate(0, -3.5, 0); const m = beamMat(T.gold, .13), c = new THREE.Mesh(geo, m); c.position.set(px, 7.6, z); scene.add(c); BEAMS.push({ m, o: .13, ph: px * 2, base: cGold }); } }

  /* the museum spot: a soft cone of light from above onto the card at the front (it does not turn with the deck) */
  const spot = new THREE.Mesh((() => { const g = new THREE.CylinderGeometry(.18, 1.25, 4.6, 32, 1, true); g.translate(0, -2.3, 0); return g; })(), beamMat(T.light, .1));
  spot.position.set(0, 5.3, R_RIDE + .15); scene.add(spot);

/* ═══ the living painting · one shader per card (replaces the engine's flat material in riders()) ═══ */
const LIVE_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const LIVE_F = `uniform sampler2D map, contour; uniform float uSpirit, uTime, uOp, uLive, uPh, uPick, uPlaque, uCut; uniform vec4 uRect; uniform vec2 uFig; varying vec2 vUv;
  void main(){
    vec2 uv = vUv, pr = (uv - uRect.xy)/(uRect.zw - uRect.xy);
    float inside = step(0.,pr.x)*step(pr.x,1.)*step(0.,pr.y)*step(pr.y,1.);
    float br = .5 + .5*sin(uTime*1.05 + uPh);                                   // one breath ≈ 6 s · the bitmap is never warped: the figure lifts off in a layer of its own dust (relief)
    vec2 ds = (pr - uFig - vec2(.035, -.05))*vec2(1., 1.25);
    vec4 c = texture2D(map, uv);
    float s = fract(uTime/12. + uPh*.13)*2.2 - .6;                                // the light glides across the varnish
    float delta = pr.x*.75 + (1.-pr.y)*.4 - s; float band = exp(-delta*delta*26.);
    float fl = .965 + .035*sin(uTime*6.1 + uPh*3.)*sin(uTime*2.3 + uPh);           // candle light
    c.rgb *= mix(1., fl, inside*uLive);
    c.rgb *= 1.-inside*texture2D(contour,pr).r*uSpirit*.94;
    float edge = texture2D(contour,pr + vec2(-.017,.012)*(.6+br+uPick)).r;
    c.rgb *= 1. - inside*uLive*(.27 + .21*br)*edge;                  // the shadow the lifted figure casts on the canvas behind it
    c.rgb += c.rgb*vec3(1., .84, .58)*band*.42*uLive*mix(.35, 1., inside);
    c.rgb *= 1. + .22*uPick*inside;                                               // the chosen painting is lit
    c.a *= 1. - uPlaque*step(vUv.y, uCut);                              // the name under the frame steps back when the DOM line takes over
    gl_FragColor = vec4(c.rgb, c.a*uOp);
    #include <colorspace_fragment>
  }`;
/* dust rising from the frame: grains born on the gilding drift up and fade · plane-local units, so it steps forward with the card */
const RISE_V = `attribute vec4 aSeed; uniform float uTime, uPR, uScale, uLive; varying float vAl; varying float vW;
  void main(){
    float ph = fract(uTime*(.05 + aSeed.y*.06) + aSeed.x);
    vec3 p = position; p.y += ph*(.55 + aSeed.z*.7); p.x += sin(uTime*.7 + aSeed.w*30.)*.05*ph; p.z += .03 + aSeed.w*.08;
    vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
    gl_PointSize = clamp((1.2 + aSeed.w*2.2)*uScale*uPR*6./(-mv.z), 1., 16.);
    vAl = sin(ph*3.14159)*uLive*(.55 + .45*sin(uTime*3. + aSeed.z*40.)); vW = aSeed.y; }`;
const RISE_F = `varying float vAl; varying float vW; void main(){ vec2 c = gl_PointCoord - .5; float d = dot(c,c)*4.; if(d > 1.) discard;
  gl_FragColor = vec4(mix(vec3(.91,.74,.42), vec3(1.,.95,.82), vW)*pow(1.-d, 2.)*vAl, 1.); }`;

function riders() {
  for (const c of cards) {
    const L = c.lay, a = c.art, h = c.heroes[0], pos = (h && (cardsCfg[h.id] || {}).pos) || '50% 40%', [fx, fy] = pos.split(' ').map(v => parseFloat(v) / 100);
    const rect = new THREE.Vector4(L.ix / PW, 1 - (L.iy + L.ih) / PH, (L.ix + L.iw) / PW, 1 - L.iy / PH);
    c.live = new THREE.ShaderMaterial({ vertexShader: LIVE_V, fragmentShader: LIVE_F, transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { uSpirit:{value:0}, contour: {value:new THREE.CanvasTexture(silhouette(h.id))}, map: { value: c.plane.material.map }, uTime: U.uTime, uOp: { value: 0 }, uLive: { value: 0 }, uPh: { value: c.i * 1.37 }, uPick: { value: 0 }, uPlaque: { value: 0 }, uCut: { value: 1 - (FB + 8) / PH },
        uRect: { value: rect }, uFig: { value: new THREE.Vector2(fx, 1 - Math.min(.92, fy + .2)) } } });
    // Two rigid, independently lit planes share the original painting texture.
    c.layers = [0,1].map(layer => {
      const mat = new THREE.ShaderMaterial({
        uniforms: {...c.live.uniforms, layer:{value:layer}}, transparent:true, depthWrite:false,
        vertexShader: LIVE_V, fragmentShader: `uniform sampler2D map, contour;
          varying vec2 vUv; uniform vec4 uRect; uniform float uLive,uPick,uTime,uPh,layer,uSpirit;
          void main(){
            vec2 p=(vUv-uRect.xy)/(uRect.zw-uRect.xy);
            if(any(lessThan(p,vec2(.01)))||any(greaterThan(p,vec2(.99)))) discard;
            vec2 mask=texture2D(contour,p).rg;
            float a=mix(mask.r,mask.g,layer);
            if(a<.015) discard;
            float br=.5+.5*sin(uTime*1.05+uPh);
            float ray=p.x+.38*(1.-p.y)-(.7+.43*sin(uTime*.72+uPh));
            vec3 pigment=texture2D(map,vUv).rgb;
            pigment*=1.+vec3(1.,.84,.6)*(.13*br+.3*uPick+.32*exp(-ray*ray*16.));
            gl_FragColor=vec4(pigment,a*uLive*(1.-uSpirit));
            #include <colorspace_fragment>
          }`
      });
      const mesh=new THREE.Mesh(c.plane.geometry,mat);
      mesh.raycast=()=>{}; c.plane.add(mesh); return mesh;
    });
    c.plane.material.dispose(); c.plane.material = c.live;
    // the engine's grains: settle when the painting stands (they stay as a faint shimmer) · same shader text, one uniform more
    c.mat.uniforms.uSettle = { value: 0 };
    c.mat.fragmentShader = 'uniform float uSettle;\n' + c.mat.fragmentShader.replace('gl_FragColor=vec4(vCol*g*vAl,1.)', 'gl_FragColor=vec4(vCol*g*vAl*(1.-uSettle),1.)'); c.mat.needsUpdate = true;
    // dust that rises from the gilding: 260 grains along the top and the sides of the frame
    const n = 260, p = new Float32Array(n * 3), sd = new Float32Array(n * 4), X0 = (L.fx / PW - .5) * CW, X1 = ((L.fx + L.fw) / PW - .5) * CW, Y0 = (.5 - (L.fy + L.fh) / PH) * CH, Y1 = (.5 - L.fy / PH) * CH;
    for (let i = 0; i < n; i++) { const e = Math.random();
      if (e < .45) { p[i * 3] = lerp(X0, X1, Math.random()); p[i * 3 + 1] = Y1 - Math.random() * .03; }
      else { p[i * 3] = e < .72 ? X0 + Math.random() * .04 : X1 - Math.random() * .04; p[i * 3 + 1] = lerp(Y0, Y1, Math.random()); }
      for (let k = 0; k < 4; k++) sd[i * 4 + k] = Math.random(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
    c.rise = new THREE.ShaderMaterial({ vertexShader: RISE_V, fragmentShader: RISE_F, uniforms: { uTime: U.uTime, uPR: U.uPR, uScale: U.uScale, uLive: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, c.rise); pts.frustumCulled = false; c.plane.add(pts);
    c.home = c.plane.position.clone(); c.K = 0; c.sc = 1; 
  }
}
let HOLD=0, PHOLD=0, holdIdx=-1;
window.__v9hold=()=>({hold:HOLD,pick:PHOLD});
const cardsCfg = {}; try { for (const s of (window.__v9config || { sets: [] }).sets) for (const h of s.heroes) cardsCfg[h.id] = h; } catch (_) {}

/* the phone camera: the engine aims the phone for home-now's sheet (it covers the lower 76%) · v9 has no sheet, so on the phone
   focus and pick keep one low, level view: the deck becomes a base, the frame and its name stand as one block in the golden upper part */
let PK = 0;
function phoneCam(st, dt) {
  const cam = window.__proto.dbg().camera, e = dt ? 1 - Math.exp(-dt * 4.2) : 1;
  PK += ((st.mode === 'flow' ? 0 : st.mode === 'drag' ? .3 : 1) - PK) * e; const k = PK * PK * (3 - 2 * PK); if (k < .001) return;
  cam.getWorldDirection(v1); const s = -cam.position.z / v1.z, lx = cam.position.x + v1.x * s, ly = cam.position.y + v1.y * s;
  cam.position.y = lerp(cam.position.y, PHONE.y, k); cam.position.z = lerp(cam.position.z, PHONE.z, k); cam.lookAt(lx, lerp(ly, PHONE.ly, k), 0); cam.updateMatrixWorld();
}
/* the DOM lines are pinned under the painting on the phone (never far down at the screen edge) */
const vP = new THREE.Vector3(); let pinB = -1, pinF = -1;
function pins(c, cam) {
  c.plane.updateWorldMatrix(true, false);
  const sy = y => (1 - vP.set(0, y, 0).applyMatrix4(c.plane.matrixWorld).project(cam).y) / 2 * innerHeight;
  const b = Math.round(sy(-CH / 2)), f = Math.round(sy((.5 - FB / PH) * CH)), r = document.documentElement.style;
  if (Math.abs(b - pinB) > 1) { pinB = b; r.setProperty('--cardB', b + 'px'); }
  if (Math.abs(f - pinF) > 1) { pinF = f; r.setProperty('--frameB', f + 'px'); }
}

/* one frame of the decor (from the engine's step() → the same one rAF) */
let light = 0;
function step(F) {
  const { t, dt } = F, P = window.__proto, st = P ? P.state() : { mode: 'flow', idx: -1 }, held = st.mode === 'focus' || st.mode === 'open';
  const chosen = st.mode === 'open' ? document.body.dataset.hero || '' : '', cam = P ? P.dbg().camera : null, ease = k => dt ? 1 - Math.exp(-dt * k) : 1;
  let pickCard = null; const desk = innerWidth >= 900, BIG = desk ? 1.42 : 1.36, LIFT = desk ? -.06 : .2;
  if (!desk && cam) phoneCam(st, dt);
  const dolly=game.prop===0?Math.sin(game.effect*Math.PI):0;
  if(cam){
    const travel=Math.sin(F.rot*N/2)**2;
    cam.position.z+=travel*.92+game.progress*.82-dolly*.36;
    cam.position.x+=Math.sin(N*F.rot)*.095+dolly*.09;
    cam.rotation.z+=.021*Math.sin(F.rot*N);
    cam.updateMatrixWorld();
  }
  for (const c of cards) {
    const th = wrapPi(c.a + F.rot), on = held && c.i === st.idx, dd = Math.abs(th) / RING, mine = on && !!chosen; c.side = 0;
    if (held && !on) {                                     // the next (and the last) card is seen coming: a cloud in its own colours
      const near = 1 - smooth(.9, 1.6, dd), aN = .72 * near;
      if (c.mat.uniforms.uA.value < aN) c.mat.uniforms.uA.value = aN; c.side = near;
    }
    const A = c.mat.uniforms.uA.value;
    const big = desk || !cam ? BIG : Math.min(PHONE.wf * cam.aspect / (c.lay.fw / PW * CW), PHONE.hf / CH) * 2 * Math.tan(cam.fov * Math.PI / 360) * (PHONE.z - R_RIDE);   // phone: the frame fills PHONE.wf of the width, the card at most PHONE.hf of the height (short and landscape phones)
    c.big = big; c.sc += ((on ? big : 1) - c.sc) * ease(desk ? 2.4 : 4.8); c.g.scale.setScalar(c.sc);
    if (desk) {
      const offset=(.5-(c.lay.fy+c.lay.fh/2)/PH)*CH*c.sc;
      const half=(cam.position.z-R_RIDE)*Math.tan(cam.fov*Math.PI/360);
      c.g.position.y+= (.136*half-offset)*clamp((c.sc-1)/(BIG-1),0,1);
    }
    else {
      const offset=(.5-(c.lay.fy+c.lay.fh/2)/PH)*CH*c.sc;
      const aim=PHONE.y+(PHONE.ly-PHONE.y)*(PHONE.z-R_RIDE)/PHONE.z;
      const half=(PHONE.z-R_RIDE)*Math.tan(cam.fov*Math.PI/360);
      c.g.position.y=lerp(c.g.position.y,aim+.236*half-offset,PK);
    }   // phone: the grown card stands on the deck, never sinks into it   // the hero at the front grows into the golden frame of the screen
    c.mat.uniforms.uSettle.value = .99 * smooth(.56, .92, A);
    if(!on)c.live.uniforms.uSpirit.value*=Math.exp(-dt*12);
    c.K += ((mine ? 1 : 0) - c.K) * ease(mine ? 2.6 : 3.4); const K = c.K * c.K * (3 - 2 * c.K);
    if (K > .002 && cam) {                                 // the chosen painting steps out of the reel to the camera
      const L = c.lay, fw = L.fw / PW * CW, fh = L.fh / PH * CH, yoff = (.5 - (L.fy + L.fh / 2) / PH) * CH, tv = Math.tan(cam.fov * Math.PI / 360),
      aw = desk ? (innerWidth - Math.min(540, innerWidth * .44)) / innerWidth : 1, d = c.sc * Math.max(fh / ((desk ? .65 : .57) * 2 * tv), fw / ((desk ? .8 : PHONE.hand) * aw * 2 * tv * cam.aspect));
      cam.getWorldDirection(v1); v2.set(0, 1, 0).applyQuaternion(cam.quaternion);
      v1.multiplyScalar(d).add(cam.position).addScaledVector(v2, d * tv * .236);
      c.g.updateWorldMatrix(true, false); c.to = (c.to || new THREE.Vector3()).copy(c.g.worldToLocal(v1)); c.to.y -= yoff;
      c.plane.position.lerpVectors(c.home, c.to, K*(1-smooth(.02,.72,game.progress))); pickCard = c;
    } else if (c.plane.position.z !== c.home.z) c.plane.position.copy(c.home);
    const inHand = K > .002; c.plane.renderOrder = inHand ? 5 : 0; c.live.depthTest = c.rise.depthTest = !inHand && (desk || !on);   // in the hand the painting is drawn over the set: the deck never cuts it
    const op = Math.max(c.plane.material.opacity, K, desk ? c.side*.5 : .96*(1-smooth(.25,1.35,dd)));   // the side cards stay half-lit: the next hero is seen coming       // the engine writes the opacity of the card; a card in the hand stays whole
    const targetLight=on ? smooth(.9,1,A) : 0;
    c.live.uniforms.uLive.value+=(targetLight-c.live.uniforms.uLive.value)*ease(on ? 14 : 9);
    const breath=.5+.5*Math.sin(t*1.05+c.i*1.37);
    c.layers.forEach((plane,j)=>{
      plane.visible = c.live.uniforms.uLive.value>.004;
      plane.renderOrder = c.plane.renderOrder+1+j;
      plane.material.depthTest = c.live.depthTest;
      plane.position.z = (.022+.031*breath+.034*K)*(1+j*.53);
      plane.position.y = .005*breath;
    });
    c.plane.rotation.y = Math.sin(t * .31 + c.ph) * .075 * c.live.uniforms.uLive.value * (1 - .6 * K) - th * (1 - 1 / RING);   // r12: with fewer cards a side card turns toward the camera as at 8 (45°)   // a slow sway of the card: the lifted figure shows its depth
    const dissolve=smooth(.08,.72,game.progress);
    c.live.uniforms.uOp.value = op*(1-dissolve*(on?1:.8));
    c.live.uniforms.uLive.value*=1-dissolve;
    c.mat.uniforms.uA.value*=1-dissolve; c.live.uniforms.uPick.value = K; c.live.uniforms.uPlaque.value = desk ? K : 1;
    if (K > .002) c.mat.uniforms.uA.value *= 1 - K;          // its frame dust stays behind on the deck and falls apart
    c.rise.uniforms.uLive.value = (1-dissolve)*(on ? 1 : .25 * (1 - smooth(.3, 1.2, dd))) * smooth(.85, 1, Math.max(A, K));
    c.pool.material.opacity = lerp(.45, 1, on ? 1 : (1 - smooth(.35, 2.2, dd)) * .6) * (.9 + .1 * Math.sin(t * 1.7 + c.ph));
  }
  const fc=held?cards[st.idx]:null;
  if(cam){
    const aligned=fc && Math.abs(wrapPi(fc.a+F.rot))<.32;
    spirit.tick(dt,t,fc,cam,aligned,game);
    props.tick(t,dt,st.idx,fc?.K||0,game,Math.sin(F.rot*N/2)**2,dolly);
  }
  /* the beat runs on the frame clock: the reel steps only after the front painting has stood assembled for a while (slow phones keep the same story) */
  if (st.mode === 'focus' && fc && st.idx === holdIdx && fc.mat.uniforms.uA.value > .97 && !document.body.dataset.hero) HOLD += dt; else if (st.idx !== holdIdx || st.mode !== 'focus') HOLD = 0;
  holdIdx = st.idx; PHOLD = pickCard && pickCard.K > .97 ? PHOLD + dt : 0;
  light += ((pickCard ? 1 : 0) - light) * ease(pickCard ? 3 : 1.6);   // the colour of the chosen hero lights the stage
  const lc = pickCard ? pickCard.col : cAcc; if (pickCard) cAcc.copy(pickCard.col);
  key.color.copy(cGold).lerp(lc, light * .85); key.intensity = 70 + 60 * light; fill.color.copy(cLight).lerp(lc, light * .4);
  stagePool.material.color.copy(cGold).lerp(lc, light); stagePool.material.opacity = .5 + .3 * light;
  spot.material.color.copy(cLight).lerp(lc, light * .7); spot.material.opacity = (.09 + .05 * Math.sin(t * .5)) * (1 + 1.6 * light);
  const bm = (desk ? .60 : PHONE.beam)*(1+(game.prop===3?2*game.effect:0)); spot.material.opacity *= bm;
  for (const b of BEAMS) { b.m.color.copy(b.base).lerp(lc, light * .75); b.m.opacity = bm * b.o * (.86 + .14 * Math.sin(t * .6 + b.ph)) * (1 + .7 * light); }
  const stands = !desk && cam && (pickCard || (fc && Math.abs(wrapPi(fc.a+F.rot))<.085)), bd = document.body.dataset;
  if (stands) pins(pickCard || fc, cam);   // pin only to a card that stands (not mid-glide) · the hint shows only while it is pinned
  if (!!stands !== ('pin' in bd)) { if (stands) bd.pin = '1'; else delete bd.pin; }
}

return { paintCard, riders, step, overlay(renderer){
    props.draw(renderer);
    spirit.draw(renderer);
  },
  dust: { grain: [1, .95, .86], loose: [1, .84, .58], air: [[.5, .42, .27], [.58, .55, .48]], gold: [.91, .78, .49] } };   // the air dust is the quieter one of v6, so the paintings read clean
}
decor.fonts = ['600 76px "Cormorant Garamond"', 'italic 500 30px "Cormorant Garamond"'];
decor.fontProbe = 'Нова Жена Леонардо';
decor.paintHero = id => { const a = ART.byHero[id]; return a ? a.img : null; };   // poster mode: the whole painting (the glue frames it)

/* poster (reduced motion / no WebGL): the same card, still · frame, mount, painting and the 4 story icons, no animation */
export function posterCard(h, accent) {
  const a = ART.byHero[h.id]; if (!a) return null; const L = layout(a);
  return canvas2d(PW, FB + 12, x => { gildedFrame(x, L.fx, L.fy, L.fw, L.fh, L.m); x.strokeStyle="#f1ca7b";x.strokeRect(L.ix-2,L.iy-2,L.iw+4,L.ih+4); drawCover(x, a.img, L.ix, L.iy, L.iw, L.ih); varnish(x, L.ix, L.iy, L.iw, L.ih, .6);
    for (const [cx, cy, k] of corners(L)) medallion(x, cx, cy, 30, k, accent, false); });
}
