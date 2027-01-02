"""
Renders the company site's own artwork: classical marbles redrawn as light
line engraving on a dark ground, each with one violet element.

Sources are CC0 photographs from The Met's Open Access bucket
(see docs/site-image-manifest.md). The renderer does not trace or filter the
photo into the page: it reads the marble's light and form, grows evenly spaced
lines that follow that form, and cuts each line wider where the stone is lit.

    pip install numpy opencv-python-headless pillow
    python3 scripts/site-art/engrave.py janus|veil|dialogue|measure|teacher [out_dir]
    python3 scripts/site-art/engrave.py devotion|innovation|value|exclusivity|philosopher|judgment|discipline <out_dir>

ART_NATIVE=1 writes full-size PNGs instead, for scripts/site-art/instagram.mjs.
"""
import os, sys, urllib.request
import cv2
import numpy as np
from PIL import Image

MET = "https://storage.googleapis.com/gcs-public-data--met/"
CACHE = os.environ.get("ART_CACHE", "/tmp/da-site-art")
INK = np.array([0xE9, 0xE4, 0xFF], float) / 255      # lit line
INK_LOW = np.array([0x8E, 0x80, 0xD8], float) / 255  # line in half shadow
NATIVE = os.environ.get("ART_NATIVE") == "1"
GROUND = np.array([0x0B, 0x0A, 0x11], float) / 255


def load(name, height, crop=None):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name.replace("/", "-"))
    if not os.path.exists(path):
        urllib.request.urlretrieve(MET + name, path)
    im = cv2.imread(path)
    if crop:
        h, w = im.shape[:2]
        x0, y0, x1, y1 = crop
        im = im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
    s = height / im.shape[0]
    return cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)


def cutout(im, rect, drop=None):
    """Subject mask by GrabCut from a loose box (fractions), softened."""
    s = 500 / im.shape[0]
    sm = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    h, w = sm.shape[:2]
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = [int(v) for v in (rect[0] * w, rect[1] * h, rect[2] * w, rect[3] * h)]
    m[y0:y1, x0:x1] = cv2.GC_PR_FGD
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(float)
    warm = lab[..., 2] - 128
    m[(m == cv2.GC_PR_FGD) & (warm < 0.5) & (lab[..., 0] < 110)] = cv2.GC_PR_BGD
    if drop is not None:
        m[int(drop * h):] = cv2.GC_BGD
    cv2.grabCut(sm, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    f = np.isin(m, (1, 3)).astype(np.uint8)
    n, lb, st, _ = cv2.connectedComponentsWithStats(f)
    f = (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cs, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    f = cv2.drawContours(np.zeros_like(f), cs, -1, 1, -1)
    f = cv2.resize(f.astype(np.float32), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC)
    f = cv2.GaussianBlur(f, (0, 0), 3)
    return np.clip((f - 0.55) / 0.2, 0, 1)


def blur(a, s):
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)


def flow(tone, mask, fallback, fine=4.0):
    """Line direction: along the locks of hair and folds, across the form where the stone is smooth."""
    gx = cv2.Sobel(blur(tone, fine * 0.6), cv2.CV_32F, 1, 0)
    gy = cv2.Sobel(blur(tone, fine * 0.6), cv2.CV_32F, 0, 1)
    a, b, c = blur(gx * gx, fine * 2), blur(gx * gy, fine * 2), blur(gy * gy, fine * 2)
    # doubled-angle representation of the edge tangent
    vx, vy = -(a - c), -2 * b
    mag = np.sqrt(vx * vx + vy * vy) + 1e-9
    ref = np.percentile(mag[mask > 0.5], 55)
    k = np.clip(mag / ref, 0, 1) ** 0.8
    t2 = 2 * fallback
    x = k * vx / mag + (1 - k) * 0.75 * np.cos(t2)
    y = k * vy / mag + (1 - k) * 0.75 * np.sin(t2)
    x, y = blur(x, fine * 1.6), blur(y, fine * 1.6)
    th = 0.5 * np.arctan2(y, x)
    return np.cos(th).astype(np.float32), np.sin(th).astype(np.float32)


def along(a, ux, uy, n, step=1.0):
    """Average along the flow (both ways), following curves; the sign of the axis is kept consistent."""
    h, w = a.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    total, weight = a.copy(), 1.0
    for sgn in (1, -1):
        x, y = gx.copy(), gy.copy()
        px, py = ux * sgn, uy * sgn
        for i in range(n):
            x, y = x + px * step, y + py * step
            nx = cv2.remap(ux, x, y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
            ny = cv2.remap(uy, x, y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
            s = np.where(nx * px + ny * py < 0, -1.0, 1.0).astype(np.float32)
            px, py = nx * s, ny * s
            total += cv2.remap(a, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            weight += 1
    return total / weight


def burin(ux, uy, period, seed=1, rounds=9, n=9):
    """Evenly spaced lines that follow the flow, grown from noise. Returns 0..1, uniform in distribution."""
    rng = np.random.default_rng(seed)
    a = rng.standard_normal(ux.shape).astype(np.float32)
    s = period / 4.2
    for _ in range(rounds):
        a = along(a, ux, uy, n)
        a = blur(a, s * 0.75) - blur(a, s * 1.9)
        a = a / (np.sqrt(blur(a * a, period * 2)) + 1e-6)
        a = np.tanh(a * 1.4)
    a = along(a, ux, uy, n)
    a = a / (np.sqrt(blur(a * a, period * 2)) + 1e-6)
    return np.clip(np.arcsin(np.clip(a / 1.5, -1, 1)) / np.pi + 0.5, 0, 1)


def tone_of(im, mask, gamma=1.0):
    """The marble's light, evened out so that no area burns to solid white."""
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    body = mask > 0.9
    lo, hi = np.percentile(g[body], (2, 99.5))
    g = np.clip((g - lo) / (hi - lo), 0, 1)
    # Pull each broad area part of the way to a middle grey, keeping local form.
    w = blur(mask, 60) + 1e-4
    base = blur(g * mask, 60) / w
    g = np.clip(g - 0.45 * (base - 0.5), 0, 1)
    d = g - blur(g, 9)
    e = blur(g, 9) - blur(g, 30)
    return np.clip(g + 1.1 * d + 0.7 * e, 0, 1) ** gamma


def engrave(im, mask, period=7.0, gamma=1.5, seed=1, top=0.74):
    """Coverage (0..1) of light line on dark, plus the tone it was cut from."""
    h, w = mask.shape
    t = tone_of(im, mask, gamma)
    # Across smooth stone the lines wrap the volume: they bow with the light.
    b = blur(t, 26)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx = (xx * mask).sum() / mask.sum()
    fb = 0.42 + 1.0 * (xx - cx) / w + 1.2 * cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=5) / 16
    ux, uy = flow(t, mask, fb, fine=3.4)
    L = burin(ux, uy, period, seed)
    soft = 1.3 / period
    lines = np.clip((L - (1 - top * t)) / soft + 0.5, 0, 1)
    lines *= np.clip((t - 0.05) / 0.1, 0, 1)
    # Dark contour cuts keep eyes, lips and locks legible.
    dog = blur(t, 1.5) - blur(t, 4.5)
    lines *= np.clip(1 + (dog + 0.035) * 14, 0.0, 1)
    # Small catches of light: lids, lips, the crest of a lock.
    lines = np.maximum(lines, np.clip((dog - 0.05) * 14, 0, 1) * np.clip(t * 1.6, 0, 1) * 0.9)
    # A thin rim of light draws the silhouette where the stone falls into shadow.
    edge = np.clip(mask - cv2.erode(mask, np.ones((5, 5), np.uint8)), 0, 1)
    lines = np.maximum(lines, edge * 0.45)
    return np.clip(lines, 0, 1) * mask, t


def compose(lines, tone, mask, fill=0.97):
    c = INK_LOW + (INK - INK_LOW) * np.clip(tone * 1.5, 0, 1)[..., None]
    rgb = GROUND + (c - GROUND) * lines[..., None]
    return rgb, mask * fill


def over(top_rgb, top_a, rgb, a):
    out = top_a + a * (1 - top_a)
    c = (top_rgb * top_a[..., None] + rgb * (a * (1 - top_a))[..., None]) / np.maximum(out, 1e-6)[..., None]
    return c, out


def spline(points, n=1200):
    """Catmull-Rom through the points."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n // (len(p) - 3), endpoint=False)[:, None]
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-2][None]])


def ribbon(shape, points, widths, seed=3, relief=None, rag=0.16, fray=0):
    """A band of violet cloth, brushed along its length. Coordinates and widths in pixels."""
    h, w = shape
    c = spline(points)
    wd = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(widths)), widths)
    d = np.gradient(c, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
    nrm = np.stack([-d[:, 1], d[:, 0]], 1)
    u = np.full((h, w), np.nan, np.float32)
    v = np.full((h, w), np.nan, np.float32)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    K = int(max(widths)) * 3
    q = np.linspace(-0.62, 0.62, K)
    fine = np.linspace(0, len(c) - 1, int(s[-1] * 2.2))
    ci = np.stack([np.interp(fine, np.arange(len(c)), c[:, k]) for k in (0, 1)], 1)
    ni = np.stack([np.interp(fine, np.arange(len(c)), nrm[:, k]) for k in (0, 1)], 1)
    wi, si = np.interp(fine, np.arange(len(c)), wd), np.interp(fine, np.arange(len(c)), s)
    for j in q:
        x = np.round(ci[:, 0] + ni[:, 0] * wi * j).astype(int)
        y = np.round(ci[:, 1] + ni[:, 1] * wi * j).astype(int)
        ok = (x >= 0) & (x < w) & (y >= 0) & (y < h)
        u[y[ok], x[ok]] = si[ok]
        v[y[ok], x[ok]] = j
    hole = np.isnan(u)
    has = (~hole).astype(np.uint8)
    near = blur(has, 1.3) + 1e-6
    u, v = blur(np.nan_to_num(u), 1.3) / near, blur(np.nan_to_num(v), 1.3) / near
    has = blur(has, 1.0)
    rng = np.random.default_rng(seed)
    U, V = int(s[-1]) + 8, 512
    def bristle(su, sv):
        n = cv2.GaussianBlur(rng.standard_normal((V, U)).astype(np.float32), (0, 0), sigmaX=su, sigmaY=sv)
        return n / n.std()
    def sample(t):
        return cv2.remap(t, u.astype(np.float32), ((v + 0.62) / 1.24 * (V - 1)).astype(np.float32), cv2.INTER_LINEAR)
    folds, hairs, ragg = sample(bristle(110, 26)), sample(bristle(60, 2.6)), sample(bristle(26, 60))
    edge = 0.5 + rag * 0.32 * ragg + 0.05 * hairs
    a = np.clip((edge - np.abs(v)) / 0.035, 0, 1) * has
    a = blur(a, 0.8)
    if fray:
        # The loose end runs dry, bristle by bristle.
        left = (s[-1] - u) / fray
        a = a * np.clip((left - 0.42 - 0.30 * hairs) / 0.22, 0, 1)
    light = 0.5 + 0.2 * folds + 0.17 * hairs + 0.28 * (0.25 - v)
    if relief is not None:
        light = 0.62 * light + 0.5 * (relief - 0.25)
    light = np.clip(light, 0, 1)
    stops = np.array([[0x1E, 0x08, 0x66], [0x4B, 0x16, 0xE3], [0x74, 0x46, 0xFF], [0xC3, 0xB6, 0xFE]], float) / 255
    rgb = np.stack([np.interp(light, [0, 0.38, 0.68, 1], stops[:, k]) for k in range(3)], -1)
    dry = np.clip(1.08 - 0.34 * np.clip(hairs - 0.9, 0, 2), 0.35, 1)
    return rgb, a * dry, u


def save(rgb, a, path, width, quality=62):
    im = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
    im = Image.fromarray((im * 255 + 0.5).astype(np.uint8), "RGBA")
    if NATIVE:
        path = path.replace(".webp", ".png")
        im.save(path)
        print(path, im.size)
        return
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, quality=quality, method=6, alpha_quality=80)
    print(path, im.size, os.path.getsize(path) // 1024, "KB")


def plate(name, height, crop, rect, drop=None, **kw):
    im = load(name, height, crop)
    m = cutout(im, rect, drop)
    lines, t = engrave(im, m, **kw)
    return lines, t, m


def smooth(a, lo, hi):
    x = np.clip((a - lo) / (hi - lo), 0, 1)
    return x * x * (3 - 2 * x)


def paste(a, w, h, x, y):
    out = np.zeros((h, w), np.float32)
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + a.shape[1], w), min(y + a.shape[0], h)
    out[y0:y1, x0:x1] = a[y0 - y:y1 - y, x0 - x:x1 - x]
    return out


def janus(out):
    """Two Faces: a youth and the philosopher Epikouros joined as Janus by one violet band."""
    W, H, pad = 2180, 1760, 100
    seam = 1020 + pad
    young = [paste(a, W, H, pad, 60) for a in plate("250675/2.jpg", 1700, (.12, .13, 1, .95), (.03, .02, 1, 1))]
    old = [paste(a, W, H, seam - 420, 60) for a in plate("248475/2.jpg", 1700, (.12, .13, .88, .84), (.03, .03, .99, .985), .985, seed=4)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    line = seam + 16 * np.sin(yy / 95) + 9 * np.sin(yy / 31 + 1)
    k = smooth(xx, line - 7, line + 7)
    lines, tone, mask = [a * (1 - k) + b * k for a, b in zip(young, old)]
    # One soft shadow where the two stones meet.
    lines = lines * (1 - 0.55 * np.exp(-((xx - line) / 26) ** 2))
    fade = 1 - smooth(yy + 0.10 * np.abs(xx - seam), 1230, 1640)
    rgb, a = compose(lines * fade, tone, mask)
    a = a * fade
    pts = [(pad + 40, 462), (pad + 210, 486), (pad + 640, 560), (seam, 592), (seam + 300, 560), (seam + 600, 480), (seam + 800, 405)]
    band, ba, _ = ribbon((H, W), pts, [92, 112, 122, 124, 120, 110, 90], relief=blur(tone, 2), rag=0.10)
    ba = ba * np.clip(blur(mask, 2) * 1.6 - 0.3, 0, 1)
    shade = 1 - 0.7 * np.clip(blur(np.roll(ba, 20, 0), 12) - ba, 0, 1)
    rgb = GROUND + (rgb - GROUND) * shade[..., None]
    rgb, a = over(band, ba, rgb, a)
    save(rgb[90:1560, 120:-110], a[90:1560, 120:-110], os.path.join(out, "two-faces.webp"), 1360)


def veil(out):
    """The Veil: Epikouros with a violet band slipping from his eyes."""
    W, H = 1900, 1760
    lines, tone, mask = [paste(a, W, H, 60, 40) for a in plate("248475/1.jpg", 1700, (.1, .1, .9, .88), (.03, .02, .97, .985), .985)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fade = 1 - smooth(yy + 0.18 * np.abs(xx - 620), 1340, 1700)
    rgb, a = compose(lines * fade, tone, mask)
    a = a * fade
    pts = [(150, 640), (330, 664), (560, 625), (790, 520), (960, 428), (1090, 372), (1250, 372), (1420, 440), (1590, 430), (1800, 318)]
    band, ba, _ = ribbon((H, W), pts, [170, 205, 215, 208, 176, 130, 150, 158, 140, 110], relief=None, rag=0.2, seed=5, fray=230)
    on = np.clip(blur(mask, 2) * 1.6 - 0.3, 0, 1)
    ba = ba * np.where(xx < 700, on, 1)
    # On the face the cloth takes the relief of the brow and the closed eye beneath it.
    r = blur(tone, 5)[..., None] * (mask * (1 - smooth(xx, 820, 1000)))[..., None]
    band = np.clip(band * (0.80 + 0.55 * r), 0, 1)
    shade = 1 - 0.75 * np.clip(blur(np.roll(ba, 26, 0), 16) - ba, 0, 1)
    rgb = GROUND + (rgb - GROUND) * shade[..., None]
    rgb, a = over(band, ba, rgb, a)
    save(rgb[60:1640, 130:], a[60:1640, 130:], os.path.join(out, "the-veil.webp"), 1120)


def on_ground(lines, tone, mask, fade):
    rgb, a = compose(lines * fade, tone, mask)
    return rgb, a * fade


def lay(band, ba, rgb, a, drop=22, soft=14, depth=0.7):
    """Lay a band over the plate with the shadow it throws."""
    shade = 1 - depth * np.clip(blur(np.roll(ba, drop, 0), soft) - ba, 0, 1)
    return over(band, ba, GROUND + (rgb - GROUND) * shade[..., None], a)


def dialogue(out):
    """The Dialogue: the philosopher and the youth face to face, joined at the brow by one violet band."""
    W, H = 2760, 1760
    old = [paste(a, W, H, 20, 60) for a in plate("248475/2.jpg", 1700, (.12, .13, .88, .84), (.03, .03, .99, .985), .985, seed=4)]
    young = [paste(a, W, H, 1400, 60) for a in plate("250675/2.jpg", 1700, (.12, .13, 1, .95), (.03, .02, 1, 1))]
    lines, tone, mask = [np.maximum(a, b) for a, b in zip(young, old)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fade = 1 - smooth(yy + 0.08 * np.abs(xx - W / 2), 1230, 1640)
    rgb, a = on_ground(lines, tone, mask, fade)
    k = 2760 / 1400
    pts = [(x * k, y * k) for x, y in [(96, 352), (210, 340), (400, 298), (600, 262), (690, 296), (764, 282), (900, 266), (1040, 280), (1180, 296), (1350, 278)]]
    band, ba, _ = ribbon((H, W), pts, [92, 104, 112, 112, 92, 110, 114, 112, 104, 92], relief=blur(tone, 2), rag=0.10, seed=11)
    # Bound around each head, loose in the air between them.
    bound = np.clip(blur(mask, 9) * 2 - 1, 0, 1)
    ba = ba * np.where((xx > 1200) & (xx < 1530), 1, bound)
    rgb, a = lay(band, ba, rgb, a)
    save(rgb[100:1560, 90:2680], a[100:1560, 90:2680], os.path.join(out, "the-dialogue.webp"), 1400)


def measure(out):
    """The Measure: a profile with the arc that sets its proportion drawn first."""
    up = 70 if NATIVE else 0  # room for the whole arc at full size
    W, H = 2000, 1800 + up
    lines, tone, mask = [paste(a, W, H, 150, 110 + up) for a in plate("250675/3.jpg", 1660, (0, .13, .9, .95), (0, .02, .98, 1), seed=7)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fade = 1 - smooth(yy + 0.10 * np.abs(xx - 900), 1240 + up, 1660 + up)
    rgb, a = on_ground(lines, tone, mask, fade)
    cx, cy, r = 830, 770 + up, 760
    t = np.radians(np.linspace(-172, 78, 15))
    arc = np.stack([cx + r * np.cos(t), cy + r * np.sin(t)], 1)
    band, ba, _ = ribbon((H, W), arc, [4, 40, 62, 78, 84, 84, 78, 70, 56], rag=0.2, seed=11, fray=300)
    # The arc passes behind the head, so the face stays whole.
    ba = ba * (1 - np.clip(blur(mask * fade, 2) * 1.5 - 0.25, 0, 1))
    rgb, a = over(rgb, a, band, ba)
    save(rgb[:1690 + up, 30:1660], a[:1690 + up, 30:1660], os.path.join(out, "the-measure.webp"), 1120)


def teacher(out):
    """The Teacher: Antoninus Pius, from whom Marcus Aurelius learned, wearing a violet fillet."""
    W, H = 1700, 1900
    lines, tone, mask = [paste(a, W, H, 60, 40) for a in plate("253386/4.jpg", 1900, (.1, .07, .96, .875), (.03, .02, .98, .99), .985, seed=8)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fade = 1 - smooth(yy + 0.16 * np.abs(xx - 700), 1400, 1780)
    rgb, a = on_ground(lines, tone, mask, fade)
    pts = [(60, 690), (180, 520), (400, 412), (700, 385), (960, 430), (1160, 525), (1330, 680), (1440, 850)]
    band, ba, _ = ribbon((H, W), pts, [90, 100, 108, 110, 108, 98, 88], relief=blur(tone, 2), rag=0.10, seed=12)
    ba = ba * np.clip(blur(mask, 9) * 2 - 1, 0, 1)
    rgb, a = lay(band, ba, rgb, a, 18, 11)
    save(rgb[20:1760, 30:], a[20:1760, 30:], os.path.join(out, "the-teacher.webp"), 1040)


# Single marbles for social posts. Each: photo, crop, cut-out box, bottom drop, then the violet band
# (its points and widths in plate pixels), and where the plate fades out at the foot.
SINGLES = {
    "devotion": dict(  # Faustina the Younger, wife of Marcus Aurelius; the veil
        photo="255868/0.jpg", crop=(.06, .14, .90, .87), rect=(.03, .03, .98, .98), drop=.97, fade=(1330, 1620),
        band=[(100, 1690), (190, 1130), (300, 790), (420, 440), (590, 220), (830, 135), (1060, 200), (1230, 400), (1300, 720), (1300, 1120), (1310, 1690)],
        widths=[120, 125, 120, 110, 105, 100, 105, 110, 110, 105, 100]),
    "innovation": dict(  # Athena, goddess of craft and wisdom; the crown
        photo="248642/4.jpg", crop=(.1, .05, .9, .89), rect=(.05, .05, .96, .97), drop=.965, fade=(1330, 1620),
        band=[(90, 660), (230, 505), (420, 395), (640, 335), (860, 325), (1110, 420)], widths=[110, 125, 130, 130, 125, 110]),
    "value": dict(  # Hermes, god of commerce and exchange; the headband
        photo="254925/4.jpg", crop=(0, .05, 1, 1), rect=(.01, .04, .995, 1), drop=None, fade=(1250, 1640),
        band=[(240, 520), (420, 455), (680, 400), (920, 400), (1150, 470)], widths=[100, 108, 110, 106, 96]),
    "exclusivity": dict(  # Zeus Ammon; the horn that belongs to no other god
        photo="257864/1.jpg", crop=(.2, .04, .86, .82), rect=(.05, .02, .97, .99), drop=.985, fade=(1320, 1620),
        band=[(800, 165), (600, 170), (420, 215), (290, 340), (225, 510), (245, 670), (340, 745)], widths=[8, 90, 140, 150, 140, 110, 12]),
    "philosopher": dict(  # An unnamed philosopher inside a halo of one stroke
        photo="252887/0.jpg", crop=(.1, .12, .92, .90), rect=(.05, .05, .95, .98), drop=.98, fade=(1420, 1680), pad=300, top=160, behind=True,
        band=[(970 + 760 * np.cos(t), 890 + 760 * np.sin(t)) for t in np.radians(np.linspace(-215, 50, 15))], widths=[4, 50, 78, 92, 96, 92, 84, 74, 56]),
    "judgment": dict(  # Demosthenes, blindfolded
        photo="257882/0.jpg", crop=(.1, .14, .9, .85), rect=(.04, .05, .97, .97), drop=.97, fade=(1420, 1680),
        band=[(120, 900), (400, 925), (720, 915), (1020, 925), (1310, 880)], widths=[150, 185, 195, 185, 150]),
    "discipline": dict(  # Hercules; the knot that holds the lion skin
        photo="247001/0.jpg", crop=(.34, .03, .82, .44), rect=(.1, .02, .9, 1), drop=.99, fade=(1240, 1620),
        band=[(240, 800), (400, 880), (560, 935), (660, 955), (790, 925), (960, 850), (1190, 740)], widths=[120, 115, 100, 120, 100, 115, 125]),
}


def single(name):
    def draw(out):
        o = SINGLES[name]
        lines, tone, mask = plate(o["photo"], 1700, o["crop"], o["rect"], o["drop"], seed=8)
        pad, top = o.get("pad", 0), o.get("top", 0)
        H, W = lines.shape[0] + top, lines.shape[1] + 2 * pad
        lines, tone, mask = [paste(a, W, H, pad, top) for a in (lines, tone, mask)]
        yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
        fade = 1 - smooth(yy - top, *o["fade"])
        rgb, a = on_ground(lines, tone, mask, fade)
        behind = o.get("behind")
        band, ba, _ = ribbon((H, W), o["band"], o["widths"], relief=None if behind else blur(tone, 2), rag=0.2 if behind else 0.10, seed=12, fray=300 if behind else 0)
        if behind:
            rgb, a = over(rgb, a, band, ba * (1 - np.clip(mask * fade * 1.5 - 0.25, 0, 1)))
        else:
            rgb, a = lay(band, ba * fade * np.clip(blur(mask, 3) * 2 - 1, 0, 1), rgb, a, 16, 11)
        save(rgb, a, os.path.join(out, name + ".webp"), 1100)
    return draw


PLATES = {"dialogue": dialogue, "janus": janus, "veil": veil, "measure": measure, "teacher": teacher, **{name: single(name) for name in SINGLES}}

if __name__ == "__main__":
    which = sys.argv[1]
    target = sys.argv[2] if len(sys.argv) > 2 else "public/site/art"
    os.makedirs(target, exist_ok=True)
    PLATES[which](target)
