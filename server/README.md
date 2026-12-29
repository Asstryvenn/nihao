# Сервер Feiluna

Next.js на Vercel, база и пароли в Supabase, письма через Resend, бот в Telegram.
Сайт из папки `site` попадает в `public` при сборке, поэтому всё живёт на одном адресе.

Можно включать по частям. Самое быстрое: Supabase, Vercel и Google, домен для этого не нужен. Пока нет ключа Resend, на странице входа будет только кнопка Google.

## 1. Supabase
1. Создай проект на supabase.com.
2. Открой SQL Editor, вставь `supabase/vse-srazu.sql` и запусти. Внизу должны появиться 18 таблиц: rls и server везде true, browser везде false. Файл можно запускать повторно.
3. В Project Settings возьми Project URL и ключи (API Keys). Publishable key это `SUPABASE_ANON_KEY`, secret key это `SUPABASE_SERVICE_ROLE_KEY`. Secret key никому не показывай.

## 2. Письма (Resend)
1. На resend.com добавь свой домен и пропиши DNS-записи, которые он покажет. Без домена письма уйдут только на твою почту.
2. Создай API-ключ, это `RESEND_API_KEY`. В `EMAIL_FROM` впиши `Feiluna <no-reply@твой-домен>`.
3. Чтобы письма самого Supabase тоже шли от имени проекта: Authentication → Emails → SMTP Settings → Enable custom SMTP.
   Host `smtp.resend.com`, port `465`, username `resend`, password это API-ключ Resend, sender такой же, как в `EMAIL_FROM`.

## 3. Вход через Google
1. На console.cloud.google.com создай проект, открой Google Auth Platform и заполни название, почту поддержки и Audience: External.
2. Clients → Create client → Web application. В Authorized redirect URIs впиши `https://адрес-сайта/api/auth/google/callback`. Для своего компьютера добавь `http://localhost:3000/api/auth/google/callback`.
3. Client ID это `GOOGLE_CLIENT_ID`, Client secret это `GOOGLE_CLIENT_SECRET`. Кнопка на сайте включится при следующей сборке.
4. В Audience нажми Publish app, иначе войти смогут только тестовые почты.

## 4. Telegram
1. В @BotFather команда `/newbot`. Токен это `TELEGRAM_BOT_TOKEN`, имя бота без @ это `TELEGRAM_BOT_USERNAME`.
2. `TELEGRAM_WEBHOOK_SECRET` придумай сам: `openssl rand -hex 24`.
3. Когда сайт уже на Vercel, впиши его адрес в `NEXT_PUBLIC_SITE_URL` в `.env.local` и запусти `npm run telegram:webhook`.

## 5. ИИ, админка, оплата
**ИИ.** На platform.openai.com создай ключ, впиши его в Vercel как `OPENAI_API_KEY`, рядом `OPENAI_MODEL`. В Settings → Limits поставь месячный лимит. После сохранения сделай Redeploy: ИИ на сайте включается при сборке. gpt-4o и gpt-4o-mini OpenAI выключает 14 января 2027, сервер за день до этого сам перейдёт на gpt-6-luna.

Модель глубокого режима задаёт `OPENAI_DEEP_MODEL` (необязательно, иначе gpt-6.1-terra). Обе модели можно сменить в `/admin` без сборки.

**Голос тьютора.** Уроки записаны голосом Andrew (на казахском Daulet). Чтобы ответы на вопросы звучали так же, заведи ресурс Speech на portal.azure.com, впиши ключ и регион (например `westeurope`) в Vercel как `AZURE_SPEECH_KEY` и `AZURE_SPEECH_REGION`, сделай Redeploy. Тариф F0 даёт 500 000 знаков в месяц бесплатно. На форуме Microsoft пишут, что для коммерческого сайта нужен платный S0: проверь условия перед продажей Pro. Без ключа ответ показывается текстом. Предел на месяц: `AZURE_SPEECH_MONTH`, по умолчанию 2000 ответов.

**Ядро ИИ.** Код лежит в `lib/ai/`: `brain.js` (сборка запроса), `prompts.js`, `context.js` (что ИИ знает об ученике), `tools.js`, `memory.js`, `schemas.js`, `coach.js`, `train.js`. Адреса: `/api/ai/chat`, `tutor`, `essay`, `chances`, `email`, `coach`, `memory`, `feedback`. Таблицы создаёт `supabase/ai-v31.sql`. Без них ИИ отвечает, но не помнит ученика и не пишет датасет.

**AI & Training.** `/admin` → AI & Training: ответы с лайком и дизлайком, эталоны, экспорт JSONL, поле Custom Fine-Tuned Model ID. OpenAI закрыл самостоятельное дообучение 15 декабря 2026, поэтому поле подходит только для уже существующей модели.

**Админка.** Впиши свою почту в `ADMIN_EMAILS`, войди на сайт и открой `/admin`. Роль другим людям выдаёшь там же.

**Оплата (Polar).** Polar продаёт подписку от своего имени, сам берёт деньги, налог и присылает чек. Правила у него строгие: нельзя продавать сервис для несовершеннолетних и перепродавать задачи прошедших экзаменов. Поэтому такие задачи на сайте бесплатны и в платные пробники не попадают, а про возраст учеников в заявке пишем честно. Могут отказать.
1. Зарегистрируйся на polar.sh, создай организацию Feiluna. Проверку личности и счёт для выплат проходит владелец.
2. Создай два товара-подписки в долларах: на месяц и на год. Цена на сайте берётся из Polar. Пробный период в товаре не ставь: сайт сам передаёт 3 дня, а у кого остались подаренные дни, тому их остаток.
3. Settings → Webhooks: адрес `https://feiluna.com/api/billing/polar`, формат Raw, версия 2026-10, все события `subscription.*`. Секрет это `POLAR_WEBHOOK_SECRET`.
4. Settings → Access Tokens, права: `products:read`, `checkouts:write`, `subscriptions:read`, `subscriptions:write`, `customers:read`, `customer_sessions:write`. Это `POLAR_ACCESS_TOKEN`.
5. Settings → Subscriptions: «Allow multiple subscriptions» выключено, «Prevent trial abuse» включено.
6. Впиши в Vercel оба ключа и номера товаров `POLAR_PRODUCT_MONTH`, `POLAR_PRODUCT_YEAR`. Если `supabase/pay-v32.sql` ещё не запускали, запусти.
7. Когда Polar одобрит, поставь `SELL_PRO=1` и сделай Redeploy. С этого момента действуют лимиты Free.

`POLAR_SANDBOX=1` переключает на песочницу Polar, у неё свои ключи и товары. Кнопку оплаты тогда видит только владелец, но лимиты Free действуют для всех, поэтому на боевом сайте песочницу не включай. Отмена, удаление аккаунта и «Выключить Pro» в админке останавливают подписку и в Polar. Возврат денег делай в кабинете Polar. Потерянные уведомления раз в день сверяет `/api/cron/renew`.

**Запасной вариант (Freedom Pay).** Работает с ИП и ТОО в Казахстане. Включается, когда ключей Polar нет, а ключи Freedom Pay есть.
1. Подключись на freedompay.kz как ИП или ТОО. Спроси у менеджера письменно: можно ли продавать подписку на учебную платформу и включат ли рекуррентные платежи. Без них Pro оплачивается один раз и сам не продлевается.
2. Из кабинета возьми ID магазина и секретный ключ для приёма платежей. Это `FREEDOMPAY_MERCHANT_ID` и `FREEDOMPAY_SECRET_KEY`. Впиши их в Vercel вместе с `FREEDOMPAY_TEST=1` и сделай Redeploy.
3. Запусти `supabase/pay-v32.sql` в SQL Editor.
4. В админке, «ИИ и система», поставь цены в тенге. Пока их нет, оплата закрыта.
5. Проверь сам: в тестовом режиме кнопку видит только владелец. Тестовые карты есть в документации docs.freedompay.kz.
6. Впиши продавца в `site/js/content.js` (`seller`), убери `FREEDOMPAY_TEST` и сделай Redeploy.

Адреса уведомлений сайт передаёт сам, в кабинете их вписывать не нужно. Продления списывает `/api/cron/renew` раз в день: три попытки за три дня, потом Free. Возврат: верни деньги в кабинете Freedom Pay и нажми «Выключить Pro» у человека в админке.

## 6. Vercel
1. Add New → Project → этот репозиторий. Root Directory: `server`. Включи «Include files outside the root directory».
2. В Environment Variables добавь все переменные из таблицы.
3. Рассылка стоит в `vercel.json`: каждый день в 04:00 UTC. Vercel сам подставит `CRON_SECRET`. На бесплатном тарифе запуск может сдвинуться в пределах часа.

| Переменная | Что это |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | адрес сайта, https, без слеша в конце |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | ключи Supabase |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | вход через Google |
| `RESEND_API_KEY`, `EMAIL_FROM` | письма |
| `SUPPORT_EMAIL` | куда присылать сообщения из форм поддержки (необязательно) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` | бот |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_DEEP_MODEL` | ИИ, последняя необязательна |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `AZURE_SPEECH_MONTH` | голос тьютора для ответов в живом уроке (необязательно) |
| `ADMIN_EMAILS` | почты владельцев админки через запятую |
| `SELL_PRO` | `1` включает продажу Pro и лимиты Free |
| `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`, `POLAR_PRODUCT_MONTH`, `POLAR_PRODUCT_YEAR`, `POLAR_SANDBOX` | оплата через Polar |
| `FREEDOMPAY_MERCHANT_ID`, `FREEDOMPAY_SECRET_KEY`, `FREEDOMPAY_TEST` | оплата |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `GOOGLE_SITE_VERIFICATION`, `YANDEX_VERIFICATION` | коды подтверждения из Search Console и Яндекс Вебмастера (необязательно) |

## 7. Страницы для Google
При каждой сборке `scripts/seo.mjs` делает из данных сайта 105 страниц на трёх языках, `sitemap.xml` и `robots.txt`. Тексты лежат в `scripts/seo-text.mjs`. Когда сверяешь цены или сроки, поменяй дату `UPDATED` в `seo.mjs`.

## На своём компьютере
```bash
cp .env.example .env.local
npm install
npm run dev
```
Проверка без ключей, на заменителях Supabase, Resend и Telegram:
```bash
NEXT_PUBLIC_SITE_URL=https://nihao.test npm run build && npm test
```

## Как это защищено
- Код из 6 цифр хранится хешем, живёт 10 минут, 5 попыток, новый раз в 60 секунд, не больше 6 в час.
- Google: код меняется на сервере, проверяются state, PKCE, nonce и подтверждённая почта. Потом человек вводит код из письма.
- Код регистрации подтверждает только тот пароль, который ввели в этом же браузере.
- Сессия в httpOnly cookie. Ссылка на бота одноразовая, живёт 15 минут.
- Таблицы закрыты RLS, с ними работает только сервер.
- Одному человеку рассылка уходит раз в день, даже если cron сработал дважды.
- Роль, блокировка и тариф проверяются на сервере при каждом запросе. Из профиля их поменять нельзя.
- Удаление аккаунта и опасные действия админа просят свежий код из письма, он действует 10 минут.
- ИИ: только после входа, 8 запросов в минуту на человека, дневной лимит, предел длины, месячный предел в долларах. Нет счётчиков в базе, значит нет и ИИ.
- Pro включает только подписанный ответ Freedom Pay. Дневной лимит банка задач считается и в браузере, файлы с задачами открыты.
