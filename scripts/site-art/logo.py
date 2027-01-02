"""
The Divine Acquisition logo cut in the same engraving as the site's marbles.

The shapes come straight from the brand files: nothing is redrawn. The logo
is raised into a rounded relief, lit from the upper left, and the same
burin lines as engrave.py follow its edges. The inner star is the violet.

    python3 scripts/site-art/logo.py mark|inverse|star|wordmark|halo|stroke <out_dir>

Shapes live in scripts/site-art/brand (white on black). Always writes full-size PNGs,
for scripts/site-art/logo-layouts.mjs.
"""
import os, sys
import cv2
import numpy as np
from PIL import Image

os.environ["ART_NATIVE"] = "1"
import engrave as e

LIGHT = np.array([-0.55, -0.62, 0.56]) / np.linalg.norm([-0.55, -0.62, 0.56])


BRAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), "brand")


def shape(name, box=None, scale=1.0):
    im = Image.open(os.path.join(BRAND, name + ".png")).convert("L")
    a = np.asarray(im, np.float32) / 255
    if box:
        x0, y0, x1, y1 = box
        a = a[y0:y1, x0:x1]
    a = cv2.resize(a, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
    return np.clip((e.blur(a, 1.2) - 0.5) / 0.4 + 0.5, 0, 1)


def relief(mask, radius):
    """Rounded stone: height from the distance to the edge, then light on it."""
    d = cv2.distanceTransform((mask > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    k = np.clip(d / radius, 0, 1)
    h = e.blur(radius * np.sqrt(np.clip(1 - (1 - k) ** 2, 0, 1)), radius * 0.07)
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1) / 8
    n = np.dstack([-gx, -gy, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2)[..., None]
    return np.clip(n @ LIGHT, 0, 1).astype(np.float32), d


def direction(d, period, drift=0):
    """Along the form, as on the veil; where two edges meet the lines turn together."""
    s = e.blur(d, period * 0.7)
    gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(s, cv2.CV_32F, 0, 1, ksize=5)
    x, y = -(gx * gx - gy * gy), -2 * gx * gy
    th = 0.5 * np.arctan2(e.blur(y, period * 1.6), e.blur(x, period * 1.6)) + drift
    return np.cos(th).astype(np.float32), np.sin(th).astype(np.float32)


def stone(mask, radius, period, seed=5, wear=0.10, angle=None, base=0.16, rim=0.45):
    light, d = relief(mask, radius)
    rng = np.random.default_rng(seed)
    def noise(s):
        n = e.blur(rng.standard_normal(mask.shape), s)
        return n / n.std()
    t = np.clip(base + 0.80 * light + wear * (0.6 * noise(46) + 0.5 * noise(9)), 0.05, 1)
    ux, uy = direction(d, period, 0.04 * noise(60)) if angle is None else [np.full(mask.shape, f(angle), np.float32) for f in (np.cos, np.sin)]
    L = e.burin(ux, uy, period, seed)
    lines = np.clip((L - (1 - 0.80 * t)) / (1.3 / period) + 0.5, 0, 1)
    # A lit rim draws the silhouette exactly as the brand file has it.
    w = max(3, int(period * 0.45)) | 1
    edge = np.clip(mask - cv2.erode(mask, np.ones((w, w), np.uint8)), 0, 1)
    lines = np.maximum(lines, edge * np.clip(rim + 0.55 * np.clip(light * 1.5, 0, 1), 0, 1))
    return np.clip(lines, 0, 1) * mask, t


def cloth(mask, radius, seed=12, angle=None):
    """The violet, brushed along the form (or at one angle) and held exactly to the brand shape."""
    light, d = relief(mask, radius)
    ux, uy = direction(d, 10) if angle is None else [np.full(mask.shape, f(angle), np.float32) for f in (np.cos, np.sin)]
    rng = np.random.default_rng(seed)
    def bristle(s):
        n = e.blur(rng.standard_normal(mask.shape), s)
        for _ in range(3):
            n = e.along(n, ux, uy, 40, 1.5)
        return (n - n.mean()) / n[mask > 0.5].std()
    light = np.clip(0.14 + 0.72 * light + 0.11 * bristle(1.6) + 0.10 * bristle(7), 0, 1)
    stops = np.array([[0x1E, 0x08, 0x66], [0x4B, 0x16, 0xE3], [0x74, 0x46, 0xFF], [0xC3, 0xB6, 0xFE]], float) / 255
    return np.stack([np.interp(light, [0, 0.38, 0.68, 1], stops[:, k]) for k in range(3)], -1), mask


MARK = (380, 160, 1640, 1830)


def mark(out):
    f, s = shape("mark", MARK), shape("star", MARK)
    lines, t = stone(f, 46, 8.5, wear=0.06)
    rgb, a = e.compose(lines, t, f)
    band, ba = cloth(s, 120, angle=np.pi / 2)
    rgb, a = e.over(rgb, a, band, ba)
    e.save(rgb, a, os.path.join(out, "logo-mark.png"), 0)


def inverse(out):
    f, s = shape("mark", MARK), shape("star", MARK)
    lines, t = stone(s, 150, 9, seed=7, base=0.22)
    rgb, a = e.compose(lines, t, s)
    band, ba = cloth(f, 46, seed=4)
    rgb, a = e.over(rgb, a, band, ba)
    e.save(rgb, a, os.path.join(out, "logo-inverse.png"), 0)


def star(out):
    s = shape("star", (660, 420, 1350, 1370), 1.7)
    lines, t = stone(s, 250, 10, seed=7, base=0.22)
    rgb, a = e.compose(lines, t, s)
    e.save(rgb, a, os.path.join(out, "logo-star.png"), 0)


def wordmark(out):
    box = (120, 100, 1880, 390)
    w, s = shape("wordmark", box, 2), shape("wordmark-star", box, 2)
    lines, t = stone(w, 34, 10, seed=3, wear=0.03, base=0.62, angle=-0.32, rim=1)
    rgb, a = e.compose(lines, t, w)
    band, ba = cloth(s, 24, angle=np.pi / 2)
    rgb, a = e.over(rgb, a, band, ba)
    e.save(rgb, a, os.path.join(out, "logo-wordmark.png"), 0)


def halo(out):
    """One dry stroke, drawn round the mark."""
    points = [(1000 + 860 * np.cos(t), 1000 + 860 * np.sin(t)) for t in np.radians(np.linspace(-235, 62, 18))]
    rgb, a, _ = e.ribbon((2000, 2000), points, [4, 60, 96, 112, 118, 112, 100, 84, 62], rag=0.2, seed=12, fray=420)
    e.save(rgb, a, os.path.join(out, "halo.png"), 0)


def stroke(out):
    rgb, a, _ = e.ribbon((700, 2560), [(40, 420), (700, 330), (1400, 350), (2000, 300), (2520, 230)], [150, 300, 340, 300, 160], rag=0.2, seed=12, fray=500)
    e.save(rgb, a, os.path.join(out, "stroke.png"), 0)


if __name__ == "__main__":
    os.makedirs(sys.argv[2], exist_ok=True)
    {"mark": mark, "inverse": inverse, "star": star, "wordmark": wordmark, "halo": halo, "stroke": stroke}[sys.argv[1]](sys.argv[2])
