// Saytdan javob topilmagan savollar uchun Gemini. Kalit faqat Vercel'dagi GEMINI_API_KEY o'zgaruvchisida turadi.
const SYSTEM = 'Sen TURON AI — Markaziy Osiyo va jahon tarixi bo‘yicha yordamchisan. Faqat o‘zbek tilida (lotin yozuvida), qisqa va aniq javob ber (ko‘pi bilan 6 gap). ' +
  'Faqat tarixga oid savollarga javob ber, boshqa mavzuda muloyimlik bilan rad et. Aniq bilmasang yoki ma’lumot bahsli bo‘lsa, buni ochiq ayt. ' +
  'Sana, iqtibos, kitob nomi yoki havolani o‘ylab topma. Markdown belgilaridan foydalanma.';
const { gemini, limiter } = require('./_gemini');
const allow = limiter(8); // bir manzildan daqiqasiga 8 ta savol

module.exports = async (req, res) => {
  const out = (code, body) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
  if (req.method !== 'POST') return out(405, { error: 'method' });
  if (!process.env.GEMINI_API_KEY) return out(503, { error: 'off' });
  if (!allow(req)) return out(429, { error: 'limit' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const q = body && typeof body.q === 'string' ? body.q.trim().slice(0, 300) : '';
  if (!q) return out(400, { error: 'empty' });

  const r = await gemini({ system: SYSTEM, contents: [{ role: 'user', parts: [{ text: q }] }], timeout: 9000, maxTokens: 500 });
  return r.answer ? out(200, { answer: r.answer }) : out(r.status || 502, { error: r.error, why: r.why });
};
