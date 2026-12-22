# Jingle Bells, original arrangement in F major, 112 BPM. No sample libraries.
import numpy as np, soundfile as sf
sr=48000
B=60/112
n=round(64*B*sr)
out=np.zeros((n+5*sr,2))
rng=np.random.default_rng(25)
def play(midi,beat,amp,pan=0,bell=False,decay=.5):
    start=round(beat*B*sr)
    t=np.arange(3*sr)/sr
    pitch=440*2**((midi+5-69)/12)
    x=t*2*np.pi*pitch
    tone=np.sin(x)+.24*np.sin(2.001*x)*np.exp(-6*t)+.1*np.sin(x*3)*np.exp(-5*t)
    if bell:
        tone+=.31*np.sin(x*3.01)*np.exp(-8*t)+.12*np.sin(x*5.41)*np.exp(-12*t)+.3*np.sin(x*1.003)
    else: tone+=.34*np.sin(.997*x)
    env=amp*np.exp(-t/decay)*(1-np.exp(-t*(490 if bell else 66)))*np.clip((3-t)*8,0,1)
    out[start:start+len(t)] += (tone*env)[:,None]*np.sqrt([.5-pan*.45,.5+pan*.45])
chords=[[48,55,60,64],[45,52,60,64],[41,48,57,60],[43,50,59,65],[40,47,55,60],[38,45,53,57]]
for i,h in enumerate([0,1,0,4,2,0,5,3,0,1,0,4,2,0,3,0]):
    ch=chords[h]
    play(ch[0]-12,i*4,.21,0,False,.94)
    for j,k in enumerate([0,1,2,3,1,2,3,2]):
        play(ch[k],i*4+j/2,.14 if j%2==0 else .088,(k-1.5)*.4,False,.48)
    if i>=8:
        for j in [1,3]:
            t=np.arange(8200)/sr
            hit=(np.sin(t*2*np.pi*6855)+np.cos(t*2*np.pi*8900)+rng.normal(0,1,len(t)))*np.exp(-t*28)*(1-np.exp(-t*140))*.024
            a=round((4*i+j)*B*sr)
            out[a:a+len(t)]+=hit[:,None]*[.8,.4]
for i,bar in enumerate(['EEE-','EEE-','EGCD','E---','FFFF','FEEE','EDDE','D-G-','EEE-','EEE-','EGCD','E---','FFFF','FEEE','GGFD','C---']):
    for j,key in enumerate(bar):
        if key=='-': continue
        note=60+[0,2,4,5,7]['CDEFG'.index(key)]
        play(note,i*4+j,.32 if j==0 else .27,.06,True,.59)
        if i>=8: play(note+12,i*4+j+.017,.056,-.44,True,.39)
    if i in [3,7,11,15]:
        for k,v in enumerate([0,1,2,3]):
            play(chords[[4,3,4,0][i//4]][v]+12,i*4+2+k*.5,.082,.48,True,.4)
for d in [.137,.24,.409,.589,.802]:
    k=int(d*sr)
    out[k:]+=out[:-k,::-1]*.135
out[:len(out)-n]+=out[n:]
out=out[:n]
out=np.tanh(out*1.55)
sf.write('music.wav',.88*out/np.max(abs(out)),sr,subtype='PCM_24')
