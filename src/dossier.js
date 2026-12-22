/* v1.91.476 (Man): one dossier for every fighter who isn't ours — rivals, circuit NPCs, rookies, branch fighters:
   - an auto-written bio (nickname, home town, a funny habit, a story people tell about her) — the same for the same fighter every time
   - the last 10 bouts: who, how, which round, which week
   - honours: belts held, best win streak, knockouts
   - "training to beat a style": after losing to a style, she may switch to one that beats it and work the stats it needs
   - the tape shows her style right now and which styles beat it, so the player can plan the counter
   The profile's "ประวัติ" tab shows it; booking cards link to it before you accept. */

const DS_NICK={punch:["หมัดหม้อแกง","กำปั้นเหล็ก","หมัดไวไฟ","มือระเบิด"],kick:["แข้งเหล็ก","ขาสายฟ้า","แข้งกรรไกร","เตะกินไก่"],knee:["เข่าโค้ง","เข่าพิฆาต","เข่ากระทิง","เข่าเปิดฝา"],elbow:["ศอกกลับ","ศอกมีดโกน","ศอกกรีด","ศอกเย็บแผล"]};
const DS_HOME=["เชียงใหม่","ลำพูน","พะเยา","แพร่","สุโขทัย","พิษณุโลก","นครสวรรค์","ชัยภูมิ","มหาสารคาม","ร้อยเอ็ด","ยโสธร","ศรีสะเกษ","สุรินทร์","กาญจนบุรี","ราชบุรี","ประจวบฯ","ระนอง","ตรัง","พัทลุง","สตูล"];
const DS_QUIRK=["กินข้าวเหนียวมะม่วงก่อนขึ้นชกทุกครั้ง บอกว่าเป็นยาบำรุงใจ","พูดกับนวมของตัวเองตอนพันมือ ตั้งชื่อนวมข้างซ้ายว่า 'ป้าแจ่ม'",
 "ซ้อมวิ่งตามรถขายไอติมทุกเย็น ไม่เคยซื้อสักแท่ง","กลัวไก่ชนมากกว่ากลัวคู่ชก","ร้องเพลงลูกทุ่งในห้องแต่งตัวจนกรรมการต้องมาเคาะประตู",
 "พกพระเครื่องห้าองค์ แต่จำไม่ได้ว่าองค์ไหนของใคร","นับก้าวเดินขึ้นเวทีทุกครั้ง ถ้าไม่ครบสิบสองก้าวจะเดินลงไปใหม่","นอนกลางวันได้ทุกที่ รวมถึงบนตาชั่งน้ำหนัก",
 "เลี้ยงแมวสามตัวชื่อ หมัด เตะ และเข่า","ไม่เคยกินผักเลยตั้งแต่เกิด แต่ร่างกายแข็งแรงจนหมอยังงง","ชอบขึ้นเวทีด้วยท่ารำที่คิดเองตอนตีสาม",
 "เล่าเรื่องผีให้คู่ชกฟังตอนชั่งน้ำหนัก","ใส่ถุงเท้าคู่เดิมทุกไฟต์มาสามปี ไม่ยอมซัก","ตื่นตีห้ามาตัดหญ้าให้ทั้งซอยเป็นการซ้อมลมหายใจ",
 "จดชื่อทุกคนที่เคยชนะเธอไว้ในสมุดเล่มเล็ก เล่มนั้นยังบางอยู่","ขายส้มตำหน้าค่ายตอนเช้า ลูกค้าประจำคือกรรมการเวที"];
const DS_TALE=["เคยชกจนจบยกทั้งที่รองเท้าแตะยังอยู่ในมือ","คนในหมู่บ้านเล่าว่าเตะต้นมะพร้าวจนลูกหล่นครบทั้งทะลาย","ครั้งหนึ่งหลงทางไปเวทีผิดจังหวัด แต่ก็ขึ้นชกและชนะ",
 "แม่เป็นแม่ค้าข้าวแกง เลยชกเร็วเหมือนตักแกงตอนเที่ยง","เคยทำเข็มขัดแชมป์หล่นในแม่น้ำ แล้วดำน้ำเก็บกลับมาเองทั้งคืน","ครูมวยคนแรกคือยาย ยายยังมาเชียร์ทุกไฟต์",
 "ได้ฉายามาตั้งแต่ชนะงานวัดครั้งแรกตอนสิบสาม","มีคนบอกว่าเธอหัวเราะตอนโดนเตะ คู่ชกหลายคนเลยเสียขวัญ","ซ้อมกับกระสอบทรายที่ทำจากยางรถไถของพ่อ",
 "ไม่เคยแพ้ใครในวันที่ฝนตก","ชกไฟต์แรกเพื่อเงินค่ารถกลับบ้าน แล้วก็ไม่เคยหยุดอีกเลย","ว่ากันว่าฝึกเตะกับควายเผือกตัวหนึ่งในทุ่ง"];
const dsH=(f,k)=>typeof stableHash==="function"?stableHash(f.id+":"+k):0;
const dsPick=(f,k,L)=>L[dsH(f,k)%L.length];
const dsMine=f=>f&&f.camp==="player";
const dsHas=f=>f&&!dsMine(f)&&!(typeof PROFILES!=="undefined"&&PROFILES[f.id]);
function dsTop(a){let b="punch";for(const w of ["kick","knee","elbow"])if((a[w]||0)>(a[b]||0))b=w;return b;}
function dsBio(f){const w=dsTop(f.a);return {nick:dsPick(f,"n",DS_NICK[w]),home:f.home&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.home]?ROAD_DEST[f.home].name:dsPick(f,"h",DS_HOME),quirk:dsPick(f,"q",DS_QUIRK),tale:dsPick(f,"t",DS_TALE)};}

/* ---------- the record: every bout of every fighter ---------- */
function dsRec(G,f,o,res,how,round){if(!f||!o)return;f.hist=f.hist||[];
  f.hist.unshift({s:G.season||1,w:G.week,o:o.name,oid:o.id,os:typeof fightStyle==="function"?fightStyle(o):null,res,how:how||"",rd:round||0});if(f.hist.length>10)f.hist.length=10;
  if(res==="W"){f.streak=(f.streak||0)+1;f.best=Math.max(f.best||0,f.streak);if(/KO|น็อก|TKO/i.test(how||""))f.kos=(f.kos||0)+1;}else f.streak=0;
  if(res==="L"&&!dsMine(f)&&!f.canon&&["npc","rival","rookie"].includes(f.camp))dsAdapt(G,f,o);}
/* she lost to a style: about one time in three she switches to a style that beats it and works on what that style needs */
function dsAdapt(G,f,o){if(typeof FSTYLE_BEATS==="undefined"||Math.random()>.33)return;const os=fightStyle(o);const C=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(os));if(!C.length)return;
  /* v1.91.517: of the styles that answer us she picks the one her own weapons suit best */
  const inv=Object.fromEntries(Object.entries(STAT_STYLE).map(([k,v])=>[v,k])),ns=C.slice().sort((x,y)=>styleVal(f,inv[y])-styleVal(f,inv[x]))[0],P=typeof EDGE_PANEL!=="undefined"?EDGE_PANEL[ns]:null;f.fstyle=ns;f.adapt={vs:os,to:ns,s:G.season||1,w:G.week};
  if(P)for(const [k,v] of Object.entries(P))if(v>0&&f.a[k]!=null)f.a[k]=Math.min(20,f.a[k]+.5);}
{const a0=applyResult;applyResult=function(G,F,b){const ret=a0.apply(this,arguments);try{const fa=F.A.f.__base||F.A.f,fb=F.B.f.__base||F.B.f,r=F.result||{};
  const ra=r.win==="A"?"W":r.win==="B"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";dsRec(G,fa,fb,ra,r.type,r.round);dsRec(G,fb,fa,rb,r.type,r.round);}catch(e){}return ret;};}

/* ---------- honours ---------- */
function dsHonors(G,f){const L=[];
  if(G.belt)for(const [k,v] of Object.entries(G.belt))if(v&&v.id===f.id)L.push("🏆 แชมป์เวทีท่าแพ");
  for(const [v,ds] of Object.entries(G.venueBelts||{}))for(const x of Object.values(ds||{}))if(x&&x.id===f.id)L.push(`🏆 แชมป์เวที${typeof VENUE_N!=="undefined"&&VENUE_N[v]?VENUE_N[v]:""}`);
  if(f.rg&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.rg])L.push(`🏆 แชมป์จังหวัด${ROAD_DEST[f.rg].name}`);
  if((f.best||0)>=3)L.push(`🔥 ชนะติดต่อกันสูงสุด ${f.best} ไฟต์`);
  if((f.kos||0)>=2)L.push(`💪 ชนะน็อก ${f.kos} ครั้ง`);
  return L;}

/* ---------- the tab ---------- */
function dsCounters(f){const st=fightStyle(f);return Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(st));}
function dossierHTML(f){const B=dsBio(f),H=f.hist||[],hon=dsHonors(G,f),st=fightStyle(f),sc=typeof scouted==="function"&&scouted(f.id),ct=dsCounters(f);
  const ours=roster(G).filter(m=>ct.includes(fightStyle(m))).map(m=>m.name);
  return `<div class="dsier">
   <div class="ds-bio"><p><b>ฉายา "${B.nick}"</b> · บ้านเกิด${B.home}</p><p class="meta">นิสัย: ${B.quirk}</p><p class="meta">เรื่องเล่า: ${B.tale}</p></div>
   ${hon.length?`<div class="ds-hon">${hon.map(h=>`<span class="pill sm gold">${h}</span>`).join(" ")}</div>`:""}
   ${f.adapt?`<p class="meta warnt">⚠ กำลังซ้อมแก้ทาง${FSTYLE[f.adapt.vs]||""} · เปลี่ยนมาชกแบบ${FSTYLE[f.adapt.to]||""} (ปี ${f.adapt.s} สัปดาห์ ${f.adapt.w})</p>`:""}
   <div class="ds-tape">${sc?`<b>จากเทป</b> สไตล์ตอนนี้: <b>${FSTYLE[st]||st}</b> · สายที่แก้ทาง: <b>${ct.map(s=>FSTYLE[s]).join(", ")||"-"}</b>${ours.length?` · ในค่ายเรา: ${ours.join(", ")}`:""}`
     :`<span class="meta">ดูเทปเพื่อรู้สไตล์ตอนนี้และสายที่แก้ทาง</span>`}</div>
   <h4>ไฟต์ล่าสุด ${f.rec?`<span class="meta">(${rec(f)})</span>`:""}</h4>
   ${H.length?`<div class="ds-hist">${H.map(x=>`<div class="ds-row"><b class="${x.res==="W"?"pos":x.res==="L"?"neg":""}">${x.res==="W"?"ชนะ":x.res==="L"?"แพ้":"เสมอ"}</b><span>${esc(x.o)}${x.os&&FSTYLE[x.os]?` <small class="meta">(${FSTYLE[x.os]})</small>`:""}</span><small class="meta">${esc(x.how||"")}${x.rd?` · ยก ${x.rd}`:""} · ปี ${x.s} สัปดาห์ ${x.w}</small></div>`).join("")}</div>`:`<p class="meta">ยังไม่มีบันทึกไฟต์</p>`}</div>`;}
{const r0=relHTML;relHTML=function(f){return dsHas(f)?dossierHTML(f):r0.apply(this,arguments);};}
/* the booking card's intel strip links to the dossier, and the tape adds the style read */
{const i0=intelHTML;intelHTML=function(op){const h=i0.apply(this,arguments);if(!dsHas(op))return h;
  const link=`<button class="linkbtn dslink" data-act="fighter" data-id="${op.id}" data-v="rel">📜 แฟ้มประวัติ ${op.rec?rec(op):""}</button>`;
  const tp=typeof scouted==="function"&&scouted(op.id)?`<small class="meta dstape">สไตล์ตอนนี้ ${FSTYLE[fightStyle(op)]||""} · สายที่แก้ทาง ${dsCounters(op).map(s=>FSTYLE[s]).join(", ")}${op.adapt?` · ⚠ เพิ่งซ้อมแก้ทาง${FSTYLE[op.adapt.vs]||""}`:""}</small>`:"";
  return h+tp+link;};}
if(typeof module!=="undefined")module.exports={dsBio,dsRec};
