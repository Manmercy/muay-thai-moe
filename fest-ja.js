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
 fire(){const S=this.st;S.fv=X.fd||7;S.fm=1;S.nf++;S.heat=1;RMK.sfx("rgrush");RMK.sfx("rgcrowd");RMK.punch(this,1.5,"#ff7a2a");const st=RMK.q(this,".rmst");if(st&&!RMK.calm()){const e=document.createElement("div");e.className="fxcut";e.innerHTML=`<img src="${ASSET}${X.cut(S.cid)}" alt=""><b>燃えてきた！</b><i>得点 ×2</i>`;st.appendChild(e);setTimeout(()=>e.remove(),X.nofz?1100:900);if(!X.nofz)RMK.stop(this,640);}else RMK.pop(this,S.W/2,S.H*.3,"炎上モード！ 得点 ×2","p big");this.fired&&this.fired();},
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
  if(S.phase==="intro"){RMK.pan(this,`<h3>${X.name}</h3>${L?`<p class="center">${X.ask}</p><div class="fxl">${L.map(k=>`<button class="${k===S.lead?"on":""}" data-fl="${k}"><canvas width="96" height="96" data-fvf="${X.face(k)}"></canvas><b>${NM(k)}</b></button>`).join("")}</div>`:""}<p class="fxh">${S.tw?`<b class="fxtw">${S.tw.n}</b><br>${S.tw.s} · 得点 +25%`:this.tip()}</p>`);RMK.ctl(this,`<button class="btn" data-fx="quit">あとで</button><button class="btn primary" data-fx="go">はじめる ▸</button>`);fvFaces(this.el());}
  else if(S.phase==="play"){RMK.pan(this,"");this.keys();}
  else if(S.phase==="end"){const nx=S.star<3?X.need[S.star]-Math.round(S.sc):0,rv=X.rv,q=X.say&&X.say[S.star===3?"w":S.star?"o":"l"],y=q&&q[(S.nr+Math.floor(Math.random()*q.length))%q.length];RMK.pan(this,`<h3>${S.star===3?X.win:S.star?X.ok:X.lose}</h3>${RMK.stars(S.star)}<div class="res"><span>${Math.round(S.sc)}pt${S.nb&&S.nr>0?" · 自己ベスト！":""}</span>${nx>0?`<span>あと ${nx} で ★${S.star+1}</span>`:rv?S.sc>=rv[1]?`<span class="fxrv">記録更新！ ${rv[0]} ${rv[1]}</span>`:`<span>次の目標：${rv[0]} ${rv[1]}</span>`:""}${this.res?this.res():""}</div>${y?`<div class="who"><canvas width="96" height="96" data-fvf="${X.face?X.face(y[0]):X.sheet(y[0])}"></canvas><p>${y[1]}</p></div>`:""}`);fvFaces(this.el());RMK.ctl(this,`<button class="btn" data-fx="again">もう一回</button><button class="btn primary" data-fx="end">${S.tot?`受け取る ★${S.tot} ▸`:"もどる ▸"}</button>`);}},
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
  return `<div class="fvh" style="--bg:url(${ASSET}${FEV[k].img})"><div class="fvb"><canvas id="fvcv"></canvas><div class="fvt"><small>${FEV[k].n} · ${t<W.from?"テストモード":lf<0?"一年中あそべる":lf===0?"最終日":`残り ${lf}日`}${FEV_LIVE[k]&&fevBig(k)&&!full?" · 今日は星2倍":""}</small><h2>${FEV[k].t}</h2></div>${typeof opvCan==="function"&&opvCan(D.fit)?`<button class="opvc2" data-act="opv" data-v="${D.fit}"><i class="opvp" aria-hidden="true"></i>リングで見る</button>`:""}</div>
   <div class="fvs"><div class="fvbar"><i style="width:${L.st/T*100}%"></i>${D.track.map(R=>`<button class="${L.st>=R.at?"on":""}" style="left:${R.at/T*100}%" data-act="fevnode" data-k="${k}" data-v="${R.at}" aria-label="${R.at} スター：${R.t}"><b>${L.st>=R.at?"✓":R.at}</b></button>`).join("")}</div>
   <p>★ <b>${L.st}</b>/${T} ${full?"· ごほうびは全部もらった":hit?`· 今日の星はいっぱい。明日の追加 ${FEV[k].per}`:`· あと <b>${nx.at-L.st}</b>で ${nx.t}`}</p></div>
   ${L.pick?`<button class="btn gold fvpk" data-act="fevpick" data-v="${k}">衣装を選ぶ (${L.pick})</button>`:""}
   <div class="fva">${D.acts.map(A=>{const lk=A.lock&&A.lock(G,L);return `<button class="${lk?"lk":""}" data-act="fevplay" data-k="${k}" data-v="${A.id}" ${lk?"disabled":""}><span style="background-image:url(${ASSET}${A.img});${A.pos?`background-position:${A.pos}`:""}"></span>${(L.crown||{})[A.id]?`<u aria-label="記録更新"></u>`:""}<b>${A.n}</b><small>${lk||((L.top||{})[A.id]?`最高 ${L.top[A.id]}`:A.s)}</small>${A.nostar?"":`<em>${[1,2,3].map(i=>`<i class="${(L.best[A.id]||0)>=i?"on":""}"></i>`).join("")}</em>`}</button>`;}).join("")}</div>
   ${D.extra?D.extra(G,L):""}
   <div class="fvd"><h3>ジムの飾り <small class="num">${FEV_DEC[k].filter(([,s])=>decorOwned(G,s,"f"+k)).length}/${FEV_DEC[k].length}</small></h3><div>${FEV_DEC[k].map(([at,s,n])=>{const w=decorOwned(G,s,"f"+k),u=w&&decorChoice(G,s)==="f"+k;return `<button class="${w?"":"lk"}${u?" us":""}" data-act="fevdec" data-k="${k}" data-v="${s}" aria-label="${n}">${fvDecPic(s,k)}<b>${u?"使用中":w?"使う":`★ ${at}`}</b></button>`;}).join("")}</div></div>
   <div class="fvr">${Object.keys(D.scenes).filter(s=>L.seen[s]&&!D.scenes[s].hid).map(s=>`<button class="btn sm ghost" data-act="fevscene" data-k="${k}" data-v="${s}">▶ ${D.scenes[s].n}</button>`).join("")}</div></div>`;},
 /* the people of the event walk about along the foot of the banner */
 band(k){const D=this.E[k],cv=document.getElementById("fvcv");if(!cv||cv._on)return;cv._on=1;const P=D.band(G).map((f,i,a)=>({f:f.f,row:f.row,h:f.h||1,x:(i+.6)/(a.length+.2),v:(i%2?-1:1)*(.02+Math.random()*.025),w:Math.random()*4}));let last=performance.now();
  const tk=()=>{if(!document.body.contains(cv))return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(w&&h){if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);}const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);const z=Math.min(104,h*.56);
   for(const p of P){p.w-=dt;if(p.w<0){p.w=1.5+Math.random()*3;p.go=!p.go;if(Math.random()<.4)p.v=-p.v;}if(p.go){p.x+=p.v*dt*2;if(p.x<.06||p.x>.94){p.v=-p.v;p.x=Math.max(.06,Math.min(.94,p.x));}}fvSh(x,p.x*w,h-9,z*.34);fvS(x,p.f,p.go&&p.row==null?2:p.row||0,Math.floor(now/(p.go?150:320)+p.x*9),p.x*w,h-8,z*p.h,{f:p.v<0});}}
   requestAnimationFrame(tk);};requestAnimationFrame(tk);}};
/* one piece of decor as a small picture; a tree is a sheet of eight, so only its first frame shows */
const fvDecPic=(s,k)=>`<span class="fvdp${s==="tree"?" t":""}" style="background-image:url(${ASSET}${fevDecImg(s,k)})"></span>`;
UPG_MODAL.fevgot=m=>{const D=FXG.E[m.k],L=fevOf(G,m.k);return `<div class="fvg"><h2>手に入れた！</h2><div class="fvgl">${m.got.map((g,i)=>`<div style="--i:${i}">${g.dec?fvDecPic(g.dec,m.k):g.img?`<img src="${ASSET}${g.img}" alt="">`:`<i class="fvst"></i>`}<b>${g.t||g}</b></div>`).join("")}</div></div><div class="mfoot">${m.got.some(g=>g.dec&&decorChoice(G,g.dec)!=="f"+m.k)?`<button class="btn" data-act="fevdecall">今すぐ飾る</button>`:""}${L.pick?`<button class="btn primary" data-act="fevpick" data-v="${m.k}">衣装を選ぶ ▸</button>`:`<button class="btn primary" data-act="fevback" data-v="${m.k}">次へ ▸</button>`}</div>`;};
/* who this event has an outfit for: the five, and Baiyok and Pailin once they live here (Man, 30 Dec: "give theirs out too") */
const fvWho=(G,D)=>[...THAI_IDS.filter(id=>G.F[id]),...(D.two||[]).filter(id=>fvIn(G,id))];
const fvPic=(id,k)=>(festArt(id,k,"happy")||id+"_"+k)+".webp";
/* an outfit of the player's choice; the ones that have theirs are marked */
UPG_MODAL.fevpick=m=>{const L=fevOf(G,m.k),D=FXG.E[m.k],k=D.fit;setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>誰の衣装にする？</h2><div class="fvp">${fvWho(G,D).map(id=>`<button data-act="fevtake" data-k="${m.k}" data-v="${id}" ${(L.dress||{})[id]?"disabled":""}><img src="${ASSET}${fvPic(id,k)}" alt=""><b>${NM(id)}</b><small>${(L.dress||{})[id]?"所有":D.fitn(id)}</small></button>`).join("")}</div>`;};
const fvDress=(G,L,ids)=>{L.dress=L.dress||{};const n=ids.filter(id=>G.F[id]&&!L.dress[id]);n.forEach(id=>L.dress[id]=1);xmasNewLook(n);return n;};
const fvCardGive=(G,id)=>{G.cards=G.cards||{};if(!G.cards[id])G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};return {t:`カード ${CARDS[id].r} “${CARDS[id].t}”`,img:CARD_ART[id].f+".webp"};};
const fvDust=(G,n)=>{G.dust=(G.dust||0)+n;return {t:`星くず ✦ ${n}`};};
const fvCash=(G,n)=>{G.cash+=n;return {t:`お金 ฿${n.toLocaleString()}`};};
Object.assign(ACT,{
 fevplay:d=>FXG.play(d.k,d.v),fevback:d=>fevHub(d.v),fevscene:d=>FXG.story(d.k,d.v,()=>fevHub(d.k)),
 fevdec:d=>{const [at,s,n]=FEV_DEC[d.k].find(x=>x[1]===d.v);if(!decorOwned(G,s,"f"+d.k)){toast(`★ ${at}: ${n}`);return;}if(decorChoice(G,s)==="f"+d.k){toast(`「${n}」は使用中です。飾りページで変えられます`);return;}fevDecUse(G,d.k,s);save();AU.sfx&&AU.sfx("build");toast(`飾りが「${n}」になった`);render();},
 fevdecall:()=>{const M=UI.modal;if(!M||!M.got)return;M.got.forEach(g=>g.dec&&fevDecUse(G,M.k,g.dec));save();AU.sfx&&AU.sfx("build");toast("ジムを飾りました");render();},
 fevnode:d=>{const R=FXG.E[d.k].track.find(x=>x.at===+d.v),L=fevOf(G,d.k);if(R)toast(`★ ${R.at}: ${R.t}${L.st>=R.at?" · 獲得済み":""}`);},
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
const KD_B=[["象",0,0],["恐竜",1,0],["ハート",2,0],["ダーオ",3,0],["グローブ",0,1],["闘鶏",1,1],["はす",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{/* o.a: see-through */const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the button of what the child asks for, let go when the balloon fills its white shadow.
   No clock (Man, 30 Dec: "let it go on, faster and faster"): three hearts; a balloon that bursts or a child who waits too long costs one ---------- */
const kdSil=k=>{const id="kdsil"+k,C=kdSil.C||(kdSil.C={});if(C[id])return C[id];const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return null;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2],v=document.createElement("canvas");v.width=v.height=256;const x=v.getContext("2d");x.drawImage(im,c*q,r*q,q,q,0,0,256,256);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,256,256);return C[id]=v;};
const KDB=fxGame("fxkid1",{name:"ふうせんください",song:"rm_kid",go:"ふくらませ！",end:1,need:[30,75,140],win:"村じゅうの子に風船が行きわたった！",ok:"子どもたちはにこにこ",lose:"空気切れ。もう一度！",outT:2.2,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["テーウおばさん",320],
 tw:[{id:"giant",n:"クルー・デーンもほしい",s:"でっかい恐竜がもっと来る"},{id:"forget",n:"わすれんぼう",s:"すぐ見て！ 何を頼んだか忘れちゃうよ"},{id:"run",n:"いたずら風船",s:"よく手から離れる。つかまえて！"}],
 say:{w:[["fah","でっかい恐竜、飛んでったよ。クルー・デーン、まだつかまってる"],["mali","ぜんぶ配りました～ 残ったひもは、恐竜さんの三つ編みにしました"]],o:[["rin","ひとつにつき空気は二秒分です。リンが書いておきました"],["kati","カティ、口でもふくらませられるよ！ …ちょっとすわるね"]],l:[["ploy","たくさん割れたけど、プロイのせいじゃないわよ"],["kati","ふうせんより、パーンのほうがおもしろい！"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{
 tip:()=>"ほしがる絵を<b>長押し</b><br>白い形いっぱいになったら<b>離す</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small><b id="kdN">${S.n||0}</b> 個</small><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>配った数 ${this.st.n}個</span>`;},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");this.show();},
 /* the right button glows for the first three children, and again after a wrong one */
 show(){const S=this.st,el=RMK.q(this,".rmctl");if(!el||!S.cu)return;el.querySelectorAll("[data-kd]").forEach((b,i)=>b.classList.toggle("hot",S.cu.g||(S.n<3||S.help>0)&&S.ks[i]===S.cu.w));},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,last:-1,lw:-1,fell:0,hop:0,tk:0,help:0,sp:0,gn:0});this.next();},
 wait(){const S=this.st;return S.n<38?7-S.n*.13:Math.max(1.05,2.06-(S.n-38)*.012);},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.gn++;const g=S.gn%(this.is("giant")?5:9)===0;S.cu={q:KD_Q[q],w:g?-1:w,g,t:0,no:0,T:g?9:this.wait()+(S.n<2?3:0)};if(g){RMK.pop(this,S.W/2||180,(S.H||500)*.2,"巨大恐竜！ どのボタンでも長押し","p big");RMK.sfx("rgrush");}this.show();},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);const m=document.getElementById("kdN");if(m)m.textContent=S.n;},
 key(k){const S=this.st;if(S.run&&S.ks[+k]===S.run.k&&S.cu&&S.cu.w!==S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.cu.g?-1:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st,r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.9+24)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"つかまえた！","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||!S.cu)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s*(S.cu.g?1.5:1),d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.7;S.help=2;this.feed("m");this.show();S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"こっちがいい！","m");return;}
  /* far too small: it is not tied off yet, the same balloon can be filled again */
  if(b.s<.55){S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,X,Y-S.bw*.6,"もっと長く押して","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.06*fw?"p":Math.abs(d)<.14*fw?"g":"m",G0=S.cu.g;if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;S.n++;S.help=Math.max(0,S.help-1);
  if(G0&&q!=="m"){S.up.push({k:-1,x:X,y:Y,w:wb,q:null,t:0,solo:1,big:1});this.add(q==="p"?10:6,"p");if((S.hg=(S.hg||0)+1)<6)this.heal();S.lift=1.4;RMK.sfx("fvgiant");RMK.sfx("whrise8");RMK.pop(this,X,H*.24,S.lf<3||q==="p"?"本人ごと飛んでった！":"浮いた！","p big");RMK.burst(S,X,Y-S.bw*.6,34,["#7dd84a","#ffd34d","#fff"],340,300,.9,8);}
  else{this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
   RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`ぴったり ×${S.c}`:"ぴったり！"):q==="g"?"いいね":d<0?"ちょっと小さい":"ぱんぱん",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);
   /* now and then a perfect one slips out of the child's hand */
   if(!G0&&q==="p"&&!S.run&&S.n>(this.is("run")?0:4)&&Math.random()<(this.is("run")?.6:.16)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"飛んでっちゃう。タップでつかまえて！","g");}
   else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});}
  if(S.n%8===0){S.sp++;RMK.pop(this,W/2,H*.3,"もっと速くなるよ！","p big");RMK.sfx("rgrush");}this.next();},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);S.lift=Math.max(0,(S.lift||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  if(S.cu){const c=S.cu;if(!S.b)c.t+=dt;else c.t+=dt*.35;c.no=Math.max(0,c.no-dt);if(c.t>c.T&&!S.b){S.c=0;S.fell=.6;RMK.pop(this,S.kx,H*.42,c.g?"浮かばない…":"もう待てないよ","m");RMK.sfx("lose");S.cu=null;if(this.hurt())return;this.next();}}
  if(S.b){S.b.t+=dt;S.b.s+=dt*(S.n<66?.6+S.n*.021:Math.min(3.6,2+(S.n-66)*.02))*(S.fv>0?1.2:1)*(S.cu&&S.cu.g?.62:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.22:1.15)){S.b=null;S.hold=null;S.c=0;S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"パンッ!!","m big");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);if(this.hurt())return;}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.22*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10)S.run=null;}},
 last(){const S=this.st;S.b=null;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber: now and then the giant one takes him along for a moment */
  const dx=W*(wide?.78:.86),dh=ch*1.2,li=S.lift>0?Math.sin((1.4-S.lift)/1.4*3.1416)*H*.5:0;fvSh(x,dx,gy,dh*(li?.3:.45));if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",li?4:S.b?3:0,li?1+Math.floor(now/120)%2:Math.floor(now/(S.b?120:300)),dx,gy-li-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,g=S.cu&&S.cu.g,big=S.bw*(g?1.5:1),pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(S.phase==="play"&&S.cu&&!(S.cu.no>0)){/* its white shadow: the size it has to reach */const hid=this.is("forget")&&S.cu.t>1.15&&!S.b,v=!hid&&(!S.b||S.b.k===S.cu.w)&&kdSil(S.cu.w),w=big*.9,d=S.b?Math.abs(S.b.s-.9):1,near=d<(S.fv>0?.12:.06);if(v){x.save();x.globalAlpha=near?.95:S.b?.62:.4+.1*Math.sin(now/220);x.imageSmoothingEnabled=true;x.drawImage(v,X-w*1.05/2,Y+S.bw*.02-w*1.02,w*1.05,w*1.05);x.restore();}
    if(S.b&&S.b.k===S.cu.w){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,big*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});if(near){const R=w*.62,cy=Y-w*.5;for(let i=0;i<14;i++){const a=i/14*6.283+now/300;fvR(x,X+Math.cos(a)*R-6,cy+Math.sin(a)*R-6,12,12,"#120c22");fvR(x,X+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8,"#ffd34d");}fvT(x,"離して！",X,Math.max(60,Y-w*1.12),30,"#ffd34d");}else if(S.n<3&&S.b.s<.84)fvT(x,"そのまま…",X,Math.max(60,Y-w*1.12),22,"#fff");else if(S.b.s>1)fvT(x,"割れそう！",X,Math.max(60,Y-w*1.12),24,"#ff8a8a");}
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
const KD_PH=[["ワイクルー",1,1,[[0,4],[0,2,4]]],["ワニの尾払い",2,4,[[0,2,4,6],[0,3,6]]],["ハヌマーン、指輪を捧ぐ",3,3,[[0,2,4,6],[0,1,4,6]]],["象の鼻折り",4,4,[[0,2,4,6,7],[0,3,4,6,7]]]];
const KD_ES=[.36,.33,.305,.285];/* an eighth, move by move: it picks up speed */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"ちびっこムエタイショー",song:null,go:"リズムを見て！",ask:"先頭は誰にする？",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[18,40,62],win:"恐竜、7歳児に敗れる！",ok:"お客さんが総立ち",lose:"全員ころんだ。でもお客さんは大喜び",outT:3.6,nofz:1,fd:9,fg:[.1,.06,.08],cut:i=>i+"_kid.webp",rv:["クルー・デーン",100],
 tw:[{id:"fast",n:"早打ち太鼓",s:"ぜんぶ速くなる"},{id:"dark",n:"ステージの明かりが消えた",s:"後ろ半分は見えない。耳をすまして"},{id:"new",n:"クルー・デーンの新作",s:"どの小節もいつもと違うリズム"}],
 say:{w:[["kati","クルー・デーン、ソムタム屋さんの前までころがってったよ！"],["rin","恐竜が、また絶滅しました"]],o:[["mali","いちばん前のおばあちゃん、拍手しすぎて入れ歯がとれちゃいました～"],["fah","ひとつぶん寝てたけど、それでもリズム合ってたよ"]],l:[["ploy","足をまちがえた子がいたわ。…プロイだけど"],["kati","みんなでいっしょにころんだから、そろってたよ！"]]},img:["bg_kidstage.webp","kid_balloons.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"クルー・デーンがミットをたたくと、切り紙が流れてくる<br>金の輪に来たら <b>タップ！</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"リズムを見て":"こどもの日ショー"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">えいっ！</button>`);},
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
  const q=d<.095?"p":"g";h.r=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.26;S.dx=.2;S.mp=h.p;S.fly.push({k:h.k,t:0,x:S.rx,y:S.ly});RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.rx+20,S.ly-46,q==="p"?(S.c>4?`ぴったり ×${S.c}`:"パーフェクト！"):"わかった",q);RMK.burst(S,S.rx,S.ly,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);if(h.z)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,W=S.W,H=S.H;this.frame(dt);S.ly=H*(W>H*1.2?.3:.33);S.rx=W*(W>H*1.2?.24:.2);S.dxx=W*(W>H*1.2?.72:.84);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);for(const f of S.fly||[])f.t+=dt;S.fly=(S.fly||[]).filter(f=>f.t<.4);if(S.phase!=="play")return;
  const A=this.at(S.t),e=A.i*8+Math.floor(A.u);if(e!==S.e){S.e=e;const s=e%8,P=A.p>=0?S.ph[A.p]:null,hit=P&&!A.a&&P[3][A.s].includes(s),b=Math.max(0,A.i-1),c=KD_CH[b%8],m=KD_LD[b%8][s],E=A.e;
    fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.a?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*E*.9));}});
    if(hit)S.dh=.2;
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"さん、に、いち":A.a?"タップで返して！":P[0];if(P&&!A.a&&A.s===0){RMK.pop(this,W/2,H*.5,P[0]+"!","p big");RMK.sfx("rgcrowd");}RMU.H=0;}}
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
   fvT(x,A.p<0?"切り紙がこっちへ流れてくるよ":A.a?"輪に来たらタップ！":"クルー・デーンの番",W/2,y+bh/2+26,18,A.a?"#ffe9b0":"#e6dcff");
   if(A.p<0){const n=3-Math.min(2,Math.floor(A.u/2.67));fvT(x,String(n),W/2,H*.56,70,"#ffd34d");}
   if(this.is("dark")){x.save();x.fillStyle="rgba(8,4,18,.42)";x.fillRect(0,y+bh/2+36,W,H);x.restore();}}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"テーウおばさん",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"シャモティラヌス",mali:"プウィアンゴサウルス",rin:"シャモサウルス",ploy:"キンナリーミムス",fah:"プシッタコサウルス"})[id]||"恐竜",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"好きな恐竜衣装1着",pick:1,give:()=>({t:"恐竜衣装を1着えらべる",img:"kati_dino.webp"})},{at:8,t:"✦20 と ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 と ฿2,000",nk:1};}},{at:13,t:"恐竜衣装をもう1着",pick:1,give:()=>({t:"恐竜衣装をもう1着えらべる",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"全員の恐竜衣装とSSRカード",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;L.twk=absWeek(G);return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"ふうせんください",s:"白い形いっぱいに",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"ちびっこムエタイショー",s:"聞いて、叩き返す",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 /* Man, 30 Dec: "too short, too quick into the fantasy, some only say one line; the ending should move people and remind us of the child in all of us".
    So: a morning first, one clear rule (the light beside the lens: five real smiles at once), everybody talks and answers, and the last picture is about the manager. */
 scenes:{
  a:{n:"チャイじいちゃんのカメラ",bg:"kidday",look:"train",steps:G=>[
   kdN("こどもの日の朝。シリチャイジムは門を開けて、村じゅうの子どもを迎え入れた。午後はムエタイのショー、それに風船も全員に無料だ。"),
   {n:"coach",t:"子どもが三十人に、ワシがひとり。…ゆうべは一睡もできんかった。"},
   kdA("kati","楽しいじゃないですか、先生！ もう八回もサンドバッグを蹴って見せたのに、まだおねだりされます！"),
   kdA("ploy","八回？ 午後のショーの体力、残ってるの？ …先に水を飲みなさい。"),
   kdA("mali","マリ、風船を二十個ふくらませました～ 十九個、割れました。"),
   kdA("fah","残りの一個は、ファーが見張ってるから。安心して。"),
   kdN("パンッ。"),
   kdA("fah","…なくなっちゃった。","surprised"),
   kdN("そのとき、リンが物置から出てきた。ほこりをかぶった、古い木箱を抱えている。"),
   kdA("rin","マネージャー、巻き尺をさがしに入ったら、この箱がありました。ふたに、チャイじいちゃんの名前が書いてあります。"),
   kdN("中には、古いフィルムカメラがひとつと、小さな紙切れ。その字は、ひと目でわかった。あなたのじいちゃんの字だ。"),
   kdA("rin","「フィルムは残り二枚。こどもの日にだけ使えます」と書いてあります。"),
   kdA("ploy","ほかの日に使ったら？","pout"),
   kdA("rin","次の行に「忠告はしたぞ」とあります","surprised"),
   {n:"coach",t:"そのカメラ…とっくになくなったと思ってた。チャイさんの宝物でな。なんでその二枚を残してたのか、誰にも言わなかった。"},
   kdA("kati","じゃあ、撮りましょうよ！ ちょうど今日はこどもの日だし、わたしたち、こどもの日の集合写真、一枚もないんです！"),
   kdA("mali","撮りたいです～ 食堂に飾りましょう。"),
   kdA("fah","いいけど、ファーは端っこね。すぐ逃げられるように。"),
   kdA("kati","マネージャーもいっしょに入ってください！"),
   {choice:[{t:"「撮っておいで。ここで見てるから」",then:[kdA("mali","じゃあ、次の一枚はいっしょですよ～ 約束です。")]},{t:"「もう大人だから、こどもの日の写真には似合わないよ」",then:[{n:"coach",t:"…その言葉、昔このジムで、ある子から聞いたことがある。ずいぶん昔の話だ。"}]}]},
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"私が撮る。フィルムカメラなら使えるわ。…もう少し寄って。ファー、フレームから出てる。"},kdA("fah","わざとだもん。")]:[{n:"coach",t:"よし、ワシが押そう。もうちょい寄れ、寄れ。"}]),
   kdN("五人がリングの前に並ぶ。朝の光がちょうどいい。リンが数えはじめた。いち…に…"),
   kdSh(),kdN("カシャ",{show:[]}),
   kdN("白い光が庭じゅうを包み、ピンクの煙がもくもくと立ちこめて、誰も見えなくなった。"),
   {n:"coach",t:"げほっ、げほっ… 全員いるか！ 名前を言え！"},
   kdN("名前を言う者はいない。聞こえるのは、せきが五つ。…思ったより、ずっと小さい。",{show:[]}),
   kdN("煙がゆっくり晴れていく。五人が立っていた場所にいたのは、腰の高さくらいの女の子が五人。七歳くらいだろうか。"),
   kdIn("kati","わあ！ サンドバッグ、なんで大きくなったの？ …もしかして、カティがちっちゃくなった？"),
   kdIn("mali","マネージャー…今日はどうしてそんなに背が高いんですか？"),
   kdIn("rin","柱で測りました。全員ちぢんでいます。百二十センチです。"),
   kdIn("ploy","みんな落ちついて。いちばんお姉さんなのは私よ。お水を取ってきてあげる。…誰か、取って。届かない。"),
   kdIn("fah","体、かるーい！ 見てて、この柱のぼれるよ！"),
   {n:"coach",t:"登るな！ マネージャー、まずあの子を捕まえろ！"},
   ...(fvIn(G,"pailin")?[kdN("ちょうどそのとき、ファイルを手にしたパイリンが門をくぐってきた。足を止め、紫の髪の子を、ずいぶん長いこと見つめていた。"),{n:"pailin",l:"casual",f:"sad",t:"…プロイ。"},kdK("ploy","パイリンお姉ちゃん、なんでそんなに大きいの？","surprised"),{n:"pailin",l:"casual",t:"大人になったのよ。…おいで。片方ほどけてる。編み直してあげる。"}]:[]),
   kdN("自分のことは、ちゃんと覚えている。でも心も七歳に戻っていた。その結果、五人は五つの方向へ走っていった。"),
   kdK("rin","カメラの裏に続きがあります！「元に戻りたければ、全員が同時に笑ったときに二枚目を撮ること。心からの笑顔に限る」"),
   kdK("kati","かんたんだよ！ みんな笑って！ いち、に、さん、いーっ！"),
   kdN("レンズの横に、小さなランプが五つ並んでいる。ぜんぶ赤だ。"),
   kdK("rin","だめです。作り笑いだって、カメラにばれてます。"),
   {n:"coach",t:"フィルムはあと一枚。失敗できんぞ。…それに午後のショーはどうする。村じゅうの子が待ってるんだぞ！"},
   kdK("mali","ショーは、わたしたちが出ます。型はぜんぶ覚えてるの。足が短くなっただけ。"),
   kdK("kati","うん！ 風船も自分たちで配る！ 子どもがどれをほしいか、今ならわかるもん！"),
   kdN("クルー・デーンはしばらく黙っていた。それから物置に入っていき、出てきたときには、冷蔵庫くらいある空気の恐竜になっていた。"),
   kdC("…子どもたちを驚かせようと思って借りたんだ。笑ったやつは腕立て二十回。"),
   kdN("五人がいっせいに笑いころげた。レンズの横のランプが三つ、緑にまたたいて、消えた。"),
   kdK("rin","見ましたか！ 今、三つ緑になりました！ 五人いっしょに本当に笑えたら、撮れます！"),
   ...(kdTani(G)?[kdT("わらわも一着もろうた。二着のほうが安いと店の者が言うての。…じろじろ見るでない。"),kdK("fah","あの恐竜、浮いてる！")]:[]),
   {choice:[{t:"「じゃあ、今日は思いっきり遊ぼう」",then:[kdK("kati","やったー！ マネージャーが言ったんだからね！ 取り消しなし！")]},{t:"「今日は、みんな好きなことをして遊んでいいよ」",then:[kdK("ploy","…みんな、ですか","surprised"),kdK("ploy","先に聞いとくの。あとで気が変わるといけないから。")]}]},
   kdN("というわけで、今日の仕事はひとつだけ。最後の一枚を使う前に、七歳の子五人を、同時に心から笑わせること。")]},
  b:{n:"五つめのランプ",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("午後二時。テーウおばさんが体育館にゴザを敷いて、お昼寝の時間。誰ひとり寝ていない。"),
   kdK("rin","朝から四回、緑になりました。でも、五つそろったことは一度もありません。"),
   kdK("kati","どれがつかないの？"),
   kdK("rin","書いてあります。一度もついていないのは、マリのランプです。"),
   kdN("みんながマリを見た。朝からずっと、にこにこしている子を。"),
   kdK("mali","えっ？ 笑ってますよ。ずーっと笑ってます。"),
   kdK("ploy","ほんとに笑ってるじゃない。カメラが壊れてるんじゃないの？"),
   kdN("マリはマットを見つめた。口はまだ笑っている。でも指が、スカートのすそをくしゃくしゃにねじっていた。"),
   kdK("mali","マリが笑ってたら、大人が疲れないでしょ。だから先に笑っておくの…ずっと前から。"),
   kdK("kati","でも、マリは疲れてないの？"),
   kdN("マリは黙りこんだ。その質問を、初めて聞いたみたいに。"),
   {choice:[{t:"「今日はこどもの日。笑わなくてもいいよ」",then:[kdN("マリは長いこと考えて、できるかぎりの不機嫌な顔をしてみた。"),kdK("mali","こう…ですか？ 誰も、怒ってませんよね？","pout"),kdK("kati","怒ってないよ！ すっごくかわいい！ カティもやる！","pout"),kdN("五人でふくれっ面を見せ合うこと三秒。最初に吹き出したのは、マリだった。")]},{t:"マリに変な魚の顔をしてみせる",then:[kdN("マリは二回まばたきして、ぷっと吹き出した。赤いソーダが鼻から出た。"),kdK("mali","マネージャー、ハゼそっくり！")]}]},
   kdK("rin","つきました！ マリのランプ、緑です！"),
   kdK("ploy","じゃあ、あとは同時にするだけでしょ。なんでそろわないの？"),
   kdK("fah","だってみんな別々に遊んでるもん。ファーは屋根、カティはサンドバッグ、プロイはお店屋さん。"),
   kdK("ploy","ごっこじゃないわ。本当に売ってるの。扇風機の前、五バーツ。","pout"),
   kdK("kati","じゃあ、みんなでおなじことしようよ！ かくれんぼ！"),
   kdN("マットの上が、一瞬しんとした。"),
   kdK("ploy","…やったことない。かくれんぼって、さがしてくれる人がいるでしょ。"),
   kdK("rin","リンはひとりでやったことがあります。自分で隠れて、自分でさがすんです。毎回見つかりました。"),
   kdK("fah","ファー、一回、夕方ずっと隠れてたことある。…誰もさがしに来なかった。"),
   kdK("kati","じゃあカティが鬼！ ぜったい全員見つけるって約束する。誰も忘れられたりしないよ！"),
   kdN("十まで数えるカティの声が体育館にひびく（七は飛ばした）。サンドバッグの後ろ、リングの下、それから恐竜の中から、くすくす笑いが聞こえる。"),
   kdC("…ワシのしっぽの中にいるのは誰だ。"),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"うち、隠れるのうまいよ！ …笑い声でかすぎて、最初に見つかったけど。"}]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",f:"flustered",t:"グローブの棚の中です。ごめんなさい…開かなくなりました。"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…最初からこの柱の後ろ。誰も気づかん。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",f:"pout",t:"I'm not hiding. 木の後ろに座ってるだけよ。…カティには言わないで。"}]:[]),
   kdN("カティはひとりずつ見つけていく。みんな、隠れているときより、見つかったときのほうが大きな声で笑った。プロイでさえも。"),
   kdK("ploy","なんで見つけたの？ すごく上手に隠れたのに！"),
   kdK("kati","だって、本気でさがしたもん！"),
   kdK("rin","四つつきました！ あとひとつ。…誰のですか？"),
   kdN("リンがノートから顔を上げ、ひとりずつ指を折って数える。最後の指が、自分をさした。"),
   kdK("rin","…リンのです。書くのに夢中でした。"),
   kdK("mali","じゃあ次は書かなくていいですよ、リンお姉ちゃん～ みんなで覚えておくから。"),
   kdK("rin","もし、忘れたら？"),
   kdK("fah","忘れたら、もう一回遊べばいいじゃん。かんたん。"),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"撮っておいたわよ。十二枚。…今日は、書かなくていい。"}]:[]),
   kdN("リンは手の中のノートを長いこと見つめ、クルー・デーンの机まで歩いて、そこに置いた。午後の日が傾きはじめている。残り時間は、あまりない。")]},
  c:{n:"最後の一枚",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("夕方六時。村の子どもたちは風船をひとつずつ持って帰っていく。片づけを手伝いに残ったのは三人だけ。庭がゆっくりと静かになる。"),
   kdK("kati","今日、もう終わっちゃう。…もうちょっと遊べないの？","sad"),
   kdK("rin","日が沈むまで、あと十分です。暗くなったら写りません。"),
   kdN("五人がリングの前に並んだ。朝と同じ場所だ。カメラの後ろには、恐竜のクルー・デーン。"),
   kdK("fah","撮ったら、大人に戻っちゃうんだよね？"),
   kdN("誰も答えない。リングのポールに結んだ風船が、風でそっとぶつかり合った。"),
   kdK("kati","カティね、七歳のとき、誰とも話せなかったの。…でも初めてサンドバッグをたたいたら、すっごくいい音がして、自分で笑っちゃった。"),
   kdK("kati","今は毎日たたいてるけど、忘れてた。あの音がするだけで、うれしかったこと。"),
   kdK("ploy","大人はこわいものなんてないと思ってた。大きくなって、やっとわかったの。…大人もこわいのよ。言える相手がいないだけで。"),
   kdK("rin","リンは昔、自分と約束しました。大人になったら、毎日ごはんの前にアイスを食べるって。…まだ一度もやっていません。"),
   kdK("mali","誰かに「疲れてない？」って聞いてほしかったの。…今日、聞いてもらえました。"),
   kdK("fah","ファーは、誰かに見つけてほしかっただけ。今日、見つけてもらえた。"),
   ...(fvIn(G,"pailin")?[kdN("パイリンがしゃがんで、プロイと目の高さを合わせた。"),{n:"pailin",l:"casual",f:"sad",t:"プロイが本当に七歳だったころ、私は練習ばかりだった。覚えているのは、いつも後ろを走ってくる小さな子がいたことだけ。"},kdK("ploy","追いかけてたよ。お姉ちゃんが速かったの。"),{n:"pailin",l:"casual",t:"…今はね、走るのが遅くなったの。となりを歩きましょう。"},kdN("小さな手がのびて、何も言わずにパイリンの小指をにぎった。")]:[]),
   kdK("kati","マネージャーは？ 七歳のとき、何になりたかった？"),
   {choice:[{t:"「選手になりたかった」",then:[kdK("kati","じゃあ、だいたいかなったね！ 今は選手が五人もいるもん！")]},{t:"「恐竜になりたかった」",then:[kdK("fah","えー、クルー・デーンに取られちゃったじゃん。"),kdC("…あとで貸してやる。")]},{t:"「もう覚えてない」",nk:1,then:[kdK("mali","だいじょうぶです～ その子は、まだ覚えてると思うの。誰かに聞いてもらえるのを、待ってるだけ。")]}]},
   kdN("ジムの屋根に、最後のひとすじの日ざしが残っている。"),
   kdK("kati","じゃあ約束ね。大きくなっても、今日のこと忘れちゃだめだよ！"),
   kdN("カティが小指を出した。ほかの四本も加わって、からまってひとつの団子になる。どれが誰の指か、もう誰にもわからない。"),
   kdC("いくぞ… いち… に… おわっ——！"),
   kdN("クルー・デーンが自分のしっぽにつまずき、三回転して子どもたちの目の前で止まった。着ぐるみの空気が長い長い音を立てて抜けていき、最後に「ぷぅ」と鳴った。"),
   kdN("五人が、いっせいに笑った。誰も数えていない。誰も頑張っていない。レンズの横のランプが、五つとも緑になった。"),
   kdSh(),kdN("カシャ",{cg:"ssr_kidday"}),
   kdN("ピンクの煙がゆっくり晴れていく。今度は、グローブがちょうどいい。",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"…戻りました。元の大きさです。"},
   {n:"rin",f:"happy",l:"train",relook:1,t:"全員います。…不思議ですね。一ページも書いていないのに、ぜんぶ覚えています。"},
   {n:"fah",f:"happy",l:"train",relook:1,t:"ファーも覚えてる！ ねえ、かくれんぼの続き、やりたい人？"},
   {n:"ploy",f:"pout",l:"train",relook:1,t:"ファー、もう大人なんだから——…で、鬼は誰？"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"マリはちょっと休みますね～ 今日は、疲れちゃいました。"},
   kdN("「疲れた」という言葉を、マリがこんなにすんなり口にしたのは初めてだった。みんなが少しずつ詰めて、輪の真ん中に席をつくった。"),
   kdN("その夜、リンが現像した写真を台所に干した。だんだん浮かび上がる絵を、みんなで囲んで見つめる。"),
   {n:"rin",f:"surprised",l:"train",t:"待ってください。…後ろの列に、子どもが四人います。でも夕方まで残っていた村の子は、三人だけでしたよね。"},
   {n:"kati",f:"surprised",l:"train",t:"いちばん大きく笑ってるこの子、誰？ 立ってるのは…ここ、マネージャーが立ってた場所ですよ。"},
   kdN("クルー・デーンは写真を手に取り、ずいぶん長いこと、近くで見ていた。",{cg:"ssr_kidday"}),
   {n:"coach",t:"ある年のこどもの日にな、チャイさんが集合写真を撮ろうとしたら、ひとりだけ入ろうとしない子がいた。腕を組んで「もう大人だから撮らない」って。…七歳だったよ。"},
   {n:"coach",t:"チャイさんは笑って、最後の二枚をしまっておいた。いつかあの子が、自分から写真に入りたくなる日が来るってな。"},
   kdN("木箱の底の下に、もう一枚、紙が入っていた。朝は誰も気づかなかったものだ。"),
   kdN("「孫へ。大人でいることに疲れた日は、この子と遊びに寄っておくれ。どこにも行っちゃいないよ。いつだって、ジムで待っているからね。　じいちゃんより」"),
   kdN("しばらく、台所では誰も口をきかなかった。マリが椅子をひとつ寄せてくれて、そのとなりに座った。"),
   {choice:[{t:"「…写真、もう一回見せて」",then:[{n:"kati",f:"happy",l:"train",t:"どうぞ。好きなだけ見てください。わたし、急いでませんから。"}]},{t:"「さっき、鬼は誰だったっけ。かくれんぼの」",then:[{n:"fah",f:"happy",l:"train",t:"あんたもやるの！？ みんな、マネージャーもやるって！"},{n:"ploy",f:"happy",l:"train",t:"…じゃあ、百まで数えるわ。ちゃんと隠れられるように。"}]}]},
   kdN("写真は食堂の壁に飾られた。写っているのは、七歳の子が五人と、恐竜が一頭。そして、やっと写真に入ってくれた子が、もうひとり。"),
   {n:"mali",f:"playful",l:"train",t:"ところで…先生の恐竜の着ぐるみ、わたしたちのサイズもありますか～？"},
   {n:"coach",t:"…五着借りると、安くしてくれるそうだ。"}]}}});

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
const CNL=fxGame("fxcny1",{name:"梅花柱の獅子",song:"rm_lion",go:"ドン、チャン！",end:1,need:[40,120,260],win:"福、福、福！",ok:"お尻もついてきてる",lose:"頭は左へ、お尻は右へ",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["ホン",480],
 tw:[{id:"sway",n:"ゆれる柱",s:"足場が左右に動く。見きわめて跳ぼう"},{id:"fuse",n:"お尻に爆竹",s:"同じ柱に長くいると、爆竹が鳴る！"},{id:"feast",n:"レタスだらけ",s:"柱ふたつごとに、かぶりつける"}],
 say:{w:[["fah","お尻はまちがえない。まちがえるのは頭"],["kati","ぜんぶの柱に乗れた！ まだ息してない"]],o:[["fah","曲がるなら先に言ってよ"],["kati","ファーの文句、太鼓よりうるさい。"]],l:[["kati","カティは三つ数えるのに、ファーは二つなの。"],["fah","この中、暗いし、ソムタムのにおいがする"]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
/* no clock (Man, 30 Dec): it goes on, faster and faster, until the lion has come down three times. From pole 15 the next pole sways, from pole 30 a fuse burns */
fvAdd(CNL,{
 tip:()=>"弧が次のクッションに届くまで<b>長押し</b>、そこで<b>はなす</b><br>お尻が落ちたら、もう一度タップ！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small>柱 <b id="lnN">${S.i||0}</b></small><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>到達 ${this.st.i}本</span>`;},
 ft(){return Math.max(1.35,2.5-this.st.i*.02);},
 sway(){return this.is("sway")||this.st.i>=15;},fuse(){return this.is("fuse")||this.st.i>=30;},
 /* every ten poles a word and more speed; every fifteen a heart back */
 mile(){const S=this.st,e=document.getElementById("lnN");if(e)e.textContent=S.i;const m=Math.floor(S.i/10);if(m>(S.ml||0)){S.ml=m;RMK.pop(this,S.W/2,S.H*.16,S.i>=30&&m===3?"お尻に爆竹！":m===2?"柱がゆれはじめた！":`${m*10}本！ もっと速くなる`,"p big");RMK.sfx("lnroar");RMK.sfx("rgrush");}const h=Math.floor(S.i/15);if(h>(S.hl||0)){S.hl=h;this.heal();}},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">長押しして、はなす</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0,ml:0,hl:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"引っぱり上げた！","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"足りない！":"行きすぎ！","m");return;}
  S.i++;this.addP();this.mile();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"お尻が落ちた！","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`ど真ん中 ×${S.c}`:"ど真ん中！","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"獅子の目が光った！","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"しがみついた！","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"レタスをがぶり！","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"飛びヒザで柱を越えた！","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.sway()&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*(this.is("sway")?.27:Math.min(.24,.1+(S.i-15)*.01));}
  if(this.fuse()&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>this.ft()){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"ドカン！ お尻がこげた","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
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
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"タップ！":"お尻…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"福",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"旧正月エキシビション",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>ホンと戦うのは？</h2><p class="center meta">エキシビション2ラウンド · 戦績にも疲労にも影響なし</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin").map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${fvPic(f.id,"cny")}" alt=""><b>${esc(f.name)}</b><small>${f.injury?"けがで休み":`パワー ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
/* L.hl: how often she has lost; she trains in between */
function cnHong(id,fx){const f=G.F[id];if(!f)return;const lv=Math.min(6,(fevOf(G,"cny")||{}).hl||0),t=clamp(ovr(f.a)-.6+lv*.35,4,22),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"ホン",full:"ホン（青鳳獅子舞団）",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"梅花柱蹴り",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[[id,old||null]];f.__ladFx=fx||null;f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;delete f.__ladFx;if(w==="A")L0.hl=(L0.hl||0)+1;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"ホン",img:"hong"+(s?"_smile":""),t});const W=[["その脚なら、うちの一座で一番高い柱に立たせるわ","ホンがみかんをひとつ放った"],["また負けた…いいわ。来年も来る理由ができた","ホンは太鼓より大きな声で笑った"]],E=[["力はある。でも足がまだ重い。柱に登ってから、また来て","ホンはみかんを渡し、梅花の柱を指さした"],["今回はわたしの勝ち。次はわからない。あなた、わたしの間合いを読みはじめてたでしょう","勝ったのに、ホンは靴ひもを結び直している"]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)}の勝ち！ 獅子の太鼓が通りじゅうに鳴り響く`:w==="D"?"レフェリーが二人の手を同時に上げ、ちょうど爆竹が鳴った":"ホンの勝ち。でもお客さんは両方のコーナーに拍手を送った"},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
/* fest_gang.js: the envelope before the bout */

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"ホン",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · 一人 ฿${per.toLocaleString()} (合計 ฿${(per*n).toLocaleString()} · 士気 +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["ふつうの赤い封筒",[cnN("ぺらぺらの封筒。それでもみんな両手で受けとった"),cnG("ploy","200バーツ…額に入れて飾っておくわ","happy"),cnC("ワシのは空じゃ。「ツケで」と書いた紙が入っとる")]]),go(1000,9,["金ふちの封筒",[cnN("五つの封筒が同時に破られ、一秒だけ静かになった"),cnG("kati","一生使いません！ …半分だけなら使ってもいいかな"),cnG("mali","マリはもう、みんなのお菓子を買っちゃいました～")]]),go(3000,14,["龍の封筒",[cnN("封筒が厚くて、テーブルにひとりで立った。プロイは手で重さを量り、そっと置いた"),cnG("ploy","マネージャー…座って。帳簿の話をしましょう","pout"),cnG("rin","でも今夜は、その話はなしです。まず食べましょう")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"赤い立ち襟ジャケット",mali:"青花の白磁",rin:"翡翠の竹もよう",ploy:"紫のチャイナドレス",fah:"金獅子カンフー",prod_B:"緑の蓮のチーパオ",pailin:"青い鶴の上着"})[id]||"旧正月",two:["prod_B","pailin"],
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),...(fvIn(G,"prod_B")?[{f:"baiyok_cny_sheet.webp"}]:[]),...(fvIn(G,"pailin")?[{f:"pailin_cny_sheet.webp"}]:[]),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"好きな旧正月衣装1着",pick:1,give:()=>({t:""})},{at:8,t:"✦20 と ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 と ฿5,000",nk:1};}},{at:13,t:"SRカード「獅子」",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"衣装もう1着と ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"全員の衣装とSSRカード",give:(G,L)=>{fvDress(G,L,THAI_IDS);/* theirs wait in the cabinet if they have not moved in yet; only shown once they have */const T=["prod_B","pailin"].filter(id=>!L.dress[id]);T.forEach(id=>L.dress[id]=1);L.pick=0;L.tani=1;L.twk=absWeek(G);return [fvCardGive(G,"fev_cny"),...T.filter(id=>fvIn(G,id)).map(id=>({t:`${NM(id)} · ${FXG.E.cny.fitn(id)}`,img:fvPic(id,"cny")}))];}}],
 acts:[{id:"lion",n:"柱の上の獅子",s:"何本まで行ける？",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"ホンとエキシビション",s:"負けるたびに強くなって戻ってくる",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}},{id:"gang",n:"ヘルメット団から太鼓を取り返せ",s:"3人チーム・5関門",img:"npc_gang_group.webp",pos:"50% 4%",lock:(G,L)=>L.seen.b?"":"★8で開放",open:cb=>ggOpen(cb)}],
 scenes:{
  a:{n:"お尻のない獅子",bg:"cnypoles",look:"train",steps:G=>[
   cnN("春節の十日前。川沿いの通りの両側に赤い提灯がずらり。今年は市場から、シリチャイジムに手伝いの声がかかった。"),
   cnTr("rin","予定表によると、当日の夜は梅花樁の上で獅子舞があります。高さ二メートル半、九本です。"),
   cnTr("kati","獅子舞！ 見たいです！ どこの一座が来るんですか？"),
   cnN("通りの向こうから太鼓の音。一頭の獅子がやってきて、みんなの前で止まった。前半分は、とても立派。後ろ半分は、地面を引きずっている。"),
   cnTr("fah","この獅子にはお尻がない","surprised"),
   cnN("獅子の頭を外したのは、きりっとした女の人だった。ぺこりと一度、頭を下げる。"),
   cnH("私はホン。鳳凰獅子舞一座の座長です。みっともないところを見せて、ごめんなさい。"),
   cnH("お尻役は、きのうタピオカ屋をやるって辞めちゃって。今、一座には私ひとり。"),
   cnTr("mali","おひとりで…？ じゃあ、本番の夜は？","sad"),
   cnH("獅子は二人で一頭。頭が目で、お尻が足。お尻がいなければ、中止するしかない。"),
   cnTr("ploy","中止にしたら、一座はどうなるの？"),
   cnH("そしたら、おしまい。…六十年前におじいちゃんが作った一座なの。たぶん、私が最後のひとり。"),
   cnN("誰も何も言わない。提灯がふれ合う、小さな音だけがする。"),
   cnTr("kati","カティが手伝います！ 頭をやらせてください。跳ぶの、得意なんです！"),
   cnH("あなたが頭をやってくれるなら、私は太鼓に回れる。…でも、お尻は誰が？"),
   cnN("みんなが、ゆっくりとファーのほうを向いた。"),
   cnTr("fah","なんで見るの。ファーは誰のお尻にもならないよ。","pout"),
   cnTr("rin","お尻役に必要なのは、強い足、いいバランス、それから前の人を持ち上げる力です。ジムで三つそろっているのは、ひとりだけです。"),
   cnTr("fah","…ほめたって、なんにも出ないよ。","flustered"),
   cnTr("kati","ファー～、お尻やって！ 後ろがほかの人だと、こわくて跳べないよ。"),
   cnN("ファーが三秒だまった。ファーにしては、すごく長い。"),
   cnTr("fah","…今年だけだからね。"),
   cnN("五分後。頭はみかんの屋台へ、お尻はお餅の屋台へ。獅子はどんどん伸びて、布がぴんと張った。",{cg:"ssr_cny_lion"}),
   cnTr("rin","全長が60センチ伸びました","surprised"),
   cnTr("ploy","布代は誰が払うの","angry"),
   cnH("…前の人がタピオカ屋になった理由、わかってきたかも。"),
   {n:"coach",t:"ムエタイとそっくりだな。目が見たら、足もいっしょに動かなきゃならん。"},
   cnH("気を抜いたとたんに倒れるところは、同じね。…わかった。本番まで、毎日夕方に教える。",1),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"九歩歩いて、頭を二回振った。…一回見たから、もう覚えた。カティに動きを描いてあげる。"}]:[]),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"二メートル半から落ちても、痛いけど死にはしない。計算したわ。…通り全体に敷けるだけのマットを探してくる。"},cnTr("ploy","計算が終わっても、まだ心配なのね、お姉ちゃん。")]:[]),
   cnH("私と手合わせしたい人は、いつでもどうぞ。もうずっと、本気で誰かと打ち合ってないから。"),
   {choice:[{t:"「うちのジムが引き受けよう」",then:[cnH("ありがとう。…報酬はみかん二箱ね。それしかなくて。",1),cnTr("mali","みかん、大好きです～ マリがジムを代表していただきます。")]},{t:"「先に契約書を見せて」",nk:1,then:[cnTr("ploy","よく言ったわ。"),cnH("条項はひとつだけ。誰かが落ちたら、私が責任を取る。",1),cnTr("ploy","…思ったより、ましね")]}]},
   cnN("その夜、梅花樁が九本、ジムの庭の真ん中に立てられた。カティは一本目に登って立ち、ファーは二本目に登って寝た。")]},
  b:{n:"太鼓はどこへ",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("本番の三日前。練習が終わって、カティはいちばん高い柱に座り、足をぶらぶらさせている。ファーはとなりの柱に、猫みたいに寝そべっていた。"),
   cnTr("kati","ファー、誰のお尻にもならないって言ってたのに、練習、毎日来てるよね。"),
   cnTr("fah","中って暗くてさ、なんにも見えないの。聞こえるのは太鼓と、カティの息の音だけ。"),
   cnTr("fah","最初はやだった。どこに行くのかわかんないし、前の人を信じるしかないんだもん。"),
   cnTr("kati","じゃあ今は？"),
   cnTr("fah","カティ、跳ぶ前にちょっとだけ息を止めるんだよ。毎回。だからファーも合わせて跳べるの。"),
   cnTr("kati","ほんと！？ 全然気づかなかった！ …待って、じゃあ試合の相手にもばれてるってこと！？","surprised"),
   cnTr("fah","そりゃそうでしょ。息のしかた、練習し直しな。"),
   cnH("十年、頭をやってきたけど、私の息のことを教えてくれたお尻は、ひとりもいなかったな。",1),
   cnH("あなたたち、もう大丈夫ね。",1),
   cnN("そのとき、市場の前でバイクの音がした。テーウおばさんが息を切らして駆けこんでくる。"),
   {n:"npc",who:"テーウおばさん",t:"たいへんだよ！ ヘルメット団が、ホンちゃんの太鼓をまるごと持っていっちまった！"},
   cnH("太鼓って…おじいちゃんの太鼓ですか？"),
   cnN("ホンは泣かなかった。ただ立ちつくしていた。両手に、ばちを握ったまま。"),
   {n:"npc",who:"金ヘルメットのボス",t:"返してほしいか？ 正月なんだ、騒音代くらい払ってもらわねえとな！ 通りの奥で待ってるぜ！"},
   cnTr("ploy","騒音代？ …いいわ。パンチで払ってあげる。","angry"),
   {n:"coach",t:"通りに五人並べて待ってる。太鼓までたどり着くには、全員倒すしかないぞ。"},
   cnTr("rin","ひとりでは無理です。チームで行って、交代で戦いましょう。"),
   {n:"npc",who:"テーウおばさん",t:"おばちゃんの紅包も持っておいき。どれにもいいものを入れてあるからね。ひとつ勝つごとに、ひとつ開けるんだよ！"},
   cnH("…そこまでしてくれなくていいのに。"),
   cnTr("fah","太鼓のない獅子なんて、ただの布だよ。ファーは布のお尻になったつもりないから。"),
   cnTr("kati","おじいちゃんの太鼓、取り返しに行きましょう！"),
   {choice:[{t:"「ジムのみんなで行こう」",then:[cnN("ホンはうつむいて、いつもより長い時間をかけて、ばちをそろえた。"),cnH("…ありがとう",1)]},{t:"「報酬、みかん三箱に値上げね」",then:[cnN("目はまだ赤いのに、ホンは笑った。"),cnH("四箱でもいいよ！",1)]}]}]},
  g0:{n:"最初の関門",hid:1,bg:"cnypoles",look:"train",steps:G=>[
   {n:"npc",who:"金ヘルメットのボス",t:"本当に来やがった！ おい、誰かお客さんをお出迎えしろ！"},
   {n:"coach",t:"いいか、上がるのはひとりずつ。下がって休めば体力が戻る。スタイルがうまくつながれば、いきなりタッグの一発が入るぞ。"}]},
  g1:{n:"おじいちゃんの太鼓",bg:"cnypoles",look:"train",steps:G=>[
   cnN("金ヘルメットのボスが、太鼓の横にへたりこんでいる。ヘルメットは片方に傾いていた。"),
   {n:"npc",who:"金ヘルメットのボス",t:"持ってけ！ 重いし、たたけもしねえ。二日前から腰が痛えんだよ！"},
   cnN("ホンが太鼓の皮をゆっくりなでて、軽くひとつ、たたいた。その音は通りの端まで届いた。"),
   cnH("おじいちゃんが言ってた。この太鼓は、お客さんに聞かせるためじゃない。獅子の中にいる人に、外にも誰かいるよって知らせるためなんだって。"),
   cnTr("fah","…じゃあ、その夜は大きくたたいてよ。中、暗いんだから。"),
   cnTr("kati","カティもファーも、一歩ごとに聞こえます！"),
   cnH("うん。手が折れるまでたたく。",1),
   cnTr("mali","折れちゃだめです～ 来年は誰がたたくんですか？"),
   cnN("「来年」という言葉で、ホンは少しだけ固まった。それから、笑った。")]},
  c:{n:"家族の食卓",at:24,bg:"cnypoles",look:"cny",steps:G=>[
   cnN("春節の夜。川沿いの通りは、地面が見えないほどの人だかり。何百もの赤い提灯の下に、梅花樁が九本並んでいる。"),
   cnH("何があっても、私の太鼓を聞いて。私はここにいるから。"),
   cnG("kati","ファー、いい？"),
   cnG("fah","聞かなくていいよ。息して。"),
   cnN("一本目、三本目、五本目…二人はもう、一頭の獅子だった。つなぎ目なんて、誰にも見えない。",{show:[]}),
   cnN("最後の柱がいちばん遠い。太鼓が止まった。通りが静まり返る。カティが息を止めた。ファーには、わかった。"),
   cnN("ファーが腕をいっぱいに伸ばし、カティを持ち上げた。獅子は提灯の明かりの中へ伸び上がり、柱のてっぺんの紅包を、がぶりとくわえた。",{cg:"ssr_cny_lion"}),
   {fx:()=>{RMK.sfx("lncrack");setTimeout(()=>RMK.sfx("lncrack"),260);setTimeout(()=>RMK.sfx("lnroar"),420);}},
   cnN("何の音もしない一秒。そして、通りじゅうの爆竹が、いっせいに鳴った。"),
   cnG("kati","ファー！ 今、すっごく長く飛んでた！"),
   cnG("fah","重すぎ。…でも、まあ、よかったよ。"),
   cnN("ホンがばちを置いた。両手がふるえている。二人に向かって頭を下げた。初めて会った日より、もっと深く。"),
   cnH("六十年…こんなに口げんかしながら、それでも最後の柱まで行った獅子は、おじいちゃんも見たことないと思う。",1),
   cnG("fah","来年はファーが頭ね"),
   cnG("kati","いいよ！ カティがお尻やる。ちゃんとファーと同じ方向に行くから。…だいたいは。"),
   cnN("祭りが終わると、ジムは早めに門を閉めた。ありったけの机をくっつけて、長いテーブルをひとつ作る。椅子が足りないぶんは、練習マットを敷いた。",{bg:"cnytable",show:[]}),
   cnC("今夜の決まりはひとつ。体重の話は禁止じゃ"),
   cnG("rin","縁起のいい料理を一覧にしました。魚は「余るほど豊か」、麺は「長生き」です。"),
   cnG("ploy","じゃあ、このカリカリ豚三皿は、どういう意味？"),
   cnG("rin","カティのリクエスト、という意味です"),
   cnH("じゃあ、私はこれで。今夜は家族の夜でしょ。おじゃましたくないから。"),
   cnG("mali","じゃあホンさんは、どこでごはんを食べるんですか？"),
   cnH("車の中でカップ麺。もう六年目だから、慣れてる。",1),
   cnN("誰も何も言わなかった。ファーが練習マットを一枚引きずってきて、自分のとなりに置き、ぽんぽんと二回たたいた。"),
   cnG("fah","誰と食べたらいいかわかんない人は、このへんに座るの。ファーが先に座ってるけど、けっこういいよ。"),
   cnN("ホンは長いこと立っていた。それから靴を脱いで、中に入り、座った。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"cny",t:"さっき父から電話があったわ。今夜は誰と食べるんだって。私は…「家で食べてる」って答えた。"},cnG("ploy","…お姉ちゃん、そう言ったの？","flustered"),{n:"pailin",l:"cny",t:"だって、プロイがここにいるもの。ほかに何て言うの？"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"cny",t:"前のジムでは、毎食、誰かがよそってくれた。今夜はぜんぶ自分で選べる。…どれもおいしそうで、決められない。"},cnG("mali","じゃあ、ぜんぶ少しずつ取りましょう～")]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",t:"ナムプリックヌムを持ってきました。お餅に合うかは、わかりませんけど…"}]:[]),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"こういう長いテーブル、うち大好き！ ごはんは大勢で食べるのがいちばんうまいんだって！"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…その魚、うちがさばいた。うまいよ。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",t:"今夜はカメラなし。ライブもなし、No filter. …そのカリカリ豚、もらっていい？"}]:[]),
   ...(kdTani(G)?[cnT("わらわも座ろう。腹が減ったのではない。線香の匂いに呼ばれただけだ"),cnG("mali","もち菓子はいかがですか～ バナナの葉で包んであるんですよ"),cnT("…バナナの葉。おぬしら、それがわらわの親戚だと知っておるのか")]:[]),
   cnN("お年玉の時間。全員が同じ方向を見た。柱の上より息が合っている",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"同じお年玉をもう一度（気持ちだけ）",then:[cnN("みんな今年の封筒をまだ覚えている")]}]:[...cnEnv(G),{t:"言葉のお年玉にする · 無料",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("みんな、わかったようにゆっくりうなずいた。プロイだけは、あまりわかっていない"),cnG("kati","じゃあお返しです！ 来年までにマネージャーがお金持ちになりますように！")]}];}},
   cnH("これは私から、ジムのみんなに。…一座の看板。ゆうべ、少し彫り足したの。",1),
   cnN("おじいさんの古い木の看板に、新しい名前が彫り足してあった。頭、カティ。お尻、ファー。太鼓、ホン。それからジムのみんなの名前で、板がいっぱいになっていた。"),
   cnG("fah","…お尻にも名前がある。頭とおんなじ大きさ。","flustered"),
   cnH("私が最後のひとりだと思ってた。…本当は、残りのみんなをまだ見つけてなかっただけなのね。"),
   cnC("来年も来いよ。柱は持って帰らんでいい。ここに置いていけ。"),
   cnN("川辺で、最後の爆竹が鳴った。獅子は長いテーブルの横で寝そべっている。頭もお尻も、ちゃんとそろって。今夜のみんなと、同じように。")]}}});

/* ================= Chinese New Year: the drum — five of the helmet gang in a row =================
   Man, 30 Dec: "a run against the helmet gang, played like the tag-team battle, mixed with a random power from three red envelopes, roguelite style".
   Three of the camp against five helmets. One round of real Muay Thai each time, then another girl can take over: health carries over on both sides,
   whoever sits out gets some back, and a girl whose style answers the last one's opens with a "tag" (the marks of raid.js). After every helmet three envelopes: take one.
   It works for whoever is in the camp: Baiyok, Pailin and the regional champions can be sent too. Nothing goes into anybody's record. */
TIER.evgang={name:"ヘルメット団の関門",win:0,lose:0,rep:0,off:1};TIER_BG.evgang="bg_fair_fest.webp";
/* k = the rung of evGang (quest.js), h = extra health, up = stats on top of the team's */
const GG_FOE=[
 {k:2,n:"黒ジャンパー",img:"npc_gang2.webp",h:-20,up:-0.5,say:"通行料はひとり一発だ！"},
 {k:4,n:"黒赤ヘルメット団の副リーダー",img:"npc_gang3.webp",h:0,up:0.7,say:"三人で来て、三人とも担がれて帰るんだな！"},
 {k:6,n:"銀ヘルメット団のリーダー",img:"npc_gang_silver.webp",h:10,up:1.6,say:"この通りはおれの縄張りだ"},
 {k:7,n:"金黒ヘルメットの右腕",img:"npc_gang_goldblack.webp",h:20,up:2.5,say:"太鼓はおれの後ろだ。越えてみな"},
 {k:8,n:"金ヘルメットのボス",img:"npc_gang_boss.webp",h:40,up:3.5,say:"太鼓ひとつで、なんでそこまで本気なんだよ！"}];
/* the envelopes: r 0 red, 1 gold, 2 dragon; ic = a cell of cny_items */
const W4X=(p,k,n,e)=>({dmg:{punch:p||0,kick:k||0,knee:n||0,elbow:e||0}});
const GG_B={
 punch:{r:0,n:"爆竹パンチ",d:"パンチ +15%",ic:[1,2],fx:W4X(.15)},
 kick:{r:0,n:"通りを掃くキック",d:"キック +15%",ic:[1,2],fx:W4X(0,.15)},
 inside:{r:0,n:"円卓の接近戦",d:"ヒザとヒジ +20%",ic:[1,2],fx:W4X(0,0,.2,.2)},
 orange:{r:0,n:"みかん四つ",d:"全員の体力 25% 回復",ic:[0,2],now:S=>S.team.forEach(id=>{if(S.hp[id]>0)S.hp[id]=Math.min(1,S.hp[id]+.25);})},
 feet:{r:0,n:"獅子の足",d:"よけるのがうまくなる",ic:[1,3],fx:{evade:.04}},
 tea:{r:1,n:"大きな急須の熱いお茶",d:"休んでいる子の回復が2倍",ic:[2,3],one:1},
 open:{r:1,n:"爆竹で道をあけろ",d:"次からの相手は体力 -15% で開始",ic:[1,2],one:1},
 tag:{r:1,n:"獅子のバトン",d:"タッグの威力が2倍",ic:[3,3],one:1},
 luck:{r:1,n:"福のお守り",d:"すべての攻撃 +10%",ic:[3,2],fx:W4X(.1,.1,.1,.1)},
 mask:{r:1,n:"笑い仮面",d:"受けるダメージ -15%",ic:[2,3],one:1},
 rise:{r:2,n:"龍の目ざめ",d:"倒れた子が体力半分で復活",ic:[3,2],need:S=>S.team.some(id=>!(S.hp[id]>0)),now:S=>{const s=S.team.find(id=>!(S.hp[id]>0));if(s)S.hp[s]=.5;}},
 dragon:{r:2,n:"玉をくわえた龍",d:"すべての攻撃 +20%",ic:[3,3],fx:W4X(.2,.2,.2,.2)},
 fire:{r:2,n:"龍の息吹",d:"次の相手にいきなり35%ダメージ",ic:[3,3],now:S=>{S.burn=.35;}}};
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
  return `<h2>誰が太鼓を取り返す？</h2><p class="center meta">3人選んで交代で戦う。ヘルメット団を5人抜き</p><div class="fvp ggp${C.length>6?" q":""}">${C.map(f=>`<button class="${sel.includes(f.id)?"on":""}" data-act="ggpick" data-v="${f.id}" aria-pressed="${sel.includes(f.id)}"><i style="background-image:url(${ggPic(f.id)})"></i><b>${esc(f.name)}</b><small>${esc(FSTYLE[fightStyle(f)]||"")}</small></button>`).join("")}</div><div class="mfoot"><button class="btn" data-act="fevback" data-v="cny">あとで</button><button class="btn primary" data-act="gggo" ${sel.length?"":"disabled"}>出発！ ▸</button></div>`;}
 const D=GG_FOE[Math.min(S.k,4)],pips=`<div class="ggk">${GG_FOE.map((_,i)=>`<i class="${i<S.k?"d":i===S.k&&!S.done?"n":""}"></i>`).join("")}</div>`,bag=S.bo.length?`<div class="ggb">${S.bo.map(k=>`<button data-act="ggtell" data-v="${k}" aria-label="${GG_B[k].n}">${ggIc([GG_B[k].r,1],30)}</button>`).join("")}</div>`:"";
 if(S.done)return `<div class="fvg"><h2>${S.done==="win"?"太鼓を取り返した！":`記録 ${S.k}人抜き`}</h2>${pips}${RMK.stars(ggStar(S))}<p>${S.done==="win"?`手持ち${S.n}ラウンド · タッグ ${S.tg||0}回`:"休んで、また来よう。紅包は毎回変わるよ"}</p></div><div class="mfoot"><button class="btn primary" data-act="ggend">次へ ▸</button></div>`;
 if(S.pick)return `<h2>紅包を開けよう！</h2>${pips}<p class="center meta">ひとつ選ぶ。最後まで効くよ</p><div class="gge">${S.pick.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="ggtake" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>${bag}`;
 return `${pips}<div class="ggf"><img src="${ASSET}${D.img}" alt=""><div><small>関門 ${S.k+1}/5</small><h2>${D.n}</h2><p>“${D.say}”</p><div class="gghp f"><u style="width:${Math.round(S.fhp*100)}%"></u></div></div></div>${bag}
  <p class="center"><b>上がる人をタップ</b></p><div class="ggt">${S.team.map(id=>{const h=S.hp[id]||0,R=h>0&&ggTag(S,id);return `<button class="${R?"tag":""}" data-act="ggfight" data-v="${id}" ${h>0?"":"disabled"}><img src="${ggPic(id)}" alt=""><b>${NM(id)}</b><div class="gghp"><u style="width:${Math.round(h*100)}%"></u></div><small>${h<=0?"スタミナ切れ":R?`⚡ ${R.n}`:S.last===id?"今下がった":esc(FSTYLE[fightStyle(G.F[id])]||"")}</small></button>`;}).join("")}</div>
  <div class="mfoot"><button class="btn" data-act="ggquick" aria-pressed="${!!UI.ggSim}">${UI.ggSim?"結果だけ見る":"試合を見る"}</button><button class="btn" data-act="ggstop">ここまで</button></div>`;};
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
UPG_MODAL.fevenv=m=>`<h2>試合前の紅包</h2><p class="center meta">この試合で使う力をひとつ選ぶ</p><div class="gge">${m.o.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="hgenv" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>`;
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
const VLI="val_items.webp",VL_K=["グローブ","ハート","象","モンコン"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"チョコレート工房",song:"rm_choco",go:"火をつけて！",need:[45,150,330],ask:"台所を手伝うのは？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"全部ちょうどいい甘さ！",ok:"思ったよりきれい",lose:"ちょっと焦げたけど食べられる",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["ココア",620],
 tw:[{id:"fast",n:"暴走ベルト",s:"いつもより速い。手早く！"},{id:"flag",n:"注文の多いお客さん",s:"赤い旗だらけ。よく見てからふりかけて"},{id:"twin",n:"ペア注文",s:"型がふたつずつ来る"}],
 say:{w:[["mali","テーウおばさん、三つ味見して、まだ味がわからないって～"],["rin","チョコがひとかけらも残っていません。…誰かボウルをなめましたか？"]],o:[["kati","これ曲がってるけど、わざとだよ！"],["ploy","まあ、きれいね。まだ笑わないで"]],l:[["fah","こげてないよ。これはビターって言うの"],["mali","こげたところはマリが食べます～"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"型が<b>左の枠</b>に来たら注ぐ · <b>右の枠</b>でふりかけ<br><b>赤い旗</b>にはかけない",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">注ぐ</button><button class="btn primary" data-kd="1">ふる</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*2.1,"これはふらない！","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"まだ注いでない！","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"ちょっとこぼれた","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*2.1,q==="p"?(S.c>5?`あまい！ ×${S.c}`:"あまい！"):"わかった",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*2.1,"注ぎ忘れ！","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"ふり忘れ！","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"注文どおり！","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`完成した箱：${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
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
    fvT(x,a?"ふる":"注ぐ",X,y-iw*.17,Math.max(18,iw*.24),"#fff");
    /* the frame */const fz=iw*.56,t=d<.95?6:4,fy=by-iw*1.02,fh=iw*1.04,L=iw*.2;for(const sx of [-1,1])for(const sy of [0,1]){const cx=X+sx*fz,cy=fy+sy*fh;fvR(x,sx<0?cx-2:cx-L-2,cy-2,L+4,t+4,"#0d0818");fvR(x,cx-(sx<0?0:t)-2,(sy?cy-L:cy)-2,t+4,L+4,"#0d0818");fvR(x,sx<0?cx:cx-L,cy,L,t,col);fvR(x,cx-(sx<0?0:t),sy?cy-L+t:cy,t,L,col);}
    if(d<(fw?.7:.42)&&S.n<9)fvT(x,"押して！",X,fy-iw*.02,24,"#ffd34d");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-9,ny,18,by-iw*.45-ny,"#2a120a");fvR(x,S.x1-7,ny,14,(by-iw*.45-ny)*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-4,ny,4,by-iw*.45-ny,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,ny+((now/3+i*53)%(iw*.7)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"箱をキャッチ",song:"rm_boxes",go:"投げてこい！",need:[22,60,120],ask:"舞台に上がるのは？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"もう持てない！",ok:"両腕いっぱい",lose:"ドリアンが多すぎた",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["ココア",320],
 tw:[{id:"wind",n:"冷たい強風",s:"箱が風に流される"},{id:"big",n:"特大の箱",s:"ひとつで三つ分"},{id:"spot",n:"ステージ停電",s:"残った明かりはひとつ、彼女を照らす"}],
 say:{w:[["kati","前が見えない！ でも箱でいっぱい！"],["ploy","べつに喜んでないわよ。…そっと置きなさい"]],o:[["mali","ひとつは、もち米と豚肉でした～ これは本物の愛です"],["rin","二回数えたら合いませんでした。誰かがひとつ取りましたね"]],l:[["fah","ドリアン投げた人、ちょっと立って"],["kati","ドリアンだってプレゼントだよ。トゲがあるだけ！"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>ドラッグ</b>で箱を受けて、<b>赤い看板まで届けよう</b><br>届けて初めて得点。高く積むほどお得。ドリアンに注意！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>ココア <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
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
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"落ちた！","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"ドリアン!! 山がくずれた":"いたっ、ドリアン！","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"特大の箱！ +3段","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`高さ ${S.st.length} 段！`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length>=3&&!S.told){S.told=1;RMK.pop(this,W*.5,H*.3,"赤い看板へ走って！","p big");}
  if(S.st.length&&S.x<W*.19){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" 大きな山！":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"ココアに勝った":"ココアがリード"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the drop-off: a red mat, a sign with an arrow over it, and the pile that grows on it */
  {const n=(S.st||[]).length,zw=W*.2,go=S.phase==="play"&&n>=2,bl=Math.floor(now/170)%2,top=gy-gh*1.5;x.save();x.globalAlpha=go?.34+.16*Math.sin(now/120):.16;x.fillStyle="#ffd34d";x.fillRect(0,top+34,zw,gy-top-34);x.restore();fvR(x,0,gy-6,zw+4,18,"#0d0818");fvR(x,0,gy-3,zw,12,go&&bl?"#ff6a6a":"#c8323a");for(let i=0;i<4;i++)fvR(x,4+i*zw/4,gy-3,zw/9,12,"#ffffff55");
   fvR(x,2,top-4,zw+8,42,"#0d0818");fvR(x,6,top,zw,34,go&&bl?"#ff6a6a":"#c8323a");fvR(x,6,top,zw,4,"#ffffff66");fvT(x,"お届け",6+zw/2,top+24,Math.min(20,zw*.27),"#fff");const ay=top+44+(go?Math.abs(Math.sin(now/150))*12:0);for(let i=0;i<4;i++){fvR(x,6+zw/2-14+i*3.5,ay+i*5,28-i*7,7,"#0d0818");}for(let i=0;i<4;i++)fvR(x,6+zw/2-11+i*3,ay+i*5,22-i*6,5,"#ffd34d");
   if(S.phase==="play"&&n>=3){const p=Math.round(this.pts(n+Math.floor(n*(n-1)/6))),X=S.x,Y=Math.max(70,this.topY()-34);/* what the pile is worth, and the way to go */if(X>W*.24){const q=Math.abs(Math.sin(now/140))*10;for(let k=0;k<3;k++){const ax=X-gh*.36-k*18-q;for(let i=0;i<4;i++){fvR(x,ax-i*4-2,gy-gh*.55-i*4-2,8,8,"#0d0818");fvR(x,ax-i*4-2,gy-gh*.55+i*4-2-0,8,8,"#0d0818");}for(let i=0;i<4;i++){const c=k===Math.floor(now/110)%3?"#fff":"#ffd34d";fvR(x,ax-(3-i)*4,gy-gh*.55-i*4,5,5,c);fvR(x,ax-(3-i)*4,gy-gh*.55+i*4,5,5,c);}}}fvT(x,"届けて +"+p,Math.max(56,Math.min(W-56,X)),Y,18,"#ffd34d");}}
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
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"ココア",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>今夜は誰とすごす？</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"もう一度見る":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`SRカード “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
/* rose petals over the whole picture, for as long as the last song lasts */
function vlPetals(){try{if(RMK.calm())return;const d=document.createElement("div");d.className="vlpt";for(let i=0;i<26;i++){const p=document.createElement("i");p.style.cssText=`left:${(i*37+7)%100}%;--d:${(Math.random()*5).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;background:${["#ff5a8a","#ff9ac0","#ffd0e0","#e83a6a"][i%4]}`;d.appendChild(p);}const sc=UI.scene,n=setInterval(()=>{if(!UI.scene||UI.scene!==sc){d.remove();clearInterval(n);return;}/* never over the words */const b=document.querySelector(".vn .vbox");if(b)d.style.bottom=Math.max(0,innerHeight-b.getBoundingClientRect().top)+"px";},150);document.body.appendChild(d);}catch(e){}}
(()=>{const s=document.createElement("style");s.textContent=".vlpt{position:fixed;inset:0 0 210px;z-index:60;pointer-events:none;overflow:hidden}.vlpt i{position:absolute;top:-20px;width:12px;height:9px;animation:vlpt var(--t) steps(46) var(--d) infinite both}@keyframes vlpt{0%{transform:none;opacity:0}8%{opacity:1}50%{transform:translate(var(--x),52vh) rotate(200deg)}92%{opacity:1}100%{transform:translate(calc(var(--x)*-.4),106vh) rotate(420deg);opacity:0}}";document.head.appendChild(s);})();
/* the last song: whoever is in the camp can be asked; the ones closest to the player first, five at most, and the whole ring as the last choice */
const VL_D={
 kati:["カティが思いっきり手をたたきつけてきた。踊りというより、試合前のグローブタッチみたいだ。","踊りは無理ですよ！ フットワークしかできません！","二歩前へ、一歩後ろへ。彼女がリードして、あなたがついていく。コーナーポストにぶつかって、いっしょに笑った。","…曲より、心臓のほうが速いです。ウォームアップしすぎたかも。"],
 mali:["マリは差し出された手を見て、それからきょろきょろした。誰に差し出しているのかと。","…マリに、ですか？","とても軽いステップだった。花びらが髪に落ちても、そのままにしていた。","いつものマリは、あげるほうが好きなの。でも今夜は…いただきますね。"],
 rin:["リンは眼鏡を外してふき、かけ直してから、やっと手を重ねた。","理論上、この曲は三拍子です。いち、に…","二周目に入るころには、もう数えるのをやめていた。","…どこまで数えたか、忘れました。まあ、いいです。"],
 ploy:["プロイは差し出された手を五秒もにらみつけて、それから、必要以上にしっかり握った。","一曲だけよ。イベントのためだからね。","曲のあいだ、一度もこちらを見なかった。でも、手も離さなかった。","…曲、短すぎない？ 誰が選んだの。"],
 fah:["ファーがコーナーポストから飛び降りて、差し出すより先に、あなたの手をつかんだ。","おそい！ ファー、一曲目からずっと待ってたんだけど。","曲より一回転ぶん速く回って、ぴたっと止まった。チョコの香りがするくらい、近くで。","…まだ行かないでよ。ファー、ぜんぜん目が回ってないもん。"],
 prod_B:["バイヨックは自分の足をじっと見て、それからあなたの足をじっと見た。","三曲、ほかの人を見てた。ステップはぜんぶ写したわ。","そして、一歩目であなたの足を踏んだ。","…これは、まねできる見本がないの。手を差し出してもらったこと、一度もなかったから。"],
 pailin:["パイリンは腕のストップウォッチを止めてから、手を重ねた。","私、力が強いの。痛かったら言ってくださいね。","おどしたわりに、手を握る力は、ずっとやさしかった。","…この曲は、時間を計らないわ。続くだけ、続いてほしいから。"],
 baibua:["バイブアはまず手を合わせておじぎをして、それから、そっと手を重ねた。","足を踏んじゃったらごめんなさい。先に謝っておきますね。","一歩も踏まなかった。爪の舞いみたいに、しなやかだった。","…胸が、すごくどきどきしています。聞こえますか？"],
 tabtim:["タプティムは大笑いして、あなたをリングの真ん中まで引っぱっていった。","踊るよー！","曲の倍の速さで踊っていたのに、ふいにゆっくりになって、とうとう曲より遅くなった。","…うち、静かにするの苦手なのに。今は、なんて言ったらいいかわかんない。"],
 chaba:["チャバーはあなたの手を見て、それからリングを囲む人たちを見た。","…踊れん。","それでも手を重ねて、そっと揺れた。風のやんだ海の、小舟みたいに。","…こういうのも、いいね。"],
 alicia:["リングのまわりでフラッシュが光る。アリシアは、すべてのカメラに背を向けた。","今夜は、誰かに見せるために来たんじゃないの。","一歩だけリズムを外した。でも、直そうとはしなかった。","Don't post this. …ふたりだけで見ましょうね。"]};
const vlDance=G=>{const five=id=>THAI_IDS.includes(id),L=Object.keys(VL_D).filter(id=>fvIn(G,id)||(five(id)&&G.F[id]&&G.F[id].camp==="player")).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0)).slice(0,5);
 return [...L.map(id=>{const D=VL_D[id],lk=five(id)?"val":"casual";return {t:`手を差し出す：${NM(id)}`,fx:()=>evTrack("fest_dance",{id}),then:[vlN(D[0]),{n:id,l:lk,f:id==="ploy"||id==="chaba"?"pout":"happy",t:D[1]},vlN(D[2]),{n:id,l:lk,f:"flustered",t:D[3]}]};}),
  {t:"みんなに手を差し出す",fx:()=>evTrack("fest_dance",{id:"all"}),then:[vlN("両手を差し出すと、みんなが次々に手をつないで、リングをぐるりと囲む大きな輪になった。"),vlG("kati","これがいちばん楽しいです！ 見てるだけの人、いないもん！"),vlN("輪はどんどん速く回り、とうとうクルー・デーンがひとり、飛んでいった。"),vlG("mali","先生をつかまえて～！")]}];};
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"ハートのセーター",mali:"ピンクのカフェ服",rin:"若草色のカーディガン",ploy:"紫のニットワンピ",fah:"こトラのパーカー"})[id]||"バレンタイン",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"好きなバレンタイン衣装1着",pick:1,give:()=>({t:""})},{at:8,t:"誰かとバレンタインの夜",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"一夜をすごす相手をえらべる",img:"ssr_val_mali.webp"};}},{at:13,t:"衣装もう1着と ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"もう一夜と ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"もう一夜と ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"全衣装と残りの夜すべて",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"全員の衣装と、残りの夜すべて",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"チョコレート工房",s:"注いで、ふりかけて",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"箱をキャッチ",s:"ココアと勝負",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">バレンタインの夜${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · えらべる":""} ▸</button>`:"",
 scenes:{
  a:{n:"プレゼントの女王",bg:"valstage",look:"train",steps:G=>[
   vlN("もうすぐバレンタイン。お寺の前の市場に新しいステージができて、空いっぱいにピンクの紙の傘がつるされている。"),
   vlTr("rin","今年のイベントは「このリング、何箱？」です。各ジムがひとりずつエキシビションに出て、気に入った選手にお客さんがプレゼントの箱を投げます。"),
   vlTr("kati","箱がいちばん多い人が勝ちなんですか！ 審判は？"),
   vlTr("rin","いません。点数も、ラウンドもありません。…私には、ちょっと受け入れがたいルールです。","pout"),
   vlN("ステージの横で、誰かが足を止めた。エプロンにはチョコの染み、首にはグローブ。"),
   vlK("こんにちは、ココアです。昼はチョコレート作り、夜はエキシビション。この祭りは三年連続で一位なの。",1),
   vlK("去年は二百十箱。車を借りて持って帰ったんだから。",1),
   vlTr("mali","二百十箱！ 開けるの、誰が手伝ってくれるんですか～？"),
   vlK("…ひとりで。四日かかったよ。"),
   vlN("答えるのが早かった。笑うのは、もっと早かった。"),
   vlTr("fah","四日もひとりで？ さびしいじゃん。今年はファーを呼びなよ。開けるの速いよ。"),
   vlTr("ploy","あなたは、お菓子が食べたいだけでしょ。"),
   vlK("あはは。…私に勝てたら、ぜんぶ開けるの手伝わせてあげる。",1),
   {n:"coach",t:"何を投げるにしても、ワシの顔には気をつけろよ。去年はドリアンが飛んできた。"},
   vlTr("mali","ドリアンもプレゼントに入るんですか～？"),
   {n:"coach",t:"投げた本人は、愛をこめて投げたと言っとった"},
   vlN("テーウおばさんが、ガスボンベくらいあるチョコの鍋を押して通りかかり、しばらく立ち止まって聞いていた。"),
   {n:"npc",who:"テーウおばさん",t:"何箱もらえるかばっかり数えて。今年、誰かにあげようって考えた子は、いるのかい？"},
   vlN("みんな顔を見合わせた。そのことは、誰も考えていなかった。"),
   {n:"npc",who:"テーウおばさん",t:"買ったものなら、誰だってあげられるよ。手作りはね、もらった人にちゃんと伝わるんだ。ほら、台所へおいで。まず手を洗って。"},
   vlTr("rin","…手作りしたら、誰にあげてもいいんですか？","flustered"),
   vlTr("ploy","なんで聞くの。…私だって、ちょっと聞いただけよ。","flustered"),
   vlN("五人が同時にちらっとあなたを見て、同時に目をそらした。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"研究所のバレンタインは「会議をしない日」だったの。今年は、チョコのあるほうを試してみたいわ。"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"人の箱を数えたことしかない。…誰かに作ったことはないの。どこから始めればいい？"},vlTr("mali","まずは手を洗うところからですよ、バイヨックお姉ちゃん～")]:[]),
   {choice:[{t:"「じゃあ、みんなの分を作ろう」",then:[vlTr("rin","チョコレートが十四キロ必要です。"),vlTr("ploy","で、鍋は誰が洗うの"),vlN("みんながクルー・デーンを見た")]},{t:"「ココアも一緒に作らない？」",then:[vlK("わたし… ライバルなんだけど"),{n:"npc",who:"テーウおばさん",t:"ライバルだって手は洗うんだよ。職人さんもね"},vlK("…はい、おばさん",1)]}]},
   vlN("今夜行ける場所はふたつ。テーウおばさんのチョコレートの台所と、箱が降りやまないステージ。")]},
  b:{n:"二百十箱",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("夜の十時。ジムの台所には、まだ明かりがついている。ココアは毎晩チョコ作りを手伝いに来る。今夜は、自分がもらった箱を持ってきて、ここで開けていた。"),
   vlTr("mali","たくさんありますね～ なんて書いてあるんですか？"),
   vlK("読むね。「チャンピオンへ」…「うるわしのチャンピオンへ」…「チャンピオン大好き」"),
   vlTr("kati","こんなに好かれてるんだ！ いいなあ！"),
   vlK("うん。…みんな、チャンピオンが好きなの。",1),
   vlN("次のカード、また次のカードとめくっていく。何かをさがしているみたいに。"),
   vlTr("rin","ココアさん、何をさがしてるんですか？"),
   vlK("私の名前。三年で六百箱以上。なのに「ココア」って書いてあるカードは、一枚もないの。"),
   vlN("台所が静まりかえり、チョコのふつふつという音が聞こえた"),
   vlTr("ploy","…わかるわ。前のジムじゃ、みんなリングネームしか叫ばなかった。私が何を食べるのが好きか、誰も知らなかったもの。"),
   vlTr("fah","で、プロイは何が好きなの？"),
   vlTr("ploy","卵焼きごはん","flustered"),
   vlTr("fah","覚えた。"),
   vlTr("kati","じゃあ、ココアさんは？ 何が好き？ チャンピオンじゃなくて、ココアさんに聞いてるの。"),
   vlK("…チョコレート。おかしいよね。毎日作って売ってるのに、誰かが私に作ってくれたことは、一度もないの。"),
   vlK("シェフにあげるのは、こわいんだって。点数をつけられそうで。",1),
   vlN("テーウおばさんがゾウの型を洗って、マリの前にことりと置いた。何も言わずに。"),
   vlK("もう遅いから、帰るね。また明日、リングで。",1),
   vlN("ドアが閉まると、台所じゅうが顔を見合わせた。",{show:[]}),
   vlTr("mali","あの人に、ひと箱作りませんか～？ お名前も、ちゃんと書いて。"),
   vlTr("kati","やります！ カティ、耳つくる！"),
   vlTr("rin","私が図面を描きます。高さ四センチのゾウです。"),
   vlTr("fah","ファー、味見する。"),
   vlTr("ploy","誰か、ファーをコンロから離して。","angry"),
   {choice:[{t:"リボンを結ぶのを手伝う",then:[vlTr("ploy","…結ぶの、上手じゃない。どこで習ったの？","flustered")]},{t:"鍋を洗うのを手伝う",then:[{n:"coach",t:"やっと、そこに気づいてくれるやつが出たか。"}]}]},
   vlN("台所の明かりが消えたのは、午前一時。テーブルには、ココアの箱がひとつ。それから、みんながこっそり作った箱がいくつも。誰にあげるのかは、誰も言わない。")]},
  c:{n:"最後の曲",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("最終日の夜。箱の山は、コーナーポストより高い。審判は指が足りなくて、お客さんの指まで借りて数えている。"),
   vlG("rin","うちの合計が追い抜きました。じつは昨日の時点で"),
   vlK("おめでとう。今年は車を借りなくてすむわ。",1),
   vlN("笑うのが、とても上手だった。その笑顔を見て、マリが真っ先に歩み寄る。そういう笑い方を、マリはよく知っているから。"),
   vlG("mali","まだ終わりじゃないですよ。箱がもうひとつ。これは、ココアさんの分です。"),
   vlN("小さな箱に、曲がったリボン。中身は、鼻の折れたゾウのチョコレート。カードには五人分の字で「ココアへ。点数はつけないこと」。"),
   vlK("…ココアへ。"),
   vlN("その言葉を、彼女は何度も何度も読み返した。"),
   vlK("リボンは曲がってる、表面はでこぼこ、鼻は折れてる。…十点満点。"),
   vlG("kati","点数つけちゃだめって書いてあるのに！ …なんで泣いてるんですか？ 苦かった？","surprised"),
   vlK("ぜんぜん苦くない。今まで食べた中で、いちばん甘いよ。",1),
   vlG("fah","鼻が折れてるのは、ファーが味見したから。落としたんじゃないよ。"),
   vlG("ploy","来年、うちに練習に来てもいいわよ。…ちょうど鍋を洗う人が足りないし","pout"),
   vlN("山の下に、もうひとつ箱が残っていた。名前なし。チョコは半分しかなく、ソムタムのスプーンの跡がついている。"),
   {n:"npc",who:"テーウおばさん",t:"あら、誰のだい？ 余りものかと思ったよ。おいしかったけどね"},
   {n:"coach",t:"…おばさんに買ったんじゃ。ツケにしとるソムタム二十三皿ぶんの礼に"},
   {n:"npc",who:"テーウおばさん",t:"二十六皿だよ"},
   {fx:vlPetals},
   vlN("ステージの明かりが落ち、ひとつだけになった。紙の傘から、バラの花びらがゆっくり舞い落ちる。バンドが、最後の曲だと告げた。",{show:[]}),
   vlK("最後の曲は、ここの習わしなの。ありがとうを言いたい人がいたら、その人に手を差し出して。",1),
   vlN("誰も動かない。床を見ている子。ライトを見ている子。…でもみんな、あなたのほうを向いて立っている。",{show:[]}),
   {choiceFn:vlDance},
   vlN("曲がゆっくりと終わる。誰も、急いで手を離そうとはしなかった。"),
   vlN("リングのまわりで、ほかのみんなも踊りはじめた。クルー・デーンはテーウおばさんの足を二回踏んだ。ココアは輪の真ん中でくるくる回り、誰よりも大きな声で笑っている。",{show:[]}),
   vlN("今年、ココアが持って帰った箱は、ひとつだけ。自分の手で持てる。車を借りなくてもいい。"),
   vlN("みんながこっそり作っていた箱は…翌朝、あなたの部屋の前に、ひとつ残らず並んでいた。誰からとは、どれにも書いていない。でも、あなたにはぜんぶわかった。"),
   ...(kdTani(G)?[vlN("それと、もうひとつ。ハートの形に折ったバナナの葉の包み。これだけは、ジムの誰も自分が作ったと認めない。")]:[])]},
  v_kati:{n:"カティと",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("舞台裏。お客さんは帰り、箱はまだそのまま。あなたの手には、リボンで切った傷がある"),
   vlG("kati","座ってください！ わたしが巻きます。バンテージは得意なんです"),
   vlN("自分の手を巻くときの、三倍ゆっくり巻いている",{cg:"ssr_val_kati"}),
   vlG("kati","いつも巻いてもらうほうだったから。こっち側がこんなに…緊張するなんて"),
   {choice:[{t:"「きつくない？」と聞き返す",then:[vlG("kati","それ、わたしが聞くやつです！ …きつくないですか？","flustered")]},{t:"終わるまで、じっと待つ",then:[vlN("手首を過ぎて、ひじまで巻いて、ようやく気づいた"),vlG("kati","…布が余ったので","flustered")]}]},
   vlG("kati","今日はたくさんもらったのに、どの箱が誰のだったか、覚えてないんです"),
   vlG("kati","でもこの手は忘れません。わたしの名前の結び目にしましたから"),
   vlN("手首には「K」の形の結び目。少し歪んでいる。ほどいたのは、何日もあとのことだ")]},
  v_mali:{n:"とマリ",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("市場の奥のワンタン屋、最後の二席。マリは全部のテーブルにプレゼントを配って、かばんが空っぽだった"),
   vlG("mali","マリがジムに入ったばかりの頃、連れてきてくれたお店ですよ。覚えてますか～？ 今日はマリのおごりです。最初のひとくちは誰かにあげる、マリの決まりです"),
   vlN("目の前にスプーンが届く。湯気がちょうど、二人の間にのぼった",{cg:"ssr_val_mali"}),
   {choice:[{t:"ひとくちもらって、次をマリに返す",then:[vlN("マリは戻ってきたスプーンを、初めて見るもののように見つめた"),vlG("mali","…これは、決まりにないです","flustered")]},{t:"「じゃあ、マリには誰が？」",then:[vlN("答えようと口を開けて、答えが出てこなかった"),vlG("mali","…そんなこと、聞かれたことないです","flustered")]}]},
   vlG("mali","マリ、あげるのは好きなんです。どんな顔をすればいいかわかるから。もらうときは…どんな顔をしたらいいか、わからなくて"),
   vlN("うまくできないその顔が、今夜いちばん素敵な顔だった"),
   vlG("mali","ワンタン、なくなっちゃいました… もう一杯たのみませんか？ まだ帰りたくないです～")]},
  v_rin:{n:"リンと",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("丘の木の階段。オレンジの空が紫に変わっていく。リンは手帳の新しいページを開いて、何も書かなかった"),
   vlG("rin","この手帳には、マネージャーに褒められたことを全部書いてあります。37回です。チーム全体への分は除きます"),
   vlG("rin","でも、今日のページは空けておきます",),
   vlN("手帳をこちらに向ける。本当に真っ白だ。日付すらない",{cg:"ssr_val_rin"}),
   {choice:[{t:"「どうして空けてあるの？」",then:[vlG("rin","書くと、下を向いてしまうので… 今日は、下を向きたくないんです","flustered")]},{t:"ペンを借りて、太陽を描く",then:[vlN("ずいぶん歪んだ太陽だった。リンはそれを、とても長く見ていた"),vlG("rin","…本物から12度ずれています。直さないでくださいね","flustered")]}]},
   vlG("rin","書けば忘れないと、ずっと思っていました。でも一番はっきり覚えているのは、手帳を忘れた日なんです"),
   vlN("最後の光が山に消えた。リンはようやく、時間を計っていなかったことに気づいた")]},
  v_ploy:{n:"プロイと",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("誰もいない会場。プロイは横を向いたまま、どこに向けているかも見ずに箱を差し出した"),
   vlG("ploy","ほら、受け取って。ジムからよ。わたしからじゃないから","pout"),
   vlN("その箱のリボンは、ジムのどの箱よりきつく結ばれていた",{cg:"ssr_val_ploy"}),
   {choice:[{t:"「手作り？」",then:[vlG("ploy","違うわ。…テーウおばさんよ。わたしは流して、ふりかけて、箱に詰めて、リボンを結んで、四回やり直しただけ","flustered")]},{t:"受けとって、黙って待つ",then:[vlN("十秒たった。差し出された手は、まだ引っこまない"),vlG("ploy","…開けなさいよ。一晩中立たせる気？","flustered")]}]},
   vlN("ふたの裏に、あなたの名前が書いてある。目を近づけないと読めないほど、小さな字で"),
   vlG("ploy","やさしいことを言うのは苦手なの。パンチで話せるなら、ジムで一番おしゃべりよ"),
   vlG("ploy","…だから二度も言わせないで。食べなさい"),
   vlN("三歩先に行って、立ち止まった。靴ひもを結ぶふりをして待っている。その靴に、ひもはない")]},
  v_fah:{n:"ファーと",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("練習リングの上に、開いた箱が十二個。ぜんぶ空っぽ。真ん中に、頬にチョコをつけたトラが一匹"),
   vlG("fah","大食い勝負しよう。負けたほうは、ほんとのことをひとつ言う"),
   vlN("11対1でリードしていたのに、最後の一粒で急に手を止めた"),
   vlN("差し出しながら、目はまだそれを追っている",{cg:"ssr_val_fah"}),
   {choice:[{t:"半分に割って返す",then:[vlN("返したほうが少しだけ大きい。ファーは気づいた"),vlG("fah","…半分こじゃないよ、これ。ファー、借りができちゃった","flustered")]},{t:"「なんで残したの？」",then:[vlG("fah","だってこれが一番おいしいんだもん。自分で食べたら、なくなるだけじゃん","flustered")]}]},
   vlG("fah","じゃあファーの負け。…ほんとのこと言うね。ファー、あんまり物を取っとかないんだ。よく引っ越すし、多いと重いから"),
   vlG("fah","でもこの包み紙は平らだから、ポケットに入る"),
   vlN("包み紙を小さな象に折って、パーカーのポケットにしまった。いつもは何も入れない、あのポケットに")]}}});

