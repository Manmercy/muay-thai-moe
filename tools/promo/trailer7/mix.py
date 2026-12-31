import numpy as np, json, subprocess
exec(open('music.py').read().split('# ---- 0-8 hook')[0].replace("NB=144","NB=144"))
y=np.load('music.npy'); D=json.load(open('shots.json')); S={s['id']:s for s in D['shots']}; T=lambda i:S[i]['b']*P
raw=subprocess.run(['ffmpeg','-v','error','-i','/home/claude/gt/a/kati_meet_d.mp4','-t','3.6','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
an=np.frombuffer(raw,np.float32).reshape(-1,2).copy(); k=int(.12*SR); n=int(8*P*SR); an=an[:n]; an[-k:]*=np.linspace(1,0,k)[:,None]
y[:len(y)]*=.62; y[:n]*=.72; y[:len(an)]+=an*.95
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
for b0 in (8,16,52,88,128): add(b0*P-.24,wh(.5),.34)
for s in D['shots']:
    if s['b'] not in(0,8,16,52,88,128): add(s['b']*P-.1,wh(.2),.12)
for i in range(3): add((8+2*i)*P,hit(1),.42)
A=lambda i,rec:T(i)+rec-S[i]['off']
add(A('build',.45),tick,.3); add(A('build',.62)+.1,coin,.22); add(A('build',1.1),hit(),.3); add(A('build',1.35),hit(),.3)
add(T('camp5')+.05,skl,.2)
for r in(1.63,2.56): add(A('drill',r),tick,.18); add(A('drill',r)+.14,hit(1),.62)
add(A('skill',.5),tick,.28); add(A('skill',1.35),tick,.28); add(A('skill',1.5),skl,.24)
for r,bg in((.95,0),(1.6,1),(3.1,0),(3.75,1)): add(A('fight',r)+.17,hit(bg),.7 if bg else .5)
add(T('chat')+.1,msg,.2); add(A('chat',1.37),tick,.28); add(A('chat',2.32),msg,.2); add(A('chat',2.36),heart,.15)
add(A('date',2.7),tick,.28); add(A('date',2.95),heart,.2); add(T('love')+.15,heart,.2)
for r in(3.22,3.65,4.08): add(A('wai',r),tick,.18)
add(T('loy5')+1.45,heart,.16)
for r,bg in((.3,0),(1.0,0),(1.7,1)): add(A('krasue',r)+.17,hit(bg),.68 if bg else .48)
for r in(1.17,2.71): add(A('sea',r)+.05,hit(1),.6)
add(A('sea',2.9),splash,.1)
add(T('end')+.2,skl,.14)
y=y+fx; e=int(D['beats']*P*SR); z=int((D['beats']*P+.95)*SR); y=y[:z]
q=int(.9*SR); y[-q:]*=np.linspace(1,0,q)[:,None]**1.2
y=np.tanh(y*1.25); y*=.93/np.abs(y).max()
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print(len(y)/SR)
