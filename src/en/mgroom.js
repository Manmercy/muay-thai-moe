/* ================= v1.91.577 (Man, 28 Dec 2026): "most of them are fun, I want to go back and play them many times" · "maybe scores or stars, a bit longer, several levels to compete" ·
   "the mini-games of the map become stage points on the map: if you want to play one you have to drive there; and a leaderboard in each game" =================
   MGR runs a mini-game as a stage: five levels (longer and quicker each time), a score, one to three stars, a board.
   Camp games are reached from the camp-activity page, regional ones from the map (src/rgd_room.js puts them there).
   A stage never touches the camp: G is copied before it starts and put back when it ends, saving is off in between. Only the record stays:
   G.mgs = {key:{n times played, s:[best stars of level 1-5], b best score, l highest open level}}. No money, no stat, no star dust: rewards are Man's to decide. */
/* ---------- pictures first ----------
   Man, 28 Dec: "look at when the pictures load: going into the map or a mini-game may cut to a loading page first, so nothing goes wrong inside the game".
   artGate(list,go,label): every picture in the list is fetched and unpacked before go() runs. Nothing is shown when they are already there or arrive at once;
   a picture that fails is asked for once more; after ten seconds the game starts anyway, a bad connection is never a dead end. */
const artGate=(list,go,label)=>{const L=[...new Set((list||[]).filter(Boolean))].map(n=>typeof n==="string"?{n,i:img(n)}:{i:n}).filter(o=>o.i&&o.i.tagName==="IMG"),ok=i=>i.complete&&i.naturalWidth>0;let W=L.filter(o=>!ok(o.i));if(!W.length){go();return;}
 let el=null,left=W.length,fin=false;const total=W.length,show=setTimeout(()=>{if(fin)return;el=document.createElement("div");el.id="artgate";el.innerHTML=`<div class="ldbox"><h2>${esc(label||"Setting the scene…")}</h2><div class="ldbar"><i style="width:${Math.round((total-left)/total*100)}%"></i></div><p class="ldtip">${esc(LOAD_TIPS[Math.floor(Math.random()*LOAD_TIPS.length)])}</p></div>`;document.body.appendChild(el);},140);
 const end=()=>{if(fin)return;fin=true;clearTimeout(show);clearTimeout(cap);if(el){const e=el;e.classList.add("out");setTimeout(()=>e.remove(),220);}go();},cap=setTimeout(end,10000);
 const one=()=>{left--;const b=el&&el.querySelector(".ldbar i");if(b)b.style.width=Math.round((total-left)/total*100)+"%";if(left<=0)setTimeout(end,el?160:0);};
 W.forEach(o=>{const wait=(i,again)=>{const good=()=>{(i.decode?i.decode().catch(()=>0):Promise.resolve()).then(one);},bad=()=>{if(again||!o.n){one();return;}delete IMGS[o.n];setTimeout(()=>wait(img(o.n),1),500);};if(ok(i))good();else if(i.complete)bad();else{i.addEventListener("load",good,{once:true});i.addEventListener("error",bad,{once:true});}};wait(o.i,0);});};
const artGirls=ids=>(ids||[]).flatMap(id=>{const f=G&&G.F[id];if(!f)return [];try{return [sheetFor(f),`${id}_happy_face.webp`].filter(x=>x&&(typeof x==="string"||x.tagName==="IMG"));}catch(e){return [];}});
const MGR={on:null,lv:1,snap:null,NLV:5,
 L:{
  bag:{n:"Kick the Bag to the Drum",bg:"bg_camp_day",par:0,go:()=>MGR.bag("bag"),ok:G=>MG_MODES.bag.open(G)},
  somtam:{n:"Pounding som tam",bg:"bg_somtam_stall",par:0,go:()=>MGR.bag("somtam"),ok:G=>MG_MODES.somtam.open(G)},
  run:{n:"Camp Track",bg:"bg_sportsday",par:0,go:()=>MGR.bag("run"),ok:G=>MG_MODES.run.open(G)},
  live:{n:"Live Selling",bg:"bg_live_corner",par:0,go:()=>MGR.bag("live"),ok:G=>MG_MODES.live.open(G)},
  tug:{n:"Tug of war",bg:"bg_sportsday",par:0,ok:G=>!!G.sports&&Object.keys(G.sports).length>0,go:()=>{BAG.st={phase:"sports"};BAG.mount();TUG.start(r=>{const w=!!(r&&r.win);BAG.st=null;const e=document.getElementById("minibag");if(e)e.remove();MGR.end(w?3:0,0);});}},
  mas:{rg:1,lv:1,c:"baibua",n:"Bone Setting: Crack!",bg:"bg_camp_buatasao",par:2000,go:()=>RG_MAS.open(MGR.some(2+Math.ceil(mgK()/2)),()=>0)},
  rkt:{rg:1,lv:1,c:"tabtim",n:"Rocket Launch",bg:"bg_night_isan",par:760,go:()=>RG_RKT.open(()=>0)},
  sail:{rg:1,lv:1,c:"chaba",n:"Sailboat",bg:"bg_andaman",par:1000,go:()=>RG_SAIL.open(()=>0)},
  storm:{rg:1,lv:1,c:"chaba",n:"Sailing Through the Storm",bg:"bg_sea_day",par:1050,go:()=>RG_SAIL.open(()=>0,{storm:true})},
  sing:{rg:1,lv:1,c:"alicia",n:"Duet with Alicia",bg:"bg_backstage",par:800,go:()=>RG_SING.open(()=>0)},
  fk_north:{rg:1,lv:1,c:"baibua",n:"Rope-bound Muay (Kad Chuek)",bg:"bg_fair",par:720,go:()=>RF_GAME.open("north",MGR.some(1)[0],()=>0)},
  fk_isan:{rg:1,lv:1,c:"tabtim",n:"Tiger Drags Its Tail",bg:"bg_night_isan",par:900,go:()=>RF_GAME.open("isan",MGR.some(1)[0],()=>0)},
  fk_central:{rg:1,lv:1,c:"alicia",n:"Blindfold Boxing on Nipa Leaves",bg:"bg_fair_fest",par:780,go:()=>RF_GAME.open("central",MGR.some(1)[0],()=>0)},
  fk_south:{rg:1,lv:1,c:"chaba",n:"Sea Boxing",bg:"bg_pier_south",par:880,go:()=>RF_GAME.open("south",MGR.some(1)[0],()=>0)},
  dl1:{rg:1,lv:1,q:1,c:"baibua",n:"Two Buckets",bg:"bg_nan_steps",par:760,go:()=>DL1.open(()=>0)},
  dl2:{rg:1,lv:1,q:1,c:"alicia",n:"Which Head Has It?",bg:"bg_suphan_yard",par:800,go:()=>DL2.open(()=>0)},
  dl3:{rg:1,lv:1,q:1,c:"chaba",n:"The Emergency Lighthouse",bg:"bg_surat_pier",par:640,go:()=>DL3.open(()=>0)},
  dl5:{rg:1,lv:1,q:1,c:"tabtim",n:"The Bald Gate",bg:"bg_buriram_rail",par:1500,go:()=>DL5.open(()=>0)},
  du_north:{rg:1,c:"baibua",n:"Bag-Kick Duel with Baibua",bg:"bg_camp_buatasao",par:0,go:()=>DUEL.open("north",true,r=>MGR.duel(r))},
  du_isan:{rg:1,c:"tabtim",n:"Som tam Duel with Tabtim",bg:"bg_somtam_stall",par:0,go:()=>DUEL.open("isan",true,r=>MGR.duel(r))},
  du_central:{rg:1,c:"alicia",n:"Livestream Duel with Alicia",bg:"bg_live_corner",par:0,go:()=>DUEL.open("central",true,r=>MGR.duel(r))}},
 some(n){const L=roster(G).filter(f=>f.canon&&CANON_IDS.includes(f.id)&&!f.injury).map(f=>f.id).sort(()=>Math.random()-.5);const K=L.length?L:["kati"];return Array.from({length:n},(_,i)=>K[i%K.length]);},
 rec:(G,k)=>{const o=(G.mgs||{})[k];return {n:0,b:0,l:1,...(o||{}),s:o&&Array.isArray(o.s)?o.s:[0,0,0,0,0]};},
 open:(G,k)=>{const X=MGR.L[k];if(!X)return false;if(X.rg)return !!G.region&&typeof mgStageOpen==="function"&&mgStageOpen(G,k);if((G.mgs||{})[k])return true;try{return !!X.ok(G);}catch(e){return false;}},
 keys:G=>Object.keys(MGR.L).filter(k=>!MGR.L[k].rg&&MGR.open(G,k)),
 stars:(G,k)=>MGR.rec(G,k).s.reduce((a,b)=>a+b,0),
 put(k,lv,s,sc){const M=G.mgs=G.mgs||{},o=MGR.rec(G,k),out={nb:sc>0&&sc>o.b,ns:s>o.s[lv-1],up:0,first:!o.n};o.n++;o.s=o.s.slice();o.s[lv-1]=Math.max(o.s[lv-1],s);o.b=Math.max(o.b,sc);if(s>0&&MGR.L[k].lv&&lv<MGR.NLV&&o.l<=lv){o.l=lv+1;out.up=lv+1;}M[k]=o;return out;},
 /* a game was finished: in the story it counts as level 1, in a stage it is kept until the stage closes */
 mark(k,s,sc){s=Math.max(0,Math.min(3,Math.round(s||0)));sc=Math.max(0,Math.round(sc||0));if(this.on){if(k!==this.on)return;const X=this.L[k];if(X.lv)sc=Math.round(sc*(1+.2*(this.lv-1)));if(this.res==null||sc>this.res.sc||s>this.res.s)this.res={s:Math.max(s,this.res?this.res.s:0),sc:Math.max(sc,this.res?this.res.sc:0)};return;}if(!this.L[k]||!G||G.casual)return;this.put(k,1,s,sc);},
 duel(r){if(!r)return this.end(null);const w=r.w||0,l=r.l||0;this.end(w>l?l?2:3:0,w*300);},
 bag(m){BAG.openMode(m,null,null);if(!BAG.st){this.end(null);return;}BAG.st.practice=true;if(m==="live"&&LIVE.st)LIVE.st.practice=true;if(m==="run"&&RUN.st)RUN.st.practice=true;BAG.draw();},
 play(k,lv,at){const X=this.L[k];if(!X||this.on||!this.open(G,k))return;lv=X.lv?Math.max(1,Math.min(this.rec(G,k).l,+lv||1)):1;
  if(X.rg&&typeof RG_MAS==="undefined"){if(this.busy)return;this.busy=k;render();regionLoad().then(()=>{this.busy=null;this.play(k,lv,at);}).catch(()=>{this.busy=null;toast("The mini-game didn't load. Please try again.");render();});return;}
  if(this.wait)return;this.wait=k;artGate([X.bg+".webp",...artGirls(roster(G).filter(f=>f.canon).map(f=>f.id)),...(typeof mgArt==="function"&&X.rg?mgArt(k):[])],()=>{this.wait=null;this.go(k,lv,at);},X.n);},
 go(k,lv,at){const X=this.L[k];if(this.on)return;
  this.snap=JSON.stringify(G);this.on=k;this.lv=lv;this.at=at||null;this.res=null;UI.modal=null;render();try{X.go();}catch(e){console.warn("mgroom",k,e);this.end(null);return;}
  clearInterval(this.iv);let n=0;this.iv=setInterval(()=>{if(!this.on){clearInterval(this.iv);return;}if(document.querySelector(".mgame"))n=0;else if(++n>2)this.end(this.res?this.res.s:null,this.res?this.res.sc:0);},150);},
 end(s,sc){const k=this.on,lv=this.lv,at=this.at;if(!k)return;clearInterval(this.iv);this.on=null;this.lv=1;try{G=JSON.parse(this.snap);}catch(e){}this.snap=null;let R=null;if(s!=null){R={s,sc:sc||0,lv,...this.put(k,lv,s,sc||0)};try{window.MTM_STATS&&MTM_STATS.track("mg_stage",{g:k,lv,star:s,score:R.sc,n:this.rec(G,k).n});}catch(e){}}
  if(R&&typeof cardCheck==="function"&&typeof mgLetter==="function")try{for(const id of cardCheck(G))if(!CARDS[id].let)(G.cardPend=G.cardPend||[]).push(id);}catch(e){}/* a letter is shown on the stage itself */
  UI.scene=null;UI.mgLv=R&&R.up?R.up:lv;UI.modal={type:"mgstage",k,at,res:R};save();if(R&&R.nb)MGB.send(k,R.sc,lv);render();try{AU.startMusic("hub");if(R&&(R.nb||R.up))AU.sfx("level");}catch(e){}}};
const mgK=()=>MGR.on?MGR.lv-1:0;
/* ---------- the board of one game ----------
   the girls and the champion of that region always have a score there, so there is somebody to beat from the first try; other players' camps come from the online server (/mg) when it answers.
   Writing goes through lbLive() and the player's own switch (lbOn), like the other boards */
const MGB={D:{},off:false,
 load(k){if(this.off||this.D[k]&&Date.now()-this.D[k].t<30000||typeof LB_URL==="undefined"||!MGR.L[k].par)return;this.D[k]={t:Date.now(),top:(this.D[k]||{}).top};const me=typeof lbMeId==="function"&&lbMeId();
  try{netFetch(`${LB_URL}/mg?g=${k}${me?`&me=${me}`:""}`,{},6000).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.ok){this.off=true;return;}this.D[k]={t:Date.now(),top:j.top||[],n:j.n||0,me:j.me||null};if(UI.modal&&UI.modal.type==="mgstage"&&UI.modal.k===k)render();}).catch(()=>{this.off=true;});}catch(e){this.off=true;}},
 send(k,sc,lv){if(this.off||!MGR.L[k].par||typeof lbLive!=="function"||!lbLive()||!lbOn(G)||!G.player)return;try{netFetch(LB_URL+"/mg",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:hofId(G),name:lbStats(G).name,g:k,sc,lv})},6000).then(()=>{delete this.D[k];this.load(k);}).catch(()=>{});}catch(e){}},
 rivals(k){const X=MGR.L[k];if(!X.par)return [];let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;const J=i=>.94+((h>>(i*3))%13)/100,L=[["fah",.55],["mali",.85],["kati",1.2],["ploy",1.6],["rin",2.1]];if(X.c)L.push([X.c,2.75]);return L.map(([id,f],i)=>({id,name:(G.F[id]&&G.F[id].name)||(SPK[id]||{}).name||id,sc:Math.round(X.par*f*J(i)/10)*10}));},
 html(k){const X=MGR.L[k];if(!X.par)return "";const me=MGR.rec(G,k).b,D=this.D[k],on=D&&D.top&&D.top.length,row=(i,face,name,sc,mine,sub)=>`<li class="${mine?"me":""}"><b>${i}</b>${face}<span>${esc(name)}${sub?`<small>${sub}</small>`:""}</span><em>${Number(sc).toLocaleString("en-US")}</em></li>`;
  const nm=(G.player&&G.player.gym)||"Your camp",L=this.rivals(k).map(r=>({...r,face:`<img src="${faceSrc(r.id,"happy")}" alt="">`}));if(me)L.push({name:nm,sc:me,me:1,face:`<img src="${faceSrc("kati","happy","casual")}" alt="">`});L.sort((a,b)=>b.sc-a.sc);
  const mc=typeof lbMeId==="function"&&lbMeId(),c8=mc?mc.slice(0,8):"";
  return `${on?`<h3>All players ${D.me&&D.me.rank?` <small>You are number ${D.me.rank} of ${D.n}</small>`:""}</h3><ol class="mgb">${D.top.slice(0,10).map((r,i)=>row(i+1,"",r.name,r.sc,r.c===c8,`Level ${r.lv}`)).join("")}</ol>`:""}<h3>${on?"In the camp":"Rankings"}</h3><ol class="mgb">${L.map((r,i)=>row(i+1,r.face,r.name,r.sc,r.me)).join("")}</ol>`;}};
const mgrStars=(s,c="")=>`<span class="mgrs ${c}" aria-label="${s}/3">${[0,1,2].map(i=>`<i class="${i<s?"on":""}"></i>`).join("")}</span>`;
/* one stage */
function mgStageHTML(m){const k=m.k,X=MGR.L[k],o=MGR.rec(G,k),R=m.res;MGB.load(k);const z=o.s.findIndex(v=>!v)+1,lv=X.lv?Math.max(1,Math.min(o.l,UI.mgLv||z||o.l)):1,busy=MGR.busy===k,place=m.at&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[m.at]?ROAD_DEST[m.at].name:"In the camp";
 return `<div class="mgr mgs"><div class="mgsh" style="background-image:url(${ASSET}${X.bg}.webp)"><small>${esc(place)}</small><h2>${X.n}</h2></div>
  ${R?`<div class="mgrl">${mgrStars(R.s,"xl")}${R.sc?`<b class="num">${R.sc.toLocaleString("en-US")}</b>`:""}${R.nb&&!R.first?`<em>New record!</em>`:""}${R.up?`<em>Level ${R.up} unlocked!</em>`:!R.s?`<em>So close. Try again!</em>`:""}</div>`:""}
  ${X.lv?`<div class="mgl" role="group" aria-label="Choose a level">${o.s.map((s,i)=>{const n=i+1,op=n<=o.l;return `<button data-act="mglv" data-v="${n}" class="${n===lv?"on":""}" ${op?"":"disabled"} aria-pressed="${n===lv}"><small>Level</small><b>${n}</b>${op?mgrStars(s):`<span class="mglk">${typeof rgPx==="function"?rgPx("lock"):""}</span>`}</button>`;}).join("")}</div>`:o.n?`<p class="center">${mgrStars(Math.max(...o.s),"xl")}</p>`:""}
  ${typeof mgLetter==="function"?mgLetter(G,k):""}${MGB.html(k)}
  <div class="mfoot"><button class="btn" data-act="${m.at?"mghome":"mgroom"}">${m.at?"Back to camp":"◂ Other games"}</button><button class="btn primary" data-act="mgrplay" data-v="${k}" data-l="${lv}" ${busy?"disabled":""}>${busy?"Loading…":X.lv?`Play level ${lv} ▸`:"Play ▸"}</button></div></div>`;}
/* the camp's own games */
function mgRoomHTML(){const K=MGR.keys(G),rg=!!G.region&&typeof regionOn==="function"&&regionOn();
 return `<div class="mgr"><h2>Mini-game Room</h2><p class="meta center">Replay as often as you like. It never uses the week's activity.</p><div class="mgrg">${K.map(k=>{const X=MGR.L[k],o=MGR.rec(G,k);return `<button class="mgrc" data-act="mgstage" data-v="${k}"><span class="mgrp" style="background-image:url(${ASSET}${X.bg}.webp)"></span><b>${X.n}</b><small>${o.n?`${mgrStars(Math.max(...o.s))}<em>Played ${o.n}</em>`:"No record yet"}</small></button>`;}).join("")}</div>
  ${rg?`<button class="btn mgrgo" data-act="rgtravel">Mini-games on the road<small>Drive there from the map</small></button>`:""}<div class="mfoot"><button class="btn ghost" data-act="closeModal">Close</button></div></div>`;}
UPG_MODAL.mgroom=mgRoomHTML;UPG_MODAL.mgstage=mgStageHTML;
Object.assign(ACT,{mgroom:()=>{UI.modal={type:"mgroom"};render();},mgstage:d=>{UI.mgLv=null;UI.modal={type:"mgstage",k:d.v,at:null};render();},mglv:d=>{UI.mgLv=+d.v;AU.sfx&&AU.sfx("ui");render();},mghome:()=>{UI.modal=null;render();},
 mgrplay:d=>{try{AU.init&&AU.init();}catch(e){}const m=UI.modal;MGR.play(d.v,d.l,m&&m.at);}});
/* a camp that takes its name off the boards comes off these too */
if(typeof ACT.lboff==="function"){const o=ACT.lboff;ACT.lboff=async function(){const r=await o.apply(this,arguments);if(!MGB.off&&G&&lbLive())try{await netFetch(LB_URL+"/mg",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:hofId(G),remove:true})},6000);}catch(e){}MGB.D={};return r;};}
{const o=BAG.openMode;BAG.openMode=function(m,...a){const X=MGR.L[m];if(MGR.on||!X||!G)return o.call(this,m,...a);artGate([X.bg+".webp",...artGirls(roster(G).filter(f=>f.canon).map(f=>f.id))],()=>o.call(this,m,...a),X.n);};}
/* the camp's own games report their grade when the result card appears */
{const G3={S:3,A:2,B:1,C:0};for(const [O,k] of [[BAG,()=>BAG.st&&BAG.st.mode],[LIVE,()=>"live"],[RUN,()=>"run"]]){const d=O.draw;O.draw=function(){const r=d.apply(this,arguments);try{const S=this.st,g=S&&S.res&&(S.res.grade||(S.res.place===1||S.res.win?"S":S.res.place===2?"A":S.res.place?"B":""));if(g&&S.res!==this._mgr&&!(typeof DUEL!=="undefined"&&DUEL.st)&&!(typeof SPORTS!=="undefined"&&SPORTS.st)){this._mgr=S.res;MGR.mark(k(),G3[g]||0,S.res.score||0);}}catch(e){}return r;};}}
/* the door: one line on the activity page, also when this week's activity is done */
{const _h=campActsHTML;campActsHTML=function(){const h=_h.apply(this,arguments),M=UI.modal;if(!M||M.pick||!G||G.casual||MGR.keys(G).length<2)return h;const i=h.search(/<div class="(abx|acts)"/);if(i<0)return h;const b=`<button class="btn mgrgo" data-act="mgroom">Mini-Game Room<small>Replay any time</small></button>`,hd=h.slice(0,i);
  /* v1.91.587 (Man, 29 Dec: "this page looks a mess"): the button stood between the heading and the shelf, so the shelf's colour was painted over the heading and the button. It is part of the heading now */
  return /<\/div>\s*$/.test(hd)?hd.replace(/<\/div>\s*$/,`<div class="abrow">${b}</div></div>`)+h.slice(i):`${hd}${b}${h.slice(i)}`;};}
(()=>{const s=document.createElement("style");s.textContent=`#artgate{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:20px;background:#171029;transition:opacity .2s}#artgate.out{opacity:0;pointer-events:none}#artgate .ldbox{width:min(100%,360px);text-align:center}#artgate h2{margin:0 0 14px;color:#ffd65a;font-size:22px}.mgrgo{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:6px 0 10px;min-height:46px}.mgrgo small{opacity:.8;font-weight:500}
.mgr h2{margin:0 0 2px;text-align:center}.mgr h3{margin:14px 0 8px;font-size:16px;color:#ffe9b0}.mgr h3 small{font-weight:500;color:#cfc4ee}.mgrg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}@media(min-width:700px){.mgrg{grid-template-columns:repeat(3,minmax(0,1fr))}}
.mgrc{border:0;border-radius:0;padding:0 0 11px;font:inherit;color:#fff;text-align:left;cursor:pointer;touch-action:manipulation;background:#3a3064;box-shadow:0 0 0 2px #0c0818,inset 0 -5px 0 #221b42;display:grid;gap:3px;align-content:start}.mgrc:active,.mgl button:active{translate:0 3px;filter:brightness(1.2)}
.mgrp{display:block;height:72px;background-size:cover;background-position:50% 60%;image-rendering:pixelated;box-shadow:inset 0 -3px 0 #0c0818}.mgrc b{padding:4px 9px 0;font-size:15px;line-height:1.25}.mgrc small{padding:0 9px;display:flex;gap:7px;align-items:center;flex-wrap:wrap;font-size:13px;color:#cfc4ee}.mgrc em{font-style:normal}
.mgrs{display:inline-flex;gap:2px}.mgrs i{width:14px;height:14px;background:#1f1838;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}.mgrs i.on{background:#ffd34d}.mgrs.xl i{width:30px;height:30px}
.mgsh{height:104px;margin:-2px 0 12px;background-size:cover;background-position:50% 62%;image-rendering:pixelated;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #7a66b8;display:flex;flex-direction:column;justify-content:flex-end;padding:8px 54px 8px 12px;position:relative}.mgsh:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(16,8,30,.88),rgba(16,8,30,.1) 75%)}.mgsh>*{position:relative}.mgsh h2{text-align:left;font-size:22px;line-height:1.2;color:#ffd65a;text-shadow:2px 2px 0 #150c26}.mgsh small{color:#fff;text-shadow:1px 1px 0 #150c26}
.mgl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.mgl button{border:0;border-radius:0;font:inherit;color:#fff;min-height:74px;padding:5px 2px 9px;display:grid;justify-items:center;align-content:center;gap:1px;cursor:pointer;touch-action:manipulation;background:#3a3064;box-shadow:0 0 0 2px #0c0818,inset 0 3px 0 #6a5aa4,inset 0 -5px 0 #221b42}.mgl button.on{background:#d8443a;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,inset 0 -5px 0 #8f2018}.mgl button:disabled{background:#241d40;color:#8a7fae;box-shadow:0 0 0 2px #0c0818;cursor:default}.mgl b{font-size:22px;line-height:1}.mgl small{font-size:12px}.mgl .mgrs i{width:12px;height:12px}.mglk svg,.mglk img{width:16px;height:16px;display:block}
.mgb{list-style:none;margin:0;padding:0;display:grid;gap:3px}.mgb li{display:grid;grid-template-columns:26px auto minmax(0,1fr) auto;gap:8px;align-items:center;min-height:36px;padding:2px 10px 2px 8px;background:rgba(0,0,0,.26)}.mgb li>b{color:#cfc4ee;text-align:center}.mgb li:nth-child(1)>b{color:#ffd34d}.mgb img{width:30px;height:30px;object-fit:cover}.mgb span{grid-column:3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mgb span small{margin-left:6px;color:#cfc4ee}.mgb em{font-style:normal;font-weight:700}.mgb li.me{background:#5a3a1c;box-shadow:inset 4px 0 0 #ffd34d}
.mgrl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px;margin:0 0 12px;padding:10px;background:#2a1626;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d}.mgrl b{font-size:24px}.mgrl em{font-style:normal;font-weight:700;color:#ffd34d}.mgs .mfoot{display:grid;grid-template-columns:1fr 1.6fr;gap:10px;margin-top:14px}.mgs .mfoot .btn{margin:0}`;document.head.appendChild(s);})();
