# Turon xotirasi

Markaziy Osiyo tarixi haqida o‘zbek tilidagi raqamli loyiha: davrlar, shaxslar, obidalar, xarita, arxiv, virtual muzey va darslar.

Sayt: https://turon-xotirasi1.vercel.app/

## Bo‘limlar

| Bo‘lim | Manzil | Tarkibi |
| --- | --- | --- |
| Tarix | `/muzey` | 22 davr xronologiyasi, tarixiy shaxslar, obidalar, maqolalar |
| Turon AI | `/ai` | Tarixga oid savol-javob |
| Turon Arxiv | `/arxiv` | 36 ta yozuv: surat, xarita, qo‘lyozma va ilmiy ishlar |
| Turon Map | `/xarita` | Interaktiv tarixiy xarita |
| Turon 3D | `/3d` | 13 ta obidaning soddalashtirilgan, taxminiy 3D modeli |
| Turon Museum | `/museum` | 6 zalli virtual muzey, 37 eksponat |
| Turon Edu | `/edu` | 22 dars, testlar, elektron kitoblar, videodarslar, o‘qituvchilar uchun materiallar |
| Virtual gid | `/gid` | Sayyohlar uchun 18 obida: UZ/RU/EN, ovozli o‘qish, xarita havolasi |
| Test | `/test` | Tarix bo‘yicha 175 savol |

## Texnologiya

Oddiy HTML, CSS va JavaScript, tashqi kutubxonasiz. 3D va muzey WebGL2 da ishlaydi. Vercel’da joylashgan.

## Fayllar

| Fayl yoki papka | Vazifasi |
| --- | --- |
| `index.html` | Bosh sahifa |
| `muzey.html` | Davrlar, shaxslar va obidalarning asosiy ma’lumoti |
| `shaxs/`, `obida/`, `maqola/` | Alohida sahifalar |
| `ishlar/` | Muallifning ilmiy ishlari (PDF) |
| `arxiv-rasm/` | Arxiv suratlari va xaritalar |
| `api/ask.js` | Turon AI uchun server funksiyasi |
| `qidiruv.js`, `qidiruv-data.json` | Sayt bo‘ylab qidiruv (Ctrl+K yoki «/»), «Saqlash» tugmasi va oflayn rejimni ulash |
| `sw.js`, `offline.html`, `oflayn.json` | Oflayn rejim: ochilgan sahifalar internetsiz ham ochiladi |
| `kabinet.html`, `kabinet.js` | Shaxsiy kabinet: natijalar, saqlangan sahifalar, oflayn saqlash (ma’lumot brauzerda) |
| `api/telegram.js`, `api/telegram-kunlik.js`, `api/_bot.js` | Telegram bot va kanalga kunlik post |
| `tools/` | Ma’lumot fayllarini yangilaydigan skriptlar |
| `vercel.json`, `sitemap.xml`, `robots.txt` | Manzillar va qidiruv sozlamalari |

## Yangilash

- Shaxs, obida yoki maqola qo‘shilganda: `node tools/build-ai.js`
- Davr yoki test savoli o‘zgarganda: `node tools/build-edu.js`
- Sayt qidiruvi, oflayn ro‘yxat va bot ma’lumotini yangilash (build-ai.js dan keyin, shu tartibda):
  `node tools/build-search.js && node tools/build-offline.js && node tools/build-bot.js`
- Oflayn rejimdagi eski fayllarni hammada yangilash kerak bo‘lsa: `sw.js` dagi `VERSION` ni o‘zgartiring.
- Videodars qo‘shish: `edu-video.js`

- Obida matni o‘zgarganda virtual gidni yangilang: `node tools/build-gid.js`

## Turon AI

Avval saytdagi materiallardan javob qidiradi. Topilmagan savollar `api/ask.js` orqali Gemini’ga boradi, buning uchun Vercel’da `GEMINI_API_KEY` o‘zgaruvchisi kerak. Kalit kodga yozilmaydi. Sulolalar ma’lumoti `tools/dinastiyalar.json` faylida.

## Manbalar va cheklovlar

- Tarixiy manbalar: Narshaxiy, Beruniy, Yazdiy, Bobur, Abulg‘oziy va akademik nashrlar.
- Xarita chegaralari va 3D modellar taxminiy.
- Muzeydagi ayrim rasmlar Wikimedia Commons va Metropolitan Museum saytlaridan yuklanadi; videodarslar YouTube mualliflariga tegishli.

## Joylashtirish

`main` tarmog‘iga yuklangan o‘zgarishni Vercel avtomatik e’lon qiladi.

## Litsenziya

Ta’lim maqsadlarida foydalanish mumkin. Boshqa mualliflarga tegishli materiallar o‘z litsenziyasi ostida qoladi.

## Telegram bot

Bot `/bugun`, `/test`, `/qidir` buyruqlariga javob beradi va kanalga har kuni (Toshkent vaqti bilan 09:07) «Bugun tarixda» hamda viktorina yuboradi. Kalitlar qo‘yilmaguncha hech narsa qilmaydi.

1. Telegramda [@BotFather](https://t.me/BotFather) → `/newbot` → bot tokenini oling.
2. Vercel → Project → Settings → Environment Variables:
   - `TELEGRAM_BOT_TOKEN` — BotFather bergan token
   - `TELEGRAM_WEBHOOK_SECRET` — o‘zingiz o‘ylab topgan uzun tasodifiy so‘z (faqat harf, raqam, `_`, `-`)
   - `TELEGRAM_CHANNEL_ID` — kanal manzili, masalan `@turon_xotirasi` (botni kanalga administrator qilib qo‘shing)
   - `CRON_SECRET` — yana bitta uzun tasodifiy so‘z (kunlik postni begonalar ishga tushira olmasligi uchun)
3. Saytni qayta deploy qiling, keyin webhook’ni bir marta ulang (TOKEN va SECRET o‘rniga o‘zingiznikini yozing):
   ```
   curl "https://api.telegram.org/botTOKEN/setWebhook?url=https://turon-xotirasi1.vercel.app/api/telegram&secret_token=SECRET&allowed_updates=%5B%22message%22,%22callback_query%22%5D"
   ```
4. BotFather’da `/setcommands`: `bugun - Bugun tarixda`, `test - Test savoli`, `qidir - Saytdan qidirish`, `sayt - Saytni ochish`.

## Click to‘lovi (Premium)

/premium sahifasidagi forma foydalanuvchining Telegram nomini oladi va uni `/api/click-buyurtma` orqali Click to‘lov sahifasiga yuboradi. Ma’lumotlar bazasi kerak emas: buyurtma raqamida Telegram nomi, summa va vaqt bor, hammasi `CLICK_SECRET_KEY` bilan imzolanadi.

1. Click merchant kabinetida (merchant.click.uz) xizmatingiz sozlamalarida **Prepare URL** va **Complete URL** ga bir xil manzilni yozing: `https://turon-xotirasi1.vercel.app/api/click`
2. Vercel → Project → Settings → Environment Variables:
   - `CLICK_SERVICE_ID` — xizmat ID si
   - `CLICK_MERCHANT_ID` — merchant ID
   - `CLICK_SECRET_KEY` — maxfiy kalit (hech kimga ko‘rsatmang, repoga yozmang)
   - `PREMIUM_NARX` — so‘mda summa, ixtiyoriy (standart 25000). O‘zgartirsangiz, premium.html dagi yozuvni ham yangilang.
   - `TELEGRAM_ADMIN_CHAT_ID` — to‘lov haqida xabar keladigan chat ID (o‘zingizning ID ingiz; botga /start yozgan bo‘lishingiz kerak). `TELEGRAM_BOT_TOKEN` ham kerak.
3. Redeploy qiling.

Kalitlar qo‘shilmaguncha «Click orqali to‘lash» tugmasi muallifning Telegramiga yo‘naltiradi. To‘lov tugagach sizga «💳 Premium to‘landi, @username» xabari keladi — foydalanuvchini yopiq guruhga qo‘shasiz.

## Reyting

`/reyting`: o‘quvchi ism va Telegram nomi bilan qo‘shiladi, kuniga bitta 10 savollik test topshiradi. Savollarni `api/reyting.js` tanlaydi va tekshiradi. Oy oxirida eng yaxshilar 1 oylik bepul Premium oladi. Baza ulanmaguncha sahifada «Reyting tez orada ishga tushadi» yozuvi turadi.

1. Vercel → Project → Storage → Create Database → **Upstash for Redis** (bepul tarif yetadi) → loyihaga ulang. `KV_REST_API_URL` va `KV_REST_API_TOKEN` o‘zi qo‘shiladi.
2. Settings → Environment Variables:
   - `REYTING_ADMIN_KEY` — muallif paneli paroli, uzun tasodifiy so‘z
   - `REYTING_GOLIB` — g‘oliblar soni, ixtiyoriy (standart 3)
   - `REYTING_MIN_KUN` — sovrin uchun kamida necha kun qatnashish kerak, ixtiyoriy (standart 5)
3. Redeploy qiling.

Har oyning 1-kuni `/reyting#admin` ni ochib, parolni kiriting: o‘tgan oy g‘oliblari Telegram nomi bilan chiqadi, ularni yopiq guruhga qo‘shasiz va bir oydan keyin chiqarasiz. Shu yerda «Chiqarish» soxta yoki nomaqbul hisobni o‘chiradi, «Tiklash» esa qurilmasini almashtirgan o‘quvchiga shu Telegram nomi bilan qayta kirishga ruxsat beradi (avval uning o‘zi ekaniga ishonch hosil qiling).

## Ruscha va inglizcha sahifalar

Bosh sahifa, 18 obida va 5 asosiy shaxs sahifasi (Amir Temur, Ulug‘bek, Navoiy, Bobur, Ibn Sino) `/ru/...` va `/en/...` manzillarida ham bor. Sarlavhada UZ · RU · EN almashtirgichi, `<head>`da hreflang havolalari turadi.

Tarjimalar `i18n/ru/*.txt` va `i18n/en/*.txt` fayllarida: har bir yozuv `[id] matn` ko‘rinishida, `id` — o‘zbekcha bo‘lakning qisqa xeshi.

O‘zbekcha sahifa o‘zgarganda:
1. `node tools/i18n.js extract` — yangi yoki o‘zgargan bo‘laklar `i18n/_tarjimasiz.txt` ga yoziladi.
2. Ularning tarjimasini tegishli `.txt` faylga `[id] tarjima` qilib qo‘shing (HTML teglarini o‘zgartirmang).
3. `node tools/i18n.js build` — `ru/`, `en/` sahifalari va sitemap yangilanadi. Tarjimasi yo‘q bo‘lak o‘zbekcha qoladi.

`ru/` va `en/` papkalaridagi fayllarni qo‘lda tahrirlamang — ular har safar qayta yasaladi.
