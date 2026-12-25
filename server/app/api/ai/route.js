import { route, fail } from '@/lib/http.js';
/* старый общий адрес. Навыки теперь живут отдельно: chat, tutor, essay, chances, email, coach */
export const POST = route(async () => fail('Обнови страницу', 410, { code: 'reload' }));
