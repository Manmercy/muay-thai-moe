import numpy as np, subprocess, re
SR=44100
raw=subprocess.run(['ffmpeg','-v','error','-i','../promo/song.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
x=np.frombuffer(raw,np.float32).reshape(-1,2).copy()
END=51.0; J=18.58; cut=29.17; n=int(END*SR); y=np.zeros((n,2),np.float32)
c=int(cut*SR); y[:c]=x[:c]; f=int(.03*SR); s=int((cut-J)*SR)           # splice on the beat, 30 ms equal-power fade
e=int(29.72*SR); seg=x[s-f:e].copy(); r=np.linspace(0,1,f)[:,None]; y[c-f:c]*=np.cos(r*np.pi/2); seg[:f]*=np.sin(r*np.pi/2); y[c-f:c-f+len(seg)]+=seg
last=c-f+len(seg); k=int(.35*SR); y[last-k:last]*=np.linspace(1,0,k)[:,None]**1.5
# echo tail so the end card rings out
tail=y[last-int(1.7*SR):last].copy()
for d,g in ((.4226,.42),(.845,.28),(1.268,.18),(1.69,.1)):
    a=last-int(1.7*SR)+int(d*SR)+int(.9*SR); b_=tail[int(.9*SR):]; m=min(len(b_),n-a); y[a:a+m]+=b_[:m]*g
rng=np.random.default_rng(3)
def add(t,s,g):
    i=int(t*SR); 
    if i<0: s=s[-i:]; i=0
    m=min(len(s),n-i); y[i:i+m]+=(s[:m]*g)[:,None]
def lp(s,a):
    F=np.fft.rfft(s); fr=np.fft.rfftfreq(len(s),1/SR); return np.fft.irfft(F*np.exp(-(fr/a)**2),len(s))
def whoosh(d=.45):
    m=int(d*SR); w=rng.standard_normal(m); t=np.linspace(0,1,m); return (lp(w,2600)*np.sin(np.pi*t)**2).astype(np.float32)*2.2
def hit():
    m=int(.28*SR); t=np.arange(m)/SR; low=np.sin(2*np.pi*(120*t-150*t*t))*np.exp(-t*16); ck=lp(rng.standard_normal(m),5000)*np.exp(-t*60); return (low*.9+ck*1.6).astype(np.float32)
def tick():
    m=int(.09*SR); t=np.arange(m)/SR; return (np.sign(np.sin(2*np.pi*1320*t))*np.exp(-t*50)).astype(np.float32)*.5
src=open('make5.py').read()
import importlib,sys; sys.argv=['x','none']
import make5 as M
for c0 in M.CUTS: add(c0-.22,whoosh(),.30)
for i in range(4):
    a=M.gs[i]; add(a-.03,hit(),.35); f0=a+M.CARD
    add(f0+.12,hit(),.5); add(f0+.3,hit(),.55)
for k in range(4): add(M.STOP[k],tick(),.18)
tb=M.b(-14); add(tb+.35,tick(),.22); add(tb+1.25,tick(),.22)
# the folk punches: when the pointer lands
for i,h in enumerate(open('folkhits.txt').read().split()): add(M.D1b+i*M.fk+float(h),hit(),.5) if float(h)>0 else None
pk=np.abs(y).max(); y=np.tanh(y*1.05/max(pk,1)*1.0); y*=.92/np.abs(y).max()
k=int(.6*SR); y[-k:]*=np.linspace(1,0,k)[:,None]
import wave; w=wave.open('audio.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('audio',n/SR,pk)
