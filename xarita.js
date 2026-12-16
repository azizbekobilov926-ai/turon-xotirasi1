(function () {
  'use strict';
  var D = window.XARITA, $ = function (id) { return document.getElementById(id); };
  var COL = ['#1F4A8F', '#A3502A', '#9C7A2C', '#1C807C', '#7A3E8E', '#4E7D32'];
  var svg = $('mp'), year = 1400, vb = { x: 0, y: 0, w: 1000, h: 690 }, picked = null;
  function P(lat, lon) { return [(lon - 52) / 24 * 1000, (47.5 - lat) / 12.5 * 690]; }
  function d(pts, close) { return pts.map(function (p, i) { var q = P(p[0], p[1]); return (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join('') + (close ? 'Z' : ''); }
  function el(tag, attrs, text) { var x = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in attrs) x.setAttribute(k, attrs[k]); if (text) x.textContent = text; return x; }
  function h(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }
  function yl(y) { return y < 0 ? 'mil. avv. ' + (-y) + '-yil' : y + '-yil'; }
  function active() { return D.states.filter(function (s) { return year >= s.from && year <= s.to; }); }
  function near(j) { return Math.abs(j[0] - year) <= 40; }
  function city(c) { if (c.charAt(0) === '@') { var a = c.slice(1).split(','); return P(+a[1], +a[0]); } var x = D.cities.filter(function (k) { return k.id === c; })[0]; return P(x.lat, x.lon); }
  function marker(g, label, fn) {
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', label);
    g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function draw() {
    svg.textContent = '';
    svg.appendChild(el('rect', { x: -500, y: -500, width: 2000, height: 1700, 'class': 'land' }));
    ['CASP', 'ARAL'].forEach(function (k) { svg.appendChild(el('path', { d: d(D.geo[k], true), 'class': 'water' })); });
    active().forEach(function (s) {
      var c = COL[D.states.indexOf(s) % COL.length];
      var p = el('path', { d: d(s.poly, true), fill: c, stroke: c, 'class': 'state' }); marker(p, s.n, function () { info('s', s); }); svg.appendChild(p);
      var mx = 0, my = 0; s.poly.forEach(function (q) { var z = P(q[0], q[1]); mx += z[0] / s.poly.length; my += z[1] / s.poly.length; });
      svg.appendChild(el('text', { x: mx, y: my, 'class': 'sname', 'text-anchor': 'middle' }, s.n.replace(/ \(.*\)| davlati| saltanati| sulolasi/g, '')));
    });
    var NOW = window.XARITA_HOZIR, now = NOW && $('mp-now').checked;
    if (now) {
      NOW.lines.forEach(function (l) { svg.appendChild(el('path', { d: d(l[1]), 'class': 'now' + (l[0] ? ' uz' : '') })); });
      NOW.names.forEach(function (n) { var q = P(n[1], n[2]); svg.appendChild(el('text', { x: q[0], y: q[1], 'class': 'nowname' + (n[3] ? ' uz' : ''), 'text-anchor': 'middle' }, n[0])); });
    }
    ['AMU', 'SYR', 'ZAR', 'MUR'].forEach(function (k) { svg.appendChild(el('path', { d: d(D.geo[k]), 'class': 'river' })); });
    if ($('mp-route').checked) D.routes.forEach(function (r) { svg.appendChild(el('path', { d: r.map(function (c, i) { var q = city(c); return (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(''), 'class': 'route' })); });
    if ($('mp-city').checked) D.cities.forEach(function (c) {
      var q = P(c.lat, c.lon), g = el('g', { 'class': 'city' });
      g.appendChild(el('circle', { cx: q[0], cy: q[1], r: 5 })); g.appendChild(el('text', { x: q[0] + 8, y: q[1] + 4 }, c.n));
      marker(g, c.n, function () { info('c', c); }); svg.appendChild(g);
    });
    if ($('mp-war').checked) D.battles.forEach(function (j) {
      if (j[2] === null) return;
      var q = P(j[2], j[3]); q = [q[0] - 9, q[1] - 14]; var g = el('g', { 'class': 'war' + (near(j) ? '' : ' far') });
      g.appendChild(el('circle', { cx: q[0], cy: q[1], r: 11 })); g.appendChild(el('path', { d: 'M' + (q[0] - 5) + ',' + (q[1] - 5) + 'l10,10M' + (q[0] + 5) + ',' + (q[1] - 5) + 'l-10,10' }));
      marker(g, j[1], function () { info('j', j); }); svg.appendChild(g);
    });
    if (now) NOW.caps.forEach(function (c) { var q = P(c[1], c[2]), g = el('g', { 'class': 'nowcap' }); g.appendChild(el('rect', { x: q[0] - 5, y: q[1] - 5, width: 10, height: 10 })); g.appendChild(el('text', { x: q[0] + 9, y: q[1] - 7 }, c[0])); svg.appendChild(g); });
    svg.setAttribute('viewBox', [vb.x, vb.y, vb.w, vb.h].join(' '));
    $('mp-year').textContent = yl(year);
  }
  function list(box, title, items, label, fn) {
    if (!items.length) return;
    box.appendChild(h('h4', '', title));
    var w = h('div', 'mp-chips');
    items.forEach(function (it) { var b = h('button', 'mp-chip', label(it)); b.type = 'button'; b.addEventListener('click', function () { fn(it); }); w.appendChild(b); });
    box.appendChild(w);
  }
  function go(y) { year = y; $('mp-range').value = y; draw(); }
  function info(type, it) {
    var box = $('mp-info'); box.textContent = ''; picked = it;
    if (type === 's') {
      box.appendChild(h('h3', '', it.n)); box.appendChild(h('p', '', 'Yillari: ' + it.y));
      box.appendChild(h('p', '', 'Poytaxti: ' + it.capital));
      if (it.founder) box.appendChild(h('p', '', 'Asoschisi: ' + it.founder));
      box.appendChild(h('p', '', it.end)); box.appendChild(h('h4', '', 'Birlamchi manbalar')); box.appendChild(h('p', '', it.src.join('; ')));
    } else if (type === 'j') {
      box.appendChild(h('h3', '', it[1])); box.appendChild(h('p', '', yl(it[0]))); box.appendChild(h('p', '', it[4])); box.appendChild(h('p', '', it[5]));
    } else if (type === 'c') {
      box.appendChild(h('h3', '', it.n)); box.appendChild(h('p', '', it.d));
    } else {
      box.appendChild(h('h3', '', yl(year)));
      if (!active().length) box.appendChild(h('p', '', 'Bu yil uchun xaritada davlat hududi kiritilmagan.'));
      if ($('mp-now').checked) box.appendChild(h('p', 'mp-note', 'Qizil uzuq chiziqlar — bugungi davlat chegaralari, qalin chiziq — O‘zbekiston. Kvadrat belgilar — bugungi poytaxtlar. Orol dengizi xaritada tarixiy hajmida: bugun u ancha qurigan.'));
      list(box, 'Davlatlar', active(), function (s) { return s.n; }, function (s) { info('s', s); });
      list(box, 'Shu davr janglari (±40 yil)', D.battles.filter(near), function (j) { return j[0] + ' · ' + j[1]; }, function (j) { info('j', j); });
    }
  }
  function zoom(f) { var w = Math.max(250, Math.min(1000, vb.w * f)), cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb = { w: w, h: w * .69, x: cx - w / 2, y: cy - w * .345 }; clamp(); draw(); }
  function clamp() { vb.x = Math.max(0, Math.min(1000 - vb.w, vb.x)); vb.y = Math.max(0, Math.min(690 - vb.h, vb.y)); }
  var drag = null;
  svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; });
  window.addEventListener('pointerup', function () { drag = null; });
  svg.addEventListener('pointermove', function (e) {
    if (!drag || vb.w >= 1000) return;
    var u = vb.w / svg.getBoundingClientRect().width;
    vb.x = drag.vx - (e.clientX - drag.x) * u; vb.y = drag.vy - (e.clientY - drag.y) * u; clamp();
    svg.setAttribute('viewBox', [vb.x, vb.y, vb.w, vb.h].join(' '));
  });
  $('mp-in').addEventListener('click', function () { zoom(.7); });
  $('mp-out').addEventListener('click', function () { zoom(1 / .7); });
  $('mp-range').addEventListener('input', function () { year = +this.value; draw(); info(); });
  ['mp-route', 'mp-city', 'mp-war', 'mp-now'].forEach(function (id) { $(id).addEventListener('change', function () { draw(); if (!picked || id === 'mp-now') info(); }); });
  list($('mp-lists'), 'Davlatni tanlang', D.states, function (s) { return s.n; }, function (s) { go(Math.round((s.from + s.to) / 2)); info('s', s); svg.scrollIntoView({ block: 'center' }); });
  list($('mp-lists'), 'Janglar', D.battles, function (j) { return (j[0] < 0 ? 'mil. avv. ' + -j[0] : j[0]) + ' · ' + j[1] + (j[2] === null ? ' (xaritadan tashqarida)' : ''); }, function (j) { go(j[0]); info('j', j); svg.scrollIntoView({ block: 'center' }); });
  draw(); info();
})();
