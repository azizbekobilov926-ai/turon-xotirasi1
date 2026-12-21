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
| `qidiruv.js`, `qidiruv-data.json` | Sayt bo‘ylab qidiruv (Ctrl+K yoki «/») va uning indeksi |
| `tools/` | Ma’lumot fayllarini yangilaydigan skriptlar |
| `vercel.json`, `sitemap.xml`, `robots.txt` | Manzillar va qidiruv sozlamalari |

## Yangilash

- Shaxs, obida yoki maqola qo‘shilganda: `node tools/build-ai.js`
- Davr yoki test savoli o‘zgarganda: `node tools/build-edu.js`
- Sayt qidiruvi indeksini yangilash (build-ai.js dan keyin): `node tools/build-search.js`
- Videodars qo‘shish: `edu-video.js`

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
