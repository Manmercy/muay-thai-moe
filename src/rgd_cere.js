/* v1.91.545 (Man, 25 Dec: "the accent and the way the belt is received must not be the same, they are different provinces — having a ceremony
   there gives a better experience" · "a real award ceremony" · "a stamp that says พิชิตแชมป์"):
   1) RC: sixteen belt ceremonies — the MC's own accent, a local custom for handing the belt over, the winner's own line, the province on the belt.
   2) rcAward: the ceremony the camp never got (Ladda broke up the closing one) — the week after the Naka night. The chapter ends here.
   3) rs*: the "champion beaten" stamps — pressed by the player when a regional cup is won, then kept on her card, the region row and the trophy room.
   Dialect notes: claude/dialect-research-2026-11-19.md. Ships with region.js. */

/* ---------- 1) sixteen belt ceremonies ---------- */
/* m: the MC calls the name · m2: when the camp wins this belt again · g: the handing over (narrator, "!" = the MC, "+" = the belt comes out on this line)
   ch: the province champion's part, first edition only ("@" = she speaks) · s: the winner's line · c: confetti · e: the emblem on the belt */
const RC_F={chiangrai:1};
const RC={
 chiangrai:{c:["#ffffff","#f7ce57","#cfe6f5"],
  m:N=>`ปี้น้องเจียงฮายเจ้า! เข็มขัดเส้นนี้เป็นของ${N} ค่ายศิริชัยแล้วเน้อ ตบมือดัง ๆ เจ้า!`,m2:N=>`ปี้น้องเจ้า! ${N}ปิ๊กมาเอาเข็มขัดเจียงฮายแหมรอบแล้วเน้อ!`,
  g:N=>["แม่อุ๊ยสองคนปูผ้าขาวผืนยาวจากบันไดไปถึงกลางเวที สองข้างปักตุงสีทองพลิ้วตามลม","!ถอดนวมก่อนเน้อเจ้า เข็มขัดเจียงฮาย เฮารับกันด้วยมือเปล่า บนผ้าขาว",`+${N}นั่งพับเพียบลงบนผ้า แม่อุ๊ยโอบคาดเข็มขัดให้เหมือนห่มสไบหลาน แล้วลูบหัวหนึ่งที`],
  ch:["แก้วกาญจน์คุกเข่าขัดหัวเข็มขัดให้อีกรอบ ขัดอยู่นานจนกรรมการต้องขอคืน"],
  s:{kati:"ผ้าขาวมากเลยค่ะ… หนูไม่กล้าขยับเลย กลัวเหงื่อหยด!",mali:"แม่อุ๊ยลูบหัวมะลิด้วย~ อุ่นกว่าเข็มขัดอีกค่ะ~",rin:"สี่สิบสองก้าว ไม่เหยียบเลอะเลยสักก้าว …ผ้ายังขาวอยู่ใช่ไหมคะ",ploy:"พี่ได้เข็มขัดมาหลายเส้น ไม่เคยมีใครให้นั่งรับ… แบบนี้ก็ดีเหมือนกัน",fah:"ฟ้าไม่ทำเลอะนะ เห็นไหม! …เอ๊ะ รอยเท้าใคร ไม่ใช่ของฟ้า!",_:"ขอบคุณแม่อุ๊ยค่ะ จะดูแลให้ขาวสะอาดเหมือนผ้าผืนนี้เลย"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`เอาล่ะเน้อ! ปี้น้องชาวน่านคับบ! แข่งเฮือก็ต้องชนะ ชกมวยก็ต้องชนะจะอี้เน้อ! แชมป์เมืองน่าน ${N}!`,m2:N=>`เอาล่ะเน้อ! ฝีพายลุกขึ้นแหมรอบคับบ! ${N}ปิ๊กมาเข้าเส้นชัยที่น่านแล้ว!`,
  g:N=>["ฝีพายสี่สิบคนนั่งเรียงแถวยาวตั้งแต่ประตูสนามถึงขอบเวที เหมือนนั่งอยู่ในเรือลำเดียวกัน","เข็มขัดถูกส่งต่อมาทีละมือ ฮุย เล ฮุย จากท้ายเรือถึงหัวเรือ แปดสิบมือไม่มีใครทำตก",`+คนหัวเรือชูเข็มขัดขึ้นเหมือนหัวพญานาค แล้วคาดลงบนเอว${N}พอดีจังหวะกลอง`],
  ch:["น้ำผึ้งกระซิบอะไรเบา ๆ ฝีพายสี่สิบคนตะโกนแปลให้พร้อมกัน \"เขาบอกว่ายินดีด้วย!\""],
  s:{kati:"สี่สิบคนส่งมาให้หนูคนเดียว… หนูจะไม่ทำตกแน่นอนค่ะ!",mali:"ฮุย เล ฮุย~ มะลิขอลงเรือลำนี้ด้วยคนได้ไหมคะ~",rin:"แปดสิบมือ ใช้เวลาสิบเก้าวินาที… เร็วกว่าส่งพัสดุอีกค่ะ",ploy:"ค่ายเราก็เรือลำเดียวกันแบบนี้แหละ แค่ฝีพายน้อยกว่า",fah:"ฟ้าขอนั่งหัวเรือ! …ไม่มีเรือเหรอ งั้นขี่คอลุงฝีพายก็ได้!",_:"ขอบคุณฝีพายทุกคนค่ะ เส้นนี้จะพายกลับให้ถึงค่ายเลย"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`ปี้น้องคับบ! เมืองพระยาพิชัยดาบหักขอคารวะคนใจสู้เน้อ! แชมป์อุตรดิตถ์ ${N}!`,m2:N=>`ปี้น้องคับบ! ดาบยังหักอยู่ แต่คนเก่าปิ๊กมาชนะแหมแล้วเน้อ! ${N}!`,
  g:N=>["ครูดาบเฒ่าสองคนขึ้นเวที ชักดาบไขว้กันเป็นซุ้มสูงแค่หัว ดาบเล่มขวาหักครึ่ง","!เดินลอดเน้อคับบ! ใจบ่นิ่ง ดาบจะสั่น ใจสู้ ดาบจะเงียบ",`+${N}ลอดซุ้มดาบไปช้า ๆ ไม่มีเสียงสักแอะ ครูดาบคาดเข็มขัดให้ แล้วทั้งสนามหันไหว้ไปทางอนุสาวรีย์พร้อมกัน`],
  ch:["ทองดีปรบมือดังกว่าใคร จนร่มก้านหักในมือหักเพิ่มอีกท่อน"],
  s:{kati:"สายท่าเสามาถึงบ้านเกิดแล้วค่ะ… หนูขอไหว้ตรงนี้อีกครั้งนะคะ",mali:"ตอนลอดดาบมะลิกลั้นหายใจ~ แล้วลืมหายใจออกเลยค่ะ~",rin:"ดาบหักแล้วยังรบชนะ… หนึ่งสัปดาห์นี้ฉันจะไม่พูดคำว่าเป็นไปไม่ได้ค่ะ",ploy:"ของที่หักไม่ได้แปลว่าแพ้… พี่ก็บอกตัวเองแบบนั้นอยู่",fah:"ขอลอดอีกรอบได้ไหม! เมื่อกี้ฟ้าเท่มาก ไม่มีใครถ่ายไว้เหรอ!",_:"ใจไม่หักค่ะ! ขอบคุณครูดาบทั้งสองท่าน"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`เอาล่ะเน้อ ปี้น้องคับบ! รถม้าลำปางพร้อมแห่แล้ว! แชมป์คนใหม่ ${N} เชิญขึ้นรถม้าได้เลยเน้อ!`,m2:N=>`เอาล่ะเน้อคับบ! ม้าจำหน้าได้แล้ว! ${N}ปิ๊กมาขึ้นรถม้าแหมรอบ!`,
  g:N=>["รถม้าประดับดอกไม้วิ่งกุบกับเข้ามาจอดข้างเวที เข็มขัดคล้องอยู่ที่คอม้าเหมือนพวงมาลัย",`${N}ยื่นมือไปหยิบ ม้าถอยหนึ่งก้าว ยื่นอีกที ม้าถอยอีกก้าว สารถีกระซิบว่าต้องเกาหลังหูให้ก่อน`,`+เกาไปสามที ม้าก็ก้มคอลง เข็มขัดไหลมาอยู่ในมือ${N}เอง แล้วรถม้าก็พาแห่รอบสนามหนึ่งรอบ`],
  ch:["@เปิ้นบ่ให้ไผง่าย ๆ เน้อเจ้า ข้าเจ้ายังต้องเกาให้ทุกเช้า"],
  s:{kati:"ม้าตัวใหญ่มากค่ะ! หนูใจสั่นกว่าตอนขึ้นชกอีก!",mali:"กุบกับ กุบกับ~ โบกมือแบบนางนพมาศ แบบนี้ถูกไหมคะ~",rin:"จุดที่ม้าชอบอยู่หลังหูซ้ายสามเซนติเมตรค่ะ ฉันจดไว้ให้คนต่อไปแล้ว",ploy:"…นุ่มดีนะ หลังหูม้าน่ะ ไม่ต้องมองพี่แบบนั้น",fah:"ฟ้าขอขี่หลังม้าเลยได้ไหม! นั่งรถมันช้า!",_:"ขอบใจนะม้า เดี๋ยวซื้อหญ้ามาฝากค่ะ"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`พี่น้องชาวอุดรเอ้ย! แชมป์คนใหม่ ${N}! ทะเลบัวแดงบานฮับแล้วเด้อ ม่วนอีหลีคืนนี้!`,m2:N=>`พี่น้องชาวอุดรเอ้ย! ${N}กลับมาล้วงไหอีกรอบแล้วเด้อ!`,
  g:N=>["คุณยายสองคนยกไหลายขดสีแดงแบบบ้านเชียงขึ้นมาตั้งกลางเวที เข็มขัดขดอยู่ก้นไห","!ไหเฮ็ดใหม่เด้อ บ่แม่นไหพันปี แต่กะอย่าให้แตก!",`+${N}ล้วงลงไปทั้งแขน ได้เข็มขัดแล้วแต่มือติดอยู่ในไห ทั้งเวทีช่วยกันดึงจนดังป๊อก กลีบบัวแดงในไหปลิวขึ้นมาทั้งกำ`],
  ch:["บัวแดงหาวหนึ่งที แล้วรับไหไปกอดหลับต่อ"],
  s:{kati:"นึกว่าต้องใส่ไหกลับค่ายไปด้วยแล้วค่ะ!",mali:"กลีบบัวเต็มผมเลยค่ะ~ หอมด้วย มะลิไม่ปัดออกแล้วนะ~",rin:"พอกำมือ ข้อมือจะใหญ่กว่าปากไหค่ะ …เรื่องนี้ฉันนึกออกหลังจากติดแล้ว",ploy:"…เมื่อกี้ไม่มีใครถ่ายคลิปไว้ใช่ไหม",fah:"ฟ้าไม่ได้ติด! ฟ้าแค่จับมือกับไห!",_:"เกือบได้ไหกลับบ้านด้วยแล้วค่ะ!"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`พี่น้องขอนแก่นเอ้ย! ไดโนเสาร์ภูเวียงยังต้องเงยหน้าเบิ่ง! แชมป์คนใหม่ ${N} คักอีหลี!`,m2:N=>`พี่น้องขอนแก่นเอ้ย! เสี่ยวเก่ากลับมายามแล้วเด้อ! ${N}!`,
  g:N=>["พ่อใหญ่ผมขาวอุ้มพานบายศรีขึ้นเวที แล้วเรียกทั้งคนชนะคนแพ้มานั่งข้างกัน","!เมืองนี้ชกกันแล้วต้องผูกเสี่ยว ผูกแล้วเป็นหมู่กันตลอดไปเด้อ!",`+ฝ้ายขาวเส้นเดียวพันข้อมือ${N}กับคู่ชกไว้ด้วยกัน แล้วเข็มขัดถึงคาดทับลงไป สองคนต้องเดินลงเวทีพร้อมกัน`],
  ch:["@ฝ้ายเส้นนี้ไหมแก้วปั่นเองเด้อ แก้บ่ออกดอก"],
  s:{kati:"เมื่อกี้ยังต่อยกันอยู่เลย ตอนนี้เป็นเพื่อนกันแล้วค่ะ… หนูชอบมวยก็ตรงนี้แหละ",mali:"ได้ทั้งเข็มขัด ได้ทั้งเพื่อนเลย~ ไปกินไก่ย่างด้วยกันนะคะ~",rin:"ฉันอ่านสัญญามาหลายฉบับ… ฉบับนี้มีแค่ด้ายเส้นเดียว แต่แน่นที่สุดค่ะ",ploy:"พี่ไม่ค่อยมีเพื่อน… เส้นนี้พี่จะไม่ตัดออก",fah:"เสี่ยวของฟ้า! คนแรกเลย! เดี๋ยวฟ้าพาไปอวดยาย!",_:"ขอบคุณค่ะพ่อใหญ่ ได้เพื่อนกลับบ้านด้วยหนึ่งคน"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`บุรีรัมย์เสียงดังที่สุดในอีสานเด้อ! พี่น้อง ส่งเสียงให้แชมป์คนใหม่ ${N} แหน่!`,m2:N=>`บุรีรัมย์เด้อ! รอบก่อนยังบ่ดังพอ เอาใหม่! แชมป์คนเก่า ${N}!`,
  g:N=>["ไฟดับพรึ่บทั้งสนาม กลองรัวสนั่น เข็มขัดห้อยเชือกหย่อนลงมาจากหลังคา แล้วค้างอยู่กลางอากาศ","!รอกติดเด้อ! พี่น้องช่วยกันฮ้อง ดังฮอดหลังคามันจั่งสิลงมา!",`+คนทั้งสนามตะโกนชื่อ${N}สามครั้ง ครั้งที่สามรอกหลุด เข็มขัดหล่นลงมาพาดบ่าพอดีเป๊ะ`],
  ch:["หลังเสา คุณลุงแผ่นสังกะสียกนิ้วโป้งให้ แล้วเขย่าแถมอีกหนึ่งเปรี้ยง"],
  s:{kati:"คนทั้งสนามเรียกชื่อหนู… หูอื้อไปหมดเลยค่ะ แต่ไม่อยากให้หยุดเลย!",mali:"หล่นใส่บ่าพอดีเลย~ มะลิไม่ได้ยืนเท่นะคะ มะลิตกใจจนขยับไม่ได้~",rin:"หนึ่งร้อยสิบสองเดซิเบลค่ะ ฉันขอที่อุดหูหนึ่งคู่ …แต่ไม่ต้องหยุดนะคะ",ploy:"ไม่เคยมีใครตะโกนชื่อพี่ดังขนาดนี้ …อีกรอบก็ได้นะ",fah:"ดังอีก!! ยังไม่พอ!! ฟ้ายังได้ยินเสียงตัวเองอยู่เลย!!",_:"ขอบคุณทุกเสียงเลยค่ะ! คอแห้งแล้วไปดื่มน้ำกันนะคะ!"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`แสงเทียนพรรษาส่องทางให้แชมป์คนใหม่แล้วเด้อ พี่น้องชาวอุบล! ${N}! งามหลายคืนนี้!`,m2:N=>`พี่น้องชาวอุบลเอ้ย! จุดเทียนอีกรอบเด้อ ${N}กลับมาแล้ว!`,
  g:N=>["ไฟสนามหรี่ลงจนเหลือแต่แสงเทียน ขบวนแห่เล็ก ๆ เดินขึ้นเวทีช้า ๆ ไม่มีใครพูดอะไรเลย",`เด็กคนหนึ่งยื่นเทียนเล่มเล็กให้${N} ต้องถือเดินรอบเวทีให้ครบหนึ่งรอบโดยเทียนไม่ดับ`,"+เทียนยังติดอยู่ คนทั้งสนามถอนหายใจพร้อมกัน แล้วเข็มขัดบนฐานเทียนแกะสลักก็ถูกยกมาคาดให้เงียบ ๆ"],
  ch:["@ขอ… แสดง… ความ…","\"ยินดี!\" คนทั้งสนามช่วยต่อให้ เปลวเทียนไหววูบ แต่ไม่ดับ"],
  s:{kati:"หนูไม่กล้าหัวเราะเลยค่ะ กลัวเทียนดับ… เพิ่งรู้ว่าเงียบ ๆ ก็ฉลองได้",mali:"มะลิเดินเบาที่สุดในชีวิตเลย~ ปกติเดินทีกระดานลั่นค่ะ~",rin:"ลมมาจากพัดลมตัวที่สองค่ะ ฉันเอามือบังไว้ทัน… ใจเต้นแรงกว่าตอนชกอีก",ploy:"เงียบแบบนี้ พี่ชอบ",fah:"(กระซิบ) ฟ้าชนะแล้วนะ… (กระซิบ) ฟ้าอยากตะโกนมากเลย",_:"จะเอาเทียนเล่มนี้กลับไปจุดที่ค่ายค่ะ"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`ท่านผู้ชมชาวลพบุรีครับ! แชมป์คนใหม่ ${N}! …เดี๋ยวครับ เข็มขัดอยู่ไหน?`,m2:N=>`ชาวลพบุรีครับ! ${N}กลับมาแล้ว และรอบนี้เรามัดเข็มขัดไว้แน่นมาก! …อ้าว`,
  g:N=>["ทุกคนเงยหน้าขึ้นไปบนหลังคา ลิงตัวโตคาดเข็มขัดนั่งอยู่ มันตบพุงโชว์หนึ่งที","!เจรจาครับ เจรจา! บ้านเราเลี้ยงโต๊ะจีนลิงกันทุกปี มันรู้ราคาดี",`+ถั่วหนึ่งถุง กล้วยสองหวี ต่อรองกันห้านาที ลิงถึงหย่อนเข็มขัดลงมาให้${N} แล้วยื่นมือมาขอจับหนึ่งครั้ง`],
  ch:["@มันไม่ได้มากับฉันนะ …แต่มันฝากบอกว่าเธอชกดี"],
  s:{kati:"หนูชนะคู่ชกแล้ว ยังต้องชนะใจลิงอีกเหรอคะ!",mali:"น้องลิงใส่แล้วสวยเลยค่ะ~ เอ๊ะ ไม่ได้ ๆ อันนี้ของมะลิ~",rin:"ถั่วหนึ่งถุงกับกล้วยสองหวี… ถูกกว่าค่าทนายเยอะค่ะ",ploy:"มันต่อราคาเก่งกว่าผู้จัดการอีกนะ",fah:"คืนมานะเจ้าลิง! อันนี้ฟ้าต่อยได้มา ไม่ใช่เก็บได้!",_:"ขอบคุณคุณลิงค่ะ จับมือกันแล้ว ห้ามมาเอาคืนนะ"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`พ่อแม่พี่น้องชาวสุพรรณจ้า! แชมป์คนใหม่ ${N}! ขอเสียงดังกว่าเพลงลูกทุ่งเลยนะจ๊ะ!`,m2:N=>`พ่อแม่พี่น้องชาวสุพรรณจ้า! ${N}กลับมาแล้ว คราวนี้ซ้อมร้องมาด้วยใช่ไหมจ๊ะ!`,
  g:N=>["พ่อเพลงแม่เพลงอีแซวขึ้นเวทีพร้อมฉิ่งกับกรับ เสียงเหน่อเต็มสองลำโพง คนดูตบมือให้จังหวะรอ","!ธรรมเนียมบ้านเราจ้ะ อยากได้เข็มขัด ต้องร้องรับก่อนหนึ่งคำ!",`แม่เพลงด้นสดเอาชื่อ${N}ใส่กลอน แซวตั้งแต่หมัดยันทรงผม แล้วหยุดรอ ทั้งสนามหันมามอง`,`+${N}ร้อง "เอ่อ เอ๊ย" สุดเสียง เพี้ยนไปสองบันได แต่ได้เสียงฮาลั่นสนามกับเข็มขัดหนึ่งเส้น`],
  ch:["แม่ไม้เปิดตำราจดลงหน้าว่าง \"ท่าร้องเพลงของค่ายศิริชัย ห้ามลอกเลียนแบบ\""],
  s:{kati:"ปกติหนูร้องเพราะกว่านี้นะคะ! …ไม่จริงค่ะ หนูร้องได้แค่นี้",mali:"มะลิขออีกท่อนได้ไหมคะ~ กำลังสนุกเลย~",rin:"ฉันเตรียมแผนรับมือไว้ทุกท่า… ไม่มีแผนร้องเพลงค่ะ",ploy:"…ใครหัวเราะดังที่สุด พี่จำหน้าไว้แล้วนะ",fah:"ฟ้าร้องเพราะสุดในสุพรรณเลย! ทุกคนฮากันใหญ่! …เอ๊ะ ฮาทำไม",_:"ขอโทษเพลงอีแซวด้วยนะคะ ต่อยเก่งกว่าร้องค่ะ"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`ชาวเพชรบุรีครับ! คนนี้แพ้ไม่! กลัวใครไม่! แชมป์คนใหม่ ${N}!`,m2:N=>`ชาวเพชรบุรีครับ! ${N}กลับมาอีกแล้ว รอบนี้ก็แพ้ไม่!`,
  g:N=>["ช่างเมืองเพชรยกถาดขึ้นมาสามใบ ทุกใบครอบด้วยหยวกกล้วยแกะลายเหมือนกันเป๊ะ","!เข็มขัดอยู่ใบเดียวครับ อีกสองใบเป็นขนมหม้อแกง เปิดผิดต้องกินให้หมดก่อน!",`+${N}เปิดใบแรก ขนม ใบที่สอง ขนม ใบสุดท้ายถึงเป็นเข็มขัด หัวเข็มขัดมีคราบหวานติดมานิดหน่อย`],
  ch:["@ฉันสลับถาดไม่นะจ๊ะ …แค่เผื่ออยากกินเฉย ๆ"],
  s:{kati:"เปิดผิดสองรอบ… หนูไม่ได้ตั้งใจนะคะ! จริง ๆ นะคะ!",mali:"มะลิตั้งใจเปิดผิดค่ะ~ อร่อยมาก~",rin:"โอกาสเปิดผิดสองครั้งติดคือหนึ่งในสามค่ะ …และตอนนี้ฉันอิ่มแล้ว",ploy:"เรื่องขึ้นชั่งไว้ค่อยว่ากัน คืนนี้พี่กินหมด",fah:"ฟ้าอิ่มไม่! เอามาอีกถาด! …พูดแบบนี้ถูกไหม",_:"เข็มขัดหวานที่สุดในชีวิตเลยค่ะ"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`ชาวจันท์มาดูกันฮิ! แชมป์คนใหม่ ${N}! มังคุดกี่ลูกก็หวานไม่เท่าคืนนี้ครับ!`,m2:N=>`ชาวจันท์ ลองดูอีกทีฮิ! ${N}คนเดิม ยังเป็นของแท้เหมือนเดิมครับ!`,
  g:N=>["เจ๊จากตลาดพลอยปูเสื่อกกจันทบูรกลางเวที วางเข็มขัดลง แล้วหยิบแว่นขยายขึ้นมาส่อง","!ของดีเมืองจันท์ต้องผ่านตาเจ๊ก่อนฮิ แท้หรือเก๊ เจ๊รู้หมดครับ!",`+เจ๊ส่องเข็มขัดอยู่นาน แล้วเลื่อนแว่นขึ้นมาส่องหน้า${N}แทน "อันนี้แหละของแท้" เจ๊ว่า แล้วคาดเข็มขัดให้`],
  ch:["มังคุดเคาะหัวเข็มขัดสองที เอียงหูฟัง แล้วพยักหน้า \"สุกพอดีค่ะ\""],
  s:{kati:"หนูเป็นของแท้เหรอคะ! …งั้นหนูจะระวังไม่ให้ร้าวเลยค่ะ!",mali:"เจ๊ส่องใกล้มากเลยค่ะ~ มะลิยิ้มจนเมื่อยแก้ม~",rin:"ฉันขอยืมแว่นหน่อยได้ไหมคะ อยากรู้ว่าเขาเห็นอะไรในหน้าฉัน",ploy:"ชื่อพลอยมาถึงเมืองพลอย ถ้าโดนบอกว่าเก๊นี่กลับบ้านไม่ได้เลยนะ",fah:"ฟ้าของแท้! ได้ยินไหม! ใครก็ได้จดไว้ที!",_:"ขอบคุณค่ะเจ๊ เส้นนี้ไม่ขายนะคะ"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`พี่น้องชาวชุมพร! ขอแหลงดัง ๆ ว่า หรอยแรง! แชมป์คนใหม่ ${N}! ขึ้นโขนชิงสายเอวได้เลย!`,m2:N=>`พี่น้องชาวชุมพร! ${N}หลบมาปีนโขนอีกแล้วนิ!`,
  g:N=>["หัวโขนเรือยาวตั้งเฉียงอยู่กลางเวที ปลายสุดปักธงแดงผืนเล็ก เข็มขัดผูกอยู่กับธง","!แข่งเรือหลังสวนเขาวัดกันตรงนี้! ถึงก่อนม่ายพอ ต้องคว้าธงให้ได้แหละ!",`+${N}ปีนโขนขึ้นไปสุดตัว โขนโยกซ้ายทีขวาที คนดูกลั้นหายใจ แล้วมือก็คว้าได้ทั้งธงทั้งเข็มขัด`],
  ch:["นางนวลโฉบมาจากอีกฝั่ง ช้าไปนิดเดียว ได้ไปแค่ชายธง"],
  s:{kati:"ไม่ตกค่ะ! หนูกอดโขนเรือแน่นกว่ากอดหมอนอีก!",mali:"แหลงใต้กันหมดเลย~ เหมือนมะลิได้หลบบ้านเลยค่ะ หรอยแรง~",rin:"วิวดีค่ะ จุดศูนย์ถ่วงก็ดี …ช่วยพาฉันลงหน่อยได้ไหมคะ",ploy:"ใช้ขาหนีบ อย่าใช้มือดึง… พี่ถามลุงฝีพายมาก่อนแล้ว",fah:"ฟ้าเห็นทะเลจากตรงนี้ด้วย! …ไม่เห็นหรอก แต่ฟ้าอยู่สูงมาก!",_:"คว้าได้แล้วค่ะ! ใครก็ได้ช่วยจับโขนที!"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`โหมเราชาวสุราษฎร์ฯ! แชมป์คนใหม่ ${N}! ชกหรอยจังหู! ลากสายเอวมาให้แล้ว!`,m2:N=>`โหมเราชาวสุราษฎร์ฯ! ${N}มาอีกแล้ว จับเชือกให้พร้อม!`,
  g:N=>["เสียงตะโพนดังขึ้น คนดูแถวหน้าลุกไปจับเชือกเส้นยาว ช่วยกันลากรถไม้คันใหญ่เข้ามาเหมือนงานชักพระ","บนรถมีหอยนางรมยักษ์ทำจากไม้ทาสีมุก ฝาปิดสนิท ทุกคนเคาะพร้อมกันสามทีก็ไม่เปิด","!ม่ายเปิด! ต้องแหลงดี ๆ กับหอยก่อนนิ!",`+${N}ก้มลงไปกระซิบขอดี ๆ ฝาหอยค่อย ๆ อ้าออก เข็มขัดวางอยู่ข้างในเหมือนไข่มุก`],
  ch:["คนที่เปิดฝาจากข้างในคือนางรม เธอโผล่มาแค่ตา \"…ยินดีด้วยค่ะ\" แล้วปิดฝากลับ"],
  s:{kati:"หนูคุยกับหอยรู้เรื่องแล้วค่ะ! …หรือว่าหอยสงสารหนู",mali:"บ้านมะลิเองค่ะ~ คนที่ลากเชือกเมื่อกี้ มะลิรู้จักเกือบทุกคนเลย~",rin:"เปิดด้วยความสุภาพ ไม่ใช่แรง… จะจดไว้ค่ะ แต่คงใช้กับคู่ชกไม่ได้",ploy:"พี่ง้อหอยต่อหน้าคนทั้งจังหวัด… ไม่ต้องเล่าต่อนะ",fah:"ขอดี ๆ ก็ให้ด้วย! ทำไมไม่มีใครบอกฟ้าก่อนหน้านี้!",_:"ขอบคุณค่ะคุณหอย จะดูแลอย่างดีเลย"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`เมืองคอนขอแหลงให้ชัด ๆ แชมป์คนใหม่ ${N}! เก่งจริง ม่ายใช่หนังตะลุง!`,m2:N=>`เมืองคอนขอแหลงอีกที! ${N}คนเดิม แต่หนังเรื่องใหม่!`,
  g:N=>["ไฟดับ จอผ้าขาวสว่างขึ้นข้างเวที โหม่งดังหนึ่งที เงาหนังตะลุงเดินออกมาทีละตัว",`เงาตัวหนึ่งผมทรงเดียวกับ${N}เปี๊ยบ ชกเงาอีกตัวล้มในสามวินาที แล้วชูเข็มขัดเงาอวดคนดู`,`+"ของเงาได้แล้ว ของคนจะรอไซ!" ตัวหนังบ่น แล้วเข็มขัดจริงก็ลอยข้ามจอออกมา ${N}รับไว้ได้กลางอากาศ`],
  ch:["@\"มือไวเหมือนกันนี่!\" …มันชมจริง ๆ ค่ะ หนูแปลให้"],
  s:{kati:"เงาหนูเท่กว่าตัวจริงอีกค่ะ! ขอถ่ายรูปคู่ได้ไหมคะ!",mali:"เงามะลิแก้มป่องเหมือนตัวจริงเลย~ ใครแกะตัวหนังเก่งจังคะ~",rin:"ฉันรู้ว่าแสงกับเงาทำงานยังไงค่ะ …แต่ขนก็ยังลุกอยู่ดี",ploy:"เงาพี่ล้มคู่ชกเร็วกว่าพี่ตั้งเยอะ …รอบหน้าจะไม่แพ้เงาตัวเอง",fah:"เงาฟ้าได้เข็มขัดก่อนฟ้าได้ไง! ขี้โกงนี่!",_:"เงาได้ก่อน แต่ของจริงหนักกว่าค่ะ!"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`โหมเราชาวสงขลา! แชมป์คนใหม่ ${N}! นางเงือกสมิหลาโบกมือให้แล้วนิ!`,m2:N=>`โหมเราชาวสงขลา! ${N}หลบมาหานางเงือกอีกแล้ว!`,
  g:N=>["โขดหินจำลองถูกเข็นขึ้นมากลางเวที แสงไฟสีน้ำเงินไหวไปทั่วเหมือนคลื่น","!รับสายเอวเมืองสงขลา ต้องนั่งท่านางเงือกก่อน ม่ายงั้นถ่ายรูปม่ายสวย!",`+${N}นั่งพับเพียบบนหินทั้งที่เหงื่อยังท่วม มีคนหวีผมให้สามที แล้ววางเข็มขัดลงบนตัก แฟลชวาบทั้งสนาม`],
  ch:["@นั่งสวยแล้วค่ะ …เชิดคางอีกนิด ใช่ค่ะ แบบนั้น ฉันนั่งท่านี้มาหลายปี"],
  s:{kati:"หนูไม่เคยนั่งสวยขนาดนี้มาก่อนเลยค่ะ! แต่ขาเป็นเหน็บแล้ว!",mali:"มะลิเป็นเงือกแล้ว~ ขอหางด้วยได้ไหมคะ~",rin:"รูปนี้ห้ามส่งเข้ากลุ่มค่ายนะคะ …ส่งให้ฉันคนเดียวพอค่ะ",ploy:"ถ่ายด้านซ้ายนะ ด้านขวาพี่โดนศอก",fah:"เร็ว ๆ สิ! ฟ้านั่งนิ่งได้แค่สิบวิ!",_:"สวยทุกมุมค่ะ ยกเว้นมุมที่โดนต่อย"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"เก่งขนาดเลยค่ะ! …หนูเพิ่งหัดพูดเมื่อเช้า ถูกไหมคะ!",isan:"หนูตะโกนว่าคักอีหลีไปสิบรอบเลย คนข้าง ๆ หันมายกนิ้วให้ด้วย!",central:"หนูถือถุงขนมรอไว้แล้ว ฉลองบนรถกันเลย!",south:"หนูตะโกนว่าหรอยแรง! แล้วแม่ค้ายื่นปลาทอดมาให้เฉยเลยค่ะ!"},
 mali:{north:"เย้~ มะลิโบกผ้าจนกรรมการนึกว่าขอยอมแพ้เลยค่ะ~",isan:"มะลิรำเซิ้งอยู่ข้างเวทีตั้งแต่ยกแรกแล้ว~ เห็นไหมคะ~",central:"เก่งที่สุดเลย~ คืนนี้มะลิเลี้ยงก๋วยเตี๋ยวเรือสองชาม~",south:"หรอยจังหู~ คำนี้มะลิพูดได้ชัดที่สุดในค่ายนะคะ~"},
 rin:{north:"ชีพจรฉันขึ้นไปหนึ่งร้อยสี่สิบค่ะ ทั้งที่ไม่ได้ชก …ยินดีด้วยนะคะ",isan:"เสียงเชียร์ดังจนฉันจดตัวเลขผิดไปสองช่อง …ช่างมันค่ะ ยินดีด้วยนะคะ",central:"แผนที่ฉันเขียนไว้มีสามหน้า ใช้ไปหน้าเดียวเองค่ะ เก่งมาก",south:"อากาศชื้นกว่าที่ค่าย แต่ฟอร์มดีกว่าทุกครั้งค่ะ ยินดีด้วยนะคะ"},
 ploy:{north:"จังหวะสุดท้ายสวยดี พี่ขอยืมไปใช้บ้างนะ",isan:"พี่ไม่ได้กรี๊ดนะ …แค่ตะโกนตามคนอื่น",central:"ยืดหลังหน่อย รูปนี้จะอยู่บนผนังค่ายไปอีกนาน",south:"นั่งรถมาตั้งไกล คุ้มแล้วล่ะ ยินดีด้วยนะ"},
 fah:{north:"เส้นหน้าฟ้าขอ! ฟ้าจองแล้ว!",isan:"เท่สุด ๆ! ฟ้าเกือบกระโดดขึ้นเวทีไปด้วยแล้ว!",central:"ฟ้าขอลองคาดหน่อย! แค่เดินไปถึงรถเอง!",south:"ชนะแล้ววว! ไปเล่นทะเลกัน! เข็มขัดกันน้ำไหม!"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["เส้นแรกของภาคเหนือ เก็บอีกสามจังหวัด แชมป์ภาคจะส่งจดหมายมาเอง","สองเส้นแล้ว ครึ่งทางภาคเหนือพอดี พักให้หายล้าก่อนค่อยออกเดินทางต่อ","เหลืออีกเส้นเดียวก็ได้ท้าแชมป์ภาคเหนือ คืนนี้ข้าจะเริ่มหาเทปเขามาดู","ครบสี่เส้นของภาคเหนือแล้ว กลับไปรอจดหมายที่ค่ายได้เลย"],
 isan:["เส้นแรกของภาคอีสาน นั่งรถมาไกลจนข้าปวดหลัง แต่คุ้ม","สองเส้นแล้ว ครึ่งทางของอีสาน …ขากลับใครกินส้มตำเผ็ด ห้ามนั่งติดข้า","เหลืออีกเส้นเดียวของอีสาน แชมป์ภาคได้ยินชื่อค่ายเราแล้วแน่ ๆ","ครบสี่เส้นของอีสาน เดี๋ยวจดหมายท้าชิงก็มา กลับไปนอนให้เต็มอิ่มก่อน"],
 central:["เส้นแรกของภาคกลาง คนดูแถวนี้ปากจัด คืนนี้เงียบกันหมดแล้ว","สองเส้นแล้ว ครึ่งทางของภาคกลาง …ใครกินขนมในรถหมด ยกมือขึ้น","อีกเส้นเดียวก็ได้ท้าแชมป์ภาคกลาง วันนั้นคนดูจะเยอะกว่านี้สิบเท่า หายใจให้เป็น","ครบสี่เส้นของภาคกลางแล้ว รอจดหมายที่ค่ายนะ คราวนี้คงมาพร้อมช่างภาพ"],
 south:["ลงใต้มาไกลขนาดนี้ ได้เส้นแรกกลับบ้าน คุ้มค่าน้ำมันแล้ว","สองเส้นของภาคใต้ ครึ่งทางแล้ว ทะเลก็ได้เห็นแล้ว ที่เหลือคือซ้อม","เหลืออีกเส้นเดียวของภาคใต้ แชมป์ภาคคงดูเทปเราอยู่ เราก็ดูของเขาเหมือนกัน","ครบสี่เส้นของภาคใต้แล้ว จดหมายจะไปถึงค่ายเอง …ถ้าบุรุษไปรษณีย์ไม่แวะเล่นทะเลก่อน"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"พิธีกรสาวท้องถิ่น":"พิธีกรท้องถิ่น",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
    old=(G.honors||[]).filter(x=>x.kind==="rgbelt"&&x.venue===d).length>1,first=typeof rfFirst==="function"?rfFirst(G):rgEd(G)<=1,win=[{id:h.id,l:"fight",f:"happy"}];
  const S=[mc((old?C.m2:C.m)(N),1)];
  for(const t of C.g(N)){if(t[0]==="!")S.push(mc(t.slice(1)));else if(t[0]==="+")S.push({fx:rcOut},{n:"nar",show:win,t:t.slice(1)});else S.push({n:"nar",show:[],t});}
  if(first)for(const t of C.ch)S.push(t[0]==="@"?{n:"npc",who:REGION.oppName(G,d),show:[],t:t.slice(1)}:{n:"nar",show:[],t});
  const L=HON_SAY[h.id];S.push({n:h.id,f:"happy",l:"fight",t:old&&L?L.def[(h.week||0)%L.def.length]:C.s[h.id]||C.s._});
  const T=G.region.trip&&G.region.trip.party,n=REGION.beltCount(G,r),fans=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40&&(!T||T.includes(id)));
  if(fans.length){const w=fans[(REGION.beltTotal(G)+(h.week||0))%fans.length];S.push({n:w,f:"happy",l:"casual",t:RC_FAN[w][r]});}
  S.push({n:"coach",t:RC_MSG[r][Math.max(0,Math.min(3,n-1))]});return S;}
/* the belt, the fireworks and the fanfare come with the line that hands it over */
function rcOut(){const S=UI.scene;if(!S)return;S.awOn=1;S.awT0=Date.now();try{AU.sfx("champ");buzz([40,60,120]);}catch(e){}[300,900,1700,2700,4000].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}
const rcOpts=(G,h)=>RC[h.venue]?{awLate:true,...(rgEd(G)<=1?{fig:{sheet:`rgp_${h.venue}_sheet.webp`}}:{})}:{};
const rcVars=h=>{const C=h&&h.kind==="rgbelt"&&RC[h.venue];return C?` style="--c1:${C.c[0]};--c2:${C.c[1]};--c3:${C.c[2]};--rc:${RG[ROAD_DEST[h.venue].r].col}${h.venue==="nakhonsi"?";--sb:#f3e2b8,#c89a5a":""}"`:"";};
const rcSeal=h=>!h?"":h.kind==="rgbelt"&&RC_PX[h.venue]?pxIcon(RC_PX[h.venue][0],RC_PX[h.venue][1]):/^rg(_|nat)/.test(h.kind)&&typeof trophySVG==="function"?trophySVG("cup",CUP_PAL[h.cup?"rg_"+h.cup:h.kind]||CUP_PAL.rgnat):"";
/* 12 × 12 emblems: white temple · naga prow · broken sword · carriage horse · red lotus · dinosaur · lightning · candle · monkey · krap clappers · dessert tray · gem · flag on the prow · oyster · shadow puppet · mermaid tail */
const RC_K="#3a2412";
const RC_PX={
 chiangrai:[["......w.....","......w.....",".....www....","w....wkw...w","w...wwwww..w","ww..wkwkw.ww","ww.wwwwwwwww","wwwwwkkkwwww",".wwkwkkkwkw.",".wwkwkkkwkw.","wwwwwkkkwwww","bbbbbbbbbbbb"],{w:"#ffffff",k:"#7d93b8",b:"#cfe0f0"}],
 nan:[["..y..y......",".yyyyyy.....",".ygggggy....","ygkggggg....","ygggggrr....",".gggg.......",".ggg........",".gggg.......","..ggggg....r","...gggggggrr","bbbbbbbbbbbb",".b.bb.bb.b.b"],{g:"#2f9a5a",y:"#f7d24a",k:RC_K,r:"#e23b4e",b:"#5ab4ff"}],
 uttaradit:[["ww........s.",".ww......ss.","..ww....ss..","...ww..sk...","....wwk.....","............","....ss......","...ssww.....","y.yss.ww.y..",".yy....wyy..","ddy.....ydd.","dd.......dd."],{w:"#f4f8ff",s:"#c6d2e4",k:RC_K,y:"#f7d24a",d:"#8a3a22"}],
 lampang:[[".....h.h....","....hbbb....","...hbbkbb...","..hbbbbbbb..","..hbbbbbbbb.",".hhbbbb.bb..",".hbbbbb.....","hhbbbbb.....","hbbbbbbb....","rryrryrr....","bbbbbbbb....","bbbbbbbb...."],{b:"#a8673a",h:"#4a2a18",k:"#1a1010",r:"#ff7fb0",y:"#f7d24a"}],
 udon:[["............",".....pp.....","..p..pp..p..","..pp.pp.pp..",".ppppwwpppp.","p.pppwwppp.p","ppppwwwwpppp",".pppwyywppp.","..ppwyywpp..","gg.pppppp.gg",".gggggggggg.","...gggggg..."],{p:"#f0408a",w:"#ffd0e4",y:"#f7d24a",g:"#3f9a5a"}],
 khonkaen:[[".......ggg..","......gkggg.","......ggggg.","......gg....",".....gg.....","....ggg.....","g..ggggg....","gg.gggggg...",".gggggggg...","..ggllggg...","...gg..gg...","...gg..gg..."],{g:"#7a9a4a",l:"#c8d890",k:"#1a1010"}],
 buriram:[["......yyyy..",".....yyyy...","....yyyy....","...yyyy.....","..yyyyyyy...",".....yyy....","....yyy.....","...yyy......","...yy.......","..yy........","..y.........","............"],{y:"#ffe14a"}],
 ubon:[["......o.....",".....oy.....",".....yyo....","......y.....",".....www....",".....wcw....",".....www....",".....wcw....",".....www....","...ddwcwdd..","..dyddddyyd.",".dddddddddd."],{o:"#ff7a2a",y:"#ffe14a",w:"#fff0c2",c:"#e0a030",d:"#b06a1a"}],
 lopburi:[["............","...bbbbbb...","..bbbbbbbb..",".tbffffffbt.","ttbfkffkfbtt","ttbffffffbtt",".tbfffffbbt.","..bfkkkkfb..","...ffffff...","....bbbb....","...bbbbbb...","..bb.bb.bb.."],{b:"#8a5a34",f:"#f0c89a",t:"#d89a6a",k:"#2a1410"}],
 suphan:[["............","..ww....ww..",".wwww..wwww.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wwww..wwww.","..ww....ww..","n..n....n..n",".n........n."],{w:"#d89a4a",d:"#8a4a1a",n:"#8fdc4a"}],
 phetchaburi:[["............","............","..yyyyyyyy..",".ybbybbybby.",".yyyyyyyyyy.",".ooooooooow.",".oyyyyyyyyo.",".oooooooooo.","ssssssssssss",".swwssswwss.","..ssssssss..","............"],{y:"#f7d98a",b:"#b0702a",o:"#e0a040",s:"#c8d0dc",w:"#ffffff"}],
 chanthaburi:[["............","...pppppp...","..pwwpplpp..",".pwppppplpp.","ppppppppppPP",".dPpppppPPd.","..dPpppPPd..","...dPpPPd...","....dPPd....",".....dd.....","............","............"],{p:"#b06ae8",P:"#7a34c0",l:"#d8a8ff",w:"#ffffff",d:"#5a2090"}],
 chumphon:[["..krrrr.....","..krrrrrr...","..krrrrr....","..krrr......","..k.........","..bb........","..bbb.......","...bbb......","...ybbb.....","....ybbbb..b","wwwwwbbbbbbb",".w.ww.ww.ww."],{k:"#3a2412",r:"#e23b4e",b:"#b06a34",y:"#f7d24a",w:"#5ab4ff"}],
 surat:[["............","...gggggg...","..gglglggg..",".glgglgglgg.",".gggggggggg.",".wwwwwwwwww.",".wwwppPwwww.",".gwwppPwwwg.",".glwwwwwwlg.","..gglgglgg..","...gggggg...","............"],{g:"#7f93a0",l:"#b8ccd6",w:"#f4f8ff",p:"#ffd0e4",P:"#f0a0c0"}],
 nakhonsi:[[".....kk.....","....kkkk....","...kkkkk....","..kkkoko....",".kkkkkkkkk..","...kkkkk....","....kkk...k.","..kkkkkkkkk.",".kk.kkk.....","k...kkkk....","...kk..kk...","..kkk..kkk.."],{k:"#2a1810",o:"#f7a531"}],
 songkhla:[["............",".tt......tt.","tttt....tttt","tTttt..tttTt",".tTttttttTt.","..tttTTttt..","....tTTt....","....tttt....",".....TT.....",".w..tttt..w.","www.tTTt.www","wwwwttttwwww"],{t:"#3fd0b0",T:"#1f8a80",w:"#8fd3ff"}]};

/* ---------- 3) the stamps (the ceremony below ends with one) ---------- */
/* 16 × 16 ring with a small emblem: lotus and thorn (Baibua) · ruby (Tabtim) · crown (Alicia) · hibiscus (Chaba) · four petals (the whole tournament) */
const RS_RING=["....oooooooo....","..oowwwwwwwwoo..",".owwccccccccwwo.",".owccccccccccwo.","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo",".owccccccccccwo.",".owwccccccccwwo.","..oowwwwwwwwoo..","....oooooooo...."];
const RS_EM={
 north:[".....ll.....","..l..ll..l..",".ll.llll.ll.",".lll.ll.lll.","llllllllllll",".llll..llll.","..lllyylll..","...llllll..."],
 isan:["............","...llllll...","..llwwllll..",".lllwllllll.","..dllllldd..","...dllldd...","....dldd....",".....dd....."],
 central:["............",".l....l....l",".ll..lll..ll",".lll.lyl.lll",".lllllllllll",".llyllyllyll",".lllllllllll",".ddddddddddd"],
 south:["....lll.....","..l.lll.l...",".llllllllll.",".lll.y.llll.","..lllyylll..",".llllyyyll..",".lll.ll.yll.","..l..ll..l.."]};
const RS_C={north:["#7a2048","#e86fa0","#ffe3ef"],isan:["#6a0f1c","#d23246","#ffd9d2"],central:["#122a60","#2f62c8","#dbe8ff"],south:["#0b4636","#1f9a7a","#d8fff0"],nat:["#7a4a08","#f1c232","#fff6cf"]};
function rsSVG(k){const C=RS_C[k];if(rsSVG[k])return rsSVG[k];const rows=RS_RING.map(x=>[...x]);
  if(k==="nat"){const P=(x,y,c)=>{for(const [i,j] of [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]])rows[y+j][x+i]=c;};P(6,2,"1");P(10,6,"2");P(6,10,"3");P(2,6,"4");for(const [x,y] of [[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]])rows[y][x]="s";}
  else RS_EM[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==".")rows[y+4][x+2]=c;}));
  return rsSVG[k]=pxIcon(rows.map(x=>x.join("")),{o:C[0],w:C[2],c:C[1],l:C[2],d:C[0],y:"#f7ce57",s:"#ffffff",1:RS_C.north[1],2:RS_C.isan[1],3:RS_C.south[1],4:RS_C.central[1]});}
const RS_CID=r=>RG_CID0[r],rsHas=(G,r)=>!!(G&&(r==="nat"?G.rgSt&&G.rgSt.nat:(G.rgSt&&G.rgSt[r])||(G.region&&(G.region.cups||[]).includes(r))||(G.honors||[]).some(h=>h.kind==="rg_"+r)));
const rsNew=(G,r)=>!(G.rgSt&&G.rgSt[r])&&(G.honors||[]).filter(h=>h.kind==="rg_"+r).length<=1;
const rsN=G=>RG_ORDER.filter(r=>rsHas(G,r)).length;
const rsTxt=k=>k==="nat"?["เจ้าสี่ภาค","ค่ายศิริชัย"]:["พิชิตแชมป์",RG0[k].name];
/* the stamp itself: the ring and a ribbon with the words */
const rsMark=(k,cl)=>{const t=rsTxt(k);return `<span class="rgst k-${k} ${cl||""}" style="--so:${RS_C[k][0]};--sc:${RS_C[k][1]}">${rsSVG(k)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>`;};
/* on her card in the Characters tab: low on the picture, clear of the face */
const rsBadge=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?rsMark(r,"card"):"";};
/* her profile page and her row in the card album */
const rsChip=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?`<span class="beltb">${rsMini(r)}${esc(rsTxt(r).join(" · "))}</span>`:"";},rsAlb=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?" "+rsMini(r):"";};
const rsMini=r=>`<i class="rgst-i">${rsSVG(r)}</i>`;
/* the trophy room: four places, the gold one in the middle */
function rsShelf(G){if(!G||!G.region||!rsN(G))return "";REGION.css&&REGION.css();rsCss();
  const cell=k=>`<span class="rs-slot${rsHas(G,k)?"":" off"}">${rsHas(G,k)?rsMark(k):`<i></i><small>${esc(rsTxt(k)[k==="nat"?0:1])}</small>`}</span>`;
  return `<div class="tshelf rs-shelf"><span class="tlbl">ตราพิชิตแชมป์ <b>${rsN(G)}/4</b> <small>ศึกชิงเจ้าสี่ภาค</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"เจ้าสี่ภาค":esc(RG0[k].nick)}</h2><p>${nat?"ค่ายศิริชัย ค่ายมวยไทยหญิงอันดับหนึ่งของสี่ภาค":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?'<button class="btn primary" data-act="rsgo">ไปต่อ ▸</button>':'<button class="btn gold big" data-act="rspress">ประทับตรา</button>'}</div></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rgstamp=m=>({body:rsPopHTML(m),foot:false});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rspress:()=>{const m=UI.modal;if(!m||m.type!=="rgstamp"||m.on)return;m.on=1;G.rgSt=G.rgSt||{};if(!G.rgSt[m.k])G.rgSt[m.k]=gameWeek(G);save();try{AU.sfx("kick");buzz([90]);}catch(e){}render();setTimeout(()=>{try{AU.sfx("champ");}catch(e){}},260);},
  rsgo:()=>{const f=UI.rsNext;UI.rsNext=null;UI.modal=null;render();if(f)f();}});
/* leaving the page by ✕ or Esc still leaves the stamp on, and the trip carries on */
if(typeof ACT!=="undefined"&&!ACT._rsx){ACT._rsx=1;const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal;if(m&&m.type==="rgstamp"){if(!m.on)ACT.rspress();ACT.rsgo();return;}return _c.apply(this,arguments);};}
function rsCss(){if(typeof document==="undefined"||document.getElementById("rscss"))return;const s=document.createElement("style");s.id="rscss";s.textContent=`
.rgst{display:inline-grid;justify-items:center;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.rgst svg{width:48px;height:48px;display:block;margin:0}
.rgst b,.rgst small{display:block;white-space:nowrap;color:#fff;background:var(--so);font-weight:700}
.rgst b{font-size:12px;padding:3px 7px 2px;margin-top:-12px;border:2px solid var(--sc);border-bottom:0;position:relative}
.rgst small{font-size:11px;padding:1px 7px 3px;border:2px solid var(--sc);border-top:0;position:relative}
.rgst-i{display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:4px}.rgst-i svg{width:20px;height:20px;display:block;margin:0}
.pcard .pthumb .rgst.card{position:absolute;left:50%;bottom:5px;transform:translateX(-50%) rotate(-5deg);max-width:96%}
.pcard .pthumb .rgst.card svg{width:32px;height:32px}.pcard .pthumb .rgst.card b{margin-top:-7px;font-size:11px;padding:2px 5px 1px}.pcard .pthumb .rgst.card small{font-size:10px;padding:1px 5px 2px}
.rs-shelf .rs-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;align-items:end;padding:8px 2px 10px}
.rs-slot{display:grid;justify-items:center;align-content:end;gap:4px;min-width:0}.rs-slot .rgst{max-width:100%}.rs-shelf .rgst svg{width:40px;height:40px}.rs-shelf .rgst b{white-space:normal;text-align:center;font-size:10px;padding:2px 4px;margin-top:-9px;border-bottom:2px solid var(--sc)}.rs-shelf .rgst:not(.k-nat) b,.rs-shelf .rgst.k-nat small{display:none}.rs-shelf .rgst small{white-space:normal;text-align:center;font-size:10.5px;line-height:1.15;padding:2px 4px;margin-top:-9px;border-top:2px solid var(--sc)}
.rs-slot.off i{width:40px;height:40px;border:3px dashed #6a5a86;border-radius:50%;display:block}.rs-slot.off small{font-size:10.5px;color:#a99cc4;text-align:center}
.rs-pop{display:grid;gap:8px;text-align:center}.rs-pop h2,.rs-pop p{margin:0;padding:0;text-align:center;justify-content:center}
.rs-pic{position:relative;height:min(46dvh,340px);overflow:hidden;background:linear-gradient(rgba(20,16,32,.1),rgba(20,16,32,.55)),var(--bg) center/cover;image-rendering:auto;border:3px solid var(--sc)}
.rs-ch{position:absolute;left:36%;top:4%;height:190%;width:auto;max-width:none;transform:translateX(-50%)}
.rs-at{position:absolute;right:5%;bottom:7%;display:grid;place-items:center;min-width:112px;min-height:112px}
.rs-hole{width:96px;height:96px;border:4px dashed #fff;border-radius:50%;opacity:.75;animation:rsHole 1.2s steps(2) infinite}
.rgst.big svg{width:96px;height:96px}.rgst.big b{font-size:17px;margin-top:-20px;padding:5px 10px 2px}.rgst.big small{font-size:14px;padding:2px 10px 5px}
.rgst.big{animation:rsSlam .34s cubic-bezier(.3,0,.7,1) both;rotate:-6deg}.rs-pop.on .rs-pic{animation:rsShake .3s steps(4) .24s both}
.rs-four{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;justify-items:center;align-content:space-between;padding:8px 6px}.rs-four .rgst svg{width:40px;height:40px}.rs-four .rgst b{font-size:11px;padding:2px 5px 1px;margin-top:-9px}.rs-four .rgst small{font-size:10.5px;padding:1px 5px 2px}.rs-pop.nat .rgst.big svg{width:80px;height:80px}.rs-pop.nat .rgst.big b{font-size:14px;margin-top:-16px;padding:4px 8px 2px}.rs-pop.nat .rgst.big small{font-size:12px;padding:1px 8px 4px}.rs-pop.nat .rs-hole{width:80px;height:80px}
.rs-pop.nat .rs-at{right:auto;left:50%;bottom:50%;transform:translate(-50%,50%)}.rs-pop.nat .rgst.big{rotate:0deg}
.rs-pips{display:flex;gap:6px;justify-content:center}.rs-pips i{width:14px;height:14px;border:2px solid #6a5a86;background:#241a38}.rs-pips i.on{background:var(--c);border-color:#fff}
@keyframes rsSlam{0%{opacity:0;scale:2.6}60%{opacity:1;scale:2.1}100%{scale:1}}@keyframes rsShake{0%,100%{translate:0 0}25%{translate:-4px 3px}50%{translate:4px -2px}75%{translate:-2px -3px}}@keyframes rsHole{50%{opacity:.35}}
.awardfx.pv>i{background:var(--c1)}.awardfx.pv>i:nth-child(3n){background:var(--c2)}.awardfx.pv>i:nth-child(4n){background:var(--c3)}
.awardfx.pv .awardbelt .strap{background:linear-gradient(var(--rc),#1a1024 55%,var(--rc))}.awardfx.pv .awardbelt .seal{background:radial-gradient(circle,var(--sb,#5a3a7a,#2a1a42 70%))}.awardfx.pv .awardbelt .seal svg{width:44px;height:44px;display:block;margin:0}
.awardfx.pv .awardname,.awardfx.cup .awardname{max-width:94vw;overflow:hidden;text-overflow:ellipsis}
@media (max-height:700px){.awardfx.pv .awardbelt{top:1%;height:52px;width:min(190px,48vw)}.awardfx.pv .awardbelt .strap{height:26px}.awardfx.pv .awardbelt .seal{width:68px;height:48px;border-width:4px}.awardfx.pv .awardbelt .seal svg{width:32px;height:32px}.awardfx.pv .awardname,.awardfx.cup .awardname{top:calc(1% + 54px);padding:2px 10px;font-size:12.5px}.awardfx.cup .awardbelt{top:1%;height:52px}.awardfx.cup .awardbelt .seal,.awardfx.cup .awardbelt .seal svg{width:50px!important;height:50px!important}}
.awardfx.cup .awardbelt .strap{display:none}.awardfx.cup .awardbelt .seal{border:0;background:none;box-shadow:none;width:84px;height:84px;filter:drop-shadow(0 0 12px #ffcc53)}.awardfx.cup .awardbelt .seal svg{width:78px;height:78px;display:block}
.rs-pop .mfoot .btn{flex:1 1 100%;width:100%}
@media (min-width:980px){.rs-shelf .rgst b,.rs-shelf .rgst small{font-size:12px}.rs-shelf .rgst svg{width:52px;height:52px}.rs-slot.off i{width:52px;height:52px}}
@media (prefers-reduced-motion:reduce){.rgst.big,.rs-pop.on .rs-pic,.rs-hole{animation:none}}`;document.head.appendChild(s);}
rsCss();

/* ---------- 2) the award ceremony ---------- */
const RC_BACK={baibua:n=>`หนูขอเป็นคนสลักชื่อ${n}เองเจ้า มือสั่นไปตัวหนึ่ง… แต่ตัวนั้นแหละหนูชอบที่สุด`,tabtim:n=>`ทับทิมขัดจนเห็นหน้าตัวเองเลย! เห็นคนแพ้ยิ้มอยู่ด้วยเด้อ ฮ่า ๆ …รับไปเลย ${n}!`,
 alicia:n=>`คืนนี้ไม่มีใครสั่งให้ฉันยิ้มนะคะ …อันนี้ยิ้มเองค่ะ รับไปสิ ${n}`,chaba:n=>`…สลักลึกกว่าใบอื่น …ชื่อ${n}จะได้ม่ายลบ`};
const RC_GIRL={kati:["happy","ตอนเริ่ม ค่ายเรามีกันอยู่ไม่กี่คนกับกระสอบเก่าหนึ่งใบค่ะ… ตอนนี้หนูนับคนข้างเวทีไม่ทันแล้ว"],mali:["happy","มะลิไม่ได้ร้องไห้นะคะ~ …ร้องอยู่ก็ได้ แต่เป็นน้ำตาแบบหวาน~"],
 rin:["happy","ฉันเคยคำนวณไว้ว่าโอกาสมาถึงตรงนี้มีหนึ่งในสองร้อยค่ะ …ขอบคุณที่ไม่มีใครเชื่อฉัน"],ploy:["happy","เมื่อก่อนพี่ชกให้คนอื่นภูมิใจ …คืนนี้พี่ภูมิใจเอง แปลกดีเหมือนกัน"],fah:["happy","เจ้าสี่ภาคคือฟ้า! …โอเค ฟ้ากับทุกคน! แต่ฟ้ายืนตรงกลางนะ!"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"เจ้าสี่ภาค · ค่ายศิริชัย"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"ค่ายศิริชัย";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"รถกระบะคันเก่าของสมาคมมวยไทยสี่ภาคจอดหน้าค่าย ผู้แทนการกีฬาในงานคืนนั้นลงมาพร้อมกล่องไม้เปล่าใบหนึ่ง"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:"พิธีปิดคืนนั้นจบไปทั้งที่ยังไม่มีใครประกาศชื่อผู้ชนะเลยครับ ผมนอนไม่หลับมาหลายคืน"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:all?"ผมขอยืมถ้วยทั้งสี่ใบไปสลักชื่อก่อนนะครับ แล้วคืนวันเสาร์ เชิญทั้งค่ายไปรับคืนบนเวที":"ผมขอยืมถ้วยไปสลักชื่อก่อนนะครับ แล้วคืนวันเสาร์ เชิญทั้งค่ายไปรับคืนบนเวที"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:"งานนี้ไม่มีสปอนเซอร์ ไม่มีป้ายนาคา มีแค่เวทีกับคนดูครับ"},
 {n:"nar",bg:"hall",show:[],t:"คืนวันเสาร์ เวทีท่าแพ คนเต็มจนต้องนั่งขั้นบันได ครูมวยแก่จากสี่ภาคนั่งเรียงกันแถวหน้า"},
 {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:"ท่านผู้ชมครับ! ศึกชิงเจ้าสี่ภาค สิบหกจังหวัด สี่แชมป์ กับหนึ่งชื่อที่ยังไม่มีใครได้ยินบนเวที!"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:"เจ้าสี่ภาค… ค่ายศิริชัย!"},
 {n:"nar",show:ours.slice(0,3),t:"ทั้งค่ายเดินขึ้นเวทีพร้อมกัน เชือกเส้นบนถูกกดลงให้ทุกคนข้าม"},
 {n:"nar",t:"กรรมการไม่ได้เป็นคนยกถ้วยมา แชมป์ภาคอุ้มถ้วยที่ตัวเองเคยเสียไป เดินขึ้นมามอบด้วยมือของตัวเองทีละคน"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))}ยังเก็บถ้วยไว้ที่บ้านได้ แต่แชมป์ก็เดินขึ้นมายืนด้วยกัน แล้วบอกว่าครั้งหน้ามาเอาไปให้ครบนะ`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"มุมแดงมีเก้าอี้ว่างอยู่ตัวหนึ่ง กะทิวางรูปปู่ชัยใบเล็กไว้บนนั้น แล้วหันหน้าให้มองเห็นทั้งเวที":"มุมแดงมีเก้าอี้ว่างอยู่ตัวหนึ่ง ครูแดงวางรูปปู่ชัยใบเล็กไว้บนนั้น แล้วหันหน้าให้มองเห็นทั้งเวที"},
 {n:"npc",who:"พิธีกร",img:"gala_mc",t:"เชิญครูแดงพูดอะไรหน่อยครับ …สั้น ๆ ก็ได้ครับ"},
 {n:"coach",t:"…ปู่ชัย ที่นั่งดีไหม"},
 {n:"nar",show:photo,t:"ช่างภาพให้ทุกคนขยับเข้ามา ห้าคนจากค่ายเล็ก สี่แชมป์จากสี่ภาค ครูหนึ่งคน และเก้าอี้หนึ่งตัว นับหนึ่ง สอง สาม"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:"เหลืออย่างสุดท้ายครับ แผ่นเกียรติยศของสมาคม เว้นช่องตรงกลางไว้ให้ผู้จัดการประทับตราเอง"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"ดึกคืนนั้น แผ่นเกียรติยศถูกแขวนไว้ข้างป้ายไม้เก่าที่ปู่ชัยเขียนเอง ตัวอักษรบนป้ายสีซีดกว่า แต่ไม่มีใครคิดจะเปลี่ยน"},
 {n:"coach",t:"แขวนเอียงนิดหนึ่งนะ"},
 {n:"nar",show:[],t:fah?"ฟ้าขยับให้ตรง ครูแดงขยับกลับไปให้เอียงเหมือนเดิม \"แบบนี้แหละ เหมือนป้ายเก่า\"":"พอมีคนจะขยับให้ตรง ครูแดงก็โบกมือ \"แบบนี้แหละ เหมือนป้ายเก่า\""},
 {n:"nar",t:"ศึกชิงเจ้าสี่ภาค จบบริบูรณ์"},
 {n:"coach",t:"ไปนอนได้แล้ว พรุ่งนี้ตีห้าเหมือนเดิม"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`เวทีท่าแพเปิดไฟเต็มอีกครั้ง ศึกชิงเจ้าสี่ภาค ครั้งที่ ${ed} จบลงแล้ว`},
 {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:"เจ้าสี่ภาค… ยังเป็นค่ายศิริชัยครับท่านผู้ชม!"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:"แผ่นเกียรติยศใบเดิมยังมีที่ว่างครับ ผมเตรียมที่ไว้เผื่อตั้งแต่ครั้งแรกแล้ว"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"ครั้งนี้หนูไม่ตื่นเต้นเลยค่ะ! …โกหกค่ะ มือสั่นอยู่",mali:"มะลิเอาผ้าเช็ดหน้ามาสองผืนเลยรอบนี้~",rin:"ครั้งนี้ฉันคำนวณไว้ว่าเราจะชนะค่ะ …ดีใจที่คราวนี้คำนวณถูก",ploy:"ป้องกันไว้ยากกว่าไปเอามานะ …แต่พี่ชอบแบบนี้",fah:"ฟ้าบอกแล้วว่าฟ้าจะยืนตรงกลางอีก!"}[id]}]:[]),
 {n:"coach",t:"ดี …พรุ่งนี้ตีห้าเหมือนเดิม"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"เจ้าสี่ภาค · ค่ายศิริชัย"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"เจ้าสี่ภาค · ค่ายศิริชัย"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
    playScene(rcAgain(G,rgEd(G)),()=>{try{AU.startMusic("hub");}catch(e){}save();done();},{bg:"hall",look:"fight",award:aw});}});
