/* cinematic-v9 · helpers for the cinematic hero control (copied from MET-3065 v6 shared/art-kit.js).
   Changed for v9: paintings load from ../art/ (local files, same origin → paintCard may read pixels), poster = the whole painting in its frame,
   the prototype chrome (version bar, credit line) is gone. Paintings: public domain only · credit = painter · title · year. */

/* the paintings, loaded once before the engine starts (paintCard is synchronous and reads pixels → same origin, local files) */
export const ART = { byHero: {}, bySet: [] };
export async function preloadArt(config) {
  const jobs = new Map();
  const one = (file, n) => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = new URL('../art/' + file, import.meta.url).href + (n ? '?retry=' + n : ''); });
  const load = file => { if (!jobs.has(file)) jobs.set(file, (async () => {   // v9: a dropped request is retried twice; a painting that never comes is a dark still, the reel still mounts
    for (let n = 0; n < 3; n++) { const im = await one(file, n); if (im) return im; await new Promise(r => setTimeout(r, 250 * (n + 1))); }
    return canvas2d(3, 4, x => { x.fillStyle = '#15100c'; x.fillRect(0, 0, 3, 4); }); })()); return jobs.get(file); };
  ART.bySet = await Promise.all(config.sets.map(s => Promise.all(s.heroes.map(async h => {
    const file = h.img.split('/').pop(), img = await load(file), [px, py] = h.pos.split(' ').map(v => parseFloat(v) / 100);
    return ART.byHero[h.id] = { hero: h.id, file, img, w: img.naturalWidth || img.width, h: img.naturalHeight || img.height, aspect: (img.naturalWidth || img.width) / (img.naturalHeight || img.height), pos: [px, py], credit: h.credit };
  }))));
  return ART;
}

/* ───────── 2D helpers ───────── */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
export function canvas2d(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; if (draw) draw(cv.getContext('2d', { willReadFrequently: true }), w, h); return cv; }
export function tokens() { const css = getComputedStyle(document.documentElement), tok = n => css.getPropertyValue(n).trim();
  return { bg: tok('--bg'), bg2: tok('--bg2'), gold: tok('--gold'), gold3: tok('--gold3'), light: tok('--light'), dark: tok('--parchink'), parch: tok('--parch'), ink: tok('--ink'), ink2: tok('--ink2'), mute: tok('--mute'), head: tok('--head'), serif: tok('--serif'), sans: tok('--sans') }; }

/* object-fit: cover with object-position (px, py in 0…1) · src = image or canvas */
export function drawCover(x, src, dx, dy, dw, dh, px = .5, py = .5, zoom = 1) {
  const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height, s = Math.max(dw / W, dh / H) * zoom, sw = dw / s, sh = dh / s;
  x.drawImage(src, (W - sw) * px, (H - sh) * py, sw, sh, dx, dy, dw, dh);
}
/* the largest font at which the words fit ≤ maxLines lines (copied from decor-film.js) · returns the height it used */
export function wrapText(x, text, weight, size, min, family, maxW, cx, y, maxLines, lh = 1.1, center = false) {   // center: y is the middle of the block, not the first baseline
  let lines = [text];
  for (; size >= min; size -= 2) { x.font = `${weight} ${size}px ${family}`; lines = []; let cur = '';
    for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
    lines.push(cur); if (lines.length <= maxLines && lines.every(l => x.measureText(l).width <= maxW)) break; }
  if (center) y = y - (lines.length - 1) * size * lh / 2 + size * .32;
  lines.forEach((l, i) => x.fillText(l, cx, y + i * size * lh));
  return { size, lines: lines.length, height: lines.length * size * lh };
}
export function fitFont(x, text, weight, size, min, family, maxW) { for (; size > min; size -= 1) { x.font = `${weight} ${size}px ${family}`; if (x.measureText(text).width <= maxW) break; } x.font = `${weight} ${size}px ${family}`; return size; }

/* pixel tone: fn(r, g, b, out) writes out[0..2] (0…255) · works in every browser (no canvas filter) */
export function tone(cv, fn) { const x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height), p = d.data, o = [0, 0, 0];
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; fn(p[i], p[i + 1], p[i + 2], o, i >> 2); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; }
  x.putImageData(d, 0, 0); return cv; }
export const luma = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255;

/* a gilded frame painted in 2D: four mitred rails lit from above, a bead row, corner rosettes · glow = the layer the engine turns into gold dust */
export function gildedFrame(x, X, Y, W, H, m, { glow = false, beads = true } = {}) {
  const x0 = X, y0 = Y, x1 = X + W, y1 = Y + H;
  const rail = (pts, g0, g1, shade) => { const g = x.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
    [[0, '#3d2c11'], [.13, '#b08840'], [.32, '#f6e2a6'], [.5, '#d6b064'], [.7, '#94702f'], [.87, '#e6c780'], [1, '#463314']].forEach(([p, c]) => g.addColorStop(p, c));
    x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = glow ? '#E8C77E' : g; x.fill();
    if (!glow && shade) { x.fillStyle = `rgba(18,9,2,${shade})`; x.fill(); } };
  if (!glow) { x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = m * .7; x.shadowOffsetY = m * .3; x.fillStyle = '#120c06'; x.fillRect(x0 + 3, y0 + 3, W - 6, H - 6); x.restore(); }
  rail([[x0, y0], [x1, y0], [x1 - m, y0 + m], [x0 + m, y0 + m]], [0, y0], [0, y0 + m], 0);          // top rail: in the light
  rail([[x0, y1], [x1, y1], [x1 - m, y1 - m], [x0 + m, y1 - m]], [0, y1], [0, y1 - m], .36);        // bottom rail: in shade
  rail([[x0, y0], [x0, y1], [x0 + m, y1 - m], [x0 + m, y0 + m]], [x0, 0], [x0 + m, 0], .12);
  rail([[x1, y0], [x1, y1], [x1 - m, y1 - m], [x1 - m, y0 + m]], [x1, 0], [x1 - m, 0], .24);
  if (beads) { x.fillStyle = glow ? '#fff5d6' : 'rgba(255,241,196,.72)'; const r = m * .085, st = m * .46, c = m * .5;
    for (let a = x0 + m * 1.25; a <= x1 - m * 1.25; a += st) for (const b of [y0 + c, y1 - c]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    for (let b = y0 + m * 1.25; b <= y1 - m * 1.25; b += st) for (const a of [x0 + c, x1 - c]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    for (const [a, b] of [[x0 + c, y0 + c], [x1 - c, y0 + c], [x0 + c, y1 - c], [x1 - c, y1 - c]]) {            // corner rosettes
      const g = x.createRadialGradient(a - m * .08, b - m * .1, 1, a, b, m * .36); g.addColorStop(0, '#fff3c9'); g.addColorStop(.55, '#d9b469'); g.addColorStop(1, '#5c4318');
      x.fillStyle = glow ? '#fff5d6' : g; x.beginPath(); x.arc(a, b, m * .33, 0, 7); x.fill();
      if (!glow) { x.strokeStyle = 'rgba(40,26,8,.8)'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = 'rgba(60,40,12,.55)'; x.beginPath(); x.arc(a, b, m * .1, 0, 7); x.fill(); } } }
  if (!glow) { x.lineWidth = 2; x.strokeStyle = 'rgba(30,18,6,.9)'; x.strokeRect(x0 + 1, y0 + 1, W - 2, H - 2); x.strokeRect(x0 + m - 1, y0 + m - 1, W - 2 * m + 2, H - 2 * m + 2);
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,236,180,.55)'; x.strokeRect(x0 + m - 5, y0 + m - 5, W - 2 * m + 10, H - 2 * m + 10); }
}
/* what a varnished painting under a picture light looks like: lit from the top, the lip of the frame casts a shadow */
export function varnish(x, X, Y, W, H, k = 1) {
  let g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, `rgba(255,238,200,${.15 * k})`); g.addColorStop(.38, 'rgba(255,238,200,0)'); g.addColorStop(1, `rgba(8,5,2,${.3 * k})`); x.fillStyle = g; x.fillRect(X, Y, W, H);
  for (const [a, b, c, d] of [[X, Y, 0, 16], [X, Y, 14, 0], [X + W, Y, -14, 0], [X, Y + H, 0, -10]]) { g = x.createLinearGradient(a, b, a + c, b + d); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g;
    x.fillRect(c < 0 ? a + c : a, d < 0 ? b + d : b, c ? Math.abs(c) : W, d ? Math.abs(d) : H); }
}

/* grains of a picture for the Нова Жена dust: positions by importance (lighter places get more grains), colour = the pixel (linear) */
const lin = c => c < 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
export function sampleArt(src, n, rand, { floor = .07, gamma = 1.25, boost = 1.25 } = {}) {
  const H = 192, W = Math.max(8, Math.round(H * src.width / src.height)), cv = canvas2d(W, H, x => x.drawImage(src, 0, 0, W, H)), px = cv.getContext('2d').getImageData(0, 0, W, H).data;
  const uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
  for (let i = 0, tries = 0; i < n; tries++) { const xx = rand() * W | 0, yy = rand() * H | 0, k = (yy * W + xx) * 4, l = luma(px[k], px[k + 1], px[k + 2]);
    if (rand() > floor + (1 - floor) * Math.pow(l, gamma) && tries < n * 40) continue;
    uv[i * 2] = (xx + rand()) / W; uv[i * 2 + 1] = (yy + rand()) / H;
    col[i * 3] = lin(px[k] / 255) * boost; col[i * 3 + 1] = lin(px[k + 1] / 255) * boost; col[i * 3 + 2] = lin(px[k + 2] / 255) * boost; i++; }
  return { uv, col };
}

/* poster mode (reduced motion / no WebGL): the glue asks decor.paintHero(id) for a picture of the chosen role */
export function heroPoster(id) { const a = ART.byHero[id], W = 720, H = a ? Math.round(W / a.aspect) + 0 : 960; return canvas2d(W, H, (x, w, h) => { const m = Math.round(w * .06); gildedFrame(x, 0, 0, w, h, m); if (a) { drawCover(x, a.img, m, m, w - 2 * m, h - 2 * m); varnish(x, m, m, w - 2 * m, h - 2 * m, .7); } }); }   // v9: the whole painting, never cropped
