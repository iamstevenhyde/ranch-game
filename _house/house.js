/* house.js: small optional helpers for the house kit. ES5, no dependencies.
   window.House = { money, wallet, dial, meter, spark, timer, toast, result, theme } */
(function (root) {
  'use strict';
  var House = {};

  /* money(1240) -> "$1,240"; money(-320) -> "-$320"; money(6500000, {compact:true}) -> "$6.5M"
     opts.sign: true adds "+" to positives (for deltas). opts.cents: true keeps two decimals. */
  House.money = function (n, opts) {
    opts = opts || {};
    if (n === null || n === undefined || isNaN(n)) return '';
    var neg = n < 0, a = Math.abs(n), s;
    if (opts.compact && a >= 1000) {
      if (a >= 1e9) s = trim(a / 1e9) + 'B';
      else if (a >= 1e6) s = trim(a / 1e6) + 'M';
      else s = trim(a / 1e3) + 'k';
    } else if (opts.cents) {
      s = a.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    } else {
      s = String(Math.round(a)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    s = '$' + s;
    if (neg) return '−' + s;           /* real minus sign */
    if (opts.sign && n > 0) return '+' + s;
    return s;
    function trim(x) { var t = x < 10 ? x.toFixed(1) : String(Math.round(x)); return t.replace(/\.0$/, ''); }
  };

  /* wallet(el, value, delta): el is the .wallet badge in the header. */
  House.wallet = function (el, value, delta, opts) {
    el = $(el); if (!el) return;
    var v = el.querySelector('.v'), d = el.querySelector('.d');
    if (v) v.textContent = House.money(value, opts);
    if (d) {
      d.className = 'd' + (delta > 0 ? ' up' : delta < 0 ? ' down' : '');
      d.textContent = delta ? House.money(delta, { sign: true, compact: opts && opts.compact }) : '';
    }
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  };

  /* dial(el, v, {value:'72%', label:'Demand', tone:'up'|'down'|''}) v in 0..1 */
  House.dial = function (el, v, opts) {
    el = $(el); if (!el) return; opts = opts || {};
    v = clamp(v, 0, 1);
    el.style.setProperty('--v', v);
    var read = el.querySelector('.read'), lab = el.querySelector('.lab');
    if (read) {
      var small = read.querySelector('small');
      read.textContent = opts.value !== undefined ? opts.value : Math.round(v * 100) + '%';
      if (small) read.appendChild(small);
      if (opts.sub !== undefined) { if (!small) { small = document.createElement('small'); read.appendChild(small); } small.textContent = opts.sub; }
    }
    if (lab && opts.label !== undefined) lab.textContent = opts.label;
    el.classList.remove('up', 'down');
    if (opts.tone) el.classList.add(opts.tone);
  };

  /* meter(el, v) v in 0..1; optional mark in 0..1 (a minimum, a target) */
  House.meter = function (el, v, mark) {
    el = $(el); if (!el) return;
    el.style.setProperty('--v', clamp(v, 0, 1));
    if (mark !== undefined && mark !== null) { el.setAttribute('data-mark', ''); el.style.setProperty('--mark', clamp(mark, 0, 1)); }
  };

  /* spark(svg, values): draws a polyline and an end dot inside an <svg class="spark">.
     Adds .up/.down to the svg from first to last value unless opts.tone === false. */
  House.spark = function (svg, values, opts) {
    svg = $(svg); if (!svg || !values || values.length < 2) return; opts = opts || {};
    var w = opts.w || 100, h = opts.h || 32, pad = 2;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    if (max === min) { max += 1; min -= 1; }
    var pts = [], i, x, y;
    for (i = 0; i < values.length; i++) {
      x = pad + (w - 2 * pad) * i / (values.length - 1);
      y = pad + (h - 2 * pad) * (1 - (values[i] - min) / (max - min));
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('preserveAspectRatio', 'none');
    var ns = 'http://www.w3.org/2000/svg';
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', pts.join(' ')); svg.appendChild(pl);
    var c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', '2.5'); svg.appendChild(c);
    if (opts.tone !== false) {
      svg.classList.remove('up', 'down');
      var last = values[values.length - 1], first = values[0];
      if (last > first) svg.classList.add('up'); else if (last < first) svg.classList.add('down');
    }
  };

  /* timer(el, seconds, {low:10, onDone, onTick}) -> {stop, remaining}. Writes m:ss into el (or el span for .ring). */
  House.timer = function (el, seconds, opts) {
    el = $(el); opts = opts || {};
    var low = opts.low === undefined ? 10 : opts.low, end = Date.now() + seconds * 1000, total = seconds, handle, done = false;
    var out = el && el.classList.contains('ring') ? (el.querySelector('span') || el) : el;
    function render() {
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (out) out.textContent = fmt(left);
      if (el) {
        if (left <= low) el.classList.add('low'); else el.classList.remove('low');
        if (el.classList.contains('ring')) el.style.setProperty('--v', total ? left / total : 0);
      }
      if (opts.onTick) opts.onTick(left);
      if (left <= 0 && !done) { done = true; clearInterval(handle); if (opts.onDone) opts.onDone(); }
    }
    render(); handle = setInterval(render, 250);
    return {
      stop: function () { clearInterval(handle); },
      remaining: function () { return Math.max(0, Math.ceil((end - Date.now()) / 1000)); },
      set: function (s) { total = s; end = Date.now() + s * 1000; render(); }
    };
    function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  };

  /* toast(text, kind, ms): kind '' | 'up' | 'down'. One toast element, reused. */
  var toastEl, toastHandle;
  House.toast = function (text, kind, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    clearTimeout(toastHandle);
    toastEl.className = 'toast' + (kind ? ' ' + kind : '');
    toastEl.textContent = text;
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    toastHandle = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
  };

  /* result(el, {round:3, delta:+1200, pct:'top third', why:'...'}): fills a .result mark. */
  House.result = function (el, data) {
    el = $(el); if (!el) return; data = data || {};
    var k = el.querySelector('.ring .k'), n = el.querySelector('.ring .n'), p = el.querySelector('.ring .pct'), why = el.querySelector('.why');
    if (k && data.round !== undefined) k.textContent = 'Round ' + data.round;
    if (n) { n.textContent = House.money(data.delta || 0, { sign: true, compact: data.compact }); n.className = 'n' + (data.delta > 0 ? ' up' : data.delta < 0 ? ' down' : ''); }
    if (p && data.pct !== undefined) p.textContent = data.pct;
    if (why && data.why !== undefined) why.innerHTML = data.why;
    var ring = el.querySelector('.ring'); if (ring) { ring.style.animation = 'none'; void ring.offsetWidth; ring.style.animation = ''; }
  };

  /* theme('dark'|'light'|'auto'): sets data-theme on <html> and remembers it. */
  House.theme = function (mode) {
    var h = document.documentElement;
    if (mode === 'auto' || !mode) h.removeAttribute('data-theme'); else h.setAttribute('data-theme', mode);
    try { if (mode && mode !== 'auto') localStorage.setItem('house-theme', mode); else localStorage.removeItem('house-theme'); } catch (e) {}
  };
  House.restoreTheme = function () {
    var m = null; try { m = localStorage.getItem('house-theme'); } catch (e) {}
    if (m) document.documentElement.setAttribute('data-theme', m);
    return m;
  };

  function $(x) { return typeof x === 'string' ? document.querySelector(x) : x; }
  function clamp(v, a, b) { v = Number(v); if (isNaN(v)) return a; return v < a ? a : v > b ? b : v; }

  root.House = House;
})(typeof window !== 'undefined' ? window : this);
