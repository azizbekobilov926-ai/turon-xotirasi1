// Premium uchun Click to'lov sahifasiga yo'naltiradi: /api/click-buyurtma?tg=username
// Click sozlanmagan bo'lsa, muallifning Telegramiga yo'naltiradi (oldingi usul).
const { env, ready, cleanTg, makeOrder } = require('./_click');

module.exports = (req, res) => {
  const go = (url) => { res.statusCode = 302; res.setHeader('Location', url); res.setHeader('Cache-Control', 'no-store'); res.end(); };
  const e = env();
  const q = new URL(req.url, 'http://x').searchParams;
  if (!ready(e)) return go('https://t.me/Obilov06?text=' + encodeURIComponent('Assalomu alaykum. Turon Premium’ga joy band qilmoqchiman.'));
  const tg = cleanTg(q.get('tg'));
  if (!tg) return go('/premium?tolov=nom#tarif');
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'turon-xotirasi1.vercel.app';
  const u = new URL('https://my.click.uz/services/pay');
  u.searchParams.set('service_id', e.service);
  u.searchParams.set('merchant_id', e.merchant);
  u.searchParams.set('amount', String(e.price));
  u.searchParams.set('transaction_param', makeOrder(tg, e.price, e.secret));
  u.searchParams.set('return_url', 'https://' + host + '/premium?tolov=ok#tarif');
  go(u.toString());
};
