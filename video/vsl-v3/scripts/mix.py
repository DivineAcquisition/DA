"""Cuts the music to picture, places effects, ducks under the voice, masters to -14 LUFS."""
import json, os, re, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt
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
# Yellow Sip: 122 BPM. Beat 0 is at 0.012 s. Sections start on these beats:
#   0 intro, 32 drop, 96 breakdown, 128 lift, 160 second drop, 224 outro (rings out by 240)
BEAT = 60 / 122; at = lambda b: .012 + b * BEAT
snap = lambda t, o, n=2: o + round((t - o) / (n * BEAT)) * n * BEAT
dim, build = snap(DIM, LOGO), snap(M['build'] + .1, LOGO)
soft = snap(M['value'] - .15, MONEY, 4)             # quiet under "even if we never work together"
final = M['lastWord'] + .12                          # the outro starts to ring as the last word ends
def fwd(a, b, lo, hi):
    """Fills a..b from beat lo, going back to lo each time it reaches hi."""
    out, span = [], (hi - lo) * BEAT
    while a < b - .01: e = min(b, a + span); out.append((a, e, at(lo))); a = e
    return out
def back(a, b, *parts):
    """Fills a..b backwards from b, so the last part ends exactly on b. The first part is repeated."""
    out, k = [], len(parts) - 1
    while b > a + .01: lo, hi = parts[max(k, 0)]; n = min(b - a, (hi - lo) * BEAT); out.append((b - n, b, at(hi) - n)); b -= n; k -= 1
    return out[::-1]
CUT = MONEY - 1.15                                   # silence before the number, filled by the reverb tail
# picture in, picture out, source in, level dBFS, low-pass 0..1, bass lift 0..1, tremolo 0..1
EDL = [*[(*x, -23.5, w, 0, .25) for x, w in zip(back(0, LOGO, (0, 32), (96, 128), (0, 32)), (.55, .3, .12))],
       *[(*x, -22, 0, 1, 0) for x in fwd(LOGO, dim, 32, 96)],
       *[(*x, -24.5, .85, 0, .8) for x in fwd(dim, build, 96, 128)],
       *[(*x, -22.5, .1, .4, 0) for x in back(build, MONEY, (128, 160), (128, 160))],
       *[(*x, -21.5, 0, 1, 0) for x in fwd(MONEY, soft, 160, 224)],
       *[(*x, -24.5, .5, 0, .6) for x in back(soft, KEEP, (96, 128))],
       (KEEP, final, at(224) - (final - KEEP), -21.5, 0, 1, 0), (final, DUR, at(224), -21.5, 0, .3, 0)]
src = 'audio/src/music-yellow-sip.mp3'
CLEAN = 'volume=-3dB,highpass=f=30,equalizer=f=2300:t=q:w=.9:g=-4'          # room for the voice
dry, low, big = load(src, CLEAN), load(src, CLEAN + ',lowpass=f=650,lowpass=f=900'), load(src, CLEAN + ',bass=g=4:f=85,treble=g=1.5:f=8000')
xf = int(.03 * SR); mus = np.zeros((N, 2), np.float32)
for a, b, s0, lv, lp, bass, tr in EDL:
    i, n, k = round(a * SR), round((b - a) * SR) + xf, round(s0 * SR); n = min(n, N - i, len(dry) - k)
    g = (1 - lp) * ((1 - bass) * dry[k:k + n] + bass * big[k:k + n]) + lp * low[k:k + n]
    g = g * db(lv) / rms(g[:int(8 * SR)])
    if tr: g = g * (1 - .32 * tr * (.5 - .5 * np.cos(2 * np.pi * np.arange(n) / SR / (BEAT / 2))))[:, None]     # eighth notes
    e = np.ones(n); e[-xf:] = np.linspace(1, 0, xf) ** .5
    if a > 0: e[:xf] = np.linspace(0, 1, xf) ** .5
    mus[i:i + n] += (g * e[:, None]).astype(np.float32)
    print('music %6.2f-%6.2f from beat %5.1f' % (a, b, (s0 - .012) / BEAT))
# section changes swell in and out instead of stepping
T = np.arange(N) / SR; env0 = np.clip(T / .8, 0, 1) * np.clip((DUR - T) / 1.0, 0, 1)
cut = np.ones(N); cut[(T > CUT) & (T < MONEY)] = 0; cut = uniform_filter1d(cut, int(.02 * SR)); mus *= (env0 * cut)[:, None]
# reverb: a little everywhere, a lot on the last beats before each change
rng = np.random.default_rng(7); n = int(2.6 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.6)[:, None]; ir[:int(.018 * SR)] = 0
send = np.full(N, .10)
for t, w, a in ((dim, 1.0, .9), (CUT, 1.0, 1.0), (soft, 1.0, .8), (KEEP, .5, .6), (final + .5, 1.2, .9)): send[(T > t - w) & (T < t)] = a
send[(T > dim) & (T < build)] = .3; send[(T > soft) & (T < KEEP - .5)] = .26
bus = mus * uniform_filter1d(send, int(.12 * SR))[:, None]
sos = butter(2, [260, 5200], 'bandpass', fs=SR, output='sos')
wet = sosfilt(sos, np.stack([fftconvolve(bus[:, c], ir[:, c])[:N] for c in (0, 1)], 1), axis=0); wet *= .5 * rms(bus) / rms(wet)
mus = (mus + wet * np.clip((DUR - T) / 1.0, 0, 1)[:, None]).astype(np.float32)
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
SEC = [('opening', 0, LOGO), ('logo and Malik', LOGO, dim), ('the 80', dim, build), ('system', build, CUT), ('72,000 on', MONEY, soft), ('either way', soft, KEEP), ('close', KEEP, DUR)]
for name, a, b in SEC:                       # worst case by section, speech band only
    k = act.copy(); k[:int(a * SR)] = False; k[int(b * SR):] = False
    print('  %-15s %6.1f-%6.1f  music %.1f  effects %.1f' % (name, a, b, d(vo[k], mus[k]), d(vo[k], fx[k])))
wavfile.write('out/mix_raw.wav', SR, mix.astype(np.float32))
ln = 'loudnorm=I=-14:TP=-1.2:LRA=9'
p = subprocess.run(['ffmpeg','-nostdin','-i','out/mix_raw.wav','-af',ln+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j = json.loads(p[p.rindex('{'):])
af = f"{ln}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=false"
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','out/mix_raw.wav','-af',af,'-ar',str(SR),'-t',str(DUR),'out/mix.wav'],check=True)
print(re.findall(r'(I:.*LUFS|Peak:.*dBFS|LRA: .*LU)', subprocess.run(['ffmpeg','-nostdin','-i','out/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr)[-4:])
