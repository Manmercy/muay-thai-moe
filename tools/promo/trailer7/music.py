import numpy as np, wave, subprocess, json
SR=44100; P=60/136; NB=144; N=int((NB*P+1.6)*SR); rng=np.random.default_rng(7)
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
# ---- 0-8 hook: hits carry it, drums build ----
for i,g in ((0,.8),(2,.8),(3.5,.7),(4,.8)): kick(b(i),g)
for i in range(8): hat(b(i+.5),.12,1)
for i in range(16): bass(b(i/2),33 if i%4<3 else 36,b(.42),.26)
for i in range(16): lead(b(i/2),[69,72,76,79][i%4],b(.4),.05+i*.003,.125,(-1)**i*.4)
for i in range(8): snare(b(6+i/4),.12+.025*i)
riser(b(8),b(3.5))
# ---- 8-16 the three promises: one stab each ----
crash(b(8)); drums4(8,16)
for a,ch,r in ((8,AM,33),(10,F_,29),(12,G_,31),(14,E_,28)):
    pad(b(a),ch,b(2),.05)
    for k in range(4): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42))
mel(8,((0,76,.5),(.5,81,.5),(1,84,1),(2,77,.5),(2.5,81,.5),(3,84,1),(4,74,.5),(4.5,79,.5),(5,83,.75),(5.75,81,.25),(6,80,.5),(6.5,83,.5),(7,88,1)),lead,g=.17)
# ---- act 1 16-52 camp ----
crash(b(16)); prog=((AM,33),(F_,29),(C_,36),(G_,31))
m1=((0,76,.5),(.5,76,.25),(.75,79,.25),(1,81,.75),(2,79,.5),(2.5,76,.5),(3,74,.5),(3.5,72,.5)); m2=((0,72,.5),(.5,74,.25),(.75,76,.25),(1,77,.75),(2,76,.5),(2.5,72,.5),(3,69,1)); m3=((0,72,.5),(.5,76,.5),(1,79,.75),(2,84,.5),(2.5,83,.5),(3,79,1)); m4=((0,74,.5),(.5,79,.5),(1,83,.75),(2,81,.5),(2.5,79,.5),(3,78,.5),(3.5,79,.5))
for bar in range(4,13):
    a=bar*4; ch,r=prog[(bar-4)%4]; z=min(a+4,52)
    drums4(a,z,g=1.0)
    pad(b(a),ch,b(4),.035)
    for k in range(8): bass(b(a+k/2),r+(12 if k%2 else 0)+(7 if k==7 else 0),b(.42),.3)
    if a<42: mel(a,(m1,m2,m3,m4)[(bar-4)%4],lead,g=.15)
    for k in range(16):
        if a+k/4<42: lead(b(a+k/4),ch[k%3]+12+(12 if k%4==3 else 0),b(.2),.035,.125,.5*(-1)**k,.3)
# fight 42-52: sarama flavour — reed over chip drums
crash(b(42)); 
for q,m,d in ((0,76,1),(1,79,.5),(1.5,81,1),(2.5,79,.25),(2.75,81,.25),(3,84,1.4),(4.5,81,.5),(5,79,.5),(5.5,76,.5),(6,79,1),(7,81,.5),(7.5,84,.5),(8,88,1.8)): reed(b(42+q),m,b(d)*1.02,.17)
for i in range(40):
    if i%8 in(0,3,6): klong(b(42+i/4),0,.36,-.2)
    elif i%8 in(2,5,7): klong(b(42+i/4),1,.3,.25)
for i in range(20): ching(b(42+i/2),.07,i%2)
for i in range(8): snare(b(50+i/4),.1+.02*i)
# ---- act 2 52-88 dating: warm keys, soft beat ----
L=(((53,57,60,64),41),((55,59,62,64),43),((52,55,59,62),40),((57,60,64,67),45))
crash(b(52),.12)
tune=(((0,72,1),(1,76,.5),(1.5,77,.5),(2,79,1.5),(3.5,76,.5)),((0,74,1),(1,79,.5),(1.5,77,.5),(2,76,1),(3,74,1)),((0,71,.75),(.75,74,.75),(1.5,76,.5),(2,79,1.5),(3.5,83,.5)),((0,84,1),(1,81,.5),(1.5,79,.5),(2,76,2)))
for j,a in enumerate(range(52,88,4)):
    ch,r=L[j%4]; love=a>=80
    pad(b(a),[m+12 for m in ch[1:]],b(4),.026 if not love else .032)
    if not love:
        for k in(0,2.5): kick(b(a+k),.5)
        for k in(1,3): snare(b(a+k),.17)
        for k in range(8): hat(b(a+k/2+(.08 if k%2 else 0)),.05)
        for q,d in((0,1.4),(1.5,.9),(2.5,1.3)): x=tri(r,b(d)); put(b(a+q),x*env(len(x),.006,.7,.4),.36)
        mel(a,tune[j%4],lambda t,m,d,**k: bell(t,m,1.1,.2),0)
    for k in range(8 if not love else 8): bell(b(a+k/2),ch[(k*3)%4]+12+(12 if k%4==2 else 0),.8,.055 if not love else .06,.45*(-1)**k,.6)
for i in range(80,88,2): kick(b(i),.42,0); kick(b(i)+.17,.3,0)      # heartbeat
for q,m,d in((0,76,1.5),(1.5,79,.5),(2,84,2),(4,83,1),(5,79,1),(6,81,2)): bell(b(80+q),m,1.8,.22)
riser(b(88),b(2),.13)
# ---- act 3 88-128 Thai: ranat, ching, klong on a four-floor ----
crash(b(88)); PEN=(((62,65,69),38),((60,64,67),36),((57,60,64),33),((55,59,62),31))
R=("d.dfgfda","cdfgagfd","acdfd.ca","gacdfgac"); note=dict(d=74,f=77,g=79,a=81,c=72)
R2=("fgagfdfg","agfdcdfd","dfgacagf","gfdcacdd")
for j,a in enumerate(range(88,128,4)):
    ch,r=PEN[j%4]; drums4(a,a+4,h=0,g=.95); pad(b(a),ch,b(4),.03)
    for k in range(8): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42),.3)
    s=(R if j%4<2 or j<4 else R2)[j%4]
    for k in range(8):
        m=note.get(s[k]); 
        if m is None: continue
        m=m-12 if s[k]=='c' and k>5 else m
        for h in(0,.25): ranat(b(a+k/2+h),m+(0 if h==0 else 12),.24 if h==0 else .12,-.15 if h==0 else .3)
    for k in range(8): ching(b(a+k/2),.085,k%2==0); hat(b(a+k/2+.25),.05)
    for k in(0,1.5,2,3.5): klong(b(a+k),0,.32,-.25)
    for k in(.75,1.25,2.75,3.25,3.75): klong(b(a+k),1,.24,.3)
    if j in(4,5,6,7): mel(a,(((0,81,1.5),(1.5,79,.5),(2,77,1),(3,74,1)),((0,72,1),(1,74,1),(2,79,2)),((0,81,1),(1,84,1),(2,86,1.5),(3.5,84,.5)),((0,83,1),(1,79,1),(2,86,2)))[j-4],lambda t,m,d,**k: reed(t,m,d,.12))
for i in range(12): snare(b(125+i/4),.08+.02*i)
riser(b(128),b(4))
# ---- end 128-144 ----
crash(b(128),.3)
for j,(ch,r) in enumerate(((C_,36),(F_,29),(G_,31))):
    a=128+j*4; drums4(a,a+4,g=1); pad(b(a),ch,b(4),.04)
    for k in range(8): bass(b(a+k/2),r+(12 if k%2 else 0),b(.42),.3); ching(b(a+k/2),.06,k%2==0)
    mel(a,(((0,79,.5),(.5,84,.5),(1,88,1),(2,86,.5),(2.5,84,.5),(3,88,1)),((0,89,.75),(.75,88,.25),(1,84,1),(2,81,1),(3,84,1)),((0,86,.5),(.5,83,.5),(1,79,.5),(1.5,83,.5),(2,86,1),(3,91,1)))[j],lead,g=.17)
    for k in range(8): ranat(b(a+k/2),(ch[k%3]+24),.13,.3*(-1)**k)
crash(b(140),.3); kick(b(140)); klong(b(140),0,.5); ching(b(140),.14)
pad(b(140),(60,64,67,72),b(4)+.9,.05); bass(b(140),36,b(3.5),.34)
for k,m in enumerate((72,76,79,84,88)): bell(b(140+k/8),m,2.2,.17)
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
