// Virtual gid: til va shahar tanlash, obidalar ro'yxati, ovozli o'qish (brauzer ovozi), Google xaritada ochish.
(function () {
  var T = {
    uz: { h: 'Virtual gid', lead: 'Shaharni tanlang va obidalarni birma-bir tomosha qiling.', all: 'Hammasi', see: 'Nimaga e’tibor berish kerak', play: '▶ Tinglash', stop: '■ To‘xtatish', map: 'Xaritada ochish', more: 'Batafsil', novoice: 'Qurilmangizda o‘zbekcha ovoz topilmadi. Matnni o‘qing yoki rus yoki ingliz tilini tanlab tinglang.' },
    ru: { h: 'Виртуальный гид', lead: 'Выберите город и осматривайте памятники по очереди.', all: 'Все', see: 'На что обратить внимание', play: '▶ Слушать', stop: '■ Стоп', map: 'Открыть на карте', more: 'Подробнее', novoice: 'На вашем устройстве нет русского голоса.' },
    en: { h: 'Virtual guide', lead: 'Pick a city and visit the monuments one by one.', all: 'All', see: 'What to look for', play: '▶ Listen', stop: '■ Stop', map: 'Open in maps', more: 'Read more', novoice: 'No English voice was found on your device.' }
  };
  var G = window.GID, q = new URLSearchParams(location.search), syn = window.speechSynthesis, playing = null;
  var lang = T[q.get('til')] ? q.get('til') : (/^ru/.test(navigator.language) ? 'ru' : /^en/.test(navigator.language) ? 'en' : 'uz');
  var city = q.get('shahar') || '';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, text, attrs) { var e = document.createElement(tag); if (text) e.textContent = text; for (var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  function stop() { if (syn) syn.cancel(); if (playing) playing.textContent = T[lang].play; playing = null; }
  function say(btn, text) {
    var was = playing === btn; stop(); if (was) return;
    var voice = syn && syn.getVoices().filter(function (v) { return v.lang.toLowerCase().indexOf(lang) === 0; })[0];
    if (!voice) { $('note').textContent = T[lang].novoice; $('note').hidden = false; $('note').scrollIntoView({ block: 'nearest' }); return; }
    // Uzun matnni gaplarga bo'lib o'qitamiz: ayrim brauzerlar uzun matnni yarmida to'xtatadi
    var parts = text.match(/[^.!?]+[.!?]*/g) || [text];
    playing = btn; btn.textContent = T[lang].stop;
    parts.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p); u.voice = voice; u.lang = voice.lang;
      if (i === parts.length - 1) u.onend = function () { if (playing === btn) stop(); };
      syn.speak(u);
    });
  }
  function draw() {
    stop(); var t = T[lang];
    document.documentElement.lang = lang; $('h').textContent = t.h; $('lead').textContent = t.lead; $('note').hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.setAttribute('aria-pressed', b.dataset.l === lang); });
    var box = $('cities'), list = $('list'), seen = {}; box.textContent = ''; list.textContent = '';
    [''].concat(G.map(function (o) { return o.uz.c; })).forEach(function (c) {
      if (seen[c]) return; seen[c] = 1;
      var b = el('button', c ? G.filter(function (o) { return o.uz.c === c; })[0][lang].c : t.all, { type: 'button', 'aria-pressed': c === city });
      b.onclick = function () { city = c; draw(); }; box.appendChild(b);
    });
    G.filter(function (o) { return !city || o.uz.c === city; }).forEach(function (o, i) {
      var d = o[lang], li = el('li'), acts = el('div', '', { 'class': 'gid-acts' });
      li.appendChild(el('small', (i + 1) + ' · ' + d.c)); li.appendChild(el('h2', d.n)); li.appendChild(el('p', d.t));
      if (d.see) { var p = el('p'); p.appendChild(el('b', t.see + ': ')); p.appendChild(document.createTextNode(d.see)); li.appendChild(p); }
      var play = el('button', t.play, { type: 'button' });
      play.onclick = function () { say(play, d.n + '. ' + d.t + ' ' + d.see); };
      acts.appendChild(play);
      acts.appendChild(el('a', t.map, { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.en.n + ', ' + o.en.c + ', Uzbekistan'), target: '_blank', rel: 'noopener' }));
      acts.appendChild(el('a', t.more, { href: (lang === 'uz' ? '/' : '/' + lang + '/') + o.id }));
      li.appendChild(acts); list.appendChild(li);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { lang = b.dataset.l; draw(); }; });
  if (syn) syn.getVoices(); // ovozlar ro'yxatini oldindan yuklash
  window.addEventListener('pagehide', stop);
  draw();
})();
