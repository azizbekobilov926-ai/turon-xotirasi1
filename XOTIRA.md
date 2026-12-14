# Turon Xotira'ni ishga tushirish (bir marta)

1. supabase.com da ro'yxatdan o'ting va **New project** yarating (bepul tarif).
2. **SQL Editor** > `xotira.sql` faylining hammasini joylang > **Run**.
3. **Project Settings > API Keys** dan Project URL va **Secret key** (`sb_secret_...`) ni oling.
4. Vercel > loyiha > **Settings > Environment Variables** ga uchtasini qo'shing:
   - `SUPABASE_URL` — Project URL
   - `SUPABASE_SECRET_KEY` — Secret key
   - `XOTIRA_ADMIN_KEY` — o'zingiz o'ylagan uzun parol (kamida 12 belgi)
5. **Deployments** > oxirgisi > **Redeploy**.

Tekshirish: /xotira da bitta sinov xotirasi yuboring, /xotira-admin da parol bilan kirib tasdiqlang.

Kalit va parolni chatga, rasmga yoki GitHub'ga yozmang.
