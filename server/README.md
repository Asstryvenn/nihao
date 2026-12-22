# Сервер Nihao

Next.js на Vercel, база и пароли в Supabase, письма через Resend, бот в Telegram.
Сайт из папки `site` попадает в `public` при сборке, поэтому всё живёт на одном адресе.

## 1. Supabase
1. Создай проект на supabase.com.
2. Открой SQL Editor, вставь `supabase/migrations/20261223000000_nihao.sql` и запусти.
3. В Project Settings → API возьми URL, anon и service_role. Ключ service_role никому не показывай.

## 2. Письма (Resend)
1. На resend.com добавь свой домен и пропиши DNS-записи, которые он покажет. Без домена письма уйдут только на твою почту.
2. Создай API-ключ, это `RESEND_API_KEY`. В `EMAIL_FROM` впиши `Nihao <no-reply@твой-домен>`.
3. Чтобы письма самого Supabase тоже шли от имени проекта: Authentication → Emails → SMTP Settings → Enable custom SMTP.
   Host `smtp.resend.com`, port `465`, username `resend`, password это API-ключ Resend, sender такой же, как в `EMAIL_FROM`.

## 3. Telegram
1. В @BotFather команда `/newbot`. Токен это `TELEGRAM_BOT_TOKEN`, имя бота без @ это `TELEGRAM_BOT_USERNAME`.
2. `TELEGRAM_WEBHOOK_SECRET` придумай сам: `openssl rand -hex 24`.
3. Когда сайт уже на Vercel, впиши его адрес в `NEXT_PUBLIC_SITE_URL` в `.env.local` и запусти `npm run telegram:webhook`.

## 4. Vercel
1. Add New → Project → этот репозиторий. Root Directory: `server`. Включи «Include files outside the root directory».
2. В Environment Variables добавь все переменные из таблицы.
3. Рассылка стоит в `vercel.json`: каждый день в 04:00 UTC. Vercel сам подставит `CRON_SECRET`. На бесплатном тарифе запуск может сдвинуться в пределах часа.

| Переменная | Что это |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | адрес сайта, https, без слеша в конце |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | ключи Supabase |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `RESEND_API_KEY`, `EMAIL_FROM` | письма |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` | бот |
| `CRON_SECRET` | `openssl rand -hex 32` |

## На своём компьютере
```bash
cp .env.example .env.local
npm install
npm run dev
```
Проверка без ключей, на заменителях Supabase, Resend и Telegram:
```bash
npm run build && npm test
```

## Как это защищено
- Код из 6 цифр хранится хешем, живёт 10 минут, 5 попыток, новый раз в 60 секунд, не больше 6 в час.
- Сессия в httpOnly cookie. Ссылка на бота одноразовая, живёт 15 минут.
- Таблицы закрыты RLS, с ними работает только сервер.
- Одному человеку рассылка уходит раз в день, даже если cron сработал дважды.
