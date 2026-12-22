import { need } from './env.js';

export async function tg(method, payload) {
  const r = await fetch(`${process.env.TELEGRAM_URL || 'https://api.telegram.org'}/bot${need('TELEGRAM_BOT_TOKEN')}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
  });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) { const e = new Error(`Telegram: ${d.description || r.status}`); e.code = d.error_code || r.status; throw e; }
  return d.result;
}
export const say = (chat_id, text, extra = {}) => tg('sendMessage', { chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...extra });
