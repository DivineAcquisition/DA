"""Captions from the word timings, using the script's own spelling."""
import json, re, os, sys
cut = sys.argv[1]
c = json.load(open(f'cues-{cut}.json')); w = open(f'script-{cut}.txt').read().replace('\n', ' ').split()
n = lambda s: re.sub(r'[^a-z0-9$]', '', s.lower().replace('’', "'"))
assert [n(x) for x in w] == [n(t) for t, _, _ in c], 'script and timings differ'
out = [(x, s, e) for x, (_, s, e) in zip(w, c)]
lines = []; cur = []
for k, x in enumerate(out):
    cur.append(x); L = len(' '.join(q[0] for q in cur))
    if x[0][-1] in '.?' or (x[0][-1] == ',' and L > 26) or L > 58 and k + 1 < len(out) and out[k + 1][0][-1] not in '.?,': lines.append(cur); cur = []
f = lambda t, sep: '%02d:%02d:%02d%s%03d' % (t // 3600, t // 60 % 60, t % 60, sep, round(t % 1 * 1000) % 1000)
os.makedirs('out', exist_ok=True)
rows = [(L[0][1], min(L[-1][2] + .35, lines[k + 1][0][1] - .02 if k + 1 < len(lines) else 999), ' '.join(q[0] for q in L)) for k, L in enumerate(lines)]
open(f'out/{cut}.vtt', 'w').write('WEBVTT\n\n' + '\n'.join(f'{f(a, ".")} --> {f(b, ".")}\n{t}\n' for a, b, t in rows))
open(f'out/{cut}.srt', 'w').write('\n'.join(f'{k + 1}\n{f(a, ",")} --> {f(b, ",")}\n{t}\n' for k, (a, b, t) in enumerate(rows)))
print(len(rows), 'captions, longest', max(len(r[2]) for r in rows))
