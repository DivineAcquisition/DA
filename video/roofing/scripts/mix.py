"""Cuts the music to picture, places effects, ducks under the voice, masters to -14 LUFS.  python3 scripts/mix.py vsl|ad"""
import json, re, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
cut = sys.argv[1]; film = json.load(open(f'sfx-{cut}.json')); M = film['marks']
SR, DUR = 48000, float(film['duration']); N = int(SR * DUR)
def load(f, af='anull'):
    r = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
db = lambda d: 10 ** (d / 20); rms = lambda x: np.sqrt((x ** 2).mean())
LOGO, MONEY = M['logo'], M['money']; BAR = 2.4                                   # 100 BPM
INTRO, MAIN, LIFT, BIG, LAST = (.3, 19.5), (19.5, 57.9), (.3 + 14 * BAR, 57.9), (75.9, 128.7), 128.12   # stretches of the track
final = M['lastWord'] + .25; tail = MONEY + max(1, int((final - 4.8 - MONEY) / BAR)) * BAR               # the last hit lands after the last word
def fill(a, b, src, level, fi, fo, end=False):
    span, out, t = src[1] - src[0], [], b if end else a
    while (t > a + .01) if end else (t < b - .01):
        lo, hi = (max(a, t - span), t) if end else (t, min(b, t + span)); out.append([lo, hi, src[1] - (hi - lo) if end else src[0], level, .3, .3]); t = lo if end else hi
    out = sorted(out); out[0][4], out[-1][5] = fi, fo; return [tuple(x) for x in out]
EDL = [*fill(0, LOGO, INTRO, -23.5, .25 if cut == 'ad' else .6, .02, end=True), *fill(LOGO, MONEY - .9, MAIN, -21.5, .004, .12),
       *fill(MONEY, tail, BIG, -20.5, .004, .3), (tail, DUR, LAST - (final - tail), -20.5, .3, .5)]
m = load('audio/src/music.mp3', 'highpass=f=32,bass=g=-2.5:f=90,equalizer=f=2200:t=q:w=0.8:g=-3.5'); mus = np.zeros((N, 2), np.float32)
for a, b, s, lv, fi, fo in EDL:
    i, n, k = int(a * SR), int((b - a + fo) * SR), int(s * SR); g = m[k:k + n]; n = min(len(g), N - i); g = g[:n].copy(); g *= db(lv) / rms(g[:int(10 * SR)])
    e = np.ones(n); fi, fo = int(fi * SR), int(fo * SR); e[:fi] *= np.linspace(0, 1, fi) ** .5
    if fo: e[-fo:] *= np.linspace(1, 0, fo) ** .5
    mus[i:i + n] += g * e[:, None]; print('music %.2f-%.2f from %.2f' % (a, b, s))
vo = load(f'out/{cut}-vo.wav')[:N]; vo = np.pad(vo, ((0, N - len(vo)), (0, 0))); act = np.abs(vo[:, 0]) > .02; vo *= db(-18) / rms(vo[act, 0])
env = uniform_filter1d(maximum_filter1d((np.abs(vo[:, 0]) > .012).astype(np.float32), int(.42 * SR)), int(.22 * SR)); mus *= db(-11 * env)[:, None]
LV = dict(whoosh=.2, click=.22, typing=.13, impact=.6, riser=.34, ticks=.12, chime=.16, pop=.13, dim=.34); hits = [c[1] for c in film['cues'] if c[0] == 'impact']
fx = np.zeros((N, 2), np.float32); lib = {k: load(f'audio/src/{k}.mp3') for k in LV}
for v in lib.values(): v /= np.abs(v).max()
for name, t, g in film['cues']:
    if name == 'riser': t = min(h for h in hits if h >= t - .01) - 1.97
    t = max(0, t - {'whoosh': .15, 'impact': .02}.get(name, 0)); i = int(t * SR); x = lib[name]; n = min(len(x), N - i); fx[i:i + n] += x[:n] * LV[name] * g
fx *= db(-4 * env)[:, None]; mix = vo + mus + fx; d = lambda a, b: 20 * np.log10(rms(a) / rms(b))
print('voice over music %.1f dB, over effects %.1f dB' % (d(vo[act], mus[act]), d(vo[act], fx[act])))
for a, b, *_ in EDL: k = act.copy(); k[:int(a * SR)] = False; k[int(b * SR):] = False; print('  %6.1f-%6.1f  music %.1f' % (a, b, d(vo[k], mus[k])))
raw, dst = f'out/{cut}-mixraw.wav', f'out/{cut}-mix.wav'; wavfile.write(raw, SR, mix.astype(np.float32)); ln = 'loudnorm=I=-14:TP=-1.2:LRA=9'
p = subprocess.run(['ffmpeg','-nostdin','-i',raw,'-af',ln+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr; j = json.loads(p[p.rindex('{'):])
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',raw,'-af',f"{ln}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=false",'-ar',str(SR),'-t',str(DUR),dst],check=True)
print(re.findall(r'(I:.*LUFS|Peak:.*dBFS)', subprocess.run(['ffmpeg','-nostdin','-i',dst,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr)[-2:])
