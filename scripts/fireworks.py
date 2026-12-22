"""Run at repo root. Needs numpy, scipy, soundfile and ffmpeg."""
import numpy as np, soundfile as sf, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
rng=np.random.default_rng(2512)
sr=48000
B=60/112
mix=np.zeros((round(B*16*sr),2))
def place(y,time,x):
 i=int(time*sr)
 v=y[:len(mix)-i]
 mix[i:i+len(v)]+=v[:,None]*np.array([np.sqrt(1-x),np.sqrt(x)])
def band(t,lo,hi):
 a=sosfilt(butter(2,[lo,hi],'bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
 return a/np.std(a)
# Shell bursts sync to the JS choreography in seconds.
for i,(hit,x) in enumerate([(2.2,.5),(2.89,.23),(3.16,.77),(3.61,.42),(3.97,.62),(4.64,.18),(4.87,.82),(5.38,.5),(6.01,.5)]):
 v=[1,.61,.64,.67,.63,.78,.65,.8,1.03][i]
 t=np.arange(int(sr*.65))/sr
 f=rng.uniform(470,680)
 wh=np.sin(6.283*f*(t+.82*t*t)+.8*np.sin(37*t))
 wind=.032*wh+.022*band(t,450,3800)+.044*band(t,100,530)
 place(wind*np.sin(t/.65*np.pi)**1.6*v,hit-.65,x)
 t=np.arange(2*sr)/sr
 thump=np.sin(np.pi*2*(rng.uniform(54,85)*t+2.6*(1-np.exp(-t*48))))
 boom=.26*band(t,70,390)*np.exp(-t*8)+.17*band(t,400,4300)*np.exp(-t*36)+.116*thump*np.exp(-t*6)
 boom+=.066*band(t,40,150)*np.exp(-t*3.7)
 place(np.tanh(boom*(1-np.exp(-t*1200)))*v,hit,x*.74+.13)
 for j in range(107):
  dt=rng.uniform(.09,1.56)
  u=t[:2000]
  a=rng.uniform(0,.105)*v*(1-dt/1.7)**1.2
  place(a*rng.normal(size=len(u))*np.exp(-u*rng.uniform(95,450)),hit+dt,np.clip(x+rng.normal(0,.21),0,1))
for ch in range(2):
 t=np.arange(sr*2)/sr
 ir=band(t,130,3500)*np.exp(-t*3.3)*(t>.066)
 mix[:,ch]+=fftconvolve(mix[:,ch],ir/np.linalg.norm(ir)*.26)[:len(mix)]
mix[-sr//2:]*=np.linspace(1,0,sr//2)[:,None]
mix=np.tanh(mix*1.65)*.84
sf.write('fireworks.wav',mix,sr,subtype='PCM_24')
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','fireworks.wav','-b:a','144k','client/public/fireworks.mp3'],check=True)
