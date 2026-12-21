// Gemini'ga umumiy murojaat. Kalit faqat Vercel'dagi GEMINI_API_KEY da.
// GEMINI_MODEL topilmasa (404/400), zaxira modellar bilan qayta uriniladi.
const FALLBACK = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-flash-latest'];

async function gemini({ system, contents, timeout = 12000, maxTokens = 700 }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: 'off', status: 503 };
  const models = [...new Set([process.env.GEMINI_MODEL, ...FALLBACK].filter(Boolean))];
  let last = { error: 'upstream', status: 502 };
  for (const model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { maxOutputTokens: maxTokens, temperature: 0.5 },
        }),
        signal: AbortSignal.timeout(timeout),
      });
      if (!r.ok) {
        const detail0 = await r.text(); const detail = detail0.slice(0, 400).replace(/\s+/g, ' ');
        console.error('Gemini', model, r.status, detail);
        let why = ''; try { const e = JSON.parse(detail0).error || {}; why = (r.status + ' ' + (e.status || '') + ': ' + (e.message || '')).slice(0, 160); } catch (_) { why = String(r.status); }
        if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED|SERVICE_DISABLED/i.test(detail) || r.status === 403) return { error: 'key', why, status: 502 }; // kalit yaroqsiz yoki API yoqilmagan
        if (r.status === 404 || r.status === 400) { last = { error: 'model', why: model + ' ' + why, status: 502 }; continue; } // model nomi noto'g'ri — keyingisi
        return { error: r.status === 429 ? 'limit' : 'upstream', why, status: r.status === 429 ? 429 : 502 };
      }
      const data = await r.json();
      const parts = data.candidates?.[0]?.content?.parts || [];
      const answer = parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
      return answer ? { answer, model } : { error: 'noanswer', status: 502 };
    } catch (e) {
      console.error('Gemini', model, e.name);
      last = { error: 'network', status: 502 };
    }
  }
  return last;
}

// oddiy cheklov: bir manzildan daqiqasiga n ta so'rov
function limiter(n) {
  const hits = new Map();
  return (req) => {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
    const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 60000);
    if (list.length >= n) return false;
    list.push(now); if (hits.size > 500) hits.clear(); hits.set(ip, list);
    return true;
  };
}

module.exports = { gemini, limiter };
