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
function rfDraw(x,f,t,W,H){const e=t-f.t0;if(e<0)return;const D=RF[f.k]||{},s=f.s,h=H*.5,foot=H*.8,g=Math.max(2,Math.round(H/150)),cy=foot-h*.46,dir=f.dir,calm=HIT_CALM(),col=D.c;
  if(!calm){x.save();
    /* (Man: "when anyone dodges it should feel a little like splitting into several of herself — Mali's own is already cool")
       the one that was aimed at comes apart in strips where she stood; two more fan out to the sides and fold back into the real one */
    if(f.k==="dodge"||f.k==="slip"||f.k==="back"){if(e<560){if(!f.cv){const w=Math.ceil(h*1.5),c=document.createElement("canvas"),c2=document.createElement("canvas");c.width=c2.width=w;c.height=c2.height=Math.ceil(h*1.24);const y=c.getContext("2d");y.imageSmoothingEnabled=true;drawFrame(y,sheetFor(s.f),ROW.guard,1,w/2,c.height*.97,h*ringK(s.f),s.side==="B");const y2=c2.getContext("2d");y2.drawImage(c,0,0);y2.globalCompositeOperation="source-atop";y2.fillStyle="rgba(120,220,255,.58)";y2.fillRect(0,0,w,c.height);f.cv=c;f.c2=c2;}
        const w=f.cv.width,ch=f.cv.height,top=foot-ch*.97,o=Math.sin(Math.PI*Math.min(1,e/500)),fan=f.k==="back"?[.95,.5]:[.62,-.5];
        for(let i=0;i<2;i++){const X=s.x+dir*fan[i]*h*o;for(let j=2;j>=0;j--){x.globalAlpha=(j?.2:.82)*Math.min(1,e/50)*(e>400?(560-e)/160:1);x.drawImage(j||Math.floor(e/55)%3===2?f.c2:f.cv,X-w/2-dir*fan[i]*h*.16*j*Math.cos(Math.PI*Math.min(1,e/500)),top);}}
        if(e<400){const n=14,sh=ch/n,q=sxE((e-50)/320);for(let i=0;i<n;i++){x.globalAlpha=(1-e/400)*(i%3===1&&e>150?.35:.9);x.drawImage(e<70?f.cv:f.c2,0,i*sh,w,sh,f.x0-w/2+(i%2?1:-1)*q*h*(.2+sxR(i)*.4),top+i*sh,w,sh+.6);}}
        x.globalAlpha=1;for(let i=0;i<10;i++){const L=h*(.12+sxR(i)*.3)*Math.max(0,1-e/420),X=f.x0+dir*(e*h*.0016+sxR(i+4)*h*.4),Y=foot-h*(.1+i*.09);x.fillStyle=i%3?"#9fe6ff":"#fff";x.fillRect(Math.round((dir>0?X:X-L)/g)*g,Math.round(Y/g)*g,L,g);}}}
    else if(f.k==="guard")skFxDraw(x,{k:"def",t:e,cx:s.x-dir*h*.02,cy,h:h*.86,g,col:"#4a9cff",dir:-dir});
    else if(f.k==="check"){skFxDraw(x,{k:"punch",t:e,cx:s.x-dir*h*.08,cy:cy+h*.26,h:h*.6,g,col:"#ffb347",dir:-dir});}
    else if(f.k==="crit"||f.k==="cctr")skFxDraw(x,{k:SK_HIT[f.w]?f.w:"punch",t:e,cx:f.x-dir*h*.38,cy,h:h*1.02,g,col:SK_COL[f.w]||"#ffd34a",dir,max:1});
    else if(f.k==="ctr")skFxDraw(x,{k:SK_HIT[f.w]?f.w:"punch",t:e,cx:f.x-dir*h*.38,cy,h:h*.78,g,col:"#c38bff",dir});
    else if(f.k==="cut"){const q=sxE(e/90);x.fillStyle="#fff";for(let i=0;i<40*q;i++){const u=i/40,w=1+Math.round(4.2*Math.sin(u*3.14));for(let j=0;j<w;j++){if(e>330&&(i*7+j)%5<(e-330)/60)continue;x.fillStyle=Math.abs(j-w/2)<1?"#fff":"#ff2d45";x.fillRect(Math.round((f.x+(u-.5)*h*.9)/g)*g,Math.round((foot-h*.72+(u-.5)*-h*.42+(j-w/2)*g)/g)*g,g*1.6,g);}}
      for(let i=0;i<18;i++){const v=e/1000,X=f.x+(sxR(i)-.5)*h*1.3*v*2.2,Y=foot-h*.82-(.5+sxR(i+6))*v*h*1.3+v*v*h*3.6;if(Y>foot)continue;x.fillStyle=i%3?"#e2203a":"#ff7a86";x.fillRect(Math.round(X/g)*g,Math.round(Y/g)*g,g*(i%3?2:1),g*(i%4?2:1));}
      if(e<260){const G2=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);G2.addColorStop(0,"rgba(200,0,30,0)");G2.addColorStop(1,`rgba(200,0,30,${.5*(1-e/260)})`);x.fillStyle=G2;x.fillRect(0,0,W,H);}}
    x.restore();}
  if(f.k==="card"){if(!calm){skFxDraw(x,{k:"pas",t:e,cx:s.x,cy,h,g,col:f.col});if(f.r>1)skFxDraw(x,{k:"",th:"S",t:e,cx:s.x-h*.2,cy,h,g,col:f.col});}return;}
  if(!FS.banner||t-FS.banner.t0>1900)rfWord(x,f,D,e,W,H,calm);} /* a named finishing move already has the top of the ring */
/* (Man: "the words are better without a box — and don't forget the juice") each letter lands on its own; every kind of moment moves its own way */
const RF_SEG=typeof Intl!=="undefined"&&Intl.Segmenter?new Intl.Segmenter("th",{granularity:"grapheme"}):null,RF_GL={};
const rfGl=t=>RF_GL[t]||(RF_GL[t]=RF_SEG?[...RF_SEG.segment(t)].map(q=>q.segment):[...t]);
function rfWord(x,f,D,e,W,H,calm){const K=f.k,big=K==="crit"||K==="cctr",L=big||K==="cut"?1200:940;if(e>L)return;const fs=Math.round(W*.062*D.z),G2=rfGl(D.t),out=e>L-190?(e-L+190)/190:0;x.save();x.font=`700 ${fs}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";
  const ws=G2.map(c=>x.measureText(c).width),tw=ws.reduce((a,b)=>a+b,0),ic=fs*1.2,w=tw+ic*1.05,X=Math.max(w*.53,Math.min(W-w*.53,f.tx)),dg=-f.dir;x.globalAlpha=1-out;x.translate(X,f.ty-out*H*.03);x.transform(1,0,-.13,1,0,0);
  /* behind the big ones: a burst that opens and turns a little */
  if(big&&!calm){const q=sxE(e/150),R=w*.62*q*(1-out);x.save();x.rotate(e/2600);for(let j=0;j<2;j++){x.fillStyle=j?(K==="crit"?"#ff3b2f":"#a51f9c"):"#0d0717";x.beginPath();for(let i=0;i<32;i++){const a=i/32*6.283,r=(i%2?R*.66:R*(1+.16*sxR(i)))+(j?0:fs*.1);x[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r*.4);}x.fill();}x.restore();}
  /* one letter's place, size and turn at this moment */
  const at=i=>{const n=i+1,d=(big?26:20)*n,q=e-d;let z=1,dx=0,dy=0,r=0,a=1;if(calm)return {z,dx,dy,r,a};if(q<0)return null;const p=Math.min(1,q/75),bz=q<75?0:q<150?Math.sin((q-75)/75*Math.PI)*.2:0;
    if(big){z=(q<75?3.1-2.1*p:1+bz)*(1+.05*Math.sin(e/70+i));a=p;if(q<220){dx=(sxR(e+i)-.5)*fs*.12*(1-q/220);dy=(sxR(e+i+9)-.5)*fs*.12*(1-q/220);}}
    else if(K==="guard"){z=q<60?1.9-.9*(q/60):1;dy=q<60?-fs*.7*(1-q/60):0;const v=Math.max(0,1-(e-120)/330);dx=e>90?Math.sin(e/11)*fs*.07*v:0;if(e>90&&e<190)dy=fs*.05;}
    else if(K==="check"){z=1+(q<75?.9*(1-p):bz);r=-.5*(1-p)+(q>75?Math.sin((q-75)/28)*.09*Math.max(0,1-(q-75)/260):0);}
    else if(K==="cut"){const y=Math.min(1,q/110);dy=-fs*1.1*(1-y*y)+(q>110&&q<230?-Math.sin((q-110)/120*Math.PI)*fs*.17:0);z=1+(q>110&&q<170?.12:0);a=Math.min(1,q/40);}
    else if(K==="ctr"){z=1+bz;return {z,dx,dy,r,a:1,fx:q<120?Math.cos((1-q/120)*Math.PI):1};}
    else{dx=-f.dir*fs*2.4*Math.pow(1-Math.min(1,q/150),2);z=1+bz;a=Math.min(1,q/60);}
    if(e>380+i*24&&e<520+i*24)dy-=Math.sin((e-380-i*24)/140*Math.PI)*fs*.16;return {z,dx,dy,r,a};};
  const col=K==="crit"?(e<240&&Math.floor(e/45)%2?"#ffffff":"#ffe27a"):K==="cctr"?(e<240&&Math.floor(e/45)%2?"#ffffff":"#ffc4f6"):K==="cut"?"#ff5468":D.c,lo=K==="crit"?"#ff9a1f":K==="cctr"?"#ff6be0":K==="cut"?"#c2102e":sxShade(D.c,.72),edge=big?"#fff":K==="cut"?"#ffd5da":"#fff";
  const gr=x.createLinearGradient(0,-fs*.5,0,fs*.5);gr.addColorStop(0,"#fff");gr.addColorStop(.3,col);gr.addColorStop(1,lo);
  const pass=(mode,off,al)=>{let px=-w/2+ic*1.05;G2.forEach((c,i)=>{const m=at(i),cx=px+ws[i]/2;px+=ws[i];if(!m)return;x.save();x.globalAlpha=(1-out)*m.a*al;x.translate(cx+m.dx+off,m.dy);x.rotate(m.r);x.scale(m.z*(m.fx==null?1:Math.max(.08,Math.abs(m.fx))),m.z);if(mode===0){x.lineWidth=fs*.36;x.strokeStyle=edge;x.strokeText(c,0,0);}else if(mode===1){x.lineWidth=fs*.24;x.strokeStyle="#0d0717";x.strokeText(c,0,0);x.fillStyle="#0d0717";x.fillText(c,0,fs*.05);}else{x.fillStyle=mode===3?D.c:gr;x.fillText(c,0,0);}x.restore();});};
  if((K==="dodge"||K==="slip"||K==="back")&&!calm&&e<420)for(let i=3;i>=1;i--)pass(3,-f.dir*fs*.42*i*(1-e/420),.2);
  pass(0,0,1);pass(1,0,1);pass(2,0,1);
  /* blood runs from the letters */
  if(K==="cut"&&!calm){const u=Math.max(3,Math.round(fs*.09));x.fillStyle="#c2102e";for(let i=0;i<5;i++){const l=Math.max(0,Math.min(fs*(.35+sxR(i)*.55),(e-190-i*45)*fs*.0024)),X1=-w/2+ic*1.2+tw*(.08+i*.2);if(l>0){x.fillRect(X1,fs*.42,u,l);x.fillRect(X1-u*.4,fs*.42+l,u*1.8,u*1.6);}}}
  /* the picture: hops in first, keeps a small life of its own */
  const p=calm?1:Math.min(1,e/80),z=calm?1:p<1?2.4-1.4*p:1+Math.max(0,.22*Math.sin((e-80)/90*Math.PI)*(e<170?1:0))+.05*Math.sin(e/90);x.save();x.translate(-w/2+ic*.45,0);x.rotate(calm?0:big?Math.sin(e/90)*.14:(1-p)*-.6);x.scale(z,z);const R=PIC_G[D.i],gw=Math.max(...R.map(r=>r.length)),pg=ic/20;rfPicO(x,D.i,-gw*pg/2,-R.length*pg/2,pg);x.restore();
  x.restore();}
/* the same pixel picture with a white rim, so it stands off the crowd behind it */
function rfPicO(x,k,X,Y,g){const R=PIC_G[k];x.fillStyle="#fff";R.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!==".")x.fillRect(X+i*g-g,Y+j*g-g,g*3,g*3);});rfPic(x,k,X,Y,g);}
{const _p=FS.play;FS.play=function(e,now){const raw=now==null?performance.now():now,n0=this.fx?this.fx.length:0,r=_p.apply(this,arguments),T=raw-(FS.lag||0),H=this.cv?this.cv.height:540,atk=this[e.side==="A"?"A":"B"],def=this[e.side==="A"?"B":"A"];if(!atk||!def||!this.fx||def.gnd)return r;
  const k=e.ev==="miss"?e.mk||"dodge":e.ev==="cut"?"cut":e.ev==="counter"?(e.crit?"cctr":"ctr"):e.ev==="hit"&&e.crit?"crit":null;if(!k)return r;
  /* the plain word that used to be there makes room */
  this.fx=this.fx.filter((f,i)=>i<n0||!(f.txt&&!f.big===!e.crit||f.txt&&(k==="cut"||k==="crit"||k==="cctr")||f.txt&&e.ev==="miss"));
  const s=k==="cut"&&e.cs?this[e.cs]:def,x0=s.x,dir=s.side==="A"?-1:1,t0=T+(e.ev==="hit"||e.ev==="counter"?170:20);
  if(e.ev==="miss"){if(k==="guard"||k==="check"){this.shakeAt=t0;this.shakeAmt=6;s.flash=t0;}else s.x+=dir*H*(k==="back"?.13:.085);}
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

/* ================= a collected card works in the ring (Man: "make the moment a card kicks in beautiful and more fun") =================
   The card itself leaps out of her corner, turns over in the air, a shine runs across it, then it breaks into sparks that stream into her and she glows. More of everything for SR and SSR. */
const SCP_T={N:0,R:1,SR:2,SSR:3};
scPop=function(sc){if(!sc||typeof document==="undefined")return;const C=CARDS[sc.id],st=document.querySelector(".stagewrap");if(!C||!st)return;const q=st.getBoundingClientRect();if(!q.width)return;const T=SCP_T[C.r]||0,rc=CARD_R[C.r].c,A=sc.sd==="A",rm=JUICE_RM(),s=A?FS.A:FS.B,cw=Math.max(46,Math.min(92,q.width*.145)),X=q.left+q.width*(A?.13:.87),Y=q.top+q.height*.33;
  document.querySelectorAll(".sccd."+(A?"l":"r")).forEach(e=>e.remove());AU.sfx("sccard"+T);
  const el=document.createElement("div");el.className=`sccd ${A?"l":"r"} t${T}`;el.setAttribute("aria-hidden","true");el.style.cssText=`left:${X}px;top:${Y}px;--rc:${rc};--cw:${cw}px`;el.innerHTML=`${T>1?'<i class="scray"></i>':""}<span class="scfl">${scMini(sc.id,"pop")}<i class="scsh"></i></span><b class="sctx">${esc(sc.t)}</b>`;document.body.appendChild(el);const L=rm?1300:T>2?1750:T>1?1500:1250;
  if(rm){setTimeout(()=>el.remove(),L);return;}const fl=el.querySelector(".scfl"),tx=el.querySelector(".sctx"),d=A?-1:1;
  mcAnim(fl,[{transform:`perspective(500px) translate(${d*q.width*.2}px,${q.height*.62}px) rotateY(${d*-420}deg) scale(.35)`,opacity:0,easing:"cubic-bezier(.2,.8,.4,1)"},{transform:`perspective(500px) translate(0,-10px) rotateY(${d*-14}deg) scale(1.28)`,opacity:1,offset:.24},{transform:"perspective(500px) translate(0,3px) rotateY(0deg) scale(.96)",offset:.33},{transform:"perspective(500px) rotateY(0deg) scale(1)",offset:.4},{transform:`perspective(500px) translateY(-3px) rotateY(${d*10}deg) scale(1.02)`,offset:.7},{transform:"perspective(500px) rotateY(0deg) scale(1.16)",opacity:1,offset:.8,filter:"brightness(1)"},{transform:"perspective(500px) scale(1.32)",opacity:0,filter:"brightness(3)"}],{duration:L,easing:"linear",fill:"both"});
  mcAnim(tx,[{transform:"translateX(-50%) scale(0)"},{transform:"translateX(-50%) scale(0)",offset:.26},{transform:"translateX(-50%) scale(1.4)",offset:.34},{transform:"translateX(-50%) scale(1)",offset:.42},{transform:"translateX(-50%) scale(1)",opacity:1,offset:.84},{transform:"translateX(-50%) translateY(-12px)",opacity:0}],{duration:L,easing:"linear",fill:"both"});
  /* it breaks into sparks that find her */
  setTimeout(()=>{const p=st.getBoundingClientRect(),W=FS.cv?FS.cv.width:960,sx=p.left+(s?s.x/W:A?.4:.6)*p.width,sy=p.top+p.height*.56,N=[10,14,22,34][T];for(let i=0;i<N;i++){const e=document.createElement("i"),a=i/N*6.283,r=cw*(.4+sxR(i)*.75),x0=X+Math.cos(a)*r,y0=Y+Math.sin(a)*r*1.2;e.className="payk";e.style.background=T>2?["#ff7ac8","#ffe07a","#7ae0ff","#b48aff","#8dff9a"][i%5]:i%3?rc:"#fff";e.style.width=e.style.height=(5+i%3*2)+"px";document.body.appendChild(e);const B=mcAnim(e,[{transform:`translate(${X+(sxR(i+4)-.5)*cw*.7}px,${Y+(sxR(i+8)-.5)*cw}px) scale(1)`,opacity:1},{transform:`translate(${x0}px,${y0}px) scale(1.5)`,offset:.35,easing:"cubic-bezier(.6,0,.9,.5)"},{transform:`translate(${sx}px,${sy+(sxR(i+2)-.5)*p.height*.2}px) scale(.5)`,opacity:1}],{duration:430+sxR(i+6)*130,easing:"ease-out",fill:"both"});if(B)B.onfinish=()=>e.remove();else e.remove();}
    if(s&&FS.fx){const t0=performance.now()-(FS.lag||0)+430;FS.fx.push({sx:1,k:"card",s,x:s.x,t0,col:rc[0]==="#"&&rc.length===7?rc:"#ffd34a",r:T});if(T>1)FS.fx.push({ring:1,x:s.x,y:(FS.cv?FS.cv.height:540)*.55,t0,col:rc});setTimeout(()=>AU.sfx("sccin"),420);}},L*.78);setTimeout(()=>el.remove(),L);};
for(let T=0;T<4;T++)FXN["sccard"+T]=(D,t)=>{SV.n(D,t,"bandpass",620,.9,.2,.24,3800,.06);SV.wood(D,t+.27,.16,1);[76,81,84,88].slice(0,2+Math.min(2,T)).forEach((m,i)=>SV.mal(D,t+.29+i*.055,m,.16));if(T>0)SV.bell(D,t+.4,91,.05);if(T>1){SV.ching(D,t+.3,.12);SV.tum(D,t+.28,.26);}if(T>2){SV.tum(D,t+.4,.34);[88,91,96,100].forEach((m,i)=>SV.mal(D,t+.52+i*.055,m,.13));SV.bell(D,t+.74,103,.05);SC.duck(.5,.8);}};
FXN.sccin=(D,t)=>{SV.n(D,t,"bandpass",3200,1,.14,.16,700,.02);SV.mal(D,t+.05,79,.12);SV.mal(D,t+.1,86,.14);};
