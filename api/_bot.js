// Telegram bot mantig'i. Tarmoqqa chiqmaydi: kelgan xabarga javoban Telegram API chaqiruvlari ro'yxatini qaytaradi.
// Ma'lumot: api/_bot-data.json (node tools/build-bot.js)
const DATA = require('./_bot-data.json');
const SITE = DATA.site;

const CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',ъ:'',ь:'',ы:'i',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
const norm = s => String(s).toLowerCase().replace(/[а-яёўқғҳ]/g, c => CYR[c] ?? c).replace(/[‘’ʻʼ'`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const url = u => /^https?:/.test(u) ? u : SITE + u;
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const TYPES = { b: 'Bo‘lim', s: 'Shaxs', d: 'Davr', y: 'Sulola', o: 'Obida', m: 'Maqola', h: 'Shahar', l: 'Atama', k: 'Sana', i: 'Muallif ishi', a: 'Arxiv' };
const WEIGHT = { b: 3, s: 3, d: 3, o: 3, m: 2, y: 2, h: 1, l: 1, i: 1, a: 0, k: 0 };
const TOP = ['amir temur', 'mirzo ulugbek', 'alisher navoiy', 'registon maydoni', 'ichan qala', 'zahiriddin muhammad bobur', 'abu ali ibn sino', 'abu rayhon beruniy', 'muhammad al xorazmiy'];
const INDEX = DATA.search.map(r => ({ t: r[0], u: r[1], k: r[2], nt: norm(r[0]), w: (norm(r[0]) + ' ' + norm(r[3])).split(' ') }));

// Toshkent vaqti bo'yicha bugungi sana
function today(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'numeric' }).formatToParts(now);
  return { d: +p.find(x => x.type === 'day').value, m: +p.find(x => x.type === 'month').value };
}

function search(q) {
  const nq = norm(q); if (!nq) return [];
  const toks = nq.split(' ');
  return INDEX.map(e => {
    let s = 0;
    for (const w of toks) {
      const hit = e.w.some(x => x === w) ? 10 : e.w.some(x => x.startsWith(w)) ? 6 : 0;
      if (!hit) return null; s += hit;
    }
    if (e.nt === nq) s += 25; else if (e.nt.startsWith(nq)) s += 10; else if (e.nt.includes(nq)) s += 6;
    return { e, s: s + WEIGHT[e.k] + (TOP.includes(e.nt) ? 6 : 0) };
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 6).map(x => x.e);
}

function dayText(d, m, intro) {
  const list = DATA.calendar.filter(c => c.d === d && c.m === m);
  if (!list.length) return null;
  return (intro || `📜 <b>Bugun tarixda — ${d}-${MONTHS[m - 1]}</b>`) + '\n\n' +
    list.map(c => `<b>${c.y ? c.y + '-yil' : 'An’ana'}.</b> <a href="${url(c.u)}">${esc(c.t)}</a>\n${esc(c.x)}`).join('\n\n');
}
function todayText(now) {
  const { d, m } = today(now);
  const t = dayText(d, m);
  if (t) return t;
  // Bugun yozuv bo'lmasa — eng yaqin keyingi sanalar
  const key = c => ((c.m - m + 12) % 12) * 31 + (c.d - d);
  const next = DATA.calendar.filter(c => key(c) > 0).sort((a, b) => key(a) - key(b)).slice(0, 3);
  return `📜 <b>${d}-${MONTHS[m - 1]}</b>: bu kun uchun yozuv hali yo‘q.\n\nYaqin sanalar:\n` +
    next.map(c => `• <b>${c.d}-${MONTHS[c.m - 1]}${c.y ? ', ' + c.y : ''}</b> — <a href="${url(c.u)}">${esc(c.t)}</a>`).join('\n');
}

function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizMessage(chat, rnd = Math.random) {
  const n = Math.floor(rnd() * DATA.quiz.length), q = DATA.quiz[n];
  const order = shuffle(q.o.map((_, i) => i), rnd);
  return {
    method: 'sendMessage', body: {
      chat_id: chat, parse_mode: 'HTML',
      text: `❓ <i>${esc(q.e)}</i>\n\n<b>${esc(q.q)}</b>`,
      reply_markup: { inline_keyboard: order.map(i => [{ text: q.o[i], callback_data: `q:${n}:${i}` }]) }
    }
  };
}

const HELP = '<b>Turon xotirasi</b> — Markaziy Osiyo tarixi boti.\n\n' +
  '/bugun — bugun tarixda nima bo‘lgan\n/test — tasodifiy test savoli\n/qidir <i>so‘z</i> — saytdan qidirish (yoki shunchaki yozing: «Beruniy», «Registon»)\n/sayt — saytni ochish';
const MENU = { keyboard: [[{ text: '📜 Bugun tarixda' }, { text: '❓ Test savoli' }], [{ text: '🌐 Sayt' }]], resize_keyboard: true };

function handle(update, rnd = Math.random) {
  const out = [];
  const cb = update.callback_query;
  if (cb) {
    const chat = cb.message && cb.message.chat.id;
    if (cb.data === 'next') { out.push({ method: 'answerCallbackQuery', body: { callback_query_id: cb.id } }); if (chat) out.push(quizMessage(chat, rnd)); return out; }
    const m = /^q:(\d+):(\d+)$/.exec(cb.data || ''), q = m && DATA.quiz[+m[1]];
    if (!q) { out.push({ method: 'answerCallbackQuery', body: { callback_query_id: cb.id } }); return out; }
    const ok = +m[2] === 0;
    out.push({ method: 'answerCallbackQuery', body: { callback_query_id: cb.id, text: ok ? '✅ To‘g‘ri!' : '❌ Noto‘g‘ri' } });
    if (chat) out.push({
      method: 'editMessageText', body: {
        chat_id: chat, message_id: cb.message.message_id, parse_mode: 'HTML',
        text: `❓ <i>${esc(q.e)}</i>\n\n<b>${esc(q.q)}</b>\n\n${ok ? '✅ To‘g‘ri!' : '❌ Noto‘g‘ri. To‘g‘ri javob: <b>' + esc(q.o[0]) + '</b>'}\n${esc(q.x)}`,
        reply_markup: { inline_keyboard: [[{ text: 'Keyingi savol →', callback_data: 'next' }], [{ text: 'Saytda ko‘proq test', url: SITE + '/test' }]] }
      }
    });
    return out;
  }
  const msg = update.message;
  if (!msg || !msg.text || !msg.chat) return out;
  const chat = msg.chat.id, text = msg.text.trim(), cmd = (/^\/(\w+)/.exec(text) || [])[1];
  const send = (t, extra) => out.push({ method: 'sendMessage', body: Object.assign({ chat_id: chat, text: t, parse_mode: 'HTML', disable_web_page_preview: true }, extra) });

  if (cmd === 'start' || cmd === 'help' || cmd === 'yordam') send(HELP, { reply_markup: MENU });
  else if (cmd === 'bugun' || text === '📜 Bugun tarixda') send(todayText());
  else if (cmd === 'test' || text === '❓ Test savoli') out.push(quizMessage(chat, rnd));
  else if (cmd === 'sayt' || text === '🌐 Sayt') send('🌐 <a href="' + SITE + '">Turon xotirasi</a> — davrlar, xarita, arxiv, 3D obidalar, darslar va Turon AI.', { disable_web_page_preview: false });
  else {
    const q = cmd === 'qidir' ? text.replace(/^\/qidir(@\w+)?\s*/, '') : (cmd ? '' : text);
    if (!q) { send(cmd ? 'Bunday buyruq yo‘q.\n\n' + HELP : HELP); return out; }
    const res = search(q);
    if (res.length) send(`🔎 <b>${esc(q)}</b>\n\n` + res.map(e => `• <a href="${url(e.u)}">${esc(e.t)}</a> <i>(${TYPES[e.k] || ''})</i>`).join('\n') +
      `\n\nSavol bo‘lsa: <a href="${SITE}/ai?q=${encodeURIComponent(q)}">Turon AI’dan so‘rang</a>`);
    else send(`«${esc(q)}» bo‘yicha sahifa topilmadi.\n<a href="${SITE}/ai?q=${encodeURIComponent(q)}">Turon AI’dan so‘rab ko‘ring</a> yoki boshqacha yozing.`);
  }
  return out;
}

// Kanal uchun kunlik post: bugungi voqealar (bo'lsa) va bitta viktorina
function daily(channel, now = new Date(), rnd = Math.random) {
  const out = [], { d, m } = today(now), t = dayText(d, m);
  if (t) out.push({ method: 'sendMessage', body: { chat_id: channel, text: t + `\n\n<a href="${SITE}/bugun">Saytda batafsil</a>`, parse_mode: 'HTML', disable_web_page_preview: true } });
  const n = Math.floor(rnd() * DATA.quiz.length), q = DATA.quiz[n], order = shuffle(q.o.map((_, i) => i), rnd);
  out.push({ method: 'sendPoll', body: {
    chat_id: channel, question: q.q.slice(0, 300), options: order.map(i => ({ text: q.o[i].slice(0, 100) })), type: 'quiz',
    correct_option_id: order.indexOf(0), explanation: q.x.slice(0, 200), is_anonymous: true
  } });
  return out;
}

async function call(token, c) {
  const r = await fetch(`https://api.telegram.org/bot${token}/${c.method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c.body), signal: AbortSignal.timeout(8000)
  });
  if (!r.ok) console.error('Telegram', c.method, r.status, (await r.text()).slice(0, 200));
  return r.ok;
}

module.exports = { handle, daily, search, todayText, today, call, norm };
