import { cues, C, CE, tl, el, scene, ft, rise, split, out, count, type, cursor, icon, crestPath } from './lib.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const edl = await (await fetch('edl.json')).json(), DURATION = edl.duration, lastWord = cues.at(-1)[2];
const OWNERS = edl.version === 'owners';   // the cut for business owners ends on an offer, not on advice for sellers
const sfx = [], S = (n, t, g = 1) => sfx.push([n, +t.toFixed(3), g]);
const LIN = 'none', IO = 'power3.inOut', IO2 = 'power2.inOut';
const words = (n, at, o) => { [].concat(at).length; $$('.w', n).forEach((w, i) => rise(w, Array.isArray(at) ? at[i] : at + i * .09, { y: 70, d: .7, blur: 12, ...o })); };
const off = (n, at, o = {}) => tl.to(n, { opacity: 0, y: '-=70', filter: 'blur(12px)', duration: .34, ease: 'power2.in', ...o }, at);

tl.fromTo('#bg .grid', { x: 0, y: 0 }, { x: -96, y: -96, duration: 62, ease: LIN }, 0);
tl.fromTo('.g1', { y: 140, scaleX: .85 }, { y: -80, scaleX: 1.15, duration: 62, ease: 'sine.inOut' }, 0);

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


const show = (at, y, d = .3) => { tl.set(FT, { x: 0, y, scale: 1 }, at - .01).set(['#shade', '#front'], { opacity: 1 }, at - .01).set('#vig', { opacity: 1 }, at - .01).set(HEAD, { ...FULL, visibility: 'visible', scale: 1, y: 0, filter: 'blur(0px)' }, at).fromTo(HEAD, { opacity: 0 }, { opacity: 1, duration: d, ease: LIN }, at); };
const hideHead = (at, o = {}) => tl.to(HEAD, { opacity: 0, filter: 'blur(16px)', duration: .34, ease: 'power2.in', ...o }, at).set(HEAD, { visibility: 'hidden' }, at + .36);
const tag = (a, b) => { tl.to('#tag', { opacity: 1, duration: .3 }, a).to('#tag', { opacity: 0, duration: .25 }, b); };
const chip = (par, cls, tx, st) => el(`<div class="st ${cls}" style="${st}"><i></i>${tx}</div>`, par);

/* ───────── 1 · hook ───────── */
{
  const rx = C('substantially more'), z = C('If you look at the average');
  gsap.set(FT, { x: 0, y: 150, scale: 1 }); push(0, rx, 150, 1.05); push(rx, z - .2, 150, 1.12);
  const hook = [line(split('Why boring'), 200, 128), line(split('businesses get'), 330, 128), line(split('more from AI', 'lav'), 460, 128)];
  hook.forEach((h, i) => { gsap.set($$('.w', h), { opacity: 1 }); tl.fromTo($$('.w', h), { y: 46 - i * 6 }, { y: 0, duration: .8, stagger: .05 }, 0); off(h, rx - .16 + i * .03); });
  S('impact', .02, .45);
  // returns climbing behind the head
  const g = el('<div style="position:absolute;inset:0"></div>', $('#behind'));
  [.16, .22, .3, .4, .54, .74, 1].forEach((v, i) => { const H = 130 + v * 1010, q = el(`<div style="position:absolute;left:${36 + i * 146}px;bottom:560px;width:122px;height:${H}px;border-radius:26px 26px 0 0;background:linear-gradient(180deg,${i === 6 ? '#c3b6fe,#6b3bff 40%' : '#7a55ff,#3a1cae 60%'},rgba(58,28,174,0));box-shadow:inset 0 2px 0 rgba(255,255,255,.35)"></div>`, g);
    ft(q, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8 }, rx + .1 + i * .085); S('pop', rx + .1 + i * .085, .4 + i * .06); });
  const m = line(split('More ROI'), 214, 176, 'text-align:left;left:64px;width:900px'); words(m, [C('more ROI') - .1, C('ROI from') - .1]); S('impact', C('ROI from') + .05, .4);
  tl.to([g, m], { opacity: 0, duration: .3 }, z - .2); toCard(z - .18); S('whoosh', z, .8); tag(rx + .2, z - .3);
}

/* one customer, in seven places */
const PLACES = [[70, 226, -5], [664, 206, 6], [78, 470, 4], [600, 560, -4], [92, 680, -6], [96, 968, 3], [548, 944, 6]];
function pieces(parent) {
  const box = (w, h, st, html) => el(`<div class="abs" style="left:0;top:0;width:${w}px;height:${h}px;border-radius:26px;box-shadow:0 40px 80px -24px #000,inset 0 0 0 1.5px rgba(255,255,255,.12);${st}">${html}</div>`, parent);
  const lab = (t, c = 'var(--mut)') => `<div class="abs" style="left:28px;top:22px;font-size:25px;color:${c}">${t}</div>`;
  return [
    box(530, 196, 'background:#2a2147;border-radius:34px 34px 34px 8px', `${lab('Text message')}<div class="abs" style="left:28px;top:62px;width:470px;font-size:39px;line-height:1.24;font-weight:520">Hi, it’s Allen on Oak St. Any news on my price?</div>`),
    box(320, 300, 'background:linear-gradient(170deg,#ffe48f,#f5cc58);border-radius:8px;color:#2c2205', '<div class="abs" style="left:30px;top:40px;width:270px;font-size:54px;line-height:1.1;font-weight:640;letter-spacing:-.03em">Call Allen back!!</div><div class="abs" style="left:30px;bottom:30px;font-size:32px">Tuesday?</div>'),
    box(470, 158, 'background:#1f2a35', `${lab('Voicemail, 0:42', '#a9c4da')}<div class="abs" style="left:28px;top:70px;display:flex;align-items:center;gap:7px;height:64px">${Array.from({ length: 30 }, (_, i) => `<i style="width:7px;height:${14 + (i * 37 % 47)}px;border-radius:4px;background:#5fa8d3"></i>`).join('')}</div>`),
    box(400, 330, 'background:#f3f0fb;color:#1a1530;border-radius:14px', `<div class="abs" style="left:32px;top:28px;font-size:42px;font-weight:640;letter-spacing:-.03em">Estimate</div><div class="abs" style="left:32px;top:84px;font-size:30px;color:#6a6288">Allen, 14 Oak St</div>${[0, 1, 2].map(i => `<div class="bar" style="left:32px;top:${146 + i * 38}px;width:${[250, 200, 230][i]}px;height:14px;background:#cfc8e6"></div><div class="bar" style="right:32px;top:${146 + i * 38}px;width:54px;height:14px;background:#a89dcc"></div>`).join('')}<div class="abs" style="right:32px;bottom:26px;font-size:32px;font-weight:640">Unsigned</div>`),
    box(420, 220, 'background:#1d1a2b', `<div class="abs" style="left:0;top:0;width:420px;height:58px;border-radius:26px 26px 0 0;background:#6b3bff;text-align:center;line-height:58px;font-size:28px;font-weight:600">Thursday</div><div class="abs" style="left:30px;top:84px;font-size:44px;font-weight:580;letter-spacing:-.03em">2 PM, Allen?</div><div class="abs lab" style="left:30px;top:146px">Not confirmed</div>`),
    box(560, 150, 'background:#12241c;border-radius:12px', `<div class="abs" style="inset:0;border-radius:12px;background-image:linear-gradient(90deg,rgba(82,214,164,.25) 2px,transparent 2px),linear-gradient(rgba(82,214,164,.25) 2px,transparent 2px);background-size:186px 75px"></div><div class="abs mono" style="left:20px;top:18px;font-size:30px;color:#8fe8c4">Allen J</div><div class="abs mono" style="left:206px;top:18px;font-size:30px;color:#8fe8c4">14 Oak</div><div class="abs mono" style="left:392px;top:18px;font-size:30px;color:#ff9b9b">???</div><div class="abs mono" style="left:20px;top:93px;font-size:30px;color:#8fe8c4">Alan J.</div><div class="abs mono" style="left:206px;top:93px;font-size:30px;color:#8fe8c4">14 Oak</div>`),
    box(460, 180, 'background:#241d37', `${lab('Email')}<div class="abs" style="left:28px;top:62px;font-size:42px;font-weight:560;letter-spacing:-.03em">Re: Re: Re: quote</div><div class="bar" style="left:28px;top:132px;width:330px;height:14px;background:#4a4166"></div>`),
  ];
}

/* ───────── 2 · scattered information ───────── */
{
  const a = C('If you look at the average'), sc = C('scattered information.'), op = C('They lack'), ns = C('There\'s no structure'), z = C('They\'re using');
  const c0 = scene('b1', a - .1, sc + .2);
  const p = el(`<div class="panel" style="left:90px;top:206px;width:900px;height:640px;overflow:hidden"><svg class="abs" style="left:0;top:0" width="900" height="640" viewBox="0 0 900 640"><rect y="500" width="900" height="140" fill="#1f1a2e"/><g fill="#2f2850"><path d="M70 300 230 180 390 300v200H70z"/><path d="M520 330 660 226 800 330v170H520z"/></g><path d="M40 306 230 160 420 306" fill="none" stroke="#8a63ff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M494 336 660 210 826 336" fill="none" stroke="#5a3fd6" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><rect x="196" y="390" width="68" height="110" rx="8" fill="#120f1c"/><rect x="112" y="330" width="60" height="54" rx="8" fill="#ffd98a"/><rect x="288" y="330" width="60" height="54" rx="8" fill="#ffd98a"/><rect x="628" y="400" width="62" height="100" rx="8" fill="#120f1c"/><rect x="560" y="370" width="46" height="44" rx="7" fill="#4a3f74"/><rect x="714" y="370" width="46" height="44" rx="7" fill="#4a3f74"/><g class="van"><path d="M330 470h210l46 52h36a14 14 0 0 1 14 14v46H316V484a14 14 0 0 1 14-14z" fill="#e9e4fb"/><path d="M540 482l36 42h-46v-42z" fill="#5fa8d3"/><text x="350" y="536" font-family="ID" font-size="32" font-weight="650" fill="#5a23fc">SERVICE</text><circle cx="392" cy="584" r="30" fill="#0d0b15" stroke="#8d86a8" stroke-width="8"/><circle cx="556" cy="584" r="30" fill="#0d0b15" stroke="#8d86a8" stroke-width="8"/></g></svg><div class="abs pt" style="left:44px;top:36px;font-size:46px">Home service company</div></div>`, c0);
  rise(p, a - .05, { y: -220, d: .9 }); ft($('.van', p), { x: -760 }, { x: 0, duration: 1.3, ease: 'power3.out' }, a + .25);
  tl.to(HEAD, { y: 1100, duration: .5, ease: 'power3.in' }, sc - .55).set(HEAD, { visibility: 'hidden' }, sc);
  tl.to(p, { scale: .3, opacity: 0, filter: 'blur(14px)', duration: .34, ease: 'power3.in' }, sc - .3); S('whoosh', sc - .1, .9);
  const cam = scene('b2', sc - .1, z + .1), P = pieces(cam);
  P.forEach((q, i) => { const [x, y, r] = PLACES[i], t = sc - .04 + i * .085; gsap.set(q, { opacity: 0, zIndex: i });
    tl.fromTo(q, { opacity: 0, x: 540 - 200, y: 620, scale: .2, rotation: r * 9 }, { opacity: 1, x, y, scale: 1, rotation: r, duration: .75, ease: 'back.out(1.25)' }, t); S('pop', t + .1, .7);
    tl.to(q, { x: x + [-14, 16, -18, 14, -12, 16, 18][i], y: y + [-14, 12, 10, 16, -12, 12, -10][i], duration: ns - t - .8, ease: 'sine.inOut' }, t + .78);
    const o = chip(cam, 'no', 'No owner', `left:${x + [330, 60, 270, 190, 210, 350, 240][i]}px;top:${y - 26}px;background:#5b1f2b;color:#ffc2c2;z-index:20`); rise(o, C('operational control.') - .06 + i * .075, { y: 0, s: 1.6, d: .4, blur: 0 }); S('click', C('operational control.') + i * .075, .55);
    tl.to(o, { opacity: 0, y: 60, duration: .2 }, ns - .02 + i * .02);
    // no structure: everything lets go
    tl.to(q, { y: 1010 + [150, 60, 210, 0, 190, 250, 170][i] - 40, x: x + [60, -120, 150, -60, 190, -20, -70][i], rotation: r * [5, -4, 6, 5, -4, 5, 3][i], duration: .62, ease: 'power2.in' }, ns + .18 + i * .045); });
  S('dim', ns + .1, .8); S('impact', ns + .85, .4);
  const l = el(`<div class="h abs" style="left:0;width:1080px;top:420px;text-align:center;font-size:190px;line-height:.94">${split('No')}<br>${split('structure')}</div>`, cam); words(l, [C('no structure a') - .02, C('structure a lot') - .06], { y: -120 });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.04, duration: z - sc, ease: LIN }, sc); out(cam, z - .34, { d: .32 });
}

/* ───────── 3 · spreadsheets and slow processes ───────── */
{
  const a = C('They\'re using'), sp = C('spreadsheets,'), mp = C('many different'), sl = C('slows a lot'), z = C('For example,'), c1 = scene('b3', a - .1, mp + .1);
  const sheet = (x, y, r, name, seed) => { const q = el(`<div class="panel" style="left:${x}px;top:${y}px;width:860px;height:640px;overflow:hidden;background:#f6f4fc;border-radius:22px"><div class="abs" style="left:0;top:0;width:860px;height:70px;background:#1d6f4b;font-size:31px;font-weight:580;line-height:70px;padding-left:28px">${name}</div></div>`, c1);
    const R = [['Name', 'Phone', 'Status'], ['Allen', '01-4471', 'call back??'], ['Alan J', '#REF!', 'DONE'], ['Reyes', '', 'ask Mike'], ['Allen 2', '01-4417', 'old'], ['Cole', '#REF!', '???'], ['REYES', '01-3380', 'dup?']];
    R.forEach((row, i) => { const t = el(`<div class="abs" style="left:0;top:${70 + i * 82}px;width:860px;height:82px;border-bottom:2px solid #d9d3ec;background:${i ? 'transparent' : '#e7e2f6'}">${row.map((v, k) => `<div class="abs mono" style="left:${[0, 270, 560][k]}px;top:0;width:290px;height:82px;border-right:2px solid #d9d3ec;padding-left:24px;line-height:82px;font-size:33px;color:${/REF|\?/.test(v) ? '#d02f45' : '#2a2440'};${/REF|dup/.test(v) ? 'background:#ffe3e6' : ''};font-weight:${i ? 480 : 650}">${v}</div>`).join('')}</div>`, q); if (seed) rise(t, a + .12 + i * .07, { y: 20, d: .35, blur: 4 }); });
    gsap.set(q, { rotation: r }); return q; };
  const q1 = sheet(110, 330, 0, 'Customers_FINAL_v3.xlsx', 1); rise(q1, a - .02, { y: 240, d: .7 });
  [[60, 250, -7, 'Jobs 2026 (copy).xlsx'], [170, 470, 6, 'schedule_new2.xlsx']].forEach(([x, y, r, n], i) => { const q = sheet(x, y, r, n, 0), t = sp + .12 + i * .3; gsap.set(q, { opacity: 0 }); tl.fromTo(q, { opacity: 0, y: -900, rotation: r * 4 }, { opacity: 1, y: 0, rotation: r, duration: .42, ease: 'power3.out' }, t); S('pop', t + .12, 1); });
  S('typing', a + .1, .7); tl.fromTo(c1, { scale: 1 }, { scale: 1.04, duration: mp - a, ease: LIN }, a); out(c1, mp - .4);
  // the same detail goes round and round
  const c2 = scene('b4', mp - .35, sl + .1), S4 = [['Write it down', 540, 330], ['Type it in', 860, 680], ['Call to check', 540, 1030], ['Type it again', 220, 680]];
  const ring = el('<svg class="abs" style="left:0;top:0" width="1080" height="1920"><circle class="rg" cx="540" cy="680" r="345" fill="none" stroke="#4b3f78" stroke-width="10" stroke-dasharray="22 20"/><circle class="dot" cx="540" cy="335" r="26" fill="#fff"/></svg>', c2); ft($('.rg', ring), { opacity: 0 }, { opacity: 1, duration: .3 }, mp - .25);
  tl.fromTo($('.dot', ring), { rotation: 0, svgOrigin: '540 680' }, { rotation: 690, svgOrigin: '540 680', duration: sl - mp + .1, ease: 'none' }, mp - .1);
  S4.forEach(([t, x, y], i) => { const n = el(`<div class="panel" style="left:${x - 175}px;top:${y - 62}px;width:350px;height:124px;border-radius:32px;background:#2a2147;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:600;letter-spacing:-.03em">${t}</div>`, c2); rise(n, mp - .2 + i * .16, { y: 0, s: .5, d: .5, ease: 'back.out(1.7)' }); S('pop', mp - .15 + i * .16, .8); });
  const cc = el('<div class="h abs" style="left:0;width:1080px;top:610px;text-align:center;font-size:150px;line-height:1">0</div>', c2), ct = el('<div class="abs lab" style="left:0;width:1080px;top:606px;text-align:center;font-size:38px">by hand,<br>every time</div>', c2); cc.remove(); rise(ct, C('inefficient processes'), { y: 30 });
  S('ticks', mp + .3, .7); tl.fromTo(c2, { scale: .96 }, { scale: 1.03, duration: sl - mp, ease: LIN }, mp - .2); out(c2, sl - .34, { d: .32 });
  // the sales cycle crawls
  const c3 = scene('b5', sl - .25, z), d = el(`<div class="h abs" style="left:0;width:1080px;top:330px;text-align:center;font-size:260px;line-height:1">Day <span class="n">1</span></div>`, c3); rise(d, sl - .2, { y: 80 }); count($('.n', d), 1, 23, sl + .05, z - sl - .5, v => Math.round(v), 'power1.in');
  const tr = el('<div class="abs" style="left:110px;top:800px;width:860px;height:28px;border-radius:14px;background:#2b2440"><div class="f abs" style="left:0;top:0;width:860px;height:28px;border-radius:14px;background:linear-gradient(90deg,#5a23fc,#a792ff);transform-origin:0 50%"></div></div>', c3); rise(tr, sl - .1, { y: 60 }); ft($('.f', tr), { scaleX: .03 }, { scaleX: .66, duration: z - sl - .4, ease: 'power2.out' }, sl + .05);
  ['Lead', 'Estimate', 'Follow-up', 'Booked'].forEach((n, i) => { const x = 110 + i * 286.6, k = el(`<div class="abs" style="left:${x - 26}px;top:788px;width:52px;height:52px;border-radius:50%;background:${i < 2 ? '#fff' : '#2b2440'};box-shadow:0 0 0 6px #0d0b15"></div>`, c3), t = el(`<div class="abs" style="left:${x - 150}px;top:872px;width:300px;text-align:center;font-size:40px;font-weight:540;color:${i < 2 ? '#fff' : 'var(--dim)'}">${n}</div>`, c3); rise([k, t], sl + i * .08, { y: 40, d: .5 }); });
  S('ticks', sl + .1, 1); tag(sl + .1, z - .3); out(c3, z - .36, { d: .32 });
}

/* ───────── 4 · roofing: sent, then forgotten ───────── */
{
  const z = C('For example,'), t = C('think about'), es = C('estimates and'), nf = C('they simply just'), e = C('If you look at a cleaning');
  show(z - .3, 200); push(z - .2, t, 200, 1.07); S('whoosh', z - .1, .7);
  const l1 = line(split('Take a'), 236, 150), l2 = line(split('roofing company', 'lav'), 392, 132); words(l1, [z + .1, z + .22]); words(l2, [C('roofing company') - .08, C('company, think') - .08]);
  hideHead(t - .3); tl.set([l1, l2], { visibility: 'hidden' }, t + .1);
  const cam = scene('b6', t - .2, e + .05), hd = el(`<div class="h abs" style="left:90px;top:222px;font-size:104px">Estimates sent</div>`, cam), h2 = el(`<div class="h abs" style="left:90px;top:222px;font-size:104px;color:#ff9b9b">Never followed up</div>`, cam); rise(hd, t - .05, { y: 60 }); off(hd, nf - .1, { duration: .2 }); rise(h2, nf + .05, { y: 60 });
  const w = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d"></div>', cam), keepers = [9, 26, 40, 58];
  for (let i = 0; i < 70; i++) { const c = i % 7, r = i / 7 | 0, x = 90 + c * 131, y = 400 + r * 98, k = keepers.includes(i), t0 = t + .15 + (nf - t - .75) * Math.pow(i / 70, .7);
    const q = el(`<div class="abs" style="left:${x}px;top:${y}px;width:114px;height:84px;border-radius:14px;background:#ece7fa;overflow:hidden"><div class="bar" style="left:14px;top:14px;width:52px;height:12px;background:#5a23fc"></div><div class="bar" style="left:14px;top:38px;width:84px;height:8px;background:#b9b0d6"></div><div class="bar" style="left:14px;top:56px;width:62px;height:8px;background:#b9b0d6"></div><div class="d abs" style="inset:0;border-radius:14px;background:${k ? 'linear-gradient(180deg,#7ff0c6,#38bd8b)' : '#2a1a2b;box-shadow:inset 0 0 0 2px rgba(248,113,113,.4)'}">${k ? `<span style="position:absolute;left:39px;top:24px;width:36px;height:36px;display:block">${icon.check}</span>` : ''}</div></div>`, w);
    gsap.set(q, { opacity: 0 }); tl.fromTo(q, { opacity: 0, x: 540 - x, y: 1100, scale: .4, rotation: 30 - (i * 17 % 60) }, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: .55, ease: 'power3.out' }, t0); if (i % 5 === 0) S('pop', t0 + .2, .5);
    gsap.set($('.d', q), { opacity: 0 }); tl.to($('.d', q), { opacity: 1, duration: .16, ease: LIN }, nf + .1 + (k ? .2 : (c + r) * .055)); }
  S('dim', nf + .05, .9); tag(t + .3, e - .3); tl.fromTo(w, { rotationX: 14, y: 30 }, { rotationX: 0, y: 0, duration: nf - t, ease: 'sine.out' }, t); tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: e - t, ease: LIN }, t); out(cam, e - .34, { d: .32 });
}

/* ───────── 5 · cleaning: leads nobody calls ───────── */
{
  const a = C('If you look at a cleaning'), lk = C('look at how many'), db = C('sitting in their'), rd = C('don\'t redial'), z = C('And it\'s the same'), cam = scene('b7', a - .15, z + .05);
  const p = el('<div class="panel" style="left:90px;top:206px;width:900px;height:1150px;overflow:hidden;background:#161222"></div>', cam), li = el('<div class="abs" style="left:0;top:150px;width:900px;height:3000px"></div>', p);
  const N = ['A. Rivera', 'K. Osei', 'M. Allen', 'J. Cole', 'S. Patel', 'D. Nguyen', 'L. Brooks', 'T. Reyes', 'R. Kim', 'C. Walsh', 'E. Grant', 'B. Diaz', 'N. Shah', 'P. Ward', 'H. Lopez', 'G. Stone', 'I. Fox', 'V. Marsh', 'O. Lane', 'F. Hughes', 'W. Price', 'Y. Chen'], M = ['14 months ago', '9 months ago', '2 years ago', '11 months ago', '18 months ago', '7 months ago'];
  N.forEach((n, i) => el(`<div class="abs" style="left:36px;top:${i * 126}px;width:828px;height:112px;border-radius:26px;background:#211b32"><div class="av abs" style="left:22px;top:20px;width:72px;height:72px;font-size:28px;background:${['#5a3fd6', '#3f8f7a', '#a8653a', '#7a4a8f', '#3a6f9c'][i % 5]}">${n[0]}${n[3]}</div><div class="abs" style="left:120px;top:18px;font-size:39px;font-weight:560;letter-spacing:-.025em">${n}</div><div class="abs lab" style="left:120px;top:66px;font-size:28px">Asked for a quote</div><div class="abs" style="right:28px;top:0;line-height:112px;font-size:31px;color:#f0b45c">${M[i % 6]}</div></div>`, li));
  el('<div class="abs" style="left:0;top:0;width:900px;height:142px;background:#1f1a2e;border-bottom:1.5px solid rgba(154,136,252,.18)"><div class="abs h" style="left:44px;top:32px;font-size:66px">Old leads</div><div class="abs lab" style="right:44px;top:56px">Last contact</div></div>', p);
  // first seen over the head card
  tl.set(HEAD, { ...CARD, top: 980, height: 610, visibility: 'visible', opacity: 1, y: 700, scale: 1, filter: 'blur(0px)' }, a - .2).set(FT, { x: 0, y: -330, scale: .9 }, a - .2).set(['#shade', '#front'], { opacity: 0 }, a - .2).set('#vig', { opacity: .75 }, a - .2).to(HEAD, { y: 0, duration: .55, ease: 'power3.out' }, a - .12);
  rise(p, a - .1, { y: -260, d: .8 }); tl.set(p, { height: 730 }, a - .15).to(HEAD, { y: 1000, duration: .45, ease: 'power3.in' }, lk - .3).set(HEAD, { visibility: 'hidden' }, lk + .16).to(p, { height: 1150, duration: .6, ease: IO }, lk - .15); S('whoosh', lk, .6);
  tl.fromTo(li, { y: 0 }, { y: -60, duration: lk - a, ease: LIN }, a).to(li, { y: -1500, duration: rd - lk - .1, ease: 'power2.inOut' }, lk); S('ticks', lk + .4, 1); S('ticks', db + .5, .8);
  const b = el('<div class="abs" style="left:0;bottom:0;width:900px;height:330px;background:linear-gradient(180deg,rgba(22,18,34,0),#161222 30%)"></div>', p);
  const mk = (x, t, s) => el(`<div class="abs" style="left:${x}px;bottom:44px;width:396px;height:150px;border-radius:36px;background:linear-gradient(180deg,#7446ff,#4b16e3);box-shadow:inset 0 2px 0 rgba(255,255,255,.3)"><div class="abs" style="left:0;width:396px;top:24px;text-align:center;font-size:48px;font-weight:620;letter-spacing:-.03em">${t}</div><div class="abs" style="left:0;width:396px;top:88px;text-align:center;font-size:32px;opacity:.9">${s}</div></div>`, b);
  rise(b, rd - .45, { y: 260, d: .5, blur: 0 }); [[mk(44, 'Call again', '0 calls made'), C('redial or')], [mk(460, 'Reach out', '0 texts sent'), C('reactivate. And')]].forEach(([q, t]) => { tl.to(q, { filter: 'grayscale(1) brightness(.5)', duration: .16 }, t).fromTo(q, { x: 0 }, { keyframes: { x: [0, -12, 10, -6, 4, 0] }, duration: .35, ease: LIN }, t); S('click', t, 1.2); });
  tl.to(li, { opacity: .32, duration: .5 }, rd); tag(lk + .2, z - .3); out(cam, z - .34, { d: .32 });
}

/* ───────── 6 · the same pattern everywhere ───────── */
{
  const a = C('And it\'s the same'), ac = C('across most'), z = C('So implement'), cam = scene('b8', a - .1, z + .1), w = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>', cam);
  const T = ['Plumbing', 'HVAC', 'Painting', 'Electrical', 'Roofing', 'Cleaning', 'Pest control', 'Landscaping', 'Garage doors', 'Pool service', 'Auto repair', 'Moving', 'Fencing', 'Flooring', 'Tree service'];
  T.forEach((n, i) => { const c = i % 3, r = i / 3 | 0, q = el(`<div class="panel" style="left:${30 + c * 345}px;top:${210 + r * 236}px;width:330px;height:220px;border-radius:32px;background:#1c1630"><div class="abs" style="left:28px;top:26px;font-size:42px;font-weight:600;letter-spacing:-.035em">${n}</div>${Array.from({ length: 10 }, (_, k) => `<div class="abs dt" style="left:${28 + (k % 5) * 56}px;top:${100 + (k / 5 | 0) * 52}px;width:44px;height:40px;border-radius:12px;background:${k < 2 ? '#52d6a4' : '#5b2633'};${k < 2 ? '' : 'box-shadow:inset 0 0 0 1.5px rgba(248,113,113,.5)'}"></div>`).join('')}</div>`, w);
    const near = n === 'Roofing' || n === 'Cleaning', t0 = near ? a - .05 + (n === 'Cleaning' ? .12 : 0) : ac - .05 + (Math.abs(c - 1.4) + Math.abs(r - 1)) * .12; rise(q, t0, { y: near ? 90 : 0, s: near ? 1 : .6, d: .55 }); $$('.dt', q).forEach((d, k) => rise(d, t0 + .12 + k * .03, { y: 0, s: .3, d: .3, blur: 0 })); S('pop', t0 + .05, near ? 1 : .55); });
  const v = (x, y, s) => ({ x: 540 - x * s, y: 780 - y * s, scale: s });
  tl.fromTo(w, v(712, 556, 1.52), { ...v(712, 556, 1.6), duration: ac - a, ease: LIN }, a - .1).to(w, { ...v(540, 768, 1), duration: 1, ease: IO }, ac - .3).to(w, { ...v(540, 768, 1.02), duration: z - ac - .6, ease: LIN }, ac + .7); S('whoosh', ac, .8); tag(a + .2, z - .3);
}

/* ───────── 7 · one place ───────── */
const HIT = C('in one place');
{
  const a = C('So implement'), un = C('unique solution'), br = C('bring all of'), z = C('And one way'), cam = scene('b9', a - .15, HIT + .6);
  tl.to($('#b8 .cam'), { opacity: 0, scale: .85, filter: 'blur(16px)', duration: .3, ease: 'power2.in' }, a - .3);
  const P = pieces(cam); P.forEach((q, i) => { const [x, y, r] = PLACES[i]; gsap.set(q, { opacity: 0 }); tl.fromTo(q, { opacity: 0, x: x + (x > 400 ? 500 : -500), y, rotation: r * 3, scale: 1 }, { opacity: 1, x, y, rotation: r, duration: .6, ease: 'power3.out' }, a - .1 + i * .05);
    tl.to(q, { x: x + (540 - x - 200) * .12, y: y + (680 - y) * .12, duration: br - un, ease: 'sine.inOut' }, un - .05);
    tl.to(q, { x: 540 - [265, 160, 235, 200, 210, 280, 230][i], y: 690 - [98, 150, 79, 165, 110, 75, 90][i], scale: .12, rotation: r + 200, opacity: 0, duration: .62, ease: 'power3.in' }, br + .02 + i * .085); S('pop', br + .6 + i * .085, .5 + i * .06); });
  const core = el('<div class="abs" style="left:440px;top:590px;width:200px;height:200px;border-radius:56px;background:linear-gradient(180deg,#8a63ff,#5a23fc);box-shadow:inset 0 3px 0 rgba(255,255,255,.4),0 0 160px 30px rgba(110,70,255,.75)"></div>', cam); el(`<svg class="abs" style="left:62px;top:48px" width="76" height="102" viewBox="0 0 620 833"><path fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg>`, core);
  rise(core, un - .1, { y: 0, s: .2, d: .7, ease: 'back.out(1.8)' }); tl.to(core, { scale: 1.45, duration: HIT - br - .25, ease: 'power1.in' }, br + .15); S('riser', HIT - 1, .8); S('impact', HIT, .75);
  tl.fromTo('#flood', { clipPath: 'circle(0px at 50% 36%)' }, { clipPath: 'circle(2100px at 50% 36%)', duration: .6, ease: 'power2.out' }, HIT - .04);
  const o = el('<div class="abs" style="inset:0"></div>', $('#over')); gsap.set(o, { visibility: 'hidden' }); tl.set(o, { visibility: 'visible' }, HIT - .05).set(o, { visibility: 'hidden' }, z + .2);
  // one record, everything on it
  const rec = el(`<div class="abs" style="left:110px;top:640px;width:860px;height:620px;border-radius:44px;background:#fff;color:#1a1530;box-shadow:0 60px 120px -30px rgba(20,0,90,.7)"><div class="av abs" style="left:44px;top:44px;width:104px;height:104px;font-size:44px;background:#5a23fc;color:#fff">JA</div><div class="abs" style="left:180px;top:44px;font-size:56px;font-weight:640;letter-spacing:-.04em">J. Allen</div><div class="abs" style="left:180px;top:108px;font-size:34px;color:#6a6288">14 Oak St</div></div>`, o); rise(rec, HIT + .08, { y: 200, d: .7 });
  [['Estimate', 'Sent'], ['Last message', 'Answered'], ['Visit', 'Thursday, 2 PM'], ['Next step', 'Follow up Friday']].forEach(([k, v], i) => { const r = el(`<div class="abs" style="left:44px;top:${186 + i * 104}px;width:772px;height:104px;border-top:2px solid #e6e0f5;line-height:104px;font-size:39px;color:#6a6288">${k}<span class="abs" style="right:0;color:#1a1530;font-weight:600">${v}</span></div>`, rec); rise(r, HIT + .3 + i * .1, { y: 30, d: .4 }); S('click', HIT + .35 + i * .1, .5); });
  const t1 = el(`<div class="h abs" style="left:0;width:1080px;top:300px;text-align:center;font-size:206px">${split('One place')}</div>`, o); words(t1, [C('one place') - .08, C('one place') + .24], { y: 110 });
  if (!OWNERS) { const t2 = el(`<div class="h abs" style="left:0;width:1080px;top:300px;text-align:center;font-size:206px">${split('Fair price')}</div>`, o); off(t1, C('pretty fair') - .1, { duration: .24 }); words(t2, [C('fair price') - .08, C('price that') - .08], { y: 110 }); }
  tl.fromTo(o, { scale: 1 }, { scale: 1.04, duration: z - HIT, ease: LIN }, HIT); tl.to(o, { opacity: 0, y: -160, filter: 'blur(12px)', duration: .3, ease: 'power2.in' }, z - .3).fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .55, ease: IO, immediateRender: false }, z - .28); S('whoosh', z - .05, .8);
}

/* ───────── 8 · one at a time ───────── */
{
  const a = C('And one way'), on = C('one implementation'), z = OWNERS ? lastWord + .12 : C('Start with');
  show(a - .34, 210, .1); push(a - .2, on, 210, 1.05); push(on, z, 210, 1.1);
  const l0 = line(split('How I’d do it'), 300, 150); words(l0, [C('way I') - .05, C('I would') - .05, C('recommend going') - .05, C('going about') - .05].slice(0, 4)); off(l0, on - .26, { duration: .22 });
  const l1 = line(split('One implementation'), 236, 112), l2 = line(split('at a time', 'lav'), 370, 190); words(l1, [on - .06, C('implementation at') - .06]); words(l2, [C('at a time.') - .06, C('a time.') - .06, C('time.') - .06]); S('impact', C('time.') + .06, .45);
  hideHead(z - .3); tl.set([l0, l1, l2], { visibility: 'hidden' }, z + .1);
}

/* ───────── 9 · foot in the door, then up ───────── */
const LOGO = OWNERS ? HIT + 9.6 : lastWord + .42;
if (!OWNERS) {
  const a = C('Start with'), ft0 = C('foot in the'), go = C('go up and'), ups = [C('up and up'), C('up and up from'), C('up from there.')], end = LOGO;
  const c1 = scene('b10', a - .15, go + .2);
  const wall = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;perspective:1500px"></div>', c1);
  el('<div class="abs" style="left:-200px;top:1290px;width:1480px;height:8px;border-radius:4px;background:#3a2f63"></div>', wall);
  const glow = el('<div class="abs" style="left:290px;top:330px;width:500px;height:962px;background:linear-gradient(180deg,#fff,#e2d8ff 55%,#a98bff);border-radius:18px 18px 0 0"></div>', wall), beam = el('<div class="abs" style="left:90px;top:1296px;width:900px;height:420px;background:linear-gradient(180deg,rgba(195,182,254,.55),transparent);clip-path:polygon(22% 0,78% 0,100% 100%,0 100%)"></div>', wall);
  const door = el('<div class="abs" style="left:290px;top:330px;width:500px;height:962px;border-radius:18px 18px 0 0;background:linear-gradient(90deg,#3a2a80,#2a1f5c);box-shadow:inset 0 0 0 3px rgba(195,182,254,.35);transform-origin:0 50%"><div class="abs" style="left:56px;top:70px;width:388px;height:340px;border-radius:16px;box-shadow:inset 0 0 0 4px rgba(195,182,254,.28)"></div><div class="abs" style="left:56px;top:480px;width:388px;height:400px;border-radius:16px;box-shadow:inset 0 0 0 4px rgba(195,182,254,.28)"></div><div class="abs" style="right:28px;top:450px;width:34px;height:34px;border-radius:50%;background:#ffd98a"></div></div>', wall);
  rise(wall, a - .1, { y: 120, d: .6 }); ft([glow, beam], { opacity: 0 }, { opacity: 1, duration: .2, ease: LIN }, ft0 - .22);
  const b = el('<div class="btn abs" style="left:640px;top:1132px;width:330px;height:160px;border-radius:36px;font-size:50px;letter-spacing:-.03em;z-index:5">Small start</div>', wall); rise(b, C('small price') - .08, { x: 420, y: 0, d: .5 }); S('pop', C('small price'), 1);
  tl.fromTo(door, { rotationY: 0 }, { rotationY: -34, duration: .5, ease: 'power3.out' }, ft0 - .2).to(b, { x: -120, duration: .4, ease: 'power3.out' }, ft0 - .18).to(door, { rotationY: -78, duration: .8, ease: 'power2.inOut' }, C('the door,') + .1); S('impact', ft0 - .02, .5); S('whoosh', C('the door,') + .3, .8);
  tl.fromTo(wall, { scale: 1, transformOrigin: '50% 58%' }, { scale: 1.06, duration: C('and you kind') - a, ease: LIN }, a).to(b, { opacity: 0, x: 60, duration: .2 }, C('and you kind') - .08).to(wall, { scale: 5.2, duration: go - C('and you kind') + .05, ease: 'power3.in' }, C('and you kind') - .02); tl.to(c1, { opacity: 0, duration: .22, ease: LIN }, go - .1);
  // each "up" is one more step
  const c2 = scene('b11', go - .2, end + .3), w = el('<div class="abs" style="left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>', c2), T = ['Follow-up', 'Win back old leads', 'Scheduling', 'Reporting'];
  const pos = i => [60 + i * 330, 1180 - i * 330], at = [go - .1, ...ups.map(t => t - .08)];
  T.forEach((n, i) => { const [x, y] = pos(i), q = el(`<div class="abs" style="left:${x}px;top:${y}px;width:560px;height:1600px;border-radius:40px 40px 0 0;background:linear-gradient(180deg,${['#2b2152', '#3a2a78', '#4c34a6', '#6b3bff'][i]},rgba(43,33,82,.25) 34%);box-shadow:inset 0 3px 0 rgba(255,255,255,.3)"><div class="abs" style="left:40px;top:34px;font-size:34px;font-weight:560;color:#d5cbff">Step ${i + 1}</div><div class="abs" style="left:40px;top:80px;width:500px;font-size:56px;font-weight:640;letter-spacing:-.04em;line-height:1.05">${n}</div></div>`, w); q.style.zIndex = 9 - i; if (i) q.style.zIndex = 9 - i; gsap.set(q, { opacity: 0 }); tl.fromTo(q, { opacity: 0, y: 420 }, { opacity: 1, y: 0, duration: .5, ease: 'back.out(1.3)' }, at[i]); S(i ? 'impact' : 'pop', at[i] + .12, i ? .16 + i * .05 : .8); });
  const v = (i, s) => { const [x, y] = pos(i); return { x: 540 - (x + 280) * s, y: 760 - (y + 60) * s, scale: s }; };
  tl.fromTo(w, v(0, 1.25), { ...v(0, 1.2), duration: .2, ease: LIN }, go - .2); [1, 2, 3].forEach(i => tl.to(w, { ...v(i, 1.2 - i * .06), duration: .42, ease: 'power3.out' }, at[i] - .02)); tl.to(w, { x: 540 - 835 * .6, y: 800 - 790 * .6, scale: .6, duration: .8, ease: IO }, ups[2] + .3);
  tl.to(c2, { opacity: 0, scale: .92, filter: 'blur(14px)', duration: .28, ease: 'power2.in' }, end - .1);
}

/* ───────── 9, for owners · comment BUILD ───────── */
if (OWNERS) {
  const a = lastWord + .02, cam = scene('b13', a - .1, LOGO + .25), send = a + 1.55;
  const l1 = el(`<div class="h abs" style="left:0;width:1080px;top:236px;text-align:center;font-size:108px;color:#d6cdfb">${split('Comment')}</div>`, cam), l2 = el(`<div class="h abs" style="left:0;width:1080px;top:336px;text-align:center;font-size:300px;font-weight:660">BUILD</div>`, cam), l3 = el(`<div class="h abs" style="left:0;width:1080px;top:660px;text-align:center;font-size:84px">${split('for your free plan', 'lav')}</div>`, cam);
  words(l1, a + .02); gsap.set(l2, { opacity: 0 }); tl.fromTo(l2, { opacity: 0, scale: 2.2, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .34, ease: 'power3.in' }, a + .12); S('impact', a + .44, .6); words(l3, a + .6);
  const bar = el('<div class="panel" style="left:90px;top:850px;width:900px;height:150px;border-radius:75px;background:#1d1830"><div class="av abs" style="left:26px;top:27px;width:96px;height:96px;background:#4a4166;font-size:38px">You</div><div class="abs tx" style="left:154px;top:0;line-height:150px;font-size:56px;font-weight:600;letter-spacing:-.02em"></div><div class="btn abs go" style="right:24px;top:24px;width:102px;height:102px;border-radius:51px"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></div></div>', cam);
  rise(bar, a + .5, { y: 120, d: .6 }); type($('.tx', bar), 'BUILD', a + .95, .42); S('typing', a + .95, .6); tl.to($('.go', bar), { scale: .86, duration: .08, ease: LIN }, send - .04).to($('.go', bar), { scale: 1, duration: .25 }, send + .05); S('click', send, 1.2);
  // what they get: the same three verdicts as the plan page
  [['Build', 'linear-gradient(180deg,#8a63ff,#5a23fc)', '#fff', 'What’s worth building'], ['Buy', '#52d6a4', '#07291c', 'What a ready tool can do'], ['Skip', '#3a3450', '#e6e0f7', 'What to leave alone']].forEach(([v, bg, fg, t], i) => { const q = el(`<div class="panel" style="left:90px;top:${1040 + i * 150}px;width:900px;height:134px;border-radius:38px;background:#1a1530"><div class="abs" style="left:26px;top:27px;width:168px;height:80px;border-radius:24px;background:${bg};color:${fg};text-align:center;line-height:80px;font-size:43px;font-weight:660;letter-spacing:-.03em">${v}</div><div class="abs" style="left:226px;top:0;line-height:134px;font-size:47px;font-weight:540;letter-spacing:-.03em">${t}</div></div>`, cam); rise(q, send + .22 + i * .15, { y: 90, s: .94, d: .5 }); S('pop', send + .27 + i * .15, 1); });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.025, duration: LOGO - a, ease: LIN }, a); tl.to(cam, { opacity: 0, scale: .92, filter: 'blur(14px)', duration: .28, ease: 'power2.in' }, LOGO - .16);
}

/* ───────── 10 · logo ───────── */
{
  const end = LOGO;
  const e = scene('b12', end, DURATION + 1);
  const cr = el(`<svg class="abs" style="left:415px;top:540px" width="250" height="336" viewBox="0 0 620 833"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9a88fc"/></linearGradient></defs><path fill="url(#cg)" fill-rule="evenodd" d="${crestPath}"/></svg>`, e); rise(cr, end, { y: 60, d: .7 });
  const wm = el('<div class="abs" style="left:140px;top:930px;width:800px;height:138px"><img src="assets/wordmark.png" style="width:800px"></div>', e); rise(wm, end + .1, { y: 50, d: .7 }); S('impact', end + .1, .28);
  tl.fromTo(e, { scale: 1 }, { scale: 1.04, duration: DURATION - end, ease: LIN }, end); tl.to('#black', { opacity: 1, duration: .35, ease: LIN }, DURATION - .35);
}
const HIDE = [[C('one implementation') - .05, lastWord + (OWNERS ? 9 : 0)]];
if (!OWNERS) HIDE[0][1] = C('Start with') - .04;

/* ───────── captions ───────── */
{
  const hide = HIDE;
  const G = []; let g = [];
  cues.forEach((c, i) => { g.push(c); const L = g.map(x => x[0]).join(' ').length, n = cues[i + 1]; if (!n || /[.,]$/.test(c[0]) && L > 3 || L > 15 && !(/[.,]$/.test(n[0]) && L + n[0].length < 23) || n[1] - c[1] > .75 || hide.some(([a, b]) => c[1] < a && n[1] >= a || c[1] < b && n[1] >= b)) { G.push(g); g = []; } });
  G.forEach((g, i) => { const a = g[0][1] - .06, b = Math.min(G[i + 1] ? G[i + 1][0][1] - .06 : lastWord + .02, g.at(-1)[1] + 1.1); if (hide.some(([x, y]) => g[0][1] >= x && g[0][1] < y)) return;
    const d = el(`<div class="cp">${g.map(w => `<span>${w[0].replace("'", '’')}</span>`).join('')}</div>`, $('#cap')); tl.set(d, { visibility: 'visible' }, a).set(d, { visibility: 'hidden' }, Math.min(b, ...hide.map(h => h[0]).filter(x => x > a))); tl.fromTo(d, { y: 16 }, { y: 0, duration: .2 }, a);
    $$('span', d).forEach((s, k) => tl.fromTo(s, { color: 'rgba(255,255,255,.4)' }, { color: '#fff', duration: .1, ease: LIN }, g[k][1] - .05)); });
}

await Promise.all(['500 40px ID', '500 40px GM'].map(f => document.fonts.load(f))); await document.fonts.ready;
await Promise.all([...document.images].map(i => i.decode()));
window.sfx = { duration: DURATION, marks: { hit: HIT, lastWord, logo: LOGO }, cues: sfx };
window.seek = async t => { tl.time(t); await footage(t); };
await window.seek(0); window.ready = true;
