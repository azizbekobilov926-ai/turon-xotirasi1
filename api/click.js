// Click SHOP API: Prepare va Complete so'rovlari shu manzilga keladi.
// Click kabinetida ikkala URL ham: https://<sayt>/api/click
// To'lov tugagach admin Telegramiga xabar yuboriladi (TELEGRAM_BOT_TOKEN + TELEGRAM_ADMIN_CHAT_ID).
const { env, ready, answer } = require('./_click');
const { call } = require('./_bot');

const parse = (req) => {
  let b = req.body;
  if (typeof b === 'string') b = Object.fromEntries(new URLSearchParams(b));
  return b && typeof b === 'object' ? b : {};
};

module.exports = async (req, res) => {
  const json = (code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
  const e = env();
  if (!ready(e)) return json(503, { error: -8, error_note: 'off' });
  if (req.method !== 'POST') return json(405, { error: -8, error_note: 'POST only' });
  const r = answer(parse(req), e);
  if (r.paid || r.cancelled) {
    const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (token && chat) {
      const p = parse(req);
      const text = r.paid
        ? '💳 Premium to‘landi\nTelegram: @' + r.order.tg + '\nSumma: ' + p.amount + ' so‘m\nClick: ' + p.click_trans_id + '\nBuyurtma: ' + p.merchant_trans_id
        : '↩️ Click to‘lovi bekor qilindi\nTelegram: @' + r.order.tg + '\nClick: ' + p.click_trans_id;
      try { await call(token, { method: 'sendMessage', body: { chat_id: chat, text } }); } catch (err) { console.error('click notify', err && err.name); }
    }
  }
  json(200, r.out);
};
