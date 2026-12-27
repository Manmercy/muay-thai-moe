/* ================= v1.91.561 (Man, 27 Dec 2026): "in the fight, a dodge, a guard, a block, a critical, a cut — they should stand out, bounce, be clear to see" =================
   Each moment has one colour, one picture, one motion and one sound, so it reads without the words:
   dodge = light blue, she leaves shadows behind and slides away · guard = blue wall in front of her · shin block = pale spark, bone on bone · counter = violet ·
   critical = gold and red, the ring holds its breath for a beat · cut = red, a line and drops. Drawn over the ring only, never over its frame. */
const RF={dodge:{t:"หลบ!",c:"#7fe0ff",i:"s_dodge",z:1},slip:{t:"เบี่ยง!",c:"#7fe0ff",i:"s_dodge",z:1},back:{t:"ถอย!",c:"#a9d6ff",i:"s_dodge",z:1},guard:{t:"การ์ด!",c:"#6db4ff",i:"defense",z:1.12},check:{t:"บล็อก!",c:"#ffe3a6",i:"s_iron",z:1.12},
  ctr:{t:"สวนกลับ!",c:"#d59bff",i:"s_counter",z:1.18},crit:{t:"คริติคอล!",c:"#ffd34a",i:"s_fin",z:1.42},cctr:{t:"สวนคริ!!",c:"#ff7ae0",i:"s_fin",z:1.45},cut:{t:"แตก!",c:"#ff4b5c",i:"s_cut",z:1.35}};
PIC_G.s_cut=["","..........r","..........r",".........rRr",".........rRr","........rRrrr","........rRrrr",".......rRrrrrr",".......rwrrrrr","......rRwrrrrrr","......rRrrrrrrd","......rRrrrrrrd","......rrrrrrrdd","......rrrrrrrdd",".......rrrrrdd","........dddddd"].map(r=>r);
/* a pixel picture straight onto a canvas */
function rfPic(x,k,X,Y,g){const R=PIC_G[k];if(!R)return;R.forEach((r,j)=>{for(let i=0;i<r.length;){const c=r[i];let n=1;while(r[i+n]===c)n++;if(c!=="."){x.fillStyle=PIC_C[c];x.fillRect(X+i*g,Y+j*g,n*g+.4,g+.4);}i+=n;}});}
/* called by the ring for every one of these on screen */
function rfDraw(x,f,t,W,H){const e=t-f.t0;if(e<0)return;const D=RF[f.k],s=f.s,h=H*.5,foot=H*.8,g=Math.max(2,Math.round(H/150)),cy=foot-h*.46,dir=f.dir,calm=HIT_CALM(),col=D.c;
  if(!calm){x.save();
    if(f.k==="dodge"||f.k==="slip"||f.k==="back"){if(e<360){const gh=silFrame(sheetFor(s.f),ROW.guard,0,"#9fe6ff");if(gh)for(let i=3;i>=1;i--){x.imageSmoothingEnabled=true;drawFrame(x,gh,0,0,f.x+dir*i*h*.13*(1-e/420)*(f.k==="slip"?Math.sin(e/60+i):1),foot,h*ringK(s.f),s.side==="B",(.62-.15*i)*(1-e/360));}
        for(let i=0;i<9;i++){const L=h*(.12+sxR(i)*.26)*(1-e/360),X=f.x+dir*(h*.1+e*h*.0014+sxR(i+4)*h*.3),Y=foot-h*(.12+i*.092);x.fillStyle=i%3?"#9fe6ff":"#fff";x.fillRect(Math.round((dir>0?X:X-L)/g)*g,Math.round(Y/g)*g,L,g);}}}
    else if(f.k==="guard")skFxDraw(x,{k:"def",t:e,cx:s.x-dir*h*.02,cy,h:h*.86,g,col:"#4a9cff",dir:-dir});
    else if(f.k==="check"){skFxDraw(x,{k:"punch",t:e,cx:s.x-dir*h*.08,cy:cy+h*.26,h:h*.6,g,col:"#ffb347",dir:-dir});}
    else if(f.k==="crit"||f.k==="cctr")skFxDraw(x,{k:SK_HIT[f.w]?f.w:"punch",t:e,cx:f.x-dir*h*.38,cy,h:h*1.02,g,col:SK_COL[f.w]||"#ffd34a",dir,max:1});
    else if(f.k==="ctr")skFxDraw(x,{k:SK_HIT[f.w]?f.w:"punch",t:e,cx:f.x-dir*h*.38,cy,h:h*.78,g,col:"#c38bff",dir});
    else if(f.k==="cut"){const q=sxE(e/90);x.fillStyle="#fff";for(let i=0;i<40*q;i++){const u=i/40,w=1+Math.round(4.2*Math.sin(u*3.14));for(let j=0;j<w;j++){if(e>330&&(i*7+j)%5<(e-330)/60)continue;x.fillStyle=Math.abs(j-w/2)<1?"#fff":"#ff2d45";x.fillRect(Math.round((f.x+(u-.5)*h*.9)/g)*g,Math.round((foot-h*.72+(u-.5)*-h*.42+(j-w/2)*g)/g)*g,g*1.6,g);}}
      for(let i=0;i<18;i++){const v=e/1000,X=f.x+(sxR(i)-.5)*h*1.3*v*2.2,Y=foot-h*.82-(.5+sxR(i+6))*v*h*1.3+v*v*h*3.6;if(Y>foot)continue;x.fillStyle=i%3?"#e2203a":"#ff7a86";x.fillRect(Math.round(X/g)*g,Math.round(Y/g)*g,g*(i%3?2:1),g*(i%4?2:1));}
      if(e<260){const G2=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);G2.addColorStop(0,"rgba(200,0,30,0)");G2.addColorStop(1,`rgba(200,0,30,${.5*(1-e/260)})`);x.fillStyle=G2;x.fillRect(0,0,W,H);}}
    x.restore();}
  /* the word: slams in, settles, hops once, leaves upward */
  const L=f.k==="crit"||f.k==="cctr"||f.k==="cut"?1150:900;if(e>L)return;let z=calm?1:e<80?2.3-1.45*(e/80):e<150?.85+.33*((e-80)/70):e<220?1.18-.18*((e-150)/70):1,oy=e>330&&e<480&&!calm?-H*.022*Math.sin((e-330)/150*Math.PI):0,a=e>L-200?(L-e)/200:Math.min(1,e/40);if(e>L-200)oy-=(e-L+200)*H*.0003;
  const fs=Math.round(W*.05*D.z),ic=fs*1.18;x.save();x.globalAlpha=Math.max(0,a);x.font=`700 ${fs}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;const tw=x.measureText(D.t).width,w=tw+ic*1.12+fs*.7,hh=fs*1.36,X=Math.max(w*.54,Math.min(W-w*.54,f.tx)),sh=(f.k==="crit"||f.k==="cctr")&&e<300&&!calm?(Math.random()-.5)*H*.012:0;
  x.translate(X+sh,f.ty+oy+sh);x.scale(z,z);x.rotate(f.k==="crit"||f.k==="cctr"?-.05:f.k==="cut"?.03:0);x.transform(1,0,-.16,1,0,0);
  const c=Math.max(3,fs*.085),box=(o,fl)=>{x.fillStyle=fl;x.fillRect(-w/2-o+c,-hh/2-o,w+o*2-c*2,hh+o*2);x.fillRect(-w/2-o,-hh/2-o+c,w+o*2,hh+o*2-c*2);};
  box(c*1.7,"#0d0717");box(c*.7,col);box(0,f.k==="crit"?"#7a1020":f.k==="cctr"?"#5a1166":f.k==="cut"?"#5a0612":"#1a1230");x.fillStyle="rgba(255,255,255,.16)";x.fillRect(-w/2+c,-hh/2,w-c*2,hh*.3);
  const pg=ic/20;rfPic(x,D.i,-w/2+fs*.24,-ic/2+(D.i==="s_cut"?fs*.05:0),pg);x.textAlign="left";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=fs*.2;x.strokeStyle="#0d0717";const Tx=-w/2+fs*.24+ic*1.12;x.strokeText(D.t,Tx,fs*.06);x.fillStyle=e<110&&!calm?"#fff":f.k==="crit"?"#ffe27a":f.k==="cctr"?"#ffc9f4":f.k==="cut"?"#ffb3bb":col;x.fillText(D.t,Tx,fs*.06);x.restore();}
{const _p=FS.play;FS.play=function(e,now){const raw=now==null?performance.now():now,n0=this.fx?this.fx.length:0,r=_p.apply(this,arguments),T=raw-(FS.lag||0),H=this.cv?this.cv.height:540,atk=this[e.side==="A"?"A":"B"],def=this[e.side==="A"?"B":"A"];if(!atk||!def||!this.fx||def.gnd)return r;
  const k=e.ev==="miss"?e.mk||"dodge":e.ev==="cut"?"cut":e.ev==="counter"?(e.crit?"cctr":"ctr"):e.ev==="hit"&&e.crit?"crit":null;if(!k)return r;
  /* the plain word that used to be there makes room */
  this.fx=this.fx.filter((f,i)=>i<n0||!(f.txt&&!f.big===!e.crit||f.txt&&(k==="cut"||k==="crit"||k==="cctr")||f.txt&&e.ev==="miss"));
  const s=k==="cut"&&e.cs?this[e.cs]:def,dir=s.side==="A"?-1:1,t0=T+(e.ev==="hit"||e.ev==="counter"?170:20);
  if(e.ev==="miss"){if(k==="guard"||k==="check"){this.shakeAt=t0;this.shakeAmt=6;s.flash=t0;}else s.x+=dir*H*(k==="back"?.075:.05);}
  const up=this.fx.filter(f=>f.sx&&t0-f.t0<700).length;
  this.fx.push({sx:1,k,s,x:s.x,t0,dir,w:e.w,tx:s.x+dir*H*.02,ty:Math.max(H*.1,H*(.225-up*.085))});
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
