// Renders every frame with N browsers in parallel, then joins and muxes.
// node scripts/render.mjs [fps=60] [workers=4] [scale=1] [from] [to=film length]
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [fps = 60, W = 4, scale = 1, from = 0, to = JSON.parse(fs.readFileSync('sfx.json')).duration] = process.argv.slice(2).map(Number);
const F0 = Math.round(from * fps), F1 = Math.round(to * fps), CH = Math.ceil(fps * 5);
fs.mkdirSync('out/parts', { recursive: true });
const jobs = []; for (let a = F0; a < F1; a += CH) jobs.push([a, Math.min(a + CH, F1)]);
const parts = jobs.map(([a]) => `out/parts/${fps}_${scale}_${String(a).padStart(6, '0')}.mp4`);
const s = await serve(process.cwd()); let done = 0; const T = Date.now();
await Promise.all(Array.from({ length: W }, async (_, w) => {
  for (let k = w; k < jobs.length; k += W) {
    if (fs.existsSync(parts[k])) continue;                       // resumable
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
    await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction('window.ready');
    const c = await p.context().newCDPSession(p);
    const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', parts[k] + '.tmp.mp4'].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = jobs[k][0]; f < jobs[k][1]; f++) {
      await p.evaluate(t => window.seek(t), f / fps);
      const { data } = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 97, optimizeForSpeed: true });
      if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
    fs.renameSync(parts[k] + '.tmp.mp4', parts[k]); await b.close(); done++;
    console.log(`${done}/${jobs.length} ${((Date.now() - T) / 1000) | 0}s`);
  }
}));
s.close();
fs.writeFileSync('out/parts/list.txt', parts.map(p => `file '${p.split('/').pop()}'`).join('\n'));
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'out/parts/list.txt', '-ss', String(from), '-t', String(to - from), '-i', 'out/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', 'out/film.mp4']);
console.log('out/film.mp4');
