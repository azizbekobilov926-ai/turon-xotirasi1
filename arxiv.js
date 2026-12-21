(function () {
  'use strict';
  var KINDS = { all: 'Barchasi', qolyozma: 'Qo‘lyozmalar', hujjat: 'Tarixiy hujjatlar', surat: 'Eski suratlar', xarita: 'Xaritalar', maqola: 'Ilmiy maqolalar' };
  var kind = 'all', $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }
  function norm(s) { return String(s).toLowerCase().replace(/[‘’ʻʼ'`]/g, ''); }
  // Kichik rasm manba saytidan olinadi; kelmasa, karta rasmsiz qoladi
  function picture(box, src, alt) {
    if (!src) return;
    var img = new Image(); img.alt = alt; img.loading = 'lazy';
    img.onload = function () { box.textContent = ''; box.appendChild(img); };
    img.onerror = function () { box.textContent = 'Rasm ochilmadi — asl sahifada ko‘ring'; };
    img.src = src; box.appendChild(img);
  }
  function load(it, box) {
    if (it.img) return picture(box, it.img, it.t);
    var url = it.met ? 'https://collectionapi.metmuseum.org/public/collection/v1/objects/' + it.met : it.loc ? 'https://www.loc.gov/item/' + it.loc + '/?fo=json' : '';
    if (!url || !window.fetch) return;
    fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      var list = (j.item && j.item.image_url) || j.image_url || [];
      var src = it.met ? j.primaryImageSmall : list[Math.min(2, list.length - 1)];
      picture(box, src, it.t);
    }).catch(function () {});
  }
  var cards = window.ARXIV.map(function (it) {
    var a = el('a', 'ar-card'); a.href = it.u; if (it.k !== 'maqola') { a.target = '_blank'; a.rel = 'noopener'; }
    var pic = el('div', 'ar-pic'); pic.appendChild(el('span', '', KINDS[it.k])); a.appendChild(pic);
    a.appendChild(el('span', 'card__k', KINDS[it.k] + (it.d ? ' · ' + it.d : '')));
    a.appendChild(el('b', '', it.t));
    if (it.o) a.appendChild(el('i', '', it.o));
    a.appendChild(el('span', 'ar-meta', 'Manba: ' + it.s));
    a.appendChild(el('span', 'ar-meta', 'Huquq: ' + it.h));
    load(it, pic);
    return { it: it, node: a, text: norm([it.t, it.o, it.d, it.s, KINDS[it.k]].join(' ')) };
  });
  cards.forEach(function (c) { $('ar-grid').appendChild(c.node); });
  function show() {
    var q = norm($('ar-q').value.trim()), n = 0;
    cards.forEach(function (c) {
      var ok = (kind === 'all' || c.it.k === kind) && (!q || c.text.indexOf(q) >= 0);
      c.node.hidden = !ok; if (ok) n++;
    });
    $('ar-count').textContent = n ? n + ' ta material' : kind === 'hujjat' && !q ? 'Bu bo‘lim hali to‘ldirilmagan.' : 'Hech narsa topilmadi.';
  }
  Object.keys(KINDS).forEach(function (k) {
    var b = el('button', 'ar-tab', KINDS[k]); b.type = 'button'; b.setAttribute('aria-pressed', k === kind);
    b.addEventListener('click', function () {
      kind = k; Array.prototype.forEach.call($('ar-tabs').children, function (x) { x.setAttribute('aria-pressed', x === b); }); show();
    });
    $('ar-tabs').appendChild(b);
  });
  $('ar-q').addEventListener('input', show);
  // /arxiv?q=... — sayt qidiruvidan kelganda shu material ko'rsatiladi
  try { var pq = new URLSearchParams(location.search).get('q'); if (pq) $('ar-q').value = pq; } catch (e) {}
  show();
})();
