/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"เวทีบนเรือ โคลงเคลง",d:"เตะพลาดง่าย · หมดแรงเร็วทั้งคู่"},
 dirt:{n:"เวทีดินหน้าวัด",d:"หลบยากทั้งคู่ · เข่าเข้าง่าย"},
 slope:{n:"ลานดินลาดเขา",d:"เตะเสียหลักง่ายทั้งคู่ · หมัดหนักขึ้น"},
 dim:{n:"โกดังไฟสลัว",d:"ออกอาวุธพลาดง่ายทั้งคู่"},
 lot:{n:"ลานจอดรถเที่ยงคืน",d:"อากาศเย็น · ศอกคมขึ้นทั้งคู่"},
 kids:{n:"เด็ก ๆ เชียร์ข้างเวที",d:"กำลังใจเรา +"},
 charity:{n:"กรรมการการกุศลเข้มงวด",d:"แยกคลินช์เร็ว · เข่าเข้ายากทั้งคู่"},
 fairloud:{n:"ลานงานวัด เสียงเพลงดัง",d:"ได้ยินเสียงมุมไม่ชัด · กำลังใจทั้งคู่ −"},
 wood:{n:"พื้นไม้ค่ายเก่า",d:"เท้ามั่นคง · เตะแม่นขึ้นทั้งคู่"},
 shop:{n:"หน้าร้านแคบ ๆ",d:"หลบยาก · คลินช์บ่อยทั้งคู่"},
 yard:{n:"ลานดินใต้ถุนบ้าน",d:"หลบยากทั้งคู่"},
 pier:{n:"ท่าเรือตอนตีสอง",d:"พื้นเปียก · เตะพลาดง่ายทั้งคู่"},
 lamp:{n:"ลานวัดใต้แสงตะเกียง",d:"ออกอาวุธพลาดง่ายทั้งคู่"},
 lotsouth:{n:"ลานจอดรถหน้าร้าน",d:"พื้นปูนร้อน · ฟื้นแรงช้าทั้งคู่"},
 monkey:{n:"ลิงป่วนข้างเวที",d:"เสียสมาธิง่าย · ออกอาวุธพลาดง่ายทั้งคู่"},
 track:{n:"พื้นยางสนามจักรยาน",d:"เท้าเบา · หลบง่ายทั้งคู่"},
 sand:{n:"เวทีบนหาด ทรายลึก",d:"เตะพลาดง่าย · ฟื้นแรงช้าทั้งคู่"},
 lights:{n:"แท่งไฟแยงตา",d:"ฝั่งเราออกอาวุธพลาดง่าย"},
 court:{n:"พื้นสนามบาส ลื่น",d:"เตะพลาดง่ายทั้งคู่"},
 gala_phone:{n:"ไฟฉายมือถือทั้งห้อง",d:"แสงน้อย แต่ทั้งค่ายเชียร์อยู่ · กำลังใจเรา +"},
 gala_lit:{n:"ไฟห้องจัดเลี้ยงกลับมาแล้ว",d:"ชกได้เต็มที่"},
 studio:{n:"ไฟสตูดิโอร้อนจัด",d:"ฟื้นแรงช้าทั้งคู่"},
 storm:{n:"ท่าเรือกลางพายุ",d:"ฝนตกหนัก · ทุกอาวุธพลาดง่ายทั้งคู่"},
 live:{n:"ไลฟ์สดกลางลานอยุธยา",d:"คนดูหลายหมื่น · กำลังใจทั้งคู่ +"}});
const EP_ARENA={n1:"boat",n2:"dirt",n3:"slope",n4:"dim",n5:"lot",i1:"kids",i2:"charity",i3:"fairloud",i4:"fairloud",i5:"wood",
 s1:"shop",s2:"yard",s3:"pier",s4:"lamp",s5:"lotsouth",c1:"monkey",c2:"track",c3:"sand",c4:"lights",c5:"court",
 fin_isan:"studio",fin_south:"storm",fin_central:"live"};
const EP_CONDFX={
 boat:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.05);S.brk*=.9;}},
 dirt:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.03);}},
 slope:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);ad(S,"dmg","punch",.04);}},
 dim:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lot:(A,B,ad)=>{for(const S of [A,B])ad(S,"dmg","elbow",.06);},
 kids:(A)=>{A.mor+=.05;},
 charity:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","knee",-.04);},
 fairloud:(A,B)=>{A.mor-=.03;B.mor-=.03;},
 wood:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",.03);},
 shop:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.02);}},
 yard:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)-.03;},
 pier:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.05);},
 lamp:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lotsouth:(A,B)=>{for(const S of [A,B])S.brk*=.9;},
 monkey:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.03);},
 track:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)+.03;},
 sand:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);S.brk*=.9;}},
 lights:(A,B,ad)=>{for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,-.03);},
 court:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.04);},
 gala_phone:(A,B,ad)=>{A.mor+=.06;for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.02);},
 gala_lit:()=>{},
 studio:(A,B)=>{for(const S of [A,B])S.brk*=.88;},
 storm:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.05);},
 live:(A,B)=>{A.mor+=.05;B.mor+=.05;}};

/* ---------- the bosses' own moves (opponent side only) ---------- */
const EP_SIG={
 ep_n5:{n:"ศอกรับจ้าง",d:"ศอกหนักผิดปกติ",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"หมัดไม่ถอดสูท",d:"หมัดหนักมาก แต่ฟื้นแรงช้า",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"คลินช์ค่าจ้าง",d:"เข่าในวงใน แม่นและหนัก",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"สายตาแมวมอง",d:"อ่านเกมขาด หลบเก่ง",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"มือขวาของหมี",d:"หมัดขวาหนัก",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"มือขวาคนใหม่",d:"หมัดขวาหนัก",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"กอดหมีขาว",d:"คลินช์แน่นจนหายใจไม่ออก · เข่าหนัก",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"สวนตามบท",d:"สวนกลับแม่น",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"ยิ้มใส่กล้อง",d:"ไม่ยอมเสียกำลังใจ · หลบเก่ง",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

/* what a bout of the story carries: the place, the boss move, and the edge the approach bought */
function epEdge(e,F,last){const id=e.id==="fin"?"fin_"+(e.__r||""):e.id,w=(e.__way&&e.__way.fx)||{};
  let cond=e.__cond!==undefined?e.__cond:("cond" in w?w.cond:EP_ARENA[id]);if(cond&&!RING_COND[cond])cond=null;
  const x={amor:(w.amor||0)+((last&&e.__ev)?e.__ev.amor:0),bmor:(w.bmor||0)+((last&&e.__ev)?e.__ev.bmor:0),intel:w.intel?1:0};
  return {cond:cond||undefined,sig:EP_SIG[F.qk]?F.qk:undefined,epx:x};}
{const af=applyFlavor;applyFlavor=function(F,b){af(F,b);if(!b)return;const A=F.A,B=F.B,ad=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  if(b.cond&&EP_CONDFX[b.cond])EP_CONDFX[b.cond](A,B,ad);
  if(b.sig&&EP_SIG[b.sig])EP_SIG[b.sig].fx(B,ad);
  const x=b.epx;if(x){A.mor+=x.amor||0;B.mor-=x.bmor||0;if(x.intel)for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,.03);}};}
/* pills on the pre-fight sheet */
function epPreHTML(b){if(!b||(!b.sig&&!b.epx&&!b.region))return "";const out=[];
  if(b.region&&b.cond&&RING_COND[b.cond])out.push(`<span class="pill sm red" title="${RING_COND[b.cond].d}">⚠ ${RING_COND[b.cond].n}</span>`);
  if(b.sig&&EP_SIG[b.sig])out.push(`<span class="pill sm red" title="${EP_SIG[b.sig].d}">💀 ${EP_SIG[b.sig].n}</span>`);
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"รู้ทางคู่ชก":x.bmor>=x.amor?"คู่ชกใจเสีย":"ทีมเราฮึด"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"ขึ้นเรือทางหน้า ท้าคนคุมบ่อนต่อหน้าคนดู",fx:{amor:.05,rep:1},then:[epN("ทั้งลำหันมามอง คนคุมบ่อนหัวเราะแล้วโยนนวมมาให้")]},
  {t:"ให้ลุงคำเทียบท้ายเรือ งัดตู้เหล็กก่อนใครรู้ตัว",fx:{skip:1,cost:8000},then:[epN("เรือลุงคำครูดข้างเรือบ่อนจนสีลอก ตู้เหล็กเปิดได้…แต่ยามคนที่เก่งที่สุดได้ยินเสียง เดินมาขวางทางออกพอดี")],wx:[epNpc("ลุงคำ","สีเรือข้าลอกไปแถบหนึ่ง ค่าซ่อมแปดพัน…คุ้ม")]},
  {t:"ให้กะทิเข้าไปดูสมุดบัญชีที่โต๊ะเจ้ามือ",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"สมุดหนี้ของปู่หนูก็หน้าตาแบบนี้เลยค่ะ…ทุกบรรทัดคือบ้านของใครสักคน"},{n:"kati",l:"casual",f:"angry",t:"คนคุมบ่อนยกการ์ดต่ำตอนเหนื่อย หนูเห็นตอนเขาไล่คนออกจากเรือ"}]}],
 n2:[{t:"ชกบนเวทีดินหน้าวัด ตามที่ครูแปงว่า",fx:{allySk:1},then:[epNpc("ครูแปง","ถอดรองเท้า ดินมันบอกเอ็งเองว่าจะยืนตรงไหน")]},
  {t:"ขอให้ชาวบ้านทั้งหมู่บ้านมายืนล้อมเวที",fx:{amor:.06,bmor:.06},then:[epN("ชาวบ้านถือไม้กวาดกับหม้อต้มเกลือมายืนล้อมเวทีดินจนแน่น ชายเสื้อหนังมองหน้ากันเอง")]},
  {t:"เอาโฉนดไปตรวจที่อำเภอก่อน แล้วค่อยกลับมา",fx:{skip:1,cost:5000},then:[epN("ที่ดินอำเภอยืนยันว่าเลขโฉนดปลอม คนถือแฟ้มคนหนึ่งได้ข่าวก็ขับรถหนีไปก่อน เหลือคนคุมที่ไม่ยอมถอย")]}],
 n3:[{t:"เดินขึ้นเขาทางหลัก ผ่านคนคุมทีละคน",fx:{amor:.04}},
  {t:"ให้น้ำผึ้งพาเดินทางลัดหลังสวน",fx:{skip:1,cond:"slope"},then:[epN("ทางลัดชันจนต้องเกาะรากทุเรียน พอโผล่ขึ้นมาก็เจอคนคุมคนสุดท้ายยืนรออยู่บนลานลาดเขาพอดี")]},
  {t:"แวะไหว้ศาลครูท่าเสากับกะทิก่อนขึ้นเขา",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"ครูท่าเสาคะ ขอยืมแรงหน่อยนะคะ วันนี้ไม่ได้มาชกเพื่อตัวเอง"}]}],
 n4:[{t:"พังประตูหน้าเข้าไปตรง ๆ",fx:{amor:.05},then:[epN("ประตูเหล็กล้มลงเสียงดังทั่วโรงงาน ยามทุกคนวิ่งออกมาพร้อมกัน")]},
  {t:"ตัดไฟโกดังแล้วเข้าทางหลัง",fx:{skip:1},then:[epN("ไฟดับทั้งโรงงาน ยามคนแรกวิ่งไปดูตู้ไฟ ทางหลังว่าง…แต่ในโกดังมืดจนมองเห็นแค่เงา")]},
  {t:"ให้ฟ้าแอบถอดสายหัวเทียนรถตู้สามคัน",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"รถตู้ป้ายดำจอดเฝ้า…ตอนเด็กคนทวงหนี้พ่อก็จอดรถแบบนี้หน้าโรงเรียนฟ้า ขอห้านาที"},{n:"nar",t:"รถตู้สามคันสตาร์ทไม่ติด ยามคนแรกวิ่งไปดูรถ ทางเข้าโกดังเหลือคนเฝ้าน้อยลง"}]}],
 n5:[{t:"รับคำท้า ไปตามนัดตรงเวลา",fx:{amor:.05}},
  {t:"ไปก่อนเวลาครึ่งชั่วโมง ดูทางหนีไว้ก่อน",fx:{bmor:.08},then:[epN("พอเฮียหลงมาถึง ทางออกทั้งสองทางมีคนของค่ายยืนอยู่แล้ว เขาหยุดเดินไปครึ่งก้าว")]},
  {t:"ให้ใบบัวพูดกับเฮียหลงก่อนเริ่ม",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","เฮียหลง นายของเฮียบ่เคยมาดูเฮียชกสักครั้งเลยใช่บ่เจ้า"),epNpc("เฮียหลง","…หุบปาก","hialong_angry")]}],
 i1:[{t:"ท้าแมวมองต่อหน้าผู้ปกครองทุกคน",fx:{rep:1,amor:.04}},
  {t:"ให้ครูสมพรอ่านข้อ 14.3 ให้ผู้ปกครองฟังก่อน",fx:{bmor:.1,allySk:1},then:[epNpc("ครูสมพร","ถ้าลูกเลิกก่อนสิบแปด พ่อแม่ต้องจ่ายคืนทุกบาทที่นาคาให้ บวกค่าปรับอีกสามเท่า…ใครอ่านข้อนี้แล้วบ้าง"),epN("ผู้ปกครองเงียบไปทั้งลาน แมวมองเริ่มเก็บแฟ้ม")]},
  {t:"ให้ทับทิมสอนเด็ก ๆ เตะสักสิบนาทีก่อนชก",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","ยกเข่าให้สูง ๆ แล้วเตะ! ดีคัก! พี่ทับทิมก็ซ้อมแบบนี้ตอนเท่าพวกเจ้าเด้อ"),epN("เด็กครึ่งลานย้ายมายืนข้างมุมค่ายศิริชัย")]},
  {t:"ให้มะลิคุยกับแม่ ๆ ที่ยืนท้ายลาน",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"แม่หนูก็ต้องเลี้ยงน้องคนเดียวค่ะ…ถ้าตอนนั้นมีคนเอาเงินก้อนมายื่นให้ แม่ก็อาจจะเซ็น"},{n:"mali",l:"casual",f:"happy",t:"แต่น้องหนูอยากชกเพราะอยากชก ไม่ใช่เพราะติดหนี้ใคร…อ่านสัญญาก่อนนะคะแม่"},epN("แม่สามคนพับใบสมัครเก็บใส่กระเป๋า")]}],
 i2:[{t:"ขึ้นชกแทนเด็กคนนั้นทันที",fx:{amor:.06}},
  {t:"ให้หมอแพรวเก็บหลักฐานให้ครบก่อน แล้วค่อยชก",fx:{allySk:1,bmor:.05},then:[epNpc("หมอแพรว","ชั่งน้ำหนัก ตรวจปัสสาวะ ถ่ายรูปตารางลดน้ำหนัก…เสร็จแล้ว ไปเลยค่ะ")]},
  {t:"ให้รินคุยกับหมอแพรวเรื่องตารางลดน้ำหนัก",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"ค่ายเก่าฉันก็เคยสั่งนักมวยที่เจ็บขึ้นชก…ฉันลาออกคืนนั้น ไม่ได้บอกลาใครเลย"},{n:"rin",l:"casual",f:"angry",t:"ข้อ 14.3 ในสัญญาเด็กคนนี้…คือข้อที่คุณเกริกเคยอยากให้ฉันเขียน นักมวยรับจ้างก็ลดน้ำหนักตามตารางเดียวกัน ยกสามเขาจะหมดแรง"}]}],
 i3:[{t:"ให้เสือด่างยืนเชียร์ที่มุมเรา",fx:{amor:.08},then:[epNpc("เสือด่าง","มุมนี้ข้าเคยยืนเชียร์ลูกข้า…วันนี้ข้าเชียร์ค่ายเอ็ง","suea")]},
  {t:"แกล้งทำเป็นจะขายตัวนักมวยให้นาคา ล่อให้เปิดซอง",fx:{skip:1,rep:-1},then:[epN("แมวมองเปิดซองเงินนับต่อหน้า พอรู้ว่าโดนหลอกก็โกรธจนส่งนักมวยรับจ้างคนเก่งที่สุดขึ้นมาทันที"),epN("คนในงานวัดบางคนเห็นค่ายศิริชัยนั่งคุยกับนาคา ซุบซิบกันไปทั้งลาน")]},
  {t:"ให้พลอยคุยภาษาโคราชกับพ่อแม่เด็กในงาน",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"ลูกหลานเฮาบ่ต้องขายให้ใครเด้อแม่ ซ้อมที่บ้านเฮาก็เป็นแชมป์ได้"},epN("พ่อแม่หลายคนคืนซองเงินให้แมวมองต่อหน้า")]}],
 i4:[{t:"ขึ้นชกให้พี่นิลเห็นเต็มตา",fx:{amor:.04}},
  {t:"ส่งข้อความหาพี่นิลก่อนขึ้นเวที",fx:{bmor:.08},then:[epN("พี่นิลอ่านข้อความแล้วคว่ำโทรศัพท์ลง ไม่ตอบ นักมวยนาคาที่นั่งข้าง ๆ หันมามองพี่นิลแปลก ๆ")]},
  {t:"ให้ทับทิมเดินไปนั่งข้างพี่นิลก่อนเริ่ม",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","พี่บ่ต้องพูดก็ได้เด้อ…ทับทิมแค่อยากนั่งตรงนี้สักนาที"),epNpc("พี่นิล","…นั่งไปสิ","nil")]}],
 i5:[{t:"ไล่คนของนาคาออกไปตรง ๆ",fx:{amor:.04}},
  {t:"ช่วยครูยกกระสอบทรายกลับลงจากรถก่อน",fx:{amor:.06,bmor:.06},then:[epN("ทุกคนในค่ายช่วยกันยกกระสอบลงทีละใบ คนของนาคายืนมองจนกระสอบใบสุดท้ายแขวนกลับที่เดิม")]},
  {t:"ให้ทับทิมเตะเป้าให้ครูดูท่าเตะของพ่อ",need:"tabtim",fx:{amor:.12},then:[epN("ครูมวยเฒ่าดูทับทิมเตะสามที แล้วหัวเราะทั้งน้ำตา \"เตะเหมือนพ่อเอ็งเปี๊ยบ ขาซ้ายลอยนิด ๆ ด้วย\"")]}],
 s1:[{t:"นั่งรอในร้านจนพวกมันมาเก็บเงิน",fx:{amor:.04}},
  {t:"ให้เจ๊ฮวยจ่ายเงินด้วยเหรียญบาททั้งถุง ถ่วงเวลา",fx:{bmor:.08,allySk:1},then:[epNpc("เจ๊ฮวย","นับให้ครบนะลื้อ อั๊วนับมาสามคืน"),epN("คนเก็บค่าคุ้มครองนับเหรียญจนเหงื่อแตก คนดูในร้านหัวเราะกันทั้งร้าน")]},
  {t:"ให้ฟ้าไปยืนบังประตูร้าน",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"ตอนฟ้าอายุสิบขวบ ก็ยืนบังประตูโรงเรียนแบบนี้แหละ…\"พรุ่งนี้ฟ้าเอาเงินมาเอง\""},{n:"fah",l:"casual",t:"วันนี้ไม่มีพรุ่งนี้แล้ว เจ๊ไม่ต้องจ่ายสักบาท"},epNpc("เจ๊ฮวย","อีหนู…ลื้อยืนเหมือนเสือเลยนะ"),epN("คนเก็บเงินหยุดอยู่หน้าร้าน มองลายเสือที่แขนฟ้าอยู่นาน แล้วหันไปเรียกคนชกของมันแทน")]},
  {t:"ให้ชบาพูดภาษาใต้ใส่พวกมันเร็ว ๆ",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","…หิดมาเก็บเงินร้านนี้ไม่ได้ ไปให้พ้น"),epN("ชายต่างชาติสองคนฟังไม่ออกสักคำ แต่เข้าใจทุกคำ")]}],
 s2:[{t:"ยืนเฝ้าหน้าบ้านแม่มะลิทั้งค่าย",fx:{amor:.05}},
  {t:"ตามรถกระบะไปดักที่ท่าเรือ",fx:{skip:1},then:[epN("ค่ายตามรถกระบะไปทันที่ท่าเรือ คนขับคนที่สองยังอยู่บนรถ ส่วนบ้านแม่มะลิเหลือแค่แม่นั่งเฝ้าคนเดียว")],wx:[epNpc("แม่มะลิ","…แม่นั่งกอดหม้อแกงรออยู่ใต้ถุนทั้งคืนเลยลูก")]},
  {t:"ให้มะลิพาชบาเดินเข้าบ้าน",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"ชบา…บ้านนี้ยังมีที่นอนของชบาอยู่นะ แม่ไม่เคยเก็บ"},epC("south","sad","…อือ")]}],
 s3:[{t:"ซุ่มรอหลังลังไม้ จู่โจมตอนเรือเทียบ",fx:{bmor:.08}},
  {t:"แจ้งตำรวจน้ำก่อน ให้ดิมาต้องรีบ",fx:{skip:1,rep:1},then:[epN("ไซเรนตำรวจน้ำดังมาจากปากอ่าว ลูกเรือหนีขึ้นเรือเร็วไปก่อน ดิมาไม่มีทางเลือก ต้องขึ้นชกเองทันที")]},
  {t:"ให้ชบาฟังเสียงเครื่องเรือ บอกว่าใครอยู่ลำไหน",need:"chaba",fx:{intel:1},then:[epC("south","angry","…ลำซ้ายเครื่องดังกว่า คนเยอะ ลำขวาเงียบ ดิมาอยู่ลำขวา")]}],
 s4:[{t:"ขึ้นเวทีหลังจอหนังตะลุงตรง ๆ",fx:{amor:.04}},
  {t:"ขอนายหนังเล่นเรื่องแก๊งยึดเรือให้ชาวบ้านดู",fx:{amor:.06,bmor:.08},then:[epN("ตัวหนังรูปหมีขาวโผล่บนจอ ชาวบ้านทั้งลานโห่ คนของแก๊งที่ยืนท้ายลานเริ่มถอยหลัง")]},
  {t:"ให้ชบาพากย์ตัวหนังเอง",need:"chaba",fx:{amor:.12},then:[epC("south","happy","…หมีขาวมันยึดเรือ แต่ทะเลมันไม่ยอม"),epN("ทั้งลานหัวเราะ ชบาพากย์ช้าแต่ทุกคำโดน")]}],
 s5:[{t:"เปิดร้านตามปกติ รอให้พวกมันมาเอง",fx:{amor:.04}},
  {t:"ให้ครูเอมี่แปลข้อความเสียงของแก๊งก่อน",fx:{intel:1,allySk:1},then:[epNpc("ครูเอมี่","เขาบอกกันว่าคนที่ถนัดซ้ายจะขึ้นก่อน แล้วคนตัวใหญ่จะเตะต่ำ")]},
  {t:"ให้ชบาโทรหาพ่อก่อน",need:"chaba",fx:{amor:.12},then:[epNpc("พ่อชบา","ร้านเปิดได้ ลูกเปิด…ร้านปิด พ่อก็ยังมีลูก"),epC("south","sad","…อือ")]}],
 c1:[{t:"บุกกองถ่ายคลิปปลอมตรง ๆ",fx:{amor:.04}},
  {t:"ให้พี่โอ๊ตไลฟ์สดตลอด ให้คนดูเห็นทั้งหมด",fx:{bmor:.08,rep:1},then:[epN("ยอดคนดูไลฟ์พี่โอ๊ตขึ้นหลักหมื่นในห้านาที กองถ่ายปลอมพยายามเอามือบังกล้อง")]},
  {t:"ให้อลิเซียเดินไปยืนข้างนักแสดงที่แต่งเป็นเธอ",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. ทรงผมเธอสวยนะคะ แต่ฉันไม่เคยใส่ต่างหูข้างเดียว"),epN("นักแสดงปลอมหน้าซีด กองถ่ายทั้งกองหยุดนิ่ง")]}],
 c2:[{t:"ตามจับคนตัดสายเบรกทันที",fx:{amor:.05}},
  {t:"ให้รินเทียบกล้องหน้าเต็นท์กับคลิปของแฟนคลับ",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"เฟรมที่ 212 คนใส่หมวกเขียวก้มลงข้างจักรยาน…คลิปของแฟนคลับมุมนี้เห็นหน้าชัด"},epC("central","happy","ฉลาดลพบุรีแบบตัวเลขเลยค่ะ"),{n:"rin",l:"casual",t:"…ฉลาดลพบุรีแบบกล้องต่างหาก"},epN("ค่ายเดินตรงไปหาคนที่ลงมือคนเดียว เพื่อนมันอีกคนหนีไปก่อน")]},
  {t:"ให้มาเบลล์ชี้ตัวคนที่ถ่ายรูปเธอทุกสนาม",fx:{bmor:.08},then:[epNpc("มาเบลล์","คนนั้น…กับคนนั้น ฉันเห็นหน้าทุกสนามมาสามเดือนแล้ว","mabelle")]}],
 c3:[{t:"ล่อพวกซาแซงออกมาที่หาด",fx:{amor:.04}},
  {t:"ย้ายห้องแต่งตัวเงียบ ๆ แล้วดูว่าใครรู้",fx:{intel:1},then:[epN("ภายในสิบนาที คนถือแท่งไฟมายืนหน้าห้องใหม่ แปลว่าตารางหลุดจากคนในจริง ๆ")]},
  {t:"ให้อลิเซียเดินออกไปหาพวกมันเอง",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","ถ่ายเลยค่ะ ถ่ายให้ชัด ๆ ว่าฉันไม่กลัว")]}],
 c4:[{t:"ลงไปตามนัดที่ลานจอดรถ",fx:{amor:.04}},
  {t:"ขอรปภ.โรงแรมปิดทางออกก่อน",fx:{bmor:.1},then:[epN("ประตูลานจอดรถปิดลงทีละบาน หัวหน้าซาแซงหันไปมองทางออกครั้งหนึ่ง แล้วยิ้มกลบ")]},
  {t:"ให้อลิเซียไลฟ์สดตอนเดินลงไป",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","ทุกคนคะ คืนนี้ฉันจะพาไปดูคนที่ตามฉันมาตลอดปี"),epN("ยอดคนดูไลฟ์พุ่งไม่หยุด แท่งไฟในลานค่อย ๆ ลดลงทีละแท่ง")]}],
 c5:[{t:"ไล่คนที่ถ่ายรูปเด็ก ๆ ออกไปจากสนาม",fx:{amor:.04}},
  {t:"ให้มินนี่พาเด็ก ๆ เข้าห้องเปลี่ยนชุดก่อน",fx:{amor:.08},then:[epNpc("มินนี่","เข้าห้องเลยทุกคน ไม่ต้องเก็บลูกบาส เดี๋ยวพี่เก็บเอง")]},
  {t:"ให้อลิเซียนั่งกอดเข่าข้างมินนี่ก่อน",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","มินนี่…เธอไม่ได้ผิดอะไรเลยนะ"),epNpc("มินนี่","…ฉันรู้ แต่ขอนั่งแบบนี้อีกแป๊บ")]},
  {t:"ให้พลอยพาเด็ก ๆ ไปวิ่งลู่อีกฝั่งสนาม",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"เส้นลู่นี่พ่อพี่เคยตีให้เด็กแบบพวกเธอ…ใครออกตัวช้า วิ่งใหม่"},{n:"ploy",l:"casual",f:"angry",t:"ไม่ต้องหันไปมองกล้องพวกนั้น มองเส้นชัยพอ"},epN("เด็ก ๆ วิ่งไปอีกฝั่งสนาม คนถือกล้องเหลือแต่อัฒจันทร์ว่าง ๆ")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"ก่อนคู่สุดท้าย พ่อใบบัวเปิดแฟ้ม…จะยื่นหลักฐานชิ้นไหนให้เฮียหลงดูก่อน?",best:3,
  good:[epNpc("เฮียหลง","…ลายเซ็นนี้","hialong"),epC("north","angry","ลายเซ็นนายของเฮียอยู่ในทุกหน้าเจ้า แต่ชื่อเฮียบ่มีสักหน้า…นายเตรียมทิ้งเฮียไว้ตั้งแต่แรก"),epN("เฮียหลงมองไปที่ห้องวีไอพีบนชั้นสองนานมาก แล้วค่อย ๆ ถอดเสื้อสูทวางพาดเชือก")],
  meh:[epNpc("เฮียหลง","ข้าเห็นของพวกนี้แล้ว ไม่ได้ทำให้ข้าแพ้หรอก","hialong")]},
 isan:{q:"ก่อนคู่เอก ทับทิมขอไมค์ได้หนึ่งนาที…จะยื่นหลักฐานชิ้นไหนให้กล้องถ่าย?",best:1,
  good:[epN("ทับทิมยกใบรายงานแพทย์ของเด็กสิบสามขวบขึ้นจอใหญ่ทั้งสตูดิโอ คนดูทางบ้านส่งข้อความเข้ามาจนระบบล่ม"),epNpc("พี่เพชร","…ทั้งประเทศเห็นแล้ว","phet"),epN("หัวหน้าแมวมองนาคาหันไปมองห้องควบคุม ไม่มีใครกล้าสั่งตัดภาพ")],
  meh:[epN("ทับทิมยกแฟ้มขึ้นจอ คนดูบางส่วนงง ห้องควบคุมรีบตัดเข้าโฆษณา")],
  note:{3:[epC("isan","sad","…จดหมายนี้ของพี่นิล ทับทิมจะเก็บไว้ให้พี่อ่านเอง บ่เอาขึ้นจอเด้อ")]}},
 south:{q:"ก่อนคู่เอกกับบอริส พี่ชายชบาจับวิทยุไว้…จะให้หลักฐานชิ้นไหนดังไปทั้งท่าเรือ?",best:2,
  good:[epN("เสียงไต๋หมาดดังจากวิทยุทุกเครื่องบนท่า \"ข้าเห็นกับตา คืนที่มันยึดเรือ ข้าอยู่ตรงนั้น\""),epN("ชาวประมงราไวย์ทั้งท่าลุกขึ้นยืนกลางฝน บอริสหันไปมองรอบตัว ครั้งแรกที่เขาดูเหมือนคนตัวเล็ก")],
  meh:[epNpc("พี่ชายชบา","มันไม่ฟังหรอก…ฝนกลบเสียงหมด")]},
 central:{q:"ก่อนคู่เอก มิ้นท์ถือแท็บเล็ตไว้หลังเวที…จะเปิดหลักฐานชิ้นไหนขึ้นไลฟ์?",best:3,
  good:[epN("เสียงคุณกฤตดังทั่วลานอยุธยา \"ถึงผมโดนไล่ออก ปฏิทินกลางของวงยังเปิดได้อยู่\""),epN("คอมเมนต์ในไลฟ์หยุดไปครู่หนึ่ง แล้วพุ่งขึ้นทีเดียวเป็นหมื่น หัวหน้าซาแซงหยุดยิ้มเป็นครั้งแรก")],
  meh:[epN("ไลฟ์เปิดหลักฐานขึ้นจอ คนดูส่งหัวใจ แต่หัวหน้าซาแซงยังยิ้มใส่กล้องเหมือนเดิม")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"ไม่ต้องยื่นอะไร ให้มวยพูดแทน",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("ทั้งค่ายพยักหน้าพร้อมกัน ไม่มีใครพูดอะไรอีก")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"หนูได้ข่าวจากพ่อเจ้า…คนของจินหลงกลับมาแล้ว ไม่ได้มาเอง แต่มาในเงาของใครบางคน",
 isan:"ผู้จัดการ…ทับทิมมีเรื่องอยากให้ช่วยเด้อ เรื่องเด็ก ๆ อีสานกับนาคาลีก แล้วก็…พี่นิล",
 central:"คุณคะ…ซาแซงกลับมาแล้ว คราวนี้เขาไม่ได้ตามแค่ฉัน เขาตามเพื่อนฉันด้วย",
 south:"…บาร์ปิดแล้ว แต่หมียังไม่ตาย ฉานได้ยินเสียงเรือเร็วลำนั้นอีกแล้ว"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`เรื่องแรกรออยู่ที่${where} · วางแผนทริปไป${where}ได้เลย (มีป้าย 📜 ที่หน้าวางแผนทริป)`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · ตอนต่อไปที่${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`ผู้จัดการเจ้า…ชาวบ้านที่${w}ยังรอเราอยู่ หนูนอนบ่หลับเลย`,isan:w=>`ผู้จัดการ! ที่${w}ยังรอเราอยู่เด้อ ทับทิมจัดกระเป๋าไว้แล้ว`,
 south:w=>`…${w} ยังรอ`,central:w=>`คุณคะ…เรื่องที่${w}ยังไม่จบนะคะ ฉันเช็กข่าวทุกคืนเลย`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["หนูอยากถามอีกเรื่องเจ้า…ถ้าหนูขอไปซ้อมที่ค่ายศิริชัย ชกข้าง ๆ กะทิ ผู้จัดการจะรับหนูไหมเจ้า","ที่ค่ายศิริชัย…วันหนึ่งหนูอยากไปซ้อมด้วยเจ้า แต่หนูยังบ่กล้าขอ"],
 isan:["ผู้จัดการ…ทับทิมขอย้ายไปอยู่ค่ายศิริชัยได้บ่ พ่อบอกว่าค่ายที่ช่วยบ้านเฮา ทับทิมต้องไปชกให้เขา","ทับทิมอยากไปอยู่ค่ายผู้จัดการเด้อ…แต่ขอรู้จักกันอีกหน่อยก่อนเนาะ ฮ่า ๆ"],
 south:["…ฉานจะไปอยู่ค่ายศิริชัย ถ้าผู้จัดการรับ","…ค่ายศิริชัย ฉานอยากไป แต่ยังไม่ถึงเวลา"],
 central:["คุณคะ…ฉันอยากชกให้ค่ายที่ปกป้องเพื่อนฉัน ฉันขอไปอยู่ค่ายศิริชัยได้ไหมคะ","สักวันฉันอยากไปอยู่ค่ายคุณนะคะ…ตอนนี้ขอให้เราสนิทกันกว่านี้ก่อน"]};
const EP_CUP={north:"แต่ถ้วยภาคเหนือยังอยู่กับหนูเน้อ…มาชิงให้ได้ก่อน แล้วหนูจะคิดเรื่องค่ายศิริชัย",isan:"แต่ถ้วยอีสานยังเป็นของทับทิมเด้อ! มาเอาไปให้ได้ก่อน ฮ่า ๆ",
 south:"…ถ้วยใต้ยังอยู่กับฉาน มาเอาไปก่อน",central:"แต่ถ้วยภาคกลางยังเป็นของฉันนะคะ…ชนะฉันให้ได้ก่อน แล้วค่อยคุยกัน"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("ชนะถ้วยของเธอให้ได้ก่อน แล้วเธอจะขอมาอยู่ค่ายเอง")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("สัปดาห์หน้าจะมีจดหมายสัญญาจากเธอมาที่ค่าย"):epN("ความสนิทกับเธอยังไม่พอ · ไปเที่ยว คุยแชท หรือพาไปทริปด้วยกันบ่อย ๆ แล้วเธอจะขอเอง")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"หลักฐานครบแล้วเจ้า…แต่ถ้วยภาคเหนือยังไม่ได้ตัดสิน ชนะหนูบนเวทีให้ได้ก่อน แล้วเราค่อยไปจัดการนายใหญ่ด้วยกัน",
 isan:"ครบแล้วเด้อ! แต่ถ้วยอีสานยังอยู่กับทับทิม มาชิงให้ได้ก่อน แล้วเราค่อยไปพังเวทีนาคาด้วยกัน",
 south:"…หลักฐานครบ แต่ถ้วยใต้ยังไม่ได้ตัดสิน ชกกับฉานก่อน แล้วค่อยไปหาหมีด้วยกัน",
 central:"หลักฐานครบแล้วค่ะ…แต่ถ้วยภาคกลางยังเป็นของฉันนะคะ ชนะฉันให้ได้ก่อน แล้วเราค่อยขึ้นไลฟ์ด้วยกัน"};
const EP_RIVAL={n1:["north","เรื่องถ้วยไว้ค่อยตัดสินกันบนเวทีเจ้า…แต่เรื่องนี้ หนูขอให้ช่วยก่อน"],i1:["isan","ถ้วยอีสานเรายังแย่งกันอยู่เด้อ ฮ่า ๆ แต่เรื่องเด็ก ๆ มันใหญ่กว่าถ้วย"],
 s1:["south","…ถ้วยใต้ เราค่อยชกกันทีหลัง เรื่องนี้ก่อน"],c1:["central","บนเวทีเรายังเป็นคู่แข่งกันนะคะ…แต่นอกเวที ฉันไว้ใจค่ายคุณ"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&/^ค่ายศิริชัยเปิดสาขา/.test(x.t||""));if(k>=0)L[k]=epN(`ครอบครัว${RG[r].champ}เก็บที่ดินไว้ให้แล้ว · เปิดสาขาได้หลังชนะศึกนาคาลีก`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"กะทิ",mali:"มะลิ",ploy:"พลอย",rin:"ริน",fah:"ฟ้า"};
{const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p);if(!e)continue;
  const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need));if(!w)continue;const nm=G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||"";
  h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 มีเรื่องรออยู่</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 มีเรื่องรออยู่ · ${esc(nm)}น่าจะอยากไปด้วย</small>`);}}catch(x){}
  /* v1.91.481: chapters no longer wait for the belt, so a province still showing its distance gets the scroll too */
  try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]):"";
    h=h.replace(`data-v="${p}">${esc(D.name)}<small>${D.km} กม.</small>`,`data-v="${p}">${esc(D.name)}<small class="ep-due">${D.km} กม. · 📜 มีเรื่องรออยู่${nm?` · ${esc(nm)}น่าจะอยากไปด้วย`:""}</small>`);}}catch(x){}return h;};}
