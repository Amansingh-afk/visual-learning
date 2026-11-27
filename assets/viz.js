/* =====================================================================
   viz.js: tiny helper library for the visual notes.
   Classic script (no modules) so it works from file://.
   Everything lives on the global namespace window.V.
   Load it in <head> WITHOUT defer: it applies the saved theme before paint.
   ===================================================================== */
(function () {
  'use strict';

  var V = (window.V = window.V || {});
  var SVGNS = 'http://www.w3.org/2000/svg';
  var THEME_KEY = 'visual-notes-theme';
  var root = document.documentElement;

  /* ------------------------------------------------------------------
     Theme: apply stored choice immediately (before first paint).
     ------------------------------------------------------------------ */
  function readStoredTheme() {
    try { return window.localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function writeStoredTheme(t) {
    try { window.localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked: fine */ }
  }
  (function () {
    var t = readStoredTheme();
    if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
  })();

  /* ------------------------------------------------------------------
     DOM basics
     ------------------------------------------------------------------ */

  /** Run fn once the DOM is ready (or now if it already is). */
  V.ready = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  /** querySelector shortcut: V.$('#id') or V.$('.x', parent). */
  V.$ = function (sel, parent) { return (parent || document).querySelector(sel); };

  /** querySelectorAll as a real array. */
  V.$$ = function (sel, parent) { return Array.prototype.slice.call((parent || document).querySelectorAll(sel)); };

  /** Set many attributes at once. Special keys: text (textContent), html (innerHTML). Returns el. */
  V.attr = function (el, attrs) {
    if (!attrs) return el;
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      var v = attrs[k];
      if (v === undefined || v === null || v === false) { if (k !== 'text' && k !== 'html') el.removeAttribute(k); continue; }
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    return el;
  };

  /** Create an HTML element: V.el('div', {class:'x', text:'hi'}, parent). */
  V.el = function (tag, attrs, parent) {
    var el = document.createElement(tag);
    V.attr(el, attrs);
    if (parent) parent.appendChild(el);
    return el;
  };

  /** Create an SVG element: V.svg('circle', {cx:5, cy:5, r:3, class:'f-accent'}, parentSvgOrG). */
  V.svg = function (tag, attrs, parent) {
    var el = document.createElementNS(SVGNS, tag);
    V.attr(el, attrs);
    if (parent) parent.appendChild(el);
    return el;
  };

  /** Remove all children of an element. Returns el. */
  V.clear = function (el) { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  /* ------------------------------------------------------------------
     Small maths helpers
     ------------------------------------------------------------------ */

  /** Clamp x into [lo, hi]. */
  V.clamp = function (x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; };

  /** Linear interpolation: a + (b - a) * t. */
  V.lerp = function (a, b, t) { return a + (b - a) * t; };

  /** [0, 1, ..., n-1]. */
  V.range = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };

  /** n evenly spaced numbers from a to b inclusive. */
  V.linspace = function (a, b, n) {
    if (n < 2) return [a];
    var out = [], h = (b - a) / (n - 1);
    for (var i = 0; i < n; i++) out.push(a + i * h);
    return out;
  };

  /** Sum of an array. */
  V.sum = function (arr) { var s = 0; for (var i = 0; i < arr.length; i++) s += arr[i]; return s; };

  /** Mean of an array (NaN for empty). */
  V.mean = function (arr) { return arr.length ? V.sum(arr) / arr.length : NaN; };

  /** Population variance (divide by n) unless sample=true (divide by n-1). */
  V.variance = function (arr, sample) {
    var m = V.mean(arr), s = 0;
    for (var i = 0; i < arr.length; i++) s += (arr[i] - m) * (arr[i] - m);
    return s / (arr.length - (sample ? 1 : 0));
  };

  /** Logistic sigmoid 1 / (1 + e^-z), numerically safe. */
  V.sigmoid = function (z) {
    if (z >= 0) return 1 / (1 + Math.exp(-z));
    var e = Math.exp(z); return e / (1 + e);
  };

  /** Softmax of an array with optional temperature T (default 1). */
  V.softmax = function (arr, T) {
    T = T || 1;
    var m = -Infinity, i;
    for (i = 0; i < arr.length; i++) if (arr[i] / T > m) m = arr[i] / T;
    var ex = arr.map(function (x) { return Math.exp(x / T - m); });
    var s = V.sum(ex);
    return ex.map(function (x) { return x / s; });
  };

  /** Degrees to radians and back. */
  V.rad = function (deg) { return deg * Math.PI / 180; };
  V.deg = function (rad) { return rad * 180 / Math.PI; };

  /* ------------------------------------------------------------------
     Number formatting (uses the real minus sign U+2212)
     ------------------------------------------------------------------ */

  /** Fixed decimals with a true minus sign: V.fmt(-0.5, 2) -> "−0.50". Handles NaN/Infinity and -0. */
  V.fmt = function (x, d) {
    if (d === undefined) d = 2;
    if (x === Infinity) return '∞';
    if (x === -Infinity) return '−∞';
    if (typeof x !== 'number' || isNaN(x)) return '—';
    var s = x.toFixed(d);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);   // no "−0.00"
    return s.replace('-', '−');
  };

  /** Up to `sig` significant digits, trailing zeros trimmed; large/small values use ×10ⁿ. */
  V.num = function (x, sig) {
    if (sig === undefined) sig = 3;
    if (x === 0) return '0';
    if (!isFinite(x)) return V.fmt(x);
    var ax = Math.abs(x);
    if (ax >= 1e6 || ax < 1e-4) {
      var e = Math.floor(Math.log10(ax));
      var m = x / Math.pow(10, e);
      return V.num(m, sig) + '×10' + V.supText(e);
    }
    var s = String(parseFloat(x.toPrecision(sig)));
    return s.replace('-', '−');
  };

  /** Percentage: V.pct(0.1234, 1) -> "12.3%". */
  V.pct = function (x, d) { return V.fmt(x * 100, d === undefined ? 0 : d) + '%'; };

  /** Integer to Unicode superscript text (for SVG labels): V.supText(-3) -> "⁻³". */
  V.supText = function (n) {
    var map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
    return String(n).split('').map(function (c) { return map[c] || c; }).join('');
  };

  /** Integer to Unicode subscript text (for SVG labels): V.subText(12) -> "₁₂". */
  V.subText = function (n) {
    var map = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '-': '₋' };
    return String(n).split('').map(function (c) { return map[c] || c; }).join('');
  };

  /* ------------------------------------------------------------------
     Scales and axes
     ------------------------------------------------------------------ */

  /** Nice tick values covering [a, b] with about n ticks. */
  V.ticks = function (a, b, n) {
    n = n || 5;
    if (a > b) { var t = a; a = b; b = t; }
    var span = b - a;
    if (span === 0) return [a];
    var raw = span / n;
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag;
    var step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
    if (norm < 1.5) step = mag;
    var start = Math.ceil(a / step - 1e-9) * step;
    var out = [];
    for (var v = start; v <= b + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
    return out;
  };

  /**
   * Linear scale mapping domain [d0, d1] to range [r0, r1].
   * s(x) maps, s.invert(px) maps back, s.ticks(n) gives nice ticks, s.domain / s.range are arrays.
   */
  V.scale = function (domain, range) {
    var d0 = domain[0], d1 = domain[1], r0 = range[0], r1 = range[1];
    function s(x) { return r0 + (x - d0) * (r1 - r0) / (d1 - d0); }
    s.invert = function (y) { return d0 + (y - r0) * (d1 - d0) / (r1 - r0); };
    s.ticks = function (n) { return V.ticks(Math.min(d0, d1), Math.max(d0, d1), n); };
    s.domain = [d0, d1];
    s.range = [r0, r1];
    return s;
  };

  /**
   * Make a plot frame inside an <svg>. Sets viewBox so it scales to its container.
   * opts: {w, h, m:{t,r,b,l}, x:[min,max], y:[min,max]}
   * Returns {svg, g, xs, ys, iw, ih, x0, y0, x1, y1, clipId, layer(name)}.
   * layer(name) returns (and caches) a <g> drawn in creation order, clipped to the plot area.
   */
  V.plot = function (svg, opts) {
    var w = opts.w || 640, h = opts.h || 400;
    var m = opts.m || {};
    var mt = m.t == null ? 20 : m.t, mr = m.r == null ? 20 : m.r, mb = m.b == null ? 36 : m.b, ml = m.l == null ? 44 : m.l;
    V.attr(svg, { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'xMidYMid meet' });
    var x0 = ml, x1 = w - mr, y0 = h - mb, y1 = mt;
    var xs = V.scale(opts.x || [0, 1], [x0, x1]);
    var ys = V.scale(opts.y || [0, 1], [y0, y1]);
    var clipId = V.uid('clip');
    var defs = V.defs(svg);
    var cp = V.svg('clipPath', { id: clipId }, defs);
    V.svg('rect', { x: x0, y: y1, width: x1 - x0, height: y0 - y1 }, cp);
    var g = V.svg('g', {}, svg);
    var layers = {};
    return {
      svg: svg, g: g, xs: xs, ys: ys, iw: x1 - x0, ih: y0 - y1,
      x0: x0, x1: x1, y0: y0, y1: y1, w: w, h: h, clipId: clipId,
      layer: function (name, unclipped) {
        if (!layers[name]) layers[name] = V.svg('g', { 'class': 'layer-' + name, 'clip-path': unclipped ? null : 'url(#' + clipId + ')' }, g);
        return layers[name];
      }
    };
  };

  /**
   * Draw grid + axes + tick labels into group g (cleared first).
   * opts: {xTicks:6, yTicks:5, grid:true, xLabel:'', yLabel:'', fmtX, fmtY, origin:false}
   * origin:true draws the x and y axes through 0 (if 0 is inside the domain) instead of along the edges.
   */
  V.axes = function (g, xs, ys, opts) {
    opts = opts || {};
    V.clear(g);
    var fx = opts.fmtX || function (v) { return V.num(v, 3); };
    var fy = opts.fmtY || function (v) { return V.num(v, 3); };
    var xr = xs.range, yr = ys.range;
    var xMin = Math.min(xr[0], xr[1]), xMax = Math.max(xr[0], xr[1]);
    var yMin = Math.min(yr[0], yr[1]), yMax = Math.max(yr[0], yr[1]);
    var xt = xs.ticks(opts.xTicks || 6), yt = ys.ticks(opts.yTicks || 5);
    if (opts.grid !== false) {
      xt.forEach(function (v) { var x = Math.round(xs(v)) + 0.5; V.svg('line', { 'class': 'grid', x1: x, x2: x, y1: yMin, y2: yMax }, g); });
      yt.forEach(function (v) { var y = Math.round(ys(v)) + 0.5; V.svg('line', { 'class': 'grid', x1: xMin, x2: xMax, y1: y, y2: y }, g); });
    }
    var axY = yMax, axX = xMin; // default: bottom and left edges
    if (opts.origin) {
      var zy = ys(0), zx = xs(0);
      if (zy >= yMin && zy <= yMax) axY = zy;
      if (zx >= xMin && zx <= xMax) axX = zx;
    }
    V.svg('line', { 'class': 'ax', x1: xMin, x2: xMax, y1: axY, y2: axY }, g);
    V.svg('line', { 'class': 'ax', x1: axX, x2: axX, y1: yMin, y2: yMax }, g);
    var labelY = opts.origin ? axY : yMax;
    var labelX = opts.origin ? axX : xMin;
    xt.forEach(function (v) {
      if (opts.origin && v === 0 && axX !== xMin) return;
      V.svg('text', { 'class': 'tick', x: xs(v), y: labelY + 16, 'text-anchor': 'middle', text: fx(v) }, g);
    });
    yt.forEach(function (v) {
      if (opts.origin && v === 0 && axY !== yMax) return;
      V.svg('text', { 'class': 'tick', x: labelX - 6, y: ys(v) + 4, 'text-anchor': 'end', text: fy(v) }, g);
    });
    if (opts.xLabel) V.svg('text', { 'class': 'lbl-muted', x: xMax, y: yMax + 32, 'text-anchor': 'end', text: opts.xLabel }, g);
    if (opts.yLabel) V.svg('text', { 'class': 'lbl-muted', x: xMin + 4, y: yMin - 6, 'text-anchor': 'start', text: opts.yLabel }, g);
    return g;
  };

  /** SVG path string from points [[x,y],...] already in pixel space. */
  V.path = function (pts) {
    var s = '';
    for (var i = 0; i < pts.length; i++) s += (i ? 'L' : 'M') + (+pts[i][0]).toFixed(2) + ',' + (+pts[i][1]).toFixed(2);
    return s;
  };

  /**
   * Path string for y = f(x) over [a, b] with n samples, using scales xs, ys.
   * Breaks the line where f is not finite or leaves [yLo, yHi] (defaults: ys domain padded).
   */
  V.fnPath = function (f, xs, ys, a, b, n, yLo, yHi) {
    n = n || 200;
    var dlo = Math.min(ys.domain[0], ys.domain[1]), dhi = Math.max(ys.domain[0], ys.domain[1]);
    var pad = (dhi - dlo) * 0.5;
    if (yLo === undefined) yLo = dlo - pad;
    if (yHi === undefined) yHi = dhi + pad;
    var s = '', pen = false;
    for (var i = 0; i <= n; i++) {
      var x = a + (b - a) * i / n, y = f(x);
      if (!isFinite(y) || y < yLo || y > yHi) { pen = false; continue; }
      s += (pen ? 'L' : 'M') + xs(x).toFixed(2) + ',' + ys(y).toFixed(2);
      pen = true;
    }
    return s;
  };

  /* ------------------------------------------------------------------
     SVG extras: ids, defs, arrow markers, pointer coordinates
     ------------------------------------------------------------------ */
  var uidCounter = 0;

  /** Unique id string with a prefix, for markers / clipPaths / labels. */
  V.uid = function (prefix) { uidCounter += 1; return (prefix || 'v') + '-' + uidCounter; };

  /** Get (or create) the <defs> element of an svg. */
  V.defs = function (svg) {
    var d = svg.querySelector('defs');
    if (!d) { d = V.svg('defs', {}); svg.insertBefore(d, svg.firstChild); }
    return d;
  };

  /**
   * Add an arrowhead marker to svg and return the "url(#id)" string for marker-end.
   * color is a palette name: 'ink','ink2','muted','accent','blue','green','red','violet','gold'.
   * The head scales with stroke width (markerUnits=strokeWidth). size default 7.
   */
  V.arrowMarker = function (svg, color, size) {
    color = color || 'ink2';
    size = size || 7;
    var key = 'arrow-' + color + '-' + size;
    var existing = svg.querySelector('marker[data-key="' + key + '"]');
    if (existing) return 'url(#' + existing.id + ')';
    var id = V.uid(key);
    var m = V.svg('marker', {
      id: id, 'data-key': key, viewBox: '0 0 10 10', refX: 8.5, refY: 5,
      markerWidth: size, markerHeight: size, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse'
    }, V.defs(svg));
    m.setAttribute('markerWidth', size * 1.6);
    m.setAttribute('markerHeight', size * 1.6);
    V.svg('path', { d: 'M0,1 L9,5 L0,9 z', 'class': 'f-' + color }, m);
    return 'url(#' + id + ')';
  };

  /** Convert a pointer/mouse event to the svg's viewBox coordinates: {x, y}. */
  V.svgPoint = function (svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    var p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  /**
   * Make an SVG element draggable with mouse, touch or pen, and movable with arrow keys.
   * opts: {svg, onStart(p, e), onMove(p, e), onEnd(p, e), getPos() -> {x,y}, keyStep: 4, label}
   * p is in svg viewBox coordinates. Arrow keys call onMove(getPos() + delta); Shift = 5x step.
   * Sets tabindex=0, role=slider-like semantics via aria-label (pass opts.label).
   */
  V.drag = function (el, opts) {
    var svg = opts.svg || el.ownerSVGElement;
    var active = false, pid = null;
    el.classList.add('handle');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (opts.label) el.setAttribute('aria-label', opts.label);
    el.setAttribute('role', el.getAttribute('role') || 'button');
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      active = true; pid = e.pointerId;
      try { el.setPointerCapture(pid); } catch (err) { /* ignore */ }
      el.classList.add('dragging');
      e.preventDefault();
      var p = V.svgPoint(svg, e);
      if (opts.onStart) opts.onStart(p, e);
      if (opts.onMove) opts.onMove(p, e);
    });
    el.addEventListener('pointermove', function (e) {
      if (!active || e.pointerId !== pid) return;
      e.preventDefault();
      if (opts.onMove) opts.onMove(V.svgPoint(svg, e), e);
    });
    function end(e) {
      if (!active) return;
      active = false;
      el.classList.remove('dragging');
      try { el.releasePointerCapture(pid); } catch (err) { /* ignore */ }
      if (opts.onEnd) opts.onEnd(V.svgPoint(svg, e), e);
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', function (e) {
      var step = (opts.keyStep || 4) * (e.shiftKey ? 5 : 1);
      var dx = 0, dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else return;
      e.preventDefault();
      if (!opts.getPos || !opts.onMove) return;
      var p = opts.getPos();
      opts.onMove({ x: p.x + dx, y: p.y + dy }, e);
      if (opts.onEnd) opts.onEnd({ x: p.x + dx, y: p.y + dy }, e);
    });
    return el;
  };

  /* ------------------------------------------------------------------
     Canvas
     ------------------------------------------------------------------ */

  /**
   * Prepare a <canvas> for crisp drawing at logical size w x h (CSS scales it to 100% width).
   * Returns the 2D context already scaled for devicePixelRatio; ctx.W and ctx.H hold w and h.
   */
  V.canvas = function (cv, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.aspectRatio = w + ' / ' + h;
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.W = w; ctx.H = h;
    return ctx;
  };

  /** Convert a pointer event to canvas logical coordinates (given logical width w and height h). */
  V.canvasPoint = function (cv, evt, w, h) {
    var r = cv.getBoundingClientRect();
    return { x: (evt.clientX - r.left) * w / r.width, y: (evt.clientY - r.top) * h / r.height };
  };

  /* ------------------------------------------------------------------
     Colours from CSS variables (re-read when the theme changes)
     ------------------------------------------------------------------ */
  var COLOR_VARS = ['paper', 'surface', 'sunk', 'ink', 'ink-2', 'muted', 'line', 'line-strong',
    'accent', 'accent-soft', 'blue', 'blue-soft', 'green', 'green-soft', 'red', 'red-soft',
    'violet', 'violet-soft', 'gold', 'gold-soft'];
  var colorCache = null;

  /**
   * Current palette as an object of hex strings, e.g. V.colors().accent, V.colors().ink2, V.colors().blueSoft.
   * Keys are camelCased CSS var names. Use for <canvas>; in SVG prefer the CSS classes (s-*, f-*).
   */
  V.colors = function () {
    if (colorCache) return colorCache;
    var cs = getComputedStyle(root), out = {};
    COLOR_VARS.forEach(function (name) {
      var key = name.replace(/-(\w)/g, function (_, c) { return c.toUpperCase(); }).replace(/-?(\d)/, '$1');
      out[key] = cs.getPropertyValue('--' + name).trim();
    });
    out.ink2 = out.ink2 || cs.getPropertyValue('--ink-2').trim();
    out.lineStrong = cs.getPropertyValue('--line-strong').trim();
    colorCache = out;
    return out;
  };

  /** Parse "#rrggbb" or "#rgb" to [r, g, b]. */
  V.hexToRgb = function (hex) {
    hex = (hex || '#000').replace('#', '').trim();
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    var n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  /** Mix two hex colours: t=0 gives a, t=1 gives b. Returns "rgb(r,g,b)". */
  V.mix = function (a, b, t) {
    var A = V.hexToRgb(a), B = V.hexToRgb(b);
    return 'rgb(' + Math.round(V.lerp(A[0], B[0], t)) + ',' + Math.round(V.lerp(A[1], B[1], t)) + ',' + Math.round(V.lerp(A[2], B[2], t)) + ')';
  };

  /** Hex colour with alpha: V.alpha('#c2410c', 0.3) -> "rgba(194,65,12,0.3)". */
  V.alpha = function (hex, a) {
    var c = V.hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  };

  var themeListeners = [];

  /** Register cb() to run after the theme changes (toggle or OS setting). Use it to redraw canvases. */
  V.onTheme = function (cb) { themeListeners.push(cb); };

  function themeChanged() {
    colorCache = null;
    themeListeners.forEach(function (cb) { try { cb(); } catch (e) { if (window.console) console.error(e); } });
  }

  /** Is dark mode currently showing? */
  V.isDark = function () {
    var t = root.getAttribute('data-theme');
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  };

  /** Wire every [data-theme-toggle] button: click flips light/dark and saves the choice. Runs automatically. */
  V.initTheme = function () {
    var btns = V.$$('[data-theme-toggle]');
    function sync() {
      var dark = V.isDark();
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', dark ? 'true' : 'false');
        b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
        b.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var next = V.isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        writeStoredTheme(next);
        sync();
        themeChanged();
      });
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var h = function () { sync(); themeChanged(); };
      if (mq.addEventListener) mq.addEventListener('change', h); else if (mq.addListener) mq.addListener(h);
    }
    sync();
  };
  V.ready(V.initTheme);

  /* ------------------------------------------------------------------
     Controls: sliders, radios, checkboxes
     ------------------------------------------------------------------ */

  /**
   * Bind a range input to an output element and a callback.
   * V.bindSlider('#eta', {out:'#eta-out', fmt: v => V.fmt(v, 2), onInput: v => draw()})
   * Returns {get(), set(v, silent)}. Also keeps the CSS --fill used by the styled track.
   */
  V.bindSlider = function (input, opts) {
    opts = opts || {};
    if (typeof input === 'string') input = V.$(input);
    var out = typeof opts.out === 'string' ? V.$(opts.out) : opts.out;
    var fmt = opts.fmt || function (v) { return V.num(v, 3); };
    function paint() {
      var v = parseFloat(input.value), lo = parseFloat(input.min || 0), hi = parseFloat(input.max || 100);
      input.style.setProperty('--fill', ((v - lo) / (hi - lo) * 100) + '%');
      if (out) out.textContent = fmt(v);
      input.setAttribute('aria-valuetext', fmt(v));
      return v;
    }
    input.addEventListener('input', function () { var v = paint(); if (opts.onInput) opts.onInput(v); });
    paint();
    return {
      el: input,
      get: function () { return parseFloat(input.value); },
      set: function (v, silent) { input.value = v; var x = paint(); if (!silent && opts.onInput) opts.onInput(x); }
    };
  };

  /**
   * Bind a group of radio inputs sharing name=name. onChange(value) fires on change.
   * Returns {get(), set(value, silent)}.
   */
  V.bindRadios = function (name, onChange, scope) {
    var radios = V.$$('input[type="radio"][name="' + name + '"]', scope);
    radios.forEach(function (r) { r.addEventListener('change', function () { if (r.checked && onChange) onChange(r.value); }); });
    return {
      get: function () { var c = radios.filter(function (r) { return r.checked; })[0]; return c ? c.value : null; },
      set: function (v, silent) { radios.forEach(function (r) { r.checked = r.value === String(v); }); if (!silent && onChange) onChange(String(v)); }
    };
  };

  /** Bind a checkbox. onChange(checked). Returns {get(), set(bool, silent)}. */
  V.bindCheck = function (input, onChange) {
    if (typeof input === 'string') input = V.$(input);
    input.addEventListener('change', function () { if (onChange) onChange(input.checked); });
    return {
      get: function () { return input.checked; },
      set: function (b, silent) { input.checked = !!b; if (!silent && onChange) onChange(input.checked); }
    };
  };

  /** Set textContent of an element (by selector or node), only if it changed. */
  V.text = function (el, s) {
    if (typeof el === 'string') el = V.$(el);
    if (el && el.textContent !== String(s)) el.textContent = s;
  };

  /* ------------------------------------------------------------------
     Random numbers (seeded, so pictures are the same on every load)
     ------------------------------------------------------------------ */

  /** Seeded RNG (mulberry32). V.rng(42)() returns a float in [0, 1). */
  V.rng = function (seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Normal sample N(mu, sigma²) using Box-Muller with the given rng (default Math.random). */
  V.gauss = function (rng, mu, sigma) {
    rng = rng || Math.random;
    mu = mu || 0;
    sigma = sigma === undefined ? 1 : sigma;
    var u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  /** Normal density N(x; mu, sigma²). */
  V.normalPdf = function (x, mu, sigma) {
    var z = (x - mu) / sigma;
    return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
  };

  /** Random integer in [lo, hi] inclusive. */
  V.randint = function (rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); };

  /** Shuffle a copy of arr (Fisher-Yates) with rng. */
  V.shuffle = function (arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  /* ------------------------------------------------------------------
     Tiny vector / matrix library (plain arrays; matrices are arrays of rows)
     ------------------------------------------------------------------ */
  var vec = (V.vec = {});
  /** a + b */
  vec.add = function (a, b) { return a.map(function (x, i) { return x + b[i]; }); };
  /** a - b */
  vec.sub = function (a, b) { return a.map(function (x, i) { return x - b[i]; }); };
  /** k * a */
  vec.scale = function (a, k) { return a.map(function (x) { return x * k; }); };
  /** dot product a·b */
  vec.dot = function (a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  /** Euclidean length ‖a‖ */
  vec.norm = function (a) { return Math.sqrt(vec.dot(a, a)); };
  /** distance ‖a - b‖ */
  vec.dist = function (a, b) { return vec.norm(vec.sub(a, b)); };
  /** unit vector a / ‖a‖ (zero vector stays zero) */
  vec.unit = function (a) { var n = vec.norm(a); return n ? vec.scale(a, 1 / n) : a.slice(); };
  /** angle between a and b in radians, in [0, π] */
  vec.angle = function (a, b) { var d = vec.norm(a) * vec.norm(b); return d ? Math.acos(V.clamp(vec.dot(a, b) / d, -1, 1)) : NaN; };
  /** projection of a onto b: (a·b / b·b) b */
  vec.proj = function (a, b) { var bb = vec.dot(b, b); return bb ? vec.scale(b, vec.dot(a, b) / bb) : b.map(function () { return 0; }); };
  /** rotate 2D vector by angle (radians, counter-clockwise) */
  vec.rot = function (a, t) { var c = Math.cos(t), s = Math.sin(t); return [c * a[0] - s * a[1], s * a[0] + c * a[1]]; };
  /** cosine similarity a·b / (‖a‖‖b‖) */
  vec.cos = function (a, b) { var d = vec.norm(a) * vec.norm(b); return d ? vec.dot(a, b) / d : NaN; };

  var mat = (V.mat = {});
  /** r x c matrix of zeros */
  mat.zeros = function (r, c) { var M = []; for (var i = 0; i < r; i++) { M.push([]); for (var j = 0; j < c; j++) M[i].push(0); } return M; };
  /** n x n identity */
  mat.identity = function (n) { var M = mat.zeros(n, n); for (var i = 0; i < n; i++) M[i][i] = 1; return M; };
  /** transpose */
  mat.T = function (A) { return A[0].map(function (_, j) { return A.map(function (row) { return row[j]; }); }); };
  /** matrix product A B */
  mat.mul = function (A, B) {
    var n = A.length, m = B[0].length, k = B.length, C = mat.zeros(n, m);
    for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) { var s = 0; for (var t = 0; t < k; t++) s += A[i][t] * B[t][j]; C[i][j] = s; }
    return C;
  };
  /** matrix times vector A v */
  mat.mulVec = function (A, v) { return A.map(function (row) { return vec.dot(row, v); }); };
  /** determinant of 2x2 */
  mat.det2 = function (A) { return A[0][0] * A[1][1] - A[0][1] * A[1][0]; };
  /** inverse of 2x2 (null if singular) */
  mat.inv2 = function (A) {
    var d = mat.det2(A);
    if (Math.abs(d) < 1e-12) return null;
    return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]];
  };
  /**
   * Eigen-decomposition of a real 2x2 matrix.
   * Returns {real:true, values:[l1,l2] (l1 >= l2), vectors:[v1,v2] unit} or {real:false, re, im} for complex pairs.
   */
  mat.eig2 = function (A) {
    var a = A[0][0], b = A[0][1], c = A[1][0], d = A[1][1];
    var tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
    if (disc < -1e-12) return { real: false, re: tr / 2, im: Math.sqrt(-disc) };
    var s = Math.sqrt(Math.max(disc, 0));
    var l1 = tr / 2 + s, l2 = tr / 2 - s;
    function evec(l) {
      var v;
      if (Math.abs(b) > 1e-12) v = [b, l - a];
      else if (Math.abs(c) > 1e-12) v = [l - d, c];
      else v = Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1];
      return vec.unit(v);
    }
    var v1 = evec(l1), v2 = evec(l2);
    if (Math.abs(l1 - l2) < 1e-12 && Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12) { v1 = [1, 0]; v2 = [0, 1]; }
    return { real: true, values: [l1, l2], vectors: [v1, v2] };
  };
  /** Solve A x = b by Gaussian elimination with partial pivoting (null if singular). */
  mat.solve = function (A, b) {
    var n = A.length, M = A.map(function (row, i) { return row.concat([b[i]]); });
    for (var col = 0; col < n; col++) {
      var piv = col;
      for (var r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (Math.abs(M[piv][col]) < 1e-12) return null;
      var tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === col) continue;
        var f = M[r2][col] / M[col][col];
        for (var k = col; k <= n; k++) M[r2][k] -= f * M[col][k];
      }
    }
    return M.map(function (row, i) { return row[n] / row[i]; });
  };
  /** Least squares: θ solving (XᵀX) θ = Xᵀy. X is n x d (include a column of 1s for an intercept). */
  mat.lstsq = function (X, y) {
    var Xt = mat.T(X);
    return mat.solve(mat.mul(Xt, X), mat.mulVec(Xt, y));
  };
  /** 2x2 covariance matrix of points [[x,y],...]; sample=true divides by n-1 (default), else by n. */
  mat.cov2 = function (pts, sample) {
    if (sample === undefined) sample = true;
    var n = pts.length, mx = 0, my = 0, i;
    for (i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; }
    mx /= n; my /= n;
    var sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < n; i++) { var dx = pts[i][0] - mx, dy = pts[i][1] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    var den = sample ? n - 1 : n;
    return [[sxx / den, sxy / den], [sxy / den, syy / den]];
  };

  /* ------------------------------------------------------------------
     Animation
     ------------------------------------------------------------------ */

  /** True when the reader asked the OS for reduced motion. */
  V.reducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /**
   * requestAnimationFrame loop. fn(dtSeconds, totalSeconds) runs every frame; return false to stop.
   * Returns {start(), stop(), toggle(), running()}. onStop(cb) sets a callback for when it stops.
   */
  V.loop = function (fn) {
    var id = null, last = 0, total = 0, stopCb = null;
    function frame(ts) {
      var dt = last ? Math.min((ts - last) / 1000, 0.1) : 0;
      last = ts; total += dt;
      if (fn(dt, total) === false) { id = null; last = 0; if (stopCb) stopCb(); return; }
      id = requestAnimationFrame(frame);
    }
    var api = {
      start: function () { if (id === null) { last = 0; id = requestAnimationFrame(frame); } return api; },
      stop: function () { if (id !== null) { cancelAnimationFrame(id); id = null; last = 0; if (stopCb) stopCb(); } return api; },
      toggle: function () { return id === null ? api.start() : api.stop(); },
      running: function () { return id !== null; },
      onStop: function (cb) { stopCb = cb; return api; }
    };
    return api;
  };

  /**
   * Call step() every `interval` seconds while running (a ticking clock for "Run" buttons).
   * step() returns false to stop. Returns the same API as V.loop.
   */
  V.ticker = function (step, interval) {
    var acc = 0;
    return V.loop(function (dt) {
      acc += dt;
      while (acc >= interval) { acc -= interval; if (step() === false) return false; }
      return true;
    });
  };

  /** Debounce: fn runs once, ms after the last call. */
  V.debounce = function (fn, ms) {
    var t = null;
    return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms || 100); };
  };

  /* ==================================================================
     Go deeper
     Helpers for the "Go deeper" section. Additive: nothing above uses them.
     ================================================================== */

  /**
   * Worked-example stepper: reveal a worked example one line per click.
   *
   *   V.stepper(root, steps?, opts?)
   *
   * root   element or selector of a .stepper block.
   * steps  optional array of {work, why} HTML strings. If given, the
   *        <ol class="stepper-steps"> is (re)built from it. If omitted or null,
   *        the <li> items already in the markup are used (preferred: the page
   *        then reads fine with JavaScript off, with every step visible).
   *        You may also call V.stepper(root, opts).
   * opts   {onStep(i, api), start = 1, hint = true}
   *        onStep runs with i = index (0-based) of the newest visible step,
   *        after every change and once at start. Redraw the step figure there.
   *
   * Builds the control bar (counter, Back, Next, Show all, Reset) unless the
   * root already has a .stepper-bar. Keyboard: the buttons are ordinary buttons;
   * with focus anywhere inside the stepper, ArrowRight = next,
   * ArrowLeft = back, Home = reset, End = show all.
   * The newest step is read out through an aria-live region.
   *
   * Returns {next(), back(), all(), reset(), go(n), shown(), count, el};
   * shown() = how many steps are visible (1..count).
   */
  V.stepper = function (root, steps, opts) {
    if (typeof root === 'string') root = V.$(root);
    if (!root) return null;
    if (steps && !Array.isArray(steps)) { opts = steps; steps = null; }
    opts = opts || {};
    if (!root.getAttribute('role')) root.setAttribute('role', 'group');
    var list = V.$('.stepper-steps', root);
    if (!list) list = V.el('ol', { 'class': 'stepper-steps' }, V.$('.stepper-body', root) || root);
    if (steps) {
      V.clear(list);
      steps.forEach(function (st) {
        var li = V.el('li', null, list);
        V.el('div', { 'class': 'step-work', html: st.work || '' }, li);
        if (st.why) V.el('p', { 'class': 'step-why', html: st.why }, li);
      });
    }
    var items = Array.prototype.filter.call(list.children, function (c) { return c.tagName === 'LI'; });
    var n = items.length;
    if (V.$('.stepper-fig', root)) root.classList.add('has-fig');

    var bar = V.$('.stepper-bar', root);
    if (!bar) {
      bar = V.el('div', { 'class': 'stepper-bar' }, root);
      V.el('span', { 'class': 'stepper-count' }, bar);
      var row = V.el('div', { 'class': 'btn-row' }, bar);
      V.el('button', { 'class': 'btn', type: 'button', 'data-step': 'back', text: '← Back' }, row);
      V.el('button', { 'class': 'btn primary', type: 'button', 'data-step': 'next', text: 'Next step →' }, row);
      V.el('button', { 'class': 'btn', type: 'button', 'data-step': 'all', text: 'Show all' }, row);
      V.el('button', { 'class': 'btn', type: 'button', 'data-step': 'reset', text: 'Reset' }, row);
      if (opts.hint !== false) V.el('p', { 'class': 'stepper-hint', text: 'Tip: with focus inside this box, the arrow keys also step.' }, bar);
    }
    var countEl = V.$('.stepper-count', bar);
    var live = V.$('.stepper-live', root);
    if (!live) live = V.el('p', { 'class': 'stepper-live visually-hidden', 'aria-live': 'polite' }, root);
    var btn = {};
    V.$$('[data-step]', bar).forEach(function (b) { btn[b.getAttribute('data-step')] = b; });

    var k = 0;
    var api = { count: n, el: root };
    function render(announce) {
      items.forEach(function (li, i) {
        li.classList.toggle('is-hidden', i >= k);
        li.classList.toggle('is-current', i === k - 1);
        li.classList.toggle('is-past', i < k - 1);
        if (i === k - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      if (countEl) countEl.textContent = 'Step ' + k + ' of ' + n;
      if (btn.back) btn.back.disabled = k <= 1;
      if (btn.next) btn.next.disabled = k >= n;
      if (btn.all) btn.all.disabled = k >= n;
      if (btn.reset) btn.reset.disabled = k <= 1;
      if (announce && items[k - 1]) live.textContent = 'Step ' + k + ' of ' + n + '. ' + items[k - 1].textContent.replace(/\s+/g, ' ').trim();
      if (opts.onStep) opts.onStep(k - 1, api);
    }
    api.go = function (m, quiet) {
      var before = document.activeElement;
      k = V.clamp(Math.round(m), 1, Math.max(n, 1));
      render(!quiet);
      // a button that just became disabled loses focus: keep focus inside the stepper
      if (before && before.disabled && root.contains(before)) {
        var alt = (btn.next && !btn.next.disabled) ? btn.next : btn.back;
        if (alt && !alt.disabled) alt.focus();
      }
      return api;
    };
    api.next = function () { return api.go(k + 1); };
    api.back = function () { return api.go(k - 1); };
    api.all = function () { return api.go(n); };
    api.reset = function () { return api.go(1); };
    api.shown = function () { return k; };

    if (btn.next) btn.next.addEventListener('click', api.next);
    if (btn.back) btn.back.addEventListener('click', api.back);
    if (btn.all) btn.all.addEventListener('click', api.all);
    if (btn.reset) btn.reset.addEventListener('click', api.reset);
    root.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(tag) || e.altKey || e.ctrlKey || e.metaKey) return;
      var key = e.key;
      if (key === 'ArrowRight') api.next();
      else if (key === 'ArrowLeft') api.back();
      else if (key === 'Home') api.reset();
      else if (key === 'End') api.all();
      else return;
      e.preventDefault();
    });

    root.classList.add('is-ready');
    api.go(opts.start || 1, true);
    return api;
  };

  /** Steppers with no figure need no page code: mark them <div class="stepper" data-auto>. */
  V.ready(function () {
    V.$$('.stepper[data-auto]').forEach(function (el) { V.stepper(el); });
  });
})();
