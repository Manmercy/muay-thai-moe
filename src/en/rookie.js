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
 {id:"rk_jab",name:"Rapid Jab",k:"atk",w:"punch"},{id:"rk_cross",name:"Heavy Cross",k:"atk",w:"punch"},
 {id:"rk_mid",name:"Body Kick",k:"atk",w:"kick"},{id:"rk_low",name:"Leg-Chopping Kick",k:"atk",w:"kick"},
 {id:"rk_knee",name:"Curved knee",k:"atk",w:"knee"},{id:"rk_elb",name:"Spinning elbow",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"Tight Guard",k:"def"},{id:"rk_slip",name:"Lean Away",k:"def"},{id:"rk_wind",name:"Iron Lungs",k:"rec"}];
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
const RK_STY={punch:"Punch style",kick:"Kick style",knee:"Knee style",elbow:"Elbow line"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province.
   v1.91.617 (Man, 31 Dec: "check that they are up to the same standard as the other fighters"): age, birthday, rating and style record are filled in at once, like everyone on the circuit */
function rkMake(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"Rookie",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="Sirichai · Rookie";f.met=true;f.fatigue=0;f.morale=70;f.home=nm.home;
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
  if(k.tc&&hasStaff(G,k.tc)&&rkPre(k.tc)&&!staffAway(G,k.tc))return rkStaffT(G,k.tc);return {...RK_DG,name:"Kru Daeng"};}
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
      G.log=G.log||[];G.log.push(rkSay("Rookie {n} learned a new move from {t}: {s}",{n:f.name,t:T.name,s:sk.name}));}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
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
const RK_HI=["I can get up at four every day!","Just let me train. I can sleep anywhere.","Mum sent me. …Okay, I begged her to.","I've watched every fight this camp ever had!","At home I only had a buffalo to spar with.","I want to be as good as the girls here!"];
/* ---------- those who left (Man: "or let me call her back") ---------- */
function rkAl(G){const S=rkS(G);if(!S.al){S.al=[];const own=new Set(S.list.map(k=>k.id)),gone=S.gone||[];
    for(const f of Object.values(G.F||{}))if(f&&!own.has(f.id)&&f.camp==="npc"&&(/^rk\d+_/.test(f.id)||gone.some(g=>g.n===f.name&&/^br_/.test(f.id)))){const g=gone.find(x=>x.n===f.name);S.al.push({id:f.id,w:g?g.w:gameWeek(G),why:g?g.why:"released"});}}
  S.al=S.al.filter(x=>G.F[x.id]&&G.F[x.id].camp==="npc");return S.al;}
const rkBackFee=(G,x)=>{const f=G.F[x.id];return x.why==="sold"||x.why==="left"?Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)*1.2/1000)*1000:0;};
function rkBack(G,id){const S=rkS(G),x=rkAl(G).find(q=>q.id===id);if(!x||rkFull(G))return false;const c=rkBackFee(G,x),f=G.F[id];if(G.cash<c)return false;G.cash-=c;S.al=S.al.filter(q=>q!==x);f.camp="rookie";f.fixLv=1;f.gymName="Sirichai · Rookie";
  S.list.push({id,f:0,k:0,p:0,home:f.home||String(f.sprite||"").replace(/^rgp_/,""),mentor:null,tc:null,foc:"balanced",loy:55,wage:x.wage||RK_WAGE,joined:gameWeek(G),from:"back",last:gameWeek(G)});rkFix(G);return true;}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"points",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(typeof rateBout==="function")rateBout(G,f,opp,won?"W":"L","local");f.lastFightAbs=now;if(!tmp){opp.lastFightAbs=now;opp.rec=opp.rec||{w:0,l:0,d:0};opp.rec[won?"l":"w"]++;}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  {const S=rkS(G),q=S.q=(S.q||[]).filter(x=>x.id!==k.id);if(won&&!f.rec.w)q.push({t:"win1",id:k.id});else if(!won&&f.form.slice(-3).join("")==="LLL"&&!k.sl){k.sl=1;q.push({t:"slump",id:k.id});}}
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`Rookie ${f.name} wins · ${opp.name} · camp +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`Rookie ${f.name} lost ${opp.name}`);}}
const RK_OPP_CAMP=["S. Phetdee","Luk Mae Ping","Doi Kham Gym","Ch. Chaiwat","P. Phongthai","W. Wat Nuea","Kiatsiam","Saengthong Gym","T. Prasert","Kru Nong Gym"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);rkAl(G);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;f.fixLv=0;S.al.unshift({id:f.id,w:gameWeek(G),why,wage:k.wage});if(S.al.length>12)S.al.length=12;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`Rookie ${rkName(k)} turns down an offer from camp ${camp} · ${k.mentor&&G.F[k.mentor]?`wants to stay with ${G.F[k.mentor].name}`:"wants to stay at this camp"}`);k.loy=Math.min(100,k.loy+5);return;}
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
 POP_DYN.rk_intro=(G,q)=>{if(rkFull(G))return null;const nm=rgNm({f:q.f||0,k:q.kk||0,p:q.p||0},"chiangrai");return {ic:"🌱",t:"New! Rookies",d:rkSay("{n} has been waiting at the gate since morning, hoping to be the first rookie · rookies train and fight on their own, you just pick the coach",{n:nm}),
   ch:[["Accept",G=>{const k=rkNew(G,q.sk||2.5,"walk",{f:q.f||0,k:q.kk||0,p:q.p||0,home:"chiangrai"});return rkSay("{n} has joined · pick her coach in Camp ▸ People ▸ Rookies",{n:rkName(k)});}],["Later",()=>"You can put up a notice any time in Camp ▸ People ▸ Rookies"]]};};
 POP_DYN.rk_ap=G=>{const A=rkS(G).ap;if(!A||!A.c||!A.c.length)return null;return {faces:A.c.map(x=>x.f),ic:"🌱",t:"Three kids have come to join",d:"Choose in Camp ▸ People ▸ Rookies",ch:[["Take a look",()=>{setTimeout(()=>{if(G.pops)G.pops.shift();UI.modal=null;UI.csub="rookie";ACT.tab({v:"camp"});},0);return " ";}],["Later",()=>"They'll wait 4 weeks"]]};};
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`Camp ${q.camp} wants to buy ${rkName(k)}`,d:`Camp ${q.camp} offers a fee of ${fmt(q.fee)} for her · ${rkName(k)} is torn ${rkSay(" · her coach is {n}",{n:rkT(G,k).name})}`,
   ch:[[`Let her go (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)} moved to Camp ${q.camp} · camp +${fmt(q.fee)}`;}],
    ["Raise her wage ฿1,000/week",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)} agrees to stay · new wage ${fmt(k.wage)}/wk`;}],
    [m?`Send ${m.name} talk to her`:"Talk to her yourself",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name} sits down with ${rkName(k)} for half an hour — she decides to stay`:`${rkName(k)} decides to stay`;}
      rkLeave(G,k,"left");return `${rkName(k)} chooses camp ${q.camp} without a transfer fee`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n} quits`,d:`${q.n} packed her bag and left before dawn, leaving a note: "I didn't get any better here."${q.coach?` · ${q.coach} is quiet all day`:""}`,res:"You can call her back in Rookies ▸ Former rookies"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"A kid asks to be a rookie",d:`${nm} is seventeen and has waited outside the gate since morning, asking to train at Sirichai · wage ${fmt(RK_WAGE)}/wk`,
   ch:[["Accept",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return rkSay("{n} has joined · pick her coach in Camp ▸ People ▸ Rookies",{n:rkName(k)});}],["No.",()=>"The kid gives a wai and walks away."]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm} asks to train at the main camp`,d:`A new provincial champion from the branch in ${RG[q.r].name} wants to train with the older girls at Sirichai ${rkList(G).length>=rkCap(G)?" · but the main camp's dorm is full":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"Dorm full, keep her at the branch":"Bring her to the main camp",G=>{if(rkList(G).length>=rkCap(G))return `${nm} stays at the branch`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="Sirichai · Rookie";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,tc:null,foc:"balanced",loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return rkSay("{n} has moved to the main camp · pick her coach in Camp ▸ People ▸ Rookies",{n:nm});}],
    ["Keep her at the branch",()=>`${nm} stays at the branch, the pride of the branch.`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "Highest licence already";const R=RK_LIC[L];if(f.lvl<R.lv)return `Needs Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "Needs a title";if(G.cash<R.fee)return "Not enough money";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`Muay Thai coaching licence exam, level ${L} · three examiners sit behind a long table`},{n:"coach",t:L===1?`${f.name} — teaching isn't like fighting. You have to see what each kid is afraid of.`:`Level ${L} now… even Kru Daeng never got this far.`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name} passes · coaching licence level ${L} · can coach ${L} fighters in camp`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["Didn't think I'd be anyone's teacher this soon… guess I'm 'Phi' now.","Two… I have to remember who likes praise and who needs a scolding.","Three now. The rookies have started calling me Kru instead of Phi.","Four… sometimes when I teach, I see myself as a kid.","Top level now. One day these rookies will beat us."];

/* ---------- the page: Camp ▸ People ▸ Juniors (v1.91.617, Man: "manage them all: how many, what they train, with whom") ---------- */
const rkSay=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]);
const rkFace=T=>T.kind==="s"?`<canvas width="84" height="84" data-staff="${T.id}" aria-hidden="true"></canvas>`:`<img src="${faceSrc(T.kind==="d"?"coach":T.id)}" alt="">`;
const rkBon=T=>T.bon.map(a=>ATTR_LABEL[a]).join(" · "),rkPips=T=>typeof cuPips==="function"?cuPips(T.pip,5):"";
const rkFreeT=G=>rkStaffs(G).some(k=>rkTLoad(G,k)<rkSeats(k))||roster(G).some(f=>rkLic(f)>rkLoad(G,f.id));
const rkDot=G=>!!(rkS(G).ap&&rkS(G).ap.c)||rkList(G).some(k=>!k.mentor&&!k.tc)&&rkFreeT(G);
const rkMood=k=>`<span class="rkx-lv" aria-label="${rkSay("Wants to stay {x}%",{x:Math.round(k.loy)})}">${[20,45,70].map(v=>`<i class="${k.loy>=v?"on":""}"></i>`).join("")}</span>`;
const rkForm=f=>(f.form||[]).slice(-5).map(x=>`<i class="${x==="W"?"w":"l"}"></i>`).join("");
function rkCard(k){const f=rkF(G,k);if(!f)return "";const T=rkT(G,k),mt=rkMatch(k,T),lll=(f.form||[]).slice(-3).join("")==="LLL";
  return `<div class="rkx-c"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("View {n}'s profile",{n:esc(f.name)})}">${faceImg(f)}</button>
   <div class="rkx-i"><b>${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · ${FSTYLE[fightStyle(f)]||""}${f.injury>0?` · <em class="neg">${"Injured"}</em>`:""}</span><span class="rkx-r"><span class="num">${f.rec.w}-${f.rec.l}</span><span class="rkx-fm">${rkForm(f)}</span>${lll?`<em class="neg">${"3 losses in a row"}</em>`:""}${rkMood(k)}</span></div>
   <button class="rkx-t" data-act="rkman" data-v="${k.id}">${rkFace(T)}<span><small>${"Coach"}</small><b>${esc(T.name)}</b>${rkPips(T)}</span></button>
   <button class="rkx-t${mt?" mt":""}" data-act="rkman" data-v="${k.id}"><span><small>${"Train"}</small><b>${PRESETS[k.foc||"balanced"].name}</b>${mt?`<em>${"Suits her coach"}</em>`:""}</span></button></div>`;}
function rkHTML(){if(!rkOn(G))return "";const S=rkS(G),L=rkList(G),cap=rkCap(G),A=S.ap,why=rkOpenOk(G),al=rkAl(G);
  const cand=x=>`<div class="rkx-a"><div class="rkx-ap">${faceImg(x.f)}<em>${FSTYLE[fightStyle(x.f)]||""}</em></div><b>${esc(x.f.name.split(" ")[0])}</b><small>${rkTop2(x.f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</small><small>${"Promise"} ${typeof cuPips==="function"?cuPips(Math.max(1,Math.min(5,Math.round((x.f.potBase-8)/2))),5):""}</small><p>${RK_HI[x.h||0]}</p><button class="btn sm gold" data-act="rktake" data-v="${x.k.id}">${"Take in"}</button></div>`;
  const slot=L.length<cap?`<button class="rkx-s" data-act="rkopen" ${why?"disabled":""}><i>+</i><b>${why==="wait"?(A&&A.c?"Pick who you like above":"The notice is up. They'll come next week"):why==="soon"?rkSay("You can put up a notice again in {x} weeks",{x:6-(gameWeek(G)-S.apAt)}):"Put up a notice for rookies"}</b><small>${"Free beds"} ${cap-L.length}</small></button>`:`<button class="rkx-s" data-act="gofac"><i>+</i><b>${"Full. Upgrade the dorm for more beds"}</b></button>`;
  const lic=f=>{const Lv=rkLic(f),w=rkExamOk(G,f);return `<button class="rkx-l${Lv?" on":""}" data-act="rkex" data-v="${f.id}"><img src="${faceSrc(f.id)}" alt=""><b>${esc(f.name)}</b><small>${Lv?rkSay("Lv. {x} · {a}/{x}",{x:Lv,a:rkLoad(G,f.id)}):w||"Can sit it"}</small></button>`;};
  return `<section class="px card cpane on rkpage rkx"><h3>${"Rookie"} <span class="num">${L.length}/${cap}</span></h3>
   ${A&&A.c&&A.c.length?`<div class="rkx-as" style="--n:${A.c.length}">${A.c.map(cand).join("")}</div>`:""}
   ${L.map(rkCard).join("")}${slot}
   ${al.length?`<details class="cu-more"${UI.rkAlOpen?" open":""}><summary>${rkSay("Former rookies: {x}",{x:al.length})}</summary>${al.map(x=>{const f=G.F[x.id],c=rkBackFee(G,x);return `<div class="rkx-o"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("View {n}'s profile",{n:esc(f.name)})}">${faceImg(f)}</button><span><b>${esc(f.name)}</b><small>${x.why==="sold"||x.why==="left"?"At another camp":"Go home"} · ${f.rec.w}-${f.rec.l}</small></span><button class="btn sm" data-act="rkback" data-v="${x.id}" ${rkFull(G)||G.cash<c?"disabled":""}>${rkFull(G)?"Full":c?rkSay("Buy back {x}",{x:fmt(c)}):"Call back"}</button></div>`;}).join("")}</details>`:""}
   <details class="cu-more"${UI.rkLicOpen?" open":""}><summary>${"Our fighters' coaching licences"}</summary><div class="rkx-ls">${roster(G).map(lic).join("")}</div></details></section>`;}

/* one window for one junior: who teaches her, what she trains */
UPG_MODAL.rkman=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";const T=rkT(G,k),foc=k.foc||"balanced";
  const tile=(X,on,act,v,tag,off)=>`<button class="rkx-p${on?" on":""}${off?" off":""}" data-act="${act}" data-v="${k.id}" data-k="${v}" aria-pressed="${on}">${rkFace(X)}<b>${esc(X.name)}</b>${off?"":rkPips(X)}<small>${off||rkBon(X)}</small>${tag?`<em>${tag}</em>`:""}</button>`;
  const st=rkStaffs(G).map(s=>{const n=rkTLoad(G,s),mine=k.tc===s&&!k.mentor,aw=staffAway(G,s);return tile(rkStaffT(G,s),mine,mine?"rknone":"rkstaff",s,`${n}/${rkSeats(s)}`,aw?"Away on a course":!mine&&n>=rkSeats(s)?"Busy":"");}).join("");
  const gl=roster(G).slice().sort((a,b)=>rkLic(b)-rkLic(a)).map(g=>{const L=rkLic(g),n=rkLoad(G,g.id),mine=k.mentor===g.id;return L&&(mine||n<L)?tile(rkGirlT(g,L),mine,mine?"rknone":"rkset",g.id,`${n}/${L}`):tile(rkGirlT(g,L||1),false,"rkex",g.id,L?`${n}/${L}`:"Exam");}).join("");
  return `<div class="rkx rkx-m"><div class="rkx-mh">${faceImg(f)}<h2>${esc(f.name)}</h2></div>
   <h4>${"Camp coaches"}</h4><div class="rkx-ps">${tile({...RK_DG,name:"Kru Daeng"},T.kind==="d","rknone","coach")}${st||`<button class="rkx-p em" data-act="rkhire"><i>+</i><b>${"Hire a coach"}</b></button>`}</div>
   <h4>${"Our fighters"} <small>${"teach better"}</small></h4><div class="rkx-ps">${gl}</div>
   <h4>${"What she trains"}</h4><div class="rkx-fo">${RK_FOC.map(p=>`<button data-act="rkfoc" data-v="${k.id}" data-k="${p}" aria-pressed="${foc===p}">${PRESETS[p].name}${rkMatch({foc:p},T)?`<i aria-label="${"Suits her coach"}"></i>`:""}</button>`).join("")}</div>
   <div class="mfoot"><button class="btn ghost" data-act="rkhome" data-v="${k.id}">${"Send home"}</button><button class="btn primary" data-act="closeModal">${"Done"}</button></div></div>`;};
UPG_MODAL.rkex=m=>{const f=G.F[m.f];if(!f)return "";const L=rkLic(f),R=RK_LIC[L],w=rkExamOk(G,f),k=m.k&&rkList(G).find(x=>x.id===m.k);
  return `<div class="rkx rkx-x"><img src="${faceSrc(f.id)}" alt=""><h2>${L?rkSay("Coaching exam, level {x}",{x:L+1}):rkSay("Send {n} to the coaching exam",{n:esc(f.name)})}</h2>${L>=5?`<p>${w}</p>`:`<div class="cu-ba"><span><small>${"Can coach"}</small>${rkSay("{x}",{x:L+1})}</span><span><small>${"Rookie learns fast"}</small>${rkTop2(f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</span></div><p class="meta">${rkSay("{n} gains {x} fatigue per rookie each week",{n:esc(f.name),x:RK_FAT[L+1]})}</p>`}
   <div class="mfoot"><button class="btn" data-act="${k?"rkman":"closeModal"}" data-v="${k?k.id:""}">Back</button>${L<5?`<button class="btn primary" data-act="rkexam" data-v="${f.id}" data-k="${k?k.id:""}" ${w?"disabled":""}>${w||rkSay("Exam {x}",{x:fmt(R.fee)})}</button>`:""}</div></div>`;};
UPG_MODAL.rkhome=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";return `<div class="rkx rkx-x">${faceImg(f)}<h2>${rkSay("Send {n} home for now?",{n:esc(f.name.split(" ")[0])})}</h2><p class="meta">${"Call her back any time there's a free bed. Her skills and record stay."}</p><div class="mfoot"><button class="btn" data-act="rkrel" data-v="${k.id}">${"Send home"}</button><button class="btn primary" data-act="rkman" data-v="${k.id}">${"Stay"}</button></div></div>`;};

if(typeof ACT!=="undefined"){const by=d=>rkList(G).find(x=>x.id===d.v),ui=()=>{try{AU.sfx("ui");}catch(e){}},re=()=>{save();render();};Object.assign(ACT,{
 rkman:d=>{UI.modal={type:"rkman",k:d.v};ui();render();},
 rkset:d=>{const k=by(d),f=G.F[d.k];if(!k||!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;k.tc=null;try{AU.sfx("level");}catch(e){}re();},
 rkstaff:d=>{const k=by(d),s=d.k;if(!k||!rkStaffs(G).includes(s)||staffAway(G,s)||k.tc!==s&&rkTLoad(G,s)>=rkSeats(s))return;k.tc=s;k.mentor=null;try{AU.sfx("level");}catch(e){}re();},
 rknone:d=>{const k=by(d);if(!k)return;k.mentor=k.tc=null;ui();re();},
 rkfoc:d=>{const k=by(d);if(!k||!RK_FOC.includes(d.k))return;k.foc=d.k;ui();re();},
 rkex:d=>{const back=UI.modal&&UI.modal.type==="rkman"?UI.modal.k:null;UI.modal={type:"rkex",f:back?d.k:d.v,k:back};ui();render();},
 rkexam:d=>{const f=G.F[d.v],kid=d.k;if(!f||rkExamOk(G,f)){toast(f&&rkExamOk(G,f)||"Can't sit the exam");return;}UI.modal=null;rkExam(G,d.v,()=>{const k=rkList(G).find(x=>x.id===kid);if(k){k.mentor=f.id;k.tc=null;UI.modal={type:"rkman",k:k.id};}re();});},
 rkhome:d=>{UI.modal={type:"rkhome",k:d.v};ui();render();},
 rkrel:d=>{const k=by(d);if(!k)return;const n=rkName(k);rkLeave(G,k,"released");UI.modal=null;UI.rkAlOpen=1;toast(rkSay("{n} has gone home",{n}));re();},
 rkback:d=>{const n=G.F[d.v]&&G.F[d.v].name;if(!rkBack(G,d.v))return;UI.rkAlOpen=rkAl(G).length?1:0;try{AU.sfx("hire");}catch(e){}toast(rkSay("{n} is back",{n}));re();},
 rkopen:()=>{if(!rkOpen(G))return;try{AU.sfx("hire");}catch(e){}re();},
 rktake:d=>{const k=rkTake(G,d.v);if(!k)return;try{AU.sfx("hire");}catch(e){}UI.modal={type:"rkman",k:k.id};re();},
 rkhire:()=>{UI.modal=null;UI.csub="staff";ACT.tab({v:"camp"});}});}

/* ---------- a light scene now and then (Man: "once in a while a little scene") — {j} the junior, {t} her teacher; at most one in eight weeks, only on a quiet week at home ---------- */
const rkN=t=>({n:"nar",t}),rkJ=t=>({n:"j",t}),rkG=(f,t)=>({n:"g",f,t}),rkTt=t=>({n:"t",t});
const RK_SC={
 kati:[[rkN("{j} wraps her own hands for the first time. Twenty minutes later her thumb has disappeared inside."),rkG("happy","Wait, wait, where did your thumb go?!"),rkJ("Kati… I did it wrong, didn't I?"),rkG("flustered","No, no. My first time, Kru Daeng had to cut it off with scissors."),rkN("Kru Daeng happens to walk by. \"I cut it off twice,\" he says, and keeps walking.")],
  [rkN("Five a.m. Kati takes {j} running round the lanes. They come back with a bag of khanom krok each."),rkJ("You said we'd just run past the market."),rkG("happy","We were just passing! But the auntie called my name first!"),rkN("The two of them agree to run one more lap, and nobody ever mentions it again.")]],
 mali:[[rkN("{j} kicks the bag ever so softly. Mali watches a while, then goes over and pats the bag."),rkJ("I'm scared it'll hurt."),rkG("happy","Mali used to think that too~ So she says sorry first, then kicks as hard as she can."),rkJ("…I'm sorry, Mr. Bag."),rkN("The next kick rings through the camp. Kru Daeng turns to see the two of them giving the bag a wai together.")],
  [rkN("{j} braids her own hair before training. Both braids point straight at the sky."),rkG("happy","So cute~ Like a startled rabbit."),rkJ("I wanted it to look like yours, Mali."),rkG("flustered","Come here then, Mali will do it. …But no being cute when you fight, promise?"),rkN("That afternoon {j} doesn't miss a single pad. Not one hair comes loose.")]],
 rin:[[rkN("Rin has taped {j}'s training schedule to the fridge. In four colours."),rkJ("Rin, what's the pink box for?"),rkG("happy","Fifteen minutes of snacks. No skipping."),rkJ("I can't skip it at all?"),rkG("flustered","People who skip it train twelve percent worse in the afternoon. …The data is from me.")],
  [rkN("{j} asks Rin questions from morning to evening. Forty-seven in all."),rkG("happy","Forty-six. I'm not counting the one about whether fish sleep."),rkJ("So do fish sleep?"),rkN("Rin is quiet for a very long time."),rkG("flustered","…I'll answer that tomorrow.")]],
 ploy:[[rkN("{j} kicks the pads a hundred times for Ploy, then stands waiting for the verdict."),rkG("happy","Another hundred."),rkJ("You smiled! Just now, you smiled!"),rkG("flustered","I did not."),rkN("Kru Daeng later confirms it: she smiled, for two full seconds.")],
  [rkN("It rains all afternoon. Ploy sits by the window, sewing a new pair of hand wraps."),rkJ("Whose are those, Ploy?"),rkG("happy","There's a letter in the corner. Read it yourself."),rkN("In the corner is the first letter of {j}'s name, stitched so small you have to look closely."),rkJ("…I'll never lose them."),rkG("flustered","I can sew another. Just don't miss training.")]],
 fah:[[rkN("{j} stands in the yard, hands on hips, talking big to the heavy bag."),rkJ("Come on then! Scared, huh?!"),rkG("surprised","Who taught you to talk like that?!"),rkJ("You did, Fah."),rkG("flustered","…You can say it, but win first. Otherwise it's embarrassing. Fah knows.")],
  [rkN("Fah says she's taking {j} for special training. They vanish all evening and come back with hands black with oil."),rkG("happy","It's wrist strength training! We tightened forty bolts!"),rkJ("I got Fah's grandma's motorbike running!"),rkN("The next day {j}'s punches really are heavier. Nobody dares ask why.")]],
 baibua:[[rkN("Baibua massages {j}'s legs after training. The smell of the herbal compress drifts through the camp."),rkG("happy","Does it hurt here, dear?"),rkJ("It does… and here… and there too."),rkG("happy","If it hurts everywhere, you trained right, dear."),rkN("Kru Daeng gets in line. He's brought his own chair.")]],
 tabtim:[[rkN("Tabtim teaches {j} to shout when she punches."),rkJ("Hah!"),rkG("happy","Louder! The som tam lady down the lane didn't even look up!"),rkJ("HAAAH!"),rkN("The som tam lady turns around and shouts back: how many chillies?")]],
 chaba:[[rkN("Chaba sits and watches {j} train all morning without a word."),rkJ("Chaba… am I doing something wrong?"),rkG("happy","…No."),rkN("Chaba sets a candy on {j}'s glove and walks away."),rkJ("Can I keep it instead of eating it?"),rkG("flustered","…Eat it. It'll melt.")]],
 alicia:[[rkN("Alicia sets up a ring light by the bag and has {j} punch on camera."),rkJ("I don't know where to look."),rkG("happy","At your opponent. The camera follows us, not the other way round."),rkJ("Are you going to post this clip?"),rkG("happy","No. We'll keep it for the day you win a title, and laugh at it together.")]],
 pailin:[[rkN("Pailin has {j} fight her own shadow in the mirror, then asks who won."),rkJ("It's a draw."),rkG("happy","Good. Again tomorrow, until your shadow can't keep up."),rkN("From that day {j} trains before the roosters every morning. That mirror never gets a rest.")]],
 prod_B:[[rkN("Baiyok snaps {j} off guard, laughing so hard her glove falls off."),rkJ("Please delete it! My face is all puffy!"),rkG("happy","No… I'll show you this one on a day you feel like giving up."),rkN("From the next day on, that photo is up inside {j}'s locker.")]],
 staff:[[rkN("{t} has {j} do footwork holding a boiled egg in each hand. They mustn't crack."),rkJ("Not a crack!"),rkTt("Good. Now eat them. That's breakfast."),rkN("The next day {j} asks for the same drill again. This time with three eggs.")],
  [rkN("{t} asks to see {j}'s notebook. It's nothing but drawings of a very round coach."),rkJ("I take notes in every lesson! …Just in pictures."),rkTt("The guard's right in every one of them."),rkN("{t} asks for one page. It's still taped up by the heavy bag today.")]],
 coach:[[rkN("{j} stands in the empty ring at dusk, thinking nobody can see her."),rkTt("Come down and eat. The ring isn't going anywhere."),rkJ("I just wanted to know how it feels to stand here. …My legs are shaking."),rkTt("Good. I don't let anyone up there whose legs don't shake.")],
  [rkN("Kru Daeng has {j} sweep the yard every morning. It takes her three days to ask why."),rkTt("Look at your feet."),rkN("{j} looks down. Her feet are stepping in exact time with Yang Sam Khum."),rkJ("Kru! I'm doing it!"),rkTt("Good. Now keep sweeping. That side's still dirty.")]]};
const RK_BG={ploy1:"camp_rain",coach0:"gym_night",rin0:"camp",mali1:"camp"};
const RK_WIN1={kati:["happy","You really did! I cheered so loud my voice is gone!"],mali:["happy","Mali cried before you did~ Look, the tissue box is empty."],rin:["happy","You did. I checked the scorecards twice. …Three times."],ploy:["happy","You did. Stand tall."],fah:["happy","For real! Everyone, look! That's Fah's student! Fah's!"],baibua:["happy","You truly did, dear. I'm so happy I'm tearing up."],tabtim:["happy","You bet! Grilled chicken's on Tabtim tonight!"],chaba:["happy","…You did. Good."],alicia:["happy","You did. Keep your chin up, the whole arena is watching you."],pailin:["happy","Of course you did. Remember this feeling, then go get another."],prod_B:["happy","You did… I got the photo just in time."],staff:"You did. Take half a day off tomorrow. …Half a day.",coach:"You did. Go wai your opponent first, then come back and jump around."};
const rkFill=(L,k,T)=>{const j=rkName(k).split(" ")[0],x=t=>t.replace(/\{j\}/g,j).replace(/\{t\}/g,T.name);
  return L.map(s=>s.choice?{...s,choice:s.choice.map(c=>({...c,then:rkFill(c.then||[],k,T)}))}:s.n==="j"?{n:"npc",who:rkName(k),t:x(s.t)}:s.n==="g"?{n:T.id,f:s.f,l:CANON_IDS.includes(T.id)?"train":"casual",t:x(s.t)}:s.n==="t"?(T.kind==="d"?{n:"coach",t:x(s.t)}:{n:"npc",who:T.name,t:x(s.t)}):{...s,t:x(s.t)});};
const rkKey=T=>T.kind==="f"?(RK_SC[T.id]?T.id:null):T.kind==="s"?"staff":"coach";
function rkScDue(G){if(!G||G.casual||!rkOn(G)||(G.region&&G.region.trip)||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;const S=rkS(G),now=gameWeek(G),L=rkList(G);if(!L.length)return null;
  const C=S.sc||(S.sc={at:now-4,seen:{}}),ok=k=>{const T=rkT(G,k);return rkKey(T)&&!(T.kind==="f"&&isAway(G,T.id))?T:null;};S.q=(S.q||[]).filter(q=>L.some(k=>k.id===q.id));
  if(now-C.at>=2)for(const q of S.q){const k=L.find(x=>x.id===q.id),T=ok(k);if(!T)continue;return {q,k,steps:rkFill(q.t==="win1"?[rkN("{j} runs down from the ring with her gloves still on. It's the first win of her life."),rkJ("I won! I really won, didn't I?!"),T.kind==="f"?rkG(...RK_WIN1[T.id]):rkTt(RK_WIN1[rkKey(T)])]
      :[rkN("{j} has lost three in a row. Today she wraps her hands slower than usual."),rkJ("Manager… should I quit?"),{choice:[
        {t:"\"Let's go get some khao soi first.\"",fx:G=>{G.cash-=300;k.loy=Math.min(100,k.loy+15);},then:[rkN("Auntie Daeng adds two extra pieces of chicken without asking a thing. {j} finishes the bowl, then asks to go back and train.")]},
        {t:"\"You lost and still came to train. That means you don't want to quit.\"",fx:G=>{k.loy=Math.min(100,k.loy+12);},then:[rkJ("…You're right. I hadn't even noticed."),rkN("That evening {j} is the last one to leave the training yard.")]}]}],k,T)};}
  if(now-C.at<8)return null;
  for(const k of L.slice().sort((a,b)=>(a.scn||0)-(b.scn||0))){const T=ok(k);if(!T)continue;const key=rkKey(T),i=RK_SC[key].findIndex((_,n)=>!C.seen[key+n]);if(i<0)continue;return {id:key+i,k,steps:rkFill(RK_SC[key][i],k,T)};}
  return null;}
function rkScPlay(G,s,done){const S=rkS(G);S.sc.at=gameWeek(G);if(s.q)S.q=S.q.filter(x=>x!==s.q);else{S.sc.seen[s.id]=1;s.k.scn=gameWeek(G);s.k.loy=Math.min(100,s.k.loy+6);}save();playScene(s.steps,()=>{save();done();},{bg:RK_BG[s.id]||"camp_day",look:"train"});}
if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};
  const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;let s=null;try{s=rkScDue(G);}catch(e){console.error(e);}if(!s){done();return;}rkScPlay(G,s,done);};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
