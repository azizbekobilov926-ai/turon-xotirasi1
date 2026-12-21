// Kanalga kunlik post (Vercel Cron, vercel.json → crons). Kerak: TELEGRAM_BOT_TOKEN, TELEGRAM_CHANNEL_ID, CRON_SECRET.
const { daily, call } = require('./_bot');

module.exports = async (req, res) => {
  const end = (code, text) => { res.statusCode = code; res.end(text || ''); };
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHANNEL_ID: channel, CRON_SECRET: secret } = process.env;
  if (!token || !channel || !secret) return end(503, 'off');
  if (req.headers.authorization !== 'Bearer ' + secret) return end(401);
  let ok = 0;
  for (const c of daily(channel)) if (await call(token, c)) ok++;
  end(200, 'sent ' + ok);
};
