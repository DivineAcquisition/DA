/*
 * Instagram posts and stories from the company site's plates.
 *
 *   for p in janus veil dialogue measure teacher; do ART_NATIVE=1 python3 scripts/site-art/engrave.py $p <plates dir>; done
 *   node scripts/site-art/instagram.mjs <plates dir> <out dir>
 *
 * The plates dir holds the engravings from engrave.py (PNG at native size, or
 * the WebP files in public/site/art). Posts are 1080x1350 and keep their text
 * inside the 3:4 crop of the profile grid; stories are 1080x1920 and keep it
 * clear of Instagram's own bars. Words come from the site's copy.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

// createRequire also finds a globally installed Playwright.
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(import.meta.dirname, '../..');
const [plates, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const uri = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
const font = (name) => uri(path.join(root, 'app/fonts', name), 'font/woff2');
const plate = (name) => (fs.existsSync(path.join(plates, `${name}.png`)) ? uri(path.join(plates, `${name}.png`), 'image/png') : uri(path.join(plates, `${name}.webp`), 'image/webp'));
const mark = uri(path.join(root, 'public/site/brand/da-wordmark.png'), 'image/png');

// On stories with the text at the top, the logo sits above it.
// art: plate, width, left, top (px). glow: centre x, y and size of the violet light.
const POSTS = [
  { id: '01-two-faces', art: ['two-faces', 1000, 40, 150], glow: [540, 480, 620], text: 'One face toward who is arriving. One toward <em>the work inside.</em>', top: 950, size: 62, align: 'center' },
  { id: '02-the-veil', art: ['the-veil', 1150, -70, 400], glow: [460, 860, 640], text: 'Understanding <em>precedes</em> implementation.', top: 100, size: 88, align: 'left', mark: 'right' },
  { id: '03-the-dialogue', art: ['the-dialogue', 1060, 10, 190], glow: [540, 480, 640], text: 'Intelligence without application is <em>unrealized potential.</em>', top: 880, size: 78, align: 'center' },
  { id: '04-the-measure', art: ['the-measure', 1000, 50, 340], glow: [540, 860, 620], text: 'The measure is drawn <em>before the stone is cut.</em>', top: 130, size: 80, align: 'left' },
  { id: '05-the-teacher', art: ['the-teacher', 1000, 90, 60], glow: [520, 480, 640], text: 'We believe the greatest creations are <em>built to endure.</em>', top: 1010, size: 66, align: 'left' },
  { id: '06-the-gaze', art: ['the-teacher', 1900, -230, -330], glow: [540, 420, 800], bleed: true },
];
const STORIES = [
  { id: 'story-the-veil', art: ['the-veil', 1260, -90, 720], glow: [460, 1260, 760], text: 'Understanding <em>precedes</em> implementation.', top: 370, size: 100, align: 'left' },
  { id: 'story-the-measure', art: ['the-measure', 1040, 20, 650], glow: [540, 1200, 720], text: 'The measure is drawn <em>before the stone is cut.</em>', top: 370, size: 88, align: 'left' },
  { id: 'story-two-faces', art: ['two-faces', 1060, 10, 330], glow: [540, 700, 760], text: 'One face toward<br>who is arriving.<br>One toward <em>the work inside.</em>', top: 1180, size: 74, align: 'center' },
];

function html({ art, glow, text, top, size, align, bleed, mark: side = align }, height) {
  const [name, width, left, y] = art;
  const story = height > 1400;
  return `<!doctype html><style>
@font-face{font-family:D;src:url(${font('InterVariable.woff2')});font-weight:100 900;font-variation-settings:'opsz' 32}
@font-face{font-family:D;src:url(${font('InterVariable-Italic.woff2')});font-weight:100 900;font-style:italic;font-variation-settings:'opsz' 32}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:${height}px;position:relative;overflow:hidden;background:#0b0a11;color:#fff;font-family:D}
.glow{position:absolute;inset:0;background:radial-gradient(circle ${glow[2]}px at ${glow[0]}px ${glow[1]}px,rgba(90,35,252,.5),rgba(90,35,252,.14) 52%,transparent 80%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(154,136,252,.085) 1px,transparent 1px),linear-gradient(90deg,rgba(154,136,252,.085) 1px,transparent 1px);background-size:90px 90px;mask-image:radial-gradient(ellipse 75% 65% at 50% 45%,#000 20%,transparent 85%)}
.art{position:absolute;width:${width}px;left:${left}px;top:${y}px}
.shade{position:absolute;inset:0;background:linear-gradient(transparent 66%,rgba(11,10,17,.97) 97%)}
p{position:absolute;left:90px;right:90px;top:${top}px;font-size:${size}px;line-height:1.06;font-weight:500;letter-spacing:-.034em;text-align:${align};text-wrap:balance}
em{color:#b7a8ff}
.mark{position:absolute;height:34px;${story && side === 'left' ? 'top:280px' : `bottom:${story ? 360 : 78}px`};${{ left: 'left:90px', right: 'right:90px' }[side] ?? 'left:50%;transform:translateX(-50%)'}}
</style><div class=glow></div><div class=grid></div><img class=art src="${plate(name)}">${bleed ? '<div class=shade></div>' : ''}${text ? `<p>${text}</p>` : ''}<img class=mark src="${mark}">`;
}

(async () => {
  const browser = await chromium.launch();
  const jobs = [
    ...POSTS.map((post) => [post, 1350, post.id]),
    ...STORIES.map((story) => [story, 1920, story.id]),
  ];
  await Promise.all(jobs.map(async ([post, height, id]) => {
    const page = await browser.newPage({ viewport: { width: 1080, height } });
    await page.setContent(html(post, height));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `${id}.png`) });
    await page.close();
  }));
  await browser.close();
})();
