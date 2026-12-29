"""Живые уроки: собирает site/data/live.json и site/audio/live-*.mp3

Текст уроков: tools/live_lessons.txt, черновик делает tools/check_live.py.
Нужны edge-tts и ffmpeg. Запуск:
  python tools/make_live.py черновик.json папка_для_кэша [pack]
Сервис отвечает через раз, поэтому фразы идут кругами, готовое лежит в кэше.
pack: ничего не запрашивать, собрать из того, что уже есть.
en: английские уроки, черновик tools/live_en.json, на выходе live_en.json и live-en-*.mp3
kk: казахские уроки, черновик из tools/live_lessons_kk.txt, на выходе live_kk.json и live-kk-*.mp3
Фраза в live.json: [блок, текст, китайский?, начало, длина, [позиция в тексте, мс, ...]]
"""
import asyncio, hashlib, json, pathlib, re, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent / 'site'
draft, cache = json.loads(pathlib.Path(sys.argv[1]).read_text('utf-8')), pathlib.Path(sys.argv[2])
cache.mkdir(exist_ok=True)
# ru-RU-DmitryNeural 23.12.2026 почти не отвечал, Andrew многоязычный и говорит по-русски
VOICE = ['en-US-AndrewMultilingualNeural', 'zh-CN-YunxiNeural']
TEMPO = [1.05, 0.9]
COMMON = {
    'hi': 'Привет! Я твой тьютор. Урок короткий. Если что-то непонятно, поднимай руку.',
    'ok0': 'Верно!', 'ok1': 'Да, правильно!', 'ok2': 'Отлично, с первого раза!',
    'no0': 'Почти. Давай посмотрим вместе.', 'no1': 'Пока не то, но мы рядом.',
    'show': 'Ничего страшного. Смотри, как правильно.',
    'read': 'Ответ написал тебе в чате.', 'hand': 'Слушаю тебя.', 'go': 'Хорошо, продолжаем.',
    'dunno': 'Вариант не слышно. Назови его номер или нажми на слайд.',
    'simp': 'Давай проще.', 'more': 'Хорошо, на примере.', 'none': 'На такой вопрос я пока не отвечу. Могу объяснить слайд проще или показать пример.',
    'good': 'Отлично, тогда идём дальше.', 'near': 'Про это в уроке есть отдельный слайд. Смотри.', 'quiz': 'Тогда выбирай ответ.',
    'end0': 'Урок закончен. Отличная работа!', 'end1': 'Урок закончен. Пара мест ещё сырые, закрепи их на задачах.',
}

EN = 'en' in sys.argv
SUF = 'en-' if EN else ''
if EN:
    TEMPO[0] = 1.0
    COMMON = {
        'hi': "Hi! I'm your tutor. The lesson is short. If something is not clear, raise your hand.",
        'ok0': "That's right!", 'ok1': 'Yes, correct!', 'ok2': 'Great, on the first try!',
        'no0': "Almost. Let's look at it together.", 'no1': 'Not yet, but we are close.',
        'show': "That's fine. Look, this is how it works.",
        'read': 'I wrote the answer in the chat.', 'hand': "I'm listening.", 'go': "Good, let's go on.",
        'dunno': "I didn't catch the option. Say its number or tap the slide.",
        'simp': "Let's make it simpler.", 'more': "Good, let's take an example.", 'none': "I can't answer that yet. I can explain the slide more simply or show an example.",
        'good': "Great, then let's move on.", 'near': 'There is a separate slide about this in the lesson. Look.', 'quiz': 'Then choose an answer.',
        'end0': 'The lesson is over. Great work!', 'end1': 'The lesson is over. A few spots are still shaky, practice them with problems.',
    }

KK = 'kk' in sys.argv
if KK:
    SUF = 'kk-'
    VOICE[0] = 'kk-KZ-DauletNeural'
    TEMPO[0] = 1.0
    COMMON = {
        'hi': 'Сәлем! Мен сенің тьюторыңмын. Сабақ қысқа. Бірдеңе түсініксіз болса, қолыңды көтер.',
        'ok0': 'Дұрыс!', 'ok1': 'Иә, дұрыс!', 'ok2': 'Керемет, бірінші реттен!',
        'no0': 'Шамалы қалды. Бірге қарайық.', 'no1': 'Әзірге олай емес, бірақ жақынбыз.',
        'show': 'Ештеңе етпейді. Қара, дұрысы былай.',
        'read': 'Жауабын чатқа жазып қойдым.', 'hand': 'Тыңдап тұрмын.', 'go': 'Жақсы, жалғастырамыз.',
        'dunno': 'Нұсқа естілмеді. Нөмірін айт немесе слайдты бас.',
        'simp': 'Оңайырақ айтайық.', 'more': 'Жақсы, мысалмен көрейік.', 'none': 'Мұндай сұраққа әзірге жауап бере алмаймын. Слайдты оңайырақ түсіндіре аламын немесе мысал көрсете аламын.',
        'good': 'Керемет, онда әрі қарай жүреміз.', 'near': 'Бұл туралы сабақта бөлек слайд бар. Қара.', 'quiz': 'Онда жауабын таңда.',
        'end0': 'Сабақ бітті. Жарайсың!', 'end1': 'Сабақ бітті. Бірнеше жер әлі шикі, есептермен бекіт.',
    }

def path(text, zh):
    return cache / (hashlib.sha1((VOICE[zh] + '3' + text).encode()).hexdigest()[:16] + '.mp3')

def marks(text, words, tempo):
    """Когда начинается каждое слово: позиция в тексте и миллисекунды."""
    out, at = [], 0
    for w, ms in words:
        i = text.find(w, at)
        if i >= 0:
            out += [i, round(ms / tempo)]
            at = i + len(w)
    return out

def parts(text, zh):
    """Фраза целиком, а если сервис её никак не отдаёт, то по предложениям."""
    return [text] if zh or path(text, zh).exists() else re.findall(r'.+?(?:[.!?](?=\s|$)|$)\s*', text)

async def one(text, zh):
    import edge_tts
    out = path(text, zh)
    words, data = [], b''
    async def read():
        nonlocal data
        async for x in edge_tts.Communicate(text, VOICE[zh], boundary='WordBoundary').stream():
            if x['type'] == 'audio':
                data += x['data']
            else:
                words.append((x['text'], x['offset'] / 10000))
    try:
        await asyncio.wait_for(read(), 40)
        if len(data) < 2000:
            return False
        raw = out.with_suffix('.raw')
        raw.write_bytes(data)
        # сервис не принимает темп, его меняет ffmpeg
        await asyncio.to_thread(subprocess.run, ['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', f'atempo={TEMPO[zh]}', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', str(out) + '.tmp'], check=True)
        out.with_suffix('.json').write_text(json.dumps(marks(text, words, TEMPO[zh])))
        pathlib.Path(str(out) + '.tmp').rename(out)
        return True
    except Exception:
        return False

def ready(text, zh):
    return all(path(p.strip(), zh).exists() for p in parts(text, zh))

def glue(text, zh):
    """Склеивает предложения: 40 кбит/с это ровно 5 байт на миллисекунду."""
    data, m, at = b'', [], 0
    for p in parts(text, zh):
        f = path(p.strip(), zh)
        w = json.loads(f.with_suffix('.json').read_text())
        for i in range(0, len(w), 2):
            m += [w[i] + at, w[i + 1] + len(data) // 5]
        data += f.read_bytes()
        at += len(p)
    return data, m

def segs(lesson):
    for s in lesson['sl']:
        yield from s['s']
        if 'h' in s:
            yield s['h']
        yield from s.get('e', [])
        yield from s.get('u', [])

def pack(name, items):
    data, pos = b'', []
    for text, zh in items:
        b, m = glue(text, zh)
        pos.append([len(data), len(b), m])
        data += b
    (root / 'audio' / f'live-{SUF}{name}.mp3').write_bytes(data)
    return pos

async def fetch(todo):
    gate = asyncio.Semaphore(10)
    async def job(x):
        async with gate:
            ok = await one(*x)
            print('+' if ok else '-', end='', flush=True)
            await asyncio.sleep(0.1 if ok else 1)
            return ok
    for turn in range(30):
        left = [x for x in dict.fromkeys(todo) if not ready(*x)]
        if turn > 5:
            left = [(p.strip(), zh) for t, zh in left for p in parts(t, zh) if not path(p.strip(), zh).exists()]
        if not left:
            break
        r = await asyncio.gather(*[job(x) for x in left])
        print('круг', turn, 'получили', sum(r), 'из', len(left), flush=True)

def main():
    todo = [(t, 0) for t in COMMON.values()] + [(x[1], x[2]) for l in draft for x in segs(l)]
    if 'pack' not in sys.argv:
        asyncio.run(fetch(todo))
    done = 0
    for l in draft:
        items = list(segs(l))
        # урок озвучен целиком или не озвучен вовсе: два разных голоса в одном уроке хуже
        if all(ready(x[1], x[2]) for x in items):
            done += 1
            for x, p in zip(items, pack(l['id'], [(x[1], x[2]) for x in items])):
                x += p
    com = {k: [0, t, 0] for k, t in COMMON.items()}
    if all(ready(t, 0) for t in COMMON.values()):
        for k, p in zip(COMMON, pack('common', [(t, 0) for t in COMMON.values()])):
            com[k] += p
    (root / 'data' / ('live_en.json' if EN else 'live_kk.json' if KK else 'live.json')).write_text(json.dumps({'l': draft, 'c': com}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print('озвучено уроков:', done, 'из', len(draft))

main()
