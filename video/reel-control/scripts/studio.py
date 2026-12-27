"""Studio voice: python3 scripts/studio.py. Isolated recording + the added word -> out/studio.wav (clip timing), out/word.wav."""
import subprocess,numpy as np
from scipy.io import wavfile
from scipy.ndimage import map_coordinates,maximum_filter1d,uniform_filter1d
from scipy.signal import resample_poly,welch,correlate,firwin2,fftconvolve
SR=48000; A='out/au/'
rd=lambda f:wavfile.read(f)[1].astype(np.float32)
db=lambda v:20*np.log10(v+1e-12)
o,x=rd(A+'orig.wav'),rd(A+'iso.wav')
# the isolated file runs at a slightly different speed: measure the delay along the clip, then resample it back into place
env=lambda s:np.convolve(np.abs(np.diff(s,prepend=0)),np.hanning(240)/120,'same')[::12]      # loudness outline, 4 kHz
eo,ex=env(o),env(x); T,D=[],[]
for t in np.arange(1.2,43,1.0):
    a=eo[int(t*4000):int((t+1.5)*4000)]; b=ex[int(t*4000)-200:int((t+1.5)*4000)+200]
    if a.std()<.15*eo.std() or len(b)<len(a)+400: continue
    a=a-a.mean(); c=correlate(b-b.mean(),a,'valid')/(np.sqrt((a**2).sum()*len(a))*b.std()); k=int(np.argmax(c))
    if c[k]>.8: T.append(t+.75); D.append((k-200)/4)
T,D=np.array(T),np.array(D); p=np.polyfit(T,D,1); r=D-np.polyval(p,T); ok=abs(r)<3*max(np.median(abs(r)),.3); p=np.polyfit(T[ok],D[ok],1); r=D-np.polyval(p,T)
print('delay by window, ms',D.round(1).tolist()); print('offset %.2f ms, drift %.3f ms/s, typical error %.2f ms (%d of %d windows)'%(p[1],p[0],np.median(abs(r[ok])),ok.sum(),len(T)))
n=np.arange(len(o)); x=map_coordinates(resample_poly(x,2,1),[(n+np.polyval(p,n/SR)*48)*2],order=3).astype(np.float32)
B=[80,150,300,600,1200,2500,5000,8000,12000,16000,20000]
def bands(s):
    e=np.repeat(np.sqrt((s[:len(s)//480*480].reshape(-1,480)**2).mean(1)),480); k=e>np.percentile(e,85)*.1
    f,p=welch(s[:len(k)][k],SR,nperseg=4096); return np.array([10*np.log10(p[(f>=a)&(f<b)].mean()+1e-20) for a,b in zip(B,B[1:])])
def shape(s,gain,cap):
    """Smooth linear-phase EQ from a gain per band."""
    c=[np.sqrt(a*b) for a,b in zip(B,B[1:])]; g=np.clip(gain,-cap,cap); f=np.geomspace(20,24000,300); y=np.interp(np.log(f),np.log(c),g)
    y=np.where(f<70,-40,y); h=firwin2(4095,np.r_[0,f[:-1],24000],10**(np.r_[-40,y]/20),fs=SR); return fftconvolve(s,h,'same').astype(np.float32)
# close-mic broadcast balance, relative to 300-600 Hz
TARGET=np.array([-1.5,1,0,-5,-12,-18,-24,-32,-45,-55.])   # no lift above 8 kHz: the phone's own compression noise lives there
rel=lambda s:(lambda v:v-v[2])(bands(s))
def quiet(s,ref,lo=-34,depth=-26):
    """Turns the gaps down: full level above lo dB under the voice, sliding to depth below that."""
    e=db(np.sqrt(np.maximum(uniform_filter1d(ref.astype(np.float64)**2,int(.012*SR)),1e-14))); e-=np.percentile(e,85); g=np.clip((e-lo)*2.2,depth,0)
    g=maximum_filter1d(g,int(.05*SR)); return s*10**(uniform_filter1d(g,int(.045*SR))/20)
def breaths(s,ref,cut=-17,below=-14.5):
    """Lowers breaths: stretches of 0.1 s or more where the clip itself falls well under the voice."""
    h=480; e=db(np.sqrt((ref[:len(ref)//h*h].reshape(-1,h).astype(np.float64)**2).mean(1))); q=np.r_[uniform_filter1d(e,2)<np.percentile(e,80)+below,False]
    g=np.zeros(len(ref)); i=n=0
    while i<len(q):
        if not q[i]: i+=1; continue
        j=i
        while q[j]: j+=1
        if j-i>=10: g[(i+1)*h:(j-2)*h]=cut; n+=1
        i=j
    print(n,'gaps lowered'); return s*10**(uniform_filter1d(g,int(.03*SR))/20)
def chain(s,out):
    wavfile.write('out/_a.wav',SR,s.astype(np.float32))
    af=("acompressor=threshold=-24dB:ratio=1.9:attack=12:release=180:knee=6:makeup=2,"
        "acompressor=threshold=-14dB:ratio=2.6:attack=2:release=70:knee=4:makeup=2,"
        "deesser=i=0.35:m=0.5:f=0.27")
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','out/_a.wav','-af',af,'-ar',str(SR),'-ac','1','-c:a','pcm_f32le',out],check=True); return rd(out)
x*=10**(-20/20)/np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean())
g=TARGET-rel(x)
for _ in range(3): y=chain(shape(x,g,11),'out/studio.wav')[:len(o)]; g=g+.8*(TARGET-rel(y))
y=breaths(quiet(y,x),o).astype(np.float32); wavfile.write('out/studio.wav',SR,y)
print('before',np.round(rel(o)).astype(int)); print('after ',np.round(rel(y)).astype(int)); print('target',np.round(TARGET).astype(int))
# the added word: same balance as the finished voice, level taken from the word before it
w=rd(A+'b.wav'); w=shape(w,bands(y)-bands(w)-(bands(y)[2]-bands(w)[2]),14)
r=lambda s,a,b:np.sqrt((s[int(a*SR):int(b*SR)]**2).mean())
w=w[int(4.632*SR):int(4.826*SR)]
def sb(v): f,p=welch(v,SR,nperseg=2048); return np.array([10*np.log10(p[(f>=a)&(f<b)].mean()+1e-20) for a,b in zip(B,B[1:])])
near=np.concatenate([y[int(a*SR):int(b*SR)] for a,b in ((39.56,39.71),(39.83,39.88),(39.93,40.0))]); d=sb(near)-sb(w[int(.08*SR):]); d-=d[2]; d[:2]=0
print('word tone vs neighbours before',np.round(-d).astype(int)); pad=np.pad(w,4800); w=shape(pad,.75*d,12)[4800:-4800]
w=w*r(y,39.58,39.70)*10**(-1.5/20)/r(w,.09,.17)      # "few", just under the level of "very"
d=sb(near)-sb(w[int(.08*SR):]); print('after',np.round(-(d-d[2])).astype(int))
wavfile.write('out/word.wav',SR,w.astype(np.float32)); print('word',len(w)/SR,'s')
