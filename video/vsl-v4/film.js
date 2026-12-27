import { cues, C, CE, tl, root, el, scene, ft, rise, split, say, out, odo, roll, count, type, cursor, icon, crestPath } from './lib.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const lastWord = cues[cues.length - 1][2];
export const DURATION = Math.ceil(lastWord + 2.2);   // whole seconds, room to read the button
const sfx = [];                       // [name, time, gain] exported for the mixer
const S = (n, t, g = 1) => sfx.push([n, +t.toFixed(3), g]);
const LIN = 'none', IO = 'power3.inOut', IO2 = 'power2.inOut';

/* ───────── ambient light ───────── */
tl.fromTo('#bg .grid', { x: 0, y: 0 }, { x: -96, y: -96, duration: DURATION, ease: LIN }, 0);
tl.fromTo('.g1', { y: 120, scaleX: .8 }, { y: -40, scaleX: 1.1, duration: 33, ease: 'sine.inOut' }, 0);
const mood = (o1, o2, at, d = 1) => { tl.to('.g1', { opacity: o1, duration: d, ease: IO2 }, at); tl.to('.g2', { opacity: o2, duration: d, ease: IO2 }, at); };

/* ───────── the client's tools: scattered early on, connected later ───────── */
const TOOLS = [
  ['Leads', '#5fa8d3', 100, 120, 640, 400, -2, 0, [['Reeves Group', 'Dana Reeves, 555-0142'], ['Alder & Co', 'Web form'], ['Maren Studio', 'Referral']]],
  ['Proposals', '#f0b45c', 1180, 120, 640, 400, 2, 0, [['Proposal 1047', 'Reeves Group, <b class="ph">555-0187</b>'], ['Proposal 1052', 'Alder & Co'], ['Proposal 1061', 'Draft']]],
  ['Inbox', '#c77dff', 640, 640, 640, 330, -1, 0, [['Dana R.', 'Can you still start in March?'], ['Maren Studio', 'Re: next steps']]],
  ['Calendar', '#52d6a4', 30, 660, 420, 290, 3, 1, [['Kickoff call', '<b class="ph">No client attached</b>']]],
  ['Billing', '#f87171', 1470, 660, 420, 290, -3, 1, [['Reeves Grp', '<b class="ph">Old address</b>']]]];
const LINKS = ['M744 300 L1176 300 | M1176 300 L744 300', 'M560 524 C560 660 560 800 636 800 | M636 800 C560 800 560 660 560 524', 'M1370 524 C1370 660 1370 800 1284 800 | M1284 800 C1370 800 1370 660 1370 524'];
const tools = parent => TOOLS.map(([t, col, x, y, w, h, rot, dim, rows]) => ({ cx: x + w / 2, cy: y + h / 2, rot, dim, n: el(`<div class="panel tw" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="abs" style="left:32px;top:28px;width:38px;height:38px;border-radius:11px;background:${col}"></div><div class="abs pt" style="left:88px;top:24px;font-size:36px">${t}</div>${rows.map(([a, b], i) => `<div class="abs" style="left:20px;right:20px;top:${92 + i * 98}px;height:90px;border-radius:18px;background:#211b32">${i ? '' : '<div class="hl abs" style="inset:0;border-radius:18px;background:#3a2a78;box-shadow:inset 0 0 0 2.5px #9a88fc;opacity:0"></div><div class="gd abs" style="inset:0;border-radius:18px;background:#1c3a34;box-shadow:inset 0 0 0 2.5px #52d6a4;opacity:0"></div>'}<div class="abs" style="left:22px;top:12px;font-size:31px;font-weight:560;letter-spacing:-.02em">${a}</div><div class="abs" style="left:22px;top:49px;font-size:27px;color:#c3bddb;white-space:nowrap">${b}</div></div>`).join('')}</div>`, parent) }));

/* ───────── 1 · the viewer's own question ───────── */
{
  const cam = scene('s1', 0, C('Where does AI') + .15), k = C('But there are') - 5.69;
  const p = el(`<div class="panel" id="prompt"><div class="txt"><span class="a"></span><span class="ai" style="color:#b59aff"></span><span class="b"></span><span class="caret"></span></div><div class="send btn">${icon.up}</div></div>`, cam);
  gsap.set(cam, { scale: 2.1, x: 640, y: 0, rotationY: -9 });
  ft(p, { opacity: 0 }, { opacity: 1, duration: .5 }, 0.05);
  tl.fromTo(cam, { scale: 2.1, x: 640, rotationY: -9 }, { scale: 1.12, x: 0, rotationY: 0, duration: 4.9, ease: 'power2.inOut' }, 0.1);
  type($('.a', p), 'How do I implement ', .8, 1.35);
  type($('.ai', p), 'AI', C('artificial'), .16);
  type($('.b', p), ' in my business?', C('intelligence into'), 1.2);
  for (let t = 0; t < 6; t += .5) tl.set($('.caret', p), { opacity: t % 1 ? 0 : 1 }, t > .7 && t < 4.6 ? .7 : t);
  S('typing', .75, .5);
  const cur = cursor(cam); gsap.set(cur, { opacity: 0 });
  ft(cur, { opacity: 0, x: 1650, y: 860 }, { opacity: 1, x: 1522, y: 536, duration: .85, ease: IO }, 4.45 + k);
  tl.to(cur, { scale: .84, duration: .1, ease: 'power2.out' }, 5.34 + k).to(cur, { scale: 1, duration: .2 }, 5.46 + k);
  tl.to($('.send', p), { scale: .88, duration: .1, ease: 'power2.out' }, 5.34 + k).to($('.send', p), { scale: 1, duration: .35 }, 5.46 + k);
  S('click', 5.34 + k, .8);
  tl.to(cur, { opacity: 0, duration: .25 }, 5.7 + k);
  // the prompt lifts, the answer is three more questions
  tl.to(p, { y: -300, scale: .74, duration: 1, ease: IO }, 5.62 + k);
  const t = C('But there are');
  const h = el(`<div class="h abs" style="left:0;width:1920px;top:470px;text-align:center;font-size:104px">${split('A few questions first.')}</div>`, cam);
  $$('.w', h).forEach((w, i) => rise(w, C('few questions') + i * .15 - .1));
  const sk = el('<div class="abs" style="left:0;top:700px;width:1920px;height:300px"></div>', cam);
  for (let i = 0; i < 3; i++) {
    const c = el(`<div class="panel" style="left:${280 + i * 470}px;top:0;width:420px;height:210px"><div class="bar" style="left:36px;top:44px;width:250px;height:22px;background:#2f2845"></div><div class="bar" style="left:36px;top:86px;width:170px;height:22px;background:#262036"></div><div class="abs" style="right:36px;bottom:26px;font-size:76px;font-weight:560;color:#6f55d9">?</div></div>`, sk);
    rise(c, C('questions you') + .1 + i * .16, { y: 90 }); S('pop', C('questions you') + .12 + i * .16, .45);
  }
  tl.to(cam, { scale: 1.2, duration: 3.2, ease: 'sine.in' }, 5.6 + k);
  out(cam, C('Where does AI') - .67, { d: .34 });
}

/* ───────── 2 · where, how much, what return ───────── */
{
  const a = C('Where does AI'), b = C('How much is it'), c = C('what kind of return'), end = C('Because at the end');
  const cam = scene('s2', a - .45, end + .05);
  const world = el('<div class="abs" style="left:0;top:0;width:5000px;height:1080px;transform-style:preserve-3d"></div>', cam);
  const X = [340, 1760, 3180];
  // card 1: departments under a scan
  const q1 = el(`<div class="panel q" style="left:${X[0]}px"><div class="qt h">${split('Where does it make sense?')}</div></div>`, world);
  const D = ['Sales', 'Proposals', 'Onboarding', 'Hiring', 'Support', 'Billing', 'Marketing', 'Delivery'];
  D.forEach((d, i) => {
    const n = el(`<div class="dept" style="left:${64 + (i % 4) * 284}px;top:${250 + (i / 4 | 0) * 210}px;height:180px">${d}</div>`, q1);
    rise(n, a - .15 + i * .045, { y: 50 });
    const hit = a + .55 + (i % 4) * .3 + (i / 4 | 0) * .12;
    tl.to(n, { backgroundColor: '#4a27c9', color: '#fff', duration: .12, ease: 'none' }, hit).to(n, { backgroundColor: '#1c1828', color: '#aaa4c4', duration: .6, ease: 'power1.out' }, hit + .22);
  });
  // card 2: a price that never settles
  const q2 = el(`<div class="panel q" style="left:${X[1]}px"><div class="qt h">${split('How much will it cost?')}</div><div class="abs h" style="left:0;width:100%;top:290px;text-align:center;font-size:270px;font-variant-numeric:tabular-nums">$<span class="n"></span></div><div class="abs" style="left:64px;right:64px;top:640px;height:14px;border-radius:7px;background:#262036"><div class="k abs" style="top:-15px;left:0;width:44px;height:44px;border-radius:50%;background:#9a88fc"></div></div></div>`, world);
  const o = { t: 0 }, n2 = $('.n', q2);
  tl.fromTo(o, { t: 0 }, { t: 1, duration: 2.6, ease: 'none', onUpdate: () => {
    const f = Math.floor(o.t * 44), r = k => { const v = Math.sin((f + 1) * 91.7 + k * 47.3) * 43758.5; return Math.floor((v - Math.floor(v)) * 10); };
    n2.textContent = o.t > .8 ? '??,???' : `${r(1) || 4}${r(2)},${r(3)}${r(4)}${r(5)}`;
  } }, b - .35);
  tl.fromTo($('.k', q2), { x: 120 }, { x: 860, duration: .7, ease: IO }, b - .2).to($('.k', q2), { x: 330, duration: .6, ease: IO }, b + .5).to($('.k', q2), { x: 620, duration: .7, ease: IO }, b + 1.05);
  S('ticks', b - .3, .35);
  // card 3: a forecast with a very wide cone
  const q3 = el(`<div class="panel q" style="left:${X[2]}px"><div class="qt h">${split('What return can I expect?')}</div>
   <svg class="abs" style="left:64px;top:200px" width="1112" height="500" viewBox="0 0 1112 500">
   <defs><linearGradient id="cone" x1="0" x2="1"><stop offset="0" stop-color="#5a23fc" stop-opacity=".7"/><stop offset="1" stop-color="#9a88fc" stop-opacity=".16"/></linearGradient><clipPath id="cc"><rect class="cr" x="0" y="-20" width="0" height="560"/></clipPath></defs>
   ${[0, 1, 2, 3].map(i => `<line x1="0" x2="1112" y1="${60 + i * 130}" y2="${60 + i * 130}" stroke="rgba(154,136,252,.14)" stroke-width="2"/>`).join('')}
   <g clip-path="url(#cc)"><path d="M380 330 C560 300 800 150 1000 40 L1000 440 C800 420 560 380 380 330Z" fill="url(#cone)"/><path d="M380 330 C560 310 800 260 1000 235" stroke="#c3b6fe" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round" fill="none"/></g>
   <path class="past" pathLength="1" d="M0 380 C70 372 120 350 180 356 S300 340 380 330" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="1 1"/>
   <circle class="now" cx="380" cy="330" r="15" fill="#fff"/><text class="qm" x="1026" y="282" fill="#fff" font-size="150" font-weight="560" font-family="ID">?</text></svg></div>`, world);
  gsap.set([$('.now', q3), $('.qm', q3)], { opacity: 0 });
  const mi = C('And more importantly');
  ft($('.past', q3), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.out' }, mi + .55);
  ft($('.now', q3), { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)' }, mi + 1.2);
  ft($('.cr', q3), { attr: { width: 0 } }, { attr: { width: 1112 }, duration: 2, ease: 'power2.inOut' }, C('return can') - .1);
  ft($('.qm', q3), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .7 }, C('reasonably expect'));
  // camera moves card to card
  const cx = i => -X[i];
  tl.fromTo(world, { x: cx(0) + 340 }, { x: cx(1) + 340, duration: .95, ease: IO }, b - .62);
  tl.to(world, { x: cx(2) + 340, duration: 1, ease: IO }, mi - .55);
  tl.fromTo(cam, { scale: .8, opacity: 0, rotationX: 10 }, { scale: 1, opacity: 1, rotationX: 0, duration: .9 }, a - .45);
  tl.to(cam, { scale: 1.1, duration: c + 4 - a, ease: 'sine.inOut' }, a + .5);
  [[q1, 0], [q2, 1], [q3, 2]].forEach(([q, i]) => {
    const t0 = [a - .4, b - .62, mi - .55][i];
    if (i) tl.fromTo(q, { rotationY: -24, opacity: .3 }, { rotationY: 0, opacity: 1, duration: 1.05, ease: IO }, t0);
    if (i < 2) tl.fromTo(q, { rotationY: 0, opacity: 1 }, { rotationY: 24, opacity: .3, duration: 1, ease: IO }, [b - .62, mi - .55][i]);
  });
  S('whoosh', a - .7, .5); S('whoosh', b - .85, .45); S('whoosh', mi - .8, .45);
  out(cam, end - .4);
}

/* ───────── 3 · you're running a business ───────── */
{
  const a = C('Because at the end'), b = C('You have employees'), m = C('Meanwhile'), c = C('The last thing'), z = C('And that\'s precisely');
  const cam = scene('s3', a - .1, b - .05);
  const l1 = el(`<div class="h abs soft" style="left:0;width:1920px;top:330px;text-align:center;font-size:64px">${split('At the end of the day,')}</div>`, cam);
  say(l1, 'at the end of the day,', a);
  const l2 = el(`<div class="h abs" style="left:0;width:1920px;top:430px;text-align:center;font-size:176px">${split("you’re running")}<br>${split('a business.')}</div>`, cam);
  say(l2, "you're running a business.", a, { y: 90 });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.09, duration: b - a, ease: LIN }, a - .1);
  out(cam, b - .5);
  mood(.55, .8, a - .3);

  // the operation: four things already competing for attention
  const k0 = scene('s4', b - .3, m + .05);
  const board = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-style:preserve-3d"></div>', k0);
  const P = [[130, 90], [980, 90], [130, 560], [980, 560]], W = 810, H = 430;
  const T = ['Employees to manage', 'Customers to acquire', 'Overhead to cover', 'Margins to protect'];
  const at = [C('employees to'), C('customers to acquire'), C('overhead to'), C('profit margins')];
  const pan = P.map(([x, y], i) => el(`<div class="panel" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px"><div class="abs pt" style="left:44px;top:36px">${T[i]}</div></div>`, board));
  // team schedule
  [['MR', '#7c5cff', 90, 330, 470, 200], ['JT', '#3f8f7a', 0, 250, 300, 330], ['AK', '#a8653a', 160, 420, 0, 0], ['DS', '#7a4a8f', 40, 180, 270, 260]].forEach(([n, col, x1, w1, x2, w2], i) => {
    const r = el(`<div class="abs" style="left:44px;top:${122 + i * 72}px;width:720px;height:56px"><div class="av" style="width:54px;height:54px;font-size:22px;background:${col}">${n}</div></div>`, pan[0]);
    [[x1, w1, .85], [x2, w2, .45]].forEach(([x, w, op], j) => { if (!w) return; const q = el(`<div class="bar" style="left:${84 + x * .92}px;top:5px;width:${w * .92}px;height:44px;border-radius:12px;background:#5a3fd6;opacity:${op}"></div>`, r);
      ft(q, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .8 }, at[0] + .05 + i * .06 + j * .12); });
  });
  // customers
  [.35, .5, .42, .64, .58, .78, .7, .94].forEach((v, i) => { const q = el(`<div class="bar" style="left:${48 + i * 91}px;bottom:44px;width:66px;height:${v * 260}px;border-radius:12px 12px 4px 4px;background:${i === 7 ? 'linear-gradient(180deg,#a792ff,#5a23fc)' : '#3a2f63'}"></div>`, pan[1]);
    ft(q, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8 }, at[1] + .02 + i * .045); });
  // overhead
  ['Payroll', 'Insurance', 'Office', 'Software'].forEach((n, i) => { const r = el(`<div class="abs" style="left:44px;top:${124 + i * 70}px;width:722px;height:60px;border-bottom:1.5px solid rgba(154,136,252,.14);font-size:30px;color:#d9d3ee">${n}<div class="bar" style="right:0;top:12px;width:${[340, 190, 240, 280][i]}px;height:20px;background:${i === 3 ? '#f0b45c' : '#5b4a94'}"></div></div>`, pan[2]);
    rise(r, at[2] + i * .07, { y: 20, d: .6 }); });
  // margin
  { const s = el(`<svg class="abs" style="left:44px;top:120px" width="722" height="270" viewBox="0 0 722 270"><path d="M0 70 C120 60 200 96 300 90 S520 140 722 150 L722 270 L0 270Z" fill="rgba(248,113,113,.10)"/><path class="m" pathLength="1" stroke-dasharray="1 1" d="M0 70 C120 60 200 96 300 90 S520 140 722 150" fill="none" stroke="#f87171" stroke-width="7" stroke-linecap="round"/><path d="M0 206H722" stroke="#aaa4c4" stroke-width="3" stroke-dasharray="4 14" stroke-linecap="round"/></svg>`, pan[3]);
    ft($('.m', s), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' }, at[3] + .05); }
  pan.forEach((p, i) => {
    gsap.set(p, { opacity: 0 });
    tl.fromTo(p, { opacity: 0, z: -500, y: 120 }, { opacity: 1, z: 0, y: 0, duration: 1 }, at[i] - .22);
    S('pop', at[i] - .1, .6);
    if (i < 3) tl.to(p, { opacity: .5, duration: .5, ease: IO2 }, at[i + 1] - .2);
  });
  tl.to(pan, { opacity: 1, duration: .5 }, at[3] + .8);
  const foc = (x, y, s) => ({ x: (960 - x) * s, y: (540 - y) * s, scale: s });
  tl.fromTo(board, { rotationX: 12, rotationY: -12 }, { rotationX: 5, rotationY: 5, duration: m - b + .4, ease: 'sine.inOut' }, b - .3);
  tl.fromTo(board, foc(535, 305, 1.62), { ...foc(545, 315, 1.7), duration: at[1] - b - .1, ease: LIN }, b - .3);
  tl.to(board, { ...foc(960, 320, 1.08), duration: .85, ease: IO }, at[1] - .38).to(board, { ...foc(960, 540, .95), duration: .95, ease: IO }, at[2] - .4);
  out(k0, m - .4);

  // one client, scattered across tools that never talk
  const k = scene('s4b', m - .3, z + 2.2), w = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div>', k);
  const view = (x, y, s) => ({ x: 960 - x * s, y: 540 - y * s, scale: s });
  const sc = C('scattered across'), tk = C('don\'t talk'), l1w = C('Leads in one'), l2w = C('proposals in another'), l3w = C('history in someone\'s'), gr = C('So growth'), sl = C('slips away');
  const svg = el('<svg class="abs" style="left:0;top:0" width="1920" height="1080"></svg>', w);
  const win = tools(w);
  const one = el('<div class="panel" style="left:640px;top:330px;width:640px;height:420px;background:linear-gradient(180deg,#2a2147,#1a1529)"><div class="abs soft" style="left:52px;top:46px;font-size:40px">One client</div><div class="h abs" style="left:52px;top:100px;font-size:84px">Reeves Group</div><div class="bar" style="left:52px;top:246px;width:470px;height:24px;background:#4a3f74"></div><div class="bar" style="left:52px;top:296px;width:390px;height:24px;background:#3a3160"></div><div class="bar" style="left:52px;top:346px;width:430px;height:24px;background:#3a3160"></div></div>', w);
  rise(one, m - .12, { y: 70, d: .8 }); tl.to(one, { scale: 1.12, opacity: 0, filter: 'blur(10px)', duration: .3, ease: 'power2.in' }, sc - .18);
  S('whoosh', sc - .15, .7);
  win.forEach(({ n, cx, cy, rot, dim }, i) => { gsap.set(n, { opacity: 0 });
    tl.fromTo(n, { opacity: 0, x: 960 - cx, y: 540 - cy, scale: .35, rotation: 0 }, { opacity: dim ? .5 : 1, x: 0, y: 0, scale: 1, rotation: rot, duration: 1.05 }, sc + i * .035); });
  tl.fromTo(w, view(960, 540, 1.16), { ...view(960, 540, .97), duration: l1w - m - .2, ease: 'sine.inOut' }, m - .3);
  // every line reaches for the next window and stops short
  LINKS.forEach((d, i) => d.split(' | ').forEach(q => {
    const p = el(`<svg><path pathLength="100" d="${q}" fill="none" stroke="#9a88fc" stroke-width="7" stroke-linecap="round" stroke-dasharray="100 100"/></svg>`, svg).firstElementChild; svg.appendChild(p.parentNode.removeChild(p));
    gsap.set(p, { opacity: 0 }); tl.set(p, { opacity: 1 }, tk - .1); ft(p, { strokeDashoffset: 100 }, { strokeDashoffset: 64, duration: .55, ease: 'power3.out' }, tk - .1 + i * .06);
    const e = p.getPointAtLength(p.getTotalLength() * .36), dot = el(`<svg><circle cx="${e.x}" cy="${e.y}" r="13" fill="#f87171"/></svg>`, svg).firstElementChild; svg.appendChild(dot.parentNode.removeChild(dot));
    ft(dot, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2.5)' }, tk + .4 + i * .08);
    tl.to(p, { stroke: '#8a5a86', duration: .4 }, tk + .4 + i * .08);
  }));
  $$('svg', svg).forEach(n => n.remove()); S('dim', tk + .4, .3);
  // the camera visits each window as it is named: same client, different details
  const visit = (i, t, x, y, next) => { tl.to(w, { ...view(x, y, 1.62), duration: .8, ease: IO }, t - .42).to(w, { ...view(x, y, 1.71), duration: next - t - .4, ease: LIN }, t + .38);
    win.forEach(({ n, dim }, j) => tl.to(n, { opacity: j === i ? 1 : dim ? .2 : .3, duration: .4, ease: IO2 }, t - .3));
    ft($('.hl', win[i].n), { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out' }, t); S('pop', t, .55); };
  visit(0, l1w, 440, 340, l2w); visit(1, l2w, 1480, 340, l3w); visit(2, l3w, 960, 790, gr - .03);
  // growth already paid for falls between two of them
  win.forEach(({ n, dim }) => tl.to(n, { opacity: dim ? .5 : .85, duration: .5, ease: IO2 }, gr - .35));
  tl.to(w, { ...view(1310, 610, 1.3), duration: 1.1, ease: IO }, gr - .45);
  const lost = el('<div class="tile" style="z-index:9;background:linear-gradient(180deg,#8a63ff,#5a23fc);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 0 60px rgba(110,70,255,.7)"><i style="background:#fff"></i><i style="background:#fff"></i><i style="background:#fff"></i></div>', w); gsap.set(lost, { opacity: 0 });
  tl.fromTo(lost, { opacity: 0, x: 1290, y: 268, scale: 1 }, { opacity: 1, x: 1335, y: 560, scale: 1.7, duration: 1.15, ease: IO }, gr + .1);
  tl.to(lost, { rotation: 9, duration: .4, ease: 'sine.inOut' }, sl - .45).to(lost, { y: 1290, rotation: 74, duration: .85, ease: 'power2.in' }, sl);
  tl.set(lost, { opacity: 0 }, sl + .9);
  S('dim', sl, .6);
  tl.to('#tag', { opacity: 1, duration: .4 }, sc + .5).to('#tag', { opacity: 0, duration: .3 }, c - .3);
  // software pile-on
  tl.fromTo(k, { scale: 1 }, { scale: 1.05, duration: z - c + .2, ease: LIN }, c);
  tl.to(w, { ...view(960, 540, .92), duration: 1.1, ease: IO }, c - .25).to(w, { opacity: .34, duration: .8 }, c);
  const J = [['Start your free trial', '$49 / month', 760, 330, -3], ['Connect 6 accounts', 'Setup required', 260, 170, 4], ['Your plan has changed', '$129 / month', 1210, 190, -5], ['Invite your team', '0 of 12 joined', 1180, 640, 3], ['Finish onboarding', 'Step 1 of 14', 250, 640, -4],
    ['Integration failed', 'Reconnect to continue', 700, 720, 5], ['Renewal in 3 days', '$199 / month', 720, 90, 2], ['New admin task', 'Assigned to you', 1330, 420, 6], ['Update your data', '318 records missing', 120, 410, -6], ['Another tool to learn', 'Watch 9 tutorials', 700, 430, -1]];
  const t0 = C('another software') - .1, t1 = CE('for your team.');
  const cards = J.map(([h, s, x, y, r], i) => {
    const hot = /\$/.test(s), fail = /failed/.test(h);
    const q = el(`<div class="panel" style="left:${x}px;top:${y}px;width:500px;height:216px;background:#221c33"><div class="abs" style="left:36px;top:34px;width:44px;height:44px;border-radius:12px;background:${['#f0b45c', '#5fa8d3', '#f87171', '#52d6a4', '#c77dff'][i % 5]}"></div><div class="abs" style="left:98px;top:36px;font-size:34px;font-weight:560;letter-spacing:-.025em">${h}</div><div class="abs" style="left:36px;top:118px;font-size:${hot ? 46 : 32}px;font-weight:${hot ? 560 : 450};color:${fail ? '#f87171' : hot ? '#fff' : '#aaa4c4'}">${s}</div></div>`, k);
    const tt = t0 + (t1 - t0 - .35) * Math.pow(i / 9, .82);
    gsap.set(q, { opacity: 0 });
    tl.fromTo(q, { opacity: 0, scale: 1.5, rotation: r * 2.2, y: -60 }, { opacity: 1, scale: 1, rotation: r, y: 0, duration: .55, ease: 'back.out(1.5)' }, tt);
    S('pop', tt + .05, .5 + i * .05); return [q, x + 250, y + 108];
  });
  tl.fromTo(k, { x: 0 }, { x: 0, keyframes: { x: [0, -5, 6, -7, 7, -8, 8, 0] }, duration: 1.5, ease: LIN }, t1 - 1.5);
  // everything is drawn into one point
  S('riser', z + .05, .9);
  cards.forEach(([q, x, y], i) => tl.to(q, { x: 960 - x, y: 540 - y, scale: 0, rotation: '+=140', duration: 1.15 - i * .04, ease: 'power4.in' }, z + .1 + i * .05));
  tl.to(w, { x: 960, y: 540, scale: 0, duration: 1.3, ease: 'power4.in' }, z + .1);
  mood(.1, .1, z, 1.2);
}

/* ───────── 4 · the turn: star, logo ───────── */
const HIT = CE('we come in.') + .22;
{
  const z = C('And that\'s precisely'), a = C('At Divine'), b = C('that helps businesses'), end = C('My name is Malik');
  const cam = scene('s5', z - .1, end + .1);
  const star = 'M0 -100 C10 -26 26 -10 72 0 C26 10 12 40 0 150 C-12 40 -26 10 -72 0 C-26 -10 -10 -26 0 -100Z';
  const st = el(`<svg class="abs" style="left:960px;top:540px" width="1" height="1"><g class="s"><path d="${star}" fill="#fff"/></g></svg>`, cam);
  gsap.set($('.s', st), { scale: 0, transformOrigin: '0 0' });
  tl.fromTo($('.s', st), { scale: 0, rotation: -90 }, { scale: .9, rotation: 0, duration: 1.1, ease: 'power3.out', svgOrigin: '0 0' }, z + 1.15);
  tl.to($('.s', st), { scale: .35, duration: .3, ease: 'power2.in', svgOrigin: '0 0' }, HIT - .3).to($('.s', st), { scale: 24, opacity: 0, duration: .7, ease: 'power3.in', svgOrigin: '0 0' }, HIT);
  tl.fromTo('#flood', { clipPath: 'circle(0px at 50% 50%)' }, { clipPath: 'circle(1200px at 50% 50%)', duration: .75, ease: 'power3.out' }, HIT + .02);
  S('impact', HIT, 1);
  // logo sits above the flood
  const o = el('<div class="abs" id="logo" style="inset:0;visibility:hidden;perspective:2200px"><div class="cam"></div></div>', $('#over')), lc = o.firstElementChild;
  tl.set(o, { visibility: 'visible' }, HIT).set(o, { visibility: 'hidden' }, b + .2);
  const lock = el(`<div class="abs" style="left:0;top:0;width:1920px;height:1080px"></div>`, lc);
  const cr = el(`<svg class="abs" style="left:790px;top:230px" width="340" height="457" viewBox="0 0 620 833"><path class="ln" pathLength="1" d="${crestPath}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 1"/><path class="fl" fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg>`, lock);
  gsap.set($('.fl', cr), { opacity: 0 });
  ft($('.ln', cr), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut' }, HIT + .08);
  ft($('.fl', cr), { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, HIT + .75);
  const wm = el('<div class="abs" style="left:560px;top:742px;width:800px;height:138px;overflow:hidden"><img src="assets/wordmark.png" style="width:800px"></div>', lock);
  gsap.set(wm, { opacity: 0 });
  ft(wm, { opacity: 0, y: 60, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1 }, a - .02);
  tl.fromTo(lock, { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, HIT);
  const f = C('we\'re an AI', a);
  tl.to(lock, { scale: .42, y: -330, duration: 1, ease: IO }, f - .3);
  const who = el(`<div class="h abs" style="left:0;width:1920px;top:400px;text-align:center;font-size:150px">${split('AI engineering')}<br><span style="opacity:.78">${split('and management')}<br>${split('consulting')}</span></div>`, lc);
  say(who, 'AI engineering and management consulting', a, { y: 80 });
  tl.fromTo(lc, { scale: 1 }, { scale: 1.05, duration: b - HIT, ease: LIN }, HIT);
  tl.to(lc, { opacity: 0, y: -120, filter: 'blur(10px)', duration: .45, ease: 'power2.in' }, b - .4);
  tl.fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .85, ease: IO, immediateRender: false }, b - .3);
  S('whoosh', b - .5, .6);
  mood(1, 1, b - .3, .6);
  // identify, then capitalize
  const g = el('<div class="abs" style="inset:0"></div>', cam);
  gsap.set(g, { opacity: 0 }); tl.set(g, { opacity: 1 }, HIT + .6);
  const base = 'M150 800 C420 770 520 790 760 750 S1280 730 1770 690', up = 'M150 800 C420 770 520 760 700 660 S1000 560 1160 440 S1500 260 1770 190';
  const svg = el(`<svg class="abs" style="left:0;top:0" width="1920" height="1080"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7446ff" stop-opacity=".6"/><stop offset="1" stop-color="#5a23fc" stop-opacity="0"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#6a46f0"/><stop offset="1" stop-color="#fff"/></linearGradient><clipPath id="gc"><rect class="gr" x="0" y="0" width="0" height="1080"/></clipPath></defs>
    ${[0, 1, 2, 3].map(i => `<line x1="150" x2="1770" y1="${350 + i * 190}" y2="${350 + i * 190}" stroke="rgba(154,136,252,.12)" stroke-width="2"/>`).join('')}
    <path class="bs" pathLength="1" stroke-dasharray="1 1" d="${base}" fill="none" stroke="#8d86a8" stroke-width="6" stroke-linecap="round"/>
    <g clip-path="url(#gc)"><path d="${up} L1770 920 L150 920Z" fill="url(#ga)"/><path d="${up}" fill="none" stroke="url(#gl)" stroke-width="11" stroke-linecap="round"/></g>
    ${[[700, 660], [1160, 440], [1500, 283]].map(([x, y]) => `<g class="op" transform="translate(${x} ${y})"><circle r="46" fill="rgba(154,136,252,.2)"/><circle r="17" fill="#fff"/></g>`).join('')}</svg>`, g);
  const gt = el(`<div class="h abs" style="left:150px;top:120px;font-size:104px">${split('Identify the opportunity.')}</div>`, g), gt2 = el(`<div class="h abs" style="left:150px;top:120px;font-size:104px">${split('Then capitalize on it.')}</div>`, g);
  ft($('.bs', svg), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, b - .1);
  const id = C('identify and capitalize'), ca = C('capitalize on');
  $$('.w', gt).forEach((w, i) => rise(w, id - .12 + i * .1, { d: .7 }));
  tl.to(gt, { opacity: 0, y: -50, filter: 'blur(8px)', duration: .3, ease: 'power2.in' }, ca + .1);
  $$('.w', gt2).forEach((w, i) => rise(w, ca + .32 + i * .1, { d: .7 }));
  const yOn = (p, x) => { let a = 0, b = p.getTotalLength(); for (let k = 0; k < 30; k++) { const m = (a + b) / 2; p.getPointAtLength(m).x < x ? a = m : b = m; } return p.getPointAtLength(a).y; };
  $$('.op', svg).forEach((n, i) => {
    gsap.set(n, { opacity: 0 });
    const x = [700, 1160, 1500][i], y = [660, 440, 283][i], dy = yOn($('.bs', svg), x) - y;
    tl.fromTo(n, { opacity: 0, x, y: y + dy, scale: 0 }, { opacity: 1, x, y: y + dy, scale: 1, duration: .6, ease: 'back.out(2.2)' }, id + .1 + i * .16);
    tl.to(n, { y, duration: 1.3, ease: IO }, ca + .1 + i * .16); S('pop', id + .12 + i * .16, .5);
  });
  ft($('.gr', svg), { attr: { width: 0 } }, { attr: { width: 1920 }, duration: 2.1, ease: 'power2.inOut' }, ca + .15);
  tl.fromTo(g, { scale: 1, transformOrigin: '50% 45%' }, { scale: 1.05, duration: end - b, ease: 'sine.inOut' }, b);
  out(cam, end - .4);
}

/* ───────── 4b · Malik ───────── */
{
  const f = C('My name is Malik'), ad = C('I used to run'), gl = C('good leads'), cold = C('go cold'), nb = C('nobody followed'), now = C('Now I help'), rw = C('the right way'), a1 = C('answering new'), a2 = C('following up on every'), a3 = C('and bringing past'), end = C('In the next few');
  const cam = scene('sf', f - .3, end + .05);
  mood(.35, .7, f - .3, 1);
  const ph = el('<div class="abs" style="left:1000px;top:60px;width:920px;height:1024px;-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent 97%)"><div class="abs" style="left:40px;top:40px;width:840px;height:840px;border-radius:50%;background:radial-gradient(closest-side,rgba(116,70,255,.62),rgba(90,35,252,.2) 60%,transparent)"></div><img src="assets/malik.webp" style="position:absolute;left:0;top:0;width:920px"></div>', cam);
  rise(ph, f - .3, { y: 0, x: 60, d: 1.2 });
  tl.fromTo($('img', ph), { scale: 1, transformOrigin: '42% 30%' }, { scale: 1.06, duration: end - f + .3, ease: LIN }, f - .3);
  const nm = el(`<div class="h abs" style="left:150px;top:150px;font-size:142px;white-space:nowrap">${split('Malik Sannie')}</div>`, cam);
  $$('.w', nm).forEach((w, i) => rise(w, f + i * .16, { y: 70 }));
  rise(el('<div class="abs soft" style="left:154px;top:316px;font-size:52px;letter-spacing:-.025em">Founder, Divine Acquisition</div>', cam), C('is Malik') + .1, { y: 30 });
  [['New lead', 'No reply', 'Answered', a1], ['Proposal 1047', 'No follow-up', 'Followed up', a2], ['Past client', 'Not contacted', 'Back in touch', a3]].forEach(([t, bad, ok, on], i) => {
    const r = el(`<div class="abs" style="left:150px;top:${462 + i * 156}px;width:850px;height:132px;border-radius:28px;background:linear-gradient(180deg,#33265f,#271d49);box-shadow:inset 0 0 0 2px rgba(154,136,252,.42)"><div class="ok abs" style="inset:0;border-radius:28px;background:linear-gradient(180deg,#1f3a35,#182b2a);box-shadow:inset 0 0 0 2px rgba(82,214,164,.6);opacity:0"></div><div class="abs" style="left:40px;top:38px;font-size:46px;font-weight:560;letter-spacing:-.03em">${t}</div><div class="b1 abs" style="right:40px;top:42px;font-size:40px;font-weight:520;color:#ff9c9c">${bad}</div><div class="b2 abs" style="right:40px;top:42px;font-size:40px;font-weight:560;color:#7ff0c6">${ok}</div></div>`, cam);
    rise(r, ad + .15 + i * .16, { y: 50, d: .8 }); S('pop', ad + .2 + i * .16, .45);
    gsap.set([$('.b1', r), $('.b2', r)], { opacity: 0 });
    const c = cold - .1 + i * .2;
    tl.set(r, { filter: 'blur(0px) saturate(1)' }, c - .02);   // both functions present, so the blend starts from full color
    tl.to(r, { opacity: .66, filter: 'blur(0px) saturate(.45)', duration: .6, ease: IO2 }, c);
    ft($('.b1', r), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .5 }, nb - .15 + i * .16);
    tl.to(r, { opacity: 1, filter: 'blur(0px) saturate(1)', duration: .5, ease: IO2 }, on - .12).to($('.b1', r), { opacity: 0, duration: .15 }, on - .12);
    ft($('.ok', r), { opacity: 0 }, { opacity: 1, duration: .4, ease: 'power2.out' }, on - .08); ft($('.b2', r), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .5 }, on + .1); S('chime', on, .34 + i * .06);
  });
  S('dim', cold - .1, .35);
  tl.to('#tag', { opacity: 1, duration: .4 }, ad + .3).to('#tag', { opacity: 0, duration: .3 }, end - .5);
  out(cam, end - .4);
}

/* ───────── 4c · what the film covers, and the picture ───────── */
{
  const a = C('In the next few'), p1 = C('show you what we\'d'), p2 = C('answer the questions'), p3 = C('and help you work'), pi = C('Picture starting'), kn = C('already knowing'), wh = C('which client'), cf = C('to call first'), why = C('and why.'), end = C('The usual way');
  const cam = scene('sp', a - .3, pi + .05), w = el('<div class="abs" style="inset:0;transform-style:preserve-3d"></div>', cam);
  say(el(`<div class="h abs soft" style="left:0;width:1920px;top:84px;text-align:center;font-size:88px">${split('In the next few minutes,')}</div>`, cam), 'in the next few minutes', a, { y: 50 });
  const T = [['What we’d build', p1], ['Your questions, answered', p2], ['What it could be worth', p3]];
  const ps = T.map(([t, at], i) => { const q = el(`<div class="panel" style="left:${90 + i * 590}px;top:260px;width:560px;height:620px"><div class="art abs" style="left:0;top:0;width:560px;height:400px"></div><div class="h abs" style="left:44px;right:30px;top:430px;font-size:62px;line-height:1.08">${t}</div></div>`, w);
    rise(q, at - .15, { y: 90 }); S('pop', at, .6); if (i < 2) tl.to(q, { opacity: .55, duration: .5, ease: IO2 }, T[i + 1][1]); return $('.art', q); });
  ps[0].innerHTML = `<svg class="abs" style="left:0;top:0" width="560" height="400">${[[110, 110], [110, 310], [450, 110], [450, 310]].map(([x, y]) => `<path class="cn" pathLength="100" stroke-dasharray="100 100" d="M280 210 C${x} 210 ${(x + 280) / 2} ${y} ${x} ${y}" fill="none" stroke="#9a88fc" stroke-width="6"/><circle cx="${x}" cy="${y}" r="26" fill="#2b2440" stroke="#9a88fc" stroke-width="4"/>`).join('')}</svg><div class="btn abs" style="left:208px;top:138px;width:144px;height:144px;border-radius:38px"><svg width="64" height="86" viewBox="0 0 620 833"><path fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg></div>`;
  $$('.cn', ps[0]).forEach((n, i) => ft(n, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: .7, ease: 'power2.out' }, p1 + .2 + i * .07));
  [0, 1, 2].forEach(i => { const q = el(`<div class="abs" style="left:48px;top:${64 + i * 104}px;width:464px;height:84px;border-radius:24px;background:#241e36;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.28)"><div class="bar" style="left:30px;top:32px;width:${[250, 300, 210][i]}px;height:20px;background:#4a3f74"></div><div class="abs q1" style="right:28px;top:12px;font-size:48px;font-weight:560;color:#8d74f0">?</div><div class="abs ok" style="right:20px;top:16px;width:52px;height:52px;border-radius:50%;background:#52d6a4;display:flex;align-items:center;justify-content:center">${icon.check.replace('#fff', '#0b3324').replace('<svg', '<svg width="30" height="30"')}</div></div>`, ps[1]);
    rise(q, p2 + .05 + i * .1, { y: 30, d: .6 }); gsap.set($('.ok', q), { scale: 0 }); ft($('.ok', q), { scale: 0 }, { scale: 1, duration: .45, ease: 'back.out(2.2)' }, p2 + .95 + i * .22); tl.to($('.q1', q), { opacity: 0, duration: .15 }, p2 + .95 + i * .22); });
  for (let i = 0; i < 7; i++) ft(el(`<div class="bar" style="left:${52 + i * 67}px;bottom:0;width:52px;height:${(i + 1) / 7 * 290 + 20}px;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,#a792ff,#5a23fc)"></div>`, ps[2]), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8 }, p3 + .15 + i * .07);
  tl.fromTo(w, { rotationY: 6, scale: 1 }, { rotationY: -3, scale: 1.04, duration: pi - a, ease: 'sine.inOut' }, a - .3);
  mood(.8, .8, a - .3, 1); S('whoosh', a - .5, .4); out(cam, pi - .4);

  // the picture: the day starts with an answer
  const c2 = scene('sq', pi - .3, end + .05), d = el('<div class="panel" style="left:260px;top:110px;width:1400px;height:860px"><div class="h abs" style="left:64px;top:52px;font-size:84px">Monday morning</div><div class="abs soft" style="right:64px;top:72px;font-size:52px;font-variant-numeric:tabular-nums">8:00</div><div class="abs soft" style="left:66px;top:164px;font-size:40px;letter-spacing:-.02em">Who to call today</div></div>', c2);
  tl.fromTo(d, { opacity: 0, y: 120, rotationX: 14 }, { opacity: 1, y: 0, rotationX: 0, duration: 1 }, pi - .3); gsap.set(d, { opacity: 0 });
  [['Reeves Group', 'Asked about start dates'], ['Alder & Co', 'Opened the proposal 4 times'], ['Maren Studio', 'Last project ended in March']].forEach(([n, y], i) => {
    const q = el(`<div class="abs" style="left:44px;top:${244 + i * 196}px;width:1312px;height:176px;border-radius:30px;background:#241e36"><div class="hl abs" style="inset:0;border-radius:30px;background:linear-gradient(180deg,#7446ff,#5a23fc 60%,#4b16e3);opacity:0"></div><div class="abs" style="left:44px;top:34px;font-size:56px;font-weight:560;letter-spacing:-.03em">${n}</div><div class="wy abs" style="left:44px;top:104px;font-size:38px;color:#c3b6fe">${y}</div>${i ? '' : '<div class="cf abs" style="right:44px;top:56px;font-size:48px;font-weight:560;letter-spacing:-.03em">Call first</div>'}</div>`, d);
    rise(q, kn - .1 + i * .14, { y: 50, d: .7 }); S('pop', kn + i * .14, .4); gsap.set($('.wy', q), { opacity: 0 });
    ft($('.wy', q), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .5 }, why - .1 + i * .1);
    if (!i) { ft($('.hl', q), { opacity: 0 }, { opacity: 1, duration: .4, ease: IO2 }, wh); gsap.set($('.cf', q), { opacity: 0 }); ft($('.cf', q), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .5 }, cf - .05); tl.to($('.wy', q), { color: '#fff', duration: .1 }, why); S('chime', cf, .5); }
    else tl.to(q, { opacity: .6, duration: .5 }, cf);
  });
  tl.fromTo(c2, { scale: 1 }, { scale: 1.05, duration: end - pi, ease: LIN }, pi - .3);
  tl.to('#tag', { opacity: 1, duration: .4 }, kn).to('#tag', { opacity: 0, duration: .3 }, end - .5); out(c2, end - .4);
}

/* ───────── 4d · tool first, or growth first ───────── */
{
  const a = C('The usual way'), t1 = C('start with the tool.'), b1 = C('You buy it'), lk = C('then go looking'), op = C('We do the opposite'), f1 = C('We find where'), f2 = C('put a number'), f3 = C('and only then'), ai = C('And if AI'), te = C('we\'ll tell you.'), end = C('We begin by');
  const cam = scene('sm', a - .3, end + .05), w = el('<div class="abs" style="inset:0"></div>', cam);
  const lane = (y, title, col, items, at) => {
    const g = el(`<div class="abs" style="left:0;top:${y}px;width:1920px;height:320px"><div class="h abs lt" style="left:130px;top:0;font-size:72px;color:${col}">${title}</div></div>`, w);
    items.forEach(([t, tt, last], i) => { const n = items.length, wd = n === 2 ? 640 : 500, gap = n === 2 ? 120 : 80, x = 130 + i * (wd + gap);
      if (i) { const l = el(`<svg class="abs" style="left:0;top:0" width="1920" height="320"><path pathLength="100" stroke-dasharray="100 100" d="M${x - gap + 10} 200H${x - 10}" stroke="${col === '#fff' ? '#9a88fc' : '#6f6988'}" stroke-width="7" stroke-linecap="round"/></svg>`, g).firstElementChild; gsap.set(l, { opacity: 0 }); tl.set(l, { opacity: 1 }, tt - .15); ft(l, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: .35, ease: 'power2.out' }, tt - .15); }
      const q = el(`<div class="abs" style="left:${x}px;top:120px;width:${wd}px;height:160px;border-radius:30px;${last ? 'background:linear-gradient(180deg,#7446ff,#5a23fc 60%,#4b16e3);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.3),0 24px 70px -20px rgba(90,35,252,.9)' : 'background:#231d36;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.32)'};display:flex;align-items:center;justify-content:center;font-size:${n === 2 ? 56 : 50}px;font-weight:560;letter-spacing:-.03em">${t}</div>`, g); rise(q, tt - .08, { y: 40, d: .65 }); S('pop', tt, .55); });
    rise($('.lt', g), at, { y: 40 }); return g; };
  const old = lane(150, 'The usual way', '#aaa4c4', [['Buy a tool', t1], ['Look for a problem to fix', lk]], a - .05);
  lane(520, 'Our way', '#fff', [['Find lost growth', f1], ['Put a number on it', f2], ['Decide what to build', f3, 1]], op + .1);
  tl.fromTo(w, { y: 170, scale: 1.1, transformOrigin: '30% 30%' }, { y: 160, scale: 1.12, duration: op - a, ease: LIN }, a - .3).to(w, { y: 0, scale: 1, duration: .9, ease: IO }, op - .3);
  tl.to(old, { opacity: .3, duration: .6, ease: IO2 }, op);
  tl.to(w, { y: -36, duration: .8, ease: IO }, ai - .35);
  const h = el(`<div class="h abs" style="left:130px;top:880px;font-size:72px"><span class="soft">${split('If AI isn’t the answer,')}</span> ${split('we’ll tell you.')}</div>`, cam), ws = $$('.w', h);
  ws.slice(0, 5).forEach((n, i) => rise(n, C('if AI', ai) - .1 + i * .15, { y: 50, d: .6 })); ws.slice(5).forEach((n, i) => rise(n, te - .1 + i * .13, { y: 50, d: .6 }));
  tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: end - a, ease: LIN }, a - .3);
  S('whoosh', a - .5, .4); S('whoosh', op - .4, .4); out(cam, end - .4);
}

/* ───────── 5 · the economics, as a driver tree ───────── */
{
  const a = C('We begin by'), q1 = C('How much does it cost you'), q2 = C('How many sales'), q3 = C('How much are you spending'), end = C('Let\'s say your');
  const cam = scene('s6', a - .3, end + .05);
  const w = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div>', cam);
  const NX = [-520, 960, 2440], NY = 1190;
  const svg = el(`<svg class="abs" style="left:0;top:0" width="1920" height="1080">${NX.map(x => `<path class="ln" pathLength="1" stroke-dasharray="1 1" d="M960 560 C960 800 ${x} 720 ${x} ${NY}" fill="none" stroke="#7a5cf5" stroke-width="7"/>`).join('')}</svg>`, w);
  const rootN = el(`<div class="panel" style="left:510px;top:330px;width:900px;height:250px;background:linear-gradient(180deg,#2a2147,#1a1529)"><div class="h abs" style="width:100%;text-align:center;top:64px;font-size:108px">Your economics</div></div>`, w);
  rise(rootN, C('economics of') - .5, { y: 80 });
  const lead = el(`<div class="h abs soft" style="left:0;width:1920px;top:210px;text-align:center;font-size:64px">${split('We begin by understanding')}</div>`, w);
  say(lead, 'We begin by understanding', a);
  $$('.ln', svg).forEach((l, i) => ft(l, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: IO }, C('of your business.', a) - .15 + i * .07));
  const mk = (i, title) => { const p = el(`<div class="panel" style="left:${NX[i] - 640}px;top:${NY}px;width:1280px;height:760px"><div class="h abs" style="left:64px;top:56px;font-size:68px">${title}</div></div>`, w); return p; };
  // acquisition cost equation
  const p1 = mk(0, 'Cost to acquire a customer');
  const box = (x, y, wd, t, s) => `<div class="abs bx" style="left:${x}px;top:${y}px;width:${wd}px;height:150px;border-radius:24px;background:#241e36;display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:540;letter-spacing:-.025em;${s || ''}">${t}</div>`;
  p1.insertAdjacentHTML('beforeend', box(64, 230, 330, 'Ad spend') + `<div class="abs bx soft" style="left:416px;top:270px;font-size:56px">+</div>` + box(470, 230, 330, 'Sales time') + `<div class="abs bx" style="left:64px;top:418px;width:736px;height:6px;border-radius:3px;background:#9a88fc"></div>` + box(64, 462, 736, 'New customers') + `<div class="abs bx soft" style="left:838px;top:382px;font-size:72px">=</div>` + box(920, 300, 296, '$?', 'height:242px;top:300px;font-size:150px;font-weight:560;background:linear-gradient(180deg,#7446ff,#5a23fc)'));
  $$('.bx', p1).forEach((n, i) => rise(n, q1 - .05 + i * .16, { y: 40, d: .7 }));
  // leak
  const p2 = mk(1, 'Opportunities going unconverted');
  const F = [['Leads', 1152], ['Proposal sent', 860], ['Followed up', 470], ['Won', 230]];
  F.forEach(([n, wd], i) => { const y = 200 + i * 132;
    const r = el(`<div class="abs" style="left:64px;top:${y}px;width:1152px;height:108px"><div class="lk abs" style="left:0;top:0;height:108px;width:${i ? F[i - 1][1] : 0}px;border-radius:20px;background:repeating-linear-gradient(115deg,rgba(248,113,113,.36) 0 10px,rgba(248,113,113,.12) 10px 22px)"></div><div class="fb abs" style="left:0;top:0;height:108px;width:${wd}px;border-radius:20px;background:linear-gradient(90deg,#5a23fc,#7c55ff)"></div><div class="abs" style="left:32px;top:30px;font-size:38px;font-weight:560;white-space:nowrap">${n}</div></div>`, p2);
    ft($('.fb', r), { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .8 }, q2 - .1 + i * .13);
    gsap.set($('.lk', r), { opacity: 0 }); ft($('.lk', r), { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, C('unconverted') - .25 + i * .1); });
  // manual process cost
  const p3 = mk(2, 'Spend on manual process');
  [['Re-entering client details', 1000], ['Chasing approvals', 760], ['Building reports', 880], ['Writing follow-ups', 620]].forEach(([n, wd], i) => {
    const r = el(`<div class="abs" style="left:64px;top:${196 + i * 134}px;width:1152px;height:120px"><div class="abs" style="font-size:38px;font-weight:520">${n}</div><div class="abs" style="left:0;top:62px;width:1152px;height:30px;border-radius:15px;background:#262036"></div><div class="f1 abs" style="left:0;top:62px;width:${wd}px;height:30px;border-radius:15px;background:#f0b45c"></div></div>`, p3);
    ft($('.f1', r), { width: 0 }, { width: wd, duration: 1, ease: 'expo.out' }, q3 - .1 + i * .1);
    tl.to($('.f1', r), { width: wd * .3, backgroundColor: '#52d6a4', duration: 1, ease: IO }, C('handled more') - .15 + i * .07); });
  // camera through the tree
  const view = (x, y, s) => ({ x: 960 - x * s, y: 540 - y * s, scale: s });
  const pv = i => view(NX[i], NY + 380, 1.12);
  tl.fromTo(w, view(960, 470, .82), { ...view(960, 480, .95), duration: q1 - a, ease: 'sine.out' }, a - .3);
  tl.to(w, { ...pv(0), duration: 1.05, ease: IO }, q1 - .62);
  tl.to(w, { ...pv(1), duration: 1.05, ease: IO }, q2 - .68);
  tl.to(w, { ...pv(2), duration: 1.05, ease: IO }, q3 - .68);
  tl.to(w, { ...view(NX[2], NY + 380, 1.2), duration: 2.6, ease: 'sine.inOut' }, q3 + .45);
  tl.fromTo(cam, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, a - .3);
  [q1, q2, q3].forEach(q => S('whoosh', q - .85, .45));
  out(cam, end - .4);
}

/* ───────── 6 · one hundred proposals ───────── */
const WIN = new Set([3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 47, 52, 58, 63, 66, 71, 77, 84, 90, 95]);
const PICK = [18, 41, 62];            // indexes into the 80
{
  const a = C('Let\'s say your'), h = C('100 proposals'), tw = C('only 20'), pc = C('paying customers'), q = C('What happens to'), who = C('Who\'s following');
  const im = C('Now, imagine'), th = C('just 3'), ge = C('with each generating'), two = C('$2,000'), pay = C('That\'s a potential');
  const cam = scene('s7', a - .3, who + .1);
  tl.set('#s7', { visibility: 'visible' }, im - .3).set('#s7', { visibility: 'hidden' }, pay + .3);
  const tiles = [];
  const lay = el('<div class="abs" style="inset:0"></div>', cam);
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, x = 150 + c * 90, y = 94 + r * 90;
    const t = el(`<div class="tile"><i></i><i></i><i></i><b>${icon.check}</b><em>${icon.check.replace('#fff', '#0b3324')}</em></div>`, lay);
    t._x = x; t._y = y; tiles.push(t); gsap.set(t, { x, y, opacity: 0 });
    const tt = a + .1 + (c + r) * (h + .1 - a) / 18;
    tl.fromTo(t, { x, y: y + 60, scale: .3, opacity: 0 }, { x, y, scale: 1, opacity: 1, duration: .7, ease: 'back.out(1.4)' }, tt);
  }
  S('ticks', h - 1.3, .6);
  const side = el('<div class="abs" style="left:1150px;top:0;width:700px;height:1080px"></div>', cam);
  const s1 = el('<div class="abs" style="left:0;top:270px;width:720px"><div class="h" style="font-size:230px;font-variant-numeric:tabular-nums"><span class="n">0</span></div><div class="h soft" style="font-size:58px;margin-top:8px">proposals every month</div></div>', side);
  rise(s1, a + .1); count($('.n', s1), 0, 100, a + .15, h + .55 - a, v => Math.round(v), 'power1.inOut');
  const s2 = el('<div class="abs" style="left:0;top:640px;width:720px"><div class="h" style="font-size:230px;color:#a48bff"><span class="n">0</span></div><div class="h soft" style="font-size:58px;margin-top:8px">become customers</div></div>', side);
  rise(s2, tw - .1); count($('.n', s2), 0, 20, tw, .9);
  tl.to(s1, { y: -130, duration: .9, ease: IO }, tw - .35); tl.to(s2, { y: -40, duration: .1 }, tw + 3);
  let wi = 0; const eighty = [];
  tiles.forEach((t, i) => {
    if (WIN.has(i)) { const tt = tw + .05 + wi++ * .045; ft($('b', t), { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' }, tt); tl.fromTo(t, { scale: 1 }, { keyframes: { scale: [1, 1.18, 1] }, duration: .5, ease: IO2 }, tt); }
    else eighty.push(t);
  });
  S('chime', tw + .1, .45);
  // the twenty leave, the lights drop, the rest become the number
  tl.to(eighty, { opacity: .42, duration: .8, ease: IO2 }, pc);
  S('dim', CE('paying customers.') - .1, .9);
  mood(.18, .25, CE('paying customers.') - .1, 1.1);
  tl.to(side, { opacity: 0, x: 60, duration: .5, ease: 'power2.in' }, CE('paying customers.') + .05);
  tiles.filter((_, i) => WIN.has(i)).forEach((t, i) => tl.to(t, { y: '-=1300', duration: .95, ease: 'power3.in' }, CE('paying customers.') + .02 + i * .018));
  const E8 = ['111111', '110011', '110011', '110011', '011110', '110011', '110011', '110011', '111111'], O = E8.map((r, i) => i === 4 ? '110011' : r);
  const spots = []; [[E8, 0], [O, 8]].forEach(([g, dx]) => g.forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') spots.push([x + dx, y]); })));
  if (spots.length !== 80 || eighty.length !== 80) throw new Error('numeral must use exactly 80 tiles');
  const PT = 84, ox = 960 - (14 * PT - 10) / 2, oy = 262;
  const order = [...eighty].sort((p, r) => p._x - r._x || p._y - r._y), so = [...spots].sort((p, r) => p[0] - r[0] || p[1] - r[1]);
  const mv = q - .55;
  order.forEach((t, i) => { const [x, y] = so[i]; t._nx = ox + x * PT; t._ny = oy + y * PT;
    tl.to(t, { x: t._nx, y: t._ny, opacity: .95, duration: 1.15, ease: IO }, mv + (i % 13) * .022); });
  S('whoosh', mv - .1, .6);
  const ask = el(`<div class="h abs" style="left:0;width:1920px;top:104px;text-align:center;font-size:92px">${split('What happens to the remaining')}</div>`, cam);
  say(ask, 'What happens to the remaining', q);
  tl.fromTo(cam, { scale: 1, x: 0, y: 0 }, { scale: 1.05, x: 0, y: 0, duration: q - h + 1, ease: 'sine.inOut' }, h);
  // fly into one of them
  const z = order[27], zx = z._nx + 37, zy = z._ny + 37;
  tl.to(ask, { opacity: 0, duration: .25, ease: 'power1.in' }, who - .5);
  tl.to(cam, { scale: 15, x: (960 - zx) * 15, y: (540 - zy) * 15, duration: .72, ease: 'power3.in' }, who - .62);
  S('whoosh', who - .75, .7);

  // ── later: three of the eighty come back
  const GX = 960 - (16 * 90 - 16) / 2, GY = 270;
  tl.set(cam, { scale: 1, x: 0, y: 0, opacity: 1, filter: 'blur(0px)' }, im - .32);
  order.forEach((t, i) => { const c = i % 16, r = Math.floor(i / 16); t._gx = GX + c * 90; t._gy = GY + r * 90;
    tl.set(t, { x: t._gx, y: t._gy, opacity: 0, scale: .6 }, im - .32);
    tl.to(t, { opacity: .5, scale: 1, duration: .6 }, im - .28 + (c + r) * .022); });
  tl.fromTo(cam, { scale: 1, x: 0, y: 0 }, { scale: 1.07, x: 0, y: 0, duration: pay - .6 - im + .3, ease: LIN }, im - .3);
  const pre = el(`<div class="h abs soft" style="left:0;width:1920px;top:116px;text-align:center;font-size:72px">${split('Imagine that system helped you close')}</div>`, cam);
  say(pre, 'imagine that system helped you close', im); tl.to(pre, { opacity: 0, y: -40, duration: .28, ease: 'power2.in' }, th - .36);
  const t3 = el(`<div class="h abs" style="left:0;width:1920px;top:104px;text-align:center;font-size:92px"><span class="w">Just</span> <span class="w" style="color:#7ff0c6">3</span> <span class="w">of the 80.</span></div>`, cam);
  $$('.w', t3).forEach((w, i) => rise(w, th - .1 + i * .16));
  const pick = PICK.map(i => order[i]);
  pick.forEach((t, i) => { const tt = th + .1 + i * .3;
    ft($('em', t), { opacity: 0 }, { opacity: 1, duration: .25, ease: 'power2.out' }, tt);
    tl.to(t, { opacity: 1, scale: 1.45, duration: .5, ease: 'back.out(2)' }, tt); S('chime', tt, .32 + i * .08); });
  tl.to(order.filter(t => !pick.includes(t)), { opacity: .16, duration: .8, ease: IO2 }, th + .1);
  mood(.7, .6, im, 1.4);
  // equation
  const eq = ge - .1;
  tl.to(order.filter(t => !pick.includes(t)), { opacity: 0, scale: .7, duration: .6, ease: 'power2.in', stagger: { amount: .2 } }, eq);
  tl.to(t3, { opacity: 0, y: -40, duration: .4, ease: 'power2.in' }, eq);
  const EX = [250, 760, 1270];
  pick.forEach((t, i) => {
    tl.to(t, { x: EX[i] + 163, y: 270, scale: 2.1, duration: 1, ease: IO }, eq + i * .06);
    const v = el(`<div class="abs h" style="left:${EX[i]}px;top:440px;width:400px;text-align:center;font-size:116px">$2,000</div>`, cam);
    rise(v, two - .1 + i * .14, { y: 60 }); S('pop', two + i * .14, .5);
  });
  const mo = el('<div class="abs h" style="left:0;width:1920px;top:660px;text-align:center;font-size:84px">$6,000 <span class="soft">in gross profit, every month</span></div>', cam);
  rise(mo, C('in gross profit.') - .05);
  tl.fromTo(lay, { scale: 1 }, { scale: 1, duration: .1 }, eq);
  tl.to(cam, { scale: .3, opacity: 0, filter: 'blur(14px)', duration: .6, ease: 'power3.in' }, pay - .6);
  S('riser', pay - 1.65, .8);
  tl.to('#tag', { opacity: 1, duration: .5 }, h).to('#tag', { opacity: 0, duration: .3 }, C('that analyzes') - .6).to('#tag', { opacity: 1, duration: .4 }, C('coordinates personalized') + .3).to('#tag', { opacity: 0, duration: .3 }, C('Now, imagine') - .4).to('#tag', { opacity: 1, duration: .5 }, th).to('#tag', { opacity: 0, duration: .3 }, C('That\'s how we') - .4);
}

/* ───────── 7 · nobody owns it ───────── */
{
  const a = C('Who\'s following'), b = C('How frequently?'), c = C('Do you even'), end = C('We could engineer');
  const cam = scene('s8', a - .1, end + .05);
  const p = el(`<div class="panel" style="left:260px;top:130px;width:1400px;height:820px"><div class="h abs" style="left:72px;top:60px;font-size:84px">Proposal 1047</div><div class="abs chip" style="right:72px;top:76px;height:60px;font-size:30px;border-radius:30px;background:#33293d;color:#f0b45c">No response</div></div>`, cam);
  const rows = [["Who’s following up?", 'No one assigned', a], ['How frequently?', 'Once, 23 days ago', b], ["Why didn’t they buy?", 'Unknown', c]].map(([q, v, t], i) => {
    const r = el(`<div class="abs" style="left:40px;top:${214 + i * 190}px;width:1320px;height:172px;border-radius:26px"><div class="hl abs" style="inset:0;border-radius:26px;background:#251e39;box-shadow:inset 0 0 0 2px rgba(154,136,252,.4);opacity:0"></div><div class="abs" style="left:34px;top:62px;font-size:46px;color:#aaa4c4">${q}</div><div class="v abs" style="right:36px;top:52px;font-size:60px;font-weight:560;letter-spacing:-.03em;color:#ff8f8f">${v}</div></div>`, p);
    gsap.set($('.v', r), { opacity: 0 });
    ft($('.hl', r), { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' }, t - .12);
    if (i < 2) tl.to($('.hl', r), { opacity: 0, duration: .4 }, [b, c][i] - .12);
    const vt = [CE('up with them?') - .45, b + .25, C('why they') + .1][i];
    ft($('.v', r), { opacity: 0, x: 50, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: .6 }, vt); S('pop', vt, .7);
    return r;
  });
  tl.fromTo(cam, { scale: .55, opacity: 0, rotationX: 0 }, { scale: 1, opacity: 1, duration: .8 }, a - .1);
  tl.to(cam, { scale: 1.09, duration: end - a - .6, ease: 'sine.inOut' }, a + .5);
  tl.fromTo(p, { rotationY: 9, rotationX: 5 }, { rotationY: -5, rotationX: 2, duration: end - a, ease: 'sine.inOut' }, a - .1);
  out(cam, end - .38);
}

/* ───────── 8 · the system at work ───────── */
{
  const a = C('We could engineer'), an = C('that analyzes'), pi = C('identifies purchasing'), co = C('coordinates personalized'), br = C('and brings interested'), st = C('with your sales team.'), end = C('It connects the');
  const cam = scene('s9', a - .3, end + .05);
  mood(1, 1, a - .2, 1.2);
  const lead = el(`<div class="h abs soft" style="left:0;width:1920px;top:300px;text-align:center;font-size:64px">${split('We could engineer')}</div>`, cam);
  say(lead, 'We could engineer', a); tl.to(lead, { opacity: 0, filter: 'blur(14px)', duration: .42, ease: 'power2.in' }, an - .5);
  const say1 = el(`<div class="h abs" style="left:0;width:1920px;top:400px;text-align:center;font-size:150px">${split('an intelligent')}<br>${split('system')}</div>`, cam);
  $$('.w', say1).forEach((w, i) => rise(w, C('intelligent system') - .15 + i * .22, { y: 80 }));
  tl.to(say1, { opacity: 0, scale: 1.25, filter: 'blur(14px)', duration: .42, ease: 'power2.in' }, an - .5);
  const w = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform-style:preserve-3d"></div>', cam);
  const app = el('<div class="panel" style="left:110px;top:60px;width:1700px;height:960px;border-radius:32px;background:#110f19"></div>', w);
  // left: opportunities
  const L = el('<div class="abs" style="left:0;top:0;width:900px;height:960px;border-right:1.5px solid rgba(154,136,252,.16);overflow:hidden;border-radius:32px 0 0 32px"><div class="abs pt" style="left:44px;top:40px;font-size:46px">Open proposals</div></div>', app);
  const R = [['Proposal 1047', 'Asked about start dates', 94], ['Proposal 1052', 'Said the price was high', 41], ['Proposal 1061', 'Opened it 4 times', 82], ['Proposal 1066', 'Went with someone else', 12], ['Proposal 1070', 'Waiting on a partner', 73], ['Proposal 1074', 'No reply yet', 28]];
  const rank = [...R.keys()].sort((x, y) => R[y][2] - R[x][2]);
  const rows = R.map(([n, why, sc], i) => {
    const hot = sc > 70;
    const r = el(`<div class="abs" style="left:24px;top:124px;width:852px;height:122px;border-radius:20px;background:#1a1626"><div class="abs" style="left:28px;top:20px;font-size:32px;font-weight:560">${n}</div><div class="why abs" style="left:28px;top:64px;font-size:28px;color:#c3b6fe">${why}</div><div class="sk abs" style="left:28px;top:72px;width:260px;height:18px;border-radius:9px;background:#2b2440"></div><div class="tr abs" style="right:120px;top:54px;width:250px;height:14px;border-radius:7px;background:#2b2440"><div class="in abs" style="left:0;top:0;height:14px;width:${sc}%;border-radius:7px;background:${hot ? '#52d6a4' : '#5f5583'}"></div></div><div class="sc2 abs" style="right:28px;top:38px;font-size:38px;font-weight:560;color:${hot ? '#7ff0c6' : '#8d86a8'};font-variant-numeric:tabular-nums">0</div></div>`, L);
    gsap.set(r, { y: i * 136 }); gsap.set([$('.why', r), $('.tr', r), $('.sc2', r)], { opacity: 0 });
    const hit = an + .35 + i * .17;
    ft($('.why', r), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .5 }, hit); tl.to($('.sk', r), { opacity: 0, duration: .2 }, hit);
    tl.to(r, { backgroundColor: '#3a2a78', duration: .1, ease: LIN }, hit - .05).to(r, { backgroundColor: '#1a1626', duration: .5, ease: 'power1.out' }, hit + .1);
    ft([$('.tr', r), $('.sc2', r)], { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' }, pi - .1 + i * .04);
    ft($('.in', r), { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .8 }, pi + i * .05); count($('.sc2', r), 0, sc, pi + i * .05, .7);
    tl.fromTo(r, { y: i * 136 }, { y: rank.indexOf(i) * 136, duration: .8, ease: IO }, C('purchasing intent') + .42);
    if (!hot) tl.to(r, { opacity: .38, duration: .5 }, C('purchasing intent') + .8);
    return r;
  });
  const beam = el('<div class="abs" style="left:0;top:110px;width:900px;height:120px;background:linear-gradient(180deg,transparent,rgba(124,85,255,.5) 92%,#c3b6fe 100%)"></div>', L);
  gsap.set(beam, { opacity: 0 }); tl.set(beam, { opacity: 1 }, an + .1); tl.fromTo(beam, { y: -120 }, { y: 860, duration: 1.35, ease: 'power1.inOut' }, an + .1).to(beam, { opacity: 0, duration: .2 }, an + 1.4);
  // right: conversation
  const Q = el('<div class="abs" style="left:900px;top:0;width:800px;height:960px"><div class="abs pt" style="left:48px;top:40px;font-size:46px">Follow-up</div><div class="abs" style="left:48px;top:112px;font-size:30px;color:#aaa4c4">Proposal 1047</div></div>', app);
  const days = ['Text today', 'Email Thu', 'Call Mon'].map((d, i) => { const n = el(`<div class="chip abs" style="left:${48 + i * 236}px;top:176px;width:220px;justify-content:center;height:62px;border-radius:31px;font-size:28px">${d}</div>`, Q); rise(n, co - .05 + i * .14, { y: 30, d: .6 }); return n; });
  tl.to(days[0], { backgroundColor: '#5a23fc', color: '#fff', duration: .3 }, C('personalized'));
  const msg = el('<div class="abs" style="left:48px;top:276px;width:640px;height:214px;border-radius:30px 30px 30px 8px;background:#5a23fc;padding:32px 36px;font-size:38px;line-height:1.3;font-weight:480"><span class="t"></span></div>', Q);
  rise(msg, co + .3, { y: 40, d: .6 });
  type($('.t', msg), 'You asked about start dates. We can start the week of the 14th. Want me to hold it for you?', co + .45, 1.75);
  S('typing', co + .4, .4);
  const rep = el('<div class="abs" style="right:48px;top:516px;width:560px;height:150px;border-radius:30px 30px 8px 30px;background:#2a2440;padding:30px 36px;font-size:38px;line-height:1.3;font-weight:480">Yes, still interested. Can we talk Thursday?</div>', Q);
  rise(rep, C('interested customers') - .05, { y: 50, d: .6 }); S('chime', C('interested customers'), .5);
  const book = el(`<div class="abs" style="left:48px;top:700px;width:704px;height:170px;border-radius:28px;background:linear-gradient(180deg,#1f3a35,#182b2a);box-shadow:inset 0 0 0 2px rgba(82,214,164,.55)"><div class="av abs" style="left:32px;top:37px;width:96px;height:96px;font-size:36px;background:#52d6a4;color:#0b1a15">JT</div><div class="abs" style="left:156px;top:40px;font-size:40px;font-weight:560">Call with your sales team</div><div class="abs" style="left:156px;top:94px;font-size:32px;color:#a9dccb">Thursday, 10:00 am</div></div>`, Q);
  rise(book, C('back into conversations') - .05, { y: 60, d: .7 }); S('pop', C('back into conversations'), .8);
  // camera
  const view = (x, y, s) => ({ x: 960 - x * s, y: 540 - y * s, scale: s });
  gsap.set(w, { opacity: 0 });
  tl.fromTo(w, { opacity: 0, ...view(560, 420, .9), rotationX: 26, rotationY: 14 }, { opacity: 1, ...view(610, 500, 1.34), rotationX: 7, rotationY: 7, duration: 1.2 }, an - .22);
  tl.to(w, { ...view(620, 430, 1.5), rotationX: 0, rotationY: 5, duration: 1.4, ease: IO }, pi - .5);
  tl.to(w, { ...view(1405, 400, 1.42), rotationY: -5, duration: 1.15, ease: IO }, co - .5);
  tl.to(w, { ...view(1405, 660, 1.42), rotationY: -3, duration: 1.1, ease: IO }, br - .1);
  tl.to(w, { ...view(960, 540, 1), rotationY: 0, duration: 1.3, ease: IO }, st - .1);
  S('whoosh', an - .5, .28); S('whoosh', co - .7, .45);
  out(cam, end - .36);
}

/* ───────── 8b · the same tools, connected ───────── */
{
  const a = C('It connects the'), t0 = C('the tools you', a), kn = C('so it knows'), hi = C('client\'s history'), ow = C('And you own'), end = C('Now, imagine');
  const cam = scene('s9b', a - .3, end + .05), w = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div>', cam);
  const view = (x, y, s, cy = 540) => ({ x: 960 - x * s, y: cy - y * s, scale: s });
  const fr = el('<svg class="abs" style="left:0;top:0" width="1920" height="1080"><rect class="fr" pathLength="1" x="-20" y="70" width="1960" height="940" rx="56" fill="rgba(116,70,255,.07)" stroke="#9a88fc" stroke-width="7" stroke-dasharray="1 1"/></svg>', w);
  const svg = el(`<svg class="abs" style="left:0;top:0" width="1920" height="1080">${['M740 320 H960', 'M1180 320 H960', 'M960 640 V320', 'M640 805 H440', 'M1280 805 H1480'].map(d => `<path pathLength="1" d="${d}" fill="none" stroke="#9a88fc" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 1"/>`).join('')}</svg>`, w);
  const win = tools(w);
  win.forEach(({ n, rot, cx, cy }, i) => { gsap.set(n, { opacity: 0 }); tl.fromTo(n, { opacity: 0, rotation: rot * 2, x: (cx - 960) * .25, y: (cy - 540) * .25 }, { opacity: 1, rotation: 0, x: 0, y: 0, duration: .95 }, a - .3 + i * .04); });
  const hub = el(`<div class="btn abs" style="left:882px;top:242px;width:156px;height:156px;border-radius:44px"><svg width="70" height="94" viewBox="0 0 620 833"><path fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg></div>`, w);
  gsap.set(hub, { scale: 0 }); ft(hub, { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(1.8)' }, a + .2);
  $$('path', svg).forEach((p, i) => { gsap.set(p, { opacity: 0 }); tl.set(p, { opacity: 1 }, t0 - .05); ft(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .7, ease: 'power3.out' }, t0 - .05 + i * .07); });
  S('pop', t0, .7);
  win.forEach(({ n }, i) => ft($('.gd', n), { opacity: 0 }, { opacity: 1, duration: .4, ease: 'power2.out' }, kn + .1 + i * .1));
  [[1, '555-0142'], [3, 'Reeves Group'], [4, 'Address matched']].forEach(([i, t]) => tl.set($('.ph', win[i].n), { textContent: t, color: '#7ff0c6' }, kn + .2 + i * .1)); S('chime', kn + .15, .5);
  rise(el('<div class="chip abs" style="left:800px;top:424px;width:320px;height:70px;border-radius:35px;font-size:32px;justify-content:center;background:#1f3a35;color:#a9f3d6;box-shadow:inset 0 0 0 2px rgba(82,214,164,.6)">One full history</div>', w), hi - .1, { y: 24, d: .6 });
  const h = el(`<div class="h abs" style="left:0;width:1920px;top:60px;text-align:center;font-size:108px">${split('You own the system.')}</div>`, cam);
  say(h, 'you own the system.', ow, { y: 60 });
  tl.fromTo(w, view(960, 540, .86), { ...view(960, 540, .97), duration: ow - a - .2, ease: 'sine.inOut' }, a - .3);
  tl.to(w, { ...view(960, 540, .8, 615), duration: 1, ease: IO }, ow - .35);
  gsap.set($('.fr', fr), { opacity: 0 }); tl.set($('.fr', fr), { opacity: 1 }, ow - .05); ft($('.fr', fr), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, ow - .05);
  S('whoosh', a - .5, .4); out(cam, end - .36);
}

/* ───────── 9 · seventy-two thousand ───────── */
{
  const a = C('That\'s a potential'), n = C('$72,000'), g = C('in additional annual'), b = C('before implementation'), end = C('That\'s how we');
  tl.fromTo('#flood', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'expo.out', immediateRender: false }, a - .12);
  tl.fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .7, ease: IO, immediateRender: false }, end - .42);
  const o = el('<div class="abs" style="inset:0;visibility:hidden"><div class="cam"></div></div>', $('#over')), cam = o.firstElementChild;
  tl.set(o, { visibility: 'visible' }, a - .2).set(o, { visibility: 'hidden' }, end + .1);
  const bars = [];
  for (let i = 0; i < 12; i++) { const h = (i + 1) / 12 * 430; const q = el(`<div class="abs" style="left:${150 + i * 136}px;bottom:0;width:120px;height:${h + 40}px;border-radius:18px 18px 0 0;background:linear-gradient(180deg,rgba(255,255,255,${.24 + i * .035}),rgba(255,255,255,.05))"></div>`, cam); bars.push(q);
    ft(q, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .9 }, n - .1 + i * .06); }
  const pot = el('<div class="h abs" style="left:150px;top:112px;font-size:72px">A potential</div>', cam); rise(pot, C('potential $72,000') - .12);
  const big = el(`<div class="h abs" style="left:134px;top:186px;font-size:360px;letter-spacing:-.055em;font-variation-settings:'opsz' 32">${odo('$72,000', 1)}</div>`, cam);
  rise(big, n - .2, { y: 120 }); roll(big, n - .2, 1.15);
  S('impact', n - .05, .42); S('ticks', n - .15, .35);
  const sub = el(`<div class="h abs" style="left:150px;top:566px;font-size:72px">${split('in additional annual gross profit')}</div>`, cam); say(sub, 'in additional annual gross profit', n);
  const dis = el('<div class="abs h" style="left:150px;top:668px;font-size:52px;font-weight:480;letter-spacing:-.025em;opacity:0">Before implementation and operating costs</div>', cam); rise(dis, b - .1, { y: 30 });
  tl.to(bars, { opacity: .45, duration: .6, ease: IO2 }, b - .1);
  const math = el('<div class="abs" style="right:150px;top:128px;font-size:44px;font-weight:500;text-align:right;letter-spacing:-.02em">3 customers × $2,000 × 12 months</div>', cam); rise(math, n + .9, { y: 24 });
  tl.fromTo(cam, { scale: 1, transformOrigin: '20% 60%' }, { scale: 1.045, duration: end - a, ease: LIN }, a - .1);
  tl.to(cam, { opacity: 0, y: -120, duration: .26, ease: 'power2.in' }, end - .56);
  S('whoosh', end - .6, .5);
}

/* ───────── 10 · the method ───────── */
{
  const a = C('That\'s how we'), i1 = C('We identify the'), i2 = C('quantify its'), i3 = C('and engineer the'), end = C('We can also');
  const c0 = scene('s10', a - .2, i1 + .05);
  const h = el(`<div class="h abs" style="left:0;width:1920px;top:350px;text-align:center;font-size:168px">${split("That’s how we")}<br>${split('approach AI.')}</div>`, c0);
  say(h, "That's how we approach artificial", a, { y: 80 }); tl.fromTo(c0, { scale: 1 }, { scale: 1.07, duration: i1 - a, ease: LIN }, a - .2); out(c0, i1 - .42);
  const cam = scene('s11', i1 - .25, end + .05);
  const w = el('<div class="abs" style="inset:0;transform-style:preserve-3d"></div>', cam);
  const PX = [90, 680, 1270], at = [i1, i2, i3];
  const names = ['Identify', 'Quantify', 'Engineer'], sub = ['the opportunity', 'the financial impact', 'around your business'];
  const ps = PX.map((x, i) => el(`<div class="panel" style="left:${x}px;top:170px;width:560px;height:740px"><div class="art abs" style="left:0;top:0;width:560px;height:480px"></div><div class="h abs" style="left:48px;top:512px;font-size:84px">${names[i]}</div><div class="abs soft" style="left:48px;top:618px;font-size:42px;letter-spacing:-.025em">${sub[i]}</div></div>`, w));
  const [A, B, D] = ps.map(p => $('.art', p));
  for (let i = 0; i < 20; i++) { const t = el(`<div class="tile" style="left:${49 + (i % 5) * 97}px;top:${62 + (i / 5 | 0) * 97}px"><i></i><i></i><i></i><b></b><em>${icon.check.replace('#fff', '#0b3324')}</em></div>`, A); if ([7, 11, 18].includes(i)) { ft($('em', t), { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' }, i1 + .4 + i * .02); } else tl.to(t, { opacity: .4, duration: .5 }, i1 + .5); }
  for (let i = 0; i < 8; i++) { const q = el(`<div class="bar" style="left:${48 + i * 59}px;bottom:20px;width:46px;height:${(i + 1) / 8 * 360 + 20}px;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,#a792ff,#5a23fc)"></div>`, B); ft(q, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8 }, i2 + .05 + i * .06); }
  D.innerHTML = `<svg class="abs" style="left:0;top:0" width="560" height="480">${[[110, 120], [110, 390], [450, 120], [450, 390]].map(([x, y]) => `<path class="cn" pathLength="1" stroke-dasharray="1 1" d="M280 255 C${x} 255 ${(x + 280) / 2} ${y} ${x} ${y}" fill="none" stroke="#9a88fc" stroke-width="6"/>`).join('')}</svg>` + [['CRM', 110, 120], ['Phone', 110, 390], ['Calendar', 450, 120], ['Team', 450, 390]].map(([n, x, y]) => `<div class="nd abs" style="left:${x - 86}px;top:${y - 42}px;width:172px;height:84px;border-radius:20px;background:#2b2440;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:540">${n}</div>`).join('') + `<div class="hb abs btn" style="left:204px;top:179px;width:152px;height:152px;border-radius:40px"><svg width="70" height="94" viewBox="0 0 620 833"><path fill="#fff" fill-rule="evenodd" d="${crestPath}"/></svg></div>`;
  $$('.nd', D).forEach((n, i) => rise(n, i3 + .05 + i * .07, { y: 24, d: .6 }));
  ft($('.hb', D), { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(1.7)' }, C('solution around') - .1);
  $$('.cn', D).forEach((n, i) => ft(n, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.out' }, C('solution around') + .25 + i * .06));
  ps.forEach((p, i) => { gsap.set(p, { opacity: 0 }); tl.fromTo(p, { opacity: 0, y: 140, rotationX: -20 }, { opacity: 1, y: 0, rotationX: 0, duration: 1 }, at[i] - .2); S('pop', at[i], .7); if (i < 2) tl.to(p, { opacity: .5, duration: .5, ease: IO2 }, at[i + 1]); });
  tl.to(ps, { opacity: 1, duration: .5 }, C('existing business.') - .1);
  tl.fromTo(w, { rotationY: 8 }, { rotationY: -3, duration: end - i1, ease: 'sine.inOut' }, i1 - .25);
  const foc = (x, s) => ({ x: (960 - x) * s, scale: s });
  tl.fromTo(w, foc(370, 1.2), { ...foc(370, 1.24), duration: i2 - i1 - .1, ease: LIN }, i1 - .25);
  tl.to(w, { ...foc(665, 1.12), duration: .9, ease: IO }, i2 - .4).to(w, { ...foc(960, 1), duration: .95, ease: IO }, i3 - .45);
  out(cam, end - .42);
}

/* ───────── 10b · clients who have not called yet ───────── */
{
  const a = C('We can also'), nc = C('new clients'), ss = C('showing signs'), rb = C('ready to buy'), bf = C('before they contact'), end = C('Now, you might think');
  const cam = scene('s11b', a - .3, end + .05), w = el('<div class="abs" style="inset:0"></div>', cam);
  const F = [690, 470, 540, 330];
  const SG = [['Hiring fast', 210, 330, 1], ['Opening a new office', 1300, 330, -1], ['New leadership', 210, 850, 1], ['Contract up for renewal', 1300, 850, -1]];
  const hit = (x, y) => (x > F[0] - 70 && x < F[0] + F[2] + 20 && y > F[1] - 70 && y < F[1] + F[3] + 20) || SG.some(([, sx, sy]) => x > sx - 70 && x < sx + 430 && y > sy - 80 && y < sy + 130);
  const svg = el(`<svg class="abs" style="left:0;top:0" width="1920" height="1080">${SG.map(([, x, y]) => { const l = x < 960, X = l ? x + 410 : x, Y = y + 55, tx = l ? F[0] : F[0] + F[2], ty = Y < 600 ? F[1] + 90 : F[1] + 240; return `<path class="ln" pathLength="1" stroke-dasharray="1 1" d="M${X} ${Y} C${(X + tx) / 2} ${Y} ${(X + tx) / 2} ${ty} ${tx} ${ty}" fill="none" stroke="#7ff0c6" stroke-width="7" stroke-linecap="round"/>`; }).join('')}</svg>`, w);
  gsap.set($$('.ln', svg), { opacity: 0 });
  for (let r = 0; r < 8; r++) for (let c = 0; c < 17; c++) { const x = 32 + c * 110 + (r % 2) * 40, y = 250 + r * 104; if (hit(x, y) || x > 1860) continue;
    const t = el(`<div class="abs" style="left:${x}px;top:${y}px;width:44px;height:44px;border-radius:10px;background:#231d36;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.26)"></div>`, w); gsap.set(t, { opacity: 0 });
    tl.fromTo(t, { opacity: 0, scale: .4 }, { opacity: .6, scale: 1, duration: .6 }, a + .1 + Math.hypot(x - 960, y - 620) / 2100); }
  const pipe = el(`<div class="panel" style="left:${F[0]}px;top:${F[1]}px;width:${F[2]}px;height:${F[3]}px"><div class="abs pt" style="left:40px;top:32px">Your pipeline</div></div>`, w);
  rise(pipe, a - .2, { y: 60 });
  for (let i = 0; i < 10; i++) { const own = i < 6, t = el(`<div class="tile" style="left:${40 + (i % 5) * 97}px;top:${118 + (i / 5 | 0) * 97}px"><i></i><i></i><i></i>${own ? '' : `<em>${icon.check.replace('#fff', '#0b3324')}</em>`}</div>`, pipe);
    if (!own) { gsap.set(t, { opacity: 0 }); tl.fromTo(t, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)' }, bf + .45 + (i - 6) * .12); ft($('em', t), { opacity: 0 }, { opacity: 1, duration: .1 }, bf + .4); S('chime', bf + .5 + (i - 6) * .12, .22); } }
  SG.forEach(([n, x, y], i) => { const q = el(`<div class="abs" style="left:${x}px;top:${y}px;width:410px;height:110px;border-radius:26px;background:#2c2450;box-shadow:inset 0 0 0 2px rgba(154,136,252,.55)"><div class="ok abs" style="inset:0;border-radius:26px;background:linear-gradient(180deg,#1f3a35,#182b2a);box-shadow:inset 0 0 0 2.5px rgba(82,214,164,.75);opacity:0"></div><div class="abs" style="left:0;width:100%;top:34px;text-align:center;font-size:34px;font-weight:540;letter-spacing:-.025em;white-space:nowrap">${n}</div></div>`, w);
    rise(q, ss - .1 + i * .13, { y: 30, d: .6 }); S('pop', ss + i * .13, .5);
    ft($('.ok', q), { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out' }, rb - .05 + i * .07); });
  $$('.ln', svg).forEach((l, i) => { tl.set(l, { opacity: 1 }, bf - .1); ft(l, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, bf - .1 + i * .06); });
  const h = el(`<div class="h abs" style="left:0;width:1920px;top:96px;text-align:center;font-size:96px"><span>${split('New clients,')}</span> <span class="lav">${split('before they contact you.')}</span></div>`, cam), ws = $$('.w', h);
  ws.slice(0, 2).forEach((n, i) => rise(n, nc - .1 + i * .14, { y: 60 })); ws.slice(2).forEach((n, i) => rise(n, bf - .1 + i * .14, { y: 60 }));
  tl.fromTo(w, { scale: 1.45, transformOrigin: '50% 58%' }, { scale: 1, duration: 1.5, ease: IO }, a - .3);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: end - a, ease: LIN }, a - .3);
  S('whoosh', a - .5, .4); out(cam, end - .4);
}

/* ───────── 10c · three things they might be thinking ───────── */
/** The worry in large type. It is struck through once it has been answered. */
const worry = (cam, words, at, off) => {
  rise(el('<div class="abs soft" style="left:150px;top:92px;font-size:50px;letter-spacing:-.025em">You might think</div>', cam), at - .1, { y: 24 });
  const h = el(`<div class="h abs" style="left:150px;top:158px;font-size:96px;white-space:nowrap">${split(words)}<div class="st abs" style="left:-8px;right:-8px;top:58px;height:8px;border-radius:4px;background:#9a88fc;transform-origin:0 50%"></div></div>`, cam);
  $$('.w', h).forEach((n, i) => rise(n, at + .55 + i * .13, { y: 60, d: .7 }));
  gsap.set($('.st', h), { scaleX: 0 }); ft($('.st', h), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: IO }, off); tl.to($$('.w', h), { color: '#8d86a8', duration: .4 }, off + .1); S('pop', off, .5);
};
{ // the software stays
  const a = C('Now, you might think'), no = C('But the tools usually'), g = C('The gaps between'), so = C('So we build around'), wh = C('wherever those tools'), end = C('You might think AI');
  const cam = scene('sf1', a - .3, end + .05); worry(cam, 'you’d have to replace your software.', a, no);
  const w = el('<div class="abs" style="inset:0"></div>', cam), X = i => 150 + i * 340;
  const fr = el('<svg class="abs" style="left:0;top:0" width="1920" height="1080"><rect class="fr" pathLength="100" stroke-dasharray="100 100" x="96" y="426" width="1728" height="368" rx="60" fill="rgba(116,70,255,.10)" stroke="#9a88fc" stroke-width="7"/></svg>', w);
  gsap.set($('.fr', fr), { opacity: 0 }); tl.set($('.fr', fr), { opacity: 1 }, so - .05); ft($('.fr', fr), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, so - .05);
  for (let i = 0; i < 4; i++) { const x = X(i) + 260, z = el(`<div class="abs" style="left:${x + 6}px;top:560px;width:68px;height:100px;border-radius:16px;background:repeating-linear-gradient(115deg,rgba(248,113,113,.75) 0 7px,rgba(248,113,113,.2) 7px 15px)"></div>`, w); gsap.set(z, { opacity: 0 });
    ft(z, { opacity: 0, scaleY: .3 }, { opacity: 1, scaleY: 1, duration: .4, ease: 'back.out(2)' }, g + i * .09); tl.to(z, { opacity: 0, duration: .25 }, so + .1 + i * .08);
    const l = el(`<div class="abs" style="left:${x - 6}px;top:601px;width:92px;height:18px;border-radius:9px;background:linear-gradient(90deg,#9a88fc,#c3b6fe);transform-origin:0 50%"></div>`, w); gsap.set(l, { scaleX: 0 }); ft(l, { scaleX: 0 }, { scaleX: 1, duration: .4, ease: IO }, so + .15 + i * .1); S('pop', g + i * .09, .3); }
  TOOLS.forEach(([t, col], i) => { const q = el(`<div class="panel" style="left:${X(i)}px;top:480px;width:260px;height:260px"><div class="abs" style="left:92px;top:58px;width:76px;height:76px;border-radius:22px;background:${col}"></div><div class="abs" style="left:0;width:100%;top:168px;text-align:center;font-size:42px;font-weight:560;letter-spacing:-.03em">${t}</div></div>`, w); rise(q, C('the software you') - .1 + i * .09, { y: 70, d: .7 }); });
  rise(el('<div class="h abs" style="left:0;width:1920px;top:850px;text-align:center;font-size:72px">Built around what you already use</div>', w), so + .5, { y: 40 });
  rise(el('<div class="abs soft" style="left:0;width:1920px;top:946px;text-align:center;font-size:42px;letter-spacing:-.02em">Wherever those tools allow it</div>', w), wh, { y: 24 });
  tl.fromTo(cam, { scale: 1 }, { scale: 1.04, duration: end - a, ease: LIN }, a - .3); S('chime', so + .5, .4); S('whoosh', a - .5, .4); out(cam, end - .4);
}
{ // people approve what matters
  const a = C('You might think AI'), la = C('Left alone'), it = C('it could.', la), tw = C('That\'s why your team'), ct = C('stays in control'), ap = C('and approves'), end = C('And you might think');
  const cam = scene('sf2', a - .3, end + .05); worry(cam, 'AI will say the wrong thing.', a, tw - .1);
  const p = el('<div class="panel" style="left:150px;top:400px;width:1620px;height:560px"><div class="abs" style="left:60px;top:48px;font-size:44px;font-weight:560;letter-spacing:-.025em">Draft to Dana R.</div><div class="ms abs" style="left:60px;top:136px;width:1500px;height:220px;border-radius:34px;background:#2a2440;padding:44px 48px;font-size:56px;line-height:1.3;font-weight:480;letter-spacing:-.02em"></div></div>', cam);
  rise(p, a + .5, { y: 80 });
  const m1 = el('<div class="abs" style="left:48px;right:48px;top:44px">Yes, we <span class="bd" style="border-radius:12px;padding:0 10px;margin:0 -10px">guarantee</span> a March start.</div>', $('.ms', p)), m2 = el('<div class="abs" style="left:48px;right:48px;top:44px">March looks possible. Can we confirm on a quick call?</div>', $('.ms', p));
  gsap.set(m2, { opacity: 0 }); tl.to($('.bd', m1), { backgroundColor: 'rgba(248,113,113,.38)', color: '#ffc4c4', duration: .3 }, la + .1);
  const s1 = (t, bg, c) => { const q = el(`<div class="chip abs" style="right:60px;top:42px;height:66px;border-radius:33px;font-size:34px;background:${bg};color:${c}">${t}</div>`, p); gsap.set(q, { opacity: 0 }); return q; };
  const c1 = s1('Would have been sent', '#43262f', '#ffb0b0'), c2 = s1('Waiting for approval', '#3a2f1f', '#f0b45c'), c3 = s1('Approved by JT', '#1f3a35', '#7ff0c6');
  ft(c1, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .4 }, it - .05); S('dim', it, .35); tl.to(c1, { opacity: 0, duration: .15 }, tw + .1); ft(c2, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .4 }, tw + .2);
  tl.to(m1, { opacity: 0, filter: 'blur(8px)', duration: .3 }, ct - .2); ft(m2, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5 }, ct);
  const b1 = el('<div class="abs" style="left:60px;top:400px;width:300px;height:112px;border-radius:28px;background:#262036;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.35);display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:560">Edit</div>', p), b2 = el('<div class="btn abs" style="left:390px;top:400px;width:380px;height:112px;border-radius:28px;font-size:46px">Approve</div>', p);
  rise(b1, tw + .15, { y: 40, d: .6 }); rise(b2, tw + .25, { y: 40, d: .6 });
  const cur = cursor(cam); gsap.set(cur, { opacity: 0 }); ft(cur, { opacity: 0, x: 1300, y: 1040 }, { opacity: 1, x: 370, y: 860, duration: .6, ease: IO }, ct - .95);
  const press = (n, t) => { tl.to(cur, { scale: .82, duration: .08 }, t).to(cur, { scale: 1, duration: .2 }, t + .1).to(n, { scale: .94, duration: .08 }, t).to(n, { scale: 1, duration: .3 }, t + .1); S('click', t, .8); };
  press(b1, ct - .25); tl.to(cur, { x: 720, y: 862, duration: .55, ease: IO }, ap - .4); press(b2, ap + .3);
  tl.to(c2, { opacity: 0, duration: .15 }, ap + .35); ft(c3, { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' }, ap + .42); S('chime', ap + .45, .5);
  tl.to($('.ms', p), { boxShadow: 'inset 0 0 0 3px rgba(82,214,164,.7)', duration: .4 }, ap + .42);
  tl.to('#tag', { opacity: 1, duration: .4 }, a + .8).to('#tag', { opacity: 0, duration: .3 }, end - .5);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.035, duration: end - a, ease: LIN }, a - .3); S('whoosh', a - .5, .4); out(cam, end - .4);
}
{ // the math, and the price up front
  const a = C('And you might think'), ma = C('But it comes down'), mt = C('to the math'), sc = C('You\'ll see the scope'), s1 = C('the scope', sc), s2 = C('the milestones', sc), s3 = C('and the price', sc), bf = C('before any work'), iff = C('If the numbers don\'t'), db = C('don\'t build it'), end = C('So if you\'re');
  const cam = scene('sf3', a - .3, iff + .05); worry(cam, 'you’re not big enough for this.', a, ma);
  const L = el('<div class="abs" style="left:150px;top:440px;width:760px;height:480px"></div>', cam);
  [['What it could return', 760, 'linear-gradient(90deg,#5a23fc,#a792ff)', mt], ['What it costs', 300, '#6f6988', mt + .25]].forEach(([t, wd, bg, at], i) => { const q = el(`<div class="abs" style="left:0;top:${i * 220}px;width:760px;height:190px"><div class="abs" style="left:0;top:0;font-size:50px;font-weight:540;letter-spacing:-.03em">${t}</div><div class="bb abs" style="left:0;top:80px;width:${wd}px;height:88px;border-radius:22px;background:${bg};transform-origin:0 50%"></div></div>`, L); rise(q, at - .2, { y: 40, d: .6 }); gsap.set($('.bb', q), { scaleX: 0 }); ft($('.bb', q), { scaleX: 0 }, { scaleX: 1, duration: .9 }, at); });
  const doc = el('<div class="panel" style="left:1010px;top:380px;width:760px;height:600px;background:linear-gradient(180deg,#2a2147,#1a1529)"><div class="h abs" style="left:56px;top:48px;font-size:64px">Your proposal</div></div>', cam);
  rise(doc, sc - .2, { y: 90 }); tl.to(L, { opacity: .45, duration: .5 }, sc);
  [['Scope', s1], ['Milestones', s2], ['Price', s3]].forEach(([t, at], i) => { const q = el(`<div class="abs" style="left:40px;top:${152 + i * 112}px;width:680px;height:96px;border-radius:24px;background:#241e36"><div class="abs" style="left:32px;top:20px;font-size:46px;font-weight:540;letter-spacing:-.03em">${t}</div><div class="ck abs" style="right:24px;top:19px;width:58px;height:58px;border-radius:50%;background:#52d6a4;display:flex;align-items:center;justify-content:center">${icon.check.replace('#fff', '#0b3324').replace('<svg', '<svg width="34" height="34"')}</div></div>`, doc); rise(q, at - .15, { y: 30, d: .55 }); gsap.set($('.ck', q), { scale: 0 }); ft($('.ck', q), { scale: 0 }, { scale: 1, duration: .45, ease: 'back.out(2.2)' }, at + .15); S('pop', at + .1, .55); });
  rise(el('<div class="chip abs" style="left:40px;top:502px;width:680px;height:72px;border-radius:36px;justify-content:center;font-size:38px;background:#1f3a35;color:#7ff0c6">Before any work begins</div>', doc), bf - .05, { y: 24, d: .6 });
  tl.to('#tag', { opacity: 1, duration: .4 }, mt).to('#tag', { opacity: 0, duration: .3 }, iff - .5);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.035, duration: iff - a, ease: LIN }, a - .3); S('whoosh', a - .5, .4); out(cam, iff - .4);
  const c2 = scene('sf4', iff - .2, end + .05), h = el(`<div class="h abs" style="left:0;width:1920px;top:360px;text-align:center;font-size:160px"><span class="soft">${split('If the numbers don’t work,')}</span><br>${split('don’t build it.')}</div>`, c2), ws = $$('.w', h);
  const at = ['If the numbers', 'the numbers don\'t', 'numbers don\'t work', 'don\'t work', 'work, don\'t'].map(q => C(q, iff)); ws.slice(0, 5).forEach((n, i) => rise(n, at[i] - .1, { y: 80, d: .7 })); ws.slice(5).forEach((n, i) => rise(n, C(['don\'t build', 'build it', 'it.'][i], db) - .1, { y: 80, d: .7 }));
  tl.fromTo(c2, { scale: 1 }, { scale: 1.06, duration: end - iff, ease: LIN }, iff - .2); out(c2, end - .4);
}

/* ───────── 11 · where the return is, and the call ───────── */
{
  const a = C('So if you\'re'), w1 = C('where AI could'), g = C('greatest return'), s = C('schedule a discovery'), dc = C('discovery call'), bl = C('below.'), l = C('Here\'s what happens');
  const cam = scene('s12', a - .2, s + .1);
  const w = el('<div class="abs" style="inset:0;transform-style:preserve-3d"></div>', cam);
  const heat = [[.2, 'Marketing'], [.45, 'Sales'], [1, 'Follow-up'], [.3, 'Proposals'], [.35, 'Onboarding'], [.55, 'Support'], [.25, 'Billing'], [.4, 'Hiring']];
  heat.forEach(([v, n], i) => { const x = 180 + (i % 4) * 400, y = 340 + (i / 4 | 0) * 300;
    const q = el(`<div class="panel" style="left:${x}px;top:${y}px;width:360px;height:260px"><div class="ht abs" style="inset:0;border-radius:28px;background:linear-gradient(180deg,#8a63ff,#5a23fc);opacity:0"></div><div class="abs" style="left:34px;top:30px;font-size:42px;font-weight:560;letter-spacing:-.025em">${n}</div><div class="abs" style="left:34px;right:34px;bottom:38px;height:16px;border-radius:8px;background:rgba(255,255,255,.12)"><div class="lv abs" style="left:0;top:0;height:16px;border-radius:8px;width:${v * 100}%;background:#fff"></div></div></div>`, w);
    rise(q, a - .1 + i * .06, { y: 80 });
    ft($('.lv', q), { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 1, ease: 'power3.out' }, w1 + .1 + i * .05);
    if (v === 1) { ft($('.ht', q), { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, g); tl.to(q, { z: 190, duration: .9 }, g - .05); S('chime', g, .5); }
    else tl.to(q, { opacity: .35, duration: .6 }, g); });
  const h = el(`<div class="h abs" style="left:180px;top:140px;font-size:104px">${split('Where is your greatest return?')}</div>`, w);
  $$('.w', h).forEach((n, i) => rise(n, C('understanding where') + i * .11));
  tl.fromTo(w, { rotationX: 14, rotationY: -8, scale: .96 }, { rotationX: 3, rotationY: 3, scale: 1.02, duration: s - a, ease: 'sine.inOut' }, a - .2);
  out(cam, s - .8);

  // booking
  const s0 = s - .35;
  const k = scene('s13', s0 - .25, l + .3);
  const wrap = el('<div class="abs" style="inset:0;transform-style:preserve-3d"></div>', k);
  const cal = el('<div class="panel" style="left:360px;top:130px;width:1200px;height:810px"><div class="h abs" style="left:60px;top:52px;font-size:72px">Discovery call</div></div>', wrap);
  const grid = el('<div class="abs" style="left:44px;top:180px;width:720px;height:640px"></div>', cal);
  ['Mo', 'Tu', 'We', 'Th', 'Fr'].forEach((d, i) => el(`<div class="cell" style="left:${i * 136}px;top:0;width:120px;font-size:30px;color:#aaa4c4">${d}</div>`, grid));
  let dn = 4; const open = new Set([6, 7, 8, 11, 13, 14, 15, 19, 20, 21]); let target;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const d = dn + r * 7 + c; const q = el(`<div class="cell ${open.has(d) || (d > 12 && d % 3) ? 'on' : ''}" style="left:${i136(c)}px;top:${96 + r * 122}px;width:120px;height:104px;font-size:40px">${d}</div>`, grid); rise(q, s0 - .05 + (r + c) * .035, { y: 30, d: .6 }); if (d === 14) target = q; }
  function i136(c) { return c * 136; }
  const slots = ['9:00 am', '10:30 am', '1:00 pm'].map((t, i) => { const q = el(`<div class="abs" style="left:800px;top:${276 + i * 122}px;width:340px;height:104px;border-radius:22px;background:#262036;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.3);display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:540">${t}</div>`, cal); rise(q, s - .35 + .5 + i * .06, { y: 30, d: .6 }); return q; });
  const go = el('<div class="btn abs" style="left:800px;top:642px;width:340px;height:104px;font-size:38px">Schedule</div>', cal); rise(go, s + .3, { y: 30, d: .6 });
  tl.fromTo(wrap, { rotationX: 20, rotationY: 12, scale: .84, opacity: 0 }, { rotationX: 0, rotationY: -3, scale: 1, opacity: 1, duration: 1.1 }, s0 - .25);
  const cur = cursor(wrap); gsap.set(cur, { opacity: 0 });
  const clk = (n, t, bg) => { tl.to(cur, { scale: .82, duration: .08 }, t).to(cur, { scale: 1, duration: .2 }, t + .1); tl.to(n, { scale: .93, duration: .08 }, t).to(n, { scale: 1, duration: .3 }, t + .1); if (bg) tl.to(n, { background: '#5a23fc', color: '#fff', duration: .15 }, t); S('click', t, .8); };
  ft(cur, { opacity: 0, x: 1500, y: 1000 }, { opacity: 1, x: 868, y: 580, duration: .6, ease: IO }, s0 + .05);
  clk(target, s0 + .68, 1);
  tl.to(cur, { x: 1390, y: 590, duration: .42, ease: IO }, s0 + .8); clk(slots[1], s0 + 1.22, 1);
  tl.to(cur, { x: 1400, y: 835, duration: .4, ease: IO }, s0 + 1.34); const ck = Math.min(s0 + 1.74, l - .75); clk(go, ck);
  S('chime', ck + .15, .55);
  // the booking card gives way to the call itself
  tl.to(cur, { opacity: 0, duration: .2 }, ck + .2);
  tl.to(wrap, { x: -260, scale: .8, opacity: 0, rotationY: 24, filter: 'blur(10px)', duration: .6, ease: 'power2.in' }, l - .42);
}

/* ───────── 12 · on the call ───────── */
{
  const l = C('Here\'s what happens'), i1 = C('In 30 minutes'), w1 = C('how your business wins'), w2 = C('how the work gets'), i2 = C('We\'ll identify what\'s'), hb = C('holding back growth'), es = C('estimate what it\'s'), i3 = C('Then we\'ll determine'), ok = C('actually worth building', i3), no = C('what isn\'t'), fi = C('what to tackle'), end = C('Before you book');
  const cam = scene('s14', l - .15, end + .05);
  const head = el('<div class="abs" style="inset:0;z-index:5"></div>', cam);
  const h = el(`<div class="h abs" style="left:150px;top:84px;font-size:88px">${split('On your discovery call')}</div>`, head);
  $$('.w', h).forEach((w, i) => rise(w, l + i * .13));
  const clock = el('<div class="abs" style="right:150px;top:88px;height:92px;padding:0 34px;border-radius:46px;background:#231d36;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.35);display:flex;align-items:center;font-size:48px;font-weight:540;font-variant-numeric:tabular-nums"><i style="width:18px;height:18px;border-radius:50%;background:#52d6a4;margin-right:20px"></i><span class="n">00:00</span></div>', head);
  rise(clock, l + .35); count($('.n', clock), 0, 1800, i1, end - i1 - .5, v => `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(Math.floor(v % 60)).padStart(2, '0')}`, LIN);
  [['Examine', i1, i2], ['Identify', i2, i3], ['Decide', i3, end - .3]].forEach(([n, a, b], i) => {
    const s = el(`<div class="abs" style="left:${150 + i * 550}px;top:232px;width:520px"><div style="height:10px;border-radius:5px;background:#2b2440"><div class="f" style="height:10px;border-radius:5px;background:linear-gradient(90deg,#7446ff,#b59aff)"></div></div><div class="t" style="margin-top:18px;font-size:42px;font-weight:540;letter-spacing:-.025em;color:#6f6988">${n}</div></div>`, head);
    rise(s, l + .5 + i * .1, { y: 30 });
    ft($('.f', s), { width: 0 }, { width: 520, duration: b - a, ease: LIN }, a);
    tl.to($('.t', s), { color: '#fff', duration: .3, ease: IO2 }, a); if (i < 2) tl.to($('.t', s), { color: '#aaa4c4', duration: .4, ease: IO2 }, b);
  });
  // 1 examine: the two halves of the business
  const map = el('<div class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div>', cam);
  const lanes = [['How you win customers', ['Inquiry', 'Proposal', 'Follow-up', 'Won'], i1 + .45, 470], ['How the work gets done', ['Kickoff', 'Delivery', 'Invoice', 'Paid'], w2, 790]].map(([t, ns, at, y], r) => {
    const g = el(`<div class="abs" style="left:0;top:${y}px;width:1920px;height:260px"><div class="lt abs soft" style="left:150px;top:-84px;font-size:46px;letter-spacing:-.025em">${t}</div><svg class="abs" style="left:0;top:0" width="1920" height="150">${[0, 1, 2].map(i => `<path class="ln" pathLength="1" stroke-dasharray="1 1" d="M${490 + i * 427} 75H${577 + i * 427}" stroke="#7a5cf5" stroke-width="7" stroke-linecap="round"/>`).join('')}</svg></div>`, map);
    rise($('.lt', g), at - .12, { y: 24 });
    const nodes = ns.map((n, i) => { const q = el(`<div class="abs" style="left:${150 + i * 427}px;top:0;width:340px;height:150px;border-radius:28px;background:#231d36;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.32),0 30px 70px -30px #000;display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:560;letter-spacing:-.03em">${n}</div>`, g); rise(q, at + i * .14, { y: 50, d: .7 }); S('pop', at + i * .14, .4); return q; });
    $$('.ln', g).forEach((n, i) => ft(n, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .35, ease: 'power2.out' }, at + .2 + i * .14));
    return [g, nodes];
  });
  // 2 identify: the weak link, and what it costs
  const weak = lanes[0][1][2];
  tl.to(lanes[1][0], { opacity: .0, y: 80, duration: .6, ease: IO }, i2 - .1);
  tl.to([lanes[0][1][0], lanes[0][1][1], lanes[0][1][3]], { opacity: .4, duration: .5 }, hb - .3);
  tl.to(weak, { background: '#5b2231', boxShadow: 'inset 0 0 0 3px #f87171,0 0 90px rgba(248,113,113,.45)', scale: 1.14, duration: .55, ease: 'back.out(2)' }, hb - .15); S('dim', hb - .15, .35);
  const cost = el('<div class="panel" style="left:150px;top:700px;width:1621px;height:250px"><div class="abs" style="left:56px;top:48px;font-size:46px;letter-spacing:-.025em;color:#aaa4c4">Estimated cost of the gap</div><div class="h abs" style="left:56px;top:114px;font-size:96px;color:#ff9c9c"><span class="n">$0</span> a month</div><div class="abs" style="right:56px;top:117px;width:560px;height:20px;border-radius:10px;background:#2b2440"><div class="f" style="height:20px;border-radius:10px;background:#f87171"></div></div></div>', map);
  rise(cost, es - .25, { y: 90 }); count($('.n', cost), 0, 6000, es, 1.1, v => '$' + (Math.round(v / 50) * 50).toLocaleString('en-US'), 'power2.out');
  ft($('.f', cost), { width: 0 }, { width: 430, duration: 1.2 }, es); S('ticks', es - .1, .4);
  rise(el('<div class="abs" style="left:150px;top:1000px;font-size:28px;color:#aaa4c4">Illustrative example</div>', head), es - .1, { y: 16 });
  tl.to(map, { opacity: 0, y: -90, filter: 'blur(12px)', duration: .42, ease: 'power2.in' }, i3 - .45);
  // 3 decide: worth it, not worth it, first
  const LY = [400, 600, 800];
  const items = [['Website chatbot', 0, 0, 2], ['Reporting assistant', 1, 1, 1], ['Proposal follow-up', 2, 2, 0]].map(([n, i, , to]) => {
    const q = el(`<div class="panel" style="left:150px;top:0;width:1620px;height:170px"><div class="hot abs" style="inset:0;border-radius:28px;background:linear-gradient(180deg,#7446ff,#5a23fc 60%,#4b16e3);opacity:0"></div><div class="h abs" style="left:56px;top:50px;font-size:68px">${n}</div><div class="v abs" style="right:56px;top:0;height:170px;display:flex;align-items:center;font-size:54px;font-weight:560;letter-spacing:-.03em"></div></div>`, map.parentNode);
    gsap.set(q, { y: LY[i], opacity: 0 });
    tl.fromTo(q, { y: LY[i] + 90, opacity: 0 }, { y: LY[i], opacity: 1, duration: .8 }, i3 - .1 + i * .12); S('pop', i3 + i * .12, .5);
    const lab = (t, c) => { const s = el(`<span class="abs" style="right:0;white-space:nowrap;color:${c}">${t}</span>`, $('.v', q)); return s; };
    if (i) { const s = lab(i === 2 ? 'Worth building' : 'Worth building', '#7ff0c6'); rise(s, ok + .1 + (2 - i) * .14, { y: 0, x: 50, d: .5 }); q._ok = s; }
    else { const s = lab('Not worth it', '#ff9c9c'); rise(s, no, { y: 0, x: 50, d: .5 }); tl.to(q, { opacity: .42, duration: .5 }, no + .25); }
    tl.to(q, { y: LY[to], duration: .85, ease: IO }, fi - .1);
    if (i === 2) { tl.set(q, { zIndex: 5 }, fi - .15); tl.to($('.hot', q), { opacity: 1, duration: .4, ease: IO2 }, fi + .3); tl.to(q._ok, { opacity: 0, duration: .2 }, fi + .1); const f = lab('Build first', '#fff'); rise(f, fi + .4, { y: 0, x: 50, d: .6 }); S('chime', fi + .45, .55); }
    if (i === 1) { tl.to(q._ok, { opacity: 0, duration: .2 }, fi + .1); const f = lab('Then this', '#c3b6fe'); rise(f, fi + .5, { y: 0, x: 50, d: .6 }); }
    return q;
  });
  S('whoosh', l - .35, .5); S('whoosh', i3 - .55, .4);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.035, duration: end - l, ease: LIN }, l - .15);
  out(cam, end - .42);
}

/* ───────── 12b · one small thing: the calculator on the page ───────── */
{
  const a = C('Before you book'), one = C('one small thing'), sd = C('Scroll down'), i1 = C('how many sales opportunities you'), i2 = C('and what percentage'), br = C('Bring what it'), st = C('and we\'ll start there'), end = C('It\'s worth the');
  const cam = scene('sc', a - .3, end + .05), h = el(`<div class="h abs" style="left:0;width:1920px;top:400px;text-align:center;font-size:190px">${split('One small thing.')}</div>`, cam);
  rise(el('<div class="h abs soft" style="left:0;width:1920px;top:300px;text-align:center;font-size:64px">Before you book</div>', h.parentNode), a - .1, { y: 40 }); const bb = cam.lastElementChild;
  say(h, 'one small thing.', a, { y: 80 }); tl.to([h, bb], { y: -620, opacity: 0, duration: .8, ease: 'power3.in' }, sd - .35);
  // the same panel, labels and starting numbers as the live page
  const p = el('<div class="panel" style="left:130px;top:104px;width:1660px;height:900px"><div class="abs pt" style="left:56px;top:36px;font-size:46px">Opportunity Calculator</div><div class="abs" style="left:0;top:116px;width:1660px;height:1.5px;background:rgba(154,136,252,.18)"></div><div class="abs" style="left:800px;top:117px;width:860px;height:783px;border-radius:0 0 28px 0;background:#100e18"></div></div>', cam);
  tl.fromTo(p, { y: 1080, opacity: 1 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, sd - .1); gsap.set(p, { y: 1080 }); S('whoosh', sd, .6);
  const F = [['Monthly sales opportunities', 60, 100, '', '', i1 + .35, .1, 420], ['Current conversion rate', 12, 20, '', '%', i2 + .45, .1, 360], ['Target conversion rate', 23, 23, '', '%', 0, .23, .23], ['Gross profit per customer', 2000, 2000, '$', '', 0, .1, .1]];
  const flds = F.map(([t, v0, v1, pre, suf, at], i) => { const x0 = [30, 70, 135, 60][i], x1 = [60, 118, 135, 60][i];
    const q = el(`<div class="abs" style="left:32px;top:${146 + i * 190}px;width:736px;height:172px;border-radius:26px"><div class="hl abs" style="inset:0;border-radius:26px;background:#2f2455;box-shadow:inset 0 0 0 3px #9a88fc;opacity:0"></div><div class="abs" style="left:26px;top:34px;font-size:37px;font-weight:500;letter-spacing:-.02em">${t}</div><div class="abs" style="right:26px;top:18px;min-width:150px;height:74px;padding:0 22px;border-radius:18px;background:#1a1626;box-shadow:inset 0 0 0 1.5px rgba(154,136,252,.35);display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:560;font-variant-numeric:tabular-nums"><span>${pre}<span class="n">${v0.toLocaleString('en-US')}</span>${suf}</span></div><div class="abs" style="left:26px;right:26px;top:124px;height:12px;border-radius:6px;background:#2b2440"><div class="fl abs" style="left:0;top:0;height:12px;width:${x0}px;border-radius:6px;background:#7c55ff"></div><div class="kn abs" style="left:-18px;top:-12px;width:36px;height:36px;border-radius:50%;background:#fff"></div></div></div>`, p);
    const f = x => x * (i < 2 ? 3 : 1) ; gsap.set($('.kn', q), { x: f(x0) }); gsap.set($('.fl', q), { width: f(x0) });
    if (at) { ft($('.hl', q), { opacity: 0 }, { opacity: 1, duration: .3, ease: IO2 }, at - .35); tl.to($('.hl', q), { opacity: 0, duration: .4 }, i ? br - .1 : i2 - .05); tl.fromTo($('.kn', q), { x: f(x0) }, { x: f(x1), duration: .9, ease: IO }, at); tl.fromTo($('.fl', q), { width: f(x0) }, { width: f(x1), duration: .9, ease: IO }, at); count($('.n', q), v0, v1, at, .9, v => Math.round(v).toLocaleString('en-US'), 'power2.inOut'); S('ticks', at, .3); }
    else tl.to(q, { opacity: .5, duration: .4 }, i1 - .2).to(q, { opacity: 1, duration: .4 }, br); return q; });
  const sq = []; for (let i = 0; i < 100; i++) sq.push(el(`<div class="abs" style="left:${856 + (i % 20) * 38.4}px;top:${164 + (i / 20 | 0) * 38.4}px;width:31px;height:31px;border-radius:7px;background:#2a2440"></div>`, p));
  sq.forEach((n, i) => { if (i < 12) gsap.set(n, { background: '#6b3bff' }); else if (i < 20) tl.to(n, { backgroundColor: '#6b3bff', duration: .2 }, i2 + .5 + (i - 12) * .09); else if (i < 23) tl.to(n, { backgroundColor: '#52d6a4', boxShadow: '0 0 22px rgba(82,214,164,.7)', duration: .3 }, br + (i - 20) * .12); });
  [['Additional monthly customers', '3', 856], ['Additional monthly gross profit', '$6,000', 1250]].forEach(([t, v, x], i) => rise(el(`<div class="abs" style="left:${x}px;top:392px;width:390px"><div style="font-size:26px;color:#b8b1d0">${t}</div><div class="h" style="font-size:66px;margin-top:8px">${v}</div></div>`, p), br + .1 + i * .12, { y: 24, d: .6 }));
  const res = el('<div class="abs" style="left:856px;top:530px;width:748px;height:250px;border-radius:30px;background:linear-gradient(180deg,#6d3dff,#4b16e3);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.25)"><div class="abs" style="left:40px;top:34px;font-size:36px">Additional annual gross profit</div><div class="h abs" style="left:38px;top:88px;font-size:132px;font-variant-numeric:tabular-nums"><span class="n">$0</span></div></div>', p);
  rise(res, br - .15, { y: 50 }); count($('.n', res), 0, 72000, br, 1.1, v => '$' + (Math.round(v / 500) * 500).toLocaleString('en-US'), 'power2.out'); S('chime', br + .9, .5);
  el('<div class="abs" style="left:856px;top:806px;width:748px;font-size:25px;line-height:1.4;color:#b8b1d0">Illustrative scenario before implementation and operating costs. Actual results depend on business performance and execution.</div>', p);
  const cur = cursor(p); gsap.set(cur, { opacity: 0 }); ft(cur, { opacity: 0, x: 900, y: 700 }, { opacity: 1, x: 148, y: 276, duration: .6, ease: IO }, i1 - .3); tl.to(cur, { x: 238, duration: .9, ease: IO }, i1 + .35).to(cur, { x: 268, y: 466, duration: .5, ease: IO }, i2 - .15).to(cur, { x: 412, duration: .9, ease: IO }, i2 + .45).to(cur, { opacity: 0, duration: .25 }, br);
  tl.fromTo(cam, { scale: 1, x: 0, y: 0 }, { scale: 1.03, x: 0, y: 0, duration: i1 - .6 - sd + .3, ease: LIN }, sd - .3);
  tl.fromTo(cam, { scale: 1.03, x: 0, y: 0 }, { scale: 1.3, x: 250, y: 150, duration: .9, ease: IO }, i1 - .6).to(cam, { scale: 1.3, x: 250, y: 60, duration: .8, ease: IO }, i2 - .25).to(cam, { scale: 1.02, x: 0, y: 0, duration: 1, ease: IO }, br - .45).to(cam, { scale: 1.05, duration: Math.max(.5, end - br - .6), ease: LIN }, br + .56);
  tl.to('#tag', { opacity: 1, duration: .4 }, sd + .6).to('#tag', { opacity: 0, duration: .3 }, end - .5); mood(.8, .7, a - .3, 1); out(cam, end - .4);
}

/* ───────── 12c · what it has done for clients ───────── */
{
  const a = C('It\'s worth the'), o = C('One client turned'), n1 = C('32 percent'), rc = C('into recurring'), rb = C('right as they'), an = C('Another added'), n2 = C('$50,000'), fr = C('from bookings'), yn = C('Your numbers will'), th = C('That\'s why we start'), end = C('And even if');
  const cam = scene('sr', a - .3, yn + .05), w = el('<div class="abs" style="inset:0;transform-style:preserve-3d"></div>', cam);
  const lead = el(`<div class="h abs" style="left:0;width:1920px;top:440px;text-align:center;font-size:150px">${split('It’s worth the minute.')}</div>`, cam); say(lead, 'it\'s worth the minute.', a - .1, { y: 70 }); tl.to(lead, { opacity: 0, y: -90, filter: 'blur(12px)', duration: .32, ease: 'power2.in' }, o - .34);
  const P = [el('<div class="panel" style="left:110px;top:150px;width:830px;height:740px"></div>', w), el('<div class="panel" style="left:980px;top:150px;width:830px;height:740px"></div>', w)];
  P.forEach((p, i) => { gsap.set(p, { opacity: 0 }); tl.fromTo(p, { opacity: 0, y: 130, rotationX: -16 }, { opacity: 1, y: 0, rotationX: 0, duration: 1 }, [o - .15, an - .2][i]); S('pop', [o, an][i], .6); });
  P[0].innerHTML = `<div class="abs soft" style="left:60px;top:48px;font-size:42px;letter-spacing:-.02em">One client</div><div class="h abs" style="left:52px;top:96px;font-size:250px;color:#7ff0c6;font-variant-numeric:tabular-nums"><span class="n">0</span>%</div><div class="abs" style="left:60px;top:368px;width:710px;font-size:46px;line-height:1.22;font-weight:520;letter-spacing:-.03em">of one-time customers became recurring, right as they booked</div>`;
  count($('.n', P[0]), 0, 32, n1 - .1, .9); S('ticks', n1 - .1, .35);
  for (let i = 0; i < 50; i++) { const d = el(`<div class="abs" style="left:${60 + (i % 25) * 28.6}px;top:${590 + (i / 25 | 0) * 44}px;width:21px;height:21px;border-radius:50%;background:#2f2848"></div>`, P[0]); if (i < 16) tl.to(d, { backgroundColor: '#52d6a4', duration: .3 }, rc + i * .035); }
  P[1].innerHTML = `<div class="abs soft" style="left:60px;top:48px;font-size:42px;letter-spacing:-.02em">Another client</div><div class="h abs" style="left:52px;top:128px;font-size:186px;font-variant-numeric:tabular-nums"><span class="n">$0</span></div><div class="abs" style="left:60px;top:368px;width:710px;font-size:46px;line-height:1.22;font-weight:520;letter-spacing:-.03em">in new annual revenue, from bookings once lost in phone tag</div>`;
  count($('.n', P[1]), 0, 50000, n2 - .1, 1, v => '$' + (Math.round(v / 500) * 500).toLocaleString('en-US')); S('ticks', n2 - .1, .35);
  for (let i = 0; i < 12; i++) ft(el(`<div class="bar" style="left:${60 + i * 60}px;bottom:44px;width:46px;height:${30 + i * 9}px;border-radius:9px 9px 3px 3px;background:linear-gradient(180deg,#a792ff,#5a23fc)"></div>`, P[1]), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .7 }, fr + i * .05);
  rise(el('<div class="abs" style="left:0;width:1920px;top:938px;text-align:center;font-size:32px;color:#c9c3de">Individual client results. Not typical or guaranteed.</div>', cam), n1 - .1, { y: 20 });
  const foc = (x, s) => ({ x: (960 - x) * s, scale: s }); tl.fromTo(w, foc(525, 1.12), { ...foc(545, 1.14), duration: an - o - .1, ease: LIN }, o - .2).to(w, { ...foc(960, 1), duration: 1, ease: IO }, an - .4).to(P[0], { opacity: .55, duration: .5 }, an).to(P[0], { opacity: 1, duration: .5 }, fr + .5);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.03, duration: yn - an, ease: LIN }, an); S('whoosh', a - .5, .35); out(cam, yn - .4);
  const c2 = scene('sr2', yn - .2, end + .05);
  const h1 = el(`<div class="h abs" style="left:0;width:1920px;top:360px;text-align:center;font-size:150px"><span class="soft">${split('Your numbers will')}<br>${split('be different.')}</span></div>`, c2); say(h1, 'your numbers will be different.', yn - .1, { y: 80 }); tl.to(h1, { opacity: 0, y: -110, filter: 'blur(12px)', duration: .34, ease: 'power2.in' }, th - .32);
  const h2 = el(`<div class="h abs" style="left:0;width:1920px;top:360px;text-align:center;font-size:150px">${split('That’s why we')}<br><span style="color:#b59aff">${split('start with them.')}</span></div>`, c2); say(h2, 'that\'s why we start with them.', th - .1, { y: 80 });
  tl.fromTo(c2, { scale: 1 }, { scale: 1.06, duration: end - yn, ease: LIN }, yn - .2); out(c2, end - .4);
}

/* ───────── 13 · what they keep either way ───────── */
{
  const a = C('And even if'), lv = C('you\'ll leave with'), c1 = C('You\'ll know where'), fits = C('fits in your'), c2 = C('what kind of return', c1), pr = C('reasonably produce'), c3 = C('and how to use'), rw = C('the right way', C('and how to use')), so = C('so it\'s built'), er = C('earn a return'), ex = C('instead of becoming'), end = C('That clarity is');
  const c0 = scene('s15', a - .15, c1 + .05);
  const t1 = el(`<div class="h abs" style="left:0;width:1920px;top:360px;text-align:center;font-size:160px">${split('Even if we never')}<br>${split('work together,')}</div>`, c0);
  say(t1, 'even if we never work together', a, { y: 80 }); tl.to(t1, { opacity: 0, y: -110, filter: 'blur(12px)', duration: .34, ease: 'power2.in' }, lv - .4);
  const t2 = el(`<div class="h abs" style="left:0;width:1920px;top:360px;text-align:center;font-size:160px">${split('you’ll leave with')}<br><span style="color:#b59aff">${split('something valuable.')}</span></div>`, c0);
  say(t2, 'you\'ll leave with something valuable', lv, { y: 80 });
  tl.fromTo(c0, { scale: 1 }, { scale: 1.07, duration: c1 - a, ease: LIN }, a - .15); out(c0, c1 - .5, { d: .36 });
  mood(1.2, 1, a - .3, 1.2);

  // the opening questions return, answered
  const cam = scene('s16', c1 - .3, so + .02);
  const world = el('<div class="abs" style="left:0;top:0;width:5000px;height:1080px;transform-style:preserve-3d"></div>', cam);
  const X = [340, 1760, 3180];
  const badge = (q, t) => { const b = el(`<div class="abs" style="right:56px;top:46px;width:104px;height:104px;border-radius:50%;background:linear-gradient(180deg,#7ff0c6,#38bd8b);box-shadow:0 0 70px rgba(82,214,164,.5);display:flex;align-items:center;justify-content:center">${icon.check.replace('#fff', '#0b3324').replace('<svg', '<svg width="58" height="58"')}</div>`, q); ft(b, { scale: 0 }, { scale: 1, duration: .6, ease: 'back.out(2.2)' }, t); S('chime', t, .45); };
  const mk = (i, t) => el(`<div class="panel q" style="left:${X[i]}px"><div class="qt h">${t}</div></div>`, world);
  const q1 = mk(0, 'Where AI fits');
  ['Sales', 'Proposals', 'Onboarding', 'Hiring', 'Support', 'Billing', 'Marketing', 'Delivery'].forEach((d, i) => {
    const hot = i < 2, n = el(`<div class="dept" style="left:${64 + (i % 4) * 284}px;top:${250 + (i / 4 | 0) * 210}px;height:180px">${d}</div>`, q1);
    tl.to(n, hot ? { background: 'linear-gradient(180deg,#8a63ff,#5a23fc)', color: '#fff', scale: 1.05, duration: .4, ease: 'back.out(2)' } : { opacity: .45, duration: .5 }, fits - .15 + (hot ? i * .1 : 0)); });
  badge(q1, fits + .3);
  const q2 = mk(1, 'What it could return');
  const ch = el(`<svg class="abs" style="left:64px;top:200px" width="1112" height="500" viewBox="0 0 1112 500"><defs><linearGradient id="cone2" x1="0" x2="1"><stop offset="0" stop-color="#5a23fc" stop-opacity=".25"/><stop offset="1" stop-color="#9a88fc" stop-opacity=".6"/></linearGradient><clipPath id="cc2"><rect class="cr" x="0" y="-20" width="0" height="560"/></clipPath></defs>
   ${[0, 1, 2, 3].map(i => `<line x1="0" x2="1112" y1="${60 + i * 130}" y2="${60 + i * 130}" stroke="rgba(154,136,252,.14)" stroke-width="2"/>`).join('')}
   <path d="M0 380 C70 372 120 350 180 356 S300 340 380 330" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
   <g clip-path="url(#cc2)"><path d="M380 330 C560 306 800 170 1090 60 L1090 150 C800 246 560 336 380 330Z" fill="url(#cone2)"/><path d="M380 330 C560 320 800 208 1090 105" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/></g><circle cx="380" cy="330" r="15" fill="#fff"/></svg>`, q2);
  ft($('.cr', ch), { attr: { width: 380 } }, { attr: { width: 1130 }, duration: 1.3, ease: 'power2.inOut' }, c2 + .35); badge(q2, pr + .15);
  const q3 = mk(2, 'How to use it the right way');
  ['Start with the numbers', 'Build one thing first', 'Measure the return'].forEach((t, i) => { const r = el(`<div class="abs" style="left:64px;top:${230 + i * 160}px;width:1112px;height:130px;border-radius:24px;background:#241e36"><div class="btn abs" style="left:26px;top:25px;width:80px;height:80px;border-radius:24px;font-size:42px">${i + 1}</div><div class="abs" style="left:140px;top:36px;font-size:50px;font-weight:540;letter-spacing:-.03em">${t}</div></div>`, q3); rise(r, c3 + .15 + i * .3, { y: 40, d: .6 }); S('pop', c3 + .2 + i * .3, .5); });
  badge(q3, rw + .35);
  tl.fromTo(world, { x: 0 }, { x: 340 - X[1], duration: .95, ease: IO }, c2 - .55); tl.to(world, { x: 340 - X[2], duration: .95, ease: IO }, c3 - .5);
  tl.fromTo(cam, { scale: .84, opacity: 0 }, { scale: 1, opacity: 1, duration: .8 }, c1 - .3); tl.to(cam, { scale: 1.08, duration: so - c1, ease: 'sine.inOut' }, c1 + .5);
  [[q1, 0], [q2, 1], [q3, 2]].forEach(([q, i]) => { const T = [0, c2 - .55, c3 - .5];
    if (i) tl.fromTo(q, { rotationY: -24, opacity: .3 }, { rotationY: 0, opacity: 1, duration: 1.05, ease: IO }, T[i]);
    if (i < 2) tl.fromTo(q, { rotationY: 0, opacity: 1 }, { rotationY: 24, opacity: .3, duration: 1, ease: IO }, T[i + 1]); });
  S('whoosh', c1 - .5, .45); S('whoosh', c2 - .78, .45); S('whoosh', c3 - .73, .45);
  tl.to(cam, { opacity: 0, filter: 'blur(14px)', duration: .36, ease: 'power2.in' }, so - .42);

  // an investment, not an expense
  const g = scene('s17', so - .25, end + .4);
  const t = el(`<div class="h abs" style="left:150px;top:96px;font-size:120px">${split('Built to earn a return.')}</div>`, g);
  say(t, 'built to earn a return', so);
  const curve = 'M150 900 C420 890 560 850 760 740 S1180 420 1770 300';
  const sv = el(`<svg class="abs" style="left:0;top:0" width="1920" height="1080"><defs><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7446ff" stop-opacity=".65"/><stop offset="1" stop-color="#5a23fc" stop-opacity="0"/></linearGradient><clipPath id="rc"><rect class="r" x="0" y="0" width="0" height="1080"/></clipPath></defs>
    <line class="inv" pathLength="1" x1="150" x2="1770" y1="690" y2="690" stroke="#aaa4c4" stroke-width="5" stroke-dasharray=".006 .011" stroke-linecap="round"/>
    <g clip-path="url(#rc)"><path d="${curve} L1770 1000 L150 1000Z" fill="url(#rf)"/><path d="${curve}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/></g>
    <g class="dot"><circle r="50" fill="rgba(82,214,164,.25)"/><circle r="19" fill="#7ff0c6"/></g></svg>`, g);
  const lb = el('<div class="abs soft" style="left:150px;top:612px;font-size:48px;letter-spacing:-.025em">What you invest</div>', g), rb = el('<div class="h abs" style="right:150px;top:206px;font-size:56px">What it returns</div>', g);
  rise(lb, so + .1, { y: 24 }); gsap.set($('.inv', sv), { opacity: 0 }); ft($('.inv', sv), { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, so + .05);
  ft($('.r', sv), { attr: { width: 120 } }, { attr: { width: 1800 }, duration: 1.7, ease: 'power2.inOut' }, er - .35); rise(rb, er + .75, { y: 30 });
  gsap.set($('.dot', sv), { opacity: 0, x: 846, y: 690 }); tl.fromTo($('.dot', sv), { opacity: 0, x: 846, y: 690, scale: 0 }, { opacity: 1, x: 846, y: 690, scale: 1, duration: .6, ease: 'back.out(2.4)' }, er + .5); S('chime', er + .5, .5);
  // the subscription card from earlier is refused
  const no = el('<div class="panel" style="left:1130px;top:700px;width:560px;height:236px;background:#2b2440"><div class="abs" style="left:40px;top:38px;font-size:42px;font-weight:560;letter-spacing:-.025em">Another expense</div><div class="abs" style="left:40px;top:122px;font-size:54px;font-weight:560;color:#ff9c9c">$199 / month</div><div class="x abs" style="left:30px;top:152px;height:8px;width:350px;border-radius:4px;background:#f87171;transform-origin:0 50%"></div></div>', g);
  const ae = C('another expense');
  gsap.set(no, { opacity: 0 }); tl.fromTo(no, { opacity: 0, y: -120, rotation: 9, scale: 1.25 }, { opacity: 1, y: 0, rotation: -3, scale: 1, duration: .5, ease: 'back.out(1.5)' }, ex + .1); S('pop', ex + .15, .9);
  ft($('.x', no), { scaleX: 0 }, { scaleX: 1, duration: .3, ease: 'power3.out' }, ae + .1);
  tl.to(no, { y: 620, rotation: 16, duration: .6, ease: 'power2.in' }, ae + .5);
  tl.fromTo(g, { scale: 1, opacity: 1 }, { scale: 1.04, opacity: 1, duration: end - so, ease: LIN }, so - .25);
}

/* ───────── 14 · yours to keep, and the close ───────── */
const KEEP = C('That clarity is') - .38;
{
  const z = C('So schedule your'), bl = C('below,', z), le = C('and let\'s find'), end = lastWord;
  tl.fromTo('#flood', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .6, ease: 'expo.out', immediateRender: false }, KEEP);
  tl.fromTo('#flood', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: IO, immediateRender: false }, z - .42);
  S('riser', KEEP - 1, .6); S('impact', KEEP, .32);
  const o = el('<div class="abs" style="inset:0;visibility:hidden"><div class="cam"></div></div>', $('#over')), oc = o.firstElementChild;
  tl.set(o, { visibility: 'visible' }, KEEP).set(o, { visibility: 'hidden' }, z);
  const k = el(`<div class="h abs" style="left:0;width:1920px;top:318px;text-align:center;font-size:210px">${split('That clarity is')}<br>${split('yours to keep.')}</div>`, oc);
  say(k, 'That clarity is yours to keep', KEEP, { y: 90 }); tl.fromTo(oc, { scale: 1 }, { scale: 1.05, duration: z - KEEP, ease: LIN }, KEEP);
  tl.to(oc, { opacity: 0, y: -120, duration: .26, ease: 'power2.in' }, z - .5);

  const cam = scene('s18', z - .3, DURATION + 1);
  const h1 = el(`<div class="h abs" style="left:0;width:1920px;top:250px;text-align:center;font-size:176px">${split('Schedule your')}<br>${split('discovery call')}</div>`, cam);
  say(h1, 'schedule your discovery call', z, { y: 80 }); tl.to(h1, { opacity: 0, y: -100, filter: 'blur(12px)', duration: .36, ease: 'power2.in' }, le - .2);
  const h2 = el(`<div class="h abs" style="left:0;width:1920px;top:250px;text-align:center;font-size:176px">${split('Let’s find out what’s')}<br>${split('worth building.')}</div>`, cam);
  const at = ['let\'s find', 'find out', 'out what\'s', 'what\'s actually', 'worth building.', 'building.'].map(p => C(p, le)); $$('.w', h2).forEach((w, i) => rise(w, at[i] - .1, { y: 80, d: .7 }));
  const big = el(`<div class="abs btn" style="left:880px;top:700px;width:160px;height:160px;border-radius:80px"><div class="ar abs" style="left:0;right:0;top:38px;display:flex;justify-content:center">${icon.down.replace('width="56" height="56"', 'width="84" height="84"')}</div><div class="tx abs" style="left:0;right:0;top:52px;text-align:center;font-size:56px;line-height:1;white-space:nowrap;letter-spacing:-.025em">Schedule a discovery call</div></div>`, cam);
  gsap.set($('.tx', big), { opacity: 0 });
  rise(big, bl - .25, { y: -70 }); S('pop', bl - .15, .9); tl.to(big, { keyframes: { y: [0, 22, 0] }, duration: .8, ease: 'sine.inOut' }, bl + .35);
  // the arrow opens into the button the viewer will press, and stays to the last frame
  const op = le + .35;
  tl.fromTo(big, { left: 880, width: 160, borderRadius: 80 }, { left: 540, width: 840, borderRadius: 44, duration: .8, ease: IO }, op).to($('.ar', big), { opacity: 0, duration: .2 }, op + .12);
  ft($('.tx', big), { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out' }, op + .34);
  const ar = el(`<div class="abs" style="left:932px;top:900px">${icon.down}</div>`, cam); rise(ar, op + .8, { y: -30 });
  tl.to(ar, { keyframes: { y: [0, 22, 0, 22, 0] }, duration: 2, ease: 'sine.inOut' }, op + 1.5);
  mood(1.2, 1, le, 1);
  tl.fromTo(cam, { scale: 1 }, { scale: 1.04, duration: DURATION - z, ease: LIN }, z - .3);
  tl.to('#black', { opacity: 1, duration: .45, ease: 'power1.in' }, DURATION - .45);
}
tl.fromTo('#black', { opacity: 1 }, { opacity: 0, duration: .5, ease: 'power1.out' }, 0);
gsap.set('#black', { opacity: 1 });

await document.fonts.load('500 40px ID'); await document.fonts.load('500 40px GM'); await document.fonts.ready;
await Promise.all([...document.images].map(i => i.decode()));
window.sfx = { duration: DURATION, marks: { logo: HIT, dim: CE('paying customers.') - .1, build: C('We could engineer'), money: C('$72,000') - .05, value: C('And even if'), faq: C('Now, you might think'), call: C('So if you\'re'), ask: C('Before you book'), keep: KEEP, lastWord }, cues: sfx }; window.DURATION = DURATION;
window.seek = t => { tl.time(t); };
window.seek(0); window.ready = true;
