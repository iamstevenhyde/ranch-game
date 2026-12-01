/* Bull Market prototype: one icon set. Single color (currentColor), blocky so it reads at
   16px on a phone and 40px on a projector. Injected once as an SVG sprite; use
   Icons.i('cow') -> '<svg class="ic"><use href="#i-cow"/></svg>'.
   The cow and hand paths are the ones from the live game (Steven liked them, 9/11). */
(function (root) {
  'use strict';
  var DEF = {
    /* quantities */
    cow:    { vb: '0 0 28 20', d: 'M6.4 5.8h11.4c2.6 0 4.2 1.5 4.2 3.8v2.6c0 1.1-.8 1.9-1.9 1.9H6.2C4.2 14.1 2.8 12.7 2.8 10.8V9.2c0-2 1.5-3.4 3.6-3.4zM4.4 13.9h1.9v4.7H4.4zM8.7 13.9h1.9v4.7H8.7zM15.6 13.9h1.9v4.7h-1.9zM19.6 13.9h1.9v4.7h-1.9zM21.8 6.1c1-1.5 2.4-2.2 4.1-2-.6 1.7-1.9 2.7-3.5 2.9z' },
    hand:   { vb: '0 0 24 24', d: 'M3.6 8.2h16.8v1.7H3.6zM8.4 3.2h7.2v5H8.4zM12 9.4a3.1 3.1 0 110 6.2 3.1 3.1 0 010-6.2zM5.2 22.4v-3c0-2.5 3-4 6.8-4s6.8 1.5 6.8 4v3z' },
    /* bull: head on, two horns, wide muzzle. Heavier than the cow so the two never read alike. */
    bull:   { vb: '0 0 24 24', d: 'M2.2 3.5c-1.2 2.4-.2 5.4 2.9 6.4C5.1 15.2 7.6 21 12 21s6.9-5.8 6.9-11.1c3.1-1 4.1-4 2.9-6.4-2 .2-3.5 2.2-4.3 4.6H6.5C5.7 5.7 4.2 3.7 2.2 3.5zM9 14.2h6v3.2H9z', rule: 'evenodd' },
    cash:   { vb: '0 0 24 24', d: 'M1.5 5.5h21v13h-21zm10.5 3a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM3.5 7.5v2a2 2 0 002-2zm17 0h-2a2 2 0 002 2zm-17 7v2h2a2 2 0 00-2-2zm17 0a2 2 0 00-2 2h2z', rule: 'evenodd' },
    bank:   { vb: '0 0 24 24', d: 'M12 1.5 1.5 7v2h21V7zM4 10.5h3v7.5H4zm6.5 0h3v7.5h-3zM17 10.5h3v7.5h-3zM2 19.5h20v3H2z' },
    land:   { vb: '0 0 24 24', d: 'M3 5h2.5v15H3zm7.75 0h2.5v15h-2.5zM18.5 5H21v15h-2.5zM1.5 8.5h21v2h-21zm0 6h21v2h-21z' },
    beef:   { vb: '0 0 24 24', d: 'M12 1.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zm0 3.5a3 3 0 100 6 3 3 0 000-6zM7.4 14.6l2.6 1.1-2.1 6.8-2-2.6-3.2.6zm9.2 0 4.7 5.9-3.2-.6-2 2.6-2.1-6.8z', rule: 'evenodd' },
    rep:    { vb: '0 0 24 24', d: 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7.1L12 17.7l-6.4 3.5L7 14.1 1.8 9.2l7.1-.9z' },
    feeder: { vb: '0 0 24 24', d: 'M2 17.5l5.5-5.5 4 4 6.5-6.5V13h2.5V5H12.5v2.5H16L11.5 12l-4-4L.5 15z M2 20h20v2H2z' },
    drought:{ vb: '0 0 24 24', d: 'M12 7.2a4.8 4.8 0 110 9.6 4.8 4.8 0 010-9.6zM11 1h2v3.8h-2zm0 18.2h2V23h-2zM1 11h3.8v2H1zm18.2 0H23v2h-3.8zM4.2 5.6l1.4-1.4 2.7 2.7-1.4 1.4zm11.5 11.5 1.4-1.4 2.7 2.7-1.4 1.4zM4.2 18.4l2.7-2.7 1.4 1.4-2.7 2.7zM15.7 6.9l2.7-2.7 1.4 1.4-2.7 2.7z' },
    water:  { vb: '0 0 24 24', d: 'M12 1.5c4.2 6 7.2 9.3 7.2 13.3a7.2 7.2 0 11-14.4 0c0-4 3-7.3 7.2-13.3z' },
    tech:   { vb: '0 0 24 24', d: 'M13.5 1.5 3.5 14h6.3L8.5 22.5 20.5 10h-6.3z' },
    cull:   { vb: '0 0 24 24', d: 'M4 4h2.5l9 9 3-3 2 2-3 3 4.5 4.5-2 2L15.5 17l-3 3-2-2 3-3-9-9z' },
    debt:   { vb: '0 0 24 24', d: 'M3 3h18v4H3zm0 6h18v12H3zm3 3v2h5v-2zm0 4v2h8v-2z', rule: 'evenodd' },
    /* roles and stages */
    paddle: { vb: '0 0 24 24', d: 'M12 1.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM10.6 14.5h2.8v8h-2.8z' },
    gavel:  { vb: '0 0 24 24', d: 'M13.2 2.2 21.8 10.8 19.3 13.3 18 12l-3.9 3.9L8.1 9.9 12 6l-1.3-1.3zM2 19.2 9.6 11.6l2.8 2.8L4.8 22zM12 20h10v2.5H12z' },
    eye:    { vb: '0 0 24 24', d: 'M12 4.5C6.5 4.5 2.2 9.5 1 12c1.2 2.5 5.5 7.5 11 7.5s9.8-5 11-7.5c-1.2-2.5-5.5-7.5-11-7.5zm0 3.5a4 4 0 110 8 4 4 0 010-8z', rule: 'evenodd' },
    bell:   { vb: '0 0 24 24', d: 'M12 1.5a1.3 1.3 0 011.3 1.3v1.1A6.5 6.5 0 0118.5 10v4.3l2.2 3.2H3.3l2.2-3.2V10a6.5 6.5 0 015.2-6.1V2.8A1.3 1.3 0 0112 1.5zM9 19h6a3 3 0 01-6 0z' },
    list:   { vb: '0 0 24 24', d: 'M3 4h3v3H3zm5 .5h13v2H8zM3 10.5h3v3H3zm5 .5h13v2H8zM3 17h3v3H3zm5 .5h13v2H8z' },
    trophy: { vb: '0 0 24 24', d: 'M6 2h12v2h3.5v4a4.5 4.5 0 01-4.1 4.5A6 6 0 0113.5 16v3H17v2.5H7V19h3.5v-3a6 6 0 01-3.9-3.5A4.5 4.5 0 012.5 8V4H6zm-1.5 4v2a2.5 2.5 0 001.6 2.3A13 13 0 015.9 6zm15 0h-1.4a13 13 0 01-.2 4.3A2.5 2.5 0 0019.5 8z', rule: 'evenodd' },
    loop:   { vb: '0 0 24 24', d: 'M12 3.5V.5L7.5 5 12 9.5v-3a6.5 6.5 0 11-6.5 6.5H3a9 9 0 109-9.5z' },
    /* utility */
    pin:    { vb: '0 0 24 24', d: 'M12 1.5a7.5 7.5 0 017.5 7.5c0 5.2-7.5 13.5-7.5 13.5S4.5 14.2 4.5 9A7.5 7.5 0 0112 1.5zm0 4.5a3 3 0 100 6 3 3 0 000-6z', rule: 'evenodd' },
    clock:  { vb: '0 0 24 24', d: 'M12 1.5a10.5 10.5 0 110 21 10.5 10.5 0 010-21zm0 2.5a8 8 0 100 16 8 8 0 000-16zm-1 3h2v5.2l3.6 2.1-1 1.7L11 13.3z', rule: 'evenodd' },
    info:   { vb: '0 0 24 24', d: 'M12 1.5a10.5 10.5 0 110 21 10.5 10.5 0 010-21zm-1.3 8.5v8h2.6v-8zm0-4.5v2.8h2.6V5.5z', rule: 'evenodd' },
    lock:   { vb: '0 0 24 24', d: 'M6 10V7.5a6 6 0 0112 0V10h2.5v12.5h-17V10zm2.5 0h7V7.5a3.5 3.5 0 00-7 0z', rule: 'evenodd' },
    check:  { vb: '0 0 24 24', d: 'M9 16.2 4.8 12l-1.8 1.8L9 19.8 21 7.8 19.2 6z' },
    team:   { vb: '0 0 24 24', d: 'M8 3.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zm8 1a3 3 0 110 6 3 3 0 010-6zM1.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5v1.5h-13zm14.5 1.5V20c0-1.8-.6-3.3-1.6-4.4 1-.4 1.9-.6 2.6-.6 3 0 5.5 1.7 5.5 4.5v2z' },
    up:     { vb: '0 0 24 24', d: 'M12 4l7 8h-4.5v8h-5v-8H5z' },
    down:   { vb: '0 0 24 24', d: 'M12 20l-7-8h4.5V4h5v8H19z' },
    hold:   { vb: '0 0 24 24', d: 'M3 10.5h18v3H3z' },
    semen:  { vb: '0 0 24 24', d: 'M10.5 1.5h3v4h-3zm0 5.5h3v13.5a1.5 1.5 0 01-3 0z' },
    /* scorecard: one literal icon per KPI, always shown with its word */
    dna:    { vb: '0 0 24 24', d: 'M6 1.5h2.5c0 3 1.5 4.5 3.5 5.8 2-1.3 3.5-2.8 3.5-5.8H18c0 4-2 6.3-4.5 8 2.5 1.7 4.5 4 4.5 8h-2.5c0-3-1.5-4.5-3.5-5.8-2 1.3-3.5 2.8-3.5 5.8H6c0-4 2-6.3 4.5-8C8 7.8 6 5.5 6 1.5zm2.5 20.5H6v-1h2.5zm9.5 0h-2.5v-1H18zM9 5h6v1.5H9zm0 13.5h6V20H9z' },
    tag:    { vb: '0 0 24 24', d: 'M2 2h9.5L22 12.5 12.5 22 2 11.5zm5 3a2 2 0 100 4 2 2 0 000-4z', rule: 'evenodd' },
    coin:   { vb: '0 0 24 24', d: 'M12 2c5 0 9 1.6 9 3.5S17 9 12 9 3 7.4 3 5.5 7 2 12 2zM3 8.5c1.8 1.5 5.3 2.3 9 2.3s7.2-.8 9-2.3v3c0 1.9-4 3.5-9 3.5s-9-1.6-9-3.5zm0 5.5c1.8 1.5 5.3 2.3 9 2.3s7.2-.8 9-2.3v3c0 1.9-4 3.5-9 3.5s-9-1.6-9-3.5z' },
    handshake: { vb: '0 0 24 24', d: 'M1 7h5l3-2.5h4L16 7h7v9h-3.5l-3 3.5a2.5 2.5 0 01-3.6.2l-4.4-4.2H6l-.5.5H1zm5 2.2v4.3h3.4l5 4.7a.5.5 0 00.8-.1l.9-1-3.6-3.4 1.4-1.4 3.8 3.6 1.6-1.9H21V9h-5.7l-3-2.5H9.7L7 9.2z', rule: 'evenodd' },
    vet:    { vb: '0 0 24 24', d: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z' },
    x:      { vb: '0 0 24 24', d: 'M5.6 3.5 12 9.9l6.4-6.4 2.1 2.1L14.1 12l6.4 6.4-2.1 2.1L12 14.1l-6.4 6.4-2.1-2.1L9.9 12 3.5 5.6z' },
    shield: { vb: '0 0 24 24', d: 'M12 1.5 21 5v6c0 5.5-3.8 9.8-9 11.5C6.8 20.8 3 16.5 3 11V5zm0 3L5.5 6.8V11c0 4.2 2.7 7.6 6.5 9.1 3.8-1.5 6.5-4.9 6.5-9.1V6.8z', rule: 'evenodd' }
  };
  var inject = false;
  function sprite() {
    if (inject || typeof document === 'undefined') return;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    for (var k in DEF) {
      s += '<symbol id="i-' + k + '" viewBox="' + DEF[k].vb + '"><path d="' + DEF[k].d + '"' + (DEF[k].rule ? ' fill-rule="' + DEF[k].rule + '"' : '') + '/></symbol>';
    }
    s += '</svg>';
    var d = document.createElement('div'); d.innerHTML = s;
    document.body.insertBefore(d.firstChild, document.body.firstChild);
    inject = true;
  }
  root.Icons = {
    names: Object.keys(DEF),
    inject: sprite,
    i: function (name, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; },
    /* a row of countable glyphs: `have` solid on `total` slots (ghost for the hole) */
    row: function (name, have, total, unit) {
      unit = unit || 1;
      var slots = Math.max(1, Math.ceil(total / unit)), full = Math.floor(have / unit), out = '';
      for (var i = 0; i < slots; i++) out += this.i(name, i < full ? '' : 'ghost');
      return out;
    },
    unit: function (total) { var u = [1, 5, 10, 25, 50, 100, 250, 500]; for (var i = 0; i < u.length; i++) if (Math.ceil(total / u[i]) <= 14) return u[i]; return 1000; }
  };
})(typeof window !== 'undefined' ? window : this);
