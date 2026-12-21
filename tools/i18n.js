// Ko'p tillilik: tanlangan sahifalardan matn bo'laklarini ajratadi va /ru/, /en/ nusxalarini yasaydi.
//   node tools/i18n.js extract  -> i18n/_segments.json (tarjima qilinmagan bo'laklar ro'yxati)
//   node tools/i18n.js build    -> ru/*.html, en/*.html (i18n/ru.json, i18n/en.json dan)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const PAGES = ['index.html', 'registon.html', 'ichan-qala.html', 'amir-temur.html', 'ulugbek.html', 'alisher-navoiy.html',
  'shaxs/bobur.html', 'shaxs/ibnsino.html',
  ...fs.readdirSync(path.join(ROOT, 'obida')).filter((f) => f.endsWith('.html')).sort().map((f) => 'obida/' + f)];
const LANGS = ['ru', 'en'];
const INLINE = new Set(['a', 'b', 'i', 'em', 'strong', 'small', 'span', 'br', 'abbr', 'time', 'sup', 'sub', 'code', 'mark', 'q', 'cite', 's', 'u', 'kbd', 'wbr']);
const ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'content', 'data-tip'];
const META_OK = /^(description|og:title|og:description|twitter:title|twitter:description|og:image:alt)$/;

const hasWords = (s) => /[A-Za-zА-Яа-яЁёʻʼ‘’]{2,}/.test(s.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ''));
const urlPath = (f) => '/' + f.replace(/\.html$/, '').replace(/^index$/, '');

// HTML ni tokenlarga bo'lish: [{t:'tag'|'text'|'raw', v}]
function tokens(html) {
  const out = []; let i = 0;
  const re = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/?[a-zA-Z][^>]*>|<![^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m.index > i) out.push({ t: 'text', v: html.slice(i, m.index) });
    const v = m[0];
    if (v.startsWith('<!--') || m[1] || v.startsWith('<!')) out.push({ t: 'raw', v });
    else out.push({ t: 'tag', v, name: (/^<\/?([a-zA-Z0-9]+)/.exec(v) || [])[1].toLowerCase(), close: v[1] === '/' });
    i = re.lastIndex;
  }
  if (i < html.length) out.push({ t: 'text', v: html.slice(i) });
  return out;
}

// Har bir sahifa bo'yicha: matn qatorlari (inline teglar bilan birga) va atributlar
function walk(html, fn) {
  const tk = tokens(html), out = [];
  let run = [];
  const flush = () => {
    if (!run.length) return;
    const s = run.map((x) => x.v).join('');
    const lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s.slice(lead.length))[0];
    const core = s.slice(lead.length, s.length - trail.length);
    out.push(core && hasWords(core) ? lead + fn(core, 'text') + trail : s);
    run = [];
  };
  for (const x of tk) {
    if (x.t === 'tag') x.v = attrs(x.v, fn);
    if (x.t === 'text' || (x.t === 'tag' && INLINE.has(x.name))) run.push(x);
    else { flush(); out.push(x.v); }
  }
  flush();
  return out.join('');
}
function attrs(tag, fn) {
  const isMeta = /^<meta\b/i.test(tag);
  if (isMeta) {
    const n = /\b(?:name|property)="([^"]*)"/.exec(tag);
    if (!n || !META_OK.test(n[1])) return tag;
  }
  return tag.replace(/\s([a-z-]+)="([^"]*)"/g, (all, k, v) => {
    if (!ATTRS.includes(k) || (k === 'content' && !isMeta) || !hasWords(v)) return all;
    return ' ' + k + '="' + fn(v, 'attr') + '"';
  });
}

// Tarjima fayli: i18n/<til>/*.txt, har bir yozuv «[id] matn» (id — o'zbekcha bo'lak xeshi), keyingi [id] gacha davom etadi.
const sid = (s) => require('crypto').createHash('sha1').update(s).digest('hex').slice(0, 7);
function load(l) {
  const d = {}, dir = path.join(ROOT, 'i18n', l);
  if (!fs.existsSync(dir)) return d;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
    const parts = fs.readFileSync(path.join(dir, f), 'utf8').split(/^\[([0-9a-f]{7})\] ?/m);
    for (let i = 1; i < parts.length; i += 2) d[parts[i]] = parts[i + 1].replace(/\s+$/, '');
  }
  return d;
}

function extract() {
  const seen = new Map();
  for (const f of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->\n?/g, '');
    walk(html, (s) => { if (!seen.has(s)) seen.set(s, f); return s; });
  }
  const res = {};
  for (const l of LANGS) {
    const d = load(l), miss = [...seen.keys()].filter((k) => !(sid(k) in d));
    res[l] = miss.length;
  }
  const ru = load('ru'), en = load('en');
  const list = [...seen.entries()].filter(([k]) => !(sid(k) in ru) || !(sid(k) in en)).map(([k, f]) => '## ' + f + '\n[' + sid(k) + '] ' + k);
  fs.writeFileSync(path.join(ROOT, 'i18n', '_tarjimasiz.txt'), list.join('\n') + '\n');
  console.log('bo\'laklar:', seen.size, 'tarjimasiz:', res);
}

module.exports = { PAGES, LANGS, walk, tokens, urlPath, load, sid, ROOT };
if (require.main === module) {
  const cmd = process.argv[2];
  if (cmd === 'extract') extract();
  else if (cmd === 'build') require('./i18n-build.js').build();
  else console.log('node tools/i18n.js extract|build');
}
