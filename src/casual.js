/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah"];
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"หมัดไว ความเร็วสูง ใจสู้ไม่ถอย",mali:"เตะสวย ฟุตเวิร์กดี อึดไม่หมดแรง",rin:"วางแผน สวนกลับ การ์ดแน่น",ploy:"เข่าหนัก ปล้ำคอเก่ง ทนทุกหมัด",fah:"ศอกดุ หมัดหนัก ยิ่งเจ็บยิ่งแรง"}; /* v1.91.364: matched to their real stats */
const casualOn=G=>!!(G&&G.casual);
const casualSave=()=>{try{return loadSlot(CASUAL_SLOT);}catch(e){return null;}};
function casScale(f,target){const o=ovr(f.a);if(!o)return;const k=target/o;for(const [a] of ATTRS)f.a[a]=clamp(f.a[a]*k,1,20);}
function casualSetup(G,pick){const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2);
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;casScale(me,8.4);me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now()};G.cash=80000;G.debt=30000;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={kati:"ปีนี้หนูจะพิสูจน์ให้คุณปู่เห็นว่าค่ายนี้ยังไม่ตาย ฝากตัวด้วยนะคะ ผู้จัดการ!",
 mali:"มะลิมาจากไชยา ตั้งใจส่งเงินกลับไปให้แม่ด้วย~ ปีนี้ขอเข็มขัดสักเส้นนะคะ!",
 rin:"ฉันคำนวณแล้วค่ะ หนึ่งปีพอสำหรับแชมป์จังหวัด ถ้าผู้จัดการทำตามตารางของฉัน …ล้อเล่นค่ะ เราวางแผนด้วยกันนะคะ",
 ploy:"พี่เคยชกให้ค่ายใหญ่มาแล้ว ปีนี้อยากรู้ว่าค่ายเล็ก ๆ จะพาพี่ไปได้ไกลแค่ไหน",
 fah:"ค่ายเล็กไปหน่อยนะ …แต่ไม่เป็นไร! ปีนี้ฟ้าจะทำให้ทั้งจังหวัดรู้จักค่ายนี้เอง!"};
const CAS_MID={kati:"ครึ่งทางแล้วนะคะ ขาหนูยังไหว ใจหนูยิ่งไหวกว่า!",
 mali:"ครึ่งปีแล้วเหรอคะ~ มะลิยังกินขนมครกไม่ครบทุกร้านในตำบลเลย",
 rin:"ตามแผนเราช้าไปสองสัปดาห์ค่ะ …แต่กล้ามเนื้อมาเร็วกว่าแผน ถือว่าเสมอกัน",
 ploy:"ครึ่งทางแล้ว พี่เริ่มชอบค่ายนี้ขึ้นมาบ้างแล้ว …อย่าบอกใครนะ",
 fah:"ครึ่งปีแล้ว! ครึ่งหลังฟ้าจะไม่ยอมแพ้ใครอีกแล้ว!"};
const CAS_WIN={kati:"ปีเดียวจริง ๆ ด้วย… คุณปู่คะ หนูกับผู้จัดการทำได้แล้ว!",
 mali:"แม่~ มะลิได้เข็มขัดแล้ว! เงินรางวัลส่งกลับบ้านครึ่งนึง อีกครึ่งเลี้ยงขนมครกทั้งค่าย~",
 rin:"สถิติปีนี้ฉันจะเก็บไว้ทั้งเล่ม …หน้าแรกเขียนว่า 'ผู้จัดการ' ค่ะ",
 ploy:"ปีเดียวพาพี่ขึ้นแชมป์ได้ ผู้จัดการไม่ธรรมดาเลยนะ",
 fah:"บอกแล้วไง ฟ้าแข็งแกร่งที่สุด! …แต่ก็เพราะผู้จัดการด้วยแหละ นิดนึง"};
const CAS_LOSE={kati:"ปีนี้ยังไม่ใช่ปีของเรา แต่หนูจะไม่เลิกชกค่ะ ปีหน้าเอาใหม่!",
 mali:"เสียดายจัง~ แต่ปีนี้มะลิสนุกมากเลยนะคะ ขอบคุณผู้จัดการค่ะ",
 rin:"ข้อมูลปีนี้ครบแล้วค่ะ ถ้ามีปีหน้า ฉันรู้แล้วว่าต้องแก้ตรงไหน",
 ploy:"แพ้ก็คือแพ้ …แต่พี่ไม่เสียใจที่มาค่ายนี้",
 fah:"ฟ้าไม่ได้ร้องนะ! …แค่ฝุ่นเข้าตา ปีหน้าฟ้าเอาคืนแน่!"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>casName(G,id));return [
 {n:"nar",bg:"gymdusk",t:`Quick Mode: หนึ่งปี หนึ่งนักมวย หนึ่งเป้าหมาย คือเข็มขัดแชมป์จังหวัด · เซฟแยกจาก Story Mode`},
 {n:"nar",t:`ค่ายมวยศิริชัยที่ปู่ชัยฝากไว้ ปีนี้มีนักมวยอยู่คนเดียว คือ${casName(G,p)}`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"เป้าหมายมีอย่างเดียว ชิงแชมป์จังหวัดสัปดาห์ที่ 49 ระหว่างทางต้องผ่านรอบตำบล รอบอำเภอ แล้วก็รอบรองชิง"},
 {n:"coach",t:R.length?`คู่แข่งในรุ่นเดียวกันที่ต้องระวังคือ ${R.join(" กับ ")} ทั้งคู่อยู่ค่ายพยัคฆ์ทอง`:"คู่แข่งปีนี้ไม่ธรรมดา ซ้อมให้หนัก"},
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
function qpStats(){if(QP_A)return QP_A;try{const g=newGame({seed:1});QP_A=Object.fromEntries(CASUAL_IDS.map(id=>[id,{a:{...g.F[id].a},style:styleOf(g.F[id].a)}]));}catch(e){QP_A={};}return QP_A;}
const qpIdx=()=>((UI.casIdx|0)%CASUAL_IDS.length+CASUAL_IDS.length)%CASUAL_IDS.length;
const qpArt=id=>`${ASSET}${id}_fight_happy.webp`;
const QP_COL={kati:"#d9373b",mali:"#2f6fdc",rin:"#2f9a5a",ploy:"#7b3fbf",fah:"#c98d0e"};
/* Umamusume-style letter grades from the 1–20 stat */
const qpGrade=v=>v>=16?"S":v>=13.5?"A":v>=11?"B":v>=9?"C":v>=7?"D":v>=5?"E":"G";
function casualHTML(){const sv=casualSave(),n=CASUAL_IDS.length,i=qpIdx(),id=CASUAL_IDS[i],L=CASUAL_IDS[(i+n-1)%n],R=CASUAL_IDS[(i+1)%n],S=qpStats()[id]||{a:{}},dir=UI.casDir||"",col=QP_COL[id]||"#d9373b";UI.casDir="";
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ เล่นต่อ · ${esc(casName(sv,sv.casual.pick))} · สัปดาห์ ${Math.min(sv.week,52)}${sv.ended?" · จบแล้ว":""}</button>`:"";
  const bars=QP_STATS.map(([k,t])=>{const v=S.a[k]||0,g=qpGrade(v);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,v/18)*100)}%"></u></i></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="กลับ">‹</button><div class="qp-title"><b>Quick Mode</b><small>เลือกนักมวย · 1 ปี 1 เข็มขัด</small></div></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage">
    <button class="qp-side l" data-act="qprev" aria-label="คนก่อนหน้า" tabindex="-1"><img src="${qpArt(L)}" alt="" draggable="false"></button>
    <button class="qp-side r" data-act="qnext" aria-label="คนถัดไป" tabindex="-1"><img src="${qpArt(R)}" alt="" draggable="false"></button>
    <div class="qp-main ${dir}"><div class="qp-floor"></div><img src="${qpArt(id)}" alt="${esc(CANON[id].name)}" draggable="false"></div>
    <div class="qp-dust" aria-hidden="true">${Array.from({length:12},(_,k)=>`<i style="--k:${k}"></i>`).join("")}</div>
    <button class="qp-arr l" data-act="qprev" aria-label="คนก่อนหน้า"><span>‹</span></button><button class="qp-arr r" data-act="qnext" aria-label="คนถัดไป"><span>›</span></button>
   </div>
   <div class="qp-card">
    <div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(CANON[id].name)}</b></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    <div class="qp-bars">${bars}</div>
    <div class="qp-thumbs" role="tablist" aria-label="นักมวย">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${esc(CANON[x].name)}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    <button class="qp-go" data-act="casualgo" data-v="${id}">ปั้น${esc(CANON[id].name)} ▸</button>
    ${sv&&sv.casual?`<p class="qp-note">เริ่มใหม่จะเขียนทับเกม Quick Mode เดิม</p>`:""}
   </div></div>`;}
function qpMove(d){UI.casIdx=qpIdx()+d;UI.casDir=d<0?"from-l":"from-r";try{AU.sfx("ui");}catch(e){}render();}
/* tilt + parallax follow the finger or mouse; a swipe changes fighter */
if(typeof document!=="undefined"&&!window.__qpWired){window.__qpWired=1;let sx=null,sy=0;
  const st=()=>document.getElementById("qpStage");
  document.addEventListener("pointermove",e=>{const el=st();if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    const q=el.closest(".qp");if(q){q.style.setProperty("--tx",x.toFixed(3));q.style.setProperty("--ty",y.toFixed(3));}},{passive:true});
  document.addEventListener("pointerdown",e=>{const el=st();sx=el&&el.contains(e.target)?e.clientX:null;sy=e.clientY;},{passive:true});
  document.addEventListener("pointerup",e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.clientY-sy)){e.preventDefault&&e.preventDefault();qpMove(dx<0?1:-1);window.__qpSwiped=Date.now();}});
  document.addEventListener("keydown",e=>{if(!(UI.modal&&UI.modal.type==="casual"))return;if(e.key==="ArrowLeft")qpMove(-1);else if(e.key==="ArrowRight")qpMove(1);});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpMove(-1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpMove(1);},
 casualpick:d=>{UI.casIdx=CASUAL_IDS.indexOf(d.v);render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=(sv&&sv.player&&sv.player.name)||(gender==="m"?"ต้น":"ดาว");
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:"gymdusk",look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("เซฟนี้เปิดกับเวอร์ชันนี้ไม่ได้ ข้อมูลยังอยู่ครบ ไม่ถูกลบ");return;}
  G=s;UI.slot=CASUAL_SLOT;UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});
