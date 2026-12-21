/* home v6 · one gold (MET-1568 · MET-3456 · 21.12.2026 · zero push)
   His word 21.12: „the yellow is actually different from the one we use and should be … fixed from us“.
   The host adds this file into each control's own document (not screen 1). The donor stays byte-identical:
   at run time the gold family (v2 below) becomes the cream of the original attentiometer, in
   <style> text, stylesheet rules, inline styles, SVG paint attributes and canvas paint. */
(function () {
  if (window.__oneGold) return; window.__oneGold = 1;
  /* v2 (21.12, his word „the original is more light than gold - check the original attentiometer“ and
     „The covers of the two controls are very different. The second one is too [gold]“): the whole gold family
     inside a control becomes the cream family of the original attentiometer (grains rgb 249,242,201). */
  var MAP = { 'e8c77e': 'e5d19b', 'ffd98a': 'f9f2c9', 'ffbe5a': 'e1d2ab', 'ffb429': 'e5d19b', 'e2a458': 'd7c08b',
    'f6d79a': 'f4ead0', 'ffe1a0': 'faf0d0', 'ffe9b8': 'fbf3d9', 'cc9848': 'c7b486', 'c9a25a': 'bfaa77', 'ca9944': 'c7b486',
    'bb8a44': 'b9a875', 'ba8439': 'b9a875', 'a9722c': 'ad996b', '946332': '968560', '8a6a2e': '837355', '7a5b2b': '837355', '593c19': '544936' };
  function rgb(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  var RGB = {}; Object.keys(MAP).forEach(function (k) { RGB[rgb(k).join(',')] = rgb(MAP[k]); });
  var RE = new RegExp('#(' + Object.keys(MAP).join('|') + ')\\b|(rgba?\\(\\s*)(\\d+)(\\s*,\\s*)(\\d+)(\\s*,\\s*)(\\d+)\\b', 'gi');
  function fix(s) {
    if (!s || typeof s !== 'string') return s;
    return s.replace(RE, function (m, hex, a, r, b, g, c, bl) {
      if (hex) return '#' + MAP[hex.toLowerCase()];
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
