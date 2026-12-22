const { TELEGRAM_BOT_TOKEN: t, TELEGRAM_WEBHOOK_SECRET: s, NEXT_PUBLIC_SITE_URL: u } = process.env;
if (!t || !s || !u?.startsWith('https://')) throw new Error('Нужны TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET и NEXT_PUBLIC_SITE_URL с https');
const r = await fetch(`https://api.telegram.org/bot${t}/setWebhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: u.replace(/\/$/, '') + '/api/telegram/webhook', secret_token: s, allowed_updates: ['message'] }) });
console.log(await r.json());
