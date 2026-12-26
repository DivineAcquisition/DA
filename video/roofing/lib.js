// Timeline helpers. Everything is a pure function of time, so frames can be
// rendered in any order by any number of workers.
export const CUT = new URLSearchParams(location.search).get('cut') || 'vsl';   // vsl, reel or feed
export const cues = await (await fetch(`cues-${CUT === 'vsl' ? 'vsl' : 'ad'}.json`)).json();
const norm = s => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
const N = cues.map(c => norm(c[0]));
export function idx(phrase, after = 0) {
  const p = phrase.split(/\s+/).map(norm);
  for (let i = 0; i < N.length; i++)
    if (cues[i][1] >= after - 0.01 && p.every((w, k) => N[i + k] === w)) return i;
  throw new Error('cue not found: ' + phrase);
}
/** Start time of a spoken phrase. */
export const C = (p, after) => cues[idx(p, after)][1];
/** End time of a spoken phrase. */
export const CE = (p, after) => cues[idx(p, after) + p.split(/\s+/).length - 1][2];

export const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out', duration: 0.9, immediateRender: false } });
export const root = document.getElementById('scenes');
export const el = (html, parent) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const n = t.content.firstElementChild;
  parent.appendChild(n);
  return n;
};
/** A scene is visible from a to b and owns a camera layer. */
export function scene(id, a, b) {
  const s = el(`<section class="sc" id="${id}"><div class="cam"></div></section>`, root);
  tl.set(s, { visibility: 'visible' }, a).set(s, { visibility: 'hidden' }, b);
  return s.firstElementChild;
}
const seen = new WeakSet();
/** fromTo that also holds the starting state from frame 0, so nothing flashes before its cue. */
export function ft(t, from, to, at) {
  const fresh = gsap.utils.toArray(t).filter(n => !seen.has(n));
  if (fresh.length) { gsap.set(fresh, from); fresh.forEach(n => seen.add(n)); }
  return tl.fromTo(t, from, to, at);
}
/** Set the starting state now, then animate to `to` at `at`. */
export function rise(t, at, o = {}) {
  const { y = 44, x = 0, d = 0.95, s = 1, stagger = 0, blur = 10, ease = 'expo.out' } = o;
  gsap.set(t, { opacity: 0 });
  return tl.fromTo(t, { opacity: 0, y, x, scale: s, filter: `blur(${blur}px)` },
    { opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)', duration: d, stagger, ease }, at);
}
export const split = (text, cls = '') => text.split(' ').map(w => `<span class="w ${cls}">${w}</span>`).join(' ');
/** Reveal text word by word on the narration. `text` must match the script from `phrase`. */
export function say(node, phrase, after, o = {}) {
  const ws = [...node.querySelectorAll('.w')];
  const i0 = idx(phrase, after);
  ws.forEach((w, k) => rise(w, cues[Math.min(i0 + k, cues.length - 1)][1] - 0.1, { y: o.y ?? 40, d: 0.7, blur: 12 }));
}
/** Camera push through to the next scene. */
export function out(cam, at, o = {}) {
  tl.fromTo(cam, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(16px)', duration: o.d ?? 0.42, ease: 'power2.in' }, at);
}
export function odo(value, extra = 1) {
  let i = 0;
  return `<span class="odo">${[...value].map(ch => {
    if (!/\d/.test(ch)) return `<span>${ch}</span>`;
    const seq = []; const loops = extra + i++;
    for (let k = 0; k < loops * 10; k++) seq.push(k % 10);
    for (let k = 0; k <= +ch; k++) seq.push(k);
    return `<span class="col" data-n="${seq.length - 1}">${seq.map(d => `<u>${d}</u>`).join('')}</span>`;
  }).join('')}</span>`;
}
export function roll(node, at, d = 1.4) {
  node.querySelectorAll('.col').forEach((c, i) =>
    tl.fromTo(c, { y: 0 }, { y: () => `-${c.dataset.n}em`, duration: d + i * 0.12, ease: 'expo.out' }, at));
}
/** Counter with formatting, as a pure tween on textContent. */
export function count(node, from, to, at, d, fmt = v => Math.round(v), ease = 'power2.out') {
  const o = { v: from };
  tl.fromTo(o, { v: from }, { v: to, duration: d, ease, onUpdate: () => { node.textContent = fmt(o.v); } }, at);
}
export function type(node, text, at, d) {
  const o = { n: 0 };
  node.textContent = '';
  tl.fromTo(o, { n: 0 }, { n: text.length, duration: d, ease: 'none', onUpdate: () => { node.textContent = text.slice(0, Math.round(o.n)); } }, at);
}
export const cursor = p => el(`<svg class="cur" viewBox="0 0 24 24"><path d="M4 2.5 20 11l-7 1.8L9.6 20z" fill="#fff" stroke="#0b0a11" stroke-width="1.3" stroke-linejoin="round"/></svg>`, p);
export const icon = {
  up: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
  down: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.8 9.6 18 19.5 6.6"/></svg>',
};
export const crest = await (await fetch('assets/crest.svg')).text();
export const crestPath = crest.match(/ d="([^"]+)"/)[1];
