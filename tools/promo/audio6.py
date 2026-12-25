import numpy as np, subprocess, json, wave, sys
src=open('audio.py').read(); a=src.index("rng=np.random"); z=src.index("src=open('make5.py')")
SR=44100; raw=subprocess.run(['ffmpeg','-v','error','-i','../promo/song.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
x=np.frombuffer(raw,np.float32).reshape(-1,2).copy()
P=.4226
for I,c in enumerate(('baibua','tabtim','alicia','chaba')):
    T=json.loads(subprocess.run(['python3','make6.py',str(I),'info'],capture_output=True,text=True).stdout.strip().split('\n')[-1])
    END=T['END']; n=int(END*SR); y=np.zeros((n,2),np.float32); D=17.22
    s0=D-T['card']; c1=T['date']; s1=c1+s0; J=D-(T['end']-T['date'])      # drop 1 on her card; back into the build-up for the night out, drop again on the end card
    f=int(.03*SR); i1=int(c1*SR); y[:i1]=x[int(s0*SR):int(s0*SR)+i1]; r=np.linspace(0,1,f)[:,None]
    y[i1-f:i1]*=np.cos(r*np.pi/2); seg=x[int(J*SR)-f:int(J*SR)+n-i1].copy(); seg[:f]*=np.sin(r*np.pi/2); y[i1-f:i1-f+len(seg)]+=seg[:n-i1+f]
    k=int(.05*SR); y[:k]*=np.linspace(0,1,k)[:,None]
    exec(src[a:z])
    for k in ('road','mini','date','end'): add(T[k]-.22,whoosh(),.3)
    add(.45,tick(),.2); add(1.65,hit(),.3)
    add(T['card']-.03,hit(),.4); add(T['fight']+.12,hit(),.5); add(T['fight']+.3,hit(),.55)
    fh=[float(v) for v in open('folkhits.txt').read().split()]; 
    if fh[I]>0: add(T['folk']+fh[I]-(.25 if I==2 else 0),hit(),.5)
    pk=np.abs(y).max(); y=np.tanh(y*1.05/max(pk,1)); y*=.92/np.abs(y).max(); k=int(.7*SR); y[-k:]*=np.linspace(1,0,k)[:,None]
    w=wave.open(f'a6_{c}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print(c,END,round(s0,2),round(s1,2),round(J,2),fh)
