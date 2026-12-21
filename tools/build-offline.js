// Oflayn saqlash uchun fayllar ro'yxati (kabinetdagi "Butun saytni saqlash" tugmasi ishlatadi):
//   node tools/build-offline.js   →  oflayn.json
// Sitemap'dagi sahifalar va ular ishlatadigan CSS, JS, ma'lumot fayllari va saytdagi rasmlar. PDF va 3D/muzey og'ir fayllari kirmaydi.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pages = [...read('sitemap.xml').matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(m => m[1] || '/');
const extra = ['/kabinet', '/offline'];
const file = p => p === '/' ? 'index.html' : (fs.existsSync(path.join(root, p.slice(1) + '.html')) ? p.slice(1) + '.html' : null);
const assets = new Set(['/manifest.webmanifest', '/qidiruv-data.json']);
for (const p of [...new Set([...pages, ...extra])]) {
  const f = file(p); if (!f) continue;
  const h = read(f);
  for (const m of h.matchAll(/(?:src|href)="(\/[^"#?]+\.(?:css|js|json|webp|jpe?g|png|svg))"/g)) if (fs.existsSync(path.join(root, m[1].slice(1)))) assets.add(m[1]);
}
const list = [...new Set([...pages, ...extra])].concat([...assets].sort());
fs.writeFileSync(path.join(root, 'oflayn.json'), JSON.stringify(list));
const size = [...assets].reduce((s, a) => s + fs.statSync(path.join(root, a.slice(1))).size, 0);
console.log(list.length + ' ta manzil (' + pages.length + ' sahifa), fayllar ~' + Math.round(size / 1024) + ' KB → oflayn.json');
