// Writes the sound-effect cue list the composition declares.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await serve(process.cwd()), b = await chromium.launch(), p = await b.newPage();
p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction('window.ready');
const x = await p.evaluate(() => window.sfx); x.cues.sort((a, b) => a[1] - b[1]);
fs.writeFileSync('sfx.json', JSON.stringify(x).replaceAll('],[', '],\n[') + '\n'); console.log(x.cues.length, 'cues', x.duration + 's', JSON.stringify(x.marks)); await b.close(); s.close();
