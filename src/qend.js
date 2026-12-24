/* v1.91.372 (Man, 8 Dec): Quick Mode, complete — every run now ends in itself.
   · Each fighter has four endings of her own (champion / lost the final / out earlier / missed a checkpoint) that close the story her camp opened.
   · A grade G–S for the run, a Quick Mode hall of fame (every run, best per fighter, titles to collect).
   · Before a run you may pick up to two mentors from finished runs (Umamusume-style inheritance): each passes on her best weapon,
     more for more stars; a champion also passes on composure.
   · When all seven have been champions, a special scene opens in the hall.
   Loaded after casual.js; it replaces casualEnding and the old automatic "memories". */

/* ---- endings: [champion, final, lose, missed] ---- */
const QEND={
 kati:{champion:[
   {n:"nar",t:"คืนนั้นกะทิเอาเข็มขัดไปแขวนบนผนังห้องเก็บของค่ายศิริชัย แล้วนั่งมองอยู่ตรงนั้นนานจนไฟดับ"},
   {n:"kati",f:"happy",l:"casual",t:"ค่ายที่ใครก็ว่าใกล้ปิด ปีนี้มีแชมป์จังหวัดแล้วนะคะ!"},
   {n:"nar",t:"เช้าวันเสาร์ มีเด็กผู้หญิงสามคนมายืนเกาะรั้วค่าย ถามเสียงเบา ๆ ว่าที่นี่รับผู้หญิงซ้อมไหม"},
   {n:"kati",f:"happy",l:"casual",t:"รับค่ะ! ที่ค่ายนี้ ข้ามเชือกได้เสมอ!"}],
  final:[
   {n:"nar",t:"กะทิไม่ร้องไห้บนเวที เธอไปร้องหลังค่ายตอนเก็บนวมเข้าตู้"},
   {n:"kati",f:"sad",l:"casual",t:"เหลืออีกแค่ไฟต์เดียวเองค่ะ… ปีหน้าหนูจะขึ้นเวทีนั้นอีก"},
   {n:"coach",t:"แชมป์หลายคนแพ้ชิงมาสามสี่ครั้งกว่าจะได้เข็มขัดเส้นแรก เธอเพิ่งครั้งเดียว"},
   {n:"kati",f:"happy",l:"casual",t:"งั้นหนูยังเหลือสิทธิ์แพ้อีกสองครั้งใช่ไหมคะ! …ล้อเล่นค่ะ ครั้งหน้าหนูเอาให้ได้"}],
  lose:[
   {n:"nar",t:"ปีนี้กะทิตกรอบก่อนถึงชิง ค่ายเงียบไปสองวันเต็ม"},
   {n:"kati",f:"sad",l:"casual",t:"หนูขอโทษนะคะ ผู้จัดการ… หนูทำได้ไม่ถึงที่สัญญาไว้"},
   {n:"nar",t:"วันที่สาม กะทิเป็นคนแรกที่มาเปิดประตูค่ายตอนตีห้า เหมือนทุกวันที่ผ่านมา"},
   {n:"kati",f:"happy",l:"casual",t:"ซ้อมต่อค่ะ! ค่ายนี้ไม่เคยปิดเพราะแพ้"}],
  missed:[
   {n:"nar",t:"ปีนี้ยังไม่ทันถึงรอบใหญ่ งานของเราก็ต้องจบลงก่อน"},
   {n:"kati",f:"sad",l:"casual",t:"หนูรีบเกินไป… ใจร้อนเกินไป ใคร ๆ ก็เคยเตือนหนูแบบนี้"},
   {n:"coach",t:"รู้ตัวก็ดีแล้ว ปีหน้าค่อยวิ่งให้ถูกจังหวะ"}]},
 mali:{champion:[
   {n:"nar",t:"มะลิวิดีโอคอลหาแม่ที่ไชยาทั้งที่ยังใส่ชุดชกอยู่"},
   {n:"mali",f:"happy",l:"casual",t:"แม่~ เห็นเข็มขัดไหม! เงินรางวัลส่งไปเป็นค่ารักษายายแล้วนะ~"},
   {n:"nar",t:"ปลายสายมีเสียงน้องชายตะโกนแทรกว่า ทีมมวยโรงเรียนจะเอารูปพี่ไปติดหน้าห้อง"},
   {n:"mali",f:"flustered",l:"casual",t:"อย่าเอารูปตอนหน้าบวมนะ! เลือกรูปสวย ๆ หน่อย~!"}],
  final:[
   {n:"mali",f:"happy",l:"casual",t:"รองแชมป์ก็ได้เงินรางวัลนะคะ… พอค่ายาของยายไปได้หลายเดือนเลย"},
   {n:"nar",t:"มะลิยิ้มมาตลอดทาง จนรถจอดหน้าบ้านที่ไชยา แล้วเธอก็ร้องไห้ใส่ไหล่แม่"},
   {n:"mali",f:"happy",l:"casual",t:"ปีหน้า มะลิเอาเส้นทองกลับมาให้ได้~ สัญญา"}],
  lose:[
   {n:"nar",t:"มะลินั่งริมท่าเรือดอนสักคนเดียวจนพระอาทิตย์ตก"},
   {n:"mali",f:"sad",l:"casual",t:"มะลิอยากให้แม่ภูมิใจ… แต่ปีนี้ยังไม่ได้"},
   {n:"nar",t:"แม่ส่งข้อความมาสั้น ๆ ว่า “กลับมากินแกงไตปลา แม่ภูมิใจตั้งแต่ลูกกล้าขึ้นเวทีแล้ว”"},
   {n:"mali",f:"happy",l:"casual",t:"แม่ขี้โกงอ่ะ ส่งมาตอนกำลังเศร้าเลย~"}],
  missed:[
   {n:"mali",f:"sad",l:"casual",t:"ยังไม่ทันได้ชกรอบใหญ่เลย…"},
   {n:"coach",t:"เธออึดที่สุดในบรรดาเด็กที่ฉันเคยเห็น แค่ปีนี้จังหวะไม่ใช่"},
   {n:"mali",f:"happy",l:"casual",t:"งั้นปีหน้า มะลิจะออกตัวเร็วกว่าเดิมค่ะ~"}]},
 rin:{champion:[
   {n:"nar",t:"รินเปิดแล็ปท็อป พิมพ์ผลไฟต์ลงตารางเป็นแถวสุดท้าย แล้วนิ่งไปนาน"},
   {n:"rin",f:"flustered",l:"casual",t:"ช่องที่ชื่อ “โอกาสเป็นแชมป์” ฉันประเมินไว้ตอนต้นปีว่า 31% ค่ะ"},
   {n:"rin",f:"happy",l:"casual",t:"ฉันจะไม่แก้ตัวเลขนั้นนะคะ อยากให้มันอยู่ตรงนั้น เตือนว่าบางอย่างคำนวณไม่ได้"},
   {n:"nar",t:"คืนนั้นช่องของรินมีคลิปใหม่ ชื่อว่า #คำนวณไม่ได้"}],
  final:[
   {n:"rin",f:"sad",l:"casual",t:"คู่ชกเปลี่ยนแผนกลางยกสาม ฉันอ่านช้าไปหนึ่งจังหวะค่ะ"},
   {n:"rin",f:"sad",l:"casual",t:"หนึ่งจังหวะ… ปีหน้าฉันจะไม่ช้าอีก"},
   {n:"coach",t:"เลิกดูวิดีโอไฟต์แล้วไปนอนก่อน"},
   {n:"rin",f:"flustered",l:"casual",t:"…ค่ะ การนอนก็เป็นตัวแปรเหมือนกัน"}],
  lose:[
   {n:"rin",f:"sad",l:"casual",t:"ข้อมูลบอกว่าฉันน่าจะชนะ แต่ข้อมูลไม่ได้ขึ้นชกค่ะ ฉันขึ้น"},
   {n:"nar",t:"รินลบแผนเก่าทั้งหมด เหลือหน้าว่างหน้าเดียว เขียนไว้บรรทัดเดียวว่า “ซ้อมให้มากกว่าที่คำนวณ”"}],
  missed:[
   {n:"rin",f:"sad",l:"casual",t:"ฉันวางแผนทั้งปีไว้ละเอียดมาก แต่ลืมเผื่อว่าแผนอาจพังตั้งแต่ต้นปีค่ะ"},
   {n:"coach",t:"แผนดีแค่ไหน ไม่ได้ขึ้นชกก็ไม่มีความหมาย"},
   {n:"rin",f:"happy",l:"casual",t:"บันทึกไว้แล้วค่ะ บทเรียนข้อที่หนึ่ง"}]},
 ploy:{champion:[
   {n:"nar",t:"พ่อของพลอย ครูพละผมขาวที่เปิดโรงยิมโรงเรียนเป็นค่าย กดนาฬิกาจับเวลาตอนกรรมการชูมือ แล้วลืมกดหยุด"},
   {n:"ploy",f:"happy",l:"casual",t:"พ่อคะ… นาฬิกายังเดินอยู่เลย"},
   {n:"nar",t:"พ่อหัวเราะ แล้วหันไปเช็ดตาที่ขอบอัฒจันทร์"},
   {n:"ploy",f:"flustered",l:"casual",t:"เข็มขัดเส้นนี้ พี่ขอแขวนไว้ในตู้ถ้วยโรงเรียนนะ ให้เด็ก ๆ เห็นทุกวัน"}],
  final:[
   {n:"ploy",f:"sad",l:"casual",t:"เข่าพี่ยังไหวนะ แค่วันนี้คู่ชกดีกว่า"},
   {n:"nar",t:"พ่อเดินมาตบไหล่สองที ไม่พูดอะไร ส่งน้ำให้หนึ่งขวด"},
   {n:"ploy",f:"happy",l:"casual",t:"…ปีหน้าค่ะพ่อ ปีหน้า"}],
  lose:[
   {n:"ploy",f:"sad",l:"casual",t:"พี่แบกความหวังของทั้งโรงเรียนไว้… แล้วก็ทำหล่น"},
   {n:"coach",t:"เธอแบกคนเดียวมาตลอด ปีนี้ปล่อยให้คนอื่นช่วยแบกบ้าง"},
   {n:"ploy",f:"happy",l:"casual",t:"…เป็นคำแนะนำที่พี่ได้ยินไม่บ่อยเลย ขอบคุณค่ะครู"}],
  missed:[
   {n:"ploy",f:"sad",l:"casual",t:"พี่เริ่มช้าไป ปีนี้มัวแต่ระวังเข่า"},
   {n:"nar",t:"พ่อเขียนตารางซ้อมปีหน้าให้เต็มกระดาษหนึ่งแผ่น ช่องแรกเขียนว่า “อย่ากลัวเข่า”"}]},
 fah:{champion:[
   {n:"nar",t:"ฟ้าขี่มอเตอร์ไซค์ของยายพาเข็มขัดไปที่บ้านไม้ริมปิง ยายนั่งรออยู่หน้าประตูตั้งแต่บ่าย"},
   {n:"fah",f:"flustered",l:"casual",t:"ยาย! ไม่ต้องลุก! …ฟ้าแค่เอามาให้ดูเฉย ๆ ไม่ได้ร้องไห้หรอกนะ!"},
   {n:"nar",t:"ยายเอามือลูบเสือบนแขนฟ้า แล้วพูดเบา ๆ ว่า “เสือของยายกลับบ้านแล้ว”"},
   {n:"fah",f:"happy",l:"casual",t:"วันนี้ขอร้องหน่อยละกัน แค่วันนี้นะ!"}],
  final:[
   {n:"fah",f:"angry",l:"casual",t:"แพ้! ฟ้าแพ้รอบชิง! …ไม่ได้เสียใจหรอกนะ แค่โมโห!"},
   {n:"nar",t:"คืนนั้นยายโทรมาถามผลเหมือนทุกไฟต์ ฟ้าเงียบไปนาน"},
   {n:"fah",f:"sad",l:"casual",t:"ยาย… ปีหน้าฟ้าจะเอามาให้ได้ รอฟ้าก่อนนะ"}],
  lose:[
   {n:"fah",f:"sad",l:"casual",t:"ทุกคนที่สำคัญชอบไป… ปีนี้แม้แต่ชัยชนะก็ไป"},
   {n:"coach",t:"ฉันยังอยู่ ผู้จัดการก็ยังอยู่ ไม่มีใครไปไหน"},
   {n:"fah",f:"flustered",l:"casual",t:"…ใครถามล่ะ! แต่…ก็ดีแล้ว"}],
  missed:[
   {n:"fah",f:"angry",l:"casual",t:"ยังไม่ทันได้โชว์เลย! ไม่ยุติธรรม!"},
   {n:"coach",t:"จะโชว์ ต้องได้ขึ้นเวทีก่อน"},
   {n:"fah",f:"flustered",l:"casual",t:"รู้แล้วน่า! ปีหน้าก็ได้!"}]},
 pailin:{champion:[
   {n:"nar",t:"แล็บเวกเตอร์ส่งอีเมลแสดงความยินดีพร้อมกราฟสิบสองหน้า ไพลินปิดโดยไม่เปิดอ่าน"},
   {n:"pailin",f:"happy",l:"fight",t:"พี่ใส่นาฬิกาของพ่อขึ้นชกทุกไฟต์ปีนี้ วันนี้มันเดินตรงทุกวินาทีเลย"},
   {n:"nar",t:"ข้อความแรกที่ไพลินส่ง ไม่ใช่ถึงค่าย แต่ถึงพลอย: “พี่ทำได้แล้ว เดี๋ยวกลับโคราชไปเล่าให้ฟัง”"}],
  final:[
   {n:"pailin",f:"sad",l:"fight",t:"ตัวเลขทุกตัวบอกว่าพี่ควรชนะ …พี่ลืมไปว่าคู่ชกไม่ได้อ่านตัวเลขของพี่"},
   {n:"coach",t:"ซ้อมแบบคนแล้วยังไม่ชินล่ะสิ"},
   {n:"pailin",f:"happy",l:"fight",t:"ยังไม่ชิน แต่ชอบมากกว่าเดิมเยอะ"}],
  lose:[
   {n:"pailin",f:"sad",l:"fight",t:"แล็บจะถามว่าทำไมผลไม่ตรงโมเดล พี่จะตอบว่า “เพราะปีนี้พี่ซ้อมเป็นคน ไม่ใช่เป็นกราฟ”"},
   {n:"nar",t:"คืนนั้นไพลินหยิบนวมคู่แรกที่พ่อเก็บไว้ใต้เตียงออกมาซ้อมเป็นครั้งแรกในรอบสิบปี"}],
  missed:[
   {n:"pailin",f:"sad",l:"fight",t:"แล็บให้ทุกอย่าง ยกเว้นเวลา ปีนี้พี่ไม่ทันจริง ๆ"},
   {n:"coach",t:"เวลาไม่มีใครให้หรอก ต้องเอามาเอง"}]},
 prod_B:{champion:[
   {n:"nar",t:"ใบหยกเปิดสมุดบันทึกเล่มเล็ก หน้าสุดท้ายเขียนไว้แค่บรรทัดเดียวว่า “เป้าหมาย: 1 เข็มขัด”"},
   {n:"prod_B",f:"flustered",l:"fight",t:"ฉันจะขีดฆ่าบรรทัดนี้ …มือไม่ยอมขีด"},
   {n:"nar",t:"สุดท้ายเธอไม่ขีด แต่เขียนต่อข้างล่างว่า “ท่าของยาย ชนะแล้ว”"}],
  final:[
   {n:"prod_B",f:"sad",l:"fight",t:"รอบชิง แพ้คะแนน 48 ต่อ 47 ห่างกันหนึ่งคะแนน"},
   {n:"prod_B",f:"angry",l:"fight",t:"หนึ่งคะแนนนั้น ฉันเห็นมันชัดทุกจังหวะ ปีหน้าจะเอาคืน"},
   {n:"coach",t:"เด็กคนนี้นับทุกอย่างจริง ๆ"}],
  lose:[
   {n:"prod_B",f:"sad",l:"fight",t:"ที่พยัคฆ์ทอง แพ้ครั้งเดียว ชื่อก็หายไปจากรายชื่อ"},
   {n:"nar",t:"แต่ปีนี้รายชื่อนักมวยของคุณมีชื่อเธอเป็นชื่อเดียว และคุณไม่ลบมัน"},
   {n:"prod_B",f:"happy",l:"fight",t:"…ขอบใจ ฉันจะวาดภาพนี้เก็บไว้"}],
  missed:[
   {n:"prod_B",f:"sad",l:"fight",t:"ไฟต์ไม่พอ ปีนี้ฉันเริ่มช้าไป"},
   {n:"coach",t:"ไม่มีใครเคยชกพอหรอก ขึ้นชกให้มากขึ้น"},
   {n:"prod_B",f:"happy",l:"fight",t:"จำแล้ว ขึ้นชกให้มากขึ้น"}]}};

/* ---- grade ---- */
const QG_RES={champion:60,final:45,semi:34,growth:22,missed:10};
const QG_CUT=[["S",95],["A",82],["B",70],["C",58],["D",46],["E",34],["G",0]];
function qRunScore(G,res,w,l){const f=G.F[casPick(G)],gain=f?Math.max(0,Math.min(20,(ovr(f.a)-8.4)*5)):0,goals=Object.keys((G.casual||{}).done||{}).length;
  return Math.round(QG_RES[res]+goals*4+gain+Math.min(12,w*1.2)-l*.5);}
const qGradeOf=sc=>QG_CUT.find(([g,c])=>sc>=c)[0];

/* ---- hall of fame (kept on this device, apart from the saves) ---- */
const QH_KEY="mtm-quick-hall";
const qHall=()=>{try{return JSON.parse(localStorage.getItem(QH_KEY)||"[]")||[];}catch(e){return [];}};
const qHallSave=H=>{try{localStorage.setItem(QH_KEY,JSON.stringify(H.slice(-200)));}catch(e){}};
const QSTARS={S:3,A:3,B:2,C:2,D:1,E:1,G:1};
const QTITLES=[
 {id:"first",t:"ปั้นจบรอบแรก",d:"ปั้นนักมวยจนจบหนึ่งปี",ok:H=>H.length>=1},
 {id:"champ1",t:"แชมป์คนแรก",d:"ได้แชมป์จังหวัดครั้งแรก",ok:H=>H.some(r=>r.res==="champion")},
 {id:"poor",t:"จากค่ายจนสู่แชมป์",d:"ได้แชมป์จากค่ายจน",ok:H=>H.some(r=>r.res==="champion"&&QP_CAMP[r.p]&&QP_CAMP[r.p].w===0)},
 {id:"unbeaten",t:"ไม่แพ้ทั้งปี",d:"ได้แชมป์โดยไม่แพ้เลยสักไฟต์",ok:H=>H.some(r=>r.res==="champion"&&r.l===0)},
 {id:"gradeS",t:"เกรด S",d:"จบรอบด้วยเกรด S",ok:H=>H.some(r=>r.g==="S")},
 {id:"comeback",t:"กลับมาทวงคืน",d:"นักมวยที่เคยพลาด กลับมาเป็นแชมป์",ok:H=>H.some((r,i)=>r.res==="champion"&&H.slice(0,i).some(x=>x.p===r.p&&x.res!=="champion"))},
 {id:"three",t:"แชมป์สามค่าย",d:"ได้แชมป์กับนักมวย 3 คน",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=3},
 {id:"all7",t:"ปั้นครบเจ็ดค่าย",d:"ปั้นนักมวยครบทั้ง 7 คน",ok:H=>new Set(H.map(r=>r.p)).size>=7},
 {id:"allchamp",t:"เจ็ดเข็มขัด",d:"ได้แชมป์กับนักมวยครบทั้ง 7 คน",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7}];
const qTitlesOf=H=>QTITLES.filter(x=>x.ok(H)).map(x=>x.id);
function qHallAdd(G,res,w,l){if(G.casual.hall)return G.casual.hall;const p=casPick(G),f=G.F[p],H=qHall(),before=qTitlesOf(H);
  const sc=qRunScore(G,res,w,l),g=qGradeOf(sc),top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];
  const rng=mulberry32((G.seed^0x2c1b3c6d)>>>0),st=Math.max(1,Math.min(3,QSTARS[g]-(rng()<.35?1:0)+(g==="B"&&rng()<.25?1:0)));
  const hv=typeof qHeartOK==="function"&&qHeartOK(G)?(res==="champion"||res==="final"?"win":"lose"):"";
  const rec={id:Date.now().toString(36)+Math.floor(rng()*1e4).toString(36),p,camp:G.casual.camp,res,g,sc,w,l,o:Math.round(ovr(f.a)*10)/10,top,st,at:Date.now(),m:(G.casual.mentors||[]).map(m=>m.p),hv,bd:typeof qBond==="function"?qBond(G):0,ms:Math.round(G.casual.ms||0),wk:G.week}; /* v1.91.401: heart scene seen, bond, active play time, last week */
  try{window.MTM_STATS&&MTM_STATS.track("quick_end",{girl:p,result:res,grade:g,wins:w,losses:l,heart:hv||"none",bond:rec.bd,minutes:Math.round(rec.ms/60000),end_week:G.week,mentors:rec.m.length,choices:(G.casual.bondLog||[]).map(x=>x[1]).join(",")});}catch(e){}
  H.push(rec);qHallSave(H);try{if(typeof qlbSend==="function")setTimeout(qlbSend,0);}catch(e){} /* v1.91.404: keeps the online board current when the player joined it */const now=qTitlesOf(H),fresh=now.filter(x=>!before.includes(x));
  G.casual.hall={rec,fresh};try{save();}catch(e){}return G.casual.hall;}

/* ---- the ending ---- */
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p),semi=[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&(!c.a||c.a===p)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?(typeof qGoals==="function"?qGoals(G):QGOALS)[G.casual.fail]:null;
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth";
  const H=G.casual?qHallAdd(G,key,w,l):{rec:{g:"G",st:1},fresh:[]},g=H.rec.g;
  const title=(champ?"แชมป์จังหวัดในปีเดียว!":miss?`พลาดเป้าหมาย: ${miss.t}`:fin?"รองแชมป์จังหวัด":semi?"ไปถึงรอบรองชิง":"ปีแรกของการปั้น")+` · เกรด ${g}`;
  const E=(QEND[p]||QEND.kati)[champ?"champion":miss?"missed":fin?"final":"lose"]||[];
  return {key,title,grade:g,steps:[
   {n:"nar",bg:qcKey(G),t:`หนึ่งปีของ${casName(G,p)}ที่${QGYM}: ขึ้นชก ${w+l} ไฟต์ ชนะ ${w} แพ้ ${l}`},
   ...E.map((s,i)=>i===0?{...s,bg:s.bg||qcHome(G)}:s),
   {n:"coach",f:"happy",bg:qcKey(G),t:"สัญญาหนึ่งปีหมดแล้วนะ …แต่ปีหน้ามีอีกคนรอเซ็นอยู่ ผู้จัดการยังว่างใช่ไหม"},
   ...(typeof qHeartSteps==="function"?qHeartSteps(G,champ||fin):[]), /* v1.91.400: her heart epilogue when the bond is high enough */
   ...qByeSteps(G,champ||fin),
   {n:"coach",bg:qcKey(G),t:"อ้อ อีกเรื่อง ค่ายมวยเก่า ๆ ในเชียงใหม่ชื่อศิริชัย กำลังหาผู้จัดการอยู่ ครูที่นั่นขี้บ่นหน่อย แต่ใจดี"},
   {n:"coach",f:"surprised",t:"…ไม่ได้รู้จักเป็นการส่วนตัวนะ! แค่ได้ยินมา ถ้าอยากดูแลค่ายทั้งค่ายจริง ๆ ลองไปดูสิ"},
   {n:"nar",t:`ผลการปั้น: เกรด ${g} · ${"★".repeat(H.rec.st)}${"☆".repeat(3-H.rec.st)} · บันทึกไว้ในหอเกียรติยศ Quick Mode แล้ว${H.fresh.length?` · ได้ตำแหน่งใหม่: ${H.fresh.map(id=>QTITLES.find(x=>x.id===id).t).join(", ")}`:""}`},
   {n:"nar",t:`${casName(G,p)}เป็นพี่เลี้ยงให้นักมวยรอบหน้าได้แล้ว (เลือกได้ก่อนเริ่มรอบใหม่)`},
   {n:"nar",t:"— จบ Quick Mode · ปั้นสาวคนอื่นได้ทุกเมื่อ · อยากมีค่ายของตัวเอง ดูแลนักมวยหลายคน เดต และเนื้อเรื่องยาวทั้งปีต่อปี ไปต่อที่โหมดเนื้อเรื่องที่ค่ายศิริชัยได้เลย —"}]};}
/* v1.91.415 (Man: "does she say goodbye to the manager? how does Umamusume end?"): the last day of the contract.
   She goes home to her camp; if your answers stayed close to her heart she asks to sign again next year instead of saying goodbye. */
const QBYE={kati:{bye:[["nar","","วันสุดท้ายของสัญญา กะทิแบกกระเป๋านวมใบเก่าขึ้นบ่า ยืนอยู่หน้าประตูยิม"],["kati","happy","ค่ายศิริชัยรออยู่ค่ะ หนูจะเอาทุกอย่างที่ผู้จัดการสอนกลับไปใช้ให้หมด"],["kati","flustered","…ถ้าผ่านแถวศิริชัย แวะมานะคะ หนูจะเลี้ยงข้าวซอย"]],
  stay:[["nar","","วันสุดท้ายของสัญญา กะทิยืนอยู่หน้าประตูยิม กระเป๋ายังวางอยู่ที่พื้น"],["kati","flustered","ผู้จัดการคะ สัญญาหมดวันนี้ใช่ไหม"],["kati","happy","งั้น… ปีหน้าหนูขอเซ็นใหม่ได้ไหมคะ ครั้งนี้อยากให้ผู้จัดการพาไปไกลกว่าเดิมอีก!"]]},
 mali:{bye:[["nar","","ที่สถานีขนส่ง มะลิกอดถุงขนมฝากใบใหญ่ไว้แน่น"],["mali","happy","กลับไชยาแล้วมะลิจะเล่าให้ยายฟังทุกไฟต์เลย~"],["mali","sad","…ทะเลที่บ้านสวยนะคะ ว่างเมื่อไหร่ลงมาเที่ยวบ้างนะ"]],
  stay:[["nar","","ที่สถานีขนส่ง รถทัวร์เที่ยวสุดท้ายออกไปแล้ว มะลิยังยืนอยู่ที่เดิม"],["mali","flustered","รถออกไปแล้ว มะลิลืมขึ้นค่ะ… ลืมจริง ๆ นะ~"],["mali","happy","ขอเซ็นต่ออีกปีได้ไหมคะ ยายบอกว่าผู้จัดการคนนี้ห้ามปล่อยไปเด็ดขาด~"]]},
 rin:{bye:[["nar","","รินส่งไฟล์สรุปทั้งปีมาให้ ชื่อไฟล์ว่า final_v3"],["rin","happy","ข้อมูลครบแล้วค่ะ ฉันเอากลับไปใช้กับค่ายในเมืองได้ทั้งหมด"],["rin","sad","…มีตัวแปรเดียวที่ฉันเอากลับไปด้วยไม่ได้ค่ะ ผู้จัดการ"]],
  stay:[["nar","","รินส่งไฟล์สรุปทั้งปีมาให้ ชื่อไฟล์ว่า next_year_v1"],["rin","flustered","ฉันคำนวณแล้วค่ะ ถ้าเซ็นต่ออีกปี โอกาสเป็นแชมป์จะสูงขึ้นมาก"],["rin","happy","…จริง ๆ ไม่ได้คำนวณค่ะ แค่อยากอยู่ต่อ"]]},
 ploy:{bye:[["nar","","พ่อของพลอยขับรถกระบะมารับถึงหน้ายิม นาฬิกาจับเวลาห้อยอยู่ที่กระจกรถ"],["ploy","happy","ปีนี้พี่ได้รู้ว่าไม่ต้องแบกทุกอย่างคนเดียว ขอบคุณนะ"],["ploy","happy","พ่อฝากบอกว่าโรงยิมโรงเรียนต้อนรับผู้จัดการเสมอ"]],
  stay:[["nar","","พ่อของพลอยขับรถกระบะมารับถึงหน้ายิม แต่พลอยยังไม่ยอมขึ้นรถ"],["ploy","flustered","พ่อถามว่าปีหน้าผู้จัดการว่างไหม"],["ploy","happy","…พี่ก็อยากถามเหมือนกัน ปีหน้าเซ็นต่อกันนะ"]]},
 fah:{bye:[["nar","","ฟ้าบิดมอเตอร์ไซค์ของยายมาจอดหน้ายิมเป็นครั้งสุดท้าย"],["fah","pout","ไม่ได้มาลานะ! แค่มาคืนกุญแจล็อกเกอร์!"],["fah","sad","…ค่ายห้องแถวข้างบ้านยายอยู่ไม่ไกลหรอก จำทางไว้ด้วยล่ะ"]],
  stay:[["nar","","ฟ้าบิดมอเตอร์ไซค์ของยายมาจอดหน้ายิม ในมือถือปากกามาด้วย"],["fah","flustered","สัญญาหมดแล้วก็ไม่เป็นไรหรอก… ฟ้าเซ็นใหม่เองได้!"],["fah","happy","ปีหน้า ปีโน้น ปีไหนก็ได้ ฟ้าไม่ไปไหนแล้ว"]]},
 pailin:{bye:[["nar","","ไพลินคืนบัตรผ่านยิม แล้วยกนาฬิกาของพ่อให้คุณดูอีกครั้ง"],["pailin","happy","หนึ่งปีที่ปั้นด้วยมือ ได้ผลดีกว่าที่แล็บคาดไว้เยอะ"],["pailin","sad","พี่ต้องกลับไปเวกเตอร์แล้ว …แต่จะไม่ลืมว่าที่นี่ซ้อมกันแบบคน"]],
  stay:[["nar","","ไพลินวางสัญญาสองฉบับลงบนโต๊ะ ฉบับหนึ่งมีโลโก้แล็บเวกเตอร์"],["pailin","flustered","แล็บส่งสัญญาฉบับใหม่มา พี่ยังไม่ได้เซ็น"],["pailin","happy","พี่อยากเซ็นอีกฉบับมากกว่า ฉบับที่มีชื่อผู้จัดการอยู่ข้าง ๆ"]]},
 prod_B:{bye:[["nar","","ใบหยกเปิดสมุดหน้าสุดท้ายของปี เขียนไว้ว่า “สิ้นสุดสัญญา”"],["prod_B","happy","ขอบใจที่ไม่เคยเป่านกหวีดเลยสักครั้ง"],["prod_B","sad","ฉันจะวาดคุณไว้หน้าแรกของสมุดเล่มใหม่"]],
  stay:[["nar","","ใบหยกเปิดสมุดหน้าสุดท้ายของปี คำว่า “สิ้นสุดสัญญา” ถูกขีดฆ่าไว้"],["prod_B","flustered","ฉันขีดทิ้งเอง"],["prod_B","happy","เป้าหมายปีหน้า: ผู้จัดการคนเดิม หนึ่งคน …ได้ไหม"]]}};
function qByeSteps(G,title){const p=casPick(G),B=QBYE[p];if(!B)return [];const stay=typeof qHeartOK==="function"&&qHeartOK(G);
  return (stay?B.stay:B.bye).map(([n,f,t],i)=>{const s=n==="nar"?{n:"nar",t}:{n,f:f||"happy",l:"casual",t};if(i===0)s.bg=qcKey(G);return s;});}

/* ---- mentors (replace the old automatic memories) ---- */
const qMentorGain=r=>({top:r.top,v:Math.round(r.st*.25*100)/100,comp:r.res==="champion"?.3:0});
function qLegacyApply(G,f){const sel=(UI.qMentorSel||[]).map(id=>qHall().find(r=>r.id===id)).filter(Boolean).slice(0,2);UI.qMentorSel=null;
  G.casual.mentors=sel.map(r=>{const m=qMentorGain(r);f.a[m.top]=Math.min(20,(f.a[m.top]||0)+m.v);if(m.comp)f.a.comp=Math.min(20,f.a.comp+m.comp);return {p:r.p,g:r.g,st:r.st,top:m.top,v:m.v,comp:m.comp};});
  G.casual.legacy=null;}
function qLegacyHTML(){return "";}
function qmentorHTML(){const m=UI.modal,H=qHall().slice().reverse(),sel=UI.qMentorSel||[],pick=m.pick;
  const card=r=>{const g=qMentorGain(r),on=sel.includes(r.id);return `<button class="qm-c ${on?"on":""}" data-act="qmtog" data-v="${r.id}" aria-pressed="${on}"><img src="${faceSrc(r.p,"happy")}" alt=""><span class="qm-t"><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ${QRES_T[r.res]||""}</small></span><span class="qm-g"><b class="qp-g g-${r.g}">${r.g}</b><i>${"★".repeat(r.st)}</i></span><span class="qm-b">${ATTR_LABEL[g.top]||g.top} +${g.v}${g.comp?` · ใจนิ่ง +${g.comp}`:""}</span></button>`;};
  return `<div class="qm"><h2>เลือกพี่เลี้ยง</h2><p class="meta">เลือกได้สูงสุด 2 คนจากรอบที่ปั้นจบแล้ว พี่เลี้ยงส่งอาวุธเด่นของตัวเองให้${esc(qpName(pick))} ยิ่งดาวมากยิ่งได้มาก แชมป์ส่งใจนิ่งให้ด้วย</p>
   <div class="qm-list">${H.map(card).join("")}</div>
   <div class="qm-foot"><button class="btn" data-act="qmgo" data-v="0">ไม่ใช้พี่เลี้ยง</button><button class="btn primary" data-act="qmgo" data-v="1">เริ่มปั้น${esc(qpName(pick))}${sel.length?` (${sel.length})`:""} ▸</button></div></div>`;}
const QRES_T={champion:"แชมป์",final:"รองแชมป์",semi:"รอบรองชิง",growth:"ไม่ผ่านรอบอำเภอ",missed:"พลาดเป้า"};


/* ---- v1.91.401 (Man): the player's own Quick Mode numbers — heart scenes, results per girl, time per run; backup to a file ---- */
const qMin=ms=>{const m=Math.max(1,Math.round(ms/60000));return m>=60?`${Math.floor(m/60)} ชม. ${m%60} นาที`:`${m} นาที`;};
const qHeartsOf=(H,id)=>[...new Set(H.filter(r=>r.p===id&&r.hv).map(r=>r.hv))];
function qStatsHTML(H){if(!H.length)return "";const timed=H.filter(r=>r.ms>60000),avg=timed.length?timed.reduce((a,r)=>a+r.ms,0)/timed.length:0,best=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),cnt=k=>H.filter(r=>r.res===k).length;
  const rows=CASUAL_IDS.map(id=>{const R=H.filter(r=>r.p===id);if(!R.length)return "";const c=k=>R.filter(r=>r.res===k).length,hv=qHeartsOf(H,id),bd=Math.max(0,...R.map(r=>r.bd||0));
    return `<tr><th>${esc(qpName(id))}</th><td>${R.length}</td><td>${c("champion")}</td><td>${c("final")}</td><td>${c("semi")+c("growth")}</td><td>${c("missed")}</td><td class="qst-h"><i class="qhv ${hv.includes("win")?"on":""}" title="ฉากหัวใจแบบชนะ">♥</i><i class="qhv ${hv.includes("lose")?"on":""}" title="ฉากหัวใจแบบสัญญาปีหน้า">♥</i><small title="ความสนิทสูงสุด">${bd||""}</small></td></tr>`;}).join("");
  return `<h3>สถิติของคุณ</h3>
   <div class="qst-wrap"><table class="qst"><thead><tr><th></th><th>รอบ</th><th>แชมป์</th><th>รองฯ</th><th>ตกรอบ</th><th>พลาด</th><th>หัวใจ</th></tr></thead><tbody>${rows}</tbody></table></div>
   <p class="meta">หัวใจสองดวงต่อคน: ดวงแรกจากรอบที่ได้แชมป์หรือรองแชมป์ ดวงที่สองจากรอบที่พลาด ต้องตอบให้ตรงใจเธอเกือบทุกครั้ง</p>`;}
function qHallExport(){const data=JSON.stringify({kind:"mtm-quick-stats",v:1,at:Date.now(),hall:qHall()});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=`muaythaimoe-quick-stats-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function qHallImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.kind!=="mtm-quick-stats"||!Array.isArray(d.hall))throw 0;
  const H=qHall(),ids=new Set(H.map(x=>x.id));let n=0;for(const x of d.hall)if(x&&x.id&&x.p&&!ids.has(x.id)){H.push(x);n++;}H.sort((a,b)=>(a.at||0)-(b.at||0));qHallSave(H);toast(n?`นำเข้าสถิติแล้ว ${n} รอบ`:"ไม่มีรอบใหม่ในไฟล์นี้");render();}catch(e){toast("ไฟล์นี้ไม่ใช่ไฟล์สถิติ Quick Mode");}};r.readAsText(file);}
if(typeof document!=="undefined")document.addEventListener("change",e=>{const el=e.target;if(el&&el.dataset&&el.dataset.act==="qhimp"&&el.files&&el.files[0]){qHallImport(el.files[0]);el.value="";}});


/* ---- v1.91.402 (Man: "make the stats colorful, something people want to share"): the manager card.
   A Thai fight-poster look — red sunburst, yellow band, stamped numbers, the girl you trained most — drawn on one 1080×1350 canvas,
   so the card on screen and the shared image are the same picture. ---- */
const QC_GC={S:"#e6a817",A:"#c8402c",B:"#b83f76",C:"#2a7d4a",D:"#2f6fb8",E:"#6758c4",G:"#7a7488"};
const qcImgs={};const qcImg=src=>qcImgs[src]||(qcImgs[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;}));
const qcPort=id=>`${ASSET}${id==="prod_B"?"npc_baiyok":id}_casual.webp`;
function qcFav(H){const n={};for(const r of H)n[r.p]=(n[r.p]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||0)[0]||"kati";}
function qcHeart(x,cx,cy,s,fill,line){x.save();x.translate(cx,cy);x.scale(s/32,s/32);x.beginPath();x.moveTo(0,10);x.bezierCurveTo(-16,-2,-14,-16,-6,-16);x.bezierCurveTo(-2,-16,0,-12,0,-9);x.bezierCurveTo(0,-12,2,-16,6,-16);x.bezierCurveTo(14,-16,16,-2,0,10);x.closePath();
  if(fill){x.fillStyle=fill;x.fill();}x.lineWidth=3;x.strokeStyle=line;x.stroke();x.restore();}
function qcFit(x,t,max,size,w){let s=size;do{x.font=`${w||800} ${s}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;s-=2;}while(x.measureText(t).width>max&&s>14);}
async function qcDraw(cv){const H=qHall();if(!H.length)return;const x=cv.getContext("2d"),W=1080,Hh=1350,fav=qcFav(H),R=H.filter(r=>r.p===fav);
  try{await Promise.all([document.fonts.load('800 80px "Chakra Petch"'),document.fonts.load('600 30px "IBM Plex Sans Thai"')]);}catch(e){}
  const [port,logo,...faces]=await Promise.all([qcImg(qcPort(fav)),qcImg(ASSET+"logo.webp"),...CASUAL_IDS.map(id=>qcImg(faceSrc(id,"happy")))]);
  const INK="#1b1530",RED="#d7263d",YEL="#ffd23f",PAPER="#fff4d6",PINK="#ff5fa2";
  x.clearRect(0,0,W,Hh);x.fillStyle=RED;x.fillRect(0,0,W,Hh);
  x.save();x.translate(330,700);for(let i=0;i<28;i++){x.rotate(Math.PI*2/28);if(i%2)continue;x.beginPath();x.moveTo(0,0);x.lineTo(1400,-90);x.lineTo(1400,90);x.closePath();x.fillStyle="#bf1d32";x.fill();}x.restore();
  x.fillStyle=YEL;x.beginPath();x.moveTo(600,150);x.lineTo(W,120);x.lineTo(W,960);x.lineTo(640,1000);x.closePath();x.fill();
  x.fillStyle="rgba(27,21,48,.16)";for(let yy=160;yy<990;yy+=22)for(let xx=620+((yy/22)%2)*11;xx<W;xx+=22){const r=Math.max(0,(xx-620)/460*5);if(r>.4){x.beginPath();x.arc(xx,yy,r,0,7);x.fill();}}
  if(port){const sc=Math.max(700/port.width,1040/port.height),w=port.width*sc,h=port.height*sc;x.drawImage(port,320-w/2,140,w,h);}
  x.fillStyle=INK;x.fillRect(0,0,W,124);if(logo){const lh=88,lw=logo.width*lh/logo.height;x.drawImage(logo,32,18,lw,lh);}
  x.fillStyle=YEL;x.textAlign="right";qcFit(x,"การ์ดผู้จัดการ",560,44);x.fillText("การ์ดผู้จัดการ",1044,62);x.fillStyle="#fff";x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText("Quick Mode",1044,100);
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),timed=H.filter(r=>r.ms>60000),fast=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const ST=[[String(H.length),"รอบที่ปั้น"],[String(champ),"เข็มขัดแชมป์"],[`${hearts}/${CASUAL_IDS.length*2}`,"ฉากหัวใจ"],[fast?qMin(fast):"–","จบเร็วสุด"]];
  ST.forEach(([v,l],i)=>{const bx=672,by=176+i*190,rot=(i%2?1.6:-1.6)*Math.PI/180;x.save();x.translate(bx+180,by+80);x.rotate(rot);
    x.fillStyle=INK;x.fillRect(-180+8,-80+8,360,160);x.fillStyle=PAPER;x.fillRect(-180,-80,360,160);x.lineWidth=6;x.strokeStyle=INK;x.strokeRect(-180,-80,360,160);
    x.fillStyle=i===1?RED:INK;x.textAlign="center";qcFit(x,v,320,v.length>5?64:88);x.fillText(v,0,18);x.fillStyle=INK;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(l,0,62);x.restore();});
  x.save();x.translate(40,930);x.rotate(-3*Math.PI/180);x.fillStyle=INK;x.fillRect(0,0,600,118);x.fillStyle=YEL;x.fillRect(0,0,14,118);
  x.textAlign="left";x.fillStyle="#fff";qcFit(x,qpName(fav),540,64);x.fillText(qpName(fav),38,64);
  const best=R.slice().sort((a,b)=>QG_CUT.findIndex(q=>q[0]===a.g)-QG_CUT.findIndex(q=>q[0]===b.g))[0];
  x.fillStyle=YEL;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(`คู่หูที่ปั้นบ่อยที่สุด ${R.length} รอบ เกรดดีสุด ${best?best.g:"-"}`,38,100);x.restore();
  x.fillStyle=INK;x.fillRect(0,1066,W,284);
  CASUAL_IDS.forEach((id,i)=>{const cx=96+i*148,cy=1146,r=56,mine=H.filter(q=>q.p===id),hv=qHeartsOf(H,id),ch=mine.some(q=>q.res==="champion"),img=faces[i];
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.closePath();x.fillStyle="#2a2340";x.fill();x.clip();if(img){if(!mine.length)x.filter=typeof quLocked==="function"&&quLocked(id)?"brightness(0)":"grayscale(1) brightness(.35)";x.drawImage(img,cx-r,cy-r,r*2,r*2);x.filter="none";}x.restore();
    x.lineWidth=6;x.strokeStyle=ch?YEL:mine.length?(QP_COL[id]||"#fff"):"#3a3354";x.beginPath();x.arc(cx,cy,r+2,0,7);x.stroke();
    if(ch){x.fillStyle=YEL;x.beginPath();x.arc(cx+r-6,cy-r+8,16,0,7);x.fill();x.fillStyle=INK;x.font='800 20px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(String(mine.filter(q=>q.res==="champion").length),cx+r-6,cy-r+15);}
    qcHeart(x,cx-18,cy+r+30,30,hv.includes("win")?PINK:null,hv.includes("win")?PINK:"#4a4366");qcHeart(x,cx+18,cy+r+30,30,hv.includes("lose")?PINK:null,hv.includes("lose")?PINK:"#4a4366");});
  const n={};H.forEach(r=>n[r.g]=(n[r.g]||0)+1);let gx=40;const gw=1000,gy=1272;
  QG_CUT.forEach(([g])=>{if(!n[g])return;const w=gw*n[g]/H.length;x.fillStyle=QC_GC[g];x.fillRect(gx,gy,w-4,34);if(w>40){x.fillStyle="#fff";x.font='800 24px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(`${g}×${n[g]}`,gx+w/2,gy+26);}gx+=w;});
  x.textAlign="left";x.fillStyle="#b9b2d0";x.font='500 24px "IBM Plex Sans Thai",sans-serif';x.fillText("เกรดของทุกรอบ",40,1336);x.textAlign="right";x.fillText("manmercy.github.io/muay-thai-moe",1040,1336);
  cv.dataset.painted="1";}
function qCardHTML(H){if(!H.length)return `<div class="qcard-empty"><b>การ์ดผู้จัดการ</b><span>ปั้นนักมวยจนจบหนึ่งรอบ แล้วการ์ดของคุณจะขึ้นที่นี่</span></div>`;
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0);
  return `<figure class="qcard"><canvas width="1080" height="1350" data-qcard="1" role="img" aria-label="การ์ดผู้จัดการ: ปั้น ${H.length} รอบ ได้แชมป์ ${champ} ครั้ง ฉากหัวใจ ${hearts} จาก ${CASUAL_IDS.length*2}"></canvas>
   <div class="qcard-btns"><button class="btn primary qcard-share" data-act="qshare">แชร์การ์ด</button><button class="btn qcard-save" data-act="qsave">บันทึกรูป</button><button class="btn gold qcard-lb" data-act="qlbopen">🏆 อันดับออนไลน์</button></div></figure>`;}
async function qShare(saveOnly){const cv=document.querySelector("canvas[data-qcard]");if(!cv)return;if(!cv.dataset.painted)await qcDraw(cv);
  const blob=await new Promise(r=>{try{cv.toBlob(r,"image/png");}catch(e){r(null);}});if(!blob){toast("บันทึกรูปไม่ได้ในเบราว์เซอร์นี้");return;}
  const file=new File([blob],"muaythaimoe-manager-card.png",{type:"image/png"});try{window.MTM_STATS&&MTM_STATS.track("quick_share",{runs:qHall().length,how:saveOnly?"save":"share"});}catch(e){}
  try{if(!saveOnly&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Muay Thai Moe",text:"การ์ดผู้จัดการ Quick Mode ของฉัน"});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);toast("บันทึกรูปการ์ดแล้ว");}
{const _rq=render;render=function(){const out=_rq.apply(this,arguments);try{const cv=document.querySelector("canvas[data-qcard]:not([data-painted])");if(cv){cv.dataset.painted="0";qcDraw(cv);}}catch(e){}return out;};}


/* ---- v1.91.404 Quick Mode online board: the best run of each player, top 10 + your rank. Opt-in with a name; removable.
   Server: tools/worker-qlb.js (an endpoint for the existing mtm-online worker). Only the name, girl, grade, score, record and minutes go up. ---- */
const QLB_URL=()=>(typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev")+"/qlb";
const qlbId=()=>{try{let id=localStorage.getItem("mtm_qid");if(!id){const a="abcdefghijklmnopqrstuvwxyz0123456789";id="";for(let i=0;i<20;i++)id+=a[Math.floor(Math.random()*36)];localStorage.setItem("mtm_qid",id);}return id;}catch(e){return "";}};
/* v1.91.499 (Man: "show Quick Mode players' names automatically, like the story board") — everyone is on the board by default under
   their manager name (the newest story save's, or the Quick run's), unless they chose "ออกจากกระดาน" (mtm_qoff) or typed their own name */
const qlbAutoName=()=>{try{const nm=x=>String((x&&x.player&&x.player.name)||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(typeof G!=="undefined"&&G&&G.casual&&nm(G))return nm(G);const c=typeof loadSlot==="function"?loadSlot("c"):null; /* v1.91.500: Quick runs only — the story save keeps its own name */
  return nm(c)||"ผู้จัดการ "+qlbId().slice(0,4).toUpperCase();}catch(e){return "";}};
const qlbName=()=>{try{if(localStorage.getItem("mtm_qoff"))return "";return localStorage.getItem("mtm_qname")||qlbAutoName();}catch(e){return "";}};
const qlbBest=()=>{const H=qHall();return H.slice().sort((a,b)=>b.sc-a.sc||(a.ms||9e9)-(b.ms||9e9))[0]||null;};
function qlbSend(){const nm=qlbName(),b=qlbBest();if(!nm||!b||!(typeof lbLive==="function"&&lbLive()))return Promise.resolve();
  const body={id:qlbId(),name:nm,p:b.p,g:b.g,sc:b.sc,w:b.w,l:b.l,res:b.res,ms:b.ms||0,run:b.id,v:typeof VERSION!=="undefined"?VERSION:""};
  return fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(body)}).catch(()=>{});}
function qlbLoad(){if(UI.qlbBusy)return;UI.qlbBusy=true;UI.qlbErr=false;try{fetch(QLB_URL()+"?me="+qlbId()).then(r=>r.ok?r.json():null).then(j=>{UI.qlbBusy=false;if(j&&j.ok)UI.qlbData=j;else UI.qlbErr=true;render();}).catch(()=>{UI.qlbBusy=false;UI.qlbErr=true;render();});}catch(e){UI.qlbBusy=false;UI.qlbErr=true;}}
function qlbHTML(){const D=UI.qlbData,me=qlbId().slice(0,8),L=D&&D.top||[],nm=qlbName();
  const row=(r,i)=>`<li class="${r.c===me?"me":""}"><span class="hofr">${i+1}</span><img class="qlb-f" src="${faceSrc(r.p,"happy")}" alt=""><span class="hofn">${esc(r.name)}<small>${esc(qpName(r.p))} · ชนะ ${r.w} แพ้ ${r.l}</small></span><b class="qp-g g-${r.g}">${r.g}</b><span class="hofw lbv"><b>${r.sc}</b> แต้ม</span></li>`;
  const list=!D?`<p class="meta">${UI.qlbErr?"ตอนนี้ต่อกระดานไม่ได้ ลองใหม่ภายหลังนะครับ":"กำลังโหลด…"}</p>${UI.qlbErr?`<button class="btn sm" data-act="qlbretry">ลองอีกครั้ง</button>`:""}`:L.length?`<ol class="hofl lbl">${L.map(row).join("")}</ol>`:`<p class="meta hofe">ยังไม่มีใครขึ้นกระดาน Quick Mode เป็นคนแรกเลยไหม</p>`;
  const M=D&&D.me,b=qlbBest();
  const mine=nm&&M?`<div class="hofme lbme"><span><b>อันดับของคุณ</b><small>${esc(M.name)} · รอบที่ดีที่สุด ${esc(qpName(M.p))} เกรด ${M.g}</small></span><span class="lbrk">#${M.rank}<small>${M.sc} แต้ม</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">เปลี่ยนชื่อ</button><button class="btn sm ghost qlb-off" data-act="qlboff">ออกจากกระดาน</button></span></div>`
    :nm?`<div class="hofme lbme"><span><b>${esc(nm)}</b><small>${b?"กำลังส่งรอบที่ดีที่สุดของคุณ…":"ปั้นจบหนึ่งรอบแล้วชื่อจะขึ้นกระดาน"}</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">เปลี่ยนชื่อ</button><button class="btn sm ghost" data-act="qlboff">ออกจากกระดาน</button></span></div>`
    :`<div class="hofme"><span><b>คุณออกจากกระดานอยู่</b><small>กลับขึ้นกระดานได้ ตั้งชื่อที่จะแสดงตรงนี้ (แสดงแค่ชื่อ สาว เกรด และคะแนนของรอบที่ดีที่สุด)</small></span><span class="hofjoin"><input id="qlbname" maxlength="16" value="" placeholder="ชื่อที่จะแสดง" aria-label="ชื่อที่แสดงบนกระดาน"><button class="btn sm primary" data-act="qlbjoin">ขึ้นกระดาน</button></span></div>`;
  return `<p class="meta">คะแนนรอบที่ดีที่สุดของแต่ละคน (คะแนนเดียวกับที่ใช้ตัดเกรด)${D&&D.n?` · ทั้งหมด ${D.n} คน`:""}</p>${mine}<div class="hofcat lbcat">${list}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qlbjoin:()=>{const el=document.getElementById("qlbname"),v=(el&&el.value||"").replace(/[<>]/g,"").trim().slice(0,16);if(!v){toast("ใส่ชื่อที่จะแสดงก่อนนะ");return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
   try{window.MTM_STATS&&MTM_STATS.track("quick_board_join",{});}catch(e){}qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlboff:()=>{try{localStorage.removeItem("mtm_qname");localStorage.setItem("mtm_qoff","1");}catch(e){}(typeof lbLive==="function"&&lbLive()?fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({id:qlbId(),remove:true})}):Promise.resolve()).catch(()=>{}).finally(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlbren:()=>{UI.modal={type:"qname",ren:true,back:UI.modal&&UI.modal.back};render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);},
 qlbretry:()=>{UI.qlbErr=false;UI.qlbData=null;qlbLoad();render();},
 qlbopen:()=>{UI.hofQ=true;UI.qlbData=null;UI.modal={type:"hof",back:"qhall"};render();}});

/* ---- the Quick Mode hall ---- */
function qhallHTML(){const H=qHall(),T=qTitlesOf(H),byP={};for(const r of H){const b=byP[r.p]=byP[r.p]||{n:0,best:null,champ:0};b.n++;if(r.res==="champion")b.champ++;if(!b.best||QG_CUT.findIndex(x=>x[0]===r.g)<QG_CUT.findIndex(x=>x[0]===b.best))b.best=r.g;}
  const all7=new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7;
  return `<div class="qhl"><h2>หอเกียรติยศ Quick Mode</h2>${qCardHTML(H)}
   <div class="qhl-girls">${CASUAL_IDS.map(id=>{const b=byP[id],lk=quLocked(id);return `<${b&&b.champ?`button data-act="qcg" data-v="${id}" aria-label="ดูภาพฉลองแชมป์"`:"div"} class="qhl-g ${b&&b.champ?"champ":""}"><img src="${faceSrc(id,"happy")}" alt="" class="${lk?"lk":""}"><b>${lk?"???":esc(qpName(id))}</b><small>${b?`${b.n} รอบ · ดีสุด ${b.best}${qHeartsOf(H,id).length?` · ♥${qHeartsOf(H,id).length}/2`:""}`:"ยังไม่เคยปั้น"}</small>${b&&b.champ?`<i class="qhl-belt" title="แชมป์ ${b.champ} ครั้ง">🏆${b.champ>1?"×"+b.champ:""}</i>`:""}</${b&&b.champ?"button":"div"}>`;}).join("")}</div>
   <p class="meta">แตะรูปที่มีถ้วยเพื่อดูภาพฉลองแชมป์</p>
   ${qStatsHTML(H)}
   <h3>ตำแหน่ง ${T.length}/${QTITLES.length}</h3>
   <div class="qhl-titles">${QTITLES.map(x=>`<div class="qhl-t ${T.includes(x.id)?"on":""}"><b>${T.includes(x.id)?"🏅 ":"🔒 "}${x.t}</b><small>${x.d}</small></div>`).join("")}</div>
   ${all7?`<button class="btn gold qhl-sp" data-act="qall7">✨ ฉากพิเศษ: เจ็ดเข็มขัด ▸</button>`:`<p class="meta">ได้แชมป์ครบทั้ง 7 คน จะเปิดฉากพิเศษ</p>`}
   <h3>ประวัติการปั้น (${H.length})</h3>
   ${H.length?`<div class="qhl-runs">${H.slice().reverse().slice(0,30).map(r=>`<div class="qhl-r"><img src="${faceSrc(r.p,"happy")}" alt=""><span><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ชนะ ${r.w} แพ้ ${r.l}${r.ms?` · ${qMin(r.ms)}`:""}${r.hv?" · ♥":""}</small></span><span class="pill ${r.res==="champion"?"gold":""}">${QRES_T[r.res]||""}</span><b class="qp-g g-${r.g}">${r.g}</b></div>`).join("")}</div>`:`<p class="meta">ยังไม่มีรอบที่ปั้นจบ</p>`}
   <div class="qhl-io"><button class="btn sm" data-act="qhexp">สำรองสถิติเป็นไฟล์</button><label class="btn sm">นำเข้าสถิติ<input type="file" accept=".json,application/json" data-act="qhimp" hidden></label></div>
   <div class="mfoot"><button class="btn" data-act="qhallback">กลับ</button></div></div>`;}
function qAll7Steps(){return [
 {n:"nar",bg:"fair_fest",t:"งานวัดปลายปี เวทีมวยกลางลานวัดมีป้ายผ้าเขียนว่า “เจ็ดเข็มขัด เจ็ดค่าย” ครูแดงยืนกอดอกอยู่หน้าเวที"},
 {n:"kati",f:"happy",l:"casual",t:"ทุกคนมาจริงด้วย! ศิริชัย ดอนสัก ริมปิง โคราช กรุงเทพฯ พยัคฆ์ทอง เวกเตอร์ ครบเจ็ดค่าย!"},
 {n:"mali",f:"happy",l:"casual",t:"มะลิเอาขนมจากไชยามาฝากทุกค่ายเลย~ ใครแย่งต้องชกกันก่อนนะ"},
 {n:"rin",f:"happy",l:"casual",t:"เจ็ดคน เจ็ดสไตล์ ฉันทำตารางเทียบไว้แล้วค่ะ …แต่คืนนี้ไม่เปิดดูดีกว่า"},
 {n:"ploy",f:"happy",l:"casual",t:"พ่อฝากถามว่าปีหน้าจะมาจัดค่ายซ้อมรวมที่โรงยิมโคราชไหม"},
 {n:"fah",f:"flustered",l:"casual",t:"ไม่ได้มาเพราะคิดถึงใครหรอกนะ! ยายบอกให้มาเฉย ๆ!"},
 {n:"pailin",f:"happy",l:"fight",t:"ปีที่แล้วเราอยู่คนละค่าย คนละฝั่งเวที ปีนี้ขอยืนฝั่งเดียวกันสักคืน"},
 {n:"prod_B",f:"happy",l:"fight",t:"ฉันวาดภาพหมู่ไว้ทุกปี แชมป์เจ็ดคน …ตรงกลางเป็นผู้จัดการคนเดิมทุกปี"},
 {n:"coach",f:"surprised",t:"…ทำไมคนนั้นมายืนอยู่ตรงนี้ได้"},
 {n:"nar",t:"ครูแดงพยักหน้าให้ชมพู่ครั้งเดียว ชมพู่กอดอกตอบ ท่าเดียวกันไม่ผิดเพี้ยน"},
 {n:"coach",f:"happy",t:"อย่าถาม ไม่ต้องรู้ …ยิมเล็ก ๆ ของฉันส่งแชมป์ได้ครบเจ็ดคนแล้ว คุ้มทุกปีนั่นแหละ"},
 {n:"nar",t:"คืนนั้นเจ็ดคนขึ้นเวทีพร้อมกัน ไม่ได้มาชก แต่มาไหว้ครูด้วยกัน ใต้แสงไฟงานวัดที่ไม่มีใครอยากให้ดับ"}];}
if(typeof ACT!=="undefined"){const _go=ACT.casualgo;Object.assign(ACT,{
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}
  if(!(d&&d.mOk)&&qHall().length){UI.qMentorSel=[];UI.modal={type:"qmentor",pick};try{AU.sfx("ui");}catch(e){}render();return;}
  _go({v:pick});},
 qmtog:d=>{const s=UI.qMentorSel=UI.qMentorSel||[];const i=s.indexOf(d.v);if(i>=0)s.splice(i,1);else{if(s.length>=2)s.shift();s.push(d.v);}try{AU.sfx("choose");}catch(e){}render();},
 qmgo:d=>{const pick=UI.modal&&UI.modal.pick;if(!pick)return;if(d.v!=="1")UI.qMentorSel=[];const sel=UI.qMentorSel;ACT.casualgo({v:pick,mOk:1});},
 qhall:()=>{UI.modal={type:"qhall"};render();},
 qhexp:()=>qHallExport(),
 qshare:()=>{qShare(false);},
 qsave:()=>{qShare(true);},
 qhallback:()=>{UI.modal={type:"casual"};render();},
 qcg:d=>{UI.modal={type:"qcg",id:d.v};render();},
 qall7:()=>{const tmp=!G;if(tmp){G=newGame({seed:7});G.__tmp=1;}UI.modal=null;UI.title=null;try{AU.startMusic("parade");}catch(e){}playScene(qAll7Steps(),()=>{try{AU.startMusic("title");}catch(e){}if(G&&G.__tmp)G=null;UI.title="menu";UI.modal={type:"qhall"};render();},{bg:"fair_fest",look:"casual",parade:true});}});}
function qcgHTML(){const id=UI.modal.id;return `<div class="cdfull" data-act="qhall"><img src="${ASSET}cg_champ_${id}.webp" alt=""><p class="meta center">${esc(qpName(id))} · แชมป์จังหวัด · แตะเพื่อกลับ</p></div>`;}
