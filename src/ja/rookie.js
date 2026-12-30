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
 {id:"rk_jab",name:"ジャブ連打",k:"atk",w:"punch"},{id:"rk_cross",name:"重いストレート",k:"atk",w:"punch"},
 {id:"rk_mid",name:"ミドルキック",k:"atk",w:"kick"},{id:"rk_low",name:"脚を刈るキック",k:"atk",w:"kick"},
 {id:"rk_knee",name:"弧のヒザ",k:"atk",w:"knee"},{id:"rk_elb",name:"バックヒジ",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"堅いガード",k:"def"},{id:"rk_slip",name:"スウェーでかわす",k:"def"},{id:"rk_wind",name:"鉄の肺",k:"rec"}];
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
const RK_STY={punch:"パンチ型",kick:"キック型",knee:"ヒザ型",elbow:"ヒジの系統"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province.
   v1.91.617 (Man, 31 Dec: "check that they are up to the same standard as the other fighters"): age, birthday, rating and style record are filled in at once, like everyone on the circuit */
function rkMake(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"若手",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="シリチャイジム · 後輩";f.met=true;f.fatigue=0;f.morale=70;f.home=nm.home;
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
  if(k.tc&&hasStaff(G,k.tc)&&rkPre(k.tc)&&!staffAway(G,k.tc))return rkStaffT(G,k.tc);return {...RK_DG,name:"クルー・デーン"};}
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
      G.log=G.log||[];G.log.push(rkSay("若手{n}が{t}から新しい技を教わった：{s}",{n:f.name,t:T.name,s:sk.name}));}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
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
const RK_HI=["毎朝四時に起きられます！","練習できるなら、どこでも寝ます","母に言われて来ました …ほんとは、わたしが頼みました","このジムの試合、全部見ました！","家には練習相手が水牛しかいなくて","ここの先輩たちみたいに強くなりたいです"];
/* ---------- those who left (Man: "or let me call her back") ---------- */
function rkAl(G){const S=rkS(G);if(!S.al){S.al=[];const own=new Set(S.list.map(k=>k.id)),gone=S.gone||[];
    for(const f of Object.values(G.F||{}))if(f&&!own.has(f.id)&&f.camp==="npc"&&(/^rk\d+_/.test(f.id)||gone.some(g=>g.n===f.name&&/^br_/.test(f.id)))){const g=gone.find(x=>x.n===f.name);S.al.push({id:f.id,w:g?g.w:gameWeek(G),why:g?g.why:"released"});}}
  S.al=S.al.filter(x=>G.F[x.id]&&G.F[x.id].camp==="npc");return S.al;}
const rkBackFee=(G,x)=>{const f=G.F[x.id];return x.why==="sold"||x.why==="left"?Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)*1.2/1000)*1000:0;};
function rkBack(G,id){const S=rkS(G),x=rkAl(G).find(q=>q.id===id);if(!x||rkFull(G))return false;const c=rkBackFee(G,x),f=G.F[id];if(G.cash<c)return false;G.cash-=c;S.al=S.al.filter(q=>q!==x);f.camp="rookie";f.fixLv=1;f.gymName="シリチャイジム · 後輩";
  S.list.push({id,f:0,k:0,p:0,home:f.home||String(f.sprite||"").replace(/^rgp_/,""),mentor:null,tc:null,foc:"balanced",loy:55,wage:x.wage||RK_WAGE,joined:gameWeek(G),from:"back",last:gameWeek(G)});rkFix(G);return true;}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"判定",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(typeof rateBout==="function")rateBout(G,f,opp,won?"W":"L","local");f.lastFightAbs=now;if(!tmp){opp.lastFightAbs=now;opp.rec=opp.rec||{w:0,l:0,d:0};opp.rec[won?"l":"w"]++;}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  {const S=rkS(G),q=S.q=(S.q||[]).filter(x=>x.id!==k.id);if(won&&!f.rec.w)q.push({t:"win1",id:k.id});else if(!won&&f.form.slice(-3).join("")==="LLL"&&!k.sl){k.sl=1;q.push({t:"slump",id:k.id});}}
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`後輩 ${f.name} の勝ち · ${opp.name} · ジム +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`後輩 ${f.name} 負け ${opp.name}`);}}
const RK_OPP_CAMP=["ソー.ペットディー","ルークメーピン","シットドイカム","チョー.チャイワット","ポー.ポンタイ","ウォー.ワットヌア","キアットサヤーム","セーントーンジム","トー.プラスート","シットクルーノン"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);rkAl(G);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;f.fixLv=0;S.al.unshift({id:f.id,w:gameWeek(G),why,wage:k.wage});if(S.al.length>12)S.al.length=12;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`後輩 ${rkName(k)}は次のジムからの誘いを断った：${camp} · ${k.mentor&&G.F[k.mentor]?`これからも一緒にいたい：${G.F[k.mentor].name} `:"このジムに残りたい"}`);k.loy=Math.min(100,k.loy+5);return;}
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
 POP_DYN.rk_intro=(G,q)=>{if(rkFull(G))return null;const nm=rgNm({f:q.f||0,k:q.kk||0,p:q.p||0},"chiangrai");return {ic:"🌱",t:"新しい！後輩",d:rkSay("{n}が朝からジムの前で待っている。最初の若手になりたいそうだ · 若手は自分で練習して試合に出る。先生を選ぶだけでいい",{n:nm}),
   ch:[["受け取る",G=>{const k=rkNew(G,q.sk||2.5,"walk",{f:q.f||0,k:q.kk||0,p:q.p||0,home:"chiangrai"});return rkSay("{n}がジムに入った · ジム ▸ 人材 ▸ 若手 で先生を選べる",{n:rkName(k)});}],["また今度ね",()=>"ジム ▸ 人材 ▸ 若手 でいつでも募集できる"]]};};
 POP_DYN.rk_ap=G=>{const A=rkS(G).ap;if(!A||!A.c||!A.c.length)return null;return {faces:A.c.map(x=>x.f),ic:"🌱",t:"入門希望者が3人来た",d:"ジム ▸ 人材 ▸ 若手 で選べる",ch:[["見に行く",()=>{setTimeout(()=>{if(G.pops)G.pops.shift();UI.modal=null;UI.csub="rookie";ACT.tab({v:"camp"});},0);return " ";}],["あとで",()=>"4週間待ってくれる"]]};};
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ジム${q.camp}移籍の申し込み：${rkName(k)}`,d:`ジム${q.camp}が移籍金を提示 ${fmt(q.fee)} をうちのジムに · ${rkName(k)}はまだ迷っている${rkSay(" · 先生は{n}",{n:rkT(G,k).name})}`,
   ch:[[`送り出す (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}が移籍した先のジム：${q.camp} · ジム +${fmt(q.fee)}`;}],
    ["給料を上げる ฿1,000/週",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}は残ることに同意 · 新しい給料 ${fmt(k.wage)}/週`;}],
    [m?`修行へ：${m.name}話をする人：`:"自分で話す",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}と向き合って話した：${rkName(k)}と三十分。彼女は残ることに決めた`:`${rkName(k)}は残ることに決めた`;}
      rkLeave(G,k,"left");return `${rkName(k)}が選んだジム：${q.camp}（移籍金なし）`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}が辞めた`,d:`${q.n}は夜明け前に荷物をまとめてジムを出ていった。「ここにいても、全然強くなれませんでした」と書き置きを残して${q.coach?` · ${q.coach}は一日中黙っていた`:""}`,res:"若手 ▸ 卒業生 から呼び戻せる"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"後輩になりたい子が来た",d:`${nm}（十七歳）が朝からジムの前で待っていた。シリチャイジムで練習したいと言う · 給料 ${fmt(RK_WAGE)}/週`,
   ch:[["受け取る",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return rkSay("{n}がジムに入った · ジム ▸ 人材 ▸ 若手 で先生を選べる",{n:rkName(k)});}],["受けない",()=>"その子は手を合わせてお辞儀し、帰っていった"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}が本部のジムで練習したいと言っている`,d:`支部から出た新しい県王者、${RG[q.r].name}。シリチャイジムの先輩たちと練習したいそうだ${rkList(G).length>=rkCap(G)?" · でも本部の寮は満室":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"寮が満室。今は支部にいてもらう":"本部に迎える",G=>{if(rkList(G).length>=rkCap(G))return `${nm}は支部に残る`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="シリチャイジム · 後輩";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,tc:null,foc:"balanced",loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return rkSay("{n}が本部に移ってきた · ジム ▸ 人材 ▸ 若手 で先生を選べる",{n:nm});}],
    ["支部に残ってもらう",()=>`${nm}は支部に残り、支部の顔になる`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "免許はもう最高レベル";const R=RK_LIC[L];if(f.lvl<R.lv)return `必要 Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "王者になった経験が必要";if(G.cash<R.fee)return "お金が足りない";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ムエタイトレーナー免許の試験会場 レベル${L} · 長い机の向こうに試験官が三人座っている`},{n:"coach",t:L===1?`${f.name}、人に教えるのは自分で戦うのとは違うぞ。子どもそれぞれが何を怖がってるのか、見抜かなきゃならん`:`レベル ${L} それにな…ワシだって、ここまでは受かってないんだ`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}が合格 · トレーナー免許レベル${L} · 担当できる後輩 ${L}人`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["こんなに早く、誰かの先生になるなんて…もう、自分のことを先輩って呼ばなきゃいけないのかな","二人か…褒められたい子と、叱られたい子。覚えておかないと","もう三人。後輩たちが、先輩じゃなくて先生って呼び始めたよ","四人…教えてると、ときどき子どもの頃の自分が見えるんだ","これで最高レベル。いつかこの後輩たちが、こっちを負かす日が来るんだろうな"];

/* ---------- the page: Camp ▸ People ▸ Juniors (v1.91.617, Man: "manage them all: how many, what they train, with whom") ---------- */
const rkSay=(t,o)=>t.replace(/\{(\w)\}/g,(m,k)=>o[k]);
const rkFace=T=>T.kind==="s"?`<canvas width="84" height="84" data-staff="${T.id}" aria-hidden="true"></canvas>`:`<img src="${faceSrc(T.kind==="d"?"coach":T.id)}" alt="">`;
const rkBon=T=>T.bon.map(a=>ATTR_LABEL[a]).join(" · "),rkPips=T=>typeof cuPips==="function"?cuPips(T.pip,5):"";
const rkFreeT=G=>rkStaffs(G).some(k=>rkTLoad(G,k)<rkSeats(k))||roster(G).some(f=>rkLic(f)>rkLoad(G,f.id));
const rkDot=G=>!!(rkS(G).ap&&rkS(G).ap.c)||rkList(G).some(k=>!k.mentor&&!k.tc)&&rkFreeT(G);
const rkMood=k=>`<span class="rkx-lv" aria-label="${rkSay("残りたい気持ち {x}%",{x:Math.round(k.loy)})}">${[20,45,70].map(v=>`<i class="${k.loy>=v?"on":""}"></i>`).join("")}</span>`;
const rkForm=f=>(f.form||[]).slice(-5).map(x=>`<i class="${x==="W"?"w":"l"}"></i>`).join("");
function rkCard(k){const f=rkF(G,k);if(!f)return "";const T=rkT(G,k),mt=rkMatch(k,T),lll=(f.form||[]).slice(-3).join("")==="LLL";
  return `<div class="rkx-c"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("{n}のプロフィールを見る",{n:esc(f.name)})}">${faceImg(f)}</button>
   <div class="rkx-i"><b>${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · ${FSTYLE[fightStyle(f)]||""}${f.injury>0?` · <em class="neg">${"ケガ"}</em>`:""}</span><span class="rkx-r"><span class="num">${f.rec.w}-${f.rec.l}</span><span class="rkx-fm">${rkForm(f)}</span>${lll?`<em class="neg">${"3連敗中"}</em>`:""}${rkMood(k)}</span></div>
   <button class="rkx-t" data-act="rkman" data-v="${k.id}">${rkFace(T)}<span><small>${"先生"}</small><b>${esc(T.name)}</b>${rkPips(T)}</span></button>
   <button class="rkx-t${mt?" mt":""}" data-act="rkman" data-v="${k.id}"><span><small>${"練習"}</small><b>${PRESETS[k.foc||"balanced"].name}</b>${mt?`<em>${"先生と好相性"}</em>`:""}</span></button></div>`;}
function rkHTML(){if(!rkOn(G))return "";const S=rkS(G),L=rkList(G),cap=rkCap(G),A=S.ap,why=rkOpenOk(G),al=rkAl(G);
  const cand=x=>`<div class="rkx-a"><div class="rkx-ap">${faceImg(x.f)}<em>${FSTYLE[fightStyle(x.f)]||""}</em></div><b>${esc(x.f.name.split(" ")[0])}</b><small>${rkTop2(x.f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</small><small>${"素質"} ${typeof cuPips==="function"?cuPips(Math.max(1,Math.min(5,Math.round((x.f.potBase-8)/2))),5):""}</small><p>${RK_HI[x.h||0]}</p><button class="btn sm gold" data-act="rktake" data-v="${x.k.id}">${"迎える"}</button></div>`;
  const slot=L.length<cap?`<button class="rkx-s" data-act="rkopen" ${why?"disabled":""}><i>+</i><b>${why==="wait"?(A&&A.c?"上から好きな子を選ぼう":"募集の貼り紙を出した。来週やって来る"):why==="soon"?rkSay("次の募集まであと{x}週",{x:6-(gameWeek(G)-S.apAt)}):"若手を募集する"}</b><small>${"空き"} ${cap-L.length}</small></button>`:`<button class="rkx-s" data-act="gofac"><i>+</i><b>${"満員。寮を強化すると枠が増える"}</b></button>`;
  const lic=f=>{const Lv=rkLic(f),w=rkExamOk(G,f);return `<button class="rkx-l${Lv?" on":""}" data-act="rkex" data-v="${f.id}"><img src="${faceSrc(f.id)}" alt=""><b>${esc(f.name)}</b><small>${Lv?rkSay("レベル{x} · {a}/{x}人",{x:Lv,a:rkLoad(G,f.id)}):w||"受験できる"}</small></button>`;};
  return `<section class="px card cpane on rkpage rkx"><h3>${"若手"} <span class="num">${L.length}/${cap}</span></h3>
   ${A&&A.c&&A.c.length?`<div class="rkx-as" style="--n:${A.c.length}">${A.c.map(cand).join("")}</div>`:""}
   ${L.map(rkCard).join("")}${slot}
   ${al.length?`<details class="cu-more"${UI.rkAlOpen?" open":""}><summary>${rkSay("卒業生 {x}人",{x:al.length})}</summary>${al.map(x=>{const f=G.F[x.id],c=rkBackFee(G,x);return `<div class="rkx-o"><button class="rkx-f" data-act="fighter" data-id="${f.id}" aria-label="${rkSay("{n}のプロフィールを見る",{n:esc(f.name)})}">${faceImg(f)}</button><span><b>${esc(f.name)}</b><small>${x.why==="sold"||x.why==="left"?"別のジムにいる":"帰る"} · ${f.rec.w}-${f.rec.l}</small></span><button class="btn sm" data-act="rkback" data-v="${x.id}" ${rkFull(G)||G.cash<c?"disabled":""}>${rkFull(G)?"満員":c?rkSay("買い戻す {x}",{x:fmt(c)}):"呼び戻す"}</button></div>`;}).join("")}</details>`:""}
   <details class="cu-more"${UI.rkLicOpen?" open":""}><summary>${"うちの選手のトレーナー免許"}</summary><div class="rkx-ls">${roster(G).map(lic).join("")}</div></details></section>`;}

/* one window for one junior: who teaches her, what she trains */
UPG_MODAL.rkman=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";const T=rkT(G,k),foc=k.foc||"balanced";
  const tile=(X,on,act,v,tag,off)=>`<button class="rkx-p${on?" on":""}${off?" off":""}" data-act="${act}" data-v="${k.id}" data-k="${v}" aria-pressed="${on}">${rkFace(X)}<b>${esc(X.name)}</b>${off?"":rkPips(X)}<small>${off||rkBon(X)}</small>${tag?`<em>${tag}</em>`:""}</button>`;
  const st=rkStaffs(G).map(s=>{const n=rkTLoad(G,s),mine=k.tc===s&&!k.mentor,aw=staffAway(G,s);return tile(rkStaffT(G,s),mine,mine?"rknone":"rkstaff",s,`${n}/${rkSeats(s)}`,aw?"研修中":!mine&&n>=rkSeats(s)?"担当中":"");}).join("");
  const gl=roster(G).slice().sort((a,b)=>rkLic(b)-rkLic(a)).map(g=>{const L=rkLic(g),n=rkLoad(G,g.id),mine=k.mentor===g.id;return L&&(mine||n<L)?tile(rkGirlT(g,L),mine,mine?"rknone":"rkset",g.id,`${n}/${L}`):tile(rkGirlT(g,L||1),false,"rkex",g.id,L?`${n}/${L}`:"受験");}).join("");
  return `<div class="rkx rkx-m"><div class="rkx-mh">${faceImg(f)}<h2>${esc(f.name)}</h2></div>
   <h4>${"ジムのコーチ"}</h4><div class="rkx-ps">${tile({...RK_DG,name:"クルー・デーン"},T.kind==="d","rknone","coach")}${st||`<button class="rkx-p em" data-act="rkhire"><i>+</i><b>${"コーチを雇う"}</b></button>`}</div>
   <h4>${"うちの選手"} <small>${"より効果的"}</small></h4><div class="rkx-ps">${gl}</div>
   <h4>${"練習メニュー"}</h4><div class="rkx-fo">${RK_FOC.map(p=>`<button data-act="rkfoc" data-v="${k.id}" data-k="${p}" aria-pressed="${foc===p}">${PRESETS[p].name}${rkMatch({foc:p},T)?`<i aria-label="${"先生と好相性"}"></i>`:""}</button>`).join("")}</div>
   <div class="mfoot"><button class="btn ghost" data-act="rkhome" data-v="${k.id}">${"家に帰す"}</button><button class="btn primary" data-act="closeModal">${"決定"}</button></div></div>`;};
UPG_MODAL.rkex=m=>{const f=G.F[m.f];if(!f)return "";const L=rkLic(f),R=RK_LIC[L],w=rkExamOk(G,f),k=m.k&&rkList(G).find(x=>x.id===m.k);
  return `<div class="rkx rkx-x"><img src="${faceSrc(f.id)}" alt=""><h2>${L?rkSay("トレーナー試験 レベル{x}",{x:L+1}):rkSay("{n}をトレーナー試験へ",{n:esc(f.name)})}</h2>${L>=5?`<p>${w}</p>`:`<div class="cu-ba"><span><small>${"担当できる若手"}</small>${rkSay("{x}人",{x:L+1})}</span><span><small>${"早く伸びる能力"}</small>${rkTop2(f.a).map(a=>ATTR_LABEL[a]).join(" · ")}</span></div><p class="meta">${rkSay("{n}の疲労が毎週、若手一人につき+{x}",{n:esc(f.name),x:RK_FAT[L+1]})}</p>`}
   <div class="mfoot"><button class="btn" data-act="${k?"rkman":"closeModal"}" data-v="${k?k.id:""}">戻る</button>${L<5?`<button class="btn primary" data-act="rkexam" data-v="${f.id}" data-k="${k?k.id:""}" ${w?"disabled":""}>${w||rkSay("受験 {x}",{x:fmt(R.fee)})}</button>`:""}</div></div>`;};
UPG_MODAL.rkhome=m=>{const k=rkList(G).find(x=>x.id===m.k),f=k&&rkF(G,k);if(!f)return "";return `<div class="rkx rkx-x">${faceImg(f)}<h2>${rkSay("{n}をいったん家に帰す？",{n:esc(f.name.split(" ")[0])})}</h2><p class="meta">${"空きがあればいつでも呼び戻せる。実力も戦績もそのまま"}</p><div class="mfoot"><button class="btn" data-act="rkrel" data-v="${k.id}">${"家に帰す"}</button><button class="btn primary" data-act="rkman" data-v="${k.id}">${"残ってもらう"}</button></div></div>`;};

if(typeof ACT!=="undefined"){const by=d=>rkList(G).find(x=>x.id===d.v),ui=()=>{try{AU.sfx("ui");}catch(e){}},re=()=>{save();render();};Object.assign(ACT,{
 rkman:d=>{UI.modal={type:"rkman",k:d.v};ui();render();},
 rkset:d=>{const k=by(d),f=G.F[d.k];if(!k||!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;k.tc=null;try{AU.sfx("level");}catch(e){}re();},
 rkstaff:d=>{const k=by(d),s=d.k;if(!k||!rkStaffs(G).includes(s)||staffAway(G,s)||k.tc!==s&&rkTLoad(G,s)>=rkSeats(s))return;k.tc=s;k.mentor=null;try{AU.sfx("level");}catch(e){}re();},
 rknone:d=>{const k=by(d);if(!k)return;k.mentor=k.tc=null;ui();re();},
 rkfoc:d=>{const k=by(d);if(!k||!RK_FOC.includes(d.k))return;k.foc=d.k;ui();re();},
 rkex:d=>{const back=UI.modal&&UI.modal.type==="rkman"?UI.modal.k:null;UI.modal={type:"rkex",f:back?d.k:d.v,k:back};ui();render();},
 rkexam:d=>{const f=G.F[d.v],kid=d.k;if(!f||rkExamOk(G,f)){toast(f&&rkExamOk(G,f)||"受験できない");return;}UI.modal=null;rkExam(G,d.v,()=>{const k=rkList(G).find(x=>x.id===kid);if(k){k.mentor=f.id;k.tc=null;UI.modal={type:"rkman",k:k.id};}re();});},
 rkhome:d=>{UI.modal={type:"rkhome",k:d.v};ui();render();},
 rkrel:d=>{const k=by(d);if(!k)return;const n=rkName(k);rkLeave(G,k,"released");UI.modal=null;UI.rkAlOpen=1;toast(rkSay("{n}は実家に帰った",{n}));re();},
 rkback:d=>{const n=G.F[d.v]&&G.F[d.v].name;if(!rkBack(G,d.v))return;UI.rkAlOpen=rkAl(G).length?1:0;try{AU.sfx("hire");}catch(e){}toast(rkSay("{n}が帰ってきた",{n}));re();},
 rkopen:()=>{if(!rkOpen(G))return;try{AU.sfx("hire");}catch(e){}re();},
 rktake:d=>{const k=rkTake(G,d.v);if(!k)return;try{AU.sfx("hire");}catch(e){}UI.modal={type:"rkman",k:k.id};re();},
 rkhire:()=>{UI.modal=null;UI.csub="staff";ACT.tab({v:"camp"});}});}

/* ---------- a light scene now and then (Man: "once in a while a little scene") — {j} the junior, {t} her teacher; at most one in eight weeks, only on a quiet week at home ---------- */
const rkN=t=>({n:"nar",t}),rkJ=t=>({n:"j",t}),rkG=(f,t)=>({n:"g",f,t}),rkTt=t=>({n:"t",t});
const RK_SC={
 kati:[[rkN("{j}が初めて自分でバンテージを巻いた。二十分かけて、親指が中に消えた"),rkG("happy","待って待って、親指どこ行っちゃったの！"),rkJ("カティさん…これ、間違ってますよね？"),rkG("flustered","間違ってないよ。わたしも最初は、クルーにハサミで切ってもらったもん"),rkN("ちょうど通りかかったクルー・デーンが「二回切った」とだけ言って、歩いていった")],
  [rkN("朝五時、カティは{j}を連れて走りに出た。帰ってきた二人の手にはカノムクロックが一袋ずつ"),rkJ("市場は通るだけって言ってましたよね"),rkG("happy","通っただけだよ！でもおばさんが先に名前を呼んできたんだもん"),rkN("二人はもう一周走ることに決めて、その話は二度としなかった")]],
 mali:[[rkN("{j}のキックはとても優しい。マリはしばらく見ていて、それからサンドバッグをなでに行った"),rkJ("この子が痛がるかと思って"),rkG("happy","マリも昔そう思ってました～だから毎回先に謝って、それから思いっきり蹴るんです"),rkJ("…ごめんなさい、サンドバッグさん"),rkN("次のキックの音がジム中に響いた。クルー・デーンが振り向くと、二人そろってサンドバッグに手を合わせていた")],
  [rkN("練習前に{j}が自分で三つ編みをした。二本とも空を向いている"),rkG("happy","かわいい～びっくりしたウサギさんみたい"),rkJ("マリさんみたいにしたかったんです"),rkG("flustered","じゃあおいで、マリがやってあげます …でも試合中はかわいくしちゃダメですよ、約束"),rkN("その日の午後、{j}のパンチは一発も外れなかった。髪も一本も乱れなかった")]],
 rin:[[rkN("リンが{j}の練習表を冷蔵庫の横に貼った。四色で塗り分けてある"),rkJ("リンさん、このピンクの欄は何ですか？"),rkG("happy","おやつの十五分です。飛ばさないこと"),rkJ("飛ばしちゃダメなんですか？"),rkG("flustered","ここを飛ばすと、午後の練習の質が十二パーセント落ちます …自分で取ったデータです")],
  [rkN("{j}は朝から夕方までリンに質問し続けた。全部で四十七個"),rkG("happy","四十六個です。魚は寝るのかという質問は数えません"),rkJ("それで、魚って寝るんですか？"),rkN("リンはずいぶん長いこと黙っていた"),rkG("flustered","…明日、お答えします")]],
 ploy:[[rkN("{j}はプロイの前でミットを百回蹴り終えて、返事を待っている"),rkG("happy","あと百回"),rkJ("プロイ姉、笑った！いま笑いましたよね！"),rkG("flustered","笑ってない"),rkN("あとでクルー・デーンが証言した。笑っていた、まるまる二秒間")],
  [rkN("午後はずっと雨。プロイは窓辺で新しいバンテージを縫っている"),rkJ("それ、誰のですか？プロイ姉"),rkG("happy","布の端に文字がある。自分で読んで"),rkN("布の端に{j}の名前の頭文字が刺繍してある。近くで見ないとわからないくらい小さい"),rkJ("…ぜったい、なくしません"),rkG("flustered","なくしたらまた縫う。でも練習は休まないこと")]],
 fah:[[rkN("{j}が庭の真ん中で腰に手を当て、サンドバッグに向かって凄んでいる"),rkJ("かかってきなさいよ！怖いんでしょ！"),rkG("surprised","誰に教わったのよ、そんな言い方！"),rkJ("ファーさんです"),rkG("flustered","…言ってもいいけど、勝ってからね。じゃないと恥ずかしいの。ファー、経験済みだから")],
  [rkN("ファーは特訓だと言って{j}を連れ出した。夕方ずっといなくて、帰ってきた二人の手は油で真っ黒だった"),rkG("happy","手首をひねる練習だってば！ボルト四十本締めたんだから！"),rkJ("ファーさんのおばあちゃんのバイク、直りました！"),rkN("次の日、{j}のパンチは本当に重くなっていた。理由を聞く勇気は誰にもなかった")]],
 baibua:[[rkN("練習のあと、バイブアが{j}の足をほぐしている。ハーブボールの香りがジム中に広がった"),rkG("happy","ここ、痛みますか？"),rkJ("痛いです…ここも、そこも"),rkG("happy","どこもかしこも痛いのは、ちゃんと練習できている証拠です"),rkN("クルー・デーンが列に並んだ。椅子まで自分で持ってきている")]],
 tabtim:[[rkN("タプティムが{j}に、パンチのときに声を出すことを教えている"),rkJ("はっ！"),rkG("happy","もっと大きく！表のソムタム屋のおばちゃん、まだ振り向いてないよ！"),rkJ("はあああっ！"),rkN("ソムタム屋のおばさんが振り向いて、唐辛子は何本かと叫び返してきた")]],
 chaba:[[rkN("チャバーは朝からずっと、何も言わずに{j}の練習を見ていた"),rkJ("チャバーさん…わたし、どこか間違ってますか？"),rkG("happy","…ううん"),rkN("チャバーは{j}のグローブの上に飴をひとつ置いて、歩いていった"),rkJ("食べないで、取っておいてもいいですか？"),rkG("flustered","…食べて。溶ける")]],
 alicia:[[rkN("アリシアはサンドバッグの横にリングライトを立てて、カメラの前で{j}に打たせた"),rkJ("どこを見ればいいか、わかりません"),rkG("happy","相手を見て。カメラがわたしたちを追うの。逆じゃなくて"),rkJ("この動画、載せるんですか？"),rkG("happy","載せません。あなたがチャンピオンになった日に見て、一緒に笑いましょう")]],
 pailin:[[rkN("パイリンは{j}に鏡の中の自分と戦わせて、どっちが勝ったか聞いた"),rkJ("引き分けです"),rkG("happy","いいわ。明日もう一度。影が追いつけなくなるまで"),rkN("その日から{j}は毎朝、鶏より早く練習に来る。あの鏡に休む暇はない")]],
 prod_B:[[rkN("バイヨックが不意に{j}の写真を撮った。笑いすぎてグローブが脱げた瞬間だった"),rkJ("消してください！顔、腫れてますから！"),rkG("happy","消さない…くじけそうな日に、これを見せる"),rkN("次の日から、その写真は{j}のロッカーに貼ってある")]],
 staff:[[rkN("{t}は{j}に、ゆで卵を両手に握ったままフットワークをさせた。割ったらダメだと言って"),rkJ("ひとつも割れてません！"),rkTt("よし、食べていいぞ。それが朝ごはんだ"),rkN("次の日、{j}はまた同じ練習がしたいと言った。今度は卵三つで")],
  [rkN("{t}が{j}のノートを見せてもらうと、中はまん丸に描かれたコーチの絵ばかりだった"),rkJ("ちゃんと教わったことを書いてます！…絵で、ですけど"),rkTt("どの絵も、ガードは全部合ってるな"),rkN("{t}は一枚もらって、サンドバッグの横に貼った。今もそこにある")]],
 coach:[[rkN("日暮れ、{j}は誰にも見られていないと思って、空っぽのリングに立っていた"),rkTt("降りてきてメシを食え。リングは逃げん"),rkJ("ここに立つとどんな気持ちか、知りたかっただけです …足、震えてます"),rkTt("よし。足が震えんやつは、ワシは上げん")],
  [rkN("クルー・デーンは毎朝{j}に庭を掃かせた。三日目になって、やっと理由を聞いてきた"),rkTt("自分の足を見てみろ"),rkN("{j}が足元を見ると、三歩足さばきとまったく同じリズムで足が動いていた"),rkJ("クルー！わたし、できてます！"),rkTt("できたなら続けて掃け。あっち側がまだ汚い")]]};
const RK_BG={ploy1:"camp_rain",coach0:"gym_night",rin0:"camp",mali1:"camp"};
const RK_WIN1={kati:["happy","もちろん！わたし、叫びすぎて声がガラガラだよ！"],mali:["happy","マリのほうが先に泣いちゃいました～ほら、ティッシュ一箱なくなっちゃった"],rin:["happy","本当です。採点表を二回確認しました …三回です"],ploy:["happy","本当。胸を張って"],fah:["happy","マジだって！みんな見て！ファーの弟子だからね、ファーの！"],baibua:["happy","本当ですよ。私、うれしくて涙が出てきました"],tabtim:["happy","もちろん！今夜はタプティムが焼き鳥おごるよ！"],chaba:["happy","…ほんと。えらい"],alicia:["happy","本当ですよ。顔を上げて。会場中があなたを見てます"],pailin:["happy","もちろん。この感じを覚えておいて、また取りに行きなさい"],prod_B:["happy","本当…ちょうど撮れた"],staff:"本当だ。明日は半日休みでいい …半日だけな",coach:"ああ、本当だ。まず相手に挨拶してこい。跳ねるのはそのあとだ"};
const rkFill=(L,k,T)=>{const j=rkName(k).split(" ")[0],x=t=>t.replace(/\{j\}/g,j).replace(/\{t\}/g,T.name);
  return L.map(s=>s.choice?{...s,choice:s.choice.map(c=>({...c,then:rkFill(c.then||[],k,T)}))}:s.n==="j"?{n:"npc",who:rkName(k),t:x(s.t)}:s.n==="g"?{n:T.id,f:s.f,l:CANON_IDS.includes(T.id)?"train":"casual",t:x(s.t)}:s.n==="t"?(T.kind==="d"?{n:"coach",t:x(s.t)}:{n:"npc",who:T.name,t:x(s.t)}):{...s,t:x(s.t)});};
const rkKey=T=>T.kind==="f"?(RK_SC[T.id]?T.id:null):T.kind==="s"?"staff":"coach";
function rkScDue(G){if(!G||G.casual||!rkOn(G)||(G.region&&G.region.trip)||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;const S=rkS(G),now=gameWeek(G),L=rkList(G);if(!L.length)return null;
  const C=S.sc||(S.sc={at:now-4,seen:{}}),ok=k=>{const T=rkT(G,k);return rkKey(T)&&!(T.kind==="f"&&isAway(G,T.id))?T:null;};S.q=(S.q||[]).filter(q=>L.some(k=>k.id===q.id));
  if(now-C.at>=2)for(const q of S.q){const k=L.find(x=>x.id===q.id),T=ok(k);if(!T)continue;return {q,k,steps:rkFill(q.t==="win1"?[rkN("{j}がグローブも外さずにリングから駆け下りてきた。人生で初めての勝利だ"),rkJ("勝った！わたし、ほんとに勝ったんですよね！"),T.kind==="f"?rkG(...RK_WIN1[T.id]):rkTt(RK_WIN1[rkKey(T)])]
      :[rkN("{j}は三連敗中。今日はバンテージを巻く手がいつもより遅い"),rkJ("マネージャー…わたし、やめたほうがいいですか"),{choice:[
        {t:"「まずはカオソーイを食べに行こう」",fx:G=>{G.cash-=300;k.loy=Math.min(100,k.loy+15);},then:[rkN("デーンおばさんは何も聞かずに鶏肉を二つおまけしてくれた。{j}は残さず食べて、練習に戻りたいと言った")]},
        {t:"「負けても練習に来てる。やめたくないってことだよ」",fx:G=>{k.loy=Math.min(100,k.loy+12);},then:[rkJ("…ほんとだ。わたし、気づいてませんでした"),rkN("その日の夕方、最後まで練習場に残っていたのは{j}だった")]}]}],k,T)};}
  if(now-C.at<8)return null;
  for(const k of L.slice().sort((a,b)=>(a.scn||0)-(b.scn||0))){const T=ok(k);if(!T)continue;const key=rkKey(T),i=RK_SC[key].findIndex((_,n)=>!C.seen[key+n]);if(i<0)continue;return {id:key+i,k,steps:rkFill(RK_SC[key][i],k,T)};}
  return null;}
function rkScPlay(G,s,done){const S=rkS(G);S.sc.at=gameWeek(G);if(s.q)S.q=S.q.filter(x=>x!==s.q);else{S.sc.seen[s.id]=1;s.k.scn=gameWeek(G);s.k.loy=Math.min(100,s.k.loy+6);}save();playScene(s.steps,()=>{save();done();},{bg:RK_BG[s.id]||"camp_day",look:"train"});}
if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};
  const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;let s=null;try{s=rkScDue(G);}catch(e){console.error(e);}if(!s){done();return;}rkScPlay(G,s,done);};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
