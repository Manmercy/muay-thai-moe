/* ================= v1.91.577 (Man, 28 Dec 2026): Kru Daeng's lost letters — the games =================
   "design the mini-games, a race or a bout or both in turns, make it fun" · "finish Kru Daeng's mini-games" · "they should be full of energy, tight, quick".
   One finger each, half a minute at most, never a dead end: losing means "again", at once, for free.
   DLW  the students of Sor Ronan: the same face four times, told apart by the colour they wear (one sheet, recoloured here)
   dlGame(id, X)  the frame all of them share: intro → play → out → end, tall keys, tap on the picture, keyboard
   DL1 two buckets up the hill (race) · DL2 which head has the envelope (shell game) · DL3 the emergency lighthouse (send the sun from head to head) · DL5 the bald gate (strike when the shine is gone, three bouts)
   DL6 shouting to stop Kru Thongbai · DL7 reading his handwriting. The fourth letter is a real bout and needs no game of its own.
   Pictures (Man and Codex, 28 Dec): bald_sheet and bald_extra_sheet are the four students, one drawing for all of them, the mustard shirt turned to each girl's colour; thong_sheet and thong_extra_sheet are Kru Thongbai; letters_items holds the props, 4x4. */
const DL_ART=["bald_sheet.webp",.076,.16,.56],DL_EX="bald_extra_sheet.webp",DL_THONG="thong_sheet.webp",DL_THEX="thong_extra_sheet.webp",DL_IT="letters_items.webp";
/* one prop: col, row on the 4x4 sheet, drawn w wide with its middle (or its foot, ay 1) at X,Y */
const dlItem=(x,c,r,X,Y,w,o={})=>{const im=img(DL_IT);if(!im.complete||!im.naturalWidth)return false;const q=im.naturalWidth/4;x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);if(o.f)x.scale(-1,1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?.5:o.ay),w,w);x.restore();return true;};
const DLW={sai:{n:"Sai",h:.135,c:"#ffcf4a"},wao:{n:"Wao",h:.37,c:"#6fe08a"},ngao:{n:"Ngao",h:.57,c:"#6ab8ff"},kliang:{n:"Kliang",h:.99,c:"#ff6a5a"}};
const DL_SH={};
function dlSheet(k,ex){const im=img(ex?DL_EX:DL_ART[0]),K=k+(ex?"_x":"");if(DL_SH[K])return DL_SH[K];if(!im.complete||!im.naturalWidth)return im;const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);
 try{const D=x.getImageData(0,0,c.width,c.height),d=D.data,H=DLW[k].h;for(let i=0;i<d.length;i+=4){if(d[i+3]<30)continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;if(s<DL_ART[3]||mx<.12)continue;const h=((mx===r?(g-b)/(mx-mn):mx===g?2+(b-r)/(mx-mn):4+(r-g)/(mx-mn))/6+1)%1;if(h<DL_ART[1]||h>DL_ART[2])continue;
   const q=H*6,f=q-Math.floor(q),S=Math.min(1,s*.96),V=Math.min(1,mx*(k==="sai"?1.18:1.04)),p=V*(1-S),a=V*(1-S*f),t=V*(1-S*(1-f)),o=[[V,t,p],[a,V,p],[p,V,t],[p,a,V],[t,p,V],[V,p,a]][Math.floor(q)%6];d[i]=o[0]*255;d[i+1]=o[1]*255;d[i+2]=o[2]*255;}x.putImageData(D,0,0);}catch(e){return im;}
 return DL_SH[K]=c;}
/* who goes: the girl on the trip who is asked first, or Kati */
const dlMe=()=>{const L=typeof roster==="function"?roster(G).filter(f=>f.canon&&!f.injury):[];return (L.find(f=>f.id==="kati")||L[0]||G.F.kati).id;};
const dlTx=(x,t,X,Y,sz,c,al)=>MGA.txt(x,t,X,Y,sz,c||"#fff","#120c22",Math.max(4,sz*.2),al||"center");
const dlR=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h));};
const dlShade=(x,X,Y,w)=>{x.fillStyle="rgba(18,10,28,.4)";for(let i=0;i<3;i++)x.fillRect(Math.round(X-w/2+i*w*.08),Math.round(Y-3+i*3),Math.round(w-i*w*.16),3);};
/* a dark rail with a green and a gold place and one white needle: the same gauge as Kati's bag */
function dlRail(x,W,H,p,g,o,hot){const gw=Math.min(W*.84,420),gx=(W-gw)/2,yy=H-Math.max(32,H*.075),X=v=>gx+gw*v;dlR(x,gx-5,yy-5,gw+10,32,"#0d0818");dlR(x,gx-3,yy-3,gw+6,28,"#7a66b8");dlR(x,gx,yy,gw,22,"#1a1230");dlR(x,X(.5-g),yy,gw*g*2,22,"#3f9a5a");dlR(x,X(.5-g),yy,gw*g*2,5,"#7dd89a");dlR(x,X(.5-o),yy,gw*o*2,22,"#ffcf3d");dlR(x,X(.5-o),yy,gw*o*2,5,"#fff3b8");const nx=X(Math.max(0,Math.min(1,p)));dlR(x,nx-6,yy-11,12,44,"#0d0818");dlR(x,nx-4,yy-9,8,40,hot||"#fff");}
/* like Object.assign, but keeps "get x(){}" alive: some rules depend on the level being played */
const dlAdd=(o,q)=>Object.defineProperties(o,Object.getOwnPropertyDescriptors(q));
function dlGame(id,X){const M={st:null,X,el:()=>document.getElementById(id),
 open(done,opt){const el=RMK.shell(id);this.st={phase:"intro",done,opt:opt||{},me:opt&&opt.me||dlMe(),t:0,autoH:1,P:[],star:0};(X.img||[]).concat(DL_ART[0],DL_IT).forEach(n=>img(n));
  el.onclick=e=>{const b=e.target.closest("[data-dl]");if(!b||!this.st)return;const a=b.dataset.dl;if(a==="go"||a==="again")this.begin();else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.target.closest("[data-kd]");if(k){e.preventDefault();if(!k.disabled)this.key(k.dataset.kd);}else if(this.touch&&e.target.closest(".rmst")){e.preventDefault();const q=RMK.q(this,".rmst").getBoundingClientRect();this.touch(e.clientX-q.left,e.clientY-q.top);}};el.oncontextmenu=e=>e.preventDefault();
  this.kd=e=>{const S=this.st;if(!S||e.repeat)return;if(S.phase!=="play"){if((e.key===" "||e.key==="Enter")&&S.phase!=="out"&&document.activeElement===document.body){const b=RMK.q(this,"[data-dl].primary");if(b){e.preventDefault();b.click();}}return;}const m=this.keyOf(e.key);if(m!=null){e.preventDefault();this.key(m);}};document.addEventListener("keydown",this.kd);
  RMU.H=0;RMK.music(this.st,X.song);this.draw();RMK.loop(this);try{window.MTM_STATS&&MTM_STATS.track("dl_open",{g:id});}catch(e){}return true;},
 keyOf:k=>k===" "||k==="Enter"?"0":/^[1-6]$/.test(k)?String(+k-1):null,
 begin(){const S=this.st;Object.assign(S,{phase:"play",t:0,P:[],heat:0,star:0,win:null,out:0});this.start();this.draw();RMK.go(this,X.go);},
 over(win,star){const S=this.st;if(!S||S.phase!=="play")return;S.phase="out";S.out=0;S.win=win;S.tt=S.t;S.star=win?Math.max(1,star):0;S.heat=0;if(!win)S.fails=(S.fails||0)+1;/* after a second loss she can simply be asked for it: never a dead end */const c=RMK.q(this,".rmctl");if(c)c.querySelectorAll("button").forEach(b=>b.disabled=true);if(win){RMK.punch(this,1.4);RMK.sfx("rgcrowd");}RMK.sfx(win?"win":"lose");},
 frame(dt,now){const S=this.st;S.dt=dt;S.t+=dt;if(S.phase==="out"){S.out+=dt;if(S.out>(X.outT||1.25)){S.phase="end";this.draw();RMK.sfx(S.win?"level":"ui");}}},
 draw(){const S=this.st;if(!S)return;this.hud();
  if(S.phase==="intro"){RMK.pan(this,`<h3>${X.name}</h3>${this.tip()}`);RMK.ctl(this,`<button class="btn primary" data-dl="go">Start ▸</button>`);dlFaces(this.el());}
  else if(S.phase==="play"){RMK.pan(this,"");this.keys();}
  else if(S.phase==="end"){RMK.pan(this,`<h3>${S.win?this.X.win:this.X.lose}</h3>${RMK.stars(S.star)}${this.res?this.res():""}`);RMK.ctl(this,S.win?`<button class="btn primary" data-dl="end">Next ▸</button>`:this.X.loseGo?`<button class="btn" data-dl="again">Again</button><button class="btn primary" data-dl="end">Next ▸</button>`:S.fails>1?`<button class="btn" data-dl="end">Can I just have it?</button><button class="btn primary" data-dl="again">Again! ▸</button>`:`<button class="btn primary" data-dl="again">Again! ▸</button>`);}},
 skip(dt){},
 close(){const S=this.st,el=this.el();document.removeEventListener("keydown",this.kd);this.st=null;if(el)el.remove();if(S){RMK.back(S);try{window.MTM_STATS&&MTM_STATS.track("dl_done",{g:id,win:S.win?1:0,star:S.star||0});}catch(e){}S.done&&S.done({win:!!S.win,star:S.star||0,first:S.first||null,good:S.good||0,sc:Math.max(0,Math.round(this.sc?this.sc(S):S.sc||0)||0)});}}};return M;}
/* what the students say in a game: the pixel girl herself, no portrait needed */
const dlWho=(k,t)=>`<div class="who"><canvas class="dlf" width="64" height="64" data-dlf="${k}"></canvas><p>${t}</p></div>`;
function dlFaces(el,n=0){let wait=0;el.querySelectorAll("canvas[data-dlf]:not([data-ok])").forEach(c=>{const k=c.dataset.dlf,s=k==="thong"?img(DL_THONG):dlSheet(k);if(!s||s.complete===false){wait=1;return;}c.dataset.ok=1;const x=c.getContext("2d"),q=(s.naturalWidth||s.width)/4;x.imageSmoothingEnabled=false;x.fillStyle="#2a2047";x.fillRect(0,0,64,64);x.drawImage(s,q*.22,q*1.08,q*.5,q*.5,0,0,64,64);});if(wait&&n<60)setTimeout(()=>dlFaces(el,n+1),150);}
(()=>{const s=document.createElement("style");s.textContent=`.rmpan .who canvas.dlf{position:static;width:64px;height:64px;flex:none;image-rendering:pixelated;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}
.dlrace{flex:1;display:grid;gap:5px}.dlrace i{position:relative;height:9px;background:#1a1230;box-shadow:0 0 0 2px #0c0818}.dlrace i b{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--c)}
.dlpp{display:inline-flex;gap:5px;align-items:center}.dlpp i{width:min(15px,3.2vw);height:15px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}.dlpp i.w{background:#ffd34d}.dlpp i.l{background:#ff6b6b}
.rmctl.play .btn.dlk{border-top:8px solid var(--c)}
@media (max-width:760px) and (min-height:600px){.rmctl.dl5 .btn{font-size:19px;padding-inline:2px}.rmctl.dlv{grid-auto-flow:row}.rmctl.dlv .btn{min-height:clamp(64px,10.5dvh,92px);padding:8px 14px 14px;font-size:21px;text-align:center}}
.rmctl.dlv .btn{white-space:normal;line-height:1.25}
.dlpaper{position:absolute;inset:0;padding:clamp(14px,3.4%,26px) clamp(16px,5%,40px);overflow:auto;background:#f4e6c4;color:#33231a;font-size:clamp(19px,5.5vw,25px);line-height:1.75;box-shadow:inset 0 0 0 4px #2a1a14,inset 0 0 0 8px #d9bf8a;background-image:repeating-linear-gradient(transparent 0 calc(1.75em - 2px),rgba(120,150,200,.35) calc(1.75em - 2px) 1.75em);background-position:0 clamp(14px,3.4%,26px)}
.dlpaper p{margin:0}.dlpaper p.sg{text-align:right}.dlpaper h4{margin:0;font-size:1em;line-height:1.75;color:#a03a2a}.dlb{display:inline-block;min-width:3.6em;padding:0 .3em;line-height:1.45;text-align:center;font-weight:800;color:transparent;position:relative;vertical-align:baseline}.dlb canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.dlb.on{background:#ffd34d;box-shadow:0 0 0 2px #2a1a14}.dlb.ok{color:#a03a2a;box-shadow:inset 0 -3px 0 #a03a2a}.dlb.bad{color:#fff;background:#d8343a}.dlb.ok canvas,.dlb.bad canvas{display:none}`;document.head.appendChild(s);})();

/* ---------- 1) Nan — two buckets up the hill against Sai. Step when the pole is level ----------
   28 Dec (Man: "the buckets are very hard, there is no way to win"): the level moment is twice as long, a good step goes further, a bad one costs less, and Sai runs at half pace while she leads and stops for her head again near the top.
   So it stays a close race to the end. Played with simulated fingers that are 0.07 s late: a normal player won 28%, now 99%; a careless one 7%, now 87%. */
const DL1=dlGame("rgdl1",{name:"Two Buckets",song:"rm_fknorth",img:["bg_hill.webp",DL_EX],go:"Carry!",win:"First, and the water's still in!",lose:"Sai got there just first!"});
dlAdd(DL1,{get TOT(){return 80+mgK()*20;},sc(S){return (S.win?300:0)+(S.w||0)*3+Math.max(0,S.a-S.b)*8+S.a;},
 tip:()=>dlWho("sai","Tap while the pole is <b>level</b>: a long step and no spill. Tap while it tips: a short step and a splash. Beat me to the top and the letter's yours."),
 hud(){const S=this.st;RMK.hud(this,`<img src="${faceSrc(S.me,"happy")}" alt=""><span class="sp dlrace"><i style="--c:#ff7a5a"><b id="dlA"></b></i><i style="--c:#ffcf4a"><b id="dlB"></b></i></span><span>Water <b id="dlW">${Math.round(S.w==null?100:S.w)}</b>%</span>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">Step!</button>`);},
 start(){Object.assign(this.st,{a:0,av:0,b:0,w:100,ph:.9,c:0,cd:0,wipe:0,wiped:0,wip2:0,wd:0,wnd:0,row:0});},
 touch(){this.key("0");},
 key(){const S=this.st;if(S.phase!=="play"||S.cd>0)return;const q=Math.abs(S.lv),W=S.W,H=S.H,g=q<.42?"p":q<.82?"g":"m";S.cd=.17;S.row=.3;
  if(g==="p"){S.c++;S.a+=S.c>=4?6:5;RMK.pop(this,W*.4,H*.3,S.c>=3?`Level ×${S.c}`:"Level!","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.sfx("whthud");RMK.burst(S,W*.36,H*.68,9,["#e8d0a0","#c9a870","#fff3d0"],170,420,.5,6);}
  else{S.c=0;const sp=(g==="g"?3:7)*80/this.TOT;/* a longer hill, the same bucket */S.w=Math.max(0,S.w-sp);S.a+=g==="g"?3.6:2;RMK.pop(this,W*.4,H*.3,g==="g"?"Somewhat":"Splash!",g);RMK.sfx(g==="g"?"ui":"rgsplash");RMK.burst(S,W*.4+(S.lv>0?1:-1)*W*.17,H*.52,g==="g"?8:26,["#9be0ff","#e8f7ff","#5fb4e0"],g==="g"?120:230,560,.8,6);}
  S.a=Math.min(this.TOT,S.a);const w=document.getElementById("dlW");if(w)w.textContent=Math.round(S.w);},
 step(dt,now){const S=this.st;this.frame(dt,now);S.cd=Math.max(0,(S.cd||0)-dt);S.row=Math.max(0,(S.row||0)-dt);if(S.a==null){S.a=0;S.av=0;S.b=0;S.w=100;S.ph=0;S.lv=0;return;}
  const f=S.a/this.TOT;S.ph+=dt*(4.3+f*.9+mgK()*.4);S.wnd=f>.72?Math.sin(S.t*2.3)*.15:0;S.lv=S.phase==="play"?Math.max(-1.15,Math.min(1.15,Math.sin(S.ph)+S.wnd)):Math.sin(S.ph)*.25;S.av+=(S.a-S.av)*Math.min(1,dt*13);
  if(S.phase!=="play")return;if(!S.wiped&&S.b>this.TOT*.55||!S.wip2&&S.b>this.TOT*.86&&S.b>S.a){if(S.wiped)S.wip2=1;S.wiped=1;S.wipe=S.wip2?1.7:1.35;RMK.pop(this,S.W*.68,S.H*.24,"Sai stops to polish!","g");RMK.sfx("rgwhee");}if(S.wipe>0)S.wipe-=dt;else S.b=Math.min(this.TOT,S.b+dt*(80/18.5)*(1+.1*mgK())*Math.pow(.82,Math.min(2,S.fails||0))*(S.b-S.a>6?.5:S.b-S.a<-14?1.15:1));
  if(f>.72&&!S.wd){S.wd=1;RMK.pop(this,S.W/2,S.H*.2,"Wind!","p");RMK.sfx("rgwind2");}
  const A=document.getElementById("dlA"),B=document.getElementById("dlB");if(A)A.style.width=f*100+"%";if(B)B.style.width=S.b/this.TOT*100+"%";
  if(S.a>=this.TOT){S.wd=0;this.over(true,S.w>=80?3:S.w>=50?2:1);}else if(S.b>=this.TOT){S.wd=0;this.over(false);}},
 res(){const S=this.st;return `<div class="res"><span>Water left ${Math.round(S.w)}%</span></div>`;},
 bucket(){return RMK.pix("dlbk",24,24,x=>{x.fillStyle="#d9d9e6";x.fillRect(4,1,2,7);x.fillRect(18,1,2,7);x.fillRect(5,0,14,2);RMK.poly(x,"#c8502e",2,7,22,7,19,23,5,23);RMK.poly(x,"#ff8a5a",4,8,9,8,9,22,6,22);x.fillStyle="#7a2a14";x.fillRect(3,14,18,2);x.fillStyle="#6cc4f0";x.fillRect(3,6,18,3);x.fillStyle="#d8f2ff";x.fillRect(5,6,6,1);});},
 carry(x,sh,row,fr,X,Y,h,lv,full,flip){dlShade(x,X,Y,h*.5);drawFrame(x,sh,row,fr,X,Y,h,!!flip);const s=h/128,py=Y-h*.6,a=lv*.3;x.save();x.translate(X,py);x.rotate(a);const L=54*s;dlR(x,-L-3,-3*s,L*2+6,7*s,"#2a1608");dlR(x,-L,-2*s,L*2,5*s,"#b98650");dlR(x,-L,-2*s,L*2,2*s,"#e0b078");x.restore();
  for(const d of [-1,1]){const bx=X+Math.cos(a)*L*d,by=py+Math.sin(a)*L*d;x.fillStyle="#e9d9b0";x.fillRect(Math.round(bx-1),Math.round(by),2,Math.round(15*s));RMK.put(x,this.bucket(),bx,by+13*s,1.15*s,{ay:0,r:-lv*.22,a:full});}},
 paint(x,W,H,now){const S=this.st,z=Math.max(.8,Math.min(1.7,Math.min(W/380,H/560))),sw=30*z,sh=15*z,run=S.phase==="play"||S.phase==="out",av=S.av||0,X0=W*(W>620?.42:.36),Y0=H*.7;
  if(!RMK.cover(x,"bg_hill.webp",0,0,W,H*.86,.35+av/this.TOT*.5,.2,1.15))RMK.grad(x,0,0,W,H,"#ffb08a","#7a5a9a");RMK.grad(x,0,H*.4,W,H*.6,"rgba(40,20,50,0)","rgba(40,20,50,.5)");
  const stair=(dx,dy,c,off,k)=>{const i0=Math.floor(av)-Math.ceil(W/sw),i1=Math.floor(av)+Math.ceil(W/sw)+2;for(let i=i0;i<=i1;i++){if(i>this.TOT+30)break;const j=Math.min(i,this.TOT),X=X0+dx+(i-av)*sw,Y=Y0+dy-(j-av)*sh;if(X<-sw||X>W+sw)continue;dlR(x,X,Y,sw+1,H-Y+2,c[1]);dlR(x,X,Y,sw+1,5*z,c[0]);dlR(x,X,Y+5*z,sw+1,3*z,c[2]);for(let r=1;r<9;r++){const q=Y+8*z+r*17*z;if(q>H)break;dlR(x,X,q,sw+1,2*z,c[2]);if((i+r)%2===0)dlR(x,X+sw*.45,q-15*z,2*z,15*z,c[2]);}if((i*11)%7===0)dlR(x,X+2*z,Y-3*z,7*z,4*z,"#5fae5a");if(i===this.TOT){dlR(x,X+14*z,Y-54*z,5*z,54*z,"#3a2418");dlR(x,X+6*z,Y-72*z,22*z,30*z,"#7a1420");dlR(x,X+7*z,Y-71*z,20*z,27*z,"#e2343a");dlR(x,X+10*z,Y-62*z,14*z,4*z,"#2a0c10");dlR(x,X+7*z,Y-71*z,20*z,4*z,"#ff8a80");}}};
  /* Sai's stairs behind, ours in front */
  stair(20*z,-46*z,["#b7a6c4","#6d5c86","#4e4066"]);{const o=(S.b||0)-av,X=X0+20*z+o*sw+sw/2,Y=Y0-46*z-o*sh;if(X>-60&&X<W+60){const won=S.phase==="out"&&!S.win,wp=S.wipe>0&&!won;dlShade(x,X,Y,52*z);drawFrame(x,dlSheet("sai",1),won||wp?2:1,won?3:wp?Math.floor(now/170)%2:run?Math.floor(now/110)%4:0,X,Y,112*z);}
    else if(S.phase==="play"){const l=X>0;dlTx(x,l?"Sai ▶":"◀ Sai",l?W-40:40,H*.36,17,"#ffcf4a");}
    if(S.wipe>0){const q=Math.sin(now/60)*9*z;dlR(x,X-13*z+q,Y-108*z,24*z,8*z,"#fff");dlR(x,X-13*z+q,Y-102*z,24*z,3*z,"#cfd8ea");}}
  stair(0,0,["#f0dcae","#a9825a","#7d5c3e"]);
  const me=sheetFor(G.F[S.me]),hop=S.row>0?Math.sin(S.row/.3*Math.PI)*12*z:0;this.carry(x,me,S.phase==="out"||S.phase==="end"?(S.win?ROW.win:ROW.guard):S.row>0?ROW.walk:ROW.idle,S.row>0?Math.floor((.3-S.row)/.075)%4:Math.floor(now/260)%4,X0+sw/2,Y0-hop,128*z,S.lv||0,.35+.65*(S.w==null?1:S.w/100));
  if(S.wnd&&S.phase==="play")for(let i=0;i<14;i++){const q=(now/700+i*.31)%1;dlR(x,W*(1-q*1.1),H*(.12+(i*.137)%.6)+Math.sin(q*9+i)*8,9,4,i%2?"#8fd06a":"#e8d27a");}
  if(S.phase==="play")dlRail(x,W,H,.5+(S.lv||0)*.44,.36,.185,Math.abs(S.lv)<.42?"#ffd34d":"#fff");RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) Suphan — which head has the envelope ---------- */
const DL2=dlGame("rgdl2",{name:"Which Head Has It?",song:"rm_pump",img:["bg_suphan_yard.webp",DL_EX],go:"Watch closely!",win:"Sharp eyes!",lose:"They're too alike!"});
dlAdd(DL2,{RDS:[[3,5,.4],[4,7,.32],[5,9,.27],[5,10,.25],[5,11,.23]],get RD(){const k=mgK();return this.RDS.slice(0,3+Math.ceil(k/2)).map(([n,s,d])=>({n,s:s+k,d:Math.max(.17,d-.02*k)}));},
 tip:()=>dlWho("wao","One of us has the letter tucked at her waist. We are about to swap places. Remember who it was, then <b>tap that head</b>. You can miss only once."),
 hud(){const S=this.st;RMK.hud(this,`<img src="${faceSrc(S.me,"happy")}" alt=""><span class="sp"><b>Round ${Math.min(this.RD.length,(S.r||0)+1)}/${this.RD.length}</b></span><span class="dlpp">${this.RD.map((_,i)=>i).map(i=>`<i class="${S.R&&S.R[i]!=null?(S.R[i]?"w":"l"):""}"></i>`).join("")}</span>`);},
 keys(){const S=this.st,n=S.N?S.N.length:3;RMK.ctl(this,Array.from({length:n},(_,i)=>`<button class="btn" data-kd="${i}" ${S.m==="pick"?"":"disabled"}>${i+1}</button>`).join(""));const c=RMK.q(this,".rmctl");c.classList.add("play");c.classList.toggle("dl5",n>4);},
 start(){Object.assign(this.st,{r:0,R:[],sc:0});this.round();},
 round(){const S=this.st,D=this.RD[S.r];S.N=Array.from({length:D.n},(_,i)=>({i,p:i,x:i,y:0,w:0}));S.k=Math.floor(Math.random()*D.n);S.m="show";S.mt=0;S.sw=0;S.a=null;S.ans=null;S.melon=0;this.hud();this.keys();},
 xy(p){const S=this.st,n=S.N.length,g=Math.min(S.W/(n+.15),120);return S.W/2+(p-(n-1)/2)*g;},
 touch(X,Y){const S=this.st;if(S.m!=="pick")return;let b=0,d=1e9;for(const q of S.N){const e=Math.abs(this.xy(q.p)-X);if(e<d){d=e;b=q.p;}}this.key(String(b));},
 key(k){const S=this.st;if(S.phase!=="play"||S.m!=="pick")return;const q=S.N.find(o=>o.p===+k);if(!q)return;const X=this.xy(q.p),Y=S.H*.42;
  if(q.w){S.m="show2";S.mt=.35;RMK.pop(this,X,Y,"Watermelon!","m");RMK.sfx("rgbump");RMK.burst(S,X,S.H*.55,20,["#e8434a","#4aa84a","#2a1a14"],240,500,.8,7);S.say="That one has no ears.";S.N=S.N.filter(o=>o!==q);S.N.forEach(o=>{if(o.p>q.p)o.p--;});setTimeout(()=>{if(this.st===S&&S.phase==="play"){S.m="pick";S.mt=0;this.keys();}},420);return;}
  const ok=q.i===S.k;S.ans=q;S.R[S.r]=ok;if(ok)S.sc=(S.sc||0)+200+Math.round(Math.max(0,4.5-S.mt)*40);S.m="rev";S.mt=0;if(ok){RMK.pop(this,X,Y,"Found it!","p big");RMK.sfx("whrise"+(3+S.r*2));RMK.sfx("rgcrowd");RMK.stop(this,60);RMK.burst(S,X,S.H*.55,26,["#ffd34d","#fff","#ff8ac0"],280,420,.9,7);}else{RMK.pop(this,X,Y,"Not that one!","m");RMK.sfx("miss");}this.hud();this.keys();},
 step(dt,now){const S=this.st;this.frame(dt,now);if(S.phase!=="play")return;S.mt+=dt;const D=this.RD[S.r];
  if(S.m==="show"&&S.mt>(S.r?.85:1.1)){S.m="mix";S.mt=0;S.sw=0;S.a=null;RMK.sfx("whsweep");}
  if(S.m==="mix"){if(!S.a){if(S.sw>=D.s){S.m="pick";S.mt=0;S.fl=0;this.keys();RMK.pop(this,S.W/2,S.H*.24,"Which one?","g");RMK.sfx("tick");return;}
     if(S.r===2&&S.sw===3&&!S.melon){S.melon=1;const n=S.N.length;S.N.push({i:99,p:n,w:1});RMK.sfx("rgwhee");RMK.pop(this,S.W*.8,S.H*.3,"Something's rolling in!","g");this.keys();}
     const n=S.N.length;let a=Math.floor(Math.random()*n),b=(a+1+Math.floor(Math.random()*Math.min(n-1,2)))%n;/* the one with the letter moves often enough to be worth watching */if(S.sw%2===0){a=S.N.find(o=>o.i===S.k).p;b=a===n-1?a-1:a===0?1:a+(Math.random()<.5?-1:1);}S.a={a:S.N.find(o=>o.p===a),b:S.N.find(o=>o.p===b),t:0};S.a.pa=a;S.a.pb=b;RMK.sfx("tick");if(S.r===2&&S.sw===6)S.fl=.3;}
   S.a.t+=dt/D.d;if(S.a.t>=1){S.a.a.p=S.a.pb;S.a.b.p=S.a.pa;S.a=null;S.sw++;}}
  S.fl=Math.max(0,(S.fl||0)-dt);
  if(S.m==="pick"&&S.mt>4.5){S.R[S.r]=false;S.m="rev";S.mt=0;S.ans=null;RMK.pop(this,S.W/2,S.H*.3,"Too slow!","m");RMK.sfx("miss");this.hud();this.keys();}
  if(S.m==="rev"&&S.mt>1.05){S.r++;const w=S.R.filter(Boolean).length,l=S.R.length-w;const N=this.RD.length;if(S.r>=N||l>=2){this.over(l<2,l?2:3);return;}this.round();}},
 env(){return RMK.pix("dlenv",22,15,x=>{x.fillStyle="#fff6e0";x.fillRect(1,1,20,13);for(let i=0;i<5;i++){x.fillStyle=i%2?"#d8343a":"#3a6ac8";x.fillRect(1+i*4,1,4,2);x.fillRect(1+i*4,12,4,2);}x.fillStyle="#c9b48a";RMK.poly(x,"#e6d3a4",3,3,19,3,11,9);x.fillStyle="#d8343a";x.fillRect(10,7,3,3);});},
 wm(){return RMK.pix("dlwm",40,36,x=>{x.fillStyle="#2f7a34";x.beginPath();x.ellipse(20,18,18,16,0,0,7);x.fill();x.fillStyle="#7ad06a";for(const a of [8,16,24,31])RMK.poly(x,"#7ad06a",a,4,a+3,3,a+1,12,a+4,20,a,30,a-3,22,a+1,12);x.fillStyle="#d8ffc8";x.fillRect(9,8,6,3);x.fillStyle="#4a3420";x.fillRect(19,0,3,4);});},
 paint(x,W,H,now){const S=this.st,calm=RMK.calm();if(!RMK.cover(x,"bg_suphan_yard.webp",0,0,W,H,.62,.6))RMK.grad(x,0,0,W,H,"#ffd9a0","#7a8a5a");RMK.grad(x,0,0,W,H,"rgba(40,16,40,.34)","rgba(40,16,40,.05)","rgba(40,16,40,.5)");
  const N=S.N||[0,1,2].map(i=>({i,p:i})),n=N.length,gy=H*.76,g=Math.min(W/(n+.15),120),z=Math.min(g/46,H*.46/74,3.4),xy=p=>W/2+(p-(n-1)/2)*g,A=S.a,L=N.map(q=>{let X=xy(q.p),Y=gy,d=0,sc=1;if(A&&(A.a===q||A.b===q)){const u=Math.min(1,A.t),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,f=A.a===q,p0=f?A.pa:A.pb,p1=f?A.pb:A.pa;X=xy(p0)+(xy(p1)-xy(p0))*e;d=Math.sin(u*Math.PI)*(f?1:-1);Y=gy+d*H*.055;sc=1+d*.12;}return {q,X,Y,d,sc};}).sort((a,b)=>a.d-b.d);
  for(const {q,X,Y,sc} of L){const bob=calm||A?0:Math.abs(Math.sin(now/220+q.i*1.3))*4,zz=z*sc;dlShade(x,X,Y,40*zz);if(q.w){const m=Math.min(1,S.melon?1:0);x.globalAlpha=m;drawFrame(x,img(DL_EX),4,A?Math.floor(now/80)%4:0,X,Y+10*zz,74*zz*1.36);x.globalAlpha=1;continue;}
   const me=S.m==="rev"&&(S.ans===q||q.i===S.k);if(me){const ok=q.i===S.k,jump=Math.abs(Math.sin(S.mt*9))*14;drawFrame(x,img(DL_EX),5,ok?3:1+Math.floor(now/160)%2,X,Y-(ok?jump:0),74*zz*1.36,false);if(ok)dlItem(x,0,1,X,Y-74*zz*1.4-jump,40*zz);}
   else{const mv=A&&(A.a===q||A.b===q),hh=74*zz*1.36;const key=q.i===S.k&&(S.m==="show"||S.phase==="intro");drawFrame(x,img(DL_EX),0,key?3:mv?1+Math.floor(now/90)%2:0,X,Y-bob,hh,false);if(key){const ex=X,ey=Y-hh*.36-bob;if(S.m==="show"){x.strokeStyle="#ffd34d";x.lineWidth=5;x.strokeRect(Math.round(ex-15*zz),Math.round(ey-12*zz),Math.round(30*zz),Math.round(24*zz));}}
    }
   if(S.m==="pick")dlTx(x,String(q.p+1),X,Y-92*zz-bob,Math.min(30,16*zz*.7),"#ffd34d");}
  if(S.fl>0){/* one flash of sun off a head: only a star, never the whole screen */const u=1-S.fl/.3,X=W*.5,Y=H*.4,R=(W*.42)*Math.sin(u*Math.PI);for(let i=0;i<8;i++){const a=i*.785;for(let k=0;k<9;k++)dlR(x,X+Math.cos(a)*R*k/9-(9-k)*1.6,Y+Math.sin(a)*R*k/9-(9-k)*1.6,(9-k)*3.2,(9-k)*3.2,k<4?"#fff":"#fff0a8");}}
  if(S.m==="pick"){const w=Math.min(W*.7,320),u=Math.max(0,1-S.mt/4.5);dlR(x,W/2-w/2-3,H*.13-3,w+6,16,"#0d0818");dlR(x,W/2-w/2,H*.13,w*u,10,u<.35?"#ff6b6b":"#ffd34d");}
  if(S.say&&S.m!=="rev"&&S.m!=="mix"&&S.r===2&&S.melon&&S.N.every(q=>!q.w))dlTx(x,`${G.F[S.me].name}: ${S.say}`,W/2,H*.2,Math.min(19,W/20),"#fff");RMK.parts(S,x,S.dt||.016);}});

/* ---------- 3) Surat — the emergency lighthouse: turn the heads so the sun reaches the boat ---------- */
const DL3=dlGame("rgdl3",{name:"The Emergency Lighthouse",song:"rm_photo",img:["bg_surat_pier.webp",DL_EX],go:"Light it up!",win:"The boat sees the light!",lose:"The sun has gone!"});
dlAdd(DL3,{/* v1.91.587: level 5 gave 6.6 seconds a stage and a normal hand never got through */get T(){return 11-mgK()*.75;},NL(){return 3+Math.min(3,mgK());},
 /* a head: x, y, and what it can look at, in the order it turns: h0-h3 another head, B the boat, g the gull, s the sky, p the fish bucket. Starting positions never solve it */
 LV:[{b:.8,h:[[.24,.74,["s","p","h1"]],[.66,.8,["g","B","p"]]]},{b:.2,h:[[.2,.78,["p","h2","s"]],[.5,.68,["s","B","g"]],[.8,.8,["g","p","h1"]]]},{b:.84,h:[[.16,.8,["s","h2","p"]],[.4,.68,["g","p","h3"]],[.64,.82,["p","s","h1"]],[.86,.7,["g","s","B"]]]}],
 K:["ngao","wao","sai","kliang"],
 tip:()=>dlWho("ngao","Tap a head to <b>turn it</b>. Pass the sunlight from head to head until it reaches the boat. Quickly, please, the sun is going."),
 hud(){const S=this.st;RMK.hud(this,`<span>Sun</span><div class="rmbar" id="dlsun"><b style="width:100%;background:#ffb43a"></b></div><span>Stage <b>${Math.min(this.NL(),(S.l||0)+1)}</b>/${this.NL()}</span>`);},
 keys(){const S=this.st,n=S.h?S.h.length:2;RMK.ctl(this,Array.from({length:n},(_,i)=>`<button class="btn dlk" style="--c:${DLW[this.K[i]].c}" data-kd="${i}">${DLW[this.K[i]].n}</button>`).join(""));},
 start(){Object.assign(this.st,{l:0,lost:0,taps:0,sc:0});this.level();},
 level(){const S=this.st,D=this.LV[S.l%3],m=S.l>=3;/* later stages are the same ones seen in a mirror */S.h=D.h.map(([x,y,a])=>({x:m?1-x:x,y,a,k:0,d:0,q:0}));S.bx=m?1-D.b:D.b;S.lt=this.T;S.ok=0;this.hud();this.keys();},
 pos(k){const S=this.st,W=S.W,H=S.H;if(k[0]==="h"){const h=S.h[+k[1]];return [h.x*W,h.y*H-this.z()*92];}return k==="B"?[S.bx*W,H*.47]:k==="g"?[W*.5+Math.sin(S.t*1.3)*W*.16,H*.3]:k==="s"?[W*(S.bx>.5?.12:.9),H*.06]:[W*.92,H*.93];},
 z(){const S=this.st;return Math.min(1.25,Math.max(.6,Math.min((S.W||380)/430,(S.H||600)/620)));},
 trace(){const S=this.st,P=[];let i=0,seen={};for(;;){const h=S.h[i];if(h.d||seen[i])return {P,e:"x"};seen[i]=1;const a=h.a[h.k];P.push([i,a]);if(a[0]!=="h")return {P,e:a};i=+a[1];}},
 touch(X,Y){const S=this.st;let b=-1,d=80*80;S.h.forEach((h,i)=>{const q=(h.x*S.W-X)**2+(h.y*S.H-60*this.z()-Y)**2;if(q<d){d=q;b=i;}});if(b>=0)this.key(String(b));},
 key(k){const S=this.st,h=S.h&&S.h[+k];if(S.phase!=="play"||!h||S.ok)return;h.q=.18;S.taps++;const X=h.x*S.W,Y=h.y*S.H-92*this.z();if(h.d){h.d=0;RMK.pop(this,X,Y-30,"Polished!","g");RMK.sfx("hdpat");RMK.burst(S,X,Y,10,["#fff","#cfe8ff"],140,240,.5,5);return;}
  h.k=(h.k+1)%h.a.length;RMK.sfx("whrise"+Math.min(8,1+S.taps%8));RMK.burst(S,X,Y,7,["#fff3b0","#ffd34d"],150,120,.4,5);const T=this.trace();
  if(T.e==="B"){S.ok=.01;S.sc=(S.sc||0)+100+Math.round(S.lt*20);RMK.pop(this,S.bx*S.W,S.H*.36,"Flash!","p big");RMK.sfx("champ");RMK.stop(this,60);RMK.burst(S,S.bx*S.W,S.H*.47,34,["#fff3b0","#ffd34d","#fff"],320,160,.9,7);}
  else if(T.e==="g"&&T.P.length){const L=S.h[S.h.length-1];if(!S.poo||S.t-S.poo>2.4){S.poo=S.t;L.d=1;const p=this.pos("g");RMK.pop(this,p[0],p[1]-20,"Bird!","m");RMK.sfx("fkoh");}}},
 step(dt,now){const S=this.st;this.frame(dt,now);for(const h of S.h||[])h.q=Math.max(0,h.q-dt);if(S.phase!=="play")return;
  if(S.ok){S.ok+=dt;if(S.ok>.95){S.l++;if(S.l>=this.NL()){this.over(true,S.lost?S.lost>1?1:2:3);return;}this.level();}return;}
  S.lt-=dt;const b=RMK.q(this,"#dlsun b");if(b){b.style.width=Math.max(0,S.lt/this.T*100)+"%";b.style.background=S.lt<3.5?"#ff5a3a":"#ffb43a";}if(S.lt<3.5&&Math.ceil(S.lt)!==S.tk){S.tk=Math.ceil(S.lt);RMK.sfx("tick");}
  if(S.lt<=0){S.lost++;if(S.lost>=3){this.over(false);return;}RMK.pop(this,S.W/2,S.H*.2,"A cloud! Try again","m");RMK.sfx("miss");this.level();}},
 boat(){return RMK.pix("dlboat",46,30,x=>{RMK.poly(x,"#2f7a8a",3,17,43,17,37,28,9,28);RMK.poly(x,"#5fb8c8",3,17,43,17,41,20,5,20);x.fillStyle="#f4ead2";x.fillRect(16,8,16,9);x.fillStyle="#3a5a6a";x.fillRect(18,10,4,4);x.fillRect(25,10,4,4);x.fillStyle="#d8343a";x.fillRect(14,6,20,3);x.fillStyle="#6a4428";x.fillRect(8,3,2,14);x.fillStyle="#ffd34d";x.fillRect(10,3,7,4);});},
 gull(f){return RMK.pix("dlgull"+f,26,14,x=>{x.fillStyle="#fff";if(f)RMK.poly(x,"#fff",1,2,12,7,24,2,14,10,11,10);else RMK.poly(x,"#fff",1,10,12,5,24,10,14,9,11,9);x.fillRect(9,6,8,4);x.fillStyle="#9aa8c0";x.fillRect(2,f?2:9,5,2);x.fillRect(19,f?2:9,5,2);x.fillStyle="#ffb43a";x.fillRect(17,7,3,2);});},
 beam(x,a,b,w,on,now){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(d/7)),pu=RMK.calm()?1:.85+.15*Math.sin(now/60);x.save();x.globalCompositeOperation="lighter";for(let q=0;q<3;q++){const s=(q===0?w*2.6:q===1?w*1.5:w*.6)*pu;x.fillStyle=q===0?"rgba(255,150,50,.16)":q===1?"rgba(255,200,90,.34)":on?"#fffbe0":"rgba(255,240,180,.8)";for(let i=0;i<=n;i++){const u=i/n;x.fillRect(Math.round(a[0]+(b[0]-a[0])*u-s/2),Math.round(a[1]+(b[1]-a[1])*u-s/2),Math.ceil(s),Math.ceil(s));}}x.restore();},
 paint(x,W,H,now){const S=this.st;if(!RMK.cover(x,"bg_surat_pier.webp",0,0,W,H,W>620?.5:.8,.55))RMK.grad(x,0,0,W,H,"#ff9a7a","#4a3a7a");const low=S.phase==="play"?1-Math.max(0,S.lt/this.T):.2;RMK.grad(x,0,0,W,H,`rgba(40,14,60,${.1+low*.3})`,`rgba(40,14,60,${low*.2})`,`rgba(30,10,40,${.25+low*.25})`);
  const z=this.z();if(!S.h){S.h=this.LV[1].h.map(([x,y,a])=>({x,y,a,k:0,d:0,q:0}));S.bx=.2;S.l=S.l||0;}
  /* the boat goes round in circles until it sees the light */
  const ok=S.ok>0||S.phase==="out"&&S.win||S.phase==="end"&&S.win,bx=S.bx*W+(ok?0:Math.sin(S.t*2)*16),by=H*.47+Math.sin(S.t*3.1)*3;RMK.put(x,this.boat(),bx,by,2.1*z,{ay:1,f:!ok&&Math.cos(S.t*2)<0,r:Math.sin(S.t*2.4)*.05});if(!ok&&Math.floor(now/400)%2)dlTx(x,"?",bx,by-64*z,26*z,"#fff");
  const gp=this.pos("g");RMK.put(x,this.gull(Math.floor(now/150)%2),gp[0],gp[1],2*z,{f:Math.cos(S.t*1.3)<0});RMK.put(x,RMK.pix("dlfish",22,20,q=>{RMK.poly(q,"#3a6ac8",2,6,20,6,17,19,5,19);q.fillStyle="#8fb8ff";q.fillRect(4,8,3,9);q.fillStyle="#cfd8ea";q.fillRect(6,2,4,6);q.fillRect(13,1,4,7);q.fillStyle="#2a3a5a";q.fillRect(7,3,1,1);}),W*.92,H*.95,2*z,{ay:1});
  const T=this.trace(),sun=[W*(W>620?.63:.5),H*.33],P=[sun,...T.P.map(([i])=>this.pos("h"+i))];const E=T.P.length?T.P[T.P.length-1][1]:null;
  const order=S.h.map((h,i)=>i).sort((a,b)=>S.h[a].y-S.h[b].y),lit={};T.P.forEach(([i])=>lit[i]=1);lit[0]=!S.h[0].d;
  for(const i of order){const h=S.h[i],X=h.x*W,Y=h.y*H,to=this.pos(h.a[h.k]),sq=h.q>0?h.q/.18:0;dlShade(x,X,Y,60*z);x.save();x.translate(X,Y);x.scale(1+sq*.12,1-sq*.1);drawFrame(x,dlSheet(this.K[i]),S.ok||S.phase==="out"&&S.win?ROW.win:ROW.idle,S.ok?2+Math.floor(now/140)%2:Math.floor(now/260+i)%4,0,0,128*z,to[0]<X);x.restore();
   if(h.d){dlR(x,X-14*z,Y-112*z,28*z,9*z,"#fff");dlR(x,X-8*z,Y-104*z,8*z,12*z,"#fff");dlR(x,X+4*z,Y-104*z,6*z,7*z,"#e6eaf2");}
   else if(!lit[i]){const a=Math.atan2(to[1]-(Y-92*z),to[0]-X);for(let k=0;k<4;k++)dlR(x,X+Math.cos(a)*(34+k*11)*z-3,Y-92*z+Math.sin(a)*(34+k*11)*z-3,6-k*.7,6-k*.7,"rgba(255,255,255,.75)");}}
  if(S.phase!=="intro"&&S.phase!=="end"){for(let i=0;i<P.length-1;i++)this.beam(x,P[i],P[i+1],10*z,ok,now);if(E&&E!=="x"&&!S.h[0].d){const L=P[P.length-1],e=this.pos(E);this.beam(x,L,E==="B"?[bx,by-24*z]:e,(ok?18:10)*z,ok,now);}
   for(let i=1;i<P.length;i++){if(S.h[T.P[i-1][0]].d)continue;const [X,Y]=P[i],R=(18+(RMK.calm()?0:Math.sin(now/70+i)*5))*z;for(let a=0;a<4;a++)for(let k=0;k<5;k++){const q=a*1.571+(k%2)*.02;dlR(x,X+Math.cos(q)*R*k/3-(5-k)*1.7,Y+Math.sin(q)*R*k/3-(5-k)*1.7,(5-k)*3.4,(5-k)*3.4,k<2?"#fff":"#fff0a8");}}}
  RMK.parts(S,x,S.dt||.016);},
 res(){const S=this.st;return `<div class="res"><span>Taps ${S.taps} times</span></div>`;}});

/* 28 Dec (Man: "too short, longer and a little more fun"): four hits a bout, all three bouts are fought, and a clean hit can open a second one at once ("ซ้ำ!") */
/* ---------- 5) Surin — the bald gate: three of ours against Sai, Wao and Ngao. The shine blinds you; strike the moment it goes ---------- */
const DL5=dlGame("rgdl5",{name:"The Bald Gate",song:"rm_fksouth",img:["bg_thong_camp.webp"],go:"Fight!",win:"You're through!",lose:"Harder heads than expected!",loseGo:1});
dlAdd(DL5,{OP:["sai","wao","ngao"],get HP(){return 4+Math.floor(mgK()/2);},
 tip:()=>dlWho("sai","Our heads are bright, you know. <b>Wait for the flash to fade, then tap at once.</b> First to four punches takes the bout. Two bouts out of three and you may go in."),
 team(){const S=this.st,L=roster(G).filter(f=>f.canon&&!f.injury).map(f=>f.id);const o=[S.me,...L.filter(i=>i!==S.me)].slice(0,3);while(o.length<3)o.push(o[o.length%Math.max(1,o.length)]||S.me);return o;},
 hud(){const S=this.st,b=S.b||0,id=S.tm?S.tm[Math.min(2,b)]:S.me,P=(n,c)=>`<span class="dlpp">${Array.from({length:this.HP},(_,i)=>i).map(i=>`<i class="${i<n?c:""}"></i>`).join("")}</span>`;RMK.hud(this,`<img src="${faceSrc(id,"happy")}" alt="">${P(S.a||0,"w")}<span class="sp center"><b>Bout ${Math.min(3,b+1)}</b></span>${P(S.o||0,"l")}<b style="color:${DLW[this.OP[Math.min(2,b)]].c}">${DLW[this.OP[Math.min(2,b)]].n}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0" id="dl5b">Punch!</button>`);},
 start(){Object.assign(this.st,{b:0,R:[],sc:0,tm:this.team()});this.bout();},
 bout(){const S=this.st;S.a=0;S.o=0;S.x=0;this.hud();this.next(.55);},
 next(d){const S=this.st;S.m="wait";S.mt=0;S.x++;S.gl=1;S.act=null;S.more=0;S.w=(d||.2)+.25+Math.random()*(.75-.1*S.b);S.fk=S.b>0&&Math.random()<.45?S.w*(.4+Math.random()*.25):0;S.win0=Math.max(.42-.03*mgK(),.62-.05*S.b-.02*S.x-.03*mgK());},
 touch(){this.key("0");},
 key(){const S=this.st;if(S.phase!=="play")return;const X=S.W/2,Y=S.H*.36;if(S.m==="open"){const mo=S.more;this.blow(1);RMK.pop(this,X,Y,mo?"Again!":S.mt<.22?"So fast!":"Landed!","p big");if(!mo&&S.a<this.HP&&Math.random()<.3+.15*S.b)S.dbl=1;}else if(S.m==="wait"&&S.mt>.2){this.blow(0);RMK.pop(this,X,Y,"Too bright!","m");}},
 blow(me){const S=this.st;S.mt0=S.mt;S.m="hit";S.mt=0;S.act=me;if(me){S.a++;S.sc=(S.sc||0)+100+Math.round(Math.max(0,.6-S.mt0)*200);S.gl=0;RMK.sfx(S.a>=this.HP?"hitHeavy":"rgpunch2");RMK.sfx("whrise"+(1+S.a*2));RMK.stop(this,S.a>=this.HP?110:65);RMK.burst(S,S.W*.6,S.H*.5,S.a>=this.HP?34:18,["#ffd34d","#fff","#ff8a5a"],340,420,.8,8);}else{S.o++;S.gl=.4;RMK.sfx("rgpunch");RMK.burst(S,S.W*.38,S.H*.52,12,["#fff","#c9bfe6"],240,420,.6,6);}this.hud();try{buzz(me?[24,16,24]:14);}catch(e){}},
 step(dt,now){const S=this.st;this.frame(dt,now);if(S.phase!=="play")return;S.mt+=dt;
  if(S.m==="wait"){const k=S.fk&&Math.abs(S.mt-S.fk)<.11;S.gl+=((k?.45:1)-S.gl)*Math.min(1,dt*22);if(S.mt>=S.w){S.m="open";S.mt=0;S.gl=0;RMK.sfx("tick");const b=document.getElementById("dl5b");if(b)b.classList.add("hot");}}
  else if(S.m==="open"){if(S.mt>S.win0&&S.more){this.next();}else if(S.mt>S.win0){this.blow(0);RMK.pop(this,S.W/2,S.H*.36,"Too slow!","m");}}
  else if(S.m==="hit"){const b=document.getElementById("dl5b"),fin=S.a>=this.HP||S.o>=this.HP;if(S.dbl&&S.act===1&&!fin&&S.mt>.2){S.dbl=0;S.m="open";S.mt=0;S.more=1;S.gl=0;S.act=null;S.win0=.6;RMK.sfx("tick");if(b)b.classList.add("hot");return;}if(b)b.classList.remove("hot");if(S.mt>(fin?.95:.42)){if(fin){S.R.push(S.a>=this.HP);const w=S.R.filter(Boolean).length,l=S.R.length-w;S.b++;if(S.b>=3||l>=2){S.b--;this.over(w>=2,w>=2&&!l?3:2);return;}RMK.pop(this,S.W/2,S.H*.25,"Next pair!","g");this.bout();}else this.next();}}},
 paint(x,W,H,now){const S=this.st,calm=RMK.calm();if(!RMK.cover(x,"bg_thong_camp.webp",0,0,W,H,.5,.7,1.05))RMK.grad(x,0,0,W,H,"#8fd0ff","#7a5a3a");RMK.grad(x,0,0,W,H,"rgba(20,10,40,.28)","rgba(20,10,40,0)","rgba(20,10,40,.42)");
  const h=Math.min(H*.5,W*.62,420),fy=H*.8,b=Math.min(2,S.b||0),op=this.OP[b],id=S.tm?S.tm[b]:S.me,hit=S.m==="hit",e=hit?S.mt:9,me=hit&&S.act===1,ot=hit&&S.act===0,big=me&&S.a>=this.HP||ot&&S.o>=this.HP,ax=W/2-h*.42+(me&&e<.3?h*.16:0)-(ot?Math.max(0,.3-e)*h*.5:0),bx=W/2+h*.42-(ot&&e<.3?h*.16:0)+(me?Math.max(0,.3-e)*h*.7:0);
  dlShade(x,ax,fy,h*.5);dlShade(x,bx,fy,h*.5);const out=S.phase==="out"||S.phase==="end";
  x.save();x.translate(ax,fy);if(ot)x.rotate(-Math.max(0,.3-e)*.6);drawFrame(x,sheetFor(G.F[id]),out?(S.win?ROW.win:ROW.guard):me&&e<.34?ROW.punch:ot&&big?ROW.guard:ROW.guard,out?2+Math.floor(now/160)%2:me&&e<.34?2:Math.floor(now/220)%4,0,0,h,false);x.restore();
  x.save();x.translate(bx,fy);if(me)x.rotate(Math.max(0,(big?.8:.3)-e)*(big?1.1:.6));drawFrame(x,dlSheet(op),out?(S.win?ROW.guard:ROW.win):ot&&e<.34?ROW.punch:ROW.guard,out?2+Math.floor(now/160)%2:ot&&e<.34?2:Math.floor(now/220+1)%4,0,0,h,true);x.restore();
  /* the shine: a hard star on her head, big enough to hide behind; it goes out for half a second at a time */
  if(S.phase==="play"&&S.gl>.02){const X=bx-h*.03,Y=fy-h*.8,R=h*.5*S.gl*(calm?1:.94+.06*Math.sin(now/45));x.save();x.globalCompositeOperation="lighter";const g=x.createRadialGradient(X,Y,2,X,Y,R*1.25);g.addColorStop(0,`rgba(255,250,210,${.9*S.gl})`);g.addColorStop(.35,`rgba(255,226,130,${.5*S.gl})`);g.addColorStop(1,"rgba(255,200,80,0)");x.fillStyle=g;x.fillRect(X-R*1.3,Y-R*1.3,R*2.6,R*2.6);x.restore();for(let a=0;a<8;a++){const l=a%2?.62:1.12,q=a*.785+(calm?0:now/2600);for(let k=0;k<9;k++){const s=(9-k)*h/92;dlR(x,X+Math.cos(q)*R*l*k/9-s/2,Y+Math.sin(q)*R*l*k/9-s/2,s,s,k<4?"#fff":"#ffe98a");}}}
  if(S.m==="open"&&S.phase==="play"){const u=S.mt/S.win0,X=bx-h*.05,Y=fy-h*.72;RF_GAME.ring(x,X,Y,h*(.42-.2*u),"#ffd34d",6);dlTx(x,S.more?"Again!":"Now!",X,Y-h*.36,Math.min(34,h*.12),"#ffd34d");}
  if(me&&e<.3){pfxDraw(x,"crit-hit",bx-h*.12,fy-h*.56,e*1000,h/150);}if(ot&&e<.3)pfxDraw(x,"crit-hit",ax+h*.12,fy-h*.56,e*1000,h/190,true);RMK.parts(S,x,S.dt||.016);},
 res(){const S=this.st;return `<div class="res">${S.R.map((r,i)=>`<span>${DLW[this.OP[i]].n}: ${r?"Win":"Loss"}</span>`).join("")}</div>`;}});

/* ---------- 6) Surin — stop Kru Thongbai: he will not raise his hands, so you have to shout ----------
   28 Dec (Man: "confusing, make it easier"): one plain question, two answers, one of them has nothing to do with it; more time, and after three seconds the right key starts to glow. A wrong shout shows the right one */
const DL6=dlGame("rgdl6",{name:"Stop Kru Thongbai",song:"rm_tug",img:["bg_camp.webp",DL_THONG,DL_THEX,"coach_daeng_sheet.webp"],go:"Stop her, quick!",win:"The punch stops in mid-air!",lose:"Kru Daeng is down!",loseGo:1,outT:1.7});
Object.assign(DL6,{T:9,
 Q:[["Three years gone! Why didn't you write?",["He wrote every month!","The khao soi was great!"]],["Written to whom? I never got one!",["To you! The letters got lost!","Please calm down!"]],["Then who is Nuan? Cuddled up every night!",["Nuan's a dog!","Nuan is very warm!"]]],
 tip:()=>`<p>Kru Daeng stands there, arms folded, and won't throw one punch. <b>Read what Kru Thongbai asks, then shout the answer that fits.</b> Get it right and the punch stops.</p>`,
 hud(){const S=this.st;RMK.hud(this,`<span>Kru Daeng</span><div class="rmbar" id="dlhp"><b style="width: ${S.hp==null?100:S.hp}%;background:#e2584a"></b></div><span class="dlpp">${[0,1,2].map(i=>`<i class="${S.R&&S.R[i]!=null?(S.R[i]?"w":"l"):""}"></i>`).join("")}</span>`);},
 keys(){const S=this.st;if(!S.ord)return;RMK.ctl(this,S.ord.map((o,i)=>`<button class="btn" data-kd="${i}">${esc(this.Q[S.r][1][o])}</button>`).join(""));const c=RMK.q(this,".rmctl");c.classList.add("dlv");c.classList.remove("play");},
 start(){Object.assign(this.st,{r:0,R:[],hp:100,good:0});this.ask();},
 ask(){const S=this.st;S.m="ask";S.mt=0;S.pt=.3;S.ord=Math.random()<.5?[0,1]:[1,0];S.glow=0;S.shout=null;this.hud();this.keys();},
 keyOf:k=>/^[12]$/.test(k)?String(+k-1):null,
 key(k){const S=this.st;if(S.phase!=="play"||S.m!=="ask")return;const o=S.ord[+k];S.m="sh";S.mt=0;S.shout=this.Q[S.r][1][o];S.q=o;S.R[S.r]=o===0;const c=RMK.q(this,".rmctl");c.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;b.classList.remove("hot");if(S.ord[i]===0){b.style.background="#2f8a50";b.style.opacity=1;}else if(i===+k)b.style.background="#a8283a";});RMK.pop(this,S.W/2,S.H*.42,o===0?"She stopped!":"Wrong answer!",o===0?"p big":"m");
  if(o===0){S.good++;RMK.punch(this,1.5,"#fff");RMK.stop(this,90);RMK.sfx("hitHeavy");RMK.sfx("whrise"+(3+S.r*2));}else{RMK.jolt(this);RMK.sfx("fkoh");S.hp=Math.max(6,S.hp-12);}this.hud();},
 pow(){const S=this.st;S.pu=.2;S.hp=Math.max(4,S.hp-(S.R&&S.R[S.r]===false?6:3.2));RMK.sfx("rgpunch");S.jz=performance.now();S.heat=Math.min(1,(S.heat||0)+.07);RMK.burst(S,S.W*.6,S.H*.5,6,["#fff","#ffd34d"],220,380,.45,6);const b=RMK.q(this,"#dlhp b");if(b)b.style.width=S.hp+"%";},
 step(dt,now){const S=this.st;this.frame(dt,now);S.pu=Math.max(0,(S.pu||0)-dt);if(S.phase!=="play")return;S.mt+=dt;const frz=S.m==="sh"&&S.q===0;if(!frz){S.pt-=dt;if(S.pt<=0){S.pt=S.m==="sh"?.26:.5-.05*S.r;this.pow();}}
  if(S.m==="ask"&&!S.glow&&S.mt>3){S.glow=1;const c=this.el().querySelectorAll(".rmctl button")[S.ord.indexOf(0)];if(c)c.classList.add("hot");}
  if(S.m==="ask"&&S.mt>this.T){S.R[S.r]=false;S.q=1;S.m="sh";S.mt=0;S.shout="…";RMK.jolt(this);RMK.sfx("miss");this.hud();}
  if(S.m==="sh"&&S.mt>(S.q===0?1.25:1.05)){if(S.r>=2){this.over(S.good>=2,S.good);return;}S.r++;this.ask();}},
 paint(x,W,H,now){const S=this.st,calm=RMK.calm(),r=Math.min(2,S.r||0);if(!RMK.cover(x,"bg_camp.webp",0,0,W,H,.5,.4,1))RMK.grad(x,0,0,W,H,"#4a2a6a","#a85a8a");RMK.grad(x,0,0,W,H,"rgba(24,8,40,.45)","rgba(24,8,40,.08)","rgba(24,8,40,.5)");
  const h=Math.min(H*.46,W*.62,400),fy=H*.8,frz=S.m==="sh"&&S.q===0&&S.phase==="play"||S.phase==="out"&&S.win||S.phase==="end"&&S.win,down=(S.phase==="out"||S.phase==="end")&&!S.win,ax=W/2-h*.36,bx=W/2+h*.3,hitk=S.pu>0&&!frz;
  dlShade(x,ax,fy,h*.5);dlShade(x,bx,fy,h*.5);
  {const last=frz&&S.phase!=="play",ft=last?S.out+1:S.mt;if(frz)drawFrame(x,img(DL_THEX),last&&ft>2?2:1,last&&ft>2?Math.floor(now/260)%4:Math.min(3,Math.floor(ft/(last?.45:.3))),ax+h*.02,fy,h,false);else drawFrame(x,hitk?img(DL_THEX):img(DL_THONG),hitk?0:ROW.guard,hitk?2+Math.floor(S.t*2)%2:Math.floor(now/160)%4,ax+(hitk?h*.1:0),fy,h,false);}
  x.save();x.translate(bx+(hitk?h*.05:0),fy+(down?h*.1:0));if(down)x.rotate(.18);else if(hitk&&!calm)x.rotate(.09);if(down)x.scale(1.04,.8);drawFrame(x,img("coach_daeng_sheet.webp"),ROW.idle,down?0:Math.floor(now/500)%2,0,0,h*1.02,true);x.restore();if(hitk)pfxDraw(x,"crit-hit",bx-h*.12,fy-h*.55,(.2-S.pu)*1000,h/190);
  /* what she says, over her head, in a box that shakes with every punch */
  if(S.phase==="play"||S.phase==="intro"){const t=this.Q[r][0],fs=Math.min(21,W/18.5),mw=Math.min(W-28,460);x.font=`800 ${fs}px ${MGA.F}`;const L=[];let c="";for(const w of (/[ก-๙]/.test(t)||/[\u3040-\u9fff]/.test(t)?t.match(/[^ !]*[ !]|[^ !]+/g)||[""]:t.match(/[^ ]* |[^ ]+/g)||[""])){if(x.measureText(c+w).width>mw-30&&c){L.push(c);c=w;}else c+=w;}L.push(c);const bh=L.length*fs*1.4+18,by=H*.055,sk=hitk&&!calm?Math.sin(now/20)*3:0;dlR(x,W/2-mw/2-4+sk,by-4,mw+8,bh+8,"#2a0c14");dlR(x,W/2-mw/2+sk,by,mw,bh,frz?"#c9bfe6":"#fff3dc");RMK.poly(x,frz?"#c9bfe6":"#fff3dc",ax-10,by+bh,ax+14,by+bh,ax+4,by+bh+18);x.fillStyle="#7a1420";x.textAlign="center";L.forEach((l,i)=>x.fillText(l.trim(),W/2+sk,by+13+fs*(.72+i*1.4)));
   if(S.phase==="play"&&S.m==="ask"){const u=Math.max(0,1-S.mt/this.T);dlR(x,W/2-mw/2,by+bh+22,mw,8,"#0d0818");dlR(x,W/2-mw/2,by+bh+22,mw*u,8,u<.35?"#ff6b6b":"#ffd34d");}}
  if(S.m==="sh"&&S.shout&&S.phase==="play"){const u=Math.min(1,S.mt/.16),q=S.q===0?1:.72,fs0=Math.min(46,W/8.5)*q;x.font=`900 ${fs0}px ${MGA.F}`;const w=x.measureText(S.shout).width,k=Math.min(1,(W-30)/w)*(1.9-.9*u);x.save();x.translate(W/2,H*.42);x.rotate(-.05);x.scale(k,k);dlTx(x,S.shout,0,0,fs0,S.q===0?"#ffd34d":S.q===1?"#fff":"#c9bfe6");x.restore();}
  RMK.parts(S,x,S.dt||.016);},
 res(){const S=this.st;return `<div class="res"><span>Right answers ${S.good}/3</span></div>`;}});

/* ---------- 7) reading his handwriting: three words nobody can read, one of three each ---------- */
/* a line may hold one [n]: the blank whose choices are W[n]; the first of the three is what he really wrote */
const DL_LET={nan:{h:"Letter 3",L:["Dear Thongbai,","It's colder than Sarge said. One blanket for two men. The fellow next to me snores louder than a [0].","They make us run ten kilos every morning. I come first every time, because I imagine [1] running ahead of me.","I get leave this April. Just say \"[2]\", all right?"],W:[["bell","bowl","bull"],["you","a ewe","my creditor"],["I'll wait","\"I'll dance\"","\"I'll iron\""]]},
 suphan:{h:"Letter 11 · page one",L:["Dear Thongbai,","No leave in April. They're keeping me on. I argued. Lost on points.","There's a new [0] at the base. Brown hair, floppy ears, name of Nuan.","Nuan's so clever. Every morning, one [1] to warn us before Sarge is up.","Did you win at our temple fair? I dreamed you won by [2] in round two. I woke up clapping, the only one in the whole barracks.","Now, about the nights here (see page two)"],W:[["dog","doctor","shopkeeper"],["bark","Knee","pipe solo"],["KO","sleep","worms"]],nos:1},
 surat:{h:"Letter 24",L:["Dear Thongbai,","You haven't written back. Sarge says you must be angry. I say you must be training. [0].","I'll keep writing. You don't have to read them. Use them to [1] the table leg. Ours always wobbled.","The paper's a little wet today. It rained. It's not [2]."],W:[["Hard","Lard","Hat"],["prop up","sing to","pickle"],["tears","fish sauce","chili dip"]]},
 buriram:{h:"Letter 36",L:["Dear Thongbai,","I'm discharged tomorrow. The train gets to Surin [0].","You don't have to meet me. It's early. You need your [1].","…but if you did come? [2] Very, very."],W:[["at five a.m.","at Aunt Pam","at fried ham"],["sleep","worms","teeth pulled"],["Happy.","Hiccup.","Ham pie."]]}};
const DL7={st:null,el:()=>document.getElementById("rgdl7"),
 open(k,done){const el=RMK.shell("rgdl7");this.st={k,done,i:0,first:null,ord:[],P:[],lock:0,phase:"play"};const D=DL_LET[k],p=document.createElement("div");p.className="dlpaper";p.innerHTML=`<h4>${esc(D.h)}</h4>`+D.L.map(l=>`<p>${esc(l).replace(/\[(\d)\]/g,(_,n)=>`<span class="dlb" data-b="${n}">${esc(D.W[n][0])}<canvas width="72" height="22"></canvas></span>`)}</p>`).join("")+(D.nos?"":`<p class="sg">— Daeng</p>`);el.querySelector(".rmst").insertBefore(p,el.querySelector(".rmfx"));
  p.querySelectorAll(".dlb canvas").forEach((c,i)=>this.scrawl(c,i+k.length*7));
  el.onclick=e=>{const b=e.target.closest("[data-dlw]"),q=e.target.closest("[data-dle]");if(q){this.close();return;}if(b)this.pick(+b.dataset.dlw);};this.kd=e=>{if(!this.st||e.repeat)return;if(/^[1-3]$/.test(e.key)&&!this.st.end){e.preventDefault();this.pick(+e.key-1);}else if((e.key===" "||e.key==="Enter")&&this.st.end){e.preventDefault();this.close();}};document.addEventListener("keydown",this.kd);
  RMK.hud(this,`<img src="${faceSrc("coach")}" alt=""><span class="sp"><b>Kru Daeng's handwriting</b><small>What does this say?</small></span><b id="dl7n">0/3</b>`);RMK.sfx("paper");this.ask();return true;},
 /* the famous worms: one shaky line that never quite becomes a letter */
 scrawl(c,s){const x=c.getContext("2d");x.fillStyle="#2c4a8a";let y=11,a=s*1.7;for(let i=3;i<69;i++){a+=.55+((i*s*13)%7)/9;y=11+Math.sin(a)*(4+((i*s)%5))*.8;x.fillRect(i,Math.round(y),2,3);if((i*s)%11===0)x.fillRect(i,Math.round(y)-4,2,5);}},
 ask(){const S=this.st,D=DL_LET[S.k];S.ord=[0,1,2].sort(()=>Math.random()-.5);const b=RMK.q(this,`[data-b="${S.i}"]`);this.el().querySelectorAll(".dlb.on").forEach(q=>q.classList.remove("on"));b.classList.add("on");b.scrollIntoView&&b.scrollIntoView({block:"center"});RMK.ctl(this,S.ord.map((o,i)=>`<button class="btn" data-dlw="${i}">${esc(D.W[S.i][o])}</button>`).join(""));RMK.q(this,".rmctl").classList.add("play");},
 pick(i){const S=this.st;if(!S||S.lock||S.end)return;const D=DL_LET[S.k],o=S.ord[i],b=RMK.q(this,`[data-b="${S.i}"]`),w=D.W[S.i][o],r=b.getBoundingClientRect(),p=RMK.q(this,".rmst").getBoundingClientRect(),X=r.left-p.left+r.width/2,Y=r.top-p.top,tn=b.firstChild;
  if(o){S.lock=1;if(!S.first)S.first=w;tn.textContent=w;b.classList.add("bad");RMK.pop(this,X,Y-6,"Huh?","m");RMK.sfx("fkoh");const B=this.el().querySelectorAll("[data-dlw]")[i];if(B)B.disabled=true;S.to=setTimeout(()=>{if(this.st!==S)return;S.lock=0;b.classList.remove("bad");tn.textContent=D.W[S.i][0];},720);return;}
  b.classList.remove("on");b.classList.add("ok");RMK.pop(this,X,Y-6,"Got it!","p");RMK.sfx("whrise"+(2+S.i*2));RMK.sfx("whthud");S.i++;const n=document.getElementById("dl7n");if(n)n.textContent=S.i+"/3";if(S.i<3){this.ask();return;}S.end=1;RMK.sfx("level");RMK.ctl(this,`<button class="btn primary" data-dle>Fold the letter ▸</button>`);},
 close(){const S=this.st,el=this.el();document.removeEventListener("keydown",this.kd);this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done({first:S.first});}}};
