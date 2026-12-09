// v1.91.230 (Man): the Golden Tiger arc — it opens only once Fah and Ploy both train with us (and Ploy's knee has healed),
// then runs about a year on its own clock: Coach Kriangkrai on screen, a contract fight over Fah, four challenge bouts
// (Fah vs Baiyok, Ploy vs Petchara among them), a smear the player has to answer, and a 3-on-3 reckoning.
// Afterwards Petchara stays on as Golden Tiger's captain and Baiyok walks her own road, training as a guest at other gyms.
TIER.tiger={name:"ศึกท้าชนพยัคฆ์ทอง",win:16000,lose:7000,rep:3};
TIER.tigerfin={name:"ศึกปิดบัญชีศิริชัย × พยัคฆ์ทอง",win:30000,lose:12000,rep:5};
const TG_KR="โค้ชเกรียงไกร",TG_BOSS="เถ้าแก่เสือ";
const tgF=G=>(G.flags=G.flags||{});
const tgReady=G=>inCamp(G,"fah")&&inCamp(G,"ploy")&&G.flags&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0);
// arc clock in weeks since it opened (-1 = not open yet); starts the first week both are with us
function tgT(G){const F=tgF(G);if(F.tgAbs==null){if(!tgReady(G))return -1;F.tgAbs=absWeek(G);tgSquad(G);}return absWeek(G)-F.tgAbs;}
// Golden Tiger's two senior fighters besides the prodigies, so Kati and Mali have someone to answer (made once, matched to our best in each division)
const TG_SQUAD={A:["tg_A","อำพัน พยัคฆ์ทอง","อำพัน","#8a6d1f"],B:["tg_B","ทองกวาว พยัคฆ์ทอง","ทองกวาว","#a8461e"]};
function tgSquad(G){for(const div of ["A","B"]){const [id,full,name,color]=TG_SQUAD[div];if(G.F[id])continue;
  const src=roster(G).filter(f=>f.div===div).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||G.F[LEADS[div][0]];if(!src)continue;
  const f=baseFighter(id,{name,full,div,camp:"rival",color,potential:Math.min(20,(src.potential||16)),a:{}});
  for(const k in src.a)f.a[k]=Math.max(1,Math.min(20,src.a[k]-.4));f.lvl=Math.max(1,src.lvl||5);f.xp=0;f.canon=false;f.met=true;f.skills={...(src.skills||{})};f.elo=Math.max(1000,(src.elo||1200)-40);
  G.F[id]=f;G.rank=G.rank||{A:{},B:{}};G.rank[div]=G.rank[div]||{};G.rank[div][id]={pts:0,w:0,l:0,d:0};}
  if(typeof syncFighterAges==="function")syncFighterAges(G);}
const tgDone=G=>!!tgF(G).tgEnd;
const tgActive=G=>tgF(G).tgAbs!=null&&!tgDone(G);
const tgAvail=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const tgIsGT=f=>!!f&&f.camp==="rival"&&!f.indie&&!f.lab&&(f.prodigy||/^tg_/.test(f.id));
const tgPet=G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];return tgIsGT(f)?f:null;};
const tgBy=G=>{const id=G.prodigy&&G.prodigy.B,f=id&&G.F[id];return f&&f.camp!=="player"&&!(typeof byFree==="function"&&byFree(G))&&tgIsGT(f)?f:null;};
const tgTop=(G,div,excl=[])=>Object.values(G.F).filter(f=>tgIsGT(f)&&f.div===div&&!(f.injury>0)&&!excl.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||null;
const tgWeek=(G,a,b)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=44&&!isBooked(G,b,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
const tgWin=G=>G.week>=3&&G.week<=37; // challenges stay clear of the provincial finals
function tgBook(G,a,b,n,tier){const wk=tgWeek(G,a,b);if(!wk)return false;const T=TIER[tier||"tiger"];
  G.bookings.push({id:`tg${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier:tier||"tiger",rounds:5,win:T.win,lose:T.lose,tg:n});return wk;}
// who answers each challenge: 1 Kati vs their best A · 2 Fah vs Baiyok · 3 Ploy vs Petchara · 4 the manager's pick
function tgPair(G,n){
  if(n===1){const o=tgTop(G,G.F.kati.div,[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean));return tgAvail(G,"kati")&&o?{a:"kati",b:o.id}:null;}
  if(n===2){const o=tgBy(G)||tgTop(G,G.F.fah.div);return tgAvail(G,"fah")&&o?{a:"fah",b:o.id}:null;}
  if(n===3){const o=tgPet(G)||tgTop(G,G.F.ploy.div);return tgAvail(G,"ploy")&&o?{a:"ploy",b:o.id}:null;}
  return null;}
const TG_CH_AT=[0,7,14,21,28];
EVENTS.push(
 {id:"tg_gate",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=1&&!tgDone(G),steps:[
  {n:"nar",t:"บ่ายวันจันทร์ รถกระบะสีดำจอดหน้าค่ายศิริชัย ผู้ชายในเสื้อโปโลรีดเรียบเดินลงมา ถือแท็บเล็ตไว้ในมือ ไม่มองใครเลยนอกจากเวที"},
  {n:"npc",who:TG_KR,t:"เกรียงไกร โค้ชใหญ่พยัคฆ์ทอง ผมแวะมาดูว่าที่นี่มีอะไรดี ถึงได้ดึงนักมวยของผมไปได้ถึงสองคน"},
  {n:"fah",f:"angry",l:"casual",t:"ฟ้าไม่ใช่ของใครทั้งนั้นแหละ!"},
  {n:"npc",who:TG_KR,t:"เห็นไหม ยังพูดแทรกเหมือนเดิม …ที่นี่ไม่มีใครสอนมารยาทเลยสินะ"},
  {n:"ploy",f:"sad",l:"casual",t:"ที่นี่สอนให้พูดตอนเจ็บค่ะโค้ช ไม่ใช่ซ้อมต่อจนเอ็นเข่าขาด"},
  {n:"nar",t:"โค้ชเกรียงไกรมองเข่าของพลอยครู่หนึ่ง แล้วจดอะไรบางอย่างลงแท็บเล็ต"},
  {n:"npc",who:TG_KR,t:"ค่ายที่ปล่อยนักมวยงอแงแบบนี้ ผมเห็นมาเยอะ ปีเดียวก็ปิด …เจอกันบนเวทีครับ ผู้จัดการ"},
  {choice:[{t:"เชิญออกไปจากค่าย",fx:G=>{add(G,"fah","morale",4);add(G,"ploy","morale",4);},then:[{n:"coach",t:"ได้ยินแล้วนี่ ประตูอยู่ทางนั้น"},{n:"nar",t:"กะทิถือไม้กวาดยืนข้างครูแดง ทำหน้าเหมือนพร้อมจะใช้จริง"}]},
   {t:"ชวนเขาเข้ามาดูซ้อมให้เต็มตา",fx:G=>{add(G,"ploy","trust",3);},then:[{n:"nar",t:"เกรียงไกรยืนดูอยู่ห้านาที เห็นฟ้าหัวเราะกลางยกเพราะมะลิทำเป้าหล่น แล้วส่ายหน้าเดินกลับไปขึ้นรถ"},{n:"ploy",f:"happy",l:"casual",t:"เขาทนดูคนมีความสุขได้ไม่ถึงห้านาทีหรอก"}]}]},
  {n:"nar",t:"(เนื้อเรื่องค่ายพยัคฆ์ทองเริ่มแล้ว · ตลอดปีนี้พยัคฆ์ทองจะท้าชนค่ายเราเป็นระยะ)"}]},
 {id:"tg_contract",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=4&&G.seen.tg_gate&&!tgDone(G),steps:[
  {n:"nar",t:"ซองสีน้ำตาลประทับตราสำนักงานทนายความมาส่งถึงค่าย ข้างในเป็นหนังสือทวงค่าปรับผิดสัญญาของฟ้า ฿50,000 ภายในสามสัปดาห์"},
  {n:"fah",f:"sad",l:"casual",t:"…ฟ้าจ่ายค่าไถ่ไปแล้วนะ ทำไมยังมีอีก"},
  {n:"rin",f:"angry",t:"สัญญาฉบับนี้มีข้อเล็ก ๆ ท้ายหน้าว่า 'ค่าเสียโอกาสทางการตลาด' ไม่มีใครอ่านถึงตรงนั้นหรอกค่ะ ตั้งใจเขียนไว้แบบนี้"},
  {choice:[{t:"จ่ายให้จบ ไม่อยากให้ฟ้ากังวล (−฿50,000)",fx:G=>{G.cash-=50000;add(G,"fah","bond",4);tgF(G).tgContract="paid";},then:[{n:"fah",f:"sad",l:"casual",t:"…ฟ้าจะชกคืนให้ทุกบาทเลย สัญญา"},{n:"coach",t:"เงินหาใหม่ได้ ใจนักมวยหาใหม่ยากกว่า"}]},
   {t:"ให้รินอ่านสัญญาทุกบรรทัด หาทางสู้",fx:G=>{const F=tgF(G);F.tgContract="rin";F.tgContractAt=absWeek(G)+3;add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",t:"ขอสามสัปดาห์ค่ะ ฉันมีเพื่อนเรียนนิติฯ ที่ชอบอ่านสัญญาแปลก ๆ เป็นงานอดิเรก"}]},
   {t:"ไม่สนใจ เขาแค่ขู่",fx:G=>{G.rep=Math.max(0,G.rep-3);add(G,"fah","morale",-8);tgF(G).tgContract="ignored";},then:[{n:"nar",t:"สัปดาห์ต่อมา เพจข่าวมวยลงว่า 'ค่ายศิริชัยเบี้ยวหนี้ค่ายเก่าของนักมวย' ฟ้าอ่านแล้วซ้อมเงียบไปทั้งวัน"},{n:"fah",f:"sad",l:"casual",t:"…เพราะฟ้าคนเดียวเลย ค่ายถึงโดนด่า"}]}]}]},
 {id:"tg_contract_rin",pri:4,look:"casual",bg:"gym",when:G=>tgF(G).tgContract==="rin"&&absWeek(G)>=(tgF(G).tgContractAt||0),steps:[
  {n:"rin",f:"happy",t:"เจอแล้วค่ะ ค่าปรับในสัญญาเกินที่กฎหมายแรงงานกีฬาอนุญาตไปสามเท่า ข้อนั้นใช้บังคับไม่ได้ทั้งข้อ"},
  {n:"nar",t:"ทนายของพยัคฆ์ทองถอนหนังสือทวงภายในวันเดียว เพจข่าวมวยเอาไปลงต่อว่า 'ค่ายใหญ่ใช้สัญญาเอาเปรียบเด็ก'"},
  {n:"fah",f:"happy",l:"casual",t:"พี่รินนนน! ฟ้าจะซื้อชานมให้ทั้งเดือนเลย!"},{n:"rin",f:"flustered",t:"…เดือนเดียวก็พอค่ะ น้ำตาลเยอะ"},
  {fx:G=>{G.rep+=2;add(G,"fah","bond",5);add(G,"rin","bond",3);tgF(G).tgContract="won";}}]},
 // ---- four challenge letters
 ...[1,2,3,4].map(n=>({id:"tg_ch"+n,pri:3,look:"casual",bg:n===2||n===3?"night":"camp",
  when:G=>tgT(G)>=TG_CH_AT[n]&&!tgDone(G)&&tgWin(G)&&(n===1||tgF(G)["tgCh"+(n-1)])&&(n===4?roster(G).some(f=>tgAvail(G,f.id)):!!tgPair(G,n)),
  steps:[{inject:G=>tgChallenge(G,n)}]})),
 {id:"tg_smear",pri:4,look:"casual",bg:"market",when:G=>tgT(G)>=17&&tgF(G).tgCh2&&!tgDone(G),steps:[
  {n:"nar",t:"เช้าวันพุธ ตลาดทั้งตลาดยื่นมือถือให้กันดู คลิปสัมภาษณ์โค้ชเกรียงไกรบนเพจมวยดังมีคนดูแสนกว่าครั้ง"},
  {n:"npc",who:TG_KR,t:"(ในคลิป) พลอยเข่าพังเพราะซ้อมที่ค่ายเล็ก ๆ ไม่มีระบบ ไม่มีหมอ ไม่มีข้อมูล ผมเป็นห่วงเด็กคนนั้นจริง ๆ"},
  {n:"ploy",f:"sad",l:"casual",t:"…เข่าพี่ขาดตอนอยู่กับเขา เขาสั่งให้ซ้อมต่อเองกับปาก"},
  {n:"kati",f:"angry",l:"casual",t:"พูดกลับหัวกลับหางได้ยังไงคะ! คนดูในคลิปเชื่อกันหมดเลย!"},
  {choice:[{t:"แถลงข่าวพร้อมใบรับรองจากหมอที่รักษาพลอย",fx:G=>{const F=tgF(G);F.tgSmear="press";F.tgSmearAt=absWeek(G)+2;G.rep=Math.max(0,G.rep-2);},then:[{n:"nar",t:"วันแถลงข่าว นักข่าวถามแต่เรื่องเข่า พลอยตอบทุกคำถามเอง เสียงไม่สั่นสักคำ"},{n:"ploy",f:"sad",l:"casual",t:"…พูดเรื่องนี้ต่อหน้ากล้องยากกว่าขึ้นชกอีกนะ"}]},
   {t:"ให้รินสืบให้ถึงต้นตอ",fx:G=>{const F=tgF(G);F.tgSmear="rin";F.tgSmearAt=absWeek(G)+3;},then:[{n:"rin",f:"angry",t:"คนแบบนี้ต้องมีบันทึกการซ้อมเก็บไว้แน่ ๆ เขาจดทุกอย่าง ขอเวลาฉันสามสัปดาห์ค่ะ"}]},
   {t:"ไม่ตอบโต้ ปล่อยให้ผลงานพูดแทน",fx:G=>{const F=tgF(G);F.tgSmear="quiet";F.tgSmearAt=absWeek(G)+3;},then:[{n:"coach",t:"ก็ได้ แต่ระหว่างนี้คนที่ไม่รู้จักเราจะเชื่อเขาไปก่อน ทำใจไว้ด้วย"}]}]}]},
 {id:"tg_smear_end",pri:4,look:"casual",bg:"camp",when:G=>!!tgF(G).tgSmear&&!tgF(G).tgSmearDone&&absWeek(G)>=(tgF(G).tgSmearAt||0),steps:[{inject:G=>tgSmearEnd(G)}]},
 // ---- the reckoning: announced, then three bouts in one week
 {id:"tg_final",pri:4,look:"casual",bg:"ring",when:G=>!tgDone(G)&&tgF(G).tgCh4&&tgT(G)>=34&&absWeek(G)>=(tgF(G).tgFinalNext||0)&&tgWin(G)&&!tgF(G).tgFinalOn&&tgLineup(G).length>=3,steps:[{inject:G=>tgFinalSteps(G)}]},
 {id:"tg_final_res",pri:6,look:"fight",bg:"ring",when:G=>{const F=tgF(G);return !!F.tgFinalOn&&((F.tgFinalR||[]).length>=3||!G.bookings.some(b=>b.tg==="fin"));},steps:[{inject:G=>tgFinalResult(G)},{fx:G=>{delete G.seen.tg_final_res;delete G.seen.tg_final;}}]},
 {id:"tg_after",pri:4,look:"casual",bg:"market",when:G=>tgF(G).tgEnd==="won"&&absWeek(G)>=(tgF(G).tgEndAbs||0)+2,steps:[
  {n:"nar",t:"สองสัปดาห์หลังศึกปิดบัญชี ป้ายผ้าหน้าค่ายพยัคฆ์ทองถูกปลดลง ป้ายใหม่เขียนด้วยลายมือว่า 'ซ้อมหนักได้ พักได้ เจ็บต้องบอก'"},
  {n:"npc",who:"เพชรา",t:"ฉันเขียนเองค่ะ เถ้าแก่ยอมให้ติดไว้ …หลังจากโค้ชเกรียงไกรขึ้นรถกลับกรุงเทพฯ ไปเมื่อวานซืน"},
  {n:"ploy",f:"happy",l:"casual",t:"เพชรา… เธอไม่ย้ายออกมาจริง ๆ เหรอ ที่นี่มีที่ว่างนะ"},
  {n:"npc",who:"เพชรา",t:"ไม่ค่ะพี่ เด็กฝึกสิบเอ็ดคนยังวิ่งตอนเช้ากับฉันทุกวัน พยัคฆ์ทองไม่ได้มีแค่เถ้าแก่กับโค้ช …มันมีพวกเขาด้วย"},
  {n:"npc",who:"เพชรา",t:"ปีหน้าฉันจะพาพยัคฆ์ทองที่ดีกว่าเดิมมาชกกับพี่ ถ้าแพ้อีก ก็จะไม่มีใครถูกด่าหน้าตลาดแล้ว"},
  {n:"kati",f:"happy",l:"casual",t:"งั้นหนูจะไปเชียร์เด็กฝึกค่ายพี่ด้วยนะคะ! …แต่ถ้าเจอกันบนเวที หนูไม่ออมมือนะ"},
  {n:"nar",t:"(เพชราอยู่พยัคฆ์ทองต่อในฐานะกัปตัน · โค้ชเกรียงไกรออกจากเชียงใหม่ไปแล้ว)"}]}
);

function tgChallenge(G,n){const F=tgF(G);F["tgCh"+n]=1;
  const head={1:[{n:"nar",t:"จดหมายปิดผนึกด้วยครั่งสีทอง หัวกระดาษพิมพ์รูปเสือคำราม ส่งตรงถึงห้องผู้จัดการ"},{n:"npc",who:TG_BOSS,t:"(จดหมาย) ค่ายศิริชัยดึงคนของผมไปสองคน ก็ต้องรับผลบนเวที พยัคฆ์ทองขอท้าชนกะทิ นักมวยคนแรกของค่ายคุณ"}],
   2:[{n:"nar",t:"คืนวันศุกร์ มีโน้ตเหน็บไว้ที่กระสอบทรายหลังค่าย ลายมือเรียบตรงเหมือนพิมพ์"},{n:"npc",who:"ใบหยก",t:"(โน้ต) โค้ชสั่งให้ท้าฟ้า ฉันไม่ได้อยากชกเพราะโค้ชสั่ง …แต่ฉันอยากรู้ว่าวันนี้ฟ้าเก่งขึ้นแค่ไหน"},{n:"fah",f:"surprised",l:"casual",t:"ใบหยกเขียนโน้ตเองเหรอเนี่ย! เมื่อก่อนเขาไม่เคยเขียนอะไรนอกจากตารางซ้อมเลยนะ"}],
   3:[{n:"nar",t:"เพชรามายืนรอหน้าค่ายตอนพลบค่ำ ยังใส่ชุดดำขลิบทอง ข้างหลังมีเด็กฝึกพยัคฆ์ทองสองคนแอบมองอยู่"},{n:"npc",who:"เพชรา",t:"เถ้าแก่ให้ฉันมาท้าพี่พลอยค่ะ …ฉันจะไม่โกหกว่าไม่อยาก ฉันอยากชกกับพี่ตั้งแต่ตอนพี่ยังเป็นกัปตัน"},{n:"ploy",f:"sad",l:"casual",t:"ตอนนั้นพี่ไม่เคยมองเธอเลยสินะ เพชรา"},{n:"npc",who:"เพชรา",t:"มองตอนนี้ก็ยังไม่สายค่ะ"}],
   4:[{n:"nar",t:"เถ้าแก่เสือมาถึงค่ายด้วยตัวเอง ยืนอยู่หลังรั้ว ไม่ยอมก้าวเข้ามา"},{n:"npc",who:TG_BOSS,t:"นัดสุดท้ายก่อนปิดบัญชีกัน ส่งใครมาก็ได้ ผมให้คุณเลือกเอง …ให้คนทั้งจังหวัดเห็นว่าเลือกผิดแล้วเจ็บยังไง"}]}[n];
  if(n<4){const p=tgPair(G,n),o=p&&G.F[p.b];if(!p)return head;
    const vs=n===2&&tgBy(G)&&o.id===tgBy(G).id?"ใบหยก":n===3&&tgPet(G)&&o.id===tgPet(G).id?"เพชรา":o.name;
    return [...head,{choice:[{t:`รับคำท้า: ${G.F[p.a].name} ปะทะ ${vs}`,fx:G2=>{const wk=tgBook(G2,p.a,p.b,n);tgF(G2)["tgAcc"+n]=!!wk;if(!wk){delete tgF(G2)["tgCh"+n];delete G2.seen["tg_ch"+n];}/* calendar full: the letter comes again next week */},then:[{n:"nar",t:`(ไฟต์ ${TIER.tiger.name} · ${G.F[p.a].name} ปะทะ ${vs} · อีกสองสามสัปดาห์ · ชนะได้เงินก้อนและชื่อเสียง)`}]},
      {t:"ปฏิเสธ ยังไม่ใช่เวลา",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"nar",t:"วันรุ่งขึ้น เถ้าแก่เสือให้สัมภาษณ์ว่า 'ค่ายศิริชัยไม่กล้ารับคำท้า' คนในตลาดพูดกันไปอีกหลายวัน"}]}]}];}
  const PX=[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean),picks=roster(G).filter(f=>tgAvail(G,f.id)).map(f=>({f,o:tgTop(G,f.div,PX)})).filter(x=>x.o).sort((x,y)=>ovr(y.f.a)-ovr(x.f.a)).slice(0,3);
  return [...head,{choice:[...picks.map(({f,o})=>({t:`ส่ง${f.name} (ปะทะ ${o.name})`,fx:G2=>{const wk=tgBook(G2,f.id,o.id,4);tgF(G2).tgAcc4=!!wk;if(!wk){delete tgF(G2).tgCh4;delete G2.seen.tg_ch4;}},then:[{n:"coach",t:`ได้ ${f.name}ขึ้นแทนค่าย บอกเถ้าแก่ไปว่าเราไม่ได้เลือกผิด`}]})),
    {t:"ไม่รับ",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"npc",who:TG_BOSS,t:"ฮึ! รู้ตัวดีนี่"}]}]}];}

// results of tagged bouts (called from the fight screen before the prodigy and Vector lines)
function tgRecord(G,b,res){const F=tgF(G),W=res==="W";F.tgB=F.tgB||[];if(F.tgB.includes(b.id))return;F.tgB.push(b.id);if(F.tgB.length>20)F.tgB.shift();/* one result per booking */
  if(typeof prodCount==="function"&&G.prodigy&&(b.b===G.prodigy.A||b.b===G.prodigy.B))prodCount(G,b.a);
  if(b.tier==="tigerfin"){F.tgFinalR=(F.tgFinalR||[]).concat([{a:b.a,b:b.b,w:W,id:b.id}]);return;}
  F.tgW=(F.tgW||0)+(W?1:0);F.tgL=(F.tgL||0)+(W?0:1);}
function tigerResultScene(G,b,win){if(!b||!b.tg)return null;const me=b.a,W=win==="A";
  if(b.tier==="tigerfin"){
    return [{n:"nar",t:W?`${G.F[me].name}ชนะ! ฝั่งศิริชัยลุกขึ้นยืนทั้งแถว`:`${G.F[me].name}แพ้… อัฒจันทร์ฝั่งพยัคฆ์ทองโห่ร้องลั่น`}];}
  const by=G.prodigy&&b.b===G.prodigy.B,pet=G.prodigy&&b.b===G.prodigy.A;
  if(me==="fah"&&by)return W?[{n:"nar",t:"เสียงระฆังจบ ใบหยกยืนหอบอยู่มุมตัวเอง แล้วเดินข้ามเวทีมาชนนวมกับฟ้าเอง ไม่มีใครสั่ง"},{n:"npc",who:"ใบหยก",t:"เตะหมุนลูกนั้น… โค้ชบอกว่าเป็นท่าโชว์ไร้สาระ แต่มันโดนฉันจริง ๆ"},{n:"fah",f:"happy",l:"fight",t:"เพราะฟ้าซ้อมด้วยความสนุกไง! ลองบ้างสิ ใบหยก"},{n:"nar",t:"ฝั่งพยัคฆ์ทอง โค้ชเกรียงไกรปิดแท็บเล็ตเสียงดัง แล้วเดินออกจากสนามไปก่อน"}]
    :[{n:"nar",t:"ใบหยกชนะคะแนน แต่ไม่ยกมือขึ้นฉลอง เธอหันไปมองมุมของโค้ชเกรียงไกร ที่พยักหน้าครั้งเดียวแล้วหันไปคุยโทรศัพท์"},{n:"fah",f:"flustered",l:"fight",t:"ชนะแล้วยังไม่มีใครกอดเลย… ใบหยก ถ้าวันไหนอยากมีคนกอด ฟ้าอยู่ตรงนี้นะ"},{n:"npc",who:"ใบหยก",t:"…ไฟต์หน้าฉันจะไม่ชกเพื่อให้เขาพยักหน้าแล้ว"}];
  if(me==="ploy"&&pet)return W?[{n:"nar",t:"พลอยชนะ แต่เป็นคนแรกที่ก้มลงพยุงเพชราให้ลุกขึ้น ทั้งสองคนยืนพิงกันกลางเวทีอยู่นาน"},{n:"npc",who:"เพชรา",t:"พี่ยังเก่งเหมือนเดิม …ไม่สิ เก่งกว่าเดิม ตอนอยู่พยัคฆ์ทองพี่ไม่เคยชกแบบสนุกขนาดนี้"},{n:"ploy",f:"happy",l:"fight",t:"เพราะตอนนี้พี่ไม่ได้ชกเพื่อพิสูจน์ว่าตัวเองไม่ใช่ของเสียแล้วไง"}]
    :[{n:"nar",t:"เพชราชนะคะแนนเฉียดฉิว เถ้าแก่เสือปรบมือดังที่สุดในสนาม แต่เพชรากลับเดินไปหาพลอยก่อน"},{n:"npc",who:"เพชรา",t:"เข่าพี่ยังไม่ร้อยเปอร์เซ็นต์ใช่ไหม ฉันรู้สึกได้ตั้งแต่ยกสอง …นัดหน้าฉันอยากเจอพี่ตอนเต็มร้อย"},{n:"ploy",f:"sad",l:"fight",t:"…งั้นนัดหน้าเตรียมตัวไว้ให้ดี"}];
  return W?[{n:"nar",t:`${G.F[me].name}ชนะ! เถ้าแก่เสือลุกออกจากที่นั่งก่อนกรรมการจะประกาศผลเสียอีก`},{n:"coach",t:"เห็นไหม ค่ายเล็กก็ล้มเสือได้"}]
    :[{n:"nar",t:`${G.F[me].name}แพ้ เถ้าแก่เสือยืนยิ้มให้กล้องหน้าเวที`},{n:"npc",who:TG_BOSS,t:"ค่ายศิริชัยก็แค่นี้แหละครับ!"},{n:"coach",t:"ปล่อยเขาพูดไป เราจดไว้แล้วว่าต้องแก้อะไร"}];}

function tgSmearEnd(G){const F=tgF(G),m=F.tgSmear;F.tgSmearDone=1;
  if(m==="press"){G.rep+=6;add(G,"ploy","trust",4);
    return [{n:"nar",t:"หมอกระดูกที่รักษาพลอยโพสต์ใบรับรองตามมา ระบุวันที่เอ็นเข่าฉีก ตรงกับตอนที่พลอยยังอยู่พยัคฆ์ทองทุกวัน"},{n:"nar",t:"เพจมวยที่เคยแชร์คลิปโค้ชเกรียงไกรลงคำขอโทษ ยอดแชร์มากกว่าคลิปเดิมสองเท่า"},{n:"ploy",f:"happy",l:"casual",t:"ครั้งแรกที่ความจริงเรื่องเข่าพี่มีคนฟัง …ขอบใจที่ยืนข้างพี่หน้ากล้อง"}];}
  if(m==="rin"){G.rep+=7;add(G,"rin","trust",4);add(G,"ploy","bond",5);
    return [{n:"rin",f:"happy",t:"ได้มาแล้วค่ะ บันทึกการซ้อมของพยัคฆ์ทองย้อนหลังสองปี มีคนในค่ายส่งมาให้ ไม่ขอบอกชื่อ"},{n:"nar",t:"ในบันทึกวันที่พลอยเจ็บ มีลายมือโค้ชเกรียงไกรเขียนไว้ชัดเจน: 'เจ็บเข่า — ซ้อมต่อ ห้ามพัก'"},{n:"nar",t:"รินส่งบันทึกหน้านั้นให้สมาคมมวยจังหวัดและนักข่าว เถ้าแก่เสือต้องออกมาบอกว่าตัวเองไม่รู้เรื่อง"},{n:"ploy",f:"sad",l:"casual",t:"…เขาเขียนไว้จริง ๆ ด้วย พี่นึกว่าตัวเองจำผิดมาตลอด"},{n:"rin",f:"angry",t:"พี่จำไม่ผิดค่ะ ตอนนี้ทั้งจังหวัดรู้แล้ว"}];}
  G.rep=Math.max(0,G.rep-3);add(G,"ploy","morale",-5);
  return [{n:"nar",t:"สามสัปดาห์ผ่านไป นักเรียนสองคนขอย้ายไปเรียนที่อื่นเพราะพ่อแม่เป็นห่วงเรื่องในคลิป"},{n:"ploy",f:"sad",l:"casual",t:"ไม่ต้องห่วงพี่หรอก พี่ชินแล้วที่คนพูดถึงเข่าพี่ผิด ๆ"},{n:"coach",t:"เงียบแล้วเจ็บน้อยกว่าก็จริง แต่บางทีคนในค่ายเราต้องการให้มีใครพูดแทนนะ"}];}

function tgLineup(G){const L=[],used=[];const pet=tgPet(G),by=tgBy(G);
  const take=(me,o)=>{if(me&&o&&tgAvail(G,me)&&!used.includes(me)&&!used.includes(o.id)){L.push({a:me,b:o.id});used.push(me,o.id);}};
  take("ploy",pet||tgTop(G,G.F.ploy.div,used));take("fah",by||tgTop(G,G.F.fah.div,used));
  for(const f of roster(G).sort((x,y)=>ovr(y.a)-ovr(x.a)))if(L.length<3)take(f.id,tgTop(G,f.div,used));
  return L;}
function tgFinalSteps(G){const F=tgF(G),L=tgLineup(G),again=(F.tgFinalTry||0)>0;
  const nm=p=>{const o=G.F[p.b];return G.prodigy&&p.b===G.prodigy.A?"เพชรา":G.prodigy&&p.b===G.prodigy.B?"ใบหยก":o.name;};
  return [{n:"nar",t:again?"สองเดือนหลังจากแพ้ศึกปิดบัญชี เถ้าแก่เสือส่งจดหมายฉบับเดิมมาอีกครั้ง คราวนี้มีคำว่า 'แก้มือ' เขียนด้วยปากกาแดง":"เถ้าแก่เสือแถลงข่าวกลางเวทีจังหวัด ข้างตัวมีโค้ชเกรียงไกรถือแท็บเล็ต"},
   {n:"npc",who:TG_BOSS,t:"ศึกปิดบัญชี! พยัคฆ์ทองสามคน ศิริชัยสามคน ชนะสองในสามเอาไปเลย ตำแหน่งค่ายอันดับหนึ่งของจังหวัด!"},
   {n:"npc",who:TG_KR,t:"และถ้าศิริชัยชนะ …ผมจะไม่คุมค่ายพยัคฆ์ทองอีก ผมมั่นใจในระบบของผม"},
   {n:"ploy",f:"happy",l:"casual",t:"รับค่ะ ฉันขอเจอเพชรา"},{n:"fah",f:"angry",l:"casual",t:"ฟ้าขอใบหยก! ครั้งนี้ฟ้าจะชกให้ใบหยกเห็นว่าชกแบบมีความสุขมันแรงแค่ไหน"},
   {choice:[{t:`รับคำท้า: ${L.map(p=>`${G.F[p.a].name}–${nm(p)}`).join(" · ")}`,fx:G2=>{const F2=tgF(G2),n0=G2.bookings.length;let ok=true;
       for(const p of L)if(!tgBook(G2,p.a,p.b,"fin","tigerfin")){ok=false;break;}
       if(!ok){G2.bookings.length=n0;F2.tgFinalNext=absWeek(G2)+2;delete G2.seen.tg_final;return;}
       F2.tgFinalOn=1;F2.tgFinalR=[];F2.tgFinalTry=(F2.tgFinalTry||0)+1;},
     then:[{n:"nar",t:`(${TIER.tigerfin.name} · สามไฟต์ในสองสามสัปดาห์ข้างหน้า · ชนะสองในสามคือชนะ)`}]},
    {t:"ขอเวลาเตรียมตัวอีกหน่อย",fx:G2=>{tgF(G2).tgFinalNext=absWeek(G2)+4;delete G2.seen.tg_final;},then:[{n:"npc",who:TG_BOSS,t:"สี่สัปดาห์! มากกว่านั้นถือว่าศิริชัยยอมแพ้"}]}]}];}
function tgFinalResult(G){const F=tgF(G),R=F.tgFinalR||[],w=R.filter(r=>r.w).length,won=w>=2;F.tgFinalOn=0;
  if(won){F.tgEnd="won";F.tgEndAbs=absWeek(G);G.rep+=6;G.flags.tgTop=G.season||1;
    return [{n:"nar",t:`ศึกปิดบัญชีจบ ${w} ต่อ ${3-w} ศิริชัยชนะ! ครูแดงยืนนิ่งอยู่มุมเวที ก่อนเอาผ้าขนหนูปิดหน้า`},
     {n:"npc",who:TG_BOSS,t:"(ต่อหน้ากล้อง) …โค้ชเกรียงไกร ผมจะทำตามที่สัญญาไว้ ตั้งแต่วันนี้คุณไม่ต้องมาที่ค่ายแล้ว"},
     {n:"npc",who:TG_KR,t:"ตัวเลขผมไม่ผิด …ผมแค่ไม่ได้นับเรื่องที่นับไม่ได้"},
     {n:"ploy",f:"happy",l:"fight",t:"เรื่องที่นับไม่ได้ ก็คือคนที่อยู่ข้างมุมเราไงคะโค้ช"},
     {n:"fah",f:"happy",l:"fight",t:"ฟ้าขอเต้นนะ! วันนี้ไม่มีใครห้ามฟ้าแล้ว!"},
     {n:"nar",t:"(ค่ายศิริชัยได้ตำแหน่งค่ายอันดับหนึ่งของจังหวัด · ชื่อเสียง +6)"}];}
  if((F.tgFinalTry||0)>=2){F.tgEnd="lost";F.tgEndAbs=absWeek(G);G.rep=Math.max(0,G.rep-3);
    return [{n:"nar",t:`ศึกแก้มือจบ ${w} ต่อ ${3-w} พยัคฆ์ทองชนะอีกครั้ง`},{n:"npc",who:"เพชรา",t:"(ข้างเวที) ชนะแล้ว แต่ฉันไม่ได้รู้สึกเหมือนชนะเลย …ค่ายพี่สู้แบบที่ฉันอยากสู้"},
     {n:"coach",t:"แพ้สองหนก็เจ็บ แต่เวทียังอยู่ คนของเรายังอยู่ครบ ปีหน้าเราขึ้นไปใหม่"},{n:"nar",t:"(เนื้อเรื่องพยัคฆ์ทองปีนี้จบลง · เพชรายังเป็นกัปตันพยัคฆ์ทอง)"}];}
  F.tgFinalNext=absWeek(G)+10;/* v1.91.256 (Man): no empty half-year — the rematch comes in about ten weeks */G.rep=Math.max(0,G.rep-4);
  return [{n:"nar",t:`ศึกปิดบัญชีจบ ${w} ต่อ ${3-w} พยัคฆ์ทองชนะ เถ้าแก่เสือชูมือโค้ชเกรียงไกรขึ้นกลางเวที`},
   {n:"npc",who:TG_KR,t:"ระบบชนะความรู้สึกเสมอ จำไว้นะครับผู้จัดการ"},
   {n:"ploy",f:"sad",l:"fight",t:"…ขอโทษนะทุกคน"},{n:"kati",f:"angry",l:"fight",t:"ไม่ต้องขอโทษค่ะพี่! อีกสองเดือนเราขอแก้มือ!"},
   {n:"nar",t:"(ชื่อเสียง −4 · พยัคฆ์ทองจะท้าแก้มืออีกครั้งในราวสองเดือน)"}];}
