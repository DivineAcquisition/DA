"""Thumbnail concepts, 1920x1080, with the founder cut out on new layouts.

  npm install && python3 thumbnails.py && node render.cjs

Needs transparent cutouts at cutouts/hoodie.png and cutouts/beanie.png. They
are not in this public repository: see .claude/skills/explainer-video/SKILL.md.
The face is never retouched. Only leftovers of the old background are removed.
"""
import re

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, label

d=re.search(r' d="([^"]+)"',open('../vsl/assets/crest.svg').read())[1]
W={3,8,12,17,21,26,30,34,39,45,47,52,58,63,66,71,77,84,90,95}
chk='<svg width="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.8 9.6 18 19.5 6.6"/></svg>'
css='''@font-face{font-family:A;src:url(node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)}@font-face{font-family:I;src:url(../vsl/assets/InterVariable.woff2);font-weight:100 900}
*{margin:0;box-sizing:border-box}body{background:#333}.t{position:relative;width:1280px;height:720px;overflow:hidden;font-family:I;font-variation-settings:'opsz' 32}
.t *{position:absolute}.t span,.t i,.t b{position:static}.p{height:auto}.an{font-family:A;line-height:1.08;letter-spacing:-.005em;white-space:nowrap}.in{font-weight:760;letter-spacing:-.045em;line-height:1.04;white-space:nowrap}
.card{border-radius:26px;box-shadow:0 26px 50px -16px rgba(20,10,60,.4)}.tl{width:42px;height:42px;border-radius:9px;display:flex;align-items:center;justify-content:center}.tl svg{position:static}'''
def sub(x,y,r,n,p,c): return f'<div class="card" style="left:{x}px;top:{y}px;width:262px;height:122px;background:#fff;transform:rotate({r}deg);border:1.5px solid #ddd8ea"><div style="left:22px;top:20px;width:32px;height:32px;border-radius:9px;background:{c}"></div><div style="left:66px;top:21px;font-size:23px;font-weight:650;letter-spacing:-.03em;white-space:nowrap;color:#1a1530">{n}</div><div style="left:22px;top:66px;font-size:34px;font-weight:720;letter-spacing:-.04em;white-space:nowrap;color:#1a1530">{p}</div><div style="left:14px;top:85px;width:176px;height:5px;border-radius:4px;background:#e0142b"></div></div>'
v1=f'''<div class="t" id="v1" style="background:radial-gradient(90% 110% at 40% 30%,#fff,#eceaf0 70%,#dcd9e4)">
<div class="an" style="left:62px;top:52px;font-size:204px;color:#0c0a12;transform:rotate(-1.6deg);transform-origin:0 50%">DON’T BUY<br>AI YET</div>
<svg style="left:58px;top:494px" width="600" height="50"><path d="M10 30 C150 12 330 6 500 10" stroke="#e0142b" stroke-width="15" stroke-linecap="round" fill="none"/></svg>
{sub(66,572,-3,'AI chatbot','$199 / mo','#f0b45c')}{sub(354,568,3,'AI assistant','$129 / mo','#5fa8d3')}
<img src="cutouts/hoodie_c.png" style="right:-6px;bottom:0;height:724px;filter:drop-shadow(-14px 10px 30px rgba(20,10,50,.28))"></div>'''
bars=''.join(f'<div style="left:{40+i*68}px;bottom:0;width:58px;height:{34+(i+1)*19}px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,rgba(255,255,255,{.3+i*.03}),rgba(255,255,255,.08))"></div>' for i in range(12))
v2=f'''<div class="t" id="v2" style="background:radial-gradient(100% 120% at 30% 0%,#7a48ff,#5a23fc 50%,#3a0dc4)">{bars}
<div style="left:560px;top:-60px;width:900px;height:900px;border-radius:50%;background:radial-gradient(closest-side,rgba(214,200,255,.75),rgba(180,154,255,.25) 60%,transparent)"></div>
<div class="in" style="left:56px;top:52px;font-size:74px;color:#fff">3 more customers</div>
<div class="in" style="left:44px;top:116px;font-size:300px;letter-spacing:-.065em;color:#fff;text-shadow:0 18px 50px rgba(20,0,90,.45)">$72K</div>
<div style="left:60px;top:438px;padding:0 26px;height:66px;line-height:64px;border-radius:33px;background:#12092e;color:#fff;font-size:35px;font-weight:640;letter-spacing:-.03em;white-space:nowrap">3 a month × $2,000 × 12</div>
<img src="cutouts/beanie.png" style="right:-14px;bottom:-2px;height:722px;filter:drop-shadow(-10px 8px 34px rgba(20,0,80,.5))"></div>'''
g=''.join(f'<div class="tl" style="left:{(i%20)*50 if False else (i%14)*50}px;top:{(i//14)*50}px;'+('background:linear-gradient(180deg,#8a63ff,#5a23fc)">'+chk if i in (4,9,17,24,31,38,46,53) else 'background:#fff;border:1.5px solid #cfc4ee"><div style="left:9px;top:12px;width:18px;height:4px;border-radius:2px;background:#cbbff0"></div><div style="left:9px;top:21px;width:24px;height:4px;border-radius:2px;background:#ded6f5"></div>')+'</div>' for i in range(70) if i%14<12)
def grid():
    o=''
    for i in range(100):
        x,y=(i%20)*0,0
    return o
G=''
for i in range(100):
    c,r=i%10,i//10
    # 100 estimates drawn as 5 rows of 20 would be too small; show the full 10 x 10 as two blocks of 5 rows
    X=(c+(10 if r>=5 else 0))*32.8; Y=(r%5)*44
    on=i in W
    G+=f'<div style="left:{X}px;top:{Y}px;width:28px;height:38px;border-radius:7px;'+('background:linear-gradient(180deg,#8a63ff,#5a23fc);box-shadow:0 5px 14px -3px rgba(90,35,252,.7)"></div>' if on else 'background:#fff;border:1.5px solid #c9bdec"><div style="left:6px;top:9px;width:12px;height:4px;border-radius:2px;background:#bfb1ea"></div><div style="left:6px;top:18px;width:16px;height:4px;border-radius:2px;background:#dcd3f5"></div></div>')
G=''
for i in range(100):
    c,r=i%10,i//10
    # 100 estimates drawn as 5 rows of 20 would be too small; show the full 10 x 10 as two blocks of 5 rows
    X=(c+(10 if r>=5 else 0))*32.8; Y=(r%5)*44
    on=i in W
    G+=f'<div style="left:{X}px;top:{Y}px;width:28px;height:38px;border-radius:7px;'+('background:linear-gradient(180deg,#8a63ff,#5a23fc);box-shadow:0 5px 14px -3px rgba(90,35,252,.7)"></div>' if on else 'background:#fff;border:1.5px solid #c9bdec"><div style="left:6px;top:9px;width:12px;height:4px;border-radius:2px;background:#bfb1ea"></div><div style="left:6px;top:18px;width:16px;height:4px;border-radius:2px;background:#dcd3f5"></div></div>')
v3=f'''<div class="t" id="v3" style="background:radial-gradient(60% 90% at 88% 20%,#cdb4ff,transparent),radial-gradient(60% 80% at 0% 100%,#cfc2ff,transparent),#f6f3ff">
<div class="in" style="left:56px;top:64px;font-size:98px;color:#1d0b45">100 quotes.<br>20 said yes.</div>
<div class="in" style="left:56px;top:286px;font-size:98px;color:#5a23fc">The other 80?</div>
<svg style="left:52px;top:386px" width="640" height="40"><path d="M8 26 C170 10 400 6 610 14" stroke="#5a23fc" stroke-width="10" stroke-linecap="round" fill="none"/></svg>
<div style="left:58px;top:456px;width:720px;height:230px">{G}</div>
<img src="cutouts/beanie.png" style="right:-70px;bottom:-2px;height:706px;filter:drop-shadow(-10px 8px 30px rgba(50,20,130,.35))"></div>'''
v4=f'''<div class="t" id="v4" style="background:#0d0b15">
<div style="left:-200px;top:330px;width:1300px;height:800px;background:radial-gradient(closest-side,rgba(90,35,252,.75),transparent)"></div>
<div style="left:560px;top:-190px;width:1020px;height:1020px;border-radius:50%;background:radial-gradient(closest-side,#efe9ff 0%,#c3b0ff 34%,rgba(122,76,255,.85) 58%,rgba(90,35,252,.35) 80%,transparent)"></div>
<div class="in" style="left:56px;top:48px;font-size:150px;color:#fff;letter-spacing:-.055em">Is AI<br>worth it?</div>
<div class="card" style="left:58px;top:396px;width:590px;height:270px;background:#1a1727;box-shadow:inset 0 0 0 2px rgba(154,136,252,.4),0 30px 60px -20px #000">
<svg style="left:0;top:0" width="590" height="270"><defs><linearGradient id="q" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7446ff" stop-opacity=".8"/><stop offset="1" stop-color="#5a23fc" stop-opacity=".05"/></linearGradient></defs><path d="M34 226 C170 222 220 196 290 156 S440 66 556 48 L556 244 L34 244Z" fill="url(#q)"/><path d="M34 150H556" stroke="#f87171" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/><path d="M34 226 C170 222 220 196 290 156 S440 66 556 48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="299" cy="150" r="25" fill="rgba(82,214,164,.3)"/><circle cx="299" cy="150" r="12" fill="#7ff0c6"/></svg>
<div style="left:34px;top:98px;font-size:33px;font-weight:660;letter-spacing:-.03em;color:#ff9c9c">Cost</div><div style="left:330px;top:26px;font-size:33px;font-weight:660;letter-spacing:-.03em;color:#fff">Return</div></div>
<img src="cutouts/hoodie_d.png" style="right:-6px;bottom:0;height:716px;filter:drop-shadow(-12px 8px 30px rgba(10,0,50,.5))"></div>'''
X='<svg style="left:50%;top:50%;transform:translate(-50%,-50%)" width="W" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M5 5 19 19M19 5 5 19"/></svg>'
K='<svg style="left:50%;top:50%;transform:translate(-50%,-50%)" width="W" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.8 9.6 18 19.5 6.6"/></svg>'
B=lambda x,y,s,c,i:f'<div style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;border-radius:50%;background:{c};box-shadow:0 14px 34px -8px rgba(0,0,0,.45)">{i.replace("W",str(int(s*.56)))}</div>'
# 5 split screen
v5=f'''<div class="t" id="v5" style="background:#e9e6ef"><div style="left:640px;top:0;width:640px;height:720px;background:radial-gradient(120% 100% at 30% 20%,#7a48ff,#5a23fc 55%,#3a0dc4)"></div>
<div class="an" style="left:44px;top:48px;font-size:146px;color:#14101f">AI<br>TOOL</div><div class="an" style="right:44px;top:48px;font-size:146px;color:#fff;text-align:right">AI<br>SYSTEM</div>
{B(52,470,122,'#e0142b',X)}{B(1106,470,122,'#22a978',K)}
<div class="in" style="left:50px;top:616px;font-size:46px;color:#14101f">Another bill</div><div class="in" style="right:50px;top:616px;font-size:46px;color:#fff">Built to earn</div>
<img src="cutouts/beanie.png" style="left:330px;bottom:-2px;height:662px;filter:drop-shadow(0 0 34px rgba(20,0,80,.45))"></div>'''
# 6 numeral 80 out of 80 tiles
E8=['111111','110011','110011','110011','011110','110011','110011','110011','111111']; O=[r if i!=4 else '110011' for i,r in enumerate(E8)]
T='';n=0
for g,dx in((E8,0),(O,7)):
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c=='1':
                hot=(dx,x,y) in((0,5,2),(7,0,6),(7,4,0)); n+=1
                T+=f'<div style="left:{(x+dx)*48}px;top:{y*48}px;width:42px;height:42px;border-radius:10px;'+('background:linear-gradient(180deg,#7ff0c6,#38bd8b);box-shadow:0 0 34px rgba(82,214,164,.8)">'+K.replace('W','26').replace('#fff','#0b3324')+'</div>' if hot else 'background:linear-gradient(180deg,#8f6bff,#6231f5);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35)"><div style="left:9px;top:13px;width:16px;height:4px;border-radius:2px;background:rgba(255,255,255,.6)"></div><div style="left:9px;top:23px;width:23px;height:4px;border-radius:2px;background:rgba(255,255,255,.35)"></div></div>')
assert n==80
v6=f'''<div class="t" id="v6" style="background:#0d0b15"><div style="left:560px;top:-160px;width:1020px;height:1020px;background:radial-gradient(closest-side,#e6ddff 0%,#b79fff 34%,rgba(110,64,250,.85) 60%,rgba(90,35,252,.3) 82%,transparent)"></div>
<div style="left:-260px;top:300px;width:1200px;height:800px;background:radial-gradient(closest-side,rgba(90,35,252,.5),transparent)"></div>
<div style="left:62px;top:54px;width:640px;height:440px">{T}</div><div class="in" style="left:58px;top:520px;font-size:84px;color:#fff">quotes. No reply.</div><div class="in" style="left:60px;top:622px;font-size:44px;color:#7ff0c6;font-weight:680">3 are still interested.</div>
<img src="cutouts/hoodie_d.png" style="right:-6px;bottom:0;height:716px;filter:drop-shadow(-12px 8px 30px rgba(10,0,50,.5))"></div>'''
# 7 just a bill
v7=f'''<div class="t" id="v7" style="background:radial-gradient(90% 110% at 45% 25%,#fff,#eceaf0 70%,#d9d5e3)">
<div class="an" style="left:62px;top:40px;font-size:168px;color:#0c0a12">AI WITHOUT<br>ROI IS</div>
<div style="left:52px;top:438px;width:700px;height:216px;background:#e0142b;transform:rotate(-2.4deg);border-radius:14px;box-shadow:0 24px 50px -16px rgba(150,0,20,.6)"></div><div class="an" style="left:88px;top:460px;font-size:147px;color:#fff;transform:rotate(-2.4deg)">JUST A BILL</div>
<img src="cutouts/hoodie_c.png" style="right:-6px;bottom:0;height:724px;filter:drop-shadow(-14px 10px 30px rgba(20,10,50,.28))"></div>'''
# 8 they never said no
v8=f'''<div class="t" id="v8" style="background:radial-gradient(60% 90% at 88% 20%,#cdb4ff,transparent),radial-gradient(60% 80% at 0% 100%,#cfc2ff,transparent),#f6f3ff">
<div class="in" style="left:56px;top:48px;font-size:124px;color:#1d0b45">They never<br>said <span style="color:#5a23fc">no.</span></div>
<div class="card" style="left:58px;top:356px;width:374px;height:112px;border-radius:34px 34px 34px 10px;background:#fff"><div style="left:32px;top:29px;font-size:42px;font-weight:600;letter-spacing:-.035em;white-space:nowrap;color:#1d0b45">Here’s your quote</div></div>
<div style="left:78px;top:480px;font-size:27px;font-weight:560;color:#6d5f92;white-space:nowrap;letter-spacing:-.02em">Sent 23 days ago. No follow-up.</div>
<div class="card" style="left:240px;top:548px;width:390px;height:112px;border-radius:34px 34px 10px 34px;background:linear-gradient(180deg,#7446ff,#5a23fc)"><div style="left:32px;top:29px;font-size:42px;font-weight:600;letter-spacing:-.035em;white-space:nowrap;color:#fff">Yes, still interested</div></div>
<img src="cutouts/beanie.png" style="right:-40px;bottom:-2px;height:716px;filter:drop-shadow(-10px 8px 30px rgba(50,20,130,.35))"></div>'''
# 9 where AI pays, big portrait
v9=f'''<div class="t" id="v9" style="background:radial-gradient(100% 120% at 75% 30%,#8a5cff,#5a23fc 48%,#2d08a0)">
<div style="left:560px;top:-150px;width:1000px;height:1000px;background:radial-gradient(closest-side,rgba(236,228,255,.95),rgba(186,160,255,.5) 50%,transparent)"></div>
<div class="an" style="left:58px;top:58px;font-size:196px;color:#fff;text-shadow:0 16px 40px rgba(20,0,80,.4)">WHERE AI</div>
<div style="left:46px;top:300px;width:640px;height:262px;background:#fff;border-radius:18px;transform:rotate(-2.2deg);box-shadow:0 26px 60px -18px rgba(10,0,60,.7)"></div><div class="an" style="left:78px;top:296px;font-size:240px;color:#5a23fc;transform:rotate(-2.2deg)">PAYS</div>
<svg style="left:534px;top:366px;transform:rotate(-2.2deg)" width="132" height="116" viewBox="0 0 170 150"><path d="M10 134 L62 84 L96 108 L156 24M112 20h46v46" fill="none" stroke="#22a978" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="in" style="left:62px;top:602px;font-size:52px;color:#fff;font-weight:680">and where it doesn’t</div>
<img src="cutouts/hoodie_d.png" style="right:-8px;bottom:0;height:728px;filter:drop-shadow(-12px 8px 34px rgba(20,0,80,.5))"></div>'''
# 10 the prompt from the film's first frame
v10=f'''<div class="t" id="v10" style="background:#0d0b15"><div style="left:480px;top:-120px;width:1080px;height:1080px;background:radial-gradient(closest-side,rgba(205,186,255,.95),rgba(122,76,255,.75) 46%,rgba(90,35,252,.25) 78%,transparent)"></div>
<div class="in" style="left:56px;top:62px;font-size:112px;color:#fff;letter-spacing:-.055em">Ask this before<br>you buy AI</div>
<img src="cutouts/beanie.png" style="right:-56px;bottom:-2px;height:716px;filter:drop-shadow(-10px 8px 34px rgba(10,0,50,.6))">
<div class="card" style="left:56px;top:396px;width:650px;height:142px;border-radius:40px;background:#fff;box-shadow:0 30px 70px -14px rgba(0,0,0,.75),0 0 0 6px rgba(154,136,252,.4)"><div style="left:38px;top:42px;font-size:47px;font-weight:620;letter-spacing:-.04em;white-space:nowrap;color:#1a1530">What will it <span style="color:#5a23fc">return?</span><span style="display:inline-block;width:5px;height:54px;margin-left:8px;vertical-align:-10px;border-radius:3px;background:#5a23fc"></span></div><div style="right:24px;top:24px;width:94px;height:94px;border-radius:28px;background:linear-gradient(180deg,#7446ff,#5a23fc)"><svg style="left:21px;top:21px" width="52" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></div></div></div>'''

# ---- cutouts: remove old background around the hair, never inside the face
im=Image.open('cutouts/hoodie.png').convert('RGBA'); a=np.array(im); s=a.shape[1]/540
# clear leftover streaks from the old layout, left of the face and away from hair or shoulder
a[int(288*s):int(470*s),:int(147*s),3]=0
L,n=label(a[...,3]>8); big=np.argmax(np.bincount(L.ravel())[1:])+1; Yy=np.arange(a.shape[0])[:,None]; a[...,3]=np.where((L!=big)&(Yy>285*s),0,a[...,3])
Image.fromarray(a).save('cutouts/hoodie_c.png')
# remove the old white background showing through the hair's outer edge
b=a.astype(float); rgb=b[...,:3]; lum=rgb.mean(-1); sat=rgb.max(-1)-rgb.min(-1)
dist=edt(np.pad(b[...,3]>60,1))[1:-1,1:-1]; Y=np.arange(a.shape[0])[:,None]/s
X=np.arange(a.shape[1])[None,:]/s
hair=(Y<322)&(sat<26)&(dist<34*s)&~((X>150)&(X<388)&(Y>172))   # never touch the face
k=np.clip(1-(lum-26)/150,0,1)*np.ones_like(lum); w=np.clip((34*s-dist)/(10*s),0,1)*hair
b[...,3]*=1-w*(1-k); b[...,:3]=rgb*(1-w[...,None])+np.minimum(rgb,22)*w[...,None]
Image.fromarray(b.clip(0,255).astype('uint8')).save('cutouts/hoodie_d.png')

open('thumbnails.html','w').write(f'<meta charset=utf-8><style>{css}</style>'+v1+v2+v3+v4+v5+v6+v7+v8+v9+v10)
