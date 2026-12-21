// Ustoz AI uchun dars matnlari: edu-data.js dan api/_ustoz-data.json yasaydi.
// Server har savolda tanlangan darsning matnini modelga kontekst sifatida beradi.
//   node tools/build-ustoz.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'edu-data.js'), 'utf8'), ctx);
const D = ctx.window.EDU;
const eras = {};
for (const e of D.eras) {
  const text = [
    e.t + ' (' + e.y + ')',
    e.s,
    ...(e.x || []).map((t) => (t.startsWith('## ') ? t.slice(3).toUpperCase() + ':' : t)),
    'ASOSIY VOQEALAR:', ...e.ev.map(([d, t]) => '- ' + d + ': ' + t),
    e.ps.length ? 'DAVR SIYMOLARI: ' + e.ps.map((p) => p[1]).join(', ') : '',
  ].filter(Boolean).join('\n');
  eras[e.id] = { t: e.t, y: e.y, ctx: text.slice(0, 4000) };
}
fs.writeFileSync(path.join(ROOT, 'api', '_ustoz-data.json'), JSON.stringify({ eras }));
console.log('Ustoz AI: ' + D.eras.length + ' ta dars → api/_ustoz-data.json');
