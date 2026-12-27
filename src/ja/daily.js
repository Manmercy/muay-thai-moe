/* v1.91.232 (Man): gift box — daily check-in and playtime gifts.
   Check-in: 7 days in a row; missing a day starts again from day 1. Rewards go to the save that is open.
   Playtime: real time, counted only while the game is on screen and the player touched it in the last 2 minutes,
   up to 1 hour a day (kept per device in localStorage, claims kept per save). */
const GIFT_PX=pxIcon(["..rr....rr..","...rr..rr...","....rrrr....","kkkkkrrkkkkk","kyyyyrryyyyk","kkkkkrrkkkkk",".kgggrrgggk.",".kgggrrgggk.",".kgggrrgggk.",".kgggrrgggk.",".kkkkkkkkkk."],{k:"#1b1530",y:"#e04a5e",g:"#c8283c",r:"#f2c94c"}).replace('class="pxi"','class="pxi giftpx"');
const DAY_REW=[{dust:10},{dust:15},{card:"N"},{dust:20},{dust:30},{card:"N"},{card:"R",dust:20}] /* v1.91.238 (Man): day 7 is an R card + stardust, so the gacha keeps its SR */;
/* v1.91.245 (Man): 28 days in a row (four full weeks, never missing a day) = one SR card on top of the day's gift */
const RUN_SR=28;
function dailyRun(G){const D=G.daily||{},t=dToday();if(dHeld(D.last,t))return {run:D.run||D.n||0,claimed:true};
  const run=D.last===dYesterday()?(D.run||D.n||0):0;return {run,claimed:false};}
const PLAY_TIERS=[{min:10,dust:10},{min:20,treat:1},{min:40,dust:20},{min:60,dust:30}];
const PLAY_MAX=3600,PLAY_IDLE=120000;
const dKey=t=>{const x=new Date(t);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");};
const dToday=()=>dKey(Date.now()),dYesterday=()=>{const x=new Date();x.setDate(x.getDate()-1);return dKey(x.getTime());};
/* v1.91.541: a gift already taken stays taken when the device clock is set back (up to 3 days — a clock that was wrong by more must not lock the box) */
const dHeld=(last,t)=>!!last&&(last===t||(last>t&&Date.parse(last)-Date.parse(t)<=3*864e5));
function dailyState(G){const D=G.daily||{n:0,last:null},t=dToday();
  if(dHeld(D.last,t))return {claimed:true,day:D.n};
  const cont=D.last===dYesterday()&&D.n<7;return {claimed:false,day:cont?D.n+1:1,reset:!!D.last&&!cont&&D.n<7};}
/* a card of the given rarity from the gacha pool: one the player does not own if possible, otherwise a spare copy */
function dailyCard(G,r){const pool=Object.keys(CARDS).filter(k=>CARDS[k].g&&CARDS[k].r===r&&cardOpen(G,k));if(!pool.length)return null;
  G.cards=G.cards||{};const nw=pool.filter(k=>!G.cards[k]),L=nw.length?nw:pool,id=L[Math.floor(Math.random()*L.length)],o=G.cards[id];
  if(!o)G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;}
  return {id,isNew:!o};}
const rewLabel=r=>r.card&&r.dust?`カード ${r.card} + 星のかけら ${r.dust}`:r.dust?`星のかけら ${r.dust}`:r.card?`カード ${r.card}`:r.treat?"女の子たちからの差し入れ":"";
/* playtime: device-wide seconds for today */
function playGet(){let P=null;try{P=JSON.parse(localStorage.getItem("mtm_play")||"null");}catch(e){}const t=dToday();if(!P||!dHeld(P.date,t))P={date:t,sec:0};return P;}
function playPut(P){try{localStorage.setItem("mtm_play",JSON.stringify(P));}catch(e){}}
function playGot(G){const t=dToday();if(!G.playGot||!dHeld(G.playGot.date,t))G.playGot={date:t,got:[]};return G.playGot.got;}
const playReady=G=>{const s=playGet().sec,got=G?playGot(G):[];return PLAY_TIERS.filter((T,i)=>s>=T.min*60&&!got.includes(i)).length;};
function giftBadge(){if(typeof G==="undefined"||!G||!G.F)return 0;return (dailyState(G).claimed?0:1)+playReady(G);}
let playLastAct=Date.now(),playLastReady=-1,playTickAt=Date.now();
["pointerdown","keydown","wheel","touchstart"].forEach(ev=>{try{addEventListener(ev,()=>{playLastAct=Date.now();},{passive:true});}catch(e){}});
setInterval(()=>{try{if(typeof G==="undefined"||!G||!G.F||!UI.slot)return;if(document.visibilityState!=="visible"||Date.now()-playLastAct>PLAY_IDLE)return;
  const P=playGet();if(P.sec>=PLAY_MAX)return;P.sec=Math.min(PLAY_MAX,P.sec+5);playPut(P);playTickAt=Date.now();
  const r=playReady(G);if(r!==playLastReady){playLastReady=r;if(typeof cgSync==="function")cgSync();}}catch(e){}},5000);
/* the 20-minute treat: someone in the camp brings something small — the whole camp rests a little */
const TREATS={kati:"みんなにカオニャオとフライドチキンを包んできました！食べたら練習の続きですよ",mali:"マリ、カノムクロックを作ってきました～ まだあつあつですよ～",rin:"筋肉をほぐすストレッチを書いておきました。この通りに10分で十分です",ploy:"お母さん直伝のムエタイオイル。寝る前に塗ると明日は疲れが抜けてる",fah:"かき氷、全部のせ！！ファーのおごりだからね、ジム全員分！！"};
function giveTreat(G){const ids=Object.keys(TREATS).filter(id=>G.F[id]&&G.F[id].camp==="player"),id=ids.length?ids[Math.floor(Math.random()*ids.length)]:"kati";
  roster(G).forEach(f=>{f.fatigue=Math.max(0,f.fatigue-8);f.morale=Math.min(100,f.morale+3);});return {id,t:TREATS[id]};}
/* v1.91.232 (Man): two tabs, each a vertical timeline of pixel circles with live countdowns */
const dgPad=n=>String(n).padStart(2,"0");
const dgClock=sec=>{sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;return h?`${h}:${dgPad(m)}:${dgPad(x)}`:`${dgPad(m)}:${dgPad(x)}`;};
const dgToMidnight=()=>{const n=new Date(),z=new Date(n);z.setHours(24,0,0,0);return (z-n)/1000;};
const dgIcon=r=>r.card?`<span class="rch r${r.card}">${r.card}</span>`:r.treat?"🎁":"✦";
/* v1.91.517 (Man: "make it a small popup, not the whole screen, both tabs") — was a tall timeline of rows. Now tiles, one progress strip and one button.
   Both tabs share the same four blocks (head, two rows of tiles, strip, button) so switching tabs does not move the window (v1.91.498). */
function dgTile(st,top,r,big){return `<li class="dgtile ${st}${big?" big":""}"><small>${top}</small><i class="dgti">${dgIcon(r)}</i><b>${rewLabel(r)}</b>${st==="done"?`<em class="dgtick">✓</em>`:""}</li>`;}
const dgHead=(l,r)=>UI.giftMsg?`<div class="dghead msg" role="status">${UI.giftMsg}</div>`:`<div class="dghead"><span class="dgstreak">${l}</span><span class="meta">${r}</span></div>`;
function dgDayTab(){const S=dailyState(G),streak=S.claimed?S.day:S.day-1;
  const rows=DAY_REW.map((r,i)=>{const d=i+1,st=(S.claimed?d<=S.day:d<S.day)?"done":!S.claimed&&d===S.day?"now":"lock";return dgTile(st,`Day ${d}`,r,d===7);}).join("");
  const R=dailyRun(G),into=R.run%RUN_SR,left=RUN_SR-into,gotToday=R.claimed&&R.run>0&&into===0,srToday=!R.claimed&&left===1;
  const strip=`<div class="dgsr${srToday?" hot":""}"><span class="dgsrt"><span class="rch rSR">SR</span> ${RUN_SR} 日でSRカード</span><span class="dgsrn">${gotToday?"今日はゲット！":srToday?"今日受け取れる！":`あと <b>${left}</b> 日`}</span><i class="dgsrbar"><s style="width:${gotToday?100:into/RUN_SR*100}%"></s></i></div>`;
  const btn=S.claimed?`<button class="btn dgmain" disabled>受取済み · 次まで <b data-cd="mid">${dgClock(dgToMidnight())}</b></button>`:`<button class="btn primary dgmain" data-act="dgiftday">受け取る：${rewLabel(DAY_REW[S.day-1])}</button>`;
  return `${dgHead(`🔥 連続 <b>${streak}</b> 日`,S.reset?"昨日お休み、1日目から":"1日空くと最初から")}<ol class="dgtiles">${rows}</ol>${strip}${btn}`;}
function dgPlayTab(){const P=playGet(),got=playGot(G),nxt=PLAY_TIERS.findIndex(T=>P.sec<T.min*60),rdy=PLAY_TIERS.findIndex((T,i)=>P.sec>=T.min*60&&!got.includes(i)),full=P.sec>=PLAY_MAX;
  const rows=PLAY_TIERS.map((T,i)=>dgTile(got.includes(i)?"done":P.sec>=T.min*60?"now":"lock",`プレイ ${T.min}分`,T)).join("");
  const strip=`<div class="dgsr"><span class="dgsrt">${full?"1時間達成":"プレイ中のみカウント"}</span><span class="dgsrn"><b data-cd="played">${Math.floor(P.sec/60)}</b> / 60分</span><i class="dgsrbar"><s style="width:${Math.min(100,P.sec/PLAY_MAX*100)}%"></s></i></div>`;
  const btn=rdy>=0?`<button class="btn primary dgmain" data-act="dgiftplay" data-v="${rdy}">受け取る：${rewLabel(PLAY_TIERS[rdy])}</button>`:nxt>=0?`<button class="btn dgmain" disabled>次のギフトまで <b data-cd="play" data-min="${PLAY_TIERS[nxt].min}">${dgClock(PLAY_TIERS[nxt].min*60-P.sec)}</b></button>`:`<button class="btn dgmain" disabled>全部受取済み · 更新まで <b data-cd="mid">${dgClock(dgToMidnight())}</b></button>`;
  return `${dgHead(`⏱ 今日のプレイ <b data-cd="played">${Math.floor(P.sec/60)}</b>分`,"1日1時間まで")}<ol class="dgtiles two">${rows}</ol>${strip}${btn}`;}
function dgiftHTML(){const tab=UI.dgTab||(dailyState(G).claimed&&playReady(G)?"play":"day");UI.dgTab=tab;
  const dDot=dailyState(G).claimed?"":`<i class="dgdot"></i>`,pDot=playReady(G)?`<i class="dgdot"></i>`:"";
  return `<h2>${GIFT_PX} 毎日のプレゼント</h2>
   <div class="seg dgtabs"><button data-act="dgtab" data-v="day" aria-pressed="${tab==="day"}">毎日チェックイン${dDot}</button><button data-act="dgtab" data-v="play" aria-pressed="${tab==="play"}">プレイ時間${pDot}</button></div>
   ${tab==="day"?dgDayTab():dgPlayTab()}`;}
/* live countdowns: update the clocks every second without re-rendering the page */
setInterval(()=>{try{if(!UI.modal||UI.modal.type!=="dgift")return;const m=dgToMidnight(),P=playGet();
  document.querySelectorAll('[data-cd="mid"]').forEach(e=>{e.textContent=dgClock(m);});
  const live=document.visibilityState==="visible"&&Date.now()-playLastAct<=PLAY_IDLE,extra=live?Math.min(5,(Date.now()-playTickAt)/1000):0;
  document.querySelectorAll('[data-cd="play"]').forEach(e=>{const left=+e.dataset.min*60-P.sec-extra;if(left<=0){render();return;}e.textContent=dgClock(left);e.classList.toggle("paused",!live);});
  document.querySelectorAll('[data-cd="played"]').forEach(e=>{e.textContent=Math.floor(P.sec/60);});
  if(m>86395)render();}catch(e){}},1000);
function giftCardMsg(res){if(!res)return "";const C=CARDS[res.id];return `カード <b>${esc(C.t)}</b> <span class="rch r${C.r}">${C.r}</span>${res.isNew?" 新しい1枚！":"（ダブり。カードのレベル上げに使える）"}`;}
function dgTakeDay(G){const S=dailyState(G);if(S.claimed)return null;const r=DAY_REW[S.day-1],run=dailyRun(G).run+1,R={day:S.day,run,dust:r.dust||0,card:null,sr:null};
  if(r.dust)G.dust=(G.dust||0)+r.dust;if(r.card)R.card=dailyCard(G,r.card);if(run%RUN_SR===0)R.sr=dailyCard(G,"SR");G.daily={n:S.day,last:dToday(),run};return R;}
function dgTakePlay(G,i){const T=PLAY_TIERS[i],got=playGot(G);if(!T||got.includes(i)||playGet().sec<T.min*60)return null;got.push(i);if(T.dust)G.dust=(G.dust||0)+T.dust;return T;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dgift:()=>{UI.giftMsg=null;UI.dgTab=null;UI.modal={type:"dgift"};render();},
  dgtab:d=>{UI.dgTab=d.v;UI.giftMsg=null;render();},
  dgiftclose:()=>{UI.giftMsg=null;UI.modal=null;render();},
  dgiftday:()=>{const R=dgTakeDay(G);if(!R)return;
    let msg=R.dust?`星のかけら <b>${R.dust}</b> · 今の所持 ${G.dust}`:"";if(R.card)msg=giftCardMsg(R.card)+(R.dust?` · 星のかけら +${R.dust}`:"");
    const bonus=R.sr?`<br>🌟 連続 ${RUN_SR} 日達成！${giftCardMsg(R.sr)}`:"";UI.giftMsg=`🎁 ログイン ${R.day}: ${msg}${bonus}`;save();render();},
  dgiftplay:d=>{const T=dgTakePlay(G,+d.v);if(!T)return;let msg="";
    if(T.dust){msg=`星のかけら <b>${T.dust}</b> · 今の所持 ${G.dust}`;}
    if(T.treat){const t=giveTreat(G);save();UI.giftMsg=null;UI.modal=null;
      /* a short scene: she hands it over, then the effect is spelled out, then back to the gift box */
      playScene([{n:t.id,f:"happy",l:"casual",t:t.t},{n:"nar",t:"🎁 女の子たちからの差し入れ：ジム全員の疲労 −8 · 士気 +3"}],()=>{UI.giftMsg=`⏱ ${T.min} 分：差し入れを受け取った。ジム全員の疲労 −8 · 士気 +3`;UI.modal={type:"dgift"};render();},{bg:"camp",look:"casual"});return;}
    UI.giftMsg=`⏱ ${T.min} 分：${msg}`;save();render();}});
