"""Times the narration: adds pauses, sets tempo, writes out/vo.wav and cues.json."""
import json,os,subprocess,sys,numpy as np,re
CUT=sys.argv[1]                            # vsl or ad
from scipy.io import wavfile
EDIT=json.load(open(f'edit-{CUT}.json'))          # tempo, lead-in, and pauses added before a phrase
SR=48000; TEMPO=EDIT['tempo']; HEAD=EDIT['head']
ws=json.load(open(f'audio/src/voice-{CUT}.words.json'))
HAVE=os.path.exists(f'audio/src/voice-{CUT}.mp3')     # without the recording, only the cue times are written
raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'audio/src/voice-{CUT}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout if HAVE else np.zeros(int(ws[-1][2]*SR)+SR,np.float32).tobytes()
x=np.frombuffer(raw,dtype=np.float32).copy()
# merge split tokens such as "$2" + ",000" and "follow" + "-ups"
m=[]
for w in ws:
    if w[0][0] in ',-': m[-1]=[m[-1][0]+w[0],m[-1][1],w[2]]
    else: m.append(list(w))
ws=m
norm=lambda s: re.sub(r'[^a-z0-9$]','',s.lower())
txt=[norm(w[0]) for w in ws]
def find(p):
    p=[norm(w) for w in p.split()]
    for i in range(len(txt)):
        if txt[i:i+len(p)]==p: return i
    raise SystemExit('edit.json phrase not in the narration: '+' '.join(p))
ins={len(ws)+i if isinstance(i,int) and i<0 else find(i):sec for i,sec in EDIT['pauses']}
# cut at quietest point inside the gap before word i
env=np.convolve(x**2,np.ones(480)/480,'same')
out=[];words=[];pos=0;shift=0.0
for i,(t,s,e) in enumerate(ws):
    if i in ins:
        a=int((ws[i-1][2]-.05)*SR); b=int((s+.05)*SR); 
        if b-a<200: a=b-4800
        c=a+int(np.argmin(env[a:b])); 
        f=240; seg=x[pos:c].copy(); seg[-f:]*=np.linspace(1,0,f)
        out.append(seg); out.append(np.zeros(int(ins[i]*TEMPO*SR),np.float32)); x[c:c+f]*=np.linspace(0,1,f)
        pos=c; shift+=int(ins[i]*TEMPO*SR)/SR
    words.append([t,s+shift,e+shift])
out.append(x[pos:]); y=np.concatenate(out)
wavfile.write(f'out/{CUT}-raw.wav',SR,y)
if HAVE: subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f'out/{CUT}-raw.wav','-af',f'rubberband=tempo={TEMPO}:formant=preserved:pitchq=quality,highpass=f=60,equalizer=f=150:t=q:w=.9:g=1.5,treble=g=-5:f=5200,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,adelay={int(HEAD*1000)}:all=1','-ar',str(SR),'-ac','1',f'out/{CUT}-vo.wav'],check=True)
cues=[[t,round(s/TEMPO+HEAD,3),round(e/TEMPO+HEAD,3)] for t,s,e in words]
json.dump(cues,open(f'cues-{CUT}.json','w'))
print(len(cues),cues[-1]); 
line='';st=None
for t,s,e in cues:
    if st is None: st=s
    line+=t+' '
    if t[-1] in '.?': print('%.2f-%.2f'%(st,e),line); line='';st=None
