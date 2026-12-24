"""Captions from the word timings, using the script's own spelling."""
import json, re, os
c = json.load(open('cues.json')); w = open('script.txt').read().replace('\n', ' ').split()
n = lambda s: re.sub(r'[^a-z0-9$]', '', s.lower())
i = 0; out = []
for x in w:                                  # follow-ups is two spoken cues
    t, s, e = c[i]; i += 1
    if n(t) != {'3': 'three'}.get(n(x), n(x)): t2, _, e = c[i]; assert n(t + t2) == n(x), (x, t, t2); i += 1
    out.append((x, s, e))
assert i == len(c)
lines = []; cur = []
for k, x in enumerate(out):
    cur.append(x); L = len(' '.join(q[0] for q in cur))
    if x[0][-1] in '.?' or (x[0][-1] == ',' and L > 26) or L > 58 and k + 1 < len(out) and out[k + 1][0][-1] not in '.?,': lines.append(cur); cur = []
f = lambda t, sep: '%02d:%02d:%02d%s%03d' % (t // 3600, t // 60 % 60, t % 60, sep, round(t % 1 * 1000) % 1000)
os.makedirs('out', exist_ok=True)
rows = [(L[0][1], min(L[-1][2] + .35, lines[k + 1][0][1] - .02 if k + 1 < len(lines) else 999), ' '.join(q[0] for q in L)) for k, L in enumerate(lines)]
open('out/captions.vtt', 'w').write('WEBVTT\n\n' + '\n'.join(f'{f(a, ".")} --> {f(b, ".")}\n{t}\n' for a, b, t in rows))
open('out/captions.srt', 'w').write('\n'.join(f'{k + 1}\n{f(a, ",")} --> {f(b, ",")}\n{t}\n' for k, (a, b, t) in enumerate(rows)))
print(len(rows), 'captions, longest', max(len(r[2]) for r in rows))
