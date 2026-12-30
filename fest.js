/* ================= v1.91.593: the festival events — what the three of them share =================
   FXG   the board of an event: story, hub, stars, rewards (dates, letter and switch are in fest.js)
   fxGame(id, X)   the frame of every festival game: intro → play → out → end, tall keys, touch on the picture, keyboard
   fire   perfect hits in a row fill the bar at the foot of the picture; full = seven seconds of fire: points ×2, and every game bends its own rules for it (no durians, no flags, wider rings)
   tw     from the second round on every round is a special one: one rule of the game is changed, points +25%
   One rule for all three: stars come from two games, at most three a round; every step of the bar gives something at once; no permanent strength, no tickets, nothing to buy. */
const fvR=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h));};
const fvT=(x,t,X,Y,sz,c,al)=>MGA.txt(x,t,X,Y,sz,c||"#fff","#120c22",Math.max(4,sz*.2),al||"center");
/* one cell of a square item sheet, w wide, its middle (or its foot, ay 1) at X,Y */
function fvI(x,f,c,r,X,Y,w,o={}){const im=img(f);if(!im.complete||!im.naturalWidth)return false;const n=o.n||4,q=im.naturalWidth/n,k=(o.sx||1),j=(o.sy||1);x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale((o.f?-1:1)*k,j);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?.5:o.ay),w,w);x.restore();return true;}
/* somebody from a 4x6 sheet, standing at X,Y */
function fvS(x,f,row,col,X,Y,h,o={}){const s=img(f);if(!s.complete||!s.naturalWidth)return false;x.save();x.imageSmoothingEnabled=false;if(o.r||o.sx||o.sy){x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);drawFrame(x,s,row,col&3,0,0,h,o.f,o.a);}else drawFrame(x,s,row,col&3,X,Y,h,o.f,o.a);x.restore();return true;}
const fvSh=(x,X,Y,w)=>{x.fillStyle="rgba(18,10,28,.36)";for(let i=0;i<3;i++)x.fillRect(Math.round(X-w/2+i*w*.08),Math.round(Y-3+i*3),Math.round(w-i*w*.16),3);};
const fvE={out:u=>1-(1-u)*(1-u),back:u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);},cl:u=>Math.max(0,Math.min(1,u))};
/* paper, petals, sparks: small squares that flutter down over the whole picture */
function fvRain(S,x,W,H,dt,n,cols){S.fl=S.fl||[];if(RMK.calm())n=Math.min(n,8);while(S.fl.length<n)S.fl.push({x:Math.random()*W,y:S.fl.length?-Math.random()*H:0,v:60+Math.random()*90,w:Math.random()*6.3,s:4+Math.random()*4,c:cols[S.fl.length%cols.length]});for(const p of S.fl){p.y+=p.v*dt;p.w+=dt*4;if(p.y>H+8){p.y=-8;p.x=Math.random()*W;}x.fillStyle=p.c;x.fillRect(Math.round(p.x+Math.sin(p.w)*10),Math.round(p.y),Math.max(2,Math.round(p.s*Math.abs(Math.cos(p.w)))),Math.round(p.s));}}
/* a band that plays exactly on the beat of a game: fn(D,t) is called when the picture reaches the beat, so ear and eye cannot drift apart */
const fvPlay=fn=>{try{if(typeof fxOk==="function"&&!fxOk())return;fn(fxOut(),AU.ctx.currentTime+.012);}catch(e){}};
const fvSong=(k,T)=>{T.C=T.ch.split(" ").map(c=>FM_CH[c]);T.N=scP(T.ld);T.bar=T.bar||8;RMS[k]=T;};
const fvAdd=(o,q)=>Object.defineProperties(o,Object.getOwnPropertyDescriptors(q));

function fxGame(id,X){const M={st:null,X,el:()=>document.getElementById(id),
 open(done,opt){const el=RMK.shell(id);el.classList.add("fxg");this.st={phase:"intro",done,opt:opt||{},t:0,autoH:1,P:[],star:0,nr:0,tot:0,bst:0,bsc:0,nf:0,lead:(opt&&opt.lead)||(X.leads&&X.leads[0])||null};this.deal();(X.img||[]).forEach(n=>img(n));
  el.onclick=e=>{const l=e.target.closest("[data-fl]");if(l&&this.st&&this.st.phase==="intro"){this.st.lead=l.dataset.fl;RMK.sfx("tick");this.draw();return;}const b=e.target.closest("[data-fx]");if(!b||!this.st)return;const a=b.dataset.fx;if(a==="go"||a==="again")this.begin();else if(a==="end")this.close();else if(a==="quit"){this.st.quit=1;this.close();}};
  const dn=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.target.closest("[data-kd]");if(k){e.preventDefault();if(k.disabled)return;try{k.setPointerCapture(e.pointerId);}catch(x){}S.hold=k.dataset.kd;this.key(k.dataset.kd);}else if(this.touch&&e.target.closest(".rmst")){e.preventDefault();S.drag=1;const q=RMK.q(this,".rmst").getBoundingClientRect();this.touch(e.clientX-q.left,e.clientY-q.top);}},
   up=()=>{const S=this.st;if(!S||S.hold==null)return;const k=S.hold;S.hold=null;if(S.phase==="play"&&this.up)this.up(k);};
  el.onpointerdown=dn;el.onpointerup=e=>{if(this.st)this.st.drag=0;up(e);};el.onpointercancel=el.onpointerup;if(this.move)el.onpointermove=e=>{const S=this.st;if(!S||S.phase!=="play"||!S.drag)return;const q=RMK.q(this,".rmst").getBoundingClientRect();this.move(e.clientX-q.left,e.clientY-q.top);};el.oncontextmenu=e=>e.preventDefault();
  this.kd=e=>{const S=this.st;if(!S||e.repeat)return;if(S.phase!=="play"){if((e.key===" "||e.key==="Enter")&&S.phase!=="out"&&document.activeElement===document.body){const b=RMK.q(this,"[data-fx].primary");if(b){e.preventDefault();b.click();}}return;}const m=this.keyOf(e.key);if(m!=null){e.preventDefault();S.hold=m;this.key(m);}};
  this.ku=e=>{const S=this.st;if(S&&S.hold!=null&&this.keyOf(e.key)===S.hold)up();};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);
  RMU.H=0;RMK.music(this.st,X.song);this.draw();if(!this._pt){this._pt=this.paint;this.paint=function(x,W,H,now){this._pt(x,W,H,now);this.fireArt(x,W,H,now);};}RMK.loop(this);return true;},
 /* the first round of a game is the plain one; after that no two rounds in a row play the same */
 deal(){const S=this.st,T=X.tw,L=typeof G!=="undefined"&&FXG.cur&&fevOf(G,FXG.cur),n=(L&&L.runs[FXG.act]||0)+S.nr;S.tw=null;if(!T||(!n&&!window.MTM_FXTW))return;const P=T.filter(t=>t.id!==this.lt);S.tw=(window.MTM_FXTW&&T.find(t=>t.id===window.MTM_FXTW))||P[Math.floor(Math.random()*P.length)];this.lt=S.tw.id;},
 is(t){const S=this.st;return !!(S&&S.tw&&S.tw.id===t);},
 pts(n){const S=this.st;return n*(S.fv>0?2:1)*(S.tw?1.25:1);},
 feed(q,k=1){const S=this.st;if(!S||S.phase!=="play"||S.fv>0||S.t<2)return;const g=X.fg||[.11,.05,.15];S.fm=Math.max(0,Math.min(1,(S.fm||0)+(q==="p"?g[0]:q==="g"?g[1]:-g[2])*k));if(S.fm>=1&&(!X.T0||X.T0-S.t>3))this.fire();},
 fire(){const S=this.st;S.fv=X.fd||7;S.fm=1;S.nf++;S.heat=1;RMK.sfx("rgrush");RMK.sfx("rgcrowd");RMK.punch(this,1.5,"#ff7a2a");const st=RMK.q(this,".rmst");if(st&&!RMK.calm()){const e=document.createElement("div");e.className="fxcut";e.innerHTML=`<img src="${ASSET}${X.cut(S.cid)}" alt=""><b>ไฟลุก!</b><i>แต้ม ×2</i>`;st.appendChild(e);setTimeout(()=>e.remove(),X.nofz?1100:900);if(!X.nofz)RMK.stop(this,640);}else RMK.pop(this,S.W/2,S.H*.3,"ไฟลุก! แต้ม ×2","p big");this.fired&&this.fired();},
 fireArt(x,W,H,now){const S=this.st;if(!S||S.phase!=="play")return;const on=S.fv>0,r=Math.min(2,window.devicePixelRatio||1);x.save();x.setTransform(r,0,0,r,0,0);/* the bar stands still while the picture jumps */
  if(on&&!RMK.calm()){x.save();x.globalCompositeOperation="lighter";x.globalAlpha=.085;const n=9,R=Math.hypot(W,H);for(let i=0;i<n;i++){const a=i/n*6.283+now/1400;x.fillStyle=i%2?"#ffb02a":"#ff5a2a";x.beginPath();x.moveTo(W/2,H*.55);x.lineTo(W/2+Math.cos(a)*R,H*.55+Math.sin(a)*R);x.lineTo(W/2+Math.cos(a+.32)*R,H*.55+Math.sin(a+.32)*R);x.fill();}x.restore();}
  const h=10,y=H-h-6,x0=30,w=W-x0-10,u=on?S.fv/(X.fd||7):S.fm||0;fvR(x,x0-3,y-3,w+6,h+6,"#0d0818");fvR(x,x0,y,w,h,"#2a2047");fvR(x,x0,y,w*u,h,on?Math.floor(now/90)%2?"#ffd34d":"#ff7a2a":u>.75?"#ffb02a":"#e8662a");fvR(x,x0,y,w*u,3,"rgba(255,255,255,.55)");
  const k=(on?1.25+Math.sin(now/70)*.12:u>.75?1.05+Math.sin(now/120)*.08:1)*2;RMK.put(x,fxFlame(on||u>.02),17,y+h/2-3,k,{});if(on)fvT(x,"×2",W-24,y-14,20,"#ffd34d");x.restore();},
 keyOf:k=>k===" "||k==="Enter"?"0":/^[1-6]$/.test(k)?String(+k-1):null,
 begin(){const S=this.st;if(S.phase==="end")this.deal();const five=THAI_IDS.filter(i=>!G||!G.F||G.F[i]);S.cid=X.cuts?X.cuts[Math.floor(Math.random()*X.cuts.length)]:S.lead||five[Math.floor(Math.random()*five.length)]||"kati";img(X.cut(S.cid));
  Object.assign(S,{phase:"play",t:0,P:[],fl:null,heat:0,star:0,sc:0,out:0,hold:null,fm:0,fv:0,nf:0,N:{p:0,g:0,m:0}});RMU.hot=0;this.start();this.draw();RMK.go(this,X.go);if(S.tw&&S.nr)setTimeout(()=>{if(this.st===S&&S.phase==="play")RMK.pop(this,S.W/2,S.H*.26,S.tw.n+"!","p big");},900);evTrack("fest_game",{k:FXG.cur,a:FXG.act,g:id,tw:S.tw&&S.tw.id,round:S.nr+1,lead:S.lead});},
 /* the round is over: a short beat for the last picture, then the stars */
 over(){const S=this.st;if(!S||S.phase!=="play")return;S.phase="out";S.out=0;S.hold=null;S.star=this.stars();S.heat=0;S.fv=0;S.nr++;S.tot+=S.star;S.bst=Math.max(S.bst,S.star);S.nb=S.sc>Math.max(S.bsc,this.top());S.bsc=Math.max(S.bsc,S.sc);evTrack("fest_game_end",{k:FXG.cur,a:FXG.act,g:id,tw:S.tw&&S.tw.id,round:S.nr,star:S.star,sc:Math.round(S.sc),fire:S.nf,p:S.N.p,m:S.N.m,best:S.nb?1:0});const c=RMK.q(this,".rmctl");if(c)c.querySelectorAll("button").forEach(b=>b.disabled=true);RMK.punch(this,1.4);RMK.sfx("rgcrowd");RMK.sfx(S.star?"win":"lose");this.last&&this.last();},
 top(){const L=typeof G!=="undefined"&&FXG.cur&&fevOf(G,FXG.cur);return L&&L.top&&L.top[FXG.act]||0;},
 stars(){const s=this.st.sc,T=X.need;return s>=T[2]?3:s>=T[1]?2:s>=T[0]?1:0;},
 frame(dt){const S=this.st;S.dt=dt;S.t+=dt;if(S.phase==="play"&&S.fv>0){S.fv-=dt;S.heat=1;if(S.fv<=0){S.fv=0;S.fm=0;S.heat=.3;this.cold&&this.cold();}}if(S.phase==="out"){S.out+=dt;if(S.out>(X.outT||1.4)){S.phase="end";this.draw();RMK.sfx("level");}}},
 draw(){const S=this.st;if(!S)return;this.hud();const L=X.leads;
  if(S.phase==="intro"){RMK.pan(this,`<h3>${X.name}</h3>${L?`<p class="center">${X.ask}</p><div class="fxl">${L.map(k=>`<button class="${k===S.lead?"on":""}" data-fl="${k}"><canvas width="96" height="96" data-fvf="${X.face(k)}"></canvas><b>${NM(k)}</b></button>`).join("")}</div>`:""}<p class="fxh">${S.tw?`<b class="fxtw">${S.tw.n}</b><br>${S.tw.s} · แต้ม +25%`:this.tip()}</p>`);RMK.ctl(this,`<button class="btn" data-fx="quit">ไว้ก่อน</button><button class="btn primary" data-fx="go">เริ่ม ▸</button>`);fvFaces(this.el());}
  else if(S.phase==="play"){RMK.pan(this,"");this.keys();}
  else if(S.phase==="end"){const nx=S.star<3?X.need[S.star]-Math.round(S.sc):0,rv=X.rv,q=X.say&&X.say[S.star===3?"w":S.star?"o":"l"],y=q&&q[(S.nr+Math.floor(Math.random()*q.length))%q.length];RMK.pan(this,`<h3>${S.star===3?X.win:S.star?X.ok:X.lose}</h3>${RMK.stars(S.star)}<div class="res"><span>${Math.round(S.sc)} แต้ม${S.nb&&S.nr>0?" · สถิติใหม่!":""}</span>${nx>0?`<span>อีก ${nx} ได้ ★${S.star+1}</span>`:rv?S.sc>=rv[1]?`<span class="fxrv">ทำลายสถิติแล้ว! ${rv[0]} ${rv[1]}</span>`:`<span>เป้าต่อไป · ${rv[0]} ${rv[1]}</span>`:""}${this.res?this.res():""}</div>${y?`<div class="who"><canvas width="96" height="96" data-fvf="${X.face?X.face(y[0]):X.sheet(y[0])}"></canvas><p>${y[1]}</p></div>`:""}`);fvFaces(this.el());RMK.ctl(this,`<button class="btn" data-fx="again">อีกรอบ</button><button class="btn primary" data-fx="end">${S.tot?`เก็บ ★${S.tot} ▸`:"กลับ ▸"}</button>`);}},
 skip(){},
 close(){const S=this.st,el=this.el();document.removeEventListener("keydown",this.kd);document.removeEventListener("keyup",this.ku);this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(S.nr?{star:S.bst,tot:S.tot,nr:S.nr,sc:Math.round(S.bsc),lead:S.lead,N:S.N,rv:X.rv}:null);}}};return M;}
const fxFlame=on=>RMK.pix("fxfl"+(on?1:0),14,16,x=>{const R=(c,a)=>{x.fillStyle=c;for(const [X,Y,w,h] of a)x.fillRect(X,Y,w,h);};R(on?"#ff5a2a":"#5a4a78",[[6,0,2,3],[5,3,4,3],[3,6,8,3],[2,9,10,4],[3,13,8,2],[11,5,1,3]]);R(on?"#ffb02a":"#7a68a0",[[6,5,2,3],[5,8,4,3],[4,11,6,3]]);if(on)R("#fff0b0",[[6,10,2,2],[5,12,4,2]]);});
const NM=k=>G&&G.F[k]?G.F[k].name:k;
/* the head of the first frame of a sheet, on a small canvas */
function fvFaces(el,n=0){let wait=0;el.querySelectorAll("canvas[data-fvf]:not([data-ok])").forEach(c=>{const s=img(c.dataset.fvf);if(!s.complete||!s.naturalWidth){wait=1;return;}c.dataset.ok=1;const x=c.getContext("2d"),q=s.naturalWidth/4,k=+c.dataset.k||.62,y=+c.dataset.y||.1;x.imageSmoothingEnabled=false;x.drawImage(s,q*(1-k)/2,q*y,q*k,q*k,0,0,c.width,c.height);});if(wait&&n<80)setTimeout(()=>fvFaces(el,n+1),120);}

/* ---------- the board ---------- */
const FXG={E:{},S:null,
 reg(k,D){this.E[k]=D;},
 total:k=>FXG.E[k].track[FXG.E[k].track.length-1].at,
 story(k,id,done){const D=this.E[k],sc=D.scenes[id],L=fevOf(G,k);if(!sc){done&&done();return;}const pm=AU.playing?AU.mode:null;UI.modal=null;try{AU.startMusic(D.song);}catch(e){}
  const t0=Date.now(),again=L&&L.seen[id]?1:0;evTrack("fest_scene",{k,id,at:"start",again});playScene(sc.steps(G),()=>{evTrack("fest_scene",{k,id,at:"end",again,s:Math.round((Date.now()-t0)/1000)});if(L)L.seen[id]=1;sc.end&&sc.end(G,L);save();try{AU.startMusic(pm||"hub");}catch(e){}done&&done();},{bg:sc.bg,look:sc.look||"train"});},
 play(k,a){const D=this.E[k],A=D.acts.find(x=>x.id===a);if(!A)return;this.cur=k;this.act=a;UI.modal=null;render();A.open(r=>{if(!r){fevHub(k);return;}this.gain(k,a,r);});},
 gain(k,a,r){const L=fevOf(G,k),D=this.E[k],T=this.total(k),was=L.st;const tot=r.tot==null?r.star:r.tot;L.runs[a]=(L.runs[a]||0)+(r.nr||1);L.crown=L.crown||{};if(r.rv&&r.sc>=r.rv[1]&&!L.crown[a]){L.crown[a]=1;evTrack("fest_record",{k,a,sc:r.sc});}L.best[a]=Math.max(L.best[a]||0,r.star);L.top=L.top||{};L.top[a]=Math.max(L.top[a]||0,r.sc||0);
  const cap=Math.min(T,fevCap(G,k)),two=fevBig(k)&&FEV_LIVE[k]?2:1,add=Math.max(0,Math.min(tot*two,cap-was));L.st=was+add;const got=[];
  for(const R of D.track)if(L.st>=R.at&&!L.rw[R.at]){L.rw[R.at]=1;evTrack("fest_reward",{k,at:R.at,day:fevDayN(G,k),rounds:Object.values(L.runs).reduce((x,n)=>x+n,0)});got.push(R.give(G,L)||R.t);if(R.pick){L.pick=(L.pick||0)+R.pick;if(!R.also)got.pop();}}
  D.after&&D.after(G,L,a,r);save();evTrack("fest_star",{k,a,star:r.star,rounds:r.nr||1,add,st:L.st,day:fevDayN(G,k),capped:add<tot*two?1:0});
  /* a scene of the story waits at some of the steps: it plays first, the reward is handed over after it */
  const sc=Object.keys(D.scenes).find(s=>D.scenes[s].at&&L.st>=D.scenes[s].at&&!L.seen[s]),show=()=>{if(L.pick&&!got.length){AU.sfx&&AU.sfx("gift");ACT.fevpick({v:k});}else if(got.length||L.pick){UI.modal={type:"fevgot",k,got,add};AU.sfx&&AU.sfx("gift");render();}else fevHub(k);};
  if(sc)this.story(k,sc,show);else show();},
 hub(k){const D=this.E[k],L=fevOf(G,k)||fevNew(G,k),T=this.total(k),W=fevWin(k,L.yr),t=todayStr(),lf=Math.round((new Date(W.to+"T00:00:00")-new Date(t+"T00:00:00"))/864e5),cap=fevCap(G,k),full=L.st>=T,hit=!full&&L.st>=cap,nx=D.track.find(R=>L.st<R.at);
  setTimeout(()=>FXG.band(k),30);
  return `<div class="fvh" style="--bg:url(${ASSET}${FEV[k].img})"><div class="fvb"><canvas id="fvcv"></canvas><div class="fvt"><small>${FEV[k].n} · ${t<W.from?"โหมดทดสอบ":lf<0?"เล่นต่อได้ทั้งปี":lf===0?"วันสุดท้าย":`เหลืออีก ${lf} วัน`}${FEV_LIVE[k]&&fevBig(k)&&!full?" · วันนี้ดาว ×2":""}</small><h2>${FEV[k].t}</h2></div></div>
   <div class="fvs"><div class="fvbar"><i style="width:${L.st/T*100}%"></i>${D.track.map(R=>`<button class="${L.st>=R.at?"on":""}" style="left:${R.at/T*100}%" data-act="fevnode" data-k="${k}" data-v="${R.at}" aria-label="${R.at} ดาว: ${R.t}"><b>${L.st>=R.at?"✓":R.at}</b></button>`).join("")}</div>
   <p>★ <b>${L.st}</b>/${T} ${full?"· ได้ของครบแล้ว":hit?`· วันนี้ดาวเต็มแล้ว พรุ่งนี้เพิ่มอีก ${FEV[k].per}`:`· อีก <b>${nx.at-L.st}</b> ได้ ${nx.t}`}</p></div>
   ${L.pick?`<button class="btn gold fvpk" data-act="fevpick" data-v="${k}">เลือกชุด (${L.pick})</button>`:""}
   <div class="fva">${D.acts.map(A=>{const lk=A.lock&&A.lock(G,L);return `<button class="${lk?"lk":""}" data-act="fevplay" data-k="${k}" data-v="${A.id}" ${lk?"disabled":""}><span style="background-image:url(${ASSET}${A.img});${A.pos?`background-position:${A.pos}`:""}"></span>${(L.crown||{})[A.id]?`<u aria-label="ทำลายสถิติแล้ว"></u>`:""}<b>${A.n}</b><small>${lk||((L.top||{})[A.id]?`สูงสุด ${L.top[A.id]}`:A.s)}</small>${A.nostar?"":`<em>${[1,2,3].map(i=>`<i class="${(L.best[A.id]||0)>=i?"on":""}"></i>`).join("")}</em>`}</button>`;}).join("")}</div>
   ${D.extra?D.extra(G,L):""}
   <div class="fvr">${Object.keys(D.scenes).filter(s=>L.seen[s]).map(s=>`<button class="btn sm ghost" data-act="fevscene" data-k="${k}" data-v="${s}">▶ ${D.scenes[s].n}</button>`).join("")}</div></div>`;},
 /* the people of the event walk about along the foot of the banner */
 band(k){const D=this.E[k],cv=document.getElementById("fvcv");if(!cv||cv._on)return;cv._on=1;const P=D.band(G).map((f,i,a)=>({f:f.f,row:f.row,h:f.h||1,x:(i+.6)/(a.length+.2),v:(i%2?-1:1)*(.02+Math.random()*.025),w:Math.random()*4}));let last=performance.now();
  const tk=()=>{if(!document.body.contains(cv))return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(w&&h){if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);}const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);const z=Math.min(104,h*.56);
   for(const p of P){p.w-=dt;if(p.w<0){p.w=1.5+Math.random()*3;p.go=!p.go;if(Math.random()<.4)p.v=-p.v;}if(p.go){p.x+=p.v*dt*2;if(p.x<.06||p.x>.94){p.v=-p.v;p.x=Math.max(.06,Math.min(.94,p.x));}}fvSh(x,p.x*w,h-9,z*.34);fvS(x,p.f,p.go&&p.row==null?2:p.row||0,Math.floor(now/(p.go?150:320)+p.x*9),p.x*w,h-8,z*p.h,{f:p.v<0});}}
   requestAnimationFrame(tk);};requestAnimationFrame(tk);}};
UPG_MODAL.fevgot=m=>{const D=FXG.E[m.k],L=fevOf(G,m.k);return `<div class="fvg"><h2>ได้ของแล้ว!</h2><div class="fvgl">${m.got.map((g,i)=>`<div style="--i:${i}">${g.img?`<img src="${ASSET}${g.img}" alt="">`:`<i class="fvst"></i>`}<b>${g.t||g}</b></div>`).join("")}</div></div><div class="mfoot">${L.pick?`<button class="btn primary" data-act="fevpick" data-v="${m.k}">เลือกชุด ▸</button>`:`<button class="btn primary" data-act="fevback" data-v="${m.k}">ไปต่อ ▸</button>`}</div>`;};
/* an outfit of the player's choice: five girls, the ones that have theirs are marked */
UPG_MODAL.fevpick=m=>{const L=fevOf(G,m.k),D=FXG.E[m.k],k=D.fit;setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>เลือกชุดให้ใคร</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>`<button data-act="fevtake" data-k="${m.k}" data-v="${id}" ${L.dress[id]?"disabled":""}><img src="${ASSET}${id}_${k}.webp" alt=""><b>${NM(id)}</b><small>${L.dress[id]?"มีแล้ว":D.fitn(id)}</small></button>`).join("")}</div>`;};
const fvDress=(G,L,ids)=>{L.dress=L.dress||{};const n=ids.filter(id=>G.F[id]&&!L.dress[id]);n.forEach(id=>L.dress[id]=1);xmasNewLook(n);return n;};
const fvCardGive=(G,id)=>{G.cards=G.cards||{};if(!G.cards[id])G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};return {t:`การ์ด ${CARDS[id].r} “${CARDS[id].t}”`,img:CARD_ART[id].f+".webp"};};
const fvDust=(G,n)=>{G.dust=(G.dust||0)+n;return {t:`เศษดาว ✦ ${n}`};};
const fvCash=(G,n)=>{G.cash+=n;return {t:`เงิน ฿${n.toLocaleString()}`};};
Object.assign(ACT,{
 fevplay:d=>FXG.play(d.k,d.v),fevback:d=>fevHub(d.v),fevscene:d=>FXG.story(d.k,d.v,()=>fevHub(d.k)),
 fevnode:d=>{const R=FXG.E[d.k].track.find(x=>x.at===+d.v),L=fevOf(G,d.k);if(R)toast(`★ ${R.at}: ${R.t}${L.st>=R.at?" · ได้แล้ว":""}`);},
 fevpick:d=>{UI.modal={type:"fevpick",k:d.v};render();},
 fevtake:d=>{const L=fevOf(G,d.k);if(!L||!L.pick||(L.dress||{})[d.v])return;L.pick--;fvDress(G,L,[d.v]);if(THAI_IDS.filter(id=>G.F[id]).every(id=>L.dress[id]))L.pick=0;save();AU.sfx&&AU.sfx("level");evTrack("fest_outfit",{k:d.k,id:d.v});UI.modal={type:"fevgot",k:d.k,got:[{t:`${NM(d.v)} · ${FXG.E[d.k].fitn(d.v)}`,img:`${d.v}_${FXG.E[d.k].fit}.webp`}]};render();}});
(()=>{const s=document.createElement("style");s.textContent=`
.fvh{display:grid;gap:12px}.fvb{position:relative;height:clamp(150px,27dvh,240px);margin:-4px -4px 0;background:var(--bg) center/cover;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;overflow:hidden}.fvb:before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(12,8,24,.82),transparent 58%)}.fvb canvas{position:absolute;inset:0;width:100%;height:100%}.fvt{position:absolute;left:12px;right:52px;top:9px;color:#fff;text-shadow:2px 2px 0 #120c22}.fvt h2{margin:0;font-size:22px;line-height:1.25;text-align:left;color:#ffe9b0}.fvt small{font-weight:600}
.fvs p{margin:14px 0 0;text-align:center;font-variant-numeric:tabular-nums}.fvs p b{color:#ffd34d}.fvbar{position:relative;height:14px;margin:10px 18px 0;background:#1a1230;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}.fvbar i{position:absolute;left:0;top:0;bottom:0;background:#ffd34d;box-shadow:inset 0 4px 0 #fff0b0;transition:width .7s steps(14)}.fvbar button{position:absolute;top:50%;width:44px;height:44px;translate:-50% -50%;padding:0;border:0;background:none;cursor:pointer}.fvbar b{display:grid;place-items:center;width:28px;height:28px;margin:auto;font-size:13px;color:#fff;background:#3a2f55;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #7a68ac,inset 0 -4px 0 #241a3d}.fvbar .on b{background:#e8b23a;color:#1a1208;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #fff0b0,inset 0 -4px 0 #a8742e}
.fva{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fva button{position:relative;display:grid;align-content:end;gap:1px;min-height:clamp(132px,20dvh,176px);padding:10px 10px 14px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#241a3d;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818;touch-action:manipulation}.fva button:active:not(:disabled){translate:0 5px;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 3px 0 2px #0c0818}.fva button:nth-child(3):last-child{grid-column:1/-1;min-height:92px}.fva span{position:absolute;inset:0;background:center/cover}.fva span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 28%,rgba(12,8,24,.92) 78%)}.fva b,.fva small{position:relative;line-height:1.25}.fva b{font-size:17px}.fva small{color:#e6dcff;font-size:13px}.fva em{position:absolute;right:8px;top:8px;display:flex;gap:3px}.fva em i{width:16px;height:16px;background:#1a1230;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}.fva em i.on{background:#ffd34d}.fva .lk{filter:saturate(.4) brightness(.75);cursor:default}
.fvr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.fvr:empty{display:none}.fvpk{width:100%}
.fvg{text-align:center}.fvgl{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:12px 0}.fvgl div{display:grid;gap:8px;justify-items:center;width:min(150px,42%);animation:fvpop .45s steps(8) both;animation-delay:calc(var(--i)*.14s)}.fvgl img{width:100%;height:150px;object-fit:cover;object-position:50% 8%;background:#2a2047;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d}.fvst{width:84px;height:84px;margin:33px 0;background:#ffd34d;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}@keyframes fvpop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:none}}
.fvp{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px}.fvp button{display:grid;gap:2px;padding:0 0 9px;font:inherit;color:#fff;border:0;cursor:pointer;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 7px 0 2px #0c0818}.fvp button:active{translate:0 4px}.fvp button:disabled{opacity:.45;box-shadow:0 0 0 2px #0c0818}.fvp img{width:100%;height:clamp(96px,16dvh,150px);object-fit:cover;object-position:50% 6%;background:#5b4a86}.fvp small{padding:0 4px;color:#e6dcff;font-size:12px;line-height:1.25}
.fxl{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.fxl button{display:grid;gap:2px;padding:4px 2px 7px;font:inherit;font-size:14px;color:#fff;border:0;background:#33284f;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #7a68ac,inset 0 -4px 0 #1d1433;cursor:pointer;touch-action:manipulation}.fxl button.on{background:#7a4a12;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,inset 0 -4px 0 #4a2c0a}.rmst .fxl canvas{position:static;width:100%;height:auto;aspect-ratio:1;image-rendering:pixelated}.fxh{text-align:center}.fxtw{color:#ffd34d;font-size:20px}.fxrv{color:#ffd34d}.rmst .who canvas{position:static;flex:none;width:56px;height:56px;image-rendering:pixelated;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}
.fxcut{position:absolute;left:0;right:0;top:18%;height:36%;overflow:hidden;pointer-events:none;background:repeating-linear-gradient(100deg,#ff5a2a 0 26px,#ff7a2a 26px 52px);clip-path:polygon(0 12%,100% 0,100% 88%,0 100%);animation:fxcut .9s steps(18) both}.fxcut img{position:absolute;left:0;top:9%;height:215%;width:66%;object-fit:cover;object-position:50% 0;animation:fxcutp .9s steps(18) both}.fxcut b{position:absolute;right:5%;top:26%;font-size:min(40px,10.5vw);line-height:1.1;color:#fff;text-shadow:3px 3px 0 #7a1410,-2px 2px 0 #7a1410,2px -2px 0 #7a1410,-2px -2px 0 #7a1410}.fxcut i{position:absolute;right:5%;top:58%;font-style:normal;font-weight:800;font-size:min(26px,7vw);color:#ffe28a;text-shadow:2px 2px 0 #7a1410,-2px 2px 0 #7a1410,2px -2px 0 #7a1410,-2px -2px 0 #7a1410}
@keyframes fxcut{0%{transform:translateX(-102%)}16%{transform:none}76%{transform:none;opacity:1}100%{transform:translateX(102%)}}@keyframes fxcutp{0%{translate:-30% 0}100%{translate:6% 0}}
.fva u{position:absolute;left:8px;top:8px;width:26px;height:20px;background:#ffd34d;clip-path:polygon(0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%,0 100%);box-shadow:inset 0 -5px 0 #a8742e}
.fxg .rmctl.play .btn{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.fxg .btn .kic{display:block;width:min(74px,19vw);height:min(74px,19vw);margin:0 auto}.fxg .rmctl.fx4 .btn,.fxg .rmctl.fx3 .btn{padding:4px 2px 12px}
.fxtm{flex:1;height:12px;background:#1a1230;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;position:relative}.fxtm b{position:absolute;left:0;top:0;bottom:0;background:#ffd34d}.fxtm.lo b{background:#ff6b6b}.fxsc{font-size:22px;min-width:3ch;text-align:right;color:#ffe9b0}
@media (min-width:900px){.fvb{height:260px}.fvp{grid-template-columns:repeat(5,1fr)}.fva button{min-height:190px}}
@media (max-height:520px){.fvh{grid-template-columns:1.1fr 1fr;align-items:start}.fvb{height:150px}.fva{grid-row:1/3;grid-column:2;margin-top:44px}.fva button{min-height:120px}.fxg .btn .kic{width:44px;height:44px}.fxl canvas{max-width:52px;margin:0 auto}}
@media (max-height:520px){.fxcut{top:10%;height:62%}.fxcut img{width:36%}}@media (prefers-reduced-motion:reduce){.fvgl div{animation:none}}`;document.head.appendChild(s);})();

/* ================= Children's Day: "the day the whole camp was seven" =================
   Rin finds Grandpa Chai's film camera; the flash turns the five into seven-year-olds, and it only turns them back when all five smile at once — really smile.
   They are children here: nothing of love, courting or closeness anywhere in this event. The child pictures are used in these scenes and these two games and nowhere else; the dinosaur suits are the grown girls'.
   Games: the balloon pump (hold and let go) and the tiny Muay Thai show (listen, then answer the drum). */
fvSong("kid",{bpm:126,sw:.12,v:1.32,sc:"c",vo:"bell",ch:"C F C G C F G C Am F C G F G C C",
 ld:"e5 g5 . e5 g5 . c6 . | a5 . c6 a5 f5 - . . | e5 g5 . e5 g5 . e5 . | d5 . e5 d5 g4 - . . | e5 g5 . e5 g5 . c6 . | a5 c6 . a5 f5 . a5 . | g5 . f5 . e5 . d5 . | c5 - . g4 c5 - . . | a5 . a5 g5 e5 . a5 . | f5 . f5 a5 c6 - . . | g5 . g5 e5 c5 . e5 . | d5 . g5 . d5 - . . | a5 a5 . g5 f5 . e5 . | g5 g5 . f5 d5 . b4 . | c5 . e5 . g5 . e5 . | c6 - . g5 c6 - . .",
 f({e,b,t,h,H,D,c,m}){if(e===0||e===4)SV.piz(D,t,c[0]+(e?7:0),.34);if(e===2||e===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.075));if(e%2)SV.shk(D,t,.04);if(e===0||e===4)SV.kick(D,t,.28);if(e===2||e===6)SV.clap(D,t,.1);
  if(H>0){SV.wood(D,t,.05,e%4===2);if(e===7&&b%2)SV.tum(D,t,.2);}if(H>1){SV.ting(D,t,.09,e%2);SV.wood(D,t+h/2,.03,1);}if(b%4===3&&e===6){SV.o(D,t,"sine",1200,.07,.01,.12,1900);SV.o(D,t+.13,"sine",1900,.06,.01,.12,1200);}
  if(m){SV.bell(D,t,m[0],.05);SV.mal(D,t,m[0],.2);if(b>7)SV.o(D,t,"sine",scHz(m[0]+12),.06,.02,Math.max(.1,m[1]*h*.8));}}});
Object.assign(FXN,{
 fvblow(D,t){SV.n(D,t,"bandpass",900+(FXG.bs||0)*1500,1.6,.13,.11,1300+(FXG.bs||0)*1700,.02);SV.o(D,t,"sine",180+(FXG.bs||0)*420,.05,.01,.1,210+(FXG.bs||0)*520);},
 fvpop(D,t){SV.n(D,t,"highpass",1200,.6,.5,.07);SV.o(D,t,"square",420,.16,.001,.05,90);SV.n(D,t+.05,"bandpass",2600,1,.1,.2,900);},
 fvfft(D,t){for(let i=0;i<9;i++)SV.o(D,t+i*.06,"sawtooth",520-i*34+(i%2)*90,.05,.005,.06,430-i*30);SV.n(D,t,"bandpass",1800,.9,.12,.55,600);},
 fvtie(D,t){SV.o(D,t,"sine",700,.12,.002,.07,1250);SV.o(D,t+.07,"sine",1100,.1,.002,.06,1700);},
 fvgiant(D,t){SV.tum(D,t,.5);SV.kick(D,t,.5);SV.n(D,t,"lowpass",500,.8,.3,.3,160);},
 fvshut(D,t){SV.n(D,t,"highpass",3000,.7,.3,.03);SV.wood(D,t+.03,.2,1);SV.n(D,t+.16,"highpass",2400,.7,.22,.05);SV.bell(D,t+.2,96,.05);}});
const KD_B=[["ช้าง",0,0],["ไดโนเสาร์",1,0],["หัวใจ",2,0],["ดาว",3,0],["นวม",0,1],["ไก่ชน",1,1],["ดอกบัว",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the right shape, let go when it fills the ring ---------- */
const KDB=fxGame("fxkid1",{name:"ลูกโป่งของหนู",song:"rm_kid",go:"เป่า!",need:[28,65,115],win:"เด็กทั้งตำบลมีลูกโป่งแล้ว!",ok:"หนู ๆ ยิ้มกันใหญ่",lose:"ลมหมดก่อน เอาใหม่นะ",outT:2.2,T0:42,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["ป้าแต๋ว",240],
 tw:[{id:"giant",n:"ครูแดงขอด้วย",s:"ไดโนยักษ์มาถี่ขึ้น"},{id:"forget",n:"หนูขี้ลืม",s:"ดูให้ทัน เดี๋ยวหนูลืมว่าขออะไร"},{id:"run",n:"ลูกโป่งซน",s:"หลุดมือบ่อย คว้าให้ทัน"}],
 say:{w:[["fah","ไดโนยักษ์ลอยไปแล้ว ครูแดงยังเกาะอยู่เลยนะ"],["mali","แจกหมดแล้วค่ะ~ เหลือแต่เชือก หนูเอามาถักเปียให้ไดโนเสาร์"]],o:[["rin","ลูกหนึ่งใช้ลมสองวินาทีค่ะ รินจดไว้แล้ว"],["kati","กะทิเป่าด้วยปากก็ได้นะ! …ขอนั่งแป๊บ"]],l:[["ploy","แตกไปหลายลูก ไม่ใช่ฝีมือพลอยนะ"],["kati","เสียงโป๊ะสนุกกว่าลูกโป่งอีก!"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{T:42,
 tip:()=>"<b>กดค้าง</b>ลูกโป่งที่หนูขอ <b>ปล่อย</b>ตอนพอดีวง<br>ลอยหนีเมื่อไหร่ แตะคว้าไว้!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="kdT" style="width:100%"></b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,g:null,last:-1,lw:-1,fell:0,hop:0,tk:0});this.next();},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.cu={q:KD_Q[q],w,t:0,no:0};},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);},
 key(k){const S=this.st;if(S.g){this.beat();return;}if(S.run&&S.ks[+k]===S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st;if(S.g){this.beat();return;}const r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.85+18)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"คว้าไว้ได้!","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||S.g)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s,d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.6;this.feed("m");S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"ไม่ใช่อันนี้!","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.055*fw?"p":Math.abs(d)<.13*fw?"g":"m";if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
  RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`พอดีเป๊ะ ×${S.c}`:"พอดีเป๊ะ!"):q==="g"?"สวย":d<0?"จิ๋วไปนิด":"ตึงเปรี๊ยะ",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);S.n++;
  /* now and then a perfect one slips out of the child's hand */
  if(q==="p"&&!S.run&&S.n>(this.is("run")?0:2)&&Math.random()<(this.is("run")?.7:.24)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"ลอยไปแล้ว!","g");}
  else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});
  if(S.n%(this.is("giant")?4:7)===0){S.cu=null;S.g={i:0,t:0,ok:0,w:.36};RMK.pop(this,W/2,H*.24,"ไดโนยักษ์! แตะให้ตรงวง","p big");RMK.sfx("rgrush");}else this.next();},
 beat(){const S=this.st,g=S.g;if(!g||g.cd>0||g.end)return;const u=g.t/.78,d=Math.abs(u-1),q=d<.11?"p":d<.24?"g":"m";g.cd=.22;g.i++;g.t=-.18;if(q!=="m"){g.ok++;g.w+=.21;}RMK.pop(this,S.W/2,S.H*.3,q==="p"?"ฟู่!":q==="g"?"ฟู่":"ลมรั่ว",q==="p"?"p big":q);RMK.sfx(q==="m"?"fvfft":"fvgiant");if(q!=="m")RMK.sfx("whrise"+(3+g.i));
  if(g.i>=3)g.end=.001;},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  const left=this.T-S.t,b=document.getElementById("kdT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  if(S.cu){S.cu.t+=dt;S.cu.no=Math.max(0,S.cu.no-dt);}
  if(S.b){S.b.t+=dt;S.b.s+=dt*Math.min(1.12,.66+S.n*.022)*(S.fv>0?1.25:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.2:1.13)){S.b=null;S.hold=null;S.c=0;this.feed("m");S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"โป๊ะ!!","m");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.24*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10){S.run=null;}}
  if(S.g){const g=S.g;g.cd=Math.max(0,(g.cd||0)-dt);if(g.end){g.end+=dt;if(g.end>1.5){this.add(g.ok*3,"g");S.g=null;this.next();}}else{g.t+=dt;if(g.t>1.15){g.i++;g.t=-.12;RMK.pop(this,W/2,H*.3,"ช้าไป","m");RMK.sfx("fvfft");if(g.i>=3)g.end=.001;}}}
  if(left<=0&&!S.g){S.b=null;this.over();}},
 last(){const S=this.st;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber */
  const dx=W*(wide?.78:.86),dh=ch*1.2,gg=S.g&&S.g.end&&S.g.ok>1?Math.min(1,S.g.end/1.4):0;if(!gg){fvSh(x,dx,gy,dh*.45);if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",S.b?3:0,Math.floor(now/(S.b?120:300)),dx,gy-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});}
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(!S.g&&S.phase==="play"){/* the ring to fill */const w=S.bw*.9,cy=Y-w*.6,R=w*.42,n=22,sp=S.b?now/500:0,near=S.b&&Math.abs(S.b.s-.9)<(S.fv>0?.11:.055);for(let i=0;i<n;i++){const a=i/n*6.283+sp;const s=near?11:8;fvR(x,X+Math.cos(a)*R-s/2-1,cy+Math.sin(a)*R-s/2-1,s+2,s+2,"#120c22");fvR(x,X+Math.cos(a)*R-s/2,cy+Math.sin(a)*R-s/2,s,s,near?"#ffd34d":"#fff");}}
   if(S.b){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,S.bw*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});}
   if(S.g){const g=S.g,w=S.bw*1.5*g.w,ly=g.end&&g.ok>1?-H*1.1*Math.pow(Math.max(0,g.end-.35),2):0;if(gg)fvS(x,"coach_dino_sheet.webp",4,1+Math.floor(now/120)%2,X+Math.sin(now/200)*10,Y+dh*.55+ly,dh,{});kdBal(x,-1,X,Y+ly,w,{r:Math.sin(now/160)*.05});
    if(!g.end){const u=fvE.cl(g.t/.78),R=w*.44,k=R*(2.3-1.3*u),cy=Y-w*.55;for(const [rr,c,s] of [[R,"#ffd34d",7],[k,Math.abs(g.t/.78-1)<.11?"#fff":"#ff9ac0",9]])for(let i=0;i<26;i++){const a=i/26*6.283;fvR(x,X+Math.cos(a)*rr-s/2-1,cy+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,X+Math.cos(a)*rr-s/2,cy+Math.sin(a)*rr-s/2,s,s,c);}}}}
  /* the happy ones are lifted off their feet a little and drift away */
  for(const u of S.up||[]){const k=fvE.cl(u.t/1.5),X=u.x+Math.sin(u.t*5)*8-W*.1*k,Y=(u.y||gy)-H*1.05*k*k-H*.05*k;if(u.t<0)continue;if(!u.solo)kdS(x,u.q,"win",now,X,Y,ch*.92,{r:Math.sin(now/180)*.08});kdBal(x,u.k,X+ch*.14,Y-ch*.5,u.w,{r:Math.sin(now/240)*.1});}
  /* the child whose turn it is */
  const c=S.cu;if(c){const u=fvE.out(fvE.cl(c.t/.28)),X=S.kx-(1-u)*W*.3,sh=c.no>0?Math.sin(now/28)*6:0,hp=S.b&&S.b.k===c.w?Math.abs(Math.sin(now/90))*10:0;fvSh(x,X,gy,ch*.42);kdS(x,c.q,u<1?"walk":"idle",now,X+sh,gy-hp,ch,{});
   if(u>.6){const bw=Math.min(78,W*.21),by=gy-ch*.98-bw*.5,p=S.b&&S.b.k===c.w?1.1:1+Math.sin(now/200)*.03,z=bw*p;fvR(x,X-z/2-4,by-z/2-4,z+8,z+8,"#120c22");fvR(x,X-z/2,by-z/2,z,z,c.no>0?"#ffc2c2":"#fff");fvR(x,X-7,by+z/2,14,8,"#120c22");fvR(x,X-4,by+z/2-1,8,7,c.no>0?"#ffc2c2":"#fff");if(this.is("forget")&&c.t>1.15&&!(c.no>0))fvT(x,"?",X,by+z*.2,z*.62,"#ff7a2a");else kdBal(x,c.w,X,by+z*.46,z*.92);}}
  if(S.run){const r=S.run,bl=Math.floor(now/90)%2;kdBal(x,r.k,r.x,r.y,r.w,{r:Math.sin(now/150)*.16});const R=r.w*.62;for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?1:-1,cx=r.x+sx*R,cy=r.y-r.w*.55+sy*R;fvR(x,cx-(sx>0?14:0),cy-2,14,5,bl?"#ffd34d":"#fff");fvR(x,cx-2,cy-(sy>0?14:0),5,14,bl?"#ffd34d":"#fff");}}
  for(const f of S.fly||[])kdBal(x,f.k,f.x,f.y,f.w,{r:f.a+1.57,ay:.6});
  if(S.all){for(const a of S.all){a.y-=a.v*(S.dt||.016);kdBal(x,a.k,a.x+Math.sin(now/300+a.p)*12,a.y,a.w,{r:Math.sin(now/260+a.p)*.12});}fvRain(S,x,W,H,S.dt||.016,40,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) the tiny Muay Thai show: Kru Daeng drums a bar on his pad, the children answer it on the same beats ---------- */
const KD_PH=[["ไหว้ครู",1,1,[[0,4],[0,2,4]]],["จระเข้ฟาดหาง",2,4,[[0,3,6],[0,2,3,6]]],["หนุมานถวายแหวน",3,3,[[0,1,4,6],[0,2,3,4,6]]],["หักงวงไอยรา",4,4,[[0,3,4,6,7],[0,2,3,4,6,7]]]];
/* every round draws its own two bars for each move; the last bar always ends on the last step, for the tail kick */
const KD_PL=[[[0,4],[0,2,4],[0,4,6],[0,4,5]],[[0,3,6],[0,2,3,6],[0,3,4,6],[0,1,4,6]],[[0,1,4,6],[0,2,3,4,6],[0,3,4,7],[0,1,2,4,6]],[[0,3,4,6,7],[0,2,3,4,6,7],[0,1,3,4,6,7],[0,2,4,5,6,7]]],
 KD_PN=[[[0,3],[0,3,4]],[[0,3,5],[0,3,5,6]],[[0,1,3,4,6],[0,3,4,6,7]],[[0,1,3,5,6,7],[0,1,2,3,5,6,7]]];
const KD_E=.262;/* an eighth */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"แม่ไม้มวยไทยจิ๋ว",song:null,go:"ฟังกลอง!",ask:"ให้ใครนำแถว",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[22,42,62],win:"ไดโนเสาร์แพ้เด็กเจ็ดขวบ!",ok:"คนดูลุกขึ้นปรบมือ",lose:"ล้มกันทั้งแถว แต่คนดูชอบมาก",outT:3.6,nofz:1,fd:8.4,fg:[.1,.05,.12],cut:i=>i+"_kid.webp",rv:["ครูแดง",105],
 tw:[{id:"fast",n:"กลองมือไว",s:"ทุกอย่างเร็วขึ้น"},{id:"dark",n:"ไฟเวทีดับ",s:"ตอนตอบไม่มีช่องให้ดู ใช้หูล้วน ๆ"},{id:"new",n:"ครูแดงแต่งท่าใหม่",s:"จังหวะแปลกกว่าเดิมทุกท่อน"}],
 say:{w:[["kati","ครูแดงกลิ้งไปถึงหน้าร้านส้มตำเลย!"],["rin","ไดโนเสาร์สูญพันธุ์อีกรอบแล้วค่ะ"]],o:[["mali","คุณยายแถวหน้าปรบมือจนฟันปลอมหลุดค่ะ~"],["fah","ฟ้าหลับไปท่อนนึง ยังตรงจังหวะเลยนะ"]],l:[["ploy","มีคนก้าวผิดข้าง …พลอยเองแหละ"],["kati","ล้มพร้อมกัน ก็คือพร้อมกันนะ!"]]},img:["bg_kidstage.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"<b>ฟัง</b>ครูแดงตีเป้าหนึ่งรอบ แล้ว<b>แตะตอบ</b>ให้ตรงช่องเดิม",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"ฟังกลอง":"โชว์วันเด็ก"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">ฮึบ!</button>`);},
 start(){const pk=(p,n)=>{const a=Math.floor(Math.random()*p.length);let b=a;while(b===a)b=Math.floor(Math.random()*p.length);return [p[a],p[b]].sort((x,y)=>x.length-y.length);},fr=!this.st.tw&&!this.st.nr;this.st.E=KD_E*(this.is("fast")?.86:1);this.st.ph=KD_PH.map((q,i)=>[q[0],q[1],q[2],fr?q[3]:this.is("new")?KD_PN[i]:pk(KD_PL[i])]);Object.assign(this.st,{e:-9,bar:-1,no:[],c:0,mv:0,fl:null,oops:0,dx:0,dh:0,end:0,pz2:0});},
 touch(){this.key("0");},
 /* bar 0 counts in; then for every pattern one bar of listening and one of answering */
 at(t){const KD_E=this.st.E||.262,b=Math.floor(t/(KD_E*8)),k=b-1,p=k<0?-1:k>>2;return {b,k,p,s:k<0?0:(k>>1)&1,ans:k>=0&&!!(k&1),u:t/(KD_E*8)-b};},
 key(){const S=this.st,KD_E=S.E,KD_PH=S.ph,A=this.at(S.t+.0),L=KD_E*8;/* a tap a hair before the bar belongs to it */const near=(b,ds)=>{const k=b-1;if(k<0||!(k&1))return null;const P=KD_PH[k>>2];if(!P)return null;let best=null;P[3][(k>>1)&1].forEach((n,i)=>{const d=S.t-(b*L+n*KD_E);if(S.no[b+"_"+i]==null&&Math.abs(d)<.17&&(!best||Math.abs(d)<Math.abs(best.d)))best={b,i,d,n};});return best;};
  const h=near(A.b)||near(A.b+1);S.dh=.12;fvPlay((D,t)=>{SV.tum(D,t,.5);SV.wood(D,t,.12,1);});
  if(!h){if(A.ans||A.p<0){S.c=0;S.oops=.5;if(A.ans){S.sc=Math.max(0,S.sc-1);this.feed("m");RMK.pop(this,S.W*.36,S.H*.42,"อุ๊ย!","m");}}this.hud2();return;}
  const q=Math.abs(h.d)<.075?"p":"g";S.no[h.b+"_"+h.i]=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.24;S.dx=.18;RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.W*(.24+Math.random()*.3),S.H*.4,q==="p"?(S.c>4?`เป๊ะ ×${S.c}`:"เป๊ะ!"):"ได้",q);RMK.burst(S,S.W*.74,S.H*.68,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);
  const P=KD_PH[(h.b-1)>>2],pt=P[3][((h.b-1)>>1)&1];if(h.b===16&&h.i===pt.length-1&&h.n===7)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,KD_E=S.E||.262,KD_PH=S.ph||[];this.frame(dt);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);if(S.phase!=="play")return;
  const e=Math.floor(S.t/KD_E);if(e!==S.e){S.e=e;const A=this.at(e*KD_E+.01),s=((e%8)+8)%8,P=A.p>=0?KD_PH[A.p]:null,hit=P&&!A.ans&&P[3][A.s].includes(s),b=Math.max(0,A.b-1),c=KD_CH[b%8],m=KD_LD[b%8][s];
    if(A.b<=16)fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,KD_E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.ans?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*KD_E*.9));}});
    if(hit){S.dh=.2;S.dr=1;}
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"สาม สอง หนึ่ง":!P?"":A.ans?"ตอบ!":`ฟัง · ${P[0]}`;if(P&&!A.ans&&A.s===0){RMK.pop(this,S.W/2,S.H*.33,P[0]+"!","p big");RMK.sfx("rgcrowd");}S.dr=0;RMU.H=0;}
    /* a beat that went by unanswered: one of them stumbles, and it is funny */
    if(P){}}
  const L=KD_E*8,A=this.at(S.t);if(A.ans&&A.p>=0&&A.p<4)KD_PH[A.p][3][A.s].forEach((n,i)=>{const k=A.b+"_"+i;if(S.no[k]==null&&S.t-(A.b*L+n*KD_E)>.17){S.no[k]="m";S.N.m++;S.c=0;S.oops=.5;this.feed("m");}});
  if(S.t>L*17+.12){this.over();}},
 last(){const S=this.st;S.boom=0;RMK.sfx("fvfft");RMK.sfx("fvgiant");},
 paint(x,W,H,now){const S=this.st,KD_E=S.E||.262,PH=S.ph||KD_PH,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidstage.webp",0,0,W,H,wide?.5:.56,.62))RMK.grad(x,0,0,W,H,"#8a5ab0","#3a2050");const gy=H*.87,kh=Math.min(H*.34,W*.44,230),A=this.at(S.phase==="play"?S.t:0),P=PH[Math.max(0,Math.min(3,A.p))],pl=S.phase==="play",o=S.phase==="out"||S.phase==="end"?S.phase==="end"?9:S.out:-1;
  const cx=wide?W*.4:W*.31,sp=wide?kh*.62:W*.15;
  /* the lights swing with the beat */
  if(!RMK.calm()&&pl)for(let i=0;i<4;i++){x.save();x.globalAlpha=.1+.06*(i===(S.e&3));x.fillStyle=["#ff7ab0","#ffd34d","#7ac0ff","#8fe08a"][i];const X=W*(.2+i*.2),sw=Math.sin(now/500+i)*W*.1;x.beginPath();x.moveTo(X-6,0);x.lineTo(X+6,0);x.lineTo(X+sw+W*.13,gy);x.lineTo(X+sw-W*.13,gy);x.fill();x.restore();}
  /* the big dinosaur */
  const dh=kh*(wide?1.5:1.32);let X=W*(wide?.72:.81)-(o<0?0:0)+(S.dx>0?Math.sin(S.dx*50)*6+8:0);
  if(o>=0){const u=fvE.cl(o/2.2);if(o<.25)fvS(x,"coach_dino_sheet.webp",4,0,X,gy,dh,{f:1});else if(o<2.2&&S.star){const q=(o-.25)/1.95,rx=X-Math.sin(q*3.14)*W*.62;fvSh(x,rx,gy,dh*.4);x.save();x.translate(rx,gy-dh*.3);x.rotate(-q*18.85);drawFrame(x,img("coach_dino_sheet.webp"),4,2,0,dh*.3,dh,false,1);x.restore();if(Math.random()<.6)S.P.push({x:rx,y:gy-6,vx:(Math.random()-.5)*60,vy:-40,g:60,l:.5,t:0,c:"#fff",s:7});}
   else{const c=S.star?Math.min(3,Math.floor((o-2.2)*5)):0;fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.star?5:0,S.star?c:Math.floor(now/300),X,gy,dh,{f:1});}}
  else{fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.dh>0&&pl&&!A.ans?3:S.dx>0?1:0,S.dh>0&&!A.ans?(S.dh>.1?2:1):Math.floor(now/260),X,gy-(pl?Math.abs(Math.sin(S.t/KD_E*1.5708))*5:0),dh,{f:1});}
  /* three children of the village behind, the leader in front; while they listen they sway, when they answer they move together */
  const act=S.mv>0,jump=act?Math.sin(S.mv/.24*3.14)*kh*.16:0,oh=o>=0&&S.star;
  for(let i=0;i<3;i++){const kx=cx+(i-1)*sp*1.25,bad=S.oops>0&&i===(S.N&&S.N.m||0)%3,r=bad?Math.sin(S.oops*24)*.5:0,row=oh?5:act?P[1]:pl&&!A.ans?0:pl?0:0;fvSh(x,kx,gy-kh*.1,kh*.32);fvS(x,"ch_show_sheet.webp",row,i+(i>1?1:0),kx,gy-kh*.1-(bad?0:jump)-(oh?Math.abs(Math.sin(now/130+i))*18:pl?Math.abs(Math.sin(S.t/KD_E*1.5708+i))*4:0),kh*.78,{r});}
  const ls=(S.lead||"kati")+"_kid_sheet.webp",lr=oh?5:act?P[2]:pl&&A.ans?1:0;fvSh(x,cx,gy+4,kh*.4);fvS(x,ls,lr,act?(S.mv>.14?1:2):Math.floor(now/(oh?170:260)),cx,gy+4-jump*1.1-(oh?Math.abs(Math.sin(now/140))*16:0),kh*1.05,{});
  /* the row of eight: where the drum fell, and where the children are now */
  if(pl&&this.is("dark")&&A.ans){x.save();x.fillStyle="rgba(8,4,18,.6)";x.fillRect(0,0,W,H);x.restore();fvS(x,ls,lr,act?(S.mv>.14?1:2):Math.floor(now/260),cx,gy+4-jump*1.1,kh*1.05,{});}
  if(pl&&A.p>=-1){const bw=Math.min((W-28)/8,54),x0=W/2-bw*4,y=Math.max(12,H*.05),pt=A.p>=0&&A.p<4?P[3][A.s]:[],cur=A.u*8;fvR(x,x0-6,y-6,bw*8+12,bw+12,"#0d0818");fvR(x,x0-3,y-3,bw*8+6,bw+6,A.ans?"#ffd34d":"#7a66b8");
   for(let i=0;i<8;i++){const X=x0+i*bw,j=pt.indexOf(i),on=j>=0&&(A.ans||cur>=i),st=A.ans&&j>=0?S.no[A.b+"_"+j]:null;fvR(x,X+1,y,bw-2,bw,i%2?"#241a3d":"#2f2350");if(on){const s=bw*.62;if(A.ans&&!st&&this.is("dark"))continue;const k=!A.ans&&cur-i<.6?1.25:1,z=s*k,c=st==="p"?"#ffd34d":st==="g"?"#8fe08a":st==="m"?"#6a5a80":A.ans?"#fff":"#ff8a6a";fvR(x,X+bw/2-z/2,y+bw/2-z/2,z,z,"#0d0818");fvR(x,X+bw/2-z/2+3,y+bw/2-z/2+3,z-6,z-6,c);fvR(x,X+bw/2-z/2+3,y+bw/2-z/2+3,z-6,4,"#ffffff88");}}
   if(A.p>=0||A.p<0){const X=x0+cur*bw;fvR(x,X-4,y-12,9,bw+24,"#0d0818");fvR(x,X-2,y-10,5,bw+20,A.ans?"#fff":"#ff8a6a");}
   fvT(x,A.p<0?"เตรียมตัว":A.ans?"เด็ก ๆ ตอบ":"ครูแดงตี",W/2,y+bw+30,17,A.ans?"#ffe9b0":"#ffc0a8");}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"นางตานี",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"ป้าแต๋ว",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"สยามโมไทรันนัส",mali:"ภูเวียงโกซอรัส",rin:"สยามโมซอรัส",ploy:"กินรีไมมัส",fah:"ซิตตาโกซอรัส"})[id]||"ไดโนเสาร์",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"ชุดไดโนเสาร์ 1 ชุด เลือกเอง",pick:1,give:()=>({t:"เลือกชุดไดโนเสาร์ได้ 1 ชุด",img:"kati_dino.webp"})},{at:8,t:"✦20 กับ ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 กับ ฿2,000"};}},{at:13,t:"ชุดไดโนเสาร์อีก 1 ชุด",pick:1,give:()=>({t:"เลือกชุดไดโนเสาร์ได้อีก 1 ชุด",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"ไดโนเสาร์ครบทุกคน กับการ์ด SSR",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"ลูกโป่งของหนู",s:"เป่าให้พอดีวง",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"แม่ไม้มวยไทยจิ๋ว",s:"ฟังแล้วตีตอบ",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 scenes:{
  a:{n:"กล้องของปู่ชัย",bg:"kidday",look:"train",steps:G=>[
   kdN("เช้าวันเด็ก ค่ายศิริชัยเปิดประตูให้เด็กทั้งตำบลเข้ามาเล่น หน้าประตูมีป้ายว่า \"ห้ามเตะครู\""),
   {n:"coach",t:"ใครเขียนคำว่า \"แรง\" ต่อท้ายป้ายครู"},
   kdA("mali","หนูเองค่ะ~ อ่านแล้วดูอบอุ่นขึ้นนะคะ"),
   kdA("rin","ผู้จัดการคะ ในกล่องของปู่ชัยมีกล้องฟิล์มค่ะ เหลือฟิล์มสองใบ มีกระดาษแปะไว้ว่า ใช้เฉพาะวันเด็ก"),
   kdA("ploy","แล้วถ้าใช้วันอื่น","pout"),
   kdA("rin","บรรทัดต่อไปเขียนว่า \"อย่าหาว่าไม่เตือน\" ค่ะ","surprised"),
   kdA("kati","ก็วันนี้วันเด็กพอดี! มา ๆ เข้ามาชิด ๆ เลย"),
   kdA("fah","ใช้แสงธรรมชาติก็ได้นี่ ไม่ต้องเปิดแฟลช…"),
   kdSh(),kdN("แชะ",{show:[]}),
   kdN("ควันสีชมพูค่อย ๆ จาง ตรงที่ห้าสาวเคยยืน เหลือเด็กเจ็ดขวบห้าคน"),
   kdIn("kati","ทำไมกระสอบมันสูงขึ้นอะ"),
   kdIn("ploy","ใครเป็นผู้ใหญ่ที่นี่คะ ขอดูบัตรหน่อย"),
   kdIn("rin","รินเขียนได้ถึง ฮ นกฮูกแล้วค่ะ …จดทุกอย่างไว้หมดแล้วด้วย"),
   kdIn("fah","ต้นไม้ต้นนั้นปีนได้ไหม ปีนแล้วนะ"),
   kdIn("mali","ผู้ใหญ่คนนี้มีขนมไหมคะ ถ้าไม่มีหนูจะร้องแล้วนะ นับถึงสามเนอะ หนึ่ง… สอง…"),
   {choice:[{t:"\"มี ๆ อยู่ในครัว!\"",then:[kdK("mali","…สองครึ่ง ก็ได้ค่ะ ผู้ใหญ่คนนี้ผ่าน")]},{t:"\"ครูแดง ช่วยด้วย!\"",then:[kdK("mali","ฟ้องผู้ใหญ่ก่อนเด็กอีก","pout"),kdK("ploy","จดไว้เลยริน คนนี้ขี้ฟ้อง")]}]},
   kdN("ครูแดงหายเข้าห้องเก็บของไปห้านาที แล้วไดโนเสาร์เป่าลมตัวเท่าตู้เย็นก็เดินชนกรอบประตูออกมา"),
   kdC("…เด็กชอบไดโนเสาร์ ครูอ่านเจอมา อย่าเพิ่งพูดอะไร"),
   ...(kdTani(G)?[kdT("ข้าก็ได้มาตัวหนึ่ง ร้านเขาบอกซื้อคู่ถูกกว่า …อย่ามองนาน"),kdK("fah","พี่ไดโนตัวนั้นลอยได้ด้วย!")]:[kdTw("ป้าเตือนแล้วไง ว่าอย่าแตะกล้อง ปีนั้นปู่ชัยก็ตัวเท่านี้ไปสามวัน"),kdK("fah","สามวันเลยเหรอ ดีจัง")]),
   kdK("rin","หลังกล้องเขียนว่า จะกลับเหมือนเดิม ต้องถ่ายอีกใบตอนทุกคนยิ้มพร้อมกันค่ะ ยิ้มจริง ๆ นะคะ ยิ้มปลอมไม่นับ"),
   kdK("ploy","หนูไม่ยิ้มฟรี","pout"),
   kdN("เหลือฟิล์มใบเดียว กับเด็กเจ็ดขวบห้าคนที่ต้องสนุกพร้อมกัน ชิงเข็มขัดยังง่ายกว่านี้")]},
  b:{n:"บ่ายสามโมง",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("บ่ายสามโมง เวลานอนกลางวันของเด็ก ซึ่งแปลว่าไม่มีใครนอน"),
   kdK("ploy","ที่นอนหน้าพัดลม ห้าบาทค่ะ ใกล้ปลั๊กแปดบาท","happy"),
   kdK("kati","ขอซื้อสองที่! เอาไว้ซ้อมตีลังกา"),
   kdK("ploy","ห้ามตีลังกา อ่านกฎข้อสี่"),
   kdN("กฎข้อหนึ่งถึงสาม พลอยยังไม่ได้เขียน เธอเขียนข้อสี่ก่อนเพราะเดาไว้แล้วว่ากะทิจะทำ"),
   kdK("fah","โตขึ้นฟ้าจะเป็นลม"),
   kdC("เป็นลมต้องนอนยกขาสูง"),
   kdK("fah","ไม่ใช่! เป็นลม ลมที่พัดไปทุกที่อะ ครูไดโนไม่เข้าใจเลย","pout"),
   kdK("rin","รินไม่ชอบตอนปิดไฟค่ะ ก็เลยนับแผ่นไม้บนเพดาน ถ้านับได้ครบ แปลว่ายังไม่มีอะไรหายไป"),
   kdN("เพดานห้องนั้นมีสี่สิบสองแผ่น รินตอนโตก็ยังตอบได้ทันทีโดยไม่ต้องเงยหน้า"),
   kdK("kati","งั้นคืนนี้กะทินับด้วย! นับสองคนเร็วกว่า"),
   kdN("มะลิยิ้มอยู่คนเดียวตรงบันได ยิ้มค้างมาตั้งแต่เช้าแล้ว"),
   kdK("mali","ถ้าหนูยิ้ม ผู้ใหญ่จะไม่เหนื่อยใช่ไหมคะ หนูเลยยิ้มไว้ก่อน"),
   {choice:[{t:"\"วันนี้วันเด็ก ไม่ต้องยิ้มก็ได้\"",then:[kdN("มะลิคิดอยู่นาน แล้วทำหน้าบูดที่สุดเท่าที่เด็กเจ็ดขวบจะทำได้"),kdK("mali","…แบบนี้ก็ได้เหรอคะ","pout"),kdC("สวยมาก ค้างไว้ ครูจะทำบ้าง")]},{t:"ทำหน้าบูดให้ดูเป็นตัวอย่าง",then:[kdN("มะลิจ้องอยู่สามวินาที แล้วหัวเราะพรืดจนน้ำแดงออกจมูก"),kdK("mali","ผู้ใหญ่หน้าเหมือนปลาบู่เลยค่ะ!")]}]},
   kdN("เสียงหัวเราะนั้นไม่เหมือนรอยยิ้มเมื่อเช้า รินก้มจดลงสมุด วาดเป็นรูปไดโนเสาร์"),
   kdK("rin","บันทึกค่ะ ยิ้มจริงของพี่มะลิ มีเสียงด้วย")]},
  c:{n:"ฟิล์มใบสุดท้าย",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("เย็นแล้ว ลูกโป่งใบสุดท้ายถูกผูกไว้กับข้อมือครูแดง เหลือฟิล์มหนึ่งใบกับแดดอีกสิบนาที"),
   kdN("เด็กในค่ายคนหนึ่งบอกว่า โตขึ้นอยากเป็นแบบพี่กะทิ"),
   kdK("kati","แต่วันนี้กะทิยังไม่อยากโตเลยอะ"),
   kdK("rin","ทุกคนยืนตามเครื่องหมายค่ะ พร้อมกันนะคะ หนึ่ง สอง…"),
   kdK("ploy","เดี๋ยว ผมหนูยังไม่เรียบร้อย"),
   kdK("kati","ฟ้าอยู่ไหน"),
   kdK("fah","อยู่บนหลังคา! ตรงนี้ลมดี!"),
   kdK("mali","หนูจะยิ้มตอนที่อยากยิ้มค่ะ ตอนนี้ยังไม่อยาก","pout"),
   kdN("แดดเหลือห้านาที ไดโนเสาร์เดินอ้อมไปตั้งกล้อง เหยียบลูกโป่งหนึ่งใบ"),
   kdC("เฮ้ย—"),
   kdN("ครูแดงกลิ้งลงเนินหน้าค่ายสามตลบ ชนถังน้ำแดงของป้าแต๋ว แล้วไถลมาหยุดตรงหน้าเด็ก ๆ พอดี ลมในชุดค่อย ๆ รั่วเป็นเสียงยาวมาก"),
   kdN("ไม่มีใครพูดอะไร จนเสียงนั้นจบลงด้วยคำว่า ปู้ด"),
   kdSh(),kdN("ห้าคนหัวเราะพร้อมกันโดยไม่มีใครนับ กล้องลั่นเอง แชะ",{cg:"ssr_kidday"}),
   kdN("ควันจางลงอีกครั้ง คราวนี้นวมกลับมาพอดีมือ",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"…ทุกคนจำอะไรได้บ้างคะ"},
   {n:"ploy",f:"angry",l:"train",relook:1,t:"จำไม่ได้ค่ะ และถ้าใครจำได้ พี่ขอซื้อคืน"},
   {n:"rin",f:"happy",l:"train",relook:1,t:"มีบันทึกสิบสี่หน้าค่ะ …สิบสามหน้าเป็นรูปไดโนเสาร์"},
   {n:"fah",f:"happy",l:"train",relook:1,t:"หลังคาตรงนั้นลมดีจริง ๆ นะ ตอนโตก็ขึ้นได้ใช่ไหม"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"วันนี้มะลิทำหน้าบูดได้แล้วค่ะ~ ภูมิใจมากเลย"},
   kdN("รินพลิกกล้องดู ในช่องฟิล์มยังมีอีกหนึ่งใบที่ทุกคนนับพลาด ข้างในเขียนด้วยลายมือปู่ชัยว่า \"เก็บไว้ให้แดง มันไม่เคยมีวันเด็ก\""),
   kdC("…ลมเข้าตา ชุดมันรั่ว"),
   {n:"kati",f:"happy",l:"train",t:"ครูคะ ยืนตรงนั้นแหละ ไม่ต้องถอดหัวไดโนนะ"},
   kdSh(),kdN("ครูแดงไม่ได้กลายเป็นเด็ก แต่ในรูปใบนั้น เขายิ้มเหมือนคนอายุเจ็ดขวบ"),
   {n:"mali",f:"playful",l:"train",t:"ว่าแต่ชุดไดโนเนี่ย… มีไซซ์พวกเราไหมคะ"}]}}});

/* ================= Chinese New Year: "this lion has no tail" =================
   Hong's troupe has lost the man who was the back half of the lion. Kati takes the head, Fah the tail, and they have never once gone the same way.
   Games: the lion on the plum-blossom poles (hold, watch where the arc ends, let go) and a real show bout with Hong. The table of the last evening is a choice inside the story: how much goes into the red envelopes. */
fvSong("lion",{bpm:138,sw:0,v:1.15,sc:"c",vo:"plk",ch:"C C Am Am F G C G C C Am Am F G C C",
 ld:"g5 g5 a5 g5 e5 . d5 e5 | g5 - . e5 g5 a5 c6 . | a5 a5 c6 a5 g5 . e5 g5 | a5 - . g5 e5 d5 e5 . | c6 . a5 c6 d6 c6 a5 g5 | a5 . g5 e5 d5 . e5 . | g5 g5 e5 d5 c5 . d5 e5 | g5 - - . d5 e5 g5 a5 | c6 c6 d6 c6 a5 . g5 a5 | c6 - . a5 c6 d6 e6 . | d6 c6 a5 c6 a5 . g5 e5 | a5 - . e5 g5 a5 c6 . | c6 . d6 c6 a5 . c6 a5 | g5 . a5 g5 e5 . d5 . | e5 g5 a5 g5 c6 . a5 g5 | c6 - - . c6 - . .",
 f({e,b,t,h,H,D,c,m}){/* the big drum rolls like the dance: slow stamp, quick stamp */if([0,3,4,6].includes(e))SV.tum(D,t,e?.3:.5);if(e===0||e===4)SV.kick(D,t,.42);if(e%2)SV.wood(D,t,.12,0);if(e===2||e===6)SV.ching(D,t,.16);if(H>0){SV.ting(D,t,.1,e%2);if(e===4)SV.ching(D,t,.2);SV.wood(D,t+h/2,.05,1);}if(H>1){SV.clap(D,t,.09);SV.tum(D,t+h/2,.16);}if(b%4===3&&e>4)SV.tum(D,t+h/2,.24);
  if(e===0)SV.bas(D,t,c[0],.3,h*3);if(e===4)SV.bas(D,t,c[0]+7,.2,h*2);if(m){SV.plk(D,t,m[0],.24,.34);if(b>7||H>0)SV.reed(D,t,m[0],.09,Math.max(.12,m[1]*h*.9));if(H>1)SV.plk(D,t+h/2,m[0]+12,.07,.18);}}});
Object.assign(FXN,{
 lnhold(D,t){SV.o(D,t,"sine",120+(FXG.bs||0)*220,.1,.01,.07,150+(FXG.bs||0)*260);SV.wood(D,t,.05,0);},
 lnjump(D,t){SV.n(D,t,"bandpass",600,1,.22,.24,2600,.02);SV.o(D,t,"triangle",240,.12,.004,.22,620);},
 lnland(D,t){SV.kick(D,t,.5);SV.tum(D,t,.5);SV.ching(D,t+.01,.2);},
 lnslip(D,t){SV.o(D,t,"sawtooth",700,.07,.004,.24,240);SV.wood(D,t+.1,.2,1);SV.wood(D,t+.18,.16,1);},
 lnroar(D,t){SV.o(D,t,"sawtooth",130,.16,.03,.4,85);SV.n(D,t,"bandpass",700,.8,.24,.4,300,.04);SV.ching(D,t+.05,.24);},
 lncrack(D,t){for(let i=0;i<7;i++){SV.n(D,t+i*.045+Math.random()*.02,"highpass",1500+Math.random()*2500,.7,.28,.045);}},
 lneat(D,t){SV.n(D,t,"bandpass",2400,1.2,.2,.05);SV.n(D,t+.08,"bandpass",2000,1.2,.18,.05);SV.bell(D,t+.12,91,.05);}});
const LNI="cny_items.webp",LN_TOP=[.56,.355,.165,.165];/* where the cushion of each pole begins in its cell */

/* ---------- the lion on the poles ---------- */
const CNL=fxGame("fxcny1",{name:"สิงโตบนเสาดอกเหมย",song:"rm_lion",go:"ตึ่งโป๊ะ!",need:[40,120,260],win:"เฮง เฮง เฮง!",ok:"ก้นยังตามหัวทัน",lose:"หัวไปซ้าย ก้นไปขวา",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["หงส์",480],
 tw:[{id:"sway",n:"เสาโยก",s:"เบาะขยับไปมา กะให้ดีแล้วโดด"},{id:"fuse",n:"ประทัดติดก้น",s:"ยืนต้นเดิมนาน ประทัดระเบิด!"},{id:"feast",n:"ผักกาดเต็มถนน",s:"มีให้งับทุกสองเสา"}],
 say:{w:[["fah","ก้นไม่เคยผิด หัวต่างหาก"],["kati","ลงครบทุกเสา! หนูยังไม่ได้หายใจเลย"]],o:[["fah","จะเลี้ยวก็บอกกันก่อนสิ"],["kati","พี่ฟ้าบ่นดังกว่ากลองอีก"]],l:[["kati","หนูนับสาม แต่พี่ฟ้านับสอง"],["fah","ในนี้มืด แถมมีกลิ่นส้มตำ"]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
fvAdd(CNL,{T:42,
 tip:()=>"<b>กดค้าง</b>ให้เส้นโค้งไปถึงเบาะต้นหน้า แล้ว<b>ปล่อย</b><br>ก้นห้อยเมื่อไหร่ แตะอีกทีดึงขึ้น!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="lnT" style="width:100%"></b></span><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">กดค้างแล้วปล่อย</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"ดึงขึ้น! ฮึบ","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"สั้นไป!":"ไกลไป!","m");return;}
  S.i++;this.addP();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"ก้นหลุด!","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`กลางเบาะ ×${S.c}`:"กลางเบาะ!","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"สิงโตตาสว่าง!","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"เกาะอยู่!","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"งับผักกาด!","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"เข่าลอยข้ามเสา!","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  const left=this.T-S.t,b=document.getElementById("lnT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.is("sway")&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*.27;}
  if(this.is("fuse")&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>2.3){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"ตูม! ก้นไหม้","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
  if(S.md==="ch"){S.u+=dt*(1.18+Math.min(.5,S.i*.018));const v=S.u%2;S.p=v<1?v:2-v;S.tk-=dt;if(S.tk<=0){S.tk=.09;FXG.bs=S.p;RMK.sfx("lnhold");}if(S.hold==null)this.up();}
  else if(S.md==="fly"){S.u+=dt/(S.kn?.62:.4);const u=Math.min(1,S.u),f=S.fx;S.x=f.x0+(f.x1-f.x0)*u;S.y=f.y0+(f.y1-f.y0)*u-Math.sin(u*3.1416)*S.H*(S.kn?.24:.15);if(S.kn&&Math.random()<.8)S.P.push({x:S.lx-S.L*.3,y:S.y-S.L*.3,vx:-60,vy:30,g:0,l:.4,t:0,c:Math.random()<.5?"#ffd34d":"#ff5a3a",s:9});
   if(u>=1){if(S.kn){S.kn=0;S.i+=2;while(S.pl.length<S.i+5)this.addP();S.fu=0;S.md="st";S.x=f.x1;S.y=f.y1;S.u=0;f.b.bl=1;this.add(6,"k");RMK.sfx("lnland");RMK.stop(this,60);RMK.burst(S,S.lx,S.y,30,["#ffd34d","#ff5a3a","#fff"],340,420,.8,8);RMK.punch(this,1.2);}else this.land();}}
  else if(S.md==="hang"){S.u+=dt/.95;if(S.u>=1.2){S.md="fall";S.u=0;S.back=1;RMK.sfx("lnslip");}}
  else if(S.md==="fall"){S.u+=dt/.55;S.y+=S.H*1.5*S.u*dt;if(S.u>=1){const p=S.pl[S.i];S.md="st";S.u=0;S.x=p.x;S.y=this.ptop(p);S.back=0;RMK.sfx("lnland");RMK.burst(S,S.lx,S.y,8,["#fff","#ffd34d"],140,300,.5,5);}}
  else S.y+=(this.ptop(S.pl[S.i])-S.y)*Math.min(1,dt*18);
  if(left<=0&&S.md==="st"){S.fin=1;this.over();}},
 last(){const S=this.st,W=S.W,H=S.H;S.fy=S.y-H*.02;RMK.sfx("lnroar");if(S.star)S.cr=Array.from({length:9},(_,i)=>({t:.25+i*.27,x:W*(.1+Math.random()*.8),y:H*(.12+Math.random()*.4)}));},
 paint(x,W,H,now){const S=this.st,im=img("bg_cny_poles.webp");this.geo();/* the street slides by at a third of the lion's pace, and turns round at its end instead of jumping */
  if(im.complete&&im.naturalWidth){const h=H*.96,w=h*im.naturalWidth/im.naturalHeight,rg=Math.max(1,w-W),q=(S.cam*.3)%(rg*2),o=q<rg?q:rg*2-q;x.imageSmoothingEnabled=true;x.drawImage(im,-o,0,w,h);RMK.grad(x,0,H*.7,W,H*.3,"rgba(20,8,20,0)","rgba(20,8,20,.85)");}else RMK.grad(x,0,0,W,H,"#3a1020","#1a0814");
  const ox=S.lx-(S.cam||0),L=S.L,Z=S.Z,pole=(p,s)=>{const X=ox+p.x+s*L*.27;if(X<-Z||X>W+Z)return;fvI(x,LNI,p.k,0,X,S.gy,Z*.82,{ay:.965,sx:1,sy:Z/(Z*.82)});};
  (S.pl||[]).forEach((p,i)=>{if(i<S.i-3)return;pole(p,-1);pole(p,1);const X=ox+p.x,Y=this.ptop(p);if(p.bl){p.bl=Math.min(3.99,p.bl+(S.dt||0)*7);for(const s of [-1,1])fvI(x,LNI,Math.min(3,Math.floor(p.bl)),3,X+s*L*.42,Y+4,L*.34,{f:s>0,ay:.86});}
   if(p.it===1){const s=Math.sin(now/260+i)*.12;fvR(x,X+L*.42,0,3,Y-L*.95,"#7a1418");fvI(x,LNI,0,2,X+L*.42,Y-L*1.0,L*.6,{r:s,ay:.06});}});
  if(!S.pl||!S.pl.length)return;
  /* where the jump would end */
  const nx=S.pl[S.i+1];if(S.phase==="play"&&nx&&(S.md==="ch"||S.md==="st")){const a=S.pl[S.i],y0=this.ptop(a),y1=this.ptop(nx),d=S.md==="ch"?this.dist(S.p):0,X1=ox+a.x+d,er=Math.abs(a.x+d-nx.x)/(L*.36)/(S.fv>0?1.7:1),c=er<.24?"#ffd34d":er<.62?"#8fe08a":"#fff";
   if(S.md==="ch"){for(let i=1;i<13;i++){const u=i/13,px=ox+a.x+d*u,py=y0+(y1-y0)*u-Math.sin(u*3.1416)*H*.15-L*.1;fvR(x,px-5,py-5,10,10,"#120c22");fvR(x,px-3,py-3,6,6,c);}fvR(x,X1-L*.17-2,y1-12,L*.34+4,10,"#120c22");fvR(x,X1-L*.17,y1-10,L*.34,6,c);}
   const b=Math.abs(Math.sin(now/220))*8,X=ox+nx.x;x.fillStyle="#120c22";x.beginPath();x.moveTo(X-13,y1-34-b);x.lineTo(X+13,y1-34-b);x.lineTo(X,y1-16-b);x.fill();x.fillStyle="#ffd34d";x.beginPath();x.moveTo(X-9,y1-32-b);x.lineTo(X+9,y1-32-b);x.lineTo(X,y1-19-b);x.fill();}
  /* the lion */
  let c=0,r=0,rot=0,X=ox+S.x,Y=S.y+L*.06;const md=S.md;if(S.phase==="out"||S.phase==="end"){if(S.star){c=S.out<.5&&S.phase==="out"?2:3;r=3;}else{c=2;r=2;}}else if(md==="ch"){r=1;c=0;Y+=2+S.p*3;X+=Math.sin(now/24)*S.p*2;}else if(md==="fly"){r=1;c=S.u<.25?1:S.u>.85?3:2;rot=S.kn?-.12:(S.u-.5)*.3;}else if(md==="hang"){r=2;c=Math.floor(now/90)%2?0:0;rot=-.1+Math.sin(now/60)*.05;}else if(md==="fall"){r=1;c=2;rot=S.u*.9;}else if(S.eat>0){r=3;c=Math.floor(now/110)%2;}else{r=S.glow||S.fv>0?2:0;c=S.glow||S.fv>0?3:S.blink<0?1:Math.floor(now/500)%2?2:0;}
  const gl=S.glow||S.fv>0;if(S.fu>0&&this.is("fuse")){const u=1-S.fu/2.3,fx=X-L*.46,fy=S.y+4,n=9;for(let i=0;i<n;i++){const on=i/n<u;if(on){fvR(x,fx-6,fy+i*13,12,12,"#0d0818");fvR(x,fx-4,fy+i*13+2,8,8,i%2?"#ff5a3a":"#c8241a");}}const sy=fy+u*n*13;for(let i=0;i<5;i++)fvR(x,fx-4+(Math.random()-.5)*22,sy-4+(Math.random()-.5)*18,7,7,["#fff","#ffd34d","#ff9a4a"][i%3]);if(u<.35)fvT(x,"!",fx,fy-10,30,"#ff5a3a");}
  if(gl){x.save();x.globalAlpha=.22+.08*Math.sin(now/90);x.fillStyle="#ffd34d";for(let i=0;i<10;i++){const a=i/10*6.283+now/700,R=L*.62+Math.sin(now/140+i)*8;x.fillRect(X+Math.cos(a)*R-6,Y-L*.45+Math.sin(a)*R*.8-6,12,12);}x.restore();}
  fvI(x,"lion_sheet.webp",c,r,X,Y,L*1.18,{ay:.955,r:rot});
  if(S.glow){const ex=X+L*.36,ey=Y-L*.78;if(Math.floor(now/140)%2)for(const [dx,dy,w,h] of [[-14,-2,28,4],[-2,-14,4,28]])fvR(x,ex+dx,ey+dy,w,h,"#fff8d0");}
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"แตะ!":"ก้น…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"เฮง",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"มวยโชว์ตรุษจีน",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>ใครจะชกกับหงส์</h2><p class="center meta">มวยโชว์ 2 ยก · ไม่เข้าสถิติ ไม่เหนื่อย</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)).map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${f.id}_cny.webp" alt=""><b>${esc(f.name)}</b><small>${f.injury?"พักเจ็บ":`พลัง ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
function cnHong(id){const f=G.F[id];if(!f)return;const t=clamp(ovr(f.a)-.4,4,19),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"หงส์",full:"หงส์ คณะสิงโตหงส์ฟ้า",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"เตะบนเสาดอกเหมย",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[id,old||null];f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"หงส์",img:"hong"+(s?"_smile":""),t});const W=[["ขาแบบนี้ ถ้ามาอยู่คณะฉัน ฉันให้ขึ้นเสาต้นสูงสุดเลย","หงส์โยนส้มให้หนึ่งลูก"],["แพ้อีกแล้ว… ดี ปีหน้าฉันจะได้มีเหตุผลมาใหม่","หงส์หัวเราะเสียงดังกว่ากลอง"]],E=[["มวยเธอมีแรง แต่เท้ายังหนัก ลองขึ้นเสาแล้วกลับมาใหม่","หงส์ยื่นส้มให้ แล้วชี้ไปที่เสาดอกเหมย"],["รอบนี้ฉันได้ รอบหน้าไม่แน่ ฉันเห็นนะว่าเธอเริ่มอ่านจังหวะออก","หงส์ผูกเชือกรองเท้าใหม่ ทั้งที่ชนะ"]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)} ชนะ! กลองสิงโตรัวรับทั้งถนน`:w==="D"?"กรรมการชูมือทั้งสองคนพร้อมกัน ประทัดดังพอดี":"หงส์ชนะ แต่คนดูปรบมือให้ทั้งสองมุม"},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
Object.assign(ACT,{fevhong:d=>cnHong(d.v)});

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"หงส์",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"นางตานี",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · คนละ ฿${per.toLocaleString()} (รวม ฿${(per*n).toLocaleString()} · กำลังใจ +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["ซองแดงธรรมดา",[cnN("ซองบางเฉียบ แต่ทุกคนรับสองมือ"),cnG("ploy","สองร้อย… พี่จะใส่กรอบไว้ค่ะ","happy"),cnC("ครูได้ซองเปล่า มีกระดาษเขียนว่า \"ติดไว้ก่อน\"")]]),go(1000,9,["ซองขอบทอง",[cnN("เสียงฉีกซองดังพร้อมกันห้าทิศ แล้วเงียบไปหนึ่งวินาที"),cnG("kati","หนูจะเก็บไว้ไม่ใช้เลยค่ะ! …ใช้ครึ่งเดียวก็ได้"),cnG("mali","มะลิซื้อขนมมาแบ่งทุกคนหมดแล้วค่ะ~")]]),go(3000,14,["ซองมังกร",[cnN("ซองหนาจนตั้งบนโต๊ะได้เอง พลอยยกขึ้นชั่งในมือ แล้ววางลงช้า ๆ"),cnG("ploy","ผู้จัดการ… นั่งก่อน เราต้องคุยเรื่องบัญชี","pout"),cnG("rin","แต่คืนนี้ไม่คุยค่ะ คืนนี้กินก่อน")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"เสื้อคอจีนแดง",mali:"ลายครามขาวฟ้า",rin:"หยกเขียวลายไผ่",ploy:"กี่เพ้าม่วง",fah:"กังฟูสิงโตทอง"})[id]||"ตรุษจีน",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"ชุดตรุษจีน 1 ชุด เลือกเอง",pick:1,give:()=>({t:""})},{at:8,t:"✦20 กับ ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 กับ ฿5,000"};}},{at:13,t:"การ์ด SR สิงโต",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"ชุดอีก 1 ชุด กับ ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"ชุดครบทุกคน กับการ์ด SSR",give:(G,L)=>{fvDress(G,L,THAI_IDS);for(const id of ["pailin","prod_B"])if(G.F[id]&&G.F[id].camp==="player")L.dress[id]=1;L.pick=0;L.tani=1;return fvCardGive(G,"fev_cny");}}],
 acts:[{id:"lion",n:"สิงโตบนเสา",s:"กดค้าง ปล่อย โดด",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"ชกโชว์กับหงส์",s:"มวยจริง 2 ยก",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}}],
 scenes:{
  a:{n:"สิงโตไม่มีก้น",bg:"cnypoles",look:"train",steps:G=>[
   cnN("ใกล้ตรุษจีน ถนนริมน้ำแขวนโคมแดงเต็มสองฝั่ง ขบวนสิงโตเดินมาหยุดหน้าค่าย มีแต่ครึ่งหน้า"),
   cnH("ฉันชื่อหงส์ คณะสิงโตหงส์ฟ้า คนเล่นก้นสิงโตของฉันลาออกไปขายชานมเมื่อวาน"),
   cnTr("mali","ก้นสิงโต… มีคนเล่นแยกด้วยเหรอคะ"),
   cnH("หัวคือหน้าตา ก้นคือชีวิต ถ้าก้นไม่โดดตามหัว ทั้งตัวก็ตกเสา"),
   cnTr("kati","หนูเป็นหัว! หนูกระโดดเก่งค่ะ!"),
   cnTr("fah","ฟ้าไม่เป็นก้นใครทั้งนั้น","pout"),
   cnH("…ฉันควรห่วงคนไหนก่อนดี"),
   cnN("ห้านาทีต่อมา ฟ้าเป็นก้น หัวเลี้ยวไปร้านส้ม ก้นเลี้ยวไปร้านขนมเข่ง สิงโตยืดออกเรื่อย ๆ จนผ้าตึง",{cg:"ssr_cny_lion"}),
   cnTr("rin","ความยาวเพิ่มขึ้นหกสิบเซนติเมตรค่ะ","surprised"),
   cnTr("ploy","ค่าผ้าใครจ่าย","angry"),
   cnH("วันงานมีคนดูทั้งถนน ฉันจะสอนให้ กดเท้าให้แน่น ฟังกลอง แล้วกระโดดพร้อมกัน",1),
   {n:"coach",t:"ฟังดูเหมือนมวยไทย"},
   cnH("เหมือนตรงที่ถ้าใจลอย ก็ล้ม"),
   {choice:[{t:"\"ค่ายเรารับงานนี้\"",then:[cnH("ดี! ค่าจ้างเป็นส้มสองลัง กับบุญคุณหนึ่งครั้ง",1)]},{t:"\"ขอดูสัญญาก่อน\"",then:[cnTr("ploy","พูดถูกแล้วค่ะ"),cnH("สัญญาคือถ้าตก ฉันรับ",1),cnTr("ploy","…ดีกว่าที่คิด")]}]},
   cnN("คืนนั้นเสาดอกเหมยเก้าต้นถูกยกมาตั้งกลางลานซ้อม กะทิขึ้นไปยืนต้นแรก ฟ้าขึ้นไปนอนต้นที่สอง")]},
  b:{n:"ก้นไหนว่าไม่เป็น",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("หลังซ้อม กะทินั่งห้อยขาบนเสาต้นสูงสุด ฟ้านอนพาดอยู่ต้นข้าง ๆ เหมือนแมว"),
   cnTr("kati","พี่ฟ้า ไหนว่าไม่เป็นก้นใครไง แต่มาซ้อมครบทุกวันเลย"),
   cnTr("fah","อยู่ข้างในมันมืด ได้ยินแค่กลองกับเสียงหายใจของกะทิ"),
   cnTr("fah","ฟ้าไปมาหลายที่ ปกติเดินคนเดียว นี่ครั้งแรกเลยที่ต้องรู้ว่าอีกคนจะก้าวตอนไหน"),
   cnTr("kati","แล้วรู้ได้ไงอะ หนูยังไม่รู้ตัวเองเลย","surprised"),
   cnTr("fah","ก่อนกะทิจะกระโดด กะทิจะหยุดหายใจนิดนึง ทุกครั้งเลย"),
   cnN("กะทิเงียบไป แล้วลองหายใจดู"),
   cnTr("kati","…งั้นในไฟต์ คู่ชกก็รู้สิ!","surprised"),
   cnTr("fah","ก็ใช่น่ะสิ"),
   cnN("กะทิกลิ้งตกเสาไปหาครูแดงเดี๋ยวนั้น เพื่อขอซ้อมหายใจ ครูแดงบอกว่าสี่ทุ่มแล้ว เธอบอกว่าหายใจตอนสี่ทุ่มก็ได้"),
   cnH("หัวกับก้นคู่นี้ ฉันเลิกห่วงแล้ว",1),
   {n:"npc",who:"หงส์",img:"hong",t:"คณะฉันเคยมีสิบสองคน เหลือฉันกับกลองหนึ่งใบ ปีนี้กะว่าจะเล่นเป็นปีสุดท้าย…"},
   {choice:[{t:"\"ปีหน้ามายืมคนอีกก็ได้\"",then:[cnN("หงส์หันไปทางโคม ใช้เวลาจัดให้ตรงนานกว่าปกติ"),cnH("…งั้นปีหน้าขอสามคน",1)]},{t:"\"แล้วค่าส้มปีนี้ล่ะ\"",then:[cnN("หงส์หัวเราะจนไม้กลองหล่น"),cnH("ผู้จัดการแบบนี้ ฉันเลิกคณะไม่ลงแล้ว",1)]}]}]},
  c:{n:"โต๊ะวันรวมญาติ",at:24,bg:"cnytable",look:"cny",steps:G=>[
   cnN("บนเสาต้นสุดท้าย ฟ้ายกกะทิขึ้นสุดแขน สิงโตคาบอั่งเปาไว้ได้ ทั้งถนนเงียบไปหนึ่งวินาที แล้วประทัดก็ดังพร้อมกัน",{bg:"cnypoles"}),
   cnG("kati","พี่ฟ้า เมื่อกี้หนูหยุดหายใจ แล้วพี่ก็รู้ด้วย!"),
   cnG("fah","รู้ทุกครั้งแหละ"),
   cnN("คืนนั้น ทางค่ายปิดประตูเร็ว ลากโต๊ะทุกตัวมาต่อกัน เก้าอี้ไม่พอเลยเอาเบาะซ้อมมานั่ง",{bg:"cnytable",show:[]}),
   cnC("กฎคืนนี้มีข้อเดียว ห้ามพูดเรื่องน้ำหนัก"),
   cnG("rin","ฉันทำรายการอาหารมงคลไว้ค่ะ ปลา แปลว่าเหลือกินเหลือใช้ เส้นยาว แปลว่าอายุยืน"),
   cnG("ploy","แล้วหมูกรอบแปลว่าอะไร"),
   cnG("rin","แปลว่ากะทิขอไว้ค่ะ"),
   cnH("บ้านฉันอยู่ไกล ไม่ได้กลับมาหกปีแล้ว ปกติคืนนี้กินบะหมี่ในรถ"),
   cnN("ไม่มีใครพูดอะไร ฟ้าแค่ลากเบาะมาเพิ่มหนึ่งใบ วางไว้ข้างตัวเอง"),
   cnG("fah","ที่นี่ใครไม่มีบ้านให้กลับ ก็นั่งแถวนี้แหละ ฟ้านั่งมาก่อนแล้ว"),
   ...(kdTani(G)?[cnT("ข้านั่งด้วย ข้าไม่ได้หิว แค่กลิ่นธูปมันเรียก"),cnG("mali","ขนมเข่งไหมคะ~ ห่อใบตองด้วยนะคะ"),cnT("…ใบตอง พวกเจ้ารู้หรือเปล่าว่านั่นญาติข้า")]:[]),
   cnN("ถึงเวลาซองแดง ทุกคนหันมามองทางเดียวกัน พร้อมกันยิ่งกว่าตอนกระโดดเสา",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"แจกซองแดงแบบปีนี้อีกรอบ (ในใจ)",then:[cnN("ทุกคนยังจำซองปีนี้ได้")]}]:[...cnEnv(G),{t:"ขอแจกเป็นคำอวยพร · ฟรี",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("ทุกคนพยักหน้าช้า ๆ อย่างเข้าใจ พลอยเข้าใจน้อยที่สุด"),cnG("kati","งั้นหนูขออวยพรกลับ! ขอให้ผู้จัดการรวยก่อนปีหน้านะคะ")]}];}},
   cnH("นี่ของฉัน ให้ทั้งค่าย",1),
   cnN("หงส์วางหางสิงโตลงบนโต๊ะ ปักชื่อใหม่ไว้ด้วยด้ายทองว่า \"ฟ้า\""),
   cnG("fah","…ก้นมีชื่อด้วย","flustered"),
   cnG("fah","ปีหน้าฟ้าเป็นหัวนะ"),
   cnG("kati","ได้! หนูเป็นก้นเอง หนูจะไปทางเดียวกับพี่ …ส่วนใหญ่"),
   cnH("หัวคือหน้าตา ก้นคือชีวิต ฉันบอกแล้ว",1),
   cnN("ประทัดสายสุดท้ายดังขึ้นที่ริมน้ำ สิงโตของค่ายศิริชัยนอนอยู่ข้างประตู คราวนี้มีครบทั้งตัว")]}}});

/* ================= Valentine: "how many boxes on this stage" =================
   The crowd votes with presents. Koko (Thai: cocoa), chocolate chef and show boxer, has won it three years running, and nobody has ever made chocolate for her.
   Everybody here is grown up; the evenings are about the girl herself, one small true thing each.
   Games: the chocolate line (two stations, played like a rhythm) and catching the presents the crowd throws (the higher the pile the more it pays, and the more it sways). */
fvSong("choco",{bpm:112,sw:.18,v:1.6,sc:"c",vo:"mal",ch:"C Am F G Em Am Dm G F G Em Am Dm G C C",
 ld:"e5 . g5 . c6 . b5 a5 | g5 . e5 . c5 . . . | a5 . c6 . a5 . g5 f5 | g5 - . d5 g5 . . . | g5 . b5 . e6 . d6 b5 | c6 . a5 . e5 . . . | f5 . a5 . d5 . f5 a5 | g5 - . . b5 . . . | c6 . a5 . f5 . a5 c6 | b5 . g5 . d5 . g5 b5 | b5 . g5 . e5 . g5 . | a5 . c6 . a5 . . . | d5 . f5 . a5 . c6 a5 | b5 . a5 . g5 . d5 . | e5 . g5 . c6 . g5 . | c6 - . . c5 . . .",
 f({e,b,t,h,H,D,c,m}){if(e===0||e===3||e===6)SV.bas(D,t,c[0]+(e===3?7:0),e?.18:.3,h*1.7);if(e===2||e===5)c.slice(1).forEach((k,i)=>SV.ep(D,t+i*.006,k,.05,h*1.5));if(e===0||e===4)SV.kick(D,t,.24);if(e===2||e===6)SV.clap(D,t,.075);if(e%2)SV.shk(D,t,.04);if(H>0){SV.wood(D,t,.045,e%4===2);if(e===0&&b%2===0)SV.ching(D,t,.05);}if(H>1&&e%2===0)SV.piz(D,t,c[1+(e>>1)%3]+12,.07);if(m){SV.mal(D,t,m[0],.19);if(b>7)SV.flu(D,t,m[0],.07,Math.max(.14,m[1]*h*.9));}}});
fvSong("boxes",{bpm:132,sw:0,v:1.62,sc:"a",vo:"bell",ch:"Am F C G Am F C E Dm G C Am F G Am Am",
 ld:"a5 . a5 c6 . b5 a5 . | a5 . g5 f5 . e5 f5 . | g5 . g5 c6 . b5 g5 . | b5 - . a5 g5 . . . | a5 . a5 c6 . d6 e6 . | f6 . e6 c6 . a5 c6 . | e6 . d6 c6 . g5 c6 . | b5 - . g#5 b5 . . . | d6 . d6 c6 a5 . f5 . | d6 . b5 g5 . b5 d6 . | e6 . e6 c6 . g5 e5 . | c6 . a5 e5 . a5 c6 . | f5 a5 c6 a5 f6 . e6 c6 | d6 . b5 g5 b5 . d6 . | e6 . c6 . a5 . c6 . | a5 - . . a5 . . .",
 f({e,b,t,h,H,D,c,m}){if(e%2===0)SV.kick(D,t,e%4?.26:.4);if(e===2||e===6)SV.clap(D,t,.15);SV.shk(D,t,e%2?.055:.025);if([0,3,5,6].includes(e))SV.bas(D,t,c[0]+(e===6?12:0),e?.2:.32,h*1.1);if(e%2)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),.012,.008,h*.5));if(H>0&&e===7)SV.ting(D,t,.12,1);if(H>1){SV.ching(D,t,e===0?.14:0.0002);SV.wood(D,t+h/2,.05,1);}if(b%4===3&&e>5)SV.tum(D,t,.24);if(m){SV.o(D,t,"square",scHz(m[0]),.045,.006,Math.max(.09,m[1]*h*.75));SV.bell(D,t,m[0],.04);}}});
Object.assign(FXN,{
 vlpour(D,t){SV.n(D,t,"lowpass",900,.9,.24,.16,320,.01);SV.o(D,t,"sine",300,.1,.01,.14,150);},
 vldust(D,t){for(let i=0;i<5;i++)SV.n(D,t+i*.022,"highpass",4200+i*500,.8,.09,.03);},
 vlbox(D,t){SV.wood(D,t,.2,0);SV.bell(D,t+.05,88,.07);SV.bell(D,t+.13,93,.06);},
 vlcatch(D,t){SV.n(D,t,"lowpass",700,.8,.2,.05);SV.o(D,t,"triangle",520,.12,.002,.09,780);},
 vlcrash(D,t){for(let i=0;i<5;i++){SV.n(D,t+i*.05,"bandpass",500+Math.random()*900,.9,.26,.08);SV.wood(D,t+i*.06,.14,i%2);}},
 vlspike(D,t){SV.o(D,t,"sawtooth",340,.12,.002,.16,120);SV.kick(D,t,.4);}});
const VLI="val_items.webp",VL_K=["นวม","หัวใจ","ช้าง","มงคล"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"ครัวช็อกโกแลต",song:"rm_choco",go:"เปิดเตา!",need:[45,150,330],ask:"ใครช่วยเข้าครัว",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"หวานกำลังดีทุกชิ้น!",ok:"หน้าตาดีกว่าที่คิด",lose:"ไหม้นิดหน่อย แต่กินได้",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["โกโก้",620],
 tw:[{id:"fast",n:"สายพานคะนอง",s:"เร็วขึ้นกว่าเดิม มือต้องไว"},{id:"flag",n:"ลูกค้าเรื่องมาก",s:"ธงแดงเพียบ ดูดี ๆ ก่อนโรย"},{id:"twin",n:"สั่งเป็นคู่",s:"พิมพ์มาติดกันทีละสอง"}],
 say:{w:[["mali","ป้าแต๋วชิมไปสามชิ้น บอกว่ายังไม่แน่ใจรสค่ะ~"],["rin","ไม่เหลือเศษช็อกโกแลตเลยค่ะ …มีใครเลียชามหรือเปล่าคะ"]],o:[["kati","อันนี้เบี้ยวนะ แต่เบี้ยวแบบตั้งใจ!"],["ploy","สวยอยู่ อย่าเพิ่งยิ้ม"]],l:[["fah","ไหม้ตรงไหน นี่เรียกรสเข้ม"],["mali","ส่วนที่ไหม้ มะลิกินเองค่ะ~"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"พิมพ์เลื่อนมาตรงก๊อก กด<b>เท</b> แล้วกด<b>โรย</b><br>อันที่ปัก<b>ธงแดง</b> ไม่ต้องโรย",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">เท</button><button class="btn primary" data-kd="1">โรย</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*1.3,"อันนี้ไม่โรย!","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*1.3,"ยังไม่ได้เท!","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*1.3,"หกนิด ๆ","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*1.3,q==="p"?(S.c>5?`หวาน! ×${S.c}`:"หวาน!"):"ได้",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*1.3,"ลืมเท!","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*1.3,"ลืมโรย!","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*1.3,"ตามสั่ง!","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`ครบกล่องที่ ${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
  S.q=S.q.filter(m=>m.d<21);for(const o of S.out2)o.t+=dt;S.out2=S.out2.filter(o=>o.t<1.2);if(left<=0&&!S.q.some(m=>m.d<18.5))this.over();else if(left<-3)this.over();},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_kitchen.webp",0,0,W,H,.5,.45))RMK.grad(x,0,0,W,H,"#5a2a1a","#2a1410");if(!S.iw)return;const by=S.by,iw=S.iw;
  /* the girl who helps, behind the counter */
  const gh=Math.min(H*.46,W*.7,330),gx=W*.5,row=S.phase==="out"||S.phase==="end"?5:S.cheer>0?5:S.sp>0||S.pr>0?3:0;fvS(x,(S.lead||"kati")+"_val_sheet.webp",row,row===5?Math.floor(now/160):row===3?2:Math.floor(now/280),gx,by+gh*.07-(S.cheer>0?Math.abs(Math.sin(now/110))*14:0),gh,{f:S.sp<=0&&S.pr>0,r:S.sad>0?Math.sin(now/40)*.06:0});if(S.sad>0)fvT(x,"!",gx+gh*.2,by-gh*.8,30,"#ff8a8a");
  /* the belt */
  fvR(x,0,by-4,W,H-by+4,"#0d0818");fvR(x,0,by,W,14,"#8a7ab0");fvR(x,0,by,W,4,"#c9bfe6");fvR(x,0,by+14,W,H-by-14,"#3a2f55");const st=((S.run||0)*S.sp1)%36;for(let X=-36+st;X<W+36;X+=36){fvR(x,X,by+2,4,10,"#5a4a86");fvR(x,X+8,by+22,14,14,"#0d0818");fvR(x,X+10,by+24,10,10,"#7a68ac");}
  /* two stations: a copper tap and a shaker */
  const sta=(X,on,c,a)=>{const y=by-iw*1.75-(on?-6:0);fvR(x,X-iw*.3-3,y-iw*.5-3,iw*.6+6,iw*.5+6,"#0d0818");fvR(x,X-iw*.3,y-iw*.5,iw*.6,iw*.5,c);fvR(x,X-iw*.3,y-iw*.5,iw*.6,5,"#ffffff66");fvR(x,X-9,y,18,iw*.16+4,"#0d0818");fvR(x,X-6,y,12,iw*.16,a?"#e8e0ff":"#d98a4a");fvT(x,a?"โรย":"เท",X,y-iw*.18,Math.max(15,iw*.19),"#fff");
    fvR(x,X-iw*.42,by-3,iw*.84,3,on?"#ffd34d":"#fff");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-7,by-iw*1.6,14,iw*1.3,"#2a120a");fvR(x,S.x1-5,by-iw*1.6,10,iw*1.3*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-3,by-iw*1.6,3,iw*1.3,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,by-iw*1.5+((now/3+i*53)%(iw*1.2)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"รับกล่องให้ไหว",song:"rm_boxes",go:"โยนมาเลย!",need:[22,60,120],ask:"ใครขึ้นเวที",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"ยกไม่ไหวแล้ว!",ok:"หอบเต็มสองแขน",lose:"ทุเรียนเยอะไปหน่อย",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["โกโก้",320],
 tw:[{id:"wind",n:"ลมหนาวมาแรง",s:"กล่องปลิวไปตามลม"},{id:"big",n:"กล่องยักษ์",s:"ใบเดียวนับเป็นสาม"},{id:"spot",n:"ไฟดับทั้งเวที",s:"เหลือไฟดวงเดียวส่องเธอ"}],
 say:{w:[["kati","มองไม่เห็นทางแล้ว แต่กล่องเต็มเลย!"],["ploy","ไม่ได้ดีใจสักหน่อย …วางเบา ๆ สิ"]],o:[["mali","มีกล่องนึงเป็นข้าวเหนียวหมูค่ะ~ อันนี้รักจริง"],["rin","นับสองรอบไม่เท่ากันค่ะ มีคนแอบหยิบไปหนึ่งใบ"]],l:[["fah","ใครโยนทุเรียนมา ยืนขึ้นหน่อย"],["kati","ทุเรียนก็ของขวัญนะ แค่มีหนาม!"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>ลากนิ้ว</b>ไปรับกล่อง แล้ว<b>วิ่งเข้ามุมแดง</b>เพื่อเก็บ<br>กองยิ่งสูงยิ่งได้เยอะ แต่ระวังทุเรียน!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>โกโก้ <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0" aria-label="ซ้าย">◀</button><button class="btn" data-kd="1" aria-label="ขวา">▶</button>`);},
 keyOf:k=>k==="ArrowLeft"||k==="a"?"0":k==="ArrowRight"||k==="d"?"1":null,
 start(){const S=this.st,W=S.W||360;Object.assign(S,{x:W*.5,vx:0,tx:null,st:[],it:[],nx:.5,ln:0,lv:0,k:{x:W*.8,n:0,j:0,t:0},hurt:0,pile:0,pl:[],bank:0,f:0,fs:[],hold:null,drag:0});},
 key(){this.st.tx=null;},up(){},touch(X){this.st.tx=X;},move(X){this.st.tx=X;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vbS");if(e)e.textContent=Math.round(S.sc);},
 topY(){const S=this.st;return S.gy-S.gh*.86-S.st.length*S.bs*.52;},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H,wide=W>H*1.2;S.gy=H*(wide?.86:.88);S.gh=Math.min(H*.3,W*.42,210);S.bs=Math.min(W*.13,H*.1,62);if(!S.it){S.it=[];S.st=[];S.x=W*.5;S.k={x:W*.8,n:0,j:0,t:0};S.fs=[];S.pl=[];return;}
  for(const f of S.fs){f.t+=dt;f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.w*dt;}S.fs=S.fs.filter(f=>f.y<H+80);S.k.j=Math.max(0,S.k.j-dt);S.hurt=Math.max(0,(S.hurt||0)-dt);S.bank=Math.max(0,(S.bank||0)-dt);
  if(S.phase!=="play")return;const left=this.T-S.t,b=document.getElementById("vbT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<9);}if(left<9)RMU.last();
  /* she runs after the finger; a tall pile makes her slower */
  const mx=W*(1.75-Math.min(.75,S.st.length*.055))*(S.hurt>0?.25:1);let want=0;if(S.hold==="0")want=-mx;else if(S.hold==="1")want=mx;else if(S.tx!=null&&S.drag){const d=S.tx-S.x;want=Math.abs(d)<5?0:Math.max(-mx,Math.min(mx,d*11));}
  const ov=S.vx;S.vx+=(want-S.vx)*Math.min(1,dt*13);S.x=Math.max(W*.06,Math.min(W*.94,S.x+S.vx*dt));if(Math.abs(S.vx)>20)S.f=S.vx<0?1:0;
  /* the pile leans against her turns; past its limit the top ones go */
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"ร่วง!","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"ทุเรียน!! กองพัง":"โอ๊ย ทุเรียน!","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"ใบยักษ์! +3 ชั้น","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`สูง ${S.st.length} ชั้น!`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length&&S.x<W*.15){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" กองโต!":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"ชนะโกโก้":"โกโก้ยังนำ"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the red corner, and the pile that grows in it */
  fvR(x,0,gy-gh*.95,W*.055+4,gh*.95,"#0d0818");fvR(x,0,gy-gh*.95+4,W*.055,gh*.95-4,"#c8323a");fvR(x,0,gy-gh*.95+4,W*.02,gh*.95-4,"#ff6a6a");if(S.bank>0||(S.st||[]).length>4&&Math.floor(now/200)%2){fvT(x,"◀ เก็บ",W*.17,gy-gh*1.08,18,"#ffd34d");}
  (S.pl||[]).forEach((p,i)=>{if(p.t<0)return;const c=i%5,r=Math.floor(i/5);this.item(x,p.k,W*.05+c*bs*.52+r*4,gy-bs*.38-r*bs*.56,bs*.86,0);});
  for(const o of S.it||[]){const k=Math.max(.2,Math.min(1,(o.y+40)/gy));fvR(x,o.x-bs*.34*k,gy+2,bs*.68*k,5,o.k==="d"?"rgba(255,90,90,.6)":"rgba(255,211,77,.5)");}
  /* Koko */
  const K=S.k;if(K){fvSh(x,K.x,gy-10,gh*.36);const w=S.phase==="out"||S.phase==="end";fvS(x,"koko_sheet.webp",w?5:K.j>0?5:Math.abs(K.v||0)>14?2:0,Math.floor(now/(Math.abs(K.v||0)>14?90:260)),K.x,gy-10-(K.j>0?Math.sin(K.j/.35*3.14)*gh*.35:0),gh*.95,{f:(K.v||0)<0||w});}
  /* the girl and the pile over her head */
  const run=Math.abs(S.vx||0)>30,done=S.phase==="out"||S.phase==="end",X=S.x+(S.hurt>.4?Math.sin(now/20)*5:0);fvSh(x,X,gy,gh*.42);fvS(x,(S.lead||"kati")+"_val_sheet.webp",done?5:(S.st||[]).length?(run?2:5):run?2:0,Math.floor(now/(run?80:220))+(!run&&(S.st||[]).length?2:0),X,gy,gh,{f:S.f});
  (S.st||[]).forEach((k,i)=>{const y=gy-gh*.86-i*bs*.52-(run?Math.abs(Math.sin(now/80))*3:0);this.item(x,k,X+S.ln*i*bs*.3+Math.sin(now/260+i*.5)*i*.35,y,bs,S.ln*.35);});
  for(const o of S.it||[])this.item(x,o.k,o.x,o.y,bs*(o.k==="d"?1.05:1),o.r);for(const f of S.fs||[])this.item(x,f.k,f.x,f.y,bs,f.r);
  if(S.phase==="play"&&S.wd)for(let i=0;i<12;i++){const u=((now/1000*S.wd*1.4+i*W/9)%(W+80)+W+80)%(W+80)-40,l=18+i%4*10;fvR(x,u,H*(.1+(i*37%60)/100),l,3,"rgba(210,235,255,.6)");}
  if(S.phase==="play"&&this.is("spot")&&!(S.fv>0)){const w=W*.2,p=S.sx=(S.sx==null?X:S.sx+(X-S.sx)*Math.min(1,(S.dt||.016)*7));x.save();x.fillStyle="rgba(8,4,22,.8)";x.beginPath();x.rect(0,0,W,H);x.moveTo(p-w*.5,0);x.lineTo(p-w*1.15,H);x.lineTo(p+w*1.15,H);x.lineTo(p+w*.5,0);x.closePath();x.fill("evenodd");x.restore();}
  if(done||S.phase==="play"&&(this.T-S.t<9||S.fv>0))fvRain(S,x,W,H,S.dt||.016,done?60:26,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"โกโก้",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>คืนนี้ใช้เวลากับใคร</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"ดูอีกครั้ง":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`การ์ด SR “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"สเวตเตอร์หัวใจ",mali:"ชุดคาเฟ่ชมพู",rin:"คาร์ดิแกนเขียวอ่อน",ploy:"เดรสไหมพรมม่วง",fah:"ฮู้ดเสือน้อย"})[id]||"วาเลนไทน์",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"ชุดวาเลนไทน์ 1 ชุด เลือกเอง",pick:1,give:()=>({t:""})},{at:8,t:"คืนวาเลนไทน์กับใครสักคน",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"เลือกคนไปด้วยได้ 1 คืน",img:"ssr_val_mali.webp"};}},{at:13,t:"ชุดอีก 1 ชุด กับ ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"อีก 1 คืน กับ ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"อีก 1 คืน กับ ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"ชุดครบ และคืนที่เหลือทุกคน",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"ชุดครบทุกคน และทุกคืนที่เหลือ",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"ครัวช็อกโกแลต",s:"เทให้ตรง โรยให้ทัน",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"รับกล่องให้ไหว",s:"แข่งกับโกโก้",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">คืนวาเลนไทน์${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · เลือกได้":""} ▸</button>`:"",
 scenes:{
  a:{n:"แชมป์ของขวัญ",bg:"valstage",look:"train",steps:G=>[
   vlN("สิบสองกุมภา ตลาดนัดหน้าวัดตั้งเวทีใหม่ ร่มกระดาษสีชมพูแขวนเต็มฟ้า ป้ายเขียนว่า \"คะแนนนับเป็นกล่อง\""),
   vlTr("rin","กติกาคือคนดูโยนของขวัญขึ้นเวที ใครรับได้มากสุดชนะค่ะ ไม่มีกรรมการ ไม่มียก ไม่มีหลักการอะไรเลยค่ะ"),
   vlK("สวัสดีจ้า โกโก้เองค่ะ กลางวันทำช็อกโกแลต กลางคืนชกโชว์ แชมป์ของขวัญสามปีซ้อน ปีที่แล้วได้สองร้อยสิบกล่อง ต้องเช่ารถขนกลับ"),
   vlTr("kati","สองร้อยสิบ! แล้วแกะหมดไหมคะ"),
   vlK("…แกะคนเดียวน่ะ ก็นานหน่อย"),
   vlTr("fah","งั้นปีนี้เรียกฟ้าไปช่วยแกะ ถ้าเจอของกินฟ้าก็ช่วยกินด้วย"),
   vlTr("ploy","เธอมาแข่งนะฟ้า ไม่ได้มากิน","pout"),
   {n:"coach",t:"ใครจะโยนของขวัญ ระวังหน้าครูด้วย ปีก่อนโดนทุเรียน"},
   vlTr("mali","ทุเรียนก็นับเป็นของขวัญเหรอคะ~"),
   {n:"coach",t:"คนโยนบอกว่าโยนด้วยรัก"},
   vlN("ป้าแต๋วเข็นหม้อช็อกโกแลตใบเท่าถังแก๊สมาจอดหน้าครัว"),
   {n:"npc",who:"ป้าแต๋ว",t:"ของซื้อใครก็ให้ได้ ของทำเองน่ะ คนรับเขารู้นะลูก มา ๆ ล้างมือก่อน"},
   {choice:[{t:"\"งั้นเราทำเองทุกกล่อง\"",then:[vlTr("rin","คำนวณแล้ว ต้องใช้ช็อกโกแลตสิบสี่กิโลค่ะ"),vlTr("ploy","แล้วใครล้างหม้อ"),vlN("ทุกคนมองครูแดง")]},{t:"\"โกโก้มาทำด้วยกันไหม\"",then:[vlK("ฉัน… เป็นคู่แข่งนะ"),{n:"npc",who:"ป้าแต๋ว",t:"คู่แข่งก็ล้างมือเหมือนกัน เชฟก็ด้วย"},vlK("…ค่ะป้า",1)]}]}]},
  b:{n:"สองร้อยสิบกล่อง",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("สี่ทุ่ม ครัวค่ายยังเปิดไฟ โกโก้นั่งแกะกล่องของตัวเองอยู่มุมห้อง อ่านการ์ดทีละใบ"),
   vlTr("mali","เยอะจังเลยค่ะ~ เขียนว่าอะไรบ้างคะ"),
   vlK("\"ถึงแชมป์\" \"แด่แชมป์คนสวย\" \"รักแชมป์\"… นี่ก็แชมป์"),
   vlTr("kati","ดีจังเลย!"),
   vlK("สองร้อยสิบกล่องเมื่อปีที่แล้ว ไม่มีใบไหนเขียนว่าโกโก้เลยนะ ฉันเช็กแล้ว สองรอบ"),
   vlN("ในครัวเงียบ จนได้ยินเสียงช็อกโกแลตเดือดปุด"),
   vlTr("ploy","…ตอนฉันชกอยู่ค่ายเก่า คนก็ตะโกนเรียกชื่อฉายา ไม่มีใครรู้ว่าฉันชอบกินอะไร"),
   vlTr("fah","แล้วพี่ชอบกินอะไร"),
   vlTr("ploy","ข้าวไข่เจียว","flustered"),
   vlTr("rin","จดไว้แล้วค่ะ"),
   vlTr("kati","แล้วโกโก้ล่ะ ชอบอะไร ไม่ใช่แชมป์นะ โกโก้อะ"),
   vlK("…ช็อกโกแลต ตลกเนอะ เทียนหอมก็ได้ ผ้าพันคอก็ได้ แต่ไม่มีใครเคยทำช็อกโกแลตให้เชฟช็อกโกแลตเลย เขากลัวฉันให้คะแนน"),
   vlN("ป้าแต๋วหยิบพิมพ์รูปช้างขึ้นมาล้าง โดยไม่พูดอะไรสักคำ"),
   vlTr("mali","ถ้าอย่างนั้น ต้องทำใหม่หนึ่งกล่องค่ะ~ เขียนชื่อให้ถูกด้วย")]},
  c:{n:"กล่องที่มีชื่อ",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("คืนสุดท้าย กล่องกองสูงกว่าเสามุม กรรมการนับจนต้องยืมนิ้วคนดู"),
   vlG("rin","ผลรวมของค่ายเราแซงไปแล้วค่ะ ตั้งแต่เมื่อวาน"),
   vlK("ยินดีด้วยนะ… ปีหน้าฉันไม่ต้องเช่ารถแล้ว",1),
   vlN("เธอยิ้มเก่งมาก เก่งพอ ๆ กับใครบางคนในค่ายเรา มะลิเลยเป็นคนแรกที่เดินออกไป"),
   vlG("mali","ยังไม่หมดค่ะ เหลืออีกหนึ่งกล่อง"),
   vlN("กล่องใบเล็ก ผูกโบเบี้ยว ข้างในเป็นช็อกโกแลตรูปช้างงวงหัก การ์ดเขียนด้วยลายมือห้าแบบว่า \"ถึงโกโก้ ห้ามให้คะแนน\""),
   vlK("…"),
   vlK("โบเบี้ยว ผิวไม่เรียบ งวงหัก …เต็มสิบ"),
   vlG("kati","เขียนไว้แล้วไงว่าห้ามให้คะแนน! …ร้องไห้ทำไมอะ มันขมเหรอ","surprised"),
   vlG("fah","ช้างตัวนั้นฟ้าทำเอง งวงหักเพราะฟ้าชิม"),
   vlG("ploy","ปีหน้ามาซ้อมที่ค่ายก็ได้ …ขาดคนล้างหม้ออยู่พอดี","pout"),
   vlK("ฉันล้างไม่เก่งนะ แต่โยนกล่องแม่น",1),
   {n:"coach",t:"อย่าโยน—"},
   vlN("ใต้กองยังเหลืออีกหนึ่งกล่อง ไม่มีชื่อ ทุกคนมองหน้ากัน แล้วทุกคนก็ทำเป็นไม่ได้มอง"),
   vlG("rin","ห้าคน กล่องเดียว ความน่าจะเป็นยี่สิบเปอร์เซ็นต์ค่ะ …ฉันแค่พูดเฉย ๆ","flustered"),
   vlG("kati","เปิดเลย ๆ!"),
   vlN("ข้างในเหลืออยู่ครึ่งเดียว มีรอยช้อนส้มตำ"),
   {n:"npc",who:"ป้าแต๋ว",t:"อ้าว นั่นของใครล่ะ ป้านึกว่าของเหลือ อร่อยดีนะ"},
   {n:"coach",t:"…ก็ซื้อให้ป้านั่นแหละ ค่าส้มตำยี่สิบสามจานที่ติดไว้"},
   {n:"npc",who:"ป้าแต๋ว",t:"ยี่สิบหก"},
   vlN("โกโก้หัวเราะจนต้องนั่งลงกับพื้นเวที ปีนี้เธอกลับบ้านพร้อมกล่องเดียว ถือเองได้ ไม่ต้องเช่ารถ")]},
  v_kati:{n:"กับกะทิ",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("หลังเวที คนดูกลับหมดแล้ว กล่องยังไม่มีใครขน มือของคุณมีรอยกระดาษบาดจากเชือกผูกโบ"),
   vlG("kati","นั่งค่ะ! เดี๋ยวหนูพันให้ พันมือน่ะงานถนัด"),
   vlN("เธอพันผ้ารอบมือช้ากว่าที่พันให้ตัวเองสามเท่า",{cg:"ssr_val_kati"}),
   vlG("kati","ปกติหนูเป็นคนถูกพันให้ตลอดเลย ไม่เคยรู้ว่าฝั่งนี้มัน… เกร็งขนาดนี้"),
   {choice:[{t:"\"แน่นไปไหม\" ถามเธอกลับ",then:[vlG("kati","อันนี้หนูต้องเป็นคนถามสิคะ! …แน่นไปไหมคะ","flustered")]},{t:"นั่งนิ่ง ๆ ให้เธอทำจนเสร็จ",then:[vlN("เธอพันเลยข้อมือขึ้นมาถึงศอก แล้วเพิ่งรู้ตัว"),vlG("kati","…ผ้ามันเหลือค่ะ","flustered")]}]},
   vlG("kati","วันนี้ได้กล่องตั้งเยอะ แต่หนูจำไม่ได้เลยว่ากล่องไหนของใคร"),
   vlG("kati","แต่มือข้างนี้หนูจำได้แน่ เพราะหนูผูกเงื่อนชื่อหนูไว้"),
   vlN("ตรงข้อมือเป็นเงื่อนรูปตัว ก ไก่ เบี้ยวนิดหน่อย กว่าจะยอมแกะออกก็อีกหลายวัน")]},
  v_mali:{n:"กับมะลิ",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("ร้านเกี๊ยวท้ายตลาดเหลือที่สองที่สุดท้าย มะลิแจกของขวัญให้ทุกโต๊ะจนกระเป๋าว่าง"),
   vlG("mali","ร้านนี้ผู้จัดการพามาตอนมะลิเข้าค่ายใหม่ ๆ จำได้ไหมคะ~ วันนี้มะลิเลี้ยง คำแรกให้คนอื่นก่อน เป็นกฎของมะลิค่ะ"),
   vlN("ช้อนยื่นมาถึงตรงหน้า ควันลอยขึ้นระหว่างกลางพอดี",{cg:"ssr_val_mali"}),
   {choice:[{t:"รับคำแรก แล้วตักคำที่สองคืนให้เธอ",then:[vlN("มะลิมองช้อนที่ยื่นกลับมา เหมือนไม่เคยเห็นช้อนมาก่อน"),vlG("mali","…อันนี้ไม่มีในกฎเลยค่ะ","flustered")]},{t:"\"แล้วใครป้อนมะลิ\"",then:[vlN("เธออ้าปากจะตอบ แล้วไม่มีคำตอบออกมา"),vlG("mali","…ไม่เคยมีใครถามเลยค่ะ","flustered")]}]},
   vlG("mali","มะลิชอบให้ค่ะ ให้แล้วรู้ว่าต้องทำหน้ายังไง ตอนรับนี่สิ มะลิทำหน้าไม่ถูก"),
   vlN("หน้าที่ทำไม่ถูกนั้น เป็นหน้าที่น่ามองที่สุดของคืนนี้"),
   vlG("mali","เกี๊ยวหมดแล้ว… สั่งอีกชามไหมคะ ยังไม่อยากกลับค่ะ~")]},
  v_rin:{n:"กับริน",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("บันไดไม้ริมเนิน ฟ้าสีส้มกำลังเปลี่ยนเป็นม่วง รินเปิดสมุดหน้าใหม่ แล้วไม่เขียนอะไรเลย"),
   vlG("rin","เล่มนี้ฉันจดทุกครั้งที่คุณชมค่ะ มีสามสิบเจ็ดครั้ง ไม่นับครั้งที่ชมทั้งทีม"),
   vlG("rin","แต่หน้าของวันนี้ ฉันเว้นไว้ค่ะ",),
   vlN("เธอหันสมุดมาให้ดู เป็นหน้าว่างจริง ๆ ไม่มีแม้แต่วันที่",{cg:"ssr_val_rin"}),
   {choice:[{t:"\"เว้นไว้ทำไม\"",then:[vlG("rin","ถ้าจด ฉันจะก้มหน้าค่ะ… วันนี้ไม่อยากก้ม","flustered")]},{t:"ขอปากกา แล้ววาดพระอาทิตย์ลงไป",then:[vlN("พระอาทิตย์ดวงนั้นเบี้ยวมาก รินดูอยู่นานมาก"),vlG("rin","…คลาดเคลื่อนจากของจริงสิบสององศาค่ะ ห้ามแก้นะคะ","flustered")]}]},
   vlG("rin","ฉันคิดมาตลอดว่าจดแล้วจะไม่ลืม แต่วันที่จำได้ชัดที่สุด เป็นวันที่ลืมสมุดค่ะ"),
   vlN("แสงสุดท้ายหายไปหลังดอย รินเพิ่งรู้ตัวว่าไม่ได้จับเวลา")]},
  v_ploy:{n:"กับพลอย",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("สนามว่างแล้ว พลอยยืนหันข้าง ยื่นกล่องมาข้างหน้าโดยไม่มองว่ายื่นไปทางไหน"),
   vlG("ploy","รับไปสิ ของค่ายแจก ไม่ใช่ของพี่","pout"),
   vlN("กล่องใบนั้นผูกโบไว้แน่นกว่าทุกใบในค่าย",{cg:"ssr_val_ploy"}),
   {choice:[{t:"\"ทำเองเหรอ\"",then:[vlG("ploy","เปล่า …ป้าแต๋วทำ พี่แค่เท โรย ใส่กล่อง ผูกโบ แล้วก็ทำใหม่สี่รอบ","flustered")]},{t:"รับมา แล้วยืนรอเงียบ ๆ",then:[vlN("สิบวินาทีผ่านไป มือที่ยื่นอยู่ยังไม่หดกลับ"),vlG("ploy","…เปิดสิ จะให้ยืนทั้งคืนเลยหรือไง","flustered")]}]},
   vlN("ใต้ฝากล่องมีชื่อคุณเขียนอยู่ ตัวเล็กมาก จนต้องยกขึ้นมาใกล้ตา"),
   vlG("ploy","พี่ไม่เก่งเรื่องพูดดี ๆ ถ้าชกแทนพูดได้ พี่คงพูดเก่งที่สุดในค่ายแล้ว"),
   vlG("ploy","…เพราะงั้นอย่าให้พี่ต้องพูดซ้ำ กินซะ"),
   vlN("เธอเดินนำไปสามก้าว แล้วหยุดรอ โดยทำเป็นผูกเชือกรองเท้า รองเท้าคู่นั้นไม่มีเชือก")]},
  v_fah:{n:"กับฟ้า",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("บนเวทีซ้อมมีกล่องเปิดอยู่สิบสองใบ ว่างทุกใบ ตรงกลางมีเสือตัวหนึ่ง ช็อกโกแลตเลอะแก้ม"),
   vlG("fah","แข่งกินกัน ใครแพ้ต้องพูดความจริงหนึ่งข้อ"),
   vlN("เธอนำอยู่สิบเอ็ดต่อหนึ่ง แล้วอยู่ดี ๆ ก็หยุดตรงลูกสุดท้าย"),
   vlN("เธอยื่นมันมาให้ ทั้งที่ตายังมองตามอยู่",{cg:"ssr_val_fah"}),
   {choice:[{t:"หักครึ่งแล้วคืนให้เธอ",then:[vlN("ครึ่งที่คืนให้ใหญ่กว่านิดหน่อย ฟ้าเห็น"),vlG("fah","…แบ่งไม่เท่ากันนะ แบบนี้ฟ้าติดหนี้เลย","flustered")]},{t:"\"เหลือไว้ทำไม\"",then:[vlG("fah","ก็อันนี้อร่อยสุด ถ้ากินเอง มันก็หมดไปเฉย ๆ","flustered")]}]},
   vlG("fah","งั้นฟ้าแพ้ …ความจริงคือ ฟ้าไม่ค่อยเก็บอะไรไว้หรอก ย้ายที่บ่อย ของเยอะมันหนัก"),
   vlG("fah","แต่กระดาษห่ออันนี้ แบน ๆ ใส่กระเป๋าได้"),
   vlN("เธอพับกระดาษห่อเป็นช้างตัวเล็ก แล้วเก็บใส่กระเป๋าฮู้ด ตรงที่ปกติไม่เคยใส่อะไรเลย")]}}});

