/* v1.91.582 (Man, 29 Dec: "do the things that happen while driving repeat? make more of them, funny and varied: caught speeding at a checkpoint and fined, a pig or a dog runs out in front of the car,
   you pay the vet, but you can take it home"): something happens on the road. One a trip, never the same twice until the list has run out. It plays inside the driving scene itself (the car stops, whoever it is
   walks in), two buttons, one answer, on we go. Small money only.
   s = who stands on the road (RT_EVA) · r = regions · bus = only on the public bus (else only in our own car) · need = who must be on board · tm = time of day · w = who speaks (nar when left out)
   o = the buttons: [label, {c money, m cheer, f tiredness, p chance of this ending, L lines}, …]; when there are several endings the first whose dice come up is played. L = [[who, text], …] or a list of such
   lists under A: the first one whose people are all on board (picked at random among those) is said. {g} = whoever sits in front */
const RT_EVS=[
{i:"police",s:"police",v:3,w:"ตำรวจทางหลวง",t:"เมื่อกี้ขับมา 118 นะครับ ป้ายข้างทางเขียน 90",o:[
 ["จ่ายค่าปรับ ฿500",{c:-500,A:[[["rin","ฉันบอกตั้งแต่ 112 แล้วค่ะ จดเวลาไว้ด้วย"]],[["fah","118 เองเหรอ! ฟ้านึกว่า 40"]],[["coach","ใบสั่งใบแรกของค่าย …เอาไปใส่กรอบ"]],[["nar","ใบสั่งใบแรกของทริป ทุกคนเงียบไปสองนาที แล้วก็ขำพร้อมกัน"]]]}],
 ["บอกว่ากำลังรีบไปชก",{p:.5,c:0,m:2,L:[["w","คนไหนนักมวยครับ …งั้นตักเตือนไว้ก่อน ขับช้า ๆ ไปถึงก็ยังทันชกครับ"]]},{c:-800,L:[["w","ผมก็รีบครับ รีบเขียน แถมข้อหาไม่คาดเข็มขัดเบาะหลังด้วย รวม 800"]]}]]},
{i:"dog",s:"dog",v:3,t:"หมาดำตัวหนึ่งวิ่งตัดหน้ารถ! เบรกทัน แต่มันตกใจจนขาเคล็ด",o:[
 ["พาไปหาหมอ ฿600",{c:-600,L:[["nar","หมอพันขาให้เรียบร้อย มันเดินตามขึ้นรถ แล้วนั่งเบาะหน้าเองเลย"]],pet:"stray"}],
 ["ฝากป้าร้านข้าวดูแล ฿200",{c:-200,L:[["nar","ป้ารับไว้ ขากลับแวะมาเยี่ยมได้ …มันได้ไก่ย่างไปแล้วหนึ่งไม้"]]}]]},
{i:"pig",s:"pig",v:3,t:"ลูกหมูกลิ้งตกจากกระบะคันหน้า ลุกขึ้นได้ก็วิ่งตัดหน้ารถเราเลย!",o:[
 ["พาไปหาหมอ ฿800",{c:-800,L:[["nar","หมอว่าแค่ถลอก ลุงเจ้าของตามมาทัน แต่หมูไม่ยอมลงจากตักเราแล้ว ลุงเลยยกให้"]],pet:"piglet"}],
 ["บีบแตรเรียกลุงคันหน้า",{m:1,L:[["nar","ลุงอุ้มหมูกลับขึ้นรถ แล้วยื่นแคบหมูถุงใหญ่มาขอบคุณ …ไม่มีใครกล้ากินต่อหน้ามัน"]]}]]},
{i:"blow",s:"police",w:"ตำรวจด่านตรวจ",t:"เป่าหน่อยครับ …ทำไมกลิ่นในรถแรงขนาดนี้",o:[
 ["เป่าเลย",{m:2,L:[["w","ศูนย์ครับ …แต่ผมน้ำตาไหลแล้ว นี่กลิ่นอะไร"],["nar","น้ำมันมวยหกทั้งขวดตั้งแต่ปั๊มที่แล้ว ไม่มีใครได้กลิ่นเลย เพราะชินกันหมด"]]}],
 ["เปิดกระเป๋าให้ดู",{m:2,L:[["w","นวมสิบสี่คู่ ยังไม่ได้ซัก …ไปได้เลยครับ ไปเร็ว ๆ เลยครับ"]]}]]},
{i:"cows",s:"cows",r:["isan","central","north"],t:"วัวทั้งฝูงเดินข้ามถนน ตัวสุดท้ายหยุดกลางเลน แล้วนั่งลง",o:[
 ["นั่งรอมัน",{m:2,A:[[["ploy","ไม่รีบหรอก ถนนนี้มันมาก่อนเรา"]],[["mali","มันเคี้ยวเอื้องอยู่ค่ะ~ เหมือนฟ้าตอนกินข้าวเลย"]],[["nar","สิบนาทีผ่านไป มันลุก ทุกคนปรบมือให้"]]]}],
 ["บีบแตร",{f:1,A:[[["rin","มันนอนลงเลยค่ะ บีบแตรหนึ่งที เพิ่มเวลารอสิบสี่นาที"]],[["nar","วัวหันมามอง แล้วนอนลงเลย คราวนี้ทั้งฝูง"]]]}]]},
{i:"flat",s:"flat",t:"ปัง! ยางหลังแบน ส่วนแม่แรง…ลืมไว้ที่ค่าย",o:[
 ["ช่วยกันยกรถเอง",{f:2,m:3,A:[[["fah","แม่แรงอะไร ฟ้ายกเอง! …ช่วยหน่อยก็ได้"]],[["ploy","นับถึงสามแล้วยก …สาม"]],[["nar","ยกขึ้นจริง รถคันที่ผ่านไปแล้วถอยกลับมาถ่ายคลิป"]]]}],
 ["เรียกช่าง ฿400",{c:-400,L:[["nar","ช่างมาถึงในสองนาที เพราะอู่อยู่ตรงข้ามถนน"]]}]]},
{i:"parade",s:"parade",t:"แผนที่ในมือถือพาเข้าซอยลัด แล้วเราก็มาอยู่กลางขบวนแห่นาค",o:[
 ["ลงไปรำด้วย",{m:4,f:1,A:[[["mali","มะลิรำนำขบวนถึงโบสถ์เลยค่ะ~ เจ้าภาพให้ข้าวห่อมาด้วย"]],[["nar","เจ้าภาพนึกว่าเราเป็นญาติฝั่งแม่ ได้ข้าวห่อครบทุกคน"]]]}],
 ["ขับตามขบวนช้า ๆ",{m:2,L:[["nar","ตามไปสองกิโล คนในขบวนโบกมือให้ตลอดทาง นึกว่าเราเป็นรถเครื่องเสียง"]]}]]},
{i:"durian",s:"granny",r:["south","central"],w:"ยายข้างทาง",t:"ขอติดรถไปตลาดหน่อยลูก ยายมีทุเรียนนิดเดียวเอง เจ็ดลูก",o:[
 ["เชิญเลยยาย",{m:2,A:[[["rin","ค่ากลิ่นสูงสุดเท่าที่ฉันเคยวัดค่ะ"]],[["kati","หนูหายใจทางปากอยู่ค่ะ …รสชาติก็มาทางปากด้วย"]],[["nar","ยายลงไปแล้ว แต่กลิ่นยังนั่งต่อ"]]]}],
 ["เอาทุเรียนไว้บนหลังคา",{m:1,L:[["nar","ยายสบาย ทุเรียนสบาย คนขับคันหลังไม่ค่อยสบาย"]]}]]},
{i:"monkey",s:"monkey",r:["central"],t:"ลิงกระโดดขึ้นฝากระโปรง ถอดที่ปัดน้ำฝนไปถือเหมือนดาบ",o:[
 ["เอากล้วยแลก ฿40",{c:-40,m:2,A:[[["rin","คืนที่ปัดแล้วค่ะ …แว่นฉันล่ะคะ"]],[["nar","มันคืนที่ปัดน้ำฝนให้ แล้วหยิบหมวกครูแดงไปแทน"]]]}],
 ["ซื้อที่ปัดใหม่ ฿250",{c:-250,m:1,L:[["nar","ลิงโบกที่ปัดน้ำฝนส่งเราจนลับสายตา"]]}]]},
{i:"elephant",s:"elephant",r:["north"],t:"ช้างเดินสวนมา หยุดข้างรถ แล้วยื่นงวงเข้ามาทางหน้าต่าง",o:[
 ["ซื้ออ้อยให้ ฿60",{c:-60,m:3,A:[[["mali","มันจับมือมะลิด้วยค่ะ~ งวงนุ่มมาก!"]],[["kati","หนูได้จับมือกับช้างแล้ว! …มือหนูเปียกหมดเลยค่ะ"]],[["nar","ช้างกินอ้อยเสร็จ เป่าลมใส่ผมทุกคนฟรีหนึ่งรอบ"]]]}],
 ["ปิดหน้าต่าง",{L:[["nar","ช้างยืนมองผ่านกระจก ไม่มีใครในรถกล้ากินขนมอีกเลย"]]}]]},
{i:"merit",s:"merit",w:"กรรมการกองผ้าป่า",t:"แวะทำบุญก่อนครับ! ทำบุญแล้วหมัดหนักขึ้น ผมรับรอง",o:[
 ["ร่วมทำบุญ ฿100",{c:-100,m:3,A:[[["coach","หมัดหนักขึ้นไหมไม่รู้ แต่ใจเบาขึ้น"]],[["nar","ได้สายสิญจน์มาผูกพวงมาลัยรถ โค้งไหนก็ไม่กลัวแล้ว"]]]}],
 ["ยกมือไหว้ ขอผ่าน",{m:1,L:[["nar","กรรมการไหว้ตอบ แล้วอวยพรเราผ่านลำโพงดังไปสามกิโล"]]}]]},
{i:"karaoke",s:"party",t:"รถทัวร์คันข้าง ๆ เปิดคาราโอเกะใส่เรา ไฟดิสโก้หมุนเต็มกระจก",o:[
 ["เปิดเพลงสู้!",{m:3,A:[[["fah","ร้องให้แพ้ไปเลย! …เอ๊ะ เพลงนี้ฟ้าร้องไม่เป็น"]],[["mali","ลุงคันโน้นปรบมือให้มะลิด้วยค่ะ~"]],[["nar","ร้องสู้กันสามเพลง ไม่มีใครแพ้ เพราะไม่มีใครตรงคีย์"]]]}],
 ["ปิดหน้าต่าง แล้วโยกตาม",{m:2,L:[["nar","ไม่มีใครยอมรับว่าโยก แต่รถทั้งคันส่ายอยู่"]]}]]},
{i:"left",s:"moto",need:["coach"],t:"ออกจากปั๊มมาสิบสองกิโล ในรถเงียบผิดปกติ …ครูแดงไม่อยู่!",o:[
 ["กลับรถไปรับ ฿120",{c:-120,m:2,L:[["coach","ข้าเข้าห้องน้ำแค่สามนาที! …กาแฟเย็นละลายหมดแล้ว"]]}],
 ["โทรหาครู",{m:3,L:[["coach","ไม่ต้องกลับ ข้านั่งมอเตอร์ไซค์แซงพวกเอ็งไปแล้ว รออยู่ปั๊มหน้า"]]}]]},
{i:"camera",s:"camera",t:"แชะ! กล้องจับความเร็วถ่ายติดทั้งคัน …ทุกคนยิ้มพอดี",o:[
 ["จ่ายออนไลน์เลย ฿500",{c:-500,m:2,A:[[["kati","ขอไฟล์ภาพได้ไหมคะ หนูอยากอัดใส่กรอบ"]],[["nar","รูปหมู่ที่ดีที่สุดของค่าย ราคาห้าร้อยบาท"]]]}],
 ["แวะโรงพัก ขอดูรูปก่อน ฿500",{c:-500,m:4,f:1,L:[["nar","ตำรวจพิมพ์ให้สองใบ ใบสั่งหนึ่งใบ กับรูปหมู่อีกหนึ่งใบ"]]}]]},
{i:"fan",s:"fan",w:"เด็กปั๊ม",t:"พี่! ค่ายที่ชกในคลิปใช่ไหม! ผมดูไปเก้าร้อยรอบแล้ว!",o:[
 ["ถ่ายรูปหมู่ด้วยกัน",{m:3,A:[[["ploy","…ฉันหลับตา ถ่ายใหม่"]],[["nar","ถ่ายไปสิบสองรูป ครูแดงหลับตาทุกรูป"]]]}],
 ["เซ็นชื่อบนหมวกให้",{c:80,m:2,L:[["w","ผมไม่ถอดหมวกอีกเลย! เอาส่วนลดไปครับพี่ 80 บาท!"]]}]]},
{i:"khaolam",s:"seller",w:"ลุงขายข้าวหลาม",t:"สามกระบอกร้อย! กระบอกที่สี่ ลุงแถมเป็นเรื่องเล่า",o:[
 ["ซื้อเลย ฿100",{c:-100,m:3,L:[["nar","เรื่องเล่าของลุงยาวกว่าไฟแดง คันหลังบีบแตรกันทั้งแถว"]]}],
 ["ขอแค่เรื่องเล่า",{m:1,L:[["w","…แล้วเสือก็หันมา! อยากรู้ตอนจบ สามกระบอกร้อย"]]}]]},
{i:"shrine",s:"shrine",tm:"night",t:"ทางลัดผ่านศาลเก่า ป้ายไม้เขียนว่า บีบแตรสามทีก่อนผ่าน",o:[
 ["บีบแตรสามที",{m:1,A:[[["fah","มีแตรบีบตอบมาหนึ่งที! …ใครจับมือฟ้าอยู่!"]],[["nar","ปี๊น ปี๊น ปี๊น …แล้วมีเสียงแตรตอบกลับมาหนึ่งที ทั้งที่ไม่มีรถคันอื่น"]]]}],
 ["รีบขับผ่าน",{f:1,L:[["nar","เครื่องดับหน้าศาลพอดี ทุกคนลงไปไหว้พร้อมกันโดยไม่ต้องนัด"]]}]]},
{i:"chicken",s:"rooster",t:"ไก่ตัวหนึ่งเดินข้ามถนน ช้ามาก เหมือนมีนัด",o:[
 ["รอให้ข้ามเสร็จ",{m:2,A:[[["fah","ทำไมไก่ต้องข้ามถนนด้วย"],["rin","ร้านไก่ย่างอยู่ฝั่งนี้ค่ะ"]],[["kati","มันเดินเท่มากเลยค่ะ เหมือนกำลังขึ้นเวที"]],[["nar","ถึงอีกฝั่ง มันหันมาขันหนึ่งที เหมือนบอกว่าไปได้"]]]}],
 ["ลงไปอุ้มข้าม",{m:1,L:[["nar","วางให้อีกฝั่งเรียบร้อย มันเดินกลับมาที่เดิม"]]}]]},
{i:"lost",s:"view",need:["kati"],t:"กะทิถือแผนที่กลับหัว เราเลยมาโผล่ที่หน้าผาซึ่งไม่มีในแผนที่",o:[
 ["จอดดูวิว",{m:4,L:[["kati","หลงแบบนี้ หนูขอหลงอีกได้ไหมคะ"]]}],
 ["กลับรถเลย ฿90",{c:-90,L:[["nar","กลับรถแล้ว แต่ทุกคนหันมองข้างหลังจนคอเคล็ด"]]}]]},
{i:"band",s:"party",r:["isan"],w:"นักร้องรถแห่",t:"ขอทางหน่อยจ้า! …อ้าว นักมวย! ลงมาเต้นก่อนสิ!",o:[
 ["ลงไปเต้น",{m:4,f:2,A:[[["fah","ฟ้าเต้นชนะทั้งหมู่บ้าน! …ขาสั่นแล้ว"]],[["nar","เต้นไปสามเพลง ได้น้ำแดงคนละขวด กับเพื่อนใหม่ทั้งหมู่บ้าน"]]]}],
 ["ขอแซงหน่อย",{m:1,L:[["w","คันหลังเขาอยากแซงจ้า ปรบมือส่งเขาหน่อย!"],["nar","ทั้งหมู่บ้านปรบมือส่งเราจนพ้นโค้ง"]]}]]},
{i:"honest",s:"stall",t:"เพิงขายส้มไม่มีคนขาย มีแค่กระป๋องใส่เงิน กับกระดาษเขียนว่า เชื่อใจนะ",o:[
 ["หยอด ฿60 ตามราคา",{c:-60,m:2,A:[[["ploy","ลายมือคนเขียนสวยดี …ใจก็คงสวย"]],[["nar","ส้มหวานกว่าร้านในเมืองทุกร้าน"]]]}],
 ["หยอดเกินให้นิด ฿100",{c:-100,m:3,L:[["nar","ใต้กระป๋องมีกระดาษอีกแผ่น เขียนว่า ขอบคุณนะ รู้อยู่แล้วว่าคุณใจดี"]]}]]},
{i:"sea",s:"police",r:["south"],t:"ป้าย ห้ามจอดดูวิว ปักอยู่ตรงจุดที่วิวสวยที่สุดพอดี",o:[
 ["จอดแป๊บเดียว",{p:.6,m:4,L:[["sp:ตำรวจทางหลวง","ผมก็จอดดูอยู่เหมือนกันครับ …ดูอีกห้านาที แล้วไปพร้อมกัน"]]},{c:-400,m:2,L:[["sp:ตำรวจทางหลวง","วิวฟรีครับ ที่จอดสี่ร้อย"]]}],
 ["ขับให้ช้าที่สุด",{m:3,L:[["nar","ขับสิบสองกิโลต่อชั่วโมง โดนคุณตาปั่นจักรยานแซงไปสองรอบ"]]}]]},
{i:"train",s:"train",t:"ทางรถไฟวิ่งขนานถนน เด็ก ๆ บนรถไฟโบกมือท้าแข่ง",o:[
 ["แข่ง!",{m:3,A:[[["fah","เร็วอีก! …ไฟแดง! ขี้โกง! รถไฟไม่มีไฟแดง!"]],[["nar","แพ้ขาดลอย รถไฟไม่ต้องติดไฟแดง"]]]}],
 ["โบกมือกลับ",{m:2,L:[["nar","โบกกันจนรถไฟเลี้ยวลับไป แขนล้ากว่าซ้อมชกอีก"]]}]]},
{i:"bmovie",bus:1,s:"none",t:"หนังบนรถทัวร์กำลังจะเฉลยคนร้าย คนขับปิดจอเพราะถึงจุดพักพอดี",o:[
 ["ขอดูต่ออีกห้านาที",{m:3,L:[["nar","คนขับยอมเปิดให้ คนร้ายคือพระเอก ทั้งคันร้องเฮ้ยพร้อมกัน"]]}],
 ["ถามคนข้าง ๆ",{m:2,A:[[["rin","คนสวนค่ะ ฉันรู้ตั้งแต่นาทีที่สี่"]],[["nar","ป้าเบาะข้างเฉลยให้ แถมเฉลยอีกสามเรื่องที่ยังไม่ได้ดู"]]]}]]},
{i:"bsleep",bus:1,s:"none",t:"ลุงเบาะข้างหลับพิงไหล่นักมวยเรา ไม่มีใครกล้าขยับ",o:[
 ["ปล่อยให้ลุงหลับ",{m:2,L:[["nar","ลุงตื่นมาชมว่าไหล่แน่นดี นอนสบายกว่าหมอนที่บ้าน"]]}],
 ["สอดหมอนให้",{m:2,L:[["nar","ลุงละเมอว่า ขอบใจนะแม่ แล้วกอดหมอนไปจนถึงปลายทาง"]]}]]},
{i:"bnoodle",bus:1,s:"none",t:"รถทัวร์จอดสิบนาที ก๋วยเตี๋ยวเพิ่งมา ควันยังพุ่งอยู่เลย",o:[
 ["กินให้ทัน!",{m:3,L:[["nar","เก้านาทีห้าสิบวินาที หมดทุกชาม คนขับนับถอยหลังให้ด้วย"]]}],
 ["ใส่ถุงขึ้นรถ",{m:2,L:[["nar","กลิ่นทำเอาทั้งคันหิว คนขับเลยจอดให้อีกสิบนาที"]]}]]},
{i:"bsnore",bus:1,s:"none",need:["coach"],t:"ครูแดงกรนดังจนคนทั้งรถทัวร์หันมามอง",o:[
 ["ปลุกครู",{m:2,L:[["coach","ใครกรน! …ข้าหลับอยู่ ข้าจะรู้ได้ไง"]]}],
 ["ทำเป็นไม่รู้จัก",{m:3,L:[["nar","แต่เสื้อที่ครูใส่เขียนตัวใหญ่ว่า ค่ายศิริชัย เหมือนเราทุกคน"]]}]]}];
/* ---------- who stands on the road: small people and things in the same blocks as the driving scene (units of RS) ---------- */
function rtMan(F,x,y,o,t){const ol="#120c1c",b=o.wave?Math.sin(t/130)>0?-2:0:0,sk=o.sk||"#ffd9b5";F.shadow(x+6,y,8,1.6);
  F.box(x+2,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+7,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+1,y-18,10.5,11,o.sh||"#c8b48a",ol,o.sh2);if(o.belt)F(x+1,y-9,10.5,1.5,o.belt);
  if(o.vest){F(x+1,y-18,3,11,o.vest);F(x+8.500,y-18,3,11,o.vest);F(x+1,y-13,10.5,1.2,"#f4f4e8");}
  F.box(x+1.5,y-28,9.5,10,sk,ol);F(x+3.5,y-24,1.5,2.500,ol);F(x+7.500,y-24,1.5,2.500,ol);F(x+5,y-20.5,2.500,.8,"#b8605a");
  if(o.hat){F.box(x+.5,y-30.5,11.5,3.5,o.hat,ol);F(x-1,y-27.500,14.5,1.2,o.brim||ol);}else{F.box(x+1,y-30,10.5,4,o.hr||"#2b1a2e",ol);F(x+1,y-26,1.5,3,o.hr||"#2b1a2e");}
  const ax=o.left?x-3.5:x+11.5;F.box(ax,y-17+b,3.5,8,o.sh||"#c8b48a",ol);F.box(ax,y-10+b,3.5,2.500,sk,ol);if(o.hold)o.hold(ax+1.7,y-10+b);}
const rtSpr=(F,k,x,y,s,fl)=>{const q=rtI(k),R=RTi[k];if(!q||!R)return;const c=F.ctx,w=q.width*s,h=q.height*s;c.save();c.imageSmoothingEnabled=false;c.translate(x*RS,y*RS);if(fl)c.scale(-1,1);c.drawImage(q,-w/2,-h,w,h);c.restore();};
const rtPet=(F,k,x,y,h,fl,t,a)=>typeof petDraw==="function"&&petDraw(F.ctx,k,x*RS,y*RS,h*RS,fl,t,a);
const RT_EVA={
 police(F,e,t,dk){const X=212-Math.max(0,1-e/420)*0,bl=Math.floor(t/160)%2;for(const [a,b] of [[196,172],[246,158]]){F.shadow(a,b,5,1);for(let i=0;i<5;i++)F(a-4+i*.8,b-2-i*2,8-i*1.6,2,i%2?"#fff":dk("#ff7a2a"));}
  F.box(256,136,46,18,dk("#e9edf5"),"#120c1c");F.box(265,126,26,11,dk("#e9edf5"),"#120c1c");F(267,128,10,8,dk("#7fa6c8"));F(279,128,10,8,dk("#7fa6c8"));F(256,143,46,4,dk("#7a2440"));F(272,122,6,4,bl?"#ff3b4e":"#5a1420");F(278,122,6,4,bl?"#1b2a66":"#4a8aff");F.glow(278,122,24,bl?"rgba(255,60,80,.4)":"rgba(80,140,255,.4)");for(const w of [264,293]){F.disc(w,155,4,"#120c1c");F.disc(w,155,2,"#9aa0aa");}
  rtMan(F,X,170,{sh:dk("#a98f63"),pt:dk("#4a3b2a"),belt:"#2b1a12",hat:dk("#4a3b2a"),vest:"#d8f23a",left:1,wave:1,hold:(a,b)=>{F(a-1.2,b-12,2.4,11,"#ff3b4e");F.glow(a,b-8,9,"rgba(255,70,80,.55)");}},t);},
 dog(F,e,t){const u=Math.min(1,e/620),x=336-u*(336-214);rtPet(F,"stray",x,172,32,-1,t,u<1?"run":e<2400?"sulk":"idle");if(u<1)for(let i=0;i<4;i++)F(x+14+i*6,166-(i%2)*2,4,2.500,"rgba(235,220,190,.7)");},
 pig(F,e,t,dk){F.box(268,138,36,14,dk("#c23a4a"),"#120c1c");F.box(290,128,16,11,dk("#c23a4a"),"#120c1c");F(293,130,9,7,dk("#bfe6ff"));F(268,136,22,2,dk("#7a5a3a"));for(const w of [276,298]){F.disc(w,153,3.6,"#120c1c");F.disc(w,153,1.6,"#9aa0aa");}
  const u=Math.min(1,e/760),x=272-u*56,y=u<.45?146-Math.sin(u/.45*3.14)*22+u/.45*24:170;rtPet(F,"piglet",x,y+2,27,-1,t,u<1?"run":e<2300?"sulk":"idle");},
 cows(F,e,t){const u=Math.min(1,e/900);for(const [a,b,s] of [[272,152,1.15],[240,156,1.25]])rtSpr(F,"ev_cow",a+(1-u)*70,b,RS*s);rtSpr(F,"ev_cow",212+(1-u)*70,174+(e>1300?4:0),RS*1.6);},
 flat(F,e,t,dk){for(let i=0;i<3;i++)F.disc(108-i*5,166-((t/60+i*6)%14),1.8+i*.6,"rgba(230,225,215,.55)");F.box(206,160,14,8,dk("#3a3f55"),"#120c1c",dk("#6a7090"));F(209,157,8,3,dk("#6a7090"));F.disc(236,164,7,"#120c1c");F.disc(236,164,3.4,"#9aa0aa");},
 parade(F,e,t,dk){const u=Math.min(1,e/800),d=(1-u)*90,b=Math.abs(Math.sin(t/200))*2,q=rtI("cr_elephant"),k=2.9,top=168-(q?q.height*k:40)+7;rtSpr(F,"cr_elephant",262+d,168,RS*k,1);F.box(253+d,top,24,5,dk("#d9a21b"),"#120c1c");rtMan(F,259+d,top+1,{sh:"#fff",pt:"#fff",hat:"#ffd34d"},t);
  for(let i=0;i<3;i++)rtMan(F,186+i*16+d*.6,173-(i%2)*4-(i%2?b:2-b),{sh:dk(["#e8558f","#2f8a4f","#4a7de0"][i]),pt:dk("#5a3a7a"),wave:1,left:i%2},t+i*140);},
 granny(F,e,t,dk){rtMan(F,206,170,{sh:dk("#c87ab0"),pt:dk("#6a4a8a"),hr:"#d8d4e0",wave:1,left:1},t);for(let i=0;i<4;i++){const a=228+i*11,b=170-(i===1||i===2?0:1);F.ell(a,b-6,5.5,6.5,"#120c1c");F.ell(a,b-6,4.8,5.8,dk("#a7b83a"));for(let k=0;k<6;k++)F(a-3+k%3*2.6,b-9+Math.floor(k/3)*4,1,1.4,dk("#6a7a1c"));F(a-.6,b-14,1.4,3,"#6a4a2a");}for(let i=0;i<3;i++)F(236+i*9+Math.sin(t/300+i)*2,150-((t/50+i*9)%20),2,2,"rgba(190,220,80,.6)");},
 monkey(F,e,t){const u=Math.min(1,e/420),x=236-u*70,y=168-Math.sin(u*3.14)*40-(u>=1?25:u*25);rtSpr(F,"cr_monkey",x,y,RS*1.05,1);if(u>=1){const a=Math.sin(t/120)*3;F(x+7,y-22+a,1.6,14,"#120c1c");F(x+6.2,y-24+a,3,5,"#8a90a0");}},
 elephant(F,e){const u=Math.min(1,e/900);rtSpr(F,"cr_elephant",222+(1-u)*110,174,RS*3.4,1);},
 merit(F,e,t,dk){for(const x of [200,292]){F(x,118,2,52,dk("#6a4a2a"));}F.box(202,118,90,13,dk("#f2b134"),"#120c1c");F.text("ผ้าป่าสามัคคี",247,125,8,"#7a1c2c");for(let i=0;i<7;i++){F(206+i*12.500,131,6,7-(i%2)*2,["#e23b4e","#fff","#4a7de0"][i%3]);}rtMan(F,214,171,{sh:"#fff",pt:dk("#3a3350"),wave:1,left:1},t);
  F(252,152,2,18,"#6a4a2a");for(let i=0;i<9;i++)F(246+i%3*5,140+Math.floor(i/3)*5,4,3,i%2?"#7fc46a":"#5fa0d8");F.box(243,168,20,3,dk("#d9a21b"),"#120c1c");},
 party(F,e,t,dk){const u=Math.min(1,e/600),d=(1-u)*120,c=["#ff5a8a","#ffd34d","#5ad0ff","#8aff9a"];F.box(206+d,124,100,34,dk("#6a3ab0"),"#120c1c");for(let i=0;i<7;i++){F(211+i*13+d,128,10,10,c[(Math.floor(t/180)+i)%4]);}F(206+d,142,100,3,"#ffd34d");for(const w of [222,288]){F.disc(w+d,159,5,"#120c1c");F.disc(w+d,159,2.4,"#9aa0aa");}for(let i=0;i<3;i++)F.glow(224+i*30+d,132,16,`rgba(255,${120+i*50},220,.35)`);
  for(let i=0;i<4;i++){const a=222+i*22+d,b=112-((t/22+i*17)%30);F(a,b,3,2.500,c[i]);F(a+2.200,b-6,1,7,c[i]);}},
 moto(F,e,t,dk){const S=ROAD.st,V=S&&S.ev;if(!V||V.ask){/* an empty seat: all anybody sees is three dots over the car */const b=Math.sin(t/300);F(137,107+b,30,17,"#120c1c");F(135,109+b,34,13,"#120c1c");F(141,124+b,6,4,"#120c1c");F(137,109+b,30,13,"#fff");F(139,108+b,26,15,"#fff");F(142,122+b,4,4,"#fff");for(let i=0;i<3;i++)if((t/350)%4>i)F(143+i*7,114+b,3.2,3.2,"#2b1a3a");return;}
  if(V.pick!==1)return;const x=Math.max(196,320-(performance.now()-V.at)/9),b=Math.sin(t/60)*.6;F.shadow(x+18,172,20,1.8);for(const w of [6,32]){F.disc(x+w,166,5.5,"#120c1c");F.disc(x+w,166,2.400,"#9aa0aa");}F.box(x+5,156+b,28,6,dk("#e23b4e"),"#120c1c");rtMan(F,x+19,159+b,{sh:dk("#c8283c"),pt:"#1f1f24",hr:"#c9ced8",sk:dk("#b97d55"),wave:1},t);rtMan(F,x+6,160+b,{sh:dk("#ff8a2a"),hat:dk("#ff8a2a"),pt:"#3a3350",left:1},0);F(x+1,150+b,2,9,"#5a527a");},
 camera(F,e,t,dk){F(232,96,3,74,dk("#7a7f90"));F.box(222,86,22,13,dk("#2f3548"),"#120c1c",dk("#6a7090"));F.disc(228,92.500,3.6,"#0d0818");F.disc(228,92.500,1.8,"#5ad0ff");if(e<260){F(0,0,RW,RH,`rgba(255,255,255,${(1-e/260)*.9})`);}F(239,88,2.500,2.500,Math.floor(t/400)%2?"#ff3b4e":"#5a1420");},
 fan(F,e,t,dk){F.box(246,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(249,132,14,9,"#1a2a1a");F(251,134,10,2,"#7aff9a");F.box(272,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(275,132,14,9,"#1a2a1a");rtMan(F,212,171-(Math.sin(t/110)>0?3:0),{sh:dk("#ffd34d"),pt:dk("#2c5fb3"),hat:dk("#e23b4e"),wave:1,left:1},t);},
 seller(F,e,t,dk){rtMan(F,212,171,{sh:dk("#7fae4a"),pt:"#3a3350",hat:dk("#e6c288"),brim:dk("#c9a05a"),wave:1,left:1},t);F.box(232,158,42,4,dk("#8a5a34"),"#120c1c");F(235,162,2.500,9,"#5a3a20");F(268,162,2.500,9,"#5a3a20");for(let i=0;i<8;i++)F.box(234+i*4.8,143,3.6,15,dk(i%2?"#d8c06a":"#b89a48"),"#120c1c");for(let i=0;i<3;i++)F.disc(244+i*8,140-((t/45+i*8)%16),1.6,"rgba(240,240,240,.5)");},
 shrine(F,e,t,dk){F(230,142,3,28,"#6a4a3a");F(248,142,3,28,"#6a4a3a");F.box(222,136,37,6,dk("#a8283c"),"#120c1c");F.box(228,120,25,16,dk("#d9a21b"),"#120c1c");for(let i=0;i<5;i++)F(224+i*3.4,120-i*3,33-i*6.800,3,dk(i%2?"#2f8a4f":"#e8892a"));F(237,125,7,11,"#1a0c14");F.glow(240,130,20,"rgba(255,150,60,.5)");for(const x of [226,254]){F(x,130,1.4,6,"#ff7a5a");F(x,129,1.4,1.4,Math.floor(t/200)%2?"#ffe08a":"#ff5a2a");}for(let i=0;i<3;i++)F(214+i*5+Math.sin(t/400+i*2)*4,150-i*7,9,9,`rgba(200,240,230,${.10+.05*Math.sin(t/300+i)})`);},
 rooster(F,e){const u=Math.min(1,e/3800);rtSpr(F,"cr_rooster",250-u*38,152+u*20-(Math.floor(e/220)%2)*1.500,RS*1.2,1);},
 view(F,e,t){for(let i=0;i<6;i++){const a=206+i*18+Math.sin(t/900+i)*5,b=96+Math.sin(i*2.1)*14;F(a,b,3,1,"#fff");F(a+3,b-1,2,1,"#fff");F(a-2,b-1,2,1,"#fff");}F(200,150,3,20,"#8a5a34");F(296,150,3,20,"#8a5a34");F(200,154,99,2.500,"#a9744a");F(200,162,99,2.500,"#a9744a");},
 stall(F,e,t,dk){F(206,130,3,40,"#6a4a2a");F(272,130,3,40,"#6a4a2a");for(let i=0;i<6;i++)F(200+i*13.500,124,13.500,8,i%2?"#fff":dk("#ff8a2a"));F.box(206,152,69,6,dk("#a9744a"),"#120c1c");for(let i=0;i<9;i++){F.disc(213+i*6.200,149-(i%2)*2.500,3.4,"#120c1c");F.disc(213+i*6.200,149-(i%2)*2.500,2.8,dk("#ff9a2a"));}F.box(262,141,9,10,dk("#c0c6d6"),"#120c1c");F(263,144,7,3,"#e23b4e");F.box(222,134,34,10,"#fff8e0","#120c1c");F.text("เชื่อใจนะ",239,139.500,6,"#7a3a1c");},
 train(F,e,t,dk){const d=((t/9)%420)-60;F(0,129,RW,1.500,"#6a6458");for(let i=0;i<4;i++){const x=RW+30-d-(-i*58);F.box(x,110,54,17,dk(i?"#4a7de0":"#e2a020"),"#120c1c");F(x,120,54,2.500,"#fff");for(let k=0;k<4;k++){F(x+5+k*12,113,8,6,dk("#dff2ff"));F(x+7+k*12,114-(Math.sin(t/120+k+i)>0?2:0),3,3,"#ffd9b5");}}},
 none(){}};
RTi.ev_cow=[26,17,x=>{RTb(x,"#f1e6d6",[5,4,16,8],[3,5,3,6]);RTb(x,"#b5622e",[8,4,5,4],[15,6,5,5],[5,9,3,3]);RTb(x,"#d9c9b4",[5,11,16,1]);RTb(x,"#f1e6d6",[6,12,2,4],[9,12,2,4],[16,12,2,4],[19,12,2,4]);RTb(x,"#3a2418",[6,15,2,1],[9,15,2,1],[16,15,2,1],[19,15,2,1]);RTb(x,"#f1e6d6",[1,2,6,6]);RTb(x,"#e8a0a0",[0,6,4,3]);RTb(x,"#1a1026",[3,4,1,1],[1,7,1,1]);RTb(x,"#d8c08a",[2,0,1,2],[6,0,1,2]);RTb(x,"#b5622e",[7,3,2,2]);RTb(x,"#b5622e",[21,4,1,6],[21,10,2,2]);}];
/* ---------- the event itself ---------- */
const rtEvMin=o=>Math.min(...o.slice(1).map(x=>-(x.c||0)));/* v1.91.583 (play-test): a camp with no money must always have an answer it can afford */
function rtEvPick(S){const R=G&&G.region,on=new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[])]),said=R?(R.evSaid=R.evSaid||[]):[],bus=S.plan.car==="none",r=S.plan.D.r;
  const has=k=>typeof hasPet==="function"&&G&&hasPet(G,k),ok=RT_EVS.filter(e=>!!e.bus===bus&&(!e.r||e.r.includes(r))&&(!e.need||e.need.every(x=>on.has(x)))&&(!e.tm||S.end===e.tm)&&!(e.i==="dog"&&has("stray"))&&!(e.i==="pig"&&has("piglet"))&&(!G||S.demo||e.o.some(o=>rtEvMin(o)<=G.cash)));
  if(!ok.length)return null;let L=ok.filter(e=>!said.includes(e.i));if(!L.length){if(R)R.evSaid=said.filter(i=>!ok.some(e=>e.i===i));L=ok;}
  const w=e=>(e.v||1)+(e.r?1:0);let n=Math.random()*L.reduce((a,e)=>a+w(e),0),e=L[0];for(const q of L){n-=w(q);if(n<=0){e=q;break;}}if(R)(R.evSaid=R.evSaid||[]).push(e.i);return e.i;}
const rtEvCrew=S=>new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[]),"nar","w"]);
Object.assign(ROAD,{
 rtEvent(i){const S=this.st,m=S.marks[i],E=RT_EVS.find(e=>e.i===m.ev);if(!E||!document.querySelector("#roadtrip .rtw")){this.rtOn(i);return;}S.hold=1;S.f=m.i/S.road.N;S.fv=0;RMK.sfx("rgbrake");RAMB.low(.3);buzz&&buzz(24);
  S.ev={E,i,t0:performance.now(),q:[{n:E.w?"w":"nar",t:E.t}],k:0,ask:1,frz:performance.now()-S.t0};const c=document.querySelector("#roadtrip .rtscn");if(c&&!RMK.calm())mcAnim(c,[{translate:"0 0"},{translate:"9px 2px",offset:.2},{translate:"-5px -1px",offset:.5},{translate:"2px 0",offset:.8},{translate:"0 0"}],{duration:300,easing:"steps(6)"});
  /* v1.91.587: once the answer is given, a tap on the picture moves on too, not only on the text box */
  if(c)c.onclick=e=>{const V=this.st&&this.st.ev;if(!V||V.ask&&V.k===V.q.length-1/* v1.91.591: only while the question itself is up; "take it to the vet" has a line before the naming question and that line ignored the tap */||e.target.closest("[data-rd]"))return;e.stopPropagation();this.next();};
  document.getElementById("roadtrip").classList.add("rtevon");this.rtEvSay();},
 rtEvSay(){const S=this.st,V=S.ev,l=V.q[V.k],e=document.querySelector("#roadtrip .rtsay");if(!e||!l)return;const sp=l.n.startsWith("sp:"),npc=l.n==="w"||sp,who=l.n!=="nar"&&!npc,nm=npc?(sp?l.n.slice(3):V.E.w||""):who?rtNm(l.n):"",im=l.n==="coach"?faceSrc("coach","happy"):who?faceSrc(l.n,l.f||"happy","casual"):"";
  const last=V.k===V.q.length-1,O=last&&V.ask?V.opt||V.E.o.map(o=>o[0]):null;e.classList.toggle("nar",!who&&!npc);e.classList.toggle("npc",npc);e.classList.toggle("evq",!!O);
  e.innerHTML=(who?`<img src="${im}" alt=""><div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:npc?`<div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:`<p>${esc(l.t)}</p>`)+(O?`<div class="rtevo">${O.map((t,j)=>`<button class="btn${j?"":" primary"}" data-rd="ev" data-v="${j}">${esc(t)}</button>`).join("")}</div>`:`<i class="rtnx">▸</i>`);
  mcAnim(e.firstElementChild,[{transform:"translateY(8px)",opacity:0},{transform:"none",opacity:1}],{duration:130,easing:"steps(4)"});if(O&&!RMK.calm())[...e.querySelectorAll(".rtevo .btn")].forEach((b,j)=>mcAnim(b,[{transform:"scale(.7)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.7},{transform:"none"}],{duration:190,delay:120+j*70,easing:"steps(6)",fill:"backwards"}));if(who||npc)RMK.sfx("tick");},
 rtEvGo(j){const S=this.st,V=S&&S.ev;if(!V||!V.ask)return;const on=rtEvCrew(S);RMK.sfx("ui");
  if(V.pet){const k=V.pet,nm=PET_NAMES[k]||[];V.ask=0;V.opt=null;if(j<nm.length){if(G&&!S.demo){adoptPet(G,k,nm[j],S.front||S.riders[0]);save();}V.q=[{n:"nar",t:RT_EVPET[k].yes.replace("{p}",nm[j])},...(on.has("coach")?[{n:"coach",t:RT_EVPET[k].coach}]:[])];RMK.sfx("level");}else V.q=[{n:"nar",t:RT_EVPET[k].no}];V.pet=null;V.k=0;this.rtEvSay();return;}
  const o=V.E.o[j];if(!o)return;V.pick=j;V.at=performance.now();const can=x=>!G||S.demo||(x.c||0)>=0||G.cash>=-x.c,P=o.slice(1).filter(can),X=P.find(x=>x.p==null||Math.random()<x.p)||P[P.length-1]||o[o.length-1],c=X.c||0;
  if(c<0&&G&&!S.demo&&G.cash<-c){toast("เงินไม่พอ");return;}V.ask=0;if(G&&!S.demo){if(c){G.cash+=c;S.cash=G.cash;}for(const f of roadRiders(G)){if(X.m)f.morale=Math.min(100,(f.morale||0)+X.m);if(X.f)f.fatigue=Math.min(100,(f.fatigue||0)+X.f);}save();}
  this.rtEvPay(c);if(X.m||X.f)toast([X.m?`${"กำลังใจ"} +${X.m}`:"",X.f?`${"ความล้า"} +${X.f}`:""].filter(Boolean).join(" · "));
  let L=X.L;if(!L){const K=X.A.filter(a=>a.every(l=>on.has(l[0]))),P=K.length>1?K.filter(a=>a[0][0]!=="nar"):K;L=P[Math.floor(Math.random()*P.length)]||X.A[X.A.length-1];}
  V.q=L.map(l=>({n:l[0],t:l[1]}));V.k=0;if(X.pet&&PET_NAMES[X.pet]){V.pet=X.pet;V.q.push({n:"nar",t:RT_EVPET[X.pet].ask});V.ask=1;V.opt=[...PET_NAMES[X.pet],RT_EVPET[X.pet].leave];}this.rtEvSay();},
 rtEvPay(c){if(!c)return;const S=this.st,e=document.getElementById("rtcash");if(!e)return;const b=e.querySelector("b");if(b)b.textContent=fmt(S.cash);RMK.sfx(c<0?"rgbump":"coin");mcAnim(e,[{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"none"}],{duration:240,easing:"steps(6)"});},
 rtEvNext(){const S=this.st,V=S&&S.ev;if(!V)return;if(V.k<V.q.length-1){V.k++;this.rtEvSay();return;}if(V.ask)return;const i=V.i;S.t0+=performance.now()-V.t0;S.ev=null;const el=document.getElementById("roadtrip"),e=document.querySelector("#roadtrip .rtsay");if(el)el.classList.remove("rtevon");if(e)e.classList.remove("npc","evq");this.rtOn(i);},
 rtEvDraw(){const S=this.st,V=S.ev,x=S.x,now=performance.now(),e=now-V.t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,RW*RS,RH*RS);
  /* the camera goes in on the car and whoever stands in front of it */
  const k=V.E.s==="none"||V.E.s==="view"?0:RMK.calm()?1:Math.min(1,Math.max(0,(e-120)/300)),z=1+(V.E.s==="train"||V.E.s==="party"?.42:.72)*(k*k*(3-2*k)),cx=RW/2+(V.E.s==="camera"?34:42)*k,cy=RH-RH/z/2;x.imageSmoothingEnabled=false;x.setTransform(z,0,0,z,Math.min(0,Math.max(RW*RS*(1-z),RW*RS/2-cx*RS*z)),RH*RS/2-cy*RS*z);
  roadDraw(x,S,V.frz);const F=decorPainter(x,RS),dim=(ROAD_DIM[S.wet?"wet":S.time]||0)*.7,dk=c=>dim?shadeHex(c,-Math.min(.6,dim)):c;try{(RT_EVA[V.E.s]||RT_EVA.none)(F,RMK.calm()?9999:e,RMK.calm()?0:now,dk);}catch(err){}
  if(e<620&&V.E.s!=="none"&&V.E.s!=="camera"){const q=Math.min(1,e/120);F.box(S.carX+20,96-q*8,9,20,"#ffd34d","#120c1c");F(S.carX+23.500,98.500-q*8,2.200,10,"#120c1c");F(S.carX+23.500,111-q*8,2.200,2.500,"#120c1c");}}});
const RT_EVPET={stray:{ask:"มันมองหน้าเราไม่กะพริบตาเลย …รับไปเลี้ยงไหม ตั้งชื่อว่าอะไรดี",leave:"ฝากไว้ที่วัดใกล้ ๆ",yes:"{p} เข้าร่วมค่ายแล้ว! หางฟาดเบาะดังตลอดทาง",no:"หลวงพ่อรับไว้ มันวิ่งไปนอนหน้าพัดลมในศาลาเหมือนเป็นเจ้าของวัด",coach:"ค่ายมวยหรือสวนสัตว์กันแน่ …เอาน้ำมาให้มันก่อน"},
 piglet:{ask:"หมูหลับคาตักไปแล้ว …รับไปเลี้ยงไหม ตั้งชื่อว่าอะไรดี",leave:"คืนให้ลุง",yes:"{p} เข้าร่วมค่ายแล้ว! มันกินขนมในรถหมดไปสองถุงระหว่างที่ตั้งชื่อ",no:"ลุงอุ้มกลับขึ้นกระบะ หมูหันมาร้องอู๊ดลาเราจนสุดโค้ง",coach:"ห้ามใครพูดคำว่าหมูปิ้งต่อหน้ามันเด็ดขาด"}};
{const _a=ROAD.act;ROAD.act=function(a,v){const S=this.st;if(S&&S.phase==="drive"&&a==="ev"){this.rtEvGo(+v);return;}return _a.apply(this,arguments);};
 const _n=ROAD.next;ROAD.next=function(){if(this.st&&this.st.ev){this.rtEvNext();return;}return _n.apply(this,arguments);};
 const _s=ROAD.rtStop;ROAD.rtStop=function(i){const m=this.st&&this.st.marks[i];if(m&&m.ev){this.rtEvent(i);return;}return _s.apply(this,arguments);};
 const _t=ROAD.rtStep;ROAD.rtStep=function(dt,now){const r=_t.apply(this,arguments),S=this.st;if(S&&S.ev&&S.x&&S.x.canvas.isConnected)this.rtEvDraw();return r;};}
