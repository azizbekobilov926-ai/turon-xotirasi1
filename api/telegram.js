// Telegram bot webhook. Vercel'da sozlash: README.md → «Telegram bot».
// TELEGRAM_BOT_TOKEN bo'lmasa hech narsa qilmaydi.
const { handle, call } = require('./_bot');

module.exports = async (req, res) => {
  const end = (code, text) => { res.statusCode = code; res.end(text || ''); };
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return end(503, 'off');
  if (req.method !== 'POST') return end(405);
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) return end(401);

  let update = req.body;
  if (typeof update === 'string') { try { update = JSON.parse(update); } catch (e) { update = null; } }
  if (!update || typeof update !== 'object') return end(400);
  try {
    for (const c of handle(update)) await call(token, c);
  } catch (e) { console.error('bot', e && e.name); }
  end(200, 'ok'); // Telegram xabarni qayta yubormasligi uchun har doim 200
};
