"""EmuKil markası: ortak EMU harfleri + yay, kil ve altın renkleriyle yeniden kabartılır (EmuKent brand/logo.py düzeni).
Çıktı: img/emu.webp, img/arc.webp (açılış), img/icon.png, iOS ikonu.
Çalıştır: pip install opencv-python-headless pillow && python3 araclar/marka/marka.py"""
import cv2, numpy as np, os
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(B)); S = 2

def maske(p):
    a = np.array(Image.open(f'{B}/{p}').convert('RGBA'))[..., 3].astype(np.float32)
    a = cv2.GaussianBlur(cv2.resize(a, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC), (0, 0), 4)
    m = (a > 150).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        if st[i, 4] < 4000: m[l == i] = 0
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.1), m

def kabart(p, ust, alt, isik):
    a, m = maske(p); d = cv2.distanceTransform(m, cv2.DIST_L2, 5); r = np.percentile(d[m > 0], 98)
    h = cv2.GaussianBlur(np.sqrt(np.clip(1 - (1 - np.clip(d / r, 0, 1)) ** 2, 0, 1)) * r, (0, 0), 3.5)
    n = np.dstack([-cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, -cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.35, -.75, .62]); L /= np.linalg.norm(L); H = L + np.array([0, 0, 1]); H /= np.linalg.norm(H)
    dif = np.clip((n * L).sum(2), 0, 1); sp = np.clip((n * H).sum(2), 0, 1) ** 28
    ys = np.where(m.any(1))[0]; t = np.clip((np.arange(m.shape[0]) - ys[0]) / (ys[-1] - ys[0]), 0, 1)[:, None, None]
    c = (np.array(ust) * (1 - t) + np.array(alt) * t) * (.60 + .52 * dif)[..., None] + np.array(isik) * (sp * .42)[..., None]
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA')

emu = kabart('kaynak_emu.png', (255, 196, 160), (232, 142, 100), (255, 240, 226))
yay = kabart('kaynak_yay.png', (255, 205, 84), (236, 160, 44), (255, 250, 220))

def kilit(px):  # logo ve altında "— KİL —"
    L = Image.new('RGBA', (px, int(px * 1794 / 1800)))
    for im in (emu, yay):
        i = im.resize(L.size, Image.LANCZOS); a = cv2.GaussianBlur(np.array(i)[..., 3].astype(np.float32) * .55, (0, 0), px * .012)
        g = np.zeros((*a.shape, 4), np.uint8); g[..., :3] = (2, 22, 28); g[..., 3] = np.roll(a, int(px * .014), 0)
        L.alpha_composite(Image.fromarray(g, 'RGBA')); L.alpha_composite(i)
    d = ImageDraw.Draw(L); b, ara, cy = int(px * .125), px * .075, px * .935
    f = ImageFont.truetype(f'{B}/Figtree-800.ttf', b); W = [f.getlength(c) for c in 'KİL']; top = sum(W) + ara * 2; x = px / 2 - top / 2
    for c, w in zip('KİL', W): d.text((x, cy), c, font=f, fill=(255, 240, 212), anchor='ls'); x += w + ara
    y = cy - b * .35
    for s in (-1, 1):
        u, v = sorted([px / 2 + s * (top / 2 + b * .45), px / 2 + s * (top / 2 + b * .45 + px * .13)])
        d.rounded_rectangle((u, y - b * .05, v, y + b * .05), radius=4, fill=(240, 178, 60))
    return L

def egri(a, t):  # Catmull-Rom, js/game.js curve ile aynı
    p = t * (len(a) - 1); i = min(len(a) - 2, int(p)); f = p - i; g = lambda k: a[min(max(k, 0), len(a) - 1)]
    A, B_, C, D = g(i - 1), g(i), g(i + 1), g(i + 2)
    return .5 * (2 * B_ + (C - A) * f + (2 * A - 5 * B_ + 4 * C - D) * f * f + (3 * B_ - A - 3 * C + D) * f ** 3)

def vazo(d, x, zemin, k, h, r, renk, bant=None):
    n = 80; kenar = lambda s: [(x + s * egri(r, i / n) * k, zemin - i / n * h * k) for i in range(n + 1)]
    d.polygon(kenar(-1) + kenar(1)[::-1], fill=renk)
    for t, e in (bant or []):
        i = [t - e / 2 + e * j / 12 for j in range(13)]
        d.polygon([(x - egri(r, q) * k, zemin - q * h * k) for q in i] + [(x + egri(r, q) * k, zemin - q * h * k) for q in i[::-1]], fill=(222, 128, 82))

def ikon(px=2048):
    y, x = np.mgrid[0:px, 0:px].astype(np.float32) / px
    g = np.clip(np.hypot((x - .5) * 1.05, y - .40) / .78, 0, 1)[..., None]
    im = Image.fromarray((np.array([26, 112, 120]) * (1 - g) + np.array([8, 42, 51]) * g).astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(im)
    z, k = px * 1.02, px / 10
    ARKA, ON = (13, 72, 82), (6, 46, 56)
    for X, h, r in ((.20, 2.9, [.5, .78, .9, .7, .4, .34, .5]), (.80, 3.0, [.72, .66, .42, .3, .42, .66, .78]), (.50, 2.4, [.42, .78, 1.02, 1.05, .82, .5, .54])): vazo(d, px * X, z, k, h, r, ARKA)
    vazo(d, px * .06, z, k, 2.2, [.6, 1.0, 1.25, 1.1, .7, .55, .7], ON, [(.52, .05), (.62, .03)])
    vazo(d, px * .35, z, k, 1.45, [.55, .8, 1.05, 1.22, 1.3], ON, [(.66, .08)])
    vazo(d, px * .655, z, k, 1.75, [.45, .8, 1.0, .85, .5, .42, .6], ON, [(.40, .07), (.52, .04)])
    vazo(d, px * .95, z, k, 2.4, [.7, 1.0, 1.15, .95, .6, .5, .66], ON, [(.44, .05), (.54, .03)])
    L = kilit(int(px * .72)); im.alpha_composite(L, ((px - L.width) // 2, int(px * .075)))
    return im.convert('RGB').resize((1024, 1024), Image.LANCZOS)

if __name__ == '__main__':
    for im, ad in ((emu, 'emu'), (yay, 'arc')): im.resize((720, 718), Image.LANCZOS).save(f'{R}/img/{ad}.webp', quality=88, method=6)
    i = ikon(); i.save(f'{R}/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'); i.resize((192, 192), Image.LANCZOS).save(f'{R}/img/icon.png')
    kilit(1200).save(f'{B}/logo.png')
