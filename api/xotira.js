// Turon Xotira: fuqarolar yuborgan xotiralar. Har bir yozuv administrator tasdiqlagandan keyin ko'rinadi.
// Vercel o'zgaruvchilari: SUPABASE_URL, SUPABASE_SECRET_KEY, XOTIRA_ADMIN_KEY (kamida 12 belgi). Sozlash: XOTIRA.md
const crypto = require('crypto');
const REGIONS = ['Qoraqalpog‘iston','Andijon','Buxoro','Farg‘ona','Jizzax','Xorazm','Namangan','Navoiy','Qashqadaryo','Samarqand','Sirdaryo','Surxondaryo','Toshkent viloyati','Toshkent shahri'];
const TYPES = ['surat','xotira','hudud','hujjat'];
const BUCKET = 'xotira', PUBLIC = 'id,type,title,region,district,year,story,author,image,created_at';

const base = () => String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
async function sb(path, opt = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const headers = { apikey: key, ...opt.headers };
  if (key.startsWith('eyJ')) headers.authorization = 'Bearer ' + key; // eski service_role kalit
  const r = await fetch(base() + path, { ...opt, headers, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error('supabase ' + r.status + ' ' + path.split('?')[0]);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const json = (method, body, headers) => ({ method, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

async function withUrls(rows) {
  const paths = rows.map(r => r.image).filter(Boolean);
  const signed = paths.length ? await sb('/storage/v1/object/sign/' + BUCKET, json('POST', { expiresIn: 3600, paths })) : [];
  const map = new Map(signed.filter(s => s.signedURL).map(s => [s.path, base() + '/storage/v1' + s.signedURL]));
  return rows.map(({ image, ...r }) => ({ ...r, image: map.get(image) || null }));
}
// JPEG ichidagi EXIF (joylashuv, qurilma) va izohlarni olib tashlaydi
function cleanJpeg(b) {
  if (b.length < 100 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  const parts = [b.subarray(0, 2)]; let i = 2;
  while (i + 4 <= b.length && b[i] === 0xFF) {
    const m = b[i + 1]; if (m === 0xDA) { parts.push(b.subarray(i)); return Buffer.concat(parts); }
    const end = i + 2 + b.readUInt16BE(i + 2); if (end > b.length || end < i + 4) return null;
    if (!((m >= 0xE1 && m <= 0xEF) || m === 0xFE)) parts.push(b.subarray(i, end));
    i = end;
  }
  return null;
}
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const isAdmin = req => { const k = process.env.XOTIRA_ADMIN_KEY || '', given = req.headers['x-admin-key']; return k.length >= 12 && !!given && crypto.timingSafeEqual(sha(given), sha(k)); };
const line = (v, n) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
const hits = new Map();
function limited(req, max) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (list.length >= max) return true;
  list.push(now); if (hits.size > 500) hits.clear(); hits.set(ip, list); return false;
}

module.exports = async (req, res) => {
  const out = (code, body) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };
  if (!base() || !process.env.SUPABASE_SECRET_KEY) return out(503, { error: 'off' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  body = body || {};
  const admin = isAdmin(req);
  const wantsAdmin = req.headers['x-admin-key'] !== undefined;
  try {
    if (wantsAdmin && !admin) return out(limited(req, 10) ? 429 : 401, { error: 'key' });

    if (req.method === 'GET') {
      const rows = admin
        ? await sb(`/rest/v1/xotiralar?select=${PUBLIC},contact,status&order=status.desc,created_at.desc&limit=300`)
        : await sb(`/rest/v1/xotiralar?select=${PUBLIC}&status=eq.approved&order=created_at.desc&limit=200`);
      return out(200, { items: await withUrls(rows) });
    }

    if (req.method === 'POST') {
      if (body.website) return out(200, { ok: true }); // botlar uchun tuzoq maydon
      if (limited(req, 5)) return out(429, { error: 'limit' });
      const row = {
        type: body.type, region: body.region, title: line(body.title, 120), district: line(body.district, 80), year: line(body.year, 40),
        story: typeof body.story === 'string' ? body.story.trim().slice(0, 4000) : '', author: line(body.author, 80), contact: line(body.contact, 120), status: 'pending'
      };
      if (!TYPES.includes(row.type) || !REGIONS.includes(row.region) || row.title.length < 3 || body.consent !== true) return out(400, { error: 'fields' });
      let img = null;
      if (body.image) {
        const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image));
        img = m && cleanJpeg(Buffer.from(m[1], 'base64'));
        if (!img || img.length > 2.5e6) return out(400, { error: 'image' });
      }
      if ((row.type === 'surat' || row.type === 'hujjat') && !img) return out(400, { error: 'image' });
      if (!img && row.story.length < 30) return out(400, { error: 'story' });

      const waiting = await sb('/rest/v1/xotiralar?select=id&status=eq.pending&limit=200');
      if (waiting.length >= 200) return out(429, { error: 'full' });
      if (img) {
        row.image = crypto.randomUUID() + '.jpg';
        await sb(`/storage/v1/object/${BUCKET}/${row.image}`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: img });
      }
      await sb('/rest/v1/xotiralar', json('POST', row, { prefer: 'return=minimal' }));
      return out(200, { ok: true });
    }

    if (req.method === 'PATCH' || req.method === 'DELETE') {
      if (!admin) return out(401, { error: 'key' });
      const id = String(body.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) return out(400, { error: 'id' });
      if (req.method === 'PATCH') {
        if (!['approved', 'pending'].includes(body.status)) return out(400, { error: 'status' });
        await sb('/rest/v1/xotiralar?id=eq.' + id, json('PATCH', { status: body.status }, { prefer: 'return=minimal' }));
      } else {
        const [row] = await sb('/rest/v1/xotiralar?select=image&id=eq.' + id);
        if (row && row.image) await sb('/storage/v1/object/' + BUCKET, json('DELETE', { prefixes: [row.image] }));
        await sb('/rest/v1/xotiralar?id=eq.' + id, { method: 'DELETE' });
      }
      return out(200, { ok: true });
    }
    return out(405, { error: 'method' });
  } catch (e) {
    console.error('xotira', e.message);
    return out(502, { error: 'upstream' });
  }
};
