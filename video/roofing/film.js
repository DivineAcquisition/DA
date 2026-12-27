import { CUT, cues, C, CE, tl, root, el, scene, ft, rise, split, say, out, count, type, cursor, icon, crestPath } from './lib.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const V = CUT !== 'vsl', [SW, SH] = { vsl: [1920, 1080], reel: [1080, 1920], feed: [1080, 1350] }[CUT];
document.body.className = V ? `vert ${CUT}` : 'wide';
const lastWord = cues[cues.length - 1][2]; export const DURATION = Math.ceil(lastWord + 2.2);
const sfx = [], S = (n, t, g = 1) => sfx.push([n, +t.toFixed(3), g]);
const LIN = 'none', IO = 'power3.inOut', IO2 = 'power2.inOut';

tl.fromTo('#bg .grid', { x: 0, y: 0 }, { x: -96, y: -96, duration: DURATION, ease: LIN }, 0);
const mood = (a, b, at, d = 1) => { tl.to('.g1', { opacity: a, duration: d, ease: IO2 }, at); tl.to('.g2', { opacity: b, duration: d, ease: IO2 }, at); };
const tag = (a, b) => tl.to('#tag', { opacity: 1, duration: .35 }, a).to('#tag', { opacity: 0, duration: .25 }, b);

/* ───────── layout: a 960 x 780 picture. Beside large type when wide, above the captions when tall ───────── */
const AT = { vsl: [860, 150, 1], reel: [60, 318, 1], feed: [36, 112, 1.05] }[CUT];
const MID = { vsl: 540, reel: 690, feed: 522 }[CUT];                        // optical centre for full-width type
function pic(id, a, b, o = {}) {
  const cam = scene(id, a - .3, b + .05), bx = el(`<div class="bx" style="left:${AT[0]}px;top:${AT[1]}px"></div>`, cam); gsap.set(bx, { scale: AT[2] });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.035, duration: b - a + .3, ease: LIN }, a - .3);
  if (!o.noWhoosh) S('whoosh', a - .5, .4); out(cam, b - .38, { d: .36 }); return [cam, bx];
}
/** Large type on the left of the wide film. The tall films say it in captions instead. */
function side(cam, lines, size = 104) {
  if (V) return; const h = el(`<div class="abs h" style="left:110px;top:0;width:720px;height:1080px;display:flex;flex-direction:column;justify-content:center;gap:14px;font-size:${size}px"></div>`, cam);
  lines.forEach(([t, at, c]) => { const l = el(`<div style="${c ? `color:${c}` : ''}">${split(t)}</div>`, h); $$('.w', l).forEach((w, i) => rise(w, at - .1 + i * .11, { y: 60, d: .7 })); });
}
/** One centred statement. */
function words(id, a, b, html, phrase, size, o = {}) {
  const cam = scene(id, a - .2, b + .05), h = el(`<div class="h abs" style="left:${V ? 50 : 100}px;right:${V ? 50 : 100}px;top:${MID}px;text-align:center;font-size:${V ? size * .62 : size}px"><div>${html}</div></div>`, cam); gsap.set(h.firstElementChild, { yPercent: -50 });
  say(h, phrase, a - .1, { y: 80 }); tl.fromTo(cam, { scale: 1 }, { scale: 1.06, duration: b - a, ease: LIN }, a - .2); if (!o.hold) out(cam, b - .36, { d: .34 }); return cam;
}
const house = (w, col = '#4a3f74', body = '#2b2440') => `<div class="hs" style="width:${w}px;height:${w * .9}px"><svg viewBox="0 0 100 90"><rect class="bd" x="16" y="40" width="68" height="46" rx="5" fill="${body}"/><rect class="wn" x="42" y="56" width="16" height="30" rx="3" fill="rgba(255,255,255,.10)"/><path class="rf" d="M50 5 97 45q3 5-3 5H6q-6 0-3-5Z" fill="${col}"/></svg></div>`;
const tick = s => `<div class="ck" style="width:${s}px;height:${s}px">${icon.check.replace('#fff', '#0b3324').replace('<svg', `<svg width="${s * .56}" height="${s * .56}"`)}</div>`;
/** Stacked rows, each arriving on its phrase. art is drawn in the left 210 px. */
function rows(bx, list, o = {}) {
  const n = list.length, gap = 24, h = o.h || (780 - gap * (n - 1)) / n, y0 = (780 - n * h - gap * (n - 1)) / 2;
  return list.map(([t, at, art, sub], i) => {
    const q = el(`<div class="rw" style="top:${y0 + i * (h + gap)}px;height:${h}px"><div class="hl abs" style="inset:0;border-radius:32px;background:linear-gradient(180deg,#7446ff,#5a23fc 60%,#4b16e3);opacity:0"></div><div class="ar abs" style="left:0;top:0;width:210px;height:${h}px;display:flex;align-items:center;justify-content:center">${art || ''}</div><div class="rt" style="left:${art ? 226 : 56}px;right:40px;top:50%;transform:translateY(-50%);font-size:${o.size || 60}px">${t}${sub ? `<div class="soft" style="font-size:38px;font-weight:480;margin-top:12px;letter-spacing:-.02em">${sub}</div>` : ''}</div></div>`, bx);
    rise(q, at - .14, { y: 70, d: .75 }); S('pop', at, .55); if (i < n - 1 && !o.keep) tl.to(q, { opacity: .5, duration: .45, ease: IO2 }, list[i + 1][1] - .1); return q;
  });
}
const pop = (n, at) => { gsap.set(n, { scale: 0 }); ft(n, { scale: 0 }, { scale: 1, duration: .45, ease: 'back.out(2.2)' }, at); };

/* ───────── the street: one house per estimate ───────── */
const SIGNED = new Set([2, 7, 13, 17, 20, 27, 30, 36, 39, 44]), LEFT = new Set([4, 11, 15, 22, 25, 33, 37, 42]);
function street(bx, t0, t1) {
  const hs = []; for (let i = 0; i < 48; i++) { const c = i % 8, r = i / 8 | 0, d = el(house(96), bx); d.style.left = c * 121 + 8 + 'px'; d.style.top = 92 + r * 114 + 'px'; hs.push(d);
    if (t0 < 0) continue; gsap.set(d, { opacity: 0 }); tl.fromTo(d, { opacity: 0, y: 50, scale: .4 }, { opacity: 1, y: 0, scale: 1, duration: .55, ease: 'back.out(1.6)' }, t0 + (c + r) * (t1 - t0) / 12); }
  if (t0 >= 0) S('ticks', t0 + .2, .5); return hs;
}
const roof = (h, c, at, d = .35) => tl.to($('.rf', h), { fill: c, duration: d }, at);
{
  const a = V ? .3 : C('How many roofing'), q = C('How many roofing'), n9 = C('last 90 days'), nv = C('never turned'), sc = C('signed contracts'), end = C(V ? 'At Divine' : 'Some homeowners chose');
  const [cam, bx] = pic('st', a, end, { noWhoosh: V });
  const hd = el('<div class="rt" style="left:8px;top:8px;font-size:50px">Estimates, last 90 days</div>', bx), un = el('<div class="rt" style="right:8px;top:8px;font-size:50px;color:#f0b45c">Not signed</div>', bx);
  if (!V) rise(hd, n9 - .1, { y: 24 }); rise(un, nv, { y: 24 });
  const hs = V ? street(bx, -1) : street(bx, q + .1, n9 + .5);     // the ad opens on a full picture
  if (V) { hs.forEach(h => { gsap.set($('.rf', h), { fill: '#8f74ff' }); gsap.set($('.bd', h), { fill: '#3b3163' }); }); gsap.set(['#st', hd], { visibility: 'visible', opacity: 1 });          // frame 0 is the still people see first
    hs.forEach((h, i) => tl.fromTo(h, { scale: 1 }, { keyframes: { scale: [1, 1.14, 1] }, duration: .5, ease: IO2 }, .25 + ((i % 8) + (i / 8 | 0)) * .11)); S('ticks', .3, .45); }
  side(cam, [['How many', q], ['never turned', nv], ['into contracts?', C('into signed'), '#b59aff']], 100);
  hs.forEach((h, i) => { if (SIGNED.has(i)) { roof(h, V ? '#ffffff' : '#8a63ff', nv - .25); tl.to(h, { opacity: 0, y: -40, scale: .7, duration: .5, ease: 'power2.in' }, sc + .1 + (i % 7) * .04); } else roof(h, '#c98a3a', sc + (i % 8) * .03); });
  S('dim', sc + .1, .5);
  if (V) { const sm = C('Some of those'), lk = C('still be looking');
    hs.forEach((h, i) => { if (SIGNED.has(i)) return; if (LEFT.has(i)) { const t = lk - .1 + [...LEFT].indexOf(i) * .07; roof(h, '#52d6a4', t); tl.to($('.wn', h), { fill: '#d8fff0', duration: .3 }, t); tl.to(h, { scale: 1.16, duration: .4, ease: 'back.out(2)' }, t); } else tl.to(h, { opacity: .32, duration: .5, ease: IO2 }, lk - .1); });
    const st = el('<div class="rt" style="right:8px;top:8px;font-size:50px;color:#7ff0c6">Could still be looking</div>', bx); tl.to(un, { opacity: 0, duration: .2 }, sm); rise(st, lk, { y: 24 }); S('chime', lk + .1, .5); }
  mood(.7, .8, a, .8); tag(V ? 1 : n9, end - .4);
}

if (!V) {
  /* the viewer's own question */
  const a = .2, q = C('you want to'), rv = C('generate more revenue'), end = C('So let me ask'), cam = scene('s1', 0, end + .05);
  const p = el(`<div class="panel" style="left:210px;top:440px;width:1500px;height:176px;border-radius:44px"><div class="abs" style="left:56px;top:0;line-height:176px;font-size:56px;font-weight:480;letter-spacing:-.03em;white-space:pre"><span class="t1"></span><span class="t2" style="color:#b59aff"></span><span class="t3"></span><span class="caret"></span></div><div class="btn abs" style="right:36px;top:36px;width:104px;height:104px;border-radius:32px">${icon.up}</div></div>`, cam);
  ft(p, { opacity: 0 }, { opacity: 1, duration: .5 }, .05); tl.fromTo(cam, { scale: 1.7, x: 420 }, { scale: 1.06, x: 0, duration: q - .5, ease: IO2 }, .1);
  type($('.t1', p), 'How could ', .8, .7); type($('.t2', p), 'AI', C('implementing AI') + .5, .15); type($('.t3', p), ' bring my roofing company more revenue?', C('into your roofing'), 2); S('typing', .8, .5);
  for (let t = 0; t < end; t += .5) tl.set($('.caret', p), { opacity: t % 1 ? 0 : 1 }, t); tl.to(p, { y: -210, scale: .86, duration: .9, ease: IO }, q - .1); S('whoosh', q - .2, .4);
  const row = el('<div class="abs" style="left:0;top:560px;width:1920px;height:240px"></div>', cam);
  for (let i = 0; i < 9; i++) { const h = el(house(150, i > 5 ? '#4a3f74' : '#4a3f74'), row); h.style.left = 210 + i * 170 + 'px'; h.style.top = '0px'; rise(h, q + .1 + i * .07, { y: 70, d: .7 }); roof(h, '#8a63ff', rv - .5 + i * .1); }
  S('chime', rv, .4); out(cam, end - .38, { d: .36 });
  words('s2', end, C('How many roofing'), split('So let me ask you something.'), 'So let me ask you something.', 150);
}
if (!V) {
  /* where they went, and which are left */
  const a = C('Some homeowners chose'), b = C('Some delayed'), c = C('Others may still'), end = C('But how do you'); const [cam, bx] = pic('wh', a, end);
  const R = [['Chose another contractor', a, '#7a4450'], ['Delayed the project', b, '#c98a3a'], ['Still considering', c, '#52d6a4']];
  rows(bx, R.map(([t, at, col]) => [t, at, house(150, col)])); side(cam, [['Unsold', a + .2], ['isn’t always', b + .1], ['gone.', c + .2, '#7ff0c6']], 118); S('chime', c + .3, .45);
  const e2 = C('At Divine'), [c2, b2] = pic('wq', end, e2); const at = C('which opportunities');
  for (let i = 0; i < 24; i++) { const h = el(house(130), b2); h.style.left = (i % 6) * 160 + 14 + 'px'; h.style.top = 40 + (i / 6 | 0) * 180 + 'px'; rise(h, end - .05 + ((i % 6) + (i / 6 | 0)) * .05, { y: 40, d: .55 }); const m = el('<div class="abs h" style="left:0;right:0;top:44px;text-align:center;font-size:62px">?</div>', h); rise(m, at + (i % 5) * .06, { y: 14, d: .4 });
    [0, 1, 2].forEach(k => { const t = at + .5 + k * .75 + ((i * 7 + k * 5) % 11) * .06; if ((i * 5 + k * 3) % 4 === 0) { roof(h, '#8a63ff', t, .12); roof(h, '#4a3f74', t + .3, .4); } }); }
  side(c2, [['Which ones', at], ['are still', C('are still available')], ['available?', C('still available') + .2, '#b59aff']], 118); mood(.3, .4, end, 1); tl.to('.g1', { opacity: .1, duration: .8 }, e2 - .9);
}

/* ───────── the firm ───────── */
const HIT = C('At Divine') - .5, OFF = V ? C('that analyze') - .1 : C('Imagine having') - .35;
{
  S('riser', HIT, .6); S('impact', HIT, .7); const R = Math.hypot(SW, SH) / 2 + 60, cy = V ? MID : 540;
  tl.fromTo('#flood', { clipPath: `circle(0px at 50% ${cy}px)` }, { clipPath: `circle(${R + 500}px at 50% ${cy}px)`, duration: .75, ease: 'power3.out' }, HIT);
  tl.fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .75, ease: IO, immediateRender: false }, OFF - .2);
  const o = el('<div class="abs" style="inset:0;visibility:hidden"><div class="cam"></div></div>', $('#over')), cam = o.firstElementChild; tl.set(o, { visibility: 'visible' }, HIT).set(o, { visibility: 'hidden' }, OFF + .35);
  const L = el(`<div class="abs" style="left:${SW / 2 - 400}px;top:${cy - 330}px;width:800px;height:620px"><svg class="abs" style="left:240px;top:0" width="320" height="430" viewBox="0 0 620 833"><path class="ln" pathLength="100" stroke-dasharray="100 100" d="${crestPath}" fill="none" stroke="#fff" stroke-width="7"/><path class="fl" fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg><img class="abs" src="assets/wordmark.png" style="left:0;top:462px;width:800px"></div>`, cam);
  ft($('.ln', L), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: .9, ease: IO2 }, HIT + .05); gsap.set($('.fl', L), { opacity: 0 }); ft($('.fl', L), { opacity: 0 }, { opacity: 1, duration: .45 }, HIT + .6); rise($('img', L), HIT + .25, { y: 50 });
  const eng = C('we engineer custom'); tl.to(L, { scale: .5, y: V ? -210 : -300, duration: .85, ease: IO }, eng - .3);
  const h = el(`<div class="h abs" style="left:40px;right:40px;top:${cy - (V ? 60 : 110)}px;text-align:center;font-size:${V ? 128 : 170}px">${split('Custom AI')}<br><span style="opacity:.8">${split('for roofers')}</span></div>`, cam);
  $$('.w', h).forEach((w, i) => rise(w, [C('custom AI'), C('AI systems'), C('systems', eng) + .15, C('systems', eng) + .3][i] - .1, { y: 70, d: .7 }));
  if (!V) { const f = C('identify and recover'); tl.to(h, { opacity: 0, y: -80, filter: 'blur(12px)', duration: .35, ease: 'power2.in' }, f - .4); const h2 = el(`<div class="h abs" style="left:0;width:1920px;top:430px;text-align:center;font-size:190px"><span class="w">Identify.</span> <span class="w">Recover.</span></div>`, cam); rise($$('.w', h2)[0], f - .05, { y: 80 }); rise($$('.w', h2)[1], C('recover those') - .05, { y: 80 }); }
  tl.fromTo(cam, { scale: 1 }, { scale: 1.05, duration: OFF - HIT, ease: LIN }, HIT); tl.to(cam, { opacity: 0, y: -100, duration: .3, ease: 'power2.in' }, OFF - .25); mood(1, 1, OFF - .2, .6);
}

/* ───────── the system at work ───────── */
{
  const a = V ? C('that analyze') : C('Imagine having'), t1 = V ? C('analyze outstanding') : C('continuously reviews'), t2 = V ? C('identify potential') : C('analyzes previous'), t3 = V ? C('and help your') : C('identifies which'), end = V ? C('Imagine recovering') : C('It can prepare');
  const [cam, bx] = pic('ap', a, end, { noWhoosh: 1 }), p = el('<div class="panel" style="left:0;top:0;width:960px;height:780px;border-radius:36px;background:#110f19;overflow:hidden"><div class="rt" style="left:36px;top:30px;font-size:46px">Outstanding estimates</div></div>', bx); rise(p, a - .2, { y: 90, d: .9 });
  const R = [['18 Alder Lane', '$14,800', 'Asked about financing', 1], ['204 Finch Court', '$16,200', 'Went with someone else', 0], ['7 Marlow Drive', '$15,400', 'Wanted to wait until spring', 1], ['61 Birch Road', '$13,900', 'No longer needs it', 0], ['33 Holly Street', '$17,100', 'Opened the estimate 3 times', 1]], rank = [0, 3, 2, 4, 1];
  R.forEach(([n, v, why, hot], i) => { const q = el(`<div class="abs" style="left:24px;top:108px;width:912px;height:118px;border-radius:24px;background:#1d1829"><div class="gl abs" style="inset:0;border-radius:24px;background:#1c3a34;box-shadow:inset 0 0 0 2.5px rgba(82,214,164,.75);opacity:0"></div><div class="abs" style="left:20px;top:22px">${house(82, '#6b56b8').replace('class="hs"', 'class="hs" data-h')}</div><div class="rt" style="left:124px;top:20px;font-size:42px">${n}</div><div class="wy abs" style="left:124px;top:70px;font-size:32px;color:#c3b6fe">${why}</div><div class="sk abs" style="left:124px;top:78px;width:320px;height:18px;border-radius:9px;background:#2f2845"></div><div class="vl rt" style="right:28px;top:36px;font-size:42px;font-variant-numeric:tabular-nums">${v}</div><div class="cb rt" style="right:28px;top:36px;font-size:40px;color:#7ff0c6">Call back</div></div>`, p);
    const y = i * 131; gsap.set([$('.wy', q), $('.cb', q)], { opacity: 0 }); gsap.set(q, { y }); ft(q, { opacity: 0, y: y + 40 }, { opacity: 1, y, duration: .6 }, a + .02 + i * .07);
    tl.to(q, { backgroundColor: '#3a2a78', duration: .1, ease: LIN }, t1 + .1 + i * .16).to(q, { backgroundColor: '#1d1829', duration: .45, ease: 'power1.out' }, t1 + .28 + i * .16);
    ft($('.wy', q), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: .45 }, t2 + .1 + i * .15); tl.to($('.sk', q), { opacity: 0, duration: .15 }, t2 + .1 + i * .15);
    tl.to(q, { y: rank[i] * 131, duration: .8, ease: IO }, t3 + .1); if (hot) { ft($('.gl', q), { opacity: 0 }, { opacity: 1, duration: .4 }, t3 + .65 + rank[i] * .1); roof(q, '#52d6a4', t3 + .65 + rank[i] * .1); tl.to($('.vl', q), { opacity: 0, duration: .15 }, t3 + .65 + rank[i] * .1); ft($('.cb', q), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .4 }, t3 + .7 + rank[i] * .1); S('chime', t3 + .7 + rank[i] * .1, .26); } else tl.to(q, { opacity: .34, duration: .5 }, t3 + .6); });
  if (V) { const r = C('reengage interested'), n = el('<div class="rw" style="left:30px;top:540px;width:900px;height:190px;background:#2a2440;box-shadow:inset 0 0 0 2px rgba(154,136,252,.6),0 40px 120px 10px #000"><div class="av abs" style="left:34px;top:43px;width:104px;height:104px;background:#7c55ff;font-size:42px">DR</div><div class="rt" style="left:172px;top:38px;font-size:36px;color:#aaa4c4">18 Alder Lane</div><div class="rt" style="left:172px;top:88px;font-size:52px">Yes, still interested.</div></div>', bx); rise(n, r, { y: 120, d: .7 }); S('chime', r + .1, .6); }
  side(cam, [['Reviews.', t1 + .5], ['Analyzes.', t2], ['Identifies.', t3, '#7ff0c6']], 132); tag(a + .8, end - .4);
}
if (!V) {
  const a = C('It can prepare'), b = C('coordinate inspections'), c = C('and notify your'), rn = C('renewed interest'), end = C('And here\'s why'), [cam, bx] = pic('ac', a, end);
  const m = el('<div class="rw" style="top:0;height:262px;background:#1d1829"><div class="rt soft" style="left:44px;top:30px;font-size:34px">Follow-up to Dana, 18 Alder Lane</div><div class="abs" style="left:36px;top:88px;width:888px;height:140px;border-radius:30px 30px 30px 8px;background:#5a23fc;padding:24px 34px;font-size:40px;line-height:1.24;font-weight:500;letter-spacing:-.02em"><span class="t"></span></div></div>', bx); rise(m, a + .1, { y: 80 }); type($('.t', m), 'Hi Dana, you asked about financing. Want to go over two options?', C('personalized follow-ups') - .1, 1.5); S('typing', C('personalized follow-ups') - .1, .4);
  const i1 = el(`<div class="rw" style="top:286px;height:222px"><div class="abs" style="left:40px;top:40px;width:142px;height:142px;border-radius:28px;background:#2b2440;overflow:hidden"><div style="height:42px;background:#7446ff"></div><div class="h" style="text-align:center;font-size:74px;margin-top:6px">14</div></div><div class="rt" style="left:222px;top:56px;font-size:52px">Roof inspection</div><div class="rt soft" style="left:222px;top:122px;font-size:40px;font-weight:480">Thursday, 10:00 am</div><div class="abs k" style="right:126px;top:68px;width:0">${tick(86)}</div></div>`, bx); rise(i1, b - .1, { y: 70 }); pop($('.k', i1), b + .55); S('pop', b, .6);
  const n = el('<div class="rw" style="top:532px;height:248px;background:linear-gradient(180deg,#1f3a35,#182b2a);box-shadow:inset 0 0 0 2.5px rgba(82,214,164,.65)"><div class="av abs" style="left:40px;top:62px;width:124px;height:124px;background:#52d6a4;color:#0b1a15;font-size:48px">DR</div><div class="rt" style="left:204px;top:50px;font-size:38px;color:#a9dccb">Alert to your sales rep</div><div class="rt ms" style="left:204px;top:110px;font-size:56px">“Yes, still interested.”</div></div>', bx); rise(n, c - .05, { y: 80 }); gsap.set($('.ms', n), { opacity: 0 }); ft($('.ms', n), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .5 }, rn - .15); S('chime', rn - .1, .6);
  side(cam, [['Prepares.', C('prepare personalized')], ['Coordinates.', b], ['Notifies.', c, '#7ff0c6']], 124); tag(a + .8, end - .4);
  words('wm', end, C('If your average'), `${split('Here’s why that')}<br>${split('matters financially.')}`, 'here\'s why that matters financially.', 170);
}

/* ───────── the math ───────── */
const MONEY = C('$9,000') - .12;
{
  const a = V ? C('Imagine recovering') : C('If your average'), k = C('$15,000'), g = C('30%'), two = C('just 2 additional'), end = MONEY, [cam, bx] = pic('mt', a, end);
  const big = t => `<div class="h" style="font-size:88px;color:#b59aff">${t}</div>`, H2 = `<div style="position:relative;width:170px;height:90px"><div class="abs" style="left:0;top:4px">${house(82, '#52d6a4')}</div><div class="abs" style="left:88px;top:4px">${house(82, '#52d6a4')}</div></div>`;
  const X = { k: ['$15,000 average contract', k], g: ['30% gross margin', g], t: ['2 additional projects', two] };
  const art = { k: `<div class="h" style="font-size:96px;color:#b59aff">$</div>`, g: `<div class="h" style="font-size:96px;color:#b59aff">%</div>`, t: H2 };
  rows(bx, (V ? ['t', 'k', 'g'] : ['k', 'g', 't']).map(n => [V && n === 'k' ? '$15,000 each' : X[n][0], X[n][1], art[n]]), { size: 66 });
  side(cam, V ? [] : [['The math on', a], ['just 2', two], ['more roofs.', C('additional projects'), '#7ff0c6']], 124); tag(a + .3, C(V ? 'We examine your' : 'You might be') - .4);
  const e2 = C(V ? 'We examine your' : 'You might be'), gp = C('gross profit', MONEY), bf = C(V ? 'before system costs' : 'before system expenses');
  S('riser', MONEY, .3); S('impact', MONEY, .24); S('ticks', MONEY, .3);
  tl.fromTo('#flood', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .5, ease: 'expo.out', immediateRender: false }, MONEY - .1).fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .65, ease: IO, immediateRender: false }, e2 - .42);
  const o = el('<div class="abs" style="inset:0;visibility:hidden"><div class="cam"></div></div>', $('#over')), c2 = o.firstElementChild; tl.set(o, { visibility: 'visible' }, MONEY - .1).set(o, { visibility: 'hidden' }, e2 + .1);
  const f = V ? 1 : 1.42, w = el(`<div class="abs h" style="left:0;width:${SW}px;top:${MID}px;text-align:center"><div class="in"><div class="x1" style="font-size:${64 * f}px">A potential</div><div class="x2" style="font-size:${268 * f}px;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums"><span class="n">$0</span></div><div class="x3" style="font-size:${64 * f}px;margin-top:${14 * f}px">in ${V ? 'additional ' : ''}gross profit</div><div class="x4" style="font-size:${44 * f}px;font-weight:500;margin-top:${22 * f}px;letter-spacing:-.025em">Before system ${V ? 'costs' : 'expenses'}</div><div class="x5" style="font-size:${34 * f}px;font-weight:480;margin-top:${26 * f}px;letter-spacing:-.02em;opacity:.9">2 × $15,000 × 30%</div></div></div>`, c2); gsap.set($('.in', w), { yPercent: -50 });
  rise($('.x1', w), MONEY - .05); rise($('.x2', w), MONEY, { y: 90 }); count($('.n', w), 0, 9000, MONEY, .9, v => '$' + (Math.round(v / 100) * 100).toLocaleString('en-US')); rise($('.x3', w), gp - .3); rise($('.x4', w), bf - .1); rise($('.x5', w), MONEY + .9, { y: 20 });
  tl.fromTo(c2, { scale: 1 }, { scale: 1.05, duration: e2 - MONEY, ease: LIN }, MONEY - .1).to(c2, { opacity: 0, y: -90, duration: .26, ease: 'power2.in' }, e2 - .5);
}

/* ───────── built around what they have ───────── */
if (!V) {
  const a = C('You might be'), t1 = C('replace your existing CRM'), t2 = C('or completely change'), end = C('We start with'); let [cam, bx] = pic('q1', a, end);
  const Q = '<div class="h" style="font-size:130px;color:#8d74f0">?</div>'; rows(bx, [['Replace your CRM', t1, Q], ['Change how your sales team works', t2, Q]], { h: 270, size: 70 }); side(cam, [['You might', a], ['be wondering', C('be wondering')]], 118);
  const s1 = C('your existing infrastructure'), s2 = C('verify the available'), s3 = C('and engineer the solution'), e2 = C('Before you invest'); [cam, bx] = pic('q2', end, e2);
  const r = rows(bx, [['Your existing infrastructure', s1, tick(110)], ['Integrations, verified', s2, tick(110)], ['Your actual sales process', s3, tick(110)]], { keep: 1 }); r.forEach((q, i) => pop($('.ck', q), [s1, s2, s3][i] + .45)); S('chime', s3 + .5, .45);
  side(cam, [['We start with', end], ['what you', s2 + .1], ['already have.', s3 + .1, '#7ff0c6']], 112);
} else {
  const a = C('We examine your'), t = [C('existing CRM'), C('sales process'), C('and customer data')], gr = C('greatest return'), end = C('If you own'), [cam, bx] = pic('ex', a, end);
  const bars = `<div style="display:flex;gap:10px;align-items:flex-end;height:104px">${[40, 66, 88, 104].map(h => `<i class="br" style="width:24px;height:${h}px;border-radius:7px;background:#7c5cf5;transform-origin:50% 100%"></i>`).join('')}</div>`;
  const r = rows(bx, [['Your CRM', t[0], bars], ['Your sales process', t[1], bars], ['Your customer data', t[2], bars]], { keep: 1, size: 68 }); r.forEach((q, i) => $$('.br', q).forEach((b, k) => { gsap.set(b, { scaleY: 0 }); ft(b, { scaleY: 0 }, { scaleY: 1, duration: .5 }, t[i] + .15 + k * .06); }));
  tl.to([r[0], r[2]], { opacity: .4, duration: .4 }, gr - .2); ft($('.hl', r[1]), { opacity: 0 }, { opacity: 1, duration: .4 }, gr - .15); tl.to(r[1], { scale: 1.015, duration: .5, ease: 'back.out(2)' }, gr - .15).to($$('.br', r[1]), { background: '#fff', duration: .3 }, gr - .1); S('chime', gr, .55);
}
if (!V) {
  /* the three promises that take the risk off the owner */
  const no = (cam, n, lines, at) => { const y = 540 - lines.length * 60 - 96; rise(el(`<div class="abs h" style="left:114px;top:${y}px;font-size:56px;color:#b59aff">${n}</div>`, cam), at - .1, { y: 24 }); side(cam, lines.map((t, i) => [t, at + .1 + i * .22]), 106); };
  const g1 = C('Before you invest'), dm = C('we\'ll demonstrate how'), op = C('would operate within'), id = C('and identify the revenue'), cr = C('it could recover'), g2 = C('Our objective is');
  let [cam, bx] = pic('g1', g1, g2); no(cam, '01', ['Proof before', 'commitment'], g1);
  const z = el('<div class="rw" style="top:0;height:210px;background:linear-gradient(180deg,#1f3a35,#182b2a);box-shadow:inset 0 0 0 2.5px rgba(82,214,164,.6)"><div class="h abs" style="left:48px;top:40px;font-size:124px;color:#7ff0c6">$0</div><div class="rt" style="left:250px;top:74px;font-size:56px">invested so far</div></div>', bx); rise(z, C('invest a dollar') - .1, { y: 60 }); S('pop', C('invest a dollar'), .6);
  const d = el('<div class="panel" style="left:0;top:236px;width:960px;height:544px;border-radius:36px;background:#110f19;overflow:hidden"><div class="rt" style="left:36px;top:28px;font-size:44px">Your system, on your estimates</div><div class="chip abs" style="right:32px;top:26px;height:56px;border-radius:28px;font-size:30px">Demo</div></div>', bx); rise(d, dm - .1, { y: 80 }); S('pop', dm, .6);
  [['18 Alder Lane', '$14,800', 1], ['204 Finch Court', '$16,200', 0], ['33 Holly Street', '$17,100', 1]].forEach(([n, v, hot], i) => { const q = el(`<div class="abs" style="left:24px;top:${108 + i * 140}px;width:912px;height:124px;border-radius:24px;background:#1d1829"><div class="gl abs" style="inset:0;border-radius:24px;background:#1c3a34;box-shadow:inset 0 0 0 2.5px rgba(82,214,164,.75);opacity:0"></div><div class="abs" style="left:22px;top:24px">${house(84, '#6b56b8')}</div><div class="rt" style="left:132px;top:36px;font-size:46px">${n}</div><div class="vl rt" style="right:32px;top:38px;font-size:44px;font-variant-numeric:tabular-nums">${v}</div><div class="cb rt" style="right:32px;top:38px;font-size:42px;color:#7ff0c6">Could recover</div></div>`, d);
    rise(q, dm + .25 + i * .12, { y: 40, d: .6 }); tl.to(q, { backgroundColor: '#3a2a78', duration: .12 }, op + i * .4).to(q, { backgroundColor: '#1d1829', duration: .5 }, op + .3 + i * .4); gsap.set($('.cb', q), { opacity: 0 });
    const t = id + .5 + i * .22; if (hot) { ft($('.gl', q), { opacity: 0 }, { opacity: 1, duration: .4 }, t); roof(q, '#52d6a4', t); tl.to($('.vl', q), { opacity: 0, duration: .15 }, t); ft($('.cb', q), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .4 }, t + .05); S('chime', t, .3); } else tl.to(q, { opacity: .4, duration: .4 }, cr); });
  tag(dm + .3, g2 - .4);

  const five = C('minimum of 5'), ql = C('5 qualified'), six = C('first 60 days'), wo = C('without requiring'), g3 = C('If your roofing company meets'); [cam, bx] = pic('g2', g2, g3); no(cam, '02', ['Measurable', 'outcome'], g2);
  rise(el('<div class="rt soft" style="left:4px;top:0;font-size:46px">Our objective</div>', bx), g2 + .1, { y: 24 });
  const big = el('<div class="abs h" style="left:-14px;top:36px;font-size:330px;line-height:1;color:#7ff0c6">5</div>', bx); rise(big, ql - .1, { y: 90 }); rise(el('<div class="rt" style="left:210px;top:142px;width:740px;font-size:66px">or more qualified roofing sales opportunities</div>', bx), C('qualified roofing') - .1, { y: 40 });
  for (let i = 0; i < 5; i++) { const h = el(house(164), bx); h.style.left = i * 196 + 'px'; h.style.top = '392px'; rise(h, five - .4 + i * .08, { y: 50, d: .6 }); const t = C('qualified roofing') + .1 + i * .2; roof(h, '#52d6a4', t); tl.to($('.wn', h), { fill: '#d8fff0', duration: .3 }, t); S('pop', t, .4); }
  const bar = el('<div class="abs" style="left:0;top:586px;width:960px;height:92px"><div class="rt" style="left:0;top:0;font-size:38px;color:#c3bddb">Day <span class="n">0</span></div><div class="rt soft" style="right:0;top:0;font-size:38px">60 days from activation</div><div class="abs" style="left:0;top:62px;width:960px;height:22px;border-radius:11px;background:#2b2440"><div class="f" style="height:22px;border-radius:11px;background:linear-gradient(90deg,#7446ff,#b59aff)"></div></div></div>', bx); rise(bar, six - .3, { y: 40 }); ft($('.f', bar), { width: 0 }, { width: 960, duration: 1.5, ease: IO2 }, six); count($('.n', bar), 0, 60, six, 1.5, v => Math.round(v), 'power2.inOut'); S('ticks', six, .3);
  rise(el('<div class="chip abs" style="left:0;top:706px;height:74px;border-radius:37px;padding:0 34px;font-size:40px;background:#1f3a35;color:#7ff0c6">No additional advertising spend</div>', bx), wo, { y: 30 }); S('chime', wo + .1, .45);

  const fl = C('and we fail to'), rf = C('we\'ll refund 30%'), g4 = C('Before you schedule'); [cam, bx] = pic('g3', g3, g4); no(cam, '03', ['Performance', 'protection'], g3);
  const q1 = el(`<div class="rw" style="top:0;height:190px"><div class="abs" style="left:46px;top:45px;width:100px;height:100px">${tick(100)}</div><div class="rt" style="left:184px;top:36px;right:30px;font-size:54px">Your company meets our qualification criteria</div></div>`, bx); rise(q1, g3 + .2, { y: 60 }); pop($('.ck', q1), C('qualification criteria')); S('pop', g3 + .3, .5);
  const q2 = el('<div class="rw" style="top:214px;height:190px"><div class="abs h" style="left:46px;top:45px;width:100px;height:100px;border-radius:50%;background:#43262f;color:#ff9c9c;font-size:64px;display:flex;align-items:center;justify-content:center">×</div><div class="rt" style="left:184px;top:36px;right:30px;font-size:54px">We miss the agreed outcome within 60 days</div></div>', bx); rise(q2, fl, { y: 60 }); S('pop', fl, .5);
  const q3 = el('<div class="abs" style="left:0;top:428px;width:960px;height:352px;border-radius:36px;background:linear-gradient(180deg,#7446ff,#5a23fc 60%,#4b16e3);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.3),0 40px 110px -20px rgba(90,35,252,.9)"><div class="rt" style="left:52px;top:34px;font-size:48px;opacity:.9">We refund</div><div class="h abs" style="left:46px;top:84px;font-size:178px;line-height:1"><span class="n">0</span>%</div><div class="rt" style="left:52px;top:272px;font-size:46px">of your initial investment</div></div>', bx); rise(q3, rf - .1, { y: 90 }); count($('.n', q3), 0, 30, rf + .1, .8); S('chime', rf + .4, .6);
}
if (!V) {
  /* the number to bring, and what happens with it */
  const a = C('Before you schedule'), u = C('how many unsold'), br = C('Bring that number'), as = C('revenue opportunity assessment'), end = C('During our conversation'); let [cam, bx] = pic('nm', a, end);
  const c1 = el('<div class="rw" style="top:60px;height:300px"><div class="rt soft" style="left:52px;top:44px;font-size:48px;font-weight:500">Unsold estimates</div><div class="abs" style="left:46px;top:122px;width:868px;height:134px;border-radius:28px;background:#0f0d17;box-shadow:inset 0 0 0 2.5px #9a88fc"><span class="caret" style="position:absolute;left:40px;top:33px"></span></div></div>', bx); rise(c1, a + .1, { y: 80 }); for (let t = a; t < br; t += .5) tl.set($('.caret', c1), { opacity: (t - a) % 1 ? 0 : 1 }, t);
  const c2 = el('<div class="rw" style="top:420px;height:300px;background:linear-gradient(180deg,#2a2147,#1a1529)"><div class="rt" style="left:52px;top:44px;font-size:48px">Revenue opportunity assessment</div><div class="abs" style="left:46px;top:122px;width:868px;height:134px;border-radius:28px;border:3px dashed rgba(154,136,252,.5)"></div></div>', bx); rise(c2, br + .1, { y: 80 });
  const ch = el('<div class="btn abs" style="left:58px;top:194px;width:470px;height:110px;border-radius:24px;font-size:54px;letter-spacing:-.03em">Your number</div>', bx); gsap.set(ch, { opacity: 0 }); ft(ch, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.8)' }, u + .3); S('pop', u + .3, .7); tl.to(ch, { y: 360, duration: .9, ease: IO }, as - .35); S('chime', as + .45, .5);
  side(cam, [['One number', a + .2], ['to bring', br], ['with you.', C('to your revenue'), '#b59aff']], 122);
  const e1 = C('we\'ll examine those'), e2 = C('model their potential'), e3 = C('and demonstrate how'), e4 = C('You\'ll leave with'); let c3; [c3, bx] = pic('mg', end, e4);
  const bars = '<div style="display:flex;gap:10px;align-items:flex-end;height:110px">' + [38, 60, 84, 110].map(h => `<i style="width:26px;height:${h}px;border-radius:7px;background:#8a63ff"></i>`).join('') + '</div>';
  rows(bx, [['Examine your unsold estimates', e1, house(130, '#c98a3a')], ['Model what they could be worth', e2, bars], ['See how the system could work', e3, `<svg width="104" height="140" viewBox="0 0 620 833"><path fill="#b59aff" fill-rule="evenodd" d="${crestPath}"/></svg>`]]); side(c3, [['On the', end], ['call', end + .2]], 150);
  const l = [C('what could be recovered'), C('what needs improvement'), C('and whether implementing')], e5 = C('Schedule your assessment'); let c4; [c4, bx] = pic('lv', e4, e5);
  const r = rows(bx, [['What could be recovered', l[0], tick(110)], ['What needs improvement', l[1], tick(110)], ['Whether AI makes financial sense', l[2], tick(110)]], { keep: 1 }); r.forEach((q, i) => pop($('.ck', q), l[i] + .5)); S('chime', l[2] + .5, .5); side(c4, [['You’ll leave', e4], ['knowing', C('a clearer', e4)]], 130);
}

/* ───────── the close: the button stays to the last frame ───────── */
{
  const a = C(V ? 'If you own' : 'Schedule your assessment'), z = V ? C('book a revenue') : a, end = DURATION + 1, bw = V ? 800 : 860, by = V ? { reel: 800, feed: 640 }[CUT] : 640;
  if (V) { const d = C('discover how much'), pl = C('current pipeline'), [cam, bx] = pic('cl', a, z); const hs = []; for (let i = 0; i < 30; i++) { const h = el(house(136, '#c98a3a'), bx); h.style.left = (i % 6) * 162 + 6 + 'px'; h.style.top = 30 + (i / 6 | 0) * 148 + 'px'; rise(h, a - .1 + ((i % 6) + (i / 6 | 0)) * .05, { y: 40, d: .55 }); hs.push(h); if ([2, 5, 9, 13, 16, 20, 22, 27].includes(i)) { const t = d + .2 + (i % 6 + (i / 6 | 0)) * .28; roof(h, '#52d6a4', t); tl.to($('.wn', h), { fill: '#d8fff0', duration: .3 }, t); S('pop', t, .3); } else tl.to(h, { opacity: .45, duration: .5 }, pl - .3); } }
  const cam = scene('go', z - .2, end), h = el(`<div class="h abs" style="left:40px;right:40px;top:${V ? { reel: 420, feed: 230 }[CUT] : 260}px;text-align:center;font-size:${V ? 112 : 170}px;line-height:1.06"></div>`, cam);
  h.innerHTML = V ? `${split('Book your revenue')}<br>${split('opportunity')}<br>${split('assessment')}` : `${split('Schedule your')}<br>${split('assessment below.')}`;
  if (V) $$('.w', h).forEach((w, i) => rise(w, z - .1 + i * .2, { y: 70, d: .7 })); else say(h, 'schedule your assessment below.', z - .1, { y: 80 });
  const bt = z + (V ? 1.1 : .9), b = el(`<div class="btn abs" style="left:${SW / 2 - bw / 2}px;top:${by}px;width:${bw}px;height:${V ? 140 : 150}px;border-radius:42px;font-size:${V ? 54 : 58}px;letter-spacing:-.025em">${V ? 'Book your assessment' : 'Schedule your assessment'}</div>`, cam); rise(b, bt, { y: 60 }); S('pop', bt, .8);
  const ar = el(`<div class="abs" style="left:${SW / 2 - 40}px;top:${by + (V ? 170 : 184)}px">${icon.down.replace('width="56" height="56"', 'width="80" height="80"')}</div>`, cam); rise(ar, bt + .4, { y: -30 }); tl.to(ar, { keyframes: { y: [0, 22, 0, 22, 0, 22, 0] }, duration: 3, ease: 'sine.inOut' }, bt + 1.1);
  mood(1.2, 1, z, 1); tl.fromTo(cam, { scale: 1 }, { scale: 1.04, duration: DURATION - z, ease: LIN }, z - .2); tl.to('#black', { opacity: 1, duration: .4, ease: 'power1.in' }, DURATION - .4);
}

/* ───────── captions for the tall cuts, a few words at a time ───────── */
if (V) {
  const G = []; let g = []; cues.forEach((c, i) => { g.push(c); const n = g.map(x => x[0]).join(' ').length, nx = cues[i + 1]; if (/[.?,]$/.test(c[0]) && n > 8 || !nx || n + nx[0].length > 25) { G.push(g); g = []; } });
  G.forEach((g, i) => { const d = el(`<div>${g.map(c => `<span>${c[0].replace("'", '’')}</span>`).join(' ')}</div>`, $('#caps')), a = i ? g[0][1] - .06 : .01, b = i < G.length - 1 ? Math.min(G[i + 1][0][1] - .06, g[g.length - 1][2] + .9) : lastWord + .5;
    if (!i) gsap.set(d, { visibility: 'visible' });
    tl.set(d, { visibility: 'visible' }, a).set(d, { visibility: 'hidden' }, b); $$('span', d).forEach((s, k) => { tl.set(s, { color: '#c0a9ff' }, g[k][1] - .04); tl.set(s, { color: '#fff' }, g[k + 1] ? g[k + 1][1] - .04 : b); }); });
  if (CUT === 'reel') { const st = el('<div class="abs" style="left:0;top:1600px;width:1080px;height:200px;opacity:.5"></div>', $('#bg')); for (let i = 0; i < 9; i++) { const h = el(house(150, '#241b45', '#17122a'), st); h.style.left = i * 128 - 30 + 'px'; h.style.top = (i % 2) * 14 + 'px'; } }
}
if (!V) { tl.fromTo('#black', { opacity: 1 }, { opacity: 0, duration: .5, ease: 'power1.out' }, 0); gsap.set('#black', { opacity: 1 }); }

await document.fonts.load('500 40px ID'); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
window.sfx = { duration: DURATION, marks: { logo: HIT, money: MONEY, lastWord }, cues: sfx }; window.seek = t => { tl.time(t); }; window.seek(0); window.ready = true;
