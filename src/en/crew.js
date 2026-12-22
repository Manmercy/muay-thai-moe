/* v1.91.264 (Man · economy spec step 1): the corner crew and the fighters' own care team.
   Late game money piles up with nothing to buy. These are things the player chooses to pay for, each with an effect you can feel in a fight:
   - the corner crew (hired for the camp, paid a small retainer every week plus a fee for each fight they work)
   - a care team per fighter, opened by her rating (pay weekly while she has it, drop it any time)
   Nothing here is needed early on; every hook in the engine is a no-op when nobody is hired. */
const CREW={
 main:{name:"P'Moo",role:"Chief second",fee:3000,wage:800,per:2250,fx:[.15,.25],desc:"Corner orders between rounds work harder",lv:["+15%","+25%"]},
 cut:{name:"Uncle Piak",role:"Cutman",fee:2000,wage:400,per:1200,fx:[.5,.65],desc:"Lower chance the doctor stops the fight for a cut",lv:["−50%","−65%"]},
 rub:{name:"Auntie Si",role:"Ringside masseuse",fee:2000,wage:400,per:1200,fx:[.10,.15],desc:"More stamina back between rounds",lv:["+10%","+15%"]}};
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
  if(ks.includes("main"))S.crewMain=CREW.main.fx[lv("main")];if(ks.includes("cut"))S.crewCut=CREW.cut.fx[lv("cut")];if(ks.includes("rub"))S.crewRub=CREW.rub.fx[lv("rub")];
  if(!b.crewPaid){const c=crewCost(G,b);G.cash-=c;b.crewPaid=c;G.log.push(`Corner crew went with ${G.F[b.a]?G.F[b.a].name:""} (${ks.map(k=>CREW[k].role).join(" · ")}) fee ${fmt(c)}`);}}
function crewHire(G,k){const C=CREW[k];if(!C||crewOf(G,k)||G.cash<C.fee)return false;G.cash-=C.fee;G.crew=G.crew||{};G.crew[k]={lv:1,awayAbs:0};G.log.push(`${C.name} joined the corner crew (${C.role})`);return true;}
function crewFire(G,k){if(!crewOf(G,k))return false;delete G.crew[k];return true;}
function crewTrain(G,k){const c=crewOf(G,k);if(!c||c.lv>=2||c.awayAbs>absWeek(G)||G.cash<CREW_TRAIN)return false;G.cash-=CREW_TRAIN;c.lv=2;c.awayAbs=absWeek(G)+CREW_AWAY;G.log.push(`Send ${CREW[k].name} to training for ${CREW_AWAY} weeks`);return true;}

/* ---- care team per fighter, opened by her rating ---- */
const CARETEAM={
 spar:{name:"hired sparring partners",elo:1250,wage:1000,desc:"Training +5%"},
 physio:{name:"+ physio",elo:1400,wage:2400,desc:"Injury chance after a fight −30% · heals faster"},
 nutri:{name:"Nutritionist",elo:1550,wage:3000,desc:"Fatigue drops by 3 more every week"},
 team:{name:"+ personal care team",elo:1700,wage:5000,desc:"A loss barely dents her morale"}};
const careOpen=(f,k)=>(f.elo||1000)>=CARETEAM[k].elo;
const careOn=(f,k)=>!!f&&f.camp==="player"&&!!(f.care&&f.care[k])&&careOpen(f,k);
const careWeekly=G=>roster(G).reduce((s,f)=>s+Object.keys(CARETEAM).reduce((t,k)=>t+(careOn(f,k)?CARETEAM[k].wage:0),0),0);
const careParts=G=>{const P=[];for(const f of roster(G))for(const k in CARETEAM)if(careOn(f,k))P.push([`${f.name} · ${CARETEAM[k].name}`,CARETEAM[k].wage]);return P;};
/* engine hooks (all 1 / 0 when nothing is hired) */
const careTrainMul=f=>careOn(f,"spar")?1.05:1;
const careInjMul=f=>careOn(f,"physio")?.7:1;

function crewHTML(){const c0=G.crew||{};
  return `<h3>Corner crew</h3><p class="meta">They stand in the corner with the fighter between rounds · They don't take a trainer slot · Pay a weekly retainer plus a fee for each fight they work · Choose who goes to which fight on the fight plan (default: the whole crew for big fights, the head of the corner for ordinary ones)</p>
   <div class="crews">${Object.entries(CREW).map(([k,C])=>{const c=c0[k],away=c&&c.awayAbs>absWeek(G);
    return `<div class="item nw crew ${c?"on":""}"><img class="crewface" src="${ASSET}staff_${k}_face.webp" alt="" loading="lazy"><div><div class="t">${C.role} · ${C.name}${c&&c.lv>=2?" <span class=\"pill\">Level 2</span>":""}${away?` <span class="pill">Training until week ${c.awayAbs-absWeek(G)+G.week}</span>`:""}</div>
     <div class="meta">${C.desc} ${C.lv[c&&c.lv>=2?1:0]}${!c||c.lv<2?` (Level 2: ${C.lv[1]})`:""}</div><div class="meta">Retainer ${fmt(C.wage)}/week · per fight ${fmt(C.per)}${c?"":` · Signing fee ${fmt(C.fee)}`}</div></div>
     <div class="rbtns">${c?`${c.lv<2&&!away?`<button class="btn sm gold" data-act="crewtrain" data-v="${k}" ${G.cash<CREW_TRAIN?"disabled":""}>Train up ${fmt(CREW_TRAIN)}</button>`:""}<button class="btn sm" data-act="crewfire" data-v="${k}">Dismiss</button>`:`<button class="btn sm gold" data-act="crewhire" data-v="${k}" ${G.cash<C.fee?"disabled":""}>Hire</button>`}</div></div>`;}).join("")}</div>${careTeamHTML()}`;}
function crewPlanHTML(b){const ks=Object.keys(G.crew||{});if(!ks.length||!b)return "";const pick=crewPick(G,b);
  return `<h3>Corner crew for this fight</h3><div class="tgrid three">${ks.map(k=>{const ok=crewHas(G,k);return `<button data-act="crewtog" data-id="${b.id}" data-v="${k}" aria-pressed="${pick.includes(k)}" ${ok?"":"disabled"}>${CREW[k].role}${ok?"":" (training)"}</button>`;}).join("")}</div><p class="meta tdesc">Crew fee for this fight ${fmt(crewCost(G,b))}${b.crewPaid?" (paid)":""}</p>`;}
/* v1.91.517 (Man): moved out of the fighter page into Camp › Staff, one fold per fighter */
function careTeamHTML(){const R=roster(G);if(!R.length)return "";return `<h3>Fighter care team</h3><p class="meta">Hired per fighter, paid weekly, end it any time</p><div class="cares">${R.map(careHTML).join("")}</div>`;}
function careHTML(f){if(!f||f.camp!=="player")return "";const any=Object.keys(CARETEAM).some(k=>careOpen(f,k)),n=Object.keys(CARETEAM).filter(k=>careOn(f,k)).length;
  return `<details class="care pfold" name="care"${UI.careOpen===f.id?" open":""}><summary>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${n?`Hired: ${n}`:any?"Can hire":`Rating ${ratingOf(f)}/${CARETEAM.spar.elo}`}</small></summary>
   ${Object.entries(CARETEAM).map(([k,C])=>{const open=careOpen(f,k),on=careOn(f,k);
    return `<div class="kv-row"><span><b>${C.name}</b> <small class="meta">${C.desc} · ${fmt(C.wage)}/week</small></span>${open?`<button class="btn sm ${on?"":"gold"}" data-act="caretog" data-id="${f.id}" data-v="${k}" aria-pressed="${on}">${on?"Dismissed ":"Hire"}</button>`:`<span class="pill">Rating ${C.elo}</span>`}</div>`;}).join("")}</details>`;}
Object.assign(ACT,{
 crewhire:d=>{crewHire(G,d.v);save();render();},
 crewfire:d=>{crewFire(G,d.v);save();render();},
 crewtrain:d=>{crewTrain(G,d.v);save();render();},
 crewtog:d=>{const b=G.bookings.find(x=>x.id===d.id)||(UI.qb&&UI.qb.id===d.id?UI.qb:null);if(!b||b.crewPaid)return;const cur=crewPick(G,b);b.crew=cur.includes(d.v)?cur.filter(k=>k!==d.v):cur.concat([d.v]);render();},
 caretog:d=>{const f=G.F[d.id];if(!f||!CARETEAM[d.v]||!careOpen(f,d.v))return;f.care=f.care||{};f.care[d.v]=!f.care[d.v];UI.careOpen=f.id;save();render();}});
