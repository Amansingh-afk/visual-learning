/* =====================================================================
   Visual notes: System design helpers (global SD)
   Classic script, no modules, no network: works from file://.
   Load in <head> AFTER viz.js:  <script src="../assets/sd.js"></script>
   Everything below runs by itself on DOMContentLoaded:
     - code blocks (figure.sd-code): syntax highlight, Copy button, collapse
     - diagrams (svg.sd-diagram): arrow / UML markers
     - steppers (figure[data-stepper]): build-up controls
     - [data-goto="figId:3"] buttons jump a stepper to a step
     - nav.timebar: highlights the phase you are reading
     - .sd-follows: "Expand all" button
     - .sd-summary[data-timer]: 60-second rehearsal timer
   Page scripts may call SD.classBox / SD.relate to draw UML class diagrams.
   ===================================================================== */
(function (root) {
  'use strict';

  var SD = {};
  var NS = 'http://www.w3.org/2000/svg';
  var uidN = 0;

  // Mark JS as on as early as possible, so stepper text does not flash.
  document.documentElement.classList.add('sd-js');

  /* ---------- tiny DOM helpers ---------- */
  function uid(p) { uidN += 1; return (p || 'sd') + '-' + uidN; }
  function $(s, p) { return (p || document).querySelector(s); }
  function $$(s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
  function setAttrs(el, attrs) {
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    });
    return el;
  }
  function svgEl(tag, attrs, parent) {
    var el = setAttrs(document.createElementNS(NS, tag), attrs);
    if (parent) parent.appendChild(el);
    return el;
  }
  function htmlEl(tag, attrs, parent) {
    var el = setAttrs(document.createElement(tag), attrs);
    if (parent) parent.appendChild(el);
    return el;
  }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function words(s) { var o = {}; s.split(/\s+/).forEach(function (w) { if (w) o[w] = true; }); return o; }

  SD.uid = uid;
  SD.ready = ready;
  SD.svgEl = svgEl;

  /* =====================================================================
     1. Syntax highlighter (Python, SQL, JSON, HTTP, bash)
     ===================================================================== */
  var PY_KW = words('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case');
  var PY_BI = words('print len range enumerate zip map filter sorted reversed min max sum abs any all isinstance issubclass super property staticmethod classmethod int float str bool bytes list dict set tuple frozenset object iter next open repr hash id getattr setattr hasattr divmod round format callable vars');
  var SQL_KW = words('SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX UNIQUE PRIMARY KEY FOREIGN REFERENCES NOT NULL DEFAULT ON CONFLICT DO NOTHING RETURNING AND OR IN IS AS JOIN LEFT RIGHT INNER OUTER FULL CROSS GROUP BY ORDER LIMIT OFFSET HAVING BEGIN COMMIT ROLLBACK TRANSACTION START FOR SKIP LOCKED NOWAIT CHECK CONSTRAINT ALTER ADD DROP IF EXISTS CASCADE WITH PARTITION PARTITIONS RANGE HASH LIST USING ASC DESC DISTINCT CASE WHEN THEN ELSE END BETWEEN LIKE ISOLATION LEVEL SERIALIZABLE READ COMMITTED REPEATABLE UNCOMMITTED INCLUDE GENERATED ALWAYS IDENTITY OVER UNION ALL EXCLUDE INTERVAL TRUE FALSE VIEW MATERIALIZED TRIGGER EXPLAIN ANALYZE TTL OF COLUMN RENAME TO SHARE MODE CLUSTERING COMPACT STORAGE KEYSPACE');
  var SQL_TYPE = words('INT INTEGER BIGINT SMALLINT TINYINT SERIAL BIGSERIAL TEXT VARCHAR CHAR BOOLEAN BOOL TIMESTAMP TIMESTAMPTZ DATE TIME NUMERIC DECIMAL UUID JSONB JSON BYTEA BLOB REAL DOUBLE PRECISION FLOAT MONEY INET');
  var SQL_FN = words('COUNT SUM MIN MAX AVG NOW COALESCE GREATEST LEAST LOWER UPPER LENGTH SUBSTRING EXTRACT DATE_TRUNC GEN_RANDOM_UUID CURRENT_TIMESTAMP ROW_NUMBER');

  // Each language: list of [regex source (no capture groups!), class or classifier fn], flags.
  var LANGS = {
    python: {
      flags: 'g',
      rules: [
        ['#[^\\n]*', 'tk-com'],
        ['(?:[rRbBuUfF]{1,2})?(?:"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\')', 'tk-str'],
        ['(?:[rRbBuUfF]{1,2})?(?:"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')', 'tk-str'],
        ['@[A-Za-z_][\\w.]*', 'tk-dec'],
        ['\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\\d[\\d_]*\\.?\\d*(?:[eE][+-]?\\d+)?j?)\\b', 'tk-num'],
        ['[A-Za-z_]\\w*', function (w, st) {
          var prev = st.prev; st.prev = w;
          if (prev === 'def') return 'tk-fn';
          if (prev === 'class') return 'tk-type';
          if (PY_KW[w]) return 'tk-kw';
          if (w === 'self' || w === 'cls') return 'tk-self';
          if (PY_BI[w]) return 'tk-bi';
          if (/^[A-Z]/.test(w)) return 'tk-type';
          return '';
        }]
      ]
    },
    sql: {
      flags: 'g',
      rules: [
        ['--[^\\n]*', 'tk-com'],
        ['/\\*[\\s\\S]*?\\*/', 'tk-com'],
        ['\'(?:\'\'|[^\'])*\'', 'tk-str'],
        ['"[^"\\n]*"', ''],
        ['\\b\\d+(?:\\.\\d+)?\\b', 'tk-num'],
        ['[A-Za-z_][\\w$]*', function (w) {
          var u = w.toUpperCase();
          if (SQL_KW[u]) return 'tk-kw';
          if (SQL_TYPE[u]) return 'tk-type';
          if (SQL_FN[u]) return 'tk-fn';
          return '';
        }]
      ]
    },
    json: {
      flags: 'g',
      rules: [
        ['(?<![:\\w/])//[^\\n]*', 'tk-com'],   // not the // in https://
        ['"(?:\\\\.|[^"\\\\])*"(?=\\s*:)', 'tk-key'],
        ['"(?:\\\\.|[^"\\\\])*"', 'tk-str'],
        ['-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b', 'tk-num'],
        ['\\b(?:true|false|null)\\b', 'tk-lit']
      ]
    },
    http: {
      flags: 'gm',
      rules: [
        ['^#[^\\n]*', 'tk-com'],
        ['(?<![:\\w/])//[^\\n]*', 'tk-com'],   // not the // in https://
        ['^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\\b', 'tk-kw'],
        ['^HTTP/\\d(?:\\.\\d)?', 'tk-kw'],
        ['^[A-Za-z][A-Za-z0-9-]*(?=:\\s)', 'tk-key'],
        ['"(?:\\\\.|[^"\\\\])*"(?=\\s*:)', 'tk-key'],
        ['"(?:\\\\.|[^"\\\\])*"', 'tk-str'],
        ['\\b\\d+(?:\\.\\d+)?\\b', 'tk-num'],
        ['\\b(?:true|false|null)\\b', 'tk-lit']
      ]
    },
    bash: {
      flags: 'gm',
      rules: [
        ['#[^\\n]*', 'tk-com'],
        ['"(?:\\\\.|[^"\\\\])*"|\'[^\']*\'', 'tk-str'],
        ['^\\$', 'tk-muted'],
        ['\\s--?[A-Za-z][\\w-]*', 'tk-kw']
      ]
    }
  };
  LANGS.py = LANGS.python;
  LANGS.shell = LANGS.bash;

  function render(src, L) {
    var re = new RegExp(L.rules.map(function (r) { return '(' + r[0] + ')'; }).join('|'), L.flags);
    var out = '', last = 0, m, st = { prev: null };
    while ((m = re.exec(src)) !== null) {
      if (m[0].length === 0) { re.lastIndex += 1; continue; }
      if (m.index > last) out += esc(src.slice(last, m.index));
      var i = 1; while (m[i] === undefined) i += 1;
      var cls = L.rules[i - 1][1];
      if (typeof cls === 'function') cls = cls(m[0], st);
      else if (/\S/.test(m[0])) st.prev = null;
      out += cls ? '<span class="' + cls + '">' + esc(m[0]) + '</span>' : esc(m[0]);
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }

  /** Highlight one <code> element. lang: python | sql | json | http | bash | text. */
  SD.highlight = function (code, lang) {
    if (!code || code.getAttribute('data-hl')) return;
    var src = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');
    var L = LANGS[lang];
    code.setAttribute('data-hl', lang || 'text');
    if (!L) { code.textContent = src; return; }
    code.innerHTML = render(src, L);
  };
  SD.highlightString = function (src, lang) { return LANGS[lang] ? render(src, LANGS[lang]) : esc(src); };

  /* ---------- copy to clipboard (works on file:// with fallback) ---------- */
  function fallbackCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  SD.copyText = function (t, done) {
    done = done || function () {};
    try {
      if (navigator.clipboard && root.isSecureContext) {
        navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(fallbackCopy(t)); });
        return;
      }
    } catch (e) { /* fall through */ }
    done(fallbackCopy(t));
  };

  /* ---------- code figure enhancement ---------- */
  var LANG_NAME = { python: 'Python', py: 'Python', sql: 'SQL', json: 'JSON', http: 'HTTP', bash: 'Shell', shell: 'Shell', text: 'Text' };
  SD.enhanceCode = function (fig) {
    if (fig._sdCode) return; fig._sdCode = true;
    var code = $('pre > code', fig); if (!code) return;   // not a <code> inside the caption
    var lang = fig.getAttribute('data-lang') || ((code.className.match(/lang-(\w+)/) || [])[1]) || 'text';
    SD.highlight(code, lang);
    var pre = code.parentNode;
    if (!pre.id) pre.id = uid('code');
    pre.setAttribute('tabindex', '0');   // scrollable region must be keyboard reachable

    var cap = null;
    for (var c = fig.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === 'FIGCAPTION') { cap = c; break; }
    if (!cap) { cap = document.createElement('figcaption'); fig.insertBefore(cap, fig.firstChild); }
    var name = $('.sd-code-name', cap);
    if (!name) {
      name = htmlEl('span', { 'class': 'sd-code-name' });
      while (cap.firstChild) name.appendChild(cap.firstChild);
      cap.appendChild(name);
    }
    if (!name.textContent.trim()) name.textContent = LANG_NAME[lang] || lang;
    pre.setAttribute('aria-label', (name.textContent.trim() || 'Code') + ' (' + (LANG_NAME[lang] || lang) + ')');
    htmlEl('span', { 'class': 'sd-code-lang', text: LANG_NAME[lang] || lang, 'aria-hidden': 'true' }, cap);
    var btn = htmlEl('button', { type: 'button', 'class': 'sd-copy', text: 'Copy', 'aria-label': 'Copy code: ' + name.textContent.trim() }, cap);
    var live = htmlEl('span', { 'class': 'visually-hidden', 'aria-live': 'polite' }, cap);
    var timer = null;
    btn.addEventListener('click', function () {
      SD.copyText(code.textContent, function (ok) {
        btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        btn.classList.toggle('ok', ok);
        live.textContent = ok ? 'Code copied to clipboard' : 'Copy failed. Select the code and press Control C.';
        if (!ok) { var r = document.createRange(); r.selectNodeContents(code); var s = root.getSelection(); s.removeAllRanges(); s.addRange(r); }
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('ok'); live.textContent = ''; }, 1800);
      });
    });

    if (fig.hasAttribute('data-collapse')) {
      var limit = parseInt(fig.getAttribute('data-collapse'), 10) || 30;
      var n = code.textContent.split('\n').length;
      if (n > limit) {
        fig.classList.add('collapsed');
        var row = htmlEl('div', { 'class': 'sd-more-row' }, fig);
        var more = htmlEl('button', { type: 'button', 'class': 'sd-more', 'aria-expanded': 'false', 'aria-controls': pre.id, text: 'Show all ' + n + ' lines' }, row);
        more.addEventListener('click', function () {
          var open = fig.classList.toggle('collapsed') === false;
          more.setAttribute('aria-expanded', String(open));
          more.textContent = open ? 'Show less' : 'Show all ' + n + ' lines';
          if (!open) fig.scrollIntoView({ block: 'nearest' });
        });
      }
    }
  };

  /* =====================================================================
     2. Diagram markers (arrows, UML heads)
     ===================================================================== */
  function marker(defs, id, vb, refX, refY, w, h, d, cls) {
    var m = svgEl('marker', { id: id, viewBox: vb, refX: refX, refY: refY, markerWidth: w, markerHeight: h, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, defs);
    svgEl('path', { d: d, 'class': cls }, m);
    return 'url(#' + id + ')';
  }
  /** Create (once per svg) the marker set and return { arrow, arrowAccent, arrowRed, tri, diamond, diamondHollow, open } as url(#id) strings. */
  SD.markers = function (svg) {
    if (svg._sdm) return svg._sdm;
    var defs = $('defs', svg);
    if (!defs) { defs = svgEl('defs', {}); svg.insertBefore(defs, svg.firstChild); }
    var id = uid('sdm');
    var A = 'M0 0.8 L10 5 L0 9.2 Z';
    svg._sdm = {
      arrow: marker(defs, id + '-a', '0 0 10 10', 9.6, 5, 8, 8, A, 'sd-mk-ink'),
      arrowAccent: marker(defs, id + '-aa', '0 0 10 10', 9.6, 5, 9, 9, A, 'sd-mk-accent'),
      arrowRed: marker(defs, id + '-ar', '0 0 10 10', 9.6, 5, 8, 8, A, 'sd-mk-red'),
      tri: marker(defs, id + '-t', '-1 -1 14 14', 12, 6, 14, 14, 'M0 0 L12 6 L0 12 Z', 'sd-mk-hollow'),
      diamond: marker(defs, id + '-d', '-1 -1 18 12', 16, 5, 18, 12, 'M0 5 L8 0 L16 5 L8 10 Z', 'sd-mk-ink'),
      diamondHollow: marker(defs, id + '-dh', '-1 -1 18 12', 16, 5, 18, 12, 'M0 5 L8 0 L16 5 L8 10 Z', 'sd-mk-hollow'),
      open: marker(defs, id + '-o', '-1 -1 12 12', 10, 5, 11, 11, 'M0 0 L10 5 L0 10', 'sd-mk-open')
    };
    return svg._sdm;
  };
  function decorateOne(svg, p) {
    var m = SD.markers(svg), cl = p.classList;
    if (cl.contains('sd-arrow')) {
      if (cl.contains('nohead') || p.hasAttribute('marker-end')) return;
      var k = cl.contains('focal') ? m.arrowAccent : cl.contains('bad') ? m.arrowRed : m.arrow;
      p.setAttribute('marker-end', k);
      if (cl.contains('both')) p.setAttribute('marker-start', k);
    } else if (cl.contains('sd-rel')) {
      if (p.hasAttribute('marker-end') || p.hasAttribute('marker-start')) return;
      if (cl.contains('inherit') || cl.contains('implement')) p.setAttribute('marker-end', m.tri);
      else if (cl.contains('compose')) p.setAttribute('marker-start', m.diamond);
      else if (cl.contains('aggregate')) p.setAttribute('marker-start', m.diamondHollow);
      else if (!cl.contains('plain')) p.setAttribute('marker-end', m.open);
    }
  }
  /** Add markers to every .sd-arrow and .sd-rel inside svg (idempotent). */
  SD.decorate = function (svg) { $$('.sd-arrow, .sd-rel', svg).forEach(function (p) { decorateOne(svg, p); }); };

  /* =====================================================================
     3. UML class boxes and relations
     ===================================================================== */
  var STEREO = { 'interface': '«interface»', 'abstract': '«abstract»', 'enum': '«enumeration»' };
  /**
   * Draw a class box.
   * o = { x, y, w, name, kind: 'interface'|'abstract'|'enum'|undefined, stereo, fields:[], methods:[],
   *       focal:bool, step:n, parent:<g>, lineH:16 }
   * Returns a box { g, x, y, w, h, cx, cy, anchor(side, t) } where side is top|bottom|left|right and t in [0,1].
   */
  SD.classBox = function (svg, o) {
    var LH = o.lineH || 16, PAD = 7;
    var stereo = o.stereo || STEREO[o.kind] || '';
    var headH = stereo ? 38 : 26;
    var fields = o.fields || [], methods = o.methods || null;
    var fH = fields.length ? fields.length * LH + PAD * 2 - 2 : 10;
    var mH = methods ? (methods.length ? methods.length * LH + PAD * 2 - 2 : 10) : 0;
    var h = headH + fH + mH, w = o.w || 180;
    var cls = 'sd-class' + (o.kind ? ' ' + o.kind : '') + (o.focal ? ' focal' : '');
    var g = svgEl('g', { 'class': cls, transform: 'translate(' + o.x + ' ' + o.y + ')', 'data-step': o.step || null }, o.parent || svg);
    svgEl('rect', { 'class': 'box', x: 0, y: 0, width: w, height: h, rx: 4 }, g);
    svgEl('rect', { 'class': 'head', x: 1, y: 1, width: w - 2, height: headH - 1, rx: 3 }, g);
    if (stereo) svgEl('text', { 'class': 'sd-cstereo', x: w / 2, y: 14, text: stereo }, g);
    svgEl('text', { 'class': 'sd-cname', x: w / 2, y: stereo ? 30 : 17, text: o.name }, g);
    svgEl('line', { x1: 0, y1: headH, x2: w, y2: headH }, g);
    fields.forEach(function (f, i) { svgEl('text', { 'class': 'sd-cmember', x: 8, y: headH + PAD + 10 + i * LH, text: f }, g); });
    if (methods) {
      svgEl('line', { x1: 0, y1: headH + fH, x2: w, y2: headH + fH }, g);
      methods.forEach(function (f, i) { svgEl('text', { 'class': 'sd-cmember', x: 8, y: headH + fH + PAD + 10 + i * LH, text: f }, g); });
    }
    var box = { g: g, x: o.x, y: o.y, w: w, h: h, cx: o.x + w / 2, cy: o.y + h / 2 };
    box.anchor = function (side, t) {
      t = (t === undefined) ? 0.5 : t;
      if (side === 'top') return { x: box.x + w * t, y: box.y };
      if (side === 'bottom') return { x: box.x + w * t, y: box.y + h };
      if (side === 'left') return { x: box.x, y: box.y + h * t };
      return { x: box.x + w, y: box.y + h * t };
    };
    return box;
  };
  function autoSide(a, b) {
    var dx = b.cx - a.cx, dy = b.cy - a.cy;
    if (Math.abs(dy) * 1.2 > Math.abs(dx)) return dy > 0 ? 'bottom' : 'top';
    return dx > 0 ? 'right' : 'left';
  }
  function anchorOf(b, side, t, other) {
    if (!b.anchor) return { x: b.x, y: b.y };
    return b.anchor(side || autoSide(b, other.cx !== undefined ? other : { cx: other.x, cy: other.y }), t);
  }
  /**
   * Draw a UML relation between two boxes (or {x,y} points).
   * o = { kind: 'inherit'|'implement'|'compose'|'aggregate'|'assoc'|'depend', from, to (sides), ft, tt (0..1 along side),
   *       elbow: 'h'|'v', via: [[x,y],...], label, m1, m2 (multiplicities at a / b end), step, parent }
   * Conventions: inherit/implement: a = child, b = parent (hollow triangle at b).
   *              compose/aggregate: a = whole/owner (diamond at a), b = part.
   *              assoc/depend: open arrow at b.
   */
  SD.relate = function (svg, a, b, o) {
    o = o || {};
    var kind = o.kind || 'assoc';
    var pa = anchorOf(a, o.from, o.ft, b), pb = anchorOf(b, o.to, o.tt, a);
    var pts = [[pa.x, pa.y]];
    if (o.via) pts = pts.concat(o.via);
    else if (o.elbow === 'v') { var my = (pa.y + pb.y) / 2; pts.push([pa.x, my], [pb.x, my]); }
    else if (o.elbow === 'h') { var mx = (pa.x + pb.x) / 2; pts.push([mx, pa.y], [mx, pb.y]); }
    pts.push([pb.x, pb.y]);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + (+p[0]).toFixed(1) + ' ' + (+p[1]).toFixed(1); }).join(' ');
    var parent = o.parent || svg;
    var g = svgEl('g', { 'data-step': o.step || null }, parent);
    var path = svgEl('path', { 'class': 'sd-rel ' + kind, d: d }, g);
    decorateOne(svg, path);
    if (o.label) {
      var mid = Math.floor((pts.length - 1) / 2), p1 = pts[mid], p2 = pts[mid + 1];
      var vert = Math.abs(p2[1] - p1[1]) > Math.abs(p2[0] - p1[0]);   // vertical segment: label beside it
      svgEl('text', { 'class': 'sd-elabel ' + (vert ? 'start' : 'mid'), x: (p1[0] + p2[0]) / 2 + (vert ? 6 : 0), y: (p1[1] + p2[1]) / 2 + (vert ? 4 : -5), text: o.label }, g);
    }
    function mult(txt, p, q) {
      var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      svgEl('text', { 'class': 'sd-mult', x: p[0] + dx / L * 14 + (Math.abs(dy) > Math.abs(dx) ? 6 : 0), y: p[1] + dy / L * 14 + (Math.abs(dy) > Math.abs(dx) ? 4 : -5), text: txt }, g);
    }
    if (o.m1) mult(o.m1, pts[0], pts[1]);
    if (o.m2) mult(o.m2, pts[pts.length - 1], pts[pts.length - 2]);
    return g;
  };

  /* =====================================================================
     4. Build-up stepper
     Markup: <figure class="sd-fig" data-stepper id="arch"> ... <svg class="sd-diagram">
               <g data-step="1">..</g> <g data-step="2">..</g> <g data-only="3">..</g> </svg>
               <ol class="sd-steptext"><li data-title="Clients">..</li>..</ol></figure>
     data-step="n": visible from step n on.   data-only="n" or "2,3": visible only at those steps.
     data-start="n" on the figure: first step shown (default 1).
     ===================================================================== */
  SD.stepper = function (fig) {
    if (!fig) return null;
    if (fig._sd) return fig._sd;
    var svg = $('svg', fig);
    var items = $$('[data-step], [data-only]', svg || fig).filter(function (el) { return el.tagName !== 'LI'; });
    var texts = $$('ol.sd-steptext > li', fig);
    var n = texts.length;
    items.forEach(function (el) {
      var s = parseInt(el.getAttribute('data-step'), 10);
      if (s > n) n = s;
      (el.getAttribute('data-only') || '').split(',').forEach(function (v) { var k = parseInt(v, 10); if (k > n) n = k; });
    });
    if (n < 2) return null;
    var cur = 0;
    var bar = htmlEl('div', { 'class': 'sd-stepbar', role: 'group', 'aria-label': 'Build the diagram step by step' });
    var back = htmlEl('button', { type: 'button', 'class': 'btn small', text: '← Back' }, bar);
    var next = htmlEl('button', { type: 'button', 'class': 'btn small primary', text: 'Next →' }, bar);
    var all = htmlEl('button', { type: 'button', 'class': 'btn small', text: 'Show all' }, bar);
    var status = htmlEl('span', { 'class': 'sd-step-status', 'aria-live': 'polite' }, bar);
    var dots = htmlEl('span', { 'class': 'sd-dots' }, bar);
    var dotBtns = [];
    for (var i = 1; i <= n; i += 1) {
      (function (k) {
        var t = texts[k - 1];
        var title = t ? (t.getAttribute('data-title') || ($('b, strong', t) || t).textContent) : '';
        dotBtns.push(htmlEl('button', { type: 'button', text: String(k), 'aria-label': 'Step ' + k + (title ? ': ' + title.trim() : '') }, dots));
        dotBtns[k - 1].addEventListener('click', function () { api.go(k); });
      })(i);
    }
    var anchor = $('.sd-canvas', fig) || svg;
    if (anchor && anchor.parentNode === fig) fig.insertBefore(bar, anchor);
    else fig.insertBefore(bar, fig.firstChild);

    function visibleAt(el, k) {
      var only = el.getAttribute('data-only');
      if (only) return only.split(',').map(function (v) { return parseInt(v, 10); }).indexOf(k) >= 0;
      return parseInt(el.getAttribute('data-step'), 10) <= k;
    }
    var api = {
      count: n,
      get current() { return cur; },
      go: function (k) {
        k = Math.max(1, Math.min(n, k | 0));
        var first = cur === 0;
        items.forEach(function (el) {
          var show = visibleAt(el, k), wasOff = el.classList.contains('sd-off');
          el.classList.toggle('sd-off', !show);
          if (show) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
          if (show && wasOff && !first) {
            el.classList.remove('sd-in'); void el.getBoundingClientRect(); el.classList.add('sd-in');
          }
        });
        texts.forEach(function (t, j) {
          t.classList.toggle('past', j + 1 < k);
          t.classList.toggle('now', j + 1 === k);
          t.classList.toggle('future', j + 1 > k);
        });
        dotBtns.forEach(function (b, j) {
          if (j + 1 === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
          b.classList.toggle('done', j + 1 < k);
        });
        back.disabled = k <= 1; next.disabled = k >= n;
        var t = texts[k - 1];
        var title = t ? (t.getAttribute('data-title') || ($('b, strong', t) || t).textContent).trim() : '';
        status.innerHTML = 'Step <b>' + k + '</b> of ' + n + (title ? ': ' + esc(title) : '');
        cur = k;
        return api;
      },
      next: function () { return api.go(cur + 1); },
      prev: function () { return api.go(cur - 1); },
      all: function () { return api.go(n); }
    };
    back.addEventListener('click', api.prev);
    next.addEventListener('click', api.next);
    all.addEventListener('click', api.all);
    fig.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') { api.next(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { api.prev(); e.preventDefault(); }
    });
    fig._sd = api;
    api.go(parseInt(fig.getAttribute('data-start'), 10) || 1);
    return api;
  };

  /* =====================================================================
     5. Time-budget bar, follow-ups, rehearsal timer
     ===================================================================== */
  SD.timebar = function (bar) {
    var links = $$('a[href^="#"]', bar), targets = [];
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) targets.push({ a: a, t: t }); });
    if (!targets.length) return;
    var ticking = false, last = null;
    function update() {
      ticking = false;
      var y = root.innerHeight * 0.35, cur = null;
      targets.forEach(function (o) { if (o.t.getBoundingClientRect().top <= y) cur = o; });
      if (cur === last) return;
      if (last) last.a.removeAttribute('aria-current');
      if (cur) cur.a.setAttribute('aria-current', 'location');
      last = cur;
    }
    root.addEventListener('scroll', function () { if (!ticking) { ticking = true; root.requestAnimationFrame(update); } }, { passive: true });
    update();
  };

  SD.follows = function (box) {
    var ds = $$('details', box);
    if (ds.length < 2) return;
    var tools = htmlEl('div', { 'class': 'sd-follow-tools' });
    var b = htmlEl('button', { type: 'button', 'class': 'btn small', text: 'Expand all' }, tools);
    box.parentNode.insertBefore(tools, box);
    function sync() { var allOpen = ds.every(function (d) { return d.open; }); b.textContent = allOpen ? 'Collapse all' : 'Expand all'; }
    b.addEventListener('click', function () { var open = !ds.every(function (d) { return d.open; }); ds.forEach(function (d) { d.open = open; }); sync(); });
    ds.forEach(function (d) { d.addEventListener('toggle', sync); });
  };

  SD.timer = function (box) {
    var secs = parseInt(box.getAttribute('data-timer'), 10) || 60;
    var row = htmlEl('div', { 'class': 'sd-timer' });
    var btn = htmlEl('button', { type: 'button', 'class': 'btn small primary', text: 'Rehearse aloud: start ' + secs + ' s' }, row);
    var clock = htmlEl('span', { 'class': 'sd-clock', 'aria-hidden': 'true' }, row);
    var live = htmlEl('span', { 'class': 'visually-hidden', 'aria-live': 'polite' }, row);
    box.insertBefore(row, box.firstChild);
    var left = secs, iv = null;
    function show() { clock.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2); clock.classList.toggle('low', left <= 10); }
    function stop(msg) { clearInterval(iv); iv = null; btn.textContent = 'Rehearse aloud: start ' + secs + ' s'; if (msg) live.textContent = msg; }
    btn.addEventListener('click', function () {
      if (iv) { stop('Timer stopped.'); left = secs; show(); return; }
      left = secs; show(); live.textContent = 'Timer started: ' + secs + ' seconds.';
      btn.textContent = 'Stop';
      iv = setInterval(function () {
        left -= 1; show();
        if (left <= 0) stop('Time is up. Did you cover all five points?');
      }, 1000);
    });
    show();
  };

  /* =====================================================================
     6. Auto-init
     ===================================================================== */
  SD.init = function (scope) {
    scope = scope || document;
    $$('figure.sd-code', scope).forEach(SD.enhanceCode);
    $$('svg.sd-diagram', scope).forEach(SD.decorate);
    $$('[data-stepper]', scope).forEach(SD.stepper);
    $$('[data-goto]', scope).forEach(function (b) {
      if (b._sdGoto) return; b._sdGoto = true;
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-goto').split(':');
        var st = SD.stepper(document.getElementById(p[0]));
        if (st) { st.go(parseInt(p[1], 10) || 1); document.getElementById(p[0]).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
    });
    $$('nav.timebar', scope).forEach(SD.timebar);
    $$('.sd-follows', scope).forEach(SD.follows);
    $$('.sd-summary[data-timer]', scope).forEach(SD.timer);
  };
  ready(function () { SD.init(document); });

  root.SD = SD;
})(window);
