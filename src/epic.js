// ================= v1.92 (hidden with the regional chapter) มหากาพย์สี่ภาค — the regions' stories beside the cups =================
/* Man (9 Dec 2026): each region's trouble keeps going after the off-schedule fight — the camp goes back to provinces it already
   holds the belt of (local trips) to chase the enemy's network, one province at a time, collects four clues, then a big clash,
   then the champion (or her family) asks us to open a branch there. Not needed for the cups; needed for that region's branch.
   Rules: old story stays · the epic fixes outside trouble (gangs, sasaeng, contracts), hearts stay in the champions' own chapters ·
   never rewrite a past · works whether or not the champion has joined · no new portraits (narration, phones, existing faces).
   Spec: claude/regional-epic-plan.md (v2). */

/* foes: the existing gang sprites under new names */
if(typeof QK!=="undefined")Object.assign(QK,{
  ep_n1:{fst:"pressure",name:"ลูกน้องจินหลงคุมบ่อนริมโขง",sprite:"rg_jinlong1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#3c6e5a",grp:"gang"},
  ep_n2:{fst:"power",name:"นักเลงเสื้อหนังของจินหลง",sprite:"rg_jinlong1",lvl:-.5,tilt:{power:2,punch:1,speed:-1},color:"#2f5546",grp:"gang"},
  ep_n3:{fst:"inside",name:"ลูกน้องคนสนิทของจินหลง",sprite:"rg_jinlong1",lvl:-.3,tilt:{knee:1.5,clinch:1.5,iq:-1},color:"#2f5546",grp:"gang"},
  ep_n4:{fst:"counter",name:"ยามโรงงานเซรามิก",sprite:"rg_jinlong1",lvl:-.2,tilt:{guard:1.5,counter:1},color:"#3c6e5a",grp:"gang"},
  ep_n5:{fst:"power",name:"นักมวยรับจ้างของนายใหญ่",sprite:"rg_jinlong2",lvl:.4,tilt:{power:2,punch:1.5,dur:1},color:"#1f3d33",grp:"gang"},
  ep_n6:{fst:"power",name:"เฮียหลง (กลับมาเอาคืน)",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#c9a227",grp:"gang"},
  ep_i1:{fst:"pressure",name:"แมวมองนาคาประจำอำเภอ",sprite:"rg_chaytrae1",lvl:-.8,tilt:{punch:1.5,iq:-1},color:"#1f6b3a",grp:"gang"},
  ep_i2:{fst:"power",name:"โค้ชคุมเด็กของนาคา",sprite:"rg_chaytrae1",lvl:-.4,tilt:{power:2,dur:1,speed:-1},color:"#14532d",grp:"gang"},
  ep_i3:{fst:"inside",name:"นักมวยรับจ้างนาคา",sprite:"rg_chaytrae2",lvl:.2,tilt:{knee:1.5,punch:1,power:1},color:"#0f3d24",grp:"gang"},
  ep_i4:{fst:"power",name:"หัวหน้าแมวมองนาคาภาคอีสาน",sprite:"rg_chaytrae2",lvl:.55,tilt:{power:2,punch:1.5,dur:1},color:"#0b2e1b",grp:"gang"},
  ep_s1:{fst:"pressure",name:"คนเก็บค่าคุ้มครองไวต์แบร์",sprite:"rg_russian1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#5a6b7a",grp:"gang"},
  ep_s2:{fst:"inside",name:"ลูกเรือเรือเร็วไวต์แบร์",sprite:"rg_russian1",lvl:-.4,tilt:{clinch:1.5,knee:1,power:1},color:"#44525e",grp:"gang"},
  ep_s3:{fst:"power",name:"ดิมา (กลับมาเอาคืน)",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#33404b",grp:"gang"},
  ep_s3b:{fst:"power",name:"มือขวาคนใหม่ของบอริส",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#4b3333",grp:"gang"}, /* v1.91.387: Songkhla — Dima is in jail by then, so the one who stands in for him has his own name */
  ep_s4:{fst:"power",name:"บอริส หมีขาวแห่งอันดามัน",sprite:"rg_russian2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#e8eef4",grp:"gang"},
  ep_c1:{fst:"footwork",name:"ตากล้องคลิปปลอม",sprite:"rg_sasaeng1",lvl:-.9,tilt:{speed:1.5,iq:-1},color:"#b84d8c",grp:"gang"},
  ep_c2:{fst:"pressure",name:"ซาแซงถือแท่งไฟรุ่นใหม่",sprite:"rg_sasaeng1",lvl:-.5,tilt:{punch:1.5,iq:-1.5},color:"#9b3d76",grp:"gang"},
  ep_c3:{fst:"counter",name:"รองหัวหน้าแฟนคลับซาแซง",sprite:"rg_sasaeng1",lvl:-.1,tilt:{counter:1.5,guard:1},color:"#7d2f60",grp:"gang"},
  ep_c4:{fst:"counter",name:"หัวหน้าแฟนคลับซาแซง (บัญชีใหม่)",sprite:"rg_sasaeng2",lvl:.6,tilt:{counter:2,guard:1.5,punch:1},color:"#5b1f46",grp:"gang"}});

/* ---------- state + helpers ---------- */
const epS=(G,r)=>{const R=G.region;R.ep=R.ep||{};return R.ep[r]=R.ep[r]||{done:{},ally:[]};};
const epCid=r=>RG_CID0[r];
/* act 1 behind us: her off-schedule trouble was won, or the cup is ours */
/* v1.91.388 (Man: match the champions' story): the epic opens once her act-1 trouble is settled (the side fight won) — or, if she moved in before it was, once she lives with us;
   the central one also waits for Krit to be fired (that happens two weeks after the side fight) */
const epStarted=(G,r)=>{const R=G.region;if(!R)return false;const won=!!((R.side||{})[r]||{}).won,joined=!!(R.joined||{})[RG_CID0[r]];if(!won&&!joined)return false;if(r==="central"&&won&&!R.kritOut)return false;return true;};
const epClues=(G,r)=>{const S=epS(G,r),E=EPIC[r];return E?E.eps.filter(e=>e.clue&&S.done[e.id]).length:0;};
const epAllDone=(G,r)=>{const E=EPIC[r],S=epS(G,r);return !!E&&E.eps.every(e=>S.done[e.id]);};
/* the next one or two chapters whose province belt we hold — the trail opens a step at a time */
function epOpen(G,r){const E=EPIC[r],R=G.region;if(!E||!R||!epStarted(G,r))return [];const S=epS(G,r),out=[];
  for(const e of E.eps){if(S.done[e.id])continue;if(e.after&&!S.done[e.after])break;out.push(e);if(out.length>=2)break;}
  return out;} /* v1.91.468 (Man): a chapter no longer waits for that province's belt */
function epDueAt(G,dest){const D=ROAD_DEST[dest];if(!D||!G.region)return null;return epOpen(G,D.r).find(e=>e.dest===dest)||null;}
const epInT=(G,T,id)=>rgIn(G,id)&&(!T||!T.party||T.party.includes(id));
/* how the champion shows up: on the trip with us, at home in her region, or on a video call from our camp */
function epMeet(G,T,r){const cid=epCid(r),f=G.F[cid],nm=f?f.name:RG[r].champ;
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}ที่มากับทริปนี้เดินนำไปเอง ไม่ต้องให้ใครบอกทาง`}:{n:"nar",t:`${nm}วิดีโอคอลมาจากค่ายศิริชัย หน้าจอสั่นตามรถที่วิ่ง`};
  return {n:"nar",t:`${nm}มารอที่ล็อบบี้โรงแรมตั้งแต่หัวค่ำ`};}
const epC=(r,f,t)=>({n:epCid(r),f,l:"casual",t});
const epN=(t,mk)=>mk?{n:"nar",t,mk}:{n:"nar",t};
const epNpc=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
/* the travelling girl with the most heart says something (falls back to narration) */
function epGirl(G,T,lines){const L=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&epInT(G,T,f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));const f=L[0];
  return f&&lines[f.id]?{n:f.id,l:"casual",t:lines[f.id]}:f&&lines.any?{n:f.id,l:"casual",t:lines.any}:null;}
const epHas=(G,T,id)=>epInT(G,T,id);

/* ---------- running a chapter: the call, the choice, bout after bout ---------- */
const epRiders=(G,T)=>{const P=T&&T.party||null;return roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));};
function epRun(G,T,e,r,done){const E=EPIC[r];rgTouch(G,epCid(r));let go=0;e.__rt=0;e.__lost=[];
  const intro=e.intro(G,T).filter(Boolean).map(x=>({...x}));if(intro[0])intro[0].bg="hotel_room";{const k=intro.findIndex((x,i)=>i>0&&x.n==="nar"&&!x.bg);if(k>0)intro[k].bg=e.bg||REGION.hotelBg[r];else if(intro[1]&&!intro[1].bg)intro[1].bg=e.bg||REGION.hotelBg[r];}
  /* v1.91.386: nobody on this trip can fight tonight (the only fighter got hurt at the local ring) — say so and keep the chapter waiting, never a silent loss */
  if(!epRiders(G,T).length){playScene([...intro,epN("แต่คืนนี้ไม่มีใครในทริปพร้อมขึ้นชก นักมวยที่มาด้วยเจ็บจากเวทีท้องถิ่น"),epN("เรื่องนี้ยังรออยู่ที่จังหวัดเดิม ทริปหน้าพานักมวยมาเพิ่มสักคน")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  e.__way=null;const W=(typeof EP_WAYS!=="undefined"&&EP_WAYS[e.id]||[]).filter(w=>!w.need||w.need===epCid(r)||epHas(G,T,w.need)).slice(0,3); /* v1.91.480: the region's champion leads her own chapters, in our camp or not */
  const opts=W.length?W.map(w=>({t:w.t,fx:()=>{go=1;e.__way=w;},then:(w.then||[]).filter(Boolean)})):[{t:e.go||"ไปจัดการคืนนี้เลย",fx:()=>{go=1;}}];
  playScene([...intro,{n:"nar",t:"จะเข้าไปแบบไหน?",choice:[...opts,{t:"คืนนี้ยังไม่พร้อม ไว้ทริปหน้า",nk:1,then:[epN("ทุกคนกลับเข้าห้อง เรื่องนี้ยังรออยู่ที่จังหวัดเดิม")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · ได้เบาะแส: ${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} คู่ที่ ${i+1}/${N} · ส่งใครขึ้นชก?`,choice:[
    ...riders.slice(0,4).map(f=>({t:`ส่ง${f.name} (ล้า ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"ถอยก่อน ค่อยมาใหม่",nk:1,then:[epN("ค่ายถอยกลับก่อน เรื่องนี้ยังไม่จบ")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}แพ้ไปหนึ่งยก…แต่คืนนี้ยังส่งคนอื่นขึ้นแก้มือได้อีกครั้ง`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([{...epN(`${me.name}ชนะ! ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`หลักฐานครบสี่ชิ้นแล้ว · ชนะถ้วย${RG[r].name}ก่อน ศึกใหญ่จะตามมา`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"ทั้งค่ายพร้อมไหม?",choice:[{t:F.go||"ไปกันทั้งค่าย",fx:()=>{go=1;}},{t:"ขอเวลาเตรียมตัวอีกสองสัปดาห์",nk:1,then:[epN("ทุกคนแยกย้ายไปซ้อมต่อ เรื่องนี้จะกลับมาอีกครั้ง")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · จบเรื่อง${RG[r].name} · ชื่อเสียง +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · ศึกใหญ่ คู่ที่ ${i+1}/${N} · ส่งใครขึ้นชก?`,choice:[
    ...riders.slice(0,5).map(f=>({t:`ส่ง${f.name} (ล้า ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"ถอยก่อน ขอเวลาเตรียมตัว",nk:1,then:[epN("ค่ายถอยกลับไปตั้งหลัก ศึกนี้ยังรออยู่")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}แพ้…ทั้งค่ายยังยืนอยู่ ส่งคนอื่นขึ้นแก้มือได้อีกครั้ง`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([{...epN(`${me.name}ชนะ! ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

/* ---------- what the pages show ---------- */
function epLine(G,r){const E=EPIC[r];if(!E||!G.region)return "";
  if(!epStarted(G,r)){const R=G.region,S=(R.side||{})[r]||{};/* v1.91.388: her act-1 trouble is still open — say where to pick it up */
    if(!S.won&&((R.cups||[]).includes(r)||Object.keys(R.belts[r]||{}).length>=4))return `<div class="ep-line">📜 เรื่องของ${esc(RG[r].champ)}ยังค้างอยู่ · ไปทริป${esc(RG[r].name)}อีกครั้ง ปัญหาเดิมจะกลับมาให้แก้</div>`;
    if(r==="central"&&S.won&&!R.kritOut)return `<div class="ep-line">📜 ${esc(E.title)} · อีกไม่นานจะมีคนมาหาที่ค่าย</div>`;return "";}const S=epS(G,r),n=epClues(G,r),O=epOpen(G,r),R=G.region;
  if(S.inv)return `<div class="ep-line done">📜 ${esc(E.title)} · จบแล้ว${brOf(G,r)?" · มีสาขาแล้ว":" · เปิดสาขาได้ที่ ค่าย ▸ สาขา"}</div>`;
  if(S.fin)return `<div class="ep-line done">📜 ${esc(E.title)} · จบแล้ว · รอข่าวจาก${esc(RG[r].champ)}</div>`;
  if(epAllDone(G,r))return `<div class="ep-line hot">📜 ${esc(E.title)} · เบาะแสครบ ${n}/4 · ศึกใหญ่จะมาถึงค่ายเร็ว ๆ นี้</div>`;
  const next=E.eps.find(e=>!S.done[e.id]),wait=next&&!(R.belts[r]||{})[next.dest];
  return `<div class="ep-line">📜 ${esc(E.title)} · เบาะแส ${n}/4${O.length?` · <b>มีเรื่องรออยู่ที่ ${O.map(e=>esc(ROAD_DEST[e.dest].name)).join(" · ")}</b> (ไปเที่ยวเวทีท้องถิ่นจังหวัดนั้น)`:wait?` · ได้เข็มขัดจังหวัด${esc(ROAD_DEST[next.dest].name)}ก่อน เรื่องถึงจะไปต่อ`:""}</div>`;}
const epBadge=(G,dest)=>epDueAt(G,dest)?`<span class="ep-badge">📜 มีเรื่องรออยู่</span>`:"";


/* ---------- hooks into the chapter ---------- */
if(typeof REGION!=="undefined"&&!REGION.__ep){REGION.__ep=1;
  /* local trips: the chapter takes the first night (or comes straight after the bout on a quick trip) */
  const n0=REGION.night;REGION.night=function(T,P,n,done){if(n===1&&!T.epSeen){ /* v1.91.481: belt trips run a waiting chapter too — chapters no longer wait for the belt */const e=epDueAt(G,T.dest);if(e){T.epSeen=1;epRun(G,T,e,ROAD_DEST[T.dest].r,()=>n0.call(this,T,P,n,done));return;}}return n0.call(this,T,P,n,done);};
  const t0=REGION.trip;REGION.trip=function(b,done){const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null;
    if(T&&T.local&&T.quick&&this.canQuick(G,T.dest)){const e=epDueAt(G,T.dest);if(e){return t0.call(this,b,()=>epRun(G,T,e,ROAD_DEST[T.dest].r,done));}}
    return t0.call(this,b,done);};
  const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epWeekScene(G,done))return;return w0.call(this,G,done);};
  const h0=REGION.html;REGION.html=function(){let h=h0.call(this);try{for(const r of RG_ORDER){const L=epLine(G,r);if(!L)continue;const k=`<h3>${esc(RG[r].name)}</h3>`;h=h.replace(k,k+L);}}catch(e){}return h;};
  const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);
    /* the hint says what the scroll means, and who would like to come along. v1.91.543: found by the province's own button — matching the Thai wording left the scroll off the map in Japanese and Chinese */
    try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const got=!!((G.region.belts||{})[r]||{})[p],w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||""):"";
      h=h.replace(new RegExp(`(data-v="${p}">[^<]*)<small[^>]*>[^<]*</small>`),(m,a)=>`${a}<small class="ep-due">${got?"":`${D.km} กม. · `}📜 มีเรื่องรออยู่${nm?` · ${esc(nm)}น่าจะอยากไปด้วย`:""}</small>`);}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"เงาจินหลง",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"บ่อนลอยน้ำริมโขง",bg:"river_night",ring:"bg_ring_chiangrai.webp",clue:"สมุดบัญชีบ่อน",
   ally:{role:"mgr",nm:"ลุงคำ คนขับเรือข้ามโขง",sk:4,tr:"steady"},
   foes:[{qk:"ep_n1",t:"เวทีนี้ของนาย คนนอกห้ามขึ้น เว้นแต่จะมาเป็นกระสอบ"},{qk:"ep_n2",t:"แกเหยียบเรือผิดลำแล้ว ค่ายเชียงใหม่"}],
   between:["เสียงคนดูบนเรือเงียบลงทั้งลำ คนคุมบ่อนอีกคนถอดเสื้อแจ็กเก็ตหนังโยนทิ้ง"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","ตั้งแต่จินหลงถอยไป ที่สปาก็สงบดีเจ้า… แต่พ่อได้ข่าวมาว่าที่เชียงแสนมีบ่อนลอยน้ำเปิดใหม่ คนคุมใส่เสื้อหนังดำเหมือนคนของเฮียหลงบ่ผิด"),
    epN("ริมโขงตอนสามทุ่ม เรือยนต์ลำใหญ่จอดนิ่งกลางน้ำ ไฟสีส้มลอดม่านออกมา มีเสียงเชียร์มวยดังข้ามมาถึงฝั่ง"),
    epN("ลุงคนขับเรือข้ามฟากชื่อคำ ยืนสูบยาเส้นอยู่ที่ท่า พูดเบา ๆ ว่าเรือลำนั้นจัดมวยพนันทุกคืน ใครแพ้หนี้ก็ต้องขายที่ให้คนของเขา"),
    epGirl(G,T,{kati:"ขายที่ใช้หนี้…เหมือนที่เขาเคยจะเอาสปาของใบบัวเลยค่ะ",mali:"มะลิว่าเรือลำนั้นน่ากลัวจังค่ะ… แต่ถ้าปล่อยไว้ คนแถวนี้คงโดนอีกเยอะ",any:"ถ้าเราไม่ไป ก็คงไม่มีใครไปแล้ว"}),
    epC("north","angry","หนูอยากรู้ว่าเงินจากเรือลำนั้นไหลไปที่ไหนเจ้า ลุงคำว่าบัญชีอยู่ในตู้เหล็กท้ายเรือ")],
   go:"ให้ลุงคำพาเรือไปเทียบ แล้วขึ้นเวทีบนเรือ",
   win:(G,T)=>[epN("คนคุมบ่อนสองคนลงไปนอนกองที่พื้นเรือ คนดูแตกฮือ ลุงคำงัดตู้เหล็กท้ายเรือออกได้ในห้านาที"),
    epC("north","sad","สมุดบัญชี…ทุกหน้าโอนเงินไปบัญชีเดียวกันหมดเจ้า ชื่อบริษัทที่หนูบ่เคยได้ยิน"),
    epNpc("ลุงคำ","สามสิบปีที่ข้าขับเรือข้ามโขง ไม่เคยเห็นใครกล้าขึ้นเรือลำนั้น…กุญแจเรือข้าดอกนี้ เก็บไว้ วันไหนค่ายเอ็งต้องการคนเฝ้าประตูตอนดึก ข้าไม่หลับอยู่แล้ว"),
    epN("เบาะแสชิ้นแรก: สมุดบัญชีบ่อน เงินทุกบาทไหลไปที่ \"นายใหญ่\" คนเดียว")],
   lose:()=>[epN("ค่ายถอยกลับขึ้นฝั่ง เรือลำนั้นยังเปิดไฟสีส้มอยู่กลางโขง")]},
  {id:"n2",dest:"nan",name:"ที่ดินบ่อเกลือ",bg:"mountain",ring:"bg_ring_nan.webp",clue:"โฉนดปลอม",
   ally:{role:"coach",nm:"ครูแปง ครูมวยเฒ่าบ่อเกลือ",sk:4,tr:"old"},
   foes:[{qk:"ep_n2",t:"ชาวบ้านเซ็นขายแล้ว แกจะมายุ่งทำไม"},{qk:"ep_n3",t:"ที่ดินนี้ของนายใหญ่ จะเกลือหรือจะทอง ก็ของนายใหญ่"}],
   between:["ชาวบ้านที่ยืนดูอยู่ห่าง ๆ เริ่มขยับเข้ามาใกล้เวทีดิน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epNpc("พ่อใบบัว","ชาวบ้านบ่อเกลือโทรมาหาพ่อ บอกว่ามีคนเอาโฉนดมาอ้างว่าที่ทำเกลือทั้งหมู่บ้านถูกขายไปแล้ว บ่อเกลือที่ต้มกันมาหลายร้อยปีจะโดนรื้อทำรีสอร์ท","baibua_dad"),
    epN("ที่บ่อเกลือ ชาวบ้านยืนล้อมเตาต้มเกลือ หม้อเหล็กใบใหญ่ยังมีควันลอย ข้าง ๆ มีชายเสื้อหนังดำสองคนถือแฟ้มเอกสาร"),
    epN("ครูมวยเฒ่าของหมู่บ้านชื่อครูแปง ถอดรองเท้าแตะวางข้างเวทีดินหน้าวัด บอกว่าถ้าจะคุยกับคนพวกนี้ ต้องคุยภาษาเดียวที่พวกมันฟัง"),
    epC("north","angry","โฉนดพวกนี้ปลอมแน่เจ้า ที่ตรงนี้เป็นที่วัด หนูต้องเอาตัวจริงไปให้พ่อดู")],
   win:(G,T)=>[epN("คนถือแฟ้มทิ้งเอกสารแล้ววิ่งขึ้นรถหนีไป ครูแปงเก็บโฉนดที่ตกอยู่บนพื้นขึ้นมาส่องกับแดด"),
    epNpc("ครูแปง","ตราครุฑเบี้ยว เลขที่ดินไม่ตรงกับอำเภอ…ของปลอมทั้งปึก"),
    epC("north","happy","หนูจะเอาไปให้พ่อ พ่อรู้จักคนที่ดินอำเภอเจ้า"),
    epNpc("ครูแปง","มวยเอ็งชกบนดินเป็น…ข้านึกว่าคนรุ่นนี้ชกเป็นแต่บนผ้าใบ ข้าแก่แล้ว แต่ยังมีท่าเหลือให้สอนอีกหลายท่า"),
    epN("เบาะแสชิ้นที่สอง: โฉนดปลอม ประทับตราบริษัทเดียวกับในสมุดบัญชีบ่อน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ชาวบ้านบ่อเกลือยังยืนเฝ้าเตาต้มเกลือทั้งคืน")]},
  {id:"n3",dest:"uttaradit",name:"สวนทุเรียนลับแล",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"สัญญาซื้อขายย้อนหลัง",
   ally:{role:"teacher",nm:"หมอนทอง ลูกสาวเจ้าของสวนลับแล",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"เจ้าของสวนเซ็นสัญญาแล้ว ทุเรียนทั้งสวนต้องขายราคาเรา"},{qk:"ep_n2",t:"ผู้หญิงชกมวยก็กลับไปชกบนเวทีเถอะ อย่ามายุ่งเรื่องสวน"}],
   between:["ลูกน้องอีกคนวางตะกร้าทุเรียนลงแล้วเดินขึ้นมาแทน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("สวนทุเรียนบนเขาที่ลับแล ลูกทุเรียนหล่นเต็มโคนต้นแต่ไม่มีใครกล้าเก็บ เพราะมีคนของจินหลงยืนคุมทางลงเขา"),
    epN("ลูกสาวเจ้าของสวนชื่อหมอนทอง เล่าว่าพ่อของเธอถูกบังคับเซ็นสัญญาขายทุเรียนทั้งสวนในราคาครึ่งเดียว และสัญญาลงวันที่ย้อนหลังไปหกเดือน"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"ที่นี่ใกล้ศาลครูท่าเสาแค่นี้เองค่ะ…ใครจะมาทำแบบนี้กับคนลับแลไม่ได้"}:null,
    epHas(G,T,"kati")?epC("north","happy","กะทิ…ไปด้วยกันนะเจ้า ท่าเสาสองคนอยู่ข้างกัน"):epC("north","angry","หนูจำได้ว่าศาลครูท่าเสาอยู่ห่างจากนี่บ่ถึงสิบกิโล…ไม่ยอมเจ้า")],
   win:(G,T)=>[epN("คนคุมสวนสองคนขอยอมแพ้ ส่งกระเป๋าเอกสารคืนให้หมอนทองเอง"),
    epNpc("หมอนทอง","สัญญาตัวจริง…วันที่ลงย้อนหลังจริง ๆ ด้วย พ่อเซ็นตอนโดนล้อมอยู่กลางสวน"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"ท่าเสาได้ปกป้องลับแลแล้วนะคะ …ครูท่าเสาทุกคนคงดีใจ"}:null,
    epNpc("หมอนทอง","พรุ่งนี้หนูจะเล่าให้เด็ก ๆ ฟังว่ามีพี่ผู้หญิงมาชกเพื่อสวนของเรา…เด็กพวกนี้อยากเรียนมวยกันทั้งห้องแน่ ๆ"),
    epN("เบาะแสชิ้นที่สาม: สัญญาลงวันที่ย้อนหลัง มีลายเซ็นพยานคนเดียวกับในโฉนดปลอม")],
   lose:()=>[epN("ค่ายถอยลงจากเขา ทุเรียนยังหล่นเต็มโคนต้นโดยไม่มีใครเก็บ")]},
  {id:"n4",dest:"lampang",name:"โรงงานเซรามิกลำปาง",bg:"night_north",ring:"bg_ring_lampang.webp",clue:"รายชื่อผู้ถือหุ้น",
   foes:[{qk:"ep_n4",t:"โรงงานปิดแล้ว ไม่รับแขก"},{qk:"ep_n3",t:"ชามไก่ใบละห้าบาท แต่ของในโกดังนี่ราคาเป็นล้าน แกไม่ควรเห็น"},{qk:"ep_n5",t:"นายใหญ่จ้างข้ามาเฝ้าสิ่งนี้ ไม่ได้จ้างมาแพ้"}],
   between:["ยามคนที่สองเปิดไฟโกดังจนสว่าง ชามลายไก่เรียงเป็นภูเขาอยู่รอบเวที","นักมวยรับจ้างที่นั่งดูอยู่มุมห้องลุกขึ้นช้า ๆ"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","บริษัทในสมุดบัญชี โฉนด กับสัญญา…ที่อยู่จดทะเบียนตรงกันหมดเจ้า โรงงานชามไก่เก่าในลำปาง"),
    epN("โรงงานเซรามิกเก่าเปิดไฟอยู่ชั้นเดียว รถตู้ป้ายดำจอดหน้าโกดังสามคัน ไม่มีเสียงเครื่องปั้นสักเครื่อง"),
    epGirl(G,T,{rin:"โรงงานที่ไม่ผลิตอะไร แต่มีเงินเข้าออกทุกวัน…ฟอกเงินชัด ๆ",ploy:"ข้างในต้องมีของที่เขากลัวคนเห็น",any:"ไฟเปิดแค่ชั้นเดียว แต่มีรถจอดสามคัน…"}),
    epN("เสียงโทรศัพท์ดังจากในรถตู้คันกลาง ผู้ชายที่รับสายพูดแค่ว่า \"ครับนาย…ครับ\" แล้วหันมามองทางค่ายพอดี")],
   win:(G,T)=>[epN("ในตู้เอกสารหลังโกดังมีแฟ้มรายชื่อผู้ถือหุ้นของบริษัท ทุกชื่อเป็นชื่อปลอม ยกเว้นลายเซ็นท้ายแฟ้มที่เหมือนกันทุกหน้า"),
    epC("north","angry","ลายเซ็นนี้…หนูเคยเห็นในจดหมายเสนอซื้อสปาที่ส่งมาหาพ่อเจ้า"),
    epN("รถตู้คันกลางติดเครื่องแล้วออกไปก่อนใครจะทันเห็นคนข้างใน กระจกดำทั้งคัน"),
    epN("เบาะแสชิ้นที่สี่: รายชื่อผู้ถือหุ้น ทุกเส้นทางชี้ไปที่นายใหญ่คนเดียว")],
   lose:()=>[epN("ค่ายถอยกลับก่อน รถตู้สามคันยังจอดเฝ้าโกดังอยู่")]},
  {id:"n5",dest:"lampang",after:"n4",name:"เฮียหลงเอาคืน",bg:"night_north",ring:"bg_ring_lampang.webp",
   foes:[{qk:"ep_n5",t:"แกเอาแฟ้มของนายไป นายไม่พอใจ"},{qk:"ep_n6",t:"ครั้งที่แล้วข้าประมาท ครั้งนี้ข้าจะไม่ถอดสูท"}],
   between:["เฮียหลงก้าวขึ้นเวทีเอง คราวนี้ไม่มีลูกน้องยืนข้างหลังสักคน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("คืนแรกที่กลับมาลำปาง มีกระดาษสอดใต้ประตูห้องพักทุกห้อง ลายมือเดียวกันทุกแผ่น \"ลานจอดรถโรงงานเก่า เที่ยงคืน\""),
    epNpc("เฮียหลง","แกทำให้ข้าเสียหน้าต่อหน้านาย…คืนนี้ข้าจะเอาคืน ไม่มีหลักฐาน ไม่มีนักข่าว มีแต่มวย","hialong_angry"),
    epC("north","angry","เฮียหลง ถ้าเฮียแพ้คืนนี้ บอกนายของเฮียด้วยเน้อ ว่าภาคเหนือบ่ขายเจ้า")],
   go:"รับคำท้า ไปลานจอดรถเที่ยงคืน",
   win:(G,T)=>[epNpc("เฮียหลง","…แกไม่รู้หรอกว่านายใหญ่เป็นใคร แกไม่รู้หรอก","hialong"),
    epN("โทรศัพท์ในกระเป๋าเสื้อเฮียหลงสั่น เขาไม่รับ ปล่อยให้มันสั่นจนเงียบไปเอง"),
    epNpc("เฮียหลง","อีกสองสัปดาห์ นายจะเปิดรีสอร์ทแห่งใหม่ที่แม่ริม จัดศึกมวยโชว์แขกวีไอพี…ถ้าแกอยากเจอนาย ไปที่นั่น","hialong"),
    epN("เฮียหลงเดินออกไปจากลานจอดรถคนเดียว ไม่หันกลับมาอีก")],
   lose:()=>[epN("เฮียหลงหัวเราะแล้วเดินกลับเข้าความมืด ยังเหลืออีกยกให้แก้มือในทริปหน้า")]}],
 fin:{bg:"gala",ring:"bg_gala_ballroom.webp",
  /* v1.91.389: the special round — the boss cuts the lights before the first bout; the camp chooses how to light the ring */
  pre:(G,go,ee)=>{let pick=0;playScene([epN("ก่อนคู่แรกจะขึ้นเวที ไฟทั้งห้องจัดเลี้ยงดับพรึบ เหลือแค่แสงจากห้องวีไอพีบนชั้นสอง แขกในงานเงียบกริบ"),
    epC("north","angry","นายใหญ่อยากให้เราชกในความมืดเจ้า…ให้แขกของเขาดูเราล้ม"),
    {n:"nar",t:"พ่อใบบัวที่ตามมาส่งลูกยืนอยู่ข้างเวทีพอดี จะทำยังไงกับไฟดี?",choice:[
     {t:"ให้ทุกคนเปิดไฟฉายมือถือส่องเวที",fx:()=>{pick=1;},then:[epN("ทั้งค่ายยกมือถือขึ้นพร้อมกัน แขกบางโต๊ะเริ่มเปิดตาม เวทีกลางห้องสว่างขึ้นทีละดวงจนชกได้")]},
     {t:"ให้พ่อใบบัวไปหาตู้ไฟ เปิดไฟกลับมา",fx:()=>{pick=2;},then:[epNpc("พ่อใบบัว","พ่อทำสปามาสามสิบปี ตู้ไฟของโรงแรมไหนก็อยู่หลังครัวเหมือนกันหมด","baibua_dad"),epN("สองนาทีต่อมา ไฟเวทีติดกลับมาดวงเดียว แต่ส่องตรงกลางเวทีพอดี")]}]},
    epC("north","happy","ในความมืด หนูยังได้ยินเสียงค่ายเราเจ้า…พอแล้ว")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);if(ee)ee.__cond=pick===2?"gala_lit":"gala_phone";save();go();},{bg:"gala",look:"casual"});},
  foes:[{qk:"ep_n5",t:"แขกของนายจ่ายเงินมาดูผู้หญิงล้ม ข้าจะไม่ทำให้แขกผิดหวัง"},{qk:"ep_n4",t:"ห้องวีไอพีกำลังดูอยู่ ข้าจะไม่แพ้ต่อหน้านาย"},{qk:"ep_n6",t:"ข้าเลือกแล้ว ข้าจะชกให้ตัวเอง ไม่ใช่ให้นาย"}],
  between:["ม่านห้องวีไอพีบนชั้นสองขยับนิดหนึ่ง แต่ไม่มีใครเห็นคนข้างหลัง","เสียงแขกในห้องจัดเลี้ยงเงียบลงทีละโต๊ะ"],
  intro:G=>[epN("จดหมายเชิญสีดำขลิบทองมาถึงค่ายศิริชัย \"งานเปิดรีสอร์ทแม่ริม ศึกมวยโชว์แขกพิเศษ เชิญค่ายศิริชัยขึ้นชกสามคู่\" ไม่มีชื่อผู้ส่ง"),
   epC("north","angry","นายใหญ่เชิญเราเองเจ้า…หนูจะไปด้วย พ่อกับแม่ก็จะไป หลักฐานทั้งสี่ชิ้นอยู่ในกระเป๋าพ่อแล้ว"),
   epNpc("พ่อใบบัว","พ่อนัดนักข่าวไว้สามสำนัก รอหน้ารีสอร์ท พอหนูชนะคู่สุดท้าย พ่อจะเดินเข้าไปพร้อมแฟ้ม","baibua_dad"),
   epN("คืนงานเปิด ห้องจัดเลี้ยงเต็มไปด้วยแขกชุดราตรี เวทีมวยตั้งอยู่กลางห้อง บนชั้นสองมีห้องวีไอพีกระจกดำบานเดียว")],
  win:G=>[epN("เฮียหลงลงไปนั่งที่มุมเวที ถอดนวมวางข้างตัว แล้วพยักหน้าให้ผู้จัดการค่ายศิริชัยครั้งเดียว"),
   epN("พ่อใบบัวเดินเข้ามาพร้อมนักข่าวสามสำนัก แฟลชกล้องสว่างทั้งห้อง แขกวีไอพีลุกหนีทีละคน"),
   epN("โทรศัพท์ของผู้จัดการค่ายดังขึ้น เบอร์ไม่แสดง เสียงผู้ชายพูดช้า ๆ ว่า \"ค่ายเล็ก ๆ ของคุณทำเงินผมหายไปหลายร้อยล้าน…ยินดีด้วย\" แล้ววางสาย"),
   epN("ม่านห้องวีไอพีเปิดออก ข้างในว่างเปล่า มีแค่แก้วไวน์ที่ยังไม่ได้ดื่ม"),
   epC("north","happy","จบแล้วเจ้า…ที่ดินของชาวบ้าน บ่อเกลือ สวนลับแล สปาของพ่อ ปลอดภัยหมดแล้ว"),
   epN("สัปดาห์ต่อมา ข่าวรีสอร์ทแม่ริมโดนสั่งปิดขึ้นหน้าหนึ่งหนังสือพิมพ์ภาคเหนือทุกฉบับ")],
  lose:G=>[epN("ค่ายศิริชัยถอยออกจากห้องจัดเลี้ยง พ่อใบบัวยังถือแฟ้มหลักฐานไว้แน่น \"ไม่เป็นไร เรามีเวลา\" นายใหญ่จะจัดงานอีกครั้งในอีกสองสัปดาห์")]},
 invite:G=>[epN("พ่อแม่ใบบัวขับรถมาถึงค่ายศิริชัยแต่เช้า ในรถมีกระเช้าผลไม้ ทุเรียนลับแลสองลูก กับเกลือบ่อเกลือหนึ่งโถ"),
  epNpc("แม่ใบบัว","ชาวบ้านฝากมาขอบคุณทุกคนเลยจ้ะ","baibua_mom_soft"),
  epNpc("พ่อใบบัว","ที่ดินเชิงดอยแม่ริมที่จินหลงเคยหมายตา เจ้าของเดิมเขาไม่อยากขายให้ใครแล้ว…เขาอยากให้ค่ายที่ช่วยไว้เป็นคนใช้","baibua_dad_smile"),
  epC("north","flustered","พ่อกับแม่อยากให้ค่ายศิริชัยเปิดสาขาที่เชียงใหม่ฝั่งดอยเจ้า…หนูจะช่วยดูที่ให้เอง"),
  epN("ค่ายศิริชัยเปิดสาขาภาคเหนือได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ที่ดินเชิงดอยแม่ริมได้ราคาพิเศษ","open")]};

/* ================= ภาคอีสาน · ทับทิม · สายเลือดมวยโคราช ================= */
/* her brother Nil signed with the Naka League; the secret (he did it to pay for their father's back) comes out in Ubon.
   He tears up the contract in the big clash but stays gruff — the warmth stays in her chats and cards (sticker, the empty seat). */
EPIC.isan={title:"สายเลือดมวยโคราช",cid:"tabtim",land:2,inviteBg:"camp_phimai",
 eps:[
  {id:"i1",dest:"udon",name:"ค่ายเด็กบ้านเชียง",bg:"night_isan",ring:"bg_ring_udon.webp",clue:"สัญญานาคาลีกฉบับเด็ก (ข้อ 14.3)",
   ally:{role:"teacher",nm:"ครูสมพร ครูใหญ่โรงเรียนบ้านเชียง",sk:4,tr:"fun"},
   foes:[{qk:"ep_i1",t:"เด็กพวกนี้เซ็นแล้ว ผู้ปกครองก็เซ็นแล้ว แกจะมาขวางอะไร"},{qk:"ep_i2",t:"นาคาให้ทุนเด็ก ให้ข้าวเด็กกิน แกให้อะไรได้"}],
   between:["แมวมองอีกคนดึงแฟ้มสัญญาไปซ่อนหลังเวที แล้วเดินขึ้นมาแทน"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epC("isan","angry","ครูใหญ่โรงเรียนบ้านเชียงโทรหาทับทิมเด้อ เด็กป.5 ป.6 ครึ่งห้องหายไปซ้อมมวยกับค่ายเด็กที่นาคาเปิด ไม่มาเรียนเป็นเดือนแล้ว"),
    epN("ค่ายเด็กข้างแหล่งโบราณคดีบ้านเชียง ป้ายไวนิลสีเขียวทองแขวนหน้าประตู \"นาคาลีก ปั้นแชมป์ตั้งแต่ประถม\" เด็กตัวเล็ก ๆ ซ้อมเตะเป้ากันตั้งแต่บ่ายยันมืด"),
    epNpc("ครูสมพร","ผู้ปกครองเซ็นเพราะเขาให้เงินเดือนละสองพัน แต่ไม่มีใครอ่านข้อสิบสี่ ครูอ่านแล้วนอนไม่หลับ"),
    (G.seen||{})["rgd_tabtim_ms_4"]?epC("isan","sad","ข้อ 14.3…ข้อเดียวกับที่น้องชายทับทิมเอาขึ้นจอในห้องเรียนนิติฯ เด้อ ถ้าเด็กเลิกก่อนสิบแปด ครอบครัวต้องจ่ายคืนสิบเท่า"):epC("isan","sad","ข้อ 14.3…ทับทิมส่งให้น้องชายที่เรียนนิติฯ อ่านแล้วเด้อ น้องว่าถ้าเด็กเลิกก่อนสิบแปด ครอบครัวต้องจ่ายคืนสิบเท่า")],
   win:(G,T)=>[epN("แมวมองนาคาสองคนขึ้นรถกระบะออกไป ทิ้งแฟ้มสัญญาฉบับจริงไว้บนเก้าอี้พลาสติก"),
    epNpc("ครูสมพร","เด็ก ๆ จะได้กลับมาเรียนแล้ว…ครูสอนมาสามสิบปี ไม่เคยเห็นเด็กตั้งใจดูอะไรเท่าวันนี้ ครูว่ามวยกับหนังสือไปด้วยกันได้"),
    epC("isan","happy","ทับทิมจะส่งรูปสัญญาให้น้องชายดูเด้อ ข้อนี้…มันเหมือนที่พี่นิลเซ็นเป๊ะเลย"),
    epN("เบาะแสชิ้นแรก: สัญญานาคาลีกฉบับเด็ก ข้อ 14.3 เหมือนกับสัญญาที่พี่นิลเซ็น")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เด็ก ๆ ยังซ้อมเตะเป้าอยู่จนมืดค่ำ")]},
  {id:"i2",dest:"khonkaen",name:"เวทีมหาวิทยาลัยขอนแก่น",bg:"hall",ring:"bg_ring_khonkaen.webp",clue:"ใบรายงานแพทย์",
   ally:{role:"mgr",nm:"หมอแพรว นักศึกษาแพทย์ขอนแก่น",sk:4,tr:"steady"},
   foes:[{qk:"ep_i2",t:"ลดน้ำหนักห้ากิโลในสามวัน นักมวยนาคาทำได้ทุกคน ถ้าทำไม่ได้ก็ไม่ใช่นักมวย"},{qk:"ep_i3",t:"เด็กนั่นล้มเพราะใจไม่สู้ ไม่ใช่เพราะข้า"}],
   between:["โค้ชนาคาโยนผ้าเช็ดตัวลงพื้นแล้วตะโกนเรียกนักมวยรับจ้างขึ้นเวที"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("งานมวยการกุศลในมหาวิทยาลัยขอนแก่น ยกที่สอง นักมวยเด็กของนาคาล้มลงกลางเวทีเอง ทั้งที่ยังไม่โดนหมัด"),
    epN("นักศึกษาแพทย์ชื่อแพรววิ่งขึ้นเวทีไปปฐมพยาบาล เด็กตัวซีด ปากแห้ง โค้ชนาคายืนกอดอกอยู่มุมเวที"),
    epNpc("หมอแพรว","ขาดน้ำรุนแรง…เด็กสิบสามขวบโดนบังคับลดน้ำหนักห้ากิโลในสามวัน ใครปล่อยให้ทำแบบนี้!"),
    epC("isan","angry","ทับทิมขึ้นไปเองก็ได้นะ! บ่ต้องมาห้าม!"),
    epGirl(G,T,{rin:"ใบรายงานแพทย์ของเด็กคนนี้คือหลักฐานที่ดีที่สุด อย่าให้เขาเอาไปทิ้ง",ploy:"โค้ชแบบนี้ไม่ควรได้คุมเด็กอีก",any:"ให้ค่ายเราจัดการเองค่ะ ทับทิมดูแลน้องคนนั้นไว้ก่อน"})],
   win:(G,T)=>[epN("โค้ชนาคาเก็บกระเป๋าหนีออกทางหลังเวที เด็กคนนั้นนอนให้น้ำเกลืออยู่ในห้องพยาบาลของมหาวิทยาลัย"),
    epNpc("หมอแพรว","หมอเขียนใบรายงานแพทย์ไว้ครบแล้ว ลายเซ็นอาจารย์หมอด้วย…จากนี้หนูจะไปทำงานกับค่ายที่ชั่งน้ำหนักเด็กแบบคนปกติเท่านั้น จดชื่อค่ายพี่ไว้แล้ว"),
    epC("isan","sad","พี่นิลก็เคยลดน้ำหนักแบบนี้ ตอนทับทิมยังเด็ก…พ่อดุพี่นิลจนพี่นิลร้องไห้ ทับทิมยังจำได้"),
    epN("เบาะแสชิ้นที่สอง: ใบรายงานแพทย์ นาคาใช้เด็กเหมือนเครื่องจักร")],
   lose:()=>[epN("ค่ายถอยกลับก่อน หมอแพรวยังนั่งเฝ้าเด็กคนนั้นอยู่ทั้งคืน")]},
  {id:"i3",dest:"buriram",name:"แมวมองนาคาที่บุรีรัมย์",bg:"fair",ring:"bg_ring_buriram.webp",clue:"สัญญาลูกชายเสือด่าง",
   ally:{role:"coach",nm:"เสือด่าง อดีตแชมป์เวทีวัดสามสมัย",sk:4,tr:"hot"},
   foes:[{qk:"ep_i1",t:"นาคาซื้อได้ทุกคนในภาคนี้ แกก็ด้วย บอกราคามา"},{qk:"ep_i3",t:"เสือด่างมันทรยศ ข้าจะขึ้นแทนมันเอง"}],
   between:["เสือด่างเดินไปยืนข้างมุมค่ายศิริชัย ถอดเสื้อกล้ามพาดบ่าแล้วเชียร์เสียงดังกว่าใคร"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ลานจอดรถข้างสนามใหญ่ที่บุรีรัมย์ แมวมองนาคาในเสื้อแจ็กเก็ตดำตัดแดงนีออนยืนพิงรถตู้ ถือซองเงินหนาเตอะ"),
    epNpc("เสือด่าง","…ข้าเองแหละที่เคยท้าค่ายเอ็งที่งานวัด จำได้ไหม","suea"),
    epNpc("เสือด่าง","ลูกชายข้าอายุสิบสี่ เซ็นนาคาไปเมื่อปีก่อน ตอนนี้มันไม่ได้เรียนหนังสือ ซ้อมจนเข่าพัง ข้าอยากเอาลูกคืน…แต่ข้าไม่มีเงินจ่ายค่าปรับ","suea_angry"),
    epNpc("เสือด่าง","คนพวกนี้มันมาวันนี้เพื่อซื้อตัวเด็กเพิ่ม ข้าบอกมันว่า ค่ายผู้หญิงจากเชียงใหม่จะมาขวาง"),
    epC("isan","happy","เสือด่างอยู่ฝั่งเราแล้วเด้อ! ฮ่า ๆ ใครจะไปคิด")],
   win:(G,T)=>[epN("แมวมองนาคาโยนซองเงินขึ้นรถแล้วขับออกไป เสือด่างล้วงกระดาษพับสี่ทบออกมาจากกระเป๋ากางเกง"),
    epNpc("เสือด่าง","สัญญาของลูกข้า ข้าเก็บไว้ ข้อเดียวกันเป๊ะ ๆ เอาไปใช้เถอะ…ข้าชกผิดฝั่งมาครึ่งชีวิต ที่เหลือข้าจะยืนมุมเดียวกับเอ็ง","suea"),
    epN("เบาะแสชิ้นที่สาม: สัญญาลูกชายเสือด่าง เด็กทั่วภาคอีสานโดนสัญญาฉบับเดียวกัน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เสือด่างยืนมองรถตู้นาคาอยู่ที่ลานจอดรถคนเดียว")]},
  {id:"i4",dest:"buriram",after:"i3",name:"พี่นิลที่มุมฝั่งโน้น",bg:"fair",ring:"bg_ring_buriram.webp",
   foes:[{qk:"ep_i3",t:"นาคาสั่งให้ข้าทำค่ายเอ็งให้อาย ต่อหน้าพี่ชายทับทิมด้วย"},{qk:"ep_i4",t:"หัวหน้าแมวมองอีสานไม่เคยแพ้ค่ายไหน และจะไม่แพ้ค่ายผู้หญิง"}],
   between:["ที่มุมฝั่งนาคา พี่นิลหยิบผ้าเช็ดตัวขึ้นมาถือไว้ แต่ไม่ได้โยน"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("นาคาจัดเวทีท้าค่ายศิริชัยกลางลานงานวัดบุรีรัมย์ และส่งพี่นิลมานั่งเป็นพี่เลี้ยงมุมฝั่งนาคา"),
    epNpc("พี่นิล",(G.seen||{})["rgd_tabtim_ms_1"]?"…ข้ายอมรับแล้วว่าเตะเอ็งดีกว่าหมัดข้า แต่วันนี้นาคาสั่งให้ข้ามานั่งตรงนี้ เอ็งไม่ต้องถาม":"…นาคาสั่งให้ข้ามานั่งตรงนี้ เอ็งไม่ต้องถาม","nil"),
    epC("isan","sad","พี่นิล…พี่บ่เคยบอกทับทิมเลยว่าเซ็นนาคาไปทำไม"),
    epNpc("พี่นิล","เอ็งไม่ต้องรู้","nil")],
   go:"ขึ้นเวที ชกให้พี่นิลเห็น",
   win:(G,T)=>[epN("ยกสุดท้าย นักมวยนาคากำลังจะลุกขึ้นสู้ต่อ พี่นิลกลับกระซิบอะไรบางอย่างกับเขา แล้วโยนผ้าเช็ดตัวลงเวทีเอง"),
    epNpc("พี่นิล","…พอแล้ว ข้าไม่อยากให้ใครเจ็บเพิ่มอีก","nil"),
    epN("แมวมองนาคาหันมาต่อว่าพี่นิลเสียงดัง พี่นิลเดินออกจากลานไปเฉย ๆ ไม่หันกลับมาอีก"),
    epC("isan","sad","พี่นิลโยนผ้าเองเลยเด้อ…ทับทิมบ่เคยเห็นพี่ยอมแพ้แทนคนอื่นมาก่อน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน พี่นิลยังนั่งอยู่ที่มุมฝั่งนาคา ไม่ได้มองมาทางนี้สักครั้ง")]},
  {id:"i5",dest:"ubon",after:"i4",name:"จดหมายที่ไม่ได้ส่ง",bg:"mekong",ring:"bg_ring_ubon.webp",clue:"จดหมายของพี่นิล",
   foes:[{qk:"ep_i2",t:"ค่ายเก่านี่จะปิดแล้ว เด็กทุกคนย้ายไปนาคาหมดแล้ว"},{qk:"ep_i3",t:"ตาแก่คนนี้ขวางทางนาคามาสิบปี คืนนี้ต้องจบ"}],
   between:["ครูมวยเฒ่ายืนบังประตูห้องเก็บของไว้ ไม่ยอมขยับแม้แต่ก้าวเดียว"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ค่ายมวยเก่าไม้ทั้งหลังริมโขงที่โขงเจียม ป้ายค่ายสีลอกจนอ่านไม่ออก เหลือเด็กซ้อมอยู่สองคน"),
    epC("isan","happy","ค่ายนี้แหละที่พ่อมาเรียนตอนหนุ่ม ๆ เด้อ ครูมวยที่นี่เป็นคนสอนเตะโคราชให้พ่อ"),
    epN("ครูมวยเฒ่าผมขาวทั้งหัวเดินออกมาต้อนรับ ข้างหลังมีคนของนาคาสองคนกำลังยกกระสอบทรายขึ้นรถ"),
    epN("ครูพูดเบา ๆ ว่ามีของชิ้นหนึ่งต้องให้ทับทิม แต่ต้องไล่คนพวกนี้ไปก่อน")],
   win:(G,T)=>[epN("คนของนาคาขนกระสอบทรายกลับลงมาวางที่เดิม แล้วขับรถออกไป ครูมวยเฒ่าเปิดลิ้นชักโต๊ะไม้ หยิบซองจดหมายยับ ๆ ออกมา"),
    epN("ลายมือพี่นิล จ่าหน้าถึงทับทิม ไม่เคยถูกส่ง \"พ่อหลังพัง ต้องผ่าตัดสองแสน ข้าเซ็นนาคาเอาเงินก้อนแรกมาจ่ายหมอ อย่าบอกพ่อ อย่ามาเซ็นตามข้า สัญญามันกินคน เอ็งเตะสวยอยู่แล้ว ไม่ต้องให้ใครซื้อ\""),
    epC("isan","sad","…พี่นิล…ที่พี่ด่าทับทิมมาตลอด…"),
    epN("ครูมวยเฒ่าบอกว่าพี่นิลเขียนจดหมายนี้ที่ค่ายนี้ คืนก่อนไปเซ็นสัญญา แล้วฝากไว้เพราะไม่กล้าส่ง"),
    epN("เบาะแสชิ้นที่สี่: จดหมายของพี่นิล นาคาลีกมีค่าปรับที่พี่นิลจ่ายไม่ไหว")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ครูมวยเฒ่ายังยืนเฝ้าประตูห้องเก็บของอยู่คนเดียว")]}],
 fin:{bg:"tvstudio",ring:"bg_tvstudio.webp",
  foes:[{qk:"ep_i3",t:"คู่เปิดของศึกพี่น้อง ถ่ายทอดสดทั่วประเทศ เตรียมเป็นข่าวได้เลย"},{qk:"ep_i2",t:"แมวมองบอกว่าถ้าข้าชนะ ข้าได้เซ็นสัญญาใหม่ เงินสองเท่า"},{qk:"ep_i4",t:"ชนะข้าได้ ค่อยมาพูดเรื่องสัญญา"}],
  between:["ไฟสตูดิโอหันมาทางมุมค่ายศิริชัย พี่เพชรยืนกอดอกอยู่หลังกล้อง","ห้องควบคุมสั่งตัดเข้าโฆษณา แต่ช่างกล้องไม่ยอมตัด"],
  intro:G=>[epN("นาคาลีกประกาศจัด \"ศึกพี่น้องแห่งโคราช\" ถ่ายทอดสดทั่วประเทศ คู่เอก: พี่นิล ปะทะ ทับทิม"),
   epNpc("พี่เพชร","มันจัดให้พี่น้องตีกันออกทีวี…พ่อดูข่าวแล้วไม่กินข้าวทั้งวัน","phet"),
   epNpc("น้องชายทับทิม","ผมอ่านสัญญาพี่นิลจบแล้วครับ ค่าปรับข้อ 14.3 ใช้กับคนที่ถูกบังคับไม่ได้ ถ้ามีหลักฐานว่านาคาบังคับเด็ก สัญญาทั้งชุดเป็นโมฆะ"),
   (G.seen||{})["rgd_tabtim_ms_1"]?epC("isan","sad","ทับทิมกับพี่นิลชกกันมาแล้วที่หลังบ้าน ยกเดียวก็รู้กันแล้วเด้อ…บ่ต้องให้ใครถ่ายทอดสดอีก"):null,
   epC("isan","angry","หลักฐานสี่ชิ้นอยู่กับเราแล้วเด้อ…ก่อนคู่เอก นาคาให้ค่ายศิริชัยชกคู่รองสามคู่ ถ้าเราชนะครบ ทับทิมจะขอไมค์"),
   epN("สตูดิโอใหญ่ที่โคราช ไฟเวทีสีเขียวทอง ป้ายนาคาเอเนอร์จี้ดริงค์เต็มผนัง พี่นิลนั่งก้มหน้าอยู่มุมห้องแต่งตัว")],
  win:G=>[epN("ทับทิมเดินขึ้นเวทีถือไมค์ ยื่นแฟ้มหลักฐานสี่ชิ้นให้กล้องถ่าย: สัญญาเด็ก ใบรายงานแพทย์ สัญญาลูกเสือด่าง จดหมายของพี่นิล"),
   epC("isan","sad","ทับทิมจะไม่ชกกับพี่ชายตัวเองให้ใครดูเด้อ…พี่นิลเซ็นเพราะพ่อ บ่ใช่เพราะเงิน"),
   epNpc("พี่นิล","…เอ็งเอาจดหมายนั่นมาจากไหน","nil"),
   epN("พี่นิลลุกขึ้นช้า ๆ หยิบสัญญานาคาลีกจากมือแมวมองที่ยืนข้างเวที แล้วฉีกเป็นสองท่อนต่อหน้ากล้อง"),
   epNpc("พี่เพชร","…บ้านเรา ไม่ขายลูกหลานให้ใคร","phet_smile"),
   epNpc("พี่นิล",(G.seen||{})["rgd_tabtim_ms_1"]?"อย่าคิดว่าข้าจะกอดเอ็งนะ…เรื่องเตะ ข้าพูดไปแล้วที่บ้าน ไม่พูดสองรอบ":"อย่าคิดว่าข้าจะกอดเอ็งนะ…เตะเอ็งน่ะ ยังพอดูได้","nil_smirk"),
   epN("สัปดาห์ต่อมา ข่าวนาคาลีกยกเลิกสัญญาเด็กอีสานทั้งหมดขึ้นหน้าหนึ่ง ลูกชายเสือด่างได้กลับไปเรียนหนังสือ")],
  lose:G=>[epN("ค่ายศิริชัยแพ้คู่รอง นาคาเลื่อนคู่เอกออกไปอีกสองสัปดาห์ ทับทิมยังกอดแฟ้มหลักฐานไว้แน่น")]},
 invite:G=>[epN("ทับทิม พี่เพชร และพี่นิล ขับกระบะมาถึงค่ายศิริชัย หลังกระบะมีบั้งไฟลูกใหม่หนึ่งลูก ลายแมวส้มเพนต์มือ"),
  epNpc("พี่เพชร","พ่อฝากมาบอก ลานมวยเก่าหลังบ้านที่พิมาย ไม่มีใครใช้มาสิบปีแล้ว…พ่ออยากให้ค่ายเอ็งเอาไปเปิดสอนเด็กแถวนั้น แทนนาคา","phet_smile"),
  epNpc("พี่นิล","ข้าแค่ขับรถมาส่ง ไม่ได้มาขอบคุณ","nil"),
  epC("isan","happy","พี่นิลขับรถมาสี่ร้อยกิโลเพื่อมาส่งเด้อ ฮ่า ๆ"),
  epN("คืนนั้นสามพี่น้องจุดบั้งไฟลายแมวส้มกลางลานค่ายศิริชัย บั้งไฟพุ่งขึ้นตรงไปบนฟ้าไม่เอียงเลยสักนิด"),
  epN("ค่ายศิริชัยเปิดสาขาภาคอีสานได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ลานมวยเก่าที่พิมายได้ราคาพิเศษ","open")],
 /* the special round: the three siblings light the orange-cat rocket together (RG_RKT with its own title and target) */
 inviteAfter:(G,done)=>{if(typeof RG_RKT==="undefined"){done();return;}
   playScene([epC("isan","happy","พี่ผู้จัดการ ช่วยเล็งอีกรอบเด้อ! คราวนี้สามพี่น้องจุดพร้อมกัน ขอสูงกว่าทุกลูกที่บ้านเคยจุดมา!")],()=>RG_RKT.open(best=>{const ok=best>=280;if(typeof rgMeet==="function")rgMeet(G,"tabtim",ok?3:1);G.rep=(G.rep||0)+(ok?1:0);save();
     playScene([epN(ok?`บั้งไฟลายแมวส้มพุ่งขึ้นไป ${best} เมตร สูงกว่าทุกลูกที่บ้านทับทิมเคยจุดมา พี่นิลยกมือขึ้นปิดหน้า แต่ทุกคนเห็นว่าเขายิ้ม`:`บั้งไฟลายแมวส้มขึ้นไป ${best} เมตร ยังไม่สุดฟ้า แต่สามพี่น้องหัวเราะกันจนนั่งลงกับพื้น`),
       {n:"npc",who:"พี่เพชร",img:"phet_smile",t:ok?"…ลูกนี้ของพวกเอ็งสามคน ไม่ใช่ของข้าคนเดียวแล้ว":"ปีหน้าค่อยจุดใหม่ ทั้งสามคน"}],done,{bg:"camp_night",look:"casual"});},{title:"บั้งไฟแมวส้ม · สามพี่น้อง",who:"เป้าสามพี่น้อง",mark:280}),{bg:"camp_night",look:"casual"});}};

/* ================= ภาคใต้ · ชบา · หมีขาวแห่งอันดามัน ================= */
/* never rewrite her past: the boat capsized in a storm, the old rope, her brother's "เธอม่ายผิด" letter live in her own chapters.
   The epic is White Bear chasing the family's boatyard; the clash makes her sail into a storm again, her brother walking at the end. */
EPIC.south={title:"หมีขาวแห่งอันดามัน",cid:"chaba",land:2,inviteBg:"pier_south",
 eps:[
  {id:"s1",dest:"chumphon",name:"ร้านกาแฟปากน้ำชุมพร",bg:"night_south",ring:"bg_ring_chumphon.webp",clue:"ใบเสร็จค่าคุ้มครอง",
   ally:{role:"mgr",nm:"เจ๊ฮวย เจ้าของร้านกาแฟปากน้ำ",sk:4,tr:"stingy"},
   foes:[{qk:"ep_s1",t:"ร้านนี้จ่ายช้าสองเดือน เดือนนี้ต้องจ่ายสองเท่า"},{qk:"ep_s2",t:"บาร์ภูเก็ตปิดไป แต่หมีขาวยังหิวอยู่"}],
   between:["เจ๊ฮวยวางกาเฟลงบนเตา แล้วตะโกนบอกทั้งร้านว่า \"วันนี้กาแฟฟรี ใครอยากดูมวยก็นั่งลง\""],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epNpc("พี่ชายชบา","ร้านกาแฟเจ๊ฮวยที่ปากน้ำชุมพรโทรมา บอกว่ามีคนมาเก็บค่าคุ้มครองอีกแล้ว ใบเสร็จหัวเดียวกับบาร์ไวต์แบร์เป๊ะ","chaba_bro"),
    epC("south","angry","…บาร์ปิดแล้ว แต่หมียังไม่ตาย"),
    epNpc("พี่ชายชบา","ได้ข่าวว่าบอริสออกมาเดินลอยหน้าอยู่ที่ท่าเรือภูเก็ตแล้ว คนของมันกระจายไปเก็บเงินตามท่าเรือจังหวัดอื่นแทน","chaba_bro_sad"),
    epN("ร้านกาแฟโบราณริมปากแม่น้ำ โต๊ะหินอ่อน กาเฟเดือดอยู่บนเตาถ่าน ชายต่างชาติสองคนนั่งกินโรตีโดยไม่จ่ายเงิน"),
    epNpc("เจ๊ฮวย","อั๊วเปิดร้านมาสี่สิบปี ไม่เคยจ่ายค่าคุ้มครองให้ใคร…แต่เดือนนี้ลูกน้องมันพังกระจกร้านอั๊วไปบานหนึ่งแล้ว")],
   win:(G,T)=>[epN("ชายต่างชาติสองคนวิ่งออกจากร้าน ทิ้งสมุดใบเสร็จไว้บนโต๊ะหินอ่อน"),
    epNpc("เจ๊ฮวย","ใบเสร็จนี่…ลายเซ็นข้างล่างไม่ใช่บอริส เป็นคนชื่อดิมา"),
    epC("south","sad","ดิมา…มือขวาบอริส ยังอยู่ในภาคใต้"),
    epNpc("เจ๊ฮวย","กาแฟลื้อทุกแก้ว อั๊วไม่คิดเงินตลอดชีวิต…แล้วสมุดบัญชีค่ายลื้อ ส่งมาให้อั๊วดูบ้าง อั๊วเห็นตัวเลขแล้วมันคันมือ"),
    epN("เบาะแสชิ้นแรก: ใบเสร็จค่าคุ้มครอง ไวต์แบร์ยังเก็บเงินอยู่ทั่วภาคใต้")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เจ๊ฮวยปิดร้านเร็วกว่าทุกวัน")]},
  {id:"s2",dest:"surat",name:"บ้านแม่มะลิที่ไชยา",bg:"mali_home",ring:"bg_ring_surat.webp",clue:"ตารางเรือขนของเถื่อน",
   foes:[{qk:"ep_s2",t:"บ้านนี้ขวางทางรถไปท่าเรือดอนสัก ต้องย้าย"},{qk:"ep_s1",t:"ยายแก่ไม่ยอมเซ็น งั้นเรามาคุยกับค่ายมวยแทน"}],
   between:["แม่มะลิยืนถือไม้กวาดอยู่หน้าบ้าน ไม่ยอมถอยไปไหน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("บ้านไม้หลังเล็กที่ไชยา เปลญวนแกว่งอยู่ใต้ถุน กล้วยไม้ในกระถางห้อยเต็มชาน มีรถกระบะสีดำจอดขวางหน้าบ้านอยู่สองคัน"),
    epNpc("แม่มะลิ","มีคนมาขอซื้อบ้านทุกวันเลยลูก บอกว่าจะทำถนนไปท่าเรือ…แม่ไม่ขาย บ้านนี้พ่อมะลิสร้าง","mali_mom"),
    epHas(G,T,"mali")?{n:"mali",l:"casual",f:"angry",t:"ใครมายุ่งกับบ้านแม่ มะลิไม่ยอมนะคะ!"}:epN("มะลิโทรมาจากค่าย เสียงสั่น \"ฝากดูแลแม่ด้วยนะคะ\""),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"sad",t:"…มะลิ ไชยา ไม่ได้กลับมาด้วยกันนานแล้ว",with:"mali"}:epHas(G,T,"mali")?epN("ชบายืนรออยู่ที่รั้วหน้าบ้าน ไม่ยอมเดินเข้าไป มะลิหันมามองแวบหนึ่งแล้วหันกลับไปหาแม่"):epC("south","sad","…ไชยา ฉานไม่ได้กลับมานานแล้ว")],
   win:(G,T)=>[epN("รถกระบะสีดำสองคันถอยออกไปทางท่าเรือ คนขับทำกระดาษหล่นไว้แผ่นหนึ่ง เป็นตารางเรือเข้าออกท่าดอนสักตอนตีสอง"),
    epNpc("แม่มะลิ","ขอบใจนะลูก…ขอบใจทั้งค่าย","mali_mom_tear"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"mali",l:"casual",f:"happy",t:"พี่ชบา…คืนนี้นอนบ้านมะลินะ เหมือนตอนเด็ก ๆ",with:"chaba"}:null,
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"flustered",t:"…อือ",with:"mali"}:null,
    epN("เบาะแสชิ้นที่สอง: ตารางเรือขนของเถื่อน ไวต์แบร์ขนของผ่านท่าเรือดอนสักทุกคืน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน แม่มะลิยังนั่งเฝ้าบ้านอยู่ใต้ถุนทั้งคืน")]},
  {id:"s3",dest:"surat",after:"s2",name:"ดิมาเอาคืนที่ดอนสัก",bg:"pier_south",ring:"bg_pier_south.webp",
   foes:[{qk:"ep_s2",t:"บอสบอกว่า ค่ายผู้หญิงชอบยุ่ง ต้องสอนให้รู้"},{qk:"ep_s3",t:"ที่ภูเก็ตฉันแพ้ เพราะฉันไม่ได้เตรียมตัว คืนนี้ฉันเตรียมมาแล้ว"}],
   between:["เรือข้ามฟากลำสุดท้ายเปิดไฟส่องเวทีบนท่าเรือ ผู้โดยสารมุงดูกันเต็มดาดฟ้า"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("ท่าเรือดอนสักตอนตีสอง ตรงตามตารางที่ได้มา เรือเร็วสีดำลำหนึ่งกำลังขนลังไม้ขึ้นรถบรรทุก"),
    epN("ชายตัวสูงผมสั้นเดินออกมาจากหลังลังไม้ ชบาจำได้ทันที ดิมา มือขวาของบอริส"),
    epC("south","angry","…เรือเร็วลำนั้น ฉานจำเสียงเครื่องมันได้")],
   go:"ขวางรถบรรทุก ขึ้นชกบนท่าเรือ",
   win:(G,T)=>[epN("ดิมานั่งพิงลังไม้ ยกมือยอมแพ้ ตำรวจน้ำเปิดไซเรนเข้ามาที่ท่าพอดี"),
    epN("ดิมาพูดภาษาไทยปนอังกฤษว่า บอริสย้ายของทั้งหมดไปเก็บที่ภูเก็ตแล้ว รอคืนที่พายุเข้า ตอนที่ไม่มีเรือตำรวจกล้าออก"),
    epC("south","sad","…คืนพายุ")],
   lose:()=>[epN("เรือเร็วสีดำหายเข้าไปในความมืด ค่ายต้องกลับมาใหม่ทริปหน้า")]},
  {id:"s4",dest:"nakhonsi",name:"หนังตะลุงปากพนัง",bg:"nangtalung",ring:"bg_ring_nakhonsi.webp",clue:"คนเห็นเหตุการณ์",
   ally:{role:"coach",nm:"ไต๋หมาด ไต๋เรือปากพนัง",sk:4,tr:"hot"},
   foes:[{qk:"ep_s1",t:"เรือพวกนี้ติดหนี้ไวต์แบร์ ยึดได้ทุกลำ"},{qk:"ep_s2",t:"หนังตะลุงพูดอะไรก็ได้ แต่ในทะเลพูดไม่ได้"}],
   between:["นายหนังตะลุงพากย์เสียงตัวตลกเยาะเย้ยคนของแก๊งกลางจอผ้า คนดูหัวเราะทั้งลาน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("หมู่บ้านชาวประมงที่ปากพนัง เรือหัวโทงสิบกว่าลำถูกโซ่ล่ามไว้กับเสา ชาวประมงนั่งเงียบอยู่ใต้ร่มไม้ ไม่มีใครกล้าพูด"),
    epNpc("พ่อชบา","ชาวบ้านกลัว ไม่มีใครยอมเล่าอะไรเลย…แต่คืนนี้วัดมีหนังตะลุง คนทั้งหมู่บ้านจะมาดู","chaba_dad"),
    epGirl(G,T,{rin:"ถ้าคนไม่กล้าพูดตรง ๆ ให้หนังตะลุงพูดแทนสิคะ",mali:"มะลิเคยดูหนังตะลุงกับแม่ทุกงานวัดเลยค่ะ ตัวตลกพูดอะไรก็ไม่มีใครโกรธ",any:"ให้หนังตะลุงเล่าเรื่องของแก๊งให้ทั้งหมู่บ้านดู คนจะได้กล้าพูด"}),
    epN("คืนนั้นนายหนังตะลุงยอมเล่นเรื่องใหม่ \"หมีขาวยึดเรือ\" ไอ้เท่งกับหนูนุ้ยด่าหมีขาวกลางจอผ้า คนของแก๊งที่ยืนดูอยู่หน้าลานเริ่มหน้าแดง")],
   win:(G,T)=>[epN("คนของแก๊งวิ่งหนีออกจากลานวัด ชาวประมงลุกขึ้นปลดโซ่เรือกันเองทีละลำ"),
    epNpc("ไต๋หมาด","ข้าจะพูดแล้ว…คืนที่แก๊งมันยึดเรือ ข้าได้ยินมันคุยกัน มันบอกว่าที่ต่อไปคือ \"อู่ซ่อมเรือที่ราไวย์\" ของบ้านชบา"),
    epC("south","angry","…อู่ของพ่อ"),
    epNpc("ไต๋หมาด","นักมวยเอ็งยืนบนดินแข็งเกินไป…วันไหนเอาขึ้นเรือข้าสักอาทิตย์ ขาจะแน่นเหมือนรากโกงกาง"),
    epN("เบาะแสชิ้นที่สาม: คนเห็นเหตุการณ์ ไวต์แบร์จะยึดอู่ซ่อมเรือของครอบครัวชบา")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เรือหัวโทงยังถูกโซ่ล่ามไว้กับเสา")]},
  {id:"s5",dest:"songkhla",name:"ร้านในเครือที่ระโนด",bg:"sea",ring:"bg_ring_songkhla.webp",clue:"วันขนของคืนพายุ",
   ally:{role:"teacher",nm:"ครูเอมี่ ครูสอนภาษาอังกฤษที่สงขลา",sk:4,tr:"eng"},
   foes:[{qk:"ep_s2",t:"ร้านพวกนี้รวมตัวกันเพราะค่ายแก พวกมันจะเสียใจ"},{qk:"ep_s3b",t:"ดิมาโดนจับ ฉันมาแทน และฉันจะไม่แพ้เหมือนมัน"}],
   between:["เจ้าของร้านอาหารในเครือสิบกว่าร้านยืนเรียงแถวหน้าร้าน ไม่มีใครยอมปิดร้าน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("ร้านอาหารใต้ในเครือของครอบครัวชบาที่ระโนด สิบกว่าร้านติดป้ายเหมือนกันทุกร้าน \"ที่นี่ไม่จ่ายค่าคุ้มครอง\""),
    epN("ครูสอนภาษาอังกฤษชื่อเอมี่ แปลข้อความเสียงของคนแก๊งที่ร้านอัดไว้ได้ประโยคหนึ่ง: \"คืนที่พายุเข้าราไวย์ บอสจะขนของขึ้นที่อู่\""),
    epC("south","sad","…พายุ"),
    epN("ชบามองท้องฟ้าทางทิศตะวันตกนานกว่าปกติ เมฆเริ่มก่อตัวเหนือทะเล")],
   win:(G,T)=>[epN("คนของแก๊งขึ้นรถหนีไป ร้านทั้งสิบกว่าร้านเปิดไฟพร้อมกัน แจกขนมจีนแกงใต้ให้ทุกคนที่มาดู"),
    epNpc("ครูเอมี่","ข้อความเสียงพวกนั้น ครูแปลเป็นตัวหนังสือส่งตำรวจแล้วนะคะ…จากนี้ใครพูดอะไรเร็ว ๆ ใส่ค่ายนี้ ครูแปลให้ฟรี"),
    epNpc("พี่ชายชบา","กรมอุตุฯ ประกาศแล้ว พายุเข้าราไวย์ภายในสองสัปดาห์…ชบา เอ็งไม่ต้องออกทะเลก็ได้นะ","chaba_bro_sad"),
    epC("south","sad","…ถ้าฉานไม่ออก อู่ของพ่อก็ไม่เหลือ"),
    epN("เบาะแสชิ้นที่สี่: วันขนของคืนพายุ บอริสจะยึดอู่ซ่อมเรือของครอบครัวชบาคืนที่พายุเข้าราไวย์")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ร้านในเครือยังติดป้ายเดิมไว้ทุกร้าน")]}],
 fin:{bg:"pier_south",ring:"bg_pier_south.webp",
  foes:[{qk:"ep_s2",t:"บอสบอกว่าไม่ว่าพายุจะแรงแค่ไหน ของต้องขึ้นฝั่งคืนนี้"},{qk:"ep_s3",t:"ฉันหนีออกมาจากคุกเพื่อคืนนี้ ฉันจะไม่แพ้อีก"},{qk:"ep_s4",t:"เด็กผู้หญิงที่ขับเรือฝ่าพายุมาได้…ฉันเคารพนะ แต่ท่าเรือนี้เป็นของฉันแล้ว"}],
  between:["ฝนตกหนักจนมองไม่เห็นปลายท่าเรือ ไฟฉายทุกดวงของชาวประมงส่องมาที่เวที","บอริสถอดโค้ทยาวโยนลงทะเล แล้วก้าวขึ้นเวทีเอง"],
  intro:G=>[epN("พายุเข้าราไวย์ตามที่ประกาศ ลมแรงจนต้นมะพร้าวโน้มลงแตะทราย เรือประมงทุกลำผูกโซ่ไว้กับท่า ไม่มีลำไหนกล้าออก"),
   epNpc("พี่ชายชบา","เรือเร็วของบอริสจะเข้ามาทางแนวหินตอนเที่ยงคืน ถ้ามีคนล่อมันให้อ้อมไปทางร่องน้ำลึก มันจะเข้าอู่ไม่ได้","chaba_bro"),
   epC("south","sad","…ฉานจะออกเรือใบ"),
   epNpc("พี่ชายชบา","ชบา…","chaba_bro_sad"),
   epC("south","angry","พี่ถือวิทยุ นำทางให้ฉานจากฝั่ง เหมือนตอนพี่สอนฉานแล่นเรือครั้งแรก"),
   epN("ชบากางใบเรือลำเล็กออกไปกลางพายุ เสียงพี่ชายดังมาจากวิทยุทุกสิบวินาที \"ซ้าย…ประคองไว้…อีกนิด\" เรือเร็วของบอริสไล่ตามแสงไฟท้ายเรือใบออกไปทางร่องน้ำลึก"),
   epN("ที่ท่าเรือ คนของบอริสที่รออยู่บนฝั่งหันมาเจอค่ายศิริชัยยืนขวางทางเข้าอู่")],
  /* the special round: Chaba sails into the storm (RG_SAIL storm mode) while the camp holds the pier */
  pre:(G,go)=>{if(typeof RG_SAIL==="undefined"){go();return;}
   playScene([epN("ก่อนเปิดเวทีบนท่าเรือ ทุกสายตาจ้องไปที่แสงไฟท้ายเรือใบลำเล็กกลางพายุ…")],()=>RG_SAIL.open(won=>{const S=epS(G,"south");S.storm=won?1:0;if(typeof rgMeet==="function")rgMeet(G,"chaba",won?3:1);save();
     playScene([epN(won?"เรือเร็วของบอริสไล่ตามแสงไฟออกไปทางร่องน้ำลึก แล้วเกยหินอยู่กลางทะเล ลูกน้องบนฝั่งเหลือแค่สามคน":"เรือเร็วของบอริสหักหลบกลับเข้าฝั่งได้ บอริสกระโดดขึ้นท่าเรือมาเอง ชบายังลอยลำอยู่กลางพายุ")],go,{bg:"pier_south",look:"casual"});},{storm:1}),{bg:"sea",look:"casual"});},
  win:G=>[epN("บอริสนั่งลงบนพื้นท่าเรือกลางสายฝน หัวเราะเสียงต่ำ แล้วยื่นข้อมือให้ตำรวจน้ำที่เพิ่งมาถึงเอง"),
   epN("ไกลออกไปกลางทะเล แสงไฟท้ายเรือใบลำเล็กยังลอยอยู่ กำลังแล่นกลับเข้าฝั่งช้า ๆ"),
   epNpc("พี่ชายชบา","เอ็งกลับมาแล้ว…เอ็งกลับมาจากพายุได้แล้ว","chaba_bro"),
   epC("south","flustered","…อือ กลับมาแล้ว"),
   epN("สัปดาห์ต่อมา ข่าวแก๊งไวต์แบร์ถูกจับยกแก๊งขึ้นหน้าหนึ่งทั่วภาคใต้ ร้านในเครือทุกร้านลดราคาให้ลูกค้าหนึ่งวันเต็ม")],
  lose:G=>[epN("พายุแรงเกินไป ทั้งค่ายต้องถอยกลับขึ้นฝั่ง บอริสยังไม่ได้ขนของ พายุลูกต่อไปจะมาในอีกสองสัปดาห์")]},
 invite:G=>[epN("รุ่งเช้าหลังพายุ ท้องฟ้าราไวย์ใสจนเห็นเกาะไกล ๆ ชาวประมงช่วยกันเก็บกิ่งไม้ที่หักบนท่าเรือ"),
  epN("พี่ชายชบาลุกขึ้นจากรถเข็น จับราวท่าเรือ แล้วเดินทีละก้าวไปจนถึงปลายท่า โดยไม่มีใครพยุง"),
  epNpc("พี่ชายชบา","ถึงแล้ว…ปลายท่า ข้าบอกแล้วว่าปีหน้าข้าจะวิ่ง","chaba_bro_stand"),
  epNpc("พ่อชบา","ชาวประมงราไวย์ประชุมกันแล้ว ท่าเรือเก่าข้างอู่ไม่มีใครใช้ เขาอยากให้ค่ายมวยมาอยู่ \"ที่ตรงนี้ปลอดภัยแล้วเพราะค่ายมวย\"","chaba_dad_soft"),
  epC("south","happy","…ค่ายศิริชัยริมทะเล ฉานอยากเห็น"),
  epN("คืนพายุครั้งต่อมา ชบานอนหลับ"),
  epN("ค่ายศิริชัยเปิดสาขาภาคใต้ได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ท่าเรือชาวประมงราไวย์ได้ราคาพิเศษ","open")]};

/* ================= ภาคกลาง · อลิเซีย · เจ้าหญิงที่เลือกเอง ================= */
/* the villain is the sasaeng leader (back on new accounts after the ban). Sportygal (Alicia, Mabelle, Minnie) is their own group —
   Naka only sponsors Alicia, through her personal manager Krit, who turns out to be selling her schedule. */
EPIC.central={title:"เจ้าหญิงที่เลือกเอง",cid:"alicia",land:0,inviteBg:"sunflower_stage",
 eps:[
  {id:"c1",dest:"lopburi",name:"คลิปปลอมที่ลพบุรี",bg:"lopburi_monkeys",ring:"bg_ring_lopburi.webp",clue:"ไฟล์คลิปต้นฉบับ",
   ally:{role:"mgr",nm:"พี่โอ๊ต ช่างภาพอิสระ",sk:4,tr:"social"},
   foes:[{qk:"ep_c1",t:"คลิปนี้ยอดวิวล้านแล้ว แกจะมาลบได้ยังไง"},{qk:"ep_c2",t:"เจ้าหญิงต้องแพ้ คนดูชอบดูเจ้าหญิงแพ้"}],
   between:["ลิงฝูงหนึ่งกระโดดลงมาแย่งขาตั้งกล้องไปวิ่งเล่นบนกำแพงพระปรางค์ ตากล้องอีกคนวิ่งตามไม่ทัน"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epC("central","sad","คุณเห็นคลิปนั้นหรือยังคะ…\"อลิเซียโดนน็อกยกแรก\" มีคนแชร์ไปเป็นล้านแล้ว ฉันไม่เคยชกไฟต์นั้นเลย"),
    epNpc("มาเบลล์","บัญชีที่ปล่อยคลิปเป็นบัญชีใหม่ แต่ทำแฮชแท็กแบบเดียวกับซาแซงกลุ่มที่โดนแบนเป๊ะ","mabelle"),
    epN("กองถ่ายเล็ก ๆ ตั้งอยู่ข้างพระปรางค์สามยอด นักแสดงหญิงผมบลอนด์ใส่ชุดเหมือนอลิเซียกำลังแกล้งล้มซ้ำไปซ้ำมาให้กล้องถ่าย"),
    epN("ช่างภาพอิสระที่ยืนถ่ายลิงอยู่ใกล้ ๆ ชื่อพี่โอ๊ต บอกว่ากองนี้ถ่ายคลิปแบบนี้ทุกอาทิตย์ แล้วส่งไฟล์ให้ใครบางคนทางมือถือ")],
   win:(G,T)=>[epN("ลิงตัวหนึ่งถือฮาร์ดดิสก์ของกองถ่ายวิ่งมาวางไว้ตรงหน้าอลิเซีย แล้วกระโดดหนีไป ทุกคนหัวเราะจนน้ำตาไหล"),
    epNpc("พี่โอ๊ต","ไฟล์ต้นฉบับครบ มีเวลาถ่ายกับพิกัดติดมาด้วย…น้องจะเอาไปแจ้งความหรือลงเพจก็ได้ พี่ช่วยตัดคลิปให้"),
    epC("central","happy","ลิงลพบุรีช่วยฉันได้ด้วยเหรอคะ…I love this town"),
    epNpc("พี่โอ๊ต","คลิปปลอมพวกนี้ห่วยกว่ารูปลิงพี่อีก…ให้พี่ถ่ายรูปนักมวยค่ายนี้สักชุด คนจะได้เห็นของจริง"),
    epN("เบาะแสชิ้นแรก: ไฟล์คลิปต้นฉบับ ซาแซงกลับมาแล้วด้วยบัญชีใหม่")],
   lose:()=>[epN("ค่ายถอยกลับก่อน กองถ่ายยังถ่ายคลิปปลอมต่อไปข้างพระปรางค์")]},
  {id:"c2",dest:"suphan",name:"สายเบรกจักรยานมาเบลล์",bg:"river_bike",ring:"bg_ring_suphan.webp",clue:"ซาแซงเล่นงานเพื่อนของเธอ",
   ally:{role:"teacher",nm:"มาเบลล์ (Sportygal)",sk:5,tr:"fun"},
   foes:[{qk:"ep_c2",t:"เพื่อนเจ้าหญิงก็ต้องโดนด้วย ใครอยู่ใกล้เจ้าหญิงก็ต้องโดน"},{qk:"ep_c3",t:"หัวหน้าบอกว่าคราวหน้าจะไม่ใช่แค่สายเบรก"}],
   between:["มาเบลล์ลุกขึ้นยืนทั้งที่เข่ายังพันผ้า แล้วตะโกนเชียร์ค่ายศิริชัยเสียงดังกว่าใคร"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("สนามแข่งจักรยานที่อู่ทอง ก่อนปล่อยตัวสิบนาที มาเบลล์ล้มตอนลองลงเนิน เบรกไม่ทำงานทั้งสองข้าง"),
    epNpc("มาเบลล์","…สายเบรกโดนตัด ไม่ใช่ขาด มีรอยคัตเตอร์ชัด ๆ","mabelle"),
    epC("central","angry","เขาทำร้ายเพื่อนฉัน…เพราะเพื่อนฉันอยู่ใกล้ฉัน"),
    epN("หลังเต็นท์ตัวรถ มีกลุ่มคนถือแท่งไฟสีชมพูยืนถ่ายรูปมาเบลล์ที่นั่งพันเข่าอยู่ แล้วหัวเราะกัน")],
   win:(G,T)=>[epN("กลุ่มซาแซงวิ่งหนีไปทางลานจอดรถ ทิ้งคัตเตอร์ตัวเล็กไว้บนพื้นหลังเต็นท์"),
    epNpc("มาเบลล์","ฉันแข่งไม่ได้ปีนี้…แต่ปีหน้าฉันจะกลับมา และฉันจะไม่กลัว","mabelle_excited"),
    epNpc("มาเบลล์","ขาฉันหายเมื่อไหร่ ฉันจะสอนเด็ก ๆ ปั่นจักรยานแบบไม่ต้องกลัวใคร…ที่ไหนก็ได้ที่ไม่มีคนถือแท่งไฟ","mabelle"),
    epC("central","sad","Sportygal ต้องปลอดภัยทุกคน…ไม่ใช่แค่ฉัน"),
    epN("เบาะแสชิ้นที่สอง: ซาแซงเริ่มเล่นงานเพื่อนของอลิเซีย")],
   lose:()=>[epN("ค่ายถอยกลับก่อน มาเบลล์นั่งมองจักรยานที่เบรกพังอยู่คนเดียว")]},
  {id:"c3",dest:"phetchaburi",name:"อีเวนต์ที่ชะอำ",bg:"sea_day",ring:"bg_ring_phetchaburi.webp",clue:"ข้อมูลหลุดจากคนใกล้ตัว",
   foes:[{qk:"ep_c2",t:"เรารู้ทุกที่ที่เจ้าหญิงจะไป ทุกนาที ทุกห้อง"},{qk:"ep_c3",t:"หัวหน้ามีตารางของเธอก่อนผู้จัดการค่ายแกอีก"}],
   between:["อลิเซียคว้าไมค์จากพิธีกร แล้วขอให้ทุกคนในงานเก็บมือถือลงกระเป๋า"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("อีเวนต์แบรนด์ชุดว่ายน้ำริมหาดชะอำ อลิเซียเปลี่ยนห้องแต่งตัวสามครั้ง แต่กลุ่มซาแซงไปรอหน้าห้องใหม่ทุกครั้ง ก่อนทีมงานจะรู้เสียอีก"),
    epNpc("มิ้นท์","ด-ดิฉันส่งตารางให้แค่ทีมงานในปฏิทินกลางของวงนะคะ ตั้งแต่คุณกฤตออกไป ดิฉันไม่ให้ใครอีกเลย…","mint_flustered"),
    epC("central","sad","ตารางห้องแต่งตัวนี่ฉันเพิ่งรู้เมื่อชั่วโมงก่อนเองค่ะ…แล้วเขารู้ได้ยังไง"),
    epGirl(G,T,{rin:"ข้อมูลหลุดเร็วกว่าที่คนนอกจะรู้ได้ คนปล่อยต้องอยู่ในทีม",ploy:"ปฏิทินกลางนั่นแหละ ใครยังเข้าได้บ้าง",any:"ข้อมูลหลุดจากข้างในแน่ ๆ"})],
   win:(G,T)=>[epN("กลุ่มซาแซงแตกกระเจิงไปตามชายหาด มือถือเครื่องหนึ่งตกอยู่บนทราย หน้าจอเปิดค้างไว้ที่แชตกลุ่ม"),
    epN("ในแชตมีตารางชีวิตอลิเซียทั้งสัปดาห์ ส่งมาจากบัญชีชื่อ \"K.\" ทุกเช้าวันจันทร์"),
    epC("central","sad","…K."),
    epN("เบาะแสชิ้นที่สาม: ข้อมูลหลุดจากคนใกล้ตัว บัญชีชื่อ K. ส่งตารางของเธอให้ซาแซงทุกสัปดาห์")],
   lose:()=>[epN("ค่ายถอยกลับก่อน กลุ่มซาแซงยังยืนรอหน้าห้องแต่งตัวห้องใหม่อยู่")]},
  {id:"c4",dest:"phetchaburi",after:"c3",name:"หัวหน้าซาแซงมาเอง",bg:"night_central",ring:"bg_ring_phetchaburi.webp",
   foes:[{qk:"ep_c3",t:"หัวหน้าจะลงมาเอง พวกแกเตรียมตัวได้เลย"},{qk:"ep_c4",t:"ฉันรักเธอมากกว่าทุกคนในโลก เพราะฉะนั้นเธอเป็นของฉัน"}],
   between:["หัวหน้าซาแซงถอดหน้ากากผ้าออก ยิ้มให้กล้องมือถือของตัวเองก่อนก้าวขึ้นเวที"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("คืนที่สองที่เพชรบุรี โทรศัพท์ของอลิเซียได้ข้อความจากบัญชีใหม่ \"ลงมาที่ลานจอดรถโรงแรม ถ้าไม่ลงมา เพื่อนเธอคนต่อไปจะเจ็บกว่าเดิม\""),
    epC("central","angry","ฉันจะลงไปเองค่ะ…แต่ไม่ได้ลงไปคนเดียว"),
    epN("ลานจอดรถมีคนถือแท่งไฟยืนเป็นวงกลม ตรงกลางเป็นชายที่เคยเป็นนักมวยสมัครเล่น หัวหน้าแฟนคลับที่โดนแบนไปแล้ว")],
   go:"ลงไปพร้อมกันทั้งค่าย",
   win:(G,T)=>[epN("หัวหน้าซาแซงนั่งลงกับพื้น ยังยิ้มอยู่ \"ไม่เป็นไร ฉันมีบัญชีอีกสิบบัญชี และฉันมีคนในทีมเธอ\""),
    epN("เขาหายไปกับรถตู้คันหนึ่งก่อนรปภ.โรงแรมจะมาถึง"),
    epC("central","sad","คนในทีมฉัน…ฉันไม่อยากเชื่อเลยค่ะ")],
   lose:()=>[epN("หัวหน้าซาแซงหัวเราะแล้วเดินกลับขึ้นรถตู้ไป ยังเหลือเรื่องให้แก้ในทริปหน้า")]},
  {id:"c5",dest:"chanthaburi",after:"c4",name:"ทีมบาสของมินนี่",bg:"sportsday",ring:"bg_region_east.webp",clue:"หลักฐานว่าคุณกฤตขายตาราง",
   ally:{role:"coach",nm:"มินนี่ (Sportygal)",sk:5,tr:"kind"},
   foes:[{qk:"ep_c2",t:"เด็กพวกนี้เป็นทีมของมินนี่ มินนี่เป็นเพื่อนเจ้าหญิง เพราะฉะนั้นต้องโดน"},{qk:"ep_c3",t:"เราแฉที่อยู่บ้านเด็กพวกนี้ไปแล้ว อยากให้ลบก็ขึ้นมา"}],
   between:["เด็ก ๆ ทีมบาสของมินนี่ยืนเกาะรั้วสนาม ตะโกนเชียร์ค่ายศิริชัยเป็นจังหวะเดียวกัน"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("สนามบาสโรงเรียนที่ท่าใหม่ จันทบุรี มินนี่นั่งกอดเข่าอยู่ข้างสนาม ทีมบาสเด็กที่เธอโค้ชโดนแฉที่อยู่บ้านทุกคนลงในกลุ่มแฟนคลับ"),
    epNpc("มินนี่","ฉันจะเลิกโค้ชแล้ว…ถ้าฉันไม่อยู่ เด็ก ๆ ก็ไม่โดน","minnie"),
    epC("central","sad","มินนี่…อย่าเลิกเพราะเขาเลยนะ"),
    epN("ข้างสนามมีกลุ่มคนถือแท่งไฟสีชมพูยืนถ่ายเด็ก ๆ อยู่ หนึ่งในนั้นถือแท็บเล็ตที่เปิดแชตกลุ่มค้างไว้")],
   win:(G,T)=>[epN("แท็บเล็ตตกอยู่ข้างสนาม ในแชตมีข้อความเสียงจากบัญชี K. เสียงที่ทุกคนจำได้ทันที"),
    epNpc("คุณกฤต (ข้อความเสียง)","\"ถึงผมโดนไล่ออก ปฏิทินกลางของวงยังเปิดได้อยู่ ตารางสัปดาห์หน้าส่งให้แล้ว แบ่งกันครึ่งครึ่งเหมือนเดิม\"","krit"),
    epNpc("มิ้นท์","…รหัสปฏิทินกลาง ดิฉันลืมเปลี่ยน ดิฉันขอโทษค่ะ ดิฉันขอโทษ","mint_flustered"),
    epC("central","sad","…ไม่ใช่ความผิดเธอ มิ้นท์ คนที่ขายฉันคือคนที่ฉันไล่ออกไปแล้ว เขายังไม่หยุด"),
    epNpc("มินนี่","ฉันไม่เลิกโค้ชแล้ว…เด็ก ๆ ต้องมีที่ที่ปลอดภัย และฉันจะเป็นคนสร้างมันเอง","minnie_smirk"),
    epN("เบาะแสชิ้นที่สี่: หลักฐานว่าคุณกฤตขายตารางของอลิเซียให้ซาแซง")],
   lose:()=>[epN("ค่ายถอยกลับก่อน มินนี่ยังนั่งกอดเข่าอยู่ข้างสนาม")]}],
 fin:{bg:"ayutthaya",ring:"bg_ayutthaya.webp",
  foes:[{qk:"ep_c2",t:"ไลฟ์ใหญ่ของ Sportygal คืนนี้ ต้องเป็นไลฟ์ของเรา"},{qk:"ep_c3",t:"ยอดคนดูสองแสนแล้ว ทุกคนรอดูเจ้าหญิงแพ้"},{qk:"ep_c4",t:"ถ้าฉันชนะ เธอต้องเลิกชก แล้วมาเป็นของฉันคนเดียว"}],
  between:["คอมเมนต์ในไลฟ์ไหลเร็วจนอ่านไม่ทัน แฟนคลับตัวจริงเริ่มพิมพ์ชื่อค่ายศิริชัยตามกัน","มาเบลล์กับมินนี่จับมือกันยืนข้างเวที ไม่มีใครถอย"],
  intro:G=>[epN("Sportygal จัดไลฟ์ใหญ่ที่ลานกลางเกาะเมืองอยุธยา คนดูหน้าเวทีหลายพัน คนดูออนไลน์อีกหลายแสน"),
   epN("กลางไลฟ์ บัญชีใหม่ของหัวหน้าซาแซงคอมเมนต์ท้า \"ลงมาชกกลางไลฟ์ ถ้าไม่กล้า เพื่อนเธอคนต่อไปเจ็บ\" แล้วเขาก็เดินแหวกคนดูขึ้นมาที่หน้าเวทีจริง ๆ พร้อมพวก"),
   epNpc("มิ้นท์","รหัสปฏิทินเปลี่ยนแล้วค่ะ หลักฐานเสียงคุณกฤตกับแชตซาแซงส่งตำรวจไซเบอร์แล้ว…ตำรวจมาถึงในครึ่งชั่วโมง","mint"),
   epN("กลางฝูงคนท้ายลาน มีผู้ชายสวมหมวกแก๊ปดึงต่ำยืนถือมือถือถ่ายไลฟ์อยู่ หน้าคุ้นจนมาเบลล์ชี้ทันที \"คุณกฤต\""),
   epC("central","happy","ค่ายศิริชัยคะ ขึ้นกับฉันนะคะ คืนนี้ทุกไฟต์เป็นไฟต์จริง")],
  /* v1.91.388: the special round — Alicia, Mabelle and Minnie sing before the main event (RG_SING), the real fans drown out the sasaeng comments */
  pre:(G,go)=>{if(typeof RG_SING==="undefined"){go();return;}
   playScene([epN("ก่อนคู่เอก อลิเซียขอเวลาห้านาที ยื่นไมค์ให้มาเบลล์กับมินนี่ \"เพลงเดียวค่ะ ให้แฟนคลับตัวจริงร้องกลบคอมเมนต์พวกนั้น\"")],()=>RG_SING.open(q=>{const ok=(q||0)>=.6;if(typeof rgMeet==="function")rgMeet(G,"alicia",ok?3:1);save();
     playScene([epN(ok?"ทั้งลานร้องท่อนฮุกตามจนคอมเมนต์ซาแซงไหลหายไปจากจอ ยอดคนดูไลฟ์ทะลุสามแสน":"เสียงร้องตามยังไม่ดังพอ คอมเมนต์ซาแซงยังขึ้นเต็มจอ แต่สามคนยืนจับมือกันไม่ถอย")],go,{bg:"ayutthaya",look:"casual"});},{bg:"ayutthaya"}),{bg:"ayutthaya",look:"casual"});},
  win:G=>[epN("หัวหน้าซาแซงนั่งลงกลางเวที ไฟทุกดวงส่องลงมาที่เขา ยอดคนดูไลฟ์ทะลุห้าแสน"),
   epC("central","happy","ทุกคนที่ดูอยู่คะ…ฉันชกเพราะฉันรักมัน ไม่ใช่เพราะมีใครดู"),
   epC("central","happy","ถ้าใครรักฉันจริง ไม่ต้องตามฉัน ไม่ต้องรู้ว่าฉันนอนห้องไหน…แค่มาดูฉันชกบนเวที แค่นั้นพอแล้วค่ะ"),
   epN("แฟนคลับตัวจริงช่วยกันรายงานบัญชีซาแซงทั้งหมดภายในคืนเดียว ตำรวจไซเบอร์รับเรื่องคดีแฉข้อมูลเด็กของทีมมินนี่"),
   epN("ตำรวจพาตัวคุณกฤตออกจากลานพร้อมหัวหน้าซาแซง ข้อหาขายข้อมูลส่วนตัว คนดูไลฟ์พิมพ์ชื่อมิ้นท์ขึ้นจอเป็นแถว"),
   epN("อลิเซียประกาศกลางไลฟ์ว่าจะไม่รับเงินจากนาคาเอเนอร์จี้ดริงค์อีก Sportygal จะดูแลตัวเองทั้งหมดต่อจากนี้ มีมิ้นท์เป็นผู้จัดการ"),
   epNpc("คุณเกริก","ค่ายเล็กของคุณทำให้สปอนเซอร์ผมหายไปอีกคนแล้วนะครับ…พบกันในระดับนานาชาติ","krerk"),
   epN("คุณเกริกยิ้มแล้วเดินออกจากลานไปเงียบ ๆ")],
  lose:G=>[epN("ค่ายศิริชัยแพ้กลางไลฟ์ หัวหน้าซาแซงหัวเราะแล้วหายเข้าไปในฝูงชน อลิเซียประกาศจะจัดไลฟ์ใหม่ในอีกสองสัปดาห์")]},
 invite:G=>[epN("อลิเซีย มาเบลล์ และมินนี่ มาถึงค่ายศิริชัยพร้อมกล่องโดนัทสามกล่อง กับแฟ้มสีชมพูหนึ่งแฟ้ม"),
  epNpc("มาเบลล์","Sportygal คุยกันแล้ว เราอยากมีที่ที่ไม่มีกล้องตัวไหนบังคับเรา","mabelle_excited"),
  epNpc("มินนี่","ที่ที่เด็ก ๆ มาเรียนได้โดยไม่ต้องกลัวใครแฉที่อยู่","minnie_smirk"),
  epC("central","flustered","ค่ายศิริชัยสาขาภาคกลาง…ฉันอยากให้อยู่ในเมืองลพบุรีค่ะ ใกล้พระปรางค์ ใกล้ลิงที่ช่วยฉันไว้"),
  epNpc("แม่อลิเซีย","ที่ดินในเมืองลพบุรีของครอบครัวเราว่างอยู่แปลงหนึ่ง แม่ให้ลูกใช้ในราคาที่ลูกรับได้","alicia_mom_soft"),
  epN("ค่ายศิริชัยเปิดสาขาภาคกลางได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ที่ดินในเมืองลพบุรีได้ราคาพิเศษ","open")]};

if(typeof module!=="undefined")module.exports={EPIC,epOpen,epDueAt};
