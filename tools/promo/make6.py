import sys; ARG=sys.argv[:]; sys.argv=['x','none']
import make5 as M
from make5 import *
I=int(ARG[1]); g=G[I]; CH=['baibua','tabtim','alicia','chaba'][I]
Z0=dict(baibua=1.0,tabtim=1.0,alicia=1.0,chaba=1.0)[CH]
DEST=[(99.76,19.82),(103.0,17.2),(100.12,14.47),(100.59,7.21)][I]
PATH=[[(100.5,13.75),(100.1,15.7),(99.6,17.6),DEST],[(100.5,13.75),(101.6,14.9),(102.6,16.2),DEST],[(98.98,18.79),(99.8,17.2),(100.2,15.7),DEST],[(100.5,13.75),(99.8,12.2),(99.1,10.0),(99.6,8.6),DEST]][I]
RT=np.array([proj(*p) for p in PATH],np.float32); DP=np.array(proj(*DEST),np.float32)
sg=np.hypot(*np.diff(RT,axis=0).T); CU=np.concatenate([[0],np.cumsum(sg)])
def rp(d):
    i=int(min(len(sg)-1,max(0,np.searchsorted(CU,d)-1))); u=(d-CU[i])/sg[i]; return RT[i]+(RT[i+1]-RT[i])*u,i
GRID=np.empty((H,W,3),np.float32); GRID[:]=DARK
for x in range(0,W,120): cv2.line(GRID,(x,0),(x,H),(34,28,38),1)
for y in range(0,H,120): cv2.line(GRID,(0,y),(W,y),(34,28,38),1)
SPOT=np.array([1660 if I==1 else 1500,560],np.float32); C0=np.array([1360,540],np.float32)
def s_map(t,d):
    u=eio((t-.25)/1.5); z=1+1.25*u; foc=C0+(DP-C0)*u; pos=C0+(SPOT-C0)*u
    X=lambda p:(np.asarray(p,np.float32)-foc)*z+pos
    f=GRID.copy(); gl=np.zeros_like(f); ap=eo(t/.5); col=g['c1']
    m=np.zeros((H,W),np.uint8)
    for p in POLYS: cv2.fillPoly(m,[X(p).astype(np.int32)],1)
    m=m.astype(bool); dp=X(DP); r=np.hypot(XX-dp[0],YY-dp[1])/(z*230); heat=np.clip(1.05-r,0,1)*eo((t-.3)/.8)
    f[m]=(64,50,74); f[m&halftone(np.clip(heat,0,.95),SCR_S)]=col*.85
    for p in POLYS: cv2.polylines(gl,[X(p)[:max(2,int(len(p)*ap))].astype(np.int32)],False,(190,220,255),3,cv2.LINE_AA)
    dist=CU[-1]*eio((t-.45)/1.25); pt,i=rp(dist)
    cv2.polylines(gl,[X(np.vstack([RT[:i+1],pt[None]])).astype(np.int32)],False,ORANGE.tolist(),8,cv2.LINE_AA)
    q=X(pt); cv2.circle(gl,(int(q[0]),int(q[1])),int(10+26*((t*2.4)%1)),WHITE.tolist(),3,cv2.LINE_AA); bracket(gl,q[0]-40,q[1]-40,80,80,18,GOLD.tolist(),4)
    if t>1.6:
        k=eo((t-1.6)/.4); cv2.circle(gl,(int(q[0]),int(q[1])),15,WHITE.tolist(),-1,cv2.LINE_AA); tick_ring(gl,q[0],q[1],60+90*k,0,360,t*60,GOLD.tolist(),4)
    glow_add(f,gl,.9)
    im=png(f'r{I}'); p=eexp((t-.05)/.35); put(f,im,90-(1-p)*1000,H/2-im.shape[0]/2-10)
    kranok_band(f,H-34,t,GOLD.tolist(),44,60); return f
def s_end(t,d):
    f=np.empty((H,W,3),np.float32); f[:]=g['c1']
    sunburst(f,np.clip(g['c1']*.6+g['c2']*.4,0,255),1535,H*.42,30,t*.35,.85)
    p=eexp(t/.35); L=BB[CH]; w=L[1]-L[0]; z=min(1.3,765/w)
    q=np.array([[0,0],[1190,0],[1050,H],[0,H]],np.int32)
    m=(XX>1190-YY*140/H+6).astype(np.float32)
    glimpse(f,g,g['face'],z,0,(1512+(g['face'][0]-(L[0]+L[1])/2)*z+(1-p)*700,dict(baibua=330,tabtim=350,alicia=445,chaba=405)[CH]),t,3.5,drift=(0,-14),mask=m)
    cv2.fillPoly(f,[q],DARK.tolist(),cv2.LINE_AA); cv2.line(f,(1190,0),(1050,H),WHITE.tolist(),10,cv2.LINE_AA)
    kranok_band(f,H-14,t*.4,GOLD.tolist(),30,40) if False else None
    q=eexp((t-.05)/.35); put(f,LOGO,70-(1-q)*700,20)
    im=png(f'e{I}'); q=eexp((t-.15)/.35); k=min(1,1060/im.shape[1]); im=scaled(f'e{I}',k); put(f,im,75-(1-q)*1300,310); y=310+im.shape[0]+16
    u=scaled('url',.75); q=eexp((t-.35)/.35); n=230; x=75
    if q>0:
        yy=int(min(y+8,H-n-34)+(1-q)*400); h=max(0,min(n,H-yy))
        if h: f[yy:yy+h,x+14:x+14+n]=cv2.resize(QR,(n,n),interpolation=cv2.INTER_NEAREST)[:h]
        put(f,u,x+n+34-(1-q)*1300,yy+(n-u.shape[0])/2) if False else put(f,u,x+n+34,yy+(n-u.shape[0])/2,q)
    return f
RD=['road_n','road_i','road_c','road_s'][I]; FK=['folk_north','folk_isan','folk_central','folk_south'][I]; MG=['g_mas','g_rkt','g_sing','g_sail'][I]; MO=[.75,.35,.2,.9][I]
M.CROP['g_mas']=(150,12,1770,1068)
BT=[('map',6,s_map),('road',4,lambda t,d:show(RD,f'v{I}',I,t)),('meet',9,lambda t,d:show('m_'+CH,f'm{I}',I,t,.1,-1)),
 ('card',4,lambda t,d:sc_card(I,t,d)),('fight',8,lambda t,d:show('fight_'+CH,f'c_f{I}',I,t,0,1)),('mini',6,lambda t,d:show(MG,f'k{I}',I,t,MO,-1)),('folk',4,lambda t,d:show(FK,f'c_k{I}',5,t,.6 if I==2 else .35)),
 ('date',9,lambda t,d:show('d_'+CH,f'd{I}',4,t,.1,-1)),('end',10,s_end)]
SH=[];a=0
for n,k,fn in BT: SH.append((n,a*P,(a+k)*P,fn)); a+=k
END=a*P; AT={s[0]:s[1] for s in SH}
M.CUTS=[AT[k] for k in ('road','mini','date','end')]
def frame(fi):
    tg=fi/FPS; k=max(i for i,s in enumerate(SH) if s[1]<=tg+1e-6); n,a,z,fn=SH[k]; lt=tg-a
    img=fn(lt,z-a); art=n in('map','card','end')
    if n in('card','fight') and lt<.13: img=slices(img,fi*13,8,90); img=rgb_split(img,14*(1-lt/.13))
    if n=='card':
        bt=abs(tg/P-round(tg/P))*P
        if bt<.1: img=cv2.warpAffine(img,cv2.getRotationMatrix2D((W/2,H/2),0,1+.02*(1-bt/.1)),(W,H),borderMode=cv2.BORDER_REFLECT)
    if n in('map','card'): img=rgb_split(img,2)*(VIG*.5+.5)*(SCAN*.5+.5)
    wipe(img,tg)
    if tg>END-.35: img=img*clamp((END-tg)/.35)
    return img.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    if ARG[2]=='still':
        os.makedirs('st6',exist_ok=True)
        L=[AT['map']+.6,AT['map']+2.2,AT['road']+1,AT['meet']+1.6,AT['card']+1,AT['fight']+1,AT['mini']+1.2,AT['folk']+1,AT['date']+3.2,AT['end']+.3,AT['end']+2]
        R=[frame(int(t*FPS)) for t in L]
        for k,r in enumerate(R): cv2.imwrite(f'st6/{CH}_{k:02d}.jpg',r,[1,90])
        R=[cv2.resize(r,(640,360),interpolation=cv2.INTER_AREA) for r in R]+[np.zeros((360,640,3),np.uint8)]
        cv2.imwrite(f'st6/{CH}.jpg',np.vstack([np.hstack(R[j:j+3]) for j in range(0,12,3)]))
    elif ARG[2]=='info': import json; print(json.dumps(dict(END=END,**AT)))
    else:
        cv2.setNumThreads(1); out=ARG[2]
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for fi in range(int(END*FPS)): p.stdin.write(frame(fi).tobytes())
        p.stdin.close(); p.wait(); print(out,int(END*FPS),p.returncode)
