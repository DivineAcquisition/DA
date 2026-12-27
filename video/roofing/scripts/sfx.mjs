// node scripts/sfx.mjs vsl reel    writes the effect cues each film declares
import fs from 'node:fs'; import { chromium, open, start, voice } from './cut.mjs';
const s = await start(), b = await chromium.launch();
for (const cut of process.argv.slice(2)) { const p = await open(s, cut, b), x = await p.evaluate(() => window.sfx); x.cues.sort((a, b) => a[1] - b[1]);
  fs.writeFileSync(`sfx-${voice(cut)}.json`, JSON.stringify(x).replaceAll('],[', '],\n[') + '\n'); console.log(cut, x.cues.length, 'cues', x.duration + 's', JSON.stringify(x.marks)); }
await b.close(); s.close();
