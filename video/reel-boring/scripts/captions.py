"""Caption file from the word timings: out/captions.srt"""
import json
c=json.load(open('cues.json')); L=[]; g=[]
for i,x in enumerate(c):
    g.append(x); s=' '.join(w[0] for w in g)
    if i+1==len(c) or x[0][-1] in '.' or (x[0][-1]==',' and len(s)>24) or len(s)>38: L.append((g[0][1],x[2],s)); g=[]
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
open('out/captions.srt','w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(min(b+.2,L[i+1][0]-.02) if i+1<len(L) else b)}\n{s}\n' for i,(a,b,s) in enumerate(L)))
