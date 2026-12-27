"""Рисует курсоры сайта: капля-маскот. Обычный, над кнопкой, нажатый. python3 tools/make_cursor.py"""
import math, os
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), '..', 'site', 'img', 'cur'); K = 16
def drop(r, c, tip, pull):
    """контур капли: острый кончик и круглое тело"""
    ux, uy = c[0]-tip[0], c[1]-tip[1]; D = math.hypot(ux, uy); a0 = math.atan2(-uy, -ux); half = math.acos(r/D)
    p = []; n = 160
    for i in range(n+1):
        a = a0+half+(2*math.pi-2*half)*i/n; p.append((c[0]+r*math.cos(a), c[1]+r*math.sin(a)))
    def q(a, b):
        m = ((a[0]+b[0])/2, (a[1]+b[1])/2); ax = (tip[0]+ux*.42, tip[1]+uy*.42); k = (m[0]+(ax[0]-m[0])*pull, m[1]+(ax[1]-m[1])*pull)
        return [((1-t)**2*a[0]+2*(1-t)*t*k[0]+t*t*b[0], (1-t)**2*a[1]+2*(1-t)*t*k[1]+t*t*b[1]) for t in [i/40 for i in range(41)]]
    return q(tip, p[0])+p+q(p[-1], tip)
def lerp(a, b, t): return tuple(round(x+(y-x)*t) for x, y in zip(a, b))
def draw(name, cols, eyes, r=9, c=(17, 17), tip=(3.6, 3.6)):
    S = 32*K; sc = lambda pts: [(x*K, y*K) for x, y in pts]; pts = drop(r, c, tip, .3)
    m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m); d.polygon(sc(pts), fill=255)
    w = int(1.5*K)*2; o = m.copy(); do = ImageDraw.Draw(o); P = sc(pts)
    for x, y in P: do.ellipse((x-w/2, y-w/2, x+w/2, y+w/2), fill=255)
    do.line(P+[P[0]], fill=255, width=w)
    sh = Image.new('RGBA', (S, S), (10, 18, 60, 0)); sh.putalpha(o.filter(ImageFilter.GaussianBlur(1.3*K)).point(lambda v: int(v*.42)))
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); im.alpha_composite(sh, (0, int(.9*K)) if False else (0, 0))
    im.paste((255, 255, 255, 255), (0, 0), o)
    # объём: свет сверху слева
    n = 128; g = Image.new('RGB', (n, n)); px = g.load(); hx, hy = c[0]-r*.42, c[1]-r*.5
    for yy in range(n):
        for xx in range(n):
            X, Y = xx/n*32, yy/n*32; t = min(1, math.hypot(X-hx, Y-hy)/(r*1.75)); px[xx, yy] = lerp(cols[0], cols[1], t/.5) if t < .5 else lerp(cols[1], cols[2], (t-.5)/.5)
    im.paste(g.resize((S, S), Image.BICUBIC), (0, 0), m)
    ov = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    gl = Image.new('L', (S, S), 0); ImageDraw.Draw(gl).ellipse([v*K for v in (c[0]-r*.62, c[1]-r*.86, c[0]+r*.42, c[1]-r*.3)], fill=120)
    ov.paste((255, 255, 255, 255), (0, 0), gl.filter(ImageFilter.GaussianBlur(.6*K)))
    for sx in (-1, 1):
        ex, ey = c[0]+sx*3.1+.5, c[1]+1.1
        if eyes == 'star':
            R = 2.5; q = []
            for i in range(8): a = i*math.pi/4-math.pi/2; rr = R if i % 2 == 0 else R*.36; q.append((ex+rr*math.cos(a), ey+rr*math.sin(a)*1.15))
            d.polygon(sc(q), fill=(255, 255, 255, 255))
        else:
            d.arc([v*K for v in (ex-2, ey-1.6, ex+2, ey+2.4)], 200, 340, fill=(255, 255, 255, 255), width=int(1.25*K))
    im.alpha_composite(ov)
    for z, s in ((1, 32), (2, 64)): im.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, f'{name}{z}.png'), optimize=True)
    return im
N = ((92, 120, 245), (38, 62, 190), (12, 20, 58)); B = ((150, 170, 255), (62, 94, 242), (30, 50, 160))
A = [draw('n', N, 'star'), draw('h', B, 'joy', r=9.6, c=(17.3, 17.3)), draw('d', B, 'joy', r=8, c=(15.2, 15.2))]
if os.environ.get('SHEET'):
    sh = Image.new('RGB', (1000, 300), '#F7FAFF'); ImageDraw.Draw(sh).rectangle((500, 0, 1000, 300), fill='#0A0D15')
    for i, n in enumerate('nhd'):
        im = Image.open(os.path.join(OUT, n+'2.png'))
        for ox in (0, 500): b = im.resize((128, 128), Image.LANCZOS); sh.paste(b, (ox+15+i*160, 30), b); s = Image.open(os.path.join(OUT, n+'1.png')); sh.paste(s, (ox+60+i*160, 210), s); sh.paste(im, (ox+100+i*160, 200), im)
    sh.save(os.environ['SHEET'])
