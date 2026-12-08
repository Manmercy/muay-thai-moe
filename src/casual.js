/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah","pailin","prod_B"];
/* v1.91.366 (Man): every fighter trains at her own camp — some poor, some rich. In a one-year run the camp only sets the start:
   cash, debt and one small edge. You (and Kru Daeng, who travels with you) sign with that camp for the year. */
const QP_CAMP={kati:{n:"ค่ายศิริชัย",at:"เชียงใหม่",w:0,cash:40000,debt:30000,edge:"ใจสู้ +1.5",fx:f=>{f.a.comp+=1.5;}},
 mali:{n:"ค่ายริมทะเลดอนสัก",at:"สุราษฎร์ธานี",w:0,cash:35000,debt:0,edge:"ความอึด +1.5",fx:f=>{f.a.stamina+=1.5;}},
 fah:{n:"ค่ายห้องแถวริมปิง",at:"เชียงใหม่",w:1,cash:70000,debt:0,edge:"พลัง +1",fx:f=>{f.a.power+=1;}},
 ploy:{n:"ค่ายโรงยิมโรงเรียน",at:"โคราช",w:1,cash:70000,debt:0,edge:"ความทน +1",fx:f=>{f.a.dur+=1;}},
 rin:{n:"ค่ายในเมือง",at:"กรุงเทพฯ",w:2,cash:110000,debt:0,edge:"ไหวพริบ +1",fx:f=>{f.a.iq+=1;}},
 prod_B:{n:"ค่ายพยัคฆ์ทอง",at:"เชียงใหม่",w:3,cash:160000,debt:0,edge:"เริ่มเลเวล 2",fx:f=>{f.lvl=2;}},
 pailin:{n:"ค่ายเวกเตอร์",at:"กรุงเทพฯ",w:4,cash:220000,debt:0,edge:"ความเร็ว +1 · กำลังใจเริ่มต่ำ",fx:f=>{f.a.speed+=1;f.morale=60;}}};
const QP_WEALTH=["ค่ายจน","ฐานะกลาง","ค่อนข้างรวย","ค่ายรวย","รวยที่สุด"];
const qpName=id=>(typeof CANON!=="undefined"&&CANON[id]&&CANON[id]["name"])||{pailin:"ไพลิน",prod_B:"ใบหยก"}[id]||id;
/* Pailin and Baiyok only join later in Story Mode — make them here for a Quick run */
function casEnsure(G){if(!G.F.pailin&&typeof VECTOR_SPEC!=="undefined"){const f=G.F.pailin=baseFighter("pailin",VECTOR_SPEC.pailin);f.name="ไพลิน";f.full="ไพลิน";f.sprite="pailin";f.met=true;}
  if(!G.F.prod_B&&typeof makeProdigy==="function"){G.prodigy=G.prodigy||{};delete G.prodigy.B;const f=makeProdigy(G,"B","fah");f.sprite="baiyok";f.full="ใบหยก พยัคฆ์ทอง";}
  syncFighterAges(G);return G;}
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"หมัดไว ความเร็วสูง ใจสู้ไม่ถอย",mali:"เตะสวย ฟุตเวิร์กดี อึดไม่หมดแรง",rin:"วางแผน สวนกลับ การ์ดแน่น",ploy:"เข่าหนัก ปล้ำคอเก่ง ทนทุกหมัด",fah:"ศอกดุ หมัดหนัก ยิ่งเจ็บยิ่งแรง",pailin:"ครบทุกอาวุธ สวนกลับแม่น พี่สาวของพลอย",prod_B:"นับจังหวะแม่น สวนกลับ ใจเย็นแบบเครื่องจักร"}; /* v1.91.364: matched to their real stats */
const casualOn=G=>!!(G&&G.casual);
const casualSave=()=>{try{return loadSlot(CASUAL_SLOT);}catch(e){return null;}};
function casScale(f,target){const o=ovr(f.a);if(!o)return;const k=target/o;for(const [a] of ATTRS)f.a[a]=clamp(f.a[a]*k,1,20);}
function casualSetup(G,pick){casEnsure(G);const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2),C=QP_CAMP[pick]||QP_CAMP.kati;
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;me.lab=false;me.indie=false;casScale(me,8.4);C.fx(me);me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now(),camp:C.n,campAt:C.at};G.cash=C.cash;G.debt=C.debt;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={pailin:"ที่เวกเตอร์ทุกอย่างวัดเป็นตัวเลข ปีนี้พี่อยากรู้ว่าตัวเลขของคนที่ปั้นด้วยมือจะไปได้ไกลแค่ไหน ฝากด้วยนะ",prod_B:"ใบหยกบันทึกแล้วค่ะ: ผู้จัดการคนใหม่ หนึ่งคน ระยะเวลาหนึ่งปี เป้าหมายหนึ่งเข็มขัด …ยินดีที่ได้ร่วมงานค่ะ",kati:"ปีนี้หนูจะพิสูจน์ให้คุณปู่เห็นว่าค่ายนี้ยังไม่ตาย ฝากตัวด้วยนะคะ ผู้จัดการ!",
 mali:"มะลิมาจากไชยา ตั้งใจส่งเงินกลับไปให้แม่ด้วย~ ปีนี้ขอเข็มขัดสักเส้นนะคะ!",
 rin:"ฉันคำนวณแล้วค่ะ หนึ่งปีพอสำหรับแชมป์จังหวัด ถ้าผู้จัดการทำตามตารางของฉัน …ล้อเล่นค่ะ เราวางแผนด้วยกันนะคะ",
 ploy:"พี่เคยชกให้ค่ายใหญ่มาแล้ว ปีนี้อยากรู้ว่าค่ายเล็ก ๆ จะพาพี่ไปได้ไกลแค่ไหน",
 fah:"ค่ายเล็กไปหน่อยนะ …แต่ไม่เป็นไร! ปีนี้ฟ้าจะทำให้ทั้งจังหวัดรู้จักค่ายนี้เอง!"};
const CAS_MID={pailin:"ครึ่งปีแล้ว ห้องแล็บส่งกราฟมาให้ทุกเช้า พี่แอบปิดดูบ้างแล้วล่ะ",prod_B:"ครึ่งทางแล้วค่ะ ใบหยกนับหมัดที่ซ้อมได้ หนึ่งหมื่นสองพันสามร้อยสิบหมัดค่ะ",kati:"ครึ่งทางแล้วนะคะ ขาหนูยังไหว ใจหนูยิ่งไหวกว่า!",
 mali:"ครึ่งปีแล้วเหรอคะ~ มะลิยังกินขนมครกไม่ครบทุกร้านในตำบลเลย",
 rin:"ตามแผนเราช้าไปสองสัปดาห์ค่ะ …แต่กล้ามเนื้อมาเร็วกว่าแผน ถือว่าเสมอกัน",
 ploy:"ครึ่งทางแล้ว พี่เริ่มชอบค่ายนี้ขึ้นมาบ้างแล้ว …อย่าบอกใครนะ",
 fah:"ครึ่งปีแล้ว! ครึ่งหลังฟ้าจะไม่ยอมแพ้ใครอีกแล้ว!"};
const CAS_WIN={pailin:"เข็มขัดเส้นนี้ไม่มีตัวเลขไหนในแล็บคำนวณไว้ …ขอบคุณนะ ที่เชื่อในพี่",prod_B:"บันทึกค่ะ: แชมป์จังหวัด หนึ่งเส้น …ใบหยกไม่มีช่องให้บันทึกความรู้สึกตอนนี้ค่ะ",kati:"ปีเดียวจริง ๆ ด้วย… คุณปู่คะ หนูกับผู้จัดการทำได้แล้ว!",
 mali:"แม่~ มะลิได้เข็มขัดแล้ว! เงินรางวัลส่งกลับบ้านครึ่งนึง อีกครึ่งเลี้ยงขนมครกทั้งค่าย~",
 rin:"สถิติปีนี้ฉันจะเก็บไว้ทั้งเล่ม …หน้าแรกเขียนว่า 'ผู้จัดการ' ค่ะ",
 ploy:"ปีเดียวพาพี่ขึ้นแชมป์ได้ ผู้จัดการไม่ธรรมดาเลยนะ",
 fah:"บอกแล้วไง ฟ้าแข็งแกร่งที่สุด! …แต่ก็เพราะผู้จัดการด้วยแหละ นิดนึง"};
const CAS_LOSE={pailin:"ปีนี้ยังไม่ใช่ แต่พี่ได้รู้แล้วว่าการซ้อมแบบมีคนยืนข้าง ๆ มันต่างกันยังไง",prod_B:"ผลไม่ตรงตามเป้าค่ะ ใบหยกจะเอาข้อมูลปีนี้ไปเริ่มใหม่ …ปีหน้ายังอยากให้ผู้จัดการอยู่ด้วยค่ะ",kati:"ปีนี้ยังไม่ใช่ปีของเรา แต่หนูจะไม่เลิกชกค่ะ ปีหน้าเอาใหม่!",
 mali:"เสียดายจัง~ แต่ปีนี้มะลิสนุกมากเลยนะคะ ขอบคุณผู้จัดการค่ะ",
 rin:"ข้อมูลปีนี้ครบแล้วค่ะ ถ้ามีปีหน้า ฉันรู้แล้วว่าต้องแก้ตรงไหน",
 ploy:"แพ้ก็คือแพ้ …แต่พี่ไม่เสียใจที่มาค่ายนี้",
 fah:"ฟ้าไม่ได้ร้องนะ! …แค่ฝุ่นเข้าตา ปีหน้าฟ้าเอาคืนแน่!"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>casName(G,id));return [
 {n:"nar",bg:"gymdusk",t:`Quick Mode: หนึ่งปี หนึ่งนักมวย หนึ่งเป้าหมาย คือเข็มขัดแชมป์จังหวัด · เซฟแยกจาก Story Mode`},
 {n:"nar",t:p==="kati"?`ค่ายมวยศิริชัยที่ปู่ชัยฝากไว้ ปีนี้มีนักมวยอยู่คนเดียว คือ${casName(G,p)}`:`คุณกับครูแดงรับงานปั้นนักมวยหนึ่งปีที่${G.casual.camp} ${G.casual.campAt} นักมวยที่ต้องปั้นคือ${casName(G,p)}`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"เป้าหมายมีอย่างเดียว ชิงแชมป์จังหวัดสัปดาห์ที่ 49 ระหว่างทางต้องผ่านรอบตำบล รอบอำเภอ แล้วก็รอบรองชิง"},
 {n:"coach",t:R.length?`คู่แข่งในรุ่นเดียวกันที่ต้องระวังคือ ${(G.casual.rivals||[]).map(id=>`${casName(G,id)}จาก${(G.F[id]||{}).gymName||"ค่ายอื่น"}`).join(" กับ ")}`:"คู่แข่งปีนี้ไม่ธรรมดา ซ้อมให้หนัก"},
 {n:p,f:"flustered",l:"train",t:"…งั้นเริ่มซ้อมกันเลย!"}];}
function casualMidSteps(G){const p=casPick(G),cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;return [
 {n:"coach",bg:"gym",t:`ครึ่งปีแล้ว ${casName(G,p)}ชนะไปแล้ว ${w} ไฟต์ แพ้ไป ${l} ไฟต์ อีกยี่สิบกว่าสัปดาห์ก็ถึงรอบชิง`},
 {n:p,f:"happy",l:"train",t:CAS_MID[p]}];}
function casualQualSteps(G){const p=casPick(G),inS=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);return [
 {n:"coach",bg:"hall",t:inS?`ประกาศผลรอบอำเภอ! ${casName(G,p)}ติดสี่คนสุดท้าย ได้ชกรอบรองชิงสัปดาห์ที่ 44 ชนะอีกไฟต์เดียวก็ได้ชิงแชมป์จังหวัด!`:"รอบอำเภอปีนี้เราไปไม่ถึงสี่คนสุดท้าย… แต่ยังมีไฟต์ให้ชกจนจบปี"},
 {n:p,f:inS?"happy":"sad",l:"train",t:inS?"อีกสองไฟต์… อีกแค่สองไฟต์เท่านั้น!":"ยังไม่จบหรอก! ไฟต์ที่เหลือจะชกให้เต็มที่!"}];}
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...(G.finalists.A||[]),...(G.finalists.B||[])].includes(p),semi=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const key=champ?"champion":fin?"final":semi?"semi":"growth",title=champ?"แชมป์จังหวัดในปีเดียว!":fin?"รองแชมป์จังหวัด":semi?"ไปถึงรอบรองชิง":"ปีแรกของการปั้น";
  return {key,title,steps:[
   {n:"nar",bg:"camp",t:`หนึ่งปีของ${casName(G,p)}กับค่ายศิริชัย: ขึ้นชก ${w+l} ไฟต์ ชนะ ${w} แพ้ ${l}`},
   {n:p,f:champ?"happy":"sad",l:"casual",t:(champ?CAS_WIN:CAS_LOSE)[p]},
   {n:"coach",t:champ?"หนึ่งปี หนึ่งเข็มขัด ปู่ชัยคงยิ้มกว้างที่สุดตั้งแต่เปิดค่ายมา":"ปีเดียวยังไม่พอ ไม่ใช่เรื่องน่าอาย ค่ายมวยวัดกันที่ไม่เลิกซ้อม"},
   {n:"nar",t:"— จบ Quick Mode · ลองปั้นนักมวยคนอื่น หรือเล่น Story Mode เพื่อเนื้อเรื่องเต็ม —"}]};}
if(typeof EVENTS!=="undefined"){EVENTS.push(
 {id:"cas_mid",casual:true,pri:60,look:"train",bg:"gym",when:G=>casualOn(G)&&G.week>=26&&G.week<=30,steps:[{inject:G=>casualMidSteps(G)}]},
 {id:"cas_qual",casual:true,pri:80,look:"fight",bg:"hall",when:G=>casualOn(G)&&G.week>=41&&G.week<=44,steps:[{inject:G=>casualQualSteps(G)}]});
 for(const id of ["semi_result","champ_parade"]){const e=EVENTS.find(x=>x.id===id);if(e)e.casual=true;}}

/* ---- title menu: the 2.5D picker (v1.91.364, Man) ----
   three on stage at a time: the one in the middle in full colour, half-body, tilting with your finger; her neighbours as dark
   silhouettes behind her. Swipe, tap the arrows or the silhouettes, or use the arrow keys. Stats come from her real numbers. */
const QP_STATS=[["punch","หมัด"],["kick","เตะ"],["knee","เข่า"],["elbow","ศอก"],["clinch","คลินช์"],["speed","ความเร็ว"]];
let QP_A=null;
function qpStats(){if(QP_A)return QP_A;try{const g=newGame({seed:1});casEnsure(g);QP_A=Object.fromEntries(CASUAL_IDS.map(id=>[id,{a:{...g.F[id].a},style:styleOf(g.F[id].a)}]));}catch(e){QP_A={};}return QP_A;}
const qpIdx=()=>((UI.casIdx|0)%CASUAL_IDS.length+CASUAL_IDS.length)%CASUAL_IDS.length;
const qpArt=id=>`${ASSET}${id==="prod_B"?"npc_baiyok_black":id}_fight_happy.webp`.replace("npc_baiyok_black_fight_happy","npc_baiyok_black_happy");
const QP_COL={kati:"#d9373b",mali:"#2f6fdc",rin:"#2f9a5a",ploy:"#7b3fbf",fah:"#c98d0e",pailin:"#3b2a6b",prod_B:"#1f1f24"};
/* Umamusume-style letter grades from the 1–20 stat */
const qpApt=r=>r>=1.3?"S":r>=1.17?"A":r>=1.06?"B":r>=.95?"C":r>=.85?"D":r>=.75?"E":"G";
const qpGrade=v=>v>=16?"S":v>=13.5?"A":v>=11?"B":v>=9?"C":v>=7?"D":v>=5?"E":"G";
/* v1.91.367 (Man): back to the cleaner card layout, in the game's own colours. The fighters sit on a carousel you drag with a finger:
   the one in the middle is in colour, the next ones wait as silhouettes; while you drag, the info card folds down and pops back
   up for the new fighter. The arrows are plain ‹ › glyphs. Full-length figures, nothing faded. */
const QP_GAP=44; /* % of the stage width between neighbours */
function qpFigV(e){const d=Math.min(1,Math.abs(e)),o=Math.max(0,1-Math.max(0,Math.abs(e)-1));
  return {left:(50+e*QP_GAP).toFixed(2)+"%",transform:`translateX(-50%) scale(${(1-.24*d).toFixed(3)})`,filter:`brightness(${(1-d).toFixed(3)})${d>.5?" drop-shadow(0 0 1px #d9c8ff) drop-shadow(0 0 6px #9b62e099)":""}`,opacity:(o*(d>.5?.85:1)).toFixed(2),zIndex:String(3-Math.round(d*2))};}
function qpFig(k,e){const v=qpFigV(e);return `left:${v.left};transform:${v.transform};filter:${v.filter};opacity:${v.opacity};z-index:${v.zIndex}`;}
function casualHTML(){const sv=casualSave(),n=CASUAL_IDS.length,i=qpIdx(),id=CASUAL_IDS[i],S=qpStats()[id]||{a:{}},col=QP_COL[id]||"#d9373b",pop=UI.casPop;UI.casPop=false;
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ เล่นต่อ · ${esc(casName(sv,sv.casual.pick))} · สัปดาห์ ${Math.min(sv.week,52)}${sv.ended?" · จบแล้ว":""}</button>`:"";
  const vals=Object.values(S.a),avg=vals.length?vals.reduce((x,y)=>x+y,0)/vals.length:1;
  const bars=QP_STATS.map(([k,t])=>{const r=(S.a[k]||0)/avg,g=qpApt(r);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,Math.max(.08,(r-.55)/.9))*100)}%"></u></i></div>`;}).join("");
  const figs=[-2,-1,0,1,2].map(s=>{const x=CASUAL_IDS[((i+s)%n+n)%n];return `<div class="qp-fig" data-s="${s}" style="${qpFig(x,s)}"><img src="${qpArt(x)}" alt="${s?"":esc(qpName(x))}" draggable="false"></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="กลับ">‹</button><div class="qp-title"><b>Quick Mode</b><small>เลือกนักมวย · 1 ปี 1 เข็มขัด</small></div></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage"><div class="qp-floor"></div>${figs}
    <button class="qp-arr l" data-act="qprev" aria-label="คนก่อนหน้า">‹</button><button class="qp-arr r" data-act="qnext" aria-label="คนถัดไป">›</button>
   </div>
   <div class="qp-card ${pop?"pop":""}">
    <div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(qpName(id))}</b></div>
    <div class="qp-camp"><b>${QP_CAMP[id].n}</b><span>${QP_CAMP[id].at} · ${QP_WEALTH[QP_CAMP[id].w]}</span><em>${QP_CAMP[id].edge}</em></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    <div class="qp-apt">ความถนัด</div><div class="qp-bars">${bars}</div>
    <div class="qp-thumbs" role="tablist" aria-label="นักมวย">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${esc(qpName(x))}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    <button class="qp-go" data-act="casualgo" data-v="${id}">ปั้น${esc(qpName(id))} ▸</button>
    ${sv&&sv.casual?`<p class="qp-note">เริ่มใหม่จะเขียนทับเกม Quick Mode เดิม</p>`:""}
   </div></div>`;}
/* the carousel: p is how far you've dragged, in fighters (−1 = one to the left). Figures follow the finger; on release they glide to
   the nearest fighter, and only then the screen re-renders with her in the middle (same positions, so nothing jumps) */
function qpLay(p,glide){const st=document.getElementById("qpStage");if(!st)return;const q=st.closest(".qp");
  st.querySelectorAll(".qp-fig").forEach(el=>{const s=+el.dataset.s;el.style.transition=glide?"left .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1),filter .28s,opacity .28s":"none";Object.assign(el.style,qpFigV(s+p));});
  if(q){q.style.setProperty("--dx",p.toFixed(3));q.classList.toggle("qp-drag",Math.abs(p)>.04);}}
function qpGo(t){/* t=+1: the one on the left comes in (previous) · t=−1: the next one */
  if(qpGo.busy)return;qpGo.busy=1;const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{AU.sfx("ui");}catch(e){}const done=()=>{qpGo.busy=0;UI.casIdx=qpIdx()-t;UI.casPop=true;render();};
  if(rm){done();return;}qpLay(t,true);setTimeout(done,290);}
function qpMove(d){qpGo(-d);}
if(typeof document!=="undefined"&&!window.__qpWired2){window.__qpWired2=1;let sx=null,sy=0,p=0,on=false,w=1;
  const st=()=>document.getElementById("qpStage");
  document.addEventListener("pointerdown",e=>{const el=st();if(!el||!el.contains(e.target)||e.target.closest(".qp-arr")||qpGo.busy){sx=null;return;}sx=e.clientX;sy=e.clientY;p=0;on=false;w=el.getBoundingClientRect().width*QP_GAP/100;},{passive:true});
  document.addEventListener("pointermove",e=>{if(sx==null)return;const dx=e.clientX-sx;if(!on){if(Math.abs(dx)<8)return;if(Math.abs(e.clientY-sy)>Math.abs(dx)){sx=null;return;}on=true;}
    p=Math.max(-1,Math.min(1,dx/w));qpLay(p,false);},{passive:true});
  const end=()=>{if(sx==null)return;sx=null;if(!on)return;on=false;window.__qpSwiped=Date.now();const t=p<=-.22?-1:p>=.22?1:0;if(t)qpGo(t);else qpLay(0,true);};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
  document.addEventListener("keydown",e=>{if(!(UI.modal&&UI.modal.type==="casual"))return;if(e.key==="ArrowLeft")qpGo(1);else if(e.key==="ArrowRight")qpGo(-1);});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(-1);},
 casualpick:d=>{const k=CASUAL_IDS.indexOf(d.v);if(k===qpIdx())return;UI.casIdx=k;UI.casPop=true;try{AU.sfx("ui");}catch(e){}render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=(sv&&sv.player&&sv.player.name)||(gender==="m"?"ต้น":"ดาว");
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:"gymdusk",look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("เซฟนี้เปิดกับเวอร์ชันนี้ไม่ได้ ข้อมูลยังอยู่ครบ ไม่ถูกลบ");return;}
  G=s;UI.slot=CASUAL_SLOT;UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});
