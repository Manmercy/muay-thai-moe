/* v1.91.472 (Man): "รุ่นน้อง + หัวหน้าทีม" — light, look-in-now-and-then
   - rookies live at the main camp, train and fight on their own, get offers from other camps, and may leave
   - each main fighter can coach rookies once she holds a coaching licence (levels 1-5 = 1-5 rookies); the exam costs money
   - coaching costs the coach some fatigue every week; a good coach makes a rookie grow faster and stay loyal
   - the player only picks who coaches whom (and sits the exams); everything else runs by itself
   Rookies come from: a branch fighter who wins a provincial title, and kids who walk in once the camp is known. */

const RK_LIC=[{fee:50000,lv:15},{fee:120000,lv:20},{fee:250000,lv:25},{fee:400000,lv:30},{fee:600000,lv:35,title:1}];
const RK_FAT=[0,4,3.5,3,2.5,2];          /* coach fatigue per rookie per week, by licence level */
const RK_WAGE=1500,RK_GAP=3;             /* weekly wage · a bout every 3 weeks */
/* v1.91.474 (Man): rookies are real fighters — the same stats, fight styles and NPC-type skills as every other fighter in the game,
   rolled at random when they arrive, growing week by week; a re-dyed provincial sprite each; tap a name for the full profile */
const RK_SKP=[
 {id:"rk_jab",name:"หมัดแย็บรัว",k:"atk",w:"punch"},{id:"rk_cross",name:"หมัดตรงหนักแน่น",k:"atk",w:"punch"},
 {id:"rk_mid",name:"เตะกลางลำตัว",k:"atk",w:"kick"},{id:"rk_low",name:"เตะตัดขา",k:"atk",w:"kick"},
 {id:"rk_knee",name:"เข่าโค้ง",k:"atk",w:"knee"},{id:"rk_elb",name:"ศอกกลับ",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"การ์ดแน่น",k:"def"},{id:"rk_slip",name:"เอนหลบ",k:"def"},{id:"rk_wind",name:"ปอดเหล็ก",k:"rec"}];
const RK_FST=["pressure","power","inside","counter","footwork"];
const rkS=G=>G.rk||(G.rk={list:[],seq:0});
const rkList=G=>rkS(G).list;
const rkF=(G,k)=>k&&G.F[k.id];
const rkCap=G=>3+((G.fac&&G.fac.dorm)||0)*2;
const rkOn=G=>typeof brShow==="function"&&brShow(G);
const rkLic=f=>(f&&f.ml)||0;
const rkLoad=(G,fid)=>rkList(G).filter(k=>k.mentor===fid).length;
const rkName=k=>{const f=typeof G!=="undefined"&&G&&G.F&&k&&G.F[k.id];return f?f.name:typeof rgNm==="function"&&k?rgNm(k,k.home):"";};
const rkTitled=(G,f)=>(G.honors||[]).some(h=>h.id===f.id);
const rkRnd=n=>Math.floor(Math.random()*n);
const RK_STY={punch:"สายหมัด",kick:"สายเตะ",knee:"สายเข่า",elbow:"สายศอก"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province.
   v1.91.617 (Man, 31 Dec: "check that they are up to the same standard as the other fighters"): age, birthday, rating and style record are filled in at once, like everyone on the circuit */
function rkMake(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"รุ่นน้อง",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="ค่ายศิริชัย · รุ่นน้อง";f.met=true;f.fatigue=0;f.morale=70;f.home=nm.home;
  f.sprite=ROAD_DEST[nm.home]&&RG_ORDER.flatMap(r=>RG[r].prov).includes(nm.home)?"rgp_"+nm.home:"rgp_chiangrai";f.tintHue=rkRnd(360);
  f.fstyle=RK_FST[rkRnd(RK_FST.length)];f.fstyleN=f.fstyle;f.fstV=G.season||1;f.nlsk=[{...RK_SKP[rkRnd(RK_SKP.length)],r:2}];f.lvl=rkLv(f);
  f.birthdayWeek=fighterBirthdayWeek(id);f.ageAnchorWeek=gameWeek(G);f.ageAnchor=f.age=17+rkRnd(3);f.elo=seedRating(f);
  return {f,k:{id,...nm,mentor:null,tc:null,foc:"balanced",loy:55,wage:RK_WAGE,joined:gameWeek(G),from:from||"walk",last:gameWeek(G)}};}
function rkNew(G,sk,from,base){const x=rkMake(G,sk,from,base);G.F[x.k.id]=x.f;rkS(G).list.push(x.k);return x.k;}
/* older saves (v1.91.473) kept rookies as a single skill number — give them a real fighter once */
function rkFix(G){const S=rkS(G);rkAl(G);
  /* they are ours: not on the circuit's table, not offered to our own fighters as a rival */
  const own=new Set(S.list.map(k=>k.id));for(const d of ["A","B"])for(const id of own)if(G.rank&&G.rank[d]&&G.rank[d][id]&&!((G.qual||{})[d]||[]).includes(id))delete G.rank[d][id];
  if(Array.isArray(G.offers))G.offers=G.offers.filter(o=>!ourKid(G.F[o.b]));
  for(const k of S.list){const f=G.F[k.id];if(!f)continue;if(!Number.isInteger(f.ageAnchorWeek)){f.birthdayWeek=fighterBirthdayWeek(f.id);f.ageAnchorWeek=gameWeek(G);f.ageAnchor=f.age=17+stableHash(f.id+"age")%3;}if(f.elo==null)f.elo=seedRating(f);if(!f.home&&k.home)f.home=k.home;}
  for(const k of S.list.slice()){if(G.F[k.id])continue;const old={...k};S.list=S.list.filter(x=>x!==k);const n=rkNew(G,old.sk||2,old.from,{f:old.f,k:old.k,p:old.p,home:old.home});
  Object.assign(n,{mentor:old.mentor,loy:old.loy,wage:old.wage,joined:old.joined});const f=G.F[n.id];f.rec.w=old.w||0;f.rec.l=old.l||0;f.form=old.form||[];}}

/* ---------- who teaches her (v1.91.617, Man: "the coach we already hired can teach her for now, only not as strongly as one of our fighters who sat the exam; a training bonus that goes with the teacher") ----------
   three kinds: one of our fighters with a licence > a hired coach > Kru Daeng, who looks after anyone nobody was picked for. Each one lifts two things faster: a fighter her own two best, a coach what he is hired for. */
const RK_FOC=["balanced","punch","kick","knee","elbow","defense","cond"];
const rkTop2=a=>ATTRS.map(x=>x[0]).sort((x,y)=>a[y]-a[x]).slice(0,2);
const rkPre=k=>{const p=STAFF[k]&&STAFF[k].pre;return p&&PRESETS[p]?p:k==="wit"?"prep":null;}; /* the masseuse does not teach */
const rkStaffBon=k=>Object.entries(PRESETS[rkPre(k)].w).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
const rkSeats=k=>STAFF[k].tier?2:1,rkTLoad=(G,k)=>rkList(G).filter(x=>x.tc===k).length;
const rkStaffs=G=>(G.staff||[]).filter(k=>STAFF[k]&&rkPre(k));
const rkStaffT=(G,k)=>{const S=STAFF[k],lv=staffLv(G,k);return {kind:"s",id:k,name:S.name,pip:2,rate:(S.tier==="intl"?.053:S.tier==="champ"?.048:.042)+.002*(lv-1),lift:0,bon:rkStaffBon(k),pull:.05+.008*(lv-1),w:["punch","kick","knee","elbow"].includes(rkPre(k))?rkPre(k):"def"};};
const rkGirlT=(f,L)=>({kind:"f",id:f.id,name:f.name,L,pip:L>=5?5:L>=3?4:3,rate:.05+.012*L,lift:.5*L,bon:rkTop2(f.a),pull:.08+.02*L,w:rkSty(f)});
const RK_DG={kind:"d",id:"coach",pip:1,rate:.03,lift:0,bon:["guard","comp"],pull:.03,w:"def"};
function rkT(G,k){const m=k.mentor&&G.F[k.mentor];if(m&&m.camp==="player"&&rkLic(m))return rkGirlT(m,rkLic(m));
  if(k.tc&&hasStaff(G,k.tc)&&rkPre(k.tc)&&!staffAway(G,k.tc))return rkStaffT(G,k.tc);return {...RK_DG,name:"ครูแดง"};}
/* her plan is what the teacher is good at: a little faster */
const rkMatch=(k,T)=>!!(k.foc&&k.foc!=="balanced"&&T.bon.some(a=>(PRESETS[k.foc].w[a]||0)>=.5));
function rkGrow(f,rng,k,T){const W=k.foc&&k.foc!=="balanced"?PRESETS[k.foc].w:null,mt=rkMatch(k,T),r0=T.rate*(mt?1.1:1);
  for(const [a] of ATTRS){const r=r0*(W?(W[a]?1+1.2*W[a]:.6):1);if(f.a[a]<f.potential&&rng()<r)f.a[a]=Math.min(20,f.a[a]+.5);}
  const b=T.bon[rng()<.5?0:1];if(f.a[b]<f.potential+1&&rng()<T.pull*(mt?1.5:1))f.a[b]=Math.min(20,f.a[b]+.5);}

/* ---------- the week ---------- */
function rkWeekly(G){if(!rkOn(G))return;const S=rkS(G),now=gameWeek(G);if(S.wk===now)return;S.wk=now;rkFix(G);
  if(!S.intro){S.intro=1;if(!rkList(G).length)(G.pops=G.pops||[]).push({id:"rk_intro",k:"rk_intro",sk:2.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}
  const rng=mulberry32((G.seed||1)+now*131);
  for(const k of rkList(G).slice()){const f=rkF(G,k);if(!f){S.list=S.list.filter(x=>x!==k);continue;}const m=k.mentor&&G.F[k.mentor];
    if(k.mentor&&(!m||m.camp!=="player"||rkLoad(G,k.mentor)>rkLic(m)))k.mentor=null;if(k.tc&&!hasStaff(G,k.tc))k.tc=null;
    const T=rkT(G,k);G.cash-=k.wage;f.fatigue=Math.max(0,(f.fatigue||0)-15);if(f.injury>0)f.injury=Math.max(0,f.injury-1);
    f.potential=Math.min(19.5,(f.potBase||12)+T.lift);if(!(f.injury>0))rkGrow(f,rng,k,T);
    if(T.kind==="f"&&m)m.fatigue=Math.min(100,(m.fatigue||0)+RK_FAT[T.L]);
    f.lvl=rkLv(f);
    /* a new skill at 10 / 12 overall (up to three), from her teacher's own line first */
    {const o=ovr(f.a),n=o>=12?3:o>=10?2:1;f.nlsk=f.nlsk||[];while(f.nlsk.length<n){const pool=RK_SKP.filter(x=>!f.nlsk.some(y=>y.id===x.id)),own=pool.filter(x=>T.w==="def"?x.k!=="atk":x.w===T.w),L=own.length?own:pool;const sk=L[rkRnd(L.length)];if(!sk)break;f.nlsk.push({...sk,r:2});
      G.log=G.log||[];G.log.push(rkSay("รุ่นน้อง {n} ได้ท่าใหม่จาก{t}: {s}",{n:f.name,t:T.name,s:sk.name}));}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
    /* loyalty drifts toward how life at the camp feels: a teacher, recent wins, a fair wage */
    {const f5=(f.form||[]).slice(-5),wr=f5.length?f5.filter(x=>x==="W").length/f5.length:.5,tgt=(T.kind==="f"?50+T.L*3:T.kind==="s"?45:34)+(wr-.5)*40+(k.wage-RK_WAGE)/100;k.loy=Math.max(0,Math.min(100,k.loy+(tgt-k.loy)*.12));}
    if(now-(k.last||0)>=RK_GAP&&!(f.injury>0))rkFight(G,k,f);
    if(k.loy<=8){rkLeave(G,k,"quit");continue;}
    if((f.rec.w>=5||ovr(f.a)>=11)&&(!k.offerAt||now-k.offerAt>=12)&&!(G.pops||[]).some(q=>q.rid===k.id)&&Math.random()<.06)rkOffer(G,k);}
  rkApply(G);rkWalkIn(G);}
/* ---------- the notice on the gate: three come the week after, the player takes who fits; they wait four weeks ---------- */
const rkFull=G=>rkList(G).length>=rkCap(G);
function rkOpenOk(G){const S=rkS(G),now=gameWeek(G);return rkFull(G)?"full":S.ap?"wait":S.apAt!=null&&now-S.apAt<6?"soon":"";}
function rkOpen(G){if(rkOpenOk(G))return false;const now=gameWeek(G);rkS(G).ap={at:now+1};rkS(G).apAt=now;return true;}
function rkApply(G){const S=rkS(G),now=gameWeek(G),A=S.ap;if(!A)return;
  if(!A.c&&now>=A.at){const pr=[],h0=rkRnd(RK_HI.length);A.c=[2.6,2,3.2].map((sk,i)=>{let x;for(let n=0;n<8;n++){x=rkMake(G,sk+Math.random()*.6-.3,"open");if(!pr.includes(x.f.fstyle))break;}pr.push(x.f.fstyle);x.h=(h0+i*(1+now%2))%RK_HI.length;return x;});
    (G.pops=G.pops||[]).push({id:"rk_ap",k:"rk_ap"});}
  else if(A.c&&(now-A.at>=4||!A.c.length))S.ap=null;}
function rkTake(G,id){const S=rkS(G),A=S.ap,x=A&&A.c&&A.c.find(c=>c.k.id===id);if(!x||rkFull(G))return null;A.c=A.c.filter(c=>c!==x);x.k.joined=x.k.last=gameWeek(G);G.F[id]=x.f;S.list.push(x.k);if(!A.c.length||rkFull(G))S.ap=null;return x.k;}
const RK_HI=["หนูตื่นตีสี่ได้ทุกวันเลยค่ะ!","ขอแค่ได้ซ้อม นอนตรงไหนก็ได้ค่ะ","แม่ให้มาค่ะ …จริง ๆ หนูขอแม่เอง","หนูดูไฟต์ค่ายนี้ครบทุกไฟต์แล้วค่ะ","ที่บ้านมีแต่ควายให้ซ้อมด้วยค่ะ","หนูอยากเก่งเหมือนพี่ ๆ ที่นี่ค่ะ"];
/* ---------- those who left (Man: "or let me call her back") ---------- */
function rkAl(G){const S=rkS(G);if(!S.al){S.al=[];const own=new Set(S.list.map(k=>k.id)),gone=S.gone||[];
    for(const f of Object.values(G.F||{}))if(f&&!own.has(f.id)&&f.camp==="npc"&&(/^rk\d+_/.test(f.id)||gone.some(g=>g.n===f.name&&/^br_/.test(f.id)))){const g=gone.find(x=>x.n===f.name);S.al.push({id:f.id,w:g?g.w:gameWeek(G),why:g?g.why:"released"});}}
  S.al=S.al.filter(x=>G.F[x.id]&&G.F[x.id].camp==="npc");return S.al;}
const rkBackFee=(G,x)=>{const f=G.F[x.id];return x.why==="sold"||x.why==="left"?Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)*1.2/1000)*1000:0;};
function rkBack(G,id){const S=rkS(G),x=rkAl(G).find(q=>q.id===id);if(!x||rkFull(G))return false;const c=rkBackFee(G,x),f=G.F[id];if(G.cash<c)return false;G.cash-=c;S.al=S.al.filter(q=>q!==x);f.camp="rookie";f.fixLv=1;f.gymName="ค่ายศิริชัย · รุ่นน้อง";
  S.list.push({id,f:0,k:0,p:0,home:f.home||String(f.sprite||"").replace(/^rgp_/,""),mentor:null,tc:null,foc:"balanced",loy:55,wage:x.wage||RK_WAGE,joined:gameWeek(G),from:"back",last:gameWeek(G)});rkFix(G);return true;}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"คะแนน",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(typeof rateBout==="function")rateBout(G,f,opp,won?"W":"L","local");f.lastFightAbs=now;if(!tmp){opp.lastFightAbs=now;opp.rec=opp.rec||{w:0,l:0,d:0};opp.rec[won?"l":"w"]++;}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  {const S=rkS(G),q=S.q=(S.q||[]).filter(x=>x.id!==k.id);if(won&&!f.rec.w)q.push({t:"win1",id:k.id});else if(!won&&f.form.slice(-3).join("")==="LLL"&&!k.sl){k.sl=1;q.push({t:"slump",id:k.id});}}
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`รุ่นน้อง ${f.name} ชนะ ${opp.name} · ค่าย +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`รุ่นน้อง ${f.name} แพ้ ${opp.name}`);}}
const RK_OPP_CAMP=["ส.เพชรดี","ลูกแม่ปิง","ศิษย์ดอยคำ","ช.ชัยวัฒน์","พ.พงษ์ไทย","ว.วัดเหนือ","เกียรติสยาม","แสงทองยิม","ต.ประเสริฐ","ศิษย์ครูหน่อง"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);rkAl(G);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;f.fixLv=0;S.al.unshift({id:f.id,w:gameWeek(G),why,wage:k.wage});if(S.al.length>12)S.al.length=12;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`รุ่นน้อง ${rkName(k)} ปฏิเสธข้อเสนอจากค่าย${camp} · ${k.mentor&&G.F[k.mentor]?`อยากอยู่กับ${G.F[k.mentor].name}ต่อ`:"อยากอยู่ค่ายนี้ต่อ"}`);k.loy=Math.min(100,k.loy+5);return;}
  (G.pops=G.pops||[]).push({id:"rk_offer",k:"rk_offer",rid:k.id,camp,fee});}

/* a kid walks in (the camp is known now) — about once every two months, if there is a bed */
function rkWalkIn(G){const S=rkS(G),now=gameWeek(G);if(rkList(G).length>=rkCap(G)||now-(S.walk||0)<8||Math.random()>.2)return;
  if((G.pops||[]).some(q=>q.k==="rk_walk"))return;S.walk=now;(G.pops=G.pops||[]).push({id:"rk_walk",k:"rk_walk",sk:1.5+Math.random()*1.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}

/* a branch fighter who just won a provincial title asks to train at the main camp */
{const t0=typeof brTitle==="function"?brTitle:null;if(t0){brTitle=function(G,B){const n=(B.titles||[]).length;t0(G,B);if((B.titles||[]).length>n){const F=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
  if(F)(G.pops=G.pops||[]).push({id:"rk_up",k:"rk_up",r:B.r,fid:B.fighters.indexOf(F)});}};}}

/* ---------- the cards ---------- */
if(typeof POP_DYN!=="undefined"){
 /* v1.91.617: the first one asks at the gate too, nobody moves in without a yes */
 POP_DYN.rk_intro=(G,q)=>{if(rkFull(G))return null;const nm=rgNm({f:q.f||0,k:q.kk||0,p:q.p||0},"chiangrai");return {ic:"🌱",t:"ใหม่! รุ่นน้อง",d:rkSay("{n}มายืนรอหน้าค่ายตั้งแต่เช้า อยากเป็นรุ่นน้องคนแรก · รุ่นน้องซ้อมและชกเอง เราแค่เลือกครูให้",{n:nm}),
   ch:[["รับไว้",G=>{const k=rkNew(G,q.sk||2.5,"walk",{f:q.f||0,k:q.kk||0,p:q.p||0,home:"chiangrai"});return rkSay("{n}เข้าค่ายแล้ว · เลือกครูได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง",{n:rkName(k)});}],["ไว้ก่อน",()=>"เปิดรับสมัครได้ทุกเมื่อที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง"]]};};
 POP_DYN.rk_ap=G=>{const A=rkS(G).ap;if(!A||!A.c||!A.c.length)return null;return {faces:A.c.map(x=>x.f),ic:"🌱",t:"มีเด็กมาสมัคร 3 คน",d:"เลือกได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง",ch:[["ไปดู",()=>{setTimeout(()=>{if(G.pops)G.pops.shift();UI.modal=null;UI.csub="rookie";ACT.tab({v:"camp"});},0);return " ";}],["ไว้ทีหลัง",()=>"เด็ก ๆ รออยู่ 4 สัปดาห์"]]};};
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ค่าย${q.camp}ขอซื้อตัว${rkName(k)}`,d:`ค่าย${q.camp}เสนอค่าตัว ${fmt(q.fee)} ให้ค่ายเรา · ${rkName(k)}ยังลังเล${rkSay(" · ครูคือ{n}",{n:rkT(G,k).name})}`,
   ch:[[`ปล่อยไป (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}ย้ายไปค่าย${q.camp} · ค่าย +${fmt(q.fee)}`;}],
    ["ขึ้นค่าจ้าง ฿1,000/สัปดาห์",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}ตกลงอยู่ต่อ · ค่าจ้างใหม่ ${fmt(k.wage)}/สัปดาห์`;}],
    [m?`ให้${m.name}คุยด้วย`:"คุยเอง",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}นั่งคุยกับ${rkName(k)}ครึ่งชั่วโมง เธอตัดสินใจอยู่ต่อ`:`${rkName(k)}ตัดสินใจอยู่ต่อ`;}
      rkLeave(G,k,"left");return `${rkName(k)}เลือกไปค่าย${q.camp} โดยไม่ได้ค่าตัว`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}ลาออก`,d:`${q.n}เก็บกระเป๋าออกจากค่ายตอนเช้ามืด ทิ้งโน้ตไว้ว่า "หนูไม่ได้เก่งขึ้นเลยที่นี่"${q.coach?` · ${q.coach}เงียบไปทั้งวัน`:""}`,res:"เรียกเธอกลับมาได้ที่ รุ่นน้อง ▸ ศิษย์เก่า"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"เด็กมาขอเป็นรุ่นน้อง",d:`${nm} อายุสิบเจ็ด ยืนรอหน้าค่ายตั้งแต่เช้า ขอซ้อมกับค่ายศิริชัย · ค่าจ้าง ${fmt(RK_WAGE)}/สัปดาห์`,
   ch:[["รับไว้",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return rkSay("{n}เข้าค่ายแล้ว · เลือกครูได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง",{n:rkName(k)});}],["ไม่รับ",()=>"เด็กไหว้แล้วเดินกลับไป"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}ขอมาซ้อมที่ค่ายหลัก`,d:`แชมป์จังหวัดคนใหม่จากสาขา${RG[q.r].name} อยากมาซ้อมกับพี่ ๆ ที่ค่ายศิริชัย${rkList(G).length>=rkCap(G)?" · แต่หอพักค่ายหลักเต็ม":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"หอพักเต็ม ให้อยู่สาขาก่อน":"รับมาค่ายหลัก",G=>{if(rkList(G).length>=rkCap(G))return `${nm}อยู่สาขาต่อ`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="ค่ายศิริชัย · รุ่นน้อง";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,tc:null,foc:"balanced",loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return rkSay("{n}ย้ายมาค่ายหลักแล้ว · เลือกครูได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง",{n:nm});}],
    ["ให้อยู่สาขาต่อ",()=>`${nm}อยู่สาขาต่อ เป็นหน้าเป็นตาให้สาขา`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "ใบอนุญาตสูงสุดแล้ว";const R=RK_LIC[L];if(f.lvl<R.lv)return `ต้อง Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "ต้องเคยได้แชมป์";if(G.cash<R.fee)return "เงินไม่พอ";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ห้องสอบใบอนุญาตครูฝึกมวยไทย ระดับ ${L} · กรรมการสามคนนั่งหลังโต๊ะยาว`},{n:"coach",t:L===1?`${f.name} สอนคนอื่นไม่เหมือนชกเองนะ ต้องดูให้ออกว่าเด็กแต่ละคนกลัวอะไร`:`ระดับ ${L} แล้ว…ครูแดงเองยังสอบไม่ถึงตรงนี้เลย`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}สอบผ่าน · ใบอนุญาตครูฝึกระดับ ${L} · ดูแลรุ่นน้องได้ ${L} คน`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["ไม่คิดว่าจะได้เป็นครูใครเร็วขนาดนี้…ต้องเรียกตัวเองว่าพี่แล้วสินะ","สองคน…ต้องจำให้ได้ว่าใครชอบให้ชมใครชอบให้ดุ","สามคนแล้ว รุ่นน้องเริ่มเรียกว่าครูแทนพี่แล้วล่ะ","สี่คน…บางทีสอนแล้วก็เห็นตัวเองตอนเด็ก ๆ","ระดับสูงสุดแล้ว วันหนึ่งรุ่นน้องพวกนี้จะชนะเราให้ได้"];

/* ---------- the page: Camp ▸ People ▸ Juniors (v1.91.617, Man: "manage them all: how many, what they train, with whom") ---------- */
const rkSay=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]);
const rkFace=T=>T.kind==="s"?`<canvas width="84" height="84" data-staff="${T.id}" aria-hidden="true"></canvas>`:`<img src="${faceSrc(T.kind==="d"?"coach":T.id)}" alt="">`;
const rkBon=T=>T.bon.map(a=>ATTR_LABEL[a]).join(" · "),rkPips=T=>typeof cuPips==="function"?cuPips(T.pip,5):"";
const rkFreeT=G=>rkStaffs(G).some(k=>rkTLoad(G,k)<rkSeats(k))||roster(G).some(f=>rkLic(f)>rkLoad(G,f.id));
const rkDot=G=>!!(rkS(G).ap&&rkS(G).ap.c)||rkList(G).some(k=>!k.mentor&&!k.tc)&&rkFreeT(G);
const rkMood=k=>`<span class="rkx-lv" aria-label="${rkSay("อยากอยู่ต่อ {x}%",{x:Math.round(k.loy)})}">${[20,45,70].map(v=>`<i class="${k.loy>=v?"on":""}"></i>`).join("")}</span>`;
const rkForm=f=>(f.form||[]).slice(-5).map(x=>`<i class="${x==="W"?"w":"l"}"></i>`).join("");
function rkCard(k){const f=rkF(G,k);if(!f)return "";const T=rkT(G,k),mt=rkMatch(k,T),lll=(f.form||[]).slice(-3).join("")==="LLL";
  return `<div class="rkx-c"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("ดูโปรไฟล์ {n}",{n:esc(f.name)})}">${faceImg(f)}</button>
   <div class="rkx-i"><b>${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · ${FSTYLE[fightStyle(f)]||""}${f.injury>0?` · <em class="neg">${"เจ็บ"}</em>`:""}</span><span class="rkx-r"><span class="num">${f.rec.w}-${f.rec.l}</span><span class="rkx-fm">${rkForm(f)}</span>${lll?`<em class="neg">${"แพ้ 3 ติด"}</em>`:""}${rkMood(k)}</span></div>
   <button class="rkx-t" data-act="rkman" data-v="${k.id}">${rkFace(T)}<span><small>${"ครู"}</small><b>${esc(T.name)}</b>${rkPips(T)}</span></button>
   <button class="rkx-t${mt?" mt":""}" data-act="rkman" data-v="${k.id}"><span><small>${"ฝึก"}</small><b>${PRESETS[k.foc||"balanced"].name}</b>${mt?`<em>${"เข้าคู่กับครู"}</em>`:""}</span></button></div>`;}
function rkHTML(){if(!rkOn(G))return "";const S=rkS(G),L=rkList(G),cap=rkCap(G),A=S.ap,why=rkOpenOk(G),al=rkAl(G);
  const cand=x=>`<div class="rkx-a"><div class="rkx-ap">${faceImg(x.f)}<em>${FSTYLE[fightStyle(x.f)]||""}</em></div><b>${esc(x.f.name.split(" ")[0])}</b><small>${rkTop2(x.f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</small><small>${"แวว"} ${typeof cuPips==="function"?cuPips(Math.max(1,Math.min(5,Math.round((x.f.potBase-8)/2))),5):""}</small><p>${RK_HI[x.h||0]}</p><button class="btn sm gold" data-act="rktake" data-v="${x.k.id}">${"รับเข้าค่าย"}</button></div>`;
  const slot=L.length<cap?`<button class="rkx-s" data-act="rkopen" ${why?"disabled":""}><i>+</i><b>${why==="wait"?(A&&A.c?"เลือกคนที่ชอบด้านบน":"ปิดประกาศแล้ว สัปดาห์หน้ามีคนมา"):why==="soon"?rkSay("เปิดรับสมัครได้อีกครั้งใน {x} สัปดาห์",{x:6-(gameWeek(G)-S.apAt)}):"เปิดรับสมัครรุ่นน้อง"}</b><small>${"ที่ว่าง"} ${cap-L.length}</small></button>`:`<button class="rkx-s" data-act="gofac"><i>+</i><b>${"เต็มแล้ว อัปหอพักเพื่อเพิ่มที่"}</b></button>`;
  const lic=f=>{const Lv=rkLic(f),w=rkExamOk(G,f);return `<button class="rkx-l${Lv?" on":""}" data-act="rkex" data-v="${f.id}"><img src="${faceSrc(f.id)}" alt=""><b>${esc(f.name)}</b><small>${Lv?rkSay("ระดับ {x} · {a}/{x} คน",{x:Lv,a:rkLoad(G,f.id)}):w||"สอบได้"}</small></button>`;};
  return `<section class="px card cpane on rkpage rkx"><h3>${"รุ่นน้อง"} <span class="num">${L.length}/${cap}</span></h3>
   ${A&&A.c&&A.c.length?`<div class="rkx-as" style="--n:${A.c.length}">${A.c.map(cand).join("")}</div>`:""}
   ${L.map(rkCard).join("")}${slot}
   ${al.length?`<details class="cu-more"${UI.rkAlOpen?" open":""}><summary>${rkSay("ศิษย์เก่า {x} คน",{x:al.length})}</summary>${al.map(x=>{const f=G.F[x.id],c=rkBackFee(G,x);return `<div class="rkx-o"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("ดูโปรไฟล์ {n}",{n:esc(f.name)})}">${faceImg(f)}</button><span><b>${esc(f.name)}</b><small>${x.why==="sold"||x.why==="left"?"อยู่ค่ายอื่น":"กลับบ้าน"} · ${f.rec.w}-${f.rec.l}</small></span><button class="btn sm" data-act="rkback" data-v="${x.id}" ${rkFull(G)||G.cash<c?"disabled":""}>${rkFull(G)?"ที่เต็ม":c?rkSay("ซื้อคืน {x}",{x:fmt(c)}):"เรียกกลับ"}</button></div>`;}).join("")}</details>`:""}
   <details class="cu-more"${UI.rkLicOpen?" open":""}><summary>${"ใบอนุญาตครูของนักมวยเรา"}</summary><div class="rkx-ls">${roster(G).map(lic).join("")}</div></details></section>`;}

/* one window for one junior: who teaches her, what she trains */
UPG_MODAL.rkman=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";const T=rkT(G,k),foc=k.foc||"balanced";
  const tile=(X,on,act,v,tag,off)=>`<button class="rkx-p${on?" on":""}${off?" off":""}" data-act="${act}" data-v="${k.id}" data-k="${v}" aria-pressed="${on}">${rkFace(X)}<b>${esc(X.name)}</b>${off?"":rkPips(X)}<small>${off||rkBon(X)}</small>${tag?`<em>${tag}</em>`:""}</button>`;
  const st=rkStaffs(G).map(s=>{const n=rkTLoad(G,s),mine=k.tc===s&&!k.mentor,aw=staffAway(G,s);return tile(rkStaffT(G,s),mine,mine?"rknone":"rkstaff",s,`${n}/${rkSeats(s)}`,aw?"ไปอบรม":!mine&&n>=rkSeats(s)?"สอนอยู่แล้ว":"");}).join("");
  const gl=roster(G).slice().sort((a,b)=>rkLic(b)-rkLic(a)).map(g=>{const L=rkLic(g),n=rkLoad(G,g.id),mine=k.mentor===g.id;return L&&(mine||n<L)?tile(rkGirlT(g,L),mine,mine?"rknone":"rkset",g.id,`${n}/${L}`):tile(rkGirlT(g,L||1),false,"rkex",g.id,L?`${n}/${L}`:"สอบครู");}).join("");
  return `<div class="rkx rkx-m"><div class="rkx-mh">${faceImg(f)}<h2>${esc(f.name)}</h2></div>
   <h4>${"ครูในค่าย"}</h4><div class="rkx-ps">${tile({...RK_DG,name:"ครูแดง"},T.kind==="d","rknone","coach")}${st||`<button class="rkx-p em" data-act="rkhire"><i>+</i><b>${"จ้างครู"}</b></button>`}</div>
   <h4>${"นักมวยของเรา"} <small>${"สอนได้ผลกว่า"}</small></h4><div class="rkx-ps">${gl}</div>
   <h4>${"ฝึกอะไร"}</h4><div class="rkx-fo">${RK_FOC.map(p=>`<button data-act="rkfoc" data-v="${k.id}" data-k="${p}" aria-pressed="${foc===p}">${PRESETS[p].name}${rkMatch({foc:p},T)?`<i aria-label="${"เข้าคู่กับครู"}"></i>`:""}</button>`).join("")}</div>
   <div class="mfoot"><button class="btn ghost" data-act="rkhome" data-v="${k.id}">${"ให้กลับบ้าน"}</button><button class="btn primary" data-act="closeModal">${"เสร็จแล้ว"}</button></div></div>`;};
UPG_MODAL.rkex=m=>{const f=G.F[m.f];if(!f)return "";const L=rkLic(f),R=RK_LIC[L],w=rkExamOk(G,f),k=m.k&&rkList(G).find(x=>x.id===m.k);
  return `<div class="rkx rkx-x"><img src="${faceSrc(f.id)}" alt=""><h2>${L?rkSay("สอบครูระดับ {x}",{x:L+1}):rkSay("ส่ง{n}ไปสอบครู",{n:esc(f.name)})}</h2>${L>=5?`<p>${w}</p>`:`<div class="cu-ba"><span><small>${"ดูแลรุ่นน้องได้"}</small>${rkSay("{x} คน",{x:L+1})}</span><span><small>${"รุ่นน้องได้ไว"}</small>${rkTop2(f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</span></div><p class="meta">${rkSay("{n}ล้าเพิ่ม {x} ต่อคนทุกสัปดาห์",{n:esc(f.name),x:RK_FAT[L+1]})}</p>`}
   <div class="mfoot"><button class="btn" data-act="${k?"rkman":"closeModal"}" data-v="${k?k.id:""}">กลับ</button>${L<5?`<button class="btn primary" data-act="rkexam" data-v="${f.id}" data-k="${k?k.id:""}" ${w?"disabled":""}>${w||rkSay("ส่งสอบ {x}",{x:fmt(R.fee)})}</button>`:""}</div></div>`;};
UPG_MODAL.rkhome=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";return `<div class="rkx rkx-x">${faceImg(f)}<h2>${rkSay("ให้{n}กลับบ้านก่อนไหม",{n:esc(f.name.split(" ")[0])})}</h2><p class="meta">${"เรียกกลับมาได้ทุกเมื่อที่มีที่ว่าง ฝีมือและสถิติยังอยู่ครบ"}</p><div class="mfoot"><button class="btn" data-act="rkrel" data-v="${k.id}">${"ให้กลับบ้าน"}</button><button class="btn primary" data-act="rkman" data-v="${k.id}">${"อยู่ต่อ"}</button></div></div>`;};

if(typeof ACT!=="undefined"){const by=d=>rkList(G).find(x=>x.id===d.v),ui=()=>{try{AU.sfx("ui");}catch(e){}},re=()=>{save();render();};Object.assign(ACT,{
 rkman:d=>{UI.modal={type:"rkman",k:d.v};ui();render();},
 rkset:d=>{const k=by(d),f=G.F[d.k];if(!k||!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;k.tc=null;try{AU.sfx("level");}catch(e){}re();},
 rkstaff:d=>{const k=by(d),s=d.k;if(!k||!rkStaffs(G).includes(s)||staffAway(G,s)||k.tc!==s&&rkTLoad(G,s)>=rkSeats(s))return;k.tc=s;k.mentor=null;try{AU.sfx("level");}catch(e){}re();},
 rknone:d=>{const k=by(d);if(!k)return;k.mentor=k.tc=null;ui();re();},
 rkfoc:d=>{const k=by(d);if(!k||!RK_FOC.includes(d.k))return;k.foc=d.k;ui();re();},
 rkex:d=>{const back=UI.modal&&UI.modal.type==="rkman"?UI.modal.k:null;UI.modal={type:"rkex",f:back?d.k:d.v,k:back};ui();render();},
 rkexam:d=>{const f=G.F[d.v],kid=d.k;if(!f||rkExamOk(G,f)){toast(f&&rkExamOk(G,f)||"สอบไม่ได้");return;}UI.modal=null;rkExam(G,d.v,()=>{const k=rkList(G).find(x=>x.id===kid);if(k){k.mentor=f.id;k.tc=null;UI.modal={type:"rkman",k:k.id};}re();});},
 rkhome:d=>{UI.modal={type:"rkhome",k:d.v};ui();render();},
 rkrel:d=>{const k=by(d);if(!k)return;const n=rkName(k);rkLeave(G,k,"released");UI.modal=null;UI.rkAlOpen=1;toast(rkSay("{n}กลับบ้านแล้ว",{n}));re();},
 rkback:d=>{const n=G.F[d.v]&&G.F[d.v].name;if(!rkBack(G,d.v))return;UI.rkAlOpen=rkAl(G).length?1:0;try{AU.sfx("hire");}catch(e){}toast(rkSay("{n}กลับมาแล้ว",{n}));re();},
 rkopen:()=>{if(!rkOpen(G))return;try{AU.sfx("hire");}catch(e){}re();},
 rktake:d=>{const k=rkTake(G,d.v);if(!k)return;try{AU.sfx("hire");}catch(e){}UI.modal={type:"rkman",k:k.id};re();},
 rkhire:()=>{UI.modal=null;UI.csub="staff";ACT.tab({v:"camp"});}});}

/* ---------- a light scene now and then (Man: "once in a while a little scene") — {j} the junior, {t} her teacher; at most one in eight weeks, only on a quiet week at home ---------- */
const rkN=t=>({n:"nar",t}),rkJ=t=>({n:"j",t}),rkG=(f,t)=>({n:"g",f,t}),rkTt=t=>({n:"t",t});
const RK_SC={
 kati:[[rkN("{j}หัดพันมือเองครั้งแรก พันอยู่ยี่สิบนาที นิ้วโป้งหายเข้าไปข้างใน"),rkG("happy","เดี๋ยว ๆ นิ้วโป้งไปไหนแล้วคะนั่น!"),rkJ("พี่กะทิ… หนูพันผิดใช่ไหมคะ"),rkG("flustered","ไม่ผิดหรอก ครั้งแรกพี่ก็พันจนครูแดงต้องเอากรรไกรตัดออก"),rkN("ครูแดงเดินผ่านมาพอดี \"ตัดสองรอบ\" แล้วก็เดินต่อ")],
  [rkN("ตีห้า กะทิพา{j}วิ่งรอบซอย กลับมาพร้อมขนมครกคนละถุง"),rkJ("พี่บอกว่าแค่วิ่งผ่านตลาดเฉย ๆ นี่คะ"),rkG("happy","ก็ผ่านเฉย ๆ ไง แต่ป้าเขาเรียกชื่อพี่ก่อนนี่นา"),rkN("ทั้งสองคนตกลงกันว่าจะวิ่งเพิ่มอีกรอบ แล้วไม่มีใครพูดถึงอีกเลย")]],
 mali:[[rkN("{j}เตะกระสอบเบามาก มะลิยืนดูอยู่พักหนึ่ง แล้วเดินไปลูบกระสอบ"),rkJ("หนูกลัวมันเจ็บค่ะ"),rkG("happy","มะลิก็เคยคิดแบบนั้น~ เลยขอโทษมันก่อนทุกครั้ง แล้วค่อยเตะให้เต็มแรง"),rkJ("…ขอโทษนะคะคุณกระสอบ"),rkN("เสียงเตะครั้งต่อไปดังลั่นค่าย ครูแดงหันมาเห็นสองคนยกมือไหว้กระสอบพร้อมกัน")],
  [rkN("{j}ถักเปียเองก่อนซ้อม เปียชี้ขึ้นฟ้าทั้งสองข้าง"),rkG("happy","น่ารัก~ เหมือนกระต่ายตกใจเลย"),rkJ("หนูอยากทำให้เหมือนพี่มะลิค่ะ"),rkG("flustered","งั้นมานี่ มะลิทำให้ …แต่ตอนชกต้องไม่น่ารักนะ สัญญา"),rkN("บ่ายนั้น{j}ต่อยเป้าล่อไม่พลาดเลยสักหมัด ผมไม่หลุดสักเส้น")]],
 rin:[[rkN("รินติดตารางซ้อมของ{j}ไว้ข้างตู้เย็น มีสี่สี"),rkJ("พี่รินคะ ช่องสีชมพูคืออะไร"),rkG("happy","กินขนมสิบห้านาทีค่ะ ห้ามข้าม"),rkJ("ห้ามข้ามเลยเหรอคะ"),rkG("flustered","คนที่ข้ามช่องนี้ ซ้อมบ่ายแย่ลงสิบสองเปอร์เซ็นต์ …ฉันเก็บข้อมูลจากตัวเองค่ะ")],
  [rkN("{j}ถามคำถามรินตั้งแต่เช้าจนเย็น รวมทั้งหมดสี่สิบเจ็ดข้อ"),rkG("happy","สี่สิบหกค่ะ ข้อที่ถามว่าปลานอนหลับไหม ฉันไม่นับ"),rkJ("แล้วปลานอนหลับไหมคะ"),rkN("รินเงียบไปนานมาก"),rkG("flustered","…พรุ่งนี้ฉันจะมาตอบค่ะ")]],
 ploy:[[rkN("{j}เตะเป้าล่อให้พลอยดูครบร้อยครั้ง แล้วยืนรอคำตอบ"),rkG("happy","อีกร้อย"),rkJ("พี่พลอยยิ้ม! เมื่อกี้พี่ยิ้ม!"),rkG("flustered","ไม่ได้ยิ้ม"),rkN("ครูแดงยืนยันทีหลังว่ายิ้ม นานสองวินาทีเต็ม")],
  [rkN("ฝนตกทั้งบ่าย พลอยนั่งเย็บผ้าพันมือผืนใหม่อยู่ริมหน้าต่าง"),rkJ("ของใครคะพี่พลอย"),rkG("happy","มีตัวอักษรอยู่ที่มุมผ้า อ่านเอง"),rkN("ที่มุมผ้าปักอักษรตัวแรกของชื่อ{j}ไว้ ตัวเล็กมาก ต้องมองใกล้ ๆ"),rkJ("…หนูจะไม่ทำหายเลยค่ะ"),rkG("flustered","หายก็เย็บใหม่ได้ แต่ห้ามขาดซ้อม")]],
 fah:[[rkN("{j}ยืนเท้าเอวกลางลาน ทำเสียงใหญ่ใส่กระสอบทราย"),rkJ("เข้ามาเลย! กลัวล่ะสิ!"),rkG("surprised","ใครสอนพูดแบบนั้น!"),rkJ("พี่ฟ้าค่ะ"),rkG("flustered","…พูดได้ แต่ต้องชนะก่อน ไม่งั้นมันเขิน ฟ้าเคยแล้ว")],
  [rkN("ฟ้าบอกว่าจะพา{j}ไปซ้อมพิเศษ สองคนหายไปทั้งเย็น กลับมามือเปื้อนน้ำมันดำปี๋"),rkG("happy","ฝึกแรงบิดข้อมือไง! ขันน็อตไปสี่สิบตัว!"),rkJ("หนูซ่อมมอเตอร์ไซค์ของยายพี่ฟ้าติดแล้วค่ะ!"),rkN("วันต่อมาหมัดของ{j}หนักขึ้นจริง ๆ ไม่มีใครกล้าถามว่าเพราะอะไร")]],
 baibua:[[rkN("ใบบัวนวดขาให้{j}หลังซ้อม กลิ่นลูกประคบลอยไปทั้งค่าย"),rkG("happy","เจ็บตรงนี้ก่อเจ้า"),rkJ("เจ็บค่ะ… ตรงนี้ก็เจ็บ ตรงนั้นก็เจ็บ"),rkG("happy","เจ็บทุกที่แปลว่าซ้อมถูกแล้วเจ้า"),rkN("ครูแดงมาต่อแถว ถือเก้าอี้มาเองด้วย")]],
 tabtim:[[rkN("ทับทิมสอน{j}ให้ร้องดัง ๆ ตอนออกหมัด"),rkJ("ฮ้า!"),rkG("happy","ดังกว่านี้! แม่ค้าส้มตำหน้าซอยยังบ่หันมาเลย!"),rkJ("ฮ้าาา!"),rkN("แม่ค้าส้มตำหันมา แล้วตะโกนถามว่าเอาพริกกี่เม็ด")]],
 chaba:[[rkN("ชบานั่งดู{j}ซ้อมเงียบ ๆ ทั้งเช้า ไม่พูดสักคำ"),rkJ("พี่ชบา… หนูทำผิดตรงไหนไหมคะ"),rkG("happy","…ไม่"),rkN("ชบาวางลูกอมไว้บนนวมของ{j} แล้วเดินออกไป"),rkJ("หนูเก็บไว้ไม่กินได้ไหมคะ"),rkG("flustered","…กิน เดี๋ยวละลาย")]],
 alicia:[[rkN("อลิเซียตั้งไฟวงแหวนไว้ข้างกระสอบ แล้วให้{j}ชกหน้ากล้อง"),rkJ("หนูไม่รู้จะมองตรงไหนค่ะ"),rkG("happy","มองคู่ชกค่ะ กล้องต้องตามเรา ไม่ใช่เราตามกล้อง"),rkJ("คลิปนี้จะลงไหมคะ"),rkG("happy","ไม่ลงค่ะ เก็บไว้ดูวันที่เธอได้แชมป์ จะได้หัวเราะด้วยกัน")]],
 pailin:[[rkN("ไพลินให้{j}ชกกับเงาตัวเองหน้ากระจก แล้วถามว่าใครชนะ"),rkJ("เสมอค่ะ"),rkG("happy","ดี พรุ่งนี้เอาใหม่ จนกว่าเงาจะตามไม่ทัน"),rkN("ตั้งแต่วันนั้น{j}มาซ้อมก่อนไก่ขันทุกเช้า กระจกบานนั้นไม่เคยได้พัก")]],
 prod_B:[[rkN("ใบหยกถ่ายรูป{j}ตอนเผลอ เป็นรูปที่กำลังหัวเราะจนนวมหลุด"),rkJ("ลบเถอะค่ะพี่! หน้าหนูบวม!"),rkG("happy","ไม่ลบ… วันไหนท้อ ฉันจะเอารูปนี้ให้ดู"),rkN("รูปใบนั้นติดอยู่ในตู้ล็อกเกอร์ของ{j}ตั้งแต่วันรุ่งขึ้น")]],
 staff:[[rkN("{t}ให้{j}กำไข่ต้มไว้สองมือตอนเดินเท้า บอกว่าห้ามแตก"),rkJ("ไม่แตกเลยค่ะ!"),rkTt("ดี งั้นกินได้ นั่นอาหารเช้า"),rkN("วันรุ่งขึ้น{j}ขอซ้อมท่านี้อีก คราวนี้ขอเป็นไข่สามฟอง")],
  [rkN("{t}ขอดูสมุดจดของ{j} ในนั้นมีแต่รูปวาดครูตัวกลม ๆ"),rkJ("หนูจดตอนครูสอนค่ะ! …แค่จดเป็นรูป"),rkTt("การ์ดถูกทุกรูปเลยนี่"),rkN("{t}ขอไปหนึ่งใบ แปะไว้ข้างกระสอบมาจนถึงวันนี้")]],
 coach:[[rkN("{j}ยืนอยู่บนเวทีว่าง ๆ ตอนค่ำ คิดว่าไม่มีใครเห็น"),rkTt("ลงมากินข้าวก่อน เวทีมันไม่หนีไปไหน"),rkJ("หนูแค่อยากรู้ว่ายืนตรงนี้แล้วรู้สึกยังไงค่ะ …ขาสั่นเลย"),rkTt("ดี คนที่ขาไม่สั่นเลย ครูไม่ให้ขึ้น")],
  [rkN("ครูแดงให้{j}กวาดลานทุกเช้า กวาดไปสามวันถึงได้ถามว่าทำไม"),rkTt("ดูเท้าตัวเองสิ"),rkN("{j}ก้มมอง เท้าก้าวสลับเป็นจังหวะเดียวกับย่างสามขุมพอดี"),rkJ("ครูขา! หนูทำได้แล้ว!"),rkTt("ทำได้แล้วก็กวาดต่อ ฝั่งโน้นยังไม่สะอาด")]]};
const RK_BG={ploy1:"camp_rain",coach0:"gym_night",rin0:"camp",mali1:"camp"};
const RK_WIN1={kati:["happy","จริงสิ! พี่ตะโกนจนเสียงแหบไปหมดแล้วเนี่ย"],mali:["happy","มะลิร้องไห้ก่อนเธออีก~ ดูสิ ทิชชู่หมดกล่องแล้ว"],rin:["happy","จริงค่ะ ฉันดูใบคะแนนมาแล้วสองรอบ …สามรอบ"],ploy:["happy","จริง ยืดอกไว้"],fah:["happy","จริงดิ! ทุกคนดูไว้นะ นั่นลูกศิษย์ฟ้า ลูกศิษย์ฟ้า!"],baibua:["happy","แต๊ ๆ เจ้า พี่ดีใจ๋จนน้ำตาไหลเลยเจ้า"],tabtim:["happy","แม่นแล้ว! คืนนี้ทับทิมเลี้ยงไก่ย่าง!"],chaba:["happy","…จริง เก่ง"],alicia:["happy","จริงค่ะ เงยหน้าไว้นะ ทั้งสนามกำลังมองเธอ"],pailin:["happy","จริงสิ จำความรู้สึกนี้ไว้ แล้วไปเอามาอีก"],prod_B:["happy","จริง… ฉันถ่ายไว้ทันพอดี"],staff:"จริง พรุ่งนี้ให้หยุดครึ่งวัน …ครึ่งวันนะ",coach:"จริง ไปไหว้คู่ชกก่อน แล้วค่อยกลับมากระโดด"};
const rkFill=(L,k,T)=>{const j=rkName(k).split(" ")[0],x=t=>t.replace(/\{j\}/g,j).replace(/\{t\}/g,T.name);
  return L.map(s=>s.choice?{...s,choice:s.choice.map(c=>({...c,then:rkFill(c.then||[],k,T)}))}:s.n==="j"?{n:"npc",who:rkName(k),t:x(s.t)}:s.n==="g"?{n:T.id,f:s.f,l:CANON_IDS.includes(T.id)?"train":"casual",t:x(s.t)}:s.n==="t"?(T.kind==="d"?{n:"coach",t:x(s.t)}:{n:"npc",who:T.name,t:x(s.t)}):{...s,t:x(s.t)});};
const rkKey=T=>T.kind==="f"?(RK_SC[T.id]?T.id:null):T.kind==="s"?"staff":"coach";
function rkScDue(G){if(!G||G.casual||!rkOn(G)||(G.region&&G.region.trip)||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;const S=rkS(G),now=gameWeek(G),L=rkList(G);if(!L.length)return null;
  const C=S.sc||(S.sc={at:now-4,seen:{}}),ok=k=>{const T=rkT(G,k);return rkKey(T)&&!(T.kind==="f"&&isAway(G,T.id))?T:null;};S.q=(S.q||[]).filter(q=>L.some(k=>k.id===q.id));
  if(now-C.at>=2)for(const q of S.q){const k=L.find(x=>x.id===q.id),T=ok(k);if(!T)continue;return {q,k,steps:rkFill(q.t==="win1"?[rkN("{j}วิ่งลงจากเวทีมาทั้งที่ยังไม่ได้ถอดนวม นี่คือชัยชนะครั้งแรกในชีวิตของเธอ"),rkJ("หนูชนะแล้ว! หนูชนะจริง ๆ ใช่ไหมคะ!"),T.kind==="f"?rkG(...RK_WIN1[T.id]):rkTt(RK_WIN1[rkKey(T)])]
      :[rkN("{j}แพ้มาสามไฟต์ติด วันนี้พันมือช้ากว่าทุกวัน"),rkJ("ผู้จัดการคะ… หนูควรเลิกไหมคะ"),{choice:[
        {t:"\"ไปกินข้าวซอยกันก่อน\"",fx:G=>{G.cash-=300;k.loy=Math.min(100,k.loy+15);},then:[rkN("ป้าแดงตักไก่ให้เพิ่มสองชิ้นโดยไม่ถามอะไรเลย {j}กินหมดชาม แล้วขอกลับไปซ้อมต่อ")]},
        {t:"\"แพ้แล้วยังมาซ้อม แปลว่ายังไม่อยากเลิก\"",fx:G=>{k.loy=Math.min(100,k.loy+12);},then:[rkJ("…จริงด้วยค่ะ หนูไม่ทันสังเกตเลย"),rkN("เย็นนั้น{j}เป็นคนสุดท้ายที่ออกจากลานซ้อม")]}]}],k,T)};}
  if(now-C.at<8)return null;
  for(const k of L.slice().sort((a,b)=>(a.scn||0)-(b.scn||0))){const T=ok(k);if(!T)continue;const key=rkKey(T),i=RK_SC[key].findIndex((_,n)=>!C.seen[key+n]);if(i<0)continue;return {id:key+i,k,steps:rkFill(RK_SC[key][i],k,T)};}
  return null;}
function rkScPlay(G,s,done){const S=rkS(G);S.sc.at=gameWeek(G);if(s.q)S.q=S.q.filter(x=>x!==s.q);else{S.sc.seen[s.id]=1;s.k.scn=gameWeek(G);s.k.loy=Math.min(100,s.k.loy+6);}save();playScene(s.steps,()=>{save();done();},{bg:RK_BG[s.id]||"camp_day",look:"train"});}
if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};
  const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;let s=null;try{s=rkScDue(G);}catch(e){console.error(e);}if(!s){done();return;}rkScPlay(G,s,done);};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
