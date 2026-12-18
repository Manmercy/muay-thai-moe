/* ฝันของปู่ชัย — the roguelite tower (Man 17 Dec 2026, design: project doc claude/grandpa-dream-tower.md).
   Grandpa Chai visits the manager's dream and takes three fighters up the rings of his memories: 12 floors in 5 parts, HP and tiredness carry
   from floor to floor, every win offers one of Grandpa's lessons, each part ends with a fork (rest or wager). Young Chai waits at the top.
   One rewarded run per in-game week (more runs are practice); nothing carries back to the real camp except a little morale.
   Hidden behind upgOn() with the rest of the big upgrade. Run state lives in G.dream.run so a reload doesn't lose it. */
const DR_SCHOOL={
 temple:{n:"มวยวัด",d:"กติกาปกติ"},
 kad:{n:"มวยคาดเชือก",d:"ทุกอาวุธแรงขึ้น แต่ล้าเร็วทั้งสองฝั่ง",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"มวยไชยา",d:"การ์ดแน่น โจมตีเข้ายาก",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"มวยโคราช",d:"หมัดเหวี่ยงแรง แต่เหนื่อยเร็ว",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"มวยลพบุรี",d:"หลบเก่ง สวนคม",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"มวยท่าเสา",d:"เตะต่ำเร็ว",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"กระบี่กระบอง",d:"ระยะไกล เตะกับเข่าเราเข้ายาก",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"ซูโม่",d:"ดันติดเชือก เข่ากับศอกแรงขึ้นทั้งคู่",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 capo:{n:"คาโปเอรา",d:"ท่าคาดเดายาก หลบบ่อย",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"กังฟู",d:"สวนหมัดเร็ว",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"มวยสากล",d:"หมัดชุด และห้ามเตะทั้งสองฝั่ง",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"คาราเต้",d:"จู่โจมทีเดียวหนัก",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"ยุคทองเวทีใหญ่",d:"ยอดฝีมือ ใจไม่ยอมแพ้",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"มวยไทยสี่สาย",d:"สลับสายทุกยก การ์ดแน่นและสวนคม",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 chai:{n:"มวยศิริชัย",d:"ปู่จำท่าหลานได้หมด",foe:{prep:.03,ctr:.02},weak:null}};
/* the five parts of the dream — 2+3+3+3+1 = 12 floors */
const DR_CH=[
 {n:"มวยวัดยุคปู่หนุ่ม",bg:"bg_temple_dusk.webp",floors:2,foes:[["นายแดงหมัดไม้ตะพด","temple","power","dr_daeng"],["เจ้าหนุ่มเตะลูกมะพร้าว","temple","footwork","dr_coconut"]],boss:["ไอ้เสือหมัดเถื่อน","kad","pressure","dr_tiger"]},
 {n:"มวยไทยสี่สาย",bg:"bg_fair_fest.webp",floors:3,foes:[["ครูเพชรไชยา","chaiya","counter","dr_chaiya"],["ครูหินโคราช","korat","power","dr_korat"],["ครูทองลพบุรี","lopburi","footwork","dr_lopburi"],["ครูแก้วท่าเสา","thasao","pressure","dr_thasao"]],boss:["ครูใหญ่สี่สาย","all4","counter","dr_fourlines"]},
 {n:"ศาสตร์ต่างแดน",bg:"bg_gang_hq.webp",floors:3,foes:[["อาซือเพลงหมัดเมาไม้","kungfu","counter","dr_kungfu"],["ซามูไรสายดำคาราเต้","karate","power","dr_karate"],["ยักษ์ใหญ่โยโกะซูนะ","sumo","inside","dr_sumo"],["เปาโลคาโปเอรา","capo","footwork","dr_capo"],["จอห์นนี่มวยสากล","boxing","pressure","dr_boxer"],["อาจารย์กระบี่กระบอง","krabi","footwork","dr_krabi"]],boss:["แชมป์รวมศาสตร์","kad","power","dr_allstyle"]},
 {n:"ยุคทองเวทีใหญ่",bg:"bg_final.webp",floors:3,foes:[["เทพบุตรเข่าลอย","gold","inside","dr_knee"],["จอมเตะคอขาด","gold","footwork","dr_kick"],["หมัดซ้ายหวดลม","gold","power","dr_left"],["ศอกกลับสะท้านฟ้า","gold","counter","dr_elbow"],["ไอ้หนุ่มใจสิงห์","gold","pressure","dr_lion"]],boss:["ราชาเวทีราชดำเนิน","gold","counter","dr_king"]},
 {n:"ยอดฝัน",bg:"bg_grandpa_letter.webp",floors:1,foes:[],boss:["ชัยหนุ่ม","chai","pressure","dr_chai"]}];
/* sprite sheets that exist in a/ (dr_*_sheet.webp, brief: claude/dream-sprite-brief.md); until then a plain NPC sprite stands in */
const DR_HAVE=new Set([]);
/* what each part's boss says before the bout (shown on the floor card) */
const DR_BOSS_LINE={"ไอ้เสือหมัดเถื่อน":"ไอ้ชัย! คราวก่อนแกหนีไปได้ วันนี้ส่งหลานมาแทนรึ","ครูใหญ่สี่สาย":"มวยสี่ทิศมีครบในตัวข้า เลือกเอาว่าจะแพ้ทางไหน",
 "แชมป์รวมศาสตร์":"หมัดจีน เตะญี่ปุ่น ดันแบบซูโม่ มาครบชุดเลยทีนี้","ราชาเวทีราชดำเนิน":"ไอ้หนุ่มชัยเคยขึ้นเวทีข้าครั้งเดียว…จำได้ไหมว่าใครชนะ","ชัยหนุ่ม":"มาแล้วรึหลาน ให้ปู่ดูหน่อยซิ ว่าค่ายเราไปได้ไกลแค่ไหน"};
const DR_FLOORS=DR_CH.reduce((n,c)=>n+c.floors,0);
const DR_LV_MAX=5;
/* Grandpa's lessons — one of three after every win (shown with pixel icons in the UI) */
const DR_BOON={
 breath:{n:"หายใจลึก ๆ ลูก",d:"ทุกคนเลือดคืน 20% ทันที",ic:"heal"},
 jab:{n:"หมัดแรกต้องเข้า",d:"หมัด +8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"เตะให้ถึงคอ",d:"เตะ +10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"เข่าคือของรักปู่",d:"เข่า +10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"ศอกต้องคม",d:"ศอก +10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"หลบก่อนค่อยสวน",d:"สวนกลับ +3%",ic:"counter",fx:{ctr:.03}},
 heart:{n:"ใจไม่ล้ม ตัวก็ไม่ล้ม",d:"ครั้งแรกที่แพ้ ไม่หลับ เหลือเลือด 15% (คนละครั้ง)",ic:"heart"},
 calm:{n:"อย่าใจร้อน",d:"ล้าสะสมช้าลงครึ่งหนึ่ง",ic:"calm"},
 rice:{n:"ข้าวต้มหม้อใหญ่",d:"ปลุกคนที่หลับ 1 คน เลือด 40%",ic:"rice",need:R=>R.team.some(id=>R.sleep[id])},
 cheer:{n:"กองเชียร์ในฝัน",d:"ความพร้อมก่อนชก +3%",ic:"cheer",fx:{prep:.03}},
 short:{n:"ครูแดงสมัยเด็ก",d:"ชั้นธรรมดาชกแค่ 2 ยก",ic:"clock"},
 school:{n:"มวยสายเดียวกัน",d:"ส่งสไตล์ที่แก้ทางศาสตร์ของชั้นได้ ทุกอาวุธ +8%",ic:"book"},
 sight:{n:"รู้เขารู้เรา",d:"เห็นศาสตร์ของสองชั้นถัดไป",ic:"eye"}};
const DR_LV=[null,{n:"ฝันตื้น",d:"เริ่มต้น"},{n:"ฝันลึก",d:"พักใต้ต้นมะม่วงคืนเลือดแค่ 20%"},{n:"ฝันลึกมาก",d:"คำสอนปู่ให้เลือกแค่ 2 ใบ"},
 {n:"ฝันซ้อนฝัน",d:"ศัตรูทุกตัวแข็งขึ้นอีกขั้น"},{n:"ใจกลางความฝัน",d:"ชัยหนุ่มเอาจริงสองเฟส"}];
/* Grandpa's short stories — first win over each part's boss, any dream level */
const DR_STORY=[
 ["คืนแรกที่ปู่ขึ้นเวที","ปู่อายุสิบหก ใส่กางเกงยืมของพี่ชายข้างบ้าน ขึ้นเวทีงานวัดเพราะเขาขาดคน","แพ้ยกสาม แต่ได้ข้าวต้มหนึ่งชามกับเสียงเชียร์จากยาย","\"ตั้งแต่คืนนั้น ปู่ก็ไม่เคยอยากลงจากเวทีอีกเลย\""],
 ["ตระเวนสี่ทิศ","ปู่ขึ้นรถไฟชั้นสามไปทุกภาค หอบนวมเก่าคู่เดียว","ที่ไชยาโดนการ์ดปิดจนชกไม่เข้า ที่โคราชโดนหมัดเหวี่ยงจนหูอื้อ","\"มวยแต่ละบ้านเหมือนภาษาถิ่น ฟังให้ออกก่อน ค่อยตอบ\""],
 ["คืนที่แลกหมัดกับต่างชาติ","มีนักสู้จากต่างแดนมาท้ามวยไทยที่งานแฟร์ ปู่อาสาขึ้นคนแรก","ชนะบ้างแพ้บ้าง แต่ไปกินข้าวด้วยกันทุกคืน","\"หมัดมันคนละภาษา แต่ความเหนื่อยมันภาษาเดียวกัน\""],
 ["เวทีใหญ่ครั้งเดียวในชีวิต","ปู่ได้ขึ้นเวทีใหญ่ที่กรุงเทพฯ แค่ครั้งเดียว คู่ชกเป็นยอดฝีมือของยุค","แพ้คะแนน แต่ได้เงินก้อนแรกมาซื้อที่ดินผืนเล็ก ๆ ข้างแม่น้ำ","\"ที่ตรงนั้นแหละ ที่วันนี้เป็นค่ายศิริชัย\""],
 ["ชัยหนุ่ม","ในฝัน ปู่ตอนหนุ่มยิ้มกว้างกว่ารูปทุกใบที่บ้าน","\"ปู่ไม่ได้มาสอนมวยหรอก ปู่แค่อยากดูว่าค่ายของเราไปได้ไกลแค่ไหน\"","\"ไปต่อเถอะหลาน ปู่ดูอยู่\""]];
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"หมัดนี้…ปู่สอนหนูเองนี่นา",ploy:"หนูคือเด็กที่ปู่ส่งจดหมายไปหาใช่ไหม…มาถึงจนได้นะ",mali:"การ์ดแน่นแบบนี้ มวยไชยาบ้านหนูสินะ",
 baibua:"ศอกแบบนี้…มวยล้านนาสายเดียวกับที่ปู่เคยแลกที่เวทีข่วงเมือง",tabtim:"เตะยาวรักษาระยะ…ปู่โดนแบบนี้จนขาเขียวมาแล้ว",
 alicia:"หมัดหนักกับวงใน…มวยลพบุรีของแท้ ปู่ยังจำได้",chaba:"หลบแล้วรุกไม่หยุด…ลมทะเลใต้ ปู่เคยขึ้นเวทีที่นั่นสามคืนติด"};
const DR_CHAI_DEF="ท่านี้ไอ้แดงมันสอนมาสินะ";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["ตื่นได้แล้วหลาน ไก่ขันแล้ว","หน้าร้อนปีนั้นที่หลานพากะทิตกคูน้ำ ปู่หัวเราะทั้งคืนเลยนะ","ทำบัญชีค่ายให้ดี ๆ ล่ะ ปู่ไม่เคยทำเป็นเลย","กินข้าวเช้าด้วยนะหลาน อย่าทำงานจนลืม","ไอ้แดงมันยังดื้ออยู่ไหม ฝากดูเข่ามันหน่อย","ค่ายนี้ไม่ใช่ของปู่แล้ว เป็นของหลานแล้ว",
 "หลังคาโรงยิมรั่วตรงมุมซ้ายนะ ปู่ซ่อมไม่ทันจริง ๆ","ป้าแดงยังทำขนมครกอร่อยเหมือนเดิมไหม","ฝากบอกกะทิด้วย ว่าปู่ไม่เคยเสียดายที่รับหนูมา",
 "เมื่อก่อนปู่ก็นอนไม่หลับก่อนไฟต์ใหญ่ ไม่ต้องอายหรอก","นวมเก่าในตู้ ทิ้งได้แล้วนะ…เอ้ย อย่าเพิ่งทิ้ง","ฝันดีนะหลาน คืนนี้ปู่แค่แวะมาดู"];

const drS=G=>{const D=G.dream=G.dream||{lvl:1,best:{},story:{},clr:{},runs:0};D.best=D.best||{};D.story=D.story||{};D.clr=D.clr||{};return D;};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
/* the 12 floors of a run: fixed strength per dream level (does not follow the player's team — Man's rule) */
function drFloors(R){if(R.fl)return R.fl;const r=drRng(R.seed),L=R.lvl,t0=9+(L-1)*2.5,t1=[0,18,20.5,23,25,26.5][L],out=[];let i=0;
  DR_CH.forEach((c,ci)=>{const pool=c.foes.slice();for(let k=0;k<c.floors;k++){const boss=k===c.floors-1,f=boss?c.boss:pool.splice(Math.floor(r()*pool.length),1)[0];
      out.push({ch:ci,boss,n:f[0],sch:f[1],sty:f[2],spr:f[3],t:+(t0+(t1-t0)*i/(DR_FLOORS-1)+(boss?.5:0)).toFixed(2),seed:Math.floor(r()*1e9)});i++;}});
  R.fl=out;return out;}
const drFloor=R=>drFloors(R)[R.floor];
const drAwake=R=>R.team.filter(id=>!R.sleep[id]&&G.F[id]);
const drPractice=(G,D)=>D.wk===gameWeek(G);
/* ---- the foe ---- */
function drFoe(G,R,fl){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;
  if(fl.sch==="chai"&&R.last&&G.F[R.last])sty=fightStyle(G.F[R.last]); /* Young Chai fights in the style of the fighter we sent last */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id)&&!f.sprite);
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id="q_lad_dream";
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:fl.n,full:fl.n,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:fl.n,full:fl.n,div:"X",camp:"quest",color:"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  if(fl.spr&&DR_HAVE.has(fl.spr))o.sprite=fl.spr; /* Man's sprites (Codex) — listed in DR_HAVE once each sheet is in a/ */
  o.fstyle=sty;o.lvl=clamp(Math.round(t-(fl.boss?4:6)),1,60);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;
  if(fl.sch==="chai"){o.color="#c8a24a";if(R.lvl>=5&&R.foeHp!=null&&R.foeHp<.5)o.__ladFx={dmg:{punch:.12,kick:.12,knee:.12,elbow:.12},prep:.04};}
  G.F[id]=o;return id;}
/* our side: Grandpa's lessons → one fx block */
function drBoonFx(R,f,fl){const fx={dmg:{},hit:{}};for(const k of R.boons){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  const S=DR_SCHOOL[fl.sch];if(R.boons.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* register each school as a ring rule so the fight engine applies it (same hook as the tower's rules) */
if(typeof LAD_RULES!=="undefined")for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
/* ---- start / fight / pick / fork / wake ---- */
function drStart(G,ids,lvl){const D=drS(G);if(D.run)return D.run;const team=(ids||[]).filter(id=>G.F[id]&&G.F[id].camp==="player").slice(0,3);if(team.length<1)return null;
  const R={lvl:clamp(lvl||1,1,D.lvl||1),team,hp:{},sta:{},sleep:{},used:{},boons:[],floor:0,seed:Math.floor(Math.random()*1e9),log:[],won:0,practice:drPractice(G,D),pick:null,fork:null,quick:0};
  team.forEach(id=>{R.hp[id]=1;R.sta[id]=0;});if(!R.practice)D.wk=gameWeek(G);D.runs=(D.runs||0)+1;D.run=R;drFloors(R);save();return R;}
function drBout(G,id,live){const D=drS(G),R=D.run;if(!R||R.pick||R.fork||R.done||R.busy)return;const f=G.F[id];if(!f||R.sleep[id])return;const fl=drFloor(R);
  ladClean(G);const foe=drFoe(G,R,fl),fo=G.F[foe];f.__ladHp=R.hp[id];f.__ladSta=Math.round(R.sta[id]||0);f.__ladFx=drBoonFx(R,f,fl);if(R.foeHp!=null)fo.__ladHp=R.foeHp;
  const rounds=fl.boss?5:(R.boons.includes("short")?2:3);LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;R.busy=1;R.last=id;
  if(fl.sch==="chai"&&live)toast(`ชัยหนุ่ม: “${DR_CHAI_LINE[id]||DR_CHAI_DEF}”`);
  const after=F=>{R.busy=0;LAD_RULE=null;LAD_BG=null;const win=ladWin(F)==="A";const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):R.hp[id];
    R.sta[id]=Math.min(40,(R.sta[id]||0)+(R.boons.includes("calm")?3:6));
    if(win){R.hp[id]=Math.max(.05,mine);R.foeHp=null;R.won++;R.log.unshift({id,fl:R.floor,win:1});drNext(G,R);}
    else{const foeLeft=F?clamp(F.B.hp/(F.B.hp0||100),0,1):1;R.foeHp=Math.max(.05,foeLeft);
      if(R.boons.includes("heart")&&!R.used[id]){R.used[id]=1;R.hp[id]=.15;R.log.unshift({id,fl:R.floor,heart:1});}
      else{R.hp[id]=0;R.sleep[id]=1;R.log.unshift({id,fl:R.floor,sleep:1});}
      if(!drAwake(R).length)drEnd(G,false);}
    ladClean(G);save();UI.modal={type:"dream"};render();};
  if(live)UI.modal=null;
  try{ladBout(id,foe,rounds,!!live,"dream",after);}catch(e){console.error("dream",e);R.busy=0;LAD_RULE=null;LAD_BG=null;ladClean(G);render();}}
/* after a won floor: Grandpa's lesson, then (at a part's end) the fork, then the next floor */
function drNext(G,R){const fl=drFloor(R);if(R.floor>=DR_FLOORS-1){drEnd(G,true);return;}
  R.floor++;R.wager=0;if(R.quick)return; /* "ฝันผ่าน" deals one lesson at the end of the part instead */
  const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,R.extra?2:1);R.extra=0;R.forkAfter=fl.boss&&fl.ch<DR_CH.length-1?1:0;}
function drDeal(R,n,take){const r=drRng(R.seed+R.floor*31+R.won*7),keys=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(R))return false;return !["short","school","sight","calm","heart"].includes(k)||!R.boons.includes(k);});
  const out=[];while(out.length<n&&keys.length)out.push(keys.splice(Math.floor(r()*keys.length),1)[0]);return {opts:out,take:take||1};}
function drTake(G,k){const R=drS(G).run;if(!R||!R.pick||!R.pick.opts.includes(k))return;const b=DR_BOON[k];
  if(k==="breath")R.team.forEach(id=>{if(!R.sleep[id])R.hp[id]=Math.min(1,R.hp[id]+.2);});
  else if(k==="rice"){const s=R.team.find(id=>R.sleep[id]);if(s){R.sleep[s]=0;R.hp[s]=.4;R.sta[s]=0;}}
  else R.boons.push(k);
  R.pick.opts=R.pick.opts.filter(x=>x!==k);R.pick.take--;if(R.pick.take<=0||!R.pick.opts.length){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}}save();render();}
function drFork(G,v){const R=drS(G).run;if(!R||!R.fork)return;R.fork=null;
  if(v==="rest"){const k=R.lvl>=2?.2:.35;R.team.forEach(id=>{if(!R.sleep[id]){R.hp[id]=Math.min(1,R.hp[id]+k);R.sta[id]=0;}});}
  else{R.wager=1;R.extra=1;const fl=drFloor(R);fl.t=+(fl.t+.8).toFixed(2);}save();render();}
/* "ฝันผ่าน": sim a whole part when the team clearly outclasses it — one lesson at the end instead of one per floor */
function drCanQuick(G,R){if(!R||R.pick||R.fork||R.busy||R.done)return false;const fl=drFloor(R),c=DR_CH[fl.ch];if(fl.ch>=DR_CH.length-1)return false;
  const first=drFloors(R).findIndex(x=>x.ch===fl.ch);if(R.floor!==first||R.foeHp!=null)return false;const top=Math.max(...drFloors(R).filter(x=>x.ch===fl.ch).map(x=>x.t));
  const aw=drAwake(R);return aw.length&&aw.reduce((n,id)=>n+ovr(G.F[id].a),0)/aw.length>=top+2.5;}
function drQuick(G){const R=drS(G).run;if(!drCanQuick(G,R))return;const ch=drFloor(R).ch;let guard=0;R.quick=1;
  while(!R.done&&R.floor<DR_FLOORS&&drFloor(R).ch===ch&&guard++<12){const aw=drAwake(R).sort((a,b)=>R.hp[b]-R.hp[a]);if(!aw.length)break;drBout(G,aw[0],false);}
  R.quick=0;if(!R.done&&drFloor(R).ch!==ch){const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,1);R.forkAfter=ch<DR_CH.length-1?1:0;}save();UI.modal={type:"dream"};render();}
function drEnd(G,cleared){const D=drS(G),R=D.run;if(!R||R.done)return;R.done=cleared?"win":"lose";const fl=R.won,L=R.lvl;const res={floors:fl,coins:0,dust:0,story:null,unlock:null,title:null};
  D.best[L]=Math.max(D.best[L]||0,fl);
  if(!R.practice){res.coins=Math.round(4*fl*(1+.25*(L-1)))+(cleared?30:0);if(res.coins)shopGain(G,"tower",res.coins);
    const reached=drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch);for(const ch of reached){const k=L+":"+ch;if(!D.clr[k]){D.clr[k]=1;res.dust+=10+5*ch;}}
    if(res.dust)G.dust=(G.dust||0)+res.dust;
    const used=R.team.filter(id=>G.F[id]);if(fl>=drFloors(R).findIndex(x=>x.ch===2))used.forEach(id=>{G.F[id].morale=Math.min(100,(G.F[id].morale||70)+2);});
    if(cleared)Object.values(G.F).forEach(f=>{if(f&&f.camp==="player")f.morale=Math.min(100,(f.morale||70)+2);});}
  for(const ch of drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch))if(!D.story[ch]){D.story[ch]=1;if(res.story==null)res.story=ch;}
  if(cleared){if(L>=(D.lvl||1)&&L<DR_LV_MAX){D.lvl=L+1;res.unlock=L+1;}
    const t=L===1?"หลานปู่ชัย":L===5?"ทายาทสังเวียนฝัน":null;if(t&&!(D.titles||[]).includes(t)){(D.titles=D.titles||[]).push(t);if(!G.ptitle)G.ptitle=t;res.title=t;}}
  res.wake=DR_WAKE[(D.runs||0)%DR_WAKE.length];R.res=res;save();try{AU.sfx&&AU.sfx(cleared?"level":"ui");}catch(e){}}
function drWake(G){const R=drS(G).run;if(!R||R.busy)return;if(!R.done)drEnd(G,false);render();}
TIER.dream={name:"ฝันของปู่ชัย",win:0,lose:0,rep:0,off:1};
/* ---- the window ---- */
const DR_ICO={heal:"💚",punch:"👊",kick:"🦶",knee:"🦵",elbow:"💥",counter:"🛡",heart:"♥",calm:"⏳",rice:"☕",cheer:"📣",clock:"⏱",book:"📘",eye:"👁"}; /* all have pixel versions (pxemoji.js) */
function drBoonCard(k,act){const b=DR_BOON[k];return `<button class="drboon" ${act?`data-act="drtake" data-v="${k}"`:"disabled"}><i class="drbi">${DR_ICO[b.ic]||"✦"}</i><b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}
function dreamHTML(){const D=drS(G),R=D.run;
  if(R&&R.done){const r=R.res||{},st=r.story!=null?DR_STORY[r.story]:null;
    return `<div class="drw"><div class="drhead done"><small>${R.done==="win"?"ชนะชัยหนุ่ม!":"ตื่นแล้ว"} · ${esc(DR_LV[R.lvl].n)}</small><h2>ไปถึงชั้น ${r.floors}/${DR_FLOORS}</h2><p class="drwake">ปู่: “${esc(r.wake||"")}”</p></div>
      ${R.practice?`<p class="meta">ฝันซ้อม — สัปดาห์นี้รับรางวัลไปแล้ว</p>`:`<p class="drrew">🌟 +${r.coins||0}${r.dust?` · ✦ +${r.dust}`:""}${r.unlock?` · ปลด <b>${esc(DR_LV[r.unlock].n)}</b>`:""}${r.title?` · ฉายา “${esc(r.title)}”`:""}</p>`}
      ${st?`<div class="drstory"><h3>เรื่องของปู่: ${esc(st[0])}</h3>${st.slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot"><button class="btn gold" data-act="drclear">กลับหน้าฝัน</button><button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
  if(!R){const okIds=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).map(f=>f.id);const need=Math.min(3,okIds.length); /* v1.91.504 bug hunt: a camp with fewer than 3 healthy fighters could never enter; injured/away fighters stayed in an old pick */
    const pick=(UI.drPick&&UI.drPick.length?UI.drPick:okIds.slice(0,3)).filter(id=>okIds.includes(id));UI.drPick=pick;
    const lv=clamp(UI.drLv||D.lvl||1,1,D.lvl||1),prac=drPractice(G,D);
    const roster=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a));
    const stories=DR_STORY.map((s,i)=>D.story[i]?`<button class="drst" data-act="drread" data-v="${i}">${esc(s[0])}</button>`:`<span class="drst lock">???</span>`).join("");
    return `<div class="drw"><div class="drhead"><small>คืนที่ค่ายเงียบ…</small><h2>ฝันของปู่ชัย</h2><p>ปู่พาไต่สังเวียนในความทรงจำ ${DR_FLOORS} ชั้น · เลือดไม่ฟื้นระหว่างชั้น · ชนะแล้วได้เลือกคำสอนปู่</p></div>
      <div class="drlv">${Array.from({length:DR_LV_MAX},(_,i)=>{const L=i+1,ok=L<=(D.lvl||1);return `<button class="drlvb${L===lv?" on":""}" ${ok?`data-act="drlv" data-v="${L}"`:"disabled"} title="${esc(DR_LV[L].d)}"><b>${L}</b><small>${ok?esc(DR_LV[L].n):"🔒"}</small></button>`;}).join("")}</div>
      <p class="meta">${esc(DR_LV[lv].n)}: ${esc(DR_LV[lv].d)} · สถิติ ชั้น ${D.best[lv]||0}/${DR_FLOORS}</p>
      ${need?"":`<p class="meta center">ตอนนี้ไม่มีนักมวยพร้อมชก (บาดเจ็บหรือไม่อยู่ค่าย) · หายแล้วค่อยกลับมาฝันนะ</p>`}${need&&need<3?`<p class="meta center">มีนักมวยพร้อม ${need} คน · ไต่ได้แต่จะยากขึ้น</p>`:""}<div class="rdpick drpick">${roster.map(f=>{const on=pick.includes(f.id);return `<button class="rdpf${on?" on":""}" data-act="drpick" data-v="${f.id}" aria-pressed="${on}"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small></button>`;}).join("")}</div>
      <details class="ladguide"><summary>เรื่องของปู่ (${Object.keys(D.story).length}/${DR_STORY.length})</summary><div class="drsts">${stories}</div></details>
      ${UI.drRead!=null&&D.story[UI.drRead]?`<div class="drstory"><h3>${esc(DR_STORY[UI.drRead][0])}</h3>${DR_STORY[UI.drRead].slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot">${!need?`<button class="btn gold need" disabled>ยังไม่มีนักมวยพร้อมชก</button>`:pick.length>=need?`<button class="btn gold" data-act="drgo">${prac?"ฝันซ้อม (ไม่มีรางวัล)":"เข้าฝัน"}</button>`:`<button class="btn gold need" disabled>เลือกอีก ${need-pick.length} คน</button>`}<button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
  /* in a run */
  const fl=drFloor(R),S=DR_SCHOOL[fl.sch]||{},F=drFloors(R),ch=DR_CH[fl.ch];
  const path=DR_CH.map((c,ci)=>`<li class="${ci<fl.ch?"past":ci===fl.ch?"now":""}"><b>${esc(c.n)}</b><span>${F.map((x,i)=>x.ch===ci?`<i class="${i<R.floor?"ok":i===R.floor?"cur":""}${x.boss?" boss":""}"></i>`:"").join("")}</span></li>`).join("");
  const peek=R.boons.includes("sight")?F.slice(R.floor+1,R.floor+3).map(x=>esc((DR_SCHOOL[x.sch]||{}).n||"")).join(" · "):"";
  const team=R.team.map(id=>{const f=G.F[id];if(!f)return "";const out=!!R.sleep[id],weak=S.weak&&fightStyle(f)===S.weak;
    return `<button class="rdm${UI.drSel===id?" sel":""}${out?" out":""}${weak&&!out?" react":""}" data-act="drsel" data-v="${id}" ${out||R.pick||R.fork?"disabled":""}><img src="${faceSrc(id,out?"sad":"happy")}" alt=""><b>${esc(f.name)}</b>
      <i class="rdhp"><u style="width:${Math.round((R.hp[id]||0)*100)}%"></u></i><small>${out?"หลับลึก":weak?"แก้ทางศาสตร์นี้":`ล้า ${Math.round(R.sta[id]||0)}`}</small></button>`;}).join("");
  const boons=R.boons.length?`<div class="drown">${R.boons.map(k=>`<span title="${esc(DR_BOON[k].d)}">${DR_ICO[DR_BOON[k].ic]||"✦"} ${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:"";
  let mid="",foot="";
  if(R.pick){mid=`<div class="drpickb"><h3>คำสอนปู่${R.pick.take>1?` (เลือก ${R.pick.take})`:""}</h3><div class="drboons">${R.pick.opts.map(k=>drBoonCard(k,1)).join("")}</div></div>`;foot=`<button class="btn" data-act="drskip">ไม่รับ</button>`;}
  else if(R.fork){mid=`<div class="drpickb"><h3>ทางแยกในฝัน</h3><div class="drboons"><button class="drboon" data-act="drfork" data-v="rest"><i class="drbi">♥</i><b>พักใต้ต้นมะม่วง</b><small>ทุกคนเลือดคืน ${R.lvl>=2?20:35}% และหายล้า</small></button><button class="drboon" data-act="drfork" data-v="bet"><i class="drbi">✦</i><b>ศึกเดิมพัน</b><small>ชั้นต่อไปยากขึ้น แต่ได้คำสอนปู่ 2 อย่าง</small></button></div></div>`;}
  else{const sel=UI.drSel&&!R.sleep[UI.drSel]?UI.drSel:null;
    foot=`${drCanQuick(G,R)?`<button class="btn" data-act="drquick">ฝันผ่านทั้งช่วง</button>`:""}${sel?`<button class="btn" data-act="drgo1" data-v="sim">จำลอง</button><button class="btn gold" data-act="drgo1" data-v="live">ส่ง${esc(G.F[sel].name)}ขึ้นชก!</button>`:`<button class="btn gold need" disabled>แตะเลือกนักมวยก่อน</button>`}`;}
  return `<div class="drw"><div class="drhead run"><small>${esc(DR_LV[R.lvl].n)}${R.practice?" · ฝันซ้อม":""} · ชั้น ${R.floor+1}/${DR_FLOORS}</small><h2>${fl.boss?"👑 ":""}${esc(fl.n)}</h2>
      <p class="drsch"><b>${esc(S.n||"")}</b> ${esc(S.d||"")}${S.weak?` · แพ้ทาง${esc((typeof FSTYLE!=="undefined"&&FSTYLE[S.weak])||"")}`:""} · ${fl.boss?5:(R.boons.includes("short")?2:3)} ยก${R.foeHp!=null?` · เลือดเหลือ ${Math.round(R.foeHp*100)}%`:""}${R.wager?" · เดิมพัน":""}</p>${fl.boss&&DR_BOSS_LINE[fl.n]?`<p class="drbl">“${esc(DR_BOSS_LINE[fl.n])}”</p>`:""}${peek?`<p class="meta">ถัดไป: ${peek}</p>`:""}</div>
    <ol class="drpath">${path}</ol>${mid}<div class="rdparty">${team}</div>${boons}<p class="drwkrow"><button class="drwk${UI.drWakeAsk?" ask":""}" data-act="drwake">${UI.drWakeAsk?`แตะอีกครั้งเพื่อตื่น · จบรอบที่ชั้น ${R.floor+1}/${DR_FLOORS}`:"ตื่นจากฝัน (จบรอบนี้)"}</button></p></div>
    <div class="mfoot">${foot}<button class="btn primary" data-act="closeModal" title="ปิดหน้าต่าง กลับมาไต่ต่อได้">พักไว้ก่อน</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.dream=dreamHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn())return;UI.drWakeAsk=0;UI.modal={type:"dream"};render();},
  drlv:d=>{UI.drLv=+d.v;render();},
  drpick:d=>{const cur=(UI.drPick||[]).slice(),i=cur.indexOf(d.v);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(d.v);}UI.drPick=cur;render();},
  drread:d=>{UI.drRead=UI.drRead===+d.v?null:+d.v;render();},
  drgo:()=>{if(!drStart(G,UI.drPick,UI.drLv||drS(G).lvl)){toast("เลือกนักมวยก่อน");return;}UI.drSel=null;render();},
  drsel:d=>{UI.drSel=d.v;UI.drWakeAsk=0;render();},
  drgo1:d=>{UI.drWakeAsk=0;if(UI.drSel)drBout(G,UI.drSel,d&&d.v==="live");},
  drtake:d=>drTake(G,d.v),
  drskip:()=>{const R=drS(G).run;if(R&&R.pick){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}save();render();}},
  drfork:d=>drFork(G,d.v),
  drquick:()=>drQuick(G),
  drwake:()=>{if(!UI.drWakeAsk){UI.drWakeAsk=1;render();return;}UI.drWakeAsk=0;drWake(G);},
  drclear:()=>{drS(G).run=null;UI.drSel=null;save();render();},
});
