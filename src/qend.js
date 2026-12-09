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
   {n:"nar",t:"คืนนั้นกะทิเอาเข็มขัดไปวางหน้ารูปปู่ชัยในห้องเก็บของ แล้วนั่งอยู่ตรงนั้นนานจนไฟดับ"},
   {n:"kati",f:"happy",l:"casual",t:"คุณปู่คะ ค่ายที่ใครก็ว่าใกล้ปิด ปีนี้มีแชมป์จังหวัดแล้วนะคะ"},
   {n:"nar",t:"เช้าวันเสาร์ มีเด็กผู้หญิงสามคนมายืนเกาะรั้วค่าย ถามเสียงเบา ๆ ว่าที่นี่รับผู้หญิงซ้อมไหม"},
   {n:"kati",f:"happy",l:"casual",t:"รับค่ะ! ที่ค่ายนี้ ข้ามเชือกได้เสมอ!"}],
  final:[
   {n:"nar",t:"กะทิไม่ร้องไห้บนเวที เธอไปร้องหลังค่ายตอนเก็บนวมเข้าตู้"},
   {n:"kati",f:"sad",l:"casual",t:"เหลืออีกแค่ไฟต์เดียวเองค่ะ… ปีหน้าหนูจะขึ้นเวทีนั้นอีก"},
   {n:"coach",t:"ปู่ชัยแพ้ชิงมาสามครั้งกว่าจะได้เข็มขัดเส้นแรก เธอเพิ่งครั้งเดียว"},
   {n:"kati",f:"happy",l:"casual",t:"งั้นหนูยังเหลือสิทธิ์แพ้อีกสองครั้งใช่ไหมคะ! …ล้อเล่นค่ะ ครั้งหน้าหนูเอาให้ได้"}],
  lose:[
   {n:"nar",t:"ปีนี้กะทิตกรอบก่อนถึงชิง ค่ายเงียบไปสองวันเต็ม"},
   {n:"kati",f:"sad",l:"casual",t:"หนูขอโทษนะคะ ผู้จัดการ… หนูทำได้ไม่ถึงที่สัญญาไว้"},
   {n:"nar",t:"วันที่สาม กะทิเป็นคนแรกที่มาเปิดประตูค่ายตอนตีห้า เหมือนทุกวันที่ผ่านมา"},
   {n:"kati",f:"happy",l:"casual",t:"ซ้อมต่อค่ะ! ค่ายนี้ไม่เคยปิดเพราะแพ้"}],
  missed:[
   {n:"nar",t:"ปีนี้ยังไม่ทันถึงรอบใหญ่ งานของเราก็ต้องจบลงก่อน"},
   {n:"kati",f:"sad",l:"casual",t:"หนูรีบเกินไป… ใจร้อนเกินไป คุณปู่ก็เคยว่าหนูแบบนี้"},
   {n:"coach",t:"รู้ตัวก็ดีแล้ว ปีหน้าค่อยวิ่งให้ถูกจังหวะ"}]},
 mali:{champion:[
   {n:"nar",t:"มะลิวิดีโอคอลหาแม่ที่ไชยาทั้งที่ยังใส่ชุดชกอยู่"},
   {n:"mali",f:"happy",l:"casual",t:"แม่~ เห็นเข็มขัดไหม! เงินรางวัลส่งไปเป็นค่ารักษายายแล้วนะ~"},
   {n:"nar",t:"ปลายสายมีเสียงน้องชายตะโกนแทรกว่า ทีมมวยโรงเรียนจะเอารูปพี่ไปติดหน้าห้อง"},
   {n:"mali",f:"flustered",l:"casual",t:"อย่าเอารูปตอนหน้าบวมนะ! เลือกรูปสวย ๆ หน่อย~!"}],
  final:[
   {n:"mali",f:"sad",l:"casual",t:"รองแชมป์ก็ได้เงินรางวัลนะคะ… พอค่ายาของยายไปได้หลายเดือนเลย"},
   {n:"nar",t:"มะลิยิ้มมาตลอดทาง จนรถจอดหน้าบ้านที่ไชยา แล้วเธอก็ร้องไห้ใส่ไหล่แม่"},
   {n:"mali",f:"happy",l:"casual",t:"ปีหน้า มะลิเอาเส้นทองกลับมาให้ได้~ สัญญา"}],
  lose:[
   {n:"nar",t:"มะลินั่งริมท่าเรือดอนสักคนเดียวจนพระอาทิตย์ตก"},
   {n:"mali",f:"sad",l:"casual",t:"มะลิอยากให้แม่ภูมิใจ… แต่ปีนี้ยังไม่ได้"},
   {n:"nar",t:"แม่ส่งข้อความมาสั้น ๆ ว่า “กลับมากินแกงไตปลา แม่ภูมิใจตั้งแต่ลูกกล้าขึ้นเวทีแล้ว”"},
   {n:"mali",f:"happy",l:"casual",t:"…แม่ขี้โกงอ่ะ ส่งมาตอนกำลังเศร้าเลย~"}],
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
   {n:"fah",f:"happy",l:"casual",t:"…วันนี้ขอร้องหน่อยละกัน แค่วันนี้นะ!"}],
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
   {n:"prod_B",f:"flustered",l:"fight",t:"ใบหยกจะขีดฆ่าบรรทัดนี้ค่ะ… มือมันไม่ยอมขีดค่ะ"},
   {n:"nar",t:"สุดท้ายเธอไม่ขีด แต่เขียนต่อข้างล่างว่า “ท่าของยาย ชนะแล้ว”"}],
  final:[
   {n:"prod_B",f:"sad",l:"fight",t:"ผลรอบชิง: แพ้คะแนน 48 ต่อ 47 ค่ะ ห่างกันหนึ่งคะแนน"},
   {n:"prod_B",f:"angry",l:"fight",t:"ใบหยกบันทึกหนึ่งคะแนนนั้นไว้แล้ว ปีหน้าจะเอามันคืนค่ะ"},
   {n:"coach",t:"เด็กคนนี้นับทุกอย่างจริง ๆ"}],
  lose:[
   {n:"prod_B",f:"sad",l:"fight",t:"ที่พยัคฆ์ทอง แพ้หนึ่งครั้งคือชื่อหายไปจากรายชื่อค่ะ"},
   {n:"nar",t:"แต่ปีนี้รายชื่อนักมวยของคุณมีชื่อเธอเป็นชื่อเดียว และคุณไม่ลบมัน"},
   {n:"prod_B",f:"happy",l:"fight",t:"…ขอบคุณค่ะ ใบหยกบันทึกเรื่องนี้ไว้ในหน้าพิเศษ"}],
  missed:[
   {n:"prod_B",f:"sad",l:"fight",t:"ข้อมูลไม่พอค่ะ ปีนี้ใบหยกเริ่มช้าเกินไป"},
   {n:"coach",t:"ข้อมูลไม่เคยพอหรอก ขึ้นชกให้มากขึ้น"},
   {n:"prod_B",f:"happy",l:"fight",t:"รับทราบค่ะ: ขึ้นชกให้มากขึ้น"}]}};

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
  const rec={id:Date.now().toString(36)+Math.floor(rng()*1e4).toString(36),p,camp:G.casual.camp,res,g,sc,w,l,o:Math.round(ovr(f.a)*10)/10,top,st,at:Date.now(),m:(G.casual.mentors||[]).map(m=>m.p)};
  H.push(rec);qHallSave(H);const now=qTitlesOf(H),fresh=now.filter(x=>!before.includes(x));
  G.casual.hall={rec,fresh};try{save();}catch(e){}return G.casual.hall;}

/* ---- the ending ---- */
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p),semi=[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&(!c.a||c.a===p)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?QGOALS[G.casual.fail]:null;
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth";
  const H=G.casual?qHallAdd(G,key,w,l):{rec:{g:"G",st:1},fresh:[]},g=H.rec.g;
  const title=(champ?"แชมป์จังหวัดในปีเดียว!":miss?`พลาดเป้าหมาย: ${miss.t}`:fin?"รองแชมป์จังหวัด":semi?"ไปถึงรอบรองชิง":"ปีแรกของการปั้น")+` · เกรด ${g}`;
  const E=(QEND[p]||QEND.kati)[champ?"champion":miss?"missed":fin?"final":"lose"]||[];
  return {key,title,grade:g,steps:[
   {n:"nar",bg:qcKey(G),t:`หนึ่งปีของ${casName(G,p)}กับ${G.casual.camp||"ค่ายศิริชัย"}: ขึ้นชก ${w+l} ไฟต์ ชนะ ${w} แพ้ ${l}`},
   ...E.map((s,i)=>i===0?{...s,bg:s.bg||qcKey(G)}:s),
   ...(typeof qHeartSteps==="function"?qHeartSteps(G,champ||fin):[]), /* v1.91.400: her heart epilogue when the bond is high enough */
   {n:"nar",t:`ผลการปั้น: เกรด ${g} · ${"★".repeat(H.rec.st)}${"☆".repeat(3-H.rec.st)} · บันทึกไว้ในหอเกียรติยศ Quick Mode แล้ว${H.fresh.length?` · ได้ตำแหน่งใหม่: ${H.fresh.map(id=>QTITLES.find(x=>x.id===id).t).join(", ")}`:""}`},
   {n:"nar",t:`${casName(G,p)}เป็นพี่เลี้ยงให้นักมวยรอบหน้าได้แล้ว (เลือกได้ก่อนเริ่มรอบใหม่)`},
   {n:"nar",t:"— จบ Quick Mode · ลองปั้นนักมวยคนอื่น หรือเล่น Story Mode เพื่อเนื้อเรื่องเต็ม —"}]};}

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

/* ---- the Quick Mode hall ---- */
function qhallHTML(){const H=qHall(),T=qTitlesOf(H),byP={};for(const r of H){const b=byP[r.p]=byP[r.p]||{n:0,best:null,champ:0};b.n++;if(r.res==="champion")b.champ++;if(!b.best||QG_CUT.findIndex(x=>x[0]===r.g)<QG_CUT.findIndex(x=>x[0]===b.best))b.best=r.g;}
  const all7=new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7;
  return `<div class="qhl"><h2>หอเกียรติยศ Quick Mode</h2>
   <div class="qhl-girls">${CASUAL_IDS.map(id=>{const b=byP[id],lk=quLocked(id);return `<${b&&b.champ?`button data-act="qcg" data-v="${id}" aria-label="ดูภาพฉลองแชมป์"`:"div"} class="qhl-g ${b&&b.champ?"champ":""}"><img src="${faceSrc(id,"happy")}" alt="" class="${lk?"lk":""}"><b>${lk?"???":esc(qpName(id))}</b><small>${b?`${b.n} รอบ · ดีสุด ${b.best}`:"ยังไม่เคยปั้น"}</small>${b&&b.champ?`<i class="qhl-belt" title="แชมป์ ${b.champ} ครั้ง">🏆${b.champ>1?"×"+b.champ:""}</i>`:""}</${b&&b.champ?"button":"div"}>`;}).join("")}</div>
   <p class="meta">แตะรูปที่มีถ้วยเพื่อดูภาพฉลองแชมป์</p>
   <h3>ตำแหน่ง ${T.length}/${QTITLES.length}</h3>
   <div class="qhl-titles">${QTITLES.map(x=>`<div class="qhl-t ${T.includes(x.id)?"on":""}"><b>${T.includes(x.id)?"🏅 ":"🔒 "}${x.t}</b><small>${x.d}</small></div>`).join("")}</div>
   ${all7?`<button class="btn gold qhl-sp" data-act="qall7">✨ ฉากพิเศษ: เจ็ดเข็มขัด ▸</button>`:`<p class="meta">ได้แชมป์ครบทั้ง 7 คน จะเปิดฉากพิเศษ</p>`}
   <h3>ประวัติการปั้น (${H.length})</h3>
   ${H.length?`<div class="qhl-runs">${H.slice().reverse().slice(0,30).map(r=>`<div class="qhl-r"><img src="${faceSrc(r.p,"happy")}" alt=""><span><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ชนะ ${r.w} แพ้ ${r.l}</small></span><span class="pill ${r.res==="champion"?"gold":""}">${QRES_T[r.res]||""}</span><b class="qp-g g-${r.g}">${r.g}</b></div>`).join("")}</div>`:`<p class="meta">ยังไม่มีรอบที่ปั้นจบ</p>`}
   <div class="mfoot"><button class="btn" data-act="qhallback">กลับ</button></div></div>`;}
function qAll7Steps(){return [
 {n:"nar",bg:"fair_fest",t:"งานวัดปลายปี เวทีมวยกลางลานวัดมีป้ายผ้าเขียนว่า “เจ็ดเข็มขัด เจ็ดค่าย” ครูแดงยืนกอดอกอยู่หน้าเวที"},
 {n:"kati",f:"happy",l:"casual",t:"ทุกคนมาจริงด้วย! ศิริชัย ดอนสัก ริมปิง โคราช กรุงเทพฯ พยัคฆ์ทอง เวกเตอร์ ครบเจ็ดค่าย!"},
 {n:"mali",f:"happy",l:"casual",t:"มะลิเอาขนมจากไชยามาฝากทุกค่ายเลย~ ใครแย่งต้องชกกันก่อนนะ"},
 {n:"rin",f:"happy",l:"casual",t:"เจ็ดคน เจ็ดสไตล์ ฉันทำตารางเทียบไว้แล้วค่ะ …แต่คืนนี้ไม่เปิดดูดีกว่า"},
 {n:"ploy",f:"happy",l:"casual",t:"พ่อฝากถามว่าปีหน้าจะมาจัดค่ายซ้อมรวมที่โรงยิมโคราชไหม"},
 {n:"fah",f:"flustered",l:"casual",t:"ไม่ได้มาเพราะคิดถึงใครหรอกนะ! ยายบอกให้มาเฉย ๆ!"},
 {n:"pailin",f:"happy",l:"fight",t:"ปีที่แล้วเราอยู่คนละค่าย คนละฝั่งเวที ปีนี้ขอยืนฝั่งเดียวกันสักคืน"},
 {n:"prod_B",f:"happy",l:"fight",t:"บันทึกค่ะ: แชมป์เจ็ดคน ผู้จัดการหนึ่งคน …ผู้จัดการคนเดียวกันทุกปีค่ะ"},
 {n:"coach",t:"ไม่ต้องมองฉัน ฉันแค่ตามผู้จัดการไปทุกค่าย …แต่ก็คุ้มทุกค่ายนั่นแหละ"},
 {n:"nar",t:"คืนนั้นเจ็ดคนขึ้นเวทีพร้อมกัน ไม่ได้มาชก แต่มาไหว้ครูด้วยกัน ใต้แสงไฟงานวัดที่ไม่มีใครอยากให้ดับ"}];}
if(typeof ACT!=="undefined"){const _go=ACT.casualgo;Object.assign(ACT,{
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}
  if(!(d&&d.mOk)&&qHall().length){UI.qMentorSel=[];UI.modal={type:"qmentor",pick};try{AU.sfx("ui");}catch(e){}render();return;}
  _go({v:pick});},
 qmtog:d=>{const s=UI.qMentorSel=UI.qMentorSel||[];const i=s.indexOf(d.v);if(i>=0)s.splice(i,1);else{if(s.length>=2)s.shift();s.push(d.v);}try{AU.sfx("choose");}catch(e){}render();},
 qmgo:d=>{const pick=UI.modal&&UI.modal.pick;if(!pick)return;if(d.v!=="1")UI.qMentorSel=[];const sel=UI.qMentorSel;ACT.casualgo({v:pick,mOk:1});},
 qhall:()=>{UI.modal={type:"qhall"};render();},
 qhallback:()=>{UI.modal={type:"casual"};render();},
 qcg:d=>{UI.modal={type:"qcg",id:d.v};render();},
 qall7:()=>{const tmp=!G;if(tmp){G=newGame({seed:7});G.__tmp=1;}UI.modal=null;UI.title=null;try{AU.startMusic("parade");}catch(e){}playScene(qAll7Steps(),()=>{try{AU.startMusic("title");}catch(e){}if(G&&G.__tmp)G=null;UI.title="menu";UI.modal={type:"qhall"};render();},{bg:"fair_fest",look:"casual",parade:true});}});}
function qcgHTML(){const id=UI.modal.id;return `<div class="cdfull" data-act="qhall"><img src="${ASSET}cg_champ_${id}.webp" alt=""><p class="meta center">${esc(qpName(id))} · แชมป์จังหวัด · แตะเพื่อกลับ</p></div>`;}
