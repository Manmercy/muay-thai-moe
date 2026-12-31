import numpy as np, wave, subprocess, json
SR=44100; P=60/136; NB=68; N=int((NB*P+1.2)*SR); rng=np.random.default_rng(7)
dry=np.zeros((N,2),np.float32); wet=np.zeros((N,2),np.float32); duck=np.ones(N,np.float32)
f0=lambda m:440*2**((m-69)/12)
def put(t,x,g=1.,pan=0.,w=0.):
    i=int(round(t*SR)); 
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; 
    if not len(x): return
    l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
    s=np.stack([x*l,x*r],1)*g; dry[i:i+len(x)]+=s*(1-w*.5); 
    if w: wet[i:i+len(x)]+=s*w
def env(n,a,d,s=0.,r=.02):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*(s+(1-s)*np.exp(-t/d)); k=int(r*SR); 
    if k and n>k: e[-k:]*=np.linspace(1,0,k)
    return e
def pulse(m,d,duty=.25,vib=0,cut=9):
    n=int(d*SR); t=np.arange(n)/SR; f=f0(m); ph=f*t+(vib*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.18)/5.6 if vib else 0); x=np.zeros(n)
    for k in range(1,int(min(cut*2.2,16000/f))+1): x+=np.sin(np.pi*k*duty)*np.cos(2*np.pi*k*ph)*2/(np.pi*k)*(1/(1+(k/cut)**4))
    return x
def tri(m,d):
    n=int(d*SR); t=np.arange(n)/SR; return 2*np.abs(2*((f0(m)*t)%1)-1)-1
def saw(m,d,cut=7,det=0):
    n=int(d*SR); t=np.arange(n)/SR; f=f0(m+det); x=np.zeros(n)
    for k in range(1,int(min(cut*3,15000/f))+1): x+=np.sin(2*np.pi*k*f*t)/k/(1+(k/cut)**4)
    return x*.6
def lead(t,m,d,g=.16,duty=.25,pan=0,w=.25): x=pulse(m,d,duty,vib=5 if d>.3 else 0); put(t,x*env(len(x),.004,.5,.45),g,pan,w)
def bell(t,m,d=.9,g=.14,pan=0,w=.5):
    n=int(d*SR); T=np.arange(n)/SR; f=f0(m); x=np.sin(2*np.pi*f*T+1.6*np.exp(-T*9)*np.sin(2*np.pi*f*3.01*T))*np.exp(-T*4.2); put(t,x*env(n,.002,9,1),g,pan,w)
def ranat(t,m,g=.2,pan=0,w=.22):   # wooden xylophone
    n=int(.42*SR); T=np.arange(n)/SR; f=f0(m); x=np.sin(2*np.pi*f*T)*np.exp(-T*11)+.5*np.sin(2*np.pi*f*3.93*T)*np.exp(-T*30)+.25*np.sin(2*np.pi*f*9.2*T)*np.exp(-T*70); put(t,x*env(n,.001,9,1),g,pan,w)
def reed(t,m,d,g=.1,pan=0,w=.35):  # pi chawa
    n=int(d*SR); T=np.arange(n)/SR; f=f0(m)*(1-.03*np.exp(-T*22)); ph=2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*6.3*T)*np.minimum(1,T/.12)))/SR; x=sum(np.sin(k*ph)*a for k,a in enumerate((.55,.8,1,.7,.55,.3,.2,.1),1)); put(t,x*env(n,.018,9,1,.05)*.4,g,pan,w)
def noise(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(rng.standard_normal(n)); fr=np.fft.rfftfreq(n,1/SR); F*=1/(1+(lo/np.maximum(fr,1))**6)/(1+(fr/hi)**6); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def kick(t,g=.75,dk=1):
    n=int(.3*SR); T=np.arange(n)/SR; x=np.sin(2*np.pi*(46*T+9.5*(1-np.exp(-T*32))/1.0*.42))*np.exp(-T*11); x[:120]+=np.linspace(.6,0,120); put(t,np.tanh(x*1.6),g)
    if dk:
        i=int(t*SR); k=int(.26*SR); q=1-.55*(1-np.linspace(0,1,k))**1.4; duck[i:i+k]=np.minimum(duck[i:i+k],q[:max(0,min(k,N-i))])
_sn=noise(.2,900,9000)*np.exp(-np.arange(int(.2*SR))/SR*19)
def snare(t,g=.34): T=np.arange(int(.2*SR))/SR; put(t,_sn+.6*np.sin(2*np.pi*188*T)*np.exp(-T*26),g,0,.12)
_h=noise(.05,7000,16000)*np.exp(-np.arange(int(.05*SR))/SR*80); _ho=noise(.2,6500,15000)*np.exp(-np.arange(int(.2*SR))/SR*17)
def hat(t,g=.1,o=0,pan=.2): put(t,_ho if o else _h,g,pan)
def ching(t,g=.09,o=1):
    n=int((.8 if o else .1)*SR); T=np.arange(n)/SR; x=(np.sin(2*np.pi*2890*T)+.7*np.sin(2*np.pi*4417*T)+.4*np.sin(2*np.pi*6603*T))*np.exp(-T*(5 if o else 42)); put(t,x*env(n,.001,9,1),g,-.35,.3)
def klong(t,hi=0,g=.4,pan=0): n=int(.28*SR); T=np.arange(n)/SR; f=172 if hi else 98; x=np.sin(2*np.pi*(f*T+3.2*(1-np.exp(-T*40))*.5))*np.exp(-T*(17 if hi else 11)); x[:260]+=rng.standard_normal(260)*np.linspace(.4,0,260); put(t,x,g,pan,.15)
def bass(t,m,d,g=.3): x=saw(m,d,4.5)+.6*tri(m-12 if m>40 else m,d); put(t,x*env(len(x),.003,.35,.5),g)
def pad(t,ms,d,g=.05):
    for j,m in enumerate(ms):
        for s in (-.07,.07): x=saw(m,d,3.2,s); put(t,x*env(len(x),.12,9,1,.18),g,(j-1)*.4+s*3,.45)
def whoosh(t,g=.22,d=.42):
    n=int(d*SR); x=noise(d,700,7000)*np.sin(np.linspace(0,np.pi,n))**2; put(t-d*.55,x,g,0,.2)
def riser(t,d,g=.16): n=int(d*SR); T=np.arange(n)/SR; x=noise(d,1500,12000)*(T/d)**2+.35*np.sin(2*np.pi*(180*T+420*T*T/d/2))*(T/d)**2; put(t-d,x,g,0,.3)
def crash(t,g=.24): n=int(1.5*SR); put(t,noise(1.5,3500,15000)*np.exp(-np.arange(n)/SR*3.2),g,.1,.3)
b=lambda x:x*P
def drums4(a,z,sn=1,h=1,g=1.):
    for i in range(a,z):
        kick(b(i),.74*g)
        if sn and i%2: snare(b(i),.32*g)
        if h: hat(b(i+.5),.13*g,1); hat(b(i+.25),.06*g); hat(b(i+.75),.07*g)
AM,F_,C_,G_=(57,60,64),(53,57,60),(55,60,64),(55,59,62); DM=(57,62,65); E_=(56,59,64)
def mel(a,notes,f,oct=0,**k):     # notes: (beat,midi,len)
    for q,m,d in notes: f(b(a+q),m+oct,b(d)*.94,**k)

AM,F_,C_,G_=(57,60,64),(53,57,60),(55,60,64),(55,59,62); DM=(57,62,65); E_=(56,59,64)
# ---- 0-6 the ring: pi chawa over chip drums, straight in ----
crash(b(0),.3); drums4(0,6,g=1.05)
for i in range(12): bass(b(i/2),33+(12 if i%2 else 0),b(.42),.3); ching(b(i/2),.07,i%2)
for i in range(24):
    if i%8 in(0,3,6): klong(b(i/4),0,.38,-.2)
    elif i%8 in(2,5,7): klong(b(i/4),1,.3,.25)
for q,m,d in((0,81,1),(1,84,.5),(1.5,88,1),(2.5,84,.25),(2.75,86,.25),(3,88,1.2),(4.25,86,.25),(4.5,84,.5),(5,83,.5),(5.5,84,.5)): reed(b(q),m,b(d)*1.02,.17)
for i in range(4): snare(b(5+i/4),.12+.03*i)
# ---- 6-19 camp: the tune ----
crash(b(6),.2); prog=((F_,29),(G_,31),(E_,28),(AM,33),(F_,29),(G_,31),(C_,36))
t1=((0,77,.5),(.5,81,.25),(.75,84,.25),(1,86,.5),(1.5,84,.5)); t2=((0,79,.5),(.5,83,.25),(.75,86,.25),(1,88,.5),(1.5,86,.5)); t3=((0,83,.5),(.5,80,.25),(.75,83,.25),(1,88,.75),(1.75,86,.25)); t4=((0,84,.5),(.5,81,.5),(1,76,.5),(1.5,81,.5))
t5=((0,77,.25),(.25,81,.25),(.5,84,.5),(1,89,.5),(1.5,86,.5)); t6=((0,83,.25),(.25,86,.25),(.5,91,.5),(1,88,.5),(1.5,86,.5)); t7=((0,88,.5),(.5,84,.5),(1,79,.5),(1.5,84,.5))
for j,a in enumerate(range(6,20,2)):
    ch,r=prog[j]; drums4(a,a+2); pad(b(a),ch,b(2),.04); mel(a,(t1,t2,t3,t4,t5,t6,t7)[j],lead,g=.17)
    for k in range(4): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42),.31)
    for k in range(8): lead(b(a+k/4),ch[k%3]+12+(12 if k%4==3 else 0),b(.2),.034,.125,.5*(-1)**k,.3)
# ---- 20-28 hearts and stars: bells, softer drums ----
crash(b(20),.14)
for j,(ch,r,tn) in enumerate((((53,57,60,64),41,((0,81,.75),(.75,84,.25),(1,88,1))),((55,59,62,64),43,((0,86,.5),(.5,83,.5),(1,79,1))),((52,55,59,62),40,((0,83,.5),(.5,86,.5),(1,91,.5),(1.5,88,.5))),((57,60,64,67),45,((0,84,.5),(.5,88,.5),(1,93,1))))):
    a=20+j*2; pad(b(a),[m+12 for m in ch[1:]],b(2),.032); mel(a,tn,lambda t,m,d,**k: bell(t,m,1.1,.21),0)
    kick(b(a),.6); kick(b(a+1.5),.45); snare(b(a+1),.2+.02*j)
    for k in range(4): hat(b(a+k/2+(.06 if k%2 else 0)),.07); bass(b(a+k/2),r-12+(12 if k%2 else 0),b(.4),.27)
    for k in range(8): bell(b(a+k/4),ch[(k*3)%4]+12+(12 if k%4==2 else 0),.6,.05,.45*(-1)**k,.6)
for i in range(4): snare(b(27+i/4),.1+.03*i)
# ---- 28-45 on the road: ranat, ching, klong on a four-floor ----
crash(b(28),.22); PEN=(((62,65,69),38),((60,64,67),36),((57,60,64),33),((55,59,62),31))
R=("d.dfgfda","cdfgagfd","acdfd.ca","gacdfgac"); note=dict(d=74,f=77,g=79,a=81,c=72)
for j in range(9):
    a=28+j*2; ch,r=PEN[(j//2)%4]; e=min(a+2,45)
    drums4(a,e,h=0,g=1); pad(b(a),ch,b(e-a),.03)
    for k in range((e-a)*2): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42),.31); ching(b(a+k/2),.085,k%2==0); hat(b(a+k/2+.25),.06)
    s=R[(j//2)%4][(j%2)*4:(j%2)*4+4]
    for k in range((e-a)*2):
        m=note.get(s[k])
        if m is None: continue
        for h in(0,.25): ranat(b(a+k/2+h),m+(0 if h==0 else 12),.27 if h==0 else .13,-.15 if h==0 else .3)
    for k in(0,1.5): klong(b(a+k),0,.32,-.25)
    for k in(.75,1.25): klong(b(a+k),1,.25,.3)
    if j>=4: mel(a,(((0,81,1),(1,79,.5),(1.5,77,.5)),((0,79,1),(1,81,1)),((0,84,.5),(.5,81,.5),(1,79,1)),((0,81,.5),(.5,84,.5),(1,86,1)),((0,88,1),))[j-4],lambda t,m,d,**k: reed(t,m,d,.12))
# ---- 45-50 the rocket goes up ----
riser(b(49.4),b(4.4),.3)
for i in range(18): snare(b(45+i/4),.06+.018*i)
for i in range(4): kick(b(45+i),.7)
for i in range(9): lead(b(45+i/2),55+i*2,b(.4),.07+.01*i,.25,0,.3); bass(b(45+i/2),31,b(.42),.28)
# ---- 50-68 New Year's Eve: the old tune everybody knows (Auld Lang Syne, traditional) ----
bell(b(49.5),67,.8,.2); ranat(b(49.5),79,.2)
crash(b(50),.38); klong(b(50),0,.5)
ALS=((0,72,1.5),(1.5,72,.5),(2,72,1),(3,76,1),(4,74,1.5),(5.5,72,.5),(6,74,1),(7,76,1),(8,72,1.5),(9.5,72,.5),(10,76,1),(11,79,1),(12,81,1.5),(13.5,79,.5),(14,76,1),(15,74,1),(16,72,2))
mel(50,ALS,lead,12,g=.15); mel(50,ALS,lambda t,m,d,**k: bell(t,m+12,1.3,.17),0); mel(50,ALS,lambda t,m,d,**k: reed(t,m,d,.10))
mel(50,tuple((q,m-(4 if m in(76,79,81) else 5),d) for q,m,d in ALS),lead,g=.07,duty=.5,pan=-.3)
CH=((C_,36),(C_,36),(G_,31),(G_,31),(C_,36),((58,60,64),34),(F_,29),(G_,31))
for j,(ch,r) in enumerate(CH):
    a=50+j*2; drums4(a,a+2,g=1.02); pad(b(a),ch,b(2),.045)
    for k in range(4): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42),.31); ching(b(a+k/2),.075,k%2==0)
    for k in range(8): ranat(b(a+k/4),ch[(k*2)%3]+24+(12 if k%4==3 else 0),.1,.35*(-1)**k)
crash(b(58),.26)
for i in range(6): snare(b(64.5+i/4),.1+.03*i)
crash(b(66),.32); kick(b(66),.9); klong(b(66),0,.5); ching(b(66),.14); pad(b(66),(60,64,67,72),b(2)+.6,.055); bass(b(66),36,b(1.8),.34)
for k,m in enumerate((72,76,79,84,88,91)): bell(b(66+k/8),m,2,.16)
# ---- reverb + duck ----
def rev(x):
    out=np.zeros_like(x); 
    for ch in(0,1):
        n=int(1.5*SR); T=np.arange(n)/SR; ir=np.random.default_rng(ch+3).standard_normal(n)*np.exp(-T*4.6); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum()); L_=1<<int(np.ceil(np.log2(len(x)+n)))
        out[:,ch]=np.fft.irfft(np.fft.rfft(x[:,ch],L_)*np.fft.rfft(ir,L_),L_)[:len(x)]
    return out
y=dry+rev(wet)*.55
np.save('music.npy',y.astype(np.float32)); 
def save(fn,y):
    y=np.tanh(y*1.15/np.percentile(np.abs(y),99.9)*.95); y*=.9/np.abs(y).max(); w=wave.open(fn,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
save('music.wav',y)
