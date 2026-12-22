// Oylik reyting. Ma'lumot Upstash Redis'da (Vercel → Storage). Sozlash: README.md → «Reyting».
// GET  — shu oy ro'yxati va o'tgan oy g'oliblari (x-reyting sarlavhasida kalit bo'lsa, o'quvchining o'z holati ham)
// POST {a:'kirish', ism, tg} · {a:'boshla'} · {a:'topshir', kun, j:[...]} · {a:'admin', parol, amal?, id?}
// Savollarni server tanlaydi va tekshiradi: brauzerdan ball yuborib bo'lmaydi.
const crypto = require('crypto');
const { quiz } = require('./_bot-data.json');
const { limiter } = require('./_gemini');
const { cleanTg } = require('./_click');

const N = 10, LIMIT = 300, GRACE = 15, BALL = 10; // savol soni, vaqt (soniya), tarmoq uchun qo'shimcha, bitta to'g'ri javob
const WEIGHT = 100000; // zset qiymati = ball * WEIGHT - soniya: ball teng bo'lsa, tezroq ishlagan yuqorida
const num = (v, def) => { const n = parseInt(v, 10); return n > 0 ? n : def; };
const conf = () => ({ golib: Math.min(num(process.env.REYTING_GOLIB, 3), 20), minKun: Math.min(num(process.env.REYTING_MIN_KUN, 5), 28) });
const slow = limiter(40), strict = limiter(8);

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(String(a)), 'hex'), Buffer.from(sha(String(b)), 'hex'));
const day = (now) => new Date(now + 5 * 3600e3).toISOString().slice(0, 10); // Toshkent vaqti (UTC+5)
const prevMonth = (m) => { const d = new Date(m + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
const points = (z) => Math.max(0, Math.ceil(z / WEIGHT));
const Z = (m) => 'ry:z:' + m, K = (m) => 'ry:k:' + m, U = (id) => 'ry:u:' + id, D = (d, id) => 'ry:d:' + d + ':' + id;

const store = () => ({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});
async function many(cmds, atomic) {
  const s = store();
  const r = await fetch(s.url.replace(/\/$/, '') + (atomic ? '/multi-exec' : '/pipeline'), {
    method: 'POST', headers: { authorization: 'Bearer ' + s.token, 'content-type': 'application/json' },
    body: JSON.stringify(cmds), signal: AbortSignal.timeout(6000),
  });
  const j = await r.json();
  if (!r.ok || !Array.isArray(j) || j.some((x) => x.error)) throw Error('redis ' + r.status);
  return j.map((x) => x.result);
}
const one = async (...cmd) => (await many([cmd]))[0];

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 10 ta savol, har biri boshqa davrdan
function pickQuiz() {
  const seen = new Set(), q = [];
  for (const i of shuffle(quiz.map((_, k) => k))) {
    if (seen.has(quiz[i].e)) continue;
    seen.add(quiz[i].e); q.push(i); if (q.length === N) break;
  }
  return { q, o: q.map((i) => shuffle(quiz[i].o.map((_, k) => k))) };
}
const ask = (s) => s.q.map((i, k) => ({ e: quiz[i].e, q: quiz[i].q, o: s.o[k].map((x) => quiz[i].o[x]) }));
const review = (s) => ({ togri: s.r.ok, jami: s.q.length, ball: s.r.ok * BALL, soniya: s.r.sec,
  tahlil: s.q.map((i, k) => ({ q: quiz[i].q, siz: s.a[k] == null ? null : quiz[i].o[s.o[k][s.a[k]]], togri: quiz[i].o[0], x: quiz[i].x })) });

// Kalit: <id>.<maxfiy qism>; bazada faqat uning xeshi turadi
async function auth(key) {
  const m = /^([0-9a-f]{16})\.([0-9a-f]{48})$/.exec(String(key || ''));
  if (!m) return null;
  const [n, k, x] = await one('HMGET', U(m[1]), 'n', 'k', 'x');
  return k && same(k, sha(m[2])) ? { id: m[1], ism: n, blok: !!x } : null;
}

async function board(month, limit, full) {
  const flat = await one('ZRANGE', Z(month), 0, limit - 1, 'REV', 'WITHSCORES');
  const rows = []; for (let i = 0; i < flat.length; i += 2) rows.push({ id: flat[i], z: Number(flat[i + 1]) });
  if (!rows.length) return [];
  const [days, ...users] = await many([['HMGET', K(month), ...rows.map((r) => r.id)], ...rows.map((r) => ['HMGET', U(r.id), 'n', 'tg'])]);
  return rows.map((r, i) => Object.assign({ id: r.id, orin: i + 1, ism: users[i][0], ball: points(r.z), kun: Number(days[i]) || 0 }, full ? { tg: users[i][1] } : {}));
}
const winners = (rows, c) => rows.filter((r) => r.kun >= c.minKun && r.ball > 0).slice(0, c.golib);

async function handle(req, body, now) {
  const c = conf(), today = day(now), month = today.slice(0, 7), prev = prevMonth(month);

  if (req.method === 'GET') {
    const me = await auth(req.headers['x-reyting']);
    const [cur, old] = await Promise.all([board(month, 50), board(prev, 100)]);
    const pub = (r) => ({ orin: r.orin, ism: r.ism, ball: r.ball, kun: r.kun, men: !!me && me.id === r.id });
    const out = { oy: month, otganOy: prev, golib: c.golib, minKun: c.minKun, savol: N, vaqt: LIMIT, royxat: cur.map(pub), goliblar: winners(old, c).map((r, i) => Object.assign(pub(r), { orin: i + 1 })) };
    if (me) {
      const [rank, z, k, d] = await many([['ZREVRANK', Z(month), me.id], ['ZSCORE', Z(month), me.id], ['HGET', K(month), me.id], ['GET', D(today, me.id)]]);
      const s = d && JSON.parse(d);
      out.men = { ism: me.ism, blok: me.blok, orin: rank == null ? null : rank + 1, ball: z == null ? 0 : points(Number(z)), kun: Number(k) || 0,
        bugun: !s ? 'yoq' : s.r ? 'tugadi' : now - s.t > (LIMIT + GRACE) * 1000 ? 'vaqt' : 'davom', natija: s && s.r ? review(s) : null };
    }
    return [200, out];
  }

  if (body.a === 'kirish') {
    if (!strict(req)) return [429, { error: 'limit' }];
    const ism = String(body.ism || '').normalize('NFC').replace(/\s+/g, ' ').trim(), tg = cleanTg(body.tg);
    if (!/^\p{L}[\p{L}\p{M} .'’‘ʻʼ`-]{1,23}$/u.test(ism)) return [400, { error: 'ism' }];
    if (!tg) return [400, { error: 'tg' }];
    const secret = crypto.randomBytes(24).toString('hex'), tk = 'ry:tg:' + tg.toLowerCase();
    let id = crypto.randomBytes(8).toString('hex');
    if (!(await one('SET', tk, id, 'NX'))) {
      // Nom band: faqat muallif «tiklash»ga ruxsat bergan bo'lsa, eski hisob yangi qurilmaga o'tadi
      id = await one('GET', tk);
      if (!id || !(await one('HDEL', U(id), 'r'))) return [409, { error: 'band' }];
    }
    await one('HSET', U(id), 'n', ism, 'tg', tg, 'k', sha(secret));
    return [200, { kalit: id + '.' + secret, ism }];
  }

  if (body.a === 'admin') {
    const parol = process.env.REYTING_ADMIN_KEY;
    if (!parol) return [503, { error: 'parol-yoq' }];
    if (!strict(req)) return [429, { error: 'limit' }];
    if (!same(body.parol, parol)) return [401, { error: 'parol' }];
    if (body.amal) {
      if (!/^[0-9a-f]{16}$/.test(body.id) || !(await one('EXISTS', U(body.id)))) return [400, { error: 'id' }];
      if (body.amal === 'blok') await many([['HSET', U(body.id), 'x', '1'], ['ZREM', Z(month), body.id], ['ZREM', Z(prev), body.id]], true);
      else if (body.amal === 'tikla') await one('HSET', U(body.id), 'r', '1');
      else return [400, { error: 'amal' }];
    }
    const [cur, old] = await Promise.all([board(month, 100, true), board(prev, 100, true)]);
    return [200, { oy: month, otganOy: prev, royxat: cur, goliblar: winners(old, c) }];
  }

  const me = await auth(req.headers['x-reyting']);
  if (!me) return [401, { error: 'kalit' }];
  if (me.blok) return [403, { error: 'blok' }];

  if (body.a === 'boshla') {
    const key = D(today, me.id);
    let s = Object.assign({ t: now }, pickQuiz());
    if (!(await one('SET', key, JSON.stringify(s), 'NX', 'EX', 3 * 86400))) {
      s = JSON.parse(await one('GET', key));
      if (s.r) return [409, { error: 'tugadi' }];
      if (now - s.t > LIMIT * 1000) return [409, { error: 'vaqt' }];
    }
    return [200, { kun: today, qoldi: Math.max(1, LIMIT - Math.floor((now - s.t) / 1000)), savollar: ask(s) }];
  }

  if (body.a === 'topshir') {
    if (!/^\d{4}-\d\d-\d\d$/.test(body.kun)) return [400, { error: 'kun' }];
    const key = D(body.kun, me.id), raw = await one('GET', key), s = raw && JSON.parse(raw);
    if (!s) return [404, { error: 'yoq' }];
    if (s.r) return [200, review(s)]; // javob yo'lda yo'qolgan bo'lsa, qayta so'rash xavfsiz
    const sec = Math.floor((now - s.t) / 1000);
    if (sec > LIMIT + GRACE) return [409, { error: 'vaqt' }];
    const j = Array.isArray(body.j) ? body.j : [];
    s.a = s.q.map((_, k) => (Number.isInteger(j[k]) && j[k] >= 0 && j[k] < s.o[k].length ? j[k] : null));
    s.r = { ok: s.a.filter((x, k) => x != null && s.o[k][x] === 0).length, sec: Math.min(sec, LIMIT) };
    // Bir vaqtda ikki marta yuborilsa, ball bir marta qo'shiladi
    if (!(await one('SET', key + ':l', '1', 'NX', 'EX', 3 * 86400))) return [409, { error: 'qayta' }];
    const m = body.kun.slice(0, 7), keep = 400 * 86400;
    try {
      await many([['SET', key, JSON.stringify(s), 'EX', 3 * 86400], ['ZINCRBY', Z(m), s.r.ok * BALL * WEIGHT - s.r.sec, me.id], ['HINCRBY', K(m), me.id, 1], ['EXPIRE', Z(m), keep], ['EXPIRE', K(m), keep]], true);
    } catch (e) { await one('DEL', key + ':l').catch(() => {}); throw e; }
    return [200, review(s)];
  }
  return [400, { error: 'amal' }];
}

module.exports = async (req, res) => {
  const out = (code, o) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(o)); };
  if (req.method !== 'GET' && req.method !== 'POST') return out(405, { error: 'method' });
  const s = store();
  if (!s.url || !s.token) return out(503, { error: 'off' });
  if (!slow(req)) return out(429, { error: 'limit' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (req.method === 'POST' && (!b || typeof b !== 'object')) return out(400, { error: 'body' });
  try { out(...(await handle(req, b, Date.now()))); }
  catch (e) { console.error('reyting', e && e.message); out(502, { error: 'baza' }); }
};
