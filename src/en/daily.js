/* v1.91.232 (Man): gift box — daily check-in and playtime gifts.
   Check-in: 7 days in a row; missing a day starts again from day 1. Rewards go to the save that is open.
   Playtime: real time, counted only while the game is on screen and the player touched it in the last 2 minutes,
   up to 1 hour a day (kept per device in localStorage, claims kept per save). */
const GIFT_PX=pxIcon(["..rr....rr..","...rr..rr...","....rrrr....","kkkkkrrkkkkk","kyyyyrryyyyk","kkkkkrrkkkkk",".kgggrrgggk.",".kgggrrgggk.",".kgggrrgggk.",".kgggrrgggk.",".kkkkkkkkkk."],{k:"#1b1530",y:"#e04a5e",g:"#c8283c",r:"#f2c94c"}).replace('class="pxi"','class="pxi giftpx"');
const DAY_REW=[{dust:10},{dust:15},{card:"N"},{dust:20},{dust:30},{card:"N"},{card:"R",dust:20}] /* v1.91.238 (Man): day 7 is an R card + stardust, so the gacha keeps its SR */;
/* v1.91.245 (Man): 28 days in a row (four full weeks, never missing a day) = one SR card on top of the day's gift */
const RUN_SR=28;
function dailyRun(G){const D=G.daily||{},t=dToday();if(D.last===t)return {run:D.run||D.n||0,claimed:true};
  const run=D.last===dYesterday()?(D.run||D.n||0):0;return {run,claimed:false};}
const PLAY_TIERS=[{min:10,dust:10},{min:20,treat:1},{min:40,dust:20},{min:60,dust:30}];
const PLAY_MAX=3600,PLAY_IDLE=120000;
const dKey=t=>{const x=new Date(t);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");};
const dToday=()=>dKey(Date.now()),dYesterday=()=>{const x=new Date();x.setDate(x.getDate()-1);return dKey(x.getTime());};
function dailyState(G){const D=G.daily||{n:0,last:null},t=dToday();
  if(D.last===t)return {claimed:true,day:D.n};
  const cont=D.last===dYesterday()&&D.n<7;return {claimed:false,day:cont?D.n+1:1,reset:!!D.last&&!cont&&D.n<7};}
/* a card of the given rarity from the gacha pool: one the player does not own if possible, otherwise a spare copy */
function dailyCard(G,r){const pool=Object.keys(CARDS).filter(k=>CARDS[k].g&&CARDS[k].r===r&&cardOpen(G,k));if(!pool.length)return null;
  G.cards=G.cards||{};const nw=pool.filter(k=>!G.cards[k]),L=nw.length?nw:pool,id=L[Math.floor(Math.random()*L.length)],o=G.cards[id];
  if(!o)G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;}
  return {id,isNew:!o};}
const rewLabel=r=>r.card&&r.dust?`Card ${r.card} + stardust ${r.dust}`:r.dust?`Stardust ${r.dust}`:r.card?`Card ${r.card}`:r.treat?"A treat from the girls":"";
/* playtime: device-wide seconds for today */
function playGet(){let P=null;try{P=JSON.parse(localStorage.getItem("mtm_play")||"null");}catch(e){}const t=dToday();if(!P||P.date!==t)P={date:t,sec:0};return P;}
function playPut(P){try{localStorage.setItem("mtm_play",JSON.stringify(P));}catch(e){}}
function playGot(G){const t=dToday();if(!G.playGot||G.playGot.date!==t)G.playGot={date:t,got:[]};return G.playGot.got;}
const playReady=G=>{const s=playGet().sec,got=G?playGot(G):[];return PLAY_TIERS.filter((T,i)=>s>=T.min*60&&!got.includes(i)).length;};
function giftBadge(){if(typeof G==="undefined"||!G||!G.F)return 0;return (dailyState(G).claimed?0:1)+playReady(G);}
let playLastAct=Date.now(),playLastReady=-1,playTickAt=Date.now();
["pointerdown","keydown","wheel","touchstart"].forEach(ev=>{try{addEventListener(ev,()=>{playLastAct=Date.now();},{passive:true});}catch(e){}});
setInterval(()=>{try{if(typeof G==="undefined"||!G||!G.F||!UI.slot)return;if(document.visibilityState!=="visible"||Date.now()-playLastAct>PLAY_IDLE)return;
  const P=playGet();if(P.sec>=PLAY_MAX)return;P.sec=Math.min(PLAY_MAX,P.sec+5);playPut(P);playTickAt=Date.now();
  const r=playReady(G);if(r!==playLastReady){playLastReady=r;const b=document.querySelector(".giftbtn");if(b){b.classList.toggle("has",giftBadge()>0);const i=b.querySelector(".mbadge");if(giftBadge()>0&&!i)b.insertAdjacentHTML("beforeend",`<i class="mbadge">!</i>`);if(!giftBadge()&&i)i.remove();}}}catch(e){}},5000);
/* the 20-minute treat: someone in the camp brings something small — the whole camp rests a little */
const TREATS={kati:"I packed sticky rice and fried chicken for everyone! Eat up, then back to training!",mali:"I made khanom khrok for everyone! They're still warm.",rin:"I wrote down some stretches for you. Ten minutes of these is enough.",ploy:"My mom's boxing liniment. Rub it in before bed and you'll feel fresh tomorrow.",fah:"Shaved ice with every topping!! Fah is treating the whole camp!!"};
function giveTreat(G){const ids=Object.keys(TREATS).filter(id=>G.F[id]&&G.F[id].camp==="player"),id=ids.length?ids[Math.floor(Math.random()*ids.length)]:"kati";
  roster(G).forEach(f=>{f.fatigue=Math.max(0,f.fatigue-8);f.morale=Math.min(100,f.morale+3);});return {id,t:TREATS[id]};}
/* v1.91.232 (Man): two tabs, each a vertical timeline of pixel circles with live countdowns */
const dgPad=n=>String(n).padStart(2,"0");
const dgClock=sec=>{sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;return h?`${h}:${dgPad(m)}:${dgPad(x)}`:`${dgPad(m)}:${dgPad(x)}`;};
const dgToMidnight=()=>{const n=new Date(),z=new Date(n);z.setHours(24,0,0,0);return (z-n)/1000;};
const dgIcon=r=>r.card?`<span class="rch r${r.card}">${r.card}</span>`:r.treat?"🎁":"✦";
function dgNode(state,inner){return `<i class="dgnode ${state}"><i>${inner}</i></i>`;}
function dgDayTab(){const S=dailyState(G),streak=S.claimed?S.day:S.day-1;
  const rows=DAY_REW.map((r,i)=>{const d=i+1,done=S.claimed?d<=S.day:d<S.day,now=!S.claimed&&d===S.day,next=S.claimed&&d===S.day%7+1&&S.day<7||S.claimed&&S.day===7&&d===1;
    const st=done?"done":now?"now":next?"next":"lock";
    const right=done?`<b class="dgok">Claimed</b>`:now?`<button class="btn primary sm" data-act="dgiftday">Claim</button>`:next?`<span class="dgcd" data-cd="mid">${dgClock(dgToMidnight())}</span>`:`<span class="dglock">🔒</span>`;
    const sub=now?`<small class="dgsub">Claim before the day ends: <b data-cd="mid">${dgClock(dgToMidnight())}</b></small>`:next?`<small class="dgsub">Opens tomorrow. Don't miss it!</small>`:"";
    return `<li class="dgrow ${st} ${d===7?"big":""}">${dgNode(st,done?"✓":d)}<div class="dgcard"><div class="dgt"><small>Day ${d}</small><b>${dgIcon(r)} ${rewLabel(r)}</b>${sub}</div>${right}</div></li>`;}).join("");
  const R=dailyRun(G),into=R.run%RUN_SR,left=RUN_SR-into,gotToday=R.claimed&&R.run>0&&into===0,srToday=!R.claimed&&left===1;
  const srBar=`<div class="dgsr${srToday?" hot":""}"><span class="dgsrt"><span class="rch rSR">SR</span> ${RUN_SR} days in a row = SR card</span><span class="dgsrn">${gotToday?"Got it today!":srToday?"Claim it today!":`<b>${left}</b> days`}</span><i class="dgsrbar"><s style="width:${gotToday?100:into/RUN_SR*100}%"></s>${[1,2,3].map(k=>`<u style="left:${k*25}%"></u>`).join("")}</i></div>`;
  return `<div class="dghead"><span class="dgstreak">🔥 Streak: <b>${streak}</b> days</span><span class="meta">Miss a day and it starts again from day 1</span></div>${srBar}${S.reset?`<p class="dgwarn">You missed yesterday, so it started again from day 1</p>`:""}<ol class="dgline" style="--fill:${Math.min(1,(S.claimed?S.day:S.day-1)/6)}">${rows}</ol>`;}
/* the line fills node by node: the nodes are evenly spaced, the minutes are not */
function dgPlayFill(sec){const m=sec/60,T=PLAY_TIERS.map(t=>t.min);if(m>=T[T.length-1])return 1;let i=T.findIndex(x=>m<x);if(i<=0)return 0;return Math.min(1,(i-1+(m-T[i-1])/(T[i]-T[i-1]))/(T.length-1));}
function dgPlayTab(){const P=playGet(),got=playGot(G),nxt=PLAY_TIERS.findIndex(T=>P.sec<T.min*60);
  const rows=PLAY_TIERS.map((T,i)=>{const ok=P.sec>=T.min*60,has=got.includes(i),st=has?"done":ok?"now":i===nxt?"next":"lock";
    const right=has?`<b class="dgok">Claimed</b>`:ok?`<button class="btn primary sm" data-act="dgiftplay" data-v="${i}">Claim</button>`:i===nxt?`<span class="dgcd" data-cd="play" data-min="${T.min}">${dgClock(T.min*60-P.sec)}</span>`:`<span class="dglock">🔒</span>`;
    return `<li class="dgrow ${st} ${i===3?"big":""}">${dgNode(st,has?"✓":`${T.min}'`)}<div class="dgcard"><div class="dgt"><small>Play ${T.min} min</small><b>${dgIcon(T)} ${rewLabel(T)}</b>${i===nxt?`<small class="dgsub">Counts only while you play</small>`:""}</div>${right}</div></li>`;}).join("");
  const full=P.sec>=PLAY_MAX;
  return `<div class="dghead"><span class="dgstreak">⏱ Played today: <b data-cd="played">${Math.floor(P.sec/60)}</b> min</span><span class="meta">${full?"Hit today's 1-hour cap. It resets tomorrow.":"Up to 1 hour a day"}</span></div><ol class="dgline" style="--fill:${dgPlayFill(P.sec)}">${rows}</ol>${full?`<p class="meta dgfoot">Resets in <b data-cd="mid">${dgClock(dgToMidnight())}</b></p>`:""}`;}
function dgiftHTML(){const tab=UI.dgTab||(dailyState(G).claimed&&playReady(G)?"play":"day"),last=UI.giftMsg;UI.dgTab=tab;
  const dDot=dailyState(G).claimed?"":`<i class="dgdot"></i>`,pDot=playReady(G)?`<i class="dgdot"></i>`:"";
  return `<h2>${GIFT_PX} Daily gifts</h2>
   <div class="seg dgtabs"><button data-act="dgtab" data-v="day" aria-pressed="${tab==="day"}">Daily check-in ${dDot}</button><button data-act="dgtab" data-v="play" aria-pressed="${tab==="play"}">Playtime ${pDot}</button></div>
   ${last?`<div class="gmsg">${last}</div>`:""}
   ${tab==="day"?dgDayTab():dgPlayTab()}
   <div class="mfoot"><button class="btn" data-act="dgiftclose">Close</button></div>`;}
/* live countdowns: update the clocks every second without re-rendering the page */
setInterval(()=>{try{if(!UI.modal||UI.modal.type!=="dgift")return;const m=dgToMidnight(),P=playGet();
  document.querySelectorAll('[data-cd="mid"]').forEach(e=>{e.textContent=dgClock(m);});
  const live=document.visibilityState==="visible"&&Date.now()-playLastAct<=PLAY_IDLE,extra=live?Math.min(5,(Date.now()-playTickAt)/1000):0;
  document.querySelectorAll('[data-cd="play"]').forEach(e=>{const left=+e.dataset.min*60-P.sec-extra;if(left<=0){render();return;}e.textContent=dgClock(left);e.classList.toggle("paused",!live);});
  document.querySelectorAll('[data-cd="played"]').forEach(e=>{e.textContent=Math.floor(P.sec/60);});
  if(m>86395)render();}catch(e){}},1000);
function giftCardMsg(res){if(!res)return "";const C=CARDS[res.id];return `Got card <b>${esc(C.t)}</b> <span class="rch r${C.r}">${C.r}</span>${res.isNew?" New!":" (a spare copy, use it to level up the card)"}`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dgift:()=>{UI.giftMsg=null;UI.dgTab=null;UI.modal={type:"dgift"};render();},
  dgtab:d=>{UI.dgTab=d.v;UI.giftMsg=null;render();},
  dgiftclose:()=>{UI.giftMsg=null;UI.modal=null;render();},
  dgiftday:()=>{const S=dailyState(G);if(S.claimed)return;const r=DAY_REW[S.day-1];let msg="";
    if(r.dust){G.dust=(G.dust||0)+r.dust;msg=`Got stardust <b>${r.dust}</b> · you now have ${G.dust}`;}
    if(r.card)msg=giftCardMsg(dailyCard(G,r.card))+(r.dust?` · stardust +${r.dust}`:"");
    const run=dailyRun(G).run+1;let bonus="";if(run%RUN_SR===0)bonus=`<br>🌟 ${RUN_SR} days! ${giftCardMsg(dailyCard(G,"SR"))}`;
    G.daily={n:S.day,last:dToday(),run};UI.giftMsg=`🎁 Day ${S.day}: ${msg}${bonus}`;save();render();},
  dgiftplay:d=>{const i=+d.v,T=PLAY_TIERS[i],got=playGot(G);if(!T||got.includes(i)||playGet().sec<T.min*60)return;got.push(i);let msg="";
    if(T.dust){G.dust=(G.dust||0)+T.dust;msg=`Got stardust <b>${T.dust}</b> · you now have ${G.dust}`;}
    if(T.treat){const t=giveTreat(G);save();UI.giftMsg=null;UI.modal=null;
      /* a short scene: she hands it over, then the effect is spelled out, then back to the gift box */
      playScene([{n:t.id,f:"happy",l:"casual",t:t.t},{n:"nar",t:"🎁 A treat from the girls: whole camp fatigue −8 · morale +3"}],()=>{UI.giftMsg=`⏱ ${T.min} min: treat received. Whole camp fatigue −8 · morale +3`;UI.modal={type:"dgift"};render();},{bg:"camp",look:"casual"});return;}
    UI.giftMsg=`⏱ ${T.min} min: ${msg}`;save();render();}});
