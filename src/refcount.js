/* ================= v1.91.561 (Man, 27 Dec 2026): "when someone is knocked down I want slow motion, the referee really coming in to count, and sounds that keep you on edge" =================
   The blow lands and the ring slows; she goes down; the band drops away and a heartbeat takes over; the referee runs in, leans over her and counts with his arm.
   A knockdown and a knockout look exactly the same until the count is done. She gets up at the number her strength allows, or he waves it off at ten.
   Show only: who gets up was already decided by the bout, no rule, point or chance is touched. */

/* ---------- the referee: drawn in code at the size of the fighters' own pixels (128 to a frame) ---------- */
const RC_C={k:"#140d18",sk:"#e2a06c",sd:"#bd7a4c",sl:"#f2bd8d",sh:"#d9ecff",ss:"#a4c3e6",sw:"#ffffff",tr:"#2b2836",td:"#1b1824",tl:"#454056",hr:"#1d1826",hl:"#4a4060",sho:"#0f0c14",red:"#c9283a",wh:"#ffffff"};
const RC_FR=new Map();
/* every pose is snapped to steps and to the palette, so it has hard pixels like the drawn sheets; each frame is kept once made */
function rcFig(P){const key=Object.keys(P).sort().map(k=>k+(typeof P[k]==="number"?Math.round(P[k]*12):P[k])).join();let c=RC_FR.get(key);if(c)return c;if(RC_FR.size>140)RC_FR.clear();c=document.createElement("canvas");c.width=176;c.height=150;const x=c.getContext("2d",{willReadFrequently:true});rcPaint(x,P);
  try{const im=x.getImageData(0,0,176,150),d=im.data,L=rcFig.pal||(rcFig.pal=[...new Set([...Object.values(RC_C),"#7fa3cc","#e8c34a","#ffe07a","#8d87a0","#6b6480","#5a1420","#d8566a"])].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
    for(let i=0;i<d.length;i+=4){if(d[i+3]<118){d[i+3]=0;continue;}let b=0,bd=1e9;for(const q of L){const e=(q[0]-d[i])**2+(q[1]-d[i+1])**2+(q[2]-d[i+2])**2;if(e<bd){bd=e;b=q;}}d[i]=b[0];d[i+1]=b[1];d[i+2]=b[2];d[i+3]=255;}x.putImageData(im,0,0);}catch(e){}RC_FR.set(key,c);return c;}
function rcPaint(x,P){x.lineJoin="round";x.lineCap="round";
  const C=RC_C,cr=P.crouch||0,fy=142,hipY=fy-27+cr*7,ph=P.walk||0,run=P.run||0,L=(p,w,col)=>{x.beginPath();p.forEach((q,i)=>x[i?"lineTo":"moveTo"](q[0],q[1]));x.lineWidth=w;x.strokeStyle=col;x.stroke();},
    limb=(p,w,col,lite,off)=>{L(p,w+5,C.k);L(p,w,col);if(lite)L(p.map(q=>[q[0]-(off||w*.22),q[1]-w*.12]),Math.max(2,w*.28),lite);},
    blob=(d,col,lw)=>{const q=new Path2D(d);x.lineWidth=lw==null?5:lw;x.strokeStyle=C.k;if(x.lineWidth)x.stroke(q);x.fillStyle=col;x.fill(q);return q;};
  x.translate(80,0);
  /* legs */
  const st=Math.sin(ph),leg=(s,far)=>{const sw=run?st*s*17:s*(9+cr*4),lift=run?Math.max(0,Math.cos(ph)*s)*11:0,hx=s*5,kx=hx+sw*.55+4+cr*4,ky=hipY+14-cr*2-lift*.4,ax=hx+sw,ay=fy-5-lift;limb([[hx,hipY],[kx,ky],[ax,ay]],11,far?C.td:C.tr,far?null:C.tl,2.6);
    x.save();x.translate(ax,ay+2);x.rotate(run?-lift*.05:0);blob("M-6 -4 L5 -4 Q12 -2 12 3 L-6 3 Z",C.sho,4);x.fillStyle="#6b6480";x.fillRect(-3,-3,5,1.6);x.restore();};
  leg(-1,1);leg(1,0);
  /* everything above the hips leans together */
  x.save();x.translate(0,hipY+2);x.rotate(P.lean||0);x.scale(1,P.sq||1);
  const arm=(sx,a,b,far)=>{const u=15,f=15,e=[sx+Math.sin(a)*u,-29-Math.cos(a)*-u],h=[e[0]+Math.sin(a+b)*f,e[1]+Math.cos(a+b)*f];const sl=[sx+Math.sin(a)*u*.72,-29+Math.cos(a)*u*.72];
    limb([[sx,-29],e,h],8,far?C.sd:C.sk,far?null:C.sl,1.8);limb([[sx,-29],sl],11,far?C.ss:C.sh,far?null:C.sw,2.4);
    const A=Math.atan2(h[1]-e[1],h[0]-e[0]);x.save();x.translate(h[0]+Math.cos(A)*3,h[1]+Math.sin(A)*3);x.rotate(A);
    if(P.palm)blob("M-3 -6 L4 -7 L10 -5 L10 5 L4 7 L-3 6 Z",far?C.sd:C.sk,4);
    else if(!far){blob("M-4 -5 L4 -6 L6 5 L-3 6 Z",C.sk,4);blob("M3 -5.5 L13 -4.5 L13 -1 L4 -.6 Z",C.sl,3.4);x.fillStyle=C.sd;x.fillRect(1,1.5,4,1.3);}
    else blob("M-4 -5 L4 -5.5 L6 4.5 L-3 5.5 Z",C.sd,4);x.restore();};
  if(!P.both)arm(-9,P.fa==null?-.62:P.fa,P.fb==null?.25:P.fb,1);
  /* shirt, belt, bow tie, badge */
  blob("M-14 -35 Q0 -41 14 -35 L15 -12 L13 2 L-13 2 L-15 -12 Z",C.sh);x.fillStyle=C.ss;x.beginPath();x.moveTo(-14.5,-30);x.lineTo(-7,-31);x.lineTo(-7,2);x.lineTo(-13,2);x.closePath();x.fill();x.fillStyle=C.sw;x.fillRect(4,-30,3,24);
  x.fillStyle="#7fa3cc";x.fillRect(.6,-28,1.5,26);x.fillStyle=C.td;x.fillRect(-13,-1,26,4);x.fillStyle="#e8c34a";x.fillRect(-.5,-1,5,4);x.fillStyle=C.red;x.fillRect(7,-24,5,5);x.fillStyle="#ffe07a";x.fillRect(8.6,-22.6,2,2);
  /* head */
  x.fillStyle=C.k;x.fillRect(-7,-39,18,5);x.fillStyle=C.sd;x.fillRect(-5,-39,13,4);
  x.save();x.translate(1.5,-40);x.rotate((P.lean||0)*-.35+(P.head||0));
  blob("M-20 -27 Q-23 -6 -11 1 Q2 7 14 1 Q23 -5 22 -24 Q20 -44 0 -45 Q-19 -44 -20 -27 Z",C.sk);x.fillStyle=C.sd;x.beginPath();x.moveTo(-20,-20);x.quadraticCurveTo(-19,-4,-9,1);x.quadraticCurveTo(2,6,13,1);x.quadraticCurveTo(0,1.5,-8,-6);x.quadraticCurveTo(-13,-12,-13,-24);x.closePath();x.fill();
  blob("M-23 -21 Q-28 -22 -27 -15 Q-25 -9 -19 -11 Z",C.sk,4);x.fillStyle=C.sd;x.fillRect(-24,-17,3,4);
  /* hair: short, combed back, a little grey over the ear */
  blob("M-23 -20 Q-27 -48 -3 -51 Q19 -53 24 -33 L22 -29 Q15 -37 3 -36 Q-9 -36 -13 -30 L-14 -19 L-18 -17 Z",C.hr);x.fillStyle=C.hl;x.beginPath();x.moveTo(-15,-41);x.quadraticCurveTo(-4,-49,12,-46);x.quadraticCurveTo(-2,-44,-12,-37);x.closePath();x.fill();x.fillStyle="#8d87a0";x.fillRect(-19,-23,3,5);
  /* face */
  const B=P.blink;x.fillStyle=C.k;if(B){x.fillRect(-3,-18,7,2);x.fillRect(12,-18,6,2);}else{x.fillRect(-3,-22,6,8);x.fillRect(12,-22,5,8);x.fillStyle=C.wh;x.fillRect(-2,-21,2.4,3);x.fillRect(13,-21,2.2,3);}
  x.strokeStyle=C.hr;x.lineWidth=3;x.beginPath();const bw=P.brow||0;x.moveTo(-6,-27+bw);x.lineTo(4,-25+bw*.2);x.moveTo(11,-25+bw*.2);x.lineTo(19,-27+bw);x.stroke();x.fillStyle=C.sd;x.fillRect(7,-14,3,2.4);
  const m=P.mouth||0;if(m>.15){x.fillStyle="#5a1420";x.beginPath();x.ellipse(8,-5.5,4.4+m*1.4,1.5+m*4,0,0,7);x.fill();x.strokeStyle=C.k;x.lineWidth=1.6;x.stroke();if(m>.5){x.fillStyle="#fff";x.fillRect(5,-9,6,1.8);x.fillStyle="#d8566a";x.fillRect(5.5,-4.2+m*1.2,5,1.8);}}else{x.fillStyle=C.k;x.fillRect(4,-6,8,1.8);}
  x.restore();
  x.fillStyle=C.k;x.beginPath();x.moveTo(-4,-39);x.lineTo(3,-36);x.lineTo(10,-39);x.lineTo(10,-31);x.lineTo(3,-34);x.lineTo(-4,-31);x.closePath();x.fill();x.fillStyle=C.tl;x.fillRect(-2,-36.5,3,2.4);
  arm(10,P.na==null?.3:P.na,P.nb==null?.9:P.nb,0);
  if(P.both)arm(-10,-P.na,-P.nb,1);x.restore();}
/* feet at (cx,foot); h = the fighters' frame height */
function rcDraw(x,P,cx,foot,h,flip){const c=rcFig(P),k=h/128*(P.k||1);x.save();x.translate(cx,foot);x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(0,0,h*.2,h*.034,0,0,7);x.fill();if(flip)x.scale(-1,1);x.imageSmoothingEnabled=true;x.drawImage(c,-80*k,-142*k+h*.012,176*k,150*k);x.restore();}

/* ---------- the count ---------- */
const rcOn=(U,e)=>!!(U&&U.stage==="playing"&&(e.ev==="kd"||e.ev==="ko")&&FS.cv&&FS.A&&FS.B&&!JUICE_RM()&&!ptStreet(U.F)&&!U.b.brawl&&!(e.s==="x"));
/* how far apart the numbers are: quick at first, then each one takes longer to come (ms at x1) */
const RC_GAP=[0,235,235,240,260,300,320,360,430,540];
const RC_DN="ล้มแล้ว! กรรมการเข้ามานับ!",RC_UP=(n,r)=>`${n}ลุกไหว! กรรมการนับถึง ${r}`;
function rcStart(U,e,sd,now){if(!rcOn(U,e))return 0;const S=FS,v=1.35/spdK(),ko=e.ev==="ko",def=sd==="A"?S.B:S.A,atk=sd==="A"?S.A:S.B,W=S.cv.width;rcStop();
  const hp=100*Math.max(0,(sd==="A"?e.hb:e.ha)??50)/((sd==="A"?U.F.B:U.F.A).hp0||100),r=ko?(/โบกมือ/.test(e.t||"")?5:10):hp>=60?5:hp>=42?6:hp>=28?7:hp>=14?8:9;
  const P=atk.anim==="special"&&atk.sp?atk.sp:null,pre=P?Math.min(1300,(P.hi||5)*(P.fr||90)+40):atk.anim==="suplex"||def.gnd?700:60,C={U,e,ko,def,atk,out:def.side==="A"?-1:1,r,v,t0:now,hit:now+pre,slow:980*v,i:0,at:[],beats:0,x0:0,cap:U.caption,base:atk.base,n:0,nT:0};
  C.land=C.hit+C.slow;C.in=C.hit+C.slow*.72;let q=C.land+430*v;for(let k=0;k<r;k++){q+=RC_GAP[k]*v;C.at.push(q);}
  C.done=q+(ko?430:250)*v;C.end=C.done+(ko?1650:900)*v;C.hb=C.land;C.len=(C.done-C.land)/1000;S.cnt=C;C.x0=C.out>0?-100:W+100;
  def.down=0;if(ko){def.ko=false;atk.win=false;if(atk.anim==="win")atk.anim="guard";}
  /* the booth says the same kind of line either way, so nothing gives the ending away */
  const nm=e.dn||def.f.name,B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0}),say=(btPick(B,BT.kd)||"").replace(/\{d\}/g,nm).replace(/\{a\}/g,e.an||"");
  if(!ko)C.cap={text:RC_UP(nm,r),side:"",pri:8,heat:C.cap&&C.cap.heat};U.caption={text:say||RC_DN,side:"",pri:9,heat:C.cap&&C.cap.heat};U.capAt=now;
  C.tm=setTimeout(()=>{if(UI.fight!==U||S.cnt!==C||!C.cap)return;U.caption=C.cap;U.capAt=performance.now();render();},Math.max(0,C.done-performance.now()));
  try{AU.music.gain.setTargetAtTime(.03,AU.ctx.currentTime+pre/1000,.1);}catch(x){}
  return C.end-now;}
function rcStop(){const C=FS.cnt;if(!C)return;FS.cnt=null;clearTimeout(C.tm);C.atk.base=C.base;if(C.U.stage==="playing")try{AU.music.gain.setTargetAtTime(.32,AU.ctx.currentTime,.3);}catch(x){}
  if(C.ko){C.def.ko=true;if(!C.def.down)C.def.down=1;C.atk.win=true;if(C.atk.anim==="guard")C.atk.anim="win";}else C.def.down=0;}
/* 0 = flat on the canvas, 1 = standing. She tries, slips, tries again */
function rcRise(C,t){const a=C.at,bump=(k,z,d)=>{if(k>=a.length)return 0;const p=(t-a[k])/(d*C.v);return p>0&&p<1?z*Math.sin(p*Math.PI)*(1-.12*Math.abs(Math.sin(p*31))):0;};
  if(!C.ko&&t>=a[C.r-1]-90*C.v){const p=Math.min(1,(t-a[C.r-1]+90*C.v)/(520*C.v));return p*p*(3-2*p);}
  let z=0;if(C.r>=7)z=Math.max(z,bump(3,.26,560));if(C.r===10)z=Math.max(z,bump(7,.62,900));if(C.r===9)z=Math.max(z,bump(5,.3,520));if(C.r===5&&C.ko)z=Math.max(z,bump(1,.2,500));return z;}
const rcEase=p=>1-Math.pow(1-Math.max(0,Math.min(1,p)),3);
function rcRef(x,C,t,H){const v=C.v,h=H*.5*1.04,foot=H*.8-H*.035,tx=C.def.x+C.out*h*.44,p=(t-C.in)/(470*v);if(p<=0)return;let X=C.x0+(tx-C.x0)*Math.min(1,p),P={},flip=C.out<0;const bob=Math.abs(Math.sin(t/70/v))*6;
  if(p<1){P={run:1,walk:t/62/v,lean:.24,na:Math.sin(t/62/v)*-1.1,nb:1.3,fa:Math.sin(t/62/v)*1.1,fb:1.2,mouth:.2};rcDraw(x,P,X,foot-bob*.6,h,flip);
    for(let i=0;i<3;i++){const s=(t/90/v+i*.4)%1;x.globalAlpha=.5*(1-s);x.fillStyle="#efe6ff";x.fillRect(X-C.out*(20+s*46),foot-6-i*7,14-s*8,6);}x.globalAlpha=1;return;}
  const S=Math.min(1,(p-1)*3);
  if(t>=C.done){const e=(t-C.done)/v;if(C.ko){/* waves it off: both arms cross high and fling open, twice and a half */const q=Math.sin(e/105),op=(q+1)/2;P={both:1,palm:1,na:2.65-op*1.05,nb:.55-op*.6,mouth:e%420<230?1:.4,brow:-1,lean:-.04,sq:1+q*.02};rcDraw(x,P,tx,foot,h,flip);}
    else if(e<430){P={palm:1,na:1.6-.5*rcEase(e/160)*Math.sin(e/60)*.2,nb:-.05,mouth:e<260?1:.3,lean:.1,sq:e<110?.95:1};rcDraw(x,P,tx,foot,h,!flip);}
    else{const o=(e-430)/470;P={run:1,walk:t/62/v,lean:.24,na:Math.sin(t/62/v)*-1.1,nb:1.3,fa:Math.sin(t/62/v)*1.1,fb:1.2};rcDraw(x,P,tx+(C.x0-tx)*o*o,foot-bob*.6,h,!flip);}return;}
  const n=C.i,last=n?C.at[n-1]:C.at[0]-300*v,next=C.at[n]||last+300*v,q=(t-last)/Math.max(1,next-last),hot=n>=7;
  /* the arm chops down on the number, holds, swings back up for the next */
  let na,m;if(!n){na=1.2+1.4*S;m=.1;}else if(q<.14){na=2.6-1.45*rcEase(q/.14);m=1;}else if(q<.5){na=1.15;m=q<.36?1:.2;}else{na=1.15+1.45*Math.pow((q-.5)/.5,1.5);m=.1;}
  P={lean:.34+(n?.1*Math.max(0,1-q*2.2):0),crouch:.8+(n&&q<.3?.35:0),na,nb:.28,mouth:m,brow:hot?-1.4:-.4,sq:n&&q<.2?.94:1,head:.08,blink:!n&&S<.4?1:0};rcDraw(x,P,tx-C.out*14*(1-S),foot,h,flip);}
FS.mid=function(x,t){const C=FS.cnt;if(C)rcRef(x,C,C.now||t,FS.cv.height);};
{const R=FS.render,I=FS.init;FS.init=function(){rcStop();return I.apply(FS,arguments);};
 FS.render=function(t){const S=FS,C=S.cnt;if(!C||!S.cv||!S.cv.isConnected||!S.ctx)return R.call(S,t);const U=UI.fight;if(U!==C.U||U.stage!=="playing"||t>=C.end){rcStop();return R.call(S,t);}
  const x=S.ctx,W=S.cv.width,H=S.cv.height,v=C.v,tl=t-S.lag;C.now=t;
  if(t<C.hit){C.def.down=0;}
  else{if(!C.fall){C.fall=tl;S.shake=HIT_CALM()?4:18;S.slowmo(t,C.slow);if(S.slow)S.slow.nz=1;AU.sfx("rcslow");AU.cheer(1);buzz([30,40,60]);S.flashAt=tl;S.flashCol="#ffffff";
      const h=H*.5;S.fx.push({ring:1,x:C.def.x,y:H*.8-h*.5,t0:tl,col:"#ffffff"});}
    if(!C.landed&&t>=C.land){C.landed=1;S.banner=null;S.shake=HIT_CALM()?4:20;S.fx.push({dust:1,x:C.def.x+C.out*H*.2,y:H*.8,t0:tl,big:true});AU.sfx("rcland");AU.sfx("rcdrone");buzz(30);try{const g=AU.crowdG.gain,a=AU.ctx.currentTime;g.cancelScheduledValues(a);g.setTargetAtTime(.012,a,.12);}catch(e){}}
    C.def.down=tl-Math.min(700,tl-C.fall)-600*rcRise(C,t);if(C.ko&&t>=C.done){C.def.ko=true;}
    if(t>C.land)C.atk.base=C.base-C.out*62;}
  /* the heart, faster as the numbers climb */
  if(C.landed&&t<C.done&&t>=C.hb){C.bT=t;C.hb=t+Math.max(330,640-C.i*34)*v;AU.sfx("rcheart");}
  while(C.i<C.r&&t>=C.at[C.i]){C.i++;C.n=C.i;C.nT=t;AU.sfx("rcn"+C.i);S.shake=Math.max(S.shake,HIT_CALM()?0:C.i>7?11:5);buzz(C.i>7?25:10);}
  if(!C.fin&&t>=C.done){C.fin=1;C.fT=t;if(C.ko){C.atk.win=true;if(C.atk.anim==="guard"||C.atk.anim==="punch"||C.atk.anim==="knee")C.atk.anim="win";S.shake=HIT_CALM()?4:26;AU.sfx("rcko");AU.cheer(1);buzz([50,50,120]);}
    else{AU.sfx("rcup");AU.cheer(1);C.atk.base=C.base;buzz(20);S.fx.push({ring:1,x:C.def.x,y:H*.55,t0:tl,col:"#7dffa8"});try{AU.music.gain.setTargetAtTime(.32,AU.ctx.currentTime,.2);}catch(e){}}}
  /* camera: close on the fall, a little back for the count, home again */
  const a=rcEase((t-C.hit)/(260*v)),b=rcEase((t-C.land)/(500*v)),c=rcEase((t-C.done)/(420*v)),beat=C.bT?Math.exp(-(t-C.bT)/170):0,z=1+(.3*a*(1-b)+.17*b*(1-c)+(C.i>7&&!C.fin?.03*(C.i-7):0)+.008*beat)*(HIT_CALM()?.4:1),cx=Math.max(0,Math.min(W,C.def.x+C.out*H*.2)),cy=H*.96;
  x.save();x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy);R.call(S,t);x.restore();
  /* the lights go down around her, breathing with the heart */
  const d=C.landed?(C.fin?1-c:Math.min(1,(t-C.land)/300/v)):.5*a;if(d>0){const hot=Math.max(0,C.i-6)/4,g=x.createRadialGradient(W/2,H*.62,H*.3,W/2,H*.62,W*.62);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,`rgba(${Math.round(60*hot)},0,${Math.round(18-10*hot)},${(.72+.2*beat)*d})`);x.save();x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();}
  try{rcNum(x,C,t,W,H);}catch(e){console.warn(e);rcStop();}};}
/* the numbers, and how it ends */
function rcNum(x,C,t,W,H){const v=C.v,big=(s,X,Y,fs,col,lo,z,al,rot)=>{x.save();x.translate(X,Y);x.rotate(rot||0);x.scale(z,z);x.globalAlpha=al;x.font=`700 ${fs}px "Chakra Petch","Pixelify Sans",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=fs*.26;x.strokeStyle="#fff";x.strokeText(s,0,0);x.lineWidth=fs*.17;x.strokeStyle="#0d0717";x.strokeText(s,0,0);const g=x.createLinearGradient(0,-fs*.45,0,fs*.45);g.addColorStop(0,"#fff");g.addColorStop(.35,col);g.addColorStop(1,lo);x.fillStyle=g;x.fillText(s,0,0);x.restore();};
  const X=W/2-C.out*W*.1,Y=H*.29;
  if(C.n&&!C.fin){const e=(t-C.nT)/v,n=C.n,p=Math.min(1,e/85),z=p<1?3-2*p:1+.16*Math.max(0,Math.sin((e-85)/100*Math.PI))*(e<185?1:0),F=[["#fff3c4","#ffc93d"],["#ffd98a","#ff9a2a"],["#ff9a7a","#ff3b3b"]][n>7?2:n>4?1:0],fs=H*(.2+n*.008);
    if(e<420){const q=rcEase(e/420);x.save();x.globalAlpha=1-q;x.strokeStyle=F[1];x.lineWidth=14*(1-q)+2;x.beginPath();x.ellipse(X,Y,fs*(.5+q*1.1),fs*(.4+q*.8),0,0,7);x.stroke();x.restore();}
    const s=n>7?Math.sin(t/16)*3*Math.max(0,1-e/300):0;big(String(n),X+s,Y,fs,F[0],F[1],z,p,(n%2?-1:1)*.05);}
  if(!C.fin)return;const e=(t-C.fT)/v;
  if(!C.ko){if(e<850){const p=Math.min(1,e/90),out=e>650?1-(e-650)/200:1;big("ลุกไหว!",W/2-C.out*W*.04,Y,H*.135,"#b8ffd0","#2fc46a",p<1?2.6-1.6*p:1+.18*Math.max(0,Math.sin((e-90)/110*Math.PI))*(e<200?1:0),out*p,-.05);}return;}
  /* K · O · ! — three separate slams */
  if(e<110){x.save();x.globalAlpha=.75*(1-e/110);x.fillStyle="#fff";x.fillRect(0,0,W,H);x.restore();}
  const q=rcEase(e/260);x.save();x.translate(W/2,H*.27);x.rotate(e/5200);for(let j=0;j<2;j++){x.fillStyle=j?"#e0182e":"#0d0717";x.beginPath();for(let i=0;i<36;i++){const a=i/36*6.283,r=(i%2?.62:1+.16*sxR(i))*W*.27*q+(j?0:9);x[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r*.5);}x.fill();}x.restore();
  ["K","O","!"].forEach((c,i)=>{const u=e-90-i*105;if(u<0)return;const p=Math.min(1,u/80);big(c,W/2+[-.105,.015,.11][i]*W,H*.27+Math.sin(t/150+i)*3,H*.275,"#ffe27a","#ff9a1f",p<1?3.6-2.6*p:1+.15*Math.max(0,Math.sin((u-80)/110*Math.PI))*(u<190?1:0),p,[-.09,.03,.1][i]);});}
/* sounds: time stretching, the body landing, a heart, a drone that will not resolve, a drum and the whole stand shouting each number */
function rcShout(D,t,g,f){const c=AU.ctx,b=c.createBiquadFilter(),b2=c.createBiquadFilter(),G2=c.createGain();b.type="bandpass";b.frequency.value=760;b.Q.value=1.1;b2.type="lowpass";b2.frequency.value=2400;G2.gain.setValueAtTime(.0001,t);G2.gain.exponentialRampToValueAtTime(g,t+.03);G2.gain.exponentialRampToValueAtTime(g*.5,t+.12);G2.gain.exponentialRampToValueAtTime(.0001,t+.24);b.connect(b2);b2.connect(G2);G2.connect(D);
  for(let i=0;i<6;i++){const o=c.createOscillator();o.type="sawtooth";const q=f*(1+(i-2.5)*.035)*(i%3===2?1.5:1);o.frequency.setValueAtTime(q*1.06,t);o.frequency.exponentialRampToValueAtTime(q*.9,t+.22);o.connect(b);o.start(t+i*.006);o.stop(t+.27);}SV.n(D,t,"bandpass",1500,.8,g*.5,.16);}
FXN.rcslow=(D,t)=>{const s=FS.cnt?FS.cnt.slow/1000:.9;SV.n(D,t,"lowpass",4200,.8,.17,s,160);SV.o(D,t,"sine",230,.3,.01,s,34);SV.o(D,t,"triangle",920,.09,.01,s*.9,110);SV.n(D,t,"highpass",3800,.7,.22,.09);};
FXN.rcland=(D,t)=>{SV.o(D,t,"sine",96,.6,.002,.55,27);SV.n(D,t,"lowpass",460,.7,.45,.26);SV.tum(D,t+.01,.34);SV.n(D,t+.05,"bandpass",1700,.6,.06,.4);};
FXN.rcheart=(D,t)=>{SV.o(D,t,"sine",74,.62,.006,.13,40);SV.o(D,t+.15,"sine",62,.42,.006,.16,34);};
FXN.rcdrone=(D,t)=>{const L=FS.cnt?FS.cnt.len:3;[[55,.13],[58.3,.09],[110,.05],[116.5,.045]].forEach(([f,g],i)=>{const o=SV.o(D,t,i<2?"triangle":"sine",f,g,L*.75,L*.32);o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.12,t+L);});SV.n(D,t,"bandpass",420,2.5,.05,L*.3,1500,L*.72);};
for(let i=1;i<=10;i++)FXN["rcn"+i]=(D,t)=>{const m=[57,58,60,61,63,64,66,67,69,72][i-1],g=.2+i*.014;SV.wood(D,t,.14+i*.012,i>7);SV.tum(D,t,.2+i*.03);SV.mal(D,t,m+12,g*.7);SV.ep(D,t,m,.13,.3);rcShout(D,t+.012,.16+i*.02,150+i*7);if(i>7){SV.ching(D,t,.12);SV.o(D,t,"sine",82,.4,.002,.2,40);}};
FXN.rcup=(D,t)=>{[72,76,79,84,88].forEach((m,i)=>SV.mal(D,t+i*.06,m,.2));SV.ching(D,t+.04,.2);SV.tum(D,t,.4);SV.tum(D,t+.16,.3);rcShout(D,t+.02,.3,230);SV.bell(D,t+.3,91,.07);};
FXN.rcko=(D,t)=>{SV.o(D,t,"sine",110,.58,.002,.7,26);SV.n(D,t,"lowpass",900,.7,.4,.35);[0,.105,.21].forEach((d,i)=>{SV.tum(D,t+.09+d,.34+i*.06);SV.n(D,t+.09+d,"bandpass",1400,.7,.3,.1);});[0,.3,.6].forEach(d=>[1,2.76,5.4].forEach((k,j)=>SV.o(D,t+.42+d,"sine",880*k,.26/(j+1),.002,1.1/(j+1))));rcShout(D,t+.3,.34,240);SV.ching(D,t+.3,.24);[76,79,84,88,91,96].forEach((m,i)=>SV.mal(D,t+.6+i*.07,m,.16));};
