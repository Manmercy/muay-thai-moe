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
 {id:"rk_jab",name:"连环刺拳",k:"atk",w:"punch"},{id:"rk_cross",name:"沉重直拳",k:"atk",w:"punch"},
 {id:"rk_mid",name:"中段扫踢",k:"atk",w:"kick"},{id:"rk_low",name:"断腿踢",k:"atk",w:"kick"},
 {id:"rk_knee",name:"弧膝",k:"atk",w:"knee"},{id:"rk_elb",name:"反肘",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"防守严密",k:"def"},{id:"rk_slip",name:"后仰闪避",k:"def"},{id:"rk_wind",name:"铁肺",k:"rec"}];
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
const RK_STY={punch:"拳型",kick:"腿型",knee:"膝型",elbow:"肘击流"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province.
   v1.91.617 (Man, 31 Dec: "check that they are up to the same standard as the other fighters"): age, birthday, rating and style record are filled in at once, like everyone on the circuit */
function rkMake(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"新人",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="诗里猜拳馆 · 后辈";f.met=true;f.fatigue=0;f.morale=70;f.home=nm.home;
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
  if(k.tc&&hasStaff(G,k.tc)&&rkPre(k.tc)&&!staffAway(G,k.tc))return rkStaffT(G,k.tc);return {...RK_DG,name:"丹师傅"};}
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
      G.log=G.log||[];G.log.push(rkSay("新人{n}向{t}学会了新招：{s}",{n:f.name,t:T.name,s:sk.name}));}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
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
const RK_HI=["我每天四点就能起床！","只要能训练，睡哪里都行","是妈妈让我来的…其实是我求她的","这家拳馆的比赛我全都看过了！","家里只有水牛能陪我练","我想变得和这里的姐姐们一样厉害"];
/* ---------- those who left (Man: "or let me call her back") ---------- */
function rkAl(G){const S=rkS(G);if(!S.al){S.al=[];const own=new Set(S.list.map(k=>k.id)),gone=S.gone||[];
    for(const f of Object.values(G.F||{}))if(f&&!own.has(f.id)&&f.camp==="npc"&&(/^rk\d+_/.test(f.id)||gone.some(g=>g.n===f.name&&/^br_/.test(f.id)))){const g=gone.find(x=>x.n===f.name);S.al.push({id:f.id,w:g?g.w:gameWeek(G),why:g?g.why:"released"});}}
  S.al=S.al.filter(x=>G.F[x.id]&&G.F[x.id].camp==="npc");return S.al;}
const rkBackFee=(G,x)=>{const f=G.F[x.id];return x.why==="sold"||x.why==="left"?Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)*1.2/1000)*1000:0;};
function rkBack(G,id){const S=rkS(G),x=rkAl(G).find(q=>q.id===id);if(!x||rkFull(G))return false;const c=rkBackFee(G,x),f=G.F[id];if(G.cash<c)return false;G.cash-=c;S.al=S.al.filter(q=>q!==x);f.camp="rookie";f.fixLv=1;f.gymName="诗里猜拳馆 · 后辈";
  S.list.push({id,f:0,k:0,p:0,home:f.home||String(f.sprite||"").replace(/^rgp_/,""),mentor:null,tc:null,foc:"balanced",loy:55,wage:x.wage||RK_WAGE,joined:gameWeek(G),from:"back",last:gameWeek(G)});rkFix(G);return true;}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"点数",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(typeof rateBout==="function")rateBout(G,f,opp,won?"W":"L","local");f.lastFightAbs=now;if(!tmp){opp.lastFightAbs=now;opp.rec=opp.rec||{w:0,l:0,d:0};opp.rec[won?"l":"w"]++;}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  {const S=rkS(G),q=S.q=(S.q||[]).filter(x=>x.id!==k.id);if(won&&!f.rec.w)q.push({t:"win1",id:k.id});else if(!won&&f.form.slice(-3).join("")==="LLL"&&!k.sl){k.sl=1;q.push({t:"slump",id:k.id});}}
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`后辈 ${f.name} 赢 ${opp.name} · 拳馆 +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`后辈 ${f.name} 负 ${opp.name}`);}}
const RK_OPP_CAMP=["碧蒂","湄屏之女","堆坎门徒","猜瓦","蓬泰","瓦北","暹罗荣耀","金光拳馆","巴硕","侬师门徒"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);rkAl(G);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;f.fixLv=0;S.al.unshift({id:f.id,w:gameWeek(G),why,wage:k.wage});if(S.al.length>12)S.al.length=12;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`后辈 ${rkName(k)}拒绝了邀约，对方拳馆：${camp} · ${k.mentor&&G.F[k.mentor]?`想继续待在这里：${G.F[k.mentor].name} `:"想继续待在这间拳馆"}`);k.loy=Math.min(100,k.loy+5);return;}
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
 POP_DYN.rk_intro=(G,q)=>{if(rkFull(G))return null;const nm=rgNm({f:q.f||0,k:q.kk||0,p:q.p||0},"chiangrai");return {ic:"🌱",t:"新！后辈",d:rkSay("{n}从早上就在拳馆门口等着，想当第一个新人 · 新人会自己训练和比赛，你只要选教练",{n:nm}),
   ch:[["收下",G=>{const k=rkNew(G,q.sk||2.5,"walk",{f:q.f||0,k:q.kk||0,p:q.p||0,home:"chiangrai"});return rkSay("{n}加入拳馆了 · 可在 拳馆 ▸ 人手 ▸ 新人 选择教练",{n:rkName(k)});}],["下次吧",()=>"随时可在 拳馆 ▸ 人手 ▸ 新人 招收"]]};};
 POP_DYN.rk_ap=G=>{const A=rkS(G).ap;if(!A||!A.c||!A.c.length)return null;return {faces:A.c.map(x=>x.f),ic:"🌱",t:"有3个孩子来报名",d:"可在 拳馆 ▸ 人手 ▸ 新人 选择",ch:[["去看看",()=>{setTimeout(()=>{if(G.pops)G.pops.shift();UI.modal=null;UI.csub="rookie";ACT.tab({v:"camp"});},0);return " ";}],["以后再说",()=>"她们会等4周"]]};};
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`拳馆${q.camp}转会邀约：${rkName(k)}`,d:`拳馆${q.camp}提出转会费 ${fmt(q.fee)} 给我们拳馆 · ${rkName(k)}还在犹豫${rkSay(" · 教练是{n}",{n:rkT(G,k).name})}`,
   ch:[[`让她走（+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}转去的拳馆：${q.camp} · 拳馆 +${fmt(q.fee)}`;}],
    ["加薪 ฿1,000/周",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}同意留下 · 新薪水 ${fmt(k.wage)}/周`;}],
    [m?`要送${m.name}由谁来谈：`:"亲自谈",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}坐下来谈了：${rkName(k)}，谈了半小时，她决定留下来`:`${rkName(k)}决定留下来`;}
      rkLeave(G,k,"left");return `${rkName(k)}选择的拳馆：${q.camp}（没有转会费）`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}退出了`,d:`${q.n}在天亮前收拾行李离开了拳馆，留下一张纸条：“我在这里，一点都没有变强”${q.coach?` · ${q.coach}沉默了一整天`:""}`,res:"可在 新人 ▸ 往届新人 把她叫回来"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"有孩子想当后辈",d:`${nm}，十七岁，从早上就在拳馆门前等着，说想在诗里猜拳馆练习 · 薪水 ${fmt(RK_WAGE)}/周`,
   ch:[["收下",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return rkSay("{n}加入拳馆了 · 可在 拳馆 ▸ 人手 ▸ 新人 选择教练",{n:rkName(k)});}],["不接受",()=>"那孩子合掌行礼，转身走了"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}想来总馆练习`,d:`分馆出身的新府冠军，${RG[q.r].name}，想和诗里猜拳馆的前辈们一起练习${rkList(G).length>=rkCap(G)?" · 不过总馆的宿舍满了":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"宿舍满了，先留在分馆":"接到总馆",G=>{if(rkList(G).length>=rkCap(G))return `${nm}继续留在分馆`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="诗里猜拳馆 · 后辈";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,tc:null,foc:"balanced",loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return rkSay("{n}搬到总馆了 · 可在 拳馆 ▸ 人手 ▸ 新人 选择教练",{n:nm});}],
    ["让她留在分馆",()=>`${nm}留在分馆，成为分馆的门面`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "执照已是最高级";const R=RK_LIC[L];if(f.lvl<R.lv)return `需要 Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "必须拿过冠军";if(G.cash<R.fee)return "钱不够";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`泰拳教练执照考场 等级${L} · 长桌后面坐着三位考官`},{n:"coach",t:L===1?`${f.name}，教别人跟自己打可不一样，你得看得出来，每个孩子怕的是什么`:`等级 ${L} 还有……连我自己，都还没考到这一级`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}考过了 · 教练执照等级${L} · 可指导后辈 ${L} 人`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["没想到这么快就当了别人的老师……以后，得把自己当前辈了吧","两个人……谁喜欢被夸，谁喜欢被骂，得好好记住","已经三个人了，后辈们开始不叫前辈，改叫老师了","四个人……教着教着，有时候会看到小时候的自己","已经是最高级了，总有一天，这些后辈会赢过我们吧"];

/* ---------- the page: Camp ▸ People ▸ Juniors (v1.91.617, Man: "manage them all: how many, what they train, with whom") ---------- */
const rkSay=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]);
const rkFace=T=>T.kind==="s"?`<canvas width="84" height="84" data-staff="${T.id}" aria-hidden="true"></canvas>`:`<img src="${faceSrc(T.kind==="d"?"coach":T.id)}" alt="">`;
const rkBon=T=>T.bon.map(a=>ATTR_LABEL[a]).join(" · "),rkPips=T=>typeof cuPips==="function"?cuPips(T.pip,5):"";
const rkFreeT=G=>rkStaffs(G).some(k=>rkTLoad(G,k)<rkSeats(k))||roster(G).some(f=>rkLic(f)>rkLoad(G,f.id));
const rkDot=G=>!!(rkS(G).ap&&rkS(G).ap.c)||rkList(G).some(k=>!k.mentor&&!k.tc)&&rkFreeT(G);
const rkMood=k=>`<span class="rkx-lv" aria-label="${rkSay("想留下 {x}%",{x:Math.round(k.loy)})}">${[20,45,70].map(v=>`<i class="${k.loy>=v?"on":""}"></i>`).join("")}</span>`;
const rkForm=f=>(f.form||[]).slice(-5).map(x=>`<i class="${x==="W"?"w":"l"}"></i>`).join("");
function rkCard(k){const f=rkF(G,k);if(!f)return "";const T=rkT(G,k),mt=rkMatch(k,T),lll=(f.form||[]).slice(-3).join("")==="LLL";
  return `<div class="rkx-c"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("查看{n}的资料",{n:esc(f.name)})}">${faceImg(f)}</button>
   <div class="rkx-i"><b>${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · ${FSTYLE[fightStyle(f)]||""}${f.injury>0?` · <em class="neg">${"受伤"}</em>`:""}</span><span class="rkx-r"><span class="num">${f.rec.w}-${f.rec.l}</span><span class="rkx-fm">${rkForm(f)}</span>${lll?`<em class="neg">${"三连败"}</em>`:""}${rkMood(k)}</span></div>
   <button class="rkx-t" data-act="rkman" data-v="${k.id}">${rkFace(T)}<span><small>${"教练"}</small><b>${esc(T.name)}</b>${rkPips(T)}</span></button>
   <button class="rkx-t${mt?" mt":""}" data-act="rkman" data-v="${k.id}"><span><small>${"训练"}</small><b>${PRESETS[k.foc||"balanced"].name}</b>${mt?`<em>${"与教练合拍"}</em>`:""}</span></button></div>`;}
function rkHTML(){if(!rkOn(G))return "";const S=rkS(G),L=rkList(G),cap=rkCap(G),A=S.ap,why=rkOpenOk(G),al=rkAl(G);
  const cand=x=>`<div class="rkx-a"><div class="rkx-ap">${faceImg(x.f)}<em>${FSTYLE[fightStyle(x.f)]||""}</em></div><b>${esc(x.f.name.split(" ")[0])}</b><small>${rkTop2(x.f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</small><small>${"潜质"} ${typeof cuPips==="function"?cuPips(Math.max(1,Math.min(5,Math.round((x.f.potBase-8)/2))),5):""}</small><p>${RK_HI[x.h||0]}</p><button class="btn sm gold" data-act="rktake" data-v="${x.k.id}">${"收下"}</button></div>`;
  const slot=L.length<cap?`<button class="rkx-s" data-act="rkopen" ${why?"disabled":""}><i>+</i><b>${why==="wait"?(A&&A.c?"在上面选你喜欢的人":"告示已贴出，下周会有人来"):why==="soon"?rkSay("{x}周后可再次招收",{x:6-(gameWeek(G)-S.apAt)}):"招收新人"}</b><small>${"空位"} ${cap-L.length}</small></button>`:`<button class="rkx-s" data-act="gofac"><i>+</i><b>${"已满员，升级宿舍可增加床位"}</b></button>`;
  const lic=f=>{const Lv=rkLic(f),w=rkExamOk(G,f);return `<button class="rkx-l${Lv?" on":""}" data-act="rkex" data-v="${f.id}"><img src="${faceSrc(f.id)}" alt=""><b>${esc(f.name)}</b><small>${Lv?rkSay("等级{x} · {a}/{x}人",{x:Lv,a:rkLoad(G,f.id)}):w||"可以报考"}</small></button>`;};
  return `<section class="px card cpane on rkpage rkx"><h3>${"新人"} <span class="num">${L.length}/${cap}</span></h3>
   ${A&&A.c&&A.c.length?`<div class="rkx-as" style="--n:${A.c.length}">${A.c.map(cand).join("")}</div>`:""}
   ${L.map(rkCard).join("")}${slot}
   ${al.length?`<details class="cu-more"${UI.rkAlOpen?" open":""}><summary>${rkSay("往届新人 {x}人",{x:al.length})}</summary>${al.map(x=>{const f=G.F[x.id],c=rkBackFee(G,x);return `<div class="rkx-o"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("查看{n}的资料",{n:esc(f.name)})}">${faceImg(f)}</button><span><b>${esc(f.name)}</b><small>${x.why==="sold"||x.why==="left"?"在别的拳馆":"回家"} · ${f.rec.w}-${f.rec.l}</small></span><button class="btn sm" data-act="rkback" data-v="${x.id}" ${rkFull(G)||G.cash<c?"disabled":""}>${rkFull(G)?"满员":c?rkSay("买回 {x}",{x:fmt(c)}):"叫回来"}</button></div>`;}).join("")}</details>`:""}
   <details class="cu-more"${UI.rkLicOpen?" open":""}><summary>${"我们拳手的教练执照"}</summary><div class="rkx-ls">${roster(G).map(lic).join("")}</div></details></section>`;}

/* one window for one junior: who teaches her, what she trains */
UPG_MODAL.rkman=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";const T=rkT(G,k),foc=k.foc||"balanced";
  const tile=(X,on,act,v,tag,off)=>`<button class="rkx-p${on?" on":""}${off?" off":""}" data-act="${act}" data-v="${k.id}" data-k="${v}" aria-pressed="${on}">${rkFace(X)}<b>${esc(X.name)}</b>${off?"":rkPips(X)}<small>${off||rkBon(X)}</small>${tag?`<em>${tag}</em>`:""}</button>`;
  const st=rkStaffs(G).map(s=>{const n=rkTLoad(G,s),mine=k.tc===s&&!k.mentor,aw=staffAway(G,s);return tile(rkStaffT(G,s),mine,mine?"rknone":"rkstaff",s,`${n}/${rkSeats(s)}`,aw?"进修中":!mine&&n>=rkSeats(s)?"已在带人":"");}).join("");
  const gl=roster(G).slice().sort((a,b)=>rkLic(b)-rkLic(a)).map(g=>{const L=rkLic(g),n=rkLoad(G,g.id),mine=k.mentor===g.id;return L&&(mine||n<L)?tile(rkGirlT(g,L),mine,mine?"rknone":"rkset",g.id,`${n}/${L}`):tile(rkGirlT(g,L||1),false,"rkex",g.id,L?`${n}/${L}`:"考证");}).join("");
  return `<div class="rkx rkx-m"><div class="rkx-mh">${faceImg(f)}<h2>${esc(f.name)}</h2></div>
   <h4>${"馆内教练"}</h4><div class="rkx-ps">${tile({...RK_DG,name:"丹师傅"},T.kind==="d","rknone","coach")}${st||`<button class="rkx-p em" data-act="rkhire"><i>+</i><b>${"雇教练"}</b></button>`}</div>
   <h4>${"我们的拳手"} <small>${"教得更好"}</small></h4><div class="rkx-ps">${gl}</div>
   <h4>${"练什么"}</h4><div class="rkx-fo">${RK_FOC.map(p=>`<button data-act="rkfoc" data-v="${k.id}" data-k="${p}" aria-pressed="${foc===p}">${PRESETS[p].name}${rkMatch({foc:p},T)?`<i aria-label="${"与教练合拍"}"></i>`:""}</button>`).join("")}</div>
   <div class="mfoot"><button class="btn ghost" data-act="rkhome" data-v="${k.id}">${"让她回家"}</button><button class="btn primary" data-act="closeModal">${"完成"}</button></div></div>`;};
UPG_MODAL.rkex=m=>{const f=G.F[m.f];if(!f)return "";const L=rkLic(f),R=RK_LIC[L],w=rkExamOk(G,f),k=m.k&&rkList(G).find(x=>x.id===m.k);
  return `<div class="rkx rkx-x"><img src="${faceSrc(f.id)}" alt=""><h2>${L?rkSay("教练考试 等级{x}",{x:L+1}):rkSay("送{n}去考教练执照",{n:esc(f.name)})}</h2>${L>=5?`<p>${w}</p>`:`<div class="cu-ba"><span><small>${"可带新人"}</small>${rkSay("{x}人",{x:L+1})}</span><span><small>${"新人进步快"}</small>${rkTop2(f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</span></div><p class="meta">${rkSay("每带一人，{n}每周疲劳 +{x}",{n:esc(f.name),x:RK_FAT[L+1]})}</p>`}
   <div class="mfoot"><button class="btn" data-act="${k?"rkman":"closeModal"}" data-v="${k?k.id:""}">返回</button>${L<5?`<button class="btn primary" data-act="rkexam" data-v="${f.id}" data-k="${k?k.id:""}" ${w?"disabled":""}>${w||rkSay("去考试 {x}",{x:fmt(R.fee)})}</button>`:""}</div></div>`;};
UPG_MODAL.rkhome=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";return `<div class="rkx rkx-x">${faceImg(f)}<h2>${rkSay("先让{n}回家吗？",{n:esc(f.name.split(" ")[0])})}</h2><p class="meta">${"有空位随时可以叫回来，实力和战绩都会保留"}</p><div class="mfoot"><button class="btn" data-act="rkrel" data-v="${k.id}">${"让她回家"}</button><button class="btn primary" data-act="rkman" data-v="${k.id}">${"留下"}</button></div></div>`;};

if(typeof ACT!=="undefined"){const by=d=>rkList(G).find(x=>x.id===d.v),ui=()=>{try{AU.sfx("ui");}catch(e){}},re=()=>{save();render();};Object.assign(ACT,{
 rkman:d=>{UI.modal={type:"rkman",k:d.v};ui();render();},
 rkset:d=>{const k=by(d),f=G.F[d.k];if(!k||!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;k.tc=null;try{AU.sfx("level");}catch(e){}re();},
 rkstaff:d=>{const k=by(d),s=d.k;if(!k||!rkStaffs(G).includes(s)||staffAway(G,s)||k.tc!==s&&rkTLoad(G,s)>=rkSeats(s))return;k.tc=s;k.mentor=null;try{AU.sfx("level");}catch(e){}re();},
 rknone:d=>{const k=by(d);if(!k)return;k.mentor=k.tc=null;ui();re();},
 rkfoc:d=>{const k=by(d);if(!k||!RK_FOC.includes(d.k))return;k.foc=d.k;ui();re();},
 rkex:d=>{const back=UI.modal&&UI.modal.type==="rkman"?UI.modal.k:null;UI.modal={type:"rkex",f:back?d.k:d.v,k:back};ui();render();},
 rkexam:d=>{const f=G.F[d.v],kid=d.k;if(!f||rkExamOk(G,f)){toast(f&&rkExamOk(G,f)||"无法报考");return;}UI.modal=null;rkExam(G,d.v,()=>{const k=rkList(G).find(x=>x.id===kid);if(k){k.mentor=f.id;k.tc=null;UI.modal={type:"rkman",k:k.id};}re();});},
 rkhome:d=>{UI.modal={type:"rkhome",k:d.v};ui();render();},
 rkrel:d=>{const k=by(d);if(!k)return;const n=rkName(k);rkLeave(G,k,"released");UI.modal=null;UI.rkAlOpen=1;toast(rkSay("{n}回家了",{n}));re();},
 rkback:d=>{const n=G.F[d.v]&&G.F[d.v].name;if(!rkBack(G,d.v))return;UI.rkAlOpen=rkAl(G).length?1:0;try{AU.sfx("hire");}catch(e){}toast(rkSay("{n}回来了",{n}));re();},
 rkopen:()=>{if(!rkOpen(G))return;try{AU.sfx("hire");}catch(e){}re();},
 rktake:d=>{const k=rkTake(G,d.v);if(!k)return;try{AU.sfx("hire");}catch(e){}UI.modal={type:"rkman",k:k.id};re();},
 rkhire:()=>{UI.modal=null;UI.csub="staff";ACT.tab({v:"camp"});}});}

/* ---------- a light scene now and then (Man: "once in a while a little scene") — {j} the junior, {t} her teacher; at most one in eight weeks, only on a quiet week at home ---------- */
const rkN=t=>({n:"nar",t}),rkJ=t=>({n:"j",t}),rkG=(f,t)=>({n:"g",f,t}),rkTt=t=>({n:"t",t});
const RK_SC={
 kati:[[rkN("{j}第一次自己缠手带，缠了二十分钟，大拇指不见了"),rkG("happy","等等等等，你的大拇指去哪儿了！"),rkJ("卡蒂姐…我是不是缠错了？"),rkG("flustered","没有啦，我第一次缠得丹师傅只好拿剪刀剪开"),rkN("丹师傅正好路过，说了句“剪了两回”，就走了")],
  [rkN("早上五点，卡蒂带{j}绕着巷子跑步，回来时一人提着一袋椰香饼"),rkJ("你不是说只是跑过市场而已吗"),rkG("happy","就是路过呀！可是阿姨先叫我的名字了嘛"),rkN("两个人约好再多跑一圈，之后谁也没再提过这件事")]],
 mali:[[rkN("{j}踢沙袋踢得好轻。茉莉看了一会儿，走过去摸了摸沙袋"),rkJ("我怕它会疼"),rkG("happy","茉莉以前也这么想～所以每次先道歉，再用力踢下去"),rkJ("…对不起了，沙袋先生"),rkN("下一脚响彻整个拳馆。丹师傅回头一看，两个人正一起向沙袋合十行礼")],
  [rkN("训练前{j}自己编了辫子，两根都翘到天上去了"),rkG("happy","好可爱～像受惊的小兔子"),rkJ("我想弄得和茉莉姐一样"),rkG("flustered","那过来，茉莉帮你弄…不过打拳的时候不许可爱哦，说好了"),rkN("那天下午{j}打靶一拳都没落空，头发一根都没散")]],
 rin:[[rkN("琳把{j}的训练表贴在冰箱旁边，用了四种颜色"),rkJ("琳姐，粉色那格是什么？"),rkG("happy","吃点心十五分钟，不许跳过"),rkJ("一定不能跳过吗？"),rkG("flustered","跳过这一格的人，下午训练会差百分之十二…数据来自我本人")],
  [rkN("{j}从早到晚一直问琳问题，一共四十七个"),rkG("happy","是四十六个。问鱼睡不睡觉的那个，我不算"),rkJ("那鱼到底睡不睡觉呀？"),rkN("琳沉默了很久"),rkG("flustered","…明天我再回答你")]],
 ploy:[[rkN("{j}踢满一百次脚靶给珀洛伊看，然后站着等评价"),rkG("happy","再来一百"),rkJ("珀洛伊姐笑了！你刚才笑了！"),rkG("flustered","没笑"),rkN("丹师傅事后作证：笑了，整整两秒")],
  [rkN("雨下了一下午，珀洛伊坐在窗边缝一条新的手带"),rkJ("这是谁的呀，珀洛伊姐？"),rkG("happy","布角上有字，自己看"),rkN("布角绣着{j}名字的第一个字母，很小，要凑近才看得见"),rkJ("…我绝对不会弄丢的"),rkG("flustered","丢了可以再缝，但不许缺席训练")]],
 fah:[[rkN("{j}叉腰站在院子中间，对着沙袋放狠话"),rkJ("放马过来！怕了吧！"),rkG("surprised","谁教你这么说话的！"),rkJ("是珐姐呀"),rkG("flustered","…可以说，但要先赢，不然很丢脸。珐试过了")],
  [rkN("珐说要带{j}去特训，两个人消失了一整晚，回来时满手黑油"),rkG("happy","这是练手腕扭力！拧了四十颗螺丝呢！"),rkJ("我把珐姐奶奶的摩托车修好了！"),rkN("第二天{j}的拳头真的变重了，谁也不敢问为什么")]],
 baibua:[[rkN("训练后拜布给{j}按摩腿，草药球的香味飘满了整个拳馆"),rkG("happy","这里疼不疼呀？"),rkJ("疼…这里也疼，那里也疼"),rkG("happy","到处都疼，说明练对了呀"),rkN("丹师傅也来排队了，还自己带了椅子")]],
 tabtim:[[rkN("塔婷教{j}出拳时要大声喊"),rkJ("哈！"),rkG("happy","再大声点！巷口卖青木瓜沙拉的都还没回头呢！"),rkJ("哈啊啊！"),rkN("青木瓜沙拉摊的大姐回过头来，大声问要放几颗辣椒")]],
 chaba:[[rkN("查芭安静地坐着看{j}练了一早上，一个字都没说"),rkJ("查芭姐…我是哪里做错了吗？"),rkG("happy","…没有"),rkN("查芭在{j}的手套上放了一颗糖，然后走开了"),rkJ("我可以留着不吃吗？"),rkG("flustered","…吃吧，会化的")]],
 alicia:[[rkN("艾丽西亚在沙袋旁架起环形灯，让{j}对着镜头出拳"),rkJ("我不知道该看哪里"),rkG("happy","看对手。是镜头跟着我们，不是我们跟着镜头"),rkJ("这个视频会发吗？"),rkG("happy","不发。留着等你拿冠军那天看，好一起笑")]],
 pailin:[[rkN("派琳让{j}对着镜子和自己的影子打，然后问谁赢了"),rkJ("平手"),rkG("happy","很好。明天再来，直到影子跟不上你"),rkN("从那天起，{j}每天鸡叫前就来训练，那面镜子再也没歇过")]],
 prod_B:[[rkN("白钰趁{j}不注意拍了张照片，拍到她笑得手套都掉了"),rkJ("姐姐快删掉！我脸都肿了！"),rkG("happy","不删…哪天你灰心了，我就拿这张给你看"),rkN("从第二天起，那张照片就贴在{j}的储物柜里")]],
 staff:[[rkN("{t}让{j}双手各握一个水煮蛋练步法，说不许弄碎"),rkJ("一个都没碎！"),rkTt("很好，可以吃了，那是早饭"),rkN("第二天{j}又要练这个，这回要三个蛋")],
  [rkN("{t}想看看{j}的笔记本，里面全是画得圆滚滚的教练"),rkJ("上课的时候我都有记！…只是用画的"),rkTt("每一张的防守姿势都是对的啊"),rkN("{t}要走了一张，贴在沙袋旁边，直到今天")]],
 coach:[[rkN("傍晚，{j}独自站在空荡荡的拳台上，以为没人看见"),rkTt("先下来吃饭，拳台又不会跑"),rkJ("我只是想知道站在这里是什么感觉…腿都抖了"),rkTt("很好。腿一点都不抖的人，我不让她上台")],
  [rkN("丹师傅让{j}每天早上扫院子，扫了三天她才问为什么"),rkTt("看看你自己的脚"),rkN("{j}低头一看，双脚交替的节奏正好就是三宫步"),rkJ("师傅！我做到了！"),rkTt("会了就接着扫，那边还没扫干净")]]};
const RK_BG={ploy1:"camp_rain",coach0:"gym_night",rin0:"camp",mali1:"camp"};
const RK_WIN1={kati:["happy","当然是真的！我喊得嗓子都哑了！"],mali:["happy","茉莉比你还先哭呢～你看，一整盒纸巾都用完了"],rin:["happy","是真的。我看了两遍记分表…三遍"],ploy:["happy","真的。挺起胸来"],fah:["happy","真的啦！大家看好了，那是珐的徒弟，珐的！"],baibua:["happy","真的呀，姐姐高兴得都流眼泪了呢"],tabtim:["happy","那当然！今晚塔婷请吃烤鸡！"],chaba:["happy","…真的。厉害"],alicia:["happy","是真的。抬起头来，全场都在看你呢"],pailin:["happy","当然是真的。记住这种感觉，再去赢一次"],prod_B:["happy","真的…我刚好拍到了"],staff:"真的。明天放你半天假…就半天啊",coach:"真的。先去向对手行礼，回来再蹦"};
const rkFill=(L,k,T)=>{const j=rkName(k).split(" ")[0],x=t=>t.replace(/\{j\}/g,j).replace(/\{t\}/g,T.name);
  return L.map(s=>s.choice?{...s,choice:s.choice.map(c=>({...c,then:rkFill(c.then||[],k,T)}))}:s.n==="j"?{n:"npc",who:rkName(k),t:x(s.t)}:s.n==="g"?{n:T.id,f:s.f,l:CANON_IDS.includes(T.id)?"train":"casual",t:x(s.t)}:s.n==="t"?(T.kind==="d"?{n:"coach",t:x(s.t)}:{n:"npc",who:T.name,t:x(s.t)}):{...s,t:x(s.t)});};
const rkKey=T=>T.kind==="f"?(RK_SC[T.id]?T.id:null):T.kind==="s"?"staff":"coach";
function rkScDue(G){if(!G||G.casual||!rkOn(G)||(G.region&&G.region.trip)||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;const S=rkS(G),now=gameWeek(G),L=rkList(G);if(!L.length)return null;
  const C=S.sc||(S.sc={at:now-4,seen:{}}),ok=k=>{const T=rkT(G,k);return rkKey(T)&&!(T.kind==="f"&&isAway(G,T.id))?T:null;};S.q=(S.q||[]).filter(q=>L.some(k=>k.id===q.id));
  if(now-C.at>=2)for(const q of S.q){const k=L.find(x=>x.id===q.id),T=ok(k);if(!T)continue;return {q,k,steps:rkFill(q.t==="win1"?[rkN("{j}手套都没脱就从拳台上跑下来，这是她人生中的第一场胜利"),rkJ("我赢了！我真的赢了对不对！"),T.kind==="f"?rkG(...RK_WIN1[T.id]):rkTt(RK_WIN1[rkKey(T)])]
      :[rkN("{j}已经三连败了，今天缠手带比平时都慢"),rkJ("经理…我是不是该放弃了"),{choice:[
        {t:"“先去吃碗考索面吧”",fx:G=>{G.cash-=300;k.loy=Math.min(100,k.loy+15);},then:[rkN("阿丹姨什么也没问，多给了两块鸡肉。{j}吃得干干净净，然后说想回去继续练")]},
        {t:"“输了还来训练，说明你还不想放弃”",fx:G=>{k.loy=Math.min(100,k.loy+12);},then:[rkJ("…真的耶，我自己都没发现"),rkN("那天傍晚，{j}是最后一个离开训练场的")]}]}],k,T)};}
  if(now-C.at<8)return null;
  for(const k of L.slice().sort((a,b)=>(a.scn||0)-(b.scn||0))){const T=ok(k);if(!T)continue;const key=rkKey(T),i=RK_SC[key].findIndex((_,n)=>!C.seen[key+n]);if(i<0)continue;return {id:key+i,k,steps:rkFill(RK_SC[key][i],k,T)};}
  return null;}
function rkScPlay(G,s,done){const S=rkS(G);S.sc.at=gameWeek(G);if(s.q)S.q=S.q.filter(x=>x!==s.q);else{S.sc.seen[s.id]=1;s.k.scn=gameWeek(G);s.k.loy=Math.min(100,s.k.loy+6);}save();playScene(s.steps,()=>{save();done();},{bg:RK_BG[s.id]||"camp_day",look:"train"});}
if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};
  const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;let s=null;try{s=rkScDue(G);}catch(e){console.error(e);}if(!s){done();return;}rkScPlay(G,s,done);};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
