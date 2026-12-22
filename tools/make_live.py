"""Живые уроки: собирает site/data/live.json и site/audio/live-*.mp3

Текст уроков лежит в tools/live_lessons.txt. Нужны edge-tts и ffmpeg.
Запуск: python tools/make_live.py черновик.json папка_для_кэша [pack]
pack: ничего не запрашивать, собрать из того, что уже есть
"""
import hashlib, json, pathlib, subprocess, sys, time

root = pathlib.Path(__file__).resolve().parent.parent / 'site'
draft, cache = json.loads(pathlib.Path(sys.argv[1]).read_text('utf-8')), pathlib.Path(sys.argv[2])
cache.mkdir(exist_ok=True)
VOICE = ['ru-RU-SvetlanaNeural', 'zh-CN-XiaoxiaoNeural']
COMMON = {
    'hi': 'Привет! Я твой тьютор. Урок короткий, минут пять. Если что-то непонятно, поднимай руку.',
    'ok0': 'Верно!', 'ok1': 'Да, правильно!', 'ok2': 'Отлично, с первого раза!',
    'no0': 'Почти. Давай посмотрим вместе.', 'no1': 'Пока не то, но мы рядом.',
    'show': 'Ничего страшного. Смотри, как правильно.',
    'hand': 'Слушаю тебя.', 'go': 'Хорошо, продолжаем.',
    'dunno': 'Не расслышала вариант. Скажи первый, второй или третий, или нажми на слайд.',
    'end0': 'Урок закончен. Отличная работа!', 'end1': 'Урок закончен. Пара мест ещё сырые, закрепи их на задачах.',
}

def path(text, zh):
    return cache / (hashlib.sha1((VOICE[zh] + text).encode()).hexdigest()[:16] + '.mp3')

def one(text, zh):
    """Одна фраза. False: сервис не ответил, попробуем в следующем круге."""
    out = path(text, zh)
    if out.exists():
        return True
    raw = out.with_suffix('.raw')  # параметр rate сервис не принимает: темп меняет ffmpeg
    try:
        # отдельный процесс: зависшее соединение просто закрываем и пробуем заново
        subprocess.run([sys.executable, '-m', 'edge_tts', '-v', VOICE[zh], '-t', text, '--write-media', str(raw)], check=True, timeout=20, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', 'atempo=' + ('0.9' if zh else '1.05'), '-ac', '1', '-ar', '24000', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', str(out)], check=True)
        return True
    except Exception:
        return False

def segs(lesson):
    for s in lesson['sl']:
        yield from s['s']
        if 'h' in s:
            yield s['h']
        yield from s.get('e', [])

def pack(name, items):
    data, pos = b'', []
    for text, zh in items:
        b = path(text, zh).read_bytes()
        pos.append([len(data), len(b)])
        data += b
    (root / 'audio' / f'live-{name}.mp3').write_bytes(data)
    return pos

def main():
    # сначала общие фразы, потом уроки по порядку
    todo = [(t, 0) for t in COMMON.values()] + [(x[1], x[2]) for l in draft for x in segs(l)]
    for turn in range(0 if 'pack' in sys.argv else 12):
        left = [x for x in todo if not path(*x).exists()]
        for i, x in enumerate(left):
            ok = one(*x)
            print(turn, i + 1, len(left), 'ok' if ok else 'нет ответа', flush=True)
            time.sleep(0.3 if ok else 10)
    done = 0
    for l in draft:
        items = list(segs(l))
        # урок озвучен целиком или не озвучен вовсе: два разных голоса в одном уроке хуже
        if all(path(x[1], x[2]).exists() for x in items):
            done += 1
            for x, p in zip(items, pack(l['id'], [(x[1], x[2]) for x in items])):
                x += p
    com = {k: [0, t, 0] for k, t in COMMON.items()}
    if all(path(t, 0).exists() for t in COMMON.values()):
        for k, p in zip(COMMON, pack('common', [(t, 0) for t in COMMON.values()])):
            com[k] += p
    (root / 'data' / 'live.json').write_text(json.dumps({'l': draft, 'c': com}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print('озвучено уроков:', done, 'из', len(draft))

main()
