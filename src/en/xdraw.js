/* ================= v1.91.605 (Man, 30 Dec: "announce the prizes with a popup that spins the names in the game; winners take their prize there, everyone else who sent a card takes a consolation prize; every device gets the same list; it arrives by itself as a letter on the day") =================
   The bot draws once (tools/discord-weekly.js xjudge, 5 Jan) and writes discord/xdraw.json: e = [hash of the camp id, name or 0], w = the places in e that won, in the order they were drawn. Every device reads that one file, so everybody sees the same names and the same winners;
   the spinning is only the telling. A camp that did not want its name shown is "a secret camp" to the others and itself on its own device. The file holds no camp ids, only hashes (the repo is public). */
const XDRAW={id:"xmas26",from:Date.UTC(2027,0,4,17),days:14,gift:90,url:"discord/xdraw.json"};
let XD=null,xdWait=0,xdBusy=0;
const xdSt=()=>{const F=G.flags=G.flags||{};if(!F.xdr||F.xdr.id!==XDRAW.id)F.xdr={id:XDRAW.id};return F.xdr;};
const xdHash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xdraw|"+s)))].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,20);
async function xdLoad(){if(XD)return XD;if(xdBusy)return null;xdBusy=1;try{const r=await fetch(XDRAW.url,{cache:"no-store"});if(r.ok){const j=await r.json();if(j&&j.id===XDRAW.id&&Array.isArray(j.e)&&Array.isArray(j.w)&&j.w.length&&j.w.every(i=>j.e[i]))XD=j;}}catch(e){}xdBusy=0;return XD;}
/* where this save stands in the list: w = won, c = sent a card, "" = did not take part */
async function xdMe(){const j=await xdLoad();if(!j||!G)return null;const g=G,S=xdSt();let i=-1;if(g.hofId){try{const h=await xdHash(g.hofId);i=j.e.findIndex(x=>x&&x[0]===h);}catch(e){return null;}}if(G!==g)return null;S.n=i;S.me=i<0?"":j.w.includes(i)?"w":"c";return S;}
/* a prize not taken yet: the letter cannot be thrown away */
const xdOwes=()=>{const S=G&&G.flags&&G.flags.xdr;return !!(S&&S.me&&!S.got);};
async function xdTick(){if(typeof G==="undefined"||!G||!G.player||G.casual||G.trial||G.demo||G.ended||Date.now()<XDRAW.from)return;const S=(G.flags||{}).xdr;
  if(S&&S.mail){if(S.me&&!S.seen&&!S.pop&&popQuiet()&&!xdBusy){const g=G;if(!await xdLoad()||G!==g||!popQuiet())return;S.pop=1;save();xdOpen();}return;}
  if(UI.title||UI.fight||UI.scene||Date.now()<xdWait)return;const late=Date.now()>=XDRAW.from+XDRAW.days*864e5;if(late&&!((G.flags||{}).xshow))return;xdWait=Date.now()+6e5; /* the draw may not be up yet: look again in ten minutes */
  const g=G,R=await xdMe();if(!R||G!==g||R.mail)return;if(!R.me&&(late||!((G.season||1)>1||G.week>=3))){if(late)R.mail=1;xdWait=0;return;}
  R.mail=1;addMail(G,{kind:"event",ev:"xdraw",from:"Kru Daeng",title:"Best Christmas Camp results are in",body:"I wrote the name of every camp that sent a card, dropped them in a box, shook it for half the day and pulled out three.\n\nI'm not telling you who got it yet. Come spin and see."});save();if(!UI.modal)render();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{if(document.visibilityState==="visible")xdTick().catch(()=>{});},5000);
/* ---- the letter ---- */
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xdraw")return _a(m);const S=xdSt();
  return `<button class="btn ${S.seen&&!xdOwes()?"ghost":"primary"}" data-act="xdopen">${!S.seen?"Spin the names ▸":xdOwes()?"Take the prize ▸":"See the names again"}</button>`;};}
const xdSettle=()=>{const S=xdSt();if(S.seen&&!xdOwes())for(const m of G.mail||[])if(m.ev==="xdraw")m.done=true;};
/* ---- the names ---- */
const xdOwn=()=>(G.hof&&G.hof.name)||(G.player&&G.player.name)||"";
function xdName(i){const S=xdSt();if(i===S.n)return esc(xdOwn());const n=XD.e[i][1];if(n)return esc(String(n));let k=0;for(let j=0;j<=i;j++)if(!XD.e[j][1])k++;return `Secret camp ${k}`;}
const xdMine=i=>i===xdSt().n;
function xdOpen(){const S=xdSt();UI.modal={type:"xdraw",i:S.seen?XD.w.length:0,st:"still"};AU.sfx("ui");render();popT("xdraw_open",{me:S.me||"none",again:!!S.seen});}
/* the strip for one spin: every camp still in the box, shuffled over and over, the winner near the end */
function xdStrip(M){const out=XD.w.slice(0,M.i),pool=XD.e.map((_,i)=>i).filter(i=>!out.includes(i)),win=XD.w[M.i],L=[];const mix=()=>{const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  while(L.length<34){for(const x of mix()){if(pool.length>1&&L[L.length-1]===x)continue;L.push(x);}}
  L.length=34;L[30]=win;if(pool.length>1)for(const k of [29,31])if(L[k]===win)L[k]=pool.find(x=>x!==win);return L;}
const xdRow=i=>`<span class="xd-r${xdMine(i)?" me":""}">${xdName(i)}</span>`;
function xdHTML(){const M=UI.modal||{};if(!XD)return `<div class="wnew wn2 xdw"><p class="wn2l">Opening the list…</p></div>`;const S=xdSt(),W=XD.w,n=XD.e.length,end=M.i>=W.length;
  if(!end&&!M.L)M.L=xdStrip(M);
  const slot=(w,k)=>`<span class="xd-s${k<M.i?" on"+(xdMine(w)?" me":""):k===M.i?" now":""}" data-n="${k}">${PIC(k<M.i?"star":"g_giftbox")}<b>${k<M.i?xdName(w):"?"}</b></span>`;
  const head=`<div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>Best Christmas Camp 2026</span><h2>${!end?`Drawing ${W.length} of ${n}`:S.me==="w"?"Our camp won!":"All three drawn!"}</h2></div></div>`;
  if(!end)return `<div class="wnew wn2 xdw spin noroll">${head}<div class="xd-w">${W.map(slot).join("")}</div>
    <div class="xd-reel" data-act="xdfast"><div class="xd-t" style="transform:translateY(${M.st==="spin"?0:-44}px)">${M.L.map(xdRow).join("")}</div><i class="xd-a l"></i><i class="xd-a r"></i></div></div>
    <div class="mfoot"><button class="btn ghost" data-act="xdskip">Skip</button><button class="btn primary" data-act="xdspin">Spin ${M.i+1}!</button></div>`;
  const say=S.me==="w"?"A gold frame and a title on your camp card, plus one Christmas card of your choice":S.me?`Thanks for sending your card. Coach Daeng has something for you`:`Camps that entered: ${n}`;
  return `<div class="wnew wn2 xdw end noroll">${head}<div class="xd-w">${W.map(slot).join("")}</div><p class="wn2l">${say}</p>
    <div class="xd-all">${XD.e.map((_,i)=>W.includes(i)?"":`<span class="xd-c${xdMine(i)?" me":""}">${xdName(i)}</span>`).join("")}</div></div>
    <div class="mfoot"><button class="btn primary" data-act="${xdOwes()?"xdget":"xdclose"}">${!xdOwes()?"Keep playing ▸":S.me==="w"?"Take the prize ▸":`Take ✦${XDRAW.gift}`}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xdraw=xdHTML;
/* one spin, worked out frame by frame: each name that passes the arrows ticks, it runs a little past the winner and drops back */
function xdSpin(M){if(UI.modal!==M||M.st==="spin")return;M.st="spin";M.fast=0;const R=document.querySelector(".xd-reel"),T=R&&R.firstElementChild;if(!T){M.st="still";return;}document.querySelectorAll(".m-xdraw .mfoot .btn").forEach(b=>b.disabled=true);R.classList.add("go");AU.sfx("whup");buzz(14);
  const last=M.i===XD.w.length-1,D=last?4200:3100,A=44,B=29*44,E=x=>1-Math.pow(1-x,3.4),t0=performance.now();let k0=1,lt=0,f0=0,fy=0,y=A,roll=0;
  const fr=()=>{if(UI.modal!==M||M.st!=="spin"||!T.isConnected){if(UI.modal===M&&M.st==="spin")xdLand(M);return;}const now=performance.now();let x;
    if(M.fast){if(!f0){f0=now;fy=y;}x=Math.min(1,(now-f0)/420);y=fy+(B-fy)*E(x);}else{x=Math.min(1,(now-t0)/D);y=A+(B+15-A)*E(Math.min(1,x/.93));if(x>.93)y=B+15*(1-(x-.93)/.07);}
    if(last&&!roll&&!M.fast&&x>.5){roll=1;AU.sfx("grroll");}
    T.style.transform=`translateY(${-y.toFixed(1)}px)`;const k=Math.round(y/44);if(k!==k0){k0=k;if(now-lt>45){lt=now;AU.sfx("tick");}R.style.setProperty("--k",k%2);}
    if(x<1)requestAnimationFrame(fr);else xdLand(M);};
  if(JUICE_RM())setTimeout(()=>xdLand(M),200);else requestAnimationFrame(fr);}
function xdLand(M){if(UI.modal!==M||M.st!=="spin")return;const w=XD.w[M.i],me=xdMine(w),k=M.i,R=document.querySelector(".xd-reel");M.st="land";if(R){R.classList.remove("go");R.classList.add("hit");}AU.sfx(me?"grwow":k===XD.w.length-1?"champ":"level");buzz(me?[60,40,120]:24);
  const q=R&&R.getBoundingClientRect();if(q)grConf(q.left+q.width/2,q.top+q.height/2,me?46:22);if(q&&me){setTimeout(()=>grConf(innerWidth*.2,innerHeight*.3,16),180);setTimeout(()=>grConf(innerWidth*.8,innerHeight*.26,16),320);}
  setTimeout(()=>{if(UI.modal!==M)return;M.i++;M.L=null;M.st="still";if(M.i>=XD.w.length)xdSeen("spin");render();const s=document.querySelector(`.xd-s[data-n="${k}"]`);if(s)mcAnim(s,[{transform:"scale(1.35)",filter:"brightness(1.9)"},{transform:"scale(.94)",offset:.5},{transform:"none",filter:"none"}],{duration:420,easing:"steps(12)"});},JUICE_RM()?500:me?1700:1050);}
function xdSeen(how){const S=xdSt();if(!S.seen){S.seen=1;popT("xdraw_seen",{me:S.me||"none",how});}xdSettle();save();}
Object.assign(ACT,{xdopen:async()=>{if(!XD){toast("Opening the list…");if(!await xdMe()){toast("Couldn't open the list. Check your internet and try again");return;}}else if(xdSt().n==null)await xdMe();xdOpen();},
  xdspin:()=>{const M=UI.modal;if(M&&M.type==="xdraw"&&M.st==="still")xdSpin(M);},xdfast:()=>{const M=UI.modal;if(!M||M.type!=="xdraw")return;if(M.st==="still")xdSpin(M);else if(M.st==="spin")M.fast=1;},
  xdskip:()=>{const M=UI.modal;if(!M||M.type!=="xdraw"||M.st!=="still")return;M.i=XD.w.length;xdSeen("skip");AU.sfx(xdSt().me==="w"?"grwow":"level");render();},
  xdclose:()=>{UI.modal=null;AU.sfx("ui");render();},
  xdget:()=>{const S=xdSt();if(!xdOwes()||!S.seen)return;S.got=1;popT("xdraw_prize",{me:S.me});
    if(S.me==="w"){if(!G.flags.xbest){G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;}xdSettle();save();AU.sfx("champ");if(G.flags.xbpick)UI.modal={type:"xbpick"};else UI.modal=null;render();return;}
    G.dust=(G.dust||0)+XDRAW.gift;xdSettle();save();AU.sfx("gift");UI.modal=null;render();toast(`Stardust +✦ ${XDRAW.gift} · 3 card pulls`);}});
