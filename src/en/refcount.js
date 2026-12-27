/* ================= v1.91.561 (Man, 27 Dec 2026): "when someone is knocked down I want slow motion, the referee really coming in to count, and sounds that keep you on edge"
   then: "the count still isn't tense like watching a real bout; and a knockout win should end in something grand" · "the old K.O. was so satisfying" =================
   Two kinds of ending.
   · Clean knockout (the referee waves it off at once): the old K.O. beat is untouched — blow, slow motion, stamp — then the celebration.
   · Anything still in doubt: everything goes quiet but a heart; the referee counts, slower and slower; the stand joins in, group by group, and stamps its feet; she tries to get up.
     A knockdown and a knockout look exactly the same until the nine. As in a real ring, one who gets up early is still counted to eight.
   A tap skips either. Show only: who gets up was already decided by the bout; no rule, point or chance is touched. */

/* ---------- the referee: his own sprite sheet (made with Canva for Man, 27 Dec: "he looks too much like Coach Daeng"). White shirt, bow tie, long navy trousers, medical gloves — what a Muay Thai referee really wears.
   row 2 = running · 3:0 finger up · 3:2 the arm comes down and he shouts the number · 5:2 arms crossed, 5:3 arms wide = it is over ---------- */
function rcDraw(x,r,c,cx,foot,h,flip){const g=h/128,s=img("ref_sheet.webp");pxShadow(x,cx,foot+h*.012,h*.2,h*.03,.4);drawFrame(x,s,r,c,Math.round(cx/g)*g,Math.round(foot/g)*g,h,flip);}
function rcRun(x,t,v,X,H,flip){const h=H*.56,g=h/128,foot=H*.8-H*.035,k=Math.floor(t/78/v)%4;rcDraw(x,2,k,X,foot-(k%2?4*g:0),h,flip);const d=flip?1:-1;x.fillStyle="#efe6ff";for(let i=0;i<3;i++){const q=(t/90/v+i*.4)%1;if(q<.7)x.fillRect(Math.round((X+d*(24+q*46)*1.2)/4)*4,Math.round((foot-6-i*8)/4)*4,q<.35?12:8,4);}}

/* ---------- the count ---------- */
const rcBout=U=>!!(U&&U.stage==="playing"&&FS.cv&&FS.A&&FS.B&&!JUICE_RM()&&!ptStreet(U.F)&&!U.b.brawl);
/* waved off at once: the bout says so, or the finishing move left nothing to count */
const rcClean=(U,e)=>e.ev==="ko"&&(e.s==="x"||/โบกมือ/.test(e.t||"")||((U.spWait||0)>=1900&&Math.round(((e.ha||0)+(e.hb||0))*7)%5<3));
const rcOn=(U,e)=>(e.ev==="kd"||e.ev==="ko")&&e.s!=="x"&&rcBout(U)&&!rcClean(U,e);
/* how far apart the numbers are: each one takes longer to come (ms at x1) */
const RC_GAP=[0,440,440,460,490,530,590,690,820,980];
const RC_DN="Down! The referee starts the count!",RC_UP=(n,r)=>`${n} is up! The count reached ${r}`;
function rcStart(U,e,sd,now){if(!rcOn(U,e))return e.ev==="ko"&&rcBout(U)?koStart(U,e,sd,now,1250/(spdK()/1.35)):0;const S=FS,v=1.35/spdK(),ko=e.ev==="ko",def=sd==="A"?S.B:S.A,atk=sd==="A"?S.A:S.B,W=S.cv.width;rcStop();
  const hp=100*Math.max(0,(sd==="A"?e.hb:e.ha)??50)/((sd==="A"?U.F.B:U.F.A).hp0||100),r=ko?10:hp>=22?8:9,up=ko?0:hp>=48?5:hp>=22?6:8;
  const P=atk.anim==="special"&&atk.sp?atk.sp:null,pre=P?Math.min(1300,(P.hi||5)*(P.fr||90)+40):atk.anim==="suplex"||def.gnd?700:60,C={U,e,ko,def,atk,out:def.side==="A"?-1:1,sd,r,up,v,t0:now,hit:now+pre,slow:980*v,i:0,at:[],x0:0,cap:U.caption,base:atk.base,n:0,nT:0};
  C.land=C.hit+C.slow;C.in=C.hit+C.slow*.8;let q=C.land+820*v;for(let k=0;k<r;k++){q+=RC_GAP[k]*v;C.at.push(q);}
  C.done=q+(ko?950:r>8?720:420)*v;C.end=C.done+(ko?60:900)*v;C.hb=C.land+260*v;C.len=(C.done-C.land)/1000;S.cnt=C;C.x0=C.out>0?-100:W+100;
  img("ref_sheet.webp");def.down=0;if(ko){def.ko=false;atk.win=false;if(atk.anim==="win")atk.anim="guard";C.end=C.done+koStart(U,e,sd,C.done,950*v);}
  /* the booth says the same kind of line either way, so nothing gives the ending away */
  const nm=e.dn||def.f.name,B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0}),say=(btPick(B,BT.kd)||"").replace(/\{d\}/g,nm).replace(/\{a\}/g,e.an||"");
  if(!ko)C.cap={text:RC_UP(nm,r),side:"",pri:8,heat:C.cap&&C.cap.heat};U.caption={text:say||RC_DN,side:"",pri:9,heat:C.cap&&C.cap.heat};U.capAt=now;
  C.tm=setTimeout(()=>{if(UI.fight!==U||S.cnt!==C||!C.cap)return;U.caption=C.cap;U.capAt=performance.now();render();},Math.max(0,C.done-performance.now()));
  try{AU.music.gain.setTargetAtTime(.0008,AU.ctx.currentTime+pre/1000,.05);}catch(x){}
  return C.end-now;}
/* the band comes back only if the bout is still on (every other place sets its own level) */
const rcBand=U=>{if(AU.mode==="fight"&&AU.ctx&&U.stage==="playing")try{AU.music.gain.setTargetAtTime(.32,AU.ctx.currentTime,.3);}catch(x){}};
function rcStop(){const C=FS.cnt;if(!C)return;FS.cnt=null;clearTimeout(C.tm);C.atk.base=C.base;rcBand(C.U);
  if(C.ko){C.def.ko=true;if(!C.def.down)C.def.down=1;C.atk.win=true;if(C.atk.anim==="guard")C.atk.anim="win";}else C.def.down=0;}
/* 0 = flat on the canvas, 1 = standing. A push at three; at six she is half way up and shaking; what happens at nine decides it */
function rcRise(C,t){const a=C.at,v=C.v,ease=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p);},sh=Math.sin(t/55)*.035+Math.sin(t/23)*.02;
  if(!C.ko&&C.up<8&&t>=a[C.up]-80*v)return ease((t-a[C.up]+80*v)/(760*v));
  let z=0;if(a[2]!=null&&t>=a[2]&&t<a[4]){const p=(t-a[2])/(a[4]-a[2]);z=.32*Math.sin(p*Math.PI)*(1-.15*Math.abs(Math.sin(p*22)));}
  if(C.r>=9&&t>=a[5]){const hold=.62*ease((t-a[5])/(700*v))+sh*Math.min(1,(t-a[5])/(700*v));if(t<a[8]+120*v)return hold;const p=(t-a[8]-120*v)/(C.ko?230*v:430*v);return C.ko?hold*Math.max(0,1-p*p):Math.min(1,hold+(1-hold)*ease(p));}
  return z;}
const rcEase=p=>1-Math.pow(1-Math.max(0,Math.min(1,p)),3);
function rcRef(x,C,t,H){const v=C.v,h=H*.56,g=h/128,foot=H*.8-H*.035,tx=C.def.x-C.out*h*.44,p=(t-C.in)/(470*v);if(p<=0)return;const flip=C.out<0; /* he stands between the two of them, facing the one on the floor, so she never hides him */
  if(p<1)return rcRun(x,t,v,C.x0+(tx-C.x0)*p,H,!flip);
  if(t>=C.done){if(C.ko){if(FS.kw&&t<FS.kw.t0){const k=Math.floor((t-C.done)/v/170);rcDraw(x,5,k%2?3:2,tx,foot,h,flip);}return;}const e=(t-C.done)/v;/* "fight!" — his hand cuts down between them */
    if(e<430)return rcDraw(x,3,e<90?0:2,tx,foot-(e<70?4*g:0),h,flip);const o=(e-430)/470;return rcRun(x,t,v,tx+(C.x0-tx)*o*o,H,flip);}
  /* the finger drops on the number, the hand goes back up for the next */
  const n=C.i,last=n?C.at[n-1]:C.at[0]-300*v,next=C.at[n]||last+500*v,q=(t-last)/Math.max(1,next-last);
  if(!n)return rcDraw(x,3,0,tx,foot,h,flip);
  if(q<.5)return rcDraw(x,3,2,tx+C.out*(q<.1?6*g:3*g),foot+(q<.1?2*g:0),h,flip);rcDraw(x,3,0,tx,foot-(q>.82?3*g:0),h,flip);}

/* ---------- the stand ---------- */
/* heads and arms rising in front of the ring; lv 0–1 = how many are on their feet, hop = how high this beat throws them */
function rcCrowd(x,W,H,lv,hop,t,arms){if(lv<=0||HIT_CALM())return;const n=17,g=4;for(let i=0;i<n;i++){const k=sxR(i*3+1),mid=Math.abs((i+.5)/n-.5)*2;if(k>lv*1.15)continue;const X=Math.round(((i+.5)/n*W+(k-.5)*24)/g)*g,b=Math.max(0,Math.sin(t/(150+k*40)+i*1.9)),up=lv*(arms>=.9?52+mid*mid*92:34+mid*mid*84)+hop*(18+k*22)*(.6+b*.6),y=Math.round((H*1.02-up)/g)*g,c=i%3?"#1a1130":"#231743",R=i%2?"#c9653a":"#8a4a8f";
    x.fillStyle=c;x.fillRect(X-16,y-28,32,8);x.fillRect(X-20,y-20,40,20);x.fillRect(X-16,y,32,8);x.fillRect(X-32,y+8,64,H);x.fillStyle=R;x.fillRect(X-16,y-32,32,4);x.fillRect(X-20,y-28,4,8);x.fillRect(X+16,y-28,4,8);
    if(arms&&k<arms){const a=Math.round((26+20*b)/g)*g,s=i%2?1:-1;x.fillStyle=c;x.fillRect(X+s*28-6,y-a,12,a+12);x.fillRect(X+s*28-8,y-a-10,16,12);x.fillStyle=R;x.fillRect(X+s*28-8,y-a-14,16,4);if(k<arms*.6){x.fillStyle=c;x.fillRect(X-s*28-6,y-a+8,12,a+4);x.fillRect(X-s*28-8,y-a-2,16,12);x.fillStyle=R;x.fillRect(X-s*28-8,y-a-6,16,4);}}}}
/* camera flashes: small white crosses, one frame of glare each */
function rcFlash(x,W,H,t,rate,y0,y1){if(HIT_CALM())return;const s=Math.floor(t/70);for(let i=0;i<3;i++){const r=sxR(s*7+i*13);if(r>rate)continue;const X=Math.round(sxR(s*3+i*5)*W/4)*4,Y=Math.round((y0+(y1-y0)*sxR(s*5+i*11))*H/4)*4;x.fillStyle="#fff";x.fillRect(X-4,Y-4,8,8);x.fillRect(X-16,Y-2,32,4);x.fillRect(X-2,Y-16,4,32);}}

/* ---------- the grand finish ---------- */
const koMine=(U,sd)=>{const a=U.F[sd].f,b=U.F[sd==="A"?"B":"A"].f,p=f=>f&&f.camp==="player";return sd==="A"||p(a)||!p(b);};
function koStart(U,e,sd,now,wait){const S=FS,v=1.35/spdK(),mine=koMine(U,sd),win=sd==="A"?S.A:S.B,def=sd==="A"?S.B:S.A;img("ref_sheet.webp");S.kw={U,mine,win,def,v,t0:now+wait,out:def.side==="A"?-1:1,nm:win.f.name,k:0,base:win.base,len:(mine?5200:1500)*v};/* the page with the summary opens as the fanfare lands; the sky goes on burning behind it */return wait+(mine?1900:1050)*v;}
function koStop(){const K=FS.kw;if(!K)return;FS.kw=null;rcBand(K.U);}
const KO_COL=["#ffd83a","#ff3b4e","#ffffff","#4a9dff","#ff9a1f"];
function koBack(x,K,t,W,H){const T=(t-K.t0)/K.v;if(T<0){/* after a clean one he comes running while the stamp is still up */if(!FS.cnt&&T>-520){const h=H*.56,x0=K.out>0?-100:W+100,lx=K.def.x-K.out*h*.44;rcRun(x,t,K.v,x0+(lx-x0)*(1+T/520),H,K.out>0);}return;}const X=pxlOn(W,H);PXL._n=1;
  if(K.mine){/* the evening goes dark so the sky can burn */X.fillStyle="#000";x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle=`rgba(14,6,40,${Math.round(Math.min(.5,T/500,Math.max(0,K.len/K.v-T)/700)*10)/10})`;x.fillRect(0,0,W,H);x.restore();
    /* fireworks over the stand */
    for(let i=0;i<22;i++){const s0=60+Math.floor(i/2)*390+(i%2)*130,e=T-s0;if(e<0||e>1150)continue;const cx=W*(i%2?.56+.38*sxR(i*7+3):.06+.38*sxR(i*7+3)),cy=H*(.09+.24*sxR(i*5+1)),c=KO_COL[i%5],c2=KO_COL[(i+2)%5];if(e<200){const q=rcEase(e/200),yy=H*.62+(cy-H*.62)*q;X.fillStyle="#fff";X.fillRect(cx-4,yy,8,12);X.fillStyle=c;X.fillRect(cx-4,yy+12,8,26*(1-q)+8);continue;}
      const q=(e-200)/950,r=rcEase(q)*(96+sxR(i)*62),n=16+(i%3)*4;if(q<.07){X.fillStyle="#fff";X.fillRect(cx-22,cy-22,44,44);}for(let j=0;j<n;j++){const a=j/n*6.283+i,in2=j%2;for(let m=0;m<4;m++){const d=r*(in2?.62:1)*(1-m*.16),z=(m?8:13)*(1-q*.55);if(q>.55&&(j+m+Math.floor(e/60))%2)continue;X.fillStyle=m===0?"#fff":in2?c2:c;X.fillRect(cx+Math.cos(a)*d-z/2,cy+Math.sin(a)*d*.92+q*q*46-z/2,z,z);}}}}
  pxlOff(x,W,H);rcFlash(x,W,H,t,K.mine?.75:.2,.3,.58);
  /* he waves it off over her, then leaves the ring to the winner */
  const h=H*.56,g=h/128,foot=H*.8-H*.035,flip=K.out<0,lx=K.def.x-K.out*h*.44;
  if(T<760){const k=Math.floor(T/170);rcDraw(x,5,k%2?3:2,lx,foot-(k%2&&T%170<60?4*g:0),h,flip);}else if(T<1240){const o=(T-760)/480;rcRun(x,t,K.v,lx+((K.out>0?W+110:-110)-lx)*o*o,H,flip);}}
function koFront(x,K,t,W,H){const T=(t-K.t0)/K.v;if(T<0)return;const u=W/960,beat=Math.abs(Math.sin(T/190));
  if(!K.mine){const d=Math.min(.55,T/900);x.fillStyle=`rgba(8,4,20,${Math.round(d*8)/8})`;x.fillRect(0,0,W,H);return;}
  rcCrowd(x,W,H,Math.min(1,T/200,Math.max(0,K.len/K.v-T)/500),beat,t,.95);rcFlash(x,W,H,t+35,.4,.62,.9);
  /* paper thrown from the upper seats: flat squares that turn over as they fall */
  if(!HIT_CALM())for(let i=0;i<130;i++){const s=sxR(i*3+2),e=T-60-s*3000;if(e<0)continue;const y=-20+e*(.13+.1*sxR(i+7))*u*1.7;if(y>H)continue;const X=W*sxR(i*11+5)+Math.sin(e/260+i)*26,f=Math.abs(Math.sin(e/110+i)),z=8+(i%4)*4;x.fillStyle=KO_COL[i%5];x.fillRect(Math.round(X/4)*4,Math.round(y/4)*4,z,Math.max(4,Math.round(z*f/4)*4));}
  if(T>150&&T<1750){const q=Math.min(1,(1750-T)/160);pxT(x,"KO win!",W/2,H*.2-Math.abs(Math.sin(T/190))*5*u,92*u,"#ffd34a",{z:pxPop(T-150),st:"#ff2a3a",a:q});}}

FS.mid=function(x,t){const C=FS.cnt,K=FS.kw,W=FS.cv.width,H=FS.cv.height,tt=FS._now||t;
  /* the lights go down on everything but the people in the ring */
  if(C){const d=C.dk||0;if(d>.02){x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.globalAlpha=Math.round(Math.min(1,(.8+.2*(C.bt2||0))*d)*6)/6;x.drawImage(pxVig(C.i>7?"#2a0010":"#07030f"),0,0,W,H);x.restore();}if(C.i>5)rcFlash(x,W,H,tt,(C.i-5)*.1,.36,.58);rcRef(x,C,tt,H);}
  if(K&&(!C||tt>=C.done))koBack(x,K,tt,W,H);};
{const R=FS.render,I=FS.init;FS.init=function(){rcStop();if(!FS.kw||UI.fight!==FS.kw.U)koStop();return I.apply(FS,arguments);};
 FS.render=function(t){const S=FS;S._now=t;const C=S.cnt;if(!S.cv||!S.cv.isConnected||!S.ctx)return R.call(S,t);if(!C)return koRender(R,t);const U=UI.fight;if(U!==C.U||U.stage!=="playing"){rcStop();return R.call(S,t);}if(t>=C.end){rcStop();return R.call(S,t);}
  const x=S.ctx,W=S.cv.width,H=S.cv.height,v=C.v,tl=t-S.lag;
  if(t<C.hit){C.def.down=0;}
  else{if(!C.fall){C.fall=tl;S.shake=HIT_CALM()?4:18;S.slowmo(t,C.slow);if(S.slow)S.slow.nz=1;AU.sfx("rcslow");buzz([30,40,60]);S.flashAt=tl;S.flashCol="#ffffff";try{const G=AU.crowdG.gain,a=AU.ctx.currentTime;G.cancelScheduledValues(a);G.setTargetAtTime(.2,a,.02);G.setTargetAtTime(0,a+.35,.12);}catch(e){}}
    if(!C.landed&&t>=C.land){C.landed=1;S.banner=null;/* the stars circle her head where it really lies */S.fx=S.fx.filter(f=>f.pfx!=="stunned"&&!f.txt);if(typeof pfxCalm==="function"&&!pfxCalm())S.fx.push({pfx:"stunned",x:C.def.x+C.out*H*.27,y:H*.8-H*.2,t0:tl+350,until:tl+C.at[Math.min(4,C.r-1)]-C.land,sc:H/540*4});S.shake=HIT_CALM()?4:22;S.fx.push({dust:1,x:C.def.x+C.out*H*.2,y:H*.8,t0:tl,big:true});AU.sfx("rcland");buzz(40);}
    C.def.down=tl-Math.min(700,tl-C.fall)-600*rcRise(C,t);if(t>C.land)C.atk.base=C.base-C.out*62;}
  /* the heart, faster as the numbers climb */
  if(C.landed&&t<C.done&&t>=C.hb){C.bT=t;C.hb=t+Math.max(330,760-C.i*46)*v;AU.sfx("rcheart");}
  while(C.i<C.r&&t>=C.at[C.i]){C.i++;C.n=C.i;C.nT=t;C.gap=((C.at[C.i]||C.at[C.i-1]+420*v)-C.at[C.i-1])/1000;AU.sfx("rcn"+C.i);if(C.i<C.r)AU.sfx("rcroll");S.shake=Math.max(S.shake,HIT_CALM()?0:C.i>7?15:C.i>4?8:4);buzz(C.i>7?35:12);try{const G=AU.crowdG.gain,a=AU.ctx.currentTime;G.cancelScheduledValues(a);G.setTargetAtTime(C.i>=C.r?.02:.006+.1*Math.pow(C.i/10,2),a,.2);}catch(e){}}
  /* the moment she is back on her feet, and the moment her arms give way */
  const z0=C.landed?rcRise(C,t):0;if(!C.stood&&!C.ko&&z0>.96){C.stood=1;AU.sfx("rcup");AU.cheer(.7);buzz(25);}if(C.ko&&!C.slip&&C.i>=9&&t>C.at[8]+300*v){C.slip=1;S.shake=HIT_CALM()?2:12;S.fx.push({dust:1,x:C.def.x+C.out*H*.2,y:H*.8,t0:tl});AU.sfx("rcslip");}
  if(!C.fin&&t>=C.done){C.fin=1;C.fT=t;C.atk.base=C.base;C.dk=0;if(C.ko){/* ten: the old K.O. beat, exactly as it was */C.def.ko=true;C.atk.win=true;if(C.atk.anim!=="special")C.atk.anim="win";S.shake=HIT_CALM()?4:26;S.slow=null;S.slowmo(t,900*v);AU.sfx("kd");AU.sfx("rcbell");AU.cheer(1);buzz([50,50,120]);}
    else{AU.sfx("rcgo");buzz(20);try{AU.music.gain.setTargetAtTime(.32,AU.ctx.currentTime,.2);}catch(e){}}}
  if(C.fin&&C.ko)return koRender(R,t);
  /* camera: close on the fall, a little back, then creeping in with every number */
  const a=rcEase((t-C.hit)/(260*v)),b=rcEase((t-C.land)/(500*v)),c=rcEase((t-C.done)/(420*v)),beat=C.bT?Math.exp(-(t-C.bT)/170):0,nk=C.n?C.n-1+rcEase((t-C.nT)/(300*v)):0,z=1+((.3*a*(1-b)+(.12+.022*nk)*b)*(1-c)+.01*beat)*(HIT_CALM()?.4:1),cx=Math.max(0,Math.min(W,C.def.x+C.out*H*.2)),cy=H*.96;
  C.bt2=beat;C.dk=C.landed?(C.fin?1-c:Math.min(1,(t-C.land)/300/v)):.5*a;
  x.save();x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy);R.call(S,t);x.restore();
  if(C.i>=3&&!C.fin)rcCrowd(x,W,H,Math.min(1,(C.i-2)/6),Math.max(0,1-(t-C.nT)/260/v)*(C.i>6?1:.55),t,C.i>6?(C.i-6)*.22:0);
  try{rcNum(x,C,t,W,H);}catch(e){console.warn(e);rcStop();}};
 function koRender(R,t){const S=FS,K=S.kw;if(!K)return R.call(S,t);const U=UI.fight;if(U!==K.U||(U.stage!=="playing"&&U.stage!=="done")){koStop();return R.call(S,t);}
  const x=S.ctx,W=S.cv.width,H=S.cv.height,T=(t-K.t0)/K.v;if(T<0)return R.call(S,t);if(t>K.t0+K.len){koStop();return R.call(S,t);}
  if(!K.on){K.on=1;try{AU.music.gain.setTargetAtTime(K.mine?.0008:.05,AU.ctx.currentTime,.12);}catch(e){}S.banner=null;S.fx=S.fx.filter(f=>!f.txt);if(K.mine){AU.sfx("kowin");buzz([40,60,40,60,160]);}else AU.sfx("kolose");}
  while(K.mine&&K.k<11&&T>=300+K.k*390){K.k++;AU.sfx("kofw");if(K.k<4)S.shake=Math.max(S.shake,HIT_CALM()?0:6);}
  R.call(S,t);
  try{koFront(x,K,t,W,H);}catch(e){console.warn(e);koStop();}}}
/* a tap jumps to the end of either */
if(typeof document!=="undefined")document.addEventListener("pointerdown",ev=>{const C=FS.cnt,K=FS.kw,q=C||K;if(!q||!ev.target.closest||!ev.target.closest(".stagewrap")||ev.target.closest("button"))return;const U=q.U,t=performance.now();if(UI.fight!==U||U.stage!=="playing"||t<(C?C.land:K.t0-300))return;
  clearTimeout(U.timer);if(C&&C.ko&&!C.fin){const d=C.done-t;for(const k of ["done","end"])C[k]-=d;if(K){K.t0-=d;}C.at=C.at.map(a=>Math.min(a,t));C.i=C.r;clearTimeout(C.tm);C.tm=setTimeout(()=>{if(UI.fight!==U||FS.cnt!==C||!C.cap)return;U.caption=C.cap;render();},0);U.timer=setTimeout(tick,Math.max(60,K?K.t0+K.len-t:950));return;}
  const cap=C&&C.cap;rcStop();koStop();if(cap)U.caption=cap;U.timer=setTimeout(tick,120);},true);

/* the numbers, in the lettering of the K.O. stamp */
function rcNum(x,C,t,W,H){const v=C.v,u=W/960,X=W/2-C.out*W*.27,Y=H*.17; /* over the one still standing: nothing there moves */
  if(C.landed&&!C.fin)pxT(x,"Tap to skip ▸",W/2+C.out*W*.4,H*.06,30*u,"#ffffff",{a:.8});
  if(C.n&&!C.fin){const e=(t-C.nT)/v,n=C.n,s=n>7&&e<340?(Math.floor(t/33)%2?4:-4)*u:0;pxT(x,n,X+s,Y,(n>8?168:n>7?156:138)*u,n>7?"#ff5a62":n>4?"#ffd34a":"#ffffff",{z:pxPop(e),r:n%2?-.05:.04,st:n>7?"#7a0014":n>4?"#c8451a":"#6a5a9c"});}
  if(C.stood&&!C.fin){const e=(t-(C.sT||(C.sT=t)))/v;if(e<800)pxT(x,"She's up!",W/2-C.out*W*.04,H*.5,52*u,"#7dffae",{z:pxPop(e),a:Math.min(1,(800-e)/150)});}
  if(C.fin){const e=(t-C.fT)/v;if(e<700)pxT(x,"Fight!",W/2,H*.15,112*u,"#ffd34a",{z:pxPop(e),r:-.08,st:"#ff2a3a",a:Math.min(1,(700-e)/150)});}}

/* ---------- sounds ----------
   (Man: "I don't like the counting voices, they are spooky — no voices at all") drums, a heart, a bell and the stand's own noise; the tension is in how the drums close in */
FXN.rcslow=(D,t)=>{const s=FS.cnt?FS.cnt.slow/1000:.9;SV.o(D,t,"sine",110,.6,.002,.3,34);SV.n(D,t,"lowpass",1500,.8,.45,.1);SV.n(D,t+.02,"lowpass",3200,.8,.14,s,140);SV.o(D,t+.02,"sine",210,.24,.01,s,32);};
FXN.rcland=(D,t)=>{SV.o(D,t,"sine",92,.66,.002,.5,25);SV.n(D,t,"lowpass",420,.7,.5,.24);SV.tum(D,t+.01,.34);SV.n(D,t+.07,"bandpass",1500,.6,.05,.5);};
FXN.rcheart=(D,t)=>{const k=FS.cnt?Math.min(1,.62+FS.cnt.i*.05):.8;SV.o(D,t,"sine",76,.66*k,.006,.13,40);SV.o(D,t,"triangle",150,.1*k,.004,.05,70);SV.o(D,t+.15,"sine",62,.44*k,.006,.17,33);};
/* each number: his hand on the boards, a drum, a wooden bar one step higher than the last; from eight a big drum and the cymbal */
for(let i=1;i<=10;i++)FXN["rcn"+i]=(D,t)=>{const m=[57,59,62,64,66,69,71,74,76,78][i-1],g=.16+i*.016;SV.n(D,t,"bandpass",1500,.9,.3+i*.02,.05);SV.wood(D,t,.16+i*.014,i>7);SV.tum(D,t,.26+i*.034);SV.mal(D,t,m+12,g);SV.piz(D,t,m,g*.6);if(i>4)SV.o(D,t,"sine",78,.24+i*.03,.002,.22,38);if(i>7){SV.ching(D,t,.16);SV.mal(D,t,m+19,g*.6);SV.tum(D,t+.09,.3);}};
/* between numbers the klong khaek keeps going: sparse, then closer, then a roll that runs into the next one */
FXN.rcroll=(D,t)=>{const C=FS.cnt;if(!C)return;const g=C.gap||.7,i=C.i;if(i<6){(i<3?[.5]:i<5?[.5,.75]:[.25,.5,.75]).forEach((q,k)=>(k%2?SV.ting:SV.tum)(D,t+q*g,.1+i*.016));return;}const k=(i-5)/4;let q=g*.28,st=.12;while(q<g-.03){const p=q/g,v=(.06+.24*p*p)*(.65+k*.6);(Math.round(q*100)%2?SV.ting:SV.tum)(D,t+q,v);q+=st;st=Math.max(.044,st*.87);}};
FXN.rcslip=(D,t)=>{SV.o(D,t,"sine",84,.5,.002,.4,28);SV.n(D,t,"lowpass",480,.7,.34,.18);};
FXN.rcup=(D,t)=>{[72,76,79,84].forEach((m,i)=>SV.mal(D,t+i*.06,m,.2));SV.ching(D,t,.18);SV.tum(D,t,.36);SV.tum(D,t+.14,.28);};
FXN.rcgo=(D,t)=>{SV.bell(D,t,81,.2);SV.ching(D,t,.22);[0,.09,.18,.27,.33,.39].forEach((d,i)=>SV.tum(D,t+.05+d,.22+i*.03));};
FXN.rcbell=(D,t)=>{[0,.19,.38,.57,.76].forEach(d=>[1,2.76,5.4].forEach((k,j)=>SV.o(D,t+.06+d,"sine",880*k,.26/(j+1),.002,.95/(j+1))));};
FXN.kofw=(D,t)=>{SV.o(D,t,"sine",900,.03,.01,.16,1900);SV.n(D,t+.17,"lowpass",900,.7,.32,.34,220);SV.o(D,t+.17,"sine",120,.28,.002,.28,42);for(let i=0;i<5;i++)SV.n(D,t+.3+i*.045+Math.random()*.03,"highpass",4800,.7,.035,.03);};
/* the grand finish: the stand roars, then pi and klong khaek race up to one long note, everybody on the last beat */
FXN.kowin=(D,t)=>{const q=.088,S=(k,s,p,d)=>AU.samp(k,t+s*q,{peak:p,dur:d,bus:D});SV.n(D,t,"bandpass",1000,.5,.22,1.6,1400,.3);SV.n(D,t+1.5,"bandpass",1150,.5,.16,1.4,900,.3);
  [[0,79,1],[1,81,1],[2,83,2],[4,81,1],[5,83,1],[6,86,3],[9,83,1],[10,86,1],[11,83,1],[12,81,1],[13,83,1],[14,81,1],[15,83,1],[16,86,8]].forEach(([s,m,l])=>{if(!S("p"+m,s,1.5,l*q*1.05+.04))SV.reed(D,t+s*q,m,.2,l*q);SV.mal(D,t+s*q,m,.1);});
  for(let s=0;s<16;s++){if([0,3,6,8,10,12,14].includes(s))SV.tum(D,t+s*q,.38+(s?0:.12));else SV.ting(D,t+s*q,.2,s%3===0);if(s%4===0)SV.ching(D,t+s*q,.24);if(s%8===4)SV.clap(D,t+s*q,.2);}
  [[0,[43,55,59,62]],[8,[50,57,62,66]],[16,[43,55,62,67,71]]].forEach(([s,ns])=>{SV.pad(D,t+s*q,ns,.05,s===16?.9:8*q-.05);SV.o(D,t+s*q,"triangle",scHz(ns[0]),.34,.004,s===16?1:.5);SV.kick(D,t+s*q,.5);});
  for(let i=0;i<10;i++)SV.tum(D,t+(16+i*.42)*q,.1+i*.025);[20.5,22].forEach((s,i)=>{SV.kick(D,t+s*q,.6);SV.tum(D,t+s*q,.5);SV.ching(D,t+s*q,.3);SV.o(D,t+s*q,"sine",98,.4,.002,.5,40);if(i)SV.bell(D,t+s*q,79,.12);});};
/* on the other side of it: one low drum, a pi that does not finish its line */
FXN.kolose=(D,t)=>{SV.o(D,t,"sine",82,.5,.003,.8,34);SV.tum(D,t,.4);[[0,76,.34],[.36,74,.34],[.72,69,.8]].forEach(([d,m,l])=>{if(!AU.samp("p"+m,t+d,{peak:.6,dur:l,bus:D}))SV.reed(D,t+d,m,.1,l);});SV.o(D,t+.72,"sine",61,.4,.003,.9,30);};
