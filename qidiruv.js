/* Sayt bo'ylab qidiruv: har sahifa sarlavhasiga "Qidirish" tugmasini qo'shadi.
   Ochish: tugma, Ctrl+K (Mac: ⌘K) yoki "/" tugmasi. Indeks (qidiruv-data.json) faqat birinchi ochilganda yuklanadi.
   Indeksni yangilash: node tools/build-ai.js && node tools/build-search.js */
(function () {
  'use strict';
  // Tarjima: /ru/ va /en/ sahifalarida interfeys yozuvlari
  var LANG = (document.documentElement.lang || 'uz').slice(0, 2);
  var TR = {"ru": {"Sayt bo‘ylab qidiruv": "Поиск по сайту", "Sayt bo‘ylab qidirish": "Поиск по сайту", "Shaxs, obida, davr yoki atama…": "Личность, памятник, эпоха (на узбекском)…", "Qidiruv": "Поиск", "Yopish": "Закрыть", "Natijalar": "Результаты", "↑ ↓ tanlash · Enter ochish · Esc yopish": "↑ ↓ выбор · Enter открыть · Esc закрыть", "Turon AI’dan so‘rash →": "Спросить Turon AI →", "» — Turon AI’dan so‘rash →": "» — спросить Turon AI →", "Yuklanmoqda…": "Загрузка…", "Ko‘p qidiriladi": "Часто ищут", "Bo‘limlar": "Разделы", "» bo‘yicha sahifa topilmadi. ": "» — страниц не найдено. ", "Turon AI’dan so‘rab ko‘ring": "Спросите Turon AI", "Qidiruv ma’lumotini yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.": "Не удалось загрузить данные поиска. Проверьте интернет и попробуйте снова.", "★ Saqlangan": "★ Сохранено", "☆ Saqlash": "☆ Сохранить", "Kabinetda ko‘rish": "Открыть в кабинете", "Kunduzgi rejim": "Дневной режим", "Tungi rejim": "Ночной режим", "Qidirish": "Поиск"}, "en": {"Sayt bo‘ylab qidiruv": "Site search", "Sayt bo‘ylab qidirish": "Search the site", "Shaxs, obida, davr yoki atama…": "Person, monument, era (in Uzbek)…", "Qidiruv": "Search", "Yopish": "Close", "Natijalar": "Results", "↑ ↓ tanlash · Enter ochish · Esc yopish": "↑ ↓ select · Enter open · Esc close", "Turon AI’dan so‘rash →": "Ask Turon AI →", "» — Turon AI’dan so‘rash →": "» — ask Turon AI →", "Yuklanmoqda…": "Loading…", "Ko‘p qidiriladi": "Popular", "Bo‘limlar": "Sections", "» bo‘yicha sahifa topilmadi. ": "» — no pages found. ", "Turon AI’dan so‘rab ko‘ring": "Try asking Turon AI", "Qidiruv ma’lumotini yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.": "Could not load search data. Check your connection and try again.", "★ Saqlangan": "★ Saved", "☆ Saqlash": "☆ Save", "Kabinetda ko‘rish": "View in my account", "Kunduzgi rejim": "Light mode", "Tungi rejim": "Dark mode", "Qidirish": "Search"}};
  function L(s) { return (TR[LANG] && TR[LANG][s]) || s; }
  if (window.__qx) return; window.__qx = 1;

  var TYPES = { b: 'Bo‘lim', s: 'Shaxs', d: 'Davr', y: 'Sulola', o: 'Obida', m: 'Maqola', h: 'Shahar', l: 'Atama', k: 'Sana', i: 'Muallif ishi', a: 'Arxiv' };
  var WEIGHT = { b: 3, s: 3, d: 3, o: 3, m: 2, y: 2, h: 1, l: 1, i: 1, a: 0, k: 0 };
  var TOP = ['amir temur', 'mirzo ulugbek', 'alisher navoiy', 'registon maydoni', 'ichan qala', 'zahiriddin muhammad bobur', 'abu ali ibn sino', 'abu rayhon beruniy', 'muhammad al xorazmiy'];
  var POPULAR = ['Amir Temur', 'Mirzo Ulug‘bek', 'Registon maydoni', 'Alisher Navoiy', 'Somoniylar', 'Jadidlar'];
  var CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',ъ:'',ь:'',ы:'i',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[а-яёўқғҳ]/g, function (c) { return CYR[c] !== undefined ? CYR[c] : c; })
      .replace(/[‘’ʻʼ'`´]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Bitta harf xatosiga ruxsat (almashtirish, tushib qolish yoki ortiqcha harf)
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }

  // ---------- ma'lumot ----------
  var data = null, loading = null;
  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch('/qidiruv-data.json').then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }).then(function (rows) {
      data = rows.map(function (r) {
        var t = norm(r[0]);
        return { t: r[0], s: r[1], u: r[2], k: r[3], nt: t, pop: TOP.indexOf(t) >= 0, tw: t.split(' '), kw: norm(r[4]).split(' '), sw: norm(r[1]).split(' ') };
      });
      return data;
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function score(e, q, toks) {
    var sc = 0;
    for (var n = 0; n < toks.length; n++) {
      var w = toks[n], best = 0, i;
      for (i = 0; i < e.tw.length; i++) {
        var x = e.tw[i];
        if (x === w) best = Math.max(best, 14);
        else if (x.indexOf(w) === 0) best = Math.max(best, 10);
        else if (w.length >= 4 && x.indexOf(w) > 0) best = Math.max(best, 5);
        else if (w.length >= 5 && (near(w, x) || near(w, x.slice(0, w.length)))) best = Math.max(best, 5);
      }
      if (best < 6) for (i = 0; i < e.kw.length; i++) if (e.kw[i] && e.kw[i].indexOf(w) === 0) { best = Math.max(best, 6); break; }
      if (!best && w.length >= 3) for (i = 0; i < e.sw.length; i++) if (e.sw[i].indexOf(w) === 0) { best = 2; break; }
      if (!best) return 0;
      sc += best;
    }
    if (e.nt === q) sc += 25; else if (e.nt.indexOf(q) === 0) sc += 10; else if (e.nt.indexOf(q) > 0) sc += 6;
    return sc + WEIGHT[e.k] + (e.pop ? 6 : 0);
  }
  function search(q) {
    var nq = norm(q); if (!nq) return [];
    var toks = nq.split(' '), out = [];
    data.forEach(function (e) { var s = score(e, nq, toks); if (s) out.push({ e: e, s: s }); });
    out.sort(function (a, b) { return b.s - a.s || a.e.t.length - b.e.t.length; });
    return out.slice(0, 30).map(function (x) { return x.e; });
  }

  // ---------- ko'rinish ----------
  var css = '.qx-btn{display:inline-flex;align-items:center;gap:.45rem;min-height:40px;padding:0 .9rem;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:.95rem;line-height:1;cursor:pointer;white-space:nowrap}'
    + '.qx-btn:hover{border-color:currentColor}.qx-btn svg{width:18px;height:18px;flex:none}.qx-btn kbd{font:inherit;font-size:.75rem;opacity:.7;border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:4px;padding:.1rem .35rem}'
    + '.hd__in .qx-btn{margin:0 .4rem 0 1rem}.top__in>.qx-btn{order:3}'
    + '.qx-save-row{display:flex;align-items:center;gap:1rem;margin:2rem 0 0}.qx-save{font:inherit;font-weight:600;padding:.55rem 1.1rem;border-radius:999px;border:1px solid var(--line,#C9CEDA);background:var(--card,#fff);color:inherit;cursor:pointer}.qx-save[aria-pressed=true]{border-color:var(--gold,var(--ochre,#C08A45))}.qx-save-row a{color:var(--lapis,#1D4E9E)}'
    + '@media (max-width:1240px){.qx-btn kbd{display:none}}@media (max-width:1100px){.hd__in .qx-btn{width:44px;height:44px;padding:0;justify-content:center}.hd__in .qx-btn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}@media (max-width:700px){.qx-btn{width:44px;height:44px;padding:0;justify-content:center}.qx-btn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}'
    + '.qx{max-width:none;width:min(680px,calc(100% - 1.5rem));max-height:min(640px,calc(100dvh - 3rem));margin:max(3rem,8vh) auto auto;padding:0;border:1px solid var(--line,#C9CEDA);border-radius:12px;background:var(--card,#fff);color:var(--ink,#14213A);box-shadow:0 24px 60px rgba(10,20,40,.35);overflow:hidden;font-family:var(--body,var(--f-body,system-ui,sans-serif))}'
    + '.qx[open]{display:flex;flex-direction:column}.qx::backdrop{background:rgba(10,18,36,.55);backdrop-filter:blur(2px)}'
    + '.qx__bar{display:flex;align-items:center;gap:.6rem;padding:.9rem 1rem;border-bottom:1px solid var(--line,#C9CEDA)}.qx__bar svg{width:20px;height:20px;flex:none;opacity:.6}'
    + '.qx__bar input::-webkit-search-cancel-button{display:none}.qx__bar input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:1.15rem;padding:.3rem 0}'
    + '.qx__x{border:1px solid var(--line,#C9CEDA);background:transparent;color:inherit;border-radius:6px;font:inherit;font-size:.8rem;padding:.35rem .6rem;cursor:pointer}'
    + '.qx__list{list-style:none;margin:0;padding:.4rem;overflow-y:auto;flex:1}.qx__h{padding:.7rem .7rem .3rem;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;opacity:.65}'
    + '.qx__list a{display:grid;grid-template-columns:1fr auto;gap:.15rem .8rem;padding:.65rem .75rem;border-radius:8px;color:inherit;text-decoration:none}'
    + '.qx__list [aria-selected="true"] a{background:color-mix(in srgb,var(--lapis,#1D4E9E) 12%,transparent);outline:2px solid color-mix(in srgb,var(--lapis,#1D4E9E) 45%,transparent)}'
    + '.qx__t{font-weight:700;font-size:1.02rem}.qx__s{grid-column:1/-1;font-size:.88rem;opacity:.72;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.qx__k{font-size:.75rem;align-self:center;padding:.15rem .5rem;border-radius:999px;border:1px solid var(--line,#C9CEDA);opacity:.8}'
    + '.qx mark{background:color-mix(in srgb,var(--ochre,#C08A45) 35%,transparent);color:inherit;border-radius:2px}'
    + '.qx__msg{padding:1.2rem .9rem;opacity:.8}.qx__foot{display:flex;flex-wrap:wrap;gap:.4rem 1rem;justify-content:space-between;padding:.7rem 1rem;border-top:1px solid var(--line,#C9CEDA);font-size:.85rem}'
    + '.qx__foot span{opacity:.65}.qx__foot a{color:var(--lapis,#1D4E9E);font-weight:600}'
    + '@media (max-width:700px){.qx{width:100%;max-height:100dvh;height:100dvh;margin:0;border-radius:0;border:0}.qx__keys{display:none}}';
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/></svg>';
  var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  // Mos kelgan so'z boshlarini <mark> bilan belgilash (matn xavfsiz qo'shiladi)
  function marked(text, toks) {
    var f = document.createDocumentFragment();
    if (!toks.length) { f.appendChild(document.createTextNode(text)); return f; }
    var parts = text.split(/(\s+)/);
    parts.forEach(function (p) {
      var n = norm(p), hit = n && toks.some(function (t) { return n.indexOf(t) === 0; });
      if (hit) {
        // Apostrof va belgilarni hisobga olib, mos kelgan qism uzunligini topamiz
        var t = toks.filter(function (t) { return n.indexOf(t) === 0; }).sort(function (a, b) { return b.length - a.length; })[0], k = 0, c = 0;
        while (k < p.length && c < t.length) { if (norm(p[k])) c++; k++; }
        var m = el('mark', '', p.slice(0, k)); f.appendChild(m); f.appendChild(document.createTextNode(p.slice(k)));
      } else f.appendChild(document.createTextNode(p));
    });
    return f;
  }

  var dlg, input, list, foot, aiLink, items = [], sel = -1, opener = null;
  function build() {
    dlg = el('dialog', 'qx'); dlg.setAttribute('aria-label', L('Sayt bo‘ylab qidiruv'));
    var bar = el('div', 'qx__bar'); bar.innerHTML = ICON;
    input = el('input'); input.type = 'search'; input.id = 'qx-in'; input.autocomplete = 'off'; input.spellcheck = false; input.enterKeyHint = 'go';
    input.placeholder = L('Shaxs, obida, davr yoki atama…');
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', 'qx-list'); input.setAttribute('aria-expanded', 'true'); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-label', L('Qidiruv'));
    var x = el('button', 'qx__x', L('Yopish')); x.type = 'button'; x.addEventListener('click', close);
    bar.appendChild(input); bar.appendChild(x);
    list = el('ul', 'qx__list'); list.id = 'qx-list'; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', L('Natijalar'));
    foot = el('div', 'qx__foot');
    var keys = el('span', 'qx__keys', L('↑ ↓ tanlash · Enter ochish · Esc yopish'));
    aiLink = el('a', '', L('Turon AI’dan so‘rash →')); aiLink.href = '/ai';
    foot.appendChild(keys); foot.appendChild(aiLink);
    dlg.appendChild(bar); dlg.appendChild(list); dlg.appendChild(foot);
    document.body.appendChild(dlg);
    input.addEventListener('input', render);
    input.addEventListener('keydown', onKey);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (opener && opener.focus) opener.focus(); });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('[role=option]'); if (li) select(items.indexOf(li), true); });
  }
  function option(e, toks) {
    var li = el('li'); li.setAttribute('role', 'option'); li.id = 'qx-o' + items.length;
    var a = el('a'); a.href = e.u; a.tabIndex = -1;
    if (/\.pdf$/.test(e.u)) a.target = '_blank';
    var t = el('span', 'qx__t'); t.appendChild(marked(e.t, toks));
    a.appendChild(t); a.appendChild(el('span', 'qx__k', TYPES[e.k] || ''));
    if (e.s) a.appendChild(el('span', 'qx__s', e.s));
    a.addEventListener('click', function () { setTimeout(close, 0); });
    li.appendChild(a); items.push(li); return li;
  }
  function head(text) { var h = el('li', 'qx__h', text); h.setAttribute('role', 'presentation'); return h; }
  function render() {
    var q = input.value.trim();
    aiLink.href = '/ai' + (q ? '?q=' + encodeURIComponent(q) : '');
    aiLink.textContent = q ? '«' + (q.length > 30 ? q.slice(0, 29) + '…' : q) + L('» — Turon AI’dan so‘rash →') : L('Turon AI’dan so‘rash →');
    list.textContent = ''; items = []; sel = -1;
    if (!data) { list.appendChild(el('li', 'qx__msg', L('Yuklanmoqda…'))); return; }
    if (!q) {
      list.appendChild(head(L('Ko‘p qidiriladi')));
      POPULAR.forEach(function (p) { var e = data.filter(function (d) { return d.t === p || d.t.indexOf(p) === 0; })[0]; if (e) list.appendChild(option(e, [])); });
      list.appendChild(head(L('Bo‘limlar')));
      data.filter(function (d) { return d.k === 'b'; }).forEach(function (e) { list.appendChild(option(e, [])); });
    } else {
      var res = search(q), toks = norm(q).split(' ');
      if (!res.length) {
        var m = el('li', 'qx__msg'); m.setAttribute('role', 'presentation');
        m.appendChild(document.createTextNode('«' + q + L('» bo‘yicha sahifa topilmadi. ')));
        var a = el('a', '', L('Turon AI’dan so‘rab ko‘ring')); a.href = '/ai?q=' + encodeURIComponent(q); m.appendChild(a);
        list.appendChild(m);
      }
      res.forEach(function (e) { list.appendChild(option(e, toks)); });
    }
    select(items.length ? 0 : -1);
  }
  function select(i, noScroll) {
    if (sel >= 0 && items[sel]) items[sel].setAttribute('aria-selected', 'false');
    sel = i;
    if (sel >= 0 && items[sel]) {
      items[sel].setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', items[sel].id);
      if (!noScroll) items[sel].scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }
  function onKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!items.length) return;
      select((sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (sel >= 0 && items[sel]) items[sel].querySelector('a').click();
      else if (input.value.trim()) location.href = aiLink.href;
    }
  }
  function open(from) {
    if (!dlg) build();
    if (dlg.open) return;
    opener = from || document.activeElement;
    dlg.showModal(); document.documentElement.style.overflow = 'hidden';
    input.select(); render();
    load().then(render).catch(function () {
      list.textContent = ''; var m = el('li', 'qx__msg', L('Qidiruv ma’lumotini yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.')); list.appendChild(m);
    });
  }
  function close() { if (dlg && dlg.open) dlg.close(); }

  // ---------- tugma ----------
  function button(extra) {
    var b = el('button', 'qx-btn' + (extra ? ' ' + extra : '')); b.type = 'button';
    b.setAttribute('aria-label', L('Sayt bo‘ylab qidirish')); b.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
    b.innerHTML = ICON + '<span>' + L('Qidirish') + '</span><kbd>' + (mac ? '⌘K' : 'Ctrl K') + '</kbd>';
    b.addEventListener('click', function () { open(b); });
    b.addEventListener('pointerenter', function () { load().catch(function () {}); }, { once: true });
    return b;
  }
  function mount() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    var hd = document.querySelector('.hd__in'), act = document.querySelector('.top__act'), top = document.querySelector('.top__in');
    if (hd) { var th = hd.querySelector('#theme'); hd.insertBefore(button(), th || null); }
    else if (act) { var b = button('iconbtn'); b.style.cssText = 'width:44px;height:44px;padding:0;justify-content:center'; b.querySelector('span').style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; b.querySelector('kbd').remove(); act.insertBefore(b, act.firstChild); }
    else if (top) { top.appendChild(button()); if (!document.getElementById('theme')) top.appendChild(themeBtn()); }
  }
  // Kun/tun rejimi tugmasi (sahifa.css dagi sahifalar uchun; bosh sahifadagi bilan bir xil kalit)
  function themeBtn() {
    var R = document.documentElement, b = el('button', 'tema-btn'); b.type = 'button';
    var cur = function () { var t = R.getAttribute('data-theme'); return t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); };
    var sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
    var moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
    var sync = function () { var d = cur() === 'dark'; b.innerHTML = d ? sun : moon; b.setAttribute('aria-label', d ? L('Kunduzgi rejim') : L('Tungi rejim')); b.title = b.getAttribute('aria-label'); };
    b.addEventListener('click', function () { var t = cur() === 'dark' ? 'light' : 'dark'; R.setAttribute('data-theme', t); try { localStorage.setItem('turon-theme', t); } catch (e) {} sync(); });
    sync(); return b;
  }
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); open(); return; }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      e.preventDefault(); open();
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.TuronQidiruv = { open: open };

  // «Saqlash»: shaxs, obida va maqola sahifalarini Kabinetga qo'shish
  function saveBtn() {
    var fix = document.querySelector('.fix'), h1 = document.querySelector('h1');
    if (!fix || !h1) return;
    var u = location.pathname, t = h1.textContent.trim().replace(/\s+/g, ' ');
    var list = function () { try { return JSON.parse(localStorage.getItem('turon-saved')) || []; } catch (e) { return []; } };
    var b = el('button', 'qx-save'); b.type = 'button';
    var sync = function () { var on = list().some(function (x) { return x.u === u; }); b.textContent = on ? L('★ Saqlangan') : L('☆ Saqlash'); b.setAttribute('aria-pressed', on); };
    b.addEventListener('click', function () {
      var l = list(), on = l.some(function (x) { return x.u === u; });
      l = on ? l.filter(function (x) { return x.u !== u; }) : l.concat([{ u: u, t: t, d: Date.now() }]);
      try { localStorage.setItem('turon-saved', JSON.stringify(l)); } catch (e) {}
      sync();
    });
    var wrap = el('p', 'qx-save-row'); wrap.appendChild(b);
    var k = el('a', '', L('Kabinetda ko‘rish')); k.href = '/kabinet#saqlangan'; wrap.appendChild(k);
    fix.parentNode.insertBefore(wrap, fix); sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', saveBtn); else saveBtn();

  // Oflayn rejim: ochilgan sahifalar internetsiz ham ochiladi (sw.js)
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
})();
