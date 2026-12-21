/* home v7 · one plane (MET-3456 · 21.12.2026 · zero push)
   His word 21.12: „I want the web page to work as a whole, not this compartmentalization … It should flow as a whole,
   not separate parts that are not linked together and even breaking each other.“
   The host adds this file into each control's own document. The donor stays byte-identical. At run time:
   1 · every vh/svh/dvh/lvh length (style text, stylesheet rules, inline styles) is pinned to px of the PAGE's screen,
       so the control is sized for the phone/desktop screen, not for its own box;
   2 · window.innerHeight reads the page's screen too (canvas sizing);
   3 · the control never scrolls inside; its box takes the full height of its content, so nothing is cut
       and the page has one scroll. */
(function () {
  if (window.__flat) return; window.__flat = 1;
  var P = window.parent, F = window.frameElement; if (!F || P === window) return;
  var BAR = 56;
  function V() { return Math.max(480, P.innerHeight - BAR); }
  var VH = V();   // one value per load: the screen the page was opened on
  try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: function () { return VH; } }); } catch (x) {}
  // the box grows with the content, so its own height changes; the donor must not re-lay out for that (only for a new width)
  var W0 = window.innerWidth;
  var mine = 0;   // set while fit() changes the box: that resize is ours, the donor does not see it
  window.addEventListener('resize', function (e) { if (mine && window.innerWidth === W0) e.stopImmediatePropagation(); W0 = window.innerWidth; }, true);
  var RE = /(^|[^\w.#-])(-?\d*\.?\d+)(s|d|l)?vh\b/g, URL = /url\([^)]*\)|"[^"]*"|'[^']*'/g;   // never inside url(), strings or names
  function pin1(t) { return t.replace(RE, function (m, pre, n) { return pre + (+n * VH / 100).toFixed(1) + 'px'; }); }
  function pin(s) {
    if (typeof s !== 'string' || s.indexOf('vh') < 0) return s;
    var out = '', k = 0, m; URL.lastIndex = 0;
    while ((m = URL.exec(s))) { out += pin1(s.slice(k, m.index)) + m[0]; k = m.index + m[0].length; }
    return out + pin1(s.slice(k));
  }
  var done = new WeakSet(), queued = 0;   // each <style> and each sheet is pinned once (the card game holds 15 MB of style)
  function sheetsNow() {
    queued = 0;
    [].forEach.call(document.querySelectorAll('style'), function (s) {
      if (done.has(s)) return; done.add(s);
      var t0 = s.textContent; if (t0.indexOf('vh') < 0) return; var t = pin(t0); if (t !== t0) s.textContent = t;
    });
    [].forEach.call(document.styleSheets, function (sh) {
      if (done.has(sh)) return;
      if (sh.ownerNode && sh.ownerNode.tagName === 'STYLE') { done.add(sh); return; }
      var rs; try { rs = sh.cssRules; } catch (x) { return; }
      done.add(sh);
      (function walk(list) {
        [].forEach.call(list || [], function (r) {
          if (r.cssRules) walk(r.cssRules);
          var st = r.style; if (!st || r.cssText.indexOf('vh') < 0) return;
          for (var i = 0; i < st.length; i++) { var p = st[i], v = st.getPropertyValue(p), w = pin(v); if (w !== v) st.setProperty(p, w, st.getPropertyPriority(p)); }
        });
      })(rs);
    });
  }
  function sheets() { if (!queued) queued = requestAnimationFrame(sheetsNow); }
  function el(e) { if (e && e.nodeType === 1) { var v = e.getAttribute('style'); if (v && v.indexOf('vh') >= 0) e.setAttribute('style', pin(v)); } }
  function all(root) { el(root); if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[style*="vh"]'), el); }
  var lock = document.createElement('style');
  lock.textContent = 'html,body{overflow:hidden!important;overscroll-behavior:none}';
  document.head.appendChild(lock);
  sheetsNow(); all(document.documentElement);
  // new styles and new elements only (no attribute watch: a game can restyle thousands of nodes a frame)
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
      var x = ms[i].addedNodes[j]; if (x.nodeType !== 1) continue;
      if (x.tagName === 'STYLE' || x.tagName === 'LINK') { sheets(); x.addEventListener('load', function () { sheets(); }); }
      else if (x.firstElementChild || x.hasAttribute('style')) all(x);
    }
  }).observe(document.documentElement, { subtree: true, childList: true });
  // the box takes the content's full height: the lowest visible element decides
  function bottom() {
    var b = 0, sy = (document.scrollingElement || document.documentElement).scrollTop || 0;   // v8 (21.12): the frame's own scroll, never window.scrollY (the host maps the wheel's scrollY to the page's, which grew the box by the page scroll: black screens, his word „THE SCROLL is broken everywhere“)
    [].forEach.call(document.body.children, function (c) {
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName)) return;
      var cs = getComputedStyle(c); if (cs.display === 'none' || cs.position === 'fixed') return;
      var r = c.getBoundingClientRect(); if (r.height > 0) b = Math.max(b, r.bottom + sy);
    });
    return Math.ceil(b);
  }
  var last = 0;
  function fit() {
    var h = Math.max(Math.round(VH * 0.6), bottom());
    if (Math.abs(h - last) > 2) { last = h; mine = 1; clearTimeout(fit.t); fit.t = setTimeout(function () { mine = 0; }, 250); F.style.height = h + 'px'; F.dataset.h = h; }
  }
  window.__flatFit = fit;
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.body);
  window.addEventListener('load', function () { sheetsNow(); fit(); });
  [0, 300, 900, 2000, 4000].forEach(function (t) { setTimeout(fit, t); });
})();
