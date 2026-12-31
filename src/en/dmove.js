/* ================= v1.91.627 (Man, 31 Dec 2026, 17:30): "beautiful effects for the bosses, many styles, grand moves worthy of Grandpa Chai's rivals — and Grandpa himself brutal" =================
   The great moves of the dream stairs. Every boss has a scene of his own that fills the whole screen for two seconds and ends in a blow that really lands in the ring:
   the bout engine decides the blow, the scene only announces it (at most once a round), so no number changes because of it.
   tiger: claws of fire · four lines: four regions, one word each, one fist · every style: a dragon of wind · king: he puts the lights of the stadium out ·
   young Daeng: a meteor · Young Chai: three moves, the last one breaks the dream like glass.
   Pictures: a/dream_fx_*.webp, light on black, laid over the ring as light. Without them the scenes still work with what is drawn here. */
const DMV={
 dr_tiger:{m:[{n:"Tail-Dragging Tiger Pounce",s:"tiger",T:2100}],c:"#ff8a2a",d:"#2a0c04",max:3},
 dr_fourlines:{m:[{n:"Four Lines, One Fist",s:"four",T:2500}],c:"#ffd65a",d:"#120c2c",max:3},
 dr_allstyle:{m:[{n:"Wind Dragon Leaps the Stream",s:"wind",T:2200}],c:"#6ff0ea",d:"#03202a",max:3},
 dr_king:{m:[{n:"Lion Snuffs the Lamp",s:"king",T:2700}],c:"#ffd65a",d:"#050208",max:3},
 dr_daeng:{m:[{n:"Red Meteor Fist",s:"meteor",T:2000}],c:"#ff5a3c",d:"#260406",max:3},
 dr_chai:{m:[{n:"Kick Without a Bolt",s:"gate",T:1900},{n:"Yard-Sweeping Elbow",s:"sweep",T:1900},{n:"Sirichai Shakes Fifty Floors",s:"chai",T:3700}],c:"#c79bff",d:"#0a0418",max:5}};
const DM_PIC={tiger:"tiger",four:"fourlines",wind:"allstyle",king:"king",meteor:"daeng",chai:"chai"},DM_FOUR=[["Korat power","#ff6a4d"],["Clever Lopburi","#ffd65a"],["Fine form of Chaiya","#6fe3a0"],["Tha Sao speed","#7fb8ff"]];
const DMX={el:null,run:0};/* a film turns the flashes off (DMX.film) or swaps a portrait (DMX.por): tools/promo/dream50 */
const dmC=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),dmOut=u=>1-Math.pow(1-u,3),dmIn=u=>u*u*u,dmIO=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,dmR=(i,k)=>{const q=Math.sin(i*127.1+(k||0)*311.7+1.3)*43758.5453;return q-Math.floor(q);};
const dmCalm=()=>{try{return HIT_CALM()||typeof pfxCalm==="function"&&pfxCalm();}catch(e){return false;}};
const dmOk=im=>!!(im&&(im.naturalWidth||im.width)&&im.complete!==false);
/* the pictures are light on black. The black is taken out here, once (how bright a dot is = how solid it is), so no dark box is laid over the ring; the files stay half as big */
const DM_FXC={};
function dmFx(n){const c=DM_FXC[n];if(c&&c.width)return c;const im=img(`dream_fx_${n}.webp`);if(c!==0&&dmOk(im))try{const q=document.createElement("canvas"),w=q.width=im.naturalWidth,h=q.height=im.naturalHeight,y=q.getContext("2d");y.drawImage(im,0,0);const d=y.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const m=Math.max(a[i],a[i+1],a[i+2]);if(m<7){a[i+3]=0;continue;}const k=255/m;a[i]*=k;a[i+1]*=k;a[i+2]*=k;a[i+3]=m;}y.putImageData(d,0,0);q.naturalWidth=w;q.naturalHeight=h;return DM_FXC[n]=q;}catch(e){DM_FXC[n]=0;}return im;}
/* loaded when the ring of a boss is chosen, not before */
function dmWarm(k){const D=DMV[k];if(!D)return;for(const m of D.m)if(DM_PIC[m.s]){const n=DM_PIC[m.s],im=img(`dream_fx_${n}.webp`);if(dmOk(im))dmFx(n);else im.addEventListener("load",()=>dmFx(n),{once:true});}img(`npc_${k}${k==="dr_chai"?"_fight":""}.webp`);}
const dmPor=k=>DMX.por&&DMX.por[k]||img(`npc_${k}${k==="dr_chai"?"_fight":""}.webp`);

/* ---------- small tools of the scenes ---------- */
function dmLight(x,im,cx,cy,w,rot,al,flip){if(!dmOk(im)||al<=0)return;const h=w*im.naturalHeight/im.naturalWidth;x.save();x.globalCompositeOperation="lighter";x.globalAlpha=Math.min(1,al);x.translate(cx,cy);if(rot)x.rotate(rot);if(flip)x.scale(-1,1);x.drawImage(im,-w/2,-h/2,w,h);x.restore();}
function dmGlow(x,cx,cy,r,col,al){if(al<=0||r<=0)return;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");x.save();x.globalCompositeOperation="lighter";x.globalAlpha=Math.min(1,al);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);x.restore();}
function dmRing(x,cx,cy,r,w,col,al){if(al<=0||r<=0)return;x.save();x.globalCompositeOperation="lighter";x.globalAlpha=Math.min(1,al);x.strokeStyle=col;x.lineWidth=Math.max(1,w);x.beginPath();x.arc(cx,cy,r,0,6.2832);x.stroke();x.restore();}
/* one cut of light: thick in the middle, a point at both ends */
function dmCut(x,cx,cy,len,ang,wid,u,col){if(u<=0)return;const v=dmOut(Math.min(1,u*1.6)),f=1-dmC(u,.55,1);x.save();x.globalCompositeOperation="lighter";x.translate(cx,cy);x.rotate(ang);const L=len*v,a=-len/2,b=a+L;
  for(const [k,c,al] of [[1,col,.75],[.42,"#fff8e0",1]]){const w=wid*k*(.35+.65*f);x.globalAlpha=al*f;x.fillStyle=c;x.beginPath();x.moveTo(a,0);x.quadraticCurveTo((a+b)/2,-w,b,0);x.quadraticCurveTo((a+b)/2,w*.35,a,0);x.fill();}x.restore();}
/* the same picture, held by one point of it (part of its width, already turned to face left): that point stays where it is told to be, whatever the size */
const dmAt=(x,im,sx,cy,fx,w,rot,al)=>dmLight(x,im,sx-(fx-.5)*w,cy,w,rot,al,true);
/* a kick or an elbow drawn as a crescent: the head runs ahead, the tail follows */
function dmCres(x,cx,cy,R,a0,a1,wid,u,cols,sq){if(u<=0||u>=1)return;const hd=a0+(a1-a0)*dmOut(Math.min(1,u*1.7)),tl=a0+(a1-a0)*dmIO(dmC(u,.22,1)),n=30;x.save();x.globalCompositeOperation="lighter";x.translate(cx,cy);x.scale(1,sq||1);
  cols.forEach((c,q)=>{const w=wid*[1,.6,.26][q],al=[.75,.9,1][q]*(1-dmC(u,.58,.86));x.globalAlpha=al;x.fillStyle=c;x.beginPath();for(let k=0;k<=n;k++){const a=tl+(hd-tl)*k/n,r=R+w*.18;k?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r);}for(let k=n;k>=0;k--){const v=k/n,a=tl+(hd-tl)*v,r=R+w*.18-w*Math.pow(v,.75)*(1-Math.pow(v,9));x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();});x.restore();}
/* thunder: the same shape for eighty milliseconds, so it reads as a branch and not as noise */
function dmBolt(x,C,seed,X,Y,dx,dy,wild,thick){const M=Math.max(C.W,C.H),p=C.p*(thick||1),pts=[[X,Y]];for(let s=0;s<9;s++){X+=dx/9+(dmR(seed+s,50)-.5)*M*(wild||.13)*(dy?1:.3);Y+=dy/9+(dmR(seed+s,51)-.5)*M*(wild||.13)*(dx?.6:.15);pts.push([X,Y]);}
  x.save();x.globalCompositeOperation="lighter";x.lineCap=x.lineJoin="round";for(const [w,c,al] of [[p*7,"#8a3cff",.35],[p*2.6,"#d9b8ff",.8],[p,"#fff",1]]){x.globalAlpha=al;x.strokeStyle=c;x.lineWidth=w;x.beginPath();pts.forEach((q,j)=>j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke();}x.restore();}
/* the drawn frame of a blow in a comic: black spikes on white, then the other way round. Once per blow, a tenth of a second */
function dmImpact(x,C,at,cx,cy,col){const u=C.t-at;if(u<0||u>140||DMX.film)return;const M=Math.hypot(C.W,C.H),inv=u>75;x.save();x.globalAlpha=1;x.fillStyle=inv?C.D.d:"#fff";x.fillRect(-C.W*.1,-C.H*.1,C.W*1.2,C.H*1.2);x.translate(cx,cy);x.fillStyle=inv?col:"#07030f";for(let i=0;i<34;i++){const a=i/34*6.2832+(dmR(i,71)-.5)*.16,r=M*(.13+.2*dmR(i,72))*(inv?1.25:1),w=.03+.05*dmR(i,73);x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);x.lineTo(Math.cos(a-w)*M*1.2,Math.sin(a-w)*M*1.2);x.lineTo(Math.cos(a+w)*M*1.2,Math.sin(a+w)*M*1.2);x.fill();}x.restore();}
function dmLines(x,C,col,al,dir,n){const {W,H,t}=C;x.save();x.globalCompositeOperation="lighter";for(let i=0;i<n;i++){const y=H*dmR(i,1),l=W*(.18+.5*dmR(i,2)),v=(1.4+2.2*dmR(i,3))*W/1000,o=((t*v+dmR(i,4)*W*3)%(W+l*2))-l;x.globalAlpha=al*(.25+.75*dmR(i,5));x.fillStyle=i%4?col:"#fff";x.fillRect(dir<0?W-o:o-l,y,l,C.p*(i%5?.5:1));}x.restore();}
/* pixels that drift: vx, vy in screen parts a second */
function dmDust(x,C,n,cols,o){const {W,H,t,p}=C,s=t/1000;x.save();if(!o.solid)x.globalCompositeOperation="lighter";for(let i=0;i<n;i++){const X=((dmR(i,6)+(o.vx||0)*(.5+dmR(i,7))*s)%1+1)%1,Y=((dmR(i,8)+(o.vy||0)*(.5+dmR(i,9))*s)%1+1)%1,z=p*(.6+1.6*dmR(i,10))*(o.z||1),w=Math.sin(s*3+i)*W*.012;
    x.globalAlpha=(o.al==null?1:o.al)*(.4+.6*dmR(i,11));x.fillStyle=cols[i%cols.length];x.fillRect(Math.round(X*W+w),Math.round(Y*H),z,z*(o.tall||1));}x.restore();}
/* the man himself, head to waist, with a rim of his colour; drawn once per size */
const DM_PC={};
function dmMan(x,C,X,top,h,al,o){const im=dmPor(C.k);if(!dmOk(im)||al<=0)return;const H0=Math.round(h),key=C.k+H0+C.D.c;let c=DM_PC[key];
  if(!c){for(const q in DM_PC)delete DM_PC[q];const sc=H0/im.naturalHeight*1.75,w=Math.round(im.naturalWidth*sc),b=Math.round(H0*.03);c=document.createElement("canvas");c.width=w+b*4;c.height=H0;const y=c.getContext("2d");y.imageSmoothingQuality="high";y.shadowColor=C.D.c;y.shadowBlur=b*1.6;y.drawImage(im,b*2,b*2,w,im.naturalHeight*sc);y.shadowBlur=0;y.globalCompositeOperation="destination-out";const g=y.createLinearGradient(0,H0*.72,0,H0);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"#000");y.fillStyle=g;y.fillRect(0,H0*.72,c.width,H0*.28);DM_PC[key]=c;}
  x.save();x.globalAlpha=Math.min(1,al);x.drawImage(c,Math.round(X-c.width/2),Math.round(top));if(o&&o.hot){x.globalCompositeOperation="lighter";x.globalAlpha=Math.min(1,al)*o.hot;x.drawImage(c,Math.round(X-c.width/2),Math.round(top));}x.restore();}
const dmDim=(x,C,a)=>{if(DMX.film)a=Math.max(a,.88);x.globalAlpha=a;x.fillStyle=C.D.d;x.fillRect(0,0,C.W,C.H);x.globalAlpha=1;};
const dmFlash=(x,C,at,col,a,len)=>{if(DMX.film)return;const u=(C.t-at)/(len||190);if(u<0||u>1)return;x.globalAlpha=a*(1-u);x.fillStyle=col;x.fillRect(0,0,C.W,C.H);x.globalAlpha=1;};
const dmHit=C=>[C.W*(C.P?.42:.36),C.H*(C.P?.43:.55)];
/* where he stands in the picture: right side, half length */
function dmStand(x,C,push,al,o){const {W,H,t,P}=C,e=dmOut(dmC(t,0,300)),h=H*(P?.62:.98);dmMan(x,C,W*(P?.7:.79)+(1-e)*W*.4-(push||0)*W*.06,P?H*(DMX.film?.25:.2):H*.06,h,e*(al==null?1:al),o);}

/* ---------- the scenes ---------- */
const DMS={
 tiger(x,C){const {W,H,t,T,P}=C,im=dmFx("tiger"),[hx,hy]=dmHit(C);dmDim(x,C,.86*dmC(t,0,180));dmGlow(x,W*.75,H*1.02,Math.max(W,H)*.75,"rgba(255,96,20,.8)",.75*dmC(t,60,420));dmDust(x,C,70,["#ff8a2a","#ffd65a","#ff4a1a"],{vy:-.55,vx:-.08});
  dmStand(x,C,dmC(t,760,900),1-dmC(t,520,860)*.72);
  const u=dmC(t,380,1050),w=P?W*2:W*1.02;if(u>0)for(let j=3;j>=0;j--){const v=dmC(t-j*55,380,1050),e=dmIO(v);dmAt(x,im,W*(1.35-(P?1.03:1.06)*e),H*(P?.42:.5)-Math.sin(v*3.14)*H*.08,.24,w*(.66+.4*e),-.16+.18*e,(j?.2:1)*(1-dmC(t,1450,1800)));}
  for(let i=0;i<5;i++)dmCut(x,hx+(i-2)*W*(P?.15:.07),hy+(i-2)*H*.012,H*(P?.5:.95),2.05+i*.03,H*.028,dmC(t,1000+i*52,1520+i*52),"#ff7a1a");
  dmFlash(x,C,1230,"#fff1cf",.5);dmDust(x,C,t>1230?40:0,["#fff6d8","#ffb347"],{vy:.9,vx:-.4,z:1.4,al:1-dmC(t,1230,1900)});},
 four(x,C){const {W,H,t,P}=C,im=dmFx("fourlines"),M=Math.max(W,H),cx=W*(P?.5:.46),cy=H*(P?.44:.52);dmDim(x,C,.88*dmC(t,0,180));dmStand(x,C,0,1-dmC(t,240,620)*.8);
  const beat=300;for(let i=0;i<4;i++){const at=260+i*beat,u=dmC(t,at,at+520);if(u<=0)continue;const a=[-2.36,-.78,.78,2.36][i],c=DM_FOUR[i][1],fx=cx+Math.cos(a)*M,fy=cy+Math.sin(a)*M,q=dmOut(u);x.save();x.globalCompositeOperation="lighter";x.translate(fx,fy);x.rotate(a+3.1416);
    for(let j=0;j<7;j++){const y=(j-3)*M*.035,l=M*(.55+.5*dmR(i*9+j,2))*q;x.globalAlpha=(j%2?.35:.75)*(1-dmC(t,1500,1750));x.fillStyle=j===3?"#fff":c;x.fillRect(0,y,l,C.p*(j===3?1.6:2.6));}x.restore();dmGlow(x,cx+Math.cos(a)*M*.3,cy+Math.sin(a)*M*.3,M*.3,c,.55*(1-u));}
  const g=dmC(t,240,1500),z=dmC(t,1500,1720),b=dmC(t,1740,2150),sp=-(t/1000)*(1.2+9*g*g);dmLight(x,im,cx,cy,(P?W*1.5:W*.8)*(.3+.75*dmOut(g))*(1-.72*dmIn(z))*(1+2.1*dmOut(b)),sp,g>0?(1-b):0);
  if(b>0){for(let i=0;i<4;i++)dmRing(x,cx,cy,M*(.08+.62*dmOut(dmC(t,1740+i*60,2240+i*60))),C.p*7*(1-b),DM_FOUR[i][1],1-b);dmGlow(x,cx,cy,M*.6,"rgba(255,250,225,.95)",1-b);}dmFlash(x,C,1740,"#fff8e0",.5);},
 wind(x,C){const {W,H,t,P,p}=C,im=dmFx("allstyle"),[hx,hy]=dmHit(C);dmDim(x,C,.84*dmC(t,0,180));dmStand(x,C,dmC(t,800,1000),1-dmC(t,480,860)*.74);
  x.save();x.globalCompositeOperation="lighter";for(let i=0;i<9;i++){x.globalAlpha=.32*dmC(t,60,420)*(1-dmC(t,1700,2100));x.strokeStyle=i%3?"#6ff0ea":"#fff";x.lineWidth=p*(i%3?1.2:.8);x.beginPath();for(let s=0;s<=16;s++){const X=W*(1.05-s/16*1.1),Y=H*(.1+.1*i)+Math.sin(s*.7+t/150+i*1.7)*H*.05;s?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();}x.restore();
  if(dmOk(im)){/* he swims: cut in upright strips on a small canvas first, so no seam shows */const u=dmC(t,320,1300),e=dmIO(u),w=Math.round(P?W*2.1:W*1.15),h=Math.round(w*im.naturalHeight/im.naturalWidth),N=36,q=C.off||(C.off=document.createElement("canvas")),y0=Math.round(h*.08);if(q.width!==w){q.width=w;q.height=h+y0*2;}const y=q.getContext("2d");y.clearRect(0,0,q.width,q.height);for(let i=0;i<N;i++){const a=Math.round(i*w/N),b=Math.round((i+1)*w/N);y.drawImage(im,i*im.naturalWidth/N,0,im.naturalWidth/N,im.naturalHeight,a,y0+Math.round(Math.sin(i*.36-t/95)*h*.05*(1-i/N*.5)),b-a,h);}
   const al=dmC(u,0,.08)*(1-dmC(t,1450,1850)),X=W*(1.5-(P?1.34:1.32)*e)+w*.39;x.save();x.globalCompositeOperation="lighter";x.globalAlpha=al;x.translate(X,H*(P?.43:.5));x.scale(-1,1);x.drawImage(q,-w/2,-q.height/2);x.restore();}
  dmDust(x,C,44,["#d9fff6","#8fe6b0","#fff"],{vx:-1.5,vy:.25,z:1.5,tall:.6});
  const v=dmC(t,1180,1900);if(v>0){for(let i=0;i<7;i++){x.save();x.globalCompositeOperation="lighter";x.globalAlpha=(1-v)*.9;x.strokeStyle=i%2?"#fff":"#6ff0ea";x.lineWidth=p*(3.5-i*.35);x.beginPath();const a=t/70+i*.9;x.arc(hx,hy,H*(.05+.055*i)*(.6+.9*dmOut(v)),a,a+3.6);x.stroke();x.restore();}}dmFlash(x,C,1240,"#e6fffb",.45);},
 king(x,C){const {W,H,t,P,p}=C,im=dmFx("king"),L=5,dark=dmC(t,860,960);dmDim(x,C,.62*dmC(t,0,160)+.34*dark);
  for(let i=0;i<L;i++){const off=240+i*135,on=t<off;if(!on&&t<off+60||on){const X=W*(.1+.8*i/(L-1)),a=on?1:.4;x.save();x.globalCompositeOperation="lighter";const g=x.createLinearGradient(X,0,X,H);g.addColorStop(0,"rgba(255,240,200,.62)");g.addColorStop(1,"rgba(255,220,140,0)");x.globalAlpha=a*dmC(t,0,120);x.fillStyle=g;x.beginPath();x.moveTo(X-W*.015,0);x.lineTo(X+W*.015,0);x.lineTo(X+W*.12,H);x.lineTo(X-W*.12,H);x.fill();x.restore();}}
  if(t<900)dmStand(x,C,0,1-.93*dmC(t,240,780));
  const u=dmC(t,1080,1500),b=dmC(t,1080,2300);if(u>0){const cx=W*(P?.5:.44),cy=H*(P?.44:.5),e=dmOut(u),M=Math.max(W,H);x.save();x.globalCompositeOperation="lighter";x.translate(cx,cy);for(let i=0;i<22;i++){x.rotate(6.2832/22);x.globalAlpha=(i%2?.16:.3)*(1-dmC(t,2000,2500));x.fillStyle=i%3?"#ffcf5a":"#fff";x.beginPath();x.moveTo(0,0);x.lineTo(M*e*1.1,-M*.02*(1+Math.sin(t/60+i)));x.lineTo(M*e*1.1,M*.02);x.fill();}x.restore();
   const r=1+.06*Math.sin(t/28)*(1-b);dmAt(x,im,W*(P?.44:.34),cy,.3,(P?W*1.75:W*.98)*(.55+.6*dmOut(b))*r,0,dmC(u,0,.2)*(1-dmC(t,2150,2550)));
   for(let i=0;i<9;i++){const at=1120+i*105,v=dmC(t,at,at+150);if(v>0&&v<1){const X=W*dmR(i,21),Y=H*(.08+.8*dmR(i,22));dmGlow(x,X,Y,H*.16,"rgba(255,255,255,.9)",(1-v)*.8);x.save();x.globalCompositeOperation="lighter";x.globalAlpha=1-v;x.fillStyle="#fff";x.fillRect(X-H*.09,Y-p/2,H*.18,p);x.fillRect(X-p/2,Y-H*.09,p,H*.18);x.restore();}}
   dmDust(x,C,60,["#ffd65a","#fff0b0","#e8a020"],{vy:.45,z:1.7,tall:.6,al:1-dmC(t,2200,2650)});}dmFlash(x,C,1080,"#fff4d0",.5,260);},
 meteor(x,C){const {W,H,t,P,p}=C,im=dmFx("daeng"),[hx,hy0]=dmHit(C),hy=hy0+H*.08;dmDim(x,C,.84*dmC(t,0,160));dmGlow(x,W*1.02,-H*.02,Math.max(W,H)*.8,"rgba(255,60,30,.9)",.8*dmC(t,60,500));dmStand(x,C,dmC(t,500,640),1-dmC(t,900,1150)*.6);
  const u=dmC(t,420,1060);if(u>0&&t<1200)for(let j=4;j>=0;j--){const v=dmC(t-j*38,420,1060),e=dmIn(v)*.45+v*.55;dmLight(x,im,W*1.3+(hx-W*1.3)*e,-H*.25+(hy+H*.25)*e,(P?W*1.6:W*.72)*(.45+.75*e),P?-.95:-.55,(j?.2:1)*(1-dmC(t,1080,1200)),true);}
  const b=dmC(t,1060,1750);if(b>0){const M=Math.max(W,H),q=dmOut(b);dmGlow(x,hx,hy,M*(.25+.45*q),"rgba(255,190,110,.95)",1-b);for(let i=0;i<3;i++)dmRing(x,hx,hy,M*(.06+.55*dmOut(dmC(t,1060+i*90,1700+i*90))),p*(9-i*2)*(1-b),i?"#ff5a3c":"#fff",1-b);
   x.save();x.globalCompositeOperation="lighter";x.lineCap="round";for(let i=0;i<13;i++){const a=i/13*6.2832+dmR(i,3)*.35;let X=hx,Y=hy,l=M*(.18+.3*dmR(i,4))*q/5;for(const [w,c] of [[p*4,"#ff4a2a"],[p*1.4,"#fff4d8"]]){x.strokeStyle=c;x.lineWidth=w*(1-b*.8);x.globalAlpha=1-b*b;x.beginPath();x.moveTo(X=hx,Y=hy);for(let s=0;s<5;s++){const k=a+(dmR(i*7+s,5)-.5)*1.1;X+=Math.cos(k)*l;Y+=Math.sin(k)*l*.8;x.lineTo(X,Y);}x.stroke();}}
   for(let i=0;i<46;i++){const a=dmR(i,12)*6.2832,r=M*.55*q*(.25+dmR(i,13)),z=p*(1+2.4*dmR(i,14))*(1-b);x.globalAlpha=1;x.fillStyle=i%3?"#ff7a2a":"#ffe9b0";x.fillRect(hx+Math.cos(a)*r,hy+Math.sin(a)*r+b*b*H*.18,z,z);}x.restore();}
  dmDust(x,C,50,["#ff5a3c","#ffb347"],{vy:-.35,vx:-.5});dmFlash(x,C,1060,"#fff0dc",.52);},
 /* Young Chai 1: "this door has no bolt" — the door of the camp is kicked open, light comes through */
 gate(x,C){const {W,H,t,P,p}=C,o=dmOut(dmC(t,640,900)),s=dmC(t,0,220);dmDim(x,C,.88*s);const gw=W*.5;dmGlow(x,W/2,H*.5,Math.max(W,H)*.85,"rgba(214,170,255,.95)",o*(1-dmC(t,1300,1800)));
  if(o>0){x.save();x.globalCompositeOperation="lighter";x.translate(W/2,H*.5);for(let i=0;i<18;i++){x.rotate(.349);x.globalAlpha=.2*(1-dmC(t,1200,1750));x.fillStyle=i%2?"#ffd65a":"#e3c8ff";x.beginPath();x.moveTo(0,0);x.lineTo(H*1.4*o,-H*.05);x.lineTo(H*1.4*o,H*.05);x.fill();}x.restore();}
  for(const q of [-1,1]){x.save();x.globalAlpha=s*(1-dmC(t,1300,1700));const X=q<0?-gw*o*1.05:W/2+gw*o*1.05;x.fillStyle="#241036";x.fillRect(X,0,gw,H);for(let i=0;i<5;i++){x.fillStyle=i%2?"#2f1748":"#1b0a2a";x.fillRect(X+gw*i/5,0,gw/5-p,H);}x.fillStyle="#c98e1f";for(const y of [.16,.5,.84])x.fillRect(X,H*y,gw,p*3);x.fillStyle="#ffd65a";x.fillRect(q<0?X+gw-p*3:X,0,p*3,H);x.restore();}
  dmMan(x,C,W*(P?.6:.62)-o*W*.06,P?H*.2:H*.05,H*(P?.64:1),dmC(t,620,760)*(1-dmC(t,1350,1700)),{hot:.35*(1-dmC(t,760,1000))});
  const [hx,hy]=dmHit(C);const M=Math.max(W,H),K=Math.floor(t/80);for(let j=2;j>=0;j--)dmCres(x,W*(P?1.02:.8),H*(P?.62:.72),M*(P?.44:.46)*(1+.05*j),1.95,4.45,M*.2*(1-.2*j),dmC(t-j*45,840,1520),j?["#6a2bd6"]:["#8a3cff","#e2b8ff","#fff"],P?1.15:.95);dmCres(x,W*(P?1:.8),H*(P?.62:.72),M*(P?.34:.36),2.1,4.3,M*.07,dmC(t,900,1520),["#ffb01f","#ffe28a","#fff"],P?1.15:.95);
  if(t>1000&&t<1560)for(let i=0;i<3;i++)dmBolt(x,C,K*9+i*31,hx,hy,(i-1)*W*.9,(i%2?-1:1)*H*.5,.1);dmImpact(x,C,1010,hx,hy,"#d9b8ff");dmDust(x,C,40,["#c79bff","#ffd65a"],{vx:-1.1,z:1.3,al:dmC(t,640,760)});dmFlash(x,C,660,"#f4e6ff",.5);},
 /* Young Chai 2: the elbow that sweeps the yard: a broom of golden dust from edge to edge, twice */
 sweep(x,C){const {W,H,t,P,p}=C,M=Math.max(W,H);dmDim(x,C,.86*dmC(t,0,180));dmStand(x,C,dmC(t,560,900),1-dmC(t,1300,1600)*.7,{hot:.25*dmC(t,350,520)*(1-dmC(t,560,800))});
  for(const [at,dir,cy,c] of [[480,-1,.62,"#ffd65a"],[860,1,.42,"#c79bff"]]){const u=dmC(t,at,at+520);if(u<=0||u>=1)continue;const e=dmIO(u),n=90;x.save();x.globalCompositeOperation="lighter";for(let i=0;i<n;i++){const k=i/n,a=(dir<0?.15:3.0)+(dir<0?2.85:-2.85)*Math.max(0,e-k*.32),r=M*(.34+.3*dmR(i,at))*(P?.8:1),X=W*.5+Math.cos(a)*r*(P?.7:1),Y=H*cy+Math.sin(a)*r*.42*(dir<0?1:-1),z=p*(1.2+3.6*dmR(i,9))*(1-k*.6);x.globalAlpha=(1-k)*.95;x.fillStyle=i%4?c:"#fff";x.fillRect(X,Y,z*2.4,z);}x.restore();}
  const [hx,hy]=dmHit(C),K=Math.floor(t/80);for(let j=2;j>=0;j--){dmCres(x,W*.62,H*(P?.6:.72),M*(P?.36:.42)*(1+.06*j),.35,-3.3,M*.13*(1-.2*j),dmC(t-j*42,440,960),j?["#9a5a08"]:["#ffa51f","#ffe08a","#fff"],P?.62:.55);dmCres(x,W*.4,H*(P?.34:.3),M*(P?.36:.42)*(1+.06*j),3.5,-.1,M*.15*(1-.2*j),dmC(t-j*42,820,1420),j?["#5a22b8"]:["#8a3cff","#e2b8ff","#fff"],P?.7:.6);}
  if(t>1020&&t<1560)for(let i=0;i<3;i++)dmBolt(x,C,K*7+i*37,hx,hy,(i-1)*W*.8,(i%2?1:-1)*H*.42,.1);dmImpact(x,C,1040,hx,hy,"#ffd65a");dmDust(x,C,70,["#ffd65a","#fff0b0","#c98e1f"],{vx:-.9,vy:-.1,al:.8*dmC(t,480,620)*(1-dmC(t,1500,1850))});},
 /* Young Chai 3: fifty floors shake. The world stops, the count runs up, the storm breaks out, the dream breaks like glass */
 chai(x,C){const {W,H,t,T,P,p}=C,im=dmFx("chai"),M=Math.max(W,H),cx=W*.5,cy=H*(P?.44:.5);dmDim(x,C,.55*dmC(t,0,300)+.42*dmC(t,300,700));
  const beat=Math.max(0,Math.sin(dmC(t,120,520)*3.14))+Math.max(0,Math.sin(dmC(t,620,960)*3.14));dmGlow(x,cx,cy,M*.7,"rgba(140,70,255,.8)",.35*beat+.55*dmC(t,900,1600));
  if(t<1900)dmMan(x,C,cx,P?H*(DMX.film?.25:.17):H*.05,H*(P?.66:1.02),dmC(t,260,760)*(1-dmC(t,1650,1880)),{hot:.5*dmC(t,900,1500)});
  if(t>420&&t<1700){const n=Math.min(50,1+Math.floor(dmIn(dmC(t,420,1560))*50));x.save();x.globalCompositeOperation="lighter";x.textAlign="center";x.textBaseline="middle";x.fillStyle="#ffd65a";for(let i=0;i<3;i++){x.globalAlpha=[.95,.3,.14][i];x.font=`700 ${Math.round(H*(P?.13:.24)*(1+i*.18+.1*dmC(t,1300,1650)))}px "MTM Num","Pixelify Sans",monospace`;x.fillText(Math.max(1,n-i),P?cx:W*.17,(P?H*.13:H*.5)+i*H*.0);}x.restore();}
  if(t>760&&t<3000){const k=Math.floor(t/85);for(let i=0;i<(t>1650?5:2);i++)if(dmR(k,i+30)>=.35)dmBolt(x,C,k*13+i*29,W*dmR(k,i+40),-10,0,H*1.12);}
  const u=dmC(t,1640,2520),b=dmC(t,2520,3300);if(u>0&&t<3100){const e=dmIn(u)*.6+u*.4;for(let j=2;j>=0;j--)dmLight(x,im,cx-e*W*.05,cy,(P?W*1.7:W*.9)*(.34+1.1*e)*(1+.5*b)*(1-j*.09),Math.sin(t/38)*.012,(j?.18:1)*dmC(u,0,.08)*(1-dmC(t,2620,3050)),true);}
  if(b>0){/* the ring as it was a moment ago, in pieces */const S=C.shot,g=C.shards||(C.shards=(()=>{const A=[],nx=P?4:7,ny=P?7:4,pt=(i,j)=>[(i+(i&&i<nx?(dmR(i*9+j,61)-.5)*.7:0))/nx,(j+(j&&j<ny?(dmR(i*9+j,62)-.5)*.7:0))/ny];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=pt(i,j),c=pt(i+1,j),d=pt(i,j+1),f=pt(i+1,j+1);A.push([a,c,d],[c,f,d]);}return A;})());
   g.forEach((q,i)=>{const mx=(q[0][0]+q[1][0]+q[2][0])/3,my=(q[0][1]+q[1][1]+q[2][1])/3,v=dmC(t,2520+dmR(i,63)*120,3420),e=dmOut(v),dx=(mx-.5)*W*1.5*e,dy=(my-.5)*H*.9*e+v*v*H*.7;if(v>=1)return;x.save();x.translate(mx*W+dx,my*H+dy);x.rotate((dmR(i,64)-.5)*4*e);x.scale(1-.35*e,(1-.35*e)*Math.max(.12,Math.cos(e*(2+3*dmR(i,65)))));x.beginPath();q.forEach((z,j)=>{const X=(z[0]-mx)*W,Y=(z[1]-my)*H;j?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.globalAlpha=1-v*v;x.fillStyle="#2a1450";x.fill();if(S){x.save();x.clip();x.globalAlpha*=.85;x.drawImage(S,-mx*W,-my*H,W,H);x.restore();}x.strokeStyle="#f3e6ff";x.lineWidth=p*.8;x.stroke();x.restore();});
   for(let i=0;i<4;i++)dmRing(x,cx,cy,M*(.05+.8*dmOut(dmC(t,2520+i*110,3250+i*110))),p*(12-i*2)*(1-b),i%2?"#ffd65a":"#d9b8ff",1-b);dmGlow(x,cx,cy,M*.8,"rgba(255,244,255,.95)",(1-b)*(DMX.film?.3:.9));}
  dmDust(x,C,80,["#c79bff","#ffd65a","#fff"],{vy:-.5,z:1.3,al:dmC(t,700,1100)*(1-dmC(t,3200,3650))});dmFlash(x,C,1640,"#e6d0ff",.35,220);dmImpact(x,C,2500,cx,cy,"#c79bff");dmFlash(x,C,2640,"#fff",.45,300);}};

/* ---------- their sound: made on the spot, like every other sound of the ring ---------- */
function dmSnd(s,k,rate){try{if(!AU.init()||AU.muted||!SETTINGS.sfx)return;const r=1/(rate||1),t0=AU.ctx.currentTime+.02,at=ms=>t0+ms/1000*r,N=(ms,o)=>AU.noiseHit(at(ms),o),O=(ms,o)=>AU.tone(at(ms),o),boom=(ms,g)=>{O(ms,{f:88,to:26,dur:.75,peak:g});O(ms,{f:44,to:22,dur:.9,peak:g*.8});N(ms,{f:900,dur:.5,peak:g*.8,sweep:.12});};
  if(s==="tiger"){O(60,{f:120,to:62,type:"sawtooth",dur:.75,peak:.34});N(60,{f:420,type:"bandpass",q:1.4,dur:.8,peak:.5,sweep:.5});N(520,{f:700,type:"bandpass",q:.8,dur:.5,peak:.4,sweep:3});for(let i=0;i<5;i++)N(1000+i*52,{f:5200,type:"highpass",dur:.12,peak:.5,sweep:.4});boom(1230,.9);}
  if(s==="four"){[196,262,330,392].forEach((f,i)=>{O(260+i*300,{f,type:"square",dur:.16,peak:.16});O(260+i*300,{f:f/2,to:f/4,dur:.22,peak:.6});N(260+i*300,{f:1500,dur:.1,peak:.5});});O(1300,{f:150,to:900,type:"sawtooth",dur:.42,peak:.1});boom(1740,1);[523,659,784].forEach(f=>O(1760,{f,type:"triangle",dur:.7,peak:.12}));}
  if(s==="wind"){N(40,{f:500,type:"bandpass",q:.7,dur:1.3,peak:.42,sweep:4});O(320,{f:300,to:1250,type:"triangle",dur:.8,peak:.1});N(760,{f:3600,type:"bandpass",q:.6,dur:.55,peak:.42,sweep:.15});boom(1240,.75);N(1240,{f:2600,type:"bandpass",q:.8,dur:.6,peak:.3,sweep:.3});}
  if(s==="king"){for(let i=0;i<5;i++){N(240+i*135,{f:2400,type:"bandpass",q:3,dur:.05,peak:.7});O(240+i*135,{f:240-i*22,to:90,type:"square",dur:.09,peak:.16});}O(1080,{f:98,to:58,type:"sawtooth",dur:1,peak:.36});N(1080,{f:520,type:"bandpass",q:1.1,dur:1,peak:.6,sweep:.45});for(let i=0;i<9;i++)N(1120+i*105,{f:6500,type:"highpass",dur:.05,peak:.2});boom(1090,.9);AU.cheer(1);}
  if(s==="meteor"){N(300,{f:900,type:"bandpass",q:.7,dur:.8,peak:.5,sweep:3.2});O(420,{f:900,to:120,type:"sawtooth",dur:.64,peak:.14});boom(1060,1.05);N(1150,{f:400,dur:.7,peak:.5,sweep:.4});}
  if(s==="gate"){O(0,{f:60,dur:.5,peak:.5});N(640,{f:380,dur:.3,peak:1});O(640,{f:140,to:46,type:"square",dur:.3,peak:.4});[392,523,784].forEach((f,i)=>O(700+i*50,{f,type:"triangle",dur:.6,peak:.12}));boom(1010,.8);}
  if(s==="sweep"){N(480,{f:2600,type:"bandpass",q:.6,dur:.45,peak:.55,sweep:.4});N(860,{f:1800,type:"bandpass",q:.6,dur:.45,peak:.55,sweep:2.4});boom(1040,.8);}
  if(s==="chai"){O(140,{f:52,to:40,dur:.3,peak:1});O(640,{f:52,to:40,dur:.3,peak:1});O(700,{f:70,to:560,type:"sawtooth",dur:.95,peak:.12});for(let i=0;i<16;i++)O(420+1140*Math.cbrt(i/16),{f:520+i*46,type:"square",dur:.03,peak:.08});
    for(const m of [900,1250,1640,1980,2260]){N(m,{f:2200,type:"bandpass",q:.5,dur:.4,peak:.5,sweep:.12});O(m,{f:110,to:34,dur:.4,peak:.5});}boom(1640,.7);boom(2520,1.15);N(2520,{f:7000,type:"highpass",dur:.6,peak:.5});for(let i=0;i<9;i++)O(2560+i*70*(1+dmR(i,3)),{f:1800+dmR(i,4)*2600,type:"triangle",dur:.14,peak:.09});boom(2700,.8);AU.cheer(1);}
  if(s==="in"){O(0,{f:70,to:40,dur:.5,peak:.8});N(0,{f:700,dur:.3,peak:.5});O(260,{f:196,type:"sawtooth",dur:.5,peak:.1});O(260,{f:294,type:"sawtooth",dur:.5,peak:.08});}}catch(e){}}

/* ---------- the player: one canvas over everything; a tap ends it ---------- */
const dmLet=s=>{let i=0;return String(s).split(" ").map(w=>`<span>${(w.match(/[\s\S][\u0E31\u0E33-\u0E3A\u0E47-\u0E4E]*/g)||[]).map(c=>`<i style="--i:${i++}">${esc(c)}</i>`).join("")}</span>`).join(" ");}; /* words stay whole, letters land one by one */
function dmStop(){DMX.run++;const f=DMX.done;DMX.done=null;if(DMX.el){DMX.el.remove();DMX.el=null;}document.body.classList.remove("dm-stop");if(f)f();}
function dmPlay(k,m,o,done){const D=DMV[k];if(!D||typeof document==="undefined"){done&&done();return;}dmStop();const run=++DMX.run,calm=dmCalm(),el=document.createElement("div"),rate=o.rate||1,T=calm?900:o.T||m.T;DMX.done=done;DMX.el=el;el.className=`dmx ${o.intro?"in":"mv"} s-${m.s}${calm?" calm":""}`;el.style.cssText=`--c:${D.c};--T:${Math.round(T/rate)}ms;--k:${1/rate}`;
  el.innerHTML=`<canvas aria-hidden="true"></canvas>${m.s==="four"&&!o.intro&&!calm?DM_FOUR.map(([w,c],i)=>`<em class="w${i}" style="--c:${c};--i:${i}">${esc(w)}</em>`).join(""):""}<div class="dmx-t" role="status"><small>${esc(o.sub||"")}</small><b aria-label="${esc(o.title)}">${calm?esc(o.title):dmLet(o.title)}</b>${o.say?`<p>${esc(o.say)}</p>`:""}</div>`;
  document.body.appendChild(el);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();if(DMX.run===run&&performance.now()-t0>250)dmStop();});
  const cv=el.firstChild,x=cv.getContext("2d"),r=el.getBoundingClientRect(),W0=Math.max(1,r.width),H0=Math.max(1,r.height),d=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(17e5/(W0*H0)));cv.width=Math.round(W0*d);cv.height=Math.round(H0*d);x.imageSmoothingQuality="medium";
  const C={W:cv.width,H:cv.height,P:W0<H0*1.05,p:Math.max(2,Math.round(Math.max(cv.width,cv.height)/330)),k,D,T,t:0,shot:null};if(m.s==="chai"&&!o.intro){document.body.classList.add("dm-stop");}
  if(!o.mute)dmSnd(o.intro?"in":m.s,k,rate);const t0=performance.now(),f0=C.t;
  const step=now=>{if(DMX.run!==run)return;const t=C.t=(now-t0)*rate;if(t>=T){dmStop();return;}
    try{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation="source-over";x.clearRect(0,0,C.W,C.H);
      if(calm){dmDim(x,C,.86);C.t=600;dmMan(x,C,C.W*(C.P?.62:.7),C.P?C.H*.2:C.H*.06,C.H*(C.P?.62:.98),1);}
      else if(o.intro)dmIntroDraw(x,C,m);
      else{if(m.s==="chai"&&!C.shot&&t>1500){try{const q=document.createElement("canvas");q.width=480;q.height=Math.round(480*C.H/C.W);const y=q.getContext("2d"),s=o.shot&&o.shot();if(s&&s.width){const z=Math.max(q.width/s.width,q.height/s.height);y.drawImage(s,(q.width-s.width*z)/2,(q.height-s.height*z)/2,s.width*z,s.height*z);}C.shot=q;}catch(e){C.shot=null;}}
        const sh=DM_SH[m.s]||[],a=sh.reduce((v,[at,g,l])=>Math.max(v,t>=at&&t<at+l?g*(1-(t-at)/l):0),0);x.setTransform(1.08,0,0,1.08,-C.W*.04+(dmR(Math.floor(t/24),1)-.5)*a*C.W*.045,-C.H*.04+(dmR(Math.floor(t/24),2)-.5)*a*C.H*.045);DMS[m.s](x,C);}
      cv.style.opacity=1-dmC(t,T-(m.s==="chai"&&!o.intro?420:300),T);}catch(e){console.error("dmove",e);dmStop();return;}
    requestAnimationFrame(step);};requestAnimationFrame(step);
  setTimeout(()=>{if(DMX.run===run)dmStop();},T/rate+1500);/* a page in the background draws nothing: never leave the bout waiting */}
/* when the picture shakes: [from ms, strength, length] */
const DM_SH={tiger:[[1000,.6,260],[1230,1,420]],four:[[260,.3,120],[560,.3,120],[860,.3,120],[1160,.35,120],[1740,1,460]],wind:[[1240,.9,420]],king:[[1080,.8,900]],meteor:[[1060,1.2,560]],gate:[[640,.8,260],[1010,.8,320]],sweep:[[1040,.8,360]],chai:[[1640,.5,860],[2520,1.6,800]]};
/* he walks in before the bout: his light behind him, his name, one line */
function dmIntroDraw(x,C,m){const {W,H,t,T,P}=C,im=DM_PIC[m.s]?dmFx(DM_PIC[m.s]):dmFx("chai"),e=dmOut(dmC(t,0,420));dmDim(x,C,.9*dmC(t,0,200));dmGlow(x,W*(P?.55:.72),H*.45,Math.max(W,H)*.7,C.D.c,.5*e);dmLight(x,im,W*(P?.5:.62)-t/T*W*.05,H*(P?.4:.5),(P?W*1.7:W*.95)*(.9+.14*t/T),0,.42*e,true);dmLines(x,C,C.D.c,.35*e,-1,18);
  dmMan(x,C,W*(P?.58:.72)+(1-e)*W*.45-t/T*W*.02,P?H*(DMX.film?.25:.13):H*.05,H*(P?.62:1),e,{hot:.4*(1-dmC(t,200,620))});dmDust(x,C,44,[C.D.c,"#fff"],{vy:-.25,al:.9*e});dmFlash(x,C,120,"#fff",.4,200);}

/* ---------- when it comes ---------- */
const dmKey=f=>{const s=f&&String(f.sprite||"");return DMV[s]?s:null;};
/* the blow that is about to land. Bouts on these stairs are short, many end in the first round: a heavy blow is announced at once, any other clean one from the third exchange on,
   so nobody gets past a boss without having seen what he can do (if nothing of his lands, she slips the great one: that is worth a cheer too). Once a round; Young Chai twice */
function dmWant(U,k){const F=U.F,D=DMV[k],e=U.pending[0],n=U.pending[1],R=F.round||1,x=F.ex||0;if(!e||!(e.ev==="hit"||e.ev==="counter"||e.ev==="miss"&&x>=3&&!(U.dm&&U.dm.n))||e.fin||(e.ev==="miss"?e.mside:sideOf(e,F))!=="B")return false;const S=U.dm||(U.dm={n:0,r:0,x:0}),two=k==="dr_chai"&&S.r===R&&S.c<2&&x>=S.x+4;if(S.n>=D.max||S.r===R&&!two)return false;
  return !!(e.crit||n&&(n.ev==="kd"||n.ev==="ko")||x>=(R>1?2:3));}
if(typeof tick==="function"){const o=tick;window.tick=tick=function(){const U=typeof UI!=="undefined"&&UI.fight;if(!U||U.stage!=="playing"||!U.F||!U.b||U.b.tier!=="dream")return o.apply(this,arguments);if(U.dmBusy)return;
  const k=dmKey(U.F.B&&U.F.B.f);if(k){if(!U.pending.length)try{feedRound();}catch(e){}
    if(dmWant(U,k)){const D=DMV[k],S=U.dm,e=U.pending[0],F=U.F,last=S.n>=2||(F.round||1)>=(F.rounds||5)||U.pending[1]&&U.pending[1].ev==="ko",m=D.m.length>1?D.m[last?2:S.n%2]:D.m[0];S.n++;S.c=S.r===(F.round||1)?S.c+1:1;S.r=F.round||1;S.x=F.ex||0;S.k=S.k||{};S.k[m.s]=1;U.dmBusy=1;clearTimeout(U.timer);
      const nm=F.B.name;dmPlay(k,m,{sub:nm,title:m.n,rate:spdK()/1.35,shot:()=>FS.cv},()=>{U.dmBusy=0;if(UI.fight!==U||U.stage!=="playing")return;const now=performance.now();const hit=e.ev!=="miss";o.call(window);if(hit&&!dmCalm()){FS.shakeAt=now+60;FS.shakeAmt=26;FS.flashAt=now+60;FS.flashCol=D.c;FS.zoomAt=now+60;FS.zoomAmt=.12;}
        U.caption={text:`${nm} unleashes ${m.n}!! The whole crowd is on its feet!`,side:"B",heat:typeof fightHeat==="function"?fightHeat(F):3};try{AU.cheer(1);}catch(q){}render();});return;}}
  return o.apply(this,arguments);};}

/* ---------- the air around them in the ring and on the stair: drawn behind the man ---------- */
function dmAuraAt(x,k,cx,foot,h,t,hot){const D=DMV[k];if(!D||dmCalm())return;const p=Math.max(1,h/90),q=(a,b,z,c,al)=>{x.globalAlpha=al;x.fillStyle=c;x.fillRect(Math.round(cx+a*h),Math.round(foot-b*h),z*p,z*p);};x.save();x.globalCompositeOperation="lighter";
  const g=x.createRadialGradient(cx,foot-h*.45,0,cx,foot-h*.45,h*(hot?.95:.75));g.addColorStop(0,D.c+(hot?"88":"55"));g.addColorStop(1,D.c+"00");x.globalAlpha=.75+.2*Math.sin(t/240);x.fillStyle=g;x.fillRect(cx-h,foot-h*1.45,h*2,h*2);
  if(k==="dr_tiger"||k==="dr_daeng"){for(let i=0;i<16;i++){const v=(t/(900+300*dmR(i,1))+dmR(i,2))%1;q((dmR(i,3)-.5)*.8+Math.sin(t/300+i)*.03,v*(k==="dr_daeng"?1.05:.9),(3.4-2.4*v),i%3?D.c:"#ffe08a",(1-v)*.95);}}
  if(k==="dr_fourlines")for(let i=0;i<4;i++)for(let j=0;j<7;j++){const a=t/620+i*1.571-j*.11;q(Math.cos(a)*.5,.45+Math.sin(a)*.16+Math.sin(t/500+i)*.05,3.6-j*.42,DM_FOUR[i][1],(1-j/7)*.95);}
  if(k==="dr_allstyle"){x.strokeStyle="#bffcf6";for(let i=0;i<4;i++){x.globalAlpha=.55;x.lineWidth=p*1.4;x.beginPath();const a=t/260+i*1.7;x.ellipse(cx,foot-h*(.12+.24*i),h*(.32+.05*i),h*.08,0,a,a+3.4);x.stroke();}for(let i=0;i<9;i++){const a=t/420+i*.7;q(Math.cos(a)*.56,.15+((t/1900+dmR(i,4))%1)*.8,2.6,i%2?"#8fe6b0":"#fff",.8);}}
  if(k==="dr_king"){const g2=x.createLinearGradient(0,foot-h*2.1,0,foot);g2.addColorStop(0,"rgba(255,236,180,.55)");g2.addColorStop(1,"rgba(255,220,140,.08)");x.globalAlpha=.8;x.fillStyle=g2;x.beginPath();x.moveTo(cx-h*.1,foot-h*2.1);x.lineTo(cx+h*.1,foot-h*2.1);x.lineTo(cx+h*.52,foot);x.lineTo(cx-h*.52,foot);x.fill();for(let i=0;i<14;i++){const v=(t/2300+dmR(i,5))%1;q((dmR(i,6)-.5)*.9,1.5*(1-v),2.4,i%3?"#ffd65a":"#fff",.9*Math.sin(v*3.14));}}
  if(k==="dr_chai"){for(let i=0;i<20;i++){const v=(t/1100+dmR(i,7))%1;q((dmR(i,8)-.5)*(1-v*.5),v*1.25,3-1.8*v,i%3?"#c79bff":"#ffd65a",(1-v)*.95);}const K=Math.floor(t/90);if(dmR(K,9)<(hot?.75:.4)){x.strokeStyle="#f0e0ff";x.lineWidth=p*1.3;x.globalAlpha=.95;for(let i=0;i<(hot?3:1);i++){let X=cx+(dmR(K,i+10)-.5)*h*.9,Y=foot-h*1.15;x.beginPath();x.moveTo(X,Y);for(let s=0;s<6;s++){X+=(dmR(K+s*5,i+12)-.5)*h*.24;Y+=h*.2;x.lineTo(X,Y);}x.stroke();}}}
  x.restore();}
function dmAura(x,S,t,W,H){const s=S.B;if(!s||!s.f||typeof UI==="undefined"||!UI.fight||!UI.fight.b||UI.fight.b.tier!=="dream")return;const k=dmKey(s.f);if(!k)return;const B=UI.fight.F&&UI.fight.F.B,hot=B&&B.hp<=(B.hp0||100)*.5;
  if(hot&&k==="dr_chai"&&!s.ko&&!dmCalm()){x.save();x.fillStyle=`rgba(30,8,64,${.34+.08*Math.sin(t/300)})`;x.fillRect(-20,-20,W+40,H+40);x.restore();}
  if(!s.ko&&!s.down)dmAuraAt(x,k,s.x,H*.8,H*.52,t,hot);}
