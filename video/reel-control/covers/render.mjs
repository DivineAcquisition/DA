// node covers/render.mjs -> out/covers/*.png (1080x1920) and a sheet showing the grid crops
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { serve } from '../scripts/serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); fs.mkdirSync('out/covers', { recursive: true });
const s = await serve(process.cwd()), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(`http://localhost:${s.address().port}/covers/index.html`); await p.evaluate(() => document.fonts.ready);
for (const [id, n] of [['a', '1-before-you-hit-cancel'], ['b', '2-the-real-cost'], ['d', '3-build-or-buy']]) await p.locator('#' + id).screenshot({ path: `out/covers/${n}.png` });
await b.close(); s.close();
