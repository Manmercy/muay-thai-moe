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
const rewLabel=r=>r.card&&r.dust?`การ์ด ${r.card} + เศษดาว ${r.dust}`:r.dust?`เศษดาว ${r.dust}`:r.card?`การ์ด ${r.card}`:r.treat?"ของฝากจากสาว ๆ":"";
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
const TREATS={kati:"ห่อข้าวเหนียวไก่ทอดมาให้ทุกคนค่ะ! กินแล้วไปซ้อมต่อนะคะ",mali:"มะลิทำขนมครกมาฝากค่ะ ยังร้อน ๆ อยู่เลย",rin:"ฉันจดท่ายืดเหยียดคลายกล้ามเนื้อไว้ให้ ทำตามนี้สิบนาทีพอ",ploy:"น้ำมันมวยสูตรแม่ ทาก่อนนอนแล้วพรุ่งนี้จะหายล้า",fah:"น้ำแข็งใสใส่ทุกอย่าง!! ฟ้าเลี้ยงเองทั้งค่าย!!"};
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
    const right=done?`<b class="dgok">รับแล้ว</b>`:now?`<button class="btn primary sm" data-act="dgiftday">รับ</button>`:next?`<span class="dgcd" data-cd="mid">${dgClock(dgToMidnight())}</span>`:`<span class="dglock">🔒</span>`;
    const sub=now?`<small class="dgsub">รับก่อนหมดวันใน <b data-cd="mid">${dgClock(dgToMidnight())}</b></small>`:next?`<small class="dgsub">เปิดพรุ่งนี้ เข้าเกมให้ทันนะ</small>`:"";
    return `<li class="dgrow ${st} ${d===7?"big":""}">${dgNode(st,done?"✓":d)}<div class="dgcard"><div class="dgt"><small>วันที่ ${d}</small><b>${dgIcon(r)} ${rewLabel(r)}</b>${sub}</div>${right}</div></li>`;}).join("");
  const R=dailyRun(G),into=R.run%RUN_SR,left=RUN_SR-into,gotToday=R.claimed&&R.run>0&&into===0,srToday=!R.claimed&&left===1;
  const srBar=`<div class="dgsr${srToday?" hot":""}"><span class="dgsrt"><span class="rch rSR">SR</span> ต่อเนื่องครบ ${RUN_SR} วัน รับการ์ด SR</span><span class="dgsrn">${gotToday?"ได้แล้ววันนี้!":srToday?"รับวันนี้ได้เลย!":`อีก <b>${left}</b> วัน`}</span><i class="dgsrbar"><s style="width:${gotToday?100:into/RUN_SR*100}%"></s>${[1,2,3].map(k=>`<u style="left:${k*25}%"></u>`).join("")}</i></div>`;
  return `<div class="dghead"><span class="dgstreak">🔥 ต่อเนื่อง <b>${streak}</b> วัน</span><span class="meta">ขาดวันเดียว นับวันที่ 1 ใหม่</span></div>${srBar}${S.reset?`<p class="dgwarn">เมื่อวานไม่ได้เข้า เริ่มนับวันที่ 1 ใหม่แล้ว</p>`:""}<ol class="dgline" style="--fill:${Math.min(1,(S.claimed?S.day:S.day-1)/6)}">${rows}</ol>`;}
/* the line fills node by node: the nodes are evenly spaced, the minutes are not */
function dgPlayFill(sec){const m=sec/60,T=PLAY_TIERS.map(t=>t.min);if(m>=T[T.length-1])return 1;let i=T.findIndex(x=>m<x);if(i<=0)return 0;return Math.min(1,(i-1+(m-T[i-1])/(T[i]-T[i-1]))/(T.length-1));}
function dgPlayTab(){const P=playGet(),got=playGot(G),nxt=PLAY_TIERS.findIndex(T=>P.sec<T.min*60);
  const rows=PLAY_TIERS.map((T,i)=>{const ok=P.sec>=T.min*60,has=got.includes(i),st=has?"done":ok?"now":i===nxt?"next":"lock";
    const right=has?`<b class="dgok">รับแล้ว</b>`:ok?`<button class="btn primary sm" data-act="dgiftplay" data-v="${i}">รับ</button>`:i===nxt?`<span class="dgcd" data-cd="play" data-min="${T.min}">${dgClock(T.min*60-P.sec)}</span>`:`<span class="dglock">🔒</span>`;
    return `<li class="dgrow ${st} ${i===3?"big":""}">${dgNode(st,has?"✓":`${T.min}'`)}<div class="dgcard"><div class="dgt"><small>เล่นครบ ${T.min} นาที</small><b>${dgIcon(T)} ${rewLabel(T)}</b>${i===nxt?`<small class="dgsub">นับเฉพาะตอนเล่นอยู่</small>`:""}</div>${right}</div></li>`;}).join("");
  const full=P.sec>=PLAY_MAX;
  return `<div class="dghead"><span class="dgstreak">⏱ วันนี้เล่นไปแล้ว <b data-cd="played">${Math.floor(P.sec/60)}</b> นาที</span><span class="meta">${full?"ครบ 1 ชั่วโมงแล้ว พรุ่งนี้เริ่มนับใหม่":"สูงสุดวันละ 1 ชั่วโมง"}</span></div><ol class="dgline" style="--fill:${dgPlayFill(P.sec)}">${rows}</ol>${full?`<p class="meta dgfoot">รอบใหม่เริ่มใน <b data-cd="mid">${dgClock(dgToMidnight())}</b></p>`:""}`;}
function dgiftHTML(){const tab=UI.dgTab||(dailyState(G).claimed&&playReady(G)?"play":"day"),last=UI.giftMsg;UI.dgTab=tab;
  const dDot=dailyState(G).claimed?"":`<i class="dgdot"></i>`,pDot=playReady(G)?`<i class="dgdot"></i>`:"";
  return `<h2>${GIFT_PX} ของขวัญประจำวัน</h2>
   <div class="seg dgtabs"><button data-act="dgtab" data-v="day" aria-pressed="${tab==="day"}">เช็กอินรายวัน${dDot}</button><button data-act="dgtab" data-v="play" aria-pressed="${tab==="play"}">เวลาเล่น${pDot}</button></div>
   ${last?`<div class="gmsg">${last}</div>`:""}
   ${tab==="day"?dgDayTab():dgPlayTab()}
   <div class="mfoot"><button class="btn" data-act="dgiftclose">ปิด</button></div>`;}
/* live countdowns: update the clocks every second without re-rendering the page */
setInterval(()=>{try{if(!UI.modal||UI.modal.type!=="dgift")return;const m=dgToMidnight(),P=playGet();
  document.querySelectorAll('[data-cd="mid"]').forEach(e=>{e.textContent=dgClock(m);});
  const live=document.visibilityState==="visible"&&Date.now()-playLastAct<=PLAY_IDLE,extra=live?Math.min(5,(Date.now()-playTickAt)/1000):0;
  document.querySelectorAll('[data-cd="play"]').forEach(e=>{const left=+e.dataset.min*60-P.sec-extra;if(left<=0){render();return;}e.textContent=dgClock(left);e.classList.toggle("paused",!live);});
  document.querySelectorAll('[data-cd="played"]').forEach(e=>{e.textContent=Math.floor(P.sec/60);});
  if(m>86395)render();}catch(e){}},1000);
function giftCardMsg(res){if(!res)return "";const C=CARDS[res.id];return `ได้การ์ด <b>${esc(C.t)}</b> <span class="rch r${C.r}">${C.r}</span>${res.isNew?" ใบใหม่!":" (ใบซ้ำ เก็บไว้อัปเลเวลการ์ดได้)"}`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dgift:()=>{UI.giftMsg=null;UI.dgTab=null;UI.modal={type:"dgift"};render();},
  dgtab:d=>{UI.dgTab=d.v;UI.giftMsg=null;render();},
  dgiftclose:()=>{UI.giftMsg=null;UI.modal=null;render();},
  dgiftday:()=>{const S=dailyState(G);if(S.claimed)return;const r=DAY_REW[S.day-1];let msg="";
    if(r.dust){G.dust=(G.dust||0)+r.dust;msg=`ได้เศษดาว <b>${r.dust}</b> · ตอนนี้มี ${G.dust}`;}
    if(r.card)msg=giftCardMsg(dailyCard(G,r.card))+(r.dust?` · เศษดาว +${r.dust}`:"");
    const run=dailyRun(G).run+1;let bonus="";if(run%RUN_SR===0)bonus=`<br>🌟 ต่อเนื่องครบ ${RUN_SR} วัน! ${giftCardMsg(dailyCard(G,"SR"))}`;
    G.daily={n:S.day,last:dToday(),run};UI.giftMsg=`🎁 วันที่ ${S.day}: ${msg}${bonus}`;save();render();},
  dgiftplay:d=>{const i=+d.v,T=PLAY_TIERS[i],got=playGot(G);if(!T||got.includes(i)||playGet().sec<T.min*60)return;got.push(i);let msg="";
    if(T.dust){G.dust=(G.dust||0)+T.dust;msg=`ได้เศษดาว <b>${T.dust}</b> · ตอนนี้มี ${G.dust}`;}
    if(T.treat){const t=giveTreat(G);save();UI.giftMsg=null;UI.modal=null;
      /* a short scene: she hands it over, then the effect is spelled out, then back to the gift box */
      playScene([{n:t.id,f:"happy",l:"casual",t:t.t},{n:"nar",t:"🎁 ของฝากจากสาว ๆ: ทั้งค่ายหายล้า −8 · กำลังใจ +3"}],()=>{UI.giftMsg=`⏱ ${T.min} นาที: ได้รับของฝากแล้ว ทั้งค่ายหายล้า −8 · กำลังใจ +3`;UI.modal={type:"dgift"};render();},{bg:"camp",look:"casual"});return;}
    UI.giftMsg=`⏱ ${T.min} นาที: ${msg}`;save();render();}});
