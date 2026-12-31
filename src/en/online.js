/* v1.91.362 (Man, 8 Dec: "we have a server now; do the safe, interesting ones"): the game's first online bits, on Cloudflare (branch cf-server).
   1) all-time counters on the title screen, like Way of Xian's "lives lived" — fights fought, weeks trained;
   2) a feedback box in Settings that lands in a private Discord room.
   Nothing here touches the save, and the game runs the same when the server is down: every call is fire-and-forget. */
var ONL=(()=>{const URL0="https://mtm-online.muaythaimoe.workers.dev";
  const live=typeof location!=="undefined"&&typeof TEST_HOST!=="undefined"&&!TEST_HOST&&!(typeof navigator!=="undefined"&&navigator.webdriver);
  let stats=null;try{stats=JSON.parse(localStorage.getItem("mtm_onl")||"null");}catch(e){}
  const pend={fight:0,week:0,camp:0};let tm=null;
  const flush=beacon=>{tm=null;if(!live)return;const b={};let any=0;for(const k in pend)if(pend[k]){b[k]=pend[k];pend[k]=0;any=1;}if(!any)return;
    const body=JSON.stringify(b);try{if(beacon&&navigator.sendBeacon){navigator.sendBeacon(URL0+"/ev",new Blob([body],{type:"text/plain"}));return;}
      fetch(URL0+"/ev",{method:"POST",body,headers:{"Content-Type":"text/plain"},keepalive:true}).catch(()=>{});}catch(e){}};
  const add=k=>{if(!live||!(k in pend))return;pend[k]++;if(stats&&typeof stats[k]==="number")stats[k]++;if(!tm)tm=setTimeout(()=>flush(false),20000);};
  const load=()=>{try{fetch(URL0+"/stats").then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.ok)return;stats={fight:j.fight|0,week:j.week|0,camp:j.camp|0};
    try{localStorage.setItem("mtm_onl",JSON.stringify(stats));}catch(e){}if(typeof G!=="undefined"&&!G&&typeof render==="function")render();}).catch(()=>{});}catch(e){}};
  const fmt=n=>Number(n).toLocaleString("en-US");
  const line=()=>(typeof lbTitleHTML==="function"?lbTitleHTML():"")+(stats&&stats.fight?`<p class="onl">🥊 <b>${fmt(stats.fight)}</b> fights fought · <b>${fmt(stats.week)}</b> weeks trained, all players</p>`:"");
  let fbBusy=false;
  const send=async(text)=>{if(fbBusy)return;fbBusy=true;let ok=false,slow=false;
    try{const dev=typeof matchMedia!=="undefined"&&matchMedia("(pointer:coarse)").matches?"mobile":"desktop";
      const r=await fetch(URL0+"/fb",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({text,ver:typeof VERSION!=="undefined"?VERSION:"",week:typeof G!=="undefined"&&G?G.week:0,lang:window.LANG||"th",dev})});
      ok=r.ok;slow=r.status===429;}catch(e){}
    fbBusy=false;return ok?"ok":slow?"slow":"fail";};
  if(typeof addEventListener!=="undefined"){addEventListener("pagehide",()=>flush(true));if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flush(true);});}
  return {add,load,line,send,live};})();
function onlineLineHTML(){return ONL?ONL.line():"";}
function onlineFbHTML(){return `${typeof G!=="undefined"&&G?`<div class="set"><span><b>Online Hall of Fame</b><small>${lbOn(G)?`Camps with the most fights · your camp shows as ${esc(lbName(G))}`:"Camps with the most fights · your camp is hidden"}</small></span><span class="hofset"><button class="btn sm ghost" data-act="${lbOn(G)?"lboff":"lbon"}">${lbOn(G)?"Hide my camp":"Show my camp"}</button><button class="btn sm gold" data-act="hofopen">Open</button></span></div>`:""}<div class="set setfb"><span><b>Message the developer</b><small>A bug, a wish, something you liked: write it here. No name needed.</small></span>
  <span class="fbrow"><textarea id="fbtext" maxlength="500" rows="3" placeholder="Type here (up to 500 characters)" aria-label="Message to the developer"></textarea><button class="btn sm primary" data-act="fbsend">Send</button></span></div>`;}
if(typeof ACT!=="undefined"){
  ACT.fbsend=async()=>{const el=document.getElementById("fbtext");const v=el?el.value.trim():"";if(v.length<2){toast("Write something first.");return;}
    toast("Sending…");const r=await ONL.send(v);
    if(r==="ok"){const e2=document.getElementById("fbtext");if(e2)e2.value="";toast("Sent to the developer. Thank you! 🙏");}
    else toast(r==="slow"?"That was a lot at once. Wait a moment, then send again.":"Couldn't send it. Try again later, or tell us on Discord.");};
  const wrap=(k,fn)=>{if(typeof ACT[k]!=="function")return;const o=ACT[k];ACT[k]=function(){const r=o.apply(this,arguments);try{fn();}catch(e){}return r;};};
  wrap("beginNew",()=>ONL.add("camp"));}
if(typeof endWeek==="function"){const ow=endWeek;window.endWeek=endWeek=function(){const r=ow.apply(this,arguments);try{ONL.add("week");}catch(e){}return r;};}
if(typeof fightEnd==="function"){const of=fightEnd;window.fightEnd=fightEnd=function(){const r=of.apply(this,arguments);try{ONL.add("fight");}catch(e){}return r;};}
ONL.load();
/* v1.91.363 (Man: "a leaderboard with players' camp names?" → a hall of fame first, since a weekly board with few players looks empty):
   the fastest camps (in game weeks) to reach each milestone, top 5 each, 👑 on the first camp ever. Opt-in per save, removable; only the chosen name and the fighter's name go up. */
const HOF_K=["local","district","province","belt","dm","rgbelt"];
const HOF_N={local:"Subdistrict round champion",district:"District round champion",province:"Provincial champion",belt:"Stadium title belt",dm:"Death Match champion",rgbelt:"Out-of-town title belt"};
const hofWk=wk=>`Year ${Math.floor((wk-1)/52)+1} week ${(wk-1)%52+1}`;
function hofId(G){if(!G.hofId){const a="abcdefghijklmnopqrstuvwxyz0123456789";let s="";for(let i=0;i<20;i++)s+=a[Math.floor(Math.random()*36)];G.hofId=s;}return G.hofId;}
function hofItems(G){const best={};for(const h of G.honors||[]){if(!HOF_K.includes(h.kind)||!h.season||!h.week)continue;const wk=(h.season-1)*52+h.week;
    if(!best[h.kind]||wk<best[h.kind].wk)best[h.kind]={kind:h.kind,wk,f:(G.F[h.id]&&G.F[h.id].name)||""};}return Object.values(best);}
async function hofPost(b){if(!lbLive())return false;try{const r=await fetch("https://mtm-online.muaythaimoe.workers.dev/hof",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(b)});return r.ok;}catch(e){return false;}}
function hofSync(G){if(!G||!G.hof||!G.hof.on)return;const items=hofItems(G);G.hof.n=(G.honors||[]).length;hofPost({camp:hofId(G),name:G.hof.name,items});}
function hofLoad(){UI.hofData=UI.hofData||null;UI.hofErr=false;try{fetch("https://mtm-online.muaythaimoe.workers.dev/hof").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ok)UI.hofData=j.hof;else UI.hofErr=true;if(UI.modal&&UI.modal.type==="hof")render();}).catch(()=>{UI.hofErr=true;if(UI.modal&&UI.modal.type==="hof")render();});}catch(e){UI.hofErr=true;}}
function hofFastHTML(){const D=UI.hofData,me=typeof G!=="undefined"&&G&&G.hofId?G.hofId.slice(0,8):null;
  const board=!D?`<p class="meta">${UI.hofErr?"Can't reach the Hall of Fame right now. Try again later.":"Loading…"}</p>`:HOF_K.map(k=>{const B=D[k]||{n:0,top:[]};
    return `<div class="hofcat"><div class="hofh"><b>${HOF_N[k]}</b><small>${B.n?`Done by ${B.n} camps`:""}</small></div>${B.top.length?`<ol class="hofl">${B.top.map((r,i)=>`<li class="${r.c===me?"me":""}"><span class="hofr">${i+1}</span><span class="hofn">${r.c===B.first?"👑 ":""}${esc(r.name)}<small>${esc(r.f)}</small></span><span class="hofw">${hofWk(r.wk)}</span></li>`).join("")}</ol>`:`<p class="meta hofe">No camp has done this yet. Be the first!</p>`}</div>`;}).join("");
  let mine="";if(typeof G!=="undefined"&&G&&G.player){const on=G.hof&&G.hof.on,it=hofItems(G);
    mine=on?`<div class="hofme"><span>Your camp shows as <b>${esc(G.hof.name)}</b> · achievements sent: ${it.length}</span><button class="btn sm ghost" data-act="hofoff">Leave the board</button></div>`
      :`<div class="hofme"><span><b>Join the board?</b><small>Only the name you set here and your fighters' names are shown · achievements sent: ${it.length} so far, and it updates itself when you win a new title · you can leave any time</small></span>
        <span class="hofjoin"><input id="hofname" maxlength="16" value="${esc((G.hof&&G.hof.name)||G.player.name||"")}" aria-label="Name to show"><button class="btn sm primary" data-act="hofon">Join the board</button></span></div>`;}
  return `<p class="meta">The fastest camps to reach each milestone, in game weeks · 👑 = the first camp to do it</p>${mine}<div class="hofg">${board}</div>`;}
const PXI_GEAR='<svg class="pxi pxi-gear" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><rect x="5" y="0" width="1" height="1"/><rect x="6" y="0" width="1" height="1"/><rect x="1" y="1" width="1" height="1"/><rect x="2" y="1" width="1" height="1"/><rect x="5" y="1" width="1" height="1"/><rect x="6" y="1" width="1" height="1"/><rect x="9" y="1" width="1" height="1"/><rect x="10" y="1" width="1" height="1"/><rect x="1" y="2" width="1" height="1"/><rect x="2" y="2" width="1" height="1"/><rect x="3" y="2" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="6" y="2" width="1" height="1"/><rect x="7" y="2" width="1" height="1"/><rect x="8" y="2" width="1" height="1"/><rect x="9" y="2" width="1" height="1"/><rect x="10" y="2" width="1" height="1"/><rect x="2" y="3" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="4" y="3" width="1" height="1"/><rect x="7" y="3" width="1" height="1"/><rect x="8" y="3" width="1" height="1"/><rect x="9" y="3" width="1" height="1"/><rect x="1" y="4" width="1" height="1"/><rect x="2" y="4" width="1" height="1"/><rect x="9" y="4" width="1" height="1"/><rect x="10" y="4" width="1" height="1"/><rect x="0" y="5" width="1" height="1"/><rect x="1" y="5" width="1" height="1"/><rect x="2" y="5" width="1" height="1"/><rect x="3" y="5" width="1" height="1"/><rect x="8" y="5" width="1" height="1"/><rect x="9" y="5" width="1" height="1"/><rect x="10" y="5" width="1" height="1"/><rect x="11" y="5" width="1" height="1"/><rect x="0" y="6" width="1" height="1"/><rect x="1" y="6" width="1" height="1"/><rect x="2" y="6" width="1" height="1"/><rect x="3" y="6" width="1" height="1"/><rect x="8" y="6" width="1" height="1"/><rect x="9" y="6" width="1" height="1"/><rect x="10" y="6" width="1" height="1"/><rect x="11" y="6" width="1" height="1"/><rect x="1" y="7" width="1" height="1"/><rect x="2" y="7" width="1" height="1"/><rect x="9" y="7" width="1" height="1"/><rect x="10" y="7" width="1" height="1"/><rect x="2" y="8" width="1" height="1"/><rect x="3" y="8" width="1" height="1"/><rect x="4" y="8" width="1" height="1"/><rect x="7" y="8" width="1" height="1"/><rect x="8" y="8" width="1" height="1"/><rect x="9" y="8" width="1" height="1"/><rect x="1" y="9" width="1" height="1"/><rect x="2" y="9" width="1" height="1"/><rect x="3" y="9" width="1" height="1"/><rect x="4" y="9" width="1" height="1"/><rect x="5" y="9" width="1" height="1"/><rect x="6" y="9" width="1" height="1"/><rect x="7" y="9" width="1" height="1"/><rect x="8" y="9" width="1" height="1"/><rect x="9" y="9" width="1" height="1"/><rect x="10" y="9" width="1" height="1"/><rect x="1" y="10" width="1" height="1"/><rect x="2" y="10" width="1" height="1"/><rect x="5" y="10" width="1" height="1"/><rect x="6" y="10" width="1" height="1"/><rect x="9" y="10" width="1" height="1"/><rect x="10" y="10" width="1" height="1"/><rect x="5" y="11" width="1" height="1"/><rect x="6" y="11" width="1" height="1"/></svg>',PXI_CUP='<svg class="pxi pxi-cup" viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><rect x="0" y="0" width="1" height="1"/><rect x="1" y="0" width="1" height="1"/><rect x="2" y="0" width="1" height="1"/><rect x="3" y="0" width="1" height="1"/><rect x="4" y="0" width="1" height="1"/><rect x="5" y="0" width="1" height="1"/><rect x="6" y="0" width="1" height="1"/><rect x="7" y="0" width="1" height="1"/><rect x="8" y="0" width="1" height="1"/><rect x="9" y="0" width="1" height="1"/><rect x="0" y="1" width="1" height="1"/><rect x="2" y="1" width="1" height="1"/><rect x="3" y="1" width="1" height="1"/><rect x="4" y="1" width="1" height="1"/><rect x="5" y="1" width="1" height="1"/><rect x="6" y="1" width="1" height="1"/><rect x="7" y="1" width="1" height="1"/><rect x="9" y="1" width="1" height="1"/><rect x="0" y="2" width="1" height="1"/><rect x="2" y="2" width="1" height="1"/><rect x="3" y="2" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="6" y="2" width="1" height="1"/><rect x="7" y="2" width="1" height="1"/><rect x="9" y="2" width="1" height="1"/><rect x="1" y="3" width="1" height="1"/><rect x="2" y="3" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="4" y="3" width="1" height="1"/><rect x="5" y="3" width="1" height="1"/><rect x="6" y="3" width="1" height="1"/><rect x="7" y="3" width="1" height="1"/><rect x="8" y="3" width="1" height="1"/><rect x="2" y="4" width="1" height="1"/><rect x="3" y="4" width="1" height="1"/><rect x="4" y="4" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/><rect x="6" y="4" width="1" height="1"/><rect x="7" y="4" width="1" height="1"/><rect x="3" y="5" width="1" height="1"/><rect x="4" y="5" width="1" height="1"/><rect x="5" y="5" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/><rect x="4" y="6" width="1" height="1"/><rect x="5" y="6" width="1" height="1"/><rect x="4" y="7" width="1" height="1"/><rect x="5" y="7" width="1" height="1"/><rect x="2" y="8" width="1" height="1"/><rect x="3" y="8" width="1" height="1"/><rect x="4" y="8" width="1" height="1"/><rect x="5" y="8" width="1" height="1"/><rect x="6" y="8" width="1" height="1"/><rect x="7" y="8" width="1" height="1"/><rect x="2" y="9" width="1" height="1"/><rect x="3" y="9" width="1" height="1"/><rect x="4" y="9" width="1" height="1"/><rect x="5" y="9" width="1" height="1"/><rect x="6" y="9" width="1" height="1"/><rect x="7" y="9" width="1" height="1"/></svg>';
function hofBtnHTML(t){return t?`<button class="tm-sub" data-act="hofopen">${PXI_CUP}<span>Hall of Fame</span></button>`:`<button class="btn sm gold hofbtn" data-act="hofopen">🏆 Online Hall of Fame</button>`;}
if(typeof ACT!=="undefined"){
  ACT.hofopen=()=>{UI.modal={type:"hof"};lbLoad(true);render();};
  ACT.hoftab=d=>{UI.hofTab=d.v;render();};
  ACT.hofq=d=>{UI.hofQ=d.v==="1";render();};
  {const _cm=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="hof"&&UI.modal.back==="qhall"){UI.modal={type:"qhall"};render();return;}return _cm.apply(this,arguments);};} /* opened from the Quick hall: closing goes back there */
  ACT.hofon=async()=>{const el=document.getElementById("hofname");const n=(el?el.value:"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
    if(!n){toast("Pick a name to show first.");return;}G.hof={on:1,name:n,n:0};hofId(G);save();toast("Sending…");
    const ok=await hofPost({camp:G.hofId,name:n,items:hofItems(G)});G.hof.n=(G.honors||[]).length;save();toast(ok?"You're on the board!":"Couldn't send yet. It will try again at the end of the week.");hofLoad();render();};
  ACT.hofoff=async()=>{if(!G||!G.hof)return;const id=G.hofId;G.hof.on=0;save();await hofPost({camp:id,remove:true});toast("Your camp is off the board.");hofLoad();render();};}
if(typeof endWeek==="function"){const ow2=endWeek;window.endWeek=endWeek=function(){const r=ow2.apply(this,arguments);try{if(typeof G!=="undefined"&&G&&G.hof&&G.hof.on&&(G.honors||[]).length!==G.hof.n)hofSync(G);}catch(e){}return r;};}
/* v1.91.375 (Man: "just pull it in and show it — simple rankings like how many fights; why is it so complicated?"):
   four all-time boards every camp is on by default — most wins, longest training, highest-level fighter, most cups and belts.
   The save sends its running totals when they change (checked every 30 s, at most every 2 min); it can be switched off on the board or in Settings.
   Only the manager's name and the top fighter's name go up. The milestone board above stays as the second tab. */
const LB_URL=(()=>{try{return localStorage.getItem("mtm_srv")||"https://mtm-online.muaythaimoe.workers.dev";}catch(e){return "https://mtm-online.muaythaimoe.workers.dev";}})();
const LB_K=["wins","weeks","lv","honors"];
const LB_N={wins:"Most wins",weeks:"Longest training",lv:"Highest-level fighter",honors:"Most cups and belts"};
const LB_I={wins:"🥊",weeks:"📅",lv:"⭐",honors:"🏆"};
const lbOn=G=>!!G&&!(G.lb&&G.lb.off);
const lbName=G=>String((G.player&&G.player.name)||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16)||"Sirichai Camp";
function lbStats(G){const cal=G.cal||[];let top=null;for(const f of Object.values(G.F||{}))if(f&&f.camp==="player"&&(!top||(f.lvl||0)>(top.lvl||0)))top=f;
  return {name:lbName(G),fights:cal.length,wins:cal.filter(c=>c.res==="W").length,weeks:typeof gameWeek==="function"?gameWeek(G):G.week||0,lv:top?top.lvl||0:0,star:top?top.name:"",honors:(G.honors||[]).length};}
const lbLive=()=>!!(ONL&&ONL.live)||(()=>{try{return !!localStorage.getItem("mtm_srv");}catch(e){return false;}})();
let lbLast=0;
/* v1.91.541: everything that WRITES to the server goes through lbLive() — test links, local servers and automated browsers read the boards but never send a camp to them */
const netFetch=(url,opt,ms)=>{const c=typeof AbortController!=="undefined"?new AbortController():null,t=c&&setTimeout(()=>c.abort(),ms||8000);return fetch(url,c?{...opt,signal:c.signal}:opt).finally(()=>{if(t)clearTimeout(t);});};
function lbSync(G,force){if(!G||!G.player||G.ended||!lbOn(G)||!lbLive())return;const now=Date.now();if(!force&&now-lbLast<120000)return;
  const st=lbStats(G),key=JSON.stringify(st);if(!force&&G.lb&&G.lb.sent===key)return;lbLast=now;
  if(!G.hofId){hofId(G);try{save();}catch(e){}} /* keep one id per save, or every visit would add the camp again */
  try{fetch(LB_URL+"/lb",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:hofId(G),...st})}).then(r=>{if(r.ok){G.lb=G.lb||{};G.lb.sent=key;}}).catch(()=>{});}catch(e){}}
function lbLoad(withMe){UI.lbErr=false;const id=withMe&&lbMeId(),me=id?`?me=${id}`:"";
  try{fetch(LB_URL+"/lb"+me).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ok){UI.lbData=j;}else UI.lbErr=true;if(UI.modal&&UI.modal.type==="hof"||!(typeof G!=="undefined"&&G)&&!UI.modal/* v1.91.520 (Man: "โหลดเกม" did nothing): the board arriving redrew the title under an open window, and a tap that had started on the old button was lost */)render();}).catch(()=>{UI.lbErr=true;if(UI.modal&&UI.modal.type==="hof")render();});}catch(e){UI.lbErr=true;}}
/* v1.91.377 (Man, from his phone: "just the most fights, 1-2-3 scrolling to 10, and the player's rank — cut the rest, it's too much for now"):
   one board, most fights. The milestone tab is gone from view (its code stays). The title screen also sends the latest save's totals,
   so a camp joins the board as soon as its player opens the new version, without pressing Continue. */
const lbMeId=()=>typeof G!=="undefined"&&G&&G.hofId?G.hofId:UI.lbMe||null;
function lbHTML(){const D=UI.lbData,me=lbMeId(),meC=me?me.slice(0,8):null,L=D&&D.lb&&D.lb.fights||[];
  const list=!D?`<p class="meta">${UI.lbErr?"Can't reach the board right now. Please try again later.":"Loading…"}</p>`:L.length?`<ol class="hofl lbl">${L.map((r,i)=>`<li class="${r.c===meC?"me":""}"><span class="hofr">${i+1}</span><span class="hofn">${esc(r.name)}</span><span class="hofw lbv"><b>${fmtN(r.f)}</b> fights</span></li>`).join("")}</ol>`:`<p class="meta hofe">No camps on the board yet</p>`;
  const M=D&&D.me,rk=M&&M.rank&&M.rank.fights;
  const mine=M?`<div class="hofme lbme"><span><b>Your rank</b><small>${esc(M.name)}</small></span><span class="lbrk">${rk?`#${rk}`:"–"}<small>${fmtN(M.f)} fights</small></span></div>`
    :typeof G!=="undefined"&&G&&!lbOn(G)?`<div class="hofme lbme"><span><b>Your camp is hidden</b><small>You can show it again in Settings</small></span></div>`:"";
  return `<p class="meta">The camps that have fought the most, counting every fight since the camp opened ${D&&D.n?` · ${D.n} camps`:""}</p>${mine}<div class="hofcat lbcat">${list}</div>`;}

/* v1.91.404 (Man: one online board with a tab for the story and a tab for Quick Mode; the scores are not mixed) */
/* v1.91.413 (Man, 9 Dec 16:55): Quick Mode switched off for now — no title line, no Quick tab on the Hall of Fame. Set QUICK_ON=true to bring it back */
const QUICK_ON=true; /* v1.91.416 (Man, 9 Dec 17:20): Quick Mode on again */
function hofHTML(){const t=UI.hofQ&&QUICK_ON?"q":"s";if(!QUICK_ON)return `<div class="hofhd"><h3 class="hoft">🏆 Online Hall of Fame</h3></div>${lbHTML()}`;if(t==="q"&&typeof qlbHTML==="function"&&!UI.qlbData&&!UI.qlbBusy&&!UI.qlbErr){qlbLoad();if(typeof qlbSend==="function"&&!UI.qlbSent){UI.qlbSent=1;qlbSend();}} /* v1.91.499: a failed load waits for "ลองอีกครั้ง" instead of retrying every render (it froze the page); opening the board also sends this device's best run */
  return `<div class="hofhd"><h3 class="hoft">🏆 Online Hall of Fame</h3><div class="hofsw" role="tablist" aria-label="Mode"><button role="tab" data-act="hofq" data-v="0" aria-selected="${t==="s"}">Story</button><button role="tab" data-act="hofq" data-v="1" aria-selected="${t==="q"}">Quick</button></div></div>${t==="q"&&typeof qlbHTML==="function"?qlbHTML():lbHTML()}`;}
/* the title screen shows who has fought the most */
function lbTitleHTML(){const L=UI.lbData&&UI.lbData.lb&&UI.lbData.lb.fights;if(!L||!L.length)return "";const r=L[0];
  return `<p class="onl lbtop">👑 Most fights right now: <b>${esc(r.name)}</b> · ${fmtN(r.f)} fights</p>`;}
/* the latest save on this device joins the board from the title screen */
function lbTitleSync(){if(typeof G!=="undefined"&&G||typeof loadSlot!=="function"||!lbLive())return lbLoad(false);
  let bi=0,best=null;for(let i=1;i<=3;i++){const x=loadSlot(i);if(x&&x.player&&(!best||(x.savedAt||0)>(best.savedAt||0))){best=x;bi=i;}}
  if(!best||!lbOn(best))return lbLoad(false);
  if(!best.hofId){try{const raw=JSON.parse(localStorage.getItem(slotKey(bi)));raw.hofId=hofId(best);localStorage.setItem(slotKey(bi),JSON.stringify(raw));}catch(e){return lbLoad(false);}}
  UI.lbMe=best.hofId;
  try{fetch(LB_URL+"/lb",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:best.hofId,...lbStats(best)})}).catch(()=>{}).finally(()=>lbLoad(true));}catch(e){lbLoad(true);}}
if(typeof ACT!=="undefined"){
  ACT.lboff=async()=>{if(!G)return;G.lb={off:1};save();if(lbLive())try{await fetch(LB_URL+"/lb",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:hofId(G),remove:true})});}catch(e){}
    toast("Your camp is off the board");lbLoad(true);render();};
  ACT.lbon=()=>{if(!G)return;G.lb={off:0};save();lbLast=0;lbSync(G,true);toast("Your camp will be on the board in a few seconds");setTimeout(()=>lbLoad(true),2500);render();};}
if(typeof setInterval!=="undefined")setInterval(()=>{try{if(typeof G!=="undefined")lbSync(G);}catch(e){}},30000);
if(typeof document!=="undefined")setTimeout(()=>{try{lbTitleSync();}catch(e){}},1500);
/* v1.91.366 (Man: announcements without pushing the game): items from the server's news.json, each shown once per player,
   only in the camp screen (never over a scene, fight or another window) and not during a new camp's first quiet weeks. */
const ANN={list:null,busy:false};
function annSeen(){try{return JSON.parse(localStorage.getItem("mtm_ann")||"[]");}catch(e){return [];}}
function annLoad(){if(ANN.list||ANN.busy)return;ANN.busy=true;try{fetch("https://mtm-online.muaythaimoe.workers.dev/news").then(r=>r.ok?r.json():null).then(j=>{ANN.list=j&&j.ok&&Array.isArray(j.items)?j.items:[];}).catch(()=>{ANN.list=[];});}catch(e){ANN.list=[];}}
const annUrl=u=>{try{const x=new URL(u);return x.protocol==="https:"&&/(^|\.)(discord\.gg|discord\.com|manmercy\.github\.io)$/.test(x.hostname)?x.href:null;}catch(e){return null;}};
function annText(it){const L=(typeof window!=="undefined"&&window.LANG)||"th";return it[L]||it.th||it.en||{};}
function annTick(){if(typeof G==="undefined"||!G||G.ended||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||onStage())return;
  if(typeof obOpen==="function"&&!obOpen("news"))return;if(!ANN.list){annLoad();return;}
  const seen=annSeen(),it=ANN.list.find(i=>!seen.includes(i.id));if(!it)return;
  try{localStorage.setItem("mtm_ann",JSON.stringify(seen.concat(it.id).slice(-50)));}catch(e){}
  UI.modal={type:"ann",id:it.id};render();}
function annHTML(){const it=(ANN.list||[]).find(i=>i.id===(UI.modal&&UI.modal.id));if(!it)return "";const T=annText(it),u=T.url&&annUrl(T.url);
  return `<div class="ann"><span class="pill gold">News</span><h2>${esc(T.title||"")}</h2>${String(T.body||"").split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join("")}</div>
   <div class="mfoot">${u?`<a class="btn gold" href="${u}" target="_blank" rel="noopener">${esc(T.btn||"Open link")}</a>`:""}<button class="btn primary" data-act="closeModal">Got it</button></div>`;}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{annTick();}catch(e){}},4000);
/* v1.91.368 (Man: one place for Continue / New game / Quick Mode — then "the wheel is strange and hard; make it simple and pretty, game-menu style"):
   a classic game title list. Every line works with one tap; the first is lit until the pointer or keyboard moves to another;
   arrow keys move between lines. Quick Mode is the quiet last line. */
function twItems(sv){const it=[];
  if(sv){let best=null,bi=0;for(let i=1;i<=3;i++){const x=loadSlot(i);if(x&&(!best||(x.savedAt||0)>(best.savedAt||0))){best=x;bi=i;}}
    const n=[1,2,3].filter(i=>loadSlot(i)).length;
    it.push({k:"cont",t:"Continue",s:best?`Year ${best.season||1} · Week ${best.week||1}${best.player&&best.player.name?` · ${best.player.name}`:""}`:"",slot:bi,multi:n>1});}
  it.push({k:"new",t:"New game"});
  let nw=true;try{nw=!localStorage.getItem("mtm-quick-seen");}catch(e){} /* v1.91.387 (Man): a NEW tag and a soft glow on Quick Mode until it is opened once */
  if(QUICK_ON)it.push({k:"quick",t:"Quick Mode",nw});return it;}
function twHTML(sv){const it=twItems(sv);
  return `<div class="gm" role="menu" aria-label="Start playing">${it.map((x,i)=>`<button class="gm-it gm-${x.k}${x.nw?" nw":""}" role="menuitem" data-act="twgo" data-v="${x.k}"><span class="gm-fill">${i===0?(()=>{const t=Date.now();if(!UI.gmT)UI.gmT=t;const e=t-UI.gmT;return e<1600?`<span class="gm-sweep" style="animation-delay:${500-e}ms"></span>`:"";})():""}<span class="gm-t">${esc(x.t)}</span>${x.nw?`<em class="gm-nwb" aria-label="New">NEW</em>`:""}${x.s?`<small>${esc(x.s)}</small>`:""}</span></button>`).join("")}</div>`;}
function twGo(k){const x=twItems(loadSave()).find(y=>y.k===k);if(!x)return;
  if(x.k==="cont"){if(x.multi)ACT.openload();else ACT.loadslot({v:x.slot});return;}
  if(x.k==="new"){ACT.newgame();return;}
  if(x.k==="quick"&&QUICK_ON){if(typeof ACT.quickmode==="function")ACT.quickmode();else toast("Quick Mode is on its way. Coming soon!");}}
if(typeof ACT!=="undefined")ACT.twgo=d=>twGo(d.v);
if(typeof document!=="undefined")document.addEventListener("keydown",e=>{if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;if(typeof G!=="undefined"&&G||UI.modal)return;
  const L=[...document.querySelectorAll(".tmenu button")];if(!L.length)return;e.preventDefault();const i=L.indexOf(document.activeElement);
  const n=i<0?0:Math.max(0,Math.min(L.length-1,i+(e.key==="ArrowDown"?1:-1)));L[n].focus();});
