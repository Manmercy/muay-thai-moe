/* ================= v1.91.498 (Man 16 ธ.ค.): camp growth — one ladder for camp level, activities, upgrades, fame, events and the wider world =================
   Plan: project doc claude/camp-growth-system.md
   - beauty (cleaning / repairs) now matters: Lv.4/5 need 6/8, visitors read it, and it slips by 1 after 6 weeks without care
   - five camp activities grow with the camp level (three named tiers each)
   - the camp-path page shows what the next level needs and what it opens */

/* ---- beauty: slips slowly without care ---- */
const BEAUTY_SLIP_WK=6;
function beautyWeek(G){if(!G||G.casual||!G.camp)return;const now=gameWeek(G),b=G.camp.beauty||0;
  if(G.camp.bPrev==null||b>G.camp.bPrev||G.camp.bAbs==null){G.camp.bAbs=now;G.camp.bPrev=b;return;}
  if(b>0&&now-G.camp.bAbs>=BEAUTY_SLIP_WK){G.camp.beauty=b-1;G.camp.bAbs=now;G.log.push(`ค่ายเริ่มโทรมลงนิดหน่อย ความสวยงาม ${b-1}/10 · ชวนกันซ่อมแซมค่ายเพื่อให้กลับมาสวย`);}
  G.camp.bPrev=G.camp.beauty||0;}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{beautyWeek(G);}catch(e){console.error(e);}return r;};}
/* visitors (tourists, media, ticket buyers) pay more at a beautiful camp: ×0.8 at 0 → ×1.2 at 10 */
const beautyMul=G=>.8+clamp((G.camp&&G.camp.beauty)||0,0,10)*.04;

/* ---- activities grow with the camp ---- */
const ACT_TIERS={
  tourist:{lv:[1,3,4],n:["รับนักท่องเที่ยวมาเรียนมวย","รับกรุ๊ปทัวร์มาเรียนมวย","คอร์สมวยไทยสองสัปดาห์"],
    d:["ได้ ฿3,500 · ล้า +7","ได้ ~฿5,500 ตามความสวยงามของค่าย · ชื่อเสียง +0.3 · ล้า +7","ได้ ~฿8,500 ตามความสวยงามของค่าย · ชื่อเสียง +0.6 · ล้า +8"],
    fx:[null,G=>{const c=Math.round(2000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.3;return `กรุ๊ปทัวร์ติดใจ ได้เพิ่ม ฿${c.toLocaleString()} · รีวิวดี ชื่อเสียง +0.3`;},
        G=>{const c=Math.round(5000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.6;roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+1,0,100));return `นักเรียนคอร์สสองสัปดาห์ไหว้ลาทั้งน้ำตา ได้เพิ่ม ฿${c.toLocaleString()} · ชื่อเสียง +0.6`;}]},
  fightnight:{lv:[1,3,5],n:["จัดไฟต์ไนท์ในค่าย ขายตั๋ว","ไฟต์ไนท์ขายตั๋วเต็มลาน","ศิริชัยไฟต์ไนท์"],
    d:["ได้ ฿4,000 · ชื่อเสียง +1 · ล้า +6","ได้ ~฿7,000 ตามชื่อเสียงและความสวยงาม · ชื่อเสียง +1.5 · ล้า +6","งานใหญ่ประจำเดือน · ได้ ~฿10,000 · ชื่อเสียง +2.5 · กำลังใจทุกคน +6 · ล้า +7"],
    fx:[null,G=>{const c=Math.round(3000*beautyMul(G)*(1+Math.min(G.rep,80)/200)/100)*100;G.cash+=c;G.rep+=.5;return `คนดูยืนล้นลาน ได้เพิ่ม ฿${c.toLocaleString()} · ชื่อเสียง +0.5`;},
        G=>{const now=gameWeek(G);if(G.sfnAbs!=null&&now-G.sfnAbs<4){const c=Math.round(3000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.5;return `เดือนนี้จัดงานใหญ่ไปแล้ว จัดรอบเล็กได้เพิ่ม ฿${c.toLocaleString()} · งานใหญ่ครั้งหน้าอีก ${4-(now-G.sfnAbs)} สัปดาห์`;}
          G.sfnAbs=now;const c=Math.round(6000*beautyMul(G)*(1+Math.min(G.rep,90)/300)/100)*100;G.cash+=c;G.rep+=1.5;roster(G).forEach(f=>{f.morale=clamp(f.morale+6,0,100);f.fatigue=clamp(f.fatigue+1,0,100);});G.sfnN=(G.sfnN||0)+1;
          return `ศิริชัยไฟต์ไนท์ครั้งที่ ${G.sfnN} สปอตไลท์เต็มเวที คนทั้งอำเภอมาดู ได้เพิ่ม ฿${c.toLocaleString()} · ชื่อเสียง +1.5 · กำลังใจทุกคน +6`;}]},
  clip:{lv:[1,2,4],n:["ถ่ายคลิปซ้อมลงโซเชียล","ถ่ายคลิปมุมกล้องโปร","ซีรีส์คลิปเบื้องหลังค่าย"],
    d:["ชื่อเสียง +0.9 · ล้า +3","ชื่อเสียง +1.2 · ล้า +3","ชื่อเสียง +1.6 · ขายของค่ายดีขึ้นสองสัปดาห์ · ล้า +3"],
    fx:[null,G=>{G.rep+=.3;return "มุมกล้องสวยขึ้น คนแชร์มากขึ้น ชื่อเสียง +0.3";},
        G=>{G.rep+=.7;if(typeof merchOf==="function"){merchOf(G).promo={live:1,until:gameWeek(G)+2};}return "ซีรีส์คลิปเบื้องหลังมีคนติดตาม ชื่อเสียง +0.7 · ร้านค่ายขายดีสองสัปดาห์";}]},
  kids:{lv:[1,3,5],n:["คลาสมวยเด็กเล็ก","คลาสมวยเด็กเต็มลาน","โรงเรียนมวยเด็กศิริชัย"],
    d:["ได้ ฿1,800 · ชื่อเสียง +0.4 · ล้า +3","ได้ ฿3,000 · ชื่อเสียง +0.5 · ล้า +3","ได้ ฿4,300 · ชื่อเสียง +0.7 · กำลังใจทุกคน +2 · ล้า +3"],
    fx:[null,G=>{G.cash+=1200;G.rep+=.1;return "ผู้ปกครองพาเด็กมาเพิ่ม ได้เพิ่ม ฿1,200";},
        G=>{G.cash+=2500;G.rep+=.3;roster(G).forEach(f=>f.morale=clamp(f.morale+2,0,100));return "เด็ก ๆ ไหว้ครูพร้อมกันทั้งลาน ได้เพิ่ม ฿2,500 · ทุกคนยิ้มตาม";}]},
  media:{lv:[1,4,5],n:["รับสื่อมาทำสกู๊ปค่าย","รับทีมสารคดีมาถ่ายค่าย","รายการทีวีระดับประเทศมาถ่ายทำ"],
    d:["ชื่อเสียง +2 · กำลังใจ +4","ชื่อเสียง ~+2.8 ตามความสวยงาม · กำลังใจ +4","ชื่อเสียง ~+3.6 ตามความสวยงาม · กำลังใจ +5"],
    fx:[null,G=>{const r=+(.8*beautyMul(G)).toFixed(1);G.rep+=r;return `ทีมสารคดีชมว่าค่ายสวย ชื่อเสียงเพิ่มอีก +${r}`;},
        G=>{const r=+(1.6*beautyMul(G)).toFixed(1);G.rep+=r;roster(G).forEach(f=>f.morale=clamp(f.morale+1,0,100));return `ออกทีวีทั้งประเทศ ชื่อเสียงเพิ่มอีก +${r}`;}]}};
const actTier=(G,k)=>{const T=ACT_TIERS[k];if(!T||!G)return 0;const lv=campLevel(G);let t=0;T.lv.forEach((L,i)=>{if(lv>=L)t=i;});return t;};
for(const [k,T] of Object.entries(ACT_TIERS)){const A=CAMP_ACTIONS[k];if(!A)continue;
  Object.defineProperty(A,"name",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0;return T.n[t]+(t?` (ขั้น ${t+1})`:"");},configurable:true});
  Object.defineProperty(A,"desc",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0,nx=T.lv[t+1];return T.d[t]+(nx?` · ค่าย Lv.${nx} ได้ขั้นถัดไป`:"");},configurable:true});}
{const _ca=doCampAction;doCampAction=function(G,k){const note=_ca.apply(this,arguments);if(note==null)return note;
  const T=ACT_TIERS[k],t=actTier(G,k);if(!T||!t||!T.fx[t])return note;let x="";try{x=T.fx[t](G)||"";}catch(e){console.error(e);}return x?`${note} · ${x}`:note;};}

/* ---- the camp path: what each level needs and opens ---- */
const CAMP_STAGE=[null,
  {area:"ตำบล",ev:"เพื่อนบ้าน ร้านค้า เด็ก ๆ แถวค่าย",world:"ไฟต์ระดับตำบล"},
  {area:"อำเภอ",ev:"ทีวีท้องถิ่น แฟนมวยขาประจำ คลิปไวรัล",world:"ไฟต์ระดับอำเภอ"},
  {area:"จังหวัด",ev:"ผู้ว่าฯ เยี่ยมค่าย สปอนเซอร์จังหวัด คู่แข่งมาดูงาน",world:"ศึกชิงแชมป์จังหวัด"},
  {area:"ดีเด่นประจำจังหวัด",ev:"แมวมองภาค ทีมสารคดี กรุ๊ปทัวร์ต่างชาติ",world:"เป็นที่รู้จักนอกจังหวัด"},
  {area:"ภาคเหนือ",ev:"โค้ชทีมชาติ ค่ายใหญ่จากกรุงเทพฯ นักข่าวต่างประเทศ",world:"พร้อมรับคำเชิญระดับภาค"}];
/* v1.91.498 (Man: "ตัวหนังสือเยอะ รกมาก"): progress bars and short chips instead of sentences; only the next level is open, the rest fold into one line each */
const gBar=(v,max)=>{const ok=v>=max;return `<span class="gbar ${ok?"ok":""}"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></span><b class="gnum ${ok?"ok":""}">${ok?"✓":`${Math.floor(v)}/${max}`}</b>`;};
const gChips=a=>a.length?`<div class="gchips">${a.map(x=>`<span class="gchip">${x}</span>`).join("")}</div>`:"";
function lvOpens(L){return [...Object.entries(ACT_TIERS).flatMap(([k,T])=>T.lv.map((x,i)=>i&&x===L?"🎯 "+T.n[i]:null).filter(Boolean)),
  ...Object.entries(CAMP_ACTIONS).filter(([k,a])=>a.clv===L).map(([k,a])=>"🎯 "+a.name),
  ...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>"🏗️ "+F.name),
  ...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>"👤 "+S.name),
  ...Object.entries(FAC_LV_GATE).flatMap(([k,g])=>g.filter(([f,n])=>n===L).map(([f])=>`🏗️ ${FACILITIES[k].name} ${f+1}+`)),
  ...(SPB_SLOTS[L]>SPB_SLOTS[L-1]?[`🤝 สปอนเซอร์ ${SPB_SLOTS[L]} ช่อง`]:[])];}
const lvPerks=L=>[L>1?`ค่าเรียน +${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"ค่าเรียนปกติ",`ผู้ช่วย ${CAMP_LV_STAFF[L]} คน`,...(CAMP_LV_UPKEEP[L]?[`ค่าดูแล ${fmt(CAMP_LV_UPKEEP[L])}`]:[])];
function campPathHTML(){const lv=campLevel(G),t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),nx=lv<CAMP_LV_MAX?lv+1:null;
  const dots=Array.from({length:CAMP_LV_MAX},(_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("");
  const next=nx?`<section class="gnext px" style="background-image:linear-gradient(90deg,rgba(20,16,32,.97) 0%,rgba(20,16,32,.9) 55%,rgba(20,16,32,.35) 100%),url(${ASSET}gym${nx}.webp)"><h4>ไป Lv.${nx} ${CAMP_LV_NAME[nx]}</h4>
     <div class="greq"><span>🏗️ อัปเกรด</span>${gBar(t,CAMP_LV_STEPS[nx])}${CAMP_LV_REP[nx]?`<span>⭐ ชื่อเสียง</span>${gBar(rep,CAMP_LV_REP[nx])}`:""}${CAMP_LV_BEAUTY[nx]?`<span>🧹 ความสวย</span>${gBar(b,CAMP_LV_BEAUTY[nx])}`:""}</div>
     <small class="glbl">เปิดเมื่อถึง</small>${gChips([...lvPerks(nx).slice(0,1),...lvOpens(nx)])}</section>`:`<p class="meta center">ค่ายระดับสูงสุดในตอนนี้</p>`;
  const rows=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1).map(L=>`<details class="glv ${L===lv?"now":L<lv?"done":"lock"}"><summary><i class="gthumb" style="background-image:url(${ASSET}gym${L}.webp)"></i><b>Lv.${L}</b> ${CAMP_LV_NAME[L]}<span>${L<lv?"✓":L===lv?"ตอนนี้":"🔒"}</span></summary>${gChips([...lvPerks(L),...lvOpens(L)])}</details>`).join("");
  return `<h2>เส้นทางค่าย</h2><div class="ghead"><span class="gdots">${dots}</span><b>Lv.${lv} ${CAMP_LV_NAME[lv]}</b></div>${gChips(lvPerks(lv))}
   <div class="gbeauty"><span>🧹 ความสวยงาม</span><span class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<b?"on":""}"></i>`).join("")}</span><b>${b}/10</b></div>
   ${next}<div class="glvs">${rows}</div><button class="btn primary" data-act="gofac">อัปเกรดค่าย ▸</button>`;}

/* ---- stage events: who comes knocking depends on how far the camp's name reaches (Lv.2–5) — each can come back a year later, never two years running ---- */
const bty=G=>(G.camp&&G.camp.beauty)||0;
const STAGE_EVENTS=[
 {id:"sg_messy",lv:2,from:6,to:46,need:G=>bty(G)<=3,bg:"camp_day",steps:[
  {n:"nar",t:"ผู้ปกครองคนหนึ่งจูงลูกมาหน้าค่าย มองกองไม้เก่ากับกระสอบทรายขาด ๆ แล้วหยุดเดิน"},
  {n:"npc",who:"แม่ของเด็กชาย",t:"เอ่อ… ค่ายนี้เปิดสอนอยู่จริงใช่ไหมคะ ป้ายหน้าค่ายสีลอกจนอ่านไม่ออกแล้ว"},
  {n:"coach",t:G=>`${ME(G)} คนเขาดูค่ายจากหน้าตาก่อนดูมวยนะ ค่ายรก ๆ แบบนี้ใครจะกล้าส่งลูกมาเรียน`},
  {choice:[{t:"เก็บกวาดทั้งค่ายเดี๋ยวนี้ (−฿1,500 · ความสวยงาม +2)",fx:G=>{G.cash-=1500;G.camp.beauty=Math.min(10,bty(G)+2);tire(G,3);},then:[{n:"nar",t:"ทั้งค่ายช่วยกันกวาด ทาสีป้ายใหม่ เด็กชายได้สมัครเรียนตั้งแต่บ่ายวันนั้น"},{n:"kati",f:"happy",l:"train",t:"ค่ายเราน่าอยู่ขึ้นเยอะเลยค่ะ ทำไมไม่ทำตั้งนานแล้วนะ"}]},
   {t:"ไว้ค่อยทำ ตอนนี้ซ้อมสำคัญกว่า",fx:G=>{G.rep=Math.max(0,G.rep-.5);},then:[{n:"nar",t:"แม่ของเด็กชายพาลูกเดินกลับไปทางเดิม"},{n:"coach",t:"…เสียนักเรียนไปหนึ่งคนแล้วนะ"}]}]}]},
 {id:"sg_governor",lv:3,from:10,to:44,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"รถตู้สีดำติดธงจังหวัดจอดหน้าค่าย เลขาฯ เดินนำมาก่อนพร้อมแฟ้มหนาเตอะ"},
  {n:"npc",who:"เลขาฯ ผู้ว่าราชการจังหวัด",t:"ท่านผู้ว่าฯ จะมาเยี่ยมค่ายมวยที่สร้างชื่อให้จังหวัดสัปดาห์หน้าครับ ขอดูความพร้อมหน่อย"},
  {n:"coach",t:G=>bty(G)>=6?"ค่ายเราสวยพร้อมรับแขกอยู่แล้ว จะจัดงานใหญ่หรือให้ท่านเห็นวันซ้อมจริง ๆ ก็ได้ทั้งนั้น":"ค่ายเรายังไม่ค่อยเรียบร้อยนะ ถ้าจะจัดงานต้องเก็บกวาดกันยกใหญ่"},
  {choice:[{t:"จัดงานต้อนรับเต็มรูปแบบ (−฿5,000 · ชื่อเสียงตามความสวยงามของค่าย)",fx:G=>{G.cash-=5000;G.rep+=bty(G)>=6?3:1.5;tire(G,5);},then:[{n:"nar",t:G=>bty(G)>=6?"ท่านผู้ว่าฯ ชมไม่ขาดปาก ภาพค่ายขึ้นหน้าเพจจังหวัดตั้งแต่เย็นวันนั้น":"งานผ่านไปด้วยดี แต่ช่างภาพเลี่ยงไม่ถ่ายมุมโกดังเก่า"}]},
   {t:"ให้ท่านดูวันซ้อมตามปกติ",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",2));},then:[{n:"npc",who:"ผู้ว่าราชการจังหวัด",t:"แบบนี้แหละครับที่อยากเห็น เหงื่อจริง เสียงนวมจริง"},{n:"kati",f:"happy",l:"train",t:"ท่านผู้ว่าฯ ลองจับเป้าให้หนูด้วยค่ะ!"}]}]}]},
 {id:"sg_rivalvisit",lv:3,from:8,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"ครูมวยจากค่ายอีกอำเภอขอเข้ามาดูการซ้อม ในมือถือสมุดจดเล่มเล็ก"},
  {n:"npc",who:"ครูค่ายต่างอำเภอ",t:"ได้ยินว่าค่ายศิริชัยปั้นนักมวยเก่งขึ้นเร็ว ผมขอดูวิธีซ้อมสักวันได้ไหม"},
  {n:"coach",t:"ถ้าให้ดู เขาได้ความรู้กลับไปแน่ แต่วงการมวยก็โตด้วยการแบ่งปันกันนะ"},
  {choice:[{t:"เปิดค่ายให้ดูเต็มที่ (ชื่อเสียง +1.5)",fx:G=>{G.rep+=1.5;},then:[{n:"npc",who:"ครูค่ายต่างอำเภอ",t:"ใจกว้างแบบนี้ ผมจะบอกต่อทั้งจังหวัดเลยครับ"}]},
   {t:"ให้ดูแค่ช่วงวอร์ม แล้วซ้อมจริงกันเงียบ ๆ (กำลังใจ +3)",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"ท่าลับของหนูยังเป็นความลับค่ะ!"}]}]}]},
 {id:"sg_schoolsafe",lv:3,from:6,to:40,need:G=>true,bg:"hall",steps:[
  {n:"nar",t:"ครูใหญ่โรงเรียนประจำจังหวัดโทรมา อยากให้ค่ายไปสอนมวยป้องกันตัวให้นักเรียนหญิงสองร้อยคน"},
  {n:"coach",t:"งานนี้ไม่ได้เงิน แต่ได้ใจคนทั้งจังหวัด นักมวยเราจะเหนื่อยหน่อย"},
  {choice:[{t:"ไปสอนทั้งวัน (ชื่อเสียง +2 · ทุกคนล้า +8)",fx:G=>{G.rep+=2;tire(G,8);},then:[{n:"kati",f:"happy",l:"train",t:"เด็ก ๆ ตั้งการ์ดเป็นแล้วค่ะ! ตอนกลับมีคนวิ่งมาขอลายเซ็นหนูด้วย"}]},
   {t:"ส่งครูแดงไปคนเดียว (ชื่อเสียง +1)",fx:G=>{G.rep+=1;},then:[{n:"coach",t:"สองร้อยคน… เสียงครูหายไปสามวัน"}]}]}]},
 {id:"sg_scout",lv:4,from:12,to:44,need:G=>roster(G).length>=2,bg:"gym",steps:[
  {n:"nar",t:"ชายสวมหมวกแก๊ปนั่งเงียบ ๆ ท้ายลานซ้อมมาสองวันแล้ว วันที่สามเขาเดินมายื่นนามบัตร"},
  {n:"npc",who:"แมวมองศึกระดับภาค",t:"ผมดูมวยทั่วภาคเหนือ ค่ายที่ซ้อมจริงจังแบบนี้หาไม่ง่าย ขอดูนักมวยของคุณชกเป้าสักคนได้ไหม"},
  {inject:G=>{const R=roster(G).slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)).slice(0,2);if(R.length<2)return [];
    return [{choice:R.map(f=>({t:`${f.name}ขึ้นโชว์เป้า`,fx:G=>{G.rep+=2;add(G,f.id,"morale",8);add(G,f.id,"trust",3);},then:[{n:"npc",who:"แมวมองศึกระดับภาค",t:`${f.name}… ผมจดชื่อไว้แล้ว อีกไม่นานคงได้เจอกันบนเวทีใหญ่`}]}))}];}}]},
 {id:"sg_documentary",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"ทีมสารคดีจากกรุงเทพฯ แบกกล้องเข้ามาในค่าย ตั้งใจถ่ายเรื่อง \"ค่ายมวยหญิงภาคเหนือ\""},
  {n:"npc",who:"ผู้กำกับสารคดี",t:G=>bty(G)>=7?"แสงในค่ายสวยมากครับ ไม่ต้องจัดฉากเลย ถ่ายได้ทุกมุม":"ขอโทษนะครับ… บางมุมคงต้องเลี่ยงกล้อง ถ้าเก็บกวาดก่อนได้จะดีมาก"},
  {choice:[{t:"ถ่ายตามสภาพจริงเลย",fx:G=>{G.rep+=bty(G)>=7?3:1.5;},then:[{n:"nar",t:G=>bty(G)>=7?"สารคดีออกอากาศ คนแชร์ภาพค่ายในวันซ้อมไปทั่วประเทศ":"สารคดีออกอากาศ คนชมนักมวย แต่ภาพค่ายถูกตัดออกไปเกือบหมด"}]},
   {t:"ขอเวลาเก็บกวาดหนึ่งวัน (−฿3,000 · ความสวยงาม +1)",fx:G=>{G.cash-=3000;G.camp.beauty=Math.min(10,bty(G)+1);G.rep+=bty(G)>=7?3:2;tire(G,3);},then:[{n:"kati",f:"happy",l:"train",t:"หนูขัดตู้เข็มขัดจนเห็นหน้าตัวเองเลยค่ะ"}]}]}]},
 {id:"sg_tourgroup",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"รถบัสสองชั้นจอดหน้าค่าย นักท่องเที่ยวต่างชาติสามสิบคนลงมาพร้อมกล้องและมงคลสวมหัวที่เพิ่งซื้อจากตลาด"},
  {n:"npc",who:"ไกด์ทัวร์",t:"ลูกทัวร์อยากเรียนไหว้ครูกับแม่ไม้มวยไทยของจริงครับ จ่ายเต็มที่"},
  {n:"coach",t:"สอนเขาให้ถูกนะ มวยไทยไม่ใช่แค่เตะต่อย ไหว้ครูคือหัวใจ"},
  {choice:[{t:"สอนไหว้ครูและแม่ไม้ทั้งวัน (ได้เงินตามความสวยงามของค่าย · ล้า +10)",fx:G=>{const c=Math.round(10000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=1;tire(G,10);},then:[{n:"nar",t:"ตอนเย็นทั้งกรุ๊ปรำไหว้ครูพร้อมกันกลางลาน เสียงปี่ชวาจากลำโพงเก่าดังไปทั้งซอย"}]},
   {t:"รับครึ่งกรุ๊ป สอนให้ละเอียด (ชื่อเสียง +1.5 · ล้า +4)",fx:G=>{G.cash+=4000;G.rep+=1.5;tire(G,4);},then:[{n:"kati",f:"happy",l:"train",t:"คุณป้าจากสเปนขอถ่ายรูปกับหนูสิบรูปเลยค่ะ"}]}]}]},
 {id:"sg_national",lv:5,from:10,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"โค้ชทีมชาติแวะมาโดยไม่บอกล่วงหน้า ยืนดูการซ้อมเงียบ ๆ อยู่ข้างเวทีใต้สปอตไลท์"},
  {n:"npc",who:"โค้ชทีมชาติ",t:"ผมได้ยินชื่อค่ายศิริชัยจากหลายเวที วันนี้ได้เห็นกับตาแล้ว ระบบซ้อมของคุณไม่แพ้ค่ายในกรุงเทพฯ"},
  {n:"coach",t:"…ครูไม่นึกว่าจะได้ยินประโยคนี้ในชีวิต"},
  {choice:[{t:"ขอให้ช่วยดูข้อบกพร่องของนักมวยเรา (ทุกคน EXP +30)",fx:G=>{roster(G).forEach(f=>gainXP(G,f,30));},then:[{n:"npc",who:"โค้ชทีมชาติ",t:"การ์ดซ้ายตกตอนเหนื่อย ทุกคนเลย แก้ตรงนี้ได้ ชนะไปอีกครึ่ง"}]},
   {t:"ชวนอยู่กินข้าวเย็นกับทั้งค่าย (ชื่อเสียง +2 · กำลังใจ +5)",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"โค้ชทีมชาติกินข้าวซอยฝีมือป้าแดงหมดสองชามเลยค่ะ!"}]}]}]},
 {id:"sg_bigcamp",lv:5,from:12,to:44,need:G=>roster(G).length>=3,bg:"camp",steps:[
  {n:"nar",t:"ผู้บริหารค่ายมวยชื่อดังจากกรุงเทพฯ มาพร้อมสูทเรียบกริบและแฟ้มสัญญา"},
  {n:"npc",who:"ผู้บริหารค่ายกรุงเทพฯ",t:"เราอยากทำความร่วมมือกับค่ายศิริชัย ส่งนักมวยของคุณมาแลกเปลี่ยนซ้อมที่กรุงเทพฯ หรือจะขายสิทธิ์ชื่อค่ายให้เราทำแฟรนไชส์ก็ได้"},
  {n:"coach",t:"ชื่อศิริชัยไม่ใช่ของขาย แต่เรื่องแลกเปลี่ยนซ้อมก็น่าคิดอยู่"},
  {choice:[{t:"ปฏิเสธทุกข้อ ศิริชัยเป็นของที่นี่ (ความเชื่อใจทุกคน +4)",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",4));G.rep+=.5;},then:[{n:"kati",f:"happy",l:"train",t:"หนูรู้อยู่แล้วว่าต้องตอบแบบนี้!"}]},
   {t:"รับเฉพาะแลกเปลี่ยนซ้อมหนึ่งสัปดาห์ (+฿15,000 · EXP +20 · ล้า +10)",fx:G=>{G.cash+=15000;roster(G).forEach(f=>gainXP(G,f,20));tire(G,10);},then:[{n:"coach",t:"ไปเรียนของเขามา แต่อย่าลืมว่าบ้านเราอยู่ไหน"}]}]}]},
 {id:"sg_foreignpress",lv:5,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"นักข่าวกีฬาจากต่างประเทศมาขอสัมภาษณ์ \"ค่ายมวยหญิงที่ดังที่สุดในภาคเหนือ\" มีล่ามมาด้วยหนึ่งคน"},
  {n:"npc",who:"นักข่าวต่างประเทศ",t:"What makes Muay Thai different from other combat sports?"},
  {choice:[{t:"เล่าเรื่องไหว้ครูและความเคารพในมวยไทย (ชื่อเสียง +3)",fx:G=>{G.rep+=3;},then:[{n:"nar",t:"บทความเรื่องไหว้ครูของค่ายศิริชัยถูกแปลไปหกภาษา"}]},
   {t:"ให้นักมวยของค่ายเล่าเรื่องของตัวเอง (กำลังใจทุกคน +6 · ชื่อเสียง +2)",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+6,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"หนูพูดภาษาอังกฤษได้สามประโยคเองค่ะ แต่เขาบอกว่าเข้าใจหมดเลย"}]}]}]},
 {id:"sg_showcase",lv:5,from:8,to:46,need:G=>bty(G)>=8,bg:"camp",steps:[
  {n:"nar",t:"ทุกวันอาทิตย์มีคนยืนถ่ายรูปหน้าค่าย บางคนขับรถมาจากต่างจังหวัดเพื่อดูห้องถ้วยรางวัลโดยเฉพาะ"},
  {n:"coach",t:G=>`${ME(G)} ค่ายเราสวยจนกลายเป็นที่เที่ยวไปแล้ว จะเปิดให้ชมเป็นเรื่องเป็นราวไหม`},
  {choice:[{t:"เปิดให้ชมห้องถ้วยทุกวันอาทิตย์ (+฿3,000 · รายได้เล็ก ๆ ทุกสัปดาห์ · ชื่อเสียง +1)",fx:G=>{G.cash+=3000;G.rep+=1;G.flags.campTour=1;},then:[{n:"kati",f:"happy",l:"train",t:"หนูขอเป็นไกด์เองค่ะ! หนูรู้ประวัติถ้วยทุกใบ"}]},
   {t:"ให้ค่ายเป็นที่ซ้อมอย่างเดียว (กำลังใจทุกคน +4)",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+4,0,100));},then:[{n:"coach",t:"ก็ดี ค่ายมวยเงียบ ๆ ก็มีเสน่ห์ของมันเหมือนกัน"}]}]}]}];
const sgSeen=(G,e)=>{const y=(G.seenY||{})[e.id];return y!=null&&(G.season||1)-y<2;};
const sgReady=G=>!G.casual&&!G.ended?STAGE_EVENTS.filter(e=>campLevel(G)>=e.lv&&!sgSeen(G,e)&&G.week>=e.from&&G.week<=e.to&&e.need(G)&&!(typeof awaySpeaks==="function"&&awaySpeaks(G,e.steps))):[];
{const _we=weeklyExtra;weeklyExtra=function(done){try{if(G&&!G.casual){const L=sgReady(G),since=gameWeek(G)-(G.sgAbs||0),sinceD=gameWeek(G)-(G.lastDilemma||0),rng=mulberry32(G.seed+G.week*733+(G.season||1)*17);
  if(L.length&&since>=4&&sinceD>=2&&rng()<.45){const e=L[Math.floor(rng()*L.length)];G.seenY=G.seenY||{};G.seenY[e.id]=G.season||1;G.sgAbs=gameWeek(G);G.lastDilemma=gameWeek(G);
    playScene([{n:"nar",t:"— เรื่องที่ต้องตัดสินใจ —"},...e.steps],done,{bg:e.bg,look:"train"});return;}}}catch(err){console.error(err);}return _we.apply(this,arguments);};}

/* ---- Lv.5: the camp opens its trophy room to visitors (chosen in the "showcase" event) ---- */
function tourWeek(G){if(!G.flags||!G.flags.campTour||G.casual)return;const c=Math.round((600+150*Math.min(8,(G.season||1)-1))*beautyMul(G)/100)*100;G.cash+=c;G.tourSum=(G.tourSum||0)+c;
  if(gameWeek(G)%4===0){G.log.push(`ค่ายเปิดให้ชม 4 สัปดาห์ที่ผ่านมาได้ ฿${G.tourSum.toLocaleString()}`);G.tourSum=0;}}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{spbWeek(G);tourWeek(G);}catch(e){console.error(e);}return r;};}
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n!=null&&(k==="clip"||k==="live"||k==="media"))G.spMedia=gameWeek(G);return n;};}
/* what the next camp level still needs, in one short line */
function campNextText(lv){if(lv>=CAMP_LV_MAX)return "";const L=lv+1,t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),m=[];
  if(t<CAMP_LV_STEPS[L])m.push(`อัปเกรดอีก ${CAMP_LV_STEPS[L]-t} ขั้น`);if(rep<CAMP_LV_REP[L])m.push(`ชื่อเสียงอีก ${Math.ceil(CAMP_LV_REP[L]-rep)}`);if(b<CAMP_LV_BEAUTY[L])m.push(`ความสวยงามอีก ${CAMP_LV_BEAUTY[L]-b}`);
  return `${m.join(" · ")} ได้ Lv.${L}`;}

/* ---- more to do at a bigger camp: four activities that open at Lv.4–5 ---- */
const lvLock=L=>G=>campLevel(G)<L?`ค่าย Lv.${L}`:"";
Object.assign(CAMP_ACTIONS,{
  bootcamp:{name:"ค่ายฝึกเก็บตัวสุดสัปดาห์",desc:"ทุกคน EXP +40 · ล้า +12",cost:2000,clv:4,lk:lvLock(4)},
  coachclinic:{name:"เปิดคอร์สครูมวยรุ่นใหม่",desc:"ได้ ฿5,000 · ชื่อเสียง +0.5 · ล้า +4",cost:0,clv:4,lk:lvLock(4)},
  charity:{name:"ศึกการกุศลเพื่อโรงเรียน",desc:"ชื่อเสียง +2.5 · กำลังใจ +5 · ล้า +6",cost:3000,clv:5,lk:lvLock(5)},
  spa:{name:"สปาสมุนไพรทั้งทีม",desc:"ความล้า −20 · กำลังใจ +5",cost:4000,clv:5,lk:lvLock(5)}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G);
  if(k==="bootcamp"){R.forEach(f=>{gainXP(G,f,40);f.fatigue=clamp(f.fatigue+12,0,100);});return "สองวันเต็มไม่มีใครได้พัก ทุกคน EXP +40";}
  if(k==="coachclinic"){G.cash+=5000;G.rep+=.5;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return "ครูมวยจากสามอำเภอมานั่งจดตาม ได้ ฿5,000 · ชื่อเสียง +0.5";}
  if(k==="charity"){G.rep+=2.5;R.forEach(f=>{f.morale=clamp(f.morale+5,0,100);f.fatigue=clamp(f.fatigue+6,0,100);});return "รายได้ทั้งหมดมอบให้โรงเรียนในอำเภอ ชื่อเสียง +2.5 · กำลังใจ +5";}
  if(k==="spa"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-20,0,100);f.morale=clamp(f.morale+5,0,100);});return "ประคบสมุนไพรกันทั้งทีม ความล้า −20";}
  return n;};}

/* ---- activities sheet: grouped, folded, one short effect per row ---- */
const ACT_GRP=[["train","🥊","ฝึกซ้อม",["drum","run","spar","trail","tape","ramfuk","bootcamp"]],
  ["money","💰","หาเงิน",["class","somtam","live","ladies","kids","stall","tourist","fightnight","coachclinic"]],
  ["fame","📣","ชื่อเสียง",["promo","clip","media","mask","charity"]],
  ["care","🌿","พักฟื้นและดูแลค่าย",["rest","repair","merit","massage","clinicday","waikhru","spa"]]];
const actShort=a=>{const p=String(a.desc||"").split(" · ");return (/^มินิเกม/.test(p[0])&&p[1]?p[1]:p[0]).replace(/^ได้ /,"");};
const actStars=(G,k)=>{const T=ACT_TIERS[k];if(!T)return "";const t=actTier(G,k);return `<span class="astars">${"★".repeat(t+1)}${"☆".repeat(T.lv.length-1-t)}</span>`;};
/* v1.91.514 (Man: "the activities sheet changed too much — I can't see them all; grouping is fine but fold it, put the 4–6 I use most on top,
   give them the pixel frame again (they look unpressable), and minigames get their minigame frame like before"):
   top = the activities this camp did most recently (up to 6; first weeks: a starter set), then every group folded (tap to open), all as pixel .actbtn cards */
const ACT_START=["class","rest","drum","promo","run","merit"];
{const _cah=campActsHTML;campActsHTML=function(){if(UI.modal&&UI.modal.pick)return _cah.apply(this,arguments);
  const vis=([k,a])=>a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt));const all=Object.entries(CAMP_ACTIONS).filter(vis),openN=all.filter(([k,a])=>!campActLocked(G,a)).length;
  const known=new Set(ACT_GRP.flatMap(g=>g[3])),extra=all.filter(([k])=>!known.has(k)).map(([k])=>k);
  const groups=[...ACT_GRP,...(extra.length?[["etc","✨","พิเศษ",extra]]:[])];const opn=UI.actGrp||null;
  const card=([k,a])=>{const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost;return `<button class="actbtn ${lock?"lockd":""} ${a.mg&&!lock?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||poor?"disabled":""}>${a.mg&&!lock?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}
     <b>${(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name)} ${actStars(G,k)}</b><small>${lock?`🔒 ${lock}`:(typeof actGive==="function"&&actGive(k))||actShort(a)}${a.cost&&!lock?` · <span class="goldt">${fmt(a.cost)}</span>`:""}</small></button>`;};
  const ok=k=>{const a=CAMP_ACTIONS[k];return a&&vis([k,a])&&!campActLocked(G,a);};
  const hist=(G.actHist||[]).filter(ok),top=[...hist,...ACT_START.filter(k=>ok(k)&&!hist.includes(k))].slice(0,6);
  const sec=groups.map(([g,ic,n,keys])=>{const L=keys.map(k=>[k,CAMP_ACTIONS[k]]).filter(([k,a])=>a&&vis([k,a])),op=L.filter(([k,a])=>!campActLocked(G,a)),lk=L.filter(([k,a])=>campActLocked(G,a));if(!L.length)return "";
    return `<details class="agrp" data-grp="${g}" ${opn===g?"open":""}><summary><span>${ic} ${n}</span><small>${op.length}/${L.length}</small></summary><div class="acts">${op.map(card).join("")}${lk.slice(0,1).map(card).join("")}</div></details>`;}).join("");
  /* v1.91.516: a new camp has only a handful open — show them all, plus the next one, with no folded groups */
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1&&G.week<=8){const op=all.filter(([k,a])=>!campActLocked(G,a)&&k!=="rest"),nx=all.filter(([k,a])=>campActLocked(G,a)&&w1Of(G,a)>G.week).sort((x,y)=>w1Of(G,x[1])-w1Of(G,y[1]))[0];
    return `<h2>กิจกรรมค่าย</h2><p class="meta">เลือกได้ 1 อย่างต่อสัปดาห์</p><div class="acts">${[...op,["rest",CAMP_ACTIONS.rest],...(nx?[nx]:[])].map(card).join("")}</div>`;}
  return `<h2>กิจกรรมค่าย</h2><div class="ahead"><small>เลือกได้ 1 อย่างต่อสัปดาห์</small><span class="gbar"><i style="width:${Math.round(openN/all.length*100)}%"></i></span><small>เปิดแล้ว ${openN}/${all.length}</small></div>
    ${top.length?`<h4 class="agtop">${hist.length?"ทำบ่อย":"แนะนำ"}</h4><div class="acts">${top.map(k=>card([k,CAMP_ACTIONS[k]])).join("")}</div>`:""}
    <h4 class="agtop">ทั้งหมด <small>แตะหมวดเพื่อดู</small></h4>${sec}`;};}
{const _da=doCampAction;doCampAction=function(G,k){const n=_da.apply(this,arguments);if(n!=null&&G&&k){G.actHist=[k,...(G.actHist||[]).filter(x=>x!==k)].slice(0,8);}return n;};}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("agrp")&&typeof UI!=="undefined"){if(d.open){UI.actGrp=d.dataset.grp;document.querySelectorAll("details.agrp[open]").forEach(x=>{if(x!==d)x.open=false;});}else if(UI.actGrp===d.dataset.grp)UI.actGrp=null;}},true);
{const _cp=ACT.campick;ACT.campick=function(d){try{const g=ACT_GRP.find(x=>x[3].includes(d.v));if(g&&G)G.lastActGrp=g[0];}catch(e){}return _cp.apply(this,arguments);};}

/* ================= v1.91.499 (Man 16 ธ.ค.: "อยากให้หลากหลาย ผู้เล่นต้องเลือกว่าจะรับเจ้าไหน มีดีมีเสีย") — the sponsor board =================
   slots: Lv.3 1 · Lv.4 2 · Lv.5 3 · each season 4 offers drawn from 8 sponsors (by reputation) · a deal runs the season and pays every 4 weeks
   if its condition holds; miss twice and the sponsor walks (reputation −1). No real brands. */
const SPB_SLOTS=[0,0,0,1,2,3];
const spbDev=()=>typeof location!=="undefined"&&/spdev/.test(location.hash||"");
const spbSlots=G=>spbDev()?3:SPB_SLOTS[campLevel(G)]||0;
const spbRec=G=>roster(G).reduce((a,f)=>{const r=f.rec||{};a.w+=r.w||0;a.n+=(r.w||0)+(r.l||0)+(r.d||0);return a;},{w:0,n:0});
const SPB={
 khaosoi:{n:"ร้านข้าวซอยหน้าตลาด",ic:"🍜",rep:0,pay:1500,cat:"food",gain:["เงินน้อยแต่ชัวร์","ทุกคนล้า −2 ทุกสัปดาห์"],cost:["ไม่มีเงื่อนไข"],ok:()=>true,wk:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-2,0,100))},
 otop:{n:"ผ้าทอบ้านต้นแก้ว",ic:"🧵",rep:0,pay:1000,clean:1,gain:["ชื่อเสียง +0.5 ทุก 4 สัปดาห์","นักท่องเที่ยวจ่ายเพิ่ม 20%"],cost:["เงินน้อยที่สุด"],ok:()=>true,pd:G=>{G.rep+=.5;}},
 energy:{n:"เครื่องดื่ม \"หมัดเหล็ก\"",ic:"⚡",rep:30,pay:4500,cat:"food",gain:["เงินสูง"],cost:["ทำคลิป ไลฟ์ หรือรับสื่อทุก 4 สัปดาห์","รับร้านอาหารเจ้าอื่นไม่ได้"],ok:G=>gameWeek(G)-((G.spMedia)||-99)<4},
 sportswear:{n:"ชุดกีฬา \"ล้านนาไฟต์\"",ic:"👕",rep:30,pay:2500,gain:["ผลการฝึก +3%"],cost:["ความสวยงามค่าย 7 ขึ้นไปตอนวันจ่าย"],ok:G=>bty(G)>=7,train:.03},
 fuel:{n:"ปั๊มน้ำมัน \"เสือดาวออยล์\"",ic:"⛽",rep:30,pay:2500,gain:["คืนค่ารถ ฿500 ทุกไฟต์"],cost:["ทุก 4 สัปดาห์ถ่ายโฆษณา ทุกคนล้า +6"],ok:()=>true,pd:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100)),fight:(G,n)=>{G.cash+=500*n;}},
 gold:{n:"ร้านทอง \"ทองดีศรีเวียง\"",ic:"💰",rep:0,pay:0,gain:["ชนะไฟต์ละ ฿3,000"],cost:["ไม่มีเงินประจำ แพ้ไม่ได้อะไร"],ok:()=>true,win:(G,n)=>{G.cash+=3000*n;}},
 tv:{n:"ช่อง \"สนามมวยทีวี\"",ic:"📺",rep:45,pay:4000,clean:1,gain:["เงินสูง","ชื่อเสียง +0.3 ทุกสัปดาห์"],cost:["ต้องชก 3 ไฟต์ขึ้นไปทุก 4 สัปดาห์"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>{G.rep+=.3;}},
 helmet:{n:"หมวกทองกรุ๊ป",ic:"⛑️",rep:0,pay:7000,dirty:1,gain:["เงินสูงที่สุด"],cost:["ชื่อเสียง −1 ทุก 4 สัปดาห์","ความเชื่อใจทุกคน −1 ทุก 4 สัปดาห์","สปอนเซอร์สายสะอาดจะไม่มาเสนอ"],ok:()=>true,pd:G=>{G.rep=Math.max(0,G.rep-1);roster(G).forEach(f=>add(G,f.id,"trust",-1));}}};
const spbState=G=>{const S=G.spb=G.spb||{};if(S.season!==(G.season||1)){S.season=G.season||1;S.deals=(S.deals||[]).filter(d=>d.keep);S.offers=null;}return S;};
const spbHas=(G,k)=>(spbState(G).deals||[]).some(d=>d.k===k);
function spbBlocked(G,k){const D=SPB[k],deals=spbState(G).deals||[];if(D.clean&&deals.some(d=>SPB[d.k]&&SPB[d.k].dirty))return "ไม่ยุ่งกับหมวกทอง";if(D.dirty&&deals.some(d=>SPB[d.k]&&SPB[d.k].clean))return "สปอนเซอร์สายสะอาดไม่ยอม";
  if(D.cat&&deals.some(d=>d.k!==k&&SPB[d.k]&&SPB[d.k].cat===D.cat))return "ชนกับสปอนเซอร์หมวดเดียวกัน";return "";}
function spbOffers(G){const S=spbState(G);if(!S.offers){const rep=Math.max(G.rep||0,G.repBest||0),pool=Object.keys(SPB).filter(k=>rep>=SPB[k].rep),rng=mulberry32((G.seed||1)+(G.season||1)*977);
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}S.offers=a.slice(0,4);}return S.offers;}
const spbTrain=G=>!G||!G.spb?0:(spbState(G).deals||[]).reduce((s,d)=>s+((SPB[d.k]&&SPB[d.k].train)||0),0);
function spbWeek(G){if(!G||G.casual||!G.spb)return;const S=spbState(G),now=gameWeek(G),rec=spbRec(G);
  for(const d of (S.deals||[]).slice()){const D=SPB[d.k];if(!D)continue;if(D.wk)D.wk(G,d);
    const nw=rec.w-(d.w||0),nn=rec.n-(d.nAll||0);if(nw>0&&D.win)D.win(G,nw);if(nn>0&&D.fight)D.fight(G,nn);d.w=rec.w;d.nAll=rec.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,d)){const c=D.pay*4;if(c){G.cash+=c;G.log.push(`${D.ic} ${D.n} จ่าย ฿${c.toLocaleString()}`);}if(D.pd)D.pd(G,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;if(D.pd&&D.dirty)D.pd(G,d);G.log.push(`${D.ic} ${D.n} ไม่จ่ายรอบนี้: ${D.cost[0]}`);if(d.miss===1&&typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:"เตือน: ยังไม่ผ่านเงื่อนไขสปอนเซอร์",body:`รอบนี้เรายังไม่จ่าย เพราะยังไม่ผ่านเงื่อนไข "${D.cost[0]}" ถ้ารอบหน้ายังไม่ผ่าน เราขอถอนสัญญา`});if(d.miss>=2){S.deals=S.deals.filter(x=>x!==d);G.rep=Math.max(0,G.rep-1);G.log.push(`${D.ic} ${D.n} ถอนสัญญา ชื่อเสียง −1`);}}
      d.n0=rec.n;}}}
function spbCard(G,k,mode){const D=SPB[k],S=spbState(G),deal=(S.deals||[]).find(d=>d.k===k),bl=deal?"":spbBlocked(G,k),full=(S.deals||[]).length>=spbSlots(G);
  const st=deal?(D.ok(G,deal)?`<span class="spst ok">✓ ผ่านเงื่อนไข</span>`:`<span class="spst no">⚠ ยังไม่ผ่าน</span>`):"";
  return `<div class="spb px ${deal?"on":""} ${D.dirty?"dirty":""}"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${(D.pay*4).toLocaleString()}<small>/4 สัปดาห์</small></span>`:""}</div>
   <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
   <div class="spbf">${st}${deal?`<button class="btn sm ghost" data-act="spbdrop" data-v="${k}">ยกเลิกสัญญา</button>`:bl?`<span class="spst no">${bl}</span>`:`<button class="btn sm gold" data-act="spbsign" data-v="${k}" ${full?"disabled":""}>เซ็นสัญญา</button>`}</div></div>`;}
function spbHTML(){const S=spbState(G),sl=spbSlots(G),deals=S.deals||[],offers=spbOffers(G).filter(k=>!deals.some(d=>d.k===k));
  return `<h2>กระดานสปอนเซอร์</h2><div class="ahead"><small>ช่องสปอนเซอร์</small><span class="gdots">${Array.from({length:3},(_,i)=>`<i class="${i<deals.length?"on":i<sl?"":"lk"}"></i>`).join("")}</span><small>${deals.length}/${sl} · ฤดูกาลนี้</small></div>
   ${deals.length?`<h4 class="agh"><span>🏠 สัญญาค่าย</span><small>ถึงสิ้นฤดูกาล</small></h4>${deals.map(d=>spbCard(G,d.k)).join("")}`:""}
   <h4 class="agh"><span>🏠 สปอนเซอร์ค่าย · ข้อเสนอฤดูกาลนี้</span><small>${offers.length} ราย</small></h4>${offers.map(k=>spbCard(G,k)).join("")||`<p class="meta">ฤดูกาลหน้าจะมีข้อเสนอใหม่</p>`}
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>ครูแดง:</b> เงินมากก็มีของแลก เลือกที่ค่ายเราทำได้จริง</span></div>`;}
Object.assign(ACT,{spopen:()=>{if(!spbSlots(G))return;UI.modal={type:"sponsor"};render();},
  spbsign:d=>{const k=d.v,D=SPB[k],S=spbState(G);if(!D||spbHas(G,k)||spbBlocked(G,k)||(S.deals||[]).length>=spbSlots(G))return;const rec=spbRec(G);
    S.deals=S.deals||[];S.deals.push({k,abs:gameWeek(G),n0:rec.n,w:rec.w,nAll:rec.n});save();
    if(D.dirty){UI.modal=null;playScene([{n:"npc",who:"เสี่ยหมวกทองคำ",t:"ฮ่า ๆ! ค่ายดังขนาดนี้ก็ต้องมีโลโก้หมวกทองติดกางเกง! เงินข้าจ่ายตรงเวลาไม่เคยขาด"},
      {n:"coach",t:"…ครูไม่ห้ามนะ แต่คนดูจำได้ว่ากางเกงใครมีโลโก้ใคร"},{n:"nar",t:"เย็นนั้นนักมวยทุกคนใส่กางเกงลายหมวกทองซ้อมกันเงียบกว่าทุกวัน"}],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"train"});return;}
    toast(`เซ็นสัญญากับ ${D.n} แล้ว`);render();},
  spbdrop:d=>{const S=spbState(G);if(!spbHas(G,d.v))return;S.deals=S.deals.filter(x=>x.k!==d.v);G.rep=Math.max(0,G.rep-.5);save();toast(`ยกเลิกสัญญาแล้ว ชื่อเสียง −0.5`);render();}});
/* the tourist bonus from the weaving sponsor */
{const _ca=doCampAction;doCampAction=function(G,k){const c0=G.cash,n=_ca.apply(this,arguments);if(n!=null&&k==="tourist"&&spbHas(G,"otop")){const x=Math.round(Math.max(0,G.cash-c0)*.2/100)*100;if(x){G.cash+=x;return `${n} · ผ้าทอบ้านต้นแก้วฝากขายเพิ่ม ฿${x.toLocaleString()}`;}}return n;};}
function spbRowHTML(){if(!G||G.casual)return "";const sl=spbSlots(G);if(!sl)return "";const deals=spbState(G).deals||[];
  return `<div class="kv-row sprow"><span>🤝 สปอนเซอร์ ${deals.length}/${sl}${deals.length?` · ${deals.map(d=>SPB[d.k]?SPB[d.k].ic:"").join(" ")}`:""}${deals.some(d=>SPB[d.k]&&!SPB[d.k].ok(G,d))?" · ⚠":""}</span><button class="btn sm gold" data-act="spopen">${deals.length<sl?"เลือกสปอนเซอร์":"ดูสัญญา"}</button></div>`;}
{const _lr=loanRowHTML;loanRowHTML=function(){return spbRowHTML()+_lr.apply(this,arguments);};}

/* ---- v1.91.499 (Man: "สปอนส่วนตัวอยู่ที่ชื่อเสียงนักมวย · ไม่ให้ได้เงินเยอะไป · แต่ละเจ้ามีข้อดีข้อเสียต่างกัน") — personal sponsors ----
   one per fighter, offered by her own record (wins); small money or goods instead of money; every deal has its own catch.
   Pays every 4 weeks; break the condition twice and the sponsor walks. They don't take camp slots. */
const fRec=f=>{const r=f.rec||{};return {w:r.w||0,n:(r.w||0)+(r.l||0)+(r.d||0)};};
const PSP={
 coffee:{n:"ร้านกาแฟดอย \"ม่อนกาแฟ\"",ic:"☕",wins:2,pay:2500,gain:["กำลังใจเธอ +2 ทุกสัปดาห์"],cost:["แพ้ 3 ไฟต์ติดกันสปอนเซอร์ถอน"],wk:(G,f)=>{f.morale=clamp(f.morale+2,0,100);},ok:(G,f)=>!(f.form||[]).slice(0,3).every(x=>x==="L")||(f.form||[]).length<3},
 food:{n:"ร้านอาหารเหนือ \"ข่วงเมือง\"",ic:"🍲",wins:1,pay:0,goods:1,gain:["ของแทนเงิน: เธอล้า −3 ทุกสัปดาห์"],cost:["ไม่มีเงิน"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue-3,0,100);},ok:()=>true},
 oil:{n:"น้ำมันมวยสมุนไพร \"แม่ปิง\"",ic:"🧴",wins:2,pay:0,goods:1,gain:["ของแทนเงิน: บาดเจ็บหายไวขึ้น"],cost:["ไม่มีเงิน","ต้องขึ้นชกทุก 4 สัปดาห์"],wk:(G,f)=>{if(f.injury>1&&Math.random()<.35)f.injury--;},ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1},
 salon:{n:"ร้านเสริมสวย \"สวยใสเชียงใหม่\"",ic:"💇",wins:3,pay:0,gain:["ขึ้นชกไฟต์ละ ฿500 แพ้ก็ได้","กำลังใจเธอ +3 ทุกไฟต์"],cost:["ถ่ายแบบทุก 4 สัปดาห์ เธอล้า +6"],fight:(G,f,n)=>{G.cash+=500*n;f.morale=clamp(f.morale+3*n,0,100);},pd:(G,f)=>{f.fatigue=clamp(f.fatigue+6,0,100);},ok:()=>true},
 longan:{n:"สวนลำไย \"ป้าบัวผัน\"",ic:"🌳",wins:4,pay:2000,gain:["ชื่อเสียงค่าย +0.2 ทุก 4 สัปดาห์"],cost:["ช่วยเก็บลำไยทุก 4 สัปดาห์ เธอล้า +5"],pd:(G,f)=>{G.rep+=.2;f.fatigue=clamp(f.fatigue+5,0,100);},ok:()=>true},
 gloves:{n:"ร้านนวม \"ศักดิ์เวียงบ็อกซิ่ง\"",ic:"🥊",wins:5,pay:0,goods:1,gain:["ของแทนเงิน: ผลการฝึกเธอ +6%"],cost:["ไม่มีเงิน","ต้องขึ้นชกทุก 4 สัปดาห์ ไม่งั้นเรียกของคืน"],ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1,train:.06},
 moto:{n:"โชว์รูม \"เวียงพิงค์มอเตอร์\"",ic:"🏍️",wins:8,pay:0,gain:["ชนะไฟต์ละ ฿1,500","ชนะน็อกได้อีก ฿1,500"],cost:["แพ้ไฟต์ไหน เธอกำลังใจ −4"],win:(G,f,n)=>{G.cash+=1500*n;},lose:(G,f,n)=>{f.morale=clamp(f.morale-4*n,0,100);},ok:()=>true},
 condo:{n:"คอนโด \"ริมปิงเรสซิเดนซ์\"",ic:"🏙️",wins:12,pay:6000,gain:["เงินสูงสุดของสายส่วนตัว"],cost:["ต้องชนะอย่างน้อย 1 ไฟต์ทุก 4 สัปดาห์","ออกงานเปิดตัว เธอล้า +2 ทุกสัปดาห์"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue+2,0,100);},ok:(G,f,d)=>fRec(f).w-(d.w0||0)>=1}};
const pspOf=(G,f)=>(spbState(G).pd||{})[f.id];
const pspOn=(G,f)=>!!pspOffer(G,f);
/* who comes knocking: real wins open the door (2+), then belts and camp fame move a fighter up the shop list without paying more */
const pspPull=(G,f)=>{const w=fRec(f).w,rep=Math.max(G.rep||0,G.repBest||0);return w+3*Math.min(2,f.belts||0)+(rep>=60?2:rep>=40?1:0);};
function pspOffer(G,f){const w=fRec(f).w;if(w<2||((G.season||1)===1&&G.week<8))return null;const pl=pspPull(G,f),pool=Object.keys(PSP).filter(k=>pl>=PSP[k].wins);if(!pool.length)return null;
  const rng=mulberry32((G.seed||1)+(G.season||1)*131+[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0)*7);const top=pool.sort((a,b)=>PSP[b].wins-PSP[a].wins).slice(0,3);return top[Math.floor(rng()*top.length)];}
const pspTrain=(G,f)=>{const d=G&&G.spb&&pspOf(G,f);return d&&PSP[d.k]&&PSP[d.k].train||0;};
function pspWeek(G){const S=spbState(G),P=S.pd||{},now=gameWeek(G);
  for(const id of Object.keys(P)){const d=P[id],D=PSP[d.k],f=G.F[id];if(!D||!f||f.camp!=="player"){delete P[id];continue;}
    if(D.wk)D.wk(G,f,d);const r=fRec(f),nw=r.w-(d.w||0),nn=r.n-(d.n||0),nl=nn-nw;
    if(nn>0&&D.fight)D.fight(G,f,nn);if(nw>0&&D.win){D.win(G,f,nw);if(d.k==="moto"){const ko=(f.form||[]).slice(0,nw).length&&(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length-(d.ko||0);if(ko>0){G.cash+=1500*ko;}d.ko=(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;}}
    if(nl>0&&D.lose)D.lose(G,f,nl);d.w=r.w;d.n=r.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,f,d)){if(D.pay){G.cash+=D.pay;G.log.push(`${D.ic} ${D.n} (สปอนเซอร์${f.name}) จ่าย ฿${D.pay.toLocaleString()}`);}if(D.pd)D.pd(G,f,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;G.log.push(`${D.ic} ${D.n} (สปอนเซอร์${f.name}) ไม่พอใจ: ${D.cost[D.cost.length-1]}`);if(d.miss>=2){delete P[id];add(G,id,"morale",-5);G.log.push(`${D.ic} ${D.n} ถอนสัญญากับ${f.name}`);}
        else if(typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:`เตือน: สปอนเซอร์ของ${f.name}ไม่พอใจ`,body:`รอบนี้ยังไม่ผ่านเงื่อนไข "${D.cost[D.cost.length-1]}" ถ้ารอบหน้ายังไม่ผ่าน เราขอยกเลิกสัญญากับ${f.name}`});}
      d.n0=r.n;d.w0=r.w;}}}
function pspSectionHTML(){const R0=roster(G).filter(f=>f.camp==="player");if(!R0.length)return "";const P=spbState(G).pd||{};const R=R0.filter(f=>P[f.id]||pspOn(G,f)),wait=R0.length-R.length;
  const rows=R.map(f=>{const d=P[f.id],k=d?d.k:pspOffer(G,f),D=k&&PSP[k];const r=fRec(f);
    if(!D)return `<div class="psp px lockd"><div class="pspface">${faceImg(f,"sm")}</div><div><b>${esc(f.name)}</b><small>ชนะอีกนิดสปอนเซอร์จะเริ่มสนใจ</small></div></div>`;
    return `<div class="psp px ${d?"on":""}"><div class="pspface">${faceImg(f,"sm")}</div><div class="pspm"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${D.pay.toLocaleString()}<small>/4 สัปดาห์</small></span>`:D.goods?`<span class="pspg">ของแทนเงิน</span>`:""}</div>
      <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
      <div class="spbf"><small class="pspn">${esc(f.name)} · ชนะ ${r.w}</small>${d?`${D.ok(G,f,d)?`<span class="spst ok">✓</span>`:`<span class="spst no">⚠</span>`}<button class="btn sm ghost" data-act="pspdrop" data-v="${f.id}">ยกเลิก</button>`:`<button class="btn sm gold" data-act="pspsign" data-v="${f.id}">เซ็นให้${esc(f.name)}</button>`}</div></div></div>`;}).join("");
  return `<h4 class="agh"><span>👤 สปอนเซอร์ส่วนตัว · นักมวยคนเดียว</span><small>อยู่ยาวจนยกเลิก</small></h4>${rows}${wait?`<p class="meta">อีก ${wait} คนยังไม่มีข้อเสนอ · ชนะเพิ่มแล้วร้านค้าจะเริ่มสนใจ</p>`:""}`;}
Object.assign(ACT,{pspsign:d=>{const f=G.F[d.v];if(!f)return;const S=spbState(G);S.pd=S.pd||{};if(S.pd[f.id])return;const k=pspOffer(G,f);if(!k)return;const r=fRec(f);
    S.pd[f.id]={k,abs:gameWeek(G),w:r.w,n:r.n,n0:r.n,w0:r.w,ko:(G.cal||[]).filter(c=>c.a===f.id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length};add(G,f.id,"morale",4);save();toast(`${f.name}ได้สปอนเซอร์ส่วนตัวแล้ว`);render();},
  pspdrop:d=>{const S=spbState(G);if(S.pd&&S.pd[d.v]){delete S.pd[d.v];add(G,d.v,"morale",-3);save();toast("ยกเลิกสัญญาแล้ว");render();}}});
/* personal deals ride along with the board: the board opens from Lv.3, but a fighter's own sponsor can come earlier — so the board opens once anyone has an offer */
{const _s=spbHTML;spbHTML=function(){const camp=spbSlots(G)?_s.apply(this,arguments):`<h2>กระดานสปอนเซอร์</h2><p class="meta">สปอนเซอร์ค่ายเปิดเมื่อค่ายถึง Lv.3</p>`;return camp+pspSectionHTML();};}
{const _o=ACT.spopen;ACT.spopen=function(){if(spbSlots(G))return _o.apply(this,arguments);if(roster(G).some(f=>pspOffer(G,f)||pspOf(G,f))){UI.modal={type:"sponsor"};render();}};}
{const _r=spbRowHTML;spbRowHTML=function(){const x=_r.apply(this,arguments);if(x)return x;if(!G||G.casual)return "";const n=Object.keys(spbState(G).pd||{}).length,can=roster(G).some(f=>pspOffer(G,f));if(!can&&!n)return "";
  return `<div class="kv-row sprow"><span>🤝 สปอนเซอร์ส่วนตัวนักมวย ${n} คน</span><button class="btn sm gold" data-act="spopen">ดูข้อเสนอ</button></div>`;};}

/* ---- letters: so the board isn't hidden in the finance page ---- */
/* frequency (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน"): at most one sponsor letter every 4 weeks, warnings aside · a new season sends ONE letter that covers camp and personal offers
   · personal offers wait for week 8 of the first year and two wins, so a new player meets them only after the basics */
function spbMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const S=spbState(G),sl=spbSlots(G),now=gameWeek(G);if(S.mAbs!=null&&now-S.mAbs<4)return;
  const P=S.pd||{},newP=roster(G).filter(f=>f.camp==="player"&&!P[f.id]&&pspOffer(G,f)&&!(S.mPsp||{})[f.id+"@"+(G.season||1)]);
  const markP=()=>{S.mPsp=S.mPsp||{};newP.forEach(f=>S.mPsp[f.id+"@"+(G.season||1)]=1);},names=newP.map(f=>f.name).join(" ");
  const send=(title,body)=>{addMail(G,{kind:"spb",from:"ครูแดง",title,body});S.mAbs=now;};
  if(sl>(S.mSlots||0)){const first=!S.mSlots;S.mSlots=sl;S.mSeason=G.season||1;markP();
    send(first?"สปอนเซอร์เริ่มติดต่อมาแล้ว":`ค่ายโตขึ้น รับสปอนเซอร์ได้ ${sl} เจ้าแล้ว`,(first?"ค่ายเราดังพอให้ร้านค้าและแบรนด์อยากแปะโลโก้แล้ว แต่ละเจ้ามีของแลกไม่เหมือนกัน ไปเลือกบนกระดานได้เลย":`ค่ายเราใหญ่ขึ้น รับสปอนเซอร์ค่ายได้ ${sl} เจ้าพร้อมกัน`)+(newP.length?` · ร้านค้ายังอยากเป็นสปอนเซอร์ส่วนตัวให้ ${names} ด้วย`:""));return;}
  if(sl&&S.mSeason!==(G.season||1)&&G.week>=2){S.mSeason=G.season||1;markP();send("ข้อเสนอสปอนเซอร์ฤดูกาลใหม่",`ฤดูกาลใหม่ สปอนเซอร์ค่ายชุดใหม่มาเสนอแล้ว สัญญาค่ายเก่าจบไปพร้อมฤดูกาลที่แล้ว${newP.length?` · มีร้านค้าอยากเป็นสปอนเซอร์ส่วนตัวให้ ${names}`:""}`);return;}
  if(newP.length){markP();const f=newP[0],k=pspOffer(G,f),D=PSP[k];
    addMail(G,{kind:"spb",from:newP.length>1?"ครูแดง":D.n,title:newP.length>1?`ร้านค้าอยากเป็นสปอนเซอร์ให้ ${names}`:`ขอเป็นสปอนเซอร์ให้${f.name}`,body:newP.length>1?`มีร้านค้าติดต่อมาขอเป็นสปอนเซอร์ส่วนตัวให้ ${names} ดูข้อเสนอของแต่ละคนบนกระดานได้เลย`:`${(f.belts||0)>0?`เห็น${f.name}คาดเข็มขัดแล้ว ร้านเราขอมาก่อนเจ้าอื่น`:`เราติดตาม${f.name}มาหลายไฟต์แล้ว`} ${PSP_WHY[k]||""} ลองดูข้อเสนอบนกระดานสปอนเซอร์ได้เลย`});S.mAbs=now;}}

{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{if(G.spb||spbSlots(G)||roster(G).some(f=>fRec(f).w>=0))spbState(G);pspWeek(G);spbMailWeek(G);}catch(e){console.error(e);}return r;};}
{const _lh=letterHTML;letterHTML=function(m){const h=_lh.apply(this,arguments);if(!m||m.kind!=="spb")return h;const b=`<p>${esc(m.body)}</p>`;return h.includes(b)?h.replace(b,b+`<button class="btn primary" data-act="spopen">ดูกระดานสปอนเซอร์ ▸</button>`):h;};}

/* ---- v1.91.499 flow pass (Man: "เช็คโฟลว และเนื้อเรื่องให้สนุก เข้าใจง่าย") ----
   1 the board names its two kinds plainly · 2 Kru Daeng explains it once, in three lines · 3 every personal offer letter says why that shop wants her
   4 signing gets her own reaction, in her voice · 5 a sponsor that walks away leaves a letter, not just a report line */
const PSP_WHY={coffee:"อยากให้เธอถือแก้วกาแฟของร้านตอนวิ่งเช้าผ่านตลาด",food:"อยากเลี้ยงข้าวนักมวยที่ซ้อมหนักที่สุดในย่าน",oil:"อยากให้เธอใช้น้ำมันมวยของร้านก่อนขึ้นเวทีทุกไฟต์",
  salon:"อยากให้เธอเป็นหน้าโปสเตอร์ร้าน ทำผมให้ฟรีทุกไฟต์",longan:"ป้าเชียร์เธอทุกไฟต์ทางวิทยุ อยากให้เป็นทูตลำไยของหมู่บ้าน",gloves:"อยากให้เธอลองนวมรุ่นใหม่ของร้านก่อนใคร",
  moto:"อยากให้เธอเป็นพรีเซนเตอร์รถรุ่นใหม่ ยิ่งชนะยิ่งขายดี",condo:"อยากได้นักมวยดังมาเป็นหน้าโครงการริมน้ำปิง"};
const PSP_REACT={
  kati:[{n:"kati",f:"happy",l:"casual",t:"หนู…มีสปอนเซอร์เป็นของตัวเองแล้วเหรอคะ!"},
        {n:"kati",f:"flustered",l:"casual",t:"ต้องรีบไปอวดนุ่นก่อน! …ไม่สิ ต้องไปซ้อมให้คุ้มค่าตัวก่อน แล้วค่อยอวด"}],
  mali:[{n:"mali",f:"happy",l:"casual",t:"สัญญามีชื่อมะลิตัวใหญ่เลย…~ งานนี้ต้องยิ้มให้กล้องสวยที่สุดในเชียงใหม่แล้วค่ะ"},
        {n:"mali",f:"flustered",l:"casual",t:"…แบบนี้ได้ช่วยแม่กับน้อง ๆ อีกแรงแล้ว ขอบคุณนะคะ ผู้จัดการ"}],
  rin:[{n:"rin",f:"happy",l:"casual",t:"อ่านครบสามรอบแล้วค่ะ ไม่มีตัวหนังสือเล็กซ่อนอยู่"},
       {n:"rin",f:"flustered",l:"casual",t:"…วันนี้ขอยิ้มนอกสถิติสักครั้งนะคะ ไม่ต้องจด"}],
  ploy:[{n:"ploy",f:"happy",l:"casual",t:"โลโก้อย่าใหญ่กว่าชื่อค่ายก็พอ"},
        {n:"ploy",f:"flustered",l:"casual",t:"…ถ่ายโปรโมตต้องยิ้มด้วยเหรอ ไม่เป็นไร คืนนี้พี่ซ้อมหน้ากระจกเอง"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"ฮึ! ฟ้าไม่ได้ตื่นเต้นหรอกนะ!"},
       {n:"fah",f:"flustered",l:"casual",t:"…นาย ถ่ายรูปฟ้าคู่กับสัญญาให้หน่อยสิ จะส่งให้ยายดู ห้ามบอกใครนะ!"}]};
{const _s=ACT.pspsign;ACT.pspsign=function(d){const f=G&&G.F[d.v],had=!!(f&&pspOf(G,f));const r=_s.apply(this,arguments);if(!f||had||!pspOf(G,f))return r;
  const D=PSP[pspOf(G,f).k],R=PSP_REACT[f.id]||[{n:"nar",t:`${f.name}ยิ้มกว้าง ถือสัญญาไว้แน่นกว่าถือนวม`}];UI.modal=null;
  playScene([{n:"nar",t:`${D.ic} ${D.n} มาเซ็นสัญญากับ${f.name}ถึงค่าย`},...R],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"casual"});return r;};}
{const _o=ACT.spopen;ACT.spopen=function(){const S=G&&spbState(G);if(S&&!S.intro){S.intro=1;save();UI.modal=null;
    playScene([{n:"coach",t:G=>`${ME(G)} มานี่หน่อย สปอนเซอร์มีสองแบบ อย่าเอาไปปนกันล่ะ`},
      {n:"coach",t:"แบบแรก 🏠 ของทั้งค่าย แปะโลโก้ที่ป้ายหน้าค่ายกับเสื้อทีม ค่ายยิ่งดัง เจ้าใหญ่ยิ่งมาหา"},
      {n:"coach",t:"แบบที่สอง 👤 ของนักมวยคนเดียว ร้านค้าเขาดูฝีมือ ชนะบ่อย ได้เข็มขัด เดี๋ยวก็มาเคาะประตูเอง"},
      {n:"coach",t:"เงินยิ่งเยอะ เงื่อนไขยิ่งเยอะ อ่านแถบสีส้มก่อนเซ็นทุกครั้ง …ครูเคยเซ็นไม่อ่านมาแล้วหนนึง อย่าถามต่อ"}],()=>{_o.apply(this,[]);},{bg:"camp",look:"casual"});return;}
  return _o.apply(this,arguments);};}
{const _pw=pspWeek;pspWeek=function(G){const before=Object.assign({},(spbState(G).pd)||{});const r=_pw.apply(this,arguments);const after=spbState(G).pd||{};
  for(const id of Object.keys(before))if(!after[id]&&G.F[id]&&PSP[before[id].k]&&typeof addMail==="function"){const D=PSP[before[id].k];addMail(G,{kind:"spb",from:D.n,title:`ถอนสัญญากับ${G.F[id].name}แล้ว`,body:`ไม่ผ่านเงื่อนไข "${D.cost[D.cost.length-1]}" สองรอบติด เราขอยุติสัญญา ไว้ผลงานดีขึ้นค่อยคุยกันใหม่`});}return r;};}
{const _bw=spbWeek;spbWeek=function(G){const before=((G.spb&&G.spb.deals)||[]).slice();const r=_bw.apply(this,arguments);const after=(G.spb&&G.spb.deals)||[];
  for(const d of before)if(!after.includes(d)&&SPB[d.k]&&d.miss>=2&&typeof addMail==="function")addMail(G,{kind:"spb",from:SPB[d.k].n,title:"ถอนสัญญาสปอนเซอร์ค่าย",body:`ไม่ผ่านเงื่อนไข "${SPB[d.k].cost[0]}" สองรอบติด เราขอยุติสัญญาฤดูกาลนี้ ช่องสปอนเซอร์ค่ายว่างให้เลือกเจ้าใหม่ได้`});return r;};}

/* v1.91.499 cognitive-load pass (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน")
   · a big-fight week stays about the fight: errands, quizzes and escaped animals wait one week (their deadlines move with them)
   · Kru Daeng teaches at most one new feature a week */
const BIG_TIERS={semi:1,final:1,tigerfin:1,region:1,beast:1};
function bigWeek(G){if(!G)return false;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return true;
  return (G.bookings||[]).some(b=>b.week===G.week&&BIG_TIERS[b.tier]);}
const holdable=m=>m&&(m.kind==="quiz"||m.kind==="job"||(m.kind==="quest"&&m.repeat));
{const _am=addMail;addMail=function(G,m){if(G&&!G.casual&&holdable(m)&&!m.held&&bigWeek(G)){G.mailHold=G.mailHold||[];m.held=1;m.dExp=m.exp!=null?m.exp-G.week:null;G.mailHold.push(m);return m;}
  return _am.apply(this,arguments);};}
{const _mw=mailWeekly;mailWeekly=function(G){if(G&&G.mailHold&&G.mailHold.length&&!bigWeek(G)){const H=G.mailHold;G.mailHold=[];
    for(const m of H){if(m.dExp!=null)m.exp=G.week+m.dExp;delete m.dExp;addMail(G,m);}}return _mw.apply(this,arguments);};}
/* unlock.js loads after this file, so the lessons are wrapped once the whole script has run */
(typeof queueMicrotask==="function"?queueMicrotask:setTimeout)(()=>{for(const e of EVENTS)if(/^feat_/.test(e.id)&&!e.oneAWeek){const w=e.when;e.oneAWeek=1;
  e.when=G=>!!(G&&(G.featTw==null||G.featTw!==gameWeek(G))&&w(G));e.steps=[{fx:G=>{G.featTw=gameWeek(G);}},...e.steps];}});

/* v1.91.502 (Man): the Christmas event no longer needs the Discord code — every story save gets Kru Nuch's letter once, at a week's end
   (quietly in the mailbox, never on the camp view). Discord players already had it first; the code still works the same. */
{const _mw2=mailWeekly;mailWeekly=function(G){const r=_mw2.apply(this,arguments);
  try{if(G&&!G.casual&&typeof xmasOn==="function"&&xmasOn()&&!xmasOf(G)&&!(G.flags&&G.flags.xnuch)&&((G.season||1)>1||G.week>=3)){
    G.flags=G.flags||{};G.flags.xnuch=1;window.__xsrc="letter";xmasRedeem();}}catch(e){}return r;};}
