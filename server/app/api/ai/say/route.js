import { route } from '@/lib/http.js';
import { gate, no, cut, today } from '@/lib/ai/gate.js';
import { hit, unhit } from '@/lib/limit.js';

export const maxDuration = 30;
/* Ответ тьютора вслух, тем же голосом, которым записаны уроки (tools/make_live.py).
   Azure Speech: AZURE_SPEECH_KEY и AZURE_SPEECH_REGION. Нет ключа: 503, урок показывает ответ текстом */
const VOICE = { ru: ['en-US-AndrewMultilingualNeural', 'ru-RU', '+5%'], en: ['en-US-AndrewMultilingualNeural', 'en-US', '0%'], kk: ['kk-KZ-DauletNeural', 'kk-KZ', '0%'] };
const xml = s => s.replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd]/g, ' ').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
export const POST = route(async req => {
  const key = process.env.AZURE_SPEECH_KEY, reg = process.env.AZURE_SPEECH_REGION || '';
  if (!key || !/^[a-z0-9]{2,30}$/.test(reg)) return no('off', 503).no;
  const g = await gate(req, { size: 6000, count: false, pro: true, check: b => (cut(b.t, 900).trim() ? null : ['bad', 400]) });
  if (g.no) return g.no;
  /* 60 ответов в день на человека и 2000 в месяц на всех: около 500 тысяч знаков, бесплатная норма Azure */
  const d = `say:d:${g.p.id}:${today()}`, m = `say:m:${today().slice(0, 7)}`, n = await hit(d, 90_000);
  if (n == null) return no('off', 503).no;
  if (n > 60) return no('limit', 429).no;
  const all = await hit(m, 32 * 86_400);
  if (all == null || all > (+process.env.AZURE_SPEECH_MONTH || 2000)) return no('budget', 503).no;
  const [name, lang, rate] = VOICE[g.lang], back = () => Promise.all([unhit(d), unhit(m)]);
  const say = `<prosody rate="${rate}">${xml(cut(g.b.t, 900))}</prosody>`;
  let r;
  try {
    r = await fetch((process.env.AZURE_SPEECH_URL || `https://${reg}.tts.speech.microsoft.com`) + '/cognitiveservices/v1', {
      method: 'POST', signal: AbortSignal.timeout(12_000),
      headers: { 'ocp-apim-subscription-key': key, 'content-type': 'application/ssml+xml', 'x-microsoft-outputformat': 'audio-24khz-48kbitrate-mono-mp3', 'user-agent': 'tutor' },
      body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${name}">${name.startsWith(lang) ? say : `<lang xml:lang="${lang}">${say}</lang>`}</voice></speak>`,
    });
  } catch (e) { console.error('azure speech', e.name); await back(); return no('off', 503).no; }
  if (!r.ok) { console.error('azure speech', r.status); await back(); return no('off', 503).no; }
  return new Response(await r.arrayBuffer(), { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
});
