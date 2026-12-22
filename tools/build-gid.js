// Virtual gid ma'lumoti (UZ/RU/EN) obida sahifalaridan yig'iladi:  node tools/build-gid.js  →  gid-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dec = (s) => s.replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const parse = (f) => {
  const h = fs.readFileSync(path.join(root, f), 'utf8');
  const get = (re) => dec((h.match(re) || [, ''])[1]);
  const secs = [...h.matchAll(/<h2>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2|<\/div>|<\/section>)/g)].map((m) => ({ t: dec(m[1]), p: [...m[2].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((x) => dec(x[1])).join(' ') }));
  const kick = get(/<p class="kicker">([\s\S]*?)<\/p>/);
  return { name: get(/<h1[^>]*>([\s\S]*?)<\/h1>/), city: kick.split('·').pop().trim(), lead: get(/<p class="lead">([\s\S]*?)<\/p>/), secs };
};
const ids = ['registon', 'ichan-qala', ...fs.readdirSync(path.join(root, 'obida')).map((f) => 'obida/' + f.replace('.html', '')).sort()];
const out = ids.map((id) => {
  const uz = parse(id + '.html');
  const i = uz.secs.findIndex((s) => /e’tibor/.test(s.t));
  const o = { id };
  for (const l of ['uz', 'ru', 'en']) {
    const d = l === 'uz' ? uz : parse(l + '/' + id + '.html');
    if (!d.name || !d.lead || !d.city) throw Error('bo‘sh: ' + l + '/' + id);
    o[l] = { n: d.name, c: d.city, t: d.lead, see: i >= 0 && d.secs[i] ? d.secs[i].p : '' };
  }
  return o;
});
fs.writeFileSync(path.join(root, 'gid-data.js'), 'window.GID=' + JSON.stringify(out) + ';\n');
console.log(out.length + ' ta obida; e’tibor matni bor: ' + out.filter((o) => o.uz.see).length);
console.log([...new Set(out.map((o) => o.uz.c + ' | ' + o.ru.c + ' | ' + o.en.c))].join('\n'));
