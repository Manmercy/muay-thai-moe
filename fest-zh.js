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
 open(done,opt){const el=RMK.shell(id);el.classList.add("fxg");el.querySelector(".rmbox").insertAdjacentHTML("beforeend",`<div class="fxft"><canvas width="28" height="32"></canvas><i><b></b></i><em>×2</em></div>`);this.st={phase:"intro",done,opt:opt||{},t:0,autoH:1,P:[],star:0,nr:0,tot:0,bst:0,bsc:0,nf:0,lead:(opt&&opt.lead)||(X.leads&&X.leads[0])||null};this.deal();(X.img||[]).forEach(n=>img(n));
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
 feed(q,k=1){const S=this.st;if(!S||S.phase!=="play"||S.fv>0||S.t<2)return;const g=X.fg||[.11,.05,.15];S.fm=Math.max(0,Math.min(1,(S.fm||0)+(q==="p"?g[0]:q==="g"?g[1]:-g[2])*k));if(S.fm>=1&&(X.end||!X.T0||X.T0-S.t>3))this.fire();},
 fire(){const S=this.st;S.fv=X.fd||7;S.fm=1;S.nf++;S.heat=1;RMK.sfx("rgrush");RMK.sfx("rgcrowd");RMK.punch(this,1.5,"#ff7a2a");const st=RMK.q(this,".rmst");if(st&&!RMK.calm()){const e=document.createElement("div");e.className="fxcut";e.innerHTML=`<img src="${ASSET}${X.cut(S.cid)}" alt=""><b>火力全开！</b><i>得分 ×2</i>`;st.appendChild(e);setTimeout(()=>e.remove(),X.nofz?1100:900);if(!X.nofz)RMK.stop(this,640);}else RMK.pop(this,S.W/2,S.H*.3,"火力全开！ 得分 ×2","p big");this.fired&&this.fired();},
 fireArt(x,W,H,now){const S=this.st;if(!S||S.phase!=="play")return;const on=S.fv>0,r=Math.min(2,window.devicePixelRatio||1);x.save();x.setTransform(r,0,0,r,0,0);/* the bar stands still while the picture jumps */
  if(on&&!RMK.calm()){x.save();x.globalCompositeOperation="lighter";x.globalAlpha=.085;const n=9,R=Math.hypot(W,H);for(let i=0;i<n;i++){const a=i/n*6.283+now/1400;x.fillStyle=i%2?"#ffb02a":"#ff5a2a";x.beginPath();x.moveTo(W/2,H*.55);x.lineTo(W/2+Math.cos(a)*R,H*.55+Math.sin(a)*R);x.lineTo(W/2+Math.cos(a+.32)*R,H*.55+Math.sin(a+.32)*R);x.fill();}x.restore();}
  const f=this._ft&&document.body.contains(this._ft)?this._ft:(this._ft=RMK.q(this,".fxft")),u=on?S.fv/(X.fd||7):S.fm||0;if(f){const b=f.querySelector("b");b.style.width=(u*100).toFixed(1)+"%";f.classList.toggle("on",on);f.classList.toggle("hi",!on&&u>.75);const q=f.querySelector("canvas"),z=(on||u>.02)?1:0;if(q._z!==z){q._z=z;const g=q.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,28,32);g.drawImage(fxFlame(z),0,0,28,32);}}x.restore();},
 keyOf:k=>k===" "||k==="Enter"?"0":/^[1-6]$/.test(k)?String(+k-1):null,
 begin(){const S=this.st;if(S.phase==="end")this.deal();const five=THAI_IDS.filter(i=>!G||!G.F||G.F[i]);S.cid=X.cuts?X.cuts[Math.floor(Math.random()*X.cuts.length)]:S.lead||five[Math.floor(Math.random()*five.length)]||"kati";img(X.cut(S.cid));
  Object.assign(S,{phase:"play",t:0,P:[],fl:null,heat:0,star:0,sc:0,out:0,hold:null,fm:0,fv:0,nf:0,lf:3,N:{p:0,g:0,m:0}});RMU.hot=0;this.start();this.draw();RMK.go(this,X.go);if(S.tw&&S.nr)setTimeout(()=>{if(this.st===S&&S.phase==="play")RMK.pop(this,S.W/2,S.H*.26,S.tw.n+"!","p big");},900);evTrack("fest_game",{k:FXG.cur,a:FXG.act,g:id,tw:S.tw&&S.tw.id,round:S.nr+1,lead:S.lead});},
 /* the round is over: a short beat for the last picture, then the stars */
 over(){const S=this.st;if(!S||S.phase!=="play")return;S.phase="out";S.out=0;S.hold=null;S.star=this.stars();S.heat=0;S.fv=0;S.nr++;S.tot+=S.star;S.bst=Math.max(S.bst,S.star);S.nb=S.sc>Math.max(S.bsc,this.top());S.bsc=Math.max(S.bsc,S.sc);evTrack("fest_game_end",{k:FXG.cur,a:FXG.act,g:id,tw:S.tw&&S.tw.id,round:S.nr,star:S.star,sc:Math.round(S.sc),fire:S.nf,p:S.N.p,m:S.N.m,best:S.nb?1:0,n:S.i||S.n||0,sec:Math.round(S.t||0)});const c=RMK.q(this,".rmctl");if(c)c.querySelectorAll("button").forEach(b=>b.disabled=true);RMK.punch(this,1.4);RMK.sfx("rgcrowd");RMK.sfx(S.star?"win":"lose");this.last&&this.last();},
 /* three hearts: the round goes on, faster and faster, until they are gone */
 hearts(){const S=this.st,n=S.lf==null?3:S.lf;return `<span class="fxhp" aria-label="${n}/3">${[0,1,2].map(i=>`<i class="${i<n?"":"x"}"></i>`).join("")}</span>`;},
 hurt(){const S=this.st;if(!S||S.phase!=="play")return;S.lf=(S.lf==null?3:S.lf)-1;this.feed("m");const e=RMK.q(this,".fxhp");if(e){[...e.children].forEach((q,i)=>q.classList.toggle("x",i>=S.lf));e.classList.remove("hit");void e.offsetWidth;e.classList.add("hit");}if(S.lf<=0){this.over();return true;}if(S.lf===1)RMU.last();},
 heal(){const S=this.st;if(S.lf>=3)return;S.lf++;if(S.lf>1)RMU.hot=0;const e=RMK.q(this,".fxhp");if(e)[...e.children].forEach((q,i)=>q.classList.toggle("x",i>=S.lf));},
 top(){const L=typeof G!=="undefined"&&FXG.cur&&fevOf(G,FXG.cur);return L&&L.top&&L.top[FXG.act]||0;},
 stars(){const s=this.st.sc,T=X.need;return s>=T[2]?3:s>=T[1]?2:s>=T[0]?1:0;},
 frame(dt){const S=this.st;S.dt=dt;S.t+=dt;if(S.phase==="play"&&S.fv>0){S.fv-=dt;S.heat=1;if(S.fv<=0){S.fv=0;S.fm=0;S.heat=.3;this.cold&&this.cold();}}if(S.phase==="out"){S.out+=dt;if(S.out>(X.outT||1.4)){S.phase="end";this.draw();RMK.sfx("level");}}},
 draw(){const S=this.st;if(!S)return;this.el().classList.toggle("pl",S.phase==="play");this.hud();const L=X.leads;
  if(S.phase==="intro"){RMK.pan(this,`<h3>${X.name}</h3>${L?`<p class="center">${X.ask}</p><div class="fxl">${L.map(k=>`<button class="${k===S.lead?"on":""}" data-fl="${k}"><canvas width="96" height="96" data-fvf="${X.face(k)}"></canvas><b>${NM(k)}</b></button>`).join("")}</div>`:""}<p class="fxh">${S.tw?`<b class="fxtw">${S.tw.n}</b><br>${S.tw.s} · 得分 +25%`:this.tip()}</p>`);RMK.ctl(this,`<button class="btn" data-fx="quit">下次吧</button><button class="btn primary" data-fx="go">开始 ▸</button>`);fvFaces(this.el());}
  else if(S.phase==="play"){RMK.pan(this,"");this.keys();}
  else if(S.phase==="end"){const nx=S.star<3?X.need[S.star]-Math.round(S.sc):0,rv=X.rv,q=X.say&&X.say[S.star===3?"w":S.star?"o":"l"],y=q&&q[(S.nr+Math.floor(Math.random()*q.length))%q.length];RMK.pan(this,`<h3>${S.star===3?X.win:S.star?X.ok:X.lose}</h3>${RMK.stars(S.star)}<div class="res"><span>${Math.round(S.sc)} 点${S.nb&&S.nr>0?" · 新纪录！":""}</span>${nx>0?`<span>再 ${nx} 分可得 ★${S.star+1}</span>`:rv?S.sc>=rv[1]?`<span class="fxrv">打破纪录！${rv[0]} ${rv[1]}</span>`:`<span>下一个目标：${rv[0]} ${rv[1]}</span>`:""}${this.res?this.res():""}</div>${y?`<div class="who"><canvas width="96" height="96" data-fvf="${X.face?X.face(y[0]):X.sheet(y[0])}"></canvas><p>${y[1]}</p></div>`:""}`);fvFaces(this.el());RMK.ctl(this,`<button class="btn" data-fx="again">再来一次</button><button class="btn primary" data-fx="end">${S.tot?`收下 ★${S.tot} ▸`:"返回 ▸"}</button>`);}},
 skip(){},
 close(){const S=this.st,el=this.el();document.removeEventListener("keydown",this.kd);document.removeEventListener("keyup",this.ku);this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(S.nr?{star:S.bst,tot:S.tot,nr:S.nr,sc:Math.round(S.bsc),lead:S.lead,N:S.N,rv:X.rv}:null);}}};return M;}
const fxFlame=on=>RMK.pix("fxfl"+(on?1:0),14,16,x=>{const R=(c,a)=>{x.fillStyle=c;for(const [X,Y,w,h] of a)x.fillRect(X,Y,w,h);};R(on?"#ff5a2a":"#5a4a78",[[6,0,2,3],[5,3,4,3],[3,6,8,3],[2,9,10,4],[3,13,8,2],[11,5,1,3]]);R(on?"#ffb02a":"#7a68a0",[[6,5,2,3],[5,8,4,3],[4,11,6,3]]);if(on)R("#fff0b0",[[6,10,2,2],[5,12,4,2]]);});
/* somebody who may or may not have joined yet: Baiyok, Pailin, the regional champions */
const fvIn=(G,id)=>!!(G&&G.F[id]&&G.F[id].camp==="player");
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
  for(const R of D.track)if(L.st>=R.at&&!L.rw[R.at]){L.rw[R.at]=1;evTrack("fest_reward",{k,at:R.at,day:fevDayN(G,k),rounds:Object.values(L.runs).reduce((x,n)=>x+n,0)});got.push(...[].concat(R.give(G,L)||R.t));if(R.pick){L.pick=(L.pick||0)+R.pick;if(!R.also)got.pop();}}
  got.push(...fevDecGive(G,k));/* a piece for the camp (FEV_DEC) */
  D.after&&D.after(G,L,a,r);save();evTrack("fest_star",{k,a,star:r.star,rounds:r.nr||1,add,st:L.st,day:fevDayN(G,k),capped:add<tot*two?1:0});
  /* a scene of the story waits at some of the steps: it plays first, the reward is handed over after it */
  const sc=Object.keys(D.scenes).find(s=>D.scenes[s].at&&L.st>=D.scenes[s].at&&!L.seen[s]),show=()=>{if(L.pick&&!got.length){AU.sfx&&AU.sfx("gift");ACT.fevpick({v:k});}else if(got.length||L.pick){UI.modal={type:"fevgot",k,got,add};AU.sfx&&AU.sfx("gift");render();}else fevHub(k);};
  if(sc)this.story(k,sc,show);else show();},
 hub(k){const D=this.E[k],L=fevOf(G,k)||fevNew(G,k),T=this.total(k),W=fevWin(k,L.yr),t=todayStr(),lf=Math.round((new Date(W.to+"T00:00:00")-new Date(t+"T00:00:00"))/864e5),cap=fevCap(G,k),full=L.st>=T,hit=!full&&L.st>=cap,nx=D.track.find(R=>L.st<R.at);if(fevDecGive(G,k).length)save();/* stars from before the camp pieces existed */
  setTimeout(()=>FXG.band(k),30);
  return `<div class="fvh" style="--bg:url(${ASSET}${FEV[k].img})"><div class="fvb"><canvas id="fvcv"></canvas><div class="fvt"><small>${FEV[k].n} · ${t<W.from?"测试模式":lf<0?"全年都能玩":lf===0?"最后一天":`还剩 ${lf} 天`}${FEV_LIVE[k]&&fevBig(k)&&!full?" · 今天星星 ×2":""}</small><h2>${FEV[k].t}</h2></div>${typeof opvCan==="function"&&opvCan(D.fit)?`<button class="opvc2" data-act="opv" data-v="${D.fit}"><i class="opvp" aria-hidden="true"></i>看擂台效果</button>`:""}</div>
   <div class="fvs"><div class="fvbar"><i style="width:${L.st/T*100}%"></i>${D.track.map(R=>`<button class="${L.st>=R.at?"on":""}" style="left:${R.at/T*100}%" data-act="fevnode" data-k="${k}" data-v="${R.at}" aria-label="${R.at} 颗星：${R.t}"><b>${L.st>=R.at?"✓":R.at}</b></button>`).join("")}</div>
   <p>★ <b>${L.st}</b>/${T} ${full?"· 奖励已全部拿到":hit?`· 今天的星星满了，明天再加 ${FEV[k].per}`:`· 还差 <b>${nx.at-L.st}</b> 获得 ${nx.t}`}</p></div>
   ${L.pick?`<button class="btn gold fvpk" data-act="fevpick" data-v="${k}">选衣服 (${L.pick})</button>`:""}
   <div class="fva">${D.acts.map(A=>{const lk=A.lock&&A.lock(G,L);return `<button class="${lk?"lk":""}" data-act="fevplay" data-k="${k}" data-v="${A.id}" ${lk?"disabled":""}><span style="background-image:url(${ASSET}${A.img});${A.pos?`background-position:${A.pos}`:""}"></span>${(L.crown||{})[A.id]?`<u aria-label="已破纪录"></u>`:""}<b>${A.n}</b><small>${lk||((L.top||{})[A.id]?`最高 ${L.top[A.id]}`:A.s)}</small>${A.nostar?"":`<em>${[1,2,3].map(i=>`<i class="${(L.best[A.id]||0)>=i?"on":""}"></i>`).join("")}</em>`}</button>`;}).join("")}</div>
   ${D.extra?D.extra(G,L):""}
   <div class="fvd"><h3>拳馆装饰 <small class="num">${FEV_DEC[k].filter(([,s])=>decorOwned(G,s,"f"+k)).length}/${FEV_DEC[k].length}</small></h3><div>${FEV_DEC[k].map(([at,s,n])=>{const w=decorOwned(G,s,"f"+k),u=w&&decorChoice(G,s)==="f"+k;return `<button class="${w?"":"lk"}${u?" us":""}" data-act="fevdec" data-k="${k}" data-v="${s}" aria-label="${n}">${fvDecPic(s,k)}<b>${u?"使用中":w?"使用":`★ ${at}`}</b></button>`;}).join("")}</div></div>
   <div class="fvr">${Object.keys(D.scenes).filter(s=>L.seen[s]&&!D.scenes[s].hid).map(s=>`<button class="btn sm ghost" data-act="fevscene" data-k="${k}" data-v="${s}">▶ ${D.scenes[s].n}</button>`).join("")}</div></div>`;},
 /* the people of the event walk about along the foot of the banner */
 band(k){const D=this.E[k],cv=document.getElementById("fvcv");if(!cv||cv._on)return;cv._on=1;const P=D.band(G).map((f,i,a)=>({f:f.f,row:f.row,h:f.h||1,x:(i+.6)/(a.length+.2),v:(i%2?-1:1)*(.02+Math.random()*.025),w:Math.random()*4}));let last=performance.now();
  const tk=()=>{if(!document.body.contains(cv))return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(w&&h){if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);}const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);const z=Math.min(104,h*.56);
   for(const p of P){p.w-=dt;if(p.w<0){p.w=1.5+Math.random()*3;p.go=!p.go;if(Math.random()<.4)p.v=-p.v;}if(p.go){p.x+=p.v*dt*2;if(p.x<.06||p.x>.94){p.v=-p.v;p.x=Math.max(.06,Math.min(.94,p.x));}}fvSh(x,p.x*w,h-9,z*.34);fvS(x,p.f,p.go&&p.row==null?2:p.row||0,Math.floor(now/(p.go?150:320)+p.x*9),p.x*w,h-8,z*p.h,{f:p.v<0});}}
   requestAnimationFrame(tk);};requestAnimationFrame(tk);}};
/* one piece of decor as a small picture; a tree is a sheet of eight, so only its first frame shows */
const fvDecPic=(s,k)=>`<span class="fvdp${s==="tree"?" t":""}" style="background-image:url(${ASSET}${fevDecImg(s,k)})"></span>`;
UPG_MODAL.fevgot=m=>{const D=FXG.E[m.k],L=fevOf(G,m.k);return `<div class="fvg"><h2>获得奖励！</h2><div class="fvgl">${m.got.map((g,i)=>`<div style="--i:${i}">${g.dec?fvDecPic(g.dec,m.k):g.img?`<img src="${ASSET}${g.img}" alt="">`:`<i class="fvst"></i>`}<b>${g.t||g}</b></div>`).join("")}</div></div><div class="mfoot">${m.got.some(g=>g.dec&&decorChoice(G,g.dec)!=="f"+m.k)?`<button class="btn" data-act="fevdecall">马上装饰</button>`:""}${L.pick?`<button class="btn primary" data-act="fevpick" data-v="${m.k}">选衣服 ▸</button>`:`<button class="btn primary" data-act="fevback" data-v="${m.k}">继续 ▸</button>`}</div>`;};
/* who this event has an outfit for: the five, and Baiyok and Pailin once they live here (Man, 30 Dec: "give theirs out too") */
const fvWho=(G,D)=>[...THAI_IDS.filter(id=>G.F[id]),...(D.two||[]).filter(id=>fvIn(G,id))];
const fvPic=(id,k)=>(festArt(id,k,"happy")||id+"_"+k)+".webp";
/* an outfit of the player's choice; the ones that have theirs are marked */
UPG_MODAL.fevpick=m=>{const L=fevOf(G,m.k),D=FXG.E[m.k],k=D.fit;setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>给谁选衣服</h2><div class="fvp">${fvWho(G,D).map(id=>`<button data-act="fevtake" data-k="${m.k}" data-v="${id}" ${(L.dress||{})[id]?"disabled":""}><img src="${ASSET}${fvPic(id,k)}" alt=""><b>${NM(id)}</b><small>${(L.dress||{})[id]?"已有":D.fitn(id)}</small></button>`).join("")}</div>`;};
const fvDress=(G,L,ids)=>{L.dress=L.dress||{};const n=ids.filter(id=>G.F[id]&&!L.dress[id]);n.forEach(id=>L.dress[id]=1);xmasNewLook(n);return n;};
const fvCardGive=(G,id)=>{G.cards=G.cards||{};if(!G.cards[id])G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};return {t:`卡片 ${CARDS[id].r} “${CARDS[id].t}”`,img:CARD_ART[id].f+".webp"};};
const fvDust=(G,n)=>{G.dust=(G.dust||0)+n;return {t:`星尘 ✦ ${n}`};};
const fvCash=(G,n)=>{G.cash+=n;return {t:`金钱 ฿${n.toLocaleString()}`};};
Object.assign(ACT,{
 fevplay:d=>FXG.play(d.k,d.v),fevback:d=>fevHub(d.v),fevscene:d=>FXG.story(d.k,d.v,()=>fevHub(d.k)),
 fevdec:d=>{const [at,s,n]=FEV_DEC[d.k].find(x=>x[1]===d.v);if(!decorOwned(G,s,"f"+d.k)){toast(`★ ${at}: ${n}`);return;}if(decorChoice(G,s)==="f"+d.k){toast(`“${n}”正在使用，可在装饰页更换`);return;}fevDecUse(G,d.k,s);save();AU.sfx&&AU.sfx("build");toast(`装饰换成“${n}”了`);render();},
 fevdecall:()=>{const M=UI.modal;if(!M||!M.got)return;M.got.forEach(g=>g.dec&&fevDecUse(G,M.k,g.dec));save();AU.sfx&&AU.sfx("build");toast("拳馆已装饰好");render();},
 fevnode:d=>{const R=FXG.E[d.k].track.find(x=>x.at===+d.v),L=fevOf(G,d.k);if(R)toast(`★ ${R.at}: ${R.t}${L.st>=R.at?" · 已获得":""}`);},
 fevpick:d=>{UI.modal={type:"fevpick",k:d.v};render();},
 fevtake:d=>{const L=fevOf(G,d.k);if(!L||!L.pick||(L.dress||{})[d.v])return;L.pick--;fvDress(G,L,[d.v]);if(fvWho(G,FXG.E[d.k]).every(id=>L.dress[id]))L.pick=0;save();AU.sfx&&AU.sfx("level");evTrack("fest_outfit",{k:d.k,id:d.v});UI.modal={type:"fevgot",k:d.k,got:[{t:`${NM(d.v)} · ${FXG.E[d.k].fitn(d.v)}`,img:fvPic(d.v,FXG.E[d.k].fit)}]};render();}});
(()=>{const s=document.createElement("style");s.textContent=`
.fvh{display:grid;gap:12px}.fvb{position:relative;height:clamp(150px,27dvh,240px);margin:-4px -4px 0;background:var(--bg) center/cover;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;overflow:hidden}.fvb:before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(12,8,24,.82),transparent 58%)}.fvb canvas{position:absolute;inset:0;width:100%;height:100%}.fvt{position:absolute;left:12px;right:52px;top:9px;color:#fff;text-shadow:2px 2px 0 #120c22}.fvt h2{margin:0;font-size:22px;line-height:1.25;text-align:left;color:#ffe9b0}.fvt small{font-weight:600}
.fvd h3{margin:0 0 6px;font-size:16px}.fvd h3 small{color:#ffd34d}.fvd>div{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.fvd button{position:relative;display:grid;justify-items:center;gap:2px;min-width:0;padding:5px 2px;border:0;background:#2a2145;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #5a4a85;color:#fff;font-family:var(--f-body);cursor:pointer}.fvd button.us{background:#4a3a14;box-shadow:0 0 0 2px #e8b23a}.fvd button b{font-size:13px;font-weight:700;white-space:nowrap}.fvd .lk .fvdp{filter:brightness(0) opacity(.55)}.fvdp{display:block;width:100%;height:46px;background:center/contain no-repeat;image-rendering:pixelated}.fvdp.t{width:40px;background-size:800% 100%;background-position:0 0}.fvgl .fvdp{width:150px;height:110px}.fvgl .fvdp.t{width:92px;height:120px}
.fvs p{margin:14px 0 0;text-align:center;font-variant-numeric:tabular-nums}.fvs p b{color:#ffd34d}.fvbar{position:relative;height:14px;margin:10px 18px 0;background:#1a1230;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}.fvbar i{position:absolute;left:0;top:0;bottom:0;background:#ffd34d;box-shadow:inset 0 4px 0 #fff0b0;transition:width .7s steps(14)}.fvbar button{position:absolute;top:50%;width:44px;height:44px;translate:-50% -50%;padding:0;border:0;background:none;cursor:pointer}.fvbar b{display:grid;place-items:center;width:28px;height:28px;margin:auto;font-size:13px;color:#fff;background:#3a2f55;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #7a68ac,inset 0 -4px 0 #241a3d}.fvbar .on b{background:#e8b23a;color:#1a1208;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #fff0b0,inset 0 -4px 0 #a8742e}
.fva{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fva button{position:relative;display:grid;align-content:end;gap:1px;min-height:clamp(132px,20dvh,176px);padding:10px 10px 14px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#241a3d;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818;touch-action:manipulation}.fva button:active:not(:disabled){translate:0 5px;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 3px 0 2px #0c0818}.fva button:nth-child(3):last-child{grid-column:1/-1;min-height:92px}.fva button>span{position:absolute;inset:0;background:center/cover}.fva button>span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 28%,rgba(12,8,24,.92) 78%)}.fva b,.fva small{position:relative;line-height:1.25}.fva b{font-size:17px}.fva small{color:#e6dcff;font-size:13px}.fva em{position:absolute;right:8px;top:8px;display:flex;gap:3px}.fva em i{width:16px;height:16px;background:#1a1230;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}.fva em i.on{background:#ffd34d}.fva .lk{filter:saturate(.4) brightness(.75);cursor:default}
.fvr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.fvr:empty{display:none}.fvpk{width:100%}
.fvg{text-align:center}.fvgl{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:12px 0}.fvgl div{display:grid;gap:8px;justify-items:center;width:min(150px,42%);animation:fvpop .45s steps(8) both;animation-delay:calc(var(--i)*.14s)}.fvgl img{width:100%;height:150px;object-fit:cover;object-position:50% 8%;background:#2a2047;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d}.fvst{width:84px;height:84px;margin:33px 0;background:#ffd34d;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}@keyframes fvpop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:none}}
.fvp{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px}.fvp button{display:grid;gap:2px;padding:0 0 9px;font:inherit;color:#fff;border:0;cursor:pointer;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 7px 0 2px #0c0818}.fvp button:active{translate:0 4px}.fvp button:disabled{opacity:.45;box-shadow:0 0 0 2px #0c0818}.fvp img{width:100%;height:clamp(96px,16dvh,150px);object-fit:cover;object-position:50% 6%;background:#5b4a86}.fvp small{padding:0 4px;color:#e6dcff;font-size:12px;line-height:1.25}
.fxl{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.fxl button{display:grid;gap:2px;padding:4px 2px 7px;font:inherit;font-size:14px;color:#fff;border:0;background:#33284f;box-shadow:0 0 0 2px #0c0818,inset 0 2px 0 #7a68ac,inset 0 -4px 0 #1d1433;cursor:pointer;touch-action:manipulation}.fxl button.on{background:#7a4a12;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,inset 0 -4px 0 #4a2c0a}.rmst .fxl canvas{position:static;width:100%;height:auto;aspect-ratio:1;image-rendering:pixelated}.fxh{text-align:center}.fxtw{color:#ffd34d;font-size:20px}.fxrv{color:#ffd34d}.fxft{display:none}
.fxg.pl .rmbox{grid-template-rows:auto minmax(0,1fr) auto auto}.fxg.pl .fxft{display:flex;align-items:flex-start;gap:9px;padding:9px 8px 0}.fxft canvas{width:28px;height:32px;margin-top:-9px;image-rendering:pixelated}.fxft i{flex:1;height:12px;background:#2a2047;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}.fxft b{display:block;height:100%;width:0;background:#e8662a;box-shadow:inset 0 4px 0 #ffffff66}.fxft.hi b{background:#ffb02a}.fxft.on b{background:#ffd34d}.fxft.on canvas{animation:fxfl .24s steps(2) infinite}@keyframes fxfl{50%{transform:scale(1.25) translateY(-2px)}}.fxft em{visibility:hidden;font-style:normal;font-weight:800;font-size:20px;line-height:14px;color:#ffd34d}.fxft.on em{visibility:visible}
@media (max-width:760px) and (min-height:600px){.fxg.pl .fxft{height:clamp(50px,9.5dvh,84px)}.fxg .rmctl.play .btn{min-height:clamp(100px,14.5dvh,128px);padding-bottom:12px}}
.fxhp{display:flex;gap:4px}.fxhp i{width:22px;height:20px;background:#ff5a7a;clip-path:polygon(0 25%,14% 6%,36% 6%,50% 22%,64% 6%,86% 6%,100% 25%,100% 50%,50% 100%,0 50%)}.fxhp i.x{background:#4a3f6b}.fxhp.hit{animation:fxhit .35s steps(5)}@keyframes fxhit{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.rmst .who canvas{position:static;flex:none;width:56px;height:56px;image-rendering:pixelated;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}
.fxcut{position:absolute;left:0;right:0;top:18%;height:36%;overflow:hidden;pointer-events:none;background:repeating-linear-gradient(100deg,#ff5a2a 0 26px,#ff7a2a 26px 52px);clip-path:polygon(0 12%,100% 0,100% 88%,0 100%);animation:fxcut .9s steps(18) both}.fxcut img{position:absolute;left:0;top:9%;height:215%;width:66%;object-fit:cover;object-position:50% 0;animation:fxcutp .9s steps(18) both}.fxcut b{position:absolute;right:5%;top:26%;font-size:min(40px,10.5vw);line-height:1.1;color:#fff;text-shadow:3px 3px 0 #7a1410,-2px 2px 0 #7a1410,2px -2px 0 #7a1410,-2px -2px 0 #7a1410}.fxcut i{position:absolute;right:5%;top:58%;font-style:normal;font-weight:800;font-size:min(26px,7vw);color:#ffe28a;text-shadow:2px 2px 0 #7a1410,-2px 2px 0 #7a1410,2px -2px 0 #7a1410,-2px -2px 0 #7a1410}
@keyframes fxcut{0%{transform:translateX(-102%)}16%{transform:none}76%{transform:none;opacity:1}100%{transform:translateX(102%)}}@keyframes fxcutp{0%{translate:-30% 0}100%{translate:6% 0}}
.fva u{position:absolute;left:8px;top:8px;width:26px;height:20px;background:#ffd34d;clip-path:polygon(0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%,0 100%);box-shadow:inset 0 -5px 0 #a8742e}
.fxg .rmctl.play .btn{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.fxg .btn .kic{display:block;width:min(74px,19vw);height:min(74px,19vw);margin:0 auto}.fxg .rmctl.fx4 .btn,.fxg .rmctl.fx3 .btn{padding:4px 2px 12px}
.fxtm{flex:1;height:12px;background:#1a1230;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;position:relative}.fxtm b{position:absolute;left:0;top:0;bottom:0;background:#ffd34d}.fxtm.lo b{background:#ff6b6b}.fxsc{font-size:22px;min-width:3ch;text-align:right;color:#ffe9b0}
@media (min-width:900px){.fvb{height:260px}.fvp{grid-template-columns:repeat(5,1fr)}.fva button{min-height:190px}}
@media (max-height:520px){.fvh{grid-template-columns:1.1fr 1fr;align-items:start}.fvb{height:150px}.fva{grid-row:1/3;grid-column:2;margin-top:44px}.fva button{min-height:120px}.fxg .btn .kic{width:44px;height:44px}.fxl canvas{max-width:52px;margin:0 auto}}
@media (max-height:520px){.fxcut{top:10%;height:62%}.fxcut img{width:36%}}@media (prefers-reduced-motion:reduce){.fvgl div,.fxft canvas,.fxhp{animation:none!important}}`;document.head.appendChild(s);})();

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
const KD_B=[["大象",0,0],["恐龙",1,0],["爱心",2,0],["星",3,0],["拳套",0,1],["斗鸡",1,1],["莲花",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{/* o.a: see-through */const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the button of what the child asks for, let go when the balloon fills its white shadow.
   No clock (Man, 30 Dec: "let it go on, faster and faster"): three hearts; a balloon that bursts or a child who waits too long costs one ---------- */
const kdSil=k=>{const id="kdsil"+k,C=kdSil.C||(kdSil.C={});if(C[id])return C[id];const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return null;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2],v=document.createElement("canvas");v.width=v.height=256;const x=v.getContext("2d");x.drawImage(im,c*q,r*q,q,q,0,0,256,256);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,256,256);return C[id]=v;};
const KDB=fxGame("fxkid1",{name:"我要气球",song:"rm_kid",go:"吹！",end:1,need:[30,75,140],win:"全乡的孩子都有气球了！",ok:"孩子们笑开了花",lose:"没气了，再来一次！",outT:2.2,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["阿黛姨",320],
 tw:[{id:"giant",n:"丹师傅也想要",s:"大恐龙来得更勤"},{id:"forget",n:"健忘的孩子",s:"看快点，孩子一会儿就忘了要什么"},{id:"run",n:"调皮气球",s:"经常脱手，快抓住！"}],
 say:{w:[["fah","大恐龙飘走了，丹师傅还挂在上面呢"],["mali","都发完了～ 只剩绳子，我拿来给恐龙编辫子了"]],o:[["rin","一个气球要两秒的气。琳记下来了"],["kati","卡蒂用嘴也能吹！……让我坐一下"]],l:[["ploy","爆了好几个，可不是珀洛伊弄的"],["kati","“砰”的一声比气球还好玩！"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{
 tip:()=>"<b>按住</b>孩子要的图案<br>吹满白影就<b>放手</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small><b id="kdN">${S.n||0}</b> 个</small><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>送出 ${this.st.n} 个</span>`;},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");this.show();},
 /* the right button glows for the first three children, and again after a wrong one */
 show(){const S=this.st,el=RMK.q(this,".rmctl");if(!el||!S.cu)return;el.querySelectorAll("[data-kd]").forEach((b,i)=>b.classList.toggle("hot",S.cu.g||(S.n<3||S.help>0)&&S.ks[i]===S.cu.w));},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,last:-1,lw:-1,fell:0,hop:0,tk:0,help:0,sp:0,gn:0});this.next();},
 wait(){const S=this.st;return S.n<38?7-S.n*.13:Math.max(1.05,2.06-(S.n-38)*.012);},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.gn++;const g=S.gn%(this.is("giant")?5:9)===0;S.cu={q:KD_Q[q],w:g?-1:w,g,t:0,no:0,T:g?9:this.wait()+(S.n<2?3:0)};if(g){RMK.pop(this,S.W/2||180,(S.H||500)*.2,"大恐龙！按住哪个都行","p big");RMK.sfx("rgrush");}this.show();},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);const m=document.getElementById("kdN");if(m)m.textContent=S.n;},
 key(k){const S=this.st;if(S.run&&S.ks[+k]===S.run.k&&S.cu&&S.cu.w!==S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.cu.g?-1:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st,r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.9+24)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"抓住了！","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||!S.cu)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s*(S.cu.g?1.5:1),d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.7;S.help=2;this.feed("m");this.show();S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"我要的是这个！","m");return;}
  /* far too small: it is not tied off yet, the same balloon can be filled again */
  if(b.s<.55){S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,X,Y-S.bw*.6,"再按久一点","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.06*fw?"p":Math.abs(d)<.14*fw?"g":"m",G0=S.cu.g;if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;S.n++;S.help=Math.max(0,S.help-1);
  if(G0&&q!=="m"){S.up.push({k:-1,x:X,y:Y,w:wb,q:null,t:0,solo:1,big:1});this.add(q==="p"?10:6,"p");if((S.hg=(S.hg||0)+1)<6)this.heal();S.lift=1.4;RMK.sfx("fvgiant");RMK.sfx("whrise8");RMK.pop(this,X,H*.24,S.lf<3||q==="p"?"整个人都飞上去了！":"飞起来了！","p big");RMK.burst(S,X,Y-S.bw*.6,34,["#7dd84a","#ffd34d","#fff"],340,300,.9,8);}
  else{this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
   RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`刚刚好 ×${S.c}`:"刚刚好！"):q==="g"?"不错":d<0?"有点小":"快撑破了",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);
   /* now and then a perfect one slips out of the child's hand */
   if(!G0&&q==="p"&&!S.run&&S.n>(this.is("run")?0:4)&&Math.random()<(this.is("run")?.6:.16)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"飘走了，快点一下抓住！","g");}
   else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});}
  if(S.n%8===0){S.sp++;RMK.pop(this,W/2,H*.3,"又变快了！","p big");RMK.sfx("rgrush");}this.next();},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);S.lift=Math.max(0,(S.lift||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  if(S.cu){const c=S.cu;if(!S.b)c.t+=dt;else c.t+=dt*.35;c.no=Math.max(0,c.no-dt);if(c.t>c.T&&!S.b){S.c=0;S.fell=.6;RMK.pop(this,S.kx,H*.42,c.g?"飞不起来……":"我等不下去了","m");RMK.sfx("lose");S.cu=null;if(this.hurt())return;this.next();}}
  if(S.b){S.b.t+=dt;S.b.s+=dt*(S.n<66?.6+S.n*.021:Math.min(3.6,2+(S.n-66)*.02))*(S.fv>0?1.2:1)*(S.cu&&S.cu.g?.62:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.22:1.15)){S.b=null;S.hold=null;S.c=0;S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"啪!!","m big");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);if(this.hurt())return;}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.22*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10)S.run=null;}},
 last(){const S=this.st;S.b=null;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber: now and then the giant one takes him along for a moment */
  const dx=W*(wide?.78:.86),dh=ch*1.2,li=S.lift>0?Math.sin((1.4-S.lift)/1.4*3.1416)*H*.5:0;fvSh(x,dx,gy,dh*(li?.3:.45));if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",li?4:S.b?3:0,li?1+Math.floor(now/120)%2:Math.floor(now/(S.b?120:300)),dx,gy-li-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,g=S.cu&&S.cu.g,big=S.bw*(g?1.5:1),pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(S.phase==="play"&&S.cu&&!(S.cu.no>0)){/* its white shadow: the size it has to reach */const hid=this.is("forget")&&S.cu.t>1.15&&!S.b,v=!hid&&(!S.b||S.b.k===S.cu.w)&&kdSil(S.cu.w),w=big*.9,d=S.b?Math.abs(S.b.s-.9):1,near=d<(S.fv>0?.12:.06);if(v){x.save();x.globalAlpha=near?.95:S.b?.62:.4+.1*Math.sin(now/220);x.imageSmoothingEnabled=true;x.drawImage(v,X-w*1.05/2,Y+S.bw*.02-w*1.02,w*1.05,w*1.05);x.restore();}
    if(S.b&&S.b.k===S.cu.w){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,big*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});if(near){const R=w*.62,cy=Y-w*.5;for(let i=0;i<14;i++){const a=i/14*6.283+now/300;fvR(x,X+Math.cos(a)*R-6,cy+Math.sin(a)*R-6,12,12,"#120c22");fvR(x,X+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8,"#ffd34d");}fvT(x,"放手！",X,Math.max(60,Y-w*1.12),30,"#ffd34d");}else if(S.n<3&&S.b.s<.84)fvT(x,"按住……",X,Math.max(60,Y-w*1.12),22,"#fff");else if(S.b.s>1)fvT(x,"要爆了！",X,Math.max(60,Y-w*1.12),24,"#ff8a8a");}
    else if(S.b)kdBal(x,S.b.k,X,Y+S.bw*.02,big*S.b.s,{});}}
  /* the happy ones are lifted off their feet a little and drift away */
  for(const u of S.up||[]){if(u.t<0)continue;const k=fvE.cl(u.t/1.5),X=u.x+Math.sin(u.t*5)*8-(u.big?0:W*.1*k),Y=(u.y||gy)-H*1.05*k*k-H*.05*k;if(!u.solo)kdS(x,u.q,"win",now,X,Y,ch*.92,{r:Math.sin(now/180)*.08});kdBal(x,u.k,X+(u.solo?0:ch*.14),Y-(u.big?0:ch*.5),u.w,{r:Math.sin(now/240)*.1});}
  /* the child whose turn it is, and how long she will wait: the frame of the bubble runs out */
  const c=S.cu;if(c&&!c.g){const u=fvE.out(fvE.cl(c.t/.28)),X=S.kx-(1-u)*W*.3,lo=c.t/c.T>.66,sh=c.no>0||lo&&S.phase==="play"?Math.sin(now/28)*(c.no>0?6:2):0,hp=S.b&&S.b.k===c.w?Math.abs(Math.sin(now/90))*10:0;fvSh(x,X,gy,ch*.42);kdS(x,c.q,u<1?"walk":"idle",now,X+sh,gy-hp,ch,{});
   if(u>.6){const bw=Math.min(88,W*.235),by=gy-ch*.98-bw*.5,p=S.b&&S.b.k===c.w?1.08:1+Math.sin(now/200)*.03,z=bw*p,lf=Math.max(0,1-c.t/c.T),col=lo?"#ff5a5a":"#ffb02a";fvR(x,X-z/2-8,by-z/2-8,z+16,z+16,"#120c22");/* the frame, burning down clockwise */const P=4*(z+8),L=P*lf;let r=L;const side=(a,b,w,h,len,hz,rev)=>{const n=Math.max(0,Math.min(r,len));r-=len;if(n>0)fvR(x,hz&&rev?a+w-n:a,!hz&&rev?b+h-n:b,hz?n:w,hz?h:n,col);};side(X-z/2-4,by-z/2-6,z+8,6,z+8,true);side(X+z/2,by-z/2-4,6,z+8,z+8,false);side(X-z/2-4,by+z/2,z+8,6,z+8,true,true);side(X-z/2-6,by-z/2-4,6,z+8,z+8,false,true);
    fvR(x,X-z/2,by-z/2,z,z,c.no>0?"#ffc2c2":"#fff");fvR(x,X-8,by+z/2+6,16,9,"#120c22");if(this.is("forget")&&c.t>1.15&&!(c.no>0))fvT(x,"?",X,by+z*.2,z*.62,"#ff7a2a");else kdBal(x,c.w,X,by+z*.46,z*.92);}}
  if(S.run){const r=S.run,bl=Math.floor(now/90)%2;kdBal(x,r.k,r.x,r.y,r.w,{r:Math.sin(now/150)*.16});const R=r.w*.62;for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?1:-1,cx=r.x+sx*R,cy=r.y-r.w*.55+sy*R;fvR(x,cx-(sx>0?14:0),cy-2,14,5,bl?"#ffd34d":"#fff");fvR(x,cx-2,cy-(sy>0?14:0),5,14,bl?"#ffd34d":"#fff");}}
  for(const f of S.fly||[])kdBal(x,f.k,f.x,f.y,f.w,{r:f.a+1.57,ay:.6});
  if(S.all){for(const a of S.all){a.y-=a.v*(S.dt||.016);kdBal(x,a.k,a.x+Math.sin(now/300+a.p)*12,a.y,a.w,{r:Math.sin(now/260+a.p)*.12});}fvRain(S,x,W,H,S.dt||.016,40,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) the tiny Muay Thai show: Kru Daeng hits his pad and every hit sends a paper cut-out down the lane; it reaches the ring exactly one bar later.
   (Man, 30 Dec: "I never make the first beat, the gauge is fast, the squares are small": the beat is seen coming a whole bar ahead, slower, and the ring is wide) ---------- */
/* every round draws its own two bars for each move; the last bar always ends on the last step, for the tail kick */
const KD_PL=[[[0,4],[0,2,4],[0,4,6],[2,4,6]],[[0,3,6],[0,2,4,6],[0,2,3,6],[0,4,5,6]],[[0,2,4,6],[0,1,4,6],[0,3,4,6],[0,2,4,5]],[[0,2,4,6,7],[0,3,4,6,7],[0,2,3,4,7],[0,2,4,5,7]]],
 KD_PN=[[[0,3],[0,3,6]],[[0,3,5],[1,3,5,7]],[[0,1,3,6],[0,3,5,6]],[[0,1,3,5,7],[0,3,4,5,7]]];
const KD_PH=[["拜师舞",1,1,[[0,4],[0,2,4]]],["鳄鱼摆尾",2,4,[[0,2,4,6],[0,3,6]]],["哈奴曼献戒",3,3,[[0,2,4,6],[0,1,4,6]]],["断象鼻",4,4,[[0,2,4,6,7],[0,3,4,6,7]]]];
const KD_ES=[.36,.33,.305,.285];/* an eighth, move by move: it picks up speed */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"迷你泰拳秀",song:null,go:"看节奏！",ask:"让谁带队？",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[18,40,62],win:"恐龙输给了七岁小孩！",ok:"观众起立鼓掌",lose:"整排都摔倒了，观众却很喜欢",outT:3.6,nofz:1,fd:9,fg:[.1,.06,.08],cut:i=>i+"_kid.webp",rv:["丹师傅",100],
 tw:[{id:"fast",n:"快手鼓",s:"全部加快"},{id:"dark",n:"舞台熄灯",s:"后半段看不见，用耳朵听"},{id:"new",n:"丹师傅的新招",s:"每一段的节奏都更古怪"}],
 say:{w:[["kati","丹师傅一路滚到青木瓜沙拉摊前面去了！"],["rin","恐龙又灭绝了一次"]],o:[["mali","前排的奶奶鼓掌鼓到假牙都掉了～"],["fah","珐睡着了一段，居然还在拍子上"]],l:[["ploy","有人迈错脚了。……好吧，是珀洛伊我"],["kati","一起摔倒，也算整齐呀！"]]},img:["bg_kidstage.webp","kid_balloons.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"丹师傅打手靶，剪纸就会飘过来<br>飘到金圈时 <b>点！</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"看节奏":"儿童节表演"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">嘿！</button>`);},
 start(){const S=this.st,pk=(p,n)=>{const a=Math.floor(Math.random()*p.length);let b=a;while(b===a)b=Math.floor(Math.random()*p.length);return [p[a],p[b]].sort((x,y)=>x.length-y.length);},fr=!S.tw&&!S.nr,f=this.is("fast")?.84:1;
  const ph=KD_PH.map((q,i)=>[q[0],q[1],q[2],fr?q[3]:this.is("new")?KD_PN[i]:pk(KD_PL[i])]);
  /* the timetable: a bar to count in, then listen / answer, listen / answer for each move */
  const B=[{t:0,e:KD_ES[0]*f,p:-1,s:0,a:0}];for(let p=0;p<4;p++)for(let q=0;q<4;q++){const l=B[B.length-1];B.push({t:l.t+l.e*8,e:KD_ES[p]*f,p,s:q>>1,a:q&1});}
  const Q=[];B.forEach((b,i)=>{if(b.p<0||b.a)return;const n=B[i+1];ph[b.p][3][b.s].forEach((s,j,L)=>Q.push({c:b.t+s*b.e,t:n.t+s*n.e,p:b.p,k:(b.p*2+j)%7,r:null,z:b.p===3&&b.s===1&&j===L.length-1}));});
  const l=B[B.length-1];Object.assign(S,{ph,B,Q,end:l.t+l.e*8+.35,e:-1,c:0,mv:0,oops:0,dx:0,dh:0,fly:[],bi:0});},
 touch(){this.key("0");},
 at(t){const B=this.st.B||[];let i=B.length-1;while(i>0&&t<B[i].t)i--;return B[i]?{i,...B[i],u:(t-B[i].t)/B[i].e}:{i:0,p:-1,s:0,a:0,e:.36,t:0,u:0};},
 key(){const S=this.st;S.dh=.12;fvPlay((D,t)=>{SV.tum(D,t,.5);SV.wood(D,t,.12,1);});let h=null,d=9;for(const n of S.Q){if(n.r)continue;const q=Math.abs(S.t-n.t);if(q<.24&&q<d){d=q;h=n;}}
  if(!h){S.mv=.16;return;}
  const q=d<.095?"p":"g";h.r=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.26;S.dx=.2;S.mp=h.p;S.fly.push({k:h.k,t:0,x:S.rx,y:S.ly});RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.rx+20,S.ly-46,q==="p"?(S.c>4?`准 ×${S.c}`:"完美！"):"好",q);RMK.burst(S,S.rx,S.ly,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);if(h.z)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,W=S.W,H=S.H;this.frame(dt);S.ly=H*(W>H*1.2?.3:.33);S.rx=W*(W>H*1.2?.24:.2);S.dxx=W*(W>H*1.2?.72:.84);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);for(const f of S.fly||[])f.t+=dt;S.fly=(S.fly||[]).filter(f=>f.t<.4);if(S.phase!=="play")return;
  const A=this.at(S.t),e=A.i*8+Math.floor(A.u);if(e!==S.e){S.e=e;const s=e%8,P=A.p>=0?S.ph[A.p]:null,hit=P&&!A.a&&P[3][A.s].includes(s),b=Math.max(0,A.i-1),c=KD_CH[b%8],m=KD_LD[b%8][s],E=A.e;
    fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.a?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*E*.9));}});
    if(hit)S.dh=.2;
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"三、二、一":A.a?"点回去！":P[0];if(P&&!A.a&&A.s===0){RMK.pop(this,W/2,H*.5,P[0]+"!","p big");RMK.sfx("rgcrowd");}RMU.H=0;}}
  /* one that went by: somebody stumbles, and it is funny; nothing is taken away */
  for(const n of S.Q)if(!n.r&&S.t-n.t>.24){n.r="m";S.N.m++;S.c=0;S.oops=.5;this.feed("m");}
  if(S.t>S.end)this.over();},
 last(){RMK.sfx("fvfft");RMK.sfx("fvgiant");},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidstage.webp",0,0,W,H,wide?.5:.56,.62))RMK.grad(x,0,0,W,H,"#8a5ab0","#3a2050");const gy=H*.9,kh=Math.min(H*.34,W*.44,230),pl=S.phase==="play",A=this.at(pl?S.t:0),P=(S.ph||KD_PH)[Math.max(0,S.mp||0)],o=S.phase==="out"||S.phase==="end"?S.phase==="end"?9:S.out:-1,bt=pl?Math.abs(Math.sin(A.u*1.5708)):0;
  const cx=wide?W*.4:W*.31,sp=wide?kh*.62:W*.15;
  if(!RMK.calm()&&pl)for(let i=0;i<4;i++){x.save();x.globalAlpha=.1+.06*(i===(S.e&3));x.fillStyle=["#ff7ab0","#ffd34d","#7ac0ff","#8fe08a"][i];const X=W*(.2+i*.2),sw=Math.sin(now/500+i)*W*.1;x.beginPath();x.moveTo(X-6,0);x.lineTo(X+6,0);x.lineTo(X+sw+W*.13,gy);x.lineTo(X+sw-W*.13,gy);x.fill();x.restore();}
  /* the big dinosaur */
  const dh=kh*(wide?1.5:1.32);let X=W*(wide?.72:.81)+(S.dx>0?Math.sin(S.dx*50)*6+8:0);
  if(o>=0){const u=fvE.cl(o/2.2);if(o<.25)fvS(x,"coach_dino_sheet.webp",4,0,X,gy,dh,{f:1});else if(o<2.2&&S.star){const q=(o-.25)/1.95,rx=X-Math.sin(q*3.14)*W*.62;fvSh(x,rx,gy,dh*.4);x.save();x.translate(rx,gy-dh*.3);x.rotate(-q*18.85);drawFrame(x,img("coach_dino_sheet.webp"),4,2,0,dh*.3,dh,false,1);x.restore();if(Math.random()<.6)S.P.push({x:rx,y:gy-6,vx:(Math.random()-.5)*60,vy:-40,g:60,l:.5,t:0,c:"#fff",s:7});}
   else{const c=S.star?Math.min(3,Math.floor((o-2.2)*5)):0;fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.star?5:0,S.star?c:Math.floor(now/300),X,gy,dh,{f:1});}}
  else{fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.dh>0&&pl&&!A.a?3:S.dx>0?1:0,S.dh>0&&!A.a?(S.dh>.1?2:1):Math.floor(now/260),X,gy-bt*5,dh,{f:1});}
  /* three children of the village behind, the leader in front */
  const act=S.mv>0,jump=act?Math.sin(S.mv/.26*3.14)*kh*.16:0,oh=o>=0&&S.star;
  for(let i=0;i<3;i++){const kx=cx+(i-1)*sp*1.25,bad=S.oops>0&&i===(S.N&&S.N.m||0)%3,r=bad?Math.sin(S.oops*24)*.5:0,row=oh?5:act?P[1]:0;fvSh(x,kx,gy-kh*.1,kh*.32);fvS(x,"ch_show_sheet.webp",row,i+(i>1?1:0),kx,gy-kh*.1-(bad?0:jump)-(oh?Math.abs(Math.sin(now/130+i))*18:bt*4),kh*.78,{r});}
  const ls=(S.lead||"kati")+"_kid_sheet.webp",lr=oh?5:act?P[2]:pl&&A.a?1:0;fvSh(x,cx,gy+4,kh*.4);fvS(x,ls,lr,act?(S.mv>.15?1:2):Math.floor(now/(oh?170:260)),cx,gy+4-jump*1.1-(oh?Math.abs(Math.sin(now/140))*16:0),kh*1.05,{});
  /* the lane: a wide band, a gold ring at the children's end, the notes gliding down to it */
  if(pl&&S.Q){const y=S.ly,rx=S.rx,dx=S.dxx,z=Math.min(58,W*.145),bh=z+22;fvR(x,0,y-bh/2-4,W,bh+8,"#0d0818");fvR(x,0,y-bh/2,W,bh,A.a?"#4a3a78":"#2f2350");fvR(x,0,y-bh/2,W,4,A.a?"#ffd34d":"#7a66b8");fvR(x,0,y+bh/2-4,W,4,A.a?"#ffd34d":"#7a66b8");
   const nr=S.Q.reduce((m,n)=>n.r?m:Math.min(m,Math.abs(n.t-S.t)),9),hot=nr<.095,R=z*.62+(hot?6:0)+bt*2;for(let i=0;i<16;i++){const a=i/16*6.283,s=hot?11:9;fvR(x,rx+Math.cos(a)*R-s/2-2,y+Math.sin(a)*R-s/2-2,s+4,s+4,"#0d0818");fvR(x,rx+Math.cos(a)*R-s/2,y+Math.sin(a)*R-s/2,s,s,hot?"#fff":"#ffd34d");}
   for(const n of S.Q){if(n.r&&n.r!=="m"||S.t<n.c||S.t>n.t+.5)continue;const u=(S.t-n.c)/(n.t-n.c),X2=dx+(rx-dx)*u,al=n.r==="m"?.35:this.is("dark")&&u>.55?Math.max(0,1-(u-.55)*7):1;if(al<=0)continue;const k=u<.06?.5+u*8:1;kdBal(x,n.k,X2,y+z*.5*k+(n.r==="m"?(S.t-n.t)*60:0),z*k,{a:al});}
   for(const f of S.fly){const u=f.t/.4;kdBal(x,f.k,f.x+(X-f.x)*u,f.y+(gy-dh*.6-f.y)*u-Math.sin(u*3.14)*40+z*.5,z*(1-u*.4),{r:u*9,ay:.5});}
   fvT(x,A.p<0?"剪纸会往这边飘来":A.a?"进圈就点！":"丹师傅正在打",W/2,y+bh/2+26,18,A.a?"#ffe9b0":"#e6dcff");
   if(A.p<0){const n=3-Math.min(2,Math.floor(A.u/2.67));fvT(x,String(n),W/2,H*.56,70,"#ffd34d");}
   if(this.is("dark")){x.save();x.fillStyle="rgba(8,4,18,.42)";x.fillRect(0,y+bh/2+36,W,H);x.restore();}}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"阿黛姨",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"暹罗暴龙",mali:"布万龙",rin:"暹罗龙",ploy:"金纳里似鸟龙",fah:"鹦鹉嘴龙"})[id]||"恐龙",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"自选恐龙服1套",pick:1,give:()=>({t:"可选1套恐龙服",img:"kati_dino.webp"})},{at:8,t:"✦20 和 ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 和 ฿2,000",nk:1};}},{at:13,t:"再得1套恐龙服",pick:1,give:()=>({t:"可再选1套恐龙服",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"全员恐龙服和SSR卡",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;L.twk=absWeek(G);return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"我要气球",s:"吹满白影",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"迷你泰拳秀",s:"听完再敲回去",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 /* Man, 30 Dec: "too short, too quick into the fantasy, some only say one line; the ending should move people and remind us of the child in all of us".
    So: a morning first, one clear rule (the light beside the lens: five real smiles at once), everybody talks and answers, and the last picture is about the manager. */
 scenes:{
  a:{n:"猜爷爷的相机",bg:"kidday",look:"train",steps:G=>[
   kdN("儿童节早上，诗里猜拳馆敞开大门，让全村的孩子进来玩。下午有泰拳表演，每人还能免费领一个气球。"),
   {n:"coach",t:"三十个孩子，一个师傅。……昨晚师傅一夜没睡着。"},
   kdA("kati","多好玩呀师傅！我都表演踢沙袋八遍了，孩子们还要看！"),
   kdA("ploy","八遍？那下午表演还有力气吗？……先喝水。"),
   kdA("mali","茉莉吹了二十个气球～ 爆了十九个。"),
   kdA("fah","剩下的那个，珐帮你看着，放心。"),
   kdN("砰。"),
   kdA("fah","……一个都不剩了。","surprised"),
   kdN("就在这时，琳从储藏室走出来，抱着一个积满灰尘的旧木箱。"),
   kdA("rin","经理，我进去找卷尺，发现了这个箱子。盖子上写着猜爷爷的名字。"),
   kdN("里面是一台旧胶片相机，还有一张小纸条。你一眼就认出了那笔迹，是你爷爷的字。"),
   kdA("rin","上面写着：“还剩两张底片，只能在儿童节用。”"),
   kdA("ploy","那要是别的日子用呢？","pout"),
   kdA("rin","下一行写着“别说我没提醒过你”","surprised"),
   {n:"coach",t:"这台相机……师傅还以为早就丢了。猜师傅宝贝得很，从来没告诉过别人，他为什么留着那两张底片。"},
   kdA("kati","那就来拍照吧！今天正好是儿童节，我们还没有一张儿童节的合照呢！"),
   kdA("mali","茉莉想拍～ 可以挂在食堂里。"),
   kdA("fah","拍就拍，不过珐要站边上，方便逃跑。"),
   kdA("kati","经理也过来一起站嘛！"),
   {choice:[{t:"“你们拍吧，我在这里看着就好。”",then:[kdA("mali","那下一张一起拍哦～ 说好了。")]},{t:"“我都长大了，不适合进儿童节的照片。”",then:[{n:"coach",t:"……这句话，师傅以前在这个拳馆里，听一个孩子说过。很久很久以前了。"}]}]},
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我来拍，我会用胶片相机。……再靠近一点。珐，你出框了。"},kdA("fah","珐是故意的呀。")]:[{n:"coach",t:"来，师傅来按。都挤一挤，挤一挤。"}]),
   kdN("五个人在擂台前排成一排，早晨的阳光正好。琳开始数：一……二……"),
   kdSh(),kdN("咔嚓",{show:[]}),
   kdN("一道白光照亮整个院子，接着粉红色的烟涌了上来，谁也看不见谁。"),
   {n:"coach",t:"咳、咳……人都在吗！报一下名字！"},
   kdN("没有人报名字，只有五声咳嗽……比应有的声音小得多。",{show:[]}),
   kdN("烟慢慢散开。五个姑娘原本站着的地方，变成了五个小女孩，只到腰那么高，大概七岁。"),
   kdIn("kati","哇！沙袋怎么变大了？……还是卡蒂变小了？"),
   kdIn("mali","经理……你今天怎么这么高呀？"),
   kdIn("rin","琳用柱子量过了，我们全都缩水了，只剩一百二十厘米。"),
   kdIn("ploy","大家冷静，我最大，我去给你们拿水。……谁来帮我拿一下，我够不到。"),
   kdIn("fah","身体好轻！看着，珐现在能爬上这根柱子了！"),
   {n:"coach",t:"别爬！经理，先抓住那一个！"},
   ...(fvIn(G,"pailin")?[kdN("这时派琳正好走进拳馆大门，手里拿着一本文件夹。她停下脚步，看着那个紫头发的孩子，看了很久。"),{n:"pailin",l:"casual",f:"sad",t:"……珀洛伊。"},kdK("ploy","派琳姐姐，你怎么变得这么高？","surprised"),{n:"pailin",l:"casual",t:"姐姐长大了。……过来，头发散了一边，姐姐给你重新编。"}]:[]),
   kdN("大家都还记得自己的事，可是心也回到了七岁。结果就是，五个人朝五个方向跑开了。"),
   kdK("rin","相机背面还有字！“想变回来，就在大家同时笑的时候拍第二张。必须是发自内心的笑。”"),
   kdK("kati","太简单了！大家笑！一、二、三，茄——子！"),
   kdN("镜头旁有五盏小灯，每一盏都是红的。"),
   kdK("rin","没过。相机知道我们是装的。"),
   {n:"coach",t:"只剩一张底片，可不能浪费。……那下午的表演怎么办？全村的孩子都等着呢！"},
   kdK("mali","表演可以由我们来呀。动作我全都记得，只是腿变短了。"),
   kdK("kati","对！气球也我们自己发！现在卡蒂知道小朋友喜欢哪种了！"),
   kdN("丹师傅沉默了一会儿，走进储藏室。再出来的时候，变成了一只冰箱那么大的充气恐龙。"),
   kdC("……这是师傅租来给孩子们惊喜的。谁敢笑，俯卧撑二十个。"),
   kdN("五个孩子哄堂大笑。镜头旁有三盏灯闪了闪绿光，又灭了。"),
   kdK("rin","看到了吗！刚才绿了三盏！只要五个人真的一起笑出来，就可以拍了！"),
   ...(kdTani(G)?[kdT("妾身也弄到一套，店家说租两套比较便宜。……别盯着看。"),kdK("fah","那只恐龙会飞！")]:[]),
   {choice:[{t:"“那今天就玩个痛快！”",then:[kdK("kati","耶！经理说的哦！不许反悔！")]},{t:"“今天谁想玩什么，都可以玩。”",then:[kdK("ploy","……每个人，吗","surprised"),kdK("ploy","先问清楚，免得你等下反悔。")]}]},
   kdN("所以今天只有一件事：在用掉最后一张底片之前，让五个七岁的孩子同时发自内心地笑出来。")]},
  b:{n:"第五盏灯",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("下午两点，阿黛姨在训练馆里铺好席子，让孩子们午睡。结果一个都没睡。"),
   kdK("rin","从早上到现在，绿灯亮过四次了，可是从来没有五盏一起亮过。"),
   kdK("kati","哪一盏不亮呀？"),
   kdK("rin","琳记下来了。从来没亮过的那盏，是茉莉的。"),
   kdN("大家都转头看向茉莉，那个从早上就一直在笑的人。"),
   kdK("mali","咦？我在笑呀，一直都在笑呢。"),
   kdK("ploy","她真的在笑啊，是相机坏了吧？"),
   kdN("茉莉低头看着垫子。嘴角还笑着，手指却把裙角拧得皱巴巴的。"),
   kdK("mali","我笑着的话，大人就不会那么累。所以我就先笑着……这样已经很久了。"),
   kdK("kati","那茉莉累不累？"),
   kdN("茉莉不说话了，好像第一次听到这个问题。"),
   {choice:[{t:"“今天是儿童节，不笑也可以。”",then:[kdN("茉莉想了很久，然后努力摆出她能做到的最臭的脸。"),kdK("mali","这样……没有人会生气吧？","pout"),kdK("kati","不生气！超可爱的！卡蒂也要做！","pout"),kdN("五个人互相摆了三秒臭脸，结果第一个笑出来的是茉莉。")]},{t:"对茉莉做一个鱼脸",then:[kdN("茉莉眨了两下眼，然后噗地笑出来，红汽水都从鼻子里喷出来了。"),kdK("mali","经理的脸好像虾虎鱼！")]}]},
   kdK("rin","亮了！茉莉那盏绿了！"),
   kdK("ploy","那只要同时就行了。为什么老是对不上？"),
   kdK("fah","因为大家各玩各的呀。珐爬屋顶，卡蒂踢沙袋，珀洛伊玩开店。"),
   kdK("ploy","不是过家家，是真的在卖。电风扇前面的位子，五泰铢。","pout"),
   kdK("kati","那我们一起玩同一个吧！来玩捉迷藏！"),
   kdN("整张垫子安静了一下。"),
   kdK("ploy","……我没玩过。捉迷藏，得有人来找才行。"),
   kdK("rin","琳一个人玩过。自己躲，自己找，每次都找得到。"),
   kdK("fah","珐以前躲过整整一个傍晚。……没有人来找。"),
   kdK("kati","那卡蒂来当鬼！我保证，把每个人都找到，谁都不会被忘记！"),
   kdN("卡蒂从一数到十的声音响彻训练馆（漏了七）。沙袋后面、擂台底下，还有恐龙肚子里，都传来咯咯的笑声。"),
   kdC("……谁在师傅的尾巴里？"),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"我可会躲了！……就是笑得太大声，第一个被找到。"}]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",f:"flustered",t:"我在放拳套的柜子里。对不起……打不开了。"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"……一开始就在这根柱子后面。没人发现。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",f:"pout",t:"I'm not hiding. 我只是坐在树后面而已。……别告诉卡蒂。"}]:[]),
   kdN("卡蒂一个一个地找到了她们。每个人被找到时，都笑得比躲着的时候更大声。连珀洛伊也是。"),
   kdK("ploy","你怎么找到的？我藏得可好了！"),
   kdK("kati","因为卡蒂是认真找的呀！"),
   kdK("rin","已经四盏了！还差一盏……是谁的？"),
   kdN("琳从本子里抬起头，扳着手指一个个数。最后一根手指，指向了她自己。"),
   kdK("rin","……是琳的。琳光顾着记了。"),
   kdK("mali","那下一局琳姐姐不用记了～ 我们帮你记着。"),
   kdK("rin","那要是忘了呢？"),
   kdK("fah","忘了就再玩一次嘛，简单得很。"),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我都替你拍下来了，十二张。……今天你可以不用记。"}]:[]),
   kdN("琳看着手里的本子很久，然后走过去，把它放在丹师傅的桌上。下午的阳光开始西斜，剩下的时间不多了。")]},
  c:{n:"最后一张胶片",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("傍晚六点，村里的孩子们各拿着一个气球陆续回家，只剩三个留下来帮忙收拾。院子慢慢安静下来。"),
   kdK("kati","今天过得好快……不能再玩一会儿吗？","sad"),
   kdK("rin","还有十分钟的阳光。天黑了就拍不出来了。"),
   kdN("五个人在擂台前排好，和早上同一个位置。丹师傅穿着恐龙装，站在相机后面。"),
   kdK("fah","拍了以后，我们就变回大人了，对吧？"),
   kdN("没有人回答。风吹着绑在擂台柱上的气球，轻轻碰在一起。"),
   kdK("kati","卡蒂七岁的时候，不敢跟任何人说话。……后来第一次打沙袋，声音特别响、特别好听，自己就笑出来了。"),
   kdK("kati","现在每天都在打，可是我忘了，以前光是听到那声响，就很开心了。"),
   kdK("ploy","我以前以为大人什么都不怕。长大了才知道……大人也怕，只是没有人可以说。"),
   kdK("rin","琳以前跟自己约好，长大后每天都要先吃冰淇淋再吃饭。……到现在，一次都没做过。"),
   kdK("mali","我一直希望有人能问一句：你累不累？……今天，有人问了。"),
   kdK("fah","珐只是想要有人找到我。今天，找到了。"),
   ...(fvIn(G,"pailin")?[kdN("派琳蹲下来，直到视线和珀洛伊一样高。"),{n:"pailin",l:"casual",f:"sad",t:"珀洛伊真正七岁的时候，姐姐只顾着训练。我只记得，总有个小女孩在后面追着我跑。"},kdK("ploy","我是在追呀，是姐姐跑得太快。"),{n:"pailin",l:"casual",t:"……姐姐现在跑得慢了。来，走在我旁边吧。"},kdN("一只小手伸过来，握住了派琳的小指，什么也没说。")]:[]),
   kdK("kati","那经理呢？七岁的时候想当什么？"),
   {choice:[{t:"“想当拳手。”",then:[kdK("kati","那也差不多啦！现在有整整五个拳手呢！")]},{t:"“想当恐龙。”",then:[kdK("fah","哇，已经被丹师傅抢走了。"),kdC("……回头借你穿。")]},{t:"“已经不记得了。”",nk:1,then:[kdK("mali","没关系～ 我觉得那个孩子还记得，只是在等有人来问。")]}]},
   kdN("拳馆屋顶上，只剩最后一线阳光。"),
   kdK("kati","那我们约好，长大以后，不许忘记今天！"),
   kdN("卡蒂伸出小指。另外四根也勾上来，缠成一团，谁也分不清哪根是谁的。"),
   kdC("准备……一……二……哎哟——！"),
   kdN("丹师傅被自己的尾巴绊倒，滚了三圈，正好停在孩子们面前。恐龙装里的气慢慢漏出来，拖了一声好长好长的响，最后“噗”地一下结束了。"),
   kdN("五个人同时笑了出来。没有人数拍子，也没有人刻意去笑。镜头旁的五盏灯，全都亮起了绿色。"),
   kdSh(),kdN("咔嚓",{cg:"ssr_kidday"}),
   kdN("粉红色的烟慢慢散去。这一次，拳套又合手了。",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"……回来了，又是原来的个子了。"},
   {n:"rin",f:"happy",l:"train",relook:1,t:"人都齐了。……真奇怪，我一页都没记，却全都记得。"},
   {n:"fah",f:"happy",l:"train",relook:1,t:"珐也记得！喂，谁想继续玩捉迷藏？"},
   {n:"ploy",f:"pout",l:"train",relook:1,t:"珐，我们都长大了——……谁当鬼？"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"茉莉先坐一会儿～ 今天累了。"},
   kdN("这是她第一次这么自然地说出“累”这个字。大家都挪了挪，让她坐在正中间。"),
   kdN("那天夜里，琳把底片冲洗出来，晾在厨房里。大家围在一起，看着画面慢慢变清楚。"),
   {n:"rin",f:"surprised",l:"train",t:"等一下。……后排有四个孩子。可是傍晚留下来的村里孩子，只有三个呀。"},
   {n:"kati",f:"surprised",l:"train",t:"笑得最开心的这个是谁？站在这里……这里，不就是经理站的位置吗？"},
   kdN("丹师傅拿起照片，凑近看了很久很久。",{cg:"ssr_kidday"}),
   {n:"coach",t:"有一年儿童节，猜师傅要拍合照，有个孩子死活不肯进镜头，抱着胳膊说：“我长大了，不拍。”……那年才七岁。"},
   {n:"coach",t:"猜师傅笑了，把最后两张底片收了起来。他说，总有一天，那孩子会自己想回来拍这张照。"},
   kdN("木箱底下还压着一张纸，早上谁都没有看见。"),
   kdN("“给我的孙辈：哪天当大人当累了，就回来陪这个孩子玩一会儿吧。那孩子哪儿也没去，一直在拳馆等着呢。——爷爷”"),
   kdN("厨房里好一会儿没有人说话。茉莉给你拉来一把椅子，然后在旁边坐下。"),
   {choice:[{t:"“……再让我看看那张照片。”",then:[{n:"kati",f:"happy",l:"train",t:"看吧，想看多久都行，我不急。"}]},{t:"“刚才是谁当鬼来着？我是说捉迷藏。”",then:[{n:"fah",f:"happy",l:"train",t:"你也要玩！！大家，经理也要玩！"},{n:"ploy",f:"happy",l:"train",t:"……那我数到一百吧，让你好好躲。"}]}]},
   kdN("那张照片挂在食堂的墙上。照片里有五个七岁的孩子、一只恐龙，还有另一个孩子，终于肯站进镜头里了。"),
   {n:"mali",f:"playful",l:"train",t:"话说……师傅的恐龙装，有我们的尺码吗～？"},
   {n:"coach",t:"……那家店说，租五套可以打折。"}]}}});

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
const CNL=fxGame("fxcny1",{name:"梅花桩上的狮子",song:"rm_lion",go:"咚咚锵！",end:1,need:[40,120,260],win:"旺！旺！旺！",ok:"尾巴还跟得上",lose:"头往左，尾往右",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["阿凤",480],
 tw:[{id:"sway",n:"摇晃的桩",s:"垫子左右晃，看准了再跳"},{id:"fuse",n:"尾巴着火",s:"在同一根桩上站太久，鞭炮就会炸！"},{id:"feast",n:"满街生菜",s:"每两根桩就有一棵可以咬"}],
 say:{w:[["fah","尾巴从不出错，错的是头"],["kati","每根桩都踩到了！我到现在还没喘气呢"]],o:[["fah","要拐弯先说一声嘛"],["kati","珐抱怨得比鼓还响。"]],l:[["kati","我数到三，珐只数到二。"],["fah","里面好黑，还有青木瓜沙拉味"]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
/* no clock (Man, 30 Dec): it goes on, faster and faster, until the lion has come down three times. From pole 15 the next pole sways, from pole 30 a fuse burns */
fvAdd(CNL,{
 tip:()=>"<b>按住</b>让弧线到达下一个垫子，再<b>松开</b><br>尾巴滑下去时，再点一下拉上来！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small>第 <b id="lnN">${S.i||0}</b></small><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>走了 ${this.st.i} 根</span>`;},
 ft(){return Math.max(1.35,2.5-this.st.i*.02);},
 sway(){return this.is("sway")||this.st.i>=15;},fuse(){return this.is("fuse")||this.st.i>=30;},
 /* every ten poles a word and more speed; every fifteen a heart back */
 mile(){const S=this.st,e=document.getElementById("lnN");if(e)e.textContent=S.i;const m=Math.floor(S.i/10);if(m>(S.ml||0)){S.ml=m;RMK.pop(this,S.W/2,S.H*.16,S.i>=30&&m===3?"鞭炮点着尾巴了！":m===2?"桩子开始晃了！":`${m*10} 根桩！又变快了`,"p big");RMK.sfx("lnroar");RMK.sfx("rgrush");}const h=Math.floor(S.i/15);if(h>(S.hl||0)){S.hl=h;this.heal();}},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">按住再松开</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0,ml:0,hl:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"拉上来了！","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"太近了！":"太远了！","m");return;}
  S.i++;this.addP();this.mile();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"尾巴滑了！","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`正中央 ×${S.c}`:"正中央！","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"狮子亮眼了！","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"抓住了！","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"咬到生菜！","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"飞膝越桩！","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.sway()&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*(this.is("sway")?.27:Math.min(.24,.1+(S.i-15)*.01));}
  if(this.fuse()&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>this.ft()){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"轰！尾巴焦了","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
  if(S.md==="ch"){S.u+=dt*(1.12+Math.min(1.5,S.i*.024)+Math.max(0,S.i-62)*.012);const v=S.u%2;S.p=v<1?v:2-v;S.tk-=dt;if(S.tk<=0){S.tk=.09;FXG.bs=S.p;RMK.sfx("lnhold");}if(S.hold==null)this.up();}
  else if(S.md==="fly"){S.u+=dt/((S.kn?.62:.4)*Math.max(.62,1-S.i*.008));const u=Math.min(1,S.u),f=S.fx;S.x=f.x0+(f.x1-f.x0)*u;S.y=f.y0+(f.y1-f.y0)*u-Math.sin(u*3.1416)*S.H*(S.kn?.24:.15);if(S.kn&&Math.random()<.8)S.P.push({x:S.lx-S.L*.3,y:S.y-S.L*.3,vx:-60,vy:30,g:0,l:.4,t:0,c:Math.random()<.5?"#ffd34d":"#ff5a3a",s:9});
   if(u>=1){if(S.kn){S.kn=0;S.i+=2;while(S.pl.length<S.i+5)this.addP();this.mile();S.fu=0;S.md="st";S.x=f.x1;S.y=f.y1;S.u=0;f.b.bl=1;this.add(6,"k");RMK.sfx("lnland");RMK.stop(this,60);RMK.burst(S,S.lx,S.y,30,["#ffd34d","#ff5a3a","#fff"],340,420,.8,8);RMK.punch(this,1.2);}else this.land();}}
  else if(S.md==="hang"){S.u+=dt/.95;if(S.u>=1.2){S.md="fall";S.u=0;S.back=1;RMK.sfx("lnslip");}}
  else if(S.md==="fall"){S.u+=dt/.55;S.y+=S.H*1.5*S.u*dt;if(S.u>=1){S.hold=null;if(this.hurt()){S.fin=1;return;}const p=S.pl[S.i];S.md="st";S.u=0;S.x=p.x;S.y=this.ptop(p);S.back=0;RMK.sfx("lnland");RMK.burst(S,S.lx,S.y,8,["#fff","#ffd34d"],140,300,.5,5);}}
  else S.y+=(this.ptop(S.pl[S.i])-S.y)*Math.min(1,dt*18);
  },
 last(){const S=this.st,W=S.W,H=S.H;S.md="st";S.y=this.ptop(S.pl[S.i]);S.x=S.pl[S.i].x;S.u=0;S.fy=S.y-H*.02;RMK.sfx("lnroar");if(S.star)S.cr=Array.from({length:9},(_,i)=>({t:.25+i*.27,x:W*(.1+Math.random()*.8),y:H*(.12+Math.random()*.4)}));},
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
  const gl=S.glow||S.fv>0;if(S.fu>0&&this.fuse()){const u=1-S.fu/this.ft(),fx=X-L*.46,fy=S.y+4,n=9;for(let i=0;i<n;i++){const on=i/n<u;if(on){fvR(x,fx-6,fy+i*13,12,12,"#0d0818");fvR(x,fx-4,fy+i*13+2,8,8,i%2?"#ff5a3a":"#c8241a");}}const sy=fy+u*n*13;for(let i=0;i<5;i++)fvR(x,fx-4+(Math.random()-.5)*22,sy-4+(Math.random()-.5)*18,7,7,["#fff","#ffd34d","#ff9a4a"][i%3]);if(u<.35)fvT(x,"!",fx,fy-10,30,"#ff5a3a");}
  if(gl){x.save();x.globalAlpha=.22+.08*Math.sin(now/90);x.fillStyle="#ffd34d";for(let i=0;i<10;i++){const a=i/10*6.283+now/700,R=L*.62+Math.sin(now/140+i)*8;x.fillRect(X+Math.cos(a)*R-6,Y-L*.45+Math.sin(a)*R*.8-6,12,12);}x.restore();}
  fvI(x,"lion_sheet.webp",c,r,X,Y,L*1.18,{ay:.955,r:rot});
  if(S.glow){const ex=X+L*.36,ey=Y-L*.78;if(Math.floor(now/140)%2)for(const [dx,dy,w,h] of [[-14,-2,28,4],[-2,-14,4,28]])fvR(x,ex+dx,ey+dy,w,h,"#fff8d0");}
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"点！":"尾巴…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"旺",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"春节表演赛",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>谁来和阿凤打？</h2><p class="center meta">表演赛 2 回合 · 不计战绩，不增加疲劳</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin").map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${fvPic(f.id,"cny")}" alt=""><b>${esc(f.name)}</b><small>${f.injury?"养伤中":`战力 ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
/* L.hl: how often she has lost; she trains in between */
function cnHong(id,fx){const f=G.F[id];if(!f)return;const lv=Math.min(6,(fevOf(G,"cny")||{}).hl||0),t=clamp(ovr(f.a)-.6+lv*.35,4,22),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"阿凤",full:"阿凤（青凤舞狮团）",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"梅花桩踢",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[[id,old||null]];f.__ladFx=fx||null;f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;delete f.__ladFx;if(w==="A")L0.hl=(L0.hl||0)+1;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"阿凤",img:"hong"+(s?"_smile":""),t});const W=[["这样的腿要是来我们团，我让你上最高的桩","阿凤抛来一个橘子"],["又输了……好，明年我又有理由来了","阿凤笑得比鼓还响"]],E=[["你的拳脚有劲，但脚步还沉。上桩练练再来","阿凤递来一个橘子，又指了指梅花桩"],["这次算我赢，下次可不一定。我看得出来，你开始读懂我的节奏了","明明赢了，阿凤还是重新系了鞋带"]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)}赢了！整条街的狮鼓都响了起来`:w==="D"?"裁判同时举起两人的手，鞭炮刚好响起":"阿凤赢了，但观众为两边都鼓了掌"},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
/* fest_gang.js: the envelope before the bout */

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"阿凤",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · 每人 ฿${per.toLocaleString()} (共 ฿${(per*n).toLocaleString()} · 士气 +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["普通红包",[cnN("红包薄薄的，但大家都用双手接过"),cnG("ploy","两百……我要裱起来","happy"),cnC("师傅的是空的，里面有张纸条：“先欠着”")]]),go(1000,9,["金边红包",[cnN("五个红包同时撕开，然后安静了一秒"),cnG("kati","我要一直留着不花！……花一半也行吧"),cnG("mali","茉莉已经全拿去买零食分给大家了～")]]),go(3000,14,["金龙红包",[cnN("红包厚得能自己立在桌上。珀洛伊拿起来掂了掂，又慢慢放下"),cnG("ploy","经理……先坐下，我们得谈谈账本","pout"),cnG("rin","不过今晚不谈，今晚先吃饭")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"红唐装",mali:"青花瓷",rin:"翠竹青玉",ploy:"紫旗袍",fah:"金狮功夫装",prod_B:"墨绿莲花旗袍",pailin:"宝蓝仙鹤上衣"})[id]||"春节",two:["prod_B","pailin"],
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),...(fvIn(G,"prod_B")?[{f:"baiyok_cny_sheet.webp"}]:[]),...(fvIn(G,"pailin")?[{f:"pailin_cny_sheet.webp"}]:[]),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"自选春节服装1套",pick:1,give:()=>({t:""})},{at:8,t:"✦20 和 ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 和 ฿5,000",nk:1};}},{at:13,t:"SR狮子卡",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"再得1套服装和 ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"全员服装和SSR卡",give:(G,L)=>{fvDress(G,L,THAI_IDS);/* theirs wait in the cabinet if they have not moved in yet; only shown once they have */const T=["prod_B","pailin"].filter(id=>!L.dress[id]);T.forEach(id=>L.dress[id]=1);L.pick=0;L.tani=1;L.twk=absWeek(G);return [fvCardGive(G,"fev_cny"),...T.filter(id=>fvIn(G,id)).map(id=>({t:`${NM(id)} · ${FXG.E.cny.fitn(id)}`,img:fvPic(id,"cny")}))];}}],
 acts:[{id:"lion",n:"桩上狮子",s:"能走几根桩？",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"和阿凤打表演赛",s:"输了会变得更强再来",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}},{id:"gang",n:"大战头盔帮，夺回大鼓",s:"3 人小队 · 5 关",img:"npc_gang_group.webp",pos:"50% 4%",lock:(G,L)=>L.seen.b?"":"★ 8 开放",open:cb=>ggOpen(cb)}],
 scenes:{
  a:{n:"没有尾巴的狮子",bg:"cnypoles",look:"train",steps:G=>[
   cnN("春节前十天，河边的街道两旁挂满了红灯笼。今年市场邀请诗里猜拳馆来帮忙。"),
   cnTr("rin","根据行程，那天晚上有梅花桩舞狮。桩高两米半，一共九根。"),
   cnTr("kati","舞狮！我想看！是哪个团来表演呀？"),
   cnN("街头传来鼓声，一只狮子走来，停在大家面前。前半截威风凛凛，后半截拖在地上。"),
   cnTr("fah","这只狮子没有尾巴","surprised"),
   cnN("舞狮头的人摘下狮头，是个神情坚毅的女人。她鞠了一躬。"),
   cnH("我叫阿凤，是凤凰狮团的团长。让你们看到这副样子，不好意思。"),
   cnH("我的狮尾昨天辞职去卖奶茶了。现在整个团，只剩我一个人。"),
   cnTr("mali","就你一个人……那活动那晚怎么办？","sad"),
   cnH("一只狮子要两个人。狮头是眼睛，狮尾是腿。没有狮尾，就只能取消。"),
   cnTr("ploy","取消了的话，你们团怎么办？"),
   cnH("那就关了。……这个团是我阿公创立的，六十年了。我大概就是最后一个了。"),
   cnN("没有人说话，只有灯笼轻轻碰在一起的声音。"),
   cnTr("kati","我来帮忙！让我当狮头吧，我很会跳的！"),
   cnH("你来当狮头，我就能去打鼓了。……可是狮尾呢？谁来当？"),
   cnN("大家慢慢地转过头，看向珐。"),
   cnTr("fah","看什么看，珐才不当任何人的屁股。","pout"),
   cnTr("rin","狮尾要腿力强、平衡好，还要能举起前面的人。拳馆里三样都符合的，只有一个。"),
   cnTr("fah","……夸我也没用。","flustered"),
   cnTr("kati","珐～ 来当我的尾巴嘛！后面要是换成别人，我不敢跳。"),
   cnN("珐沉默了三秒。对珐来说，这已经很久了。"),
   cnTr("fah","……就今年一次哦。"),
   cnN("五分钟后，狮头拐向橘子摊，狮尾拐向年糕摊。狮子越拉越长，布都绷紧了。",{cg:"ssr_cny_lion"}),
   cnTr("rin","长度增加了六十厘米","surprised"),
   cnTr("ploy","布钱谁出？","angry"),
   cnH("……我开始明白前一个人为什么跑去卖奶茶了。"),
   {n:"coach",t:"听起来跟泰拳一样嘛。眼睛看到了，腿也得一起跟上。"},
   cnH("相同的是，一走神就会倒。……好，到活动那天为止，我每天傍晚来教你们。",1),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"你走了九步，然后甩了两次头。……我看一遍就记住了，等下把动作画给卡蒂。"}]:[]),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"从两米半摔下来，会痛，但不会死。我算过了。……我去找垫子，把整条街都铺满。"},cnTr("ploy","都算完了还在担心啊，姐姐。")]:[]),
   cnH("有谁想跟我过过招，随时欢迎。我已经很久没有真正跟人打过了。"),
   {choice:[{t:"“这活儿我们馆接了。”",then:[cnH("谢谢。……报酬是两箱橘子，我只有这些了。",1),cnTr("mali","橘子好吃～ 茉莉代表拳馆收下了。")]},{t:"“先让我看看合约。”",nk:1,then:[cnTr("ploy","说得对。"),cnH("合同只有一条：谁掉下来，都由我负责。",1),cnTr("ploy","……比想的好")]}]},
   cnN("那天晚上，九根梅花桩立在了拳馆院子中央。卡蒂爬上第一根站着，珐爬上第二根躺着。")]},
  b:{n:"鼓去哪儿了",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("离活动还有三天。练习结束后，卡蒂坐在最高的桩上晃着腿，珐像猫一样趴在旁边那根上。"),
   cnTr("kati","珐，你不是说不当任何人的尾巴吗？结果每天练习都来了嘛。"),
   cnTr("fah","里面很黑，什么都看不见，只听得到鼓声，还有卡蒂的呼吸声。"),
   cnTr("fah","一开始珐不喜欢，不知道要往哪里走，只能相信前面的人。"),
   cnTr("kati","那现在呢？"),
   cnTr("fah","卡蒂要跳之前，会先屏一下气，每次都是。所以珐才跟得上。"),
   cnTr("kati","真的吗！我自己都没发现！……等等，那比赛的时候，对手不也会知道吗！","surprised"),
   cnTr("fah","那当然了，你也去重新练练呼吸吧。"),
   cnH("我当了十年狮头，从来没有哪个狮尾告诉过我，我是怎么呼吸的。",1),
   cnH("你们两个，已经准备好了。",1),
   cnN("就在这时，市场门口传来摩托车的声音。阿黛姨气喘吁吁地跑了进来。"),
   {n:"npc",who:"阿黛姨",t:"糟了糟了！头盔帮把阿凤的鼓整个搬走了！"},
   cnH("鼓……是阿公的那面鼓吗？"),
   cnN("阿凤没有哭，只是站着不动，两只手里还握着鼓槌。"),
   {n:"npc",who:"金盔老大",t:"想要回去？大过年的，总得交点噪音费吧！老子在街尾等着！"},
   cnTr("ploy","噪音费？……行，我用拳头付。","angry"),
   {n:"coach",t:"他们在街上设了五道关。想拿到鼓，就得全部打倒。"},
   cnTr("rin","一个人肯定不行。要组队去，轮流上场。"),
   {n:"npc",who:"阿黛姨",t:"把阿姨的红包带上，每一包都装了好东西。过一关，就拆一包啊，孩子！"},
   cnH("……你们不用为我做到这个地步的。"),
   cnTr("fah","没有鼓的狮子，不过是一块布。珐可不是来给一块布当尾巴的。"),
   cnTr("kati","走，去把阿公的鼓抢回来！"),
   {choice:[{t:"“整个拳馆一起去。”",then:[cnN("阿凤低下头，把鼓槌摆正，花的时间比平时久。"),cnH("……谢谢",1)]},{t:"“报酬涨到三箱橘子了。”",then:[cnN("阿凤眼睛还红着，却笑了出来。"),cnH("四箱也行！",1)]}]}]},
  g0:{n:"第一关",hid:1,bg:"cnypoles",look:"train",steps:G=>[
   {n:"npc",who:"金盔老大",t:"还真来了！喂，谁去招呼一下客人！"},
   {n:"coach",t:"听好了，一个一个上。下来休息的人会恢复体力。风格要是接得上，一上场就能先来一记换手重击。"}]},
  g1:{n:"阿公的鼓",bg:"cnypoles",look:"train",steps:G=>[
   cnN("金盔老大瘫坐在鼓旁边，头盔歪到了一边。"),
   {n:"npc",who:"金盔老大",t:"拿走拿走！重得要命，又不会敲，老子腰疼了两天了！"},
   cnN("阿凤慢慢抚过鼓面，然后轻轻敲了一下。声音传遍了整条街。"),
   cnH("阿公说过，这面鼓不是敲给观众听的，是要让狮子里面的人知道，外面还有人陪着。"),
   cnTr("fah","……那天晚上你可要敲大声点，里面很黑的。"),
   cnTr("kati","我和珐每一步都会听见的！"),
   cnH("嗯，我会一直敲到手断掉为止。",1),
   cnTr("mali","别敲坏了呀～ 明年谁来打呢？"),
   cnN("听到“明年”两个字，阿凤愣了一下，然后笑了。")]},
  c:{n:"团圆饭桌",at:24,bg:"cnypoles",look:"cny",steps:G=>[
   cnN("春节之夜，河边的街上挤得看不见地面。九根梅花桩一字排开，立在上百盏红灯笼下。"),
   cnH("不管发生什么，听我的鼓声。我就在这里。"),
   cnG("kati","珐，准备好了吗？"),
   cnG("fah","不用问，你呼吸就行。"),
   cnN("第一根，第三根，第五根……两个人变成了一只狮子，再也没有人看得出中间的接缝。",{show:[]}),
   cnN("最后一根桩最远。鼓声停了，整条街安静下来。卡蒂屏住呼吸，珐就知道了。"),
   cnN("珐把卡蒂高高举起，狮子在灯笼的光里直起身来，稳稳咬住了桩顶的红包。",{cg:"ssr_cny_lion"}),
   {fx:()=>{RMK.sfx("lncrack");setTimeout(()=>RMK.sfx("lncrack"),260);setTimeout(()=>RMK.sfx("lnroar"),420);}},
   cnN("有那么一秒，什么声音都没有。接着，整条街的鞭炮同时响了起来。"),
   cnG("kati","珐！刚才我在空中飘了好久好久！"),
   cnG("fah","重死了……不过，挺好的。"),
   cnN("阿凤放下鼓槌，两只手都在抖。她向两人鞠了一躬，比第一次见面时鞠得更低。"),
   cnH("六十年了……阿公大概从没见过哪只狮子吵架吵得这么凶，还能走到最后一根桩。",1),
   cnG("fah","明年珐当狮头哦"),
   cnG("kati","好！那我当尾巴，我会跟珐往同一个方向走……大部分时候。"),
   cnN("活动结束后，拳馆早早关了门。大家把所有的桌子拖来，拼成一张长桌。椅子不够，就拿训练垫来坐。",{bg:"cnytable",show:[]}),
   cnC("今晚只有一条规矩：不许提体重"),
   cnG("rin","我列了吉祥菜的清单。鱼代表年年有余，面条代表长寿。"),
   cnG("ploy","那这三盘脆皮猪肉是什么寓意？"),
   cnG("rin","意思是卡蒂点的"),
   cnH("那我先走了。今晚是一家人团圆的日子，不打扰你们。"),
   cnG("mali","那阿凤姐要去哪里吃饭呢？"),
   cnH("在车里吃泡面。都六年了，习惯了。",1),
   cnN("没有人说话。珐拖来一块训练垫，放在自己旁边，轻轻拍了两下。"),
   cnG("fah","不知道该跟谁吃饭的人，就坐这一块。珐早就坐过了，挺不错的。"),
   cnN("阿凤站了很久，然后脱掉鞋子，走进来坐下。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"cny",t:"刚才爸爸打电话来，问我今晚跟谁吃饭。我说……在家里吃。"},cnG("ploy","……姐姐你是这么回答的？","flustered"),{n:"pailin",l:"cny",t:"珀洛伊就在这里啊，不然要我怎么说？"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"cny",t:"以前在老拳馆，每顿饭都有人替我盛。今晚我可以自己选……每样看起来都好吃，我选不出来。"},cnG("mali","那就每样都拿一点点嘛～")]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",t:"我带了青辣椒酱来。不知道跟年糕搭不搭……"}]:[]),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"我就喜欢这种长桌！吃饭嘛，人越多越香！"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"……那条鱼，我片的。香。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",t:"今晚关机，不直播，No filter. ……那块脆皮猪肉可以给我吗？"}]:[]),
   ...(kdTani(G)?[cnT("妾身也坐。不是饿了，是香火味把我唤来的"),cnG("mali","要吃年糕吗～ 是用芭蕉叶包的哦"),cnT("……芭蕉叶。你们可知道，那是妾身的亲戚")]:[]),
   cnN("到了发红包的时间，所有人同时看向同一个方向，比跳桩时还整齐",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"再发一次今年的红包（心意）",then:[cnN("大家都还记得今年的红包")]}]:[...cnEnv(G),{t:"改送祝福语 · 免费",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("大家都体谅地慢慢点头，珀洛伊体谅得最少"),cnG("kati","那我也回祝一句！祝经理明年之前发大财！")]}];}},
   cnH("这是我的，送给整个拳馆。……是我们团的牌子，昨晚我又刻了几笔。",1),
   cnN("还是阿公那块旧木牌，上面多刻了名字：狮头，卡蒂；狮尾，珐；鼓，阿凤。接着是拳馆里每一个人的名字，刻满了整块板。"),
   cnG("fah","……尾巴也有名字，字跟狮头的一样大。","flustered"),
   cnH("我以为自己是最后一个团员。其实，只是还没找到剩下的人而已。"),
   cnC("明年再来啊。桩子不用搬回去了，就放在这儿。"),
   cnN("河边响起了最后一串鞭炮。狮子躺在长桌旁边，有头也有尾，就像今晚的每一个人。")]}}});

/* ================= Chinese New Year: the drum — five of the helmet gang in a row =================
   Man, 30 Dec: "a run against the helmet gang, played like the tag-team battle, mixed with a random power from three red envelopes, roguelite style".
   Three of the camp against five helmets. One round of real Muay Thai each time, then another girl can take over: health carries over on both sides,
   whoever sits out gets some back, and a girl whose style answers the last one's opens with a "tag" (the marks of raid.js). After every helmet three envelopes: take one.
   It works for whoever is in the camp: Baiyok, Pailin and the regional champions can be sent too. Nothing goes into anybody's record. */
TIER.evgang={name:"头盔帮关卡",win:0,lose:0,rep:0,off:1};TIER_BG.evgang="bg_fair_fest.webp";
/* k = the rung of evGang (quest.js), h = extra health, up = stats on top of the team's */
const GG_FOE=[
 {k:2,n:"黑夹克",img:"npc_gang2.webp",h:-20,up:-0.5,say:"过路费，一人一拳！"},
 {k:4,n:"黑红安全帽帮的副帮主",img:"npc_gang3.webp",h:0,up:0.7,say:"来三个，抬回去三个！"},
 {k:6,n:"银色安全帽帮的老大",img:"npc_gang_silver.webp",h:10,up:1.6,say:"这条街归我管"},
 {k:7,n:"金黑安全帽的左右手",img:"npc_gang_goldblack.webp",h:20,up:2.5,say:"鼓就在我身后，有本事就过来"},
 {k:8,n:"金盔老大",img:"npc_gang_boss.webp",h:40,up:3.5,say:"不就一面鼓吗，至于这么认真？！"}];
/* the envelopes: r 0 red, 1 gold, 2 dragon; ic = a cell of cny_items */
const W4X=(p,k,n,e)=>({dmg:{punch:p||0,kick:k||0,knee:n||0,elbow:e||0}});
const GG_B={
 punch:{r:0,n:"鞭炮拳",d:"拳击增强 15%",ic:[1,2],fx:W4X(.15)},
 kick:{r:0,n:"扫街腿",d:"踢技增强 15%",ic:[1,2],fx:W4X(0,.15)},
 inside:{r:0,n:"圆桌近身战",d:"膝击和肘击增强 20%",ic:[1,2],fx:W4X(0,0,.2,.2)},
 orange:{r:0,n:"四个橘子",d:"全员恢复 25% 体力",ic:[0,2],now:S=>S.team.forEach(id=>{if(S.hp[id]>0)S.hp[id]=Math.min(1,S.hp[id]+.25);})},
 feet:{r:0,n:"狮子步",d:"闪避更强",ic:[1,3],fx:{evade:.04}},
 tea:{r:1,n:"一大壶热茶",d:"休息的人恢复量翻倍",ic:[2,3],one:1},
 open:{r:1,n:"鞭炮开路",d:"之后的对手开场体力减少 15%",ic:[1,2],one:1},
 tag:{r:1,n:"狮子接力",d:"换手攻击威力翻倍",ic:[3,3],one:1},
 luck:{r:1,n:"好运随身",d:"所有攻击增强 10%",ic:[3,2],fx:W4X(.1,.1,.1,.1)},
 mask:{r:1,n:"笑脸面具",d:"受到的伤害减少 15%",ic:[2,3],one:1},
 rise:{r:2,n:"唤醒神龙",d:"倒下的人以一半体力站起来",ic:[3,2],need:S=>S.team.some(id=>!(S.hp[id]>0)),now:S=>{const s=S.team.find(id=>!(S.hp[id]>0));if(s)S.hp[s]=.5;}},
 dragon:{r:2,n:"神龙衔珠",d:"所有攻击增强 20%",ic:[3,3],fx:W4X(.2,.2,.2,.2)},
 fire:{r:2,n:"龙之吐息",d:"立刻重创下一个对手 35%",ic:[3,3],now:S=>{S.burn=.35;}}};
let GG_HARD=1;
const ggL=()=>fevOf(G,"cny"),ggS=()=>{const L=ggL();return L&&L.gg||null;};
const ggCan=G=>roster(G).filter(f=>f&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id)));
const ggPic=id=>{const k=typeof festArt==="function"&&festArt(id,"cny");return ASSET+(k?k+".webp":id==="prod_B"?"npc_baiyok_white_happy.webp":`${id}_fight_happy.webp`);};
const ggIc=(q,w)=>`<i class="ggi" style="--w:${w}px;background:url(${ASSET}cny_items.webp) ${q[0]/3*100}% ${q[1]/3*100}%/400% 400%"></i>`;
const ggFx=(S,id)=>{const o={dmg:{},evade:0,prep:0};const add=f=>{if(!f)return;for(const w in f.dmg||{})o.dmg[w]=(o.dmg[w]||0)+f.dmg[w];o.evade+=f.evade||0;o.prep+=f.prep||0;for(const k of ["ctr","ctrDmg","mor"])if(f[k])o[k]=(o[k]||0)+f[k];if(f.hit)o.hit=Object.assign(o.hit||{},f.hit);};S.bo.forEach(k=>add(GG_B[k].fx));const R=ggTag(S,id);if(R)add(R.fx);return o;};
const ggTag=(S,id)=>S.last&&S.last!==id&&G.F[id]?rdReact(S.mark,fightStyle(G.F[id])):null;
let GG_CB=null;
function ggOpen(cb){GG_CB=cb;/* the page was closed in the middle of a bout: that bout starts over */const S=ggS();if(S&&!UI.fight)S.busy=0;UI.modal={type:"fevgang"};render();}
function ggStart(team){const L=ggL();L.gg={team,hp:Object.fromEntries(team.map(id=>[id,1])),k:0,fhp:1,mark:null,last:null,bo:[],pick:null,done:null,n:0,seed:Math.floor(Math.random()*1e9)};evTrack("fest_game",{k:"cny",a:"gang",g:"gang",team:team.join()});ggNext(L.gg);save();render();}
function ggNext(S){S.fhp=1;if(S.bo.includes("open"))S.fhp-=.15;if(S.burn){S.fhp-=S.burn;S.burn=0;}S.fhp=Math.max(.12,S.fhp);}
function ggBout(id,live){const L=ggL(),S=ggS();if(!S||S.done||S.pick||S.busy||!(S.hp[id]>0))return;const f=G.F[id];if(!f)return;const D=GG_FOE[S.k];
 ladClean(G);const avg=S.team.reduce((n,x)=>n+ovr(G.F[x].a),0)/S.team.length,ref={a:{},lvl:f.lvl||1};for(const [x] of ATTRS)ref.a[x]=avg;
 const gid=evGang(G,D.k,ref),o=G.F[gid];delete G.F[gid];o.id="q_lad_gang";G.F[o.id]=o;/* as strong as the team itself plus the rung */const sh=avg+D.up*Math.max(1,Math.pow(avg/15,2.4))-ovr(o.a);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+sh,3,36);o.hpX=D.h;
 const R=ggTag(S,id);if(R){const b=.16*(S.bo.includes("tag")?2:1);S.fhp=Math.max(.05,S.fhp-b);S.tg=(S.tg||0)+1;S.note=`⚡ ${R.n}`;}else S.note="";
 f.__ladHp=S.hp[id];o.__ladHp=S.fhp;f.__ladFx=ggFx(S,id);/* a street fight: everything lands harder on both sides, so a helmet lasts two or three rounds */for(const w of ["punch","kick","knee","elbow"])f.__ladFx.dmg[w]=(f.__ladFx.dmg[w]||0)+GG_HARD;f.__ladSta=S.last===id?10:0;{const m=GG_HARD-(S.bo.includes("mask")?.2:0);o.__ladFx={dmg:{punch:m,kick:m,knee:m,elbow:m}};}
 const of=f.outfit,ft=f.fatigue,has=typeof festArt==="function"&&festArt(id,"cny");L.of=[[id,of||null]];if(has)f.outfit="cny";S.busy=1;S.last=id;const M=RD_MARK[fightStyle(f)];S.mark=M?M.k:null;S.n++;
 const after=F=>{S.busy=0;f.outfit=of;f.fatigue=ft;delete L.of;LAD_BG=null;const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):S.hp[id],foe=F?clamp(F.B.hp/(F.B.hp0||100),0,1):S.fhp,ko=ladKO(F)&&ladWin(F);
  S.hp[id]=ko==="B"||F&&F.A.hp<=0?0:mine;S.fhp=ko==="A"||F&&F.B.hp<=0?0:foe;const rest=S.bo.includes("tea")?.2:.1;for(const x of S.team)if(x!==id&&S.hp[x]>0)S.hp[x]=Math.min(1,S.hp[x]+rest);
  if(S.fhp<=0){S.k++;S.kills=S.k;if(S.k>=GG_FOE.length)ggEnd("win");else{S.pick=ggDeal(S);AU.sfx&&AU.sfx("gift");}}else if(!S.team.some(x=>S.hp[x]>0))ggEnd("lose");
  ladClean(G);save();UI.modal={type:"fevgang"};render();};
 if(live)UI.modal=null;LAD_BG="bg_fair_fest.webp";
 try{ladBout(id,o.id,1,!!live,"evgang",after);}catch(e){console.error("fest gang",e);S.busy=0;f.outfit=of;delete L.of;LAD_BG=null;ladClean(G);render();}}
function ggDeal(S){const r=mulberry32(S.seed+S.k*977+S.n*31),keys=Object.keys(GG_B).filter(k=>!(GG_B[k].one&&S.bo.includes(k))&&!(GG_B[k].need&&!GG_B[k].need(S))),out=[];
 while(out.length<3){const x=r(),t=S.k>=3?[.45,.85]:[.62,.93],q=x<t[0]?0:x<t[1]?1:2,P=keys.filter(k=>GG_B[k].r===q&&!out.includes(k)),Z=P.length?P:keys.filter(k=>!out.includes(k));out.push(Z[Math.floor(r()*Z.length)]);}
 /* somebody is down: the envelope that wakes her is always one of the three */if(GG_B.rise.need(S)&&!out.includes("rise"))out[Math.floor(r()*3)]="rise";return out;}
function ggEnd(w){const S=ggS();S.done=w;evTrack("fest_game_end",{k:"cny",a:"gang",g:"gang",kills:S.k,star:ggStar(S),rounds:S.n,tags:S.tg||0,powers:S.bo.join(),win:w==="win"?1:0});try{AU.sfx&&AU.sfx(w==="win"?"win":"lose");}catch(e){}}
const ggStar=S=>S.k>=5?3:S.k>=3?2:S.k>=1?1:0;
/* ---------- the window: one decision on it at a time ---------- */
UPG_MODAL.fevgang=()=>{const S=ggS();
 if(!S||S.over){const C=ggCan(G),P=(UI.ggPick||[]).filter(id=>C.some(f=>f.id===id)),sel=P.length?P:C.slice().sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3).map(f=>f.id);UI.ggPick=sel;
  return `<h2>派谁去夺回大鼓？</h2><p class="center meta">选 3 人轮流上场，打倒 5 个头盔</p><div class="fvp ggp${C.length>6?" q":""}">${C.map(f=>`<button class="${sel.includes(f.id)?"on":""}" data-act="ggpick" data-v="${f.id}" aria-pressed="${sel.includes(f.id)}"><i style="background-image:url(${ggPic(f.id)})"></i><b>${esc(f.name)}</b><small>${esc(FSTYLE[fightStyle(f)]||"")}</small></button>`).join("")}</div><div class="mfoot"><button class="btn" data-act="fevback" data-v="cny">以后再说</button><button class="btn primary" data-act="gggo" ${sel.length?"":"disabled"}>出发！ ▸</button></div>`;}
 const D=GG_FOE[Math.min(S.k,4)],pips=`<div class="ggk">${GG_FOE.map((_,i)=>`<i class="${i<S.k?"d":i===S.k&&!S.done?"n":""}"></i>`).join("")}</div>`,bag=S.bo.length?`<div class="ggb">${S.bo.map(k=>`<button data-act="ggtell" data-v="${k}" aria-label="${GG_B[k].n}">${ggIc([GG_B[k].r,1],30)}</button>`).join("")}</div>`:"";
 if(S.done)return `<div class="fvg"><h2>${S.done==="win"?"鼓夺回来了！":`闯过 ${S.k} 关`}</h2>${pips}${RMK.stars(ggStar(S))}<p>${S.done==="win"?`用 ${S.n} 回合 · 换手 ${S.tg||0} 次`:"休息一下再来，每次的红包都不一样"}</p></div><div class="mfoot"><button class="btn primary" data-act="ggend">继续 ▸</button></div>`;
 if(S.pick)return `<h2>拆红包！</h2>${pips}<p class="center meta">选 1 个，效果持续到最后</p><div class="gge">${S.pick.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="ggtake" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>${bag}`;
 return `${pips}<div class="ggf"><img src="${ASSET}${D.img}" alt=""><div><small>关卡 ${S.k+1}/5</small><h2>${D.n}</h2><p>“${D.say}”</p><div class="gghp f"><u style="width:${Math.round(S.fhp*100)}%"></u></div></div></div>${bag}
  <p class="center"><b>点选上场的人</b></p><div class="ggt">${S.team.map(id=>{const h=S.hp[id]||0,R=h>0&&ggTag(S,id);return `<button class="${R?"tag":""}" data-act="ggfight" data-v="${id}" ${h>0?"":"disabled"}><img src="${ggPic(id)}" alt=""><b>${NM(id)}</b><div class="gghp"><u style="width:${Math.round(h*100)}%"></u></div><small>${h<=0?"体力耗尽":R?`⚡ ${R.n}`:S.last===id?"刚下来":esc(FSTYLE[fightStyle(G.F[id])]||"")}</small></button>`;}).join("")}</div>
  <div class="mfoot"><button class="btn" data-act="ggquick" aria-pressed="${!!UI.ggSim}">${UI.ggSim?"直接看结果":"观看比赛"}</button><button class="btn" data-act="ggstop">到此为止</button></div>`;};
Object.assign(ACT,{
 ggpick:d=>{const a=(UI.ggPick||[]).slice(),i=a.indexOf(d.v);if(i>=0)a.splice(i,1);else{if(a.length>=3)a.shift();a.push(d.v);}UI.ggPick=a;AU.sfx&&AU.sfx("ui");if(!a.length)UI.ggPick=[d.v];render();},
 gggo:()=>{const P=(UI.ggPick||[]).slice(0,3);if(!P.length)return;const L=ggL();if(!L.seen.g0){FXG.story("cny","g0",()=>ggStart(P));return;}ggStart(P);},
 ggfight:d=>ggBout(d.v,!UI.ggSim),ggquick:()=>{UI.ggSim=!UI.ggSim;render();},
 ggtell:d=>{const B=GG_B[d.v];if(B)toast(`${B.n}: ${B.d}`);},
 ggtake:d=>{const S=ggS();if(!S||!S.pick||!S.pick.includes(d.v))return;const B=GG_B[d.v];evTrack("fest_envelope_pick",{id:d.v,r:B.r,at:S.k,of:S.pick.join()});S.pick=null;if(B.now)B.now(S);S.bo.push(d.v);ggNext(S);AU.sfx&&AU.sfx("level");save();render();},
 ggstop:()=>{const S=ggS();if(!S)return;ggEnd("lose");save();render();},
 ggend:()=>{const L=ggL(),S=ggS(),cb=GG_CB||(r=>{if(r)FXG.gain("cny","gang",r);else fevHub("cny");});if(!S)return;GG_CB=null;const r={star:ggStar(S),sc:S.k,nr:1};S.over=1;delete L.gg;save();if(S.done==="win"&&!L.seen.g1){FXG.story("cny","g1",()=>cb(r));return;}cb(r);}});
(()=>{const s=document.createElement("style");s.textContent=`
.ggp>button>i{display:block;aspect-ratio:1/1.12;background:#584a86 50% 3%/165% auto no-repeat}.ggp.q{grid-template-columns:repeat(4,1fr);gap:10px 8px}.ggp.q b{font-size:14px}.ggp.q small{font-size:12px}
.ggi{display:block;width:var(--w);height:var(--w);margin:0 auto}.ggk{display:flex;gap:8px;justify-content:center;margin:4px 0 10px}.ggk i{width:26px;height:12px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}.ggk i.d{background:#ffd34d}.ggk i.n{background:#ff5a4a;animation:ggn .6s steps(2) infinite}@keyframes ggn{50%{filter:brightness(1.6)}}
.ggb{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:8px 0 0}.ggb button{padding:4px;background:none;border:0;cursor:pointer}
.ggf{display:grid;grid-template-columns:minmax(96px,34%) 1fr;gap:14px;align-items:end;padding:10px 14px 0 6px;background:#5a1418;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffb02a}.ggf img{width:100%;height:clamp(120px,20dvh,180px);object-fit:cover;object-position:50% 4%}.ggf>div{padding-bottom:14px}.ggf h2{margin:0;font-size:20px;text-align:left}.ggf p{margin:4px 0 10px}.ggf small{color:#ffd9a0}
.gghp{height:12px;background:#1a1230;box-shadow:0 0 0 2px #0c0818}.gghp u{display:block;height:100%;background:#6ad86a;transition:width .5s steps(10);text-decoration:none}.gghp.f u{background:#ff5a4a}
.ggt{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:6px 0 4px}.ggt button{display:grid;gap:5px;padding:0 0 10px;font:inherit;color:#fff;border:0;cursor:pointer;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a,0 8px 0 2px #0c0818;touch-action:manipulation}.ggt button:active:not(:disabled){translate:0 5px}.ggt button.tag{background:#7a4a12;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818;animation:ggn .7s steps(2) infinite}.ggt button:disabled{filter:grayscale(1) brightness(.6)}.ggt img,.ggp img{width:100%;height:clamp(104px,17dvh,150px);object-fit:cover;object-position:50% 4%;background:#5b4a86}.ggt .gghp{margin:0 8px}.ggt small{font-size:13px;line-height:1.2;padding:0 3px}
.ggp button.on{background:#7a1f1f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ff5a4a,0 7px 0 2px #0c0818}.ggp button:not(.on){filter:brightness(.72)}
.gge{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}.gge button{display:grid;gap:5px;align-content:start;min-height:196px;padding:12px 6px 14px;font:inherit;color:#fff;border:0;cursor:pointer;background:#6a1420;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #c8483a,0 8px 0 2px #0c0818;animation:ggin .5s steps(9) both;animation-delay:calc(var(--i)*.16s)}.gge button:active{translate:0 5px}.gge .r1{background:#6a4210;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.gge .r2{background:#4a1a6a;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ff9ac0,0 8px 0 2px #0c0818}.gge b{font-size:16px;line-height:1.25}.gge small{font-size:13px;line-height:1.3;color:#ffe9d0}.gge span{animation:ggsh .5s steps(6) both;animation-delay:calc(var(--i)*.16s + .3s)}@keyframes ggin{0%{transform:translateY(60px) scale(.5);opacity:0}70%{transform:translateY(-8px) scale(1.05);opacity:1}100%{transform:none}}@keyframes ggsh{20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg) scale(1.2)}}
@media (max-height:520px){.ggt img,.ggp img{height:84px}.ggf img{height:96px}.gge button{min-height:150px}}@media (prefers-reduced-motion:reduce){.ggk i,.ggt button,.gge button,.gge span{animation:none!important}}`;document.head.appendChild(s);})();

/* ---------- Hong's show bout: one envelope first, and she comes back stronger every time she loses ---------- */
UPG_MODAL.fevenv=m=>`<h2>上场前的红包</h2><p class="center meta">选 1 个，本场有效</p><div class="gge">${m.o.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="hgenv" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>`;
const hgDeal=()=>{const K=Object.keys(GG_B).filter(k=>GG_B[k].fx),o=[];while(o.length<3){const k=K[Math.floor(Math.random()*K.length)];if(!o.includes(k)&&(GG_B[k].r<2||Math.random()<.4))o.push(k);}return o;};
Object.assign(ACT,{fevhong:d=>{UI.modal={type:"fevenv",id:d.v,o:hgDeal()};AU.sfx&&AU.sfx("gift");render();},hgenv:d=>{const m=UI.modal;if(!m||m.type!=="fevenv")return;const f=G.F[m.id];if(!f)return;AU.sfx&&AU.sfx("level");cnHong(m.id,GG_B[d.v].fx);}});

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
const VLI="val_items.webp",VL_K=["拳套","爱心","大象","蒙空"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"巧克力厨房",song:"rm_choco",go:"开火！",need:[45,150,330],ask:"谁来厨房帮忙？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"每一颗都甜得刚刚好！",ok:"比想象中好看",lose:"有点糊，但还能吃",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["可可",620],
 tw:[{id:"fast",n:"狂飙传送带",s:"比平时更快，手要快"},{id:"flag",n:"挑剔的客人",s:"红旗特别多，看清楚再撒"},{id:"twin",n:"成对订单",s:"模具两个两个来"}],
 say:{w:[["mali","阿黛姨尝了三块，说还不确定味道～"],["rin","一点巧克力都没剩。……是不是有人舔碗了？"]],o:[["kati","这个歪了，不过是故意歪的！"],["ploy","挺好看的，先别笑"]],l:[["fah","哪里焦了，这叫浓郁"],["mali","焦的部分茉莉自己吃～"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"模具到<b>左框</b>按倒 · <b>右框</b>按撒<br>插<b>红旗</b>的不用撒",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">倒</button><button class="btn primary" data-kd="1">撒</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*2.1,"这个不撒！","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"还没倒呢！","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"洒了一点","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*2.1,q==="p"?(S.c>5?`甜！ ×${S.c}`:"甜！"):"好",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*2.1,"忘了倒！","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"忘了撒！","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"按要求完成！","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`装满第几盒：${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
  S.q=S.q.filter(m=>m.d<21);for(const o of S.out2)o.t+=dt;S.out2=S.out2.filter(o=>o.t<1.2);if(left<=0&&!S.q.some(m=>m.d<18.5))this.over();else if(left<-3)this.over();},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_kitchen.webp",0,0,W,H,.5,.45))RMK.grad(x,0,0,W,H,"#5a2a1a","#2a1410");if(!S.iw)return;const by=S.by,iw=S.iw;
  /* the girl who helps, behind the counter */
  const gh=Math.min(H*.42,W*.6,300),gx=(S.x1+S.x2)/2,row=S.phase==="out"||S.phase==="end"?5:S.cheer>0?5:0;fvS(x,(S.lead||"kati")+"_val_sheet.webp",row,row===5?Math.floor(now/160):Math.floor(now/280),gx,by+gh*.07-(S.cheer>0?Math.abs(Math.sin(now/110))*14:0),gh,{r:S.sad>0?Math.sin(now/40)*.06:0});if(S.sad>0)fvT(x,"!",gx+gh*.2,by-gh*.8,30,"#ff8a8a");
  /* the belt */
  fvR(x,0,by-4,W,H-by+4,"#0d0818");fvR(x,0,by,W,14,"#8a7ab0");fvR(x,0,by,W,4,"#c9bfe6");fvR(x,0,by+14,W,H-by-14,"#3a2f55");const st=((S.run||0)*S.sp1)%36;for(let X=-36+st;X<W+36;X+=36){fvR(x,X,by+2,4,10,"#5a4a86");fvR(x,X+8,by+22,14,14,"#0d0818");fvR(x,X+10,by+24,10,10,"#7a68ac");}
  /* two stations: a copper tap and a shaker */
  /* a station: the spout hangs right over a frame on the belt. The frame is where it lands: white, green when a mould is coming in, gold when it is dead centre */
  const ny=by-iw*1.28,near=(at,k)=>S.q.reduce((m,q)=>!(k?q.s||q.flag||!q.p:q.p)?Math.min(m,Math.abs(q.d-at)):m,9),fw=S.fv>0;
  const sta=(X,on,c,a)=>{const d=S.phase==="play"?near(a?14:8,a):9,col=d<(fw?.7:.42)?"#ffd34d":d<(fw?1.3:.95)?"#8fe08a":"#ffffffcc",y=ny-iw*.2-(on?-5:0),w=iw*.72;fvR(x,X-w/2-4,y-iw*.52-4,w+8,iw*.52+8,"#0d0818");fvR(x,X-w/2,y-iw*.52,w,iw*.52,c);fvR(x,X-w/2,y-iw*.52,w,6,"#ffffff66");
    /* the funnel */for(let i=0;i<4;i++){const q=iw*(.36-i*.075);fvR(x,X-q-3,y+i*iw*.05,q*2+6,iw*.05+3,"#0d0818");fvR(x,X-q,y+i*iw*.05,q*2,iw*.05,a?"#c9bfe6":"#d98a4a");}
    fvT(x,a?"撒":"倒",X,y-iw*.17,Math.max(18,iw*.24),"#fff");
    /* the frame */const fz=iw*.56,t=d<.95?6:4,fy=by-iw*1.02,fh=iw*1.04,L=iw*.2;for(const sx of [-1,1])for(const sy of [0,1]){const cx=X+sx*fz,cy=fy+sy*fh;fvR(x,sx<0?cx-2:cx-L-2,cy-2,L+4,t+4,"#0d0818");fvR(x,cx-(sx<0?0:t)-2,(sy?cy-L:cy)-2,t+4,L+4,"#0d0818");fvR(x,sx<0?cx:cx-L,cy,L,t,col);fvR(x,cx-(sx<0?0:t),sy?cy-L+t:cy,t,L,col);}
    if(d<(fw?.7:.42)&&S.n<9)fvT(x,"按！",X,fy-iw*.02,24,"#ffd34d");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-9,ny,18,by-iw*.45-ny,"#2a120a");fvR(x,S.x1-7,ny,14,(by-iw*.45-ny)*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-4,ny,4,by-iw*.45-ny,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,ny+((now/3+i*53)%(iw*.7)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"接得住吗",song:"rm_boxes",go:"扔过来吧！",need:[22,60,120],ask:"谁上台？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"拿不动啦！",ok:"抱了满怀",lose:"榴莲有点多",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["可可",320],
 tw:[{id:"wind",n:"冷风来袭",s:"礼盒随风飘"},{id:"big",n:"巨型礼盒",s:"一盒算三盒"},{id:"spot",n:"全场停电",s:"只剩一盏灯照着她"}],
 say:{w:[["kati","看不见路了，可是礼盒满满的！"],["ploy","我才没有高兴呢。……轻点放"]],o:[["mali","有一盒是糯米饭配猪肉～ 这才是真爱"],["rin","数了两遍都不一样。有人偷拿了一盒"]],l:[["fah","谁扔的榴莲，站起来一下"],["kati","榴莲也是礼物嘛，只是带刺！"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>拖动手指</b>接盒子，再<b>跑去红色招牌</b><br>送到才算分，叠得越高越划算，小心榴莲！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>可可 <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0" aria-label="左">◀</button><button class="btn" data-kd="1" aria-label="右">▶</button>`);},
 keyOf:k=>k==="ArrowLeft"||k==="a"?"0":k==="ArrowRight"||k==="d"?"1":null,
 start(){const S=this.st,W=S.W||360;Object.assign(S,{x:W*.5,vx:0,tx:null,st:[],it:[],nx:.5,ln:0,lv:0,k:{x:W*.8,n:0,j:0,t:0},hurt:0,pile:0,pl:[],bank:0,f:0,fs:[],hold:null,drag:0,told:0});},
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
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"掉了！","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"榴莲!! 全塌了":"哎哟，榴莲！","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"巨型礼盒！+3层","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`高 ${S.st.length} 层！`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length>=3&&!S.told){S.told=1;RMK.pop(this,W*.5,H*.3,"跑去红色招牌！","p big");}
  if(S.st.length&&S.x<W*.19){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" 好大一堆！":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"赢了可可":"可可领先"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the drop-off: a red mat, a sign with an arrow over it, and the pile that grows on it */
  {const n=(S.st||[]).length,zw=W*.2,go=S.phase==="play"&&n>=2,bl=Math.floor(now/170)%2,top=gy-gh*1.5;x.save();x.globalAlpha=go?.34+.16*Math.sin(now/120):.16;x.fillStyle="#ffd34d";x.fillRect(0,top+34,zw,gy-top-34);x.restore();fvR(x,0,gy-6,zw+4,18,"#0d0818");fvR(x,0,gy-3,zw,12,go&&bl?"#ff6a6a":"#c8323a");for(let i=0;i<4;i++)fvR(x,4+i*zw/4,gy-3,zw/9,12,"#ffffff55");
   fvR(x,2,top-4,zw+8,42,"#0d0818");fvR(x,6,top,zw,34,go&&bl?"#ff6a6a":"#c8323a");fvR(x,6,top,zw,4,"#ffffff66");fvT(x,"送货",6+zw/2,top+24,Math.min(20,zw*.27),"#fff");const ay=top+44+(go?Math.abs(Math.sin(now/150))*12:0);for(let i=0;i<4;i++){fvR(x,6+zw/2-14+i*3.5,ay+i*5,28-i*7,7,"#0d0818");}for(let i=0;i<4;i++)fvR(x,6+zw/2-11+i*3,ay+i*5,22-i*6,5,"#ffd34d");
   if(S.phase==="play"&&n>=3){const p=Math.round(this.pts(n+Math.floor(n*(n-1)/6))),X=S.x,Y=Math.max(70,this.topY()-34);/* what the pile is worth, and the way to go */if(X>W*.24){const q=Math.abs(Math.sin(now/140))*10;for(let k=0;k<3;k++){const ax=X-gh*.36-k*18-q;for(let i=0;i<4;i++){fvR(x,ax-i*4-2,gy-gh*.55-i*4-2,8,8,"#0d0818");fvR(x,ax-i*4-2,gy-gh*.55+i*4-2-0,8,8,"#0d0818");}for(let i=0;i<4;i++){const c=k===Math.floor(now/110)%3?"#fff":"#ffd34d";fvR(x,ax-(3-i)*4,gy-gh*.55-i*4,5,5,c);fvR(x,ax-(3-i)*4,gy-gh*.55+i*4,5,5,c);}}}fvT(x,"送出可得 +"+p,Math.max(56,Math.min(W-56,X)),Y,18,"#ffd34d");}}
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
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"可可",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>今晚和谁一起过？</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"再看一次":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`SR卡 “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
/* rose petals over the whole picture, for as long as the last song lasts */
function vlPetals(){try{if(RMK.calm())return;const d=document.createElement("div");d.className="vlpt";for(let i=0;i<26;i++){const p=document.createElement("i");p.style.cssText=`left:${(i*37+7)%100}%;--d:${(Math.random()*5).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;background:${["#ff5a8a","#ff9ac0","#ffd0e0","#e83a6a"][i%4]}`;d.appendChild(p);}const sc=UI.scene,n=setInterval(()=>{if(!UI.scene||UI.scene!==sc){d.remove();clearInterval(n);return;}/* never over the words */const b=document.querySelector(".vn .vbox");if(b)d.style.bottom=Math.max(0,innerHeight-b.getBoundingClientRect().top)+"px";},150);document.body.appendChild(d);}catch(e){}}
(()=>{const s=document.createElement("style");s.textContent=".vlpt{position:fixed;inset:0 0 210px;z-index:60;pointer-events:none;overflow:hidden}.vlpt i{position:absolute;top:-20px;width:12px;height:9px;animation:vlpt var(--t) steps(46) var(--d) infinite both}@keyframes vlpt{0%{transform:none;opacity:0}8%{opacity:1}50%{transform:translate(var(--x),52vh) rotate(200deg)}92%{opacity:1}100%{transform:translate(calc(var(--x)*-.4),106vh) rotate(420deg);opacity:0}}";document.head.appendChild(s);})();
/* the last song: whoever is in the camp can be asked; the ones closest to the player first, five at most, and the whole ring as the last choice */
const VL_D={
 kati:["卡蒂用力把手拍了上来，与其说是跳舞，更像是比赛前碰拳套。","我不会跳舞的！只会步法！","前进两步，后退一步。她带着你走，撞上角柱的时候，两个人一起笑了出来。","……我的心跳得比歌还快，一定是热身过头了。"],
 mali:["茉莉看着伸过来的手，左看看右看看，找它是要给谁的。","……是给茉莉的吗？","她跳得很轻。花瓣落在头发上，她就让它留在那里。","茉莉平时更喜欢当给的人。可是今晚……我就收下了。"],
 rin:["琳摘下眼镜擦了擦，重新戴上，才把手放上来。","理论上，这个节奏是三拍。一、二……","转到第二圈，她就不再数了。","……我忘记数到哪里了。算了，没关系。"],
 ploy:["珀洛伊瞪着你伸出的手看了五秒，然后握了上来，握得比需要的还紧。","就一首，看在活动的份上。","整首歌她都没有看你一眼，可也没有松开手。","……这首歌太短了，是谁选的？"],
 fah:["珐从角柱上跳下来，你的手还没伸到，她就一把抓住了。","太慢了！珐从第一首歌就在等了。","她比音乐多转了一圈，然后突然停住，近得能闻到巧克力的香味。","……先别走，珐还没转晕呢。"],
 prod_B:["白钰盯着自己的脚，又盯着你的脚。","我看别人跳了三首歌，舞步全都抄下来了。","然后，她第一步就踩到了你的脚。","……这个动作没有地方可以抄。因为以前，从来没有人向我伸出过手。"],
 pailin:["派琳按停了手表，才把手放上来。","我力气很大的，握太紧的话，直接说。","她握得比自己警告的轻多了。","……这首歌我不计时。它能有多长，我就希望它有多长。"],
 baibua:["拜布先双手合十行了个礼，然后才把手轻轻放上来。","要是踩到你的脚，先跟你说声对不起。","她一步也没踩到，柔美得像在跳指甲舞。","……我的心跳得好快。你听得见吗？"],
 tabtim:["塔婷大笑起来，一把将你拉到擂台中央。","跳起来咯！","她跳得比音乐快了一倍，然后忽然慢下来，慢得比音乐还慢。","……我这人安静不下来的。可是现在，不知道该说什么了。"],
 chaba:["查芭看了看你的手，又看了看围在擂台边的人。","……不会跳。","她还是把手放了上来，轻轻摇晃着，像风停时的小船。","……这样，也挺好。"],
 alicia:["擂台周围闪起了闪光灯。艾丽西亚背对着所有的镜头。","今晚，我不是来表演给谁看的。","她踩错了一拍，却没有纠正。","Don't post this. ……留给我们两个人看就好。"]};
const vlDance=G=>{const five=id=>THAI_IDS.includes(id),L=Object.keys(VL_D).filter(id=>fvIn(G,id)||(five(id)&&G.F[id]&&G.F[id].camp==="player")).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0)).slice(0,5);
 return [...L.map(id=>{const D=VL_D[id],lk=five(id)?"val":"casual";return {t:`向她伸出手：${NM(id)}`,fx:()=>evTrack("fest_dance",{id}),then:[vlN(D[0]),{n:id,l:lk,f:id==="ploy"||id==="chaba"?"pout":"happy",t:D[1]},vlN(D[2]),{n:id,l:lk,f:"flustered",t:D[3]}]};}),
  {t:"向所有人伸出手",fx:()=>evTrack("fest_dance",{id:"all"}),then:[vlN("你伸出双手，大家一个接一个牵起手来，在擂台上围成了一个大圆圈。"),vlG("kati","这样最好玩了！没有人需要站在旁边看！"),vlN("圆圈越转越快，最后把丹师傅甩了出去。"),vlG("mali","快抓住师傅～！")]}];};
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"爱心毛衣",mali:"粉色咖啡馆装",rin:"浅绿开衫",ploy:"紫色针织裙",fah:"小老虎帽衫"})[id]||"情人节",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"自选情人节服装1套",pick:1,give:()=>({t:""})},{at:8,t:"和某人的情人节之夜",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"可选择共度一晚的人",img:"ssr_val_mali.webp"};}},{at:13,t:"再得1套服装和 ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"再一夜和 ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"再一夜和 ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"全部服装和剩余的夜晚",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"全员服装，以及剩下的每个夜晚",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"巧克力厨房",s:"对准倒，及时撒",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"接得住吗",s:"和可可比赛",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">情人节之夜${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · 可选择":""} ▸</button>`:"",
 scenes:{
  a:{n:"礼物冠军",bg:"valstage",look:"train",steps:G=>[
   vlN("情人节快到了。寺庙前的集市搭起了新舞台，粉红色的纸伞挂满了天空。"),
   vlTr("rin","今年的活动叫“这个擂台有几盒”。每个拳馆派人上台打表演赛，观众喜欢谁，就把礼物盒扔上去给她。"),
   vlTr("kati","收到最多盒子的人就赢吗！没有裁判吗？"),
   vlTr("rin","没有。没有分数，也没有回合。……这种规则，我有点难以接受。","pout"),
   vlN("有人在舞台边停下脚步，围裙上沾着巧克力，脖子上挂着拳套。"),
   vlK("你们好，我是可可。白天做巧克力，晚上打表演赛。这个活动，我连拿三年第一了。",1),
   vlK("去年收了两百一十盒，还得租车运回家呢。",1),
   vlTr("mali","两百一十盒！谁帮你拆呀～？"),
   vlK("……我一个人拆，花了四天。"),
   vlN("她答得很快，笑得更快。"),
   vlTr("fah","一个人拆四天？多孤单啊。今年叫上珐，珐拆得可快了。"),
   vlTr("ploy","你是想去吃人家的点心吧。"),
   vlK("哈哈……要是能赢我，就全部让你帮忙拆。",1),
   {n:"coach",t:"扔什么上来都行，小心师傅的脸啊。去年有人扔了个榴莲。"},
   vlTr("mali","榴莲也算礼物吗～？"),
   {n:"coach",t:"扔的人说，是带着爱扔的"},
   vlN("阿黛姨推着一锅跟煤气罐一样大的巧克力经过，停下来听了一会儿。"),
   {n:"npc",who:"阿黛姨",t:"光顾着数能收几盒，今年有没有谁想过，要送给谁呀？"},
   vlN("大家面面相觑，谁都没想过这一点。"),
   {n:"npc",who:"阿黛姨",t:"买来的东西谁都能送。亲手做的，收的人会知道的。来来来，去厨房，先洗手。"},
   vlTr("rin","……自己做的，送给谁都可以吗？","flustered"),
   vlTr("ploy","干嘛问这个？……我也只是随便问问而已。","flustered"),
   vlN("五个人同时偷看了你一眼，又同时移开了视线。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"在实验室，我们过情人节的方式是不开会。今年我想试试有巧克力的那种。"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我以前只会数别人的盒子。……从来没有给谁做过。要从哪里开始？"},vlTr("mali","从洗手开始呀，白钰姐姐～")]:[]),
   {choice:[{t:"“那就给每个人都做吧。”",then:[vlTr("rin","需要十四公斤巧克力。"),vlTr("ploy","那谁来洗锅？"),vlN("所有人都看向丹师傅")]},{t:"“可可要不要一起做？”",then:[vlK("我……是对手耶"),{n:"npc",who:"阿黛姨",t:"对手也一样要洗手，师傅也是"},vlK("……好的，阿姨",1)]}]},
   vlN("今晚有两个地方可以去：阿黛姨的巧克力厨房，还有礼物盒不停落下的舞台。")]},
  b:{n:"两百一十盒",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("晚上十点，拳馆的厨房还亮着灯。可可每晚都来帮忙做巧克力，今晚她把自己收到的盒子也带来拆了。"),
   vlTr("mali","好多呀～ 上面都写了什么？"),
   vlK("我念给你们听。“给冠军”……“献给美丽的冠军”……“最爱冠军”"),
   vlTr("kati","好多人喜欢你呀！真好！"),
   vlK("是啊。……他们喜欢的是冠军。",1),
   vlN("她翻过一张卡片，又翻过一张，好像在找什么。"),
   vlTr("rin","可可，你在找什么？"),
   vlK("我的名字。三年，六百多盒，没有一张写着“可可”。"),
   vlN("厨房安静得能听见巧克力咕嘟冒泡"),
   vlTr("ploy","……我懂。在以前的拳馆，大家喊的都是我的外号，没有人知道我喜欢吃什么。"),
   vlTr("fah","那你喜欢吃什么？"),
   vlTr("ploy","蛋饼盖饭","flustered"),
   vlTr("fah","记住了。"),
   vlTr("kati","那可可呢？喜欢什么？我不是问冠军，是问可可。"),
   vlK("……巧克力。好笑吧？我每天都在做、在卖，却从来没有人做给我吃过。"),
   vlK("大家不敢送给大厨嘛，怕我打分。",1),
   vlN("阿黛姨拿起大象模具洗了洗，放在茉莉面前，一个字也没说。"),
   vlK("很晚了，我先回去啦。明天擂台上见。",1),
   vlN("门一关上，厨房里所有人互相看了看。",{show:[]}),
   vlTr("mali","我们给她做一盒好不好～？名字也要写对。"),
   vlTr("kati","做！我来捏耳朵！"),
   vlTr("rin","我来画设计图。大象，高四厘米。"),
   vlTr("fah","珐负责试吃。"),
   vlTr("ploy","谁来把珐从炉子边拉开。","angry"),
   {choice:[{t:"帮忙打蝴蝶结",then:[vlTr("ploy","……蝴蝶结打得不错嘛，跟谁学的？","flustered")]},{t:"帮忙洗锅",then:[{n:"coach",t:"总算有人想到这件事了。"}]}]},
   vlN("厨房的灯凌晨一点才熄。桌上有一盒是给可可的，还有好几盒，是每个人偷偷做的。没有人肯说要送给谁。")]},
  c:{n:"最后一首歌",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("最后一晚，盒子堆得比角柱还高。裁判数得手指都不够用，还得借观众的。"),
   vlG("rin","我们馆的总数超过了，其实昨天就超过了"),
   vlK("恭喜你们。今年我不用租车了。",1),
   vlN("她笑得很好看。茉莉看着那个笑容，第一个走了过去，因为这种笑，茉莉再熟悉不过了。"),
   vlG("mali","还没完呢，还有一盒。这一盒，是给可可的。"),
   vlN("一个小盒子，蝴蝶结歪歪的。里面是一只鼻子断掉的大象巧克力。卡片上是五种不同的字迹：“给可可。不许打分。”"),
   vlK("……给可可。"),
   vlN("她把那几个字反复读了好几遍。"),
   vlK("蝴蝶结歪了，表面不平，鼻子断了……满分十分。"),
   vlG("kati","不是写了不许打分嘛！……你怎么哭了？很苦吗？","surprised"),
   vlK("一点也不苦，是我吃过最甜的。",1),
   vlG("fah","象鼻断了是因为珐试吃了，不是摔的哦。"),
   vlG("ploy","明年来我们馆训练也行。……刚好缺个洗锅的","pout"),
   vlN("礼物堆底下还剩一个盒子，没有名字，巧克力只剩一半，上面有吃青木瓜沙拉的勺子印。"),
   {n:"npc",who:"阿黛姨",t:"哎呀，那是谁的？阿姨还以为是剩下的呢，挺好吃的"},
   {n:"coach",t:"……本来就是买给你的，算是抵那赊着的二十三盘青木瓜沙拉"},
   {n:"npc",who:"阿黛姨",t:"二十六盘"},
   {fx:vlPetals},
   vlN("舞台的灯暗下来，只剩一盏。玫瑰花瓣从纸伞上缓缓飘落。乐队宣布，只剩最后一首歌了。",{show:[]}),
   vlK("最后一首歌是这里的传统。如果有想感谢的人，就向那个人伸出手。",1),
   vlN("没有人动。有人看着地板，有人看着灯光……可是每个人，都朝着你的方向站着。",{show:[]}),
   {choiceFn:vlDance},
   vlN("歌曲慢慢结束了。没有人急着松开手。"),
   vlN("擂台周围，其他人也开始跳舞了。丹师傅踩了阿黛姨两次脚。可可在人群中央转着圈，笑得比谁都大声。",{show:[]}),
   vlN("今年，可可只带着一个盒子回家。自己就拿得动，不用租车了。"),
   vlN("至于每个人偷偷做的那些盒子……第二天早上，它们一个不少地排在你的房门口。没有一盒写着是谁送的，可是你每一盒都知道。"),
   ...(kdTani(G)?[vlN("还有另外一盒，用芭蕉叶折成爱心包着。这一盒，拳馆里没有人肯承认是自己做的。")]:[])]},
  v_kati:{n:"和卡蒂",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("后台。观众都走了，盒子还没人搬。你的手被丝带划了一道口子"),
   vlG("kati","坐下！我来帮你缠，缠手可是我的强项"),
   vlN("她缠得比缠自己的手慢三倍",{cg:"ssr_val_kati"}),
   vlG("kati","平常都是别人帮我缠，不知道这一边会这么……紧张"),
   {choice:[{t:"反过来问她“会太紧吗”",then:[vlG("kati","这句应该我来问才对！……会太紧吗？","flustered")]},{t:"静静坐着等她缠完",then:[vlN("她一路缠过手腕到了手肘，才发现"),vlG("kati","……布有多嘛","flustered")]}]},
   vlG("kati","今天收到好多盒子，可我完全不记得哪个是谁送的"),
   vlG("kati","但这只手我一定记得，因为我打了自己名字的结"),
   vlN("手腕上打了一个K字形的结，有点歪。过了好些天才舍得解开")]},
  v_mali:{n:"和茉莉",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("市场尽头的馄饨摊只剩最后两个位子。茉莉给每一桌都送了礼物，包都空了"),
   vlG("mali","这家是茉莉刚进馆时经理带我来的，还记得吗～ 今天茉莉请客。第一口要给别人，这是茉莉的规矩"),
   vlN("勺子递到面前，热气正好飘在两人中间",{cg:"ssr_val_mali"}),
   {choice:[{t:"吃下第一口，把第二口喂回给她",then:[vlN("茉莉看着递回来的勺子，好像从没见过勺子一样"),vlG("mali","……规则里没有这个","flustered")]},{t:"“那谁来喂茉莉？”",then:[vlN("她张嘴想回答，却什么也没说出来"),vlG("mali","……从来没有人问过","flustered")]}]},
   vlG("mali","茉莉喜欢送东西，送的时候知道该摆什么表情。收的时候嘛……就不知道该怎么摆了"),
   vlN("那张不知该怎么摆的脸，是今晚最好看的脸"),
   vlG("mali","馄饨吃完了……再点一碗好吗？还不想回去～")]},
  v_rin:{n:"和琳",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("山坡边的木台阶，橙色的天空正变成紫色。琳翻开新的一页，却什么也没写"),
   vlG("rin","这本里我记着您每一次夸我。一共三十七次，不算夸全队的那些"),
   vlG("rin","不过今天这一页，我留着",),
   vlN("她把本子转过来，真的是空白，连日期都没有",{cg:"ssr_val_rin"}),
   {choice:[{t:"“为什么空着？”",then:[vlG("rin","要写就得低头……今天我不想低头","flustered")]},{t:"借来笔，画一个太阳",then:[vlN("那个太阳画得很歪，琳看了很久很久"),vlG("rin","……和实际差了十二度。不许改哦","flustered")]}]},
   vlG("rin","我一直以为写下来就不会忘。可是记得最清楚的，是忘了带本子的那天"),
   vlN("最后一缕光落到山后，琳才发现自己没有计时")]},
  v_ploy:{n:"和珀洛伊",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("场馆已经空了。珀洛伊侧身站着，把盒子往前一递，也不看递到了哪里"),
   vlG("ploy","拿着啦，是馆里发的，不是我送的","pout"),
   vlN("那盒子的丝带，绑得比馆里任何一盒都紧",{cg:"ssr_val_ploy"}),
   {choice:[{t:"“你自己做的？”",then:[vlG("ploy","没有……是阿黛姨做的。我只是倒模、撒料、装盒、打结，然后重做了四次","flustered")]},{t:"接过来，静静等着",then:[vlN("十秒过去了，伸着的手还没有收回去"),vlG("ploy","……打开啊，要让我站一整晚吗","flustered")]}]},
   vlN("盒盖底下写着你的名字，字小得要凑近才看得清"),
   vlG("ploy","我不会说好听的话。要是能用拳头代替说话，我大概是全馆最会说的"),
   vlG("ploy","……所以别让我说第二遍，吃吧"),
   vlN("她往前走了三步，又停下来等，假装在系鞋带。那双鞋没有鞋带")]},
  v_fah:{n:"和珐",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("练习台上摆着十二个打开的盒子，全空了。中间坐着一只老虎，脸上沾着巧克力"),
   vlG("fah","来比赛吃，输的人要说一句真心话"),
   vlN("她以十一比一领先，却在最后一颗前突然停了下来"),
   vlN("她把它递过来，眼睛却还盯着看",{cg:"ssr_val_fah"}),
   {choice:[{t:"掰成两半，还她一半",then:[vlN("还给她的那一半大一点点，珐看见了"),vlG("fah","……分得不均哦，这样珐就欠你的了","flustered")]},{t:"“为什么留着？”",then:[vlG("fah","因为这颗最好吃呀。自己吃掉，就只是没了而已","flustered")]}]},
   vlG("fah","那算珐输了。……真心话是，珐不太留东西的，常常换地方，东西多了重"),
   vlG("fah","不过这张包装纸平平的，放得进口袋"),
   vlN("她把包装纸折成一只小象，放进帽衫口袋，那个平常什么都不放的口袋")]}}});

