// Shared by the scripts: opens one cut of the film. vsl is 1920x1080, reel 1080x1920, feed 1080x1350.
import { createRequire } from 'node:module'; import { serve } from './serve.mjs';
export const { chromium } = createRequire(import.meta.url)('playwright');
export const SIZE = { vsl: [1920, 1080], reel: [1080, 1920], feed: [1080, 1350] };
export const voice = cut => (cut === 'vsl' ? 'vsl' : 'ad');
export const start = () => serve(process.cwd());
export async function open(s, cut, b) {
  const [width, height] = SIZE[cut], p = await b.newPage({ viewport: { width, height } });
  p.on('pageerror', e => { console.log('ERR', cut, e.message); process.exit(1); });
  await p.goto(`http://localhost:${s.address().port}/?cut=${cut}`); await p.waitForFunction('window.ready', null, { timeout: 20000 }); return p;
}
