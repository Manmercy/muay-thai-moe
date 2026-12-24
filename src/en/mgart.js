/* v1.91.538 (Man, 24 Dec: "check the bugs in the mini-games, the new ones and the old ones; prettier and more fun, but the same buttons, nothing strange, not too hard").
   RMK = the small pixel-drawing kit every mini-game shares, then the stages of the camp's own games: the kick bag, Auntie Taew's somtam stall and the tug of war.
   Rules, notes, timing and buttons stay in src/quest.js; this file only paints. */
const RMK={
 css(){if(document.getElementById("rm-css"))return;const s=document.createElement("style");s.id="rm-css";s.textContent=`
.mgame.rm{padding:8px;overflow:hidden;background:#0c0818}
.mgame.rm .rmbox{width:min(480px,100%);height:calc(100dvh - 16px);max-height:860px;padding:8px;gap:8px;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
.rmhud{display:flex;align-items:center;gap:8px;min-height:40px;font-weight:700}.rmhud img{width:40px;height:40px;image-rendering:pixelated;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;background:#1a1230}.rmhud .sp{flex:1;min-width:0}.rmhud>span:not(.sp){flex:none;white-space:nowrap}.rmhud small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rmhud small{display:block;font-weight:500;opacity:.8}.rmhud b{font-variant-numeric:tabular-nums}
.rmst{position:relative;min-height:0;overflow:hidden;box-shadow:inset 0 0 0 3px #6b5a9a;background:#120c22;touch-action:none}.rmst canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.rmfx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.rmpop{position:absolute;transform:translate(-50%,-50%);font-weight:800;font-size:20px;white-space:nowrap;color:#fff;text-shadow:2px 2px 0 #120c22,-2px 2px 0 #120c22,2px -2px 0 #120c22,-2px -2px 0 #120c22;animation:rmpop .8s steps(12) both}.rmpop.p{color:#ffd34d;font-size:26px}.rmpop.g{color:#a8e67a}.rmpop.m{color:#c9bfe6}.rmpop.big{font-size:min(34px,8.4vw)}
@keyframes rmpop{0%{transform:translate(-50%,-30%) scale(.6)}20%{transform:translate(-50%,-60%) scale(1.15)}40%{transform:translate(-50%,-60%) scale(1)}75%{opacity:1}100%{transform:translate(-50%,-120%);opacity:0}}
.rmpan{position:absolute;left:10px;right:10px;bottom:10px;max-width:560px;margin:0 auto;padding:12px;background:rgba(24,16,44,.94);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d;display:grid;gap:8px}.rmpan[hidden]{display:none}
.rmpan h3{margin:0;text-align:center;font-size:20px;color:#ffe9b0}.rmpan p{margin:0}.rmpan .who{display:flex;gap:10px;align-items:center}.rmpan .who img{width:56px;height:56px;flex:none;image-rendering:pixelated;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}.rmpan .res{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-weight:600}
.rmstar{display:flex;justify-content:center;gap:6px}.rmstar i{width:36px;height:36px;background:#4a3f6b;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}.rmstar i.on{background:#ffd34d;animation:rmst .4s steps(6) both;animation-delay:calc(var(--i)*.18s)}@keyframes rmst{0%{transform:scale(0)}70%{transform:scale(1.35)}100%{transform:scale(1)}}
.rmctl{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.rmctl .btn{min-height:64px;margin:0;font-size:19px;touch-action:manipulation}.rmctl .btn.hot{background:#e8b23a;color:#1a1208;animation:rmhot .5s steps(2) infinite}@keyframes rmhot{50%{filter:brightness(1.25)}}.rmctl .btn:disabled{opacity:.45}
.rmbar{flex:1;height:16px;background:#1a1230;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;position:relative}.rmbar b{position:absolute;left:0;top:0;bottom:0;background:#4ec3e0}.rmbar.low b{background:#ff6b6b}
.rmfeed{position:absolute;left:8px;right:8px;display:grid;gap:3px;font-size:13px;pointer-events:none}.rmfeed p{margin:0;padding:2px 8px;width:max-content;max-width:100%;background:rgba(12,8,24,.78);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rmfeed p.h{color:#ff9d9d}.rmfeed p.c{color:#9be0ff}.rmfeed p.m{color:#ffd34d}
@media (min-width:900px) and (min-height:560px){.mgame.rm .rmbox{width:min(1080px,94vw);max-height:none;padding:12px}.rmpan{bottom:24px;padding:16px}.rmctl{max-width:640px;width:100%;margin:0 auto}}
@media (max-height:600px){.rmctl .btn{min-height:52px}.rmpan .who img{width:44px;height:44px}.rmstar i{width:28px;height:28px}}
@media (prefers-reduced-motion:reduce){.rmpop,.rmstar i.on,.rmctl .btn.hot{animation-duration:.01s;animation-iteration-count:1}.rmpop{animation:none}}`;document.head.appendChild(s);},
 shell(id){this.css();let el=document.getElementById(id);if(!el){el=document.createElement("div");el.id=id;document.body.appendChild(el);el.addEventListener("click",e=>{if(performance.now()-(el._at||0)<380&&e.target.closest(".rmctl")){e.stopPropagation();e.preventDefault();}},true);}el.className="mgame rm";
  el.innerHTML=`<div class="mbox px rmbox"><div class="rmhud"></div><div class="rmst"><canvas></canvas><div class="rmfx"></div><div class="rmpan" hidden></div></div><div class="rmctl"></div></div>`;return el;},
 /* a canvas painted in the game's own units but at the screen's real pixels: sharp on phones, wider on a computer. base = the units the old fixed canvas had */
 stage(cv,bw,bh){const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(!w||!h)return null;const k=Math.min(w/bw,h/bh);if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);}
  const x=cv.getContext("2d");x.setTransform(k*r,0,0,k*r,0,0);x.imageSmoothingEnabled=false;return {x,W:w/k,H:h/k};},
 q:(M,c)=>{const e=M.el();return e&&e.querySelector(c);},
 hud(M,h){const e=RMK.q(M,".rmhud");if(e)e.innerHTML=h;},ctl(M,h){const e=RMK.q(M,".rmctl");if(e){e.innerHTML=h;M.el()._at=performance.now();}},
 pan(M,h){const e=RMK.q(M,".rmpan");if(e){e.hidden=!h;e.innerHTML=h||"";}},
 who:(id,m,t)=>`<div class="who"><img src="${faceSrc(id,m)}" alt=""><p>${esc(t)}</p></div>`,
 stars:n=>`<div class="rmstar" aria-label="${n}/3">${[0,1,2].map(i=>`<i class="${i<n?"on":""}" style="--i:${i}"></i>`).join("")}</div>`,
 pop(M,x,y,t,c){const f=RMK.q(M,".rmfx");if(!f)return;while(f.children.length>5)f.firstChild.remove();const e=document.createElement("span");e.className="rmpop "+(c||"");e.textContent=t;f.appendChild(e);const w=e.offsetWidth/2+6;e.style.left=Math.max(w,Math.min(f.clientWidth-w,x))+"px";e.style.top=Math.max(34,y)+"px";setTimeout(()=>e.remove(),820);},
 sfx(k){try{AU.sfx&&AU.sfx(k);}catch(e){}},
 calm:()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches||pfxCalm();}catch(e){return false;}},
 music(S,m){try{S.pm=AU.playing?AU.mode:null;if(m)AU.startMusic(m);else AU.stopMusic();}catch(e){}},
 back(S){try{AU.startMusic(S.pm||"hub");}catch(e){}},
 /* one rAF per open game; time lost in a hidden tab is handed to M.skip so nothing is missed while away */
 loop(M){const S=M.st;let last=performance.now();const tk=()=>{const el=M.el();if(M.st!==S||!el)return;const now=performance.now();let dt=(now-last)/1000;last=now;if(dt>.4){M.skip&&M.skip(dt);dt=.016;}dt=Math.min(.05,dt);
   const cv=el.querySelector("canvas"),W=cv.clientWidth,H=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r);}
    S.W=W;S.H=H;M.step&&M.step(dt,now);if(M.st!==S)return;const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);x.imageSmoothingEnabled=false;M.paint(x,W,H,now);}requestAnimationFrame(tk);};requestAnimationFrame(tk);},
 /* small shapes drawn at art-pixel size, snapped to hard edges and outlined, so they sit with the sprites */
 C:{},
 pix(k,w,h,fn,line){if(this.C[k])return this.C[k];const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});fn(x);const D=x.getImageData(0,0,w,h),d=D.data,A=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){A[i]=d[i*4+3]>110?1:0;d[i*4+3]=A[i]?255:0;for(let j=0;j<3;j++)d[i*4+j]=Math.round(d[i*4+j]/12)*12;}
  if(line!==false){const L=line||[26,14,30];for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=y*w+q;if(A[i])continue;if((q&&A[i-1])||(q<w-1&&A[i+1])||(y&&A[i-w])||(y<h-1&&A[i+w])){d[i*4]=L[0];d[i*4+1]=L[1];d[i*4+2]=L[2];d[i*4+3]=255;}}}
  x.putImageData(D,0,0);return this.C[k]=c;},
 poly(x,c,...p){x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill();},
 put(x,c,cx,cy,sc,o={}){x.save();x.translate(cx,cy);if(o.r)x.rotate(o.r);if(o.f)x.scale(-1,1);if(o.a!=null)x.globalAlpha=o.a;x.drawImage(c,-c.width*sc*(o.ax==null?.5:o.ax),-c.height*sc*(o.ay==null?.5:o.ay),c.width*sc,c.height*sc);x.restore();},
 cover(x,name,X,Y,W,H,fx=.5,fy=.5,z=1){const im=img(name);if(!im.complete||!im.naturalWidth)return false;const r=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,sw=W/r,sh=H/r;x.save();x.imageSmoothingEnabled=true;x.drawImage(im,(im.naturalWidth-sw)*fx,(im.naturalHeight-sh)*fy,sw,sh,X,Y,W,H);x.restore();return true;},
 grad(x,X,Y,W,H,...st){const g=x.createLinearGradient(0,Y,0,Y+H);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));x.fillStyle=g;x.fillRect(X,Y,W,H);},
 /* chunky particles */
 burst(S,x,y,n,cols,v=160,g=260,life=.8,sz=5){S.P=S.P||[];if(RMK.calm())n=Math.min(6,n);for(let i=0;i<n;i++){const a=Math.random()*6.283,s=v*(.35+Math.random()*.65);S.P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g,l:life*(.6+Math.random()*.4),t:0,c:cols[i%cols.length],s:sz*(.7+Math.random()*.6)});}},
 parts(S,x,dt){const P=S.P;if(!P)return;for(const p of P){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const s=Math.max(2,Math.round(p.s*(1-p.t/p.l*.6)));x.fillStyle=p.c;x.fillRect(Math.round(p.x-s/2),Math.round(p.y-s/2),s,s);}S.P=P.filter(p=>p.t<p.l);},
 heart(){return this.pix("heart",13,12,x=>{x.fillStyle="#ff5a9a";[[2,1,3,1],[8,1,3,1],[1,2,5,1],[7,2,5,1],[1,3,11,3],[2,6,9,1],[3,7,7,1],[4,8,5,1],[5,9,3,1],[6,10,1,1]].forEach(r=>x.fillRect(...r));x.fillStyle="#ffc2dc";x.fillRect(3,3,2,2);});}};

/* ---------- the camp's rhythm games: same lane, same drum, a real stage behind them ---------- */
const MGA={
 F:'"Chakra Petch","IBM Plex Sans Thai",sans-serif',
 txt(x,t,X,Y,sz,col,st="#120c22",lw=5,al="center"){x.font=`900 ${sz}px ${this.F}`;x.textAlign=al;x.lineJoin="round";x.lineWidth=lw;x.strokeStyle=st;x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y);},
 bag(){return RMK.pix("mgbag",40,112,x=>{x.fillStyle="#8a8794";for(let i=0;i<7;i++){x.fillRect(19,i*3,2,2);x.fillRect(19-i,14+i*1.6,2,2);x.fillRect(19+i,14+i*1.6,2,2);}
   x.fillStyle="#7d1420";x.beginPath();x.roundRect(5,24,30,84,7);x.fill();x.fillStyle="#c3283a";x.beginPath();x.roundRect(6,24,26,82,6);x.fill();x.fillStyle="#e2465a";x.fillRect(9,28,8,72);x.fillStyle="#ff8a94";x.fillRect(11,32,3,30);x.fillRect(11,66,3,8);
   x.fillStyle="#2a1a24";x.fillRect(5,34,30,5);x.fillRect(5,92,30,5);x.fillStyle="#f0c24a";x.fillRect(17,35,5,3);x.fillRect(17,93,5,3);
   x.fillStyle="#f3dfb8";x.fillRect(5,58,30,9);x.fillStyle="#d9b878";x.fillRect(5,65,30,2);x.fillStyle="#2f62b8";x.fillRect(5,61,30,3);});},
 mortar(){return RMK.pix("mgmortar",56,46,x=>{RMK.poly(x,"#8a4a26",6,10,50,10,46,40,38,45,18,45,10,40);RMK.poly(x,"#b86a3a",6,10,40,10,35,40,28,44,18,44,10,40);RMK.poly(x,"#d9905a",9,12,18,12,18,40,14,38);x.fillStyle="#5e2f16";x.fillRect(5,7,46,6);x.fillStyle="#c97a46";x.fillRect(5,5,46,4);x.fillStyle="#7a3e1e";x.fillRect(12,24,32,2);x.fillRect(13,29,30,2);
   x.fillStyle="#b9e07a";for(const q of [[12,2,8,4],[24,1,9,5],[36,2,7,4]])x.fillRect(...q);x.fillStyle="#e8f5b0";for(const q of [[17,1,6,2],[30,0,5,2]])x.fillRect(...q);x.fillStyle="#e8402f";x.fillRect(20,2,5,4);x.fillRect(33,3,4,3);x.fillStyle="#3f9a3f";x.fillRect(10,4,3,2);});},
 pestle(){return RMK.pix("mgpestle",14,62,x=>{x.fillStyle="#a8743e";x.beginPath();x.roundRect(3,1,8,58,4);x.fill();x.fillStyle="#d2a066";x.fillRect(4,3,3,52);x.fillStyle="#7c5228";x.beginPath();x.roundRect(1,44,12,16,5);x.fill();x.fillStyle="#b98650";x.fillRect(3,46,3,11);});},
 plate(){return RMK.pix("mgplate",34,16,x=>{x.fillStyle="#dfe6ee";x.beginPath();x.ellipse(17,11,15,4,0,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.ellipse(17,10,13,3,0,0,7);x.fill();x.fillStyle="#b9e07a";x.beginPath();x.ellipse(17,7,9,4,0,0,7);x.fill();x.fillStyle="#e8f5b0";x.fillRect(12,4,4,2);x.fillRect(19,5,5,2);x.fillStyle="#e8402f";x.fillRect(15,6,3,2);x.fillRect(22,7,3,2);x.fillStyle="#7a4a2a";x.fillRect(10,7,2,2);x.fillRect(18,3,2,2);});},
 basket(k){return RMK.pix("mgbk"+k,30,22,x=>{x.fillStyle=["#7ab84a","#e8402f","#f2e6c8"][k];for(const q of [[8,8,5],[15,6,5],[22,8,5]]){x.beginPath();x.arc(...q,0,7);x.fill();}x.fillStyle=["#a8dc72","#ff7a62","#fffaf0"][k];x.fillRect(7,5,3,2);x.fillRect(14,3,3,2);x.fillRect(21,5,3,2);RMK.poly(x,"#b9854a",2,10,28,10,24,21,6,21);x.fillStyle="#d9a868";for(let i=0;i<5;i++)x.fillRect(4+i*5,12,3,3);x.fillStyle="#8a5c2c";x.fillRect(3,16,24,2);});},
 /* everything behind the note lane. H is the full height in game units, the lane keeps its 78 at the bottom */
 stage(B,x,W,H,t,pul,bph){const S=B.st,f=G.F[S.id],SH=H-78,tam=S.mode==="somtam",z=Math.max(1,Math.min(SH/222,W/290,1.75)),cx=W/2-(W<420&&!tam&&!S.duel?16:0),fy=SH-20,now=performance.now(),dt=(t-S.hitT)*1000,hit=dt>=0&&dt<450,beat=t>0?Math.floor(t/S.beat):0,calm=RMK.calm(),hot=S.combo>=10;
  const bi=S.bgImg;if(bi&&bi.complete&&bi.naturalWidth){const r=Math.max(W/bi.naturalWidth,SH/bi.naturalHeight)*(calm?1:1+pul*.006),bw=bi.naturalWidth*r,bh=bi.naturalHeight*r;x.save();x.beginPath();x.rect(0,0,W,SH);x.clip();x.imageSmoothingEnabled=true;x.drawImage(bi,(W-bw)/2,(SH-bh)*.7,bw,bh);x.restore();RMK.grad(x,0,0,W,SH,"rgba(16,10,30,.05)","rgba(16,10,30,.12)","rgba(16,10,30,.55)");}else RMK.grad(x,0,0,W,SH,"#2a1d4a","#4a2f5a");
  /* ten in a row and the place warms up */
  if(hot){const a=Math.min(.34,.12+S.combo*.006)*(.75+pul*.25);const g=x.createRadialGradient(cx,fy-60,10,cx,fy-60,W*.7);g.addColorStop(0,`rgba(255,196,70,${a})`);g.addColorStop(1,"rgba(255,140,60,0)");x.fillStyle=g;x.fillRect(0,0,W,SH);if(!calm)for(let i=0;i<9;i++){const q=(now/1400+i*.37)%1;x.fillStyle=i%2?"#ffd34a":"#ff9a4a";x.globalAlpha=1-q;const s=i%3?3:5;x.fillRect((i*83.7)%W+Math.sin(q*6+i)*8,fy-q*(SH*.75),s,s);x.globalAlpha=1;}}
  const shd=(X,w)=>{x.fillStyle="rgba(10,6,20,.38)";x.beginPath();x.ellipse(X,fy-1,w,w*.15,0,0,7);x.fill();},ch=180*z*.92,fx=cx-(tam?46:40)*z;
  /* who is watching: the champion in a duel, Kru Daeng by the bag, the queue at the stall */
  if(S.duel&&S.duel.opp){const X=Math.max(38*z,fx-(W>520?150:104)*z);shd(X,26*z);drawFrame(x,img(spriteFile(S.duel.opp+"_sheet")),S.mode==="bag"?(beat%2?ROW.knee:ROW.guard):(beat%2?ROW.punch:ROW.guard),beat%2?(bph<.45?2:3):beat%4,X,fy,112*z,false);}
  if(!tam&&!S.duel&&W>300){const X=Math.min(W-26*z,cx+(W>520?150:128)*z),up=hot||S.cpop&&t-S.cpop.t<1.2;shd(X,24*z);drawFrame(x,img("coach_daeng_"+(typeof xmasOn==="function"&&xmasOn()?"xmas_":"")+"sheet.webp"),up?ROW.win:ROW.idle,up?(beat%2?3:2):Math.floor(now/320)%4,X,fy-(up&&!calm?pul*6:0),(W>520?106:92)*z,true);}
  if(tam)this.tam(B,x,W,SH,t,z,cx,fy,hit,dt,shd,ch,fx,now,calm);
  else{const sw=hit?Math.sin(dt/85)*Math.max(0,1-dt/450)*(S.hitK==="L"?.2:.13):Math.sin(now/800)*.018,bx=cx+44*z,sc=1.5*z,b=this.bag(),top=Math.max(-14*z,fy-(112*sc+30*z));const by=Math.max(0,top-7*z);x.fillStyle="#2c1a10";x.fillRect(0,by-1,W,11*z);x.fillStyle="#7a4e2a";x.fillRect(0,by,W,9*z);x.fillStyle="#a8703e";x.fillRect(0,by,W,2.5*z);x.fillStyle="#5a3818";for(let q=-20;q<W;q+=64)x.fillRect(q+(q%3)*4,by+5*z,34,1.5*z);x.fillStyle="#d8c08a";x.fillRect(bx-7*z,by-2*z,14*z,13*z);x.fillStyle="#a8895a";for(let i=0;i<4;i++)x.fillRect(bx-7*z,by+(i*3.4-1)*z,14*z,1.2*z);shd(bx,24*z);
   x.save();x.translate(bx,top);x.rotate(-sw);x.drawImage(b,-20*sc*(hit&&dt<90?.92:1),0,40*sc*(hit&&dt<90?.92:1),112*sc);x.restore();shd(fx,40*z);}
  const row=hit?(tam?"punch":S.hitK==="L"?"knee":"punch"):(tam?"idle":"guard"),fr=hit?Math.min(3,Math.floor(dt/90)):Math.floor(now/260)%4;if(!tam)try{drawFrame(x,sheetFor(f),ROW[row],fr,fx,fy-(hit||calm?0:pul*2),ch,false);}catch(e){}
  const L=S.fx[S.fx.length-1];if(L&&L.q!=="miss"&&hit){const px=tam?cx+34*z:cx+26*z,py=tam?fy-62*z:fy-(S.hitK==="L"?84:92)*z;pfxDraw(x,"crit-hit",px,py,dt,(L.q==="perfect"?1.05:.7)*z);}},
 /* Auntie Taew's stall: her, the table, the mortar, plates going out to a queue; Jae Pla's stall across the lane */
 tam(B,x,W,SH,t,z,cx,fy,hit,dt,shd,ch,fx,now,calm){const S=B.st,f=G.F[S.id],wide=W>520,mx=cx+34*z,ty=fy-40*z,tw=(wide?230:150)*z,tx=cx-(wide?18:6)*z,bob=calm?0:Math.sin(now/420)*2*z;
  const vend=(k,X,Y,h,bb)=>{const im=img(k);if(!im.complete||!im.naturalWidth)return;const sh=im.naturalHeight*.52,w=im.naturalWidth*h/sh;x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(im,0,0,im.naturalWidth,sh,X-w/2,Y-h+bb,w,h);x.restore();};
  if(!S.duel){/* the rival */const s=z*(wide?1.05:.62),rx=wide?cx-250*z:5,ry=wide?fy-118*s:fy-176*z;if(!wide){x.fillStyle="rgba(10,6,20,.3)";x.beginPath();x.ellipse(rx+49*s,ry+116*s,54*s,7*s,0,0,7);x.fill();}x.fillStyle="#5a3e24";x.fillRect(rx+5*s,ry+10*s,5*s,108*s);x.fillRect(rx+87*s,ry+10*s,5*s,108*s);vend("npc_vendor_green.webp",rx+46*s,ry+80*s,66*s,Math.max(0,Math.sin(t/S.beat*Math.PI))*-3*s);
   x.fillStyle="#8a5c34";x.fillRect(rx,ry+76*s,98*s,8*s);x.fillStyle="#2f7a48";x.fillRect(rx+2*s,ry+84*s,94*s,30*s);x.fillStyle="#27663c";for(let i=0;i<5;i++)x.fillRect(rx+(8+i*19)*s,ry+84*s,8*s,30*s);RMK.put(x,this.mortar(),rx+74*s,ry+78*s,.62*s,{ay:1});
   for(let i=0;i<7;i++){x.fillStyle=i%2?"#f3f7f0":"#2f8a50";x.fillRect(rx+(-4+i*15.2)*s,ry-6*s,15.4*s,18*s);x.beginPath();x.arc(rx+(3.6+i*15.2)*s,ry+12*s,7.6*s,0,Math.PI);x.fill();}this.txt(x,"Jae Pla's Som Tam",rx+49*s,ry+6*s,Math.max(9.5,10*s),"#fff","#14361f",3);}
  shd(fx,40*z);try{const row=hit?"punch":"idle";drawFrame(x,sheetFor(f),ROW[row],hit?Math.min(3,Math.floor(dt/90)):Math.floor(now/260)%4,fx,fy-(hit||calm?0:0),ch,false);}catch(e){}
  if(wide)vend("npc_vendor_red.webp",cx+118*z,ty+6*z,126*z,bob);
  /* table with a checked cloth */
  const t0=wide?tx:mx-46*z,t1=wide?tx+tw:Math.min(W-46*z,mx+tw*.62);x.fillStyle="#7a4e2a";x.fillRect(t0,ty,t1-t0,8*z);x.fillStyle="#a8703e";x.fillRect(t0,ty,t1-t0,3*z);for(let i=0,w=9*z;t0+i*w<t1;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?"#f6ede0":"#d2404a";x.fillRect(t0+i*w,ty+8*z+j*7*z,Math.min(w,t1-t0-i*w),7*z);}x.fillStyle="rgba(20,8,16,.25)";x.fillRect(t0,ty+25*z,t1-t0,4*z);
  const py=hit&&S.hitK==="L"?Math.min(1,dt/60)*20*Math.max(0,1-(dt-60)/280):0,pr=hit&&S.hitK==="R"?Math.sin(dt/42)*.32*Math.max(0,1-dt/420):0,m=this.mortar(),ms=1.25*z;
  RMK.put(x,this.pestle(),mx+4*z,ty+4*z-32*z+py*z,1.25*z,{ay:.86,r:pr+.1});x.save();x.beginPath();x.rect(mx-60*z,ty-50*z+6*ms,120*z,70*z);x.clip();RMK.put(x,m,mx,ty+4*z+(py>12?1.5*z:0),ms,{ay:1});x.restore();
  if(hit&&!calm){for(let i=0;i<5;i++){const q=dt/420;if(q>1)break;x.fillStyle=["#b9e07a","#e8402f","#e8f5b0","#b9e07a","#ffd34a"][i];x.fillRect(mx+(i-2)*(9+q*26)*z,ty-54*z-Math.sin(q*Math.PI)*(22+i%2*12)*z,5*z,3*z);}}
  RMK.put(x,this.basket(0),mx+(wide?58:50)*z,ty+3*z,(wide?1.15:.9)*z,{ay:1});if(wide){RMK.put(x,this.basket(1),mx+96*z,ty+3*z,1.15*z,{ay:1});RMK.put(x,this.basket(2),mx+134*z,ty+3*z,1.15*z,{ay:1});}
  if(!S.duel){/* a plate every 220 points, and somebody happy to take it */const n=Math.floor(S.score/220);if(n!==S.pl){if(S.pl!=null&&n>S.pl){S.plT=t;}S.pl=n;}
   const Q=["oi","wit","bunruean","som"].map(k=>img("staff_"+k+"_sheet.webp")),e=S.plT!=null?t-S.plT:9,sl=Math.min(1,Math.max(0,e-.45)/.5),gap=(wide?62:40)*z,x0=wide?cx+212*z:W-27*z,ql=wide?3:1;
   for(let i=ql;i>=0;i--){const g=Q[(n+i)%4];if(!g)continue;const leave=e<.95&&i===0,X=x0+(i-1+(e<.95?1-sl:0))*gap*(wide?1:.9);if(i===0&&!leave)continue;if(leave){const o=Q[(n+3)%4];if(o&&e<.45){shd(X,18*z);drawFrame(x,o,ROW.win,2+Math.floor(now/140)%2,x0,fy-Math.abs(Math.sin(e*9))*6*z,96*z,true);}else if(o){x.save();x.globalAlpha=1-sl;drawFrame(x,o,ROW.walk,Math.floor(now/110)%4,x0+sl*50*z,fy,96*z,false);x.restore();}continue;}shd(X,18*z);drawFrame(x,g,ROW.idle,Math.floor(now/300+i)%4,X,fy,96*z,true);}
   if(e<.45){const q=e/.45,X0=mx+16*z,X1=x0-18*z;RMK.put(x,this.plate(),X0+(X1-X0)*q,ty-14*z-Math.sin(q*Math.PI)*34*z,1.15*z);}}},
 /* the note lane, unchanged in layout: red big = left button, blue small = right */
 note(L){return RMK.pix("mgnote"+(L?1:0),L?42:34,L?42:34,x=>{const r=L?20:16,c=L?21:17;x.fillStyle="#2a120e";x.beginPath();x.arc(c,c,r-.5,0,7);x.fill();x.fillStyle=L?"#fbe9c8":"#eaf4ff";x.beginPath();x.arc(c,c,r-2,0,7);x.fill();x.fillStyle=L?"#e2443c":"#3c8be2";x.beginPath();x.arc(c,c,r-4.5,0,7);x.fill();x.fillStyle=L?"#ff8a78":"#8ac4ff";x.beginPath();x.arc(c-r*.28,c-r*.34,r*.26,0,7);x.fill();x.fillStyle=L?"#a82a26":"#2563ad";x.beginPath();x.arc(c,c+1,r-5,.35,2.8);x.lineTo(c,c+r*.45);x.fill();},[12,8,22]);},

 /* ---------- tug of war ---------- */
 tug(S,now){const cv=document.getElementById("tgcv"),st=cv&&RMK.stage(cv,360,200);if(!st)return;const {x,W,H}=st,dt=Math.min(.05,S.pn?(now-S.pn)/1000:.016),t=now/1000,calm=RMK.calm();S.pn=now;
  if(!S.tm)S.tm=["me","tiger"].map(k=>{try{return spSquad(k).slice(0,4);}catch(e){return [];}});
  const im=img("bg_sportsday.webp"),gy=H*.5;if(im.complete&&im.naturalWidth){const r=Math.max(W/1280,(H*1.02)/720),w=W/r,h=H/r;x.save();x.imageSmoothingEnabled=true;x.drawImage(im,(1280-w)*.45,Math.max(0,(720-h)*.55),w,h,0,0,W,H);x.restore();}else RMK.grad(x,0,0,W,H,"#8fc8f0","#6aa84a");
  RMK.grad(x,0,gy,W,H-gy,"rgba(20,40,10,0)","rgba(20,40,10,.28)");
  const wd=W>H*1.5,n=wd?4:3,sh=Math.min(H*.56,W*(wd?.25:.35),170),fy=H-Math.max(12,H*(H>W?.2:.1)),gap=Math.min(sh*.5,(W/2-sh*.24)/(n+.85)),pv=S.vis==null?0:S.vis;S.vis=pv+(Math.max(-1,Math.min(1,S.p))-pv)*Math.min(1,dt*9);const mv=Math.min(W*.2,gap*1.7),off=-S.vis*mv,cx=W/2-off*.6/* the camera goes along with the rope, so nobody is pulled out of the picture */,hv=Math.max(0,1-(now-(S.hv||-9e3))/420),ot=Math.max(0,Math.sin(t*1.7))*.5;
  /* centre line and the two marks to reach */
  x.fillStyle="#fff";x.fillRect(cx-2,fy-sh*.1,4,sh*.2);for(const s of [-1,1]){x.fillStyle=s<0?"#ff6a5a":"#ffd34a";x.fillRect(cx+s*mv-2,fy-sh*.08,4,sh*.16);}
  const ry=fy-sh*.4,won=S.done?(S.p>0?1:-1):0;
  const man=(f,X,flip,lean,row,fr,dy)=>{x.fillStyle="rgba(10,20,6,.32)";x.beginPath();x.ellipse(X,fy,sh*.24,sh*.05,0,0,7);x.fill();x.save();x.translate(X,fy+dy);x.rotate(lean);try{drawFrame(x,sheetFor(f),row,fr,0,0,sh,flip);}catch(e){}x.restore();};
  const rope=()=>{const a=cx+off-gap*(n+.35),b=cx+off+gap*(n+.35),wv=q=>won||calm?0:Math.sin(t*22+q)*hv*2;x.lineCap="round";for(const [w,c,d] of [[8,"#3a2412",0],[5,"#c8a46a",0],[2,"#ecd39c",-1.5]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(a,ry+d);for(let i=1;i<=12;i++){const q=i/12;x.lineTo(a+(b-a)*q,ry+d+wv(i)+(won?Math.sin(q*Math.PI)*8:0));}x.stroke();}x.fillStyle="#8a6636";for(let q=a;q<b;q+=9)x.fillRect(q,ry-2,2,4);
   const X=cx+off;x.fillStyle="#fff";x.fillRect(X-3,ry-4,6,16);RMK.poly(x,"#e23b4e",X-2,ry+4,X+16,ry+10+Math.sin(t*7)*2,X-2,ry+17);};
  const side=(k,s)=>{const T=S.tm[k]||[],mine=k===0;for(let i=n-1;i>=0;i--){const f=T[i%Math.max(1,T.length)];if(!f)continue;const X=cx+off+s*gap*(i+.95),pull=mine?hv:ot,win=won&&(won>0)===mine,lose=won&&!win;
    if(win)man(f,X,!mine,0,ROW.win,2+Math.floor(t*4+i)%2,-Math.abs(Math.sin(t*6+i))*5);else if(lose)man(f,X-s*sh*.12,!mine,-s*.32,ROW.guard,0,0);else man(f,X,!mine,s*(.13+pull*.16)+(calm?0:Math.sin(t*3+i)*.015),ROW.guard,Math.floor(t*5+i)%4,0);
    if(mine&&hv>.3&&!calm){x.fillStyle=`rgba(240,226,190,${hv*.7})`;const q=(1-hv)*18;x.fillRect(X+q,fy-4-q*.4,6,5);x.fillRect(X+8+q*1.3,fy-2-q*.2,4,4);}}};
  side(1,1);side(0,-1);rope();
  if(hv>0&&!won)this.txt(x,"Heave!!",cx+off-gap*1.6,ry-sh*.62-(1-hv)*10,26+hv*8,"#ffd34a","#5a1408",6);}};
