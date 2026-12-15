/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
const FEAT_NAME={gift:"ของขวัญ",staff:"ทีม",fac:"อัปเกรด",dgift:"กล่องของขวัญประจำวัน",cards:"การ์ด",merch:"สินค้า",decor:"ตกแต่ง",hall:"ถ้วย"};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;const w=FEAT_WK[k];if(w==null)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean))return true; /* v1.91.488: …or with the first achievement badge */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?'<i class="ftnew">ใหม่</i>':"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","ทั้งสัปดาห์เด็ก ๆ ซ้อมหนัก ของเล็ก ๆ น้อย ๆ ก็ทำให้ใจชื้นได้นะ"],["coach","หน้าตัวละครมีปุ่ม \"ของขวัญ\" แล้ว ให้ได้คนละครั้งต่อสัปดาห์ ให้ของที่เขาชอบ ความสนิทจะขึ้นเร็วกว่าของทั่วไป"]],
 staff:[["coach","ค่ายเริ่มมีชื่อ เด็กแถวนี้มาถามเรื่องเรียนมวยกันแล้ว"],["coach","หน้าจัดการค่ายมีแท็บ \"ทีม\" ไว้ดูนักเรียนกับจ้างครูมาช่วย และแท็บ \"อัปเกรด\" ไว้ซ่อมค่ายทีละอย่าง ไม่ต้องรีบทำทีเดียว"]],
 dgift:[["coach","ตั้งแต่สัปดาห์นี้ มุมขวาบนจะมีกล่องของขวัญ กดรับได้วันละครั้ง"],["coach","บางวันได้เงิน บางวันได้ของ เปิดเกมมาก็กดรับไว้ก่อน"]],
 cards:[["coach","ครูชอบเก็บรูปช่วงเวลาสำคัญของค่ายไว้ ตอนนี้มันกลายเป็นการ์ดแล้ว"],["coach","การ์ดติดให้นักมวยได้ ช่วยให้ซ้อมได้ผลขึ้น ดูได้ที่การ์ดซ้อมของแต่ละคน และอัลบั้มการ์ดในหน้าตัวละคร"]],
 merch:[["coach","คนในตำบลเริ่มถามหาเสื้อค่ายศิริชัยแล้ว รู้ไหม"],["coach","แท็บ \"สินค้า\" ในหน้าจัดการค่าย ไว้ทำของขายเป็นรายได้เสริม ลองทำชิ้นเล็ก ๆ ก่อน"]],
 decor:[["coach","ค่ายของปู่ดูโทรมไปหน่อยนะ ลองแต่งให้น่าอยู่ขึ้นไหม"],["coach","แท็บ \"ตกแต่ง\" เปลี่ยนต้นไม้ เวที ลู่วิ่งได้ ค่ายสวยขึ้น คนก็อยากมาเรียนมากขึ้น"]],
 hall:[["coach","ถ้วยกับเกียรติบัตรทุกใบ ครูตั้งไว้ในห้องถ้วยรางวัลให้แล้ว"],["coach","แท็บ \"ถ้วย\" ในหน้าจัดการค่าย ดูของที่ได้ และเกียรติบัตรที่ยังขาดอยู่"]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;}},{n:"nar",t:`ครูแดงเดินมาหาพร้อมสมุดเล่มเก่า · เปิดใหม่: ${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"ค่ายเรามีนักมวยสองคนแล้ว ให้ซ้อมคู่กันสิ คนเดียวเตะกระสอบ มันไม่สวนกลับ"},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"หน้าฝึกมีปุ่ม \"คู่ซ้อม\" แตะหน้าสองคนให้เป็นคู่ ใครเก่งอะไรก็สอนกัน โตเร็วขึ้น ซ้อมคู่เดิมนาน ๆ จะเข้าขากันมากขึ้น"},
   {n:"coach",t:"ขี้เกียจจัดเองก็กด \"จับคู่อัตโนมัติ\" ได้ ครูจัดให้"}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}
