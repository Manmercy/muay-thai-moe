/* ================= v1.91.560 (Man, 26 Dec 2026): "I hardly read the commentary any more, it isn't funny and it all sounds the same" =================
   Why it went unread: every blow replaced the line, so at x1 a call lived 1.5 s and at x3 0.4 s, and the end-of-round call only ever picked the first two of nine.
   Now the booth has its own clock: a line stays long enough to read whatever the speed, only something bigger may cut in, and plain blows in between go uncalled (the points already pop).
   What it says is new too: each call is one whole joke, it notices what is going on (a run, a run of misses, one weapon again and again, tired legs, the score),
   and every bout carries one little story from ringside that moves on a step at a time. No line twice in a bout, and the last sixty are kept out of the next ones. */
const BT={
 punch:["{a} ต่อยเข้า! {d} หันไปมองป้ายทางออก","หมัด {a} มา! {d} เห็นดาวก่อนหัวค่ำ","{a} ซัดตรง! {d} ต้องไปถ่ายบัตรใหม่แล้ว","โดนเต็ม ๆ! {d} ลืมแล้วว่าเย็นนี้กินอะไร","{a} ต่อยสองหมัด แถมหนึ่งหมัด ไม่คิดเงิน","หมัดนี้ {a} ส่งถึงที่ ไม่ต้องเซ็นรับ","{a} เคาะหน้าบ้าน {d} เปิดช้าไปนิด","หมัดตรงของ {a} ตรงกว่าคำพูดแฟนเก่า"],
 kick:["{a} เตะเข้า! เสียงเหมือนป้าตบหมอน","แข้ง {a} มา! {d} ถามหาขาสำรองแล้วครับ","{a} เตะซ้ำที่เดิม จำบ้านเลขที่ได้แล้ว","โดนขาครับ พรุ่งนี้ {d} ขึ้นบันไดลำบากแน่","{a} เตะเต็มแข้ง ผมปวดขาแทนเลย","{a} เตะแบบนี้ ต้นกล้วยหลังค่ายหมดสวนแน่","เตะดังขนาดนี้ หมาทั้งซอยเงียบเลย","{d} ยกขารับ… รับไปเต็ม ๆ เลยครับ"],
 knee:["{a} ตีเข่า! ข้าวเย็น {d} ขอลากลับก่อน","เข่าเข้าพุง! {d} หายใจเป็นภาษาอื่นแล้ว","กอดกันแน่นขนาดนี้ แต่ไม่ได้รักกันนะครับ","{a} กอดแล้วเข่า อบอุ่นแค่ครึ่งเดียว","เข่าอีกแล้ว! {d} อยากกลับบ้านแล้วครับ","เข่า {a} แหลมกว่าดินสอวันสอบ"],
 elbow:["ศอก {a} เฉี่ยวคิ้ว! ประหยัดค่ากันคิ้วไปเลย","{a} ศอกเข้า! สั้น กระชับ ได้ใจความ","ศอก {a} มาไวกว่าบิลค่าไฟ","{d} เห็นศอกแล้ว แต่หัวไม่ยอมหลบตาม","ศอกเดียว {d} จำชื่อ {a} ไปทั้งชีวิต"],
 miss:["{a} ต่อยยุงครับ ยุงตาย {d} รอด","{d} หลบสวย เหมือนเห็นครูเดินมา","วืด! ลมแรงจนผมต้องใส่เสื้อกันหนาว","{d} หลบได้ แอบยิ้มด้วย น่าหมั่นไส้","{a} ปล่อย{w}ไปหาใครครับ ตรงนั้นไม่มีคน","{d} ถอยหนึ่งก้าว ประหยัดค่าหมอไปหลายพัน","เกือบโดน! เกือบ… คำนี้ไม่มีคะแนนครับ","{w}ผ่านหน้าไป {d} ได้กลิ่นนวมแล้ว"],
 counter:["{d} มาหาเอง {a} ก็ต้อนรับสิครับ","{a} สวนกลับ! ทอนครบ ไม่ขาดสักบาท","ถามหนึ่ง ตอบสอง {a} ใจดีมากครับ","{d} เปิดประตูไว้ {a} เดินเข้าไปนั่งแล้ว","{a} เตรียมสวนลูกนี้มาตั้งแต่เมื่อวาน","{a} รอจังหวะนี้นานกว่ารอรถเมล์"],
 crit:["โอ้โห! ลูกนี้ผมขอเก็บไว้ดูก่อนนอน","เต็ม ๆ! ข้างบ้านโทรมาถามว่าเสียงอะไร","{a} จัดหนัก! กรรมการยังเผลอกลืนน้ำลาย","ลูกนี้แพงมากครับ {d} จ่ายสดด้วย","ดังขนาดนี้ ปี่ชวาหยุดไปหนึ่งตัวโน้ต"],
 kd:["{d} ลงไปนอนเล่นครับ แต่หน้าไม่เล่น","ล้มแล้ว! กรรมการนับ คนดูนับ เด็กก็นับตาม","{d} ขอพักสายตากลางเวทีแป๊บหนึ่ง","ลงไปแล้ว! พื้นเวทีเย็นดีไหมครับ {d}"],
 ko:["จบ! {a} ส่ง {d} เข้านอนก่อนสามทุ่ม","น็อก! กลับบ้านได้ครับ รถไม่ติดด้วย","{a} ปิดไฟให้แล้ว ฝันดีครับ {d}","น็อกครับ! ผมยังพูดไม่จบประโยคเลย"],
 end:["หมดยก! ใครจะไปห้องน้ำ รีบเลยครับ","หมดยก! น้ำเย็นมาแล้ว ผมก็อยากได้สักแก้ว","ระฆังดัง! ทั้งคู่จำมุมตัวเองได้ เก่งมากครับ","หมดยก! หมัดหยุด แต่ป้าแต๋วไม่หยุด"],
 run:["{a} เข้าเป้าติด ๆ กันแล้ว {d} ตั้งตัวไม่ทัน","{a} เครื่องติดแล้ว ใครก็ได้ดึงปลั๊กที","{d} รับอย่างเดียว เหมือนตู้จดหมาย"],
 air:["ยกนี้อากาศเจ็บหนักที่สุดครับ","ทั้งคู่ต่อยลมเก่งมาก ลมขอยอมแพ้","ผลัดกันพลาด มารยาทดีทั้งคู่"],
 same:["{w}อีกแล้ว! วันนี้ {a} มีเมนูเดียวครับ","{a} ใช้{w}จนผมไม่มีคำจะพากย์แล้ว","{w}ลูกที่เท่าไรแล้ว ผมนับไม่ทัน"],
 hurt:["{x} ยืนอยู่ได้ด้วยใจล้วน ๆ แล้วครับ","ขา {x} เริ่มเป็นวุ้นเส้นแล้วครับ","{x} เจ็บหนัก แต่ปากยังบอกว่าไหว"],
 tired:["{x} หอบจนผมหายใจไม่ทันตาม","{x} เริ่มเดินช้า เหมือนเช้าวันจันทร์","แบตเตอรี่ {x} ขึ้นสีแดงแล้วครับ"],
 last:["{x} ตามอยู่ ยกนี้ต้องเทหมดกระเป๋า","ยกสุดท้าย {x} ไม่ต้องเก็บแรงไว้พรุ่งนี้แล้ว"],
 even:["สูสีมาก กรรมการขอยืมเครื่องคิดเลขแล้ว","แต้มเท่ากัน ผมลุ้นจนลืมกินข้าว"]};
const BT_TALE=[
 ["ป้าแต๋วเอากะละมังมาเชียร์ ใบนี้เพิ่งซื้อครับ","ป้าแต๋วตีกะละมังแรงมาก เริ่มบุบแล้ว","กะละมังป้าแต๋วทะลุ! แต่ยังตีต่อครับ","ป้าแต๋วขอยืมหม้อข้าวคนข้าง ๆ แล้ว"],
 ["ลุงแถวหน้าหลับครับ จ่ายค่าตั๋วมาหลับ","ลุงยังหลับ เสียงขนาดนี้ก็ยังหลับ","ลุงตื่นแล้ว! ถามว่าถึงคู่ไหนแล้ว","ลุงเชียร์ดังที่สุดในสนาม ผิดฝั่งด้วยครับ"],
 ["วันนี้ผมพากย์คนเดียว เพื่อนไปซื้อลูกชิ้น","เพื่อนผมยังไม่กลับ คิวลูกชิ้นคงยาว","เพื่อนกลับมาแล้ว! ลูกชิ้นหมด ได้แต่น้ำจิ้ม","เรานั่งดมน้ำจิ้มดูมวย ก็อร่อยดีครับ"],
 ["มีหมานั่งขอบเวที ตั้งใจดูกว่าผมอีก","กรรมการไล่หมา หมาไล่กรรมการครับ","หมานั่งเก้าอี้กรรมการให้คะแนนแล้ว","หมาเห่าสองที ผมว่าให้ฝั่งแดงครับ"],
 ["ไมค์ผมถ่านอ่อน ถ้าเงียบคือยังพากย์อยู่","ฮัลโหล ได้ยินไหม… อ้าว ได้ยินตลอดเหรอครับ","เปลี่ยนถ่านแล้ว แกะมาจากรีโมตพัดลม","พัดลมปิดไม่ได้แล้วครับ ผมปลิวทั้งแถว"],
 ["ผมสั่งส้มตำเผ็ดน้อยไว้ มวยจบพอดีกิน","ส้มตำมาแล้ว พริกสิบเม็ด ผมบอกเผ็ดน้อย","เผ็ดมากครับ แต่ลูกเมื่อกี้เผ็ดกว่า","น้ำตาผมไหล ไม่ได้ซึ้งนะครับ ส้มตำ"],
 ["เด็กแถวหลังถามแม่ เขาโกรธอะไรกัน","แม่ตอบว่าเขาไม่ได้โกรธ เขาทำงาน","เด็กบอกโตขึ้นจะเป็นกรรมการ จะได้ไม่เจ็บ","แม่บอกดีแล้วลูก ไปทำการบ้านก่อน"],
 ["คนเป่าปี่วันนี้หน้าแดงตั้งแต่เพลงแรก","ปี่เร่งขึ้นอีก คนเป่าเริ่มหน้าม่วง","คนเป่าปี่ยกมือ… ขอหายใจครับ","ได้หายใจแล้ว! ปี่ดังกว่าเดิมอีก"],
 ["ประกาศครับ รถกระบะสีขาวจอดขวางร้านข้าว","รถกระบะสีขาว เจ้าของร้านตั้งการ์ดแล้วครับ","เจ้าของรถกระบะ… อ้าว รถผมเองครับ","ผมขอพากย์เร็ว ๆ นะครับ จะรีบไปเลื่อนรถ"],
 ["ครูมุมยืนนิ่งมาก แต่ขาสั่นครับ","ครูมุมตะโกนจนเสียงแหบ เหลือแต่ท่ามือ","ครูมุมชกลมอยู่ข้างเวที ชนะไปแล้วด้วย","คนข้างครูมุมขยับหนีไปสองเก้าอี้แล้ว"]];
const BT_PRI={ko:9,wake:9,kd:8,rage:7,cut:7,skill:6};
/* reading time: about 24 Thai letters a second plus a beat, never under a second and a half */
const btHold=t=>Math.max(1500,Math.min(3000,700+String(t||"").length*42));
const btSeen=()=>UI.btSeen||(UI.btSeen=[]);
function btPick(B,L){const S=btSeen(),ok=L.filter(t=>!B.used[t]),fresh=ok.filter(t=>!S.includes(t)),P=fresh.length?fresh:ok;if(!P.length)return "";const t=P[Math.floor(Math.random()*P.length)];B.used[t]=1;S.push(t);if(S.length>60)S.shift();return t;}
function btState(F,B,e){const x=s=>({x:s.name}),A=F.A,D=F.B;
  if(B.run>=3&&!B.d1&&B.runS){B.d1=1;return [BT.run,{}];}
  if(B.air>=3&&!B.d2){B.d2=1;return [BT.air,{}];}
  if(B.same>=3&&!B.d3&&e.w){B.d3=1;return [BT.same,{}];}
  for(const s of [A,D]){if(s.hp<32&&!B["h"+s.name]){B["h"+s.name]=1;return [BT.hurt,x(s)];}if(s.sta<28&&!B["t"+s.name]){B["t"+s.name]=1;return [BT.tired,x(s)];}}
  const sc=F.cards.reduce((n,c)=>n+c[0]-c[1],0);
  if(F.rounds>1&&F.round>=F.rounds&&Math.abs(sc)>=1&&!B.d4){B.d4=1;return [BT.last,x(sc<0?A:D)];}
  if(F.round>=2&&!sc&&!B.d5){B.d5=1;return [BT.even,{}];}return null;}
function boothCall(U,e,F,sd){const now=performance.now(),B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});
  /* keep count of what is going on, whether or not it gets said */
  if(e.ev==="hit"||e.ev==="counter"){B.run=B.runS===sd?B.run+1:1;B.runS=sd;B.air=0;const k=sd+e.w;B.same=B.sw===k?B.same+1:1;B.sw=k;}else if(e.ev==="miss")B.air++;
  const p=BT_PRI[e.ev]||(e.crit?4:1);if(U.caption&&U.capAt){const left=btHold(U.caption.text)-(now-U.capAt);if(left>0&&!(p>=6&&p>(U.caption.pri||5))&&!(p>(U.caption.pri||0)&&now-U.capAt>900&&p>=4))return null;}
  const cap=t=>({text:t,side:e.ev==="miss"?"":sd,heat:fightHeat(F),pri:p}),o={a:e.an,d:e.dn,w:WNAME[e.w]||""},fill=(t,q)=>t.replace(/\{(\w)\}/g,(m,k)=>(q||o)[k]??o[k]??"");
  const own=BT[e.ev==="hit"?(e.crit?"crit":e.w):e.ev];
  if(!own||(F.B.f&&F.B.f.grp&&CREATURE_COM[F.B.f.grp]))return cap(comLine(e,F,U.rng)); /* skills, cuts, waking up and the odd opponents keep their own lines */
  let t="",q=null;B.n++;
  if(e.ev==="ko"&&fightHeat(F)>=2&&Math.random()<.5)t=comLine(e,F,U.rng);
  else if(p>=4)t=btPick(B,own);
  else{const s=B.n>2&&btState(F,B,e);if(s){t=btPick(B,s[0]);q=s[1];}
    if(!t&&!U.b.brawl&&B.n>=3&&B.n%3===0){if(!B.tale){const L=btTale();B.tale=BT_TALE[L];}t=B.tale[B.ti++]||"";if(t)return {...cap(t),side:""};}
    if(!t)t=btPick(B,own);}
  if(!t)t=comLine(e,F,U.rng);return cap(fill(t,q));}
/* a different ringside story each bout, all ten before any comes back */
function btTale(){const D=UI.btTales&&UI.btTales.length?UI.btTales:(UI.btTales=BT_TALE.map((_,i)=>i).sort(()=>Math.random()-.5));return D.pop();}
function boothEnd(U){const B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});return btPick(B,[...BT.end,...BT.end,...COM.end])||COM.end[0];}
{const _t=tick;tick=function(){const U=UI.fight,c=U&&U.caption,r=_t.apply(this,arguments);if(UI.fight===U&&U&&U.caption!==c)U.capAt=performance.now();return r;};}
