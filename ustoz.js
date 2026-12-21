// Ustoz AI — o'quvchi uchun shaxsiy tarix o'qituvchisi.
// Darslarni bosqichma-bosqich tushuntiradi, tekshiruv savollari beradi (xatoda avval maslahat),
// zaif mavzularni eslab qoladi. Erkin savollarga /api/ustoz (Gemini) javob beradi;
// u ishlamasa, javob dars matnidan topiladi — sahifa AI siz ham to'liq ishlaydi.
(function () {
  'use strict';
  var D = window.EDU, $ = function (id) { return document.getElementById(id); };
  var log = $('chat'), form = $('uform'), input = $('uq'), chips = $('chips');
  var ST_KEY = 'turon-ustoz', STAT = 'turon_stats_v1';
  var st = load(ST_KEY, { era: null, seen: {} });
  var era = null, sec = 0, msgs = [], ai = null, busy = false, pending = null;

  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function E(id) { return D.eras.find(function (e) { return e.id === id; }); }

  // ---------- statistika (Test va Kabinet bilan umumiy) ----------
  function qid(q) { var t = q.q + '|' + q.o[0], h = 5381; for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }
  function record(q, good) {
    var db = load(STAT, { q: {} }); db.q = db.q || {};
    var r = db.q[qid(q)] || [0, 0, 0]; r[0] = good ? 1 : 0; r[1]++; if (!good) r[2]++; db.q[qid(q)] = r;
    db.era = db.era || {}; var ea = db.era[q.e] || [0, 0]; ea[1]++; if (good) ea[0]++; db.era[q.e] = ea;
    save(STAT, db);
  }
  function weak() {
    var era = (load(STAT, {}).era) || {};
    return D.eras.map(function (e) { var r = era[e.id]; return { e: e, n: r ? r[1] : 0, acc: r && r[1] ? r[0] / r[1] : null }; })
      .filter(function (x) { return x.n >= 2 && x.acc < 0.7; })
      .sort(function (a, b) { return a.acc - b.acc; }).slice(0, 4);
  }

  // ---------- chat ----------
  function scroll() { log.scrollTop = log.scrollHeight; }
  function say(text, who, extra) {
    var m = el('div', 'msg ' + (who === 'u' ? 'msg--u' : 'msg--a'));
    if (who !== 'u') m.appendChild(el('span', 'msg__who', 'Ustoz'));
    var b = el('div', 'msg__b', text); m.appendChild(b);
    if (extra) m.appendChild(extra);
    log.appendChild(m); scroll();
    return m;
  }
  function note(text) { var m = el('p', 'note', text); log.appendChild(m); scroll(); }
  function typing() { var m = el('div', 'msg msg--a msg--typing'); m.appendChild(el('span', 'msg__who', 'Ustoz')); m.appendChild(el('div', 'msg__b', 'Yozmoqda…')); log.appendChild(m); scroll(); return m; }
  // tugmalar: [[matn, funksiya], ...]
  function offer(list) {
    chips.textContent = '';
    list.forEach(function (c) {
      var b = el('button', 'chip', c[0]); b.type = 'button';
      b.addEventListener('click', function () { chips.textContent = ''; if (c[2] !== false) say(c[0], 'u'); c[1](); });
      chips.appendChild(b);
    });
  }

  // ---------- boshlanish ----------
  function hello() {
    say('Salom! Men Ustoz AI — tarix bo‘yicha shaxsiy o‘qituvchingizman. Mavzuni bosqichma-bosqich tushuntiraman, savol berib tekshiraman, xato qilsangiz avval maslahat beraman. Qaysi mavzudan boshlaymiz?', 'b');
    menu();
  }
  function menu() {
    var l = [];
    if (st.era && E(st.era)) l.push(['Davom ettirish: ' + E(st.era).t, function () { start(st.era); }]);
    var w = weak();
    if (w.length) l.push(['Zaif mavzularim', showWeak]);
    l.push(['Mavzu tanlash', pickEra]);
    l.push(['Tasodifiy 5 savol', function () { era = null; quiz(null, 5); }]);
    offer(l);
  }
  function pickEra() {
    var wrap = el('div', 'eras');
    D.groups.forEach(function (g) {
      var box = el('div', 'eras__g'); box.appendChild(el('b', '', g.t));
      D.eras.filter(function (e) { return e.g === g.id; }).forEach(function (e) {
        var b = el('button', 'era', e.t); b.type = 'button';
        if (st.seen[e.id]) b.classList.add('era--seen');
        b.addEventListener('click', function () { wrap.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); say(e.t, 'u'); start(e.id); });
        box.appendChild(b);
      });
      wrap.appendChild(box);
    });
    say('Davrni tanlang:', 'b', wrap);
    offer([]);
  }
  function showWeak() {
    var w = weak();
    say('Test natijalaringizga ko‘ra eng ko‘p xato qilgan mavzularingiz:\n' + w.map(function (x) { return '- ' + x.e.t + ' — ' + Math.round(x.acc * 100) + '% to‘g‘ri'; }).join('\n') + '\n\nBittasini tanlang, avval qisqa takrorlaymiz, keyin savollar beraman.', 'b');
    offer(w.map(function (x) { return [x.e.t, function () { start(x.e.id, true); }]; }).concat([['Boshqa mavzu', pickEra]]));
  }

  // ---------- dars ----------
  function sections(e) {
    var out = [], cur = null;
    (e.x || []).forEach(function (t) {
      if (t.indexOf('## ') === 0) { cur = { h: t.slice(3), p: [] }; out.push(cur); }
      else { if (!cur) { cur = { h: '', p: [] }; out.push(cur); } cur.p.push(t); }
    });
    return out;
  }
  function start(id, review) {
    era = E(id); sec = 0; st.era = id; save(ST_KEY, st); msgs = [];
    $('topic').textContent = era.t + ' · ' + era.y;
    if (review) { summary(); offer([['Savollarni boshlash', function () { quiz(era.id, 5); }], ['To‘liq tushuntir', explain]]); return; }
    say('«' + era.t + '» (' + era.y + ').\n\n' + era.s, 'b');
    offer([['Tushuntirib bering', explain], ['Qisqa konspekt', function () { summary(); after(); }], ['Meni sinab ko‘ring', function () { quiz(era.id, 5); }], ['Boshqa mavzu', pickEra]]);
  }
  function after() {
    offer([['Meni sinab ko‘ring', function () { quiz(era.id, 5); }], ['Tushuntirib bering', function () { sec = 0; explain(); }], ['Boshqa mavzu', pickEra]]);
  }
  function explain() {
    var s = sections(era)[sec];
    if (!s) {
      st.seen[era.id] = 1; save(ST_KEY, st);
      say('Barakalla, «' + era.t + '» mavzusini oxirigacha ko‘rib chiqdik! Endi bilimingizni mustahkamlash uchun 5 ta savol beraman.', 'b');
      offer([['Boshladik', function () { quiz(era.id, 5); }], ['Qisqa konspekt', function () { summary(); after(); }], ['Boshqa mavzu', pickEra]]);
      return;
    }
    var all = sections(era).length;
    say((s.h ? s.h + ' (' + (sec + 1) + '/' + all + ')\n\n' : '') + s.p.join('\n\n'), 'b');
    offer([
      ['Tushunarli, tekshiring', function () { checkOne(function () { sec++; explain(); }); }],
      ['Soddaroq tushuntiring', simpler],
      ['Keyingisi', function () { sec++; explain(); }],
    ]);
  }
  function simpler() {
    var s = sections(era)[sec];
    askAI('Shu qismni soddaroq tushuntiring: «' + (s.h || era.t) + '»', 'simple', function () {
      // AI bo'lmasa: shu davrning asosiy voqealari bilan soddalashtiramiz
      say('Oddiy qilib aytganda: ' + era.s + '\n\nEsda qolishi uchun asosiy sanalar:\n' + era.ev.slice(0, 4).map(function (v) { return '- ' + v[0] + ': ' + v[1]; }).join('\n'), 'a');
    }, function () {
      offer([['Tushunarli, tekshiring', function () { checkOne(function () { sec++; explain(); }); }], ['Keyingisi', function () { sec++; explain(); }]]);
    });
  }
  function summary() {
    say('«' + era.t + '» — qisqa konspekt\n\n' + era.s + '\n\nAsosiy voqealar:\n' + era.ev.map(function (v) { return '- ' + v[0] + ': ' + v[1]; }).join('\n') +
      (era.ps.length ? '\n\nDavr siymolari: ' + era.ps.map(function (p) { return p[1]; }).join(', ') : ''), 'b');
  }

  // ---------- savollar ----------
  var asked = {};
  function pool(id) {
    var l = D.q.filter(function (q) { return !id || q.e === id; });
    var fresh = l.filter(function (q) { return !asked[qid(q)]; });
    if (fresh.length < 1) { asked = {}; fresh = l; }
    return shuffle(fresh);
  }
  function checkOne(next) { var q = pool(era.id)[0]; if (!q) return next(); ask(q, function () { offer([['Davom etamiz', next], ['Yana bitta savol', function () { checkOne(next); }]]); }); }
  function quiz(id, n) {
    var list = pool(id).slice(0, n), i = 0, ok = 0, wrongEras = {};
    say(id ? '«' + E(id).t + '» bo‘yicha ' + list.length + ' ta savol. Xato qilsangiz, avval maslahat beraman — yana bir urinib ko‘rasiz.' : 'Turli davrlardan ' + list.length + ' ta savol. Omad!', 'b');
    (function nxt() {
      if (i >= list.length) return finish();
      ask(list[i], function (first) { if (first) ok++; else wrongEras[list[i].e] = 1; i++; nxt(); }, (i + 1) + '/' + list.length);
    })();
    function finish() {
      var pct = Math.round(ok / list.length * 100);
      var t = 'Natija: birinchi urinishda ' + ok + ' / ' + list.length + ' (' + pct + '%). ';
      t += pct === 100 ? 'Ajoyib! Bu mavzuni yaxshi bilasiz.' : pct >= 60 ? 'Yaxshi! Biroz takrorlasak, mukammal bo‘ladi.' : 'Hechqisi yo‘q — xatolar o‘rganishning bir qismi. Keling, mavzuni qayta ko‘rib chiqamiz.';
      var we = Object.keys(wrongEras).map(E).filter(Boolean);
      if (we.length && !id) t += '\n\nTakrorlash kerak: ' + we.map(function (e) { return e.t; }).join(', ') + '.';
      say(t, 'b');
      var l = [];
      if (id && pct < 100) l.push(['Mavzuni qayta tushuntiring', function () { sec = 0; explain(); }]);
      we.slice(0, 2).forEach(function (e) { if (!id) l.push([e.t + 'ni o‘rganish', function () { start(e.id); }]); });
      l.push(['Yana 5 savol', function () { quiz(id, 5); }], ['Boshqa mavzu', pickEra]);
      offer(l);
    }
  }
  // bitta savol: 1-xato — maslahat (2 ta noto'g'ri javob o'chadi), 2-xato — izoh
  function ask(q, done, counter) {
    asked[qid(q)] = 1; offer([]);
    var right = q.o[0], opts = shuffle(q.o), tries = 0;
    var box = el('div', 'opts');
    var m = say((counter ? counter + '. ' : '') + q.q, 'b', box);
    opts.forEach(function (o) {
      var b = el('button', 'opt', o); b.type = 'button';
      b.addEventListener('click', function () {
        if (b.disabled) return;
        tries++;
        if (o === right) {
          b.classList.add('opt--ok'); box.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          if (tries === 1) record(q, true);
          say(tries === 1 ? praise() + ' ' + q.x : 'To‘g‘ri, endi topdingiz! ' + q.x, 'b');
          done(tries === 1);
        } else if (tries === 1) {
          record(q, false);
          b.classList.add('opt--no'); b.disabled = true;
          var wrong = opts.filter(function (x) { return x !== right && x !== o; });
          var off = wrong[0];
          box.querySelectorAll('button').forEach(function (x) { if (x.textContent === off) { x.disabled = true; x.classList.add('opt--off'); } });
          say(hint(q, o), 'b');
        } else {
          b.classList.add('opt--no');
          box.querySelectorAll('button').forEach(function (x) { x.disabled = true; if (x.textContent === right) x.classList.add('opt--ok'); });
          say('Bu safar ham xato. To‘g‘ri javob: ' + right + '.\n' + q.x + '\n\nBu savolni keyinroq yana so‘rayman.', 'b');
          done(false);
        }
      });
      box.appendChild(b);
    });
    m.classList.add('msg--q');
  }
  function praise() { var p = ['To‘g‘ri!', 'Barakalla!', 'Zo‘r!', 'Ofarin, to‘g‘ri!', 'Aynan shunday!']; return p[Math.random() * p.length | 0]; }
  function hint(q, picked) {
    var e = E(q.e), t = 'Afsus, «' + picked + '» emas. Maslahat: bitta noto‘g‘ri javobni olib tashladim.';
    if (e) {
      // savoldagi so'zlarga eng yaqin voqeani maslahat sifatida ko'rsatamiz (javobni oshkor qilmasdan)
      var right = q.o[0].toLowerCase(), words = words_(q.q);
      var best = null, sc = 0;
      e.ev.concat((e.x || []).filter(function (t) { return t.indexOf('## ') !== 0; }).map(function (t) { return ['', t]; })).forEach(function (v) {
        var s = 0, w = words_(v[1]); words.forEach(function (x) { if (w.indexOf(x) >= 0) s++; });
        if (s > sc && (v[0] + ' ' + v[1]).toLowerCase().indexOf(right) < 0) { sc = s; best = v[1]; }
      });
      t += best && sc >= 2 ? '\nEslab ko‘ring: ' + firstSentence(best) : '\nBu savol «' + e.t + '» (' + e.y + ') davriga oid.';
    }
    return t + ' Yana bir urinib ko‘ring.';
  }
  function words_(s) { return String(s).toLowerCase().replace(/[^a-zа-яё0-9‘ʻ’'\s-]/gi, ' ').split(/\s+/).filter(function (w) { return w.length > 3; }); }
  function firstSentence(t) { var m = /^.{20,220}?[.!?](\s|$)/.exec(t); return m ? m[0].trim() : t.slice(0, 200); }

  // ---------- erkin savol ----------
  function askAI(text, mode, fallback, then) {
    if (busy) return; busy = true;
    var fin = function () { busy = false; if (then) then(); };
    if (ai === false) { if (fallback.length) fallback(fin); else { fallback(); fin(); } return; }
    // AI ga faqat erkin savol-javoblar tarixi yuboriladi (msgs)
    var tp = typing();
    if (msgs.length && msgs[msgs.length - 1].r === 'u') msgs.pop();
    msgs.push({ r: 'u', t: text }); msgs = msgs.slice(-10);
    var hist = msgs.slice();
    fetch('/api/ustoz', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ era: era && era.id, mode: mode, msgs: hist }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        tp.remove();
        if (x.j && x.j.answer) { ai = true; say(x.j.answer, 'a'); msgs.push({ r: 'a', t: x.j.answer }); }
        else {
          if (x.s === 503 || x.s === 502 || x.s === 404) ai = false;
          if (x.s === 429) note('Juda ko‘p so‘rov — bir daqiqadan so‘ng yana urinib ko‘ring. Hozircha darsdan javob beraman.');
          return new Promise(function (ok) { if (fallback.length) fallback(ok); else { fallback(); ok(); } });
        }
      })
      .catch(function () { tp.remove(); return new Promise(function (ok) { if (fallback.length) fallback(ok); else { fallback(); ok(); } }); })
      .then(fin);
  }
  // AI ishlamasa: avval saytning Turon AI bilim bazasidan (shaxslar, sulolalar, sanalar), keyin dars matnidan javob
  var kb = null;
  function loadKB(cb) {
    if (kb !== null) return cb(kb);
    var add = function (src, next) { var sc = document.createElement('script'); sc.src = src; sc.onload = next; sc.onerror = function () { kb = false; cb(kb); }; document.head.appendChild(sc); };
    add('/turon-ai-data.js', function () {
      add('/turon-ai.js', function () { try { kb = window.TuronAI.create(window.TURON_DATA); } catch (e) { kb = false; } cb(kb); });
    });
  }
  function localAnswer(q, then) {
    loadKB(function (bot) {
      var r = bot && bot.ask(q, null);
      if (r && r.found && (r.paras.length || r.list.length)) {
        var t = (r.title ? r.title + '\n\n' : '') + r.paras.join('\n\n');
        if (r.list && r.list.length) t += (r.paras.length ? '\n\n' : '') + r.list.slice(0, 8).map(function (x) { return '- ' + (x.b ? x.b + ': ' : '') + x.t; }).join('\n');
        var pg = r.src && r.src.pages && r.src.pages[0];
        say(t + (pg ? '\n\nBatafsil: ' + pg.t + ' (' + pg.url + ')' : ''), 'a');
      } else lessonAnswer(q);
      if (then) then();
    });
  }
  function lessonAnswer(q) {
    var w = words_(q), cands = [];
    (era ? [era] : D.eras).forEach(function (e) {
      var sents = [e.s].concat((e.x || []).filter(function (t) { return t.indexOf('## ') !== 0; }))
        .join(' ').split(/(?<=[.!?])\s+/).concat(e.ev.map(function (v) { return v[0] + ': ' + v[1]; }));
      sents.forEach(function (s) { var sw = words_(s), sc = 0; w.forEach(function (x) { if (sw.some(function (y) { return y.indexOf(x.slice(0, 5)) === 0; })) sc++; }); if (sc) cands.push({ s: s, sc: sc, e: e }); });
    });
    cands.sort(function (a, b) { return b.sc - a.sc; });
    var top = cands.slice(0, 3).filter(function (c) { return c.sc >= Math.min(2, w.length); });
    if (!top.length) { say('Bu savolga saytdagi materiallardan aniq javob topa olmadim — taxmin qilmayman. Savolni boshqacha yozing (shaxs, sulola yoki yil nomini aniq kiriting).', 'a'); return; }
    say('Darsdan topganlarim:\n' + top.map(function (c) { return '- ' + c.s + (era ? '' : ' («' + c.e.t + '»)'); }).join('\n') + '\n\nYana savol bering yoki tekshiruvga o‘tamiz.', 'a');
  }
  function openQuestion() {
    var e = era || E(st.era) || D.eras[0]; era = e;
    var qs = ['«' + e.t + '» davrining eng muhim voqeasi nima edi va u nega muhim?', '«' + e.t + '» davrida xo‘jalik va madaniyat qanday rivojlandi? O‘z so‘zlaringiz bilan yozing.', '«' + e.t + '» davrining keyingi davrlarga qanday ta’siri bo‘ldi?'];
    var q = qs[Math.random() * qs.length | 0];
    say('Ochiq savol (3–5 gap bilan javob yozing, men baholayman):\n\n' + q, 'b');
    pending = { q: q };
    input.placeholder = 'Javobingizni yozing…'; input.focus(); offer([['Bekor qilish', function () { pending = null; input.placeholder = 'Savolingizni yozing…'; after(); }, false]]);
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var t = input.value.trim(); if (!t || busy) return;
    input.value = ''; say(t, 'u'); offer([]);
    if (pending) {
      var p = pending; pending = null; input.placeholder = 'Savolingizni yozing…';
      askAI('Savol: ' + p.q + '\nMening javobim: ' + t, 'check', function () {
        say('Hozir AI javobingizni baholay olmaydi. O‘zingiz solishtiring — namunaviy javob:\n\n' + era.s + '\n\nAsosiy voqealar:\n' + era.ev.slice(0, 4).map(function (v) { return '- ' + v[0] + ': ' + v[1]; }).join('\n'), 'a');
      }, function () { if (era) after(); else menu(); });
      return;
    }
    askAI(t, 'ask', function (done) { localAnswer(t, done); }, function () { if (era) after(); else menu(); });
  });
  $('restart').addEventListener('click', function () { log.textContent = ''; msgs = []; era = null; pending = null; $('topic').textContent = 'Mavzu tanlanmagan'; hello(); });
  $('openq').addEventListener('click', function () { if (busy) return; say('Ochiq savol bering', 'u'); openQuestion(); });

  var h = location.hash.slice(1);
  if (h && E(h)) { say('Salom! «' + E(h).t + '» mavzusini birga o‘rganamiz.', 'b'); start(h); } else hello();
})();
