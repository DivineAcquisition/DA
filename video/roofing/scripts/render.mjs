// node scripts/render.mjs vsl|reel|feed [workers=4] [fps=60]   renders every frame, then adds the mix. Resumable.
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import { chromium, open, start, voice } from './cut.mjs';
const [cut, W = 4, fps = 60] = process.argv.slice(2).map((x, i) => (i ? Number(x) : x)), D = `out/${cut}`, N = JSON.parse(fs.readFileSync(`sfx-${voice(cut)}.json`)).duration * fps, CH = fps * 5;
fs.mkdirSync(D, { recursive: true }); const jobs = []; for (let a = 0; a < N; a += CH) jobs.push([a, Math.min(a + CH, N)]);
const parts = jobs.map(([a]) => `${D}/${String(a).padStart(6, '0')}.mp4`), s = await start(); let done = 0; const T = Date.now();
await Promise.all(Array.from({ length: W }, async (_, w) => { for (let k = w; k < jobs.length; k += W) { if (fs.existsSync(parts[k])) continue;
  const b = await chromium.launch(), p = await open(s, cut, b), c = await p.context().newCDPSession(p);
  const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', parts[k] + '.tmp.mp4'].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = jobs[k][0]; f < jobs[k][1]; f++) { await p.evaluate(t => window.seek(t), f / fps); const { data } = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 97, optimizeForSpeed: true });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r, j) => ff.on('close', c => (c ? j(new Error('ffmpeg ' + c)) : r()))); fs.renameSync(parts[k] + '.tmp.mp4', parts[k]); await b.close(); console.log(`${cut} ${++done}/${jobs.length} ${((Date.now() - T) / 1000) | 0}s`); } }));
s.close(); fs.writeFileSync(`${D}/list.txt`, parts.map(p => `file '${p.split('/').pop()}'`).join('\n'));
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${D}/list.txt`, '-i', `out/${voice(cut)}-mix.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', `out/${cut}.mp4`]); console.log(`out/${cut}.mp4`);
