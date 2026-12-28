/* v1.91.256 (Man): year 2 gets a goal — the District Cup, a three-fighter team tournament. Arc 1 ends here: our three against
   Golden Tiger with Ploy as captain and Fah beside her. Rounds in weeks 8, 15 and 22 (three bouts each, two wins go through).
   After the final Golden Tiger turns on both of them (Ploy is pushed onto a hurt knee, Fah is thrown off the team for trying to stop it),
   and both end up at our gate around mid-year whatever the closeness — closeness only brings them sooner and warmer.
   Saves already past week 3 of year 2, or beyond year 2, never see the cup. */
TIER.cup={name:"ศึกมวยทีมถ้วยอำเภอ",win:9000,lose:4000,rep:2};
TIER.cupfin={name:"ศึกมวยทีมถ้วยอำเภอ · รอบชิง",win:15000,lose:6000,rep:3};
const CUP_WK=[8,15,22],CUP_TEAM=["ทีมรวมดาวอำเภอสันทราย","ทีมรวมดาวอำเภอแม่ริม"];
const cupS=G=>G.cup||null;
const cupOn=G=>!!(G.cup&&!G.cup.done&&(G.season||1)===G.cup.season);
const cupLetJoin=G=>!G.cup||!!G.cup.done||(G.season||1)!==G.cup.season; /* Fah and Ploy wait for the final */
function cupWeekly(G){if(G.cup||(G.season||1)!==2||(G.week||1)>3)return;G.cup={season:2,round:0,res:{},done:0};}
const cupAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
/* our three: best available, one per bout; their side matches each one's division */
function cupLineup(G){return roster(G).filter(f=>cupAv(G,f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3);}
/* v1.91.563: the cup now waits for Arc 1, so Fah — sometimes Ploy too — has usually moved in with us before it starts. Their old lines on Golden Tiger's side
   play only while they are still there; otherwise the pair that took their places speaks (Petchara, Baiyok) */
const cupFah=G=>inCamp(G,"fah"),cupPloy=G=>inCamp(G,"ploy"),cupPloyRv=G=>!!(G.F.ploy&&G.F.ploy.camp==="rival"&&!((G.flags||{}).ployV));
const cupPet=G=>{const f=G.prodigy&&G.F[G.prodigy.A];return !!f&&f.camp==="rival";};
function cupFoes(G,n,ours,taken){const used=[...(taken||[])];
  if(n===3){if(typeof tgSquad==="function")tgSquad(G);/* Amphan and Thongkwao join the Golden Tiger side a year early */ensureStageNPCs(G,"district");const tg=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie&&!(f.injury>0));
    return ours.map(me=>{const pref=[G.F.ploy,G.F.fah].filter(f=>f&&f.camp==="rival"&&f.div===me.div&&!used.includes(f.id)&&(f.id!=="ploy"||cupPloyRv(G)));
      const o=pref[0]||tg.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||Object.values(G.F).filter(f=>f.camp==="npc"&&/^x/.test(f.id)&&f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(o)used.push(o.id);return o||null;});}
  ensureStageNPCs(G,n===1?"local":"district");const pool=Object.values(G.F).filter(f=>f.camp==="npc"&&!(f.injury>0)&&(n===1?/^l/.test(f.id):/^x/.test(f.id)));
  return ours.map(me=>{const o=pool.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>Math.abs(ovr(a.a)-ovr(me.a)+(n===1?.8:0))-Math.abs(ovr(b.a)-ovr(me.a)+(n===1?.8:0)))[0];if(o)used.push(o.id);return o||null;});}
function cupBook(G,n){const C=G.cup,wk=Math.max(CUP_WK[n-1],G.week+1),ours=cupLineup(G),foes=cupFoes(G,n,ours),tier=n===3?"cupfin":"cup",T=TIER[tier];C.lineup=C.lineup||{};C.lineup[n]=[];
  ours.forEach((me,i)=>{const o=foes[i];if(!o)return;G.bookings=G.bookings.filter(b=>!((b.a===me.id||b.b===me.id)&&Math.abs(b.week-wk)<=1&&!b.cup));
    G.bookings.push({id:`cup${n}_${absWeek(G)}_${me.id}`,a:me.id,b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});C.lineup[n].push([me.id,o.id]);});
  C.round=n;C.booked=n;(C.wk=C.wk||{})[n]=wk;return C.lineup[n];}
function cupRecord(G,b,res){const C=G.cup;if(!C)return;C.res[b.cup]=C.res[b.cup]||[];if(C.res[b.cup].some(r=>r.id===b.id))return;C.res[b.cup].push({id:b.id,a:b.a,b:b.b,w:res==="W"});}
/* a booked rival left before the bout (Fah moved in, Ploy hurt her knee): the next one on their side takes her place, our girl keeps her fight */
function cupMend(G){const C=G.cup;if(!cupOn(G)||!C.booked)return;const n=C.booked,wk=(C.wk||{})[n],L=(C.lineup||{})[n]||[],tier=n===3?"cupfin":"cup",T=TIER[tier];if(!wk||G.week>wk)return;
  for(const p of L){if(G.bookings.some(b=>b.cup===n&&b.a===p[0])||((C.res||{})[n]||[]).some(r=>r.a===p[0])||!cupAv(G,p[0]))continue;
    const o=cupFoes(G,n,[G.F[p[0]]],L.map(x=>x[1]))[0];if(!o)continue;p[1]=o.id;G.bookings.push({id:`cup${n}_${absWeek(G)}_${p[0]}`,a:p[0],b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});}}
const cupDue=(G,n)=>cupOn(G)&&G.cup.booked===n&&G.week>((G.cup.wk||{})[n]||CUP_WK[n-1])&&!G.bookings.some(b=>b.cup===n);
const cupWins=(G,n)=>((G.cup.res||{})[n]||[]).filter(r=>r.w).length;
const cupNames=(G,n)=>(G.cup.lineup&&G.cup.lineup[n]||[]).map(([a])=>G.F[a]&&G.F[a].name).filter(Boolean).join(" · ");

EVENTS.push(
 /* week 2 · the poster */
 {id:"cup_open",pri:4,look:"casual",bg:"market",when:G=>cupOn(G)&&G.week>=2&&!G.cup.round,steps:[
  {n:"nar",t:"ป้ายไวนิลผืนใหญ่ขึ้นที่หน้าตลาด: 'ศึกมวยทีมหญิง ชิงถ้วยนายอำเภอ · ทีมละสามคน'"},
  {n:"coach",t:"ทีมละสามคน ชกคนละไฟต์ ชนะสองในสามผ่านรอบ สามรอบถึงถ้วย …ปู่ชัยเคยพาทีมไปถึงรอบชิงตั้งแต่สมัยข้ายังหนุ่ม"},
  {inject:G=>cupGuests(G)},
  {inject:G=>{const n=roster(G).length;return n>=3?[{n:"kati",f:"angry",l:"casual",t:"ทีมเราครบแล้วค่ะ แล้วเจอกันรอบชิง!"}]
    :[{n:"kati",f:"angry",l:"casual",t:"เรามีกันแค่ "+n+" คนเองค่ะครู"},{n:"coach",t:"ยังมีเวลาถึงรอบแรกสัปดาห์ที่แปด ไปหาเพื่อนร่วมทีมมาให้ครบ คนที่ลังเลอยู่หน้าค่ายเรามีไม่น้อยนะ"}];}},
  {n:"nar",t:"(ศึกมวยทีมถ้วยอำเภอ · รอบแรกสัปดาห์ 8 · รองชนะเลิศสัปดาห์ 15 · รอบชิงสัปดาห์ 22 · ส่งได้ทีมละ 3 คน ชนะ 2 ใน 3 ผ่านรอบ)"},
  {fx:G=>{G.cup.round=.5;}}]},
 /* rounds 1 and 2: the line-up, two weeks before */
 ...[1,2].map(n=>({id:"cup_r"+n,pri:4,look:"casual",bg:"camp",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[n-1]-2&&G.cup.round===(n===1?.5:1.5),steps:[
  {inject:G=>{const L=cupBook(G,n),foe=CUP_TEAM[n-1];
    const head=[{n:"nar",t:n===1?`จับสลากรอบแรกแล้ว ศิริชัยเจอ${foe} ชกสัปดาห์ที่ ${CUP_WK[0]}`:`รองชนะเลิศ ศิริชัยเจอ${foe} ทีมที่เพิ่งชนะมาสามต่อศูนย์ ชกสัปดาห์ที่ ${CUP_WK[1]}`}];
    if(!L.length)return [...head,{n:"coach",t:"ไม่มีใครพร้อมชกเลยสักคน …รอบนี้เราสละสิทธิ์"}];
    return [...head,{n:"nar",t:`(ส่งลงชก: ${cupNames(G,n)}${L.length<3?` · ขาด ${3-L.length} คน นับเป็นแพ้`:""})`},
     ...(L.length<3?[{n:"coach",t:"ขาดคนก็เท่ากับยกแต้มให้เขาไปหนึ่ง ต้องชนะทุกไฟต์ที่เหลือ"}]:[]),
     n===1?{n:"kati",f:"happy",l:"casual",t:"ไฟต์ทีมครั้งแรกของค่ายเราเลยนะคะ …หนูขอชกเป็นคนแรก"}
      :{n:"coach",t:"รอบนี้ไม่ง่าย รวมดาวแม่ริมเตะหนักทั้งทีม ข้ามไปถึงรอบชิงให้ได้ แล้วค่อยคิดเรื่องพยัคฆ์ทอง"}];}}]})),
 ...[1,2].map(n=>({id:"cup_r"+n+"_res",pri:5,look:"casual",bg:"camp",when:G=>cupDue(G,n)&&G.cup.round===n,steps:[{inject:G=>cupRoundResult(G,n)}]})),
 /* the final: Golden Tiger (week 20 line-up, bouts week 22) */
 {id:"cup_final",pri:5,look:"casual",bg:"hall",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[2]-2&&G.cup.round===2.5,steps:[{inject:G=>cupFinalSteps(G)}]},
 {id:"cup_final_res",pri:6,look:"fight",bg:"final",when:G=>cupDue(G,3)&&G.cup.round===3,steps:[{inject:G=>cupFinalResult(G)}]},
 /* knocked out early: Golden Tiger lifts the cup and we watch what it costs them */
 {id:"cup_watch",pri:5,look:"casual",bg:"final",when:G=>cupOn(G)&&!!G.cup.out&&G.week>=CUP_WK[2]+1,steps:[{inject:G=>cupWatch(G)}]},
 /* after the final: Golden Tiger turns on Fah (Ploy's knee follows in ploy_injury) */
 {id:"cup_fah_out",pri:5,look:"casual",bg:"night",when:G=>!!(G.cup&&G.cup.done)&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+1&&fahRival(G)&&!!G.F.fah.met,steps:[
  {n:"nar",t:"ข่าวจากพยัคฆ์ทองมาถึงตลาดก่อนตัวคน: คืนหลังรอบชิง โค้ชใหญ่สั่งพลอยขึ้นสปาร์ทั้งที่เข่าซ้ายบวม 'ให้คนดูเห็นว่ากัปตันพยัคฆ์ทองไม่มีวันหยุด'"},
  {n:"nar",t:"ฟ้าเดินขึ้นเวทีซ้อม ปัดเป้ามือของคู่ซ้อมทิ้ง แล้วยืนขวางหน้าพลอยไว้ต่อหน้าทุกคน"},
  {n:"npc",who:"เถ้าแก่เสือ",t:"(ในคลิปที่คนแชร์ทั้งตลาด) นักมวยที่ขัดคำสั่งโค้ช ไม่ใช่นักมวยพยัคฆ์ทองอีกต่อไป สัญญาฟ้าจบตั้งแต่คืนนี้"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"sad",l:"casual",t:"พี่ฟ้าโดนไล่ออกเพราะปกป้องพี่พลอย… แล้วตอนนี้พี่ฟ้าจะไปอยู่ไหนล่ะคะ"}]:[{n:"kati",f:"sad",l:"casual",t:"ฟ้าโดนไล่ออกเพราะปกป้องพี่พลอย… แล้วตอนนี้ฟ้าจะไปอยู่ไหนล่ะคะ"}]},
  {n:"coach",t:"ไม่ต้องห่วง เด็กคนนั้นรู้ทางมาที่นี่ดี"},
  {fx:G=>{G.cup.fahFree=1;G.F.fah.bond=Math.max(G.F.fah.bond||0,40);G.seen.fah_trainer=true;}}]}
);

const cupBoss=t=>({n:"npc",who:"เถ้าแก่เสือ",t}),cupPetS=t=>({n:"npc",who:"เพชรา",t}),cupFahS=(f,t)=>({n:"fah",f,l:"casual",t}),cupPloyS=(f,t)=>({n:"ploy",f,l:"casual",t});
/* who climbs out of the gold pickup */
function cupGuests(G){const run=(G.s2||{}).ploy==="yes"?[{n:"nar",t:"ตอนเดินสวนกัน พลอยพูดเบา ๆ ให้ได้ยินแค่ฝั่งเรา"},{n:"ploy",f:"flustered",t:"พรุ่งนี้ตีห้าเหมือนเดิมนะ …แต่ในสนาม ฉันไม่ออมมือให้หรอก"}]:[],ask={n:"ploy",f:"happy",t:"ค่ายศิริชัยมีนักมวยกี่คนแล้วนะ ทีมต้องมีสามคนนะ ไม่ใช่สามคนรวมครูแดง"},wait={n:"fah",f:"happy",t:"ฟ้าจะรอที่รอบชิงนะ! ถ้ามาไม่ถึง ฟ้าจะส่งรูปถ้วยไปให้ดู!"};
  if(cupPloyRv(G)&&!cupFah(G))return [{n:"nar",t:"เสียงรถกระบะทองบีบแตรยาวหน้าป้าย เถ้าแก่เสือลงมาพร้อมนักมวยสองคนในชุดดำขลิบทอง"},
    cupBoss("ถ้วยนี้พยัคฆ์ทองจองไว้แล้ว! กัปตันพลอย กับดาวรุ่งฟ้า อีกคนจะเป็นใครก็ชนะอยู่ดี"),ask,wait,...run];
  if(cupPloyRv(G))return [{n:"nar",t:"เสียงรถกระบะทองบีบแตรยาวหน้าป้าย เถ้าแก่เสือลงมาพร้อมพลอยในชุดดำขลิบทอง ที่นั่งข้างเธอว่างอยู่"},
    cupBoss("ถ้วยนี้พยัคฆ์ทองจองไว้แล้ว! ใครจะย้ายค่ายก็ย้ายไป กัปตันของผมยังอยู่ตรงนี้ คนที่เหลือจะเป็นใครก็ชนะอยู่ดี"),ask,
    cupFahS("happy","นับฟ้าด้วยสิ! รอบนี้ฟ้าอยู่ฝั่งนี้แล้วนะ พี่พลอยเตรียมตัวไว้เลย!"),...run];
  return [{n:"nar",t:"เสียงรถกระบะทองบีบแตรยาวหน้าป้าย เถ้าแก่เสือลงมาคนเดียว"},
    cupBoss("ถ้วยนี้พยัคฆ์ทองจองไว้แล้ว! คนที่ย้ายออกไป ผมหาใหม่ได้ภายในวันเดียว"),
    ...(cupPloy(G)?[cupPloyS("happy","…พี่อยู่ค่ายนั้นมาสิบปี เขาหาคนแทนพี่ได้ในวันเดียวจริง ๆ แหละ วันนั้นพี่ถึงรู้ว่าควรไปอยู่ที่ไหน")]:[]),
    ...(cupFah(G)?[cupFahS("angry","วันเดียวเหรอ! งั้นรอบชิงมาดูกันเลยว่าคนใหม่กับฟ้า ใครเตะดังกว่ากัน!")]:[wait])];}
/* the old kneeling pair, or the new one, after our semi-final */
function cupSemiTalk(G){const wait={n:"fah",f:"happy",t:"ฟ้าบอกแล้วว่าจะรอ! เตรียมใจไว้ด้วย!"},mine=cupFahS("happy","ชกกับค่ายเก่าในรอบชิง! ฟ้าขอขึ้นคนแรกเลย!");
  if(cupPloyRv(G))return [{n:"ploy",f:"happy",t:"ถึงจนได้นะ ค่ายศิริชัย …ฉันจะรอที่รอบชิง ไม่ออมมือให้หรอก"},cupFah(G)?mine:wait];
  return [...(cupPet(G)?[{n:"nar",t:"ข้างเวที มีคนในชุดดำขลิบทองยืนดูอยู่ตั้งแต่ยกแรก"},cupPetS("รอบชิงเจอกันค่ะ …ที่ของพี่พลอย ตอนนี้ฉันยืนอยู่")]:[]),
    ...(cupPloy(G)&&cupPet(G)?[cupPloyS("sad","ที่ตรงนั้นหนาวนะ เพชรา …เจอกันรอบชิง")]:[]),cupFah(G)?mine:wait];}
function cupRoundResult(G,n){const C=G.cup,R=(C.res[n]||[]),w=R.filter(r=>r.w).length,sent=(C.lineup[n]||[]).length,won=w>=2;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"ชนะ":"แพ้"} ${G.F[r.b].name}`).join(" · ")||"ไม่มีไฟต์";
  if(won){C.round=n+.5;G.rep+=1;
    return [{n:"nar",t:`ผลรอบ${n===1?"แรก":"รองชนะเลิศ"}: ${lines} · ศิริชัยชนะ ${w} ต่อ ${3-w}`},
     n===1?{n:"coach",t:"ผ่านรอบแรก! ปู่ชัยคงยิ้มอยู่ ไปต่อรองชนะเลิศ"}:{n:"coach",t:"เข้ารอบชิง! คราวนี้ได้เจอพยัคฆ์ทองเต็ม ๆ"},
     ...(n===2?cupSemiTalk(G):[])];}
  C.out=n;C.round=n+.5;
  return [{n:"nar",t:`ผลรอบ${n===1?"แรก":"รองชนะเลิศ"}: ${lines} · ศิริชัยแพ้ ${w} ต่อ ${3-w}`+(sent<3?` (ส่งได้แค่ ${sent} คน)`:"")},
   {n:"coach",t:sent<3?"ทีมไม่ครบก็แพ้ตั้งแต่ก่อนขึ้นเวที ปีหน้าค่ายเราต้องมีคนมากกว่านี้":"แพ้ก็แพ้ แต่ทุกคนชกจนระฆัง ข้าภูมิใจ"},
   {n:"kati",f:"sad",l:"casual",t:!cupPloyRv(G)?"…รอบชิงคงเป็นพยัคฆ์ทองกับใครสักทีม หนูอยากไปดูค่ะ อยากรู้ว่าพยัคฆ์ทองที่เปลี่ยนคนไปแล้วชกยังไง":cupFah(G)?"…รอบชิงคงเป็นพยัคฆ์ทองกับใครสักทีม หนูอยากไปดูค่ะ อยากรู้ว่าพี่พลอยชกยังไงตอนไม่มีฟ้าอยู่ข้าง ๆ":"…รอบชิงคงเป็นพยัคฆ์ทองกับใครสักทีม หนูอยากไปดูค่ะ อยากรู้ว่าพี่พลอยกับฟ้าชกยังไง"}];}

function cupFinalSteps(G){const C=G.cup;C.round=3;const L=cupBook(G,3),bouts=L.map(([a,b])=>`${G.F[a].name} ปะทะ ${G.F[b].name}`).join(" · ");
  const Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),us=x=>({...x,...(F?{l:"casual"}:{})}),seat=[P&&(G.prodigy||{}).A,(G.prodigy||{}).B].map(id=>id&&G.F[id]).filter(f=>f&&f.camp==="rival").map(f=>f.name).join(" · ");/* who sits where they used to */
  return [{n:"nar",t:"หอประชุมอำเภอ แถลงข่าวรอบชิงถ้วยนายอำเภอ ฝั่งซ้ายเป็นป้ายศิริชัยสีแดงที่ครูแดงเพิ่งทาสีใหม่ ฝั่งขวาเป็นเสือทองตัวเท่าคน"},
   cupBoss(F||!Rv?"ค่ายนี้เก็บของที่พยัคฆ์ทองทิ้งไปทำทีม ถ้วยไม่ต้องหวังหรอก":"ปีที่แล้วค่ายนี้มีนักมวยคนเดียว ปีนี้มีสามคนก็เก่งแล้ว ถ้วยไม่ต้องหวังหรอก"),
   ...(Rv?[{n:"ploy",f:"happy",t:"เถ้าแก่ พูดให้น้อยลงหน่อย คนที่ต้องขึ้นเวทีคือพวกเรา"},
     {n:"nar",t:F?"พลอยลุกจากเก้าอี้ช้ากว่าปกติ มือข้างหนึ่งจับขอบโต๊ะไว้ตอนยืน ฟ้าที่นั่งอยู่ฝั่งเรามองเข่าของพลอยไม่วางตา":"พลอยลุกจากเก้าอี้ช้ากว่าปกติ มือข้างหนึ่งจับขอบโต๊ะไว้ตอนยืน ฟ้าหันมามองเข่าพลอยแวบหนึ่ง แล้วรีบหันกลับ"}]
    :[...(seat&&F?[{n:"nar",t:(P?"พลอยกับฟ้านั่งอยู่ฝั่งป้ายแดง ที่เดิมของทั้งคู่ฝั่งเสือทอง ตอนนี้เป็นของ ":"ฟ้านั่งอยู่ฝั่งป้ายแดง ที่เดิมของเธอฝั่งเสือทอง ตอนนี้เป็นของ ")+seat}]:[]),
     ...(P?[cupPloyS("happy","เถ้าแก่ พูดให้น้อยลงหน่อย คนที่ต้องขึ้นเวทีคือพวกเรา")]:[])]),
   us({n:"fah",f:"angry",t:"ฟ้าจะชนะให้ดู ชนะแบบฟ้า เต้นตอนชนะด้วย ใครจะห้ามก็ห้ามไป!"}),
   ...(Rv?[{n:"nar",t:"มุมห้อง โค้ชใหญ่ของพยัคฆ์ทองยืนกอดอก จดอะไรบางอย่างลงแท็บเล็ตทุกครั้งที่พลอยขยับขา"},
     {inject:G2=>inCamp(G2,"rin")?[{n:"rin",f:"sad",l:"casual",t:"…เข่าซ้ายพี่พลอยลงน้ำหนักไม่เต็ม ถ้าฉันเห็น โค้ชคนนั้นก็ต้องเห็น"}]:[{n:"kati",f:"sad",l:"casual",t:"ครูคะ พี่พลอยเดินแปลก ๆ หรือหนูคิดไปเอง"}]},
     {n:"coach",t:"ตอนนี้ดูแค่เรื่องบนเวทีพอ เรื่องค่ายเขา เดี๋ยวก็รู้กันเอง"}]
    :[{n:"coach",t:"ใครเคยอยู่มุมไหนมาก่อนไม่สำคัญ วันชก มองแค่ว่าใครยืนอยู่มุมเดียวกับเราก็พอ"}]),
   {n:"nar",t:L.length?`(รอบชิงสัปดาห์ ${C.wk[3]}: ${bouts}${L.length<3?` · ขาด ${3-L.length} คน นับเป็นแพ้`:""})`:"(ไม่มีใครพร้อมชก ศิริชัยสละสิทธิ์รอบชิง)"}];}

function cupFinalResult(G){const C=G.cup,R=C.res[3]||[],w=R.filter(r=>r.w).length,won=w>=2;C.done=1;C.doneAbs=absWeek(G);C.won=won?1:0;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"ชนะ":"แพ้"} ${G.F[r.b].name}`).join(" · ");const vsPloy=R.find(r=>r.b==="ploy"),Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),Pt=cupPet(G);
  const head=[{n:"nar",t:`รอบชิงถ้วยนายอำเภอ: ${lines} · ${won?"ศิริชัยชนะ":"พยัคฆ์ทองชนะ"} ${won?w:3-w} ต่อ ${won?3-w:w}`}];
  if(won){G.rep+=4;roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);});
    return [...head,{n:"nar",t:"นายอำเภอยื่นถ้วยเงินใบเล็กให้ครูแดง ครูแดงถือมันด้วยมือสองข้างเหมือนกลัวจะทำตก"},
     {n:"coach",t:"…ถ้วยแรกของค่ายตั้งแต่ปู่ชัยไม่อยู่"},
     ...(Rv?(vsPloy&&vsPloy.w?[{n:"ploy",f:"sad",t:"เธอชนะฉันได้แล้วนะ จำไว้ว่าวันนี้ฉันไม่ได้ออมมือ"}]:[{n:"ploy",f:"happy",t:vsPloy?"ฉันชนะไฟต์ของฉัน แต่ทีมคุณชนะ …ยินดีด้วย ค่ายศิริชัย":"ทีมคุณชนะ …ยินดีด้วย ค่ายศิริชัย"}])
      :[...(Pt?[cupPetS("…วันนี้ศิริชัยชกเหมือนมีคนยืนอยู่ข้างหลังตลอดเวลาค่ะ ฉันไม่เคยรู้สึกแบบนั้นเลย")]:[]),...(P?[cupPloyS("happy","ที่ค่ายเก่า ชนะแล้วต้องซ้อมต่อคืนนั้นเลย …วันนี้พี่ขอนั่งดูถ้วยเฉย ๆ ก่อน")]:[])]),
     ...(Rv&&!F?[{n:"nar",t:"ข้างเวที โค้ชใหญ่ของพยัคฆ์ทองเรียกพลอยกับฟ้าเข้าห้องแต่งตัว ประตูปิดเสียงดัง"},{n:"fah",f:"sad",t:"(เสียงลอดประตู) …ก็พี่พลอยเข่าเจ็บอยู่! โค้ชก็รู้!"}]
      :Rv?[{n:"nar",t:"ข้างเวที โค้ชใหญ่ของพยัคฆ์ทองเรียกพลอยเข้าห้องแต่งตัว ประตูปิดเสียงดัง"},cupFahS("sad","พี่พลอยเข่าเจ็บอยู่นะ โค้ชก็รู้! …ฟ้าไม่ได้อยู่ตรงนั้นแล้ว ใครจะพูดแทนพี่เขา")]
      :[{n:"nar",t:"ข้างเวที โค้ชใหญ่ของพยัคฆ์ทองเรียกนักมวยของเขาเข้าห้องแต่งตัว ประตูปิดเสียงดัง"},...(F?[cupFahS("sad","…ฟ้าจำเสียงประตูนั้นได้ ไม่อยากให้ใครต้องได้ยินอีกเลย")]:[])]),
     {n:"nar",t:"(ชนะถ้วยนายอำเภอ · ชื่อเสียง +4 · กำลังใจทั้งค่าย +10)"}];}
  G.rep+=1;return [...head,{n:"nar",t:!Rv?"ถ้วยเงินใบเล็กอยู่ในมือเถ้าแก่เสือ เขาชูมันให้กล้องทุกตัวในห้อง แต่นักมวยของเขาไม่ได้ยิ้มสักคน":F?"ถ้วยเงินใบเล็กอยู่ในมือเถ้าแก่เสือ เขาชูมันให้กล้องทุกตัวในห้อง แต่พลอยไม่ได้ยิ้มเลย":"ถ้วยเงินใบเล็กอยู่ในมือเถ้าแก่เสือ เขาชูมันให้กล้องทุกตัวในห้อง แต่พลอยกับฟ้าไม่ได้ยิ้มสักคน"},
   {n:"coach",t:"แพ้ในรอบชิงไม่ใช่เรื่องน่าอาย ค่ายที่มีนักมวยคนเดียวเมื่อปีก่อน มาถึงรอบชิงได้"},
   ...(Rv?[{n:"ploy",f:"sad",t:"ชนะแล้วก็เหมือนไม่ได้อะไร …โค้ชบอกว่าคืนนี้ต้องซ้อมต่อ 'ให้กัปตันเป็นตัวอย่าง'"},{n:"fah",f:"angry",...(F?{l:"casual"}:{}),t:"เข่าพี่พลอยบวมอยู่นะ!"}]
    :[...(Pt?[cupPetS("ชนะแล้วก็เหมือนไม่ได้อะไร …โค้ชบอกว่าคืนนี้ต้องซ้อมต่อ 'ให้กัปตันเป็นตัวอย่าง'")]:[]),...(P&&Pt?[cupPloyS("sad","…ประโยคนั้นพี่ฟังมาสิบปี เพชรา ถ้าเหนื่อย ประตูค่ายนี้ไม่มีกลอนนะ")]:F?[cupFahS("angry","ชนะแล้วยังต้องซ้อมต่ออีกเหรอ! …ฟ้าถึงได้ออกมาไง")]:[])]),
   {n:"nar",t:"(รอบชิงถ้วยนายอำเภอ · ชื่อเสียง +1)"}];}

function cupWatch(G){const C=G.cup;C.done=1;C.doneAbs=absWeek(G);C.won=0;
  const Rv=cupPloyRv(G),F=cupFah(G),K=t=>({n:"kati",f:"sad",l:"casual",t});
  return [{n:"nar",t:"รอบชิงถ้วยนายอำเภอ ทั้งค่ายศิริชัยนั่งดูอยู่แถวที่สิบ พยัคฆ์ทองชนะรวมดาวแม่ริมสามต่อศูนย์"},
   ...(Rv&&!F?[{n:"nar",t:"พลอยชนะไฟต์ของตัวเอง แต่เดินลงเวทีด้วยขาข้างเดียวเกือบทั้งหมด ฟ้าวิ่งไปพยุง โค้ชใหญ่ของพยัคฆ์ทองดึงแขนฟ้าออก"},K("…ครูคะ ทำไมเขาไม่ให้ฟ้าช่วยพี่พลอย")]
    :Rv?[{n:"nar",t:"พลอยชนะไฟต์ของตัวเอง แต่เดินลงเวทีด้วยขาข้างเดียวเกือบทั้งหมด ไม่มีใครเข้าไปพยุง ฟ้าลุกพรวดจากแถวที่สิบ แต่การ์ดกันไว้ไม่ให้ลงไป"},cupFahS("sad","…เมื่อก่อนฟ้าเป็นคนพยุงพี่พลอยนะ ตอนนี้ไม่มีใครทำแล้ว")]
    :[{n:"nar",t:"กัปตันคนใหม่ของพยัคฆ์ทองชนะไฟต์ของตัวเอง แต่เดินลงเวทีแทบไม่ไหว เพื่อนร่วมทีมวิ่งไปพยุง โค้ชใหญ่ดึงแขนคนนั้นออก"},K("…ครูคะ ทำไมเขาไม่ให้เพื่อนช่วยกันคะ"),...(F?[cupFahS("sad","…ตรงนั้นเคยเป็นฟ้ากับพี่พลอย")]:[])]),
   {n:"coach",t:"ค่ายที่ห้ามคนช่วยกัน ไม่ว่าถ้วยจะใหญ่แค่ไหน อยู่ได้ไม่นานหรอก"}];}

/* ---------- v1.91.256 (Man): Grandpa Chai's letter box — opened one letter at a time through year 2; seeds for Arcs 3 and 4 ---------- */
const glAt=(G,k)=>(G.flags&&G.flags.glBox!=null)?absWeek(G)>=G.flags.glBox+k:false;
EVENTS.push(
 {id:"gl_box",pri:3,look:"casual",bg:"camp_day",when:G=>(G.season||1)>=2&&G.week>=5&&inCamp(G,"kati")&&!isAway(G,"kati"),steps:[
  {n:"nar",t:"ก่อนวันทำบุญครบรอบปู่ชัย กะทิขึ้นไปเก็บห้องปู่ ใต้เตียงมีกล่องสังกะสีลายดอกไม้ใส่ขนมปังกรอบ ฝาขึ้นสนิม"},
  {n:"nar",t:"ข้างในไม่มีขนม มีซองจดหมายสิบกว่าซอง จ่าหน้าครบ ติดแสตมป์แล้ว แต่ไม่มีซองไหนได้ส่ง"},
  {n:"kati",f:"surprised",l:"casual",t:"ครูคะ… ปู่เขียนจดหมายไว้เยอะเลย แต่ไม่ได้ส่งสักฉบับ"},
  {n:"coach",t:"แกเป็นแบบนั้นแหละ เขียนเสร็จแล้วก็เก็บ บอกว่า 'ถ้าอ่านซ้ำแล้วยังอยากส่ง ค่อยส่ง'"},
  {n:"nar",t:"ซองบนสุดจ่าหน้าว่า 'ถึง หลานกะทิ ตอนที่หนูโตพอจะอ่าน'"},
  {n:"kati",f:"sad",l:"casual",t:"(อ่าน) 'ถ้าวันหนึ่งค่ายนี้เหลือคนน้อย อย่าคิดว่ามันจบ ค่ายมวยไม่ได้นับกันที่จำนวนคน นับกันที่คนที่อยู่ข้างมุมกันจนระฆังสุดท้าย'"},
  {n:"kati",f:"sad",l:"casual",t:"…เขียนไว้ตอนหนูสิบขวบ ตอนที่ค่ายยังมีคนเต็ม รู้ได้ยังไงคะ"},
  {n:"coach",t:"แกไม่ได้รู้หรอก แกแค่กลัว …ซองที่เหลือ ค่อย ๆ เปิดทีละซองเถอะ แกเขียนไว้ช้า ๆ อ่านช้า ๆ ก็ได้"},
  {fx:G=>{G.flags.glBox=absWeek(G);}},{n:"nar",t:"(กล่องจดหมายปู่ชัย · จะเปิดอ่านทีละฉบับตลอดปี)"}]},
 {id:"gl_ploy",pri:2,look:"casual",bg:"night",when:G=>glAt(G,7)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"ซองที่สองบางกว่าซองอื่น เป็นสำเนากระดาษคาร์บอน ต้นฉบับถูกส่งไปแล้ว จ่าหน้าถึง 'หนูพลอย อายุสิบห้า โคราช'"},
  {n:"kati",l:"casual",t:"(อ่าน) 'ลุงชื่อชัย มีค่ายมวยเล็ก ๆ ที่เชียงใหม่ ลุงเห็นหนูชกที่งานวัด หมัดหนูมีของที่สอนกันไม่ได้'"},
  {n:"kati",l:"casual",t:"(อ่าน) 'ประตูค่ายนี้ไม่มีกลอน จะมาเมื่อไหร่ก็ได้ จะไปเมื่อไหร่ก็ได้'"},
  {n:"kati",f:"surprised",l:"casual",t:"ปู่ชวนพี่พลอยมาตั้งแต่สิบห้า! แล้วพี่พลอยไปพยัคฆ์ทองแทน"},
  {n:"coach",t:"บ้านเขาต้องการทุน พยัคฆ์ทองให้ทุน ปู่ชัยให้ได้แค่ข้าวกับที่นอน …แกไม่เคยโกรธเด็กคนนั้นเลย"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"…ต้นฉบับยังอยู่ในกระเป๋าพี่ พี่พกมันมาสิบกว่าปีแล้ว"}]:[{n:"kati",f:"sad",l:"casual",t:"หนูจะเก็บสำเนานี้ไว้ วันหนึ่งพี่พลอยอาจอยากอ่านอีกรอบ"}]},
  {fx:G=>{G.flags.glPloy=1;}}]},
 {id:"gl_fah",pri:2,look:"casual",bg:"market",when:G=>glAt(G,13)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"ซองที่สามจ่าหน้าถึง 'คุณยายบ้านไม้ริมน้ำปิง' ลายมือปู่สั่นกว่าซองอื่น"},
  {n:"kati",l:"casual",t:"(อ่าน) 'เมื่อเช้าเห็นหลานสาวผมเงินของคุณยาย เตะยางรถมอเตอร์ไซค์ที่ตลาดจนยางยุบ ถ้าไม่รังเกียจ ส่งมาซ้อมที่ค่ายผมได้ ไม่ต้องจ่ายค่าเรียน'"},
  {n:"kati",f:"surprised",l:"casual",t:"หลานสาวผมเงิน… ฟ้าเหรอคะ!?"},
  {n:"coach",t:"ปีนั้นพยัคฆ์ทองมาเสนอทุนให้ยายฟ้าก่อนปู่ส่งจดหมายสามวัน แกเลยเก็บไว้"},
  {inject:G=>inCamp(G,"fah")?[{n:"nar",t:"กะทิยื่นซองให้ฟ้า ฟ้าอ่านจบแล้วพับคืนใส่ซองอย่างระวัง"},{n:"fah",f:"flustered",l:"casual",t:"…ปู่เห็นฟ้าก่อนพยัคฆ์ทองอีก ไม่ยุติธรรมเลย! ถ้าได้มาตั้งแต่ตอนนั้น ฟ้าคงเตะยางได้ทุกเส้นในตลาดแล้ว"},{n:"fah",f:"flustered",l:"casual",t:"ฟ้าขอเก็บไว้นะ จะเอาไปอ่านให้ยายฟัง"}]
    :[{n:"kati",f:"sad",l:"casual",t:"หนูจะเก็บไว้ให้ฟ้าค่ะ วันไหนฟ้ามาที่นี่ จะได้รู้ว่ามีคนชวนเธอก่อนใคร"}]},
  {fx:G=>{G.flags.glFah=1;}}]},
 /* the one Fah never saw: she reads it once she is here */
 {id:"gl_fah_give",pri:2,look:"casual",bg:"camp",when:G=>!!(G.flags&&G.flags.glFah)&&inCamp(G,"fah")&&!G.seen.gl_fah_read&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"กะทิยื่นซองเก่าให้ฟ้าตอนกินข้าวเย็น บอกแค่ว่า 'ของปู่ หนูเก็บไว้ให้'"},
  {n:"fah",f:"flustered",l:"casual",t:"…ปู่เห็นฟ้าเตะยางที่ตลาด แล้วชวนมาซ้อมฟรี ก่อนพยัคฆ์ทองอีก"},
  {n:"fah",f:"sad",l:"casual",t:"ฟ้าเดินมาถึงประตูนี้ช้าไปหลายปีเลยนะ"},
  {n:"kati",f:"happy",l:"casual",t:"ไม่ช้าหรอก ประตูนี้ไม่มีกลอนนี่"},
  {fx:G=>{G.seen.gl_fah_read=true;add(G,"fah","bond",3);add(G,"kati","bond",2);}}]},
 {id:"gl_green",pri:2,look:"casual",bg:"night",when:G=>glAt(G,25),steps:[
  {n:"nar",t:"ซองสุดท้ายในกล่องไม่มีแสตมป์ ไม่มีจ่าหน้า เป็นร่างจดหมายที่ขีดฆ่าแล้วเขียนใหม่สามรอบ"},
  {n:"coach",t:"(อ่าน) 'ถึง ผู้ที่ส่งซองสีเขียวทองมาทุกเดือน ค่ายนี้ไม่ขาย ไม่ว่าจะให้เท่าไหร่ ผมแก่แล้ว แต่ยังนับเงินเป็น เงินที่คุณให้มามันมากเกินกว่าที่ค่ายเล็ก ๆ จะมีค่าจริง'"},
  {n:"coach",t:"(อ่าน) 'คนที่จ่ายแพงเกินราคา ไม่ได้อยากได้ของ อยากให้ของนั้นหายไป'"},
  {n:"nar",t:"ครูแดงพับจดหมายช้า ๆ"},
  {n:"coach",t:"ซองเขียวทอง… ปีที่ปู่ไม่สบาย มีคนส่งมาทุกเดือนจริง ๆ ข้านึกว่าเป็นบริษัทอสังหาฯ ทั่วไป แกไม่เคยเล่าว่าเป็นใคร"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"sad",l:"casual",t:"ครูคะ… แล้วตอนนี้เขายังส่งมาอยู่ไหม"},{n:"coach",t:"ตั้งแต่ปู่จากไปก็หยุด …หรืออาจจะแค่เปลี่ยนไปส่งที่อื่น"}]:[]},
  {fx:G=>{G.flags.glGreen=1;}},{n:"nar",t:"(กล่องจดหมายปู่ชัยเปิดครบแล้ว)"}]}
);
