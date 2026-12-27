"""Cuts the music to picture, places effects, ducks under the voice, masters to -14 LUFS."""
import json, re, subprocess, numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
film = json.load(open('sfx.json')); M = film['marks']
SR, DUR = 48000, float(film['duration']); N = int(SR * DUR)
def load(f, af='anull'):
    r = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
db = lambda d: 10 ** (d / 20)
rms = lambda x: np.sqrt((x ** 2).mean())
cues = film['cues']; hits = [c[1] for c in cues if c[0] == 'impact']
HIT, BAR, D2, LAST = M['hit'], 2.4, 75.9, 128.12   # second drop and final hit in the source track (100 BPM)
FINAL = HIT + round((M['lastWord'] + .5 - HIT) / .6) * .6    # the song's last hit, on the logo
J = FINAL - BAR                                     # jump to the last bar before it
# (picture in, picture out, source in, open level dBFS, fade in, fade out)
EDL = [(0, HIT, D2 - HIT, -23, .02, .02), (HIT, J, D2, -22, .004, .06), (J, DUR, LAST - BAR, -24, .06, .6)]
m = load('../vsl/audio/src/music.mp3', 'highpass=f=32,bass=g=-2.5:f=90,equalizer=f=2200:t=q:w=0.8:g=-3.5')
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
fx = np.zeros((N, 2), np.float32); lib = {k: load(f'../vsl/audio/src/{k}.mp3') for k in LV}
for k, v in lib.items(): v /= np.abs(v).max()
for name, t, g in cues:
    x = lib[name]
    if name == 'riser': t = min(h for h in hits if h > t) - 1.97
    if name == 'whoosh': t -= .15
    if name == 'impact': t -= .02
    i = max(0, int(t * SR)); n = min(len(x), N - i); fx[i:i + n] += x[:n] * LV[name] * g
fx *= db(-7 - 5 * env)[:, None]                  # effects step back under speech too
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
