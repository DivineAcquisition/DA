// Renders poster.html, the landing page thumbnail: node scripts/poster.mjs out.png
import { chromium, start } from './cut.mjs';
const s = await start(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`http://localhost:${s.address().port}/poster.html`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2] }); await b.close(); s.close();
