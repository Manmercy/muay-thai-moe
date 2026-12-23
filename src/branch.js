// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"ในเมืองเชียงใหม่ ใกล้กาดหลวง",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ตรงนี้คนเดินผ่านทั้งวันเจ้า แต่ค่าเช่าแพงเน้อ ลานซ้อมก็แคบ"},
  {n:"ริมถนนซูเปอร์ไฮเวย์ เชียงใหม่-ลำปาง",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"ติดถนนใหญ่ รถผ่านเห็นป้ายค่ายทุกวันเจ้า กลาง ๆ บ่แพงบ่ถูก"},
  {n:"หมู่บ้านเชิงดอย แม่ริม",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"อากาศดี ที่กว้าง วิ่งขึ้นดอยได้ทุกเช้าเจ้า แต่คนมาเรียนจะน้อยหน่อยเน้อ"}],
 isan:[{n:"ในเมืองโคราช ใกล้อนุสาวรีย์ย่าโม",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ใจกลางเมืองเลยเด้อ คนเยอะหลาย แต่ค่าที่แพงหลายเหมือนกัน"},
  {n:"ริมถนนมิตรภาพ",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"รถวิ่งผ่านมื้อละพันคัน ป้ายค่ายเฮาเห็นชัดเด้อ"},
  {n:"หมู่บ้านกลางทุ่งนา พิมาย",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"เด็กบ้านนาแข็งแรงหลาย ซ้อมบ่เคยบ่น แต่คนมาเรียนสิน้อยหน่อยเด้อ"}],
 central:[{n:"ในเมืองลพบุรี ใกล้พระปรางค์สามยอด",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"นักท่องเที่ยวเยอะมากค่ะ ลิงก็เยอะมากเหมือนกัน อย่าวางนวมทิ้งไว้นะคะ"},
  {n:"ริมถนนพหลโยธิน อยุธยา",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"เดินทางสะดวกจากกรุงเทพฯ ค่ะ คนวัยทำงานแวะมาเรียนหลังเลิกงานได้"},
  {n:"หมู่บ้านริมแม่น้ำ บางปะอิน",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"เงียบสงบ ซ้อมได้เต็มที่ค่ะ แต่หน้าฝนน้ำอาจขึ้นถึงลานนะคะ"}],
 south:[{n:"ในเมืองภูเก็ต ย่านเมืองเก่า",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ฝรั่งเดินผ่านทั้งวันแหละ ขายคอร์สต่างชาติได้สบาย แต่ค่าที่แพงจนหน้ามืด"},
  {n:"ริมถนนเทพกระษัตรี",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"อยู่ระหว่างสนามบินกับตัวเมือง ไปไหนก็ง่ายแหละ"},
  {n:"หมู่บ้านชาวประมง ราไวย์",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"ซ้อมวิ่งบนหาดทุกเช้า ขาแข็งเหมือนเหล็กแหละ คนน้อยหน่อยแต่ฝรั่งชอบมาหาที่เงียบ ๆ"}]};
const BR_FAC={class:{n:"ลานสอนคอร์ส",c:[0,150000,280000,450000,650000],d:"รับนักเรียนได้ระดับละ 10 คน"},
 ring:{n:"เวทีมวย",c:[150000,300000,500000],d:"นักมวยสาขาชนะง่ายขึ้น · ชื่อเสียงสาขาขึ้นเร็วขึ้น"},
 yard:{n:"ลานซ้อม",c:[90000,200000,380000],d:"นักมวยสาขาเก่งขึ้นเร็วขึ้น"},
 dorm:{n:"หอพักนักมวย",c:[120000,250000,400000,600000],d:"นักมวยสาขาอยู่ได้ระดับละ 2 คน"}};
const BR_ROLE={mgr:{n:"ผู้จัดการสาขา",base:4000,d:"ดูการเงินและเรื่องทั่วไป · เก่งแล้วคำสั่งได้ผลดีขึ้นและเรื่องวุ่นน้อยลง"},
 coach:{n:"ครูฝึก",base:3500,d:"ปั้นนักมวยสาขา และหานักมวยใหม่มาเข้าค่าย"},
 teacher:{n:"ครูสอนคอร์ส",base:3000,d:"สอนนักเรียนทั่วไป · ไม่มีครูแล้วคนมาเรียนจะน้อยมาก"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"ขี้งก",d:"ค่าใช้จ่ายสาขา −10% แต่คนในค่ายบ่นบ่อย"},{k:"social",n:"ปากหวาน",d:"การตลาดได้ผล +20%"},{k:"sloppy",n:"ขี้ลืม",d:"ค่าจ้างถูก แต่มีเรื่องวุ่นบ่อย"},{k:"steady",n:"ใจเย็น",d:"ขวัญกำลังใจค่ายลดช้า"}],
 coach:[{k:"hot",n:"ใจร้อน",d:"นักมวยเก่งเร็ว +20% แต่เจ็บง่าย"},{k:"kind",n:"ใจดี",d:"นักมวยไม่ค่อยเจ็บ ขวัญดี"},{k:"scout",n:"ตาดี",d:"หานักมวยฝีมือดีมาเข้าค่ายบ่อย"},{k:"old",n:"ครูรุ่นเก่า",d:"สอนท่าดั้งเดิม นักมวยชนะง่ายขึ้นนิดหน่อย"}],
 teacher:[{k:"eng",n:"พูดอังกฤษได้",d:"ขายคอร์สให้ต่างชาติได้"},{k:"fun",n:"สอนสนุก",d:"นักเรียนอยู่นาน คนบอกต่อ"},{k:"kids",n:"เก่งกับเด็ก",d:"คลาสเด็กได้ผล +30%"},{k:"strict",n:"ดุ",d:"ค่าเรียนแพงขึ้นได้ แต่คนมาเรียนน้อยลงนิด"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"เน้นการตลาดออนไลน์",d:"ชื่อเสียงสาขาและคนอยากเรียนขึ้น · ค่าโฆษณา ฿2,500/สัปดาห์ · ได้ผลดีในเมือง",cost:2500},
 flyer:{n:"แจกใบปลิวรอบหมู่บ้าน",d:"คนอยากเรียนขึ้นช้า ๆ · ฿500/สัปดาห์ · ได้ผลดีในหมู่บ้าน",cost:500},
 drill:{n:"เน้นฝึกนักมวย",d:"นักมวยสาขาเก่งขึ้นเร็ว · คนมาเรียนลดลงนิดหน่อย",cost:0},
 foreign:{n:"เน้นขายคอร์สให้ต่างชาติ",d:"ค่าเรียนสูงขึ้นมาก · ต้องมีครูพูดอังกฤษได้ · ได้ผลดีใกล้ที่เที่ยว",cost:0},
 kids:{n:"เปิดคลาสเด็กราคาถูก",d:"คนมาเรียนเยอะ ค่าเรียนถูก · มีเด็กเก่งโผล่มาเป็นนักมวยบ้าง",cost:0},
 fight:{n:"ส่งนักมวยขึ้นชกบ่อย",d:"ได้เงินรางวัลและชื่อเสียง · นักมวยเจ็บง่ายขึ้น",cost:0},
 save:{n:"ประหยัดงบ",d:"ค่าใช้จ่าย −20% · ขวัญกำลังใจและคนมาเรียนค่อย ๆ ลด",cost:0}};
const BR_MAX=4,BR_VISIT_GAP=4,BR_VISIT_COST=6000,BR_HIRE=8000;

const brAll=G=>G.branch||(G.branch={});
const brOf=(G,r)=>G.branch&&G.branch[r]||null;
const brList=G=>RG_ORDER.filter(r=>brOf(G,r));
/* v1.92 (Man): a branch opens once that region's story is over and the champion (or her family) has asked — see epic.js */
const brFinal=G=>!!(G.region&&G.region.final&&G.region.final.won); /* v1.91.481 (Man): branches open after the Naka final is won */
const brCanOpen=(G,r)=>!!(G.region&&G.region.ep&&G.region.ep[r]&&G.region.ep[r].inv)&&brFinal(G)&&!brOf(G,r);
const brLandC=(r,i)=>{const L=BR_LOC[r][i];return typeof EPIC!=="undefined"&&EPIC[r]&&EPIC[r].land===i?Math.round(L.c*.6/1000)*1000:L.c;};
const brShow=G=>!!(G&&G.region&&((G.region.cups||[]).length||brList(G).length||Object.keys(G.region.ep||{}).length));
const brLoc=B=>BR_LOC[B.r][B.loc];
const brStaff=(B,k)=>B.staff&&B.staff[k]||null;
const brTrait=(B,k,t)=>{const s=brStaff(B,k);return !!(s&&s.tr===t);};
const brSlots=B=>{const m=brStaff(B,"mgr");return !m?1:m.sk>=4?3:2;};
const brCap=B=>(B.fac.class||0)*10;
const brDorm=B=>(B.fac.dorm||0)*2;
const brEff=(B,k)=>{const o=(B.ord||[]).find(x=>x&&x.k===k);return o?Math.min(1,(o.t||0)/6):0;};
const brName=(o,r)=>o&&o.nm?o.nm:typeof rgNm==="function"?rgNm(o,o.home||RG[r].prov[0]):"";
const brRnd=n=>Math.floor(Math.random()*n);
function brLog(B,t,tone){B.log=B.log||[];B.log.unshift({w:gameWeek(G),t,tone:tone||""});if(B.log.length>40)B.log.length=40;}
const brMainRep=G=>Math.min(100,G.rep||0);

/* a new hire to choose from: better people turn up as the main camp gets famous */
function brPerson(G,r,role){const top=Math.min(5,2+Math.floor(brMainRep(G)/30)),sk=Math.max(1,Math.min(5,top-brRnd(3))),T=BR_TRAIT[role],tr=T[brRnd(T.length)].k;
  const P=RG[r].prov,o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:P[brRnd(P.length)],sk,tr};
  o.wage=Math.round(BR_ROLE[role].base*(.5+sk*.25)*(tr==="sloppy"?.8:1)/100)*100;return o;}
/* people we helped in the region's story apply first: good, cheap and loyal (epic.js) */
function brAllies(G,B,role){const S=G.region&&G.region.ep&&G.region.ep[B.r];if(!S)return [];const hired=Object.values(B.staff||{}).map(s=>s.nm).filter(Boolean);
  return (S.ally||[]).filter(a=>a.role===role&&!hired.includes(a.nm)&&!(B.gone||[]).includes(a.nm)).map(a=>({nm:a.nm,sk:a.sk,tr:a.tr,ally:1,wage:Math.round(BR_ROLE[role].base*(.5+a.sk*.25)*.7/100)*100}));}
function brCand(G,B,role){B.cand=B.cand||{};const c=B.cand[role],now=gameWeek(G);if(!(c&&now-c.w<4))B.cand[role]={w:now,l:[0,1,2].map(()=>brPerson(G,B.r,role))};
  const A=brAllies(G,B,role);return A.concat(B.cand[role].l.filter(x=>!A.some(a=>a.nm===x.nm)));}
function brFighter(G,B,sk){const P=RG[B.r].prov;return {f:brRnd(400),k:brRnd(3),p:brRnd(3),home:P[brRnd(P.length)],sk:Math.round(Math.min(9,sk)*10)/10,w:0,l:0,inj:0,joined:gameWeek(G)};}


/* v1.91.478 (Man: "นักมวย NPC ควรใช้มาตรฐานเดียวกัน"): every branch fighter is a real fighter in G.F (camp "branch") —
   the same stats, styles, NPC skills, level rule, growth, sprite and fight file as rookies and rivals. B.fighters keeps the
   light record (name parts, injury weeks, titles) plus .id; .sk is now read from the real stats (overall ÷ 2). */
const BR_SKP=[{id:"rk_jab",name:"หมัดแย็บรัว",k:"atk",w:"punch"},{id:"rk_mid",name:"เตะกลางลำตัว",k:"atk",w:"kick"},{id:"rk_knee",name:"เข่าโค้ง",k:"atk",w:"knee"},{id:"rk_elb",name:"ศอกกลับ",k:"atk",w:"elbow"},{id:"rk_guard",name:"การ์ดแน่น",k:"def"},{id:"rk_wind",name:"ปอดเหล็ก",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`ค่ายศิริชัยสาขา${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`ซื้อที่ดิน${L.n} เปิดค่ายศิริชัยสาขา${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}ขึ้นเป็นระดับ ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`จ้าง${brName(c,r)}เป็น${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}ออกจากตำแหน่ง${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`ตั้งคำสั่งใหม่: ${BR_ORD[k].n}`);return true;}

/* ---------- the week ---------- */
function brWeekly(G){if(G.region&&brFinal(G)&&!G.brOpenPop&&RG_ORDER.some(r=>brCanOpen(G,r))){G.brOpenPop=1;(G.pops=G.pops||[]).push({id:"br_open",k:"br_open"});}if(!G.branch)return;let net=0;for(const r of brList(G))net+=brTick(G,G.branch[r]);G.wkBr=net;
  try{brKidOffer(G);if(G.week===45)for(const r of brList(G))brTitle(G,G.branch[r]);}catch(e){console.error(e);}
  const now=gameWeek(G);if(brList(G).length&&now%4===0&&G.brMonAbs!==now){G.brMonAbs=now;brMonthly(G);}}
function brTick(G,B){const L=brLoc(B),now=gameWeek(G),mgr=brStaff(B,"mgr"),coach=brStaff(B,"coach"),tch=brStaff(B,"teacher");
  for(const o of B.ord||[])if(o)o.t=(o.t||0)+1;
  B.ord=(B.ord||[]).slice(0,brSlots(B));
  const eOn=brEff(B,"online")*(L.onl)*(brTrait(B,"mgr","social")?1.2:1)*(mgr?1+mgr.sk*.05:.8),eFly=brEff(B,"flyer")*L.fly,eKid=brEff(B,"kids")*(brTrait(B,"teacher","kids")?1.3:1),
    eFor=tch&&tch.tr==="eng"?brEff(B,"foreign"):0,eDr=brEff(B,"drill"),eFi=brEff(B,"fight"),eSv=brEff(B,"save");
  /* reputation: a share of the main camp's, plus what the branch earns itself */
  B.rep=Math.max(0,Math.min(60,B.rep*.985+eOn*.45+eFly*.25+eKid*.15+(B.fac.ring||0)*.05+brMainRep(G)*.004));
  /* mood */
  B.mood=Math.max(0,Math.min(100,B.mood+(B.mood<60?.6:-.2)-eSv*2+(brTrait(B,"mgr","steady")&&B.mood<60?.5:0)-(brTrait(B,"mgr","stingy")?.4:0)));
  /* students */
  const dem=Math.round(L.dem*(5+brMainRep(G)*.12+B.rep*.35)*(tch?1+tch.sk*.06:.35)*(1+eOn*.3+eFly*.25+eKid*.5-eDr*.1)*(eFor?.55+.45*L.tour:1)*(tch&&tch.tr==="strict"?.92:1)*(.8+B.mood/250));
  const tgt=Math.min(brCap(B),dem);B.dem=dem;B.stu=B.stu<tgt?Math.min(tgt,B.stu+(tch&&tch.tr==="fun"?3:2)):B.stu>tgt?B.stu-1:B.stu;
  const fee=Math.round(700*(tch?1+tch.sk*.08:1)*(1+eFor*.2*L.tour)*(1-eKid*.35)*(tch&&tch.tr==="strict"?1.12:1));
  let inc=B.stu*fee;
  /* fighters */
  const F=B.fighters=B.fighters||[];let fw=0,fl=0,purse=0;
  const rngW=mulberry32((G.seed||1)+gameWeek(G)*53+B.r.length);
  for(const f of F){const x=brReal(G,B,f);if(f.inj>0){f.inj--;f.sk=brSk(x);continue;}
    /* growth: the NPC rule — a good coach, a training yard, the drill order and a happy camp raise the rate and the ceiling */
    const rate=coach?Math.min(.16,.035*(1+coach.sk*.25+(B.fac.yard||0)*.2)*(1+eDr*.8)*(coach.tr==="hot"?1.2:1)*(.7+B.mood/200)):.01;
    x.potential=Math.min(19.5,(x.potBase||12)+(coach?coach.sk*.3:0)+(B.fac.yard||0)*.4);npcGrow(x,rngW,rate);x.lvl=powLv(x);
    {const o=ovr(x.a),n=o>=12?3:o>=10?2:1;x.nlsk=x.nlsk||[];while(x.nlsk.length<n){const pool=BR_SKP.filter(k=>!x.nlsk.some(y=>y.id===k.id));const k=pool[brRnd(pool.length)];if(!k)break;x.nlsk.push({...k,r:2});}}
    f.sk=brSk(x);
    if(Math.random()<.2+eFi*.25){const o=ovr(x.a);const pool=Object.values(G.F).filter(y=>y.camp==="npc"&&!y.injury&&Math.abs(ovr(y.a)-o)<1.6);
      let opp=pool.length?pool[brRnd(pool.length)]:null,tmp=null;if(!opp){tmp="brop_"+x.id;opp=baseFighter(tmp,{...mkNPC(tmp,brName(brFighter(G,B,f.sk),B.r),x.div,Math.round(o),rngW,gameWeek(G)),camp:"npc"});G.F[tmp]=opp;}
      /* the branch ring and an old-school coach give an edge on the night */
      const edge=(B.fac.ring||0)*.4+(brTrait(B,"coach","old")?.3:0),me={...x,a:Object.fromEntries(Object.entries(x.a).map(([k,v])=>[k,Math.min(20,v+edge)]))};
      let won=false,FR=null;try{const Fx=quickFight(me,opp,(G.seed||1)+gameWeek(G)*97+x.id.length,3);FR=Fx.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
      if(typeof dsRec==="function"){const how=FR&&FR.type||"คะแนน",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}เจ็บ ต้องพัก ${f.inj} สัปดาห์`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}มาสมัครเป็นนักมวยของสาขา`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`หอพักไม่พอ ${brName(f,B.r)}ย้ายไปอยู่ค่ายอื่น`,"bad");}
  /* costs */
  const lv=Object.values(B.fac).reduce((a,b)=>a+b,0),wages=Object.values(B.staff||{}).reduce((a,s)=>a+(s.wage||0),0)+F.reduce((a,f)=>a+Math.round((800+f.sk*100)*(f.kid?.5:1)),0);
  const ords=(B.ord||[]).reduce((a,o)=>a+(o?BR_ORD[o.k].cost:0),0);
  const up=Math.round(L.up*(1500+400*lv)*(1-eSv*.2)*(brTrait(B,"mgr","stingy")?.9:1)*(mgr?1-mgr.sk*.02:1.1));
  const out=up+wages+ords;G.cash+=inc-out;
  B.mon.inc+=inc;B.mon.out+=out;B.mon.w+=fw;B.mon.l+=fl;B.last={inc,out,fee,up,wages,ords,purse};
  /* the week's story */
  if(Math.random()<.6)brLog(B,brLine(null,G,B),"");
  if(now-(B.lastEv||0)>=5&&Math.random()<.25)brEvent(G,B);
  return inc-out;}

/* one line for the log: what the orders did, or life at the branch (funny, serious, local) */
const BR_LINES={
 online:["คลิปนักมวยสาขาเตะกระสอบแบบสโลว์โมชันมีคนดูหลักหมื่น","เพจสาขามีคนทักมาถามราคาคอร์สทั้งคืน","ไลฟ์สอนพันมือมีคนดูพร้อมกันเกือบร้อยคน"],
 flyer:["ใบปลิวรอบนี้ไปติดอยู่ที่ร้านส้มตำป้าแต๋ว มีคนโทรมาถามสามคน","เด็กในค่ายปั่นจักรยานแจกใบปลิวจนครบทุกซอย","ใบปลิวปลิวไปติดหลังคาวัด หลวงพ่อเก็บมาให้เอง"],
 drill:["ครูฝึกให้นักมวยวิ่งเพิ่มอีกห้ากิโลทุกเช้า","ทั้งค่ายซ้อมเตะเป้ากันจนมืด","นักมวยสาขาซ้อมคู่กันจนเสียงนวมดังทั้งซอย"],
 foreign:["นักเรียนฝรั่งถามว่ารำไหว้ครูต้องท่องอะไรบ้าง","ครูสอนนักท่องเที่ยวพูด \"สวัสดีครับ\" ก่อนเริ่มคลาสทุกครั้ง","นักเรียนญี่ปุ่นมาเรียนสามสัปดาห์ติดแล้ว"],
 kids:["คลาสเด็กเสียงดังจนร้านข้าง ๆ มาขอให้เบาหน่อย","เด็กประถมคนหนึ่งเตะเป้าแรงจนครูหันมามอง","แม่ ๆ นั่งรอลูกเรียนมวยแล้วเปิดวงขายของกันเอง"],
 fight:["นักมวยสาขาขึ้นชกงานวัดติดกันสามคืน","ครูฝึกพานักมวยไปเวทีต่างอำเภอกันทั้งรถ"],
 save:["ผู้จัดการปิดพัดลมครึ่งหนึ่งเพื่อประหยัดค่าไฟ","เปลี่ยนกระสอบที่ขาดมาเย็บซ่อมเองแทนซื้อใหม่"],
 any:["ครูฝึกแพ้แมวที่แอบมานอนบนเวที ต้องย้ายไปซ้อมที่ลานจอดรถ","เด็กใหม่ใส่นวมกลับข้างทั้งสัปดาห์ ไม่มีใครกล้าบอก","พัดลมตัวใหญ่ในยิมพังกลางคลาส ทุกคนเหงื่อท่วม",
  "มีคนเอาไก่มาฝากเลี้ยงไว้หลังค่าย ไก่ขันตอนตีสี่ทุกวัน","นักเรียนคนหนึ่งลดน้ำหนักได้แปดกิโลแล้วเอาขนมมาเลี้ยงทั้งค่าย","ฝนตกหนัก หลังคาโรงยิมรั่วตรงมุมเวที",
  "ผู้ปกครองมาขอบคุณ ลูกเลิกติดเกมเพราะมาเรียนมวย","ร้านข้าวหน้าค่ายเพิ่มเมนู \"ข้าวกล่องนักมวย\"","ป้ายชื่อค่ายตัวอักษรหลุดไปหนึ่งตัว คนอ่านผิดกันทั้งอาทิตย์","ไฟดับทั้งซอย ซ้อมกันใต้ไฟฉายมือถือ"],
 north:["อากาศหนาวลงทุกเช้า ครูฝึกต้มน้ำขิงแจกทั้งค่าย","คนแถวนั้นชวนไปช่วยงานปอยหลวงที่วัด","นักเรียนเอาไส้อั่วมาฝากทั้งค่าย"],
 isan:["เสียงหมอลำจากงานบุญข้างค่ายดังจนนับจังหวะชกตามได้","ฝนตกหนัก ทุ่งนาหลังค่ายกลายเป็นบ่อ","ชาวบ้านเอาข้าวเหนียวกับไก่ย่างมาเลี้ยงทั้งค่าย"],
 central:["ลิงจากพระปรางค์ขโมยผ้าพันมือไปหนึ่งม้วน","นักท่องเที่ยวมาถ่ายรูปหน้าค่ายแล้วขอลองเตะเป้า","เรือหางยาววิ่งผ่านเสียงดังกลางคลาส"],
 south:["ลมทะเลแรงจนป้ายค่ายเอียง","นักเรียนฝรั่งไปตากแดดจนผิวแดงทั้งตัว มาเรียนต่อไม่ไหว","ชาวประมงเอาปลาหมึกย่างมาฝากทั้งค่าย"],
 win:["{f}ชนะน็อกยกสอง คนในตลาดพูดถึงกันทั้งอาทิตย์","{f}ชนะคะแนนขาดลอยที่เวทีงานวัด","{f}ชนะไฟต์แรกในเวทีต่างจังหวัด"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"คนในค่าย";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"ขอเบิกซ่อมของในค่าย",b:`${mn}เขียนมาว่ากระสอบกับเป้าเตะขาดหลายใบ ขออนุมัติซื้อใหม่ ${fmt(amt)} ถ้าไม่ซื้อ นักมวยกับนักเรียนจะบ่นกันแน่ครับ`,o:[["ok",`อนุมัติ ${fmt(amt)}`,amt],["no","ไม่อนุมัติ ใช้ของเดิมไปก่อน",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"ช่วงนี้คนรู้จักสาขาน้อย",b:`${mn}บอกว่าคนแถวนั้นยังไม่ค่อยรู้ว่ามีค่ายศิริชัยสาขา${nm} ถ้านักมวยหญิงจากค่ายหลักมาไลฟ์หรือมาออกงานสักครั้ง น่าจะช่วยได้มาก`,o:[["live","จะพาสาว ๆ ไปเยี่ยมเร็ว ๆ นี้ (ไปเยี่ยมครั้งหน้าชื่อเสียงขึ้นมากกว่าปกติ)",0],["no","ยังไม่ว่าง",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}ขอขึ้นเงินเดือน`,b:`${mn}ทำงานที่สาขามาครึ่งปีแล้ว ขอขึ้นเงินเดือน 20% บอกว่ามีค่ายอื่นมาชวนอยู่เหมือนกัน`,o:[["ok",`ขึ้นให้ (+${fmt(Math.round(mgr.wage*.2/100)*100)}/สัปดาห์)`,0],["no","ขอโทษ ตอนนี้ยังขึ้นให้ไม่ได้",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`ค่ายแถวนั้นอยากได้${brName(best,B.r)}`,b:`ค่ายใหญ่ใน${nm}มาทาบทาม${brName(best,B.r)} นักมวยเก่งที่สุดของสาขา เสนอค่าตัวให้เราสามหมื่น หรือเราจะให้โบนัสรั้งเธอไว้ก็ได้`,o:[["keep","ให้โบนัสรั้งไว้ ฿20,000",20000],["let","ปล่อยไป รับค่าตัว ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"พายุเข้า หลังคาโรงยิมเสียหาย",b:`พายุเมื่อคืนพัดหลังคาโรงยิมสาขา${nm}เปิดไปครึ่งหนึ่ง ซ่อมด่วน ${fmt(40000)} หรือจะปล่อยไว้ก่อนก็ได้ แต่นักเรียนคงหายไปบ้าง`,o:[["ok",`ซ่อมเลย ${fmt(40000)}`,40000],["no","ปล่อยไว้ก่อน",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`ค่ายศิริชัยสาขา${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="สาขานี้ปิดไปแล้ว";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="อนุมัติแล้ว ทุกคนในสาขาดีใจ";brLog(B,"ได้ของซ้อมชุดใหม่ ทุกคนตื่นเต้นกันทั้งค่าย","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="ไม่ได้ซื้อของใหม่ คนในสาขาบ่นกันนิดหน่อย";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="สาขารอสาว ๆ จากค่ายหลักไปเยี่ยม";}else{B.rep=Math.max(0,B.rep-1);res="สาขาค่อย ๆ หาคนมาเรียนเอง";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`ขึ้นเงินเดือนแล้ว ${brName(mgr,B.r)}ตั้งใจทำงานต่อ`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}ลาออกไปอยู่ค่ายอื่น`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}บ่นนิดหน่อยแต่ยังอยู่ต่อ`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="ให้โบนัสแล้ว เธออยู่กับสาขาต่อ";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`ปล่อยไปแล้ว ได้ค่าตัว ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm} เด็กปั้นจากค่ายศิริชัย มาเป็นนักมวยของสาขา`,"good");res=`ส่ง${D.nm}ไปสาขา${RG[r].name}แล้ว`;m.done=true;m.res=res;return true;}
    if(B2){res="หอพักนักมวยสาขานั้นเต็ม ให้เรียนต่อที่ค่ายหลักไปก่อน";}else res=`${D.nm||""}เรียนต่อที่ค่ายหลัก`;}
  else if(t==="storm"){if(k==="ok"){res="ซ่อมหลังคาเรียบร้อย";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="ยังไม่ได้ซ่อม นักเรียนหายไปบางส่วน";brLog(B,"หลังคารั่วหลังพายุ นักเรียนหายไปหลายคน","bad");}}
  m.done=true;m.res=res||"รับทราบ";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`ส่งไปสาขา${RG[r].name}${room?"":" (หอพักเต็ม)"}`,0];}).concat([["no","ให้เรียนต่อที่ค่ายหลักไปก่อน",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"ครูแดง",title:`${nm}อยากเป็นนักมวย`,
    body:`${nm} มาเรียนคอร์สที่ค่ายเรามา ${yrs} ปีแล้ว ตอนนี้โตพอจะชกจริงได้ เขาบอกครูว่าอยากเป็นนักมวยของค่ายศิริชัย\n\nฝีมือยังไม่เท่าคนที่จ้างมา แต่ค่าจ้างครึ่งเดียว และเขารักค่ายเรามาก ส่งไปอยู่สาขาไหนดี?`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}คว้าแชมป์จังหวัด${D?D.name:""}! ชื่อเสียงค่ายหลักขึ้นด้วย`,"good");
    addMail(G,{kind:"letter",from:`ค่ายศิริชัยสาขา${RG[B.r].name}`,title:`${brName(F,B.r)}ได้แชมป์จังหวัด${D?D.name:""}`,body:`ข่าวดีจากสาขา${RG[B.r].name}! ${brName(F,B.r)} นักมวยของสาขา ชนะศึกชิงแชมป์จังหวัด${D?D.name:""}ปีนี้\n\nคนทั้งจังหวัดรู้จักชื่อค่ายศิริชัยแล้ว · ชื่อเสียงสาขา +8 · ชื่อเสียงค่ายหลัก +1`});}
  else brLog(B,`${brName(F,B.r)}ไปชิงแชมป์จังหวัด${D?D.name:""} แพ้ในรอบชิง ปีหน้าว่ากันใหม่`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "ยังไม่มีผู้จัดการสาขา · จ้างแล้วตั้งคำสั่งได้ 2 ช่อง";
  if(!brStaff(B,"teacher"))return "ยังไม่มีครูสอนคอร์ส · จ้างแล้วคนจะมาเรียนเพิ่ม";
  if(!brStaff(B,"coach"))return "ยังไม่มีครูฝึก · จ้างแล้วจะมีนักมวยมาสมัคร";
  if(B.dem>brCap(B)&&need("class"))return "คนอยากเรียนล้น · ขยายลานสอนคอร์สจะได้ค่าเรียนเพิ่ม";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "หอพักเต็ม · สร้างเพิ่มจะได้นักมวยเพิ่ม";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "ขาดทุนสองเดือนติด · ลองตั้งคำสั่ง \"ประหยัดงบ\" หรือ \"คลาสเด็กราคาถูก\"";
  if(!(B.ord||[]).some(Boolean))return "ยังไม่ได้ตั้งคำสั่งแนวทาง · ตั้งไว้แล้วสาขาทำเองทุกสัปดาห์";
  return "ไม่มีอะไรต้องทำเดือนนี้ · ปล่อยให้สาขาเดินต่อได้เลย";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"ว่าง";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ สาขา${RG[r].name} · ${Lc.n} ━━`,
      `เงิน: รับ ${fmt(M.inc)} · จ่าย ${fmt(M.out)} · ${net>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(net))}${prev?` (เดือนก่อน ${fmt(prev.inc-prev.out)})`:""}`,
      `นักเรียน ${B.stu}/${brCap(B)} · ชื่อเสียง ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · ขวัญกำลังใจ ${Math.round(B.mood)}`,
      `นักมวย ${F.length}/${brDorm(B)} · เดือนนี้ชนะ ${M.w} แพ้ ${M.l}${best?` · เด่น: ${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · เจ็บ: ${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `ทีมงาน: ผู้จัดการ ${st("mgr")} · ครูฝึก ${st("coach")} · ครูสอนคอร์ส ${st("teacher")}`,
      `อาคาร: ${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `คำสั่ง: ${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"ยังไม่ได้ตั้ง"}`,
      ...(news.length?["เรื่องเด่นเดือนนี้:",...news]:[]),
      `แนะนำ: ${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"ค่ายศิริชัย · ฝ่ายสาขา",title:`รายงานสาขาประจำเดือน · ${tot>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`\n\nรวมทุกสาขาเดือนนี้ ${tot>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(tot))} · เปิดดูสาขาได้ที่ ค่าย ▸ ธุรกิจ ▸ สาขา`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}รับปากว่าจะพาไปดูที่ดินสำหรับเปิดค่ายศิริชัยสาขา${RG[r].name} รถตระเวนดูกันทั้งวัน`},
   {...me,t:r==="north"?"ดูไว้สามที่เจ้า แต่ละที่ดีคนละแบบ ผู้จัดการเลือกเอาเน้อ":r==="isan"?"ข้อยไปเล็งไว้ให้สามที่เด้อ แต่ละที่ดีคนละแบบ":r==="south"?"พาไปดูสามที่แหละ แต่ละที่ดีคนละอย่าง":"ฉันคัดไว้ให้สามที่ค่ะ แต่ละที่ดีคนละแบบ"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"ตกเย็นทุกคนนั่งกินข้าวด้วยกัน แผนที่สามจุดวางอยู่กลางโต๊ะ เลือกทำเลได้ที่ ค่าย ▸ สาขา"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}ไลฟ์จากหน้าค่ายสาขา เด็กแถวนั้นมามุงจนแน่นซอย`],["g","สวัสดีค่ะทุกคน วันนี้มาเยี่ยมค่ายศิริชัยสาขา${RG[B.r].name}กัน!"],["nar","ยอดคนดูขึ้นเรื่อย ๆ จนผู้จัดการต้องออกมาแจกใบสมัครหน้าค่าย"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`เด็กประถมคนหนึ่งท้า${g}เตะเป้าแข่งกัน`],["g","มาเลย! ถ้าเตะแรงกว่าพี่ พี่เลี้ยงไอติมทั้งคลาส"],["nar",`${g}แกล้งเตะเบาให้เด็กชนะ เด็กทั้งคลาสวิ่งไปร้านไอติมพร้อมกัน`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"ผู้จัดการพาไปกินข้าวซอยร้านดังหน้าค่าย":B.r==="isan"?"ชาวบ้านยกส้มตำปูปลาร้ากับไก่ย่างมาเลี้ยงต้อนรับ":B.r==="south"?"ผู้จัดการพาไปกินขนมจีนแกงใต้เผ็ดจนหูอื้อ":"ผู้จัดการพาไปกินก๋วยเตี๋ยวเรือริมน้ำ"],["g","อร่อยมาก… แต่เผ็ดมาก! ขอน้ำอีกแก้วค่ะ"],["nar","ทุกคนหัวเราะกันทั้งโต๊ะ"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`ครูฝึกของสาขาขอให้${g}ช่วยสาธิตท่าให้นักมวยสาขาดู`],["g","ท่านี้ต้องลงน้ำหนักที่ขาหลังนะ ลองตามพี่ช้า ๆ ก่อน"],["nar","นักมวยสาขาตั้งใจดูไม่กะพริบตา แล้วซ้อมตามจนค่ำ"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","ฝนตกหนักจนไฟดับทั้งค่าย"],["g","ไม่เป็นไร ซ้อมใต้ไฟฉายก็ได้ เหมือนตอนค่ายเราเพิ่งเริ่มเลย"],["nar","ทั้งค่ายเปิดไฟฉายมือถือ ซ้อมกันต่อจนฝนหยุด"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`ตกเย็น${g}ชวนเดินเล่นรอบสาขา`],["g","ไม่คิดเลยนะว่าค่ายเล็ก ๆ ของปู่ จะมีสาขาไกลขนาดนี้"],["g","…ขอบคุณที่พามาด้วยนะ"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}กับผู้จัดการค่ายเดินทางไปเยี่ยมค่ายศิริชัยสาขา${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}กับผู้จัดการมาเยี่ยมสาขา ทุกคนในค่ายดีใจกันมาก`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>สาขา</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>สาขาย่อย</h3>
   <p class="meta">ค่ายศิริชัยสาขาต่างภาค เดินเองด้วยคนที่จ้างไว้และคำสั่งที่ตั้งไว้ · ไม่ต้องดูแลทุกสัปดาห์ · มีรายงานทุกเดือนในตู้จดหมาย</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">เปิดสาขา${RG[r].name}</div><div class="meta">${RG[r].champ}จะพาไปดูที่ดินสามทำเล · ราคาที่ดิน ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">ไปดูที่ดิน</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">จบเรื่องราวของภาคไหน (📜 ในหน้าศึกสี่ภาค) แชมป์ภาคนั้นจะชวนเปิดสาขา</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · จบเรื่องราวของภาคนั้นก่อน (📜 ในหน้าศึกสี่ภาค)</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>เลือกทำเลสาขา${RG[r].name}</b> · เลือกแล้วย้ายไม่ได้</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">ราคาพิเศษ · ที่ดินผืนนี้มาจากเรื่องที่ค่ายช่วยไว้</div>`:""}<div class="meta">คนอยากเรียน ${l.dem>=1.3?"มาก":l.dem>=.9?"ปานกลาง":"น้อย"} · ค่าบำรุง ${l.up>=1.3?"แพง":l.up>=.9?"กลาง ๆ":"ถูก"} · ลานสอนสูงสุดระดับ ${l.cap.class} · หอพักนักมวยสูงสุดระดับ ${l.cap.dorm}${l.tour>=1.2?" · นักท่องเที่ยวเยอะ":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>ซื้อ ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">ไว้ก่อน</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">สาขา${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">ชื่อเสียงสาขา <b>${Math.round(B.rep)}</b> · ขวัญกำลังใจ <b>${Math.round(B.mood)}</b> · นักเรียน <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?" (คนอยากเรียนล้น)":""} · นักมวย <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">สัปดาห์ที่แล้ว รับ ${fmt(x.inc||0)} · จ่าย ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 พาสาว ๆ ไปเยี่ยม ${fmt(BR_VISIT_COST)}`:`ไปเยี่ยมได้อีก ${BR_VISIT_GAP-(now-B.lastVisit)} สัปดาห์`}</button>${B.wantLive?` <span class="pill">สาขารอไลฟ์อยู่</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>พาใครไปด้วย</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">ยกเลิก</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","ภาพรวม"],["people","คน"],["ord","คำสั่ง"],["log","บันทึก"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>สิ่งปลูกสร้าง</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:'<span class="pill green">สูงสุด</span>'}</div>`;}).join("")}</div>
      <p class="meta">ทำเลนี้อัปได้สูงสุดตามจุดที่เห็น · ลงทุนไปแล้วรวม ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>การเงินสัปดาห์ที่แล้ว</h3>
      <div class="kv-row"><span>ค่าเรียน ${B.stu} คน × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>เงินรางวัลนักมวยสาขา</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>ค่าจ้างครูและนักมวย</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>ค่าบำรุงสาขา${x.ords?" + ค่าคำสั่ง":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 แชมป์จังหวัด: ${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} ปี ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">รายเดือน: ${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>คนในสาขา</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">ว่าง</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}ค่าจ้าง ${fmt(s.wage)}/สัปดาห์`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">ให้ออก</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"หาคนใหม่":"จ้างคน"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · ค่าจ้าง ${fmt(c.wage)}/สัปดาห์</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>จ้าง (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">ยังไม่มีคนมาสมัครเพิ่ม รออีกสักสองสามสัปดาห์</p>`}<p class="meta">คนที่มาสมัครเปลี่ยนทุก 4 สัปดาห์ · ชื่อเสียงค่ายหลักยิ่งสูง ยิ่งมีคนเก่งมาสมัคร</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>นักมวยสาขา ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">เด็กปั้น</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">เจ็บ ${f.inj} สัปดาห์</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"ครูฝึกกำลังหานักมวยมาเข้าค่าย":"สร้างหอพักนักมวยก่อน ถึงจะมีนักมวยมาอยู่"):"จ้างครูฝึกก่อน ครูจะหานักมวยมาเข้าค่ายให้"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>คำสั่งแนวทางค่าย</h3><p class="meta">สาขาทำตามทุกสัปดาห์ · ผลขึ้นเต็มใน 6 สัปดาห์</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">ช่อง ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">ผล ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">ยังไม่ได้ตั้ง</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">ล้าง</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>บันทึกสาขา</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>ปี ${Math.ceil(l.w/52)} สัปดาห์ ${((l.w-1)%52)+1}</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">ยังไม่มีเรื่องอะไร</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`เปิดค่ายศิริชัยสาขา${RG[d.v].name}แล้ว · จ้างคนและตั้งคำสั่งได้เลย`);}else toast("เงินไม่พอ");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("เงินไม่พอ");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("จ้างแล้ว");}else toast("เงินไม่พอ");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("ยังไปเยี่ยมไม่ได้");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={BR_LOC,BR_FAC,BR_ORD,brBuy,brTick,brWeekly};

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`รับนักเรียน ${l*10} คน`:"ยังไม่ได้สร้าง",ring:l=>l?`ชนะง่ายขึ้น · ชื่อเสียงขึ้นเร็ว (ระดับ ${l})`:"ยังไม่ได้สร้าง",yard:l=>l?`นักมวยเก่งเร็วขึ้น (ระดับ ${l})`:"ยังไม่ได้สร้าง",dorm:l=>l?`นักมวยอยู่ได้ ${l*2} คน`:"ยังไม่ได้สร้าง"};
const BR_IC={class:"🏫",ring:"🥊",yard:"💪",dorm:"🏠"};
/* a stand-in game state the camp renderer can read: the branch's buildings as our camp's */
function brArtG(B){const f=B.fac||{};return {seed:(G.seed||1)+B.r.length*97,season:G.season,week:G.week,rep:B.rep||0,flags:{},F:{},honors:[],decor:{},
  fac:{classroom:Math.min(10,(f.class||0)*2),ring:Math.min(2,f.ring||0),gym:Math.min(3,f.yard||0),dorm:Math.min(5,f.dorm||0),brand:B.rep>=40?3:B.rep>=20?2:B.rep>=8?1:0,kitchen:f.dorm?1:0}};}
{const m0=typeof mountCanvases==="function"?mountCanvases:null;if(m0)mountCanvases=function(){m0.apply(this,arguments);
  document.querySelectorAll("canvas[data-brcamp]").forEach(cv=>{const B=brOf(G,cv.dataset.brcamp);if(!B)return;const x=cv.getContext("2d"),AG=brArtG(B);
    LOOPS.add(t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);try{if(typeof campArt!=="function"||campArt(x,AG,t)===false)cv.classList.add("brcv-fb");}catch(e){cv.classList.add("brcv-fb");}});});
  if(typeof startLoops==="function")startLoops();};}
function brNet(B){const x=B.last||{};return (x.inc||0)-(x.out||0);}
function brListHTML(){const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  return `<section class="px card cpane on brpage"><h3>สาขา ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>สาขา${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">นักมวย ${(B.fighters||[]).length} · นักเรียน ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/สัปดาห์</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ เปิดสาขา${RG[r].name}</b><span class="meta">${RG[r].champ}พาไปดูที่ดิน</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"จบเรื่องราวของภาคไหน แชมป์ภาคนั้นจะชวนเปิดสาขา":"🔒 เปิดสาขาได้หลังชนะศึกนาคาลีก"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> ระดับ ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>ตอนนี้</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>ระดับ ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:'<span class="pill green">สูงสุด</span>'}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">ยังไม่มีนักมวย</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="ภาพค่ายสาขา${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">สาขา${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>ชื่อเสียง</small><b>${Math.round(B.rep)}</b></div><div><small>นักเรียน</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>นักมวย</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>ต่อสัปดาห์</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 พาสาว ๆ ไปเยี่ยม ${fmt(BR_VISIT_COST)}`:`ไปเยี่ยมได้อีก ${BR_VISIT_GAP-(now-B.lastVisit)} สัปดาห์`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">ยกเลิก</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","อาคาร"],["staff","บุคลากร"],["fighters","นักชก"],["money","การเงิน"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"ใหม่! ค่ายสาขา",d:`ชนะศึกนาคาลีกแล้ว ชื่อค่ายศิริชัยดังทั้งประเทศ · ครอบครัวแชมป์ที่เคยช่วยไว้เตรียมที่ดินรออยู่ (${L.map(r=>RG[r].name).join(" · ")}) · สาขาเดินเองด้วยคนที่จ้าง มีรายงานมาทางจดหมายทุกเดือน`,res:"ไปดูที่ดินได้ที่ ค่าย ▸ ธุรกิจ ▸ สาขา"};};
