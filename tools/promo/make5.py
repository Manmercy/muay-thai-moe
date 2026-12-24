from kit import *
import glob, functools, os
P=.4226
b=lambda k:10.15+P*k            # beat k of the song (negative = intro)
JUMP=18.58                      # second pass of the song starts here (29.17 -> 10.59)
D1=17.22; D1b=D1+JUMP; D2b=24.03+JUMP; END=51.0
C=[g['c1'] for g in G]; PINK,RED,BLUE,GREEN=C; PUR=bgr((120,60,200)); YEL=bgr((255,196,80))

# ---------- small helpers ----------
@functools.lru_cache(None)
def png(k):
    a=np.array(Image.open(f'txt/{k}.png').convert('RGBA')).astype(np.float32)[...,[2,1,0,3]]; a[...,:3]*=a[...,3:4]/255; return a
def put(f,im,x,y,al=1.):
    x,y=int(round(x)),int(round(y)); h,w=im.shape[:2]; x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if x0>=x1 or y0>=y1 or al<=0: return
    s=im[y0-y:y1-y,x0-x:x1-x]; r=f[y0:y1,x0:x1]; r*=1-s[...,3:4]/255*al; r+=s[...,:3]*al
def scaled(k,z): 
    a=png(k); return a if abs(z-1)<1e-3 else cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC).clip(0,255)
@functools.lru_cache(48)
def clip(n,i):
    fs=NFR[n]; return cv2.imread(f'cap/{n}/{max(0,min(fs-1,i)):04d}.jpg')
NFR={os.path.basename(d):len(glob.glob(d+'/*.jpg')) for d in glob.glob('cap/*')}
CROP=dict(folk=(455,105,1465,872),road=(253,106,1666,1046),fight=(243,0,1674,930),g_rkt=(150,12,1770,1068),g_sail=(150,12,1770,1068),g_sing=(150,12,1770,1068))
def crop(n):
    for k,v in CROP.items():
        if n.startswith(k): return v
    return (0,0,1920,1080)
def game(n,t,h):
    x0,y0,x1,y1=crop(n); im=clip(n,int(t*FPS+.5))[y0:y1,x0:x1]; z=h/(y1-y0)
    return cv2.resize(im,(int((x1-x0)*z),int(h)),interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC).astype(np.float32)
@functools.lru_cache(8)
def backing(ci):   # still part of the coloured ground behind the game screen
    f=np.empty((H,W,3),np.float32); f[:]=ci_col(ci); return f
def ci_col(ci): return [PINK,RED,BLUE,GREEN,PUR*.8,bgr((196,120,20))][ci]
ANG=np.arctan2(YY-H*.45,XX-W/2); RAD=np.clip(np.hypot(XX-W/2,YY-H*.45)/1200,0,1)
HT_SIDE=halftone(RAD*.75)
def ground(ci,t):
    c=ci_col(ci); f=np.empty((H,W,3),np.float32); f[:]=c*.62
    ray=(((ANG+t*.25)%(2*np.pi))/(2*np.pi)*26)%1<.5
    f[ray&HT_SIDE]=c*.98; return f
def screen_shot(f,im,cx,cy,t,col,side=1,bd=6):
    """a game screen lands on the page: slides in, white frame, gold offset shadow"""
    h,w=im.shape[:2]; p=eexp(t/.28); x=int(cx-w/2+(1-p)*900*side); y=int(cy-h/2)
    x0,x1=max(0,x),min(W,x+w)
    if x1<=x0: return
    for dx,dy,c in ((12,12,DARK),(0,0,WHITE)):
        cv2.rectangle(f,(x-bd+dx,y-bd+dy),(x+w+bd-1+dx,y+h+bd-1+dy),c.tolist(),-1)
    f[y:y+h,x0:x1]=im[:,x0-x:x1-x]
def caption(f,k,t,side=1):
    im=png(k); p=eexp((t-.08)/.3); put(f,im,W/2-im.shape[1]/2-(1-p)*1200*side,H-93)
def show(n,k,ci,t,off=0.,side=1,h=968,capt=None):
    f=ground(ci,t); im=game(n,off+t,h); screen_shot(f,im,W/2,h/2+10,t,ci_col(ci),side); caption(f,k,capt if capt is not None else t,side); return f

# ---------- scenes ----------
STOP=[1.27,1.90,2.54,3.17]
def lens(f,g,cx,cy,t,R,out):
    if t<0: return
    pop=eback(t/.2); 
    if out>0: pop*=1-eo(out/.18)
    r=int(R*pop)
    if r<6: return
    m=((XX-cx)**2+(YY-cy)**2<r*r); sub=np.empty_like(f); sub[:]=g['c1']; sunburst(sub,g['c2'],cx,cy,18,t,.7)
    glimpse(sub,g,g['face'],1.0*R/250,0,(cx,cy+18),t,.8,drift=(0,-24)); f[m]=sub[m]
    cv2.circle(f,(int(cx),int(cy)),r,WHITE.tolist(),6,cv2.LINE_AA); tick_ring(f,cx,cy,r+20,0,360,t*90,g['c1'].tolist(),3)
def sc_map(t,d):
    f=np.empty((H,W,3),np.float32); f[:]=DARK; gl=np.zeros_like(f); ap=eo(t/.9)
    for x in range(0,W,120): cv2.line(f,(x,0),(x,H),(34,28,38),1)
    for y in range(0,H,120): cv2.line(f,(0,y),(W,y),(34,28,38),1)
    f[MAPMASK&halftone(np.full((H,W),.2*ap,np.float32),SCR_S)]=(80,64,92)
    for poly in POLYS: cv2.polylines(gl,[poly[:max(2,int(len(poly)*ap))].astype(np.int32)],False,(190,220,255),3,cv2.LINE_AA)
    dist=0.
    for i in range(4):
        if t>=STOP[i]: dist=CUM[STOPS[i]]
        if i<3 and STOP[i]<=t<STOP[i+1]: dist=CUM[STOPS[i]]+(CUM[STOPS[i+1]]-CUM[STOPS[i]])*eio((t-STOP[i]-.08)/(STOP[i+1]-STOP[i]-.16))
    if t>STOP[0]-.3:
        pt,si=route_point(dist); cv2.polylines(gl,[np.vstack([ROUTE[:si+1],pt[None]]).astype(np.int32)],False,ORANGE.tolist(),7,cv2.LINE_AA)
        for k in range(4):
            if t>=STOP[k]: q=ROUTE[STOPS[k]]; cv2.circle(gl,(int(q[0]),int(q[1])),12,C[k].tolist(),-1,cv2.LINE_AA)
        cv2.circle(gl,(int(pt[0]),int(pt[1])),int(8+22*((t*2.4)%1)),WHITE.tolist(),2,cv2.LINE_AA); bracket(gl,pt[0]-36,pt[1]-36,72,72,16,GOLD.tolist(),3)
    glow_add(f,gl,.9)
    LP=[(1045,185),(1740,330),(1045,560),(1700,820)]
    for k in range(4): 
        if t>=STOP[k]:
            q=ROUTE[STOPS[k]]; cv2.line(f,(int(q[0]),int(q[1])),LP[k],C[k].tolist(),4,cv2.LINE_AA)
            lens(f,G[k],*LP[k],t-STOP[k],150,0)
    im=png('title'); p=eexp((t-.25)/.45)
    if t>.25: put(f,im,90-(1-p)*900,H/2-im.shape[0]/2-10)
    kranok_band(f,H-34,t,GOLD.tolist(),44,60)
    return f
PV=['chiangrai','nan','uttaradit','lampang','udon','khonkaen','buriram','ubon','lopburi','suphan','phetchaburi','chanthaburi','chumphon','surat','nakhonsi','songkhla']
SPR={k:np.array(Image.open(A+f'rgp_{k}_sheet.webp').convert('RGBA'))[...,[2,1,0,3]] for k in PV}
def spr(k,row,col,z):
    a=SPR[k][row*128:row*128+128,col*128:col*128+128].astype(np.float32); a[...,:3]*=a[...,3:4]/255; return cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_NEAREST)
def sc_line(t,d):
    f=np.empty((H,W,3),np.float32); bw=W/4
    f[:]=DARK
    for r in range(4):
        y0=150+0; x0=int(r*bw); c=C[r]; f[190:,x0:int(x0+bw)]=c*.72
        m=halftone(np.clip((YY[190:,x0:int(x0+bw)]-300)/1100,0,1)*.8,SCR[190:,x0:int(x0+bw)]); f[190:,x0:int(x0+bw)][m]=c
    for r in range(1,4): cv2.line(f,(int(r*bw),190),(int(r*bw),H),WHITE.tolist(),6)
    cv2.line(f,(0,190),(W,190),WHITE.tolist(),6)
    im=png('l16'); put(f,im,W/2-im.shape[1]/2,10,eo(t/.2))
    for i,k in enumerate(PV):
        r,j=i//4,i%4; st=.05+(j*4+r)*.055
        if t<st: continue
        p=eback((t-st)/.18); cx=r*bw+bw*(.27+.46*(j%2)); cy=400+410*(j//2)
        row=5 if t>st+.55 else 1; s=spr(k,row,int(t*7+i)%4,2); h=int(256*min(1.0,p)); 
        put(f,s,cx-128,cy-128-14*max(0,1-abs((t-st)/.18-1))*(p>1))
        n=png('p_'+k); put(f,n,cx-n.shape[1]/2,cy+122,clamp((t-st)/.12))
    return f
BB=dict(baibua=(219,707),tabtim=(197,797),alicia=(180,981),chaba=(146,853))
def sc_card(i,t,d):
    g=G[i]; f=np.empty((H,W,3),np.float32); f[:]=g['c1']
    sunburst(f,np.clip(g['c1']*.6+g['c2']*.4,0,255),560,H*.45,30,t*.5,.85)
    pin=eexp(t/.25); ec=[np.clip(g['c1']*.86,0,255),np.clip(g['c1']*.72,0,255)]
    draw_pose(f,g['pose'],1420+(1-pin)*600+40,H*.46,4.3,ec[0].tolist(),-1); draw_pose(f,g['pose'],1420+(1-pin)*600,H*.46,4.3,ec[1].tolist(),-1)
    kranok_band(f,H-40,t,GOLD.tolist(),70,170)
    q=np.array([[0,0],[800,0],[1060,H],[0,H]],np.int32); cv2.fillPoly(f,[q],DARK.tolist(),cv2.LINE_AA)
    mask=(XX<800+YY*260/H-6).astype(np.float32)
    L=BB[g['img'].split('_')[0]]; z=dict(baibua=1.5,tabtim=1.28,alicia=1.2,chaba=1.24)[g['img'].split('_')[0]]; cx=30+(g['face'][0]-L[0])*z*1.06+max(0,(800-(L[1]-L[0])*z*1.06-60)/2)
    glimpse(f,g,g['face'],z,0,(cx+40,300 if z>1.4 else 285),t,d,drift=(-40,0),mask=mask)
    cv2.line(f,(800,0),(1060,H),WHITE.tolist(),10,cv2.LINE_AA)
    n=png('n%d'%i); p=eexp((t-.06)/.28); z=min(.98,(W-1090)/n.shape[1]); n=scaled('n%d'%i,z); put(f,n,1060+(1-p)*900,H/2-n.shape[0]/2-60)
    return f
def sc_mini(t,d):
    f=ground(4,t); x=40
    for k,(n,off,st) in enumerate((('g_rkt',.35,0),('g_sing',0,P),('g_sail',0,2*P))):
        im=game(n,off+t,720); w=im.shape[1]
        if t>=st: 
            p=eexp((t-st)/.28); y=int(160+(1-p)*1000*(1 if k%2 else -1)); bd=6
            for dx,c in ((12,DARK),(0,WHITE)): cv2.rectangle(f,(x-bd+dx,y-bd+dx),(x+w+bd+dx,y+720+bd+dx),c.tolist(),-1)
            a,b_=max(0,y),min(H,y+720)
            if b_>a: f[a:b_,x:x+w]=im[a-y:b_-y]
        x+=w+26
    caption(f,'c_m',t); return f
def sc_split(t,d):
    f=np.empty((H,W,3),np.float32); f[:]=DARK
    for k,g in enumerate(G):
        st=k*P*.5
        if t<st: continue
        p=eexp((t-st)/.22); sub=np.empty_like(f); sub[:]=g['c1']; cx=(k+.5)*W/4
        sunburst(sub,np.clip(g['c1']*.6+g['c2']*.4,0,255),cx,H*.4,22,t,.85)
        sk=120; m=(XX>=k*W/4+(H/2-YY)*sk/H)&(XX<(k+1)*W/4+(H/2-YY)*sk/H)
        L=BB[g['img'].split('_')[0]]; glimpse(sub,g,g['face'],1.0,0,(cx+g['face'][0]-(L[0]+L[1])/2,330+(1-p)*900*(1 if k%2 else -1)),t-st,1.5,drift=(0,-20),mask=m.astype(np.float32)); f[m]=sub[m]
    for k in range(1,4): x=int(k*W/4); cv2.line(f,(x+60,0),(x-60,H),WHITE.tolist(),8,cv2.LINE_AA)
    return f
LOGO=np.array(Image.open(A+'logo.webp').convert('RGBA').resize((620,286),Image.LANCZOS)).astype(np.float32)[...,[2,1,0,3]]; LOGO[...,:3]*=LOGO[...,3:4]/255
QR=cv2.resize(cv2.imread('txt/qr.png'),(300,300),interpolation=cv2.INTER_NEAREST).astype(np.float32)
def sc_end(t,d):
    f=np.empty((H,W,3),np.float32); f[:]=DARK; gl=np.zeros_like(f); p=eexp(t/.6); cx,cy=1575,400
    sunburst(f,(40,30,48),cx,cy,40,t*.2,.7); s=.56*(.85+.15*p)
    for poly in POLYS: cv2.polylines(gl,[((poly-np.array([1360,540]))*s+np.array([cx,cy])).astype(np.int32)],True,(200,220,255),2,cv2.LINE_AA)
    for k in range(4):
        q=(ROUTE[STOPS[k]]-np.array([1360,540]))*s+np.array([cx,cy])
        if t>.2+k*.1: cv2.circle(gl,(int(q[0]),int(q[1])),12,C[k].tolist(),-1,cv2.LINE_AA)
        cv2.ellipse(gl,(cx,cy),(int(290*p),)*2,0,-90+k*90+4,-90+k*90+86*p,C[k].tolist(),13,cv2.LINE_AA)
    tick_ring(gl,cx,cy,322*p+1,0,360,t*30,GOLD.tolist(),3); glow_add(f,gl)
    kranok_band(f,H-26,t*.4,GOLD.tolist(),30,40)
    q=eexp((t-.1)/.4); put(f,LOGO,70-(1-q)*700,30)
    im=png('end'); q=eexp((t-.25)/.4); put(f,im,75-(1-q)*1200,318)
    q=eexp((t-.55)/.4); u=png('url'); y=318+im.shape[0]+20; put(f,u,75-(1-q)*1200,y)
    if q>0:
        x=1450; yy=int(752+(1-q)*400); n=250; a=cv2.resize(QR,(n,n),interpolation=cv2.INTER_NEAREST); h=max(0,min(n,H-yy))
        if h: f[yy:yy+h,x:x+n]=a[:h]
    return f

CARD=1.28
gs=[17.22,20.29,23.26,26.22,29.17]
SH=[('map',0,b(-14),lambda t,d:sc_map(t,d)),
 ('tab',b(-14),b(-9),lambda t,d:show('tab','c_tab',5,t,.55)),
 ('ro1',b(-9),b(-7),lambda t,d:show('road_n','c_road',0,t)),
 ('ro2',b(-7),b(-5),lambda t,d:show('road_i','c_road',1,t,0,-1,capt=9)),
 ('ro3',b(-5),b(-3),lambda t,d:show('road_s','c_road',3,t,capt=9)),
 ('vn1',b(-3),b(0),lambda t,d:show('vn_lampang','c_vn',0,t,.66,-1)),
 ('vn2',b(0),b(3),lambda t,d:show('vn_khonkaen','c_vn',1,t,.66,capt=9)),
 ('en1',b(3),b(6),lambda t,d:show('ent_songkhla','c_e1',3,t,.45)),
 ('en2',b(6),b(9),lambda t,d:show('ent_phetchaburi','c_e2',2,t,.45,-1)),
 ('en3',b(9),b(12),lambda t,d:show('ent_buriram','c_e3',1,t,.45)),
 ('line',b(12),D1,lambda t,d:sc_line(t,d))]
for i,c in enumerate(('baibua','tabtim','alicia','chaba')):
    SH.append((f'card{i}',gs[i],gs[i]+CARD,lambda t,d,i=i:sc_card(i,t,d)))
    SH.append((f'fight{i}',gs[i]+CARD,gs[i+1],lambda t,d,i=i,c=c:show('fight_'+c,f'c_f{i}',i,t,.0 if i%2==0 else 2.3 if False else .0,1 if i%2 else -1)))
s0=gs[4]; st=(D1b-s0)/3
SH+=[('st1',s0,s0+st,lambda t,d:show('st_rope','c_s1',4,t,.62)),('st2',s0+st,s0+2*st,lambda t,d:show('st_fah','c_s2',5,t,.75,-1)),('st3',s0+2*st,D1b,lambda t,d:show('st_gala','c_s3',3,t,.78))]
fk=(D2b-D1b)/4
for i,r in enumerate(('north','isan','central','south')): SH.append((f'fk{i}',D1b+i*fk,D1b+(i+1)*fk,lambda t,d,i=i,r=r:show('folk_'+r,f'c_k{i}',i,t,FO[r],1 if i%2 else -1)))
FO=dict(north=.35,isan=.35,central=.35,south=.35)
e0=D2b+9*P
SH+=[('mini',D2b,D2b+3*P,lambda t,d:show('g_rkt','c_m',4,t,.55)),('mi2',D2b+3*P,D2b+6*P,lambda t,d:show('g_sing','c_m',4,t,.2,-1,capt=9)),('mi3',D2b+6*P,e0,lambda t,d:show('g_sail','c_m',4,t,.9,1,capt=9)),('split',e0,e0+3.3*P,lambda t,d:sc_split(t,d)),('end',e0+3.3*P,END,lambda t,d:sc_end(t,d))]
WIPE={'tab','vn1','en1','st1','fk0','mini','end'}           # section changes: colour bands sweep left over the cut
CUTS=[s[1] for s in SH if s[0] in WIPE]
BEATS=[b(k) for k in range(0,46) if b(k)<29.17]+[b(k)+JUMP for k in range(1,47)]
def loud(t): return D1<=t<22.9 or 24.0<=t<29.17 or D1b<=t<22.9+JUMP or D2b<=t<e0+3.3*P
def wipe(img,tg):
    for c in CUTS:
        u=(tg-(c-.2))/.42
        if 0<=u<=1:
            for j,(col,w_) in enumerate(((PUR,520),(YEL,420),(PINK,560),(DARK,520))):
                x=W+300-(W+2700)*u+j*430+0
                q=np.array([[x+160,0],[x+160+w_,0],[x-160+w_,H],[x-160,H]],np.int32); cv2.fillPoly(img,[q],col.tolist(),cv2.LINE_AA)
def frame(fi):
    tg=fi/FPS; k=max(i for i,s in enumerate(SH) if s[1]<=tg+1e-6); n,a,z,fn=SH[k]; lt=tg-a
    img=fn(lt,z-a); art=n.startswith(('card','split','map','end','line'))
    if n not in WIPE and k and lt<.13 and (loud(tg) or art):      # glitch on hard cuts, no white flash
        img=slices(img,fi*13,8,90); img=rgb_split(img,14*(1-lt/.13))
    if loud(tg) and art:
        bt=min(abs(tg-x) for x in BEATS)
        if bt<.1:
            M=cv2.getRotationMatrix2D((W/2,H/2),0,1+.02*(1-bt/.1)); img=cv2.warpAffine(img,M,(W,H),borderMode=cv2.BORDER_REFLECT)
    if art: img=rgb_split(img,2)*(VIG*.5+.5)*(SCAN*.5+.5)
    wipe(img,tg)
    if tg>END-.4: img=img*clamp((END-tg)/.4)
    return img.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='still':
        for ts in sys.argv[2].split(','): cv2.imwrite(f'st_{float(ts):05.2f}.jpg',frame(int(float(ts)*FPS)),[1,90])
    else:
        a,z,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; cv2.setNumThreads(1)
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for fi in range(a,z): p.stdin.write(frame(fi).tobytes())
        p.stdin.close(); p.wait(); print(out,z-a)
