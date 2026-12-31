import numpy as np, json, subprocess
exec(open('music.py').read().split('# ---- 0-6 the ring')[0].replace("NB=68","NB=68"))
y=np.load('music.npy'); D=json.load(open('shots.json')); S={s['id']:s for s in D['shots']}; T=lambda i:S[i]['b']*P
fx=np.zeros_like(y)
def add(t,x,g=1.,pan=0.):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:len(fx)-i]; l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414; fx[i:i+len(x)]+=np.stack([x*l,x*r],1)*g
def tone(fs,d,dk,sq=0): n=int(d*SR); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*t) for f in fs)/len(fs); x=np.sign(x)*.35+x*.4 if sq else x; return x*np.exp(-t*dk)*np.minimum(1,t/.002)
tick=np.concatenate([tone([1500],.03,60,1),tone([2100],.09,45,1)])
coin=np.concatenate([tone([1318],.06,18,1),tone([1976],.35,11,1)])
heart=np.concatenate([tone([1046],.07,14),tone([1318],.07,14),tone([1568],.07,14),tone([2093],.5,8)])
msg=np.concatenate([tone([880],.06,20),tone([1174],.16,16)])
skl=np.concatenate([tone([m],.055,16,1) for m in(784,988,1174,1568)]+[tone([2093],.4,9,1)])
def hit(big=0):
    n=int(.34*SR); t=np.arange(n)/SR; b_=np.sin(2*np.pi*(60*t+7*(1-np.exp(-t*38))*.4))*np.exp(-t*(9 if big else 15)); c_=noise(.12,500,5000)*np.exp(-np.arange(int(.12*SR))/SR*(28 if big else 45)); b_[:len(c_)]+=c_*(.9 if big else .6); return np.tanh(b_*1.7)
def wh(d=.42): n=int(d*SR); return noise(d,600,6500)*np.sin(np.linspace(0,np.pi,n))**2
splash=noise(.6,300,4000)*np.exp(-np.arange(int(.6*SR))/SR*7)

y[:len(y)]*=.64
A=lambda i,rec:T(i)+(rec-S[i]['off'])/S[i].get('sp',1)
for s in D['shots']:
    if s['b'] and s['id']!='end': add(s['b']*P-.1,wh(.2),.13)
for b0 in(14,27,36): add(b0*P-.24,wh(.5),.3)
for r,bg in((1.6,1),(3.1,0),(3.75,1)): add(A('fight',r)+.15,hit(bg),.72 if bg else .55)
for r in(1.63,2.56): add(A('drill',r),tick,.16); add(A('drill',r)+.13,hit(1),.62)
add(A('lvup',1.17),wh(1.0),.3); add(A('lvup',2.45),skl,.3)
pick=np.concatenate([tone([660],.05,14),tone([990],.05,14),tone([1320],.12,14)])
add(T('grab')+.03,pick,.26); add(A('grab',2.0),pick,.2); add(A('grab',3.98),hit(),.45); add(A('grab',4.05),coin,.16)
add(A('date',2.7),tick,.28); add(A('date',2.95),heart,.24)
def sp(d): n=int(d*SR); return noise(d,2500,14000)*np.exp(-np.arange(n)/SR*5)
add(A('gacha',3.75),hit(1),.4); add(A('gacha',3.78),sp(.7),.12); add(A('gacha',3.95),skl,.3); add(A('gacha',4.1),coin,.2)
for k in range(5): add(T('dodge')+.15+k*.33,coin[:int(.16*SR)],.13)
add(A('sea',2.71)+.05,hit(1),.62); add(A('sea',2.9),splash,.1)
shut=np.concatenate([noise(.03,1500,9000),np.zeros(int(.05*SR)),noise(.05,900,7000)*np.linspace(1,0,int(.05*SR))]); add(A('photo',1.62),shut,.34); add(A('photo',2.2),heart,.16)
for r in(3.22,3.65,4.08): add(A('wai',r),tick,.2)
add(A('krasue',1.7)+.15,hit(1),.68); add(A('rooster',.25)+.1,hit(1),.66); add(A('rooster',1.15)+.12,hit(1),.66)
n=int(1.75*SR); q=np.arange(n)/SR; rk=noise(1.75,500,5000)*(q/1.75)**1.3*.8+np.sin(2*np.pi*(500*q+420*q*q))*.12*(q/1.75); add(T('rkt')+.05,rk,.3)
def boom(r):
    d=1.5; n=int(d*SR); t=np.arange(n)/SR; g=r/25
    x=np.sin(2*np.pi*(44*t+5*(1-np.exp(-t*30))*.4))*np.exp(-t*6.5)*1.1+noise(d,60,900)*np.exp(-t*5.5)*.8
    c=np.zeros(n)
    for _ in range(int(26*g)):
        i=int((.12+.8*rng.random())*SR); L=int(.012*SR); c[i:i+L]+=rng.standard_normal(L)*np.linspace(1,0,L)*rng.random()
    return np.tanh((x+c*.22*np.exp(-t*1.2))*1.2)*min(1.1,g)
off=S['end']['off']; last=-1
for t,k,w,r in json.load(open('booms.json')):
    u=T('end')+t-off
    if u<T('end')-.05 or u>29.6 or (not w and u-last<.16): continue
    last=u; add(u,boom(24 if w else r),.42 if w else .34,pan=rng.uniform(-.5,.5) if not w else {'MUAY':-.35,'THAI':.35,'MOE':0}[w])
    add(u-.62,wh(.6),.035)
add(T('end'),boom(30),.55)
add(T('end')+10*P+.3,skl,.2); add(T('end')+10*P+.55,coin,.12)
y=y+fx; z=int(D['beats']*P*SR); y=y[:z]
q=int(.4*SR); y[-q:]*=np.linspace(1,0,q)[:,None]**1.1
y=np.tanh(y*1.2); y*=.93/np.abs(y).max()
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print(len(y)/SR)
for i in range(0,30,3): print(i,round(float(np.sqrt((y[i*SR:(i+3)*SR]**2).mean())),3),end=' ')
