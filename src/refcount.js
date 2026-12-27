/* ================= v1.91.561 (Man, 27 Dec 2026): "when someone is knocked down I want slow motion, the referee really coming in to count, and sounds that keep you on edge" =================
   The blow lands and the ring slows; she goes down; the band drops away and a heartbeat takes over; the referee runs in, leans over her and counts with his arm.
   A knockdown and a knockout look exactly the same until the count is done. She gets up at the number her strength allows, or he waves it off at ten.
   Show only: who gets up was already decided by the bout, no rule, point or chance is touched. */

/* ---------- the referee: his own sprite sheet (white shirt, bow tie, long navy trousers, medical gloves — what a Muay Thai referee really wears) ---------- */
function rcDraw(x,r,c,cx,foot,h,flip){const g=h/128,s=img("ref_sheet.webp");pxShadow(x,cx,foot+h*.012,h*.2,h*.03,.4);drawFrame(x,s,r,c,Math.round(cx/g)*g,Math.round(foot/g)*g,h,flip);}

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
  img("ref_sheet.webp");def.down=0;if(ko){def.ko=false;atk.win=false;if(atk.anim==="win")atk.anim="guard";}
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
function rcRef(x,C,t,H){const v=C.v,h=H*.52,g=h/128,foot=H*.8-H*.035,tx=C.def.x+C.out*h*.5,p=(t-C.in)/(470*v);if(p<=0)return;const flip=C.out>0;
  const run=(X,f)=>{const k=Math.floor(t/78/v)%4;rcDraw(x,2,k,X,foot-(k%2?4*g:0),h,f);const d=f?1:-1;x.fillStyle="#efe6ff";for(let i=0;i<3;i++){const q=(t/90/v+i*.4)%1;if(q<.7)x.fillRect(Math.round((X+d*(24+q*46)*1.2)/4)*4,Math.round((foot-6-i*8)/4)*4,q<.35?12:8,4);}};
  if(p<1)return run(C.x0+(tx-C.x0)*p,flip);
  if(t>=C.done){const e=(t-C.done)/v;
    if(C.ko){/* waves it off: palms out, arms up, again and again */const k=Math.floor(e/170);return rcDraw(x,k%2?5:3,k%2?3:1,tx,foot-(k%2&&e%170<60?5*g:0),h,flip);}
    if(e<430)return rcDraw(x,3,0,tx,foot-(e<70?4*g:0),h,flip);
    const o=(e-430)/470;return run(tx+(C.x0-tx)*o*o,!flip);}
  /* the finger drops on the number, the hand goes back up for the next */
  const n=C.i,last=n?C.at[n-1]:C.at[0]-300*v,next=C.at[n]||last+300*v,q=(t-last)/Math.max(1,next-last);
  if(!n)return rcDraw(x,3,p<1.35?1:0,tx,foot,h,flip);
  if(q<.62)return rcDraw(x,3,2,tx-C.out*(q<.12?6*g:3*g),foot+(q<.12?2*g:0),h,flip);rcDraw(x,3,0,tx,foot-(q>.8?3*g:0),h,flip);}
/* the lights go down on everything but the people in the ring */
FS.mid=function(x,t){const C=FS.cnt;if(!C)return;const W=FS.cv.width,H=FS.cv.height,d=C.dk||0;if(d>.02){x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.globalAlpha=Math.round(Math.min(1,(.8+.2*(C.bt2||0))*d)*6)/6;x.drawImage(pxVig(C.i>7?"#2a0010":"#07030f"),0,0,W,H);x.restore();}rcRef(x,C,C.now||t,H);};
{const R=FS.render,I=FS.init;FS.init=function(){rcStop();return I.apply(FS,arguments);};
 FS.render=function(t){const S=FS,C=S.cnt;if(!C||!S.cv||!S.cv.isConnected||!S.ctx)return R.call(S,t);const U=UI.fight;if(U!==C.U||U.stage!=="playing"||t>=C.end){rcStop();return R.call(S,t);}
  const x=S.ctx,W=S.cv.width,H=S.cv.height,v=C.v,tl=t-S.lag;C.now=t;
  if(t<C.hit){C.def.down=0;}
  else{if(!C.fall){C.fall=tl;S.shake=HIT_CALM()?4:18;S.slowmo(t,C.slow);if(S.slow)S.slow.nz=1;AU.sfx("rcslow");AU.cheer(1);buzz([30,40,60]);S.flashAt=tl;S.flashCol="#ffffff";
      const h=H*.5;S.fx.push({ring:1,x:C.def.x,y:H*.8-h*.5,t0:tl,col:"#ffffff"});}
    if(!C.landed&&t>=C.land){C.landed=1;S.banner=null;/* the stars circle her head where it really lies */S.fx=S.fx.filter(f=>f.pfx!=="stunned"&&!f.txt);if(typeof pfxCalm==="function"&&!pfxCalm())S.fx.push({pfx:"stunned",x:C.def.x+C.out*H*.27,y:H*.8-H*.2,t0:tl+350,until:tl+C.done-C.land-(C.ko?0:500),sc:H/540*4});S.shake=HIT_CALM()?4:20;S.fx.push({dust:1,x:C.def.x+C.out*H*.2,y:H*.8,t0:tl,big:true});AU.sfx("rcland");AU.sfx("rcdrone");buzz(30);try{const g=AU.crowdG.gain,a=AU.ctx.currentTime;g.cancelScheduledValues(a);g.setTargetAtTime(.012,a,.12);}catch(e){}}
    C.def.down=tl-Math.min(700,tl-C.fall)-600*rcRise(C,t);if(C.ko&&t>=C.done){C.def.ko=true;}
    if(t>C.land)C.atk.base=C.base-C.out*62;}
  /* the heart, faster as the numbers climb */
  if(C.landed&&t<C.done&&t>=C.hb){C.bT=t;C.hb=t+Math.max(330,640-C.i*34)*v;AU.sfx("rcheart");}
  while(C.i<C.r&&t>=C.at[C.i]){C.i++;C.n=C.i;C.nT=t;AU.sfx("rcn"+C.i);S.shake=Math.max(S.shake,HIT_CALM()?0:C.i>7?11:5);buzz(C.i>7?25:10);}
  if(!C.fin&&t>=C.done){C.fin=1;C.fT=t;if(C.ko){C.atk.win=true;if(C.atk.anim==="guard"||C.atk.anim==="punch"||C.atk.anim==="knee")C.atk.anim="win";S.shake=HIT_CALM()?4:26;AU.sfx("rcko");AU.cheer(1);buzz([50,50,120]);}
    else{AU.sfx("rcup");AU.cheer(1);C.atk.base=C.base;buzz(20);try{AU.music.gain.setTargetAtTime(.32,AU.ctx.currentTime,.2);}catch(e){}}}
  /* camera: close on the fall, a little back for the count, home again */
  const a=rcEase((t-C.hit)/(260*v)),b=rcEase((t-C.land)/(500*v)),c=rcEase((t-C.done)/(420*v)),beat=C.bT?Math.exp(-(t-C.bT)/170):0,z=1+(.3*a*(1-b)+.17*b*(1-c)+(C.i>7&&!C.fin?.03*(C.i-7):0)+.008*beat)*(HIT_CALM()?.4:1),cx=Math.max(0,Math.min(W,C.def.x+C.out*H*.2)),cy=H*.96;
  x.save();x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy);R.call(S,t);x.restore();
  /* the lights go down around her, breathing with the heart */
  const d=C.landed?(C.fin?1-c:Math.min(1,(t-C.land)/300/v)):.5*a;C.dk=d;C.bt2=beat;
  try{rcNum(x,C,t,W,H);}catch(e){console.warn(e);rcStop();}};}
/* the numbers, and how it ends: pixel letters, one flat colour, nothing behind them */
function rcNum(x,C,t,W,H){const v=C.v,u=W/960,X=W/2-C.out*W*.1,Y=H*.26,G=n=>Math.max(1,Math.round(n*u));
  if(C.n&&!C.fin){const e=(t-C.nT)/v,n=C.n,col=n>7?"#ff3b4e":n>4?"#ffb02e":"#ffffff",s=n>7&&e<260?(Math.floor(t/33)%2?4:-4)*u:0;pxT(x,n,X+s,Y,G(n>7?9:8),e<40?"#ffffff":col,{z:pxPop(e),b:1});}
  if(!C.fin)return;const e=(t-C.fT)/v;
  if(!C.ko){if(e<820)pxT(x,"ลุกไหว!",W/2-C.out*W*.04,Y-(e>740?(e-740)*.2*u:0),G(4),"#7dffae",{z:pxPop(e),a:e>780?.5:1});return;}
  if(e<50){x.save();x.globalAlpha=.8;x.fillStyle="#fff";x.fillRect(0,0,W,H);x.restore();}
  /* the word drops in letter by letter, each one hits the floor of the line and shakes it */
  const L=rfGl("น็อก!"),g=G(8),ws=L.map(c=>(pxMask(c).width-3)*g),tot=ws.reduce((a,b)=>a+b,0);let q=W/2-tot/2;
  L.forEach((c,i)=>{const d=e-60-i*95,cx=q+ws[i]/2;q+=ws[i];if(d<0)return;const p=Math.min(1,d/75),b=d<75?-(1-p)*H*.34:d<115?6*u:d<155?-6*u:0,hit=d<150&&Math.floor(d/38)%2;pxT(x,c,cx,H*.27+b,g,hit?"#ffffff":"#ffd83a",{dp:2,b:1,sh:"#4a0818"});});}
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
