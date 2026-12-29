/* v1.91.264 (Man · economy spec step 1): the corner crew and the fighters' own care team.
   Late game money piles up with nothing to buy. These are things the player chooses to pay for, each with an effect you can feel in a fight:
   - the corner crew (hired for the camp, paid a small retainer every week plus a fee for each fight they work)
   - a care team per fighter, opened by her rating (pay weekly while she has it, drop it any time)
   Nothing here is needed early on; every hook in the engine is a no-op when nobody is hired. */
/* v1.91.587 (Man, 29 Dec: "make the corner team worth it"): all three together moved a fight from 50 to 51%. Now each one does two things you can point at, one in the fight and one the camp feels.
   Measured with even fighters, 2,000 bouts a side: 3 rounds 55% (trained 59%), 5 rounds 57% (trained 61%). Prices stay. */
const CREW={
 main:{name:"ムー兄さん",role:"チーフセコンド",fee:3000,wage:800,per:2250,fx:[.3,.5],prep:[.02,.035],eff:[["命中","+2%","+3.5%"],["コーナー指示","+30%","+50%"]]},
 cut:{name:"ピアクおじさん",role:"止血係",fee:2000,wage:400,per:1200,fx:[.5,.65],hp:[.5,.8],inj:[.3,.45],eff:[["休憩中のHP回復","+50%","+80%"],["試合後のケガ","−30%","−45%"]]},
 rub:{name:"シーおばさん",role:"リングサイドのマッサージ師",fee:2000,wage:400,per:1200,fx:[.3,.5],fat:[6,10],eff:[["休憩中のスタミナ回復","+30%","+50%"],["試合後の疲労","−6","−10"]]}};
const CREW_TRAIN=20000,CREW_AWAY=2;
const crewOf=(G,k)=>(G.crew||{})[k]||null;
const crewHas=(G,k)=>{const c=crewOf(G,k);return !!c&&!(c.awayAbs>absWeek(G));};
const crewWeekly=G=>Object.keys(G.crew||{}).reduce((s,k)=>s+(CREW[k]?CREW[k].wage:0),0)+careWeekly(G);
/* a big night takes the whole crew, an ordinary one only the head of the corner (the player can change it on the fight plan) */
const crewBig=b=>!!b&&((b.rounds||3)>=5||!!b.title||!!b.region||!!b.cup||!!b.vc||!!b.tg||["final","semi","special"].includes(b.tier));
const crewPick=(G,b)=>(b&&b.crew?b.crew:crewBig(b)?Object.keys(CREW):["main"]).filter(k=>crewHas(G,k));
const crewCost=(G,b)=>crewPick(G,b).reduce((s,k)=>s+CREW[k].per,0);
function crewApply(G,S,b){if(!S||!b)return;const ks=crewPick(G,b);if(!ks.length)return;
  const lv=k=>crewOf(G,k).lv>=2?1:0;
  if(ks.includes("main")){S.crewMain=CREW.main.fx[lv("main")];S.prep=(S.prep||0)+CREW.main.prep[lv("main")];}if(ks.includes("cut")){S.crewCut=CREW.cut.fx[lv("cut")];S.crewHp=CREW.cut.hp[lv("cut")];}if(ks.includes("rub"))S.crewRub=CREW.rub.fx[lv("rub")];
  if(!b.crewPaid){const c=crewCost(G,b);G.cash-=c;b.crewPaid=c;G.log.push(`コーナーチームの同行：${G.F[b.a]?G.F[b.a].name:""} (${ks.map(k=>CREW[k].role).join(" · ")}）料金 ${fmt(c)}`);}}
/* after the bell: only somebody who really stood in that corner (the fee was paid) helps */
const crewAfter=(G,f,b,k,q)=>{if(!f||f.camp!=="player"||!b||!b.crewPaid||!CREW[k][q])return 0;const L=b.crew||(crewBig(b)?Object.keys(CREW):["main"]);return L.includes(k)&&crewHas(G,k)?CREW[k][q][crewOf(G,k).lv>=2?1:0]:0;};
function crewHire(G,k){const C=CREW[k];if(!C||crewOf(G,k)||G.cash<C.fee)return false;G.cash-=C.fee;G.crew=G.crew||{};G.crew[k]={lv:1,awayAbs:0};G.log.push(`${C.name} がコーナーチームに加わった（${C.role})`);return true;}
function crewFire(G,k){if(!crewOf(G,k))return false;delete G.crew[k];return true;}
function crewTrain(G,k){const c=crewOf(G,k);if(!c||c.lv>=2||c.awayAbs>absWeek(G)||G.cash<CREW_TRAIN)return false;G.cash-=CREW_TRAIN;c.lv=2;c.awayAbs=absWeek(G)+CREW_AWAY;G.log.push(`派遣：${CREW[k].name} を研修へ ${CREW_AWAY}週`);return true;}

/* ---- care team per fighter, opened by her rating ---- */
const CARETEAM={
 spar:{name:"雇ったスパー相手",elo:1250,wage:1000,desc:"練習 +5%"},
 physio:{name:"理学療法士",elo:1400,wage:2400,desc:"試合後のケガの確率 −30% · ケガの回復が早くなる"},
 nutri:{name:"栄養士",elo:1550,wage:3000,desc:"毎週さらに疲労 −3"},
 team:{name:"専属ケアチーム",elo:1700,wage:5000,desc:"負けても士気がほとんど下がらない"}};
const careOpen=(f,k)=>(f.elo||1000)>=CARETEAM[k].elo;
const careOn=(f,k)=>!!f&&f.camp==="player"&&!!(f.care&&f.care[k])&&careOpen(f,k);
const careWeekly=G=>roster(G).reduce((s,f)=>s+Object.keys(CARETEAM).reduce((t,k)=>t+(careOn(f,k)?CARETEAM[k].wage:0),0),0);
const careParts=G=>{const P=[];for(const f of roster(G))for(const k in CARETEAM)if(careOn(f,k))P.push([`${f.name} · ${CARETEAM[k].name}`,CARETEAM[k].wage]);return P;};
/* engine hooks (all 1 / 0 when nothing is hired) */
const careTrainMul=f=>careOn(f,"spar")?1.05:1;
const careInjMul=f=>careOn(f,"physio")?.7:1;

function crewHTML(){const c0=G.crew||{};
  return `<h3>コーナーチーム</h3><p class="meta">インターバルに選手とコーナーに立つ · トレーナー枠は使わない · 毎週の料金と、連れて行く試合ごとの料金がかかる · 試合プランで試合ごとに誰を連れて行くか選べる（初期設定：大きな試合は全員、普通の試合はチーフセコンド）</p>
   <div class="crews">${Object.entries(CREW).map(([k,C])=>{const c=c0[k],lv=c?c.lv:0,away=c&&c.awayAbs>absWeek(G);
    /* v1.91.578 (Man: "do they have levels?"): one row each — who, how far along, what it does now and next, what it costs */
    return `<div class="crw${c?" on":""}"><img src="${ASSET}staff_${k}_face.webp" alt="" loading="lazy"><div><b>${C.name} <small>${C.role}</small></b>${C.eff.map(e=>`<p>${e[0]} <u><em>${e[lv>=2?2:1]}</em>${lv<2?` <i>▸ ${e[2]}</i>`:""}</u></p>`).join("")}<p class="w"><span>${`${fmt(C.wage)}/週`}</span> <span>${`${fmt(C.per)}/試合`}</span></p></div>
     <div class="crb">${typeof cuPips==="function"?cuPips(lv,2):""}${c?`${away?`<small>研修中</small>`:lv<2?`<button class="btn sm gold" data-act="crewtrain" data-v="${k}" ${G.cash<CREW_TRAIN?"disabled":""}>研修 ${fmt(CREW_TRAIN)}</button>`:""}<button class="linkbtn" data-act="crewfire" data-v="${k}">解雇</button>`:`<button class="btn sm gold" data-act="crewhire" data-v="${k}" ${G.cash<C.fee?"disabled":""}>雇う ${fmt(C.fee)}</button>`}</div></div>`;}).join("")}</div>${careTeamHTML()}`;}
function crewPlanHTML(b){const ks=Object.keys(G.crew||{});if(!ks.length||!b)return "";const pick=crewPick(G,b);
  return `<h3>この試合のコーナーチーム</h3><div class="tgrid three">${ks.map(k=>{const ok=crewHas(G,k);return `<button data-act="crewtog" data-id="${b.id}" data-v="${k}" aria-pressed="${pick.includes(k)}" ${ok?"":"disabled"}>${CREW[k].role}${ok?"":" （研修中）"}</button>`;}).join("")}</div><p class="meta tdesc">この試合の料金 ${fmt(crewCost(G,b))}${b.crewPaid?" （支払い済み）":""}</p>`;}
/* v1.91.517 (Man): moved out of the fighter page into Camp › Staff, one fold per fighter */
function careTeamHTML(){const R=roster(G);if(!R.length)return "";return `<h3>選手ケアチーム</h3><p class="meta">選手ごとに雇用、週払い、いつでも解約できる</p><div class="cares">${R.map(careHTML).join("")}</div>`;}
function careHTML(f){if(!f||f.camp!=="player")return "";const any=Object.keys(CARETEAM).some(k=>careOpen(f,k)),n=Object.keys(CARETEAM).filter(k=>careOn(f,k)).length;
  return `<details class="care pfold" name="care"${UI.careOpen===f.id?" open":""}><summary>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${n?`雇用中：${n}`:any?"雇用できる":`レーティング ${ratingOf(f)}/${CARETEAM.spar.elo}`}</small></summary>
   ${Object.entries(CARETEAM).map(([k,C])=>{const open=careOpen(f,k),on=careOn(f,k);
    return `<div class="kv-row"><span><b>${C.name}</b> <small class="meta">${C.desc} · ${fmt(C.wage)}/週</small></span>${open?`<button class="btn sm ${on?"":"gold"}" data-act="caretog" data-id="${f.id}" data-v="${k}" aria-pressed="${on}">${on?"解雇：":"雇う"}</button>`:`<span class="pill">レーティング ${C.elo}</span>`}</div>`;}).join("")}</details>`;}
Object.assign(ACT,{
 crewhire:d=>{crewHire(G,d.v);save();render();},
 crewfire:d=>{crewFire(G,d.v);save();render();},
 crewtrain:d=>{crewTrain(G,d.v);save();render();},
 crewtog:d=>{const b=G.bookings.find(x=>x.id===d.id)||(UI.qb&&UI.qb.id===d.id?UI.qb:null);if(!b||b.crewPaid)return;const cur=crewPick(G,b);b.crew=cur.includes(d.v)?cur.filter(k=>k!==d.v):cur.concat([d.v]);render();},
 caretog:d=>{const f=G.F[d.id];if(!f||!CARETEAM[d.v]||!careOpen(f,d.v))return;f.care=f.care||{};f.care[d.v]=!f.care[d.v];UI.careOpen=f.id;save();render();}});
