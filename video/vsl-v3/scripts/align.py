"""Word timings for a new narration take, checked against script.txt.

  python3 scripts/align.py                      times audio/src/voice-take.mp3
  python3 scripts/align.py --check out/film.mp4 only reports words that differ

Needs: pip install faster-whisper numpy
"""
import difflib, json, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

check = '--check' in sys.argv
src = sys.argv[sys.argv.index('--check') + 1] if check else 'audio/src/voice-take.mp3'
pcm = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
segments, _ = WhisperModel('small.en', compute_type='int8').transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=3)
words = [[w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)] for s in segments for w in s.words]
if not check:
    json.dump(words, open('audio/src/voice-take.words.json', 'w'))

NUM = {'three': '3', 'twenty': '20', 'thirty': '30', 'eighty': '80'}
def norm(text):
    text = re.sub(r'\s+([,-])', r'\1', text.lower())
    return [NUM.get(w, w) for w in (re.sub(r'[^a-z0-9$]', '', w) for w in text.split()) if w]
a, b = norm(open('script.txt').read()), norm(' '.join(w[0] for w in words))
diff = [(a[i:j], b[k:l]) for op, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if op != 'equal']
print(f'{len(a)} script words, {len(b)} heard, {words[-1][2]}s')
print('Script and narration match.' if not diff else f'Differences (script, heard): {diff}')
