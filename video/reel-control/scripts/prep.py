"""python3 scripts/prep.py <clip.mp4>: cuts the voice, times the words, extracts frames and cutouts."""
import json,subprocess,sys,numpy as np,os
from scipy.io import wavfile
E=json.load(open('edit.json')); SRC=sys.argv[1]; K=E['keep']; SR=48000
ff=lambda *a:subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*a],check=True)
# run scripts/studio.py first: out/studio.wav is the finished voice, out/word.wav the one added word
_,x=wavfile.read('out/studio.wav'); _,wd=wavfile.read('out/word.wav'); I=E['insert']; X=int(.006*SR)
def join(*p):
    y=p[0].copy()
    for q in p[1:]: r=np.sin(np.linspace(0,np.pi/2,X)); z=y[-X:]*r[::-1]+q[:X]*r; y=np.concatenate([y[:-X],z,q[X:]])
    return y
at=lambda t:int(t*SR); f=int(.012*SR); seg=[]; extra=len(join(x[at(I['at']-1):at(I['at'])],wd,x[at(I['resume']):at(I['at']+1)]))/SR-2
for a,b in K:
    s=join(x[at(a):at(I['at'])],wd,x[at(I['resume']):at(b)]) if a<I['at']<b else x[at(a):at(b)].copy()
    s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); seg.append(s)
y=np.concatenate(seg); n=int(E['length']*SR); y=np.pad(y,(0,n-len(y))); wavfile.write('out/vo.wav',SR,y.astype(np.float32)); print('added %.3f s'%extra)
def m(t):
    o=extra if t>I['at']+.001 else 0
    for a,b in K:
        if t<b: return o+max(0,t-a)
        o+=b-a
    return o
W=[(w.rsplit('@',1)[0],float(w.rsplit('@',1)[1])) for w in E['words'].split()]; end=m(K[-1][1])
c=[[w,round(m(t),3),round(min(m(W[i+1][1]) if i+1<len(W) else end,m(t)+.6),3)] for i,(w,t) in enumerate(W)]
json.dump(c,open('cues.json','w')); json.dump({'keep':K,'duration':round(len(y)/SR,3)},open('edl.json','w')); print(len(c),'words',len(y)/SR,'s')
if '--audio' in sys.argv: sys.exit()
if not os.path.exists('out/f/0001.jpg'): ff('-i',SRC,'-vf','fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5','-q:v','2','out/f/%04d.jpg')
import onnxruntime as ort
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
o=ort.SessionOptions(); o.intra_op_num_threads=2; S=ort.InferenceSession(sys.argv[2],o)
def cut(n):
    im=Image.open(f'out/f/{n:04d}.jpg'); s=im.resize((576,1024),Image.LANCZOS)
    t=(np.asarray(s,np.float32)/127.5-1).transpose(2,0,1)[None]
    a=S.run(None,{'input':t})[0][0,0]; a=np.clip((a-.12)/.8,0,1)
    A=Image.fromarray((a*255).astype(np.uint8)).resize(im.size,Image.BICUBIC).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    im.putalpha(A); im.save(f'out/m/{n:04d}.webp',quality=92,method=2)
N=sorted({n for a,b in E['matte'] for n in range(int(a*30),int(b*30)+2) if not os.path.exists(f'out/m/{n:04d}.webp')})
with ThreadPoolExecutor(2) as p: list(p.map(cut,N))
print(len(N),'cutouts')
