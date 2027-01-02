/*
 * Logo art for Instagram and the YouTube channel, from the plates of logo.py.
 *
 *   for p in mark inverse star wordmark halo stroke; do python3 scripts/site-art/logo.py $p <plates dir>; done
 *   for p in value innovation; do ART_NATIVE=1 python3 scripts/site-art/engrave.py $p <plates dir>; done
 *   node scripts/site-art/logo-layouts.mjs <plates dir> <out dir>
 *
 * YouTube shows a 2560x1440 banner whole on televisions, the middle 2560x423 on
 * computers and only the middle 1546x423 on phones, so the logo and words stay
 * in that last box. Its limit is 6 MB, hence JPEG.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(import.meta.dirname, '../..');
const [plates, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const uri = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
const font = (name) => uri(path.join(root, 'app/fonts', name), 'font/woff2');
// Plate, width, left, top (px), then any extra style.
const art = (name, width, left, top, style = '') => `<img src="${uri(path.join(plates, `${name}.png`), 'image/png')}" style="width:${width}px;left:${left}px;top:${top}px;${style}">`;
const glow = (x, y, r, a = 0.5) => `<i style="background:radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(90,35,252,${a}),rgba(90,35,252,${a * 0.28}) 52%,transparent 80%)"></i>`;
const GRID = '<i class=grid></i>';

const banner = (sides) => glow(1280, 720, 1150, 0.48) + GRID + art('halo', 1600, 480, -52) + sides
  + art('logo-wordmark', 1180, 690, 572) + '<p style="top:812px;font-size:46px">The pursuit of value <em>through intelligence.</em></p>';

const PIECES = {
  'logo-1-the-mark': [1080, 1350, glow(540, 640, 760) + GRID + art('logo-mark', 860, 115, 105)],
  'logo-2-the-halo': [1080, 1350, glow(540, 660, 720) + GRID + art('halo', 1010, 35, 170) + art('logo-mark', 560, 262, 304)],
  'logo-3-the-star': [1080, 1350, glow(540, 675, 720) + GRID + art('stroke', 1180, -50, 400) + art('logo-star', 800, 140, 124)],
  'logo-4-the-inverse': [1080, 1350, glow(540, 640, 700, 0.34) + GRID + art('logo-inverse', 860, 115, 105)],
  'logo-5-the-detail': [1080, 1350, glow(540, 640, 900) + GRID + art('logo-mark', 1900, -400, -330)],
  'logo-6-the-name': [1080, 1350, glow(540, 675, 760) + GRID + art('halo', 1120, -20, 115) + art('logo-wordmark', 800, 140, 609)],
  'logo-story': [1080, 1920, glow(540, 900, 860) + GRID + art('halo', 1060, 10, 400) + art('logo-mark', 590, 247, 540)],
  'logo-profile-picture': [1080, 1080, glow(540, 540, 640) + GRID + art('logo-mark', 690, 195, 83, 'filter:brightness(1.35);')],
  'youtube-banner': [2560, 1440, banner(art('value', 500, 0, 490) + art('innovation', 385, 2130, 478, 'transform:scaleX(-1);'))],
  'youtube-banner-logo-only': [2560, 1440, banner(art('logo-star', 282, 160, 526) + art('logo-star', 282, 2118, 526))],
};

const html = ([width, height, body]) => `<!doctype html><style>
@font-face{font-family:D;src:url(${font('InterVariable.woff2')});font-weight:100 900;font-variation-settings:'opsz' 32}
@font-face{font-family:D;src:url(${font('InterVariable-Italic.woff2')});font-weight:100 900;font-style:italic;font-variation-settings:'opsz' 32}
*{margin:0}body{width:${width}px;height:${height}px;position:relative;overflow:hidden;background:#0b0a11;color:#fff;font-family:D}
i,img,p{position:absolute}i{inset:0}
.grid{background-image:linear-gradient(rgba(154,136,252,.085) 1px,transparent 1px),linear-gradient(90deg,rgba(154,136,252,.085) 1px,transparent 1px);background-size:90px 90px;mask-image:radial-gradient(ellipse 75% 65% at 50% 47%,#000 20%,transparent 85%)}
p{left:0;right:0;text-align:center;font-weight:500;letter-spacing:-.025em}em{color:#b7a8ff}
</style>${body}`;

const browser = await chromium.launch();
await Promise.all(Object.entries(PIECES).map(async ([id, piece]) => {
  const page = await browser.newPage({ viewport: { width: piece[0], height: piece[1] } });
  await page.setContent(html(piece));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot(id.startsWith('youtube') ? { path: path.join(out, `${id}.jpg`), type: 'jpeg', quality: 94 } : { path: path.join(out, `${id}.png`) });
  await page.close();
}));
await browser.close();
