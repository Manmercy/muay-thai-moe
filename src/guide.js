// ================= MUAY THAI MOE — game guide (สารานุกรมเกม) =================
/* v1.91.201 (Man): players asked which style beats which, then Man asked for a whole in-game guide.
   Opened from Settings (pixel book) and from little "?" links next to what a chapter explains.
   A chapter is {id, t (title), ic (emoji), on (optional: shown only when true), h (returns HTML)}. */
const BOOK_PX=pxIcon([".kkkkk....kkkkk.","kwwwwwkkkkwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kwllllwkkwllllwk","kwwwwwwkkwwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kkkkkkkrrkkkkkkk",".bbbbbbrrbbbbbb.","........r......."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#e8b84a",r:"#c8283c"}).replace('class="pxi"','class="pxi bookpx"');
const STY_ORDER=["power","footwork","pressure","inside","counter"];
const STY_WHY={
  power:{w:{footwork:"ถอยหนีได้แต่หนีไม่พ้นหมัดเดียวที่เข้าเต็ม ๆ",pressure:"เดินหน้าเข้ามาชนหมัดหนักเอง"},l:{inside:"ประชิดจนออกหมัดไม่เต็มแรง",counter:"ออกหมัดหนักแล้วเปิดช่องให้สวน"}},
  footwork:{w:{pressure:"บุกตามเท่าไหร่ก็ไม่ทัน เปลืองแรงเปล่า",inside:"รักษาระยะ ไม่ให้เข้ามาประชิด"},l:{power:"ขยับวนแต่โดนหมัดหนักลูกเดียวก็จบ",counter:"ขยับเข้าออกตลอด เลยเข้าทางจังหวะสวน"}},
  pressure:{w:{inside:"ดันจนเสียหลักก่อนจะได้ล็อกคอ",counter:"กดดันไม่ให้มีจังหวะรอสวน"},l:{power:"บุกเข้าไปเจอหมัดหนักรอรับ",footwork:"ไล่ตามคนเท้าไวจนแรงหมด"}},
  inside:{w:{counter:"ประชิดจนไม่มีระยะให้สวน",power:"เข้าวงในจนหมัดหนักเหวี่ยงไม่ได้"},l:{pressure:"โดนดันถอยก่อนจะได้ล็อก",footwork:"เข้าประชิดไม่ถึงตัว"}},
  counter:{w:{power:"รอให้ออกหมัดหนักแล้วสวนช่องที่เปิด",footwork:"อ่านจังหวะเข้าออกแล้วสวนตรงจังหวะ"},l:{pressure:"โดนกดดันจนไม่มีจังหวะรอ",inside:"โดนประชิดจนไม่มีระยะสวน"}}};
const styChip=(a,b)=>{const e=styleEdge(a,b);return e>0?'<i class="stye up">ได้ทาง</i>':e<0?'<i class="stye dn">เสียทาง</i>':'<i class="stye eq">สูสี</i>';};
function styTableHTML(){const H=STY_ORDER.map(k=>`<th>${FSTYLE[k]}</th>`).join("");
  return `<div class="stytbl-w"><table class="stytbl"><tr><th>เรา ↓ · คู่ชก →</th>${H}</tr>${STY_ORDER.map(a=>`<tr><th>${FSTYLE[a]}</th>${STY_ORDER.map(b=>{const e=a===b?0:styleEdge(a,b);return `<td class="${a===b?"same":e>0?"w":"l"}">${a===b?"–":e>0?"ชนะ":"แพ้"}</td>`;}).join("")}</tr>`).join("")}</table></div>`;}
function styHeroLinesA(){return CANON_IDS.filter(id=>HOME_STYLE[id]&&G&&G.F[id]).map(id=>`<b>${esc(G.F[id].name)}</b><small>${styleLines(G.F[id]).map(x=>`${esc(x.name)} → ${FSTYLE[x.st]}${x.own?" (ตัวตน)":""}`).join(" · ")}${OWN_FX[id]?`<br>${OWN_FX[id].n}: ${OWN_FX[id].d}`:""}</small>`);}
const gp=t=>`<p>${t}</p>`,gh=t=>`<h3>${t}</h3>`,gl=a=>`<ul class="glist">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`,gtip=t=>`<p class="gtip">💡 ${t}</p>`,
  glink=(id,t)=>`<button class="btn sm glink" data-act="guide" data-v="${id}">${t} ›</button>`;
/* v1.91.611 (Man, 30 Dec: "update the guide, with pictures, and share the parts out so it is nice to use"): every chapter has a cover from the game itself, the index is a wall of covers in five groups,
   the lists that name things show the thing, and three chapters are new: the four regions, the side arenas, friends and codes */
const gpi=k=>typeof PIC==="function"?PIC(k):"",gim=f=>`<img src="${ASSET}${f}.webp" alt="" loading="lazy">`,
  grow=a=>`<ul class="guls">${a.map(([p,t,d])=>`<li><i>${p}</i><span><b>${t}</b>${d?`<small>${d}</small>`:""}</span></li>`).join("")}</ul>`,
  /* the same list as before, "<b>name</b> · what it does", with a picture in front of each */
  gpl=(P,L)=>{const R=[],Z=[];L.forEach((x,i)=>{const m=/^<b>([\s\S]*?)<\/b>\s*[·:：]?\s*([\s\S]*)$/.exec(x);if(m&&P[i])R.push([P[i],m[1],m[2]]);else Z.push(x);});return grow(R)+(Z.length?gl(Z):"");},
  /* one frame of a sheet: file, columns, rows, column, row */
  gfr=(f,c,r,x,y,cl)=>`<i class="gspr ${cl||""}" style="background-image:url(${ASSET}${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${x/(c-1)*100}% ${y/(r-1)*100}%"></i>`;
const GUIDE=[
 {id:"week",ic:"⌛",t:"หนึ่งสัปดาห์ในค่าย",h:()=>
  gp("เกมเดินทีละสัปดาห์ ปีหนึ่งมี <b>52 สัปดาห์</b> ในแต่ละสัปดาห์ให้ทำตามนี้")+
  gpl([icon("train",1),icon("fights",1),gpi("p_drum"),icon("people",1),icon("home",1)],["<b>1. ฝึก</b> · ตั้งโปรแกรมซ้อมให้นักมวยแต่ละคน","<b>2. ไฟต์</b> · รับข้อเสนอชก ดูเทปคู่ชก ตั้งแผนไฟต์","<b>3. กิจกรรมค่าย</b> · เลือกได้สัปดาห์ละ 1 อย่าง บางอย่างได้เงิน บางอย่างช่วยนักมวย","<b>4. ตัวละคร</b> · ชวนนักมวยไปเที่ยว คุย หรือให้ของขวัญ","<b>5. จบสัปดาห์</b> · ซ้อม ชก แล้วดูสรุปผลกับเงินเข้าออก"])+
  gh("เป้าหมายของปี")+
  gl(["สัปดาห์ 1–20 <b>รอบตำบล</b> · ท็อป 4 ของรุ่นได้ไปต่อ","สัปดาห์ 21–40 <b>รอบอำเภอ</b> · ท็อป 4 ของรุ่นได้ไปต่อ","สัปดาห์ 44 <b>รองชิงจังหวัด</b> · สัปดาห์ 49 <b>ชิงแชมป์จังหวัด</b>"])+
  gh("ระวังเงินหมด")+
  gp("เงินติดลบได้ไม่นาน ถ้าติดลบเกิน ฿10,000 ติดกัน 4 สัปดาห์ หรือติดลบเกิน ฿40,000 ค่ายจะปิดและเกมจบ")+
  gtip("ปุ่มจบสัปดาห์บอกว่ายังเหลืออะไรที่ไม่ได้ทำ ถ้ายังไม่รู้จะทำอะไร ให้ตั้งซ้อม รับไฟต์ แล้วจบสัปดาห์ได้เลย")},
 {id:"train",ic:"💪",t:"ซ้อมและดูเทป",h:()=>
  gp("โปรแกรมซ้อมเลือกได้ทีละคน แต่ละโปรแกรมเพิ่มค่าพลังคนละแบบ")+
  grow(Object.entries(PRESETS).map(([k,P])=>[gpi(k),P.name,P.desc]))+
  gh("ความหนัก")+
  gl(["<b>เบา</b> · ได้ผลน้อย ล้าน้อย","<b>ปกติ</b> · พอดี ๆ","<b>หนัก</b> · ได้ผลมากขึ้นราว 40% แต่ล้าเพิ่มราว 50%"])+
  gh("ความล้าและบาดเจ็บ")+
  gl(["ยิ่งล้า ซ้อมยิ่งได้ผลน้อย","ล้าเกิน <b>70</b> เสี่ยงบาดเจ็บ ต้องพัก 2–3 สัปดาห์","พักฟื้นจนหายล้าแล้ว นักมวยจะกลับไปซ้อมโปรแกรมเดิมเอง","ห้องฟื้นฟู ครัว และห้องอบสมุนไพร ช่วยลดความล้า"])+
  gh("ค่าพลัง")+
  gp("ค่าพลังเต็ม <b>20</b> ยิ่งใกล้เต็มยิ่งขึ้นช้า ซ้อมโปรแกรมที่ตรงสายของตัวเองจะขึ้นได้ไกลกว่า")+
  gh("ดูเทปและฝึกแก้ทาง")+
  gl(["<b>ดูเทป</b> · เสียเงินนิดหน่อย แล้วรู้จุดอ่อน แผนที่ได้เปรียบ และสไตล์ของคู่ชก ข้อมูลใช้ได้ 8 สัปดาห์","<b>ฝึกแก้ทาง</b> · ดูเทปแล้วครูจะบอกโปรแกรมที่แก้อาวุธหลักของคู่ชก ให้ซ้อมสัปดาห์ก่อนชก วันชกอาวุธนั้นจะโดนเรายากขึ้น","<b>เตรียมไฟต์</b> · ซ้อมเบาในสัปดาห์ที่ชก ได้ความพร้อมเพิ่ม และยังเก็บโบนัสแก้ทางไว้ได้"])+
  gh("คู่ซ้อม")+
  gl(["ค่ายมีนักมวย 2 คนขึ้นไป จับคู่ซ้อมได้สัปดาห์ละคู่ (กดให้จับเองหรือปักคู่ไว้)","ซ้อมคู่ได้ผลมากขึ้น ยิ่งเข้าขา (Lv.1–3) ยิ่งได้มาก แต่ล้าเพิ่มนิดหน่อย","บาดเจ็บหรือไม่อยู่ค่าย ซ้อมคู่ไม่ได้","คู่ร่วมสายที่เข้าขาถึง Lv.3 ได้ <b>ท่าคู่</b> ติดตัวทั้งสองคน"])+
  gtip("สัปดาห์ก่อนชกให้ฝึกแก้ทาง แล้วสัปดาห์ที่ชกให้เตรียมไฟต์ จะได้โบนัสทั้งสองอย่าง")},
 {id:"fight",ic:"⚔",t:"บนเวที",h:()=>
  gh("ก่อนขึ้นชก")+
  gl([`<b>แผนไฟต์</b> · ${Object.values(PLANS).map(P=>`${P.name} (${P.desc})`).join(" · ")}`,"<b>เป้าหมาย</b> · เล่นหัว แรงแต่เข้ายาก · เล่นลำตัว ดูดแรงคู่ชก · เตะขา คู่ชกช้าลง","ดูเทปแล้ว แผนที่ครูแนะนำจะมีดาว ★ ถ้าไม่แน่ใจเลือกแผนนั้นได้เลย"])+
  gh("ระหว่างยก")+
  gl(["กดใช้ <b>สกิล</b> ได้ยกละ 1 ท่า ใช้แล้วท่านั้นต้องพัก 1 ยก","สกิลกินแรงจาก <b>หลอดทอง</b> ท่าขั้นสูงกินแรงมากขึ้น ถ้าแรงไม่พอจะกดไม่ได้","เจ็บหนักหรือคะแนนตามหลัง นักมวยอาจเข้า <b>โหมดเลือดเดือด</b> สวนแรงขึ้นและคริง่ายขึ้นชั่วครู่ ไฟต์ละครั้ง"])+
  gh("พักยก")+
  gl([`<b>คำสั่งมุมเวที</b> · ${Object.values(CORNER).map(C=>C.name).join(" · ")}`,"<b>นวดมุม</b> (มินิเกม) · ถูกครบได้แรงคืน +20 ถูก 2 ใน 3 ได้ +10"])+
  gh("อาวุธแต่ละแบบ")+
  gpl([gfr("ploy_special",4,2,0,1),gfr("mali_special",4,2,1,1),gfr("rin_special",4,2,3,0),gfr("kati_special",4,2,2,1),gfr("fah_special",4,2,1,1)],["<b>หมัด</b> · หมัดชุด ยิ่งเข้าติดกันยิ่งแม่นและได้แต้มเพิ่ม (ขึ้น <i>หมัดชุด xN</i>) ถ้าพลาดแล้วโดนสวน ชุดจะหลุด","<b>เตะ</b> · แต้มเยอะ ดูดแรงคู่ชก เตะหัวมีลุ้นน็อก แต่โดนยกแข้งรับได้","<b>เข่า</b> · เก่งที่สุดในการปล้ำ ดูดแรงคู่ชกหนัก คริเข้าลำตัวแล้วคู่ชก <i>หอบ</i>","<b>ศอก</b> · คริบ่อยและแรงที่สุด ทำแผลแตกจนแพทย์สั่งยุติได้ แต่ระยะสั้น","<b>สวนกลับ</b> · สวนเมื่อคู่ชกออกอาวุธพลาด ยิ่งค่าสวนสูงยิ่งสวนคริบ่อย (ขึ้น <i>Critical!</i>) สวนด้วยอาวุธที่ถนัดที่สุด และสวนคริทำคู่ชกล้มได้"])+
  gh("แพ้ชนะยังไง")+
  gp("น็อกเอาต์ หรือ TKO (ล้มหลายครั้ง หรือแพทย์สั่งยุติ) ถ้าครบยกจะตัดสินด้วยคะแนน")+
  gp("แผนไฟต์กับสไตล์มวยเป็นคนละเรื่องกัน")+glink("style","อ่านเรื่องสไตล์มวย")},
 {id:"style",ic:"🥊",t:"สไตล์มวย · ใครแพ้ทางใคร",h:()=>
  gp("นักมวยทุกคนมี <b>สไตล์ในไฟต์</b> 1 แบบจาก 5 แบบ แต่ละแบบ <b>ชนะ 2 แบบ และแพ้ 2 แบบ</b>")+
  styTableHTML()+
  gp(`<b>วิธีจำ</b> · ${STY_ORDER.map(k=>FSTYLE[k]).join(" → ")} → ${FSTYLE.power}`)+gp("แต่ละแบบชนะ 2 แบบที่อยู่ถัดไปทางขวา")+
  gh("ได้ทางแล้วดียังไง")+
  gp("ฝั่งที่ได้ทางแม่นขึ้นและหลบดีขึ้นเล็กน้อย และ<b>เกิดเหตุการณ์จริงในเวที</b>ตามคู่ ระหว่างไฟต์จะขึ้นข้อความ <i>แพ้ทาง!</i> บอกว่าเกิดอะไร")+
  gl(["<b>รอสวน</b> ชนะหมัดหนัก/ฟุตเวิร์ก · ทุกลูกที่คู่ชกพลาดมีโอกาสโดนสวนมากขึ้น","<b>บุกกดดัน</b> ชนะรอสวน · ดันติดเชือกจนแทบสวนไม่ได้ และโดนหนักกว่าปกติ","<b>วงใน</b> ชนะรอสวน/หมัดหนัก · เข้าปล้ำง่ายขึ้น ในการปล้ำสวนยาก หมัดหนักเหวี่ยงไม่เต็มแรง","<b>ฟุตเวิร์ก</b> ชนะวงใน/บุกกดดัน · ถีบกันระยะ คู่ชกเข้าปล้ำยาก ศอกเข่านอกการปล้ำระยะไม่ถึง และเสียแรงตอนไล่","<b>หมัดหนัก</b> ชนะบุกกดดัน/ฟุตเวิร์ก · คนที่เดินเข้ามาโดนหนักขึ้น หมัดเดียวมีลุ้นน็อก"])+
  gp("ถ้าฝีมือพอ ๆ กัน ฝั่งที่ได้ทางชนะราว 6–8 ใน 10 ไฟต์")+
  gh("ดูสไตล์คู่ชกยังไง")+
  gp("<b>ดูเทป</b>คู่ชกก่อน แล้วหน้าข้อมูลไฟต์จะขึ้นป้าย <i class=\"stye up\">ได้ทาง</i> <i class=\"stye dn\">เสียทาง</i> หรือ <i class=\"stye eq\">สูสี</i> ถ้าเสียทาง เกมจะบอกว่าใครในค่ายได้ทางคู่ชกคนนี้")+
  gh("เปลี่ยนสไตล์ได้ไหม")+
  gp("ได้ นักมวยหลักทุกคนปั้นได้<b>ครบทั้ง 5 สไตล์</b> เลือกที่หน้าสกิล ปุ่ม<b>แนวมวย</b> แล้วลงแต้มสายนั้นให้มากพอ")+
  gp("แต่ละคนมีหนึ่งสไตล์ที่เป็น<b>ตัวตน</b> ชกสไตล์นั้นแล้วพลังแฝงแรงขึ้น และได้ท่าทีเฉพาะตัวในไฟต์")+
  gl([...styHeroLinesA(),"นักมวยคนอื่นใช้สไตล์ตามอาวุธที่เก่งที่สุด"])+
  `<details class="gmore"><summary>${"ดูเหตุผลว่าทำไมถึงแพ้ทาง"}</summary><div class="stywhy">${STY_ORDER.map(k=>{const W=STY_WHY[k];return `<div class="px"><b>${FSTYLE[k]}</b>${Object.keys(W.w).map(o=>`<small class="w">${"ชนะทาง"} ${FSTYLE[o]} · ${W.w[o]}</small>`).join("")}${Object.keys(W.l).map(o=>`<small class="l">${"แพ้ทาง"} ${FSTYLE[o]} · ${W.l[o]}</small>`).join("")}</div>`;}).join("")}</div></details>`+
  gh("อย่าสับสนกับ")+
  gl(["<b>สายมวย</b> ใต้ชื่อ (มวยหมัด มวยเตะ ฯลฯ) · บอกแค่อาวุธที่ถนัด","<b>ฝึกแก้ทาง</b> · ซ้อมแก้อาวุธหลักของคู่ชก ใช้คู่กับสไตล์ได้","<b>แผนไฟต์</b> · เลือกก่อนชก ไม่เปลี่ยนสไตล์"])},
 {id:"skill",ic:"📜",t:"สกิลและสายสำนัก",h:()=>
  gl(["เลเวลอัปแล้วได้ <b>แต้มสกิล</b> (นักมวยหลักได้ 3 แต้มต่อเลเวล)","นักมวยหลักแต่ละคนมีต้นสกิล <b>3 สาย</b> จากสำนักมวยโบราณของตัวเอง","บางท่าต้องอัปท่าก่อนหน้า หรือต้องมีค่าพลังถึงเกณฑ์ก่อน"])+
  gh("สกิลกดใช้กับสกิลติดตัว")+
  gl(["<b>สกิลกดใช้</b> · พาขึ้นเวทีได้ <b>3 ท่า</b> แล้วกดใช้ระหว่างยก","<b>สกิลติดตัว</b> · ทำงานเองตลอด ไม่ต้องกด"])+
  gh("พลังแฝง")+
  gl(["นักมวยหลักมีพลังแฝง 2 แบบ สลับได้ในหน้าสกิล","อัปได้ Lv.1–10 ใช้เลเวลละ 5 แต้ม · Lv.3 แรงเต็ม เลเวลต่อจากนั้นแรงขึ้นอีกนิด"])+
  gl(["แชมป์ภาคที่เข้าค่ายแล้วก็มีพลังแฝงของตัวเอง 2 แบบ ทุกแบบมีข้อดีคู่ข้อเสีย"])+
  gh("อื่น ๆ")+
  gl(["<b>อลิเซีย</b> มีคิวคอนเสิร์ตกับวงทุก 4–6 สัปดาห์ แจ้งล่วงหน้า 2 สัปดาห์ สัปดาห์นั้นรับไฟต์ให้เธอไม่ได้ ซ้อมได้น้อยลง แต่ค่ายได้ส่วนแบ่ง","สายที่อัปมากที่สุดกำหนด <b>สไตล์ในไฟต์</b>","<b>รีเซ็ตสกิล</b> · ครั้งแรกฟรี ครั้งต่อไป ฿10,000 / ฿20,000 / ฿30,000","<b>ท่าไม้ตายประจำตัว</b> · ปลดเมื่อสนิทถึง ♥ Lv.7"])+glink("style","อ่านเรื่องสไตล์มวย")},
 {id:"career",ic:"🏆",t:"เส้นทางนักมวย",h:()=>
  gh("ตารางคะแนน")+
  gl(["นักมวยแบ่งเป็น <b>รุ่น A และรุ่น B</b> แต่ละรุ่นมีตารางคะแนนของตัวเอง","ชนะได้ 3 แต้ม (ชนะคนที่อ่อนกว่ามากได้ 2) · ชนะคนที่เก่งกว่าได้โบนัส +1 · เสมอได้ 1","ไฟต์งานวัด ไฟต์พิเศษ และไฟต์นอกตาราง ได้เงินกับประสบการณ์ แต่ไม่นับแต้ม"])+
  gh("ระดับนักมวย")+
  gp(`${TIERS.map(t=>`${t.ic} ${t.n}`).join(" → ")}`)+gp("ขึ้นลงตามผลการชก ชนะคนที่เก่งกว่าจะขึ้นเร็ว")+
  gh("ฉายาฟอร์มร้อนแรง")+
  gp("ชนะติดกัน <b>5 ไฟต์</b> ได้ฉายาประจำตัว เก่งขึ้นอีกนิด ถ้าแพ้หรือเสมอ ฉายาจะหายไป")+
  gtip("รับไฟต์กับคนที่เก่งกว่าบ้าง ได้แต้ม ชื่อเสียง และประสบการณ์มากกว่า")},
 {id:"camp",ic:"🏠",t:"ค่ายและเงิน",h:()=>
  gh("เงินเข้า")+
  gl(["ค่าเรียนจากนักเรียน ยิ่งค่ายมีชื่อเสียง ยิ่งมีคนมาเรียน","ค่าตัวจากไฟต์ และโบนัสเมื่อชนะ","กิจกรรมค่ายบางอย่าง และสปอนเซอร์"])+
  gh("เงินออก")+
  gl(["ค่าจ้างนักมวยและครูทุกสัปดาห์","ค่าดูแลค่าย ยิ่งสร้างของในค่ายเยอะยิ่งแพง","ค่าดูเทป ค่าอาหารสัตว์เลี้ยง"])+
  gh("ชื่อเสียง")+
  gp("ได้จากชนะ ไฟต์ใหญ่ และกิจกรรมโปรโมท ชื่อเสียงสูง นักเรียนมาเยอะ และมีข้อเสนอไฟต์ดี ๆ")+
  gl(["<b>ขั้นของค่าย</b> · 0 ค่ายเล็ก ๆ ในตำบล · 20 ดังทั่วอำเภอ · 40 ดังทั่วจังหวัด · 60 ค่ายดีเด่นประจำจังหวัด · 80 ดังไปทั่วภาคเหนือ · 110 ดังทั่วสี่ภาค · 140 แถวหน้าของประเทศ","ตั้งแต่ขั้น 60 ขึ้นไป ต้องเล่นเนื้อเรื่องถึงก่อน ชื่อเสียงจึงจะไปต่อ","แต่ละขั้นให้ของจริง เช่น ค่าตัวไฟต์สูงขึ้น และสปอนเซอร์ประจำ · กดตัวเลขชื่อเสียงมุมบนเพื่อดู","ถ้าไม่ชนะต่อเนื่อง ชื่อเสียงจะค่อย ๆ ลดลง แต่ตั้งแต่ขั้น 60 ขึ้นไป จะไม่ตกต่ำกว่าขั้นที่เคยถึง"])+
  gh("หนี้ปู่ชัย")+
  gl(["หักงวดละ ฿5,000 ทุก 4 สัปดาห์ให้เอง <b>ไม่มีดอกเบี้ย</b> ผ่อนไปเรื่อย ๆ ก็หมดเองในราวปีที่ 2","จะปิดหนี้ก้อนเดียวก็ได้ (หน้าจัดการค่าย) ได้ชื่อเสียง +2 และฉากพิเศษ แต่ไม่ได้ประหยัดเงิน","ปีแรกเงินตึง เก็บเงินไว้ซ้อมและสร้างของก่อนดีกว่า แล้วค่อยปิดหนี้ตอนเงินเหลือ"])+
  gh("สร้างของในค่าย")+
  gpl([gim("camp/fu_gym_1"),gim("camp/fu_recovery_1"),gim("camp/fu_classroom_1"),gim("camp/fu_video_1")],["<b>อุปกรณ์ซ้อม</b> · ซ้อมได้ผลมากขึ้น","<b>ห้องฟื้นฟู ครัว</b> · หายล้าเร็ว บาดเจ็บน้อยลง","<b>ลานสอนคอร์ส ป้ายโปรโมท</b> · นักเรียนมากขึ้น","<b>ห้องดูเทป</b> · ดูเทปครึ่งราคา","บางอย่างเปิดเมื่อถึงสัปดาห์หรือชื่อเสียงที่กำหนด"])+
  gh("เรื่องเล็ก ๆ ในค่าย")+
  gl(["บางสัปดาห์จะมีการ์ดเหตุการณ์ขึ้นมา (หลังคารั่ว ชาวบ้านเอาผลไม้มาฝาก ฯลฯ) บางใบให้เลือกสองทาง","เกมใหม่จะค่อย ๆ เปิดของในค่ายทีละอย่างในช่วงสัปดาห์แรก ๆ ครูแดงจะมาสอนทุกครั้ง ปุ่มที่เพิ่งเปิดมีป้าย <i>ใหม่</i>"])+
  gtip("สร้างของที่เพิ่มนักเรียนก่อน เงินจะเข้าทุกสัปดาห์ แล้วค่อยสร้างของที่ช่วยการซ้อม")},
 {id:"heart",ic:"💖",t:"ความสัมพันธ์",h:()=>
  gl(["<b>ความสนิท ♥</b> · เพิ่มจากการชวนเที่ยว คุย ให้ของขวัญ และอัปการ์ดของคนนั้น","สนิทมากขึ้นจะปลดฉากพิเศษ ถึง ♥ Lv.7 ปลด<b>ท่าไม้ตายประจำตัว</b> และเข้าโหมดเลือดเดือดง่ายขึ้น","<b>ความเชื่อใจ</b> · ยิ่งสูง คำสั่งมุมเวทียิ่งได้ผล ถ้าถึง 60 แพ้แล้วกำลังใจจะลดน้อยลง","ความเชื่อใจเพิ่มจากทำบุญ ไหว้ครู ไม่ซ้อมหนักเกินไป และค่ายไม่ติดหนี้","<b>กำลังใจ</b> · ยิ่งสูงยิ่งชกแม่น ชนะแล้วเพิ่ม แพ้แล้วลด"])+
  gtip("บางเรื่องจะเปิดเองเมื่อสนิทพอ ลองใช้เวลากับทุกคนดู")+glink("friend","อ่านเรื่องมิตรภาพ")+glink("love","อ่านเรื่องความรัก")},
 /* v1.91.475 (Man): the friendship route is a route of its own, decided by the player's answers — not a switch */
 {id:"friend",ic:"🤝",t:"มิตรภาพ · เพื่อนแท้",h:()=>
  gp("ความสัมพันธ์กับแต่ละคนไม่จำเป็นต้องจบที่ความรักเสมอไป จะออกมาเป็นแบบไหน ขึ้นกับคำตอบของคุณเอง")+
  gh("คำตอบของคุณมีผล")+
  gl(["ในฉากสำคัญจะมีคำตอบให้เลือก บางคำตอบหยอดเธอ บางคำตอบเป็นแบบเพื่อนที่อบอุ่น","เธอจำทุกคำตอบไว้ ตอบแบบไหนบ่อย ความสัมพันธ์ก็จะค่อย ๆ ไปทางนั้น","เลือกได้รายคน จะเป็นคนรักกับคนหนึ่ง และเพื่อนแท้กับอีกคนก็ได้"])+
  gh("ทางแยก (สนิท 75 + เชื่อใจ 40)")+
  gl(["ถ้าความสัมพันธ์ไปทางเพื่อน เธอจะมาขอ<b>คำสัญญาร่วมทาง</b> แทนการสารภาพรัก","ถ้าไปทางความรัก เธอจะสารภาพ และคุณตอบว่า <b>เธอสำคัญกับฉัน ในฐานะเพื่อนแท้</b> ได้","ในฉากคำสัญญา คุณยังบอกเธอได้ว่ารู้สึกมากกว่าเพื่อน"])+
  gh("เมื่อเป็นเพื่อนแท้")+
  gl(["มีขั้นความสนิทของตัวเอง ตั้งแต่<b>เพื่อนรู้ใจ</b> จนถึง<b>คู่หูในสังเวียน</b>","ได้ความเชื่อใจ +5 และกำลังใจ +10 ตอนให้คำสัญญา หัวใจและท่าไม้ตายยังปลดได้เหมือนเดิม","<b>คู่หูมุมเวที</b> · เมื่อเพื่อนแท้ขึ้นชก ฟื้นแรงระหว่างยก +3 และแพ้แล้วได้ EXP เพิ่ม 25% (สายรักได้เข้าเป้าแทน)","<b>ครอบครัวศิริชัย</b> · มีเพื่อนแท้ในค่ายครบ 3 คน ทุกคนในค่ายกำลังใจตกจากการแพ้น้อยลง 15%","เธอจะไม่มาสารภาพรักอีก ถ้าเปลี่ยนใจ ไปบอกความรู้สึกเองได้ที่แท็บตัวละคร"])+
  gtip("ไม่มีทางไหนผิด ตอบตามที่ตัวเองรู้สึกได้เลย")+glink("love","อ่านเรื่องความรัก")},
 {id:"love",ic:"💌",t:"ความรัก · รักเดียว คบซ้อน ฮาเร็ม",h:()=>
  gp("บทนี้บอกแค่กติกากับผลที่ตามมา ส่วนเรื่องราวในแต่ละทางต้องค้นพบเองนะ")+
  gh("เริ่มคบ")+
  gl(["สนิทและเชื่อใจกันมากพอ เธอจะมาสารภาพเอง","ตอบรับเพื่อคบกัน ปฏิเสธแล้วยังเป็นเพื่อนสนิท หรือให้คำสัญญาเป็นเพื่อนแท้ก็ได้"])+
  gh("3 ทางที่เลือกได้")+
  gl(["<b>รักเดียว</b> · คบคนเดียว ได้เรื่องราวกับเธอลึกที่สุด และเธอมีกำลังใจเพิ่มเวลาขึ้นชก","<b>คบซ้อน</b> · คบหลายคนพร้อมกัน จีบคนใหม่ยากขึ้น มีเรื่องวุ่น ๆ ระหว่างพวกเธอ และไม่ได้โบนัสกำลังใจแบบคนรักคนเดียว","<b>ฮาเร็ม</b> · ทุกคนต้องยอมรับกันก่อน ถึงจะอยู่ด้วยกันเป็นทีมได้ ใช้เวลานานมาก ได้เรื่องราวแบบทั้งทีม แต่บางเรื่องสองต่อสองจะไม่มี"])+
  gh("ขอเลิก")+
  gp("ขอเลิกได้ทางแชท เธอจะเสียใจและหายไปจากค่ายสักพัก ช่วงนั้นซ้อมไม่ได้ ถ้าวันหลังยังสนิทกันอยู่ อาจได้กลับมาคบกันอีก")+
  gtip("รักเดียวได้ความลึก ฮาเร็มได้ความกว้าง ถ้าคบซ้อนไปเรื่อย ๆ โดยไม่ได้รวมเป็นทีม จะไม่ได้ทั้งสองอย่าง")},
 {id:"merit",ic:"🪷",t:"บุญค่ายและนางตานี",on:()=>typeof G!=="undefined"&&!!(G&&G.gh&&G.gh.on),h:()=>
  gl(["<b>บุญค่าย</b> 0–100 ดูได้ที่หัวรายการกิจกรรมค่าย","ต่ำกว่า 50 บุญลดลงสัปดาห์ละ 1 · 50 ขึ้นไปบุญไม่ลด","ต่ำกว่า 25 นางตานีมาหลอกบ่อยและดุขึ้น"])+
  gh("ทำบุญ (กิจกรรมค่าย)")+
  gl(["<b>ทำบุญตักบาตรเช้า</b> ฿300 · +6 ทุกสัปดาห์","<b>ไหว้ครู</b> +10 (ต้องมีศาลพ่อแก่)","<b>เลี้ยงพระที่ค่าย</b> ฿8,000 · +16 · <b>ทอดผ้าป่า</b> ฿4,000 · +12 (เว้น 6 สัปดาห์)","<b>กฐิน</b> หลังออกพรรษา +30 · <b>บวชเณร</b> เดือนเมษายน +24 (ปีละครั้ง)"])+
  gh("ผีหลอกในฝัน")+
  gl(["นักมวยหนึ่งคนชกกับผีในฝัน แพ้แล้วเป็นไข้หนึ่งสัปดาห์","จ้าง<b>หมอผี</b> ฿6,000 ผีเงียบไปสักพัก ถ้าพิธีได้ผล (ไม่รับประกัน)"])+
  gh("ศาลนางตานี")+
  gl(["ปีที่สอง หลังออกพรรษา ถ้าบุญค่ายถึง 50 หลวงพ่อจะมาแนะนำ","ครูแดงหาที่ตั้งศาล → สั่งไม้สักจากแพร่ ฿15,000 → นางตานีทดสอบในฝัน (ตอบถูก 2 ข้อ) → ตั้งศาล ฿60,000","ตั้งแล้ว ผีเลิกหลอก นักมวยหายล้าเร็วขึ้นทุกสัปดาห์ · บอกใบ้หวย · <b>ถวายของ</b> ฿300 บุญ +4","บุญค่ายต่ำกว่า 25 นาน 3 สัปดาห์ นางตานีจะงอนและกลับมาหลอก"])+
  gtip("ทำบุญตักบาตรทุกสัปดาห์ที่ว่าง บุญจะขึ้นเองช้า ๆ")},
 {id:"card",ic:"🃏",t:"การ์ด",h:()=>
  gl(["ได้การ์ดจากเนื้อเรื่อง ความสนิท และ<b>ตู้สุ่ม</b>","ระดับการ์ด N · R · SR · SSR (SSR หายากที่สุด)","อ่านเรื่องราวของการ์ดจบแล้ว จะปลดภาพการ์ด · SSR มีภาพลับซ่อนอยู่"])+
  gh("ตู้สุ่ม")+
  gl(["สุ่มครั้งละ <b>30 ✦</b> (เศษดาว)","โอกาสได้ SSR 3% · SR 22% · R 25%","สุ่มครบ 30 ครั้งยังไม่ได้ SSR จะได้ SSR ใบใหม่แน่นอน"])+
  gh("การ์ดซ้ำ")+
  gl(["<b>อัปการ์ด</b> · สูงสุด Lv.3 ได้เรื่องราวเพิ่ม และสนิทกับเจ้าของการ์ดขึ้นนิดหน่อย","<b>ย่อยเป็นเศษดาว</b> · N 5 ✦ · R 10 ✦ · SR 25 ✦ · SSR 60 ✦"])+
  gtip("เศษดาวได้จากกิจกรรมค่ายบางอย่างด้วย เก็บไว้สุ่มได้เรื่อย ๆ")},
 {id:"scard",ic:"🎴",t:"การ์ดช่วยซ้อม",on:()=>typeof scOn==="function"&&scOn(),h:()=>
  gl(["ติดการ์ดให้นักมวยได้คนละสูงสุด 5 ใบ ที่แท็บ <b>การ์ด</b> ในหน้านักมวย","ช่องปลดตามเลเวลนักมวยและเงิน · ติดการ์ดมีค่าธรรมเนียม ถอดฟรี","การ์ดของตัวเองแรง ×1.5"])+
  gh("ได้อะไร")+
  gl(["<b>ช่วยซ้อม</b> · ค่าพลังตามธีมการ์ดขึ้นเร็วขึ้น ใส่หลายใบซ้อนกันได้ (สูงสุด +20%)","<b>เอฟเฟคตอนชก</b> · คริ หลบ สวนกลับ ใจสู้ ฟื้นแรง หรือคำสั่งพักยก · ชนิดเดียวกันไม่ซ้อน ใช้ใบที่แรงที่สุด"])+
  gtip("ใส่การ์ดของตัวเองไว้ช่วยซ้อม แล้วเติมเอฟเฟคชนิดที่ยังไม่มี ปุ่ม <b>ครูจัดให้</b> เลือกให้แบบนี้")},
 {id:"region",ic:"🏆",t:"ศึกสี่ภาค",on:()=>typeof REGION_LIVE!=="undefined"&&REGION_LIVE,h:()=>
  gp("เก็บ Arc 1–3 ครบแล้วสักพัก จะมีจดหมายเชิญให้ขับรถออกไปชกทั่วประเทศ")+
  grow([[gpi("p_medal"),"1. เก็บเข็มขัด 4 จังหวัด","เดินทางไปชนะแชมป์จังหวัด จังหวัดละเส้น"],[gpi("v_glove"),"2. ชิงแชมป์ภาค","ครบ 4 เส้น ได้ชก 3 นัด ชนะ 2 ได้ถ้วย"],[gpi("qz_crown"),"3. ครบ 4 ถ้วย เป็นเจ้าสี่ภาค","เริ่มภาคไหนก่อนก็ได้"]])+
  gtip("แพ้แล้วไปแก้มือได้ ศึกนี้จัดยาว 3 ปี ไม่ต้องรีบ")},
 {id:"side",ic:"⚔",t:"สังเวียนพิเศษ",on:()=>typeof upgOn==="function"&&upgOn(),h:()=>
  gp("ชกนอกตารางปกติ ไม่เสียสัปดาห์ แต่ละอย่างเปิดเองเมื่อค่ายพร้อม แล้วครูจะสอนให้ตอนเปิด")+
  grow([[gpi("sp_mark"),"ศึกเงา","ท้าเงาของค่ายผู้เล่นคนอื่น วันละ 5 ครั้ง ชนะแล้วได้ตราศึกไปแลกของ"],[gfr("krahang_sheet",4,6,0,1),"ศึกแท็กทีมบอส","4 คนรุมบอสตัวเดียว ล้มให้ได้ใน 12 ยก สัปดาห์ละ 3 ครั้ง"],[gpi("star"),"ลีกเซียน","สัปดาห์ 26–29 ของทุกปี ตั้งแต่ปีที่ 2 มี 12 ด่าน เก็บดาวแลกหีบ"]])},
 {id:"share",ic:"💌",t:"ชวนเพื่อน โค้ด และอวดค่าย",h:()=>
  grow([[typeof invEnvPic==="function"?invEnvPic(1):"","ชวนเพื่อน","มีซองเชิญ 3 ซอง ซองละโค้ด เพื่อนเริ่มเกมแล้ว ได้ชุดมีเอฟเฟกต์ทั้งสองคน"],[gpi("sp_ticket"),"ใส่โค้ด","ตั้งค่า ▸ โค้ดและอีเวนต์ ใช้ได้ทั้งโค้ดของเพื่อนและโค้ดจาก Discord"],[gpi("cam"),"อวดค่าย","ถ่ายค่ายเป็นการ์ด เซฟเก็บไว้หรือส่งให้เพื่อนดู"]])+
  (typeof G!=="undefined"&&G&&!G.casual&&!G.trial&&!G.demo?`<button class="btn primary ginv" data-act="invopen" data-v="guide">${"เปิดซองเชิญ ▸"}</button>`:"")},
 {id:"gloss",ic:"📘",t:"คำศัพท์ในเกม",h:()=>`<dl class="gdl">${GLOSS.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`}
];
const guideCh=id=>GUIDE.find(c=>c.id===id&&(!c.on||c.on()));
/* v1.91.520 (Man: "open the guide with an overview: what the goal is, what the player should do — use visuals"): one picture, the year's road, the week's four steps, three things to watch */
function guideOverHTML(){if(typeof G!=="undefined"&&G&&G.casual)return "";
  const road=[[20,"ติด 4 อันดับแรก","ตำบล"],[40,"ติด 4 อันดับแรก","อำเภอ"],[44,"ชนะรอบรอง","จังหวัด"],[49,"ชิงแชมป์","จังหวัด"]];
  const step=[["train","ฝึก","ให้เก่งขึ้น"],["fights","ไฟต์","ได้เงินและชื่อเสียง"],["people","ตัวละคร","ใช้เวลาด้วยกัน"],["home","จบสัปดาห์","แล้วเริ่มใหม่"]];
  return `<section class="gov"><div class="gov-pic" style="background-image:linear-gradient(180deg,rgba(18,13,31,0) 30%,rgba(18,13,31,.92)),url(${ASSET}bg_camp_day.webp)"><div class="gov-f">${["kati","mali","rin","ploy","fah"].map(id=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}</div><b>ปั้นค่ายมวยเก่าของปู่ให้กลับมาดัง</b><small>ไปพร้อมกับสาว ๆ ที่มีฝันของตัวเอง</small></div>
   <h3>เป้าหมายใน 1 ปี</h3><ol class="gov-road">${road.map(([w,a,b],i)=>`<li class="${i===3?"last":""}"><i>${i===3?PIX_CUP:w}</i><b>${a}</b><small>${b}</small><em>สัปดาห์ ${w}</em></li>`).join("")}</ol>
   <h3>ทำอะไรในแต่ละสัปดาห์</h3><ol class="gov-week">${step.map(([k,t,d],i)=>`<li>${icon(k,1)}<b>${t}</b><small>${d}</small></li>`).join("")}</ol>
   <ul class="gov-tip"><li>ล้ามากจะเจ็บง่าย ให้พักบ้าง</li><li>ดูเงินสดให้พอค่าจ้างทุกสัปดาห์</li><li>แพ้ไม่ใช่จบเกม ปีหน้าเริ่มใหม่ได้</li></ul></section>`;}
const PIX_CUP=pxIcon(["yyyyyyyy","y.yyyy.y","y.yyyy.y",".yyyyyy.","..yyyy..","...yy...","...yy...","..yyyy.."],{y:"#ffd34a"});
/* the covers: a place from the game and who is in it. p = portraits [file, left %, width %], s = sprites [sheet, row, left %, flipped, column], c = cards, i = one picture (focus y %) */
const G_COVER={week:{b:"bg_camp_day",s:[["mali",2,4],["kati",1,34],["rin",2,64]]},career:{i:"cg_champ_kati",y:16},train:{b:"gym3",s:[["kati",3,26,0,2]],bag:1},fight:{b:"bg_local",s:[["kati",3,14,0,2],["ploy",1,52,1]]},
  style:{b:"bg_ring_suphan",s:[["fah",1,12],["rin",4,54,1,2]]},skill:{b:"bg_final",f:["kati_special",2,1]},scard:{b:"gym5",c:["sr_g_kati_sr"],s:[["kati",3,48,0,2]]},camp:{b:"bg_camp",s:[["coach_daeng",0,36]]},
  merit:{b:"bg_temple",p:[["npc_luangpho",50,64]]},heart:{b:"bg_cafe",p:[["rin_casual",50,72]]},friend:{b:"bg_river_bike",p:[["mali_casual",30,66],["fah_casual",70,66]]},love:{b:"bg_river_night",p:[["kati_casual_flustered",50,72]]},
  card:{b:"bg_dream",c:["ssr_g_mali","ssr_g_kati","ssr_g_fah"]},region:{i:"rg_four",y:30},side:{b:"bg_final",s:[["kati",3,10,0,2],["krahang",1,52,1]]},share:{b:"bg_camp_night",e:1},gloss:{b:"bg_lecture_hall",p:[["coach",50,66]]}};
function guCover(id){const C=G_COVER[id];if(!C)return "";const U=f=>`url(${ASSET}${f}.webp)`;if(C.i)return `<span class="gcv" style="background-image:${U(C.i)};background-position:50% ${C.y}%"></span>`;
  return `<span class="gcv" style="background-image:${U(C.b)}">${(C.p||[]).map(([f,x,w])=>`<img src="${ASSET}${f==="coach"?"coach.png":f+".webp"}" alt="" loading="lazy" style="width:${w}%;left:${x-w*((STANDFIT[f]||[])[2]||.5)}%">`).join("")}${C.bag?`<img class="bag" src="${ASSET}train/bag_red.webp" alt="" loading="lazy">`:""}${(C.c||[]).map((f,i,L)=>`<i class="gcard" style="background-image:${U(f)};--i:${i-(L.length-1)/2}"></i>`).join("")}${
    (C.s||[]).map(([f,r,x,fl,c])=>`<i class="gspr${fl?" fl":""}${c!=null?"":" go"}" style="left:${x}%;background-image:${U(f+"_sheet")};--c:${c||0};--r:${r}"></i>`).join("")}${C.f?`<i class="gspr" style="left:33%;background-size:400% 200%;background-image:${U(C.f[0])};background-position:${C.f[1]/3*100}% ${C.f[2]*100}%"></i>`:""}${C.e&&typeof invEnvPic==="function"?`<span class="gcve">${[0,1,2].map(invEnvPic).join("")}</span>`:""}</span>`;}
const G_GROUP=[["เริ่มต้น",["week","career"]],["ซ้อมและขึ้นชก",["train","fight","style","skill","scard"]],["ค่าย",["camp","merit"]],["สาว ๆ และการ์ด",["heart","friend","love","card"]],["ไปได้ไกลกว่านี้",["region","side","share","gloss"]]];
const guList=()=>G_GROUP.flatMap(g=>g[1]).filter(guideCh);
function guideHTML(ch){const C=ch&&guideCh(ch),back=UI.modal&&UI.modal.prev,end=`<button class="btn primary" data-act="guideclose">${back?"กลับ":"ปิด"}</button>`;
  if(!C)return `<h2 class="gtitle">${BOOK_PX}คู่มือเกม</h2>${guideOverHTML()}${G_GROUP.map(([t,L])=>{const K=L.map(guideCh).filter(Boolean);return K.length?`<h3 class="gsub">${t}</h3><div class="gwall">${K.map(c=>`<button data-act="guide" data-v="${c.id}">${guCover(c.id)}<b>${c.t}</b></button>`).join("")}</div>`:"";}).join("")}<div class="mfoot">${end}</div>`;
  const L=guList(),i=L.indexOf(C.id),nav=(d,l)=>`<button class="btn" data-act="guide" ${L[i+d]?`data-v="${L[i+d]}"`:"disabled"} aria-label="${l}">${d<0?"‹":"›"}</button>`;
  return `<div class="gutop">${guCover(C.id)}<h2>${C.t}</h2></div><div class="gbody">${typeof GUIDE_ART!=="undefined"&&GUIDE_ART[C.id]?GUIDE_ART[C.id]():""}${C.h().split(/(?=<h3>)/).map(x=>`<section class="gsec">${x}</section>`).join("")}</div><div class="mfoot gfoot">${nav(-1,"เรื่องก่อนหน้า")}<button class="btn ghost" data-act="guide">สารบัญ</button>${nav(1,"เรื่องถัดไป")}${end}</div>`;}
/* the style line under the fight sheet: both styles, the edge, and who in the camp has the edge when ours doesn't */
function styMatchHTML(me,op){if(!me||!op)return "";const q=`<button class="gq" data-act="guide" data-v="style" aria-label="สไตล์มวยคืออะไร">?</button>`;
  /* v1.91.517: her style is public (it was already named beside her face while this line said ???); the tape shows the numbers, the weapon, the weak point and the plan */
  const a=fightStyle(me),b=fightStyle(op),e=styleEdge(a,b);
  const alt=e>0?[]:roster(G).filter(f=>f.id!==me.id&&styleEdge(fightStyle(f),b)>0).map(f=>esc(f.name));
  return `<p class="stym">สไตล์ <b>${FSTYLE[a]}</b> vs <b>${FSTYLE[b]}</b> ${styChip(a,b)} ${q}${alt.length?`<small class="meta">ในค่ายที่ได้ทาง${esc(op.name)}: ${alt.join(" · ")}</small>`:""}</p>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  guide:d=>{const m=UI.modal,prev=m&&m.type==="guide"?m.prev:m;UI.modal={type:"guide",ch:(d&&d.v)||null,prev};render();const b=document.querySelector(".modal .gbody,.modal .gwall");if(b&&b.closest(".modal"))b.closest(".modal").scrollTop=0;},
  guideclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();}});

/* v1.91.465 (Man: "a simple drawn picture for each guide chapter, so people can see it") — plain SVG, drawn in code */
const GA_C={bg:"#1d1530",ln:"#4a3d6b",tx:"#f3ead8",dim:"#a996bb",g:"#f2b233",r:"#e8432e",b:"#5fb0ff",gr:"#5fd68a",p:"#c38bff",o:"#ff8a3d"};
const gaT=(x,y,t,c,sz,a)=>`<text x="${x}" y="${y}" fill="${c||GA_C.tx}" font-size="${sz||11}" text-anchor="${a||"middle"}" font-family="MTM Num,Pixelify Sans,IBM Plex Sans Thai,sans-serif" font-weight="700" style="paint-order:stroke" stroke="#0c0816" stroke-width="3">${t}</text>`;
/* v1.91.466 (Man: "make it look pixel"): every shape snaps to a 4px grid with hard edges — circles become stepped pixel discs,
   lines become runs of square pixels, rounded corners go square, the frame is a chunky double pixel border */
const GA_PX=4,gaSn=v=>Math.round(v/GA_PX)*GA_PX;
function gaDisc(cx,cy,r,fill,stroke){let o="";const R=Math.max(GA_PX,gaSn(r));for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0)o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${w*2}" height="${GA_PX}" fill="${fill==="none"?"transparent":fill}"/>`;}
  if(stroke&&stroke!=="none"){for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0){o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)+w-GA_PX}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/>`;}}
    o+=`<rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)-R}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)+R-GA_PX}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/>`;}return o;}
function gaLine(x1,y1,x2,y2,c,w){const sz=(w||2)>=3?GA_PX:GA_PX/2,n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/sz));let o="";for(let i=0;i<=n;i++){const x=Math.round((x1+(x2-x1)*i/n)/sz)*sz,y=Math.round((y1+(y2-y1)*i/n)/sz)*sz;o+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`;}return o;}
const gaPix=svg=>svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="([^"]*)"(?: stroke="([^"]*)")?[^>]*\/>/g,(m,x,y,r,f,st)=>gaDisc(+x,+y,+r,f,st))
  .replace(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" stroke="([^"]*)" stroke-width="([\d.]+)"\/>/g,(m,a,b,c,d,col,w)=>gaLine(+a,+b,+c,+d,col,+w))
  .replace(/ rx="[\d.]+"/g,"");
const gaWrap=(inner,h)=>`<svg class="gart" viewBox="0 0 320 ${h||120}" role="img" aria-hidden="true" shape-rendering="crispEdges" style="width:100%;max-width:480px;display:block;margin:6px auto 12px;background:${GA_C.bg};box-shadow:0 0 0 4px #0c0816,0 0 0 8px ${GA_C.ln},0 0 0 12px #0c0816;image-rendering:pixelated">${gaPix(inner)}<rect x="0" y="0" width="320" height="4" fill="${GA_C.ln}"/><rect x="0" y="${(h||120)-4}" width="320" height="4" fill="#0c0816"/></svg>`;
const gaArrow=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=6;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-.5)} ${y2-h*Math.sin(a-.5)} L${x2-h*Math.cos(a+.5)} ${y2-h*Math.sin(a+.5)}Z" fill="${c}"/>`;};
const gaFig=(x,y,c,face)=>`<circle cx="${x}" cy="${y-30}" r="7" fill="${c}"/><line x1="${x}" y1="${y-23}" x2="${x}" y2="${y-6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x-6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x+6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-18}" x2="${x+12*face}" y2="${y-22}" stroke="${c}" stroke-width="4"/><circle cx="${x+14*face}" cy="${y-22}" r="4" fill="${c}"/>`;
const GUIDE_ART={
 week:()=>{const s=["ฝึก","ไฟต์","กิจกรรม","ตัวละคร","จบสัปดาห์"];return gaWrap(s.map((t,i)=>{const x=34+i*63;return `${i<4?gaArrow(x+16,50,x+45,50,GA_C.dim):""}<circle cx="${x}" cy="50" r="16" fill="${i===4?GA_C.r:GA_C.ln}" stroke="${GA_C.g}" stroke-width="2"/>${gaT(x,55,i+1,GA_C.g,13)}${gaT(x,88,t,GA_C.tx,10)}`;}).join("")+gaT(160,110,"ทำวนแบบนี้ทุกสัปดาห์ · ปีละ 52 สัปดาห์",GA_C.dim,10));},
 train:()=>gaWrap(`${gaT(20,22,"ค่าพลัง",GA_C.dim,10,"start")}${[8,12,15,17,18.2,18.9].map((v,i)=>`<rect x="${20+i*22}" y="${100-v*3.6}" width="16" height="${v*3.6}" fill="${GA_C.gr}"/>`).join("")}${gaT(85,114,"ยิ่งใกล้ 20 ยิ่งขึ้นช้า",GA_C.tx,9)}
  ${gaT(190,22,"ความล้า",GA_C.dim,10,"start")}<rect x="190" y="38" width="110" height="14" fill="${GA_C.ln}"/><rect x="190" y="38" width="62" height="14" fill="${GA_C.o}"/><line x1="267" y1="32" x2="267" y2="58" stroke="${GA_C.r}" stroke-width="2"/>${gaT(267,72,"70 เสี่ยงเจ็บ",GA_C.r,9)}${gaT(245,100,"ซ้อมหนัก = ได้มาก ล้ามาก",GA_C.tx,9)}`),
 style:()=>{const K=STY_ORDER,cx=160,cy=80,R=44,P=K.map((k,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+R*Math.cos(a),cy+R*Math.sin(a),a];});
  let s="";K.forEach((k,i)=>{for(const d of [1,2]){const [x1,y1]=P[i],[x2,y2]=P[(i+d)%5],L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;s+=gaArrow(x1+ux*16,y1+uy*16,x2-ux*17,y2-uy*17,d===1?GA_C.g:"#9a7a30");}});
  return gaWrap(s+K.map((k,i)=>{const [x,y,a]=P[i],lx=cx+(R+30)*Math.cos(a),ly=cy+(R+26)*Math.sin(a)+4;return `<circle cx="${x}" cy="${y}" r="13" fill="${GA_C.ln}" stroke="${GA_C.tx}" stroke-width="1.5"/>${gaT(lx,ly,FSTYLE[k],GA_C.tx,10)}`;}).join("")+gaT(8,152,"ลูกศร = ชนะทาง",GA_C.g,9,"start"),160);},
 skill:()=>gaWrap(`<line x1="160" y1="105" x2="160" y2="70" stroke="${GA_C.dim}" stroke-width="3"/>${[[70,GA_C.r,"สาย 1"],[160,GA_C.g,"สาย 2"],[250,GA_C.b,"สาย 3"]].map(([x,c,t])=>`<line x1="160" y1="70" x2="${x}" y2="40" stroke="${c}" stroke-width="3"/>${[0,1,2].map(j=>`<circle cx="${x+(j-1)*18}" cy="${30-j%2*6}" r="6" fill="${c}"/>`).join("")}${gaT(x,58,t,c,10)}`).join("")}${gaT(160,110,"เลเวลอัป → แต้มสกิล → อัปท่าในสาย",GA_C.tx,9)}`),
 career:()=>{const st=["ตำบล","อำเภอ","จังหวัด","สี่ภาค"];return gaWrap(st.map((t,i)=>`<rect x="${20+i*72}" y="${92-i*20}" width="72" height="${20+i*20}" fill="${[GA_C.ln,"#5a4a80","#7a5aa0",GA_C.g][i]}"/>${gaT(56+i*72,86-i*20,t,i===3?GA_C.g:GA_C.tx,11)}`).join(""),120);},
 camp:()=>gaWrap(`<rect x="125" y="40" width="70" height="50" fill="${GA_C.ln}" stroke="${GA_C.g}"/><path d="M118 42 L160 16 L202 42Z" fill="${GA_C.r}"/>${gaT(160,72,"ค่าย",GA_C.tx,12)}
  ${gaArrow(20,45,115,55,GA_C.gr)}${gaT(60,36,"ค่าเรียน · ไฟต์",GA_C.gr,9)}${gaArrow(205,55,300,45,GA_C.r)}${gaT(260,36,"ค่าจ้าง · ค่าดูแล",GA_C.r,9)}${gaT(160,112,"เงินเข้ามากกว่าเงินออก ค่ายถึงโต",GA_C.tx,9)}`),
 heart:()=>gaWrap([1,2,3,4,5].map(i=>{const x=30+i*44;return `<path d="M${x} ${58} c-10 -12 -22 0 -11 12 l11 11 l11 -11 c11 -12 -1 -24 -11 -12z" fill="${i<=3?GA_C.r:GA_C.ln}" stroke="${GA_C.r}"/>`;}).join("")+gaT(160,104,"คุย เดต ให้ของ → ความสนิทขึ้น → ฉากใหม่เปิด",GA_C.tx,10)),
 love:()=>gaWrap([[60,"รักเดียว",GA_C.r],[160,"คบซ้อน",GA_C.p],[260,"ฮาเร็ม",GA_C.g]].map(([x,t,c])=>`<circle cx="${x}" cy="48" r="20" fill="none" stroke="${c}" stroke-width="3"/>${gaT(x,53,"♥",c,16)}${gaT(x,92,t,GA_C.tx,11)}`).join("")),
 merit:()=>gaWrap(`<path d="M130 78 Q160 100 190 78Z" fill="${GA_C.g}"/>${[0,1,2,3,4].map(i=>`<path d="M160 74 Q${140+i*10} ${40-Math.abs(i-2)*6} 160 ${30+Math.abs(i-2)*4}" fill="none" stroke="#ff9ec7" stroke-width="3"/>`).join("")}${gaT(160,112,"ทำบุญ → บุญค่ายสะสม",GA_C.tx,10)}`),
 card:()=>gaWrap([["R",GA_C.dim,-12],["SR",GA_C.b,0],["SSR",GA_C.g,12]].map(([t,c,a],i)=>`<g transform="rotate(${a} ${110+i*50} 70)"><rect x="${88+i*50}" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${c}" stroke-width="3"/>${gaT(110+i*50,66,t,c,12)}</g>`).join("")),
 scard:()=>gaWrap(`<rect x="60" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${GA_C.g}" stroke-width="3"/>${gaArrow(115,60,180,60,GA_C.gr)}${gaT(240,52,"ซ้อมได้ผล",GA_C.tx,11)}${gaT(240,70,"มากขึ้น",GA_C.gr,12)}`),
 gloss:()=>gaWrap(`<rect x="110" y="22" width="100" height="76" fill="${GA_C.ln}" stroke="${GA_C.g}"/><line x1="160" y1="22" x2="160" y2="98" stroke="${GA_C.g}"/>${[0,1,2,3].map(i=>`<line x1="120" y1="${38+i*14}" x2="150" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/><line x1="170" y1="${38+i*14}" x2="200" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/>`).join("")}`)};
