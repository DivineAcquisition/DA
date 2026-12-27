// node scripts/stills.mjs out/dir 1.5 3 4.2 ...   → PNG stills for review
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dir, ...ts] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const s = await serve(process.cwd()), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() !== 'log' && console.log(m.type(), m.text()));
await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction('window.ready', null, { timeout: 20000 });
for (const t of ts) { await p.evaluate(t => window.seek(t), +t); await p.screenshot({ path: `${dir}/${(+t).toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
await b.close(); s.close();
