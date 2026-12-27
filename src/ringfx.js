/* ================= v1.91.561 (Man, 27 Dec 2026): "in the fight, a dodge, a guard, a block, a critical, a cut — they should stand out, bounce, be clear to see"
   then: "no icons, just the word, quick and fun, never cluttered; the guard must not look like a magic barrier, keep it ordinary; the dodge splits too much, a hint is enough;
   effects should climb a scale: basics light but readable, the high ones big" =================
   Basics: one word, one tiny pixel sign of what happened, gone in under half a second. Critical and counter-critical: bigger letters, a burst of pixels, the ring holds its breath. */
const RF={dodge:{t:"หลบ!",c:"#bfe9ff",g:3},slip:{t:"เบี่ยง!",c:"#bfe9ff",g:3},back:{t:"ถอย!",c:"#bfe9ff",g:3},guard:{t:"การ์ด!",c:"#ffffff",g:3},check:{t:"บล็อก!",c:"#ffffff",g:3},ctr:{t:"สวนกลับ!",c:"#fff07a",g:3},crit:{t:"คริติคอล!",c:"#fff07a",g:4,b:1},cctr:{t:"สวนคริ!!",c:"#ffb0ea",g:4,b:1},cut:{t:"แตก!",c:"#ff6470",g:4}};
PIC_G.s_cut=["","..........r","..........r",".........rRr",".........rRr","........rRrrr","........rRrrr",".......rRrrrrr",".......rwrrrrr","......rRwrrrrrr","......rRrrrrrrd","......rRrrrrrrd","......rrrrrrrdd","......rrrrrrrdd",".......rrrrrdd","........dddddd"].map(r=>r);
const rfGl=t=>typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter("th",{granularity:"grapheme"}).segment(t)].map(q=>q.segment):[...t];
/* the small signs, painted on the quarter-size sheet: squares only */
function rfDraw(x,f,t,W,H){const e=t-f.t0;if(e<0)return;const k=f.k,s=f.s,h=H*.5,foot=H*.8,calm=HIT_CALM(),sq=(X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X/4)*4,Math.round(Y/4)*4,z,z);};if(calm)return;
  if(k==="dodge"||k==="slip"||k==="back"){/* one faint copy of herself where she was; two when a defence skill is up or she is a champion */
    const n=s.bk==="def"||spTier(s.f)>1?2:1,L=210;if(e<L){const o=S=>S;for(let i=0;i<n;i++)drawFrame(FS.ctx,sheetFor(s.f),ROW.guard,1,f.x0+f.dir*i*h*.12,foot,h*ringK(s.f),s.side==="B",.34*(1-Math.floor(e/70)*.33)*(i?.7:1));}return;}
  if(k==="guard"||k==="check"){/* where glove or shin met it: a few sparks knocked back */
    if(e>190)return;const X=s.x-f.dir*h*.2,Y=foot-h*(k==="check"?.2:.5),q=e/190;for(let i=0;i<6;i++){const a=(-.9+i*.36),d=h*(.05+.2*q)*(i%2?1:.7);sq(X-f.dir*Math.cos(a)*d*.8,Y+Math.sin(a)*d,i%2?8:4,i%3?"#fff":"#ffe9a0");}return;}
  if(k==="ctr"){if(e>200)return;const X=s.x-f.dir*h*.08,Y=foot-h*.52,q=e/200;for(let i=0;i<8;i++){const a=i/8*6.283+.2,d=h*(.06+.22*q);sq(X+Math.cos(a)*d,Y+Math.sin(a)*d,i%2?8:4,i%2?"#ffd34a":"#fff");}return;}
  if(k==="crit"||k==="cctr"){/* eight arms of squares shoot out, then break off from the middle */
    if(e>300)return;const X=s.x-f.dir*h*.06,Y=foot-h*.52,q=1-Math.pow(1-e/300,3),c=k==="cctr"?"#ff5ac8":"#ff9a1f";for(let i=0;i<8;i++){const a=i*.7854,l=i%2?.3:.46;for(let j=0;j<6;j++){const p=j/6,d=h*l*p*q*1.15+h*.04;if(p<q*1.5-.75)continue;sq(X+Math.cos(a)*d,Y+Math.sin(a)*d*.86,j<2?16:j<4?12:8,j<2?"#fff":j<4?"#ffe27a":c);}}return;}
  if(k==="cut"){if(e>620)return;const X=s.x-f.dir*h*.05,Y=foot-h*.72;if(e<110)for(let i=0;i<9;i++)sq(X+f.dir*(i-4)*9,Y+(i-4)*-7,8,i%4?"#ff4b5c":"#fff");for(let i=0;i<9;i++){const q=Math.max(0,e-60)/1000,vx=f.dir*(40+sxR(i)*150)*(i%3?1:-.5),vy=-150-sxR(i+5)*130;sq(X+vx*q*1.6,Y+vy*q+620*q*q,i%3?8:12,i%2?"#c2102e":"#ff4b5c");}}}
/* the word, on top of everything: in with a snap, gone before the next one */
function rfWord(x,f,t,W,H){const e=t-f.t0,D=RF[f.k];if(e<0||!D||FS.banner&&t-FS.banner.t0<1900)return;const L=D.b?640:f.k==="cut"?600:430;if(e>L)return;const u=W/960,g=Math.max(1,Math.round(D.g*u)),out=Math.max(0,e-L+80);
  const col=D.b&&e<200&&Math.floor(e/45)%2?"#ffffff":D.c;pxT(x,D.t,Math.max(W*.14,Math.min(W*.86,f.tx)),f.ty-out*.4*u,g,HIT_CALM()?D.c:col,{z:HIT_CALM()?1:D.b?Math.min(1.35,pxPop(e)):pxPop(e),b:D.b,a:out>40?.5:1,dp:2,sh:f.k==="cut"?"#2e0410":"#1a0a2a"});}
{const _p=FS.play;FS.play=function(e,now){const raw=now==null?performance.now():now,n0=this.fx?this.fx.length:0,r=_p.apply(this,arguments),T=raw-(FS.lag||0),H=this.cv?this.cv.height:540,atk=this[e.side==="A"?"A":"B"],def=this[e.side==="A"?"B":"A"];if(!atk||!def||!this.fx||def.gnd)return r;
  const k=e.ev==="miss"?e.mk||"dodge":e.ev==="cut"?"cut":e.ev==="counter"?(e.crit?"cctr":"ctr"):e.ev==="hit"&&e.crit?"crit":null;if(!k)return r;
  /* the plain word that used to be there makes room */
  this.fx=this.fx.filter((f,i)=>i<n0||!(f.txt&&!f.big===!e.crit||f.txt&&(k==="cut"||k==="crit"||k==="cctr")||f.txt&&e.ev==="miss"));
  const s=k==="cut"&&e.cs?this[e.cs]:def,x0=s.x,dir=s.side==="A"?-1:1,t0=T+(e.ev==="hit"||e.ev==="counter"?170:20);
  if(e.ev==="miss"){if(k==="guard"||k==="check"){this.shakeAt=t0;this.shakeAmt=6;s.flash=t0;}else s.x+=dir*H*(k==="back"?.09:.055);}
  const up=this.fx.filter(f=>f.sx&&t0-f.t0<700).length;
  this.fx.push({sx:1,k,s,x0,x:s.x,t0,dir,w:e.w,tx:s.x+dir*H*.02,ty:Math.max(H*.1,H*(.225-up*.085))});
  if((k==="crit"||k==="cctr")&&!HIT_CALM()){this.stopAt=raw+178;this.stopLen=k==="cctr"?120:90;setTimeout(()=>{AU.sfx("rfcrit");buzz(k==="cctr"?[30,30,50]:30);},172);}
  else if(k==="ctr")setTimeout(()=>AU.sfx("rfctr"),165);else if(k==="cut")setTimeout(()=>{AU.sfx("rfcut");buzz([15,25,15]);},20);else if(k==="guard"||k==="check")buzz(10);
  return r;};}
/* sounds: a swish that rises, a shield, bone on bone, a boom with a cymbal, a rip */
Object.assign(FXN,{
  rfdodge(D,t){SV.n(D,t,"bandpass",700,.9,.3,.17,3600,.03);SV.n(D,t+.09,"highpass",4200,.8,.1,.1);SV.o(D,t+.02,"sine",620,.05,.01,.13,1500);},
  rfguard(D,t){SV.n(D,t,"lowpass",900,.8,.55,.08);SV.bell(D,t,62,.17);SV.bell(D,t+.004,69,.08);SV.o(D,t,"sine",130,.4,.002,.16,70);SV.wood(D,t,.16,1);},
  rfcheck(D,t){SV.wood(D,t,.42);SV.wood(D,t+.018,.3,1);SV.n(D,t,"bandpass",1500,.9,.45,.05);SV.o(D,t,"sine",150,.45,.001,.14,60);},
  rfctr(D,t){SV.n(D,t-.0,"bandpass",1400,1,.22,.1,4200,.02);SV.mal(D,t+.05,81,.15);SV.mal(D,t+.1,86,.15);},
  rfcrit(D,t){SV.o(D,t,"sine",92,.85,.001,.42,34);SV.n(D,t,"lowpass",1600,.8,.7,.13);SV.n(D,t,"highpass",5200,.8,.3,.16);SV.ching(D,t+.01,.17);SV.bell(D,t+.02,88,.06);SV.tum(D,t,.4);SV.tum(D,t+.11,.24);},
  rfcut(D,t){SV.n(D,t,"highpass",3600,.9,.34,.09,8800,.01);SV.n(D,t+.06,"bandpass",1200,.8,.24,.18,380,.02);SV.o(D,t+.05,"sawtooth",300,.09,.004,.26,120);}
});
