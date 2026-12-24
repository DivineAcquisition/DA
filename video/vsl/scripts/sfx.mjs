// Writes the sound-effect cue list the composition declares.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await serve(process.cwd()), b = await chromium.launch(), p = await b.newPage();
await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction('window.ready');
const x = await p.evaluate(() => window.sfx); fs.writeFileSync('sfx.json', JSON.stringify(x.sort((a, b) => a[1] - b[1]), null, 0).replaceAll('],[', '],\n[') + '\n');
console.log(x.length, 'cues', JSON.stringify(x.filter(q => ['impact', 'riser', 'dim'].includes(q[0])))); await b.close(); s.close();
