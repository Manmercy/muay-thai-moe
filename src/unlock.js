/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
/* v1.91.516 (Man: "open them one at a time"): camps started from this version (G.lean.v 2) get ONE new thing a week —
   1 train + first fight · 2 camp activity · 3 characters + chat · 4 a day out · 5 gifts · 6 camp page · 7 daily gift · 8 cards · 9 goods · 10 decor · 11 trophies.
   Camps already running keep the timetable they started with. */
const FEAT_WK2={hang:4,gift:5,staff:6,fac:6,dgift:7,cards:8,merch:9,decor:10,hall:11};
const TLOCK_PX=typeof pxIcon==="function"?pxIcon(["..kkkk..",".k....k.",".k....k.","kkkkkkkk","kyyyyyyk","kyykkyyk","kyyyyyyk","kkkkkkkk"],{k:"#8d7fb0",y:"#4a3f68"}):"";
const TAB_WK={people:3,camp:6};
const lean2=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&G.lean&&G.lean.v>=2);
/* a tab stays in its place, dimmed with a padlock, until its week — or until the story sends the player there (then it stays open) */
const tabWk=k=>(typeof TAB_WK3!=="undefined"&&lean3()?TAB_WK3:TAB_WK)[k];
function tabLocked(k){if(!lean2()||!TAB_WK[k]||gameWeek(G)>=tabWk(k)||(G.lean.op&&G.lean.op[k]))return false;
  if(UI.tab===k){G.lean.op=G.lean.op||{};G.lean.op[k]=1;return false;}return true;}
const FEAT_NAME={gift:"ของขวัญ",staff:"ทีม",fac:"อัปเกรด",dgift:"กล่องของขวัญประจำวัน",cards:"การ์ด",merch:"สินค้า",decor:"ตกแต่ง",hall:"ถ้วย"};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;if(typeof lean3==="function"&&lean3()){const x=st3On(k);return x==null?true:x;}const w=(lean2()?FEAT_WK2:FEAT_WK)[k];if(w==null)return true;
  if((k==="staff"||k==="fac")&&G.lean.op&&G.lean.op.camp)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean)&&(!lean2()||gameWeek(G)>=4))return true; /* v1.91.488: …or with the first achievement badge · v1.91.561: not before week 4 of a new camp */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?'<i class="ftnew">ใหม่</i>':"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","ทั้งสัปดาห์เด็ก ๆ ซ้อมหนัก ของเล็ก ๆ น้อย ๆ ก็ทำให้ใจชื้นได้นะ"],["coach","หน้าตัวละครมีปุ่ม \"ของขวัญ\" แล้ว ให้ได้คนละครั้งต่อสัปดาห์ ให้ของที่เขาชอบ ความสนิทจะขึ้นเร็วกว่าของทั่วไป"]],
 staff:[["coach","ค่ายเริ่มมีชื่อ เด็กแถวนี้มาถามเรื่องเรียนมวยกันแล้ว"],["coach","หน้าจัดการค่ายมีแท็บ \"ทีม\" ไว้ดูนักเรียนกับจ้างครูมาช่วย และแท็บ \"อัปเกรด\" ไว้ซ่อมค่ายทีละอย่าง ไม่ต้องรีบทำทีเดียว"]],
 dgift:[["coach","ตั้งแต่สัปดาห์นี้ จะมีกล่องของขวัญตกลงมาที่ลานค่ายทุกวัน แตะแล้วรับได้เลย"],["coach","ข้างในมีเศษดาวหรือการ์ด เล่นต่อไปสักพัก ก็มีกล่องใหม่ตกลงมาอีก"]],
 cards:[["coach","ครูชอบเก็บรูปช่วงเวลาสำคัญของค่ายไว้ ตอนนี้มันกลายเป็นการ์ดแล้ว"],["coach","การ์ดติดให้นักมวยได้ ช่วยให้ซ้อมได้ผลขึ้น ดูใบที่มีได้ที่ \"อัลบั้มการ์ด\" ในหน้าตัวละคร ส่วนใบใหม่หมุนได้ที่ \"ตู้กาชา\" ข้าง ๆ กัน"]],
 merch:[["coach","คนในตำบลเริ่มถามหาเสื้อค่ายศิริชัยแล้ว รู้ไหม"],["coach","แท็บ \"สินค้า\" ในหน้าจัดการค่าย ไว้ทำของขายเป็นรายได้เสริม ลองทำชิ้นเล็ก ๆ ก่อน"]],
 decor:[["coach","ค่ายของปู่ดูโทรมไปหน่อยนะ ลองแต่งให้น่าอยู่ขึ้นไหม"],["coach","แท็บ \"ตกแต่ง\" เปลี่ยนต้นไม้ เวที ลู่วิ่งได้ ค่ายสวยขึ้น คนก็อยากมาเรียนมากขึ้น"]],
 hall:[["coach","ถ้วยกับเกียรติบัตรทุกใบ ครูตั้งไว้ในห้องถ้วยรางวัลให้แล้ว"],["coach","แท็บ \"ถ้วย\" ในหน้าจัดการค่าย ดูของที่ได้ และเกียรติบัตรที่ยังขาดอยู่"]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&!(typeof lean3==="function"&&lean3())&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;if(k==="cards"&&lean2())G.cardPend=[];/* cards found before the album opened wait in it, not in a row of pop-ups */}},{n:"nar",t:`ครูแดงเดินมาหาพร้อมสมุดเล่มเก่า · เปิดใหม่: ${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"ค่ายเรามีนักมวยสองคนแล้ว ให้ซ้อมคู่กันสิ คนเดียวเตะกระสอบ มันไม่สวนกลับ"},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"หน้าฝึกมีปุ่ม \"คู่ซ้อม\" แตะหน้าสองคนให้เป็นคู่ ใครเก่งอะไรก็สอนกัน โตเร็วขึ้น ซ้อมคู่เดิมนาน ๆ จะเข้าขากันมากขึ้น"},
   {n:"coach",t:"ขี้เกียจจัดเองก็กด \"จับคู่อัตโนมัติ\" ได้ ครูจัดให้"}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}

/* ================= v1.91.516 (playtest: "hard to understand, what do I do next?") — Kru Daeng's one next step on the home page =================
   One line: what to do, what it gives, a button that goes there. Each step stops showing once the player has done it in three weeks;
   when all are learned his normal weekly advice takes over. New camps only (G.lean.v 2). */
const NB_N=3;
const NEXT_OPEN={2:"กิจกรรมค่าย",3:"แชทกับนักมวย",4:"ชวนไปเที่ยว",5:"ของขวัญ",6:"หน้าค่าย",7:"กล่องของขวัญประจำวัน",8:"การ์ด",9:"สินค้าค่าย",10:"ตกแต่งค่าย",11:"ห้องถ้วยรางวัล"};
const NX3={2:"กิจกรรมค่าย",3:"แชทกับนักมวย",4:"ชวนไปเที่ยว",6:"ของขวัญ",8:"หน้าค่าย",10:"การ์ด"};
const nextOpen=w=>(typeof lean3==="function"&&lean3()?NX3:NEXT_OPEN)[w];
function nbStep(){if(!lean2()||(G.season||1)>1||G.week>12)return null;const D=G.lean.did||{},R=roster(G),f=R.find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x));
  const learn=k=>(D[k]||0)<NB_N;
  if(f&&learn("train"))return {s:`${f.name}ยังไม่ได้ซ้อม ซ้อมแล้วเก่งขึ้น`,t:`${f.name}ยังไม่ได้ซ้อมสัปดาห์นี้ ซ้อมแล้วค่าพลังขึ้น`,act:{k:"tab",v:"train",label:"ไปหน้าฝึก"}};
  if(G.week>1&&!G.campUsed&&learn("act"))return {s:"เลือกกิจกรรมค่าย ได้เงินหรือค่าพลัง",t:"เลือกกิจกรรมค่ายได้ 1 อย่าง ได้เงินหรือค่าพลังเพิ่ม",act:{k:"campacts",label:"เลือกกิจกรรม"}};
  if(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")&&learn("fight"))return {s:"มีคนขอชก รับป้ายเขียวก่อน ชนะง่ายกว่า",t:"มีคนขอชก รับคู่ป้ายเขียวก่อน ชนะง่ายกว่า ได้เงินและชื่อเสียง",act:{k:"tab",v:"fights",label:"ดูคู่ชก"}};
  if(!weekTodo().length&&(learn("train")||learn("act")||learn("fight"))){const n=nextOpen(G.week+1);return {s:"ครบแล้ว กดจบสัปดาห์ได้เลย",t:`ครบแล้ว กดจบสัปดาห์ได้เลย${n?` สัปดาห์หน้าเปิด: ${n}`:""}`,act:{k:"endweek",label:"จบสัปดาห์"}};}
  return null;}
/* counted when the week closes, from what the player really did */
{const _wf=weekFinish;weekFinish=function(G){try{if(G&&G.lean&&G.lean.v>=2&&!G.casual&&(G.season||1)===1){const D=G.lean.did=G.lean.did||{},R=roster(G);
    if(R.some(f=>trLocked(f)))D.train=(D.train||0)+1;if(G.campUsed)D.act=(D.act||0)+1;if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))D.fight=(D.fight||0)+1;}}catch(e){}
  const r=_wf.apply(this,arguments);try{if(G&&G.lean&&G.lean.v>=2){G.lean.c0=G.lean.c1!=null?G.lean.c1:null;G.lean.c1=G.cash;G.lean.r0=G.lean.r1;G.lean.r1=nbRank();}}catch(e){}return r;};}
/* v1.91.516 (Man: "the reading load is high"): weeks 1–5 of a new camp hide what it can't use yet (style.css html.nbq) */
const nbRank=()=>{const f=roster(G)[0];if(!f)return null;const i=standings(G,f.div||"A").findIndex(r=>r.f.id===f.id);return i<0?null:i+1;}; /* the same rank the home goal shows */
function nbq(){return lean2()&&(G.season||1)===1&&G.week<=5;}
{const _r=render;render=function(){try{document.documentElement.classList.toggle("nbq",!!nbq());if(lean2()&&G.week===1&&G.lean.c1==null){G.lean.c1=G.cash;G.lean.r1=nbRank();}}catch(e){}return _r.apply(this,arguments);};}
Object.assign(ACT,{tablock:d=>{toast(`${d.v==="camp"?"หน้าค่าย":"หน้าตัวละคร"}เปิดสัปดาห์ ${tabWk(d.v)}`);}});
{const _t=ACT.tab;ACT.tab=function(d,e){if(d&&d.key&&tabLocked(d.v))return ACT.tablock(d);return _t.apply(this,arguments);};}

/* ================= v1.91.516 (playtest: "why do the camp activities, what do I get?") — everyone: the card says what it gives (green) and costs (orange),
   the result screen shows the numbers that moved, before and after ================= */
const ACT_GIVE={class:["เงิน +฿1,000","ล้า +6"],rest:["ล้า −4"],drum:["ค่าเตะ ค่าหมัด เศษดาว"],run:["ความเร็ว ความอึด เศษดาว"],somtam:["เงิน ชื่อเสียง เศษดาว"],live:["เงินจากยอดขาย เศษดาว"],promo:["ชื่อเสียง +0.6"],repair:["ค่ายสวยขึ้น กำลังใจ +3"],
 merit:["กำลังใจ +5 เชื่อใจ +1"],clip:["ชื่อเสียง +0.9","ล้า +3"],spar:["EXP ทุกคน +25","ล้า +8"],ladies:["เงิน +฿2,500","ล้า +5"],massage:["ล้า −12 กำลังใจ +3"],media:["ชื่อเสียง +2 กำลังใจ +4"]};
function actGive(k){if(!ACT_GIVE[k]||(typeof actTier==="function"&&actTier(G,k)))return "";const [a,b]=ACT_GIVE[k];return `<em class="agv">${a}</em>${b?` <em class="acs">${b}</em>`:""}`;}
function campSnap(){const R=roster(G),av=k=>R.length?R.reduce((s,f)=>s+(f[k]||0),0)/R.length:0;
  return {cash:G.cash,rep:G.rep||0,dust:G.dust||0,beauty:(G.camp&&G.camp.beauty)||0,fat:av("fatigue"),mor:av("morale"),tr:av("trust"),a:Object.fromEntries(R.map(f=>[f.id,{...f.a}])),inj:R.reduce((s,f)=>s+(f.injury||0),0)};}
function campDiff(s){const e=campSnap(),L=[],row=(n,x,y,fx,bad)=>{const X=fx(x),Y=fx(y);if(X!==Y)L.push([n,X,Y,(y>x)!==!!bad]);};
  const r0=x=>String(Math.round(x)),r1=x=>x.toFixed(1),r2=x=>x.toFixed(2);
  row("เงินสด",s.cash,e.cash,fmt);row("ชื่อเสียง",s.rep,e.rep,r1);
  const up={};for(const f of roster(G)){const o=s.a[f.id];if(!o)continue;for(const k in f.a)if(Math.abs(f.a[k]-(o[k]||0))>.004)(up[k]=up[k]||[]).push([f,o[k],f.a[k]]);}
  for(const k in up)if(ATTR_LABEL[k]){const [f,x,y]=up[k].sort((p,q)=>(q[2]-q[1])-(p[2]-p[1]))[0];row(`${ATTR_LABEL[k]} · ${f.name}`,x,y,r2);}
  row("ความล้า",s.fat,e.fat,r0,1);row("กำลังใจ",s.mor,e.mor,r0);row("ความเชื่อใจ",s.tr,e.tr,r0);row("ความสวยค่าย",s.beauty,e.beauty,r0);row("เศษดาว",s.dust,e.dust,r0);
  return L.slice(0,6);}
const campDiffHTML=L=>`<ul class="cdiff">${L.map(([n,x,y,ok])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}</span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
/* the numbers replace the note, except where the note says something the numbers can't */
const cnoteRest=(t,L)=>String(t||"").split(" · ").filter(p=>!L.some(r=>p.startsWith(r[0]+" ")&&/\d$/.test(p))).join(" · ");
const CNOTE_KEEP=new Set(["promo","tape","clinicday","live","ramfuk","spar"]);
{const _ca=ACT.campact;ACT.campact=function(d){const s=campSnap(),r=_ca.apply(this,arguments);try{const M=UI.modal;if(M&&M.type==="campres"&&M.k===d.v){M.d=campDiff(s);render();}}catch(e){}return r;};}

/* v1.91.516 (playtest: "when the camp page opens, tell me what each upgrade gives") — the first visit offers two ways, side by side, then shows the number that moved */
function upFirstDue(){return lean2()&&!(typeof lean3==="function"&&lean3())&&(G.season||1)===1&&G.week>=6&&G.week<=9&&!gtDone("cp")&&!(G.fac.gym||0)&&!(G.fac.classroom||0);}
function upFirstOpt(){const cap=studentCap(G),d=studentDemand(G),n=Math.max(0,Math.min(d,cap+3)-Math.min(d,cap));
  return {gym:{ic:"💪",t:"อยากให้นักมวยเก่งเร็วขึ้น",row:["ผลการฝึก","+0%","+10%"]},
   classroom:{ic:"🏫",t:"อยากมีรายได้มากขึ้น",row:["รับนักเรียนได้ (คน)",String(cap),String(cap+3)],x:n?`คนรอเรียนอยู่ ${n} คน เพิ่มรายได้ ${fmt(n*studentFee(G))} ต่อสัปดาห์`:`นักเรียน 1 คนจ่าย ${fmt(studentFee(G))} ต่อสัปดาห์`}};}
XMODAL.upfirst=m=>{if(m.done){const [n,x,y]=m.row;return {foot:false,body:`<div class="campres skip"><div class="cr-res"><h2>อัปเกรด${esc(FACILITIES[m.done].name)}แล้ว</h2>${campDiffHTML([[n,x,y,true],["เงินสด",fmt(m.c0),fmt(G.cash),false]])}
    <p class="cr-note">อัปเกรดอย่างอื่นได้ที่ปุ่มอัปเกรดในหน้านี้</p><div class="mfoot"><button class="btn primary" data-act="closeModal">เยี่ยม!</button></div></div></div>`};}
  const O=upFirstOpt();return {foot:false,body:`<h2>อัปเกรดค่ายอย่างแรก</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> เลือกได้สองทาง อีกอย่างค่อยทำทีหลังก็ได้</span></div>
   <div class="upf">${Object.entries(O).map(([k,o])=>{const c=FACILITIES[k].cost[0];return `<button class="actbtn" data-act="upfirst" data-v="${k}" ${G.cash<c?"disabled":""}><small>${o.t}</small><b>${o.ic} ${FACILITIES[k].name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button>`;}).join("")}</div>
   <p class="meta">ตอนนี้มีเงิน ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">ไว้ก่อน</button></div>`};};
Object.assign(ACT,{upfirst:d=>{const o=upFirstOpt()[d.v];if(!o)return;const c0=G.cash;if(!buyFacility(G,d.v))return;save();AU.sfx("build");UI.modal={type:"upfirst",done:d.v,row:o.row,c0};render();}});
{const _t=ACT.tab;ACT.tab=function(d){const due=d&&d.v==="camp"&&upFirstDue();const r=_t.apply(this,arguments);if(due&&UI.tab==="camp"&&!UI.modal){gtMark("cp");featSeen("staff");featSeen("fac");UI.modal={type:"upfirst"};save();render();}return r;};}
