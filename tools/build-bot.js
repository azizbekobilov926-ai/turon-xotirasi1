// Telegram bot uchun ma'lumot:  node tools/build-bot.js  →  api/_bot-data.json
// (build-ai.js va build-search.js dan keyin ishga tushiring.) "_" bilan boshlangan fayl Vercel'da alohida funksiya bo'lmaydi.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(read('turon-ai-data.js'), ctx);
const D = ctx.window.TURON_DATA;
const t = read('test.html'), i = t.indexOf('const BANK = ');
const BANK = JSON.parse(t.slice(i + 'const BANK = '.length, t.indexOf('\n', i)).replace(/;\s*$/, ''));
const eraName = Object.fromEntries(BANK.eras.map(e => [e.id, e.t]));

const data = {
  site: 'https://turon-xotirasi1.vercel.app',
  calendar: D.calendar.map(c => ({ m: c.m, d: c.d, y: c.y, t: c.title, x: c.text, u: c.url || '/bugun' })),
  quiz: BANK.q.map(q => ({ e: eraName[q.e] || '', q: q.q, o: q.o, x: q.x })),
  search: JSON.parse(read('qidiruv-data.json')).map(r => [r[0], r[2], r[3], r[4]])
};
const out = path.join(root, 'api', '_bot-data.json');
fs.writeFileSync(out, JSON.stringify(data));
console.log(`${data.calendar.length} sana, ${data.quiz.length} savol, ${data.search.length} qidiruv yozuvi → api/_bot-data.json (${Math.round(fs.statSync(out).size / 1024)} KB)`);
