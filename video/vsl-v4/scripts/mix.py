"""Cuts the music to picture, places effects, ducks under the voice, masters to -14 LUFS."""
import json, os, re, subprocess, numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
film = json.load(open(os.environ.get('SFX', 'sfx.json'))); M = film['marks']
SR, DUR = 48000, float(film['duration']); N = int(SR * DUR)
def load(f, af='anull'):
    r = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
db = lambda d: 10 ** (d / 20)
rms = lambda x: np.sqrt((x ** 2).mean())
cues = film['cues']; hits = [c[1] for c in cues if c[0] == 'impact']
LOGO, MONEY, KEEP, DIM = M['logo'], M['money'], M['keep'], M['dim']
BAR = 2.4                                    # 100 BPM
D1, D2, LAST = 19.5, 75.9, 128.12            # drops and final hit in the source track
bar = lambda t: LOGO + round((t - LOGO) / .6) * .6
dim, build = bar(DIM), bar(M['build'] + .1)
soft = MONEY + round((M['value'] - .15 - MONEY) / .6) * .6     # quiet under "even if we never work together"
step = lambda t: MONEY + round((t - .15 - MONEY) / 2.4) * 2.4       # changes land on a bar
faq, call, ask = step(M['faq']), step(M['call']), step(M['ask'])
final = KEEP + round((M['lastWord'] + .3 - KEEP) / .6) * .6    # the song's last hit, just after the last word
INTRO, MAIN, BIG = (.3, 19.5), (19.5, 57.9), (75.9, 128.7)   # usable stretches of the source track
def fill(a, b, src, level, fade_in, fade_out, end=False):
    """Repeats a stretch from a to b, joined on a bar. end=True lines its last bar up with b."""
    span, out, t = src[1] - src[0], [], b if end else a
    while (t > a + .01) if end else (t < b - .01):
        lo, hi = (max(a, t - span), t) if end else (t, min(b, t + span))
        out.append([lo, hi, src[1] - (hi - lo) if end else src[0], level, .3, .3]); t = lo if end else hi
    out = sorted(out); out[0][4], out[-1][5] = fade_in, fade_out
    return [tuple(x) for x in out]
# (picture in, picture out, source in, open level dBFS, fade in, fade out)
EDL = [*fill(0, LOGO, INTRO, -24.5, .6, .02, end=True), *fill(LOGO, dim, MAIN, -21.5, .004, .5),
       (dim, build, .3 + 26 * BAR, -26, .4, .1), *fill(build, MONEY - 1.2, (.3 + 14 * BAR, 57.9), -22, .1, .12),
       *fill(MONEY, faq, BIG, -20.5, .004, .6), *fill(faq, call, (.3 + 14 * BAR, 57.9), -23, .5, .1),
       *fill(call, ask, BIG, -21, .004, .6), *fill(ask, soft, (.3 + 14 * BAR, 57.9), -22.5, .5, .9), *fill(soft, KEEP - .1, INTRO, -25, .5, .1),
       (KEEP, DUR, LAST - (final - KEEP), -20, .004, .5)]
m = load('audio/src/music.mp3', 'highpass=f=32,bass=g=-2.5:f=90,equalizer=f=2200:t=q:w=0.8:g=-3.5')
mus = np.zeros((N, 2), np.float32)
for a, b, s, lv, fi, fo in EDL:
    i, n, k = int(a * SR), int((b - a + fo) * SR), int(s * SR); g = m[k:k + n]; n = min(len(g), N - i); g = g[:n].copy()
    g *= db(lv) / rms(g[:int(10 * SR)])
    e = np.ones(n); fi, fo = int(fi * SR), int(fo * SR); e[:fi] *= np.linspace(0, 1, fi) ** .5
    if fo: e[-fo:] *= np.linspace(1, 0, fo) ** .5
    mus[i:i + n] += g * e[:, None]
    print('music %.2f-%.2f from %.2f' % (a, b, s))
vo = load('out/vo.wav')[:N]; vo = np.pad(vo, ((0, N - len(vo)), (0, 0)))
act = np.abs(vo[:, 0]) > .02; vo *= db(-18) / rms(vo[act, 0])
env = uniform_filter1d(maximum_filter1d((np.abs(vo[:, 0]) > .012).astype(np.float32), int(.42 * SR)), int(.22 * SR))
mus *= db(-11 * env)[:, None]
LV = dict(whoosh=.2, click=.22, typing=.13, impact=.6, riser=.34, ticks=.12, chime=.16, pop=.13, dim=.34)
fx = np.zeros((N, 2), np.float32); lib = {k: load(f'audio/src/{k}.mp3') for k in LV}
for k, v in lib.items(): v /= np.abs(v).max()
for name, t, g in cues:
    x = lib[name]
    if name == 'riser': t = min(h for h in hits if h > t) - 1.97
    if name == 'whoosh': t -= .15
    if name == 'impact': t -= .02
    i = max(0, int(t * SR)); n = min(len(x), N - i); fx[i:i + n] += x[:n] * LV[name] * g
fx *= db(-4 * env)[:, None]                  # effects step back under speech too
mix = vo + mus + fx
sp = act & (np.arange(N) > 0)
d = lambda a, b: 20 * np.log10(rms(a) / rms(b))
print('voice over music %.1f dB, over effects %.1f dB' % (d(vo[act], mus[act]), d(vo[act], fx[act])))
for a, b, *_ in EDL:                          # worst case by section, speech band only
    k = act.copy(); k[:int(a * SR)] = False; k[int(b * SR):] = False
    print('  %6.1f-%6.1f  music %.1f  effects %.1f' % (a, b, d(vo[k], mus[k]), d(vo[k], fx[k])))
wavfile.write('out/mix_raw.wav', SR, mix.astype(np.float32))
ln = 'loudnorm=I=-14:TP=-1.2:LRA=9'
p = subprocess.run(['ffmpeg','-nostdin','-i','out/mix_raw.wav','-af',ln+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j = json.loads(p[p.rindex('{'):])
af = f"{ln}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=false"
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','out/mix_raw.wav','-af',af,'-ar',str(SR),'-t',str(DUR),'out/mix.wav'],check=True)
print(re.findall(r'(I:.*LUFS|Peak:.*dBFS|LRA: .*LU)', subprocess.run(['ffmpeg','-nostdin','-i','out/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr)[-4:])
