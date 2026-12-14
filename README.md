# Turon xotirasi

Markaziy Osiyo tarixining raqamli muzeyi: davrlar xronologiyasi, interaktiv xarita, tarixiy shaxslar, obidalar albomi va maqolalar.

Sayt: https://turon-xotirasi1.vercel.app/

## Imkoniyatlar

- 22 davrdan iborat xronologiya
- Shaharlar va Buyuk ipak yo‘li xaritasi
- Tarixiy shaxslar (qidiruv va soha bo‘yicha saralash)
- Obidalar albomi
- Maqolalar
- Manbalar: Narshaxiy, Beruniy, Yazdiy, Bobur, Abulg‘oziy va akademik nashrlar

## Fayllar

| Fayl | Vazifasi |
| --- | --- |
| `index.html` | Butun sayt (HTML, CSS, JS) |
| `og-image.png` | Telegram, Facebook va boshqa tarmoqlarda ko‘rinadigan rasm |
| `favicon.svg` | Brauzer yorlig‘idagi ikonka |
| `sitemap.xml` | Google uchun sahifalar xaritasi |
| `robots.txt` | Qidiruv robotlari uchun ko‘rsatma |

## Turon AI

`/ai` sahifasi: saytdagi materiallardan javob qidiradi (API kalit kerak emas). Topilmagan savollar `api/ask.js` orqali Gemini’ga boradi — buning uchun Vercel’da `GEMINI_API_KEY` o‘zgaruvchisi kerak. Yangi shaxs, obida yoki maqola qo‘shilgach `node tools/build-ai.js` ni ishga tushiring. Sulolalar ma’lumoti `tools/dinastiyalar.json` faylida.

## Joylashtirish

GitHub'ga yuklangan har bir o‘zgarishni Vercel avtomatik e’lon qiladi.

## Litsenziya

Ta’lim maqsadlarida foydalanish mumkin.
