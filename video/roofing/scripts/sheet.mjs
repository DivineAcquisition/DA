// node scripts/sheet.mjs vsl 6 1.5 3 4.2 ...   contact sheet: cut, columns, seconds
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { chromium, open, start } from './cut.mjs';
const [cut, cols, ...ts] = process.argv.slice(2), d = `out/sheet-${cut}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const s = await start(), b = await chromium.launch(), p = await open(s, cut, b);
for (const [i, t] of ts.entries()) { await p.evaluate(t => window.seek(t), +t); await p.screenshot({ path: `${d}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
await b.close(); s.close();
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', `${d}/*.jpg`, '-vf', `scale=${2560 / cols | 0}:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6`, '-frames:v', '1', `${d}.png`]);
