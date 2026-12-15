/* v1.91.472 (Man): "รุ่นน้อง + หัวหน้าทีม" — light, look-in-now-and-then
   - rookies live at the main camp, train and fight on their own, get offers from other camps, and may leave
   - each main fighter can coach rookies once she holds a coaching licence (levels 1-5 = 1-5 rookies); the exam costs money
   - coaching costs the coach some fatigue every week; a good coach makes a rookie grow faster and stay loyal
   - the player only picks who coaches whom (and sits the exams); everything else runs by itself
   Rookies come from: a branch fighter who wins a provincial title, and kids who walk in once the camp is known. */

const RK_LIC=[{fee:50000,lv:15},{fee:120000,lv:20},{fee:250000,lv:25},{fee:400000,lv:30},{fee:600000,lv:35,title:1}];
const RK_FAT=[0,4,3.5,3,2.5,2];          /* coach fatigue per rookie per week, by licence level */
const RK_WAGE=1500,RK_GAP=3;             /* weekly wage · a bout every 3 weeks */
const rkS=G=>G.rk||(G.rk={list:[],seq:0});
const rkList=G=>rkS(G).list;
const rkCap=G=>3+((G.fac&&G.fac.dorm)||0)*2;
const rkOn=G=>typeof brShow==="function"&&brShow(G);
const rkLic=f=>(f&&f.ml)||0;
const rkLoad=(G,fid)=>rkList(G).filter(k=>k.mentor===fid).length;
const rkName=k=>typeof rgNm==="function"?rgNm(k,k.home):"";
const rkTitled=(G,f)=>(G.honors||[]).some(h=>h.id===f.id);
const rkRnd=n=>Math.floor(Math.random()*n);
function rkNew(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov);const k={id:"rk"+(++S.seq),f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{}),
  sk:Math.round(Math.min(9,sk)*10)/10,w:0,l:0,form:[],mentor:null,loy:55,wage:RK_WAGE,joined:gameWeek(G),from:from||"walk",last:gameWeek(G)};S.list.push(k);return k;}
const RK_STY={punch:"สายหมัด",kick:"สายเตะ",knee:"สายเข่า",elbow:"สายศอก"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}

/* ---------- the week ---------- */
function rkWeekly(G){if(!rkOn(G))return;const S=rkS(G),now=gameWeek(G);if(S.wk===now)return;S.wk=now;
  for(const k of rkList(G).slice()){const m=k.mentor&&G.F[k.mentor];
    if(k.mentor&&(!m||m.camp!=="player"||rkLoad(G,k.mentor)>rkLic(m)))k.mentor=null;
    G.cash-=k.wage;
    /* growth: a coach doubles it and more with a higher licence and a stronger coach */
    const L=m?rkLic(m):0,g=m?.05+.012*L+.02*Math.min(1.5,ovr(m.a)/20):.025;k.sk=Math.min(9,Math.round((k.sk+g*(1-k.sk/10.5))*1000)/1000);
    if(m){k.sty=rkSty(m);m.fatigue=Math.min(100,(m.fatigue||0)+RK_FAT[L]);}
    /* loyalty drifts toward how life at the camp feels: a coach, recent wins, a fair wage */
    {const f5=k.form||[],wr=f5.length?f5.filter(x=>x==="W").length/f5.length:.5,tgt=(m?50+L*3:15)+(wr-.5)*40+(k.wage-RK_WAGE)/100;k.loy=Math.max(0,Math.min(100,k.loy+(tgt-k.loy)*.12));}
    if(now-(k.last||0)>=RK_GAP)rkFight(G,k);
    if(k.loy<=8){rkLeave(G,k,"quit");continue;}
    if((k.sk>=4||k.w>=5)&&(!k.offerAt||now-k.offerAt>=12)&&!(G.pops||[]).some(q=>q.rid===k.id)&&Math.random()<.06)rkOffer(G,k);}
  rkWalkIn(G);}
function rkFight(G,k){const now=gameWeek(G);k.last=now;const opp=2.6+Math.min(4,k.w*.12)+Math.min(1.5,(G.season||1)*.08)+Math.random()*1.6,p=1/(1+Math.exp(-(k.sk-opp)/.9)),won=Math.random()<p;
  k.form=[...(k.form||[]),won?"W":"L"].slice(-5);const nm=rkName(k),oc=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)];G.log=G.log||[];
  if(won){k.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(k.sk*600);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`รุ่นน้อง ${nm} ชนะนักมวยค่าย${oc} · ค่าย +${fmt(pay)}`);}
  else{k.l++;k.loy=Math.max(0,k.loy-2);if(k.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;G.log.push(`รุ่นน้อง ${nm} แพ้นักมวยค่าย${oc}`);}}
const RK_OPP_CAMP=["ส.เพชรดี","ลูกแม่ปิง","ศิษย์ดอยคำ","ช.ชัยวัฒน์","พ.พงษ์ไทย","ว.วัดเหนือ","เกียรติสยาม","แสงทองยิม","ต.ประเสริฐ","ศิษย์ครูหน่อง"];
function rkLeave(G,k,why,fee){const S=rkS(G);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:rkName(k),w:gameWeek(G),why});
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:rkName(k),coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+k.sk*9000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`รุ่นน้อง ${rkName(k)} ปฏิเสธข้อเสนอจากค่าย${camp} · ${k.mentor&&G.F[k.mentor]?`อยากอยู่กับ${G.F[k.mentor].name}ต่อ`:"อยากอยู่ค่ายนี้ต่อ"}`);k.loy=Math.min(100,k.loy+5);return;}
  (G.pops=G.pops||[]).push({id:"rk_offer",k:"rk_offer",rid:k.id,camp,fee});}

/* a kid walks in (the camp is known now) — about once every two months, if there is a bed */
function rkWalkIn(G){const S=rkS(G),now=gameWeek(G);if(rkList(G).length>=rkCap(G)||now-(S.walk||0)<8||Math.random()>.2)return;
  if((G.pops||[]).some(q=>q.k==="rk_walk"))return;S.walk=now;(G.pops=G.pops||[]).push({id:"rk_walk",k:"rk_walk",sk:1.5+Math.random()*1.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}

/* a branch fighter who just won a provincial title asks to train at the main camp */
{const t0=typeof brTitle==="function"?brTitle:null;if(t0){brTitle=function(G,B){const n=(B.titles||[]).length;t0(G,B);if((B.titles||[]).length>n){const F=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
  if(F&&!F.kid2)(G.pops=G.pops||[]).push({id:"rk_up",k:"rk_up",r:B.r,fid:B.fighters.indexOf(F)});}};}}

/* ---------- the cards ---------- */
if(typeof POP_DYN!=="undefined"){
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ค่าย${q.camp}ขอซื้อตัว${rkName(k)}`,d:`ค่าย${q.camp}เสนอค่าตัว ${fmt(q.fee)} ให้ค่ายเรา · ${rkName(k)}ยังลังเล${m?` · ครูพี่เลี้ยงคือ${m.name}`:" · ยังไม่มีครูพี่เลี้ยง"}`,
   ch:[[`ปล่อยไป (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}ย้ายไปค่าย${q.camp} · ค่าย +${fmt(q.fee)}`;}],
    ["ขึ้นค่าจ้าง ฿1,000/สัปดาห์",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}ตกลงอยู่ต่อ · ค่าจ้างใหม่ ${fmt(k.wage)}/สัปดาห์`;}],
    [m?`ให้${m.name}คุยด้วย`:"คุยเอง",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}นั่งคุยกับ${rkName(k)}ครึ่งชั่วโมง เธอตัดสินใจอยู่ต่อ`:`${rkName(k)}ตัดสินใจอยู่ต่อ`;}
      rkLeave(G,k,"left");return `${rkName(k)}เลือกไปค่าย${q.camp} โดยไม่ได้ค่าตัว`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}ลาออก`,d:`${q.n}เก็บกระเป๋าออกจากค่ายตอนเช้ามืด ทิ้งโน้ตไว้ว่า "หนูไม่ได้เก่งขึ้นเลยที่นี่"${q.coach?` · ${q.coach}เงียบไปทั้งวัน`:""}`,res:"ดูแลรุ่นน้องคนที่เหลือให้ดี · มีครูพี่เลี้ยงและชนะบ้าง เธอจะอยากอยู่"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=rkName({f:q.f,k:q.kk,p:q.p,home:"chiangmai"});
  return {ic:"🌱",t:"เด็กมาขอเป็นรุ่นน้อง",d:`${nm} อายุสิบเจ็ด ยืนรอหน้าค่ายตั้งแต่เช้า ขอซ้อมกับค่ายศิริชัย · ค่าจ้าง ${fmt(RK_WAGE)}/สัปดาห์`,
   ch:[["รับไว้",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangmai"});return `${rkName(k)}เข้าค่ายแล้ว · เลือกครูพี่เลี้ยงได้ที่ ค่าย ▸ สาขา`;}],["ไม่รับ",()=>"เด็กไหว้แล้วเดินกลับไป"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}ขอมาซ้อมที่ค่ายหลัก`,d:`แชมป์จังหวัดคนใหม่จากสาขา${RG[q.r].name} อยากมาซ้อมกับพี่ ๆ ที่ค่ายศิริชัย${rkList(G).length>=rkCap(G)?" · แต่หอพักค่ายหลักเต็ม":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"หอพักเต็ม ให้อยู่สาขาก่อน":"รับมาค่ายหลัก",G=>{if(rkList(G).length>=rkCap(G))return `${nm}อยู่สาขาต่อ`;B.fighters.splice(q.fid,1);const k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;k.w=F.w||0;k.l=F.l||0;return `${nm}ย้ายมาค่ายหลักแล้ว · เลือกครูพี่เลี้ยงได้ที่ ค่าย ▸ สาขา`;}],
    ["ให้อยู่สาขาต่อ",()=>`${nm}อยู่สาขาต่อ เป็นหน้าเป็นตาให้สาขา`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "ใบอนุญาตสูงสุดแล้ว";const R=RK_LIC[L];if(f.lvl<R.lv)return `ต้อง Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "ต้องเคยได้แชมป์";if(G.cash<R.fee)return "เงินไม่พอ";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ห้องสอบใบอนุญาตครูฝึกมวยไทย ระดับ ${L} · กรรมการสามคนนั่งหลังโต๊ะยาว`},{n:"coach",t:L===1?`${f.name} สอนคนอื่นไม่เหมือนชกเองนะ ต้องดูให้ออกว่าเด็กแต่ละคนกลัวอะไร`:`ระดับ ${L} แล้ว…ครูแดงเองยังสอบไม่ถึงตรงนี้เลย`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}สอบผ่าน · ใบอนุญาตครูฝึกระดับ ${L} · ดูแลรุ่นน้องได้ ${L} คน`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["ไม่คิดว่าจะได้เป็นครูใครเร็วขนาดนี้…ต้องเรียกตัวเองว่าพี่แล้วสินะ","สองคน…ต้องจำให้ได้ว่าใครชอบให้ชมใครชอบให้ดุ","สามคนแล้ว รุ่นน้องเริ่มเรียกว่าครูแทนพี่แล้วล่ะ","สี่คน…บางทีสอนแล้วก็เห็นตัวเองตอนเด็ก ๆ","ระดับสูงสุดแล้ว วันหนึ่งรุ่นน้องพวกนี้จะชนะเราให้ได้"];

/* ---------- the card on Camp ▸ Branch ---------- */
function rkHTML(){if(!rkOn(G))return "";const L=rkList(G),cap=rkCap(G),R=roster(G),pick=UI.rkPick;
  const coaches=R.filter(f=>rkLic(f)>0);
  const row=k=>{const m=k.mentor&&G.F[k.mentor],f5=(k.form||[]).slice(-5),up=f5.filter(x=>x==="W").length>=3,dn=f5.slice(-3).join("")==="LLL",loy=k.loy>=70?"สูง":k.loy>=35?"กลาง ๆ":"ต่ำ";
    return `<div class="item nw rkrow"><div><div class="t">${esc(rkName(k))} ${dn?`<span class="pill sm red">⚠ แพ้ 3 ติด</span>`:up?`<span class="pill sm gold">ฟอร์มดี</span>`:""}</div>
     <div class="meta">ฝีมือ ${k.sk.toFixed(1)} · ${k.w}-${k.l} · ${f5.map(x=>x==="W"?'<b class="pos">▲</b>':'<b class="neg">▼</b>').join("")||"ยังไม่เคยชก"} · ภักดี ${loy}${k.sty?` · ${RK_STY[k.sty]}`:""}</div>
     <div class="meta">ครูพี่เลี้ยง: ${m?`<b>${esc(m.name)}</b>`:`<span class="goldt">ยังไม่มี</span>`}</div></div>
     <div class="brbtns"><button class="btn sm ${m?"":"gold"}" data-act="rkpick" data-v="${k.id}">${m?"เปลี่ยนครู":"เลือกครู"}</button></div></div>
     ${pick===k.id?`<div class="brcand">${coaches.length?coaches.map(f=>{const ld=rkLoad(G,f.id),full=ld>=rkLic(f)&&k.mentor!==f.id;return `<button class="btn sm ${k.mentor===f.id?"done":""}" data-act="rkset" data-v="${k.id}" data-k="${f.id}" ${full?"disabled":""}>${esc(f.name)} ${ld}/${rkLic(f)}</button>`;}).join(" "):`<p class="meta">ยังไม่มีใครมีใบอนุญาตครูฝึก · สอบได้ด้านล่าง</p>`}${m?` <button class="btn sm ghost" data-act="rkset" data-v="${k.id}" data-k="">ไม่มีครู</button>`:""} <button class="btn sm ghost" data-act="rkrel" data-v="${k.id}">ให้ออก</button></div>`:""}`;};
  const lic=f=>{const Lv=rkLic(f),why=rkExamOk(G,f),nx=RK_LIC[Lv];return `<div class="kv-row"><span>${esc(f.name)} · ${Lv?`ใบอนุญาตระดับ ${Lv} · ดูแล ${rkLoad(G,f.id)}/${Lv} · ล้า +${RK_FAT[Lv]}/คน/สัปดาห์`:"ยังไม่มีใบอนุญาต"}</span>${nx?`<button class="btn sm ${why?"":"gold"}" data-act="rkexam" data-v="${f.id}" ${why?"disabled":""}>${why||`สอบระดับ ${Lv+1} ${fmt(nx.fee)}`}</button>`:""}</div>`;};
  return `<section class="px card rkpage"><h3>🥊 รุ่นน้อง ${L.length}/${cap}</h3>
   <p class="meta">รุ่นน้องซ้อมและไปชกเอง ทุก ${RK_GAP} สัปดาห์ · ค่าจ้างคนละ ${fmt(RK_WAGE)}/สัปดาห์ · มีครูพี่เลี้ยงแล้วเก่งเร็วขึ้นและอยากอยู่ค่ายนาน · ไม่มีครู ชนะน้อย ภักดีลดลงจนอาจลาออก · ค่ายอื่นอาจมาขอซื้อตัว</p>
   ${L.length?L.map(row).join(""):`<p class="meta center">ยังไม่มีรุ่นน้อง · แชมป์จังหวัดจากสาขาจะขอมาซ้อมที่นี่ และบางครั้งมีเด็กมาขอเป็นรุ่นน้องเอง</p>`}
   <details class="rklic"${UI.rkLicOpen?" open":""}><summary>ใบอนุญาตครูฝึก (สอบได้ 5 ระดับ · ระดับ = จำนวนรุ่นน้องที่ดูแลได้)</summary>${R.map(lic).join("")}</details></section>`;}
{const h0=typeof brHTML==="function"?brHTML:null;if(h0)brHTML=function(){return rkHTML()+h0();};}

if(typeof ACT!=="undefined")Object.assign(ACT,{
 rkpick:d=>{UI.rkPick=UI.rkPick===d.v?null:d.v;render();},
 rkset:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;if(d.k){const f=G.F[d.k];if(!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;k.sty=rkSty(f);toast(`${f.name}เป็นครูพี่เลี้ยงของ${rkName(k)}แล้ว`);}else k.mentor=null;UI.rkPick=null;save();render();},
 rkrel:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;rkLeave(G,k,"released");UI.rkPick=null;toast(`${rkName(k)}ออกจากค่ายแล้ว`);save();render();},
 rkexam:d=>{UI.rkLicOpen=1;if(!rkExam(G,d.v,()=>render()))toast(rkExamOk(G,G.F[d.v])||"สอบไม่ได้");}});

if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
