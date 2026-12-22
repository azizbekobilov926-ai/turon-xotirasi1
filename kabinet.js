/* Shaxsiy kabinet. Hamma ma'lumot faqat shu brauzerda (localStorage) saqlanadi: ro'yxatdan o'tish shart emas. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function date(t) { var d = new Date(t), z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  var KEYS = ['turon-edu', 'turon_stats_v1', 'turon_test_v1', 'turon-saved', 'bt_last', 'bt_streak'];
  var MOVE = KEYS.concat('turon-reyting'); // reyting kaliti: ko'chiriladi, lekin «Hammasini o'chirish» unga tegmaydi (hisob yo'qolmasin)
  var D = window.EDU || { eras: [], groups: [] };

  function render() {
    var done = get('turon-edu', {}), st = get('turon_stats_v1', { q: {} }), saved = get('turon-saved', []);
    var hist = (st.h || []).slice().reverse(), era = st.era || {};
    var lessons = D.eras.filter(function (e) { return done[e.id]; }).length;
    var asked = Object.keys(st.q || {}).length;
    var ok = 0, all = 0; Object.keys(era).forEach(function (k) { ok += era[k][0]; all += era[k][1]; });
    var streak = parseInt(localStorage.getItem('bt_streak') || '0', 10) || 0;

    $('k-sum').innerHTML =
      tile(lessons + '<small> / ' + (D.eras.length || 22) + '</small>', 'dars o‘zlashtirildi', '/edu') +
      tile(hist.length, 'test topshirildi', '/test') +
      tile(all ? Math.round(ok / all * 100) + '%' : '—', 'to‘g‘ri javoblar' + (all ? ' (' + all + ' ta javobdan)' : ''), '/test') +
      tile(asked, 'turli savol ishlangan', '/test') +
      tile(streak, 'kun ketma-ket «Bugun tarixda»', '/bugun') +
      tile(saved.length, 'saqlangan sahifa', '#saqlangan');

    // Davrlar bo'yicha
    var rows = D.eras.map(function (e) {
      var r = era[e.id], pct = r && r[1] ? Math.round(r[0] / r[1] * 100) : null;
      var cls = pct == null ? 'none' : pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low';
      return '<li class="' + cls + '"><a href="/edu#' + esc(e.id) + '"><span class="k-era">' + (done[e.id] ? '<i title="Dars o‘zlashtirilgan">✓</i>' : '') + esc(e.t) + '</span>' +
        '<span class="k-bar" aria-hidden="true"><b style="width:' + (pct || 0) + '%"></b></span>' +
        '<span class="k-pct">' + (pct == null ? 'test yo‘q' : pct + '% · ' + r[1] + ' javob') + '</span></a></li>';
    }).join('');
    $('k-eras').innerHTML = rows || '<li>Darslar ro‘yxati yuklanmadi.</li>';
    var weak = D.eras.filter(function (e) { var r = era[e.id]; return r && r[1] >= 3 && r[0] / r[1] < 0.6; });
    $('k-weak').innerHTML = weak.length
      ? 'Takrorlash kerak: ' + weak.map(function (e) { return '<a href="/edu#' + esc(e.id) + '">' + esc(e.t) + '</a>'; }).join(', ') + '. <a href="/ustoz">Ustoz AI</a> bu mavzularni tushuntirib, qayta tekshiradi; <a href="/test">Aqlli test</a> ham aynan shulardan savol beradi.'
      : all ? 'Zaif mavzu topilmadi. Davom eting!' : 'Test ishlaganingizda bu yerda qaysi davrlarni yaxshi bilishingiz ko‘rinadi.';

    $('k-hist').innerHTML = hist.length ? hist.slice(0, 15).map(function (h) {
      return '<li><span>' + esc(h.name) + '</span><b>' + h.s + ' / ' + h.n + '</b><time>' + date(h.t) + '</time></li>';
    }).join('') : '<li class="k-empty">Hali test topshirilmagan. <a href="/test">Birinchi testni boshlang</a>.</li>';

    $('k-saved').innerHTML = saved.length ? saved.slice().reverse().map(function (s, i) {
      return '<li><a href="' + esc(s.u) + '">' + esc(s.t) + '</a><button type="button" class="k-del" data-u="' + esc(s.u) + '" aria-label="O‘chirish: ' + esc(s.t) + '">×</button></li>';
    }).join('') : '<li class="k-empty">Shaxs, obida yoki maqola sahifasidagi «☆ Saqlash» tugmasini bosing — sahifa shu yerda paydo bo‘ladi.</li>';
  }
  function tile(n, label, href) { return '<a class="k-tile" href="' + href + '"><b>' + n + '</b><span>' + label + '</span></a>'; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.k-del'); if (!b) return;
    var u = b.getAttribute('data-u');
    try { localStorage.setItem('turon-saved', JSON.stringify(get('turon-saved', []).filter(function (s) { return s.u !== u; }))); } catch (err) {}
    render();
  });

  // ---------- oflayn ----------
  var note = $('k-off-note'), btn = $('k-off');
  function size() {
    if (!navigator.storage || !navigator.storage.estimate) return;
    navigator.storage.estimate().then(function (s) { $('k-off-size').textContent = 'Qurilmada band joy: ' + (s.usage / 1048576).toFixed(1) + ' MB.'; });
  }
  if (!('serviceWorker' in navigator) || !window.caches) {
    btn.disabled = true; note.textContent = 'Bu brauzer oflayn saqlashni qo‘llamaydi.';
  } else {
    size();
    btn.addEventListener('click', function () {
      btn.disabled = true; note.textContent = 'Tayyorlanmoqda…';
      Promise.all([fetch('/oflayn.json').then(function (r) { return r.json(); }), navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; })])
        .then(function (res) {
          var urls = res[0], sw = res[1].active, ch = new MessageChannel();
          ch.port1.onmessage = function (m) {
            var d = m.data, pct = Math.round(d.done / d.total * 100);
            note.textContent = 'Saqlanmoqda: ' + pct + '% (' + d.done + ' / ' + d.total + ')';
            $('k-off-bar').value = pct;
            if (d.done === d.total) {
              btn.disabled = false; btn.textContent = 'Qayta saqlash (yangilash)';
              note.textContent = d.failed ? 'Saqlandi, lekin ' + d.failed + ' ta fayl yuklanmadi. Keyinroq qayta bosing.' : 'Tayyor! Sayt endi internetsiz ham ochiladi.';
              try { localStorage.setItem('turon-offline', String(Date.now())); } catch (e) {}
              size();
            }
          };
          sw.postMessage({ type: 'save-all', urls: urls }, [ch.port2]);
        })
        .catch(function () { btn.disabled = false; note.textContent = 'Saqlab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.'; });
    });
    var last = localStorage.getItem('turon-offline');
    if (last) { note.textContent = 'Oxirgi marta saqlangan: ' + date(+last) + '.'; btn.textContent = 'Qayta saqlash (yangilash)'; }
  }

  // ---------- ma'lumotlar ----------
  $('k-export').addEventListener('click', function () {
    var o = { sayt: 'turon-xotirasi', sana: new Date().toISOString(), data: {} };
    MOVE.forEach(function (k) { var v = localStorage.getItem(k); if (v != null) o.data[k] = v; });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }));
    a.download = 'turon-natijalarim.json'; document.body.appendChild(a); a.click(); a.remove();
    $('k-data-note').textContent = 'Fayl yuklab olindi. Boshqa qurilmada «Fayldan tiklash» orqali oching.';
  });
  $('k-import').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    f.text().then(function (t) {
      var o = JSON.parse(t); if (!o || o.sayt !== 'turon-xotirasi' || !o.data) throw Error('format');
      Object.keys(o.data).forEach(function (k) { if (MOVE.indexOf(k) >= 0) localStorage.setItem(k, o.data[k]); });
      $('k-data-note').textContent = 'Natijalar tiklandi.'; render();
    }).catch(function () { $('k-data-note').textContent = 'Bu fayl «Turon xotirasi» natijalari fayli emas.'; });
    this.value = '';
  });
  $('k-clear').addEventListener('click', function () {
    if (!confirm('Barcha natijalar, saqlangan sahifalar va dars belgilari shu brauzerdan o‘chiriladi. Davom etasizmi?')) return;
    KEYS.forEach(function (k) { localStorage.removeItem(k); });
    $('k-data-note').textContent = 'Ma’lumotlar o‘chirildi.'; render();
  });

  render();
})();
