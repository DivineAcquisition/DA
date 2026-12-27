"""Exact word timings by forced alignment: the script against its recording.

  python3 scripts/align_words.py vsl|ad

Works offline (pip install pocketsphinx numpy). Check the words themselves with align.py first.
"""
import json, re, subprocess, sys
import numpy as np
from pocketsphinx import Decoder, Config
cut = sys.argv[1]                       # vsl or ad
src, dst = f'audio/src/voice-{cut}.mp3', f'audio/src/voice-{cut}.words.json'
SAY = {'100': 'one hundred', '20': 'twenty', '80': 'eighty', '3': 'three', '$2000': 'two thousand dollars', '$72000': 'seventy two thousand dollars', '30': 'thirty', '90': 'ninety', '2': 'two', '$15000': 'fifteen thousand dollars', '$9000': 'nine thousand dollars', '5': 'five', '60': 'sixty', '32': 'thirty two', '$50000': 'fifty thousand dollars', 'followups': 'follow ups', 'ai': 'a. i.'}
EXTRA = {'crm': 'S IY AA R EH M', 'reengage': 'R IY EH N G EY JH', 'homeowner': 'HH OW M OW N ER', 'homeowners': 'HH OW M OW N ER Z', 'homeowner\'s': 'HH OW M OW N ER Z', 'malik': 'M AH L IY K', 'unconverted': 'AH N K AH N V ER T IH D', 'inbox': 'IH N B AA K S', 'personalized': 'P ER S AH N AH L AY Z D', 'a.': 'EY', 'i.': 'AY'}
pcm = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
words = [w.replace('’', "'") for w in open(f'script-{cut}.txt').read().split()]
plain = lambda s: re.sub(r"[^a-z0-9$']", '', s.lower())
d = Decoder(Config(samprate=16000, loglevel='FATAL', beam=1e-80, pbeam=1e-80, wbeam=1e-60))
units = []
for i, w in enumerate(words):
    k = re.sub(r"[^a-z0-9$]", '', w.lower())
    for u in SAY.get(k, plain(w)).split():
        if d.lookup_word(u) is None:
            if u not in EXTRA: raise SystemExit(f'no pronunciation for {u!r}: add it to EXTRA')
            d.add_word(u, EXTRA[u], True)
        units.append((u, i))
d.set_align_text(' '.join(u for u, _ in units))
d.start_utt(); d.process_raw(pcm, no_search=False, full_utt=True); d.end_utt()
seg = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not re.match(r'^[<\[]', s.word)]
assert [s[0] for s in seg] == [u for u, _ in units], 'alignment lost words'
out = [[w, None, None] for w in words]
for (u, a, b), (_, i) in zip(seg, units):
    if out[i][1] is None: out[i][1] = round(a, 3)
    out[i][2] = round(b, 3)
json.dump(out, open(dst, 'w'))
print(len(out), 'words, last ends', out[-1][2])
