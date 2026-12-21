/* home v7 · one gold = the nzh-ep6-journey palette (MET-1568 · MET-3456 · 21.12.2026 · zero push)
   His word 21.12 (afternoon): „https://maitapp.com/nzh-ep6-journey/?karta=5 - this is the yellow color we want consistent everywhere“.
   Palette (measured on that page 21.12): --gold #E8C77E · --light #fff5d6 · --gold2 #c9a25a · --gold3 #8a6a2e · #ffe1a0 · #e2a458 · ground #0d0a08.
   The host adds this file into each control's own document (not screen 1). The donor stays byte-identical:
   at run time every other gold or cream (v1 Astra, v2 cream of 21.12 morning, #ffd98a of 18.12) becomes the nearest
   ep6-journey colour, in <style> text, stylesheet rules, inline styles, SVG paint attributes and canvas paint. */
(function () {
  if (window.__oneGold) return; window.__oneGold = 3;
  /* v3: keys are never palette colours, targets are never keys (one pass is final). */
  var MAP = {
    'ffd98a': 'e8c77e', 'ffbe5a': 'e8c77e', 'ffb429': 'e8c77e', 'e5d19b': 'e8c77e', 'e1d2ab': 'e8c77e',
    'f6d79a': 'ffe1a0', 'ffe9b8': 'fff5d6', 'f9f2c9': 'fff5d6', 'faf0d0': 'fff5d6', 'fbf3d9': 'fff5d6', 'f4ead0': 'fff5d6',
    'd7c08b': 'c9a25a', 'cc9848': 'c9a25a', 'ca9944': 'c9a25a', 'bb8a44': 'c9a25a', 'ba8439': 'c9a25a', 'c7b486': 'c9a25a', 'bfaa77': 'c9a25a', 'b9a875': 'c9a25a',
    'f4e6bf': 'fff5d6', 'd9d0bd': 'fff5d6', 'a99e8a': 'c9a25a', 'd5b774': 'e8c77e',   // v8: the i4 donor's text inks (--ink, --ink2, --mute) on the wheel, his word „the wheel is not the rigjt color“
    'a9722c': '8a6a2e', '946332': '8a6a2e', '7a5b2b': '8a6a2e', '593c19': '8a6a2e', 'ad996b': '8a6a2e', '968560': '8a6a2e', '837355': '8a6a2e', '544936': '8a6a2e' };
  function rgb(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  var RGB = {}; Object.keys(MAP).forEach(function (k) { RGB[rgb(k).join(',')] = rgb(MAP[k]); });
  var RE = new RegExp('#(' + Object.keys(MAP).join('|') + ')([0-9a-f]{2})?(?![0-9a-f])|(rgba?\\(\\s*)(\\d+)(\\s*,\\s*)(\\d+)(\\s*,\\s*)(\\d+)\\b', 'gi');
  function fix(s) {
    if (!s || typeof s !== 'string') return s;
    return s.replace(RE, function (m, hex, al, a, r, b, g, c, bl) {   // v8: 8-digit hex (#rrggbbaa) too, alpha kept
      if (hex) return '#' + MAP[hex.toLowerCase()] + (al || '');
      var t = RGB[r + ',' + g + ',' + bl]; return t ? a + t[0] + b + t[1] + c + t[2] : m;
    });
  }
  var n = 0;
  // 1 · canvas: every later stroke, fill, shadow and gradient stop
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P) ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(function (k) {
    var d = Object.getOwnPropertyDescriptor(P, k); if (!d || !d.set) return;
    Object.defineProperty(P, k, { configurable: true, get: d.get, set: function (v) { d.set.call(this, fix(v)); } });
  });
  var G = window.CanvasGradient && CanvasGradient.prototype;
  if (G && G.addColorStop) { var add = G.addColorStop; G.addColorStop = function (o, c) { return add.call(this, o, fix(c)); }; }
  // 2 · CSS: <style> text and the rules of every same-origin sheet (linked files too)
  function sheets() {
    [].forEach.call(document.querySelectorAll('style'), function (s) { var t = fix(s.textContent); if (t !== s.textContent) { s.textContent = t; n++; } });
    [].forEach.call(document.styleSheets, function (sh) {
      if (sh.ownerNode && sh.ownerNode.tagName === 'STYLE') return;
      var rs; try { rs = sh.cssRules; } catch (x) { return; }
      (function walk(list) {
        [].forEach.call(list || [], function (r) {
          if (r.cssRules) walk(r.cssRules);
          var st = r.style; if (!st) return;
          for (var i = 0; i < st.length; i++) { var p = st[i], v = st.getPropertyValue(p), w = fix(v); if (w !== v) { st.setProperty(p, w, st.getPropertyPriority(p)); n++; } }
        });
      })(rs);
    });
  }
  // 3 · elements: inline style and SVG paint attributes, now and whenever a script changes them
  var ATTR = ['style', 'fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color'];
  function el(e) {
    if (!e || e.nodeType !== 1) return;
    ATTR.forEach(function (a) { var v = e.getAttribute(a); if (v) { var w = fix(v); if (w !== v) { e.setAttribute(a, w); n++; } } });
  }
  function all(root) { el(root); if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('*'), el); }
  sheets(); all(document.documentElement);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') el(m.target);
      else [].forEach.call(m.addedNodes, function (x) { if (x.nodeType === 1) { if (x.tagName === 'STYLE' || x.tagName === 'LINK') { setTimeout(sheets, 0); x.addEventListener('load', sheets); } all(x); } });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ATTR });
  window.addEventListener('load', sheets);
  window.__oneGoldCount = function () { return n; };
  window.__oneGoldLeft = function () {   // proof: old gold still painted anywhere in this document (0 = clean)
    var left = 0;
    [].forEach.call(document.querySelectorAll('*'), function (e) {
      ATTR.forEach(function (a) { var v = e.getAttribute(a); if (v && fix(v) !== v) left++; });
    });
    [].forEach.call(document.styleSheets, function (sh) { var rs; try { rs = sh.cssRules; } catch (x) { return; }
      (function walk(l) { [].forEach.call(l || [], function (r) { if (r.cssRules) walk(r.cssRules); if (r.style && fix(r.style.cssText) !== r.style.cssText) left++; }); })(rs); });
    return left;
  };
})();
