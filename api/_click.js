// Click (SHOP API) yordamchi funksiyalari. Ma'lumotlar bazasi kerak emas:
// buyurtma raqami (merchant_trans_id) ichida Telegram nomi, summa va vaqt bor,
// hammasi CLICK_SECRET_KEY bilan HMAC orqali imzolangan — uni soxtalashtirib bo'lmaydi.
const crypto = require('crypto');

const env = () => ({
  service: process.env.CLICK_SERVICE_ID,
  merchant: process.env.CLICK_MERCHANT_ID,
  secret: process.env.CLICK_SECRET_KEY,
  price: Math.max(1000, parseInt(process.env.PREMIUM_NARX, 10) || 25000),
});
const ready = (e) => !!(e.service && e.merchant && e.secret);

const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
const hmac = (key, s) => crypto.createHmac('sha256', key).update(s).digest('hex');
const eq = (a, b) => {
  a = Buffer.from(String(a)); b = Buffer.from(String(b));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// Telegram foydalanuvchi nomi: 5–32 belgi, harf/raqam/pastki chiziq
const cleanTg = (s) => {
  s = String(s || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '');
  return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(s) ? s : null;
};

// Buyurtma: <tg>.<summa>.<vaqt36>.<imzo16>
function makeOrder(tg, amount, secret, now) {
  const ts = Math.floor((now || Date.now()) / 1000).toString(36);
  const body = tg + '.' + amount + '.' + ts;
  return body + '.' + hmac(secret, 'order|' + body).slice(0, 16);
}
function readOrder(id, secret) {
  const m = /^([A-Za-z][A-Za-z0-9_]{3,31})\.(\d{3,9})\.([0-9a-z]{1,10})\.([0-9a-f]{16})$/.exec(String(id || ''));
  if (!m) return null;
  const body = m[1] + '.' + m[2] + '.' + m[3];
  if (!eq(hmac(secret, 'order|' + body).slice(0, 16), m[4])) return null;
  return { tg: m[1], amount: +m[2], ts: parseInt(m[3], 36) };
}
// Click raqamli merchant_prepare_id kutadi — buyurtmadan barqaror son hosil qilamiz
const prepareId = (order, secret) => parseInt(hmac(secret, 'prep|' + order).slice(0, 12), 16);

function signOk(p, secret) {
  const s = p.action == 1
    ? md5('' + p.click_trans_id + p.service_id + secret + p.merchant_trans_id + p.merchant_prepare_id + p.amount + p.action + p.sign_time)
    : md5('' + p.click_trans_id + p.service_id + secret + p.merchant_trans_id + p.amount + p.action + p.sign_time);
  return eq(s, String(p.sign_string || '').toLowerCase());
}

// Click'ning Prepare (action=0) va Complete (action=1) so'roviga javob
function answer(p, e) {
  const base = { click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id };
  const err = (code, note) => Object.assign(base, { error: code, error_note: note });
  const req = ['click_trans_id', 'service_id', 'merchant_trans_id', 'amount', 'action', 'sign_time', 'sign_string'];
  if (req.some((k) => p[k] === undefined || p[k] === '')) return { out: err(-8, 'Error in request from click') };
  if (!signOk(p, e.secret)) return { out: err(-1, 'SIGN CHECK FAILED!') };
  if (String(p.service_id) !== String(e.service)) return { out: err(-8, 'Error in request from click') };
  const action = String(p.action);
  if (action !== '0' && action !== '1') return { out: err(-3, 'Action not found') };
  const o = readOrder(p.merchant_trans_id, e.secret);
  if (!o) return { out: err(-5, 'User does not exist') };
  if (Math.abs(parseFloat(p.amount) - o.amount) > 0.01) return { out: err(-2, 'Incorrect parameter amount') };
  const pid = prepareId(p.merchant_trans_id, e.secret);
  if (action === '0') {
    if (Date.now() / 1000 - o.ts > 2 * 86400) return { out: err(-9, 'Transaction cancelled') }; // eskirgan buyurtma
    return { out: Object.assign(base, { merchant_prepare_id: pid, error: 0, error_note: 'Success' }) };
  }
  if (String(p.merchant_prepare_id) !== String(pid)) return { out: err(-6, 'Transaction does not exist') };
  if (parseInt(p.error, 10) < 0) return { out: err(-9, 'Transaction cancelled'), order: o, cancelled: true };
  return { out: Object.assign(base, { merchant_confirm_id: pid, error: 0, error_note: 'Success' }), order: o, paid: true };
}

module.exports = { env, ready, cleanTg, makeOrder, readOrder, prepareId, signOk, answer, md5 };
