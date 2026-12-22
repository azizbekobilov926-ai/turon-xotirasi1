/* Oylik reyting sahifasi. Savol, vaqt va ballni server hisoblaydi (api/reyting.js); bu yerda faqat ko'rinish. */
(function () {
  'use strict';
  var KEY = 'turon-reyting', $ = function (id) { return document.getElementById(id); };
  var OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var XATO = {
    ism: 'Ismni harflar bilan yozing (2–24 belgi).', tg: 'Telegram nomini to‘g‘ri yozing, masalan: @username',
    band: 'Bu Telegram nomi allaqachon ro‘yxatda. Boshqa qurilmadan kirgan bo‘lsangiz, @Obilov06 ga yozing: hisobingizni tiklab beradi.',
    limit: 'Juda ko‘p so‘rov yuborildi. Bir daqiqadan keyin qayta urinib ko‘ring.', vaqt: 'Bugungi test vaqti tugagan. Ertaga yana urinib ko‘ring.',
    tugadi: 'Bugungi testni topshirib bo‘lgansiz. Ertaga yangisi ochiladi.', blok: 'Hisobingiz reytingdan chiqarilgan. Savol bo‘lsa, @Obilov06 ga yozing.',
    parol: 'Parol noto‘g‘ri.', 'parol-yoq': 'Vercel’da REYTING_ADMIN_KEY hali qo‘yilmagan.', kalit: 'Hisob topilmadi. Qaytadan ro‘yxatdan o‘ting.'
  };
  var H = null, timer = null, box = $('r-men');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function key() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setKey(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} }
  function oy(m) { return OY[+m.slice(5) - 1] + ' ' + m.slice(0, 4); }
  function min(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function msg(e) { return XATO[e.message] || 'Server bilan bog‘lanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.'; }
  function api(body) {
    var o = { headers: { 'x-reyting': key() } };
    if (body) { o.method = 'POST'; o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(body); }
    return fetch('/api/reyting', o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw Error(j.error || 'tarmoq'); return j; });
    });
  }

  function load() {
    return api().then(function (d) { H = d; if (key() && !d.men) setKey(''); draw(); }).catch(function (e) {
      box.innerHTML = '<p>' + (e.message === 'off' ? 'Reyting tez orada ishga tushadi.' : esc(msg(e))) + '</p>';
      $('r-list').innerHTML = '<p class="mute">Hozircha ro‘yxat yo‘q.</p>';
    });
  }
  function rows(list) {
    return '<table class="r-t"><thead><tr><th scope="col">O‘rin</th><th scope="col">O‘quvchi</th><th scope="col">Kun</th><th scope="col">Ball</th></tr></thead><tbody>' +
      list.map(function (r) { return '<tr class="' + (r.men ? 'men ' : '') + (r.orin <= H.golib ? 'top' : '') + '"><td>' + r.orin + '</td><td>' + esc(r.ism) + (r.men ? ' <small>(siz)</small>' : '') + '</td><td>' + r.kun + '</td><td><b>' + r.ball + '</b></td></tr>'; }).join('') + '</tbody></table>';
  }
  function draw() {
    $('r-oy').textContent = oy(H.oy);
    document.querySelectorAll('[data-golib]').forEach(function (n) { n.textContent = H.golib; });
    document.querySelectorAll('[data-kun]').forEach(function (n) { n.textContent = H.minKun; });
    $('r-list').innerHTML = H.royxat.length ? rows(H.royxat) : '<p class="mute">Bu oy hali hech kim test topshirmagan. Birinchi bo‘ling!</p>';
    var g = H.goliblar; $('r-gol').hidden = !g.length;
    if (g.length) { $('r-gol-t').textContent = 'G‘oliblar: ' + oy(H.otganOy); $('r-gol-l').innerHTML = rows(g); }
    drawMe();
  }
  function drawMe(note) {
    var m = H.men;
    if (!m) {
      box.innerHTML = '<h2>Reytingga qo‘shiling</h2><form id="r-form" class="r-form"><label for="r-ism">Ismingiz yoki taxallusingiz <small>(hammaga ko‘rinadi)</small></label><input id="r-ism" required minlength="2" maxlength="24" autocomplete="nickname">' +
        '<label for="r-tg">Telegram nomingiz <small>(faqat muallif ko‘radi, sovrin uchun kerak)</small></label><input id="r-tg" required placeholder="@username" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        '<button class="btn" type="submit">Qo‘shilish</button></form><p class="r-note" role="status" id="r-note">' + esc(note || '') + '</p>';
      return;
    }
    var won = H.goliblar.some(function (r) { return r.men; });
    box.innerHTML = (won ? '<p class="r-won"><b>Tabriklaymiz!</b> O‘tgan oy g‘olibisiz: 1 oylik Premium bepul. Yopiq guruhga qo‘shilish uchun <a href="https://t.me/Obilov06" target="_blank" rel="noopener">@Obilov06</a> ga yozing.</p>' : '') +
      '<h2>' + esc(m.ism) + '</h2><p class="r-sum"><span><b>' + (m.orin || '—') + '</b> o‘rin</span><span><b>' + m.ball + '</b> ball</span><span><b>' + m.kun + '</b> kun</span></p>' +
      (m.blok ? '<p>' + XATO.blok + '</p>' : m.bugun === 'tugadi' ? '<p>Bugungi natija: <b>' + m.natija.togri + ' / ' + m.natija.jami + '</b>. Keyingi test ertaga ochiladi.</p>' + tahlil(m.natija) :
        m.bugun === 'vaqt' ? '<p>' + XATO.vaqt + '</p>' :
        '<p>' + H.savol + ' ta savol, ' + H.vaqt / 60 + ' daqiqa. Kuniga bitta urinish: boshlagach, vaqt to‘xtamaydi.</p><button class="btn" type="button" id="r-start">' + (m.bugun === 'davom' ? 'Testni davom ettirish' : 'Bugungi testni boshlash') + '</button>') +
      '<p class="r-note" role="status" id="r-note">' + esc(note || '') + '</p>';
  }
  function tahlil(n) {
    return '<details><summary>Javoblar tahlili</summary><ol class="r-tah">' + n.tahlil.map(function (q) {
      var ok = q.siz === q.togri;
      return '<li><b>' + esc(q.q) + '</b><span class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'To‘g‘ri: ' : (q.siz ? 'Siz: ' + esc(q.siz) : 'Javob berilmagan') + '. To‘g‘ri javob: ') + esc(q.togri) + '</span><small>' + esc(q.x) + '</small></li>';
    }).join('') + '</ol></details>';
  }

  // ---------- test ----------
  function quiz(d) {
    var ans = d.savollar.map(function () { return null; }), i = 0, end = Date.now() + d.qoldi * 1000, sent = false;
    function show() {
      var q = d.savollar[i], last = i === ans.length - 1;
      box.innerHTML = '<p class="r-top"><span>' + (i + 1) + ' / ' + ans.length + ' · ' + esc(q.e) + '</span><b id="r-clock" role="timer"></b></p><h2 tabindex="-1">' + esc(q.q) + '</h2><div class="r-o">' +
        q.o.map(function (o, k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (ans[i] === k) + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="r-nav">' + (i ? '<button type="button" class="btn r-gh" data-go="-1">Oldingi</button>' : '') + '<button type="button" class="btn" data-go="1">' + (last ? 'Topshirish' : 'Keyingi') + '</button></div><p class="r-note" role="status" id="r-note"></p>';
      box.querySelector('h2').focus({ preventScroll: true }); tick();
    }
    function tick() {
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)), c = $('r-clock');
      if (c) { c.textContent = min(left); c.className = left <= 30 ? 'low' : ''; }
      if (!left) submit();
    }
    function submit() {
      if (sent) return; sent = true; clearInterval(timer);
      box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      $('r-note').textContent = 'Tekshirilmoqda…';
      api({ a: 'topshir', kun: d.kun, j: ans }).then(function () { box.onclick = null; return load(); }).then(function () { box.scrollIntoView({ block: 'start' }); }).catch(function (e) {
        if (e.message === 'vaqt' || e.message === 'qayta') { box.onclick = null; return load(); }
        sent = false; $('r-note').textContent = msg(e);
        box.querySelectorAll('button').forEach(function (b) { b.disabled = false; });
      });
    }
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || sent) return;
      if (b.dataset.k != null) {
        ans[i] = +b.dataset.k;
        box.querySelectorAll('[data-k]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      } else if (b.dataset.go) {
        var to = i + +b.dataset.go;
        if (to < ans.length) { i = to; return show(); }
        var miss = ans.filter(function (a) { return a === null; }).length;
        if (Date.now() >= end || !miss || confirm(miss + ' ta savolga javob berilmagan. Baribir topshirasizmi?')) submit();
      }
    };
    clearInterval(timer); timer = setInterval(tick, 500); show();
  }

  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'r-form') return; e.preventDefault();
    var b = e.target.querySelector('button'); b.disabled = true;
    api({ a: 'kirish', ism: $('r-ism').value, tg: $('r-tg').value }).then(function (d) { setKey(d.kalit); return load(); })
      .catch(function (err) { b.disabled = false; $('r-note').textContent = msg(err); });
  });
  document.addEventListener('click', function (e) {
    if (e.target.id !== 'r-start') return;
    e.target.disabled = true;
    api({ a: 'boshla' }).then(quiz).catch(function (err) { e.target.disabled = false; $('r-note').textContent = msg(err); });
  });

  // ---------- muallif paneli: /reyting#admin ----------
  var parol = '';
  function admin(extra) {
    return api(Object.assign({ a: 'admin', parol: parol }, extra)).then(function (d) {
      $('a-note').textContent = '';
      var t = function (list) {
        return list.length ? '<div class="r-scroll"><table class="r-t"><thead><tr><th>O‘rin</th><th>O‘quvchi</th><th>Telegram</th><th>Kun</th><th>Ball</th><th></th></tr></thead><tbody>' + list.map(function (r) {
          return '<tr><td>' + r.orin + '</td><td>' + esc(r.ism) + '</td><td><a href="https://t.me/' + esc(r.tg) + '" target="_blank" rel="noopener">@' + esc(r.tg) + '</a></td><td>' + r.kun + '</td><td><b>' + r.ball + '</b></td><td class="a-b"><button type="button" data-amal="tikla" data-id="' + r.id + '" data-n="' + esc(r.ism) + '">Tiklash</button> <button type="button" data-amal="blok" data-id="' + r.id + '" data-n="' + esc(r.ism) + '">Chiqarish</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="mute">Hech kim yo‘q.</p>';
      };
      $('a-out').innerHTML = '<h3>Premium beriladi: ' + oy(d.otganOy) + ' g‘oliblari</h3>' + t(d.goliblar) + '<h3>Shu oy: ' + oy(d.oy) + '</h3>' + t(d.royxat);
    }).catch(function (e) { $('a-note').textContent = msg(e); });
  }
  function hash() { $('admin').hidden = location.hash !== '#admin'; if (!$('admin').hidden) $('admin').scrollIntoView(); }
  addEventListener('hashchange', hash);
  $('a-form').addEventListener('submit', function (e) { e.preventDefault(); parol = $('a-parol').value; admin(); });
  $('a-out').addEventListener('click', function (e) {
    var b = e.target.closest('[data-amal]'); if (!b) return;
    var q = b.dataset.amal === 'blok' ? '«' + b.dataset.n + '» reytingdan chiqariladi va ballari o‘chadi. Buni qaytarib bo‘lmaydi. Davom etasizmi?'
      : '«' + b.dataset.n + '» yangi qurilmada shu Telegram nomi bilan qayta ro‘yxatdan o‘ta oladi, ballari saqlanadi. Ruxsat berasizmi?';
    if (confirm(q)) admin({ amal: b.dataset.amal, id: b.dataset.id });
  });
  load().then(hash);
})();
