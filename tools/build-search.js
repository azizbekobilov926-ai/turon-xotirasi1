// Sayt bo'ylab qidiruv indeksini yig'adi:  node tools/build-search.js
// Avval `node tools/build-ai.js` ishga tushiring: indeks turon-ai-data.js va arxiv-data.js dan olinadi.
// Natija: qidiruv-data.json — [sarlavha, izoh, manzil, tur, qo'shimcha kalit so'zlar] qatorlari.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const load = (file, name) => { const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx); return ctx.window[name]; };

const D = load('turon-ai-data.js', 'TURON_DATA');
const ARXIV = load('arxiv-data.js', 'ARXIV');
const KUTUB = load('kutubxona-data.js', 'KUTUB');
const cut = (s, n = 140) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
// Eski /#... manzillar to'g'ridan-to'g'ri /muzey#... ga
const fix = u => u.replace(/^\/#xarita$/, '/xarita').replace(/^\/#/, '/muzey#');

const rows = [], seen = new Set();
const add = (t, sub, url, type, keys) => {
  const k = url + '|' + t.toLowerCase(); if (seen.has(k)) return; seen.add(k);
  rows.push([t, cut(sub), url, type, keys || '']);
};

// Saytning asosiy bo'limlari
[
  ['Tarix: 22 davr xronologiyasi', 'Tosh asridan mustaqillikkacha', '/muzey#xronologiya', 'xronologiya davrlar tarix'],
  ['Turon Map — tarixiy xarita', 'Davlatlar, janglar, shaharlar va Buyuk ipak yo‘li', '/xarita', 'xarita map karta chegaralar'],
  ['Turon arxiv', 'Qo‘lyozmalar, eski suratlar, xaritalar va ilmiy maqolalar', '/arxiv', 'arxiv suratlar qolyozma'],
  ['Turon 3D', 'Obidalarning uch o‘lchamli modellari', '/3d', '3d model obidalar'],
  ['Virtual muzey', 'Zalda yuring yoki ekskursiyani boshlang', '/museum', 'muzey museum virtual ekskursiya'],
  ['Turon Edu — darslar', '22 dars, testlar, elektron kitoblar, o‘qituvchilar uchun materiallar', '/edu', 'edu dars darslar kitob oqituvchi'],
  ['Ustoz AI — shaxsiy o‘qituvchi', 'Mavzuni tushuntiradi, savol berib tekshiradi, xatolar ustida ishlaydi', '/ustoz', 'ustoz oqituvchi repetitor yordam tushuntir organ uy vazifa'],
  ['Tarix testi', '175 savol, davrlar bo‘yicha', '/test', 'test savol imtihon'],
  ['Turon AI', 'Tarix bo‘yicha savol bering', '/ai', 'ai suniy intellekt savol javob'],
  ['Bugun tarixda', 'Shu kuni bo‘lib o‘tgan voqealar', '/bugun', 'bugun sana kalendar'],
  ['Atamalar lug‘ati', 'Tarixiy atamalar izohi', '/lugat', 'lugat atama soz'],
  ['Navoiy meros yo‘li', 'Raboti Malik, Chashma, Sarmishsoy', '/navoiy', 'navoiy viloyati rabot malik chashma sarmishsoy'],
  ['Tarixiy manbalar kutubxonasi', 'Yozma manbalar, qo‘lyozmalar, xaritalar, ishonchli resurslar', '/kutubxona', 'kutubxona manba manbalar qolyozma xarita ishonchli referat iqtibos'],
  ['Katalog', 'Barcha sahifalar ro‘yxati', '/katalog', 'katalog royxat barcha'],
  ['Muallif ishlari', 'Ilmiy maqolalar va qo‘llanmalar (PDF)', '/muallif', 'muallif ilmiy ish maqola pdf'],
  ['Virtual gid — sayyohlar uchun', 'Obidalar haqida uch tilda, audio va xarita', '/gid', 'gid gide guide sayyoh turist экскурсия гид'],
  ['Turon Premium', 'Imtihonga tayyorlov: haftalik sinov va tahlil', '/premium', 'premium tarif imtihon abituriyent'],
  ['Oylik reyting', 'Har kuni 10 savol; eng yaxshi o‘quvchilarga 1 oy bepul Premium', '/reyting', 'reyting daftarcha ball orin golib sovrin musobaqa'],
  ['Kabinet — natijalarim', 'Test natijalari, o‘zlashtirilgan darslar, saqlangan sahifalar, oflayn saqlash', '/kabinet', 'kabinet profil natija saqlangan oflayn internetsiz'],
  ['Loyiha haqida', 'Manbalar va muallifga yozish', '/muzey#loyiha', 'loyiha haqida aloqa manba'],
].forEach(r => add(r[0], r[1], r[2], 'b', r[3]));

const TYPE = { shaxs: 's', davr: 'd', obida: 'o', maqola: 'm', shahar: 'h' };
D.docs.forEach(d => {
  const sub = [d.years, d.city, d.lead].filter(Boolean).join(' · ');
  const keys = [d.alt, (d.works || []).join(' ')].filter(Boolean).join(' ');
  add(d.name, sub, fix(d.url), TYPE[d.type] || 'b', keys);
});
D.dynasties.forEach(d => add(d.n, [d.y, d.capital && 'Poytaxti: ' + d.capital, d.s].filter(Boolean).join(' · '), '/muzey#davr-' + d.era, 'y', (d.al || []).join(' ') + ' ' + (d.founder || '') + ' ' + (d.rulers || []).join(' ')));
D.glossary.forEach(g => add(g[0], g[1], '/lugat', 'l'));
D.calendar.forEach(c => add(c.title, (c.y ? c.y + '-yil, ' : '') + c.d + '-' + ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'][c.m - 1] + ' · ' + c.text, fix(c.url || '/bugun'), 'k'));
D.works.forEach(w => add(w.title, 'Muallif ishi (PDF)', w.url, 'i'));
ARXIV.forEach(a => { if (!/\.pdf$/.test(a.u || '')) add(a.t, [a.d, a.o, a.s].filter(Boolean).join(' · '), '/arxiv?q=' + encodeURIComponent(a.t), 'a'); });

KUTUB.manba.forEach(m => add(m.t + ' — ' + m.a, [m.d, m.til, m.m].join(' · '), '/kutubxona#' + m.id, 'a', 'manba kutubxona'));
(KUTUB.rasm || []).forEach(r => add(r.t, [r.d, r.s].filter(Boolean).join(' · '), '/kutubxona#' + (r.k === 'xarita' ? 'xaritalar' : 'qolyozmalar'), 'a', r.k));

const out = path.join(root, 'qidiruv-data.json');
fs.writeFileSync(out, JSON.stringify(rows));
console.log(rows.length + ' ta yozuv →', path.relative(root, out), Math.round(fs.statSync(out).size / 1024) + ' KB');
