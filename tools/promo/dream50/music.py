# the sound of the dream-stairs film: 72 beats at 144 = 30 s. Instruments come from newyear30/music.py. python3 music.py -> sound.wav
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open('../newyear30/music.py').read().split('# ---- 0-6 the ring')[0].replace('P=60/136; NB=68','P=60/144; NB=72'))
AM,F_,C_,G_=(57,60,64),(53,57,60),(55,60,64),(55,59,62); DM=(57,62,65); E_=(56,59,64)
def fight(a,z,root,ch,m):
    for i in range(a,z):
        kick(b(i),.8); kick(b(i+.5),.34); snare(b(i+.5) if i%2 else b(i+.75),.24)
        hat(b(i+.25),.07); hat(b(i+.5),.13,1); hat(b(i+.75),.08)
    for k in range((z-a)*2): bass(b(a+k/2),root+(12 if k%2 else 0),b(.42),.33); ching(b(a+k/2),.075,k%2==0)
    for k in range((z-a)*4):
        if k%8 in(0,3,6): klong(b(a+k/4),0,.36,-.25)
        elif k%8 in(2,5,7): klong(b(a+k/4),1,.3,.25)
        lead(b(a+k/4),ch[k%3]+12+(12 if k%4==3 else 0),b(.2),.03,.125,.5*(-1)**k,.3)
    pad(b(a),ch,b(z-a),.035); mel(a,m,lambda t,m,d,**k: reed(t,m,d,.17)); mel(a,m,lead,g=.06,duty=.5)
# 0-6 the first steps: the tune climbs like the stairs
STEP=((0,69,.5),(.5,72,.5),(1,74,.5),(1.5,76,.5),(2,79,.75),(2.75,76,.25),(3,79,.5),(3.5,81,.5),(4,84,1),(5,81,.5),(5.5,79,.5))
crash(b(0),.16); drums4(0,6,g=.85); pad(b(0),AM,b(3),.05); pad(b(3),F_,b(3),.05)
for k in range(12): bass(b(k/2),(33 if k<6 else 29)+(12 if k%2 else 0),b(.42),.28); ching(b(k/2),.06,k%2==0)
mel(0,STEP,lambda t,m,d,**k: ranat(t,m,.27)); mel(0,STEP,lambda t,m,d,**k: ranat(t+b(.125),m+12,.1,.3)); mel(0,STEP,lead,g=.10)
# 6-12 Grandpa talks: only wood, a bell and the broom
pad(b(6),DM,b(3),.04); pad(b(9),G_,b(3),.04)
for q,m in((6,62),(6.75,65),(7.5,69),(8.25,67),(9,62),(9.75,67),(10.5,71)): bell(b(q),m,.9,.17,-.1); ranat(b(q+.25),m+12,.13,.25)
for q in(6,8,10): klong(b(q),0,.3,-.2); klong(b(q+.75),1,.22,.2)
for q in(6.5,8.5,10.5): n=int(.34*SR); put(b(q),noise(.34,1800,9000)*np.sin(np.linspace(0,np.pi,n))**1.5,.16,(-.4 if q!=8.5 else .4),.2)
for i in range(4): snare(b(11+i/4),.07+.03*i)
# 12-18 the whole camp runs
crash(b(12),.24); drums4(12,18,g=1.05); pad(b(12),AM,b(2),.05); pad(b(14),F_,b(2),.05); pad(b(16),G_,b(2),.05)
for k in range(12): bass(b(12+k/2),(33,29,31)[k//4]+(12 if k%2 else 0),b(.42),.32); ching(b(12+k/2),.08,k%2==0)
UP=tuple((q,m+(5 if q>=3 else 3),d) for q,m,d in STEP); mel(12,STEP[:6]+((3,81,.5),(3.5,84,.5),(4,86,.5),(4.5,88,.5),(5,91,1)),lead,g=.17); mel(12,STEP[:6]+((3,81,.5),(3.5,84,.5),(4,86,.5),(4.5,88,.5),(5,91,1)),lambda t,m,d,**k: ranat(t,m,.2))
# 18-22 who boxes: it winds up
for i in range(18,22): kick(b(i),.7); bass(b(i),33,b(.4),.3); bass(b(i+.5),45,b(.4),.3); klong(b(i+.5),1,.3)
for i in range(16): snare(b(18+i/4),.05+.02*i); lead(b(18+i/4),57+i,b(.2),.05+.006*i,.25,0,.3)
riser(b(22),b(4),.26)
# 22-46 four masters, four moods
crash(b(22),.36); fight(22,28,33,AM,((0,81,1),(1,84,.5),(1.5,88,1),(2.5,86,.5),(3,84,.5),(3.5,81,.5),(4,88,1.5),(5.5,84,.5)))
crash(b(28),.3); fight(28,34,29,F_,((0,84,.75),(.75,81,.25),(1,84,.5),(1.5,89,1),(2.5,88,.5),(3,86,.5),(3.5,84,.5),(4,81,1),(5,84,1)))
crash(b(34),.3); fight(34,40,38,DM,((0,86,1),(1,89,.5),(1.5,93,1),(2.5,91,.5),(3,89,.5),(3.5,86,.5),(4,89,1),(5,86,1)))
crash(b(40),.3); fight(40,46,28,E_,((0,88,1.5),(1.5,86,.5),(2,83,1),(3,88,.5),(3.5,92,1.5),(5,88,1)))
# 46-55 his stories: a slow turn of three, bells and a ranat far away
for j,(ch,r,tn) in enumerate(((F_,41,((0,81,1),(1,84,1),(2,88,1))),(C_,36,((0,86,1),(1,84,1),(2,79,1))),(G_,43,((0,83,1),(1,79,1),(2,86,1.4))))):
    a=46+j*3; pad(b(a),[m+12 for m in ch],b(3),.05); mel(a,tn,lambda t,m,d,**k: bell(t,m,1.7,.25),0); bass(b(a),r-12+12,b(1.2),.24); kick(b(a),.42)
    for k in(1,2): ching(b(a+k),.05,0); ranat(b(a+k),ch[k]+24,.09,.3)
    for k in range(6): bell(b(a+k/2),ch[(k*2)%3]+24,.7,.05,.5*(-1)**k,.6)
# 55-64 somebody waits at the top
n=int(b(3.4)*SR); T=np.arange(n)/SR; put(b(55),(np.sin(2*np.pi*55*T)+.6*np.sin(2*np.pi*55.6*T)+.4*np.sin(2*np.pi*82.5*T))*np.minimum(1,T/.5)*np.linspace(1,.7,n),.16,0,.4)
for q in(55,55.4,57,57.4): kick(b(q),.62 if q%1<.1 else .4,0)
reed(b(56),69,b(1.6),.06,0,.7)
# 64-72 the door opens
crash(b(64),.4); drums4(64,71,g=1.05)
EN=((0,72,.5),(.5,76,.5),(1,79,.5),(1.5,81,.5),(2,84,1),(3,81,.5),(3.5,84,.5),(4,86,.5),(4.5,88,.5),(5,91,.75),(5.75,88,.25),(6,96,2))
mel(64,EN,lead,g=.17); mel(64,EN,lambda t,m,d,**k: ranat(t,m,.24)); mel(64,EN,lambda t,m,d,**k: bell(t,m+12,1.1,.1),0)
for j,(ch,r) in enumerate(((C_,36),(F_,29),(G_,31))): pad(b(64+j*2),ch,b(2),.05)
for k in range(12): bass(b(64+k/2),(36,29,31)[k//4]+(12 if k%2 else 0),b(.42),.32); ching(b(64+k/2),.08,k%2==0)
kick(b(70),.9); crash(b(70),.34); pad(b(70),(55,60,64,67),b(2.2),.07); bass(b(70),36,b(2),.34); klong(b(70),0,.5)
# reverb and glue
def verb(x):
    n=int(1.5*SR); ir=np.stack([rng.standard_normal(n),rng.standard_normal(n)],1)*np.exp(-np.arange(n)/SR*4.6)[:,None]; ir[:int(.012*SR)]=0; L=len(x)+n; k=1<<(L-1).bit_length()
    y=np.fft.irfft(np.fft.rfft(x,k,axis=0)*np.fft.rfft(ir,k,axis=0),k,axis=0)[:len(x)]; return y/np.abs(y).max()*np.abs(x).max()*.8
y=(dry+verb(wet))*(.45+.55*duck[:,None]); y=np.tanh(y*1.05)
# ---------------- the noises of the picture ----------------
fx=np.zeros_like(y)
def add(t,x,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,len(fx)-i)]; l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414; fx[i:i+len(x)]+=np.stack([x*l,x*r],1)*g
def tone(fs,d,dk,sq=0): n=int(d*SR); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*t) for f in fs)/len(fs); x=np.sign(x)*.35+x*.4 if sq else x; return x*np.exp(-t*dk)*np.minimum(1,t/.002)
def boom(d=1.1): n=int(d*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*(34*t+7.5*(1-np.exp(-t*20))*.5))*np.exp(-t*4.2); c=noise(.4,200,3500)*np.exp(-np.arange(int(.4*SR))/SR*12); m=min(n,len(c)); x[:m]+=c[:m]*.8; return np.tanh(x*1.9)*np.minimum(1,(n-np.arange(n))/(.04*SR))
def wh(d,lo=600,hi=6500): n=int(d*SR); return noise(d,lo,hi)*np.sin(np.linspace(0,np.pi,n))**2
def claw(): n=int(.13*SR); return noise(.13,3500,15000)*np.exp(-np.arange(n)/SR*30)
def roar(d=.95):
    n=int(d*SR); t=np.arange(n)/SR; f=100-42*(t/d); ph=np.cumsum(f)/SR*2*np.pi; x=np.sign(np.sin(ph))*.5+np.sin(ph*1.5)*.4; x*=1+.6*np.sin(2*np.pi*31*t); return np.tanh((x*.7+noise(d,250,2400)*.7)*1.3)*np.minimum(1,t/.05)*np.exp(-t*2.2)
def glass(): 
    n=int(1.1*SR); x=noise(1.1,5000,16000)*np.exp(-np.arange(n)/SR*7)*.7
    for i in range(26):
        s=int(rng.random()**1.5*.8*SR); f=1900+rng.random()*4200; k=int(.18*SR); t=np.arange(k)/SR; q=np.sin(2*np.pi*f*t)*np.exp(-t*26)*.4; m=min(k,n-s); x[s:s+m]+=q[:m]
    return x
coin=np.concatenate([tone([1318],.06,18,1),tone([1976],.35,11,1)]); tick=np.concatenate([tone([1500],.03,60,1),tone([2100],.09,45,1)]); pick=np.concatenate([tone([660],.05,14),tone([990],.05,14),tone([1320],.12,14)])
S=lambda k:b(k)
for k in(6,12,18,22,28,34,40,46,49,52,55,64): add(S(k)-.19,wh(.4),.2)                       # the page turns
for s0 in(0,12):                                                                                # stars picked up while running
    for i in range(6): add(S(s0)+.42+i*.31,coin[:int(.2*SR)],.085,.3*(-1)**i)
add(S(18)+.42,pick,.3); add(S(18)+1.25,tick,.32)
for k in(22,28,34,40): add(S(k)+.02,boom(.7),.42)                                               # he walks in
t=S(22)+.78; add(t+.05,roar(.8),.32); [add(t+1.0+i*.052,claw(),.42,(i-2)*.3) for i in range(5)]; add(t+1.23,boom(),.95)
t=S(28)+.75; [add(t+(.26+i*.3)/1.2,boom(.35),.42,(-.4,.4,.4,-.4)[i]) for i in range(4)]; add(t+1.2/1.2,wh(.5,900,9000),.3); add(t+1.74/1.2,boom(),1.)
t=S(34)+.78; add(t+.15,wh(1.15,300,4200),.62); add(t+.8,wh(.5,1500,9000),.32); add(t+1.24,boom(),.85)
t=S(40)+.72; [add(t+(.24+i*.135)/1.25,np.concatenate([claw()[:int(.03*SR)],tone([190-i*18],.07,30,1)]),.6,(i-2)*.35) for i in range(5)]; add(t+1.08/1.25,roar(1.1),.85); add(t+1.09/1.25,boom(),.8)
t=S(55)+1.25; [add(t+(.42+1.14*(i/16)**(1/3))/1.25,tone([520+i*46],.035,30,1),.16) for i in range(17)]; [add(t+m/1.25,claw()*1.2,.3,(-1)**i*.5) for i,m in enumerate((.9,1.25,1.98,2.26))]
add(t+1.64/1.25-.5,wh(.9,400,8000),.35); add(t+1.64/1.25,boom(),.7); add(t+2.52/1.25,boom(1.5),1.15); add(t+2.52/1.25,glass(),.55)
for i in range(4): add(S(64)+.12+i*.19,tick,.13)
add(S(64)+.7,coin,.2)
out=np.tanh(y*.82+fx*.78); N0=int(30*SR); out=out[:N0]; k=int(.35*SR); out[-k:]*=np.linspace(1,0,k)[:,None]; out*=.94/np.abs(out).max()
w=wave.open('sound.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('ok',len(out)/SR)
