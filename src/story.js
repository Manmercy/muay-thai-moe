// ================= MUAY THAI MOE — STORY & DATING CONTENT =================
// Scene step: {n:speaker, f:face, t:text|fn} | {choice:[{t,fx,then:[...]}]} | {fx:fn} | {bg:key}
// v1.38: rotate through variants so recurring scenes do not repeat word for word
const vary=(key,arr)=>{if(typeof G==="undefined"||!G)return arr[0];G.vary=G.vary||{};const i=G.vary[key]||0;G.vary[key]=i+1;return arr[i%arr.length];};
const ME=G=>G.player.name,
 // v1.41: the girls call you "ผู้จัดการ" — your name slips out now and then once close, and always once very close
 MEM=(G,k)=>{G.mem=G.mem||{};G.mem[k]=absWeek(G);}, HAS=(G,k,gap)=>G.mem&&G.mem[k]!==undefined&&absWeek(G)-G.mem[k]>=(gap||0),
 CALL=(G,id)=>{const f=G.F[id],b=f?f.bond||0:0;if(isLov(G,id)||b>=75)return G.player.name;if(b>=40&&Math.random()<.35)return G.player.name;return "ผู้จัดการ";}, PR=G=>G.player.gender==="m"?"ผม":"ฉัน", PA=G=>G.player.gender==="m"?"ครับ":"ค่ะ";
const SPK={kati:{name:"กะทิ",color:"#e23b4e"},mali:{name:"มะลิ",color:"#4a7fe0"},rin:{name:"ริน",color:"#3fae6a"},
  ploy:{name:"พลอย",color:"#9b62e0"},fah:{name:"ฟ้า",color:"#e7b443"},pailin:{name:"ไพลิน",color:"#8e4ac3"},baibua:{name:"ใบบัว",color:"#e86fa0"},tabtim:{name:"ทับทิม",color:"#d23246"},alicia:{name:"อลิเซีย",color:"#2f62c8"},chaba:{name:"ชบา",color:"#1f9a7a"},lada:{name:"ลดา",color:"#3ddc84"},coach:{get name(){return typeof coachNm==="function"?coachNm():"ครูแดง";},get color(){return typeof qCoachOn==="function"&&qCoachOn()?"#2fb7a8":"#c98a5a";}},nar:{name:""},me:{name:"(คุณ)"}};
const HONOR_LABEL={local:"แชมป์รอบตำบล",district:"แชมป์รอบอำเภอ",province:"แชมป์จังหวัด",belt:"แชมป์เวทีท่าแพ",defense:"ป้องกันแชมป์เวทีท่าแพ",dm:"แชมป์ Death Match",rg_north:"ถ้วยเจ้าภาคเหนือ",rg_isan:"ถ้วยเจ้าภาคอีสาน",rg_central:"ถ้วยเจ้าภาคกลาง",rg_south:"ถ้วยเจ้าภาคใต้",rgnat:"แชมป์ระดับประเทศ · ศึกชิงเจ้าสี่ภาค",rgbelt:"เข็มขัดแชมป์จังหวัด"};
function honorLabel(kind,venue){if(kind==="rgbelt"&&venue&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[venue])return "เข็มขัดแชมป์จังหวัด"+ROAD_DEST[venue].name;if(venue&&typeof STADIUMS!=="undefined"&&STADIUMS[venue]&&(kind==="belt"||kind==="defense"))return (kind==="belt"?"แชมป์":"ป้องกันแชมป์")+STADIUMS[venue].name;return HONOR_LABEL[kind]||"แชมป์";}
/* v1.91.14 (Man): a real award ceremony — the commentator calls the name, fireworks, the celebration song, and lines that change with
   the fighter, the kind of win and how many times she has done it. Picks are fixed per award (same save, same lines) */
const HON_GIRLS=["kati","mali","rin","ploy","fah"];
const HON_CALL={
 title:[(N,L,D)=>`เข้าแล้วครับท่านผู้ชม! ${N}! ${N} จากค่ายศิริชัย! ${L} รุ่น ${D} คนใหม่ ชื่อนี้ต้องจำไว้ให้ดีครับ!`,
  (N,L,D)=>`จบแล้วครับ! คืนนี้ไม่มีใครหยุดเธอได้! ขอเสียงปรบมือดัง ๆ ให้ ${N} ${L} รุ่น ${D}!`,
  (N,L,D)=>`ท่านผู้ชมครับ ประวัติศาสตร์เกิดขึ้นตรงหน้าเราแล้ว! ${N}! ค่ายศิริชัย! ${L}!`,
  (N,L,D)=>`เสียงเชียร์ดังไปถึงหลังสนามแล้วครับ! ${N} คว้า${L} รุ่น ${D} ไปครองได้สำเร็จ!`,
  (N,L,D)=>`ใครยังไม่รู้จักชื่อนี้ จำไว้เลยครับ… ${N}! ${L} รุ่น ${D} จากค่ายเล็ก ๆ ที่ชื่อศิริชัย!`],
 defense:[(N,L,D,k,V)=>`ยังเป็นของเธอครับท่านผู้ชม! ${N} ป้องกันแชมป์${V}ได้เป็นครั้งที่ ${k}! เข็มขัดเส้นนี้ยังไม่ยอมไปไหน!`,
  (N,L,D,k)=>`ใครคิดจะมาเอาเข็มขัดไปจากเธอ คืนนี้ได้คำตอบแล้วครับ! ${N} ป้องกันสำเร็จครั้งที่ ${k}!`,
  (N,L,D,k,V)=>`แชมป์ก็คือแชมป์ครับ! ${N} ยังยืนอยู่บนจุดสูงสุดของ${V} ป้องกันได้ ${k} ครั้งแล้ว!`],
 ranked:[(N,L,D,k,V,R)=>`สรุปคะแนนทั้งรอบ${R}ครับ อันดับหนึ่งได้แก่… ${N} จากค่ายศิริชัย!`,
  (N,L,D)=>`ชกมาทั้งรอบ ไม่มีใครเก็บคะแนนได้มากกว่าเธอครับ! ${N}! ${L} รุ่น ${D}!`]};
const HON_FX={title:["พลุดอกแรกพุ่งขึ้นฟ้าเหนือเวที แตกเป็นดอกสีทองดังสนั่น ตามมาอีกสาม สี่ ห้าดอก",
  "วงปี่กลองเปลี่ยนเป็นเพลงฉลอง พลุสีแดงทองแตกเหนือหลังคาสนาม คนดูลุกขึ้นยืนทั้งอัฒจันทร์",
  "กระดาษสีทองโปรยลงมาพร้อมพลุชุดใหญ่ เด็ก ๆ ขอบเวทีกรี๊ดตามทุกดอกที่แตก"],
 ranked:["ไฟเย็นจุดขึ้นรอบเวที กลองยาวตีรับ คนในตลาดหยุดเดินมามุงดู",
  "พลุลูกเล็กสองสามลูกดังป้อกแป้กหลังสนาม วงกลองยาวบรรเลงเพลงฉลองให้"]};
const HON_GIVE={belt:(N)=>`กรรมการคาดเข็มขัดให้${N}ใต้แสงไฟ เธอยกมันขึ้นเหนือศีรษะทั้งสองมือ`,cup:(N)=>`ประธานยื่นถ้วยให้${N} เธอชูถ้วยขึ้นสุดแขนให้คนดูทุกฝั่ง`};
const HON_SAY={
 kati:{first:["ปู่คะ… หนูได้เข็มขัดแล้วนะคะ! หนูจะเอาไปวางไว้หน้ารูปปู่เลย!","หนูทำได้แล้วค่ะ! ทุกคนช่วยหนูมาตลอด เข็มขัดเส้นนี้เป็นของทั้งค่ายนะคะ!"],
  def:["ยังไม่ปล่อยค่ะ! ใครอยากได้ต้องผ่านหนูไปก่อน!","เข็มขัดของปู่ยังอยู่ที่ค่ายเราค่ะ! ครั้งหน้าก็จะเหมือนเดิม!"],
  rank:["อันดับหนึ่งเลยเหรอคะ! หนูนึกว่ากรรมการอ่านชื่อผิด!"]},
 mali:{first:["ได้แล้วค่ะ~! แม่ต้องดูไลฟ์อยู่แน่เลย มะลิจะโทรไปอวดยายด้วย~","เข็มขัดหนักกว่าที่คิดอีกค่ะ~ แต่มะลิจะไม่วางลงเลยคืนนี้~"],
  def:["ยังเป็นของมะลิอยู่ค่ะ~ หายใจทันทุกยกเลย~","ใครท้ามาอีกก็ได้นะคะ~ มะลิเต้นรอบเวทีรอแล้ว~"],
  rank:["อันดับหนึ่งเหรอคะ~ งั้นคืนนี้ขอขนมครกสองถาดนะคะ~"]},
 rin:{first:["ตามที่คำนวณไว้ค่ะ… ไม่สิ ดีกว่าที่คำนวณไว้ 12 เปอร์เซ็นต์ ขอบคุณทุกคนนะคะ","ข้อมูลไม่เคยบอกฉันว่าตรงนี้จะรู้สึกแบบนี้… ขอบคุณค่ะ"],
  def:["ป้องกันสำเร็จค่ะ สถิติตอนนี้ดีขึ้นอีกหนึ่งบรรทัดแล้ว","ฉันอ่านเกมเขาขาดตั้งแต่ยกสองค่ะ เข็มขัดเลยยังอยู่ที่เดิม"],
  rank:["คะแนนรวมสูงสุดค่ะ ฉันจดไว้ทุกยก ตรงกับกรรมการทุกแต้ม"]},
 ploy:{first:["…หนักดีนะ เข็มขัดในนามค่ายศิริชัย พี่จะใส่ให้สมชื่อ","เคยได้มาหลายเส้น แต่เส้นนี้ได้มากับคนที่ชอบ… มันไม่เหมือนกันเลย"],
  def:["ยังไม่ถึงเวลาส่งต่อหรอก ใครอยากได้ก็ซ้อมมาใหม่","ป้องกันได้อีกครั้ง… เถ้าแก่เสือคงดูอยู่ล่ะมั้ง"],
  rank:["อันดับหนึ่งก็ดี แต่ฉันอยากได้เข็มขัดมากกว่านะ"]},
 fah:{first:["ฟ้าทำได้แล้ว!! ทุกคนเห็นไหม! ฟ้าบอกแล้วว่าฟ้าทำได้!","เย้!! ฟ้าจะใส่เข็มขัดนี้นอนคืนนี้เลย! ห้ามใครแย่ง!"],
  def:["ยังเป็นของฟ้า!! มาอีกกี่คนก็ไม่ให้!","ฟ้ายังเป็นแชมป์! พรุ่งนี้ฟ้าจะไปวิ่งอวดทั้งตำบล!"],
  rank:["ที่หนึ่ง!! ฟ้าที่หนึ่ง!! ใครจดไว้ให้ฟ้าด้วย!"]},
 _:{first:["เราเอาเข็มขัดกลับค่ายแล้ว! ขอบคุณทุกคนที่เชียร์นะคะ!"],def:["เข็มขัดยังอยู่กับค่ายเรา! ครั้งหน้าก็มาเจอกันได้เลยค่ะ!"],rank:["อันดับหนึ่ง! ขอบคุณทุกคนที่เชียร์นะคะ!"]}};
const HON_CHEER={kati:["ยินดีด้วยนะ! หนูตะโกนจนเสียงแหบไปหมดแล้ว!","ไปเลย! ชูให้สูงอีก! หนูถ่ายรูปไว้ให้แล้ว!"],
 mali:["ยินดีด้วยค่ะ~ มะลิกระโดดจนรองเท้าหลุดไปข้างนึงเลย~","ชูให้สูงอีกค่ะ~ มะลิอยากได้รูปสวย ๆ~"],
 rin:["ยินดีด้วยค่ะ ฉันบันทึกไฟต์นี้เป็นแฟ้มสีทองแล้ว","ตามสถิติ… ช่างมันเถอะ ยินดีด้วยนะคะ"],
 ploy:["ไม่เลวเลยนะ… รอบหน้าพี่จะคว้าเส้นถัดไปบ้าง","ยินดีด้วย ชูให้สูงกว่านี้หน่อย คนข้างหลังยังมองไม่เห็น"],
 fah:["เก่งมาก!! ฟ้าก็จะเอามาให้ได้บ้าง!","ฟ้าขอจับเข็มขัดหน่อย! แค่แป๊บเดียว! นะ ๆ"]};
const HON_COACH=[N=>`จำคืนนี้ไว้ ${N} ชัยชนะครั้งนี้อยู่ในเกียรติประวัติค่ายศิริชัยแล้ว`,
 (N,n)=>`ของในมุมเกียรติยศของค่ายเรามี ${n} ชิ้นแล้ว ปู่ชัยคงยิ้มไม่หุบ`,
 N=>`ฉลองให้เต็มที่คืนนี้ พรุ่งนี้เช้าตีห้าเหมือนเดิมนะ ${N}`,
 N=>`ข้าซ้อมนักมวยมาทั้งชีวิต คืนแบบนี้ไม่เคยชินสักที… เก่งมาก ${N}`];
/* v1.91.544 (Man: "accents and the way the belt is handed over must differ — they are different provinces"): province belts have their own ceremonies in src/rgd_cere.js */
function honorSteps(G,h){if(h.kind==="rgbelt"&&typeof rcSteps==="function"){const S=rcSteps(G,h);if(S)return S;}
  const f=G.F[h.id],N=f.name,label=honorLabel(h.kind,h.venue),ranked=h.kind==="local"||h.kind==="district",def=h.kind==="defense";
  let seed=0;for(const c of String(h.key||h.id+h.week))seed=(seed*31+c.charCodeAt(0))>>>0;const pick=(a,k)=>a[(seed+(k||0)*7)%a.length];
  const V=h.venue&&typeof STADIUMS!=="undefined"&&STADIUMS[h.venue]?STADIUMS[h.venue].name:(typeof STADIUMS!=="undefined"&&STADIUMS.tha?STADIUMS.tha.name:"เวทีท่าแพ");
  const k=(G.honors||[]).filter(x=>x.kind==="defense"&&x.id===h.id&&x.div===h.div&&(x.venue||null)===(h.venue||null)).length;
  const grp=ranked?"ranked":def?"defense":"title",R=h.kind==="local"?"ตำบล":"อำเภอ";
  const S=[{n:"nar",t:ranked?`คะแนนตลอดรอบ${R}สรุปแล้ว ${N}ขึ้นอันดับหนึ่ง กรรมการเรียกเธอกลับมากลางเวที`:`เสียงระฆังจบ กรรมการชูแขน${N}ขึ้นกลางเวที เสียงเชียร์ดังกลบทุกอย่าง`},
    {n:"npc",who:"นักพากย์",img:"caster_shout",t:pick(HON_CALL[grp])(N,label,h.div,k,V,R)}];
  S.push({n:"nar",t:pick(HON_FX[ranked?"ranked":"title"],1)},{n:"nar",t:(ranked||h.kind==="province"||h.kind==="dm"?HON_GIVE.cup:HON_GIVE.belt)(N)});
  const L=HON_SAY[h.id]||HON_SAY._;S.push({n:h.id,f:"happy",l:"fight",t:pick(ranked?L.rank:def?L.def:L.first,2)});
  const fan=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(fan)S.push({n:fan,f:"happy",l:"casual",t:pick(HON_CHEER[fan],3)});
  const n=(G.honors||[]).filter(x=>G.F[x.id]&&G.F[x.id].camp==="player").length;S.push({n:"coach",t:pick(HON_COACH,4)(N,n)});
  return S;}
// v1.7: bonds deepen by chapter — the ceiling rises as the season's story moves on
const bondCap=G=>100;
// v1.44: bond grows a bit faster, and the girls who join later catch up while still distant
const BOND_MUL=.3,BOND_LATE=["mali","rin"];
const absWeek=G=>((G.season||1)-1)*52+G.week;
const add=(G,id,k,v)=>{const f=G.F[id];if(!f)return;if(k==="bond"&&v>0&&typeof partners==="function"&&LOVE_IDS.includes(id)&&!isPartner(G,id)){const n=partners(G).length;if(n)v*=n>=2?.7:.85;}/* v1.89.11: courting while taken is slower · v1.90.12 (Man): softer, was .75/.6 */if(k==="bond"&&v>0)f.lastTouch=absWeek(G);if(k==="bond"&&v>0&&typeof xlIs==="function"&&xlIs(id)&&!xlLov(G,id))v*=XL_SLOW;/* v1.91.124 (Man): Baiyok and Pailin warm up slowly */if(k==="bond"&&v>0)v=Math.max(.5,Math.round(v*BOND_MUL*(BOND_LATE.includes(id)&&(f.bond||0)<50?1.6:1)*2)/2);
  if(k==="bond"){const lv0=heartLv(f).lv;/* v1.86: affection past 100 keeps counting as heart levels (bond itself stays 0–100 for every existing check) */
    if(v>=0){const tot=(f.bond||0)+(f.bondX||0),cap=heartAt(heartCapLv(G));v=tot>=cap?0:Math.min(v,cap-tot);/* v1.89.11: chapter cap, never takes away what she already has */
      const t=(f.bond||0)+v;f.bond=Math.min(100,t);if(t>100)f.bondX=(f.bondX||0)+(t-100);}
    else{let d=-v;const x=Math.min(f.bondX||0,d);if(x>0){f.bondX-=x;d-=x;}if(d>0)f.bond=Math.max(0,(f.bond||0)-d);}
    const lv1=heartLv(f).lv;if(lv1>lv0&&G.F[id].met)G.heartNews=(G.heartNews||[]).concat([{id,lv:lv1,week:G.week}]).slice(-8);return;}
  f[k]=Math.max(0,Math.min(100,f[k]+v));};
/* v1.86: heart levels — Lv.1–10 are the first 100 points (10 per level); past that each level asks a little more, with no ceiling */
/* v1.90: one ladder — the same names as the relationship tiers (คนรู้จัก / เพื่อนร่วมค่าย / คนสนิท / คนพิเศษ), carried on to ♥30; lovers climb their own ladder */
const HEART_TIERS=[[1,"คนรู้จัก"],[3,"เพื่อนร่วมค่าย"],[5,"คนสนิท"],[8,"คนพิเศษ"],[10,"ผูกพันลึก"],[15,"รู้ใจ"],[20,"ขาดกันไม่ได้"],[25,"คนสำคัญที่สุด"],[30,"คู่ใจในสังเวียน"]];
const LOVER_TIERS=[[1,"คนรัก"],[15,"แฟนที่รู้ใจ"],[20,"คู่ที่ขาดกันไม่ได้"],[25,"ว่าที่คู่ชีวิต"],[30,"คู่ชีวิต"]];
const hTot=f=>((f&&f.bond)||0)+((f&&f.bondX)||0);
/* v1.91.475 (Man, 15 Dec: "no switch — the player's own choices decide what each relationship becomes, and with whom"):
   every answer in a bond scene leans her a little towards love (+1) or friendship (-1) — G.lean[id], never shown.
   At closeness 75 + trust 40 a friendship lean gets the promise scene (PACT_EVENTS) instead of a confession; either scene can turn the other way.
   Once she is a sworn friend (G.rel.per[id]="friend") she climbs her own ladder (FRIEND_TIERS) and never confesses; telling her yourself still works. */
const FRIEND_TIERS=[[1,"คนรู้จัก"],[3,"เพื่อนร่วมค่าย"],[5,"คนสนิท"],[8,"เพื่อนรู้ใจ"],[10,"พี่น้องร่วมค่าย"],[15,"พี่น้องที่รู้ใจ"],[20,"ครอบครัวศิริชัย"],[25,"เพื่อนแท้"],[30,"คู่หูในสังเวียน"]];
function relMode(G,id){const R=G&&G.rel;return (R&&id&&R.per&&R.per[id])||"love";}
const leanOf=(G,id)=>(G&&G.lean&&G.lean[id])||0;
function leanAdd(G,id,v){G.lean=G.lean||{};G.lean[id]=Math.max(-6,Math.min(6,(G.lean[id]||0)+v));}
function setFriend(G,id,on){G.rel=G.rel||{};G.rel.per=G.rel.per||{};if(on)G.rel.per[id]="friend";else delete G.rel.per[id];}
const platonic=(G,id)=>relMode(G,id)==="friend";
const isPact=(G,id)=>!!(G&&G.pact&&G.pact[id]!=null);
// relationship state, written to work with a single romance (G.romance) and with several lovers / promises / exes (G.lovers, G.promise, G.exAbs)
function relState(G,id){if(!G||!id)return null;const L=Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);if(L.includes(id))return "lover";
  if(G.promise&&G.promise[id]!=null)return "promise";if(G.exAbs&&G.exAbs[id]!=null)return "ex";const R=G.region;if(R&&R.lov&&R.lov[id]!=null)return "lover";if(R&&R.ex&&R.ex[id]!=null)return "ex";if(G.xlov&&G.xlov[id]!=null)return "lover";if(G.xlex&&G.xlex[id]!=null)return "ex";return null;} /* v1.91.28: regional champions keep their own romance track (G.region.lov / .ex) */
/* v1.89.11: Lv.30 is the top at 1,000 points — each step past 100 asks a little more (15 → 80) */
const HEART_STEPS=[15,20,20,25,30,35,35,40,45,45,50,55,60,60,65,70,75,75,80],HEART_MAX=30,HEART_TOP=1000;
const heartStep=n=>HEART_STEPS[n-11]||0; // points from Lv.n to Lv.n+1, for 11 ≤ n < 30
const heartAt=lv=>lv<=10?(lv-1)*10:100+HEART_STEPS.slice(0,lv-11).reduce((a,b)=>a+b,0);
function heartLv(f){const b=Math.max(0,Math.min(100,(f&&f.bond)||0)),x=Math.max(0,(f&&f.bondX)||0);
  if(b<100){const lv=1+Math.floor(b/10);return {lv,into:b-(lv-1)*10,need:10,total:b};}
  let lv=11,left=x;while(lv<HEART_MAX&&left>=heartStep(lv)){left-=heartStep(lv);lv++;}
  if(lv>=HEART_MAX)return {lv:HEART_MAX,into:1,need:1,total:Math.min(HEART_TOP,100+x),max:true};
  return {lv,into:left,need:heartStep(lv),total:100+x};}
/* v1.89.11: how far hearts can go in each chapter — province Lv.20 · regional Lv.25 · national Lv.28 · international Lv.30 */
const heartCapLv=G=>G&&G.flags&&G.flags.intl?30:G&&G.flags&&G.flags.national?28:G&&G.region?25:20;
const heartCapped=(G,f)=>!!(G&&f)&&(f.bond||0)+(f.bondX||0)>=heartAt(heartCapLv(G));
const HEART_NEXT={20:"ปลดถึง Lv.25 ในบทภาค",25:"ปลดถึง Lv.28 ในบทประเทศ",28:"ปลดถึง Lv.30 ในบทอินเตอร์",30:""};
const heartTier=(lv,id)=>{const st=typeof G!=="undefined"&&G?relState(G,id):null;if(st==="ex")return "เคยคบ";const T=st==="lover"?LOVER_TIERS:id&&typeof G!=="undefined"&&G&&platonic(G,id)?FRIEND_TIERS:HEART_TIERS;
  let n=T[0][1];for(const [m,t] of T)if(lv>=m)n=t;return st==="promise"&&lv>=8&&lv<15?"คนที่สัญญากันไว้":n;};

const EVENTS=[
 {id:"prologue",look:"train",bg:"bus",steps:[
  /* v1.91.573 (Man, 28 Dec: "the opening was cut so short it lost the game's atmosphere — I want 10/10"): the grandfather's letter, the faded sign, Kru Daeng walking out and the silence after the debt are back
     (v1.91.482 had trimmed them), and the evening ends on the temple fair's loudspeakers across the fields: the reason for the first week — train, take the fight, go up. Camera, rain and sound live in opening.js */
  {n:"nar",t:"ฝนเพิ่งหยุด หลังนั่งรถบัสจากกรุงเทพฯ มาทั้งวัน คุณก็มาถึงตำบลเล็ก ๆ ที่เคยอยู่ตอนเด็ก"},
  {n:"nar",bg:"letter",t:"บนเบาะข้าง ๆ มีจดหมายของปู่ ลายมือสั่นเครือ แต่ยังเป็นระเบียบ"},
  {n:"nar",lt:1,t:"“ถึงหลานรัก ถ้าจดหมายนี้ถึงมือหลาน แปลว่าปู่ไปสบายแล้ว”"},
  {n:"nar",lt:1,t:"“ค่ายมวยที่ปู่สร้างมาทั้งชีวิต ปู่ขอฝากไว้กับหลาน”"},
  {n:"nar",lt:1,t:"“ตอนนี้เหลือนักมวยคนเดียว ชื่อกะทิ เด็กคนนี้มีหัวใจนักสู้ ช่วยดูแลเธอด้วยนะ — ปู่ชัย”"},
  {n:"nar",bg:"gymdusk",t:"ป้ายค่ายศิริชัยสีซีดจนแทบอ่านไม่ออก แต่ข้างในยังมีเสียงหมัดกระทบกระสอบ ใครบางคนยังซ้อมอยู่"},
  {vid:"kati_meet"}, /* v1.91.374 (Man): an anime clip of Kati at the heavy bag, turning to see you */
  {n:"kati",f:"surprised",t:"ใครน่ะ! อ๊ะ ขอโทษค่ะ ได้ยินเสียงประตูแล้วตกใจ"},
  /* v1.91.358 (Man): the manager creator is skipped on a first visit, so Kati asks the name here — one box, the default is already filled in */
  {n:"kati",f:"flustered",t:"เดี๋ยวนะ… หลานปู่ชัยใช่ไหมคะ! หนูกะทิไงคะ หนูจำได้แต่หน้า ชื่ออะไรนะคะ?"},
  {ask:"name"},
  {n:"kati",f:"happy",t:G=>`${G.player.name}! ใช่ ๆ ปู่เรียกแบบนี้เลยค่ะ มาพอดีเลย ช่วยดูจังหวะให้หนูสามหมัดนะคะ!`},
  {play:"pbag"}, /* v1.91.567: the bicycle in the ditch is told between the punches */
  {n:"kati",f:"sad",t:"ตอนนี้หนูเป็นนักมวยคนเดียวของค่ายค่ะ คนอื่นย้ายไปพยัคฆ์ทองกันหมดแล้ว"},
  {n:"kati",f:"flustered",t:"แล้ว… คุณจะมาอยู่ที่นี่จริง ๆ เหรอคะ",choice:[
   {t:"ใช่ ปู่ฝากค่ายนี้ไว้ให้ดูแล",fx:G=>add(G,"kati","bond",4),then:[{n:"kati",f:"happy",t:"คุณปู่พูดถึงคุณบ่อยมากเลยค่ะ! ท่านบอกว่าสักวันคุณจะกลับมา"}]},
   {t:"อยากรู้ว่าค่ายนี้ยังไปต่อไหวไหม",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",t:"ไปไหวสิคะ! ขอแค่มีคนเชื่อในค่ายนี้อีกสักคน หนูจะพิสูจน์ให้ดูเอง"}]}]},
  {n:"nar",t:"ชายสูงวัยผมสีดอกเลาเดินออกมาจากหลังค่าย ผ้าขนหนูพาดบ่า แขนยังมีกล้ามแน่นเหมือนคนที่ไม่เคยหยุดซ้อม"},
  {n:"coach",t:"ฉันครูแดง ศิษย์รุ่นแรกของปู่เธอ อยู่ค่ายนี้มาสี่สิบปีแล้ว"},
  {n:"coach",t:"พูดกันตรง ๆ ค่ายติดหนี้อยู่ 120,000 บาท ผ่อนเดือนละ 5,000"},
  {n:"nar",t:"ไม่มีใครพูดอะไรอยู่พักใหญ่ กะทิกำผ้าพันมือแน่นขึ้น แต่ไม่หลบตา"},
  {n:"kati",f:"happy",t:"ถ้าคุณอยู่ หนูก็จะสู้ต่อค่ะ ฝากตัวด้วยนะคะ ผู้จัดการ!"},
  {n:"nar",bg:"camp_night",show:[],t:"ฟ้ามืดแล้ว เสียงลำโพงงานวัดลอยข้ามทุ่งมา"},
  {n:"kati",f:"happy",t:"ผู้จัดการคะ หนูอยากขึ้นเวทีนั้นค่ะ!"},
  {n:"coach",t:"อยากขึ้นชก ก็ต้องซ้อมก่อน พรุ่งนี้เช้าเริ่มกันเลย"},
  {card:"arc1"}]},

 {id:"kati_why",look:"train",when:G=>G.week>=3, /* v1.91.482: week 3, so week 2 opens with one scene (rival_meet) */bg:"night",steps:[
  {n:"nar",t:"สามทุ่มแล้ว ไฟในค่ายยังเปิดอยู่ดวงเดียว กะทิกำลังเตะกระสอบที่ปะด้วยเทปกาว"},
  {n:"me",t:G=>`ดึกแล้วนะ ทำไมยังไม่กลับ`},
  {n:"kati",f:"happy",t:"ซ้อมอีกนิดเดียวค่ะ… ผู้จัดการรู้ไหม ค่ายพยัคฆ์ทองมาชวนหนูตั้งสามรอบ เงินเดือนดีกว่าที่นี่เยอะเลย"},
  {n:"kati",f:"sad",t:"แต่ค่ายนี้เป็นที่แรกที่บอกว่าหนูชกได้ ตอนที่ไม่มีใครเชื่อเลยสักคน"},
  {choice:[
   {t:"ขอบคุณที่อยู่ต่อ ฉันจะไม่ทำให้เธอเสียใจ",fx:G=>{add(G,"kati","trust",6);MEM(G,"kati_promise");},then:[{n:"kati",f:"happy",t:"งั้นหนูจะจำคำนี้ไว้นะคะ ห้ามคืนคำ!"}]},
   {t:"แล้วตัวเธอเองล่ะ อยากชกเพื่ออะไร",fx:G=>add(G,"kati","bond",6),then:[
     {n:"kati",f:"flustered",t:"…ไม่เคยมีใครถามแบบนี้เลยค่ะ"},
     {n:"kati",f:"happy",t:"หนูอยากให้คนเห็นว่าผู้หญิงจากค่ายเก่า ๆ ก็เป็นแชมป์ได้ ไม่ต้องมีเงิน ไม่ต้องมีชื่อเสียง มีแค่หัวใจก็พอ"}]}]}]},

 /* v1.91.438 (Man, 11 Dec): Kati's charm is being ordinary — a shy child who found a friend in Muay Thai when her world broke. Grandpa Chai's first words to her, passed on to a silent kid in her Saturday class */
 {id:"kati_lang",look:"train",when:G=>G.week>=5&&inCamp(G,"kati")&&!!(G.seen&&G.seen.kati_why)&&hAt(G,"kati")>=10,bg:"gym",steps:[
  {n:"nar",t:"เช้าวันเสาร์ คลาสเด็กของกะทิมีเด็กใหม่ เด็กผู้หญิงตัวเล็กยืนกอดกระเป๋าอยู่หลังเสามุมเวที ไม่ยอมพูดกับใครเลยทั้งชั่วโมง"},
  {n:"kati",f:"happy",t:"ไม่เป็นไรค่ะ ปล่อยน้องยืนดูไปก่อน …หนูเคยยืนตรงนั้นมาก่อน"},
  {n:"me",t:G=>`ตรงนั้น? หลังเสาน่ะเหรอ`},
  {n:"kati",f:"sad",t:"ตอนพ่อกับแม่พาหนูมาที่นี่ครั้งแรก หนูไม่พูดกับใครเลยค่ะ ยืนเกาะเสาต้นนั้นทั้งวัน"},
  {n:"nar",t:"ภาพเก่าลอยกลับมา เด็กหญิงตัวเล็กเชือกผูกผมหลุดลุ่ยยืนนิ่งหลังเสา ชายแก่ผมขาวเดินมานั่งยอง ๆ ตรงหน้า ยื่นเป้าล่อให้"},
  {n:"npc",who:"ปู่ชัย",t:"ไม่ต้องพูดก็ได้หลาน มวยน่ะนะ ต้องต่อยกันสองคน ถึงจะเป็นการต่อยมวย"},
  {n:"npc",who:"ปู่ชัย",t:"มันก็เหมือนเป็นภาษานึง ถ้าหนูพูดไม่เก่ง ก็สื่อออกไปด้วยมวยของหนูสิ"},
  {n:"nar",t:"เด็กหญิงต่อยเป้าเบา ๆ หนึ่งที ปู่หัวเราะเสียงดังจนพ่อกับแม่ที่ยืนรออยู่หน้าค่ายหันมามอง"},
  {n:"kati",f:"happy",t:"หมัดแรกของหนูเบามากเลยค่ะ แต่ปู่บอกว่าได้ยินชัดที่สุด"},
  {n:"nar",t:"กะทิลุกไปหยิบเป้าล่อ เดินไปนั่งยอง ๆ ตรงหน้าเด็กคนนั้น"},
  {n:"kati",f:"happy",t:"ไม่ต้องพูดก็ได้นะ มวยน่ะต้องต่อยกันสองคน …ลองบอกพี่ด้วยหมัดดูไหม"},
  {n:"nar",t:"เสียงตุบเบา ๆ ดังขึ้นหนึ่งที กะทิหันมายิ้มให้คุณ กว้างที่สุดตั้งแต่เช้า"},
  {choice:[
   {t:"ปู่คงดีใจที่เธอส่งต่อประโยคนั้น",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",t:"…หนูแค่ยืมคำปู่มาค่ะ แต่ถ้าวันหนึ่งน้องคนนี้ส่งต่ออีก มันก็จะไม่ใช่ของปู่คนเดียวแล้ว"}]},
   {t:"งั้นวันนี้คุยกับฉันด้วยมวยบ้างสิ",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"ได้เลยค่ะ! เย็นนี้ถือเป้าให้หนูสามยกนะคะ หนูมีเรื่องจะพูดเยอะ"}]}]}]},
 /* v1.91.443 (Man: "let people see their charm, lots of it — tie the knots to the relationship and spread them out"): one small early moment per girl at heart 1+, hinting at the side the knot scene opens */
 {id:"kati_blue",look:"train",bg:"camp",when:G=>inCamp(G,"kati")&&G.week>=3&&hAt(G,"kati")>=1,steps:[
  {n:"nar",t:"วิ่งเช้า กะทิพาคุณวิ่งอ้อมท้ายหมู่บ้าน แล้วหยุดหน้าบ้านหลังเล็กสีฟ้าซีด ชิงช้าไม้หน้าบ้านแกว่งเบา ๆ ตามลม"},
  {n:"nar",t:"เธอไขกุญแจ เปิดหน้าต่างสองบาน แล้วล็อกประตูกลับเหมือนเดิม ใช้เวลาไม่ถึงนาที"},
  {n:"kati",f:"happy",l:"casual",bg:"train",t:"แค่แวะเปิดหน้าต่างค่ะ บ้านจะได้หายใจ …ไปต่อกันเถอะ ยังเหลืออีกสามกิโล"},
  {choice:[
   {t:"ไม่ถามอะไร วิ่งต่อข้าง ๆ เธอ",fx:G=>{add(G,"kati","trust",2);},then:[{n:"nar",t:"กะทิวิ่งเร็วขึ้นนิดหนึ่ง แต่หันมายิ้มให้ ยิ้มแบบที่ไม่ต้องอธิบายอะไร"}]},
   {t:"บ้านใครเหรอ",fx:G=>{add(G,"kati","bond",1);},then:[{n:"kati",f:"flustered",l:"casual",bg:"train",t:"…ไว้วันหลังหนูเล่าให้ฟังนะคะ วันนี้ขอวิ่งก่อน"}]}]}]},
 {id:"mali_flowers",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&G.week>=4&&hAt(G,"mali")>=1,steps:[
  {n:"nar",t:"ช่อดอกไม้กับจดหมายวางอยู่หน้าประตูค่าย จ่าหน้าถึงมะลิ เป็นช่อที่สามของเดือนนี้"},
  {n:"kati",f:"surprised",l:"casual",t:"อีกแล้วเหรอ! มะลิมีแฟนคลับเป็นกองทัพเลยนะ!"},
  {n:"mali",f:"happy",l:"casual",t:"ไม่ใช่แฟนคลับหรอกค่ะ~ เขาเห็นมะลิยิ้มแล้วคิดว่ารู้จักมะลิ"},
  {n:"nar",t:"มะลิอ่านจดหมายจนจบอย่างตั้งใจ พับเก็บอย่างดี แล้วเอาดอกไม้ไปไหว้ศาลหน้าค่าย"},
  {choice:[
   {t:"ทำไมไม่ตอบเขาสักคน",fx:G=>{add(G,"mali","bond",1);},then:[{n:"mali",f:"happy",l:"casual",t:"…ถ้าตอบแล้ววันหนึ่งมะลิไม่ยิ้มขึ้นมา เขาจะยังชอบอยู่ไหมคะ ล้อเล่นค่ะ~"}]},
   {t:"อ่านจนจบเลยนะ ใจดีจัง",fx:G=>{add(G,"mali","trust",2);},then:[{n:"mali",f:"flustered",l:"casual",t:"เขาตั้งใจเขียนมา มะลิก็ต้องตั้งใจอ่านสิคะ"}]}]}]},
 {id:"rin_flinch",look:"train",bg:"gym",when:G=>inCamp(G,"rin")&&G.week>=5&&hAt(G,"rin")>=1,steps:[
  {n:"nar",t:"เด็กฝึกคนหนึ่งวิ่งเข้ามาหาริน จะเอาสมุดมาให้ดู รินยกการ์ดขึ้นก่อนจะรู้ตัว แล้วถอยครึ่งก้าว"},
  {n:"rin",f:"flustered",l:"casual",bg:"train",t:"…ขอโทษค่ะ รีเฟล็กซ์ ความเร็วในการตอบสนองของฉันสูงกว่าค่าเฉลี่ยค่ะ"},
  {n:"nar",t:"เด็กหัวเราะแล้ววิ่งไป รินดันแว่นขึ้น มือยังสั่นอยู่นิดหนึ่ง"},
  {choice:[
   {t:"ไม่ต้องอธิบายเป็นตัวเลขก็ได้นะ",fx:G=>{add(G,"rin","trust",2);},then:[{n:"rin",f:"sad",l:"casual",bg:"train",t:"…ค่ะ ไว้วันหนึ่งถ้าอธิบายเป็นคำได้ ฉันจะบอกคุณ"}]},
   {t:"รีเฟล็กซ์ดีมาก เหมาะกับนักมวย",fx:G=>{add(G,"rin","bond",1);},then:[{n:"rin",f:"happy",l:"casual",bg:"train",t:"ใช่ค่ะ …ใช้บนเวทีดีกว่าใช้ข้างล่างเยอะเลย"}]}]}]},
 {id:"fah_hood",look:"casual",bg:"market",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+2&&hAt(G,"fah")>=1,steps:[
  {n:"nar",t:"ฟ้าพาคุณไปซื้อของเข้าครัวค่าย เดินไม่ถึงสิบก้าวก็มีคนทัก ป้าขายผัก ลุงร้านซ่อมรถ พี่ขายน้ำแข็ง"},
  {n:"npc",who:"ป้าขายผัก",t:"อีหนูฟ้า! เอาผักไปด้วยกำนึง ไม่เอาเงิน!"},
  {n:"fah",f:"happy",l:"casual",t:"ป้าเลี้ยงฟ้ามาตั้งแต่ฟ้าล้างจานร้านหมูกระทะ ทั้งย่านนี่แหละ เลี้ยงฟ้ามา"},
  {n:"nar",t:"ฟ้าวางเงินไว้ใต้ตะกร้าผักตอนป้าหันไปทางอื่น แล้วรีบเดินต่อ"},
  {choice:[
   {t:"ฉันเห็นนะ ที่วางเงินไว้",fx:G=>{add(G,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"ไม่ได้วาง! เงินมันหล่นเอง! …อย่าบอกป้านะ"}]},
   {t:"ทุกคนรักเธอเลยนะ",fx:G=>{add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"…ก็คนแก่ ๆ กับเด็ก ๆ ไง ผู้ชายวัยเดียวกันหนีหมด"}]}]}]},
 {id:"ploy_quiet",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+2&&hAt(G,"ploy")>=1,steps:[
  {n:"nar",t:"เช้านี้เด็กฝึกคนหนึ่งเป็นลมกลางรอบวิ่ง ไม่ได้กินข้าวเช้ามาสามวัน ที่บ้านไม่มีเงิน"},
  {n:"nar",t:"วันต่อมามีนมกล่องกับขนมปังวางอยู่ข้างกระเป๋าเด็กคนนั้นทุกเช้า ไม่มีใครเห็นว่าใครวาง"},
  {n:"nar",t:"ยกเว้นคุณที่ตื่นเช้ากว่าปกติวันหนึ่ง แล้วเห็นพลอยวางของแล้วเดินไปวิ่งต่อเฉย ๆ"},
  {n:"ploy",f:"happy",l:"casual",bg:"train",t:"…ไม่ต้องพูดถึงก็ได้ เด็กจะได้ไม่อาย"},
  {choice:[
   {t:"งั้นพรุ่งนี้ฉันซื้อเพิ่มอีกกล่อง",fx:G=>{add(G,"ploy","bond",2);},then:[{n:"ploy",f:"happy",l:"casual",bg:"train",t:"…สองกล่องเลย เด็กอีกคนก็ผอมลง"}]},
   {t:"เธอใส่ใจทุกคนจริง ๆ",fx:G=>{add(G,"ploy","trust",2);},then:[{n:"ploy",f:"flustered",l:"casual",bg:"train",t:"ใส่ใจห่าง ๆ น่ะ ใกล้กว่านี้ฉันไม่ถนัด"}]}]}]},
 {id:"rival_meet",look:"casual",pri:3,when:G=>G.week>=(typeof lean2==="function"&&lean2()&&(G.season||1)===1?3:2),bg:"fair",steps:[ /* v1.91.322 (Man): new players met only Kati for four weeks — Ploy and Fah now show up right after week 1 (nobody joins earlier) */
  {n:"nar",t:"ตลาดนัดคืนวันเสาร์ คุณกับกะทิออกมาซื้อเทปพันมือ แต่กลับเจอคนที่ไม่อยากเจอ"},
  {n:"fah",f:"happy",t:"อ้าว กะทิ ยังไม่ปิดค่ายอีกเหรอ ได้ยินว่าได้ผู้จัดการมือใหม่มาแล้วนี่"},
  {n:"fah",f:"happy",t:G=>`นี่เหรอ หลานลุงชัย… หวังว่าจะรู้นะว่ามวยเขาไม่ได้ชกกันในตารางเอ็กเซล`},
  {n:"kati",f:"angry",t:"ฟ้า! พูดดี ๆ หน่อยสิ"},
  {choice:[
   {t:"งั้นเจอกันบนเวทีแล้วกัน",fx:G=>{add(G,"kati","morale",5);add(G,"kati","trust",3);add(G,"fah","bond",5);},then:[{n:"fah",f:"happy",t:"ฮึ ชอบแบบนี้แฮะ ตรงดี อย่าหนีล่ะ"}]},
   {t:"ค่ายพวกเธอดึงนักมวยไปหมด ยังจะมาเยาะเย้ยอีก",fx:G=>{add(G,"kati","bond",4);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"พวกเขาเลือกเองค่ะ ค่ายเราไม่ได้บังคับใคร"}]}]},
  {n:"ploy",f:"happy",t:"ฉันพลอย กัปตันค่ายพยัคฆ์ทอง ขอโทษแทนฟ้าด้วย เธอพูดไม่คิด"},
  {n:"ploy",f:"happy",t:"แต่มาตรฐานเวทีจังหวัดไม่ได้ต่ำนะคะ หวังว่าค่ายของคุณปู่ชัยจะไม่ทำให้ชื่อท่านเสีย"},
  {n:"nar",t:"สองคนนั้นเดินจากไป กะทิมองแผ่นหลังของพลอยไม่วางตา"},
  {n:"kati",f:"sad",t:"…พี่พลอยอยู่รุ่น A เดียวกับหนู ไม่แพ้ใครมาสามปีแล้ว หนูเคยเจอสองครั้ง แพ้ทั้งสองครั้ง"},
  {n:"kati",f:"angry",t:"พี่เขาเก่งมาตั้งแต่เกิด ส่วนหนูต้องซ้อมสามเท่าถึงจะตามทัน… แต่ปีนี้หนูจะตามให้ทัน!"},
  {fx:G=>{G.F.ploy.met=true;G.F.fah.met=true;}}]},

 {id:"first_student",look:"casual",when:G=>G.week>=3,bg:"camp",steps:[
  {n:"nar",t:"บ่ายวันอาทิตย์ เด็กผู้ชายตัวเล็กคนหนึ่งยืนเกาะรั้วค่าย มือหิ้วถุงมะม่วงมาเต็มถุง"},
  {n:"coach",t:"นั่นลูกป้าแสงร้านข้าวแกง อยากเรียนมวยมานานแล้ว แต่บ้านเขาไม่ค่อยมีเงิน"},
  {n:"nar",t:"เด็กชายยื่นถุงมะม่วงมาให้ \"แม่บอกว่าเดือนนี้ขอจ่ายเป็นมะม่วงก่อนได้ไหมครับ\""},
  {n:"kati",f:"happy",t:"ผู้จัดการคะ ให้หนูสอนเองก็ได้ค่ะ หนูเองก็เริ่มจากไม่มีเงินเหมือนกัน"},
  {choice:[
   {t:"รับเป็นศิษย์ มะม่วงก็นับเป็นค่าเรียน",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);G.rep+=.5;G.stu=Math.min(studentCap(G),(G.stu||1)+2);},then:[
     {n:"kati",f:"flustered",t:"เย้! ศิษย์คนแรกของหนู!"},
     {n:"nar",t:"สัปดาห์ต่อมา ป้าแสงเล่าเรื่องนี้ให้ทั้งตลาดฟัง มีนักเรียนใหม่เดินเข้าค่ายเพิ่มอีกสองคน"}]},
   {t:"ค่ายยังลำบาก ขอเป็นเงินดีกว่า",fx:G=>{G.cash+=600;},then:[
     {n:"nar",t:"ป้าแสงวิ่งไปยืมเงินข้างบ้านมาจ่าย 600 บาท เด็กชายก้มหน้าเดินเข้ายิมเงียบ ๆ"},
     {n:"kati",f:"sad",t:"…ค่ะ"}]}]}]},

 {id:"early_ad",look:"casual",when:G=>G.week>=7,bg:"camp",steps:[
  {n:"nar",t:"ป้าแต๋วร้านส้มตำหน้าวัดเดินถือโทรศัพท์เข้ามาในค่าย"},
  {n:"nar",t:"\"ป้าจะทำคลิปโฆษณาส้มตำปูปลาร้า อยากได้นักมวยค่ายนี้มาเตะครกโชว์สักหน่อย ป้าให้ 2,500 นะ\""},
  {n:"kati",f:"flustered",t:"เตะ…ครกเหรอคะ"},
  {choice:[
   {t:"รับงาน! ค่ายต้องการเงิน",fx:G=>{G.cash+=2500;G.rep+=1;add(G,"kati","fatigue",4);},then:[
     {n:"nar",t:"คลิปกะทิเตะครกแตกกลางอากาศมีคนดูสองแสนวิว ป้าแต๋วขายส้มตำหมดตั้งแต่บ่ายโมง"},
     {n:"kati",f:"happy",t:"ครกนั่นแข็งกว่าคู่ชกบางคนอีกค่ะ"}]},
   {t:"ให้ครูแดงไปแทน",fx:G=>{G.cash+=1200;add(G,"kati","bond",3);},then:[
     {n:"coach",t:"ครูเตะครกได้ แต่ครูจะไม่เต้นนะ บอกไว้ก่อน"},
     {n:"nar",t:"สุดท้ายครูแดงก็เต้น"}]}]}]},

 {id:"mali_meet",look:"fight",when:G=>G.week>=4,bg:"fair_fest",steps:[
  {n:"nar",t:"งานวัดประจำปี เวทีมวยชั่วคราวตั้งอยู่ข้างชิงช้าสวรรค์ เสียงปี่กลองดังไปทั่ว"},
  {n:"nar",t:"นักมวยสาวตัวเล็กผมมัดจุก ติดดอกลั่นทม เตะคู่ต่อสู้ที่ตัวใหญ่กว่าจนต้องถอยร่น"},
  {n:"mali",f:"happy",t:"เย้! ชนะแล้ว~ ขอบคุณทุกคนนะคะ!"},
  {n:"mali",f:"happy",t:G=>`อ้าว คุณมาจากค่ายศิริชัยเหรอคะ? หนูชื่อมะลิค่ะ มาจากต่างจังหวัด ตระเวนชกงานวัดหาเงินส่งที่บ้าน`},
  {n:"mali",f:"sad",t:"ไม่มีค่ายไหนรับหนูหรอกค่ะ เขาว่าตัวเล็กเกินไป ชกเวทีใหญ่ไม่ไหว"},
  {choice:[
   {t:"ค่ายเราเล็ก แต่ฉันจะให้เธอได้ชกจริงจัง",fx:G=>{add(G,"mali","trust",8);add(G,"mali","bond",4);MEM(G,"mali_promise");},then:[{inject:G=>maliEarly(G)?[{n:"mali",f:"flustered",t:"จริงเหรอคะ… งั้นขอหนูชกงานวัดที่รับปากไว้ให้ครบก่อน แล้วหนูจะไปหาถึงค่ายเลยค่ะ!"},{n:"nar",t:"มะลิจดชื่อค่ายศิริชัยไว้หลังใบปิดมวย แล้วขีดเส้นใต้สองเส้น"}]:[{n:"mali",f:"flustered",t:"จริงเหรอคะ… งั้นหนูจะไปดูค่ายนะคะ!"},{n:"nar",t:"รับมะลิเข้าค่ายได้ที่แท็บ ค่าย & การเงิน"}]}]},
   {t:"เตะสวยมาก ไว้เจอกันใหม่",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"happy",t:"แล้วเจอกันนะคะ ถ้าเปลี่ยนใจอยากได้นักมวยตัวจิ๋ว มาหาหนูที่งานวัดได้เลย!"}]}]},
  {fx:G=>{G.F.mali.met=true;if(maliEarly(G))G.flags.maliSoon=1;else G.flags.maliRecruit=true;}}]},
 /* v1.91.569 (Man, 28 Dec): she waited in the queue until week 15 and a player saw nobody but Kati for three months. Now she is met around week 6 and comes to the gate herself when a second wage has always been affordable */
 {id:"mali_come",look:"casual",when:G=>!!(G.flags||{}).maliSoon&&(G.week>=14||(G.season||1)>1)&&G.F.mali.camp==="free",bg:"camp_day",steps:[
  {n:"nar",t:"เช้าวันเสาร์ มีคนตัวเล็กยืนเขย่งอ่านป้ายค่ายอยู่หน้าประตู ผมมัดจุก ติดดอกลั่นทมดอกเดิม"},
  {inject:G=>HAS(G,"mali_promise")?[{n:"mali",f:"happy",l:"casual",t:"มาตามสัญญาแล้วค่ะ~ ชกครบทุกงานวัดแล้ว ชนะหกไฟต์ ได้ไก่ย่างแถมมาสองตัวด้วยนะคะ!"}]:[{n:"mali",f:"happy",l:"casual",t:"หนูผ่านมาแถวนี้พอดีค่ะ~ …ผ่านมาตั้งสองอำเภอ ชนะหกไฟต์ ได้ไก่ย่างแถมมาสองตัวด้วยนะคะ!"}]},
  {n:"kati",f:"surprised",l:"train",t:"ตัวแค่นี้ชนะหกไฟต์เลยเหรอคะ! …แล้วไก่อีกตัวอยู่ไหน"},
  {n:"mali",f:"flustered",l:"casual",t:"อีกตัว… หายไประหว่างทางค่ะ"},
  {n:"nar",t:"มุมปากของมะลิยังมันอยู่นิดหนึ่ง · รับมะลิเข้าค่ายได้ที่แท็บ ค่าย & การเงิน"},
  {fx:G=>{G.flags.maliRecruit=true;G.flags.maliSoon=0;}}]},

 {id:"rin_meet",look:"casual",when:G=>G.week>=14,bg:"camp",steps:[
  {n:"nar",t:"ผู้หญิงใส่แว่นคนหนึ่งยืนอยู่หน้าค่าย ในมือถือแท็บเล็ตที่เปิดคลิปไฟต์ล่าสุดของค่ายคุณ"},
  {n:"rin",f:"happy",t:"สวัสดีค่ะ ฉันริน เคยอยู่ค่ายพยัคฆ์ทอง ลาออกมาเพราะที่นั่นไม่ฟังข้อมูลเลย"},
  {inject:G=>G.seen.rin_note?[{n:"kati",f:"surprised",l:"train",t:"เดี๋ยวนะ… ลายมือในโน้ตไม่ลงชื่อที่เสียบตู้จดหมายเดือนก่อน คือพี่รินเหรอคะ!"},{n:"rin",f:"flustered",t:"…ใช่ค่ะ ฉันอยากรู้ว่าค่ายคุณจะใช้ข้อมูลไหม ผลคือใช้ค่ะ นั่นแหละเหตุผลที่ฉันมาที่นี่"}]:[]},
  {n:"rin",f:"flustered",t:"ไฟต์ล่าสุดของค่ายคุณ ฉันนับได้ว่าเสียจังหวะสวนไป 14 ครั้งในสามยก ถ้าแก้ตรงนี้ได้ ผลจะเปลี่ยน"},
  {n:"rin",f:"happy",t:"ฉันยังอยากชกอยู่ค่ะ และอยากช่วยวิเคราะห์ด้วย ถ้าค่ายคุณจ่ายไหว"},
  {choice:[
   {t:"ค่ายเราเปิดรับคนที่คิดแบบนี้",fx:G=>{add(G,"rin","trust",8);},then:[{n:"rin",f:"happy",t:"ดีค่ะ ไว้คุยเรื่องสัญญากัน"},{n:"nar",t:"รับรินเข้าค่ายได้ที่แท็บ ค่าย & การเงิน"}]},
   {t:"ขอดูงบก่อน",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"happy",t:"สมเหตุสมผลค่ะ ฉันชอบคนที่ไม่ตัดสินใจเพราะอารมณ์"}]}]},
  {fx:G=>{G.F.rin.met=true;G.flags.rinRecruit=true;}}]},

 {id:"first_win",look:"casual",when:G=>!!G.flags.firstWin,bg:"food",steps:[
  {n:"nar",show:[{id:"npc:padaeng"}],t:"คืนนั้นทั้งค่ายไปฉลองที่ร้านข้าวซอยป้าแดง ป้าแดงแถมไข่ต้มให้คนละสองฟอง"},
  {n:G=>G.flags.firstWin,f:"happy",t:"ชนะแล้วค่ะ! ชนะจริง ๆ ด้วย! ขอบคุณที่วางแผนให้นะคะ ผู้จัดการ"},
  {n:"coach",t:"ไฟต์แรกที่ชนะของค่ายในรอบสองปี ปู่ชัยคงยิ้มอยู่ข้างบน"},
  {inject:G=>G.flags.firstWin==="kati"?[{n:"nar",show:[{id:"npc:nun_cheer"}],t:"ประตูร้านเปิดผัวะ หญิงสาวผูกผ้ากันเปื้อนร้านกาแฟวิ่งเข้ามาพร้อมป้ายกระดาษแข็งเขียนตัวโตว่า 'กะทิ ศิริไชย'"},{n:"kati",f:"surprised",t:"นุ่น!! มาจากตลาดเลยเหรอ …แล้วชื่อหนูสะกดผิดอีกแล้ว!"},{n:"kati",f:"happy",t:"ผู้จัดการคะ นี่นุ่น เพื่อนหนูตั้งแต่ ป.1 เขามาเชียร์ทุกไฟต์ แต่ไม่เคยสะกดถูกสักที"},{fx:G=>{(G.flags=G.flags||{}).nunMet=1;}}]:[]},
  {fx:G=>{add(G,G.flags.firstWin,"bond",5);add(G,G.flags.firstWin,"trust",3);}}]},

 {id:"first_loss",look:"fight",when:G=>!!G.flags.firstLoss,bg:"night",steps:[
  {n:"nar",t:"หลังไฟต์ ห้องแต่งตัวเงียบจนได้ยินเสียงพัดลม"},
  {n:G=>G.flags.firstLoss,f:"sad",t:"…ขอโทษค่ะ หนูทำได้ไม่ดี พรุ่งนี้ซ้อมหนักขึ้นได้ไหมคะ"},
  {choice:[
   {t:"พักก่อน แล้วเล่าให้ฟังว่ารู้สึกยังไง",fx:G=>{const id=G.flags.firstLoss;add(G,id,"bond",4);add(G,id,"morale",6);G.F[id].plan={preset:"rest",intensity:"normal"};},
    then:[{n:G=>G.flags.firstLoss,f:"flustered",t:"…ขอบคุณค่ะ แค่มีคนฟังก็โล่งขึ้นเยอะเลย (ตั้งโปรแกรมพักฟื้นให้แล้ว)"}]},
   {t:"ได้ เร่งซ้อมกันเลย",fx:G=>{const id=G.flags.firstLoss;G.F[id].fatigue=Math.min(100,G.F[id].fatigue+10);add(G,id,"trust",-3);add(G,id,"morale",3);G.F[id].plan={preset:"balanced",intensity:"heavy"};},
    then:[{n:G=>G.flags.firstLoss,f:"happy",t:"ค่ะ! …(ยิ้มทั้งที่ยังเหนื่อยอยู่)"}]},
   {t:"มาดูคลิปกับครูแดง หาว่าพลาดตรงไหน",fx:G=>{const id=G.flags.firstLoss;add(G,id,"trust",4);G.F[id].prepBonus=true;},
    then:[{n:"coach",t:"เห็นไหม การ์ดตกทุกครั้งที่ออกหมัดขวา ไฟต์หน้าแก้ตรงนี้ได้ก็รอด (ไฟต์ถัดไปได้โบนัสความพร้อม)"}]}]}]},

 {id:"fatigue_warn",look:"train",when:G=>Object.values(G.F).some(f=>f.camp==="player"&&f.fatigue>=72),bg:"camp",steps:[
  {n:"coach",t:G=>{const f=Object.values(G.F).find(f=>f.camp==="player"&&f.fatigue>=72);G.flags.tiredId=f.id;return `${f.name} ล้าสะสมมากแล้ว ถ้าซ้อมหนักต่อ เสี่ยงบาดเจ็บ`;}},
  {n:G=>G.flags.tiredId,f:"happy",t:"ไม่เป็นไรค่ะ ยังไหว! อีกนิดเดียวก็จะเก่งขึ้นแล้ว"},
  {choice:[
   {t:"สั่งพักหนึ่งสัปดาห์",fx:G=>{const f=G.F[G.flags.tiredId];f.plan={preset:"rest",intensity:"normal"};add(G,f.id,"trust",6);},then:[{n:G=>G.flags.tiredId,f:"flustered",t:"…ก็ได้ค่ะ ขอบคุณที่เป็นห่วงนะคะ"}]},
   {t:"เชื่อใจเธอ ซ้อมต่อ",fx:G=>{add(G,G.flags.tiredId,"morale",4);add(G,G.flags.tiredId,"trust",-2);},then:[{n:"coach",t:"…ก็ได้ แต่ถ้าเจ็บขึ้นมา อย่าโทษใครนะ"}]}]}]},

 {id:"qual_result",look:"fight",when:G=>G.week>=21,bg:"ring",steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const W=q.filter(id=>G.wild&&G.wild[id]&&G.wildDrop&&G.wildDrop[id]&&G.F[G.wildDrop[id]]);
   if(!q.length)return [{n:"coach",t:"ประกาศผลรอบตำบล… ปีนี้ค่ายเราไม่ติดท็อป 4"},{n:"kati",f:"happy",t:"ยังไม่จบค่ะ ไฟต์งานวัดยังหาเงินเข้าค่ายได้ และหนูยังเก่งขึ้นได้อีก ปีหน้าเราจะกลับมา"}];
   const S=[];const ok=q.filter(id=>!W.includes(id));
   if(ok.length)S.push({n:"coach",t:`ประกาศผลรอบตำบล! ${ok.map(id=>G.F[id].name).join(" และ ")} ติดท็อป 4 ได้ไปต่อรอบอำเภอ`});
   for(const id of W){const f=G.F[id],d=G.F[G.wildDrop[id]];
    const rk=(G.wildRank&&G.wildRank[id])||5;
    S.push({n:"coach",t:rk<=5?`${ok.length||W.indexOf(id)>0?"ส่วน":"ประกาศผลรอบตำบล… "}${f.name}จบอันดับห้า คะแนนห่างที่สี่นิดเดียว …เกือบแล้วเชียว`:`${ok.length||W.indexOf(id)>0?"ส่วน":"ประกาศผลรอบตำบล… "}${f.name}จบอันดับ ${rk} …ปีนี้ไม่ติดท็อป 4`},
     {n:"nar",t:`แต่เช้าวันประกาศผล ${d.name}ที่ได้อันดับสี่ ขี่มอเตอร์ไซค์ล้มระหว่างทางไปชั่งน้ำหนัก ข้อเท้าแพลง ไม่เจ็บหนัก แต่ต้องพักสองเดือน`},
     {n:"coach",t:rk<=5?`กรรมการเลยให้สิทธิ์ตกมาที่อันดับห้า …${f.name}ได้ไปต่อรอบอำเภอ ฟลุกก็ฟลุก แต่ได้ไปต่อ`:`คนที่อยู่ระหว่างนั้นติดชกงานอื่นกันหมด กรรมการเลยให้สิทธิ์ไวลด์การ์ดกับค่ายเรา เพราะเห็นว่าชกสนุก …${f.name}ได้ไปต่อรอบอำเภอ ฟลุกก็ฟลุก แต่ได้ไปต่อ`},
     {n:id,f:"flustered",t:`ดีใจแต่ก็ไม่ค่อยดีใจค่ะ… ${d.name}ซ้อมมาทั้งปีเหมือนกัน เดี๋ยวหนูเอาส้มไปเยี่ยมนะคะ`},
     {n:id,f:"angry",t:`ปีหน้าหนูจะเข้ารอบด้วยคะแนนตัวเอง ไม่ต้องรอให้ใครรถล้มอีกแล้ว!`});}
   if(q.includes("kati")&&!W.includes("kati"))S.push({n:"kati",f:"happy",t:"รอบอำเภอแล้ว! หนูจะเอาให้ถึงจังหวัดเลยค่ะ!"});
   return S;}}]},

 /* v1.66: from year 2 qualifying is real — the news, and a soft landing if we miss */
 {id:"qual_year",annual:true,pri:3,look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=21,steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const lead=["kati","mali"].filter(id=>inCamp(G,id));const miss=lead.filter(id=>!q.includes(id));const S=[];
   if(q.length)S.push({n:"coach",t:`ประกาศผลรอบตำบลปีที่ ${yr(G)}! ${q.map(id=>G.F[id].name).join(" และ ")} ติดท็อป 4 ด้วยคะแนนตัวเอง ไม่มีใครต้องรถล้มให้`});
   if(q.includes("kati"))S.push({n:"kati",f:"happy",t:"เข้าเองแล้วค่ะ! ปีนี้ไม่ต้องลุ้นว่าใครจะสละสิทธิ์ หนูจะเอาให้ถึงจังหวัด!"});
   if(!miss.length)return S;
   const m=G.F[miss[0]];
   S.push({n:"coach",t:`${q.length?"ส่วน":"ประกาศผลรอบตำบล… "}${miss.map(id=>G.F[id].name).join(" และ ")}ไม่ติดท็อป 4 ปีนี้ ขาดไปไม่กี่คะแนน`},
    {n:m.id,f:"sad",t:"…ขอโทษนะคะ ผู้จัดการ หนูทำได้ไม่ถึง"},
    {n:"coach",t:"ไม่มีใครต้องขอโทษ ค่ายนี้ปู่ชัยก็เคยตกรอบตำบลมาสามปีติด ปีที่สี่ได้แชมป์จังหวัด"},
    {n:"nar",t:"คืนนั้นลานค่ายเงียบกว่าปกติ จนกลิ่นหมูกระทะลอยมาจากหลังครัว"});
   if(inCamp(G,"mali")&&m.id!=="mali")S.push({n:"mali",f:"happy",t:"หนูเตรียมไว้ตั้งแต่บ่ายแล้วค่ะ แพ้หรือชนะก็ต้องกินข้าวอยู่ดี~"});
   if(inCamp(G,"rin"))S.push({n:"rin",f:"happy",t:"ฉันรวบรวมข้อมูลคู่แข่งปีนี้ไว้หมดแล้ว ปีหน้าเราจะเริ่มก่อนเขาสามเดือน …กินก่อนแล้วค่อยคุยกัน"});
   S.push({n:m.id,f:"happy",t:"…อืม ปีหน้าหนูจะกลับมา ไม่ใช่เพราะต้องแก้มือ แต่เพราะอยากชกกับทุกคนที่นี่ต่อค่ะ"},
    {fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);});}},{n:"nar",t:"(ทุกคนกำลังใจ +5 · ครึ่งปีหลังยังมีไฟต์งานวัด เทศกาล และมินิเกมให้ทำต่อ)"});
   return S;}}]},

 {id:"ploy_river",look:"train",when:G=>G.week>=24&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"เย็นวันหนึ่งริมแม่น้ำ คุณเห็นพลอยนั่งพันมือใหม่อยู่คนเดียว"},
  {n:"nar",t:"ข้างตัวเธอมีนิตยสารมวยวางคว่ำอยู่ ระหว่างหน้ามีปกนิยายรักวัยรุ่นสีชมพูโผล่ออกมาครึ่งเล่ม พลอยรีบดันมันกลับเข้าไป"},
  {n:"ploy",f:"sad",t:"…ผู้จัดการค่ายศิริชัย มาทำอะไรแถวนี้"},
  {n:"ploy",f:"sad",t:"เจ้าของค่ายเราอยากได้แชมป์จังหวัดปีนี้ให้ได้ ถ้าไม่ได้ เขาจะยุบรุ่นน้องผู้หญิงทั้งหมด ฉันเป็นกัปตัน ฉันแพ้ไม่ได้"},
  {choice:[
   {t:"การแบกทุกคนไว้คนเดียว ไม่ใช่หน้าที่เธอคนเดียวนะ",fx:G=>{add(G,"ploy","bond",9);},then:[{n:"ploy",f:"flustered",t:"…คุณนี่แปลกนะ เป็นคู่แข่งแต่พูดเหมือนเป็นห่วง ขอบคุณ"}]},
   {t:"งั้นบนเวที ค่ายเราจะไม่ออมมือ",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"happy",t:"ดี แบบนี้ฉันชอบ อย่าทำให้ฉันผิดหวังล่ะ"}]}]}]},

 {id:"loykrathong",look:"casual",when:G=>G.week>=26,bg:"loy_night",steps:[
  {n:"nar",t:"คืนวันเพ็ญเดือนสิบสอง แม่น้ำเต็มไปด้วยกระทงและแสงเทียน ทั้งค่ายหยุดซ้อมหนึ่งคืน"},
  {n:"coach",t:"ไปเถอะ ไปลอยกระทงกัน ขอให้สิ่งไม่ดีลอยไปกับน้ำ ปีนี้ค่ายเราเจอมาเยอะแล้ว"},
  {n:"nar",t:"คุณจะชวนใครไปลอยกระทงด้วย?"},
  {choiceFn:G=>Object.values(G.F).filter(f=>f.canon&&f.met).map(f=>({t:`ชวน${f.name}`,fx:G2=>{add(G2,f.id,"bond",10);G2.flags.lkWith=f.id;},then:LK_LINES[f.id]}))},
  {fx:G=>{for(const f of Object.values(G.F))if(f.camp==="player")add(G,f.id,"morale",6);}}]},

 {id:"fah_night",look:"casual",when:G=>G.week>=30&&G.F.fah.met,bg:"night",steps:[
  {n:"nar",t:"เที่ยงคืน ร้านสะดวกซื้อหน้าสนามมวย ฟ้านั่งกินบะหมี่ถ้วยอยู่คนเดียว ตาแดงนิด ๆ"},
  {n:"fah",f:"sad",t:"อะไร จะมาหัวเราะเยาะเหรอ… ใครบอกว่าฟ้าร้องไห้ ฝุ่นเข้าตาเฉย ๆ"},
  {n:"fah",f:"sad",t:"ทุกคนชอบฟ้าตอนบุกตอนชนะ แต่วันไหนแพ้ ไม่มีใครถามเลยว่าฟ้าเป็นยังไง เป็นได้แค่ 'ตัวบ้าบิ่น' ของค่าย"},
  {choice:[
   {t:"งั้นฉันถาม ตอนนี้เธอเป็นยังไงบ้าง",fx:G=>add(G,"fah","bond",10),then:[{n:"fah",f:"flustered",t:"…บ้าเหรอ ถามตรง ๆ แบบนี้ใครจะตอบได้ …ก็ไม่ค่อยโอเคหรอก ขอบใจนะ"}]},
   {t:"ความบ้าบิ่นของเธอน่ากลัวที่สุดในรุ่นแล้ว",fx:G=>{add(G,"fah","bond",6);add(G,"fah","morale",8);},then:[{n:"fah",f:"happy",t:"ฮ่า! รู้ตัวด้วยเหรอ งั้นระวังไว้เถอะ ไฟต์หน้าฟ้าจะเอาให้ดู"}]}]}]},

 {id:"mali_family",look:"train",when:G=>G.week>=34&&G.F.mali.camp==="player",bg:"camp",steps:[
  {n:"nar",t:"มะลินั่งคุยโทรศัพท์อยู่หลังค่าย เสียงเบาจนแทบไม่ได้ยิน"},
  {n:"mali",f:"sad",t:"…ไม่เป็นไรค่ะแม่ เดี๋ยวหนูหาเงินส่งไปให้ เดือนนี้หนูชกได้หลายไฟต์ จริง ๆ นะ"},
  {n:"mali",f:"happy",t:"อ๊ะ ผู้จัดการ! ไม่มีอะไรค่ะ ฮ่า ๆ เรื่องที่บ้านนิดหน่อยเอง"},
  {choice:[
   {t:"ค่ายเบิกค่าจ้างล่วงหน้าให้ 5,000 บาท",fx:G=>{G.cash-=5000;add(G,"mali","trust",10);add(G,"mali","bond",6);},then:[{n:"mali",f:"flustered",t:"…หนูจะคืนให้ด้วยไฟต์ที่ชนะนะคะ สัญญา"}]},
   {t:"ไม่ต้องยิ้มตลอดก็ได้ เหนื่อยก็บอกได้นะ",fx:G=>add(G,"mali","bond",8),then:[{n:"mali",f:"sad",t:"…ฮือ ทำไมพูดแบบนี้ล่ะคะ เดี๋ยวหนูก็ร้องจริงหรอก"}]}]}]},

 {id:"rin_plan",look:"train",when:G=>G.week>=38&&G.F.rin.camp==="player",bg:"camp",steps:[
  {n:"rin",f:"sad",t:"แผนของฉันพลาดอีกแล้ว ข้อมูลบอกว่าคู่ต่อสู้จะถอย แต่เธอเดินหน้าเข้ามา"},
  {n:"rin",f:"sad",t:"ถ้าคำนวณไม่ได้ ฉันก็ไม่รู้จะเชื่ออะไร"},
  {choice:[
   {t:"บางครั้งต้องเชื่อสัญชาตญาณตัวเองบ้าง",fx:G=>{add(G,"rin","bond",8);G.F.rin.a.comp=Math.min(stCap(G.F.rin),G.F.rin.a.comp+1);},then:[{n:"rin",f:"flustered",t:"สัญชาตญาณ… ฉันจะลองดูค่ะ ถ้าพลาด คุณรับผิดชอบด้วยนะ"},{n:"nar",t:"ใจนิ่งของริน +1"}]},
   {t:"งั้นวางแผนสำรองไว้สองชั้น",fx:G=>{add(G,"rin","trust",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+1);},then:[{n:"rin",f:"happy",t:"แผน B… แน่นอนค่ะ ฉันชอบวิธีคิดของคุณ"},{n:"nar",t:"ไหวพริบของริน +1"}]}]}]},

 {id:"final_result",look:"fight",when:G=>G.week>=41,bg:"hall",steps:[
  {n:"nar",t:"ศาลากลางจังหวัดประดับธง ป้ายประกาศรายชื่อสี่คนสุดท้ายของแต่ละรุ่นแขวนอยู่หน้าเวที"},
  {n:"coach",t:G=>{const f=[...(G.semis.A||[]),...(G.semis.B||[])].filter(id=>G.F[id].camp==="player");
    return f.length?`ประกาศผลรอบอำเภอ! ${f.map(id=>G.F[id].name).join(" และ ")} ติดสี่คนสุดท้าย ได้ชกรอบรองชิงสัปดาห์ที่ 44 ชนะอีกไฟต์เดียวก็ได้ชิงแชมป์จังหวัด!`:"รอบอำเภอปีนี้เราไปไม่ถึงสี่คนสุดท้าย… แต่ค่ายที่เคยร้างวันนี้มีชื่ออยู่บนกระดานแล้ว ปีหน้าเราจะมาใหม่";}},
  {n:"coach",t:G=>{const s=d=>{const t=G.semis[d]||[];return t.length===4?`${G.F[t[0]].name} vs ${G.F[t[3]].name} · ${G.F[t[1]].name} vs ${G.F[t[2]].name}`:"—";};return `รองชิงรุ่น A: ${s("A")} · รุ่น B: ${s("B")}`;}},
  {n:"kati",f:G=>(G.semis.A||[]).includes("kati")?"happy":"sad",t:G=>(G.semis.A||[]).includes("kati")?"อีกสองไฟต์ค่ะ… อีกแค่สองไฟต์ หนูจะได้ยืนบนเวทีที่คุณปู่เคยยืน":"หนูยังไม่เก่งพอ… แต่หนูจะดูทุกไฟต์ที่เหลือ แล้วจำไว้ให้หมดค่ะ"}]},
 {id:"semi_result",look:"fight",when:G=>G.week>=45,bg:"hall",steps:[
  {n:"coach",t:G=>{const f=[...G.finalists.A,...G.finalists.B].filter(id=>G.F[id].camp==="player");
    return f.length?`จบรอบรองชิง! ${f.map(id=>G.F[id].name).join(" และ ")} ได้เข้าชิงแชมป์จังหวัด สัปดาห์ที่ 49 ห้ายก!`:"รอบรองชิงจบแล้ว ค่ายเราไปไม่ถึงรอบชิง… แต่เรายังมีงานต้องทำต่อ";}},
  {n:"coach",t:G=>{const s=d=>G.finalists[d].map(id=>G.F[id].name).join(" vs ")||"—";return `คู่ชิงรุ่น A: ${s("A")} · คู่ชิงรุ่น B: ${s("B")}`;}}]},

 {id:"kati_ourcamp",look:"train",when:G=>G.week>=46,bg:"night",steps:[
  {n:"nar",t:"กะทิยืนมองป้ายค่ายที่เพิ่งทาสีใหม่ ตัวอักษร 'ศิริชัย' สีแดงสดอีกครั้ง"},
  {n:"kati",f:"happy",t:G=>G.finalists.A.includes("kati")?"อีกไม่กี่วันก็ชิงจังหวัดแล้วนะคะ… ปีที่แล้วตอนนี้ หนูซ้อมอยู่คนเดียวในค่ายที่ไม่มีใครเหลือ":"ปีนี้เราไม่ได้ไปถึงจังหวัด แต่ปีที่แล้วตอนนี้ หนูซ้อมอยู่คนเดียวในค่ายที่ไม่มีใครเหลือ"},
  {n:"kati",f:"flustered",t:"ตอนนี้มีเสียงคน มีเสียงหัวเราะ มีผู้จัดการ… นี่คือค่ายของพวกเราแล้วนะคะ"},
  {choice:[
   {t:"ใช่ ค่ายของพวกเรา",fx:G=>{add(G,"kati","bond",6);add(G,"kati","morale",8);},then:[{n:"kati",f:"happy",t:"อื้อ! ค่ายของพวกเรา!"}]},
   {t:"และเธอคือคนที่ทำให้ค่ายนี้ยังเปิดอยู่",fx:G=>{add(G,"kati","bond",9);},then:[{n:"kati",f:"flustered",t:"เอ๊ะ… พะ พูดแบบนี้หนูทำตัวไม่ถูกเลยนะคะ"}]}]}]},

 {id:"fah_visit",look:"train",when:G=>G.week>=12&&G.F.fah.met,bg:"camp",steps:[
  {n:"nar",t:"เช้าวันจันทร์ มีเสียงมอเตอร์ไซค์เก่า ๆ จอดหน้าค่าย ฟ้าเตะขาตั้ง ก้มลงขันน็อตท่อไอเสียด้วยประแจที่พกไว้ในกระเป๋านวม แล้วค่อยเดินเข้ามา"},
  {n:"fah",f:"happy",t:"ได้ยินว่าค่ายศิริชัยมีกระสอบใบใหม่แล้วนี่ ขอยืมเวทีซ้อมหน่อยสิ… กับกะทิด้วย"},
  {n:"kati",f:"flustered",t:"ห้ะ! มาซ้อมที่ค่ายคู่แข่งเนี่ยนะ!",with:"fah"},
  {choice:[
   {t:"ได้ ซ้อมเบา ๆ สามยก ห้ามจริงจัง",fx:G=>{G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.5);G.F.kati.a.counter=Math.min(stCap(G.F.kati),G.F.kati.a.counter+.3);add(G,"fah","bond",5);(G.flags=G.flags||{}).fahSpar=1;G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},
    then:[{n:"nar",t:"สามยกกลายเป็นหกยก ทั้งคู่ล้มลงนอนหอบกลางเวทีพร้อมกัน"},{n:"fah",f:"happy",t:"ไม่เลวนี่ กะทิ เก่งขึ้นนะ"},{n:"nar",t:"การ์ดและสวนกลับของกะทิดีขึ้น"}]},
   {t:"ไม่ได้ เก็บไว้ชกกันบนเวทีจริง",fx:G=>{add(G,"kati","morale",5);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",t:"ฮ่า! ขี้หวงนี่ ก็ได้ เจอกันบนเวทีแล้วกัน"}]}]}]},
 {id:"pre_qual",look:"train",when:G=>G.week>=17,bg:"night",steps:[
  {n:"coach",t:G=>{const s=["A","B"].flatMap(d=>standings(G,d).map((r,i)=>({...r,pos:i+1}))).filter(r=>r.f.camp==="player");
    return s.length?`อีกสามสัปดาห์ตัดรอบตำบล ตอนนี้ ${s.map(r=>`${r.f.name} อยู่อันดับ ${r.pos}`).join(", ")} ต้องติดท็อป 4`:"อีกสามสัปดาห์ตัดรอบตำบล ต้องเร่งหาไฟต์แล้ว";}},
  {n:"kati",f:"happy",t:"หนูจะไม่ปล่อยให้หลุดค่ะ! ผู้จัดการ วางแผนให้หนูด้วยนะคะ"},
  {n:"coach",t:"ครูแนะนำว่า ถ้ามีไฟต์ใกล้ ๆ ให้ใช้โปรแกรม 'เตรียมไฟต์' หนึ่งสัปดาห์ก่อนชก และดูคลิปคู่ชกที่หน้าค่าย"}]},
 {id:"new_sign",look:"train",when:G=>G.camp&&G.camp.beauty>=4,bg:"camp",steps:[
  {n:"nar",t:"ป้ายค่ายถูกทาสีใหม่ ตัวอักษร 'ศิริชัย' สีแดงสดอีกครั้ง มีคนแวะถ่ายรูปหน้าค่ายด้วย"},
  {n:"kati",f:"happy",t:"ผู้จัดการ! ดูสิคะ ป้ายค่ายเรากลับมาสวยแล้ว! เหมือนตอนหนูมาที่นี่ครั้งแรกเลย"},
  {n:"coach",t:"ค่ายที่ดูมีชีวิต คนก็อยากมาเรียน (รายได้คอร์สดีขึ้นตามความสวยของค่าย)"},{fx:G=>{G.rep+=.5;}}]},
 {id:"night_final",look:"casual",when:G=>G.week>=48&&[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player"),bg:"night",steps:[
  {n:"nar",t:"คืนก่อนชิงแชมป์จังหวัด ทั้งค่ายนั่งกันที่ขอบเวที ไม่มีใครพูดอะไรนาน"},
  {n:"coach",t:"ไม่ว่าพรุ่งนี้จะเป็นยังไง ปีนี้ค่ายศิริชัยกลับมาแล้ว ครูขอบใจทุกคน"},
  {n:"kati",f:"flustered",t:"ผู้จัดการคะ… ขอบคุณที่ไม่ขายค่ายตั้งแต่วันแรกนะคะ"},
  {choice:[{t:"ขอบคุณที่ซ้อมรอฉันอยู่ตรงนี้",fx:G=>{for(const f of roster(G)){add(G,f.id,"morale",10);add(G,f.id,"bond",3);}},then:[{n:"kati",f:"happy",t:"พรุ่งนี้เราไปเอาเข็มขัดกันค่ะ!"}]}]}]},
 {id:"lover_final",look:"fight",when:G=>G.week>=48&&!!lovFinal(G),bg:"ring",
  steps:[{inject:G2=>{const L=lovFinal(G2);if(!L)return [];if(lovSolo(G2))add(G2,L.b.a,"morale",8);return LOVER_FINAL[L.id]||[];}}]},
 // v1.32 fame milestones: something visible happens when the camp's name grows
 // v1.33: the camp itself nudges you toward upgrades, and the coach sits down to talk money
 {id:"up_rope",look:"train",when:G=>G.week>=7&&facTotal(G)<3,bg:"gym",steps:[
  {n:"nar",t:"ผึง! เชือกเวทีเส้นบนขาดกลางคันระหว่างซ้อม กะทิที่พิงเชือกอยู่หงายหลังตกเวทีไปกองกับกระสอบทราย"},
  {n:"kati",f:"flustered",l:"train",t:"หนูไม่เป็นไรค่ะ! …แต่กระสอบทรายแตกแล้วค่ะ ทรายเต็มพื้นเลย"},
  {n:"coach",t:G=>`ของในค่ายมันเก่ากว่าอายุ${ME(G)}อีกนะ ถ้าได้อุปกรณ์ซ้อมใหม่ เด็ก ๆ จะฝึกได้ผลขึ้นเยอะ อัปครบห้าขั้น ค่ายก็จะเลื่อนระดับ ค่าเรียนขึ้นด้วย`},
  {choice:[{t:"ไปดูหน้าอัปเกรดค่าย",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"coach",t:"ดี ดูไว้ก่อน เก็บเงินแล้วค่อยซื้อทีละชิ้น"}]},
   {t:"เอาเทปพันไว้ก่อน",nk:1,then:[{n:"nar",t:"เทปกาวสามม้วนทำหน้าที่ได้ดีเกินคาด …จนถึงสัปดาห์หน้า"}]}]}]},
 {id:"up_full",look:"casual",when:G=>G.week>=10&&studentDemand(G)>studentCap(G)+2&&capWays(G)[0]==="ขยายลานสอนคอร์ส",bg:"camp",steps:[
  {n:"nar",t:"แม่ลูกคู่หนึ่งยืนรออยู่หน้าค่ายตั้งแต่เช้า ลูกชายใส่นวมสีชมพูที่ใหญ่กว่าหัว"},
  {n:"npc",who:"คุณแม่",t:"ลานเต็มแล้วเหรอคะ ลูกอยากเรียนกับพี่ ๆ ที่ออกทีวีมากเลย"},
  {n:"coach",t:"คนอยากมาเรียนเกินที่เรารับไหวแล้ว ขยายลานสอนคอร์ส เงินค่าเรียนจะเข้าทุกสัปดาห์เลยนะ"},
  {choice:[{t:"ไปดูลานสอนคอร์ส",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"nar",t:"เด็กชายนวมชมพูโบกมือลา สัญญาว่าจะกลับมาใหม่"}]},
   {t:"ขอโทษนะ ไว้คราวหน้านะ",nk:1,then:[{n:"nar",t:"เด็กชายพยักหน้า แต่ยังชกลมใส่ประตูค่ายไปตลอดทาง"}]}]}]},
 {id:"up_lv2",look:"casual",when:G=>G.week>=14&&campLevel(G)===1&&facTotal(G)>=3,bg:"gym",steps:[
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}คะ หนูนับดูแล้ว อัปอีก ${5-facTotal(G)} อย่าง ค่ายเราจะเลื่อนเป็นค่ายที่กำลังฟื้นตัวแล้วนะคะ!`},
  {n:"coach",t:"เลื่อนระดับแล้ว ค่าเรียนขึ้นยี่สิบเปอร์เซ็นต์ คนอยากมาเรียนเพิ่ม และจ้างครูผู้ช่วยได้อีกคน ห้องซ้อมก็จะดูดีขึ้น"},
  {n:"kati",f:"happy",l:"casual",t:"แล้วหนูจะได้ซ้อมในห้องที่หลังคาไม่รั่วแล้ว!"}]},
 {id:"up_lv4",look:"casual",when:G=>campLevel(G)>=4,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.4 */
  {n:"nar",t:"ช่างตอกป้ายไม้แกะลายเหนือประตูห้องซ้อม ตู้โชว์เข็มขัดถูกเช็ดจนเงาวับ ธงชาติผืนใหม่ปลิวอยู่ใต้หลังคาสูง"},
  {n:"coach",t:G=>`${ME(G)} ค่ายเราเลื่อนเป็นค่ายมวยครบวงจรแล้ว ค่าเรียนขึ้นอีก คนอยากมาเรียนเพิ่ม จ้างครูผู้ช่วยได้ห้าคน`},
  {n:"coach",t:"แต่ค่าดูแลก็ขึ้นตามนะ ค่ายใหญ่กินเงินมากกว่าค่ายเล็ก หมั่นเปิดดูหน้าการเงินล่ะ"},
  {n:"coach",t:"อีกเรื่อง สปอนเซอร์รายใหญ่เริ่มโทรมาแล้ว ฤดูกาลละหนึ่งราย ไปเลือกได้ที่หน้าการเงิน"},
  {n:"kati",f:"happy",l:"casual",t:"ครูแดง หนูขอเอานวมคู่แรกไปตั้งในตู้โชว์ได้ไหมคะ"},
  {n:"coach",t:"ตั้งข้างเข็มขัดเลย ของแบบนั้นมีค่ากว่าเข็มขัดอีก"}]},
 {id:"up_lv5",look:"casual",when:G=>campLevel(G)>=5,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.5 — Kru Daeng's scene */
  {n:"nar",t:"เย็นวันนั้นสปอตไลท์ดวงใหม่ส่องลงกลางเวที แสงพระอาทิตย์ตกลอดหน้าต่างบานใหญ่ ครูแดงยืนกอดอกอยู่ริมเชือกนานกว่าปกติ"},
  {n:"coach",t:"…ครูอยู่ค่ายนี้มาเกือบทั้งชีวิต ไม่เคยเห็นห้องซ้อมสวยขนาดนี้มาก่อน"},
  {n:"coach",t:G=>`ตอนที่${ME(G)}กลับมา หลังคารั่วสามจุด เงินในบัญชีไม่พอจ่ายค่าไฟ ครูนึกว่าคงต้องปิดค่ายแล้ว`},
  {choice:[{t:"ค่ายมาถึงตรงนี้ได้เพราะครูแดงอยู่ด้วยตลอด",then:[{n:"coach",t:"อย่ามาทำให้คนแก่ซึ้งตอนพระอาทิตย์ตกสิ"},{n:"nar",t:"ครูแดงหันไปเช็ดเชือกเวทีที่ไม่มีฝุ่นสักนิด"}]},
   {t:"นี่แค่เริ่มต้นเท่านั้นเอง",then:[{n:"coach",t:"พูดเหมือนปู่ชัยเปี๊ยบ …ดี ครูชอบ"}]}]},
  {n:"coach",t:"จากนี้ค่ายเราคือค่ายมวยตำนานศิริชัย ใครผ่านหน้าค่ายต้องเหลียวมอง ค่าเรียนขึ้นอีก คนแห่มาสมัคร จ้างครูผู้ช่วยได้หกคน แต่ค่าดูแลก็สูงสุดเหมือนกัน"},
  {n:"coach",t:"ไปบอกเด็ก ๆ ด้วย คืนนี้ครูเลี้ยงข้าวต้มเอง"}]},
 {id:"coach_money",look:"casual",when:G=>G.week>=6&&G.cash<15000&&weeklyNet(G)<0,bg:"camp",steps:[
  {n:"nar",t:"คืนนั้นครูแดงเอาสมุดบัญชีเก่าของปู่ชัยมาวางบนโต๊ะ ตัวเลขแดงเต็มหน้า"},
  {n:"coach",t:G=>`${ME(G)} ฟังครูนะ เงินเราไหลออกมากกว่าเข้าทุกสัปดาห์ ถ้าปล่อยไว้ไม่กี่สัปดาห์ค่ายจะไปไม่รอด`},
  {n:"coach",t:"ทางรอดมีสามทาง รับไฟต์ให้บ่อยขึ้น ไฟต์งานวัดก็ได้ ดูจดหมาย มักมีเงินรอให้กดรับ แล้วก็อัปลานสอนคอร์สให้ค่าเรียนเข้าทุกสัปดาห์"},
  {n:"coach",t:"อีกทางคือเงินกู้หมวกทอง …แต่ครูขอเถอะ ปู่ชัยเคยกู้พวกนั้น ดอกมันกินค่ายไปครึ่งหนึ่ง"},
  {choice:[{t:"เดี๋ยวจะหาทางให้ได้ ครูไม่ต้องห่วง",fx:G=>{G.F.kati.trust=Math.min(100,(G.F.kati.trust||0)+1);},then:[{n:"coach",t:"ครูเชื่อ ปู่ชัยก็เชื่อ"}]},
   {t:"ครูเคยกู้ด้วยเหรอ",nk:1,then:[{n:"coach",t:"…ครั้งเดียว ตอนกะทิเข้า ม.1 ค่าเทอมกับชุดนักเรียนแพง แล้วก็ใช้คืนอยู่สามปี อย่าบอกกะทินะ"}]}]}]},
 {id:"fame20",look:"casual",when:G=>G.rep>=20,bg:"camp",steps:[
  {n:"nar",t:"หนังสือพิมพ์ประจำอำเภอวางอยู่บนโต๊ะหน้าค่าย หัวข่าวเล็ก ๆ: 'ค่ายมวยเก่าศิริชัย กลับมาหายใจอีกครั้ง'"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}! เราอยู่หน้า 3 ข้าง ๆ โฆษณาปุ๋ยเลยค่ะ!`},
  {n:"coach",t:"หน้า 3 ก็คือหน้า 3 คนอ่านเยอะกว่าที่คิดนะ"},
  {inject:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+2);return [{n:"nar",t:"สัปดาห์นั้นมีผู้ปกครองพาเด็กมาสมัครเรียนเพิ่มสองคน"}];}}]},
 {id:"fame36",look:"casual",when:G=>G.rep>=36,bg:"camp",steps:[
  {n:"nar",t:"ทีมข่าวทีวีจังหวัดมาตั้งกล้องหน้าค่ายตั้งแต่เช้า ไฟสปอตไลต์ส่องจนแมวส้มหนีขึ้นหลังคา"},
  {n:"nar",t:G=>`พิธีกรยื่นไมค์มาให้ "คุณ${ME(G)} ผู้จัดการรุ่นใหม่ของค่ายศิริชัย ฝากอะไรถึงแฟนมวยหน่อยครับ"`},
  {choice:[{t:"ขอบคุณทุกคนที่ยังเชื่อในค่ายเล็ก ๆ ค่ายนี้",fx:G=>{G.rep+=1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+6));},then:[{n:"kati",f:"flustered",l:"casual",t:"…ผู้จัดการพูดดีจัง หนูเกือบร้องไห้ออกทีวีแล้ว"}]},
   {t:"ใครอยากเจอค่ายศิริชัย มาเจอกันบนเวที!",fx:G=>{G.rep+=1.5;},then:[{n:"nar",t:"คลิปสัมภาษณ์ถูกแชร์ไปทั่วอำเภอ คอมเมนต์ครึ่งหนึ่งชม อีกครึ่งท้าชก"}]}]}]},
 {id:"fame50",look:"casual",when:G=>G.rep>=50,bg:"camp",steps:[
  {n:"nar",t:"รถตู้สีทองจอดหน้าค่าย ป้ายข้างรถเขียนว่า 'น้ำมันมวยตราช้างสามเศียร'"},
  {n:"npc",who:"ผู้แทนบริษัท",t:G=>`คุณ${ME(G)} ครับ บริษัทอยากเป็นสปอนเซอร์ประจำค่าย สัปดาห์ละ 1,500 บาท ขอแค่ให้นักมวยทาน้ำมันมวยของเราตอนขึ้นชก`},
  {n:"rin",f:"happy",l:"casual",t:"สัญญาดีค่ะ ฉันอ่านครบ 14 หน้าแล้ว ไม่มีข้อไหนแปลก ยกเว้นกลิ่นน้ำมัน"},
  {inject:G=>{G.sponsorWk=Math.max(G.sponsorWk||0,1500);return [{n:"nar",t:"ค่ายได้สปอนเซอร์ประจำ ฿1,500 ทุกสัปดาห์"}];}}]},
 {id:"fame60",look:"casual",when:G=>G.rep>=60,bg:"camp",steps:[
  {n:"nar",t:"เช้าวันจันทร์ ป้ายไม้แกะสลักบานใหญ่มาถึง 'ค่ายมวยดีเด่นประจำจังหวัด' นายอำเภอมาตัดริบบิ้นเอง"},
  {n:"coach",t:G=>`ปู่ชัยเคยฝันว่าจะได้ป้ายนี้ ${ME(G)} ทำให้ฝันนั้นเป็นจริงแล้ว`},
  {n:"kati",f:"happy",l:"casual",t:"หนูจะเช็ดป้ายนี้ทุกเช้าเลยค่ะ! …แล้วถ่ายรูปส่งให้นุ่นดูด้วย"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 /* v1.91.596: the fame steps of Arc 4 (REP_TIERS in engine.js) */
 {id:"fame110",look:"casual",when:G=>(G.repT||0)>=5,bg:"camp",steps:[
  {n:"nar",t:"เช้าวันเสาร์ รถบัสสี่คันจอดเรียงหน้าค่าย ป้ายหน้ารถเขียนไว้คนละภาค แฟนมวยเดินลงมาพร้อมของฝากคนละถุง"},
  {n:"coach",t:"สมัยก่อน คนที่มาค่ายเราเป็นคันรถ มีแต่เจ้าหนี้"},
  {n:"kati",f:"surprised",l:"casual",t:"ไส้อั่ว ไก่ย่าง สายไหม แล้วก็สะตอหนึ่งกระสอบ… พรุ่งนี้หนูต้องชั่งน้ำหนักนะคะ!"},
  {choice:[{t:"เปิดลานให้ทุกคนดูซ้อมทั้งวัน",fx:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+3);roster(G).forEach(f=>f.morale=Math.min(100,(f.morale||0)+6));},then:[{n:"nar",t:"เด็กจากสี่ภาคยืนเกาะเชือกดูซ้อมจนเย็น สามคนขอสมัครเรียนก่อนขึ้นรถกลับ"}]},
   {t:"ตั้งโต๊ะขายเสื้อค่ายหน้ารั้ว",fx:G=>{G.cash+=15000;},then:[{n:"nar",t:"เสื้อค่ายหมดก่อนเที่ยง ได้เงินมา ฿15,000 ตัวสุดท้ายมีคนแย่งกันสองภาค ต้องเป่ายิ้งฉุบ"}]}]}]},
 {id:"fame140",look:"casual",when:G=>(G.repT||0)>=6,bg:"camp",steps:[
  {n:"nar",t:"กล่องไม้ยาวเท่าตัวคนมาส่งถึงค่าย ข้างในเป็นแผนที่ประเทศไทยแกะสลัก มีหมุดทองปักอยู่หมุดเดียว"},
  {n:"nar",t:"หมุดนั้นปักตรงค่ายศิริชัย ใต้แผนที่เขียนว่า 'ค่ายต้นแบบมวยไทยหญิง'"},
  {n:"coach",t:"…ครูขอนั่งดูตรงนี้สักพักนะ ไม่ได้ร้องไห้ ฝุ่นเข้าตา"},
  {n:"kati",f:"happy",l:"casual",t:"แขวนตรงกระสอบทรายได้ไหมคะ วันไหนหนูขี้เกียจเตะ จะได้เงยหน้ามาเจอพอดี"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 {id:"ploy_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="kati"&&b.b==="ploy"),bg:"ring",steps:[
  {n:"nar",t:"ห้องพักนักมวยหลังเวทีจังหวัด กะทิกับพลอยเจอกันที่หน้ากระจกบานเดียวกัน"},
  {n:"ploy",f:"happy",l:"fight",t:"กะทิ ปีนี้เธอเปลี่ยนไปเยอะ… ฉันดูเทปเธอทุกไฟต์เลยรู้ไหม"},
  {n:"kati",f:"surprised",l:"fight",t:"พี่พลอยดูเทปหนูด้วยเหรอคะ"},
  {n:"ploy",f:"sad",l:"fight",t:"ฉันไม่เคยต้องดูเทปใครมาก่อน ทุกอย่างมันง่ายมาตลอด… จนเห็นเธอซ้อมตอนตีห้าทุกวัน"},
  {n:"kati",f:"angry",l:"fight",t:"หนูไม่มีพรสวรรค์แบบพี่ หนูมีแค่วันละยี่สิบชั่วโมงที่ไม่ยอมแพ้ คืนนี้หนูจะเอามันออกมาทั้งหมด!"},
  {n:"ploy",f:"happy",l:"fight",t:"ดี… ฉันจะชกเต็มที่เหมือนกัน เพราะเธอคือคนแรกที่ทำให้ฉันกลัวแพ้"},
  {n:"nar",t:"พลอยหันหลัง เดินออกไปทางเวทีโดยไม่พูดอะไรอีก กะทิมองแผ่นหลังนั้น… แผ่นหลังที่ไล่ตามมาทั้งปี",show:[{id:"kati",f:"angry",l:"fight"},{id:"ploy",back:true}]},
  {n:"kati",f:"angry",l:"fight",t:"คืนนี้… หนูจะไม่มองแผ่นหลังพี่อีกแล้ว"}]},
 {id:"fah_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="mali"&&b.b==="fah"),bg:"ring",steps:[
  {n:"fah",f:"happy",t:"เด็กไชยา ยังยืนอยู่ถึงไฟต์สุดท้ายอีกนะ… ฟ้าชักชอบเธอแล้วสิ"},
  {n:"mali",f:"happy",t:"มะลิจะเตะให้พี่ฟ้าจำไปทั้งชีวิตเลย!"}]},
 {id:"first_class",look:"train",when:G=>G.week>=9,bg:"camp",steps:[
  {n:"nar",t:"เย็นวันเสาร์ เด็ก ๆ ในหมู่บ้านห้าหกคนยืนเกาะรั้วค่าย มองกะทิเตะกระสอบตาไม่กะพริบ"},
  {n:"kati",f:"flustered",l:"train",t:"เจ้าของค่ายคะ… เด็กพวกนั้นมาดูทุกวันเลย ถ้าเราเปิดสอนจริงจัง ค่ายเราจะมีรายได้เพิ่มไหมคะ"},
  {n:"coach",with:"kati",t:"สมัยปู่ชัย ค่ายนี้มีนักเรียนสามสิบคน ค่าเรียนนั่นแหละที่เลี้ยงนักมวยได้ทั้งค่าย ยิ่งชื่อเสียงดี คนยิ่งอยากมาเรียน"},
  {choice:[
   {t:"งั้นเริ่มจากเด็ก ๆ พวกนี้เลย",fx:G=>{G.rep+=.5;add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"เย้! หนูจะสอนไหว้ครูให้ก่อนเลยค่ะ!"}]},
   {t:"ต้องอัปเกรดลานสอนก่อน ถึงจะรับคนได้มากขึ้น",fx:G=>{add(G,"kati","trust",3);},then:[{n:"coach",t:"คิดแบบเจ้าของค่ายแล้วนี่ ไปดูที่หน้าจัดการค่ายได้เลย"}]}]},
  {n:"nar",t:"(รายได้หลักของค่ายมาจากนักเรียน · เพิ่มได้ด้วยชื่อเสียง ลานสอน ป้ายโปรโมท และผู้ช่วยครู)"}]},
 {id:"debt_visit",look:"casual",when:G=>G.week>=28,bg:"camp",steps:[
  {n:"nar",t:"รถเก๋งสีดำจอดหน้าค่าย ชายใส่เสื้อเชิ้ตรีดเรียบถือแฟ้มลงมา เขามาจากสหกรณ์ที่ปู่ชัยเคยกู้เงิน"},
  {n:"coach",t:G=>`เขามาทวงหนี้ที่เหลือ ${fmt(G.debt)} …ปู่ไม่เคยบอกใครเลยว่าเอาเงินก้อนนี้ไปทำอะไร`},
  {n:"kati",f:"sad",l:"casual",with:"coach",t:"หนูรู้ค่ะ… ปู่เอาไปจ่ายค่าผ่าตัดเข่าให้หนู ตอนหนูเจ็บหนักเมื่อสามปีก่อน"},
  {inject:G=>evSeen({id:"debt_page"})?[{n:"kati",f:"sad",l:"casual",with:"coach",t:"หน้าที่หายไปในสมุด… หนูฉีกเองค่ะ หนูไม่อยากให้ใครเห็น"}]:[]},
  {choice:[
   {t:"หนี้นี้เป็นของค่าย เราจะจ่ายด้วยกัน",fx:G=>{add(G,"kati","bond",6);add(G,"kati","trust",5);},then:[{n:"kati",f:"flustered",l:"casual",t:"…ขอบคุณนะคะ หนูจะชนะให้มากกว่านี้ จะได้ปลดหนี้ให้ค่ายเร็ว ๆ"}]},
   {t:"ทำไมไม่เคยบอกใคร",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"เพราะหนูกลัวว่าทุกคนจะมองว่าหนูคือเหตุผลที่ค่ายล่มค่ะ"},{n:"coach",t:"ไม่มีใครคิดแบบนั้นหรอก ปู่เลือกเองว่าอะไรสำคัญกว่า"}]}]}]},
 {id:"tiger_news",look:"fight",when:G=>G.week>=32&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"หนังสือพิมพ์ท้องถิ่นพาดหัว: 'ค่ายพยัคฆ์ทองทุ่มงบ ดึงเทรนเนอร์จากกรุงเทพฯ หวังกวาดแชมป์จังหวัด'"},
  {n:"fah",f:"sad",t:"เห็นข่าวแล้วใช่ไหม… เถ้าแก่จ้างคนมาคุมฟ้าทุกฝีก้าว กินอะไร นอนกี่โมง ต้องรายงานหมด"},
  {n:"fah",f:"happy",with:"kati",t:"แต่ไม่เป็นไร ยิ่งกดดันฟ้ายิ่งชก บอกกะทิด้วยนะ ถ้าเจอกันรอบลึก ๆ ฟ้าไม่ออมมือ"},
  {n:"kati",f:"happy",l:"train",with:"fah",t:"ใครจะให้ออมมือกันล่ะ! เจอกันบนเวทีจังหวัด!"}]},
 {id:"district_mid",look:"train",when:G=>G.week>=36,bg:"night",steps:[
  {n:"nar",t:"เหลืออีกสี่สัปดาห์จะปิดรอบอำเภอ ไฟในค่ายดับหมดแล้ว เหลือแค่โคมดวงเดียวที่ครูแดงนั่งจดตาราง"},
  {n:"coach",t:G=>{const rows=standings(G,"A");const i=rows.findIndex(r=>r.f.camp==="player");return i<0?"ปีนี้เราไม่มีชื่อในรอบอำเภอ แต่ครูยังจดทุกไฟต์ไว้ ปีหน้าจะได้รู้ว่าต้องแก้ตรงไหน":i<4?`ตอนนี้${rows[i].f.name}อยู่อันดับ ${i+1} ถ้ารักษาไว้ได้ในสี่อันดับแรก จะได้ไปรองชิงจังหวัด อย่าเพิ่งเสี่ยงบาดเจ็บ`:`ตอนนี้${rows[i].f.name}อยู่อันดับ ${i+1} ต้องเก็บชัยชนะอีกอย่างน้อยสองไฟต์ถึงจะติดสี่คนสุดท้าย`;}},
  {n:"coach",t:"ปู่ชัยเคยบอกครูว่า 'ค่ายมวยไม่ได้วัดกันที่แชมป์ แต่วัดกันที่คนที่ยังอยู่ด้วยกันตอนแพ้' …ครูเพิ่งเข้าใจตอนนี้แหละ"}]},
];

const LK_LINES={
 kati:[{n:"kati",f:"flustered",t:"ชวนหนูเหรอคะ… ไม่ใช่เพราะหนูเป็นนักมวยคนแรกใช่ไหม? ล้อเล่นค่ะ ไปกันเถอะ!"},{n:"kati",f:"happy",t:"หนูขอให้ปีหน้าค่ายเรามีเสียงหัวเราะเยอะ ๆ แบบคืนนี้ทุกวันเลย"}],
 mali:[{n:"mali",f:"happy",t:"เย้! หนูทำกระทงใบตองเองด้วยนะคะ สวยไหม~"},{n:"mali",f:"flustered",t:"หนูขอให้ที่บ้านสบายดี… แล้วก็ขอให้ได้อยู่ค่ายนี้นาน ๆ ค่ะ"}],
 rin:[{n:"rin",f:"happy",t:"กระทงขนมปังย่อยสลายได้เร็วกว่าโฟมสี่สิบเท่าค่ะ …ขอโทษ เคยชิน"},{n:"rin",f:"flustered",t:"ปีนี้ฉันขออะไรที่คำนวณไม่ได้สักครั้ง… อย่าถามนะคะว่าอะไร"}],
 ploy:[{n:"ploy",f:"flustered",t:"…ชวนคนจากค่ายคู่แข่งมาลอยกระทง ไม่กลัวคนเห็นเหรอ"},{n:"ploy",f:"happy",t:"ขอบคุณนะ ฉันไม่ได้มาเที่ยวงานแบบนี้นานแล้ว ตั้งแต่เป็นกัปตัน"}],
 fah:[{n:"fah",f:"happy",t:"ห๊ะ ชวนฟ้า? กล้าดีนี่! …ก็ได้ แต่ต้องเลี้ยงไส้กรอกอีสานด้วยนะ"},{n:"fah",f:"flustered",t:"ฟ้าขออะไรน่ะเหรอ ความลับ! …แต่อาจจะเกี่ยวกับนายนิดหน่อยก็ได้"}],
};

const BOND_EVENTS={
 kati:{lv1:[{n:"kati",f:"sad",t:"ผู้จัดการคะ… บางทีหนูกลัวว่าถ้าแพ้ คุณจะผิดหวังแล้วไปจากค่ายเหมือนคนอื่น ๆ"},
   {choice:[{t:"ฉันไม่ได้อยู่เพราะเธอชนะ",fx:G=>{add(G,"kati","trust",6);leanAdd(G,"kati",2);},then:[{n:"kati",f:"flustered",t:"จำไว้เลยนะคะ! หนูจะทวงคำนี้ทุกครั้งที่แพ้"}]},
            {t:"ถ้าแพ้ เราก็แพ้ด้วยกัน",fx:G=>{add(G,"kati","bond",4);leanAdd(G,"kati",-2);},then:[{n:"kati",f:"happy",t:"ด้วยกัน! คำนี้ดีจังเลยค่ะ"}]}]}]},
 mali:{lv1:[{n:"mali",f:"sad",t:"รู้ไหมคะ หนูยิ้มตลอดเพราะกลัวว่าถ้าหยุดยิ้ม คนจะเห็นว่าหนูกลัวแค่ไหน"},{n:"mali",f:"flustered",t:"แต่อยู่กับคุณ หนูไม่ต้องพยายามยิ้มก็ได้ แปลกดีนะคะ"},
   {choice:[{t:"งั้นอยู่กับฉัน ไม่ต้องยิ้มก็ได้นะ",fx:G=>leanAdd(G,"mali",2),then:[{n:"mali",f:"flustered",t:"…คุณพูดแบบนี้ หนูยิ่งยิ้มไม่หุบเลยค่ะ"}]},{t:"ทุกคนในค่ายเป็นที่พักใจให้มะลิได้นะ",fx:G=>leanAdd(G,"mali",-2),then:[{n:"mali",f:"happy",t:"อื้อ… ค่ายนี้เหมือนบ้านจริง ๆ ค่ะ"}]}]}]},
 rin:{lv1:[{n:"rin",f:"flustered",t:"ฉันทำสเปรดชีตค่าสถานะของทุกคนในค่ายไว้… รวมถึงคุณด้วย"},{n:"rin",f:"happy",t:"ช่อง 'ความเชื่อใจ' ของคุณ ฉันใส่ค่าสูงสุดไปแล้วค่ะ อย่าทำให้ต้องแก้นะ"},
   {choice:[{t:"ฉันจะไม่ทำให้เธอต้องแก้แน่นอน",fx:G=>leanAdd(G,"rin",2),then:[{n:"rin",f:"flustered",t:"…ฉันจะบันทึกคำสัญญานี้ไว้ด้วยค่ะ"}]},{t:"ช่องของเธอในใจฉันก็ค่าสูงสุดเหมือนกัน",fx:G=>leanAdd(G,"rin",-2),then:[{n:"rin",f:"happy",t:"ข้อมูลสองทางตรงกัน …ดีค่ะ เป็นทีมที่เสถียรมาก"}]}]}]},
 ploy:{lv1:[{n:"ploy",f:"sad",t:"บางทีฉันก็สงสัยว่า ถ้าตอนนั้นฉันเลือกอยู่ค่ายศิริชัยแทนพยัคฆ์ทอง ชีวิตจะเป็นยังไง"},{n:"ploy",f:"happy",t:"…ลืมที่ฉันพูดไปเถอะ แต่ขอบคุณที่ฟัง"},
   {choice:[{t:"ฉันดีใจที่ได้เจอเธอตอนนี้ ไม่ว่าเธออยู่ค่ายไหน",fx:G=>leanAdd(G,"ploy",2),then:[{n:"ploy",f:"flustered",t:"…พูดอะไรแบบนั้น ฉันไม่รู้จะทำหน้ายังไงแล้ว"}]},{t:"ค่ายไหนก็ไม่สำคัญ เธอคุยกับฉันได้เสมอ",fx:G=>leanAdd(G,"ploy",-2),then:[{n:"ploy",f:"happy",t:"งั้นฉันจะโทรมาบ่นบ่อย ๆ ละกัน เตรียมหูไว้"}]}]}]},
 fah:{lv1:[{n:"fah",f:"flustered",t:"นี่ คนอื่นเห็นรอยสักแล้วถอยกันหมด นายกลับเดินเข้ามาดูใกล้ ๆ ลายสักเสือนี่ ยายพาฟ้าไปสักตอนสิบห้านะ"},{n:"fah",f:"happy",t:"ยายบอกว่าเสือไม่ได้แปลว่าดุ แต่แปลว่าปกป้อง… ฟ้ายังทำไม่ค่อยได้เลยแฮะ"},
   {choice:[{t:"ลายนี้เหมาะกับเธอมากเลยนะ",fx:G=>leanAdd(G,"fah",2),then:[{n:"fah",f:"flustered",t:"ห้ะ! ชมลายหรือชมฟ้าเนี่ย ตอบมา!"}]},{t:"เธอก็ปกป้องรุ่นน้องในค่ายอยู่ทุกวันนี่",fx:G=>leanAdd(G,"fah",-2),then:[{n:"fah",f:"happy",t:"เออ ๆ ก็จริง งั้นนายก็อยู่ในรายชื่อที่ฟ้าปกป้องด้วยละกัน"}]}]}]},
};
/* v1.91.436 (Man, 11 Dec: Fah gets the most gifts but the fewest dates per chat — give players a reason to take her out)
   FAH_TREAT: the 7th gift → Fah pays it back at her childhood sausage stall · FAH_YAI: her 2nd date → Grandma calls, Fah goes quiet, promises the old house by the Ping (the ♥15 scene) */
const FAH_TREAT=[{n:"fah",f:"flustered",t:"นี่! นายให้ของฟ้ามาเจ็ดชิ้นแล้วนะ ฟ้านับ! ฟ้าไม่ชอบติดหนี้ใคร"},
 {n:"fah",f:"happy",t:"ไปเดี๋ยวนี้เลย ฟ้าเลี้ยงคืน ไส้กรอกอีสานซุ้มหน้าตลาด ห้ามปฏิเสธ!"},
 {n:"nar",bg:"market",t:"ซุ้มไส้กรอกอีสานเล็ก ๆ หน้าตลาด ฟ้าสั่งให้คุณสองไม้ ของตัวเองห้าไม้ แล้วนับเหรียญจ่ายทีละบาทอย่างตั้งใจ"},
 {n:"fah",f:"happy",t:"ซุ้มนี้ยายพาฟ้ามากินตั้งแต่ตัวเท่านี้ ป้าแม่ค้ายังจำฟ้าได้เลย… ฟ้าไม่เคยพาใครมาหรอกนะ"},
 {n:"fah",f:"flustered",t:"…ไม่ได้แปลว่าอะไรนะ! แค่ใช้หนี้!"},
 {choice:[{t:"งั้นครั้งหน้าฉันเลี้ยงบ้าง",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"ได้! แต่ฟ้าเป็นคนเลือกที่นะ! แล้วห้ามให้ฟ้ารอนานด้วย!"}]},
  {t:"อร่อยจริง ขอบใจนะฟ้า",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"ใช่ไหมล่ะ! ไส้กรอกที่นี่ดีที่สุดในเชียงใหม่ ฟ้าบอกแล้ว!"},
   {n:"nar",t:"ตอนเดินกลับ ฟ้าพูดเบา ๆ โดยไม่หันมามอง \"ครั้งหน้านายชวนฟ้าบ้างสิ… ฟ้าไม่ชวนก่อนสองรอบหรอกนะ\""}]}]}];
const FAH_YAI=[{n:"nar",t:"ระหว่างทางกลับ มือถือในกระเป๋าฟ้าดังขึ้น เสียงเรียกเข้าเป็นเพลงลูกทุ่งเก่ามาก"},
 {n:"fah",f:"angry",t:"ยาย! ฟ้าบอกแล้วไงว่ากดปุ่มเขียวทีเดียวพอ ไม่ต้องกดซ้ำ… ห๊ะ? เปล่า ฟ้าไม่ได้ตะโกน!"},
 {n:"nar",t:"แล้วเสียงฟ้าก็เบาลงทีละนิด จนคุณแทบไม่เชื่อว่าเป็นคนเดียวกัน"},
 {n:"fah",f:"happy",t:"กินแล้วจ้ะ… ไม่เจ็บ… ไม่ได้ทะเลาะกับใคร… แล้วยายกินยาเข่าหรือยัง"},
 {n:"fah",f:"flustered",t:"ยายไม่ต้องห่วงนะ ฟ้ามี… ฟ้ามีคนคอยดูอยู่แล้ว"},
 {n:"nar",t:"ฟ้าเหลือบมองคุณแวบหนึ่ง แล้วรีบวางสาย"},
 {n:"fah",f:"angry",t:"หมายถึงพี่ ๆ ในค่ายต่างหาก! อย่ายิ้มแบบนั้นนะ!"},
 {n:"fah",f:"sad",t:"…ยายใช้มือถือไม่เป็นหรอก แต่โทรมาทุกไฟต์ แล้วก็ทุกครั้งที่ฟ้ากลับดึก กลัวฟ้าไม่กลับบ้าน เพราะเมื่อก่อนเคยมีคนออกจากบ้านไปแล้วไม่กลับมาอีก"},
 {n:"fah",f:"flustered",t:"บ้านเก่าริมปิงที่ฟ้าอยู่ตอนเด็กน่ะ… ถ้านายยังไม่หายไปไหน วันหลังฟ้าจะพาไปดู"},
 {choice:[{t:"ฉันไม่หายไปไหนหรอก",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"พูดแล้วนะ! ฟ้าจำไว้แล้ว ห้ามคืนคำ!"}]},
  {t:"ฝากสวัสดียายด้วยนะ",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"ยายต้องถามแน่ว่า 'คนนี้ใคร' แล้วฟ้าจะตอบว่าอะไรล่ะ!"}]}]}];
/* v1.91.475 (Man): a second crossroads at closeness 60 — one answer leans towards love, the other towards friendship (G.lean, hidden) */
const FORK60={
 kati:[{n:"nar",t:"กะทิวิ่งเข้ามาพร้อมโทรศัพท์ นุ่นเพื่อนสนิทของเธอส่งรูปงานแต่งรุ่นพี่ที่ตลาดเช้ามาให้ดู"},{n:"kati",f:"happy",t:"นุ่นถามหนูทุกวันเลยค่ะ ว่าเมื่อไหร่ทิจะพาใครมากินข้าวมันไก่ร้านประจำบ้าง"},{n:"kati",f:"flustered",t:"หนูก็ตอบไปตรง ๆ ว่ายังไม่รู้เลยค่ะ"},
  ["ถ้าวันนั้นมาถึง ฉันอยากเป็นคนที่เธอพาไป","ผู้จัดการ! …พูดแบบนี้ หนูจะเก็บไปคิดทั้งคืนเลยนะคะ"],["พาฉันไปรู้จักนุ่นสิ เพื่อนของกะทิก็เพื่อนของฉัน","จริงนะคะ! นุ่นต้องทำป้ายต้อนรับแน่ …แล้วก็ต้องสะกดผิดอีกแหละ"]],
 mali:[{n:"nar",t:"มะลิยกถาดขนมครกไข่เค็มไชยามาวางตรงหน้าคุณ ควันยังกรุ่น"},{n:"mali",f:"happy",t:"สูตรเมนูเปิดร้านค่ะ! ยังไม่มีใครได้ชิมเลย คุณชิมก่อนนะคะ~"},
  ["ถ้าเปิดร้านเมื่อไหร่ ฉันขอเป็นลูกค้าประจำตลอดชีวิต","…ตลอดชีวิตเลยเหรอคะ งั้นมะลิจะจองโต๊ะริมหน้าต่างไว้ให้ตัวเดียวเลย"],["เรียกทุกคนในค่ายมาชิมด้วยกันสิ อร่อยขนาดนี้","ดีค่ะ! พี่ฟ้าต้องแย่งไม้สุดท้ายแน่ คราวนี้มะลิจะดุจริงนะ~"]],
 rin:[{n:"rin",f:"flustered",t:"ช่วงนี้ฉันนอนไม่ค่อยหลับค่ะ หัวมันคิดวนเรื่องเดิม"},{n:"rin",f:"sad",t:"ไม่ใช่เรื่องไฟต์ด้วย ซึ่งแปลกมากสำหรับฉัน"},
  ["เรื่องอะไร… หรือว่าเรื่องฉัน?","…ไม่ตอบค่ะ ข้อมูลยังไม่พอ"],["งั้นคืนนี้ไปเดินเล่นรอบค่าย คุยไปเรื่อย ๆ กัน","การเดินช่วยลดความเครียดได้จริงค่ะ …ไปค่ะ"]],
 ploy:[{n:"ploy",f:"pout",t:"ถ้าวันหนึ่งฉันล้มนักมวยของคุณได้ คุณจะยังคุยกับฉันเหมือนเดิมไหม"},
  ["ฉันจะยืนรอเธอหลังเวทีเหมือนเดิม","…จำไว้นะ ฉันจะมองหาคุณ"],["คุยสิ แล้วเราจะนั่งวิเคราะห์ไฟต์นั้นด้วยกัน","ฮึ คู่แข่งที่ดีที่สุดก็คือเพื่อนที่ดีที่สุดนี่แหละ"]],
 _ploy:[{n:"nar",t:"พลอยเรียกคุณไปหลังค่าย ชี้พริกต้นเล็กที่เพิ่งออกดอกแรก"},{n:"ploy",f:"happy",t:"ต้นนี้พี่ยังไม่ได้ตั้งชื่อ พ่อขอรูปแปลงผักทุกอาทิตย์ อยากให้มีคนอยู่ในรูปบ้าง"},
  ["ถ่ายคู่กันสองคนสิ ส่งให้พ่อดูเลย","…ส่งไปพ่อต้องโทรมาถามแน่ว่าคนนี้ใคร พี่จะตอบยังไงล่ะ"],["เรียกทุกคนมาถ่ายรูปหมู่หน้าแปลงผักเลย","ดี ฟ้าต้องทำหน้าเสือ มะลิต้องชูสองนิ้ว พ่อชอบแน่"]],
 fah:[{n:"fah",f:"flustered",t:"ยายถามว่านายเป็นใคร ฟ้าต้องตอบว่าอะไรล่ะ"},
  ["บอกยายว่าเป็นคนพิเศษของฟ้าสิ","พูดเองนะ! ฟ้าจะบอกยายจริง ๆ ด้วย!"],["บอกว่าเป็นเพื่อนตายของฟ้า","เพื่อนตาย… ได้! ยายชอบคำนี้แน่"]]};
const fork60Due=(G,id)=>{const f=G.F[id];return !!FORK60[id]&&!!f&&(f.bond||0)>=60&&!!G.seen["b1_"+id]&&!G.seen["f60_"+id]&&!isLovAny(G,id)&&!platonic(G,id);};
function fork60Steps(G,id,look){G.seen["f60_"+id]=true;const L=pk(G,id,FORK60),lines=L.filter(x=>!Array.isArray(x)),[a,b]=L.filter(Array.isArray);
  return [...lines.map(x=>({l:look,...x})),{choice:[{t:a[0],fx:G2=>leanAdd(G2,id,2),then:[{n:id,f:"flustered",l:look,t:a[1]}]},{t:b[0],fx:G2=>leanAdd(G2,id,-2),then:[{n:id,f:"happy",l:look,t:b[1]}]}]}];}

/* v1.91.475 (Man: "real choices, not answers picked at random"): small moments at the end of some dates — every other date while she is
   closeness 20–74, not yet a lover or sworn friend. One answer leans towards love (+1), the other towards friendship (-1). Six, in turn, per girl. */
const DATE_MOM=[
 {t:n=>`ขากลับ ฝนตกปรอย ๆ มีร่มอยู่คันเดียว`,a:["กางร่มให้เธอ ตัวเองเปียกครึ่งหนึ่งก็ไม่เป็นไร",n=>`${n}เหลือบมองไหล่คุณที่เปียก แล้วขยับเข้ามาใกล้อีกนิดโดยไม่พูดอะไร`],b:["วิ่งฝ่าฝนกลับค่ายด้วยกัน แข่งกันใครถึงก่อน",n=>`ถึงค่ายทั้งคู่เปียกโชก ${n}หัวเราะจนต้องนั่งลงที่ระเบียง`]},
 {t:n=>`แม่ค้าดอกไม้ริมทางยื่นกุหลาบมาให้ดู`,a:["ซื้อดอกหนึ่งให้เธอ",n=>`${n}รับไว้ แล้วเงียบไปตลอดทาง ถือดอกไม้ไว้ระวังกว่าถือนวม`],b:["ซื้อพวงใหญ่ไปปักโรงอาหารค่าย",n=>`${n}ช่วยถือพวงที่ใหญ่กว่า บอกว่าค่ายจะได้ดูสดชื่นขึ้น`]},
 {t:n=>`ร้านมีโต๊ะว่างสองโต๊ะ โต๊ะเล็กริมหน้าต่าง กับโต๊ะยาวกลางร้าน`,a:["นั่งโต๊ะเล็กริมหน้าต่าง",n=>`แสงเย็นส่องโต๊ะพอดี ${n}ไม่ค่อยพูด แต่ยิ้มอยู่ทั้งมื้อ`],b:["นั่งโต๊ะยาว เผื่อคนในค่ายแวะมาสมทบ",n=>`ครูแดงแวะมาจริง ๆ โต๊ะยาวเต็มไปด้วยเสียงหัวเราะ ${n}เล่าเรื่องในค่ายไม่หยุด`]},
 {t:n=>`ก่อนแยกกัน ${n}ถามว่าวันนี้สนุกไหม`,a:["สนุกที่สุด เพราะได้มากับเธอ",n=>`${n}หันหน้าหนีเร็วมาก แต่หูแดงทั้งสองข้าง`],b:["สนุก ครั้งหน้าชวนคนอื่นมาด้วยนะ",n=>`${n}พยักหน้า แล้วนับนิ้วว่าจะชวนใครบ้าง`]},
 {t:n=>`ก่อนกลับ อยากได้รูปที่ระลึกสักใบ`,a:["เซลฟีกันสองคน",n=>`${n}ขยับเข้ามาให้ติดกล้อง แล้วขอรูปนั้นไปตั้งเป็นพื้นหลังโทรศัพท์`],b:["ขอให้คนแถวนั้นถ่าย แล้วส่งเข้ากลุ่มค่าย",n=>`กลุ่มแชตค่ายเด้งสติกเกอร์รัว ๆ ${n}หัวเราะอ่านทุกข้อความ`]},
 {t:n=>`ลมหนาวพัดมา ${n}กอดแขนตัวเองแน่น`,a:["ถอดเสื้อคลุมให้เธอ",n=>`${n}ดึงเสื้อคลุมแน่นขึ้น ทั้งที่มันใหญ่เกินตัวไปมาก`],b:["แวะซื้อโอวัลตินร้อน แล้วซื้อไปฝากทุกคนด้วย",n=>`${n}ถือถุงโอวัลตินร้อนสิบแก้ว เดินกลับค่ายอย่างภูมิใจ`]}];
function dateMoment(G,id){const f=G.F[id];if(!LOVE_IDS.includes(id)||isLovAny(G,id)||isPact(G,id)||platonic(G,id))return [];const b=f.bond||0;if(b<20||b>=75)return [];
  f.momN=(f.momN||0)+1;if(f.momN%2)return [];const k=(f.momI||0)%DATE_MOM.length;f.momI=(f.momI||0)+1;const M=DATE_MOM[k],n=f.name;
  return [{n:"nar",t:M.t(n)},{choice:[{t:M.a[0],fx:G2=>leanAdd(G2,id,1),then:[{n:"nar",t:M.a[1](n)}]},{t:M.b[0],fx:G2=>leanAdd(G2,id,-1),then:[{n:"nar",t:M.b[1](n)}]}]}];}
const LOVE_EVENTS={
 kati:[{n:"nar",t:"หลังซ้อมเย็นวันนั้น กะทิเรียกคุณไปนั่งบนขอบเวที แสงไฟสนามเพิ่งดับไปครึ่งหนึ่ง"},
  {n:"kati",f:"flustered",t:"ผู้จัดการคะ… หนูรู้ว่าเราต้องแยกเรื่องงานกับเรื่องส่วนตัว แต่หนูอยากพูดตรง ๆ สักครั้ง"},
  {n:"kati",f:"flustered",t:"หนูชอบคุณค่ะ ไม่ใช่ในฐานะผู้จัดการ"}],
 mali:[{n:"mali",f:"flustered",t:"หนูทำกระเป๋าเงินผ้าไหมให้ค่ะ เย็บเองทั้งคืน… ไม่ใช่ของขอบคุณนะคะ คือ… หนูชอบคุณ"}],
 rin:[{n:"rin",f:"flustered",t:"ฉันคำนวณมาสามสัปดาห์แล้วค่ะ ทุกโมเดลให้ผลเหมือนกันหมด"},{n:"rin",f:"flustered",t:"ฉันชอบคุณ …นี่คือข้อสรุปที่ฉันมั่นใจที่สุดในชีวิต"}],
 ploy:[{n:"ploy",f:"flustered",t:"เราอยู่คนละค่าย และฉันจะไม่ออมมือบนเวทีเด็ดขาด"},{n:"ploy",f:"flustered",t:"แต่นอกเวที… ฉันอยากให้คุณเป็นคนที่ฉันกลับไปหาหลังชก ได้ไหม"}],
 fah:[{n:"fah",f:"flustered",t:"ฟังนะ ฟ้าพูดครั้งเดียว ถ้าหัวเราะจะต่อยจริง"},{n:"fah",f:"flustered",t:"…ฟ้าชอบนาย จบ! ตอบมาเร็ว ๆ!"}],
};
const LOVE_YES={kati:"…จริงเหรอคะ งั้นจากนี้ไป หนูมีเหตุผลที่จะชนะเพิ่มอีกหนึ่งข้อแล้ว",mali:"เย้… เดี๋ยวสิ หนูร้องไห้ทำไมเนี่ย! มีความสุขเกินไปแล้วค่ะ",
  rin:"ผลลัพธ์ตรงกับที่ฉันหวังไว้ …ขอบคุณค่ะ",ploy:"…งั้นหลังไฟต์ต่อไป ฉันจะมาหาคุณ ไม่ว่าจะแพ้หรือชนะ",fah:"…เออ ดีแล้ว! อย่าคิดเปลี่ยนใจล่ะ ฟ้าจำแม่นนะ"};
// ---------- v1.89.11: more than one lover — Valentine catches you, the girls settle it in the ring, breakup from chat, harem route ----------
const LOVE_IDS=["kati","mali","rin","ploy","fah"];
const vx=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy"/"_fah": once she trains at Sirichai */
const lovList=G=>Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);
const isLov=(G,id)=>!!id&&lovList(G).includes(id);
const isProm=(G,id)=>!!(G.promise&&G.promise[id]!=null);
const isEx=(G,id)=>!!(G.exAbs&&G.exAbs[id]!=null);
const exWait=(G,id)=>isEx(G,id)&&absWeek(G)-G.exAbs[id]<12;
const partners=G=>[...new Set([...lovList(G),...Object.keys(G.promise||{}).filter(k=>G.promise[k]!=null)])].filter(k=>G.F&&G.F[k]);
const isPartner=(G,id)=>partners(G).includes(id);
const romOf=(G,id)=>isLov(G,id)&&!inHm(G,id); // lover-only scenes; on the harem route the top scenes give way to group ones
const romFirst=G=>G.harem&&!hmOut(G).length?null:(lovList(G).find(k=>!inHm(G,k))||null);
function setLovers(G,L){G.lovers=[...new Set(L)];G.romance=G.lovers[0]||null;G.romWk=G.romance?((G.lovWk||{})[G.romance]??null):null;}
function takeLover(G,id){setFriend(G,id,false);const solo=!partners(G).some(k=>k!==id)&&!rgLovN(G);if(!solo&&G.mono)delete G.mono;if(G.friendz)delete G.friendz[id];G.lovWk=G.lovWk||{};G.lovWk[id]=absWeek(G);if(G.promise)delete G.promise[id];if(G.exAbs)delete G.exAbs[id];setLovers(G,[...lovList(G),id]);if(solo)add(G,id,"morale",15);if(typeof monoSync==="function")monoSync(G);}
const isAway=(G,id)=>{const f=G&&G.F&&G.F[id];return !!(f&&f.awayAbs!=null&&absWeek(G)<f.awayAbs);};
const awayLeft=(G,id)=>isAway(G,id)?G.F[id].awayAbs-absWeek(G):0;
const awaySpeaks=(G,steps)=>(steps||[]).some(x=>x&&typeof x.n==="string"&&isAway(G,x.n));
function sendAway(G,id,wk,why){const f=G.F[id];if(!f)return;const now=absWeek(G);f.awayAbs=Math.max(isAway(G,id)?f.awayAbs:0,now+wk);f.awayWhy=why;f.awayBack=false;}
const lovFinal=G=>{for(const id of lovList(G)){if(!romOf(G,id)||!LOVER_FINAL[id])continue;const b=G.bookings.find(b=>b.tier==="final"&&G.F[b.a].camp==="player"&&(b.a===id||id==="rin"));if(b)return {id,b};}return null;};
/* v1.89.11: one label — the closeness name until you are together, then what you are to each other (shown under the hearts) */
/* v1.91.68 (Man): one rule for every love interest — the five girls and the regional champions.
   She confesses; "not yet" makes you close friends and she asks again later (the girls on a date ≥2 weeks on, the champions every 13 weeks), up to 3 times.
   After the third "no" she steps back for 6 weeks, then reaches out once herself. And you can always tell her yourself (บอกความรู้สึก): not ready yet → 13 weeks before you can try again */
const LOVE_ASK_MAX=3,LOVE_OFF_WK=6,LOVE_TELL_CD=13;
function befriend(G,id){G.friendz=G.friendz||{};G.friendz[id]=true;G.noCnt=G.noCnt||{};G.noCnt[id]=(G.noCnt[id]||0)+1;if(G.noCnt[id]>=LOVE_ASK_MAX){G.loveOff=G.loveOff||{};G.loveOff[id]=absWeek(G);}}
const noCnt=(G,id)=>(G.noCnt&&G.noCnt[id])||0;
const loveOffLeft=(G,id)=>{const a=G.loveOff&&G.loveOff[id];return a==null?0:Math.max(0,LOVE_OFF_WK-(absWeek(G)-a));};
const isFriendz=(G,id)=>!!(G.friendz&&G.friendz[id]);
const awayWord=(G,id)=>G.F[id].camp==="player"?"หนีไปจากค่าย":"ไม่ติดต่อมา";
/* v1.91.72 (Man): a regional champion who has not joined the camp is not a "camp-mate" yet — that rung reads "friend from another camp" for her */
const RG_CHAMP_IDS=["baibua","tabtim","alicia","chaba"];
const outChamp=f=>!!(f&&(RG_CHAMP_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin")&&f.camp!=="player"); /* v1.91.122: Baiyok / Pailin too */
const tierFor=(n,f)=>{const out=outChamp(f)||(f&&f.camp&&f.camp!=="player");if(n==="เพื่อนร่วมค่าย"&&outChamp(f))return "เพื่อนต่างค่าย";if(out&&n==="พี่น้องร่วมค่าย")return "พี่น้องต่างค่าย";if(out&&n==="ครอบครัวศิริชัย")return "เหมือนครอบครัว";return n;};
function relLabel(G,f,lv,short){return tierFor(relLabel0(G,f,lv,short),f);}
function relLabel0(G,f,lv,short){const id=f&&f.id;if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="train"){const n=awayLeft(G,id);return short?"ไปฝึกวิชา":`ไปฝึกวิชา (อีก ${n} สัปดาห์)`;}
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="branch"){const n=awayLeft(G,id),p=G.F[id].awayBr?"อยู่ค่ายสาขา":"กลับค่ายเก่า";return short?p:`งอน · ${p} (อีก ${n} สัปดาห์)`;} /* v1.91.578 */
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)){const w=G.F[id].awayWhy==="break"?"อกหัก":"งอน";return short?w:`${w} · ${awayWord(G,id)} (อีก ${awayLeft(G,id)} สัปดาห์)`;}
  return relBase(G,f,lv);}
/* the ladder shown in her profile: the same labels, the current step lit — lovers climb their own ladder (LOVER_TIERS) */
const REL_DESC={"เพื่อนรู้ใจ":"เล่าเรื่องที่ไม่เคยเล่าให้ใครฟัง · ทักมาคุยแทบทุกวัน","พี่น้องร่วมค่าย":"กินข้าวโต๊ะเดียวกัน แซวกันได้ทุกเรื่อง","พี่น้องต่างค่าย":"อยู่คนละค่าย แต่สนิทกันเหมือนพี่น้อง","พี่น้องที่รู้ใจ":"แค่มองหน้าก็รู้ว่าวันนี้อีกฝ่ายไหวไหม","ครอบครัวศิริชัย":"ค่ายนี้คือบ้าน และคุณคือครอบครัวของเธอ","เหมือนครอบครัว":"อยู่ที่ไหนก็นับคุณเป็นครอบครัว","เพื่อนแท้":"ไม่ว่าจะแพ้หรือชนะ คนแรกที่เธอมองหาคือคุณ","คู่หูในสังเวียน":"มุมเวทีของเธอมีคุณยืนอยู่เสมอ · เพื่อนกันไปจนแก่","เพื่อนต่างค่าย":"อยู่คนละค่าย แต่ทักแชตมาคุยกันบ้าง","คนรู้จัก":"ยังเรียกคุณว่าผู้จัดการแบบเกร็ง ๆ","เพื่อนร่วมค่าย":"เริ่มคุยเล่น ทักแชตเรื่องทั่วไป","คนสนิท":"บางทีก็หลุดเรียกชื่อคุณ · มีเรื่องส่วนตัวมาเล่า","คนพิเศษ":"เรียกชื่อคุณตลอด",
  "ผูกพันลึก":"ใจตรงกันแทบทุกเรื่อง","รู้ใจ":"แค่มองหน้าก็รู้ว่าคิดอะไร","ขาดกันไม่ได้":"ไม่เจอกันสัปดาห์เดียวก็คิดถึง","คนสำคัญที่สุด":"คุณคือคนที่เธอนึกถึงเป็นคนแรก","คู่ใจในสังเวียน":"ยืนมุมเดียวกันทั้งบนเวทีและนอกเวที",
  "คนรัก":"คบกันอยู่","แฟนที่รู้ใจ":"คบกันมาจนรู้ใจกันทุกเรื่อง","คู่ที่ขาดกันไม่ได้":"อยู่ห่างกันไม่ได้แล้ว","ว่าที่คู่ชีวิต":"เริ่มคุยกันเรื่องอนาคต","คู่ชีวิต":"เดินไปด้วยกันตลอดทาง",
  "คนที่สัญญากันไว้":"สัญญากันไว้แล้ว รอวันที่ได้อยู่ค่ายเดียวกัน","เพื่อนสนิท":"เคยปฏิเสธไปแล้ว แต่ยังเป็นคนสำคัญของกันและกัน","เคยคบ":"เคยคบกัน ตอนนี้ยังอึดอัดกันอยู่บ้าง"};
const REL_BRANCH=[["lover","คนรัก"],["promise","คนที่สัญญากันไว้"],["pact","เพื่อนแท้"],["friend","เพื่อนสนิท"],["ex","เคยคบ"]];
/* what she is to you: lover / promise / ex (relState) or a close friend after you said no */
const relKind=(G,f)=>{const id=f&&f.id;if(!G||!id||!G.F||!G.F[id])return null;const st=relState(G,id);if(st)return st;return !platonic(G,id)&&isFriendz(G,id)&&(G.F[id].bond||0)>=40?"friend":null;};
const isMonoT=(G,f)=>{try{const T=G&&f&&typeof loveTitle==="function"?loveTitle(G,f):null;return !!T&&T.k==="mono";}catch(e){return false;}}; /* v1.91.32: one love after a year — her own label, frame and ring call */
function relBase(G,f,lv){lv=lv!=null?lv:heartLv(f||{}).lv;const k=relKind(G,f);
  if(k==="lover"&&isMonoT(G,f))return "💍 คู่ใจ";
  if(k==="lover")return heartTier(lv,f.id)+" ♥"+(inHm(G,f.id)?" (ฮาเร็ม)":"");if(k==="friend")return "เพื่อนสนิท";if(k)return heartTier(lv,f.id);if(G&&platonic(G,f.id))return heartTier(lv,f.id)+(isPact(G,f.id)?" 🤝":"");return heartTier(lv);}
const relIsStatus=(G,f)=>!!relKind(G,f)||!!(G&&f&&f.id&&isAway(G,f.id));
/* beside the name: only where she is right now */
function relTag(G,f){return "";} /* v1.89.11: everything about the relationship now sits in the one label under the hearts */
// she confesses while you are already with someone — you can tell her the truth
const LOVE_TAKEN={kati:"…อย่างนั้นเองเหรอคะ หนูขอโทษที่พูดออกไป ลืมมันไปนะคะ",mali:"อ๋อ… มีแล้วนี่เอง ไม่เป็นไรค่ะ มะลิยินดีด้วยนะ",
  rin:"ขอบคุณที่บอกตรง ๆ ค่ะ ฉันจะปรับข้อมูลใหม่",ploy:"งั้นพี่จะเก็บคำพูดวันนี้ไว้คนเดียวนะ",fah:"ห้ะ! ทำไมไม่บอกก่อน! …ช่างเถอะ ลืมที่ฟ้าพูดไปซะ!"};
/* v1.90.3: when you last said no — counted in absolute weeks so a "no" late in the year does not block her second ask for most of the next year (old saves kept G.loveNo as the week of the year) */
function noteNo(G,id){G.loveNoAbs=G.loveNoAbs||{};G.loveNoAbs[id]=absWeek(G);if(G.loveNo)delete G.loveNo[id];}
const loveNoGap=(G,id)=>{const a=(G.loveNoAbs||{})[id];if(a!=null)return absWeek(G)-a;const w=(G.loveNo||{})[id];if(w==null)return 99;const d=G.week-w;return d<0?99:d;};
/* v1.90.4: confessions are no longer a sure thing on the next date — once she is ready each date has a 40% chance (the 3rd is certain),
   and after anyone confesses the others wait 4 weeks, so they do not come one a week like clockwork. Only rolled when everything else already says yes. */
const CONF_GAP=4,CONF_P=.4,CONF_MAX=3;
/* the first time she is ready she almost says it and backs off (G._almost) — the real confession comes on a later date: 40% each, certain on the 3rd after */
function confGo(G,id,first){if(platonic(G,id))return false;if(absWeek(G)-(G.lastConfAbs??-99)<CONF_GAP)return false;G.confTry=G.confTry||{};const n=(G.confTry[id]||0)+1;G.confTry[id]=n;
  if(first&&n===1){G._almost=id;return false;}const k=first?n-1:n;
  if(k>=CONF_MAX||Math.random()<CONF_P){G.lastConfAbs=absWeek(G);delete G.confTry[id];return true;}return false;}
const LOVE_ALMOST={kati:[["flustered","ผู้จัดการคะ… หนูมีเรื่องอยากบอกมานานแล้ว คือว่า…"],["happy","…ไม่มีอะไรค่ะ! ลืมไปเถอะนะคะ กลับค่ายกันเถอะ"]],
  mali:[["flustered","เอ่อ… คือมะลิ… มะลิอยากจะบอกว่า…"],["happy","…อยากกินขนมครกอีกถาดค่ะ! ใช่ ๆ ขนมครก!"]],
  rin:[["flustered","ผู้จัดการ ฉันมีข้อสรุปเรื่องหนึ่งที่อยากแจ้งให้ทราบ…"],["pout","…ไม่สิ ข้อมูลยังไม่พอ ขอเก็บไว้ก่อนค่ะ"]],
  ploy:[["flustered","คุณ… ฉันมีอะไรอยากพูดมาสักพักแล้ว…"],["sad","…ช่างเถอะ ไว้วันที่ฉันพร้อมกว่านี้ก่อน"]],
  fah:[["flustered","นี่! ฟ้ามีเรื่องจะบอก… คือ… ฟ้า…"],["angry","…ไม่มีอะไร! อย่ามองหน้าฟ้าแบบนั้นสิ!"]]};
const almostSteps=(G,f)=>{const L=LOVE_ALMOST[f.id];if(!L)return [];return [...L.map(([fc,t])=>({n:f.id,f:fc,l:"casual",t})),{n:"nar",t:`${f.name}หลบตา แล้วเปลี่ยนเรื่องไปเฉยเลย`}];};
const takenOpt=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{t:"ขอโทษนะ ฉันมีคนที่รักอยู่แล้ว",fx:G3=>{befriend(G3,id);add(G3,id,"trust",3);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_TAKEN[id]}]}]:[];
// an ex who still feels the same, once she has had time
const LOVE_EX={kati:"ผู้จัดการคะ… หนูลองแล้ว ลองเป็นแค่นักมวยของคุณแล้ว แต่หนูทำไม่ได้ค่ะ",
  mali:"มะลิพยายามลืมแล้วนะคะ แต่ทุกครั้งที่ทำขนมครก มะลิก็นึกถึงคุณอยู่ดี",
  rin:"ฉันลบข้อมูลไปแล้วรอบหนึ่งค่ะ แต่ข้อสรุปเดิมกลับมาเอง ทุกครั้งที่คำนวณใหม่",
  ploy:"พี่บอกตัวเองว่าจะไม่หันกลับไปมอง แต่พี่ก็ยังมองอยู่ดี",fah:"ฟ้าบอกว่าไม่แคร์ไง! …แต่ฟ้าโกหกนะ"};
// --- Valentine ---
const VAL_GIFT={kati:"ผู้จัดการคะ! หนูทำช็อกโกแลตเองครั้งแรกเลย รูปร่างเบี้ยว ๆ หน่อย แต่ตั้งใจมากนะคะ",
  mali:"สุขสันต์วันวาเลนไทน์ค่า~ มะลิทำขนมครกรูปหัวใจมาให้ อุ่น ๆ เลยนะ!",
  rin:"ฉันเลือกช็อกโกแลตดาร์ก 70% ค่ะ คำนวณแล้วว่าเหมาะกับคุณที่สุด",
  ploy:"พี่แอบออกมาจากค่ายพยัคฆ์ทองได้แค่ชั่วโมงเดียว กุหลาบนี่… รับไว้นะ",
  fah:"เอ้า! ช็อกโกแลต! ยายให้ซื้อมาเผื่อ ไม่ได้ตั้งใจซื้อให้นายหรอกนะ!",
  _ploy:"ปีนี้พี่อยู่ค่ายเดียวกับคุณแล้ว ไม่ต้องแอบออกมาให้ใครเห็น กุหลาบนี่… รับไว้นะ",_fah:"เอ้า! ช็อกโกแลต! ซื้อเผื่อทั้งค่ายแหละ ไม่ได้ตั้งใจซื้อให้นายคนเดียวหรอกนะ!"};
const VAL_CAUGHT={kati:"…ผู้จัดการคะ ช่วยอธิบายหน่อยได้ไหม ว่าทำไมวันนี้มีคนถือช็อกโกแลตมาหาคุณหลายคนจัง",
  mali:"เอ๊ะ… มะลิไม่ใช่คนเดียวเหรอคะ… ขนมครกยังอุ่นอยู่เลย แต่ใจมะลิเย็นเฉียบแล้ว",
  rin:"ข้อมูลไม่ตรงกันค่ะ ในโมเดลของฉัน คุณมีแฟนหนึ่งคน …ช่วยอธิบายส่วนที่เกินมาด้วย",
  ploy:"อ้อ… พี่นึกว่าพี่เป็นคนพิเศษ ที่แท้ก็แค่หนึ่งในคิวสินะ",
  fah:"ห้ะ!? นี่มันอะไรกัน! นายจีบทีเดียวหลายคนเลยเหรอ!? ฟ้าต่อยนายก่อนเลยดีไหม!"};
const VAL_AGAIN={kati:"ปีที่แล้วหนูยกโทษให้แล้วนะคะ… ปีนี้ยังเหมือนเดิมอีกเหรอ",mali:"มะลินึกว่าปีนี้จะต่างจากปีก่อน… มะลิคิดไปเองแหละค่ะ",
  rin:"ฉันให้โอกาสโมเดลนี้มาปีหนึ่งแล้วค่ะ ผลออกมาเหมือนเดิม",ploy:"พี่ไม่ได้มาฟังคำแก้ตัวนะ มาดูว่าปีนี้คุณจะพูดอะไร",fah:"อีกแล้วเหรอ!? ปีที่แล้วยังไม่เข็ดอีก!"};
/* v1.91.327 (Man): "I love you all" — each of them answers in her own way: Fah tells you off, Kati sulks, Rin stops talking, Ploy goes cold, Mali can't stay angry */
const VAL_ALL={fah:[["angry","หา!? นายพูดบ้าอะไรของนายน่ะ! รักทุกคนเนี่ยนะ!?"],["angry","…ไอ้บ้า! ยืนนิ่ง ๆ เลย ฟ้าจะต่อยให้หายเพี้ยน!"]],
 kati:[["pout","…ทุกคนเลยเหรอคะ"],["pout","หนูไม่คุยด้วยแล้วค่ะ จนกว่าผู้จัดการจะคิดออกว่าหนูอยู่ตรงไหน"]],
 rin:[["pout","……"],["pout","ฉันจะไม่ตอบคำถามนี้ค่ะ และคำถามอื่นของคุณด้วย จนถึงวันจันทร์"]],
 ploy:[["pout","อย่างนั้นเอง"],["pout","พี่ได้ยินแล้ว ไม่ต้องพูดซ้ำ"]],
 mali:[["sad","ทุกคน… เหรอคะ มะลินึกว่ามะลิพิเศษซะอีก…"],["sad","…แต่มะลิก็ยังโกรธคุณไม่ลงอยู่ดี ฮือ"]]};
/* in a quarrel, "I love you both — stop it": two or three answers each, taken in turn */
const SPAT_LOVE={fah:["พูดแบบนี้ยิ่งน่าต่อยเข้าไปใหญ่!","ทั้งสองคนเหรอ!? นายนี่มันหน้าด้านที่สุดในค่ายเลย!","…อย่ามาพูดเรื่องรักตอนฟ้ากำลังโกรธสิ!"],
 kati:["…พูดแบบนี้หนูจะโกรธต่อยังไงล่ะคะ","ผู้จัดการขี้โกง! หนูยังโกรธอยู่นะคะ!","ทั้งสองคน… ค่ะ หนูได้ยินแล้ว แต่ไม่ได้แปลว่าหนูยอมนะคะ"],
 rin:["ข้อเสนอนี้ไม่มีเหตุผลรองรับค่ะ","ฉันขอบันทึกไว้ว่าคุณเปลี่ยนเรื่องค่ะ","……ขอเวลาคิดสามวันค่ะ"],
 ploy:["คำตอบแบบนี้ พี่ไม่ให้คะแนน","รักทั้งสองคน …พูดง่ายดีนะ","พี่ไม่ได้ถามว่าเธอรักใคร พี่ถามว่าใครผิด"],
 mali:["ฮือ… พูดแบบนี้มะลิก็ใจอ่อนสิคะ","มะลิยังไม่ยอมนะ! …แต่ยิ้มนิดนึงก็ได้~","ทั้งสองคนเหรอคะ… อืม มะลิไม่ว่าก็ได้ แต่วันนี้เท่านั้นนะ"]};
const spatLove=(G,id)=>{const L=SPAT_LOVE[id];if(!L)return null;G.spLov=G.spLov||{};const i=(G.spLov[id]=(G.spLov[id]||0)+1)-1;return L[i%L.length];};
const FIGHT_TAUNT={kati:"เวทีนี้เป็นของค่ายเรา หนูไม่ยอมให้ใครมาเหยียบเล่น ๆ หรอกนะคะ",mali:"มะลิไม่อยากต่อยเพื่อนเลย… แต่วันนี้ขอยกเดียวพอค่ะ!",
  rin:"ฉันศึกษาสถิติเธอมาหมดแล้วค่ะ ยกนี้จบในสองนาที",ploy:"อยากเห็นของจริงของพยัคฆ์ทองใช่ไหม ได้เลย",fah:"มาเลย! ฟ้ารอวันนี้มานานแล้ว ไม่ต้องมีกรรมการ!",_ploy:"อยากเห็นของจริงของรุ่นพี่ใช่ไหม ได้เลย"};
/* v1.89.11: the ring is a live bout on auto (one round) — three times the player gets to shout something from ringside */
const BRAWL_TALK=[
 ["หมัดแรกเฉียดหน้าไปนิดเดียว ทั้งค่ายแตกฮือมามุงรอบเวที",[["หยุดก่อน! ทั้งสองคนเป็นนักมวยของค่ายเรานะ",2,"ทั้งคู่ชะงักไปครึ่งจังหวะ แต่ยังไม่ยอมลงจากเวที"],["เดี๋ยวก็เจ็บกันหรอก ลงมาเถอะ",1,"ไม่มีใครฟัง แต่หมัดต่อไปก็เบาลงนิดหนึ่ง"],["ใครชนะได้เดตกับฉันก่อนนะ",-1,"ประโยคนั้นทำให้ทั้งคู่หันมามองคุณพร้อมกัน แล้วต่อยกันแรงกว่าเดิม"]]],
 ["มีคนในค่ายเริ่มตีกลองแขกเชียร์ เรื่องกำลังบานปลาย",[["ฉันผิดเอง ถ้าจะต่อยก็ต่อยฉันเถอะ",2,"ทั้งคู่หยุดมองหน้าคุณ เหมือนกำลังคิดว่าจะรับข้อเสนอนี้ดีไหม"],["ใครก็ได้ ปิดไฟสนามที!",0,"ไฟดับไปสามวินาที แล้วก็มีคนเปิดกลับมา ทั้งคู่ยังยืนอยู่ที่เดิม"],["พวกเธอต่อยกันสวยดีนะ",-1,"กลองแขกดังขึ้นกว่าเดิม ทั้งค่ายเชียร์กันลั่น"]]],
 ["ทั้งคู่หอบหนัก แต่ไม่มีใครยอมลดการ์ดลงก่อน",[["ฉันไม่เคยเห็นพวกเธอหอบขนาดนี้ พอเถอะนะ ขอร้อง",2,"คนหนึ่งลดการ์ดลงก่อน แล้วอีกคนก็ลดตาม"],["พรุ่งนี้มีซ้อมเช้านะ",1,"ทั้งคู่ถอนหายใจพร้อมกัน เหมือนเพิ่งนึกได้"],["เสมอ! ทั้งคู่ชนะ!",0,"…ไม่มีใครขำ"]]]];
const BRAWL_MID={kati:"เลิกยิ้มได้แล้ว! วันนี้หนูไม่ออมมือนะคะ!",mali:"มะลิไม่ได้อยากต่อยนะ! แต่มือมันไปเอง!",rin:"เธอเปิดการ์ดซ้ายทุกครั้งที่เหนื่อย ฉันจดไว้แล้ว",
  ploy:"แค่นี้เองเหรอ ค่ายศิริชัย",fah:"เจ็บแค่นี้ฟ้าไม่สะดุ้งหรอก! มาอีก!",_ploy:"แค่นี้เองเหรอ น้อง ซ้อมเท่านี้ยังไม่พอหรอก"};
const FIGHT_OK={kati:"…เหนื่อยแล้วค่ะ วันหลังค่อยว่ากันใหม่",mali:"ฮือ มะลิเจ็บมือ… แต่โกรธน้อยลงแล้วค่ะ",rin:"หยุดตรงนี้เหมาะสมที่สุดค่ะ ถือว่าเสมอกันไปก่อน",
  ploy:"ฝีมือไม่เลวนะ …แต่เรื่องนี้ยังไม่จบหรอก",fah:"ฮึ! วันนี้ปล่อยไปก่อน! แต่นายน่ะ ยังไม่รอด!"};
const RUN_NOTE={kati:"หนูขอไปนั่งที่วัดสักพักนะคะ ไม่ต้องตามมา",mali:"มะลิกลับบ้านไปหาแม่กับทองคำก่อนนะคะ เดี๋ยวกลับมา…มั้ง",
  rin:"ฉันขอลาพักเพื่อทบทวนข้อมูลค่ะ กำหนดกลับประมาณสองสัปดาห์",ploy:"พี่จะไม่ติดต่อไปสักพัก อย่าทักมานะ",fah:"ฟ้าไปอยู่บ้านยายนะ! อย่าตามมา!"};
const RUN_BACK={kati:[{n:"nar",t:"กะทิกลับมาที่ค่ายตอนเช้ามืด มือถือพวงมาลัยจากวัด"},{n:"kati",f:"pout",t:"หนูไปไหว้พระขอให้ใจเย็นลงแล้วค่ะ …ยังไม่หายโกรธนะ แต่จะซ้อมต่อ"}],
  mali:[{n:"nar",t:"มะลิกลับมาพร้อมกล่องข้าวเหนียวที่แม่ฝากมา"},{n:"mali",f:"sad",t:"แม่บอกว่าคนเราทำผิดได้ แต่ต้องรู้ตัว… ผู้จัดการรู้ตัวหรือยังคะ"}],
  rin:[{n:"nar",t:"รินกลับมาตรงเวลาเป๊ะตามที่เขียนไว้ในโน้ต"},{n:"rin",f:"sad",t:"ฉันทบทวนแล้วค่ะ ความรู้สึกยังอยู่ แต่ความเชื่อใจลดลง ต้องเก็บข้อมูลใหม่ทั้งหมด"}],
  ploy:[{n:"nar",t:"พลอยส่งข้อความมาหลังเงียบไปนาน"},{n:"ploy",f:"pout",t:"พี่หายโกรธแล้วครึ่งหนึ่ง อีกครึ่งคุณต้องทำเอง"}],
  fah:[{n:"nar",t:"ฟ้าขี่มอเตอร์ไซค์มาจอดหน้าค่ายเสียงดังลั่น"},{n:"fah",f:"pout",t:"ยายบอกให้กลับมาคุยกันดี ๆ ฟ้าเลยกลับ! …ไม่ใช่เพราะคิดถึงนายนะ!"}]};
function runAway(G,id,wk){const f=G.F[id];sendAway(G,id,wk,"cheat");const mine=f.camp==="player";
  return [{n:"nar",bg:"camp",t:mine?`เช้าวันรุ่งขึ้น ${f.name}หายไปจากค่าย ทิ้งไว้แค่โน้ตแผ่นเดียว`:`วันรุ่งขึ้น ${f.name}ส่งข้อความมาสั้น ๆ แล้วก็ไม่ตอบอะไรอีกเลย`},
    {n:"nar",t:`"${RUN_NOTE[id]}"`},{n:"nar",t:mine?`${f.name}ไม่อยู่ค่าย ${wk} สัปดาห์ · ช่วงนี้ซ้อมไม่ได้และรับไฟต์ใหม่ไม่ได้ (ไฟต์ที่จองไว้แล้ว เธอจะกลับมาชก)`:`${f.name}ไม่ติดต่อมา ${wk} สัปดาห์`}];}
function ringSteps(G,a,b,hard){const A=G.F[a].name,B=G.F[b].name;
  return [{fx:()=>{if(typeof UI!=="undefined"&&UI.scene)UI.scene.lookOf={};}},/* into fight gear for the ring */
    {n:"nar",bg:"gym",t:`${A}กับ${B}มองหน้ากันแค่วินาทีเดียว แล้วเดินขึ้นเวทีพร้อมกันโดยไม่มีใครสั่ง`},
    {n:a,f:"angry",l:"fight",t:ringTaunt(G,a,b),with:b},{n:b,f:"angry",l:"fight",t:ringTaunt(G,b,a),with:a},
    {n:"nar",t:"คุณทำได้แค่ยืนข้างเวที แล้วตะโกนห้ามให้ถูกจังหวะ"},
    {brawl:{a,b,hard},after:(G2,res)=>ringAfter(G2,a,b,hard,res||{sc:0})}];}
function ringAfter(G,a,b,hard,res){const A=G.F[a].name,B=G.F[b].name,ok=res.sc>=5,r=[];addU(G,a,b,ok?15:8);addF(G,a,b);
  if(ok)r.push({n:"nar",bg:"gym",t:`${A}กับ${B}ยืนหอบอยู่กลางเวที แล้วจู่ ๆ ก็หัวเราะออกมาพร้อมกัน`},{n:a,f:"pout",l:"fight",t:FIGHT_OK[a],with:b},{n:b,f:"pout",l:"fight",t:FIGHT_OK[b],with:a});
  else r.push({n:"nar",bg:"gym",t:"สุดท้ายครูแดงต้องสาดน้ำเย็นทั้งถังใส่ทั้งคู่ เรื่องถึงได้จบ"},{n:"nar",t:"ทั้งคู่ลงจากเวทีคนละฝั่ง ไม่มีใครหันมามองคุณเลย"});
  if(ok&&!hard)r.push({n:"nar",t:"คืนนั้นไม่มีใครหนีไปไหน แต่ก็ไม่มีใครคุยกับคุณเหมือนกัน"});
  else if(!ok&&hard)r.push(...runAway(G,a,3),...runAway(G,b,3));
  else r.push(...runAway(G,a,hard?3:2));
  return r;}
function valSteps(G){const P=partners(G),hard=(G.valCaught||0)>=1,drop=hard?25:15;G.valCaught=(G.valCaught||0)+1;
  /* the two closest to you settle it in the ring — whichever camp they train at (anyone who already left is not there) */
  const pre=Object.fromEntries(P.map(k=>[k,(G.F[k].bond||0)+(G.F[k].bondX||0)])),byBond=[...P].sort((x,y)=>pre[y]-pre[x]),two=valPair(G,byBond.filter(k=>!isAway(G,k)));
  return [{n:"nar",bg:"camp",t:hard?"วันวาเลนไทน์อีกปี ทุกคนมาหาคุณพร้อมกันอีกแล้ว แต่ปีนี้ไม่มีใครยิ้ม":"14 กุมภาพันธ์ วันวาเลนไทน์ เย็นนั้นคุณนัดไว้… หลายนัด ในเวลาเดียวกัน ที่หน้าค่ายศิริชัย"},
    ...P.map(k=>({n:k,f:hard?"pout":"happy",l:"casual",t:vx(G,k,hard?VAL_AGAIN:VAL_GIFT)})),
    ...(hard?[]:[{n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")} หันมามองหน้ากัน แล้วมองของในมือกันและกัน`},...P.map(k=>({n:k,f:k==="mali"?"sad":"angry",l:"casual",t:VAL_CAUGHT[k]}))]),
    {choice:[{t:"ขอโทษ ฉันผิดเอง",nk:1,then:[{n:"nar",t:"ไม่มีใครตอบ มีแต่เสียงจิ้งหรีดที่ดังกว่าทุกอย่างในตอนนั้น"}]},
      {t:"ฉันรักทุกคนจริง ๆ ไม่ได้หลอกใครเลย",fx:G2=>{G2.haremOK=true;for(const x of P)for(const y of P)if(x<y)addU(G2,x,y,10);},then:[...P.filter(k=>VAL_ALL[k]&&!isAway(G,k)).flatMap(k=>VAL_ALL[k].map(([f,t])=>({n:k,f,l:"casual",t}))),{n:"nar",t:"ไม่มีใครพูดกับคุณอีกเลยทั้งคืน …แต่ก็ไม่มีใครเดินกลับไปก่อนเหมือนกัน"}]},
      {t:"ใจเย็นก่อน ฟังฉันอธิบายก่อน",nk:1,then:[{n:"nar",t:"ยังไม่ทันได้อธิบายสักคำ ถุงขนมก็ลอยมาโดนหน้าคุณ"}]}]},
    {fx:G2=>{P.forEach(k=>add(G2,k,"bond",-drop));G2.pairV=G2.pairV||{};for(const x of P)for(const y of P)if(x<y)G2.pairV[pairKey(x,y)]=(G2.pairV[pairKey(x,y)]||0)+1;G2.valAbs=absWeek(G2);G2.valFloor=Object.fromEntries(P.map(k=>[k,bondTot(G2.F[k])]));}},{n:"nar",t:`ความสนิทกับทุกคนที่คบอยู่ −${drop}`},
    ...(two.length>=2?ringSteps(G,two[0],two[1],hard):[{n:"nar",t:"ไม่มีใครขึ้นเวที แต่ละคนแยกย้ายกลับไปเงียบ ๆ ซึ่งแย่กว่าการทะเลาะกันเสียอีก"},{inject:G2=>runAway(G2,byBond[0],hard?3:2)}])];}
const backDue=(G,id)=>{const f=G.F[id];return !!(f&&f.met&&f.awayAbs!=null&&!f.awayBack&&f.awayWhy!=="train"&&absWeek(G)>=f.awayAbs);}; /* v1.90: the limit-break trip has its own homecoming (region.js) */
// --- breakup (from the chat menu) ---
const BREAK={kati:[{n:"nar",t:"คุณขอคุยกับกะทิที่ขอบเวที ที่เดียวกับวันที่เธอสารภาพ"},{n:"kati",f:"surprised",t:"เลิกเหรอคะ"},{n:"kati",f:"sad",t:"หนูไม่ร้องไห้หรอกค่ะ นักมวยห้ามร้องไห้บนเวที"},{n:"kati",f:"sad",t:"ขอเวลาหนูสักพักนะคะ แล้วหนูจะกลับมาเป็นนักมวยของคุณเหมือนเดิม"}],
  mali:[{n:"nar",t:"มะลิฟังเงียบ ๆ ทั้งที่ปกติเธอพูดไม่หยุด"},{n:"mali",f:"sad",t:"อ๋อ… ค่ะ มะลิเข้าใจ มะลิยิ้มได้ ดูสิ ยิ้มได้"},{n:"nar",t:"รอยยิ้มนั้นสั่นอยู่ครู่หนึ่ง แล้วน้ำตาก็ไหลลงมาเอง"},{n:"mali",f:"sad",t:"มะลิขอกลับบ้านไปหาแม่ก่อนนะคะ"}],
  rin:[{n:"nar",t:"รินพับแล็ปท็อปลงช้า ๆ ระหว่างที่คุณพูด"},{n:"rin",f:"sad",t:"ขอเหตุผลเป็นข้อ ๆ ได้ไหมคะ …ไม่ต้องก็ได้ค่ะ ฉันไม่อยากได้ยินจริง ๆ"},{n:"rin",f:"sad",t:"คืนนี้ฉันจะเปลี่ยนชื่อแฟ้มที่มีชื่อเราสองคน แล้วขอพักสักพักนะคะ"}],
  ploy:[{n:"nar",t:"พลอยฟังจนจบ แล้วพันผ้าพันมือต่อเหมือนไม่มีอะไรเกิดขึ้น"},{n:"ploy",f:"sad",t:"พี่เคยแพ้มาเยอะ ครั้งนี้ก็แค่อีกครั้งหนึ่ง"},{n:"ploy",f:"sad",t:"อย่ามาหาพี่สักพักนะ พี่ไม่อยากให้ใครเห็นตอนพี่ไม่เข้มแข็ง"}],
  fah:[{n:"nar",t:"ฟ้ายืนนิ่งไปนานกว่าที่เคย"},{n:"fah",f:"angry",t:"ห้ะ? ก็ได้! ไม่ได้แคร์เลยสักนิด!"},{n:"fah",f:"sad",t:"…ฟ้าจะไปอยู่บ้านยายสักพัก อย่าตามมานะ ถ้าตามมาจะต่อยจริง"}]};
const BREAK_BACK={kati:[{n:"nar",t:"กะทิกลับมาซ้อมเช้าเหมือนไม่เคยหายไปไหน"},{n:"kati",f:"happy",t:"อรุณสวัสดิ์ค่ะ ผู้จัดการ …วันนี้ซ้อมอะไรดีคะ"},{n:"nar",t:"เธอเรียกคุณว่าผู้จัดการ เหมือนวันแรกที่เจอกัน"}],
  mali:[{n:"nar",t:"มะลิกลับมาพร้อมขนมครกกล่องใหญ่ แจกทุกคนในค่าย รวมถึงคุณ"},{n:"mali",f:"happy",t:"แม่บอกว่าเลิกกันแล้วก็ยังเป็นคนดี ๆ ต่อกันได้ค่ะ …มะลิจะพยายามนะ"}],
  rin:[{n:"nar",t:"รินกลับมาพร้อมแฟ้มเล่มใหม่ หน้าปกเขียนว่า 'ความสัมพันธ์ทางวิชาชีพ'"},{n:"rin",f:"sad",t:"จากนี้ไปเราคุยกันแค่เรื่องงานนะคะ …อย่างน้อยก็ช่วงนี้"}],
  ploy:[{n:"nar",t:"พลอยส่งข้อความมาหลังเงียบไปหนึ่งเดือน"},{n:"ploy",f:"happy",t:"พี่โอเคแล้ว เจอกันบนเวทีก็ทักทายกันได้ตามปกตินะ"}],
  fah:[{n:"nar",t:"ฟ้าส่งสติกเกอร์แมวมาหนึ่งอัน หลังเงียบไปทั้งเดือน"},{n:"fah",f:"pout",t:"แค่ส่งมาให้ดูว่าแมวยังสบายดี ไม่ได้คิดถึงนายหรอก"}]};
function doBreak(G,id){setLovers(G,lovList(G).filter(k=>k!==id));if(G.promise)delete G.promise[id];if(G.lovWk)delete G.lovWk[id];
  G.exAbs=G.exAbs||{};G.exAbs[id]=absWeek(G);add(G,id,"bond",-35);sendAway(G,id,4,"break");hmSet(G,hmList(G));}
function breakSteps(G,id){const f=G.F[id],mine=f.camp==="player";
  return [...BREAK[id].map(x=>({l:"casual",...x})),{fx:G2=>doBreak(G2,id)},
    {n:"nar",t:mine?`${f.name}ไม่อยู่ค่าย 4 สัปดาห์ · ความสนิท −35 · ช่วงนี้ซ้อมไม่ได้และรับไฟต์ใหม่ไม่ได้`:`${f.name}ไม่ติดต่อมา 4 สัปดาห์ · ความสนิท −35`}];}
// --- harem route: after Valentine, if you told the truth and win every one of them back ---
const HAREM_YES={kati:"พวกเราคุยกันมาทั้งอาทิตย์แล้วค่ะ …ไม่มีใครยอมถอยเลยสักคน",
  mali:"ไม่มีใครอยากให้ใครเสียใจ มะลิเลยเสนอว่า…ก็อยู่ด้วยกันทุกคนไปเลยสิ!",
  rin:"ฉันร่างกติกาไว้แล้วค่ะ ข้อหนึ่ง วันเดตแบ่งตามตาราง ข้อสอง ห้ามโกหกใครอีกเด็ดขาด",
  ploy:"พี่ไม่ชอบแบ่งของกับใคร แต่ถ้าเป็นคนที่ทุกคนรัก …พี่ยอมได้",
  fah:"แล้วก็! ถ้านายทำใครเสียใจอีก ฟ้าจะต่อยคนแรก! เข้าใจนะ!"};
const bondTot=f=>(f.bond||0)+(f.bondX||0);
/* winning them back: a few weeks after Valentine, everyone at lover level again and at least +10 over where the scene left them */
const haremReady=G=>{const P=partners(G),fl=G.valFloor||{};return !!G.haremOK&&hmOut(G).length>0&&P.length>=2&&G.valAbs!=null&&absWeek(G)-G.valAbs>=3&&P.every(k=>bondTot(G.F[k])>=Math.max(75,(fl[k]??0)+10)&&!isAway(G,k));};
function haremForm(G){const P=partners(G);
  return [{n:"nar",bg:"food",t:"คืนหนึ่งหลังวันวาเลนไทน์ผ่านไปหลายสัปดาห์ คุณถูกเรียกไปที่ร้านหมูกระทะหน้าตลาด"},
    {n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")} นั่งรออยู่โต๊ะเดียวกัน ตรงกลางมีกระดาษแผ่นหนึ่งวางอยู่`},
    ...P.map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_YES[k]})),
    {choice:[{t:"ฉันสัญญา จะดูแลทุกคนให้ดีที่สุด",then:[{n:"nar",t:"ทุกคนชนแก้วน้ำแดงพร้อมกัน เสียงดังจนโต๊ะข้าง ๆ หันมามอง"}]},
      {t:"…ทุกคนแน่ใจนะ",then:[{n:"nar",t:"ทุกคนพยักหน้าพร้อมกัน แล้วก็หัวเราะกับความเขินของตัวเอง"}]}]},
    {fx:G2=>{const P2=partners(G2);hmSet(G2,P2);G2.pairSt=G2.pairSt||{};for(const x of P2)for(const y of P2)if(x<y)G2.pairSt[pairKey(x,y)]=3;}},
    {n:"nar",t:"ทุกคนยังเป็นคนรัก ♥ ของคุณ · วันวาเลนไทน์จะไม่มีใครโกรธใครอีก · ฉากหัวใจขั้นสูงสุดของแต่ละคนจะเปลี่ยนเป็นฉากน่ารัก ๆ ของทุกคนแทน"}];}
const HAREM_SCENES=[
 {wk:2,bg:"market",open:"เดตรวมครั้งแรกที่ตลาดนัด ทุกคนตกลงกันไม่ได้ว่าจะกินอะไรก่อน",close:"สุดท้ายทุกคนได้กินครบทุกร้าน ส่วนคุณได้ถือของให้ทุกคนจนแขนล้า",
  say:{kati:"ข้าวมันไก่ร้านประจำค่ะ! ร้านนี้หนูกินมาตั้งแต่ยังเด็ก",mali:"ขนมครกก่อนสิคะ~ ของหวานเปิดท้องได้!",rin:"ฉันเรียงร้านตามระยะทางแล้วค่ะ เดินน้อยที่สุด กินได้มากที่สุด",ploy:"พี่ขอแค่ชาไทยแก้วเดียว …แล้วก็ขอเดินข้าง ๆ คุณ",fah:"ไส้กรอกอีสาน! ใครไม่กินฟ้ากินเอง!"}},
 {wk:5,bg:"camp",open:"เช้าวันหยุด ทุกคนใส่เสื้อลายเดียวกันมาที่ค่าย สกรีนคำว่า 'ทีมผู้จัดการ'",close:"ครูแดงเดินผ่านมา มองเสื้อ แล้วถอนหายใจยาวที่สุดในชีวิต",
  say:{kati:"หนูไม่ได้เป็นคนคิดนะคะ! …แต่หนูเป็นคนเลือกสี",mali:"มะลิสกรีนเองค่ะ~ ตัวของผู้จัดการเขียนว่า 'หัวหน้าทีม' ด้วยนะ",rin:"ฉันสั่งตามไซซ์ทุกคนแล้วค่ะ ไซซ์ของคุณฉันกะด้วยสายตา แม่นยำ 97%",ploy:"พี่ใส่ได้แค่วันหยุดนะ ถ้าเถ้าแก่เห็นพี่โดนดุแน่",_ploy:"ตอนนี้พี่ใส่ได้ทุกวันแล้ว ไม่มีเถ้าแก่มาคอยดุ",fah:"ใส่แล้วดูโง่ชะมัด! …ถ่ายรูปไว้ด้วยนะ"}},
 {wk:9,bg:"night",open:"คืนเดือนหงาย ทุกคนขึ้นไปนั่งบนดาดฟ้าค่าย ผ้าห่มผืนเดียวคลุมทุกคนไม่มิด",close:"คุณไม่ได้ดูดาวเลยสักดวง แต่คืนนั้นเป็นคืนที่คุณจำได้ดีที่สุด",
  say:{kati:"ขยับมาอีกนิดสิคะ ขาหนูอยู่นอกผ้าห่มแล้ว",mali:"มะลิว่าแบบนี้ดีกว่าดูดาวคนเดียวตั้งเยอะเลยค่ะ",rin:"ดาวดวงที่สว่างที่สุดตรงนั้นชื่อซิริอุสค่ะ …ทำไมทุกคนมองฉันแทนดาว",ploy:"ตอนเด็ก ๆ พี่ไม่เคยมีใครให้นั่งด้วยแบบนี้เลย",fah:"ใครดิ้นจนผ้าห่มหลุดอีกที ฟ้าจะเตะลงจากดาดฟ้าเลยนะ!"}}];
const HAREM_VAL={kati:"ช็อกโกแลตปีนี้ไม่เบี้ยวแล้วนะคะ หนูซ้อมทำมาทั้งอาทิตย์",mali:"ขนมครกหัวใจปีนี้ทำมาเผื่อทุกคนเลยค่ะ~",
  rin:"ปีนี้ฉันชั่งช็อกโกแลตให้ทุกคนหนักเท่ากันค่ะ ยุติธรรมที่สุด",ploy:"ปีนี้พี่ไม่ต้องแอบออกมาแล้ว บอกเถ้าแก่ไปตรง ๆ เลย",_ploy:"ปีนี้พี่ไม่ต้องแอบไปไหนแล้ว อยู่ค่ายเดียวกันนี่เอง",fah:"ช็อกโกแลต! ปีนี้ตั้งใจซื้อให้นายเลย! …พอใจยัง!"};
const HAREM_END={kati:"ปีหน้าก็อยู่ด้วยกันแบบนี้นะคะ ทุกคนเลย",mali:"ปีใหม่มะลิจะพาทุกคนไปบ้านแม่นะคะ แม่ต้องตกใจแน่ ๆ~",
  rin:"ฉันทำตารางปีหน้าไว้แล้วค่ะ ทุกคนมีวันเดตเท่ากัน",ploy:"ปีหน้าพี่ก็ยังอยู่ตรงนี้ …กับทุกคน",fah:"ปีหน้าต้องเลี้ยงไส้กรอกทุกคนนะ! ไม่ใช่แค่ฟ้า!"};
const haremYearEnd=G=>[{n:"nar",bg:"camp",t:"คืนสิ้นปี ทุกคนมานั่งล้อมวงกินหมูกระทะที่ค่าย คุณนั่งตรงกลางแบบไม่มีทางเลือก"},...hmList(G).map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_END[k]}))];
/* v1.90.13 (Man): harem scenes grow — everyone speaks twice, two pair exchanges (whichever pairs are in the harem), one choice, +2 bond;
   plus a yearly loop: sports day · Loy Krathong · New Year · Songkran, two versions each alternating by year. Lines are per character, so a new
   character only needs her own entries; a missing one is skipped in the scene (sceneNext). */
Object.assign(HAREM_SCENES[0],{"react": {"kati": "มะลิคะ ขนมครกถาดที่สามแล้วนะ! …ขอหนูชิ้นนึงได้ไหม", "mali": "ผู้จัดการถือของหนักไหมคะ~ มะลิช่วยถือขนมให้ ไม่ได้แอบกินนะ", "rin": "ตามแผน เราจะกินครบทุกร้านภายใน 47 นาทีค่ะ ถ้าไม่มีใครหยุดเล่นเกมยิงปืน", "ploy": "เดินช้า ๆ ก็ได้ พี่ไม่รีบ …แค่ได้เดินด้วยกันก็พอแล้ว", "fah": "ซุ้มยิงตุ๊กตา! ฟ้าจะยิงตัวใหญ่สุดให้! …ให้ใครก็ได้ ไม่ได้ให้นายหรอก!"}, "banter": [["kati", "rin", [["rin", "กะทิ ร้านข้าวมันไก่ไม่อยู่ในเส้นทางที่ฉันวางไว้ค่ะ"], ["kati", "งั้นวางใหม่สิคะ คุณปู่บอกว่าร้านนี้ต้องมาก่อนเสมอ"]]], ["mali", "fah", [["fah", "มะลิ! ขนมครกตรงนั้นฟ้าจองแล้ว!"], ["mali", "จองด้วยการมองเหรอคะ~ มะลิกินไปสองชิ้นแล้วค่า"]]], ["ploy", "kati", [["ploy", "กะทิ เดินเหนื่อยไหม พี่แบกให้ได้นะ"], ["kati", "หนูเป็นนักมวยนะคะพี่พลอย! …แต่ถ้าพี่อยากแบกจริง ๆ ก็…"]]], ["rin", "fah", [["rin", "ฟ้า ตุ๊กตานั่นราคาถูกกว่าค่ายิงที่เธอเสียไปแล้วค่ะ"], ["fah", "ไม่ได้ซื้อ! ยิงได้! …อีกนัดเดียวเอง!"]]], ["mali", "ploy", [["mali", "พี่พลอย ชาไทยแก้วนั้นหวานน้อยใช่ไหมคะ ขอชิมหน่อย~"], ["ploy", "ชิมได้ …แต่หลอดนั่นพี่ไม่ให้นะ"]]]], "ask": {"q": "ถุงขนมเหลือถุงสุดท้าย ทุกคนหันมามองคุณพร้อมกัน", "o": [{"t": "แบ่งให้ทุกคนเท่า ๆ กัน", "r": "ได้คนละนิดเดียว ทุกคนบ่นว่าน้อย แต่ไม่มีใครยอมคืน"}, {"t": "กินเองหมดถุง", "r": "ตลาดเงียบไปทั้งตลาด… แล้วทุกคนก็รุมจั๊กจี้คุณจนขนมตก"}]}});
Object.assign(HAREM_SCENES[1],{"react": {"kati": "ผู้จัดการใส่แล้วดูเหมือนหัวหน้าทีมจริง ๆ เลยค่ะ …หนูถ่ายรูปเก็บไว้นะ", "mali": "เดี๋ยวมะลิจะส่งรูปให้แม่ดู แม่ต้องถามแน่ ๆ ว่าทีมอะไร~", "rin": "ฉันคำนวณแล้ว คนที่เขินที่สุดในทีมคือคุณค่ะ ผู้จัดการ", "ploy": "ใส่แบบนี้ไปตลาด พี่ว่าคนทั้งอำเภอรู้แน่ …ก็ดี จะได้ไม่ต้องอธิบาย", "fah": "ทำไมตัวของฟ้าเป็นสีชมพู! …ใครเลือกสี! …ก็ไม่ได้บอกว่าไม่ชอบ!"}, "banter": [["kati", "mali", [["mali", "กะทิเลือกสีแดงเพราะเหมือนนวมใช่ไหมคะ~"], ["kati", "ไม่ใช่นะ! …ก็ใช่นิดหนึ่ง"]]], ["rin", "ploy", [["ploy", "ริน เสื้อพี่ตึงไหล่"], ["rin", "ไหล่พี่พลอยกว้างกว่าค่าเฉลี่ย 8% ค่ะ ฉันกะผิดเอง ขอโทษค่ะ"]]], ["fah", "kati", [["fah", "กะทิ! สลับเสื้อกัน!"], ["kati", "ไม่ได้ค่ะ ตัวนั้นเขียนว่า 'ฟ้า' ใหญ่มากเลย"]]], ["mali", "rin", [["mali", "รินคะ ขอทำเสื้อให้น้อง ๆ ที่บ้านด้วยได้ไหม~"], ["rin", "ได้ค่ะ ฉันจะต่อรองค่าสกรีนลดอีกสิบเปอร์เซ็นต์"]]], ["ploy", "fah", [["fah", "พี่พลอยใส่แล้วดูเท่สุดเลย …ไม่ได้ชมนะ!"], ["ploy", "ขอบใจ ฟ้าใส่ก็น่ารักดี"]]]], "ask": {"q": "ครูแดงกระแอมเสียงดัง \"แล้วเสื้อของครูล่ะ\"", "o": [{"t": "สั่งให้ครูแดงอีกตัว", "r": "ครูแดงทำหน้านิ่ง แต่วันรุ่งขึ้นใส่มาซ้อมทั้งวัน"}, {"t": "บอกว่าทีมนี้รับแค่สมาชิกพิเศษ", "r": "ทุกคนหัวเราะลั่น ครูแดงสั่งวิ่งเพิ่มคนละสิบรอบ รวมคุณด้วย"}]}});
Object.assign(HAREM_SCENES[2],{"react": {"kati": "คุณปู่เคยบอกว่าดาวทุกดวงคือคนที่คอยดูเราอยู่ …คืนนี้คุณปู่คงยิ้มอยู่แน่ ๆ ค่ะ", "mali": "ตอนเด็ก ๆ มะลินอนดูดาวบนหลังคาบ้านที่ไชยา …ไม่เคยคิดว่าจะมีคนนอนด้วยเยอะขนาดนี้", "rin": "ฉันลืมเอากล้องดูดาวมาค่ะ …แต่คืนนี้ฉันไม่อยากวัดอะไรเลย", "ploy": "หนาวไหม พี่เอาผ้าพันมือมาเผื่อ …ไม่ใช่ผ้าห่ม แต่ก็ดีกว่าไม่มี", "fah": "ดาวตกนั่น! ทุกคนขอพรเร็ว! …ห้ามถามว่าฟ้าขออะไร!"}, "banter": [["kati", "ploy", [["ploy", "กะทิ ไหล่พี่ว่างนะ"], ["kati", "…งั้นหนูขอยืมแป๊บเดียวนะคะ"]]], ["rin", "mali", [["mali", "รินคะ ดาวดวงนั้นชื่ออะไร~"], ["rin", "ดวงนั้นคือเครื่องบินค่ะ มะลิ"]]], ["fah", "kati", [["fah", "กะทิ ผ้าห่มฝั่งฟ้าโดนดึงไปหมดแล้ว!"], ["kati", "หนูไม่ได้ดึงนะคะ ผู้จัดการต่างหาก"]]], ["ploy", "rin", [["rin", "พี่พลอย พี่ขออะไรตอนดาวตกคะ"], ["ploy", "ขอให้ปีหน้ายังได้นั่งแบบนี้ …ข้อมูลพอไหม"]]], ["mali", "fah", [["fah", "มะลิ ทำไมนอนตรงกลาง!"], ["mali", "เพราะตรงกลางอุ่นที่สุดไงคะ~"]]]], "ask": {"q": "ดาวตกอีกดวงพาดผ่านฟ้า ทุกคนหันมาถามว่าคุณขออะไร", "o": [{"t": "ขอให้ทุกคนไม่เจ็บตัวบนเวที", "r": "ทุกคนเงียบไป แล้วต่างคนต่างจับมือคุณไว้ …ซึ่งมีไม่พอให้จับทุกคน"}, {"t": "ความลับ", "r": "เสียงโห่ดังจนครูแดงเปิดไฟไล่ทุกคนลงไปนอน"}]}});
/* v1.91.11: a third variant per festival (HAREM_Y3), so team festivals rotate over three years */
const HAREM_YEAR=[{"k": "sports", "wk": 25, "bg": "sportsday", "v": [{"open": "หลังงานกีฬาสีอำเภอ ทุกคนลากผู้จัดการไปลงวิ่งผลัดรายการพิเศษ 'ทีมผู้จัดการ'", "close": "ครูแดงบอกว่านี่คือการวิ่งผลัดที่วุ่นที่สุดที่เคยเห็น แต่ก็ยิ้มอยู่", "say": {"kati": "หนูวิ่งไม้แรกเองค่ะ! ผู้จัดการรับไม้ต่อจากหนูนะ", "mali": "มะลิจะเชียร์ดังที่สุด~ เตรียมคอแห้งได้เลย", "rin": "ฉันจับเวลาแล้วค่ะ ผู้จัดการช้ากว่าทุกคนในทีม 4.2 วินาที", "ploy": "ไม่ต้องรีบ พี่จะวิ่งไม้สุดท้ายเก็บให้เอง", "fah": "ถ้าแพ้ทีมพยัคฆ์ทอง ฟ้าไม่คุยด้วยหนึ่งวัน!"}, "react": {"kati": "ส่งไม้ให้ดี ๆ นะคะ อย่าทำหล่นแบบปีที่แล้ว", "mali": "มะลิทำป้ายไฟชื่อผู้จัดการมาด้วยค่า~", "rin": "ถ้าไม้สองเร็วขึ้นอีกนิด เรามีโอกาสชนะ 61% ค่ะ", "ploy": "ถ้าเหนื่อยก็จับมือพี่ไว้ วิ่งไปด้วยกันก็ได้", "fah": "…ถ้าชนะ จะให้กอดหนึ่งที! แค่หนึ่ง!"}, "banter": [["kati", "fah", [["fah", "กะทิ ไม้แรกต้องเป็นฟ้า!"], ["kati", "ฟ้าออกตัวก่อนเสียงปืนทุกปีเลยนะคะ"]]], ["mali", "ploy", [["mali", "พี่พลอยวิ่งเร็วจัง มะลิตามไม่ทัน~"], ["ploy", "งั้นพี่จะรอตรงเส้นชัย"]]], ["rin", "kati", [["rin", "กะทิ เธอออกตัวช้ากว่าปีที่แล้ว 0.3 วินาที"], ["kati", "เพราะหนูมัวมองผู้จัดการอยู่ค่ะ!"]]], ["ploy", "fah", [["fah", "พี่พลอย ไม้สุดท้ายให้ฟ้าเถอะ!"], ["ploy", "ได้ แต่ถ้าแพ้ ฟ้าเลี้ยงหมูกระทะ"]]]], "ask": {"q": "เส้นชัยอยู่ตรงหน้า ทีมพยัคฆ์ทองตามมาติด ๆ", "o": [{"t": "วิ่งสุดแรงจนล้มคะมำเข้าเส้นชัย", "r": "ชนะไปครึ่งช่วงตัว คุณนอนหงายอยู่กลางลู่ ทุกคนวิ่งมาทับจนหายใจไม่ออก"}, {"t": "ชะลอให้ทุกคนวิ่งเข้าเส้นพร้อมกัน", "r": "แพ้ไปนิดเดียว แต่รูปที่ทุกคนจับมือเข้าเส้นชัยกลายเป็นรูปที่ติดผนังค่ายนานที่สุด"}]}}, {"open": "ปีนี้ทีมผู้จัดการขอลงชักเย่อพิเศษหลังงานกีฬาสี ฝั่งตรงข้ามคือครูแดงคนเดียว", "close": "คืนนั้นทุกคนนั่งนวดแขนกันคนละมุม และไม่มีใครยอมบอกว่าเหนื่อย", "say": {"kati": "ครูแดงคนเดียวเองนะคะ! …ทำไมหนูรู้สึกว่าจะแพ้", "mali": "ดึงแรง ๆ นะคะทุกคน~ มะลิดึงข้างหลังสุด", "rin": "ครูแดงหนักกว่าค่าเฉลี่ยทีมเรา 2.1 เท่า ฉันแนะนำให้ดึงพร้อมกันตอนเขาหายใจออกค่ะ", "ploy": "ทุกคนดึงตามจังหวะพี่ หนึ่ง สอง…", "fah": "ครูแดง! ฟ้าไม่ยอมแพ้ครูหรอก!"}, "react": {"kati": "ผู้จัดการคะ ดึงอย่างเดียว ห้ามจั๊กจี้หนูนะ!", "mali": "ถ้าชนะ ครูแดงต้องเลี้ยงขนมครกทุกคนนะคะ~", "rin": "แรงดึงรวมพอแล้วค่ะ ขาดแค่ความพร้อมเพรียง", "ploy": "อย่าปล่อยมือนะ ใครปล่อยก่อนล้างจานทั้งอาทิตย์", "fah": "นายยืนหลังฟ้าทำไม! …ก็ได้ ยืนไป"}, "banter": [["kati", "mali", [["mali", "กะทิ เท้าเหยียบเชือกมะลิอยู่~"], ["kati", "ขอโทษค่ะ! …ทำไมเชือกมันสั้นแค่นี้"]]], ["rin", "fah", [["rin", "ฟ้า ดึงตอนฉันนับนะ"], ["fah", "ฟ้าดึงไปแล้ว!"]]], ["ploy", "kati", [["kati", "พี่พลอยอยู่ข้างหน้า หนูดึงตามพี่นะคะ"], ["ploy", "ดึงมาเลย พี่รับแรงเอง"]]], ["mali", "rin", [["mali", "รินนับช้าไปนิดนึงไหมคะ~"], ["rin", "ฉันนับตามจังหวะหัวใจเฉลี่ยของทีมค่ะ"]]]], "ask": {"q": "ครูแดงยิ้มมุมปาก แล้วออกแรงดึงทีเดียว ทั้งทีมลื่นไถลไปข้างหน้า", "o": [{"t": "ตะโกน 'ดึงพร้อมกัน!'", "r": "ทุกคนดึงพร้อมกันเป็นครั้งแรก ครูแดงล้มก้นจ้ำเบ้า ทั้งสนามปรบมือ"}, {"t": "ปล่อยเชือกแล้ววิ่งไปช่วยครูแดง", "r": "ทีมคุณล้มกองกันเป็นภูเขา ครูแดงหัวเราะเสียงดังที่สุดในรอบปี"}]}}]}, {"k": "loy", "wk": 27, "bg": "loy_night", "v": [{"open": "คืนลอยกระทง ทุกคนช่วยกันทำกระทงใบใหญ่ใบเดียว ไม่มีใครยอมทำแยก", "close": "กระทงใบใหญ่ลอยไปไกลจนลับตา ไม่มีใครยอมกลับก่อน", "say": {"kati": "หนูพับใบตองเองค่ะ คุณยายข้างบ้านสอนตั้งแต่เด็ก", "mali": "มะลิเอาดอกมะลิมาปักเต็มเลยค่า~ หอมไปทั้งท่าน้ำ", "rin": "กระทงใบนี้ลอยได้แน่นอนค่ะ ฉันทดสอบในกะละมังมาแล้วสามรอบ", "ploy": "พี่ตัดผมใส่ไปนิดหนึ่ง คนโคราชเขาทำกัน …เพื่อความโชคดี", "fah": "ฟ้าจุดเทียนเอง! …ไฟแช็กอยู่ไหน!"}, "react": {"kati": "ขอให้ทุกคนไม่บาดเจ็บ ขอให้ค่ายเราอยู่ด้วยกันแบบนี้ไปนาน ๆ ค่ะ", "mali": "มะลิขอให้แม่ ยาย แล้วก็ทุกคนตรงนี้แข็งแรงค่า~", "rin": "คำอธิษฐานของฉันเป็นความลับค่ะ แต่โอกาสเป็นจริงสูงมาก", "ploy": "พี่ไม่ขออะไรแล้ว ที่อยากได้ก็อยู่ตรงนี้หมดแล้ว", "fah": "ถ้าใครแอบฟังคำอธิษฐานฟ้า จะเตะให้ตกน้ำ!"}, "banter": [["kati", "rin", [["rin", "กะทิ พับใบตองซ้อนสามชั้นจะลอยนานขึ้น 40%"], ["kati", "คุณยายพับสองชั้นค่ะ แต่ลอยไปถึงปากน้ำเลย"]]], ["mali", "ploy", [["ploy", "มะลิ ดอกไม้เยอะไป กระทงเอียงแล้ว"], ["mali", "งั้นพี่พลอยถือไว้อีกข้างสิคะ~"]]], ["fah", "mali", [["fah", "มะลิ ไฟแช็ก!"], ["mali", "อยู่ในมือฟ้าเองไงคะ~"]]], ["rin", "ploy", [["rin", "พี่พลอย ตัดผมใส่กระทงมีที่มาจากความเชื่อเรื่องลอยเคราะห์ค่ะ"], ["ploy", "รู้ แต่พี่ใส่เพราะอยากให้ทุกข์เก่า ๆ ลอยไปด้วย"]]]], "ask": {"q": "กระทงลอยออกไปกลางน้ำ ทุกคนหันมาถามว่าคุณอธิษฐานอะไร", "o": [{"t": "ขอให้ทุกคนได้ชกจนสุดทาง", "r": "ทุกคนพยักหน้าเงียบ ๆ แล้วขยับมานั่งชิดคุณขึ้นอีกนิด"}, {"t": "ขอให้กระทงไม่ล่มก่อนพ้นท่าน้ำ", "r": "ทุกคนหัวเราะจนเกือบทำกระทงคว่ำจริง"}]}}, {"open": "ปีนี้ทุกคนแยกกันทำกระทงคนละใบ แล้วนัดปล่อยพร้อมกันริมท่าน้ำ", "close": "คืนนั้นแม่น้ำมีกระทงลอยเรียงกันเป็นแถว เหมือนครอบครัวเดินไปด้วยกัน", "say": {"kati": "กระทงหนูเป็นรูปนวมค่ะ …ไม่ได้ตั้งใจ มันพับออกมาเป็นแบบนี้เอง", "mali": "ของมะลิทำจากขนมปัง ปลาจะได้กินด้วยค่ะ~", "rin": "ของฉันมีเทียนสองเล่ม สำรองไว้เผื่อดับค่ะ", "ploy": "ของพี่เรียบ ๆ แต่ลอยตรงที่สุด ดูสิ", "fah": "ของฟ้าใหญ่ที่สุด! …แล้วทำไมมันจมครึ่งนึง"}, "react": {"kati": "ผู้จัดการคะ กระทงของผู้จัดการ …ทำไมเป็นกล่องข้าว", "mali": "ปลามาตอดกระทงมะลิแล้วค่า~ น่ารักจัง", "rin": "กระทงทุกใบลอยไปทางเดียวกันค่ะ เพราะกระแสน้ำ …หรือเพราะอยากอยู่ด้วยกันก็ได้", "ploy": "ถ้าใบไหนติดฝั่ง พี่จะลงไปเขี่ยให้เอง", "fah": "อย่ามองกระทงฟ้า! มองดาวไป!"}, "banter": [["kati", "fah", [["fah", "กระทงกะทิแซงฟ้าแล้ว!"], ["kati", "กระทงไม่ได้แข่งกันนะคะฟ้า"]]], ["mali", "rin", [["rin", "มะลิ ขนมปังจะอืดน้ำในสิบนาที"], ["mali", "ปลาก็กินหมดในห้านาทีค่า~"]]], ["ploy", "kati", [["kati", "พี่พลอย ช่วยดันกระทงหนูออกไปหน่อยค่ะ"], ["ploy", "ไปแล้ว ไปไกลเลย"]]], ["fah", "ploy", [["fah", "พี่พลอย ช่วยกู้กระทงฟ้าหน่อย!"], ["ploy", "ไม่ต้องกู้หรอก ปล่อยให้มันลอยเท่าที่มันไหว"]]]], "ask": {"q": "กระทงทุกใบลอยไปรวมกันกลางน้ำ ใบของคุณลอยตามไปอยู่ตรงกลางพอดี", "o": [{"t": "ชี้ให้ทุกคนดู", "r": "ทุกคนเงียบไปพร้อมกัน แล้วมีใครสักคนสะอื้นเบา ๆ ไม่มีใครถามว่าใคร"}, {"t": "แกล้งบอกว่าตั้งใจลอยไปตรงกลางเอง", "r": "ทุกคนโห่ลั่น ว่าคุณขี้โกงตั้งแต่กระทงยันหัวใจ"}]}}]}, {"k": "newyear", "wk": 33, "bg": "newyear", "v": [{"open": "คืนข้ามปี ทุกคนปีนขึ้นไปนั่งบนหลังคาค่าย รอนับถอยหลังด้วยกัน", "close": "พลุดอกสุดท้ายดับลงไปนานแล้ว แต่ไม่มีใครยอมลงจากหลังคา", "say": {"kati": "ปีที่แล้วหนูนับถอยหลังกับคุณปู่คนเดียว ปีนี้คนเยอะจนหลังคาจะพังแล้วค่ะ", "mali": "มะลิเตรียมขนมครกปีใหม่มาค่า~ มีไส้ข้าวโพดด้วย", "rin": "อีก 3 นาที 12 วินาทีค่ะ ฉันตั้งนาฬิกาตรงกับกรมอุทกศาสตร์แล้ว", "ploy": "หนาวก็ขยับมาใกล้ ๆ พี่ ไม่ต้องเกรงใจ", "fah": "ฟ้าจะเป็นคนแรกที่พูดสวัสดีปีใหม่! ห้ามใครแย่ง!"}, "react": {"kati": "ปีหน้าหนูจะชนะให้มากกว่านี้ค่ะ ให้ผู้จัดการภูมิใจ", "mali": "ปีใหม่มะลิจะส่งการ์ดให้ทุกคนเลยค่ะ ทำมือเองนะ~", "rin": "ฉันวางแผนปีหน้าไว้แล้วค่ะ ทุกเดือนมีวันหยุดที่ตรงกันอย่างน้อยหนึ่งวัน", "ploy": "ปีหน้าเป็นยังไงก็ช่างเถอะ ขอให้ยังเป็นแบบคืนนี้ก็พอ", "fah": "…ปีหน้าก็อยู่ด้วยกันอีกนะ ไม่ได้ขอ! แค่บอก!"}, "banter": [["kati", "mali", [["mali", "กะทิ ขนมครกชิ้นสุดท้ายของปีให้กะทินะคะ~"], ["kati", "งั้นชิ้นแรกของปีหน้าหนูให้มะลินะคะ"]]], ["rin", "fah", [["rin", "ฟ้า เธอพูดสวัสดีปีใหม่เร็วไปสองวินาที"], ["fah", "ไม่สน! ฟ้าคนแรก!"]]], ["ploy", "mali", [["ploy", "มะลิ ขนมครกหวานไปไหม"], ["mali", "ปีใหม่ต้องหวาน ๆ ไว้ก่อนค่า~ ชีวิตจะได้หวานทั้งปี"]]], ["kati", "rin", [["kati", "รินคะ ปีหน้าช่วยวางแผนซ้อมให้หนูด้วยนะ"], ["rin", "ทำไว้แล้วค่ะ อยู่ในโฟลเดอร์ชื่อ 'กะทิ ปีหน้า'"]]]], "ask": {"q": "พลุดอกแรกของปีใหม่แตกกลางฟ้า ทุกคนหันมามองคุณ", "o": [{"t": "ขอบคุณทุกคนที่อยู่ด้วยกันมาทั้งปี", "r": "ไม่มีใครพูดอะไร มีแต่เสียงพลุ กับมือหลายมือที่จับไหล่คุณไว้"}, {"t": "แกล้งบอกว่าลืมซื้อของขวัญปีใหม่", "r": "ทุกคนพร้อมใจกันผลักคุณจนเกือบตกหลังคา แล้วยื่นของขวัญที่เตรียมไว้ให้คนละชิ้น"}]}}, {"open": "ปีใหม่ปีนี้ ทุกคนนัดกันไปตักบาตรที่วัดตอนเช้ามืด แล้วกลับมากินโจ๊กที่ค่าย", "close": "โจ๊กหม้อใหญ่หมดเกลี้ยงก่อนแปดโมง ปีใหม่เริ่มต้นด้วยท้องอิ่มและเสียงหัวเราะ", "say": {"kati": "หนูพาไปวัดที่คุณปู่ชอบมาค่ะ ตักบาตรแล้วอิ่มใจทั้งปี", "mali": "มะลิตื่นตีสี่มาเตรียมข้าวตักบาตรให้ทุกคนเลยค่า~", "rin": "ฉันง่วงค่ะ …แต่ข้อมูลบอกว่าคนที่ตักบาตรวันปีใหม่มีความสุขกว่า 12%", "ploy": "พี่ชินแล้ว ที่โคราชพ่อปลุกตีสี่ทุกปีใหม่", "fah": "ฟ้ายังไม่ตื่น… ฟ้าเดินหลับอยู่ อย่าคุยด้วย"}, "react": {"kati": "ขอให้ปีนี้ไม่มีใครบาดเจ็บนะคะ …หนูขอแบบนี้ทุกปีเลย", "mali": "โจ๊กหม้อนี้มะลิใส่ขิงเยอะ ๆ ค่ะ อุ่นท้องทั้งวันเลย~", "rin": "ฉันจดคำอวยพรของหลวงพ่อไว้ครบแล้วค่ะ เผื่อใครลืม", "ploy": "อยู่กันพร้อมหน้าแบบนี้ ไม่ต้องขออะไรเพิ่มแล้ว", "fah": "…ตื่นแล้ว ขอโจ๊กสองชาม ไม่ใส่ขิง!"}, "banter": [["mali", "fah", [["fah", "มะลิ ขิงในชามฟ้า!"], ["mali", "ใส่แค่นิดเดียวเองค่า~ หลับตากินก็ไม่รู้"]]], ["kati", "ploy", [["kati", "พี่พลอยตักบาตรสวยมากเลยค่ะ"], ["ploy", "พ่อสอนว่าใส่บาตรต้องตั้งใจเหมือนออกหมัด"]]], ["rin", "kati", [["rin", "กะทิ เธอใส่บาตรเกินงบไปสามสิบบาท"], ["kati", "ทำบุญไม่มีเกินงบหรอกค่ะริน"]]], ["ploy", "fah", [["ploy", "ฟ้า ตื่นได้แล้ว พระเดินผ่านไปสามรูปแล้ว"], ["fah", "ฟ้าไหว้ทันทุกรูป! …ในใจ!"]]]], "ask": {"q": "หลวงพ่อให้พรเสร็จ หันมาถามยิ้ม ๆ ว่าทั้งหมดนี้เป็นอะไรกับคุณ", "o": [{"t": "ตอบว่า 'ครอบครัวเดียวกัน'", "r": "หลวงพ่อพยักหน้าช้า ๆ แล้วให้พรยาวกว่าเดิมอีกสองบท"}, {"t": "ตอบว่า 'ลูกค่ายทั้งนั้น'", "r": "หลวงพ่อหัวเราะ ทุกคนหยิกคุณคนละที เจ็บไปถึงสงกรานต์"}]}}]}, {"k": "songkran", "wk": 48, "bg": "songkran", "v": [{"open": "สงกรานต์ปีนี้ ทุกคนนัดกันรุมสาดน้ำผู้จัดการคนเดียว", "close": "ค่ายเปียกทั้งค่าย ครูแดงบ่นว่าต้องถูพื้นสามวัน แต่ก็แอบเก็บรูปไว้ดูคนเดียว", "say": {"kati": "ขออภัยล่วงหน้านะคะผู้จัดการ! …ฟ้า เติมน้ำเร็ว!", "mali": "มะลิใส่น้ำแข็งในขันด้วยค่า~ สดชื่นแน่นอน", "rin": "ฉันคำนวณมุมสาดไว้แล้วค่ะ ผู้จัดการหนีไม่พ้น", "ploy": "พี่ขอรดน้ำดำหัวก่อน แล้วค่อยสาด …ตามประเพณี", "fah": "ปืนฉีดน้ำใหญ่สุดในตลาด! ฟ้าซื้อมาเพื่อวันนี้วันเดียว!"}, "react": {"kati": "ผู้จัดการเปียกทั้งตัวเลย หนูขอโทษค่ะ …แต่สนุกมาก", "mali": "มะลิเอาแป้งมาประด้วยค่ะ หน้าผู้จัดการขาวเป็นผีเลย~", "rin": "การโจมตีสำเร็จ 100% ค่ะ ข้อมูลนี้จะเก็บไว้ใช้ปีหน้า", "ploy": "เปียกแล้วก็เช็ดหัวก่อน เดี๋ยวไม่สบาย …ว่าแต่ปีหน้าพี่ขอสาดก่อนนะ", "fah": "ใครเปียกน้อยที่สุด! …ไม่มีใช่ไหม! ดี!"}, "banter": [["kati", "fah", [["kati", "ฟ้า! สาดผิดคนแล้ว นั่นหนูนะ!"], ["fah", "ก็ยืนบังผู้จัดการทำไม!"]]], ["rin", "mali", [["mali", "รินคะ ระวังมือถือนะ~"], ["rin", "ใส่ถุงกันน้ำสามชั้นแล้วค่ะ …ชั้นนอกรั่ว"]]], ["ploy", "kati", [["ploy", "กะทิ ก้มหัวมา พี่ดำหัวให้"], ["kati", "ขอบคุณค่ะพี่พลอย …ทำไมน้ำเย็นจัง"]]], ["fah", "rin", [["rin", "ฟ้า ปืนเธอแรงดันเกินมาตรฐานความปลอดภัยค่ะ"], ["fah", "ยิ่งแรงยิ่งดี!"]]]], "ask": {"q": "คุณถูกต้อนจนมุมหลังกระสอบทราย ทุกคนยืนล้อมพร้อมขันน้ำ", "o": [{"t": "ยอมแพ้แต่โดยดี", "r": "ทุกคนสาดพร้อมกันทีเดียว แล้วกอดคุณทั้งที่ตัวเปียกกันหมด"}, {"t": "ฉวยสายยางสวนกลับ", "r": "สงครามน้ำเปลี่ยนเป็นทุกคนรุมคุณหนักกว่าเดิม ครูแดงต้องปิดก๊อกน้ำทั้งค่าย"}]}}, {"open": "สงกรานต์ปีนี้ ก่อนเล่นน้ำ ทุกคนพากันไปรดน้ำดำหัวครูแดงที่หน้าค่าย", "close": "ปีนี้ไม่มีใครได้กลับบ้าน แต่ทุกคนบอกว่าที่นี่ก็คือบ้านเหมือนกัน", "say": {"kati": "หนูเตรียมน้ำอบไว้รดมือครูแดงค่ะ แบบที่เคยทำให้คุณปู่", "mali": "มะลิเอาพวงมาลัยมาด้วยค่า~ ร้อยเองทั้งคืนเลย", "rin": "ฉันจัดคิวไว้แล้วค่ะ ใครรดน้ำก่อนหลังตามอายุ", "ploy": "ไหว้ครูแดงเสร็จ พี่ขอรดน้ำผู้จัดการด้วยได้ไหม", "fah": "ครูแดงยิ้มด้วย! ฟ้าเห็นนะ!"}, "react": {"kati": "ครูแดงให้พรว่าปีนี้หนูจะชกดีขึ้น …หนูจะจำไว้ค่ะ", "mali": "ครูแดงร้องไห้หรือเปล่าคะ~ …ไม่ใช่เหรอ ตาแดงเพราะน้ำอบเหรอ", "rin": "ครูแดงยิ้ม 4 ครั้งในสิบนาทีค่ะ สถิติสูงสุดของปี", "ploy": "ได้รดน้ำครูแบบนี้ ก็เหมือนได้กลับบ้าน", "fah": "รดน้ำเสร็จแล้ว! ถึงเวลาสาด!"}, "banter": [["kati", "mali", [["mali", "กะทิ น้ำอบหอมจัง ขอทาด้วยได้ไหม~"], ["kati", "ทาเลยค่ะ เหลือเยอะ"]]], ["rin", "ploy", [["rin", "พี่พลอย คิวพี่ต่อจากฉันค่ะ"], ["ploy", "พี่แก่กว่านะริน"], ["rin", "…ฉันจะแก้คิวใหม่ค่ะ"]]], ["fah", "kati", [["fah", "กะทิ ร้องไห้เหรอ!"], ["kati", "น้ำอบเข้าตาค่ะ!"]]], ["mali", "fah", [["fah", "มะลิ พวงมาลัยฟ้าไม่มีเหรอ!"], ["mali", "มีค่า~ เส้นที่สวยที่สุดเลย เก็บไว้ให้ฟ้าตั้งแต่แรก"]]]], "ask": {"q": "ครูแดงให้พรเสร็จ มองคุณกับทุกคน แล้วยื่นขันน้ำให้คุณ", "o": [{"t": "รดน้ำมือครูแดงด้วยความเคารพ", "r": "ครูแดงตบไหล่คุณเบา ๆ 'ดูแลพวกนี้ให้ดี' ทุกคนแกล้งทำเป็นไม่ได้ยิน แต่หน้าแดงกันหมด"}, {"t": "สาดน้ำทั้งขันใส่ครูแดง", "r": "เงียบไปสามวินาที แล้วครูแดงก็หยิบสายยางขึ้นมา สงครามน้ำที่ใหญ่ที่สุดของค่ายเริ่มขึ้น"}]}}]}];
function hmSteps(G,S,rot){const P=hmList(G).filter(k=>!isAway(G,k));const out=[{n:"nar",t:S.open}];
  for(const k of P)out.push({n:k,f:"happy",l:"casual",t:vx(G,k,S.say)});
  const B=(S.banter||[]).filter(b=>P.includes(b[0])&&P.includes(b[1]));const o=B.length?(rot??(G.season||1))%B.length:0;
  for(const b of B.slice(o).concat(B.slice(0,o)).slice(0,2))b[2].forEach(([n,t],i)=>out.push({n,f:i%2?"happy":"pout",l:"casual",t,with:n===b[0]?b[1]:b[0]}));
  if(S.react)for(const k of P)out.push({n:k,f:"flustered",l:"casual",t:vx(G,k,S.react)});
  if(S.ask)out.push({n:"nar",t:S.ask.q,choice:S.ask.o.map(x=>({t:x.t,then:[{n:"nar",t:x.r}]}))});
  out.push({n:"nar",t:S.close});
  if(S.react)out.push({fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",2))},{n:"nar",t:"ความสนิทกับทุกคน +2"});
  return out;}
EVENTS.push(
 {id:"lv_val",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&(hmList(G).length?1:0)+hmOut(G).length>=2,steps:[{inject:G=>valSteps(G)}]},
 {id:"lv_valh",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&hmList(G).length>=2&&!hmOut(G).length,steps:[{inject:G=>[
   {n:"nar",t:"วันวาเลนไทน์ปีนี้ ทุกคนนัดกันมาหาคุณพร้อมกัน และไม่มีใครโกรธใครเลย"},...hmList(G).map(k=>({n:k,f:"happy",l:"casual",t:vx(G,k,HAREM_VAL)})),
   {fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",3))},{n:"nar",t:"ความสนิทกับทุกคน +3"}]}]},
 {id:"lv_back",look:"casual",bg:"camp",pri:80,when:G=>LOVE_IDS.some(k=>backDue(G,k)),steps:[{inject:G=>{const id=LOVE_IDS.find(k=>backDue(G,k));if(!id)return [];const f=G.F[id];f.awayBack=true;
   return [...((f.awayWhy==="break"?BREAK_BACK:RUN_BACK)[id]||[]).map(x=>({l:"casual",...x})),{fx:G2=>{delete G2.seen.lv_back;}}];}}]},
 ...HAREM_SCENES.map((S,i)=>({id:"lv_hm"+(i+1),look:"casual",bg:S.bg,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=S.wk&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>hmSteps(G,S)}]})),
 ...HAREM_YEAR.map(Y=>({id:"lv_hy_"+Y.k,annual:true,look:"casual",bg:Y.bg,pri:30,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=3&&G.week>=Y.wk&&G.week<=Y.wk+2&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>{const y=G.haremAbs!=null?Math.floor((absWeek(G)-G.haremAbs)/52):0;return [...(y>0?[{n:"nar",t:MEM_LINE.team.replace("{n}",y)}]:[]),...hmSteps(G,Y.v[(G.season||1)%Y.v.length])];}}]})));
// --- v1.89.11: every pair has its own quarrel — in the Valentine ring and in the spats while you see more than one ---
const pairKey=(a,b)=>[a,b].sort((x,y)=>LOVE_IDS.indexOf(x)-LOVE_IDS.indexOf(y)).join("_");
const PAIR={
 kati_mali:{ring:{kati:"มะลิ ฉันเคยยกข้าวเหนียวมะม่วงให้ได้ แต่อันนี้ไม่ยกให้นะ!",mali:"พี่กะทิไม่ต้องยก! มะลิจะชนะเอาเอง!"},
  spat:[["mali","pout","พี่กะทิได้นั่งข้างผู้จัดการตอนกินข้าวสามวันติดแล้วนะ วันนี้ตามะลิ!"],["kati","angry","ก็ฉันมาก่อน! ฉันอยู่ค่ายนี้ก่อนเธออีก!"],["mali","angry","มาก่อนไม่ได้แปลว่าจองได้ตลอดชีวิตนะคะ!"]]},
 kati_rin:{ring:{kati:"พี่รินคำนวณได้ทุกอย่าง แต่คำนวณใจผู้จัดการไม่ได้หรอก!",rin:"คำนวณได้ค่ะ ผลออกมาว่าเธอเสียเปรียบ"},
  spat:[["rin","pout","กะทิ เมื่อวานผู้จัดการคุยกับเธอสี่สิบนาที กับฉันยี่สิบนาที ฉันจดไว้"],["kati","angry","จดทำไมเล่า! จะเอาไปฟ้องใคร!"],["rin","pout","ไม่ได้ฟ้อง แค่ข้อมูลไม่สมดุล และฉันไม่ชอบข้อมูลที่ไม่สมดุล"]]},
 kati_ploy:{ring:{kati:"พี่พลอยสอนหนูมาตลอด วันนี้หนูจะให้ดูว่าเรียนจบแล้ว!",ploy:"ยังเร็วไปสิบปีนะ น้องกะทิ"},
  spat:[["ploy","happy","น้องกะทิ พี่ขอยืมผู้จัดการไปดูไฟต์ที่สนามอำเภอวันเสาร์นะ"],["kati","angry","ไม่ใช่ของให้ยืมนะคะพี่พลอย! แล้ววันเสาร์เขามีนัดกับหนู!"],["ploy","flustered","งั้นไปกันสามคน …ล้อเล่น พี่ไปคนเดียวก็ได้"]]},
 kati_fah:{ring:{kati:"ฟ้า! เวทีนี้ไม่ใช่ที่ให้มาเล่นนะ!",fah:"ฟ้าไม่ได้มาเล่น! ฟ้ามาเอาคืน!"},
  spat:[["fah","pout","กะทิ! เมื่อวานใครเอาไส้กรอกยายฟ้าไปให้ผู้จัดการ!"],["kati","pout","หนูให้ขนมเปี๊ยะร้านปู่ต่างหาก ไม่ได้แตะไส้กรอกเธอเลย!"],["fah","angry","…งั้นแปลว่าเธอก็ให้ของเขาเหมือนกันสินะ! ไม่ยอม!"]]},
 mali_rin:{ring:{mali:"พี่ริน! ตารางเดตของพี่รินไม่มีชื่อมะลิเลยนะ!",rin:"เพราะตารางนั้นทำไว้ก่อนฉันรู้ว่าเธอเป็นคู่แข่งค่ะ"},
  spat:[["mali","pout","รินแอบแก้ตารางให้ตัวเองได้วันอาทิตย์ทุกอาทิตย์ใช่ไหม!"],["rin","flustered","…วันอาทิตย์เป็นวันที่ทุกคนว่างที่สุด เป็นการตัดสินใจเชิงข้อมูลค่ะ"],["mali","angry","ข้อมูลอะไรล่ะ! ข้อมูลว่ารินอยากไปเองต่างหาก!"]]},
 mali_ploy:{ring:{mali:"พี่พลอยเก่งทุกอย่าง แต่เรื่องนี้มะลิไม่ยอม!",ploy:"ไม่ต้องยอม พี่ก็ไม่ได้ขอ"},
  spat:[["mali","sad","พี่พลอยสวยกว่า เก่งกว่า แล้วยังจะเอาผู้จัดการไปอีกเหรอคะ…"],["ploy","sad","…พี่ไม่ได้อยากชนะเธอเรื่องนี้นะมะลิ"],["mali","pout","แต่พี่ก็ไม่ยอมแพ้ใช่ไหมล่ะ!"]]},
 mali_fah:{ring:{mali:"พี่ฟ้า! คาราโอเกะคืนนั้นผู้จัดการร้องคู่กับมะลินะ!",fah:"แล้วไง! เขาซ้อนมอเตอร์ไซค์ฟ้ามาตั้งสามรอบ!"},
  spat:[["fah","angry","มะลิ! ส่งสติกเกอร์หัวใจให้ผู้จัดการวันละสิบอัน บ้ารึเปล่า!"],["mali","happy","ฟ้าก็ส่งสติกเกอร์แมววันละยี่สิบอันเหมือนกันนี่นา~"],["fah","flustered","น-นั่นมันแมว! ไม่เหมือนกัน!"]]},
 rin_ploy:{ring:{rin:"ฉันวิเคราะห์ไฟต์ของพี่มาสามปีแล้วค่ะ วันนี้ได้ใช้สักที",ploy:"สามปีข้างเวที กับสามนาทีบนเวที ไม่เหมือนกันนะ"},
  spat:[["rin","pout","พลอย สถิติบอกว่าผู้จัดการยิ้มตอนอ่านแชทเธอบ่อยกว่าแชทฉัน 1.4 เท่า"],["ploy","happy","เธอนั่งนับตอนเขาอ่านแชทด้วยเหรอ น่ากลัวนะเนี่ย"],["rin","angry","…ไม่ได้นับ แค่สังเกต และฉันขอเปลี่ยนเรื่องค่ะ"]]},
 rin_fah:{ring:{rin:"เธอต่อยแบบไม่มีแผน ฉันอ่านขาดตั้งแต่ก้าวแรก",fah:"แผนอะไร! ใจไปทางไหน หมัดฟ้าก็ไปทางนั้น!"},
  spat:[["fah","angry","ริน! เขียนในแฟ้มว่า 'ฟ้า: ความเสี่ยงสูง' หมายความว่าไง!"],["rin","happy","หมายความว่าเธอเป็นความเสี่ยงสูงค่ะ ทั้งบนเวที และในใจผู้จัดการ"],["fah","flustered","…ห-หา!? อันหลังนั่นชมหรือด่ากันแน่!"]]},
 ploy_fah:{ring:{ploy:"ซ้อมเจอกันมาตั้งหลายปี ฟ้ายังไม่เคยชนะพี่เลยนะ",fah:"วันนี้แหละ! ฟ้าจะชนะพี่ ทั้งบนเวที ทั้งเรื่องนี้!"},
  spat:[["fah","pout","พี่พลอย! เมื่อวานไปนั่งริมน้ำกับผู้จัดการใช่ไหม! ตรงนั้นที่ของฟ้านะ!"],["ploy","happy","ริมน้ำปิงยาวตั้งหลายกิโล ฟ้าจองไว้หมดเลยเหรอ"],["fah","angry","ใช่! ทั้งสาย! ห้ามใครไปนั่ง!"]]}};
const pairOf=(a,b)=>PAIR[pairKey(a,b)];
const PAIR_TALK={"kati_mali":[{"open":"หลังทะเลาะกันเรื่องที่นั่งข้างผู้จัดการ กะทิกับมะลิถูกครูแดงสั่งให้ล้างเวทีด้วยกันสองคน คุณเดินผ่านมาพอดี","lines":[{"n":"kati","f":"pout","l":"casual","t":"มะลิถูตรงนั้นซ้ำสามรอบแล้วนะ ทางนี้ยังไม่ได้ถูเลย"},{"n":"mali","f":"pout","l":"casual","t":"ก็พี่กะทิยืนขวางอยู่ตรงนั้นไงคะ! มะลิจะถูยังไง"},{"n":"kati","f":"angry","l":"casual","t":"ผู้จัดการคะ ช่วยบอกมะลิหน่อยว่าถูพื้นต้องถูจากในออกนอก"}],"q":"ทั้งคู่หันมามองคุณพร้อมกัน รอว่าจะพูดอะไร","good":{"t":"หยิบไม้ถูพื้นมาช่วยถูด้วยกันสามคน","then":[{"n":"nar","t":"เวทีสะอาดในสิบนาที มะลิแอบยิ้มให้กะทิตอนที่คุณหันหลัง"},{"n":"mali","f":"happy","l":"casual","t":"พี่กะทิถูเร็วกว่ามะลิจริงด้วย"}]},"bad":{"t":"บอกว่าใครถูเสร็จก่อนได้นั่งข้างคุณ","then":[{"n":"nar","t":"ทั้งคู่ถูแข่งกันจนน้ำกระเด็นใส่คุณทั้งตัว และยังเถียงกันต่อว่าใครเสร็จก่อน"}]},"close":"ครูแดงเดินมาดู แล้วสั่งให้ถูอีกรอบ เพราะเวทีมีรอยเท้าสามคู่"},{"open":"ดึกแล้ว มะลินั่งร้องไห้เงียบ ๆ อยู่หลังห้องน้ำหลังชนะไฟต์ กะทิเจอเธอก่อนคุณ","lines":[{"n":"kati","f":"surprised","l":"casual","t":"มะลิ… ชนะแล้วทำไมร้องล่ะ"},{"n":"mali","f":"sad","l":"casual","t":"พ่อไม่ทันได้เห็นมะลิชนะเลยสักครั้งค่ะ ทุกครั้งที่ชนะ มะลิยังมองหาพ่อในคนดูอยู่ดี"},{"n":"kati","f":"sad","l":"casual","t":"…หนูก็มองหาปู่ทุกครั้งที่ขึ้นเวที ทั้งที่รู้ว่าปู่ไม่อยู่แล้ว หนูนึกว่ามีหนูคนเดียวที่เป็นแบบนี้"}],"q":"คุณยืนอยู่ตรงทางเดิน ทั้งคู่ยังไม่เห็นคุณ","good":{"t":"ถอยออกมาเงียบ ๆ ให้ทั้งคู่ได้คุยกัน","then":[{"n":"nar","t":"คืนนั้นกะทิกับมะลินั่งคุยกันจนตีสอง เรื่องพ่อ เรื่องปู่ เรื่องที่ไม่เคยเล่าให้คุณฟัง"}]},"bad":{"t":"เดินเข้าไปปลอบมะลิทันที","then":[{"n":"mali","f":"flustered","l":"casual","t":"ผู้จัดการ…! ไม่ได้ร้องค่ะ! ควันเข้าตา!"},{"n":"nar","t":"กะทิลุกขึ้นแล้วเดินกลับห้องไปเงียบ ๆ"}]}},{"open":"เช้าวันอาทิตย์ กะทิกับมะลินั่งรอคุณอยู่ที่โต๊ะกินข้าวตัวเดิม ตรงกลางมีข้าวเหนียวมะม่วงจานเดียวกับช้อนสามคัน","lines":[{"n":"kati","f":"flustered","l":"casual","t":"หนูกับมะลิคุยกันแล้วค่ะ เรื่องที่นั่งข้างผู้จัดการ"},{"n":"mali","f":"happy","l":"casual","t":"ตกลงกันว่านั่งคนละข้างค่ะ~ ซ้ายพี่กะทิ ขวามะลิ ไม่ต้องแย่งกันแล้ว"},{"n":"kati","f":"pout","l":"casual","t":"แต่มีข้อแม้นะคะ ห้ามคุณแอบไปนั่งกับใครคนเดียวลับหลัง ต้องสามคนเสมอ"}],"q":"ทั้งคู่ยื่นช้อนมาให้คุณคนละคัน แล้วรอ","good":{"t":"รับช้อนทั้งสองคัน แล้วนั่งตรงกลาง","then":[{"n":"mali","f":"happy","l":"casual","t":"ตกลงนะคะ ทีมนี้ห้ามยุบ!"},{"n":"kati","f":"happy","l":"casual","t":"ปู่คะ หนูได้น้องสาวมาอีกคนแล้วค่ะ"}]},"bad":{"t":"ถามว่าแน่ใจเหรอ ไม่หึงกันแล้วจริง ๆ","then":[{"n":"kati","f":"pout","l":"casual","t":"ถามแบบนี้ ก็ไม่แน่ใจขึ้นมาเลยค่ะ"},{"n":"mali","f":"sad","l":"casual","t":"มะลิว่าเราไว้คุยกันใหม่ทีหลังดีกว่า"}]},"bold":{"t":"กินข้าวเหนียวมะม่วงคำแรกจากช้อนของทั้งสองคนพร้อมกัน","win":[{"n":"mali","f":"happy","l":"casual","t":"ทำได้ไงคะ! ปากกว้างขนาดนั้นเลย!"},{"n":"kati","f":"happy","l":"casual","t":"ปู่คะ คนนี้แหละ หนูเลือกถูกแล้ว"}],"lose":[{"n":"nar","t":"ข้าวเหนียวหล่นจากช้อนทั้งสองคัน มะม่วงเปื้อนเสื้อคุณเป็นทาง"},{"n":"kati","f":"pout","l":"casual","t":"ไว้คุยกันใหม่ตอนผู้จัดการกินข้าวเป็นนะคะ"}]}}],"kati_rin":[{"open":"สองวันหลังเรื่องกราฟเวลา กะทิเดินเข้าห้องวิเคราะห์พร้อมกระดาษวาดด้วยสีเทียน หัวกระดาษเขียนว่า 'เวลาที่รินคุยกับผู้จัดการเรื่องงาน แต่จริง ๆ ไม่ใช่เรื่องงาน'","lines":[{"n":"kati","f":"pout","l":"casual","t":"หนูก็ทำกราฟเป็นนะ! แท่งนี้สูงสุดเลย เมื่อวานรินคุยเรื่อง 'สถิติหมัดแย็บ' ไปสี่สิบนาที"},{"n":"rin","f":"pout","l":"casual","t":"กราฟนี้ไม่มีแกนตั้งค่ะ แล้วก็ไม่มีหน่วย แล้วแท่งที่สามเป็นรูปหัวใจ"},{"n":"kati","f":"angry","l":"casual","t":"ก็มันเป็นหัวใจจริง ๆ นี่!"}],"q":"ทั้งคู่ยื่นกราฟมาให้คุณคนละแผ่น รอให้ตัดสินว่าของใครถูก","good":{"t":"บอกว่ากราฟทั้งสองแผ่นลืมช่วงที่อยู่ด้วยกันสามคน","then":[{"n":"rin","f":"surprised","l":"casual","t":"…ตัวแปรที่หายไป ฉันไม่ได้นับช่วงนั้นเลยค่ะ"},{"n":"kati","f":"happy","l":"casual","t":"ช่วงนั้นเยอะที่สุดเลยนี่นา! แท่งนั้นต้องสูงทะลุกระดาษ!"}]},"bad":{"t":"ชี้ว่ากราฟของรินถูกต้องกว่า","then":[{"n":"kati","f":"pout","l":"casual","t":"…ค่ะ กราฟหนูมันเด็กอนุบาลทำ"},{"n":"nar","t":"กะทิขยำกระดาษแล้วเดินออกไป รินมองตามโดยไม่พูดอะไร"}]},"bold":{"t":"ฉีกกราฟทั้งสองแผ่น แล้วบอกว่าจากนี้ไม่ต้องนับอะไรอีกแล้ว","win":[{"n":"rin","f":"surprised","l":"casual","t":"…คุณเพิ่งฉีกข้อมูลสามเดือนของฉัน"},{"n":"kati","f":"happy","l":"casual","t":"ฮ่า ๆ ๆ! หน้ารินตอนนี้!"},{"n":"rin","f":"happy","l":"casual","t":"…แปลกจัง ฉันไม่โกรธเลยค่ะ เบาสบายด้วยซ้ำ"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"นั่นคือข้อมูลสามเดือนของฉันค่ะ ไม่มีสำรอง"},{"n":"kati","f":"pout","l":"casual","t":"…ของหนูวาดตั้งสองคืนนะ"}]}},{"open":"รินถือแฟ้มเทปไฟต์มาวางหน้ากะทิในยิม แฟ้มนั้นชื่อ 'กะทิ จุดอ่อน'","lines":[{"n":"kati","f":"angry","l":"casual","t":"จะเอามาประจานหนูเหรอคะ!"},{"n":"rin","f":"sad","l":"casual","t":"ไม่ใช่ค่ะ ฉันทำแฟ้มนี้ตั้งแต่ตอนทะเลาะกัน ตั้งใจจะเอาไว้ชนะเธอ"},{"n":"rin","f":"flustered","l":"casual","t":"แต่ดูไปดูมา ฉันเจอวิธีแก้ทุกจุดแล้วค่ะ …เอาไปใช้เถอะ เธอจะชกได้ดีขึ้น"}],"q":"กะทิมองแฟ้มในมือนาน แล้วเงยหน้ามองคุณ","good":{"t":"บอกกะทิว่ารินกำลังขอคืนดีด้วยวิธีของริน","then":[{"n":"kati","f":"happy","l":"casual","t":"วิธีของรินแปลกที่สุดในโลกเลยค่ะ ขอบคุณนะริน"},{"n":"rin","f":"flustered","l":"casual","t":"ไม่ต้องขอบคุณค่ะ แค่ชนะให้ได้ก็พอ"}]},"bad":{"t":"บอกว่าแฟ้มนี้ควรให้คุณดูก่อน","then":[{"n":"rin","f":"pout","l":"casual","t":"…ฉันทำให้กะทิ ไม่ได้ทำให้ผู้จัดการค่ะ"},{"n":"nar","t":"กะทิรับแฟ้มไป แต่ไม่ได้พูดอะไรกับรินอีก"}]}},{"open":"รินยื่นกระดาษพิมพ์ตารางให้คุณ หัวกระดาษเขียนว่า 'ตารางสามคน ฉบับแก้ไขครั้งที่ 7' กะทิยืนข้าง ๆ แขนกอดอก","lines":[{"n":"rin","f":"happy","l":"casual","t":"ฉันกับกะทิร่างด้วยกันค่ะ วันจันทร์ถึงพุธซ้อมด้วยกันสามคน วันพฤหัสของกะทิ วันศุกร์ของฉัน"},{"n":"kati","f":"pout","l":"casual","t":"วันเสาร์อาทิตย์หนูขอให้ว่างไว้ค่ะ ไม่ต้องมีตาราง …รินเถียงหนูเรื่องนี้ไปสองชั่วโมง"},{"n":"rin","f":"flustered","l":"casual","t":"แล้วฉันก็ยอมค่ะ เป็นครั้งแรกที่ฉันยอมให้มีช่องว่างในตาราง"}],"q":"ทั้งคู่รอให้คุณเซ็นชื่อท้ายตาราง","good":{"t":"เซ็นชื่อ แล้วเขียนเพิ่มว่า 'วันว่าง ไปด้วยกันสามคน'","then":[{"n":"kati","f":"happy","l":"casual","t":"เขียนแบบนั้นรินจะได้ยอมจริง ๆ แล้วค่ะ"},{"n":"rin","f":"happy","l":"casual","t":"ยอมค่ะ ตารางนี้สมบูรณ์ที่สุดเท่าที่ฉันเคยทำมา"}]},"bad":{"t":"ขอแก้ให้วันพฤหัสกับศุกร์สลับกันได้ตามใจคุณ","then":[{"n":"rin","f":"pout","l":"casual","t":"…นั่นทำให้ตารางไม่มีความหมายเลยค่ะ"},{"n":"kati","f":"pout","l":"casual","t":"หนูว่าเราเก็บไว้ก่อนดีกว่าริน"}]}}],"kati_ploy":[{"open":"พลอยท้ากะทิสปาร์สามยกหลังทะเลาะกัน ไม่ใส่นวม ไม่ต่อยจริง แค่ฝึกเชิง","lines":[{"n":"ploy","f":"happy","l":"casual","t":"ยกแรกไปแล้ว น้องกะทิยังเปิดการ์ดซ้ายเหมือนตอนอายุสิบห้า"},{"n":"kati","f":"angry","l":"casual","t":"พี่พลอยจำได้ด้วยเหรอคะว่าหนูอายุสิบห้าเป็นยังไง!"},{"n":"ploy","f":"happy","l":"casual","t":"จำได้ งานวัดที่อุตรดิตถ์ เด็กผู้หญิงคนเดียวที่ไม่ร้องไห้ตอนแพ้พี่"}],"q":"ทั้งคู่หยุดกลางยก หันมามองคุณที่ยืนจับเวลาอยู่","good":{"t":"บอกให้ชกต่ออีกสองยก ไม่ต้องสนใจคุณ","then":[{"n":"nar","t":"สองยกที่เหลือ ทั้งคู่ไม่พูดอะไรเลย แต่ยิ้มให้กันตลอด"},{"n":"kati","f":"happy","l":"casual","t":"พี่พลอยยังเก่งเหมือนเดิมเลยค่ะ"}]},"bad":{"t":"บอกว่ากะทิชนะยกนี้","then":[{"n":"ploy","f":"pout","l":"casual","t":"…เข้าข้างกันชัดเจนนะ"},{"n":"nar","t":"พลอยถอดผ้าพันมือ เดินออกจากยิมไปก่อนหมดยก"}]}},{"open":"พลอยนั่งอ่านจดหมายเก่าสีเหลืองอยู่บนเวทีตอนค่ำ กะทิเดินมาเจอ","lines":[{"n":"kati","f":"surprised","l":"casual","t":"นั่นลายมือปู่นี่คะ!"},{"n":"ploy","f":"sad","l":"casual","t":"ปู่ชัยชวนพี่มาค่ายนี้ แต่พยัคฆ์ทองให้ทุน บ้านพี่ต้องใช้เงิน …พี่อิจฉาน้องมาตลอด ที่ได้โตมากับปู่"},{"n":"kati","f":"sad","l":"casual","t":"…หนูนึกว่าพี่พลอยไม่เคยอิจฉาใคร"}],"q":"ทั้งคู่เงียบ แล้วหันมามองคุณที่ยืนอยู่ขอบเวที","good":{"t":"ปีนขึ้นเวทีไปนั่งข้างทั้งคู่ อ่านจดหมายด้วยกัน","then":[{"n":"kati","f":"happy","l":"casual","t":"ปู่เขียนว่าจะไม่ต้องชกคนเดียว …ตอนนี้พี่พลอยก็ไม่ต้องแล้วนะคะ"},{"n":"ploy","f":"flustered","l":"casual","t":"…น้องกะทิพูดเหมือนปู่เลย"}]},"bad":{"t":"บอกพลอยว่าตอนนั้นน่าจะมา","then":[{"n":"ploy","f":"sad","l":"casual","t":"…รู้แล้ว ไม่ต้องย้ำ"},{"n":"nar","t":"พลอยพับจดหมายเก็บ แล้วลงจากเวทีไป"}]},"bold":{"t":"บอกพลอยว่าปู่คงอยากให้มาวันนี้มากกว่าสิบเอ็ดปีก่อน เพราะวันนี้กะทิอยู่ด้วย","win":[{"n":"ploy","f":"sad","l":"casual","t":"…พี่ไม่เคยคิดแบบนั้นเลย"},{"n":"kati","f":"happy","l":"casual","t":"ปู่ชอบให้คนมาเจอกันตอนที่พร้อมค่ะ ปู่บอกหนูบ่อย ๆ"}],"lose":[{"n":"ploy","f":"sad","l":"casual","t":"…อย่าพูดแทนปู่ คุณไม่ได้รู้จักท่านตอนนั้น"},{"n":"nar","t":"กะทิเงียบไป พลอยพับจดหมายเก็บ"}]}},{"open":"เช้ามืดวันไหว้ครูเล็ก ๆ หน้าหิ้งปู่ กะทิกับพลอยคุกเข่าข้างกัน มีพวงมาลัยสองพวง","lines":[{"n":"kati","f":"flustered","l":"casual","t":"หนูขอพี่พลอยมาไหว้ปู่ด้วยกันค่ะ ปู่อยากให้พี่มาอยู่ที่นี่ตั้งนานแล้ว"},{"n":"ploy","f":"happy","l":"casual","t":"พี่บอกปู่แล้วว่าพี่มาแล้ว และจะไม่แย่งอะไรจากเด็กที่ปู่เลี้ยงมา …แค่ขอยืนข้าง ๆ ผู้จัดการอีกฝั่งหนึ่ง ถ้าน้องยอม"},{"n":"kati","f":"happy","l":"casual","t":"ฝั่งซ้ายของหนู ฝั่งขวาของพี่พลอยค่ะ ปู่จะได้เห็นชัด ๆ ทั้งสองคน"}],"q":"ทั้งคู่หันมามองคุณ รอคำตอบต่อหน้ารูปปู่","good":{"t":"ไหว้ปู่ แล้วสัญญาว่าจะดูแลทั้งสองคนให้ดี","then":[{"n":"ploy","f":"happy","l":"casual","t":"ปู่ได้ยินแล้ว …ผิดสัญญาไม่ได้นะ"},{"n":"kati","f":"happy","l":"casual","t":"ปู่คงยิ้มอยู่แน่เลยค่ะ ค่ายปู่ได้คนมาอยู่เพิ่มอีกคน"}]},"bad":{"t":"บอกว่าขอคิดดูก่อน","then":[{"n":"kati","f":"sad","l":"casual","t":"…ต่อหน้าปู่เลยนะคะ"},{"n":"ploy","f":"sad","l":"casual","t":"ไม่เป็นไร พี่รอได้ พี่รอมาสิบเอ็ดปีแล้ว"}]}}],"kati_fah":[{"open":"เช้าวันงานวัด กะทิปั่นจักรยานคันเก่าของปู่มารับคุณที่หน้าค่าย ฟ้าขี่มอเตอร์ไซค์ของยายมาจอดเทียบพอดี","lines":[{"n":"fah","f":"happy","l":"casual","t":"ขึ้นมอไซค์ฟ้า! ถึงก่อนสิบนาที ทันกินไส้กรอกเจ้าดังก่อนหมด!"},{"n":"kati","f":"angry","l":"casual","t":"จักรยานปู่ปลอดภัยกว่า! แล้วงานวัดเขาไม่ได้แข่งกันไปถึงนะฟ้า!"},{"n":"fah","f":"angry","l":"casual","t":"เรื่องไส้กรอกเมื่อวานยังไม่จบนะกะทิ! วันนี้ฟ้าต้องชนะสักเรื่อง!"}],"q":"ทั้งคู่ตบเบาะรถตัวเองพร้อมกัน","good":{"t":"ให้กะทิซ้อนมอไซค์ฟ้า ส่วนคุณปั่นจักรยานตามไป","then":[{"n":"nar","t":"ตลอดทาง กะทิกอดเอวฟ้าแน่นแล้วกรี๊ดทุกโค้ง ฟ้าหัวเราะจนต้องจอดข้างทาง"},{"n":"kati","f":"flustered","l":"casual","t":"…ฟ้าขี่เก่งจริงด้วย แต่หนูจะไม่บอกปู่นะว่ากรี๊ด"}]},"bad":{"t":"เลือกมอเตอร์ไซค์ เพราะเร็วกว่า","then":[{"n":"fah","f":"happy","l":"casual","t":"ฮ่า! ชนะ!"},{"n":"nar","t":"กะทิปั่นจักรยานไปงานวัดคนเดียว แล้วไม่ยอมเดินซุ้มเดียวกับคุณทั้งคืน"}]},"bold":{"t":"ท้าแข่ง จักรยานกับมอไซค์ ใครถึงงานวัดก่อนเลือกของกินก่อน แล้วคุณขอเป็นกรรมการ","win":[{"n":"nar","t":"ฟ้าติดไฟแดงสามแยก กะทิลัดทุ่งนาตามทางที่ปู่เคยพาปั่น เข้าเส้นชัยห่างกันแค่ช่วงตัวเดียว"},{"n":"fah","f":"happy","l":"casual","t":"ทางลัดในนาเหรอ! โกง! …แต่เท่ดี"},{"n":"kati","f":"happy","l":"casual","t":"ทางของปู่ค่ะ ไว้หนูพาฟ้าปั่นบ้างนะ"}],"lose":[{"n":"nar","t":"ฟ้าชนะห่างไกล ส่วนกะทิมาถึงตอนไส้กรอกหมดพอดี ทั้งคู่ไม่มีใครดีใจเลยสักคน"},{"n":"fah","f":"sad","l":"casual","t":"ชนะแล้วไม่สนุกเลยแฮะ"}]}},{"open":"ฝนตกหนัก ฟ้าร้องดังทั้งคืน กะทิเดินผ่านห้องฟ้าแล้วได้ยินเสียงสะอื้น","lines":[{"n":"kati","f":"sad","l":"casual","t":"ฟ้า… กลัวฟ้าร้องเหรอ"},{"n":"fah","f":"angry","l":"casual","t":"ไม่ได้กลัว! …ก็กลัว ตอนเด็กแม่ไปตอนคืนพายุแบบนี้ พ่อนั่งกอดฟ้าทั้งคืน"},{"n":"kati","f":"sad","l":"casual","t":"…ปู่รับหนูมาเลี้ยงตอนแปดขวบค่ะ หนูมีปู่ ฟ้ามียาย เราโตมาแบบเดียวกันเลย"}],"q":"คุณยืนอยู่หน้าประตูพร้อมไฟฉาย ทั้งคู่หันมาเห็น","good":{"t":"นั่งลงกับพื้น ฟังทั้งคู่เล่าเรื่องปู่กับยายจนพายุผ่าน","then":[{"n":"fah","f":"flustered","l":"casual","t":"…นายนั่งเฉย ๆ ก็ได้นะ แต่ห้ามไป"},{"n":"kati","f":"happy","l":"casual","t":"ฟ้า ปู่หนูกับยายฟ้า ถ้าได้เจอกันต้องคุยกันถูกคอแน่ ๆ เลย"}]},"bad":{"t":"บอกว่าไม่ต้องกลัว ฟ้าร้องไม่ทำอะไรหรอก","then":[{"n":"fah","f":"angry","l":"casual","t":"ฟ้ารู้! ไม่ต้องมาสอน!"},{"n":"nar","t":"ฟ้าดึงผ้าห่มคลุมหัว ไม่ยอมพูดกับใครอีกทั้งคืน"}]}},{"open":"เช้าวันพระ ฟ้าพากะทิกับคุณไปกินข้าวที่บ้านยายชานเมือง กะทิถือขนมเปี๊ยะ ฟ้าถือไส้กรอกห่อใบตอง","lines":[{"n":"fah","f":"flustered","l":"casual","t":"ยาย นี่กะทิ คู่แข่งฟ้า …แต่วันนี้ไม่ได้มาแข่ง มากินข้าวกับยายด้วยกัน"},{"n":"kati","f":"happy","l":"casual","t":"สวัสดีค่ะคุณยาย หนูกะทิค่ะ หนูจะช่วยดูแลฟ้าเองนะคะ ถึงฟ้าจะดื้อมากก็ตาม"},{"n":"fah","f":"flustered","l":"casual","t":"…ฟ้าไม่ได้ดื้อ! แล้วก็… ยาย ฟ้าไม่ได้ชนะกะทินะ แต่ก็ไม่ได้แพ้ เรายืนข้างคนนี้ด้วยกัน ยายเป็นพยานนะ"}],"q":"ยายยิ้มแล้วหันมามองคุณ ทั้งคู่ก็หันมามองตาม รอให้คุณไหว้ยายเป็นคนสุดท้าย","good":{"t":"ไหว้ยาย แล้วสัญญาต่อหน้ายายว่าจะดูแลทั้งสองคน","then":[{"n":"npc","who":"ยายของฟ้า","t":"ยายจำไว้แล้วนะลูก ผิดสัญญายายตีด้วยสากกะเบือ"},{"n":"fah","f":"flustered","l":"casual","t":"…พูดต่อหน้ายายแล้ว ห้ามผิดสัญญานะ ยายดุกว่าฟ้าอีก"},{"n":"kati","f":"happy","l":"casual","t":"เราสองคนเป็นหลานตายายที่โตมาเหมือนกันแล้วนะคะฟ้า"}]},"bad":{"t":"แซวว่าคู่แข่งอะไรมาไหว้ยายด้วยกัน","then":[{"n":"fah","f":"angry","l":"casual","t":"ใครให้แซวต่อหน้ายาย! …ไม่คุยด้วยแล้ว!"},{"n":"kati","f":"pout","l":"casual","t":"หนูว่าวันนี้ผู้จัดการพูดผิดที่ผิดเวลาค่ะ"}]}}],"mali_rin":[{"open":"เช้าวันจันทร์ รินเปิดปฏิทินออนไลน์ของตัวเอง แล้วเจอสติกเกอร์สีชมพู 'มะลิ' แปะอยู่ทุกวันอาทิตย์ทั้งปี ห้าสิบสองช่อง","lines":[{"n":"rin","f":"surprised","l":"casual","t":"เธอเข้าไฟล์ของฉันได้ยังไงคะ"},{"n":"mali","f":"happy","l":"casual","t":"รหัสผ่านคือวันเกิดผู้จัดการไงคะ~ เดาง่ายจะตาย"},{"n":"rin","f":"flustered","l":"casual","t":"…นั่นมันเรื่องส่วนตัวค่ะ! ทั้งรหัสผ่าน ทั้ง… เหตุผลที่ใช้รหัสนั้น"}],"q":"ทั้งคู่หันมามองคุณ คนหนึ่งยิ้มกว้าง อีกคนหน้าแดงจนถึงหู","good":{"t":"เสนอให้ใช้ปฏิทินเดียวกันสามคน แต่ละคนคนละสี","then":[{"n":"rin","f":"flustered","l":"casual","t":"…ไฟล์เดียว สามสี สิทธิ์แก้ไขเท่ากัน ก็ได้ค่ะ"},{"n":"mali","f":"happy","l":"casual","t":"เย้ มะลิขอสีชมพูนะ! แล้วรหัสผ่านใหม่ขอเป็นวันเกิดมะลิ!"}]},"bad":{"t":"บอกรินให้เปลี่ยนรหัสผ่านซะ","then":[{"n":"mali","f":"pout","l":"casual","t":"…มะลิแค่อยากมีชื่ออยู่ในปฏิทินบ้างเอง"},{"n":"nar","t":"รินลบสติกเกอร์ทั้งห้าสิบสองอันทีละอัน ช้า ๆ โดยไม่หันไปมองมะลิ"}]}},{"open":"มะลินั่งกดเครื่องคิดเลขอยู่ในครัว หน้าเครียด ข้าง ๆ มีใบเสร็จค่ารักษายายกองหนึ่ง รินเดินผ่านมา","lines":[{"n":"rin","f":"surprised","l":"casual","t":"มะลิ เธอบวกเลขผิดสามบรรทัดค่ะ"},{"n":"mali","f":"sad","l":"casual","t":"…มะลิไม่เก่งเลขค่ะ แต่ต้องส่งเงินกลับบ้านทุกเดือน ไม่อยากให้ใครรู้ว่าไม่พอ"},{"n":"rin","f":"flustered","l":"casual","t":"ขอดูได้ไหมคะ …ฉันไม่เก่งเรื่องคน แต่เก่งเรื่องตัวเลข"}],"q":"ทั้งคู่ยังไม่รู้ว่าคุณยืนอยู่ตรงประตูครัว","good":{"t":"ถอยออกมาเงียบ ๆ ปล่อยให้รินช่วยมะลิ","then":[{"n":"nar","t":"คืนนั้นรินทำตารางรายจ่ายให้บ้านมะลิ สีพาสเทลทั้งแผ่น มะลิกอดรินจนแว่นเบี้ยว"}]},"bad":{"t":"เดินเข้าไปบอกว่าจะให้เงินช่วยเอง","then":[{"n":"mali","f":"flustered","l":"casual","t":"…ไม่เอาค่ะ! มะลิไม่อยากเป็นภาระผู้จัดการ!"},{"n":"nar","t":"มะลิเก็บใบเสร็จลงกล่องรีบ ๆ รินมองคุณแล้วส่ายหน้าเบา ๆ"}]}},{"open":"รินกับมะลิเชิญคุณไปห้องวิเคราะห์ บนจอเป็นตารางชื่อ 'วันอาทิตย์ของเรา' มีชื่อสามชื่อทุกช่อง","lines":[{"n":"mali","f":"happy","l":"casual","t":"รินสอนมะลิทำตารางแล้วค่ะ ช่องสีชมพูมะลิระบายเอง"},{"n":"rin","f":"happy","l":"casual","t":"มะลิสอนฉันว่าไม่ต้องคำนวณทุกอย่างค่ะ บางวันแค่กินข้าวด้วยกันก็พอ"},{"n":"rin","f":"flustered","l":"casual","t":"ช่องสุดท้ายยังว่างค่ะ เป็นช่องของคุณ …ถ้าคุณยอมให้เราสองคนมีคุณอยู่ทุกช่อง"}],"q":"ทั้งคู่รอคำตอบ มะลิกอดแขนรินไว้","good":{"t":"ระบายช่องว่างสุดท้ายเป็นสีชมพูด้วยตัวเอง","then":[{"n":"mali","f":"happy","l":"casual","t":"เย้~ ตารางเต็มแล้ว! ห้ามลบนะ!"},{"n":"rin","f":"happy","l":"casual","t":"บันทึกแล้วค่ะ …และสำรองไว้สามที่"}]},"bad":{"t":"ขอดูสูตรคำนวณก่อนว่าแบ่งยุติธรรมไหม","then":[{"n":"rin","f":"pout","l":"casual","t":"…นี่ไม่ใช่เรื่องสูตรค่ะ"},{"n":"mali","f":"pout","l":"casual","t":"มะลินึกว่าผู้จัดการจะดีใจซะอีก"}]},"bold":{"t":"ลบตารางทั้งหมด แล้วพิมพ์ในช่องเดียวว่า 'ทุกวัน สามคน'","win":[{"n":"rin","f":"surprised","l":"casual","t":"…สูตรที่สั้นที่สุดที่ฉันเคยเห็นค่ะ"},{"n":"mali","f":"happy","l":"casual","t":"เย้~! ช่องนี้มะลิระบายชมพูเอง!"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"ฉันไม่ได้สำรองไฟล์นั้นไว้ค่ะ"},{"n":"mali","f":"pout","l":"casual","t":"…ช่องสีชมพูที่มะลิระบายหายหมดเลย"}]}}],"mali_ploy":[{"open":"หลายวันหลังจากที่มะลิบอกว่าสู้พลอยไม่ได้ มะลิมาซ้อมด้วยหางม้าสูงกับเสื้อแขนยาวสีดำ แบบเดียวกับพลอยเป๊ะ","lines":[{"n":"mali","f":"flustered","l":"casual","t":"มะลิจะเล่นคอมโบเข่าโค้งของพี่พลอยให้ดูนะคะ! ผู้จัดการชอบท่านี้นี่!"},{"n":"nar","t":"มะลิกระโดดเข่า หมุนตัวครึ่งรอบ แล้วล้มก้นจ้ำเบ้าลงกลางเวที"},{"n":"ploy","f":"surprised","l":"casual","t":"…มะลิ ทำไมแต่งตัวเหมือนพี่"}],"q":"มะลินั่งกองอยู่กลางเวที หน้าแดง ไม่กล้ามองใคร","good":{"t":"บอกว่าชอบคอมโบของมะลิเองมากกว่า","then":[{"n":"ploy","f":"happy","l":"casual","t":"ใช่ ศอกกลับหลังของมะลิ พี่ยังป้องกันไม่ได้เลย"},{"n":"mali","f":"happy","l":"casual","t":"จริงเหรอคะ งั้นมะลิมัดผมกลับเป็นแบบเดิมนะ"}]},"bad":{"t":"ชมว่าคอมโบนั้นพลอยทำได้สวยที่สุด","then":[{"n":"mali","f":"sad","l":"casual","t":"…ค่ะ มะลิรู้อยู่แล้ว"},{"n":"nar","t":"มะลิแกะหนังยางรัดผมออก แล้วเดินลงจากเวทีไปเงียบ ๆ"}]},"bold":{"t":"บอกว่าทรงผมใหม่น่ารักดี แต่ท่าล้มเมื่อกี้น่ารักกว่า","win":[{"n":"mali","f":"flustered","l":"casual","t":"ผู้จัดการ! …ฮ่า ๆ ๆ ก้นมะลิยังเจ็บอยู่เลย"},{"n":"ploy","f":"happy","l":"casual","t":"พี่ก็ล้มท่านี้ตอนหัดครั้งแรกนะ ล้มแรงกว่าด้วย มา พี่สอนท่าลงให้"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"…ไม่ต้องล้อก็ได้ค่ะ"},{"n":"ploy","f":"pout","l":"casual","t":"จังหวะนี้ไม่ใช่เวลาแซวนะ"}]}},{"open":"พลอยสอนมะลิพันมือในยิมตอนเช้า มะลิพันเบี้ยวไปทั้งสองข้าง","lines":[{"n":"ploy","f":"happy","l":"casual","t":"ใจเย็น พันช้า ๆ ทีละรอบ พ่อพี่สอนแบบนี้"},{"n":"mali","f":"sad","l":"casual","t":"ไม่เคยมีใครพันมือให้มะลิเลยค่ะ พ่อเคยบอกว่าผู้หญิงชกมวยไม่มีอนาคต มะลิเลยหัดเองจากคลิปหลังพ่อไป …ไม่เคยพันสวยเลย"},{"n":"ploy","f":"flustered","l":"casual","t":"…งั้นต่อจากนี้ พี่พันให้ ทุกไฟต์ ไม่ต้องพันเองแล้ว"}],"q":"ทั้งคู่หันมามองคุณที่ถือแก้วชาร้อนสองแก้วมา","good":{"t":"ส่งชาให้ทั้งคู่ แล้วนั่งดูพลอยพันมือให้มะลิจนเสร็จ","then":[{"n":"mali","f":"happy","l":"casual","t":"สวยที่สุดตั้งแต่มะลิชกมวยมาเลยค่ะ… ขอบคุณนะคะพี่พลอย"},{"n":"ploy","f":"happy","l":"casual","t":"น้องสาวพี่ ต้องพันสวยที่สุดในค่าย"}]},"bad":{"t":"เสนอว่าจะพันมือให้มะลิเอง","then":[{"n":"ploy","f":"sad","l":"casual","t":"…ได้ งั้นพี่ไปก่อน"},{"n":"mali","f":"flustered","l":"casual","t":"มะลิอยากให้พี่พลอยพันต่อนะคะ…"}]}},{"open":"วันก่อนไฟต์ของมะลิ พลอยพันมือให้มะลิในห้องแต่งตัว คุณเข้ามาพอดี","lines":[{"n":"mali","f":"happy","l":"casual","t":"ผู้จัดการคะ มะลิกับพี่พลอยตกลงกันแล้ว ต่อจากนี้ไม่แข่งกันแล้วค่ะ"},{"n":"ploy","f":"happy","l":"casual","t":"พี่จะดูแลมะลิเหมือนน้อง มะลิจะทำขนมครกให้พี่ไม่ไหม้ …ส่วนคุณ อยู่ในมุมของเราทั้งสองคน ห้ามย้ายไปไหน"},{"n":"mali","f":"flustered","l":"casual","t":"แต่ผู้จัดการต้องตกลงด้วยนะคะ ไม่งั้นไม่นับ"}],"q":"พลอยผูกปมผ้าพันมือปมสุดท้าย แล้วทั้งคู่ยื่นกำปั้นมาหาคุณ","good":{"t":"ชนกำปั้นกับทั้งสองคนพร้อมกัน","then":[{"n":"mali","f":"happy","l":"casual","t":"เป็นทีมแล้วค่ะ~! พรุ่งนี้มะลิชนะแน่!"},{"n":"ploy","f":"happy","l":"casual","t":"ชนกำปั้นแล้ว ห้ามถอนนะ ในค่ายมวยถือว่าเป็นสัญญา"}]},"bad":{"t":"บอกให้ไว้คุยกันหลังไฟต์","then":[{"n":"mali","f":"pout","l":"casual","t":"…ค่ะ หลังไฟต์ก็ได้"},{"n":"ploy","f":"pout","l":"casual","t":"พี่ว่าคุณพลาดจังหวะที่ดีที่สุดไปแล้ว"}]}}],"mali_fah":[{"open":"คาราโอเกะคืนวันศุกร์ มะลิกับฟ้าแย่งไมค์กันกลางร้าน เพลงคู่ที่จองไว้มีไมค์แค่สองตัว","lines":[{"n":"fah","f":"angry","l":"casual","t":"เพลงนี้ฟ้าจองร้องคู่กับผู้จัดการ!"},{"n":"mali","f":"pout","l":"casual","t":"มะลิจองก่อนตั้งสองเพลงค่า"},{"n":"fah","f":"happy","l":"casual","t":"งั้นร้องสามคน! ไมค์ตัวเดียวก็ได้! ห้ามใครออก!"}],"q":"ทั้งคู่ยื่นไมค์มาให้คุณถือตรงกลาง","good":{"t":"ร้องสามคนจนจบเพลง เพี้ยนแค่ไหนก็ไม่หยุด","then":[{"n":"nar","t":"เพี้ยนทั้งร้าน แต่คะแนนจากเครื่องได้ 98 ทั้งร้านปรบมือ"},{"n":"mali","f":"happy","l":"casual","t":"ฟ้าเสียงดีกว่าที่คิดนะ~"},{"n":"fah","f":"flustered","l":"casual","t":"…มะลิก็ด้วย! ไม่ได้ชม! พูดความจริง!"}]},"bad":{"t":"ส่งไมค์ให้ฟ้า แล้วไปนั่งข้างมะลิ","then":[{"n":"fah","f":"angry","l":"casual","t":"ร้องคนเดียวก็ได้!"},{"n":"nar","t":"ฟ้าร้องเพลงอกหักสามเพลงติด ไม่ยอมส่งไมค์ให้ใครอีก"}]}},{"open":"มะลิเจอฟ้านั่งเงียบ ๆ ที่ท่าน้ำหลังค่าย ถือรูปเก่าใบหนึ่ง","lines":[{"n":"mali","f":"surprised","l":"casual","t":"ฟ้า… รูปใครคะ"},{"n":"fah","f":"sad","l":"casual","t":"แม่ฟ้าไปตอนฟ้ายังเด็ก แล้วไม่กลับมาอีกเลย พ่อก็… ไม่อยู่แล้ว ฟ้าไม่เคยบอกใคร …ห้ามสงสารฟ้านะ!"},{"n":"mali","f":"sad","l":"casual","t":"มะลิไม่สงสารหรอกค่ะ พ่อมะลิก็จากไปตอนมะลิสิบสี่ ไม่เหมือนกันหรอก แต่… มะลิแค่อยากนั่งข้าง ๆ"}],"q":"ทั้งคู่นั่งเงียบอยู่ริมน้ำ คุณเดินมาถึงพอดี","good":{"t":"นั่งลงห่าง ๆ ไม่พูดอะไร ปล่อยให้ทั้งคู่เงียบไปด้วยกัน","then":[{"n":"fah","f":"flustered","l":"casual","t":"…มะลิ ส่งสติกเกอร์มาวันละยี่สิบอันก็ได้ ฟ้าไม่ว่าแล้ว"},{"n":"mali","f":"happy","l":"casual","t":"งั้นเริ่มคืนนี้เลยนะคะ"}]},"bad":{"t":"เข้าไปบอกฟ้าว่าผ่านมานานแล้ว อย่าคิดมากเลย","then":[{"n":"fah","f":"angry","l":"casual","t":"นายไม่รู้อะไรเลย!"},{"n":"nar","t":"ฟ้าลุกขึ้นขี่มอเตอร์ไซค์ออกไป มะลิมองตามแล้วหันมามองคุณแบบผิดหวัง"}]},"bold":{"t":"ชวนทั้งคู่ตะโกนใส่แม่น้ำให้สุดเสียง","win":[{"n":"fah","f":"angry","l":"casual","t":"ฟ้าไม่ได้โกรธใครแล้วโว้ย!"},{"n":"mali","f":"sad","l":"casual","t":"พ่อคะ! มะลิชนะมาตั้งหลายไฟต์แล้วนะ!"},{"n":"nar","t":"ทั้งคู่หัวเราะทั้งน้ำตา หมาบ้านฝั่งตรงข้ามเห่าตอบสามรอบ"}],"lose":[{"n":"nar","t":"ลุงบ้านริมน้ำเปิดหน้าต่างมาดุ ทั้งคู่ตกใจเงียบกริบ"},{"n":"fah","f":"pout","l":"casual","t":"ช่างเถอะ อารมณ์หายหมดแล้ว"}]}},{"open":"มะลิกับฟ้านั่งรออยู่บนมอเตอร์ไซค์ของยายฟ้า มะลินั่งซ้อนท้าย ทั้งคู่ใส่หมวกกันน็อกลายเดียวกัน","lines":[{"n":"fah","f":"happy","l":"casual","t":"หมวกสามใบ! ฟ้าซื้อมาแล้ว! ชมพูของมะลิ ลายเสือของฟ้า สีดำของนาย ซื้อแล้วคืนไม่ได้!"},{"n":"mali","f":"happy","l":"casual","t":"แล้วก็ส่งสติกเกอร์ได้ไม่จำกัดค่ะ~ ฟ้าอนุญาตแล้ว"},{"n":"fah","f":"flustered","l":"casual","t":"…มอไซค์นั่งได้สามคน ถ้านายนั่งตรงกลาง! ผิดกฎหมาย! แต่ช่างมัน!"}],"q":"ทั้งคู่ตบเบาะตรงกลางพร้อมกัน","good":{"t":"ชวนเดินไปด้วยกันสามคนแทน ปลอดภัยกว่า","then":[{"n":"fah","f":"happy","l":"casual","t":"ก็ได้! เดินก็ได้! ไปร้านไส้กรอกแล้วต่อคาราโอเกะ!"},{"n":"mali","f":"happy","l":"casual","t":"ทีมนี้ห้ามยุบนะคะ"}]},"bad":{"t":"ขึ้นนั่งตรงกลางตามที่ทั้งคู่บอก","then":[{"n":"nar","t":"ไปได้สิบเมตร ตำรวจจราจรเป่านกหวีดเรียก ใบสั่งใบแรกของทีม"},{"n":"fah","f":"pout","l":"casual","t":"ช่างเถอะ! เดี๋ยวค่อยตกลงใหม่!"}]}}],"rin_ploy":[{"open":"รินวางรายงานเล่มบางไว้บนกระเป๋าซ้อมของพลอย หน้าปกเขียนว่า 'พลอย vs ริน · พยากรณ์ผล'","lines":[{"n":"ploy","f":"surprised","l":"casual","t":"ริน… เธอทำรายงานพยากรณ์ว่าตัวเองแพ้ หกสิบสองเปอร์เซ็นต์"},{"n":"rin","f":"pout","l":"casual","t":"ข้อมูลไม่โกหกค่ะ พี่สูงกว่า เก่งกว่า แล้วเขายิ้มให้แชทพี่บ่อยกว่า ฉันนับแล้ว"},{"n":"ploy","f":"sad","l":"casual","t":"…สมัยพยัคฆ์ทอง เธอเคยทำรายงานแบบนี้ให้พี่ก่อนทุกไฟต์ ไม่เคยทำให้ตัวเองเลยสักเล่ม"}],"q":"ทั้งคู่หันมามองคุณที่ยืนถือรายงานอยู่","good":{"t":"บอกว่ารายงานขาดตัวแปรสำคัญ: คนที่ต้องเลือกไม่อยากเลือก","then":[{"n":"rin","f":"flustered","l":"casual","t":"…ถ้าใส่ตัวแปรนี้ ผลจะไม่มีใครแพ้เลยค่ะ"},{"n":"ploy","f":"happy","l":"casual","t":"งั้นเขียนเล่มใหม่ คราวนี้พี่ช่วยเขียนด้วย"}]},"bad":{"t":"ถามว่าตัวเลขหกสิบสองคิดมาจากอะไร","then":[{"n":"rin","f":"pout","l":"casual","t":"…ภาคผนวก ข หน้าสิบสี่ค่ะ"},{"n":"nar","t":"รินเก็บรายงานคืนแล้วเดินออกไป พลอยถอนหายใจยาว"}]}},{"open":"คืนฝนตก รินกับพลอยติดฝนอยู่ใต้ชายคาหน้ายิม ไม่มีใครพูดอะไรอยู่นาน","lines":[{"n":"rin","f":"sad","l":"casual","t":"…ตอนฉันลาออกจากพยัคฆ์ทอง ฉันไม่ได้บอกลาพี่เลยค่ะ"},{"n":"rin","f":"sad","l":"casual","t":"ที่นั่นไม่เคยฟังข้อมูลฉันเลย แล้ววันหนึ่งเถ้าแก่สั่งให้น้องในค่ายขึ้นชกทั้งที่เจ็บ ฉันทนดูไม่ได้ เลยลาออกมา ทิ้งพี่ไว้คนเดียว"},{"n":"ploy","f":"sad","l":"casual","t":"…พี่รู้ พี่ไม่เคยโกรธเธอ พี่แค่เสียใจที่ไม่ได้ออกมาด้วยกันตั้งแต่ตอนนั้น"}],"q":"คุณกางร่มเดินมาถึง ทั้งคู่เงยหน้ามอง","good":{"t":"ยื่นร่มให้ทั้งคู่ใช้ด้วยกัน แล้วเดินตากฝนกลับเอง","then":[{"n":"ploy","f":"happy","l":"casual","t":"…คนนี้แหละ เธอเลือกถูกแล้ว ริน"},{"n":"rin","f":"flustered","l":"casual","t":"พี่ก็เลือกถูกค่ะ …ฉันจดไว้แล้ว"}]},"bad":{"t":"ถามว่าตอนนั้นใครผิด","then":[{"n":"rin","f":"sad","l":"casual","t":"…ฉันไม่อยากคำนวณเรื่องนี้ค่ะ"},{"n":"nar","t":"พลอยวิ่งฝ่าฝนกลับห้องไปก่อน รินยืนอยู่ใต้ชายคาคนเดียว"}]}},{"open":"รินกับพลอยวางแฟ้มเล่มหนาตรงหน้าคุณ หน้าปกเขียนว่า 'แผนซ้อมพลอย โดยริน ฉบับค่ายศิริชัย'","lines":[{"n":"rin","f":"happy","l":"casual","t":"ฉันเคยทำแผนให้พี่ที่พยัคฆ์ทอง แต่เถ้าแก่ไม่เคยใช้ คราวนี้เราใช้ได้จริงแล้วค่ะ"},{"n":"ploy","f":"happy","l":"casual","t":"พี่ซ้อมตามแผนริน รินนั่งข้างเวทีทุกไฟต์ …แล้วเราแบ่งคุณกันคนละครึ่ง"},{"n":"rin","f":"flustered","l":"casual","t":"ไม่ใช่ครึ่งค่ะ ฉันคำนวณแล้ว ความรักไม่ได้หารแบบนั้น …มันคูณ"}],"q":"ทั้งคู่รอให้คุณเปิดแฟ้มหน้าสุดท้าย","good":{"t":"เปิดหน้าสุดท้ายแล้วเซ็นชื่อเป็นผู้จัดการทีม","then":[{"n":"ploy","f":"happy","l":"casual","t":"เซ็นแล้ว ทีมพยัคฆ์ทองเก่าย้ายมาครบแล้ว"},{"n":"rin","f":"happy","l":"casual","t":"ยืนยันแล้วค่ะ …ทีมนี้ดีที่สุดที่ฉันเคยอยู่"}]},"bad":{"t":"บอกว่าคูณแบบนั้นไม่มีในคณิตศาสตร์จริง","then":[{"n":"rin","f":"pout","l":"casual","t":"…ทุกคนเข้าใจที่ฉันหมายถึงยกเว้นคุณค่ะ"},{"n":"ploy","f":"sad","l":"casual","t":"เก็บแฟ้มไว้ก่อนเถอะริน"}]},"bold":{"t":"เขียนต่อในหน้าว่างท้ายแฟ้มเอง: 'แผนบทที่สอง ผู้จัดการพาทั้งสองคนไปทะเล'","win":[{"n":"rin","f":"flustered","l":"casual","t":"แผนนี้ไม่มีอะไรรองรับเลยค่ะ …อนุมัติ"},{"n":"ploy","f":"happy","l":"casual","t":"ทะเลเหรอ พี่ว่ายน้ำเก่งกว่าชกมวยอีกนะ"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"นี่คือแฟ้มที่ฉันทำมาสามปี แล้วคุณเขียนทับด้วยปากกาลูกลื่น"},{"n":"ploy","f":"sad","l":"casual","t":"เก็บแฟ้มไว้ก่อนเถอะริน"}]}}],"rin_fah":[{"open":"หลังเรื่อง 'ความเสี่ยงสูง' ฟ้าวางแฟ้มสีแดงไว้บนโต๊ะริน หน้าปกเขียนด้วยปากกาเมจิกว่า 'ริน: น่าเบื่อสูง'","lines":[{"n":"rin","f":"pout","l":"casual","t":"คำว่า 'น่าเบื่อ' สะกดผิดค่ะ แล้วข้อสามข้อมูลไม่ครบ"},{"n":"fah","f":"angry","l":"casual","t":"ไม่ต้องตรวจการบ้าน! อ่านข้อสี่สิ!"},{"n":"rin","f":"surprised","l":"casual","t":"ข้อสี่… 'ดื่มชาเย็นไม่ใส่น้ำแข็ง เพราะกลัวเจือจาง แปลกที่สุดในโลก'"}],"q":"ทั้งคู่หันมามองคุณ ฟ้าแขนกอดอก รินถือแฟ้มค้างไว้","good":{"t":"ชี้ว่าฟ้าสังเกตรินละเอียดกว่าที่ฟ้าคิด","then":[{"n":"fah","f":"flustered","l":"casual","t":"…ก็แค่สังเกต! นักมวยต้องสังเกตคู่แข่ง!"},{"n":"rin","f":"happy","l":"casual","t":"ถูกทุกข้อเลยค่ะ …ยกเว้นคำสะกด"}]},"bad":{"t":"หัวเราะใส่แฟ้มของฟ้า","then":[{"n":"fah","f":"angry","l":"casual","t":"หัวเราะทำไม! ฟ้าตั้งใจเขียนนะ!"},{"n":"nar","t":"ฟ้าดึงแฟ้มคืนแล้วฉีกทิ้งกลางห้อง รินเก็บเศษกระดาษใส่ซองไว้เงียบ ๆ"}]},"bold":{"t":"เสนอให้ทั้งคู่สลับชีวิตกันหนึ่งวัน รินขี่มอไซค์ ฟ้าจัดตาราง","win":[{"n":"nar","t":"ตารางของฟ้ามีแค่สามช่อง: กิน ต่อย กิน รินขี่มอไซค์ได้สิบเมตรแล้วจอดกรี๊ด แต่ขอขี่อีกรอบ"},{"n":"rin","f":"happy","l":"casual","t":"…ตารางสามช่องของฟ้า ทำงานได้ดีกว่าที่คิดค่ะ"},{"n":"fah","f":"happy","l":"casual","t":"ส่วนรินขี่ช้ากว่ายายฟ้าตอนแปดสิบ! แต่ไม่เลว!"}],"lose":[{"n":"nar","t":"รินขี่มอไซค์ไปชนกองฟางหน้าค่าย ส่วนตารางของฟ้าหายไปตั้งแต่สิบโมงเช้า"},{"n":"rin","f":"pout","l":"casual","t":"…ขอกลับไปเป็นตัวเองค่ะ"},{"n":"fah","f":"pout","l":"casual","t":"ฟ้าก็ด้วย!"}]}},{"open":"ฟ้านั่งดูเทปไฟต์ที่ตัวเองแพ้อยู่ในห้องวิเคราะห์คนเดียวตอนดึก รินเข้ามาเห็น","lines":[{"n":"fah","f":"sad","l":"casual","t":"…อย่าบอกใครนะว่าฟ้ามาดูเทป ฟ้าชกด้วยใจ ไม่ได้ชกด้วยแผน"},{"n":"rin","f":"happy","l":"casual","t":"ใจเธอแม่นกว่าแผนฉันหลายไฟต์แล้วค่ะ ฉันอิจฉา"},{"n":"fah","f":"surprised","l":"casual","t":"ริน อิจฉาฟ้าเหรอ"}],"q":"รินเปิดเทปต่อ ทั้งคู่นั่งดูด้วยกัน คุณยืนอยู่หน้าห้อง","good":{"t":"ปิดประตูให้เบา ๆ ปล่อยให้ทั้งคู่ดูต่อ","then":[{"n":"nar","t":"เช้าวันรุ่งขึ้น ฟ้ามีแผนชกเป็นครั้งแรกในชีวิต เขียนด้วยลายมือของสองคน"}]},"bad":{"t":"เข้าไปชี้จุดที่ฟ้าพลาด","then":[{"n":"fah","f":"angry","l":"casual","t":"ฟ้ารู้แล้ว! ไม่ต้องมาซ้ำ!"},{"n":"rin","f":"pout","l":"casual","t":"…เมื่อกี้เรากำลังคุยกันดี ๆ อยู่นะคะ"}]}},{"open":"รินกับฟ้ายืนอยู่ข้างเวที ฟ้าถือแผนชกที่เขียนสองลายมือ รินถือหมวกกันน็อกของยายฟ้า","lines":[{"n":"fah","f":"happy","l":"casual","t":"รินสอนฟ้าวางแผน ฟ้าสอนรินซ้อนมอไซค์ ยุติธรรม!"},{"n":"rin","f":"flustered","l":"casual","t":"ซ้อนมาสามรอบแล้วค่ะ หัวใจเต้นแรงจนลืมจด …สนุกที่สุดในชีวิต"},{"n":"fah","f":"happy","l":"casual","t":"สรุป! นายอยู่ในแผนของริน แล้วก็อยู่บนเบาะหลังของฟ้า! ห้ามบ่นทั้งสองที่!"}],"q":"ทั้งคู่ยื่นแผนกับหมวกกันน็อกมาให้คุณพร้อมกัน","good":{"t":"รับทั้งสองอย่าง ใส่หมวกแล้วอ่านแผน","then":[{"n":"rin","f":"happy","l":"casual","t":"รับครบทั้งสองอย่าง ตรงตามแบบจำลองที่ดีที่สุดค่ะ"},{"n":"fah","f":"happy","l":"casual","t":"เป็นทีมแล้ว! ความเสี่ยงสูงทั้งทีม!"}]},"bad":{"t":"รับแค่แผน บอกว่าไม่ซ้อนมอไซค์","then":[{"n":"fah","f":"angry","l":"casual","t":"เลือกแค่ของรินอีกแล้ว!"},{"n":"rin","f":"sad","l":"casual","t":"…แบบจำลองนี้ล้มเหลวค่ะ"}]}}],"ploy_fah":[{"open":"ฟ้าท้าพลอยวิ่งขึ้นเขาหลังค่าย ใครถึงยอดก่อนได้ริมน้ำไปครอง เดิมพันที่ยังไม่จบตั้งแต่ทะเลาะกันครั้งก่อน","lines":[{"n":"fah","f":"happy","l":"casual","t":"ริมน้ำของฟ้า! ใครชนะได้ไป! ห้ามออมมือ!"},{"n":"ploy","f":"happy","l":"casual","t":"พ่อพี่จับเวลาวิ่งเขาลูกนี้ทุกวันตั้งแต่พี่สิบขวบนะ ฟ้าแน่ใจเหรอ"},{"n":"fah","f":"angry","l":"casual","t":"แน่ใจ! นาย ไปยืนรอที่ยอด!"}],"q":"ทั้งคู่ย่อตัวที่เส้นเริ่ม รอสัญญาณจากคุณ","good":{"t":"ปล่อยให้แข่งจริง แล้วรอที่ยอดพร้อมน้ำสองขวด","then":[{"n":"nar","t":"พลอยถึงก่อนหนึ่งก้าว แล้วหันกลับไปยื่นมือดึงฟ้าขึ้นมา"},{"n":"fah","f":"pout","l":"casual","t":"อีกรอบ! พรุ่งนี้!"},{"n":"ploy","f":"happy","l":"casual","t":"ทุกวันเลย พี่จะจับเวลาให้"}]},"bad":{"t":"ประกาศให้ฟ้าชนะก่อนเริ่ม เพราะริมน้ำสำคัญกับฟ้า","then":[{"n":"fah","f":"angry","l":"casual","t":"ฟ้าไม่อยากได้ของฟรี! นายคิดว่าฟ้าชนะเองไม่ได้เหรอ!"},{"n":"nar","t":"ฟ้าวิ่งขึ้นเขาไปคนเดียว พลอยมองคุณแล้วส่ายหน้า"}]}},{"open":"หลังไฟต์ที่ฟ้าแพ้ พลอยนั่งพันน้ำแข็งให้มือฟ้าอยู่ในห้องพักนักมวย","lines":[{"n":"fah","f":"sad","l":"casual","t":"…ซ้อมเจอพี่มาตั้งหลายปี ฟ้าไม่เคยชนะพี่เลย ไม่เคยชนะอะไรที่สำคัญเลย"},{"n":"ploy","f":"sad","l":"casual","t":"รู้ไหม ทุกครั้งที่ซ้อมกับฟ้า พี่ต้องใช้ทุกอย่างที่มี ไม่มีใครทำให้พี่เหนื่อยได้ขนาดนั้น"},{"n":"ploy","f":"happy","l":"casual","t":"ฟ้าคือคู่ซ้อมที่สำคัญที่สุดของพี่ ตั้งแต่ไหนแต่ไร"}],"q":"ฟ้าเงยหน้ามองพลอยนาน แล้วหันมาเห็นคุณที่ประตู","good":{"t":"ยกนิ้วโป้งให้ทั้งคู่ แล้วปล่อยให้คุยกันต่อ","then":[{"n":"fah","f":"flustered","l":"casual","t":"…พี่พลอย พรุ่งนี้ซ้อมกันอีกนะ ฟ้าจะชนะให้ได้"},{"n":"ploy","f":"happy","l":"casual","t":"พี่รอ ทุกวันเลย"}]},"bad":{"t":"เข้าไปบอกฟ้าว่าแพ้ไม่เป็นไรหรอก","then":[{"n":"fah","f":"angry","l":"casual","t":"เป็นสิ! นายไม่รู้หรอก!"},{"n":"ploy","f":"pout","l":"casual","t":"…เมื่อกี้ฟ้ากำลังจะยิ้มแล้วนะ"}]},"bold":{"t":"ท้าฟ้าว่าถ้าวันไหนชนะพลอยได้ จะยอมซ้อนท้ายทั้งเดือนไม่บ่นสักคำ","win":[{"n":"fah","f":"happy","l":"casual","t":"จริงนะ! พรุ่งนี้เลย! พี่พลอยห้ามออมมือ!"},{"n":"ploy","f":"happy","l":"casual","t":"งั้นพี่ต้องตั้งใจกว่าเดิมแล้วสิ"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"นายคิดว่าฟ้าชกเพราะอยากได้รางวัลเหรอ"},{"n":"ploy","f":"sad","l":"casual","t":"เมื่อกี้ฟ้ากำลังจะยิ้มแล้วนะ"}]}},{"open":"เช้ามืด พลอยกับฟ้ารอคุณอยู่ที่ท่าน้ำหลังค่าย ม้านั่งตัวยาวตัวเดียว มีที่ว่างตรงกลาง","lines":[{"n":"fah","f":"happy","l":"casual","t":"ฟ้าแพ้วิ่งขึ้นเขามาสามเดือนติด! เลยยกริมน้ำให้พี่พลอยครึ่งหนึ่ง! แต่ม้านั่งตัวนี้ของสามคน!"},{"n":"ploy","f":"happy","l":"casual","t":"พี่ไม่ได้อยากได้ริมน้ำหรอก พี่อยากได้คู่ซ้อมคนนี้ไว้นาน ๆ …แล้วก็คุณด้วย"},{"n":"fah","f":"flustered","l":"casual","t":"…ถ้านายไม่นั่งตรงกลาง ม้านั่งจะเอียง! ฟ้าคำนวณแล้ว! เหมือนริน!"}],"q":"ทั้งคู่ขยับให้ที่ว่างตรงกลางกว้างขึ้นอีกนิด","good":{"t":"นั่งลงตรงกลาง ดูพระอาทิตย์ขึ้นด้วยกัน","then":[{"n":"ploy","f":"happy","l":"casual","t":"ตรงเวลาพอดี พระอาทิตย์ขึ้นตอนคุณนั่งลง"},{"n":"fah","f":"happy","l":"casual","t":"ม้านั่งไม่เอียงแล้ว! ฟ้าบอกแล้ว!"}]},"bad":{"t":"นั่งริมสุด ให้ฟ้านั่งกลางแทน","then":[{"n":"fah","f":"pout","l":"casual","t":"ไม่ใช่แบบนี้! ฟ้าอยากให้นายอยู่ตรงกลาง!"},{"n":"ploy","f":"sad","l":"casual","t":"ไว้มาใหม่พรุ่งนี้ก็ได้"}]}}]};
const HM_FORM={"open":"เช้ามืดหลังวิ่งเสร็จ สองคนที่เคยทะเลาะกันหนักที่สุดชวนคุณนั่งร้านน้ำเต้าหู้หน้าตลาด ปาท่องโก๋จานเดียววางอยู่ตรงกลาง","say":{"kati":"หนูไม่เคยคิดว่าจะนั่งกินปาท่องโก๋กับคนที่เคยทะเลาะด้วยแบบนี้ …แต่หนูอยากให้เป็นแบบนี้ทุกเช้าค่ะ","mali":"มะลิกับเขาคุยกันจนน้ำเต้าหู้เย็นหมดแล้วค่ะ~ สรุปว่า… ผู้จัดการไม่ต้องเลือกแล้ว","rin":"ฉันคำนวณมาทุกทางแล้วค่ะ ทางที่ไม่มีใครต้องเสียใจ มีอยู่ทางเดียว คือทางนี้","ploy":"พี่ไม่เคยชอบผลเสมอ แต่ถ้าเสมอกับเธอ พี่ยอม","fah":"ไม่ต้องเลือก! ไม่ต้องหนี! อยู่ตรงนี้สามคน! …แต่ปาท่องโก๋ชิ้นสุดท้ายของฟ้า!"},"q":"ทั้งคู่วางมือบนโต๊ะ รอว่าคุณจะวางมือทับไหม","yes":"วางมือทับมือทั้งสองคน","yes_r":"แม่ค้าน้ำเต้าหู้แถมปาท่องโก๋ให้อีกจาน บอกว่าเห็นทั้งคู่ทะเลาะกันหน้าร้านมาตั้งแต่ปีก่อน","shy":"…ทั้งคู่แน่ใจจริง ๆ นะ","shy_r":"ทั้งคู่พยักหน้าพร้อมกัน แล้วหัวเราะกับความเขินของตัวเอง","no":"ขอเวลาอีกหน่อย ฉันยังไม่พร้อม","no_r":"ทั้งคู่มองหน้ากัน แล้วค่อย ๆ ดึงมือกลับ ไม่มีใครโกรธ แต่ปาท่องโก๋จานนั้นไม่มีใครแตะอีกเลย","note":"ทั้งคู่ยอมรับกันแล้ว · คุณมีฮาเร็มแล้ว ใครที่คุณคบอยู่แต่ยังไม่เข้าทีม ก็ยังเป็นคบซ้อนเหมือนเดิม","no_note":"ยังเป็นคบซ้อนเหมือนเดิม · อีกสักพักทั้งคู่จะถามใหม่"};
const HM_JOIN={"v":{"3":{"open":"วันหยุด ทีมชวนคุณไปปิกนิกริมน้ำ มีผ้าปูเพิ่มมาอีกผืน คนที่ยังไม่ได้อยู่ในทีมนั่งรออยู่บนผืนนั้น","yes_r":"ทุกคนลากผ้าปูมาต่อกันเป็นผืนเดียว ส้มตำถาดเดียวไม่พอแล้ว"},"4":{"open":"คืนงานวัด ทีมพาคุณไปซุ้มปาเป้า ได้ตุ๊กตามาห้าตัวพอดี คนที่ยังไม่ได้อยู่ในทีมยืนถือตัวสุดท้ายรออยู่","yes_r":"ห้าคนถือตุ๊กตาห้าตัวเดินออกจากงานวัด ลุงซุ้มปาเป้าบอกว่าปีหน้าขอขึ้นราคา"},"5":{"open":"ดึกแล้ว ไฟเวทีในค่ายยังเปิดอยู่ ทีมนั่งห้อยขาเรียงกันบนขอบเวที เว้นที่ว่างไว้ที่เดียว คนสุดท้ายยืนรออยู่ใต้เชือกเวที","yes_r":"ขอบเวทีเต็มทุกช่อง ไม่มีใครพูดอะไร แต่ไม่มีใครอยากลุกไปนอน"}},"newbie":{"kati":"หนูคุยกับทุกคนครบแล้วค่ะ ทีละคน ทะเลาะมาก็หลายรอบ …ขอเข้าทีมด้วยคนได้ไหมคะ","mali":"มะลิคุยกับทุกคนแล้วค่ะ ร้องไห้ไปสองรอบ หัวเราะไปสิบรอบ ทุกคนบอกว่าได้ …ผู้จัดการล่ะคะ","rin":"ฉันได้คำยืนยันจากสมาชิกทุกคนแล้วค่ะ เป็นลายลักษณ์อักษร เหลือแค่ลายเซ็นคุณ","ploy":"พี่ไปคุยกับทุกคนมาแล้ว ทีละคน บางคนต้องชกกันก่อนถึงจะคุยรู้เรื่อง …พี่ขอเข้าทีมนะ","fah":"ฟ้าคุยกับทุกคนแล้ว! ไม่มีใครค้าน! …นายก็ห้ามค้าน!"},"welcome":{"3":{"kati":"มานั่งตรงนี้เลยค่ะ ผ้าปูหนูกว้างพอ","mali":"มะลิทำข้าวเหนียวมาเผื่อแล้วค่า~","rin":"ฉันเพิ่มชื่อในตารางแล้วค่ะ ทุกช่องยังเป็นสีชมพูเหมือนเดิม","ploy":"มาแล้วก็ช่วยถือตะกร้าขากลับด้วยนะ กติกาทีม","fah":"เข้ามาแล้วห้ามออก! กติกาฟ้า!"},"4":{"kati":"ตุ๊กตาตัวนั้นของเธอแล้วนะ หนูปาได้เองนะคะตัวนั้น","mali":"ห้าตัวห้าคนพอดีเลย เหมือนรู้ล่วงหน้า","rin":"ความน่าจะเป็นที่ได้ห้าตัวพอดีคือสี่เปอร์เซ็นต์ค่ะ …คืนนี้คือคืนนั้น","ploy":"ยินดีต้อนรับ พรุ่งนี้ตีห้าวิ่งขึ้นเขาพร้อมกันนะ","fah":"ตุ๊กตาหมีของฟ้าตัวใหญ่สุด! ห้ามแย่ง! …แต่ยืมกอดได้"},"5":{"kati":"ที่ว่างนี้เว้นไว้ให้เธอตั้งแต่แรกแล้วค่ะ","mali":"ครบแล้วค่ะ~ ห้าคน ไม่ขาดใครแล้ว","rin":"ข้อมูลครบห้าชุดแล้วค่ะ ฉันไม่ต้องคำนวณอะไรอีกแล้ว","ploy":"ขึ้นมานั่งได้แล้ว ไม่ต้องยืนรอใครอีก","fah":"ครบแล้ว! ห้ามใครลงจากเวทีก่อนฟ้า!"}},"q":"ทุกคนหันมามองคุณ รอคำตอบพร้อมกัน","yes":"ต้อนรับสมาชิกใหม่เข้าทีม","shy":"ขอบคุณที่ทุกคนยอมรับกัน","shy_r":"ไม่มีใครพูดอะไร แต่มือหลายมือวางซ้อนกันอยู่ตรงกลาง","no":"ขอเวลาก่อน ยังไม่พร้อมให้ทีมโตขึ้น","no_r":"ไม่มีใครโกรธ แต่ทางกลับวันนั้นเงียบกว่าทุกครั้ง","note":"ทีมผู้จัดการมีสมาชิกเพิ่มแล้ว","no_note":"ยังไม่เข้าทีม · ยังเป็นคบซ้อนเหมือนเดิม อีกสักพักจะถามใหม่"};
const PT_NOTE={"st_up":"ทั้งคู่เข้าใจกันมากขึ้นอีกนิด","st_down":"ทั้งคู่ยังไม่พร้อม เรื่องนี้ต้องใช้เวลาอีกหน่อย","accept":"ทั้งคู่ยอมรับกันแล้ว","bold_win":"กล้าดี! ทั้งคู่เข้าใจกันมากขึ้นอีกนิด","bold_lose":"พังไปนิด… เรื่องนี้ต้องใช้เวลาอีกหน่อย"};
const MONO_STORY={"kati":[{"bg":"camp","open":"ครูแดงเป็นไข้ คลาสเด็กวันเสาร์เลยตกเป็นของกะทิคนเดียวเป็นครั้งแรก เด็กสิบสองคนวิ่งรอบเวทีไม่มีใครฟังใคร","lines":[{"n":"kati","f":"flustered","l":"casual","t":"ทุกคนคะ! ยืนเข้าแถว! …ได้โปรด!"},{"n":"nar","t":"เด็กผู้ชายตัวเล็กที่สุดสะดุดเชือกเวทีล้ม แล้วร้องไห้ลั่นยิม"},{"n":"kati","f":"sad","l":"casual","t":"…ตอนปู่สอน ทำไมดูง่ายจังเลยคะ"}],"q":"กะทิหันมามองคุณที่ยืนอยู่ข้างเวที","good":{"t":"ใส่เป้าล่อ แล้วเป็นคู่ซ้อมให้เด็ก ๆ ล้มให้ดูทุกหมัด","then":[{"n":"nar","t":"เด็ก ๆ หัวเราะจนลืมร้องไห้ ต่อแถวรอต่อยคุณกันยาวเหยียด"},{"n":"kati","f":"happy","l":"casual","t":"ปู่ก็ล้มให้หนูดูแบบนี้เลยค่ะ …หนูลืมไปแล้วว่าปู่ทำแบบนี้"}]},"bad":{"t":"ตะโกนให้เด็ก ๆ เงียบ","then":[{"n":"nar","t":"เด็กเงียบไปหนึ่งวินาที แล้วร้องไห้พร้อมกันสามคน"},{"n":"kati","f":"sad","l":"casual","t":"ปู่ไม่เคยตะโกนใส่เด็กเลยนะคะ"}]},"bold":{"t":"ประกาศว่าใครเตะเป้าแรงสุดได้ไอติม คุณเลี้ยงเอง","win":[{"n":"nar","t":"เด็กสิบสองคนเตะเป้าเหมือนชิงแชมป์ คลาสจบแบบไม่มีใครวิ่งเล่นอีกเลย"},{"n":"kati","f":"happy","l":"casual","t":"ผู้จัดการติดหนี้ไอติมสิบสองแท่งนะคะ หนูจดไว้แล้ว"}],"lose":[{"n":"nar","t":"รถไอติมขับผ่านหน้าค่ายพอดี เด็กทั้งสิบสองคนวิ่งตามรถไปหมด"},{"n":"kati","f":"pout","l":"casual","t":"คลาสจบก่อนเวลาสี่สิบนาทีค่ะ"}]}},{"bg":"night","open":"สามวันก่อนไฟต์โชว์ที่งานวัด คุณเจอกะทิซ้อมกระสอบตอนดึก ตัวร้อนจัด หน้าซีด","lines":[{"n":"kati","f":"flustered","l":"casual","t":"หนูไม่เป็นไรค่ะ! แค่เหงื่อออกเยอะ"},{"n":"nar","t":"เธอปล่อยหมัดอีกชุด แล้วต้องจับเชือกเวทีไว้ไม่ให้ล้ม"},{"n":"kati","f":"sad","l":"casual","t":"ปู่บอกว่านักมวยห้ามถอนตัวเพราะไข้ …ปู่ไม่เคยถอนตัวเลย"}],"q":"กะทิมองคุณเหมือนกลัวว่าคุณจะพูดอะไร","good":{"t":"พาไปหาหมอ แล้วนั่งเฝ้าจนเธอหลับ","then":[{"n":"kati","f":"sad","l":"casual","t":"…ตอนหนูป่วย ปู่ก็นั่งตรงนั้นแหละค่ะ เก้าอี้ตัวนั้น"},{"n":"nar","t":"ไข้ลดในสองวัน ไฟต์โชว์ที่งานวัดเธอชนะสบาย"}]},"bad":{"t":"ปล่อยให้ซ้อมต่อ เพราะเธอขอร้อง","then":[{"n":"nar","t":"เช้าวันรุ่งขึ้นครูแดงเจอกะทินอนซมอยู่บนเวที แล้วดุคุณเสียงดังทั้งค่าย"},{"n":"kati","f":"sad","l":"casual","t":"…หนูขอโทษค่ะ ผู้จัดการโดนดุเพราะหนู"}]},"bold":{"t":"อุ้มเธอลงจากเวที แล้วบอกว่าคืนนี้ปู่ไม่อยู่ ฉันตัดสินใจแทน","win":[{"n":"kati","f":"flustered","l":"casual","t":"…ปู่ก็เคยอุ้มหนูลงจากเวทีแบบนี้ตอนสิบสาม แล้วพูดเหมือนกันเป๊ะเลยค่ะ"}],"lose":[{"n":"kati","f":"angry","l":"casual","t":"หนูไม่ใช่เด็กแล้วนะคะ! ปล่อยหนูลง!"},{"n":"nar","t":"เธองอนไปสองวัน แต่ก็ยอมไปหาหมอ"}]}},{"bg":"camp","open":"กะทิเจอสมุดบัญชีเล่มเก่าของปู่ในลิ้นชักห้องทำงาน หน้าสุดท้ายเป็นตัวเลขหนี้ที่ยังจ่ายไม่หมด","lines":[{"n":"kati","f":"sad","l":"casual","t":"หนูรู้ว่าค่ายมีหนี้ แต่ไม่รู้ว่าเยอะขนาดนี้ …ปู่ไม่เคยบอกหนูเลย"},{"n":"kati","f":"flustered","l":"casual","t":"หนูเก็บเงินรางวัลไว้ก้อนหนึ่งค่ะ เอาไปจ่ายด้วยนะคะ ค่ายนี้ก็บ้านหนูเหมือนกัน"}],"q":"เธอยื่นซองเงินมาให้ มือสั่นนิด ๆ","good":{"t":"รับไว้แค่ค่าขนมปีใหม่ แล้วบอกว่าหนี้เป็นของคุณ แต่ค่ายเป็นของเราทั้งคู่","then":[{"n":"kati","f":"happy","l":"casual","t":"ค่าขนมปีใหม่ ได้ค่ะ หนูจะซื้อขนมเปี๊ยะร้านปู่มาเยอะ ๆ"}]},"bad":{"t":"บอกว่าเรื่องเงินไม่ใช่เรื่องของเธอ","then":[{"n":"kati","f":"sad","l":"casual","t":"…ค่ะ หนูขอโทษที่ยุ่ง"},{"n":"nar","t":"เธอวางสมุดคืนที่เดิม แล้วไม่พูดถึงมันอีกเลย"}]},"bold":{"t":"เปิดสมุดหน้าใหม่ เขียนหัวว่า 'สมุดของเรา' แล้วให้เธอเขียนบรรทัดแรก","win":[{"n":"kati","f":"happy","l":"casual","t":"บรรทัดแรก… 'ข้าวซอยป้าแดง สองชาม ผู้จัดการเลี้ยง' ค่ะ"},{"n":"nar","t":"ทั้งคู่หัวเราะจนป้าแดงชะโงกหน้ามาดูว่าเกิดอะไรขึ้น"}],"lose":[{"n":"kati","f":"sad","l":"casual","t":"…หนูเขียนไม่ลงค่ะ ลายมือปู่อยู่หน้าก่อนหน้านี้เอง"},{"n":"nar","t":"คืนนั้นเธอนั่งเปิดหน้าเก่า ๆ ดูลายมือปู่จนดึก"}]}},{"bg":"kitchen","open":"กะทิลองทำไข่เจียวหมูสับแบบที่ปู่ทำให้ทุกคืนก่อนไฟต์ ครัวค่ายเต็มไปด้วยควัน","lines":[{"n":"kati","f":"flustered","l":"casual","t":"ทำไมมันไหม้ทุกรอบเลยคะ! ปู่ใส่อะไรเพิ่มนะ…"},{"n":"kati","f":"sad","l":"casual","t":"หนูไม่เคยถามปู่ว่าทำยังไง นึกว่าจะมีคนทำให้กินไปตลอด"}],"q":"กะทิยื่นตะหลิวมาให้คุณ หน้าเปื้อนเขม่า","good":{"t":"ยืนข้างเตา แล้วให้เธอเล่าทีละขั้นเท่าที่จำได้","then":[{"n":"kati","f":"happy","l":"casual","t":"ปู่ตีไข่กับน้ำปลาก่อน แล้วรอให้น้ำมันร้อนจนมีควันนิด ๆ ใช่! ปู่บอกว่า 'ใจเย็น ไข่รู้'"},{"n":"nar","t":"ไข่เจียวจานที่สี่ฟูเหลืองสวย กะทินั่งกินไปยิ้มไป"}]},"bad":{"t":"เสนอซื้อไข่เจียวร้านหน้าค่ายแทน","then":[{"n":"kati","f":"pout","l":"casual","t":"มันไม่เหมือนกันค่ะ"},{"n":"nar","t":"เธอล้างกระทะเงียบ ๆ แล้วเก็บไข่ที่เหลือเข้าตู้เย็น"}]},"bold":{"t":"ใส่พริกขี้หนูลงไปกำมือหนึ่ง ทำเป็นสูตรของคุณเอง","win":[{"n":"kati","f":"surprised","l":"casual","t":"เผ็ดมาก! แต่อร่อย! ไม่เหมือนของปู่เลย …เป็นสูตรของเราค่ะ"}],"lose":[{"n":"nar","t":"ไข่เจียวเผ็ดจนทั้งคู่น้ำตาไหล ป้าแดงต้องเอานมมาให้คนละแก้ว"},{"n":"kati","f":"pout","l":"casual","t":"ปู่คงหัวเราะเยาะเราอยู่แน่ ๆ"}]}},{"bg":"camp","open":"เด็กหญิงที่กะทิสอนมาตั้งแต่คลาสแรกชนะไฟต์แรกในชีวิต แล้ววิ่งมากอดกะทิกลางเวที","lines":[{"n":"kati","f":"happy","l":"casual","t":"…ครูคะ หนูชนะแล้ว เด็กคนนั้นเรียกหนูว่าครูค่ะ"},{"n":"kati","f":"happy","l":"casual","t":"ตอนหนูชนะไฟต์แรก ปู่ไม่พูดอะไรเลย แค่ยืนยิ้ม …หนูเพิ่งเข้าใจว่าปู่รู้สึกยังไง"}],"q":"เด็กหญิงยืนรออยู่ข้างเวที กะทิหันมามองคุณ","good":{"t":"ส่งกะทิกลับไปหาเด็กก่อน แล้วค่อยกอดเธอทีหลัง","then":[{"n":"nar","t":"กะทิพาเด็กไปซื้อปาท่องโก๋ร้านเดียวกับที่ปู่เคยพาเธอไป"},{"n":"kati","f":"happy","l":"casual","t":"หมัดดีนะ แต่ต้องใช้ให้ถูกที่ …หนูพูดประโยคของปู่ได้แล้วค่ะ"}]},"bad":{"t":"แซวว่าแก่แล้ว ได้เป็นครูซะแล้ว","then":[{"n":"kati","f":"pout","l":"casual","t":"หนูกำลังซึ้งอยู่นะคะ"},{"n":"nar","t":"เด็กหญิงหัวเราะคุณ ส่วนกะทิไม่หัวเราะด้วย"}]},"bold":{"t":"ชวนไปฉลองที่ร้านอาหารทะเลที่ปู่เคยพากะทิไปหลังไฟต์แรก","win":[{"n":"nar","t":"กะทิสั่งปูตัวเดียว แล้วยกให้เด็กกินหมดทั้งตัว ตัวเองกินแต่ข้าว แบบเดียวกับที่ปู่เคยทำ"},{"n":"kati","f":"happy","l":"casual","t":"ข้าวเปล่าอร่อยที่สุดในโลกเลยค่ะคืนนี้"}],"lose":[{"n":"nar","t":"ร้านนั้นปิดไปตั้งแต่ปีก่อน ป้ายเก่าซีดจนอ่านไม่ออก"},{"n":"kati","f":"sad","l":"casual","t":"…ไม่เป็นไรค่ะ ไปร้านอื่นก็ได้"}]}},{"bg":"camp","open":"กะทิแปะตารางใหม่ไว้หน้าห้องคุณ ตีห้าถึงสามทุ่ม มีช่อง 'กินข้าวกับกะทิ' วันละสามช่อง ส่วนวันอาทิตย์ที่คุณตั้งใจจะนอนทั้งวัน ถูกขีดฆ่าเป็น 'สอนคลาสเด็กกับกะทิ'","lines":[{"n":"kati","f":"happy","l":"casual","t":"หนูจัดให้แล้วค่ะ! คุณจะได้ไม่ลืมกินข้าวอีก"},{"n":"nar","t":"คุณถอนหายใจ แล้วหลุดปากออกไปว่า 'กะทิ ผมไม่ใช่เด็กในคลาสนะ'"},{"n":"kati","f":"pout","l":"casual","t":"หนูแค่อยากอยู่ด้วยกันเยอะ ๆ เอง ไม่ได้คิดว่าคุณเป็นเด็กสักหน่อย"}],"q":"กะทิดึงตารางลงมาพับเก็บ ไม่ยอมมองหน้าคุณ","good":{"t":"ขอตารางคืน แล้วแก้วันอาทิตย์เป็น 'ตื่นสายกับกะทิ'","then":[{"n":"kati","f":"flustered","l":"casual","t":"…ตื่นสายก็ได้เหรอคะ ไม่ต้องทำอะไรเลย?"},{"n":"nar","t":"วันอาทิตย์นั้นสองคนตื่นเก้าโมง กินข้าวซอยมื้อสาย แล้วกะทิไม่จัดตารางให้ใครอีกเลย …สามวัน"}]},"bad":{"t":"บอกว่าคราวหน้าถามก่อน แล้วเดินกลับเข้าห้อง","then":[{"n":"kati","f":"sad","l":"casual","t":"…ค่ะ"},{"n":"nar","t":"คืนนั้นตารางที่พับไว้ถูกสอดกลับเข้ามาใต้ประตู เหลือช่องเดียว: 'กินข้าวกับกะทิ (ถ้าว่าง)'"}]},"bold":{"t":"ยื่นตารางที่คุณจัดให้กะทิบ้าง มีช่อง 'พักผ่อน' ทุกวัน","win":[{"n":"kati","f":"angry","l":"casual","t":"พักทุกวันเลยเหรอคะ! หนูไม่ได้ขี้เกียจนะ!"},{"n":"nar","t":"แล้วเธอก็เห็นตัวเล็ก ๆ ใต้ช่องนั้น: 'พักกับผู้จัดการ'"},{"n":"kati","f":"flustered","l":"casual","t":"…ก็ได้ค่ะ ตารางนี้ใช้ได้"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"คุณประชดหนูใช่ไหมคะ"},{"n":"nar","t":"กว่าจะอธิบายกันเข้าใจก็ครึ่งชั่วโมง สุดท้ายตารางสองแผ่นถูกแปะคู่กันบนตู้เย็น"}]}},{"bg":"camp","open":"บ่ายสาม คุณเพิ่งกลับจากกินข้าวมันไก่กับครูแดง ก่อนจะเห็นกล่องข้าวผูกผ้าลายนวมวางอยู่บนโต๊ะทำงาน มีโน้ตแปะว่า 'ของผู้จัดการ ห้ามกินข้าวนอกนะ ♥'","lines":[{"n":"kati","f":"pout","l":"casual","t":"หนูตื่นมาทำตั้งแต่ตีห้าเลยนะคะ หมูทอดกระเทียมที่หัดกับป้าแดงมาทั้งอาทิตย์"},{"n":"nar","t":"คุณบอกว่าไม่เห็นโน้ตเลยจริง ๆ"},{"n":"kati","f":"angry","l":"casual","t":"โน้ตสีชมพูขนาดนั้น! ครูแดงยังเห็นเลย แล้วครูแดงก็ยังพาคุณไปกินข้าวมันไก่!"}],"q":"กะทิกอดกล่องข้าวไว้แน่น ทำท่าจะเอาไปให้เด็กในคลาสกินแทน","good":{"t":"ขอกล่องข้าวคืน แล้วนั่งกินให้หมดตรงนั้นทั้งที่ยังอิ่ม","then":[{"n":"kati","f":"flustered","l":"casual","t":"…อิ่มอยู่ยังกินหมดเลยเหรอคะ ไม่ต้องฝืนก็ได้"},{"n":"nar","t":"เย็นนั้นคุณนอนอืดอยู่บนโซฟา กะทินั่งข้าง ๆ ยิ้มไม่หุบ พลางจดว่าพรุ่งนี้จะใส่ข้าวน้อยลงครึ่งหนึ่ง"}]},"bad":{"t":"บอกว่ากินมาแล้ว เดี๋ยวเก็บไว้กินพรุ่งนี้","then":[{"n":"kati","f":"sad","l":"casual","t":"…หมูทอดค้างคืนแข็งหมดแล้วค่ะ"},{"n":"nar","t":"วันต่อมามีกล่องข้าวใบใหม่วางรอตั้งแต่สิบโมง คราวนี้โน้ตแปะไว้บนจอคอมพิวเตอร์ ตัวใหญ่จนอ่านได้จากประตู"},{"n":"kati","f":"happy","l":"casual","t":"เห็นแล้วใช่ไหมคะ!"}]},"bold":{"t":"บอกว่าตั้งใจเก็บไว้เป็นมื้อเย็น จะได้กินกับกะทิสองคน","win":[{"n":"kati","f":"flustered","l":"casual","t":"…จริงเหรอคะ งั้นหนูไปอุ่นหมูทอดให้!"},{"n":"nar","t":"มื้อเย็นนั้นกะทิแบ่งหมูทอดชิ้นใหญ่ให้คุณทุกชิ้น"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"ครูแดงบอกหนูแล้วค่ะ ว่าคุณสั่งข้าวมันไก่พิเศษสองจาน"},{"n":"nar","t":"คุณจนมุม กะทิหัวเราะจนต้องวางกล่องข้าวลง แล้วบังคับให้คุณกินหมูทอดอีกชิ้นเป็นการลงโทษ"}]}}],"mali":[{"bg":"camp","open":"แม่ของมะลิวิดีโอคอลมากลางคลาสซ้อม มะลิรับสายแล้วซ่อนนวมไว้ข้างหลังแทบไม่ทัน","lines":[{"n":"mali","f":"flustered","l":"casual","t":"แม่คะ! หนูทำงานร้านกาแฟอยู่ค่ะ~ ยุ่งมากเลย!"},{"n":"npc","who":"แม่ของมะลิ","t":"ร้านกาแฟอะไรมีเชือกเวทีมวยลูก แล้วนั่นใครยืนอยู่ข้างหลัง"},{"n":"mali","f":"sad","l":"casual","t":"(กระซิบ) ผู้จัดการ… ช่วยมะลิด้วย"}],"q":"กล้องหันมาที่คุณเต็ม ๆ","good":{"t":"แนะนำตัวว่าเป็นเพื่อนร่วมงาน ช่วยมะลิเก็บเรื่องไว้จนกว่าเธอพร้อมจะเล่าเอง","then":[{"n":"npc","who":"แม่ของมะลิ","t":"เพื่อนร่วมงานหน้าตาดีนะลูก ฝากดูแลมะลิด้วยนะ"},{"n":"mali","f":"happy","l":"casual","t":"(หลังวางสาย) มะลิจะบอกแม่เองค่ะ ปีใหม่นี้ …ขอบคุณที่ไม่บอกแทนนะคะ"}]},"bad":{"t":"บอกแม่ตรง ๆ ว่ามะลิเป็นนักมวยที่เก่งมาก","then":[{"n":"mali","f":"sad","l":"casual","t":"(วางสายทันที) …มะลิยังไม่พร้อมค่ะ"},{"n":"nar","t":"มะลิไม่รับสายแม่อีกสามวัน"}]},"bold":{"t":"ยกนวมขึ้นมาในจอ แล้วบอกว่าร้านกาแฟเราขายกาแฟสูตรนักมวย","win":[{"n":"npc","who":"แม่ของมะลิ","t":"ร้านแปลกดีนะ เดี๋ยวแม่ไปอุดหนุน"},{"n":"mali","f":"happy","l":"casual","t":"(หลังวางสาย) ฮ่า ๆ ๆ ผู้จัดการ! แม่จะมาจริงนะคะ! …ก็ดี มะลิจะได้บอกแม่ต่อหน้า"}],"lose":[{"n":"npc","who":"แม่ของมะลิ","t":"มะลิ… นั่นนวมใช่ไหมลูก"},{"n":"mali","f":"flustered","l":"casual","t":"สัญญาณหลุดค่ะแม่! (วางสาย)"}]}},{"bg":"camp","open":"น้อง ๆ ของมะลินั่งรถทัวร์จากไชยามาเยี่ยมค่ายโดยไม่บอก ถือขนมจากยายมาเต็มถุง","lines":[{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"พี่มะลิชกมวยเหรอ! เท่มาก! แม่รู้ไหม!"},{"n":"mali","f":"flustered","l":"casual","t":"ช… ช้า ๆ ก่อน! พี่แค่ทำงานที่นี่! …บางส่วนก็ชกนิดหน่อย"}],"q":"น้อง ๆ หันมามองคุณพร้อมกันสามคน","good":{"t":"บอกน้อง ๆ ว่าเป็นความลับของพี่มะลิ ให้พี่เป็นคนเล่าเอง","then":[{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"ความลับเหรอ! สาบานเลย! …แต่ขอลายเซ็นพี่มะลิก่อนนะ"},{"n":"mali","f":"happy","l":"casual","t":"ลายเซ็นพี่มีแต่บนใบเสร็จค่าหมอยายนะ"}]},"bad":{"t":"บอกว่าพี่มะลิเก่งที่สุดในค่าย","then":[{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"จริงเหรอ! กลับไปบอกแม่!"},{"n":"mali","f":"sad","l":"casual","t":"…อย่านะ!"}]},"bold":{"t":"ให้น้อง ๆ ลองใส่นวมเตะเป้าคนละที","win":[{"n":"nar","t":"น้องคนเล็กเตะเป้าแรงจนคุณถอยครึ่งก้าว"},{"n":"mali","f":"happy","l":"casual","t":"เตะแรงเหมือนพี่ตอนเด็กเลย… เก็บเป็นความลับด้วยกันนะ ทั้งสามคน"}],"lose":[{"n":"nar","t":"น้องคนเล็กเตะพลาดเป้า โดนหน้าแข้งคุณเต็ม ๆ แล้วร้องไห้เพราะตกใจ"},{"n":"mali","f":"flustered","l":"casual","t":"ไม่เป็นไรนะ ๆ! …ผู้จัดการก็ไม่เป็นไรใช่ไหมคะ"}]}},{"bg":"night","open":"คลิปไฟต์ล่าสุดของมะลิแชร์ไปทั่วอำเภอ ดึกคืนนั้นมีข้อความจากแม่เด้งขึ้นมาแค่คำเดียว: 'เห็นแล้ว'","lines":[{"n":"mali","f":"sad","l":"casual","t":"…แม่ไม่เคยดูมะลิชกเลยสักไฟต์ค่ะ แม่บอกว่าดูไม่ไหว มันเหมือนดูพ่อ นี่ครั้งแรกที่แม่ดู"},{"n":"mali","f":"sad","l":"casual","t":"มะลิพิมพ์ตอบไปสิบรอบแล้วค่ะ ลบทุกรอบ"}],"q":"มะลิถือโทรศัพท์นิ่งอยู่นาน ไม่ยิ้มเลย","good":{"t":"นั่งรอข้าง ๆ จนกว่าเธอจะพร้อมตอบเอง","then":[{"n":"nar","t":"ตีสอง มะลิพิมพ์ว่า 'แม่ดูจนจบเลยเหรอคะ' แล้วกดส่งโดยไม่ลบ"},{"n":"nar","t":"สิบนาทีต่อมาแม่ตอบกลับ: 'ชกเหมือนพ่อเลยลูก'"},{"n":"mali","f":"sad","l":"casual","t":"…ผู้จัดการ มะลิร้องไห้ได้ไหมคะ ทั้งที่ดีใจ"}]},"bad":{"t":"บอกว่าไม่ต้องตอบก็ได้ แม่คงแค่ส่งมาบอกว่าเห็นแล้ว","then":[{"n":"mali","f":"sad","l":"casual","t":"…แต่แม่ไม่เคยดูเลยนะคะ ถ้ามะลิเงียบ แม่จะคิดว่ามะลิไม่อยากให้ดู"},{"n":"nar","t":"เธอปิดโทรศัพท์ แล้วยิ้มกว้างผิดปกติไปทั้งวันรุ่งขึ้น"}]},"bold":{"t":"ช่วยพิมพ์ว่า 'ไฟต์หน้าวันเสาร์ ที่นั่งแถวหน้าว่างอยู่หนึ่งที่'","win":[{"n":"nar","t":"สิบนาทีต่อมาแม่ตอบกลับ: 'แม่จะไปดู ใส่ชุดสวย ๆ นะลูก'"},{"n":"mali","f":"flustered","l":"casual","t":"…ชุดสวยอะไรคะแม่ มันชุดมวย! …ผู้จัดการ แม่จะมาจริง ๆ"}],"lose":[{"n":"nar","t":"ไม่มีข้อความตอบกลับทั้งคืน"},{"n":"mali","f":"happy","l":"casual","t":"ไม่เป็นไรค่ะ~ แม่อาจหลับไปแล้ว~"},{"n":"nar","t":"รอยยิ้มนั้นกว้างเกินไปนิดหนึ่ง"}]}},{"bg":"market","open":"มะลิลองตั้งแผงขนมครกที่งานวัดเป็นครั้งแรก คิวยาวจนแป้งหมดตั้งแต่สองทุ่ม","lines":[{"n":"mali","f":"flustered","l":"casual","t":"แป้งหมดแล้ว! แต่คนยังต่อแถวอยู่เลยค่ะ!"},{"n":"mali","f":"happy","l":"casual","t":"แต่มะลิดีใจมากเลย ร้านในฝันมีคนต่อคิวจริง ๆ"}],"q":"มะลิมองคิวแล้วหันมามองคุณ","good":{"t":"วิ่งไปซื้อแป้งกับกะทิทุกร้านในตลาด","then":[{"n":"nar","t":"คุณกลับมาพร้อมแป้งสามถุง มะลิทำขนมครกต่อจนงานวัดปิด"},{"n":"mali","f":"happy","l":"casual","t":"ขายหมดเกลี้ยงค่ะ! ร้านจริงของมะลิ ต้องมีที่ให้ผู้จัดการนั่งตรงหน้าเตานะ"}]},"bad":{"t":"บอกให้ปิดร้านก่อน คนเยอะเกินไปแล้ว","then":[{"n":"mali","f":"sad","l":"casual","t":"…ค่ะ ก็ได้ค่ะ"},{"n":"nar","t":"มะลิขอโทษลูกค้าทีละคนจนคนสุดท้าย"}]},"bold":{"t":"ขายเมนูใหม่: ขนมครกโรยน้ำตาลเป็นรูปนวม ตั้งชื่อว่า 'หมัดมะลิ'","win":[{"n":"nar","t":"'หมัดมะลิ' ขายหมดในยี่สิบนาที เด็ก ๆ ต่อคิวซื้อรอบสอง"},{"n":"mali","f":"happy","l":"casual","t":"ชื่อนี้มะลิขอเก็บไว้ใช้ตอนเปิดร้านจริงนะคะ"}],"lose":[{"n":"nar","t":"น้ำตาลรูปนวมออกมาเหมือนรูปมือหกนิ้ว ลูกค้าถามว่าเป็นขนมผีหรือเปล่า"},{"n":"mali","f":"pout","l":"casual","t":"กลับไปขายแบบเดิมดีกว่าค่ะ"}]}},{"bg":"camp","open":"ครั้งแรกที่คุณเห็นมะลิไม่ยิ้มเลย เธอนั่งเงียบอยู่บนม้านั่งหลังค่าย ถุงมือยังไม่ได้ถอด","lines":[{"n":"mali","f":"sad","l":"casual","t":"วันนี้มะลิเหนื่อยค่ะ ค่าเทอมน้อง ค่าหมอยาย หลังคาบ้านรั่วอีกแล้ว"},{"n":"mali","f":"sad","l":"casual","t":"…ขอไม่ยิ้มสักวันได้ไหมคะ"}],"q":"มะลิก้มหน้ามองพื้น รอว่าคุณจะว่ายังไง","good":{"t":"นั่งลงข้าง ๆ เงียบ ๆ ไม่ต้องให้เธอยิ้ม","then":[{"n":"nar","t":"คุณนั่งด้วยกันจนพระอาทิตย์ตก ไม่มีใครพูดอะไร"},{"n":"mali","f":"flustered","l":"casual","t":"…อยู่กับคุณ มะลิไม่ต้องพยายามเลยจริง ๆ ค่ะ"}]},"bad":{"t":"เล่ามุกให้เธอหัวเราะ","then":[{"n":"mali","f":"happy","l":"casual","t":"ฮ่า ๆ ตลกจังเลยค่ะ~"},{"n":"nar","t":"เธอหัวเราะ แต่ตาไม่ได้หัวเราะด้วย"}]},"bold":{"t":"ยื่นเป้าล่อให้ แล้วถามว่าวันนี้อยากต่อยอะไรบ้าง","win":[{"n":"mali","f":"angry","l":"casual","t":"ค่าเทอม! ค่าหมอ! หลังคา! คำพูดพ่อ! …แล้วก็ตัวเองที่ยิ้มตลอดเวลา!"},{"n":"nar","t":"หมัดสุดท้ายแรงจนคุณล้มก้นจ้ำเบ้า มะลิหัวเราะออกมาจริง ๆ เป็นครั้งแรกของวัน"}],"lose":[{"n":"mali","f":"sad","l":"casual","t":"…มะลิไม่ได้อยากต่อยอะไรค่ะ แค่อยากนั่งเฉย ๆ"},{"n":"nar","t":"คุณวางเป้าล่อลง แล้วนั่งข้าง ๆ แทน"}]}},{"bg":"camp","open":"เช้านี้ทั้งค่ายมองคุณแล้วอมยิ้ม มะลิโพสต์รูปคุณหลับคาโต๊ะ ปากอ้า มีคำบรรยายว่า 'แฟนมะลิทำงานหนักที่สุดในโลก' ยอดไลก์สามพันแล้ว","lines":[{"n":"mali","f":"happy","l":"casual","t":"น่ารักออกค่ะ~ ทุกคนชมว่าน่ารัก!"},{"n":"nar","t":"คุณบอกเสียงแข็งกว่าที่ตั้งใจว่า 'ทีหลังถามก่อนได้ไหม'"},{"n":"mali","f":"sad","l":"casual","t":"…มะลิแค่อยากอวดว่ามีแฟนเอง ไม่ได้คิดว่าจะทำให้อาย"}],"q":"มะลิกำโทรศัพท์แน่น นิ้วค้างอยู่ที่ปุ่มลบ","good":{"t":"ชวนถ่ายรูปคู่ใหม่ แบบที่ทั้งสองคนลืมตา","then":[{"n":"mali","f":"flustered","l":"casual","t":"รูปคู่จริง ๆ เลยเหรอคะ ให้ทุกคนเห็นเลย?"},{"n":"nar","t":"รูปใหม่ได้ยอดไลก์น้อยกว่ารูปเดิมครึ่งหนึ่ง แต่มะลิตั้งเป็นรูปโปรไฟล์ไปทั้งปี"}]},"bad":{"t":"บอกให้ลบเดี๋ยวนี้","then":[{"n":"mali","f":"pout","l":"casual","t":"…ลบแล้วค่ะ"},{"n":"nar","t":"บ่ายนั้นมะลิโพสต์รูปใหม่ เป็นรองเท้าแตะของคุณสองข้าง คำบรรยายว่า 'คนนี้ขี้อาย'"}]},"bold":{"t":"โพสต์รูปมะลิหลับน้ำลายไหลบนกระสอบทรายเอาคืน","win":[{"n":"mali","f":"angry","l":"casual","t":"ผู้จัดการ!!"},{"n":"nar","t":"แล้วเธอก็หัวเราะจนน้ำตาไหล"},{"n":"mali","f":"happy","l":"casual","t":"ยุติธรรมค่ะ เจ๊ากัน แต่ห้ามลบนะ มะลิชอบ"}],"lose":[{"n":"mali","f":"flustered","l":"casual","t":"…น้อง ๆ ที่บ้านเห็นแล้วค่ะ แม่ส่งสติกเกอร์หัวเราะมาสิบอัน"},{"n":"nar","t":"สองคนนั่งลบรูปของตัวเองพร้อมกัน แล้วสัญญาว่าจะถามกันก่อนทุกรูป"}]}},{"bg":"market","open":"คุณนั่งรอที่ร้านส้มตำที่นัดกันไว้สองชั่วโมง ก่อนจะเห็นมะลิตะโกนขายขนมครกอยู่แผงตรงข้าม ป้าเจ้าของแผงไม่สบาย เธอเลยรับปากเฝ้าแผงให้","lines":[{"n":"mali","f":"flustered","l":"casual","t":"มะลิกำลังจะบอกแล้วค่ะ! …แค่ยังไม่ได้บอก"},{"n":"nar","t":"คุณเดินกลับไปนั่งที่เดิม ไม่พูดอะไร"},{"n":"mali","f":"sad","l":"casual","t":"ป้าเขาขอ มะลิปฏิเสธไม่เป็น …ทุกคนขอ มะลิก็ปฏิเสธไม่เป็นเลย"}],"q":"ขนมครกในเตายังเหลืออีกครึ่งถาด","good":{"t":"ไปยืนข้างเธอแล้วช่วยขายจนหมด ค่อยกินส้มตำมื้อดึก","then":[{"n":"mali","f":"happy","l":"casual","t":"ผู้จัดการเรียกลูกค้าเก่งกว่ามะลิอีกนะคะ"},{"n":"nar","t":"ส้มตำมื้อนั้นเย็นชืดไปแล้ว แต่มะลิบอกว่าอร่อยที่สุดตั้งแต่มาอยู่ค่าย"}]},"bad":{"t":"บอกว่าไม่เป็นไร แล้วกลับค่ายก่อน","then":[{"n":"mali","f":"sad","l":"casual","t":"…'ไม่เป็นไร' ของผู้จัดการ เหมือน 'ไม่เป็นไร' ของมะลิเลยค่ะ"},{"n":"nar","t":"คืนนั้นมะลิเคาะประตูห้องพร้อมขนมครกที่เหลือทั้งกล่อง แล้วพูดคำว่า 'ขอโทษ' โดยไม่ยิ้ม"}]},"bold":{"t":"เหมาขนมครกที่เหลือทั้งถาด มะลิจะได้ปิดแผงเลย","win":[{"n":"mali","f":"flustered","l":"casual","t":"เหมาหมดเลยเหรอคะ!"},{"n":"nar","t":"สองคนนั่งกินขนมครกจนจุกบนม้านั่งริมถนน มะลิหัวเราะทุกลูก"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"มะลิไม่ได้ขายของให้แฟนซื้อนะคะ ป้าเขาฝากมะลิไว้"},{"n":"nar","t":"คุณเลยต้องยืนขายด้วยกันจนหมดอยู่ดี ขนมครกหกถาดหลังจากนั้นเธอยังบ่นไม่เลิก"}]}}],"rin":[{"bg":"camp","open":"คุณขอให้รินลองใช้วันหยุดแบบไม่มีแผนดูสักวัน รินถือสมุดปกดำไว้แน่นตั้งแต่ก้าวแรกที่ออกจากค่าย","lines":[{"n":"rin","f":"flustered","l":"casual","t":"ไม่มีแผนเลยเหรอคะ แม้แต่เวลากินข้าว"},{"n":"rin","f":"flustered","l":"casual","t":"ความไม่แน่นอนทำให้อัตราการเต้นของหัวใจฉันขึ้นไปร้อยสิบแล้วค่ะ"}],"q":"รินยืนอยู่ที่ทางแยกแรก มองคุณเหมือนขอให้ช่วย","good":{"t":"ให้เธอเขียนแผนได้บรรทัดเดียว ที่เหลือปล่อยไปตามทาง","then":[{"n":"rin","f":"happy","l":"casual","t":"บรรทัดเดียว: 'อยู่กับคุณ' …ที่เหลือก็ไม่น่ากลัวแล้วค่ะ"},{"n":"nar","t":"วันนั้นจบที่ร้านก๋วยเตี๋ยวเรือริมคลองที่ไม่มีใครในค่ายรู้จัก"}]},"bad":{"t":"ยึดสมุดปกดำไว้ทั้งวัน","then":[{"n":"rin","f":"sad","l":"casual","t":"…ขอคืนเถอะค่ะ ฉันไม่สนุกเลย"},{"n":"nar","t":"รินเดินตามคุณทั้งวันโดยไม่พูดอะไร"}]},"bold":{"t":"โยนเหรียญตัดสินทุกทางแยก","win":[{"n":"nar","t":"เหรียญพาไปเจอน้ำตกเล็ก ๆ หลังวัดที่ไม่มีในแผนที่"},{"n":"rin","f":"happy","l":"casual","t":"ความน่าจะเป็นไม่เคยพาฉันมาที่แบบนี้มาก่อนเลยค่ะ …ขอโยนอีกรอบได้ไหม"}],"lose":[{"n":"nar","t":"เหรียญพาเดินวนกลับมาหน้าประตูค่ายสามรอบ"},{"n":"rin","f":"pout","l":"casual","t":"…นี่คือเหตุผลที่โลกต้องมีแผนค่ะ"}]}},{"bg":"camp","open":"พ่อของรินมาที่ค่ายโดยไม่บอกล่วงหน้า สวมเสื้อเชิ้ตรีดเรียบ ถือกระเป๋าเอกสาร","lines":[{"n":"npc","who":"พ่อของริน","t":"ผมขอถามผู้จัดการตรง ๆ ลูกสาวผมจะมีอนาคตอะไรที่นี่"},{"n":"rin","f":"flustered","l":"casual","t":"พ่อคะ! …ฉันไม่ได้บอกให้พ่อมานะคะ"}],"q":"พ่อของรินมองคุณ รอคำตอบ รินกำชายเสื้อแน่น","good":{"t":"ให้รินพาพ่อดูห้องวิเคราะห์ และสถิติที่เธอทำเองทั้งหมด","then":[{"n":"npc","who":"พ่อของริน","t":"…นี่ลูกทำเองหมดเลยเหรอ เป็นระบบกว่านักศึกษาปริญญาโทผมกับวิศวกรใหม่ในบริษัทอีก"},{"n":"rin","f":"happy","l":"casual","t":"…พ่อชมฉันครั้งแรกตั้งแต่ฉันสิบเก้าเลยค่ะ"}]},"bad":{"t":"ตอบแทนรินว่าเธอจะอยู่ที่นี่","then":[{"n":"rin","f":"pout","l":"casual","t":"…ฉันตอบเองได้ค่ะ"},{"n":"npc","who":"พ่อของริน","t":"เห็นไหม ไม่มีใครถามความเห็นลูกเลย"}]},"bold":{"t":"ชวนพ่อของรินนั่งดูไฟต์ แล้วทายผลแข่งกับริน","win":[{"n":"nar","t":"รินทายถูกทั้งผลและยก พ่อทายผิดทั้งสองอย่าง"},{"n":"npc","who":"พ่อของริน","t":"…ลูกทายแม่นกว่าพ่อ ทั้งที่พ่อคำนวณโครงสร้างมายี่สิบปี"},{"n":"rin","f":"happy","l":"casual","t":"พ่อเดาค่ะ ฉันวิเคราะห์"}],"lose":[{"n":"nar","t":"พ่อทายถูกเพราะดวง รินทายผิดเพราะนักมวยข้อเท้าพลิกกลางยก"},{"n":"rin","f":"pout","l":"casual","t":"พ่อเดาค่ะ! ไม่ใช่วิเคราะห์!"}]}},{"bg":"night","open":"การวิเคราะห์ของรินผิดพลาดครั้งใหญ่ นักมวยของค่ายแพ้น็อกในยกแรก รินลบไฟล์ทิ้งไปครึ่งเครื่อง","lines":[{"n":"rin","f":"sad","l":"casual","t":"ฉันทำให้เขาแพ้ค่ะ ข้อมูลของฉันผิด"},{"n":"rin","f":"sad","l":"casual","t":"…เหมือนที่พยัคฆ์ทองบอกเลย ข้อมูลของฉันไม่มีประโยชน์"}],"q":"รินกดลบไฟล์ต่ออีกหนึ่ง มือสั่น","good":{"t":"นั่งลงช่วยเธอหาว่าข้อมูลขาดตรงไหน","then":[{"n":"rin","f":"surprised","l":"casual","t":"…คู่ชกเปลี่ยนค่ายเมื่อเดือนก่อน ฉันใช้ข้อมูลเก่า มันไม่ใช่ว่าข้อมูลไร้ประโยชน์ ฉันแค่พลาดหนึ่งตัวแปร"},{"n":"nar","t":"รินกู้ไฟล์คืนทีละไฟล์จนเช้า"}]},"bad":{"t":"บอกว่าไม่เป็นไรหรอก ข้อมูลก็แค่ข้อมูล","then":[{"n":"rin","f":"sad","l":"casual","t":"…สำหรับฉันมันมากกว่านั้นค่ะ"},{"n":"nar","t":"รินปิดแล็ปท็อป แล้วไม่เปิดห้องวิเคราะห์ไปสามวัน"}]},"bold":{"t":"ปิดจอ แล้วพาไปวิ่งรอบค่ายจนหมดแรง","win":[{"n":"rin","f":"happy","l":"casual","t":"หัวใจเต้นร้อยเจ็ดสิบ… ฉันลืมไปแล้วว่าโกรธตัวเองเรื่องอะไรค่ะ"}],"lose":[{"n":"nar","t":"รินวิ่งได้ครึ่งรอบแล้วสะดุดรากไม้ล้ม เข่าถลอก"},{"n":"rin","f":"pout","l":"casual","t":"…วันนี้ไม่ใช่วันของฉันจริง ๆ ค่ะ"}]}},{"bg":"night","open":"รินเปิดสมุดปกดำหน้าแรกให้คุณดู เป็นบันทึกไฟต์แรกของเธอตอนสิบเก้า วันที่โดนน็อกยกสอง","lines":[{"n":"rin","f":"sad","l":"casual","t":"ฉันไม่เคยดูเทปไฟต์นั้นเลยค่ะ ห้าปีแล้ว"},{"n":"rin","f":"flustered","l":"casual","t":"…คืนนี้อยากดู ถ้ามีคุณนั่งอยู่ด้วย"}],"q":"รินกดเล่นเทป ภาพแรกคือเด็กผู้หญิงผมสั้นยืนมุมแดง","good":{"t":"ดูด้วยกันจนจบ แล้วจับมือเธอไว้ตอนที่เธอโดนน็อก","then":[{"n":"rin","f":"sad","l":"casual","t":"…ฉันนึกว่าจะร้องไห้ แต่ไม่เลยค่ะ เด็กคนนั้นแค่ไม่มีใครช่วยวางแผน"},{"n":"rin","f":"happy","l":"casual","t":"ตอนนี้เธอมีแล้ว"}]},"bad":{"t":"ชวนดูเรื่องอื่นแทน กลัวเธอเสียใจ","then":[{"n":"rin","f":"pout","l":"casual","t":"…ฉันเตรียมใจมาห้าปีนะคะ"},{"n":"nar","t":"รินปิดเทป แล้วเก็บสมุดเข้าลิ้นชัก"}]},"bold":{"t":"ให้รินวิเคราะห์ไฟต์นั้นเหมือนเป็นนักมวยคนอื่น","win":[{"n":"rin","f":"pout","l":"casual","t":"การ์ดซ้ายตก ยืนไกลเกิน ไม่มีแผนยกสอง… "},{"n":"rin","f":"sad","l":"casual","t":"…เด็กคนนี้ไม่ได้ผิดอะไรเลยค่ะ เธอแค่ยังไม่เจอคนที่ฟังเธอ"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"…ฉันทำไม่ได้ค่ะ มันไม่ใช่นักมวยคนอื่น"},{"n":"nar","t":"รินปิดแล็ปท็อป คุณนั่งข้าง ๆ จนเธอหลับ"}]}},{"bg":"camp","open":"รินได้รับจดหมายตอบรับเข้าเรียนปริญญาเอกสาขาวิทยาศาสตร์การกีฬาที่กรุงเทพฯ พ่อโทรมา เงียบไปนาน แล้วบอกว่าถ้าลูกเลือกทางนี้แล้ว พ่อจะไม่พูดเรื่องบริษัทอีก","lines":[{"n":"rin","f":"flustered","l":"casual","t":"ฉันสมัครไว้ตั้งแต่ก่อนมาค่ายค่ะ ลืมไปแล้วด้วยซ้ำ"},{"n":"rin","f":"sad","l":"casual","t":"…ถ้าไป ต้องย้ายไปกรุงเทพฯ สี่ปี คุณคิดว่ายังไงคะ"}],"q":"รินมองคุณ ในมือถือจดหมายกับสมุดปกดำ","good":{"t":"บอกว่าอยากให้เธอเลือกสิ่งที่อยากทำ แล้วคุณจะอยู่ตรงนี้เสมอ","then":[{"n":"rin","f":"happy","l":"casual","t":"…ฉันขอเรียนแบบทางไกลไปแล้วค่ะ หัวข้อวิทยานิพนธ์คือค่ายนี้ ฉันแค่อยากรู้ว่าคุณจะห้ามฉันไหม"},{"n":"rin","f":"happy","l":"casual","t":"คุณไม่ห้าม รับทราบค่ะ"}]},"bad":{"t":"ขอให้เธออย่าไป","then":[{"n":"rin","f":"sad","l":"casual","t":"…ฉันไม่ได้คิดจะไปอยู่แล้วค่ะ แต่ฉันอยากให้คุณถามว่าฉันอยากทำอะไรก่อน"},{"n":"nar","t":"คืนนั้นรินโทรคุยกับพ่อนานกว่าทุกครั้ง"}]},"bold":{"t":"เสนอให้ทำวิทยานิพนธ์เรื่องค่ายนี้ แล้วให้คุณเป็นกลุ่มตัวอย่าง","win":[{"n":"rin","f":"happy","l":"casual","t":"กลุ่มตัวอย่างหนึ่งคน ไม่ผ่านกรรมการหรอกค่ะ …แต่หัวข้อนี้ฉันส่งไปแล้วเมื่อเช้า"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"นี่ไม่ใช่เรื่องตลกนะคะ ชีวิตฉันสี่ปี"},{"n":"nar","t":"รินเก็บจดหมายเข้าแฟ้ม แล้วขอเวลาคิดคนเดียวสองวัน"}]}},{"bg":"camp","open":"รินลืมสมุดดำไว้บนโต๊ะคุณ เปิดค้างอยู่หน้าหนึ่ง หัวกระดาษเขียนว่า 'ผู้จัดการ: ข้อมูลสะสม' ข้างล่างเป็นลายมือเล็ก ๆ หลายสิบบรรทัด","lines":[{"n":"nar","t":"'ดื่มกาแฟวันละสามแก้ว ถ้าเครียดเป็นสี่' · 'หัวเราะเสียงดังเฉพาะมุกครูแดง' · 'ละเมอเรียกปู่ ครั้งที่ 2'"},{"n":"nar","t":"คุณยังอ่านไม่ทันจบหน้า รินก็เดินกลับมา หยุดนิ่งอยู่ที่ประตู"},{"n":"rin","f":"angry","l":"casual","t":"…นั่นสมุดส่วนตัวของฉันค่ะ! คุณอ่านไปถึงไหนแล้ว!"}],"q":"รินดึงสมุดกลับไปกอดไว้แน่น หูแดงไปถึงคอ","good":{"t":"ขอโทษที่อ่าน แล้วบอกว่าบรรทัดเรื่องกาแฟถูกเป๊ะ","then":[{"n":"rin","f":"flustered","l":"casual","t":"…ถูกเป๊ะสิคะ ฉันนับมาสามเดือน"},{"n":"rin","f":"pout","l":"casual","t":"แต่คุณต้องแลก คุณต้องบอกฉันหนึ่งอย่างที่ฉันยังไม่ได้จด"},{"n":"nar","t":"คืนนั้นสมุดดำมีบรรทัดใหม่ เขียนตัวใหญ่กว่าบรรทัดอื่น: 'ผู้จัดการบอกเองว่าชอบตอนฉันหูแดง'"}]},"bad":{"t":"บอกว่าเธอก็อ่านเราออกหมดแล้ว ไม่แฟร์เลย","then":[{"n":"rin","f":"sad","l":"casual","t":"…ฉันไม่ได้จดเพื่อจับผิดนะคะ ฉันจดเพราะไม่รู้จะเข้าใจคนที่ฉันชอบด้วยวิธีอื่นยังไง"},{"n":"nar","t":"สองวันต่อมามีสมุดเล่มเล็กสีขาววางอยู่บนโต๊ะคุณ หน้าแรกเขียนว่า 'ริน: ข้อมูลสะสม (ให้คุณจดบ้าง)'"}]},"bold":{"t":"หยิบปากกา แล้วขอเขียนบรรทัดถัดไปลงในสมุดเอง","win":[{"n":"nar","t":"รินลังเลอยู่นาน ก่อนยื่นสมุดคืนมา คุณเขียนว่า 'ผู้จัดการชอบคนที่จดเรื่องเขาทุกอย่าง'"},{"n":"rin","f":"flustered","l":"casual","t":"…ข้อมูลนี้ไม่มีแหล่งอ้างอิงค่ะ …แต่ฉันจะไม่ลบ"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"ห้ามค่ะ! สมุดนี้ฉันเขียนคนเดียว"},{"n":"nar","t":"แต่ตอนคุณหันหลัง รินแอบจดบรรทัดใหม่ว่า 'พยายามเขียนในสมุดฉัน ครั้งที่ 1' แล้วยิ้มอยู่คนเดียว"}]}},{"bg":"camp","open":"รินส่งไฟล์ทริปสุดสัปดาห์มาให้ สามแท็บ มีตัวเลือกที่พักเจ็ดที่ คุณตอบกลับไปสั้น ๆ ว่า 'ไปไหนก็ได้'","lines":[{"n":"rin","f":"pout","l":"casual","t":"'ไปไหนก็ได้' แปลว่าคุณไม่ได้เปิดไฟล์ใช่ไหมคะ"},{"n":"rin","f":"sad","l":"casual","t":"ฉันทำมาสามคืน …ไม่ใช่เพราะชอบทำตาราง แต่เพราะอยากให้ทริปนี้ของเราดีที่สุด"},{"n":"nar","t":"เธอปิดแล็ปท็อปเสียงดัง"}],"q":"หน้าจอโทรศัพท์คุณยังเปิดไฟล์ค้างไว้ แท็บแรกยังไม่เคยถูกเลื่อนลงมาเลย","good":{"t":"นั่งลงข้างเธอ เปิดไฟล์อ่านทีละแท็บ แล้วเพิ่มแถวของตัวเองหนึ่งแถว","then":[{"n":"rin","f":"flustered","l":"casual","t":"คุณเพิ่ม 'กินไส้อั่วตอนตีหนึ่ง' ลงไปในตารางฉัน …ไม่มีเหตุผลรองรับเลยค่ะ"},{"n":"nar","t":"แต่ตอนตีหนึ่งคืนนั้น เธอเป็นคนเดินนำไปหาร้านเอง"}]},"bad":{"t":"ย้ำว่า 'ก็บอกว่าไปไหนก็ได้ไง'","then":[{"n":"rin","f":"sad","l":"casual","t":"…งั้นฉันยกเลิกนะคะ"},{"n":"nar","t":"สองวันต่อมามีไฟล์ใหม่ส่งมา ชื่อไฟล์ว่า 'ทริป ฉบับที่คุณต้องเปิดอ่าน' คุณอ่านครบทุกแท็บ"}]},"bold":{"t":"บอกว่าคืนนี้จะทำตารางเวอร์ชันของผมมาแข่ง","win":[{"n":"nar","t":"เช้ามาตารางของคุณมีแถวเดียว: 'เสาร์–อาทิตย์ อยู่กับริน ทั้งวัน'"},{"n":"rin","f":"flustered","l":"casual","t":"…ไม่มีรายละเอียดเลยสักช่อง …แต่เป็นตารางที่ดีที่สุดที่ฉันเคยเห็นค่ะ"}],"lose":[{"n":"nar","t":"ตารางของคุณเริ่มวันจันทร์ ทั้งที่ทริปคือเสาร์–อาทิตย์"},{"n":"rin","f":"flustered","l":"casual","t":"นี่แหละค่ะ เหตุผลที่ฉันเป็นคนทำตาราง …แต่ฉันจะเก็บของคุณไว้ เผื่อเราได้ไปวันจันทร์ด้วย"}]}}],"ploy":[{"bg":"camp","open":"คุณเห็นพลอยเดินกะเผลกนิด ๆ หลังซ้อม แต่พอมีคนมอง เธอเดินปกติทันที","lines":[{"n":"ploy","f":"pout","l":"casual","t":"ไม่ได้เจ็บ แค่ผ้าพันข้อเท้าหลวม"},{"n":"ploy","f":"sad","l":"casual","t":"…ที่พยัคฆ์ทอง ใครเจ็บแล้วบอก คนนั้นโดนตัดออกจากไฟต์ พี่เลยไม่เคยบอกใคร"}],"q":"พลอยนั่งลงบนม้านั่ง แอบถูข้อเท้าตอนคิดว่าไม่มีใครเห็น","good":{"t":"ไม่พูดอะไร เอาน้ำแข็งกับผ้าพันวางไว้ข้าง ๆ","then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ขอบใจ ไม่ต้องบอกใครนะ"},{"n":"nar","t":"พลอยพันข้อเท้าเอง แล้วให้คุณนั่งด้วยจนน้ำแข็งละลาย"}]},"bad":{"t":"บอกคนอื่นว่าพลอยเจ็บ ให้ช่วยกันดู","then":[{"n":"ploy","f":"angry","l":"casual","t":"…พี่บอกแล้วว่าไม่ได้เจ็บ"},{"n":"nar","t":"พลอยซ้อมต่ออีกชั่วโมงเพื่อพิสูจน์ จนข้อเท้าบวมกว่าเดิม"}]},"bold":{"t":"อุ้มพลอยไปห้องพยาบาลเลย ไม่ฟังข้ออ้าง","win":[{"n":"ploy","f":"flustered","l":"casual","t":"วาง… วางพี่ลง! …ก็ได้ ห้องพยาบาลก็ได้ แต่ห้ามมีใครเห็น"}],"lose":[{"n":"ploy","f":"angry","l":"casual","t":"วางพี่ลงเดี๋ยวนี้!"},{"n":"nar","t":"พลอยตีแขนคุณจนต้องวางลง แล้วเดินกะเผลกกลับห้องไปเอง"}]}},{"bg":"river","open":"คุณบังคับให้พลอยหยุดซ้อมหนึ่งวันเต็ม เป็นวันหยุดแรกในรอบสามปีของเธอ","lines":[{"n":"ploy","f":"pout","l":"casual","t":"แล้ววันหยุดคนเขาทำอะไรกัน"},{"n":"ploy","f":"flustered","l":"casual","t":"พี่ตื่นตีห้าตามเคย วิ่งขึ้นเขาไปครึ่งทางแล้วนึกได้ว่าวันนี้หยุด"}],"q":"พลอยยืนกอดอกรอคุณบอกว่าวันนี้จะทำอะไร","good":{"t":"พาไปนั่งร้านกาแฟริมน้ำเฉย ๆ ทั้งบ่าย","then":[{"n":"ploy","f":"happy","l":"casual","t":"…นั่งเฉย ๆ ก็ได้ด้วยเหรอ ไม่มีใครจับเวลา ไม่มีใครดู"},{"n":"nar","t":"พลอยหลับคาเก้าอี้ไปชั่วโมงหนึ่ง หน้าตอนหลับดูเด็กกว่าที่เคยเห็น"}]},"bad":{"t":"พาไปดูไฟต์มวยที่สนามอำเภอ","then":[{"n":"ploy","f":"pout","l":"casual","t":"…นี่ก็งานพี่นี่"},{"n":"nar","t":"พลอยนั่งจดจุดอ่อนนักมวยทุกคู่จนจบรายการ"}]},"bold":{"t":"พาไปร้องคาราโอเกะ","win":[{"n":"nar","t":"พลอยร้องลูกทุ่งเก่าเพราะจนร้านเงียบ แล้วร้องต่ออีกเจ็ดเพลง"},{"n":"ploy","f":"flustered","l":"casual","t":"…พ่อชอบเปิดเพลงนี้ตอนพาพี่วิ่งขึ้นเขา ห้ามบอกใครนะว่าพี่ร้องเพลงได้"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"พี่ไม่ร้อง"},{"n":"nar","t":"พลอยนั่งกอดอกฟังคุณร้องเพี้ยนไปสามเพลง แล้วขอกลับ"}]}},{"bg":"hill","open":"เด็กสามคนจากค่ายพยัคฆ์ทองแอบมาหาพลอยหน้าค่ายตอนเช้ามืด ขอให้สอนท่าออกตัวที่เธอใช้สมัยเป็นกัปตัน","lines":[{"n":"ploy","f":"sad","l":"casual","t":"พวกเธอไม่ควรมาที่นี่ ถ้าที่โน่นรู้จะโดนดุ"},{"n":"ploy","f":"flustered","l":"casual","t":"…แต่ท่าออกตัวเมื่อกี้ ไหล่ตกหมดทุกคนเลย ใครสอนเนี่ย"}],"q":"พลอยหันมามองคุณ เหมือนรอให้ใครสักคนอนุญาต","good":{"t":"ให้ใช้ลานหลังค่ายสอนเด็ก ๆ ทุกเช้า","then":[{"n":"ploy","f":"happy","l":"casual","t":"…ขอบใจ พี่จะสอนให้ถูก ไม่ให้เหมือนที่พี่ถูกสอนมา"},{"n":"nar","t":"ทุกเช้าหลังจากนั้น มีเด็กเพิ่มขึ้นมาทีละคน"}]},"bad":{"t":"บอกว่าไม่ใช่เรื่องของเธอแล้ว ให้เด็กกลับไป","then":[{"n":"ploy","f":"sad","l":"casual","t":"…นั่นสินะ"},{"n":"nar","t":"พลอยยืนมองเด็ก ๆ เดินกลับไปจนลับตา"}]},"bold":{"t":"ชวนเด็ก ๆ วิ่งขึ้นเขาจับเวลาแบบที่พ่อพลอยเคยทำ","win":[{"n":"nar","t":"พลอยหยิบชอล์กมาเขียนชื่อเด็กทั้งสามบนกระดาน เรียงตามเวลา แบบเดียวกับกระดานของพ่อ"},{"n":"ploy","f":"happy","l":"casual","t":"ใครชนะสถิติพี่ได้ พี่จะลบชื่อตัวเองออก …แบบที่พ่อทำให้พี่"}],"lose":[{"n":"nar","t":"เด็กสองคนหมดแรงตั้งแต่ครึ่งทาง พลอยต้องแบกลงมาทั้งคู่"},{"n":"ploy","f":"pout","l":"casual","t":"เด็กพวกนี้ยังไม่พร้อม คุณก็รู้"}]}},{"bg":"camp","open":"พ่อของพลอยโทรมาตามเวลาเดิมทุกวันอาทิตย์ แต่วันนี้ขอคุยกับคุณ","lines":[{"n":"npc","who":"พ่อของพลอย","t":"ลูกสาวผมยังวิ่งขึ้นเขาไหวไหม ผมถามเธอทุกอาทิตย์ แต่เธอตอบแค่ว่า 'ไหว'"},{"n":"ploy","f":"flustered","l":"casual","t":"พ่อ! …ไม่ต้องตอบก็ได้นะ"}],"q":"พลอยยืนหน้าแดงอยู่ข้าง ๆ โทรศัพท์","good":{"t":"บอกพ่อว่าพลอยวิ่งทุกเช้า และคุณวิ่งตามไม่เคยทัน","then":[{"n":"npc","who":"พ่อของพลอย","t":"ฮ่า ๆ ดี ลูกผมต้องแบบนั้น"},{"n":"ploy","f":"happy","l":"casual","t":"…พ่อหัวเราะ พี่ไม่ได้ยินพ่อหัวเราะมาปีกว่าแล้ว"}]},"bad":{"t":"บอกพ่อว่าพลอยควรพักบ้าง","then":[{"n":"npc","who":"พ่อของพลอย","t":"นักมวยไม่พัก"},{"n":"ploy","f":"pout","l":"casual","t":"…เห็นไหม บอกแล้วว่าไม่ต้องตอบ"}]},"bold":{"t":"ท้าพ่อว่าคุณจะวิ่งขึ้นเขาให้ได้เวลาเท่าพ่อตอนหนุ่ม","win":[{"n":"npc","who":"พ่อของพลอย","t":"ใจถึงดี! มาโคราชเมื่อไหร่ ผมจับเวลาให้เอง"},{"n":"ploy","f":"happy","l":"casual","t":"…พ่อชวนคุณไปบ้านแล้ว พี่ยังไม่เคยพาใครกลับบ้านเลยนะ"}],"lose":[{"n":"npc","who":"พ่อของพลอย","t":"เวลาของผมไม่มีใครทำได้หรอก นอกจากลูกสาวผม"},{"n":"nar","t":"สายตัดไป พลอยกลั้นหัวเราะจนไหล่สั่น"}]}},{"bg":"night","open":"คืนหนึ่งพลอยนั่งพิงไหล่คุณบนม้านั่งหลังค่าย แล้วพูดเบา ๆ เหมือนไม่แน่ใจ","lines":[{"n":"ploy","f":"sad","l":"casual","t":"พี่เป็นพี่ของทุกคนมาตลอด กัปตัน พี่ใหญ่ คนที่ไม่ร้องไห้"},{"n":"ploy","f":"flustered","l":"casual","t":"…บางที พี่ก็อยากให้ใครดูแลพี่บ้าง แค่สักคืน"}],"q":"พลอยไม่ยอมมองหน้าคุณ รอว่าคุณจะทำยังไง","good":{"t":"ให้เธอนอนหนุนตัก แล้วเล่านิทานที่ไม่มีเรื่องอะไรเลย","then":[{"n":"ploy","f":"happy","l":"casual","t":"…นิทานอะไรไม่มีตอนจบ ไม่มีใครชนะ"},{"n":"nar","t":"พลอยหลับไปก่อนนิทานจบ มือยังกำชายเสื้อคุณไว้"}]},"bad":{"t":"บอกว่าพลอยเป็นพี่ที่ดีที่สุดแล้ว","then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ขอบใจ"},{"n":"nar","t":"พลอยนั่งตัวตรงขึ้น แล้วกลับไปเป็นพี่ใหญ่เหมือนเดิม"}]},"bold":{"t":"เรียกชื่อเธอเฉย ๆ ไม่มีคำว่าพี่","win":[{"n":"ploy","f":"flustered","l":"casual","t":"…พูดอีกทีสิ"},{"n":"nar","t":"คืนนั้นคุณเรียกชื่อเธอไปสิบกว่ารอบ เธอหน้าแดงทุกรอบ"}],"lose":[{"n":"ploy","f":"happy","l":"casual","t":"ฮ่า ฟังแล้วเหมือนเรียกรุ่นน้องเลย"},{"n":"nar","t":"พลอยหัวเราะ แล้วลุกขึ้นไปเป็นพี่ใหญ่ต่อ"}]}},{"bg":"night","open":"ตีหนึ่ง ไฟห้องทำงานยังเปิด คุณเจอพลอยนั่งกรอกเอกสารค่าย ภาษีกับใบเสร็จทั้งกองที่คุณกองไว้ เธอทำไปเกินครึ่งแล้ว","lines":[{"n":"ploy","f":"happy","l":"casual","t":"เห็นคุณเหนื่อย พี่เลยช่วย ไม่ต้องขอบใจ"},{"n":"nar","t":"คุณบอกออกไปว่า 'พี่ไม่ต้องแบกทุกอย่างแทนผมก็ได้' เสียงดังกว่าที่คิด"},{"n":"ploy","f":"sad","l":"casual","t":"…พี่ทำเกินหน้าที่ไปเหรอ พี่ไม่รู้วิธีรักคนอื่นแบบที่ไม่ต้องช่วยเขาเลย"}],"q":"พลอยวางปากกาลง มือยังจับเอกสารแผ่นสุดท้ายไว้","good":{"t":"แบ่งกองเป็นสองครึ่ง ครึ่งนี้ของพี่ ครึ่งนี้ของผม เสร็จพร้อมกันแล้วไปหาอะไรกิน","then":[{"n":"ploy","f":"happy","l":"casual","t":"…แบ่งกันทำ พี่ไม่เคยคิดถึงทางนี้เลย"},{"n":"nar","t":"ตีสองครึ่งเอกสารเสร็จ สองคนนั่งกินโจ๊กร้านตลาดเช้าที่เพิ่งเปิด"}]},"bad":{"t":"เอากองเอกสารคืนมาทั้งหมด แล้วบอกให้พี่ไปนอน","then":[{"n":"ploy","f":"sad","l":"casual","t":"…ได้"},{"n":"nar","t":"เช้ามาคุณเจอโน้ตแปะบนกองเอกสาร: 'ช่องสิบสี่กรอกผิดนะ พี่ไม่ได้แตะ แค่บอก'"}]},"bold":{"t":"ซ่อนกองเอกสารไว้ใต้โต๊ะ แล้วลากพี่ไปตลาดกลางคืน","win":[{"n":"ploy","f":"flustered","l":"casual","t":"นี่มันตีหนึ่งนะ! …เอาไส้กรอกสองไม้"},{"n":"nar","t":"คืนนั้นเอกสารไม่คืบเลยสักแผ่น แต่พลอยหลับก่อนตีสามเป็นครั้งแรกในรอบเดือน"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"กำหนดส่งพรุ่งนี้เช้านะ"},{"n":"nar","t":"สองคนเลยกลับมานั่งกรอกด้วยกันจนเช้า คุณจดตัวเลข พลอยเซ็นชื่อ"}]}},{"bg":"camp","open":"ตีห้า พลอยเคาะประตูห้องคุณเป็นวันที่สิบสองติด ชุดวิ่งพร้อม เชือกรองเท้าผูกให้แล้วด้วย คุณดึงผ้าห่มคลุมหัว","lines":[{"n":"ploy","f":"pout","l":"casual","t":"เมื่อวานคุณบอกว่าอยากฟิตขึ้นไม่ใช่เหรอ"},{"n":"nar","t":"คุณหลุดปากว่า 'ผมไม่ใช่นักมวยในค่ายพี่นะ'"},{"n":"ploy","f":"sad","l":"casual","t":"…พี่ทำเหมือนพ่อเลยใช่ไหม พ่อก็ปลุกพี่ตีห้าแบบนี้ทุกวัน"}],"q":"เสียงฝีเท้าของพลอยเดินห่างออกไปทางลานซ้อม","good":{"t":"ตามไปแล้วขอว่า วิ่งสามวัน อีกสี่วันเดินช้า ๆ ไปกินข้าวเช้าด้วยกันแทน","then":[{"n":"ploy","f":"happy","l":"casual","t":"เดินไปกินข้าวเช้า …นับเป็นการซ้อมได้ไหม"},{"n":"nar","t":"วันเดินกลายเป็นวันที่พลอยชอบที่สุดในสัปดาห์ แม้เธอจะไม่ยอมรับ"}]},"bad":{"t":"นอนต่อ","then":[{"n":"nar","t":"เช้าวันต่อมาไม่มีเสียงเคาะ มีแต่กระติกน้ำขิงวางอยู่หน้าประตู กับโน้ตว่า 'ไม่ปลุกแล้ว'"},{"n":"ploy","f":"sad","l":"casual","t":"…ถ้าคุณอยากวิ่ง บอกพี่นะ พี่รอได้"}]},"bold":{"t":"วันรุ่งขึ้น ไปเคาะประตูห้องพลอยก่อนตอนตีสี่ครึ่ง","win":[{"n":"ploy","f":"flustered","l":"casual","t":"…ตีสี่ครึ่ง! นี่ครั้งแรกในชีวิตที่มีคนมาปลุกพี่"},{"n":"nar","t":"เธอหัวเราะจนต้องนั่งลงที่ขั้นบันได แล้ววิ่งช้ากว่าปกติครึ่งหนึ่งให้คุณตามทัน"}],"lose":[{"n":"nar","t":"พลอยเปิดประตูมาในชุดวิ่ง เหงื่อเต็มตัว เธอวิ่งกลับมาแล้วรอบหนึ่ง"},{"n":"ploy","f":"happy","l":"casual","t":"ตีสี่ครึ่งยังสายไปสำหรับพี่นะ …แต่น่ารักดี ไปรอบสองกัน"}]}}],"fah":[{"bg":"farm","open":"มอเตอร์ไซค์ของยายฟ้าดับกลางถนนบ้านนาตอนพลบค่ำ ร้านซ่อมที่ใกล้ที่สุดอยู่ห่างไปสามกิโล","lines":[{"n":"fah","f":"angry","l":"casual","t":"ทำไมดับตอนนี้! ยายขี่มาสามสิบปียังไม่เคยดับกลางทางเลย!"},{"n":"fah","f":"sad","l":"casual","t":"…หรือมันอยากให้ยายเป็นคนขี่ ไม่ใช่ฟ้า"}],"q":"ฟ้าเตะยางรถเบา ๆ แล้วหันมามองคุณ","good":{"t":"เข็นรถด้วยกันไปร้านซ่อมที่ใกล้ที่สุด","then":[{"n":"fah","f":"happy","l":"casual","t":"เข็นสามกิโลกับนาย ไม่แย่เท่าที่คิดแฮะ"},{"n":"nar","t":"ช่างบอกว่ารถคันนี้ดูแลดีที่สุดที่เคยเห็นในอำเภอ ฟ้ายิ้มทั้งทางกลับ"}]},"bad":{"t":"บอกให้ทิ้งไว้ แล้วเรียกรถมารับ","then":[{"n":"fah","f":"angry","l":"casual","t":"ทิ้งมอไซค์ยายไว้กลางทุ่งเหรอ! ไม่มีทาง!"},{"n":"nar","t":"ฟ้าเข็นรถไปเองคนเดียว คุณเดินตามห่าง ๆ"}]},"bold":{"t":"เปิดคลิปสอนซ่อมแล้วลองซ่อมเองตรงนั้น","win":[{"n":"nar","t":"หลังขันน็อตที่สามเข้าไป เครื่องติดขึ้นมาเสียงดังลั่นทุ่ง"},{"n":"fah","f":"happy","l":"casual","t":"นายซ่อมได้! …ยายต้องชอบนายแน่ ๆ ยายชอบคนที่ไม่ยอมแพ้"}],"lose":[{"n":"nar","t":"คุณขันน็อตผิดตัว น้ำมันเครื่องไหลเลอะกางเกงทั้งคู่"},{"n":"fah","f":"pout","l":"casual","t":"เข็นไปร้านเถอะ แล้วห้ามแตะรถยายอีก"}]}},{"bg":"night","open":"คืนฝนตก ฟ้าเคาะประตูห้องคุณ ในเสื้อกันฝนมีลูกแมวเปียกโชกตัวหนึ่งร้องเบา ๆ","lines":[{"n":"fah","f":"flustered","l":"casual","t":"เจอมันใต้สะพาน ฟ้าทิ้งไว้ไม่ได้! ฝนตกแบบนี้!"},{"n":"fah","f":"sad","l":"casual","t":"…ตอนฟ้าเด็ก ๆ ก็มีคนไม่ทิ้งฟ้าไว้คืนฝนตกแบบนี้เหมือนกัน"}],"q":"ลูกแมวมุดเข้าไปในเสื้อฟ้า แล้วฟ้าหันมามองคุณ","good":{"t":"ให้ฟ้าตั้งชื่อเอง","then":[{"n":"fah","f":"happy","l":"casual","t":"ชื่อ 'เสือ' แล้วกัน ตัวเล็กแต่ต้องปกป้องตัวเองได้ เหมือนที่ยายบอก"},{"n":"nar","t":"คืนนั้นสติกเกอร์แมวที่ฟ้าส่งมามีรูปจริงแนบมาด้วยเป็นครั้งแรก"}]},"bad":{"t":"บอกว่าเลี้ยงไม่ได้ ต้องเอาไปฝากวัด","then":[{"n":"fah","f":"angry","l":"casual","t":"นายพูดเหมือนคนที่ทิ้งฟ้าไว้เลย!"},{"n":"nar","t":"ฟ้ากอดแมวกลับห้องไป แล้วไม่ตอบแชทคุณสองวัน"}]},"bold":{"t":"เสนอชื่อ 'ไส้กรอก'","win":[{"n":"fah","f":"happy","l":"casual","t":"ฮ่า ๆ ๆ! 'ไส้กรอก'! ยายต้องหัวเราะแน่ ๆ! ได้! ชื่อนี้แหละ!"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"นายจะให้แมวชื่ออาหารเหรอ! เดี๋ยวมีคนเอาไปกิน!"},{"n":"nar","t":"ฟ้าตั้งชื่อเองว่า 'เสือ' แล้วไม่ยอมให้คุณอุ้มทั้งคืน"}]}},{"bg":"kitchen","open":"ฟ้าลองทำไส้กรอกสูตรยายเองตั้งแต่เริ่ม ไม่ซื้อไส้สำเร็จ ครัวค่ายเละไปทั้งโต๊ะ","lines":[{"n":"fah","f":"angry","l":"casual","t":"ทำไมมันแตกทุกอัน! ยายทำทีละร้อยอันไม่เคยแตกสักอัน!"},{"n":"fah","f":"sad","l":"casual","t":"ฟ้าดูยายทำมาทั้งชีวิต แต่ไม่เคยลงมือเองเลย"}],"q":"ฟ้ายื่นไส้กรอกอันที่แตกน้อยที่สุดมาให้คุณชิม","good":{"t":"ช่วยจดสูตรตามที่ฟ้าจำได้ทีละอย่าง","then":[{"n":"fah","f":"happy","l":"casual","t":"กระเทียมต้องเยอะกว่านี้! แล้วยายตากแดดก่อนหนึ่งวัน! ฟ้าลืมไปเลย!"},{"n":"nar","t":"รอบที่สองยังไม่เหมือน แต่ใกล้ขึ้น ฟ้าเก็บสมุดสูตรไว้ใต้หมอน"}]},"bad":{"t":"บอกว่าซื้อไส้กรอกสำเร็จรูปก็ได้","then":[{"n":"fah","f":"angry","l":"casual","t":"มันไม่ใช่ของยาย!"},{"n":"nar","t":"ฟ้าโยนผ้ากันเปื้อนใส่คุณ แล้วทำต่อคนเดียวจนเที่ยงคืน"}]},"bold":{"t":"ชิมแล้วบอกตรง ๆ ว่ายังไม่เหมือนของยาย","win":[{"n":"fah","f":"happy","l":"casual","t":"ใช่! ยังไม่เหมือน! นายลิ้นดีนี่! งั้นมาช่วยชิมทุกรอบเลย!"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"รู้แล้ว! ไม่ต้องบอก! ทำเองสิ!"},{"n":"nar","t":"ฟ้าปิดเตาแล้วเดินออกจากครัวไป"}]}},{"bg":"temple","open":"ยายอยากให้ฟ้าสักยันต์น้ำมันกับหลวงตาไว้คุ้มครองตัว สักด้วยน้ำมันว่าน ไม่มีหมึก สักเสร็จแล้วมองไม่เห็นลาย ฟ้านัดหลวงตาไว้แล้ว แต่ยืนตัวแข็งอยู่หน้าประตูกุฏิ","lines":[{"n":"fah","f":"flustered","l":"casual","t":"…ฟ้าไม่ได้กลัวเข็มนะ!"},{"n":"fah","f":"sad","l":"casual","t":"ตอนสักเสือครั้งแรก ยายจับมือฟ้าไว้ตลอด …ครั้งนี้ยายเข่าไม่ดี มาด้วยไม่ได้"}],"q":"ฟ้ายื่นมือมาครึ่งทาง แล้วชักกลับ","good":{"t":"จับมือเธอไว้ตลอดเวลาที่สัก","then":[{"n":"fah","f":"happy","l":"casual","t":"มือนายใหญ่กว่ามือยาย แต่อุ่นเท่ากันเลย"},{"n":"nar","t":"หลวงตาบอกว่ายันต์คราวนี้ลงได้ครบทุกเส้น เพราะคนสักไม่ดิ้นเลย"},{"n":"fah","f":"flustered","l":"casual","t":"มองไม่เห็นสักเส้น แต่ฟ้ารู้ว่ามันอยู่ตรงนี้"}]},"bad":{"t":"ถ่ายคลิปหน้าฟ้าตอนเจ็บไว้แซว","then":[{"n":"fah","f":"angry","l":"casual","t":"ลบเดี๋ยวนี้!"},{"n":"nar","t":"ฟ้าดิ้นจนหลวงตาต้องหยุดสักกลางคัน"}]},"bold":{"t":"เล่ามุกตลกไม่หยุดตลอดเวลาที่สัก","win":[{"n":"fah","f":"happy","l":"casual","t":"ฮ่า ๆ หยุด! ฟ้าขำจนลืมเจ็บแล้ว!"},{"n":"nar","t":"หลวงตาดุทั้งคู่ แต่แอบยิ้ม"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"หยุดพูด! เดี๋ยวยันต์เบี้ยว!"},{"n":"nar","t":"หลวงตาไล่คุณออกไปรอข้างนอก"}]}},{"bg":"camp","open":"ก่อนไฟต์ใหญ่ ฟ้าเดินมาหาคุณพร้อมแฟ้มสถิติคู่ชก ทำหน้าเหมือนจะขอเงินกู้","lines":[{"n":"fah","f":"flustered","l":"casual","t":"…สอนฟ้าอ่านตัวเลขพวกนี้หน่อย ฟ้าไม่เคยขอให้ใครช่วยเลยนะ ครั้งนี้ครั้งแรก"},{"n":"fah","f":"pout","l":"casual","t":"ไม่ไปถามรินเพราะ… เพราะอยากให้นายสอน ไม่มีเหตุผลอื่น!"}],"q":"ฟ้ายื่นแฟ้มมาให้ ไม่ยอมสบตา","good":{"t":"นั่งสอนทีละนิด ใช้ไส้กรอกแทนตัวเลข","then":[{"n":"fah","f":"happy","l":"casual","t":"แย็บหกสิบไส้กรอก โดนเตะสามไส้กรอก! เข้าใจแล้ว! ทำไมรินไม่สอนแบบนี้!"},{"n":"nar","t":"คืนนั้นฟ้าอ่านแฟ้มจนจบเล่มเป็นครั้งแรก"}]},"bad":{"t":"บอกให้ไปถามริน เพราะเก่งกว่า","then":[{"n":"fah","f":"sad","l":"casual","t":"…ก็ได้ ฟ้าไม่ได้ขออะไรนายอีกแล้ว"},{"n":"nar","t":"ฟ้าวางแฟ้มไว้บนโต๊ะแล้วเดินออกไป"}]},"bold":{"t":"บอกให้ชกด้วยใจเหมือนเดิม เรื่องตัวเลขเดี๋ยวคุณดูให้เอง","win":[{"n":"fah","f":"flustered","l":"casual","t":"…นั่นแหละที่ฟ้าอยากได้ยิน ฟ้าไม่ได้อยากอ่านเลข ฟ้าแค่อยากรู้ว่ามีคนดูให้"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"ฟ้าอุตส่าห์มาขอให้สอน! นายไม่เชื่อว่าฟ้าทำได้เหรอ!"},{"n":"nar","t":"ฟ้ากระชากแฟ้มคืนแล้วไปนั่งอ่านคนเดียว"}]}},{"bg":"camp","open":"คุณหาแจ็กเก็ตยีนส์ตัวเก่าไม่เจอ ก่อนฟ้าจะบอกหน้าตาเฉยว่า 'อ๋อ ตัวขาด ๆ นั่นเหรอ ฟ้าเอาไปใส่กล่องบริจาคที่วัดแล้ว'","lines":[{"n":"nar","t":"คุณเงียบไปนาน แล้วบอกว่ามันเป็นแจ็กเก็ตของปู่ชัย"},{"n":"fah","f":"angry","l":"casual","t":"ก็ฟ้าไม่รู้! มันขาดขนาดนั้น ใครจะไปรู้ว่าสำคัญ!"},{"n":"fah","f":"sad","l":"casual","t":"…ฟ้าทำของสำคัญของนายหายไปใช่ไหม"}],"q":"ฟ้ากัดริมฝีปาก มองพื้น","good":{"t":"ชวนฟ้าไปหาที่วัดด้วยกัน","then":[{"n":"nar","t":"สองคนรื้อกองผ้าบริจาคอยู่ชั่วโมงหนึ่ง จนฟ้าดึงแจ็กเก็ตออกมาได้ ชูขึ้นเหมือนถ้วยรางวัล"},{"n":"fah","f":"flustered","l":"casual","t":"กระเป๋ามันขาด เดี๋ยวฟ้าเย็บให้ ยายสอนมา …ห้ามบอกใครว่าฟ้าเย็บผ้าเป็น"}]},"bad":{"t":"ถามเสียงแข็งว่าทำไมไม่ถามก่อน","then":[{"n":"fah","f":"angry","l":"casual","t":"ก็บอกแล้วไงว่าไม่รู้!"},{"n":"nar","t":"ฟ้าวิ่งออกไป แล้วกลับมาตอนสามทุ่ม เนื้อตัวมอมแมม ในมือมีแจ็กเก็ตตัวนั้น"},{"n":"fah","f":"sad","l":"casual","t":"…รื้อหาคนเดียวทั้งกอง ขอโทษนะ"}]},"bold":{"t":"บอกว่างั้นฟ้าต้องชดใช้ ด้วยการใส่มันไปเดทกับผม","win":[{"n":"fah","f":"flustered","l":"casual","t":"ห๊ะ!? …ใส่ก็ได้! ตัวใหญ่จะตาย ฟ้าจมหายไปทั้งตัวแล้วเนี่ย!"},{"n":"nar","t":"แต่ทั้งคืนนั้นฟ้าไม่ยอมถอดแจ็กเก็ตเลย แม้แต่ตอนกินไส้กรอก"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"อย่าทำเป็นเล่นสิ ฟ้ารู้ว่ามันสำคัญ"},{"n":"nar","t":"คืนนั้นฟ้าไปรื้อกองผ้าที่วัดกับคุณจนเจอ แล้วเงียบไปทั้งทางกลับ จนถึงหน้าค่ายถึงยอมจับมือ"}]}},{"bg":"night","open":"ฝนตกหนัก ฟ้าบิดมอเตอร์ไซค์ของยายกลับจากตลาดด้วยความเร็วที่ทำให้คุณยืนตัวเย็นอยู่หน้าค่าย","lines":[{"n":"nar","t":"คุณบอกว่าขี่แบบนี้ในฝนอันตราย"},{"n":"fah","f":"angry","l":"casual","t":"นายไม่ใช่ยายฟ้านะ! ฟ้าขี่มาตั้งแต่สิบสาม!"},{"n":"fah","f":"pout","l":"casual","t":"ยายยังไม่บ่นเท่านายเลย"}],"q":"ฟ้ายืนกอดอก น้ำฝนหยดจากผมสีเงิน","good":{"t":"ขอให้ฟ้าขี่ช้า ๆ พาคุณซ้อนท้ายไปซื้อของรอบหน้า","then":[{"n":"fah","f":"flustered","l":"casual","t":"…ก็ได้ แต่ฟ้าขี่ช้าไม่เป็นนะ ห้ามบ่น ห้ามกอดแน่นเกินด้วย"},{"n":"nar","t":"รอบนั้นฟ้าขี่ช้าที่สุดในชีวิต คนเดินยังแซง แต่เธอไม่บ่นเลยสักคำ"}]},"bad":{"t":"ยึดกุญแจรถไว้","then":[{"n":"fah","f":"angry","l":"casual","t":"เอาคืนมา!"},{"n":"nar","t":"วันต่อมาฟ้าเดินไปตลาดสามกิโลกลางฝนเพื่อพิสูจน์ว่าไม่ต้องใช้รถ แล้วกลับมาจามทั้งคืน"},{"n":"fah","f":"pout","l":"casual","t":"…ฮัดชิ้ว! …ไม่ใช่เพราะนาย!"}]},"bold":{"t":"ท้าแข่งปั่นจักรยานไปตลาด ใครแพ้ต้องขี่ช้าไปทั้งเดือน","win":[{"n":"nar","t":"คุณชนะขาดเพราะฟ้าหัวเราะจนปั่นไม่ไหว"},{"n":"fah","f":"pout","l":"casual","t":"ก็ได้ ช้าทั้งเดือน แต่เดือนหน้าแข่งใหม่!"}],"lose":[{"n":"nar","t":"ฟ้าปั่นทิ้งคุณไปไกลจนมองไม่เห็นหลัง"},{"n":"fah","f":"happy","l":"casual","t":"ฟ้าชนะ! …แต่เห็นนายหอบแบบนี้ ฟ้าจะขี่ช้าลงก็ได้ ไม่ได้ทำเพื่อนายนะ!"}]}}]};
const LV_CARE={"kati":{"bg":"night","open":"คุณไข้ขึ้นจนลุกไม่ไหว กะทิมานั่งข้างเตียงพร้อมชามข้าวต้มร้อน ๆ","lines":[{"n":"kati","f":"happy","l":"casual","t":"ข้าวต้มสูตรปู่ค่ะ ใส่ขิงเยอะ ๆ ตอนหนูไม่สบาย ปู่ทำให้แบบนี้ทุกครั้ง"},{"n":"nar","t":"คุณบอกเสียงแหบว่า ตอนเด็ก ๆ ปู่ก็ทำแบบนี้ให้คุณเหมือนกัน"},{"n":"kati","f":"happy","l":"casual","t":"งั้นเราเป็นหลานปู่ที่กินข้าวต้มสูตรเดียวกันมาตลอดเลยนะคะ"}],"a":{"t":"ให้กะทินั่งเล่าเรื่องปู่จนคุณหลับ","then":[{"n":"nar","t":"กะทิเล่าเรื่องปู่ต่อราคานวมครึ่งชั่วโมง คุณหลับไปก่อนเธอเล่าจบ"},{"n":"nar","t":"เช้ามาคุณเจอเธอหลับคาเก้าอี้ข้างเตียง ผ้าขนหนูชุบน้ำยังอยู่ในมือ"}]},"b":{"t":"บอกให้กะทิไปซ้อม เดี๋ยวติดไข้","then":[{"n":"kati","f":"pout","l":"casual","t":"ไข้ไม่กล้าติดหนูหรอกค่ะ หนูแข็งแรงกว่ามันอีก"},{"n":"nar","t":"เธอไปซ้อมจริง แต่กลับมาเช็กไข้คุณทุกชั่วโมง พร้อมรายงานว่ากระสอบทรายวันนี้ชื่อว่า 'ไข้'"}]},"close":"สามวันต่อมาไข้ลด กะทิติดหวัดต่อแทน คราวนี้คุณเป็นคนต้มข้าวต้มสูตรปู่"},"mali":{"bg":"night","open":"เที่ยงคืน คุณยังนั่งทำบัญชีค่ายอยู่ ตาจะปิดแล้ว ก่อนกลิ่นขนมครกจะลอยเข้ามาในห้อง","lines":[{"n":"mali","f":"happy","l":"casual","t":"มะลิแอบยืมเตาป้าแดงมาค่ะ คนทำงานดึกต้องกินของหวาน"},{"n":"nar","t":"คุณถอนหายใจกับกองบิล บ่นว่าสมัยปู่ ปู่ดูแลค่ายทั้งค่ายได้ยังไง แค่บัญชีเล่มเดียวคุณยังทำไม่ไหว"},{"n":"mali","f":"flustered","l":"casual","t":"ปู่ก็ไม่ได้ดูแลค่ายคนเดียวนะคะ ปู่มีครูแดง มีป้าแดงคอยช่วย …ตอนนี้คุณก็มีมะลิไงคะ~"}],"a":{"t":"ให้มะลินวดไหล่ ระหว่างที่คุณกินขนมครก","then":[{"n":"mali","f":"happy","l":"casual","t":"ไหล่แข็งเหมือนกระสอบทรายเลยค่ะ มะลินวดให้แม่ทุกคืนตอนอยู่บ้าน มือมะลิดีนะ"},{"n":"nar","t":"บัญชีหน้าสุดท้ายยังไม่เสร็จ แต่คุณหลับไปบนโต๊ะ มีผ้าห่มของมะลิคลุมอยู่"}]},"b":{"t":"ชวนมะลินั่งช่วยรวมตัวเลขด้วยกัน","then":[{"n":"mali","f":"flustered","l":"casual","t":"มะลิบวกเลขช้านะคะ แต่บวกถูกนะ"},{"n":"nar","t":"บัญชีเสร็จตอนตีสอง มะลิวาดดาวไว้ข้างตัวเลขที่บวกเองทุกช่อง"}]},"close":"เช้าวันนั้นครูแดงเจอเตาขนมครกของป้าแดงอยู่ในห้องทำงาน แล้วทำเป็นไม่เห็น"},"rin":{"bg":"camp","open":"คุณนั่งหน้าจอมาทั้งวัน ค่าน้ำค่าไฟ ค่าเดินทางนักมวย ตัวเลขไม่ยอมลงตัว รินเดินมาปิดฝาแล็ปท็อปของคุณเฉย ๆ","lines":[{"n":"rin","f":"pout","l":"casual","t":"วันนี้คุณทำงานสิบสี่ชั่วโมงแล้วค่ะ ฉันนับเอง"},{"n":"nar","t":"คุณบอกว่าปู่ประคองค่ายนี้มาสี่สิบปี จะให้มาล้มในมือคุณไม่ได้"},{"n":"rin","f":"sad","l":"casual","t":"ปู่ไม่ได้ทิ้งค่ายไว้ให้คุณเพื่อให้คุณป่วยค่ะ ครูแดงเล่าว่าก่อนปู่จากไป ปู่สั่งครูไว้ประโยคเดียว 'อย่าให้หลานผมทำงานจนลืมกินข้าว'"}],"a":{"t":"ยอมให้รินพาไปกินข้าว แล้วกลับมานอน","then":[{"n":"nar","t":"รินสั่งข้าวให้คุณสองจาน และนั่งเฝ้าจนกินหมด"},{"n":"rin","f":"flustered","l":"casual","t":"พรุ่งนี้ตัวเลขยังอยู่ค่ะ แต่คุณต้องอยู่ด้วย นั่นสำคัญกว่า"}]},"b":{"t":"ขอให้รินช่วยดูตัวเลขแค่ครึ่งชั่วโมง แล้วสัญญาว่าจะหยุด","then":[{"n":"nar","t":"รินหาจุดผิดเจอในสิบนาที คุณลงบัญชีผิดหลักเดียว"},{"n":"rin","f":"happy","l":"casual","t":"เหลือยี่สิบนาทีค่ะ ใช้กินไอติมได้พอดี ฉันจองร้านไว้แล้ว"}]},"close":"คืนนั้นรินตั้งนาฬิกาปลุกในโทรศัพท์คุณไว้ทุกสองชั่วโมง ชื่อนาฬิกาปลุกว่า 'ลุกไปกินน้ำ'"},"ploy":{"bg":"night","open":"คืนครบรอบวันที่ปู่ชัยจากไป คุณนั่งอยู่ในโรงยิมมืด ๆ มองนวมเก่าคู่ที่ปู่แขวนไว้บนผนัง พลอยเดินมานั่งข้าง ๆ โดยไม่ถามอะไร","lines":[{"n":"ploy","f":"sad","l":"casual","t":"จดหมายที่ปู่ส่งมาชวนพี่ตอนสิบห้า พี่ยังไม่เคยให้ใครอ่านเลย"},{"n":"ploy","f":"sad","l":"casual","t":"ปู่เล่าเรื่องค่ายไว้ยาวเหยียด มีบรรทัดหนึ่งว่า 'เมื่อก่อนทุกหน้าร้อน หลานผมจะมาจากกรุงเทพฯ มาจับเป้าให้เด็ก ๆ ทั้งที่ตัวเองยังชกไม่เป็นสักหมัด'"},{"n":"ploy","f":"happy","l":"casual","t":"พี่อ่านบรรทัดนั้นมาสิบกว่าปี เพิ่งรู้ปีนี้เองว่าเด็กที่จับเป้าไม่เป็นคนนั้นคือคุณ"}],"a":{"t":"ขอจับมือพลอยไว้ แล้วนั่งเงียบ ๆ ด้วยกันต่อ","then":[{"n":"nar","t":"สองคนนั่งอยู่อย่างนั้นจนไฟถนนข้างนอกดับ พลอยไม่ปล่อยมือเลย"},{"n":"ploy","f":"flustered","l":"casual","t":"ปู่คงไม่คิดหรอก ว่าเด็กที่จับเป้าไม่เป็นคนนั้น วันหนึ่งจะนั่งจับมือพี่อยู่ตรงนี้"}]},"b":{"t":"ชวนพลอยเปิดไฟ แล้วซ้อมเป้าล่อให้ดูแบบที่ปู่เคยสอน","then":[{"n":"nar","t":"คุณจับเป้า พลอยเตะ เสียงดังก้องโรงยิมเหมือนตอนปู่ยังอยู่"},{"n":"ploy","f":"happy","l":"casual","t":"ตอนนี้จับเป้าเป็นแล้วนี่ เอียงศอกซ้ายนิดหนึ่งเหมือนปู่เป๊ะ"}]},"close":"วันรุ่งขึ้นพลอยใส่จดหมายฉบับนั้นในกรอบ แขวนไว้ข้างนวมของปู่"},"fah":{"bg":"camp","open":"คุณเปียกฝนกลับมาจากเวทีต่างจังหวัด เช้ามาตัวร้อนจี๋ ฟ้าเปิดประตูเข้ามาโดยไม่เคาะ ในมือมีกระติกกับโทรศัพท์ที่วิดีโอคอลค้างไว้","lines":[{"n":"npc","who":"ยายของฟ้า","t":"ต้มน้ำขิงใส่ตะไคร้ให้เขานะลูก แล้วเอายาหม่องทาหลังคอ"},{"n":"fah","f":"angry","l":"casual","t":"รู้แล้วยาย! …นายอย่ามองหน้าฟ้า! ยายบังคับให้มา!"},{"n":"fah","f":"flustered","l":"casual","t":"…ตอนฟ้าป่วย ยายทำแบบนี้ให้ตลอด ฟ้าแค่ทำต่อ ไม่ได้แปลว่าห่วงหรอก"}],"a":{"t":"ขอให้ฟ้าอยู่จนกว่าไข้จะลด","then":[{"n":"fah","f":"flustered","l":"casual","t":"…ก็ได้ แต่ฟ้านั่งเล่นเกมนะ ไม่ได้มาเฝ้า"},{"n":"nar","t":"ทุกครึ่งชั่วโมง ฟ้าเอามือมาแตะหน้าผากคุณ แล้วรีบหันกลับไปจ้องจอเกมที่ปิดไปนานแล้ว"}]},"b":{"t":"บอกยายว่าฟ้าดูแลเก่งกว่าที่คิด","then":[{"n":"npc","who":"ยายของฟ้า","t":"เก่งมาตั้งแต่เด็กแล้วลูก ฟ้าดูแลยายตอนยายป่วยทั้งเดือน"},{"n":"fah","f":"angry","l":"casual","t":"ยาย! ไม่ต้องเล่า! …วางสายแล้วนะ!"}]},"close":"ไข้ลดตอนเย็น ฟ้าทิ้งยาหม่องไว้บนหัวเตียง ฝาเขียนด้วยปากกาเมจิกว่า 'ของฟ้า ห้ามหาย'"}};
const MS_NOTE={"win":"กล้าดี! ได้ผล","lose":"กล้าไปหน่อย… ไม่ได้ผลคราวนี้"};
/* v1.91.4 two-timing route: G.hm = members of the harem (a team where every pair accepted each other) · everyone else you see is still two-timing
   pair understanding G.pairU[pairKey] 0–100 grows through spats, clashes and the Valentine ring · G.pairSt[pairKey] 0..3 (3 = accepted) */
/* v1.91.26 (Man): the harem team is capped to the first five heroines. Anyone who joins the camp later (the regional champions)
   can be loved one-on-one, or seen alongside the team (two-timing), but never joins the team itself. */
const HM_IDS=["kati","mali","rin","ploy","fah"];
const hmOK=k=>HM_IDS.includes(k);
const hmList=G=>{const P=partners(G).filter(hmOK);if(G.hm)return G.hm.filter(k=>P.includes(k));return G.harem?P:[];};
const inHm=(G,id)=>hmList(G).includes(id);
const hmOut=G=>{const H=hmList(G);return partners(G).filter(k=>!H.includes(k));};
function hmSet(G,L){L=[...new Set(L)].filter(k=>hmOK(k)&&isPartner(G,k));if(L.length>=2){if(!G.harem||G.haremAbs==null)G.haremAbs=absWeek(G);G.hm=L;G.harem=true;}else{G.hm=[];G.harem=false;}}
const pairU=(G,a,b)=>(G.pairU||{})[pairKey(a,b)]||0;
const pairSt=(G,a,b)=>(G.pairSt||{})[pairKey(a,b)]||0;
function addU(G,a,b,n){if(!a||!b||a===b)return;const k=pairKey(a,b);G.pairU=G.pairU||{};G.pairU[k]=Math.max(0,Math.min(100,(G.pairU[k]||0)+n));}
const outPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(!(inHm(G,P[i])&&inHm(G,P[j])))o.push([P[i],P[j]]);return o;};
/* Valentine ring: the two closest who have not both joined the team */
const valPair=(G,L)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!(inHm(G,L[i])&&inHm(G,L[j])))return [L[i],L[j]];return L.slice(0,2);};
const PT_NEED=[15,45,75];
/* v1.91.4: the last talk waits until the pair was caught together on Valentine's and has fought at least twice (spats + the ring) */
const pairF=(G,a,b)=>(G.pairF||{})[pairKey(a,b)]||0;
const pairV=(G,a,b)=>(G.pairV||{})[pairKey(a,b)]||0;
const addF=(G,a,b)=>{const k=pairKey(a,b);G.pairF=G.pairF||{};G.pairF[k]=(G.pairF[k]||0)+1;};
const ptReady=(G,a,b)=>{const st=pairSt(G,a,b);return st<3&&pairU(G,a,b)>=PT_NEED[st]&&(st<2||(pairV(G,a,b)>=PT_CATCH&&pairF(G,a,b)>=PT_FIGHTS));};
let PT_FIGHTS=2,PT_CATCH=2;
const ptPairs=G=>outPairs(G).filter(([a,b])=>ptReady(G,a,b)&&PAIR_TALK[pairKey(a,b)]).sort((x,y)=>pairU(G,y[0],y[1])-pairU(G,x[0],x[1]));
function ptSteps(G){const [a,b]=ptPairs(G)[0]||[];if(!a)return [];const k=pairKey(a,b),st=pairSt(G,a,b),D=PAIR_TALK[k][st];G.ptAbs=absWeek(G);
  const L=x=>({...x,...(x.n!=="nar"?{with:x.n===a?b:a}:{})});
  const good={t:D.good.t,fx:G2=>{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,10);add(G2,a,"bond",2);add(G2,b,"bond",2);},then:[...D.good.then.map(L),{n:"nar",t:st+1>=3?PT_NOTE.accept:PT_NOTE.st_up}]};
  const bad={t:D.bad.t,fx:G2=>{if(st>=2)addU(G2,a,b,-25);else{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},then:[...D.bad.then.map(L),{n:"nar",t:st>=2?PT_NOTE.st_down:PT_NOTE.st_up}]};
  const win=lvRoll(G,23)<.5,bold=D.bold?{t:D.bold.t,bold:1,fx:G2=>{G2.pairSt=G2.pairSt||{};if(win){G2.pairSt[k]=st+1;addU(G2,a,b,15);add(G2,a,"bond",3);add(G2,b,"bond",3);}else if(st>=2)addU(G2,a,b,-15);else{G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},
    then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?(st+1>=3?PT_NOTE.accept:PT_NOTE.bold_win):(st>=2?PT_NOTE.bold_lose:PT_NOTE.st_up)}]}:null;
  good.ok=1;const O=[good,bad,...(bold?[bold]:[])],r=lvRoll(G,17),sh=O.map((o,i)=>[o,(i*7+Math.floor(r*97))%O.length]).sort((x,y)=>x[1]-y[1]||O.indexOf(x[0])-O.indexOf(y[0])).map(x=>x[0]);
  return [{n:"nar",bg:"camp",t:D.open},...D.lines.map(L),{n:"nar",t:D.q},{choice:sh},...(D.close?[{n:"nar",t:D.close}]:[])];}
/* who can join: with no team yet, an accepted pair forms it · otherwise someone accepted by every member */
const hmJoinable=G=>{if(absWeek(G)-(G.hjNo??-99)<((G.hjNoN||0)>=2?26:13))return null;const H=hmList(G),O=hmOut(G).filter(k=>hmOK(k)&&!isAway(G,k));if(H.length<2){for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)if(pairSt(G,O[i],O[j])>=3)return {form:[O[i],O[j]]};return null;}
  if(H.some(k=>isAway(G,k)))return null;const n=O.find(k=>H.every(h=>pairSt(G,k,h)>=3));return n?{join:n}:null;};
function hmJoinSteps(G){const J=hmJoinable(G);if(!J)return [];const no=(F)=>({t:F.no,fx:G2=>{G2.hjNo=absWeek(G2);G2.hjNoN=(G2.hjNoN||0)+1;},then:[{n:"nar",t:F.no_r},{n:"nar",t:F.no_note}]});
  if(J.form){const [a,b]=J.form,F=HM_FORM,ok=G2=>{hmSet(G2,[a,b]);};return [{n:"nar",bg:"market",t:F.open},{n:a,f:"flustered",l:"casual",t:F.say[a],with:b},{n:b,f:"flustered",l:"casual",t:F.say[b],with:a},{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:F.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
  const n=J.join,F=HM_JOIN,H=hmList(G).filter(k=>!isAway(G,k)),sz=Math.min(5,Math.max(3,H.length+1)),V=F.v[sz],bg={3:"river",4:"fair",5:"night"}[sz];
  const ok=G2=>{hmSet(G2,[...hmList(G2),n]);hmList(G2).forEach(k=>add(G2,k,"trust",2));};
  return [{n:"nar",bg,t:V.open},{n,f:"flustered",l:"casual",t:F.newbie[n]},...H.map(k=>({n:k,f:"happy",l:"casual",t:F.welcome[sz][k],with:n})),{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:V.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
/* v1.91.4: silly squabbles for pairs that already accepted each other (same team, accepted, or both maxed and done fighting) — no closeness lost */
const sillyPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];
  if((inHm(G,a)&&inHm(G,b))||pairSt(G,a,b)>=3||(bondTot(G.F[a])>=100&&bondTot(G.F[b])>=100&&pairF(G,a,b)>=PT_FIGHTS))o.push([a,b]);}return o;};
function sillySteps(G){const Q=sillyPairs(G),[a,b]=Q[Math.floor(lvRoll(G,41)*Q.length)]||[];if(!a)return [];G.sillyAbs=absWeek(G);const D=SILLY[(G.sillyN=(G.sillyN||0)+1)%SILLY.length];
  const side=(x,y)=>({t:`เข้าข้าง${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",1);},then:[{n:x,f:"happy",l:"casual",t:SILLY_WIN[x],with:y},{n:y,f:"pout",l:"casual",t:SILLY_LOSE[y],with:x}]});
  return [{n:"nar",bg:"camp",t:D.open},{n:a,f:"pout",l:"casual",t:D.say[a],with:b},{n:b,f:"pout",l:"casual",t:D.say[b],with:a},
    {choice:[side(a,b),side(b,a),{t:D.silly,fx:G2=>{add(G2,a,"bond",1);add(G2,b,"bond",1);},then:[{n:"nar",t:D.silly_r}]}]},{n:"nar",t:SILLY_NOTE}];}
/* v1.91.15: two small-spat stories per girl join the one-love pool, played between the older ones; msDone tracks which were seen (old saves: the first msN) */
const MS_ORDER=[0,1,5,2,3,6,4];
function msNext(G,id){G.msDone=G.msDone||{};let D=G.msDone[id];if(!D){const n=(G.msN||{})[id]||0;D=G.msDone[id]=[...Array(n).keys()];}
  const i=MS_ORDER.find(x=>x<MONO_STORY[id].length&&!D.includes(x));return i==null?-1:i;}
function msSteps(G){const id=monoOf(G);if(!id)return [];G.msN=G.msN||{};const i=msNext(G,id),D=MONO_STORY[id][i];if(!D)return [];G.msAbs=absWeek(G);
  const L=x=>x,win=lvRoll(G,29)<.5,next=G2=>{G2.msN=G2.msN||{};G2.msN[id]=(G2.msN[id]||0)+1;G2.msDone=G2.msDone||{};(G2.msDone[id]=G2.msDone[id]||[]).push(i);};
  const good={t:D.good.t,ok:1,fx:G2=>{next(G2);add(G2,id,"bond",4);add(G2,id,"trust",2);},then:D.good.then.map(L)};
  const bad={t:D.bad.t,fx:G2=>{next(G2);add(G2,id,"bond",-2);},then:D.bad.then.map(L)};
  const bold={t:D.bold.t,bold:1,fx:G2=>{next(G2);if(win){add(G2,id,"bond",6);add(G2,id,"trust",3);}else add(G2,id,"bond",-1);},then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?MS_NOTE.win:MS_NOTE.lose}]};
  const O=[good,bad,bold],r=Math.floor(lvRoll(G,31)*6),P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][r];
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{n:"nar",t:D.q},{choice:P.map(x=>O[x])}];}
/* v1.91.15: once per girl on any lover route — the manager (Grandpa Chai's grandchild) is sick or worn out and she looks after him; 8+ weeks after she became a lover */
function careCand(G){const D=G.careDone||{},w=absWeek(G);G.careSeen=G.careSeen||{};
  return lovList(G).filter(g=>G.F&&G.F[g]&&LV_CARE[g]&&!D[g]&&!isAway(G,g)).filter(g=>{if(G.careSeen[g]==null)G.careSeen[g]=w;return w-G.careSeen[g]>=8;});}
function careSteps(G){const C=careCand(G);if(!C.length)return [];const g=C[Math.floor(lvRoll(G,47)*C.length)],D=LV_CARE[g];G.careAbs=absWeek(G);
  const fx=G2=>{G2.careDone=G2.careDone||{};G2.careDone[g]=1;add(G2,g,"bond",3);add(G2,g,"trust",2);};
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{choice:[{t:D.a.t,fx,then:D.a.then},{t:D.b.t,fx,then:D.b.then}]},{n:"nar",t:D.close}];}
/* v1.91.4: old saves count what already happened — past spats as fights + understanding, past Valentine catches (max 2) for every current pair, +10 if they already said "I love everyone" */
function ptFix(G){if(G.ptInit)return;G.ptInit=1;if(G.pairF||G.pairU||G.pairV)return;const P=partners(G),sd=G.spatDone||{},vc=Math.min(2,G.valCaught||0);
  for(const x of P)for(const y of P){if(x>=y)continue;const k=pairKey(x,y),n=sd[k]||0,u=Math.min(70,n*10+vc*10+(G.haremOK&&!G.harem?10:0));
    if(n){G.pairF=G.pairF||{};G.pairF[k]=n;}if(vc){G.pairV=G.pairV||{};G.pairV[k]=vc;}if(u){G.pairU=G.pairU||{};G.pairU[k]=u;}}}
function hmFix(G){ptFix(G);if(G.hmInit)return;G.hmInit=1;if(G.harem&&!G.hm){const P=partners(G);hmSet(G,P);G.pairSt=G.pairSt||{};for(const x of P)for(const y of P)if(x!==y)G.pairSt[pairKey(x,y)]=3;}}
const ringTaunt=(G,me,other)=>{const P=pairOf(me,other);return (P&&P.ring[me])||vx(G,me,FIGHT_TAUNT);};
// a pair already argued once — later spats use a short line each
const SPAT_AGAIN={kati:"เรื่องเดิมอีกแล้ว! หนูไม่ยอมหรอกนะคะ!",mali:"มะลิพูดดี ๆ แล้วนะ! แต่ไม่มีใครฟังเลย!",rin:"ฉันบันทึกไว้แล้วว่านี่เป็นครั้งที่สามในเดือนนี้",
  ploy:"พี่ไม่อยากทะเลาะ แต่จะไม่ถอยด้วย",fah:"อีกแล้วเหรอ! ฟ้าเบื่อจะเถียงแล้วนะ! …แต่จะเถียงต่อ!",baibua:"เรื่องเก่าอีกแล้ว… หนูบ่ยอมเน้อเจ้า",tabtim:"เรื่องเดิมอีกแล้วเด้อ! ทับทิมบ่ถอยดอก!",alicia:"Again? ฉันไม่มีเวลาเถียงวนเป็นคลิปเดิมหรอกนะ",chaba:"…เรื่องเดิม ไม่ถอย",pailin:"เราเถียงเรื่องนี้ครบสามรอบแล้วค่ะ ข้อสรุปยังเหมือนเดิม",prod_B:"เรื่องนี้ฉันพูดไปแล้ว จะไม่พูดซ้ำ",lada:"เถียงเรื่องเดิมอีกแล้วเหรอ น่าเบื่อจัง… แต่ฉันไม่ยอมหรอกนะ"};
const SIDE_WIN={kati:"…เห็นไหม ผู้จัดการเข้าข้างหนู",mali:"เย้! ผู้จัดการเข้าใจมะลิที่สุด~",rin:"ขอบคุณค่ะ ข้อมูลของฉันถูกต้องอีกแล้ว",ploy:"ขอบใจนะ …พี่ไม่ได้ขอให้เข้าข้างหรอก แต่ก็ดีใจ",fah:"ฮ่า! ใครถูกก็รู้ ๆ กันอยู่!",baibua:"ขอบคุณเจ้า… หนูรู้อยู่แล้วว่าผู้จัดการเข้าใจหนู",tabtim:"เห็นบ่! พี่ผู้จัดการเข้าข้างทับทิม! ขอบใจหลาย ๆ เด้อ",alicia:"Thank you. ฉันจะไม่ลืมว่าคุณยืนข้างไหน",chaba:"…ขอบใจ",pailin:"ขอบคุณค่ะ ข้อมูลของฉันไม่ได้ผิด",prod_B:"…ขอบคุณ ไม่คิดว่าคุณจะเลือกข้างฉัน",lada:"เลือกฉันเหรอ… รู้อยู่แล้ว"};
const SIDE_LOSE={kati:"…ค่ะ หนูเข้าใจแล้ว",mali:"อ๋อ… ค่ะ มะลิผิดเองแหละ",rin:"รับทราบค่ะ ฉันจะไม่พูดเรื่องนี้อีก",ploy:"อย่างนั้นเอง พี่จำไว้แล้ว",fah:"ฮึ! ก็ได้! ไม่ได้เสียใจหรอก!",baibua:"…เจ้า หนูเข้าใจแล้ว",tabtim:"…จ้า ทับทิมเข้าใจแล้ว",alicia:"…เข้าใจแล้ว ไม่ต้องอธิบาย",chaba:"…รู้แล้ว",pailin:"รับทราบค่ะ ฉันจะทบทวนอีกครั้ง",prod_B:"…เข้าใจแล้ว",lada:"…อ้าว ไม่เลือกฉันเหรอ จำไว้นะ"};
const CLASH_ASK={kati:"คืนนี้ไปไหว้พระที่วัดกับหนูไหมคะ ไฟประดับสวยมาก",mali:"คืนนี้คาราโอเกะลดครึ่งราคา! ไปด้วยกันนะคะ~",rin:"คืนนี้ฉันจองโต๊ะร้านชาไว้แล้วค่ะ หนึ่งทุ่มตรง",
  ploy:"คืนนี้พี่ว่าง ไปเดินริมน้ำกันไหม",fah:"คืนนี้ซ้อนมอเตอร์ไซค์ไปกินไส้กรอกกัน! ห้ามปฏิเสธ!",baibua:"คืนนี้ข่วงวัดมีกาดแลง หนูอยากพาไปกินข้าวซอยเจ้า",tabtim:"คืนนี้งานวัดมีหมอลำเด้อ พี่ผู้จัดการไปนั่งหน้าเวทีกับทับทิมบ่",alicia:"คืนนี้ฉันไลฟ์บนรูฟท็อป อยากให้คุณนั่งนอกเฟรม …แค่นั่งเฉย ๆ ก็พอ",chaba:"…คืนนี้ออกเรือไปดูหมึก ไปไหม",pailin:"คืนนี้ฉันว่างสองทุ่มถึงสี่ทุ่มค่ะ ร้านกาแฟเงียบ ๆ ข้างสนาม ไปไหมคะ",prod_B:"…คืนนี้ลมเย็น ฉันจะไปนั่งริมน้ำหลังค่าย ถ้าว่างก็มาสิ",lada:"คืนนี้ฉันว่างนะ… มาเที่ยวกับฉันหน่อยสิ ไม่มาจะเสียใจน้า"};
const CLASH_YES={kati:"มาจริง ๆ ด้วย! …หนูนึกว่าคุณจะไปที่อื่นซะอีก",mali:"เย้! เพลงแรกเพลงคู่นะคะ!",rin:"ตรงเวลาพอดีค่ะ ฉันชอบ",ploy:"ดีใจที่เลือกพี่นะ",fah:"ฮ่า! รู้อยู่แล้วว่านายต้องเลือกฟ้า!",baibua:"มาแต้ ๆ ก๊ะ! …หนูจองโต๊ะไว้แล้วเจ้า",tabtim:"มาแท้ ๆ! ฮ่า ๆ ทับทิมจองเสื่อไว้แล้วเด้อ",alicia:"มาตรงเวลา Good. คอนเทนต์คืนนี้ไม่ต้องตัดต่อแล้ว",chaba:"…ขึ้นเร็ว ๆ น้ำกำลังดี",pailin:"มาตรงกับเวลาที่ฉันคำนวณไว้พอดีค่ะ …ฉันดีใจนะ",prod_B:"…มาจริงด้วย นั่งตรงนี้ก็ได้",lada:"มาจริงด้วย~ เก่งจัง"};
const CLASH_NO={kati:"ไม่เป็นไรค่ะ หนูไปไหว้พระคนเดียวก็ได้",mali:"อ๋อ… ไม่ว่างเหรอคะ งั้นมะลิร้องคนเดียวก็ได้",rin:"ยกเลิกการจองแล้วค่ะ",ploy:"เข้าใจแล้ว",fah:"ฮึ! ไม่ว่างก็ไม่ว่างสิ!",baibua:"บ่เป็นหยังเจ้า หนูกินข้าวซอยคนเดียวก็ได้",tabtim:"บ่เป็นหยัง ทับทิมไปเต้นหน้าเวทีคนเดียวกะได้ ฮ่า ๆ",alicia:"Okay. ฉันไลฟ์คนเดียวได้ ชินแล้ว",chaba:"…ไม่ว่างก็ไม่ว่าง",pailin:"รับทราบค่ะ ฉันจะใช้สองชั่วโมงนั้นดูเทปแทน",prod_B:"…เข้าใจแล้ว",lada:"ไม่มาเหรอ… เสียดายจัง ไว้คราวหน้าน้า"};
const CLASH_V={"kati":[["ตลาดนัดหลังวัดเปิดถึงสี่ทุ่มคืนนี้ค่ะ หนูอยากพาไปกินขนมเบื้องเจ้าที่ปู่ชอบ","ร้านยังไม่ปิด! เร็ว ๆ ค่ะ เหลือถาดสุดท้าย!","ขนมเบื้องเหลือถาดเดียว หนูกินคนเดียวก็ได้ค่ะ"],["คืนนี้มีมวยที่สนามอำเภอ หนูได้ตั๋วฟรีมาสองใบค่ะ","ที่นั่งริมเวทีเลยนะคะ! เหงื่อนักมวยกระเด็นมาโดนหนูด้วย!","ตั๋วอีกใบ หนูให้เด็กหน้าสนามไปแล้วค่ะ"],["หนูซ้อมท่าใหม่เสร็จแล้ว อยากให้ดูคนแรกเลยค่ะ คืนนี้ที่เวที","ดูนะคะ! …เป็นไงบ้าง ปู่ต้องชอบแน่ ๆ","ไม่เป็นไรค่ะ หนูให้ครูแดงดูแทนแล้ว"],["ฝนเพิ่งหยุด ขึ้นไปนั่งดาดฟ้าดูดาวกันไหมคะ ที่นั่งวีไอพีของค่ายไงคะ","ดาวเยอะกว่าทุกคืนเลยค่ะ หนูว่ามันออกมาเพราะคุณมา","หนูนั่งดูดาวคนเดียวค่ะ ปีนี้ดาวน้อยจัง"]],"mali":[["ร้านโรตีหน้าตลาดเปิดสาขาใหม่ค่ะ~ ไปเป็นลูกค้าคนแรกกัน!","ลูกค้าคนแรกได้ไข่เพิ่มฟรีค่ะ~ ไข่สองฟอง!","มะลิเป็นลูกค้าคนแรกคนเดียวก็ได้ค่ะ~"],["แม่ส่งปลาเค็มจากไชยามาให้ค่ะ คืนนี้มะลิจะทอดให้กินนะ","กินเยอะ ๆ นะคะ แม่บอกให้มะลิดูแลคนที่มะลิรักให้ดี","ปลาเค็มทอดแล้วค่ะ… มะลิแบ่งให้ทุกคนในค่ายแทนก็ได้"],["มะลิอัดคลิปเต้นใหม่ค่ะ ต้องมีผู้จัดการเต้นด้วย ไม่งั้นยอดวิวไม่ขึ้น!","เต้นผิดจังหวะทั้งเพลงเลยค่ะ~ แต่ยอดวิวขึ้นจริง ๆ!","มะลิเต้นคนเดียวค่ะ… ยอดวิวก็ไม่ได้แย่หรอก"],["คืนนี้วัดมีหนังกลางแปลงค่ะ~ มะลิเอาเสื่อไปจองที่แล้ว!","เสื่อผืนนี้ของเราสองคนค่ะ~ ห้ามใครมานั่ง","มะลิดูหนังจบคนเดียวค่ะ เรื่องเศร้าด้วย"]],"rin":[["ห้องสมุดมหาวิทยาลัยเปิดถึงสามทุ่มค่ะ ฉันมีหนังสือสถิติมวยปี 2530 จะให้ดู","หน้าแปดสิบสี่ค่ะ ดูสิ ตัวเลขนี้ไม่มีใครเคยวิเคราะห์เลย","ฉันยืมหนังสือกลับมาแล้วค่ะ อ่านคนเดียวก็ได้"],["คืนนี้ฉันจะลองทำต้มยำตามสูตรที่คำนวณไว้ค่ะ ต้องการคนชิม","เปรี้ยวหกสิบ เค็มยี่สิบ เผ็ดยี่สิบ …อร่อยไหมคะ ตอบเป็นตัวเลข","ต้มยำเหลือหนึ่งหม้อค่ะ ฉันจะเก็บเป็นข้อมูลไว้"],["ฉันเจอดาวหางในแอปค่ะ จะมองเห็นได้คืนนี้สามทุ่มสิบสองนาที","สามทุ่มสิบสองตรง… นั่นไงคะ! ข้อมูลถูกต้อง!","ดาวหางมาตรงเวลาค่ะ ฉันจดเวลาไว้ให้แล้ว"],["คาเฟ่บอร์ดเกมเปิดใหม่ค่ะ ฉันอยากรู้ว่าคุณเล่นเกมวางแผนเก่งแค่ไหน","คุณแพ้สามตาติดค่ะ …แต่ตาสุดท้ายเกือบชนะ ฉันจดไว้","ฉันเล่นกับเจ้าของร้านแทนค่ะ ชนะห้าตา"]],"ploy":[["พี่ได้ตั๋วรถไฟเที่ยวสุดท้ายไปกินข้าวต้มริมทาง ไปไหม","รถไฟโยกจนพี่หลับคาไหล่เธอเลย …ห้ามเล่าให้ใครฟัง","พี่นั่งรถไฟไปคนเดียว ข้าวต้มอร่อยดี"],["พ่อส่งเมล็ดกาแฟจากโคราชมา คืนนี้พี่จะคั่วเอง มาช่วยดม","หอมไหม พ่อคั่วแบบนี้ทุกเช้าตอนพี่เด็ก ๆ","กาแฟคั่วเสร็จแล้ว พี่เก็บไว้ให้ถุงหนึ่ง"],["พี่จะซ้อมวิ่งขึ้นเขาตอนกลางคืนดูสักครั้ง มาจับเวลาให้หน่อย","เร็วกว่าตอนกลางวันสามวินาที ไม่มีใครเห็นพี่เหนื่อย พี่เลยไม่ต้องฝืน","พี่จับเวลาเองแล้ว ไม่เป็นไร"],["ร้านส้มตำตรงหัวมุมเปิดคืนสุดท้าย ป้าจะย้ายกลับบ้าน ไปกินด้วยกันไหม","ป้าบอกว่าพี่มากินคนเดียวมาสามปี เพิ่งเห็นพี่พาคนมาครั้งแรก","พี่ไปบอกลาป้าคนเดียวแล้ว"]],"fah":[["น้ำตกหลังดอยน้ำเยอะสุดในรอบปี! ขี่มอไซค์ไปกัน!","เย็นจะตายไปเลย! แต่สวยใช่ไหม! ใช่ไหม!","น้ำตกก็สวยดี… คนเดียวก็สวย"],["ร้านไส้กรอกเจ้าใหม่มาเปิดแข่งกับสูตรยาย! ฟ้าต้องไปชิมให้รู้ดำรู้แดง!","สู้สูตรยายไม่ได้! รู้อยู่แล้ว! …แต่นายกินหมดเลยนะ","ไปชิมมาแล้ว! สู้ยายไม่ได้! ไม่ต้องห่วง!"],["ฟ้าจะไปล้างมอไซค์ยายคืนนี้ ต้องมีคนถือสายยาง!","นายฉีดน้ำใส่ฟ้า! …ได้! สงครามน้ำ!","ล้างเสร็จแล้ว ถือสายยางเองก็ได้"],["ฟ้าซ้อมเตะไม่เข้าเป้าทั้งวัน! มาถือเป้าให้หน่อย! คืนนี้!","เข้าแล้ว! เห็นไหม! เพราะนายถือเป้าให้ไง!","เตะเข้าแล้ว! ถือเป้าเองก็ได้! …ไม่ได้หรอก แต่ทำได้แล้ว!"]]};
const SPAT_V={"kati":["อีกแล้วเหรอ! หนูนับไม่ถูกแล้วนะว่ากี่รอบ!","หนูไม่อยากทะเลาะ… แต่วันนี้ก็ยังไม่ยอมอยู่ดีค่ะ","ผู้จัดการหัวเราะทำไมคะ! นี่หนูจริงจังนะ!"],"mali":["มะลิยิ้มให้ทุกรอบแล้วนะ! แต่รอบนี้ไม่ยิ้มแล้ว!","ทำไมมะลิต้องยอมทุกครั้งเลยคะ!","มะลิจะไปฟ้องแม่… ไม่สิ แม่ยังไม่รู้ว่ามะลิชกมวย"],"rin":["นี่เป็นการทะเลาะครั้งที่เท่าไรแล้ว ฉันมีตาราง","ข้อมูลของฉันถูก ส่วนอารมณ์ของฉัน… ยังไม่ได้วิเคราะห์ค่ะ","เถียงกันวนเป็นลูปค่ะ ต้องมีใครสักคนออกจากลูปก่อน"],"ploy":["พี่พูดดี ๆ แล้วนะ อย่าให้พี่ต้องพูดแบบกัปตัน","เรื่องนี้พี่ไม่ถอย ถึงจะเป็นเธอก็ตาม","…ทำไมพี่ต้องมาเถียงเรื่องแบบนี้ตอนอายุเท่านี้"],"fah":["ฟ้ายังไม่จบ! เรื่องเมื่อวานยังไม่จบ!","ถ้าฟ้าแพ้รอบนี้ รอบหน้าฟ้าต้องชนะ!","ไม่ต้องห้าม! ฟ้าเถียงเก่งกว่าต่อยอีก!"]};
const CLASH_OPEN=["เย็นวันศุกร์ แชทสองห้องเด้งขึ้นมาพร้อมกัน นัดเวลาเดียวกันเป๊ะ","คืนวันเสาร์ โทรศัพท์สั่นสองครั้งติดกัน สองชื่อ สองคำชวน เวลาเดียวกัน","หลังซ้อมเย็น คุณเจอกระดาษโน้ตสองแผ่นแปะอยู่บนประตูห้อง ลายมือไม่เหมือนกัน แต่เวลานัดตรงกัน","พักเที่ยง สองคนเดินมาหาคุณพร้อมกันจากคนละทาง แล้วพูดขึ้นมาพร้อมกัน","ฝนเพิ่งหยุด แชทสองห้องเด้งขึ้นมาห่างกันไม่ถึงวินาที"];
const SILLY=[{"open":"ตอนกินข้าวเย็น เหลือหมูปิ้งไม้สุดท้ายอยู่ไม้เดียว มือสองมือคว้าไปพร้อมกัน","say":{"kati":"หนูเห็นก่อนนะคะ! หนูนับไว้ตั้งแต่ไม้ที่สามแล้ว!","mali":"มะลิปิ้งเองนะคะ~ คนปิ้งต้องได้ไม้สุดท้ายสิ!","rin":"ฉันกินไปแค่สองไม้ค่ะ ค่าเฉลี่ยของทุกคนคือสามไม้ครึ่ง","ploy":"พี่ซ้อมหนักกว่าวันนี้ พี่ต้องการโปรตีนมากกว่า","fah":"ไม้สุดท้ายของฟ้า! ใครแตะเตะ!"},"silly":"หักครึ่ง แล้วกินส่วนตรงกลางเอง","silly_r":"ทั้งคู่มองคุณกินชิ้นกลางเงียบ ๆ แล้วหันมามองหน้ากัน ก่อนจะรุมตีแขนคุณพร้อมกัน"},{"open":"ห้องพักรวมร้อนอบอ้าว รีโมตแอร์ตัวเดียวถูกแย่งไปมาระหว่างเลข 25 กับ 27","say":{"kati":"27 ค่ะ! ปู่บอกว่าแอร์เย็นเกินทำให้ไม่สบาย!","mali":"25 ค่า ไชยาร้อนกว่านี้อีก มะลิอยากหนาวบ้าง!","rin":"อุณหภูมิที่เหมาะต่อการฟื้นตัวของกล้ามเนื้อคือ 26 ค่ะ ทั้งสองคนผิด","ploy":"พี่นอนได้ทุกอุณหภูมิ แต่ห้ามใครแตะรีโมตตอนพี่หลับ","fah":"18! เย็นเจี๊ยบไปเลย! ห่มผ้าเอา!"},"silly":"ปิดแอร์ แล้วเปิดพัดลมส่ายไปมาให้ทั้งคู่","silly_r":"พัดลมส่ายไปซ้ายทีขวาที ทั้งคู่นั่งรอลมด้วยหน้าบึ้งจนหลับคาโซฟาไปพร้อมกัน"},{"open":"ก่อนออกเดินทางไปเวทีต่างอำเภอ สองคนยืนจับประตูหน้ารถตู้ค่ายไว้คนละข้าง","say":{"kati":"หนูเมารถค่ะ! ต้องนั่งหน้า!","mali":"มะลิจะเปิดเพลงให้คนขับฟังค่ะ~ ต้องนั่งหน้าสิ!","rin":"ฉันต้องดูแผนที่ค่ะ จีพีเอสในรถคันนี้ผิดไปสามร้อยเมตรทุกครั้ง","ploy":"พี่อาวุโสสุด ที่หน้าเป็นของพี่","fah":"ฟ้าขายาว! นั่งหลังแล้วขาไม่มีที่วาง!"},"silly":"ขึ้นไปนั่งหน้าเอง แล้วให้ทั้งคู่นั่งหลังด้วยกัน","silly_r":"ตลอดทาง สองคนข้างหลังเตะเบาะคุณสลับกันจนถึงสนาม แต่ขากลับหลับซบไหล่กันมาทั้งคู่"},{"open":"ลูกหมาสีน้ำตาลตัวหนึ่งมานอนหน้าค่ายสามวันแล้ว สองคนกำลังเถียงกันว่าจะตั้งชื่อมันว่าอะไร","say":{"kati":"ชื่อ 'ข้าวเหนียว' ค่ะ! สีเหมือนข้าวเหนียวมะม่วงเลย!","mali":"ชื่อ 'ขนมครก' ค่า กลม ๆ อุ่น ๆ เหมือนกันเลย!","rin":"ชื่อ 'ตัวแปร' ค่ะ เพราะยังไม่รู้ว่ามันจะอยู่ถาวรไหม","ploy":"ชื่อ 'กัปตัน' มันมานอนเฝ้าประตูทุกคืน","fah":"ชื่อ 'ไส้กรอก'! …ฟ้ารู้ว่าตั้งให้แมวไปแล้ว แต่หมาก็ชื่อนี้ได้!"},"silly":"เรียกมันทั้งสองชื่อ แล้วดูว่ามันหันมาชื่อไหน","silly_r":"ลูกหมาเดินผ่านทั้งคู่ไปนอนบนเท้าคุณ ทั้งคู่ตกลงกันว่าจะเรียกมันว่า 'ผู้จัดการน้อย'"},{"open":"บนรถตู้ขากลับจากเวที สองคนแย่งกันต่อมือถือเข้าลำโพงรถ","say":{"kati":"เพลงลูกทุ่งค่ะ! ปู่เปิดเพลงนี้ในรถทุกครั้งที่ชนะ!","mali":"เพลงเต้นค่ะ~ ชนะแล้วต้องเต้น! ห้ามเพลงเศร้า!","rin":"ฉันทำเพลย์ลิสต์ตามจังหวะการเต้นของหัวใจหลังไฟต์ไว้แล้วค่ะ เรียงจากเร็วไปช้า","ploy":"เพลงเก่าที่พ่อชอบ พี่ไม่ฟังเพลงที่แต่งหลังปี 2540","fah":"ร็อก! ดัง ๆ! เปิดกระจกด้วย!"},"silly":"ปิดเพลง แล้วชวนทุกคนร้องเพลงชาติค่ายที่ไม่มีใครเคยแต่ง","silly_r":"เนื้อเพลงที่แต่งสด ๆ มีแต่คำว่า 'ศิริชัย' กับ 'หมูกระทะ' แต่ทุกคนร้องจนเสียงแหบถึงค่าย"},{"open":"เช้าวันอาทิตย์ คุณยืนทอดไข่ดาวอยู่หน้าเตา สองคนยืนเถียงกันอยู่ข้างหลัง","say":{"kati":"ไข่แดงต้องเยิ้มค่ะ! จิ้มแล้วไหลลงข้าวถึงจะอร่อย!","mali":"ขอบกรอบ ๆ ค่า กรอบจนเป็นลูกไม้!","rin":"สุกทั้งฟองค่ะ ไข่ดิบมีความเสี่ยงซัลโมเนลลา 0.03 เปอร์เซ็นต์","ploy":"ไข่ดาวสองฟอง ไม่ต้องสนว่าสุกแค่ไหน พี่หิว","fah":"ไข่เจียว! ทำไมต้องไข่ดาว!"},"silly":"ทอดไข่ฟองเดียวใหญ่ ๆ ครึ่งเยิ้มครึ่งสุก แล้วให้แบ่งกันเอง","silly_r":"ไข่ฟองนั้นหน้าตาประหลาดที่สุดในโลก แต่ทั้งคู่แบ่งกันกินจนเกลี้ยงแล้วขออีกฟอง"}];
const SILLY_WIN={"kati":"เห็นไหมคะ! หนูถูก!","mali":"เย้~ ผู้จัดการเข้าข้างมะลิ!","rin":"ข้อมูลยืนยันค่ะ","ploy":"ขอบใจ ไว้พี่เลี้ยงข้าว","fah":"ฮ่า! ชนะ!"};const SILLY_LOSE={"kati":"ไม่ยุติธรรม! …แต่ก็ได้ค่ะ","mali":"งอนห้านาทีนะคะ แค่ห้านาที","rin":"ฉันจะบันทึกคำคัดค้านไว้ค่ะ","ploy":"ครั้งนี้พี่ยอม ครั้งหน้าไม่ยอมนะ","fah":"จำไว้เลย! รอบหน้าฟ้าเอาคืน!"};const SILLY_NOTE="เรื่องงี่เง่าแบบนี้ ทะเลาะกันได้ทั้งปี · ไม่มีใครเสียความสนิท";
const lvRoll=(G,salt)=>mulberry32(((G.seed||1)*7+absWeek(G)*131+salt)>>>0)();
const lvPresent=G=>partners(G).filter(k=>!isAway(G,k));
/* one spat pair: the two who are not both very close to you — the lowest pair first */
const spatPair=G=>{const P=lvPresent(G);let best=null,inner=null;const need=(a,b)=>pairSt(G,a,b)<3&&pairF(G,a,b)<PT_FIGHTS?0:1;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],ta=bondTot(G.F[a]),tb=bondTot(G.F[b]);if(ta>=100&&tb>=100&&need(a,b))continue;const both=inHm(G,a)&&inHm(G,b),c={a,b,s:ta+tb,n:need(a,b),inner:both};
    const better=(x,y)=>!y||x.n<y.n||(x.n===y.n&&x.s<y.s);if(both){if(better(c,inner))inner=c;}else if(better(c,best))best=c;}return best||inner;}; /* v1.91.4: pairs not on the same team argue first, the ones still short of fights before the rest; team members only when nobody else is left */
const sideOpts=(a,b,G)=>[{t:`เข้าข้าง${G.F[a].name}`,fx:G2=>{add(G2,a,"bond",3);add(G2,b,"bond",-5);addU(G2,a,b,4);},then:[{n:a,f:"happy",l:"casual",t:SIDE_WIN[a],with:b},{n:b,f:"sad",l:"casual",t:SIDE_LOSE[b],with:a}]},
  {t:`เข้าข้าง${G.F[b].name}`,fx:G2=>{add(G2,b,"bond",3);add(G2,a,"bond",-5);addU(G2,a,b,4);},then:[{n:b,f:"happy",l:"casual",t:SIDE_WIN[b],with:a},{n:a,f:"sad",l:"casual",t:SIDE_LOSE[a],with:b}]},
  {t:"รักทั้งสองคนนั่นแหละ เลิกทะเลาะกันได้แล้ว",fx:G2=>{add(G2,a,"bond",-2);add(G2,b,"bond",-2);addU(G2,a,b,12);},then:[...[a,b].map(k=>{const t=spatLove(G,k);return t?{n:k,f:"pout",l:"casual",t,with:k===a?b:a}:null;}).filter(Boolean),{n:"nar",t:"ทั้งคู่หยุดเถียง แต่ไม่มีใครพอใจคุณเลยสักคน"}]}];
function spatSteps(G){const p=spatPair(G);if(!p)return [];const {a,b}=p,k=pairKey(a,b);G.spatDone=G.spatDone||{};const first=!G.spatDone[k];addF(G,a,b);G.spatDone[k]=(G.spatDone[k]||0)+1;G.spatAbs=absWeek(G);
  const lines=first&&pairOf(a,b)?pairOf(a,b).spat.map(([n,f,t])=>({n,f,l:"casual",t,with:n===a?b:a})):(()=>{const r=(G.spatDone[k]-2)%(1+(SPAT_V[a]||[]).length),t=x=>r&&SPAT_V[x]&&SPAT_V[x][r-1]?SPAT_V[x][r-1]:SPAT_AGAIN[x];return [{n:a,f:"angry",l:"casual",t:t(a),with:b},{n:b,f:"angry",l:"casual",t:t(b),with:a}];})(); /* v1.91.4: repeat spats rotate through 4 lines each */
  return [{n:"nar",bg:"camp",t:`เสียงเถียงกันดังมาจากหลังค่าย ${G.F[a].name}กับ${G.F[b].name}หันมาเห็นคุณพอดี`},...lines,{choice:sideOpts(a,b,G)},{n:"nar",t:"เข้าข้างคนไหน คนนั้นความสนิท +3 อีกคน −5 · บอกรักทั้งคู่ −2 ทั้งคู่ แต่ทั้งคู่เข้าใจกันมากขึ้น"}];}
function clashSteps(G){const Q=outPairs(G),[a,b]=Q[Math.floor(lvRoll(G,9)*Q.length)]||[];if(!a)return [];G.clashAbs=absWeek(G);
  /* v1.91.4: each girl's invitation rotates through 5 versions, the opening line through 5 */G.clashV=G.clashV||{};const V={};for(const x of [a,b]){const r=(G.clashV[x]||0)%5;G.clashV[x]=(G.clashV[x]||0)+1;V[x]=r&&CLASH_V[x]?CLASH_V[x][(r-1)%CLASH_V[x].length]:[CLASH_ASK[x],CLASH_YES[x],CLASH_NO[x]]; /* v1.91.336: Pailin, Baiyok, Lada and the regional four only have one invitation each */}
  const op=CLASH_OPEN[(G.clashN=(G.clashN||0)+1)%CLASH_OPEN.length];
  const go=(x,y)=>({t:`ไปกับ${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",3);add(G2,y,"bond",-5);addU(G2,x,y,2);},then:[{n:x,f:"happy",l:"casual",t:V[x][1]},{n:"nar",t:`ข้อความจาก${G.F[y].name}: "${V[y][2]}"`}]});
  return [{n:"nar",bg:"night",t:op},{n:a,f:"happy",l:"casual",t:V[a][0]},{n:b,f:"happy",l:"casual",t:V[b][0]},
    {choice:[go(a,b),go(b,a),{t:"ขอโทษทั้งคู่ คืนนี้ไม่ไปไหน",fx:G2=>{add(G2,a,"bond",-1);add(G2,b,"bond",-1);addU(G2,a,b,5);},then:[{n:"nar",t:"คุณนั่งดูเพดานอยู่คนเดียวทั้งคืน ไม่มีใครได้อะไรเลย"}]}]},
    {n:"nar",t:"นัดชนกัน: คนที่ได้ไป ความสนิท +3 · อีกคน −5"}];}
const lvBusyWeek=G=>G.lvEvAbs===absWeek(G);
EVENTS.push(
 {id:"lv_clash",look:"casual",bg:"night",when:G=>outPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.clashAbs??-99)>=3&&lvRoll(G,3)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return clashSteps(G);}},{fx:G=>{delete G.seen.lv_clash;}}]},
 {id:"lv_spat",look:"casual",bg:"camp",when:G=>lvPresent(G).length>=2&&!lvBusyWeek(G)&&absWeek(G)-(G.spatAbs??-99)>=4&&!!spatPair(G)&&!spatPair(G).inner&&lvRoll(G,5)<.2,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return spatSteps(G);}},{fx:G=>{delete G.seen.lv_spat;}}]},
 {id:"lv_care",look:"casual",bg:"camp",pri:18,when:G=>careCand(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.careAbs??-99)>=12&&lvRoll(G,43)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return careSteps(G);}},{fx:G=>{delete G.seen.lv_care;}}]},
 {id:"lv_silly",look:"casual",bg:"camp",pri:15,when:G=>sillyPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.sillyAbs??-99)>=6&&lvRoll(G,37)<.15,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return sillySteps(G);}},{fx:G=>{delete G.seen.lv_silly;}}]},
 {id:"lv_pt",look:"casual",bg:"camp",pri:20,when:G=>ptPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.ptAbs??-99)>=3,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return ptSteps(G);}},{fx:G=>{delete G.seen.lv_pt;}}]},
 {id:"lv_ms",look:"casual",bg:"camp",pri:22,when:G=>(G.season||1)>=2&&!!monoOf(G)&&!!MONO_STORY[monoOf(G)]&&((G.msN||{})[monoOf(G)]||0)<MONO_STORY[monoOf(G)].length&&monoWk(G)>=13&&absWeek(G)-(G.msAbs??-99)>=10&&!lvBusyWeek(G)&&!isAway(G,monoOf(G)),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return msSteps(G);}},{fx:G=>{delete G.seen.lv_ms;}}]},
 {id:"lv_hjoin",look:"casual",bg:"food",pri:60,when:G=>!!hmJoinable(G)&&!lvBusyWeek(G),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return hmJoinSteps(G);}},{fx:G=>{delete G.seen.lv_hjoin;}}]});
// warn before a second "yes"
const cheatWarn=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{n:"nar",t:"⚠ คุณมีคนรักอยู่แล้ว ถ้าตอบรับจะกลายเป็นคบซ้อน… เรื่องแบบนี้ปิดไม่มิดไปตลอดหรอกนะ"}]:[];
const yesTxt=(G,id,t)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?t+" (คบซ้อน)":t;
const rgLovN=G=>(G&&G.region&&G.region.lov?Object.keys(G.region.lov).length:0)+(typeof xlLovN==="function"?xlLovN(G):0); /* v1.91.122: Baiyok / Pailin count too */ /* v1.91.28: a regional champion you are seeing counts as someone else */
const lovSolo=G=>partners(G).length===1&&!rgLovN(G);
const topLock=(G,id)=>isPartner(G,id)&&partners(G).length+rgLovN(G)>1; /* the top heart scene and the Lv.27/30 chats wait while you see more than one person (harem too) */ /* the lover bonus only holds while you see one person */
// v1.30: lovers get their own dates/scenes; Ploy & Fah make a promise instead (romance with them waits for season 2)
const RIVAL_LOVE=["ploy","fah"];
const LOVER_DATES={"kati": [[{"n": "nar", "t": "เช้าวันอาทิตย์ กะทิพาคุณไปวัดท้ายหมู่บ้าน ถือพวงมาลัยกับขนมเปี๊ยะที่ปู่ชอบ", "bg": "camp"}, {"n": "kati", "t": "ปู่คะ นี่คือคนที่หนูเล่าให้ฟังบ่อย ๆ ค่ะ …วันนี้มาแบบแฟนแล้วนะคะ", "f": "happy", "l": "casual"}, {"n": "kati", "t": "ปู่คงหัวเราะอยู่แน่ ๆ ปู่ชอบแซวว่าหนูจะไม่มีแฟนเพราะเตะแรงเกิน", "f": "flustered", "l": "casual"}, {"choice": [{"t": "ฉันจะดูแลหลานปู่อย่างดี", "sc": 3, "then": [{"n": "kati", "t": "…พูดกับปู่จริงจังเลยนะคะ ปู่ได้ยินแล้ว ห้ามผิดสัญญา", "f": "flustered", "l": "casual"}]}, {"t": "เตะแรงก็ดีแล้ว ปลอดภัยดี", "sc": 2, "then": [{"n": "kati", "t": "ฮ่า ๆ ปู่ต้องชอบคุณแน่เลยค่ะ", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "สี่ทุ่ม ไฟยิมยังเปิดอยู่ดวงเดียว กะทิซ้อมเตะกระสอบอยู่คนเดียว", "bg": "gym"}, {"n": "kati", "t": "ผู้จัดการ… เอ๊ย ที่รัก… ยังไม่ชินเลยค่ะ เรียกแบบไหนดี", "f": "flustered", "l": "casual", "bg": "casual"}, {"choice": [{"t": "เรียกแบบที่เธอสบายใจ", "sc": 3, "then": [{"n": "kati", "t": "งั้นในยิมเรียกผู้จัดการ นอกยิมเรียกที่รักนะคะ แยกงานแยกใจ", "f": "happy", "l": "casual"}]}, {"t": "ที่รักก็ดีนะ", "sc": 2, "then": [{"n": "kati", "t": "…อย่าพูดดังสิคะ! มะลิยังไม่นอน!", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "เสียงหัวเราะคิกคักดังมาจากหน้าต่างห้องนอนมะลิ"}]}]}], [{"n": "nar", "t": "กะทิพาคุณไปเวทีมวยเก่าข้างตลาด เวทีที่ปู่ชัยเคยชกเมื่อสี่สิบปีก่อน ตอนนี้ร้างแล้ว", "bg": "ring"}, {"n": "kati", "t": "ปู่เล่าว่าที่นี่คือที่ที่ปู่ขอย่าแต่งงาน ต่อหน้าคนดูทั้งสนามเลยค่ะ", "f": "happy", "l": "casual"}, {"n": "kati", "t": "…หนูไม่ได้หมายความว่าอะไรนะคะ! แค่เล่าเฉย ๆ!", "f": "flustered", "l": "casual"}, {"choice": [{"t": "งั้นวันหนึ่งเรามาที่นี่ด้วยกันอีกนะ", "sc": 3, "then": [{"n": "kati", "t": "…ค่ะ สัญญานะ หนูจะจำวันนี้ไว้", "f": "flustered", "l": "casual"}]}, {"t": "ปู่ใจกล้ามากเลยนะ", "sc": 2, "then": [{"n": "kati", "t": "ใช่ค่ะ ย่าเล่าว่าตอนนั้นอายจนอยากมุดเวทีหนี ฮ่า ๆ", "f": "happy", "l": "casual"}]}]}]], "mali": [[{"n": "nar", "t": "มะลิยื่นโทรศัพท์มาให้ หน้าจอเป็นวิดีโอคอลจากไชยา มีผู้หญิงยิ้มกว้าง ข้างหลังเป็นทะเล", "bg": "camp"}, {"n": "mali", "t": "แม่คะ นี่… แฟนมะลิค่ะ! แล้วข้างหลังแม่คือทองคำค่ะ ทักทายสิ", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "แม่ของมะลิพูดภาษาใต้รัวจนจับใจความได้แค่คำว่า 'กินข้าวแล้วม้าย'"}, {"choice": [{"t": "กินแล้ว! ขอบคุณที่เลี้ยงมะลิมาดีขนาดนี้", "sc": 3, "then": [{"n": "mali", "t": "แม่ร้องไห้แล้วค่ะ! แม่บอกว่าปีใหม่ต้องมาบ้านให้ได้", "f": "happy", "l": "casual"}]}, {"t": "โบกมือให้ทองคำ", "sc": 2, "then": [{"n": "mali", "t": "ทองคำส่ายหาง! เขาชอบคุณแล้วค่ะ ผ่านด่านแรก!", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "มะลิจองห้องคาราโอเกะห้องใหญ่ที่สุดตามที่เคยพูดไว้ แต่มากันแค่สองคน", "bg": "night"}, {"n": "mali", "t": "เพลงคู่นะคะ! ห้ามหนีเสียงสูง!", "f": "happy", "l": "casual"}, {"choice": [{"t": "ร้องเต็มเสียงไปเลย", "sc": 3, "then": [{"n": "nar", "t": "ทั้งคู่ร้องลูกทุ่งจนพนักงานมาเคาะประตูขอให้เบาลงสามรอบ"}, {"n": "mali", "t": "นี่คือคืนที่ดีที่สุดในชีวิตมะลิเลยค่ะ!", "f": "happy", "l": "casual"}]}, {"t": "ขอนั่งฟังเธอร้องดีกว่า", "sc": 2, "then": [{"n": "mali", "t": "งั้นเพลงนี้มะลิร้องให้คนเดียวนะคะ …ตั้งใจฟังด้วย", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "มะลิพาคุณมาร้านขนมครกเล็ก ๆ หลังตลาด ร้านแบบที่เธอบอกว่าจะเปิดเองสักวัน", "bg": "food"}, {"n": "mali", "t": "มะลิคิดชื่อร้านใหม่แล้วค่ะ จาก 'ขนมครกแชมป์' อยากเปลี่ยนเป็น 'ขนมครกของเรา'", "f": "happy", "l": "casual"}, {"n": "mali", "t": "…เราในที่นี้ หมายถึงคุณกับมะลินะคะ ถ้าคุณไม่ว่าอะไร", "f": "flustered", "l": "casual"}, {"choice": [{"t": "ฉันจะเป็นคนล้างครกเอง", "sc": 3, "then": [{"n": "mali", "t": "ตกลงค่ะ! สัญญาแล้วนะ ล้างครกตลอดชีวิตเลย!", "f": "happy", "l": "casual"}]}, {"t": "ชื่อเดิมก็ดีนะ", "sc": 2, "then": [{"n": "mali", "t": "งั้น 'ขนมครกแชมป์ของเรา' รวมสองชื่อเลย~", "f": "happy", "l": "casual"}]}]}]], "rin": [[{"n": "nar", "t": "รินส่งไฟล์ตารางมาให้ล่วงหน้าสามวัน หัวข้อ 'เดตครั้งที่ 1 (ทางการ)' ละเอียดถึงระดับนาที", "bg": "cafe"}, {"n": "rin", "t": "14:00 ดื่มชา 14:20 คุยเรื่องทั่วไป 14:35 จับมือ (ถ้าเหมาะสม) …ฉันเผื่อเวลาไว้สิบนาที", "f": "flustered", "l": "casual"}, {"choice": [{"t": "ตอนนี้กี่โมงแล้วนะ", "sc": 3, "then": [{"n": "rin", "t": "…14:35 พอดีค่ะ", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "รินวางมือบนโต๊ะ ตรงเวลาเป๊ะ"}]}, {"t": "ทิ้งตารางสักวันไหม", "sc": 2, "then": [{"n": "rin", "t": "ไม่มีตาราง… ก็ได้ค่ะ ฉันจะลอง ถ้าใจเต้นเกินกำหนด ถือเป็นความผิดคุณนะคะ", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "รินมาซ้อมเช้าด้วยแว่นกรอบกลม ทั้งค่ายเงียบไปห้าวินาที", "bg": "camp"}, {"n": "rin", "t": "…ไม่ต้องมองขนาดนั้นค่ะ ฉันแค่เลือกตามข้อมูลที่เคยเก็บไว้ ว่ามีคนหนึ่งชอบกรอบกลม", "f": "flustered", "l": "casual"}, {"choice": [{"t": "เหมาะกับเธอที่สุด", "sc": 3, "then": [{"n": "rin", "t": "บันทึกแล้วค่ะ ความพึงพอใจ 100% …ของฉันเองด้วย", "f": "happy", "l": "casual"}]}, {"t": "ใครชอบกรอบกลมนะ", "sc": 2, "then": [{"n": "rin", "t": "…อย่าทำเป็นจำไม่ได้ค่ะ ข้อมูลชุดนี้มาจากคุณ", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "คืนวันศุกร์ รินนั่งหน้าคอมในห้องวิเคราะห์ วาดกราฟอะไรบางอย่างอยู่", "bg": "night"}, {"n": "rin", "t": "นี่คือกราฟความสุขของฉันตั้งแต่ย้ายมาศิริชัยค่ะ แกนตั้งคือความสุข แกนนอนคือสัปดาห์", "f": "happy", "l": "casual"}, {"n": "rin", "t": "จุดที่กราฟพุ่งที่สุด… คือสัปดาห์ที่คุณตอบรับฉัน ข้อมูลไม่โกหกค่ะ", "f": "flustered", "l": "casual"}, {"choice": [{"t": "งั้นเราทำให้มันพุ่งต่อไปเรื่อย ๆ", "sc": 3, "then": [{"n": "rin", "t": "เป็นเป้าหมายที่ดีค่ะ ฉันจะติดตามผลทุกสัปดาห์", "f": "happy", "l": "casual"}]}, {"t": "กราฟสวยมาก", "sc": 2, "then": [{"n": "rin", "t": "…คุณชมกราฟหรือชมฉันคะ ช่วยระบุให้ชัดเจนด้วย", "f": "flustered", "l": "casual"}]}]}]]};
const LOVER_WK=[1,4,8];
const PROMISE_EVENTS={"ploy": [{"n": "ploy", "t": "เราอยู่คนละค่าย และฉันจะไม่ออมมือบนเวทีเด็ดขาด", "f": "flustered", "l": "casual"}, {"n": "ploy", "t": "ฉันรู้ว่ารู้สึกอะไรกับคุณ …แต่ถ้าพูดออกไปตอนนี้ ทุกหมัดที่ฉันชกกับกะทิจะไม่บริสุทธิ์อีกต่อไป", "f": "sad", "l": "casual"}, {"n": "ploy", "t": "ถ้าวันหนึ่งฉันไม่ได้ใส่เสื้อพยัคฆ์ทองแล้ว… ถามฉันอีกครั้งนะคะ", "f": "flustered", "l": "casual"}, {"choice": [{"t": "ฉันจะรอวันนั้น", "sc": 3, "then": [{"n": "ploy", "t": "…ค่ะ งั้นฉันจะชกให้สุดใจ จะได้ไม่มีอะไรค้างคาตอนวันนั้นมาถึง", "f": "happy", "l": "casual"}]}, {"t": "บนเวทีก็ชกให้เต็มที่นะ", "sc": 2, "then": [{"n": "ploy", "t": "แน่นอนค่ะ นั่นคือวิธีเดียวที่ฉันจะให้เกียรติคุณได้ตอนนี้", "f": "happy", "l": "casual"}]}]}], "fah": [{"n": "fah", "t": "ฟังนะ ฟ้าพูดครั้งเดียว ถ้าหัวเราะจะต่อยจริง", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "…ฟ้าชอบนาย แต่ห้ามตอบ! ตอนนี้ห้ามตอบเด็ดขาด!", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "ฟ้ายังอยู่พยัคฆ์ทอง นายยังเป็นผู้จัดการค่ายศัตรู ห้ามพูดเรื่องนี้จนกว่าฟ้าจะชนะพลอยได้ก่อน! …แล้วค่อยว่ากัน", "f": "pout", "l": "casual"}, {"choice": [{"t": "ตกลง ฉันจะรอ", "sc": 3, "then": [{"n": "fah", "t": "…เออ! ห้ามลืมนะ ฟ้าจะจดไว้ในสมุดด้วย!", "f": "flustered", "l": "casual"}]}, {"t": "งั้นรีบชนะพลอยให้ได้", "sc": 2, "then": [{"n": "fah", "t": "แน่นอน!! นายนี่รู้ใจฟ้าที่สุดเลย …อ๊ะ ไม่ได้พูดนะ!", "f": "happy", "l": "casual"}]}]}]};
const LOVER_FINAL={"kati": [{"n": "nar", "t": "ห้องแต่งตัวก่อนรอบชิง กะทินั่งพันมือเงียบ ๆ มือขวาสั่นเล็กน้อย"}, {"n": "kati", "t": "ผู้จัดการคะ ช่วยพันมือขวาให้หนูหน่อยได้ไหมคะ วันนี้หนูอยากให้เป็นคุณ", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "คุณพันผ้าทีละรอบ เสียงเชียร์จากข้างนอกดังลอดผนังเข้ามา"}, {"n": "kati", "t": "มือไม่สั่นแล้วค่ะ …ปู่อยู่ในใจข้างหนึ่ง คุณอยู่อีกข้าง หนูไม่กลัวแล้ว", "f": "happy", "l": "casual", "bg": "fight"}], "mali": [{"n": "nar", "t": "มะลิกระโดดเชือกอยู่หน้าห้องแต่งตัว ฮัมเพลงลูกทุ่งเบา ๆ แก้ตื่นเต้น"}, {"n": "mali", "t": "ผู้จัดการ~ ขอกอดหนึ่งทีได้ไหมคะ กอดเติมพลัง แค่สามวินาที", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "สามวินาทีกลายเป็นสิบวินาที จนครูแดงกระแอมเสียงดัง"}, {"n": "mali", "t": "เติมเต็มแล้วค่ะ! ฟ้า มะลิมาแล้ว!", "f": "happy", "l": "casual", "bg": "fight"}], "rin": [{"n": "nar", "t": "ก่อนรอบชิง รินยื่นกระดาษพับเล็ก ๆ ให้คุณ แทนแฟ้มหนาเหมือนทุกครั้ง"}, {"n": "rin", "t": "แผนการชกอยู่ในแฟ้มที่ให้ครูแดงไปแล้วค่ะ อันนี้… ไม่ใช่แผน", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "ในกระดาษเขียนด้วยลายมือเรียบร้อยว่า \"ไม่ว่าผลจะออกมายังไง ฉันจะยืนอยู่มุมเดียวกับคุณ\""}, {"n": "rin", "t": "อ่านแล้วเก็บเลยนะคะ ห้ามอ่านออกเสียง", "f": "flustered", "l": "casual"}]};
const LOVER_END={"kati": [{"n": "kati", "t": "…แล้วปีหน้า หนูอยากพาคุณไปเวทีเก่าของปู่อีกครั้ง ไปเป็นคนสองคนที่ปู่ไม่ต้องห่วงแล้ว", "f": "flustered", "l": "casual"}], "mali": [{"n": "mali", "t": "แม่บอกว่าบ้านเรามีที่นอนเพิ่มอีกหนึ่งที่แล้วนะคะ ปีใหม่ไปด้วยกันนะ~", "f": "flustered", "l": "casual"}], "rin": [{"n": "rin", "t": "ฉันแก้ชื่อแฟ้มแล้วค่ะ จาก 'แผนสามปี ค่ายศิริชัย' เป็น 'แผนสามปี ของเรา'", "f": "flustered", "l": "casual"}]};
const PROMISE_END={"ploy": [{"n": "nar", "t": "ก่อนแยกกัน พลอยแกะผ้าพันมือออกช้า ๆ แล้ววางไว้ในมือคุณ"}, {"n": "ploy", "t": "เก็บไว้ให้ฉันนะคะ วันที่ฉันไม่ได้ใส่เสื้อพยัคฆ์ทองแล้ว ฉันจะมาขอคืน พร้อมคำตอบ", "f": "flustered", "l": "casual"}], "fah": [{"n": "fah", "t": "สมุดฟ้ายังเปิดหน้านั้นค้างไว้อยู่นะ อย่าคิดว่าฟ้าลืม!", "f": "pout", "l": "casual"}]};
// choices inside these scenes: {t,sc,then} → {t,fx,then} (sc only adds to the date score)
function lvSteps(arr,D,G,id,promise){return arr.map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(D)D.score+=o.sc;if(promise){if(G2.mono&&G2.mono.id!==id)delete G2.mono;G2.promise=G2.promise||{};G2.promise[id]=G2.week;add(G2,id,"trust",3);}},then:o.then}))}:x);}
const LOVE_AGAIN={kati:"ผู้จัดการคะ… เรื่องวันนั้นหนูไม่ได้ลืมนะคะ หนูไม่ได้รอคำตอบใหม่หรอกค่ะ …จริง ๆ ก็รออยู่นิดหนึ่ง",
  mali:"เรื่องที่มะลิเคยพูดวันนั้น… มะลิยังคิดเหมือนเดิมนะคะ แค่ไม่กล้าพูดซ้ำ",
  rin:"ฉันทบทวนคำตอบของคุณวันนั้นแล้วค่ะ ข้อสรุปของฉันไม่เปลี่ยน แต่ฉันจะไม่ถามซ้ำ เว้นแต่คุณจะพูดเอง",
  ploy:"วันนั้นคุณตอบฉันตรง ๆ ฉันเคารพคำตอบนั้นค่ะ …แต่ความรู้สึกของฉันยังอยู่ที่เดิม",
  fah:"เรื่องวันนั้นน่ะ ลืมไปซะ! …ถ้าลืมไม่ได้ก็ไม่เป็นไร ฟ้าเองก็ยังไม่ลืมเหมือนกัน"};
const LOVE_NO={kati:"…อื้อ หนูเข้าใจค่ะ ขอบคุณที่ตอบตรง ๆ นะคะ พรุ่งนี้หนูก็ยังเป็นนักมวยของคุณเหมือนเดิม",mali:"ไม่เป็นไรค่ะ! หนูยังอยู่ค่ายนี้ ยังเป็นทีมเดียวกันเหมือนเดิมนะคะ",
  rin:"เข้าใจค่ะ ข้อมูลใหม่ก็ต้องปรับโมเดลใหม่ ไม่เป็นไรเลย",ploy:"เข้าใจแล้ว เจอกันบนเวทีนะ",fah:"ห้ะ! …ก็ได้ ๆ แต่บนเวทีฟ้าจะไม่ออมมือนะ!"};
/* v1.91.475 (Man): the friendship route's big moment — at closeness 75 + trust 40 she asks for a promise to walk the road together, instead of confessing.
   Both answers keep the promise; it lights 🤝 on her ladder, trust +5, morale +10. */
const PACT_EVENTS={
 kati:[{n:"nar",t:"บนหลังคาค่ายตอนสี่ทุ่ม มองเห็นไฟเมืองเชียงใหม่กับดอยสุเทพ กะทิกอดเข่านั่งลงข้างคุณ"},
  {n:"kati",f:"sad",t:"ผู้จัดการคะ หนูซ้อมทุกคืนเพราะกลัวว่าถ้าหยุด ทุกอย่างจะหายไปอีก ค่าย คน… เหมือนคืนนั้น"},
  {n:"kati",f:"happy",t:"แต่คุณกลับมา หน้าร้อนนั้นคุณพาหนูตกคูน้ำแล้วก็กลับกรุงเทพฯ ไป ส่วนครั้งนี้คุณกลับมาแล้วไม่ไปไหนเลย"},
  {n:"kati",f:"flustered",t:"หนูขอสัญญาข้อหนึ่งได้ไหมคะ หนูจะชกให้สุดทุกไฟต์ แล้วคุณอยู่ที่นี่ด้วยกันนะคะ ไปถึงฝั่งด้วยกัน"}],
 mali:[{n:"nar",t:"มะลิซ่อนอะไรบางอย่างไว้ข้างหลัง เป็นมาลัยข้อมือดอกมะลิ ร้อยแน่นจนกลิ่นหอมไปทั้งระเบียง"},
  {n:"mali",f:"happy",t:"มะลิร้อยเองค่ะ ร้อยมาตั้งแต่ห้าขวบ แต่อันนี้ร้อยช้าที่สุดในชีวิตเลย~"},
  {n:"mali",f:"flustered",t:"แม่สอนว่ามาลัยข้อมือ ให้คนที่อยากให้อยู่ข้างกันไปนาน ๆ หนูไม่ได้มีพี่ชายพี่สาว มีแต่น้อง… หนูอยากให้คุณเป็นครอบครัวอีกคนของหนูค่ะ"}],
 rin:[{n:"nar",t:"รินยื่นแท็บเล็ตให้คุณดู เป็นตารางวิเคราะห์ทุกคนในค่าย มีช่องว่างอยู่ช่องเดียว"},
  {n:"rin",f:"happy",t:"ช่องนั้นของคุณค่ะ ฉันไม่ได้ลืมกรอก คุณไม่ใช่ตัวแปร คุณเป็นค่าคงที่"},
  {n:"rin",f:"flustered",t:"ผลไฟต์ออกมายังไง คุณก็ยังอยู่ตรงนั้น คนที่ฉันไว้ใจได้เต็มร้อยในชีวิตนับนิ้วได้ไม่ครบมือ ฉันอยากให้คุณรู้ว่าคุณเป็นหนึ่งในนั้น"},
  {n:"rin",f:"happy",t:"ขอสัญญาไว้หนึ่งข้อค่ะ ไม่ว่าจะเกิดอะไรขึ้น เราจะบอกความจริงกันเสมอ"}],
 ploy:[{n:"nar",t:"พลอยมายืนรอคุณหน้าสนามมวยตอนดึก ถือน้ำมาสองขวด"},
  {n:"ploy",f:"pout",t:"คนในวงการเรียกฉันว่าอัจฉริยะ ฟังแล้วเหมือนที่ผ่านมาไม่ต้องพยายามอะไรเลย"},
  {n:"ploy",f:"happy",t:"คุณเป็นคนที่มองเห็นตีห้าของฉัน ทั้งที่เราอยู่คนละค่าย"},
  {n:"ploy",f:"flustered",t:"สัญญากันสองข้อ ไม่ว่าวันไหนเราจะยืนคนละมุมเวที เราจะไม่เกลียดกัน และจะไม่ออมมือให้กัน"}],
 _ploy:[{n:"nar",t:"ตีห้า พลอยวางกระติกชาอู่หลงของแม่ไว้ข้างคุณที่ขอบแปลงผัก แล้วนั่งลงโดยไม่ถาม"},
  {n:"ploy",f:"happy",t:"เด็ก ๆ ชอบพูดว่าพี่ซ้อมหนักได้เพราะเป็นอัจฉริยะ พี่ไม่เคยเถียง"},
  {n:"ploy",f:"flustered",t:"แต่คุณเห็นทุกเช้าที่พี่ลุกตอนตีสี่ห้าสิบห้า …แค่มีคนเห็น พี่ก็ไม่ต้องแบกอยู่คนเดียวแล้ว"},
  {n:"ploy",f:"happy",t:"สัญญากันนะ วันไหนใครแบกหนักเกิน อีกคนต้องบอก ไม่ต้องรอให้ล้มก่อน"}],
 fah:[{n:"nar",t:"ฟ้าดึงคุณออกมาหลังค่าย ท่าทางเหมือนจะมีเรื่องใหญ่"},
  {n:"fah",f:"angry",t:"ฟังนะ ฟ้าพูดครั้งเดียว อย่าทำหน้าแบบนั้น"},
  {n:"fah",f:"flustered",t:"ยายบอกว่า เพื่อนแท้คือคนที่โทรไปตอนตีสองแล้วยังรับสาย"},
  {n:"fah",f:"happy",t:"นายรับสายฟ้าทุกครั้ง ฟ้าเลยตัดสินใจแล้ว นายเป็นเพื่อนตายของฟ้า ห้ามค้าน!"}]};
const PACT_CH={
 kati:[["สัญญา เราจะไปถึงเข็มขัดด้วยกัน","งั้นเกี่ยวก้อยกันค่ะ! …หนูไม่ได้เด็กนะคะ อันนี้คือพิธีการ"],["ค่ายนี้คือบ้าน ฉันไม่ไปไหนหรอก","บ้านเหรอคะ …อื้อ หนูชอบคำนี้จัง"]],
 mali:[["ยื่นข้อมือให้เธอผูก","ดอกเหี่ยวเมื่อไหร่ มาเอาพวงใหม่ที่มะลินะคะ ร้อยให้ทุกอาทิตย์เลย~"],["งั้นสอนฉันร้อยพวงหนึ่งให้มะลิบ้าง","มือแข็งแบบนี้… ได้ค่ะ! เดี๋ยวมะลิสอนเอง เบี้ยวแค่ไหนก็จะใส่ค่ะ"]],
 rin:[["สัญญา ฉันจะเป็นค่าคงที่ต่อไป","ดีค่ะ ฉันจะได้ไม่ต้องคำนวณใหม่"],["รินก็เป็นค่าคงที่ของฉันเหมือนกัน","…ข้อมูลนี้ฉันบันทึกไว้แล้วค่ะ ไม่ลบแน่นอน"]],
 ploy:[["ตกลง ทั้งสองข้อ","ดี งั้นเรายืนข้างกันได้ แม้จะคนละมุม"],["แล้วหลังไฟต์ไปกินข้าวด้วยกันนะ","…ฉันเลือกร้านเอง คุณจ่าย"]],
 _ploy:[["สัญญา แล้วพรุ่งนี้ตีห้าฉันวิ่งด้วย","ตีสี่ห้าสิบห้า อย่าสายล่ะ พี่ไม่ปลุกนะ"],["เริ่มจากวันนี้เลย ให้ฉันขุดร่องแปลงผักแทน","…ได้ จอบอยู่หลังโรงเก็บของ เดี๋ยวพี่ชงชาไว้รอ"]],
 fah:[["ไม่ค้าน เพื่อนตายก็เพื่อนตาย","เออ! งั้นชนกำปั้นกันหน่อย"],["ตีสองก็โทรมาได้นะ","ใครจะโทรล่ะ! …แต่จำไว้แล้วนะ"]]};
/* in her confession: "you matter to me — as my truest friend" turns it into the promise, and she does not ask again */
const PACT_TURN={kati:"…เพื่อนแท้เหรอคะ อื้อ ถ้าเป็นคุณ หนูรับได้ค่ะ ถึงจะเขินที่พูดไปแล้วก็เถอะ",mali:"หนูหน้าแดงไปหมดแล้ว… แต่คำนั้นก็ทำให้หนูดีใจนะคะ เพื่อนแท้ก็ได้ค่ะ",
  rin:"เข้าใจค่ะ ปรับโมเดลใหม่แล้ว ผลลัพธ์ก็ยังดีอยู่ดี เพื่อนแท้ค่ะ",ploy:"…ก็ได้ เพื่อนแท้ก็หายากพอกัน อย่าทำให้ฉันเสียใจที่ยอมนะ",fah:"…ก็ได้! แต่เพื่อนแท้ของฟ้าต้องรับสายตีสองนะ ห้ามบ่น!"};
const pactOpt=(G,id)=>({t:"เธอสำคัญกับฉันนะ ในฐานะเพื่อนแท้",fx:G3=>{swear(G3,id);if(G3.noCnt)delete G3.noCnt[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_TURN[id]},{n:"nar",t:`🤝 ${G.F[id].name}: คำสัญญาร่วมทาง · ความเชื่อใจ +5 · กำลังใจ +10`}]});
/* old saves too: a girl you already turned down ("stay by my side") gets the promise scene once she is close enough */
const pk=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy": once she trains at Sirichai she says "พี่" */
const pactDue=(G,id)=>{const f=G.F[id];return !!f&&!!f.met&&(platonic(G,id)||leanOf(G,id)<0||isFriendz(G,id))&&!!PACT_EVENTS[id]&&!isPact(G,id)&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=75&&(f.trust||0)>=40&&!G.seen["pact_"+id];};
function pactSteps(G,id){G.seen["pact_"+id]=true;const f=G.F[id];
  return [...pk(G,id,PACT_EVENTS).map(x=>({l:"casual",...x})),{choice:[...pk(G,id,PACT_CH).map(([t,r])=>({t,fx:G2=>{swear(G2,id);},
    then:[{n:id,f:"happy",l:"casual",t:r},{n:"nar",t:`🤝 ${f.name}: คำสัญญาร่วมทาง · ความเชื่อใจ +5 · กำลังใจ +10`}]})),
    ...(typeof xlIs==="function"&&xlIs(id)||!PACT_MORE[id]?[]:[{t:"\"จริง ๆ ฉันรู้สึกมากกว่าเพื่อน\"",fx:G2=>{if(G2.lean)delete G2.lean[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_MORE[id]},...cheatWarn(G,id),{choice:[
      {t:yesTxt(G,id,"ฉันชอบเธอ ไม่ใช่ในฐานะเพื่อน"),fx:G3=>takeAny(G3,id),then:[{n:id,f:"flustered",l:"casual",t:yesLine(G,id)}]},
      {t:"ลืมที่ฉันพูดไปเถอะ เป็นเพื่อนกันแบบนี้แหละดีแล้ว",fx:G3=>swear(G3,id),then:[{n:id,f:"happy",l:"casual",t:pk(G,id,PACT_CH)[0][1]},{n:"nar",t:`🤝 ${f.name}: คำสัญญาร่วมทาง`}]}]}]}])]}];}
function swear(G,id){(G.pact=G.pact||{})[id]=absWeek(G);setFriend(G,id,true);if(G.friendz)delete G.friendz[id];add(G,id,"trust",5);add(G,id,"morale",10);}
const PACT_MORE={kati:"เอ๊ะ… ผู้จัดการคะ พูดแบบนั้นหนูจะคิดไปไกลแล้วนะคะ",mali:"มากกว่าเพื่อน… หมายความว่ายังไงคะ หนูใจเต้นจนฟังไม่ทันแล้ว",
  rin:"…ตัวแปรนี้ไม่อยู่ในโมเดลของฉันเลยค่ะ อธิบายเพิ่มหน่อยได้ไหม",ploy:"…พูดอีกทีซิ ฉันอยากแน่ใจว่าได้ยินถูก",fah:"ห้ะ!? เดี๋ยว ๆ ๆ พูดอะไรของนาย!"};

function pickTalk(f,rng){const pool=TALK[f.id];f.talked=f.talked||[];
  const c=pool.map((_,i)=>i).filter(i=>!f.talked.includes(i));if(!c.length)return null;
  const i=c[Math.floor(rng()*c.length)];f.talked.push(i);return pool[i];}
function freshLine(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];let c=arr.map((_,i)=>i).filter(i=>!u.includes(i));
  if(!c.length){f.used[key]=[];c=arr.map((_,i)=>i).filter(i=>i!==u[u.length-1]);if(!c.length)c=[0];}
  const i=c[Math.floor(rng()*c.length)];f.used[key].push(i);return arr[i];}
function freshOnce(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];const c=arr.map((_,i)=>i).filter(i=>!u.includes(i));if(!c.length)return null;const i=c[Math.floor(rng()*c.length)];u.push(i);return arr[i];}
function revealFact(G,f,key){if(!key||f.know[key])return null;f.know[key]=true;const P=PROFILES[f.id];
  if(key==="hobby")return `งานอดิเรก: ${P.hobby}`;if(key==="bday")return `วันเกิด: ${P.bday}`;if(key==="blood")return `กรุ๊ปเลือด: ${P.blood}`;
  const m=key.match(/^(like|dislike)(\d)$/);if(!m)return null;
  return `${m[1]==="like"?"สิ่งที่ชอบ":"สิ่งที่ไม่ชอบ"}: ${P[m[1]+"s"][+m[2]]}`;}
// v1.88: heart-level date spots play their own little scene, a different one each visit
function spotSteps(f,act){const L=typeof HEART_SPOT!=="undefined"&&HEART_SPOT[f.id]&&HEART_SPOT[f.id][act];if(!L||!L.length)return [];
  f.spotN=f.spotN||{};const k=f.spotN[act]||0;f.spotN[act]=k+1;return L[k%L.length];}
function dateScene(G,id,act){
  const f=G.F[id],A=ACTIVITIES[act],P=ACT_PREF[id]||{like:[],dislike:[]};const rng=Math.random; /* v1.91.451: anyone without a preference list counts every outing as "ok" instead of crashing */
  const pref=P.like.includes(act)?"like":P.dislike.includes(act)?"dislike":"ok";
  G.cash-=A.cost;G.freeUsed=true;f.hangWk=G.week;const D={score:pref==="like"?3:pref==="dislike"?-2:0,facts:[]};G._date=D;
  if(pref!=="ok"){const key="act_"+act;if(!f.know[key]){f.know[key]=pref;}}
  const look=act==="spar"?"train":"casual";
  /* v1.91.451 (Man, 11 Dec): Quick Mode lets you take Baiyok / Pailin out, but the date talk, moments and bond scenes are only written for the five girls — they get a short outing instead of a crash */
  if(typeof TALK==="undefined"||!TALK[id]){D.score+=2; /* stands in for the talk the five girls get, so the bond gain lands in the same range */const intro0=A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):A.name;
    const mood={like:`${f.name}ดูชอบที่นี่ — เดินช้าลง มองนานขึ้น และยิ้มบ่อยกว่าตอนอยู่ค่าย`,ok:`คุณกับ${f.name}ใช้เวลาด้วยกันเงียบ ๆ ไม่ต้องพูดอะไรมาก แค่นั้นก็พอแล้ว`,dislike:`${f.name}ไม่ค่อยอินกับที่นี่เท่าไหร่ แต่ก็อยู่จนจบโดยไม่บ่นสักคำ`}[pref];
    return [{n:"nar",bg:A.bg,t:intro0},{n:"nar",t:mood},{inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7)),b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2;
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      return [{n:"nar",t:`ความสนิทกับ${f.name} ${(real>=0?"+":"")+real}`}];}}];}
  const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
  const talkStep=(T)=>[{n:id,f:"happy",l:look,t:T.q},{choice:shuffle(T.o).map(([t,sc,rep])=>({t,fx:G2=>{D.score+=sc;
       if(sc>=2){const fact=revealFact(G2,f,T.know);if(fact)D.facts.push(fact);}else if(T.know&&!f.know[T.know])D.missed=true;},
     then:[{n:id,f:sc>=2?"happy":sc<0?"sad":"flustered",l:look,t:rep}]}))}];
  const T1=pickTalk(f,rng);
  let mid;
  if(T1)mid=talkStep(T1);
  else{f.momentIdx=f.momentIdx||0;const M=MOMENTS[id];
    const quiet=[`คุณกับ${f.name}ใช้เวลาด้วยกันแบบไม่ต้องพูดอะไรมาก แค่นั้นก็พอแล้ว`,`${f.name}เล่าเรื่องซ้อมวันนี้ให้ฟังยาวเหยียด คุณฟังจนจบ`,`ระหว่างทางกลับ ${f.name}เดินช้าลงนิดหนึ่ง เหมือนไม่อยากให้วันนี้จบเร็ว`,`${f.name}หัวเราะกับเรื่องเล็ก ๆ ที่คุณเล่า แล้วบอกว่าวันนี้ดีจัง`];
    mid=f.momentIdx<M.length?[{n:"nar",t:M[f.momentIdx++]}]:[{n:"nar",t:typeof HANG_QUIET!=="undefined"&&HANG_QUIET[id]?[...HANG_QUIET[id],...M][(f.quietN=(f.quietN||0)+1,f.quietN-1)%(HANG_QUIET[id].length+M.length)]:freshLine(f,"quiet",quiet,rng)}];D.score+=1;}
  const intro=freshOnce(f,"in_"+act,A.intro,rng)||(A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):null), /* v1.91.176 (Man): once every opening of a spot has been seen, they come round again instead of only the spot name */opener=freshOnce(f,"op_"+pref,OPENERS[id][pref],rng);
  const steps=[{n:"nar",bg:A.bg,t:intro||`${A.name}`},...(opener?[{n:id,f:pref==="dislike"?"sad":"happy",l:look,t:opener}]:[]),
    ...spotSteps(f,act),...mid,...dateTwist(G,f,D,look),
    {inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7));const capped=false,b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2,HL=heartLv(f),hleft=Math.max(0,Math.ceil((HL.need-HL.into)*2)/2);if(gain>=4)add(G2,id,"morale",4);
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      const tier=gain>=5?"great":gain>=2?"ok":"meh";
      f.closed=f.closed||{};const firstClose=!f.closed[tier];f.closed[tier]=true;
      const out=[...(firstClose?[{n:id,f:tier==="meh"?"sad":"happy",l:look,t:DATE_CLOSE[tier][id]}]:[]),
        {n:"nar",t:`ความสนิทกับ${f.name} ${(real>=0?"+":"")+real}${HL.max?" · หัวใจเต็มแล้ว":heartCapped(G2,f)?" · หัวใจเต็มขั้นของบทนี้แล้ว":` · อีก ${hleft} ถึง ♥${HL.lv+1}`}${pref==="like"?" · เป็นกิจกรรมที่เธอชอบ!":pref==="dislike"?" · ดูเหมือนเธอจะไม่ค่อยชอบที่นี่":""}${D.facts.length?" · ข้อมูลใหม่ในโปรไฟล์: "+D.facts.join(" / "):D.missed?" · ดูเหมือนเธอยังมีเรื่องอยากเล่ามากกว่านี้ ถ้าตอบให้ตรงใจ":""}`}];
      if(typeof hasSignature!=="undefined"&&hasSignature(f)&&!G2.seen["sig_"+id]){G2.seen["sig_"+id]=true;out.push({n:"nar",t:`✦ ความผูกพันปลดล็อกท่าไม้ตายของ${f.name}: "${SIGNATURE[id].name}" — ${SIGNATURE[id].desc}`});}
      if(f.bond>=40&&!G2.seen["b1_"+id]){G2.seen["b1_"+id]=true;out.push(...BOND_EVENTS[id].lv1.map(x=>({l:look,...x})));}
      else if(fork60Due(G2,id))out.push(...fork60Steps(G2,id,look));
      if(id==="fah"){f.fahDates=(f.fahDates||0)+1;const b1now=out.some(x=>x.n==="fah"&&BOND_EVENTS.fah.lv1.some(y=>y.t===x.t));
        if(f.fahDates>=2&&!b1now&&!G2.seen.fah_yai&&heartLv(f).lv<12){G2.seen.fah_yai=true;out.push(...FAH_YAI.map(x=>x.choice?x:({l:look,...x})));}}
      if(pactDue(G2,id))out.push(...pactSteps(G2,id));
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="player"&&(G2.season||1)>=2&&!isLov(G2,id)&&!exWait(G2,id)&&!G2.seen["love2_"+id]&&confGo(G2,id,1)){G2.seen["love2_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"ฉันก็รู้สึกแบบเดียวกัน"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"ขอบคุณ แต่ฉันอยากเป็นคนที่คอยอยู่ข้าง ๆ แบบนี้ต่อไป",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]||"…เข้าใจแล้ว"}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="rival"&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;out.push(...lvSteps(PROMISE_EVENTS[id],null,G2,id,true).flatMap(x=>x.choice?[...cheatWarn(G2,id),{choice:[...x.choice,...takenOpt(G2,id)]}]:[{l:"casual",...x}]),{inject:G3=>isProm(G3,id)?[{n:"nar",t:`ความสัมพันธ์กับ${f.name}: สัญญาไว้ ♡ · เรื่องนี้จะไปต่อในฤดูกาลที่สอง`}]:[]});}
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!RIVAL_LOVE.includes(id)&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"ฉันก็รู้สึกแบบเดียวกัน"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"ขอบคุณ แต่ฉันอยากเป็นคนที่คอยอยู่ข้าง ๆ แบบนี้ต่อไป",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      // v1.29.3: a second chance — she won't ask twice, but after a while she lets you know the door is still open
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!exWait(G2,id)&&(RIVAL_LOVE.includes(id)?f.camp==="player"&&G2.seen["love2_"+id]:G2.seen["love_"+id])&&(isEx(G2,id)||noCnt(G2,id)<LOVE_ASK_MAX)&&loveNoGap(G2,id)>=2&&confGo(G2,id)){noteNo(G2,id); /* v1.91.68: Ploy and Fah get their second chances too once they train here (they had none — "close friend" for good) */
        out.push({n:id,f:"flustered",l:"casual",t:isEx(G2,id)?LOVE_EX[id]:LOVE_AGAIN[id]},...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,isEx(G2,id)?"ฉันก็ยังคิดถึงเธอ กลับมาคบกันนะ":"วันนั้นฉันตอบเร็วไป ฉันก็รู้สึกเหมือนเธอ"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"ขออยู่ข้าง ๆ แบบนี้ต่อไปนะ",fx:G3=>{befriend(G3,id);add(G3,id,"trust",2);},then:[{n:"nar",t:`${f.name}ยิ้มแล้วพยักหน้า ไม่ได้พูดอะไรต่อ`}]}]});}
      /* v1.90.3: hearts are there but trust is not — say so, players could not tell why nobody confessed */
      else if(platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&LOVE_IDS.includes(id)&&!isPact(G2,id))out.push({n:"nar",t:`${f.name}ยังมีเรื่องในใจที่ไม่เคยเล่าให้ใครฟัง · ความเชื่อใจ ${Math.floor(f.trust||0)}/40`});
      else if(!platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&!isLov(G2,id)&&!exWait(G2,id)&&LOVE_IDS.includes(id)&&(!RIVAL_LOVE.includes(id)||(f.camp==="rival"?!G2.seen["love_"+id]:(G2.season||1)>=2&&!G2.seen["love2_"+id])))
        out.push({n:"nar",t:`${f.name}ดูเหมือนยังไม่กล้าพูดอะไรบางอย่าง · ความเชื่อใจ ${Math.floor(f.trust||0)}/40`});
      if(G2._almost===id){delete G2._almost;out.push(...almostSteps(G2,f));}
      if(!out.some(x=>x.choice||x.inject))out.push(...dateMoment(G2,id));
      return out;}}];
  if(romOf(G,id)&&LOVER_DATES[id]){f.lovIdx=f.lovIdx||0;const lw=(G.lovWk||{})[id],since=absWeek(G)-(lw!=null?lw:absWeek(G)-1);
    if(f.lovIdx<LOVER_DATES[id].length&&since>=LOVER_WK[f.lovIdx]){const sc=lvSteps(LOVER_DATES[id][f.lovIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  if(isPact(G,id)&&!romOf(G,id)&&PACT_DATES[id]&&f.camp==="player"){f.pactIdx=f.pactIdx||0;const since=absWeek(G)-G.pact[id];
    if(f.pactIdx<PACT_DATES[id].length&&since>=PACT_WK[f.pactIdx]){const sc=lvSteps(PACT_DATES[id][f.pactIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  return steps;
}


/* v1.91.475 (Man: "the friendship route needs a story just as beautiful"): two dates of their own after the promise (3 and 10 weeks on),
   built like LOVER_DATES (choices score the date) — everyday life, the third layer of each girl, no romance */
const PACT_WK=[3,10];
const PC=(t,sc,then)=>({t,sc,then});
const PACT_DATES={
 kati:[[{n:"nar",bg:"market",t:"เจ็ดโมงเช้า กะทิลากคุณมาที่ตลาดเช้า หน้ารถเข็นกาแฟสดคันเล็ก ป้ายเขียนมือว่า \"กาแฟนุ่น\""},
   {n:"nar",show:[{id:"npc:nun"}],t:"นุ่นเพื่อนสนิทของกะทิตั้งแต่ ป.1 มองคุณตั้งแต่หัวจรดเท้า แล้วหันไปถามกะทิเสียงดัง"},
   {n:"kati",f:"happy",l:"casual",t:"ไม่ใช่แบบนั้นสักหน่อย! นี่พี่น้องค่ายหนู คนที่ทำให้ค่ายเราไปต่อได้ไง"},
   {n:"nar",t:"นุ่นพยักหน้าช้า ๆ แล้วชงกาแฟให้คุณแก้วใหญ่กว่าของกะทิ \"งั้นต้องดูแลทิให้ดีนะ ทิมันชอบซ้อมจนลืมกินข้าว\""},
   {choice:[PC("ฉันจะลากเธอไปกินข้าวมันไก่หลังซ้อมทุกวันเลย",3,[{n:"kati",f:"flustered",l:"casual",t:"นี่สองคนรวมหัวกันแล้วเหรอคะ! ก็ได้ ๆ แต่นุ่นต้องมาด้วยนะ"}]),
     PC("ยกแก้วชนกับนุ่น",2,[{n:"kati",f:"happy",l:"casual",t:"ฮ่า ๆ นุ่นไม่เคยชนแก้วกับใครเลยนะคะ ยอมรับคุณแล้วแหละ"}])]}],
  [{n:"nar",bg:"gym",t:"ห้าทุ่ม ไฟยิมเหลือดวงเดียว กะทิยังเตะกระสอบอยู่เหมือนทุกคืน"},
   {n:"kati",f:"sad",l:"casual",t:"ผู้จัดการคะ… หนูรู้ว่าควรพัก แต่ถ้าหนูดับไฟ มันเหมือนหนูยอมให้วันหนึ่งจบไปเฉย ๆ"},
   {n:"nar",t:"คุณไม่ได้ตอบ เดินไปจับกระสอบไว้ให้ แล้วนับเตะให้เธอทีละลูกจนครบร้อย"},
   {n:"kati",f:"happy",l:"casual",t:"ร้อยแล้ว! งั้นคืนนี้เราดับไฟพร้อมกันนะคะ"},
   {choice:[PC("กดสวิตช์ด้วยกัน",3,[{n:"nar",t:"ไฟดวงสุดท้ายดับลง ข้างนอกพระจันทร์สว่างพอจะเห็นทาง"},{n:"kati",f:"happy",l:"casual",t:"ตั้งแต่แปดขวบ นี่คืนแรกที่หนูไม่ได้ดับไฟคนเดียวค่ะ"}]),
     PC("พรุ่งนี้ฉันจะมานับให้อีก",2,[{n:"kati",f:"happy",l:"casual",t:"งั้นพรุ่งนี้เจ็ดสิบลูกก็พอค่ะ หนูจะลองพักให้เป็น"}])]}]],
 mali:[[{n:"nar",bg:"market",t:"มะลิพาคุณไปจ่ายตลาดให้ครัวค่าย ถือรายการยาวเหยียดที่ป้าแดงเขียนให้"},
   {n:"nar",t:"แม่ค้าผักคิดเงินเกินมาสามสิบเจ็ดบาท มะลิคิดเลขในหัวเร็วกว่าเครื่องคิดเลข แล้วยิ้มหวานขอคืน ไม่ลดให้สักบาท"},
   {n:"mali",f:"happy",l:"casual",t:"ขายมาลัยมาตั้งแต่ห้าขวบค่ะ ทอนเงินผิดบาทเดียวแม่ก็รู้"},
   {choice:[PC("สอนฉันคิดเลขเร็วแบบนั้นหน่อย",3,[{n:"mali",f:"happy",l:"casual",t:"ได้ค่ะ! บัญชีค่ายต่อไปมะลิตรวจให้ฟรี แลกกับขนมครกหนึ่งถาด"}]),
     PC("ดุเก่งนะเนี่ย",2,[{n:"mali",f:"pout",l:"casual",t:"ดุค่ะ~ แล้วก็ไม่ขอโทษด้วย เงินค่ายเราทั้งนั้นนะคะ"}])]}],
  [{n:"nar",bg:"camp",t:"คืนวันพฤหัส ละครหลังข่าวตอนจบ มะลิกับฟ้านั่งเบียดกันบนเสื่อ มีที่ว่างตรงกลางพอดีหนึ่งคน"},
   {n:"mali",f:"happy",l:"casual",t:"มานั่งตรงนี้ค่ะ! ห้ามบอกใครนะคะว่าพี่ฟ้าแอบดูด้วย"},
   {n:"nar",t:"ตอนพระเอกกลับมาหานางเอกที่ท่าเรือ มะลิร้องไห้ ฟ้าบอกว่าฝุ่นเข้าตา คุณยื่นทิชชูให้ทั้งสองฝั่ง"},
   {n:"mali",f:"flustered",l:"casual",t:"บ้านมะลิที่ไชยา ทุกคืนแม่กับน้อง ๆ ก็นั่งเบียดกันดูละครแบบนี้ …คืนนี้เหมือนได้กลับบ้านเลยค่ะ"},
   {choice:[PC("งั้นคืนพฤหัสเป็นคืนของเราสามคน",3,[{n:"mali",f:"happy",l:"casual",t:"ตกลงค่ะ! มะลิจะเตรียมขนมครกทุกอาทิตย์เลย"}]),
     PC("ส่งทิชชูให้ฟ้าเพิ่มอีกแผ่น",2,[{n:"nar",t:"ฟ้ารับไปโดยไม่พูดอะไร มะลิหัวเราะทั้งน้ำตา"}])]}]],
 rin:[[{n:"nar",bg:"camp",t:"คืนบอร์ดเกมประจำเดือน รินแพ้เกมเศรษฐีให้มะลิที่ทอยตามดวงเป็นตาที่สาม"},
   {n:"rin",f:"pout",l:"casual",t:"ความน่าจะเป็นแบบนี้ไม่ควรเกิดขึ้นติดกันสามรอบค่ะ ขอแก้มือ"},
   {n:"nar",t:"รินลากคุณมานั่งฝั่งเดียวกัน แล้วกระซิบแผนการเล่นยาวสองหน้ากระดาษ"},
   {choice:[PC("ทำตามแผนรินทุกข้อ",3,[{n:"nar",t:"ตาที่สี่ ทีมคุณกับรินชนะ รินจดผลลงสมุดดำด้วยลายมือที่ตั้งใจกว่าปกติ"},{n:"rin",f:"happy",l:"casual",t:"ทีมนี้อัตราชนะร้อยเปอร์เซ็นต์ค่ะ เก็บไว้เป็นทีมถาวร"}]),
     PC("ลองทอยตามดวงแบบมะลิดูไหม",2,[{n:"nar",t:"รินลังเลอยู่สามวินาที แล้วทอยโดยไม่คิด ได้หกสองครั้ง"},{n:"rin",f:"flustered",l:"casual",t:"…ข้อมูลนี้ไม่มีนัยสำคัญค่ะ แต่สนุกดี"}])]}],
  [{n:"nar",bg:"night",t:"รินยื่นสมุดดำให้คุณดู เปิดไว้หน้าใหม่ที่เพิ่งเขียน"},
   {n:"rin",f:"flustered",l:"casual",t:"หัวข้อนี้ชื่อ 'คนที่ไม่ต้องคำนวณด้วย' ค่ะ มีแพรว แล้วก็คุณ"},
   {n:"rin",f:"happy",l:"casual",t:"กับคนอื่นฉันคิดก่อนพูดเสมอ กับสองคนนี้ฉันพูดก่อนแล้วค่อยคิด ซึ่งแปลกมาก แต่ไม่อันตราย"},
   {choice:[PC("ขอเขียนชื่อรินในสมุดของฉันบ้าง",3,[{n:"rin",f:"flustered",l:"casual",t:"…คุณไม่มีสมุดแบบนี้นี่คะ เดี๋ยวฉันซื้อให้ เล่มสีดำเหมือนกัน"}]),
     PC("แพรวรู้หรือยังว่าอยู่ในหน้านี้",2,[{n:"rin",f:"happy",l:"casual",t:"ส่งรูปไปแล้วค่ะ แพรวตอบมาเป็นมีมสามอัน ฉันตอบกลับเป็นกราฟ"}])]}]],
 ploy:[[{n:"nar",bg:"camp",t:"ตีห้า พลอยวิ่งรอบหมู่บ้านเหมือนทุกเช้า แต่วันนี้ช้าลงครึ่งหนึ่ง"},
   {n:"ploy",f:"happy",l:"casual",t:"ตามมาสิ ไม่ต้องรีบ วิ่งข้าง ๆ ไม่ใช่วิ่งตาม"},
   {n:"nar",t:"ครบรอบแรก พ่อพลอยโทรมาเหมือนทุกเช้า ได้ยินเสียงกดนาฬิกาจับเวลาดังแกร๊กเบา ๆ ในสาย"},
   {choice:[PC("ฝากบอกพ่อว่าลูกสาววิ่งช้าลงเพราะรอเพื่อน",3,[{n:"ploy",f:"flustered",l:"casual",t:"…พ่อหัวเราะ ไม่ได้ยินพ่อหัวเราะตอนตีห้ามานานแล้ว"}]),
     PC("วิ่งต่ออีกรอบ",2,[{n:"ploy",f:"happy",l:"casual",t:"ไหวเหรอ …ก็ได้ รอบนี้ใครถึงก่อนเลี้ยงข้าวเหนียวหมูปิ้ง"}])]}],
  [{n:"nar",bg:"night",t:"คืนคาราโอเกะของค่าย พลอยนั่งมุมห้องเหมือนทุกครั้ง ฟ้ายื่นไมค์ให้ แต่เธอส่ายหน้า"},
   {n:"ploy",f:"flustered",l:"casual",t:"เพลงของแม่… ร้องต่อหน้าคนเยอะ ๆ ไม่ไหวหรอก"},
   {choice:[PC("งั้นร้องคู่กัน ฉันร้องเพี้ยนกลบให้",3,[{n:"nar",t:"คุณร้องเพี้ยนตั้งแต่ท่อนแรก ทั้งห้องหัวเราะ เสียงพลอยค่อย ๆ ดังขึ้นจนกลบคุณหมด"},{n:"ploy",f:"happy",l:"casual",t:"…จะส่งคลิปนี้ให้แม่ คราวนี้ไม่ต้องให้ฟ้าขู่แล้ว"}]),
     PC("ไม่ต้องร้องก็ได้ นั่งฟังด้วยกันตรงนี้",2,[{n:"ploy",f:"happy",l:"casual",t:"ขอบใจ …แต่ท่อนสุดท้ายพี่ฮัมตามนะ ห้ามหัน"}])]}]],
 fah:[[{n:"nar",bg:"camp",t:"มอเตอร์ไซค์ของยายสตาร์ตไม่ติด ฟ้านั่งยอง ๆ ข้างรถ ยื่นประแจให้คุณถือ"},
   {n:"fah",f:"pout",l:"casual",t:"ไม่ต้องวัดอะไรทั้งนั้น! ฟังเสียงอย่างเดียว ตรงนี้ลมรั่ว ได้ยินไหม"},
   {n:"nar",t:"คุณไม่ได้ยินอะไรเลย แต่พยักหน้า ฟ้ารู้ทันทีและหัวเราะจนนั่งลงกับพื้น"},
   {choice:[PC("สอนจนกว่าฉันจะได้ยินเลยสิ",3,[{n:"fah",f:"happy",l:"casual",t:"ได้! พี่โจ้สอนฟ้าสามเดือน นายเอาสามปีละกัน ฮ่า ๆ"}]),
     PC("งั้นฉันถือไฟฉายให้ดีกว่า",2,[{n:"fah",f:"happy",l:"casual",t:"เออ ถือนิ่ง ๆ นะ นายเป็นผู้ช่วยช่างที่ดีที่สุดที่ฟ้าเคยมีเลย มีอยู่คนเดียวนี่แหละ"}])]}],
  [{n:"nar",bg:"river",t:"ยายของฟ้าชวนคุณกินข้าวเย็นที่บ้านไม้ริมปิง ฟ้ายืนกอดอกหน้าประตูเหมือนเฝ้าด่าน"},
   {n:"nar",t:"ยายตักแกงฮังเลให้คุณจนพูน แล้วถามฟ้าเบา ๆ ว่าคนนี้ใคร"},
   {n:"fah",f:"flustered",l:"casual",t:"ก็บอกแล้วไงยาย! เพื่อนตายของฟ้า ไม่ใช่อย่างอื่น! เพื่อนตาย!"},
   {n:"nar",t:"ยายยิ้ม แล้วยื่นกล่องข้าวอีกใบให้คุณถือกลับค่าย \"เพื่อนตายของหลาน ก็หลานยายอีกคน\""},
   {choice:[PC("ไหว้ยาย แล้วสัญญาว่าจะมาอีก",3,[{n:"fah",f:"happy",l:"casual",t:"นี่ ยายไม่เคยตักแกงให้ใครพูนขนาดนั้นนอกจากฟ้า นายรู้ตัวไหม"}]),
     PC("ขอสูตรแกงฮังเลจากยาย",2,[{n:"fah",f:"happy",l:"casual",t:"ยายบอกสูตรให้นายครึ่งเดียวนะ อีกครึ่งยายบอกว่าต้องมาดูทำเอง"}])]}]]};

/* v1.91.475 (Man: "the four champions, Baiyok and Pailin — the same standard"): crossroads at 60, the promise at 75, two scenes after it.
   Champions once they train at Sirichai; Baiyok and Pailin once their arc is open. Their scenes play as camp events, not on dates. */
Object.assign(FORK60,{
 baibua:[{n:"nar",t:"ใบบัวสอนคุณนวดจับเส้นข้างสระบัว มือเธอเบา แต่กดตรงจุดทุกครั้ง"},{n:"baibua",f:"happy",t:"ผู้จัดการเกร็งหลายเจ้า… วันหน้าเมื่อยตรงไหน บอกหนูเน้อ"},
  ["ขอจองคิวนวดกับใบบัวไว้คนเดียวเลย","คนเดียวเลยก่อเจ้า… หนูจะจดไว้หน้าแรกของสมุดคิวเน้อ"],["สอนวิธีนี้ให้ทุกคนในค่ายด้วยสิ","ดีเจ้า! ต่อไปนักมวยค่ายเฮาจะนวดกันเองเป็นหมดทุกคน"]],
 tabtim:[{n:"tabtim",f:"happy",t:"พี่ผู้จัดการ! ข้อยทำบั้งไฟลูกใหม่ ตั้งชื่อบ่ได้สักที ช่วยคิดแหน่"},
  ["ตั้งชื่อตามเราสองคน ทับทิมกับผู้จัดการ","โอ๊ย! ตั้งแบบนี้คนทั้งพิมายสิฮู้หมดเด้อ!"],["ตั้งว่า ศิริชัยทั้งค่าย","แม่นหลาย! บั้งไฟทั้งค่าย ขึ้นสูงกว่าบั้งไฟพี่เพชรแน่นอน"]],
 chaba:[{n:"nar",t:"สี่ทุ่ม ข้อความจากชบาเด้งขึ้นมา 'ว่างไหม' แล้วตามด้วย 'ไม่มีอะไร' สิบนาทีต่อมา '…ลงมาหน่อย'"},{n:"chaba",f:"sad",t:"คืนนี้ลมแรง ชบานอนม่ายหลับ"},
  ["งั้นนั่งตรงนี้ด้วยกันจนลมสงบ","…ห้ามขยับ"],["ไปเปิดทีวีในโรงอาหาร ดูมวยย้อนหลังกันหลายคน","…ก็ได้ คู่นี้แพ้ ชบาดูออกตั้งแต่ยกแรก"]],
 alicia:[{n:"alicia",f:"happy",t:"คุณคะ ทีมวล็อกอยากลงคลิปเบื้องหลังวันนี้ จะให้ใส่แคปชันว่าอะไรดีคะ"},
  ["ใส่ว่า 'วันที่ดีที่สุด' แค่นั้นพอ","…That's too cute. โพสต์ไม่ได้หรอกค่ะ แต่ฉันจะเก็บไว้ในร่าง"],["ใส่ว่า 'Team Sirichai' แล้วแท็กทุกคนในค่าย","Perfect! มาเบลล์กับมินนี่คอมเมนต์มาแล้วด้วยค่ะ"]],
 prod_B:[{n:"nar",t:"ใบหยกยื่นสมุดเล่มเล็กให้ดู หน้าล่าสุดเป็นภาพสีน้ำ คนสองคนนั่งข้างเวที"},{n:"prod_B",f:"happy",t:"ยังไม่เสร็จ ไม่รู้จะลงสีอะไรตรงกลาง"},
  ["ลงสีของเราสองคนตรงนั้น","…สองสีผสมกันแล้วไม่รู้จะออกมาเป็นสีอะไร ฉันจะลองดู"],["เติมคนในค่ายเข้าไปอีก ให้เต็มหน้า","เต็มหน้า… ได้ ต้องใช้น้ำเยอะหน่อย"]],
 pailin:[{n:"pailin",f:"happy",t:"คุณคะ ฉันมีบัตรคอนเสิร์ตเพลงยุคเก้าศูนย์สองใบ พลอยไม่ว่าง จะชวนใครไปดีคะ"},
  ["ฉันไปเอง สองคนก็พอ","…ตอบเร็วจนฉันจับเวลาไม่ทันเลยค่ะ"],["ซื้อเพิ่มอีกใบ ชวนพลอยไปด้วยกันสามคน","ข้อเสนอที่มีพลอยอยู่ด้วย ฉันรับทุกครั้งค่ะ"]]});
Object.assign(PACT_EVENTS,{
 baibua:[{n:"nar",t:"ใบบัวยื่นผ้าทอผืนเล็กลายไทลื้อให้คุณ ปลายผ้ายังมีเส้นด้ายเหลืออยู่"},
  {n:"baibua",f:"happy",t:"ยายสอนว่า ผ้าผืนหนึ่งต้องมีเส้นยืนกับเส้นพุ่ง ขาดเส้นไหนก็เป็นผืนบ่ได้เจ้า"},
  {n:"baibua",f:"flustered",t:"หนูพูดเบา ขอโทษก่อนทุกที… แต่ตอนอยู่กับผู้จัดการ หนูบ่ต้องขอโทษเลย"},
  {n:"baibua",f:"happy",t:"หนูขอสัญญาเน้อเจ้า ไม่ว่าบ้านใครมีเรื่อง เฮาจะเป็นเส้นยืนให้กัน"}],
 tabtim:[{n:"nar",t:"ทับทิมตำส้มตำครกใหญ่กลางวงข้าวหลังค่าย แล้วเลื่อนจานแรกมาให้คุณ"},
  {n:"tabtim",f:"happy",t:"ที่บ้าน จานแรกให้คนในครอบครัวเด้อ"},
  {n:"tabtim",f:"sad",t:"พี่เพชรกับพี่นิลรักข้อยแบบบ่เว้า ข้อยเลยบ่เคยมีพี่ที่นั่งฟังข้อยบ่นจนหมดเรื่องเลย"},
  {n:"tabtim",f:"flustered",t:"พี่ผู้จัดการ สัญญาเด้อ ยามข้อยล้ม พี่ดึงข้อยขึ้น ยามพี่ล้ม ข้อยดึงพี่ขึ้น"}],
 chaba:[{n:"nar",t:"ชบาพาคุณไปท่าน้ำหลังค่าย นั่งผูกเชือกเป็นเงื่อนอยู่นาน"},
  {n:"chaba",f:"happy",t:"เงื่อนนี้พี่ชายสอน ผูกแล้วม่ายหลุด พายุก็ม่ายหลุด"},
  {n:"chaba",f:"sad",t:"ชบาพูดน้อย คนชอบว่าอ่านไม่ออก …ผู้จัดการอ่านออก"},
  {n:"chaba",f:"flustered",t:"สัญญาตะ ไม่ต้องพูดเยอะ แค่อยู่ตรงนี้เหมือนเงื่อนนี้"}],
 alicia:[{n:"nar",t:"ทุ่งทานตะวันลพบุรีหลังถ่ายงานเสร็จ อลิเซียถอดแว่นกันแดด รอบตัวไม่มีกล้องสักตัว"},
  {n:"alicia",f:"sad",t:"ตั้งแต่เป็นไอดอล ทุกคนอยากได้อะไรจากฉันเสมอค่ะ คลิป รูป ยอดวิว"},
  {n:"alicia",f:"happy",t:"แต่คุณไม่เคยขออะไรเลย …you just stay."},
  {n:"alicia",f:"flustered",t:"Promise me ค่ะ ไม่ว่าฉันจะดังหรือดับ เราเป็นเพื่อนกันแบบไม่มีสคริปต์นะคะ"}],
 prod_B:[{n:"nar",t:"ใบหยกยื่นรูปถ่ายฟิล์มใบหนึ่งให้ เป็นรูปคุณยืนข้างเวที หลังรูปเขียนเลข 1"},
  {n:"prod_B",f:"happy",t:"ทุกรูปฉันเขียนเลข ใบนี้ใบแรกที่ไม่ใช่รูปเป้าหรือกระสอบ"},
  {n:"prod_B",f:"sad",t:"ที่ผ่านมาฉันเป็นที่สองตลอด เป็นตัวสำรองตลอด"},
  {n:"prod_B",f:"flustered",t:"คุณไม่เคยมองฉันแบบนั้น สัญญากันไหม ต่อไปเราเป็นเพื่อนอันดับหนึ่งของกันและกัน"}],
 pailin:[{n:"nar",t:"ไพลินวางนาฬิกาข้อมือของพ่อลงบนโต๊ะ กดจับเวลา แล้วไม่กดหยุด"},
  {n:"pailin",f:"sad",t:"พ่อสอนสองพี่น้องว่าห้ามรังแกคนที่อ่อนกว่า ฉันทำตามมาทั้งชีวิต แล้วก็จ่ายราคาทุกครั้งค่ะ"},
  {n:"pailin",f:"happy",t:"คุณไม่เคยบอกให้ฉันเบาลงเลยสักครั้ง"},
  {n:"pailin",f:"flustered",t:"สัญญากันข้อเดียวค่ะ วันไหนฉันต้องยืนข้างความถูกต้องคนเดียวอีก ขอให้มีคุณยืนอยู่ข้าง ๆ"}]});
Object.assign(PACT_CH,{
 baibua:[["สัญญา ฉันจะเป็นเส้นยืนให้ใบบัวเสมอ","…ขอบคุณเจ้า หนูจะทอปลายผ้าให้จบ แล้วแบ่งเก็บไว้บ้านเฮาทั้งสองหลังเน้อ"],["งั้นสอนฉันทอผ้าสักแถวสิ","มือผู้จัดการแข็งเหมือนหนูตอนแรกเลยเจ้า… หนูจะสอนจนเป็นผืน"]],
 tabtim:[["สัญญา ล้มเมื่อไหร่ดึงกันขึ้น","แม่นแล้ว! กินจานแรกเลย เผ็ดแค่ไหนก็ต้องกินหมดเด้อ"],["งั้นต่อไปฉันนั่งฟังทับทิมบ่นทุกคืนเลย","โอ๊ย ข้อยบ่นทั้งคืนเด้อ พี่ต้องหลับก่อนแน่นอน ฮ่า ๆ"]],
 chaba:[["ผูกเงื่อนเดียวกันไว้ที่ข้อมือ","…แน่นดี ไม่หลุดแน่"],["สอนฉันผูกเงื่อนนี้หน่อย","ผิดสามรอบแล้ว …ไม่เป็นไร ชบาสอนจนได้"]],
 alicia:[["Promise ไม่มีสคริปต์","Deal! …ฉันจะจำวันนี้ไว้ ไม่ต้องอัดคลิปเลยค่ะ"],["งั้นฉันขอเป็นแฟนคลับอันดับหนึ่ง ในฐานะเพื่อน","แฟนคลับที่ไม่ต้องซื้อบัตร …ที่นั่งแถวหน้าว่างไว้ให้คุณตลอดค่ะ"]],
 prod_B:[["สัญญา เพื่อนอันดับหนึ่ง","…อันดับหนึ่ง ฉันไม่เคยได้ที่หนึ่งมาก่อน จะเก็บไว้ดี ๆ"],["ขอถ่ายรูปเธอเป็นรูปเลข 2 บ้าง","…ได้ แต่ห้ามสั่งให้ยิ้ม"]],
 pailin:[["สัญญา ฉันจะยืนข้างเธอ","…จับเวลาได้สามนาทีพอดี สามนาทีที่ดีที่สุดของปีนี้ค่ะ"],["งัดข้อกันสักตา ถือเป็นพิธีสัญญา","…ฉันไม่ออมมือนะคะ เตรียมแขนไว้เลย"]]});
Object.assign(PACT_MORE,{baibua:"เจ้า…? มะกี้ผู้จัดการพูดว่าอะหยังเจ้า หนูได้ยินบ่ชัด…",tabtim:"ห้ะ! พี่ผู้จัดการเว้าหยังเนี่ย… ข้อยหูอื้อเพราะพริกแน่ ๆ เว้าใหม่แหน่",
  chaba:"…แหลงอีกทีได้ม่าย ชบาฟังไม่ทัน",alicia:"Wait… what? คุณพูดว่าอะไรนะคะ ขอแบบสโลว์โมชันอีกทีค่ะ"});
Object.assign(PACT_TURN,{baibua:"เพื่อนแท้… เจ้า หนูเข้าใจเจ้า หนูดีใจเหมือนกัน ถึงหน้าจะแดงก็เถอะ",tabtim:"เพื่อนแท้… ได้เด้อ! ข้อยเป็นคนเฮฮา แต่คำนี้ข้อยจำบ่ลืมดอก",
  chaba:"…เพื่อนแท้ หรอยดี ชบาเอา",alicia:"Best friend… okay ค่ะ ฉันรับ คำนี้มีค่ากว่าที่คุณคิดนะคะ"});
Object.assign(PACT_DATES,{
 baibua:[[{n:"nar",bg:"camp",t:"ใบบัวพาคุณไปสปาของแม่ที่ท่าเสา กลิ่นลูกประคบหอมไปทั้งศาลา"},{n:"baibua",f:"happy",l:"casual",t:"นักมวยค่ายเฮาฟื้นไวเพราะลูกประคบสูตรแม่เจ้า วันนี้หนูสอนผู้จัดการห่อเอง"},
   {choice:[PC("ห่อให้ใบบัวก่อนลูกหนึ่ง",3,[{n:"baibua",f:"flustered",l:"casual",t:"เบี้ยวหลายเจ้า… แต่หนูจะเก็บไว้ใช้ก่อนไฟต์หน้าเน้อ"}]),PC("ห่อไปฝากครูแดงด้วย เข่าครูจะได้ดีขึ้น",2,[{n:"baibua",f:"happy",l:"casual",t:"ใจดีแท้เจ้า แม่บอกว่าจะห่อเพิ่มให้ครูอีกสิบลูกเลย"}])]}],
  [{n:"nar",bg:"market",t:"งานวัดกลางเมือง มีม้าแคระให้เด็กขี่ ใบบัวหยุดเดินกะทันหัน แล้วหลบไปอยู่ข้างหลังคุณ"},{n:"baibua",f:"flustered",l:"casual",t:"ห้ามบอกทับทิมเน้อเจ้า… หนูกลัวม้า ตั้งแต่น้อยแล้ว"},
   {choice:[PC("ยืนบังให้จนเดินผ่านไป",3,[{n:"baibua",f:"happy",l:"casual",t:"…ผู้จัดการบังมิดเลยเจ้า หนูบ่ได้เห็นม้าสักตัว"}]),PC("ความลับนี้ฉันเก็บไว้ ทับทิมจะไม่มีวันรู้",2,[{n:"baibua",f:"happy",l:"casual",t:"สัญญาแล้วเน้อ ถ้าทับทิมรู้ หนูจะรู้เลยว่าใครบอก"}])]}]],
 tabtim:[[{n:"nar",bg:"market",t:"ตลาดเช้า ทับทิมตั้งครกขายส้มตำ คุณช่วยปอกมะละกอ"},{n:"tabtim",f:"happy",l:"casual",t:"ปอกแบบนี้มะละกอร้องไห้แล้วเด้อพี่!"},
   {choice:[PC("สอนฉันตำให้เป็นสิ",3,[{n:"tabtim",f:"happy",l:"casual",t:"ได้! ครกแรกพริกสิบเม็ด ถ้าพี่บ่ร้องไห้ ข้อยยกครกให้เลย"}]),PC("ฉันเป็นคนเก็บเงินดีกว่า",2,[{n:"tabtim",f:"happy",l:"casual",t:"ดีเด้อ คิดเงินผิดข้อยหักค่าแรงเป็นมะละกอ"}])]}],
  [{n:"nar",bg:"camp",t:"แม่ทับทิมวิดีโอคอลมาจากพิมาย ข้างหลังเป็นกี่ทอผ้าไหม"},{n:"tabtim",f:"happy",l:"casual",t:"แม่! นี่พี่ผู้จัดการ ที่ข้อยเล่าว่าเป็นพี่น้องอีกคนนั่นแหละ"},{n:"nar",t:"แม่ทับทิมพูดอีสานรัวเร็ว แล้วยกผ้าไหมขึ้นให้ดู"},
   {choice:[PC("ไหว้แม่ แล้วชมผ้าว่าสวยมาก",3,[{n:"tabtim",f:"happy",l:"casual",t:"แม่ว่าสิทอผืนหนึ่งให้พี่! ห้ามปฏิเสธเด้อ แม่ทอให้แต่คนในบ้าน"}]),PC("บอกแม่ว่าทับทิมเก่งมากที่ค่าย",2,[{n:"tabtim",f:"flustered",l:"casual",t:"โอ๊ย แม่ไห้แล้ว… พี่อย่าเว้าแบบนี้ต่อหน้าแม่อีกเด้อ ข้อยสิไห้นำ"}])]}]],
 chaba:[[{n:"nar",bg:"camp",t:"พี่ชายชบาวิดีโอคอลมาจากราไวย์ นั่งรถเข็นอยู่ปลายท่าเรือ"},{n:"chaba",f:"happy",l:"casual",t:"พี่ นี่ผู้จัดการ เพื่อนชบา"},{n:"nar",t:"พี่ชายพยักหน้าช้า ๆ \"เอ็งมีเพื่อนแล้วเหรอ\""},
   {choice:[PC("บอกพี่ชายว่าชบาเก่งที่สุดในค่าย",3,[{n:"chaba",f:"flustered",l:"casual",t:"…พี่หัวเราะ ไม่เคยเห็นพี่หัวเราะนานขนาดนี้"}]),PC("ชวนพี่ชายมาดูไฟต์ชบาที่ค่าย",2,[{n:"chaba",f:"happy",l:"casual",t:"…ถ้าพี่มา ชบาจะชนะให้ดู ไม่ต้องห่วง"}])]}],
  [{n:"nar",bg:"market",t:"ร้านตุ๊กตาในตลาด ชบาหยุดยืนหน้าตู้นานผิดปกติ หน้ายังนิ่งเหมือนเดิม"},{n:"chaba",f:"pout",l:"casual",t:"ไม่ได้อยากได้"},
   {choice:[PC("ซื้อตัวที่เธอจ้องให้",3,[{n:"chaba",f:"flustered",l:"casual",t:"…ไม่ได้อยาก แต่จะเก็บไว้"}]),PC("งั้นฉันซื้อไปวางในค่ายให้ทุกคนดู",2,[{n:"chaba",f:"happy",l:"casual",t:"…ดี วางตรงที่ชบามองเห็นนะ"}])]}]],
 alicia:[[{n:"nar",bg:"gym",t:"ตีหนึ่ง อลิเซียเรียกคุณไปห้องซ้อม มาเบลล์กับมินนี่วิดีโอคอลเข้ามาด้วย"},{n:"alicia",f:"happy",l:"casual",t:"ท่าเต้นใหม่ค่ะ ต้องมีคนดูที่ไม่ใช่กล้อง"},
   {choice:[PC("ลุกขึ้นเต้นตามด้วย",3,[{n:"alicia",f:"happy",l:"casual",t:"Oh my god คุณเต้นเหมือนหุ่นยนต์มวย! มินนี่ขำจนตกเก้าอี้แล้วค่ะ"}]),PC("นั่งดูจนจบ แล้วปรบมือดัง ๆ",2,[{n:"alicia",f:"flustered",l:"casual",t:"…Thank you. ไม่มีใครปรบมือแบบนี้ตอนซ้อมเลยค่ะ"}])]}],
  [{n:"nar",bg:"market",t:"หน้าร้านดอกไม้ อลิเซียยืนลังเลอยู่นาน"},{n:"alicia",f:"happy",l:"casual",t:"ทุกวันเกิดแม่ซื้อทานตะวันให้ฉันดอกหนึ่ง ปีนี้ฉันอยากซื้อให้แม่บ้าง ช่วยเลือกหน่อยค่ะ"},
   {choice:[PC("เลือกดอกที่หันหาแดดที่สุด",3,[{n:"alicia",f:"happy",l:"casual",t:"เหมือนที่แม่พูดเลยค่ะ… You remembered."}]),PC("ซื้อทั้งช่อ ให้แม่ครบทุกปีที่ผ่านมา",2,[{n:"alicia",f:"flustered",l:"casual",t:"…I'm gonna cry. ช่อใหญ่ขนาดนี้ แม่ต้องโทรมาแน่ค่ะ"}])]}]],
 prod_B:[[{n:"nar",bg:"market",t:"ร้านล้างฟิล์มเก่าในเมือง ใบหยกรอรูปม้วนแรกที่ถ่ายทั้งค่าย"},{n:"prod_B",f:"happy",l:"casual",t:"ม้วนนี้มีสามสิบหกรูป …สิบรูปมีคุณ ไม่ได้ตั้งใจ"},
   {choice:[PC("อีกยี่สิบหกรูปเป็นใครบ้าง",3,[{n:"prod_B",f:"happy",l:"casual",t:"ทุกคน กะทิ มะลิ ฟ้า… ครูแดงหลับอยู่สองรูป"}]),PC("อัดใหญ่ไปติดผนังค่ายเลย",2,[{n:"prod_B",f:"flustered",l:"casual",t:"…ทั้งผนัง ฉันไม่เคยมีรูปตัวเองบนผนังไหนเลย"}])]}],
  [{n:"nar",bg:"camp",t:"เช้าวันพระ ใบหยกกางกระดาษสีน้ำบนโต๊ะไม้ แล้วยื่นพู่กันอีกด้ามให้คุณ"},{n:"prod_B",f:"happy",l:"casual",t:"วาดด้วยกัน คุณวาดตรงไหนก็ได้ ฉันจะต่อให้เป็นภาพ"},
   {choice:[PC("ปาดสีฟ้ากลางกระดาษ",3,[{n:"prod_B",f:"happy",l:"casual",t:"สีนี้ฉันจะเอาไปผสมกับทุกสีในภาพ"}]),PC("วาดหน้าทุกคนในค่ายแบบเด็ก ๆ",2,[{n:"prod_B",f:"flustered",l:"casual",t:"…ไม่สวยเลย ฉันชอบ จะเก็บไว้"}])]}]],
 pailin:[[{n:"nar",bg:"cafe",t:"ไพลินพาคุณไปร้านกาแฟย่านนิมมาน เปิดแท็บเล็ตตารางบัญชีค่ายเวกเตอร์"},{n:"pailin",f:"happy",l:"casual",t:"สาขาเชียงใหม่ต้องการคนตรวจบัญชีที่ไว้ใจได้ คุณเคยทำบัญชีนี่คะ"},
   {choice:[PC("ตรวจให้ฟรี แลกกับให้เธอเลี้ยงข้าวทุกเดือน",3,[{n:"pailin",f:"happy",l:"casual",t:"ดีลค่ะ ข้าวทุกเดือน ตรวจบัญชีทุกเดือน ฉันได้กำไรนะคะ"}]),PC("สอนพลอยทำบัญชีด้วยเลย สองพี่น้องจะได้ไม่ต้องพึ่งใคร",2,[{n:"pailin",f:"flustered",l:"casual",t:"…พลอยต้องบ่นแน่ แต่ฉันจะจ่ายค่าเรียนให้เองค่ะ"}])]}],
  [{n:"nar",bg:"camp",t:"ไพลินโทรหาพ่อที่โคราช เปิดลำโพงให้คุณฟังด้วย"},{n:"pailin",f:"happy",l:"casual",t:"พ่อคะ นี่เพื่อนหนู… เพื่อนที่ไม่ได้มาจากข้อมูลค่ะ"},{n:"nar",t:"พ่อเงียบไปครู่หนึ่ง แล้วถามว่าเพื่อนคนนี้วิ่งขึ้นเขาไหวไหม"},
   {choice:[PC("บอกพ่อว่าไหว ขอบคุณที่สอนไพลินมาดี",3,[{n:"pailin",f:"flustered",l:"casual",t:"…พ่อบอกว่าจะจับเวลาให้คุณด้วยคนหนึ่ง แปลว่าพ่อนับคุณเป็นคนในบ้านแล้วค่ะ"}]),PC("บอกพ่อว่าไพลินยังแรงเยอะเหมือนเดิม",2,[{n:"pailin",f:"happy",l:"casual",t:"พ่อบอกว่า 'แรงเยอะก็ดีแล้ว ลูกพ่อ' …ฉันไม่ได้ยินประโยคนี้มาสิบปีค่ะ"}])]}]]});
const XFR=["baibua","tabtim","chaba","alicia","prod_B","pailin"];
const xfOn=(G,id)=>{const f=G.F[id];if(!f||isAway(G,id))return false;if(id==="prod_B"||id==="pailin")return typeof xlOn==="function"&&xlOn(G,id);return !!(G.region&&G.region.joined&&G.region.joined[id]!=null&&f.camp==="player");};
for(const id of XFR){
  EVENTS.push({id:"xf60_"+id,look:"casual",bg:"camp",pri:30,when:G=>xfOn(G,id)&&(G.F[id].bond||0)>=60&&(G.F[id].bond||0)<75&&!isLovAny(G,id)&&!platonic(G,id)&&!G.seen["f60_"+id],steps:[{inject:G=>fork60Steps(G,id,"casual")}]});
  EVENTS.push({id:"xpact_"+id,look:"casual",bg:"camp_night",pri:40,when:G=>xfOn(G,id)&&pactDue(G,id),steps:[{inject:G=>pactSteps(G,id)}]});
  [4,10].forEach((wk,k)=>EVENTS.push({id:"xpd_"+id+"_"+k,look:"casual",bg:"camp",pri:25,when:G=>xfOn(G,id)&&isPact(G,id)&&!isLovAny(G,id)&&absWeek(G)-G.pact[id]>=wk&&(k===0||!!G.seen["xpd_"+id+"_0"]),steps:[{inject:G=>lvSteps(PACT_DATES[id][k],null,G,id,false)}]}));}
/* the year-end line for a sworn friend, after her own year-end scene */
const PACT_END={kati:[{n:"kati",f:"happy",l:"casual",t:"ปีหน้าก็ดับไฟยิมพร้อมกันอีกนะคะ หนูไม่ได้ซ้อมเพราะกลัวแล้ว หนูซ้อมเพราะมีคนรออยู่ข้างเวที"}],
 mali:[{n:"mali",f:"happy",l:"casual",t:"ร้านขนมครกของมะลิ โต๊ะริมหน้าต่างจองไว้ให้คุณแล้วนะคะ ในฐานะครอบครัว ไม่ต้องจ่ายสักบาท~"}],
 rin:[{n:"rin",f:"happy",l:"casual",t:"ทุกหน้าในแผนสามปีมีชื่อคุณค่ะ ในช่องเดียวที่ฉันไม่ต้องคำนวณ"}],
 ploy:[{n:"ploy",f:"happy",l:"casual",t:"ปีหน้าวิ่งตีห้าด้วยกันอีกนะ ช้าแค่ไหนก็ได้ ขอแค่วิ่งข้าง ๆ กัน"}],
 fah:[{n:"fah",f:"happy",l:"casual",t:"ยายบอกว่าปีหน้าคืนสิ้นปีต้องมาอีก ไม่ได้ชวนเองนะ! ยายชวน! แต่ฟ้าจะรอหน้าบ้าน"}]};
Object.assign(PACT_END,{baibua:[{n:"baibua",f:"happy",l:"casual",t:"ปีหน้าก็ทอผ้าต่อกันเน้อเจ้า ผืนของเฮายังบ่ทันเสร็จเลย"}],
 tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"ปีหน้าส้มตำจานแรกก็ยังเป็นของพี่เด้อ พี่ผู้จัดการ ข้อยจองไว้แล้ว"}],
 chaba:[{n:"chaba",f:"happy",l:"casual",t:"…ปีหน้า เงื่อนยังแน่นเหมือนเดิม ชบาเช็กแล้ว"}],
 alicia:[{n:"alicia",f:"happy",l:"casual",t:"Happy New Year ค่ะ ปีหน้าเราก็ไม่มีสคริปต์เหมือนเดิมนะคะ"}],
 prod_B:[{n:"prod_B",f:"happy",l:"casual",t:"ปีนี้มีรูปคุณสิบสองใบ ปีหน้าฉันจะเริ่มนับใหม่จากหนึ่ง"}],
 pailin:[{n:"pailin",f:"happy",l:"casual",t:"ปีนี้ฉันจับเวลาไว้หลายอย่างค่ะ ช่วงที่ดีที่สุดมีคุณอยู่ด้วยทุกช่วง"}]});

// ---------- ENDINGS ----------
// v1.50: from year 2 on, the year closes with a recap instead of the story ending
// v1.82.2: year-end memory album — built from what the save already records (fights, honors, joins, pets, festivals, birthdays)
const memSeasonOf=abs=>Math.floor((abs-1)/52)+1,memWeekOf=abs=>((abs-1)%52)+1;
const MEM_BIG=new Set(["ploy","fah","pailin","vector_A","vector_B","prod_A","prod_B"]);
function yearMemories(G,y){const M=[],nm=id=>(G.F[id]&&G.F[id].name)||"";
  for(const h of (G.honors||[]))if(h.season===y&&G.F[h.id])M.push({pri:100,wk:h.week,bg:"hall",txt:`${nm(h.id)}คว้า${honorLabel(h.kind,h.venue)} รุ่น ${h.div}`});
  const joins=(G.joinLog||[]).slice();const fl=G.flags||{};
  if(fl.fahJoinedAbs!=null&&!joins.some(j=>j.id==="fah"))joins.push({id:"fah",season:memSeasonOf(fl.fahJoinedAbs),wk:memWeekOf(fl.fahJoinedAbs)});
  if(fl.ployJoinedAbs!=null&&!joins.some(j=>j.id==="ploy"))joins.push({id:"ploy",season:memSeasonOf(fl.ployJoinedAbs),wk:memWeekOf(fl.ployJoinedAbs)});
  for(const j of joins)if(j.season===y&&G.F[j.id]&&G.F[j.id].camp==="player")M.push({pri:90,wk:j.wk,bg:"camp",txt:`${nm(j.id)}ย้ายเข้ามาอยู่ค่ายศิริชัย`});
  for(const [k,w] of Object.entries(G.lovWk||{}))if(w!=null&&isLov(G,k)&&memSeasonOf(w)===y)M.push({pri:85,wk:memWeekOf(w),bg:"night",txt:`${nm(k)}กับผู้จัดการตกลงคบกัน`});
  const cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const allW=(G.cal||[]).filter(c=>c.res==="W").sort((a,b)=>(a.absWeek||0)-(b.absWeek||0));
  if(allW[0]&&(allW[0].season||1)===y)M.push({pri:78,wk:allW[0].wk,bg:"ring",txt:`ชัยชนะไฟต์แรกของค่าย · ${nm(allW[0].a)}ชนะ${allW[0].bn||"คู่ชก"}`});
  const seenBig=new Set();
  for(const c of cal)if(c.res==="W"&&MEM_BIG.has(c.b)&&!seenBig.has(c.b)){seenBig.add(c.b);M.push({pri:c.b==="ploy"||c.b==="pailin"?82:72,wk:c.wk,bg:"final",txt:`${nm(c.a)}ล้ม${c.bn||nm(c.b)}ได้สำเร็จ`});}
  const ko=cal.filter(c=>c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;if(ko>=3)M.push({pri:50,wk:null,bg:"ring",txt:`ปีนี้ค่ายเราชนะน็อกไป ${ko} ไฟต์`});
  for(const p of (G.pets||[]))if(p.since!=null&&memSeasonOf(p.since)===y)M.push({pri:60,wk:memWeekOf(p.since),bg:"camp",txt:`${p.name}มาเป็นสมาชิกใหม่ของค่าย`});
  const SY=G.seenY||{};
  if(SY.fest_songkran===y)M.push({pri:40,wk:47,bg:"temple",txt:"สงกรานต์ ทั้งค่ายสาดน้ำกันจนครูแดงเปียกทั้งตัว"});
  if(SY.fest_krathong===y)M.push({pri:40,wk:26,bg:"river",txt:"ลอยกระทงด้วยกันริมน้ำ ใครอธิษฐานอะไรไว้ก็ไม่ยอมบอก"});
  if(SY.fest_newyear===y)M.push({pri:38,wk:32,bg:"market",txt:"ฉลองปีใหม่ด้วยกันทั้งค่าย"});
  for(const id of ["kati","mali","rin","ploy","fah"])if(SY["bday_"+id]===y&&G.F[id])M.push({pri:36,wk:bdayWeek(id),bg:"cafe",txt:`วันเกิดของ${nm(id)}`});
  const vr=(G.vecRec||{})[y];if(vr&&vr.w+vr.l>0)M.push({pri:65,wk:null,bg:"hall",txt:`ศึกกับค่ายเวกเตอร์ปีนี้ ศิริชัยชนะ ${vr.w} แพ้ ${vr.l}`});
  return M;}
function pickMemories(M,n){return M.slice().sort((a,b)=>b.pri-a.pri).slice(0,n).sort((a,b)=>(a.wk||99)-(b.wk||99));}
function memStep(m,y){return {n:"nar",bg:m.bg,t:`📷 ${m.wk?`ปีที่ ${y} สัปดาห์ ${m.wk}`:`ปีที่ ${y}`} · ${m.txt}`};}
function yearAlbumSteps(G){const y=G.season||1,mem=pickMemories(yearMemories(G,y),6),cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).filter(h=>h.season===y).length;
  const out=[{n:"nar",bg:"camp",t:`ก่อนถ่ายรูปประจำปี กะทิเปิดสมุดภาพเล่มหนาของค่าย พลิกไปหน้าปีที่ ${y}`}];
  if(mem.length)out.push(...mem.map(m=>memStep(m,y)));else out.push({n:"nar",bg:"gym",t:`📷 ปีที่ ${y} · ปีที่ซ้อมกันเงียบ ๆ ทุกเช้า ไม่มีใครเจ็บหนัก ไม่มีใครถอดใจ`});
  out.push({n:"nar",bg:"camp",t:`สรุปปีที่ ${y}: ชนะ ${w} แพ้ ${l}${hon?` · เกียรติยศ ${hon} รายการ`:""} · นักเรียน ${students(G)} คน · เงินในค่าย ${fmt(G.cash)}`});
  return out;}
// Year 5 closes the main story: one memory per year, totals, and a word for Grandpa Chai
function fiveYearSteps(G){const out=[{n:"nar",bg:"camp",t:"รูปประจำปีห้าใบเรียงกันบนผนังค่าย ทุกคนยืนดูนานกว่าทุกปี"}];
  for(let y=1;y<=5;y++){const top=pickMemories(yearMemories(G,y),1)[0];out.push(top?{...memStep(top,y),t:`🖼️ ปีที่ ${y} · ${top.txt}`}:{n:"nar",bg:"gym",t:`🖼️ ปีที่ ${y} · ปีที่ทุกคนซ้อมด้วยกันทุกเช้า`});}
  const cal=G.cal||[],w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).length;
  const R=roster(G),top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  out.push({n:"nar",bg:"camp",t:`ห้าปีของค่ายศิริชัย: ขึ้นชก ${w+l} ไฟต์ ชนะ ${w} · เกียรติยศ ${hon} รายการ · นักมวยในค่าย ${R.length} คน`});
  out.push({n:"coach",bg:"letter",t:"ห้าปีก่อน ค่ายนี้มีแต่หนี้ หลังคารั่ว กับเด็กผู้หญิงคนเดียวที่ไม่ยอมเลิกซ้อม …ปู่ชัยคงยิ้มอยู่ที่ไหนสักแห่ง"});
  if(R.some(f=>f.id==="kati"))out.push({n:"kati",f:"happy",l:"casual",t:`ปู่คะ ค่ายเราไม่ปิดแล้วนะคะ แล้วก็ไม่ได้เหลือหนูคนเดียวแล้วด้วย`});
  if(top&&top.id!=="kati")out.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}คะ ปีที่หกก็อยู่ด้วยกันแบบนี้นะคะ`});
  return out;}
/* v1.91.543: a year spent winning regional belts and cups used to end with "no trophy this year" */
function rgYear(G,y){const H=(G.honors||[]).filter(h=>(h.season||1)===y&&G.F[h.id]&&G.F[h.id].camp==="player"),c=H.filter(h=>/^rg_/.test(h.kind)).length,b=H.filter(h=>h.kind==="rgbelt").length;
  return c?[{n:"coach",t:`ปีนี้ค่ายเราได้ถ้วยระดับภาคมา ${c} ใบ ตั้งเรียงอยู่ข้างรูปปู่ชัยแล้ว ครูยังมองไม่เบื่อเลย`}]:b?[{n:"coach",t:`ปีนี้ค่ายเราได้เข็มขัดจากต่างจังหวัดมา ${b} เส้น เด็กบ้านเราไปชกให้คนทั้งประเทศเห็นแล้ว`}]:[];}
function yearEndScene(G){const y=G.season||1,R=roster(G),pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  const steps=[{n:"nar",t:`ปลายเดือนพฤษภาคม ปีที่ ${y} ของค่ายศิริชัยปิดฉากลง ทุกคนมายืนเรียงกันหน้าป้ายค่ายเพื่อถ่ายรูปประจำปี`},
    ...rgYear(G,y),
    rgYear(G,y).length&&!pChamp.length?{n:"coach",t:"พรุ่งนี้ตีห้าวิ่งเหมือนเดิม …แต่คืนนี้กินให้อิ่มก่อน"}:pChamp.length?{n:"coach",t:`${pChamp.map(f=>f.name).join(" กับ ")} คว้าแชมป์จังหวัดปีนี้ ถ้วยใบใหม่ไปอยู่ในมุมเกียรติยศข้างรูปปู่ชัยแล้ว`}
      :{n:"coach",t:"ปีนี้เรายังไม่ได้ถ้วย แต่ทุกคนยังอยู่ครบ ยังซ้อมด้วยกันทุกเช้า …ค่ายมวยวัดกันแบบนี้แหละ"},
    G.debt>0?{n:"nar",t:`หนี้ของปู่ชัยยังเหลือ ${fmt(G.debt)} ค่อย ๆ จ่ายกันไปปีต่อปี`}:{n:"nar",t:"ค่ายศิริชัยไม่มีหนี้ติดตัวแล้ว ป้ายค่ายเป็นของทุกคนเต็มตัว"}];
  if(top)steps.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}คะ ปีหน้าก็อยู่ด้วยกันแบบนี้อีกนะคะ`});
  if((G.pets||[]).length)steps.push({n:"nar",t:`${G.pets.map(p=>p.name).join(" ")} ก็ต้องอยู่ในรูปด้วย ใช้เวลาจัดท่าสัตว์เลี้ยงนานกว่าจัดท่าคนอีก`});
  if(typeof loveYearEnd==="function")steps.push(...loveYearEnd(G,y)); /* v1.90.17: the route's year-end lines, and its ending from year 5 */
  steps.push({n:"nar",t:`กล้องตั้งเวลาดังแชะ รูปปีที่ ${y} ถูกแขวนต่อจากรูปปีที่แล้วบนผนังค่าย`});
  steps.unshift(...yearAlbumSteps(G));if(y===5)steps.push(...fiveYearSteps(G));
  return {key:"year",title:pChamp.length?`ปีที่ ${y} · แชมป์อีกครั้ง`:`ปีที่ ${y} · ค่ายยังเดินต่อ`,steps,bg:"camp",look:"casual"};}
function endingScene(G){if(G.casual&&G.ended!=="bankrupt"&&typeof casualEnding==="function")return casualEnding(G); /* v1.91.361 Quick Mode */if((G.season||1)>=2&&G.ended!=="bankrupt")return yearEndScene(G);
  const pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const pFinal=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player");
  const pQual=[...G.qual.A,...G.qual.B].some(id=>G.F[id].camp==="player");
  let key,title,steps=[];
  if(G.ended==="bankrupt"){key="bankrupt";title="ค่ายปิดชั่วคราว";
    steps=[{n:"nar",bg:"camp",t:"เงินในบัญชีติดลบติดต่อกันหลายสัปดาห์ ธนาคารส่งหนังสือยึดที่ดินค่าย"},
      {n:"kati",f:"sad",t:"…ไม่เป็นไรค่ะ หนูจะไปชกงานวัดหาเงินก่อน แล้วสักวันเราจะกลับมาเปิดค่ายนี้ใหม่"},
      {n:"nar",t:"ป้าย 'ศิริชัย' ถูกปลดลง แต่กะทิเก็บมันไว้ใต้เตียง ทุกคืนเธอยังพันมือและซ้อมต่อ"}];}
  else if(pChamp.length){key="champion";title="แชมป์จังหวัด!";
    steps=[{n:"nar",bg:"ring",t:`เสียงกลองดังสนั่นเวที ${pChamp.map(f=>f.name).join(" และ ")} ชูเข็มขัดแชมป์จังหวัด ค่ายมวยศิริชัยกลับมาอยู่บนแผนที่อีกครั้ง`},
      {n:"coach",t:"ปู่ชัย… ท่านเห็นไหม หลานท่านทำได้แล้ว"},
      {n:pChamp[0].id,f:"happy",t:"เราทำได้แล้วค่ะ! ค่ายของพวกเรา!"}];}
  else if(pFinal||pQual){key="growth";title="พลาดแชมป์ แต่ค่ายเติบโต";
    steps=[{n:"nar",bg:"camp",t:"ปีนี้ไม่มีเข็มขัดแชมป์ แต่ชื่อค่ายศิริชัยถูกพูดถึงอีกครั้งในวงการมวยจังหวัด"},
      {n:"kati",f:"happy",t:"ปีหน้าเราจะไปไกลกว่านี้ค่ะ หนูสัญญา"}];}
  else {key="survive";title="รักษาค่ายไว้ได้อย่างยากลำบาก";
    steps=[{n:"nar",bg:"camp",t:"ค่ายยังเปิดอยู่ หนี้ยังไม่หมด ผลงานยังไม่ดี แต่ไฟในค่ายยังไม่ดับ"},
      {n:"kati",f:"happy",t:"ปีแรกมันยากที่สุดค่ะ ปีหน้ามันต้องดีกว่านี้แน่ ๆ"}];}
  if(key!=="bankrupt"&&typeof personalEnding==="function")steps.push(...personalEnding(G));
  if(G.harem&&key!=="bankrupt")steps.push(...haremYearEnd(G));
  else if(romFirst(G)&&key!=="bankrupt")steps.push({n:romFirst(G),f:"flustered",t:{kati:"ปีหน้า… ก็อยู่ด้วยกันแบบนี้นะคะ ทั้งในค่าย และนอกค่าย",mali:"ปีใหม่นี้ หนูจะพาคุณไปบ้านหนูนะคะ แม่อยากเจอ~",
    rin:"ฉันวางแผนปีหน้าไว้แล้วค่ะ มีชื่อคุณอยู่ทุกหน้าเลย",ploy:"ปีหน้าเราก็ยังเป็นคู่แข่ง… และเป็นคนสำคัญของกันและกัน",fah:"ปีหน้าก็ยังต้องเลี้ยงไส้กรอกฟ้าอยู่นะ ตลอดไปเลย!"}[romFirst(G)]});
  steps.push(...y1Close(G,key));
  steps.push(...season2Hooks(G,key));
  steps.push(...y1Tease(G,key));
  return {key,title,steps};
}

// v1.5: face-off before a canon vs canon fight (angry portraits), once per opponent per stage
const TAUNTS={
 kati_fah:[["fah","มาจนได้นะ ลูกศิษย์ค่ายร้าง คืนนี้ฉันจะทำให้แกจำชื่อพยัคฆ์ทองไปจนตาย"],["kati","ค่ายเราไม่ได้ร้างแล้ว! แล้วคนที่ต้องจำชื่อ… คือเธอต่างหาก ศิริชัย!"]],
 kati_ploy:[["ploy","กะทิ หมัดเธอดี แต่ใจร้อนเกินไป คืนนี้พี่จะสอนให้ว่าโคราชเขาชกกันยังไง"],["kati","สอนได้ก็ลองดูค่ะพี่พลอย! หนูไม่ใช่เด็กที่ยืนให้ต่อยอีกแล้ว!"]],
 mali_fah:[["fah","เด็กไชยาขี้แย ยังจะกล้าขึ้นมาอีกเหรอ ระวังดอกไม้บนหัวร่วงล่ะ"],["mali","อย่ามาดูถูกกันนะ! ป้อง ปัด ปิด เปิด… หนูจะเปิดให้เธอเห็นดาวเลย!"]],
 mali_ploy:[["ploy","มะลิ ท่าไชยาเธอสวย แต่สวยอย่างเดียวชนะไม่ได้"],["mali","งั้นวันนี้หนูจะชนะแบบสวย ๆ ให้พี่ดูค่ะ!"]],
 rin_fah:[["fah","ยัยแว่น มาชกเองเลยเหรอ สเปรดชีตแกบอกไหมว่าจะโดนน็อกยกไหน"],["rin","บอกค่ะ ยกสาม… ของเธอ ความน่าจะเป็นเจ็ดสิบสองเปอร์เซ็นต์"]],
 rin_ploy:[["ploy","รินที่เคยเป็นทีมงานค่ายพี่… ไม่คิดว่าจะได้ยืนคนละมุม"],["rin","ฉันคิดไว้นานแล้วค่ะ และวางแผนไว้แล้วด้วยว่าจะชนะยังไง"]],
};
function tauntScene(G,me,op){const T=TAUNTS[`${me}_${op}`];if(!T)return null;
  return [{n:"nar",t:vary("face",["กลางเวที สองนักมวยเดินมาประจันหน้ากันก่อนเสียงปี่ชวาจะเริ่ม","กรรมการเรียกทั้งคู่มากลางเวที ระยะห่างไม่ถึงคืบ","ไฟสปอตไลต์ส่องลงกลางเวที สองนักมวยจ้องตากันไม่มีใครยอมหลบ","ก่อนชกคนดูเงียบกริบ สองนักมวยเดินมาเจอกันกลางเวที"])},
    {n:T[0][0],f:"angry",l:"fight",t:T[0][1]},{n:T[1][0],f:"angry",l:"fight",with:T[0][0],t:T[1][1]},
    {n:"nar",t:vary("face2",["เสียงเชียร์ดังลั่น กรรมการเรียกทั้งคู่กลับมุม","กรรมการแทรกตัวเข้ามาแยก ต่างคนต่างเดินกลับมุมโดยไม่ละสายตา","โฆษกตะโกนแข่งกับเสียงเชียร์ สองคนหันหลังกลับมุมพร้อมกัน","คนดูส่งเสียงฮือ กรรมการต้องยกมือแยกทั้งคู่ออกจากกัน"])}];}

// ---------- v1.7: mid-season dilemmas (one decision, real trade-offs, each once) ----------
const DILEMMAS=[
 {id:"d_sponsor",from:10,to:40,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"เจ้าของร้านทองในตลาดเดินเข้ามาในค่าย ยื่นซองสีแดงให้"},
  {n:"coach",t:"เขาจะสปอนเซอร์ ฿15,000 แลกกับให้นักมวยเราไปชกโชว์งานเปิดร้านสาขาใหม่ เหนื่อยแน่ แต่เงินก้อนนี้ไม่น้อยนะ"},
  {choice:[{t:"รับ เงินสำคัญ (+฿15,000 · ทุกคนล้า +15)",fx:G=>{G.cash+=15000;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+15));add(G,"kati","morale",-4);},then:[{n:"kati",f:"pout",l:"train",t:"ชกโชว์หน้าร้านทอง… ก็ได้ค่ะ เพื่อค่าย"}]},
   {t:"ปฏิเสธ ไม่อยากให้นักมวยล้า (ชื่อเสียง +0.5)",fx:G=>{G.rep+=.5;add(G,"kati","trust",4);},then:[{n:"kati",f:"happy",l:"train",t:"ขอบคุณที่คิดถึงพวกเราก่อนนะคะ"}]}]}]},
 {id:"d_roof",from:12,to:44,need:G=>!(G.seen&&G.seen.h_roof),bg:"gym",look:"train",steps:[
  {n:"nar",t:"พายุเข้าเมื่อคืน หลังคาลานซ้อมฝั่งตะวันออกรั่วเป็นทาง น้ำหยดลงกลางเวที"},
  {n:"coach",t:"ซ่อมทันทีต้องใช้ ฿6,000 ถ้าปล่อยไว้ พื้นลื่น ซ้อมไม่เต็มที่ ค่ายก็ดูโทรมลง"},
  {choice:[{t:"ซ่อมเลย (-฿6,000)",fx:G=>{G.cash-=6000;},then:[{n:"coach",t:"ดี ของแบบนี้ปล่อยไว้มีแต่จะแพงขึ้น"}]},
   {t:"รอไปก่อน (ค่ายโทรมลง · กำลังใจ -5)",fx:G=>{G.camp.beauty=Math.max(0,G.camp.beauty-2);roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"kati",f:"pout",l:"train",t:"ซ้อมไปลื่นไป… ไม่เป็นไรค่ะ หนูทนได้"}]}]}]},
 {id:"d_bet",from:16,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"),bg:"night",look:"fight",steps:[
  {n:"nar",t:"ชายใส่แว่นดำมายืนรอหน้าค่ายตอนสามทุ่ม เขาพูดเบา ๆ ว่ามาจากโต๊ะพนันในเมือง"},
  {n:"nar",t:"\"ไฟต์หน้าให้นักมวยคุณแพ้ยกสาม ผมจ่ายสองหมื่น ไม่มีใครรู้\""},
  {choice:[{t:"ไล่ออกไปจากค่าย (ชื่อเสียง +1)",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",5));},then:[{n:"coach",t:"ปู่ชัยเคยไล่คนแบบนี้ไปมาแล้วสามคน ครูดีใจที่เราเหมือนท่าน"}]},
   {t:"รับเงิน (+฿20,000 · ชื่อเสียง -4 · ความเชื่อใจลดหนัก)",fx:G=>{G.cash+=20000;G.rep=Math.max(0,G.rep-4);roster(G).forEach(f=>{add(G,f.id,"trust",-15);add(G,f.id,"morale",-10);});G.flags.tookBribe=true;},then:[{n:"kati",f:"sad",l:"fight",t:"…หนูได้ยินหมดแล้วนะคะ หนูไม่คิดเลยว่าค่ายเราจะ…"}]}]}]},
 {id:"d_tv",from:14,to:42,need:G=>G.rep>=14,bg:"camp",look:"train",steps:[
  {n:"nar",t:"ทีมงานรายการสารคดีท้องถิ่นโทรมา ขอมาถ่ายชีวิตในค่ายมวยหญิงสามวัน"},
  {choice:[{t:"ให้ถ่าย (ชื่อเสียง +1.5 · ทุกคนล้า +6)",fx:G=>{G.rep+=1.5;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+6));},then:[{n:"kati",f:"flustered",l:"train",t:"ตะ… ต้องยิ้มให้กล้องด้วยเหรอคะ หนูยิ้มไม่เป็น!"}]},
   {t:"ปฏิเสธ อยากให้ซ้อมเงียบ ๆ",fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+2));},then:[{n:"coach",t:"ก็ดี ค่อยให้เขามาถ่ายตอนเราเป็นแชมป์"}]}]}]},
 {id:"d_mali_leave",from:12,to:40,need:G=>G.F.mali.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"mali",f:"sad",l:"casual",t:"เจ้าของค่ายคะ… แม่โทรมาบอกว่าข้าวที่นาสุกแล้ว ไม่มีคนช่วยเกี่ยว หนูขอลากลับบ้านสัปดาห์นึงได้ไหมคะ"},
  {choice:[{t:"ไปเถอะ ครอบครัวสำคัญ (มะลิพักทั้งสัปดาห์)",fx:G=>{const f=G.F.mali;f.plan.preset="rest";f.fatigue=0;add(G,"mali","bond",5);add(G,"mali","trust",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"ขอบคุณค่ะ! หนูจะเอาข้าวใหม่มาฝากทั้งค่ายเลย~"}]},
   {t:"ช่วงนี้สำคัญ ขอให้อยู่ซ้อมก่อน",fx:G=>{add(G,"mali","morale",-12);add(G,"mali","bond",-3);},then:[{n:"mali",f:"sad",l:"casual",t:"ค่ะ หนูเข้าใจ"}]}]}]},
 {id:"d_rin_poach",from:20,to:44,need:G=>G.F.rin.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"nar",t:"รินวางจดหมายฉบับหนึ่งบนโต๊ะ ค่ายพยัคฆ์ทองเสนอค่าจ้างให้เธอกลับไปเป็นนักวิเคราะห์ เงินเดือนสามเท่า"},
  {n:"rin",f:"happy",l:"casual",t:"ฉันแค่อยากให้คุณรู้ไว้ค่ะ ไม่ได้มาขอขึ้นเงินเดือน"},
  {choice:[{t:"ถามเธอตรง ๆ ว่าอยากอยู่ที่ไหน",fx:G=>{add(G,"rin","bond",5);add(G,"rin","trust",6);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ที่นี่ค่ะ ตัวเลขบอกว่าที่นี่โตเร็วกว่า …และไม่ใช่แค่ตัวเลขด้วย"}]},
   {t:"ขึ้นค่าจ้างให้สู้ (+฿1,000/สัปดาห์)",fx:G=>{G.F.rin.wage+=1000;add(G,"rin","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"ฉันบอกแล้วว่าไม่ได้มาขอเงิน… แต่ก็ขอบคุณค่ะ"}]}]}]},
 {id:"d_poor_kid",from:9,to:46,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"เด็กผู้หญิงผอม ๆ คนหนึ่งยืนเกาะรั้วทุกเย็น วันนี้เธอกล้าเดินเข้ามาถามว่าเรียนฟรีได้ไหม"},
  {choice:[{t:"ให้เรียนฟรี (ชื่อเสียง +0.8)",fx:G=>{G.rep+=.8;add(G,"kati","bond",3);},then:[{n:"kati",f:"happy",l:"train",t:"หนูสอนเองค่ะ! เหมือนตอนที่ค่ายนี้รับหนูมาเลย"}]},
   {t:"ค่ายยังไม่พร้อมรับฟรี",fx:G=>{},then:[{n:"kati",f:"happy",l:"train",t:"ค่ะ หนูจะแอบสอนตอนพักเที่ยงแล้วกัน"}]}]}]},
 {id:"d_fah_night",from:24,to:46,need:G=>G.F.fah.met,bg:"night",look:"casual",steps:[
  {n:"nar",t:"ห้าทุ่ม มีเสียงเคาะประตูค่าย ฟ้ายืนอยู่หน้าประตู ตัวสั่น ปากซีด"},
  {n:"fah",f:"sad",l:"casual",t:"เถ้าแก่สั่งลดน้ำหนักสามโลในห้าวัน… ขอยืมลานซ้อมคืนนี้หน่อย ที่ค่ายฟ้ามีคนจับตาดู"},
  {choice:[{t:"ให้เข้ามา และต้มข้าวต้มให้กิน",fx:G=>{add(G,"fah","bond",6);add(G,"kati","bond",-2);},then:[{n:"fah",f:"flustered",l:"casual",t:"…นายนี่มันบ้า ช่วยคู่แข่งทำไม …ขอบใจ"},{n:"kati",f:"pout",l:"casual",with:"fah",t:"ข้าวต้มของหนูนะนั่น!"}]},
   {t:"ไม่ยุ่งเรื่องค่ายอื่น",fx:G=>{add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",l:"casual",t:"ฮึ ก็ได้ ไม่ได้หวังอะไรอยู่แล้ว"}]}]}]},
 {id:"d_ankle",from:8,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2),bg:"gym",look:"train",steps:[
  {n:"nar",t:G=>{const b=G.bookings.find(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2);G.tmpAnkle=b.a;return `${G.F[b.a].name}เดินกะเผลกหลังซ้อมเช้า ข้อเท้าซ้ายบวมนิดหน่อย ไฟต์อยู่อีกไม่ถึงสองสัปดาห์`;}},
  {choice:[{t:"ฝืนชกตามกำหนด (ล้า +15)",fx:G=>{const f=G.F[G.tmpAnkle];f.fatigue=Math.min(100,f.fatigue+15);add(G,f.id,"morale",4);},then:[{n:"coach",t:"พันเทปให้แน่น แล้วอย่าเตะขาซ้ายเยอะ"}]},
   {t:"ให้พัก ถอนไฟต์ (ชื่อเสียง -1)",fx:G=>{const id=G.tmpAnkle;G.bookings=G.bookings.filter(b=>b.a!==id);G.rep=Math.max(0,G.rep-1);add(G,id,"trust",8);G.F[id].plan.preset="rest";},then:[{n:"coach",t:"ตัดสินใจถูก ร่างกายนักมวยมีชีวิตเดียว"}]}]}]},
];
// v1.7: recurring NPC rivals — a line of personality before the bell
const PERSONA={
 "จันทร์เพ็ญ ต.ประเสริฐ":{tag:"แชมป์เก่าตำบล ปากจัด",line:"ค่ายร้างกลับมาเปิดได้ด้วยเหรอ เดี๋ยวพี่ปิดให้อีกรอบ"},
 "แพรวา ศิษย์ครูหน่อง":{tag:"มวยฝีมือ สุภาพ",line:"ขอให้เป็นไฟต์ที่ดีนะคะ ครูหน่องฝากความคิดถึงถึงครูแดงด้วย"},
 "มุกดา เกียรติสยาม":{tag:"สายโชว์ ชอบเล่นกับกองเชียร์",line:"กล้องอยู่ตรงไหน! วันนี้ต้องน็อกให้สวย ๆ"},
 "เพชรดาว ลูกแม่ปิง":{tag:"สาวเชียงใหม่ ใจสู้",line:"แม่ปิงไม่เคยหยุดไหล ฉันก็ไม่เคยถอย!"},
 "น้ำผึ้ง ส.วิไลพร":{tag:"หน้าใหม่ ขี้ตื่นเต้น",line:"ขะ… ขอฝากตัวด้วยค่ะ! ห้ามเบามือนะคะ!"},
 "สายฟ้า ว.วันทวี":{tag:"ความเร็วอันดับหนึ่งของอำเภอ",line:"ตามฉันให้ทันก่อนเถอะ แล้วค่อยคิดเรื่องชนะ"},
 "มุกดา เพชรยินดี":{tag:"เย็นชา ไม่เคยยิ้ม",line:"…"},
 "บุษบา แสงทองยิม":{tag:"แชมป์รุ่น B ปีก่อน",line:"เข็มขัดเส้นนั้นยังอยู่ที่ค่ายฉัน และจะอยู่ต่อไป"},
 "ใบเตย ส.เมืองเหนือ":{tag:"สายเข่า ตัวสูง",line:"ระยะของฉัน… เธอเข้ามาไม่ถึงหรอก"},
 "ขวัญข้าว ช.ชัยวัฒน์":{tag:"ลูกชาวนา ทรหด",line:"ฉันเกี่ยวข้าวมาทั้งปี แค่นี้ไม่เหนื่อยหรอก"},
};
const DEBT_CLEAR_SCENE=[
 {n:"nar",bg:"camp",t:"ใบเสร็จฉบับสุดท้ายจากสหกรณ์ถูกวางไว้บนหิ้ง ข้างรูปถ่ายเก่าของปู่ชัย"},
 {n:"coach",t:"หนี้ที่ปู่ชัยแบกมาสามปี… หมดแล้วนะ ท่านคงหัวเราะลั่นอยู่บนนั้น"},
 {n:"kati",f:"sad",l:"casual",with:"coach",t:"คุณปู่คะ… หนูไม่เป็นภาระของค่ายแล้วนะคะ"},
 {n:"kati",f:"flustered",l:"casual",t:"ขอบคุณนะคะ เจ้าของค่าย …ขอบคุณจริง ๆ"}];

// ================= v1.12 mid-season events (weeks 20–43) =================
const R_ALL=(G,fn)=>roster(G).forEach(fn);
EVENTS.push(
 {id:"open_day",look:"fight",when:G=>G.week>=22,bg:"gym",steps:[
  {n:"nar",t:"เช้าวันอาทิตย์ เด็ก ๆ ในซอยมายืนเกาะรั้วค่ายกันเต็ม ผู้ปกครองบางคนถือโทรศัพท์ถ่ายคลิป"},
  {n:"kati",f:"surprised",t:G=>y1Qual(G)?"เจ้าของค่ายคะ! คนมาดูเราซ้อมเยอะกว่าทุกวันเลย ตั้งแต่เราชนะรอบตำบลมา":"เจ้าของค่ายคะ! คนมาดูเราซ้อมเยอะกว่าทุกวันเลย ทั้งที่รอบตำบลเราเพิ่งตกรอบเอง"},
  {n:"coach",t:"จะเปิดค่ายให้เข้ามาลองชกฟรีสักวันก็ได้ เหนื่อยหน่อย แต่ได้ใจคนแถวนี้"},
  {choice:[{t:"เปิดค่ายวันเด็กมวย (ชื่อเสียง +1 · นักมวยล้า +8)",fx:G=>{G.rep+=1;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+8));add(G,"kati","morale",5);},
      then:[{n:"kati",f:"happy",t:"ทุกคนตั้งการ์ดแบบนี้นะ! ยกมือขึ้น~ เก่งมาก!"},{n:"nar",t:"ตกเย็น มีผู้ปกครองสามคนมาถามเรื่องคอร์สเรียนประจำ"}]},
    {t:"ขอโทษทุกคน ช่วงนี้ต้องโฟกัสซ้อม (กำลังใจ +3)",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+3)),then:[{n:"kati",f:"happy",t:"ไว้เราได้แชมป์ แล้วค่อยเปิดค่ายใหญ่ ๆ เลยนะคะ"}]}]}]},

 {id:"storm",look:"fight",when:G=>G.week>=25,bg:"night",steps:[
  {n:"nar",t:"พายุเข้ากลางดึก ลมแรงจนหลังคาสังกะสีส่งเสียงดังเหมือนจะปลิว น้ำเริ่มไหลเข้าลานซ้อม"},
  {n:"kati",f:"surprised",t:"ห้ะ! กระสอบทรายโดนน้ำหมดแล้ว! ช่วยกันยกขึ้นที่สูงเร็วค่ะ!"},
  {n:"coach",t:"ปีก่อน ๆ น้ำไม่เคยเข้ามาถึงตรงนี้ ถ้าไม่ซ่อมรางน้ำ เดี๋ยวก็เป็นอีก"},
  {choice:[{t:"จ้างช่างซ่อมรางน้ำทันที (−฿6,000 · ค่ายสวยขึ้น)",fx:G=>{G.cash-=6000;G.camp.beauty=Math.min(10,G.camp.beauty+1);},then:[{n:"nar",t:"ช่างมาตั้งแต่เช้า ค่ายแห้งภายในวันเดียว"}]},
    {t:"ชวนคนในซอยมาช่วยกัน (ฟรี · ชื่อเสียง +0.5 · ทุกคนล้า +6)",fx:G=>{G.rep+=.5;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+6));add(G,"kati","bond",3);},
      then:[{n:"nar",t:"ลุงร้านข้าวมันไก่ ป้าร้านส้มตำ และเด็ก ๆ ในซอยมาช่วยตักน้ำกันจนสว่าง"},{n:"kati",f:"happy",t:"ค่ายเรา… มีคนรักเยอะกว่าที่หนูคิดอีกนะคะ"}]}]}]},

 {id:"temple_fair_fight",look:"fight",when:G=>G.week>=29,bg:"fair",steps:[
  {n:"nar",t:"วัดใกล้ค่ายจัดงานประจำปี เจ้าอาวาสส่งคนมาเชิญค่ายศิริชัยไปชกโชว์บนเวทีงานวัด"},
  {n:"coach",t:"สมัยปู่ชัย ค่ายเราชกงานนี้ทุกปี ไม่ได้เงินเยอะ แต่คนทั้งตำบลจำชื่อค่ายได้"},
  {choice:[{t:"รับชกโชว์ (ชื่อเสียง +1.2 · +฿2,000 · ล้า +10)",fx:G=>{G.rep+=1.2;G.cash+=2000;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+10));},
      then:[{n:"nar",t:"เสียงปี่กลองดังทั่วลานวัด คนดูโห่ร้องทุกครั้งที่นักมวยค่ายศิริชัยออกอาวุธ"},{n:"kati",f:"happy",t:"เวทีงานวัดนี่แหละค่ะ ที่หนูชกครั้งแรกในชีวิต!"}]},
    {t:"ส่งแค่ครูแดงไปไหว้ครูโชว์ (ชื่อเสียง +0.5)",fx:G=>{G.rep+=.5;},then:[{n:"coach",t:"แก่แล้วยังรำได้ไม่ตกนะ ใครว่าครูรำไม่สวย ลองมาดู"}]}]}]},

 {id:"kati_knee",look:"fight",when:G=>G.week>=31&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"หลังเลิกซ้อม คุณเห็นกะทินั่งพันเข่าข้างเดิมอยู่คนเดียวที่มุมค่าย"},
  {n:"kati",f:"surprised",t:"อ๊ะ! เจ้าของค่าย… ไม่มีอะไรค่ะ แค่ตึง ๆ นิดหน่อย"},
  {n:"coach",t:"เข่าข้างที่เคยผ่าตัด ถ้าฝืนตอนนี้ อาจไม่ได้ชกทั้งฤดูกาล"},
  {choice:[{t:"ให้พักสองสัปดาห์ ไม่ต้องเถียง (ความเชื่อใจ +6 · ล้า −20)",fx:G=>{const f=G.F.kati;f.fatigue=Math.max(0,f.fatigue-20);add(G,"kati","trust",6);f.plan.preset="rest";},
      then:[{n:"kati",f:"sad",t:"…ก็ได้ค่ะ แต่หนูจะนั่งดูทุกคนซ้อมนะ ห้ามไล่หนูกลับบ้าน"}]},
    {t:"เชื่อใจเธอ ให้ซ้อมต่อแต่ลดความหนัก (กำลังใจ +6)",fx:G=>{add(G,"kati","morale",6);G.F.kati.plan.intensity="light";},
      then:[{n:"kati",f:"happy",t:"ขอบคุณที่เชื่อหนูนะคะ หนูจะไม่ฝืนเกินตัว สัญญา!"}]}]}]},

 {id:"ploy_doubt",look:"casual",when:G=>G.week>=33&&G.F.ploy.met&&G.F.ploy.camp!=="player",bg:"river",steps:[
  {n:"nar",t:"ริมแม่น้ำตอนพลบค่ำ คุณเจอพลอยนั่งอยู่คนเดียว ถุงมือมวยวางข้างตัว"},
  {n:"ploy",f:"sad",t:"เถ้าแก่บอกว่าถ้าปีนี้ไม่ได้แชมป์ จะเปลี่ยนกัปตันค่าย… สิบปีที่ฉันให้ค่ายนั้นมา มันมีค่าแค่ไฟต์เดียวเหรอ"},
  {choice:[{t:"คุณค่าของเธอไม่ได้อยู่ที่เข็มขัดแชมป์",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",t:"…พูดแบบนี้กับคู่แข่ง ไม่กลัวฉันชนะเหรอคะ"}]},
    {t:"งั้นก็ชนะให้เขาเห็นสิ แต่ไม่ใช่เพื่อเขา เพื่อตัวเธอเอง",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","morale",8);},then:[{n:"ploy",f:"happy",t:"เพื่อตัวเอง… ไม่มีใครเคยบอกฉันแบบนั้นเลย ขอบคุณค่ะ"}]}]}]},

 {id:"daeng_past",look:"fight",when:G=>G.week>=35,bg:"night",steps:[
  {n:"nar",t:"คืนนั้นครูแดงนั่งเช็ดมงคลเก่าสีซีดอยู่ใต้ไฟดวงเดียวของค่าย"},
  {n:"coach",t:"มงคลนี้ปู่ชัยสวมให้ครูวันชิงแชมป์จังหวัด ตอนครูยังหนุ่ม คืนนั้นเข่าครูพัง แต่ครูไม่เคยเสียใจที่ได้ขึ้นชก"},
  {n:"coach",t:"ไหว้ครูไม่ใช่แค่ท่ารำสวย ๆ มันคือการบอกตัวเองว่า เราไม่ได้ชกคนเดียว"},
  {choice:[{t:"ขอให้ครูสอนท่ารำไหว้ครูให้ทุกคน (กำลังใจทุกคน +6)",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+6)),then:[{n:"nar",t:"สัปดาห์นั้นทุกคนซ้อมรำ \"พรหมสี่หน้า\" ทุกเช้าก่อนวิ่ง"}]},
    {t:"ขอให้ครูเก็บมงคลนี้ไว้ให้นักมวยที่ขึ้นชิงแชมป์ (ความเชื่อใจทุกคน +4)",fx:G=>R_ALL(G,f=>f.trust=Math.min(100,f.trust+4)),then:[{n:"coach",t:"…ได้ ถ้าปีนี้มีคนของเราขึ้นชิง ครูจะสวมให้ด้วยมือนี้เอง"}]}]}]},

 {id:"buyout",look:"fight",when:G=>G.week>=37,bg:"gym",steps:[
  {n:"nar",show:[{id:"npc:tiger_boss"}],t:"รถเก๋งสีทองจอดหน้าค่าย เถ้าแก่ค่ายพยัคฆ์ทองเดินเข้ามาพร้อมซองสีน้ำตาลหนาเตอะ"},
  {n:"nar",t:"\"ห้าแสน ผมซื้อชื่อค่ายนี้ นักมวยย้ายไปอยู่กับผม ได้เงินเดือนสองเท่า คุณก็ได้ปลดหนี้ ทุกคนแฮปปี้\""},
  {n:"kati",f:"angry",t:"…"},
  /* v1.91.526: the debt is her knee — she hears the price and blames herself */
  {inject:G=>G.debt>0&&evSeen({id:"debt_visit"})&&inCamp(G,"kati")?[{n:"kati",f:"sad",t:"ห้าแสน… ปลดหนี้ปู่ได้หมดเลยนะคะ"},{n:"kati",f:"sad",t:"ถ้าไม่ใช่เพราะเข่าหนู ค่ายก็ไม่ต้องมายืนฟังเขาพูดแบบนี้"}]:[]},
  {choice:[{t:"ค่ายนี้ไม่ขาย (กำลังใจทุกคน +10 · ความเชื่อใจ +5)",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,f.trust+5);}),
      then:[{n:"kati",f:"happy",t:"ได้ยินไหมคะเถ้าแก่! ค่ายศิริชัยไม่ขาย! เชิญกลับได้เลยค่ะ!"}]},
    {t:"ขอคิดดูก่อน (ได้ ฿10,000 ค่าเสียเวลา · ความเชื่อใจทุกคน −6)",fx:G=>{G.cash+=10000;R_ALL(G,f=>f.trust=Math.max(0,f.trust-6));},
      then:[{n:"kati",f:"sad",t:"…เจ้าของค่ายจะขายค่ายเราจริง ๆ เหรอคะ"},{n:"nar",t:"คุณคืนซองในวันรุ่งขึ้น แต่ความเงียบในค่ายยังอยู่ไปอีกหลายวัน"}]}]}]},

 {id:"songkran",look:"casual",when:G=>G.week>=47&&(G.season||1)===1,bg:"songkran",steps:[
  {n:"nar",t:"สงกรานต์มาถึง ค่ายหยุดซ้อมครึ่งวัน ทุกคนรดน้ำดำหัวครูแดงด้วยน้ำอบไทยหอม ๆ"},
  {n:"coach",t:"ขอให้ทุกคนแข็งแรง ไม่เจ็บไม่ป่วย ชกให้สมศักดิ์ศรีค่ายศิริชัย…"},
  {n:"nar",t:"ป้าแดงถือขันเงินเดินออกมาจากร้าน รดน้ำที่มือกะทิเป็นคนแรก เหมือนที่ย่าเคยทำทุกปี วันนี้วันเกิดกะทิด้วย"},
  {n:"kati",f:"flustered",t:"ป้าแดงขอให้หนูไม่เจ็บตัวทุกปีเลยค่ะ …ปีนี้หนูจะพยายามทำให้พรป้าได้ผลนะ"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"happy",t:"สาดเสร็จแล้วรีบเช็ดตัวนะคะ~ ทุ่มนึงละครหลังข่าวตอนจบ! พระเอกจะขอแต่งงานไหมไม่รู้!"}]:[]},
  {n:"kati",f:"happy",t:"พิธีจบแล้วนะคะ ทีนี้ก็— สาดน้ำ!!!"},
  {choice:[{t:"สาดกลับเต็มขัน (ทุกคนกำลังใจ +8 · ล้า −10)",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.max(0,f.fatigue-10);}),
      then:[{n:"kati",f:"flustered",t:"เย็นจนหนาวเลยค่ะ! แต่… สนุกที่สุดในรอบปีเลย"}]},
    {t:"หลบหลังครูแดง (ครูแดงเปียกแทน)",fx:G=>{add(G,"kati","bond",3);},then:[{n:"coach",t:"เฮ้ย! …เจ้าของค่าย! เดี๋ยวเถอะ!"},{n:"kati",f:"happy",t:"ฮ่า ๆ ๆ ครูแดงเปียกทั้งตัวเลย!"}]}]}]}
);

// ================= v1.12 date twists — something unexpected on some outings =================
const DATE_TWISTS=[
 {id:"rain",t:f=>`จู่ ๆ ฝนก็เทลงมา คุณกับ${f.name}วิ่งไปหลบใต้ชายคาร้านเดียวกัน ไหล่ชิดกันโดยไม่ได้ตั้งใจ`,
  choice:[{t:"ถอดเสื้อคลุมให้เธอคลุมหัว",sc:3,rep:"…ขอบคุณค่ะ ตัวคุณเปียกแทนแล้วนะ"},{t:"ชวนวิ่งฝ่าฝนกลับไปด้วยกัน",sc:2,rep:"บ้าที่สุด! แต่ก็… สนุกดีนะ"}]},
 {id:"fan",t:f=>`เด็กผู้หญิงคนหนึ่งวิ่งเข้ามาขอลายเซ็น${f.name} "หนูดูไฟต์พี่ทุกครั้งเลยค่ะ!"`,
  choice:[{t:"ถ่ายรูปให้ทั้งสองคน",sc:3,rep:"มีแฟนคลับด้วยแฮะ… ตื่นเต้นจนมือสั่นเลย"},{t:"บอกเด็กว่าพี่เขากำลังพักผ่อนอยู่",sc:-1,rep:"…ไม่เป็นไรหรอก เซ็นให้แป๊บเดียวเอง"}]},
 {id:"vendor",t:f=>`แม่ค้าข้างทางทักว่า "แฟนกันเหรอจ๊ะ น่ารักจัง เอาพวงมาลัยไปฝากกันสักพวงไหม"`,
  choice:[{t:"ซื้อพวงมาลัยให้เธอ",sc:3,rep:"มะ— ไม่ใช่แฟนนะคะป้า! …แต่พวงมาลัยหอมดีนะ"},{t:"ปฏิเสธพลางหัวเราะ",sc:1,rep:"ป้าเขาแซวไปเรื่อยแหละ… ใช่ไหมคะ"}]},
 {id:"cat",t:f=>`แมวส้มตัวอ้วนเดินมาคลอเคลียขา${f.name} แล้วนอนหงายท้องโชว์ต่อหน้าทั้งสองคน`,
  choice:[{t:"นั่งลงลูบแมวด้วยกัน",sc:2,rep:"ดูสิ มันชอบคุณด้วยนะ แปลกจัง แมวไม่ค่อยชอบใครง่าย ๆ"},{t:"แซวว่าแมวหน้าเหมือนเธอ",sc:-1,rep:"หน้าเหมือนตรงไหน! …อ้วนตรงนี้เหรอ!"}]},
 {id:"rival",t:f=>`ระหว่างทาง คุณเจอนักมวยค่ายพยัคฆ์ทองสองคนเดินสวนมา พวกเขาหัวเราะเยาะ "ผู้จัดการพาลูกค่ายเที่ยว ไม่ซ้อมเหรอ"`,
  choice:[{t:"ยืนข้าง ๆ เธอเงียบ ๆ ไม่ตอบโต้",sc:2,rep:"ขอบคุณที่ไม่ปล่อยให้หนูยืนคนเดียวนะคะ ไว้เจอกันบนเวที"},{t:"ตอบกลับแรง ๆ",sc:0,rep:"ใจเย็นค่ะ… แต่ก็สะใจดีนะ"}]},
];
function dateTwist(G,f,D,look){const r=srand(G,(f.twists||[]).length*13+f.id.charCodeAt(0));if(r>.4)return [];f.twists=f.twists||[];
  const pool=DATE_TWISTS.filter(x=>!f.twists.includes(x.id));if(!pool.length)return [];const T=pool[Math.floor(srand(G,f.id.charCodeAt(1)+97)*pool.length)];f.twists.push(T.id);
  return [{n:"nar",t:T.t(f)},{choice:T.choice.map(c=>({t:c.t,fx:()=>{D.score+=c.sc;},then:[{n:f.id,f:c.sc>=2?"flustered":c.sc<0?"pout":"happy",l:look,t:c.by&&c.by[f.id]||c.rep}]}))}];}

// ================= v1.13 temptations — someone else wants your time =================
const topBond=G=>Math.max(...CANON_IDS.map(id=>G.F[id].met?G.F[id].bond:0));
const tempt=(id,wk,steps)=>({id:"tempt_"+id,look:"casual",when:G=>G.week>=wk&&G.F[id].met&&!G.freeUsed&&topBond(G)-G.F[id].bond>=12,bg:"food",steps:[
  ...steps,{choice:[{t:"ไปด้วย (ใช้เวลาว่างสัปดาห์นี้)",fx:G=>{G.freeUsed=true;add(G,id,"bond",6);add(G,id,"trust",2);},then:[{n:id,f:"flustered",t:{kati:"เย้! งั้นไปกันเลยค่ะ!",mali:"จริงเหรอ! มะลิจะจูงมือไม่ให้หลงเลย!",rin:"…ดี ฉันเตรียมแผนเที่ยวไว้สามแบบ",ploy:"ขอบคุณค่ะ… ฉันดีใจนะ",fah:"ฮึ่ม รู้งี้ก็ชวนตั้งนานแล้ว!"}[id]}]},
    {t:"ขอโทษนะ สัปดาห์นี้มีนัดแล้ว",fx:G=>add(G,id,"morale",-2),then:[{n:id,f:"pout",t:{kati:"…อื้อ ไม่เป็นไรค่ะ ไว้คราวหน้านะ",mali:"งื้อ… ไว้คราวหน้าต้องว่างนะ!",rin:"เข้าใจแล้ว ข้อมูลนี้ฉันจะจดไว้",ploy:"ไม่เป็นไรค่ะ ฉันชินแล้ว",fah:"ใครจะไปอยากไปด้วยกันล่ะ! …ไม่ได้เสียใจหรอกนะ"}[id]}]}]}]});
EVENTS.push(
 tempt("kati",16,[{n:"nar",t:"กะทิยืนบิดชายเสื้ออยู่หน้าห้องคุณ ในมือถือตั๋วหนังสองใบ"},{n:"kati",f:"flustered",t:"คือ… เพื่อนให้ตั๋วมาสองใบค่ะ หนูไม่มีใครไปด้วย… ถ้าเจ้าของค่ายว่าง…"}]),
 tempt("mali",18,[{n:"nar",t:"กลิ่นแกงเขียวหวานลอยมาจากครัวค่าย มะลิโผล่หน้าออกมาพร้อมทัพพี"},{n:"mali",f:"happy",t:"ผู้จัดการ! มะลิทำสูตรของแม่ เยอะไปหน่อย… ไปกินที่ริมน้ำด้วยกันไหมคะ"}]),
 tempt("rin",20,[{n:"nar",t:"รินยื่นแท็บเล็ตที่เต็มไปด้วยกราฟให้คุณ"},{n:"rin",f:"happy",t:"ฉันวิเคราะห์คู่ชกรอบอำเภอเสร็จแล้ว แต่อยากได้ความเห็นจากคุณ… ที่คาเฟ่ ตอนเย็นนี้ ถ้าไม่ติดอะไร"}]),
 tempt("ploy",24,[{n:"nar",t:"ข้อความไลน์จากพลอยเด้งขึ้นตอนดึก"},{n:"ploy",f:"flustered",t:"\"พรุ่งนี้มีงานวัดใกล้ค่ายฉัน… ถ้าอยากไปเดินดูด้วยกัน ก็ได้นะคะ ไม่ได้บังคับ\""}]),
 tempt("fah",22,[{n:"nar",t:"ฟ้าโผล่มาหน้าค่ายพร้อมมอเตอร์ไซค์คันเล็ก"},{n:"fah",f:"angry",t:"เฮ้! ว่างไหม ไปกินหมูกระทะกัน ฟ้าเลี้ยงเอง! …อย่าเข้าใจผิดนะ แค่ไม่อยากกินคนเดียว!"}]));

// v1.13: Kru Daeng goes home for a short break — no coach hints while he is away
// v1.35: trust scenes, and the coach spells out what trust is for
EVENTS.push(
 {id:"trust_explain",look:"train",when:G=>G.week>=5,bg:"gym",steps:[
  {n:"coach",t:G=>`${ME(G)} รู้ไหม ทำไมนักมวยบางคนครูตะโกนจากมุมแล้วทำตามทันที บางคนยืนงง`},
  {n:"coach",t:"เพราะความเชื่อใจ ถ้าเขาเชื่อเรา คำสั่งจากมุมจะออกมาเป็นอาวุธได้เต็มที่ แพ้มาก็ไม่ใจเสีย ไปดูได้ที่ข้อมูลนักมวย หลอดสีทองนั่นแหละ"},
  {n:"kati",f:"happy",l:"train",t:G=>`หนูเชื่อ${CALL(G,"kati")}อยู่แล้วค่ะ! …ยกเว้นตอนบอกว่าวิ่งอีกรอบเดียว`},
  {n:"coach",t:"ความเชื่อใจได้มาจากทำบุญด้วยกัน ไหว้ครู ไม่ซ้อมจนพัง และค่ายไม่ติดลบ ค่อย ๆ สะสมไป"},{fx:G=>add(G,"kati","trust",2)}]},
 {id:"trust_merit_kati",look:"casual",when:G=>G.week>=9&&inCamp(G,"kati"),bg:"temple",steps:[
  {n:"nar",t:"ตีห้าครึ่ง กะทิมาเคาะประตูพร้อมขันข้าวสวยร้อน ๆ วันนี้วันเกิดคุณปู่ชัย"},
  {n:"npc",who:"ยายเพ็ญ ข้างวัด",t:"อ้าว หลานกะทิ! แล้วนี่ใคร… อ๋อ ผู้จัดการคนใหม่ที่ปู่ชัยฝากค่ายไว้ใช่ไหม ปู่เขาชมให้ยายฟังบ่อย"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`ยายพูดเกินไปแล้วค่ะ! …แต่หนูดีใจที่${CALL(G,"kati")}มาด้วยนะคะ ทุกปีหนูตักบาตรคนเดียว`},
  {choice:[{t:"ปีหน้ามาด้วยกันอีกนะ",fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"สัญญาแล้วนะคะ! หนูจะจดไว้ในปฏิทินเลย"},{n:"npc",who:"ยายเพ็ญ ข้างวัด",t:"ดีแล้ว ๆ ข้าวเหนียวมะม่วงที่บ้านยายเหลือ เอากลับไปกินที่ค่ายด้วยนะ"}]},
   {t:"ปู่ชัยต้องภูมิใจในตัวกะทิแน่",fx:G=>{add(G,"kati","trust",4);add(G,"kati","morale",6);},then:[{n:"kati",f:"happy",l:"casual",t:"…ขอบคุณค่ะ หนูจะชกให้ดูอีกเยอะ ๆ เลย"}]}]},
  {n:"nar",t:"(ความเชื่อใจของกะทิเพิ่มขึ้น)"}]},
 {id:"trust_fish_mali",look:"casual",when:G=>G.week>=12&&inCamp(G,"mali"),bg:"river",steps:[
  {n:"nar",t:"มะลิหิ้วถุงปลาไหลสามตัวกลับมาจากตลาด บอกว่าจะเอาไปปล่อยทำบุญ"},
  {n:"mali",f:"happy",l:"casual",t:G=>`ที่บ้านไชยา แม่พามะลิปล่อยปลาทุกปีเลยค่ะ ปีนี้แม่มาไม่ได้… ${CALL(G,"mali")}มาเป็นตัวแทนแม่ได้ไหมคะ`},
  {n:"nar",t:"ปลาไหลตัวที่สามไม่ยอมลงน้ำ เลื้อยขึ้นมาพันขามะลิแทน เสียงกรี๊ดดังไปถึงสะพาน"},
  {choice:[{t:"(ช่วยจับปลาไหลอย่างใจเย็น)",fx:G=>{add(G,"mali","trust",6);},then:[{n:"mali",f:"flustered",l:"casual",t:G=>`${CALL(G,"mali")}เก่งจัง… มะลิจะเล่าให้แม่ฟังว่ามีคนจับปลาไหลให้มะลิด้วย`}]},
   {t:"(หัวเราะจนท้องแข็ง)",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",3);},then:[{n:"mali",f:"pout",l:"casual",t:"ไม่ตลกนะคะ! …ฮึ ๆ ก็ตลกอยู่หน่อยแหละ"}]}]},
  {n:"nar",t:"(ความเชื่อใจของมะลิเพิ่มขึ้น)"}]},
 {id:"trust_plan_rin",look:"casual",when:G=>G.week>=16&&inCamp(G,"rin"),bg:"cafe",steps:[
  {n:"rin",f:"happy",l:"casual",t:G=>`${CALL(G,"rin")}คะ ฉันวางแผนไฟต์ไว้เองสามหน้า เป็นครั้งแรกที่ไม่ได้ให้ครูแดงตรวจ คุณจะยอมให้ฉันใช้ไหมคะ`},
  {n:"nar",t:"หน้ากระดาษเต็มไปด้วยลูกศร ตัวเลข และรูปวาดนักมวยตัวกลมที่ดูเหมือนซาลาเปา"},
  {choice:[{t:"ฉันเชื่อแผนของเธอ ใช้ได้เลย",fx:G=>{add(G,"rin","trust",8);add(G,"rin","morale",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"…คำว่าเชื่อ ฉันวัดค่าไม่ได้ แต่รู้สึกได้ค่ะ ขอบคุณ"}]},
   {t:"ขอให้ครูแดงดูอีกรอบก่อนนะ",fx:G=>{add(G,"rin","trust",1);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);},then:[{n:"rin",f:"sad",l:"casual",t:"เข้าใจค่ะ ระวังไว้ก่อนก็มีเหตุผล …ฉันจะทำให้ดีกว่านี้"},{n:"nar",t:"(ครูแดงแก้ให้สองจุด รินจดทุกคำ การอ่านเกมดีขึ้นเล็กน้อย)"}]}]}]});
// v1.37: more of Rin between joining and the late-season arc
EVENTS.push(
 {id:"rin_sheet",look:"train",when:G=>G.week>=18&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"เช้าวันจันทร์ ผนังห้องซ้อมเต็มไปด้วยกระดาษ A4 สี่สิบแผ่น ทุกแผ่นมีกราฟ ลูกศร และชื่อนักมวยในค่าย"},
  {n:"kati",f:"surprised",l:"train",t:"พี่รินคะ… อันนี้คืออะไรคะ ทำไมรูปหนูมีลูกศรชี้ที่ศอกซ้ายสิบเอ็ดอัน"},
  {n:"rin",f:"happy",l:"train",t:"ศอกซ้ายของกะทิตกเวลาเหนื่อยค่ะ เฉลี่ยยกละสามครั้ง ฉันวาดลูกศรตามจำนวนครั้งที่โดนสวน"},
  {n:"coach",t:"ครูสอนมวยมายี่สิบปี เพิ่งรู้ว่าศอกตกมีกราฟได้"},
  {n:"nar",t:"มุมล่างสุดของผนังมีแผ่นที่สี่สิบเอ็ด เป็นตารางคะแนนเกมเศรษฐีที่รินแพ้แพรวเมื่อคืนวันเสาร์ วงปากกาแดงไว้ว่า 'ขอแก้มือ'"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}คะ ฉันทำมากไปไหมคะ ที่ค่ายเก่าเขาเอากระดาษพวกนี้ไปห่อกล้วยทอด`},
  {choice:[{t:"ทำต่อเลย ค่ายเราต้องการแบบนี้",fx:G=>{add(G,"rin","trust",4);add(G,"rin","bond",3);G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.3);},then:[{n:"rin",f:"happy",l:"train",t:"…ขอบคุณค่ะ ฉันจะทำฉบับสีด้วย"},{n:"nar",t:"(การ์ดของกะทิดีขึ้นเล็กน้อย)"}]},
   {t:"ลดเหลือสักสิบแผ่นได้ไหม ผนังจะพังแล้ว",fx:G=>{add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"train",t:"สิบแผ่นค่ะ …ตัวหนังสือจะเล็กลงหน่อยนะคะ"},{n:"nar",t:"วันต่อมามีกระดาษสิบแผ่น ตัวหนังสือขนาดเท่ามด"}]}]}]},
 {id:"rin_glasses",look:"train",when:G=>G.week>=22&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"เปรี๊ยะ! แว่นของรินกระเด็นไปโดนเท้ามะลิระหว่างซ้อมเป้า เลนส์ข้างซ้ายแตกเป็นใยแมงมุม"},
  {n:"rin",f:"sad",l:"train",t:"ไม่เป็นไรค่ะ… ฉันมองเห็นอยู่ …นั่นมะลิใช่ไหมคะ"},
  {n:"mali",f:"flustered",l:"train",t:"นั่นกระสอบทรายค่ะพี่ริน! มะลิอยู่ทางนี้!"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}คะ… สารภาพก็ได้ ฉันสายตาสั้นสามร้อย ตอนชกจริงถอดแว่น ฉันเลยต้องจำทุกอย่างก่อนขึ้นเวที นั่นแหละที่มาของข้อมูลทั้งหมด`},
  {choice:[{t:"(พาไปร้านแว่นในเมือง จ่ายให้เอง ฿1,500)",fx:G=>{G.cash-=1500;add(G,"rin","bond",5);add(G,"rin","trust",4);MEM(G,"rin_glasses");},then:[{n:"rin",f:"flustered",l:"casual",t:"…กรอบนี้เบากว่าเดิมครึ่งหนึ่ง ฉันจะคืนเงินให้นะคะ ผ่อนได้ไหม"},{n:"nar",t:"ระหว่างทางกลับ รินเดินชิดกว่าทุกครั้ง เพราะยังปรับสายตาไม่ได้ …มั้ง"},{n:"rin",f:"flustered",l:"casual",t:"แพรวส่งข้อความมาค่ะ 'ใส่แว่นใหม่แล้วยิ้มทั้งรูป' …ฉันไม่ได้ยิ้มสักหน่อย"}]},
   {t:"แบบนี้ยิ่งเก่งนะ ชกด้วยความจำ",fx:G=>{add(G,"rin","morale",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.3);MEM(G,"rin_memory");},then:[{n:"rin",f:"happy",l:"train",t:"…ไม่มีใครเคยมองแบบนี้ ขอบคุณค่ะ ฉันจะจำคำนี้ด้วย"},{n:"nar",t:"(การอ่านเกมของรินดีขึ้นเล็กน้อย)"}]}]}]},
 {id:"rin_dad",look:"casual",when:G=>G.week>=26&&inCamp(G,"rin")&&hAt(G,"rin")>=8,bg:"night",steps:[
  {n:"nar",t:"สามทุ่ม รินนั่งอยู่หน้าค่าย มือถือสั่นไม่หยุด หน้าจอขึ้นว่า 'พ่อ (ศ.ดร.)'"},
  {n:"rin",f:"sad",l:"casual",t:"พ่อเป็นอาจารย์คณะวิศวะค่ะ แล้วก็มีบริษัทของตัวเองด้วย อยากให้ฉันกลับไปรับช่วงต่อ ไม่ใช่มาชกมวยต่างจังหวัด"},
  {n:"rin",f:"sad",l:"casual",t:G=>`พ่อบอกว่าอย่าเอาเวลาไปทำเรื่องไร้สาระ ${CALL(G,"rin")}คิดว่า… พ่อพูดถูกไหมคะ`},
  {choice:[{t:"ส่งสถิติไฟต์ของเธอให้พ่อดูสิ ให้ตัวเลขพูดแทน",fx:G=>{add(G,"rin","trust",5);add(G,"rin","bond",3);},then:[{n:"nar",t:"รินพิมพ์อยู่ยี่สิบนาที แนบไฟล์ไปสามไฟล์ แล้วกดส่ง"},{n:"nar",t:"สิบนาทีต่อมา ข้อความตอบกลับ: 'ตารางที่สามคำนวณ SD ผิด แต่… น่าสนใจ ไฟต์หน้าพ่อขอดูไลฟ์'"},{n:"rin",f:"flustered",l:"casual",t:"…พ่อจะดูไลฟ์ค่ะ พ่อไม่เคยดูอะไรของฉันเลย"}]},
   {t:"ไม่ต้องพิสูจน์อะไรกับใคร เธออยู่ตรงนี้ก็พอ",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ประโยคนี้ ไม่มีตัวแปรให้วิเคราะห์เลย แต่ฉันเข้าใจค่ะ"}]}]}]},
 {id:"rin_cook",look:"casual",when:G=>G.week>=33&&inCamp(G,"rin")&&inCamp(G,"mali"),bg:"kitchen",steps:[
  {n:"nar",t:"ครัวค่าย ตาชั่งดิจิทัล บีกเกอร์ และเทอร์โมมิเตอร์วางเรียงข้างครกส้มตำ"},
  {n:"rin",f:"happy",l:"casual",t:"วันนี้ฉันจะทำผัดกะเพรา น้ำปลา 12.5 มล. น้ำตาล 4 กรัม ไฟแรง 3 นาที 20 วินาที"},
  {n:"mali",f:"happy",l:"casual",t:"พี่รินคะ กะเพราเขาไม่ชั่งกันค่ะ เขาใช้ใจ… กับมือ แบบนี้~ (เทน้ำปลาไม่ยั้ง)"},
  {n:"rin",f:"surprised",l:"casual",t:"มะลิ! นั่น 40 มล. เกินสูตรไป 220 เปอร์เซ็นต์!"},
  {choice:[{t:"ชิมของรินก่อน",fx:G=>{add(G,"rin","bond",4);},then:[{n:"nar",t:"รสชาติตรงตามมาตรฐานทุกอย่าง …และจืดที่สุดในชีวิต"},{n:"rin",f:"pout",l:"casual",t:"ตามสูตรเป๊ะเลยนะคะ ทำไมหน้าคุณเป็นแบบนั้น"}]},
   {t:"ชิมของมะลิก่อน",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",1);},then:[{n:"nar",t:"เค็มจนตาเหล่ แต่อร่อยแบบแปลก ๆ"},{n:"rin",f:"happy",l:"casual",t:"…จดไว้ค่ะ 'ใจกับมือ' เป็นตัวแปรที่ฉันยังวัดไม่ได้"}]}]}]});
// v1.37: when the camp is flush, bad luck comes for the money (students stay home, repairs cost)
EVENTS.push(
 {id:"dis_storm",pri:1,look:"casual",when:G=>G.week>=44&&G.week<=52&&G.cash>=45000,bg:"camp_rain",steps:[
  {n:"nar",t:"พายุฤดูร้อนพัดมาตอนตีสอง เสียงสังกะสีหลังคาค่ายปลิวไปกระแทกต้นมะม่วงข้างบ้าน"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}คะ! หลังคาห้องซ้อมหายไปครึ่งนึง! ฝนตกใส่กระสอบทรายหมดเลย!`},
  {n:"coach",t:"เด็ก ๆ จะมาเรียนในห้องที่ไม่มีหลังคาไม่ได้ จะซ่อมแบบไหนดี"},
  {choice:[{t:G=>"ซ่อมแบบดีให้เสร็จเร็ว ("+trbB(G,25000)+")",fx:G=>{G.cash-=trbC(G,25000);},then:[{n:"nar",t:"ช่างมาครบทีมในสองวัน หลังคาใหม่เงาวับ คลาสเปิดต่อได้ไม่สะดุด"}]},
   {t:G=>"ซ่อมชั่วคราวไปก่อน ("+trbB(G,8000)+")",fx:G=>{G.cash-=trbC(G,8000);G.disaster={name:"หลังคาที่ซ่อมชั่วคราว",untilAbs:absWeek(G)+3,inc:.5};roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"nar",t:"ผ้าใบสีฟ้าคลุมหลังคาไว้ ฝนตกทีไรน้ำหยดลงกลางเวที นักเรียนมาครึ่งเดียวไปอีกสามสัปดาห์"}]}]}]},
 {id:"dis_termite",pri:1,look:"train",when:G=>G.week>=36&&G.cash>=55000&&G.F.fah.met,bg:"gym",steps:[
  {n:"nar",t:"กร๊อบ! เสามุมเวทีหักลงมาตอนฟ้ายืนพิงอยู่ …เดี๋ยว ฟ้ามาทำอะไรที่ค่ายเรา"},
  {n:"fah",f:"surprised",l:"casual",t:"ฟ้าแค่ผ่านมา! ไม่ได้มาแอบดูซ้อม! …แล้วเสานี่มันกลวงนะ ปลวกกินหมดแล้ว!"},
  {n:"coach",t:G=>"ปลวกกินโครงไม้ทั้งค่าย ต้องรื้อทำใหม่ "+trbB(G,18000)+" ระหว่างทำนักเรียนมาได้ครึ่งเดียวสองสัปดาห์"},{fx:G=>{G.cash-=trbC(G,18000);G.disaster={name:"งานซ่อมปลวก",untilAbs:absWeek(G)+2,inc:.5};}},
  {n:"fah",f:"happy",l:"casual",t:G=>`สมน้ำหน้า! …ล้อเล่น ${ME(G)} ค่ายพยัคฆ์ทองมีช่างกำจัดปลวกเก่ง เดี๋ยวฟ้าขอเบอร์ให้ ไม่ต้องขอบใจ!`},{fx:G=>add(G,"fah","bond",2)}]});
/* v1.91.205 (Man): more camp troubles, and every trouble can come back in later years.
   Rules for all of them (TROUBLE_IDS): at most one trouble every 6 weeks, the same one not again within 2 years,
   about 1 chance in 4 per eligible week, never in the semi/final weeks. G.trouble = a short training slowdown. */
const TROUBLE_IDS=["dis_storm","dis_termite","dis_power","dis_pump","dis_snake","dis_van","dis_neighbor","dis_dog","dis_ordain","dis_pa","dis_monkey","dis_funeral","dis_somtam","dis_tiktok","dis_sign"];
/* v1.91.217 (Man): trouble costs grow with the camp — against a 3,500/week class income or ฿50k in the bank (square root), whichever is bigger, up to 8× */
const trbK=G=>{let inc=3500;try{inc=students(G)*studentFee(G);}catch(e){}return Math.max(1,Math.min(8,Math.max(inc/3500,Math.sqrt(Math.max(0,G.cash)/50000))));};
const trbC=(G,b)=>Math.round(b*trbK(G)/100)*100;
const trbB=(G,b)=>fmt(trbC(G,b));
const trbSet=(G,name,train,wks)=>{G.trouble={name,train,untilAbs:absWeek(G)+wks};};
const trbNear=G=>roster(G).filter(f=>!f.injury);
EVENTS.push(
 {id:"dis_power",pri:1,look:"casual",when:G=>G.week>=38&&G.week<=52&&G.cash>=15000,bg:"camp_night",steps:[
  {n:"nar",t:"บ่ายสองโมงในหน้าร้อน ไฟดับทั้งตำบล พัดลมทุกตัวหยุดหมุน ห้องซ้อมร้อนเหมือนเตาอบ"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}คะ การไฟฟ้าบอกว่าหม้อแปลงระเบิด ซ่อมอีกหลายวันเลย!`},
  {n:"coach",t:"ร้อนขนาดนี้ซ้อมกลางวันไม่ไหว เดี๋ยวเด็ก ๆ เป็นลมกันหมด จะเช่าเครื่องปั่นไฟ หรือย้ายไปซ้อมตอนเช้ามืดกับตอนเย็นดี"},
  {choice:[{t:G=>"เช่าเครื่องปั่นไฟ ("+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);},then:[{n:"nar",t:"เครื่องปั่นไฟเสียงดังลั่นซอย แต่พัดลมกลับมาหมุน ซ้อมต่อได้ตามปกติ"}]},
   {t:"ซ้อมตอนเช้ามืดกับตอนเย็นแทน",fx:G=>{trbSet(G,"ไฟดับ",.85,2);trbNear(G).forEach(f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.min(100,f.morale+4);});["kati","mali","rin"].forEach(id=>{if(inCamp(G,id))add(G,id,"bond",1);});},then:[
    {n:"nar",t:"ตกกลางคืน ทุกคนนั่งล้อมวงกินข้าวใต้แสงเทียนกลางลานค่าย ไม่มีใครเล่นมือถือ เพราะแบตหมดกันหมด"},
    {n:"kati",f:"happy",l:"casual",t:"เหมือนตอนเด็ก ๆ ที่ไฟดับทั้งหมู่บ้าน แล้วแม่จุดตะเกียงเล่านิทานให้ฟังเลยค่ะ"}]}]}]},
 {id:"dis_pump",pri:1,look:"casual",when:G=>G.week>=5&&G.week<=40&&G.cash>=10000,bg:"camp_day",steps:[
  {n:"nar",t:"เช้าวันจันทร์ เปิดก๊อกแล้วมีแต่ลมพ่นออกมา ปั๊มน้ำของค่ายส่งเสียงครืดคราดแล้วเงียบไป"},
  {n:"kati",f:"pout",l:"casual",t:"เพิ่งซ้อมเสร็จเหงื่อท่วมตัว แต่ไม่มีน้ำอาบ…"},
  {n:"coach",t:"ปั๊มพังแล้ว ซื้อใหม่ก็ได้ หรือช่วงนี้ไปอาบน้ำที่วัดก่อน หลวงพ่อท่านใจดี"},
  {choice:[{t:G=>"ซื้อปั๊มน้ำใหม่ ("+trbB(G,4500)+")",fx:G=>{G.cash-=trbC(G,4500);},then:[{n:"nar",t:"ช่างประปามาเปลี่ยนให้ภายในวันเดียว น้ำไหลแรงกว่าเดิมอีก"}]},
   {t:"ไปอาบน้ำที่วัดสักพัก",fx:G=>{trbNear(G).forEach(f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[
    {n:"nar",t:"ทุกเย็นนักมวยทั้งค่ายเดินไปวัด ช่วยกวาดลานวัดก่อนอาบน้ำ หลวงพ่อให้พรทุกคนก่อนกลับ"},
    {n:"kati",f:"happy",l:"casual",t:"เหนื่อยหน่อยแต่ใจสบายค่ะ หลวงพ่อบอกว่าหมัดหนักแค่ไหนก็ต้องมีใจเย็นคู่กัน"}]}]}]},
 {id:"dis_snake",pri:1,look:"casual",when:G=>G.week>=6&&G.week<=24&&G.cash>=8000&&inCamp(G,"mali"),bg:"camp_rain",steps:[
  {n:"nar",t:"หลังฝนตกหนัก มะลิเปิดตู้เก็บนวมแล้วเจอหางอะไรยาว ๆ สีดำขดอยู่ในนวมคู่โปรด"},
  {n:"mali",f:"flustered",l:"casual",t:"งะ งูค่ะ! งูอยู่ในนวมของมะลิ! ตัวมันแผ่แม่เบี้ยด้วย!"},
  {n:"kati",f:"surprised",l:"casual",t:"งูเห่า! ทุกคนถอยออกมาก่อน อย่าเข้าใกล้!"},
  {n:"coach",t:"จะโทรเรียกกู้ภัย หรือให้ครูจัดการเอง ครูจับงูมาตั้งแต่สมัยหนุ่ม ๆ แต่ต้องปิดห้องเก็บของไว้สักอาทิตย์"},
  {choice:[{t:G=>"โทรเรียกกู้ภัย (ทำบุญให้มูลนิธิ "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"อาสากู้ภัยมาถึงในยี่สิบนาที จับงูใส่ถุงไปปล่อยป่าอย่างนุ่มนวล ทั้งค่ายปรบมือให้"},{n:"mali",f:"happy",l:"casual",t:"ขอบคุณมากเลยค่ะ! …แต่มะลิขอซักนวมสามรอบก่อนนะคะ"}]},
   {t:"ให้ครูแดงจัดการเอง",fx:G=>{trbSet(G,"ห้องเก็บของปิด",.85,1);if(inCamp(G,"mali"))add(G,"mali","bond",1);},then:[{n:"nar",t:"ครูแดงใช้ไม้ง่ามกับถุงข้าวสารเก่า จับงูได้ในห้านาที แต่ต้องรื้อห้องหารังอีกทั้งอาทิตย์"},{n:"coach",t:"เห็นไหม ครูยังไม่แก่ …อูย หลังเคล็ด"}]}]}]},
 {id:"dis_van",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=8000&&(G.bookings||[]).some(b=>b.week===G.week&&inCamp(G,b.a)),bg:"bus",steps:[
  {n:"nar",t:"วันไฟต์ รถตู้ของค่ายควันโขมงกลางทาง แล้วดับสนิทอยู่ข้างทุ่งนา"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}คะ! อีกชั่วโมงเดียวต้องชั่งน้ำหนักแล้วนะคะ!`},
  {n:"coach",t:"จะโบกสองแถวเหมาไปให้ทัน หรือครูซ่อมเองข้างทาง น่าจะได้ แต่ไปถึงสายแน่"},
  {choice:[{t:G=>"เหมาสองแถวไปให้ทัน ("+trbB(G,2500)+")",fx:G=>{G.cash-=trbC(G,2500);},then:[{n:"nar",t:"ลุงสองแถวขับเร็วเหมือนแข่งรถ ไปถึงทันชั่งน้ำหนักพอดี ทุกคนผมยุ่งกันหมด"}]},
   {t:"ซ่อมเองข้างทาง",fx:G=>{const ids=(G.bookings||[]).filter(b=>b.week===G.week).map(b=>b.a);ids.forEach(id=>{const f=G.F[id];if(f)f.fatigue=Math.min(100,f.fatigue+15);});},then:[{n:"nar",t:"ครูแดงมุดใต้รถครึ่งชั่วโมงจนรถติด ไปถึงสนามแบบหอบ ๆ ไม่ได้วอร์มเต็มที่ คนที่ต้องชกวันนี้เหนื่อยกว่าปกติ"}]}]}]},
 {id:"dis_neighbor",pri:1,look:"casual",when:G=>G.week>=8&&G.cash>=8000,bg:"camp_day",steps:[
  {n:"nar",t:"ตีห้าครึ่ง เสียงเตะกระสอบทรายดังปึก ๆ ไปทั้งซอย ลุงบ้านข้าง ๆ เดินมาเคาะประตูทั้งที่ยังใส่ผ้าขาวม้า"},
  {n:"npc",who:"ลุงเปี๊ยก บ้านข้าง ๆ",t:"หลานตื่นทุกเช้าเพราะเสียงกระสอบ ร้องไห้ทั้งบ้านเลย ช่วยเบา ๆ หน่อยได้ไหม"},
  {n:"coach",t:G=>`${ME(G)} จะย้ายเวลาซ้อมไปสาย ๆ หรือไปขอโทษลุงเขาดี ๆ`},
  {choice:[{t:G=>"ไปขอโทษพร้อมของฝาก ("+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=2;},then:[{n:"nar",t:"ผลไม้กระเช้าใหญ่กับรอยยิ้มของสาว ๆ ทำให้ลุงใจอ่อน"},{n:"npc",who:"ลุงเปี๊ยก บ้านข้าง ๆ",t:"ก็ได้ ๆ ลุงซื้อที่อุดหูเอา แล้ววันไหนชกใกล้ ๆ บอกลุงด้วย ลุงจะพาหลานไปเชียร์"}]},
   {t:"ย้ายเวลาซ้อมไปสาย ๆ",fx:G=>{trbSet(G,"ซ้อมสายเพราะเพื่อนบ้าน",.88,3);},then:[{n:"nar",t:"ซ้อมสายเจอแดดแรง เหนื่อยเร็วกว่าเดิม แต่ทั้งซอยเงียบ ลุงเปี๊ยกโบกมือให้ทุกเช้า"}]}]}]});
/* v1.91.217 (Man): Thai village troubles — funny, small, and the player still has to choose */
const trbRoster=(G,fn)=>trbNear(G).forEach(fn);
EVENTS.push(
 {id:"dis_dog",pri:1,look:"casual",when:G=>G.week>=3&&G.cash>=3000,bg:"temple",steps:[
  {n:"nar",t:"ไอ้ด่าง หมาวัดประจำซอย แอบเข้ามาคาบผ้าพันมือของกะทิที่ตากไว้ แล้ววิ่งหางตั้งออกประตูค่ายไป"},
  {n:"kati",f:"angry",l:"casual",t:"ไอ้ด่าง! นั่นผ้าพันมือนำโชคของหนูนะ! คืนมาเดี๋ยวนี้!"},
  {n:"coach",t:"ไอ้ด่างวิ่งเร็วกว่านักมวยค่ายเราครึ่งค่ายอีก จะไล่จับ หรือจะยอมซื้อใหม่"},
  {choice:[{t:G=>"ซื้อผ้าพันมือใหม่ แถมกระดูกให้ไอ้ด่าง ("+trbB(G,800)+")",fx:G=>{G.cash-=trbC(G,800);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+2);});},then:[{n:"nar",t:"ไอ้ด่างคาบกระดูกไปนอนหน้าค่าย ตั้งแต่วันนั้นมันมาเฝ้าประตูให้ทุกเช้า ไม่เก็บค่าจ้าง"}]},
   {t:"ทั้งค่ายวิ่งไล่จับ",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);if(f.a&&f.a.stamina!=null)f.a.stamina=Math.min(stCap(f),f.a.stamina+.15);});},then:[
    {n:"nar",t:"วิ่งไล่กันสามรอบหมู่บ้าน ผ่านตลาด ผ่านวัด ผ่านงานบวช สุดท้ายไอ้ด่างหยุดเองเพราะเหนื่อย ทุกคนหอบแต่ฟิตขึ้นนิดหน่อย"},
    {n:"kati",f:"happy",l:"casual",t:"ได้คืนแล้วค่ะ! …เปียกน้ำลายหมดเลย แต่ยังนำโชคอยู่"}]}]}]},
 {id:"dis_ordain",pri:1,look:"casual",when:G=>((G.week>=1&&G.week<=8)||(G.week>=21&&G.week<=30))&&G.cash>=3000,bg:"camp_night",steps:[
  {n:"nar",t:"บ้านป้าสายมีงานบวชลูกชาย รถแห่จอดหน้าค่ายตั้งแต่สองทุ่ม ลำโพงสูงเท่าตึกสองชั้น เปิดเพลงลูกทุ่งรีมิกซ์ไม่หยุด"},
  {n:"kati",f:"pout",l:"casual",t:"เบสแรงจนกระสอบทรายแกว่งเองแล้วค่ะ… พรุ่งนี้ตีห้าต้องตื่นซ้อมนะ"},
  {n:"coach",t:G=>`${ME(G)} จะซื้อที่อุดหูแจกทุกคนแล้วนอน หรือจะเข้าไปร่วมงานกับเขาเลย`},
  {choice:[{t:G=>"ซื้อที่อุดหูแจกทั้งค่าย ("+trbB(G,500)+")",fx:G=>{G.cash-=trbC(G,500);},then:[{n:"nar",t:"ทุกคนนอนหลับได้ …ยกเว้นครูแดงที่ถอดที่อุดหูออกมาฟังเพลงโปรด"}]},
   {t:"ไปร่วมแห่นาคกับเขาเลย",fx:G=>{G.rep+=2;vnPush(G,"คลิปนักมวยค่ายศิริชัยเต้นนำขบวนแห่นาคบ้านป้าสาย ยอดแชร์ในกลุ่มตำบลทะลุร้อย");trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+9);f.morale=Math.min(100,f.morale+4);});},then:[
    {n:"nar",t:"นักมวยค่ายศิริชัยเต้นนำขบวนแห่จนตีหนึ่ง ป้าสายดีใจจนน้ำตาไหล ชาวบ้านถ่ายคลิปไปลงกลุ่มตำบล"},
    {n:"npc",who:"ป้าสาย",t:"เด็กค่ายนี้เต้นเก่งกว่าชกอีกนะ! …อุ๊ย ล้อเล่น ๆ ชกก็เก่ง"}]}]}]},
 {id:"dis_pa",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=2000,bg:"camp_day",steps:[
  {n:"nar",t:"หกโมงเช้า เสียงตามสายหมู่บ้านดังขึ้น 'ฮัลโหล ๆ ทดสอบ ๆ'"},
  {n:"npc",who:"ผู้ใหญ่บ้านจำนงค์ (เสียงตามสาย)",t:"ขอแสดงความยินดีกับค่ายมวยศรีชัย ที่ชกชนะเมื่อวาน! ขอให้ค่ายศรีชัยรุ่ง ๆ นะครับ ศรีชัย ศรีชัย!"},
  {n:"kati",f:"surprised",l:"casual",t:"ศิริชัยค่ะ! ศิ-ริ-ชัย! ผู้ใหญ่ประกาศผิดมาสามรอบแล้วนะคะ!"},
  {n:"coach",t:"ทั้งตำบลได้ยินหมดแล้ว จะไปขอให้แก้ หรือปล่อยให้เป็นมุกประจำหมู่บ้านไป"},
  {choice:[{t:G=>"เอากาแฟไปฝากผู้ใหญ่ ขอประกาศใหม่ ("+trbB(G,300)+")",fx:G=>{G.cash-=trbC(G,300);G.rep+=1;},then:[{n:"npc",who:"ผู้ใหญ่บ้านจำนงค์ (เสียงตามสาย)",t:"แก้ไขข่าวครับ ค่ายมวยศิริชัย ไม่ใช่ศรีชัย ผมขอโทษ แต่กาแฟอร่อยมากครับ ขอบคุณที่เอามาให้"}]},
   {t:"ปล่อยไป ขำดี",fx:G=>{vnPush(G,"📢 ผู้ใหญ่จำนงค์ประกาศ: ขอแสดงความยินดีกับค่ายศรี… ศิริชัย! ครั้งนี้พูดถูกแล้วครับ");trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"nar",t:"ตั้งแต่วันนั้นทั้งค่ายเรียกกันเองว่า 'ทีมศรีชัย' ใครพูดชื่อค่ายถูกต้องเลี้ยงน้ำแข็งใส"}]}]}]},
 {id:"dis_monkey",pri:1,look:"casual",when:G=>G.week>=5&&G.cash>=4000,bg:"kitchen",steps:[
  {n:"nar",t:"ฝูงลิงจากวัดบนดอยบุกครัวค่าย กล้วยหอมสามหวีที่ซื้อไว้ให้นักมวยหายเกลี้ยง เหลือแต่เปลือกวางเรียงเป็นแถวเหมือนเยาะเย้ย"},
  {n:"kati",f:"angry",l:"casual",t:"ตัวนั้นใส่ผ้าขนหนูของหนูขึ้นไปนั่งบนหลังคาด้วยค่ะ!"},
  {n:"coach",t:"ลิงพวกนี้มันจำทางได้แล้ว ไม่กันไว้มันมาทุกวัน จะติดตาข่าย หรือจะผลัดเวรเฝ้าครัวกันเอง"},
  {choice:[{t:G=>"ติดตาข่ายกันลิงรอบครัว ("+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"ลิงมานั่งมองตาข่ายอยู่สองวัน แล้วย้ายไปบุกร้านก๋วยเตี๋ยวข้าง ๆ แทน ขอโทษนะลุงก๋วยเตี๋ยว"}]},
   {t:"ผลัดเวรเฝ้าครัวกันเอง",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+6);f.morale=Math.max(0,f.morale-3);});},then:[{n:"nar",t:"นักมวยผลัดกันนั่งถือไม้กวาดเฝ้าครัวทั้งอาทิตย์ แพ้ลิงไปสองรอบ ชนะหนึ่งรอบ"}]}]}]},
 {id:"dis_funeral",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=4000,bg:"temple",steps:[
  {n:"nar",t:"ลุงเหลา คนเก่าแก่ในซอยที่ชอบมานั่งดูนักมวยซ้อมทุกเย็น จากไปอย่างสงบด้วยวัยเก้าสิบ งานสวดอภิธรรมจัดที่บ้านติดกับค่าย"},
  {n:"coach",t:"ลุงเหลาเป็นเพื่อนปู่ชัย สามคืนนี้เราจะซ้อมเสียงดังก็ไม่งาม จะช่วยงานเขา หรือทำบุญแล้วซ้อมเบา ๆ ในห้อง"},
  {choice:[{t:G=>"ทำบุญ ส่งพวงหรีดและซองช่วยงาน ("+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=1;},then:[{n:"nar",t:"พวงหรีดเขียนว่า 'ค่ายมวยศิริชัย ด้วยรักและอาลัย' ลูกหลานลุงเหลาไหว้ขอบคุณครูแดง"}]},
   {t:"หยุดซ้อมเสียงดัง ไปช่วยงานสามคืน",fx:G=>{trbSet(G,"ช่วยงานศพในซอย",.85,1);G.rep+=2;trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+2);});},then:[
    {n:"nar",t:"นักมวยช่วยยกโต๊ะ ล้างจาน เสิร์ฟน้ำ ป้า ๆ ในซอยจับไปพับดอกไม้จันทน์จนดึก ชมไม่หยุดว่าเด็กค่ายนี้มือนิ่ม"},
    {n:"kati",f:"sad",l:"casual",t:"ลุงเหลาเคยบอกว่าวันไหนหนูชกชนะ ลุงจะเลี้ยงขนมครก… หนูจะชนะให้ลุงดูนะคะ"}]}]}]},
 {id:"dis_somtam",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=3000,bg:"market_morning",steps:[
  {n:"nar",t:"ร้านส้มตำป้าแต๋วเปิดใหม่หน้าค่าย ปูปลาร้าหอมตลบ ตั้งแต่นั้นนักมวยหายไปทีละคนหลังซ้อม แล้วกลับมาปากแดงทุกคน"},
  {n:"coach",t:"ชั่งน้ำหนักเช้านี้ เกินกันเกือบทั้งค่าย! ข้าวเหนียวคนละสามห่อ!"},
  {n:"kati",f:"flustered",l:"casual",t:"หนูกินแค่… ตำไทยใส่ปู ไก่ย่างครึ่งตัว แล้วก็ข้าวเหนียว… สองห่อค่ะ"},
  {choice:[{t:G=>"ตกลงกับป้าแต๋ว ทำเมนูนักมวย ("+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"npc",who:"ป้าแต๋ว ส้มตำหน้าค่าย",t:"ได้เลย! ส้มตำนักมวย ไม่หวาน เผ็ดได้ ข้าวเหนียวครึ่งห่อ ไข่ต้มแทนไก่ทอด ป้าจะติดป้ายว่า 'เมนูแชมป์'"}]},
   {t:"ห้ามกินเด็ดขาด วิ่งรีดน้ำหนัก",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.max(0,f.morale-5);});},then:[{n:"nar",t:"ทั้งค่ายใส่ชุดกันฝนวิ่งรอบอ่างเก็บน้ำ ผ่านร้านป้าแต๋วทุกรอบ กลิ่นปลาร้าลอยมาเหมือนทดสอบใจ"}]}]}]},
 {id:"dis_tiktok",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=3000,bg:"camp",steps:[
  {n:"nar",t:"เด็กหนุ่มผมทองในหมู่บ้านถือมือถือเดินเข้ามากลางค่าย พร้อมเพื่อนอีกสามคนที่ถ่ายไลฟ์อยู่"},
  {n:"npc",who:"บอย สายติ๊กต็อก",t:"ผมดูคลิปสอนมวยมาสามร้อยคลิปแล้ว! ขอท้าชกคนที่เก่งที่สุดในค่าย! ไลฟ์อยู่นะครับทุกคน กดหัวใจด้วย!"},
  {n:"coach",t:"ไม่ชกกับคนที่ไม่ได้ฝึกนะ เจ็บขึ้นมาเรื่องใหญ่ จะให้เขาเข้าคลาสฟรี หรือให้กะทิจับเป้าให้เขาลองดูห้านาที"},
  {choice:[{t:G=>"ให้เรียนคลาสฟรีหนึ่งเดือน (ไม่เก็บค่าเรียน "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"บอยมาเรียนทุกวันไม่ขาด ไลฟ์ทุกคลาส คนดูไลฟ์ถามว่าค่ายนี้อยู่ไหน"}]},
   {t:"ให้กะทิถือเป้าให้ลองห้านาที",fx:G=>{G.rep+=3;vnPush(G,"คลิป 'หนุ่มติ๊กต็อกท้าชกค่ายศิริชัย นอนแผ่ในห้านาที' คนดูสองแสนวิว แซงคลิปแมวของร้านก๋วยเตี๋ยว");const k=G.F.kati;if(k&&k.camp==="player")k.fatigue=Math.min(100,k.fatigue+6);},then:[
    {n:"nar",t:"สองนาทีแรกบอยเตะเต็มแรง นาทีที่สามเริ่มช้า นาทีที่สี่นั่งลงกับพื้น นาทีที่ห้านอนแผ่ คลิปมีคนดูสองแสนวิว"},
    {n:"npc",who:"บอย สายติ๊กต็อก",t:"พี่… มวยไทยของจริง… มันเหนื่อยขนาดนี้เลยเหรอครับ… ผมขอสมัครเรียนครับ"}]}]}]},
 {id:"dis_sign",pri:1,look:"casual",when:G=>G.week>=10&&G.cash>=5000,bg:"camp_day",steps:[
  {n:"nar",t:"เจ้าหน้าที่ อบต. ขี่มอเตอร์ไซค์มาพร้อมตลับเมตร วัดป้ายหน้าค่ายสามรอบ แล้วจดอะไรยาวเหยียด"},
  {n:"npc",who:"พี่ต้อม เจ้าหน้าที่ อบต.",t:"ป้ายใหญ่เกินที่แจ้งไว้ครับ ภาษีป้ายค้างมาตั้งแต่สมัยปู่ชัย แล้วตัว ช. ช้าง ก็หลุดหายไป อ่านได้ว่า 'ค่ายมวยศิริ ัย'"},
  {n:"kati",f:"flustered",l:"casual",t:"ตัว ช. หลุดไปตั้งแต่พายุปีที่แล้วค่ะ… หนูนึกว่าไม่มีใครสังเกต"},
  {choice:[{t:G=>"จ่ายภาษีป้ายย้อนหลัง ซ่อมตัวอักษร ("+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"ป้ายใหม่กลับมาครบทุกตัว พี่ต้อมถ่ายรูปไปลงเพจ อบต. 'ค่ายมวยดีเด่น เสียภาษีครบ'"}]},
   {t:"ขอผ่อน แล้วพาเด็ก ๆ ไปช่วยงานกีฬา อบต.",fx:G=>{G.rep+=1;trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);});},then:[{n:"nar",t:"นักมวยไปช่วยกางเต็นท์ ลากเส้นสนาม เป็นกรรมการชักเย่อ พี่ต้อมยอมให้ผ่อนสามงวด แถมขอรูปคู่กับกะทิ"}]}]}]});
/* v1.91.217 (Man): seasons that come back every year at the same time. Protection upgrades (floodwall, purifier, aircon) soften them. */
const rainWk=G=>17+(((G.seed||1)*31+(G.season||1)*7)>>>0)%4;
EVENTS.push(
 {id:"dis_flood",annual:true,pri:2,look:"casual",when:G=>G.week>=rainWk(G)&&G.week<=23&&ytKey(G)!=="flood",bg:"camp_rain",steps:[
  {n:"nar",t:"ปลายฝน ฝนตกไม่หยุดสามวันสามคืน น้ำปิงเอ่อเข้าตำบลเหมือนทุกปี"},
  {inject:G=>{const L=(G.fac&&G.fac.floodwall)||0;
   if(L>=2)return [{fx:G=>{G.rep+=1;vnPush(G,"น้ำปิงท่วมทั้งตำบล แต่ค่ายศิริชัยแห้งสนิท กลายเป็นที่หลบน้ำของหมาแมวไก่ทั้งซอย");}},{n:"nar",t:"รอบนี้น้ำมาถึงหน้าค่ายแล้วหยุด พื้นที่ยกไว้กับคันกระสอบทรายกันได้หมด ชาวบ้านเลยพาหมาแมวไก่มาหลบน้ำในค่ายแทน"},{n:"kati",f:"happy",l:"casual",t:"ค่ายเรากลายเป็นศูนย์อพยพไปแล้วค่ะ! มีไก่มายืนดูหนูซ้อมด้วย"}];
   if(L>=1)return [{fx:G=>{G.cash-=trbC(G,2000);}},{n:"nar",t:G=>"น้ำเข้ามาแค่ตาตุ่ม คันกระสอบทรายช่วยไว้ได้เยอะ เสียแค่ค่าล้างค่าย "+trbB(G,2000)+""},{n:"coach",t:"ถ้ายกพื้นอีกขั้น ปีหน้าน้ำไม่เข้าเลยนะ"}];
   return [inCamp(G,"mali")?{n:"mali",f:"surprised",l:"casual",t:"นวมของมะลิลอยไปแล้วค่ะ! …อ๊ะ มีปลาว่ายเข้ามาในค่ายด้วย!"}:{n:"kati",f:"surprised",l:"casual",t:"เบาะซ้อมลอยไปติดประตูแล้วค่ะ! …อ๊ะ มีปลาว่ายเข้ามาในค่ายด้วย!"},
    {n:"coach",t:G=>`${ME(G)} น้ำเข้าค่ายถึงเข่าอีกแล้ว บ้านชาวบ้านก็ท่วม จะพาเด็ก ๆ ไปช่วยเขาก่อน หรือเร่งซ่อมค่ายเราก่อน`},
    {choice:[{t:G=>"ช่วยชาวบ้านขนของก่อน (ซ่อมค่าย "+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);G.rep+=2;G.disaster={name:"น้ำท่วม",untilAbs:absWeek(G)+3,inc:.5};trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[{n:"nar",t:"นักมวยค่ายศิริชัยแบกกระสอบทรายทั้งวัน ข่าวท้องถิ่นถ่ายรูปไปลงหน้าหนึ่ง"},{n:"npc",who:"ป้าศรี แม่ค้าผัก",t:"ค่ายนี้ใจดีที่สุดในอำเภอ! หายน้ำท่วมเมื่อไหร่ป้าจะส่งหลานไปเรียนสามคนเลย!"}]},
     {t:G=>"เร่งซ่อมค่ายให้เปิดเร็วที่สุด ("+trbB(G,12000)+")",fx:G=>{G.cash-=trbC(G,12000);G.disaster={name:"น้ำท่วม",untilAbs:absWeek(G)+2,inc:.5};},then:[{n:"nar",t:"ปั๊มน้ำเช่ามาสามตัว ค่ายแห้งเร็วกว่าใคร แต่นักเรียนยังมาได้ครึ่งเดียวอีกสองสัปดาห์"}]}]},
    {n:"coach",t:"น้ำมาทุกปีแบบนี้ ยกพื้นค่ายกับทำคันกระสอบทรายไว้ทีเดียว ใช้ได้ทุกปีนะ อยู่ในหน้าจัดการค่าย"}];}}]},
 {id:"ss_dust",annual:true,pri:2,look:"casual",when:G=>G.week>=38&&G.week<=42&&ytKey(G)!=="pm25",bg:"camp",steps:[
  {n:"nar",t:"หน้าแล้งมาถึง ดอยสุเทพเริ่มจางหายไปในหมอกสีส้ม ฝุ่นมาตามนัดเหมือนทุกปี"},
  {n:"kati",f:"pout",l:"casual",t:"น้ำมูกหนูเป็นสีเทาแล้วค่ะ…"},
  {n:"coach",t:G=>(G.fac.airgym||0)>0||(G.fac.purifier||0)>0?"ปีนี้เรามีเครื่องกรองอากาศ ซ้อมได้เต็มที่ แค่ค่าไฟขึ้นหน่อย":"ฝุ่นอยู่ราวสัปดาห์ 38 ถึง 46 ซ้อมได้ผลลดลงสิบเปอร์เซ็นต์ เครื่องฟอกอากาศช่วยได้ทุกปี แต่ก็กินไฟ ไส้กรองก็ต้องเปลี่ยน คิดดูดี ๆ นะ"}]},
 {id:"yt_intro_elnino",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytKey(G)==="elnino"&&G.week>=1,steps:[
  {n:"nar",t:"กรมอุตุฯ ประกาศว่าปีนี้เอลนีโญมาแรง หน้าร้อนจะร้อนที่สุดในรอบสิบปี"},
  {n:"coach",t:"ราวสัปดาห์ 41 ถึง 52 ห้องซ้อมจะร้อนเหมือนเตาอบ ซ้อมได้ผลน้อยลง เด็ก ๆ จะล้าเร็ว ถ้าติดแอร์ห้องซ้อมไว้ก่อนก็สบาย แต่ค่าไฟก็แพงนะ"},
  {n:"kati",f:"happy",l:"casual",t:"หนูจะเอาน้ำแข็งใส่กระติกมาไว้ข้างเวทีเลยค่ะ!"},
  {n:"nar",t:"🔥 ปีเอลนีโญ: สัปดาห์ 41–52 ซ้อมได้ผลน้อยลงและล้าเพิ่ม ติดแอร์ห้องซ้อมได้ที่หน้าจัดการค่าย"}]},
 {id:"yt_heat_start",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytIn(G,"elnino"),steps:[
  {n:"nar",t:"สี่สิบสององศา ยางรถมอเตอร์ไซค์หน้าค่ายนิ่มจนจอดไม่อยู่ ไข่ไก่ที่ทิ้งไว้บนหลังคาสังกะสีสุกเป็นไข่ดาว"},
  {n:"kati",f:"surprised",l:"casual",t:"ครูคะ! เชือกเวทีร้อนจนพิงไม่ได้แล้วค่ะ!"},
  {n:"coach",t:G=>coolRoom(G)?"ดีที่เราติดแอร์ไว้ ย้ายเข้าไปซ้อมข้างในได้เต็มที่ ค่าไฟก็ยอมจ่ายไป":"ซ้อมเบา ๆ ดื่มน้ำเยอะ ๆ ใครหน้ามืดให้บอกครูทันที ร้อนแบบนี้ไปอีกหลายสัปดาห์"}]});
(()=>{const Y2=104;for(const e of EVENTS){if(!TROUBLE_IDS.includes(e.id))continue;const w0=e.when;e.annual=true;
  e.when=G=>{if(!w0(G)||G.week===44||G.week===49)return false;const now=absWeek(G),A=G.seenAbs||{};
    const own=A[e.id]!=null?A[e.id]:(G.seen&&G.seen[e.id])?now-52:null;if(own!=null&&now-own<Y2)return false;
    if(TROUBLE_IDS.some(id=>A[id]!=null&&now-A[id]<6))return false;
    let h=0;for(const c of e.id)h=(h*31+c.charCodeAt(0))>>>0;return mulberry32(((G.seed||1)*7+now*131+h)>>>0)()<.25;};}})();
// v1.39: the player's own story: grandpa's real grandchild who left a good office job in Bangkok
EVENTS.push(
 {id:"me_photo",look:"casual",when:G=>G.week>=5,bg:"night",steps:[
  {n:"nar",t:"ระหว่างเก็บของในห้องปู่ คุณเจอกล่องรองเท้าเก่า ข้างในเต็มไปด้วยรูปถ่ายสีซีด"},
  {n:"nar",t:"รูปหนึ่งเป็นเด็กตัวเล็กใส่นวมใหญ่เกินมือ ยืนข้างปู่ชัยหน้าเวที มีเด็กผู้หญิงผมเปียยืนชูสองนิ้วอยู่ด้านหลัง ข้าง ๆ มีจักรยานเด็กสองคันพิงกันอยู่"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`นี่หนูเองค่ะ! แล้วนี่ก็${CALL(G,"kati")}! ตอนนั้นตัวยังไม่ถึงเชือกเวทีเส้นบนเลย`},
  {n:"kati",f:"happy",l:"casual",t:"วันนั้นเราปั่นจักรยานแข่งกันรอบวัดทั้งบ่ายเลยค่ะ พอเย็นย่าก็ทำข้าวเหนียวมะม่วงรอเราสองคน"},
  {choice:[{t:"ไม่นึกเลยว่าจะได้กลับมาอยู่ที่นี่อีก",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"หนูนึกค่ะ… หนูนึกมาตลอดว่าสักวันคุณจะกลับมา"}]},
   {t:"แล้ววันนั้นใครปั่นชนะ",fx:G=>{add(G,"kati","bond",3);MEM(G,"kati_bike");},then:[{n:"kati",f:"happy",l:"casual",t:"เสมอกันค่ะ! ตกคูน้ำพร้อมกัน ย่าตีก้นทั้งสองคนด้วย"}]}]},
  {n:"nar",t:"คืนนั้นรูปใบนั้นถูกเอาไปตั้งไว้บนหิ้ง ข้างรูปปู่ชัย"}]},
 {id:"me_office",look:"casual",when:G=>G.week>=11,bg:"camp",steps:[
  {n:"nar",t:"เบอร์กรุงเทพฯ โทรเข้ามาตอนกำลังดูเด็ก ๆ ซ้อมเตะ หน้าจอขึ้นว่า 'บอส (อย่ารับวันหยุด)'"},
  {n:"npc",who:"อดีตเจ้านายที่กรุงเทพฯ",t:G=>`คุณ${ME(G)} ปิดงบไตรมาสนี้ไม่มีใครทำได้ตรงเท่าคุณเลย กลับมาเถอะ บริษัทให้เงินเดือนเพิ่ม 30 เปอร์เซ็นต์ พร้อมรถประจำตำแหน่ง`},
  {n:"nar",t:"ปลายสาย ได้ยินเสียงแอร์ในห้องประชุม เสียงคีย์บอร์ด และใครบางคนบ่นเรื่อง KPI"},
  {n:"nar",t:"หน้าค่าย กะทิตะโกนนับเตะ มะลิหัวเราะ ครูแดงเป่านกหวีดเสียงแตก"},
  {choice:[{t:G=>`ขอบคุณ${PA(G)} แต่ตอนนี้ที่นี่คืองานจริง ๆ แล้ว`,fx:G=>{roster(G).forEach(f=>{f.trust=Math.min(100,f.trust+3);f.morale=Math.min(100,f.morale+4);});},then:[{n:"kati",f:"flustered",l:"casual",t:"…หนูได้ยินนะคะ! หนูไม่ได้แอบฟัง แค่ยืนตรงนี้พอดี!"}]},
   {t:G=>`ขอคิดดูก่อนนะ${PA(G)} (แล้ววางสาย)`,fx:G=>{add(G,"kati","morale",-3);},then:[{n:"coach",t:"ไม่ต้องรีบตอบหรอก แต่ครูอยากให้รู้ว่าเด็ก ๆ มองทางเข้าค่ายทุกเช้า กลัวว่าวันหนึ่งจะไม่เจอเธอ"}]}]},
  {n:"nar",t:"(บัญชีค่ายที่คุณจัดใหม่ ใคร ๆ ก็ดูรู้เรื่อง คนในตำบลเชื่อถือค่ายขึ้น ชื่อเสียง +1)"},{fx:G=>{G.rep+=1;}}]},
 {id:"me_grave",look:"casual",when:G=>G.week>=40,bg:"temple",steps:[
  {n:"nar",t:"เช้าวันพระ คุณกับกะทิไปกราบปู่ชัยกับย่าที่ธาตุหลังวัด เอาพวงมาลัยกับนวมเก่าคู่แรกของปู่ไปวางไว้"},
  {n:"kati",f:"sad",l:"casual",t:G=>`ปู่คะ ย่าคะ ${ME(G)}กลับมาแล้วนะคะ แล้วก็ไม่ได้มาแค่หน้าร้อนด้วย`},
  {choice:[{t:G=>`ปู่${PA(G)} หลานจะดูแลค่ายกับกะทิให้ดีที่สุด`,fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);},then:[{n:"nar",t:"ลมพัดผ่านต้นโพธิ์ ใบไม้ร่วงลงมาบนนวมคู่นั้นใบหนึ่งพอดี"},{n:"kati",f:"happy",l:"casual",t:"ปู่ได้ยินแล้วค่ะ หนูเชื่อแบบนั้น"}]},
   {t:"(ไม่พูดอะไร แค่นั่งลงข้าง ๆ กะทิ)",fx:G=>{add(G,"kati","bond",5);},then:[{n:"nar",t:"สองคนนั่งเงียบอยู่นาน จนเสียงระฆังเพลดังขึ้น"}]}]}]});
// v1.40: Kru Daeng takes leave more than once; while he is away only Rin's remarks are left
const leaveSteps=(G,why,wk,post)=>[{inject:G2=>{G2.coachAwayAbs=absWeek(G2)+wk;G2.flags.coachBack=false;if(typeof addMail==="function")addMail(G2,{kind:"letter",from:"ครูแดง",title:post[0],body:post[1]});return [];}},
  {n:"nar",t:`ครูแดงลา ${wk} สัปดาห์ · ช่วงนี้ไม่มีคำแนะนำจากครู${inCamp(G,"rin")?" มีแค่ข้อสังเกตของริน":""}`}];
EVENTS.push(
 {id:"daeng_leave_monk",look:"fight",when:G=>G.week>=17&&G.week<=19&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"เจ้าของค่าย หลานชายครูจะบวช ครูต้องไปช่วยงานที่วัดสองสัปดาห์ ไปแห่นาค ไปโกนหัว ไปนั่งฟังพระสวด"},
  {n:"kati",f:"surprised",l:"casual",t:"ครูแดงจะโกนหัวด้วยเหรอคะ!?"},
  {n:"coach",t:"ครูไม่ได้บวช! …แต่ถ้าแพ้พนันเรื่องฟุตบอลกับพ่อนาค ก็อาจจะโกน"},
  {n:"rin",f:"happy",l:"casual",t:"ระหว่างนี้ฉันจะบันทึกทุกอย่างไว้ให้ค่ะ แต่ตัดสินใจแทนไม่ได้นะคะ ฉันแค่วิเคราะห์"},
  {inject:G=>leaveSteps(G,"monk",2,["ข่าวจากงานบวช","งานบวชหลานเรียบร้อยดี ครูแพ้พนันบอลกับพ่อนาค เลยต้องโกนหัวไปด้วย อย่าหัวเราะตอนครูกลับนะ ฝากเด็ก ๆ วิ่งตอนเช้าด้วย — ครูแดง"])}]},
 {id:"daeng_leave_knee",look:"fight",when:G=>G.week>=40&&G.week<=42&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"หมอนัดผ่าตัดเข่าเล็ก ๆ ครูต้องนอนโรงพยาบาลสองสัปดาห์ ไม่ต้องห่วง หมอบอกว่าเข่าครูแข็งแรงเหมือนอายุห้าสิบ"},
  {n:"mali",f:"pout",l:"casual",t:"ครูแดงอายุหกสิบแปดนี่คะ…"},
  {n:"coach",t:"ก็นั่นแหละ ดีกว่าอายุจริงตั้งสิบแปดปี! ช่วงนี้ช่วงสำคัญ ตัดสินใจกันเองให้ดี ครูดูไลฟ์จากเตียงนะ"},
  {inject:G=>leaveSteps(G,"knee",2,["จากเตียงโรงพยาบาล","พยาบาลห้ามครูตะโกนเชียร์ไลฟ์ ครูเลยเชียร์ในใจจนความดันขึ้น ไม่ต้องมาเยี่ยม เอาเวลาไปซ้อม ถ้าจะเยี่ยมเอาส้มตำมาด้วย — ครูแดง"])}]});
EVENTS.push({id:"daeng_leave",look:"fight",when:G=>G.week>=29&&G.week<=31&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"เจ้าของค่าย ครูขอลากลับบ้านที่สุรินทร์สองสัปดาห์นะ หลานสาวแต่งงาน"},
  {n:"coach",t:"ตารางซ้อมครูเขียนแปะไว้ที่ผนังแล้ว ช่วงนี้ต้องตัดสินใจเองทั้งหมดนะ ครูเชื่อมือ"},
  {n:"kati",f:"surprised",t:"ห้ะ! สองสัปดาห์เลยเหรอคะ! …ไม่เป็นไรค่ะ หนูจะคุมทุกคนซ้อมเอง!"},{inject:G=>{G.coachAwayAbs=absWeek(G)+2;G.flags.coachBack=false;if(typeof addMail==="function")addMail(G,{kind:"letter",from:"ครูแดง (สุรินทร์)",title:"โปสการ์ดจากสุรินทร์",body:"ถึงเด็ก ๆ ค่ายศิริชัย งานแต่งหลานสนุกมาก ครูรำมวยโชว์แขกจนเอวเคล็ด อย่าลืมพันมือทุกครั้งก่อนซ้อม อย่าให้กะทิสั่งวิ่งเกินวันละสิบรอบ แล้วอย่าให้มะลิเปิดเพลงลูกทุ่งดังเกิน — ครูแดง (ป.ล. ฝากรดน้ำต้นมะม่วงด้วย)"});return [];}},
  {n:"nar",t:"ครูแดงลาพักร้อน 2 สัปดาห์ · คำแนะนำของครูจะหายไปจนกว่าครูจะกลับ"}]});

// ================= v1.13.1 longer outings: a small shared moment at each place =================
const DATE_BEATS={
 eat:[{n:"ข้าวซอยสองชามมาวางตรงหน้า ไอร้อนลอยขึ้นมาพร้อมกลิ่นเครื่องแกง",q:"ข้าวซอยร้านนี้เผ็ดไม่ใช่เล่นนะคะ… ผู้จัดการกินเผ็ดได้ไหม?",o:[["ได้สิ เติมพริกอีกช้อน",2,"ฮะ ๆ ใจกล้าจริง ๆ เดี๋ยวน้ำตาไหลไม่รู้ด้วยนะ"],["ขอน้ำแข็งเพิ่มสักแก้ว…",1,"ฮ่า ๆ หน้าแดงเลย น่ารักดีนะคะ"]]},
      {n:"ป้าแดงเดินมาเติมน้ำซุปให้ แล้วกระซิบว่า \"มากับแฟนเหรอลูก\"",q:"…ป้าแกพูดอะไรนะคะ! ไม่ได้ยินเลยค่ะ!",o:[["ป้าบอกว่าเราดูเข้ากันดี",2,"อะ— อะไรของป้าเนี่ย…"],["ป้าถามว่าจะเอาไข่ต้มไหม",1,"อ๋อ… นึกว่าอะไร"]]}],
 market:[{n:"ตลาดนัดคึกคัก เสียงแม่ค้าเรียกลูกค้าดังไปทั้งถนน",q:"ดูนั่นสิคะ ซุ้มปาเป้าได้ตุ๊กตา! ลองไหม?",o:[["ปาให้ ต้องได้ตัวใหญ่สุด",2,"ได้จริงด้วย! หนูจะตั้งไว้หัวเตียงเลย"],["ปาเองเลย ฝีมือนักมวยต้องแม่น",1,"เดี๋ยวโชว์ให้ดู! …พลาดซะงั้น ฮ่า ๆ"]]},
      {n:"กลิ่นลูกชิ้นปิ้งกับขนมครกลอยมาแตะจมูก",q:"กินอะไรดีคะ ลูกชิ้นปิ้งหรือขนมครก?",o:[["ซื้อทั้งสองอย่าง แบ่งกันกิน",2,"แบ่งกันกินแบบนี้ อร่อยขึ้นเป็นสองเท่าเลยนะ"],["แล้วแต่เธอเลือก",1,"งั้นขนมครก! ร้อน ๆ อร่อยที่สุด"]]}],
 temple:[{n:"เสียงระฆังวัดดังกังวาน ใบโพธิ์ไหวเบา ๆ ตามลม",q:"ผู้จัดการอธิษฐานว่าอะไรเหรอคะ?",o:[["ขอให้ทุกคนในค่ายปลอดภัย",2,"…เหมือนกันเลยค่ะ หนูก็ขอแบบนั้น"],["ความลับ บอกไม่ได้",1,"ขี้ตืดจัง! ไว้วันหลังต้องบอกนะ"]]},
         {n:"คุณทั้งสองช่วยกันปล่อยปลาลงบ่อหลังวัด",q:"ปลาตัวนี้ดิ้นแรงจัง เหมือนหนูตอนโดนครูแดงดุเลย",o:[["ต้องปล่อยเบา ๆ แบบนี้",2,"มืออุ่นดีจังค่ะ… เอ่อ หมายถึงปลาน่ะ!"],["ปล่อยเลย เดี๋ยวมันหายใจไม่ทัน",1,"ไปดีนะเจ้าปลา~"]]}],
 cafe:[{n:"จอในคาเฟ่ฉายไฟต์เก่าของแชมป์จังหวัดเมื่อปีก่อน",q:"ดูจังหวะนี้สิคะ ถ้าเป็นหนู จะสวนตรงนี้ไหม?",o:[["สวนด้วยศอก ตอนเขาลดการ์ด",2,"ใช่เลย! ผู้จัดการตาถึงขึ้นนะเนี่ย"],["รอให้เขาเหนื่อยก่อน",1,"ปลอดภัยไว้ก่อนสินะ… ก็จริง"]]},
      {n:"บิงซูชาไทยถ้วยใหญ่วางอยู่กลางโต๊ะ ช้อนสองคัน",q:"ถ้วยเดียวสองคน… ใครกินคำแรกดีคะ?",o:[["เธอกินก่อนเลย",2,"งั้น… อ้าม! อร่อยมากเลย ผู้จัดการก็ลองสิ"],["แข่งกันกินให้หมดเร็วสุด",1,"สมเป็นค่ายมวย! ปวดหัวจี๊ดเลยย!"]]}],
 river:[{n:"ลมเย็นพัดมาจากแม่น้ำ แสงอาทิตย์สีส้มทอดยาวบนผิวน้ำ",q:"ปั่นแข่งกันถึงสะพานไหมคะ? ใครแพ้เลี้ยงน้ำ!",o:[["ได้ ให้เธอนำไปก่อนสามช่วงตัว",2,"ใจดีแบบนี้ แพ้ไม่รู้ด้วยนะ!"],["เอาจริงเลยนะ",1,"แฮ่ก… แฮ่ก… ขาสั่นไปหมดแล้ว"]]},
       {n:"คุณสองคนจอดจักรยานนั่งพักบนท่าน้ำ เท้าแกว่งเหนือผิวน้ำ",q:"…เงียบดีนะคะ ตรงนี้ หนูชอบมาคนเดียวบ่อย ๆ",o:[["งั้นต่อไปมาสองคนก็ได้",2,"…อื้อ สัญญาแล้วนะคะ"],["ขอบคุณที่พามาที่ลับนะ",1,"ที่ลับของหนู… ตอนนี้ก็เป็นของผู้จัดการด้วยแล้ว"]]}],
 spar:[{n:"สองคนยืนกลางเวทีซ้อม ถุงมือเป้าคู่หนึ่งกับนวมคู่หนึ่ง",q:"ผู้จัดการถือเป้าให้หนูหน่อยนะ ระวังมือด้วยล่ะ!",o:[["ถือนิ่ง ๆ ให้เธอปล่อยเต็มแรง",2,"เสียงดังดีมาก! อีกชุด!"],["ขอให้เบามือหน่อยนะ…",1,"ฮ่า ๆ ไม่ต้องกลัว หนูคุมแรงได้"]]}]};
const _dateScene=dateScene;
dateScene=function(G,id,act){const steps=_dateScene(G,id,act);const L=DATE_BEATS[act];if(!L&&!(typeof HANG_BEATS!=="undefined"&&HANG_BEATS[id])||typeof TALK==="undefined"||!TALK[id])return steps; /* v1.91.451: the shared date questions are written in the five girls' voice (คะ) — Baiyok / Pailin skip them */const f=G.F[id];f.beats=f.beats||{};const kb=f.beats[act]||0,own=typeof hangBeat==="function"&&HANG_BEATS[id];/* v1.91.523: the shared lines are written in Kati's voice, so they stay hers (each once, then her own rows); the other four have their own */
  let B;if(own&&(id!=="kati"||!L||kb>=L.length||romOf(G,id)&&Math.random()<.5))B=hangBeat(G,f,act);if(!B){if(!L)return steps;f.beats[act]=kb+1;B=L[kb%L.length];}
  const look=act==="spar"?"train":"casual";const D=G._date;
  const beat=[{n:"nar",t:B.n},{n:id,f:"happy",l:look,t:B.q},{choice:B.o.map(([t,sc,rep])=>({t,fx:()=>{if(D)D.score+=sc;},then:[{n:id,f:sc>=2?"flustered":"happy",l:look,t:rep}]}))}];
  const at=steps.findIndex(s=>s&&s.inject);steps.splice(at<0?steps.length:at,0,...beat);return steps;};
// v1.15: camp-mates squabble over something silly and ask to settle it in the ring; the manager decides
function sparBout(G,a,b){const A=G.F[a],B=G.F[b];const s=x=>Object.values(x.a).reduce((p,v)=>p+v,0)/14+(x.morale-60)/30;const r=mulberry32(G.seed+G.week*71)();
  const w=s(A)+(r-.5)*3>=s(B)?A:B,l=w===A?B:A;[A,B].forEach(f=>{gainXP(G,f,22);f.fatigue=Math.min(100,f.fatigue+8);});add(G,w.id,"morale",4);add(G,l.id,"morale",-1);return {w,l};}
const SPAR_FEUD=[
 {id:"feud_kati_mali",a:"kati",b:"mali",from:14,lines:[
  {n:"nar",t:"เย็นวันพุธ เสียงโวยวายดังมาจากหลังค่าย"},
  {n:"mali",f:"pout",l:"train",t:"พี่กะทิ! ข้าวเหนียวมะม่วงห่อสุดท้ายมะลิจองไว้แล้วนะ ใครกินไป!"},
  {n:"kati",f:"surprised",l:"train",t:"ก็ไม่ได้เขียนชื่อไว้นี่… หิวก็ต้องกินสิ!"},
  {n:"mali",f:"angry",l:"train",t:"งั้นขึ้นเวทีกันเลย! ใครแพ้ซื้อมาคืนสองห่อ!"}],
  win:{kati:"ขอบคุณสำหรับข้าวเหนียวสองห่อล่วงหน้านะ มะลิ~",mali:"ฮึ่ม! พรุ่งนี้สองห่อนะพี่ ห้ามลืม!"},
  stop:[{n:"kati",f:"sad",l:"train",t:"…ขอโทษนะมะลิ พรุ่งนี้พี่ซื้อมาให้"},{n:"mali",f:"happy",l:"train",t:"เอาสองห่อ! …ล้อเล่น ห่อเดียวก็ได้"}]},
 {id:"feud_mali_rin",a:"mali",b:"rin",from:20,lines:[
  {n:"nar",t:"ห้าทุ่ม เพลงลูกทุ่งดังลั่นจากห้องพักนักมวย"},
  {n:"rin",f:"angry",l:"casual",t:"มะลิ ตามตารางคือนอนสี่ทุ่ม ชีพจรตอนเช้าของเธอจะพังหมด"},
  {n:"mali",f:"pout",l:"casual",t:"ตารางตารางตาราง! พี่รินไม่เคยสนุกเลยเหรอ"},
  {n:"rin",f:"angry",l:"casual",t:"…ก็ได้ พรุ่งนี้เช้าขึ้นเวที ถ้าฉันชนะ เธอต้องนอนตามตาราง"}],
  win:{rin:"ข้อมูลไม่เคยโกหก… สี่ทุ่มนะคะ มะลิ",mali:"เย้! คืนนี้เปิดเพลงต่อ~ (เบา ๆ ก็ได้)"},
  stop:[{n:"rin",f:"sad",l:"casual",t:"…ฉันพูดแรงไป ขอโทษนะ ใส่หูฟังแทนได้ไหม"},{n:"mali",f:"happy",l:"casual",t:"ได้ ๆ แต่พี่รินต้องฟังเพลงมะลิสักเพลงนะ"}]},
 {id:"feud_kati_rin",a:"kati",b:"rin",from:24,lines:[
  {n:"rin",f:"happy",l:"train",t:"กะทิ ฉันนับไว้ ซ้อมวันนี้การ์ดเธอตกสิบเจ็ดครั้ง"},
  {n:"kati",f:"angry",l:"train",t:"นับทำไมเล่า! หนูไม่ได้ขอให้นับ!"},
  {n:"rin",f:"happy",l:"train",t:"ถ้าไม่เชื่อ ขึ้นเวทีสักยกก็ได้ ฉันจะเล่นหัวทุกครั้งที่การ์ดตก"},
  {n:"kati",f:"angry",l:"train",t:"ได้! ผู้จัดการคะ ขอขึ้นเวทีนะ!"}],
  win:{kati:"เห็นไหม! การ์ดตกแต่หมัดก็ถึงก่อน!",rin:"สิบแปดครั้งแล้วค่ะ กะทิ"},
  stop:[{n:"rin",f:"sad",l:"train",t:"…ฉันแค่อยากให้เธอไม่เจ็บตอนขึ้นชกจริง"},{n:"kati",f:"happy",l:"train",t:"รู้แล้วน่า… งั้นช่วยนับต่อก็ได้ แต่บอกเบา ๆ นะ"}]}];
EVENTS.push(...SPAR_FEUD.map(E=>({id:E.id,look:"train",bg:"gym",when:G=>G.week>=E.from&&G.F[E.a].camp==="player"&&G.F[E.b].camp==="player"&&!G.F[E.a].injury&&!G.F[E.b].injury,steps:[...E.lines,
  {choice:[{t:"อนุญาต ขึ้นเวทีซ้อมกัน 1 ยก (ทั้งคู่ EXP +22 · ล้า +8)",then:[{n:"nar",t:"ทั้งคู่ใส่นวม ขึ้นเวทีหลังค่าย นักเรียนมามุงดูกันเต็ม"},{inject:G=>{const r=sparBout(G,E.a,E.b);
      return [{n:"nar",t:`จบยกหนึ่ง ${r.w.name}ได้เปรียบชัดเจน`},{n:r.w.id,f:"happy",l:"train",t:E.win[r.w.id]},{n:r.l.id,f:"pout",l:"train",t:"…ไว้แก้มือ!"}];}}]},
   {t:"ห้ามไว้ ให้คุยกันดี ๆ (ความเชื่อใจ +3)",fx:G=>{add(G,E.a,"trust",3);add(G,E.b,"trust",3);},then:E.stop}]}]})));
// v1.15: Kati (effort) vs Ploy (talent) — the season's spine
EVENTS.push(
 {id:"ploy_dawn",look:"train",when:G=>G.week>=10&&G.F.ploy.met,bg:"camp",steps:[
  {n:"nar",t:"ตีห้า ฟ้ายังไม่สว่าง กะทิวิ่งรอบหมู่บ้านรอบที่หก มีคนวิ่งสวนมาในชุดวอร์มสีม่วง"},
  {n:"ploy",f:"surprised",l:"casual",t:"…กะทิ? ซ้อมเช้าขนาดนี้ทุกวันเลยเหรอ"},
  {n:"kati",f:"happy",l:"train",t:"ทุกวันค่ะ! หนูไม่ได้เก่งแบบพี่ ก็ต้องตื่นก่อนพี่สิคะ"},
  {n:"ploy",f:"sad",l:"casual",t:"…ฉันไม่เคยต้องตื่นตีห้าเลย บางทีก็อิจฉานะ คนที่มีอะไรให้ไล่ตาม"},
  {choice:[{t:"พลอยก็มีคนไล่ตามอยู่ข้างหลังนะ ระวังไว้",fx:G=>{add(G,"kati","morale",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",l:"casual",t:"ฮึ… ก็ดี ฉันจะรอดูว่าจะตามทันเมื่อไหร่"}]},
   {t:"ไปวิ่งด้วยกันไหม สามคน",fx:G=>{add(G,"ploy","bond",6);add(G,"kati","bond",2);},then:[{n:"nar",t:"สามรอบต่อมา พลอยหยุดหอบเป็นคนแรก กะทิหันมายิ้มกว้าง"},{n:"ploy",f:"flustered",l:"casual",t:"…อย่าบอกใครนะ ว่าฉันแพ้เรื่องวิ่ง"}]}]}]},
 {id:"ploy_ko40",look:"casual",when:G=>G.week>=17&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"วิทยุชุมชนรายงานผลมวยคืนนี้: \"พลอย พยัคฆ์ทอง ชนะน็อกตั้งแต่ยกแรก ใช้เวลาแค่ 40 วินาที\""},
  {n:"kati",f:"sad",l:"casual",t:"สี่สิบวินาที… หนูซ้อมมาทั้งชีวิต แต่พี่เขาใช้สี่สิบวินาที"},
  {choice:[{t:"พรสวรรค์พาเขามาถึงยอด แต่ความพยายามพาเธอไปได้ไกลกว่านั้น",fx:G=>{add(G,"kati","morale",8);add(G,"kati","bond",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"…ไกลกว่านั้น อือ หนูจะจำคำนี้ไว้นะคะ"}]},
   {t:"งั้นพรุ่งนี้ซ้อมเพิ่มอีกชั่วโมง",fx:G=>{gainXP(G,G.F.kati,15);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},then:[{n:"kati",f:"angry",l:"casual",t:"สองชั่วโมงเลยค่ะ!"}]}]}]},
 {id:"kati_overwork",look:"train",when:G=>G.week>=28&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"เที่ยงคืน ไฟห้องซ้อมยังเปิดอยู่ กะทินั่งพิงกระสอบ มือยังพันผ้าอยู่ หลับไปตอนไหนไม่รู้"},
  {n:"nar",t:"โทรศัพท์ข้างกระสอบสว่างขึ้น ข้อความจากนุ่น: 'ทิ ไฟห้องซ้อมเปิดอยู่ มองเห็นจากหน้าบ้าน นอนได้แล้ว'"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"sad",l:"train",show:[],t:"…อ๊ะ ผู้จัดการ หนูแค่… อยากเตะเพิ่มอีกนิด พี่พลอยไม่ต้องซ้อมขนาดนี้ก็เก่งกว่าหนูแล้ว"},
  {choice:[{t:"การพักก็เป็นส่วนหนึ่งของการซ้อม ไปนอนได้แล้ว",fx:G=>{G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-10);add(G,"kati","trust",5);add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",l:"train",t:"…ค่ะ แต่พรุ่งนี้ตีห้านะคะ!"}]},
   {t:"งั้นฉันจับเป้าให้ อีกยี่สิบนาทีแล้วนอน",fx:G=>{gainXP(G,G.F.kati,18);add(G,"kati","bond",6);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+5);},then:[{n:"nar",t:"ยี่สิบนาทีกลายเป็นหนึ่งชั่วโมง เสียงเป้าดังไปทั้งซอย"},{n:"kati",f:"happy",l:"train",t:"วันนี้หนูเตะได้ดีที่สุดเลย เพราะมีคนจับเป้าให้"}]}]}]},
 {id:"ploy_fear",look:"casual",when:G=>G.week>=38&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"หลังไฟต์รอบอำเภอ พลอยชนะคะแนนแบบหวุดหวิดเป็นครั้งแรก คุณเจอเธอนั่งอยู่ริมแม่น้ำ"},
  {n:"ploy",f:"sad",l:"casual",t:"ยกสามเมื่อคืน ฉันเหนื่อยจนมือสั่น ไม่เคยเป็นแบบนี้มาก่อน"},
  {n:"ploy",f:"sad",l:"casual",t:"ทุกคนเรียกฉันว่าพรสวรรค์ แต่ถ้าวันหนึ่งฉันแพ้… ฉันจะเหลืออะไร"},
  {choice:[{t:"เหลือตัวเธอที่ต้องเริ่มพยายามจริง ๆ เป็นครั้งแรก",fx:G=>{add(G,"ploy","bond",7);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…พยายามเป็นครั้งแรก ฟังดูน่ากลัวแต่ก็น่าลองนะ"}]},
   {t:"ไม่ต้องห่วง กะทิไม่ได้ตั้งใจจะเอาอะไรไปจากเธอ นอกจากเข็มขัด",fx:G=>{add(G,"ploy","bond",4);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",l:"casual",t:"ฮ่า… บอกเธอด้วยว่าฉันจะรอที่ไฟนอล"}]}]}]},
 {id:"fah_mali",look:"casual",when:G=>G.week>=16&&G.F.mali.camp==="player"&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"ตลาดเย็น มะลิกำลังจะหยิบไส้กรอกไม้สุดท้าย มีมือที่มีรอยสักหยิบตัดหน้าไป"},
  {n:"fah",f:"happy",l:"casual",t:"ช้าไปหนึ่งจังหวะนะ เด็กไชยา บนเวทีก็จะช้าแบบนี้แหละ"},
  {n:"mali",f:"pout",l:"casual",t:"ฟ้า! อยู่รุ่น B เหมือนกันแล้วยังจะมาแย่งไส้กรอกอีก!"},
  {choice:[{t:"เก็บไว้แก้แค้นบนเวทีนะ มะลิ",fx:G=>{add(G,"mali","morale",6);add(G,"fah","bond",3);},then:[{n:"fah",f:"happy",l:"casual",t:"ชอบแววตานั่นแฮะ เจอกันบนเวที"}]},
   {t:"เลี้ยงไส้กรอกทั้งสองคนเลย",fx:G=>{G.cash-=120;add(G,"mali","bond",4);add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:"…นายนี่แปลกคนนะ เลี้ยงคู่แข่งด้วย ขอบใจ"}]}]}]});
// v1.15: the camp talks about last week's big fight
const LOSS_SELF={kati:"…หนูขอโทษนะคะ ซ้อมมาขนาดนั้นแล้วยัง…",mali:"ฮือ… มะลิเตะไม่ถึงเลยสักลูก",rin:"ข้อมูลฉันผิดตรงไหน… ฉันต้องรู้ให้ได้"};
// v1.22.1: rotate so the morning-after talk doesn't repeat word for word
const WIN_TEASE={kati:[a=>`เห็นไหม! ${a}เมื่อคืนสุดยอดไปเลย ค่ายเราไม่ธรรมดา!`,a=>`${a}! หนูดูจากมุมเวทีแล้วขนลุกเลย ซ้อมด้วยกันอีกนะ`,a=>`ค่ายเราชนะติดกันแล้วนะ ${a} ทั้งตำบลต้องพูดถึงเราแน่ ๆ`],
  mali:[a=>`${a}เมื่อคืนเท่มาก~ มะลิตะโกนจนเสียงแหบเลย!`,a=>`ฉลองด้วยขนมครกถาดใหญ่เลย! ${a}จ่ายนะ ฮิ ๆ`,a=>`${a}~ ป้าแต๋วบอกจะตั้งชื่อเมนูตามเธอแล้วนะ!`],
  rin:[a=>`ฉันจดไว้แล้วค่ะ ความแม่นของ${a}เมื่อคืนสูงที่สุดของปี`,a=>`${a} ยกสองเธอคุมระยะได้ดีกว่าค่าเฉลี่ยมากค่ะ ฉันมีกราฟ`,a=>`ชนะครั้งนี้เพิ่มโอกาสเข้าท็อปสี่ของ${a}ไปอีกนิดค่ะ`]};
const pickR=(L,G,k=0)=>{if(!Array.isArray(L))return L;G.rot=G.rot||{};const n=G.rot[k]=(G.rot[k]||0)+1;return L[n%L.length];};
const WIN_SELF={kati:["แต่ยังไม่พอหรอกค่ะ! เป้าหมายของหนูยังอยู่ข้างหน้าอีกไกล","ขอบคุณค่ะ… แต่หนูยังเห็นจุดพลาดตัวเองอีกเยอะเลย","ชนะแล้ว! คืนนี้ขอนอนเร็วหน่อย พรุ่งนี้ตีห้าเหมือนเดิมค่ะ","เมื่อคืนนุ่นเพื่อนหนูชูป้ายสะกดชื่อหนูผิดอีกแล้วค่ะ …แต่หนูชอบป้ายนั้นที่สุดเลย"],
  mali:["เย้~ แต่มะลิยังไม่อิ่มนะ! ขอไฟต์ต่อไปเลย","ขาบวมนิดหน่อย แต่คุ้ม~ ใครทำขนมครกให้มะลิหน่อย!","เมื่อคืนมะลิเห็นแม่ยิ้มในแชตด้วยนะ~","เงินรางวัลไฟต์นี้มะลิคิดไว้แล้วค่ะ~ ส่งบ้านครึ่ง อีกครึ่งซื้อไข่เค็มมาทดลองขนมครก"],
  rin:["ชนะตามที่คำนวณไว้ค่ะ …แต่ส่วนต่างคะแนนยังแคบเกินไป ต้องดีกว่านี้","ผลออกมาตามโมเดลค่ะ ฉันจะปรับโมเดลให้แม่นกว่านี้อีก","…ดีใจค่ะ ฉันแค่แสดงออกไม่เป็น","ฉันส่งผลไฟต์ให้แพรวแล้วค่ะ เธอตอบเป็นสติกเกอร์แมวเต้น ฉันกำลังตีความอยู่"]};
const COACH_WIN=["ชนะแล้วอย่าเหลิง พรุ่งนี้ตีห้าเหมือนเดิม","ดี แต่ยกสองการ์ดตก ครูเห็นนะ","ปู่ชัยดูอยู่ ชนะแบบนี้ท่านคงพอใจ","กินให้อิ่ม นอนให้พอ แล้วกลับมาซ้อม","ชนะได้ก็แพ้ได้ อย่าลืมว่าวันนี้ได้มาเพราะอะไร"];
/* v1.91.166 (Man): a regional title — the whole village hears, the aunties bring breakfast; up to four cups per edition, so every line rotates */
const CUP_ME={kati:["ขอบคุณค่ะป้า ๆ …ปู่คะ หนูเอาถ้วยกลับบ้านได้แล้วนะ","ป้าคะ หนูกินไม่ทันแล้ว! …แต่หนูจะไม่ปฏิเสธไก่ย่างหรอกนะคะ"],
  mali:["ป้าขา~ มะลิกินหมดทุกปิ่นโตเลยค่ะ! …ขอห่อกลับไปฝากแม่ด้วยได้ไหมคะ","ขนมครกอีกแล้ว~ มะลิรักหมู่บ้านนี้ที่สุดเลย!"],
  rin:["ขอบคุณค่ะ …ฉันไม่ได้คำนวณเผื่อข้าวเหนียวสามกระติกไว้ในแผนเลย","ฉันจะบันทึกไว้ค่ะ ทุกครั้งที่ได้ถ้วย ปิ่นโตเพิ่มขึ้นเฉลี่ยสองเถา"],
  fah:["ป้า ๆ! ฟ้าถ่ายรูปกับถ้วยให้ป้าทุกคนเลย! ยืนเรียงกัน เร็ว ๆ","ไลฟ์เลย! ป้า ๆ โบกมือหน่อย คนดูอยากเห็นแฟนคลับตัวจริงของฟ้า!"],
  ploy:["…ขอบคุณค่ะ สมัยอยู่พยัคฆ์ทอง ไม่เคยมีใครถือปิ่นโตมาหาพลอยแบบนี้เลย","ป้าคะ ไม่ต้องตักให้พลอยเยอะขนาดนั้น …ก็ได้ค่ะ อีกทัพพีเดียว"]};
const CUP_ARRIVE=["ยังไม่ทันแปดโมง ป้า ๆ ในหมู่บ้านก็เดินถือปิ่นโตมายืนเต็มหน้าประตูค่าย",
  "รอบนี้ป้า ๆ มากันเร็วกว่าเดิม บางคนขี่มอเตอร์ไซค์พ่วงข้างมาพร้อมหม้อแกงทั้งหม้อ",
  "หน้าค่ายมีโต๊ะพับมาตั้งรอตั้งแต่ตีหก ไม่มีใครรู้ว่าใครเป็นคนเอามาตั้ง",
  "ถ้วยที่สี่ เสียงประกาศจากหอกระจายข่าวหมู่บ้านดังตั้งแต่ตีห้าครึ่ง ป้า ๆ มากันก่อนนักมวยตื่นเสียอีก"];
const CUP_TAEW=[n=>`${n}! ป้าดูไลฟ์ทั้งคืน ตีกะละมังจนบุบไปใบหนึ่งแล้วลูก! ส้มตำไม่ใส่ปู ไก่ย่าง ข้าวเหนียว กินให้หมดนะ`,
  n=>`${n}! ใบที่แล้วกะละมังบุบ ใบนี้ป้าเปลี่ยนมาตีฝาหม้อแทน …ก็บุบอีกนั่นแหละ`,
  n=>`ป้าตั้งชื่อเมนูใหม่แล้วนะ "ตำ${n}" เผ็ดสามเม็ด เท่ากับจำนวนถ้วยของค่ายเราไง`,
  n=>`${n}… ป้าขายส้มตำหน้าวัดมาสามสิบปี ไม่เคยมีข่าวไหนขายดีเท่าข่าวค่ายนี้เลยลูก`];
const CUP_AUNT=[["ป้าบุญมี ตลาดเช้า",r=>`แชมป์${r}เชียวนะ! สมัยปู่ชัยยังหนุ่ม ป้าเคยเห็นแต่ในทีวี วันนี้มาอยู่หน้าบ้านเราเอง`],
  ["ยายเฉลียว ร้านขนมครก",r=>`ยายทำขนมครกมาสองถาด ถาดหนึ่งให้แชมป์${r} อีกถาดให้คนที่ยังไม่ได้ถ้วย จะได้มีแรง`],
  ["ป้าสมร แม่ค้าผลไม้",r=>`มะม่วงน้ำดอกไม้ลูกที่สวยที่สุดในแผง ป้าเก็บไว้ให้แชมป์${r}คนเดียว คนอื่นห้ามแย่งนะ`],
  ["ป้าจุก ร้านกาแฟโบราณ",r=>`ชาเย็นแก้วนี้ป้าไม่คิดตังค์ แชมป์${r}กินฟรีทั้งปี …แต่มาเล่าเรื่องไฟต์ให้ป้าฟังทุกเช้านะ`]];
const CUP_COACH=["แชมป์ภาคแล้วพรุ่งนี้ก็ตีห้าเหมือนเดิม …แต่เช้านี้ ให้กินก่อน","กินให้อิ่มแล้วไปขอบคุณป้า ๆ ให้ครบทุกคน มวยเราอยู่ได้เพราะคนแถวนี้",
  "ปู่ชัยเคยบอกครูว่า วันไหนป้า ๆ ถือปิ่นโตมาหน้าค่าย วันนั้นค่ายเราเป็นของหมู่บ้านแล้ว","ครบสี่ภาคแล้ว …ครูไม่มีอะไรจะสอนเช้านี้ กินไป"];
const CUP_END=["เช้านั้นทั้งค่ายนั่งกินข้าวกันบนเวทีซ้อม ป้าแต๋วขอยืมถ้วยไปตั้งหน้าร้านส้มตำหนึ่งวัน",
  G=>`ข้าวที่เหลือพอเลี้ยงทั้งค่ายไปอีกสองมื้อ ${hasPet(G,"dog")?petIntro(G,"dog"):"หมาข้างค่าย"}ได้กระดูกไก่ไปหนึ่งถุงใหญ่`,
  "ป้า ๆ กลับไปตอนสาย ทิ้งปิ่นโตไว้เต็มโต๊ะ พร้อมกระดาษแผ่นเล็กเขียนว่า \"ล้างแล้วเอามาคืนด้วย\"",
  "ถ้วยทั้งสี่ใบเรียงอยู่บนชั้นเดียวกับรูปปู่ชัย ป้า ๆ ยืนพนมมือไหว้รูปปู่ก่อนกลับ"];
function cupNewsSteps(G,L,me,m){const rn=(typeof RG!=="undefined"&&RG[L.cup]&&RG[L.cup].name)||L.cupName||"ภาค";
  const k=Math.max(0,Math.min(3,((G.region&&G.region.cups||[]).length||1)-1)),A=CUP_AUNT[k],own=CUP_ME[me.id];
  return [
  {n:"nar",t:`เช้าวันต่อมา ข่าว${me.name}คว้าแชมป์${rn}ไปทั่วหมู่บ้าน ตั้งแต่ร้านส้มตำหน้าวัดยันตลาดเช้า`},
  {n:"nar",t:CUP_ARRIVE[k]},
  {n:"npc",who:"ป้าแต๋ว",t:CUP_TAEW[k](me.name)},
  {n:"npc",who:A[0],t:A[1](rn)},
  {n:me.id,f:"happy",l:"casual",t:own?pickR(own,G,"cup_"+me.id):"ขอบคุณค่ะป้า ๆ ทุกคนเลย!"},
  ...(m?[{n:m.id,f:"happy",l:"casual",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`ยินดีด้วยนะ ${me.name}!`}]:[]),
  ...(coachOn()?[{n:"coach",t:CUP_COACH[k]}]:[]),
  {n:"nar",t:typeof CUP_END[k]==="function"?CUP_END[k](G):CUP_END[k]}];}
function aftermathSteps(G,L){const me=G.F[L.a],op=G.F[L.b];const mates=roster(G).filter(f=>f.id!==me.id);const m=mates[0];if(L.cup)return cupNewsSteps(G,L,me,m);const steps=[];
  if(L.win==="A"){steps.push({n:"nar",t:`เช้าวันต่อมา ข่าว${me.name}เอาชนะ${op.name}ไปทั่วหมู่บ้าน`});
    if(m)steps.push({n:m.id,f:"happy",l:"train",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`ยินดีด้วยนะ ${me.name}!`});
    if(op.id==="ploy")steps.push({n:me.id,f:"flustered",l:"train",t:"หนู… ชนะพี่พลอยได้จริง ๆ เหรอ ตีห้าทุกวันมันไม่เสียเปล่าเลย"});
    else steps.push({n:me.id,f:"happy",l:"train",t:WIN_SELF[me.id]?pickR(WIN_SELF[me.id],G,"s_"+me.id):"แต่ยังไม่พอหรอก!"});
    if(coachOn())steps.push({n:"coach",t:pickR(COACH_WIN,G,"c")});}
  else{if(op.id==="ploy")steps.push({n:"nar",t:"คืนนั้น พลอยเดินลงจากเวทีไปโดยไม่หันกลับมามองเลยสักครั้ง",show:[{id:"ploy",back:true}]});
    steps.push({n:"nar",t:`หลังแพ้${op.name} ${me.name}นั่งเงียบอยู่มุมห้องซ้อมทั้งเช้า`});
    steps.push({n:me.id,f:"sad",l:"train",t:op.id==="ploy"&&me.id==="kati"?"พี่พลอยยังไกลเกินไป… หรือหนูไม่มีทางไปถึงจริง ๆ":LOSS_SELF[me.id]||"…ขอโทษนะ"});
    if(m)steps.push({n:m.id,f:"sad",l:"train",t:m.id==="rin"?`${me.name} ยกสองเธอนำอยู่นะ ฉันมีตัวเลขยืนยัน ไม่ได้แย่อย่างที่คิด`:m.id==="mali"?`${me.name}~ มะลิทำขนมครกไว้ให้แล้ว กินก่อนแล้วค่อยเศร้าต่อนะ`:`${me.name}… ตีห้าพรุ่งนี้ หนูรอซ้อมด้วยนะ`});
    steps.push({choice:[{t:"แพ้ครั้งนี้บอกเราว่าต้องแก้อะไร ไปแก้ด้วยกัน",fx:G=>{add(G,me.id,"morale",6);add(G,me.id,"trust",3);},then:[{n:me.id,f:"happy",l:"train",t:{kati:"…ค่ะ! ครั้งหน้าหนูจะไม่แพ้แบบเดิมอีก",mali:"อื้อ! ครั้งหน้ามะลิเตะให้ถึงทุกลูกเลย!",rin:"ฉันจะทำตารางแก้จุดอ่อนให้เสร็จคืนนี้ค่ะ"}[me.id]||"…ค่ะ!"}]},
      {t:"วันนี้พักก่อน ไปกินอะไรอร่อย ๆ กัน",fx:G=>{add(G,me.id,"bond",4);add(G,me.id,"morale",3);me.fatigue=Math.max(0,me.fatigue-5);},then:[{n:me.id,f:"flustered",l:"casual",t:{kati:"…ขอบคุณนะคะ วันนี้หนูขอแค่นี้ก็พอ",mali:"หมูกระทะได้ไหม~ มะลิหายเศร้าทันทีเลย",rin:"…ไม่มีเหตุผลทางสถิติที่ของอร่อยจะช่วย แต่ฉันจะไปค่ะ"}[me.id]||"…ขอบคุณนะ"}]}]});}
  return steps;}
// v1.16: year-end hooks — beating them is what makes Ploy and Fah look at Sirichai
/* ---------- v1.91.526 (Man, 23 Dec: "tighter is good, add but never cut") — year one pulled together: Boss Suea shows his face early,
   the torn page sets up the debt, he starts taking notes on us, and the year closes on both. Nothing old was removed. ---------- */
const y1Mine=(G,L)=>[...((L||{}).A||[]),...((L||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player");
const y1Qual=G=>(G.season||1)>1||y1Mine(G,G.qual);
const y1KatiIn=G=>{const F=((G.finalists||{}).A||[]).length?G.finalists.A:((G.semis||{}).A||[]);return F.includes("kati");};
EVENTS.push(
 {id:"tiger_street",pri:1,look:"casual",bg:"market_morning",when:G=>(G.season||1)===1&&G.week>=8&&G.week<=20&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"เช้าวันตลาดนัด คุณกับกะทิแวะซื้อน้ำแข็งเข้าค่าย รถเก๋งสีทองจอดขวางหน้าร้าน กระจกเลื่อนลงครึ่งบาน"},
  {n:"npc",who:"เถ้าแก่เสือ",t:"นี่เหรอ หลานลุงชัย …นึกว่าค่ายนั้นปิดไปแล้วเสียอีก"},
  {n:"kati",f:"angry",l:"casual",t:"ยังไม่ปิดค่ะ! เปิดทุกวันด้วย!"},
  {n:"npc",who:"เถ้าแก่เสือ",t:"ขยันก็ดี ผมชอบคนขยัน แต่ค่ายมวยไม่ได้อยู่ได้ด้วยความขยันหรอกนะคุณ"},
  {n:"nar",t:"เขามองผ้าพันมือเก่า ๆ ของกะทิ แล้วเลื่อนกระจกขึ้น รถสีทองแล่นออกไปช้า ๆ"},
  {choice:[
   {t:"เมื่อกี้ใครน่ะ",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"เถ้าแก่เสือ เจ้าของพยัคฆ์ทองค่ะ คนที่มาชวนหนูย้ายค่าย …เขามองค่ายเราเหมือนมองของที่ลดราคาอยู่เลย"}]},
   {t:"กลับไปซ้อมกันเถอะ",fx:G=>{add(G,"kati","morale",3);},then:[{n:"kati",f:"happy",l:"casual",t:"ค่ะ! วันนี้หนูจะเตะกระสอบให้ดังไปถึงค่ายเขาเลย!"}]}]}]},
 {id:"debt_page",pri:1,look:"casual",bg:"gymdusk",when:G=>(G.season||1)===1&&G.week>=13&&G.week<=26&&G.debt>0&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"ค่ำวันศุกร์ คุณนั่งไล่บัญชีเก่าของปู่ทีละหน้า งานแบบนี้คุณทำมาหลายปีที่กรุงเทพฯ ตัวเลขทุกบรรทัดลงตรงกันหมด"},
  {n:"nar",t:"ยกเว้นเดือนหนึ่งเมื่อสามปีก่อน ทั้งหน้าถูกฉีกออกไป เหลือแค่เศษกระดาษติดสันสมุด"},
  {n:"coach",t:"เดือนนั้นแหละที่ปู่ไปกู้สหกรณ์ ครูถามกี่รอบ แกก็ตอบแค่ว่า 'เอาไปซ่อมของสำคัญ'"},
  {n:"nar",t:"กะทิที่นั่งพับผ้าพันมืออยู่ข้างเวทีหยุดมือ แล้วพับผืนเดิมซ้ำอีกรอบ"},
  {choice:[
   {t:"กะทิรู้ไหมว่าปู่ซ่อมอะไร",fx:G=>{add(G,"kati","bond",2);},then:[{n:"kati",f:"flustered",l:"casual",t:"ม-ไม่รู้ค่ะ! หนูไปกวาดลานก่อนนะคะ!"},{n:"nar",t:"ลานเพิ่งกวาดไปเมื่อเย็นนี้เอง"}]},
   {t:"ปิดสมุด แล้วไปช่วยเธอพับผ้า",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"…ผู้จัดการคะ ของที่ซ่อมไปแล้วน่ะ ถ้ามันแพงมาก ๆ มันยังคุ้มอยู่ไหมคะ"},{n:"nar",t:"เธอถามโดยไม่มองหน้า มือข้างหนึ่งวางอยู่บนเข่าตัวเอง"}]}]}]},
 {id:"tiger_notice",pri:2,look:"casual",bg:"local",when:G=>(G.season||1)===1&&G.week>=21&&G.week<=26&&evSeen({id:"qual_result"}),steps:[
  {inject:G=>y1Qual(G)?[
    {n:"nar",t:"หน้ากระดานผลรอบตำบล เถ้าแก่เสือยืนเอามือไพล่หลัง อ่านชื่อค่ายศิริชัยซ้ำสองรอบ"},
    {n:"npc",who:"เถ้าแก่เสือ",t:"ต้นปีผมบอกลูกน้องว่า ค่ายนี้ไม่ต้องไปยุ่ง เดี๋ยวก็ปิดเอง …ผมคงต้องคิดใหม่"}]:[
    {n:"nar",t:"หน้ากระดานผลรอบตำบล ไม่มีชื่อค่ายศิริชัย แต่เถ้าแก่เสือยังยืนรอคุณอยู่ตรงนั้น"},
    {n:"npc",who:"เถ้าแก่เสือ",t:"ตกรอบแล้วพรุ่งนี้ก็ยังตื่นมาซ้อมตีห้ากันอีกใช่ไหม …ค่ายที่แพ้แล้วไม่ยอมเลิก น่ารำคาญกว่าค่ายที่ชนะซะอีก"}]},
  {n:"nar",t:"เขาหยิบนามบัตรออกมา จดชื่อนักมวยของคุณไว้ด้านหลังทีละคน แล้วเก็บใส่กระเป๋าเสื้อ"},
  {n:"coach",t:"คนอย่างเขาไม่เคยจดชื่อใครเล่น ๆ …ช่วงนี้ดูแลเด็ก ๆ ให้ดีนะ"}]}
);
/* the year's books: the torn page goes back in */
function y1Close(G,key){if(key==="bankrupt")return [];const S=[{n:"nar",bg:"gymdusk",t:G.debt>0?`คืนนั้นคุณลงบัญชีปีแรกในสมุดเล่มเก่าของปู่ หนี้ยังเหลือ ${fmt(G.debt)}`:"คืนนั้นคุณลงบัญชีปีแรกในสมุดเล่มเก่าของปู่ ช่องหนี้เหลือศูนย์เป็นครั้งแรกในรอบสามปี"}];
  if(evSeen({id:"debt_page"})&&evSeen({id:"debt_visit"})&&inCamp(G,"kati"))S.push(
    {n:"nar",t:"กะทิวางกระดาษแผ่นหนึ่งที่พับไว้จนยับ ลงตรงรอยฉีกพอดี พอพลิกดูด้านหลัง ก็เจอลายมือปู่ที่เธอไม่เคยเห็นมาก่อน"},
    {n:"npc",who:"ปู่ชัย",t:"'ค่าเข่ากะทิ แพงที่สุดที่เคยจ่าย …คุ้มที่สุดด้วย'"},
    {n:"kati",f:"flustered",l:"casual",t:"…ปู่นะปู่ ทำไมไม่บอกหนูตั้งแต่แรก"});
  return S;}
function y1Tease(G,key){return key==="bankrupt"?[]:[{n:"nar",bg:"night",t:"อีกฟากของอำเภอ ไฟในห้องทำงานค่ายพยัคฆ์ทองยังเปิดอยู่ เถ้าแก่เสือยืนตัวตรงคุยโทรศัพท์"},{n:"npc",who:"เถ้าแก่เสือ",t:"…ครับ ค่ายนั้นยังไม่ปิดครับ ขอเวลาผมอีกปีเดียว"}];}
/* v1.91.569: before week 14 of the first year Mali is only met; she comes to the gate herself later (mali_come) */
const maliEarly=G=>(G.season||1)===1&&G.week<14;
function season2Hooks(G,key){if(key==="bankrupt")return [];const S=[];
  const beatPloy=G.champ.A==="kati"&&G.finalists.A.includes("ploy"),beatFah=G.champ.B==="mali"&&G.finalists.B.includes("fah");
  if(beatPloy||G.F.ploy.bond>=50){S.push({n:"nar",bg:"camp",t:"สามวันหลังไฟนอล มีคนมายืนหน้าประตูค่ายตั้งแต่ตีห้า ในกางเกงมวยสีม่วงที่ทุกคนจำได้ ราวกับพร้อมจะซ้อมได้ทันที",show:[{id:"ploy",back:true}]},
    ...(beatPloy?[{n:"ploy",f:"sad",l:"casual",t:"ฉันแพ้เป็นครั้งแรกในรอบสามปี… แปลกดี คืนนั้นใจเต้นแรงกว่าทุกครั้งที่ชนะเลย"},
      {n:"ploy",f:"flustered",l:"casual",t:"สัญญาฉันกับพยัคฆ์ทองเหลืออีกปี ฉันยังเป็นกัปตันที่นั่น… แต่ตอนตีห้า ฉันเป็นของตัวเอง ค่ายนี้รับคนมาวิ่งด้วยไหม"}]:
     [{n:"ploy",f:"flustered",l:"casual",t:"สัญญาฉันกับพยัคฆ์ทองเหลืออีกปี… ระหว่างนี้ ตอนเช้าฉันขอมาวิ่งกับที่นี่ได้ไหม"}]),
    {choice:[{t:"ประตูค่ายนี้เปิดรอเธออยู่แล้ว",fx:G=>{add(G,"ploy","bond",6);G.s2=Object.assign(G.s2||{},{ploy:"yes"});},then:[{n:"ploy",f:"happy",l:"casual",t:"…ขอบคุณ งั้นพรุ่งนี้ตีห้า ฉันจะมาวิ่งกับกะทิ"}]},
     {t:"คิดให้ดีก่อนนะ เธอยังเป็นกัปตันของฝั่งโน้น",fx:G=>{G.s2=Object.assign(G.s2||{},{ploy:"later"});},then:[{n:"ploy",f:"happy",l:"casual",t:"ยุติธรรมดี… ฉันจะกลับมาใหม่"}]}]});}
  if(beatFah||G.F.fah.bond>=50)S.push({n:"fah",f:beatFah?"angry":"happy",l:"casual",t:beatFah?"เด็กไชยานั่นเตะฟ้าจนหูอื้อเลยนะ! …ปีหน้าฟ้าขอมาซ้อมที่นี่ ไม่งั้นแก้มือไม่ได้สักที":"เฮ้ ปีหน้าฟ้าขอย้ายมาค่ายนายได้ไหม! ที่พยัคฆ์ทองมันน่าเบื่อแล้ว"});
  if(!S.length&&inCamp(G,"kati")&&!inCamp(G,"ploy")&&G.F.ploy.met)S.push({n:"nar",bg:"river_dawn",t:"ตีห้าของวันรุ่งขึ้น กะทิออกไปวิ่งเหมือนทุกวัน มีคนวิ่งสวนมาในชุดวอร์มสีม่วง แล้วคราวนี้ไม่ได้วิ่งผ่านไป"},
    {n:"ploy",f:"flustered",l:"casual",t:"กะทิ …ปีหน้า ขอวิ่งด้วยได้ไหม"},{n:"kati",f:"happy",l:"casual",with:"ploy",t:"ตีห้าตรงนะคะพี่พลอย ห้ามสาย!"}); /* v1.91.526: nobody closes year one without a door to year two */
  else if(S.length)S.push({n:"nar",t:"ปีหน้า ค่ายศิริชัยอาจมีนักมวยมากกว่าที่ใครคิด…"});
  return S;}
// v1.16: Rin's own arc — the analyst who left Payak Thong and has to decide whether she is a fighter
EVENTS.push(
 {id:"rin_notebook",look:"casual",when:G=>G.week>=30&&G.F.rin.camp==="player"&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"รินวางสมุดปกดำเล่มหนาลงบนโต๊ะ หน้าแรกเขียนว่า \"พลอย · 2 ปี · 41 ไฟต์\""},
  {n:"rin",f:"sad",l:"casual",t:"ตอนอยู่พยัคฆ์ทอง ฉันจดทุกไฟต์ของพี่พลอย… เขาให้ฉันวิเคราะห์คู่ชกของเธอ แต่ฉันแอบวิเคราะห์เธอด้วย"},
  {n:"rin",f:"happy",l:"casual",t:"จุดอ่อนเดียวของพี่พลอยคือยกท้าย ๆ เธอไม่เคยเหนื่อยจริง ๆ เลยไม่รู้ว่าต้องทำยังไงตอนเหนื่อย"},
  {choice:[{t:"ให้กะทิดูสมุดเล่มนี้",fx:G=>{G.F.kati.ployNotes=true;add(G,"kati","morale",5);add(G,"rin","trust",3);},then:[{n:"kati",f:"surprised",l:"train",t:"พี่รินคะ… นี่มันขุมทรัพย์ชัด ๆ! หนูจะลากพี่พลอยไปถึงยกห้าให้ได้!"},{n:"nar",t:"(กะทิแม่นขึ้นเมื่อเจอพลอย)"}]},
   {t:"เก็บไว้ ให้กะทิชนะด้วยฝีมือตัวเอง",fx:G=>{add(G,"rin","bond",5);add(G,"kati","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"…เข้าใจค่ะ บางเรื่องข้อมูลก็ช่วยไม่ได้ ต้องใช้ใจ"}]}]}]},
 {id:"rin_fighter",look:"fight",when:G=>G.week>=36&&G.F.rin.camp==="player",bg:"gym",steps:[
  {n:"nar",t:"หลังซ้อมเสร็จ รินนั่งดูมือที่พันผ้าของตัวเองอยู่นาน"},
  {n:"rin",f:"sad",l:"fight",t:"ผู้จัดการคะ… ทุกคนเรียกฉันว่า \"ยัยแว่นนักวิเคราะห์\" ฉันเป็นนักมวยจริง ๆ หรือแค่คนที่ชอบตัวเลข"},
  {choice:[{t:"เธอคือนักมวยที่อ่านเกมเก่งที่สุดที่ฉันเคยเห็น",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"fight",t:"…ประโยคนี้ ฉันจะจดไว้หน้าแรกเลยค่ะ"}]},
   {t:"ไฟต์หน้า ลองชกโดยไม่ดูโน้ตสักไฟต์สิ",fx:G=>{const f=G.F.rin;f.a.comp=Math.min(stCap(f),f.a.comp+.5);f.a.iq=Math.min(stCap(f),f.a.iq+.3);add(G,"rin","trust",4);},then:[{n:"rin",f:"angry",l:"fight",t:"ไม่ดูโน้ต… น่ากลัวแต่ก็น่าลอง ได้ค่ะ!"},{n:"nar",t:"(ความใจนิ่งและการอ่านเกมของรินดีขึ้น)"}]}]}]});

// ---------- v1.21: opponent's parting words, shown in a bubble over her head after the bell ----------
const POST_BUBBLE={
 ploy:{win:["ยังไม่ถึงเวลาของเธอหรอก {foe}","พี่ไม่ได้ซ้อมหนักกว่าเธอหรอก พี่แค่เกิดมาเก่งกว่า","สิ่งที่เธอซ้อมมาทั้งปี พี่ทำได้ตั้งแต่ครั้งแรกที่ลอง","อย่าทำหน้าแบบนั้น ช่องว่างระหว่างเรามันไม่ใช่เรื่องที่ความพยายามปิดได้","ค่ายศิริชัยสอนได้แค่นี้เหรอ น่าเสียดายตัวเธอนะ {foe}","ยังเร็วไปสิบปี","พี่ไม่ต้องจำชื่อเธอหรอก คนที่แพ้พี่มีเยอะเกินไป","บอกผู้จัดการ{me}ด้วย ว่าพี่รอรอบชิงอยู่ ถ้าลูกค่ายเขาไปถึงนะ","เหนื่อยแล้วเหรอ พี่ยังไม่ได้เริ่มเหงื่อออกเลย"],lose:["…ดีมาก ครั้งหน้าพี่จะเอาคืนให้ถึงที่สุด","จำวันนี้ไว้ให้ดีนะ {foe} เพราะมันจะไม่เกิดขึ้นอีก","พรสวรรค์แพ้ความพยายามงั้นเหรอ… พี่ไม่เชื่อหรอก","…พี่จะไม่ร้องไห้ต่อหน้าเธอหรอก แต่คืนนี้อาจจะ","อย่าเพิ่งเหลิง พี่แพ้ครั้งเดียว เธอแพ้พี่มากี่ครั้งแล้ว"],winKati:["ยังไม่ถึงเวลาของเธอหรอก กะทิ… แต่ใกล้แล้ว","ทุกครั้งที่เธอล้ม เธอลุกเร็วขึ้น… มันน่ารำคาญนะ กะทิ"],loseKati:["เธอโตขึ้นจริง ๆ ยินดีด้วย","กะทิ… รอบชิงปีนี้ พี่จะไม่ออมมือแม้แต่หมัดเดียว"]},
 fah:{win:["เห็นยัง!? นี่แหละฟ้า! จำชื่อไว้ให้ดี!","อ่อนไปนะ ไปซ้อมมาใหม่!"],lose:["ไม่นับ! ไม่นับ! เมื่อกี้ฟ้าเท้าลื่น!","…ชิ เก่งขึ้นนี่ จำไว้เลยนะ รอบหน้าไม่รอด!"]}};
const POST_GENERIC={
 win:["ค่ายร้างก็ยังเป็นค่ายร้าง!","ซ้อมมาแค่นี้เองเหรอ?","ขอบคุณสำหรับแต้มนะจ๊ะ~","ไปบอกครูแดงด้วยนะว่าแพ้ใคร","ชกดีนะ แต่วันนี้เป็นวันของฉัน"],
 lose:["ไม่ยุติธรรม! กรรมการตาบอดหรือไง!","เมื่อคืนนอนไม่พอเลยอ่ะ…","เดี๋ยวรีแมตช์! ขอรีแมตช์!","โอ๊ย… ขาฉัน… ไว้เจอกันใหม่นะ!","เก่งจริง ยอมรับเลย ขอไหว้หนึ่งที"],
 draw:["เสมอเหรอ… ไม่จบแค่นี้แน่","ครั้งหน้าตัดสินกันให้ขาด!"]};
const QBUB={gang:{win:["ฮ่า! บอกแม่ค้าเตรียมดอกไว้เลย!","ค่ายมวยก็แค่นี้! ไปซ้อมมาใหม่!"],lose:["จำไว้! แก๊งหมวกกันน็อกไม่จบแค่นี้!","โอ๊ย… หมวกบุบ ใครจ่ายค่าหมวก!","ไปบอกหัวหน้า… ค่ายนี้ของจริง!"],draw:["วันนี้ไว้ก่อน!"]},
 rooster:{win:["เอ้กอีเอ้ก!! (ยืนบนเชือกขันยาวสามนาที)","(จิกพื้นเวทีสามทีเหมือนนับแต้มตัวเอง)"],lose:["…ก๊อก (เดินคอตกลงจากเวที)","กุ๊ก… (ขนร่วงไปสองเส้น แต่ยังเชิดหน้า)"],draw:["ก๊อก?"]},
 bull:{win:["มอออออ!! (ส่ายหางรอบเวที)","(เอาเขาดันเสามุมจนเอียง)"],lose:["มอ… (นอนลงกลางเวที ไม่ยอมลุกจนได้หญ้า)","(เดินกลับคอก กระดิ่งไม่ดังแล้ว)"],draw:["มอ?"]}};
// v1.35: a lot more (and sillier) parting words; {me} becomes the player's name
POST_GENERIC.win.push("ฝากบอกผู้จัดการ{me}ด้วยนะ ว่าซื้อนวมใหม่ได้แล้ว","วันนี้ฉันกินข้าวมันไก่มาสองจาน พลังเต็มร้อย!","แพ้แล้วอย่าร้องนะ… เอ้า ทิชชู่","แม่ฉันดูไลฟ์อยู่! แม่! หนูชนะ!",
 "ค่ายศิริชัย… ชื่อเพราะดีนะ ไว้ฉันจะจำได้","ขอเซลฟี่หน่อย เอาไว้ลงเพจว่าชนะใคร","รอบหน้ามาใหม่ แต่ขอให้ซ้อมมาก่อนนะ","คุณ{me}! ถ้าเบื่อค่ายนั้นมาค่ายฉันได้นะ",
 "ฉันชนะเพราะเมื่อเช้าไหว้ศาลพระภูมิมาสองรอบ","เอาล่ะ ไปกินหมูกระทะฉลองกัน! …เธอไม่ได้รับเชิญนะ");
POST_GENERIC.lose.push("ไม่ใช่ฉันแพ้ นวมมันลื่น!","ผู้จัดการ{me}ใช่ไหม… ฝากบอกว่าลูกค่ายคุณมือหนักชะมัด","เมื่อกี้ฉันออมมือนะ…จริง ๆ นะ…ไม่เชื่อเหรอ",
 "แม่ฉันดูไลฟ์อยู่… แม่ ปิดไลฟ์ก่อนนะแม่","ขอยืมน้ำแข็งประคบหน่อยได้ไหม ค่ายฉันลืมเอามา","ฉันจะกลับไปขายส้มตำกับแม่แล้ว …ล้อเล่น เจอกันใหม่!",
 "ใครเปิดแอร์ในเวที! ฉันหนาวจนชกไม่ออก!","เดี๋ยวนะ ยกห้าแล้วเหรอ ฉันนับได้แค่สาม","เธอกินอะไรมาเนี่ย ขอสูตรหน่อย","ดี… ดีมาก… ช่วยเรียกรถพยาบาลแบบไม่ต้องเปิดไซเรนให้หน่อย");
POST_GENERIC.draw.push("เสมอ… งั้นแบ่งค่าตัวกันครึ่ง ๆ ไหม ล้อเล่น","ไม่มีใครแพ้ ไม่มีใครชนะ แต่ฉันเหนื่อยกว่า");
POST_BUBBLE.fah.win.push("ฮ่า! ใครเป็นราชินีตำบล? ฟ้าไง!","บอก{me}ด้วยนะ ว่าฟ้าเลี้ยงไส้กรอกฉลอง เขาไม่ได้กิน!","ไอ้กำปั้นเหล็กดูอยู่ทางบ้าน! มันต้องภูมิใจแน่!");
POST_BUBBLE.fah.lose.push("…ฟ้าไม่ได้ร้องไห้นะ! ฝุ่นเข้าตา! เวทีฝุ่นเยอะ!","รีแมตช์! พรุ่งนี้! เดี๋ยวนี้! …ขอนั่งพักก่อนแป๊บ","ฝากบอก{me} ว่าคราวหน้าอย่าส่งคนเก่งขนาดนี้มา!");
QBUB.gang.win.push("หัวหน้าต้องให้โบนัสฉันแน่ ฮ่า ๆ!","บอก{me}ด้วยนะ ดอกเดือนนี้ขึ้นอีกสิบเปอร์เซ็นต์!");
QBUB.gang.lose.push("แม่! หมวกหนูบุบ! …เอ๊ย ไม่ใช่แม่ หัวหน้า!","ผมแค่มาซื้อผักครับ ไม่ได้มาเก็บดอก จริง ๆ","ขอเบอร์ค่ายหน่อย …จะไปสมัครเรียน");
QBUB.rooster.win.push("(เดินวนรอบเวทีแบบนางงาม)","เอ้ก! (ขันใส่ไมค์โฆษกจนหอนไปทั้งงาน)");QBUB.rooster.lose.push("(แกล้งตายกลางเวที แต่ลืมตาข้างนึงแอบดู)","(บินขึ้นหลังคาเต็นท์ ไม่ยอมลงมาอีกเลย)");
QBUB.bull.win.push("(เคี้ยวเอื้องอย่างผู้ชนะ)","มอ! (ยืนบนผ้าใบจนเวทียุบไปหนึ่งมุม)");QBUB.bull.lose.push("(หันก้นใส่กรรมการแล้วเดินออก)","มอ… (เดินไปหาเจ้าของ ขอให้พากลับบ้าน)");
// v1.38: teammates meeting in the Death Match say something friendly, not a taunt
const TEAM_BUB={kati:{win:["เฮ้อ… ชกกับคนในค่ายนี่ใจเต้นกว่าชกกับพี่พลอยอีก ไปกินข้าวกันนะ","ขอโทษนะ! หนูเตะแรงไปไหม เดี๋ยวหนูประคบให้!"],lose:["เก่งมาก! หนูภูมิใจที่แพ้ให้คนในค่ายเรา","รอบหน้าหนูเอาคืนนะ! …ตอนซ้อมพรุ่งนี้เลย"]},
 mali:{win:["ฮิ ๆ มะลิชนะ~ แต่เย็นนี้มะลิเลี้ยงหมูกระทะเองนะ","ขอโทษน้า~ ขามะลิมันไปเอง!"],lose:["เก่งชะมัดเลย มะลิยอมจริง ๆ~","ฮือ… แต่ก็ดีใจที่คนชนะเป็นคนในค่ายเรา!"]},
 rin:{win:["ขอบคุณที่ชกเต็มที่ ข้อมูลไฟต์นี้มีค่ามากค่ะ","ฉันจะส่งสรุปจุดที่โดนให้นะคะ คืนนี้เลย"],lose:["…ฉันคำนวณพลาดไปจุดหนึ่ง เธอเก่งขึ้นเร็วกว่ากราฟ","ยินดีด้วยค่ะ ชนะฉันได้แปลว่าค่ายเราแข็งแรงจริง"]}};
/* v1.88: more parting words, funny and serious, plus lines that remember your history together (h2h before this fight) */
POST_GENERIC.win.push(...["ไปฝึกมาใหม่นะน้อง ฝีมือยังไม่ถึง","เธอมีแวว แต่วันนี้ยังไม่ใช่วันของเธอ","ยกแรกเธอดีนะ แต่มวยไทยมีห้ายก","การ์ดตกตอนเหนื่อย แก้ตรงนั้นก่อนแล้วค่อยมาใหม่","เคารพนะ ชกได้ใจ แต่ประสบการณ์ยังห่าง","อย่าเพิ่งท้อ ฉันก็เคยแพ้แบบนี้มาก่อน","จำความรู้สึกนี้ไว้ แล้วเอาไปซ้อม","ไปฝึกมาใหม่นะน้อง แล้วซื้อขนมมาฝากด้วย","ชนะแล้วได้กินไก่ทอดเพิ่มหนึ่งชิ้น เย้!","บอก{me}ด้วยนะ ว่าคราวหน้าส่งตัวจริงมา","ฉันว่าเธอชกดีนะ แค่ฉันดีกว่า ฮิ ๆ","ยายฉันนั่งแถวหน้า ยายตบมือดังสุดในเวทีเลย","อย่าลืมกดติดตามเพจค่ายฉันด้วยนะ","คืนนี้จะเอาเหรียญไปวางไว้ข้างหมอนเลย"]);POST_GENERIC.lose.push(...["ยอมรับ… เธอเก่งกว่าจริง ๆ","ขอบคุณที่ไม่ออมมือ ฉันจะกลับไปซ้อมให้หนักกว่านี้","วันนี้ฉันอ่านทางเธอไม่ออกเลย ครูของเธอสอนดีมาก","ฉันจะจำหมัดนั้นไว้ ปีหน้าเจอกันใหม่","แพ้ให้คนเก่งแบบนี้ ไม่เสียใจเลย","ใครเอาเปลือกกล้วยมาวางในเวที!","ฉันแค่อยากรู้ว่าพื้นเวทีนิ่มไหม …นิ่มดี","บอกโปรโมเตอร์ว่าฉันขอเปลี่ยนไปเป็นนักร้องหมอลำแล้วกัน","ไม่เป็นไร ค่าตัวยังได้ ไปซื้อชาไข่มุกปลอบใจ","กลับบ้านแม่ต้องถามแน่ว่าทำไมหน้าบวม","เห็นดาวด้วยล่ะ… ดาวสวยดีนะ"]);
const POST_CTX={"loseAgain":["อีกแล้วเหรอ!? นี่ฉันแพ้เธอครั้งที่ {n} แล้วนะ!","ทั้งปีฉันแพ้แต่ค่ายศิริชัย คนอื่นไม่มีใครทำฉันได้เลย!","ฉันเริ่มฝันร้ายเป็นหน้าเธอแล้วนะ","{n} ครั้งแล้ว… ครูฉันบอกให้ย้ายรุ่นหนีเธอแล้ว","ทำไมโปรโมเตอร์จับฉันมาเจอเธอทุกทีเลย!","ครั้งที่ {n}… ฉันจะเขียนชื่อเธอแปะกระสอบทรายไว้เลย","แพ้เธอ {n} ครั้งแล้ว ฉันต้องรื้อมวยใหม่ทั้งหมด"],"upset":["ปกติฉันชนะเธอนะ! วันนี้แค่… ช่างมันเถอะ","เธอโตขึ้นเยอะเลย ครั้งก่อน ๆ ไม่เป็นแบบนี้นี่","ยุคของฉันจบแล้วเหรอ… ไม่หรอก แค่วันนี้"],"revenge":["รอวันนี้มาตั้ง {n} ไฟต์! ในที่สุด!","ใครว่าฉันชนะเธอไม่ได้! แม่! หนูทำได้แล้ว!","หายแค้นแล้ว… ไปฉลองหมูกระทะกัน","ฉันซ้อมเพื่อวันนี้วันเดียวเลยนะ"],"winAgain":["ไปฝึกมาใหม่นะน้อง นี่ครั้งที่ {n} แล้วนะ","เจอกันกี่ทีก็ผลเดิมแหละน้อง","บอก{me}ด้วยนะ ว่าส่งคนอื่นมาบ้างก็ได้","ครั้งที่ {n} แล้ว ฉันเริ่มเกรงใจแล้วนะ","เธอเก่งขึ้นนะ แต่ยังตามฉันไม่ทัน"]};
function postCtx(op,res){const h=typeof G!=="undefined"&&G&&G.h2h&&G.h2h[op.id];if(!h)return null;
  if(res==="lose"){if(h.w>=2&&h.w>=h.l)return [POST_CTX.loseAgain,h.w+1];if(h.l>=2&&h.l>h.w)return [POST_CTX.upset,h.l];}
  if(res==="win"){if(h.l>=1&&h.l>=h.w)return [POST_CTX.winAgain,h.l+1];if(h.w>=2&&h.w>=2*h.l)return [POST_CTX.revenge,h.w];}return null;}
/* v1.88: Vector camp looks down on the provincial camp — until the contract is torn up (y5_vector_resolve), then it turns into rivals' banter */
const VECTOR_BUB={"pailin":{"win":["ค่ายที่ยังจับเวลาด้วยนาฬิกาปลุก จะชนะคนที่วัดได้ทุกจังหวะหัวใจได้ยังไง","กลับไปซ้อมใต้ต้นมะม่วงต่อเถอะ เวทีนี้ของมืออาชีพ","บอก{me}ด้วยนะ ว่าความขยันแบบบ้าน ๆ มันมีเพดาน","น่ารักดีนะ ค่ายเล็ก ๆ ที่ยังฝากชีวิตไว้กับพระเครื่องกับน้ำมันมวย","ข้อมูลของเธอ ฉันมีครบตั้งแต่ก่อนเธอขึ้นเวทีด้วยซ้ำ"],"lose":["…ค่าคลาดเคลื่อน ฉันจะสั่งตรวจเครื่องใหม่ทั้งหมด","อย่าเพิ่งดีใจ ฟลุคของค่ายบ้านนอกเกิดได้ปีละครั้ง","ตัวเลขไม่มีวันผิด ต้องมีอะไรที่ฉันยังไม่ได้วัด…"]},"vector_A":{"win":["ฉันก็เคยเป็นเด็กค่ายบ้านนอกแบบเธอ ซ้อมตามใจครู แล้วก็แพ้ตามดวง","อุบลสอนให้ฉันอดทน กรุงเทพฯ สอนให้ฉันชนะ เธอยังติดอยู่ด่านแรกเลย","ไปบอก{me}ด้วยนะ ว่าเลิกใช้สมุดจดมือได้แล้ว นี่มันปีไหน"],"lose":["…ค่ายบ้านนอกชนะได้ยังไง ระบบต้องมีจุดบอด","อย่าคิดว่าเราเหมือนกันนะ ฉันออกมาจากที่แบบนั้นแล้ว"]},"vector_B":{"win":["ช้าจัง! นี่ซ้อมบนลานตากข้าวมาเหรอ","ชกเหมือนนั่งรถสองแถว จอดทุกป้ายเลยนะ","มีห้องซ้อมติดแอร์เมื่อไหร่ค่อยมาท้าใหม่นะ น้องบ้านนอก"],"lose":["เดี๋ยว! เครื่องบอกว่าฉันต้องชนะนี่!","โชคดีล่ะสิ เวทีนี้อยู่ใกล้ทุ่งนาบ้านเธอ"]}},VECTOR_BUB_LATE={"pailin":{"win":["ยังบ้านนอกเหมือนเดิม …แต่ฉันต้องใช้ข้อมูลมากขึ้นทุกปีถึงจะชนะเธอได้"],"lose":["ปีนี้ยอมรับก็ได้ ศิริชัยไม่ใช่ค่ายบ้านนอกธรรมดา"]},"vector_A":{"win":["เกือบแล้ว เด็กบ้านนอก …ฉันพูดแบบชมนะ"],"lose":["สมุดจดมือของ{me}ยังใช้ได้อยู่จริง ๆ ด้วย"]},"vector_B":{"win":["ยังช้าอยู่ดี แต่ช้าแบบน่ากลัวขึ้นแล้วนะ"],"lose":["โอเค ลานตากข้าวก็สร้างนักมวยได้ ยอมแล้ว!"]}};
/* v1.88: `me` is our fighter — Ploy only names Kati when she actually fought Kati; {foe} becomes our fighter's name */
function postBubble(op,res,seed,me){const R=a=>a[Math.abs(seed)%a.length].replace(/\{me\}/g,typeof G!=="undefined"&&G?G.player.name:"").replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op.id==="ploy"&&op.camp!=="player"&&res!=="draw"&&me&&me.id==="kati"&&Math.abs(seed>>1)%3===0)return R(POST_BUBBLE.ploy[res+"Kati"]);
  if(op.camp==="player"&&TEAM_BUB[op.id]&&res!=="draw")return R(TEAM_BUB[op.id][res]);
  if(op.grp&&QBUB[op.grp])return R(QBUB[op.grp][res]||QBUB[op.grp].draw);
  if(VECTOR_BUB[op.id]&&res!=="draw"){const late=typeof G!=="undefined"&&G&&G.seen&&G.seen.y5_vector_resolve;return R((late?VECTOR_BUB_LATE:VECTOR_BUB)[op.id][res]);}
  if(POST_BUBBLE[op.id]&&res!=="draw")return R(POST_BUBBLE[op.id][res]);
  {const c=!op.canon&&postCtx(op,res);if(c&&Math.abs(seed>>2)%10<7)return R(c[0]).replace(/\{n\}/g,c[1]);}
  const P=typeof PERSONA!=="undefined"&&PERSONA[op.name];if(P&&res==="win"&&seed%3===0)return P.line;
  return R(POST_GENERIC[res]);}

// =====================================================================================
// v1.21 CONTENT PACK — decisions with real trade-offs, two-girls-one-evening choices,
// closeness milestones, heartfelt and sportsmanship moments, and a lot more silly neighbours
// =====================================================================================
const inCamp=(G,id)=>G.F[id]&&G.F[id].camp==="player";
const metR=(G,id)=>G.F[id]&&G.F[id].met;
const tire=(G,v)=>roster(G).forEach(f=>f.fatigue=Math.max(0,Math.min(100,f.fatigue+v)));
const cheer=(G,v)=>roster(G).forEach(f=>f.morale=Math.max(0,Math.min(100,f.morale+v)));

DILEMMAS.push(
 {id:"d_tourists",from:6,to:46,need:G=>true,bg:"gym",look:"train",steps:[
  {n:"nar",t:"รถตู้สีขาวจอดหน้าค่าย นักท่องเที่ยวสิบสองคนลงมาพร้อมกล้องและเสื้อลายช้าง"},
  {n:"npc",who:"มาร์ก (ไกด์ทัวร์)",t:"ซาหวัดดีคร้าบ! ทัวร์ผมอยากเรียนมวยไทยของแท้ จ่ายหัวละห้าร้อย ทั้งวันเลยได้ไหมครับ"},
  {n:"coach",t:"เงินดีนะ แต่สอนฝรั่งสิบสองคนทั้งวัน เด็ก ๆ เราได้เหนื่อยแทนซ้อมแน่"},
  {choice:[{t:"สอนทั้งวัน (+฿6,000 · ทุกคนล้า +12)",fx:G=>{G.cash+=6000;tire(G,12);},then:[{n:"npc",who:"มาร์ก (ไกด์ทัวร์)",img:"mark_guide_pain",t:"ขาผมไม่มีความรู้สึกแล้วครับ… แต่ไฟว์สตาร์! รีวิวให้แน่นอน!"},{n:"nar",t:"รีวิวห้าดาวขึ้นในเว็บท่องเที่ยวคืนนั้นเอง"}]},
   {t:"ครูแดงสอนครึ่งวัน นักมวยช่วยนิดหน่อย (+฿2,500 · ล้า +4)",fx:G=>{G.cash+=2500;tire(G,4);},then:[{n:"coach",t:"ไหว้ครูก่อน! ไม่ใช่ไฮไฟว์! …เออ ไฮไฟว์ก็ได้"}]},
   {t:"ให้นักมวยโชว์ไหว้ครูรำมวยอย่างเดียว (+฿1,500 · ชื่อเสียง +0.3)",fx:G=>{G.cash+=1500;G.rep+=.3;cheer(G,2);},then:[{n:"nar",t:"นักท่องเที่ยวยืนเงียบดูการรำไหว้ครูจนจบ แล้วปรบมือนานเป็นนาที"}]},
   {t:"ขอโทษนะ ช่วงนี้ซ้อมหนัก (กำลังใจ +2)",fx:G=>cheer(G,2),then:[{n:"npc",who:"มาร์ก (ไกด์ทัวร์)",t:"โอเคครับ! งั้นขอเซลฟี่หน้าป้ายค่ายแทน~"}]}]}]},
 {id:"d_tiktok",from:10,to:46,need:G=>G.rep>=8&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"train",steps:[
  {n:"nar",t:"คลิป 'เตะมะพร้าวให้แตกในทีเดียว' กำลังเป็นกระแสทั่วประเทศ ยอดวิวหลักล้านทุกคลิป"},
  ...[{n:"mali",f:"happy",t:"มะลิทำได้! ที่ไชยาเตะมะพร้าวเล่นกันตั้งแต่เด็ก~ ขอถ่ายนะ ขอถ่ายนะ!"}],
  {n:"rin",f:"pout",t:"มะพร้าวแก่แข็งเท่าหัวเข่าคนนะคะ โอกาสหน้าแข้งช้ำสูงมาก"},
  {choice:[{t:"ให้มะลิเตะเลย! (ชื่อเสียง +1.5 · มะลิล้า +6)",fx:G=>{G.rep+=1.5;if(inCamp(G,"mali"))G.F.mali.fatigue=Math.min(100,G.F.mali.fatigue+6);add(G,"mali","bond",3);},then:[{n:"nar",t:"ปั้ก! มะพร้าวแตกสองซีก น้ำกระเด็นใส่กล้อง ยอดวิวทะลุสองล้านในคืนเดียว"},{n:"mali",f:"happy",t:"แต่แข้งมะลิ… ฮือ… ขอน้ำแข็งด้วยค่า~"}]},
   {t:"ให้รินคำนวณจุดเตะที่ปลอดภัยก่อน (ชื่อเสียง +0.8)",fx:G=>{G.rep+=.8;add(G,"rin","bond",3);},then:[{n:"rin",f:"happy",t:"เตะตรงรอยต่อเปลือก มุมสี่สิบห้าองศา… โอเค ปลอดภัยแล้วค่ะ"},{n:"nar",t:"คลิปได้ยอดวิวรองลงมา แต่มีคนแชร์ว่า 'นี่คือมวยไทยสายวิทยาศาสตร์'"}]},
   {t:"ไม่เล่นกระแส เดี๋ยวเจ็บ (ความเชื่อใจ +2)",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{n:"mali",f:"pout",t:"งื้อ… ก็ได้ค่ะ งั้นมะลิกินมะพร้าวแทน"}]}]}]},
 {id:"d_drink",from:14,to:46,need:G=>G.rep>=12,bg:"gym",look:"train",steps:[
  {n:"npc",who:"เซลส์เครื่องดื่มกระทิงทองคำ",t:"สวัสดีครับ! เราอยากให้นักมวยค่ายนี้ถ่ายโฆษณา ท่องว่า 'กระทิงทองคำ พลังกระทิง ไม่ใช่พลังเด็ก!'"},
  {n:"kati",f:"surprised",t:"ต้องท่องแบบนั้นจริง ๆ เหรอคะ"},
  {choice:[{t:"รับเต็มสัญญา (+฿8,000 · กะทิอายนิดหน่อย)",fx:G=>{G.cash+=8000;add(G,"kati","morale",-3);},then:[{n:"kati",f:"flustered",t:"กระทิงทองคำ… พลังกระทิง… ไม่ใช่พลังเด็ก…! (อยากมุดดินหนี)"}]},
   {t:"ต่อรองให้เปลี่ยนสโลแกน (+฿5,000 · ชื่อเสียง +0.3)",fx:G=>{G.cash+=5000;G.rep+=.3;},then:[{n:"npc",who:"เซลส์เครื่องดื่มกระทิงทองคำ",t:"'ดื่มแล้วซ้อมต่อ' ก็ได้ครับ… ตลาดน่าจะชอบ"}]},
   {t:"ปฏิเสธ ภาพลักษณ์ค่ายสำคัญกว่า",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"เฮ้อ… ขอบคุณที่ช่วยชีวิตหนูไว้ค่ะ"}]}]}]},
 {id:"d_poach",from:18,to:44,need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"night",look:"casual",steps:[
  {n:"nar",t:"ผู้จัดการจากค่ายดังในกรุงเทพฯ ส่งข้อความหามะลิกับริน เสนอค่าตัวเป็นสองเท่า"},
  {n:"coach",t:"ข่าวมาถึงหูครูแล้ว เด็ก ๆ ยังไม่ได้ตอบเขา รอฟังเราก่อน"},
  {choice:[{t:"ขึ้นค่าตัวให้ทุกคนก่อนเลย (−฿5,000 · ความเชื่อใจ +6)",fx:G=>{G.cash-=5000;roster(G).forEach(f=>add(G,f.id,"trust",6));},then:[{n:"rin",f:"flustered",t:"ฉันไม่ได้จะไปอยู่แล้วนะคะ… แต่ขอบคุณที่ให้ค่าเรา"}]},
   {t:"คุยกันตรง ๆ ทั้งค่าย คืนนี้",fx:G=>roster(G).forEach(f=>add(G,f.id,"bond",4)),then:[{n:"mali",f:"happy",t:"มะลิไม่ไปไหนหรอก~ ที่นี่มีขนมครกกับทุกคน"},{n:"kati",f:"happy",t:"ค่ายนี้ไม่ใหญ่ แต่เป็นบ้านค่ะ"}]},
   {t:"ให้แต่ละคนตัดสินใจเอง เราเคารพ (กำลังใจ +3)",fx:G=>cheer(G,3),then:[{n:"rin",f:"happy",t:"…ฉันคิดแล้ว ข้อมูลทุกอย่างบอกให้อยู่ที่นี่ค่ะ"}]}]}]},
 {id:"d_rival_hurt",from:12,to:46,need:G=>Object.keys(G.h2h||{}).length>=2,bg:"night",look:"casual",steps:[
  {n:"nar",t:"สามทุ่ม มีรถกระบะจอดหน้าค่าย นักมวยสาวค่ายคู่แข่งที่เพิ่งชกกับเราเดินกะเผลกลงมา"},
  {n:"npc",who:"แพรวา ศิษย์ครูหน่อง",t:"ขอโทษที่มารบกวนค่ะ… ข้อเท้าพลิกระหว่างวิ่ง รถค่ายเสีย โรงพยาบาลอยู่ไกล…"},
  {choice:[{t:"ขับรถพาไปโรงพยาบาลเอง (ชื่อเสียง +1 · ความเชื่อใจ +3)",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"npc",who:"แพรวา ศิษย์ครูหน่อง",t:"บนเวทีเราเป็นคู่แข่ง แต่คืนนี้…ขอบคุณจริง ๆ ค่ะ"},{n:"coach",t:"น้ำใจนักกีฬา ปู่ชัยสอนไว้แบบนี้แหละ"}]},
   {t:"ให้หมอนวดค่ายดูข้อเท้าก่อน (−฿500 · ชื่อเสียง +0.5)",fx:G=>{G.cash-=500;G.rep+=.5;},then:[{n:"kati",f:"happy",t:"พันผ้าแบบนี้นะคะ เดี๋ยวก็หาย หายแล้วมาชกกันใหม่!"}]},
   {t:"โทรเรียกรถพยาบาลให้ แล้วกลับไปพัก",fx:G=>{},then:[{n:"nar",t:"รถพยาบาลมาถึงในยี่สิบนาที แพรวาโบกมือขอบคุณจากเปล"}]}]}]},
 {id:"d_landlord",from:8,to:48,need:G=>G.cash<9000,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"เจ๊หมวย เจ้าของที่ดิน",t:"ค่าเช่าที่งวดหน้า ขอล่วงหน้าเดือนนึงนะ เจ๊จะไปทัวร์ญี่ปุ่น"},
  {n:"coach",t:"(กระซิบ) เงินในบัญชีเหลือไม่เยอะแล้วนะ"},
  {choice:[{t:"จ่ายไปก่อน (−฿3,000)",fx:G=>{G.cash-=3000;},then:[{n:"npc",who:"เจ๊หมวย เจ้าของที่ดิน",t:"ดีมาก! เดี๋ยวเจ๊ซื้อคิทแคทชาเขียวมาฝาก"}]},
   {t:"ให้ครูแดงเจรจา (ครูแดงเคยจีบเจ๊สมัยหนุ่ม)",fx:G=>{add(G,"kati","morale",3);},then:[{n:"coach",t:"หมวย… จำได้ไหมงานวัดปี 2530"},{n:"npc",who:"เจ๊หมวย เจ้าของที่ดิน",t:"…เออ ๆ ไม่ต้องจ่ายล่วงหน้าก็ได้ อย่าพูดเรื่องนั้นต่อหน้าเด็ก!"},{n:"mali",f:"surprised",t:"ครูแดงมีอดีตด้วยเหรอคะ!?"}]},
   {t:"ให้นักมวยชกโชว์หน้าตลาดหาเงิน (+฿2,000 · ล้า +10)",fx:G=>{G.cash+=2000;tire(G,10);},then:[{n:"nar",t:"คนมุงดูเต็มตลาด แม่ค้าโยนเงินใส่ขันจนล้น"}]}]}]},
 {id:"d_fanart",from:16,to:48,need:G=>G.rep>=25&&inCamp(G,"mali"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"แฟนคลับส่งพัสดุมาถึงค่าย ข้างในเป็นป้ายกระดาษแข็งรูปกะทิขนาดเท่าตัวจริง ยิ้มกว้างชูกำปั้น"},
  {n:"kati",f:"flustered",t:"น…นี่หนูเหรอคะ ทำไมยิ้มกว้างขนาดนี้!"},
  {n:"mali",f:"happy",t:"เหมือนมาก~ เหมือนตอนพี่กะทิเห็นข้าวเหนียวมะม่วงเลย!"},
  {choice:[{t:"ตั้งไว้หน้าประตูค่าย (ชื่อเสียง +0.6)",fx:G=>{G.rep+=.6;},then:[{n:"nar",t:"คนขับผ่านจอดถ่ายรูปกับป้ายทุกวัน ลุงวินมอไซค์ไหว้ทุกเช้าเพราะคิดว่าเป็นศาล"}]},
   {t:"ยกให้กะทิเก็บไว้",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",t:"หนูจะเอาไว้หลังตู้… ห้ามใครเห็นนะคะ!"}]},
   {t:"ประมูลหาเงินเข้าค่าย (+฿3,500)",fx:G=>{G.cash+=3500;add(G,"kati","morale",-2);},then:[{n:"kati",f:"pout",t:"ขายหนูแล้วได้สามพันห้า… ถูกไปไหมคะ!"}]}]}]},
 {id:"d_uncle",from:20,to:48,need:G=>G.rep>=20,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"ชายแปลกหน้า",t:"กะทิ! หลานลุง! ลุงคือน้องชายต่างแม่ของปู่ชัยไง! ลุงตกงาน ขอยืมสักห้าพัน…"},
  {n:"kati",f:"surprised",t:"คุณปู่ไม่มีน้องชายนะคะ คุณปู่เป็นลูกคนเดียว"},
  {n:"npc",who:"ชายแปลกหน้า",t:"…ลูกคนเดียว… ที่มีน้องชาย… ใช่ ๆ!"},
  {choice:[{t:"เรียกครูแดงมาไล่",fx:G=>{},then:[{n:"coach",t:"ไอ้นี่! เดือนที่แล้วมาบอกเป็นลุงของพลอย!"},{n:"nar",t:"ชายคนนั้นวิ่งหนีไปพร้อมรองเท้าแตะข้างเดียว"}]},
   {t:"ให้ข้าวกล่องไปหนึ่งกล่อง (−฿60 · ชื่อเสียง +0.2)",fx:G=>{G.cash-=60;G.rep+=.2;},then:[{n:"npc",who:"ชายแปลกหน้า",t:"…ข้าวผัดกะเพรา… ขอบใจนะหลาน ลุงจะไม่หลอกค่ายนี้อีก"}]}]}]},
 {id:"d_noodle",from:6,to:48,need:G=>G.cash<6000&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"สิ้นเดือน ตู้เย็นค่ายเหลือมาม่าสิบห่อกับไข่สองฟอง"},
  {n:"rin",f:"pout",t:"โปรตีนต่อหัวต่ำกว่าที่นักกีฬาต้องการหกสิบเปอร์เซ็นต์ค่ะ"},
  {n:"mali",f:"happy",t:"ไม่เป็นไร~ มะลิทำมาม่าผัดขี้เมาสูตรไชยาได้!"},
  {choice:[{t:"ปาร์ตี้มาม่าทั้งค่าย (กำลังใจ +4)",fx:G=>cheer(G,4),then:[{n:"kati",f:"happy",t:"อร่อยกว่าร้านอีกค่ะ! มะลิเปิดร้านได้เลย"}]},
   {t:"ยอมจ่ายซื้อไก่ย่างให้ (−฿600 · ล้า −4)",fx:G=>{G.cash-=600;tire(G,-4);},then:[{n:"rin",f:"happy",t:"โปรตีนกลับมาสู่ระดับปลอดภัย ขอบคุณค่ะ"}]},
   {t:"ไปขอป้าแต๋วติดหนี้ส้มตำก่อน",fx:G=>cheer(G,2),then:[{n:"npc",who:"ป้าแต๋ว ร้านส้มตำ",t:"ติดได้! แต่ชกชนะเมื่อไหร่ต้องมาถ่ายรูปกับป้านะ!"}]}]}]}
);

// ---------- two of them want the same evening (the one you don't pick drops a little) ----------
DILEMMAS.push(
 {id:"j_loykrathong",from:30,to:40,need:G=>inCamp(G,"kati")&&inCamp(G,"mali"),bg:"loy_night",look:"casual",steps:[
  {n:"nar",t:"คืนลอยกระทง ริมแม่น้ำปิงแสงไฟวิบวับ"},
  {n:"kati",f:"flustered",t:"ผู้จัดการคะ… คืนนี้ไปลอยกระทงด้วยกันไหมคะ หนูทำกระทงใบตองไว้แล้ว",with:"mali"},
  {n:"mali",f:"happy",t:"อ้าว! มะลิก็จะชวนเหมือนกัน~ มะลิทำกระทงขนมปังไว้ให้ปลากินด้วยนะ!"},
  {choice:[{t:"ไปกับกะทิ",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-1);},then:[{n:"kati",f:"happy",t:"ขอให้ปีหน้าเราได้แชมป์… แล้วก็ได้มาลอยด้วยกันอีกนะคะ"},{n:"mali",f:"pout",t:"(แอบมองจากไกล ๆ) …เฮ้อ ปลาจ๋า มากินกระทงมะลิแทนก็ได้"}]},
   {t:"ไปกับมะลิ",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-1);},then:[{n:"mali",f:"happy",t:"ดูสิ! ปลามากินกระทงมะลิเต็มเลย~ ขออธิษฐานว่า…ความลับ!"},{n:"kati",f:"sad",t:"(ลอยกระทงคนเดียวเงียบ ๆ) …ไม่เป็นไรหรอก"}]},
   {t:"ไปด้วยกันทั้งสามคน",fx:G=>{add(G,"kati","bond",2);add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",t:"ก็ได้ค่ะ! ไปกันเป็นทีม"},{n:"mali",f:"happy",t:"ทีมศิริชัย ลอยกระทงพร้อมกัน หนึ่ง สอง สาม!"}]}]}]},
 {id:"j_ploy_coffee",from:18,to:44,need:G=>inCamp(G,"kati")&&metR(G,"ploy"),bg:"cafe",look:"casual",steps:[
  {n:"nar",t:"หลังงานแถลงข่าวรอบอำเภอ พลอยเดินมาหาคุณต่อหน้ากะทิ"},
  {n:"ploy",f:"happy",t:"ว่างไหม พี่อยากคุยเรื่องมวยกับผู้จัดการที่ทำให้ค่ายร้างกลับมาได้ ไปดื่มชากัน",with:"kati"},
  {n:"kati",f:"pout",t:"ผู้จัดการคะ เรานัดดูเทปกันไว้ไม่ใช่เหรอ"},
  {choice:[{t:"ไปดื่มชากับพลอย",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-1);},then:[{n:"ploy",f:"happy",t:"ค่ายคุณมีอะไรบางอย่างที่พยัคฆ์ทองไม่มี… พี่ยังหาคำเรียกไม่เจอ"},{n:"kati",f:"pout",t:"(ดูเทปคนเดียว กดรีวายน์แรงกว่าปกติ)"}]},
   {t:"ปฏิเสธ มีนัดกับกะทิแล้ว",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-1);},then:[{n:"kati",f:"happy",t:"(เดินนำไปเร็วมาก) ไปค่ะ! เทปรออยู่!"},{n:"ploy",f:"sad",t:"…งั้นไว้วันหลัง"}]},
   {t:"ชวนกะทิไปด้วยกันสามคน",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:[{n:"nar",t:"โต๊ะเงียบไปห้านาทีเต็ม ทั้งสองคนจ้องแก้วชาตัวเอง"},{n:"ploy",f:"happy",t:"…หมัดหน้าของเธอดีขึ้นนะ กะทิ"},{n:"kati",f:"flustered",t:"…ศอกกลับของพี่ก็… น่ากลัวขึ้นค่ะ"}]}]}]},
 {id:"j_rin_fah",from:22,to:46,need:G=>inCamp(G,"rin")&&metR(G,"fah"),bg:"fair",look:"casual",steps:[
  {n:"nar",t:"งานวัดประจำปี ซุ้มยิงปืนลูกโป่ง"},
  {n:"fah",f:"angry",t:"นาย! ยิงแข่งกับฟ้า ถ้าแพ้ต้องเลี้ยงข้าวฟ้า!",with:"rin"},
  {n:"rin",f:"happy",t:"ผู้จัดการคะ ตามแผนเราจะไปซื้อเทปวิดีโอเก่าที่ซุ้มนู้น เวลาเหลือสิบสองนาที"},
  {choice:[{t:"รับคำท้าฟ้า",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-1);},then:[{n:"fah",f:"happy",t:"ฮ่า ๆ แพ้แล้ว! หมูกระทะ! ไปเลย ๆ!"},{n:"rin",f:"pout",t:"(ไปซื้อเทปคนเดียว) …ร้านปิดก่อนฉันถึงหนึ่งนาที"}]},
   {t:"ไปซื้อเทปกับริน",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-1);},then:[{n:"rin",f:"happy",t:"เจอแล้ว! ไฟต์ปี 2535 ของปู่ชัย…ฉันตามหามาสามปีค่ะ"},{n:"fah",f:"angry",t:"ชิ! ไม่เล่นด้วยก็ได้!"}]},
   {t:"ให้รินกับฟ้ายิงแข่งกันเอง",fx:G=>{add(G,"rin","bond",2);add(G,"fah","bond",2);},then:[{n:"rin",f:"happy",t:"คำนวณวิถีกระสุนแล้วค่ะ"},{n:"nar",t:"รินยิงแตกสิบนัดติด ฟ้าอ้าปากค้าง"},{n:"fah",f:"surprised",t:"นี่มันโกง! …สอนฟ้าบ้างสิ"}]}]}]}
);

// ---------- closeness milestones as weekly events (not only on dates) — heartfelt beats ----------
const BOND_BEATS={
 kati:{20:[{n:"nar",t:"ตีห้า คุณมาถึงค่ายก่อนเวลา เห็นกะทิกำลังเช็ดรูปปู่ชัยบนหิ้ง"},{n:"kati",f:"happy",l:"train",t:"ตื่นตีห้าจนชินแล้วค่ะ ตอนเด็กแม่ต้องออกไปทำงานแต่เช้า หนูเลยตื่นตามแม่ทุกวัน… จนตอนนี้ก็ยังเลิกไม่ได้"},{n:"kati",f:"flustered",l:"train",t:"…แต่ช่วงนี้ไม่ได้ตื่นคนเดียวแล้ว ดีจังเลยนะคะ"}],
   55:[{n:"nar",t:"ฝนตกหนักจนซ้อมไม่ได้ กะทินั่งพันผ้าพันมือให้คุณอยู่ใต้ชายคา"},{n:"kati",f:"sad",l:"casual",t:"ตอนที่หนูซ้อมอยู่คนเดียว ค่ายเงียบมากเลยค่ะ หนูคิดว่าที่นี่จะไม่มีวันมีเสียงหัวเราะอีกแล้ว"},{n:"kati",f:"happy",l:"casual",t:"ขอบคุณที่ไม่ปล่อยให้ค่ายเงียบนะคะ… และไม่ปล่อยให้หนูเงียบด้วย"},
     {choice:[{t:"ฉันก็ไม่อยากให้เธอเงียบเหมือนกัน",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"…งั้นหนูจะพูดมากขึ้นทุกวันเลยนะคะ ห้ามบ่น!"}]},{t:"ค่ายนี้มีเสียงหัวเราะเพราะเธอต่างหาก",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"…พูดแบบนี้หนูจะร้องไห้นะคะ"}]}]}]},
 mali:{20:[{n:"nar",t:"มะลิโทรวิดีโอคอลหาแม่ที่ไชยา แล้วหันกล้องมาหาคุณกะทันหัน"},{n:"mali",f:"happy",l:"casual",t:"แม่~ นี่ผู้จัดการที่เล่าให้ฟังไง! คนที่ซื้อขนมครกให้มะลิ!"},{n:"nar",t:"แม่ของมะลิยกมือไหว้ผ่านจอ 'ฝากลูกสาวด้วยนะคะ เด็กคนนี้ยิ้มเก่งแต่ขี้เหงา'"},{n:"mali",f:"flustered",l:"casual",t:"แม่!! ไม่ต้องบอกเรื่องนั้น!"}],
   55:[{n:"nar",t:"กลางดึก คุณเจอมะลินั่งกอดเข่าอยู่ข้างเวที"},{n:"mali",f:"sad",l:"casual",t:"พ่อเคยบอกว่าผู้หญิงชกมวยไม่มีอนาคต… แล้วพ่อก็ไม่ทันได้เห็นมะลิชนะเลยสักครั้ง"},{n:"mali",f:"sad",l:"casual",t:"มะลิเลยยิ้มตลอด เพราะถ้าหยุดยิ้ม มะลิกลัวว่าพ่อจะพูดถูก"},
     {choice:[{t:"วันชิงแชมป์ ฉันจะเว้นที่นั่งแถวหน้าไว้ให้พ่อเธอหนึ่งที่",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"…งั้นมะลิจะเตะให้พ่อเห็นจากตรงนั้นเลยว่าอนาคตมันอยู่ตรงนี้"}]},{t:"ไม่ต้องยิ้มตลอดก็ได้ ตรงนี้ร้องไห้ได้",fx:G=>add(G,"mali","trust",5),then:[{n:"nar",t:"มะลิร้องไห้ครั้งแรกต่อหน้าใครสักคน แล้วหัวเราะทั้งน้ำตา"},{n:"mali",f:"happy",l:"casual",t:"ไม่ยิ้มแป๊บเดียวนะ… พรุ่งนี้กลับมายิ้มแล้ว~"}]}]}]},
 rin:{20:[{n:"nar",t:"คุณเห็นรินนั่งทำสเปรดชีตอยู่ตอนตีหนึ่ง จอแล็ปท็อปส่องหน้าเธอสีฟ้า"},{n:"rin",f:"happy",l:"casual",t:"ไม่ต้องห่วงค่ะ ฉันนอนน้อยเป็นประจำ ข้อมูลไม่รอใคร"},{n:"rin",f:"flustered",l:"casual",t:"…แต่ถ้าคุณจะนั่งเป็นเพื่อนตรงนั้นก็ได้ ไม่ได้ขอนะ แค่บอกว่าได้"}],
   55:[{n:"nar",t:"รินยื่นสมุดเล่มเก่าให้ ข้างในเป็นลายมือเด็ก จดสถิติมวยตั้งแต่อายุแปดขวบ"},{n:"rin",f:"sad",l:"casual",t:"ตอนเด็ก ๆ ไม่มีใครเลือกฉันเข้าทีมเลยค่ะ ฉันเลยนั่งจดว่าทำไมทีมนั้นชนะ"},{n:"rin",f:"flustered",l:"casual",t:"ตอนนี้ฉันอยู่ในทีมแล้ว …คุณเป็นคนแรกที่เลือกฉันเพราะตัวฉัน ไม่ใช่เพราะตัวเลข"},
     {choice:[{t:"ตัวเลขของเธอก็เป็นส่วนหนึ่งของเธอนะ",fx:G=>add(G,"rin","trust",5),then:[{n:"rin",f:"happy",l:"casual",t:"…ประโยคนั้นฉันจะจดไว้ หน้าแรกของสมุดเล่มใหม่ค่ะ"}]},{t:"ทีมนี้จะไม่มีวันขาดเธอ",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"ความน่าจะเป็นที่ฉันจะร้องไห้ตอนนี้… สูงมากค่ะ อย่ามอง"}]}]}]},
 ploy:{20:[{n:"nar",t:"ข้างสนามซ้อมพยัคฆ์ทอง พลอยยื่นขวดน้ำให้คุณโดยไม่มองหน้า"},{n:"ploy",f:"happy",l:"casual",t:"ทุกคนมาหาพี่เพราะอยากได้ลายเซ็น คุณมาเพราะอยากรู้ว่าพี่ซ้อมยังไง… แปลกดี"}],
   55:[{n:"nar",t:"ดึกแล้ว พลอยนั่งอยู่คนเดียวบนอัฒจันทร์สนามว่าง"},{n:"ploy",f:"sad",l:"casual",t:"ตั้งแต่อายุสิบสาม ทุกคนเรียกพี่ว่าพรสวรรค์ ไม่มีใครถามว่าพี่ซ้อมหนักแค่ไหน"},{n:"ploy",f:"sad",l:"casual",t:"ถ้าแพ้ คนจะว่าพรสวรรค์หมดแล้ว ถ้าชนะ คนจะว่าก็พรสวรรค์นี่ …พี่ไม่เคยได้เป็นแค่คนที่พยายาม"},
     {choice:[{t:"สำหรับฉัน เธอคือคนที่พยายามมาตลอด",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…ประโยคนี้ พี่รอมาสิบปีเลยนะ"}]},{t:"กะทิก็เห็นเธอแบบนั้น เธอนับถือเธอมาก",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"happy",l:"casual",t:"กะทิเหรอ… งั้นนัดชิงปีนี้ พี่ต้องสู้ให้สมกับที่เธอนับถือ"}]}]}]},
 fah:{20:[{n:"nar",t:"ฟ้าโผล่มาหน้าค่ายศิริชัยพร้อมถุงไส้กรอก"},{n:"fah",f:"flustered",l:"casual",t:"ยายให้เอามาแบ่ง ไม่ได้ตั้งใจมาหานายนะ! …กินด้วยกันไหม"}],
   55:[{n:"nar",t:"ฟ้าพาคุณซ้อนมอเตอร์ไซค์ไปบ้านยายที่ชานเมือง บ้านไม้หลังเล็กมีรูปฟ้าตอนเด็กใส่นวมเต็มผนัง"},{n:"fah",f:"sad",l:"casual",t:"ยายเลี้ยงฟ้ามาคนเดียว ขายไส้กรอกส่งฟ้าเรียนมวย… ฟ้าปากแข็งกับทุกคน แต่กับยาย ฟ้าไม่เคยชนะเลย"},{n:"fah",f:"flustered",l:"casual",t:"ที่นี่เป็นที่ลับของฟ้า บอกใครโดนเตะ! …จำทางไว้ด้วยล่ะ"},
     {choice:[{t:"ยายเธอต้องภูมิใจในตัวเธอมากแน่ ๆ",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",l:"casual",t:"…อย่าพูดแบบนั้นต่อหน้ายายนะ ยายจะร้องไห้ แล้วฟ้าก็จะร้องตาม"}]},{t:"ขอไส้กรอกยายไปฝากทุกคนที่ค่ายได้ไหม",fx:G=>{add(G,"fah","bond",3);G.cash+=0;},then:[{n:"nar",t:"ยายของฟ้าหัวเราะจนน้ำตาไหล แล้วจัดไส้กรอกให้สามถุงใหญ่"},{n:"fah",f:"happy",l:"casual",t:"ยายชอบนายแล้วล่ะ ซวยแล้ว ฮ่า ๆ"}]}]}]}};
for(const id of Object.keys(BOND_BEATS))for(const th of [20,55]){
  EVENTS.push({id:`bb_${id}_${th}`,look:"casual",bg:th===55?"night":id==="ploy"||id==="fah"?"camp":"gym",
    when:G=>G.F[id]&&G.F[id].met&&(G.F[id].bond||0)>=th&&(id==="ploy"||id==="fah"||G.F[id].camp==="player")&&!isAway(G,id)&&absWeek(G)-(G.lastBeat||0)>=2,
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...BOND_BEATS[id][th]]});}

// ---------- v1.88: heart-level scenes (no gameplay effect — story only) ----------
const hAt=(G,id)=>G.F[id]?heartLv(G.F[id]).lv:0;
const HEART_SCENES={
 kati:{
 12:{bg:"camp",steps:[{n:"nar",t:"สี่ทุ่ม ไฟห้องกะทิยังเปิดอยู่ ได้ยินเสียงเธอพูดอยู่คนเดียวเบา ๆ"},{n:"kati",f:"flustered",l:"casual",t:"ผู้จัดการ! …ได้ยินเหรอคะ หนูไม่ได้บ้านะ หนูคุยกับนวมค่ะ"},{n:"nar",t:"เธอยื่นนวมคู่เล็กสีแดงซีดให้ดู หนังแตกลายงา เชือกผูกเปลี่ยนมาแล้วหลายรอบ"},{n:"kati",f:"happy",l:"casual",t:"คู่แรกที่ปู่ซื้อให้ตอนหนูสิบสองขวบค่ะ ปู่ต่อราคาร้านอยู่ครึ่งชั่วโมง ได้ลดยี่สิบบาท"},{n:"kati",f:"sad",l:"casual",t:"หนูเล่าให้มันฟังทุกคืนเลยค่ะ ซ้อมอะไร โดนครูแดงดุเรื่องไหน… เหมือนมีคนฟังอยู่"},{n:"kati",f:"flustered",l:"casual",t:"ช่วงนี้… เรื่องที่เล่าส่วนใหญ่เป็นเรื่องผู้จัดการค่ะ นวมมันคงเบื่อชื่อผู้จัดการแล้ว"},{choice:[{t:"งั้นฝากบอกนวมด้วย ว่าฉันจะดูแลเธอให้ดี",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"…บอกเองสิคะ นี่ไง ยื่นให้แล้ว"},{n:"nar",t:"คุณพูดกับนวมคู่เก่า กะทิหันหน้าหนี แต่หูแดงจนเห็นได้ชัด"}]},{t:"คืนนี้เล่าเรื่องอะไร ขอฟังด้วยคนได้ไหม",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",l:"casual",t:"เรื่องวันนี้ไงคะ ที่ผู้จัดการซื้อน้ำมะพร้าวให้ทุกคน แต่ลืมซื้อของตัวเอง… นวมหัวเราะใหญ่เลย"}]},{t:"เธอโตมาเก่งมากเลยนะ จากนวมคู่นี้",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…หนูยังไม่เก่งเท่าที่อยากเป็นหรอกค่ะ"},{n:"kati",f:"happy",l:"casual",t:"แต่หนูยังซ้อมอยู่ ทุกวันเลย แล้วตอนนี้ก็ไม่ได้ซ้อมคนเดียวแล้ว"}]}]}]},
 15:{bg:"market",steps:[{n:"nar",t:"กะทิชวนคุณเดินไปหลังตลาดเช้า ซอยแคบข้างร้านขายผ้า เธอหยุดยืนตรงหน้าเสาไฟต้นหนึ่ง"},{n:"kati",f:"happy",l:"casual",t:"ตรงนี้แหละค่ะ ที่หนูต่อยกับเด็กผู้ชายสามคนตอนแปดขวบ พวกมันแย่งรองเท้าเพื่อนหนูไป"},{n:"kati",f:"pout",l:"casual",t:"หนูชนะนะคะ! …แต่ตาเขียวไปสองอาทิตย์ แล้วโดนครูที่โรงเรียนเรียกพบ"},{n:"nar",t:"เธอชี้ไปที่ร้านกาแฟโบราณฝั่งตรงข้าม"},{n:"kati",f:"happy",l:"casual",t:"ปู่นั่งดูอยู่ตรงนั้นค่ะ พอจบ ปู่เดินมาบอกว่า 'หมัดดี แต่ต้องใช้ให้ถูกที่' แล้วซื้อปาท่องโก๋ให้หนู"},{n:"kati",f:"sad",l:"casual",t:"ตอนเด็กหนูคิดว่า 'ถูกที่' แปลว่าบนเวที ชนะให้หมด แล้วทุกคนจะภูมิใจ"},{n:"kati",f:"flustered",l:"casual",t:"แต่พอแพ้หลายครั้ง แล้วผู้จัดการยังอยู่ ทุกคนยังอยู่… หนูเริ่มคิดว่ามันอาจหมายถึงอย่างอื่น"},{n:"kati",f:"happy",l:"casual",t:"ผู้จัดการคิดว่าไงคะ หมัดของหนู ตอนนี้ใช้ถูกที่หรือยัง"},{choice:[{t:"ถูกที่แล้ว ตอนที่เธอใช้มันปกป้องคนอื่น ไม่ใช่แค่ตอนชนะ",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"ค่ะ หนูว่าปู่ก็คงตอบแบบนี้ ไม่ก็พูดสั้นกว่านี้ แล้วซื้อปาท่องโก๋ให้"}]},{t:"เธอรู้คำตอบอยู่แล้ว ลองตอบเองสิ",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"…หนูรู้ค่ะ แค่อยากได้ยินมันออกเสียงสักครั้ง"},{n:"kati",f:"happy",l:"casual",t:"งั้นหนูตอบเองนะ ถูกที่แล้ว เพราะตอนนี้หนูชกเพื่อค่าย ไม่ได้ชกเพื่อพิสูจน์ว่าตัวเองมีค่า"}]},{t:"ยัง เธอยังมีอะไรต้องเรียนอีกเยอะ",fx:G=>add(G,"kati","bond",1),then:[{n:"kati",f:"pout",l:"casual",t:"ใจร้าย! …แต่ก็จริงค่ะ หนูจะเรียนต่อ แต่ผู้จัดการต้องเป็นคนสอนนะ"}]}]},{n:"nar",t:"ขากลับ กะทิแวะร้านเดิม ซื้อปาท่องโก๋สองถุง ถุงหนึ่งให้คุณ อีกถุงวางไว้หน้ารูปปู่ที่ค่าย"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"เช้าวันหยุด กะทิยกกล่องไม้เก่าออกมาจากห้องเก็บของ ข้างในเป็นสมุดปกแข็งสีแดงเล่มหนา"},{n:"kati",f:"happy",l:"casual",t:"สมุดรายชื่อศิษย์ค่ายศิริชัยค่ะ ปู่เขียนชื่อทุกคนที่เคยมาซ้อมที่นี่ ตั้งแต่ค่ายเปิดเมื่อสี่สิบปีก่อน"},{n:"nar",t:"หน้าท้ายสุดมีลายมือหวัด ๆ ของปู่: 'กะทิ — ศิษย์คนสุดท้าย' แล้วเว้นว่างไว้ทั้งหน้า"},{n:"kati",f:"sad",l:"casual",t:"ปู่เขียนว่า 'คนสุดท้าย' ไว้ หนูไม่กล้าเปิดดูมาหลายปีเลยค่ะ"},{inject:G=>[{n:"kati",f:"happy",l:"casual",t:roster(G).length>1?"แต่ตอนนี้มันไม่ใช่คนสุดท้ายแล้วค่ะ หนูเขียนชื่อทุกคนในค่ายต่อลงไปแล้ว":"หนูเขียนชื่อนักมวยใหม่ทุกคนที่ผ่านค่ายต่อลงไปแล้วค่ะ ไม่ว่าจะอยู่นานแค่ไหน"}]},{n:"kati",f:"flustered",l:"casual",t:"แต่มีชื่อเดียวที่หนูไม่รู้จะเขียนลงช่องไหน… ช่องศิษย์ก็ไม่ใช่ ช่องครูก็ไม่เชิง"},{n:"kati",f:"happy",l:"casual",t:"หนูเลยทำช่องใหม่ค่ะ"},{n:"nar",t:"เธอพลิกหน้าให้ดู หัวข้อใหม่เขียนด้วยปากกาแดงตัวโต: 'ครอบครัว' ใต้นั้นมีชื่อของคุณอยู่ชื่อเดียว"},{choice:[{t:"ขอเขียนชื่อเธอไว้ข้าง ๆ ได้ไหม",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"…ได้ค่ะ ชิดกันหน่อยนะ ช่องมันเล็ก"}]:[{n:"kati",f:"happy",l:"casual",t:"ได้ค่ะ! ครอบครัวต้องมีอย่างน้อยสองคนอยู่แล้ว"}]}]},{t:"ค่ายนี้เป็นบ้านของฉันด้วยแล้วนะ",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"ค่ะ… บ้านที่มีคนรอกลับมา ตั้งแต่พ่อกับแม่ไม่อยู่ หนูไม่คิดว่าจะได้รู้สึกแบบนี้อีก"}]},{t:"ปู่คงอยากเห็นหน้านี้มากเลย",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…หนูจะเอาไปวางหน้ารูปปู่สักคืนนะคะ ให้ปู่อ่านก่อน"}]}]},{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"อีกหน่อย… หัวข้อช่องนี้อาจต้องเปลี่ยนนะคะ ไม่ต้องตอบตอนนี้ก็ได้!"}]:[{n:"kati",f:"happy",l:"casual",t:"สัญญานะคะ ไม่ว่าวันไหนค่ายจะเป็นยังไง ชื่อในหน้านี้จะไม่ถูกขีดออก"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"เช้าวันเสาร์ ห้องซ้อมค่ายศิริชัยเต็มไปด้วยเด็กผู้หญิงเจ็ดคน นวมใหญ่กว่ามือไปสองเท่า"},{n:"kati",f:"happy",l:"casual",t:"สวัสดีค่ะ! ครูชื่อกะทิ ยินดีต้อนรับสู่ 'ศิริชัยรุ่นเล็ก'!"},{n:"nar",t:"เด็กคนหนึ่งยืนแอบหลังเสา ไม่ยอมใส่นวม มองพื้นตลอด กะทินั่งยอง ๆ ลงตรงหน้าเธอ"},{n:"kati",f:"happy",l:"casual",t:"กลัวเหรอ ไม่เป็นไรนะ ครูก็กลัวทุกไฟต์ แต่ครูขึ้นชกอยู่ดี"},{n:"kati",f:"sad",l:"casual",t:"ตอนครูอายุเท่าหนู ครูต่อยกับเด็กผู้ชายที่รังแกเพื่อน มีคุณปู่คนหนึ่งบอกครูว่า 'หมัดดี แต่ต้องใช้ให้ถูกที่'"},{n:"kati",f:"happy",l:"casual",t:"วันนี้ครูจะสอนหนูว่าที่ที่ถูกคือที่ไหน"},{n:"nar",t:"เด็กคนนั้นค่อย ๆ ยื่นมือให้กะทิใส่นวม เมื่อคลาสจบ เธอวิ่งมากอดเอวกะทิแน่น"},{n:"kati",f:"flustered",l:"casual",t:"…ผู้จัดการ เห็นไหมคะ หนูได้ส่งต่อประโยคนั้นแล้ว"},{choice:[{t:"ปู่คงยิ้มกว้างที่สุดเลย",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"แล้วก็คงซื้อปาท่องโก๋ให้เด็กทั้งเจ็ดคนด้วยค่ะ"}]},{t:"เธอเป็นครูที่ดีมาก",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"ครูกะทิ… ยังเขินอยู่ดีค่ะ แต่หนูจะชินให้ได้"}]}]}]},
 30:{bg:"camp",steps:[{n:"nar",t:"วันไหว้ครูประจำปีของค่ายศิริชัย ปีนี้มีนักมวยเต็มลาน เสียงปี่ชวาดังแว่วมาจากมุมเวที"},{n:"nar",t:"กะทิไหว้ครูเป็นคนสุดท้าย เธอกราบหน้ารูปปู่สามครั้ง แล้วหันมาทางคุณ แล้วกราบอีกครั้ง"},{n:"kati",f:"happy",l:"casual",t:"ปีนี้หนูไหว้ครูสองคนค่ะ ครูคนแรกสอนให้หนูชกมวย"},{n:"kati",f:"flustered",l:"casual",t:"ครูคนที่สองสอนให้หนูรู้ว่าแพ้แล้วยังมีบ้านให้กลับ และหนูมีค่าโดยไม่ต้องชนะ"},{n:"kati",f:"happy",l:"casual",t:"ศิษย์คนสุดท้ายของปู่ ตอนนี้ไม่ใช่คนสุดท้ายแล้ว และไม่ได้อยู่คนเดียวแล้วค่ะ"},{choice:[{t:"ฉันภูมิใจในตัวเธอที่สุด",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"nar",t:"กะทิแกะเชือกผูกผมแดงขาวเส้นที่ถักเอง ผูกรอบข้อมือคุณอย่างตั้งใจ"},{n:"kati",f:"flustered",l:"casual",t:"คนโบราณเรียกว่าผูกข้อไม้ข้อมือค่ะ …ไม่ต้องพูดอะไรนะคะ แต่ห้ามแกะ"}]:[{n:"kati",f:"happy",l:"casual",t:"ครูคนที่สองของหนู ต้องอยู่ดูหนูไหว้ครูทุกปีนะคะ สัญญา!"}]}]},{t:"ปู่ส่งเธอมาหาฉัน หรือส่งฉันมาหาเธอนะ",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"ทั้งสองอย่างค่ะ ปู่ฉลาดที่สุดเลย"}]}]},{n:"kati",f:"happy",l:"casual",t:"ไปค่ะ! ทุกคนรอกินข้าวซอยป้าแดงอยู่ วันนี้หนูเลี้ยงเอง ทั้งค่ายเลย!"}]}},
 mali:{
 12:{bg:"camp",steps:[{n:"nar",t:"บ่ายวันหยุด มะลินั่งขัดสมาธิหน้าห้องพัก ดอกลั่นทมกองเต็มตัก ร้อยแล้วรื้อ รื้อแล้วร้อย"},{n:"mali",f:"flustered",l:"casual",t:"อ๊ะ! ผู้จัดการมาเร็วไป! พวงนี้ยังไม่เสร็จ… พังอีกแล้ว นี่พวงที่สี่"},{n:"mali",f:"happy",l:"casual",t:"แม่สอนว่ามาลัยที่ร้อยให้คนสำคัญ ห้ามมีดอกช้ำแม้แต่ดอกเดียว มะลิเลยเลือกนานไปหน่อย"},{n:"mali",f:"sad",l:"casual",t:"ตอนเด็ก มะลินั่งร้อยมาลัยกับแม่หน้าตลาดตั้งแต่ตีสี่ ขายไม่หมดก็เอาไปถวายพระ ไม่ทิ้งสักพวง"},{n:"mali",f:"happy",l:"casual",t:"เสร็จแล้ว! ก้มหัวลงมาหน่อยค่ะ… ผู้จัดการตัวสูงไป มะลิคล้องไม่ถึง"},{choice:[{t:"ก้มลงให้คล้อง",fx:G=>add(G,"mali","bond",3),then:[{n:"nar",t:"มะลิคล้องมาลัยให้ แล้วจัดดอกตรงกลางให้ตรงอยู่นานกว่าที่จำเป็น"},{n:"mali",f:"flustered",l:"casual",t:"…หอมไหมคะ มะลิร้อยด้วยใจเต็ม ๆ เลยนะ"}]},{t:"นั่งลงให้เธอคล้องสะดวก",fx:G=>add(G,"mali","trust",3),then:[{n:"mali",f:"happy",l:"casual",t:"ผู้จัดการรู้ใจที่สุดเลย! คนอื่นชอบแกล้งยืนเขย่งหนี"}]},{t:"ขอร้อยพวงนึงให้เธอบ้าง",fx:G=>add(G,"mali","bond",2),then:[{n:"nar",t:"มาลัยของคุณเบี้ยวไปทางซ้าย มีดอกช้ำสองดอก"},{n:"mali",f:"happy",l:"casual",t:"สวยที่สุดเลยค่ะ! …ดอกช้ำไม่เป็นไร คนร้อยไม่ช้ำก็พอ"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"ดึกแล้ว เสียงมะลิคุยโทรศัพท์ดังมาจากหลังค่าย เสียงสดใสเหมือนทุกครั้ง"},{n:"mali",f:"happy",l:"casual",t:"ไม่เป็นไรค่ะแม่ เงินค่าเทอมน้อง เดี๋ยวมะลิจัดการเอง ไฟต์หน้าค่าตัวดี… ค่ะ ฝันดีนะคะ"},{n:"nar",t:"พอวางสาย มะลินั่งนิ่ง กอดเข่ามองพื้น รอยยิ้มหายไปทั้งหมด"},{n:"mali",f:"flustered",l:"casual",t:"…ผู้จัดการ ได้ยินหมดเลยเหรอคะ มะลิไม่เป็นไรนะ จริง ๆ"},{n:"mali",f:"sad",l:"casual",t:"แค่… บางเดือนมันเยอะไปหน่อย ค่าเทอม ค่าหมอยาย หลังคาบ้านรั่ว มะลิอยากให้มันจบที่มะลิคนเดียว ไม่อยากให้ใครต้องเหนื่อยตาม"},{choice:[{t:"ตรงนี้ไม่ต้องยิ้มก็ได้ เล่าให้หมดเลย",fx:G=>add(G,"mali","trust",4),then:[{n:"nar",t:"มะลิเล่าทุกอย่าง ทีละเรื่อง ช้า ๆ จนเกือบตีหนึ่ง คุณแค่นั่งฟัง"},{n:"mali",f:"happy",l:"casual",t:"เบาขึ้นเยอะเลยค่ะ เหมือนวางกระสอบทรายลงจากบ่า"}]},{t:"เธอไม่ได้อยู่คนเดียวนะ มีอะไรบอกฉัน",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"…สัญญาค่ะ ถ้าหนักเกิน มะลิจะบอก ไม่แอบแบกคนเดียวแล้ว"}]},{t:"แม่คงภูมิใจในตัวเธอมาก",fx:G=>add(G,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"แม่บอกทุกครั้งค่ะ แต่มะลิอยากให้แม่ไม่ต้องห่วงมากกว่าภูมิใจ"}]}]},{n:"mali",f:"happy",l:"casual",t:"พรุ่งนี้มะลิยิ้มเหมือนเดิมนะ แต่คราวนี้ยิ้มจริง ๆ"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"มะลิยื่นโทรศัพท์ให้ดู เป็นวิดีโอที่แม่ส่งมา ทะเลหน้าบ้าน คลื่นเล็ก ๆ ซัดเข้าฝั่งตอนเช้า"},{n:"mali",f:"happy",l:"casual",t:"นี่ทะเลบ้านมะลิค่ะ มะลิวิ่งเลียบหาดนี้ทุกเช้าตั้งแต่เด็ก เตะคลื่นเล่นจนขาแข็งแรง"},{n:"mali",f:"sad",l:"casual",t:"ตอนมาที่นี่ใหม่ ๆ มะลิดูคลิปนี้ทุกคืนเลย คิดถึงจนนอนไม่หลับ"},{n:"mali",f:"flustered",l:"casual",t:"แต่เดือนนี้มะลิเพิ่งนึกได้ว่าไม่ได้เปิดดูเลย… เพราะที่นี่ไม่เหงาแล้ว"},{n:"mali",f:"happy",l:"casual",t:"สงกรานต์ปีหน้า กลับบ้านกับมะลินะคะ แม่จะได้เจอคนที่มะลิเล่าให้ฟังทุกวัน"},{choice:[{t:"ไปสิ อยากเห็นทะเลที่ทำให้เธอเตะเก่งขนาดนี้",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"…แม่ต้องถามแน่ ๆ ว่าเป็นอะไรกับมะลิ ผู้จัดการตอบเองนะคะ!"}]:[{n:"mali",f:"happy",l:"casual",t:"เย้! มะลิจะพาไปวิ่งเลียบหาดตอนเช้า ใครแพ้เลี้ยงขนมจีน!"}]}]},{t:"ที่นี่เป็นบ้านเธอด้วยแล้วนะ",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"ค่ะ… มะลิมีบ้านสองที่แล้ว ที่นึงมีทะเล อีกที่มีทุกคน"}]}]},{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"ฝากตัวด้วยนะคะ ที่รัก~ …มะลิซ้อมเรียกหน้ากระจกมาสามวันเลยนะ"}]:[{n:"mali",f:"happy",l:"casual",t:"ไม่ว่าวันไหน ถ้าผู้จัดการเหนื่อย มาหามะลินะ มะลิมีขนมกับรอยยิ้มให้ตลอด"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"ปิดเทอม น้องคนกลางของมะลิมาถึงค่ายพร้อมกระเป๋าใบใหญ่กว่าตัว ผมมัดจุกสองข้างเหมือนพี่สาวเป๊ะ"},{n:"mali",f:"happy",l:"casual",t:"นี่น้องมะลิค่ะ! วันนี้มะลิจะสอนเอง ห้ามใครแย่ง!"},{n:"nar",t:"มะลิสอนน้องเตะทั้งเช้า อดทนกว่าที่ใครเคยเห็น ทุกครั้งที่น้องเตะพลาด เธอหัวเราะแล้วให้ลองใหม่"},{n:"mali",f:"sad",l:"casual",t:"…ตอนมะลิเด็ก ๆ ไม่มีใครสอนเตะแบบนี้ ต้องแอบดูมวยงานวัดแล้วไปเตะต้นกล้วยเอง"},{n:"mali",f:"happy",l:"casual",t:"วันนี้มะลิเป็นคนที่มะลิอยากมีตอนเด็กค่ะ"},{choice:[{t:"น้องโชคดีที่มีพี่แบบเธอ",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"…โชคดีทั้งสองคนค่ะ น้องทำให้มะลิอยากเก่งขึ้นอีก"}]},{t:"ฉันเห็นครูมะลิในอนาคตแล้ว",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"ครูมะลิ~ ตอนแขวนนวม มะลิจะเปิดค่ายเล็ก ๆ ริมทะเล ข้างบ้านแม่ ผู้จัดการต้องมาช่วยนะ"}]}]}]},
 30:{bg:"sea",steps:[{n:"nar",t:"สงกรานต์ บ้านไม้สองชั้นริมทะเลของแม่มะลิเสร็จแล้ว คุณยืนอยู่หน้าบ้านที่เคยเห็นแค่ในสมุดวาดรูป"},{n:"nar",t:"แม่ของมะลินั่งร้อยมาลัยบนระเบียง หันไปทางทะเล น้องสามคนวิ่งออกมาสาดน้ำใส่คุณพร้อมกัน"},{n:"mali",f:"happy",l:"casual",t:"ยินดีต้อนรับสู่บ้านมะลิค่ะ! บ้านที่สร้างจากลูกเตะทุกลูกที่มะลิเคยเตะ"},{n:"nar",t:"แม่ของมะลิเดินลงมา คล้องมาลัยดอกลั่นทมให้คุณ แล้วรดน้ำที่มือคุณเบา ๆ ตามประเพณี"},{n:"mali",f:"flustered",l:"casual",t:"แม่บอกว่า 'ขอบคุณที่ดูแลลูกสาวแม่' …มะลิบอกแม่แล้วว่าเราดูแลกันและกันค่ะ"},{choice:[{t:"ขอบคุณที่ให้ฉันเป็นส่วนหนึ่งของบ้านนี้",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"…ห้องข้างมะลิจองไว้ให้ผู้จัดการแล้วนะคะ หรือ… ถ้าวันหนึ่งอยากย้ายมาห้องเดียวกัน แม่บอกว่าได้"}]:[{n:"mali",f:"happy",l:"casual",t:"บ้านนี้มีห้องให้ผู้จัดการเสมอค่ะ ไม่ว่ามะลิจะอยู่ที่ไหน"}]}]},{t:"ฝันต่อไปของเธอคืออะไร",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"ค่ายมวยเล็ก ๆ ข้างบ้านนี้ค่ะ ให้เด็กตัวเล็กในหมู่บ้านได้เตะอะไรที่ไม่ใช่ต้นกล้วย"}]}]},{n:"mali",f:"happy",l:"casual",t:"ไปค่ะ! แกงไตปลาหม้อใหญ่รออยู่ คืนนี้ทุกคนนั่งกินบนระเบียงดูทะเลกัน"}]}},
 rin:{
 12:{bg:"cafe",steps:[{n:"nar",t:"ตีหนึ่ง ไฟห้องรินยังเปิด ประตูแง้มไว้ เห็นเธอนั่งตัดต่อคลิปหน้าจอสามจอ"},{n:"rin",f:"flustered",l:"casual",t:"ผู้จัดการ… ฉันไม่ได้ทำงานเกินเวลานะคะ นี่คือ 'กิจกรรมยามว่างที่มีโครงสร้าง'"},{n:"rin",f:"happy",l:"casual",t:"ช่องวิเคราะห์ไฟต์ของฉันค่ะ ผู้ติดตาม 313 คน คลิปนี้ฉันทำมาสามสัปดาห์แล้ว"},{n:"nar",t:"บนจอเป็นตารางยาวเหยียด หัวคอลัมน์เขียนว่า 'การตัดสินใจของผู้จัดการ ฤดูกาลนี้'"},{n:"rin",f:"flustered",l:"casual",t:"…อันนี้ไม่ได้จะลงช่องค่ะ ฉันแค่อยากเข้าใจว่าคุณคิดยังไง เพราะคุณตัดสินใจไม่เหมือนสูตรไหนเลย"},{choice:[{t:"แล้วเข้าใจหรือยัง",fx:G=>add(G,"rin","trust",3),then:[{n:"rin",f:"happy",l:"casual",t:"ยังค่ะ แต่ฉันพบว่าคุณเลือกสิ่งที่ดีต่อคนก่อนสิ่งที่ดีต่อสถิติเสมอ …ฉันคิดว่าฉันชอบข้อมูลนี้ที่สุดในไฟล์"}]},{t:"ไปนอนได้แล้ว ตารางรอได้",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…ข้อมูลรอได้ ฉันจะจดประโยคนี้ไว้หน้าแรกของสมุดค่ะ"},{n:"nar",t:"รินกด Save แล้วปิดจอ เป็นครั้งแรกในรอบหลายเดือนที่เธอนอนก่อนตีสอง"}]},{t:"ขอดูคลิปที่ลงช่องหน่อยได้ไหม",fx:G=>add(G,"rin","bond",2),then:[{n:"nar",t:"รินเปิดคลิปให้ดู เสียงเธอในคลิปพูดเร็วและตื่นเต้นกว่าตอนพูดจริงสองเท่า"},{n:"rin",f:"flustered",l:"casual",t:"…อย่ามองหน้าฉันตอนดูค่ะ ขอร้อง"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"รินยื่นแฟลชไดรฟ์ให้ มือเธอเย็นเฉียบ"},{n:"rin",f:"sad",l:"casual",t:"ไฟต์แรกของฉันค่ะ ตอนอายุสิบเก้า พ่อแม่นั่งแถวหน้า ฉันโดนน็อกยกสอง"},{n:"rin",f:"sad",l:"casual",t:"ฉันไม่เคยดูมันจนจบเลย ทุกครั้งที่ถึงนาทีที่ 7:12 ฉันจะปิด"},{n:"rin",f:"flustered",l:"casual",t:"วันนี้ฉันอยากดูให้จบ แต่ไม่อยากดูคนเดียว…"},{choice:[{t:"ดูด้วยกัน ถ้าอยากหยุดเมื่อไหร่ บอกนะ",fx:G=>add(G,"rin","trust",4),then:[{n:"nar",t:"นาที 7:12 ผ่านไป หมัดหนึ่งเข้าเต็มคาง รินในจอล้มลง รินข้างคุณไม่หลับตา"},{n:"rin",f:"sad",l:"casual",t:"…ดูสิคะ ฉันมองอัฒจันทร์ก่อนโดนหมัดครึ่งวินาที ฉันกลัวแม่ผิดหวัง ไม่ได้กลัวคู่ชก"},{n:"rin",f:"happy",l:"casual",t:"แผนวันนั้นไม่ได้ผิด ฉันแค่ไม่ได้อยู่ในเวทีจริง ๆ …ห้าปีที่ฉันพยายามคำนวณให้มันไม่เกิดอีก แต่คำตอบไม่อยู่ในสูตรเลย"}]},{t:"ไม่ต้องดูวันนี้ก็ได้นะ",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"sad",l:"casual",t:"…ต้องดูค่ะ ถ้าไม่ใช่วันที่มีคุณอยู่ข้าง ๆ ฉันคงไม่มีวันกล้า"},{n:"nar",t:"รินกด Play แล้วจับแขนเสื้อคุณไว้จนคลิปจบ"}]}]},{n:"rin",f:"flustered",l:"casual",t:"ขอบคุณค่ะ ฉันจะลบไฟล์นี้ทิ้งแล้ว ไม่ใช่เพราะกลัว แต่เพราะไม่ต้องใช้มันแล้ว"}]},
 20:{bg:"cafe",steps:[{n:"nar",t:"รินขอนัดคุยในคาเฟ่เงียบ ๆ เธอเปิดแล็ปท็อป หันจอมาทางคุณอย่างเป็นทางการ"},{n:"rin",f:"happy",l:"casual",t:"นี่คือแบบจำลองความสำเร็จของค่ายศิริชัยค่ะ ตัวแปร 214 ตัว ฉันทำมาตั้งแต่วันแรกที่เข้าค่าย"},{n:"nar",t:"ทุกช่องมีค่าตัวเลขกำกับ ยกเว้นช่องสุดท้าย ช่องนั้นเขียนว่า 'ผู้จัดการ' ค่า: #คำนวณไม่ได้"},{n:"rin",f:"flustered",l:"casual",t:"เมื่อก่อนเห็นช่องแบบนี้ ฉันนอนไม่หลับ ต้องแก้ให้ได้"},{n:"rin",f:"happy",l:"casual",t:"แต่ช่องนี้ฉันตั้งใจปล่อยไว้ค่ะ บางอย่างคำนวณไม่ได้ แล้วฉันก็ไม่อยากคำนวณด้วย"},{choice:[{t:"ช่องข้าง ๆ ใส่ชื่อเธอได้ไหม",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"…ฉันจะเชื่อมสองช่องนี้ด้วยสูตรค่ะ ถ้าช่องหนึ่งเปลี่ยน อีกช่องเปลี่ยนตาม ตลอดไป"}]:[{n:"rin",f:"happy",l:"casual",t:"ได้ค่ะ ฉันจะใส่ค่าเดียวกัน #คำนวณไม่ได้ ทั้งคู่"}]}]},{t:"เธอก็คำนวณไม่ได้เหมือนกันนะ",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"flustered",l:"casual",t:"…ไม่มีใครเคยพูดแบบนั้นกับฉันค่ะ ทุกคนบอกว่าฉันคาดเดาได้ที่สุดในโลก"}]}]},{inject:G=>romOf(G,"rin")?[{n:"rin",f:"happy",l:"casual",t:"ฉันตั้งชื่อไฟล์ใหม่แล้วค่ะ จาก 'แบบจำลองความสำเร็จ' เป็น 'เรา'"}]:[{n:"rin",f:"happy",l:"casual",t:"ฉันจะไม่ลบช่องนี้ค่ะ ไม่ว่าจะอัปเดตไฟล์อีกกี่ครั้ง"}]}]},
 25:{bg:"hall",steps:[{n:"nar",t:"ห้องบรรยายมหาวิทยาลัย คนสามร้อยคน รินยืนบนเวทีกับสไลด์ 48 หน้า มือจับรีโมตสั่นนิด ๆ"},{n:"rin",f:"flustered",l:"casual",t:"…สวัสดีค่ะ วันนี้ฉันจะพูดเรื่อง… เรื่อง…"},{n:"nar",t:"รินมองไปที่แถวหน้าตรงกลาง คุณยกนิ้วโป้งให้ เธอหายใจเข้าลึก ๆ"},{n:"rin",f:"happy",l:"casual",t:"วันนี้ฉันจะพูดเรื่องมวยไทยที่วัดได้ และมวยไทยที่วัดไม่ได้ค่ะ"},{n:"nar",t:"รินพูดสี่สิบนาทีโดยไม่ติดเลย หน้าสุดท้ายเป็นภาพนักมวยหญิงห้าคนยืนกอดคอกันหน้าค่ายเก่า ๆ"},{n:"rin",f:"happy",l:"casual",t:"ตัวแปรที่สำคัญที่สุดที่ฉันพบ คือการมีคนที่เชื่อในตัวเราตอนที่ข้อมูลยังไม่เชื่อ ขอบคุณค่ะ"},{n:"nar",t:"ทั้งห้องลุกขึ้นปรบมือ แถวหน้าตรงกลางปรบก่อนใคร"},{choice:[{t:"เธอทำได้แล้ว บนเวทีใหญ่",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…เวทีใหญ่ที่ฉันกลัวมาตลอด วันนี้ฉันไม่กลัวเลย เพราะรู้ว่ามองไปตรงไหน"}]},{t:"หน้าสุดท้ายนั่นค่ายเราใช่ไหม",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"ใช่ค่ะ ข้อมูลที่ดีที่สุดที่ฉันมี"}]}]}]},
 30:{bg:"local",steps:[{n:"nar",t:"ไฟต์ใหญ่ที่สุดในชีวิตริน คนเต็มสนาม พ่อแม่ของเธอนั่งแถวหน้า ครั้งแรกตั้งแต่วันที่เธอโดนน็อก"},{n:"nar",t:"ก่อนขึ้นเวที รินยื่นแว่นให้คุณเก็บเหมือนทุกครั้ง แต่ครั้งนี้เธอไม่ได้ทวนแผนให้ฟัง"},{n:"rin",f:"happy",l:"casual",t:"วันนี้ฉันไม่มีแผนค่ะ ฉันจะชกด้วยทุกอย่างที่ร่างกายจำได้ แล้วจะมองมาที่มุมนี้ ไม่ใช่อัฒจันทร์"},{n:"nar",t:"ยกห้า รินหลบหมัดที่ไม่มีใครคาดว่าจะหลบได้ แล้วสวนกลับด้วยจังหวะที่ไม่เคยซ้อม ทั้งสนามลุกขึ้น"},{n:"nar",t:"ระฆังหมด รินไม่ได้มองป้ายคะแนน เธอวิ่งมาที่มุม แล้วมองไปที่แถวหน้า แม่ของเธอร้องไห้ คราวนี้ยิ้มทั้งน้ำตา"},{n:"rin",f:"flustered",l:"casual",t:"…ฉันไม่รู้ว่าชนะหรือแพ้ค่ะ และไม่ได้เปิดดูคะแนนด้วย"},{choice:[{t:"ใส่แว่นแล้วไปหาพ่อแม่เถอะ",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"…ไปด้วยกันค่ะ ฉันจะแนะนำคุณว่า 'คนที่ฉันคำนวณไม่ได้' แม่รู้แล้วว่าหมายถึงอะไร"}]:[{n:"rin",f:"happy",l:"casual",t:"…ไปด้วยกันนะคะ ฉันอยากให้แม่รู้จักคนที่ทำให้ฉันกลับขึ้นเวทีได้"}]}]},{t:"เธอชนะแล้ว ไม่ว่าป้ายจะบอกอะไร",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"…ข้อมูลนี้ฉันเชื่อโดยไม่ต้องตรวจสอบค่ะ"}]}]}]}},
 ploy:{
 12:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"ตีห้าครึ่ง ลานวัดยังมืด พลอยนั่งอยู่บนม้าหิน เย็บผ้าพันมือด้วยมือที่นิ่งกว่าตอนชก"},{n:"ploy",f:"happy",l:"casual",t:"คุณมาตรงเวลา …ฉันเย็บใกล้เสร็จแล้ว นั่งก่อน"},{n:"nar",t:"ผ้าพันมือคู่นั้นสีเทาเข้ม ที่ปลายปักชื่อเล็ก ๆ ด้วยด้ายสีม่วง เป็นชื่อของคุณ"},{n:"ploy",f:"flustered",l:"casual",t:"ฉันเย็บให้รุ่นน้องมาสามร้อยคู่ คู่นี้คู่ที่สามร้อยเอ็ด คุณไม่ได้ชก ฉันรู้"},{n:"ploy",f:"happy",l:"casual",t:"แต่คนที่ยืนข้างเวทีต้องพันมือให้นักมวยเป็น คุณพันหลวมทุกครั้ง ฉันดูอยู่"},{choice:[{t:"สอนฉันพันให้ถูกด้วยนะ",fx:G=>add(G,"ploy","trust",3),then:[{n:"nar",t:"พลอยจับมือคุณ พันผ้าช้า ๆ ทีละรอบ อธิบายทุกจังหวะ เสียงไม้กวาดของหลวงตาดังอยู่ไกล ๆ"},{n:"ploy",f:"flustered",l:"casual",t:"…มือคุณอุ่นกว่าที่คิด ไม่ต้องสนใจ ตั้งใจดู"}]},{t:"ฉันจะเก็บไว้อย่างดี",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"อย่าเก็บ ใช้ ผ้าพันมือที่ไม่ได้ใช้ก็แค่ผ้า"}]},{t:"ทำไมปักชื่อฉันด้วยสีม่วง",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…สีฉัน จะได้รู้ว่าใครเย็บ ไม่ต้องถามต่อ"}]}]}]},
 15:{bg:"night",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"ดึกแล้ว พลอยนัดคุณที่ริมแม่น้ำ เธอถือซองจดหมายเก่าสีเหลืองซีด ขอบซองยับเพราะถูกเปิดหลายครั้ง"},{n:"ploy",f:"sad",l:"casual",t:"ตอนฉันอายุสิบห้า ปู่ชัยส่งจดหมายฉบับนี้มาที่โคราช ชวนฉันมาอยู่ค่ายศิริชัย"},{n:"nar",t:"ลายมือหวัดสั่น ๆ เขียนไว้ว่า 'ค่ายเราไม่มีเงิน ไม่มีชื่อเสียง แต่มีคนที่จะไม่ปล่อยให้เธอชกตอนเจ็บ และจะยืนข้างเธอตอนแพ้'"},{n:"ploy",f:"sad",l:"casual",t:"ฉันไม่มา เพราะพยัคฆ์ทองให้ทุนเรียน บ้านฉันต้องการเงิน ฉันเลือกทางที่ถูกต้อง แต่ฉันเก็บจดหมายนี้มาสิบเอ็ดปี"},{n:"ploy",f:"flustered",l:"casual",t:"ตอนนั้นฉันไม่เชื่อว่ามีค่ายแบบที่ปู่เขียนอยู่จริง …จนฉันเห็นคุณยืนข้างกะทิตอนเธอแพ้"},{choice:[{t:"ปู่คงดีใจที่เธอยังเก็บมันไว้",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"sad",l:"casual",t:"…ฉันไม่เคยได้ตอบจดหมายฉบับนี้ ปู่จากไปก่อน"}]},{t:"ไม่ว่าเธออยู่ค่ายไหน ประโยคในจดหมายเป็นจริงสำหรับเธอนะ",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"flustered",l:"casual",t:"…ฉันไม่รู้จะตอบคุณยังไง เลยจะพับจดหมายเก็บไว้เหมือนเดิม แต่คราวนี้ไม่เศร้าแล้ว"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"ช้าไปสิบเอ็ดปี แต่ฉันก็มาถึงค่ายที่ปู่เขียนไว้จนได้"}]:[{n:"ploy",f:"happy",l:"casual",t:"วันหนึ่ง… ฉันอาจจะตอบจดหมายนี้ด้วยตัวเอง ไม่ใช่ด้วยกระดาษ"}]}]},
 20:{bg:"river",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"พลอยนั่งข้างคุณริมน้ำ เธอไม่ได้ถือจดหมาย แต่ยื่นมือเปล่ามาให้"},{n:"ploy",f:"happy",l:"casual",t:"ฉันเพิ่งเข้าใจว่าทั้งชีวิตฉันกลัวการแพ้ ไม่ใช่เพราะเจ็บ แต่เพราะกลัวว่าแพ้แล้วจะไม่มีใครอยู่"},{n:"ploy",f:"flustered",l:"casual",t:"แต่ตอนนี้ฉันรู้แล้วว่ามีคนอยู่ ไม่ว่าฉันจะแพ้หรือชนะ คนนั้นจะยืนตรงนี้"},{n:"ploy",f:"happy",l:"casual",t:"ฉันไม่ได้เป็นแค่ 'พรสวรรค์' แล้ว ฉันเป็นพลอย ที่เลือกทางของตัวเองได้"},{choice:[{t:"จับมือเธอไว้",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"…มือคุณยังอุ่นเหมือนวันที่ฉันสอนพันผ้า ฉันจะไม่ปล่อยนะ ถึงจะไม่ใช่เรื่องซ้อมก็ตาม"}]:[{n:"ploy",f:"happy",l:"casual",t:"…ขอบคุณ ปกติฉันไม่ยื่นมือให้ใครก่อนหรอกนะ"}]}]},{t:"ฉันอยู่ตรงนี้เสมอ แพ้หรือชนะ",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"ฉันจะจำไว้ แล้วฉันจะกล้าขึ้นเวทีแบบไม่กลัวแพ้เป็นครั้งแรก"}]}]},{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"ปีใหม่นี้ วันเกิดฉัน อยู่ด้วยกันนะ ฉันไม่ขออะไรมากกว่านี้แล้ว"}]:[{n:"ploy",f:"happy",l:"casual",t:"ขอบคุณที่ทำให้ประโยคในจดหมายของปู่เป็นจริง"}]}]},
 25:{bg:"farm",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"ปีใหม่ที่โคราช บ้านไม้ของพลอยอยู่ปลายทุ่ง พ่อของเธอยืนรอหน้าบ้านในชุดวอร์มพละเก่า ๆ ตรงเวลาเป๊ะ"},{n:"ploy",f:"flustered",l:"casual",t:"พ่อ นี่คนที่ฉันเล่าให้ฟัง"},{n:"nar",t:"พ่อของพลอยมองคุณนาน แล้วยื่นมือมาจับ มือแข็งแรงเหมือนลูกสาว"},{n:"nar",t:"เที่ยงคืนวันที่หนึ่งมกราคม พลอยพาคุณไปทุ่งดอกไม้ที่เธอวิ่งตอนเด็ก พลุปีใหม่จากตัวอำเภอสว่างอยู่ไกล ๆ"},{n:"ploy",f:"happy",l:"casual",t:"ตอนเด็กฉันคิดว่าพลุยิงให้ฉัน พอโตก็รู้ว่าไม่ใช่ ปีนี้ฉันอยากเชื่อแบบเด็กอีกครั้ง"},{choice:[{t:"สุขสันต์วันเกิดนะพลอย พลุปีนี้ยิงให้เธอจริง ๆ",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…ก่อนเที่ยงคืนหนึ่งวินาทีพอดี คุณจับเวลาได้แม่นกว่าฉันอีก"}]},{t:"ขอบคุณที่พาฉันมาที่บ้านเธอ",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"พ่อบอกว่า 'คนนี้ตรงเวลา ใช้ได้' นั่นคือคำชมที่สูงที่สุดของพ่อ"}]}]}]},
 30:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"วันสอบใบประกาศครูมวย พลอยสอนรุ่นน้องหน้ากรรมการ ไม่ได้ตะโกน ไม่ได้สั่ง แต่ทุกคนตั้งใจฟัง"},{n:"nar",t:"รุ่นน้องคนหนึ่งเตะพลาดแล้วล้ม พลอยไม่ดุ เธอนั่งลงข้าง ๆ แล้วพันผ้าพันมือที่หลวมให้ใหม่"},{n:"ploy",f:"happy",l:"casual",t:"ล้มได้ ไม่เป็นไร ลุกขึ้นมาใหม่ ฉันรออยู่ตรงนี้"},{n:"nar",t:"กรรมการให้ผ่านทันที ไม่ต้องรอผล พลอยยืนนิ่ง แล้วหันมาหาคุณ"},{n:"ploy",f:"flustered",l:"casual",t:"ประโยคเมื่อกี้ ฉันได้มาจากจดหมายปู่ชัย แล้วก็จากคุณ"},{n:"ploy",f:"happy",l:"casual",t:"ตอนนี้ฉันเลือกทางของตัวเองแล้ว เป็นครูที่ไม่ปล่อยให้ใครล้มคนเดียว"},{choice:[{t:"ยินดีด้วย ครูพลอย",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"…ครูพลอยมีเรื่องจะขอ ไม่ใช่ในฐานะครู ฉันอยากอยู่ข้างคุณทุกเช้าตีห้า ตลอดชีวิต จะตรงเวลาทุกวัน"}]:[{n:"ploy",f:"happy",l:"casual",t:"ครูพลอย… ฟังดูดีกว่า 'พรสวรรค์' เยอะ เรียกบ่อย ๆ ก็ได้นะ"}]}]},{t:"ปู่ชัยคงดีใจที่ได้ศิษย์แบบนี้",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"sad",l:"casual",t:"…ฉันไม่เคยเป็นศิษย์ปู่ แต่วันนี้ฉันขอนับตัวเองเป็นศิษย์ปู่สักคนนะ"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"ไปค่ะ กลับค่ายกัน ฉันจะสอนรุ่นน้องที่ศิริชัยตั้งแต่พรุ่งนี้เลย"}]:[{n:"ploy",f:"happy",l:"casual",t:"ฉันจะกลับไปสอนรุ่นน้องที่พยัคฆ์ทอง แบบที่ปู่เขียนไว้ในจดหมาย ไม่ใช่แบบที่ฉันถูกสอนมา"}]}]}},
 fah:{
 12:{bg:"night",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"สี่ทุ่ม พายุเข้า ฟ้าแลบสว่างทั้งเมือง โทรศัพท์คุณดังขึ้น เป็นฟ้า"},{n:"fah",f:"flustered",l:"casual",t:"ไม่มีอะไร!! ฟ้าแค่โทรมาถามว่า… นายกินข้าวยัง"},{n:"nar",t:"ฟ้าร้องดังสนั่น ปลายสายเงียบไปสามวินาที แล้วได้ยินเสียงหายใจสั่น ๆ"},{n:"fah",f:"sad",l:"casual",t:"…โอเค ฟ้ายอมรับ ฟ้ากลัวฟ้าร้อง ชื่อฟ้าแต่กลัวฟ้าร้อง ตลกไหมล่ะ หัวเราะสิ"},{n:"fah",f:"sad",l:"casual",t:"ตอนเด็ก คืนที่พ่อแม่ไป ฝนตกหนักแบบนี้ ฟ้าร้องทั้งคืน ยายกอดฟ้าไว้จนเช้า ตั้งแต่นั้นมาฟ้าเกลียดเสียงนี้"},{choice:[{t:"ไม่หัวเราะ ฉันจะอยู่ในสายจนพายุหยุด",fx:G=>add(G,"fah","trust",4),then:[{n:"nar",t:"คุณคุยกับฟ้าเรื่องไร้สาระไปเรื่อย ๆ ทั้งไส้กรอก ลายเสือ มอเตอร์ไซค์ยาย จนฝนซาตอนตีหนึ่ง"},{n:"fah",f:"flustered",l:"casual",t:"…ฝนหยุดแล้ว ฟ้าไม่ได้กลัวแล้วนะ …ขอบคุณ ห้ามบอกใคร"}]},{t:"เปิดเพลงดัง ๆ กลบเสียงไหม ฉันเปิดเป็นเพื่อน",fx:G=>add(G,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"เพลงอะไรของนายเนี่ย!! ลูกทุ่งยุคพ่อ! ฮ่า ๆ ๆ ฟ้าลืมกลัวไปเลย"}]},{t:"ไม่ตลกเลย ทุกคนมีเรื่องที่กลัว",fx:G=>add(G,"fah","bond",2),then:[{n:"fah",f:"flustered",l:"casual",t:"…นายพูดเหมือนยายเลย ยายบอกว่ากลัวได้ แต่อย่ากลัวคนเดียว"}]}]}]},
 15:{bg:"market",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"ฟ้าลากคุณเข้าร้านสักเล็ก ๆ ในซอยตลาด เธอโยนสมุดสเก็ตช์ลายเสือลงบนโต๊ะ"},{n:"fah",f:"happy",l:"casual",t:"วันนี้ฟ้าจะเติมลายเสือ! ห้ามห้าม! ยายอนุญาตแล้ว!"},{n:"fah",f:"flustered",l:"casual",t:"เสือตัวเดิมที่ยายพาฟ้ามาสักตอนสิบห้า วันนี้ฟ้าจะเติมแบบที่นายเลือกให้ ซ่อนไว้ในลายขน"},{n:"nar",t:"ในภาพวาด ซ่อนอยู่ในลายขนใต้อุ้งเท้าเสือ มีบ้านไม้หลังจิ๋วหนึ่งหลัง กับค่ายมวยจิ๋วอีกหลัง เล็กจนต้องเอาหน้ามาจ่อถึงจะเห็น"},{n:"fah",f:"sad",l:"casual",t:"บ้านยายกับ… ที่ที่ฟ้าอยากปกป้อง เสือตัวนี้ต้องเฝ้าสองที่แล้ว"},{choice:[{t:"ฉันจะนั่งข้าง ๆ ตลอดที่สัก",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"ฟ้ากัดฟันไม่ร้องสักแอะ แต่มือที่จับมือคุณบีบแน่นจนนิ้วซีด"},{n:"fah",f:"flustered",l:"casual",t:"…ไม่ได้จับเพราะเจ็บนะ จับเพราะ… ช่างเถอะ!!"}]},{t:"เสือของเธอปกป้องทั้งสองที่ได้แน่",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"ใช่ เพราะเสือตัวนี้ไม่ได้เฝ้าคนเดียวแล้ว"}]}]},{inject:G=>inCamp(G,"fah")?[{n:"fah",f:"happy",l:"casual",t:"เสร็จแล้ว! ค่ายศิริชัยอยู่บนแขนฟ้าตลอดไปแล้วนะ รับผิดชอบด้วย!"}]:[{n:"fah",f:"happy",l:"casual",t:"เสร็จแล้ว! ไม่ต้องถามว่าค่ายในรูปค่ายไหน! …นายก็รู้อยู่แล้ว"}]}]},
 20:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"ตีห้าครึ่ง ฟ้าขี่มอเตอร์ไซค์คันเก่าของยายพาคุณเลียบแม่น้ำปิง จนถึงท่าน้ำร้างที่มีบ้านไม้ผุ ๆ หลังหนึ่ง"},{n:"fah",f:"sad",l:"casual",t:"บ้านเก่าฟ้า ก่อนแม่ไป ฟ้ากับพ่อย้ายออกตอนฟ้าเจ็ดขวบ ไม่เคยพาใครมาเลย"},{n:"fah",f:"sad",l:"casual",t:"ฟ้ารู้ตัวมาตลอด ว่าฟ้าปากแสบกับทุกคนเพราะกลัว ถ้าไม่ให้ใครเข้าใกล้ ก็ไม่มีใครทิ้งไปได้"},{n:"fah",f:"flustered",l:"casual",t:"แต่นายเข้ามาใกล้จนฟ้าไล่ไม่ทันแล้ว …ฟ้าเลยพามาที่นี่ จะได้ทิ้งความกลัวไว้ตรงนี้ด้วยกัน"},{choice:[{t:"ฉันไม่ไปไหน ทิ้งความกลัวไว้ที่นี่ได้เลย",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"ฟ้าหยิบก้อนหินขึ้นมา ปาลงแม่น้ำแรงที่สุดเท่าที่ทำได้ น้ำกระเซ็นสูง แล้วเธอก็หัวเราะ"},{inject:G=>romOf(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"…ที่รัก …พิมพ์ไม่ได้ แต่พูดได้แล้ว ที่รัก! พอใจยัง!!"}]:[{n:"fah",f:"happy",l:"casual",t:"ทิ้งแล้ว! ต่อจากนี้ฟ้าจะปากแสบเพราะสนุก ไม่ใช่เพราะกลัว!"}]}]},{t:"ขอบคุณที่พาฉันมา",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"flustered",l:"casual",t:"…ไม่ต้องขอบคุณ! คนที่ต้องขอบคุณคือฟ้า …ขอบคุณนะ ที่อยู่"}]}]},{n:"fah",f:"happy",l:"casual",t:"กลับกันเถอะ ยายรอทำข้าวต้มให้ ยายบอกว่าวันนี้ต้องฉลอง ฟ้าไม่รู้ว่ายายรู้ได้ไง"}]},
 25:{bg:"mountain",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"ตีห้า เขาใหญ่ ฟ้าพายายมาดูทะเลหมอกตามที่เคยพูดไว้ ยายนั่งรถเข็นห่มผ้าผืนหนา หลานสาวยืนข้าง ๆ ไม่ห่างแม้แต่ก้าว"},{n:"fah",f:"pout",l:"casual",t:"ยายหนาวไหม ยายหิวไหม ยายจะเข้าห้องน้ำไหม… ยายตอบสักคำสิ!"},{n:"nar",t:"ยายหัวเราะ แล้วจับมือฟ้าไว้ แสงแรกส่องลงทะเลหมอก ยายเงียบไป น้ำตาไหลช้า ๆ"},{n:"nar",t:"ยายพูดเบา ๆ ว่า 'ยายนึกว่าจะไม่ได้เห็นแล้ว ทั้งทะเลหมอก ทั้งหลานยิ้มแบบนี้'"},{n:"fah",f:"flustered",l:"casual",t:"…ยาย!! อย่าพูดแบบนี้ต่อหน้าเขา!! ฟ้าไม่ได้ร้องนะ หมอกมันเข้าตา!"},{choice:[{t:"ฉันถ่ายรูปให้สองคนนะ",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"ในรูป ยายยิ้มกว้าง ฟ้าหน้าแดงตาแดง แต่ยิ้มกว้างกว่ายาย"},{n:"fah",f:"happy",l:"casual",t:"รูปนี้ฟ้าจะเอาไปวาดเป็นเสือตัวที่ห้าสิบสาม"}]},{t:"ขอบคุณที่พายายมา เธอทำได้แล้ว",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"เราทำได้! นายขับรถมา ฟ้าเข็นยาย ทีมเวิร์ค!"}]}]}]},
 30:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"วันเกิดฟ้า 31 ตุลาคม ฟ้าแต่งเป็นแม่มดผมสีเงินเหมือนทุกปี แต่ปีนี้บ้านยายเต็มไปด้วยคน"},{n:"nar",t:"เด็ก ๆ ในซอยมาขอลูกอม แม่ค้าในตลาดมาพร้อมไส้กรอก ลูกค้าร้านสักมาพร้อมเค้ก ไม่มีใครไปปาร์ตี้ฮาโลวีนที่อื่นเลย"},{n:"fah",f:"flustered",l:"casual",t:"…ทำไมทุกคนมาที่นี่ ปกติไม่มีใครมาวันเกิดฟ้าเลยนะ"},{n:"nar",t:"ยายกระซิบ 'มีคนไปเคาะประตูชวนทุกบ้านในซอยตั้งแต่อาทิตย์ก่อน' แล้วมองมาทางคุณ"},{n:"fah",f:"sad",l:"casual",t:"…นาย นายทำแบบนี้ทำไม ฟ้าบอกแล้วว่าไม่ได้อยากได้ของขวัญ แค่อยากให้นายอยู่จนเทียนดับ"},{choice:[{t:"ฉันอยู่จนเทียนดับ แล้วก็อยู่ต่อหลังจากนั้นด้วย",fx:G=>add(G,"fah","bond",3),then:[{inject:G=>romOf(G,"fah")?[{n:"nar",t:"ฟ้าเป่าเทียนเล่มสุดท้าย แล้วดึงแขนเสื้อคุณออกไปที่ท่าน้ำหลังบ้าน"},{n:"fah",f:"flustered",l:"casual",t:"…ที่รัก ฟ้าพูดได้แล้ว พูดได้ทุกวันด้วย ต่อจากนี้ฟ้าจะไม่กลัวว่านายจะไป เพราะนายสัญญาแล้ว ห้ามคืนคำ ตลอดชีวิต!"}]:[{n:"fah",f:"happy",l:"casual",t:"นายนี่มัน!! โอเค! วันเกิดที่ดีที่สุดในชีวิต! พอใจยัง!! …ขอบคุณนะ"}]}]},{t:"วันเกิดเธอควรมีคนมาเยอะแบบนี้ตั้งแต่แรก",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"ตั้งแต่แรกไม่มี แต่ตั้งแต่นี้ไปมีแล้ว นั่นก็พอ"}]}]},{n:"fah",f:"happy",l:"casual",t:"ไปค่ะ! เอ้ย ไป! ฟ้าจะแจกลูกอมให้เด็กให้หมดถุง ปีนี้แม่มดผมสีเงินใจดีที่สุด!"}]}}};
for(const id in HEART_SCENES)for(const lv in HEART_SCENES[id]){const S=HEART_SCENES[id][lv];
  EVENTS.push({id:`hs_${id}_${lv}`,look:"casual",bg:S.bg,
    when:G=>{const f=G.F[id];return !!(f&&f.met&&hAt(G,id)>=+lv&&(S.need?S.need(G):f.camp==="player")&&!isAway(G,id)&&!(+lv>=30&&topLock(G,id))&&absWeek(G)-(G.lastBeat||0)>=2);},/* v1.89.11: on the harem route the top scene gives way to the group ones */
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...S.steps]});}

// ---------- sportsmanship ----------
EVENTS.push(
 {id:"sp_ploy_return",look:"casual",bg:"gym",when:G=>G.flags&&G.flags.vs_ploy&&G.week<48&&metR(G,"ploy")&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"สองวันหลังไฟต์ พลอยมาที่ค่ายศิริชัย มือถือมงคลเส้นเก่า"},
  {n:"ploy",f:"happy",t:"มงคลเธอหลุดตกอยู่มุมเวทีคืนนั้น พี่เก็บไว้ให้ ของแบบนี้ห้ามหายนะ",with:"kati"},
  {n:"kati",f:"surprised",t:"มงคลของหนู… หนูนึกว่าหายไปแล้ว ขอบคุณค่ะพี่พลอย"},
  {n:"ploy",f:"happy",t:"บนเวทีเราไม่ออมกัน แต่ลงเวทีแล้ว เราเป็นนักมวยเหมือนกัน"},
  {n:"coach",t:"(พึมพำ) ลูกศิษย์ใครนะ มารยาทดีแบบนี้… ยกเว้นเรื่องย้ายค่าย"}]},
 {id:"sp_kati_wai",look:"fight",bg:"local",when:G=>G.week>=12&&inCamp(G,"kati")&&(G.F.kati.rec.w||0)>=3,steps:[
  {n:"nar",t:"ไฟต์ที่แล้ว คู่ชกของกะทิล้มลงแล้วลุกไม่ไหว กะทิวิ่งเข้าไปพยุงก่อนกรรมการจะนับจบ"},
  {n:"npc",who:"ผู้บรรยายวิทยุชุมชน",t:"ชนะแล้วไม่ชูมือ แต่ไปช่วยคู่ชกก่อน… ท่านผู้ฟังครับ นี่แหละมวยไทย!"},
  {n:"kati",f:"flustered",t:"ชนะคนบนเวทีได้ค่ะ แต่อย่าชนะใจคนด้วยการเหยียบเขา"},
  {choice:[{t:"ปู่ชัยต้องภูมิใจมาก",fx:G=>{add(G,"kati","morale",5);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"หนูหวังอย่างนั้นค่ะ"}]},{t:"นั่นคือเหตุผลที่คนรักเธอ",fx:G=>{add(G,"kati","bond",3);G.rep+=.5;},then:[{n:"kati",f:"flustered",t:"ร…รักอะไรล่ะคะ หมายถึงแฟนมวยใช่ไหม!"}]}]}]},
 {id:"sp_fah_respect",look:"casual",bg:"camp",when:G=>G.flags&&G.flags.vs_fah==="W"&&metR(G,"fah"),steps:[
  {n:"nar",t:"เช้าหลังไฟต์ ฟ้ายืนรออยู่หน้าค่ายตั้งแต่ตีห้า"},
  {n:"fah",f:"flustered",t:"ฟ้าไม่ได้มาขอบคุณนะ! ฟ้ามาบอกว่า… ไฟต์เมื่อคืนสนุกที่สุดตั้งแต่ฟ้าชกมา"},
  {n:"fah",f:"flustered",t:"ฟ้าแพ้ แต่ฟ้าไม่เสียใจ …งงไหม ฟ้าก็งง"},
  {n:"coach",t:"ไม่งงหรอก นั่นเรียกว่าน้ำใจนักกีฬา"}]},
 {id:"sp_mali_share",look:"train",bg:"gym",when:G=>G.week>=18&&inCamp(G,"mali"),steps:[
  {n:"nar",t:G=>(G.season||1)===1&&G.week<=20?"วันชั่งน้ำหนักรอบตำบล นักมวยค่ายเล็กคนหนึ่งลืมผ้าพันมือมา นั่งร้องไห้อยู่หลังห้อง":"วันชั่งน้ำหนักรอบอำเภอ นักมวยค่ายเล็กคนหนึ่งลืมผ้าพันมือมา นั่งร้องไห้อยู่หลังห้อง"},
  {n:"mali",f:"happy",t:"เอาของมะลิไปสิ~ มะลิมีสองชุด ชุดลายดอกมะลิด้วยนะ สวยกว่าอีก!"},
  {n:"npc",who:"นักมวยค่ายเล็ก",t:"แต่… เราต้องชกกันนะคะ"},
  {n:"mali",f:"happy",t:"ก็ใช่ไง! ถ้าเธอไม่มีผ้าพันมือ มะลิชนะไปก็ไม่สนุกหรอก~"},
  {choice:[{t:"ชมมะลิต่อหน้าทุกคน",fx:G=>{add(G,"mali","morale",6);G.rep+=.4;},then:[{n:"mali",f:"flustered",t:"อย่าชมดังสิคะ! คนหันมามองหมดแล้ว~"}]},{t:"แอบให้ผ้าพันมือสำรองของค่ายแทน",fx:G=>{add(G,"mali","bond",3);},then:[{n:"mali",f:"happy",t:"ผู้จัดการใจดีกว่ามะลิอีก~"}]}]}]}
);

// ---------- heartfelt camp moments ----------
EVENTS.push(
 {id:"hf_coach_letter",look:"casual",bg:"night",when:G=>G.week>=34&&G.rep>=10&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"ครูแดงยื่นซองเหลืองเก่า ๆ ให้คุณ ลายมือหน้าซองเป็นของปู่ชัย 'ให้หลาน เมื่ออยู่ครบครึ่งปี'"},
  {n:"coach",t:"ปู่ชัยสั่งไว้ ถ้าหลานอยู่ไม่ถึงครึ่งปี ให้เผาทิ้ง …ครูดีใจที่ไม่ต้องเผา"},
  {n:"nar",t:"'หลาน ค่ายมวยไม่ได้สร้างด้วยเวที แต่สร้างด้วยคนที่ไม่ยอมปล่อยมือกัน กะทิไม่มีใครเหลือนอกจากค่ายนี้ ขอบใจที่ไม่ปล่อยมือเด็กคนนั้น — ปู่'"},
  {choice:[{t:"เก็บจดหมายไว้ในกรอบรูปที่ค่าย (กำลังใจทุกคน +6)",fx:G=>cheer(G,6),then:[{n:"coach",t:"…ดีแล้ว ให้เด็ก ๆ ได้อ่านทุกวัน"}]},{t:"ให้กะทิอ่าน (กะทิ ความเชื่อใจ +)",fx:G=>{add(G,"kati","trust",6);add(G,"kati","morale",6);},then:[{n:"kati",f:"sad",t:"ลายมือคุณปู่… (ร้องไห้) ขอบคุณที่ไม่ปล่อยมือหนูนะคะ"}]}]}]},
 {id:"hf_team_photo",look:"casual",bg:"gym",when:G=>G.week>=26&&inCamp(G,"kati")&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"เด็กข้างบ้านขอถ่ายรูปทีมให้ด้วยกล้องฟิล์มเก่าของพ่อ"},
  {n:"mali",f:"happy",t:"ทุกคนชิดกันอีก~ ครูแดงยิ้มหน่อยค่า!",with:"kati"},
  {n:"rin",f:"happy",t:"ฉันยืนตรงขอบเฟรมนะคะ แสงตรงนี้ดีกว่า"},
  {n:"kati",f:"happy",t:"ไม่ได้! พี่รินมายืนตรงกลางเลย ทีมเราไม่มีใครอยู่ขอบเฟรม!"},
  {n:"nar",t:"แชะ! รูปออกมาเบลอนิดหน่อย ครูแดงหลับตา แต่ทุกคนหัวเราะ"},
  {fx:G=>{cheer(G,5);G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);}},
  {n:"nar",t:"รูปนั้นถูกแขวนไว้ข้างรูปปู่ชัย ค่ายสวยขึ้น กำลังใจทุกคน +5"}]}
);

// ---------- silly neighbours (chatter and happenings) ----------
HAPPENINGS.push(
 {id:"h_win",need:G=>inCamp(G,"mali"),bg:"camp",steps:[{n:"npc",who:"ลุงหวัง วินมอไซค์",t:"เจ้าของค่าย! สอนลุงเตะหน่อย วินเจ้าใหม่มาแย่งคิวหน้าปากซอย"},{n:"coach",t:"มวยไทยไม่ได้มีไว้แย่งคิววินนะลุง!"},
  {choice:[{t:"สอนท่าไหว้ครูให้แทน (ชื่อเสียง +0.2)",fx:G=>{G.rep+=.2;},then:[{n:"npc",who:"ลุงหวัง วินมอไซค์",t:"ไหว้แล้วใจเย็นลงจริงด้วย… พรุ่งนี้ไปไหว้วินเจ้าใหม่ดีกว่า"}]},{t:"ให้มะลิสาธิตเตะกระสอบให้ดู",fx:G=>cheer(G,2),then:[{n:"nar",t:"ปั้ก! กระสอบแกว่งจนโซ่ดังกริ๊ง ลุงหวังถอยกลับไปขี่วินเงียบ ๆ"}]}]}]},
 {id:"h_somtam",bg:"camp",steps:[{n:"npc",who:"ป้าแต๋ว ร้านส้มตำ",t:"ป้าตั้งชื่อระดับความเผ็ดใหม่แล้วนะ! เผ็ดน้อยชื่อ 'มะลิ' เผ็ดกลางชื่อ 'ริน' เผ็ดตายชื่อ 'กะทิ'!"},
  {n:"kati",f:"pout",t:"ทำไมหนูต้องเป็นเผ็ดตายคะ!"},{n:"npc",who:"ป้าแต๋ว ร้านส้มตำ",t:"ก็หมัดหนูน่ะสิลูก กินแล้วน้ำตาไหลเหมือนโดนหมัดหนู!"},{fx:G=>{cheer(G,3);G.rep+=.2;}},{n:"nar",t:"ส้มตำเมนูใหม่ขายดีจนป้าแต๋วแจกให้ค่ายฟรีหนึ่งสัปดาห์"}]},
 {id:"h_rooster",need:G=>inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"ไก่ชนข้างบ้านกระโดดข้ามรั้วมาจิกกระสอบทรายทุกเช้า"},{n:"rin",f:"happy",t:"มันจิกเร็วกว่าหมัดนำของนักมวยรุ่นเราเฉลี่ยศูนย์จุดสามวินาทีค่ะ ฉันวัดแล้ว"},
  {choice:[{t:"ตั้งชื่อให้มันเป็นมาสคอตค่าย 'ไอ้แดงจิ๋ว'",fx:G=>{cheer(G,3);},then:[{n:"coach",t:"ทำไมต้องชื่อแดง! …เออ ก็ได้ มันดุเหมือนครูตอนหนุ่ม"}]},{t:"ไปขอเจ้าของให้ขังไว้",fx:G=>{},then:[{n:"npc",who:"เจ้าของไก่",t:"ขังไม่ได้! มันกำลังซ้อมชนไฟต์ใหญ่เดือนหน้า เหมือนลูกค่ายคุณนั่นแหละ"}]}]}]},
 {id:"h_mark_back",need:G=>G.seen&&G.seen.d_tourists,bg:"camp",steps:[{n:"npc",who:"มาร์ก (ไกด์ทัวร์)",t:"ผมกลับมาแล้วครับ! คราวนี้ใส่มงคลมาด้วย ใส่ไปเดินห้างที่ภูเก็ต คนไหว้ผมตลอดทาง!"},
  {n:"coach",t:"มงคลเขาใส่ตอนชก ไม่ได้ใส่เดินห้าง!"},{n:"npc",who:"มาร์ก (ไกด์ทัวร์)",t:"เดี๋ยวผมพาทัวร์ใหม่มาอีกสองรถนะครับ!"},{fx:G=>{G.rep+=.4;}}]},
 {id:"h_karaoke",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"คืนวันศุกร์ ร้านคาราโอเกะข้างค่ายจัดประกวดร้องเพลง รางวัลข้าวสารหนึ่งกระสอบ"},
  {n:"mali",f:"happy",t:"มะลิร้องลูกทุ่งได้นะ! ขอลงประกวด!"},{n:"rin",f:"pout",t:"ระดับเสียงมะลิเกินร้อยเดซิเบลค่ะ เพื่อนบ้านแจ้งตำรวจเมื่อเดือนที่แล้ว"},
  {choice:[{t:"ส่งมะลิลงประกวด",fx:G=>{cheer(G,3);G.cash+=500;},then:[{n:"nar",t:"มะลิชนะเลิศ ได้ข้าวสารมาหนึ่งกระสอบ ค่ายประหยัดค่าข้าวไปทั้งเดือน (+฿500)"}]},{t:"ทั้งค่ายลงประกวดเป็นวง",fx:G=>{cheer(G,5);},then:[{n:"nar",t:"วงศิริชัยได้อันดับสุดท้าย แต่ได้รางวัลขวัญใจผู้ชม ครูแดงตีกลองไม่เข้าจังหวะทั้งเพลง"}]}]}]},
 {id:"h_rich_fan",need:G=>G.rep>=28,bg:"camp",steps:[{n:"npc",who:"เสี่ยโต้ง เจ้าของสวนลำไย",t:"ผมแฟนคลับค่ายนี้! ขอให้กะทิมาชกโชว์งานบวชลูกชายผม จ่ายเป็นลำไยห้าตัน!"},
  {n:"coach",t:"…ห้าตัน?"},
  {choice:[{t:"ขอเป็นเงินสดแทนได้ไหม (+฿4,000)",fx:G=>{G.cash+=4000;tire(G,5);},then:[{n:"npc",who:"เสี่ยโต้ง เจ้าของสวนลำไย",t:"ได้ครับ! แต่แถมลำไยให้สิบลังนะ ไม่รับไม่ได้!"}]},{t:"รับลำไยห้าตัน (ทุกคนกำลังใจ +4)",fx:G=>{cheer(G,4);G.rep+=.5;},then:[{n:"nar",t:"รถสิบล้อขนลำไยมาเทหน้าค่าย ทุกคนกินลำไยจนท้องเสียไปครึ่งค่าย แต่ก็หัวเราะกันทั้งอาทิตย์"}]}]}]},
 {id:"h_ghost",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"เที่ยงคืน มีเสียงกระสอบทรายดังตุบ ๆ จากลานซ้อมที่ไม่มีใครอยู่"},{n:"mali",f:"surprised",t:"ผี… ผีปู่ชัยมาซ้อม!! มะลิไม่นอนแล้ว!"},{n:"rin",f:"pout",t:"ผีไม่มีมวล จึงไม่สามารถทำให้กระสอบเคลื่อนที่ได้ค่ะ"},
  {n:"nar",t:"ทุกคนถือไฟฉายย่องไปดู… พบแมวส้มตัวอ้วนกำลังโหนกระสอบเล่น"},{n:"coach",t:"เอ้า! ไอ้ส้มนี่เอง! ใครให้มันกินจนอ้วนขนาดนี้!"},{n:"mali",f:"flustered",t:"(แอบซ่อนถุงขนมครกไว้ข้างหลัง)"},{fx:G=>cheer(G,3)}]},
 {id:"h_broke_pawn",need:G=>G.cash<5000,bg:"camp",steps:[{n:"nar",t:"ครูแดงหายไปครึ่งวัน กลับมาพร้อมเงินสามพันบาท นาฬิกาข้อมือหายไป"},{n:"coach",t:"นาฬิกาเก่า ช้าไปสิบนาทีทุกวันอยู่แล้ว ไม่ต้องห่วง"},
  {choice:[{t:"รับไว้ก่อน แล้วสัญญาจะไถ่คืนให้ (+฿3,000)",fx:G=>{G.cash+=3000;G.flags.watchDebt=true;},then:[{n:"coach",t:"ไถ่ตอนได้แชมป์ละกัน จะได้ใส่ขึ้นเวทีถ่ายรูป"}]},{t:"ไม่รับ ไปไถ่คืนเดี๋ยวนี้",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"coach",t:"…ดื้อเหมือนปู่ชัยไม่มีผิด"}]}]}]},
 {id:"h_tv_quiz",need:G=>G.rep>=22&&inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"รายการเกมโชว์ช่องท้องถิ่นเชิญรินไปแข่งตอบคำถามความรู้รอบตัว"},{n:"rin",f:"flustered",t:"ฉันตอบได้ทุกข้อ… ยกเว้นข้อที่ถามเรื่องละครหลังข่าว"},
  {choice:[{t:"ส่งรินไปแข่ง (ชื่อเสียง +1 · +฿2,000)",fx:G=>{G.rep+=1;G.cash+=2000;add(G,"rin","bond",3);},then:[{n:"nar",t:"รินชนะขาดลอย จนพิธีกรถามว่า 'ทำไมไม่ไปเป็นนักวิทยาศาสตร์' รินตอบว่า 'มวยไทยคือวิทยาศาสตร์ค่ะ'"}]},{t:"ไม่ไป ไฟต์ใกล้แล้ว",fx:G=>add(G,"rin","trust",2),then:[{n:"rin",f:"happy",t:"…ดีแล้วค่ะ ฉันกลัวกล้องนิดหน่อย"}]}]}]}
);
CHATTER.push(
 {id:"c3_kati_rin_math",need:G=>inCamp(G,"rin"),bg:"camp",look:"train",steps:[{n:"rin",f:"happy",t:"กะทิ หมัดตรงเธอเร็วขึ้นสิบสองเปอร์เซ็นต์จากต้นปีนะ",with:"kati"},{n:"kati",f:"surprised",t:"สิบสอง… เยอะไหมคะ"},{n:"rin",f:"happy",t:"เยอะพอที่จะทำให้คนที่ไม่เชื่อในเธอเงียบได้ค่ะ"},{n:"kati",f:"flustered",t:"…พี่รินพูดเพราะเป็นด้วยเหรอ!"},{fx:G=>{add(G,"kati","morale",3);add(G,"rin","morale",3);}}]},
 {id:"c3_mali_coach",need:G=>inCamp(G,"mali"),bg:"camp",look:"train",steps:[{n:"mali",f:"happy",t:"ครูแดงคะ ทำไมครูไม่เคยยิ้มเลย~"},{n:"coach",t:"ครูยิ้มอยู่"},{n:"mali",f:"surprised",t:"ตรงไหนคะ"},{n:"coach",t:"ข้างใน"},{n:"nar",t:"มะลิหัวเราะจนตกเวที ครูแดงแอบยิ้มมุมปากจริง ๆ"},{fx:G=>cheer(G,2)}]},
 {id:"c3_trio_dinner",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"camp",look:"casual",steps:[{n:"nar",t:"มื้อเย็นหลังซ้อม ทั้งสามคนนั่งล้อมวงหมูกระทะ"},{n:"mali",f:"happy",t:"ใครปิ้งไหม้ต้องล้างจาน~",with:"rin"},{n:"rin",f:"pout",t:"อุณหภูมิกระทะไม่สม่ำเสมอ นี่ไม่ใช่ความผิดฉันค่ะ"},{n:"kati",f:"happy",t:"พี่รินไหม้ไปสามชิ้นแล้วนะ!"},
  {choice:[{t:"ช่วยรินล้างจาน",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",t:"…ไม่ต้องช่วยก็ได้ แต่ถ้าช่วย ฉันก็ไม่ห้าม"}]},{t:"ปิ้งให้ทุกคนเอง (กำลังใจทุกคน +3)",fx:G=>cheer(G,3),then:[{n:"mali",f:"happy",t:"ผู้จัดการปิ้งเก่งกว่าครูแดงอีก~"}]}]}]}
);

// ---------- v1.22 mid-season turning points ----------
EVENTS.push(
 {id:"tw_injury",look:"train",bg:"gym",when:G=>G.week>=22&&G.week<=27&&inCamp(G,"kati")&&!G.F.kati.injury,steps:[
  {n:"nar",t:"ซ้อมชกตอนเย็น กะทิก้าวสลับเท้าเร็วเกินไป ข้อเท้าพลิกดังกึก แล้วทรุดลงกับพื้น"},
  {n:"kati",f:"sad",t:"ไม่เป็นไรค่ะ! แค่… แค่เคล็ดนิดเดียว รอบอำเภอเพิ่งเริ่ม หนูหยุดตอนนี้ไม่ได้"},
  {n:"coach",t:"ข้อเท้าบวมขนาดนี้ ถ้าฝืนชก อาจเจ็บยาวทั้งปี เลือกเอาเถอะ"},
  {choice:[{t:"พักสองสัปดาห์ ไม่เสี่ยง (ความเชื่อใจ +)",fx:G=>{G.F.kati.injury=Math.max(G.F.kati.injury,2);add(G,"kati","trust",5);},then:[{n:"kati",f:"pout",t:"สองสัปดาห์… ก็ได้ค่ะ แต่หนูจะซ้อมมือบนเก้าอี้นะ ห้ามห้าม!"}]},
   {t:"พาไปหมอนวดแผนไทยเจ้าดัง (−฿3,000 · พัก 1 สัปดาห์)",fx:G=>{G.cash-=3000;G.F.kati.injury=Math.max(G.F.kati.injury,1);add(G,"kati","bond",3);},then:[{n:"npc",who:"หมอเส็ง หมอนวดแผนไทย",t:"เอ็นเคล็ดนิดเดียว นวดสามวัน ประคบอีกสี่วัน วิ่งได้!"},{n:"kati",f:"happy",t:"ไม่เจ็บแล้วค่ะ! ผู้จัดการจ่ายแพงเลยใช่ไหม… หนูจะชกให้คุ้ม"}]},
   {t:"ให้กะทิตัดสินใจเอง",fx:G=>{G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+12);G.F.kati.grit=Math.min(.12,(G.F.kati.grit||0)+.015);add(G,"kati","trust",3);},then:[{n:"kati",f:"angry",t:"พันข้อเท้าให้แน่นค่ะ หนูจะซ้อมต่อ แค่นี้ยังไม่ถึงกับต้องหยุดหรอก"},{n:"coach",t:"…ดื้อเหมือนปู่ชัยไม่มีผิด ครูจะคอยดูไว้"},{n:"nar",t:"กะทิเหนื่อยขึ้นมาก แต่ความมุ่งมั่นแรงขึ้นอีกขั้น"}]}]}]},
 {id:"tw_dirty",look:"casual",bg:"camp",when:G=>G.week>=30&&G.week<=36&&G.rep>=10,steps:[
  {n:"nar",t:"เช้าวันจันทร์ เพจข่าวมวยดังโพสต์ว่า 'ค่ายศิริชัยใช้สารต้องห้าม' แหล่งข่าวไม่ระบุชื่อ แต่ทุกคนรู้ว่าใครอยู่เบื้องหลัง"},
  {n:"npc",who:"เถ้าแก่เสือ ค่ายพยัคฆ์ทอง",t:"(ให้สัมภาษณ์) ผมไม่ได้พูดนะ ผมแค่ 'ตั้งคำถาม' ค่ายร้างกลับมาชนะเร็วขนาดนี้ มันแปลก ๆ"},
  {n:"kati",f:"angry",t:"หนูซ้อมตีห้าทุกวัน! เขาพูดแบบนี้ได้ยังไง!"},
  {choice:[{t:"เปิดแถลงข่าว ยื่นตรวจสารทั้งค่าย (−฿2,000 · ชื่อเสียง +1.5)",fx:G=>{G.cash-=2000;G.rep+=1.5;G.flags.payakShamed=true;},then:[{n:"nar",t:"ผลตรวจสะอาดทุกคน นักข่าวหันไปถามเถ้าแก่เสือแทน เพจลบโพสต์ภายในคืนเดียว"}]},
   {t:G=>inCamp(G,"rin")?"ให้รินรวบรวมหลักฐานว่าใครปล่อยข่าว":"ให้ครูแดงช่วยสืบว่าใครปล่อยข่าว",fx:G=>{if(inCamp(G,"rin")){G.rep+=2;G.flags.payakShamed=true;add(G,"rin","bond",3);}else{G.rep+=.5;}},then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"บัญชีที่โพสต์ล็อกอินจากไวไฟค่ายพยัคฆ์ทองค่ะ ฉันแคปไว้ครบสิบสองภาพ"},{n:"nar",t:"หลักฐานของรินถูกแชร์ไปทั่วจังหวัด เถ้าแก่เสือต้องออกมาขอโทษ"}]:[{n:"coach",t:"เด็กร้านเน็ตบอกครูว่า คนโพสต์ใส่เสื้อพยัคฆ์ทอง …แต่ปากเปล่าแบบนี้เอาไปพูดที่ไหนก็ไม่ได้"},{n:"nar",t:"ข่าวจากปากครูแดงเดินไปทั่วตลาดแทน คนแถวนั้นเริ่มมองรถสีทองด้วยหางตา"}]}]},
   {t:"ไม่ตอบโต้ ให้หมัดพูดแทน (กำลังใจทุกคน +6)",fx:G=>cheer(G,6),then:[{n:"coach",t:"ดี คนที่ต้องตะโกนคือคนที่ไม่มั่นใจในนักมวยตัวเอง"}]}]},
  {n:"nar",t:"ค่ำวันนั้น มีคนมายืนหน้าค่าย… พลอย"},
  {n:"ploy",f:"sad",t:"พี่ไม่รู้เรื่องนี้เลย และพี่ไม่เห็นด้วย ขอโทษแทนค่ายพี่ด้วย"},
  {n:"ploy",f:"happy",t:"ถ้าจะชนะเธอ พี่อยากชนะบนเวที ไม่ใช่ในเพจข่าว"},
  {fx:G=>{G.F.ploy.met=true;add(G,"ploy","trust",4);}}]},
 {id:"tw_ploy_night",look:"casual",bg:"night",when:G=>G.week>=43&&G.week<=47&&metR(G,"ploy")&&(G.F.ploy.bond||0)>=10,steps:[
  {n:"nar",t:"สามคืนก่อนนัดชิง โทรศัพท์คุณสั่น ข้อความจากพลอย 'ว่างไหม พี่อยู่สนามว่างข้างวัด'"},
  {n:"ploy",f:"sad",t:G=>y1KatiIn(G)?"เถ้าแก่สั่งให้พี่ชนะน็อกกะทิให้ได้ บอกว่าถ้าแพ้ ปีหน้าพี่ไม่ต้องอยู่ค่ายแล้ว":"เถ้าแก่สั่งให้พี่เอาเข็มขัดกลับมาให้ได้ บอกว่าถ้าแพ้ ปีหน้าพี่ไม่ต้องอยู่ค่ายแล้ว"},
  {n:"ploy",f:"sad",t:"พี่ชกมวยมาเพราะรัก… ตอนนี้พี่ไม่แน่ใจว่าชกเพื่ออะไร"},
  {choice:[{t:"ชกเพื่อตัวเธอเอง ไม่ใช่เพื่อเถ้าแก่",fx:G=>{add(G,"ploy","trust",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"เพื่อตัวเอง… ใช่ คืนวันชิง พี่จะชกให้สนุกที่สุดในชีวิต"},{n:"nar",t:"(พลอยจะขึ้นเวทีด้วยใจที่เบาลง และยังน่ากลัวเหมือนเดิม)"}]},
   {t:G=>y1KatiIn(G)?"กะทิก็รอไฟต์นี้เหมือนกัน เธอนับถือเธอมาก":"กะทิดูไฟต์ของเธอทุกไฟต์เลยนะ เธอนับถือเธอมาก",fx:G=>{add(G,"ploy","trust",3);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",t:"…งั้นพี่จะไม่ออมมือ นั่นคือการให้เกียรติที่ดีที่สุด"}]},
   {t:"ถ้าที่นั่นไม่ต้องการเธอ ที่นี่มีที่ว่างเสมอ",fx:G=>{add(G,"ploy","bond",5);G.flags.ployInvite=true;},then:[{n:"ploy",f:"flustered",t:"…อย่าพูดแบบนี้สามคืนก่อนชิงสิ พี่จะชกไม่ลง"},{n:"ploy",f:"happy",t:"ไว้หลังนัดชิง… พี่จะตอบ"}]}]}]}
);

// ---------- v1.22 personal ending: the person closest to you gets the last word of the season ----------
const PERSONAL_END={
 kati:[{n:"nar",t:"คืนสุดท้ายของปี กะทิพาคุณขึ้นไปบนหลังคาค่าย มองเห็นไฟเมืองเชียงใหม่ทั้งเมือง"},{n:"kati",f:"happy",l:"casual",t:"ปีที่แล้วตอนนี้ หนูนั่งตรงนี้คนเดียว คิดว่าค่ายจะต้องปิด"},{n:"kati",f:"flustered",l:"casual",t:"ปีนี้มีคุณนั่งข้าง ๆ… หนูว่าปีนี้ไม่เหงาแล้วค่ะ"}],
 mali:[{n:"nar",t:"มะลิลากคุณไปตลาดนัดคืนสุดท้ายของปี ยืนอยู่หน้าร้านขนมครกร้านเล็ก ๆ"},{n:"mali",f:"happy",l:"casual",t:"วันหนึ่งมะลิจะเปิดร้านแบบนี้ ชื่อร้าน 'ขนมครกแชมป์' ฮิ ๆ"},{n:"mali",f:"flustered",l:"casual",t:"คุณต้องเป็นลูกค้าคนแรกนะคะ… ไม่สิ เป็นหุ้นส่วนเลยดีกว่า~"}],
 rin:[{n:"nar",t:"รินยื่นแฟ้มหนาให้คุณ หน้าปกเขียนว่า 'แผนสามปี ค่ายศิริชัย'"},{n:"rin",f:"happy",l:"casual",t:"ฉันวางแผนไว้ถึงปีที่สาม ทุกหน้ามีชื่อคุณอยู่ค่ะ"},{n:"rin",f:"flustered",l:"casual",t:"…ไม่ใช่แค่เพราะคุณเป็นผู้จัดการนะคะ ตัวแปรนี้ฉันยังหาคำอธิบายไม่ได้"}],
 ploy:[{n:"nar",t:"หลังนัดชิง พลอยรออยู่ที่ลานจอดรถ ผ้าพันมือยังไม่ได้แกะ"},{n:"ploy",f:"happy",l:"casual",t:"ปีนี้พี่ได้เรียนรู้ว่าการชกให้สนุกเป็นยังไง เพราะค่ายคุณ"},{n:"ploy",f:"flustered",l:"casual",t:"ปีหน้าเราจะเจอกันอีก จะในฐานะคู่แข่ง… หรืออะไรอย่างอื่น ก็แล้วแต่คุณ"}],
 fah:[{n:"nar",t:"ฟ้าโผล่มาพร้อมมอเตอร์ไซค์คันเก่า 'ขึ้นมา ยายรอกินข้าวอยู่'"},{n:"fah",f:"flustered",l:"casual",t:"ยายบอกว่าคืนสิ้นปีต้องกินข้าวกับคนสำคัญ ฟ้าเลย… เอ่อ… ยายบังคับ!"},{n:"fah",f:"flustered",l:"casual",t:"…ปีหน้าก็มากินอีกนะ ไม่ได้ขอร้องนะ แค่บอก"}]};
function personalEnding(G){if(G.harem&&!hmOut(G).length)return [];let id=romFirst(G);if(!id){const c=["kati","mali","rin","ploy","fah"].filter(k=>G.F[k]&&G.F[k].met&&(G.F[k].bond||0)>=40).sort((a,b)=>G.F[b].bond-G.F[a].bond);id=c[0];}
  if(!romFirst(G)){const sw=["kati","mali","rin","ploy","fah",...XFR].filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&G.F[k].met&&PACT_END[k]).sort((a,b)=>G.F[b].bond-G.F[a].bond);if(sw.length)id=sw[0];} /* v1.91.475: no lover → the truest friend closes the year (champions, Baiyok and Pailin too — Man, 15 Dec) */
  const base=id&&PERSONAL_END[id]?PERSONAL_END[id]:[];if(romOf(G,id)&&LOVER_END[id])return [...base,...LOVER_END[id]];
  if(isPact(G,id)&&PACT_END[id])return [...base,...PACT_END[id]];
  const pr=G.promise?Object.keys(G.promise).find(k=>PROMISE_END[k]):null;return [...base,...(pr&&pr!==id?[]:pr?PROMISE_END[pr]:[])];}

// v1.41: they remember what you said — callbacks to earlier choices
EVENTS.push(
 {id:"mem_kati_bike",look:"casual",when:G=>G.week>=20&&HAS(G,"kati_bike",12)&&inCamp(G,"kati"),bg:"camp",steps:[
  {n:"nar",t:"หลังซ้อมเย็น กะทิเข็นจักรยานสนิมเขรอะออกมาจากหลังโรงเก็บของ ยางใหม่สองเส้นยังมีป้ายราคาติดอยู่"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}จำได้ไหมคะ ที่ดูรูปเก่ากันแล้วถามว่าวันนั้นใครปั่นชนะ หนูเลยไปเปลี่ยนยางมา… แข่งใหม่ค่ะ รอบนี้ห้ามตกคูน้ำ!`},
  {choice:[{t:"(ยอมให้ชนะแบบเนียน ๆ)",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"pout",l:"casual",t:"ออมมือใช่ไหมคะ! หนูเห็นนะ! …แต่ก็ชนะอยู่ดี เย้!"}]},
   {t:"(ปั่นสุดแรง ไม่ยอมแพ้)",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",5);},then:[{n:"nar",t:"โค้งสุดท้ายหน้าวัด จักรยานทั้งสองคันลื่นลงคูน้ำพร้อมกันเหมือนเมื่อสิบห้าปีก่อน"},{n:"kati",f:"happy",l:"casual",t:"ฮ่า ๆ ๆ เสมออีกแล้ว! ย่าไม่อยู่ตีก้นแล้วด้วย…"}]}]}]},
 {id:"mem_mali_promise",look:"train",when:G=>G.week>=30&&HAS(G,"mali_promise")&&inCamp(G,"mali")&&(G.F.mali.rec.w||0)>=4,bg:"gym",steps:[
  {n:"mali",f:"flustered",l:"train",t:G=>`${CALL(G,"mali")}คะ… วันที่เจอกันที่งานวัด ${CALL(G,"mali")}บอกว่าค่ายเล็ก แต่จะให้หนูได้ชกจริงจัง`},
  {n:"mali",f:"happy",l:"train",t:"ตอนนี้หนูชนะมาหลายไฟต์แล้ว แม่โทรมาถามทุกอาทิตย์เลยว่าลูกชกเมื่อไหร่ …ขอบคุณที่ทำตามที่พูดนะคะ"},
  {fx:G=>{add(G,"mali","trust",5);add(G,"mali","bond",3);}},{n:"nar",t:"(มะลิจำคำสัญญาวันนั้นได้ · ความเชื่อใจเพิ่มขึ้น)"}]},
 {id:"mem_rin_repay",look:"casual",when:G=>HAS(G,"rin_glasses",8)&&inCamp(G,"rin"),bg:"camp",steps:[
  {n:"nar",t:"เช้าวันจันทร์ มีซองสีขาวเหน็บไว้ใต้แก้วกาแฟบนโต๊ะ ลายมือเรียบร้อยเป๊ะ"},
  {n:"rin",f:"flustered",l:"casual",t:"ค่าแว่นค่ะ ครบ ฿1,500 ฉันบอกแล้วว่าจะคืน …ห้ามปฏิเสธนะคะ ฉันคำนวณไว้แล้วว่าคุณจะพยายามไม่รับ"},
  {choice:[{t:"(รับไว้)",fx:G=>{G.cash+=1500;add(G,"rin","trust",4);},then:[{n:"rin",f:"happy",l:"casual",t:"ดีค่ะ ตรงตามแผน"}]},
   {t:"เก็บไว้ซื้อเทปวิเคราะห์เถอะ",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"…นี่ไม่อยู่ในแผนเลยค่ะ ฉันต้องคำนวณใหม่หมด"}]}]}]},
 {id:"mem_rin_memory",look:"train",when:G=>HAS(G,"rin_memory",10)&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"rin",f:"happy",l:"train",t:G=>`${CALL(G,"rin")}เคยบอกว่าฉันชกด้วยความจำ ตอนนี้ฉันจำได้หมดเลยค่ะ ทุกไฟต์ของค่ายเรา ใครออกหมัดอะไรยกไหน`},
  {n:"rin",f:"flustered",l:"train",t:"…รวมถึงคำที่คุณพูดวันนั้นด้วย"},
  {fx:G=>{add(G,"rin","bond",3);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);}},{n:"nar",t:"(รินยังจำคำพูดวันนั้นได้ · การอ่านเกมดีขึ้นอีกนิด)"}]},
 {id:"mem_kati_promise",look:"casual",when:G=>G.week>=44&&HAS(G,"kati_promise")&&inCamp(G,"kati"),bg:"night",steps:[
  {n:"nar",t:"คืนก่อนรอบสำคัญ กะทินั่งพันเทปมือช้า ๆ อยู่หน้าค่าย"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`${CALL(G,"kati")}คะ จำได้ไหม อาทิตย์ที่สองที่มาที่นี่ บอกหนูว่าจะไม่ทำให้หนูเสียใจ`},
  {n:"kati",f:"happy",l:"casual",t:"หนูบอกแล้วว่าจะจำคำนี้ไว้ …ไม่ว่าพรุ่งนี้จะแพ้หรือชนะ คุณไม่ได้คืนคำเลยสักครั้งค่ะ"},
  {fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);}},{n:"nar",t:"(กะทิจำคำสัญญาวันแรกได้ · ความเชื่อใจเพิ่มขึ้น)"}]});

// v1.44: Rin shows up before she joins (as the Tiger camp's quiet analyst), Mali gets a proper first day
EVENTS.push(
 {id:"rin_corner",look:"casual",when:G=>G.week>=7&&G.F.rin.camp!=="player",bg:"ring",steps:[
  {n:"nar",t:"เวทีมวยตำบล ระหว่างพักยกของไฟต์ค่ายพยัคฆ์ทอง ผู้หญิงใส่แว่นที่มุมแดงไม่ได้เชียร์ใคร เธอจดตัวเลขลงสมุดไม่หยุด"},
  {n:"ploy",f:"angry",l:"fight",t:"ริน! อย่าเอาแต่จด บอกมาว่าต้องทำยังไง!"},
  {n:"rin",f:"flustered",l:"casual",t:"…เตะซ้ายเธอช้าลงสิบเปอร์เซ็นต์หลังยกสามค่ะ ฉันบอกไปตั้งแต่เดือนก่อนแล้ว"},
  {n:"nar",t:"หลังไฟต์ เธอเดินผ่านกะทิที่ยืนดูอยู่ข้างเวที แล้วหยุดอยู่ครึ่งก้าว"},
  {n:"rin",f:"happy",l:"casual",t:"ค่ายศิริชัยใช่ไหมคะ ไฟต์ที่แล้วคุณยกการ์ดสูงเกินตอนถอย สามครั้งโดนเตะชายโครงเพราะแบบนั้น"},
  {n:"kati",f:"surprised",l:"train",t:"นับด้วยเหรอคะ"},
  {choice:[{t:"ขอบคุณนะ เธอดูละเอียดมาก",fx:G=>{add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ที่ค่ายฉันไม่มีใครพูดแบบนั้นเลยค่ะ"}]},
   {t:"ทำไมบอกค่ายคู่แข่งล่ะ",fx:G=>{add(G,"rin","trust",3);add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"ข้อมูลไม่มีฝ่ายค่ะ มีแต่คนที่ใช้กับคนที่ไม่ใช้"}]}]},
  {n:"nar",t:"เธอเดินกลับไปที่มุมพยัคฆ์ทองโดยไม่หันมาอีก"}]},
 {id:"rin_note",look:"casual",when:G=>G.week>=11&&G.seen.rin_corner&&G.F.rin.camp!=="player"&&G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week>G.week),bg:"camp",steps:[
  {n:"nar",t:"เช้าวันจันทร์ มีกระดาษพับสามทบเสียบอยู่ที่ตู้จดหมาย ไม่มีชื่อผู้ส่ง ลายมือเล็กเป๊ะเหมือนพิมพ์"},
  {inject:G=>{const b=G.bookings.filter(b=>G.F[b.a].camp==="player"&&b.week>G.week).sort((x,y)=>x.week-y.week)[0];G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=absWeek(G);const op=G.F[b.b];
   return [{n:"nar",t:`"${op.name} · ${(FSTYLE[fightStyle(op)]||"")} · ถนัดออกอาวุธช่วงต้นยก ยกท้าย ๆ ช้าลงชัดเจน" ตัวเลขยาวเหยียดเต็มหน้ากระดาษ`},{n:"coach",t:"ใครเขียนวะเนี่ย… ละเอียดกว่าที่ครูดูเทปเองอีก"},{n:"nar",t:"(ได้ข้อมูลคู่ชกไฟต์ถัดไปฟรี)"}];}},
  {fx:G=>{add(G,"rin","bond",3);}}]},
 {id:"mali_day1",look:"casual",when:G=>inCamp(G,"mali")&&G.week>=5&&!G.demo,bg:"camp",steps:[ /* v1.91.620: in the demo she has been here all along */
  {n:"nar",t:"มะลิมาถึงค่ายพร้อมกระเป๋าเป้ใบใหญ่กว่าตัว กระถางต้นมะลิหนึ่งกระถาง และถุงข้าวเหนียวจากบ้าน"},
  {n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}คะ! หนูมาแล้วค่ะ! แม่ฝากข้าวเหนียวมาให้ทั้งค่าย บอกว่าถ้าลูกสาวดื้อ ตีได้เลย!`},
  {n:"kati",f:"happy",l:"casual",t:"ห้องนอนอยู่ข้างห้องหนูนะ มีหน้าต่างรับแดดเช้า ต้นมะลิน่าจะชอบ"},
  {n:"nar",t:"ระหว่างช่วยยกของเข้าครัว มะลิเหลือบเห็นบิลค่าผักที่แปะอยู่หน้าตู้เย็น"},
  {n:"mali",f:"surprised",l:"casual",t:"ร้านผักคิดเกินมาสามสิบเจ็ดบาทค่ะ! …ขอโทษค่ะ มันติดตาตั้งแต่ขายมาลัย"},
  {n:"mali",f:"flustered",l:"casual",t:"…นี่เป็นครั้งแรกเลยค่ะ ที่หนูมีห้องเป็นของตัวเอง"},
  {choice:[{t:"ยินดีต้อนรับกลับบ้านนะ",fx:G=>{add(G,"mali","bond",5);add(G,"mali","trust",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"…กลับบ้าน… หนูจะจำคำนี้ไว้นะคะ"}]},
   {t:"พรุ่งนี้ตีห้า ซ้อมวันแรกนะ",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",6);},then:[{n:"mali",f:"happy",l:"casual",t:"ตีห้า! หนูจะตื่นตีสี่เลยค่ะ!"}]}]}]});

// v1.45: mid-season stakes — Golden Tiger tries to poach one of your girls; trust decides
const POACH_WHY={mali:"เถ้าแก่บอกว่าจะให้เงินเดือนสองเท่า… หนูจะส่งเงินให้แม่ได้เยอะขึ้นมาก",rin:"เถ้าแก่บอกว่าคราวนี้จะฟังข้อมูลของฉัน ให้ห้องวิเคราะห์เป็นของตัวเอง… ซึ่งที่นั่นไม่เคยมี"};
const POACH_L={mali:{wait:"หนูยังไม่ได้ตอบเขา… อยากคุยกับคุณก่อน",pay:"…ขอบคุณค่ะ หนูไม่ได้อยากไปหรอก แค่อยากรู้ว่าที่นี่ยังอยากให้หนูอยู่",ok:"…คุณไม่ห้ามหนูเลยนะ ทั้งที่ห้ามได้ หนูอยู่ที่นี่ค่ะ ไม่ต้องคิดแล้ว",think:"…ขอเวลาคิดสองสัปดาห์นะคะ",stay:"ตัดสินใจแล้วค่ะ หนูอยู่ค่ายศิริชัย …ไม่ต้องถามเหตุผลนะคะ",stay2:"หนูอยู่ที่นี่ค่ะ …แค่ยังรู้สึกแปลก ๆ ที่เกือบไป ขอเวลาหน่อยนะคะ"},
 rin:{wait:"ฉันยังไม่ได้ตอบเขาค่ะ… อยากคุยกับคุณก่อน",pay:"…ขอบคุณค่ะ ฉันไม่ได้ต้องการเงินหรอก แค่อยากรู้ว่าค่ายนี้ยังเห็นค่าข้อมูลของฉัน",ok:"…คุณไม่ห้ามฉันเลย ทั้งที่ห้ามได้ ตัวแปรนี้ฉันไม่ได้ใส่ไว้ในการคำนวณค่ะ ฉันอยู่ที่นี่",think:"…ขอเวลาวิเคราะห์สองสัปดาห์นะคะ",stay:"ตัดสินใจแล้วค่ะ ฉันอยู่ค่ายศิริชัย …ตัวเลขไม่ได้เข้าข้างที่นี่หรอกนะคะ แต่บางเรื่องก็ไม่ต้องคำนวณ",stay2:"ฉันอยู่ที่นี่ค่ะ …แต่ยังจัดความคิดตัวเองไม่ลงตัว ขอเวลาอีกนิดนะคะ"}};
const POACH_REFUSE={mali:"ขอบคุณค่ะเถ้าแก่ แต่บ้านหนูอยู่ที่นี่แล้ว ต้นมะลิของหนูก็ปลูกอยู่หน้าห้องที่นี่ ย้ายไม่ได้หรอกค่ะ",rin:"ข้อเสนอสูงกว่าที่นี่สามสิบแปดเปอร์เซ็นต์ค่ะ แต่ตัวแปรที่ค่ายคุณไม่เคยมี คือคนที่ฟังข้อมูลของฉัน …ขอบคุณที่สนใจนะคะ"};
const POACH_AFTER={mali:"…หนูไม่ได้ถามใครก่อนเลยนะคะ ตอบไปเลย หนูทำถูกใช่ไหม",rin:"ฉันไม่ได้ลังเลเลยค่ะ ไม่ต้องคำนวณด้วยซ้ำ …แปลกดีนะคะ"};
const POACH_THX={mali:"ไม่ต้องขอบคุณหรอกค่ะ คนในบ้านเดียวกันเขาไม่ทิ้งกันอยู่แล้ว!",rin:"ไม่ต้องขอบคุณค่ะ ข้อมูลชี้ชัดว่าที่นี่ดีที่สุดสำหรับฉัน …และสำหรับคนที่ฉันอยากอยู่ด้วย"};
const POACH_RAISE={mali:"ห-หนูไม่ได้ทำเพื่อเงินนะคะ! …แต่แม่ต้องดีใจมากแน่ ๆ ขอบคุณค่ะ",rin:"ไม่จำเป็นเลยค่ะ …แต่ฉันจะบันทึกไว้ว่าค่ายนี้ตอบแทนความซื่อสัตย์"};
const poachTarget=G=>["mali","rin"].filter(id=>inCamp(G,id)).sort((a,b)=>G.F[a].trust-G.F[b].trust)[0];
EVENTS.push(
 {id:"poach",pri:1,look:"casual",when:G=>G.week>=24&&G.week<=34&&!!poachTarget(G),bg:"camp",steps:[
  // v1.57: the girls are loyal — the offer comes, and she turns it down on her own
  {inject:G=>{const id=poachTarget(G),f=G.F[id];return [
   {n:"nar",show:[{id:"npc:tiger_boss"}],t:`บ่ายวันเสาร์ เถ้าแก่ค่ายพยัคฆ์ทองมาจอดรถหรูดักรอหน้าค่าย ยื่นซองสีทองตราเสือให้${f.name}ต่อหน้าทุกคน`},
   {n:"nar",t:`${f.name}เปิดอ่านแค่บรรทัดเดียว แล้วฉีกซองครึ่งหนึ่ง ยื่นคืนให้เถ้าแก่ด้วยสองมือ`},
   {n:id,f:"happy",l:"casual",t:POACH_REFUSE[id]},
   {n:"npc",who:"เถ้าแก่พยัคฆ์ทอง",t:"…ค่ายศิริชัยนี่เลี้ยงคนยังไงนะ"},
   {n:id,f:"flustered",l:"casual",t:POACH_AFTER[id]},
   {choice:[{t:"ขอบคุณที่เลือกค่ายนี้นะ (ความเชื่อใจ +)",fx:G2=>{add(G2,id,"trust",8);add(G2,id,"bond",4);},then:[{n:id,f:"happy",l:"casual",t:POACH_THX[id]}]},
    {t:"ขึ้นค่าจ้างเป็นรางวัลความซื่อสัตย์ (ค่าจ้าง +฿600/สัปดาห์)",fx:G2=>{f.wage+=600;add(G2,id,"bond",6);add(G2,id,"trust",4);},then:[{n:id,f:"flustered",l:"casual",t:POACH_RAISE[id]}]}]}];}}]},
 {id:"poach_end",look:"casual",when:G=>false,bg:"camp",steps:[{n:"nar",t:""}]}
);

// ===== v1.49: the year loop — calendar, birthdays and festivals that come back every year =====
const CAL_START=[4,25]; // week 1 starts 25 May
const TH_MON=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
function weekDate(w){const d=new Date(2026,CAL_START[0],CAL_START[1]+(Math.max(1,w)-1)*7);return {d:d.getDate(),m:d.getMonth()};}
const weekDateLabel=w=>{const x=weekDate(w);return `${x.d} ${TH_MON[x.m]}`;};
function dateWeek(d,m){const a=new Date(2026,CAL_START[0],CAL_START[1]);let b=new Date(2026,m,d);if(b<a)b=new Date(2027,m,d);return Math.floor((b-a)/864e5/7)+1;}
const BDAY_DM={kati:[13,3],mali:[2,4],rin:[9,8],ploy:[1,0],fah:[31,9]}; // matches PROFILES bday
function bdayWeek(id){const x=BDAY_DM[id];return x?dateWeek(x[0],x[1]):0;}
const yr=G=>G.season||1;
const annualWhen=(w,extra)=>G=>G.week>=w&&G.week<=w+1&&(!extra||extra(G));
const BDAY_CAMP={
 kati:{bg:"gym",y1:[{n:"nar",t:"วันสงกรานต์ ตรงกับวันเกิดกะทิพอดี เด็ก ๆ จากคลาสวิ่งมาสาดน้ำใส่เธอตั้งแต่เช้า"},{n:"kati",f:"happy",l:"casual",t:"ตอนเด็ก ๆ แม่จะรดน้ำให้หนูก่อนใคร แล้วบอกว่า ‘เกิดวันปีใหม่ไทย ชีวิตต้องเริ่มใหม่ได้เสมอ’"},{n:"kati",f:"flustered",l:"casual",t:"หนูยังได้ยินเสียงแม่พูดประโยคนั้นทุกปีเลยค่ะ… แล้วปีนี้ก็มีทุกคน มีค่ายที่ยังไม่ปิด"}],
   y2:[{n:"nar",t:G=>`สงกรานต์อีกปี วันเกิดกะทิครบ ${21+yr(G)-1} ปี ค่ายศิริชัยเปียกทั้งค่าย`},{n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}คะ! ปีนี้หนูขอเป็นคนรดน้ำดำหัวคุณบ้าง ปีที่แล้วคุณดูแลค่ายมาทั้งปี`}]},
 mali:{bg:"camp",y1:[{n:"nar",t:"เย็นวันเสาร์ แม่ของมะลิโทรวิดีโอคอลมา มีญาติยืนเบียดกันอยู่หน้ากล้องสิบกว่าคน ร้องเพลงวันเกิดเพี้ยนกันคนละคีย์"},{n:"mali",f:"flustered",l:"casual",t:"หนูไม่ได้บอกใครที่นี่เลยนะคะว่าวันนี้วันเกิด… กลัวทุกคนต้องลำบาก"},{n:"kati",f:"happy",l:"casual",t:"ช้าไปแล้วจ้ะ เค้กกล้วยหอมซื้อมาตั้งแต่บ่าย!"}],
   y2:[{n:"nar",t:"วันเกิดมะลิอีกปี ปีนี้แม่ของเธอส่งข้าวต้มมัดมาให้ทั้งค่ายสองลัง"},{n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}คะ ปีนี้หนูบอกทุกคนเองเลยว่าวันเกิด! …เพราะที่นี่เป็นบ้านแล้วนี่คะ`}]},
 rin:{bg:"camp",y1:[{n:"nar",t:"รินนั่งกรอกตารางสถิติอยู่คนเดียว เหมือนวันธรรมดาทุกวัน"},{n:"kati",f:"surprised",l:"casual",t:"(กระซิบ) วันนี้วันเกิดพี่รินนะคะ หนูเห็นในใบสมัคร แต่พี่เขาไม่พูดอะไรเลย"},{n:"rin",f:"flustered",l:"casual",t:"…วันเกิดเป็นแค่วันที่หนึ่งในสามร้อยหกสิบห้าวันค่ะ ไม่มีนัยสำคัญทางสถิติ"}],
   y2:[{n:"nar",t:"วันเกิดรินอีกปี ปีนี้เธอเป็นคนวางเค้กไว้บนโต๊ะเอง พร้อมป้ายเขียนว่า ‘ห้ามทำเป็นไม่รู้’"},{n:"rin",f:"flustered",l:"casual",t:"…ปีที่แล้วพวกคุณทำให้ข้อมูลฉันเปลี่ยนค่ะ วันเกิดมีนัยสำคัญขึ้นมาแล้ว"}]},
 /* v1.91.563: once they live with us their birthdays had vanished — only the message to a rival existed */
 ploy:{bg:"kitchen",y1:[{n:"nar",t:"วันที่ 1 มกราคม ทุกคนในค่ายยังเก็บจานคืนข้ามปีกันอยู่ บนโต๊ะมีเค้กก้อนเล็กที่ไม่ได้เขียนว่าสวัสดีปีใหม่"},{n:"ploy",f:"surprised",l:"casual",t:"…เค้กนี้เขียนว่า ‘พลอย’ เหรอ ปกติวันนี้ทุกคนฉลองปีใหม่กันหมด แทบไม่มีใครนึกออกเลยนะ"},{n:"kati",f:"happy",l:"casual",t:"หนูจดไว้ตั้งแต่วันที่พี่ย้ายเข้ามาค่ะ! ปีใหม่เป็นของทุกคน แต่เค้กก้อนนี้ของพี่คนเดียว"}],
   y2:[{n:"nar",t:"วันปีใหม่อีกปี บนโต๊ะมีเค้กสองก้อน ก้อนใหญ่เขียนว่าปีใหม่ ก้อนเล็กเขียนว่าพลอย …พลอยนั่งรออยู่ตรงนั้นตั้งแต่ยังไม่มีใครตื่น"},{n:"ploy",f:"flustered",l:"casual",t:"…พี่ไม่ได้มารอเค้กนะ พี่ตื่นเช้าเป็นปกติ"}]},
 fah:{bg:"camp_night",y1:[{n:"nar",t:"คืนวันที่ 31 ตุลาคม ฟ้าแต่งเป็นแม่มดผมสีเงินแจกลูกอมเด็กคลาสวันเสาร์อยู่หน้าค่าย บนหมวกมีกระดาษแปะไว้ว่า ‘วันนี้วันเกิด ห้ามลืม’"},{n:"fah",f:"happy",l:"casual",t:"ตอนเด็กทุกคนไปปาร์ตี้ฮาโลวีนกันหมด ไม่มีใครมาวันเกิดฟ้าเลย ปีนี้ฟ้าเลยแปะป้ายไว้ก่อน!"},{n:"nar",t:"ยายของฟ้าเดินเข้าประตูค่ายมาพร้อมถาดไส้กรอกย่าง ปักเทียนไว้หนึ่งเล่ม ทั้งค่ายเดินถือไฟฉายตามหลังมาเป็นแถว"},{n:"fah",f:"flustered",l:"casual",t:"ยาย!? …ใครไปรับยายมา …อย่ามองนะ! ควันไส้กรอกเข้าตาเฉย ๆ!"}],
   y2:[{n:"nar",t:"ฮาโลวีนอีกปี ทั้งค่ายแต่งผีกันหมด ครูแดงโดนจับใส่หูแมวตั้งแต่บ่าย แต่ฟ้าเดินออกมาในเสื้อยืดธรรมดา"},{n:"fah",f:"flustered",l:"casual",t:"…ก็ปีนี้ไม่ต้องแต่งผีไปงานใครแล้วนี่ ปาร์ตี้มันอยู่ที่บ้านฟ้าเอง"}]}};
const BDAY_GIFT_LINE={kati:["ของปีที่แล้วหนูยังใช้ทุกวันเลยนะคะ","ปาร์ตี้ปีก่อนสนุกมาก ปีนี้หนูขอเป่าเค้กนานกว่าเดิม!","คำอวยพรปีที่แล้ว หนูจำได้ทุกคำเลยค่ะ"],
 mali:["ของขวัญปีที่แล้ว หนูวางไว้ข้างต้นมะลิทุกวันเลยค่ะ","ปีก่อนทุกคนร้องเพลงดังจนหมาข้างบ้านหอน หนูยังขำอยู่เลย","ปีที่แล้วคุณอวยพรสั้นมาก แต่หนูจดไว้ในสมุดนะคะ"],
 rin:["ของปีที่แล้ว ฉันใช้ทุกวันค่ะ อัตราการใช้งาน 100%","ปาร์ตี้ปีที่แล้วเสียงดังเกินค่ามาตรฐาน …แต่ฉันชอบ","คำอวยพรปีที่แล้ว ฉันบันทึกไว้ในไฟล์ ‘สำคัญ’ ค่ะ"],
 ploy:["ของปีที่แล้วยังอยู่ในกระเป๋านวมพี่ ไม่ได้เอาออกเลย","ปีที่แล้วเสียงดังจนพี่นึกว่าจุดพลุรอบสอง …ปีนี้ดังกว่านั้นก็ได้นะ","คำที่อวยพรปีที่แล้ว พี่เอาไปคั่นหนังสือไว้ …เล่มไหนไม่บอก"],
 fah:["ของปีที่แล้วฟ้าเก็บไว้ในกล่องพิเศษ …กล่องเริ่มเหงาแล้วนะ บอกไว้เฉย ๆ","ปีที่แล้วร้องเพลงกันดังจนป้าข้างบ้านมาขอลูกอม ปีนี้ต้องดังกว่าเดิม!","คำอวยพรปีที่แล้ว ฟ้าไม่ได้ตั้งใจจำนะ! มันติดหัวเอง!"]};
const BDAY_RE={ploy:["…เลือกเองเหรอ พี่ดูออกนะ ไม่มีใครเลือกอะไรให้พี่แบบนี้มานานแล้ว","…ขอบใจนะ ปีนี้มีคนพูดว่าสุขสันต์วันเกิด ก่อนสวัสดีปีใหม่ด้วย"],
 fah:["เลือกเองจริงดิ!? …ฟ้าไม่ได้ดีใจขนาดนั้นนะ! แค่จะวางไว้ข้างหมอนเฉย ๆ!","…พูดอีกรอบได้ไหม เมื่อกี้ฟังไม่ทัน ฟังไม่ทันจริง ๆ นะ!"]};
const bdayChoice=id=>({choice:[
  {t:"ของขวัญที่ตั้งใจเลือกให้ (฿800)",fx:G=>{G.cash-=800;add(G,id,"bond",8);add(G,id,"trust",2);(G.bday=G.bday||{})[id]={y:yr(G),c:0};},then:[{n:id,f:"flustered",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][0]:"…นี่เลือกเองเหรอคะ ตรงใจมากเลย"}]},
  {t:"จัดปาร์ตี้ทั้งค่าย (฿2,000 · ทุกคนกำลังใจ +6)",fx:G=>{G.cash-=2000;add(G,id,"bond",5);R_ALL(G,f=>{f.morale=Math.min(100,f.morale+6);});(G.bday=G.bday||{})[id]={y:yr(G),c:1};},then:[{n:"nar",t:"คืนนั้นค่ายศิริชัยเปิดไฟสว่างจนดึก เสียงร้องเพลงวันเกิดดังไปถึงตลาด"}]},
  {t:"อวยพรจากใจ",fx:G=>{add(G,id,"bond",3);(G.bday=G.bday||{})[id]={y:yr(G),c:2};},then:[{n:id,f:"happy",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][1]:"ขอบคุณค่ะ …แค่นี้ก็พอแล้วจริง ๆ"}]}]});
for(const id of Object.keys(BDAY_CAMP)){const B=BDAY_CAMP[id];
  const rv=id==="ploy"||id==="fah";/* they also have the message to a rival (bday_ploy / bday_fah), so the scene in camp needs its own name */
  EVENTS.push({id:"bday_"+id+(rv?"_in":""),annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&inCamp(G,id)&&!isAway(G,id)&&!(rv&&(G.seenY||{})["bday_"+id]===yr(G));},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id];const lines=last&&last.y<yr(G)?B.y2.concat([{n:id,f:"happy",l:"casual",t:BDAY_GIFT_LINE[id][last.c]}]):B.y1;return lines.concat([bdayChoice(id)]);}}]});}
// rivals: a short message on their birthday
const BDAY_RIVAL={ploy:{t:"วันที่ 1 มกราคม ทุกคนฉลองปีใหม่ ไม่มีใครจำได้ว่าเป็นวันเกิดพลอยด้วย",reply:["…รู้ได้ไงคะ ไม่มีใครเคยจำได้เลย เพราะทุกคนยุ่งกับปีใหม่ …ขอบคุณ","เค้ก? ส่งมาที่ค่ายพยัคฆ์ทองเนี่ยนะ …เดี๋ยวพวกรุ่นน้องแย่งหมด แต่ ขอบคุณค่ะ"]},
 fah:{t:"31 ตุลาคม คืนฮาโลวีน วันเกิดฟ้า สตอรี่ของเธอเต็มไปด้วยรูปตัวเองแต่งเป็นแวมไพร์",reply:["อะไรนะ! ผู้จัดการค่ายศัตรูส่งข้อความวันเกิดมา!? …ไม่ได้ดีใจหรอกนะ! แค่… แคปเก็บไว้เฉย ๆ","เค้กฟักทอง! ฟ้าจะกินคนเดียวหมดเลย! …ไม่ได้ซึ้งนะ ไม่ได้ซึ้งเลยสักนิด"]}};
for(const id of Object.keys(BDAY_RIVAL)){const B=BDAY_RIVAL[id];
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:"night",when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&G.F[id]&&G.F[id].met&&!inCamp(G,id);},steps:[
    {n:"nar",t:B.t},
    {choice:[{t:"ส่งข้อความอวยพร",fx:G=>{add(G,id,"bond",3);},then:[{n:id,f:"flustered",l:"casual",t:B.reply[0]}]},
      {t:"ส่งเค้กไปให้ (฿600)",fx:G=>{G.cash-=600;add(G,id,"bond",6);},then:[{n:id,f:"happy",l:"casual",t:B.reply[1]}]},
      {t:"(ไม่ส่งอะไร)",fx:G=>{}}]}]});}
// v1.60: longer festival nights — every girl in camp gets a moment, pets join in, each festival ends on a quiet beat
const FIN=(G,id)=>inCamp(G,id);
const petOf=(G,k)=>(G.pets||[]).find(p=>p.k===k);
const festTop=G=>roster(G).filter(f=>f.canon).slice().sort((x,y)=>(y.bond||0)-(x.bond||0))[0]||roster(G)[0];
EVENTS.push(
 {id:"fest_newyear",annual:true,pri:1,look:"casual",bg:"market",when:annualWhen(32,G=>roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:y===1?"31 ธันวาคม บ่ายแก่ ๆ ตลาดวโรรสคนแน่นไปทั้งซอย ทั้งค่ายแห่กันมาซื้อของไปฉลองคืนข้ามปี":`31 ธันวาคมอีกครั้ง ตลาดวโรรสคนแน่นเหมือนเดิม แต่ปีนี้คนจากค่ายศิริชัยมาเป็นขบวน ปีที่ ${y} แล้วที่มาซื้อของด้วยกัน`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"ไส้อั่ว แคบหมู น้ำพริกหนุ่ม… ชุดนี้หนูเอาไปถวายพระให้พ่อทุกปีค่ะ ของโปรดพ่อทั้งนั้นเลย"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"ผู้จัดการขา ลูกโป่งรูปไก่อันนี้! เอาไปผูกหน้าค่ายนะคะ ไม่แพงเลย แค่ยี่สิบบาทเองค่ะ~"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"…ฉันจดรายการมาแล้ว สิบสองอย่าง ตอนนี้รถเข็นมียี่สิบเจ็ดอย่าง ใครใส่ลูกโป่งไก่ลงมา"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"พลุ! ต้องมีพลุ! ฟ้าซื้อมาแค่… สามถุงเอง ไม่ได้เยอะนะ!"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"ฟ้า เอาคืนไปสองถุง …พี่จะถือถุงที่เหลือเอง ปลอดภัยกว่า"});
   S.push({n:"nar",bg:"camp_night",t:"ค่ำนั้นลานค่ายกลายเป็นงานเลี้ยง หม้อจิ้มจุ่มตั้งกลางลาน ครูแดงยกเก้าอี้ตัวเก่าของปู่ชัยมาตั้งไว้หัวโต๊ะ ไม่มีใครนั่ง"});
   S.push({n:"coach",t:"เก้าอี้ตัวนี้ปู่แกนั่งทุกคืนข้ามปี …วางไว้ตรงนี้แหละ ให้แกได้ฉลองด้วย"});
   const dog=petOf(G,"dog"),cat=petOf(G,"cat"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name}นั่งเฝ้าหม้อจิ้มจุ่มไม่ห่างแม้แต่ก้าวเดียว หางกวาดฝุ่นจนลานสะอาดไปครึ่งหนึ่ง`});
   if(cat)S.push({n:"nar",t:`${cat.name}ขโมยลูกชิ้นไปหนึ่งลูกต่อหน้าทุกคน แล้วนั่งกินบนเก้าอี้ของปู่ชัยหน้าตาเฉย`});
   if(roo)S.push({n:"nar",t:`${roo.name}ขันตอนสามทุ่ม เหมือนจะบอกว่าปีใหม่มาแล้ว ทั้งที่ยังเหลืออีกสามชั่วโมง`});
   S.push({n:"nar",t:"สี่ทุ่มกว่า ทุกคนนั่งล้อมวงเล่าเรื่องปีที่ผ่านมา ใครบางคนเสนอว่าให้บอกสิ่งที่อยากทำในปีหน้าคนละหนึ่งอย่าง"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"flustered",l:"casual",t:y===1?"หนูอยากได้เข็มขัดแชมป์จังหวัดมาวางไว้หน้ารูปปู่ค่ะ …แล้วก็อยากให้ค่ายมีคนมากกว่านี้":"หนูอยากชกให้ไกลกว่าปีที่แล้วค่ะ …แล้วก็อยากให้ทุกคนยังอยู่ตรงนี้ครบเหมือนเดิม"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"หนูอยากพาแม่มาดูหนูชกสักครั้งค่ะ! แม่ยังไม่เคยเห็นเลย ว่าหนูเตะสูงได้ขนาดไหนแล้ว"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"flustered",l:"casual",t:"ฉันอยากลดอัตราที่ทุกคนการ์ดตกตอนยกสามลงยี่สิบเปอร์เซ็นต์ …แล้วก็ อยากไปทะเลสักครั้ง ข้อหลังไม่ต้องจดนะ"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"ฟ้าอยากชกแบบฟ้าให้ทั้งประเทศเห็น! แล้วก็… อยากกินข้าวซอยร้านเดิมกับทุกคนทุกอาทิตย์"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"sad",l:"casual",t:"พี่อยากใช้ชีวิตแบบไม่ต้องเป็นอัจฉริยะสักปี …อยู่ที่นี่ น่าจะทำได้"});
   S.push({n:"coach",t:"ครูขอแค่ปีหน้าไม่มีใครเข่าพัง ไม่มีใครข้อมือหัก แค่นั้นพอ ที่เหลือพวกเอ็งทำได้เองอยู่แล้ว"});
   S.push({n:"nar",bg:"newyear",t:"ห้าทุ่มห้าสิบ ทุกคนปีนขึ้นหลังคาสังกะสี ไฟในเมืองเชียงใหม่ระยิบอยู่ไกล ๆ ดอยสุเทพมืดสนิทอยู่ด้านหลัง"});
   S.push({n:T.id,f:"happy",l:"casual",t:"สิบ! เก้า! แปด!… สาม! สอง! หนึ่ง! สวัสดีปีใหม่ค่าาา!"});
   S.push({n:"nar",t:"พลุจากตัวเมืองแตกเป็นดอกสีทองเต็มฟ้า"+(FIN(G,"fah")?" ส่วนพลุสามถุงของฟ้า จุดติดแค่ดอกเดียว แต่ดังที่สุดในซอย":"")});
   if(dog)S.push({n:"nar",t:`${dog.name}มุดเข้าใต้เตียงครูแดงตั้งแต่ดอกแรก ไม่ยอมออกมาจนเช้า`});
   S.push({choice:[{t:"ขอพรให้ทุกคนไม่เจ็บตัว (ทุกคนกำลังใจ +5)",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
     {t:`ขอพรให้${T.name}ฝันเป็นจริง (ความสนิท +)`,fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"flustered",l:"casual",t:`…เมื่อกี้${CALL(G,T.id)}ขอพรเรื่องหนูใช่ไหมคะ หนูได้ยินนะ ขอบคุณค่ะ`}]}]});
   S.push({n:"nar",t:"ตีหนึ่ง ทุกคนหลับกันไปหมดแล้ว เหลือแค่คุณกับ"+T.name+"ที่ยังนั่งอยู่บนหลังคา"});
   S.push({n:T.id,f:"happy",l:"casual",t:y===1?"ปีที่แล้วตอนนี้ หนูยังไม่รู้เลยว่าจะได้เจอ"+CALL(G,T.id)+" …ปีหน้าก็ฝากตัวด้วยนะคะ":"นับถอยหลังด้วยกันมา "+y+" ปีแล้วนะคะ …ปีหน้าหนูจองที่ข้าง ๆ ไว้ก่อนเลย"});
   S.push({fx:G2=>{G2.flags.fc_ny=(G2.flags.fc_ny||0)+1;}});
   return S;}}]},
 {id:"fest_krathong",annual:true,pri:1,look:"casual",bg:"camp",when:annualWhen(26,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],T=festTop(G);
   S.push({n:"nar",t:"วันยี่เป็งอีกปี บ่ายนั้นลานค่ายเต็มไปด้วยใบตอง ต้นกล้วย ดอกดาวเรือง และธูปเทียน ครูแดงประกาศว่าปีนี้ห้ามซื้อกระทง ต้องทำเอง"});
   S.push({n:"coach",t:"สมัยปู่ชัย ทั้งค่ายนั่งพับใบตองด้วยกันทุกปี มือมวยต้องพับกลีบให้เป็น ไม่งั้นพันผ้าพันมือไม่สวย"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"หนูพับแบบกลีบกุหลาบแปดชั้นค่ะ …ชั้นที่แปดมันชอบหลุดทุกปีเลย"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"ของหนูดอกไม้เยอะไปหน่อยไหมคะ …มันเริ่มจะจมก่อนลอยแล้วล่ะค่ะ ฮือ"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"ฉันทำจากขนมปัง ปลากินได้ ย่อยสลายในสามชั่วโมง …อย่ามองแบบนั้น มันก็สวยในแบบของมัน"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"กระทงฟ้าใหญ่สุดในค่าย! …ใช้ต้นกล้วยไปครึ่งต้น ไม่รู้จะลอยได้ไหม แต่สวยแน่นอน!"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"…(พลอยวางกระทงที่พับกลีบได้เรียบเท่ากันทุกชั้นลงบนโต๊ะเงียบ ๆ แล้วเริ่มช่วยแก้ของมะลิให้)"});
   const cat=petOf(G,"cat"),tur=petOf(G,"turtle");
   if(cat)S.push({n:"nar",t:`${cat.name}นอนทับกองดอกดาวเรือง ไม่ยอมลุก จนต้องพับกระทงรอบตัวมันแทน`});
   S.push({n:"nar",bg:"river",t:"หัวค่ำ ทั้งค่ายเดินไปริมน้ำปิง แม่น้ำสว่างเป็นสายด้วยแสงเทียนนับพัน โคมยี่เป็งค่อย ๆ ลอยขึ้นเต็มฟ้าเชียงใหม่"});
   if(tur)S.push({n:"nar",t:`มีคนอุ้ม${tur.name}มาด้วย มันยื่นคอมองกระทงที่ลอยผ่านไปนานมาก เหมือนจำได้ว่าเคยเป็นเต่าวัดริมน้ำ`});
   if(FIN(G,"fah"))S.push({n:"fah",f:"surprised",l:"casual",t:"ลอยแล้ว! ลอยแล้ว! …อ้าว เอียง! เอียงแล้ว! ใครก็ได้ช่วยด้วย!"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"ปลามากินของฉันแล้ว …สามตัว ไม่สิ ห้าตัว ฉันบอกแล้วว่ามันมีประโยชน์"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"หนูขอให้แม่หายเหนื่อยค่ะ …ปีนี้หนูส่งเงินกลับบ้านได้เยอะกว่าปีที่แล้วด้วยนะคะ"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"pout",l:"casual",t:"กลีบที่แปดหลุดอีกแล้วค่ะ …ปีนี้ก็ไม่ติด หนูยอมแพ้ชั้นนี้แล้ว"});
   S.push({n:"coach",t:"เอ้า ปล่อยโคมพร้อมกันทั้งค่าย ใครอยากฝากอะไรถึงปู่ก็ฝากไปตอนนี้"});
   S.push({n:"nar",t:"โคมกระดาษลอยขึ้นจากมือทุกคนพร้อมกัน ค่อย ๆ เล็กลงจนกลายเป็นดาวดวงหนึ่งท่ามกลางดาวนับร้อย"});
   S.push({n:T.id,f:"flustered",l:"casual",t:`${CALL(G,T.id)}คะ ปีที่แล้วเราขอพรอะไรกันไว้ จำได้ไหม …ปีนี้หนูขอพรเรื่องเดิมอีกรอบนะคะ`});
   S.push({choice:[{t:"ปล่อยโคมอีกดวงด้วยกันสองคน",fx:G2=>add(G2,T.id,"bond",6),then:[{n:"nar",t:"โคมดวงที่สองลอยตามดวงแรกขึ้นไป มือสองคู่ยังจับขอบโคมอยู่จนวินาทีสุดท้าย"},{n:T.id,f:"happy",l:"casual",t:"…ไม่ต้องบอกนะคะว่าขออะไร หนูเดาได้"}]},
     {t:"ปล่อยโคมให้ปู่ชัยอีกดวงทั้งค่าย (ทุกคนกำลังใจ +4)",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+4);}),then:[{n:"coach",t:"…ขอบใจนะ ผู้จัดการ ปู่แกคงชอบ"}]}]});
   S.push({n:"nar",bg:"night",t:"เดินกลับค่ายตอนสี่ทุ่ม เสียงพลุยังดังเป็นระยะ ทุกคนเดินช้า ๆ เหมือนไม่มีใครอยากให้คืนนี้จบ"});
   S.push({fx:G2=>{G2.flags.fc_kt=(G2.flags.fc_kt||0)+1;}});
   return S;}}]},
 {id:"fest_songkran",annual:true,pri:1,look:"casual",bg:"temple",when:annualWhen(47,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:"สงกรานต์อีกปี เช้าวันที่สิบสาม ทั้งค่ายแต่งชุดลายดอก ไปทำบุญที่วัดก่อน ก่อเจดีย์ทรายเป็นแถว"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"เจดีย์ทรายของฉันสูงสี่สิบสองเซนติเมตร โครงสร้างแข็งแรงที่สุด …ของฟ้าพังไปสองรอบแล้ว"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"angry",l:"casual",t:"ไม่ได้พังเอง! หมาเดินชน! …ใช่ไหม หมา?"});
   S.push({n:"nar",bg:"songkran",t:"กลับถึงค่าย ทุกคนเรียงแถวรดน้ำดำหัวครูแดง ผู้จัดการได้ยืนแถวหน้าสุด"});
   S.push({n:"coach",t:G2=>`ค่ายนี้อยู่มา ${yr(G2)} ปีแล้วกับผู้จัดการคนนี้ …ครูขอให้มีปีหน้า ปีโน้น ต่อไปเรื่อย ๆ`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"sad",l:"casual",t:"(กะทิรดน้ำช้ากว่าใคร) ครูคะ …ขอบคุณที่อยู่กับค่ายเรามาตลอดนะคะ"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"ครูแดง ขออนุญาตค่ะ …สมัยอยู่พยัคฆ์ทอง พี่ไม่เคยได้รดน้ำครูคนไหนแบบนี้เลย"});
   S.push({n:"nar",t:"น้ำขันสุดท้ายยังไม่ทันแห้งจากมือครูแดง ก็มีใครบางคนสาดน้ำใส่หลังกะทิ และสงครามน้ำก็เริ่มขึ้นทันที"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"ปืนฉีดน้ำสามช่องรุ่นใหม่! ยิงไกลสิบเมตร! ใครโดนห้ามโกรธนะ!"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"ทีมฉันยึดถังน้ำแข็งไว้แล้ว ใครอยู่ทีมฉันให้ยืนหลังกระสอบทราย นี่ไม่ใช่การเล่น นี่คือยุทธศาสตร์"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"ดินสอพองค่า~ ผู้จัดการขา ขอประแป้งหน่อยนะคะ …ตรงแก้มนิดเดียว ตรงนี้อีกนิด… อีกนิด~"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"angry",l:"casual",t:"ฟ้า! อย่าเล็งหน้า! …โอเค ได้ ถ้าอยากเล่นแบบนี้ พี่ก็จะเอาจริง"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"surprised",l:"casual",t:"น้ำเย็นมากกก! ใครเอาน้ำแข็งใส่ถัง! พี่รินใช่ไหม!"});
   const dog=petOf(G,"dog"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name}วิ่งไล่งับสายน้ำจากปืนฉีดน้ำอย่างมีความสุขที่สุดในชีวิต เปียกกว่าทุกคนในค่าย`});
   if(roo)S.push({n:"nar",t:`${roo.name}ยืนหลบบนหลังคาโรงยิม มองลงมาด้วยสายตาของไก่ที่ไม่เข้าใจมนุษย์`});
   S.push({n:"coach",t:"ใครทำกระสอบทรายเปียก พรุ่งนี้ตากเองนะเว้ย! …เฮ้ย ใครสาดครู!"});
   S.push({choice:[{t:"เข้าทีม"+T.name+" (ความสนิท +)",fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"happy",l:"casual",t:"เย้! "+CALL(G,T.id)+"ยืนหลังหนูไว้นะคะ หนูกันให้เอง …เอ๊ะ ทำไมเป็นหนูที่โดนคนเดียวล่ะ!"}]},
     {t:"ประกาศพักครึ่ง แจกข้าวแช่ทุกคน (ทุกคนกำลังใจ +3)",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+3);}),then:[{n:"nar",t:"ข้าวแช่เย็น ๆ กับลูกกะปิทอด หยุดสงครามได้สิบห้านาทีพอดี ก่อนจะเริ่มใหม่รอบสอง"}]}]});
   S.push({n:"nar",bg:"night",t:"เย็นนั้น ทุกคนนั่งตากตัวให้แห้งอยู่หน้าค่าย เสื้อลายดอกเปียกเป็นแถวบนราวผ้า ไม่มีใครพูดถึงการซ้อมเลยสักคำ"});
   S.push({n:T.id,f:"happy",l:"casual",t:"ปีหน้าเล่นสงกรานต์กันอีกนะคะ …ปีโน้นด้วย ปีต่อไปด้วย"});
   S.push({fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);f.fatigue=Math.max(0,f.fatigue-8);});G2.flags.fc_sk=(G2.flags.fc_sk||0)+1;}},{n:"nar",t:"(ทุกคนกำลังใจ +6 · ล้า −8)"});
   return S;}}]});

// v1.50: a new year opens — ties last year's result, the debt and the rivals into the fresh start
function lastYear(G){const t=(G.titles||[]).slice(-1)[0];return t||null;}
EVENTS.push({id:"year_open",annual:true,pri:1,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week<=2,steps:[
 {inject:G=>{const y=G.season,L=lastYear(G),res=(L&&L.res)||[],champ=res.filter(r=>r.c==="gold"),fin=res.filter(r=>r.c==="green"),k=inCamp(G,"kati")?"kati":(roster(G)[0]||{}).id;
  const out=[{n:"nar",t:`ต้นปีที่ ${y} ของค่ายศิริชัย ป้ายหน้าค่ายถูกทาสีใหม่อีกรอบ รูปถ่ายปีที่แล้วยังแขวนอยู่ตรงทางเข้า`},
   {n:"coach",t:champ.length?`ปีที่แล้วเราได้แชมป์จังหวัด ปีนี้ทุกค่ายจะเล็งมาที่เรา ทั้งเจ้าเก่าทั้งหน้าใหม่ ห้ามประมาทแม้แต่ไฟต์เดียว`
     :fin.length?"ปีที่แล้วเราเข้าชิงแล้วพลาดไปนิดเดียว ปีนี้ต้องไปให้ถึง":"ปีที่แล้วเรายังไปไม่ถึงฝัน ศึกชิงแชมป์จังหวัดเปิดอีกครั้งแล้ว เริ่มกันใหม่จากรอบตำบล"},
   {n:"coach",t:"อีกเรื่อง ข่าวว่าค่ายอื่นซ้อมกันหนักทั้งปิดฤดู คู่แข่งปีนี้เก่งขึ้นทุกคน"}];
  if(k)out.push({n:k,f:"happy",l:"casual",t:`${CALL(G,k)}คะ ${y===2?"ครบรอบหนึ่งปีแล้วนะคะ":`ครบรอบ ${y-1} ปีแล้วนะคะ`}ที่คุณมาอยู่ที่นี่ …หนูยังจำวันแรกที่หนูนึกว่าคุณเป็นคนจากธนาคารมาทวงหนี้ได้อยู่เลย`});
  if(G.F.ploy&&G.F.ploy.met&&!inCamp(G,"ploy"))out.push({n:"ploy",f:"angry",l:"fight",t:champ.length?"ปีนี้เข็มขัดจังหวัดต้องกลับมาที่พยัคฆ์ทอง จำไว้":"ปีใหม่แล้ว ค่ายศิริชัยจะพัฒนาขึ้นบ้างไหมนะ เดี๋ยวก็รู้"});
  out.push({choice:[{t:"ปีนี้ขอแค่ทุกคนไม่เจ็บตัว (ทุกคนกำลังใจ +5)",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
   {t:"ปีนี้เป้าหมายคือแชมป์ (ทุกคนกำลังใจ +8 · ล้า +5)",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.min(100,f.fatigue+5);})}]});
  return out;}}]});

// ===== v1.51: camp pets — each joins through a small story, then has a moment with one of the girls =====
const hasPet=(G,k)=>(G.pets||[]).some(p=>p.k===k);
const petName=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?p.name:PETS[k].name;};
/* v1.91.206 (Man: who is "Jao Khiao"? — players name their pets, so a scene's first mention says what the pet is) */
const PET_TAG={cat:"แมวส้มประจำค่าย",dog:"หมาประจำค่าย",rooster:"ไก่ชนประจำค่าย",turtle:"เต่าประจำค่าย",otter:"นากประจำค่าย"};
const petIntro=(G,k)=>`${petName(G,k)} ${PET_TAG[k]||PETS[k].name} `;
function adoptPet(G,k,name,fav){G.pets=G.pets||[];if(hasPet(G,k))return;G.pets.push({k,name:name||PET_NAMES[k][0],joy:60,wk:-1,fav,since:G.week+((G.season||1)-1)*52});}
const nameChoice=(k,fav,then)=>({choice:PET_NAMES[k].map(n=>({t:`ตั้งชื่อว่า "${n}"`,fx:G=>adoptPet(G,k,n,fav),then})).concat([{t:"ตั้งชื่อเอง…",fx:G=>{adoptPet(G,k,null,fav);UI.petName=(G.pets.length-1);},then}])});
const petAge=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?G.week+((G.season||1)-1)*52-p.since:0;};
const favOr=(G,id)=>inCamp(G,id)?id:"kati";
/* v1.62: adoptions jump the queue on late saves, one new pet every few weeks */
const petGate=G=>!["pet_cat","pet_dog","pet_rooster","pet_turtle"].some(id=>G.seen[id]&&G.seenAbs&&G.seenAbs[id]!=null&&gameWeek(G)-G.seenAbs[id]>=0&&gameWeek(G)-G.seenAbs[id]<3);/* one new pet every 3 weeks at most */
EVENTS.push(
 {id:"pet_cat",look:"casual",bg:"night",pri:2,when:G=>G.week>=3&&petGate(G),steps:[
  {n:"nar",t:"คืนฝนตกหนัก ประตูค่ายเปิดออก กะทิวิ่งเข้ามาตัวเปียกโชก ในอ้อมแขนมีแมวส้มตัวอ้วนที่ตัวเปียกกว่าเธออีก"},
  {n:"kati",f:"flustered",l:"casual",t:"แมวส้มหลังวัดค่ะ! หลังคาศาลาพังตรงที่มันนอนพอดี …หนูกับนุ่นแอบให้ข้าวมันทุกเย็นตั้งแต่มันยังเป็นลูกแมวเลยนะคะ"},
  {n:"coach",t:"ค่ายเราเลี้ยงคนยังแทบไม่ไหว จะเลี้ยงแมวอีก… (แต่มือครูก็หยิบผ้าขนหนูมาเช็ดตัวมันแล้ว)"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}คะ ให้มันอยู่ด้วยนะคะ ตั้งชื่อให้มันหน่อย!`},
  nameChoice("cat","kati",[{n:"nar",t:"แมวส้มสะบัดน้ำใส่ทุกคน แล้วเดินไปนอนบนกระสอบทรายเหมือนเป็นเจ้าของค่ายมาตั้งแต่แรก"}])]},
 {id:"pet_dog",look:"casual",bg:"camp",pri:2,when:G=>G.week>=9&&petGate(G),steps:[
  {n:"nar",t:"สามวันแล้วที่หมาไทยหลังอานตัวหนึ่งนอนเฝ้าหน้าประตูค่าย ไม่เห่า ไม่ขออะไร แค่วิ่งตามเวลานักมวยออกไปวิ่งเช้า"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"flustered",l:"train",t:"ห-หนูกลัวหมาค่ะ… ตอนเด็กโดนกัดที่นา แต่ตัวนี้… มันวิ่งช้าลงรอหนูทุกเช้าเลย"},{n:"kati",f:"happy",l:"train",t:"เห็นไหม มันเลือกมะลิแล้วล่ะ"}]
    :[{n:"kati",f:"happy",l:"train",t:"มันวิ่งตามหนูไปถึงสะพานทุกเช้าเลยค่ะ เหมือนเป็นโค้ชวิ่งให้ฟรี ๆ"}]},
  {n:"coach",t:"หมาหลังอานนี่หมาพันธุ์นักสู้นะ อยู่ค่ายมวยก็เหมาะดี"},
  {inject:G=>[nameChoice("dog",favOr(G,"mali"),[{n:"nar",t:"หมาตัวใหม่เดินวนสามรอบ แล้วนอนลงหน้าประตูค่ายตรงเดิม ครั้งนี้มีปลอกคอสีแดงแล้ว"}])]}]},
 {id:"pet_rooster",look:"casual",bg:"camp",pri:2,when:G=>G.week>=18&&petGate(G),steps:[
  {n:"nar",t:"ลุงเจ้าของบ่อนไก่ชนท้ายตลาดหิ้วกรงไม้มาวางหน้าค่าย ข้างในเป็นไก่ชนหางยาวสีเขียวเหลือบ ตาข้างหนึ่งมีแผลเป็น"},
  {n:"npc",who:"ลุงไก่ชน",t:"มันแพ้ไฟต์สุดท้ายไปแล้ว ผมเลี้ยงไว้ต่อก็ไม่มีใครดู …นักสู้ต้องอยู่กับนักสู้ ฝากค่ายนี้ด้วยนะ"},
  {n:"kati",f:"surprised",l:"casual",t:"มันจ้องหนูเหมือนจะขอชกด้วยเลยค่ะ!"},
  nameChoice("rooster","kati",[{n:"nar",t:"เช้าวันต่อมา ตีสี่ตรง ไก่ชนประจำค่ายขันลั่นจนทุกคนสะดุ้งตื่น …ค่ายนี้ไม่ต้องใช้นาฬิกาปลุกอีกแล้ว"}])]},
 {id:"pet_turtle",look:"casual",bg:"camp",pri:2,when:G=>G.week>=30&&petGate(G),steps:[
  {inject:G=>{const w=favOr(G,"rin");return [
   {n:"nar",t:"ตลาดเช้าวันพระ มีคนขายเต่าให้ปล่อยทำบุญ ตัวหนึ่งกระดองร้าวเป็นทางยาว ไม่มีใครเลือก"},
   w==="rin"?{n:"rin",f:"flustered",l:"casual",t:"ฉันซื้อมาเพื่อปล่อยค่ะ แต่กระดองร้าวแบบนี้ ปล่อยไปอัตรารอดไม่ถึงสามสิบเปอร์เซ็นต์ …ขอเลี้ยงไว้ในกะละมังหลังค่ายจนกว่าจะหายได้ไหมคะ"}
     :{n:"kati",f:"sad",l:"casual",t:"หนูซื้อมาจะปล่อย แต่กระดองมันร้าว ปล่อยไปคงไม่รอด …เลี้ยงไว้ก่อนนะคะ"},
   nameChoice("turtle",w,[{n:"nar",t:"เต่าตัวใหม่ยื่นหัวออกมาดูค่ายช้า ๆ แล้วหดกลับเข้าไปอีกที คงยังไม่แน่ใจว่าที่นี่ปลอดภัย"}])];}}]},
 // a moment with each pet
 {id:"petx_cat_rin",look:"casual",bg:"camp",when:G=>hasPet(G,"cat")&&inCamp(G,"rin")&&petAge(G,"cat")>=4,steps:[
  {n:"nar",t:G=>`ตีหนึ่ง คุณลงมาดื่มน้ำ เห็นรินนั่งยอง ๆ หน้าตู้เย็น กำลังป้อนปลาทูให้${petIntro(G,"cat")}ทีละชิ้น`},
  {n:"rin",f:"flustered",l:"casual",t:G=>`…นี่ไม่ใช่อย่างที่คิดนะคะ ฉันแค่เก็บข้อมูลน้ำหนัก${petName(G,"cat")}รายสัปดาห์ เดือนนี้ขึ้นมาสามร้อยกรัม …ซึ่งส่วนหนึ่งอาจเป็นความผิดฉันเอง`},
  {choice:[{t:"(นั่งลงป้อนด้วยกัน)",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"happy",l:"casual",t:"…งั้นเราแบ่งความผิดกันคนละครึ่งนะคะ"}]},
   {t:"แซวว่าแอบใจดีนี่นา",fx:G=>{add(G,"rin","bond",3);add(G,"rin","morale",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"ห-ห้ามบอกใครนะคะ! โดยเฉพาะกะทิ!"}]}]}]},
 {id:"petx_dog_mali",look:"casual",bg:"camp",when:G=>hasPet(G,"dog")&&inCamp(G,"mali")&&petAge(G,"dog")>=5,steps:[
  {n:"nar",t:G=>`เย็นวันหนึ่ง เด็กแถวนั้นแกล้งแย่งกระเป๋ามะลิหน้าค่าย ${petIntro(G,"dog")}พุ่งออกไปยืนขวาง เห่าเสียงเดียว เด็ก ๆ วิ่งหนีกระจาย`},
  {n:"mali",f:"flustered",l:"casual",t:G=>`${petName(G,"dog")}… ปกป้องหนูเหรอ หนูเคยกลัวแกแท้ ๆ`},
  {n:"nar",t:"มะลิค่อย ๆ ยื่นมือออกไป เจ้าหมาหลังอานเอาหัวมาซุกฝ่ามือเธอเบา ๆ"},
  {fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);}},{n:"mali",f:"happy",l:"casual",t:"ต่อไปนี้วิ่งเช้าด้วยกันนะ หนูจะไม่ช้าแล้ว!"}]},
 {id:"petx_rooster_kati",look:"train",bg:"gym",when:G=>hasPet(G,"rooster")&&inCamp(G,"kati")&&petAge(G,"rooster")>=3,steps:[
  {n:"nar",t:G=>`ตีสี่ ${petIntro(G,"rooster")}ขันลั่นหน้าห้องกะทิเป็นวันที่สิบติด`},
  {n:"kati",f:"angry",l:"train",t:G=>`${petName(G,"rooster")}!!! วันนี้วันหยุดนะ! …ก็ได้ ๆ ตื่นแล้ว ซ้อมก็ซ้อม`},
  {n:"nar",t:"ครึ่งชั่วโมงต่อมา กะทิเตะกระสอบอยู่คนเดียวใต้ไฟดวงเดียว ไก่ชนยืนเกาะเชือกเวทีมองไม่วางตา"},
  {choice:[{t:"(ลงไปถือเป้าให้)",fx:G=>{add(G,"kati","bond",4);add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"ผู้จัดการก็โดนปลุกเหมือนกันเหรอคะ ฮ่า ๆ งั้นเรามาเป็นทีมตีสี่ด้วยกันเลย!"}]},
   {t:"(ปล่อยให้ซ้อมกับคู่หูไก่ชน)",fx:G=>{add(G,"kati","morale",6);G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-3);},then:[{n:"nar",t:"เสียงกระสอบกับเสียงไก่ขันดังสลับกันจนฟ้าสาง"}]}]}]},
 {id:"petx_turtle_fah",look:"casual",bg:"camp",when:G=>hasPet(G,"turtle")&&G.F.fah&&G.F.fah.met&&!inCamp(G,"fah")&&petAge(G,"turtle")>=3,steps:[
  {n:"nar",t:"เย็นวันอาทิตย์ มีคนแอบนั่งยอง ๆ อยู่หลังค่าย ใส่หมวกแก๊ปปิดหน้า กำลังเอาผักบุ้งจิ้มให้เต่ากิน"},
  {n:"fah",f:"surprised",l:"casual",t:"ฟ้าไม่ได้มาดูเต่านะ! ฟ้ามาสอดแนมค่ายศัตรู! …แต่เต่ามันกินผักบุ้งน่ารักมากเลยอ่ะ"},
  {choice:[{t:"มาเยี่ยมได้ทุกเมื่อนะ",fx:G=>{add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:G=>`…ฟ้าจะมาเยี่ยม${petName(G,"turtle")} ไม่ได้มาเยี่ยมใครทั้งนั้น! จำไว้!`}]},
   {t:"จับได้แล้วนะ สายลับ",fx:G=>{add(G,"fah","bond",3);},then:[{n:"fah",f:"angry",l:"casual",t:"ไม่ได้โดนจับ! ฟ้าตั้งใจให้เห็นต่างหาก! …บ๊ายบาย!"}]}]}]}
);

// ===== v1.53: year 2 — Fah, Golden Tiger's new Bangkok coach, and the prodigy who replaces her =====
const fahRival=G=>G.F.fah&&G.F.fah.camp==="rival";
EVENTS.push(
 {id:"fah_trainer",look:"casual",bg:"night",when:G=>(G.season||1)>=2&&G.week>=4&&fahRival(G)&&G.F.fah.met,steps:[
  {n:"nar",t:"สามทุ่ม ริมแม่น้ำหลังค่าย มีคนนั่งปาก้อนหินลงน้ำแรงจนน้ำกระเซ็น ผมสีเงินยุ่งเหยิงที่คุ้นตา"},
  {n:"fah",f:"angry",l:"casual",t:"ค่ายพยัคฆ์ทองจ้างโค้ชใหม่จากกรุงเทพฯ ชื่อโค้ชเกรียงไกร! ห้ามยิ้มบนเวที ห้ามโชว์ ห้ามเต้นตอนชนะ ห้ามเป็นฟ้า!"},
  {n:"fah",f:"sad",l:"casual",t:"เขาบอกว่าฟ้าชกแบบเด็กเล่น …ถ้าไม่เปลี่ยน จะเอาเด็กใหม่ที่เขาปั้นมาขึ้นแทน"},
  {choice:[{t:"สไตล์ของฟ้าคือจุดแข็ง อย่าทิ้งมัน",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"…อยู่คนละค่ายแท้ ๆ ยังมาพูดแบบนี้อีก นายนี่มันแปลกคน"}]},
   {t:"(นั่งฟังเงียบ ๆ จนเธอระบายหมด)",fx:G=>{add(G,"fah","trust",6);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"ขอบใจนะที่ไม่สั่งสอน ฟ้าโดนสั่งสอนมาทั้งวันแล้ว"}]}]},
  {inject:G=>G.F.fah.bond<40?[{n:"nar",t:"(ถ้าสนิทกับฟ้ามากกว่านี้ เรื่องนี้อาจไปต่อได้)"}]:[]}]},
 /* v1.91.195 (playtest): a long run with the camp's two rivals left out never brought them in — Kru Daeng points the way once, in year 2 */
 {id:"coach_rival_hint",look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=24&&G.week<=40&&((G.F.ploy&&G.F.ploy.camp==="rival"&&G.F.ploy.met&&(G.F.ploy.bond||0)<40)||(fahRival(G)&&G.F.fah.met&&(G.F.fah.bond||0)<30)),steps:[
  {n:"coach",t:G=>`${G.player&&G.player.name||"ต้น"} ครูถามหน่อย ค่ายเรามีกันแค่นี้ วันหน้าถ้าต้องส่งนักมวยหลายคนพร้อมกัน จะพอไหม`},
  {n:"coach",t:"พลอยกับฟ้าน่ะ อยู่พยัคฆ์ทองก็จริง แต่ไม่มีใครอยู่ค่ายเดียวไปตลอดชีวิตหรอก"},
  {n:"coach",t:G=>G.F.ploy&&G.F.ploy.camp==="rival"?"พลอยเคารพแต่คนที่ชนะเธอได้ในไฟต์จริง และต้องสนิทกันมากพอถึงจะยอมฟัง ชวนเธอออกไปข้างนอกบ้าง":"พลอยอยู่กับเราแล้ว ดูแลเธอให้ดีก็พอ"},
  {n:"coach",t:G=>fahRival(G)?"ส่วนฟ้า ปากแข็งแต่ใจไม่ได้แข็ง ถ้าสนิทกันพอ วันหนึ่งเธออาจอยากย้ายมาเอง":"ฟ้าอยู่กับเราแล้ว คนนั้นไม่ต้องห่วง"},
  {n:"coach",t:"ครูไม่ได้บอกให้ไปแย่งใครนะ แค่อย่าปิดประตูค่ายไว้ก็พอ"}]},
 {id:"fah_join",pri:4,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=10&&(G.seen.fah_trainer||(G.season||1)>=3)&&fahRival(G)&&((G.F.fah.bond||0)>=40||(G.season||1)>=3)&&absWeek(G)>=((G.flags||{}).fahRetry||0)&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),/* v1.91.256: waits for the District Cup final; from year 3 she comes whatever the closeness */steps:[
  {inject:G=>(G.flags||{}).fahAsk?[{n:"nar",t:"ฟ้ากลับมาที่หน้าประตูค่าย คราวนี้ไม่ได้หิ้วกระเป๋ามา แต่ถือไส้กรอกอีสานมาสองไม้"},
   {n:"fah",f:"flustered",l:"casual",t:(G.cup&&G.cup.fahFree)||G.flags.fahFree?"พยัคฆ์ทองฉีกสัญญาฟ้าทิ้งแล้ว! …ทีนี้ไม่ต้องไถ่ตัวสักบาท นายจะว่าไง":G.flags.fahAsk==="cash"?"ฟ้าแค่ผ่านมานะ! …แล้วค่าไถ่ตัวฟ้าน่ะ เก็บได้ครบหรือยัง":"ครบเดือนแล้วนะ! …ฟ้าไม่ได้นับวันหรอก ยายนับให้"},
   {n:"fah",f:"pout",l:"casual",t:"ไม้นี้ของนาย ไม่ต้องคิดมาก ฟ้าซื้อเกินมา"}]:[
  {n:"nar",t:"เช้าวันจันทร์ ฝนเพิ่งหยุด มีกระเป๋าผ้าใบใหญ่วางอยู่หน้าประตูค่าย เจ้าของนั่งยอง ๆ อยู่ข้าง ๆ ทำเป็นมองฟ้า"},
  {n:"fah",f:"flustered",l:"casual",t:"ฟ้าไม่ได้หนีซ้อมนะ… วันนี้ฟ้าตื่นตั้งแต่ตีห้า วิ่งจนฝนหยุดแล้ว ถึงกล้าเดินมาที่นี่"},
  {n:"nar",t:"ฟ้าวางซองสัญญาที่เปียกตรงมุมลงบนโต๊ะ มือที่เคยยกนวมท้าคนทั้งสนามกลับกำสายกระเป๋าแน่น"},
  {n:"fah",f:"sad",l:"casual",t:"ที่พยัคฆ์ทอง ฟ้าต้องชนะ ต้องยิ้มให้กล้อง แล้วห้ามพูดว่าเหนื่อย… วันไหนแพ้ เหมือนไม่มีใครอยากฟังเสียงฟ้าเลย"},
  {n:"coach",t:"บนเวทีเอ็งต้องสู้ แต่ลงจากเวทีแล้ว เอ็งควรมีที่ให้พัก ไม่ใช่มีแต่คนชี้ว่าเอ็งพลาดตรงไหน"},
  {n:"fah",f:"sad",l:"casual",t:"ฟ้ายังอยากเป็นนักมวยนะคะครู ยังอยากเตะให้เสียงโอ้ดังทั้งสนาม… แค่อยากกลับค่ายแล้วมีคนถามว่ากินข้าวหรือยังบ้าง"},
  {n:"nar",t:"เสียงกระสอบทรายหลังค่ายหยุดลง ฟ้าหันไปมองครู่หนึ่ง ก่อนสูดลมหายใจแล้วมองผู้จัดการตรง ๆ"},
  {n:"fah",f:"flustered",l:"casual",t:"ถ้าที่นี่มีที่ว่าง ฟ้าขอเริ่มใหม่ได้ไหมคะ? ซ้อมหนักได้ ตื่นเช้าได้ ล้างจานก็ได้… ขออย่างเดียว อย่าให้ฟ้าต้องทำเป็นไม่เจ็บตลอดเวลา"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"surprised",l:"casual",t:"พี่ฟ้า!? เอากระเป๋ามาด้วย… จะมาอยู่กับพวกเราเหรอ?"},...((G.cal||[]).some(c=>(c.a==="mali"&&c.b==="fah")||(c.a==="fah"&&c.b==="mali"))?[{n:"mali",f:"pout",l:"casual",t:"แต่พี่ฟ้าเคยเตะมะลิร่วงกลางเวทีเลยนะคะ มะลิยังจำได้อยู่เลย"},{n:"fah",f:"happy",l:"casual",t:"แล้วเธอก็ลุกขึ้นมาต่อยฟ้าคืนจนตาเขียวไง! ถือว่าเจ๊ากัน!"}]:[{n:"fah",f:"happy",l:"casual",t:"ก็ใช่ไง! ต่อไปนี้ไม่ต้องรอวันชกแล้ว เธอได้ซ้อมกับฟ้าทุกวันเลย!"}])]:[]}]},
  {choice:[
   {t:G=>(G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree)?"ยินดีต้อนรับ (พยัคฆ์ทองยกเลิกสัญญาแล้ว · ค่าจ้าง ฿1,800/สัปดาห์)":"ยินดีต้อนรับ (ค่าไถ่สัญญา ฿60,000 · ค่าจ้าง ฿1,800/สัปดาห์)",fx:G=>{const free=!!((G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree));if(free||G.cash>=60000){if(!free)G.cash-=60000;joinCamp(G,"fah",1800);makeProdigy(G,"B","fah");if(typeof cupMend==="function")cupMend(G);add(G,"fah","trust",8);G.flags.fahJoinedAbs=absWeek(G);}else{G.flags.fahRetry=absWeek(G)+4;G.flags.fahAsk="cash";G.seen.fah_join=false;}},
    then:[{inject:G=>G.F.fah.camp==="player"?[{n:"fah",f:"happy",l:"casual",t:"จริงนะ!? …ห้ามเปลี่ยนใจแล้วนะ! ฟ้าจะเป็นฟ้าแบบเดิมที่นี่ ยิ้มบนเวทีได้ เต้นตอนชนะได้!"},{n:"fah",f:"flustered",l:"casual",t:"แล้วขอผนังห้องสักด้านนะ ฟ้าจะแปะลายเสือที่วาดไว้ ห้าสิบกว่าตัวแล้ว …วันหนึ่งฟ้าจะเปิดร้านสักลายไทยของตัวเอง"},{n:"nar",t:"(ฟ้าเข้าค่ายศิริชัยแล้ว)"}]
      :[{n:"nar",t:"ค่าไถ่สัญญาฟ้าแพงถึง ฿60,000 ค่ายพยัคฆ์ทองไม่ยอมปล่อยดาวง่าย ๆ เงินในค่ายยังไม่พอ ฟ้าบอกว่าจะรอ แล้วจะกลับมาถามใหม่"},{n:"fah",f:"pout",l:"casual",t:"ไม่เป็นไร ฟ้ารอได้ แต่อย่านานนะ!"}]}]},
   {t:"ขอเวลาเตรียมค่ายก่อน",fx:G=>{G.flags.fahRetry=absWeek(G)+6;G.flags.fahAsk="wait";G.seen.fah_join=false;add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"ก็ได้! ฟ้าไม่ได้รีบสักหน่อย! …อีกเดือนนึงฟ้ามาถามใหม่นะ"}]}]}]},
 {id:"prodigy_intro",look:"fight",bg:"ring",when:G=>!!(G.prodigy&&G.prodigy.B)&&G.flags.fahJoinedAbs!=null&&absWeek(G)>G.flags.fahJoinedAbs,steps:[
  {n:"nar",t:"เวทีมวยอำเภอ ค่ายพยัคฆ์ทองเปิดตัวนักมวยใหม่ ผมสีเงินมัดสูงแบบเดียวกับที่ฟ้าเคยทำ ชุดดำขลิบทอง หน้านิ่งไม่มีอารมณ์ เตะกระสอบโชว์จนโซ่สั่น"},
  {n:"npc",who:"โค้ชเกรียงไกร",t:"ใบหยก ศิษย์พยัคฆ์ทอง ซ้อมวันละสิบชั่วโมง ไม่ยิ้ม ไม่โชว์ ไม่แพ้ …คนที่ทิ้งค่ายไป จะได้รู้ว่าเสียอะไรไป"},
  {n:"fah",f:"sad",l:"casual",t:"ใบหยก… ตอนฟ้าอยู่ที่นั่น เขาไม่เคยได้พักเลย ไม่เคยมีใครชวนเขาไปกินข้าวด้วย"},{n:"fah",f:"angry",l:"casual",t:"แล้วโค้ชยังสั่งให้ย้อมผมสีเงินเหมือนฟ้าอีก! ผมสีเงินคือของฟ้านะ! …ไม่ใช่เครื่องแบบ"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"angry",l:"train",t:"คู่ปรับใหม่ของหนูสินะ …ดีเลย หนูจะไม่แพ้คนที่ชกโดยไม่มีความสุขหรอก!"}]:[]},
  {n:"nar",t:"(ใบหยกขึ้นเป็นคู่ปรับตัวท็อปของรุ่น B แทนฟ้า)"}]},
 {id:"fah_settle",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2,steps:[
  {n:"nar",t:"สัปดาห์แรกของฟ้าที่ค่ายศิริชัย เสียงในค่ายดังขึ้นสองเท่า"},
  {inject:G=>{const o=[];if(inCamp(G,"mali"))o.push({n:"mali",f:"angry",l:"train",t:"พี่ฟ้า! นั่นผ้าเช็ดตัวมะลินะ!"},{n:"fah",f:"happy",l:"train",t:"ของใครหยิบก่อนได้ก่อน! กฎค่ายพยัคฆ์ทอง!"},{n:"kati",f:"pout",l:"train",t:"ที่นี่ค่ายศิริชัยค่ะ!"});
   if(hasPet(G,"turtle"))o.push({n:"fah",f:"happy",l:"casual",t:`${petName(G,"turtle")}! ฟ้ามาอยู่ด้วยแล้วนะ ทีนี้ไม่ต้องแอบเอาผักบุ้งมาให้แล้ว!`});
   o.push({n:"nar",t:"บ่ายวันนั้น ฟ้านั่งไขน็อตมอเตอร์ไซค์ยายอยู่ข้างค่าย เด็กคลาสวันเสาร์ยืนล้อมดูเป็นวง"});
   o.push({n:"fah",f:"flustered",l:"casual",t:"…ที่นี่ไม่มีใครบอกให้ฟ้าเลิกยิ้มเลย แปลกดีนะ"});return o;}},
  {choice:[{t:"ยิ้มให้เต็มที่ ที่นี่บ้านเธอแล้ว",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",10);},then:[{n:"fah",f:"happy",l:"casual",t:"งั้นฟ้าจะยิ้มจนทุกคนรำคาญเลย!"}]},
   {t:"แต่ห้ามแย่งผ้าเช็ดตัวมะลินะ",fx:G=>{add(G,"fah","bond",3);if(G.F.mali)add(G,"mali","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"ก็ได้~ ฟ้าจะแย่งของกะทิแทน!"}]}]}]}
);

// ===== v1.54: Ploy — hard to win over. Needs bond 60+, at least one official win over her, and year 3 (or year 2 with bond 70+) =====
const ployRival=G=>G.F.ploy&&G.F.ploy.camp==="rival";
const ployBeaten=G=>((G.h2h||{}).ploy||{}).w>0;
const ployWins=G=>((G.h2h||{}).ploy||{}).w||0;
/* v1.91.228 (Man): a manager's road to Ploy too — she respects whoever beats her; three official wins over her open the same injury arc without the bond route (from year 2) */
const ployOpen=G=>ployRival(G)&&G.F.ploy.met&&((G.cup&&G.cup.done&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+2)||(G.season||1)>=3||/* v1.91.256: after the District Cup final, or from year 3, Ploy's story moves on whatever the closeness */(G.F.ploy.bond||0)>=60&&ployBeaten(G)&&((G.season||1)>=3||((G.season||1)>=2&&(G.F.ploy.bond||0)>=70))||ployWins(G)>=3&&(G.season||1)>=2);
const pv=G=>(G.flags||{}).ployV||0;
EVENTS.push(
 {id:"ploy_respect",look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=8&&ployRival(G)&&G.F.ploy.met&&(G.F.ploy.bond||0)>=50&&!ployBeaten(G),steps:[
  {n:"nar",t:"หลังไฟต์ที่เวทีอำเภอ พลอยเดินสวนมาตรงทางออก หยุดอยู่ข้าง ๆ คุณครู่หนึ่ง"},
  {n:"ploy",f:"angry",l:"fight",t:"คุณคุยกับฉันบ่อยขึ้นนะช่วงนี้ …แต่จำไว้ ฉันไม่เปิดใจให้ค่ายที่ยังไม่เคยล้มฉันได้บนเวทีหรอก"},
  {n:"nar",t:"(พลอยเคารพแต่คนที่ชนะเธอได้จริง · ต้องชนะพลอยในไฟต์ทางการอย่างน้อยหนึ่งครั้ง)"}]},
 {id:"ploy_injury",look:"casual",bg:"night",when:G=>ployOpen(G)&&G.week>=6&&G.week<=40&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),steps:[
  {n:"nar",t:"ข่าวลือไปทั่วตลาด พลอยเอ็นเข่าฉีกระหว่างซ้อมสปาร์ริ่งที่โค้ชเกรียงไกรสั่งให้ซ้อมต่อทั้งที่เจ็บ หมอสั่งพักยาว"},
  {n:"nar",t:"ค่ายพยัคฆ์ทองประกาศดันนักมวยใหม่ 'เพชรา' ขึ้นแทนทันทีในวันรุ่งขึ้น"},
  {n:"nar",t:"โรงพยาบาลอำเภอ ทางเดินยาวเงียบ พลอยนั่งรถเข็นอยู่คนเดียวหน้าห้องกายภาพ"},
  {inject:G=>(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"sad",l:"casual",t:"…พรุ่งนี้ตีห้า ฉันคงไปวิ่งไม่ได้แล้วนะ"}]:[{n:"ploy",f:"sad",l:"casual",t:"…มาทำไม มาดูคู่ปรับตัวเองหมดสภาพเหรอ"}]}, /* v1.91.569: what the player answered at the end of year one is remembered here, at the cup and when she joins */
  {choice:[{t:"(ยื่นชาร้อนที่เธอชอบให้ ไม่พูดอะไร)",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…จำได้ด้วยเหรอว่าฉันกินชาอะไร"}]},
   {t:"มาเพราะเธอเป็นคู่ปรับที่ฉันเคารพที่สุด",fx:G=>{add(G,"ploy","trust",6);},then:[{n:"ploy",f:"sad",l:"casual",t:"เคารพ… ที่ค่ายฉันไม่มีใครใช้คำนี้กับคนเจ็บหรอก"}]}]},
  {fx:G=>{const f=G.F.ploy;f.injury=Math.max(f.injury||0,12);G.bookings=G.bookings.filter(b=>b.a!=="ploy"&&b.b!=="ploy");makeProdigy(G,"A","ploy");G.flags.ployV=1;G.flags.ployW=absWeek(G);if(typeof cupMend==="function")cupMend(G);}},
  {n:"nar",t:"(พลอยพักรักษาตัว · เพชรา ศิษย์พยัคฆ์ทองขึ้นเป็นคู่ปรับตัวท็อปของรุ่น A แทน)"}]},
 {id:"ploy_visit2",look:"casual",bg:"river",when:G=>pv(G)===1&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"ริมแม่น้ำปิงตอนเย็น พลอยใส่ที่ล็อกเข่า พยายามยกขาเตะลมช้า ๆ ทีละนิด แล้วก็ทรุดลงนั่ง"},
  {n:"ploy",f:"sad",l:"casual",t:"ฉันชกมาตั้งแต่สิบขวบ ทุกคนบอกว่าฉันเกิดมาเพื่อสิ่งนี้ …ถ้าเข่ามันไม่กลับมา ฉันก็ไม่มีอะไรเหลือเลย"},
  {choice:[{t:"เธอไม่ได้มีแค่เข่า เธอมีหัวที่อ่านเกมเก่งที่สุดในจังหวัด",fx:G=>{add(G,"ploy","trust",6);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…คุณนี่ชมคนแบบไม่อายเลยนะ"}]},
   {t:"(นั่งลงข้าง ๆ ดูน้ำไหลด้วยกันจนมืด)",fx:G=>{add(G,"ploy","bond",5);},then:[{n:"ploy",f:"sad",l:"casual",t:"…ขอบใจที่ไม่พูดว่า 'เดี๋ยวก็หาย' ทุกคนพูดแบบนั้นหมด"}]}]},
  {fx:G=>{G.flags.ployV=2;G.flags.ployW=absWeek(G);}}]},
 {id:"ploy_visit3",look:"casual",bg:"gym",when:G=>pv(G)===2&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"เช้าวันเสาร์ มีคนยืนพิงไม้ค้ำอยู่นอกรั้วค่ายศิริชัย มองกะทิซ้อมเตะกระสอบอยู่นาน"},
  {n:"kati",f:"surprised",l:"train",t:"พี่พลอย!? …เข้ามาข้างในสิคะ ข้างนอกแดดร้อน"},
  {n:"ploy",f:"sad",l:"casual",t:"ค่ายพยัคฆ์ทองไม่ต่อสัญญาฉันแล้ว คนเจ็บไม่มีค่าสำหรับโค้ชเกรียงไกร …ฉันแค่แวะมาดูว่าค่ายเล็ก ๆ ที่ล้มฉันได้ ซ้อมกันยังไง"},
  {n:"kati",f:"happy",l:"train",t:"งั้นมาดูใกล้ ๆ เลยค่ะ! แล้วช่วยติหนูด้วย หนูยังโดนเข่าพี่จนจำได้ทุกครั้งเลย"},
  {fx:G=>{add(G,"ploy","bond",4);if(G.F.kati)add(G,"kati","bond",2);G.flags.ployV=3;G.flags.ployW=absWeek(G);}},
  {n:"nar",t:"พลอยยืนดูจนเย็น ติไปสิบกว่าจุด กะทิจดตามได้ทุกข้อ"}]},
 {id:"ploy_join",look:"casual",bg:"camp",when:G=>pv(G)===3&&ployRival(G)&&absWeek(G)>=Math.max(G.flags.ployW+2,(G.flags||{}).ployRetry||0),steps:[
  {n:"nar",t:"พลอยมาหาคุณที่ห้องผู้จัดการ เดินได้โดยไม่ต้องใช้ไม้ค้ำแล้ว แต่ยังกะเผลกนิด ๆ"},
  {inject:G=>(G.flags||{}).ployAsk?[{n:"ploy",f:"flustered",l:"casual",t:"คุยกับทุกคนหรือยัง …คำตอบจะเป็นอะไรก็ได้ ฉันรับได้"}]:(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"flustered",l:"casual",t:"ปีก่อนคุณบอกว่าประตูค่ายนี้เปิดรออยู่… ยังเปิดอยู่ไหม"}]:(G.s2||{}).ploy==="later"?[{n:"ploy",f:"flustered",l:"casual",t:"ปีก่อนคุณให้ฉันคิดให้ดี …คิดมาทั้งปีแล้ว"}]:[]},
  {n:"ploy",f:"flustered",l:"casual",t:"ฉันขอมาฟื้นตัวที่นี่ได้ไหม …ไม่ใช่เพราะอ่อนแอ แต่เพราะที่นี่เป็นที่เดียวที่ไม่มีใครมองฉันเป็นแค่สถิติ"},
  {n:"ploy",f:"angry",l:"casual",t:"และถ้ากลับมาชกได้ ฉันจะชกในนามค่ายศิริชัย …อย่าให้ฉันเสียใจที่เลือก"},
  {choice:[
   {t:"ยินดีต้อนรับ (ไม่มีค่าไถ่สัญญา · ค่าจ้าง ฿2,200/สัปดาห์)",fx:G=>{joinCamp(G,"ploy",2200);add(G,"ploy","trust",10);G.flags.ployJoinedAbs=absWeek(G);},then:[{n:"ploy",f:"happy",l:"casual",t:"…ขอบใจ ผู้จัดการ"},{n:"ploy",f:"flustered",l:"casual",t:"ขอหลังค่ายสักมุมได้ไหม ช่วงพักเข่าฉันอยากปลูกผักบุ้งกับพริก …ต้นไม้ง่ายกว่าคน"},{n:"nar",t:"(พลอยเข้าค่ายศิริชัยแล้ว · ยังพักรักษาเข่าอยู่)"}]},
   {t:"ขอคุยกับทุกคนในค่ายก่อน",fx:G=>{G.flags.ployRetry=absWeek(G)+4;G.flags.ployAsk=1;G.seen.ploy_join=false;},then:[{n:"ploy",f:"sad",l:"casual",t:"…เข้าใจ ฉันเคยเป็นศัตรูของทุกคนที่นี่ ไม่แปลกหรอก"}]}]}]},
 {id:"ploy_back",look:"fight",bg:"gym",when:G=>inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"เช้าวันหนึ่ง เสียงเข่ากระแทกกระสอบดังสนั่นค่าย ทุกคนวิ่งออกมาดู"},
  {n:"ploy",f:"happy",l:"fight",t:"…มันกลับมาแล้ว เข่าพี่กลับมาแล้ว!"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"happy",l:"train",t:"พี่พลอย! งั้นวันนี้สปาร์ริ่งกับหนูนะคะ ไม่ต้องออมมือ!"},{n:"ploy",f:"angry",l:"fight",t:"ออมมือ? ไม่เคยมีในพจนานุกรมพี่หรอก ขึ้นเวทีมา คู่ซ้อมของพี่"}]:[]},
  {fx:G=>{add(G,"ploy","morale",20);add(G,"ploy","bond",4);if(G.F.kati&&inCamp(G,"kati"))add(G,"kati","morale",8);}},
  {n:"nar",t:"(คู่ปรับตลอดปีที่แล้ว กลายเป็นคู่ซ้อมประจำค่าย)"}]}
);

// Year 2: give Fah and Ploy room between the recruitment beats and the finals.
const year2Pair=(G,a,b)=>arcYear(G,"y2")===1&&metR(G,a)&&metR(G,b)&&(G.F[a].bond||0)>=15&&(G.F[b].bond||0)>=15;
EVENTS.push(
 {id:"y2_fah_rooftop",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&G.week>=6&&G.week<=16&&fahRival(G)&&metR(G,"fah"),steps:[
  {n:"nar",t:"หลังไฟต์ ฟ้านั่งบนหลังคาโรงยิมเก่า แกว่งขาตามจังหวะเพลงจากงานวัด แต่พอเห็นคุณก็รีบปิดโทรศัพท์"},
  {n:"nar",t:"บนเข่ามีสมุดวาดลายเปิดค้างไว้ ลายเสือตัวใหม่ยังลงหมึกไม่เสร็จ"},
  {n:"fah",f:"sad",t:"โค้ชใหม่บอกว่าถ้าฟ้ายังชกสนุก ๆ เขาจะส่งใบหยกขึ้นแทน ฟ้าเลยซ้อมท่าตามที่เขาสั่งทั้งคืน… แต่มันไม่ใช่ฟ้าเลย"},
  {choice:[{t:"ขึ้นเวทีแบบที่เธอเป็น",fx:G=>add(G,"fah","bond",4),then:[{n:"fah",f:"happy",t:"ถ้าได้ขึ้นอีก ฟ้าจะยิ้มให้เห็นทั้งสนามเลย คอยดู!"}]},{t:"ถ้าอยากลองซ้อมแบบอื่น ค่ายเราเปิดประตูให้",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",t:"พูดเหมือนชวนเข้าค่ายเลยนะ… ฟ้ายังไม่ได้ตอบตกลงสักหน่อย!"}]}]}]},
 {id:"y2_ploy_stands",pri:2,look:"casual",bg:"ring",when:G=>arcYear(G,"y2")===1&&G.week>=14&&G.week<=30&&ployRival(G)&&metR(G,"ploy"),steps:[
  {n:"nar",t:"หลังการแข่งขัน พลอยยังนั่งบนอัฒจันทร์ จดจังหวะชกของนักมวยรุ่นใหม่ลงในสมุด แม้ไฟในสนามดับไปครึ่งหนึ่งแล้ว"},
  {n:"ploy",f:"sad",t:"ค่ายพยัคฆ์ทองถามแต่ผลแพ้ชนะ ไม่มีใครถามว่าพี่เห็นอะไรบนเวที …คุณจะฟังไหม"},
  {choice:[{t:"นั่งฟังพลอยวิเคราะห์จนจบ",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[{n:"ploy",f:"happy",t:"ดี งั้นคราวหน้าพี่จะเอาสมุดอีกเล่มมา อย่าเพิ่งหนีกลับนะ"}]},{t:"ชวนพลอยมาดูเทปที่ค่าย",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"flustered",t:"ชวนคู่แข่งเข้าค่ายง่าย ๆ แบบนี้เลยเหรอ …ก็ได้ แค่ดูเทปนะ"}]}]}]},
 {id:"y2_fah_team",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+5,steps:[
  {n:"nar",t:"ฟ้าแอบซ้อมท่าเต้นหลังชกหน้ากระจก ข้าง ๆ มีรูปใบหยกจากโปสเตอร์ค่ายเก่าแปะอยู่"},
  {n:"fah",f:"sad",t:"ทุกคนบอกว่าใบหยกมาแทนฟ้าได้เลย เหมือนฟ้าเป็นแค่ตำแหน่งว่าง ๆ …แต่ตอนนี้ฟ้าอยู่ทีมนี้จริง ๆ ใช่ไหม"},
  {choice:[{t:"ที่นี่ไม่มีใครแทนเธอได้",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",t:"งั้นฟ้าจะซ้อมให้หนัก แล้วชกให้คนจำชื่อฟ้า ไม่ใช่ชื่อค่ายเก่า!"}]},{t:"ชวนทุกคนซ้อมท่าฉลองชัยกับฟ้า",fx:G=>{add(G,"fah","trust",4);if(inCamp(G,"mali"))add(G,"mali","bond",2);},then:[{n:"nar",t:"เสียงหัวเราะดังไปถึงหน้าค่าย ครูแดงยืนมองก่อนยอมทำท่าเต้นหนึ่งจังหวะ"}]}]}]},
 {id:"y2_fah_letter",pri:2,look:"casual",bg:"camp",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+11,steps:[
  {n:"nar",t:"ยายของฟ้าส่งจดหมายมาที่ค่าย ข้างในมีรูปฟ้าชกไฟต์แรกกับใบหยกตอนยังเป็นเด็กฝึก"},
  {n:"fah",f:"sad",t:"ใบหยกเคยเป็นเพื่อนซ้อมฟ้า ไม่ใช่ตัวร้าย …ถ้าได้เจอกันบนเวที ฟ้าจะชกเต็มที่ แล้วหลังระฆังจะชวนเขากินข้าว"},
  {n:"nar",t:"ฟ้าเก็บรูปไว้ในกระเป๋านวม ไม่ได้ทิ้งอดีตไว้ที่ค่ายเก่า"}]},
 {id:"y2_ploy_rehab",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+2,steps:[
  {n:"nar",t:"พลอยมาถึงค่ายก่อนใคร กำลังหัดลงน้ำหนักบนขาข้างที่เจ็บ กะทิถือเก้าอี้มาให้แต่พลอยส่ายหน้า"},
  {n:"ploy",f:"sad",t:"ที่ค่ายเก่า พอเดินช้าเขาก็ให้เพชราซ้อมแทน ที่นี่พี่ยังมีเวลาใช่ไหม"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"พี่พลอยคะ แพรวเพื่อนฉันเป็นนักกายภาพ เขียนท่าบริหารเข่ามาให้สิบสองท่า ฉันทำเป็นตารางติดผนังไว้แล้วค่ะ"},{n:"ploy",f:"flustered",t:"…เพื่อนเธอเขียนลายมือสวยกว่าเธออีกนะ"}]:[]},
  {choice:[{t:"ค่อย ๆ กลับมา เราจะรอ",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",3);},then:[{n:"ploy",f:"flustered",t:"…คำว่าเราจะรอ ฟังดีกว่าที่คิด"}]},{t:"ให้พลอยช่วยวางแผนซ้อมระหว่างพัก",fx:G=>{add(G,"ploy","trust",5);add(G,"kati","morale",4);},then:[{n:"kati",f:"happy",t:"พี่พลอยช่วยดูจังหวะเข่าให้หนูด้วยนะคะ!"},{n:"ploy",f:"happy",t:"ได้ แต่จดทุกคำที่พี่บอกนะ"}]}]}]},
 {id:"y2_ploy_team",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+8&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"หลังซ้อม พลอยเปิดสมุดแผนการชกหน้าใหม่ หัวกระดาษเขียนว่า ศิริชัย ข้างชื่อกะทิและชื่อตัวเอง"},
  {n:"ploy",f:"happy",t:"ครั้งแรกที่พี่วางแผนให้ทีม ไม่ใช่แค่ให้ตัวเอง …ถ้าวันหนึ่งเจอเพชรา พี่อยากให้เขาเห็นว่าการมีทีมมันเป็นยังไง"},
  {n:"kati",f:"happy",t:"หนูกับทุกคนจะอยู่ข้างมุมพี่ค่ะ ไม่ว่าจะชนะหรือแพ้"}]},
 {id:"y2_cross_kati_mali",pri:2,look:"casual",bg:"market",when:G=>year2Pair(G,"kati","mali")&&G.week>=11&&G.week<=18,steps:[
  {n:"nar",t:"กะทิชวนคุณไปเลือกนวมคู่ใหม่ที่ตลาด ขณะเดียวกันมะลิมาถึงพร้อมตั๋วงานวัดสองใบ ทั้งคู่รอคำตอบ"},
  {choice:[{t:"ไปเลือกนวมกับกะทิ",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-4);},then:[{n:"mali",f:"pout",t:"ไม่เป็นไร~ มะลิไปคนเดียวก็ได้"}]},{t:"ไปงานวัดกับมะลิ",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"ค่ะ… เดี๋ยวหนูเลือกนวมเอง"}]}]}]},
 {id:"y2_cross_rin_fah",pri:2,look:"casual",bg:"fair",when:G=>year2Pair(G,"rin","fah")&&G.week>=19&&G.week<=26,steps:[
  {n:"nar",t:"รินนัดคุณดูเทปคู่ชกคืนนี้ ฟ้ากลับมาชวนไปดูไฟต์สดที่งานวัดซึ่งเริ่มเวลาเดียวกัน"},
  {choice:[{t:"ดูเทปกับริน",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",t:"อ๋อ แผ่นเทปสำคัญกว่าคนจริงสินะ!"}]},{t:"ไปดูไฟต์กับฟ้า",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-4);},then:[{n:"rin",f:"sad",t:"เข้าใจค่ะ… ฉันดูเทปเองก็ได้"}]}]}]},
 {id:"y2_cross_kati_ploy",pri:2,look:"casual",bg:"cafe",when:G=>year2Pair(G,"kati","ploy")&&G.week>=27&&G.week<=34,steps:[
  {n:"nar",t:"พลอยชวนคุณคุยเรื่องแผนไฟต์ที่ร้านชา กะทิโทรมาว่าเธอรอคุณช่วยซ้อมมุมเวทีอยู่"},
  {choice:[{t:"ไปหาพลอย",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"หนูซ้อมคนเดียวได้ค่ะ…"}]},{t:"กลับไปซ้อมกับกะทิ",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"pout",t:"เข้าใจแล้ว ไว้พี่คุยเรื่องไฟต์เอง"}]}]}]},
 {id:"y2_cross_fah_ploy",pri:2,look:"casual",bg:"night",when:G=>year2Pair(G,"fah","ploy")&&G.week>=35&&G.week<=42,steps:[
  {n:"nar",t:"คืนก่อนเดินทาง ฟ้าขอให้คุณช่วยถือเป้าซ้อมต่ออีกหน่อย พลอยยื่นสมุดแผนไฟต์มาและขอคุยเป็นการส่วนตัว"},
  {choice:[{t:"อยู่ซ้อมกับฟ้า",fx:G=>{add(G,"fah","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"sad",t:"…งั้นพี่ไปวางแผนเอง"}]},{t:"ไปคุยกับพลอย",fx:G=>{add(G,"ploy","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"sad",t:"เป้าซ้อมก็ถือเองได้! …แต่ฟ้านึกว่านายจะอยู่"}]}]}]}
);

// The replacement bouts have their own exchange, including a first-fight aftermath.
const prodigyMatch=(G,b)=>G.season>=2&&PROD_PAIRS[b.a]===b.b&&inCamp(G,b.a)&&G.F[b.b];
function prodigyFightScene(G,b){if(!prodigyMatch(G,b))return null;if(b.a==="mali"||b.a==="kati"||(b.a==="fah"&&byFree(G))){if(b.a==="fah")G.seen.prod_face_fah=true;return byFightScene(G,b);}const fah=b.a==="fah",key=`prod_face_${b.a}`;const first=!G.seen[key];G.seen[key]=true;
 return fah?[
  {n:"nar",t:first?"ฟ้าขึ้นเวทีฝั่งศิริชัย ใบหยกยืนอยู่ฝั่งพยัคฆ์ทองในชุดที่ฟ้าเคยใส่ โค้ชเกรียงไกรเฝ้ามองจากข้างเวที":"ฟ้ากับใบหยกกลับมาเจอกันอีกครั้ง คราวนี้ทั้งคู่รู้ทางกันดี"},
  {n:"npc",who:"ใบหยก",t:first?"โค้ชบอกว่าฉันต้องชกให้เหมือนเธอถึงจะได้ขึ้นเวที":"วันนี้ฉันจะชกแบบของฉันเอง ไม่ใช่แบบที่โค้ชสั่ง"},
  {n:"fah",f:"angry",l:"fight",t:first?"ไม่ต้องเป็นฟ้าคนใหม่หรอก เป็นใบหยกแล้วชกให้สุดก็พอ!":"ดี! งั้นมาดูกันว่าใครซ้อมหนักกว่ากัน!"}]:[
  {n:"nar",t:first?"พลอยเดินขึ้นเวทีด้วยเข่าที่หายดี เพชรายืนในมุมค่ายเก่าซึ่งครั้งหนึ่งเป็นของเธอ":"พลอยกับเพชรากลับมาเผชิญหน้ากันกลางเวที"},
  {n:"npc",who:"เพชรา",t:first?"เขาบอกให้ฉันแทนที่พี่ แต่ไม่เคยถามว่าฉันอยากเป็นใคร":"ฉันจำทุกคำที่พี่บอกหลังไฟต์ก่อน ครั้งนี้ฉันพร้อมแล้ว"},
  {n:"ploy",f:"angry",l:"fight",t:first?"เธอไม่ต้องแทนใคร แสดงมวยของตัวเองให้ฉันดู":"งั้นแสดงให้เห็นอีกครั้ง ว่าเธอชกเพื่อตัวเอง"}];}
function prodigyResultScene(G,b,win){if(!prodigyMatch(G,b))return null;const key=`prod_result_${b.a}`;if(b.a==="mali"||b.a==="kati"||G.seen[key]){const r=byResultScene(G,b,win);prodCount(G,b.a);return r;}G.seen[key]=true;prodCount(G,b.a);const fah=b.a==="fah";
 return fah?[
  {n:"nar",t:"หลังเสียงระฆัง ฟ้ากับใบหยกยืนหอบอยู่คนละมุม ก่อนเดินเข้ามาชนถุงมือกัน"},
  {n:"fah",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"เห็นไหม ฟ้าชนะโดยไม่ต้องเลิกยิ้ม! แต่ไฟต์หน้าเอาใหม่นะ ใบหยก":"วันนี้นายดีกว่า ฟ้าจะกลับไปซ้อมใหม่ แล้วเจอกันอีก!"},
  {n:"npc",who:"ใบหยก",t:"หลังจากนี้ฉันจะชกในชื่อของตัวเอง …ขอบใจที่บอกวันนั้น"},
  {n:"fah",f:"happy",l:"fight",t:"เลิกทำหน้าเคร่งแล้วไปกินข้าวกับพวกเราสิ ค่ายศิริชัยเลี้ยง!"}]:[
  {n:"nar",t:"พลอยก้มแตะเข่าตัวเอง แล้วหันไปมองเพชราที่ยืนรออยู่กลางเวที"},
  {n:"ploy",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"ฉันกลับมาได้แล้ว แต่เธอก็ชกดี ไม่ต้องเป็นเงาของฉัน":"ฉันแพ้วันนี้ แต่เข่าฉันไม่ใช่ข้ออ้าง เธอชนะด้วยฝีมือตัวเอง"},
  {n:"npc",who:"เพชรา",t:"ฉันคิดว่าถ้าพี่กลับมา ฉันจะไม่มีที่ยืน …ตอนนี้รู้แล้วว่าเวทีมีที่ให้เราทั้งคู่"},
  {n:"ploy",f:"happy",l:"fight",t:"จำไว้นะ นัดหน้าเรายังเป็นคู่แข่งกัน ลงเวทีแล้วค่อยคุยกัน"}];}

// ===== v1.89.25: Baiyok leaves Golden Tiger and fights in white, unattached — she keeps coming back (visits, Fah's rematch letters, Mali's yearly grudge) · Petchara stays Golden Tiger and gets her own exchanges with Kati =====
const PROD_PAIRS={fah:"prod_B",mali:"prod_B",ploy:"prod_A",kati:"prod_A"};
const prodN=(G,a)=>((G.flags||{}).prodN||{})[a]||0;
const byPick=(G,L)=>L[((G.season||1)*3+prodN(G,"fah")+prodN(G,"mali"))%L.length];
function byFightScene(G,b){const free=byFree(G),n=prodN(G,b.a),me=b.a;G.flags=G.flags||{};
  if(me==="mali"){
    if(n===0)return free?[{n:"nar",t:"มะลิเจอใบหยกในชุดขาวเป็นครั้งแรกกลางเวที คนดูทั้งสนามหันไปมองชุดที่ไม่มีลายเสือ"},
        {n:"mali",f:"happy",l:"fight",t:"พี่ใบหยกชุดขาว! เท่มากเลยค่ะ …แต่หนูไม่ยอมแพ้เพราะชุดสวยหรอกนะ!"},{n:"npc",who:"ใบหยก",t:"ไม่ต้องยอม ชกมาให้เต็มที่"}]
      :[{n:"nar",t:"มะลิกับใบหยกเจอกันครั้งแรกกลางเวที ใบหยกไม่มองหน้าคู่ชกเลย สายตาจ้องไปที่มุมของโค้ชเกรียงไกร"},
        {n:"mali",f:"angry",l:"fight",t:"หนูอยู่ตรงนี้ค่ะ! มองหนูสิ! คู่ชกของพี่คือหนู ไม่ใช่โค้ช!"},{n:"npc",who:"ใบหยก",t:"…โค้ชบอกว่าเธอเตะต่ำบ่อย ให้ตัดขาให้ได้"}];
    if(n===1)return [{n:"mali",f:"happy",l:"fight",t:"ครั้งที่แล้วพี่ใบหยกยังไม่ยิ้มเลย ครั้งนี้หนูจะลองใหม่!"},{n:"npc",who:"ใบหยก",t:free?"…ลองดูสิ":"ยิ้มบนเวทีไม่มีในตำรา"}];
    if(n===2)return [{n:"npc",who:"ใบหยก",t:"ฉันดูเทปเธอทุกคืน …ไม่ใช่เพราะใครสั่ง ฉันอยากดูเอง"},{n:"mali",f:"flustered",l:"fight",t:"ดะ ดูทุกคืนเลยเหรอคะ!? หนูเขินนะ!"}];
    return byPick(G,[
      [{n:"mali",f:"happy",l:"fight",t:"เจอกันอีกแล้ว! ปีนี้หนูมีเตะต่ำแบบใหม่มาด้วยนะ"},{n:"npc",who:"ใบหยก",t:free?"ฉันรู้ เห็นตอนเธอซ้อมที่ค่ายวันอาทิตย์":"ฉันรู้ ฉันดูเทปมาแล้ว"},{n:"mali",f:"pout",l:"fight",t:"อ๊ะ! ขี้โกง!"}],
      free?[{n:"npc",who:"ใบหยก",t:"มะลิ …ชนะหรือแพ้ วันนี้ไปกินข้าวด้วยกันไหม"},{n:"mali",f:"happy",l:"fight",t:"ไปค่ะ! คนแพ้เลี้ยงนะ!"}]
        :[{n:"npc",who:"ใบหยก",t:"วันนี้โค้ชไม่ได้มา ฉันเลยไม่รู้ว่าต้องมองตรงไหน"},{n:"mali",f:"happy",l:"fight",t:"ก็มองหนูไงคะ! ง่ายจะตาย!"}],
      [{n:"mali",f:"angry",l:"fight",t:"พี่ใบหยก วันนี้ห้ามออมมือนะ!"},{n:"npc",who:"ใบหยก",t:"ฉันไม่เคยออมมือ"}]]);}
  if(me==="fah"){
    if(free&&!G.flags.byWhite){G.flags.byWhite=1;return [{n:"nar",t:"ใบหยกขึ้นเวทีในชุดขาวทั้งชุด ไม่มีลายเสือ ไม่มีโลโก้ค่าย มุมของเธอมีแค่ผ้าขนหนูผืนเดียว"},
        {n:"npc",who:"ใบหยก",t:"นี่คือชุดของฉัน ฟ้า ดูให้ดี"},{n:"fah",f:"happy",l:"fight",t:"สวยกว่าชุดดำเยอะ! แต่ฟ้าไม่ออมมือนะ!"}];}
    if(!free)return null;
    return byPick(G,[
      [{n:"npc",who:"ใบหยก",t:"ฉันซ้อมเตะซ้ายเพิ่มวันละร้อย เพราะเธอเลยนะ"},{n:"fah",f:"angry",l:"fight",t:"งั้นฟ้าเพิ่มวันละสองร้อย!"}],
      [{n:"npc",who:"ใบหยก",t:"ยายฉันมาดูวันนี้ นั่งแถวหน้า …อย่าทำให้ฉันขายหน้านะ"},{n:"fah",f:"happy",l:"fight",t:"ฟ้าจะให้ยายเธอได้ดูไฟต์ที่ดีที่สุดไง!"}],
      [{n:"npc",who:"ใบหยก",t:"ชกกับเธอกี่ครั้งก็ไม่เบื่อเลย"},{n:"fah",f:"happy",l:"fight",t:"ก็เพราะเธอสนุกไง ติดมาจากฟ้านั่นแหละ!"}]]);}
  if(me==="kati"){
    if(n===0)return [{n:"nar",t:"เพชราขึ้นเวทีในชุดดำขลิบทองแบบเดียวกับที่พลอยเคยใส่ เถ้าแก่เสือนั่งแถวหน้าสุด คาบซิการ์ไว้ไม่จุด"},
      {n:"npc",who:"เพชรา",t:"เธอคือคู่ปรับของพี่พลอยสินะ …ฉันต้องแทนทุกอย่างของพี่เขา รวมถึงคู่ปรับด้วย"},{n:"kati",f:"angry",l:"fight",t:"หนูไม่ใช่ตำแหน่งให้ใครมาแทนนะคะ! ชกในชื่อตัวเองสิคะ!"}];
    const L=[[{n:"npc",who:"เพชรา",t:"เถ้าแก่บอกว่าถ้าแพ้เธออีก ฉันต้องตัดผม"},{n:"kati",f:"surprised",l:"fight",t:"เอ๊ะ! งั้น… หนูจะชกเต็มที่ แต่หลังไฟต์จะช่วยพูดกับเถ้าแก่ให้นะคะ"}],
      [{n:"npc",who:"เพชรา",t:"ปีนี้ฉันขึ้นชกมายี่สิบไฟต์ ทุกไฟต์ฉันคิดว่าจะได้เจอเธอ"},{n:"kati",f:"happy",l:"fight",t:"หนูก็รอเหมือนกันค่ะ"}]];
    if(free)L.push([{n:"npc",who:"เพชรา",t:"ฉันเห็นใบหยกไปซ้อมที่ค่ายเธอ …ที่นั่นเป็นยังไง"},{n:"kati",f:"happy",l:"fight",t:"ชนะหนูก่อนสิคะ แล้วหนูจะเล่าให้ฟัง!"}]);
    return L[n%L.length];}
  return null;}
function byResultScene(G,b,win){const me=b.a,W=win==="A",n=prodN(G,me),free=byFree(G);
  if(me==="mali"){
    if(n===0)return W?[{n:"npc",who:"ใบหยก",t:"…เธอชกไปหัวเราะไป ทั้งที่โดนสวนเต็มหน้า ฉันไม่เข้าใจ"},{n:"mali",f:"happy",l:"fight",t:"เพราะสนุกไงคะ! ครั้งหน้ามาลองหัวเราะด้วยกันนะ"}]
      :[{n:"mali",f:"sad",l:"fight",t:"แพ้แล้ว… แต่พี่ใบหยกเก่งจริง ๆ ครั้งหน้าหนูจะเอาคืน!"},{n:"npc",who:"ใบหยก",t:"ครั้งหน้า …ฉันจะรอ"}];
    return W?(n%2?[{n:"npc",who:"ใบหยก",t:"เตะต่ำนั่น ปีหน้าฉันจะหาทางแก้ให้ได้"},{n:"mali",f:"happy",l:"fight",t:"หนูก็จะหาทางแก้ทางที่พี่แก้อีกที!"}]
        :[{n:"npc",who:"ใบหยก",t:free?"…ขอบคุณที่ชนะแบบไม่ดูถูกกัน":"แพ้อีกแล้ว โค้ชคงไม่พอใจ"},{n:"mali",f:"happy",l:"fight",t:free?"หนูไม่เคยดูถูกพี่เลยค่ะ!":"งั้นมาซ้อมที่ค่ายหนูสิคะ ไม่มีใครดุ!"}])
      :(n%2?[{n:"mali",f:"happy",l:"fight",t:"พี่ใบหยกยิ้มแล้ว! หนูเห็นนะ ตอนกรรมการชูมือ!"},{n:"npc",who:"ใบหยก",t:"…ไม่ได้ยิ้ม"}]
        :[{n:"mali",f:"happy",l:"fight",t:"แพ้อีกแล้ว แต่หนูได้ท่าใหม่จากพี่มาตั้งสองท่า!"},{n:"npc",who:"ใบหยก",t:"เอาไปใช้ให้ดีกว่าฉันนะ"}]);}
  if(me==="fah"){if(!free)return null;
    return W?[{n:"fah",f:"happy",l:"fight",t:"ฟ้าชนะ! คนแพ้ไปซื้อหมูปิ้งนะ!"},{n:"npc",who:"ใบหยก",t:"สิบไม้ …แล้วฉันจะซ้อมเพิ่มสิบยก"}]
      :[{n:"fah",f:"pout",l:"fight",t:"วันนี้เธอดีกว่าจริง ๆ …แต่ฟ้าไม่เศร้านะ! ฟ้าจะกลับไปซ้อม!"},{n:"npc",who:"ใบหยก",t:"เธอสอนให้ฉันสนุก วันนี้ฉันสนุกจริง ๆ นะ ฟ้า"}];}
  if(me==="kati")return W?[{n:"npc",who:"เพชรา",t:"…พยัคฆ์ทองไม่แพ้ซ้ำสองหรอก จำไว้"},{n:"kati",f:"happy",l:"fight",t:"หนูจะจำไว้ค่ะ แล้วจะรอทุกครั้งเลย"}]
    :[{n:"kati",f:"happy",l:"fight",t:"เพชราเก่งขึ้นทุกครั้งเลยค่ะ"},{n:"npc",who:"เพชรา",t:"ก็เพราะฉันวิ่งตามเธอมาตลอดไง"}];
  return null;}
const prodCount=(G,a)=>{G.flags=G.flags||{};const P=G.flags.prodN=G.flags.prodN||{};P[a]=(P[a]||0)+1;G.flags.prodLast=absWeek(G);};

/* the night she leaves: after she has met our camp twice (or the first Fah bout), or a season after she appeared */
const byMet=G=>prodN(G,"fah")+prodN(G,"mali");
EVENTS.push(
 {id:"by_leave",pri:3,look:"casual",bg:"night",when:G=>!!(G.prodigy&&G.prodigy.B&&G.F[G.prodigy.B])&&!byFree(G)&&(G.season||1)>=2&&G.flags.fahJoinedAbs!=null
    &&(G.flags.tgAbs!=null?/* v1.91.230 (Man): inside the Golden Tiger arc she leaves only after the reckoning with Fah */!!G.flags.tgEnd&&absWeek(G)>=(G.flags.tgEndAbs||0)+3:byMet(G)>=3&&absWeek(G)>=G.flags.fahJoinedAbs+20&&absWeek(G)>=((G.flags.prodLast||0)+2)||absWeek(G)>=G.flags.fahJoinedAbs+52),steps:[ /* v1.91.228 (Man): "Baiyok left before I knew who she was" — she now needs three meetings in the ring and at least 20 weeks after her debut (a year at most) */
  {n:"nar",t:"ข่าวสะพัดทั้งตลาดตั้งแต่เช้า ใบหยกเดินออกจากค่ายพยัคฆ์ทองกลางวงซ้อม ทิ้งชุดดำขลิบทองพับไว้บนเวที"},
  {inject:G=>G.flags.tgEnd?[{n:"nar",t:G.flags.tgEnd==="won"?"สามสัปดาห์หลังศึกปิดบัญชี เพชราเลือกอยู่ต่อเป็นกัปตันพยัคฆ์ทอง ส่วนใบหยกเลือกอีกทาง":"แม้พยัคฆ์ทองจะชนะศึกปิดบัญชี ใบหยกก็ตัดสินใจแล้ว เพชราเลือกอยู่ต่อเป็นกัปตัน ส่วนใบหยกเลือกอีกทาง"},{n:"npc",who:"เพชรา",t:"(หน้าค่ายพยัคฆ์ทอง) ฉันไม่ห้ามหรอก ใบหยกชกกับฟ้ามาสองครั้ง ฉันเห็นหน้าเธอตอนจบ …เธอไม่ได้อยากชนะแบบเดิมอีกแล้ว"}]:[]},
  {n:"npc",who:"เถ้าแก่เสือ ค่ายพยัคฆ์ทอง",t:"(ให้สัมภาษณ์หน้าค่าย) เด็กที่ผมเลี้ยงมากับมือ… ออกไปแล้วก็ห้ามใช้ชื่อพยัคฆ์ทองอีก ไปไหนก็ไปเถอะ"},
  {n:"nar",t:"คืนนั้นฝนปรอย มีคนยืนอยู่ใต้ไฟหน้าประตูค่ายศิริชัย ผมสีเงินมัดสูง ชุดขาวทั้งชุด ถือกระเป๋านวมใบเดียว"},
  {fx:G=>{G.flags.byFree=absWeek(G);fixProdigies(G);}},
  {n:"npc",who:"ใบหยก",t:"ฉันไม่ได้มาขอเข้าค่าย …แค่อยากบอกใครสักคนว่าวันนี้ฉันออกมาแล้ว"},
  {inject:G=>inCamp(G,"fah")?[{n:"fah",f:"surprised",l:"casual",t:"ใบหยก!? ชุดขาว… ไม่มีลายเสือเลย!"},{n:"npc",who:"ใบหยก",t:"ชุดแรกที่ฉันเลือกเอง ไม่มีใครสั่ง"},{n:"fah",f:"happy",l:"casual",t:"เหมาะกว่าชุดดำตั้งเยอะ!"}]:[]},
  {n:"coach",t:"แล้วต่อจากนี้จะซ้อมที่ไหนล่ะหนู"},
  {n:"npc",who:"ใบหยก",t:"ตอนเช้าวิ่งกับเตะกระสอบที่ลานวัดริมน้ำ ตอนบ่ายขอฝากซ้อมตามยิม เดือนนี้ยิมมวยสากลแถวช้างเผือก เดือนหน้าค่ายเล็ก ๆ ที่แม่ริม"},{n:"npc",who:"ใบหยก",t:"ค่าตัวสามปีฉันเก็บไว้หมด จ่ายค่าฝากซ้อมเองได้ …ฉันอยากเรียนมวยของหลาย ๆ ที่ แล้วค่อยรู้ว่าแบบไหนเป็นของฉันจริง ๆ"},{n:"coach",t:"เด็กคนนี้มีแผนมากกว่าผู้ใหญ่บางคนอีก"},
  {choice:[
   {t:"บอกว่าเวทีที่นี่ว่างทุกเช้าวันอาทิตย์ มาใช้ได้",fx:G=>{G.flags.byRing=1;},then:[{n:"npc",who:"ใบหยก",t:"…ฉันจะมาก่อนทุกคนตื่น แล้วจะเก็บเวทีให้สะอาดกว่าเดิม"},{n:"coach",t:"เด็กคนนี้พูดน้อยแต่พูดจริง ครูชอบ"}]},
   {t:"ชวนเข้าค่ายศิริชัยเลย",fx:G=>{G.flags.byAsked=1;},then:[{n:"npc",who:"ใบหยก",t:"ขอบคุณ …แต่ถ้าฉันเข้าค่ายไหนตอนนี้ ก็แค่เปลี่ยนคนสั่ง ฉันอยากรู้ก่อนว่ามวยของฉันจริง ๆ หน้าตาเป็นยังไง"}]},
   {t:"(ยื่นร่มให้ ไม่พูดอะไร)",then:[{n:"nar",t:"ใบหยกรับร่มไว้ มองอยู่นาน แล้วโค้งให้เล็กน้อยก่อนเดินหายไปในสายฝน"}]}]},
  {n:"nar",t:"(ใบหยกออกจากพยัคฆ์ทอง · ต่อจากนี้ชกในนามนักมวยอิสระ ฝากซ้อมตามยิมต่าง ๆ · ยังเจอกันบนเวทีได้เหมือนเดิม)"}]});

/* visits: five story beats, then short drop-ins every ~10 weeks for as long as the save runs */
const BY_GAP=[3,6,7,8,9],BY_DROP_GAP=10;
function byVisitSteps(G){const F=G.flags,fah=inCamp(G,"fah"),mali=inCamp(G,"mali");
  const V=[
   ()=>fah&&[{n:"nar",bg:"gym",t:"ตีห้าครึ่ง เสียงเตะกระสอบดังมาจากโรงยิม ใบหยกซ้อมอยู่คนเดียวมาเป็นชั่วโมงแล้ว รองเท้าวางเรียงชิดผนังเรียบร้อย"},
     {n:"fah",f:"surprised",l:"casual",t:"ใบหยก! ซ้อมก่อนข้าวเช้าอีกแล้วเหรอ ที่พยัคฆ์ทองก็งี้ ที่นี่เขากินข้าวก่อนนะ!"},{n:"npc",who:"ใบหยก",t:"ฉันไม่หิว"},
     {n:"nar",t:"ท้องของใบหยกร้องดังลั่นโรงยิม"},{n:"fah",f:"happy",l:"casual",t:"เห็นไหม! ไปเลย โจ๊กป้าแต๋วรออยู่"},
     ...(inCamp(G,"kati")?[{n:"kati",f:"happy",l:"casual",t:"หนูตักไข่เยี่ยวม้าเพิ่มให้นะคะ ใครมาซ้อมที่ค่ายต้องกินให้อิ่มค่ะ"}]:[]),
     {n:"nar",t:"ใบหยกนั่งกินโจ๊กหลังตรงเหมือนรอคำสั่ง ฟ้าเลยเอาช้อนเคาะหัวเบา ๆ ให้เลิกเกร็ง"},{n:"npc",who:"ใบหยก",t:"…ที่ค่ายเก่า ข้าวเช้ามีเวลาสิบนาที ห้ามคุย"},
     {choice:[{t:"ที่นี่คุยได้ กินช้า ๆ",fx:G2=>{G2.F.fah.morale=Math.min(100,(G2.F.fah.morale||0)+3);},then:[{n:"npc",who:"ใบหยก",t:"ช้า… ฉันไม่รู้ว่าต้องกินช้าแค่ไหน"},{n:"fah",f:"happy",l:"casual",t:"ช้าเท่าที่อยากคุยไง!"}]},
       {t:"เล่าให้ฟังหน่อย เช้านี้ซ้อมอะไรมา",then:[{n:"npc",who:"ใบหยก",t:"เตะซ้ายสามร้อย ขวาสามร้อย …ไม่มีใครนับให้ ฉันเลยนับเอง"},{n:"coach",t:"พรุ่งนี้ฉันนับให้เอง"}]}]}],
   ()=>mali&&[{n:"nar",bg:"ring",t:"หลังเลิกซ้อม มะลิยืนเท้าสะเอวกลางเวที ใบหยกยืนอยู่อีกฝั่ง ทั้งค่ายมามุงดู"},
     {n:"mali",f:"angry",l:"train",t:"พี่ใบหยก! ชกกับหนูมาตั้งหลายครั้ง ยังไม่เคยยิ้มบนเวทีเลยสักครั้ง วันนี้หนูจะทำให้ยิ้มให้ได้!"},
     {n:"npc",who:"ใบหยก",t:"ยิ้มแล้วชนะเหรอ"},{n:"mali",f:"happy",l:"train",t:"ไม่รู้ค่ะ! แต่แพ้แล้วยังสนุกได้นะ หนูแพ้พี่ฟ้ามาตั้งหลายที ยังสนุกทุกครั้งเลย"},
     ...(fah?[{n:"fah",f:"pout",l:"casual",t:"เดี๋ยว ๆ ทำไมลากฟ้าเข้ามาด้วย!"}]:[]),
     {n:"nar",t:"สปาร์สามยกด้วยนวมใหญ่ มะลิเตะต่ำแล้วหัวเราะทุกครั้งที่โดนสวน ใบหยกชะงักไปหลายจังหวะเหมือนไม่รู้จะทำหน้ายังไง"},
     {choice:[{t:"ให้ใบหยกลองรำไหว้ครูแบบของตัวเอง",then:[{n:"nar",t:"ใบหยกยืนนิ่งอยู่นาน แล้วยกมือพนมช้า ๆ… เป็นท่าที่ไม่เหมือนพยัคฆ์ทอง ไม่เหมือนฟ้า มะลิปรบมือดังที่สุด"},{n:"npc",who:"ใบหยก",t:"…ท่านี้ยายสอนฉัน ตั้งแต่ก่อนเข้าค่าย"}]},
       {t:"ให้ทั้งคู่ต่อยกระสอบแข่งกันจนกว่าจะมีคนหัวเราะ",fx:G2=>{G2.F.mali.morale=Math.min(100,(G2.F.mali.morale||0)+5);},then:[{n:"nar",t:"ยกที่ห้า มะลิสะดุดเชือกตัวเองล้มก้นกระแทก ใบหยกหลุดหัวเราะออกมาเป็นครั้งแรก ก่อนรีบเอามือปิดปาก"},{n:"mali",f:"happy",l:"train",t:"เห็นนะ! เห็นแล้ว! พี่ใบหยกยิ้มแล้ว!"}]}]}],
   ()=>[{n:"nar",bg:"camp",t:"สองวันก่อนไฟต์ของใบหยกที่เวทีอำเภอ เธอมายืนรออยู่หน้าค่าย ในมือมีใบสมัครที่ช่อง 'พี่เลี้ยงมุม' ยังว่างอยู่"},
     {n:"npc",who:"ใบหยก",t:"กติกาบอกว่าต้องมีคนอยู่มุม ฉันไม่มีใคร …ขอยืมคนสักคนได้ไหม แค่ยืนเฉย ๆ ก็ได้"},
     {choice:[{t:"ส่งครูแดงไปเป็นมุมให้",then:[{n:"coach",t:"ยืนเฉย ๆ ครูทำไม่เป็นหรอกนะ ครูเป็นแต่ตะโกน"},{n:"nar",t:"คืนไฟต์ ครูแดงตะโกนจนเสียงแหบ ใบหยกชนะคะแนน แล้วหันมาโค้งให้มุมของตัวเองเป็นครั้งแรกในชีวิต"}]},
       ...(fah?[{t:"ให้ฟ้าไปเป็นมุม",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"ได้เลย! ฟ้าจะถือผ้าเย็นให้ แล้วเต้นให้ตอนชนะด้วย!"},{n:"nar",t:"ฟ้าเต้นจริง ทั้งที่ใบหยกแพ้คะแนน"},{n:"npc",who:"ใบหยก",t:"แพ้แล้วยังมีคนเต้นให้ด้วย… แปลกดี"}]}]:[]),
       {t:"ไปยืนมุมให้เอง",then:[{n:"nar",t:"คุณยืนมุมแดงข้างนักมวยที่ไม่ใช่คนของค่าย ระหว่างยกใบหยกถามสั้น ๆ ว่า 'ต้องทำยังไง' คุณตอบสั้น ๆ ว่า 'ชกแบบของเธอ' ยกสุดท้ายเธอชนะน็อก"},{n:"npc",who:"ใบหยก",t:"คำนั้นคำเดียว …ฉันรอมานานแล้ว"}]}]}],
   ()=>[{n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"รถเก๋งสีทองจอดขวางประตูค่าย เถ้าแก่เสือลงมาพร้อมซองหนาเตอะ ใบหยกที่กำลังช่วยถือเป้าซ้อมอยู่ชะงักทันที"},
     {n:"npc",who:"เถ้าแก่เสือ",t:"กลับบ้านได้แล้ว ใบหยก ค่าตัวสามเท่า ชุดดำตัวใหม่ตัดไว้ให้แล้ว โค้ชเกรียงไกรก็ไล่ออกไปแล้วด้วย"},
     {n:"npc",who:"ใบหยก",t:"เถ้าแก่ไม่ได้ไล่โค้ชเพราะฉัน เถ้าแก่ไล่เพราะเขาแพ้"},
     {n:"npc",who:"เถ้าแก่เสือ",t:"ค่ายศิริชัยนี่ชอบเก็บของเหลือจากผมจริง ๆ นะ ทั้งพลอย ทั้งฟ้า ตอนนี้ยังจะเอาใบหยกอีก"},
     ...(fah?[{n:"fah",f:"angry",l:"casual",t:"ฟ้าไม่ใช่ของเหลือ! ใบหยกก็ไม่ใช่!"}]:[]),...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"เถ้าแก่ยังพูดแบบเดิมไม่เปลี่ยนเลยนะ"}]:[]),
     {choice:[{t:"ใบหยกไม่ใช่ของใคร เธอตัดสินใจเอง",then:[{n:"npc",who:"ใบหยก",t:"ฉันไม่กลับ ฉันชกในชื่อใบหยก ไม่ใช่ในชื่อเสือ"},{n:"nar",t:"เถ้าแก่เสือหัวเราะเสียงดัง โยนซองขึ้นรถ แล้วขับออกไปจนฝุ่นตลบ"},{n:"npc",who:"เถ้าแก่เสือ",t:"ดี! งั้นเจอกันบนเวที เด็กพยัคฆ์ทองทุกคนจะรอล้มเธอ!"}]},
       {t:"ถ้าเถ้าแก่อยากได้ตัวคืน ก็ชนะเธอบนเวทีให้ได้ก่อนสิ",then:[{n:"npc",who:"เถ้าแก่เสือ",t:"ฮ่า! เพชรา ได้ยินไหม! ปีนี้มีงานให้ทำแล้ว"},{n:"npc",who:"ใบหยก",t:"เพชราไม่ใช่ศัตรูของฉัน …แต่ถ้าเจอบนเวที ฉันไม่ถอย"}]}]},
     {n:"npc",who:"ใบหยก",t:"…ขอโทษที่พาเรื่องมาถึงค่าย"},{n:"coach",t:"ค่ายนี้เจอเถ้าแก่คนนี้มาตั้งแต่ปีแรก ชินแล้ว"}],
   ()=>fah&&[{n:"nar",bg:"river",t:"ริมแม่น้ำหลังค่าย ใบหยกนั่งพันผ้าพันมือสีขาวที่เปื่อยจนเป็นขุย ฟ้านั่งข้าง ๆ ถือถุงกระดาษ"},
     {n:"fah",f:"flustered",l:"casual",t:"นี่! ไม่ได้ซื้อให้หรอกนะ แค่… ร้านเขาลดราคา"},
     {n:"nar",t:"ในถุงเป็นผ้าพันมือสีขาวขลิบทองม้วนใหม่ ปลายผ้าปักตัวอักษรเล็ก ๆ ว่า ใบหยก"},
     {n:"npc",who:"ใบหยก",t:"…ทำไมปักชื่อฉัน"},{n:"fah",f:"happy",l:"casual",t:"ก็ไม่อยากให้ใครเรียกเธอว่าฟ้าคนใหม่อีกไง เธอเป็นใบหยกคนเดียว"},
     {n:"npc",who:"ใบหยก",t:"ฉันเลือกสีขาวเพราะมันไม่มีลายอะไรเลย คิดว่าวันหนึ่งจะเขียนลายของตัวเองลงไป …ตอนนี้มีลายแรกแล้ว"},
     {choice:[{t:"(นั่งฟังเงียบ ๆ ปล่อยให้สองคนคุยกัน)",fx:G2=>add(G2,"fah","bond",3),then:[{n:"nar",t:"ฟ้ากับใบหยกนั่งเถียงกันจนดึกว่าใครเตะไวกว่าตอนเป็นเด็กฝึก จนน้ำค้างลง"}]},
       {t:"ถามว่าปีหน้าอยากชกกับใครที่สุด",then:[{n:"npc",who:"ใบหยก",t:"ฟ้า …แล้วก็มะลิ แล้วก็ทุกคนที่ค่ายนี้ ฉันอยากแพ้ให้ค่ายนี้ทีละคน แล้วชนะคืนทีละคน"},{n:"fah",f:"angry",l:"casual",t:"ห้ามชนะคืนนะ!"}]}]},
     {n:"nar",t:"(ใบหยกจะแวะมาค่ายเป็นระยะ และส่งจดหมายนัดล้างตากับฟ้าปีละสองครั้ง)"}]];
  const D=[
   ()=>[{n:"nar",bg:"camp",t:"หน้าประตูค่ายมีถุงมะม่วงวางอยู่ พร้อมโน้ตลายมือเรียบกริบ: 'จากลานวัดริมน้ำ ใบหยก'"},{n:"coach",t:"เด็กคนนี้ไม่เคยเคาะประตู วางของแล้วก็ไปทุกที"},{fx:G2=>{for(const f of roster(G2))f.morale=Math.min(100,(f.morale||0)+2);}},{n:"nar",t:"(กำลังใจทุกคน +2)"}],
   ()=>[{n:"nar",bg:"camp",t:"หนังสือพิมพ์ท้องถิ่นลงข่าว 'นักมวยไร้สังกัดชุดขาว ชนะรวด' รูปประกอบเป็นใบหยกยืนข้างเวที ด้านหลังมีป้ายค่ายศิริชัยเบลอ ๆ"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"ดังแล้ว! แต่ทำไมรูปมีป้ายค่ายเราด้วย… อ๋อ ก็มาซ้อมที่นี่ทุกอาทิตย์นี่นา"}]:[]),{fx:G2=>{G2.rep+=.5;}},{n:"nar",t:"(ชื่อเสียงค่าย +0.5)"}],
   ()=>fah&&[{n:"nar",bg:"gym",t:"ฝนตกหนักทั้งคืน ใบหยกมาหลบฝนที่โรงยิม ทุกคนเลยนั่งดูเทปไฟต์เก่าด้วยกัน มีไฟต์ตอนที่ฟ้ากับใบหยกยังเป็นเด็กฝึก"},
     {n:"npc",who:"ใบหยก",t:"ไฟต์นั้นฉันแพ้ …แต่จำได้ว่าเป็นครั้งแรกที่มีคนตะโกนเชียร์ชื่อฉัน คนนั้นคือฟ้า"},{n:"fah",f:"flustered",l:"casual",t:"จำไม่ได้ซะหน่อย!"}],
   ()=>[{n:"nar",bg:"gym",t:"ใบหยกแวะมาขอสปาร์ตอนเย็น ซ้อมกับคนในค่ายจนครบสามยก ก่อนกลับยังช่วยเก็บเป้าซ้อมเข้าที่ทุกอัน"},{n:"npc",who:"ใบหยก",t:"ขอบคุณที่ให้ยืมเวที ครั้งหน้าฉันจะเอาน้ำแข็งมาเอง"},
     ...(mali?[{n:"mali",f:"happy",l:"train",t:"ครั้งหน้าเอาไอติมมาด้วยนะคะ!"}]:[])],
   /* v1.91.428 (Man): Baiyok's everyday side — a second-hand film camera, a menu she can't choose from, a bicycle she never learned to ride */
   ()=>[{n:"nar",bg:"camp",t:"ใบหยกแวะมาพร้อมกล้องฟิล์มมือสองจากตลาดนัด ยืนถ่ายแมวที่นอนขดอยู่บนกระสอบทรายอยู่นาน กว่าจะกดชัตเตอร์"},
     {n:"npc",who:"ใบหยก",t:"รูปที่สิบเจ็ด ฉันยังเขียนเลขไว้หลังรูปทุกใบ …แต่ตอนนี้นับรูป ไม่ได้นับเตะแล้ว"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"ถ่ายแมวทำไม! มาถ่ายฟ้านี่ ฟ้าเท่กว่า!"},{n:"npc",who:"ใบหยก",t:"แมวไม่ขยับ เธอขยับตลอด"}]:[]),
     {n:"nar",t:"ก่อนกลับ ใบหยกเหน็บรูปใบหนึ่งไว้ที่ประตูค่าย เป็นรูปเป้าซ้อมเก่าที่ขาดตรงกลาง แสงเย็นส่องผ่านรูขาดพอดี"}],
   ()=>[{n:"nar",bg:"food",t:"ร้านก๋วยเตี๋ยวเรือปากซอย ใบหยกยืนมองป้ายเมนูนิ่งอยู่นาน คนข้างหลังสั่งไปแล้วสามคน"},
     {n:"npc",who:"ใบหยก",t:"ที่พยัคฆ์ทอง ข้าวทุกมื้อมีคนตักให้ ฉันไม่เคยต้องเลือกเอง"},
     ...(mali?[{n:"mali",f:"happy",l:"casual",t:"งั้นพี่ใบหยกหลับตาแล้วจิ้มเลยค่ะ~ จิ้มโดนอะไรก็กินอันนั้น!"},{n:"nar",t:"ใบหยกหลับตาจิ้มโดนเส้นเล็กน้ำตก กินหมดชาม แล้วจดลงสมุดเล่มเล็กว่า 'อร่อย ฉันเลือกเอง (มะลิช่วยจิ้ม)'"}]
       :[{n:"nar",t:"สุดท้ายใบหยกสั่งตามคนข้างหน้า กินหมดชาม แล้วจดลงสมุดเล่มเล็กว่า 'อร่อย ครั้งหน้าจะเลือกเอง'"}])],
   ()=>fah&&[{n:"nar",bg:"camp",t:"เย็นวันอาทิตย์ ฟ้าจับเบาะท้ายจักรยานคันเก่าของค่ายไว้ ใบหยกนั่งตัวแข็งอยู่บนอาน"},
     {n:"npc",who:"ใบหยก",t:"ตอนเด็กฉันวิ่งตามรถกระบะของค่ายทุกเช้า ไม่เคยมีใครให้ขี่จักรยาน"},
     {n:"fah",f:"happy",l:"casual",t:"มองข้างหน้า! อย่ามองเท้า! ฟ้าจับอยู่ ไม่ปล่อยหรอก!"},
     {n:"nar",t:"ฟ้าปล่อยมือตั้งแต่ครึ่งลาน ใบหยกปั่นไปจนสุดรั้วเองโดยไม่รู้ตัว แล้วหันกลับมาด้วยหน้าที่ไม่มีใครเคยเห็นมาก่อน"},
     {n:"npc",who:"ใบหยก",t:"…เธอโกหก"},{n:"fah",f:"happy",l:"casual",t:"ก็ขี่ได้แล้วไง! ยายฟ้าก็โกหกฟ้าแบบนี้แหละ!"}]];
  let k=F.byV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.byV=k;F.byNext=absWeek(G)+(BY_GAP[k]||BY_DROP_GAP);return s;}}}
  const d=F.byD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.byV=Math.max(k,V.length);F.byD=d+i+1;F.byNext=absWeek(G)+BY_DROP_GAP;return s;}}
  F.byNext=absWeek(G)+BY_DROP_GAP;return [{n:"nar",t:"ใบหยกแวะมาใช้เวทีตอนเช้ามืด แล้วกลับไปก่อนที่ใครจะตื่น"}];}
EVENTS.push(
 {id:"by_visit",pri:2,look:"casual",bg:"gym",when:G=>byFree(G)&&!!(G.prodigy&&G.F[G.prodigy.B])&&G.F[G.prodigy.B].camp!=="player"&&absWeek(G)>=(G.flags.byNext!=null?G.flags.byNext:G.flags.byFree+BY_GAP[0])&&!(G.F[G.prodigy.B].injury>0),
  steps:[{inject:G=>byVisitSteps(G)},{fx:G=>{delete G.seen.by_visit;}}]});

/* v1.89.27: Petchara stays Golden Tiger — she becomes its captain, keeps an eye on Kati, takes the boss's anger, and sends Kati a challenge letter every year */
const PC_GAP=[0,6,7,8],PC_DROP_GAP=11;
function pcVisitSteps(G){const F=G.flags,kati=inCamp(G,"kati"),ploy=inCamp(G,"ploy");
  const V=[
   ()=>[{n:"nar",bg:"market",t:"เที่ยงวัน เถ้าแก่เสือจัดงานเปิดป้ายใหม่กลางตลาด ทั้งผืนเป็นรูปเพชรา ใต้รูปเขียนว่า 'กัปตันพยัคฆ์ทอง'"},
     {n:"npc",who:"เถ้าแก่เสือ",t:"(พูดออกไมค์) ใครไปใครมาไม่สำคัญ! พยัคฆ์ทองมีเพชราคนเดียวก็พอ!"},
     {n:"nar",t:"เพชรายืนยิ้มให้กล้องกลางแดดมาเกือบสองชั่วโมง เหงื่อท่วมหน้า ไม่มีใครในค่ายยื่นน้ำให้เธอสักแก้ว"},
     ...(kati?[{n:"kati",f:"sad",l:"casual",t:"ยิ้มแบบนั้นหนูเคยเห็นค่ะ… เหมือนพี่พลอยตอนปีแรกเลย"}]:[]),
     ...(ploy?[{n:"ploy",f:"sad",l:"casual",t:"ป้ายนั้นเคยเป็นหน้าพี่… ยืนตากแดดแบบนี้ทุกงาน ไม่เคยมีใครถามสักคำว่าไหวไหม"}]:[]),
     {choice:[{t:"ซื้อน้ำเย็นไปให้เพชรา",mem:{ploy:"ตอนพี่อยู่ค่ายนั้น ไม่เคยมีใครทำแบบนี้ให้เลย… ขอบใจแทนเพชรานะ",kati:"พี่เพชราเล่าให้หนูฟังว่ามีคนเอาน้ำไปให้ หนูรู้เลยค่ะว่าใคร"},then:[{n:"nar",t:"เพชราดื่มรวดเดียวหมดขวด แล้วรีบซ่อนขวดเปล่าไว้ในกระเป๋านวมก่อนเถ้าแก่หันมา"},{n:"npc",who:"เพชรา",t:"…ขอบใจ อย่าบอกใครนะ"}]},
       {t:"เดินผ่านไป เรื่องของค่ายเขา",nk:1,then:[{n:"coach",t:"ดีแล้ว ค่ายใครค่ายมัน …แต่ฉันจำหน้าเด็กคนนั้นไว้แล้ว"}]}]}],
   ()=>kati&&[{n:"nar",bg:"camp",t:"เช้ามืด บนเนินหลังค่ายมีคนนั่งหลบอยู่หลังพุ่มไม้ ถือสมุดจดเล่มเล็ก ชุดดำขลิบทองโผล่ออกมาให้เห็นครึ่งตัว"},
     {n:"kati",f:"surprised",l:"train",t:"พี่เพชรา!? มาแอบดูหนูซ้อมเหรอคะ"},{n:"npc",who:"เพชรา",t:"เถ้าแก่สั่งให้มาจดว่าเธอซ้อมอะไร"},
     {n:"kati",f:"happy",l:"train",t:"งั้นลงมาดูใกล้ ๆ เลยสิคะ! มองจากบนเนินไม่เห็นเท้าหรอก"},
     {n:"nar",t:"เพชราลังเลอยู่นาน ก่อนเดินลงมายืนข้างเวที จดทุกท่าที่กะทิเตะ แต่พอกะทิพลาดล้ม เธอก็หลุดหัวเราะ"},
     {n:"npc",who:"เพชรา",t:"…เธอซ้อมแบบนี้ทุกวันเลยเหรอ ล้มแล้วยังมีคนหัวเราะด้วย"},
     {choice:[{t:"ชวนเพชราลองเตะเป้าด้วยกันสักยก",fx:G2=>{const k=G2.F.kati;k.morale=Math.min(100,(k.morale||0)+3);},then:[{n:"nar",t:"สองคนผลัดกันเตะเป้าที่ครูแดงถือจนเหงื่อท่วม ครูแดงบ่นว่าแขนจะหลุด แต่ไม่ยอมวางเป้า"},{n:"npc",who:"เพชรา",t:"ห้ามบอกเถ้าแก่ว่าฉันซ้อมกับศัตรู"},{n:"kati",f:"happy",l:"train",t:"หนูไม่ใช่ศัตรูค่ะ หนูเป็นคู่ปรับ!"}]},
       {t:"บอกเพชราว่าจดอะไรไปก็ได้ ค่ายเราไม่มีความลับ",then:[{n:"npc",who:"เพชรา",t:"ค่ายที่ไม่มีความลับ… ที่ค่ายฉัน แค่จะกินข้าวยังต้องขออนุญาต"}]}]}],
   ()=>prodN(G,"kati")>=1&&[{n:"nar",bg:"market",t:"ตลาดเช้าวันจันทร์ เถ้าแก่เสือยืนตะคอกเพชราอยู่หน้าร้านกาแฟ เสียงดังจนคนทั้งตลาดหันมามอง"},
     ...(ploy&&byFree(G)?[{n:"npc",who:"เถ้าแก่เสือ",t:"แพ้เด็กค่ายเล็กอีกแล้ว! พลอยก็ไป ใบหยกก็ไป เธอจะเป็นคนต่อไปเหรอ!"},{n:"npc",who:"เพชรา",t:"ฉันไม่ไปไหนค่ะ เถ้าแก่"}]:ploy?[{n:"npc",who:"เถ้าแก่เสือ",t:"แพ้เด็กค่ายเล็กอีกแล้ว! พลอยก็ย้ายไปแล้ว เธอจะเป็นคนต่อไปเหรอ!"},{n:"npc",who:"เพชรา",t:"ฉันไม่ไปไหนค่ะ เถ้าแก่"}]:[{n:"npc",who:"เถ้าแก่เสือ",t:"แพ้เด็กค่ายเล็กอีกแล้ว! ผมลงทุนกับเธอไปเท่าไหร่ รู้บ้างไหม!"},{n:"npc",who:"เพชรา",t:"…ขอโทษค่ะ เถ้าแก่"}]),/* v1.91.600: he only names the ones who have really left */
     ...(kati?[{n:"kati",f:"angry",l:"casual",t:"เถ้าแก่คะ! พี่เพชราชกดีมากนะคะ หนูเกือบแพ้ด้วยซ้ำ!"}]:[]),
     {choice:[{t:"เข้าไปพูดว่าแพ้ชนะเป็นเรื่องปกติของเวที",then:[{n:"npc",who:"เถ้าแก่เสือ",t:"ค่ายศิริชัยอย่ามาสอนผม!"},{n:"nar",t:"เถ้าแก่เดินกระแทกเท้าออกไป เพชรายืนนิ่งอยู่ครู่หนึ่ง แล้วก้มหัวให้คุณเล็กน้อย"}]},
       {t:"ชวนเพชราไปกินข้าวเช้าด้วยกัน",then:[{n:"nar",t:"เพชราส่ายหน้า แต่ท้องร้องดังจนได้ยินกันทั้งร้าน"},{n:"npc",who:"เพชรา",t:"…ที่ค่ายฉันต้องวิ่งครบสิบกิโลก่อน ถึงจะได้กินข้าวเช้า วันนี้ยังวิ่งไม่ครบ"}]}]}],
   ()=>(ploy||kati)&&[{n:"nar",bg:"river",t:ploy?"ริมแม่น้ำหลังงานวัด เพชรามายืนรอพลอยอยู่ใต้ต้นจามจุรี":"ริมแม่น้ำหลังงานวัด เพชรายืนรอกะทิอยู่ใต้ต้นจามจุรี"},
     ...(ploy?[{n:"npc",who:"เพชรา",t:"พี่พลอย …ออกมาแล้วมีความสุขไหม"},{n:"ploy",f:"sad",l:"casual",t:"มีความสุข แต่ก็เจ็บ ทุกคนที่นั่นเคยเป็นทีมของพี่"},
         {n:"npc",who:"เพชรา",t:"ฉันออกไม่ได้หรอก เด็กฝึกอีกสิบเอ็ดคนในค่ายยังต้องมีคนพาวิ่งตอนเช้า ถ้าฉันไป ไม่มีใครดูแลพวกเขา"},{n:"ploy",f:"happy",l:"casual",t:"งั้นเธอเป็นกัปตันที่ดีกว่าพี่แล้วล่ะ พี่ไม่เคยนับเลยว่ามีเด็กฝึกกี่คน"}]
       :[{n:"npc",who:"เพชรา",t:"เธอเคยคิดจะย้ายค่ายไหม"},{n:"kati",f:"happy",l:"casual",t:"ไม่เคยค่ะ ค่ายนี้เป็นบ้านหนู"},
         {n:"npc",who:"เพชรา",t:"ฉันก็ไม่ย้าย เด็กฝึกอีกสิบเอ็ดคนยังต้องมีคนพาวิ่งตอนเช้า"},{n:"kati",f:"happy",l:"casual",t:"งั้นพี่เพชราก็เป็นหัวใจของค่ายพี่สิคะ"}]),
     {n:"nar",t:"(เพชราอยู่พยัคฆ์ทองต่อในฐานะกัปตัน · จะส่งจดหมายท้ากะทิทุกปี)"}]];
  const D=[
   ()=>kati&&[{n:"nar",bg:"camp",t:"มีโน้ตเหน็บไว้ที่ประตูค่าย: 'นัดหน้าฉันแก้ทางเตะหมุนของเธอได้แล้ว — เพชรา' มุมกระดาษมีลายมือเด็ก ๆ เขียนต่อท้ายว่า 'พี่เพชราซ้อมทั้งคืนเลย'"},{n:"kati",f:"happy",l:"casual",t:"เด็กฝึกค่ายโน้นแอบฟ้องอีกแล้วค่ะ!"}],
   ()=>[{n:"nar",bg:"fair",t:"งานวัดคืนวันเสาร์ เพชราพาเด็กฝึกพยัคฆ์ทองสิบกว่าคนมาเดินงาน ยืนต่อแถวซื้อขนมให้ทีละคน พอเห็นคนจากค่ายศิริชัยก็ทำหน้าดุใส่ แต่มือยังถือสายไหมอยู่"}],
   ()=>byFree(G)&&[{n:"nar",bg:"market",t:"ข่าวลือในตลาดว่าเพชรากับใบหยกแอบนัดซ้อมด้วยกันที่ลานวัดริมน้ำ ทั้งที่อีกคนออกจากค่ายไปแล้ว"},{n:"coach",t:"เถ้าแก่คนนั้นคงยังไม่รู้ อย่าไปบอกล่ะ"}]];
  let k=F.pcV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.pcV=k;F.pcNext=absWeek(G)+(PC_GAP[k]||PC_DROP_GAP);return s;}}}
  const d=F.pcD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.pcV=Math.max(k,V.length);F.pcD=d+i+1;F.pcNext=absWeek(G)+PC_DROP_GAP;return s;}}
  F.pcNext=absWeek(G)+PC_DROP_GAP;return [{n:"nar",t:"ได้ยินเสียงนกหวีดจากค่ายพยัคฆ์ทองตั้งแต่ตีห้า เพชราพาเด็กฝึกวิ่งผ่านหน้าค่ายศิริชัยอีกแล้ว"}];}
EVENTS.push(
 {id:"pc_visit",pri:2,look:"casual",bg:"market",when:G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];if(!f||f.camp!=="rival"||(G.season||1)<2)return false;G.flags=G.flags||{};
    if(G.flags.pcNext==null)G.flags.pcNext=absWeek(G)+(G.flags.ployW!=null&&absWeek(G)-G.flags.ployW>6?0:6);return absWeek(G)>=G.flags.pcNext&&!(f.injury>0);},
  steps:[{inject:G=>pcVisitSteps(G)},{fx:G=>{delete G.seen.pc_visit;}}]});

// Year 4: Pailin, Ploy's older sister, brings Vector Gym to the province.
// Year 5 closes the main story. From year 6 Pailin returns every year (free mode) and her lines follow the year and the record.
const vecRec=(G,s)=>((G.vecRec||{})[s==null?(G.season||1):s])||{w:0,l:0};
const vecAll=G=>Object.values(G.vecRec||{}).reduce((a,r)=>({w:a.w+(r.w||0),l:a.l+(r.l||0)}),{w:0,l:0});
const vecPick=(G,arr)=>{const k=(G.season||1)-(G.arcs&&G.arcs.vector||1)-(vecLeg(G)?2:1);return arr[((k%arr.length)+arr.length)%arr.length];}; /* v1.91.249: counted from the arc, not the calendar */
EVENTS.push(
 {id:"y4_pailin_arrive",pri:3,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=3&&!!G.F.pailin,steps:[
  {n:"nar",t:"รถตู้สีดำม่วงจากกรุงเทพฯ จอดหน้าเวทีจังหวัด ผู้หญิงในเสื้อคลุมดำก้าวลงมาก่อน ตามด้วยทีมงานที่ขนกล้องวิเคราะห์การชกลงจากรถ"},
  {n:"pailin",f:"happy",t:"ฉันชื่อไพลิน หัวหน้าค่ายเวกเตอร์ เราใช้วิทยาศาสตร์การกีฬาทุกขั้นตอน …แต่ตัวเลขไม่เคยขึ้นชกแทนใคร สุดท้ายก็ต้องมีคนกล้าขึ้นเวทีอยู่ดี"},
  {inject:G=>G.F.ploy&&G.F.ploy.met?[{n:"ploy",f:"surprised",t:"พี่ไพลิน… พี่เคยบอกว่าจะไม่กลับมาเชียงใหม่อีก"},{n:"pailin",f:"angry",t:"พี่กลับมาเพราะอยากรู้ว่าน้องสาวพี่โตขึ้นแค่ไหนแล้ว พลอย"}]:[{n:"kati",f:"angry",t:"ค่ายศิริชัยรับคำท้าค่ะ แต่นักมวยไม่ใช่หนูทดลองนะคะ"},{n:"pailin",f:"happy",t:"พูดแรงดีนี่ งั้นไว้พิสูจน์กันบนเวที"}]},
  {n:"nar",t:"ชื่อไพลินขึ้นในอันดับรุ่น A ภายในสัปดาห์เดียว และคำท้าฉบับแรกจากค่ายเวกเตอร์ก็ส่งมาถึงศิริชัย"}]},
 {id:"y4_pailin_sister",pri:2,look:"casual",bg:"river",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=17&&G.seen.y4_pailin_arrive&&!!G.F.ploy?.met,steps:[
  {n:"nar",t:"พลอยเปิดรูปเก่าในโทรศัพท์ ในรูปไพลินวัยรุ่นกำลังพันผ้าพันมือให้น้องสาว ก่อนที่พี่สาวจะย้ายไปกรุงเทพฯ"},
  {n:"ploy",f:"sad",t:"พี่เคยยืนข้างมุมฉันทุกไฟต์ แต่พอมีค่ายใหญ่ พี่เริ่มพูดถึงคนเป็นตัวเลข …ฉันยังไม่รู้ว่าพี่เปลี่ยนไปจริง ๆ หรือแค่กลัวแพ้"},
  {choice:[{t:"ให้พลอยคุยกับพี่ด้วยตัวเอง",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",t:"ใช่ เรื่องนี้ฉันต้องถามพี่เอง ไม่ใช่ให้ใครตัดสินแทน"}]},{t:"บอกว่าบนเวทีพลอยไม่ต้องเป็นเงาของพี่",fx:G=>add(G,"ploy","bond",4),then:[{n:"ploy",f:"angry",t:"ฉันจะชกแบบของฉัน ให้พี่เห็นกับตาเลย"}]}]}]},
 {id:"y4_pailin_warning",pri:2,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=34&&G.seen.y4_pailin_arrive,steps:[
  {n:"nar",t:"ข่าวจากกรุงเทพฯ: ค่ายเวกเตอร์จะกลับมาปีหน้า พร้อมนักมวยที่ไพลินคัดเองจากค่ายต่างจังหวัด"},
  {n:"pailin",f:"angry",t:"ปีนี้ฉันมาดูฝีมือเฉย ๆ ปีหน้าไนท์กับเวกาจะมาด้วย แล้วค่อยมาดูกันว่าศิริชัยตามทันไหม"},
  {n:"kati",f:"angry",t:"ค่ายเราไม่หนีค่ะ ปีหน้าเจอกันบนเวที"}]}
);

// Year 5: Vector comes back with a full team. The technology is useful; the conflict is the
// gym treating provincial fighters as test subjects. The arc resolves before the year ends.
EVENTS.push(
 {id:"y5_vector_arrive",pri:3,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=3&&!!G.F.vector_A,steps:[
  {inject:G=>G.seen.y4_pailin_arrive?[{n:"nar",t:"ต้นปี ไพลินกลับมาตามที่ลั่นวาจาไว้ คราวนี้เธอเดินเข้าประตูค่ายศิริชัยเอง ข้างหลังมีผู้หญิงในชุดซ้อมสีดำม่วงถือแฟ้มหนาเดินตามมา"},{n:"pailin",f:"happy",t:"บอกแล้วว่าฉันจะกลับมา ปีนี้เวกเตอร์มาครบทีม"}]:[{n:"nar",t:"รถตู้สีดำม่วงจากกรุงเทพฯ จอดหน้าค่ายศิริชัย ผู้หญิงในเสื้อคลุมดำเดินนำทีมงานเข้ามา"},{n:"pailin",f:"happy",t:"ฉันชื่อไพลิน พี่สาวของพลอย และเป็นหัวหน้าค่ายเวกเตอร์ ปีนี้ฉันมาดูว่าค่ายศิริชัยชกได้แค่ไหน"}]},
  {n:"npc",who:"เมษา · แมวมองเวกเตอร์",t:"สวัสดีค่ะ ฉันเมษา อดีตนักมวยเวกเตอร์ ตอนนี้เป็นแมวมอง เราตระเวนหานักมวยต่างจังหวัดที่มีแวว เข้าโปรแกรมวิทยาศาสตร์การกีฬาของเรา ค่าเดินทางกับค่าตรวจร่างกายเราออกให้หมดค่ะ"},
  {n:"kati",f:"pout",t:"แต่ทำไมใบสมัครถึงเขียนว่า 'ผู้เข้าร่วมการทดลอง' ตัวใหญ่กว่าคำว่านักมวยล่ะคะ"},
  {n:"pailin",f:"angry",t:"ข้อมูลที่แม่นยำทำให้คนชกปลอดภัยขึ้น แต่จะแม่นได้ ก็ต้องมีคนยอมให้วัดทุกอย่าง"},
  {choice:[{t:"ขอดูสัญญาและสิทธิ์ของนักมวยก่อน",fx:G=>{add(G,"kati","trust",4);G.flags.vectorContract=1;},then:[{n:"npc",who:"เมษา",t:"…ได้ค่ะ จริง ๆ มีบางหน้าที่ฉันเองก็อยากให้คนอ่านเหมือนกัน"}]},{t:"บอกว่าค่ายเราตัดสินใจเอง ไม่ใช่หนูทดลอง",fx:G=>{add(G,"kati","bond",4);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"หนูจะขึ้นเวทีในนามค่ายศิริชัยค่ะ"}]}]}]},
 {id:"y5_vector_fighters",pri:2,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=9&&!!G.F.vector_B,steps:[
  {n:"nar",t:"งานแถลงข่าวค่ายเวกเตอร์ เปิดตัวไนท์รุ่น A กับเวการุ่น B ทั้งคู่สวมเสื้อคลุมดำม่วง จอด้านหลังมีกราฟชีพจรวิ่งไม่หยุด"},
  {n:"npc",who:"ไนท์ · รุ่น A",t:"ฉันมาจากค่ายเล็ก ๆ ที่อุบล พอได้ใช้เครื่องวิเคราะห์ ฉันถึงเห็นข้อผิดพลาดที่ครูเก่าไม่เคยมีเวลาบอก"},
  {n:"npc",who:"เวกา · รุ่น B",t:"ฉันชอบข้อมูลนะ แต่เวลาเครื่องเตือนว่าควรพัก แล้วค่ายยังสั่งให้ซ้อมต่อ …ไม่มีใครดูตัวเลขนั้นเลย"},
  {n:"nar",t:"ชื่อทั้งสองขึ้นตารางชกปีนี้ และคำท้าจากค่ายเวกเตอร์ก็ส่งมาถึงศิริชัยอีกหลายฉบับ"}]},
 {id:"y5_vector_contract",pri:3,look:"casual",bg:"night",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=18&&G.seen.y5_vector_arrive,steps:[
  {n:"nar",t:"เมษากลับมาพร้อมสัญญาฉบับใหม่ เธอวงปากกาแดงไว้ที่บรรทัดหนึ่ง: ค่ายเก็บข้อมูลร่างกายนักมวยต่อได้ แม้นักมวยจะถอนตัวไปแล้ว"},
  {n:"npc",who:"เมษา",t:"ฉันเคยคิดว่าพาเด็กต่างจังหวัดไปกรุงเทพฯ คือการช่วยเขา แต่บางคนถูกตัดชื่อทันทีที่ผลทดสอบออกมาไม่ดี …ฉันไม่อยากชวนใครอีก โดยไม่บอกเรื่องนี้"},
  {n:"pailin",f:"angry",t:"กฎนั่นฉันตั้งเอง ถ้ามันทำร้ายนักมวย ฉันก็ต้องเป็นคนแก้ …แต่อย่าคิดว่าฉันจะเลิกชกเพื่อชนะ"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"angry",t:"ข้อมูลช่วยวางแผนชกได้จริงค่ะ แต่เจ้าของข้อมูลต้องเป็นนักมวย ไม่ใช่ค่าย"}]:[{n:"kati",f:"angry",t:"ร่างกายเป็นของคนชกค่ะ ไม่ใช่ของค่ายไหนทั้งนั้น"}]},
  {choice:[{t:"ให้เมษานำสัญญาไปแก้และให้นักมวยตัดสินใจเอง",fx:G=>{G.flags.vectorEthics=1;add(G,"rin","trust",5);},then:[{n:"npc",who:"เมษา",t:"ขอบคุณค่ะ ฉันจะเอาคำนี้ไปพูดกับหัวหน้าเอง"}]},{t:"เตือนนักมวยในจังหวัดให้รู้ข้อสัญญา",fx:G=>{G.flags.vectorEthics=2;G.rep+=1;},then:[{n:"kati",f:"angry",t:"ค่ายเราไม่ได้ห้ามใครไปไหนค่ะ แค่อยากให้ทุกคนรู้ก่อนว่ากำลังเซ็นอะไร"}]}]}]},
 {id:"y5_vector_challenge",pri:2,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=36&&G.seen.y5_vector_fighters,steps:[
  {n:"nar",t:"ปลายปี เวกเตอร์กลับมาที่เวทีจังหวัดพร้อมรายงานหนาเป็นปึก ไพลินประกาศว่าสถิติทำนายผลไฟต์ได้เกือบทุกไฟต์"},
  {n:"pailin",f:"happy",t:"เกือบทุกไฟต์นะ ส่วนที่ทำนายไม่ได้นั่นแหละ คือเหตุผลที่ฉันยังขึ้นชกเอง"},
  {n:"kati",f:"happy",t:"งั้นบนเวทีก็ยังมีเรื่องที่ตัวเลขไม่รู้ สินะคะ"},
  {inject:G=>G.h2h&&((G.h2h.vector_A||{}).w||(G.h2h.vector_B||{}).w)?[{n:"npc",who:"ไนท์",t:"ฉันแพ้พวกเธอมาแล้วครั้งหนึ่ง ตัวเลขไม่ได้บอกเลยว่าพวกเธอจะเปลี่ยนแผนกลางยกได้ขนาดนั้น"}]:[{n:"npc",who:"เวกา",t:"ถ้าได้เจอกันอีก ฉันอยากชกโดยไม่ต้องกลัวว่าผลตรวจหลังไฟต์จะตัดชื่อฉันออก"}]}]},
 {id:"y5_vector_resolve",pri:3,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=41&&G.seen.y5_vector_contract,steps:[
  {n:"nar",t:"คืนก่อนศึกปลายปี เมษาติดป้ายใหม่ไว้ข้างมุมค่ายเวกเตอร์: 'นักมวยมีสิทธิ์หยุดตรวจ หยุดซ้อม และนำข้อมูลของตัวเองกลับบ้าน'"},
  {n:"npc",who:"เวกา",t:"พี่ไพลินฉีกสัญญาฉบับเก่าต่อหน้าทุกคนเลยค่ะ ตอนนี้พวกเราเลือกไฟต์กับวันพักเองได้แล้ว"},
  {n:"pailin",f:"sad",t:"ฉันเคยคิดว่าแค่ชนะ ทุกอย่างก็ถูกต้องเอง ที่จริงถ้าคนชกไม่มีสิทธิ์เลือก ต่อให้ข้อมูลดีแค่ไหนก็ถูกใช้ผิดทาง"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"พี่ไพลิน… นี่แหละพี่ที่ฉันรู้จัก"},{n:"pailin",f:"happy",t:"อย่าเพิ่งซึ้งสิ พลอย พี่ยังไม่ได้ชนะเธอเลยนะ"}]:[{n:"kati",f:"happy",t:"แบบนี้ค่อยน่าชกด้วยหน่อยค่ะ"}]},
  {n:"pailin",f:"angry",t:"แต่จำไว้ ค่ายเวกเตอร์ไม่ได้กลับกรุงเทพฯ ถาวร ปีหน้า ปีต่อไป ฉันจะกลับมาท้าศิริชัยทุกปี จนกว่าจะชนะพวกเธอให้ได้"},
  {n:"coach",t:"ฮ่า ๆ ได้คู่ปรับประจำค่ายแล้วสิ งั้นพวกเราก็ต้องซ้อมให้หนักขึ้นทุกปีเหมือนกัน"}]}
);

// Year 6 onward (free mode): Pailin returns every year. Lines follow the year, last year's record and who is in camp.
EVENTS.push(
 {id:"vector_annual_return",annual:true,pri:2,look:"casual",bg:"camp",when:G=>vecPost(G)&&G.week>=5&&!!G.F.pailin,steps:[
  {inject:G=>{const y=G.season,last=vecRec(G,y-1),all=vecAll(G);
    const open=vecPick(G,[`ปีที่ ${y} รถตู้ดำม่วงคันเดิมจอดหน้าค่ายอีกครั้ง คราวนี้ไนท์กับเวกาลงจากรถก่อนทีมงาน ต่างคนต่างถือแผนซ้อมที่ตัวเองแก้เอง`,
      `ปีที่ ${y} ยังไม่ทันพ้นเดือนแรก ซองจดหมายสีดำม่วงก็มาวางอยู่หน้าประตูค่ายตามเคย ข้างในมีคำท้าลายมือไพลิน`,
      `ปีที่ ${y} ไพลินมาถึงค่ายศิริชัยตอนตีห้า ยืนรอที่ลู่วิ่งเหมือนมาซ้อมด้วย ไม่ใช่มาท้าชก`,
      `ปีที่ ${y} ค่ายเวกเตอร์เปิดสาขาเล็ก ๆ ที่เชียงใหม่ ป้ายหน้าค่ายเขียนว่า "ศูนย์ฟื้นฟูนักมวย · เปิดให้ทุกค่ายใช้"`]);
    const rec=last.w+last.l===0?"ปีก่อนพวกเธอไม่รับคำท้าฉันสักไฟต์ ปีนี้หนีไม่ได้แล้วนะ"
      :last.w>last.l?`ปีก่อนศิริชัยชนะเวกเตอร์ ${last.w} ไฟต์ ฉันจดทุกไฟต์ไว้แล้ว ปีนี้ถึงตาฉันเอาคืน`
      :last.w<last.l?`ปีก่อนเวกเตอร์ชนะ ${last.l} ไฟต์ อย่าบอกนะว่าค่ายศิริชัยหมดไฟแล้ว`
      :"ปีก่อนเสมอกันพอดี ฉันไม่ชอบตัวเลขที่ไม่มีคำตอบ ปีนี้ต้องรู้ผล";
    const out=[{n:"nar",t:open},{n:"pailin",f:last.w>last.l?"angry":"happy",t:rec}];
    if(all.w+all.l>=6)out.push({n:"npc",who:"เมษา",t:`สถิติรวมทุกปีตอนนี้ ศิริชัยชนะ ${all.w} แพ้ ${all.l} ค่ะ …หัวหน้าเอาตัวเลขนี้ติดไว้ข้างเตียงเลย`});
    out.push(inCamp(G,"ploy")?{n:"ploy",f:"happy",t:vecPick(G,["พี่มาเร็วกว่าปีที่แล้วอีกนะ","ปีนี้พี่ผมยาวขึ้น แต่หมัดคงยังหนักเหมือนเดิม","พี่ไพลิน ปีนี้กินข้าวกับค่ายเราก่อนค่อยท้าก็ได้","ฉันเตรียมสมุดเล่มใหม่ไว้จดมวยพี่แล้ว"])}
      :{n:"kati",f:"happy",t:vecPick(G,["รับคำท้าค่ะ แต่ขอให้ทุกคนได้พักตามแผนด้วยนะคะ","มาอีกแล้วเหรอคะ! …ดีค่ะ หนูก็รออยู่","ปีนี้ค่ายเราแข็งขึ้นเยอะนะคะ อย่าประมาท","ค่ายศิริชัยพร้อมเสมอค่ะ"])});
    return out;}}]},
 {id:"vector_annual_plan",annual:true,pri:2,look:"casual",bg:"hall",when:G=>vecPost(G)&&G.week>=28&&!!G.F.vector_B,steps:[
  {inject:G=>[{n:"nar",t:vecPick(G,["ก่อนศึกกลางปี เวกเตอร์ส่งเทปไฟต์ของไนท์กับเวกามาให้ พร้อมขอดูแผนซ้อมของค่ายเราเป็นการแลกเปลี่ยน","ดร.วิรา นักวิจัยของเวกเตอร์ ส่งผลวิจัยการฟื้นตัวฉบับใหม่มาให้ค่ายศิริชัย พร้อมขอแลกข้อมูลซ้อม","เวกาแวะมาที่ค่ายคนเดียว ยื่นแฟ้มแผนซ้อมของเวกเตอร์ให้ แล้วขอดูแผนของเราบ้าง","ไนท์โทรมาตรง ๆ ว่าอยากแลกเทปไฟต์ก่อนศึกกลางปี ไพลินรู้แล้วและไม่ได้ห้าม"])}]},
  {choice:[{t:"แลกข้อมูลซ้อมโดยถามนักมวยก่อน",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"ข้อมูลที่ทุกฝ่ายยินยอม ใช้ได้จริงค่ะ"}]:[{n:"kati",f:"happy",t:"ทุกคนเลือกเองแล้วค่ะ แบบนี้สบายใจ"}]}]},{t:"เก็บแผนไว้ แล้วเจอกันบนเวที",fx:G=>roster(G).forEach(f=>add(G,f.id,"morale",4)),then:[{n:"npc",who:"ไนท์",t:"ดี ฉันก็อยากเห็นของจริงบนเวทีมากกว่า"}]}]}]},
 {id:"vector_annual_letter",annual:true,pri:1,look:"casual",bg:"night",when:G=>vecPost(G)&&G.week>=46&&(G.seenY||{}).vector_annual_return===G.season,steps:[
  {inject:G=>{const r=vecRec(G),y=G.season;const body=r.w+r.l===0?"ปีนี้เราไม่ได้เจอกันบนเวทีเลย น่าเสียดาย ปีหน้าฉันจะส่งคำท้าให้เร็วกว่าเดิม"
     :r.w>r.l?`ปีนี้ศิริชัยชนะเวกเตอร์ ${r.w} ต่อ ${r.l} ฉันยอมรับ แต่ปีที่ ${y+1} ฉันจะกลับมาพร้อมแผนใหม่`
     :r.w<r.l?`ปีนี้เวกเตอร์ชนะ ${r.l} ต่อ ${r.w} อย่าเพิ่งหมดแรงล่ะ ปีที่ ${y+1} ฉันอยากเจอศิริชัยที่เก่งกว่านี้`
     :`ปีนี้เสมอกัน ${r.w} ต่อ ${r.l} ปีที่ ${y+1} ต้องมีคนชนะให้ได้`;
    return [{n:"nar",t:"ปลายปี จดหมายซองดำม่วงมาถึงค่าย ลายมือคมกริบแบบที่ทุกคนจำได้"},{n:"pailin",f:"happy",t:body},
      ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"พี่เขียนจดหมายยาวกว่าทุกปีอีกแล้ว …ปีหน้าฉันจะรอ"}]:[])];}}]}
);
function vectorFightScene(G,b){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab||b.vc==="fin")return null;G.seenY=G.seenY||{};
  const key="vector_face_"+op.id,first=G.seenY[key]!==G.season;G.seenY[key]=G.season;const y=G.season||1,late=arcYear(G,"vector")>=3;
  if(op.id==="pailin")return [{n:"nar",t:first?(late?`ปีที่ ${y} ไพลินขึ้นเวทีในชุดดำม่วงตัวใหม่ เสียงคนดูดังขึ้นทันทีเพราะทุกคนรู้ว่าศึกนี้คือศึกประจำปี`:"ไพลินขึ้นเวทีในชุดดำม่วง เธอไม่มองจอวิเคราะห์เลย สายตาจ้องตรงมาที่มุมค่ายศิริชัย"):"ไพลินกลับมาท้าค่ายศิริชัยอีกครั้งในปีเดียวกัน รอยยิ้มดุ ๆ ยังเหมือนเดิม"},
    {n:"pailin",f:"angry",l:"fight",t:b.a==="ploy"?(first?(late?"พลอย ปีนี้พี่ไม่ออมมือให้เหมือนเดิม ขึ้นมา!":"พลอย อย่าหลบอยู่หลังชื่อค่าย แสดงมวยของเธอให้พี่เห็น!"):"คราวก่อนยังไม่พอ พี่อยากเห็นเธอชกอีก"):(first?(late?`ปีที่ ${y} แล้ว เธอยังไม่เบื่อแพ้ฉันอีกเหรอ …ล้อเล่น มาเลย!`:"ข้อมูลบอกว่าฉันชนะ แต่ฉันอยากเห็นด้วยตาตัวเอง"):"ไฟต์ที่แล้วฉันจดทุกจังหวะไว้แล้ว ขึ้นมา!")},
    {n:b.a,f:"angry",l:"fight",t:b.a==="ploy"?"ฉันจะชกในชื่อของฉัน พี่ดูให้ดี":"ค่ายศิริชัยพร้อมแล้วค่ะ"}];
  return [{n:"nar",t:first?`นักมวยค่ายเวกเตอร์ในชุดดำม่วงขึ้นเวที จอด้านหลังแสดงกราฟการเคลื่อนไหวของ${G.F[b.a].name}`:`${op.name}กลับมาเจอศิริชัยอีกครั้ง คราวนี้จอวิเคราะห์ดับลงก่อนระฆัง`},
    {n:"npc",who:op.name,t:op.id==="vector_A"?(first?"ฉันดูเทปเธอมาทุกยก แต่จะตัดสินใจเองเมื่อขึ้นเวที":"คราวนี้ฉันจะอ่านเธอด้วยตา ไม่ใช่แค่กราฟ"):(first?"เครื่องบอกให้ฉันพักเมื่อวาน ฉันพักแล้ว วันนี้พร้อมชก":"ข้อมูลช่วยได้ แต่คำตอบสุดท้ายอยู่ในนวม")},
    {n:b.a,f:"angry",l:"fight",t:"งั้นมาวัดกันบนเวที"}];}
function vectorResultScene(G,b,win){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab)return null;G.seenY=G.seenY||{};
  G.vecRec=G.vecRec||{};const R=G.vecRec[G.season]=G.vecRec[G.season]||{w:0,l:0};if(win==="A")R.w++;else if(win==="B")R.l++;
  const key="vector_result_"+op.id;if(G.seenY[key]===G.season)return null;G.seenY[key]=G.season;
  if(op.id==="pailin")return [{n:"nar",t:"เสียงระฆังจบ ไพลินถอดนวมข้างหนึ่ง แล้วเดินข้ามเวทีมาหาคู่ชกด้วยตัวเอง"},
    {n:"pailin",f:win==="A"?"surprised":"happy",l:"fight",t:b.a==="ploy"?(win==="A"?"พลอย… เธอชนะพี่ด้วยมวยของตัวเองจริง ๆ":"แพ้วันนี้ไม่ใช่จุดจบของเธอ กลับมาชกกับพี่อีกนะ"):(win==="A"?"ดี! วันนี้ฉันแพ้ แต่ปีหน้าฉันจะแกร่งกว่าเดิม":"อย่าหยุดซ้อมล่ะ ฉันอยากเจอเธอที่เก่งกว่านี้")},
    {inject:G=>b.a==="ploy"?[{n:"ploy",f:"happy",l:"fight",t:"ปีหน้าเจอกันใหม่ค่ะพี่ คราวนี้คุยกันหลังลงเวทีด้วยนะ"}]:[{n:b.a,f:"happy",l:"fight",t:"รับคำท้าค่ะ ปีหน้าเจอกัน"}]}];
  return [{n:"nar",t:"หลังไฟต์ นักมวยเวกเตอร์ถอดสายวัดชีพจรออกเอง แล้วเดินมาชนนวมกับนักมวยศิริชัย"},
    {n:"npc",who:op.name,t:win==="A"?"วันนี้เธออ่านฉันออก ข้อมูลชุดใหม่ต้องเริ่มจากไฟต์นี้":"วันนี้ฉันชนะ แต่ไฟต์หน้าฉันไม่คิดว่าเธอจะชกแบบเดิม"},
    {n:b.a,f:"happy",l:"fight",t:"ไว้เจอกันอีก ชกให้เต็มที่เหมือนเดิมนะ"}];}

// ===== v1.55: character cards (round 1) — earned in play, collected in an album, each one replays a side story =====
const CARD_R={N:{s:1,c:"#9aa3b5"},R:{s:2,c:"#4a9be0"},SR:{s:3,c:"#c46be0"},SSR:{s:4,c:"#f2c94c"}};
const CARDS={
 k_n1:{c:"kati",r:"N",t:"กระสอบปะเทปกาว",hint:"กะทิชนะไฟต์แรก",bg:"gym",need:G=>(G.F.kati.rec||{}).w>=1,steps:[
  {n:"nar",t:"กระสอบทรายใบเก่าที่สุดในค่าย ปะเทปกาวไว้สิบเจ็ดจุด"},{n:"kati",f:"happy",l:"train",t:"รอยปะแต่ละจุดหนูจำได้หมดเลยค่ะ อันนี้เตะขาดตอนสิบสอง อันนี้ตอนปู่บอกว่าหนูพร้อมขึ้นเวทีแล้ว"},
  {n:"kati",f:"flustered",l:"train",t:"วันนี้หนูชนะไฟต์แรกในนามผู้จัดการ …เดี๋ยวหนูต้องหาเทปมาปะจุดที่สิบแปดแล้วล่ะ"}]},
 k_r1:{c:"kati",r:"R",t:"ข้าวมันไก่ตีหนึ่ง",hint:"สนิทกับกะทิถึงขั้นคนสนิท",bg:"night",need:G=>(G.F.kati.bond||0)>=40,steps:[
  {n:"nar",t:"ตีหนึ่ง ร้านข้าวมันไก่หน้าตลาดยังเปิดอยู่ร้านเดียว กะทิสั่งพิเศษสองจานรวด"},{n:"kati",f:"happy",l:"casual",t:"ปู่ชอบพาหนูมาร้านนี้หลังไฟต์ค่ะ ไม่ว่าแพ้หรือชนะ ปู่บอกว่าท้องอิ่มแล้วค่อยคิดเรื่องอื่น"},
  {n:"kati",f:"flustered",l:"casual",t:"…ร้านลับของหนูกับปู่ค่ะ ตอนนี้มีสมาชิกเพิ่มอีกคนแล้ว ห้ามบอกใครนะคะ"}]},
 m_n1:{c:"mali",r:"N",t:"มาลัยดอกแรก",hint:"มะลิเข้าค่ายครบสองสัปดาห์",bg:"camp",need:G=>inCamp(G,"mali")&&(G.flags.maliInAbs!=null?gameWeek(G)-G.flags.maliInAbs>=2:true)&&G.week>=6,steps:[
  {n:"nar",t:"เช้าวันพระ บนโต๊ะผู้จัดการมีมาลัยดอกมะลิวางไว้หนึ่งพวง ร้อยแน่นสวยเกินฝีมือมือใหม่"},{n:"mali",f:"flustered",l:"casual",t:"หนูร้อยเองค่ะ! แม่สอนตั้งแต่หนูห้าขวบ ที่บ้านหนูร้อยขายหน้าวัดทุกเช้า"},
  {n:"mali",f:"happy",l:"casual",t:"พวงนี้ไม่ได้ขายนะคะ ให้ฟรี! …พวงต่อไปให้ครูแดงกับพี่กะทิ แล้วก็ปู่ชัยที่หิ้งด้วย"}]},
 m_r1:{c:"mali",r:"R",t:"วิดีโอคอลจากบ้าน",hint:"สนิทกับมะลิถึงขั้นคนสนิท",bg:"camp",need:G=>(G.F.mali.bond||0)>=40,steps:[
  {n:"nar",t:"หน้าจอโทรศัพท์มีหน้าเด็กสามคนเบียดกัน ตะโกนพร้อมกันว่า 'พี่มะลิชนะไหม!'"},{n:"mali",f:"happy",l:"casual",t:"ชนะแล้ว! เงินรางวัลพี่โอนให้แม่แล้วนะ อย่าเอาไปซื้อขนมหมดล่ะ!"},
  {n:"mali",f:"flustered",l:"casual",t:"(ยื่นโทรศัพท์มาให้คุณ) …น้อง ๆ อยากทักผู้จัดการค่ะ ถามว่าคุณใจดีจริงไหม หนูบอกว่าใจดีที่สุดเลย"}]},
 r_n1:{c:"rin",r:"N",t:"สมุดปกดำ",hint:"รินเข้าค่าย",bg:"gym",need:G=>inCamp(G,"rin"),steps:[
  {n:"nar",t:"สมุดปกดำของรินวางเปิดทิ้งไว้บนเก้าอี้ข้างเวที ตัวเลขเรียงแน่นทุกบรรทัด"},{n:"rin",f:"flustered",l:"casual",t:"ห้ามอ่านค่ะ! …ก็ได้ อ่านได้หน้าเดียว หน้านี้คือสถิติการเตะของกะทิสามสิบวันล่าสุด"},
  {n:"rin",f:"happy",l:"casual",t:"ฉันจดมาตั้งแต่อยู่ค่ายเก่า แต่ไม่เคยมีใครขอดู …ขอบคุณที่สนใจนะคะ"}]},
 r_r1:{c:"rin",r:"R",t:"กาแฟแก้วที่สาม",hint:"สนิทกับรินถึงขั้นคนสนิท",bg:"cafe",need:G=>(G.F.rin.bond||0)>=40,steps:[
  {n:"nar",t:"ร้านกาแฟเล็ก ๆ ใกล้วัด รินสั่งอเมริกาโน่แก้วที่สามของวัน"},{n:"rin",f:"happy",l:"casual",t:"แก้วแรกตื่น แก้วที่สองวิเคราะห์ แก้วที่สาม…"},
  {n:"rin",f:"flustered",l:"casual",t:"…แก้วที่สามไม่มีเหตุผลทางสถิติค่ะ แค่อยากนั่งนานขึ้นอีกนิด กับคนตรงหน้า"}]},
 p_n1:{c:"ploy",r:"N",t:"เข่าซ้ายของพลอย",hint:"ขึ้นชกกับพลอยครั้งแรก",bg:"backstage",need:G=>{const h=(G.h2h||{}).ploy;return !!h&&(h.w+h.l+h.d)>=1;},steps:[
  {n:"nar",t:"หลังไฟต์แรกที่เจอกัน พลอยนั่งพันเข่าซ้ายอยู่มุมห้องพักนักมวย"},{n:"ploy",f:"angry",l:"fight",t:"มองอะไร …เข่าซ้ายนี่ฉันซ้อมมาสิบปี ทุกคนที่โดนจำมันได้"},
  {n:"ploy",f:"flustered",l:"fight",t:"ค่ายศิริชัยใช่ไหม …ปีหน้าส่งคนที่แข็งกว่านี้มา ฉันไม่ชอบชนะง่าย"}]},
 p_r1:{c:"ploy",r:"R",t:"ชาร้อนหลังเวที",hint:"สนิทกับพลอยถึงขั้นคนสนิท",bg:"river",need:G=>(G.F.ploy.bond||0)>=40,steps:[
  {n:"nar",t:"ริมแม่น้ำหลังสนามมวย พลอยเทชาจากกระติกใส่แก้วสองใบ ยื่นมาให้หนึ่งใบโดยไม่หันมามอง"},{n:"ploy",f:"happy",l:"casual",t:"ชาอู่หลง แม่ชงให้ทุกเช้าก่อนฉันออกไปซ้อม …ตั้งแต่ย้ายมาอยู่ค่าย ฉันก็ชงเอง"},
  {n:"ploy",f:"flustered",l:"casual",t:"…ไม่ได้ชงเผื่อนะ แค่ชงเกิน ดื่มไปซะ"}]},
 f_n1:{c:"fah",r:"N",t:"สติกเกอร์สิบอัน",hint:"ฟ้าเริ่มทักแชต",bg:"night",need:G=>G.F.fah.met&&(G.F.fah.bond||0)>=15,steps:[
  {n:"nar",t:"ตีสอง มือถือสั่นสิบครั้งติด เป็นสติกเกอร์แมวโกรธทั้งหมด"},{n:"fah",f:"angry",l:"casual",t:"ทำไมไม่ตอบ! ฟ้าส่งไปตั้งสิบอัน!"},
  {n:"fah",f:"flustered",l:"casual",t:"…ก็แค่อยากรู้ว่านายนอนยัง ไม่ได้มีอะไรหรอก ฝันดี! อย่าฝันถึงฟ้านะ!"}]},
 f_r1:{c:"fah",r:"R",t:"แวมไพร์ริมแม่น้ำ",hint:"สนิทกับฟ้าถึงขั้นคนสนิท",bg:"river_night",need:G=>(G.F.fah.bond||0)>=40,steps:[
  {n:"nar",t:"คืนฮาโลวีน ฟ้าใส่ฟันแวมไพร์พลาสติกนั่งเล่นน้ำที่ท่าน้ำ"},{n:"fah",f:"happy",l:"casual",t:"ตอนเด็ก ๆ วันเกิดฟ้ามีแค่ยายกับฟ้า ยายง่วงตั้งแต่สองทุ่ม ฟ้าเลยแต่งเป็นผีฉลองต่อคนเดียว!"},
  {n:"fah",f:"flustered",l:"casual",t:"…ปีนี้มีคนมานั่งด้วยแล้ว แบบนี้ก็ไม่ต้องแต่งเป็นผีแล้วมั้ง"}]}};

/* v1.88 funny-condition cards — helpers read the fight log (G.cal holds our camp's bouts) */
const funCal=(G,id)=>(G.cal||[]).filter(c=>!id||c.a===id).slice().sort((x,y)=>(x.absWeek||0)-(y.absWeek||0));
const funKO1=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&/KO/.test(c.type||"")&&(c.cards||[]).length===1).length;
const funCount=(G,id,r)=>funCal(G,id).filter(c=>c.res===r).length;
function funStreak(G,id,r){let best=0,cur=0;for(const c of funCal(G,id)){if(c.res===r){cur++;best=Math.max(best,cur);}else cur=0;}return best;}
const funByOne=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&!/KO/.test(c.type||"")&&(c.cards||[]).length&&Math.abs(c.cards.reduce((s,x)=>s+x[0]-x[1],0))===1).length;
Object.assign(CARDS,{
 x_kati_r1:{c:"kati",r:"R",t:"ยกเดียวจบ ก๋วยเตี๋ยวยังไม่สุก",hint:"กะทิชนะน็อกในยกแรก 2 ครั้ง",bg:"local",need:G=>funKO1(G,"kati")>=2,steps:[{"n":"nar","t":"ระฆังยกแรกยังดังไม่ทันหาย คู่ชกก็นอนนับสิบอยู่บนผ้าใบแล้ว ป้าขายก๋วยเตี๋ยวหน้าเวทีเพิ่งลวกเส้นได้ครึ่งเดียว"},{"n":"npc","who":"ป้าก๋วยเตี๋ยวหน้าเวที","t":"ไฟต์ก่อนก็ยกแรก ไฟต์นี้ก็ยกแรก! หนูเอ๊ย ชกให้นานกว่านี้หน่อย ป้ายังขายไม่ทันเลย"},{"n":"kati","f":"flustered","l":"fight","t":"ขอโทษค่ะป้า! …งั้นหนูช่วยลวกเส้นนะคะ ถือว่าคูลดาวน์"},{"n":"nar","t":"คืนนั้นคนดูได้กินก๋วยเตี๋ยวฝีมือแชมป์ น้ำซุปเค็มไปนิด แต่ไม่มีใครกล้าบอก"}]},
 x_kati_sr1:{c:"kati",r:"SR",t:"จดหมายจากคู่ชกที่แพ้ห้าครั้ง",hint:"ชนะคู่ชกคนเดิม 5 ครั้ง",bg:"night",need:G=>Object.values(G.h2h||{}).some(h=>h.w>=5),steps:[{"n":"nar","t":"จดหมายลายมือหวัด ๆ มาถึงค่าย จ่าหน้าถึง 'ค่ายศิริชัย ที่ทำให้ฉันเลิกชกมวย'"},{"n":"nar","t":"'แพ้ค่ายพวกเธอห้าครั้ง ฉันเลยเปิดร้านก๋วยเตี๋ยวเรือแทน ขายดีกว่าชกมวยอีก ว่าง ๆ มากินนะ ฉันให้ลดครึ่งราคา… แต่ห้ามมาชกที่ร้าน'"},{"n":"kati","f":"flustered","l":"casual","t":"หนูรู้สึกผิดนิดหน่อยค่ะ …แต่ก๋วยเตี๋ยวเรือ หนูไปแน่นอน"},{"n":"coach","t":"ได้ยินว่าลูกค้าที่ร้านเยอะกว่าคนดูไฟต์ของเราอีก"}]},
 x_mali_r1:{c:"mali",r:"R",t:"ส้มตำฉลองเผ็ดทั้งค่าย",hint:"มะลิชนะติดกัน 5 ไฟต์",bg:"food",need:G=>funStreak(G,"mali","W")>=5,steps:[{"n":"mali","f":"happy","l":"casual","t":"ห้าไฟต์ติดแล้วค่ะ! มะลิตำส้มตำฉลองให้ทุกคนเอง พริกห้าเม็ดตามจำนวนไฟต์!"},{"n":"nar","t":"พริกห้าเม็ดของมะลิคือพริกขี้หนูสวนห้ากำมือ ครูแดงกินคำแรกแล้วเงียบไปสามนาที"},{"n":"coach","t":"…น้ำ ใครก็ได้ เอาน้ำมา"},{"n":"mali","f":"flustered","l":"casual","t":"แชมป์ต้องกินเผ็ดได้สิคะ! …ผู้จัดการจะเอาไม่เผ็ดก็ได้นะ มะลิแอบทำไว้จานนึง"}]},
 x_mali_n1:{c:"mali",r:"N",t:"ปาร์ตี้ปลอบใจ",hint:"ค่ายแพ้ติดกัน 4 ไฟต์",bg:"night",need:G=>inCamp(G,"mali")&&funStreak(G,null,"L")>=4,steps:[{"n":"nar","t":"แพ้ติดกันสี่ไฟต์ ค่ายเงียบจนได้ยินเสียงจิ้งจก จนมะลิลากหม้อหมูกระทะออกมากลางลาน"},{"n":"mali","f":"happy","l":"casual","t":"กฎใหม่ค่ะ! ใครแพ้ต้องกินหมูชิ้นแรก ใครชนะต้องปิ้งให้คนแพ้ …ตอนนี้ไม่มีใครชนะ งั้นมะลิปิ้งเอง!"},{"n":"nar","t":"กลางดึกยังมีเสียงหัวเราะดังจากลานค่าย ไม่มีใครพูดถึงไฟต์ที่แพ้อีกเลย"}]},
 x_rin_r1:{c:"rin",r:"R",t:"หนึ่งแต้มตามแผน",hint:"รินชนะคะแนนห่างแค่ 1 แต้ม",bg:"local",need:G=>funByOne(G,"rin")>=1,steps:[{"n":"nar","t":"กรรมการประกาศผล รินชนะคะแนนห่างกันแต้มเดียว ทั้งค่ายเพิ่งหายใจออก"},{"n":"rin","f":"happy","l":"fight","t":"ตามแผนค่ะ ฉันคำนวณไว้แล้วว่าต้องชนะห่างหนึ่งแต้ม เพื่อประหยัดพลังงาน"},{"n":"coach","t":"แล้วทำไมยกห้ามือสั่นล่ะ"},{"n":"rin","f":"flustered","l":"fight","t":"…นั่นคือการแสดงค่ะ เพื่อให้คู่ชกประมาท ฉันจะไม่ตอบคำถามนี้อีก"}]},
 x_rin_sr1:{c:"rin",r:"SR",t:"เทปม้วนที่สิบห้า",hint:"ดูเทปคู่ชกครบ 15 คน ตอนรินอยู่ค่าย",bg:"night",need:G=>inCamp(G,"rin")&&Object.keys(G.scoutAbs||{}).length>=15,steps:[{"n":"nar","t":"ตีสองแล้ว ไฟห้องดูเทปยังเปิดอยู่ รินนั่งล้อมด้วยเทปสิบห้าม้วนกับสมุดอีกสิบห้าเล่ม"},{"n":"rin","f":"happy","l":"casual","t":"ม้วนที่สิบห้าค่ะ ฉันเจอแพทเทิร์นแล้ว นักมวยทุกคนในจังหวัดนี้ กระพริบตาก่อนเตะซ้าย"},{"n":"rin","f":"flustered","l":"casual","t":"…ยกเว้นคุณค่ะ คุณกระพริบตาตอนมองฉัน ฉันยังไม่รู้ว่ามันแปลว่าอะไร แต่จะหาคำตอบให้ได้"}]},
 x_ploy_r1:{c:"ploy",r:"R",t:"แมวยอมให้อุ้มแล้ว",hint:"มีสัตว์เลี้ยงครบ 4 ตัว (มีแมว) ตอนพลอยอยู่ค่าย",bg:"camp",need:G=>inCamp(G,"ploy")&&(G.pets||[]).length>=4&&(G.pets||[]).some(p=>p.k==="cat"),steps:[{"n":"nar","t":G=>`ค่ายมีสัตว์เลี้ยงสี่ตัวแล้ว เช้านี้${petIntro(G,"cat")}เดินผ่านทุกคน แล้วกระโดดขึ้นตักพลอยเฉยเลย`},{"n":"ploy","f":"flustered","l":"casual","t":"…อย่าขยับนะ ใครขยับพี่ชกคนนั้น"},{"n":"nar","t":"พลอยนั่งนิ่งสองชั่วโมง พลาดซ้อมเช้าทั้งรอบ ครูแดงไม่กล้าเรียก"},{"n":"ploy","f":"happy","l":"casual","t":"มันอุ่นดีนะ …คุณถ่ายรูปไว้ใช่ไหม ส่งให้พี่ด้วย ห้ามลงที่ไหน"}]},
 x_ploy_r2:{c:"ploy",r:"R",t:"พี่ไม่ได้ตื่นเต้น",hint:"พลอยชนะไฟต์ชิงแชมป์ในนามค่ายศิริชัย",bg:"final",need:G=>(G.cal||[]).some(c=>c.a==="ploy"&&c.tier==="final"&&c.res==="W"),steps:[{"n":"nar","t":"เข็มขัดคาดเอวพลอยแล้ว คนดูลุกขึ้นปรบมือ พลอยยืนนิ่งหน้าตาเฉย"},{"n":"ploy","f":"happy","l":"fight","t":"ไม่ได้ตื่นเต้นหรอก ชนะแบบนี้มาเยอะแล้ว"},{"n":"nar","t":"แต่ตอนลงจากเวที พลอยเดินชนเสามุมไปหนึ่งที แล้วขอโทษเสาเบา ๆ"},{"n":"ploy","f":"flustered","l":"fight","t":"…คุณไม่เห็นอะไรทั้งนั้น เข้าใจนะ"}]},
 x_fah_n1:{c:"fah",r:"N",t:"ไม่มีใครชนะ ฟ้าโมโห",hint:"ฟ้าชกเสมอในนามค่ายศิริชัย",bg:"local",need:G=>funCount(G,"fah","D")>=1,steps:[{"n":"nar","t":"กรรมการยกมือทั้งสองคน เสมอ ฟ้ายืนกระทืบเท้าอยู่กลางเวที"},{"n":"fah","f":"angry","l":"fight","t":"เสมอคืออะไร!? ฟ้าไม่เข้าใจ! งั้นใครได้เหรียญ! ใครได้ไก่ย่าง!"},{"n":"coach","t":"แบ่งกันคนละครึ่งไก่"},{"n":"fah","f":"happy","l":"fight","t":"…ครึ่งตัวก็ได้ แต่ฟ้าขอน่องนะ!"}]},
 x_fah_r1:{c:"fah",r:"R",t:"ฟ้าไม่ได้ร้องไห้",hint:"ฟ้าแพ้ติดกัน 3 ไฟต์",bg:"night",need:G=>funStreak(G,"fah","L")>=3,steps:[{"n":"nar","t":"แพ้สามไฟต์ติด ฟ้าหายไปทั้งเย็น จนเจอนั่งอยู่หลังกระสอบทราย หน้าซุกเข่า"},{"n":"fah","f":"pout","l":"casual","t":"ฟ้าไม่ได้ร้องไห้! ฝุ่นเข้าตา! ค่ายนี้ฝุ่นเยอะ!"},{"n":"nar","t":"คุณนั่งลงข้าง ๆ ไม่พูดอะไร ฟ้าเอนหัวมาพิงไหล่ช้า ๆ"},{"n":"fah","f":"flustered","l":"casual","t":"…พรุ่งนี้ซ้อมเพิ่มได้ไหม สองเท่าเลย แล้วอย่าบอกใครนะว่าฟ้านั่งตรงนี้"}]}});
// v1.90 (hidden): regional champions — an R card the first time the camp beats each of them in the visit duel
const RG_DUEL_W=(G,c)=>!!(G.region&&(G.region.duelWon||{})[c]);
Object.assign(CARDS,{
 rg_baibua_r:{c:"baibua",r:"R",rg:1,t:"จานใบสุดท้าย",hint:"ชนะดวลกับใบบัวตอนเธอแวะมาค่าย",bg:"kitchen",need:G=>RG_DUEL_W(G,"baibua"),steps:[
  {n:"nar",t:"ดึกแล้ว ทุกคนแยกย้ายเข้านอน ในครัวยังมีเสียงน้ำไหล ใบบัวยืนล้างจานกองสุดท้ายอยู่คนเดียว"},
  {n:"baibua",f:"happy",l:"casual",t:"ไม่ต้องช่วยก็ได้เจ้า หนูล้างเพลินดี… ที่ค่ายหนู กินข้าวกันแค่สองคน หนูกับพ่อ"},
  {n:"baibua",f:"flustered",l:"casual",t:"จานเยอะขนาดนี้ แปลว่าค่ายนี้มีคนอยู่ด้วยกันเยอะเนอะเจ้า… หนูไม่อยากกลับเลย"}]},
 rg_tabtim_r:{c:"tabtim",r:"R",rg:1,t:"รางวัลปลอบใจ",hint:"ชนะดวลกับทับทิมตอนเธอแวะมาค่าย",bg:"night",need:G=>RG_DUEL_W(G,"tabtim"),steps:[
  {n:"tabtim",f:"happy",l:"casual",t:"แพ้แล้วก็ต้องมีรางวัลปลอบใจเด้อ! คืนนี้พี่ผู้จัดการพาไปกินหมูกระทะเลย"},
  {n:"nar",t:"คืนนั้นทั้งค่ายนั่งล้อมเตาหมูกระทะ ทับทิมคีบหมูชิ้นที่สุกพอดีที่สุดใส่จานผู้จัดการก่อนใคร"},
  {n:"tabtim",f:"flustered",l:"casual",t:"…อย่าคิดมากเด้อ ชิ้นนั้นมันไหม้นิดนึงแค่นั้นแหละ ฮ่า ๆ"}]},
 rg_alicia_r:{c:"alicia",r:"R",rg:1,t:"ห้านาทีไม่มีกล้อง",hint:"ชนะดวลกับอลิเซียตอนเธอแวะมาค่าย",bg:"camp",need:G=>RG_DUEL_W(G,"alicia"),steps:[
  {n:"nar",t:"ทีมกล้องของสปอนเซอร์ตามมาถึงหน้าค่าย อลิเซียคว้าข้อมือผู้จัดการ ดึงเข้าห้องทำงานแล้วล็อกประตู"},
  {n:"alicia",f:"flustered",l:"casual",t:"ชู่ว! …ขอห้านาที ห้านาทีที่ไม่มีใครถ่าย"},
  {n:"alicia",f:"happy",l:"casual",t:"แพ้ดวลให้ค่ายเล็กครั้งแรกในชีวิต แปลกดีนะ ไม่เจ็บใจเลยสักนิด …อย่าเข้าใจผิดล่ะ"}]},
 rg_chaba_r:{c:"chaba",r:"R",rg:1,t:"รั้วที่ซ่อมเสร็จ",hint:"ชนะดวลกับชบาตอนเธอแวะมาค่าย",bg:"gymdusk",need:G=>RG_DUEL_W(G,"chaba"),steps:[
  {n:"nar",t:"พระอาทิตย์ตกหลังรั้วที่ชบาซ่อมเสร็จทั้งแนว ชบานั่งพักบนกองไม้ ไม่พูดอะไร"},
  {n:"nar",t:"ผู้จัดการนั่งลงข้าง ๆ ชบาเลื่อนขวดน้ำมาให้โดยไม่หันมามอง"},
  {n:"chaba",f:"happy",l:"casual",t:"…วิ่งเร็ว ค่ายนี้"},
  {n:"chaba",f:"flustered",l:"casual",t:"รั้วนี้อยู่ได้อีกสิบปี …มาดูได้ ว่าจริงไหม"}]}});
function cardCheck(G){if(G&&(G.casual||G.demo))return []; /* v1.91.578: the demo opened with seven card windows in a row */ /* v1.91.418 (Man): no story cards in Quick Mode */G.cards=G.cards||{};const got=[];for(const id in CARDS){if(G.cards[id])continue;const C=CARDS[id];if(C.g)continue;try{if(C.need(G)){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};got.push(id);G.dust=(G.dust||0)+5;}}catch(e){}}return got;}


// v1.60: cards round 3 — festival nights and the first pet
Object.assign(CARDS,{
 f_pet:{c:"kati",r:"N",t:"สมาชิกขนปุยคนแรก",hint:"รับสัตว์เลี้ยงตัวแรกเข้าค่าย",bg:"camp",need:G=>(G.pets||[]).length>=1,steps:[
  {n:"nar",t:"เช้าวันหนึ่ง กะทิตื่นมาเจอสมาชิกใหม่ของค่ายนอนขดอยู่บนผ้าพันมือที่ตากไว้"},
  {n:"kati",f:"pout",l:"casual",t:"นั่นผ้าพันมือหนูนะ! …ก็ได้ วันนี้ยกให้ก็ได้ แต่พรุ่งนี้คืนหนูด้วยนะ"},
  {n:"coach",t:"สมัยปู่ชัย ค่ายนี้มีหมามีแมวเต็มลาน ปู่แกบอกว่าค่ายที่สัตว์อยากอยู่ คือค่ายที่ใจดี"},
  {n:"kati",f:"happy",l:"casual",t:"งั้นค่ายเราก็กลับมาใจดีแล้วสินะคะ …ผู้จัดการ เดี๋ยวหนูไปซื้อชามข้าวให้มันนะ"}]},
 f_ny:{c:"kati",r:"R",t:"พลุดอกเดียวบนหลังคา",hint:"ฉลองคืนข้ามปีด้วยกันทั้งค่าย",bg:"rooftop",need:G=>(G.flags.fc_ny||0)>=1,steps:[
  {n:"nar",t:"หลังคาสังกะสียังอุ่นจากแดดตอนกลางวัน ไฟเมืองเชียงใหม่ระยิบอยู่ไกล ๆ"},
  {n:"kati",f:"happy",l:"casual",t:"ตอนเด็ก ๆ ปู่อุ้มหนูขึ้นมาดูพลุตรงนี้ทุกปีเลยค่ะ ปู่บอกว่าที่นี่คือที่นั่งวีไอพีของค่าย"},
  {n:"kati",f:"flustered",l:"casual",t:"ปีที่ปู่ไม่อยู่ หนูขึ้นมานั่งคนเดียว …มันเงียบมากเลยค่ะ"},
  {n:"nar",t:"พลุดอกหนึ่งแตกเป็นสีทองพอดีกับที่เธอหันมา"},
  {n:"kati",f:"happy",l:"casual",t:"ปีนี้ไม่เงียบแล้ว ที่นั่งวีไอพีเต็มทุกที่เลยค่ะ"}]},
 f_kt:{c:"kati",r:"R",t:"กลีบที่แปด",hint:"ลอยกระทงริมน้ำปิงกับคนในค่าย",bg:"loy_night",need:G=>(G.flags.fc_kt||0)>=1||!!G.seen.loykrathong,steps:[
  {n:"nar",t:"กระทงใบตองของกะทิมีกลีบเจ็ดชั้นสวยเรียบ ส่วนชั้นที่แปดหลุดลอยไปก่อนตัวกระทงเสมอ"},
  {n:"kati",f:"pout",l:"casual",t:"หนูพับแบบนี้มาสิบปีแล้วนะคะ ชั้นที่แปดไม่เคยติดเลยสักปี"},
  {n:"kati",f:"sad",l:"casual",t:"ปู่บอกว่าชั้นที่แปดเป็นของคนที่ยังมาไม่ถึง ให้มันลอยไปรอก่อน"},
  {n:"kati",f:"flustered",l:"casual",t:"…ปีนี้มันลอยไปทางผู้จัดการพอดีเลยค่ะ ฮะ ฮะ บังเอิญจัง"}]},
 f_sk:{c:"kati",r:"R",t:"สงครามน้ำหน้าค่าย",hint:"เล่นสงกรานต์กับทุกคนในค่าย",bg:"songkran",need:G=>(G.flags.fc_sk||0)>=1||!!G.seen.songkran,steps:[
  {n:"nar",t:"กะทิซุ่มอยู่หลังกระสอบทราย ถือขันน้ำใบใหญ่ที่สุดในค่ายไว้สองมือ"},
  {n:"kati",f:"happy",l:"casual",t:"ชู่ว์ ผู้จัดการ ครูแดงกำลังเดินมา หนูจะสาดครูค่ะ ปีนี้ต้องได้!"},
  {n:"coach",t:"กะทิ ครูเห็นนะเว้ย ขันใหญ่ขนาดนั้นซ่อนหลังกระสอบได้ที่ไหน"},
  {n:"nar",t:"วินาทีต่อมา ทั้งกะทิและผู้จัดการเปียกโชกไปทั้งตัวด้วยสายยางของครูแดง"},
  {n:"kati",f:"surprised",l:"casual",t:"ไม่ยุติธรรม! ครูใช้สายยาง! …ผู้จัดการ หัวเราะอะไรคะ ผู้จัดการก็เปียกนะ!"}]}});

// v1.63: cards round 3 — the big moments (SR/SSR), full hearts and birthdays
const wonTitle=(G,id)=>Object.values(G.champ||{}).includes(id)||(G.titles||[]).some(t=>Object.values(t.champ||{}).includes(id));
const bdGot=(G,id)=>!!(G.bday&&G.bday[id])||!!(G.seenY&&G.seenY["bday_"+id]);
Object.assign(CARDS,{
 e_champ:{c:"kati",r:"SSR",t:"เข็มขัดหน้ารูปปู่",hint:"คว้าแชมป์จังหวัด",bg:"camp",need:G=>wonTitle(G,"kati")||wonTitle(G,"mali"),steps:[
  {n:"nar",t:"ดึกคืนนั้น ทุกคนหลับหมดแล้ว มีแสงเทียนเล่มเดียวจุดอยู่หน้าหิ้งรูปปู่ชัย"},
  {n:"nar",t:"เข็มขัดแชมป์วางอยู่ตรงนั้น ข้าง ๆ คือภาพวาดดินสอเข็มขัดที่ปู่วาดไว้ตั้งแต่วันเปิดค่าย มันเหมือนกันจนน่าขนลุก"},
  {n:"kati",f:"sad",l:"casual",t:"ปู่คะ …หนูเอามาให้แล้วนะ ช้าไปหน่อย ขอโทษนะคะ"},
  {n:"kati",f:"flustered",l:"casual",t:"ผู้จัดการตื่นมาทำไมคะ …ไม่เป็นไร มานั่งด้วยกันก็ได้ ปู่คงอยากเห็นหน้าคนที่พามันกลับบ้านด้วย"},
  {n:"coach",t:"(จากในเงามืด ครูแดงยืนพิงประตูอยู่นานแล้ว) …ไอ้ชัย เห็นไหม หลานเอ็งทำได้"},
  {n:"kati",f:"happy",l:"casual",t:"ค่ายนี้ไม่ใช่ค่ายของปู่คนเดียวแล้วนะคะ เป็นของพวกเราทุกคน …ของผู้จัดการด้วย"}]},
 e_beatploy:{c:"ploy",r:"SR",t:"วันที่อัจฉริยะแพ้",hint:"ล้มพลอยในไฟต์ทางการ",bg:"ring",need:G=>(G.flags.beat_ploy||0)>=1,steps:[
  {n:"nar",t:"ห้องพักนักมวยหลังเวที พลอยนั่งแกะผ้าพันมือช้า ๆ ไม่มีใครจากค่ายพยัคฆ์ทองกล้าเข้าไปใกล้ มีแค่กะทิที่เดินเข้าไปช่วยแกะอีกข้างเงียบ ๆ"},
  {n:"ploy",f:"sad",l:"fight",t:"…ผู้จัดการค่ายศิริชัย มาดูคนแพ้เหรอ"},
  {n:"ploy",f:"happy",l:"fight",t:"ไม่ต้องทำหน้าแบบนั้น ฉันไม่ได้เสียใจ แปลกนะ …มันโล่ง"},
  {n:"ploy",f:"happy",l:"fight",t:"ตั้งแต่สิบสองขวบ ทุกคนบอกว่าฉันห้ามแพ้ คืนนี้ฉันแพ้แล้ว และโลกก็ยังไม่แตก"},
  {n:"ploy",f:"flustered",l:"fight",t:"ฝากบอกน้องคนนั้นด้วย ว่ารอบหน้าฉันจะไม่ใช่อัจฉริยะที่แพ้ไม่ได้ แต่จะเป็นคู่ชกที่อยากชนะเธอจริง ๆ"}]},
 e_fahjoin:{c:"fah",r:"SR",t:"ผมสีเงินย้ายบ้าน",hint:"ฟ้าย้ายมาอยู่ค่ายศิริชัย",bg:"camp",need:G=>inCamp(G,"fah"),steps:[
  {n:"nar",t:"วันแรกของฟ้าที่ค่ายศิริชัย เธอขนกระเป๋ามาสามใบ สองใบเป็นเสื้อผ้า อีกใบเป็นสเปรย์ผมกับปืนฉีดน้ำ"},
  {n:"fah",f:"happy",l:"casual",t:"ห้องฟ้าอยู่ไหน! …ห้องนี้เหรอ เล็กจัง! …แต่หน้าต่างเห็นดอยด้วย โอเค ฟ้าเอา!"},
  {n:"fah",f:"flustered",l:"casual",t:"ที่พยัคฆ์ทองฟ้าต้องกินข้าวคนเดียวตลอด เพราะโค้ชบอกนักมวยดาวห้ามสนิทกับใคร"},
  {n:"fah",f:"flustered",l:"casual",t:"ที่นี่ทุกคนกินข้าวพร้อมกัน แถมแย่งไข่เจียวกันด้วย …ฟ้าชอบ อย่าบอกใครนะ"},
  {n:"fah",f:"happy",l:"casual",t:"ผมสีเงินคือของฟ้านะ! ใครย้อมตามโดนเตะ! …ยกเว้นผู้จัดการ ผู้จัดการย้อมได้"}]},
 e_ployjoin:{c:"ploy",r:"SR",t:"ชาแก้วแรกที่ศิริชัย",hint:"พลอยย้ายมาฟื้นตัวที่ค่ายศิริชัย",bg:"camp",need:G=>inCamp(G,"ploy"),steps:[
  {n:"nar",t:"เช้ามืดวันแรก พลอยตื่นก่อนทุกคน เดินไม้ค้ำช้า ๆ ไปต้มน้ำในครัวเล็ก ๆ ของค่าย"},
  {n:"ploy",f:"happy",l:"casual",t:"ตื่นเช้าเหมือนกันนี่ …ชาอู่หลงที่แม่ฝากมาจากบ้าน ดื่มด้วยกันไหม"},
  {n:"ploy",f:"sad",l:"casual",t:"ที่พยัคฆ์ทอง ตีห้าคือเวลาวิ่งสิบกิโล ไม่ใช่เวลาชงชา พี่ลืมไปแล้วว่าเช้าแบบนี้มันเงียบได้ขนาดนี้"},
  {n:"ploy",f:"flustered",l:"casual",t:"ขอบคุณที่รับพี่มานะ …ไม่ใช่ในฐานะอัจฉริยะ แต่ในฐานะคนเจ็บคนหนึ่ง"},
  {n:"ploy",f:"happy",l:"casual",t:"พอเข่าหาย พี่จะซ้อมให้กะทิเอง ถือว่าเป็นค่าเช่าห้อง"}]},
 h_kati:{c:"kati",r:"SR",t:"หนูเรียกชื่อได้ไหมคะ",hint:"ความสนิทกับกะทิถึง ♥ Lv.11",bg:"night",need:G=>(G.F.kati.bond||0)>=100,steps:[
  {n:"nar",t:"คืนหนึ่งหลังซ้อมเย็น มีเสียงเคาะประตูเบา ๆ กะทิแง้มประตูโผล่หน้ามาครึ่งหนึ่ง แก้มแดงกว่าตอนซ้อมเสียอีก"},
  {n:"kati",f:"flustered",l:"casual",t:"ผู้จัดการคะ …หนูขออะไรอย่างหนึ่งได้ไหม"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`ตอนอยู่กันสองคน หนูขอเรียกว่า "${G.player.name}" ได้ไหมคะ …เวลาเรียกผู้จัดการ มันไกลไปนิดนึง`},
  {n:"kati",f:"happy",l:"casual",t:G=>`${G.player.name} …${G.player.name} …อืม เรียกแล้วใจเต้นแปลก ๆ ค่ะ หนูไปนอนก่อนนะคะ!`}]},
 h_mali:{c:"mali",r:"SR",t:"จดหมายฉบับที่ส่งจริง",hint:"ความสนิทกับมะลิถึง ♥ Lv.11",bg:"camp",need:G=>(G.F.mali.bond||0)>=100,steps:[
  {n:"nar",t:"มะลิยื่นซองจดหมายให้ ปากซองยังไม่ได้ปิด ด้านหน้าเขียนว่า 'ถึงแม่'"},
  {n:"mali",f:"flustered",l:"casual",t:"ผู้จัดการช่วยอ่านก่อนส่งได้ไหมคะ หนูกลัวเขียนผิด …ไม่ใช่ค่ะ หนูอยากให้ผู้จัดการอ่าน"},
  {n:"nar",t:"'แม่จ๋า หนูสบายดี ค่ายนี้มีคนที่ทำให้หนูรู้สึกว่ามีบ้านอีกหลัง วันหนึ่งหนูจะพาเขาไปกราบแม่นะ'"},
  {n:"mali",f:"happy",l:"casual",t:"ย่อหน้าสุดท้ายห้ามแก้นะคะ! …หนูตั้งใจเขียนแบบนั้นจริง ๆ ค่ะ"}]},
 h_rin:{c:"rin",r:"SR",t:"ค่าของ X",hint:"ความสนิทกับรินถึง ♥ Lv.11",bg:"night",need:G=>(G.F.rin.bond||0)>=100,steps:[
  {n:"nar",t:"รินวางสมุดสถิติเล่มที่สิบสามลงตรงหน้าคุณ หน้าสุดท้ายมีสมการเดียว ขีดเส้นใต้สองเส้น"},
  {n:"rin",f:"flustered",l:"casual",t:"จำสมการ 'X = ?' ได้ไหมคะ ฉันแก้ได้แล้ว"},
  {n:"rin",f:"flustered",l:"casual",t:G=>`X = ${G.player.name} …เหตุผลเดียวที่ฉันยังอยู่ค่ายนี้ทั้งที่มีข้อเสนอดีกว่า คือตัวแปรนี้ตัวเดียว`},
  {n:"rin",f:"flustered",l:"casual",t:"ฉันตรวจคำตอบแล้วสิบเจ็ดรอบ ไม่มีข้อผิดพลาด …ไม่ต้องตอบตอนนี้ก็ได้ค่ะ ข้อมูลนี้ไม่มีวันหมดอายุ"}]},
 h_ploy:{c:"ploy",r:"SR",t:"เรียกพี่ว่าพลอยเฉย ๆ",hint:"ความสนิทกับพลอยถึง ♥ Lv.11",bg:"river",need:G=>(G.F.ploy.bond||0)>=100,steps:[
  {n:"nar",t:"ริมน้ำปิงตอนพลบค่ำ พลอยโยนหินแบนลงน้ำ มันกระโดดได้เจ็ดครั้งพอดี"},
  {n:"ploy",f:"happy",l:"casual",t:"ทุกคนเรียกฉันว่าพี่พลอย อัจฉริยะพลอย กัปตันพลอย …ไม่มีใครเรียกพลอยเฉย ๆ เลย"},
  {n:"ploy",f:"flustered",l:"casual",t:"คุณลองเรียกดูได้ไหม …แค่ 'พลอย'"},
  {n:"ploy",f:"happy",l:"casual",t:"…อืม แบบนี้แหละ ดีกว่าฉายาทุกอันที่เคยได้มา"}]},
 h_fah:{c:"fah",r:"SR",t:"ฟ้าหลังฝนของจริง",hint:"ความสนิทกับฟ้าถึง ♥ Lv.11",bg:"camp",need:G=>(G.F.fah.bond||0)>=100,steps:[
  {n:"nar",t:"ฝนเพิ่งหยุด ฟ้าวิ่งมาลากแขนคุณออกไปกลางลานค่ายทั้งที่พื้นยังเปียก"},
  {n:"fah",f:"happy",l:"casual",t:"ดูสิ! รุ้งสองชั้น! แม่บอกว่าถ้าเห็นรุ้งสองชั้นกับใคร คนนั้นจะอยู่ด้วยกันไปนาน ๆ"},
  {n:"fah",f:"flustered",l:"casual",t:"…ฟ้าไม่ได้แต่งขึ้นนะ! แม่พูดจริง! …ครึ่งนึง"},
  {n:"fah",f:"happy",l:"casual",t:"เพราะงั้นห้ามหนีนะ ฟ้าเห็นรุ้งกับนายแล้ว ตามกฎของแม่ นายต้องอยู่กับฟ้าไปนาน ๆ"}]},
 b_kati:{c:"kati",r:"R",t:"ขนมครกเทียนเล่มเดียว",hint:"ฉลองวันเกิดกะทิ",bg:"camp",need:G=>bdGot(G,"kati"),steps:[
  {n:"nar",t:"ขนมครกถาดเล็กวางอยู่บนโต๊ะ มีเทียนปักอยู่ตรงกลางเล่มเดียว เพราะหาเค้กไม่ทัน"},
  {n:"kati",f:"happy",l:"casual",t:"ปู่ก็ปักเทียนบนขนมครกแบบนี้ทุกปีเลยค่ะ ตอนเด็ก ๆ หนูนึกว่าวันเกิดทุกคนต้องเป่าขนมครก"},
  {n:"kati",f:"flustered",l:"casual",t:"ขออธิษฐานนะคะ …ไม่บอกหรอก แต่มีผู้จัดการอยู่ในนั้นด้วย"}]},
 b_mali:{c:"mali",r:"R",t:"เค้กชิ้นที่สองส่งไปบ้าน",hint:"ฉลองวันเกิดมะลิ",bg:"camp",need:G=>bdGot(G,"mali"),steps:[
  {n:"nar",t:"มะลิตัดเค้กวันเกิดตัวเอง แล้วรีบห่อชิ้นที่ใหญ่ที่สุดใส่กล่อง"},
  {n:"mali",f:"happy",l:"casual",t:"ชิ้นนี้หนูจะส่งไปให้น้อง ๆ ที่บ้านค่ะ ไปรษณีย์สองวันถึง น่าจะยังไม่เสีย… มั้งคะ"},
  {n:"mali",f:"flustered",l:"casual",t:"ชิ้นนี้ของผู้จัดการ ชิ้นที่มีสตรอว์เบอร์รีเยอะที่สุดเลยนะคะ หนูเลือกเอง~"}]},
 b_rin:{c:"rin",r:"R",t:"วันเกิดที่ไม่ได้จดไว้",hint:"ฉลองวันเกิดริน",bg:"cafe",need:G=>bdGot(G,"rin"),steps:[
  {n:"nar",t:"รินจ้องของขวัญในมือนานเกินสิบวินาที ซึ่งนานผิดปกติสำหรับคนที่ตัดสินใจทุกอย่างเร็ว"},
  {n:"rin",f:"surprised",l:"casual",t:"ฉันไม่เคยบอกใครเรื่องวันเกิด …คุณรู้ได้ยังไงคะ ข้อมูลรั่วจากไหน"},
  {n:"rin",f:"flustered",l:"casual",t:"…ไม่ต้องบอกก็ได้ ฉันจะจดวันนี้ไว้ในหมวด 'วันที่ดี' แล้วขีดเส้นใต้สองเส้น"}]},
 b_ploy:{c:"ploy",r:"R",t:"วันปีใหม่ของพลอย",hint:"ฉลองวันเกิดพลอย",bg:"temple",need:G=>bdGot(G,"ploy"),steps:[
  {n:"nar",t:"วันเกิดพลอยตรงกับวันปีใหม่พอดี ทั้งชีวิตเลยไม่เคยมีใครจำได้ เพราะทุกคนยุ่งกับการฉลองปีใหม่"},
  {n:"ploy",f:"surprised",l:"casual",t:"…คุณจำได้ด้วยเหรอ วันที่หนึ่งมกรา ทุกคนลืมหมด รวมทั้งตัวพี่เองบางปี"},
  {n:"ploy",f:"happy",l:"casual",t:"ปีนี้พี่จะนับว่าเป็นวันเกิดของพี่จริง ๆ ไม่ใช่แค่วันหยุดของคนอื่น ขอบคุณนะ"}]},
 b_fah:{c:"fah",r:"R",t:"ฮัลโลวีนผมสีเงิน",hint:"ฉลองวันเกิดฟ้า",bg:"market",need:G=>bdGot(G,"fah"),steps:[
  {n:"nar",t:"วันเกิดฟ้าตรงกับวันฮัลโลวีน เธอแต่งเป็นแม่มดผมสีเงิน เดินแจกลูกอมทั้งตลาด"},
  {n:"fah",f:"happy",l:"casual",t:"วันนี้วันของฟ้า! ทั้งโลกแต่งตัวฉลองให้ฟ้า! …ไม่ใช่เหรอ ช่างเถอะ ฟ้าคิดว่าใช่"},
  {n:"fah",f:"flustered",l:"casual",t:"ของขวัญนาย ฟ้าจะเก็บไว้ในกล่องพิเศษ …อย่าคิดมากนะ กล่องนี้มีของแค่ชิ้นเดียว"}]}});

// ===== v1.57: when the camp gets rich, funny little disasters eat some of the money =====
const DRAIN_MIN=70000;
const drainAmt=G=>Math.max(3000,Math.round(Math.min(20000,G.cash*.12)/100)*100);
const drainOk=(G,salt)=>G.cash>=DRAIN_MIN&&G.week>=4&&absWeek(G)>=(((G.flags||{}).drainWk)||0)+5&&srand(G,salt)<.35;
const drainPay=(G,mul)=>{const a=Math.round(drainAmt(G)*mul/100)*100;G.cash-=a;G.flags.drainWk=absWeek(G);return a;};
const DRAINS=[
 {id:"drain_cat",need:G=>hasPet(G,"cat"),steps:G=>[{n:"nar",t:`${petIntro(G,"cat")}ไล่จับแมลงเม่าแล้วกระโจนใส่จอทีวีจอใหม่ของค่าย จอแตกเป็นลายใยแมงมุม แมวนั่งเลียอุ้งเท้าเหมือนไม่มีอะไรเกิดขึ้น`},{n:"coach",t:"…จอนี้ครูเพิ่งผ่อนงวดแรกเองนะ"}],cul:G=>petName(G,"cat")},
 {id:"drain_rooster",need:G=>hasPet(G,"rooster"),steps:G=>[{n:"nar",t:`${petIntro(G,"rooster")}หลุดออกจากค่ายไปบุกร้านข้าวมันไก่หน้าตลาด จิกไก่ต้มที่แขวนโชว์จนหล่นทั้งราว`},{n:"npc",who:"เจ๊ร้านข้าวมันไก่",t:"ไก่เป็นมาตีกับไก่ต้ม! ใครจะรับผิดชอบ!"}],cul:G=>petName(G,"rooster")},
 {id:"drain_roof",need:G=>inCamp(G,"kati"),steps:G=>[{n:"nar",t:"เสียงตูม! กะทิเตะกระสอบทรายแรงจนตะขอหลุด กระสอบลอยทะลุหลังคาสังกะสีไปตกบ้านข้าง ๆ"},{n:"kati",f:"flustered",l:"train",t:"ห-หนูแค่ลองเตะแบบที่ครูสอนเมื่อวาน! ไม่คิดว่าจะได้ผลขนาดนี้!"}],cul:G=>"กะทิ"},
 {id:"drain_banquet",need:G=>true,steps:G=>[{n:"nar",t:"ครูแดงจัดงานคืนสู่เหย้าศิษย์เก่ารุ่นปู่ชัย สั่งโต๊ะจีนมาสิบโต๊ะ แล้วเซ็นบิลในนามค่าย"},{n:"coach",t:"เฮ้ย… ครูนึกว่ามาแค่สามโต๊ะ ใครชวนทั้งอำเภอมาวะ"}],cul:G=>"ครูแดง"},
 {id:"drain_durian",need:G=>inCamp(G,"mali"),steps:G=>[{n:"nar",t:"รถกระบะขนทุเรียนหมอนทองสามเข่งมาจอดหน้าค่าย ใบเสร็จระบุผู้สั่ง: มะลิ"},{n:"mali",f:"happy",l:"casual",t:"หน้าทุเรียนค่ะ! หนูอยากให้ทุกคนได้กิน! …แต่ไม่คิดว่าเข่งนึงจะใหญ่ขนาดนี้"}],cul:G=>"มะลิ"},
 {id:"drain_flamingo",need:G=>inCamp(G,"fah")||inCamp(G,"kati"),steps:G=>{const w=inCamp(G,"fah")?"fah":"kati";return [{n:"nar",t:"ตีสอง มีคนนั่งดูไลฟ์ขายของแล้วกดสั่งด้วยบัตรค่าย เช้ามามีห่วงยางฟลามิงโกสีชมพูสี่สิบตัวกองหน้าค่าย"},{n:w,f:"flustered",l:"casual",t:w==="fah"?"ก็มันลดราคาเหลือตัวละเก้าบาทนี่นา! …อ๋อ เก้าสิบเก้า ฟ้าอ่านผิด":"หนูนึกว่าตัวละเก้าบาท! …เก้าสิบเก้าเหรอคะ หนูอ่านผิด"}];},cul:G=>inCamp(G,"fah")?"ฟ้า":"กะทิ"}];
DRAINS.forEach((D,k)=>{
  const optPay={t:"จ่ายไป แล้วหัวเราะด้วยกัน (ทุกคนกำลังใจ +4)",fx:G2=>{G2._drain=drainPay(G2,1);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+4);});},
    then:[{inject:G2=>[{n:"nar",t:`จ่ายไป ${fmt(G2._drain)} · ค่ายหัวเราะกันทั้งคืน เรื่องนี้กลายเป็นตำนานประจำค่าย`}]}]};
  const optHalf=G=>({t:`ต่อรอง และให้${D.cul(G)}ช่วยทำงานใช้หนี้ (จ่ายครึ่งเดียว)`,fx:G2=>{G2._drain=drainPay(G2,.5);},
    then:[{inject:G2=>[{n:"nar",t:`จ่ายไป ${fmt(G2._drain)} · ${D.cul(G2)}ไปช่วยงานจนครบ แต่ก็บ่นทั้งสัปดาห์`}]}]});
  EVENTS.push({id:D.id,annual:true,look:"casual",bg:"camp",when:G=>D.need(G)&&drainOk(G,301+k*17),
    steps:[{inject:G=>D.steps(G).concat([{n:"nar",t:`ค่าเสียหายประมาณ ${fmt(drainAmt(G))}`},{choice:[optPay,optHalf(G)]}])}]});});

// ===== v1.58: cards round 2 — gacha cards, stardust (✦), pity, duplicates upgrade then turn to dust =====
Object.assign(CARDS,{
 g_kati_n:{g:1,c:"kati",r:"N",t:"ผ้าพันมือตากแดด",bg:"camp",steps:[{n:"nar",t:"ราวตากผ้าหลังค่ายมีผ้าพันมือสีแดงเรียงเป็นแถว กะทิหนีบไม้หนีบทีละอันอย่างตั้งใจ"},{n:"kati",f:"happy",l:"casual",t:"ต้องตากให้แห้งสนิทนะคะ ไม่งั้นจะเหม็นอับ ปู่บอกว่านักมวยที่ดูแลผ้าพันมือไม่ดี ก็ดูแลตัวเองไม่ดี"}]},
 g_mali_n:{g:1,c:"mali",r:"N",t:"ลูกอมในกระเป๋า",bg:"gym",steps:[{n:"nar",t:"มะลิล้วงกระเป๋ากางเกงมวย หยิบลูกอมออกมาหนึ่งกำมือ แจกทุกคนรอบเวที"},{n:"mali",f:"happy",l:"train",t:"ลูกอมมะขามจากบ้านค่ะ! กินแล้วตาสว่าง ซ้อมต่อได้อีกสามยก… หนูมั่วเอานะ แต่อร่อยจริง!"}]},
 g_rin_n:{g:1,c:"rin",r:"N",t:"ปากกาสามสี",bg:"gym",steps:[{n:"nar",t:"รินจดสถิติด้วยปากกาสามสี แดงคือพลาด น้ำเงินคือเข้าเป้า เขียวคือ…"},{n:"rin",f:"flustered",l:"casual",t:"เขียวคือช่วงที่คุณยิ้มให้นักมวยค่ะ …ฉันแค่ทดลองดูว่ามันส่งผลต่อผลงานไหม ผลคือส่งค่ะ"}]},
 g_ploy_n:{g:1,c:"ploy",r:"N",t:"แมวที่ไม่ยอมให้อุ้ม",bg:"river",steps:[{n:"nar",t:"แมวจรตัวหนึ่งเดินผ่าน พลอยนั่งยองลงยื่นมือช้า ๆ แมวสะบัดหน้าหนี"},{n:"ploy",f:"sad",l:"casual",t:"…มันไม่ชอบพี่ ไม่เป็นไร พี่ชินแล้ว คนที่แข็งเกินไปไม่ค่อยมีใครอยากเข้าใกล้หรอก"}]},
 g_fah_n:{g:1,c:"fah",r:"N",t:"เซลฟี่สามสิบรูป",bg:"fair",steps:[{n:"nar",t:"งานวัด ฟ้ายื่นโทรศัพท์ให้ถ่ายรูปให้ แล้วเปลี่ยนท่าสามสิบท่าในหนึ่งนาที"},{n:"fah",f:"happy",l:"casual",t:"เอารูปที่ฟ้าดูเท่ที่สุด! …ไม่สิ ที่ดูน่ารักที่สุด! …ไม่สิ เอาทุกรูปเลย!"}]},
 g_kati_sr:{g:1,c:"kati",r:"SR",t:"เข็มขัดในฝันของปู่",bg:"night",steps:[{n:"nar",t:"กะทิเปิดกล่องไม้เก่าใต้เตียงปู่ ข้างในมีภาพวาดดินสอรูปเข็มขัดแชมป์ที่ไม่เคยมีอยู่จริง"},{n:"kati",f:"sad",l:"casual",t:"ปู่วาดไว้ตอนเปิดค่าย บอกว่าวันหนึ่งค่ายนี้จะมีเข็มขัดเส้นนี้ …ปู่ไม่ได้เห็น"},{n:"kati",f:"happy",l:"casual",t:"แต่ผู้จัดการจะพาหนูไปเอามาให้ปู่ดูใช่ไหมคะ ปู่ต้องมองอยู่แน่ ๆ"}]},
 g_mali_sr:{g:1,c:"mali",r:"SR",t:"จดหมายถึงแม่",bg:"camp",steps:[{n:"nar",t:"มะลิฟุบหลับบนโต๊ะ มีจดหมายเขียนค้างไว้ครึ่งหน้า"},{n:"nar",t:"'แม่จ๋า ที่นี่มีผู้จัดการใจดีมาก ไม่เคยดุ ซื้อขนมให้ ชมหนูทุกครั้งที่ชนะ หนูไม่ได้เหงาแล้วนะแม่…'"},{n:"mali",f:"flustered",l:"casual",t:"(ตื่นขึ้นมา) อ๊ะ! ห้ามอ่านค่ะ!! …อ่านไปถึงไหนแล้วคะ!?"}]},
 g_rin_sr:{g:1,c:"rin",r:"SR",t:"สมการที่แก้ไม่ได้",bg:"cafe",steps:[{n:"nar",t:"กระดาษบนโต๊ะรินเต็มไปด้วยสมการ บรรทัดสุดท้ายเขียนว่า 'ตัวแปร X = ?'"},{n:"rin",f:"flustered",l:"casual",t:"X คือเหตุผลที่ฉันยังอยู่ค่ายนี้ทั้งที่มีข้อเสนอที่ดีกว่า …ฉันแก้มาสามเดือนแล้วค่ะ"},{n:"rin",f:"happy",l:"casual",t:"แต่พอคุณนั่งตรงนี้ คำตอบก็ชัดขึ้นมาเอง …ไม่ต้องถามนะคะว่าคืออะไร"}]},
 g_ploy_sr:{g:1,c:"ploy",r:"SR",t:"รูปถ่ายใบเดียวในกระเป๋า",bg:"river",steps:[{n:"nar",t:"กระเป๋าสตางค์พลอยหล่นเปิด มีรูปถ่ายเก่าใบเดียว เด็กผู้หญิงผมสั้นใส่นวมใหญ่กว่าหัว ยืนข้างผู้หญิงคนหนึ่ง"},{n:"ploy",f:"sad",l:"casual",t:"แม่พี่เอง วันแรกที่พี่ขึ้นเวที แม่ร้องไห้ทั้งไฟต์ …ทั้งที่พี่ชนะ"},{n:"ploy",f:"flustered",l:"casual",t:"ตอนนั้นไม่เข้าใจ ตอนนี้เข้าใจแล้ว …เวลามีคนที่เราห่วงขึ้นเวที มันน่ากลัวกว่าขึ้นเองอีก"}]},
 g_fah_sr:{g:1,c:"fah",r:"SR",t:"ฟ้าหลังฝน",bg:"river",steps:[{n:"nar",t:"ฝนหยุด ฟ้าวิ่งออกไปกลางลานแล้วชี้ขึ้นข้างบน รุ้งกินน้ำพาดข้ามแม่น้ำ"},{n:"fah",f:"happy",l:"casual",t:"เห็นไหม! ชื่อฟ้าไม่ได้แปลว่าท้องฟ้าธรรมดานะ แม่บอกว่าฟ้าหลังฝน ฟ้าที่สวยที่สุด!"},{n:"fah",f:"flustered",l:"casual",t:"…ฟ้าไม่เคยเล่าให้ใครฟังเลยนะ เพราะมันเขินอ่ะ"}]},
 /* v1.87: an SSR for every girl — gacha only, each with its own epilogue, special scene and minigame */
 g_mali_ssr:{g:1,c:"mali",r:"SSR",t:"พามากราบแม่",bg:"farm",ci:"mali_casual",q:"บ้านหลังที่สองของหนู ได้มาเจอบ้านหลังแรกแล้วค่ะ",steps:[{n:"nar",t:"รถทัวร์เที่ยวสุดท้ายจอดหน้าปากซอยตอนตีห้า มะลิกระโดดลงไปก่อน แล้วหันมาโบกมือเหมือนกลัวคุณจะเปลี่ยนใจนั่งรถกลับ"},{n:"mali",f:"happy",l:"casual",t:"ถึงแล้วค่ะ! บ้านหนูอยู่สุดทุ่งนั่น ที่มีต้นมะม่วงใหญ่ ๆ แม่ปลูกไว้ตั้งแต่วันที่หนูเกิด"},{n:"nar",t:"ทุ่งนาสีเขียวยาวสุดตา ปลายทางมีบ้านไม้ใต้ถุนสูง ผู้หญิงคนหนึ่งยืนเอามือป้องตามองมาตั้งแต่ไกล"},{n:"npc",who:"แม่มะลิ",img:"mali_mom_tear",t:"มาแล้วหรอ! มะลิ ลูกแม่… ผอมลงม้าย อยู่ค่ายนั่นกินข้าวอิ่มม้าย"},{n:"mali",f:"flustered",l:"casual",t:"แม่! หนูอ้วนขึ้นตั้งสองโลค่ะ ผู้จัดการเลี้ยงข้าวหนูทุกครั้งที่ชนะ…"},{n:"nar",t:"มะลิดึงแขนคุณให้นั่งลงบนแคร่ แล้วพนมมือก้มกราบแม่ คุณกราบตามโดยไม่ต้องมีใครบอก"},{n:"npc",who:"แม่มะลิ",t:"จดหมายทุกฉบับ ลูกเขียนถึงแต่ผู้จัดการ เขียนจนแม่อยากเห็นหน้า …ฝากลูกแม่ด้วยนะ ลูกคนนี้ใจใหญ่กว่าตัว"},{choice:[{t:"รับปากว่าจะดูแลมะลิให้ดีที่สุด",then:[{n:"mali",f:"flustered",l:"casual",t:"ผู้จัดการ!! …พูดแบบนั้นต่อหน้าแม่ หนูจะเอาหน้าไปไว้ไหนคะ"},{n:"npc",who:"แม่มะลิ",img:"mali_mom_laugh",t:"ฮ่า ๆ หน้าแดงเหมือนตอนเด็ก ๆ เลยลูกคนนี้"}]},{t:"บอกว่ามะลิต่างหากที่ดูแลทั้งค่าย",then:[{n:"mali",f:"happy",l:"casual",t:"ไม่จริงค่ะแม่! …ก็จริงนิดนึง หนูทำกับข้าวให้ทุกคนกินทุกวันเสาร์"},{n:"npc",who:"แม่มะลิ",t:"สอนไว้ไม่เสียของ"}]}]},{n:"nar",t:"ตกเย็น ทั้งหมู่บ้านมาล้อมวงกินข้าวใต้ถุนบ้าน เด็ก ๆ มามุงขอจับนวมสีน้ำเงินของมะลิ"},{n:"mali",f:"happy",l:"casual",t:"ตอนเด็ก ๆ ทุกคนบอกว่าหนูตัวเล็กเกิน ชกมวยไม่ได้หรอก …วันนี้เด็ก ๆ เรียกหนูว่าพี่นักมวย"},{n:"mali",f:"flustered",l:"casual",t:"ขอบคุณที่มาด้วยนะคะ บ้านหลังที่สองของหนู ได้มาเจอบ้านหลังแรกแล้วค่ะ"}]},
 g_rin_ssr:{g:1,c:"rin",r:"SSR",t:"หน้าที่ไม่มีตัวเลข",bg:"local",ci:"rin_fight_happy",face:"rin_happy_face",q:"วันนี้ฉันชนะ เพราะเชื่อคนคนหนึ่ง ที่เชื่อฉันก่อน",steps:[{n:"nar",t:"ยกสาม คู่ชกเปลี่ยนการ์ดเป็นถนัดซ้าย ทุกอย่างที่รินจดไว้ในสมุดสามสิบหน้าใช้ไม่ได้อีกต่อไป"},{n:"nar",t:"รินกลับมานั่งมุมทั้งที่ยังหอบ มือขยับขึ้นไปจะดันแว่นที่ไม่ได้ใส่อยู่"},{n:"rin",f:"sad",l:"fight",t:"ข้อมูลผิดหมดเลยค่ะ ฉันไม่มีแผนสำรอง …ฉันไม่รู้ว่าต้องทำอะไรต่อ"},{choice:[{t:"บอกให้ลืมสมุด แล้วชกแบบที่ใจบอก",then:[{n:"rin",f:"flustered",l:"fight",t:"แบบที่ใจบอก… นั่นไม่ใช่ตัวแปรที่วัดได้นะคะ …แต่ก็ได้ค่ะ ครั้งเดียว"}]},{t:"บอกว่าเชื่อในตัวรินมากกว่าสมุดทุกเล่ม",then:[{n:"rin",f:"flustered",l:"fight",t:"โอกาสที่คุณพูดถูก… ไม่ ฉันจะไม่คำนวณ ฉันเชื่อเลยค่ะ"}]}]},{n:"nar",t:"ยกสี่ รินไม่ได้นับก้าว ไม่ได้อ่านจังหวะไหล่ เธอแค่เห็นช่องว่าง แล้วเตะเข้าไป"},{n:"nar",t:"เตะซ้ายเข้าก้านคอเต็ม ๆ คู่ชกทรุดลงกลางเวที กรรมการนับไม่ทันถึงสิบ"},{n:"coach",t:"ท่านั้นไม่มีในสมุดเล่มไหนเลยนะริน"},{n:"rin",f:"happy",l:"fight",t:"ค่ะ ไม่มี …ตอนนั้นในหัวฉันว่างเปล่า ไม่มีตัวเลขเลยสักตัว"},{n:"nar",t:"คืนนั้นรินเปิดสมุดเล่มใหม่ หน้าแรกไม่มีตาราง ไม่มีตัวเลข มีแค่บรรทัดเดียว"},{n:"nar",t:"'วันนี้ฉันชนะ เพราะเชื่อคนคนหนึ่ง ที่เชื่อฉันก่อน'"},{n:"rin",f:"flustered",l:"casual",t:"อย่าอ่านออกเสียงสิคะ! …ฉันเขียนผิดไวยากรณ์หรือเปล่า ไม่ต้องตอบค่ะ"}]},
 g_ploy_ssr:{g:1,c:"ploy",r:"SSR",t:"แถวหน้าสุดของแม่",bg:"final",ci:"ploy_fight_happy",face:"ploy_happy_face",q:"ใบนี้พี่ส่งเอง เพราะคุณทำให้พี่กล้า",steps:[{n:"nar",t:"คืนชิงแชมป์ ที่นั่งริมเวทีหมายเลขหนึ่งมีผู้หญิงคนหนึ่งนั่งตัวตรง ไม่ใส่หมวก ไม่ปิดหน้า"},{n:"npc",who:"แม่พลอย",t:"ลูกส่งตั๋วแถวหน้ามาให้เอง ยี่สิบปีแล้วที่ไม่เคยนั่งตรงนี้ …มือแม่ยังสั่นอยู่เลย"},{n:"nar",t:"หลังเวที พลอยพันมือเสร็จนานแล้ว แต่ยังไม่ยอมลุก"},{n:"ploy",f:"flustered",l:"fight",t:"แม่มาจริงเหรอ …ถ้าพี่โดนเตะจนเลือดออก แม่จะร้องไห้อีกไหม"},{choice:[{t:"บอกให้ชกให้แม่เห็นว่าพลอยสนุกกับมวย",then:[{n:"ploy",f:"happy",l:"fight",t:"สนุก… ใช่ พี่ลืมไปแล้วว่ามวยเคยสนุก ตั้งแต่ไม่มีใครดูนอกจากกรรมการ"}]},{t:"บอกว่าจะยืนมุมให้ ไม่ขยับไปไหนทั้งไฟต์",then:[{n:"ploy",f:"happy",l:"fight",t:"ตรงมุมนั้นนะ ห้ามขยับ พี่จะหันมามองบ่อย ๆ"}]}]},{n:"nar",t:"ทุกครั้งที่เข้าคลินช์ พลอยแอบเหลือบมองแถวหน้า แม่ของเธอไม่ได้ปิดตา แม่ตะโกนเชียร์จนเสียงแหบ"},{n:"nar",t:"เข่าที่สิบเจ็ดของคืนนั้นเข้าเต็มลำตัว คู่ชกยกมือยอมแพ้ พลอยยืนนิ่งกลางเวที แล้วทำสิ่งที่ไม่มีใครเคยเห็น"},{n:"nar",t:"เธอยิ้ม ยิ้มกว้างจนตาหยี แล้วชี้ไปที่แถวหน้าสุด"},{n:"npc",who:"แม่พลอย",img:"ploy_mom_cry",t:"พลอย! ลูกแม่ยิ้มแล้ว! ยี่สิบปี แม่เพิ่งเห็นลูกยิ้มบนเวที!"},{n:"ploy",f:"flustered",l:"fight",t:"…อย่ามองหน้าพี่ตอนนี้ พี่ไม่ได้ร้องไห้ เหงื่อเข้าตาเฉย ๆ"},{n:"ploy",f:"happy",l:"casual",t:"ตั๋วใบแรกที่ส่งไปให้แม่ คุณเป็นคนส่ง …ใบนี้พี่ส่งเอง เพราะคุณทำให้พี่กล้า"}]},
 g_fah_ssr:{g:1,c:"fah",r:"SSR",t:"คืนพายุเข้าค่าย",bg:"night",ci:"fah_casual",q:"ฟ้าไม่กลัวอะไรแล้ว!! …ยกเว้นฟ้าร้อง แต่มีคนนั่งเป็นเพื่อนแล้ว!!",steps:[{n:"nar",t:"คืนก่อนไฟต์ใหญ่ของฟ้า พายุเข้าเชียงใหม่ ไฟดับทั้งค่าย ฟ้าร้องดังจนหลังคาสังกะสีสั่น"},{n:"nar",t:"มีเสียงเคาะประตูห้องทำงานเบา ๆ ฟ้ายืนอยู่หน้าประตู ห่มผ้าห่มลายเสือทั้งตัวจนเหลือแต่หน้า"},{n:"fah",f:"flustered",l:"casual",t:"ฟ้าไม่ได้กลัวนะ! …ห้องฟ้าหลังคารั่ว แค่นั้นเอง"},{n:"nar",t:"ฟ้าผ่าลงที่ไหนสักแห่งใกล้ ๆ ฟ้ากระโดดเข้ามาเกาะแขนคุณแน่น"},{n:"fah",f:"flustered",l:"casual",t:"…โอเค กลัว กลัวมาตั้งแต่เด็ก ชื่อฟ้าแต่กลัวฟ้าร้อง ตลกใช่ไหมล่ะ หัวเราะได้เลย"},{choice:[{t:"จุดเทียน แล้วชวนนั่งคุยจนพายุผ่าน",then:[{n:"fah",f:"happy",l:"casual",t:"…นายนี่ใจดีชะมัด ทำแบบนี้ฟ้าติดใจนะ"}]},{t:"บอกว่าตัวเองก็กลัวฟ้าร้องเหมือนกัน",then:[{n:"fah",f:"happy",l:"casual",t:"โกหก! …แต่ขอบใจที่โกหกนะ ฟ้ารู้สึกดีขึ้นจริง ๆ"}]}]},{n:"nar",t:"ใต้แสงเทียน ฟ้าเล่าว่าที่เธอแสบ ท้าทุกคน เพราะถ้าเสียงตัวเองดังพอ จะไม่มีใครได้ยินว่าข้างในเธอสั่น"},{n:"fah",f:"sad",l:"casual",t:"ก่อนขึ้นเวทีทุกครั้ง ฟ้ากลัวเหมือนตอนฟ้าร้องเลย …แต่ไม่เคยบอกใคร"},{n:"nar",t:"พายุหยุดตอนตีสี่ ฟ้าหลับคาไหล่คุณไปตั้งแต่เมื่อไหร่ก็ไม่รู้"},{n:"nar",t:"เช้านั้นท้องฟ้าใสจนเห็นดอยสุเทพชัดทั้งลูก คืนนั้นฟ้าชนะน็อกยกสอง แล้วคว้าไมค์กลางสนาม"},{n:"fah",f:"happy",l:"fight",t:"ฟ้าไม่กลัวอะไรแล้ว!! …ยกเว้นฟ้าร้อง แต่มีคนนั่งเป็นเพื่อนแล้ว!!"}]},
 g_kati_ssr:{"g":1,"c":"kati","r":"SSR","t":"มงคลเส้นใหม่","bg":"temple","ci":"kati_thai","face":"kati_thai_face","q":"ปู่คะ หนูไหว้ครูครบแล้ว …และครูของหนูก็อยู่ตรงนี้ด้วยค่ะ","steps":[{"n":"nar","t":"เช้ามืดวันทำบุญครบรอบปู่ชัย กะทิอุ้มกล่องไม้มาที่วัด ข้างในคือมงคลเก่าของปู่ ด้ายซีดจนเกือบเป็นสีขาว"},{"n":"kati","f":"flustered","l":"thai","t":"หลวงพ่อบอกว่ามงคลเส้นนี้เปื่อยแล้ว ใส่ขึ้นเวทีไม่ได้ …แต่หนูอยากให้ปู่อยู่ด้วยตอนหนูไหว้ครูค่ะ"},{"n":"npc","who":"หลวงพ่อ","t":"ด้ายเก่าก็ถักเข้ากับด้ายใหม่ได้ เหมือนค่ายนั่นแหละ รุ่นเก่าส่งต่อให้รุ่นใหม่ ผู้จัดการช่วยถือปลายด้ายไว้ทีสิ"},{"n":"nar","t":"คุณถือปลายด้ายไว้นิ่ง ๆ ขณะที่หลวงพ่อถักด้ายแดงเส้นใหม่พันรอบด้ายขาวเส้นเก่า กะทินั่งพนมมืออยู่เงียบ ๆ จนเสร็จ"},{"choice":[{"t":"ให้กะทิลองรำไหว้ครูที่ลานวัด","then":[{"n":"kati","f":"flustered","l":"thai","t":"ตรงนี้เลยเหรอคะ… งั้นผู้จัดการต้องนั่งดูตรงที่ปู่เคยนั่งนะคะ"}]},{"t":"บอกว่าเก็บไว้รำบนเวทีจริงดีกว่า","then":[{"n":"kati","f":"happy","l":"casual","t":"ค่ะ! งั้นวันนั้นผู้จัดการต้องอยู่มุมแดง ใกล้หนูที่สุดเลยนะคะ"}]}]},{"n":"nar","t":"ตกเย็น กะทิในชุดไทยสวมมงคลเส้นใหม่ รำไหว้ครูช้า ๆ รอบลานวัด ลมพัดใบโพธิ์ดังกราวเหมือนเสียงปรบมือ"},{"n":"kati","f":"flustered","l":"thai","t":"ปู่คะ หนูไหว้ครูครบแล้ว …และครูของหนูก็อยู่ตรงนี้ด้วยค่ะ"}]},
 g_team_ssr:{g:1,c:"kati",r:"SSR",t:"ค่ายศิริชัย ภาพหมู่",bg:"camp",steps:[{n:"nar",t:"เช้าวันพระ ทุกคนในค่ายมายืนเรียงหน้าป้ายที่ทาสีใหม่ ครูแดงตั้งกล้องเก่าของปู่ชัยบนขาตั้ง"},{n:"coach",t:"ทุกคนยิ้ม! กล้องตัวนี้ถ่ายรูปค่ายมาตั้งแต่รุ่นแรก ฟิล์มม้วนสุดท้ายแล้ว อย่าให้เสีย"},{n:"kati",f:"happy",l:"casual",t:"ผู้จัดการมายืนตรงกลางสิคะ! ตรงนั้นแหละ ที่เดิมของปู่"},{n:"nar",t:"แชะ — ภาพหมู่ใบแรกของค่ายศิริชัยรุ่นใหม่ ถูกใส่กรอบแขวนข้างรูปปู่ชัย"}]}});
/* v1.91.249 (Man): more gacha cards — a second N and a first R for every girl (stories about herself, not her family),
   plus two N and two R of Kru Daeng, played for laughs. Gacha now has an R tier. */
Object.assign(CARDS,{
 g_kati_n2:{g:1,c:"kati",r:"N",t:"ดริปกาแฟแก้วแรก",bg:"camp",steps:[{n:"nar",t:"เช้ามืด กะทิยืนหน้ากาต้มน้ำ ตั้งกรวยดริปที่เพิ่งสั่งออนไลน์ แล้วเทน้ำวนช้า ๆ ตั้งใจเหมือนจับเวลายก"},{n:"kati",f:"happy",l:"casual",t:"ชิมให้หนูหน่อยค่ะ! คลิปสอนบอกให้รินสามรอบ หนูรินไปห้ารอบ… เข้มเหมือนโดนศอกเลยใช่ไหมคะ"}]},
 g_mali_n2:{g:1,c:"mali",r:"N",t:"สติกเกอร์ช้างใส่นวม",bg:"camp",steps:[{n:"nar",t:"มะลิยื่นโทรศัพท์มาโชว์ สติกเกอร์ไลน์รูปช้างน้อยใส่นวมที่เธอวาดเองสิบหกแบบ"},{n:"mali",f:"happy",l:"casual",t:"หนูวาดเองค่ะ! ขายได้แล้วสามชุด… สองชุดพี่รินซื้อ อีกชุดหนูซื้อเองเพราะกดผิด"}]},
 g_rin_n2:{g:1,c:"rin",r:"N",t:"กราฟการนอน",bg:"night",steps:[{n:"nar",t:"ผนังห้องรินมีกราฟการนอนของตัวเองย้อนหลังสามเดือน จุดสีแดงคือคืนที่นอนไม่ถึงหกชั่วโมง"},{n:"rin",f:"flustered",l:"casual",t:"จุดแดงส่วนใหญ่ตรงกับคืนที่ฉันอ่านนิยายค่ะ ไม่ใช่คืนก่อนไฟต์ …ข้อมูลชุดนี้ห้ามบอกใคร"}]},
 g_ploy_n2:{g:1,c:"ploy",r:"N",t:"ตาชั่งตอนเช้า",bg:"camp",steps:[{n:"nar",t:"พลอยยืนบนตาชั่งตอนเช้า ก้มดูตัวเลข แล้วถอดนาฬิกาออก ยืนใหม่อีกรอบ"},{n:"ploy",f:"pout",l:"casual",t:"สองขีดนั่นคือนาฬิกา ไม่ใช่ข้าวมันไก่เมื่อวาน …ไม่ต้องจด"}]},
 g_fah_n2:{g:1,c:"fah",r:"N",t:"นาฬิกาปลุกสามเรือน",bg:"night",steps:[{n:"nar",t:"ห้องฟ้ามีนาฬิกาปลุกสามเรือน ตั้งห่างกันทีละห้านาที วางไว้คนละมุมห้อง"},{n:"fah",f:"flustered",l:"casual",t:"ไม่ใช่ว่าฟ้าตื่นยากนะ! ฟ้าแค่… ชอบเสียงนาฬิกา! …อย่ามองแบบนั้นสิ!"}]},
 g_kati_r:{g:1,c:"kati",r:"R",t:"รองเท้าวิ่งคู่ที่สาม",bg:"camp_day",steps:[{n:"nar",t:"ตีห้าครึ่ง กะทิยืนรอหน้าค่าย ใส่รองเท้าวิ่งคู่ใหม่สีส้มสะท้อนแสง"},{n:"kati",f:"happy",l:"train",t:"คู่ที่สามของปีแล้วค่ะ สองคู่แรกพื้นทะลุ หนูเลยเก็บเงินซื้อคู่ที่ดีที่สุดในร้าน ผู้จัดการวิ่งด้วยกันนะคะ แค่ห้ากิโลเอง"},{n:"nar",t:"กิโลที่สามคุณเริ่มหอบ กะทิวิ่งถอยหลังรอ แล้วร้องเพลงเชียร์ที่แต่งเองแบบไม่มีทำนอง"},{n:"kati",f:"flustered",l:"train",t:"ขอโทษค่ะ หนูลืมไปว่าไม่ใช่ทุกคนวิ่งทุกวัน… งั้นเดินกลับนะคะ ขากลับมีร้านโจ๊กเปิดแล้ว"},{n:"nar",t:"โจ๊กสองชาม กะทิเทพริกไทยเยอะจนจามสามที แล้วหัวเราะจนช้อนหล่น"},{n:"kati",f:"happy",l:"train",t:"พรุ่งนี้สี่กิโลพอค่ะ หนูจะวิ่งช้าลงให้ …แต่ห้ามแอบนอนต่อนะคะ!"}]},
 g_mali_r:{g:1,c:"mali",r:"R",t:"ขวัญใจเวทีลูกทุ่ง",bg:"fair",steps:[{n:"nar",t:"งานวัดมีประกวดร้องเพลงลูกทุ่ง มะลิแอบไปสมัครในชื่อ \"มะลิ ศิษย์ศิริชัย\""},{n:"mali",f:"flustered",l:"casual",t:"หนูไม่ได้หวังที่หนึ่งนะคะ แค่อยากร้องบนเวทีที่ไม่ต้องโดนต่อยบ้าง… ผู้จัดการนั่งแถวหน้าได้ไหมคะ หนูจะได้มองคนเดียว"},{n:"nar",t:"เพลงแรกเธอลืมเนื้อท่อนสอง แต่ฮัมต่อจนจบพร้อมยิ้มกว้าง คนดูปรบมือเหมือนเธอตั้งใจ"},{n:"npc",who:"พิธีกรงานวัด",t:"รางวัลขวัญใจมหาชน! น้องมะลิ รับพัดลมตั้งโต๊ะไปเลยหนึ่งตัว!"},{n:"mali",f:"happy",l:"casual",t:"พัดลมค่ะ!! เอาไปตั้งห้องซ้อมนะคะ คราวหน้าหนูจะจำเนื้อให้ครบ… แล้วขอเพลงช้ากว่านี้ด้วย"}]},
 g_rin_r:{g:1,c:"rin",r:"R",t:"เบี้ยหงายที่ไม่ได้นับ",bg:"temple",steps:[{n:"nar",t:"ลานวัดมีกระดานหมากรุกไทยวางบนโต๊ะไม้ เด็กผู้ชายตัวเล็ก ๆ คนหนึ่งท้ารินเล่นด้วย"},{n:"rin",f:"happy",l:"casual",t:"อายุเก้าขวบ เปิดเกมด้วยม้า… น่าสนใจค่ะ ฉันจะเล่นจริงจังนะคะ ไม่มีออมมือ"},{n:"nar",t:"สามสิบนาทีผ่านไป รินจ้องกระดานไม่กะพริบ เด็กกินไอติมหมดไปสองแท่งแล้ว"},{n:"rin",f:"flustered",l:"casual",t:"…ฉันแพ้ค่ะ เขาเดินเบี้ยหงายตาที่ฉันไม่ได้นับไว้ในสามตาข้างหน้า"},{choice:[{t:"บอกว่าแพ้เด็กก็ไม่เสียหาย",nk:1,then:[{n:"rin",f:"happy",l:"casual",t:"ไม่เสียหายค่ะ แต่ฉันจดชื่อเขาไว้แล้ว อาทิตย์หน้ามาแก้มือ… คุณมาด้วยนะคะ มาเป็นพยานว่าฉันไม่ได้ออมมือ"}]},{t:"ชวนไปซื้อไอติมปลอบใจ",then:[{n:"rin",f:"flustered",l:"casual",t:"ไอติมไม่ได้ช่วยให้คิดเร็วขึ้นหรอกค่ะ …แต่รสกะทิก็ได้ ฉันจะไม่บอกว่าอร่อยเพราะคนซื้อให้"}]}]}]},
 g_ploy_r:{g:1,c:"ploy",r:"R",t:"ชานมแก้วที่ทำเกิน",bg:"cafe",steps:[{n:"nar",t:"ร้านชานมปากซอยติดป้ายรับพนักงานพาร์ตไทม์ พลอยยืนอ่านนานผิดปกติ"},{n:"ploy",f:"flustered",l:"casual",t:"พี่ไม่เคยทำงานอะไรนอกจากชกมวยเลย …ขอลองวันเดียว แค่อยากรู้ว่าเป็นคนธรรมดามันเป็นยังไง"},{n:"nar",t:"บ่ายวันนั้นพลอยเขย่าแก้วแรงจนฝาหลุดสองครั้ง ลูกค้าคนหนึ่งขอถ่ายรูปคู่เพราะจำได้ว่าเป็นนักมวย"},{n:"ploy",f:"flustered",l:"casual",t:"เจ้าของร้านบอกว่าพี่เขย่าแก้วเหมือนจะน็อกมัน …แต่ยอดขายวันนี้สูงสุดของเดือนนะ"},{n:"ploy",f:"happy",l:"casual",t:"แก้วนี้พี่ทำเอง หวานน้อย ไข่มุกเยอะ …ไม่ได้ทำให้ใครหรอก ทำเกินมาแก้วนึงเท่านั้น"}]},
 g_fah_r:{g:1,c:"fah",r:"R",t:"เสือในตู้คีบ",bg:"market",steps:[{n:"nar",t:"ตู้คีบตุ๊กตาหน้าห้างมีเสือสีเทาตัวเดียวในกอง ฟ้าหยอดเหรียญไปแล้วสิบสองเหรียญ"},{n:"fah",f:"pout",l:"casual",t:"ตู้นี้โกง! ก้ามมันอ่อนตอนยกขึ้น ฟ้าดูออก! …อีกเหรียญเดียว ครั้งสุดท้ายจริง ๆ"},{choice:[{t:"ขอลองคีบให้เอง",then:[{n:"nar",t:"คุณกดปุ่มครั้งเดียว ก้ามคีบเสือขึ้นมาพอดีราวกับตู้ตั้งใจให้"},{n:"fah",f:"flustered",l:"casual",t:"…ได้ยังไงอ่ะ! ไม่ยุติธรรม! …แต่มันเป็นของฟ้าแล้วนะ ให้แล้วห้ามขอคืน!"}]},{t:"ยืนเชียร์อยู่ข้าง ๆ",then:[{n:"nar",t:"เหรียญที่สิบสาม ก้ามเกี่ยวหางเสือขึ้นมาได้ ฟ้ากระโดดจนคนทั้งชั้นหันมามอง"},{n:"fah",f:"happy",l:"casual",t:"เห็นไหม! ไม่ยอมแพ้ก็ได้ของ! ตั้งชื่อว่า 'ฟ้าน้อย' …ไม่ต้องหัวเราะ!"}]}]}]},
 g_coach_n:{g:1,c:"coach",face:"coach_face",r:"N",t:"รีโมตหายไปไหน",bg:"night",steps:[{n:"nar",t:"สามทุ่ม เสียงครูแดงดังทั่วค่าย ทุกคนต้องออกมาช่วยหารีโมตทีวี"},{n:"coach",t:"ละครจะเริ่มอีกห้านาที! ใครเห็นรีโมตบ้าง …ไม่ต้องมองครู ครูไม่ได้ทำหาย มันเดินไปเอง"},{n:"nar",t:"สุดท้ายเจอในกระเป๋าเสื้อครูแดงเอง ไม่มีใครกล้าพูดอะไร"}]},
 g_coach_n2:{g:1,c:"coach",face:"coach_face",r:"N",t:"ครูแดงหัดติ๊กต็อก",bg:"camp_day",steps:[{n:"nar",t:"ฟ้าตั้งโทรศัพท์ไว้หน้าเวที บอกว่าคลิปนี้ต้องมีครูแดงเต้นด้วย ยอดวิวจะทะลุแน่นอน"},{n:"coach",t:"ครูเตะครกได้ แต่ครูไม่เต้น! …สามสิบวินาทีพอนะ ท่าแรกยกแขนแบบนี้ใช่ไหม"},{n:"nar",t:"คลิปได้ยอดวิวสองแสน ทุกคอมเมนต์ถามคำถามเดียวกันว่า \"ลุงคนนี้ใคร\""}]},
 g_coach_r:{g:1,c:"coach",face:"coach_face",r:"R",t:"แอโรบิกวันพุธ",bg:"market",steps:[{n:"nar",t:"ครูแดงหายไปทุกเย็นวันพุธ วันนี้คุณแอบตามไป เจอครูยืนแถวหน้าสุดในคลาสแอโรบิกลานห้าง"},{n:"coach",t:"อย่ามาหัวเราะ! หมอบอกให้ออกกำลังแบบใหม่ เข่าจะได้ไม่ฝืด …ป้า ๆ แถวนี้ขยับดีกว่านักมวยค่ายเราอีกนะ"},{n:"npc",who:"ครูแอโรบิก",t:"คุณแดงคะ หันซ้ายค่ะ ซ้าย! คุณแดงหันขวามาสามเพลงแล้วนะคะ"},{n:"nar",t:"เพลงสุดท้าย ครูแดงเตะขาสูงตามจังหวะเป๊ะ ทั้งลานปรบมือให้"},{n:"coach",t:"…นั่นแหละ ท่ามวยมันอยู่ในทุกอย่าง ไปบอกเด็ก ๆ ด้วยว่าพุธหน้าครูไม่ว่าง"}]},
 g_coach_r2:{g:1,c:"coach",face:"coach_face",r:"R",t:"คาราโอเกะสิบบาท",bg:"fair",steps:[{n:"nar",t:"งานวัดมีตู้คาราโอเกะเพลงละสิบบาท ครูแดงแลกเหรียญมาเต็มกำมือ"},{n:"coach",t:"เพลงนี้ครูร้องชนะประกวดตอนอายุยี่สิบ ได้รางวัลเป็นมุ้งหนึ่งหลัง ฟังให้ดีนะ"},{n:"nar",t:"เสียงครูแดงดังทะลุลำโพง ไม่ตรงคีย์สักท่อน แต่คนทั้งซุ้มตบมือตามจังหวะ"},{choice:[{t:"ขึ้นไปร้องคู่",then:[{n:"coach",t:"ร้องเพี้ยนพอ ๆ กับครูเลยนะ ดี! ค่ายเดียวกันต้องเพี้ยนไปด้วยกัน"}]},{t:"อัดคลิปเก็บไว้",then:[{n:"nar",t:"สิบนาทีต่อมาคลิปขึ้นกลุ่มไลน์ค่าย มีสติกเกอร์หัวเราะสี่สิบเจ็ดอัน"},{n:"coach",t:"ใครส่ง!? …ช่างมัน ส่งให้ป้าแสงร้านข้าวแกงด้วย เขาชอบเพลงนี้"}]}]},{n:"coach",t:"คะแนนตู้ขึ้นหกสิบสอง …ตู้นี้ไม่รู้จักลูกคอ"}]}});
/* v1.91.249 (Man): round 2 — Nang Tani's own cards, funny ghost cards, and more funny cards.
   gh:1 = only in the gacha/album once Tani has woken (no spoilers) · gh:2 = once her shrine stands */
const cardOpen=(G,k)=>{const C=CARDS[k];if(!C)return true;if(C.fev&&typeof fevShown==="function"&&!fevShown(C.fev)&&!((G&&G.cards)||{})[k])return false;if(C.xlg&&!(typeof xlOn==="function"&&xlOn(G,C.c)))return false;if(!C.gh)return true;/* v1.91.326 (Man: new and old players should both see Tani's Christmas look) — her festival cards sit in the machine for everyone while it runs, and stay in the album for whoever drew them */
if(C.xg&&C.gh===1&&((typeof xmasOn==="function"&&xmasOn())||(G&&G.cards&&G.cards[k])))return true;const S=G&&G.gh;return !!(S&&S.on&&(C.gh<2||S.shrine));};
const TNC=(img,t)=>({n:"npc",who:"นางตานี",img:"tani_"+img,t});
Object.assign(CARDS,{
 g_tani_n:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"N",t:"ละครหลังข่าว",bg:"night",steps:[{n:"nar",t:"สองทุ่ม ทีวีห้องรวมเปิดละครหลังข่าว ที่หน้าต่างมีเงาสีเขียวเกาะนิ่งอยู่ตั้งแต่ต้นเรื่อง"},TNC("angry_smile","ข้าไม่ได้ดู! …แต่พระเอกมันโง่ นางเอกบอกรักตั้งสามรอบแล้วยังไม่รู้ตัวอีก")]},
 g_tani_n2:{g:1,gh:1,c:"tani",face:"npc_tani_angry",r:"N",t:"ไข่มุกที่ดูดไม่ขึ้น",bg:"night",steps:[{n:"nar",t:"มีคนวางชานมไข่มุกไว้ที่กอกล้วย หลอดขยับเองเบา ๆ ทั้งที่ไม่มีลม"},TNC("angry","ทำไมไข่มุกมันไม่ขึ้นมา! …ข้าดูดแรงจนใบกล้วยสั่นทั้งกอแล้วนะ")]},
 g_tani_r:{g:1,gh:1,c:"tani",face:"npc_tani_shy",r:"R",t:"หวีที่หายไปสามวัน",bg:"camp",steps:[{n:"nar",t:"หวีลายดอกมะลิของมะลิหายไปสามวัน แล้วกลับมาวางอยู่หน้ากอกล้วย มีเส้นใยกาบกล้วยติดซี่หวีมาด้วย"},{n:"mali",f:"flustered",l:"casual",t:"หวีหนูกลับมาแล้วค่ะ! …แต่ทำไมมีกลิ่นกล้วยหอม"},TNC("shy","ข้ายืมแค่สามวัน ผมข้ายาวถึงดิน หวีของคนเป็นมันหวีง่ายกว่าก้านมะพร้าว"),{choice:[{t:"ซื้อหวีอันใหม่ไปถวาย",then:[TNC("shy","…สีเขียวนะ ไม่เอาสีชมพู ข้าไม่ได้เป็นเด็กแบบนั้น")]},{t:"ขอให้มะลิให้ยืมต่อ",then:[{n:"mali",f:"happy",l:"casual",t:"ยืมได้ค่ะ! แต่พี่ตานีต้องถักเปียให้หนูด้วยนะคะ"},TNC("smile","…ข้าถักเปียเป็นตั้งแต่สมัยที่ยังไม่มีไฟฟ้า มานั่งตรงนี้")]}]}]},
 g_tani_r2:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"R",t:"ตัวเลขในน้ำค้าง",bg:"camp_day",steps:[{n:"nar",t:"ตีห้า ครูแดงยืนก้มหน้าอยู่ที่กอกล้วย มือถือกระดาษกับปากกา"},{n:"coach",t:"ขอเลขสวย ๆ สักตัว ครูจะเอาไปทำบุญครึ่งนึง สัญญา"},TNC("smile","น้ำค้างบนใบกล้วยเช้านี้… สอง เจ็ด… อีกตัวข้าจำไม่ได้ ลมพัดตกไปแล้ว"),{n:"nar",t:"งวดนั้นออกสอง เจ็ด สี่ ครูแดงซื้อสอง เจ็ด เก้า"},{n:"coach",t:"ใกล้แล้ว! งวดหน้าครูจะมาตั้งแต่ตีสี่"}]},
 g_tani_sr:{g:1,gh:2,c:"tani",face:"npc_tani_shy",r:"SR",t:"เสียงฝนบนหลังคาศาล",bg:"night",steps:[{n:"nar",t:"คืนแรกหลังศาลเสร็จ ฝนตกปรอย ๆ ทั้งค่ายหลับหมดแล้ว เหลือเทียนเล่มเดียวที่ยังไม่ดับ"},TNC("shy","ข้านอนใต้กาบกล้วยมานานจนลืมไปแล้ว ว่าหลังคามีเสียงฝนแบบนี้"),TNC("neutral","…เจ้าไม่ต้องเฝ้าหรอก ข้าไม่ไปไหนแล้ว ไปนอนเถอะ"),{n:"nar",t:"คุณหันหลังจะเดินกลับ มีเสียงเบา ๆ ตามหลังมา"},TNC("smile","พรุ่งนี้… เอาขนมต้มมาด้วยนะ สามลูกพอ ข้าไม่ได้ตะกละ")]},
 g_kati_gh:{g:1,gh:1,c:"kati",r:"N",t:"ไม้กวาดคู่ใจ",bg:"night",steps:[{n:"nar",t:"กะทิเดินตรวจรอบค่ายตอนกลางคืน ถือไม้กวาดทางมะพร้าวไว้ข้างหน้าเหมือนถือดาบ"},{n:"kati",f:"flustered",l:"casual",t:"หนูไม่ได้กลัวนะคะ ไม้กวาดนี่… เผื่อเจอหยากไย่เฉย ๆ ค่ะ หยากไย่ตัวใหญ่ ๆ"}]},
 g_mali_gh:{g:1,gh:1,c:"mali",r:"R",t:"ผ้าห่มสามผืนตอนตีสอง",bg:"night",steps:[{n:"nar",t:"ตีสอง มะลิเคาะประตูห้องคุณ คลุมผ้าห่มสามผืนจนเหลือแต่ตา"},{n:"mali",f:"flustered",l:"casual",t:"ห้องน้ำมันอยู่ไกลค่ะ… ผู้จัดการเดินไปส่งหน่อยได้ไหมคะ ยืนรอหน้าประตูก็พอ ห้ามไปไหนนะ"},{n:"nar",t:"ระหว่างทาง ใบกล้วยไหวกราว มะลิกระโดดเกาะหลังคุณทั้งผ้าห่ม"},{n:"mali",f:"flustered",l:"casual",t:"นั่นลมใช่ไหมคะ! บอกว่าลมสิคะ!"},{choice:[{t:"บอกว่าลม",nk:1,then:[{n:"mali",f:"happy",l:"casual",t:"ลม… ใช่ ลมแน่นอน หนูรู้อยู่แล้วค่ะ (ยังไม่ยอมปล่อยหลัง)"}]},{t:"บอกว่าพี่ตานีเดินมาส่งด้วย",then:[{n:"mali",f:"pout",l:"casual",t:"ไม่ตลกนะคะ!! …ขอบคุณนะคะพี่ตานี (กระซิบ)"}]}]}]},
 g_rin_gh:{g:1,gh:1,c:"rin",r:"R",t:"คลิปที่ 1,283",bg:"night",steps:[{n:"nar",t:"รินติดกล้องอินฟราเรดสี่ตัวรอบกอกล้วย ตั้งใจเก็บหลักฐานแบบวิทยาศาสตร์"},{n:"rin",f:"happy",l:"casual",t:"สามคืน หนึ่งพันสองร้อยแปดสิบสี่คลิป ฉันวิเคราะห์ครบแล้วค่ะ"},{n:"nar",t:"ทุกคลิปคือแมวส้มตัวเดิมเดินผ่าน มีแค่คลิปเดียวที่ภาพกระตุก แล้วกล้องหันไปอีกทางเอง"},{n:"rin",f:"flustered",l:"casual",t:"คลิปที่ 1,283 ฉันยังอธิบายไม่ได้ …จัดเป็นอุปกรณ์ขัดข้องไปก่อนค่ะ คืนนี้ฉันไม่เปิดดูซ้ำนะคะ"}]},
 g_ploy_gh:{g:1,gh:1,c:"ploy",r:"N",t:"ใครนับให้",bg:"night",steps:[{n:"nar",t:"ตีหนึ่ง เสียงดัมเบลกระทบพื้นห้องซ้อม พลอยยกอยู่คนเดียว"},{n:"ploy",f:"pout",l:"train",t:"มีคนนับให้พี่ตั้งแต่ครั้งที่ห้าสิบ เสียงผู้หญิง ไม่ใช่คนในค่าย …ช่างเถอะ นับแม่นดี ครบร้อยพอดี"}]},
 g_fah_gh:{g:1,gh:1,c:"fah",r:"R",t:"ท้ากระสือวิ่งแข่ง",bg:"night",steps:[{n:"nar",t:"ฟ้าประกาศกลางวงข้าวเย็นว่า คืนนี้จะไปท้ากระสือวิ่งแข่งรอบค่าย"},{n:"fah",f:"happy",l:"casual",t:"ฟ้าวิ่งเร็วที่สุดในค่าย! ผีอะไรก็ตามไม่ทันหรอก!"},{n:"nar",t:"เที่ยงคืน ฟ้าวิ่งกลับเข้าห้องรวมเร็วกว่าที่เคยวิ่งมาทั้งชีวิต"},{n:"fah",f:"flustered",l:"casual",t:"มัน… มันลอยได้! ไม่ต้องวิ่ง! ไม่ยุติธรรม! …ฟ้าไม่ได้แพ้นะ ฟ้าแค่กลับมาเอาน้ำ"}]},
 g_coach_gh:{g:1,gh:1,c:"coach",face:"coach_face",r:"N",t:"ยันต์แปดทิศ",bg:"night",steps:[{n:"nar",t:"ครูแดงติดยันต์รอบเตียงแปดแผ่น ตามตำราที่ซื้อมาจากตลาดนัด"},{n:"coach",t:"แปดทิศ ครบทุกทิศ ผีตนไหนก็ผ่านไม่ได้"},{n:"nar",t:"เช้าวันต่อมา ยันต์ทุกแผ่นถูกกลับหัวให้ถูกด้าน และมีกาบกล้วยเล็ก ๆ วางอยู่บนหมอน"}]},
 g_coach_r3:{g:1,c:"coach",face:"coach_face",r:"R",t:"ครูแดงกับแอปธนาคาร",bg:"camp",steps:[{n:"nar",t:"ครูแดงจ้องโทรศัพท์มาครึ่งชั่วโมง นิ้วโป้งกดหน้าจอแรงจนเครื่องสั่น"},{n:"coach",t:"กดโอนไปแล้ว ทำไมไม่มีอะไรเกิดขึ้น! …กดอีกที"},{n:"nar",t:"ค่าน้ำแข็งห้าร้อยบาท ถูกโอนเข้าบัญชีร้านโจ๊กปากซอยไปสามรอบ"},{n:"npc",who:"ป้าร้านโจ๊ก",t:"ครูแดงจ๊ะ ป้าเลี้ยงโจ๊กครูไปถึงสงกรานต์เลยนะ"},{n:"coach",t:"…ก็ดี ถือว่าจ่ายล่วงหน้า ครูตั้งใจ"}]},
 g_mali_n3:{g:1,c:"mali",r:"N",t:"ขนมครกหลุมเบี้ยว",bg:"camp",steps:[{n:"nar",t:"มะลิหยอดขนมครกให้ทั้งค่าย ทุกหลุมเป็นรูปหัวใจ ยกเว้นหลุมเดียวที่เบี้ยวเป็นรูปมันฝรั่ง"},{n:"mali",f:"flustered",l:"casual",t:"หลุมนั้นของครูแดงค่ะ หนูตั้งใจ… ไม่ได้ตั้งใจ! …เอ่อ อร่อยเท่ากันค่ะ"}]},
 g_rin_n3:{g:1,c:"rin",r:"N",t:"ตารางโหวตมื้อเที่ยง",bg:"camp",steps:[{n:"nar",t:"รินทำตารางโหวตเมนูมื้อเที่ยงของค่าย ให้คะแนนถ่วงน้ำหนักตามระดับความหิวของแต่ละคน"},{n:"rin",f:"pout",l:"casual",t:"ผลออกมาว่ากะเพราไก่ไข่ดาวค่ะ เหมือนทุกวัน …ฉันทำตารางนี้มาสี่สิบนาที"}]},
 g_ploy_n3:{g:1,c:"ploy",r:"N",t:"ร่มคันเดียว",bg:"market",steps:[{n:"nar",t:"ฝนตกหนักหน้าร้านสะดวกซื้อ พลอยถือร่มคันเดียว มีน้องนักเรียนค่ายสองคนยืนรอฝนหยุดอยู่ข้าง ๆ"},{n:"ploy",f:"pout",l:"casual",t:"เอาไปสิ พี่วิ่งกลับเอง …ซ้อมคาร์ดิโอไปในตัว ไม่ได้ใจดีหรอก"}]},
 g_fah_n3:{g:1,c:"fah",r:"N",t:"เล็บลายเสือ",bg:"market",steps:[{n:"nar",t:"สองวันก่อนไฟต์ ฟ้านั่งให้ช่างทาเล็บลายเสือครบทั้งสิบนิ้ว"},{n:"fah",f:"happy",l:"casual",t:"พันมือแล้วไม่มีใครเห็นหรอก แต่ฟ้ารู้ว่ามันอยู่ข้างใน ต่อยแล้วมั่นใจกว่า!"}]}});
/* v1.91.250 (Man): gacha cards for Baiyok and Pailin — in the gacha/album only once the camp has grown close to her (xlOn) */
const gB=(f,t)=>({n:"prod_B",f,l:"casual",t}),gT=(f,t)=>({n:"prod_B",f,l:"train",t}),gP=(f,t)=>({n:"pailin",f,l:"casual",t}),gN=t=>({n:"nar",t});
Object.assign(CARDS,{
 g_by_n:{g:1,xlg:1,c:"prod_B",r:"N",t:"สามร้อยสองขั้น",bg:"temple",steps:[gN("ใบหยกเดินขึ้นบันไดวัดบนดอย นับออกเสียงทุกขั้นตั้งแต่ขั้นแรก"),gT("happy","สามร้อยสองขั้น ป้ายข้างล่างเขียนว่าสามร้อย …ฉันจะไปบอกเจ้าอาวาส")]},
 g_by_n2:{g:1,xlg:1,c:"prod_B",r:"N",t:"ถุงเท้าวันพุธ",bg:"camp",steps:[gN("ใบหยกมีถุงเท้าขาวเจ็ดคู่ เขียนชื่อวันจันทร์ถึงอาทิตย์ไว้ที่ข้อด้วยปากกาเคมี"),gB("pout","วันพุธหายไปข้างนึงเมื่อเดือนก่อน ตั้งแต่นั้นวันพุธของฉันก็ไม่เหมือนเดิม")]},
 g_by_r:{g:1,xlg:1,c:"prod_B",r:"R",t:"แปดจังหวะซ้ำสี่รอบ",bg:"camp",steps:[gN("ใบหยกแวะมาค่าย เจอฟ้าเปิดคลิปเต้นในห้องรวม เธอยืนดูอยู่ที่ประตู ปากขยับนับจังหวะเงียบ ๆ"),gT("flustered","แปดจังหวะ ซ้ำสี่รอบ ท่าที่สามยกเข่าเหมือนเข่าตรง …ฉันไม่ได้อยากเต้น ฉันแค่วิเคราะห์"),gN("ห้านาทีต่อมา ใบหยกยืนแถวหน้าสุด ทำท่าเป๊ะทุกจังหวะ แต่หน้านิ่งเหมือนกำลังรอระฆัง"),gT("happy","ผิดไปจังหวะเดียว ฟ้าบอกว่าเพราะฉันยิ้มช้า …ยิ้มต้องซ้อมด้วยเหรอ")]},
 g_by_r2:{g:1,xlg:1,c:"prod_B",r:"R",t:"เล็มสองเซน",bg:"market",steps:[gN("ใบหยกนั่งเก้าอี้ร้านตัดผมหน้าตลาดครั้งแรกในรอบสามปี ช่างถามว่าจะเอาทรงไหน"),gB("pout","เอาแบบที่ไม่ต้องคิด"),{n:"npc",who:"ช่างตัดผม",t:"ไม่ต้องคิดก็ต้องเลือกนะหนู มีอยู่สามแบบ"},{choice:[{t:"แนะนำให้ลองทรงใหม่",then:[gB("flustered","…ถ้าออกมาแปลก คุณต้องบอกว่าดีนะ สามวันติด")]},{t:"บอกว่าทรงเดิมก็ดีแล้ว",then:[gB("happy","ทรงเดิม เล็มสองเซน พอดีกับที่ฉันนับไว้")]}]}]},
 g_by_sr:{g:1,xlg:1,c:"prod_B",r:"SR",t:"ครั้งที่หนึ่งพัน",bg:"temple",steps:[gN("สี่ทุ่ม ลานวัดว่างเปล่า ใบหยกกระโดดเชือกอยู่ใต้ไฟถนนดวงเดียว เสียงเชือกตีพื้นเป็นจังหวะเดียวกับแมลงเม่าที่บินวน"),gT("happy","ฉันชอบเวลานี้ที่สุดในวัน ไม่มีใครนับให้ ไม่มีใครต้องชนะ"),gT("flustered","…จะยืนดูก็ได้ แต่ห้ามนับออกเสียง ฉันนับเอง"),gN("ครั้งที่หนึ่งพัน เธอหยุด หอบเบา ๆ แล้วหันมายิ้ม"),gT("happy","หนึ่งพัน …วันนี้ครั้งที่หนึ่งพันมีคนเห็น")]},
 g_pl_n:{g:1,xlg:1,c:"pailin",r:"N",t:"สติกเกอร์แมวส้ม",bg:"cafe",steps:[gN("หลังแท็บเล็ตของไพลินมีสติกเกอร์แมวส้มติดเบี้ยวอยู่ดวงเดียว"),gP("flustered","ไนท์แปะให้ค่ะ บอกว่าทำให้ฉันดูน่ากลัวน้อยลงสิบเปอร์เซ็นต์ …ฉันยังไม่ได้วัดผล")]},
 g_pl_n2:{g:1,xlg:1,c:"pailin",r:"N",t:"แก้วที่สามก่อนเที่ยง",bg:"cafe",steps:[gN("ไพลินสั่งอเมริกาโน่สามช็อตไม่ใส่น้ำตาล แล้วจดเวลาที่ดื่มลงในแอป"),gP("happy","สมาธิดีที่สุดคือสี่สิบนาทีหลังแก้วแรกค่ะ …หลังแก้วที่สามคือใจสั่น ข้อมูลชุดนี้ได้มาแบบเจ็บตัว")]},
 g_pl_r:{g:1,xlg:1,c:"pailin",r:"R",t:"พระรามสี่ชั่วโมงครึ่ง",bg:"night",steps:[gN("วิดีโอคอลจากไพลิน ข้างหลังเธอคือไฟท้ายรถแดงยาวเหยียดบนถนนพระราม 4"),gP("pout","ฉันคำนวณเวลาเดินทางไว้สี่สิบนาที ตอนนี้ชั่วโมงครึ่งแล้วค่ะ กรุงเทพฯ ไม่เคารพโมเดลของใครทั้งนั้น"),{choice:[{t:"ชวนคุยเรื่องอื่นระหว่างรอ",then:[gN("คุยกันเรื่องร้านข้าวซอยในเชียงใหม่จนรถเริ่มขยับ"),gP("happy","…รถขยับแล้วค่ะ ฉันไม่ได้ดูนาฬิกาเลยตั้งยี่สิบนาที แปลกดี")]},{t:"บอกให้ลงไปขึ้นรถไฟฟ้า",nk:1,then:[gP("flustered","ฉันกำลังจะทำแบบนั้นพอดีค่ะ …ไม่ได้ทำเพราะคุณบอกนะ แต่ก็ขอบคุณ")]}]}]},
 g_pl_r2:{g:1,xlg:1,c:"pailin",r:"R",t:"กระบองเพชรกลุ่มควบคุม",bg:"cafe",steps:[gN("ไพลินส่งรูปโต๊ะทำงานมา มีกระบองเพชรสามต้น ติดป้ายชื่อกับตารางรดน้ำ"),gP("happy","ต้นซ้ายชื่อ Alpha ต้นขวาชื่อ Beta ต้นกลางคือกลุ่มควบคุม ไม่ได้รดน้ำเลยค่ะ"),gP("sad","…กลุ่มควบคุมโตเร็วที่สุด ฉันกำลังทบทวนชีวิตอยู่ค่ะ"),gN("ข้อความตามมาอีกบรรทัด"),gP("flustered","ถ้าคุณมีกระบองเพชร อย่ารดน้ำบ่อยนะคะ บางอย่างแค่อยากให้วางไว้ข้างหน้าต่างเฉย ๆ")]},
 g_pl_sr:{g:1,xlg:1,c:"pailin",r:"SR",t:"ตัว O ที่กะพริบ",bg:"night",steps:[gN("สามทุ่มหน้ายิมเวกเตอร์ ป้ายไฟเพิ่งเปลี่ยนหลอดใหม่หมด เหลือตัว O ตัวเดียวที่ยังกะพริบ"),gP("happy","ทุกคนบอกให้เปลี่ยนทั้งป้าย ฉันขอเก็บตัว O ไว้ค่ะ"),gP("flustered","มันกะพริบไม่เป็นจังหวะ ไม่มีโมเดลไหนทายได้ …ฉันชอบมองมันเวลาคิดอะไรไม่ออก"),gN("ตัว O ดับไปหนึ่งวินาที แล้วติดกลับมา"),gP("happy","เห็นไหมคะ ยังอยู่ …ค่าไฟตัวนี้ ฉันจ่ายเองค่ะ")]},
 g_by_r3:{g:1,xlg:1,c:"prod_B",r:"R",t:"สมุดเล่มที่สิบสอง",bg:"camp",steps:[gN("ใบหยกนั่งมุมเวทีกับสมุดสเก็ตช์ปกน้ำตาล ดินสอสั้นจนต้องเสียบปลอกปากกาต่อด้าม"),gB("happy","เล่มที่สิบสองแล้ว เล่มแรกยายซื้อให้ตอนเก้าขวบ เพราะฉันวาดบนฝาบ้านจนเต็ม"),gN("ในสมุดมีแต่คนในค่าย กะทิตอนเตะ มะลิตอนหัวเราะ ครูแดงตอนล้วงกระเป๋า ทุกรูปเส้นน้อยนิดเดียว แต่ดูปุ๊บก็รู้ว่าใคร"),gB("pout","วาดคนต้องดูจนเห็นนิสัย กะทิลดมือซ้ายก่อนเตะขวาทุกครั้ง ฉันวาดเสร็จถึงเห็น"),{choice:[{t:"ขอดูรูปตัวเอง",then:[gN("หน้าสุดท้ายเป็นรูปคุณ ยืนกอดอกข้างเวที คิ้วขมวดนิดเดียว"),gB("flustered","…ยังไม่เสร็จ ฉันยังดูไม่พอ")]},{t:"ให้ไปบอกกะทิเรื่องมือซ้าย",then:[gB("happy","บอกแล้ว กะทิให้ฉันวาดใหม่ตอนมือไม่ตก …รูปใหม่สวยกว่า")]}]}]},
 g_by_sr2:{g:1,xlg:1,c:"prod_B",r:"SSR",t:"ผนังวิหารลายคำ",bg:"temple",steps:[gN("เช้าวันอาทิตย์ ในวิหารลายคำ วัดพระสิงห์ ใบหยกนั่งพับเพียบหน้าภาพจิตรกรรมเก่า สมุดวางบนตัก"),gB("happy","ตอนเด็กยายพามาที่นี่ทุกอาทิตย์ ยายไหว้พระ ฉันนั่งลอกรูปบนผนัง"),gN("คนบนผนังแต่งตัวแบบล้านนาโบราณ บางคนยกแขนยกขาค้างไว้ เหมือนกำลังฟ้อน หรือกำลังจะออกอาวุธ"),gB("happy","ท่าแรกที่ฉันจำได้ไม่ได้มาจากเวที มาจากผนังนี้ ฉันวาดซ้ำจนมือจำ แล้วตัวก็จำตาม"),gB("flustered","ใคร ๆ ก็บอกว่าฉันเลียนแบบเก่ง …จริง ๆ ฉันแค่ดูนานกว่าคนอื่นนิดหน่อย"),gN("เธอฉีกกระดาษหน้าหนึ่งยื่นให้ เป็นรูปคุณนั่งอยู่ข้าง ๆ วาดเส้นเดียวไม่ยกดินสอเลย"),gB("happy","วาดเสร็จตอนคุณหาวพอดี …เก็บไว้นะ ฉันไม่วาดใครสองครั้ง")]},
 g_pl_r3:{g:1,xlg:1,c:"pailin",r:"R",t:"คลาสวันพฤหัสสองทุ่ม",bg:"vector_lab",steps:[gN("ยิมเวกเตอร์มีคลาสใหม่ ป้ายหน้าห้องเขียนด้วยลายมือไพลินว่า 'ป้องกันตัวสำหรับผู้หญิง เรียนฟรี'"),gP("happy","คนแรกที่มาสมัครคือผู้หญิงที่ฉันเจอในซอยคืนนั้นค่ะ เธอพาเพื่อนมาอีกแปดคน"),gP("flustered","ฉันไม่ได้สอนให้ชนะใครนะคะ สอนให้มองหาทางออกก่อน มองมือคนอื่นก่อน แล้วค่อยวิ่ง …ถ้าวิ่งทันก็คือชนะแล้ว"),{choice:[{t:"ขอเข้าคลาสด้วย",then:[gP("happy","คลาสนี้รับแต่ผู้หญิงค่ะ …แต่ถ้าอยากเป็นหุ่นให้ซ้อม วันพฤหัสว่างนะคะ")]},{t:"ถามว่าพลอยรู้เรื่องนี้ไหม",then:[gP("pout","รู้ค่ะ พลอยแวะมาดูหน้าห้องทุกสัปดาห์ ทำเป็นเดินผ่านเฉย ๆ ทุกสัปดาห์ …น้องฉันโกหกไม่เก่งเลย")]}]}]},
 g_pl_sr2:{g:1,xlg:1,c:"pailin",r:"SSR",t:"ซอยหลังสามย่าน",bg:"conv_night",steps:[gN("ห้าทุ่ม ไพลินเดินกลับจากร้านกาแฟผ่านซอยแคบหลังสามย่าน แล้วได้ยินเสียงผู้หญิงพูดคำว่า 'ปล่อย' ซ้ำสองครั้ง"),gN("ใต้ไฟถนนดวงเดียว ผู้ชายสี่คนล้อมผู้หญิงคนหนึ่งไว้ คนตรงกลางกำลังกระชากกระเป๋าเธอ"),gP("happy","สี่คน คนซ้ายเมา คนกลางถือกระเป๋า สองคนขวายืนไม่มั่น ทางออกอยู่ข้างหลังฉัน …โอเคค่ะ"),gN("ไพลินเดินเข้าไปยืนขวาง พูดเสียงเรียบเหมือนอ่านรายงานประชุม"),gP("happy","กล้องหน้าร้านสะดวกซื้อหันมาทางนี้ อีกตัวอยู่บนเสาไฟ ฉันโทร 191 ไว้แล้วค่ะ ตำรวจจะถึงในสี่นาที คุณจะใช้สี่นาทีนี้ทำอะไรดีคะ"),gN("คนตรงกลางเอื้อมมาคว้าแขนเธอ ไพลินถอยครึ่งก้าว เบี่ยงตัว แล้วสวนศอกเข้าคางพอดี เขาล้มไปทับถังขยะ"),gN("อีกสามคนกรูเข้ามาพร้อมกัน สิบวินาทีต่อมา ทั้งสี่คนนอนกองกันอยู่กลางซอย ไพลินยังไม่ได้วางโทรศัพท์จากมือเลย"),gP("flustered","…ทุกจังหวะที่จดไว้ในแท็บเล็ตมาทั้งชีวิต เพิ่งได้ลองเองครั้งแรกคืนนี้ค่ะ ผิดไปสองจังหวะ ต้องกลับไปแก้โมเดล"),gN("ไพลินเก็บกระเป๋าคืนให้ แล้วถอดแจ็กเก็ตคลุมไหล่ผู้หญิงที่ยังตัวสั่นอยู่"),gP("happy","ไม่เป็นไรแล้วค่ะ เดินไปด้วยกันถึงสถานีนะคะ ฉันเดินฝั่งถนน คุณเดินฝั่งใน"),gN("โทรศัพท์ไพลินสั่น ข้อความจากคุณถามว่าถึงบ้านหรือยัง"),gP("flustered","ยังค่ะ …คืนนี้ช้าหน่อย แต่ฉันโอเค")]},
 g_pl_sr3:{g:1,xlg:1,c:"pailin",r:"SR",t:"หุ่นซ้อมวันพฤหัส",bg:"vector_lab",steps:[gN("พฤหัสสองทุ่ม คุณยืนอยู่กลางห้องซ้อมเวกเตอร์ในชุดเป้าล่อบุนวมทั้งตัว หมวกปิดหน้าจนเห็นแค่ช่องตา"),gP("happy","ทุกคนคะ นี่คือหุ่นซ้อมของเราวันนี้ เขาอาสามาเองนะคะ ฉันมีหลักฐานเป็นข้อความ"),gN("นักเรียนสิบคนยิ้มพร้อมกัน ป้าขายลูกชิ้นแถวหน้ายิ้มกว้างที่สุด"),gP("happy","ท่าแรก โดนจับข้อมือ บิดออกทางนิ้วโป้ง แล้วผลัก …ผลักเบา ๆ ก่อนนะคะ"),gN("ไม่มีใครผลักเบา ๆ เลยสักคน ป้าลูกชิ้นทุ่มคุณข้ามไหล่ลงเบาะเป็นคนแรก"),{choice:[{t:"ขอเวลานอก",nk:1,then:[gP("flustered","คนร้ายไม่ให้เวลานอกนะคะ …แต่ฉันให้ สิบวินาที")]},{t:"ลุกขึ้นมาให้ซ้อมต่อ",then:[gN("เสียงปรบมือดังทั้งห้อง ป้าลูกชิ้นตะโกนว่า 'หุ่นตัวนี้ดี'"),gP("happy","ฉันจดไว้แล้วค่ะ หุ่นซ้อมทนกว่าที่คาดไว้สามสิบเปอร์เซ็นต์")]}]},gN("เลิกคลาส ไพลินยื่นขวดน้ำให้ แล้วนั่งลงข้าง ๆ บนพื้นห้อง"),gP("flustered","ขอบคุณนะคะ วันนี้พวกเธอหัวเราะกันทั้งคลาส …ครั้งแรกตั้งแต่เปิดคลาสเลย")]},
 g_by_sr3:{g:1,xlg:1,c:"prod_B",r:"SR",t:"กำแพงค่าย",bg:"camp",steps:[gN("เช้าวันเสาร์ กำแพงหลังค่ายที่สีลอกมาหลายปีถูกขัดจนเรียบ ใบหยกยืนบนบันไดไม้ ข้างตัวมีกระป๋องสีห้ากระป๋อง"),gB("happy","ครูแดงอนุญาตแล้ว ครูบอกว่าถ้าออกมาไม่สวย จะทาสีทับเป็นสีชมพูตามที่ซินแสบอก"),gN("สามวันต่อมา บนกำแพงมีนักมวยหญิงยืนเรียงกัน แต่ละคนอยู่ในท่าที่คนในค่ายดูปุ๊บก็รู้ว่าใคร"),gB("pout","กะทิบอกว่าฉันวาดแขนเธอสั้นไปหนึ่งเซน ฉันวัดแล้ว ไม่สั้น แขนเธอยาวขึ้นเพราะซ้อมหนัก"),{choice:[{t:"ถามว่าทำไมไม่วาดตัวเอง",then:[gB("flustered","ฉันเพิ่งมา …ยังไม่รู้เลยว่าท่าของฉันในค่ายนี้คือท่าไหน")]},{t:"ชี้ว่าตรงมุมขวายังว่างอยู่",then:[gB("happy","เว้นไว้ให้คนที่ยังไม่มา ค่ายนี้มีคนมาเพิ่มตลอดนี่")]}]},gN("ตกเย็น เด็กในซอยมายืนดูกำแพง แล้วตั้งการ์ดเลียนแบบทีละคน"),gB("happy","เห็นไหม ภาพสอนคนได้ ฉันก็เรียนมาแบบนี้ตลอด")]}});
const GACHA_COST=30,GACHA_PITY=30,DUST_OF={N:5,R:10,SR:25,SSR:60};
function gachaPull(G){if((G.dust||0)<GACHA_COST)return null;G.dust-=GACHA_COST;G.pity=(G.pity||0)+1;G.cards=G.cards||{};
  const pool=Object.keys(CARDS).filter(k=>CARDS[k].g&&cardOpen(G,k));const by=r=>pool.filter(k=>CARDS[k].r===r);const x=srand(G,(G.pity*131+(G.pulls||0)*7)|0);G.pulls=(G.pulls||0)+1;
  const pity=G.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("n",x); /* v1.91.249 (Man): R tier — SSR 3 · SR 22 · R 25 · N 50 */if(r==="SSR")G.pity=0;let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;} /* v1.87: the guaranteed SSR is one you do not own yet */const id=L[Math.floor(srand(G,G.pulls*97+11)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}
  else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};} /* v1.85.1: every duplicate is kept — the player levels the card up or breaks it down on the card page */
  return res;}
/* v1.85.1: spend one spare copy to raise the card a level (max 3) — the character warms to you a little */
const CARD_MAX_LV=3,CARD_UP_BOND=3;
const cardCanUp=(id,o)=>!!o&&(o.lv||1)<CARD_MAX_LV&&(o.spare||0)>0;
function levelCard(G,id){const o=(G.cards||{})[id],C=CARDS[id];if(!C||!cardCanUp(id,o))return 0;o.spare--;o.lv=(o.lv||1)+1;if(G.F[C.c])add(G,C.c,"bond",CARD_UP_BOND);return o.lv;}
/* v1.91.598 (Man, 30 Dec: "let the story and event cards go up by themselves"): a card from the story, an event or a letter can't be drawn twice, so it could never leave Lv.1 and the hardest cards
   to get were the weakest. They now grow with the time you keep them: Lv.2 after half a year, Lv.3 after a year, the week the hidden picture opens. Box cards still go up with copies.
   o.ag = the level came from time (the "card maker" trophy counts only the ones levelled by hand). No date on an old save's card = kept long enough, the same rule as the hidden picture. */
const CARD_AGE=[26,52];
const cardBox=C=>!!(C&&(C.g||C.lg||C.xg||C.g4));
const cardHeld=(G,o)=>absWeek(G)-(o.wk??-999);
function cardAge(G,say){if(!G||G.casual||!G.cards)return [];const up=[];for(const id in G.cards){const C=CARDS[id],o=G.cards[id];if(!C||!o||cardBox(C))continue;const w=cardHeld(G,o)+(say?1:0)/* called as the week closes: the week that is about to start counts */,lv=w>=CARD_AGE[1]?3:w>=CARD_AGE[0]?2:1;if(lv>(o.lv||1)){o.lv=lv;o.ag=1;up.push(id);}}
  if(say&&up.length&&Array.isArray(G.log))G.log.push(up.length<3?up.map(id=>`การ์ด “${CARDS[id].t}” ขึ้น Lv.${G.cards[id].lv}`).join(" · "):`การ์ดเรื่องราว ${up.length} ใบขึ้นขั้น`);return up;}
const cardAgeLeft=(G,o)=>Math.max(1,CARD_AGE[Math.min(1,(o.lv||1)-1)]-cardHeld(G,o));
/* v1.85: break spare copies into stardust (the card itself is never lost) */
function dustCard(G,id,count){const o=(G.cards||{})[id],C=CARDS[id];if(!o||!C)return 0;const k=Math.min(count||1,o.spare||0);if(k<=0)return 0;
  const d=DUST_OF[C.r]*k;o.spare-=k;G.dust=(G.dust||0)+d;G.dustMade=(G.dustMade||0)+d;return d;}
/* a card whose story was rewritten in an update carries rev:n — owners who already read it see a "new" star until they read it again */
const cardFresh=(id,o)=>{if(!o)return false;const C=CARDS[id];if(!o.seen)return true;if(C&&(C.rev||0)>(o.rev||0))return true;
  /* v1.86: a level reached whose epilogue / special scene hasn't been read yet */const lv=o.lv||1,sn=o.lvSeen||1;return !!C&&((C.lv2&&lv>=2&&sn<2)||(C.lv3&&lv>=3&&sn<3));};

// v1.82.4 (CM3/CM4): small annual camp moments — clean-up day, dinner after a hard loss,
// open house, community fair. Choices state their cost or payoff; lines follow who is in camp and the year.
const campVoice=(G,id,lines)=>inCamp(G,id)?[{n:id,f:"happy",l:"casual",t:lines[id]||lines.any}]:[];
EVENTS.push(
 {id:"camp_clean_day",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=7&&G.week<=9&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?`เช้าวันหยุดปีที่ ${yr(G)} นักเรียนรุ่นเล็กมาช่วยกวาดลานค่ายด้วย ไม้กวาดไม่พอแจก`:"เช้าวันหยุด ทุกคนช่วยกันกวาดลานค่าย เช็ดกระสอบทราย และล้างนวม"},
  {inject:G=>[...campVoice(G,"kati",{kati:"หนูเช็ดเวทีเองนะคะ ห้ามใครแย่ง"}),...campVoice(G,"mali",{mali:"มะลิเปิดเพลงให้ กวาดเป็นจังหวะจะได้เร็วขึ้น~"}),...campVoice(G,"rin",{rin:"ฉันจัดตารางเวรทำความสะอาดไว้แล้วค่ะ ทุกคนได้งานเท่ากัน"}),...campVoice(G,"fah",{fah:"ใครกวาดเร็วที่สุดได้กินไอติมฟรี! ฟ้าเลี้ยง!"}),...campVoice(G,"ploy",{ploy:"…ถูพื้นก็เหมือนซ้อมฟุตเวิร์กนั่นแหละ"})].slice(0,3)},
  {choice:[{t:"ลงมือช่วยทุกคน",fx:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+3);add(G,f.id,"bond",1);});G.camp.beauty=(G.camp.beauty||0)+1;},then:[{n:"nar",t:"ลานค่ายสะอาดขึ้นตา ทุกคนนั่งพักดื่มน้ำมะพร้าวด้วยกัน"}]},
   {t:"ซื้ออุปกรณ์ทำความสะอาดใหม่ (฿800)",fx:G=>{G.cash-=800;G.camp.beauty=(G.camp.beauty||0)+1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+1));},then:[{n:"nar",t:"ไม้ถูพื้นอันใหม่ทำให้งานเสร็จไวกว่าเดิมครึ่งหนึ่ง"}]}]}]},
 {id:"camp_after_loss",annual:true,pri:1,look:"casual",bg:"night",when:G=>G.week>=6&&G.week<=46&&roster(G).length>=2&&(G.cal||[]).some(c=>(c.season||1)===yr(G)&&c.res==="L"&&c.absWeek!=null&&gameWeek(G)-c.absWeek<=2),steps:[
  {inject:G=>{const L=(G.cal||[]).filter(c=>(c.season||1)===yr(G)&&c.res==="L").slice(-1)[0],f=L&&G.F[L.a];return [{n:"nar",t:f?`คืนหลังไฟต์ที่${f.name}แพ้ ไม่มีใครปล่อยให้เธอกินข้าวคนเดียว ทุกคนยกกับข้าวมานั่งล้อมวงกลางลานค่าย`:"คืนหลังไฟต์ที่ยาก ทุกคนยกกับข้าวมานั่งล้อมวงกลางลานค่าย"},...(f?[{n:f.id,f:"sad",l:"casual",t:"ขอโทษนะคะที่ทำให้ทุกคนผิดหวัง…"}]:[])];}},
  {inject:G=>{const others=roster(G).filter(x=>{const L=(G.cal||[]).filter(c=>c.res==="L").slice(-1)[0];return !L||x.id!==L.a;}).slice(0,2);return others.map(o=>({n:o.id,f:"happy",l:"casual",t:{kati:"แพ้ครั้งเดียวไม่ได้แปลว่าแพ้ตลอดไปนะ พรุ่งนี้ตีห้าเจอกันที่ลู่วิ่ง!",mali:"กินเยอะ ๆ นะ มะลิทำไข่เจียวสูตรพิเศษให้เลย~",rin:"ฉันดูเทปแล้ว มีสามจุดที่แก้ได้ภายในสองสัปดาห์ค่ะ",fah:"ฟ้าก็เคยแพ้แบบนี้ แล้วก็กลับมาชนะได้ เชื่อฟ้าสิ!",ploy:"ฉันแพ้ครั้งแรกตอนสิบสี่ ร้องไห้ทั้งคืน …แล้วก็ซ้อมต่อ"}[o.id]||"เราอยู่ข้างเธอนะ"}));}},
  {n:"coach",t:"กินให้อิ่ม นอนให้พอ แล้วค่อยเริ่มใหม่ ค่ายนี้ไม่มีใครแพ้คนเดียว"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+4);});return [{n:"nar",t:"(กำลังใจทุกคนดีขึ้น)"}];}}]},
 {id:"camp_open_house",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=17&&G.week<=19&&roster(G).length>0,steps:[
  {n:"nar",t:G=>yr(G)>=5?`วันเปิดค่ายประจำปีที่ ${yr(G)} คิวผู้ปกครองยาวถึงปากซอย มีคนขับรถมาจากต่างอำเภอ`:yr(G)>=3?"วันเปิดค่ายปีนี้มีเด็กจากหลายอำเภอมาเยี่ยม ชื่อค่ายศิริชัยเริ่มคุ้นหูคนแถวนี้แล้ว":"ชาวบ้านแวะมาดูค่ายที่เพิ่งกลับมาเปิด เด็ก ๆ ยืนเกาะรั้วดูพี่ ๆ ซ้อม"},
  {inject:G=>campVoice(G,"kati",{kati:yr(G)>=3?"ตอนปู่ยังอยู่ วันเปิดค่ายก็คนเยอะแบบนี้แหละค่ะ":"ถ้าปู่เห็นคงดีใจ เด็ก ๆ กลับมาสนใจมวยไทยอีกแล้ว"})},
  {choice:[{t:"เปิดให้ลองเรียนฟรี",fx:G=>{G.rep+=yr(G)>=3?1:.6;},then:[{n:"nar",t:"เด็ก ๆ ได้ลองพันมือ ลองเตะเป้า หลายบ้านขอชื่อค่ายกลับไป (ชื่อเสียงเพิ่ม)"}]},
   {t:"ขายบัตรเข้าชมการซ้อม",fx:G=>{const v=yr(G)>=5?4000:yr(G)>=3?2500:1000;G.cash+=v;},then:[{inject:G=>[{n:"nar",t:`ขายบัตรได้ ${fmt(yr(G)>=5?4000:yr(G)>=3?2500:1000)} เข้าค่าย`}]}]}]}]},
 {id:"camp_community_fair",annual:true,pri:1,look:"casual",bg:"fair",when:G=>G.week>=35&&G.week<=37&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?"งานชุมชนกลับมาอีกปี คนยืนรอดูทีมค่ายศิริชัยเต็มลาน บางคนถือป้ายชื่อนักมวยมาเชียร์":"งานชุมชนชวนค่ายศิริชัยไปตั้งซุ้มเป็นครั้งแรก ข้าง ๆ เป็นร้านลูกชิ้นทอดกับซุ้มปาเป้า"},
  {inject:G=>[...campVoice(G,"mali",{mali:"มะลิขอเป็นคนประกาศหน้าซุ้มนะ เสียงดังสุดในค่ายแล้ว~"}),...campVoice(G,"fah",{fah:"ให้ฟ้าโชว์เตะแตงโมกลางอากาศไหม! คนต้องกรี๊ดแน่"})].slice(0,1)},
  {choice:[{t:"สาธิตมวยไทยให้เด็ก ๆ ดู",fx:G=>{G.rep+=yr(G)>=3?1.2:.6;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));},then:[{n:"nar",t:"เด็กผู้หญิงคนหนึ่งเดินมาขอลายเซ็นบนเสื้อ ทุกคนยิ้มไม่หุบ (ชื่อเสียงและกำลังใจเพิ่ม)"}]},
   {t:"ขายของที่ระลึกของค่าย",fx:G=>{G.cash+=yr(G)>=3?3000:1200;},then:[{inject:G=>[{n:"nar",t:`ผ้าพันมือลายค่ายขายหมดก่อนเที่ยง ได้ ${fmt(yr(G)>=3?3000:1200)}`}]}]}]}]}
);
// v1.86: the district chief reads the year's lucky colour and announces the camp beauty contest
EVENTS.push({id:"nai_color",annual:true,pri:2,look:"casual",bg:"camp",when:G=>G.week>=((G.season||1)===1?4:2)&&G.week<CONTEST_WEEK,steps:[
  {n:"nar",t:G=>(G.season||1)===1?"รถกระบะของที่ว่าการอำเภอจอดหน้าค่าย ชายในชุดกากีเดินลงมาพร้อมแฟ้มหนังสีน้ำตาล":`ต้นปีที่ ${G.season} รถของที่ว่าการอำเภอมาจอดหน้าค่ายอีกแล้ว นายอำเภอเดินลงมายิ้มกว้างเหมือนทุกปี`},
  {n:"npc",who:"นายอำเภอ",img:"nai",t:G=>(G.season||1)===1?"สวัสดีครับ ผมนายอำเภอที่นี่ ได้ยินว่าค่ายศิริชัยกลับมาเปิดแล้ว ดีใจด้วยนะครับ":"สวัสดีครับ ปีนี้ค่ายศิริชัยยังคึกคักเหมือนเดิมเลย"},
  {n:"npc",who:"นายอำเภอ",img:"nai",t:G=>`ปีนี้หมอดูประจำอำเภอเปิดตำราให้แล้ว สีมงคลประจำปีคือ "${yearColor(G).n}" ${yearColor(G).luck}`},
  {n:"npc",who:"นายอำเภอ",img:"nai",t:`สัปดาห์ที่ ${CONTEST_WEEK} ผมจะมาเดินดูค่ายเองทุกค่าย ประกวดค่ายสวยประจำปีครับ ให้คะแนนเจ็ดด้าน ด้านละสิบ`},
  {n:"npc",who:"นายอำเภอ",img:"nai",t:G=>`ของตกแต่งที่เป็น${yearColor(G).n} ได้คะแนนพิเศษนะครับ แล้วก็อย่าลืมทำความสะอาดลานด้วย ปีที่แล้ว${(G.contests&&G.contests[(G.season||1)-1]&&G.contests[(G.season||1)-1].rank===1)?"ค่ายนี้ทำได้ดีมาก":"ค่ายพยัคฆ์ทองเขาเตรียมตัวกันตั้งแต่ต้นปี"}`},
  {n:"coach",t:G=>`${yearColor(G).n}เหรอ… ผู้จัดการ ลองไปดูหน้าตกแต่งค่ายหน่อยไหม ของชิ้นไหนสีตรงจะมีป้ายบอก`}]});

/* v1.88 yearly theme scenes (annual — play once in the year that drew the theme) */
EVENTS.push(
{id:"yt_intro_flood",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=1,steps:[{"n": "nar", "t": "ข่าวพยากรณ์อากาศบอกว่าฝนปีนี้จะหนักกว่าทุกปี ลุงข้างค่ายเริ่มยกของขึ้นที่สูงตั้งแต่ต้นปี"},{n:"coach",t:G=>`ค่ายเราอยู่ต่ำสุดในตำบล ปีไหนน้ำมาเราโดนก่อนเพื่อน ราวสัปดาห์ 14 ระวังไว้นะ ${ME(G)}`},{"n": "kati", "f": "happy", "l": "casual", "t": "ไม่เป็นไรค่ะ! ปู่เคยพาซ้อมในน้ำ บอกว่าฝึกขาดีมาก …ปู่หลอกหนูหรือเปล่าก็ไม่รู้"},{n:"nar",t:"🌊 ปีน้ำท่วม: หน้าฝนสัปดาห์ 14–16 ซ้อมได้ผล 80% และนักเรียนมาได้ครึ่งเดียว"}]},
{id:"yt_flood_hit",annual:true,pri:3,look:"casual",bg:"camp",when:G=>ytIn(G,"flood"),steps:[{fx:G=>{const L=(G.fac&&G.fac.floodwall)||0;G.cash-=trbC(G,L>=2?1500:L>=1?3000:6000);if(L<2)G.disaster={name:"น้ำท่วม",untilAbs:absWeek(G)+(L>=1?2:3),inc:.5};}},{"n": "nar", "t": "คืนเดียวน้ำปิงเอ่อเข้าค่ายถึงเข่า กระสอบทรายลอยเป็นทุ่น ไก่ชนขึ้นไปยืนบนเวทีมองลงมาอย่างไม่พอใจ"},{n:"coach",t:G=>{const L=(G.fac&&G.fac.floodwall)||0;return L>=2?"ปีนี้น้ำมาหนักจริง แต่พื้นที่ยกไว้ช่วยได้มาก เสียแค่ค่าล้าง "+trbB(G,1500)+" ซ้อมได้เกือบเต็มที่":L>=1?"คันกระสอบทรายช่วยได้ครึ่งนึง ค่าซ่อม "+trbB(G,3000)+" สองอาทิตย์นี้นักเรียนมาได้ครึ่งเดียว":"ค่าซ่อม "+trbB(G,6000)+" สามอาทิตย์นี้ซ้อมได้ไม่เต็มที่ นักเรียนก็มาได้ครึ่งเดียว";}},{"n": "kati", "f": "happy", "l": "casual", "t": "หนูเตะน้ำได้แรงขึ้นนะคะ! …ฟังดูไม่ค่อยช่วยใช่ไหมคะ"}]},
{id:"yt_flood_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=17&&G.week<=19,steps:[{fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));}},{"n": "nar", "t": "น้ำลดแล้ว ชาวบ้านทั้งตำบลถือไม้กวาดมาช่วยล้างค่าย มีคนเอาข้าวเหนียวหมูทอดมาเลี้ยงทุกคน"},{"n": "npc", "who": "ป้าศรี แม่ค้าผัก", "t": "ปีก่อนเด็กค่ายนี้ช่วยป้าขนผักหนีน้ำ ปีนี้ป้าขอมาช่วยคืนบ้าง"},{n:"nar",t:"ทุกคนกำลังใจ +3"}]},
{id:"yt_intro_sponsor",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.week>=1,steps:[{"n": "nar", "t": "ชายใส่สูทถือแฟ้มลงจากรถตู้ แนะนำตัวว่ามาจากเครื่องดื่มชูกำลังยี่ห้อใหม่"},{"n": "npc", "who": "ผู้จัดการแบรนด์ 'ฮึดเดียว'", "t": "เราจ่ายสัปดาห์ละสองพันจนถึงสัปดาห์ 40 ขอแค่ติดโลโก้ที่กางเกงมวย ถ้าค่ายชนะครบ 8 ไฟต์ภายในสัปดาห์ 40 รับโบนัสอีกสองหมื่นครับ"},{choice:[{t:"รับข้อเสนอ ติดโลโก้ 'ฮึดเดียว'",fx:G=>{G.yt.acc=1;},then:[{"n": "kati", "f": "flustered", "l": "casual", "t": "โลโก้ใหญ่จังค่ะ… ใหญ่กว่าชื่อหนูอีก"}]},{t:"ปฏิเสธอย่างสุภาพ",nk:1,then:[{"n": "coach", "t": "ก็ดี กางเกงมวยของปู่ชัยไม่เคยมีโลโก้"}]}]}]},
{id:"yt_sponsor_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.yt.acc&&G.week>=41,steps:[{fx:G=>{const w=ytSponsorWins(G);G.yt.win=w;if(w>=8)G.cash+=20000;}},{n:"npc",who:"ผู้จัดการแบรนด์ 'ฮึดเดียว'",t:G=>G.yt.win>=8?`ปีนี้ค่ายชนะ ${G.yt.win} ไฟต์! โบนัสสองหมื่นตามสัญญาครับ ปีหน้าคุยกันใหม่นะ`:`ปีนี้ชนะ ${G.yt.win!=null?G.yt.win:ytSponsorWins(G)} ไฟต์ ยังไม่ถึงแปด โบนัสคงต้องรอปีหน้านะครับ ขอบคุณที่ติดโลโก้ให้ทั้งปี`}]},
{id:"yt_intro_pm25",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="pm25"&&G.week>=1,steps:[{"n": "nar", "t": "ข่าวต้นปีบอกว่าหน้าแล้งปีนี้ไฟป่าจะหนัก ฝุ่นคงมาเร็วกว่าทุกปี"},{"n": "coach", "t": "ราวสัปดาห์ 37 ถึง 46 ฝุ่นจะคลุมทั้งเมือง ซ้อมกลางแจ้งได้ผลน้อยลง ถ้าเงินถึง ห้องซ้อมในร่มกรองฝุ่นช่วยได้ แต่แพงมากนะ"},{n:"nar",t:"😷 ปีฝุ่น PM2.5: สัปดาห์ 37–46 ซ้อมได้ผลน้อยลง ห้องซ้อมกรองฝุ่นอยู่ในหน้าจัดการค่าย"}]},
{id:"yt_pm_start",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytIn(G,"pm25"),steps:[{"n": "nar", "t": "เช้านี้มองไม่เห็นดอยสุเทพ ฟ้าเป็นสีส้มขุ่น ทุกคนใส่หน้ากากมาซ้อม"},{"n": "kati", "f": "pout", "l": "casual", "t": "หายใจแล้วเหมือนกินข้าวเกรียมเลยค่ะ…"},{n:"coach",t:G=>G.fac.airgym?"โชคดีที่เรามีห้องกรองฝุ่น ย้ายเข้าไปซ้อมข้างในได้เต็มที่":"ซ้อมเบา ๆ ไปก่อน ใครอยากช่วยชาวบ้าน ไปแจกหน้ากากได้ในกิจกรรมค่าย"}]},
{id:"yt_intro_tourist",annual:true,pri:2,look:"casual",bg:"market",when:G=>ytKey(G)==="tourist"&&G.week>=1,steps:[{"n": "nar", "t": "สายการบินเปิดเที่ยวบินตรงใหม่ นักท่องเที่ยวเต็มเมือง หน้าค่ายมีคนมายืนถ่ายรูปทุกวัน"},{"n": "coach", "t": "ปีนี้ขึ้นค่าเรียนได้ 20% แต่ค่ายจะวุ่น เด็ก ๆ จะเหนื่อยขึ้นนิดหน่อยทุกสัปดาห์"},{"n": "kati", "f": "happy", "l": "casual", "t": "หนูต้องหัดพูด 'ฮาวอาร์ยู' ใหม่แล้วค่ะ"}]},
{id:"yt_intro_tv",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="tv"&&G.week>=1,steps:[{"n": "nar", "t": "ทีมงานรายการ 'ค่ายมวยสู้ชีวิต' มาขอถ่ายทำทั้งปี กล้องตามทุกที่ รวมถึงตอนครูแดงกินข้าว"},{"n": "coach", "t": "ชนะออกทีวีคนก็รู้จัก แพ้ออกทีวีคนก็รู้จักเหมือนกัน ระวังหน่อยนะ"},{"n": "kati", "f": "flustered", "l": "casual", "t": "ขอแต่งหน้าก่อนได้ไหมคะ…"},{n:"nar",t:"📺 ปีรายการทีวี: ชนะได้ชื่อเสียงมากขึ้น แพ้เสียชื่อเสียงนิดหน่อย"}]});

/* v1.88 camp lottery — Coach Daeng asks for a number three times a year (the ticket picker opens right after) */
EVENTS.push(
{id:"lotto_ask_0",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[0]&&G.week<=LOTTO_WK[0]+2&&!lottoDraw(G,0)&&(G.week===LOTTO_WK[0]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"ผู้จัดการ งวดนี้ช่วยครูเลือกเลขหน่อยสิ ครูเลือกเองมาสามสิบปี ถูกแค่เลขท้ายครั้งเดียว ตอนเกณฑ์ทหาร"},{fx:G=>{lottoSt(G).ask=0;}}]},
{id:"lotto_ask_1",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[1]&&G.week<=LOTTO_WK[1]+2&&!lottoDraw(G,1)&&(G.week===LOTTO_WK[1]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"ครูไปไหว้ต้นตะเคียนหลังวัดมา แม่ตะเคียนไม่ให้เลข ให้แต่ยุง …ผู้จัดการเลือกให้ครูทีนะ"},{fx:G=>{lottoSt(G).ask=1;}}]},
{id:"lotto_ask_2",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[2]&&G.week<=LOTTO_WK[2]+2&&!lottoDraw(G,2)&&(G.week===LOTTO_WK[2]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"งวดสุดท้ายของปีแล้ว เด็ก ๆ ทั้งค่ายลงขันคนละยี่สิบ ให้ผู้จัดการเลือก ถ้าแพ้เด็ก ๆ จะโทษผู้จัดการนะ ไม่ใช่ครู"},{fx:G=>{lottoSt(G).ask=2;}}]});
const MONO_FEST={"kati":{"sports":[{"n":"nar","t":"งานกีฬาสีเลิกแล้ว สนามโรงเรียนอำเภอเหลือแต่ธงสีที่ยังไม่มีใครเก็บ กะทิจูงมือคุณกลับไปที่ลู่วิ่งเส้นเดิม"},{"n":"kati","f":"happy","l":"casual","t":"ตอนเด็ก ๆ ปู่พาหนูมาวิ่งที่สนามนี้ทุกเย็นค่ะ ปู่วิ่งช้ามาก แต่ไม่เคยยอมแพ้หนูเลยสักครั้ง"},{"n":"kati","f":"flustered","l":"casual","t":"หนูเลยอยากวิ่งกับคุณสักรอบ สองคน ไม่มีใครจับเวลา ไม่มีใครเชียร์"},{"n":"nar","t":"กะทิย่อตัวลงที่เส้นออกตัว ตาเป็นประกายเหมือนเด็กสิบขวบ"},{"choice":[{"t":"วิ่งสุดแรง ไม่ออมมือ","b":2,"then":[{"n":"nar","t":"คุณแพ้ไปสามช่วงตัว กะทิวิ่งกลับมาหาคุณทั้งที่ยังหอบ"},{"n":"kati","f":"happy","l":"casual","t":"ไม่ออมมือเหมือนปู่เลยค่ะ! …แต่ปู่ไม่เคยแพ้ขาดขนาดนี้นะคะ"}]},{"t":"จับมือเธอแล้ววิ่งไปด้วยกัน","b":3,"then":[{"n":"nar","t":"ทั้งคู่ข้ามเส้นชัยพร้อมกัน ไม่มีใครรู้ว่าใครถึงก่อน และไม่มีใครอยากรู้"},{"n":"kati","f":"flustered","l":"casual","t":"…แบบนี้ก็ดีค่ะ หนูไม่เคยเข้าเส้นชัยพร้อมใครมาก่อนเลย"}]}]},{"n":"kati","f":"happy","l":"casual","t":"ปีหน้ามาวิ่งกันอีกนะคะ หนูจะได้มีเรื่องเล่าให้ปู่ฟังทุกปี"},{"n":"nar","t":"ไฟสนามดับลงทีละดวง ทั้งคู่เดินกลับค่ายช้า ๆ แบบไม่มีใครรีบ"}],"loy":[{"n":"nar","t":"คืนยี่เป็ง ฟ้าเชียงใหม่เต็มไปด้วยโคมลอย กะทิถือโคมใบหนึ่งพาคุณขึ้นไปบนดาดฟ้าค่าย ไกลจากเสียงคน"},{"n":"kati","f":"happy","l":"casual","t":"ปู่ชอบปล่อยโคมจากตรงนี้ค่ะ บอกว่าดาดฟ้าค่ายใกล้ฟ้าที่สุดในอำเภอแล้ว"},{"n":"nar","t":"ที่ขอบโคม กะทิผูกเศษผ้าพันมือเก่าสีซีดไว้ชิ้นหนึ่ง"},{"n":"kati","f":"flustered","l":"casual","t":"ผ้าพันมือคู่แรกที่ปู่พันให้หนูค่ะ …ปีนี้หนูอยากให้ปู่รู้ว่าหนูไม่ได้อยู่คนเดียวแล้ว"},{"n":"nar","t":"ไฟในโคมสว่างขึ้น ลมพัดผ่าน โคมเริ่มดึงมือทั้งสองคนขึ้นไปข้างบน"},{"choice":[{"t":"อธิษฐานออกเสียงให้ปู่ได้ยิน","b":3,"then":[{"n":"nar","t":"คุณบอกปู่ชัยว่าจะดูแลหลานสาวของปู่ให้ดีที่สุด เสียงเบา แต่ชัดพอ"},{"n":"kati","f":"flustered","l":"casual","t":"…ปู่ได้ยินแน่ค่ะ หนูเห็นโคมมันสั่นนิดหนึ่ง"}]},{"t":"ปล่อยมือพร้อมเธอเงียบ ๆ","b":2,"then":[{"n":"nar","t":"โคมลอยขึ้นไปรวมกับดวงอื่นจนแยกไม่ออก กะทิยังจ้องตามอยู่นาน"},{"n":"kati","f":"happy","l":"casual","t":"เงียบ ๆ แบบนี้ก็ได้ยินค่ะ ปู่ไม่ชอบคนพูดเยอะอยู่แล้ว"}]}]},{"n":"nar","t":"คืนนั้นกะทินั่งพิงไหล่คุณดูโคมจนดวงสุดท้ายลับฟ้า"}],"newyear":[{"n":"nar","t":"เช้าวันที่หนึ่งมกราคม หกโมงตรง ร้านข้าวซอยป้าแดงเพิ่งยกหม้อแกงออกมาตั้ง กะทิยืนรอหน้าร้านอยู่ก่อนแล้ว"},{"n":"kati","f":"happy","l":"casual","t":"ทุกปีใหม่ หนูกับปู่ต้องเป็นลูกค้าคนแรกของป้าแดงค่ะ ปู่บอกว่าเปิดปีด้วยของอร่อย ทั้งปีจะไม่อด"},{"n":"npc","who":"ป้าแดง","t":"ปีนี้มาสองคนแล้วนะ กะทิ …ป้าจะให้ไก่ชิ้นใหญ่ทั้งสองชาม"},{"n":"kati","f":"flustered","l":"casual","t":"ป้าแดงคะ! ไม่ต้องพูดดังก็ได้ค่ะ!"},{"n":"nar","t":"ข้าวซอยสองชามวางตรงหน้า ไอร้อนลอยขึ้นมาในอากาศเย็นตอนเช้า"},{"choice":[{"t":"ตักไก่ชิ้นใหญ่ให้เธอ","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…ปู่ก็ทำแบบนี้ทุกปีเลยค่ะ ทำไมคุณรู้"}]},{"t":"ถามว่าปีนี้เธออยากได้อะไร","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"เข็มขัดอีกเส้นค่ะ! …แล้วก็อยากให้ปีหน้ามากินที่นี่สองคนอีก ขอสองข้อได้ไหมคะ"}]}]},{"n":"kati","f":"happy","l":"casual","t":"สวัสดีปีใหม่ค่ะ ปีนี้หนูเริ่มปีด้วยของอร่อยสองอย่างเลย ข้าวซอย กับคุณ"},{"n":"nar","t":"ป้าแดงแอบหัวเราะอยู่หลังหม้อแกง ส่วนกะทิก้มหน้ากินจนหูแดง"}],"songkran":[{"n":"nar","t":"สิบสามเมษายน สงกรานต์ และวันเกิดของกะทิ ตอนเช้ามืดเธอพาคุณไปที่หิ้งรูปปู่ชัย ถือขันน้ำอบมาด้วย"},{"n":"kati","f":"happy","l":"casual","t":"รดน้ำปู่ก่อนนะคะ ปู่ต้องได้ก่อนทุกคน"},{"n":"nar","t":"กะทิรินน้ำอบลงบนมือของรูปปู่อย่างช้า ๆ แล้วหันมายื่นขันให้คุณ"},{"n":"kati","f":"flustered","l":"casual","t":"แล้วก็… วันนี้วันเกิดหนู ปู่จะรดน้ำให้พรหนูทุกปี ปีนี้… คุณช่วยแทนปู่ได้ไหมคะ"},{"choice":[{"t":"รดน้ำให้พร ขอให้เธอชกจนสุดทาง","b":3,"then":[{"n":"kati","f":"sad","l":"casual","t":"…ปู่ก็ให้พรแบบนี้ทุกปีเลยค่ะ ทุกคำเลย"},{"n":"nar","t":"กะทิยิ้มทั้งที่ตาแดง แล้วรีบเช็ดก่อนใครจะเห็น"}]},{"t":"รดน้ำให้พร ขอให้เธอมีความสุขทุกวัน","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"ทุกวันเลยเหรอคะ …งั้นคุณต้องอยู่ทุกวันนะ ไม่งั้นไม่สำเร็จ"}]}]},{"n":"nar","t":"ทันทีที่คุณวางขัน กะทิคว้าปืนฉีดน้ำที่ซ่อนไว้หลังหิ้ง"},{"n":"kati","f":"happy","l":"casual","t":"พิธีจบแล้วค่ะ! ต่อไปเป็นสงกรานต์ของจริง!"},{"n":"nar","t":"สายวันนั้นทั้งคู่เปียกโชกตั้งแต่หัวจรดเท้า ครูแดงเดินผ่านมาแล้วแกล้งทำเป็นมองไม่เห็น"}]},"mali":{"sports":[{"n":"nar","t":"รายการสุดท้ายของงานกีฬาสีคือวิ่งสามขาสำหรับชาวบ้าน มะลิผูกข้อเท้าตัวเองติดกับข้อเท้าคุณด้วยผ้าขาวม้าก่อนคุณจะทันตอบ"},{"n":"mali","f":"happy","l":"casual","t":"ซ้าย ขวา ซ้าย ขวา~ ตามมะลินะคะ มะลิแชมป์วิ่งสามขาประจำโรงเรียนอนุบาลเลย"},{"n":"nar","t":"คุณกับมะลิล้มสองครั้ง ลุกขึ้นมาหัวเราะทั้งสองครั้ง แล้วเข้าเส้นชัยเป็นคู่ที่สี่"},{"n":"mali","f":"flustered","l":"casual","t":"…ตอนเด็ก ๆ คนที่วิ่งสามขากับมะลิคือพ่อค่ะ ทุกปีเลย"},{"n":"mali","f":"sad","l":"casual","t":"ตั้งแต่พ่อไป มะลิไม่เคยลงรายการนี้อีกเลย จนวันนี้"},{"choice":[{"t":"งั้นปีหน้าเราลงวิ่งกันอีก","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"สัญญานะคะ! ปีหน้ามะลิจะซ้อมให้คุณล้มน้อยลงเหลือครั้งเดียว"}]},{"t":"แกะผ้าแล้วยังไม่ปล่อยมือเธอ","b":2,"then":[{"n":"nar","t":"มะลิมองมือที่ยังจับกันอยู่ แล้วเงียบไปนานผิดนิสัย"},{"n":"mali","f":"flustered","l":"casual","t":"…ผ้าขาวม้าผืนนี้มะลิเก็บไว้นะคะ ไม่ซัก"}]}]},{"n":"nar","t":"มะลิได้ริบบิ้นอันดับสี่มาหนึ่งเส้น เธอผูกมันไว้ที่กระเป๋าอยู่ทั้งปี"}],"loy":[{"n":"nar","t":"ก่อนงานลอยกระทง มะลินั่งร้อยกระทงจากดอกลั่นทมอยู่ใต้ต้นไม้หลังค่าย มีกระทงเล็กสองใบวางเรียงกัน"},{"n":"mali","f":"happy","l":"casual","t":"ใบนี้ของเรา ส่วนใบเล็กนี้… ของพ่อค่ะ"},{"n":"mali","f":"flustered","l":"casual","t":"ที่บ้านไชยา มะลิกับแม่จะลอยให้พ่อทุกปี ปีนี้มะลิไม่ได้กลับ เลยอยากลอยตรงนี้ กับคุณ"},{"n":"nar","t":"ริมน้ำคืนนั้น มะลิวางกระทงของพ่อลงน้ำก่อน แล้ววางใบของสองคนตามไป"},{"n":"mali","f":"flustered","l":"casual","t":"พ่อคะ คนนี้แหละค่ะที่หนูเล่าให้ฟัง …ใจดีกว่าที่หนูเล่าอีกนะ"},{"choice":[{"t":"บอกพ่อของเธอว่าจะดูแลมะลิเอง","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"…มะลิไม่ร้องนะคะ ไม่ได้ร้อง มันแค่ควันธูปเข้าตา"},{"n":"nar","t":"ไม่มีธูปจุดอยู่แถวนั้นเลยสักดอก"}]},{"t":"นั่งข้างเธอเงียบ ๆ จนกระทงลับตา","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ขอบคุณที่ไม่ถามอะไรนะคะ …บางทีมะลิก็อยากเงียบบ้างเหมือนกัน"}]}]},{"n":"nar","t":"กระทงสองใบลอยไปด้วยกันจนเลี้ยวพ้นโค้งน้ำ ใบเล็กนำหน้า ใบใหญ่ตามไปไม่ห่าง"}],"newyear":[{"n":"nar","t":"ห้านาทีก่อนเที่ยงคืน มะลิดึงคุณมานั่งหน้ากล้องโทรศัพท์ ปลายสายเป็นบ้านไม้ที่ไชยา เด็กสามคนเบียดกันเต็มจอ"},{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"พี่มะลิ! นั่นแฟนพี่ใช่ไหม! หล่อกว่าในรูปอีก!"},{"n":"mali","f":"flustered","l":"casual","t":"เงียบเลยนะทุกคน! …แม่คะ นี่คนที่หนูเล่าให้ฟังค่ะ"},{"n":"npc","who":"แม่ของมะลิ","t":"ฝากมะลิด้วยนะลูก ลูกสาวแม่กินเก่ง แต่ไม่เคยบอกว่าเหนื่อย"},{"n":"nar","t":"พลุดอกแรกแตกบนฟ้า เสียงเด็ก ๆ ตะโกนสวัสดีปีใหม่ดังจนลำโพงแตก"},{"choice":[{"t":"บอกแม่ของเธอว่าจะพามะลิกลับบ้านปีหน้า","b":3,"then":[{"n":"npc","who":"แม่ของมะลิ","t":"งั้นแม่จะเตรียมที่นอนไว้เพิ่มอีกที่นะ"},{"n":"mali","f":"flustered","l":"casual","t":"แม่! …ที่นอนแยกนะคะแม่ แยก!"}]},{"t":"บอกน้อง ๆ ว่าพี่มะลิชกเก่งที่สุดในค่าย","b":2,"then":[{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"เย้! พี่มะลิเก่งที่สุด!"},{"n":"mali","f":"happy","l":"casual","t":"ขอบคุณนะคะ น้อง ๆ จะเอาไปคุยที่โรงเรียนทั้งเทอมแน่เลย~"}]}]},{"n":"nar","t":"วางสายแล้ว มะลิยังกอดโทรศัพท์ไว้แนบอก เหมือนบ้านทั้งหลังอยู่ในนั้น"},{"n":"mali","f":"happy","l":"casual","t":"ปีใหม่นี้มะลิได้ของขวัญแล้วค่ะ บ้านมะลิรู้จักคุณแล้ว"}],"songkran":[{"n":"nar","t":"สงกรานต์ มะลินั่งร้อยมาลัยดอกมะลิอยู่ตั้งแต่ตีห้า วางเรียงไว้เต็มโต๊ะ"},{"n":"mali","f":"happy","l":"casual","t":"พวงนี้ให้ครูแดง พวงนี้ให้ยายข้างค่าย พวงนี้ให้หิ้งปู่ชัย~ แล้วก็พวงนี้…"},{"n":"mali","f":"flustered","l":"casual","t":"ให้คุณค่ะ ร้อยสองชั้น ไม่ได้ร้อยให้ใครแบบนี้มาก่อนเลยนะ"},{"n":"nar","t":"คุณยื่นมือไปรับ แต่มะลิดึงกลับแล้วคล้องให้เองที่ข้อมือ"},{"n":"mali","f":"happy","l":"casual","t":"พิธีเรียบร้อย ต่อไปก็…"},{"n":"nar","t":"มะลิหยิบปืนฉีดน้ำกระบอกใหญ่ที่สุดในตลาดออกมาจากใต้โต๊ะ ยิ้มหวานกว่าเดิมสองเท่า"},{"choice":[{"t":"วิ่งหนี","b":2,"then":[{"n":"nar","t":"คุณวิ่งได้สามก้าว มะลิแม่นกว่าที่คิดมาก"},{"n":"mali","f":"happy","l":"casual","t":"มวยไชยาเขาสอนให้ออมแรงไว้ยิงทีเดียวค่า~"}]},{"t":"ยืนรับแต่โดยดี กอดมาลัยไว้ไม่ให้เปียก","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…ห่วงมาลัยมากกว่าตัวเองอีก แบบนี้มะลิยิงต่อไม่ลงเลยนะคะ"}]}]},{"n":"nar","t":"เย็นนั้นมาลัยที่ข้อมือคุณเหี่ยวไปแล้ว แต่มะลิขอเก็บดอกที่สวยที่สุดไว้ทับในสมุด"}]},"rin":{"sports":[{"n":"nar","t":"งานกีฬาสีเลิกนานแล้ว รินยังนั่งอยู่ใต้เต็นท์ นาฬิกาจับเวลาห้อยคอ เธอเกลียดที่คนเยอะ แต่วันนี้ทนอยู่จนจบ"},{"n":"rin","f":"flustered","l":"casual","t":"ฉันมีคำขอหนึ่งข้อค่ะ ช่วยจับเวลาให้ฉันวิ่งร้อยเมตรหนึ่งรอบ ตอนนี้ ที่สนามว่างแล้ว"},{"n":"rin","f":"sad","l":"casual","t":"ตั้งแต่โดนน็อกวันนั้น ฉันไม่เคยทำอะไรต่อหน้าคนอื่นโดยไม่คำนวณไว้ก่อนเลยค่ะ …ครั้งนี้ฉันอยากลองดู"},{"n":"nar","t":"รินออกตัวช้า ฟอร์มไม่สวย แต่วิ่งจนสุดเส้นโดยไม่ชะลอเลยสักก้าว"},{"n":"rin","f":"flustered","l":"casual","t":"…ได้เท่าไหร่คะ"},{"choice":[{"t":"บอกเวลาตามจริง","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"ช้ากว่าค่าเฉลี่ยของค่าย 1.8 วินาทีค่ะ …แปลกจัง ฉันไม่รู้สึกแย่เลย"}]},{"t":"บอกว่าไม่ได้ดูนาฬิกา มัวแต่ดูเธอ","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"รูปนี้เบี้ยวมากค่ะ …แต่ฉันจะไม่ลบมันออก"}]}]},{"n":"nar","t":"รินจดอะไรบางอย่างลงสมุดปกดำ คุณแอบเห็นแค่คำเดียวท้ายบรรทัด 'สนุก'"}],"loy":[{"n":"nar","t":"คืนลอยกระทง รินไม่ไปท่าน้ำที่คนแน่น เธอพาคุณไปสระน้ำเงียบ ๆ หลังวัดที่เธอชอบไปนั่งอ่านหนังสือ"},{"n":"rin","f":"happy","l":"casual","t":"สระนี้ไม่มีกระแสน้ำค่ะ กระทงจะลอยอยู่ใกล้ ๆ ไม่ไปไหน ฉันชอบแบบนั้นมากกว่า"},{"n":"nar","t":"รินวางกระทงใบเล็กลงน้ำ ในกระทงมีกระดาษพับเล็ก ๆ หนึ่งแผ่น"},{"n":"rin","f":"sad","l":"casual","t":"ทุกปีฉันลอยกระทงให้เด็กผู้หญิงอายุสิบเก้าที่ล้มบนเวทีวันนั้นค่ะ บอกเธอว่าไม่เป็นไรแล้ว"},{"n":"rin","f":"flustered","l":"casual","t":"ปีนี้ในกระดาษเขียนว่า 'ไม่เป็นไรแล้วจริง ๆ' …เพราะมีคนยืนอยู่ข้าง ๆ แล้ว"},{"choice":[{"t":"ขอเขียนต่อท้ายกระดาษอีกบรรทัด","b":3,"then":[{"n":"nar","t":"คุณเขียนสั้น ๆ ว่า 'ฉันจะอยู่ตรงนี้' แล้วพับคืนใส่กระทง"},{"n":"rin","f":"flustered","l":"casual","t":"…มีคนยืนยันอีกคนแล้วค่ะ ตอนนี้ฉันเชื่อแล้ว"}]},{"t":"จับมือเธอไว้ใต้น้ำตรงขอบสระ","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"มือคุณอุ่นกว่าน้ำสามองศาโดยประมาณค่ะ …ไม่ต้องปล่อยนะ"}]}]},{"n":"nar","t":"กระทงใบเล็กลอยวนอยู่กลางสระทั้งคืน ไม่ไปไหน เหมือนที่รินบอกไว้"}],"newyear":[{"n":"nar","t":"คืนข้ามปี เสียงพลุดังทั้งอำเภอ รินขอปลีกตัวจากงานเลี้ยงที่ค่าย ชวนคุณขึ้นเนินหลังเขาพร้อมกระติกกาแฟดำ"},{"n":"rin","f":"happy","l":"casual","t":"จากตรงนี้เห็นพลุทั้งอำเภอค่ะ ฉันเดินหาจุดนี้มาสามคืน"},{"n":"nar","t":"รินเปิดแท็บเล็ตขึ้นมา เป็นสเปรดชีตสีพาสเทล หัวตารางเขียนว่า 'ปีของเรา'"},{"n":"rin","f":"flustered","l":"casual","t":"แต่ละช่องคือหนึ่งสัปดาห์ค่ะ สีชมพูคือสัปดาห์ที่เราได้ใช้เวลาด้วยกัน ปีนี้… ชมพูเกือบทั้งแผ่น"},{"n":"nar","t":"มีอยู่สามช่องที่เป็นสีเทา รินชี้ทีละช่องแล้วบอกเหตุผลได้หมด"},{"choice":[{"t":"สัญญาว่าปีหน้าจะไม่มีช่องสีเทา","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ฉันจะบันทึกคำสัญญานี้ไว้ในเซลล์ A1 ของปีหน้าค่ะ ตัวหนา"}]},{"t":"ขอดูว่าช่องไหนเธอชอบที่สุด","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"ช่องนี้ค่ะ สัปดาห์ที่สามสิบสอง ไม่มีอะไรพิเศษเลย เราแค่นั่งกินข้าวด้วยกัน …ฉันก็ไม่รู้ทำไม"}]}]},{"n":"nar","t":"พลุดอกสุดท้ายของคืนแตกเป็นสีชมพู รินหัวเราะเบา ๆ เหมือนมันเข้ากับตารางของเธอพอดี"}],"songkran":[{"n":"nar","t":"สงกรานต์ ทั้งอำเภอเล่นน้ำกันเสียงดัง รินพาคุณไปวัดเงียบ ๆ แต่เช้า สรงน้ำพระด้วยน้ำอบที่เธอผสมเองตามสัดส่วนเป๊ะ"},{"n":"rin","f":"happy","l":"casual","t":"ตอนอยู่กรุงเทพฯ สงกรานต์ฉันขังตัวเองอยู่ในห้องทุกปีค่ะ ถนนสีลมคนเยอะเกินกว่าที่ฉันรับได้"},{"n":"rin","f":"flustered","l":"casual","t":"แต่ปีนี้ฉันอยากลองเล่นน้ำค่ะ แค่กับคุณคนเดียว ฉันวางแผนไว้แล้ว"},{"n":"nar","t":"กลับถึงค่าย คุณเดินผ่านประตูโรงยิมไปได้ครึ่งก้าว น้ำเย็นจัดหนึ่งถังเทลงมาจากข้างบนพอดีเป๊ะ"},{"n":"rin","f":"happy","l":"casual","t":"ตรงตามแผนค่ะ! มุมสี่สิบห้าองศา ปริมาณแปดลิตร ฉันทดสอบกับกระสอบทรายไปแล้วห้ารอบ"},{"choice":[{"t":"แก้แค้นด้วยสายยางทั้งเส้น","b":2,"then":[{"n":"rin","f":"surprised","l":"casual","t":"เดี๋ยวค่ะ! อันนี้ไม่อยู่ในแบบจำลอง! …ไม่ยุติธรรม!"},{"n":"nar","t":"สิบนาทีต่อมา รินเปียกกว่าคุณ และหัวเราะดังที่สุดตั้งแต่ย้ายมาค่าย"}]},{"t":"ชมว่าแผนนี้สมบูรณ์แบบ","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…ขอบคุณค่ะ ฉันไม่ได้คิดเผื่อว่าคุณจะชม เลยไม่รู้ต้องทำหน้ายังไง"}]}]},{"n":"nar","t":"เย็นนั้นรินจดในสมุดว่าสงกรานต์ปีนี้ 'คนเยอะเกินไป หนึ่งคน' แล้วขีดเส้นใต้สองเส้น"}]},"ploy":{"sports":[{"n":"nar","t":"หลังงานกีฬาสี พลอยยังไม่กลับ เธอยืนโรยปูนขาวตีเส้นลู่วิ่งใหม่ให้ตรงกว่าเดิมบนสนามที่ว่างแล้ว"},{"n":"ploy","f":"happy","l":"casual","t":"พ่อพี่เป็นครูพละ งานกีฬาสีคือวันของพ่อ พี่โตมากับเส้นปูนพวกนี้"},{"n":"ploy","f":"happy","l":"casual","t":"มา พี่สอนท่าออกตัวที่ถูกให้ เมื่อเช้าคุณออกตัวผิดมาก"},{"n":"nar","t":"พลอยจัดเข่า จัดไหล่ จัดปลายนิ้วของคุณทีละจุด นิ่งและอดทนแบบเดียวกับตอนเย็บผ้าพันมือ"},{"n":"ploy","f":"flustered","l":"casual","t":"…ตอนเด็กพ่อจับท่าพี่แบบนี้แหละ พี่ไม่เคยคิดว่าจะได้ทำให้ใครบ้าง"},{"choice":[{"t":"ออกตัวตามที่เธอสอนแล้ววิ่งสุดแรง","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ดีขึ้นสามสิบเปอร์เซ็นต์ …พี่พูดเหมือนรินเลย ช่างเถอะ ดีขึ้นจริง"}]},{"t":"ขอให้เธอจัดท่าให้อีกรอบ","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"ท่าถูกแล้ว ไม่ต้องจัด …ก็ได้ อีกรอบเดียว"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"พรุ่งนี้พี่จะโทรเล่าให้พ่อฟัง พ่อต้องถามแน่ว่าออกตัวได้กี่วินาที"},{"n":"nar","t":"เส้นปูนที่พลอยตีไว้ตรงเป๊ะทุกเส้น ยกเว้นเส้นที่คุณยืนอยู่ ซึ่งเธอแกล้งทำเบี้ยวไว้นิดหนึ่ง"}],"loy":[{"n":"nar","t":"พลอยไม่ชอบท่าน้ำคนแน่น เธอนัดคุณลอยกระทงตอนตีห้า ที่ท่าน้ำวัดซึ่งยังมีหมอกบาง ๆ"},{"n":"ploy","f":"happy","l":"casual","t":"ตรงเวลา ดี …กระทงพี่เตรียมไว้แล้ว ใบเดียว ลอยด้วยกัน"},{"n":"nar","t":"ในกระทงมีปลอกแขนกัปตันสีดำทองของค่ายพยัคฆ์ทองพับวางไว้"},{"n":"ploy","f":"sad","l":"casual","t":"พี่ใส่มันมาสามปี ทุกเช้าที่ผูก พี่บอกตัวเองว่าห้ามแพ้ เพราะน้อง ๆ มองอยู่"},{"n":"ploy","f":"flustered","l":"casual","t":"ตอนนี้พี่อยากชกเพราะอยากชก ไม่ใช่เพราะห้ามแพ้ …ปล่อยมันไปด้วยกันได้ไหม"},{"choice":[{"t":"ปล่อยกระทงไปพร้อมกับเธอ","b":3,"then":[{"n":"nar","t":"กระทงลอยหายเข้าไปในหมอก พลอยยืนดูจนมองไม่เห็น ไหล่ที่เกร็งมาตลอดค่อย ๆ ลดลง"}]},{"t":"ถามว่าแน่ใจไหมที่จะปล่อย","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"แน่ใจ ถ้าไม่แน่ใจพี่ไม่ตื่นตีสี่หรอก"},{"n":"nar","t":"เธอวางกระทงลงน้ำด้วยตัวเอง แล้วจับมือคุณไว้แทน"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"เบาจัง …ไม่คิดว่าแขนข้างนี้จะเบาได้ขนาดนี้"},{"n":"nar","t":"ระหว่างเดินกลับ พลอยรินชาร้อนจากกระติกให้คุณหนึ่งแก้ว คราวนี้ไม่บอกว่าชงเกิน"}],"newyear":[{"n":"nar","t":"หนึ่งมกราคม ปีใหม่ของทุกคน และวันเกิดของพลอย เที่ยงคืนห้านาที คุณเคาะประตูห้องเธอพร้อมชาร้อนหนึ่งแก้ว"},{"n":"ploy","f":"surprised","l":"casual","t":"…คุณรู้ได้ยังไง พี่ไม่เคยบอกใครในค่าย"},{"n":"ploy","f":"sad","l":"casual","t":"วันเกิดพี่ชนกับปีใหม่ทุกปี ทุกคนฉลองปีใหม่ ไม่มีใครจำ พี่เลยไปซ้อมคนเดียวแต่เช้าจนชิน"},{"n":"nar","t":"พลอยรับแก้วชาไว้สองมือ จ้องไอร้อนที่ลอยขึ้นมานานกว่าปกติ"},{"choice":[{"t":"บอกว่าปีนี้จะไปซ้อมเช้าด้วย","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ตีห้าตรงนะ สายหนึ่งนาทีพี่วิ่งรอบเดียวคนเดียว"},{"n":"nar","t":"ตีห้าตรง คุณยืนรออยู่หน้าค่ายแล้ว พลอยหยุดเดิน แล้วยิ้มกว้างที่สุดที่คุณเคยเห็น"}]},{"t":"ขอให้เธออธิษฐานวันเกิดหนึ่งข้อ","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"ขอให้คนตรงหน้ามาตรงเวลาทุกปี …แค่นี้แหละ ไม่ต้องหัวเราะ"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"สวัสดีปีใหม่ …แล้วก็ ขอบคุณที่จำวันเกิดพี่ได้"}],"songkran":[{"n":"nar","t":"สงกรานต์ พลอยนั่งเย็บผ้าพันมืออยู่ในยิมเงียบ ๆ ไม่ยอมออกไปเล่นน้ำ จนคุณถือขันน้ำอบเดินเข้ามา"},{"n":"ploy","f":"happy","l":"casual","t":"มาก็ดี พี่แก่กว่าคุณนะ ตามธรรมเนียม คุณต้องรดน้ำขอพรพี่"},{"n":"nar","t":"พลอยยื่นมือออกมาทั้งสองข้างอย่างจริงจัง แต่มุมปากกระตุก"},{"choice":[{"t":"รดน้ำลงมือเธออย่างตั้งใจ","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ขอให้มาตรงเวลา ขอให้ไม่เจ็บตัว ขอให้อยู่ตรงนี้ไปนาน ๆ"},{"n":"ploy","f":"happy","l":"casual","t":"พรพี่แม่นนะ พ่อบอก"}]},{"t":"แกล้งเทน้ำทั้งขันลงบนหัวเธอ","b":2,"then":[{"n":"nar","t":"ยิมเงียบไปสองวินาที"},{"n":"ploy","f":"sad","l":"casual","t":"…คุณจะเสียใจ"},{"n":"nar","t":"พลอยเดินไปเปิดสายยางเส้นที่ใช้ล้างเวทีโดยไม่เร่งรีบแม้แต่นิดเดียว"}]}]},{"n":"nar","t":"เย็นนั้นผ้าพันมือที่พลอยเย็บค้างไว้มีชื่อคุณปักด้วยด้ายสีม่วงเพิ่มขึ้นมาอีกคู่"}]},"fah":{"sports":[{"n":"nar","t":"ฟ้าแพ้วิ่งร้อยเมตรให้พยัคฆ์ทองไปครึ่งก้าว เธอนั่งกอดเข่าบนอัฒจันทร์ ไม่ยอมคุยกับใครมาครึ่งชั่วโมงแล้ว"},{"n":"fah","f":"angry","l":"casual","t":"ไม่ต้องมาปลอบ! ฟ้าไม่ได้เสียใจ! แค่… โกรธนิดหน่อย!"},{"n":"fah","f":"happy","l":"casual","t":"นายวิ่งแข่งกับฟ้าหน่อย จากตรงนี้ไปเซเว่นปากซอย ใครแพ้เลี้ยงไส้กรอก"},{"n":"nar","t":"ฟ้าออกตัวก่อนนับเสร็จ แต่พอเกือบถึงหน้าร้าน เธอชะลอลงอย่างเห็นได้ชัด"},{"choice":[{"t":"แซงเข้าเส้นตามที่เธอเปิดทางให้","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"เห็นไหม! นายชนะ! ฟ้าไม่ได้ออมมือ! ขาตะคริวต่างหาก!"},{"n":"nar","t":"ฟ้ากินไส้กรอกที่คุณเลี้ยงไปสามไม้ อารมณ์ดีขึ้นทุกไม้"}]},{"t":"ชะลอตามแล้วเดินเข้าร้านพร้อมกัน","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ทำไมไม่แซง! แบบนี้ใครต้องเลี้ยงล่ะ!"},{"n":"fah","f":"happy","l":"casual","t":"ก็ได้ ฟ้าเลี้ยงเอง คนละครึ่งไม้ ไม่ใช่ใจดีนะ!"}]}]},{"n":"fah","f":"happy","l":"casual","t":"ปีหน้าฟ้าจะไม่แพ้พยัคฆ์ทองแล้ว! …นายมาดูด้วยนะ ถ้าไม่มาก็ไม่เป็นไร! แต่มานะ!"}],"loy":[{"n":"nar","t":"คืนลอยกระทง ฟ้าเข็นมอเตอร์ไซค์คันเก่าของยายมาจอดหน้าค่าย โยนหมวกกันน็อกใบหนึ่งให้คุณ"},{"n":"fah","f":"happy","l":"casual","t":"ขึ้นมา! ท่าน้ำในตัวเมืองคนเยอะ ฟ้ารู้ที่ที่ดีกว่า"},{"n":"nar","t":"ฟ้าพาคุณเลียบแม่น้ำปิงไปจนถึงท่าน้ำไม้เก่า ๆ ไม่ไกลจากบ้านหลังแรกของเธอ ในมือมีกระทงสองใบ"},{"n":"fah","f":"sad","l":"casual","t":"ใบนี้ของยาย ขอให้ยายแข็งแรง ส่วนใบนี้… ไม่ได้ลอยให้ใครหรอก ลอยให้คนที่ยังรออะไรอยู่สักคน"},{"n":"fah","f":"flustered","l":"casual","t":"…ฟ้าไม่ได้รอแล้วนะ! ฟ้าแค่ลอยเผื่อ!"},{"choice":[{"t":"บอกว่าต่อจากนี้มีคนรอฟ้าอยู่เสมอ","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"…พูดอะไรแบบนั้น ไม่ทันตั้งตัวเลย"},{"n":"nar","t":"ฟ้าหันหน้าไปทางแม่น้ำ แต่ไม่ได้ดึงมือกลับเลยตลอดทาง"}]},{"t":"ช่วยจุดเทียนกระทงให้ยาย","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"ยายต้องชอบแน่ ยายบอกว่าอยากเจอนายมานานแล้ว! …ยายบอกนะ ไม่ใช่ฟ้า!"}]}]},{"n":"nar","t":"กระทงสองใบลอยออกไปกลางแม่น้ำปิง แสงเทียนสั่นไหวแต่ไม่ดับ"}],"newyear":[{"n":"nar","t":"คืนข้ามปี ทุกคนขึ้นดาดฟ้าดูพลุ ฟ้าบอกว่าง่วงแล้วขอลงไปนอนก่อน แต่คุณเจอเธอนั่งปิดหูอยู่หลังถังน้ำบนดาดฟ้า"},{"n":"fah","f":"angry","l":"casual","t":"อย่ามองแบบนั้น! ฟ้าไม่ได้กลัวพลุ! เสียงมันเหมือนฟ้าร้องแค่นั้นเอง!"},{"n":"fah","f":"sad","l":"casual","t":"ประทัดที่ฟ้าจุดเองไม่เป็นไร ฟ้ารู้ว่ามันจะดังตอนไหน …แต่พลุทั้งเมืองดังพร้อมกันแบบนี้ ไม่รู้ว่าลูกไหนจะมา"},{"n":"nar","t":"พลุดอกใหญ่แตกดังสนั่น ฟ้าสะดุ้งจนไหล่ชนคุณ"},{"choice":[{"t":"เอามือปิดหูให้เธอ","b":3,"then":[{"n":"nar","t":"เสียงพลุเบาลง ฟ้านิ่งไปนาน แล้วซุกหน้าลงกับแขนคุณ"},{"n":"fah","f":"flustered","l":"casual","t":"…ห้ามบอกใคร ถ้าบอก ฟ้าจะเตะ"}]},{"t":"ชวนเธอนับพลุแข่งกันจะได้ลืมเสียง","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"สิบเจ็ด! สิบแปด! …ฟ้านับได้มากกว่า! ฟ้าชนะ!"},{"n":"nar","t":"ฟ้าลืมปิดหูไปตอนไหนก็ไม่รู้"}]}]},{"n":"fah","f":"flustered","l":"casual","t":"สวัสดีปีใหม่! …ปีนี้ฟ้าไม่ได้ซ่อนคนเดียวแล้ว ดีใจก็ได้ อนุญาต"},{"n":"nar","t":"พลุดอกสุดท้ายดับไปนานแล้ว ฟ้ายังไม่ยอมปล่อยแขนเสื้อคุณ"}],"songkran":[{"n":"nar","t":"สงกรานต์ ฟ้ายืนดักหน้าค่ายพร้อมปืนฉีดน้ำสองกระบอก ถังน้ำแข็งหนึ่งถัง และสายตาของคนที่วางแผนมาทั้งอาทิตย์"},{"n":"fah","f":"happy","l":"casual","t":"ตัวต่อตัว! ใครเปียกก่อนแพ้! คนแพ้ต้องไปบ้านยายกับฟ้า!"},{"n":"nar","t":"สิบนาทีต่อมา ทั้งคู่เปียกพร้อมกันจนตัดสินไม่ได้"},{"n":"fah","f":"happy","l":"casual","t":"เสมอ งั้นไปบ้านยายทั้งคู่! กติกาฟ้าเอง!"},{"n":"nar","t":"บ้านไม้ริมแม่น้ำ ยายนั่งรออยู่บนแคร่ ฟ้ารดน้ำลงมือยายเบามือกว่าที่คุณเคยเห็นเธอทำอะไรมาก่อน"},{"n":"npc","who":"ยายของฟ้า","t":"ฟ้ามันปากแข็ง แต่ใจมันอ่อนกว่าใคร …ยายฝากมันด้วยนะลูก"},{"choice":[{"t":"รับปากยายด้วยตัวเอง","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"ยาย! ไม่ต้องฝาก! ฟ้าดูแลตัวเองได้! …แต่ยายฝากแล้วก็ฝากไปแล้วนะ ห้ามคืน!"}]},{"t":"รดน้ำขอพรยายด้วยอีกคน","b":2,"then":[{"n":"npc","who":"ยายของฟ้า","t":"ขอให้สองคนอยู่ด้วยกันจนผมหงอกเหมือนยาย"},{"n":"fah","f":"flustered","l":"casual","t":"…ผมฟ้าก็สีเงินอยู่แล้วนะยาย! ไม่นับ!"}]}]},{"n":"nar","t":"ขากลับ ฟ้าขี่มอเตอร์ไซค์ช้ากว่าขามาครึ่งหนึ่ง"}]}};
const MONO_AGAIN={"kati":{"sports":"ปีนี้หนูไม่ยอมให้ชนะง่าย ๆ เหมือนปีที่แล้วแล้วนะคะ!","loy":"โคมปีนี้หนูเขียนชื่อเราสองคนไว้ด้วยค่ะ ปู่จะได้จำได้ว่าเป็นคนเดิม","newyear":"ป้าแดงจำได้แล้วค่ะ ปีนี้เตรียมไก่ชิ้นใหญ่ไว้สองชิ้นตั้งแต่เมื่อคืน","songkran":"ปีนี้คุณรู้แล้วนะคะว่าต้องทำอะไร …หนูรอทั้งปีเลย"},"mali":{"sports":"ปีที่แล้วล้มสองครั้ง ปีนี้มะลิซ้อมให้แล้ว ต้องล้มไม่เกินครั้งเดียวนะคะ~","loy":"ปีนี้มะลิเล่าให้พ่อฟังได้ยาวกว่าเดิมแล้วค่ะ มีเรื่องของเราเยอะขึ้นตั้งปีนึง~","newyear":"ปีนี้น้อง ๆ ทำป้ายต้อนรับคุณไว้หน้ากล้องเลยค่ะ เตรียมใจไว้นะ~","songkran":"ปีนี้มะลิร้อยสามชั้นค่ะ ปีหน้าสี่ชั้น ไปเรื่อย ๆ จนมือหงิก~"},"rin":{"sports":"ปีนี้ฉันซ้อมออกตัวมาแล้วค่ะ คาดว่าเร็วขึ้น 0.4 วินาที …หรือคุณจะไม่ดูนาฬิกาอีกก็ได้","loy":"กระดาษปีนี้ฉันเขียนน้อยลงค่ะ เพราะไม่มีอะไรต้องขอโทษตัวเองแล้ว","newyear":"ตารางปีนี้ชมพูกว่าปีที่แล้ว 6.3% ค่ะ ฉันเช็กสามรอบแล้ว","songkran":"ปีนี้ฉันเปลี่ยนแผนแล้วค่ะ คุณจะไม่มีทางเดาได้ว่าน้ำมาจากทางไหน"},"ploy":{"sports":"ปีนี้พี่ตีเส้นเผื่อไว้สองเส้น เส้นของพี่กับของคุณ","loy":"ปีนี้ไม่มีอะไรต้องปล่อยแล้ว พี่แค่อยากลอยกระทงตอนเช้ากับคุณ","newyear":"ตีห้าตรงเหมือนเดิมนะ …ปีนี้พี่ไม่ต้องกลัวว่าจะวิ่งคนเดียวแล้ว","songkran":"ปีนี้พี่ยื่นมือรอแล้ว จะรดดี ๆ หรือจะโดนสายยางอีก เลือกเอา"},"fah":{"sports":"ปีนี้ฟ้าไม่แพ้พยัคฆ์ทองแล้ว! …ก็ยังวิ่งแข่งกับนายอยู่ดี ประเพณี!","loy":"ยายฝากทักทายนายด้วย ยายบอกว่าปีนี้ขอกระทงใบใหญ่กว่าเดิม","newyear":"…ปีนี้ฟ้าไม่ได้ซ่อนนะ ฟ้ามานั่งรอนายตรงนี้ต่างหาก ต่างกันนะ!","songkran":"ปีที่แล้วเสมอ ปีนี้ต้องรู้ผล! แพ้ชนะยังไงก็ไปบ้านยายอยู่ดี!"}};
const MONO_VAL={"kati":[{"n":"kati","f":"flustered","l":"casual","t":"ช็อกโกแลตปีนี้หนูทำเองค่ะ หน้าตาไม่สวย …แต่ทั้งค่ายหนูให้คุณคนเดียว"},{"n":"kati","f":"happy","l":"casual","t":"ปู่บอกว่าวาเลนไทน์ไม่ใช่วันของนักมวย …แต่ย่าเคยแอบบอกหนู ว่าปู่ซื้อกุหลาบกลับบ้านทุกปีเลยค่ะ"}],"mali":[{"n":"mali","f":"happy","l":"casual","t":"ขนมครกหัวใจทั้งถาดเลยค่ะ~ มะลิไม่ได้แบ่งใครเลยนะ ทั้งถาดของคุณคนเดียว"},{"n":"mali","f":"flustered","l":"casual","t":"…จริง ๆ มะลิกินไปสองลูกตอนชิม แต่นับเป็นค่าแรงนะคะ~"}],"rin":[{"n":"rin","f":"flustered","l":"casual","t":"ช็อกโกแลตดาร์ก 72% ค่ะ ฉันลองชิมมาสิบสองยี่ห้อ ยี่ห้อนี้ขมพอดีกับคุณ"},{"n":"rin","f":"happy","l":"casual","t":"ปีก่อน ๆ ฉันนั่งวิเคราะห์ไฟต์คนเดียวทั้งคืนวันวาเลนไทน์ค่ะ ปีนี้ฉันขอลาหนึ่งคืน"}],"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"พี่ไม่เคยให้ช็อกโกแลตใคร …เลยเย็บผ้าพันมือคู่ใหม่ให้แทน ปักชื่อเราสองคนไว้ด้านใน"},{"n":"ploy","f":"happy","l":"casual","t":"ใส่ซ้อมได้ทุกวัน เวลาพันมือจะได้นึกถึงพี่ทุกวัน …ตั้งใจแบบนั้นแหละ"}],"fah":[{"n":"fah","f":"pout","l":"casual","t":"นี่! ช็อกโกแลต! ซื้อมาเกินกล่องนึง ไม่ได้ซื้อให้นายโดยเฉพาะ!"},{"n":"fah","f":"flustered","l":"casual","t":"…ที่กล่องเขียนชื่อนายไว้เพราะกันคนอื่นหยิบไปเฉย ๆ เข้าใจไหม!"}]};
Object.assign(LOVER_DATES,{"ploy":[[{"n":"nar","t":"เช้าวันอาทิตย์ หกโมงตรง พลอยยืนรอหน้าค่ายพร้อมกระติกชาสองใบ","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"เดตแรก …พี่ไม่รู้ว่าคนเขาทำอะไรกัน เลยวางแผนแบบที่พี่ชอบ วิ่งขึ้นวัด กินโจ๊ก กลับ"},{"choice":[{"t":"ฟังดูเป็นเดตที่ดีที่สุดเลย","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…จริงเหรอ งั้นพี่ไม่ต้องเปลี่ยนแผนแล้ว พี่กังวลมาทั้งคืน"}]},{"t":"ขอแวะร้านกาแฟด้วยได้ไหม","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"ไม่อยู่ในแผน …แต่ได้ พี่จะจดไว้ เดตหน้ามีร้านกาแฟ"}]}]}],[{"n":"nar","t":"สี่ทุ่ม ห้องพักพลอยยังเปิดไฟ เธอนั่งเย็บผ้าพันมือคู่ใหม่อยู่บนพื้น","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"เข้ามาสิ พี่กำลังเย็บของคุณอยู่ มือคุณยาวกว่าพี่ประมาณข้อนิ้วครึ่ง พี่วัดตอนจับมือเมื่อวาน"},{"n":"ploy","f":"flustered","l":"casual","t":"…พี่ไม่รู้จะแสดงความรักยังไง พี่รู้แค่วิธีเย็บผ้าพันมือให้คนที่พี่ห่วง"},{"choice":[{"t":"นั่งลงข้าง ๆ แล้วขอให้สอนเย็บ","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"แทงเข็มช้า ๆ …ไม่ต้องรีบ ทั้งคืนเรามีเวลา"}]},{"t":"บอกว่าแบบนี้ก็คือแสดงความรักแล้ว","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…งั้นพี่แสดงมาตั้งแต่ก่อนเราคบกันอีก แย่จัง พี่โป๊ะมานานแล้ว"}]}]}],[{"n":"nar","t":"พลอยยื่นโทรศัพท์ให้คุณ หน้าจอเป็นสายวิดีโอคอลจากโคราช ผู้ชายในชุดวอร์มพละนั่งตัวตรงเป๊ะ","bg":"camp"},{"n":"npc","who":"พ่อของพลอย","t":"สวัสดี ผมพ่อพลอย ลูกสาวผมบอกว่ามีแฟนแล้ว ผมขอถามข้อเดียว คุณตรงต่อเวลาไหม"},{"choice":[{"t":"ครับ/ค่ะ ไม่เคยสายนัดพลอยเลย","sc":3,"then":[{"n":"npc","who":"พ่อของพลอย","t":"ดี งั้นผมไม่มีคำถามอื่น"},{"n":"ploy","f":"happy","l":"casual","t":"…นั่นคือพ่อพี่ชอบคุณแล้ว พ่อพูดแค่นั้นกับคนที่ชอบ"}]},{"t":"ตอบตรง ๆ ว่าเคยสายสองนาที","sc":2,"then":[{"n":"npc","who":"พ่อของพลอย","t":"ซื่อสัตย์ ดี สองนาทีผมให้อภัย สามนาทีมาวิ่งรอบสนามที่โคราช"},{"n":"ploy","f":"flustered","l":"casual","t":"พ่อ!"}]}]}]],"fah":[[{"n":"nar","t":"ฟ้าจอดมอเตอร์ไซค์คันเก่าของยายหน้าค่าย บีบแตรสามครั้งติด","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"เดตแรก! ฟ้าเลือกที่เอง! ห้ามบ่น! ไปร้านไส้กรอกที่อร่อยที่สุดในจังหวัด!"},{"n":"fah","f":"flustered","l":"casual","t":"…ฟ้าไม่เคยพาใครไปร้านนี้ ร้านของฟ้ากับยาย นายเป็นคนแรก ดีใจซะ"},{"choice":[{"t":"ดีใจมาก","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"งั้นฟ้าเลี้ยง! วันนี้วันเดียว! อย่าชิน!"}]},{"t":"แซวว่าเดตแรกคือร้านไส้กรอกเหรอ","sc":1,"then":[{"n":"fah","f":"angry","l":"casual","t":"ไส้กรอกร้านนี้ดีกว่าร้านอาหารหรู ๆ ทั้งจังหวัด! …ลองกินก่อนค่อยพูด!"}]}]}],[{"n":"nar","t":"สองทุ่ม ฟ้านั่งวาดลายเสือลงสมุดสเก็ตช์อยู่ในห้องพักนักมวย พอคุณเข้ามา เธอรีบปิดสมุด","bg":"night"},{"n":"fah","f":"angry","l":"casual","t":"ห้ามดู! …ก็ได้ ดูได้หน้าเดียว!"},{"n":"nar","t":"ในหน้านั้นมีเสือสองตัวนั่งเคียงกัน ตัวหนึ่งหันมามองอีกตัว"},{"n":"fah","f":"flustered","l":"casual","t":"ยายบอกว่าเสือแปลว่าปกป้อง …ตัวนี้ฟ้า ตัวนี้นาย ใครปกป้องใครยังไม่รู้!"},{"choice":[{"t":"ขอให้วาดให้เก็บไว้หนึ่งแผ่น","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"ได้! แต่ห้ามเอาไปให้ใครดู! เก็บไว้ในกระเป๋าตังค์เท่านั้น!"}]},{"t":"บอกว่าสองตัวนี้ปกป้องกันและกัน","sc":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ตอบแบบนี้ฟ้าเถียงไม่ได้เลย ไม่ยุติธรรม"}]}]}],[{"n":"nar","t":"คืนนั้นพายุเข้า ไฟดับทั้งค่าย มีเสียงเคาะประตูห้องคุณเบา ๆ สามครั้ง","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"…ไม่ได้กลัว! แค่ห้องฟ้าหลังคารั่ว! …นิดเดียว"},{"n":"nar","t":"ฟ้าร้องดังสนั่น ฟ้าพุ่งเข้ามานั่งกอดเข่าอยู่ข้างเตียงคุณ ห่มผ้าคลุมหัว"},{"choice":[{"t":"นั่งข้างเธอจนพายุผ่านไป","sc":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ตอนเด็กยายก็นั่งแบบนี้ ไม่พูดอะไร แค่นั่ง …ขอบใจนะ"}]},{"t":"เล่าเรื่องตลกให้ฟังกลบเสียงฟ้า","sc":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"มุกนี้ไม่ตลกเลย! …เล่าอีก! อีกเรื่อง!"}]}]}]]});
Object.assign(LOVER_FINAL,{"ploy":[{"n":"nar","t":"ห้องแต่งตัวก่อนรอบชิง พลอยพันมือเสร็จก่อนใครทุกครั้ง แต่วันนี้เธอนั่งรอ ผ้าพันมือข้างขวายังม้วนอยู่บนตัก"},{"n":"ploy","f":"flustered","l":"casual","t":"ช่วยพันให้พี่ได้ไหม ผ้าคู่นี้พี่เย็บเอง ปักชื่อคุณไว้ด้านใน …อยากให้มือคุณเป็นคนพัน"},{"n":"nar","t":"คุณพันผ้าทีละรอบ พลอยนั่งนิ่ง หายใจลึกช้า ๆ เหมือนตอนเช้าที่วัด"},{"n":"ploy","f":"happy","l":"casual","t":"ชนะหรือแพ้ คืนนี้พี่จะกลับมาหาคุณ …ไม่ใช่เพราะห้ามแพ้แล้ว แต่เพราะอยากกลับมา"}],"fah":[{"n":"nar","t":"ห้องแต่งตัวก่อนรอบชิง ฟ้าเดินวนไปมาไม่หยุด เตะประตูตู้เบา ๆ ไปสามรอบแล้ว"},{"n":"fah","f":"angry","l":"casual","t":"ไม่ได้ตื่นเต้น! …ก็ได้ ตื่นเต้นนิดเดียว!"},{"n":"fah","f":"flustered","l":"casual","t":"นายมานั่งตรงนี้ จับมือฟ้าไว้แป๊บนึง ห้ามพูด ห้ามมอง แค่จับไว้"},{"n":"nar","t":"มือของฟ้าเย็นเฉียบ สั่นนิดหนึ่ง แล้วค่อย ๆ อุ่นขึ้นจนนิ่ง"},{"n":"fah","f":"happy","l":"casual","t":"โอเค! ฟ้าพร้อมแล้ว! ดูฟ้าจากมุมเวทีให้ดีนะ วันนี้ฟ้าจะต่อยให้นายดูคนเดียว!"}]});
Object.assign(LOVER_END,{"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"พี่เปลี่ยนรหัสล็อกกระติกชาเป็นวันที่เราคบกันแล้ว …ไม่มีใครเดาออกหรอก"}],"fah":[{"n":"fah","f":"flustered","l":"casual","t":"ปีหน้าก็ซ้อนท้ายฟ้าอีกนะ! ที่นั่งข้างหลังมอเตอร์ไซค์ยายเป็นของนายแล้ว! จองไว้!"}]});
const MONO_ANNIV={"kati":{"13":[{"n":"nar","t":"เช้าวันจันทร์ บนคลิปบอร์ดตารางซ้อมของคุณมีสติกเกอร์รูปหัวใจดวงเล็ก ๆ แปะอยู่มุมขวา","bg":"camp"},{"n":"kati","f":"flustered","l":"casual","t":"สติกเกอร์ดวงนั้นหนูแปะเองค่ะ …ครบสามเดือนแล้วนะคะ ที่เราคบกัน"},{"n":"kati","f":"happy","l":"casual","t":"หนูเก็บสติกเกอร์จากทุกเวทีที่ไปชกแปะไว้บนกล่องนวม แต่ดวงนี้ไม่ได้มาจากเวทีไหน หนูซื้อมาเพื่อวันนี้วันเดียว"},{"n":"nar","t":"กะทิเปิดกล่องนวมให้ดู สติกเกอร์เรียงแน่นทั้งฝา ตรงกลางมีที่ว่างเว้นไว้หนึ่งช่อง"},{"n":"kati","f":"flustered","l":"casual","t":"ช่องนี้หนูเว้นไว้ให้สติกเกอร์ของเราค่ะ คุณเป็นคนแปะได้ไหมคะ"},{"choice":[{"t":"แปะตรงกลางพอดี","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"ตรงกลางเลย …ตอนนี้กล่องนวมของหนูครบแล้วค่ะ"}]},{"t":"แปะเบี้ยวนิดหนึ่งให้เธอหัวเราะ","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"เบี้ยว! …ไม่เป็นไรค่ะ หนูจะจำได้ทุกครั้งที่เปิดกล่องว่าใครแปะ"}]}]},{"n":"nar","t":"ตั้งแต่วันนั้น ทุกครั้งที่กะทิเปิดกล่องนวมก่อนชก เธอจะแตะสติกเกอร์ดวงนั้นหนึ่งครั้ง"}],"26":[{"n":"nar","t":"ครบหกเดือน กะทิขอวันหยุดหนึ่งวัน พาคุณนั่งรถไฟไปอุตรดิตถ์ ถึงลานวัดเก่าที่มีเวทีไม้ผุ ๆ ตั้งอยู่","bg":"temple"},{"n":"kati","f":"happy","l":"casual","t":"เวทีนี้แหละค่ะ เวทีที่ปู่ชกครั้งสุดท้าย ปู่เล่าให้ฟังทุกคืนจนหนูจำได้ทุกยก"},{"n":"nar","t":"ชายแก่คนหนึ่งเดินออกมาจากศาลา มองกะทินานแล้วยิ้ม"},{"n":"npc","who":"ลุงคนเฝ้าวัด","t":"หลานชัยใช่ไหม ท่ายืนเหมือนมันเปี๊ยบ …มันชอบพูดถึงหลานสาวคนนี้ทุกครั้งที่มาเยี่ยม"},{"n":"kati","f":"sad","l":"casual","t":"…ปู่มาเยี่ยมที่นี่ด้วยเหรอคะ หนูไม่เคยรู้เลย"},{"n":"npc","who":"ลุงคนเฝ้าวัด","t":"ปีสุดท้ายมันมาบ่อย บอกว่ากลัวหลานสาวต้องอยู่คนเดียว …วันนี้มันคงสบายใจแล้ว"},{"choice":[{"t":"ไหว้ลุงแล้วขอบคุณที่เล่าให้ฟัง","b":2,"then":[{"n":"npc","who":"ลุงคนเฝ้าวัด","t":"ไม่ต้องขอบใจลุง ขอบใจชัยมันเถอะ มันส่งหลานมาถึงมือคนดีแล้ว"}]},{"t":"ชวนกะทิขึ้นเวทีของปู่ด้วยกัน","b":3,"then":[{"n":"nar","t":"กะทิยืนกลางเวทีไม้ที่ลั่นเอี๊ยดทุกก้าว แล้วไหว้ทั้งสี่ทิศเหมือนที่ปู่สอน"},{"n":"kati","f":"happy","l":"casual","t":"ปู่คะ หนูพาเขามาแล้ว …ปู่ไม่ต้องห่วงหนูแล้วนะ"}]}]},{"n":"nar","t":"ขากลับ กะทิหลับบนไหล่คุณตั้งแต่สถานีแรก มือยังกำตั๋วรถไฟไว้แน่น"}],"52":[{"n":"nar","t":"คืนวันครบรอบ กะทิเคาะประตูห้องคุณ ถือห่อผ้าเก่า ๆ มาด้วยสองมือ","bg":"night"},{"n":"kati","f":"flustered","l":"casual","t":"ในนี้คือความลับที่หนูไม่เคยบอกใครค่ะ"},{"n":"nar","t":"ในห่อผ้าเป็นนวมคู่เล็ก ๆ สีแดงซีด หนังลอกเป็นจุด ๆ"},{"n":"kati","f":"sad","l":"casual","t":"นวมคู่แรกที่ปู่ซื้อให้ตอนหนูอายุสิบสอง หนูเก็บไว้ใต้หมอน คุยกับมันทุกคืนตั้งแต่ปู่ไป"},{"n":"kati","f":"flustered","l":"casual","t":"หนูอยากให้คุณเก็บข้างหนึ่ง หนูเก็บอีกข้าง …คืนไหนที่ไม่ได้อยู่ด้วยกัน เราจะได้มีอีกครึ่งหนึ่งอยู่ใกล้ ๆ"},{"n":"kati","f":"happy","l":"casual","t":"หนูสัญญาค่ะ จะอยู่ข้างคุณจนกว่านวมคู่นี้จะขาด …ซึ่งหนังปู่เลือกมาอย่างดี ไม่ขาดง่าย ๆ หรอกนะคะ"},{"choice":[{"t":"รับนวมข้างซ้ายไว้ แล้วสัญญากลับ","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"ข้างซ้าย ข้างหัวใจ …คุณเลือกถูกข้างเลยค่ะ"}]},{"t":"กอดเธอไว้ทั้งห่อผ้า","b":3,"then":[{"n":"nar","t":"กะทิซุกหน้าลงกับไหล่คุณ นวมคู่เล็กถูกกอดไว้ตรงกลางระหว่างสองคน"},{"n":"kati","f":"flustered","l":"casual","t":"…ปีนี้คืนแรกที่หนูไม่ต้องคุยกับนวมคนเดียวค่ะ"}]}]}],"104":[{"n":"nar","t":"วันครบรอบปีนี้ กะทิจัดไหว้ครูเล็ก ๆ หน้าหิ้งปู่ แล้วขอให้คุณนั่งตำแหน่งเดียวกับที่ปู่ชัยเคยนั่งตอนรับเธอขึ้นครู","bg":"temple"},{"n":"kati","f":"flustered","l":"casual","t":"ตามธรรมเนียม คนที่นั่งตรงนี้ต้องเป็นครอบครัวค่ะ ปู่เป็นคนเดียวที่หนูมี …ตอนนี้หนูมีคุณ"},{"n":"nar","t":"เสียงปี่ชวาดังขึ้น กะทิรำไหว้ครูช้า ๆ ทุกท่วงท่าเหมือนที่ปู่สอน แล้วมาคุกเข่ากราบตรงหน้าคุณ"},{"n":"coach","t":"…ชัย ดูหลานมึงสิ"},{"n":"kati","f":"happy","l":"casual","t":"หนูอยากสร้างค่ายนี้ต่อกับคุณค่ะ จนวันที่หนูชกไม่ไหว แล้วก็สอนเด็ก ๆ ต่อ จนวันที่สอนไม่ไหว"},{"n":"kati","f":"flustered","l":"casual","t":"แล้วตอนนั้น… เรามานั่งดูเด็ก ๆ ไหว้ครูด้วยกันตรงนี้นะคะ สองคน"},{"choice":[{"t":"ผูกสายสิญจน์ที่ข้อมือเธอแทนปู่","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…ปู่ผูกให้หนูวันขึ้นครูวันนั้น หนูยังจำน้ำหนักมือปู่ได้ มือคุณก็หนักเท่ากันเลยค่ะ"}]},{"t":"รับปากว่าจะนั่งตรงนี้ทุกปี","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"ทุกปีนะคะ …ปีไหนไม่มา หนูจะไหว้ครูไม่ลง"}]}]},{"n":"nar","t":"ปีนั้นรูปไหว้ครูที่ติดผนังค่ายมีคนนั่งตรงตำแหน่งของปู่เป็นครั้งแรกในรอบหลายปี"}]},"mali":{"13":[{"n":"nar","t":"คืนวันเสาร์ หน้าค่ายมีโต๊ะพับตัวเล็กตั้งอยู่ ป้ายกระดาษเขียนด้วยปากกาเมจิกว่า 'ขนมครกแชมป์ · เปิดคืนเดียว'","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"ร้านในฝันของมะลิค่ะ~ วันนี้ครบสามเดือนของเรา มะลิเลยเปิดร้านให้คุณเป็นลูกค้าคนแรก"},{"n":"nar","t":"ในเมนูมีขนมครกห้าแบบ แบบสุดท้ายตั้งชื่อตามคุณ"},{"n":"mali","f":"flustered","l":"casual","t":"แบบนี้ไส้ข้าวโพดกับเผือก เพราะคุณชอบสองอย่างนี้ …มะลิจดไว้ตั้งแต่เดตแรกเลยนะ"},{"choice":[{"t":"สั่งทุกแบบอย่างละถาด","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ลูกค้ารายใหญ่! มะลิรวยแล้ว …ไม่คิดตังค์นะคะ คิดเป็นกอดแทน"}]},{"t":"ขอเป็นลูกจ้างคนแรกของร้าน","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…รับค่ะ! ตำแหน่งคนกลับขนมครก เงินเดือนเป็นขนมครกทุกวัน~"}]}]},{"n":"nar","t":"ร้านปิดตอนสี่ทุ่ม ขนมครกหมดเกลี้ยง ครูแดงซื้อไปสองถาด แล้วบอกว่าไม่ได้ชอบ"}],"26":[{"n":"nar","t":"ครบหกเดือน มะลิพาคุณนั่งรถทัวร์ทั้งคืนไปไชยา บ้านไม้สองชั้นริมทะเลมีเด็กสามคนวิ่งออกมารับตั้งแต่ปากซอย","bg":"sea"},{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"พี่มะลิกลับมาแล้ว! พาแฟนมาจริง ๆ ด้วย!"},{"n":"nar","t":"แม่ของมะลิยืนรออยู่หน้าบ้าน ผ้ากันเปื้อนยังไม่ได้ถอด ข้างหลังบนผนังมีรูปผู้ชายในชุดมวยงานวัดใส่กรอบไว้"},{"n":"npc","who":"แม่ของมะลิ","t":"มาถึงแล้วก็กินข้าวก่อน ที่บ้านนี้คนมาไกลต้องได้กินก่อนพูด"},{"n":"mali","f":"flustered","l":"casual","t":"แม่ทำแกงไตปลาหม้อใหญ่สุดเลยค่ะ …แปลว่าแม่ชอบคุณตั้งแต่ยังไม่เห็นหน้า"},{"n":"nar","t":"กลางดึก ทุกคนหลับหมดแล้ว มะลิพาคุณไปนั่งหน้ารูปพ่อ จุดธูปหนึ่งดอก"},{"n":"mali","f":"sad","l":"casual","t":"พ่อคะ นี่คนที่หนูเล่าให้ฟังทุกปีตอนลอยกระทง …มาถึงบ้านแล้วนะคะ"},{"choice":[{"t":"ไหว้พ่อของเธอแล้วแนะนำตัว","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…พ่อต้องชอบคุณแน่ ๆ ค่ะ พ่อชอบคนที่ไหว้สวยเหมือนนักมวย"}]},{"t":"จับมือเธอไว้เงียบ ๆ","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"บ้านนี้เงียบตอนกลางคืนค่ะ …แต่คืนนี้มะลิไม่กลัวความเงียบเลย"}]}]},{"n":"nar","t":"เช้าวันกลับ แม่ของมะลิยัดห่อกะปิกับปลาเค็มใส่กระเป๋าคุณจนปิดไม่ลง"}],"52":[{"n":"nar","t":"วันครบรอบ มะลิชวนคุณไปนั่งริมหาดตอนรุ่งสาง มือกำประเจียดผ้าเก่า ๆ สีแดงไว้แน่น","bg":"sea"},{"n":"mali","f":"sad","l":"casual","t":"ประเจียดของพ่อค่ะ พ่อผูกให้หนูวันที่หนูขึ้นชกครั้งแรก พ่อบอกว่าคนผูกต้องเป็นคนที่จะอยู่ข้างเวทีเสมอ"},{"n":"mali","f":"sad","l":"casual","t":"ตั้งแต่พ่อไป มะลิชนะทุกครั้งก็แอบไปร้องไห้หลังห้องน้ำค่ะ เพราะอยากให้พ่อเห็น …ไม่เคยบอกใครเลย"},{"n":"mali","f":"flustered","l":"casual","t":"จากนี้มะลิอยากให้คุณเป็นคนผูกประเจียดให้ค่ะ แล้วถ้ามะลิชนะ มะลิจะร้องต่อหน้าคุณ ไม่ต้องแอบแล้ว"},{"choice":[{"t":"ผูกประเจียดที่แขนเธอ แล้วสัญญาว่าจะอยู่ข้างเวทีเสมอ","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"…ผูกแน่นเหมือนพ่อเลยค่ะ …ดูสิ มะลิร้องแล้ว ยังไม่ทันชนะเลย"}]},{"t":"บอกว่าไม่ต้องรอชนะ ร้องเมื่อไหร่ก็ได้","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"งั้นมะลิร้องตอนนี้เลยนะคะ ร้องเพราะดีใจ"}]}]},{"n":"nar","t":"พระอาทิตย์ขึ้นจากทะเล มะลิพิงไหล่คุณ ร้องไห้กับยิ้มไปพร้อมกันจนแสงส่องเต็มหาด"}],"104":[{"n":"nar","t":"วันครบรอบปีนี้ มะลิพาคุณไปตลาดในอำเภอ หยุดหน้าห้องแถวว่างห้องหนึ่ง ประตูเหล็กยังขึ้นสนิม","bg":"market"},{"n":"mali","f":"happy","l":"casual","t":"มะลิแอบเก็บเงินค่าตัวส่วนหนึ่งมาตั้งแต่เราคบกันค่ะ วันนี้วางมัดจำแล้ว~ ร้านขนมครกแชมป์ของจริง!"},{"n":"mali","f":"flustered","l":"casual","t":"ยังไม่เปิดนะคะ เปิดตอนมะลิแขวนนวม …แต่ป้ายมะลิสั่งทำแล้ว"},{"n":"nar","t":"มะลิแกะกระดาษห่อป้ายไม้ออก ใต้ชื่อร้านมีชื่อเจ้าของสองชื่อ ชื่อหนึ่งเป็นของคุณ"},{"n":"mali","f":"flustered","l":"casual","t":"…หุ้นส่วนห้าสิบห้าสิบค่ะ ไม่ต้องลงเงิน ลงแรงล้างกระทะขนมครกก็พอ"},{"choice":[{"t":"รับเป็นหุ้นส่วนทันที","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"เซ็นสัญญาด้วยการกอดนะคะ~ มะลิเป็นคนเขียนสัญญาเอง ข้อเดียว 'ห้ามทิ้งกัน'"}]},{"t":"ถามว่าแล้วแม่รู้หรือยัง","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"แม่รู้ก่อนคุณอีกค่ะ! แม่บอกว่าถ้าคุณไม่รับ แม่จะนั่งรถทัวร์มาเอง"}]}]},{"n":"nar","t":"ป้ายไม้แผ่นนั้นแขวนอยู่ในห้องพักมะลิ รอวันที่ห้องแถวในตลาดจะเปิดไฟ"}]},"rin":{"13":[{"n":"nar","t":"รินนัดคุณเข้าห้องวิเคราะห์ ปิดไฟ เปิดโปรเจกเตอร์ สไลด์แรกเขียนว่า 'รายงานไตรมาสที่ 1 ความสัมพันธ์ของเรา'","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"ครบสามเดือนค่ะ ฉันเตรียมรายงานไว้สิบเจ็ดสไลด์ ใช้เวลาไม่เกินสิบห้านาที"},{"n":"nar","t":"กราฟเส้นพุ่งขึ้นทุกสไลด์ มีหัวข้อ 'จำนวนครั้งที่ยิ้มโดยไม่มีเหตุผล' 'ชั่วโมงนอนที่หายไปเพราะคิดถึง' และ 'อัตราการเต้นของหัวใจตอนจับมือ'"},{"n":"rin","f":"flustered","l":"casual","t":"สไลด์สุดท้ายค่ะ ข้อเสนอแนะ …ต่อสัญญาไตรมาสที่สอง"},{"choice":[{"t":"อนุมัติต่อสัญญา ไม่มีกำหนดสิ้นสุด","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ไม่มีกำหนดสิ้นสุด… ฉันต้องแก้แกนนอนของกราฟใหม่หมดเลยค่ะ ยาวไม่พอ"}]},{"t":"ขอดูสไลด์อัตราการเต้นของหัวใจอีกรอบ","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…ไม่ได้ค่ะ สไลด์นั้นเป็นความลับระดับสูง ฉันใส่มาโดยไม่ได้ตั้งใจ"}]}]},{"n":"nar","t":"ไฟล์รายงานถูกบันทึกในโฟลเดอร์ใหม่ ชื่อว่า 'ไตรมาสต่อไปเรื่อย ๆ'"}],"26":[{"n":"nar","t":"ครบหกเดือน รินพาคุณนั่งรถไฟลงกรุงเทพฯ ถึงเวทีมวยเล็ก ๆ ในซอยแคบ ไฟนีออนกะพริบ","bg":"local"},{"n":"rin","f":"sad","l":"casual","t":"เวทีนี้ค่ะ ไฟต์แรกของฉัน อายุสิบเก้า พ่อแม่นั่งแถวหน้า ฉันโดนน็อกตอนนาทีที่สองของยกสอง"},{"n":"rin","f":"sad","l":"casual","t":"ตั้งแต่นั้นฉันไม่กล้ามองเวทีนี้อีกเลย ทุกครั้งที่กลับกรุงเทพฯ ฉันนั่งแท็กซี่อ้อมซอยนี้"},{"n":"npc","who":"ครูมวยคนเก่าของริน","t":"…รินใช่ไหม หนูโตขึ้นเยอะเลย ครูดูไฟต์หนูทางมือถือทุกไฟต์นะ"},{"n":"rin","f":"surprised","l":"casual","t":"ครู… ครูดูด้วยเหรอคะ"},{"n":"npc","who":"ครูมวยคนเก่าของริน","t":"วันนั้นครูโทษตัวเองมาตลอด ที่ส่งหนูขึ้นเร็วไป …ขึ้นมาบนเวทีหน่อยสิ ให้ครูดูหนูยืนตรงนี้อีกที"},{"choice":[{"t":"ขึ้นเวทีไปยืนข้างเธอ","b":3,"then":[{"n":"nar","t":"รินยืนกลางเวทีที่เคยล้ม ขาสั่นนิดหนึ่ง แล้วนิ่ง"},{"n":"rin","f":"happy","l":"casual","t":"…ตรงนี้เล็กกว่าที่ฉันจำได้เยอะเลยค่ะ"}]},{"t":"รอข้างล่าง ให้เธอขึ้นไปเอง","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ฉันขึ้นมาได้เพราะรู้ว่าคุณยืนอยู่ตรงนั้นค่ะ …ช่วยอย่าขยับไปไหนนะ"}]}]},{"n":"nar","t":"คืนนั้นรินนั่งแท็กซี่ผ่านซอยนั้นตรง ๆ เป็นครั้งแรก"}],"52":[{"n":"nar","t":"วันครบรอบ รินวางสมุดปกดำเล่มหนาไว้ตรงหน้าคุณ เล่มเดียวกับที่เธอถือไว้ตลอดตั้งแต่วันแรกที่มาค่าย","bg":"cafe"},{"n":"rin","f":"flustered","l":"casual","t":"ในนี้มีทุกอย่างที่ฉันคำนวณไว้ค่ะ ทุกไฟต์ ทุกความเสี่ยง ทุกทางที่ฉันจะไม่ต้องล้มอีก"},{"n":"rin","f":"happy","l":"casual","t":"ฉันอยากให้คุณเก็บไว้ค่ะ เพราะตั้งแต่มีคุณ ฉันไม่ต้องคำนวณทุกอย่างคนเดียวแล้ว"},{"n":"nar","t":"หน้าสุดท้ายของสมุด หัวข้อเดิม 'แผนสามปี ค่ายศิริชัย' ถูกขีดฆ่า เขียนใหม่ว่า 'แผนตลอดชีวิต' ข้างใต้ว่างเปล่า"},{"n":"rin","f":"flustered","l":"casual","t":"หน้านั้นยังไม่มีตัวเลขค่ะ …ฉันอยากเขียนกับคุณ ทีละบรรทัด ไม่ต้องรู้ผลล่วงหน้า"},{"choice":[{"t":"เขียนบรรทัดแรกลงไปด้วยกัน","b":3,"then":[{"n":"nar","t":"บรรทัดแรกเขียนว่า 'ไม่มีเรื่องที่ต้องคำนวณ' ลายมือสองคนปนกัน"},{"n":"rin","f":"happy","l":"casual","t":"…เป็นบรรทัดที่ไม่มีหลักฐานรองรับเลยค่ะ แต่ฉันเชื่อมันที่สุด"}]},{"t":"คืนสมุดให้เธอ บอกว่าเก็บไว้ด้วยกันดีกว่า","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…ตัวเลือกนี้ไม่อยู่ในแบบจำลองที่ฉันทำไว้เลยค่ะ ทำไมดีกว่าทุกแบบที่ฉันคิด"}]}]}],"104":[{"n":"nar","t":"วันครบรอบปีนี้ รินพาคุณไปกรุงเทพฯ คืนวันอาทิตย์ บ้านทาวน์เฮาส์หลังเล็ก โต๊ะกินข้าวมีจานเรียงไว้สี่ใบ","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"พ่อกับแม่อยากเจอคุณค่ะ …ตั้งแต่ไฟต์นั้น นี่เป็นครั้งแรกที่ฉันพาใครกลับบ้าน"},{"n":"npc","who":"พ่อของริน","t":"วันที่รินล้มบนเวที ผมนั่งแถวหน้า ผมไม่ได้ช่วยอะไรเลย ได้แต่นั่งดู"},{"n":"npc","who":"พ่อของริน","t":"หลังจากนั้นลูกสาวผมก็ไม่ยอมให้ใครช่วยอีก …จนเจอคุณ"},{"n":"rin","f":"sad","l":"casual","t":"พ่อคะ…"},{"n":"npc","who":"แม่ของริน","t":"รินโทรมาเล่าเรื่องคุณทุกอาทิตย์ ยาวกว่าเล่าเรื่องมวยอีก แม่จดไว้หมดแล้ว เหมือนลูกเลย"},{"choice":[{"t":"บอกพ่อแม่ของเธอว่าจะอยู่ข้างรินทุกไฟต์","b":3,"then":[{"n":"npc","who":"พ่อของริน","t":"…ขอบคุณ ผมรอฟังประโยคนี้มาห้าปีแล้ว"},{"n":"rin","f":"sad","l":"casual","t":"…ฉันไม่ได้คำนวณไว้เลยว่าคืนนี้จะร้องไห้ค่ะ"}]},{"t":"ชมกับข้าวของแม่จนหมดจาน","b":2,"then":[{"n":"npc","who":"แม่ของริน","t":"กินเก่งแบบนี้ แม่ชอบ ทีหลังกลับมาบ่อย ๆ นะลูก"},{"n":"rin","f":"happy","l":"casual","t":"แม่เรียกคุณว่าลูกแล้วค่ะ …แปลว่าผ่าน"}]}]},{"n":"nar","t":"ขากลับ รินเปิดสมุดปกดำ เขียนบรรทัดถัดไป 'กลับบ้านด้วยกัน'"}]},"ploy":{"13":[{"n":"nar","t":"เช้าวันจันทร์ ปฏิทินในห้องพลอยมีวงกลมสีแดงวงหนึ่ง ข้างใต้เขียนเลข '13'","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"สิบสามสัปดาห์ ครบสามเดือนพอดี พี่นับทุกสัปดาห์ ไม่เคยพลาด"},{"n":"nar","t":"พลอยยื่นผ้าพันมือคู่ใหม่ให้ เนื้อผ้านุ่มกว่าทุกคู่ที่เธอเคยเย็บ"},{"n":"ploy","f":"flustered","l":"casual","t":"ต่อจากนี้ ทุกสิบสามสัปดาห์ พี่จะเย็บคู่ใหม่ให้หนึ่งคู่ …อยากรู้ว่าจะเย็บได้กี่คู่"},{"choice":[{"t":"บอกว่าอยากได้จนตู้ล้น","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ตู้ล้นก็ซื้อตู้ใหม่ พี่ไม่หยุดเย็บหรอก"}]},{"t":"ขอเย็บคู่หนึ่งให้เธอบ้าง","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"คุณเย็บไม่เป็น …พี่สอน แต่ห้ามแทงนิ้วตัวเองนะ"}]}]},{"n":"nar","t":"ผ้าพันมือคู่นั้นถูกพับเก็บอย่างดี มีกระดาษแผ่นเล็กติดไว้เขียนว่า 'คู่ที่ 1'"}],"26":[{"n":"nar","t":"ครบหกเดือน พลอยพาคุณขึ้นรถไปโคราช ถึงสนามโรงเรียนประจำอำเภอ พ่อของเธอยืนรออยู่กลางลู่วิ่ง ถือนาฬิกาจับเวลา","bg":"farm"},{"n":"npc","who":"พ่อของพลอย","t":"มาตรงเวลา ดี วิ่งสี่ร้อยเมตรให้ดูหนึ่งรอบ ผมอยากรู้ว่าคนที่ลูกสาวผมเลือก ใจถึงแค่ไหน"},{"n":"ploy","f":"flustered","l":"casual","t":"พ่อ… พ่อไม่ได้ให้ใครวิ่งทดสอบมาตั้งแต่พี่อายุสิบขวบแล้วนะ"},{"n":"nar","t":"คุณวิ่งจนหอบ พ่อของพลอยหยุดนาฬิกา มองตัวเลขนาน แล้วพยักหน้าครั้งเดียว"},{"n":"npc","who":"พ่อของพลอย","t":"ช้า แต่ไม่หยุด เหมือนพลอยตอนสิบขวบ …ผมชอบ"},{"n":"nar","t":"คืนนั้นที่บ้าน พลอยหยิบซองจดหมายเก่าสีเหลืองออกมาวางให้พ่อดู จดหมายจากปู่ชัยตอนเธออายุสิบห้า"},{"n":"ploy","f":"sad","l":"casual","t":"พ่อจำจดหมายฉบับนี้ได้ไหม วันนั้นพี่ไม่ไป เพราะกลัวค่ายเล็ก กลัวแพ้"},{"n":"npc","who":"พ่อของพลอย","t":"จำได้ พ่อเสียดายมาสิบปี …แต่วันนี้ไม่เสียดายแล้ว ลูกไปถึงที่ที่ควรไปจนได้"},{"choice":[{"t":"บอกพ่อของเธอว่าจะดูแลพลอยให้ดี","b":3,"then":[{"n":"npc","who":"พ่อของพลอย","t":"ไม่ต้องดูแลมาก มันดูแลตัวเองเก่ง …แค่อย่าผิดนัดมันก็พอ"}]},{"t":"ถามพ่อของเธอว่าพลอยตอนเด็กเป็นยังไง","b":2,"then":[{"n":"npc","who":"พ่อของพลอย","t":"ร้องไห้ทุกครั้งที่ผมจับเวลาแล้วช้ากว่าเมื่อวาน แต่ไม่เคยหยุดวิ่ง"},{"n":"ploy","f":"flustered","l":"casual","t":"พ่อ! เล่าเรื่องนั้นทำไม!"}]}]}],"52":[{"n":"nar","t":"เช้าวันครบรอบ ตีห้าครึ่ง ลานวัดยังมืด พลอยนั่งรอบนม้าหินตัวเดิม ในมือคือจดหมายสีเหลืองฉบับเดิม","bg":"temple"},{"n":"ploy","f":"happy","l":"casual","t":"วันนี้พี่อยากอ่านจดหมายปู่ชัยให้คุณฟังทั้งฉบับ ครั้งแรกที่อ่านออกเสียง"},{"n":"ploy","f":"sad","l":"casual","t":"'ค่ายเราไม่ใหญ่ ไม่มีแอร์ ไม่มีเงินจ้างครูดัง แต่ถ้าหนูมา ปู่สัญญาว่าหนูจะไม่ต้องชกคนเดียว'"},{"n":"ploy","f":"flustered","l":"casual","t":"ตอนนั้นพี่ไม่มา สิบปีผ่านไป พี่ถึงได้เข้าใจว่าปู่หมายถึงอะไร …คนที่ทำให้ปู่ไม่ผิดสัญญาคือคุณ"},{"n":"ploy","f":"happy","l":"casual","t":"พี่จะไม่ไปไหนแล้ว ทั้งค่ายนี้ ทั้งคุณ …พี่สัญญา และพี่ไม่เคยผิดนัด"},{"choice":[{"t":"สัญญากลับว่าจะไม่ให้เธอชกคนเดียวอีก","b":3,"then":[{"n":"ploy","f":"sad","l":"casual","t":"…ประโยคเดียวกับปู่ชัยเลย พี่รอฟังมันมาสิบปี"}]},{"t":"ขอเก็บจดหมายไว้ในกรอบที่หิ้งปู่","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ดี ให้ปู่ได้อ่านว่าพี่มาแล้ว ถึงจะช้าไปสิบปีก็ตาม"}]}]},{"n":"nar","t":"แสงแรกส่องลานวัด พลอยพับจดหมายเก็บ แล้วจับมือคุณเดินกลับค่ายช้า ๆ ตรงเวลาเหมือนทุกเช้า"}],"104":[{"n":"nar","t":"ปีนี้พลอยสอบใบประกาศครูมวยผ่านแล้ว เช้าวันครบรอบเธอเปิดคลาสเด็กครั้งแรกในค่าย เด็กสิบสองคนยืนเข้าแถวตรงเป๊ะ","bg":"gym"},{"n":"ploy","f":"happy","l":"casual","t":"ทุกคนพันมือให้แน่น แต่ไม่ต้องแน่นจนมือชา ชกเพราะอยากชก ไม่ใช่เพราะห้ามแพ้ จำไว้"},{"n":"nar","t":"เด็กทุกคนใส่ผ้าพันมือที่พลอยเย็บเอง ปลายผ้าปักชื่อแต่ละคนด้วยด้ายสีม่วง"},{"n":"ploy","f":"flustered","l":"casual","t":"คลาสนี้ชื่อ 'ห้องเรียนของเรา' …พี่ใส่ชื่อคุณเป็นครูร่วมไว้แล้ว ไม่ได้ถาม ขอโทษ"},{"n":"ploy","f":"happy","l":"casual","t":"พี่อยากสอนเด็ก ๆ กับคุณจนแก่ จนเด็กรุ่นนี้มีลูกมาเรียนต่อ …แผนยาวไปไหม"},{"choice":[{"t":"ไม่ยาวเลย เอาตามนั้น","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ดี งั้นพรุ่งนี้ตีห้า ครูร่วมห้ามสาย"}]},{"t":"ขอผ้าพันมือคู่ต่อไปวันนี้เลย","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…คุณนับด้วยเหรอ พี่นึกว่าพี่นับอยู่คนเดียว"}]}]},{"n":"nar","t":"หลังคลาส เด็กคนหนึ่งถามว่าครูพลอยกับผู้จัดการเป็นอะไรกัน พลอยตอบเรียบ ๆ ว่า 'คู่ซ้อมตลอดชีวิต'"}]},"fah":{"13":[{"n":"nar","t":"สติกเกอร์แมวโกรธสิบสามอันส่งมาติดกันตอนตีหนึ่ง ตามด้วยข้อความ 'ไม่ได้นับนะ!'","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"สิบสามอัน สิบสามสัปดาห์ บังเอิญเฉย ๆ! ใครจะไปนับ!"},{"n":"nar","t":"เช้าวันต่อมา ฟ้าวางกล่องกระดาษไว้หน้าห้องคุณ ข้างในมีพวงกุญแจเสือตัวเล็กที่เธอปั้นเอง"},{"n":"fah","f":"flustered","l":"casual","t":"ปั้นเบี้ยวไปหน่อย ตาข้างนึงใหญ่กว่า …ห้ามทิ้ง! ถ้าทิ้งฟ้าจะรู้!"},{"choice":[{"t":"ห้อยไว้กับกุญแจค่ายทันที","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"ห้อยจริงด้วย! ทั้งค่ายจะเห็นนะ! …ก็ดี!"}]},{"t":"ถามว่าแล้วฟ้ามีอีกตัวไหม","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"มี! ตัวนี้ตาเท่ากัน ของฟ้าสวยกว่า! …ไม่ได้ทำคู่กันนะ บังเอิญ!"}]}]},{"n":"nar","t":"สัปดาห์นั้นมีคนเห็นพวงกุญแจเสือตาเท่ากันห้อยอยู่ที่กุญแจมอเตอร์ไซค์ของยาย"}],"26":[{"n":"nar","t":"ครบหกเดือน ฟ้าจอดมอเตอร์ไซค์ของยายที่ลานว่างหลังค่าย แล้วโยนกุญแจให้คุณ","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"วันนี้นายขี่! ฟ้าจะสอน! ห้ามล้ม! ถ้ารถยายเป็นรอยนายตาย!"},{"n":"fah","f":"flustered","l":"casual","t":"…ฟ้าไม่เคยซ้อนท้ายใครเลยนะ ตั้งแต่ยายขี่ไม่ไหว ฟ้าเป็นคนขี่มาตลอด"},{"n":"nar","t":"หลังล้มไปหนึ่งรอบและเกือบชนกระถางต้นไม้สองรอบ คุณก็ขี่ได้ ฟ้าซ้อนท้าย กอดเอวคุณแน่นจนหายใจไม่ค่อยออก"},{"n":"fah","f":"happy","l":"casual","t":"ซ้อนท้ายมันดีแบบนี้นี่เอง ไม่ต้องมองทาง ไม่ต้องกลัวอะไรเลย"},{"choice":[{"t":"ขี่พาเธอเลียบแม่น้ำปิงจนถึงบ้านยาย","b":3,"then":[{"n":"npc","who":"ยายของฟ้า","t":"ฟ้าซ้อนท้ายใครเป็นครั้งแรก ยายรอดูวันนี้มาสิบห้าปีแล้ว"},{"n":"fah","f":"flustered","l":"casual","t":"ยาย! อย่าพูดแบบนั้นต่อหน้า!"}]},{"t":"จอดแวะร้านไส้กรอกร้านเดตแรก","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"จำได้ด้วย! …วันนี้นายเลี้ยง เพราะนายขี่ ประเพณีใหม่!"}]}]}],"52":[{"n":"nar","t":"วันครบรอบ ฟ้าพาคุณไปบ้านยาย บนแคร่มีสมุดสเก็ตช์เปิดวางอยู่ ยายนั่งรอพร้อมรอยยิ้ม","bg":"river"},{"n":"npc","who":"ยายของฟ้า","t":"ฟ้ามันวาดลายเสือมาทั้งปี บอกยายว่าจะให้ใครคนหนึ่ง ยายเลยอยากเห็นหน้าคนที่ได้"},{"n":"nar","t":"ในสมุดเป็นลายเสือตัวเดียวกับรอยสักที่แขนฟ้า แต่ข้าง ๆ มีเสืออีกตัววาดเพิ่ม หันหน้ามาทางเดียวกัน"},{"n":"fah","f":"flustered","l":"casual","t":"ยายบอกว่าเสือแปลว่าปกป้อง ฟ้าเลยวาดตัวที่สอง เพราะตอนนี้มีคนที่ฟ้าอยากปกป้อง และมีคนปกป้องฟ้าด้วย"},{"n":"fah","f":"flustered","l":"casual","t":"ฟ้ากลัวถูกทิ้งมาทั้งชีวิต …แต่ฟ้าจะไม่หนี ฟ้าสัญญา นายก็ห้ามทิ้งฟ้านะ สัญญามา!"},{"choice":[{"t":"สัญญาด้วยการเกี่ยวก้อยต่อหน้ายาย","b":3,"then":[{"n":"npc","who":"ยายของฟ้า","t":"ยายเป็นพยาน ถ้าใครผิดสัญญา ยายจะลุกจากแคร่มาตีเอง"},{"n":"fah","f":"happy","l":"casual","t":"ยายลุกได้จริงนะ ระวังไว้!"}]},{"t":"ยื่นแขนให้เธอวาดเสือตัวที่สองลงบนแขนคุณด้วยปากกา","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…จะให้ฟ้าวาดบนแขนนายเหรอ! …ก็ได้! ห้ามล้างออกจนกว่ามันจะจางเองนะ!"}]}]}],"104":[{"n":"nar","t":"สัปดาห์ครบรอบปีนี้ จดหมายฉบับหนึ่งส่งมาที่บ้านยาย แสตมป์ต่างประเทศ ลายมือที่ฟ้าจำได้ทันที","bg":"night"},{"n":"fah","f":"sad","l":"casual","t":"…จากแม่ เขาบอกว่าเห็นข่าวฟ้าชกในเน็ต ดูทุกไฟต์เลย"},{"n":"fah","f":"sad","l":"casual","t":"ตอนเด็กฟ้ารอเขาทุกวัน นั่งรอที่ท่าน้ำทุกเย็น ลอยกระทงเผื่อเขาทุกปี"},{"n":"nar","t":"ฟ้าวางจดหมายลงบนโต๊ะ มือสั่น แต่ไม่ร้องไห้"},{"n":"fah","f":"flustered","l":"casual","t":"ฟ้าจะเขียนตอบ …ว่าฟ้าไม่ได้รอแล้ว ไม่ใช่เพราะโกรธ แต่เพราะฟ้ามีบ้านแล้ว มียาย มีค่าย มีนาย"},{"choice":[{"t":"นั่งข้างเธอตอนเขียนจดหมายจนจบ","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"…ช่วยเขียนบรรทัดสุดท้ายให้หน่อย ฟ้าเขียนไม่ลง 'ถ้าอยากเจอ มาดูฟ้าชกที่ค่ายศิริชัย'"}]},{"t":"บอกว่าจะเป็นอะไรก็ตาม จะอยู่ข้างเธอ","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"รู้แล้ว! ไม่ต้องบอกก็รู้! …บอกอีกทีได้ไหม"}]}]},{"n":"nar","t":"คืนนั้นฟ้าไม่ได้กลัวฟ้าร้องที่ดังทั้งคืน เธอหลับไปทั้งที่ยังจับมือคุณไว้"}]}};
const HAREM_ANNIV={"open":"วันครบรอบของทีมผู้จัดการ ทุกคนแต่งตัวเต็มยศมายืนเรียงหน้าป้ายค่าย ครูแดงถูกจับมาเป็นช่างภาพ","say":{"kati":"รูปครอบครัวรูปแรกของค่ายค่ะ …หนูไม่เคยมีรูปครอบครัวเลย นอกจากรูปกับปู่","mali":"มะลิจะส่งให้แม่ใส่กรอบไว้ที่บ้านไชยาค่ะ~ แม่ต้องถามแน่ว่าทำไมคนเยอะจัง","rin":"ฉันจัดตำแหน่งยืนให้ทุกคนแล้วค่ะ ตามความสูงและแสง …ผู้จัดการต้องอยู่ตรงกลาง ไม่มีทางเลือกอื่น","ploy":"ครบรอบแล้วเหรอ เร็วจัง …ยังไม่มีใครผิดนัดกันเลยสักครั้ง ดีมาก","fah":"ฟ้าขอยืนข้างผู้จัดการ! …ทุกคนก็ขอเหมือนกันเหรอ! งั้นเบียดเข้าไป!"},"react":{"kati":"ปีหน้าเราถ่ายตรงนี้อีกนะคะ ถ่ายทุกปีจนผนังค่ายเต็ม","mali":"ยิ้มกว้าง ๆ นะทุกคน ใครหลับตามะลิจะแก้รูปให้ลืมตาเอง","rin":"ฉันตั้งกล้องถ่ายต่อเนื่องไว้สามสิบรูปค่ะ ยังไงต้องมีสักรูปที่ทุกคนลืมตา","ploy":"ยืนนิ่ง ๆ อย่าขยับ …ใครจั๊กจี้ผู้จัดการ หยุดก่อน","fah":"ฟ้าไม่ได้ร้องไห้! แดดเข้าตา! ถ่ายใหม่!"},"ask":{"q":"ครูแดงตะโกนนับหนึ่ง สอง… ทุกคนหันมามองคุณพร้อมกัน","o":[{"t":"ยิ้มให้กล้องตามปกติ","r":"รูปที่ได้ไม่มีใครมองกล้องเลยสักคน ทุกคนมองคุณ ครูแดงบอกว่าเป็นรูปที่ดีที่สุดที่เคยถ่าย"},{"t":"กางแขนกอดทุกคนเท่าที่แขนจะถึง","r":"ทั้งกลุ่มเสียหลักล้มกองกันกลางลาน รูปที่ได้เบลอทั้งรูป แต่ทุกคนขอไปใส่กรอบ"}]},"close":"รูปใบนั้นถูกแขวนไว้กลางผนังค่าย ข้างรูปปู่ชัย ใต้กรอบเขียนว่า 'ทีมผู้จัดการ'"};
const HAREM_FULL={"open":"คืนที่ทั้งห้าคนเป็นคนรักของคุณครบ ร้านหมูกระทะหน้าตลาดต้องต่อโต๊ะสามตัวเป็นครั้งแรก","say":{"kati":"ครบห้าคนแล้วค่ะ! …หนูนับเองนะ ไม่ได้ให้รินนับ","mali":"มะลิสั่งหมูมาสิบจานค่า~ ห้าคนต้องกินห้าเท่า บวกผู้จัดการอีกห้าเท่า","rin":"ฉันคำนวณแล้วค่ะ ทีมนี้มีโอกาสทะเลาะกันลดลงเหลือเกือบศูนย์ เพราะไม่มีใครเหลือให้หึงแล้ว","ploy":"พี่เป็นพี่คนโต ต่อจากนี้ใครมีเรื่องอะไรมาบอกพี่ก่อน …รวมถึงผู้จัดการด้วย","fah":"ฟ้ามาทีหลังก็ไม่ได้แปลว่าน้อยกว่านะ! …ใช่ไหม! ทุกคนตอบสิ!"},"react":{"kati":"ต่อไปนี้ไม่มีใครต้องนั่งกินข้าวคนเดียวในค่ายอีกแล้วนะคะ","mali":"ฟ้าไม่น้อยกว่าใครเลยค่า มะลิยกหมูชิ้นที่ใหญ่ที่สุดให้ฟ้าเป็นการต้อนรับ","rin":"ฟ้ามาถึงคนที่ห้า ทำให้ทีมสมบูรณ์ทางสถิติค่ะ …และทางใจด้วย","ploy":"ฟ้า มานั่งข้างพี่ …ไม่ใช่ปลอบ แค่ที่ตรงนี้ว่าง","fah":"…ทุกคนใจดีแบบนี้ ฟ้าจะร้องแล้วนะ! อย่ามอง!"},"ask":{"q":"ทุกคนยกแก้วน้ำแดงขึ้นพร้อมกัน แล้วหันมารอให้คุณพูดอะไรสักอย่าง","o":[{"t":"ชนแก้วให้ทีมที่ครบที่สุดในโลก","r":"เสียงแก้วหกใบชนกันดังจนทั้งร้านปรบมือ เจ้าของร้านแถมหมูให้อีกสองจาน"},{"t":"ขอบคุณทุกคนที่เลือกอยู่ด้วยกัน","r":"ไม่มีใครพูดอะไร แต่มีห้ามือวางซ้อนกันบนหลังมือคุณกลางโต๊ะ"}]},"close":"คืนนั้นทุกคนเดินกลับค่ายเรียงหน้ากระดาน คุณอยู่ตรงกลาง เหมือนในรูปทุกรูปของทีม"};
const MONO_FINALE={"kati":[{"n":"nar","t":"หลังถ่ายรูปประจำปี ทุกคนแยกย้ายกันไปหมดแล้ว กะทิยังยืนอยู่หน้าป้ายค่ายศิริชัย ป้ายเดียวกับที่ปู่ทาสีเองเมื่อสี่สิบปีก่อน"},{"n":"kati","f":"happy","l":"casual","t":"วันแรกที่คุณมาถึง หนูยืนตรงนี้คนเดียว ถือนวมเก่าคู่เดียว คิดว่าพรุ่งนี้ค่ายคงต้องปิด"},{"n":"kati","f":"flustered","l":"casual","t":"แล้วคุณก็มา …คุณไม่ได้แค่ช่วยค่ายของปู่ไว้นะคะ คุณช่วยหนูไว้ด้วย"},{"n":"nar","t":"กะทิหยิบนวมเก่าข้างขวาออกมาจากกระเป๋า ส่วนข้างซ้ายอยู่ที่คุณมาตลอด"},{"n":"kati","f":"happy","l":"casual","t":"ปู่บอกว่านวมคู่หนึ่งต้องอยู่ด้วยกันถึงจะชกได้ …หนูอยากให้นวมคู่นี้ได้ชกด้วยกันไปนาน ๆ ค่ะ"},{"choice":[{"t":"สัญญาว่าจะอยู่ข้างเวทีเธอทุกไฟต์ จนวันที่เธอแขวนนวม","b":5,"then":[{"n":"kati","f":"sad","l":"casual","t":"…หนูไม่ได้ร้องนะคะ ปู่ห้ามนักมวยร้องไห้หน้าป้ายค่าย …แต่วันนี้ปู่คงยกเว้นให้"},{"n":"kati","f":"flustered","l":"casual","t":"แล้วหลังจากแขวนนวมก็อยู่ต่อนะคะ หนูยังไม่ได้บอกเลยว่าให้ไปไหน"}]},{"t":"ประกบนวมสองข้างเข้าด้วยกัน แล้วสัญญาว่าจะไม่แยกกัน","b":5,"then":[{"n":"kati","f":"happy","l":"casual","t":"นวมคู่นี้ครบแล้วค่ะ …หนูก็ครบแล้วเหมือนกัน"}]}]},{"n":"nar","t":"ไฟหน้าค่ายเปิดขึ้น ป้ายศิริชัยสว่างอยู่กลางความมืด เหมือนที่มันจะสว่างไปอีกนานแสนนาน"},{"n":"nar","t":"— กะทิ · คู่ใจ —"}],"mali":[{"n":"nar","t":"คืนสิ้นปี ครัวค่ายยังเปิดไฟอยู่ดวงเดียว มะลินั่งหยอดแป้งขนมครกถาดสุดท้ายของปี กลิ่นมะพร้าวหอมไปทั้งค่าย"},{"n":"mali","f":"happy","l":"casual","t":"ถาดนี้ไม่ขาย ไม่แจก ไม่แบ่งใครค่ะ~ ถาดนี้ของคุณคนเดียว"},{"n":"mali","f":"sad","l":"casual","t":"ตอนมะลิมาค่ายนี้ใหม่ ๆ มะลิชกงานวัดหาเงินส่งบ้าน ร้องไห้หลังห้องน้ำทุกครั้งที่ชนะ …ตอนนี้มะลิมีบ้านที่นี่ มีคุณ แล้วก็ไม่ต้องแอบร้องอีกแล้ว"},{"n":"npc","who":"แม่ของมะลิ","t":"(วิดีโอคอลจากไชยา) มะลิ ให้ของเขาหรือยังลูก แม่รอดูอยู่นะ"},{"n":"mali","f":"flustered","l":"casual","t":"แม่! …กำลังจะให้ค่ะ! …หลุมตรงกลางไม่มีไส้ ลองเปิดดูสิคะ"},{"n":"nar","t":"ในหลุมกลางถาดเป็นสร้อยข้อมือดอกมะลิสองเส้น ร้อยจากดอกจริง สดเหมือนเพิ่งเด็ดเมื่อครู่"},{"choice":[{"t":"สวมเส้นหนึ่งให้เธอ แล้วให้เธอสวมอีกเส้นให้","b":5,"then":[{"n":"mali","f":"sad","l":"casual","t":"…มะลิร้องต่อหน้าคุณแล้วนะคะ ตามสัญญา ร้องเพราะดีใจที่สุดในชีวิต"},{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"พี่มะลิร้องอีกแล้ว!"},{"n":"mali","f":"happy","l":"casual","t":"ร้องได้สิ! วันนี้ร้องได้!"}]},{"t":"ขอเป็นคนกินขนมครกถาดสุดท้ายของทุกปีไปตลอดชีวิต","b":5,"then":[{"n":"mali","f":"happy","l":"casual","t":"ตลอดชีวิตต้องจ่ายด้วยการอยู่ข้างกันทุกวันนะคะ ราคานี้ห้ามต่อรอง~"}]}]},{"n":"nar","t":"ไฟในครัวค่ายเปิดอยู่จนเช้า ขนมครกถาดนั้นไม่เหลือสักหลุม"},{"n":"nar","t":"— มะลิ · คู่ใจ —"}],"rin":[{"n":"nar","t":"คืนสิ้นปี รินเปิดสมุดปกดำหน้าสุดท้าย 'แผนตลอดชีวิต' ลายมือสองคนสลับกันอยู่ทุกบรรทัด"},{"n":"rin","f":"happy","l":"casual","t":"บรรทัดแรก ไม่มีเรื่องที่ต้องคำนวณ …ตั้งแต่บรรทัดนั้นมา ไม่มีตัวเลขสักบรรทัดเลยค่ะ"},{"n":"rin","f":"flustered","l":"casual","t":"ฉันเคยคิดว่าถ้าคำนวณทุกอย่างได้ ฉันจะไม่ล้มอีก …แต่สิ่งที่ทำให้ฉันไม่ล้มคือสิ่งเดียวที่ฉันคำนวณไม่ได้"},{"n":"rin","f":"flustered","l":"casual","t":"บรรทัดต่อไป ฉันอยากให้คุณเป็นคนเขียนค่ะ ฉันไม่อยากรู้ล่วงหน้า"},{"choice":[{"t":"เขียนว่า 'ปีหน้า: ไปทุกที่ที่เธอเคยกลัวด้วยกัน'","b":5,"then":[{"n":"nar","t":"รินอ่านบรรทัดนั้นสามรอบ ปากกาในมือร่วงลงพื้น"},{"n":"rin","f":"flustered","l":"casual","t":"…เป็นแผนที่ฉันไม่กล้าเขียนเองมาทั้งชีวิตค่ะ …ฉันรับ"}]},{"t":"เขียนว่า 'ปีหน้า ถึงปีสุดท้าย: อยู่ด้วยกัน'","b":5,"then":[{"n":"rin","f":"happy","l":"casual","t":"ช่วงข้อมูลไม่มีจุดสิ้นสุด …ฉันชอบแบบจำลองนี้ที่สุดเลยค่ะ"}]}]},{"n":"nar","t":"สมุดปกดำถูกปิดลง วางไว้บนชั้นหนังสือข้างรูปถ่ายประจำปี ยังเหลือหน้าว่างอีกหลายหน้า"},{"n":"nar","t":"— ริน · คู่ใจ —"}],"ploy":[{"n":"nar","t":"เช้าวันสุดท้ายของปี ตีห้าตรง ลานวัดยังมืด พลอยนั่งรออยู่บนม้าหินตัวเดิม ข้างตัวมีผ้าพันมือพับซ้อนกันเป็นตั้งสูง"},{"n":"ploy","f":"happy","l":"casual","t":"ทุกคู่ที่พี่เย็บให้ตั้งแต่วันแรก พี่ขอยืมกลับมานับ …ครบทุกคู่ ไม่หายสักคู่"},{"n":"ploy","f":"flustered","l":"casual","t":"คู่ต่อไป พี่เย็บไม่เหมือนคู่อื่น ปักชื่อพี่กับชื่อคุณไว้ในผืนเดียวกัน"},{"n":"ploy","f":"flustered","l":"casual","t":"พี่ไม่เคยรู้ว่าการแพ้รู้สึกยังไง จนมาเจอคุณ แล้วพี่ก็รู้ว่าแพ้ไม่น่ากลัวเลย ถ้ามีคนรออยู่ข้างเวที"},{"n":"ploy","f":"happy","l":"casual","t":"ปู่ชัยสัญญาว่าพี่จะไม่ต้องชกคนเดียว …พี่อยากให้สัญญานั้นเป็นจริงไปจนวันสุดท้าย"},{"choice":[{"t":"พันผ้าคู่ใหม่รอบมือเธอช้า ๆ เหมือนที่เธอเคยพันให้","b":5,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…สิบเอ็ดรอบ พี่นับ เท่ากับที่พี่พันให้คุณครั้งแรกเลย"},{"n":"ploy","f":"happy","l":"casual","t":"จากนี้เราพันให้กันและกันนะ ไม่มีใครต้องพันมือคนเดียวอีกแล้ว"}]},{"t":"สัญญาว่าจะมาตรงเวลาทุกเช้า จนแก่","b":5,"then":[{"n":"ploy","f":"happy","l":"casual","t":"จนแก่ …พี่จะจับเวลาไว้ทุกวัน สายวันไหนวิ่งรอบสนามคนเดียว"}]}]},{"n":"nar","t":"แสงแรกส่องลานวัด ปีใหม่ของค่ายศิริชัยกำลังจะเริ่ม และพลอยจะไม่ต้องวิ่งคนเดียวอีกแล้ว"},{"n":"nar","t":"— พลอย · คู่ใจ —"}],"fah":[{"n":"nar","t":"คืนสิ้นปี บ้านไม้ริมแม่น้ำปิงจุดไฟสว่างทุกดวง ยายนั่งบนแคร่ ฟ้านั่งข้างยาย ส่วนที่ว่างอีกข้างเว้นไว้ให้คุณ"},{"n":"fah","f":"pout","l":"casual","t":"นานแล้วนะ! ฟ้าไม่ได้นับนะ! …นับทุกสัปดาห์ บังเอิญจำได้หมด!"},{"n":"fah","f":"sad","l":"casual","t":"ตอนเด็ก ฟ้านั่งรอที่ท่าน้ำทุกเย็น รอคนที่ไม่เคยกลับมา จนฟ้าคิดว่าตัวเองคงเป็นคนที่ใครก็ทิ้งได้"},{"n":"fah","f":"flustered","l":"casual","t":"แต่นายไม่เคยไปไหน ไม่เคยเลยสักวัน …ฟ้าเลิกรอที่ท่าน้ำแล้ว เพราะคนที่ฟ้ารอ นั่งอยู่ตรงนี้"},{"n":"npc","who":"ยายของฟ้า","t":"ฟ้า พูดอีกเรื่องสิลูก เรื่องที่ซ้อมกับยายมาทั้งอาทิตย์"},{"n":"fah","f":"angry","l":"casual","t":"ยาย! บอกแล้วว่าห้ามบอก! …ก็ได้!"},{"n":"fah","f":"flustered","l":"casual","t":"…อยู่ด้วยกันไปจนผมนายขาวเท่าผมฟ้าเลยนะ! ไม่ใช่ขอนะ! สั่ง!"},{"choice":[{"t":"รับคำสั่ง แล้วสั่งกลับว่าฟ้าก็ต้องอยู่จนผมขาวเหมือนกัน","b":5,"then":[{"n":"fah","f":"angry","l":"casual","t":"สั่งกลับได้ไง! ฟ้าสั่งก่อน!"},{"n":"npc","who":"ยายของฟ้า","t":"สั่งกันไปสั่งกันมา ก็ตกลงกันทั้งคู่นั่นแหละลูก ยายได้ยินแล้ว"},{"n":"fah","f":"happy","l":"casual","t":"ก็ได้! ตกลงทั้งคู่! พอใจยัง! …ฟ้าพอใจที่สุดเลย"}]},{"t":"เกี่ยวก้อยต่อหน้ายายอีกครั้ง สัญญาว่าจะไม่ไปไหน","b":5,"then":[{"n":"fah","f":"happy","l":"casual","t":"สัญญาครั้งที่สองแล้วนะ ผิดสัญญาสองเท่า ยายตีสองเท่า!"}]}]},{"n":"nar","t":"คืนนั้นไม่มีใครลอยกระทงเผื่อใครอีก ทุกคนที่ฟ้ารอ อยู่ในบ้านหลังนี้ครบแล้ว"},{"n":"nar","t":"— ฟ้า · คู่ใจ —"}]};
const HAREM_FINALE={"open":"คืนสิ้นปี รูปทีมผู้จัดการแขวนเรียงอยู่บนผนังค่าย ทุกคนนั่งล้อมวงบนลานค่ายใต้แสงไฟเส้นเดียว","say":{"kati":"ตอนแรกค่ายนี้มีหนูคนเดียว ตอนนี้โต๊ะกินข้าวต้องต่อเพิ่มทุกปีเลยค่ะ","mali":"มะลิเคยคิดว่ารักต้องแบ่ง แต่ที่นี่ยิ่งแบ่งยิ่งเยอะขึ้นค่ะ~ เหมือนขนมครก ยิ่งทำยิ่งได้เยอะ","rin":"ฉันเคยคิดว่าสมการนี้ไม่มีทางลงตัว …แต่ผ่านมานานแล้ว ผลลัพธ์ยังเสถียรที่สุดเท่าที่ฉันเคยวัดมาค่ะ","ploy":"พี่เป็นพี่คนโตของบ้านนี้ ไม่เคยมีใครผิดนัดกันเลยสักครั้ง …พี่ภูมิใจในทุกคน","fah":"ฟ้าเคยกลัวถูกทิ้ง ตอนนี้ฟ้ามีคนไม่ทิ้งเยอะจนนับไม่หมด! …นับได้ ห้าคน! รวมฟ้า!"},"react":{"kati":"ปู่คะ ค่ายเราไม่ได้แค่รอดนะคะ ค่ายเรากลายเป็นบ้านแล้ว","mali":"ปีหน้าพาทุกคนไปไชยานะคะ แม่เตรียมที่นอนไว้ห้าที่แล้ว ไม่สิ หกที่","rin":"ฉันเริ่มสมุดเล่มใหม่แล้วค่ะ ชื่อว่า 'บ้านของเรา' หน้าแรกมีชื่อทุกคน","ploy":"พรุ่งนี้ตีห้า วิ่งพร้อมกันทั้งบ้าน ใครสายล้างจาน","fah":"ฟ้าไม่ได้ร้อง! ทุกคนนั่นแหละร้อง! …ก็ได้ ร้องด้วยกันก็ได้!"},"ask":{"q":"ทุกคนหันมามองคุณพร้อมกัน รอคำพูดปิดปีนี้","o":[{"t":"ขอบคุณที่ทุกคนเลือกเป็นครอบครัวเดียวกัน","r":"ไม่มีใครตอบ มีแต่มือห้าคู่ที่ยื่นมาจับมือคุณ จนไม่มีมือไหนว่างเหลือ"},{"t":"สัญญาว่าปีหน้า และทุกปีต่อจากนี้ จะถ่ายรูปด้วยกันตรงนี้","r":"ครูแดงยกกล้องขึ้นถ่ายทันที รูปใบนั้นทุกคนกำลังหัวเราะ ไม่มีใครพร้อมเลยสักคน"}]},"close":"— ทีมผู้จัดการ · ครอบครัวศิริชัย —"};
const LOVE_SSR_TXT={"kati":{"t":"นวมคู่แรก","hint":"ครบหนึ่งปีบนเส้นทางรักเดียวกับกะทิ","bg":"night","steps":[{"n":"nar","t":"คืนหลังวันครบรอบ มีเสียงเคาะประตูเบา ๆ สามที กะทิยืนกอดนวมเก่าข้างขวาอยู่หน้าห้อง"},{"n":"kati","f":"flustered","l":"casual","t":"นวมข้างนี้มันบ่นว่าเหงาค่ะ …ไม่ใช่หนูนะคะ นวมค่ะ"},{"choice":[{"t":"\"ข้างซ้ายก็บ่นเหมือนกัน\"","then":[{"n":"kati","f":"happy","l":"casual","t":"จริงเหรอคะ! มันพูดว่าอะไรบ้าง"},{"n":"nar","t":"คุณต้องพากย์เสียงนวมข้างซ้ายอยู่ครึ่งชั่วโมง กะทิหัวเราะจนต้องเอาหมอนปิดหน้า"}]},{"t":"หยิบข้างซ้ายจากหัวเตียงมาวาง","then":[{"n":"kati","f":"flustered","l":"casual","t":"…วางไว้หัวเตียงจริง ๆ ด้วย หนูนึกว่าเก็บใส่กล่องไปแล้ว"}]}]},{"n":"nar","t":"นวมคู่เล็กสีแดงซีดสองข้างวางคู่กันบนหมอน ข้างหนึ่งของคุณ ข้างหนึ่งของกะทิ"},{"n":"kati","f":"flustered","l":"casual","t":"คืนนี้นวมได้อยู่ด้วยกันครบคู่แล้วค่ะ …หนูก็เหมือนกัน"},{"n":"nar","t":"เช้าวันต่อมา ครูแดงเป่านกหวีดเรียกสามรอบ กะทิวิ่งออกมาโดยใส่รองเท้าคนละคู่ ข้างหนึ่งเป็นของคุณ"}],"rev":1},"mali":{"t":"ประเจียดของพ่อ","hint":"ครบหนึ่งปีบนเส้นทางรักเดียวกับมะลิ","bg":"sea","steps":[{"n":"nar","t":"ก่อนขึ้นเวที มะลิยื่นแขนมาให้ผูกประเจียดเหมือนทุกไฟต์ วันนี้เธอพกผ้าเช็ดหน้ามาด้วยสามผืน"},{"n":"mali","f":"happy","l":"casual","t":"ผืนแรกเผื่อชนะค่ะ~ ผืนที่สองเผื่อชนะสวย ผืนที่สามของผู้จัดการ"},{"choice":[{"t":"\"ไม่ร้องหรอก\"","then":[{"n":"mali","f":"happy","l":"casual","t":"ค่ะ~ ไฟต์ที่แล้วก็พูดแบบนี้ค่ะ"}]},{"t":"รับผ้าผืนที่สามมาถือไว้","then":[{"n":"nar","t":"ครูแดงยื่นมือมาขอด้วยหนึ่งผืน บอกว่าจะเอาไว้เช็ดเหงื่อ"}]}]},{"n":"nar","t":"ยกสี่ มะลิหลบหมัดสุดท้าย แล้วสวนเข่าเข้ากลางตัวพอดี กรรมการนับถึงสิบ"},{"n":"nar","t":"ประเจียดผ้าสีแดงผูกแน่นที่ต้นแขนมะลิ คนผูกยืนอยู่ข้างเวทีเหมือนทุกไฟต์"},{"n":"mali","f":"sad","l":"casual","t":"ชนะแล้วค่ะ …มะลิร้องต่อหน้าคุณได้แล้วนะคะ ไม่ต้องแอบอีกแล้ว"},{"n":"nar","t":"ผ้าเช็ดหน้าสามผืนเปียกหมด ผืนที่สามเปียกก่อนเพื่อน"}],"rev":1},"rin":{"t":"หน้าสุดท้ายของสมุดปกดำ","hint":"ครบหนึ่งปีบนเส้นทางรักเดียวกับริน","bg":"cafe","steps":[{"n":"nar","t":"ร้านกาแฟร้านเดิม รินมาถึงก่อนเวลาสิบสองนาทีตามปกติ แต่วันนี้เธอไม่ได้กางตาราง"},{"n":"rin","f":"flustered","l":"casual","t":"บรรทัดแรก ฉันลองเขียนมาแล้วหกแบบค่ะ ขีดฆ่าไปห้า"},{"n":"nar","t":"แบบที่หนึ่งยาวสองหน้า มีเชิงอรรถ แบบที่หกเหลือบรรทัดเดียว"},{"choice":[{"t":"ขอดูห้าแบบที่ขีดฆ่า","then":[{"n":"rin","f":"flustered","l":"casual","t":"ไม่ได้ค่ะ! …แบบที่สองมีกราฟ"}]},{"t":"ขอปากกา แล้วเขียนต่อท้ายให้","then":[{"n":"nar","t":"ลายมือคุณเอียงขึ้นสามองศา รินวัดด้วยสายตา แล้วไม่แก้"}]}]},{"n":"nar","t":"หน้าสุดท้ายของสมุดปกดำเขียนว่า 'แผนตลอดชีวิต' ลายมือสองคนปนกันอยู่บรรทัดแรก"},{"n":"rin","f":"happy","l":"casual","t":"บรรทัดนี้ไม่มีตัวเลขเลยค่ะ …และเป็นบรรทัดที่ฉันมั่นใจที่สุด"},{"n":"nar","t":"บรรทัดนั้นเขียนว่า \"กินข้าวเช้าด้วยกัน ทุกวันที่ทำได้\" รินยกมือสั่งข้าวเช้าสองที่ทันที ตอนบ่ายสามโมง"}],"rev":1},"ploy":{"t":"จดหมายของปู่ชัย","hint":"ครบหนึ่งปีบนเส้นทางรักเดียวกับพลอย","bg":"temple","steps":[{"n":"nar","t":"ตีห้า ก่อนใครตื่น พลอยยืนถือค้อนอยู่ข้างหิ้งปู่ชัย ชั้นไม้ใบใหม่เอียงอยู่สิบองศา ตะปูงอไปแล้วสี่ตัว"},{"n":"ploy","f":"pout","l":"casual","t":"…ตะปูไม่ได้มาตรฐาน"},{"choice":[{"t":"จับชั้นให้ตรง แล้วให้เธอตอก","then":[{"n":"nar","t":"ตัวที่ห้าเข้าไปตรงเป๊ะ พลอยมองค้อนเหมือนเพิ่งชนะน็อก"}]},{"t":"\"ปลุกครูแดงมาช่วยไหม\"","then":[{"n":"ploy","f":"pout","l":"casual","t":"ห้ามปลุก …อันนี้พี่อยากทำเอง"}]}]},{"n":"nar","t":"จดหมายสีเหลืองซีดใส่กรอบไม้ วางไว้ข้างหิ้งปู่ชัย ใต้กรอบมีผ้าพันมือปักชื่อสองชื่อ"},{"n":"ploy","f":"happy","l":"casual","t":"ปู่คะ พี่มาแล้ว ช้าไปสิบกว่าปี …แต่จะไม่ไปไหนอีกแล้ว"},{"n":"nar","t":"พลอยนั่งรอจนธูปหมดดอก แล้วเงยหน้ามองชั้นไม้อีกที"},{"n":"ploy","f":"flustered","l":"casual","t":"…มันยังเอียงอยู่ใช่ไหม"},{"n":"nar","t":"เอียงนิดหน่อย แต่หลังจากวันนั้น ไม่มีใครในค่ายยอมให้ใครไปแก้"}],"rev":1},"fah":{"t":"เสือสองตัว","hint":"ครบหนึ่งปีบนเส้นทางรักเดียวกับฟ้า","bg":"river","steps":[{"n":"nar","t":"เสือบนแขนคุณจางลงทุกสามวัน ฟ้ามีปากกาสี่ด้ามไว้เติมโดยเฉพาะ ด้ามที่สี่ชื่อ \"ฉุกเฉิน\""},{"n":"fah","f":"pout","l":"casual","t":"เมื่อวานนายอาบน้ำกี่รอบ! หูเสือหายไปข้างนึงแล้ว!"},{"choice":[{"t":"\"สองรอบ มันร้อน\"","then":[{"n":"fah","f":"flustered","l":"casual","t":"งั้นวันหลังอาบโดยยกแขนไว้! …ฟ้าพูดจริง!"}]},{"t":"ยื่นแขนให้เธอเติมเงียบ ๆ","then":[{"n":"nar","t":"ปลายปากกาเดินช้ามาก คุณไม่ขยับ เธอก็ไม่รีบ หูเสือข้างเดียวใช้เวลาวาดสิบห้านาที"}]}]},{"n":"nar","t":"แขนสองข้างวางเคียงกันริมน้ำ บนแขนฟ้าคือลายสักเสือตัวเดิม บนแขนคุณคือเสือตัวที่สองที่ฟ้าวาดด้วยปากกา เธอเติมหมึกให้ทุกครั้งที่มันจาง"},{"n":"fah","f":"flustered","l":"casual","t":"ตัวนี้นาย ตัวนี้ฟ้า …ใครปกป้องใคร ตอนนี้รู้แล้ว ปกป้องกันทั้งคู่!"},{"n":"nar","t":"ขากลับฝนตก ฟ้าถอดแจ็กเก็ตมาคลุมแขนคุณไว้ข้างเดียว ส่วนตัวเองเปียกทั้งตัว"},{"n":"fah","f":"happy","l":"casual","t":"เสือห้ามเปียก! คนเปียกได้!"}],"rev":1},"team":{"t":"รูปครอบครัวรูปแรก","hint":"ครบหนึ่งปีของฮาเร็ม","bg":"camp","steps":[{"n":"coach","t":"ยืนเรียงกันดี ๆ! คนสูงอยู่หลัง! ฟ้า ลงมาจากป้าย!"},{"n":"rin","f":"happy","l":"casual","t":"ฉันจัดตำแหน่งไว้แล้วค่ะ ทุกคนห่างกันสี่สิบเซนติเมตร"},{"n":"nar","t":"สี่สิบเซนติเมตรนั้นอยู่ได้สามวินาที มะลิขยับเข้ามาก่อน กะทิขยับตาม พลอยบอกว่าไม่ได้ขยับ"},{"choice":[{"t":"ยืนนิ่ง ๆ ตรงกลาง","then":[{"n":"nar","t":"มีมือจับแขนเสื้อคุณอยู่ห้ามือ ดึงไปคนละทาง"}]},{"t":"ก้าวถอยให้ทุกคนได้ยืน","then":[{"n":"fah","f":"angry","l":"casual","t":"นายจะไปไหน! ตรงกลางมันที่นาย!"}]}]},{"n":"nar","t":"แชะ รูปหมู่หน้าป้ายค่าย ล้มกันไปสามคน ไม่มีใครมองกล้องเลยสักคน ทุกคนหันมามองคนที่ยืนตรงกลาง"},{"n":"nar","t":"ครูแดงบอกว่าเป็นรูปที่ดีที่สุดที่เคยถ่าย และไม่ยอมให้ใครถ่ายใหม่"},{"n":"mali","f":"flustered","l":"casual","t":"แต่มะลินั่งอยู่กับพื้นนะคะ~"},{"n":"coach","t":"เออ ถึงบอกไงว่าดี"}],"rev":1}};
const LOVE_TITLE={"mono_t":"คู่ใจ","mono_d":"เมื่อคู่ใจขึ้นชก เข้าเป้า +3% · ฟื้นแรงระหว่างยก +5","harem_t":"ทีมผู้จัดการ","harem_d":"เมื่อคนในทีมขึ้นชก เข้าเป้า +0.75% และฟื้นแรงระหว่างยก +1 · เพิ่มอีกตามจำนวนคนในทีมที่อยู่ในค่าย (สูงสุด +1.75% · +3)","mono_get":"💍 ฉายาใหม่: คู่ใจ · เมื่อคู่ใจขึ้นชก เข้าเป้า +3% และฟื้นแรงระหว่างยก +5 · ป้ายและกรอบรูปของเธอเปลี่ยนเป็นสีคู่ใจ","harem_get":"✦ ฉายาใหม่: ทีมผู้จัดการ · ทุกคนในทีมเข้าเป้าแม่นขึ้นและฟื้นแรงระหว่างยกดีขึ้น ยิ่งทีมใหญ่ยิ่งดี"};
const ANNIV_NOTE2={"3/2":"ความสนิท +3 · ความเชื่อใจ +2","4/3":"ความสนิท +4 · ความเชื่อใจ +3","5/5":"ความสนิท +5 · ความเชื่อใจ +5","6/4":"ความสนิท +6 · ความเชื่อใจ +4"};
const HAREM_LBL={"1":"— ครบรอบ 1 ปีของทีมผู้จัดการ —","2":"— ครบรอบ 2 ปีของทีมผู้จัดการ —","3":"— ครบรอบ 3 ปีของทีมผู้จัดการ —","4":"— ครบรอบ 4 ปีของทีมผู้จัดการ —","5":"— ครบรอบ 5 ปีของทีมผู้จัดการ —","6":"— ครบรอบ 6 ปีของทีมผู้จัดการ —","7":"— ครบรอบ 7 ปีของทีมผู้จัดการ —","8":"— ครบรอบ 8 ปีของทีมผู้จัดการ —","9":"— ครบรอบ 9 ปีของทีมผู้จัดการ —","10":"— ครบรอบ 10 ปีของทีมผู้จัดการ —","11":"— ครบรอบ 11 ปีของทีมผู้จัดการ —","12":"— ครบรอบ 12 ปีของทีมผู้จัดการ —","13":"— ครบรอบ 13 ปีของทีมผู้จัดการ —","14":"— ครบรอบ 14 ปีของทีมผู้จัดการ —","15":"— ครบรอบ 15 ปีของทีมผู้จัดการ —","16":"— ครบรอบ 16 ปีของทีมผู้จัดการ —","17":"— ครบรอบ 17 ปีของทีมผู้จัดการ —","18":"— ครบรอบ 18 ปีของทีมผู้จัดการ —","19":"— ครบรอบ 19 ปีของทีมผู้จัดการ —","20":"— ครบรอบ 20 ปีของทีมผู้จัดการ —","21":"— ครบรอบ 21 ปีของทีมผู้จัดการ —","22":"— ครบรอบ 22 ปีของทีมผู้จัดการ —","23":"— ครบรอบ 23 ปีของทีมผู้จัดการ —","24":"— ครบรอบ 24 ปีของทีมผู้จัดการ —","25":"— ครบรอบ 25 ปีของทีมผู้จัดการ —","26":"— ครบรอบ 26 ปีของทีมผู้จัดการ —","27":"— ครบรอบ 27 ปีของทีมผู้จัดการ —","28":"— ครบรอบ 28 ปีของทีมผู้จัดการ —","29":"— ครบรอบ 29 ปีของทีมผู้จัดการ —","30":"— ครบรอบ 30 ปีของทีมผู้จัดการ —","31":"— ครบรอบ 31 ปีของทีมผู้จัดการ —","32":"— ครบรอบ 32 ปีของทีมผู้จัดการ —","33":"— ครบรอบ 33 ปีของทีมผู้จัดการ —","34":"— ครบรอบ 34 ปีของทีมผู้จัดการ —","35":"— ครบรอบ 35 ปีของทีมผู้จัดการ —","36":"— ครบรอบ 36 ปีของทีมผู้จัดการ —","37":"— ครบรอบ 37 ปีของทีมผู้จัดการ —","38":"— ครบรอบ 38 ปีของทีมผู้จัดการ —","39":"— ครบรอบ 39 ปีของทีมผู้จัดการ —","40":"— ครบรอบ 40 ปีของทีมผู้จัดการ —"};
const ANNIV_LBL={"13":"— ครบรอบ 3 เดือน —","26":"— ครบรอบ 6 เดือน —","52":"— ครบรอบ 1 ปี —","104":"— ครบรอบ 2 ปี —","156":"— ครบรอบ 3 ปี —","208":"— ครบรอบ 4 ปี —","260":"— ครบรอบ 5 ปี —","312":"— ครบรอบ 6 ปี —","364":"— ครบรอบ 7 ปี —","416":"— ครบรอบ 8 ปี —","468":"— ครบรอบ 9 ปี —","520":"— ครบรอบ 10 ปี —","572":"— ครบรอบ 11 ปี —","624":"— ครบรอบ 12 ปี —","676":"— ครบรอบ 13 ปี —","728":"— ครบรอบ 14 ปี —","780":"— ครบรอบ 15 ปี —","832":"— ครบรอบ 16 ปี —","884":"— ครบรอบ 17 ปี —","936":"— ครบรอบ 18 ปี —","988":"— ครบรอบ 19 ปี —","1040":"— ครบรอบ 20 ปี —","1092":"— ครบรอบ 21 ปี —","1144":"— ครบรอบ 22 ปี —","1196":"— ครบรอบ 23 ปี —","1248":"— ครบรอบ 24 ปี —","1300":"— ครบรอบ 25 ปี —","1352":"— ครบรอบ 26 ปี —","1404":"— ครบรอบ 27 ปี —","1456":"— ครบรอบ 28 ปี —","1508":"— ครบรอบ 29 ปี —","1560":"— ครบรอบ 30 ปี —","1612":"— ครบรอบ 31 ปี —","1664":"— ครบรอบ 32 ปี —","1716":"— ครบรอบ 33 ปี —","1768":"— ครบรอบ 34 ปี —","1820":"— ครบรอบ 35 ปี —","1872":"— ครบรอบ 36 ปี —","1924":"— ครบรอบ 37 ปี —","1976":"— ครบรอบ 38 ปี —","2028":"— ครบรอบ 39 ปี —","2080":"— ครบรอบ 40 ปี —"};
const MONO_YEARLY={"kati":[[{"n":"nar","t":"เย็นวันครบรอบ กะทิพาคุณไปร้านข้าวซอยป้าแดง นั่งโต๊ะตัวเดิมริมหน้าต่าง ตัวที่ปู่ชอบนั่ง","bg":"food"},{"n":"npc","who":"ป้าแดง","t":"มาอีกแล้วนะสองคนนี้ ป้าจำได้ ทุกปีวันนี้ต้องไก่ชิ้นใหญ่สองชาม"},{"n":"kati","f":"happy","l":"casual","t":"ป้าแดงจำวันครบรอบเราได้แม่นกว่าหนูอีกค่ะ"},{"choice":[{"t":"บอกว่าปีหน้าก็จะมาโต๊ะนี้อีก","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"ทุกปีนะคะ …จนโต๊ะนี้ต้องเขียนชื่อเราไว้"}]},{"t":"ตักไก่ชิ้นใหญ่ให้เธอเหมือนทุกปี","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"รู้ใจอีกแล้วค่ะ …ปีนี้หนูแบ่งครึ่งคืนให้นะ"}]}]}],[{"n":"nar","t":"วันครบรอบ กะทิตั้งกล้องหน้าป้ายค่ายศิริชัย ถ่ายรูปสองคนเหมือนที่ทำทุกปี แล้วเอาไปวางเรียงต่อกันข้างหิ้งปู่","bg":"camp"},{"n":"kati","f":"happy","l":"casual","t":"ปู่คะ ปีนี้ก็ยังอยู่ด้วยกันนะคะ รูปเริ่มเยอะจนหิ้งจะไม่พอแล้ว"},{"choice":[{"t":"ชวนเธอต่อชั้นวางรูปเพิ่มด้วยกัน","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"ต่อให้ยาวไปเลยค่ะ ยาวจนสุดผนังค่าย"}]},{"t":"ชี้ว่ารูปปีนี้เธอยิ้มกว้างที่สุด","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…ก็ปีนี้มีความสุขที่สุดนี่คะ ทุกปีก็พูดแบบนี้แหละ แต่จริงทุกปี"}]}]}],[{"n":"nar","t":"วันครบรอบ กะทิพาคุณไปตลาดเช้า แวะร้านปาท่องโก๋ที่ปู่เคยพาเธอมาหลังไฟต์แรก","bg":"market_morning"},{"n":"kati","f":"happy","l":"casual","t":"ทุกปีหนูมาซื้อสองตัวค่ะ ตัวหนึ่งของหนู ตัวหนึ่งของปู่ …ตั้งแต่มีคุณ ต้องซื้อสามตัวแล้ว"},{"choice":[{"t":"กินตัวของปู่ด้วยกันคนละครึ่ง","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…ปู่ไม่ว่าแน่ค่ะ ปู่ชอบแบ่งของกินให้หนูเสมอ"}]},{"t":"ซื้อเพิ่มอีกถุงไปฝากครูแดงกับป้าแดง","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"ปีหน้าซื้อหกตัวแล้วค่ะ ครอบครัวเราใหญ่ขึ้นทุกปีเลย"}]}]}]],"mali":[[{"n":"nar","t":"วันครบรอบ มะลิหยอดขนมครกหัวใจเต็มถาด ทุกหลุมเป็นรูปหัวใจ ยกเว้นหลุมเดียวที่เบี้ยว","bg":"kitchen"},{"n":"mali","f":"happy","l":"casual","t":"หลุมเบี้ยวนั่นของคุณค่ะ~ ทุกปีมะลิตั้งใจทำเบี้ยวไว้หนึ่งหลุม จะได้รู้ว่าอันไหนของคุณ"},{"choice":[{"t":"กินหลุมเบี้ยวแล้วบอกว่าอร่อยที่สุด","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…เพราะใส่ความตั้งใจไว้มากที่สุดไงคะ"}]},{"t":"ป้อนหลุมหัวใจสวย ๆ ให้เธอแทน","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ผู้จัดการป้อนแบบนี้ มะลิกินได้ทั้งถาดเลยนะคะ~"}]}]}],[{"n":"nar","t":"วันครบรอบ โทรศัพท์ของมะลิดังตั้งแต่เช้า ปลายสายคือบ้านไชยา ทุกคนเบียดกันหน้ากล้องเหมือนทุกปี น้อง ๆ ตัวโตขึ้นกว่าปีก่อนอีก","bg":"camp"},{"n":"npc","who":"แม่ของมะลิ","t":"ครบรอบอีกปีแล้วนะลูก แม่จดวันไว้ในปฏิทินทุกปี ยังดูแลมะลิดีอยู่ไหม"},{"choice":[{"t":"บอกแม่ว่าดูแลดีทุกวัน","b":3,"then":[{"n":"npc","who":"แม่ของมะลิ","t":"ดีแล้ว แม่ไม่ห่วงแล้ว …ปีใหม่มากินข้าวที่บ้านนะลูก"}]},{"t":"บอกว่ามะลิเป็นคนดูแลมากกว่า","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"แม่! ได้ยินไหมคะ! …มะลิดูแลเก่งนะคะแม่"}]}]}],[{"n":"nar","t":"วันครบรอบ มะลิเปิดอัลบั้มรูปเล่มเก่าที่เธอพิมพ์รูปทุกปีเก็บไว้ หน้าแรกเป็นรูปเบลอ ๆ วันแรกที่คบกัน","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"ปีแรกมือมะลิสั่นจนรูปเบลอค่ะ ปีนี้มะลิจะถ่ายให้ชัดที่สุด"},{"choice":[{"t":"ตั้งกล้องถ่ายรูปคู่แบบเบลอ ๆ เหมือนปีแรกอีกรูป","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…เบลอเหมือนปีแรกเลย มะลิจะติดไว้หน้าสุดท้าย ปีแรกกับปีนี้จะได้ประกบกันค่ะ"}]},{"t":"ถ่ายให้ชัดที่สุดตามที่เธอขอ","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ชัดมากค่ะ~ เห็นแม้แต่แป้งขนมครกเปื้อนแก้มผู้จัดการ!"}]}]}]],"rin":[[{"n":"nar","t":"วันครบรอบ รินเปิดโปรเจกเตอร์ในห้องวิเคราะห์ เหมือนทุกปี แต่ปีนี้มีสไลด์เดียว","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"สรุปผลประจำปีค่ะ …ไม่มีข้อเสนอแนะ เพราะทุกอย่างดีอยู่แล้ว ฉันไม่เคยเขียนสไลด์นี้ได้กับเรื่องไหนมาก่อนเลย"},{"choice":[{"t":"ขอให้ใส่สไลด์นี้ทุกปี","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ได้ค่ะ ฉันจะบันทึกเป็นแม่แบบ …หวังว่าจะไม่ต้องแก้เลย"}]},{"t":"ถามว่าสไลด์ที่ตัดทิ้งมีอะไร","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…สิบหกสไลด์เรื่องที่ฉันชอบในตัวคุณค่ะ ยาวเกินเวลา เลยเก็บไว้ปีหน้า"}]}]}],[{"n":"nar","t":"วันครบรอบ รินเปิดสเปรดชีต 'ปีของเรา' ขึ้นมา ข้างล่างมีแท็บเรียงยาวขึ้นทุกปี ปีละหนึ่งแท็บ","bg":"cafe"},{"n":"rin","f":"happy","l":"casual","t":"ฉันเพิ่มแท็บใหม่แล้วค่ะ ยังว่างอยู่ทั้งแผ่น …ฉันชอบตอนที่มันยังว่างที่สุด เพราะรู้ว่ามันจะเป็นสีชมพู"},{"choice":[{"t":"ระบายสีช่องแรกของปีใหม่ด้วยกัน","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ช่องแรกชมพูแล้ว …ปีนี้เริ่มต้นดีที่สุดเท่าที่เคยมีค่ะ"}]},{"t":"ขอดูแท็บของปีแรก","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"ปีแรกมีช่องสีเทาสามช่อง …ฉันยังจำได้ทุกช่องว่าทำไม แต่ไม่เสียใจสักช่อง"}]}]}],[{"n":"nar","t":"วันครบรอบ รินยื่นซองจดหมายปิดผนึกมาให้ หน้าซองเขียนว่า 'อย่าเปิดจนกว่าจะถึงครบรอบปีหน้า'","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"ข้างในเป็นพยากรณ์ว่าปีหน้าเราจะเป็นยังไงค่ะ ปีหน้าเราเปิดดูว่าฉันทายถูกไหม"},{"choice":[{"t":"เขียนพยากรณ์ของคุณใส่ซองเดียวกัน","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"สองพยากรณ์ ซองเดียว ปีหน้าเราจะได้รู้ว่าใครรู้จักเรามากกว่ากัน"}]},{"t":"ขอเดาว่าข้างในเขียนว่าอะไร","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"…ถ้าเดาถูกก็ไม่ต้องรอเปิดปีหน้าสิคะ ห้ามเดา"}]}]}]],"ploy":[[{"n":"nar","t":"เช้าวันครบรอบ ตีห้าตรง พลอยยืนรอหน้าค่าย ถือนาฬิกาจับเวลาเรือนเก่าของพ่อ","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"วิ่งรอบวัดด้วยกันหนึ่งรอบ พี่จับเวลาทุกปี จะได้รู้ว่าเราวิ่งไปด้วยกันได้เร็วขึ้นแค่ไหน"},{"choice":[{"t":"วิ่งเคียงข้างเธอจนจบรอบ","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ช้ากว่าปีที่แล้วสามวินาที …แต่ไม่มีใครทิ้งใคร ดีกว่าปีไหน ๆ"}]},{"t":"แซงเธอโค้งสุดท้าย","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…เก่งขึ้น ใครสอน พี่สอนเอง ช่างเถอะ ภูมิใจ"}]}]}],[{"n":"nar","t":"วันครบรอบ พลอยนั่งพันมือให้คุณบนม้านั่งหน้ายิม แล้วยื่นมือตัวเองมาให้คุณพันกลับ เหมือนที่ทำทุกปี","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"ผ้าคู่ใหม่ของปีนี้ ปักชื่อเราสองคนไว้ในผืนเดียวกัน …ทุกปีพี่ย้ายชื่อให้ใกล้กันขึ้นอีกนิด"},{"choice":[{"t":"พันมือให้เธออย่างตั้งใจทีละรอบ","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"แน่นพอดี …ไม่ต้องให้พี่สอนแล้ว"}]},{"t":"ถามว่าอีกกี่ปีชื่อจะชนกัน","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"อีกไม่กี่ปี …แล้วพี่ก็จะปักซ้อนกันไปเลย"}]}]}],[{"n":"nar","t":"วันครบรอบ พลอยพาคุณไปยิมเงียบ ๆ ตอนดึก ไฟเปิดแค่ดวงเดียวเหนือเวที","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"สปาร์กันหนึ่งยก ไม่นับคะแนน ไม่จับเวลา จนกว่าใครจะหัวเราะก่อน"},{"choice":[{"t":"หัวเราะก่อนตั้งแต่ยังไม่ทันยกการ์ด","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…แพ้เร็วที่สุดในประวัติศาสตร์ …พี่ก็หัวเราะตามแล้ว เสมอ"}]},{"t":"สปาร์จริงจังจนพลอยหัวเราะก่อน","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"หน้าตอนคุณตั้งใจมันตลกเกินไป …ยอมแพ้ ปีนี้คุณชนะ"}]}]}]],"fah":[[{"n":"nar","t":"วันครบรอบ ฟ้าบีบแตรมอเตอร์ไซค์ของยายสามครั้งหน้าค่าย เหมือนทุกปี","bg":"camp"},{"n":"fah","f":"pout","l":"casual","t":"ขึ้นมา! ร้านไส้กรอก! ประเพณี! ไม่ได้จำวันครบรอบนะ! แค่หิว!"},{"choice":[{"t":"ขอเป็นคนขี่ ให้เธอซ้อนท้าย","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ก็ได้! ซ้อนท้ายเฉพาะวันนี้! …ทุกปีก็เป็นวันนี้อยู่ดีนั่นแหละ"}]},{"t":"แซวว่าวันนี้วันครบรอบนี่","b":2,"then":[{"n":"fah","f":"angry","l":"casual","t":"ใครจะไปจำ! …ปฏิทินในห้องฟ้าวงไว้สีแดงเฉย ๆ บังเอิญ!"}]}]}],[{"n":"nar","t":"วันครบรอบ ยายโทรเรียกทั้งคู่ไปกินข้าวที่บ้านริมน้ำ บนโต๊ะมีแกงฮังเลหม้อใหญ่ เหมือนทุกปี","bg":"river"},{"n":"npc","who":"ยายของฟ้า","t":"ปีนี้กี่ปีแล้วลูก ยายนับไม่ทันแล้ว"},{"n":"fah","f":"flustered","l":"casual","t":"ไม่ได้นับ! …ก็นับ! แต่ไม่บอก!"},{"choice":[{"t":"บอกยายว่าอยากให้ยายนับต่อไปอีกนาน ๆ","b":3,"then":[{"n":"npc","who":"ยายของฟ้า","t":"งั้นยายต้องอยู่นาน ๆ แล้วสิ …ตกลง ยายจะอยู่"}]},{"t":"ตักแกงให้ยายกับฟ้าก่อน","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"ทำแบบนี้ทุกปี ยายเลยชอบนายมากกว่าฟ้าแล้วมั้ง"}]}]}],[{"n":"nar","t":"วันครบรอบ ฟ้าขี่มอเตอร์ไซค์ของยายพาคุณไปจุดชมวิวบนดอยตอนพระอาทิตย์ตก ที่เดียวกับที่ยายเคยพาฟ้ามาตอนเด็ก","bg":"mountain"},{"n":"fah","f":"happy","l":"casual","t":"ทุกปีฟ้าจะมาตะโกนตรงนี้! ปีนี้ตะโกนด้วยกัน! ห้ามเขิน!"},{"choice":[{"t":"ตะโกนชื่อฟ้าให้ดังที่สุด","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ตะโกนชื่อฟ้าทำไม! ทั้งดอยได้ยินหมดแล้ว! …ตะโกนอีกที!"}]},{"t":"ตะโกนขอบคุณยาย","b":2,"then":[{"n":"fah","f":"sad","l":"casual","t":"…ยายได้ยินแน่ บ้านยายอยู่ตีนดอยนี่เอง"}]}]}]]};
// ---------- v1.90.17 (Man): rewards for both routes ----------
/* One love = depth: a private festival loop with the one you chose, a Valentine of your own, four anniversaries (13 / 26 / 52 / 104 weeks),
   a title + fight perk at one year and her own ending. Harem = breadth: the group loop, a first-anniversary photo, a scene when all five are
   together, a team title + perk and a group ending. Seeing two people without a harem earns neither.
   "One love" = she has been the only one since a given day (G.mono={id,abs}); the clock restarts if you see someone else in between. */
function monoSync(G){const P=partners(G);if(G.harem||P.length!==1||rgLovN(G)||!isLov(G,P[0])){if(G.mono)delete G.mono;return null;}
  if(!G.mono||G.mono.id!==P[0])G.mono={id:P[0],abs:absWeek(G)};return G.mono;}
const monoOf=G=>{const m=monoSync(G);return m?m.id:null;};
const monoWk=G=>{const m=monoSync(G);return m?absWeek(G)-m.abs:-1;};
/* saves from before v1.90.17: a single lover counts from the day you got together */
function monoFix(G){if(G.monoInit)return;G.monoInit=1;const P=partners(G);if(!G.harem&&P.length===1&&isLov(G,P[0])){const w=(G.lovWk||{})[P[0]];G.mono={id:P[0],abs:w!=null?w:absWeek(G)};}}
const rwSteps=(arr,id)=>(arr||[]).map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(o.b&&id)add(G2,id,"bond",o.b);},then:rwSteps(o.then,id)}))}:x);
const monoHere=(G,id)=>!!id&&!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id);
/* the private festival loop — same weeks as the harem loop; from the second year she says one line about last time */
const MONO_FEST_WK=[["sports",25,"sportsday"],["loy",27,"loy_night"],["newyear",33,"newyear"],["songkran",48,"songkran"]];
const MONO_FEST2={"kati":{"sports":[{"n":"nar","t":"กีฬาสีปีนี้ ค่ายศิริชัยลงชักเย่อ กะทิยืนหัวเชือก แล้วหันมาเรียกคุณไปยืนท้ายเชือกเป็นหลักให้","bg":"sportsday"},{"n":"kati","f":"happy","l":"casual","t":"ปู่บอกว่าคนท้ายเชือกสำคัญที่สุดค่ะ ไม่ต้องดึงแรง แค่ห้ามปล่อย"},{"n":"nar","t":"เชือกตึงจนมือร้อน ฝั่งพยัคฆ์ทองค่อย ๆ ลากทีมคุณไปทีละคืบ"},{"choice":[{"t":"ร้องให้ทุกคนดึงพร้อมกันตามจังหวะกลองแขก","b":3,"then":[{"n":"nar","t":"ทีมศิริชัยดึงพร้อมกันสามจังหวะ เชือกไถลกลับมาฝั่งคุณจนธงข้ามเส้น"},{"n":"kati","f":"happy","l":"casual","t":"ชนะแล้ว! …ปู่คะ ปีนี้มีคนจับท้ายเชือกให้หนูแล้ว"}]},{"t":"กอดเชือกไว้แน่น ไม่ยอมปล่อยแม้จะลื่นไถล","b":2,"then":[{"n":"nar","t":"ทีมแพ้ แต่คุณยังกอดเชือกอยู่ตอนกรรมการเป่านกหวีดจบ"},{"n":"kati","f":"happy","l":"casual","t":"ไม่ปล่อยจริง ๆ ด้วย …หนูขอแค่นี้แหละค่ะ"}]}]},{"n":"nar","t":"ฝ่ามือคุณแดงเป็นรอยเชือก กะทิเอาผ้าเย็นมาพันให้ทีละนิ้ว"}],"loy":[{"n":"nar","t":"ปีนี้กะทิไม่ซื้อกระทง เธอนั่งพับใบตองจากต้นกล้วยหลังค่าย ทำสองใบ แบบที่ปู่สอน","bg":"loy_night"},{"n":"kati","f":"flustered","l":"casual","t":"ใบใหญ่ของปู่ ใบเล็กของ… เราค่ะ ปู่บอกว่ากระทงคู่ต้องลอยไปทางเดียวกัน"},{"n":"nar","t":"สองใบลอยออกไป ใบเล็กหมุนวนอยู่ตรงท่าน้ำ ไม่ยอมไปไหน"},{"choice":[{"t":"ใช้มือวักน้ำส่งใบเล็กตามไปติดใบใหญ่","b":3,"then":[{"n":"nar","t":"ใบเล็กลอยไปชนใบใหญ่ แล้วลอยติดกันไปจนลับตา"},{"n":"kati","f":"happy","l":"casual","t":"ปู่รับไว้แล้วค่ะ ปู่ชอบจูงมือหนูข้ามถนนแบบนี้แหละ"}]},{"t":"ปล่อยให้มันวนอยู่แบบนั้น","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"มันคงอยากอยู่ใกล้ ๆ เราก่อนค่ะ ไม่เป็นไร ปู่รอได้"}]}]},{"n":"nar","t":"เทียนในกระทงใบเล็กดับตอนเที่ยงคืน แต่กะทิยังนั่งมองท่าน้ำอยู่"}],"newyear":[{"n":"nar","t":"คืนข้ามปี กะทิพาคุณขึ้นที่นั่งวีไอพีของค่ายบนหลังคา ในมือมีผ้าพันมือใหม่ม้วนหนึ่งกับปากกาเมจิก","bg":"newyear"},{"n":"kati","f":"happy","l":"casual","t":"ปู่ชอบเขียนสิ่งที่อยากทำปีหน้าลงบนผ้าพันมือค่ะ พันแล้วชกจนผ้าขาด เรื่องนั้นจะเป็นจริง"},{"n":"kati","f":"flustered","l":"casual","t":"หนูเขียนของหนูแล้ว …ห้ามแอบอ่านนะคะ"},{"choice":[{"t":"เขียนของตัวเองลงผ้าอีกข้าง แล้วพันให้เธอทั้งสองข้าง","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"ทั้งสองข้างเลยเหรอคะ… งั้นปีนี้หนูต้องชกให้ผ้าขาดเร็ว ๆ"},{"n":"nar","t":"พลุดอกแรกแตก กะทิชกลมสองที แล้วหัวเราะ"}]},{"t":"แอบอ่านของเธอตอนพลุแตก","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"ผู้จัดการ! …อ่านแล้วห้ามพูดนะคะ เพราะมันเป็นชื่อคุณ"}]}]},{"n":"nar","t":"ปีใหม่มาถึงพร้อมเสียงพลุทั้งอำเภอ ผ้าพันมือสองม้วนวางอยู่บนตักกะทิ"}],"songkran":[{"n":"nar","t":"สงกรานต์และวันเกิดกะทิ เธอขอให้คุณไปรดน้ำดำหัวครูแดงกับป้าแดงด้วยกัน สองคนที่เลี้ยงเธอต่อจากปู่","bg":"songkran"},{"n":"kati","f":"flustered","l":"casual","t":"ปีนี้หนูอยากไปรดน้ำแบบเป็นคู่ค่ะ …ไม่รู้ว่าครูกับป้าจะว่าไง"},{"n":"npc","who":"ป้าแดง","t":"มาเป็นคู่แล้วเหรอ ป้ารอดูวันนี้มาตั้งแต่หนูยังพันมือเองไม่เป็น"},{"choice":[{"t":"ขอพรครูแดงกับป้าแดงให้ดูแลกะทิได้ดีเท่าที่ทั้งสองคนเคยดูแล","b":3,"then":[{"n":"coach","t":"…ดีเท่าข้าไม่พอ ต้องดีกว่าข้า ไอ้ชัยมันฝากไว้"},{"n":"kati","f":"sad","l":"casual","t":"ครูคะ… ครูไม่เคยพูดชื่อปู่ต่อหน้าหนูเลย"}]},{"t":"แอบสาดน้ำใส่กะทิหลังรดน้ำเสร็จ","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"ผู้จัดการ! วันเกิดหนูนะ! …งั้นหนูเอาคืน!"},{"n":"nar","t":"ครูแดงส่ายหัว ป้าแดงหัวเราะจนน้ำอบหก"}]}]},{"n":"nar","t":"เย็นนั้นป้าแดงทำขนมครกวันเกิดให้กะทิ ปักเทียนหนึ่งเล่ม แล้วเผื่อจานให้คุณอีกจาน"}]},"mali":{"sports":[{"n":"nar","t":"กีฬาสีปีนี้ มะลิไม่ได้ลงแข่ง เธอเป็นเชียร์ลีดเดอร์ของค่าย พู่เชียร์ทำจากถุงพลาสติกสีแดงตัดเป็นเส้น","bg":"sportsday"},{"n":"mali","f":"happy","l":"casual","t":"ศิริชัยสู้ ๆ~! ผู้จัดการ มาเต้นด้วยกัน! ท่าที่สามมะลิคิดเอง!"},{"n":"nar","t":"ท่าที่สามคือหมุนตัวแล้วชี้ฟ้า ทั้งอัฒจันทร์หันมามอง"},{"choice":[{"t":"เต้นท่าที่สามตามเต็มที่ ไม่สนใครมอง","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"เก่งมากค่า! คนเชียร์พยัคฆ์ทองยังเต้นตามเลย!"},{"n":"nar","t":"ปีนั้นค่ายศิริชัยได้รางวัลกองเชียร์ยอดเยี่ยมเป็นครั้งแรก"}]},{"t":"ถือพู่เชียร์ให้แทน ยืนเชียร์อยู่ข้างหลัง","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ยืนข้างหลังมะลิก็ได้ค่ะ~ มะลิรู้ว่ามีคนอยู่ตรงนั้น"}]}]},{"n":"nar","t":"พู่เชียร์ถุงพลาสติกขาดไปครึ่งหนึ่ง มะลิเก็บเศษไว้ในกระเป๋าทุกเส้น"}],"loy":[{"n":"nar","t":"มะลิวิดีโอคอลกลับบ้านที่ไชยาก่อนลอยกระทง น้อง ๆ ถือกระทงขนมปังรอหน้าจอ","bg":"loy_night"},{"n":"mali","f":"happy","l":"casual","t":"ปีนี้ลอยพร้อมกันค่ะ ไชยากับที่นี่ นับหนึ่งสองสามแล้วปล่อยพร้อมกัน!"},{"n":"nar","t":"น้องคนเล็กปล่อยก่อนนับถึงสาม มะลิหัวเราะจนโทรศัพท์สั่น"},{"choice":[{"t":"ถือโทรศัพท์ให้ ส่วนมะลิลอยกระทงของเธอเอง","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"เห็นไหมคะ~ กระทงสองบ้านลอยไปพร้อมกัน ถึงจะคนละแม่น้ำก็ตาม"},{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"พี่ผู้จัดการปีหน้ามาลอยที่ไชยานะ!"}]},{"t":"ลอยกระทงของคุณพร้อมน้อง ๆ ในจอ","b":2,"then":[{"n":"npc","who":"น้อง ๆ ของมะลิ","t":"กระทงพี่ผู้จัดการเบี้ยว!"},{"n":"mali","f":"happy","l":"casual","t":"เบี้ยวแต่ลอยได้ค่ะ เหมือนมะลิ"}]}]},{"n":"nar","t":"สายตัดตอนสามทุ่ม แต่มะลิยังยิ้มอยู่จนถึงเที่ยงคืน"}],"newyear":[{"n":"nar","t":"คืนข้ามปี มะลิยกถาดขนมครกมาที่ม้านั่งหลังค่าย สิบสองหลุม หลุมละหนึ่งคำอธิษฐาน","bg":"newyear"},{"n":"mali","f":"happy","l":"casual","t":"แม่สอนค่ะ~ กินหนึ่งหลุม ขอหนึ่งเรื่อง สิบสองหลุมก็สิบสองเดือน"},{"n":"mali","f":"flustered","l":"casual","t":"มะลิแบ่งให้ผู้จัดการหกหลุม …หลุมสุดท้ายกินพร้อมกันนะคะ"},{"choice":[{"t":"ขอทุกหลุมให้มะลิ","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…ทั้งหกหลุมเลยเหรอคะ งั้นปีนี้มะลิได้สิบแปดคำอธิษฐาน เกินปีไปแล้ว!"}]},{"t":"ขอให้หลังคาบ้านที่ไชยาไม่รั่วอีก","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"ฮ่า ๆ ขอเรื่องหลังคาเหรอคะ …ขอบคุณนะคะ มะลิขอข้อนี้ทุกปีเหมือนกัน"}]}]},{"n":"nar","t":"หลุมสุดท้ายแตกครึ่งพอดี เที่ยงคืนตรงกับคำสุดท้าย"}],"songkran":[{"n":"nar","t":"สงกรานต์ มะลิถือขันดินสอพองรออยู่หลังประตู แล้วป้ายหน้าคุณเป็นลายก่อนจะทันพูดสวัสดี","bg":"songkran"},{"n":"mali","f":"happy","l":"casual","t":"ลายนี้แปลว่า 'ของมะลิ' ค่ะ~ ใครเห็นต้องรู้!"},{"n":"nar","t":"ทั้งวันมีคนชี้หน้าคุณแล้วหัวเราะ ครูแดงถามว่าโดนแมวข่วนเหรอ"},{"choice":[{"t":"ป้ายดินสอพองบนแก้มมะลิเป็นลายเดียวกัน","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…ลายเดียวกันเลยเหรอคะ ทั้งตลาดก็รู้หมดสิว่าเราสองคน…"},{"n":"nar","t":"มะลิไม่ล้างหน้าจนถึงค่ำ"}]},{"t":"สาดน้ำล้างหน้าตัวเองแล้ววิ่งหนี","b":2,"then":[{"n":"mali","f":"pout","l":"casual","t":"ล้างทำไมคะ! มะลิป้ายใหม่ก็ได้!"},{"n":"nar","t":"มะลิไล่ตามถือขันดินสอพองไปทั่วค่าย"}]}]},{"n":"nar","t":"ค่ำนั้นมะลิส่งรูปหน้าคุณเปื้อนดินสอพองไปที่บ้านไชยา พร้อมสติกเกอร์หัวใจยี่สิบอัน"}]},"rin":{"sports":[{"n":"nar","t":"กีฬาสีปีนี้ รินนั่งหลังเต็นท์ค่ายพร้อมแล็ปท็อป จัดลำดับนักวิ่งผลัดใหม่สี่สิบรอบก่อนแข่ง","bg":"sportsday"},{"n":"rin","f":"pout","l":"casual","t":"ตามข้อมูล คุณควรวิ่งไม้สุดท้าย เพราะคุณช้าที่สุด จะได้ไม่มีใครต้องวิ่งตามคุณ"},{"n":"rin","f":"flustered","l":"casual","t":"…และฉันจะยืนรอที่เส้นชัยค่ะ"},{"choice":[{"t":"วิ่งไม้สุดท้ายสุดแรงไปหาริน","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"คุณวิ่งเร็วกว่าที่ข้อมูลบอก 1.8 วินาทีค่ะ …ตัวแปรใหม่คือฉันยืนอยู่ตรงนี้"}]},{"t":"ขอเปลี่ยนไปวิ่งไม้แรกแทน","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"ลำดับที่สี่สิบเอ็ดค่ะ …ก็ได้ ฉันจะย้ายไปยืนที่จุดส่งไม้แทน"}]}]},{"n":"nar","t":"ทีมศิริชัยได้ที่สอง รินจดผลลงแล็ปท็อป แล้วพิมพ์ต่อท้ายว่า 'ไม่สำคัญ'"}],"loy":[{"n":"nar","t":"คืนลอยกระทง รินถือกระดาษกราฟมาด้วย เธอคำนวณทิศทางน้ำไว้แล้วว่ากระทงจะลอยไปทางไหน","bg":"loy_night"},{"n":"rin","f":"happy","l":"casual","t":"ตามแบบจำลอง กระทงของเราจะไปติดกอผักตบชวาที่ระยะสิบสองเมตรค่ะ"},{"n":"rin","f":"flustered","l":"casual","t":"…ฉันอยากรู้ว่าถ้าไม่คำนวณ มันจะไปไหน"},{"choice":[{"t":"พับกระดาษกราฟเป็นเรือ แล้วลอยไปพร้อมกระทง","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"…แบบจำลองของฉันกำลังลอยไปกับกระทง ฉันไม่รู้แล้วว่ามันจะไปไหน …ดีจังค่ะ"}]},{"t":"ช่วยรินดูว่าการคำนวณถูกไหม","b":2,"then":[{"n":"nar","t":"กระทงไปติดผักตบชวาที่ระยะสิบสองเมตรพอดี"},{"n":"rin","f":"sad","l":"casual","t":"…ถูกค่ะ แต่ฉันแอบหวังให้ผิด"}]}]},{"n":"nar","t":"ขากลับ รินไม่หยิบแล็ปท็อปขึ้นมาเลยสักครั้ง"}],"newyear":[{"n":"nar","t":"คืนข้ามปี รินนั่งจับเวลาระหว่างพลุแต่ละลูก จดลงสมุดปกดำ","bg":"newyear"},{"n":"rin","f":"happy","l":"casual","t":"เฉลี่ยลูกละสี่วินาทีค่ะ ยกเว้นตอนเที่ยงคืนที่ทุกคนจุดพร้อมกัน ข้อมูลพังหมด"},{"n":"rin","f":"flustered","l":"casual","t":"…ฉันชอบตอนที่ข้อมูลพังแบบนี้ค่ะ"},{"choice":[{"t":"ปิดสมุดให้ แล้วชวนนับถอยหลังออกเสียง","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"สาม… สอง… หนึ่ง… …ฉันไม่ได้จดเลยค่ะ ปีนี้เริ่มต้นแบบไม่มีข้อมูล"}]},{"t":"ช่วยจับเวลาด้วยอีกคน","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"สองคนจับ ค่าคลาดเคลื่อนลดลงครึ่งหนึ่งค่ะ …ทำทุกปีเลยนะ"}]}]},{"n":"nar","t":"หน้าแรกของปีในสมุดปกดำมีแต่วันที่ ที่เหลือว่างไว้"}],"songkran":[{"n":"nar","t":"สงกรานต์ปีนี้ รินยอมออกมาเล่นน้ำ เธอใส่สมุดปกดำในถุงกันน้ำสามชั้นห้อยคอไว้","bg":"songkran"},{"n":"rin","f":"flustered","l":"casual","t":"ความเสี่ยงที่สมุดจะเปียกคือศูนย์ค่ะ ส่วนความเสี่ยงที่ฉันจะเปียกคือร้อยเปอร์เซ็นต์"},{"n":"nar","t":"ภายในห้านาที รินเปียกทั้งตัว แว่นเป็นฝ้า และหัวเราะเสียงดังที่สุดที่คุณเคยได้ยิน"},{"choice":[{"t":"เช็ดแว่นให้ แล้วสาดน้ำต่อ","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"…คุณเช็ดแว่นแล้วสาดน้ำใส่ทันที ตรรกะนี้ไม่มีเหตุผลเลยค่ะ …อีกรอบ!"}]},{"t":"ยืมถุงกันน้ำใส่โทรศัพท์ตัวเองด้วย","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"ถุงที่สามเป็นถุงสำรองค่ะ …ก็ได้ ฉันเตรียมมาเผื่อคุณอยู่แล้ว"}]}]},{"n":"nar","t":"สมุดปกดำแห้งสนิท แต่หน้าล่าสุดมีรอยหยดน้ำหนึ่งหยด รินบอกว่าจะไม่ลบ"}]},"ploy":{"sports":[{"n":"nar","t":"กีฬาสีปีนี้มีรายการวิ่งผู้ปกครอง พลอยลากคุณไปลงด้วยกันโดยไม่ถาม","bg":"sportsday"},{"n":"ploy","f":"happy","l":"casual","t":"พี่ไม่ใช่ผู้ปกครองใคร แต่คนจัดเห็นหน้าพี่แล้วก็ไม่กล้าห้าม"},{"n":"ploy","f":"pout","l":"casual","t":"ห้ามออมมือให้พี่ แพ้เพราะออมมือพี่โกรธกว่าแพ้จริง"},{"choice":[{"t":"วิ่งเต็มที่ แล้วแพ้ไปหนึ่งช่วงตัว","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ดี เต็มที่จริง พี่ดูออก …ปีหน้าเหลือครึ่งช่วงตัวนะ"},{"n":"nar","t":"ลูกคนจัดงานวิ่งมาขอลายเซ็นพลอย เธอเซ็นชื่อคุณต่อท้ายด้วย"}]},{"t":"แกล้งสะดุดตอนใกล้เส้นชัยให้เธอชนะขาด","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"…สะดุดตรงไหน พื้นเรียบ"},{"n":"ploy","f":"happy","l":"casual","t":"ปีหน้าวิ่งใหม่ คราวนี้พี่จับตาดูขาคุณตลอดทาง"}]}]},{"n":"nar","t":"เหรียญผู้ปกครองดีเด่นเป็นพลาสติกสีทอง พลอยห้อยไว้ในห้องข้างเหรียญจริงทุกเหรียญ"}],"loy":[{"n":"nar","t":"คืนลอยกระทง พลอยทำกระทงใบเล็ก ใส่เศษผ้ารัดเข่าเก่าของพ่อลงไปด้วย","bg":"loy_night"},{"n":"ploy","f":"sad","l":"casual","t":"เข่าพ่อปวดทุกหน้าหนาว พ่อไม่เคยบ่น แต่พี่ได้ยินเสียงพ่อลุกจากเก้าอี้ช้าลงทุกปี"},{"n":"ploy","f":"flustered","l":"casual","t":"ลอยเคราะห์ให้พ่อ …ช่วยพี่จุดเทียนหน่อย มือพี่สั่น"},{"choice":[{"t":"จุดเทียน แล้วโทรหาพ่อพลอยตรงนั้นเลย","b":3,"then":[{"n":"npc","who":"พ่อของพลอย","t":"…ลอยกระทงให้เข่าพ่อเหรอ เด็กบ้า …ปีนี้พ่อจะลองไปหาหมอดูก็ได้"},{"n":"ploy","f":"happy","l":"casual","t":"พ่อยอมไปหาหมอ! สามปีพี่พูดไม่สำเร็จ คุณโทรครั้งเดียว"}]},{"t":"จุดเทียน แล้วจับมือเธอไว้จนกระทงลับตา","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…มือไม่สั่นแล้ว ขอบใจ"}]}]},{"n":"nar","t":"กระทงใบเล็กลอยไปทางเหนือ ทางเดียวกับโคราช พลอยบอกว่าบังเอิญ"}],"newyear":[{"n":"nar","t":"หนึ่งมกราคม ปีใหม่และวันเกิดพลอย ปีนี้คุณจองโต๊ะร้านอาหารไว้ ป้ายบนเค้กเขียนว่า 'สุขสันต์วันเกิด' ไม่มีคำว่าปีใหม่","bg":"night"},{"n":"ploy","f":"surprised","l":"casual","t":"…เค้กวันเกิดที่ไม่มีคำว่าปีใหม่ พี่ไม่เคยได้เลยตั้งแต่จำความได้"},{"n":"ploy","f":"flustered","l":"casual","t":"ทุกปีคนจะพูดว่า 'สวัสดีปีใหม่ แล้วก็วันเกิดด้วยนะ' พี่เป็นของแถมของปีใหม่มาตลอด"},{"choice":[{"t":"ร้องเพลงวันเกิดเสียงดังทั้งร้าน","b":3,"then":[{"n":"nar","t":"ทั้งร้านร้องตาม โต๊ะข้าง ๆ ส่งน้ำแข็งใสมาให้หนึ่งถ้วย"},{"n":"ploy","f":"flustered","l":"casual","t":"…พอแล้ว! …ร้องอีกรอบก็ได้ ห้ามบอกใคร"}]},{"t":"ยื่นของขวัญชิ้นเล็ก ไม่พูดอะไร","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"เงียบ ๆ แบบนี้แหละ พี่ชอบที่สุด"}]}]},{"n":"nar","t":"ปีนี้พลอยเป่าเทียนวันเกิดก่อนพลุปีใหม่ดอกแรกจะแตกห้านาที"}],"songkran":[{"n":"nar","t":"สงกรานต์ พลอยถือขันเงินใบเก่าของพ่อมาจากโคราช รอยบุบที่ขอบมีมาตั้งแต่ก่อนพลอยเกิด","bg":"songkran"},{"n":"ploy","f":"happy","l":"casual","t":"พ่อใช้ขันนี้รดน้ำให้พี่ทุกปีจนพี่สิบแปด ปีนี้พี่อยากใช้รดให้คุณบ้าง"},{"n":"nar","t":"น้ำอบจากขันเงินเย็นกว่าที่คิด พลอยรดลงมือคุณช้า ๆ อย่างตั้งใจ"},{"choice":[{"t":"รับขัน แล้วรดน้ำกลับให้เธอด้วยขันเดียวกัน","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ครั้งแรกในรอบสิบปีที่มีคนใช้ขันนี้รดให้พี่ …มือคุณสั่นนะ"},{"n":"ploy","f":"happy","l":"casual","t":"ปีหน้าเราผลัดกันนะ ขันเดียว สองคน"}]},{"t":"ขอพรจากพลอยเพราะเธอแก่กว่า","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"…อีกแล้วเรื่องแก่กว่า! …ก็ได้ ขอให้วิ่งขึ้นเขาทันพี่สักที"}]}]},{"n":"nar","t":"ขันเงินวางอยู่บนหิ้งในห้องพลอยหลังจากวันนั้น ไม่กลับไปโคราชอีก"}]},"fah":{"sports":[{"n":"nar","t":"กีฬาสีปีนี้มีวิ่งกลิ้งยางรถ ฟ้าเลือกยางเส้นใหญ่ที่สุด แล้วโยนเส้นเล็กให้คุณ","bg":"sportsday"},{"n":"fah","f":"happy","l":"casual","t":"แข่งกัน! ใครถึงก่อนได้เลือกร้านไส้กรอกคืนนี้!"},{"n":"nar","t":"ยางของฟ้ากลิ้งออกนอกลู่ไปชนเต็นท์ อบต. สองรอบ"},{"choice":[{"t":"หยุดรอ แล้วช่วยฟ้าเข็นยางเข้าเส้นชัยด้วยกัน","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ทำไมไม่วิ่งเข้าไปก่อน! นายชนะอยู่แล้ว! …ร้านไส้กรอกเลือกด้วยกันก็ได้!"}]},{"t":"วิ่งเข้าเส้นชัยก่อน","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"ชนะก็ได้! คืนนี้นายเลือก! แต่ฟ้าสั่งไส้กรอกเพิ่มสองไม้!"}]}]},{"n":"nar","t":"เต็นท์ อบต. ส่งยางเส้นใหญ่คืนพร้อมใบเตือนเป็นลายลักษณ์อักษร ฟ้าเก็บไว้เป็นที่ระลึก"}],"loy":[{"n":"nar","t":"คืนลอยกระทง ฟ้าทำกระทงจากใบตองเป็นรูปเสือ หูเบี้ยว หางยาวเกิน","bg":"loy_night"},{"n":"fah","f":"pout","l":"casual","t":"ห้ามหัวเราะ! มันคือเสือ! ยายบอกว่าเสือแปลว่าปกป้อง ฟ้าลอยไปปกป้องยายบ้าง"},{"n":"nar","t":"กระทงเสือลอยออกไป หางใบตองค่อย ๆ หลุดไปทางหนึ่ง ตัวเสือไปอีกทาง"},{"choice":[{"t":"บอกว่าหางกับตัวไปปกป้องยายคนละด้าน","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"จริงด้วย! ปกป้องสองทาง! ฟ้าตั้งใจทำแบบนี้ตั้งแต่แรก!"}]},{"t":"ช่วยทำกระทงเสือใบใหม่ให้หางติดแน่น","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ใบที่สองหางติดแน่นแต่หัวหลุด! นายพับไม่เป็นเหมือนฟ้าเลย!"}]}]},{"n":"nar","t":"ฟ้าเฝ้าท่าน้ำจนเทียนดวงสุดท้ายดับ แล้วบอกว่าไม่ได้ร้องไห้ ควันเข้าตา"}],"newyear":[{"n":"nar","t":"คืนข้ามปี ฟ้ามาเคาะประตูห้องคุณตอนห้าทุ่ม ถือหูฟังกันเสียงสองอัน","bg":"newyear"},{"n":"fah","f":"flustered","l":"casual","t":"ปีนี้ฟ้าจะดูพลุ! ดูจริง ๆ! แต่ต้องใส่อันนี้ แล้วนายต้องจับมือฟ้าไว้ ห้ามปล่อย!"},{"n":"nar","t":"ดอกแรกแตก ฟ้าบีบมือคุณแน่นจนเล็บจิก แต่ไม่หลับตา"},{"choice":[{"t":"ถอดหูฟังข้างหนึ่งของตัวเอง เล่าให้ฟังว่าแต่ละดอกสีอะไร","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"ดอกนี้สีทอง ดอกนั้นสีแดง …สวยกว่าที่ฟ้าจำได้ตั้งเยอะเลย"}]},{"t":"นับถอยหลังพร้อมเธอทุกดอก","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"นับไปเรื่อย ๆ ก็ได้! พอรู้ว่ามันจะดังเมื่อไหร่ก็ไม่กลัวแล้ว! …นิดหน่อย"}]}]},{"n":"nar","t":"ปีนี้ฟ้าดูพลุจนดอกสุดท้าย เป็นครั้งแรกตั้งแต่เด็ก"}],"songkran":[{"n":"nar","t":"สงกรานต์ ฟ้าเอามอเตอร์ไซค์ของยายติดถังน้ำไว้ท้ายรถ แล้วขี่วนรอบตลาดโจมตีคนรู้จักทุกคน","bg":"songkran"},{"n":"fah","f":"happy","l":"casual","t":"ขึ้นมา! นายถือสายยาง ฟ้าขับ! ทีมรถถังน้ำ!"},{"n":"nar","t":"รอบที่สาม ครูแดงยืนรออยู่หน้าค่ายพร้อมสายยางดับเพลิงของ อบต."},{"choice":[{"t":"พุ่งเข้าหาครูแดงตรง ๆ","b":3,"then":[{"n":"nar","t":"ทั้งคู่เปียกจนมอเตอร์ไซค์ดับกลางลาน ครูแดงหัวเราะเสียงดังที่สุดของปี"},{"n":"fah","f":"happy","l":"casual","t":"แพ้! แต่สนุกที่สุดเลย! ปีหน้ารถถังน้ำต้องมีสองถัง!"}]},{"t":"บอกให้ฟ้าหักหลบเข้าซอย","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"หนีเหรอ! …ก็ได้ ครั้งนี้ยอมหนี ยายบอกว่าเสือฉลาดต้องรู้จังหวะ"}]}]},{"n":"nar","t":"ค่ำนั้นฟ้าเช็ดมอเตอร์ไซค์ของยายจนแห้งเงาวับ แล้วเรียกคุณมานั่งซ้อนท้ายบนรถที่จอดนิ่ง ๆ อยู่นาน"}]}};
const HAREM_Y3={"sports":{"open":"ปีนี้ทีมผู้จัดการสมัครแข่งวิ่งสามขาห้าคนกับผู้จัดการตรงกลาง ผูกขาติดกันทั้งแถว","close":"ทีมล้มสี่ครั้ง ลุกห้าครั้ง แล้วเข้าเส้นชัยเป็นทีมสุดท้าย คนดูทั้งสนามปรบมือให้ดังที่สุด","say":{"kati":"ซ้าย ขวา ซ้าย ขวา! หนูให้จังหวะเองค่ะ!","mali":"มะลิผูกเชือกเป็นโบสีชมพูทุกเส้นเลยค่า~","rin":"ความยาวช่วงก้าวเฉลี่ยของทีมไม่เท่ากันค่ะ เราจะล้มที่เมตรที่สิบสอง","ploy":"ล้มได้ แต่ต้องลุกพร้อมกัน กติกาพี่","fah":"เร็วกว่านี้! ทำไมทุกคนช้า! …อ้าว ฟ้าเป็นคนล้มเอง!"},"react":{"kati":"ล้มทีไรหนูหัวเราะทุกทีเลยค่ะ","mali":"โบสีชมพูยังอยู่ครบค่า","rin":"ล้มที่เมตรที่สิบสองจริงด้วยค่ะ ฉันทายถูก","ploy":"ทีมสุดท้ายที่ไม่มีใครปล่อยมือ พี่ภูมิใจกว่าได้ที่หนึ่ง","fah":"ปีหน้าแก้มือ! ฟ้าจะไม่ล้มคนแรก!"},"banter":[["kati","fah",[["kati","ฟ้าก้าวขาซ้ายตอนหนูบอกขวาทุกทีเลยนะคะ!"],["fah","ก็ขวาของกะทิคือซ้ายของฟ้า!"]]],["rin","mali",[["rin","มะลิ โบผูกเชือกทำให้ช่วงก้าวสั้นลงสามเซนติเมตร"],["mali","แต่น่ารักขึ้นสามสิบเปอร์เซ็นต์ค่ะ~"]]],["ploy","kati",[["ploy","กะทิ ให้จังหวะช้าลงอีกนิด"],["kati","พี่พลอยก้าวยาวเกินคนอื่นไปหนึ่งช่วงตัวแล้วค่ะ!"]]],["fah","rin",[["fah","ริน! ทำไมไม่บอกก่อนว่าจะล้ม!"],["rin","ฉันบอกแล้วค่ะ ตั้งแต่เมตรที่สอง"]]]],"ask":{"q":"ก่อนเส้นชัยสามเมตร ทุกคนล้มพร้อมกันเป็นครั้งที่ห้า แล้วหันมามองคุณที่อยู่ตรงกลาง","o":[{"t":"นับหนึ่งสองสาม แล้วลุกพร้อมกัน","r":"ทุกคนลุกพร้อมกันเป๊ะเป็นครั้งแรกของวัน แล้วก้าวข้ามเส้นชัยไปพร้อมกันหกขา"},{"t":"คลานเข้าเส้นชัยทั้งแถว","r":"ทุกคนคลานพร้อมกันหัวเราะไม่หยุด กรรมการนับว่าเข้าเส้นชัยถูกกติกา"}]}},"loy":{"open":"ปีนี้ทีมเช่าเรือหางยาวลำเล็ก ลอยกระทงกลางแม่น้ำ ห่างจากคนที่ท่าน้ำ","close":"เรือดับเครื่องลอยนิ่งกลางแม่น้ำ กระทงทุกใบล้อมเรือไว้เหมือนดวงดาว","say":{"kati":"หนูไม่เคยลอยกระทงจากกลางแม่น้ำเลยค่ะ เหมือนลอยอยู่กลางฟ้า","mali":"มะลิเอาขนมครกมาเผื่อคนขับเรือด้วยค่า~","rin":"เรือลำนี้รับน้ำหนักได้หกคนพอดีค่ะ ห้ามใครกินเพิ่ม","ploy":"ลมเย็นดี พี่ไม่ได้ขึ้นเรือมาตั้งแต่เด็ก","fah":"ฟ้าขอขับเรือ! …ไม่ได้เหรอ! …งั้นนั่งหัวเรือ!"},"react":{"kati":"ขอให้ปีหน้าได้มาลอยแบบนี้อีกค่ะ ทุกคนครบ","mali":"มะลิขอให้แม่น้ำนี้ไหลไปถึงไชยาค่า","rin":"คำอธิษฐานปีนี้ฉันไม่คำนวณค่ะ ขอเฉย ๆ","ploy":"พี่ขอให้ทุกคนตรงนี้ไม่ต้องรอใครอีก","fah":"ฟ้าขอให้ปีหน้าได้ขับเรือ!"},"banter":[["mali","rin",[["mali","รินคะ ขนมครกหนึ่งชิ้นหนักเท่าไหร่~"],["rin","สิบสองกรัมค่ะ เรือยังไหว กินได้อีกสามชิ้น"]]],["fah","ploy",[["fah","พี่พลอย ดูสิ ฟ้านั่งหัวเรือเหมือนกัปตัน!"],["ploy","กัปตันต้องไม่เอนตัวจนเรือเอียงนะ"]]],["kati","mali",[["kati","มะลิ เทียนของหนูดับแล้วค่ะ ขอต่อไฟหน่อย"],["mali","ต่อจากของมะลิเลยค่า~ ไฟเดียวกันจะได้ลอยไปด้วยกัน"]]],["rin","fah",[["rin","ฟ้า อย่าลุกยืนค่ะ จุดศูนย์ถ่วงเรือเปลี่ยน"],["fah","ฟ้าแค่จะโบกมือให้กระทง!"]]]],"ask":{"q":"คนขับเรือถามว่าจะให้ล่องกลับหรือลอยอยู่ตรงนี้ต่อ ทุกคนหันมามองคุณ","o":[{"t":"ลอยอยู่ตรงนี้ต่อจนเทียนดวงสุดท้ายดับ","r":"ไม่มีใครพูดอะไรอีกเลย แต่ไม่มีใครอยากกลับ"},{"t":"ล่องเรือตามกระทงไปช้า ๆ","r":"เรือลอยตามกระทงไปจนถึงโค้งแม่น้ำ ทุกคนโบกมือลากระทงพร้อมกัน"}]}},"newyear":{"open":"ปีใหม่ปีนี้ ทีมนั่งรถตู้ค่ายขึ้นดอยไปนับถอยหลังกลางทะเลหมอก นอนเต็นท์เดียวกันหมด","close":"เช้าวันที่หนึ่ง ทุกคนตื่นมาเห็นทะเลหมอกพร้อมกัน ไม่มีใครถ่ายรูปทัน เพราะมัวแต่มองหน้ากัน","say":{"kati":"หนาวมากเลยค่ะ ขอเข้ามานั่งตรงกลางได้ไหมคะ","mali":"มะลิเอาผ้าห่มมาหกผืนค่ะ~ คนละผืน ไม่ต้องแย่ง","rin":"อุณหภูมิตอนเที่ยงคืนจะต่ำสุดเก้าองศาค่ะ ฉันเตรียมถุงเท้าสองชั้น","ploy":"พี่ก่อไฟเอง ใครหนาวมานั่งใกล้ ๆ","fah":"พลุบนดอยเสียงเบากว่าข้างล่าง! ฟ้าไม่ต้องใส่หูฟังแล้ว!"},"react":{"kati":"ปีนี้หนูขอให้ทุกคนอุ่นแบบนี้ไปทั้งปีค่ะ","mali":"ผ้าห่มหกผืนกลายเป็นผืนเดียวแล้วค่า","rin":"ฉันไม่ได้จดอุณหภูมิตอนเที่ยงคืนค่ะ ลืม…","ploy":"ไฟยังไม่ดับ ปีนี้ก็คงไม่ดับเหมือนกัน","fah":"ฟ้าดูพลุครบทุกดอก! ไม่หลับตาเลย!"},"banter":[["ploy","fah",[["ploy","ฟ้า อย่าเอาไม้เขี่ยไฟเล่น"],["fah","ฟ้าช่วยให้ไฟแรงขึ้นไง!"]]],["rin","kati",[["rin","กะทิ เธอขยับเข้ามาใกล้ตรงกลางสิบเซนติเมตรทุกห้านาทีค่ะ"],["kati","รินก็จดได้ด้วยเหรอคะ! หนาวนี่!"]]],["mali","ploy",[["mali","พี่พลอยคะ ผ้าห่มผืนของพี่ มะลิขอแบ่งครึ่งนะคะ~"],["ploy","เอาไปทั้งผืนเลย พี่มีไฟ"]]],["fah","mali",[["fah","มะลิ! ขนมครกเหลือไหม!"],["mali","เหลือหกชิ้นค่า~ เผื่อตอนเช้าคนละชิ้น"]]]],"ask":{"q":"ห้านาทีก่อนเที่ยงคืน ไฟกองเล็กลง ทุกคนหันมาถามว่าปีนี้จะขออะไร","o":[{"t":"ขอให้ปีหน้าได้มานั่งตรงนี้อีก ครบทุกคน","r":"ทุกคนพยักหน้าพร้อมกันโดยไม่มีใครนัด"},{"t":"ขอให้เต็นท์ไม่รั่วตอนตีสาม","r":"ทุกคนหัวเราะ และตีสามเต็นท์ก็รั่วจริง"}]}},"songkran":{"open":"สงกรานต์ปีนี้ ทีมพาคุณกลับไปไชยาบ้านมะลิ เล่นน้ำทะเลแทนน้ำในถัง แล้วกินข้าวเย็นกับแม่มะลิ","close":"แม่ของมะลินับจานบนโต๊ะได้เจ็ดใบ แล้วยิ้มว่าบ้านนี้ไม่เคยอบอุ่นขนาดนี้มาก่อน","say":{"kati":"ทะเลไชยาน้ำอุ่นกว่าที่คิดเลยค่ะ!","mali":"ยินดีต้อนรับสู่บ้านมะลิค่า~ หลังคายังรั่วนิดหน่อยนะคะ","rin":"น้ำทะเลมีเกลือสามจุดห้าเปอร์เซ็นต์ค่ะ อย่าให้เข้าตา","ploy":"พี่ว่ายแข่งกับคลื่นไปแล้วสามรอบ คลื่นชนะทุกรอบ","fah":"ฟ้าสาดน้ำทะเลใส่ทุกคนแล้ว! เค็มกว่าน้ำถังเยอะ! ชอบ!"},"react":{"kati":"แม่ของมะลิทำแกงไตปลาอร่อยที่สุดในโลกเลยค่ะ","mali":"แม่ไม่ถามเรื่องชกมวยเลยค่ะ แม่แค่ตักข้าวให้ทุกคน","rin":"ฉันกินข้าวไปสามจานค่ะ ไม่จดด้วย","ploy":"แม่มะลิเรียกพี่ว่าลูกด้วย …พี่ไม่ได้ยินคำนี้นานแล้ว","fah":"ฟ้าช่วยล้างจานแล้ว! …แตกไปหนึ่งใบ ขอโทษค่ะแม่!"},"banter":[["mali","kati",[["mali","พี่กะทิคะ ห้องนอนแขกมีที่แค่สามคนนะคะ~"],["kati","งั้นนอนเรียงกันที่ระเบียงหมดเลยค่ะ ลมเย็นดี"]]],["fah","rin",[["fah","ริน! ลงน้ำสิ! ยืนจดอะไรอยู่!"],["rin","จดว่าฟ้าสาดน้ำใส่ฉันไปสิบเจ็ดครั้งแล้วค่ะ"]]],["ploy","mali",[["ploy","มะลิ หลังคาตรงไหนรั่ว พี่ซ่อมให้พรุ่งนี้"],["mali","พี่พลอย… มะลิจะร้องไห้แล้วนะคะ~"]]],["kati","ploy",[["kati","พี่พลอยว่ายแพ้คลื่นสามรอบ หนูเห็นนะคะ"],["ploy","คลื่นไชยามันโกง"]]]],"ask":{"q":"หลังข้าวเย็น แม่ของมะลิยื่นขันน้ำอบให้คุณ บอกว่าคนที่พาลูกสาวกลับบ้านต้องรดน้ำขอพรคนแรก","o":[{"t":"รดน้ำขอพรแม่มะลิ แล้วส่งขันต่อให้ทุกคน","r":"ทุกคนรดน้ำทีละคน แม่ของมะลิให้พรยาวกว่าทุกปี และเรียกทุกคนว่าลูก"},{"t":"ยื่นขันให้มะลิเป็นคนรดคนแรก","r":"มะลิรดน้ำลงมือแม่ แล้วกระซิบอะไรบางอย่าง แม่ของมะลิร้องไห้แล้วกอดลูกสาวนาน"}]}}};
for(const Y of HAREM_YEAR)if(HAREM_Y3[Y.k]&&Y.v.length<3)Y.v.push(HAREM_Y3[Y.k]);
const MEM_LINE={"years":{"kati":"ปีที่ {n} แล้วนะคะ หนูนับทุกปีเลย","mali":"{n} ปีแล้วค่ะ~ มะลิยังตื่นเต้นเหมือนปีแรกเลย","rin":"{n} ปีค่ะ ข้อมูลชุดนี้ยาวที่สุดที่ฉันเคยเก็บ","ploy":"{n} ปีแล้ว พี่ไม่เคยวิ่งขึ้นเขากับใครนานขนาดนี้","fah":"{n} ปีแล้ว! …อย่ายิ้มแบบนั้น ฟ้าจำได้เองแหละ!"},"belts":{"kati":"เข็มขัด {n} เส้นของหนู มีคุณยืนข้างเวทีทุกเส้นเลยค่ะ","mali":"เข็มขัด {n} เส้นแล้วค่ะ มะลิส่งรูปให้แม่ทุกเส้นเลย","rin":"ฉันได้เข็มขัด {n} เส้นค่ะ ทุกเส้นมีแผนของเราสองคน","ploy":"เข็มขัด {n} เส้นที่นี่ มีค่ากว่าทุกเส้นที่พยัคฆ์ทอง","fah":"เข็มขัด {n} เส้น! ยายต้องภูมิใจแน่!"},"team":"ทีมเราอยู่ด้วยกันมา {n} ปีแล้วนะ"};
/* v1.91.11: later years alternate two scenes per festival, and repeats carry a line from the save (years together / belts she won) */
const memLine=(G,id,n)=>{const y=Math.floor(Math.max(0,monoWk(G))/52),b=(G.honors||[]).filter(h=>h.id===id).length;
  const k=(n%2&&b)||!y?"belts":"years",v=k==="belts"?b:y;return v>0&&MEM_LINE[k][id]?{n:id,f:"happy",l:"casual",t:MEM_LINE[k][id].replace("{n}",v)}:null;};
function monoFestSteps(G,k){const id=monoOf(G);G.monoFestN=G.monoFestN||{};const key=id+"_"+k,n=G.monoFestN[key]||0,alt=n%2===1&&(MONO_FEST2[id]||{})[k],S=alt||(MONO_FEST[id]||{})[k];if(!S)return [];G.monoFestN[key]=n+1;G.lvEvAbs=absWeek(G);
  const out=rwSteps(S,id);if(n>1&&!alt&&(MONO_AGAIN[id]||{})[k])out.splice(1,0,{n:id,f:"happy",l:"casual",t:MONO_AGAIN[id][k]});const ml=n>0&&memLine(G,id,n);if(ml)out.splice(out.length-1,0,ml);
  out.push({fx:G2=>{add(G2,id,"bond",3);add(G2,id,"morale",4);}},{n:"nar",t:"ความสนิท +3 · กำลังใจ +4"});return out;}
/* anniversaries — real time (Man): counted from the day you got together (lovWk), at 3 months, 6 months, then every year.
   The label says the real count; the story scenes play in order (3 m → 6 m → 1 y → 2 y), then a yearly scene, two versions alternating.
   A save that loads late plays the latest one only if it passed in the last half year (3 months for the 3/6-month ones), otherwise waits for the next real date.
   A milestone that falls while you see someone else is celebrated late once you are hers alone again (same window). */
const ANNIV_STORY=[13,26,52,104],ANNIV_GAIN={13:[3,2],26:[4,3],52:[5,5],104:[6,4]};
const annRel=(G,id)=>{const w=(G.lovWk||{})[id];return absWeek(G)-(w!=null?w:(G.mono&&G.mono.id===id?G.mono.abs:absWeek(G)));};
const annMile=r=>r>=52?Math.floor(r/52)*52:r>=26?26:r>=13?13:0;
const annState=(G,id)=>{G.monoAnn=G.monoAnn||{};const A=G.monoAnn[id];if(A&&typeof A==="object"&&A.last!=null)return A;return G.monoAnn[id]={last:0,st:0};};
function annDue(G){const id=monoOf(G);if(!id||!MONO_ANNIV[id]||!monoHere(G,id))return null;if(absWeek(G)-(G.monoAnnAbs??-99)<3)return null;
  const r=annRel(G,id),m=annMile(r);if(!m||m<=annState(G,id).last||r-m>=(m>=52?26:13))return null;return m;}
function annSteps(G){const m=annDue(G),id=monoOf(G);if(m==null)return [];const A=annState(G,id);G.monoAnnAbs=absWeek(G);G.lvEvAbs=absWeek(G);
  if(m>=52&&A.st<2)A.st=2;else if(m===26&&A.st<1)A.st=1;const st=A.st,story=st<4;
  const g=story?ANNIV_GAIN[ANNIV_STORY[st]]:[4,3],S=story?MONO_ANNIV[id][ANNIV_STORY[st]]:MONO_YEARLY[id][(st-4)%MONO_YEARLY[id].length];
  A.last=m;A.st=st+1;
  const out=[{n:"nar",t:ANNIV_LBL[m]||ANNIV_LBL[52*40]},...rwSteps(S,id)];
  out.push({fx:G2=>{add(G2,id,"bond",g[0]);add(G2,id,"trust",g[1]);if(st>=2){G2.flags.mono1y=G2.flags.mono1y||{};if(G2.flags.mono1y[id]==null)G2.flags.mono1y[id]=absWeek(G2);}}},{n:"nar",t:ANNIV_NOTE2[g[0]+"/"+g[1]]});
  if(st===2&&!((G.flags.mono1y||{})[id]!=null))out.push({n:"nar",t:LOVE_TITLE.mono_get});return out;}
/* title + fight perk: one love — only her, a bigger edge · harem — everyone on the team, more the bigger the team */
function loveTitle(G,f){if(!G||!f||!f.id)return null;const fl=G.flags||{};
  if(!G.harem&&fl.mono1y&&fl.mono1y[f.id]!=null&&G.mono&&G.mono.id===f.id&&partners(G).length===1)return {k:"mono",t:LOVE_TITLE.mono_t,d:LOVE_TITLE.mono_d};
  if(G.harem&&fl.harem1y&&inHm(G,f.id))return {k:"harem",t:LOVE_TITLE.harem_t,d:LOVE_TITLE.harem_d};return null;}
/* v1.91.483 (Man: "a bonus that is not the same as the romance one"): romance sharpens her aim (accuracy); friendship keeps her going.
   A sworn friend in the ring: between-round recovery +3 and +25% EXP from a loss ("we learn from it together").
   Three or more sworn friends at camp ("ครอบครัวศิริชัย"): every camp fighter loses 15% less morale after a defeat. */
const pactCamp=G=>Object.keys(G.pact||{}).filter(k=>G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)&&!isLovAny(G,k)).length;
function friendPerk(f){const z={brk:0,lossXp:0,moraleLoss:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;
  if(isPact(G,f.id)&&!isLovAny(G,f.id)){z.brk=3;z.lossXp=.25;}if(pactCamp(G)>=3)z.moraleLoss=.15;return z;}
function friendTitle(G,f){if(!G||!f||!isPact(G,f.id)||isLovAny(G,f.id))return null;const fam=pactCamp(G)>=3;
  return {k:"pact",t:fam?"คู่หูมุมเวที · ครอบครัวศิริชัย":"คู่หูมุมเวที",d:"เมื่อเธอขึ้นชก ฟื้นแรงระหว่างยก +3 · แพ้แล้วได้ EXP เพิ่ม 25%"+(fam?" · เพื่อนแท้ในค่ายครบ 3 คน ทุกคนในค่ายกำลังใจตกจากการแพ้น้อยลง 15%":" · เพื่อนแท้ในค่ายครบ 3 คน ได้ฉายาครอบครัวศิริชัย")};}
function lovePerk(f){const z={prep:0,brk:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;const T=loveTitle(G,f);if(!T)return z;
  if(T.k==="mono"){z.prep=.03;z.brk=5;return z;}
  const o=hmList(G).filter(k=>k!==f.id&&G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)).length;z.prep=.0075+.0025*o;z.brk=1+.5*o;return z;} /* v1.91.32 (Man): the team perk stays below one love even with all five (1.75% / +3 vs 3% / +5) */
/* year end: her line every year (one love) · the group's lines (harem) · from year 5, the route's ending once (after a year on the route) */
function loveYearEnd(G,y){const fl=G.flags||{},id=monoOf(G);
  if(y>=5&&!fl.loveEnd){
    if(id&&MONO_FINALE[id]&&(fl.mono1y||{})[id]!=null)return [...rwSteps(MONO_FINALE[id],id),{fx:G2=>{G2.flags.loveEnd="mono_"+id;}}];
    if(G.harem&&fl.harem1y&&hmList(G).length>=2)return [...hmSteps(G,HAREM_FINALE),{fx:G2=>{G2.flags.loveEnd="harem";}}];}
  if(id&&LOVER_END[id])return LOVER_END[id];if(hmList(G).length>=2)return haremYearEnd(G);return [];}
EVENTS.push(
 ...MONO_FEST_WK.map(([k,wk,bg])=>({id:"lv_mf_"+k,annual:true,look:"casual",bg,pri:30,when:G=>{const id=monoOf(G);return !!id&&!!(MONO_FEST[id]||{})[k]&&monoWk(G)>=3&&G.week>=wk&&G.week<=wk+2&&monoHere(G,id);},
   steps:[{inject:G=>monoFestSteps(G,k)}]})),
 {id:"lv_valm",annual:true,look:"casual",bg:"camp",pri:95,when:G=>{const id=monoOf(G);return !!id&&!!MONO_VAL[id]&&G.week>=38&&G.week<=39&&monoHere(G,id);},
  steps:[{inject:G=>{const id=monoOf(G);if(!id)return [];return [{n:"nar",t:"วันวาเลนไทน์ปีนี้ ไม่มีใครต้องแอบ ไม่มีใครต้องโกรธ มีแค่คุณสองคน"},...MONO_VAL[id],{fx:G2=>add(G2,id,"bond",3)},{n:"nar",t:"ความสนิท +3"}];}}]},
 {id:"lv_ma",look:"casual",bg:"camp",pri:60,when:G=>annDue(G)!=null&&!lvBusyWeek(G),steps:[{inject:G=>annSteps(G)},{fx:G=>{delete G.seen.lv_ma;}}]},
 {id:"lv_hann",look:"casual",bg:"camp",pri:60,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=52&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[{n:"nar",t:HAREM_LBL[Math.min(40,Math.max(1,Math.floor((absWeek(G)-G.haremAbs)/52)))]},...hmSteps(G,HAREM_ANNIV),{fx:G2=>{G2.flags.harem1y=G2.flags.harem1y||absWeek(G2);hmList(G2).forEach(k=>add(G2,k,"trust",3));}},{n:"nar",t:"ความเชื่อใจของทุกคน +3"},{n:"nar",t:LOVE_TITLE.harem_get}]}]},
 /* Man: the 3 group scenes (market · team shirts · stargazing) come back — one at random every 13 weeks after the third, never the same twice in a row, with different pairs teasing each other each time */
 {id:"lv_hmr",look:"casual",bg:"night",pri:25,when:G=>!!G.harem&&!!G.seen.lv_hm3&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k))&&!lvBusyWeek(G)&&absWeek(G)-(G.hmLoopAbs??((G.haremAbs??0)+9))>=13,
  steps:[{inject:G=>{const n=(G.hmLoopN||0)+1,ix=[0,1,2].filter(i=>i!==G.hmLoopLast),i=ix[Math.floor(Math.random()*ix.length)],S=HAREM_SCENES[i];
    G.hmLoopN=n;G.hmLoopLast=i;G.hmLoopAbs=absWeek(G);G.lvEvAbs=absWeek(G);const out=hmSteps(G,S,n+(G.season||1));if(out[0])out[0]={...out[0],bg:S.bg};return out;}},{fx:G=>{delete G.seen.lv_hmr;}}]},
 {id:"lv_hfull",look:"casual",bg:"food",pri:65,when:G=>!!G.harem&&hmList(G).length>=5&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[...hmSteps(G,HAREM_FULL),{fx:G2=>{G2.flags.harem5=G2.flags.harem5||absWeek(G2);}}]}]});
/* SSR cards for the two routes (5 soulmates + the team) — the stories are written; Man is drawing the art, so they stay out of the game,
   the album and the gacha until LOVE_SSR_LIVE is true. The conditions are already saved (flags.mono1y / flags.harem1y), so they arrive at once. */
const LOVE_SSR_LIVE=true; /* v1.91.26: art is in (a/ssr_love_*.webp) */
if(LOVE_SSR_LIVE)for(const k in LOVE_SSR_TXT){const C=LOVE_SSR_TXT[k];
  CARDS["lv_ssr_"+k]={c:k==="team"?"kati":k,r:"SSR",t:C.t,hint:C.hint,bg:C.bg,need:k==="team"?(G=>(G.flags||{}).harem1y!=null):(G=>((G.flags||{}).mono1y||{})[k]!=null),steps:C.steps,rev:C.rev||0};}

/* ---------- v1.91.68: she reaches out once after stepping back · you tell her yourself ---------- */
const LOVE_DOOR={kati:"ผู้จัดการคะ… หกสัปดาห์นี้หนูลองทำเป็นไม่คิดอะไรแล้ว แต่ทำไม่ได้เลยค่ะ ขอถามครั้งสุดท้ายจริง ๆ นะคะ",
  mali:"มะลิพิมพ์แล้วลบไปสิบรอบแล้ว… ส่งเลยละกัน! มะลิยังรู้สึกเหมือนเดิมนะคะ ครั้งนี้ครั้งสุดท้าย สัญญา~",
  rin:"สรุปผลหกสัปดาห์ค่ะ: ความรู้สึกของฉันไม่ลดลงเลย ฉันจะถามเป็นครั้งสุดท้าย แล้วจะยอมรับทุกคำตอบ",
  ploy:"ฉันไม่ใช่คนพูดซ้ำ… แต่ครั้งนี้ขอเป็นครั้งสุดท้าย ฉันยังรอคุณอยู่",
  fah:"นี่! ฟ้าไม่ได้คิดถึงนะ! …โกหก ฟ้าคิดถึง ถามรอบสุดท้ายละ ตอบดี ๆ ด้วย",
  baibua:G=>`${G.player.gender==="f"?"ปี้":"อ้าย"}… หนูไปไหว้พระมาเจ้า ขอให้ใจสงบ แต่มันบ่สงบเลยเจ้า หนูขอถามอีกเทื่อเดียวเจ้า`,
  tabtim:"ทับทิมทำเป็นลืมมาหกอาทิตย์แล้วเด้อ ลืมบ่ได้! ถามรอบสุดท้ายแล้วเด้อ",
  alicia:"อย่าคิดว่าฉันตามตื๊อนะ… แค่อยากรู้คำตอบสุดท้าย ไม่มีกล้อง ไม่มีใครดู แค่เรา",
  chaba:"…ยังรอ ครั้งสุดท้าย"};
const TELL_WAIT={kati:"ผู้จัดการคะ… หนูดีใจมากเลยค่ะ แต่ขอเวลาหนูอีกหน่อยนะคะ ให้หนูแน่ใจก่อน",
  mali:"เอ๊ะ! จริงเหรอคะ… มะลิตกใจจนตั้งตัวไม่ทันเลย ขอมะลิคิดก่อนนะคะ ไม่ได้ปฏิเสธนะ!",
  rin:"ข้อมูลของฉันยังไม่พอจะตอบค่ะ… ขอเวลาเก็บเพิ่มอีกหน่อยนะคะ",
  ploy:"…ขอบคุณที่พูดตรง ๆ แต่ฉันยังไม่พร้อม ให้เวลาฉันหน่อย",
  fah:"ห้ะ! พูดอะไรของนายเนี่ย! …ฟ้ายังไม่รู้จะตอบยังไง ไว้ก่อน!",
  baibua:G=>`${G.player.gender==="f"?"ปี้":"อ้าย"}… หนูดีใจเจ้า แต่ขอหนูคิดก่อนเน้อเจ้า`,
  tabtim:"โอ้ย! ตกใจหมดเลยเด้อ… ขอทับทิมคิดก่อนเด้อ บ่ได้ปฏิเสธเด้อ!",
  alicia:"…ไม่ใช่ตอนนี้ ฉันยังไม่พร้อม อย่าเข้าใจผิดนะ ไม่ได้แปลว่าไม่",
  chaba:"…ยัง"};
const loveLine=(L,G,id)=>{const v=L[id];return typeof v==="function"?v(G):v||"…";};
const isChampLove=(G,id)=>!LOVE_IDS.includes(id)&&!!(G.region&&G.region.joined&&G.region.joined[id]!=null);
const isLovAny=(G,id)=>isLov(G,id)||(typeof REGION!=="undefined"&&REGION.isLovC&&REGION.isLovC(G,id))||!!(G.xlov&&G.xlov[id]!=null);
const twoFor=(G,id)=>partners(G).some(k=>k!==id)||(G.region&&G.region.lov?Object.keys(G.region.lov).some(k=>k!==id):false)||(G.xlov?Object.keys(G.xlov).some(k=>k!==id&&G.F[k]):false);
function takeAny(G,id){if(G.friendz)delete G.friendz[id];setFriend(G,id,false);if(typeof xlIs==="function"&&xlIs(id)){xlTake(G,id);}else if(isChampLove(G,id)){REGION.takeC(G,id);}else takeLover(G,id);}
const yesLine=(G,id)=>typeof xlIs==="function"&&xlIs(id)?XL_YES[id]:isChampLove(G,id)?(RG_JOIN[id]&&RG_JOIN[id].yes(G))||"…":LOVE_YES[id];
/* who is due to reach out (third "no" + 6 weeks, still close, still here) */
function doorWho(G){const ids=[...LOVE_IDS,...Object.keys((G.region&&G.region.joined)||{})];
  return ids.find(id=>{const f=G.F[id];return f&&!platonic(G,id)&&f.camp==="player"&&G.loveOff&&G.loveOff[id]!=null&&!loveOffLeft(G,id)&&!(G.doorDone&&G.doorDone[id])&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=60;})||null;}
function doorSteps(G){const id=doorWho(G);if(!id)return [];const f=G.F[id],two=twoFor(G,id);
  return [{n:"nar",t:`📱 ข้อความจาก${f.name}`},{n:id,f:"flustered",l:"casual",t:loveLine(LOVE_DOOR,G,id)},...(two?[{n:"nar",t:"⚠ คุณมีคนรักอยู่แล้ว ถ้าตอบรับจะกลายเป็นคบซ้อน"}]:[]),
    {n:"nar",t:"จะตอบว่าอะไร?",choice:[{t:two?"\"ฉันก็รู้สึกแบบเดียวกัน\" (คบซ้อน)":"\"ฉันก็รู้สึกแบบเดียวกัน\"",fx:G2=>takeAny(G2,id),then:[{n:id,f:"happy",l:"casual",t:yesLine(G,id)}]},
      {t:"\"ขอโทษนะ ฉันยังเหมือนเดิม\"",nk:1,then:[{n:"nar",t:`${f.name}ตอบกลับมาสั้น ๆ ว่าเข้าใจแล้ว แล้วไม่พูดเรื่องนี้อีก · ถ้าเปลี่ยนใจ คุณไปบอกเธอเองได้ที่แท็บตัวละคร`}]}]},
    {fx:G2=>{(G2.doorDone=G2.doorDone||{})[id]=1;if(G2.seen)delete G2.seen.lv_door;}}];}
EVENTS.push({id:"lv_door",look:"casual",bg:"camp",pri:70,when:G=>!!doorWho(G),steps:[{inject:G=>doorSteps(G)}]});
/* the button in the Characters tab */
function tellState(G,f){const id=f&&f.id;if(!id||!G.F[id])return null;const champ=isChampLove(G,id);
  /* v1.91.70 (Man): the button is not always there — it shows only once the hearts are really there (closeness 75), and stays hidden while she is away, just broken up, stepping back, or after a "not yet" until the 13 weeks are up */
  const xl=typeof xlIs==="function"&&xlIs(id)&&xlOn(G,id); /* v1.91.122: Baiyok and Pailin — wherever they train */
  if(!(LOVE_IDS.includes(id)||champ||xl)||f.camp!=="player"&&!xl||!f.met&&!champ||isLovAny(G,id)||(f.bond||0)<75)return null;
  if(xl&&G.xlex&&G.xlex[id]!=null&&absWeek(G)-G.xlex[id]<12)return null;
  if(isAway(G,id)||(champ?(G.region.ex&&G.region.ex[id]!=null&&gameWeek(G)-G.region.ex[id]<12):exWait(G,id))||loveOffLeft(G,id))return null;
  const t=G.tellAbs&&G.tellAbs[id];if(t!=null&&absWeek(G)-t<(xl?XL_TELL_CD:LOVE_TELL_CD))return null;
  return {ok:true};}
function tellReady(G,f){const id=f.id;if(typeof xlIs==="function"&&xlIs(id))return xlReady(G,id);if(isChampLove(G,id)){const J=G.region.joined||{};return (f.bond||0)>=75&&gameWeek(G)-(J[id]||gameWeek(G))>=6;}return (f.bond||0)>=75&&(f.trust||0)>=40;}
function tellSteps(G,id){const f=G.F[id],two=twoFor(G,id),ready=tellReady(G,f);
  const yes=[{fx:G2=>takeAny(G2,id)},{n:id,f:"flustered",l:"casual",t:yesLine(G,id)},{n:"nar",t:`ความสัมพันธ์กับ${f.name}: คนรัก ♥`}];
  const wait=[{fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);add(G2,id,"bond",1);}},{n:id,f:"flustered",l:"casual",t:loveLine(TELL_WAIT,G,id)},
    {n:"nar",t:typeof xlIs==="function"&&xlIs(id)?`${f.name}ยังไม่พร้อม · ${G.tellAbs&&G.tellAbs[id]!=null&&!xlProofWon(G,id)?"ค่ายเราต้องชนะคำท้าของเธอบนเวทีก่อน":"ครั้งแรกเธอยังไม่พร้อมเสมอ ลองบอกใหม่"} · บอกใหม่ได้อีก ${XL_TELL_CD} สัปดาห์`:`${f.name}ยังไม่พร้อม · ต้องสนิทกันกว่านี้${!isChampLove(G,id)&&!(typeof xlIs==="function"&&xlIs(id))&&(f.trust||0)<40?` · ความเชื่อใจ ${Math.floor(f.trust||0)}/40`:""}${isChampLove(G,id)&&(f.bond||0)>=75?" · ให้เธอได้อยู่ค่ายนานกว่านี้อีกหน่อย":""} · บอกใหม่ได้อีก ${LOVE_TELL_CD} สัปดาห์`}];
  const spot=(typeof TELL_SPOT!=="undefined"&&TELL_SPOT[id])||"หลังค่าย",open=[{n:"nar",t:`คืนนั้นคุณไปตามนัดที่${spot} · ${f.name}รออยู่ก่อนแล้ว`},{n:"nar",t:"คุณบอกความรู้สึกไปตรง ๆ"}];
  if(!ready)return [...open,...wait];
  if(two)return [open[0],{n:"nar",t:"⚠ คุณมีคนรักอยู่แล้ว ถ้าบอกออกไปจะกลายเป็นคบซ้อน",choice:[{t:"บอกไปตามตรง (คบซ้อน)",nk:1,then:[open[1],...yes]},{t:"ไม่บอกดีกว่า",nk:1,then:[{n:"nar",t:"คุณเก็บคำพูดไว้ในใจ แล้วชวนคุยเรื่องซ้อมแทน"}]}]}];
  return [...open,...yes];}
function tellLove(id){const f=G.F[id],T=tellState(G,f);if(!T||!T.ok)return;save();playScene(tellSteps(G,id),()=>{save();render();},{bg:"night",look:"casual"});}
/* v1.91.138 (Man): when a fighter is badly hurt, time together can be a visit to her at the hospital */
const HOSP_VISIT={
 kati:{in:"ห้องพักคนไข้ชั้นสาม กะทินอนพิงหมอนอยู่ ขาข้างหนึ่งพันผ้ายืดไว้ แต่มือยังกำลูกบอลบีบอยู่ไม่หยุด",
  a:"ผู้จัดการ! มาทำไมคะ หนูไม่ได้เป็นอะไรมากเลย หมอแค่ขี้ตกใจ",
  q:"…ผู้จัดการไม่ต้องห่วงนะคะ หนูจะกลับไปซ้อมให้เร็วที่สุด",
  o:[["\"ไม่ต้องรีบ ค่ายรอได้\"","…ค่ายรอได้ แต่หนูรอไม่ได้นี่สิคะ ฮิ ๆ ก็ได้ค่ะ หนูจะพักให้ครบ"],["ปอกส้มให้","ปอกเก่งกว่าหนูอีกนะคะ… หนูปอกทีไรเปลือกขาดเป็นชิ้นเล็ก ๆ ทุกที"],["\"คุณปู่คงดุถ้าเห็นเธอฝืน\"","…ใช่ค่ะ คุณปู่ต้องเคาะหัวหนูแน่ ๆ หนูจะเชื่อหมอค่ะ"]],
  out:"ก่อนกลับ กะทิแอบโบกมือจากเตียงจนพยาบาลต้องหันมามอง"},
 mali:{in:"ห้องพักคนไข้รวม มะลินั่งเอนบนเตียง ข้างหมอนมีพวงมาลัยดอกมะลิที่ใครสักคนเอามาวางไว้",
  a:"ผู้จัดการ~! มาเยี่ยมมะลิจริง ๆ ด้วย! มะลิบอกพยาบาลไปแล้วว่าวันนี้ต้องมีคนมาแน่ ๆ",
  q:"กับข้าวโรงพยาบาลจืดมากเลยค่ะ… มะลิคิดถึงน้ำพริกแม่",
  o:[["แอบหยิบน้ำพริกออกจากกระเป๋า","!!! ผู้จัดการคือพระเอกของมะลิ! ชู่ว์~ อย่าให้พยาบาลเห็นนะคะ"],["\"หายแล้วพาไปกินเลย\"","สัญญาแล้วนะคะ~ มะลิจำได้ทุกคำ!"],["\"ต้องกินตามที่หมอสั่ง\"","…ค่า ผู้จัดการพูดเหมือนพี่รินเลย"]],
  out:"ขากลับ ได้ยินเสียงมะลิร้องเพลงลูกทุ่งให้ป้าเตียงข้าง ๆ ฟัง"},
 rin:{in:"ห้องพักคนไข้ รินนั่งพิงหัวเตียง แท็บเล็ตวางบนตัก หน้าจอเต็มไปด้วยกราฟการฟื้นตัว",
  a:"…คุณมาทำไมคะ ตามสถิติ คนเจ็บแบบนี้ไม่จำเป็นต้องมีคนเยี่ยม",
  q:"ฉันคำนวณแล้ว ถ้าซ้อมเบา ๆ ตั้งแต่พรุ่งนี้ จะกลับมาได้เร็วขึ้นสี่วัน",
  o:[["ปิดแท็บเล็ตให้","…คุณเพิ่งลบความน่าจะเป็นที่ฉันจะไม่ฟังหมอทิ้งไป สิบเปอร์เซ็นต์ …ขอบคุณค่ะ"],["\"สี่วันแลกกับเจ็บซ้ำ ไม่คุ้ม\"","…ตัวเลขนั้นฉันไม่ได้ใส่ในสมการ คุณพูดถูกค่ะ"],["นั่งเงียบ ๆ อยู่ด้วย","…ไม่ต้องพูดก็ได้ค่ะ อยู่ตรงนี้ก็พอ"]],
  out:"ตอนออกจากห้อง เห็นรินเปลี่ยนหน้าจอจากกราฟเป็นรูปทั้งค่ายที่ถ่ายด้วยกัน"},
 ploy:{in:"ห้องพักคนไข้เดี่ยว พลอยนั่งตัวตรงบนเตียงเหมือนนั่งรอชก มือพันผ้าไว้ทั้งที่ไม่ต้องพัน",
  a:"…มาแล้วเหรอ ไม่ต้องมาก็ได้ พี่ไม่ได้เป็นอะไร",
  q:"ตอนเจ็บที่ค่ายเก่า ไม่มีใครมาเยี่ยม เขาแค่ถามว่าเมื่อไหร่ชกได้",
  o:[["\"ที่นี่ถามว่าเมื่อไหร่หายต่างหาก\"","…นายพูดแบบนี้ พี่จะร้องไห้ให้ใครเห็นไม่ได้นะ"],["แกะผ้าพันมือให้","…ติดเป็นนิสัย พี่พันไว้ทุกครั้งที่กลัว ขอบใจ"],["\"กะทิฝากของมาด้วย\"","ขนมเปี๊ยะร้านเดิม… ยัยนั่นยังจำได้อีก"]],
  out:"พลอยไม่ได้มองตามตอนคุณเดินออกไป แต่พยาบาลบอกว่าเธอยิ้มอยู่ครู่ใหญ่"},
 fah:{in:"ห้องพักคนไข้ ฟ้านอนคลุมโปงอยู่ เหลือแต่ผมสีเงินโผล่พ้นผ้าห่ม",
  a:"…ใครให้มา! ฟ้าไม่อยากให้ใครเห็นตอนนี้!",
  q:"ฟ้าเกลียดโรงพยาบาล… ยายนอนที่นี่ตั้งสามเดือนตอนฟ้าเด็ก ๆ",
  o:[["\"งั้นจะอยู่จนเธอหลับ\"","…ห้ามไปไหนนะ ถ้าฟ้าตื่นมาแล้วไม่เจอ ฟ้าจะโกรธ"],["เล่าเรื่องตลกในค่าย","ฮ่า! มะลิทำแบบนั้นจริงเหรอ… โอ๊ย ขำแล้วเจ็บ อย่าเล่าอีก! …เล่าอีก"],["\"ยายรู้หรือยัง\"","…ยังไม่บอก ยายจะห่วง นายอย่าบอกนะ สัญญา"]],
  out:"ก่อนกลับ ฟ้าดึงผ้าห่มลงมาแค่ครึ่งหน้า พอให้เห็นว่าไม่ได้ร้องไห้แล้ว"},
 baibua:{in:"ห้องพักคนไข้ ใบบัวนั่งพับเพียบบนเตียงอย่างเรียบร้อย ข้างตัวมีกระติกชาร้อนที่แม่ฝากมา",
  a:"ผู้จัดการ… มาเยี่ยมหนูเหรอเจ้า ไม่ต้องลำบากก็ได้",
  q:"พ่อโทรมาถามทุกชั่วโมงเลยเจ้า หนูบอกว่าไม่เป็นไร แต่พ่อไม่เชื่อ",
  o:[["\"เดี๋ยวบอกพ่อให้เองว่าเธอเก่งมาก\"","…พ่อต้องเชื่อผู้จัดการแน่เจ้า ขอบใจนะ"],["ช่วยเทชาให้","ชาของแม่… เทเก่งกว่าหนูอีกเจ้า ฮิ ๆ"],["กดจุดที่ไหล่ให้บ้าง","…ผู้จัดการจำได้ด้วย เบา ๆ ตรงนั้นแหละเจ้า"]],
  out:"ใบบัวเดินมาส่งถึงประตูห้อง ทั้งที่พยาบาลบอกให้นอนนิ่ง ๆ"},
 tabtim:{in:"ห้องพักคนไข้ เสียงหมอลำจากโทรศัพท์ทับทิมดังเบา ๆ เธอโยกหัวตามจังหวะทั้งที่ขายกสูงอยู่",
  a:"ผู้จัดการ! มาพอดีเลยเด้อ ข้อยเบื่อจะตายแล้ว ฟ้อนก็บ่ได้!",
  q:"แม่บอกว่าจะนั่งรถทัวร์มาจากโคราช ข้อยบอกว่าบ่ต้อง… แม่บ่ฟัง",
  o:[["\"ให้แม่มาเถอะ แม่ห่วง\"","…อือ ข้อยก็อยากเห็นหน้าแม่แหละ บอกบ่ได้เฉย ๆ"],["ฟ้อนมือให้ดูแทน","ฮ่า ๆ ๆ! ผู้จัดการฟ้อนแข็งเหมือนเสาไฟฟ้า! ขำจนเจ็บแผลแล้วเด้อ!"],["\"พี่ ๆ รู้ยัง\"","พี่เพชรส่งสติกเกอร์มาแล้ว พี่นิล… ส่งมาหนึ่งข้อความ ว่า 'หายไว ๆ' แค่นั้นก็พอแล้วเด้อ"]],
  out:"ขากลับยังได้ยินเสียงทับทิมคุยโทรศัพท์กับแม่ดังไปทั้งทางเดิน"},
 alicia:{in:"ห้องพักคนไข้ชั้นบนสุด ม่านปิดทุกบาน อลิเซียใส่หมวกกับแมสก์ทั้งที่อยู่บนเตียง",
  a:"…ใครบอกคุณว่าฉันอยู่ที่นี่ ห้ามมีรูปหลุดออกไปเด็ดขาด",
  q:"ค่ายเพลงอยากให้แถลงข่าวว่าฉันสบายดี ฉันไม่อยากโกหกแฟน ๆ",
  o:[["\"บอกตรง ๆ ว่าเจ็บ แล้วจะกลับมา\"","…Honest. แฟนตัวจริงรับได้ ฉันจะพิมพ์เอง"],["เปิดม่านให้แสงเข้ามา","…ไม่มีกล้องข้างนอกใช่ไหม …โอเค แดดอุ่นดี"],["\"วันนี้ไม่ต้องเป็นใคร นอนพักเฉย ๆ\"","…ไม่มีใครเคยบอกฉันแบบนี้ ขอบคุณ"]],
  out:"คืนนั้นอลิเซียโพสต์รูปมือที่พันผ้า พร้อมข้อความสั้น ๆ ว่า 'พักแป๊บ เดี๋ยวกลับมา'"},
 chaba:{in:"ห้องพักคนไข้ ชบานั่งมองหน้าต่างที่ไม่เห็นทะเล ไม้ค้ำวางพิงเตียงอยู่ข้าง ๆ",
  a:"…มาทำไม",
  q:"ไม้ค้ำนี่ พี่เคยใช้ ตอนนี้ฉานใช้บ้าง …แปลกดี",
  o:[["\"เธอจะเดินได้เร็วกว่าพี่\"","…อือ พี่ก็พูดแบบนี้ ทางโทรศัพท์ เมื่อเช้า"],["นั่งลงข้าง ๆ เงียบ ๆ","ชบาเอียงไหล่มาพิงนิดหนึ่ง แล้วไม่ได้พูดอะไรอีก"],["เอากระดิ่งลมเปลือกหอยมาแขวนให้","…เสียงเหมือนบ้าน …หรอย"]],
  out:"ตอนออกจากห้อง ได้ยินเสียงกระดิ่งลมดังเบา ๆ ตามหลังมา"}};
function hospDue(G,id){const f=G.F[id];return !!(f&&HOSP_VISIT[id]&&(f.injury||0)>=2&&f.camp==="player");}
function hospScene(G,id){const f=G.F[id],H=HOSP_VISIT[id];G.freeUsed=true;f.hangWk=G.week;
  return [{n:"nar",bg:"hospital",t:H.in},{n:id,f:"flustered",l:"casual",t:H.a},{n:id,f:"sad",l:"casual",t:H.q},
   {choice:H.o.map(([t,r])=>({t,fx:G2=>{add(G2,id,"bond",6);add(G2,id,"morale",6);},then:[{n:/^ชบาเอียง/.test(r)?"nar":id,f:"happy",l:"casual",t:r}]}))},
   {n:"nar",t:H.out}];}

/* v1.91.422 (Man 9 ธ.ค.: "เพิ่มมิติ ก ข ค"): each main girl gets
   (ข) one scene where her everyday side causes real trouble — the worse choice leaves something unsettled (a flag), and
   (ค) one later scene that shows how she has changed, shown rather than said (only Kati says it out loud), which also settles that flag.
   v1.91.424 (Man: "the regional chapter is where each of them grows"): the growth scenes happen ON the road, the first trip she rides along to her
   partner region (RG_WARM *_grow in region.js · Kati central = her mother from Rayong · Mali south · Rin central · Ploy Isan = her mother from Korat);
   Fah's comes after the Naka underground final. A camp that never takes her on the road sees it at the camp (kcLate: year 2 without the chapter, else year 3). Characters' third layer: claude/character-bible.md. */
const kcCup=(G,r)=>!!(G.region&&G.region.cups&&G.region.cups.includes(r));
/* v1.91.437 (Man, 11 Dec): Kati is an orphan again — a shy child whose parents brought her to Grandpa Chai's camp, then died in a road accident when she was 8; Grandpa and Grandma took her in.
   Her growth scene (name kept: KATI_MOM, trip id kati_mom): o.place = a sleepless night away from camp on a regional trip (any trip — v1.91.563: she has travelled before, so never "the first night"); else she takes you to her parents' ashes at the village temple */
function KATI_MOM(G,o){o=o||{};G.seen=G.seen||{};G.seen.kati_grown=1;const K=(f,t)=>({n:"kati",f,l:"casual",t});
 return [
  o.place?{n:"nar",t:`ตีหนึ่งที่โรงแรมใน${o.place} ไฟห้องกะทิยังเปิดอยู่ คุณเคาะประตู กะทินั่งกอดนวมคู่แรกอยู่บนเตียง`}
         :{n:"nar",bg:"temple",t:"บ่ายวันอาทิตย์ กะทิขอให้คุณไปวัดท้ายหมู่บ้านด้วยกัน เธอถือพวงมาลัยสองพวง เดินนำไปที่กำแพงเก็บอัฐิหลังโบสถ์"},
  o.place?K("sad",!o.fought?"นอนไม่หลับค่ะ… วันนี้หนูไม่ได้ชกด้วยซ้ำ แต่พอต้องนอนนอกค่ายทีไร หนูเป็นแบบนี้ทุกที ตั้งแต่อายุแปดขวบ"
                 :o.won?"นอนไม่หลับค่ะ… ชนะวันนี้แท้ ๆ แต่พอต้องนอนนอกค่ายทีไร หนูเป็นแบบนี้ทุกที ตั้งแต่อายุแปดขวบ"
                 :"นอนไม่หลับค่ะ… ไม่ใช่เพราะแพ้นะคะ แค่พอต้องนอนนอกค่ายทีไร หนูเป็นแบบนี้ทุกที ตั้งแต่อายุแปดขวบ")
         :K("sad","หนูไม่เคยพาใครมาตรงนี้เลยค่ะ… นี่พ่อกับแม่หนู"),
  K("sad","ตอนเด็กหนูไม่พูดกับใครเลยค่ะ พ่อกับแม่เลยพามาเรียนมวยกับปู่ชัย หนูชอบจนร้องไห้ขอมาทุกวัน"),
  K("sad","แล้วปีนั้นพ่อกับแม่ขับรถไปส่งของต่างจังหวัด บอกว่าคืนเดียวก็กลับ …แล้วก็ไม่ได้กลับมาอีก"),
  K("happy","ปู่กับย่ารับหนูไว้ ย่าทำข้าวเหนียวมะม่วงให้ทุกเย็นทั้งที่หนูไม่ยอมกิน …วันแรกที่หนูหัวเราะได้ คือวันที่หลานปู่ปั่นจักรยานพาหนูตกคูน้ำ"),
  K("sad","หลังจากนั้นหนูซ้อมทุกวันไม่เคยหยุด กลัวว่าถ้าหยุดเมื่อไหร่ ค่ายจะหาย คนจะหาย เหมือนคืนนั้น"),
  {inject:G=>{if(!(G.flags&&G.flags.nunCold))return [];G.flags.nunCold=0;return o.place?[
   {n:"nar",t:"โทรศัพท์ของกะทิสั่นขึ้นกลางดึก ชื่อบนจอคือนุ่น"},
   K("surprised","…นุ่น? ตีหนึ่งแล้วนะ"),
   {n:"nar",t:"นุ่นพูดเสียงดังจนคุณได้ยินจากอีกฝั่งห้อง ว่ารู้อยู่แล้วว่าคืนนี้ทิต้องนอนไม่หลับ ทริปแรกของทิ ต่อให้ยังโกรธเรื่องวันเปิดรถกาแฟก็ต้องโทร"},
   K("sad","นุ่น… หนูขอโทษนะ วันนั้นหนูลืมจริง ๆ"),
   {n:"nar",t:"ตอนวางสาย นุ่นส่งอีโมจิมาสามสิบตัว และเรียกเธอว่า 'ทิ' เหมือนเดิม"}]:[
   {n:"nar",show:[{id:"npc:nun_cool"}],t:"เสียงรองเท้าแตะดังมาจากลานวัด นุ่นถือกาแฟเย็นสองแก้ว ยืนหอบอยู่ไม่ไกล"},
   K("surprised","…นุ่น? มาได้ยังไง"),
   {n:"nar",t:"นุ่นบอกว่าวันอาทิตย์นี้วันครบรอบ ทิมาที่นี่ทุกปี ต่อให้ยังโกรธเรื่องวันเปิดรถกาแฟก็ต้องมา"},
   K("sad","นุ่น… หนูขอโทษนะ วันนั้นหนูลืมจริง ๆ"),
   {n:"nar",show:[{id:"npc:nun"}],t:"นุ่นยื่นกาแฟให้หนึ่งแก้ว แล้วเรียกเธอว่า 'ทิ' เหมือนเดิม"}];}},
  K("happy","ผู้จัดการคะ หนูชกมาตลอดเพราะกลัว ปีแรกที่ค่ายก็ชกเพื่อพิสูจน์ว่าเด็กค่ายเล็กก็สู้ได้"),
  K("flustered","…แต่ตอนนี้หนูไม่ต้องพิสูจน์อะไรแล้วค่ะ หนูชกเพราะมันสนุก แล้วก็มีคนที่หนูรักนั่งดูอยู่"),
  {choice:[
   {t:"งั้นต่อจากนี้ ซ้อมเพราะสนุกนะ",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[K("flustered","ค่ะ! …แต่ยังซ้อมเท่าเดิมนะคะ ห้ามลดตาราง")]},
   o.place?{t:"นั่งเป็นเพื่อนจนเธอหลับ",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"กะทิหลับไปก่อนตีสอง มือยังกำนวมคู่แรกไว้แน่น แต่หน้าไม่ขมวดแล้ว"}]}
          :{t:"ไหว้พ่อแม่เธอด้วยกัน",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"คุณยกมือไหว้ตาม กะทิกระซิบบอกพ่อแม่ว่านี่คือคนที่ปู่ฝากค่ายไว้ให้ …แล้วก็ฝากหนูด้วย"}]}]}];}
/* fallback timing for a camp that never takes the girl on the road: year 2 without a regional chapter, or year 3 anyway */
/* v1.91.427: the first time Nun turns up, a line says who she is (the introduction in first_win only plays when Kati wins the camp's first fight) */
function nunIntro(G){G.flags=G.flags||{};if(G.flags.nunMet)return [];G.flags.nunMet=1;return [{n:"nar",show:[{id:"npc:nun"}],t:"นุ่นคือเพื่อนสนิทของกะทิตั้งแต่ ป.1 ขายกาแฟรถเข็นอยู่ตลาดเช้า บ้านอยู่ปากซอยเดียวกับค่าย และเป็นคนเดียวที่เรียกกะทิว่า 'ทิ'"}];}
const kcLate=(G,wk)=>(!G.region&&(G.season||1)>=2&&G.week>=wk)||((G.season||1)>=3&&G.week>=10);
const kcMet=(G,r)=>!!(G.region&&G.region.arrived&&G.region.arrived[r]);
/* Mali — on a southern trip (RG_WARM mali_grow), else at the camp. o.has(id) = that girl is here */
function MALI_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.mali_grown=1;const has=o.has||(id=>inCamp(G,id));
 return [
  o.place?{n:"nar",t:`คืนนั้นที่${o.place} มะลิมาเคาะประตูห้องผู้จัดการ ไม่ได้ยิ้มเหมือนทุกวัน ข้างนอกได้ยินเสียงคลื่น`}
         :{n:"nar",t:"เช้าวันจันทร์ มะลิมาเคาะประตูห้องผู้จัดการ ไม่ได้ยิ้มเหมือนทุกวัน"},
  ...(kcMet(G,"south")?[{n:"mali",f:"sad",l:"casual",t:"พี่ชบาบอกมะลิว่า คนที่ยิ้มตลอดเวลาก็เหนื่อยเป็นนะ …มะลิคิดเรื่องนั้นมาทั้งทางเลยค่ะ"}]:[]),
  {n:"mali",f:"sad",l:"casual",t:"ผู้จัดการคะ มะลิเหนื่อยค่ะ ค่าหมอยาย ค่าเทอมน้อง แล้วขาก็ตึงทั้งสองข้าง"},
  {n:"nar",t:"เป็นครั้งแรกที่มะลิพูดคำว่าเหนื่อย โดยไม่มีเสียงหัวเราะต่อท้าย"},
  {n:"mali",f:"flustered",l:"casual",t:"มะลิขอพักซ้อมหนักสักอาทิตย์ได้ไหมคะ"},
  {inject:G=>{if(!(G.flags&&G.flags.maliFierceCold))return [];G.flags.maliFierceCold=0;G.flags.maliWhole=1;return [
   {n:"mali",f:"sad",l:"casual",t:"วันที่ตลาด มะลิยิ้มกลบอีกแล้วใช่ไหมคะ ทั้งที่ข้างในยังโกรธอยู่เลย"},
   {n:"mali",f:"angry",l:"casual",t:"คืนนี้มะลิไม่ยิ้มนะคะ …มะลิโกรธเป็น ดุเป็น แล้วมะลิก็ไม่ขอโทษเรื่องนั้นแล้ว"},
   {n:"nar",t:"เสียงของเธอแข็ง ไม่มีหางเสียง แต่ไม่ได้สั่นเลยสักนิด"},
   {n:"mali",f:"flustered",l:"casual",t:"…ยิ้มก็เป็นมะลิ ดุก็เป็นมะลิ ทั้งหมดนั่นแหละค่ะ"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.maliRinCold)||!has("rin"))return [];G.flags.maliRinCold=0;return [
   {n:"nar",t:"ประตูแง้มออก รินยืนถือแฟ้มอยู่ข้างนอก ได้ยินทุกคำ"},
   {n:"rin",f:"flustered",l:"casual",t:"…ฉันทำตารางรายจ่ายบ้านไชยาไว้ให้ค่ะ ทำตั้งแต่วันหมูกระทะ แต่ยังไม่กล้าเอามาให้"},
   {n:"mali",f:"surprised",l:"casual",t:"พี่ริน…"}];}},
  {choice:[
   {t:"ได้ ขอบคุณที่บอกตรง ๆ นะ",fx:G=>{const f=G.F.mali;f.fatigue=Math.max(0,f.fatigue-15);add(G,"mali","trust",5);add(G,"mali","bond",4);},then:[
    {n:"mali",f:"happy",l:"casual",t:"พูดแล้วโล่งกว่าที่คิดเยอะเลยค่ะ~ เดี๋ยวมะลิทำขนมครกไข่เค็มให้เป็นค่าตอบแทนนะ สูตรนี้ไม่พังแล้ว"}]},
   {t:"มาคิดเรื่องเงินด้วยกัน ไม่ต้องแบกคนเดียว",fx:G=>{add(G,"mali","trust",6);add(G,"mali","bond",3);add(G,"mali","morale",5);},then:[
    {n:"nar",t:"รายจ่ายบ้านไชยาลงไปอยู่บนกระดาษแผ่นเดียว มะลิคิดเลขเร็วกว่าเครื่องคิดเลขเหมือนเดิม แต่ครั้งนี้ไม่ได้คิดคนเดียว"},
    {n:"mali",f:"happy",l:"casual",t:"เห็นไหมคะ~ หารกันแล้วมันเบาลงจริง ๆ ด้วย"}]}]}];}
/* Rin — on a central trip (RG_WARM rin_grow), else in the camp kitchen */
function RIN_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.rin_grown=1;
 return [
  o.place?{n:"nar",t:`เช้าวันนั้นที่${o.place} ร้านข้าวต้มข้างโรงแรมยังไม่เปิด เจ้าของร้านยอมให้รินยืมกระทะ ไม่มีตาชั่ง ไม่มีบีกเกอร์ มีแค่ไข่สามฟอง`}
         :{n:"nar",t:"ครัวค่ายตอนเช้า ไม่มีตาชั่ง ไม่มีบีกเกอร์ มีแค่รินกับกระทะ กับไข่สามฟอง"},
  {n:"rin",f:"happy",l:"casual",t:"วันนี้ฉันไม่ชั่งค่ะ ป้าแดงบอกให้ชิม"},
  ...(kcMet(G,"central")?[{n:"rin",f:"happy",l:"casual",t:"อลิเซียบอกว่าไลฟ์สดไม่มีสคริปต์ พลาดก็ไปต่อ …ฉันจะลองกับไข่ดูก่อนค่ะ"}]:[]),
  {n:"nar",t:"รินชิม ขมวดคิ้ว เติมน้ำปลาครึ่งช้อน ชิมอีกครั้ง แล้วพยักหน้ากับตัวเองเบา ๆ ไข่เจียวสีทองแผ่นแรกในชีวิตรินวางลงบนจานตรงหน้าคุณ"},
  {inject:G=>{if(!(G.flags&&G.flags.rinScarCold))return [];G.flags.rinScarCold=0;G.flags.rinStrong=1;return [
   {n:"rin",f:"sad",l:"casual",t:"วันที่หลังเวที ฉันบอกว่าลืมไปแล้ว …ฉันโกหกค่ะ ฉันจำได้ทุกคำ"},
   {n:"rin",f:"happy",l:"casual",t:"แต่วันนี้ฉันชิมไข่โดยไม่ชั่ง แล้วก็ไม่กลัว เด็กหลังตึกคนนั้นไม่ได้อ่อนแอค่ะ เขาแค่ยังไม่รู้ว่าตัวเองแกร่งแค่ไหน"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.rinKidGone))return [];G.flags.rinKidGone=0;return o.place?[
   {n:"nar",t:"รินพิมพ์ข้อความหากะทิ ขอเบอร์แม่ของเด็กหญิงจากคลาสวันเสาร์ แล้วพิมพ์ลบอยู่นาน"},
   {n:"rin",f:"flustered",l:"casual",t:"'กลับไปแล้วมาเล่นหมากฮอสกันใหม่นะ ตานี้ฉันจะกระซิบบอก เธอเป็นคนเดิน' …ส่งแล้วค่ะ"}]:[
   {n:"nar",t:"เด็กหญิงตัวเล็กจากคลาสวันเสาร์โผล่หน้าที่ประตูครัว ในมือถือกระดานหมากฮอส กะทิยืนยิ้มอยู่ข้างหลัง"},
   {n:"rin",f:"flustered",l:"casual",t:"…มาพอดีค่ะ กินไข่เจียวก่อน แล้วตานี้ฉันจะกระซิบบอก เธอเป็นคนเดิน"}];}},
  {choice:[
   {t:"อร่อยมาก ทำให้กินอีกนะ",fx:G=>{add(G,"rin","bond",5);add(G,"rin","morale",5);},then:[{n:"rin",f:"happy",l:"casual",t:"…ฉันจะส่งรูปให้แพรวดูค่ะ เธอต้องไม่เชื่อแน่ ๆ"}]},
   {t:"ไม่จดสูตรไว้เหรอ",fx:G=>{add(G,"rin","bond",3);add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",l:"casual",t:"จดแล้วค่ะ บรรทัดเดียว 'ชิมจนกว่าคนตรงหน้าจะยิ้ม'"}]}]}];}
/* Ploy — on an Isan trip her mother comes over from Korat (RG_WARM ploy_grow) — she stopped coming to fights, she comes to hear her sing; else at the camp */
function PLOY_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.ploy_grown=1;const PM=t=>({n:"npc",who:"แม่พลอย",t});
 return [
  ...(o.place?[{n:"nar",t:`คืนนั้นใน${o.place} ร้านคาราโอเกะข้างโรงแรมเปิดเพลงยุคเก้าศูนย์ แม่พลอยนั่งรถมาจากโคราช ถือกระติกชาอู่หลงมาด้วยเหมือนทุกครั้ง`},
     PM("แม่ไม่ได้มาดูชกนะ ใจแม่ไม่ไหว …แม่มาฟังลูกร้องเพลง")]
   :[{n:"nar",t:"ร้านคาราโอเกะข้างค่ายเปิดเพลงยุคเก้าศูนย์ ทุกคนหันไปมองพลอย"}]),
  {n:"ploy",f:"flustered",l:"casual",t:o.place?"…ไม่ต้องบังคับ หนูขอร้องเอง":"…ไม่ต้องบังคับ พี่ขอร้องเอง"},
  {n:"nar",t:o.place?"พลอยหยิบไมค์ด้วยตัวเองเป็นครั้งแรก ร้องเพลงที่แม่ชอบเปิดตอนเธอยังเด็ก แม่พลอยร้องตามท่อนฮุกเสียงสั่น ๆ จนทั้งร้านร้องตาม"
                    :"พลอยหยิบไมค์ด้วยตัวเองเป็นครั้งแรก ร้องเพลงที่แม่ชอบเปิดตอนเธอยังเด็ก ทั้งร้านเงียบ แล้วร้องตามท่อนฮุก"},
  {n:"nar",t:"เพลงจบ พลอยไม่วางไมค์ลงบนโต๊ะเหมือนทุกครั้งที่อยากให้เรื่องจบเร็ว ๆ เธอยื่นไมค์ให้คนถัดไป บอกว่า 'ตาเธอ' แล้วปล่อยให้คนอื่นถือถาดน้ำแข็งไปเสิร์ฟแทน"},
  {inject:G=>{if(!(G.flags&&G.flags.ployProud))return [];G.flags.ployProud=0;return [
   {n:"ploy",f:"flustered",l:"casual",t:"…ผักบุ้งที่คุณรดน้ำตอนพี่ปวดหลัง สองต้นที่รอดออกดอกแล้วนะ"},
   {n:"ploy",f:"sad",l:"casual",t:"วันนั้นพี่โกรธคุณ …ที่จริงพี่โกรธตัวเองที่หลังไม่ไหว"}];}},
  {choice:[
   {t:"ร้องอีกเพลงสิ",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","morale",6);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…เพลงเดียว ถ้าคุณร้องคู่"}]},
   {t:"ขอบคุณที่ให้พวกเราช่วยถือนะ",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",5);},then:[{n:"ploy",f:"happy",l:"casual",t:"ขอบคุณที่ไม่ยอมปล่อยให้พี่ถือคนเดียว ทั้งที่พี่เอาแต่บอกว่าไหว"}]}]}];}
EVENTS.push(
 {id:"kati_nun_cart",look:"casual",bg:"food",when:G=>absWeek(G)>=22&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"เย็นวันอาทิตย์ กะทิซ้อมเตะกระสอบอยู่คนเดียว โทรศัพท์บนม้านั่งสั่นไม่หยุด"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"surprised",l:"train",show:[],t:"ตายแล้ว! วันนี้นุ่นเปิดรถกาแฟคันใหม่ หนูสัญญาว่าจะไปเป็นลูกค้าคนแรกตั้งแต่เจ็ดโมงเช้า"},
  {n:"kati",f:"sad",l:"train",t:"นุ่นส่งข้อความมาว่า 'ไม่เป็นไร ทิซ้อมเถอะ' …แต่นุ่นไม่ใส่อีโมจิ นุ่นใส่อีโมจิทุกข้อความ"},
  {choice:[
   {t:"ไปหานุ่นด้วยกันตอนนี้เลย ฉันขับรถไปส่ง",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);},then:[
    {n:"nar",t:"รถกาแฟจอดอยู่หน้าตลาด ป้าย 'กาแฟนุ่น' ยังมีลูกโป่งผูกอยู่สองลูก"},
    {n:"kati",f:"sad",l:"casual",t:"นุ่น… ขอโทษนะ หนูลืม หนูเป็นแบบนี้ทุกที นอกจากมวยแล้วหนูจำอะไรไม่ได้เลย"},
    {n:"nar",show:[{id:"npc:nun"}],t:"นุ่นนิ่งไปพักหนึ่ง แล้วยื่นแก้วกาแฟเย็นมาให้สองแก้ว แก้วหนึ่งเขียนว่า 'ทิ' อีกแก้วเขียนว่า 'ผู้จัดการ'"},
    {n:"kati",f:"happy",l:"casual",t:"นุ่นเตรียมไว้ตั้งแต่เช้าเลยเหรอ ผู้จัดการคะ หนูจะตั้งนาฬิกาปลุกเรื่องนุ่นไว้ด้วยแล้ว"}]},
   {t:"ซ้อมให้จบก่อน แล้วพรุ่งนี้เช้าค่อยไปขอโทษ",fx:G=>{add(G,"kati","bond",1);add(G,"kati","morale",-3);(G.flags=G.flags||{}).nunCold=1;},then:[
    {n:"kati",f:"sad",l:"train",t:"…ค่ะ ผู้จัดการพูดถูก"},
    {n:"nar",show:[{id:"npc:nun_cool"}],t:"เช้าวันต่อมา กะทิไปที่ตลาดพร้อมขนมครกหนึ่งกล่อง รถกาแฟของนุ่นมีลูกค้ายาวเป็นแถว นุ่นรับกล่องไว้แล้วยิ้มให้ ยิ้มแบบเดียวกับที่ยิ้มให้ลูกค้า"},
    {n:"kati",f:"sad",l:"casual",t:"นุ่นบอกว่าไม่เป็นไรค่ะ …แต่เมื่อเช้านุ่นไม่ได้เรียกหนูว่า 'ทิ'"}]}]}]},
 {id:"kati_grown",look:"casual",bg:"market",when:G=>inCamp(G,"kati")&&!!G.seen.kati_nun_cart&&kcLate(G,30),steps:[{inject:G=>KATI_MOM(G,{})}]},

 {id:"mali_split",look:"casual",bg:"food",when:G=>absWeek(G)>=28/* v1.91.563: not only in year 1 — these three open the "grown" scenes later, and nobody had ever seen them */&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"หมูกระทะหลังซ้อม โต๊ะเต็มไปด้วยจานเปล่า บิลยาวเกือบเท่าแขน"},
  {n:"mali",f:"happy",l:"casual",t:"หารเท่ากันค่ะ~ คนละสามร้อยสี่สิบสอง มะลิคิดเสร็จแล้ว"},
  {n:"rin",f:"pout",l:"casual",t:"ไม่ยุติธรรมค่ะ ฉันกินผักกับหมูสามชิ้น มะลิกินกุ้งไปสองจาน ฉันมีบันทึก"},
  {n:"mali",f:"angry",l:"casual",t:"พี่รินจดว่ามะลิกินกุ้งเหรอ!? …งั้นมะลิก็จดว่าพี่รินสั่งน้ำแข็งเปล่าสี่แก้ว แก้วละสามบาท!"},
  {n:"nar",t:"ทั้งโต๊ะเงียบ เป็นครั้งแรกที่เห็นมะลิกับรินเถียงกันเรื่องเงินจริงจัง"},
  {choice:[
   {t:"ตัดบทว่าส่วนที่เกินเดี๋ยวฉันออกเอง",fx:G=>{add(G,"mali","bond",1);add(G,"rin","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliRinCold=1;},then:[
    {n:"mali",f:"sad",l:"casual",t:"…มะลิไม่ได้อยากให้ผู้จัดการออกให้นะคะ มะลิแค่ไม่อยากให้เงินหายแม้แต่บาทเดียว เดือนนี้ค่าเทอมน้องยังไม่ครบ"},
    {n:"rin",f:"sad",l:"casual",t:"…ฉันไม่รู้เรื่องค่าเทอมค่ะ"},
    {n:"nar",t:"ขากลับ มะลิกับรินนั่งรถคนละแถว ไม่มีใครพูดเรื่องกุ้งอีก แต่ก็ไม่มีใครพูดเรื่องอื่นด้วย"}]},
   {t:"ให้มะลิกับรินคิดสูตรหารด้วยกัน",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",3);add(G,"mali","morale",3);add(G,"rin","morale",3);},then:[
    {n:"nar",t:"สิบนาทีต่อมา มะลิคิดเลขในหัว รินพิมพ์สเปรดชีต ได้ตัวเลขตรงกันทุกบาท"},
    {n:"rin",f:"happy",l:"casual",t:"…ผลลัพธ์ตรงกันค่ะ มะลิคิดเร็วกว่าฉันสี่วินาที"},
    {n:"mali",f:"happy",l:"casual",t:"แล้วพี่รินก็จ่ายค่ากุ้งให้มะลิไปแล้วนะ~ ไม่ต้องคืน …มะลิเลี้ยงน้ำแข็งเปล่าคืนสี่แก้ว!"}]}]}]},
 /* v1.91.439 (Man, 11 Dec): Mali — the school beauty who never believed she was that cute; strong, fierce, and scared people will hate that side. Knot: she snaps at bullies at the market and runs. Untied: "the angry one and the smiling one are both you" */
 {id:"mali_fierce",look:"casual",bg:"market_morning",when:G=>inCamp(G,"mali")&&G.week>=9&&hAt(G,"mali")>=6&&!!(G.seen&&G.seen.mali_flowers),steps:[
  {n:"nar",bg:"market_morning",t:"เช้าวันเสาร์ มะลิพาเด็ก ๆ คลาสวันเสาร์มาซื้อผลไม้ที่ตลาด แผงมาลัยของยายคนหนึ่งตั้งอยู่ริมทางเดิน"},
  {n:"nar",t:"วัยรุ่นผู้ชายสามคนเดินเบียดผ่าน คนหนึ่งปัดถาดมาลัยตกพื้นแล้วหัวเราะ ว่ายายขายของเกะกะทางคนเดิน"},
  {n:"nar",t:"ยายก้มเก็บมาลัยที่เปื้อนดินทีละพวง มือสั่น"},
  {n:"mali",f:"angry",l:"casual",t:"หยุดตรงนั้นเลย"},
  {n:"nar",t:"เสียงนั้นไม่มีหางเสียง ไม่มีรอยยิ้ม สำเนียงใต้หลุดออกมาทั้งประโยค"},
  {n:"mali",f:"angry",l:"casual",t:"เก็บขึ้นมาให้ครบทุกพวง แล้วจ่ายค่าพวงที่เหยียบช้ำ พวงละยี่สิบ เจ็ดพวง ร้อยสี่สิบบาท ขาดบาทเดียวไม่ได้"},
  {n:"nar",t:"ผู้ชายคนนั้นทำท่าจะเถียง แต่พอสบตามะลิก็เงียบไป ควักเงินวางบนถาด แล้วรีบเดินหนี"},
  {n:"nar",t:"ตลาดทั้งแถวเงียบ เด็ก ๆ ในคลาสยืนอ้าปากค้าง มะลิหันมาเห็นทุกคนมองอยู่"},
  {n:"mali",f:"sad",l:"casual",t:"…ขะ ขอโทษค่ะ มะลิไม่ได้ตั้งใจ"},
  {n:"nar",t:"แล้วเธอก็เดินเร็ว ๆ ออกจากตลาด ทิ้งถุงผลไม้ไว้ตรงนั้น"},
  {n:"nar",bg:"river",t:"คุณตามไปเจอมะลินั่งอยู่ริมน้ำหลังตลาด กำชายเสื้อแน่น"},
  {n:"mali",f:"sad",l:"casual",t:"เห็นแล้วใช่ไหมคะ มะลิแบบนั้นน่ะ ตอนเด็กมะลิเคยตะคอกคนที่แกล้งน้อง ทั้งห้องเงียบแบบเมื่อกี้เลย แล้วก็ไม่มีใครกล้าคุยกับมะลิไปเป็นเดือน"},
  {n:"mali",f:"sad",l:"casual",t:"มะลิเลยยิ้มตลอดค่ะ ยิ้มแล้วคนรัก …มีคนมาจีบเยอะนะคะ แต่เขาชอบมะลิที่ยิ้ม ไม่มีใครรู้ว่ามะลิที่ไม่ยิ้มเป็นยังไง"},
  {choice:[
   {t:"ที่โกรธเมื่อกี้ก็เป็นเธอ ที่ยิ้มก็เป็นเธอ ฉันชอบทั้งสองคน",fx:G=>{add(G,"mali","bond",4);add(G,"mali","trust",4);(G.flags=G.flags||{}).maliWhole=1;},then:[{n:"mali",f:"surprised",l:"casual",t:"…ทั้งสองคนเลยเหรอคะ"},{n:"mali",f:"flustered",l:"casual",t:"มะลิไม่ต้องเลือกเหรอ ว่าจะน่ารัก หรือจะดุ"},{n:"nar",bg:"market_morning",t:"ตอนเดินกลับตลาด ยายแผงมาลัยยื่นพวงมาลัยพวงที่สวยที่สุดให้มะลิ ไม่ยอมรับเงิน เด็ก ๆ วิ่งมาล้อม คนหนึ่งบอกว่าพี่มะลิเท่ที่สุดในโลก"},{n:"mali",f:"happy",l:"casual",t:"…เท่เหรอ ไม่ใช่น่ากลัวเหรอ"}]},
   {t:"ปกติเธอไม่ใช่แบบนี้นี่นา",fx:G=>{add(G,"mali","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliFierceCold=1;},then:[{n:"mali",f:"happy",l:"casual",t:"ใช่ค่ะ~ มะลิไม่ใช่แบบนี้หรอก ลืมไปเลยนะคะ~"},{n:"nar",t:"รอยยิ้มนั้นกลับมาเร็วเกินไป และกว้างเกินไปนิดหนึ่ง"}]}]}]},
 {id:"mali_fierce2",look:"casual",bg:"food",when:G=>!!(G.flags&&G.flags.maliWhole)&&!!(G.seen&&G.seen.mali_fierce)&&inCamp(G,"mali")&&inCamp(G,"fah")&&pairAfter(G,"mali_fierce",2),steps:[
  {n:"nar",t:"ไส้กรอกไม้สุดท้ายบนจาน ฟ้ากับมะลิเอื้อมมือพร้อมกัน"},
  {n:"fah",f:"happy",l:"casual",t:"ของฟ้า!"},
  {n:"mali",f:"angry",l:"casual",t:"พี่ฟ้ากินไปห้าไม้แล้ว มะลินับ วางลงเดี๋ยวนี้"},
  {n:"nar",t:"ฟ้าวางไม้ไส้กรอกลงจริง ๆ ทั้งโต๊ะเงียบไปครึ่งวินาที"},
  {n:"fah",f:"surprised",l:"casual",t:"…มะลิดุ!?"},
  {n:"mali",f:"happy",l:"casual",t:"ดุค่ะ~ แล้วก็ไม่ขอโทษด้วย"},
  {n:"nar",t:"มะลิกัดไส้กรอกคำโต แล้วหันมายักคิ้วให้คุณ"}]},
 {id:"mali_grown",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&!!G.seen.mali_split&&kcLate(G,20),steps:[{inject:G=>MALI_GROWN(G,{})}]},

 /* v1.91.440 (Man, 11 Dec): Rin — scholarship honours kid, beaten and mocked as all brains and a weak body; she learned Muay Thai and stood up to them, and never told her parents. Knot: an old schoolmate at a weigh-in; untie: "you were never weak — they were rotten — strong, squared" */
 {id:"rin_scar",look:"train",bg:"backstage",when:G=>inCamp(G,"rin")&&G.week>=11&&hAt(G,"rin")>=10&&!!(G.seen&&G.seen.rin_flinch),steps:[
  {n:"nar",bg:"backstage",t:"หลังเวทีก่อนชั่งน้ำหนัก ผู้หญิงแต่งตัวดีคนหนึ่งในทีมสปอนเซอร์หยุดเดินตรงหน้าริน"},
  {n:"npc",who:"ผู้หญิงจากโรงเรียนเก่า",t:"อ้าว ยัยแว่นเด็กทุนนี่! ยังเก่งแต่เรียนอยู่ไหม ตัวแค่นี้ ผลักทีเดียวก็ล้มแล้วไม่ใช่เหรอ"},
  {n:"nar",t:"รินยืนนิ่ง มือกำสายกระเป๋าแน่น แล้วเริ่มพูดเสียงเรียบ"},
  {n:"rin",f:"sad",l:"casual",bg:"train",t:"อีกสิบสองนาทีฉันต้องชั่งน้ำหนักค่ะ ห้องแต่งตัวอยู่ห่างไปสี่สิบสามก้าว …ขอตัวนะคะ"},
  {n:"nar",t:"ผู้หญิงคนนั้นหัวเราะตามหลัง รินเดินไปถึงห้องแต่งตัวโดยไม่หันกลับมาสักครั้ง"},
  {n:"nar",bg:"rooftop",t:"คืนนั้นคุณเจอรินนั่งอยู่บนดาดฟ้าค่าย สมุดดำวางปิดอยู่บนตัก ไม่ได้จดอะไรเลย"},
  {n:"rin",f:"sad",l:"casual",t:"สมัยมัธยมฉันได้ทุนเรียนดีค่ะ ได้ที่หนึ่งทุกเทอม แล้วก็มีคนไม่ชอบ"},
  {n:"rin",f:"sad",l:"casual",t:"พวกนั้นดักฉันหลังตึกเรียน ผลักจนล้ม เหยียบแว่นจนแตก แล้วพูดประโยคเดียวกับวันนี้ เก่งแต่เรียน ตัวแค่นี้ ผลักทีเดียวก็ล้ม"},
  {n:"rin",f:"sad",l:"casual",t:"ฉันบอกพ่อแม่ว่าแว่นแตกเพราะเล่นบาสค่ะ พ่อแม่ไม่เคยรู้จนถึงวันนี้"},
  {n:"rin",f:"flustered",l:"casual",t:"หลังจากนั้นฉันแอบไปเรียนมวยที่ยิมเล็ก ๆ หลังตลาด ทุกเย็นหลังเรียนพิเศษ ปีกว่าต่อมาพวกนั้นดักฉันอีก …คราวนั้นฉันไม่ล้ม"},
  {n:"rin",f:"sad",l:"casual",t:"ตั้งแต่นั้นฉันไม่ยอมให้ใครเห็นว่าอ่อนแออีก ร่างกายต้องแข็งแรง ทุกอย่างต้องคำนวณได้ …แต่วันนี้แค่ประโยคเดียว ฉันก็กลับไปเป็นเด็กหลังตึกคนนั้น"},
  {choice:[
   {t:"เธอไม่เคยอ่อนแอเลย พวกนั้นต่างหากที่แย่ แล้วการที่เธอลุกขึ้นสู้ ก็พิสูจน์ว่าเธอแกร่งยกกำลังสอง",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",4);(G.flags=G.flags||{}).rinStrong=1;},then:[{n:"rin",f:"surprised",l:"casual",t:"…ยกกำลังสอง"},{n:"rin",f:"flustered",l:"casual",t:"สมการนี้ฉันไม่เคยคิดจะเขียนเลยค่ะ ฉันคิดมาตลอดว่าตัวแปรที่ผิดคือฉัน"},{n:"nar",t:"รินเปิดสมุดดำ เขียนบรรทัดเดียวที่หน้าแรก แล้วยื่นให้คุณอ่าน: แกร่ง² ไม่ต้องพิสูจน์ซ้ำ"},{n:"rin",f:"happy",l:"casual",t:"พรุ่งนี้ถ้าเจอเขาอีก ฉันจะทักก่อนค่ะ …แค่ทัก ไม่ต้องคำนวณ"}]},
   {t:"ลืมเรื่องพวกนั้นไปเถอะ ผ่านมานานแล้ว",fx:G=>{add(G,"rin","bond",1);add(G,"rin","morale",-2);(G.flags=G.flags||{}).rinScarCold=1;},then:[{n:"rin",f:"sad",l:"casual",t:"…ค่ะ ฉันลืมไปนานแล้วค่ะ"},{n:"nar",t:"แต่คืนนั้นไฟห้องวิเคราะห์เปิดอยู่จนตีสาม"}]}]}]},
 {id:"rin_kidgame",look:"casual",bg:"camp",when:G=>absWeek(G)>=34&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"หลังคลาสวันเสาร์ รินนั่งเล่นหมากฮอสกับเด็กผู้หญิงตัวเล็กที่สุดในคลาส"},
  {n:"rin",f:"happy",l:"casual",t:"ตาที่ห้าแล้วค่ะ ฉันชนะห้าศูนย์ เธอเดินหมากตามดวงเหมือนมะลิเลย"},
  {n:"nar",t:"เด็กน้อยปากเบะ น้ำตาเริ่มคลอ รินยังจัดหมากตาที่หกอย่างจริงจัง"},
  {n:"rin",f:"pout",l:"casual",t:"ถ้าฉันยอมแพ้ให้ เธอจะเรียนรู้ผิดค่ะ เกมคือเกม"},
  {choice:[
   {t:"ริน ลองสอนเขาแทนที่จะชนะเขาสิ",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",3);},then:[
    {n:"rin",f:"surprised",l:"casual",t:"…สอนเหรอคะ"},
    {n:"nar",t:"ตาที่หก รินกระซิบบอกเด็กทีละตาว่าควรเดินตรงไหน เด็กชนะ แล้วกระโดดกอดรินจนแว่นเบี้ยว"},
    {n:"rin",f:"flustered",l:"casual",t:"ฉันแพ้แล้วรู้สึกดีกว่าตอนชนะห้าตาค่ะ …ข้อมูลนี้ฉันต้องคิดนาน"}]},
   {t:"ปล่อยรินเล่นไป เกมคือเกม",fx:G=>{add(G,"rin","morale",-3);(G.flags=G.flags||{}).rinKidGone=1;},then:[
    {n:"nar",t:"รินชนะตาที่หก เด็กร้องไห้วิ่งไปหากะทิ"},
    {n:"kati",f:"angry",l:"casual",t:"พี่ริน! น้องเขาเพิ่งเจ็ดขวบนะคะ!"},
    {n:"nar",t:"เสาร์ถัดมา เด็กคนนั้นไม่มาคลาส แม่ของเธอบอกกะทิว่าลูกไม่อยากมาแล้ว"},
    {n:"rin",f:"sad",l:"casual",t:"…ฉันชนะหกตา แล้วเสียนักเรียนไปหนึ่งคนค่ะ"}]}]}]},
 {id:"rin_grown",look:"casual",bg:"kitchen",when:G=>inCamp(G,"rin")&&!!G.seen.rin_kidgame&&kcLate(G,30),steps:[{inject:G=>RIN_GROWN(G,{})}]},

 /* v1.91.442 (Man, 11 Dec): Ploy — the all-sports "genius" who actually worked for it; good at everything until it felt empty, chose Muay Thai because the ring makes her heart race; chill underneath, cares from a distance, and the one who makes the first move */
 {id:"ploy_genius",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_quiet)&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+6&&hAt(G,"ploy")>=6,steps:[
  {n:"nar",bg:"camp",t:"เย็นวันศุกร์ หลังพลอยคุมซ้อมรุ่นน้องครบสิบยก เด็กฝึกสองคนนั่งหอบอยู่หลังกระสอบ ไม่รู้ว่าคุณกับพลอยยืนอยู่หลังเสา"},
  {n:"npc",who:"เด็กฝึกในค่าย",t:"ใครจะไปซ้อมแบบพี่พลอยได้ล่ะ เขาเป็นอัจฉริยะนี่ เกิดมาก็เก่งแล้ว"},
  {n:"npc",who:"เด็กฝึกในค่าย",t:"นั่นดิ เราซ้อมไปก็ไม่มีวันเป็นแบบนั้นหรอก"},
  {n:"nar",t:"พลอยไม่พูดอะไร หยิบผ้าขนหนูพาดบ่า แล้วเดินออกไปทางแปลงผัก"},
  {n:"nar",t:"คุณตามไปเจอพลอยรดน้ำต้นพริก ทั้งที่เพิ่งรดไปเมื่อเช้า"},
  {n:"ploy",f:"happy",l:"casual",t:"ไม่ได้โกรธ เด็กมันพูดถูกครึ่งหนึ่ง พี่เรียนรู้เร็วจริง ร่างกายก็โตเร็ว"},
  {n:"ploy",f:"sad",l:"casual",t:"แต่อีกครึ่งคือพี่ตื่นตีห้ามาตั้งแต่ห้าขวบ วิ่งขึ้นเขาจนอ้วกตอนสิบขวบ ไม่มีใครเห็นครึ่งนั้น"},
  {n:"ploy",f:"sad",l:"casual",t:"แล้วพอเก่งไปหมดทุกอย่าง พี่เคยรู้สึกว่างเปล่านะ ไม่รู้ว่าชอบอะไรจริงสักอย่าง หรือแค่ทำได้"},
  {n:"ploy",f:"flustered",l:"casual",t:"มวยเป็นอย่างเดียวที่ขึ้นเวทีแล้วใจเต้น ตั้งแต่ไฟต์แรกจนถึงวันนี้ …พี่เลยเลือกมัน"},
  {choice:[
   {t:"ฉันเห็นครึ่งที่พวกเขาไม่เห็นนะ ตีห้าทุกเช้า",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",3);(G.flags=G.flags||{}).ployEffort=1;},then:[{n:"ploy",f:"surprised",l:"casual",t:"…คุณนับด้วยเหรอ"},{n:"ploy",f:"happy",l:"casual",t:"งั้นพรุ่งนี้พี่จะปลุกสองคนนั้นตีห้า ให้เห็นครึ่งนั้นเอง"},{n:"nar",t:"เช้าวันต่อมา เด็กสองคนวิ่งขึ้นเขาตามพลอยจนหอบ และไม่มีใครพูดคำว่าอัจฉริยะอีก"}]},
   {t:"ไปบอกเด็ก ๆ ให้เลิกพูดแบบนั้นดีไหม",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"ไม่ต้อง ปล่อยเขาคิดไป พี่รู้ตัวเองก็พอ"},{n:"nar",t:"พลอยกลับไปรดน้ำต้นพริกต่อ มุมปากยกขึ้นนิดหนึ่ง"}]}]}]},
 {id:"ploy_move",look:"casual",bg:"night",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_genius)&&hAt(G,"ploy")>=12&&(!lovList(G).length||isLov(G,"ploy")),steps:[
  {n:"nar",bg:"night",t:"สี่ทุ่ม คุณยังนั่งทำบัญชีอยู่ในห้องทำงาน พลอยเคาะประตูสองที แล้วเดินเข้ามาโดยไม่รอคำตอบ วางนมอุ่นแก้วหนึ่งไว้ข้างแล็ปท็อป"},
  {n:"ploy",f:"happy",l:"casual",t:"ห้องนี้ไฟเปิดดึกทุกคืน ฉันนับแล้ว สิบสองคืนติด"},
  {n:"ploy",f:"happy",l:"casual",t:"คุณดูแลทุกคนในค่าย …แล้วใครดูแลคุณ"},
  {n:"nar",t:"เธอดึงเก้าอี้มานั่งข้าง ๆ ใกล้กว่าปกติ เอียงหน้ามองคุณนิ่ง ๆ"},
  {n:"ploy",f:"happy",l:"casual",t:"หลบตาทำไม หน้าแดงด้วยนะ ฉันแค่ถามเฉย ๆ"},
  {choice:[
   {t:"ก็เธอนั่งใกล้ขนาดนี้",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"อ้อ ใกล้ไปเหรอ"},{n:"nar",t:"เธอไม่ขยับออกไปแม้แต่เซนติเมตรเดียว"},{n:"ploy",f:"happy",l:"casual",t:"ดื่มนมให้หมดก่อน แล้วค่อยบอกว่าจะให้ฉันนั่งตรงนี้ต่อไหม"}]},
   {t:"ไม่ได้หน้าแดงสักหน่อย",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"งั้นมองหน้าฉันตอนพูดสิ"},{n:"nar",t:"คุณมองได้สามวินาที พลอยหัวเราะเบา ๆ เป็นครั้งแรกที่คุณได้ยินเธอหัวเราะแบบนั้น"},{n:"ploy",f:"happy",l:"casual",t:"สามวินาที …ไว้ค่อยเพิ่มเป็นห้า"}]}]},
  {n:"nar",t:"ก่อนออกจากห้อง พลอยกดปิดแล็ปท็อปให้ บอกว่าบัญชีรอได้ คุณไปนอน"}]},
 {id:"ploy_alone",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+14,steps:[
  {n:"nar",t:"ฝนเพิ่งหยุด แปลงผักหลังค่ายจมน้ำครึ่งแปลง พลอยขุดร่องระบายน้ำคนเดียวตั้งแต่ตีห้า"},
  {n:"nar",t:"กะทิ มะลิ ฟ้า ยืนถือจอบรออยู่ข้างแปลง พลอยบอกทุกคนให้ไปซ้อม"},
  {n:"ploy",f:"angry",l:"train",t:"พี่ทำเองได้ แปลงของพี่ พวกเธอมีไฟต์ใกล้แล้ว"},
  {n:"nar",t:"จอบในมือพลอยหยุดกลางอากาศ เธอยกมือข้างหนึ่งกุมหลังไว้แล้วแสร้งทำเป็นไม่มีอะไร"},
  {choice:[
   {t:"หยิบจอบอีกอันแล้วลงไปขุดข้าง ๆ เธอ",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);const f=G.F.ploy;f.fatigue=Math.min(100,f.fatigue+4);},then:[
    {n:"ploy",f:"pout",l:"casual",t:"…บอกแล้วว่าทำเองได้"},
    {n:"nar",t:"แต่เธอไม่ไล่ใครอีก ทีละคนทยอยลงมาขุด ฟ้าขุดเร็วที่สุด มะลิขุดไปร้องเพลงไป ร่องระบายน้ำเสร็จก่อนเที่ยง"},
    {n:"ploy",f:"flustered",l:"casual",t:"…หลายคนช่วยกัน มันเร็วกว่าที่คิดนะ"}]},
   {t:"สั่งให้พลอยพักหลัง ฉันจะคุมแปลงผักแทน",fx:G=>{add(G,"ploy","bond",1);const f=G.F.ploy;f.fatigue=Math.max(0,f.fatigue-8);add(G,"ploy","morale",-3);(G.flags=G.flags||{}).ployProud=1;},then:[
    {n:"ploy",f:"angry",l:"casual",t:"…คุณปลูกผักเป็นเหรอ"},
    {n:"nar",t:"สองวันต่อมา ผักบุ้งของคุณเหี่ยวไปสามต้น พลอยกลับมารดน้ำเองทั้งที่ยังเดินหลังตรงไม่ได้"},
    {n:"nar",t:"ทั้งอาทิตย์นั้นพลอยตอบคุณแค่ 'อืม' แต่คุยกับผักบุ้งทุกเช้า"}]}]}]},
 {id:"ploy_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).ployJoinedAbs;return inCamp(G,"ploy")&&!!G.seen.ploy_alone&&j!=null&&absWeek(G)>=j+(G.region?80:40);},steps:[{inject:G=>PLOY_GROWN(G,{})}]},

 /* v1.91.441 (Man, 11 Dec): Fah — confidence covering sadness; boys look away; her eighth-grade crush called her scary. Untie: "you're already cute, I've always known" */
 {id:"fah_cute",look:"casual",bg:"food",when:G=>inCamp(G,"fah")&&!!(G.seen&&G.seen.fah_hood)&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+8&&hAt(G,"fah")>=12&&!!((G.chatSeen||{}).fah||[]).includes("f_dad"),steps:[
  {n:"nar",bg:"food",t:"ฟ้าลากคุณไปร้านหมูกระทะริมถนน ป้าเจ้าของร้านเห็นหน้าก็วางทัพพีวิ่งมากอด"},
  {n:"npc",who:"ป้าร้านหมูกระทะ",t:"อีหนูฟ้า! โตเป็นสาวแล้ว! ตอนเด็กมาล้างจานที่นี่ ตัวแค่เอวป้า วันนี้ป้าเลี้ยงเอง!"},
  {n:"nar",t:"โต๊ะข้าง ๆ หันมาทัก ทั้งคนขายน้ำแข็ง ทั้งพี่ร้านเหล้าตรงข้าม ทุกคนรู้จักฟ้า"},
  {n:"nar",t:"แล้วผู้ชายคนหนึ่งเดินเข้ามากับแฟน พอเห็นฟ้าก็ชะงัก หลบตา แล้วขอเปลี่ยนไปนั่งโต๊ะไกลสุด"},
  {n:"fah",f:"happy",l:"casual",t:"ป้า! เอาหมูเพิ่มอีกสามจาน! วันนี้ฟ้ากินให้ร้านเจ๊งเลย!"},
  {n:"nar",t:"ฟ้าหัวเราะเสียงดังทั้งคืน ดังกว่าทุกครั้ง"},
  {n:"nar",bg:"river_night",t:"ขากลับ เดินเลียบแม่น้ำปิง ฟ้าเงียบไปนาน"},
  {n:"fah",f:"sad",l:"casual",t:"นายเห็นไหม เขาหลบตาฟ้า ผู้ชายแทบทุกคนก็เป็นแบบนั้นแหละ"},
  {n:"fah",f:"sad",l:"casual",t:"ตอน ม.2 ฟ้าเคยชอบเขา ฟ้าเขียนจดหมายไปสารภาพ เขาตอบกลับมาบรรทัดเดียว ว่าฟ้าน่ากลัว"},
  {n:"fah",f:"sad",l:"casual",t:"เพราะปีนั้นฟ้าเข้าไปช่วยเพื่อนที่โดนแก๊งเด็กแว้นตามรังควาน ฟ้าโดนรุมจนเย็บหัวไปเจ็ดเข็ม หลังจากนั้นฟ้าเลยเริ่มเรียนมวย"},
  {n:"fah",f:"angry",l:"casual",t:"ฟ้าบอกตัวเองว่า ต่อจากนี้จะไม่มีใครทำร้ายฟ้าแบบนั้นได้อีกแล้ว …แล้วก็ไม่มีใครกล้ามองหน้าฟ้าอีกเหมือนกัน"},
  {n:"fah",f:"sad",l:"casual",t:"บางทีฟ้าก็ถามตัวเองนะ ว่าทำไมชีวิตต้องเกิดมาแบบนี้ด้วย"},
  {n:"fah",f:"flustered",l:"casual",t:"ฟ้าก็อยากน่ารัก อยากเป็นเด็กผู้หญิงที่อ่อนโยนกับคนที่ชอบเหมือนกันนะ …แต่จะให้ทำไงได้ล่ะ"},
  {choice:[
   {t:"เธอน่ารักอยู่แล้วนะ ฉันรู้มาตลอดว่าเธอเป็นคนน่ารัก",fx:G=>{add(G,"fah","bond",4);add(G,"fah","trust",4);(G.flags=G.flags||{}).fahCute=1;},then:[{n:"fah",f:"surprised",l:"casual",t:"…ห๊ะ?"},{n:"fah",f:"flustered",l:"casual",t:"น-นายพูดอะไรของนาย! …พูดอีกทีได้ไหม ฟ้าฟังไม่ทัน"},{n:"nar",t:"ฟ้าเดินเข้ามาชิดแขนคุณ ไม่พูดอะไรอีกจนถึงหน้าค่าย"},{n:"fah",f:"happy",l:"casual",t:"ฟ้าไม่ได้ร้องนะ ลมแม่น้ำมันแรง"}]},
   {t:"ใครจะกล้ามองเสืออย่างเธอล่ะ",fx:G=>{add(G,"fah","bond",1);add(G,"fah","morale",-2);(G.flags=G.flags||{}).fahCuteCold=1;},then:[{n:"fah",f:"happy",l:"casual",t:"…นั่นสิ! ฟ้าเป็นเสือนี่นา!"},{n:"nar",t:"เธอหัวเราะเสียงดัง แต่ไม่หันมามองคุณเลยตลอดทางกลับ"}]}]}]},
 {id:"fah_jo",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+10,steps:[
  {n:"nar",show:[{id:"npc:jo"}],t:"พี่โจ้เจ้าของร้านสักแวะมาที่ค่าย ถือสมุดวาดลายเล่มหนึ่งที่ฟ้าลืมไว้ที่ร้าน"},
  {n:"npc",who:"พี่โจ้",t:"ทุกคนดูนี่ ลายเสือของฟ้า สวยกว่าของพี่อีก พี่จะเอาไปแปะหน้าร้าน"},
  {n:"fah",f:"angry",l:"casual",t:"ใครบอกให้เอามาให้ดู! พี่โจ้ยุ่งไม่เข้าเรื่อง! ฟ้าไม่ได้วาดดี! เอาคืนมา!"},
  {n:"nar",t:"พี่โจ้ยิ้มค้าง วางสมุดคืนบนโต๊ะเงียบ ๆ แล้วเดินกลับไปขึ้นมอเตอร์ไซค์"},
  {choice:[
   {t:"ตามพี่โจ้ไปด้วยกัน ฟ้าไม่ได้หมายความแบบนั้น",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[
    {n:"fah",f:"flustered",l:"casual",t:"…ก็มันอาย! ทุกคนมองอยู่!"},
    {n:"nar",t:"ฟ้าวิ่งไปทันหน้าประตู ยื่นสมุดคืนให้พี่โจ้ด้วยสองมือ"},
    {n:"fah",f:"flustered",l:"casual",t:"…เอาไปแปะก็ได้ ลายที่สามสิบ แต่ห้ามเขียนชื่อฟ้านะ!"},
    {n:"npc",who:"พี่โจ้",t:"เขียนแค่ 'ลายโดยศิลปินที่ปากร้ายที่สุดในเชียงใหม่' พอ"}]},
   {t:"ให้ฟ้าใจเย็นก่อน แล้วค่อยไปขอโทษเอง",fx:G=>{add(G,"fah","morale",-3);(G.flags=G.flags||{}).fahJoCold=1;},then:[
    {n:"nar",t:"สามวันต่อมา ฟ้าแวะไปร้านสัก ซ่อมมอเตอร์ไซค์ของพี่โจ้ให้ฟรีโดยไม่พูดอะไรสักคำ"},
    {n:"nar",t:"พี่โจ้รับรถคืน พูดขอบใจคำเดียว ผนังหน้าร้านที่เคยเว้นไว้รอลายเสือยังว่างอยู่อย่างนั้น"},
    {n:"fah",f:"pout",l:"casual",t:"ก็ไม่ได้อยากให้แปะอยู่แล้ว"}]}]}]},
 {id:"fah_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).fahJoinedAbs,F=G.region&&G.region.final;return inCamp(G,"fah")&&!!G.seen.fah_jo&&((F&&F.won&&absWeek(G)>(F.wonAbs||0))||(j!=null&&absWeek(G)>=j+(G.region?80:40)));},steps:[
  {n:"nar",t:"คืนพายุเข้า ไฟค่ายดับ ทุกคนนั่งรวมกันในห้องซ้อม ฟ้านั่งอยู่กลางวง วาดลายเสือใต้แสงไฟฉาย"},
  {n:"nar",t:"ฟ้าผ่าลงที่ไหนสักแห่งใกล้ ๆ ทุกคนสะดุ้ง กะทิคว้าแขนมะลิไว้ ปากกาในมือฟ้าไม่หยุดเลย"},
  {inject:G=>G.region&&G.region.warm&&G.region.warm.fah_storm?[{n:"nar",t:"ไม่มีใครต้องถือหมอนมานอนเบียดเป็นเพื่อนเหมือนคืนพายุตอนออกทริปอีกแล้ว"}]:[]},
  {n:"kati",f:"surprised",l:"casual",t:"ฟ้า ไม่กลัวแล้วเหรอ"},
  {n:"fah",f:"pout",l:"casual",t:"กลัว! …วาดอยู่ไม่เห็นเหรอ ห้ามมาเขย่า"},
  {n:"fah",f:"flustered",l:"casual",t:"เสือตัวใหญ่ ล้อมด้วยเสือตัวเล็กหกตัว …ตัวที่หกไม่มีลาย เพราะนายไม่ใช่เสือ ไม่ได้หมายความอะไรนะ!"},
  {inject:G=>{if(!(G.flags&&G.flags.fahCuteCold))return [];G.flags.fahCuteCold=0;G.flags.fahCute=1;return [
   {n:"fah",f:"flustered",l:"casual",t:"นาย… คืนที่ร้านหมูกระทะ ฟ้าหัวเราะกลบอีกแล้ว ทั้งที่อยากให้นายพูดอย่างอื่น"},
   {n:"nar",t:"คุณบอกเธอว่าเธอน่ารักอยู่แล้ว และรู้มาตลอด ฟ้าหยุดวาดไปครึ่งวินาที"},
   {n:"fah",f:"happy",l:"casual",t:"…ช้าไปตั้งหลายเดือน แต่ฟ้าจะนับว่าได้ยินแล้วนะ"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.fahJoCold))return [];G.flags.fahJoCold=0;return [
   {n:"fah",f:"flustered",l:"casual",t:"…ลายนี้ฟ้าจะเอาไปให้พี่โจ้แปะหน้าร้าน แบบมีชื่อฟ้าด้วย"},
   {n:"nar",t:"สามวันต่อมา ผนังหน้าร้านสักที่เคยว่างมีลายเสือหกตัวแปะอยู่ มุมขวาล่างเขียนตัวเล็ก ๆ ว่า 'ฟ้า'"}];}},
  {choice:[
   {t:"เก็บลายนี้ไว้เป็นลายแรกของร้านสัก",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[{n:"fah",f:"happy",l:"casual",t:"จองแล้วห้ามเปลี่ยนใจ! ลายแรกของร้านฟ้าเป็นของค่ายเรา"}]},
   {t:"ยื่นไฟฉายให้อีกกระบอก",fx:G=>{add(G,"fah","bond",3);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",l:"casual",t:"ขอบใจ ฟ้าจะได้ลงสีหางถูก"}]}]}]}
);

/* v1.91.428 (Man: "fill every thin pair"): Mali × Ploy had no story scene of their own, Rin × Fah and Mali × Fah only gags.
   One quiet scene per pair, built on their everyday side (Ploy's hidden romance novel + Mali's TV drama, Ploy's garden + Mali's house for her mother,
   Fah's motorbike + Rin's burnt eggs, Mali's late father + Fah's parents who never came back). Each waits a few weeks after the last one. */
const pairAfter=(G,id,w)=>!!G.seen[id]&&gameWeek(G)-((G.seenAbs||{})[id]||0)>=w;
const sinceJoin=(G,id,w)=>{const a=(G.flags||{})[id+"JoinedAbs"],b=(G.seenAbs||{})[id+"_join"],t=a!=null?a:b!=null?b:-999;return gameWeek(G)-t>=w;};
EVENTS.push(
 {id:"mp_novel",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&sinceJoin(G,"ploy",3),steps:[
  {n:"nar",t:"คืนวันศุกร์ ละครหลังข่าวถึงตอนที่พระเอกวิ่งตามรถไฟขบวนสุดท้าย มะลินั่งกอดหมอนอยู่หน้าทีวี"},
  {n:"nar",t:"มีเสียงสูดจมูกดังมาจากโซฟาด้านหลัง พลอยนั่งถือนิตยสารมวยอยู่ แต่นิตยสารกลับหัว"},
  {n:"mali",f:"surprised",l:"casual",t:"พี่พลอย… ร้องไห้เหรอคะ!?"},
  {n:"ploy",f:"flustered",l:"casual",t:"…ฝุ่นเข้าตา"},
  {n:"nar",t:"นิตยสารเลื่อนลงจากตัก มีนิยายปกสีชมพูเล่มเล็กซ่อนอยู่ข้างใน ชื่อเรื่องเดียวกับละครในทีวี"},
  {n:"mali",f:"happy",l:"casual",t:"ละครเรื่องนี้ทำมาจากนิยายเล่มนี้ใช่ไหมคะ~ มะลิอยากรู้ตอนจบมาสามอาทิตย์แล้ว!"},
  {n:"ploy",f:"pout",l:"casual",t:"…พี่อ่านจบแล้ว แต่พี่ไม่บอก ดูเอาเอง"},
  {n:"mali",f:"happy",l:"casual",t:"งั้นวันศุกร์หน้ามาดูด้วยกันนะคะ มะลิจะซื้อทิชชูแพ็กใหญ่มาเผื่อ~ ลดสิบสองบาท"},
  {choice:[
   {t:"นั่งดูตอนจบด้วยกันเงียบ ๆ",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",3);add(G,"ploy","morale",4);},then:[
    {n:"nar",t:"ไม่มีใครพูดอะไรจนละครจบ มีแต่เสียงดึงทิชชูสลับกันจากสองฝั่งโซฟา"},
    {n:"ploy",f:"happy",l:"casual",t:"…วันศุกร์หน้า สองทุ่มตรง อย่ามาสาย"}]},
   {t:"สัญญาว่าจะไม่บอกฟ้า",fx:G=>{add(G,"ploy","trust",4);add(G,"mali","bond",2);},then:[
    {n:"mali",f:"happy",l:"casual",t:"ชมรมลับวันศุกร์ค่ะ~ สมาชิกสามคน ห้ามมีคนที่สี่!"},
    {n:"ploy",f:"flustered",l:"casual",t:"…ทำไมคุณถึงได้เป็นสมาชิกด้วย"}]}]}]},

 {id:"mp_backfoot",look:"train",bg:"camp",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&pairAfter(G,"mp_novel",5),steps:[
  {n:"nar",t:"มะลิเตะเป้าเต็มแรงแล้วเซไปข้างหน้าเป็นรอบที่สี่ เท้าหลังลอยจากพื้นทุกครั้ง"},
  {n:"mali",f:"pout",l:"train",t:"อีกแล้ว! มะลิออกแรงตั้งเยอะ แต่แรงหายไปไหนหมดก็ไม่รู้~"},
  {n:"ploy",f:"happy",l:"train",t:"เท้าหลังเธอไม่ลงดิน แรงมันเลยไม่มีที่เริ่ม มากับพี่หน่อย"},
  {n:"nar",t:"พลอยพามะลิไปที่แปลงผักหลังค่าย แล้วยื่นต้นกล้าพริกให้หนึ่งต้น"},
  {n:"ploy",f:"happy",l:"casual",t:"ปักลงไป ถ้าปักตื้น รดน้ำทีเดียวก็ล้ม ถ้าปักลึกพอ ลมแรงแค่ไหนมันก็ยืนอยู่ได้"},
  {n:"mali",f:"flustered",l:"casual",t:"เหมือนเสาบ้านเลยค่ะ ช่างที่ไชยาบอกแม่ว่าเสาต้องลงลึกเมตรครึ่ง มะลิจ่ายค่าลงเสาไปแล้วสี่ต้น"},
  {n:"ploy",f:"happy",l:"casual",t:"งั้นเท้าหลังเธอก็คือเสาต้นที่ห้า"},
  {n:"nar",t:"เย็นนั้นมะลิเตะเป้าอีกยี่สิบครั้ง เซแค่ครั้งเดียว แล้วหันไปชี้ต้นพริกในแปลงที่ยังยืนตรงอยู่"},
  {n:"mali",f:"happy",l:"casual",t:"พี่พลอยคะ ต้นนั้นต้นของมะลินะ ห้ามใครเด็ด! พอออกเม็ดแล้วมะลิจะส่งไปให้แม่~"},
  {choice:[
   {t:"ชมว่าเป็นครูกับศิษย์ที่เข้ากันดี",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",2);add(G,"mali","morale",4);},then:[
    {n:"ploy",f:"flustered",l:"casual",t:"…พี่ไม่ได้เป็นครู พี่แค่ไม่อยากเห็นใครล้มซ้ำที่เดิม"}]},
   {t:"ถามพลอยว่าเริ่มปลูกผักตั้งแต่เมื่อไหร่",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[
    {n:"ploy",f:"sad",l:"casual",t:"ตอนเข่าเจ็บครั้งแรก ซ้อมไม่ได้สามเดือน พี่ตื่นมาปักต้นกล้าแทนทุกเช้า"},
    {n:"ploy",f:"happy",l:"casual",t:"…ต้นไม้ไม่เคยถามว่าเมื่อไหร่จะกลับไปชก"}]}]}]},

 {id:"rf_bike",look:"casual",bg:"camp",when:G=>inCamp(G,"rin")&&inCamp(G,"fah")&&sinceJoin(G,"fah",4),steps:[
  {n:"nar",t:"เช้าวันอาทิตย์ มอเตอร์ไซค์ของฟ้าสตาร์ตไม่ติด ฟ้านั่งยองอยู่ข้างรถ รินยืนถือคลิปบอร์ดอยู่ข้าง ๆ"},
  {n:"rin",f:"happy",l:"casual",t:"ฉันจดไว้ค่ะ สัปดาห์นี้ฟ้าเตะสตาร์ตไปสี่สิบเจ็ดครั้ง ติดเก้าครั้ง อัตราสำเร็จสิบเก้าเปอร์เซ็นต์"},
  {n:"fah",f:"pout",l:"casual",t:"พี่รินไม่ต้องนับ! ช่วยถือไขควงก็พอ!"},
  {n:"nar",t:"ฟ้าเอียงหูแนบเครื่อง บิดคันเร่งทีละนิด แล้วชี้ไปที่ท่อเส้นหนึ่งโดยไม่ต้องเปิดคู่มือ"},
  {n:"fah",f:"happy",l:"casual",t:"ตรงนี้! เสียงมันหวีดแปลก ๆ ลมรั่ว ยายบอกว่ารถก็เหมือนคน ฟังเสียงมันก่อน แล้วค่อยแก้"},
  {n:"rin",f:"surprised",l:"casual",t:"…ฟ้าไม่ได้วัดอะไรเลยนะคะ"},
  {n:"fah",f:"happy",l:"casual",t:"ไม่ต้องวัด! ฟัง!"},
  {n:"rin",f:"flustered",l:"casual",t:"ป้าแดงก็พูดแบบนี้ค่ะ ทำกับข้าวต้องชิม ไม่ใช่ชั่ง …ไข่เจียวของฉันไหม้ไปแล้วสิบสี่ฟอง"},
  {n:"fah",f:"happy",l:"casual",t:"งั้นพรุ่งนี้มาเจียวไข่กับฟ้า ฟ้าสอนฟังเสียงน้ำมันให้! แลกกับพี่รินทำตารางเช็กรถให้ฟ้า ฟ้าลืมเปลี่ยนน้ำมันเครื่องทุกที"},
  {choice:[
   {t:"ขอเป็นกรรมการชิมไข่เจียว",fx:G=>{add(G,"rin","bond",3);add(G,"fah","bond",3);add(G,"rin","morale",4);},then:[
    {n:"nar",t:"วันรุ่งขึ้น ไข่เจียวฟองที่สิบห้าของรินออกมาเหลืองทั้งแผ่น ฟ้ากินหมดแล้วขอเพิ่ม"},
    {n:"rin",f:"happy",l:"casual",t:"ฉันจดไว้แล้วค่ะ …เสียงน้ำมันตอนพร้อมเหมือนเสียงฝนตกเบา ๆ"}]},
   {t:"ให้รินลองเตะสตาร์ตดูบ้าง",fx:G=>{add(G,"rin","morale",5);add(G,"fah","bond",2);},then:[
    {n:"nar",t:"รินเตะสตาร์ตครั้งเดียว เครื่องติด แล้วเธอก็ยืนนิ่งไปพักหนึ่ง"},
    {n:"fah",f:"angry",l:"casual",t:"ไม่ยุติธรรม!! ฟ้าเตะมาสี่สิบเจ็ดครั้งแล้วนะ!"},
    {n:"rin",f:"happy",l:"casual",t:"อัตราสำเร็จของฉันร้อยเปอร์เซ็นต์ค่ะ ฉันจะไม่เตะครั้งที่สองแล้ว ตัวเลขจะได้สวยแบบนี้ตลอดไป"}]}]}]},

 {id:"mf_drama",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"fah")&&sinceJoin(G,"fah",8),steps:[
  {n:"nar",t:"คืนที่ฝนตก ละครหลังข่าวถึงตอนที่พ่อของนางเอกจากไปในโรงพยาบาล มะลินั่งกอดหมอนอยู่หน้าทีวีคนเดียว"},
  {n:"nar",t:"ฟ้าเดินผ่านมาสามรอบ อ้างว่ามาหาน้ำ รอบที่สี่เธอนั่งลงที่ปลายโซฟา"},
  {n:"fah",f:"pout",l:"casual",t:"ละครเศร้าแบบนี้ดูทำไม! ดูแล้วก็ร้อง!"},
  {n:"mali",f:"sad",l:"casual",t:"พ่อมะลิก็ไปแบบนี้ค่ะ ตอนมะลิสิบสี่ พ่อผูกประเจียดให้มะลิแล้ว แต่ไม่ทันเห็นมะลิชนะ"},
  {n:"nar",t:"ฟ้านิ่งไป แล้วดึงผ้าห่มลายเสือมาคลุมให้มะลิครึ่งผืน"},
  {n:"fah",f:"sad",l:"casual",t:"พ่อฟ้าไม่อยู่แล้ว แม่ยังอยู่ แต่ไปตั้งแต่คืนพายุแล้วไม่กลับมา ฟ้าคิดถึงแม่ไม่ได้ คิดถึงทีไรก็โกรธทุกที"},
  {n:"fah",f:"sad",l:"casual",t:"บางทีฟ้าก็อิจฉาคนที่คิดถึงพ่อได้โดยไม่ต้องโกรธแบบมะลิ"},
  {n:"fah",f:"flustered",l:"casual",t:"เดี๋ยว! ฟ้าพูดไม่ดี! ไม่ได้หมายความว่าดีที่พ่อมะลิไม่อยู่นะ!"},
  {n:"mali",f:"happy",l:"casual",t:"มะลิรู้ค่ะ~ งั้นพ่อมะลิแบ่งให้พี่ฟ้าคิดถึงด้วยครึ่งหนึ่งนะ พ่อชอบคนพูดตรง ๆ พ่อต้องชอบพี่ฟ้าแน่เลย"},
  {n:"nar",t:"ละครจบไปนานแล้ว ทั้งสองคนยังนั่งอยู่ใต้ผ้าห่มผืนเดียวกัน ดูโฆษณาผงซักฟอกจนจบ"},
  {choice:[
   {t:"ชงโกโก้ร้อนมาให้สองแก้ว",fx:G=>{add(G,"mali","bond",3);add(G,"fah","bond",3);},then:[
    {n:"fah",f:"happy",l:"casual",t:"แก้วฟ้าใส่มาร์ชเมลโลว์ด้วยนะ! แก้วมะลิด้วย!"}]},
   {t:"ชวนสองคนไปเยี่ยมยายของฟ้าด้วยกันสักวัน",fx:G=>{add(G,"fah","trust",4);add(G,"mali","bond",2);add(G,"fah","morale",4);},then:[
    {n:"fah",f:"surprised",l:"casual",t:"ยายต้องดีใจแน่! ยายบ่นทุกทีว่าฟ้าไม่เคยพาเพื่อนผู้หญิงกลับบ้าน"},
    {n:"mali",f:"happy",l:"casual",t:"มะลิจะทำขนมจีนแกงไตปลาไปฝากยายค่ะ~ ยายกินเผ็ดได้ไหมคะ"},
    {n:"fah",f:"happy",l:"casual",t:"ยายกินเผ็ดกว่าฟ้าอีก!"}]}]}]}
);

/* v1.91.446 (Man: "more ways back, please, sometimes I pick wrong and it's sad"): every bad choice in a knot scene now gets a second
   chance at camp a few weeks later, on top of the fix in her growth scene. Both choices here mend it. */
EVENTS.push(
 {id:"kati_nun2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"kati")&&!!(G.flags&&G.flags.nunCold)&&pairAfter(G,"kati_nun_cart",5),steps:[
  {n:"nar",t:"เช้าวันอาทิตย์ กะทิเดินผ่านตลาดเช้าสามรอบ ทุกรอบหยุดห่างจากรถกาแฟของนุ่นสิบก้าวพอดี"},
  {n:"kati",f:"sad",l:"casual",t:"นุ่นยังไม่เรียกหนูว่าทิเลยค่ะ เรียก 'กะทิ' เต็ม ๆ เหมือนคนแปลกหน้า"},
  {n:"nar",t:"กะทิหันมามองคุณ",choice:[{t:"\"ไปด้วยกัน ซื้อแก้วแรกของวันนี้\"",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun_cool"}],t:"กะทิสั่งเสียงสั่น 'ลาเต้เย็นหนึ่ง… แล้วก็ขอโทษหนึ่งที่' นุ่นเงียบไปครู่หนึ่ง แล้วเขียนชื่อบนแก้วด้วยปากกาเมจิก"},{n:"kati",f:"happy",l:"casual",show:[{id:"npc:nun"}],t:"…เขียนว่า 'ทิ' ค่ะ ผู้จัดการ เขียนว่าทิ!"}]},{t:"\"ทำป้ายเชียร์ร้านนุ่นแบบที่เขาเคยทำให้เธอ\"",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun"}],t:"กะทิเขียนป้ายด้วยมือตัวเอง สะกดผิดหนึ่งคำ ตั้งใจหรือไม่ก็ไม่รู้ นุ่นหัวเราะจนต้องวางแก้ว"},{n:"kati",f:"happy",l:"casual",t:"นุ่นบอกว่า 'สะกดผิดแบบนี้ ต้องเป็นทิแน่ ๆ' ค่ะ"}]}]}]},
 {id:"mali_rin2",look:"casual",bg:"kitchen",pri:2,when:G=>inCamp(G,"mali")&&inCamp(G,"rin")&&!!(G.flags&&G.flags.maliRinCold)&&pairAfter(G,"mali_split",5),steps:[
  {n:"nar",t:"ดึก ๆ มะลิทอดขนมครกอยู่คนเดียวในครัว ทำไว้สองถาด ถาดหนึ่งไม่ใส่ต้นหอม แบบที่รินชอบ"},
  {n:"mali",f:"sad",l:"casual",t:"มะลิกับพี่รินยังไม่ได้คุยกันดี ๆ เลยค่ะตั้งแต่เรื่องหมูกระทะ … มะลิไม่รู้จะเริ่มยังไง"},
  {n:"nar",t:"มะลิมองถาดที่ไม่ใส่ต้นหอม",choice:[{t:"\"เดินเอาไปให้พร้อมกันไหม\"",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",2);},then:[{n:"rin",f:"surprised",l:"casual",t:"…ไม่ใส่ต้นหอม มะลิจำได้ด้วยเหรอคะ"},{n:"mali",f:"happy",l:"casual",t:"จำค่ะ~ แล้วมะลิก็ขอโทษที่งก เรื่องค่าเทอมน้องมะลิควรบอกตรง ๆ"}]},{t:"\"เขียนโน้ตแปะถาดไว้ก็ได้นะ\"",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",1);},then:[{n:"nar",t:"เช้ามาโน้ตของมะลิหายไป มีกระดาษแผ่นใหม่แปะแทน เป็นตารางแบ่งค่าใช้จ่ายที่ช่องของมะลิเขียนว่า 'ฟรี'"},{n:"mali",f:"happy",l:"casual",t:"พี่รินขอโทษเป็นตารางค่ะ~"}]}]}]},
 {id:"mali_fierce3",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"mali")&&!!(G.flags&&G.flags.maliFierceCold)&&pairAfter(G,"mali_fierce",4),steps:[
  {n:"nar",t:"ฟ้าหยิบไส้กรอกไม้สุดท้ายไปต่อหน้า มะลิพูดเสียงแข็งออกมาก่อนจะทันคิด 'พี่ฟ้า วางลง'"},
  {n:"mali",f:"flustered",l:"casual",t:"…ขะ ขอโทษค่ะ มะลิไม่ได้ตั้งใจ ปกติมะลิไม่ใช่แบบนี้"},
  {n:"nar",t:"มะลิก้มหน้า รอให้คุณพูดเหมือนวันนั้น",choice:[{t:"\"ไม่ต้องขอโทษ วันนั้นฉันพูดผิดเอง ดุก็เป็นเธอ\"",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"surprised",l:"casual",t:"…ผู้จัดการจำได้ด้วยเหรอคะ"},{n:"fah",f:"pout",l:"casual",t:"ฟ้าวางแล้ว! ดุจริงด้วย!"},{n:"mali",f:"happy",l:"casual",t:"ดุค่ะ~ แล้วก็ไม่ขอโทษด้วย"}]},{t:"หยิบไส้กรอกจากมือฟ้า ส่งให้มะลิ",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"…ผู้จัดการเข้าข้างมะลิตอนดุด้วย"},{n:"mali",f:"happy",l:"casual",t:"งั้นต่อไปมะลิจะดุให้ดูบ่อย ๆ นะคะ~"}]}]}]},
 {id:"rin_scar2",look:"casual",bg:"night",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinScarCold)&&pairAfter(G,"rin_scar",4),steps:[
  {n:"nar",t:"ตีสอง ไฟห้องวิเคราะห์ยังเปิด รินนั่งดูคลิปตัวเองโดนน็อกตอนสิบเก้าซ้ำ ๆ สมุดดำเปิดค้างหน้าที่ว่างเปล่า"},
  {n:"rin",f:"sad",l:"casual",t:"วันนั้นคุณบอกให้ลืม ฉันลองแล้วค่ะ …ลืมไม่ได้"},
  {n:"nar",t:"รินไม่หันมา",choice:[{t:"\"ฉันพูดผิด เธอไม่เคยอ่อนแอ พวกนั้นต่างหากที่แย่ แล้วที่เธอลุกขึ้นสู้ ก็คือแกร่งยกกำลังสอง\"",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"รินหยิบปากกา เขียนหน้าแรกของสมุดดำ 'แกร่ง² ไม่ต้องพิสูจน์ซ้ำ' แล้วปิดคลิป"},{n:"rin",f:"flustered",l:"casual",t:"…ไม่ได้คำนวณ แต่ฉันเชื่อค่ะ"}]},{t:"ปิดจอ แล้วนั่งลงข้าง ๆ เงียบ ๆ จนเช้า",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"ฟ้าสางรินพูดขึ้นคำเดียว 'ขอบคุณ' แล้วเขียนในสมุดว่า 'แกร่ง² — มีคนนั่งด้วยทั้งคืน'"}]}]}]},
 {id:"rin_kid2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinKidGone)&&pairAfter(G,"rin_kidgame",4),steps:[
  {n:"nar",t:"รินเจอเด็กหญิงคนนั้นที่ตลาด กำลังเล่นหมากฮอสกับยายตัวเองบนกล่องลัง"},
  {n:"rin",f:"sad",l:"casual",t:"เธอไม่มาคลาสวันเสาร์อีกเลยค่ะ เพราะฉัน"},
  {n:"nar",t:"รินยืนลังเล",choice:[{t:"\"ขอเล่นด้วยสักตา แล้วให้เธอสอนเธอแทน\"",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"nar",t:"เด็กสอนรินกินหมากแบบที่ยายสอน รินแพ้ทั้งตาโดยไม่ได้ตั้งใจแพ้เลย"},{n:"rin",f:"happy",l:"casual",t:"เสาร์นี้เธอจะมาค่ะ มาสอนฉันต่อ"}]},{t:"\"ขอโทษเขาตรง ๆ เลย\"",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"rin",f:"flustered",l:"casual",t:"ฉันเล่นจริงจังเกินไป ขอโทษนะคะ เสาร์นี้มาเล่นกันใหม่ไหม"},{n:"nar",t:"เด็กพยักหน้า แล้วยื่นหมากตัวหนึ่งให้รินเก็บไว้เป็นมัดจำ"}]}]}]},
 {id:"fah_jo2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahJoCold)&&pairAfter(G,"fah_jo",5),steps:[
  {n:"nar",t:"ฟ้านั่งวาดลายเสืออยู่หน้าค่าย วาดเสร็จแล้วฉีก วาดใหม่แล้วฉีกอีก กองกระดาษสูงเกือบถึงเข่า"},
  {n:"fah",f:"pout",l:"casual",t:"ฟ้าอยากเอาไปให้พี่โจ้ แต่ฟ้าตะคอกเขาไปแล้ว …ไม่ได้กลัวนะ!"},
  {n:"nar",t:"ฟ้าถือลายที่ดีที่สุดไว้แน่น",choice:[{t:"\"ไปด้วยกัน ฉันยืนข้าง ๆ\"",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"พี่โจ้รับลายไปดูนาน แล้วเอาเทปแปะไว้บนผนังหน้าร้านตรงที่ว่างอยู่ 'ที่ตรงนี้รอเอ็งมานานแล้ว'"},{n:"fah",f:"flustered",l:"casual",t:"…ฟ้าขอโทษ พี่โจ้ชมเฉย ๆ ฟ้าดันตะคอก"}]},{t:"\"เขียนชื่อเธอกับคำขอโทษไว้มุมกระดาษ แล้วเอาไปเสียบประตูร้าน\"",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"สองวันต่อมา พี่โจ้ส่งรูปมาให้ ลายเสือของฟ้าแปะอยู่กลางผนัง ข้างใต้เขียนว่า 'ศิลปินประจำร้าน'"},{n:"fah",f:"happy",l:"casual",t:"ประจำร้าน! นายเห็นไหม ประจำร้าน!"}]}]}]},
 {id:"fah_cute2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahCuteCold)&&pairAfter(G,"fah_cute",4),steps:[
  {n:"nar",t:"แผงตลาดนัด ฟ้าหยิบกิ๊บรูปดาวขึ้นมาส่องกระจก แล้วรีบวางคืนเมื่อเห็นคุณ"},
  {n:"fah",f:"pout",l:"casual",t:"ไม่ได้จะซื้อนะ! เสือไม่ติดกิ๊บดาวหรอก นายพูดเองนี่"},
  {n:"nar",t:"ฟ้าหันหลังจะเดินไป",choice:[{t:"\"วันนั้นฉันพูดผิด เธอน่ารักอยู่แล้วนะ ฉันรู้มาตลอด\"",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"surprised",l:"casual",t:"…พูดอีกทีได้ไหม ฟ้าฟังไม่ทัน"},{n:"nar",t:"คุณพูดซ้ำ ฟ้าหยิบกิ๊บดาวกลับมาจ่ายเงินเอง แล้วติดไว้ใต้ผม ตรงที่มีแต่คุณมองเห็น"}]},{t:"ซื้อกิ๊บแล้วติดให้เธอ",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"…นาย! เสือติดกิ๊บดาวได้ด้วยเหรอ"},{n:"nar",t:"คุณตอบว่าเสือตัวนี้ติดได้ และน่ารักด้วย ฟ้าไม่เถียงเลยสักคำตลอดทางกลับ"}]}]}]},
 {id:"ploy_proud2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"ploy")&&!!(G.flags&&G.flags.ployProud)&&pairAfter(G,"ploy_alone",4),steps:[
  {n:"nar",t:"พลอยแบกกระสอบปุ๋ยสองกระสอบไปแปลงผักคนเดียวอีกแล้ว ตอบทุกคนที่ถามด้วยคำเดียว 'อืม'"},
  {n:"ploy",f:"pout",l:"casual",t:"…วันนั้นพี่โกรธตัวเอง ไม่ได้โกรธคุณ แต่พี่ไม่รู้จะพูดยังไง"},
  {n:"nar",t:"พลอยวางกระสอบลงครู่หนึ่ง",choice:[{t:"แบกกระสอบอีกใบโดยไม่พูดอะไร",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"nar",t:"สองคนเดินเงียบ ๆ ไปถึงแปลงผัก พลอยยื่นพลั่วให้คุณอันหนึ่ง เป็นครั้งแรกที่เธอแบ่งพลั่ว"},{n:"ploy",f:"happy",l:"casual",t:"…ร่องน้ำฝั่งนั้นของคุณ ฝั่งนี้ของพี่"}]},{t:"\"พี่ไม่ต้องแบกคนเดียวนะ\"",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…พ่อสอนให้แบกเอง ไม่มีใครสอนให้ขอ"},{n:"ploy",f:"happy",l:"casual",t:"งั้นพี่ขอ ช่วยถือหน่อย"}]}]}]});
