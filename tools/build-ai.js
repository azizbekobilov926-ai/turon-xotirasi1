// TURON AI bilim bazasini sayt sahifalaridan yig'adi:  node tools/build-ai.js
// Saytga yangi shaxs, obida, maqola qo'shilganda qayta ishga tushiring.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const index = read('muzey.html');
const a = index.indexOf('const GROUPS'), b = index.indexOf('const CONFIG = {', a);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(index.slice(a, b) + ';this.d={ERAS,PERSONS,MONUMENTS,ARTICLES,CITIES,DYK}', ctx);
const { ERAS, PERSONS, MONUMENTS, ARTICLES, CITIES, DYK } = ctx.d;

const clean = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// Sahifadagi asosiy matn: [[sarlavha, abzas], ...]
function pageText(file) {
  if (!fs.existsSync(path.join(root, file))) return null;
  const h = read(file);
  const start = h.indexOf('<div class="text">');
  if (start < 0) return null;
  let body = h.slice(start);
  const end = body.search(/<aside\b|<section class="more"|<\/article>/);
  if (end > 0) body = body.slice(0, end);
  const out = []; let head = '';
  for (const m of body.matchAll(/<(h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const t = clean(m[2]); if (!t) continue;
    if (m[1] === 'h2' || m[1] === 'h3') head = t; else out.push([head, t]);
  }
  return out;
}
const pairs = list => { const out = []; let head = ''; for (const t of list || []) { if (t.startsWith('## ')) head = t.slice(3); else out.push([head, t]); } return out; };
function faqs(file) {
  if (!fs.existsSync(path.join(root, file))) return [];
  const out = [];
  for (const m of read(file).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); if (j['@type'] === 'FAQPage') for (const q of j.mainEntity) out.push([q.name, q.acceptedAnswer.text]); } catch (e) {}
  }
  return out;
}

const OWN = { temur: 'amir-temur', ulugbek: 'ulugbek', navoiy: 'alisher-navoiy', registon: 'registon', ichanqala: 'ichan-qala' };
const faq = [], docs = [];
function add(type, id, name, url, file, fallback, extra) {
  const text = pageText(file) || fallback || [];
  for (const [q, ans] of faqs(file)) faq.push({ q, a: ans, url, ref: type + ':' + id, name });
  docs.push(Object.assign({ type, id, name, url, text }, extra));
}
for (const p of PERSONS) {
  const own = OWN[p.id];
  add('shaxs', p.id, p.n, own ? '/' + own : '/shaxs/' + p.id, own ? own + '.html' : `shaxs/${p.id}.html`, pairs(p.b),
    { years: p.y, era: p.era, lead: p.s, works: p.w || [] });
}
for (const e of ERAS) add('davr', e.id, e.t, '/muzey#davr-' + e.id, '-', pairs(e.x), { years: e.y, era: e.id, lead: e.s });
for (const m of MONUMENTS) {
  const own = OWN[m.id];
  add('obida', m.id, m.n, own ? '/' + own : '/obida/' + m.id, own ? own + '.html' : `obida/${m.id}.html`, pairs(m.x),
    { years: m.y, lead: m.d, city: m.c });
}
for (const r of ARTICLES) add('maqola', r.id, r.t, '/maqola/' + r.id, `maqola/${r.id}.html`,
  r.body.reduce((o, [k, t]) => (k === 'h' ? (o.h = t) : o.push([o.h || '', t]), o), []), { lead: r.lead });
for (const c of CITIES) docs.push({ type: 'shahar', id: c.id, name: c.n, url: '/xarita', lead: c.d, alt: c.alt || '', text: [] });

// "Bilasizmi?" faktlarini tegishli shaxs sahifasiga qo'shish
for (const fact of DYK) {
  const d = docs.find(x => x.type === 'shaxs' && fact.includes(x.name.split(' ').pop()));
  if (d && !d.text.some(p => p[1] === fact)) d.text = d.text.concat([['Bilasizmi?', fact]]);
}

// Sanali voqealar
const ROMAN = { I: 1, V: 5, X: 10 };
const events = [];
const yearOf = label => {
  const m = String(label).match(/\d{3,4}/);
  if (!m) return null;
  return /mil\.\s*avv/i.test(label) ? -Number(m[0]) : Number(m[0]);
};
for (const e of ERAS) for (const [when, what] of e.ev) {
  let y = yearOf(when);
  if (y !== null && e.g === 'qadim' && /atrofi|^\d{3}(–\d{3})?$/.test(when) && /Mil\. avv/.test(e.y)) y = -Math.abs(y);
  events.push({ y, when, what, url: '/muzey#davr-' + e.id, era: e.id });
}
const win = {}; vm.createContext(win); win.window = win; win.document = { getElementById: () => null };
vm.runInContext(read('bugun.js'), win);
const calendar = win.VOQEALAR.map(v => ({ m: v[0], d: v[1], y: v[2] || null, title: v[4], text: v[5], url: v[6] || '/bugun' }));
for (const c of calendar) if (c.y) events.push({ y: c.y, when: `${c.y}-yil`, what: c.title, url: c.url });

const glossary = [...read('lugat.html').matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)].map(m => [clean(m[1]), clean(m[2])]);
const dynasties = JSON.parse(read('tools/dinastiyalar.json'));

// Muallif ishlari (PDF) — davrlar bo'yicha
const WORK_ERAS = {
  'zafarnoma-qollanma': ['temur'], 'buxoro-tarixi-risola': ['somoniy'], 'karmana-poykent-afrosiyob': ['ilkdavlat'],
  'sharq-renessansi': ['somoniy'], 'mutafakkirlar': ['somoniy', 'qorax'], 'sharq-olimlari': ['somoniy'],
  'mogullar-istilosi': ['mogul', 'xorazmshoh'], 'temuriylar-ilm-fan': ['temuriy'], 'temuriylar-sanati': ['temur', 'temuriy'],
  'temur-yevropa-diplomatiyasi': ['temur'], 'jadidlar-pedagogikasi': ['jadid'], 'sovet-davri': ['sovet']
};
const mh = read('muallif.html');
const works = Object.entries(WORK_ERAS).map(([slug, eras]) => {
  const at = mh.indexOf(`/ishlar/${slug}.pdf`);
  const h = /<(h3|h4)[^>]*>([\s\S]*?)<\/\1>/.exec(mh.slice(at));
  return at < 0 || !h ? null : { title: clean(h[2]), url: `/ishlar/${slug}.pdf`, eras };
}).filter(Boolean);

const data = { docs, events, calendar, glossary, dynasties, faq, works };
fs.writeFileSync(path.join(root, 'turon-ai-data.js'), '// AVTOMATIK yaratilgan: node tools/build-ai.js\nwindow.TURON_DATA=' + JSON.stringify(data) + ';\n');
console.log(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])));
