"""python3 scripts/prep.py <clip.mp4> <modnet.onnx>  (--audio: voice and word times only). Run scripts/studio.py first."""
import json,subprocess,sys,numpy as np,os
from scipy.io import wavfile
E=json.load(open('edit.json')); K=E['keep']; SR=48000
def m(t):
    o=0
    for a,b in K:
        if t<b: return o+max(0,t-a)
        o+=b-a
    return o
W=[(w.rsplit('@',1)[0],float(w.rsplit('@',1)[1])) for w in E['words'].split()]; end=m(K[-1][1])
c=[[w,round(m(t),3),round(min(m(W[i+1][1]) if i+1<len(W) else end,m(t)+.6),3)] for i,(w,t) in enumerate(W)]
json.dump(c,open('cues.json','w')); json.dump({'keep':K,'duration':E['length'],'version':E.get('version','')},open('edl.json','w')); print(len(c),'words, speech ends',round(end,2))
if os.path.exists('out/studio.wav'):
    _,x=wavfile.read('out/studio.wav'); f=int(.012*SR); seg=[]
    for a,b in K:
        s=x[int(a*SR):int(b*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); seg.append(s)
    y=np.concatenate(seg); n=int(E['length']*SR); wavfile.write('out/vo.wav',SR,np.pad(y,(0,n-len(y))).astype(np.float32))
if '--audio' in sys.argv: sys.exit()
SRC=sys.argv[1]
if not os.path.exists('out/f/0001.jpg'): subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',SRC,'-vf','fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5','-q:v','2','out/f/%04d.jpg'],check=True)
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
