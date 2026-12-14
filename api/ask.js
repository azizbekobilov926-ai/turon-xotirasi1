// Saytdan javob topilmagan savollar uchun Gemini. Kalit faqat Vercel'dagi GEMINI_API_KEY o'zgaruvchisida turadi.
const SYSTEM = 'Sen TURON AI — Markaziy Osiyo va jahon tarixi bo‘yicha yordamchisan. Faqat o‘zbek tilida (lotin yozuvida), qisqa va aniq javob ber (ko‘pi bilan 6 gap). ' +
  'Faqat tarixga oid savollarga javob ber, boshqa mavzuda muloyimlik bilan rad et. Aniq bilmasang yoki ma’lumot bahsli bo‘lsa, buni ochiq ayt. ' +
  'Sana, iqtibos, kitob nomi yoki havolani o‘ylab topma. Markdown belgilaridan foydalanma.';
const hits = new Map(); // oddiy cheklov: bir manzildan daqiqasiga 8 ta savol

module.exports = async (req, res) => {
  const out = (code, body) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
  if (req.method !== 'POST') return out(405, { error: 'method' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return out(503, { error: 'off' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (list.length >= 8) return out(429, { error: 'limit' });
  list.push(now); if (hits.size > 500) hits.clear(); hits.set(ip, list);

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const q = body && typeof body.q === 'string' ? body.q.trim().slice(0, 300) : '';
  if (!q) return out(400, { error: 'empty' });

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: q }] }] }),
      signal: AbortSignal.timeout(9000)
    });
    if (!r.ok) { console.error('Gemini', r.status); return out(r.status === 429 ? 429 : 502, { error: 'upstream' }); }
    const data = await r.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const answer = parts.filter(p => !p.thought).map(p => p.text || '').join('').trim();
    return answer ? out(200, { answer }) : out(502, { error: 'noanswer' });
  } catch (e) {
    console.error('Gemini', e.name);
    return out(502, { error: 'network' });
  }
};
