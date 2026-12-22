/* v1.91.457 (Man: "camp happenings like Stardew Valley — a card that pops up, not a conversation every time"):
   small camp incidents are one card each — a picture icon, a title, a line or two, what it did — tap once and go on.
   Some offer two buttons. Story scenes that already exist stay as they are; these only add light, wordless moments.
   New saves start them from week 4 (after the first lessons); about one every six or seven weeks. */
const POP_EV=[
 {id:"leak",ic:"🌧",t:"หลังคาห้องซ้อมรั่ว",d:"ฝนเมื่อคืนรั่วลงกลางห้องซ้อม พื้นลื่นทั้งเช้า",ch:[["ซ่อมเลย ฿3,000",G=>{G.cash-=3000;return "หลังคาแน่นหนาแล้ว ค่ายเสีย ฿3,000";}],["รองถังไว้ก่อน",G=>{for(const f of roster(G))f.fatigue=Math.min(100,f.fatigue+4);return "ซ้อมไปหลบถังไป ทุกคนล้า +4";}]]},
 {id:"fan",ic:"💨",t:"พัดลมห้องซ้อมพัง",d:"พัดลมตัวใหญ่หยุดหมุนกลางคาบซ้อมบ่าย ห้องร้อนเหมือนเตาอบ",ch:[["ซื้อใหม่ ฿1,500",G=>{G.cash-=1500;return "ลมเย็นกลับมาแล้ว ค่ายเสีย ฿1,500";}],["ทนเอา",G=>{for(const f of roster(G))f.morale=Math.max(0,f.morale-3);return "ร้อนจนบ่นกันทั้งค่าย กำลังใจ −3";}]]},
 {id:"mango",ic:"🎁",t:"ชาวบ้านเอาผลไม้มาฝาก",d:"ยายบ้านข้าง ๆ หิ้วตะกร้ามะม่วงมาวางหน้าค่าย \"ให้เด็ก ๆ มันซ้อมเหนื่อย\"",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+3);return "ทุกคนกำลังใจ +3";}},
 {id:"rooster",ic:"🏃",t:"ไก่ชนข้างบ้านหลุดเข้าค่าย",d:"ไก่ชนตัวเก่งของลุงข้างบ้านวิ่งพล่านรอบลาน กว่าจะจับได้ก็เหนื่อยกันทั้งค่าย",fx:G=>{const R=roster(G),f=R[Math.floor(Math.random()*R.length)];if(!f)return "";f.a.foot=Math.min(stCap(f),f.a.foot+.1);return `${f.name}จับได้ ฟุตเวิร์ก +0.1`;}},
 {id:"dog",ic:"🐾",t:"หมาวัดแวะมาขอข้าว",d:"หมาวัดสีน้ำตาลนั่งรอหน้าประตูค่ายตั้งแต่เช้า หางกระดิกไม่หยุด",ch:[["ให้ข้าว ฿200",G=>{G.cash-=200;G.rep=Math.round((G.rep+.1)*100)/100;return "ชาวบ้านเห็นแล้วชม ชื่อเสียง +0.1";}],["ไล่ไปเบา ๆ",G=>"มันเดินกลับวัดไปช้า ๆ"]]},
 {id:"friend",ic:"🏫",t:"นักเรียนพาเพื่อนมาลองเรียน",d:"เด็กคลาสวันเสาร์ชวนเพื่อนมาลองเรียนหนึ่งคาบ",fx:G=>{G.cash+=500;return "ค่าลองเรียน +฿500";}},
 {id:"rain",ic:"🌧",t:"ฝนตกทั้งวัน",d:"ลานซ้อมกลางแจ้งน้ำขัง วันนี้ซ้อมเบา ๆ ในห้องแทน",fx:G=>{for(const f of roster(G))f.fatigue=Math.max(0,f.fatigue-3);return "ได้พักไปในตัว ทุกคนล้า −3";}},
 {id:"icecream",ic:"🛒",t:"รถน้ำแข็งใสแวะหน้าค่าย",d:"เสียงกระดิ่งรถน้ำแข็งใสดังหน้าค่าย ทุกคนหันไปมองพร้อมกัน",ch:[["เลี้ยงทุกคน ฿300",G=>{G.cash-=300;for(const f of roster(G))f.morale=Math.min(100,f.morale+4);return "ทุกคนกำลังใจ +4";}],["ไว้วันหลัง",G=>"รถค่อย ๆ ขับผ่านไป"]]},
 {id:"bags",ic:"🥊",t:"มีคนบริจาคกระสอบเก่า",d:"ค่ายในเมืองเปลี่ยนกระสอบใหม่ เลยยกของเก่าสามใบมาให้",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+2);return "กระสอบพอทุกคน กำลังใจ +2";}},
 {id:"brownout",ic:"💡",t:"ไฟตกครึ่งวัน",d:"ห้องซ้อมมืดสลัว ครูแดงเลยให้ซ้อมเงาแทน",fx:G=>{for(const f of roster(G))f.a.iq=Math.min(stCap(f),f.a.iq+.05);return "ซ้อมเงาทั้งบ่าย ทุกคนไหวพริบ +0.05";}},
];
function popOn(G){return !!(G&&!G.casual&&(!G.lean||gameWeek(G)>=(G.lean.v>=2?8:4)));}
/* weekly roll (called from the week's training phase): about 15% a week, never two weeks running, never the same card twice in a row */
function popWeek(G,rng){if(!popOn(G))return;G.popWk=G.popWk||0;const now=gameWeek(G);if(now-G.popWk<3)return;if((rng?rng():Math.random())>.15)return;
  const pool=POP_EV.filter(e=>e.id!==G.popLast);const e=pool[Math.floor((rng?rng():Math.random())*pool.length)];if(!e)return;
  G.popWk=now;G.popLast=e.id;const q={id:e.id};if(!e.ch&&e.fx){try{q.res=e.fx(G)||"";}catch(x){q.res="";}}(G.pops=G.pops||[]).push(q);}
const POP_DYN={}; /* v1.91.461: cards built at show time by other files (Alicia's concert weeks) */
function popCur(G){const q=G&&G.pops;if(!q||!q.length)return null;if(q[0].k&&POP_DYN[q[0].k])return POP_DYN[q[0].k](G,q[0]);if(q[0].sp)return typeof sparPopEv==="function"?sparPopEv(G,q[0]):null; /* v1.91.459 sparring level-up */return POP_EV.find(e=>e.id===q[0].id)||null;}
function popHTML(){const e=popCur(G),q=G.pops[0];if(!e){G.pops.shift();return "";}if(e.res&&!q.res)q.res=e.res;
  return `<div class="popc">${e.faces?`<div class="popfaces">${e.faces.map(f=>faceImg(f)).join("")}</div>`:`<div class="popic">${e.ic}</div>`}<h2>${esc(e.t)}</h2><p>${esc(e.d)}</p>
   ${q.res?`<p class="popres">${esc(q.res)}</p><div class="popbtns"><button class="btn primary" data-act="popok">ตกลง</button></div>`
   :e.ch?`<div class="popbtns">${e.ch.map((c,i)=>`<button class="btn ${i?"":"primary"}" data-act="popch" data-v="${i}">${esc(c[0])}</button>`).join("")}</div>`
   :`<div class="popbtns"><button class="btn primary" data-act="popok">ตกลง</button></div>`}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  popch:d=>{const e=popCur(G),q=G.pops[0];if(!e||!e.ch||q.res)return;const c=e.ch[+d.v];if(!c)return;q.res=c[1](G)||"";AU.sfx&&AU.sfx("ui");save();render();},
  popok:()=>{if(G.pops)G.pops.shift();UI.modal=null;save();render();}});
