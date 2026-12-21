// /ru/ va /en/ sahifalarini i18n/<til>/*.txt tarjimalaridan yasaydi.
// O'zbekcha asl sahifalarga hreflang va til almashtirgich qo'shadi (takror ishga tushirsa ham xavfsiz).
const fs = require('fs'), path = require('path');
const { PAGES, LANGS, walk, urlPath, load, sid, ROOT } = require('./i18n.js');
const SITE = 'https://turon-xotirasi1.vercel.app';
const NAMES = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };
const LABEL = { uz: 'Til', ru: 'Язык', en: 'Language' };
const SKIP = { uz: 'Asosiy qismga o‘tish', ru: 'Перейти к основному содержанию', en: 'Skip to main content' };

const PATHS = new Set(PAGES.map(urlPath));
const loc = (l, p) => (l === 'uz' ? p : '/' + l + (p === '/' ? '' : p));

const strip = (h) => h.replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->\n?/g, '');

function head(l, p) {
  const alt = ['uz', ...LANGS].map((x) => `<link rel="alternate" hreflang="${x}" href="${SITE}${loc(x, p)}">`).join('');
  return `<!--i18n-->${alt}<link rel="alternate" hreflang="x-default" href="${SITE}${p}"><!--/i18n-->\n`;
}
function switcher(l, p) {
  const a = ['uz', ...LANGS].map((x) => `<a href="${loc(x, p)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="true"' : ''} title="${NAMES[x]}">${x.toUpperCase()}</a>`).join('');
  return `<!--i18n--><nav class="langs" aria-label="${LABEL[l]}">${a}</nav><!--/i18n-->`;
}
// Til almashtirgichni sarlavha ichidagi birinchi <div ...> ning oxiriga qo'yamiz
function addSwitcher(h, l, p) {
  const hs = h.search(/<header\b/);
  if (hs < 0) return h;
  const he = h.indexOf('</header>', hs);
  const close = h.lastIndexOf('</div>', he);
  if (close < hs) return h;
  h = h.slice(0, close) + switcher(l, p) + h.slice(close);
  // mobil menyu bo'lsa (bosh sahifa uslubi), unga ham qo'shamiz
  const mi = h.indexOf('id="menu"');
  if (mi > 0) {
    const me = h.indexOf('</nav>', mi);
    if (me > 0) h = h.slice(0, me) + switcher(l, p).replace('<nav class="langs"', '<div class="langs langs--menu"').replace('</nav><!--/i18n-->', '</div><!--/i18n-->') + h.slice(me);
  }
  return h;
}
function decorate(h, l, p) {
  h = strip(h);
  h = h.replace(/(<link rel="canonical"[^>]*>\n?)/, (m) => m + head(l, p));
  if (!h.includes('hreflang="x-default"')) h = h.replace('</head>', head(l, p) + '</head>');
  return addSwitcher(h, l, p);
}

function build() {
  const missing = {};
  for (const f of PAGES) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const p = urlPath(f);
    // 1) asl o'zbekcha sahifa
    const uz = decorate(src, 'uz', p);
    if (uz !== src) fs.writeFileSync(path.join(ROOT, f), uz);
    // 2) tarjimalar
    for (const l of LANGS) {
      const d = load(l);
      let h = walk(strip(src), (s) => { const t = d[sid(s)]; if (t === undefined) { missing[l] = (missing[l] || 0) + 1; return s; } return t; });
      h = h.replace(/<html lang="uz"/, `<html lang="${l}"`)
        .replace(/(<link rel="canonical" href=")([^"]*)"/, (m, a, u) => a + SITE + loc(l, p) + '"')
        .replace(/(<meta property="og:url" content=")([^"]*)"/, (m, a) => a + SITE + loc(l, p) + '"')
        .replace(/<meta property="og:locale" content="[^"]*"/, `<meta property="og:locale" content="${l === 'ru' ? 'ru_RU' : 'en_US'}"`)
        // tarjimasi bor ichki havolalar shu tildagi nusxaga
        .replace(/(<a\b[^>]*\bhref=")(\/[^"#?]*)([#?][^"]*)?"/g, (m, a, u, rest) => (PATHS.has(u) ? a + loc(l, u) + (rest || '') + '"' : m))
        // o'zbekcha tuzilgan ma'lumot (JSON-LD) boshqa til sahifasida chalg'itadi — olib tashlaymiz
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '');
      h = decorate(h, l, p);
      const out = path.join(ROOT, l, f);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, h);
    }
  }
  // sitemap: tarjima sahifalari
  const sm = path.join(ROOT, 'sitemap.xml');
  let x = fs.readFileSync(sm, 'utf8').replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->\n?/g, '');
  const urls = PAGES.flatMap((f) => LANGS.map((l) => `<url><loc>${SITE}${loc(l, urlPath(f))}</loc></url>`)).join('\n');
  x = x.replace('</urlset>', `<!--i18n-->\n${urls}\n<!--/i18n-->\n</urlset>`);
  fs.writeFileSync(sm, x);
  console.log('sahifalar:', PAGES.length, '× tillar:', LANGS.join(','), '| tarjimasiz bo‘laklar:', missing);
}
module.exports = { build };
