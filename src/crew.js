/* v1.91.264 (Man · economy spec step 1): the corner crew and the fighters' own care team.
   Late game money piles up with nothing to buy. These are things the player chooses to pay for, each with an effect you can feel in a fight:
   - the corner crew (hired for the camp, paid a small retainer every week plus a fee for each fight they work)
   - a care team per fighter, opened by her rating (pay weekly while she has it, drop it any time)
   Nothing here is needed early on; every hook in the engine is a no-op when nobody is hired. */
/* v1.91.587 (Man, 29 Dec: "make the corner team worth it"): all three together moved a fight from 50 to 51%. Now each one does two things you can point at, one in the fight and one the camp feels.
   Measured with even fighters, 2,000 bouts a side: 3 rounds 55% (trained 59%), 5 rounds 57% (trained 61%). Prices stay. */
const CREW={
 main:{name:"พี่หมู",role:"คนคุมมุมหลัก",fee:3000,wage:800,per:2250,fx:[.3,.5],prep:[.02,.035],eff:[["ออกอาวุธแม่น","+2%","+3.5%"],["คำสั่งพักยก","+30%","+50%"]]},
 cut:{name:"น้าเปี๊ยก",role:"พี่เลี้ยงห้ามเลือด",fee:2000,wage:400,per:1200,fx:[.5,.65],hp:[.5,.8],inj:[.3,.45],eff:[["เลือดฟื้นตอนพัก","+50%","+80%"],["เจ็บหลังไฟต์","−30%","−45%"]]},
 rub:{name:"ป้าศรี",role:"หมอนวดข้างเวที",fee:2000,wage:400,per:1200,fx:[.3,.5],fat:[6,10],eff:[["แรงฟื้นตอนพัก","+30%","+50%"],["ล้าหลังไฟต์","−6","−10"]]}};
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
  if(!b.crewPaid){const c=crewCost(G,b);G.cash-=c;b.crewPaid=c;G.log.push(`ทีมมุมไปกับ${G.F[b.a]?G.F[b.a].name:""} (${ks.map(k=>CREW[k].role).join(" · ")}) ค่าตัว ${fmt(c)}`);}}
/* after the bell: only somebody who really stood in that corner (the fee was paid) helps */
const crewAfter=(G,f,b,k,q)=>{if(!f||f.camp!=="player"||!b||!b.crewPaid||!CREW[k][q])return 0;const L=b.crew||(crewBig(b)?Object.keys(CREW):["main"]);return L.includes(k)&&crewHas(G,k)?CREW[k][q][crewOf(G,k).lv>=2?1:0]:0;};
function crewHire(G,k){const C=CREW[k];if(!C||crewOf(G,k)||G.cash<C.fee)return false;G.cash-=C.fee;G.crew=G.crew||{};G.crew[k]={lv:1,awayAbs:0};G.log.push(`${C.name} เข้าทีมมุมแล้ว (${C.role})`);return true;}
function crewFire(G,k){if(!crewOf(G,k))return false;delete G.crew[k];return true;}
function crewTrain(G,k){const c=crewOf(G,k);if(!c||c.lv>=2||c.awayAbs>absWeek(G)||G.cash<CREW_TRAIN)return false;G.cash-=CREW_TRAIN;c.lv=2;c.awayAbs=absWeek(G)+CREW_AWAY;G.log.push(`ส่ง${CREW[k].name}ไปอบรม ${CREW_AWAY} สัปดาห์`);return true;}

/* ---- care team per fighter, opened by her rating ---- */
const CARETEAM={
 spar:{name:"คู่ซ้อมจ้าง",elo:1250,wage:1000,desc:"ซ้อมได้ผล +5%"},
 physio:{name:"นักกายภาพ",elo:1400,wage:2400,desc:"โอกาสเจ็บหลังไฟต์ −30% · หายเจ็บเร็วขึ้น"},
 nutri:{name:"นักโภชนาการ",elo:1550,wage:3000,desc:"ความล้าลดลงอีก 3 ทุกสัปดาห์"},
 team:{name:"ทีมดูแลส่วนตัว",elo:1700,wage:5000,desc:"แพ้แล้วกำลังใจแทบไม่ตก"}};
const careOpen=(f,k)=>(f.elo||1000)>=CARETEAM[k].elo;
const careOn=(f,k)=>!!f&&f.camp==="player"&&!!(f.care&&f.care[k])&&careOpen(f,k);
const careWeekly=G=>roster(G).reduce((s,f)=>s+Object.keys(CARETEAM).reduce((t,k)=>t+(careOn(f,k)?CARETEAM[k].wage:0),0),0);
const careParts=G=>{const P=[];for(const f of roster(G))for(const k in CARETEAM)if(careOn(f,k))P.push([`${f.name} · ${CARETEAM[k].name}`,CARETEAM[k].wage]);return P;};
/* engine hooks (all 1 / 0 when nothing is hired) */
const careTrainMul=f=>careOn(f,"spar")?1.05:1;
const careInjMul=f=>careOn(f,"physio")?.7:1;

function crewHTML(){const c0=G.crew||{};
  return `<h3>ทีมมุม</h3><p class="meta">ยืนมุมเวทีกับนักมวยตอนพักยก · ไม่กินตำแหน่งครูฝึก · จ่ายค่าตัวรายสัปดาห์ และค่าตัวต่อไฟต์ที่พาไป · เลือกได้ในแผนไฟต์ว่าไฟต์ไหนพาใครไป (ค่าเริ่มต้น: ไฟต์ใหญ่พาไปครบ ไฟต์ทั่วไปพาคนคุมมุมหลัก)</p>
   <div class="crews">${Object.entries(CREW).map(([k,C])=>{const c=c0[k],lv=c?c.lv:0,away=c&&c.awayAbs>absWeek(G);
    /* v1.91.578 (Man: "do they have levels?"): one row each — who, how far along, what it does now and next, what it costs */
    return `<div class="crw${c?" on":""}"><img src="${ASSET}staff_${k}_face.webp" alt="" loading="lazy"><div><b>${C.name} <small>${C.role}</small></b>${C.eff.map(e=>`<p>${e[0]} <u><em>${e[lv>=2?2:1]}</em>${lv<2?` <i>▸ ${e[2]}</i>`:""}</u></p>`).join("")}<p class="w"><span>${`${fmt(C.wage)}/สัปดาห์`}</span> <span>${`${fmt(C.per)}/ไฟต์`}</span></p></div>
     <div class="crb">${typeof cuPips==="function"?cuPips(lv,2):""}${c?`${away?`<small>ไปอบรมอยู่</small>`:lv<2?`<button class="btn sm gold" data-act="crewtrain" data-v="${k}" ${G.cash<CREW_TRAIN?"disabled":""}>อบรม ${fmt(CREW_TRAIN)}</button>`:""}<button class="linkbtn" data-act="crewfire" data-v="${k}">เลิกจ้าง</button>`:`<button class="btn sm gold" data-act="crewhire" data-v="${k}" ${G.cash<C.fee?"disabled":""}>จ้าง ${fmt(C.fee)}</button>`}</div></div>`;}).join("")}</div>${careTeamHTML()}`;}
function crewPlanHTML(b){const ks=Object.keys(G.crew||{});if(!ks.length||!b)return "";const pick=crewPick(G,b);
  return `<h3>ทีมมุมไฟต์นี้</h3><div class="tgrid three">${ks.map(k=>{const ok=crewHas(G,k);return `<button data-act="crewtog" data-id="${b.id}" data-v="${k}" aria-pressed="${pick.includes(k)}" ${ok?"":"disabled"}>${CREW[k].role}${ok?"":" (อบรม)"}</button>`;}).join("")}</div><p class="meta tdesc">ค่าตัวไฟต์นี้ ${fmt(crewCost(G,b))}${b.crewPaid?" (จ่ายแล้ว)":""}</p>`;}
/* v1.91.517 (Man): moved out of the fighter page into Camp › Staff, one fold per fighter */
function careTeamHTML(){const R=roster(G);if(!R.length)return "";return `<h3>ทีมดูแลนักมวย</h3><p class="meta">จ้างให้นักมวยเป็นรายคน จ่ายรายสัปดาห์ เลิกจ้างได้ตลอด</p><div class="cares">${R.map(careHTML).join("")}</div>`;}
function careHTML(f){if(!f||f.camp!=="player")return "";const any=Object.keys(CARETEAM).some(k=>careOpen(f,k)),n=Object.keys(CARETEAM).filter(k=>careOn(f,k)).length;
  return `<details class="care pfold" name="care"${UI.careOpen===f.id?" open":""}><summary>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${n?`จ้างอยู่ ${n}`:any?"จ้างได้":`เรตติ้ง ${ratingOf(f)}/${CARETEAM.spar.elo}`}</small></summary>
   ${Object.entries(CARETEAM).map(([k,C])=>{const open=careOpen(f,k),on=careOn(f,k);
    return `<div class="kv-row"><span><b>${C.name}</b> <small class="meta">${C.desc} · ${fmt(C.wage)}/สัปดาห์</small></span>${open?`<button class="btn sm ${on?"":"gold"}" data-act="caretog" data-id="${f.id}" data-v="${k}" aria-pressed="${on}">${on?"เลิกจ้าง":"จ้าง"}</button>`:`<span class="pill">เรตติ้ง ${C.elo}</span>`}</div>`;}).join("")}</details>`;}
Object.assign(ACT,{
 crewhire:d=>{crewHire(G,d.v);save();render();},
 crewfire:d=>{crewFire(G,d.v);save();render();},
 crewtrain:d=>{crewTrain(G,d.v);save();render();},
 crewtog:d=>{const b=G.bookings.find(x=>x.id===d.id)||(UI.qb&&UI.qb.id===d.id?UI.qb:null);if(!b||b.crewPaid)return;const cur=crewPick(G,b);b.crew=cur.includes(d.v)?cur.filter(k=>k!==d.v):cur.concat([d.v]);render();},
 caretog:d=>{const f=G.F[d.id];if(!f||!CARETEAM[d.v]||!careOpen(f,d.v))return;f.care=f.care||{};f.care[d.v]=!f.care[d.v];UI.careOpen=f.id;save();render();}});
