import { cues, C, CE, tl, el, scene, ft, rise, split, out, count, type, cursor, icon, crestPath } from './lib.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const edl = await (await fetch('edl.json')).json(), DURATION = edl.duration, lastWord = cues.at(-1)[2];
const sfx = [], S = (n, t, g = 1) => sfx.push([n, +t.toFixed(3), g]);
const LIN = 'none', IO = 'power3.inOut', IO2 = 'power2.inOut';
const words = (n, at, o) => { [].concat(at).length; $$('.w', n).forEach((w, i) => rise(w, Array.isArray(at) ? at[i] : at + i * .09, { y: 70, d: .7, blur: 12, ...o })); };
const off = (n, at, o = {}) => tl.to(n, { opacity: 0, y: '-=70', filter: 'blur(12px)', duration: .34, ease: 'power2.in', ...o }, at);

tl.fromTo('#bg .grid', { x: 0, y: 0 }, { x: -96, y: -96, duration: DURATION, ease: LIN }, 0);
tl.fromTo('.g1', { y: 140, scaleX: .85 }, { y: -80, scaleX: 1.15, duration: DURATION, ease: 'sine.inOut' }, 0);

/* ───────── the camera footage ───────── */
const fb = $('#fb').getContext('2d'), ff = $('#ff').getContext('2d'); let shown = 0;
const srcTime = t => { for (const [a, b] of edl.keep) { if (t < b - a) return a + t; t -= b - a; } return edl.keep.at(-1)[1] - .02; };
const pic = async u => { const r = await fetch(u); return r.ok ? createImageBitmap(await r.blob()) : null; };
async function footage(t) {
  if (getComputedStyle($('#head')).visibility === 'hidden') return;
  const n = Math.floor(srcTime(t) * 30 + 1e-4) + 1; if (n === shown) return; shown = n;
  const id = String(n).padStart(4, '0'), cutout = +getComputedStyle($('#shade')).opacity > 0;
  const [a, b] = await Promise.all([pic(`out/f/${id}.jpg`), cutout ? pic(`out/m/${id}.webp`) : null]);
  if (cutout && !b) throw new Error('no cutout for frame ' + id);
  fb.drawImage(a, 0, 0); ff.clearRect(0, 0, 1080, 1920); if (b) ff.drawImage(b, 0, 0);
}
const HEAD = $('#head'), FT = $$('.foot'), CARD = { left: 90, top: 900, width: 900, height: 690, borderRadius: 44 }, FULL = { left: 0, top: 0, width: 1080, height: 1920, borderRadius: 0 };
const toCard = (at, d = .75) => { tl.to(HEAD, { ...CARD, duration: d, ease: IO }, at).to(FT, { x: 0, y: -320, scale: .9, duration: d, ease: IO }, at).to(['#shade', '#front'], { opacity: 0, duration: d * .7, ease: IO2 }, at).to('#vig', { opacity: .75, duration: d }, at); };
const toFull = (at, y, d = .6) => { tl.to(HEAD, { ...FULL, duration: d, ease: IO }, at).to(FT, { x: 0, y, scale: 1, duration: d, ease: IO }, at).to(['#shade', '#front'], { opacity: 1, duration: d * .6, ease: IO2 }, at).to('#vig', { opacity: 1, duration: d }, at); };
const push = (a, b, y, s) => tl.to(FT, { scale: s, x: -(s - 1) * 500, y: y - (s - 1) * 800, duration: b - a, ease: LIN }, a);
const line = (html, top, size, extra = '') => el(`<div class="h" style="top:${top}px;font-size:${size}px;${extra}">${html}</div>`, $('#behind'));

/* ───────── 1 · hook, type behind the head ───────── */
const cn = C('considering');
gsap.set(FT, { x: 0, y: 130, scale: 1 }); push(0, cn - .2, 130, 1.05);
const hook = [line(split('Replacing your'), 196, 124), line(split('software with a'), 324, 124), line(split('custom app?', 'lav'), 452, 124)];
hook.forEach((h, i) => { gsap.set($$('.w', h), { opacity: 1 }); tl.fromTo($$('.w', h), { y: 46 - i * 6 }, { y: 0, duration: .8, stagger: .05 }, 0); off(h, cn - .32 + i * .03); });
S('impact', .02, .45);
toCard(cn - .15); S('whoosh', cn, .8);

/* ───────── 2 · cancel the subscription ───────── */
{
  const a = cn - .05, can = C('canceling'), z = C('to essentially') + .18;
  const cam = scene('s2', a, z + .4);
  const p = el(`<div class="panel" style="left:90px;top:196px;width:900px;height:664px"><div class="abs" style="left:44px;top:44px;width:92px;height:92px;border-radius:26px;background:linear-gradient(160deg,#5fa8d3,#2f6f9c)"></div>
    <div class="abs pt" style="left:164px;top:40px;font-size:50px">Enterprise software</div><div class="abs lab" style="left:164px;top:102px">Annual plan</div></div>`, cam);
  rise(p, a, { y: -220, d: .9 }); tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: z - a, ease: LIN }, a);
  const s1 = el('<div class="st ok" style="right:40px;top:62px"><i></i>Active</div>', p), s2 = el('<div class="st no" style="right:40px;top:62px"><i></i>Canceled</div>', p);
  const clk = can + .38;
  tl.to(s1, { opacity: 0, duration: .1 }, clk + .06); rise(s2, clk + .06, { y: 0, s: 1.4, d: .4, blur: 0 });
  ['Hosting', 'Security', 'Updates'].forEach((n, i) => {
    const r = el(`<div class="abs" style="left:44px;top:${176 + i * 98}px;width:812px;height:98px;border-top:1.5px solid rgba(154,136,252,.16);line-height:98px;font-size:38px;font-weight:500">${n}<span class="abs in" style="right:0;color:var(--good)">Included</span><span class="abs ou" style="right:0;color:#ff8d8d">On you now</span></div>`, p);
    const t = C('enterprise software') + .05 + i * .24; gsap.set($('.ou', r), { opacity: 0 });
    tl.to($('.in', r), { opacity: 0, x: -30, duration: .16 }, t); rise($('.ou', r), t + .08, { y: 0, x: 40, d: .45, blur: 6 }); S('pop', t + .1, .7);
  });
  const b = el('<div class="abs" style="left:44px;top:506px;width:812px;height:112px;border-radius:28px;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:600;color:#ff9b9b;background:rgba(248,113,113,.12);box-shadow:inset 0 0 0 2px rgba(248,113,113,.4)">Cancel subscription</div>', p);
  tl.to(b, { scale: .955, duration: .09, ease: LIN }, clk - .04).to(b, { scale: 1, opacity: .35, duration: .3 }, clk + .07);
  const c = cursor(p); tl.fromTo(c, { x: 850, y: 760, opacity: 0, scale: 1.4 }, { x: 560, y: 560, opacity: 1, scale: 1.4, duration: .55, ease: 'power3.out' }, clk - .62).to(c, { opacity: 0, duration: .25 }, clk + .3); S('click', clk);
  tl.to(p, { y: 420, rotation: 7, scale: .7, opacity: 0, filter: 'blur(10px)', duration: .42, ease: 'power2.in' }, z - .05);
}

/* the custom app, reused through the film */
function app(parent, x, y, id = '') {
  const w = el(`<div class="panel" ${id && `id="${id}"`} style="left:${x}px;top:${y}px;width:900px;height:640px;overflow:hidden;background:#15121f"><div class="abs" style="left:0;top:0;width:900px;height:74px;background:#1f1a2e;border-bottom:1.5px solid rgba(154,136,252,.16)">${['#f87171', '#f0b45c', '#52d6a4'].map((c, i) => `<div class="abs" style="left:${32 + i * 34}px;top:27px;width:20px;height:20px;border-radius:50%;background:${c}"></div>`).join('')}<div class="abs" style="left:0;width:900px;text-align:center;line-height:74px;font-size:30px;font-weight:540;color:#d9d3ee">Your custom app</div></div><div class="ui abs" style="inset:0"></div></div>`, parent), u = $('.ui', w);
  const P = [];
  P.push(el(`<div class="abs" style="left:28px;top:102px;width:190px;height:510px;border-radius:20px;background:#1f1a2e">${[0, 1, 2, 3, 4].map(i => `<div class="abs" style="left:18px;top:${20 + i * 62}px;width:154px;height:48px;border-radius:12px;background:${i ? 'transparent' : 'rgba(122,92,245,.32)'}"><div class="bar" style="left:14px;top:17px;width:14px;height:14px;background:${i ? '#6f6988' : '#c3b6fe'}"></div><div class="bar" style="left:42px;top:18px;width:${[84, 66, 92, 58, 76][i]}px;height:12px;background:${i ? '#4a4462' : '#c3b6fe'}"></div></div>`).join('')}</div>`, u));
  ['Leads', 'Jobs', 'Revenue'].forEach((n, i) => P.push(el(`<div class="abs" style="left:${240 + i * 214}px;top:102px;width:204px;height:138px;border-radius:20px;background:#1f1a2e"><div class="abs" style="left:20px;top:18px;font-size:27px;color:var(--mut)">${n}</div><div class="bar" style="left:20px;top:72px;width:${[104, 82, 128][i]}px;height:26px;background:#fff"></div><div class="bar" style="left:20px;top:110px;width:54px;height:10px;background:var(--good)"></div></div>`, u)));
  P.push(el(`<div class="abs" style="left:240px;top:260px;width:632px;height:200px;border-radius:20px;background:#1f1a2e"><svg class="abs" style="left:0;top:0" width="632" height="200"><path d="M24 160 C110 150 140 96 220 108 S340 140 410 84 S530 58 608 34 L608 176 L24 176Z" fill="rgba(122,92,245,.28)"/><path class="gl" pathLength="1" stroke-dasharray="1 1" d="M24 160 C110 150 140 96 220 108 S340 140 410 84 S530 58 608 34" fill="none" stroke="#a792ff" stroke-width="6" stroke-linecap="round"/></svg></div>`, u));
  P.push(el(`<div class="abs" style="left:240px;top:480px;width:632px;height:132px;border-radius:20px;background:#1f1a2e">${[0, 1].map(i => `<div class="abs" style="left:20px;top:${20 + i * 52}px;width:40px;height:40px;border-radius:50%;background:${['#7c5cff', '#3f8f7a'][i]}"></div><div class="bar" style="left:78px;top:${33 + i * 52}px;width:${[190, 150][i]}px;height:14px;background:#8d86a8"></div><div class="bar" style="right:20px;top:${27 + i * 52}px;width:104px;height:26px;border-radius:13px;background:${['rgba(82,214,164,.3)', 'rgba(154,136,252,.3)'][i]}"></div>`).join('')}</div>`, u));
  return { w, u, P };
}
const build = (A, at, gap = .1) => { A.P.forEach((p, i) => { const r = [[-160, 0], [0, -120], [40, -140], [140, -90], [180, 60], [60, 150]][i]; ft(p, { opacity: 0, x: r[0], y: r[1], scale: .8 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: .6 }, at + i * gap); if (i % 2 === 0) S('pop', at + i * gap, .6); });
  ft($('.gl', A.w), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.out' }, at + 4 * gap); };

/* ───────── 3 · the custom app builds itself ───────── */
{
  const a = C('to essentially') + .3, cu = C('custom application'), ts = C('toolset,'), z = C('there are');
  const cam = scene('s3', a, z + .1), A = app(cam, 90, 206);
  rise(A.w, a, { y: -200, d: .8 }); S('whoosh', a + .1, .5);
  const code = el('<div class="abs mono" style="left:0;top:74px;width:900px;height:566px;background:#110e1a;font-size:37px;line-height:74px;padding:46px 48px;white-space:pre"></div>', A.w);
  [['#a792ff', 'export default build({'], ['#e9e4fb', '  data: customers,'], ['#e9e4fb', '  views: [leads, jobs],'], ['#7ff0c6', '  tools: custom,'], ['#a792ff', '})']].forEach(([c, s], i) => { const l = el(`<div style="color:${c};height:74px"></div>`, code); type(l, s, a + .22 + i * .24, .26); });
  S('typing', a + .25, .8);
  ft(code, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .5, ease: IO }, cu - .1); build(A, cu, .08);
  ['Quotes', 'Scheduling', 'Reporting'].forEach((n, i) => { const c = el(`<div class="btn abs" style="left:${[56, 380, 716][i]}px;top:${[770, 790, 762][i]}px;width:${[250, 300, 290][i]}px;height:84px;font-size:36px;transform:rotate(${[-4, 2, 4][i]}deg)">${n}</div>`, cam); rise(c, ts - .36 + i * .08, { y: 90, s: .6, d: .6, ease: 'back.out(1.7)' }); S('pop', ts - .3 + i * .08, .8); });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: z - a, ease: LIN }, a); out(cam, z - .38);
}

/* ───────── 4 · a few things to keep in mind ───────── */
{
  const z = C('there are'), a = C('a few things'), e = C('and that is the');
  toFull(z - .42, 170); push(z + .2, e, 170, 1.07); S('whoosh', z - .1, .8);
  const l1 = line(split('A few things'), 226, 158), l2 = line(split('to keep in mind.', 'lav'), 400, 132);
  words(l1, [a - .1, C('few things') - .06, C('things you') - .06]); words(l2, ['to keep', 'keep in', 'in mind,', 'mind,'].map(p => C(p) - .08));
  tl.to(HEAD, { scale: 1.12, opacity: 0, filter: 'blur(18px)', duration: .4, ease: 'power2.in' }, e - .18).set(HEAD, { visibility: 'hidden' }, e + .24);
  tl.set([l1, l2], { visibility: 'hidden' }, e + .24);
}

/* ───────── 5 · what it costs ───────── */
const tag = (a, b) => { tl.to('#tag', { opacity: 1, duration: .4 }, a).to('#tag', { opacity: 0, duration: .3 }, b); };
{
  const a = C('and that is the') + .1, ac = C('accruing cost'), h = C('hosting your'), cam = scene('s5', a - .1, h + .15);
  const t = el(`<div class="h abs" style="left:90px;top:240px;font-size:128px">${split('The accruing')}<br>${split('cost', 'lav')}</div>`, cam); words(t, [ac - .3, ac - .1, C('cost that') - .1]);
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(i => {
    const H = 70 + i * 56, x = 90 + i * 76.5, t0 = ac + .05 + i * .085;
    const b = el(`<div class="abs" style="left:${x}px;top:${1330 - H}px;width:58px;height:${H}px;border-radius:12px;overflow:hidden;background:#3a2f63"><div class="abs" style="left:0;bottom:0;width:58px;height:${H * .34}px;background:#5a23fc"></div><div class="abs" style="left:0;bottom:${H * .34}px;width:58px;height:${H * .36}px;background:#8a63ff"></div><div class="abs" style="left:0;bottom:${H * .7}px;width:58px;height:${H * .3}px;background:#c3b6fe"></div></div>`, cam);
    ft(b, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .6 }, t0); if (i % 3 === 0) S('pop', t0, .45 + i * .04);
    const m = el(`<div class="abs mono" style="left:${x}px;top:1348px;width:58px;text-align:center;font-size:24px;color:var(--mut)">${i + 1}</div>`, cam); rise(m, t0, { y: 10, d: .3, blur: 0 });
  });
  tag(ac, h - .3); tl.fromTo(cam, { scale: 1 }, { scale: 1.05, duration: h - a, ease: LIN }, a - .1); out(cam, h - .44, { d: .3 });
}
{
  const h = C('hosting your'), co = C('the computing cost,'), ai = C('the AI consumption'), al = C('all of that stuff'), fo = C('for control.'), ct = C('control. So'), z = C('So you\'re essentially');
  const cam = scene('s6', h - .2, al + .1), w = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>', cam);
  const view = (y, s) => ({ x: 540 - 540 * s, y: 800 - y * s, scale: s });
  const A = app(w, 90, -900); gsap.set($('.gl', A.w), { strokeDashoffset: 0 });
  const Y = [0, 860, 1720], card = Y.map((y, i) => el(`<div class="panel" style="left:90px;top:${y}px;width:900px;height:680px"><div class="abs h" style="left:52px;top:44px;font-size:78px">${['Hosting', 'Computing', 'AI usage'][i]}</div><div class="st abs no" style="right:44px;top:60px;color:#ffd08a;background:rgba(240,180,92,.14)"><i></i>Billing</div></div>`, w));
  const cable = [-260, 680, 1540].map((y, i) => el(`<svg class="abs" style="left:0;top:${y}px" width="1080" height="${i ? 180 : 260}"><path pathLength="1" stroke-dasharray="1 1" d="M540 0 V${i ? 180 : 260}" stroke="#7a5cf5" stroke-width="9"/></svg>`, w));
  [h, co, ai].forEach((t, i) => { ft($('path', cable[i]), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: IO2 }, t - .1); ft(card[i], { opacity: .15 }, { opacity: 1, duration: .5 }, t + .1); tl.fromTo($('.st i', card[i]), { opacity: 1 }, { opacity: .15, duration: .4, repeat: 24, yoyo: true, ease: LIN }, t); });
  tl.fromTo(w, view(-580, .86), { ...view(-560, .9), duration: .45, ease: LIN }, h - .2).to(w, { ...view(340, 1), duration: .85, ease: IO }, h + .25).to(w, { ...view(350, 1.04), duration: co - h - 1.3, ease: LIN }, h + 1.1)
    .to(w, { ...view(1200, 1), duration: .85, ease: IO }, co - .2).to(w, { ...view(1210, 1.04), duration: ai - co - .95, ease: LIN }, co + .65).to(w, { ...view(2060, 1), duration: .85, ease: IO }, ai - .2).to(w, { ...view(750, .355), duration: .8, ease: IO }, al - .62);
  rise(cam, h - .17, { y: 0, s: .9, d: .5 }); [h + .4, co, ai].forEach(t => S('whoosh', t, .7));
  // hosting: a rack that never switches off
  [0, 1, 2, 3].forEach(i => { const u = el(`<div class="abs" style="left:52px;top:${180 + i * 116}px;width:796px;height:98px;border-radius:20px;background:#251f38;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.2)">${[0, 1, 2].map(k => `<div class="abs led" style="left:${32 + k * 34}px;top:40px;width:18px;height:18px;border-radius:50%;background:${k ? '#52d6a4' : '#9a88fc'}"></div>`).join('')}<div class="bar" style="left:170px;top:40px;width:590px;height:18px;border-radius:9px;background:#362c54;overflow:hidden"><div class="abs f" style="inset:0;border-radius:9px;background:linear-gradient(90deg,#5a23fc,#a792ff);transform-origin:0 50%"></div></div></div>`, card[0]);
    rise(u, h + .42 + i * .1, { x: -140, y: 0, d: .7 });
    $$('.led', u).forEach((l, k) => tl.fromTo(l, { opacity: 1 }, { opacity: .2, duration: .16 + .05 * ((i * 2 + k) % 4), repeat: 14, yoyo: true, ease: LIN }, h + .5 + i * .07 + k * .05));
    ft($('.f', u), { scaleX: .1 }, { keyframes: { scaleX: [.1, .55 + i * .08, .4 + i * .1, .78 - i * .05, .6 + i * .08] }, duration: 2.6, ease: 'sine.inOut' }, h + .5); });
  // computing: work lighting up every core
  for (let i = 0; i < 60; i++) { const c = i % 12, r = i / 12 | 0, q = el(`<div class="abs" style="left:${52 + c * 67}px;top:${190 + r * 90}px;width:56px;height:76px;border-radius:13px;background:#2b2342"><div class="abs f" style="inset:0;border-radius:13px;background:linear-gradient(180deg,#a792ff,#5a23fc)"></div></div>`, card[1]), k = (i * 37 % 60) / 60;
    ft($('.f', q), { opacity: 0 }, { keyframes: { opacity: [0, 1, .35, .9, .2 + k * .8] }, duration: 1.9 + k * .5, ease: LIN }, co + .1 + k * .7); }
  S('ticks', co + .3, .7);
  // AI usage: every request is read, answered and counted
  const T = ['Read', 'the', 'last', 'three', 'jobs', 'for', 'this', 'customer', 'and', 'draft', 'a', 'follow-up'];
  let x = 52, y = 190; T.forEach((s, i) => { const wd = s.length * 21 + 46; if (x + wd > 850) { x = 52; y += 84; } const q = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${wd}px;height:68px;border-radius:16px;line-height:68px;text-align:center;font-size:35px;font-weight:520;background:${['#33285a', '#2b2342', '#3d2f73'][i % 3]}">${s}</div>`, card[2]); rise(q, ai + .22 + i * .07, { y: 30, s: .7, d: .4 }); x += wd + 14; });
  const cnt = el('<div class="abs h" style="left:52px;top:474px;font-size:112px;font-variant-numeric:tabular-nums">0</div>', card[2]); el('<div class="abs lab" style="left:56px;top:594px;font-size:36px">tokens used, illustrative</div>', card[2]);
  count(cnt, 0, 48210, ai + .3, 1.7, v => Math.round(v).toLocaleString('en-US'), 'power1.in'); S('ticks', ai + .4, .9);
  // everything on one side of the scale, control on the other
  const c2 = scene('s7', al - .2, z + .1); rise(c2, al - .15, { y: 120, d: .6 });
  const X = 540, BY = 560, R = 300;
  const post = el(`<svg class="abs" style="left:0;top:0" width="1080" height="1920"><path d="M540 ${BY} V1290" stroke="#4b3f78" stroke-width="16" stroke-linecap="round"/><path d="M380 1296 H700" stroke="#4b3f78" stroke-width="20" stroke-linecap="round"/><g class="bm"><path d="M${X - R} ${BY} H${X + R}" stroke="#c3b6fe" stroke-width="16" stroke-linecap="round"/></g><circle cx="540" cy="${BY}" r="24" fill="#fff"/><path class="r1" stroke="#7a6fa6" stroke-width="4" fill="none"/><path class="r2" stroke="#7a6fa6" stroke-width="4" fill="none"/></svg>`, c2);
  const pan = [0, 1].map(() => el('<div class="abs" style="left:0;top:0;width:400px;height:20px"><div class="abs" style="left:0;top:0;width:400px;height:20px;border-radius:10px;background:#c3b6fe"></div></div>', c2));
  const O = { a: 0 }, place = () => { const r = O.a * Math.PI / 180; $('.bm', post).setAttribute('transform', `rotate(${-O.a} ${X} ${BY})`); [-1, 1].forEach((s, i) => { const px = X + s * R * Math.cos(r), py = BY - s * R * Math.sin(r) , L = 470; gsap.set(pan[i], { x: px - 200, y: py + L }); $(`.r${i + 1}`, post).setAttribute('d', `M${px - 180} ${py + L} L${px} ${py} L${px + 180} ${py + L}`); }); }; place();
  const tilt = (from, to, at, d, ease) => tl.fromTo(O, { a: from }, { a: to, duration: d, ease, onUpdate: place }, at);
  const B = ['Hosting', 'Computing', 'AI usage'].map((n, i) => el(`<div class="abs" style="left:30px;top:${-122 - i * 118}px;width:340px;height:112px;border-radius:24px;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:600;background:linear-gradient(180deg,${['#4a3a86,#33285f', '#5a45a3,#3d3073', '#6d55c4,#483a88'][i]});box-shadow:inset 0 2px 0 rgba(255,255,255,.16)">${n}</div>`, pan[0]));
  const td = [al + .08, al + .3, al + .52]; B.forEach((b, i) => { gsap.set(b, { opacity: 0 }); tl.fromTo(b, { opacity: 0, y: -560 }, { opacity: 1, y: 0, duration: .3, ease: 'power3.in' }, td[i] - .22); S('impact', td[i] + .08, .22 + i * .06); });
  tilt(0, 7, td[0] + .06, .24, 'power2.out'); tilt(7, 13, td[1] + .06, .22, 'power2.out'); tilt(13, 19, td[2] + .06, .55, 'back.out(2)');
  const k = el('<div class="btn abs" style="left:80px;top:-116px;width:240px;height:108px;font-size:46px">Control</div>', pan[1]); gsap.set(k, { opacity: 0 }); tl.fromTo(k, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: .32, ease: 'power2.in' }, ct - .2); S('pop', ct + .1, 1); tilt(19, 17, ct + .12, .5, 'back.out(3)');
  out(c2, z - .3);
}

/* ───────── 6 · the burden of control ───────── */
{
  const z = C('So you\'re essentially'), t = C('taking on'), b = C('burden of'), c = C('of control, not'), e = C('not to mention');
  tl.set(FT, { x: 0, y: 220, scale: 1 }, z - .25).set(HEAD, { visibility: 'visible', scale: 1, filter: 'blur(0px)' }, z - .24).fromTo(HEAD, { opacity: 0 }, { opacity: 1, duration: .3, ease: LIN }, z - .24);
  push(z - .2, b, 220, 1.04);
  const l0 = line(split('You’re taking on', 'soft'), 190, 84), l1 = line(split('the burden'), 282, 186), l2 = line(split('of control', 'lav'), 462, 186);
  words(l0, [t - .3, t - .1, C('on the burden') - .1]);
  $$('.w', l1).forEach((w, i) => { gsap.set(w, { opacity: 0 }); tl.fromTo(w, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: .26, ease: 'power3.in' }, b - .24 + i * .07); }); S('impact', b + .1, .55);
  $$('.w', l2).forEach((w, i) => { gsap.set(w, { opacity: 0 }); tl.fromTo(w, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: .26, ease: 'power3.in' }, C('control, not') - .3 + i * .1); }); S('impact', C('control, not') + .08, .6);
  tl.to(FT, { y: 262, duration: .5, ease: 'back.out(2.5)' }, b + .06).to(FT, { y: 296, scale: 1.05, x: -24, duration: .6, ease: 'back.out(2.5)' }, C('control, not') + .06);
  tl.to(HEAD, { opacity: 0, y: -160, filter: 'blur(16px)', duration: .34, ease: 'power2.in' }, e - .22).set(HEAD, { visibility: 'hidden' }, e + .14);
}

/* ───────── 7 · when integrations go down ───────── */
{
  const a = C('not to mention'), g = C('go down'), d = C('don\'t work'), f = C('API fails,'), z = C('you\'re responsible'), cam = scene('s8', a - .1, z + .1);
  const p = el('<div class="panel" style="left:90px;top:210px;width:900px;height:1160px"><div class="abs h" style="left:48px;top:46px;font-size:68px">Integrations</div></div>', cam); rise(p, a, { y: 260, d: .9 }); S('whoosh', a + .1, .7);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.035, duration: z - a, ease: LIN }, a);
  const chip = (par, cls, tx, st) => el(`<div class="st ${cls}" style="${st}"><i></i>${tx}</div>`, par);
  const h1 = chip(p, 'ok', 'All working', 'right:44px;top:60px'), h2 = chip(p, 'no', 'Outage', 'right:44px;top:60px'); gsap.set(h2, { opacity: 0 });
  const swap = (x, y, t) => { tl.to(x, { opacity: 0, duration: .08 }, t); rise(y, t + .03, { y: 0, s: 1.5, d: .4, blur: 0 }); };
  const at = [g - .02, d, f + .02, f + .32, f + .44, f + .56], E2 = ['Down', 'Not working', 'API failed', 'Timed out', 'Timed out', 'Timed out'];
  ['Payments', 'CRM', 'Scheduling', 'Email', 'Accounting', 'Phone'].forEach((n, i) => {
    const r = el(`<div class="abs" style="left:32px;top:${170 + i * 126}px;width:836px;height:112px;border-radius:26px;background:#211b32"><div class="abs bad" style="inset:0;border-radius:26px;background:rgba(248,113,113,.13);box-shadow:inset 0 0 0 2px rgba(248,113,113,.5)"></div><div class="abs" style="left:24px;top:24px;width:64px;height:64px;border-radius:18px;background:${['#5a7bf0', '#f0b45c', '#52b6a4', '#c77dff', '#5fa8d3', '#e58a6b'][i]}"></div><div class="abs" style="left:114px;top:0;line-height:112px;font-size:42px;font-weight:540">${n}</div></div>`, p);
    rise(r, a + .15 + i * .07, { x: 90, y: 0, d: .7 });
    const c1 = chip(r, 'ok', 'Connected', 'right:24px;top:28px'), c2 = chip(r, 'no', E2[i], 'right:24px;top:28px'); gsap.set([c2, $('.bad', r)], { opacity: 0 });
    tl.fromTo($('i', c1), { scale: 1 }, { scale: 1.6, duration: .3, repeat: 7, yoyo: true, ease: 'sine.inOut' }, a + .3 + i * .1);
    swap(c1, c2, at[i]); tl.to($('.bad', r), { opacity: 1, duration: .15 }, at[i]).fromTo(r, { rotation: 0 }, { keyframes: { x: [0, -14, 12, -8, 5, 0] }, duration: .4, ease: LIN, immediateRender: false }, at[i]); S(i < 3 ? 'click' : 'pop', at[i], 1); });
  swap(h1, h2, g + .3); S('dim', g, .7);
  const lg = el('<div class="abs mono" style="left:32px;top:938px;width:836px;height:190px;border-radius:26px;background:#0f0c18;font-size:31px;line-height:52px;padding:18px 28px;color:#ff9b9b;white-space:pre"></div>', p);
  [['POST /payments     timeout', g + .15], ['GET  /contacts     401', d + .15], ['POST /schedule     500', f + .15]].forEach(([s, t]) => { const o = el(`<div style="height:52px;color:#7ff0c6">${s.replace(/\S+$/, '200')}</div>`, lg), l = el('<div style="height:52px;margin-top:-52px"></div>', lg); rise(o, a + .5, { y: 14, d: .4 }); tl.to(o, { opacity: 0, duration: .06, ease: LIN }, t - .02); type(l, s, t, .22); });
  tl.to('.g1', { filter: 'hue-rotate(105deg)', opacity: .7, duration: .5 }, g).to('.g1', { filter: 'hue-rotate(0deg)', opacity: 1, duration: .5 }, C('You\'re essentially building') - .3);
  tl.to(p, { scale: .5, y: -300, opacity: 0, filter: 'blur(10px)', duration: .36, ease: 'power2.in' }, z - .28);
}

/* ───────── 8 · every alert lands on you ───────── */
const HIT = C('You\'re essentially building');
{
  const a = C('you\'re responsible'), cam = scene('s9', a - .1, HIT + .5);
  const you = el('<div class="abs" style="left:430px;top:210px;width:220px;height:220px;border-radius:50%;background:linear-gradient(180deg,#8a63ff,#5a23fc);display:flex;align-items:center;justify-content:center;font-size:80px;font-weight:620;letter-spacing:-.04em;box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 0 120px rgba(110,70,255,.6)">You</div>', cam); rise(you, a - .08, { y: 0, s: .3, d: .6, ease: 'back.out(1.6)' });
  const M = [['Payments are down', '3:12 AM', a + .22], ['API key expired', '3:14 AM', C('for keeping') - .05], ['Backup did not finish', '4:02 AM', C('keeping all') + .02], ['Customer data out of sync', '5:40 AM', C('all of that up') + .08], ['Security patch needed', '6:30 AM', C('that up.') + .02]];
  M.forEach(([t, w, at], i) => { const r = el(`<div class="panel" style="left:90px;top:${492 + i * 180}px;width:900px;height:160px;background:#241d37"><div class="abs" style="left:32px;top:44px;width:72px;height:72px;border-radius:20px;background:rgba(248,113,113,.2);color:#ff8d8d;font-size:50px;font-weight:700;display:flex;align-items:center;justify-content:center">!</div><div class="abs" style="left:134px;top:30px;font-size:43px;font-weight:580;letter-spacing:-.03em">${t}</div><div class="abs lab" style="left:134px;top:92px;font-size:33px">Assigned to you</div><div class="abs mono lab" style="right:34px;top:38px;font-size:31px">${w}</div></div>`, cam);
    rise(r, at - .06, { y: 260, d: .5, s: .92 }); S('pop', at, .9); S('click', at + .02, .5); tl.to(you, { scale: 1 - .035 * (i + 1), duration: .12, ease: LIN }, at + .06).to(you, { rotation: i % 2 ? 3 : -3, duration: .1, ease: LIN }, at + .06); });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: HIT - a, ease: LIN }, a - .1);
}

/* ───────── 9 · in-house software ───────── */
{
  const z = C('Yes, it\'s'), o = el('<div class="abs" style="inset:0"></div>', $('#over')); gsap.set(o, { visibility: 'hidden' }); tl.set(o, { visibility: 'visible' }, HIT - .05).set(o, { visibility: 'hidden' }, z + .25);
  S('riser', HIT - 1, .8); S('impact', HIT, .6);
  tl.fromTo('#flood', { clipPath: 'circle(0px at 50% 17%)' }, { clipPath: 'circle(2100px at 50% 17%)', duration: .6, ease: 'power2.out' }, HIT - .06);
  const t = el(`<div class="h abs" style="left:84px;top:470px;font-size:206px;line-height:.98"><div style="font-size:92px;margin-bottom:26px;opacity:.8">${split('You’re essentially')}</div>${split('building')}<br>${split('in-house')}<br>${split('software.')}</div>`, o);
  words(t, [HIT - .02, HIT + .1, C('building in-house') - .08, C('in-house') - .08, C('software. Yes,') - .08], { y: 110 });
  tl.fromTo(o, { scale: 1, transformOrigin: '30% 45%' }, { scale: 1.06, duration: z - HIT, ease: LIN }, HIT);
  tl.to(o, { opacity: 0, y: -160, filter: 'blur(12px)', duration: .36, ease: 'power2.in' }, z - .28).fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: IO, immediateRender: false }, z - .24); S('whoosh', z, .8);
}

/* ───────── 10 · the part people see, and everything under it ───────── */
{
  const z = C('Yes, it\'s'), ez = C('very easy'), fr = C('front end,'), bu = C('but very'), se = C('security and'), bk = C('backend components'), mk = C('making these'), end = lastWord + .1;
  const cam = scene('s10', z - .3, end + .3), w = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>', cam);
  const view = (y, s, c = 790) => ({ x: 540 - 540 * s, y: c - y * s, scale: s });
  const A = app(w, 90, 0); rise(A.w, z - .2, { y: 160, d: .7 }); build(A, ez - .3, .1);
  const done = el(`<div class="btn abs" style="left:240px;top:-140px;width:600px;height:112px;border-radius:56px;font-size:52px;background:linear-gradient(180deg,#5fe0b2,#2fae7e);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 24px 60px -20px rgba(82,214,164,.8)"><span style="width:52px;height:52px;margin-right:18px">${icon.check.replace('<svg', '<svg width="52" height="52"')}</span>Front end done</div>`, w); rise(done, fr - .02, { y: 70, s: .7, d: .6, ease: 'back.out(1.8)' }); S('chime', fr + .05, .8);
  const wl = el('<svg class="abs" style="left:-700px;top:726px" width="2480" height="8"><path pathLength="1" d="M0 4 H2480" stroke="#9a88fc" stroke-width="6" stroke-dasharray=".008 .006"/></svg>', w); ft(wl, { opacity: 0 }, { opacity: .8, duration: .4 }, bu);
  const box = (x, y, W, H, t) => el(`<div class="panel" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;background:#181427"><div class="abs h" style="left:44px;top:34px;font-size:76px">${t}</div></div>`, w);
  const s1 = box(-60, 790, 1200, 330, 'Security'), s2 = box(-240, 1160, 1560, 520, 'Backend');
  const tile = (p, n, x, y, W) => el(`<div class="tl" style="left:${x}px;top:${y}px;width:${W}px;height:138px;font-size:44px"><b></b><i style="position:relative"></i><span>${n}</span></div>`, p);
  const t1 = ['Access control', 'Encryption', 'Audit logs'].map((n, i) => tile(s1, n, 44 + i * 374, 152, 362)), t2 = ['Database', 'APIs', 'Backups', 'Monitoring', 'Job queues', 'Error handling', 'Updates', 'Recovery'].map((n, i) => tile(s2, n, 44 + (i % 4) * 370, 160 + (i / 4 | 0) * 162, 358));
  rise(s1, se - .3, { y: 200, d: .8 }); rise(s2, bk - .3, { y: 240, d: .8 }); S('impact', se, .3); S('impact', bk, .4);
  t1.forEach((t, i) => { rise(t, se - .02 + i * .1, { y: 70, d: .5 }); S('pop', se + i * .1, .6); }); t2.forEach((t, i) => { rise(t, bk + .02 + i * .065, { y: 80, d: .5 }); if (i % 2) S('pop', bk + i * .065, .6); });
  tl.fromTo(w, view(290, .97), { ...view(300, 1), duration: bu - z + .2, ease: LIN }, z - .3).to(w, { ...view(860, .86), duration: 1.15, ease: IO }, bu - .02).to(w, { ...view(1240, .68), duration: .95, ease: IO }, bk - .55).to(w, { ...view(770, .625, 758), duration: 1.1, ease: IO }, mk - .3);
  S('whoosh', bu + .4, .7); S('whoosh', mk + .1, .6);
  const see = el('<div class="abs h" style="left:-320px;top:-150px;width:1720px;text-align:center;font-size:92px">What people see</div>', w), wk = el('<div class="abs h lav" style="left:-320px;top:1704px;width:1720px;text-align:center;font-size:92px">What makes it work</div>', w);
  tl.to(done, { opacity: 0, duration: .3 }, mk - .3); rise(see, mk + .1, { y: 50 }); rise(wk, mk + .35, { y: -50 });
  [...t2.slice(4), ...t2.slice(0, 4), ...t1].forEach((t, i) => tl.to($('b', t), { opacity: 1, duration: .3 }, C('systems work') - .1 + i * .07));
  tl.to(A.w, { boxShadow: 'inset 0 0 0 4px #9a88fc,0 0 150px rgba(122,92,245,.8)', duration: .5 }, C('systems work') + .7); S('ticks', C('systems work'), .5);
  tl.to(cam, { opacity: 0, scale: .9, filter: 'blur(16px)', duration: .3, ease: 'power2.in' }, end - .12);

  const e = scene('s11', end - .02, DURATION + 1);
  const cr = el(`<svg class="abs" style="left:415px;top:540px" width="250" height="336" viewBox="0 0 620 833"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9a88fc"/></linearGradient></defs><path fill="url(#cg)" fill-rule="evenodd" d="${crestPath}"/></svg>`, e); rise(cr, end, { y: 60, d: .7 });
  const wm = el('<div class="abs" style="left:140px;top:930px;width:800px;height:138px"><img src="assets/wordmark.png" style="width:800px"></div>', e); rise(wm, end + .1, { y: 50, d: .7 }); S('impact', end + .1, .4);
  tl.fromTo(e, { scale: 1 }, { scale: 1.04, duration: DURATION - end, ease: LIN }, end); tl.to('#black', { opacity: 1, duration: .35, ease: LIN }, DURATION - .35);
}

/* ───────── captions ───────── */
{
  const hide = [[C('a few things') - .3, C('and that is the') - .02], [C('taking on') - .05, C('not to mention') - .02], [HIT - .05, C('Yes, it\'s') - .02]];
  const G = []; let g = [];
  cues.forEach((c, i) => { g.push(c); const L = g.map(x => x[0]).join(' ').length, n = cues[i + 1]; if (!n || /[.,]$/.test(c[0]) && L > 3 || L > 15 && !(/[.,]$/.test(n[0]) && L + n[0].length < 23) || n[1] - c[1] > .75 || hide.some(([a, b]) => c[1] < a && n[1] >= a || c[1] < b && n[1] >= b)) { G.push(g); g = []; } });
  G.forEach((g, i) => { const a = g[0][1] - .06, b = Math.min(G[i + 1] ? G[i + 1][0][1] - .06 : lastWord + .02, g.at(-1)[1] + 1.1); if (hide.some(([x, y]) => g[0][1] >= x && g[0][1] < y)) return;
    const d = el(`<div class="cp">${g.map(w => `<span>${w[0].replace("'", '’')}</span>`).join('')}</div>`, $('#cap')); tl.set(d, { visibility: 'visible' }, a).set(d, { visibility: 'hidden' }, Math.min(b, ...hide.map(h => h[0]).filter(x => x > a))); tl.fromTo(d, { y: 16 }, { y: 0, duration: .2 }, a);
    $$('span', d).forEach((s, k) => tl.fromTo(s, { color: 'rgba(255,255,255,.4)' }, { color: '#fff', duration: .1, ease: LIN }, g[k][1] - .05)); });
}

await Promise.all(['500 40px ID', '500 40px GM'].map(f => document.fonts.load(f))); await document.fonts.ready;
await Promise.all([...document.images].map(i => i.decode()));
window.sfx = { duration: DURATION, marks: { hit: HIT, lastWord }, cues: sfx };
window.seek = async t => { tl.time(t); await footage(t); };
await window.seek(0); window.ready = true;
