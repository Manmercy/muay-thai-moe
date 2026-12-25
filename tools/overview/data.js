/* The data appendix of the game overview (project doc claude/game-overview.md), read from the running game.
   Runs inside the page. Returns {md, n}: the appendix in Markdown and the counts the main text quotes. */
(()=>{
const o=[],n={},T=x=>{try{return typeof x==="function"?x(G):x;}catch(e){return "";}},C=x=>String(x==null?"":T(x)).replace(/<[^>]+>/g,"").replace(/\|/g,"/").replace(/\s*\n\s*/g," ").trim(),B=x=>"฿"+Number(x||0).toLocaleString("en-US");
const H=(l,t)=>o.push("",("#".repeat(l))+" "+t,""),tb=(h,r)=>{o.push("| "+h.join(" | ")+" |","|"+h.map(()=>"---").join("|")+"|",...r.map(x=>"| "+x.map(C).join(" | ")+" |"));},P=(...x)=>o.push(...x);
const NM={kati:"กะทิ",mali:"มะลิ",rin:"ริน",ploy:"พลอย",fah:"ฟ้า",prod_B:"ใบหยก",pailin:"ไพลิน",baibua:"ใบบัว",tabtim:"ทับทิม",alicia:"อลิเซีย",chaba:"ชบา",coach:"ครูแดง",tani:"นางตานี"};
const ids=["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"];
const prof=id=>({...(typeof RG_PROF!=="undefined"&&RG_PROF[id]||{}),...(typeof XL_PROF!=="undefined"&&XL_PROF[id]||{}),...(PROFILES[id]||{})});
H(2,"ก. แฟ้มตัวละคร 11 คน");P("⚠️ ช่อง \"ความลับ\" เป็นเนื้อหาที่ปลดตามความสนิท อย่าใช้โปรโมท");
for(const id of ids){const p=prof(id);H(3,NM[id]);tb(["หัวข้อ","ข้อมูล"],[["อายุ · ส่วนสูง · กรุ๊ปเลือด",`${p.age||"–"} · ${p.height||"–"} · ${p.blood||"–"}`],["วันเกิด",p.bday],["บ้าน",p.home],["สายมวย",String(p.heritage||"").replace(" (เสนอ)","")],["นิสัย",p.personality],["ชอบ",(p.likes||[]).join(" · ")],["ไม่ชอบ",(p.dislikes||[]).join(" · ")],["งานอดิเรก",p.hobby],["เรื่องราว",p.story],["ความลับ ⚠️",p.secret],...(TRAITS[id]||[]).map((t,i)=>[`พลังแฝง ${i+1}: ${t.name}`,t.desc])]);}
H(2,"ข. ต้นสกิล");P("ท่าที่มี \\* คือท่าติดตัว · ตัวเลขหลัง @ คือเลเวลที่ปลด","");
n.skills={};n.mae=0;n.luk=0;const seen=new Set();
for(const id of Object.keys(SKILLS)){const A=SKILLS[id].filter(s=>!s.shared);n.skills[id]=A.length;for(const s of A){if(seen.has(s.id))continue;seen.add(s.id);if(/แม่ไม้/.test(s.desc))n.mae++;if(/ลูกไม้/.test(s.desc))n.luk++;}
  H(3,NM[id]||id);for(const l of [0,1,2])P(`- **สาย ${l+1}:** `+A.filter(s=>s.line===l).map(s=>s.name+(s.passive?"\\*":"")+(s.lv?"@"+s.lv:"")).join(", "));}
H(3,"สายปั้นร่วม");[["นักน็อก",3],["เก็บแต้ม",4],["ถึกอึด",5]].forEach(([t,l])=>P(`- **${t}:** `+SHARED_SKILLS.filter(s=>s.line===l).map(s=>s.name+(s.passive?"\\*":"")).join(", ")));n.shared=SHARED_SKILLS.length;
H(2,"ค. ค่าย");H(3,"สิ่งก่อสร้าง");n.fac=Object.keys(FACILITIES).length;n.facCost=Object.values(FACILITIES).reduce((s,f)=>s+f.cost.reduce((a,b)=>a+b,0),0);
tb(["ชื่อ","ระดับ","ราคาแต่ละระดับ","ผล"],Object.values(FACILITIES).map(f=>[f.name,f.cost.length,f.cost.map(B).join(" / "),f.desc]));
H(3,"ครูและทีมงาน");n.staff=Object.keys(STAFF).length;tb(["ชื่อ","บทบาท","ค่าเซ็น","ค่าจ้าง/สัปดาห์","ผล"],Object.values(STAFF).map(s=>[s.name,s.role,B(s.fee),B(s.wage),s.desc]));
H(3,"ทีมมุมและทีมดูแล");tb(["ชื่อ","บทบาท","ค่าจ้าง/สัปดาห์","ผล"],[...Object.values(CREW).map(c=>[c.name,c.role,B(c.wage)+" + ไฟต์ละ "+B(c.per),c.desc+" "+c.lv.join(" / ")]),...Object.values(CARETEAM).map(c=>[c.name,"เรตติ้ง "+c.elo+" ขึ้นไป",B(c.wage),c.desc])]);
H(3,"กิจกรรมค่าย");n.acts=Object.keys(CAMP_ACTIONS).length;tb(["กิจกรรม","ค่าใช้จ่าย","ผล"],Object.values(CAMP_ACTIONS).map(a=>[a.name,a.cost?B(a.cost):"ฟรี",a.desc]));
H(3,"ของตกแต่ง");n.decor=0;const RR={N:1,R:2,SR:3,SSR:4,SS:5};for(const d of Object.values(CAMP_DECOR)){const L=Object.values(d.items);n.decor+=L.length;P(`- **${d.name} (${L.length}):** `+L.map(i=>`${i.name} [${i.r}]`).join(", "));}
H(3,"สปอนเซอร์");for(const [t,M,k] of [["ค่าย",typeof SPB!=="undefined"?SPB:{},4],["ส่วนตัวของนักมวย",typeof PSP!=="undefined"?PSP:{},1]])/* camp deals hold a weekly figure, paid every four weeks */tb([`สปอนเซอร์${t}`,"ได้","แลก"],Object.values(M).map(s=>[s.n,[s.pay?B(s.pay*k)+" ทุก 4 สัปดาห์":"",...(s.gain||[])].filter(Boolean).join(" · "),(s.cost||[]).join(" · ")||"–"])),P("");
H(3,"ธีมประจำปี");tb(["ปี","ผล"],Object.values(YEAR_THEMES).map(y=>[y.name,y.desc]));
H(2,"ง. ความสัมพันธ์");H(3,"สถานที่เที่ยว");n.places=Object.keys(ACTIVITIES).length;tb(["ที่","ค่าใช้จ่าย","เปิดเมื่อ"],Object.values(ACTIVITIES).map(a=>[a.name,a.cost?B(a.cost):"ฟรี",a.heart?"♥ Lv."+a.heart:"ตั้งแต่เปิดระบบ"]));
H(3,"ของขวัญและของฝาก");n.gifts=Object.keys(GIFTS).length;P(Object.values(GIFTS).map(g=>`${C(g.name)}${g.price?" "+B(g.price):""}${g.souv?" (ของฝาก)":""}`).join(" · "));
H(3,"จำนวนแชท");n.chat={};for(const [k,v] of Object.entries(CHAT))n.chat[k]=v.length;n.chatAll=Object.values(n.chat).reduce((a,b)=>a+b,0);tb(["คน","ชุดแชท"],Object.entries(n.chat).map(([k,v])=>[NM[k]||k,v]));
H(3,"ขั้นความสนิท");tb(["♥ Lv.","ทั่วไป","สายเพื่อนแท้"],HEART_TIERS.map(([l,t],i)=>[l,t,(FRIEND_TIERS[i]||[])[1]]));
H(3,"สัตว์เลี้ยง");tb(["ตัว","ค่าอาหาร/สัปดาห์","ผล"],Object.values(PETS).map(p=>[p.name,p.food?B(p.food):"ฟรี",p.eff]));
H(3,"ชุดสไปรต์");n.outfits=Object.keys(OUTFITS).length;tb(["ชุด","ได้จาก"],Object.values(OUTFITS).map(x=>[x.name,x.hint||"–"]));
H(2,"จ. การ์ดทั้งหมด");const K=Object.values(CARDS);n.cards=K.length;n.cardsRg=K.filter(c=>c.rg).length;n.cardsLoy=K.filter(c=>c.lg).length;n.cardsX=K.filter(c=>c.xg).length;n.cardR={};K.forEach(c=>n.cardR[c.r]=(n.cardR[c.r]||0)+1);
P("🏮 = ลอยกระทง · 🎄 = คริสต์มาส · 🔒 = ยังไม่เปิด (สี่ภาค)");for(const id of [...ids,"coach","tani"]){const L=K.filter(c=>c.c===id).sort((a,b)=>RR[b.r]-RR[a.r]);if(!L.length)continue;H(3,`${NM[id]} (${L.length})`);tb(["ระดับ","การ์ด","ได้จาก"],L.map(c=>[c.r,(c.rg?"🔒 ":c.lg?"🏮 ":c.xg?"🎄 ":"")+C(c.t),C(c.hint)||(c.g?"ตู้ค่าย":c.lg?"ตู้ลอยกระทง":c.xg?"ตู้คริสต์มาส":"–")]));}
H(2,"ฉ. คู่ชกและสนามพิเศษ");H(3,"คู่ชกนอกตาราง");n.odd=Object.keys(QK).length;P(Object.values(QK).map(q=>C(q.name)).join(" · "));
H(3,"บอสแท็กทีม");P(Object.values(RD_BOSS).map(b=>C(b.n)).join(" · "));
H(3,"สังเวียนในฝันของปู่ชัย (ยังไม่เปิด)");tb(["สังเวียน","ลักษณะ"],Object.values(DR_SCHOOL).map(s=>[s.n,s.d]));P("","**คำสอนปู่:** "+Object.values(DR_BOON).map(b=>C(b.n)).join(" · "));
H(3,"คอมโบส่งไม้ต่อตามสไตล์");tb(["คอมโบ","ผล"],Object.values(LAD_COMBO).map(c=>[c.n,c.d]));
H(3,"ฉายาใน Quick Mode");tb(["ฉายา","เงื่อนไข"],QTITLES.map(q=>[q.t,q.d]));
if(typeof RAM!=="undefined"){H(2,"ช. ท่ารำไหว้ครู");const L=Object.values(RAM);n.ram=L.length;P(L.map(r=>C(r.name)).join(" · "));}
H(2,"ซ. เกียรติบัตร");n.ach=ACHV.length;tb(["เกียรติบัตร","นับจาก","ขั้นแรก → ขั้นสุดท้าย"],ACHV.map(a=>[a[2],a[3],Array.isArray(a[4])?Number(a[4][0]).toLocaleString("en-US")+" → "+Number(a[4][a[4].length-1]).toLocaleString("en-US"):"–"]));
H(2,"ฌ. ด่านบนแผนที่เนื้อเรื่อง");P("⚔ = ไฟต์ · 📖 = ฉาก · ♥ = ความสัมพันธ์หรือการเตรียมตัว · (เสริม) = ไม่บังคับ");n.nodes=0;for(const a of STORY_ARCS){if(!a.nodes)continue;n.nodes+=a.nodes.length;H(3,`Arc ${a.n} · ${a.title}`);a.nodes.forEach((d,i)=>P(`${i+1}. ${d.k==="f"?"⚔":d.k==="h"?"♥":"📖"} ${C(d.t)}${d.opt?" (เสริม)":""}`));}
n.bg=new Set(Object.values(BGIMG)).size;n.events=EVENTS.length;n.quiz=QS_Q.reduce((s,x)=>s+x.length,0);n.version=VERSION;n.live={region:REGION_LIVE,dream:DREAM_LIVE,ui2:UI2_LIVE};n.hap=HAPPENINGS.length;n.dil=DILEMMAS.length;n.pop=POP_EV.length;n.styles=Object.keys(STYLES).length;
const f=x=>Number(x).toLocaleString("en-US"),open=n.cards-n.cardsRg;
const nums=["| รายการ | จำนวน |","|---|---|",...[["เวอร์ชัน","v"+n.version],["การ์ดทั้งหมด",`${n.cards} ใบ (ผู้เล่นเข้าถึงได้ ${open} · รอเปิดสี่ภาค ${n.cardsRg})`],["การ์ดตามระดับ",["N","R","SR","SSR"].map(r=>`${r} ${n.cardR[r]}`).join(" · ")],["การ์ดเทศกาล",`ลอยกระทง ${n.cardsLoy} · คริสต์มาส ${n.cardsX}`],["ท่าในต้นสกิล",`${n.skills.kati} ท่าต่อคน × ${Object.keys(n.skills).length} คน + สายปั้นร่วม ${n.shared} ท่า`],["ชุดแชท",`${f(n.chatAll)} ชุด จาก ${Object.keys(n.chat).length} คน`],["ฉากเหตุการณ์",`${f(n.events)} รายการ (รวมบทที่ยังซ่อน)`],["เหตุการณ์สุ่ม",`ฉากในค่าย ${n.hap} · เรื่องต้องตัดสินใจ ${n.dil} · การ์ดเหตุการณ์สั้น ${n.pop}`],["ด่านบนแผนที่เนื้อเรื่อง",n.nodes],["สถานที่เที่ยว · ของขวัญ",`${n.places} แห่ง · ${n.gifts} ชิ้น`],["สิ่งก่อสร้าง",`${n.fac} อย่าง สร้างครบใช้ ฿${f(n.facCost)}`],["ครูและโค้ช",n.staff+" คน"],["กิจกรรมค่าย",n.acts+" รายการ"],["ของตกแต่ง",n.decor+" ชิ้น"],["ท่ารำไหว้ครู",(n.ram||0)+" ท่า"],["คลังคำถามรายการวิทยุ",n.quiz+" ข้อ"],["คู่ชกนอกตาราง",n.odd+" ตัว"],["ฉากหลัง",n.bg+" ภาพ"],["เกียรติบัตร · ชุดสไปรต์",`${n.ach} สาย · ${n.outfits} ชุด`]].map(r=>`| ${r[0]} | ${r[1]} |`)].join("\n");
return JSON.stringify({md:o.join("\n"),n,nums});
})()
