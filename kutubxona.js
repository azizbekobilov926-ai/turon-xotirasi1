// Tarixiy manbalar kutubxonasi (/kutubxona)
(function () {
  'use strict';
  var K = window.KUTUB, $ = function (id) { return document.getElementById(id); };
  var DAVR = { ilkdavlat: 'Ilk davlatlar', ahamoniy: 'Ahamoniylar', iskandar: 'Iskandar yurishi', yunon: 'Yunon-Baqtriya va Qang‘', kushon: 'Kushonlar', eftal: 'Eftaliylar', turk: 'Turk xoqonligi', arab: 'Arab xalifaligi', somoniy: 'Somoniylar', qorax: 'Qoraxoniylar', xorazmshoh: 'Xorazmshohlar', mogul: 'Mo‘g‘ullar', temur: 'Amir Temur', temuriy: 'Temuriylar', shayboniy: 'Shayboniylar', xonlik: 'Uch xonlik', rossiya: 'Rossiya imperiyasi', jadid: 'Jadidlar', sovet: 'Sovet davri', mustaqil: 'Mustaqillik davri' };
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/[«»"]/g, ''); }
  function link(name, href) {
    var a = el('a', '', name); a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  // ---------- bo'limlar ----------
  var tabs = document.querySelectorAll('.k-tab'), panels = document.querySelectorAll('.k-panel');
  function open(name, push) {
    var ok = false;
    panels.forEach(function (p) { var on = p.id === name; p.hidden = !on; ok = ok || on; });
    if (!ok) return open('manbalar', false);
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.p === name); });
    if (push) history.replaceState(null, '', '#' + name);
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { open(t.dataset.p, true); }); });

  // ---------- yozma manbalar ----------
  var sel = { tur: 'all', davr: 'all' }, cards = [];
  function cite(m) {
    return (m.a ? m.a + '. ' : '') + m.t + ' (' + m.d + '; ' + m.til + '). ' +
      '«Turon xotirasi» kutubxonasi: https://turon-xotirasi1.vercel.app/kutubxona#' + m.id;
  }
  function manbaCard(m) {
    var c = el('article', 'k-src'); c.id = m.id;
    var top = el('div', 'k-src__top');
    top.appendChild(el('span', 'k-tag', K.turlar[m.tur]));
    if (DAVR[m.e]) top.appendChild(el('span', 'k-tag k-tag--d', DAVR[m.e]));
    c.appendChild(top);
    c.appendChild(el('h3', '', m.t));
    c.appendChild(el('p', 'k-src__a', m.a + ' · ' + m.d));
    c.appendChild(el('p', 'k-src__til', 'Til: ' + m.til));
    c.appendChild(el('p', 'k-src__m', m.m));
    var d = el('details'); d.appendChild(el('summary', '', 'Qimmati, ehtiyot jihatlari va o‘qish'));
    var q = el('p', 'k-q'); q.appendChild(el('b', '', 'Nimasi bilan qimmatli: ')); q.appendChild(document.createTextNode(m.q)); d.appendChild(q);
    var eh = el('p', 'k-eh'); eh.appendChild(el('b', '', 'Ehtiyot bo‘ling: ')); eh.appendChild(document.createTextNode(m.eh)); d.appendChild(eh);
    if (m.o && m.o.length) {
      d.appendChild(el('p', 'k-sub', 'Qayerda o‘qish mumkin'));
      var ul = el('ul', 'k-links'); m.o.forEach(function (x) { var li = el('li'); li.appendChild(link(x[0], x[1])); ul.appendChild(li); }); d.appendChild(ul);
    }
    if (m.s && m.s.length) {
      d.appendChild(el('p', 'k-sub', 'Saytda'));
      var ul2 = el('ul', 'k-links k-links--in'); m.s.forEach(function (x) { var li = el('li'); li.appendChild(link(x[0], x[1])); ul2.appendChild(li); }); d.appendChild(ul2);
    }
    var b = el('button', 'k-cite', 'Iqtibosni nusxalash'); b.type = 'button';
    b.addEventListener('click', function () {
      var t = cite(m), done = function () { b.textContent = 'Nusxalandi ✓'; setTimeout(function () { b.textContent = 'Iqtibosni nusxalash'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { prompt('Nusxalang:', t); });
      else prompt('Nusxalang:', t);
    });
    d.appendChild(b);
    c.appendChild(d);
    return c;
  }
  K.manba.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (m) {
    var node = manbaCard(m); $('k-list').appendChild(node);
    cards.push({ m: m, node: node, text: norm([m.t, m.a, m.d, m.til, m.m, m.q, K.turlar[m.tur], DAVR[m.e]].join(' ')) });
  });
  function chips(box, list, key) {
    list.forEach(function (it) {
      var b = el('button', 'k-chip', it[1]); b.type = 'button'; b.setAttribute('aria-pressed', it[0] === sel[key]);
      b.addEventListener('click', function () {
        sel[key] = it[0]; Array.prototype.forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', x === b); }); filter();
      });
      box.appendChild(b);
    });
  }
  chips($('k-tur'), [['all', 'Barcha turlar']].concat(Object.keys(K.turlar).map(function (k) { return [k, K.turlar[k]]; })), 'tur');
  var used = {}; K.manba.forEach(function (m) { used[m.e] = 1; });
  var ds = $('k-davr'); ds.appendChild(new Option('Barcha davrlar', 'all'));
  Object.keys(DAVR).forEach(function (k) { if (used[k]) ds.appendChild(new Option(DAVR[k], k)); });
  ds.addEventListener('change', function () { sel.davr = ds.value; filter(); });
  function filter() {
    var q = norm($('k-q').value.trim()), n = 0;
    cards.forEach(function (c) {
      var ok = (sel.tur === 'all' || c.m.tur === sel.tur) && (sel.davr === 'all' || c.m.e === sel.davr) && (!q || c.text.indexOf(q) >= 0);
      c.node.hidden = !ok; if (ok) n++;
    });
    $('k-count').textContent = n ? n + ' ta manba' : 'Hech narsa topilmadi. Boshqa so‘z bilan izlab ko‘ring.';
  }
  $('k-q').addEventListener('input', filter);

  // ---------- qo'lyozmalar va xaritalar ----------
  var items = (K.rasm || []).slice();
  var have = {}; items.forEach(function (it) { if (it.met) have[it.met] = 1; });
  (window.ARXIV || []).forEach(function (it) {
    if ((it.k === 'qolyozma' || it.k === 'xarita') && !(it.met && have[it.met])) items.push(it);
  });
  function picture(box, src, alt, it) {
    if (!src) return;
    var img = new Image(); img.alt = alt; img.decoding = 'async';
    img.onload = function () { box.textContent = ''; box.appendChild(img); if (!it.img) it._src = src; };
    img.onerror = function () { box.textContent = 'Rasm ochilmadi — asl sahifada ko‘ring'; };
    img.src = src;
  }
  function load(it, box) {
    if (it.th || it.img) return picture(box, it.th || it.img, it.t, it);
    if (!it.met || !window.fetch) return;
    fetch('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + it.met).then(function (r) { return r.json(); })
      .then(function (j) { picture(box, j.primaryImageSmall, it.t, it); }).catch(function () {});
  }
  function grid(kind, box) {
    var list = items.filter(function (it) { return it.k === kind; });
    var yr = function (it) { if (it.y) return it.y; var m = String(it.d || '').match(/\d{3,4}/); return m ? +m[0] : 9999; };
    list.sort(function (a, b) { return yr(a) - yr(b); });
    list.forEach(function (it) {
      var b = el('button', 'k-card'); b.type = 'button';
      var pic = el('div', 'k-pic', 'Yuklanmoqda…'); b.appendChild(pic);
      b.appendChild(el('span', 'k-card__d', it.d || ''));
      b.appendChild(el('b', '', it.t));
      b.appendChild(el('span', 'k-card__s', it.s));
      b.addEventListener('click', function () { show(it); });
      box.appendChild(b);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); load(it, pic); } }, { rootMargin: '300px' });
        io.observe(b);
      } else load(it, pic);
    });
    return list.length;
  }
  var nq = grid('qolyozma', $('k-qol')), nx = grid('xarita', $('k-xar'));

  // ---------- katta ko'rinish ----------
  var dlg = $('k-dlg');
  function show(it) {
    var box = $('k-dlg-body'); box.textContent = '';
    var fig = el('div', 'k-big');
    if (it.img || it._src) { var im = new Image(); im.src = it.img || it._src; im.alt = it.t; fig.appendChild(im); }
    box.appendChild(fig);
    var inf = el('div', 'k-info');
    inf.appendChild(el('p', 'k-card__d', (it.k === 'xarita' ? 'Xarita' : 'Qo‘lyozma') + (it.d ? ' · ' + it.d : '')));
    inf.appendChild(el('h3', '', it.t));
    if (it.m) inf.appendChild(el('p', '', it.m));
    if (it.o) inf.appendChild(el('p', 'k-orig', 'Asl nomi: ' + it.o));
    inf.appendChild(el('p', 'k-meta', 'Saqlanadi / manba: ' + it.s));
    if (it.h) inf.appendChild(el('p', 'k-meta', 'Foydalanish huquqi: ' + it.h));
    var a = link('Asl nusxani yuqori sifatda ochish ↗', it.u); a.className = 'btn'; inf.appendChild(a);
    box.appendChild(inf);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  $('k-close').addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  // ---------- ishonchli manbalar ----------
  var nr = 0;
  K.resurs.forEach(function (g) {
    var sec = el('section', 'k-res'); sec.appendChild(el('h3', '', g[0]));
    var ul = el('div', 'k-res__grid');
    g[1].forEach(function (r) {
      var c = el(r[1] ? 'a' : 'div', 'k-rcard'); if (r[1]) { c.href = r[1]; c.target = '_blank'; c.rel = 'noopener'; }
      c.appendChild(el('span', 'k-tag', r[2])); c.appendChild(el('b', '', r[0])); c.appendChild(el('span', '', r[3]));
      if (r[1]) c.appendChild(el('span', 'k-host', r[1].replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')));
      ul.appendChild(c); nr++;
    });
    sec.appendChild(ul); $('k-res').appendChild(sec);
  });

  // ---------- raqamlar, havoladan ochish ----------
  $('n-m').textContent = K.manba.length; $('n-q').textContent = nq; $('n-x').textContent = nx; $('n-r').textContent = nr;
  filter();
  var h = location.hash.slice(1);
  if (h && document.getElementById(h) && document.getElementById(h).classList.contains('k-src')) {
    open('manbalar'); var t = document.getElementById(h); t.querySelector('details').open = true; setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 50);
  } else open(h || 'manbalar');
  window.addEventListener('hashchange', function () { open(location.hash.slice(1)); });
})();
