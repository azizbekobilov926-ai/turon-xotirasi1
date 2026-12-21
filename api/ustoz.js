// Ustoz AI: o'quvchi bilan dars bo'yicha suhbat. POST {era, mode, msgs:[{r:'u'|'a', t}]}
// mode: 'ask' — savolga javob, 'simple' — soddaroq tushuntirish, 'check' — o'quvchi javobini baholash.
const { gemini, limiter } = require('./_gemini');
const DATA = require('./_ustoz-data.json');
const allow = limiter(12);

const BASE = [
  'Sen USTOZ AI — maktab o‘quvchilari va abituriyentlarga O‘zbekiston va Markaziy Osiyo tarixini o‘rgatadigan sabrli, mehribon o‘qituvchisan.',
  'Faqat o‘zbek tilida, lotin yozuvida yoz. Sodda va qisqa gaplar ishlat, 4–8 gapdan oshirma. Markdown belgilarini (*, #, **) ishlatma; ro‘yxat kerak bo‘lsa satr boshiga «- » qo‘y.',
  'Avvalo quyidagi DARS MATNIga tayan. Unda yo‘q narsani aytsang, umumiy bilim ekanini bildir; aniq bilmasang yoki masala bahsli bo‘lsa, ochiq ayt. Sana, iqtibos, kitob nomi yoki havolani o‘ylab topma.',
  'O‘quvchi tayyor uy vazifasi, insho, referat yoki test javoblarini so‘rasa, uni to‘liq yozib berma: reja, yo‘naltiruvchi savollar va maslahat ber — o‘zi yozsin.',
  'Tarixga aloqasi yo‘q savollarga muloyimlik bilan rad javobini ber va darsga qaytar.',
].join(' ');
const MODE = {
  ask: 'O‘quvchining savoliga javob ber, so‘ng tushunganini tekshirish uchun oxirida bitta qisqa savol ber.',
  simple: 'Oxirgi mavzuni 12 yoshli bola tushunadigan qilib, hayotiy o‘xshatish bilan juda sodda tushuntir. Oxirida bitta oson savol ber.',
  check: 'O‘quvchi ochiq savolga javob yozdi. Uni baholab ber: 1) nimasi to‘g‘ri, 2) qayerda xato yoki kamchilik bor, 3) 10 ballik baho, 4) javobni qanday yaxshilash mumkin. Tanqidni rag‘batlantiruvchi ohangda ayt.',
};

module.exports = async (req, res) => {
  const out = (code, body) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };
  if (req.method !== 'POST') return out(405, { error: 'method' });
  if (!process.env.GEMINI_API_KEY) return out(503, { error: 'off' });
  if (!allow(req)) return out(429, { error: 'limit' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return out(400, { error: 'body' });
  const era = DATA.eras[b.era];
  const mode = MODE[b.mode] ? b.mode : 'ask';
  const msgs = (Array.isArray(b.msgs) ? b.msgs : [])
    .filter((m) => m && (m.r === 'u' || m.r === 'a') && typeof m.t === 'string' && m.t.trim())
    .slice(-10)
    .map((m) => ({ role: m.r === 'u' ? 'user' : 'model', parts: [{ text: m.t.trim().slice(0, m.r === 'u' ? 1200 : 900) }] }));
  // Gemini suhbati foydalanuvchi xabari bilan boshlanib, u bilan tugashi kerak
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return out(400, { error: 'empty' });

  const system = BASE + ' ' + MODE[mode] + '\n\n' + (era ? 'DARS MATNI («' + era.t + '», ' + era.y + '):\n' + era.ctx : 'Mavzu tanlanmagan: umumiy tarix bo‘yicha yordam ber.');
  const r = await gemini({ system, contents: msgs, maxTokens: mode === 'check' ? 900 : 650 });
  if (r.answer) return out(200, { answer: r.answer.replace(/\*\*/g, '').replace(/^#+\s*/gm, '') });
  return out(r.status || 502, { error: r.error, why: r.why });
};
