"""python3 scripts/prep.py <clip.mp4>: cuts the voice, times the words, extracts frames and cutouts."""
import json,subprocess,sys,numpy as np,os
from scipy.io import wavfile
E=json.load(open('edit.json')); SRC=sys.argv[1]; K=E['keep']; SR=48000
ff=lambda *a:subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*a],check=True)
ff('-i',SRC,'-af','highpass=f=75,afftdn=nr=11:nf=-48,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1:g=2.5,acompressor=threshold=-26dB:ratio=3:attack=6:release=140:makeup=6','-ac','1','-ar',str(SR),'-c:a','pcm_f32le','out/full.wav')
_,x=wavfile.read('out/full.wav'); f=int(.012*SR); seg=[]
for a,b in K:
    s=x[int(a*SR):int(b*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); seg.append(s)
y=np.concatenate(seg+[np.zeros(int(E['tail']*SR),np.float32)]); wavfile.write('out/vo.wav',SR,y)
def m(t):
    o=0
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
