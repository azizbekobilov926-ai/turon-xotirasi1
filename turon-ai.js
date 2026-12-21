/* TURON AI — 1-versiya. Saytdagi materiallardan javob qidiradigan yordamchi.
   Tashqi xizmat yoki API kalit ishlatmaydi; topilmagan narsani o'ylab topmaydi. */
(function (root) {
  'use strict';

  // ---------- MATN ----------
  var CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',ъ:'',ь:'',ы:'i',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[а-яёўқғҳ]/g, function (c) { return CYR[c] !== undefined ? CYR[c] : c; })
      .replace(/[‘’ʻʼ'`´]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  var SUFFIX = /^(lar)?(imiz|im|ing|i|si)?(ning|ni|ga|ka|qa|da|dan|niki)?(dagi|gacha|chi|mi|day|dek)?$/;
  function wordIs(token, word) {
    return token === word || (word.length >= 3 && token.indexOf(word) === 0 && SUFFIX.test(token.slice(word.length)));
  }
  function near(a, b) { // bitta harf xatosi
    if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, miss = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++miss > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return miss + (a.length - i) + (b.length - j) <= 1;
  }
  var STOP = {};
  ('va bu u shu osha qaysi qanday qanaqa nima nimalar nimani kim kimlar kimning qachon qayerda qayer qayerga necha nechanchi haqida haqda uchun bilan ham emas edi ekan bolgan bolib boldi boladi qilgan qildi qilib ber bering ayt aytib yoz gapirib menga malumot uning unda uni yil yili yilda yillar yillarda asr asrda asrlarda davr davri davrida tarix tarixi mashhur eng kerak iltimos qisqacha batafsil hamda yoki esa deb degan keyin oldin bor yoq kabi qancha qayerdan kelgan kelib chiqqan sozi qanchalik qilingan')
    .split(' ').forEach(function (w) { STOP[w] = 1; });
  function stem(w) { return w.length > 5 ? w.replace(/(larning|larni|lari|larda|lardan|lar|ning|dan|ni|ga|da)$/, '') : w; }
  function has(words, t) { var r = t.length >= 8 ? t.slice(0, -3) : t.length === 7 ? t.slice(0, -2) : t; return words.some(function (x) { return x.indexOf(r) === 0; }); }
  function terms(q) { return norm(q).split(' ').filter(function (w) { return w.length > 2 && !STOP[w]; }).map(stem); }
  function sentences(text) { return text.match(/[^.!?]+(?:[.!?]+["»)]*|$)(?=\s+[A-ZА-Я«0-9‘’O]|\s*$)/g) || [text]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- BILIM BAZASI ----------
  var ALIASES = {
    'shaxs:xorazmiy': ['xorazmiy', 'algorazmiy'], 'shaxs:buxoriy': ['imom buxoriy', 'al buxoriy', 'buxoriy'], 'shaxs:forobiy': ['forobiy', 'farobiy'],
    'shaxs:beruniy': ['beruniy'], 'shaxs:ibnsino': ['ibn sino', 'avitsenna', 'abu ali'], 'shaxs:koshgariy': ['koshgariy'], 'shaxs:kubro': ['kubro'],
    'shaxs:manguberdi': ['manguberdi', 'jaloliddin'], 'shaxs:temur': ['amir temur', 'temur', 'sohibqiron', 'tamerlan'], 'shaxs:ulugbek': ['ulugbek'],
    'shaxs:navoiy': ['navoiy', 'navoi', 'alisher'], 'shaxs:bobur': ['bobur'], 'shaxs:abulgoziy': ['abulgoziy'], 'shaxs:behbudiy': ['behbudiy'],
    'shaxs:tomaris': ['tomaris'], 'shaxs:spitamen': ['spitamen'], 'shaxs:fargoniy': ['fargoniy'], 'shaxs:termiziy': ['termiziy', 'imom termiziy'],
    'shaxs:hakim': ['hakim termiziy', 'hakim at termiziy'], 'shaxs:moturidiy': ['moturidiy'], 'shaxs:rudakiy': ['rudakiy'], 'shaxs:narshaxiy': ['narshaxiy'],
    'shaxs:yusuf': ['yusuf xos hojib', 'xos hojib'], 'shaxs:yugnakiy': ['yugnakiy'], 'shaxs:yassaviy': ['yassaviy'], 'shaxs:gijduvoniy': ['gijduvoniy'],
    'shaxs:marginoniy': ['marginoniy'], 'shaxs:zamaxshariy': ['zamaxshariy'], 'shaxs:temurmalik': ['temur malik'], 'shaxs:naqshband': ['naqshband'],
    'shaxs:qozizoda': ['qozizoda'], 'shaxs:koshiy': ['koshiy'], 'shaxs:qushchi': ['ali qushchi', 'qushchi'], 'shaxs:boyqaro': ['boyqaro'],
    'shaxs:behzod': ['behzod'], 'shaxs:abdullaxon': ['abdullaxon'], 'shaxs:mashrab': ['mashrab'], 'shaxs:nodira': ['nodira', 'nodirabegim'],
    'shaxs:ogahiy': ['ogahiy'], 'shaxs:muqimiy': ['muqimiy'], 'shaxs:furqat': ['furqat'], 'shaxs:munavvar': ['munavvarqori', 'munavvar qori'],
    'shaxs:avloniy': ['avloniy'], 'shaxs:fitrat': ['fitrat'], 'shaxs:cholpon': ['cholpon', 'chulpon'], 'shaxs:qodiriy': ['qodiriy'],
    'davr:tosh': ['tosh asri'], 'davr:bronza': ['bronza'], 'davr:ilkdavlat': ['ilk davlat'], 'davr:iskandar': ['iskandar zulqarnayn', 'iskandar', 'aleksandr'],
    'davr:arab': ['arab', 'arablar', 'xalifalik', 'qutayba'], 'davr:mogul': ['mogul', 'mogullar', 'chingizxon'], 'davr:xonlik': ['uch xonlik', 'xonliklar'],
    'davr:rossiya': ['rossiya', 'chor'], 'davr:jadid': ['jadid', 'jadidlar', 'jadidchilik'], 'davr:sovet': ['sovet', 'qatagon'], 'davr:mustaqil': ['mustaqillik', 'mustaqil'],
    'obida:registon': ['registon'], 'obida:kalon': ['kalon', 'minorai kalon'], 'obida:kalta': ['kalta minor'], 'obida:guriamir': ['gori amir', 'guri amir'],
    'obida:somoniy': ['somoniy maqbara', 'somoniylar maqbarasi'], 'obida:rasadxona': ['rasadxona'], 'obida:shohizinda': ['shohi zinda', 'shohizinda'],
    'obida:oqsaroy': ['oqsaroy', 'oq saroy'], 'obida:ichanqala': ['ichan qala', 'ichon qala'], 'obida:fayoztepa': ['fayoztepa'],
    'obida:bibixonim': ['bibixonim'], 'obida:mirarab': ['mir arab', 'miri arab'], 'obida:ark': ['ark qalasi', 'buxoro arki'], 'obida:chorminor': ['chor minor', 'chorminor'],
    'obida:orda': ['xudoyorxon ordasi', 'orda'], 'obida:islomxoja': ['islomxoja', 'islom xoja'], 'obida:rabot': ['raboti malik'], 'obida:ayozqala': ['ayozqala', 'ayoz qala'],
    'maqola:ipak-yoli': ['ipak yoli'], 'maqola:boburnoma': ['boburnoma'], 'maqola:xamsa': ['xamsa'], 'maqola:mamun': ['mamun akademiyasi', 'mamun'],
    'maqola:qogoz': ['qogoz', 'qogozi'], 'maqola:afrosiyob': ['afrosiyob'], 'maqola:budda-termiz': ['buddaviylik', 'budda']
  };
  // Har bir davr uchun chuqurroq o'rganishga mo'ljallangan birlamchi manbalar
  var ERA_SRC = {
    ilkdavlat: ['«Avesto»', 'Gerodot, «Tarix»'], ahamoniy: ['Gerodot, «Tarix»', 'Behistun yozuvi'], iskandar: ['Arrian, «Iskandarning yurishlari»', 'Kursiy Ruf, «Makedoniyalik Iskandar tarixi»'],
    yunon: ['Strabon, «Geografiya»'], kushon: ['Rabotak yozuvi'], eftal: ['Tabariy, «Tarix ar-rusul val-muluk»'], turk: ['O‘rxun bitiklari'],
    arab: ['Tabariy, «Tarix ar-rusul val-muluk»', 'Narshaxiy, «Tarixi Buxoro»'], somoniy: ['Narshaxiy, «Tarixi Buxoro»'], qorax: ['Ibn al-Asir, «Al-Komil fit-tarix»'],
    xorazmshoh: ['Juvayniy, «Tarixi Jahongusho»', 'Nasaviy, «Siyrat as-sulton Jaloliddin»'], mogul: ['Juvayniy, «Tarixi Jahongusho»', 'Rashididdin, «Jome ut-tavorix»'],
    temur: ['Sharafiddin Ali Yazdiy, «Zafarnoma»', 'Nizomiddin Shomiy, «Zafarnoma»'], temuriy: ['Abdurazzoq Samarqandiy, «Matlai sa’dayn»', 'Bobur, «Boburnoma»'],
    shayboniy: ['Hofiz Tanish Buxoriy, «Abdullanoma»'], xonlik: ['Abulg‘oziy, «Shajarayi turk»', 'Munis va Ogahiy, «Firdavs ul-iqbol»']
  };
  var MONTHS = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];

  function create(D) {
    var ents = [], byKey = {};
    D.docs.forEach(function (d) {
      var e = Object.assign({ key: d.type + ':' + d.id }, d);
      var al = (ALIASES[e.key] || []).slice();
      if (d.type === 'shahar') al = al.concat([d.name].concat(String(d.alt || '').split(',')).map(norm).filter(Boolean));
      if (d.type === 'davr' || d.type === 'maqola' || d.type === 'obida') al.push(norm(d.name));
      e.al = al; ents.push(e); byKey[e.key] = e;
    });
    D.dynasties.forEach(function (d) {
      var e = { key: 'sulola:' + d.id, type: 'sulola', id: d.id, name: d.n, years: d.y, era: d.era, lead: d.s, d: d, al: d.al.concat(norm(d.n)), url: '/muzey#davr-' + d.era, text: [] };
      var era = byKey['davr:' + d.era];
      if (era) e.text = era.text;
      ents.push(e); byKey[e.key] = e;
    });

    var passages = [];
    ents.forEach(function (e) {
      if (e.type === 'sulola') return;
      if (e.lead) passages.push({ e: e, h: '', t: e.lead });
      e.text.forEach(function (p) { passages.push({ e: e, h: p[0], t: p[1] }); });
    });
    passages.forEach(function (p) { p.w = norm(p.e.name + ' ' + p.h + ' ' + p.t).split(' '); });

    // Savoldagi mavzuni (shaxs, davlat, obida...) topish
    var PRIORITY = { sulola: 6, shaxs: 5, obida: 4, davr: 3, maqola: 2, shahar: 1 };
    function findEntities(q, type) {
      var toks = norm(q).split(' '), hits = [];
      ents.forEach(function (e) {
        if (type && e.type !== type) return;
        e.al.forEach(function (a) {
          var w = a.split(' ');
          for (var i = 0; i + w.length <= toks.length; i++) {
            var ok = 0, fuzzy = false;
            for (var j = 0; j < w.length; j++) {
              var t = toks[i + j];
              if (j < w.length - 1 ? t === w[j] : wordIs(t, w[j])) ok++;
              else if (near(t, w[j])) { ok++; fuzzy = true; }
            }
            if (ok === w.length) hits.push({ e: e, from: i, to: i + w.length, score: a.length * 10 + PRIORITY[e.type] - (fuzzy ? 25 : 0) });
          }
        });
      });
      hits.sort(function (a, b) { return b.score - a.score; });
      var used = {}, out = [], seen = {};
      hits.forEach(function (h) {
        for (var i = h.from; i < h.to; i++) if (used[i]) return;
        for (var k = h.from; k < h.to; k++) used[k] = 1;
        if (!seen[h.e.key]) { seen[h.e.key] = 1; out.push(h); }
      });
      out.sort(function (a, b) { return a.from - b.from; });
      return out.map(function (h) { return h.e; });
    }

    function sources(e) {
      var s = { pages: [], primary: [], works: [] };
      if (!e) return s;
      var label = e.type === 'sulola' || e.type === 'davr' ? 'Xronologiya: ' : e.type === 'shahar' ? 'Xarita: ' : '';
      var pageName = e.type === 'sulola' ? (byKey['davr:' + e.era] || e).name : e.name;
      s.pages.push({ t: label + pageName, url: e.url });
      var era = e.era;
      s.primary = e.type === 'sulola' ? e.d.src.slice() : (ERA_SRC[era] || []).slice();
      s.works = D.works.filter(function (w) { return w.eras.indexOf(era) >= 0; }).slice(0, 2).map(function (w) { return { t: w.title, url: w.url }; });
      return s;
    }
    function reply(e, title, paras, extra) {
      return Object.assign({ found: true, entity: e ? e.key : null, title: title, paras: paras, list: [], src: sources(e), next: [] }, extra || {});
    }
    function allSentences(e) {
      var out = [];
      if (e.lead) sentences(e.lead).forEach(function (s) { out.push({ t: s.trim(), h: '' }); });
      e.text.forEach(function (p) { sentences(p[1]).forEach(function (s) { out.push({ t: s.trim(), h: p[0] }); }); });
      return out;
    }
    function pick(list, rest, boost, n, year) {
      var scored = list.map(function (s, i) {
        var w = norm(s.t).split(' '), score = 0, hit = 0;
        rest.forEach(function (r) { if (has(w, r)) { score += 2 + Math.min(r.length, 10) / 10; hit++; } });
        if (boost && boost.test(w.join(' '))) score += 3;
        if (boost && year && s.t.indexOf(year) >= 0) score += 2;
        return { s: s, i: i, score: score, hit: hit };
      }).filter(function (x) { return x.score > 0 && (!boost || boost.test(norm(x.s.t))); });
      scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
      return scored.slice(0, n);
    }
    function suggest(e) {
      if (e.type === 'shaxs') return [e.name + ' qachon tug‘ilgan?', e.name + ' asarlari', e.name + ' manbalari'];
      if (e.type === 'sulola') return [e.name + ' asoschisi kim?', e.name + ' poytaxti qayer?', e.name + ' qachon quladi?'];
      return [e.name + ' manbalari'];
    }
    function overview(e, note) {
      var paras = [];
      if (e.type === 'sulola') {
        var d = e.d;
        paras.push(d.s);
        paras.push('Yillari: ' + d.y + '. Poytaxti: ' + d.capital + '.' + (d.founder ? ' Asoschisi: ' + d.founder + '.' : ''));
        if (d.rulers.length) paras.push('Mashhur hukmdorlari: ' + d.rulers.join(', ') + '.');
        paras.push(d.end);
      } else {
        if (e.lead) paras.push(e.lead);
        var seen = e.lead ? [norm(e.lead)] : [];
        e.text.filter(function (p) { return seen.indexOf(norm(p[1])) < 0; }).slice(0, 2).forEach(function (p) { paras.push(p[1]); });
      }
      return reply(e, e.name + (e.years ? ' (' + e.years + ')' : ''), paras, { next: suggest(e), note: note });
    }

    // Aniq savol turlari
    function aboutEntity(e, q, rest) {
      var n = norm(q), d = e.d;
      if (/\bmanba/.test(n)) return reply(e, e.name + ': manbalar', ['Quyidagi manbalardan foydalanishingiz mumkin.'], { forceSources: true });
      if (e.type === 'sulola') {
        if (/poytaxt/.test(n)) return reply(e, e.name + ': poytaxti', [cap(d.capital) + '.'], { next: suggest(e) });
        if (/asoschi|asos sol|kim tuzgan|kim tashkil/.test(n)) return d.founder ? reply(e, e.name + ': asoschisi', [cap(d.founder) + '.'], { next: suggest(e) }) : overview(e, 'Asoschisi haqida saytda aniq ma’lumot yo‘q. Umumiy ma’lumot:');
        if (/quladi|qulagan|tugagan|tugadi|tugatil|barham|inqiroz|yiqil/.test(n)) return reply(e, e.name + ': yakuni', [d.end], { next: suggest(e) });
        if (/hukmdor|podsho|xonlari|amirlari|kim boshqar|hukmronlik qil/.test(n) && d.rulers.length) return reply(e, e.name + ': mashhur hukmdorlari', [d.rulers.join(', ') + '.'], { next: suggest(e) });
        if (/qachon|qaysi yil|necha yil|yillari/.test(n)) return reply(e, e.name + ': yillari', [cap(d.y) + '. ' + d.s], { next: suggest(e) });
      }
      if (e.type === 'shaxs') {
        if (/asarlar|asari|kitoblar|nima yozgan|qanday asar|ijodi/.test(n) && e.works.length) return reply(e, e.name + ': asarlari va tegishli manbalar', [], { list: e.works.map(function (w) { return { t: w }; }), next: suggest(e) });
      }
      if (e.type === 'obida' && e.years && /qachon|qaysi (yil|asr)/.test(n)) return reply(e, e.name + ': qurilgan vaqti', [e.years + '.', e.lead], { next: suggest(e) });
      // Tayyor savol-javoblar
      var best = null;
      D.faq.forEach(function (f) {
        if (f.ref !== e.key || !rest.length) return;
        var w = norm(f.q), ok = rest.filter(function (r) { return w.indexOf(r) >= 0; }).length;
        var kind = [/tugil/, /vafot/, /poytaxt/, /asar/].filter(function (k) { return k.test(n); });
        if (ok === rest.length && kind.length && kind.every(function (k) { return k.test(w); })) best = f;
      });
      if (best) return reply(e, best.q, [best.a], { next: suggest(e) });

      var boost = /tugil|tavallud|dunyoga/.test(n) ? /tugil|tavallud|dunyoga kel/ :
        /vafot|halok|qachon olgan|qayerda olgan|oldirilgan/.test(n) ? /vafot|halok|oldirildi|qatl|olamdan/ : null;
      var yrs = String(e.years || '').match(/\d{3,4}/g) || [];
      var year = !boost ? null : boost.source.indexOf('tugil') === 0 ? yrs[0] : yrs[yrs.length - 1];
      var found = pick(allSentences(e), boost ? [] : rest, boost, boost ? 2 : 3, year);
      if (boost && year && found.length && found[0].s.t.indexOf(year) >= 0) found = found.filter(function (x) { return x.s.t.indexOf(year) >= 0; });
      if (boost && found.length) return reply(e, e.name + ' (' + (e.years || '') + ')', found.map(function (x) { return x.s.t; }), { next: suggest(e) });
      if (rest.length === 1 && rest[0].length < 5) return overview(e, 'Savolingizga aniq javob topilmadi. Mavzu bo‘yicha umumiy ma’lumot:');
      if (rest.length) {
        var need = Math.ceil(rest.length / 2);
        var top = Math.max.apply(null, [need].concat(found.map(function (x) { return x.hit; })));
        found = found.filter(function (x) { return x.hit >= top; });
        if (found.length) return reply(e, e.name, found.sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.s.t; }), { next: suggest(e) });
        return overview(e, 'Savolingizga aniq javob topilmadi. Mavzu bo‘yicha umumiy ma’lumot:');
      }
      return overview(e);
    }

    // "Panipat jangi qachon bo'lgan?" kabi savollar taqvimdan javob oladi
    function calendarMatch(q) {
      var n = norm(q);
      if (!/qachon|qaysi (yil|sana|kun)/.test(n)) return null;
      var t = terms(q).filter(function (w) { return !/^(sana|kuni?$)/.test(w); });
      if (t.length < 2) return null;
      var hit = D.calendar.filter(function (c) { var w = norm(c.title).split(' '), all = w.concat(norm(c.text).split(' ')); return t.every(function (x) { return has(all, x); }) && t.some(function (x) { return has(w, x); }); })[0];
      if (!hit) return null;
      return reply(null, hit.title, [hit.d + '-' + MONTHS[hit.m - 1] + (hit.y ? ', ' + hit.y + '-yil' : '') + '.', hit.text],
        { src: { pages: [{ t: hit.url === '/bugun' ? 'Bugun tarixda' : 'Batafsil sahifa', url: hit.url }], primary: [], works: [] } });
    }

    // Sana, yil, asr, ro'yxat
    function byDate(m, d) {
      var list = D.calendar.filter(function (c) { return c.m === m && c.d === d; });
      var title = d + '-' + MONTHS[m - 1];
      if (!list.length) return { found: false, title: title, paras: ['Bu sana bo‘yicha taqvimda voqea topilmadi.'], list: [], src: { pages: [{ t: 'Bugun tarixda', url: '/bugun' }], primary: [], works: [] }, next: [] };
      return reply(null, title + ' — tarixda', [], {
        list: list.map(function (c) { return { b: c.y ? c.y + '-yil' : 'An’ana', t: c.title + '. ' + c.text }; }),
        src: { pages: [{ t: 'Bugun tarixda', url: '/bugun' }], primary: [], works: [] }
      });
    }
    function uniqueEvents(list) {
      var seen = {};
      return list.filter(function (ev) { var k = ev.y + '|' + norm(ev.what).slice(0, 25); if (seen[k]) return false; seen[k] = 1; return true; });
    }
    function eventReply(title, list, intro) {
      var urls = {}, pages = [];
      list.forEach(function (ev) {
        if (urls[ev.url] || pages.length >= 4) return;
        urls[ev.url] = 1;
        var era = ev.era && byKey['davr:' + ev.era];
        var ent = era || ents.filter(function (e) { return e.url === ev.url; })[0];
        pages.push({ t: era ? 'Xronologiya: ' + era.name : ent ? ent.name : 'Bugun tarixda', url: ev.url });
      });
      return reply(null, title, intro ? [intro] : [], { list: list.map(function (ev) { return { b: ev.when, t: ev.what }; }), src: { pages: pages, primary: [], works: [] } });
    }
    var ROMAN = { i:1,ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8,ix:9,x:10,xi:11,xii:12,xiii:13,xiv:14,xv:15,xvi:16,xvii:17,xviii:18,xix:19,xx:20,xxi:21 };
    function timeQuery(q, hasEntity) {
      var n = norm(q), m;
      var bc = /\bmil(\b|oddan) avv|\bm a\b|miloddan avvalgi/.test(n);
      if (/\bbugun\b/.test(n) && !hasEntity) { var t = new Date(); return byDate(t.getMonth() + 1, t.getDate()); }
      m = n.match(new RegExp('\\b([0-3]?\\d) ?(' + MONTHS.join('|') + '|sentyabr|oktyabr)'));
      if (m) { var name = m[2] === 'sentyabr' ? 'sentabr' : m[2] === 'oktyabr' ? 'oktabr' : m[2]; return byDate(MONTHS.indexOf(name) + 1, Number(m[1])); }
      m = n.match(/\b([ivx]+|\d{1,2}) ?asr/);
      if (m) {
        var c = ROMAN[m[1]] || Number(m[1]);
        if (c >= 1 && c <= 21) {
          var lo = bc ? -c * 100 : (c - 1) * 100 + 1, hi = bc ? -(c - 1) * 100 - 1 : c * 100;
          var dyn = D.dynasties.filter(function (d) { return d.from <= hi && d.to >= lo; });
          var ev = uniqueEvents(D.events.filter(function (e) { return e.y !== null && e.y >= lo && e.y <= hi; })).sort(function (a, b) { return a.y - b.y; });
          if (!dyn.length && !ev.length) return null;
          var title = (bc ? 'Mil. avv. ' : '') + m[1].toUpperCase() + ' asr';
          var r = eventReply(title, ev.slice(0, 12), dyn.length ? 'Shu asrda hukm surgan davlat va sulolalar: ' + dyn.map(function (d) { return d.n + ' (' + d.y + ')'; }).join('; ') + '.' : '');
          if (dyn.length) r.src.primary = dyn.slice(0, 3).map(function (d) { return d.src[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
          return r;
        }
      }
      m = n.match(/\b(\d{3,4})\b/);
      if (m && !hasEntity) {
        var y = bc ? -Number(m[1]) : Number(m[1]);
        var list = uniqueEvents(D.events.filter(function (e) { return e.y === y; }));
        if (list.length) return eventReply(m[1] + '-yil voqealari', list);
        return { found: false, title: m[1] + '-yil', paras: ['Bu yil bo‘yicha saytdagi voqealar ro‘yxatida ma’lumot topilmadi.'], list: [], src: { pages: [], primary: [], works: [] }, next: ['1370-yilda nima bo‘lgan?', 'XV asr'] };
      }
      return null;
    }

    function term(q) {
      var n = norm(q);
      var w = n.replace(/\b(nima|nimani|degani|deganda|atamasi|sozi|manosi|kim|anglatadi|u|bu|deb)\b/g, ' ').replace(/\s+/g, ' ').trim();
      if (!w) return null;
      var hit = D.glossary.filter(function (g) { return g[0].split(/ va |, | \(/).some(function (part) { return wordIs(w, norm(part)); }); })[0];
      if (!hit) return null;
      return reply(null, hit[0], [hit[1]], { src: { pages: [{ t: 'Atamalar lug‘ati', url: '/lugat' }], primary: [], works: [] } });
    }

    function search(q) {
      var rest = terms(q);
      if (!rest.length) return null;
      var df = rest.map(function (r) { return passages.filter(function (p) { return has(p.w, r); }).length; });
      var best = passages.map(function (p) {
        var score = 0, hit = 0;
        rest.forEach(function (r, i) { if (has(p.w, r)) { hit++; score += Math.log(1 + passages.length / (df[i] || 1)); } });
        return { p: p, score: score, hit: hit };
      }).filter(function (x) {
        // Kamida ko'pchilik kalit so'zlar mos kelishi kerak
        return rest.length === 1 ? x.hit === 1 && rest[0].length >= 5 : x.hit >= Math.max(2, Math.ceil(rest.length * 0.7));
      }).sort(function (a, b) { return b.score - a.score; });
      if (!best.length) return null;
      var e = best[0].p.e;
      var paras = best.filter(function (x) { return x.p.e === e; }).slice(0, 2).map(function (x) { return x.p.t; });
      return reply(e, e.name, paras, { note: 'Matn ichidan qidirib topildi:' });
    }

    function ask(q, lastKey) {
      var n = norm(q);
      if (!n) return null;
      if (/^(salom|assalomu alaykum|assalom)\b/.test(n) && n.split(' ').length <= 4) return { found: true, title: 'Vaalaykum assalom!', paras: ['Men TURON AI — Turon tarixi bo‘yicha yordamchiman. Tarixiy shaxs, sulola, davlat, sana yoki obida haqida so‘rang.'], list: [], src: { pages: [], primary: [], works: [] }, next: [] };
      // Tarixga oid bo'lmagan savollar: shahar yoki shaxs nomi bo'lsa ham tarix sahifasini ko'rsatmaymiz
      if (/\b(ob ?havo\w*|havo harorat\w*|valyuta|dollar kursi|kurs(i|ini)? qancha|futbol\w*|oyin natija\w*|retsept\w*|taom tayyorla\w*|telefon narx\w*|narxi qancha|dastur yoz\w*|kod yoz\w*|uy vazifa\w* (matematika|fizika|ingliz)|ish orin\w*|kredit\w*|soat necha|bugun qanday kun)\b/.test(n) && !/\b(tarix\w*|qadimgi|asr\w*|sulola\w*|xonlik|amirlik)\b/.test(n)) {
        return { found: true, title: 'Bu savol tarixga oid emas', paras: ['Men faqat tarix bo‘yicha javob beraman: tarixiy shaxslar, sulolalar, davlatlar, sanalar va obidalar haqida so‘rang.'], list: [], src: { pages: [], primary: [], works: [] }, next: ['Toshkent tarixi', 'Amir Temur kim?', '1370-yilda nima bo‘lgan?'] };
      }
      if (/(sulola|davlat)(lar|lari)?\b.*(royxat|qaysi|barcha|hamma)|(qaysi|barcha|hamma).*(sulolalar|davlatlar)/.test(n) && !/asr/.test(n)) {
        return reply(null, 'Sulolalar va davlatlar', [], {
          list: D.dynasties.map(function (d) { return { b: d.y, t: d.n }; }),
          src: { pages: [{ t: 'Davrlar xronologiyasi', url: '/muzey#xronologiya' }], primary: [], works: [] }
        });
      }
      var found = findEntities(q);
      var time = timeQuery(q, found.length > 0);
      if (time) return time;
      if (!found.length || (found[0].type !== 'shaxs' && found[0].type !== 'sulola')) { var cal = calendarMatch(q); if (cal) return cal; }
      // "u qachon vafot etgan?" — oldingi mavzu davom etadi
      if (!found.length && lastKey && byKey[lastKey] && (/\b(u|uning|unda|uni)\b/.test(n) || (/^(qachon|qayerda|asarlari|manbalari|poytaxti|asoschisi)\b/.test(n) && !terms(q).filter(function (t) { return !/^(tugil|vafot|etgan|asar|manba|poytaxt|asosch|quladi|qulagan)/.test(t); }).length))) found = [byKey[lastKey]];
      if (found.length) {
        var e = found[0];
        if (/poytaxt|asoschi|asos sol|quladi|qulagan|sulola|davlat|hukmdor/.test(n)) { var s = findEntities(q, 'sulola')[0] || found.filter(function (x) { return x.type === 'sulola'; })[0]; if (s) e = s; }
        var names = e.al.concat(found[0].al).join(' ').split(' ');
        var rest = terms(q).filter(function (t) { return !names.some(function (a) { return wordIs(t, a) || t === stem(a) || near(t, a); }) && !/^(manba|sulola|davlat)/.test(t); });
        var r = aboutEntity(e, q, rest);
        found.slice(1, 3).forEach(function (o) { r.next.unshift(o.name + ' haqida'); });
        return r;
      }
      return term(q) || search(q) || {
        found: false, title: 'Ma’lumot topilmadi',
        paras: ['Bu savol bo‘yicha saytda ishonchli ma’lumot topa olmadim, shuning uchun taxmin qilmayman. Savolni boshqacha yozib ko‘ring yoki shaxs, sulola, yil nomini aniq kiriting.'],
        list: [], src: { pages: [{ t: 'Barcha sahifalar', url: '/katalog' }], primary: [], works: [] },
        next: ['Qaysi sulolalar bor?', 'Amir Temur kim?', '1370-yilda nima bo‘lgan?']
      };
    }
    return { ask: ask };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { create: create, norm: norm }; return; }
  root.TuronAI = { create: create, norm: norm }; // Ustoz AI ham shu bilim bazasidan foydalanadi
  if (!document.getElementById('ai-log')) return;

  // ---------- SAHIFA ----------
  var bot = create(root.TURON_DATA), last = null;
  var $ = function (id) { return document.getElementById(id); };
  var log = $('ai-log'), form = $('ai-form'), input = $('ai-q'), toggle = $('ai-src');
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; }
  function link(item) { var a = el('a', '', item.t); a.href = item.url; if (/\.pdf$/.test(item.url)) a.textContent += ' (PDF)'; return a; }
  function chips(list, box) {
    list.slice(0, 4).forEach(function (t) { var b = el('button', 'ai-chip', t); b.type = 'button'; b.addEventListener('click', function () { send(t); }); box.appendChild(b); });
  }
  function group(box, title, items, render) {
    if (!items.length) return;
    box.appendChild(el('h4', '', title));
    var ul = el('ul');
    items.forEach(function (it) { var li = el('li'); li.appendChild(render(it)); ul.appendChild(li); });
    box.appendChild(ul);
  }
  function render(r) {
    var card = el('article', 'ai-a' + (r.found ? '' : ' ai-a--none'));
    if (r.note) card.appendChild(el('p', 'ai-note', r.note));
    card.appendChild(el('h3', '', r.title));
    r.paras.forEach(function (p) { card.appendChild(el('p', '', p)); });
    if (r.list.length) {
      var ul = el('ul', 'ai-list');
      r.list.forEach(function (it) { var li = el('li'); if (it.b) li.appendChild(el('b', '', it.b)); li.appendChild(el('span', '', it.t)); ul.appendChild(li); });
      card.appendChild(ul);
    }
    var s = r.src, total = s.pages.length + s.primary.length + s.works.length;
    if (total) {
      var det = el('details', 'ai-src'); det.open = toggle.checked || !!r.forceSources;
      det.appendChild(el('summary', '', 'Manbalar (' + total + ')'));
      group(det, 'Javob olingan sahifa', s.pages, link);
      group(det, 'Chuqurroq o‘rganish uchun birlamchi manbalar', s.primary, function (t) { return document.createTextNode(t); });
      group(det, 'Muallif ishlari', s.works, link);
      card.appendChild(det);
    }
    if (r.next.length) { var box = el('div', 'ai-chips'); chips(r.next, box); card.appendChild(box); }
    return card;
  }
  function send(q) {
    q = q.trim(); if (!q) return;
    var r = bot.ask(q, last); if (!r) return;
    r.next = r.next.filter(function (t) { return norm(t) !== norm(q); });
    if (r.entity) last = r.entity;
    var me = el('p', 'ai-q', q), card = render(r);
    log.appendChild(me); log.appendChild(card);
    if (!r.found) askAI(q, card);
    input.value = '';
    me.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (window.va) window.va('event', { name: 'turon_ai_savol', data: { topildi: r.found } });
  }
  // Saytda topilmasa — Gemini'dan so'raymiz. Ulanmagan yoki xato bo'lsa, "topilmadi" javobi qoladi.
  function askAI(q, card) {
    if (!root.fetch) return;
    var wait = el('p', 'ai-note', 'Sun’iy intellektdan so‘ralmoqda…');
    card.appendChild(wait);
    fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: q.slice(0, 300) }) })
      .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
      .then(function (data) {
        var box = el('article', 'ai-a ai-a--none');
        box.appendChild(el('p', 'ai-note', 'AI javobi (Google Gemini). Saytdan olinmagan, manbasi yo‘q — xato bo‘lishi mumkin, tekshiring.'));
        data.answer.split(/\n+/).forEach(function (p) { box.appendChild(el('p', '', p)); });
        card.replaceWith(box);
      })
      .catch(function (status) {
        if (status === 429) wait.textContent = 'AI so‘rovlari chegarasiga yetildi. Birozdan keyin urinib ko‘ring.';
        else wait.remove();
      });
  }
  form.addEventListener('submit', function (ev) { ev.preventDefault(); send(input.value); });
  toggle.addEventListener('change', function () {
    document.querySelectorAll('details.ai-src').forEach(function (d) { d.open = toggle.checked; });
    try { localStorage.setItem('turonAiSrc', toggle.checked ? '1' : '0'); } catch (e) {}
  });
  try { toggle.checked = localStorage.getItem('turonAiSrc') !== '0'; } catch (e) {}
  chips(['Amir Temur kim?', 'Somoniylar poytaxti qayer?', 'Qaysi sulolalar bor?', '1370-yilda nima bo‘lgan?'], $('ai-start'));
  var first = new URLSearchParams(location.search).get('q');
  if (first) send(first.slice(0, 300));
})(this);
