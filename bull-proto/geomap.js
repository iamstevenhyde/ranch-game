/* Bull Market prototype: the real western map (window.RANCH_GEO from
   ../supabase/county-geo.js) as a selector. Same projection as team.html. Each county
   with ranches gets a dot with the count inside; tapping it (dot or county) selects it:
   the county fills, the dot gets a ring, and only the selected county shows its name. */
(function (root) {
  'use strict';
  function proj(geo, W, H, pad) {
    var minx = 180, miny = 90, maxx = -180, maxy = -90;
    function walk(a) { if (typeof a[0] === 'number') { minx = Math.min(minx, a[0]); maxx = Math.max(maxx, a[0]); miny = Math.min(miny, a[1]); maxy = Math.max(maxy, a[1]); } else a.forEach(walk); }
    geo.states.features.forEach(function (f) { walk(f.geometry.coordinates); });
    var midLat = (miny + maxy) / 2, k = Math.cos(midLat * Math.PI / 180);
    var gw = (maxx - minx) * k, gh = (maxy - miny);
    var s = Math.min((W - 2 * pad) / gw, (H - 2 * pad) / gh);
    var ox = pad + ((W - 2 * pad) - gw * s) / 2, oy = pad + ((H - 2 * pad) - gh * s) / 2;
    return { x: function (lon) { return ox + (lon - minx) * k * s; }, y: function (lat) { return oy + (maxy - lat) * s; } };
  }
  function paths(geometry, p) {
    var polys = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    return polys.map(function (rings) { return rings.map(function (ring) { return 'M' + ring.map(function (pt) { return p.x(pt[0]).toFixed(1) + ',' + p.y(pt[1]).toFixed(1); }).join('L') + 'Z'; }).join(' '); });
  }
  function centroid(geometry, p) {
    var ring = (geometry.type === 'MultiPolygon' ? geometry.coordinates[0] : geometry.coordinates)[0], sx = 0, sy = 0;
    ring.forEach(function (pt) { sx += p.x(pt[0]); sy += p.y(pt[1]); });
    return { x: sx / ring.length, y: sy / ring.length };
  }
  /* opts: { W, H, counties: [{id, name:'Beaverhead, MT', count}], sel: id } */
  root.GeoMap = function (opts) {
    var geo = root.RANCH_GEO; if (!geo) return '<div class="card quiet center"><span class="k">map file missing</span></div>';
    var W = opts.W || 390, H = opts.H || 300, p = proj(geo, W, H, 6);
    var byName = {}; opts.counties.forEach(function (c) { byName[c.name] = c; });
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Counties with ranches for sale: tap one">';
    geo.states.features.forEach(function (f) { paths(f.geometry, p).forEach(function (d) { s += '<path class="st" d="' + d + '"/>'; }); });
    var dots = '';
    geo.counties.features.forEach(function (f) {
      var name = (f.properties.name || '').replace(' County', ''), c = byName[name]; if (!c) return;
      var sel = c.id === opts.sel, ct = centroid(f.geometry, p);
      paths(f.geometry, p).forEach(function (d) { s += '<path class="co' + (sel ? ' sel' : '') + '" data-c="' + c.id + '" d="' + d + '"/>'; });
      dots += '<g class="dot' + (sel ? ' sel' : '') + '" data-c="' + c.id + '">' +
        (sel ? '<circle class="ring" cx="' + ct.x.toFixed(1) + '" cy="' + ct.y.toFixed(1) + '" r="9.5"/>' : '') +
        '<circle class="c" cx="' + ct.x.toFixed(1) + '" cy="' + ct.y.toFixed(1) + '" r="6.5"/>' +
        '<text class="n" x="' + ct.x.toFixed(1) + '" y="' + (ct.y + 0.5).toFixed(1) + '">' + c.count + '</text>' +
        (sel ? '<text class="lbl" x="' + ct.x.toFixed(1) + '" y="' + (ct.y - 14).toFixed(1) + '">' + name.split(',')[0] + '</text>' : '') + '</g>';
    });
    return s + dots + '</svg>';
  };
})(typeof window !== 'undefined' ? window : this);
