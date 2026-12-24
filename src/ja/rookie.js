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
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province */
function rkNew(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"若手",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="シリチャイジム · 後輩";f.met=true;f.fatigue=0;f.morale=70;
  f.sprite=ROAD_DEST[nm.home]&&RG_ORDER.flatMap(r=>RG[r].prov).includes(nm.home)?"rgp_"+nm.home:"rgp_chiangrai";f.tintHue=rkRnd(360);
  f.fstyle=RK_FST[rkRnd(RK_FST.length)];f.nlsk=[{...RK_SKP[rkRnd(RK_SKP.length)],r:2}];f.lvl=rkLv(f);G.F[id]=f;
  const k={id,...nm,mentor:null,loy:55,wage:RK_WAGE,joined:gameWeek(G),from:from||"walk",last:gameWeek(G)};S.list.push(k);return k;}
/* older saves (v1.91.473) kept rookies as a single skill number — give them a real fighter once */
function rkFix(G){const S=rkS(G);for(const k of S.list.slice()){if(G.F[k.id])continue;const old={...k};S.list=S.list.filter(x=>x!==k);const n=rkNew(G,old.sk||2,old.from,{f:old.f,k:old.k,p:old.p,home:old.home});
  Object.assign(n,{mentor:old.mentor,loy:old.loy,wage:old.wage,joined:old.joined});const f=G.F[n.id];f.rec.w=old.w||0;f.rec.l=old.l||0;f.form=old.form||[];}}

/* ---------- the week ---------- */
function rkWeekly(G){if(!rkOn(G))return;const S=rkS(G),now=gameWeek(G);if(S.wk===now)return;S.wk=now;rkFix(G);
  if(!S.intro){S.intro=1;(G.pops=G.pops||[]).push({id:"rk_intro",k:"rk_intro"});if(!rkList(G).length)rkNew(G,2.5,"walk");}
  const rng=mulberry32((G.seed||1)+now*131);
  for(const k of rkList(G).slice()){const f=rkF(G,k);if(!f){S.list=S.list.filter(x=>x!==k);continue;}const m=k.mentor&&G.F[k.mentor];
    if(k.mentor&&(!m||m.camp!=="player"||rkLoad(G,k.mentor)>rkLic(m)))k.mentor=null;
    G.cash-=k.wage;f.fatigue=Math.max(0,(f.fatigue||0)-15);if(f.injury>0)f.injury=Math.max(0,f.injury-1);
    /* growth: the NPC rule (+.5 a stat, up to potential); a coach doubles the rate, lifts the ceiling, and pulls the rookie toward her own weapon */
    const L=m?rkLic(m):0;f.potential=Math.min(19.5,(f.potBase||12)+(m?.5*L:0));
    npcGrow(f,rng,m?.05+.012*L:.022);
    if(m){const w=rkSty(m);if(f.a[w]<f.potential+1&&rng()<.08+.02*L)f.a[w]=Math.min(20,f.a[w]+.5);m.fatigue=Math.min(100,(m.fatigue||0)+RK_FAT[L]);}
    f.lvl=rkLv(f);
    /* a new skill at 11 / 13 / 15 overall (up to three) */
    {const o=ovr(f.a),n=o>=12?3:o>=10?2:1;f.nlsk=f.nlsk||[];while(f.nlsk.length<n){const pool=RK_SKP.filter(x=>!f.nlsk.some(y=>y.id===x.id));const sk=pool[rkRnd(pool.length)];if(!sk)break;f.nlsk.push({...sk,r:2});
      G.log=G.log||[];G.log.push(`後輩 ${f.name}が新しい技を覚えた：${sk.name}`);}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
    /* loyalty drifts toward how life at the camp feels: a coach, recent wins, a fair wage */
    {const f5=(f.form||[]).slice(-5),wr=f5.length?f5.filter(x=>x==="W").length/f5.length:.5,tgt=(m?50+L*3:15)+(wr-.5)*40+(k.wage-RK_WAGE)/100;k.loy=Math.max(0,Math.min(100,k.loy+(tgt-k.loy)*.12));}
    if(now-(k.last||0)>=RK_GAP&&!(f.injury>0))rkFight(G,k,f);
    if(k.loy<=8){rkLeave(G,k,"quit");continue;}
    if((f.rec.w>=5||ovr(f.a)>=11)&&(!k.offerAt||now-k.offerAt>=12)&&!(G.pops||[]).some(q=>q.rid===k.id)&&Math.random()<.06)rkOffer(G,k);}
  rkWalkIn(G);}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"判定",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`後輩 ${f.name} の勝ち · ${opp.name} · ジム +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`後輩 ${f.name} 負け ${opp.name}`);}}
const RK_OPP_CAMP=["ソー.ペットディー","ルークメーピン","シットドイカム","チョー.チャイワット","ポー.ポンタイ","ウォー.ワットヌア","キアットサヤーム","セーントーンジム","トー.プラスート","シットクルーノン"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;}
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
 POP_DYN.rk_intro=()=>({ic:"🌱",t:"新しい！後輩",d:"ジムが有名になり、後輩になりたい子がやって来た · 後輩は自分で練習して試合に出る · 主力選手がトレーナー免許を取り、指導役になると、後輩は早く強くなる",res:"ジム ▸ スタッフ ▸ 後輩 で見られる"}),
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ジム${q.camp}移籍の申し込み：${rkName(k)}`,d:`ジム${q.camp}が移籍金を提示 ${fmt(q.fee)} をうちのジムに · ${rkName(k)}はまだ迷っている${m?` · 指導役：${m.name}`:" · 指導役はまだいない"}`,
   ch:[[`送り出す (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}が移籍した先のジム：${q.camp} · ジム +${fmt(q.fee)}`;}],
    ["給料を上げる ฿1,000/週",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}は残ることに同意 · 新しい給料 ${fmt(k.wage)}/週`;}],
    [m?`修行へ：${m.name}話をする人：`:"自分で話す",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}と向き合って話した：${rkName(k)}と三十分。彼女は残ることに決めた`:`${rkName(k)}は残ることに決めた`;}
      rkLeave(G,k,"left");return `${rkName(k)}が選んだジム：${q.camp}（移籍金なし）`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}が辞めた`,d:`${q.n}は夜明け前に荷物をまとめてジムを出ていった。「ここにいても、全然強くなれませんでした」と書き置きを残して${q.coach?` · ${q.coach}は一日中黙っていた`:""}`,res:"残った後輩を大事にしよう · 指導役がいて、ときどき勝てれば、残りたくなる"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"後輩になりたい子が来た",d:`${nm}（十七歳）が朝からジムの前で待っていた。シリチャイジムで練習したいと言う · 給料 ${fmt(RK_WAGE)}/週`,
   ch:[["受け取る",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return `${rkName(k)}がジムに入った · ジム ▸ スタッフ ▸ 後輩 で指導役を選べる`;}],["受けない",()=>"その子は手を合わせてお辞儀し、帰っていった"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}が本部のジムで練習したいと言っている`,d:`支部から出た新しい県王者、${RG[q.r].name}。シリチャイジムの先輩たちと練習したいそうだ${rkList(G).length>=rkCap(G)?" · でも本部の寮は満室":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"寮が満室。今は支部にいてもらう":"本部に迎える",G=>{if(rkList(G).length>=rkCap(G))return `${nm}は支部に残る`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="シリチャイジム · 後輩";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return `${nm}が本部に移ってきた · ジム ▸ スタッフ ▸ 後輩 で指導役を選べる`;}],
    ["支部に残ってもらう",()=>`${nm}は支部に残り、支部の顔になる`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "免許はもう最高レベル";const R=RK_LIC[L];if(f.lvl<R.lv)return `必要 Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "王者になった経験が必要";if(G.cash<R.fee)return "お金が足りない";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ムエタイトレーナー免許の試験会場 レベル${L} · 長い机の向こうに試験官が三人座っている`},{n:"coach",t:L===1?`${f.name}、人に教えるのは自分で戦うのとは違うぞ。子どもそれぞれが何を怖がってるのか、見抜かなきゃならん`:`レベル ${L} それにな…ワシだって、ここまでは受かってないんだ`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}が合格 · トレーナー免許レベル${L} · 担当できる後輩 ${L}人`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["こんなに早く、誰かの先生になるなんて…もう、自分のことを先輩って呼ばなきゃいけないのかな","二人か…褒められたい子と、叱られたい子。覚えておかないと","もう三人。後輩たちが、先輩じゃなくて先生って呼び始めたよ","四人…教えてると、ときどき子どもの頃の自分が見えるんだ","これで最高レベル。いつかこの後輩たちが、こっちを負かす日が来るんだろうな"];

/* ---------- the card on Camp ▸ Branch ---------- */
function rkHTML(){if(!rkOn(G))return "";const L=rkList(G),cap=rkCap(G),R=roster(G),pick=UI.rkPick;
  const coaches=R.filter(f=>rkLic(f)>0);
  const row=k=>{const f=rkF(G,k);if(!f)return "";const m=k.mentor&&G.F[k.mentor],f5=(f.form||[]).slice(-5),up=f5.filter(x=>x==="W").length>=3,dn=f5.slice(-3).join("")==="LLL",loy=k.loy>=70?"高い":k.loy>=35?"ふつう":"低い";
    const top=ATTRS.slice().sort((x,y)=>f.a[y[0]]-f.a[x[0]]).slice(0,2).map(([a,n])=>`${n} ${Math.round(f.a[a]*2)/2}`).join(" · ");
    return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${f.id}" aria-label="${esc(f.name)}">${faceImg(f)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${f.id}">${esc(f.name)}</button> <span class="meta">Lv.${f.lvl}</span> ${dn?`<span class="pill sm red">⚠ 3連敗</span>`:up?`<span class="pill sm gold">好調</span>`:""}${f.injury>0?` <span class="pill sm red">けが</span>`:""}</div>
     <div class="meta">${(FSTYLE[fightStyle(f)]||"")} · 注目：${top} · 素質 ${Math.round(f.potential)}</div>
     <div class="meta">${f.rec.w}-${f.rec.l} · ${f5.map(x=>x==="W"?'<b class="pos">▲</b>':'<b class="neg">▼</b>').join("")||"まだ試合なし"} · 忠誠 ${loy} · 技：${(f.nlsk||[]).map(x=>x.name).join(", ")}</div>
     <div class="meta">指導役：${m?`<b>${esc(m.name)}</b>`:`<span class="goldt">まだいない</span>`}</div></div>
     </div><div class="brbtns"><button class="btn sm ${m?"":"gold"}" data-act="rkpick" data-v="${k.id}">${m?"指導役を変える":"指導役を選ぶ"}</button></div></div>
     ${pick===k.id?`<div class="brcand">${coaches.length?coaches.map(f=>{const ld=rkLoad(G,f.id),full=ld>=rkLic(f)&&k.mentor!==f.id;return `<button class="btn sm ${k.mentor===f.id?"done":""}" data-act="rkset" data-v="${k.id}" data-k="${f.id}" ${full?"disabled":""}>${esc(f.name)} ${ld}/${rkLic(f)}</button>`;}).join(" "):`<p class="meta">トレーナー免許を持つ選手はまだいない · 下で受験できる</p>`}${m?` <button class="btn sm ghost" data-act="rkset" data-v="${k.id}" data-k="">指導役なし</button>`:""} <button class="btn sm ghost" data-act="rkrel" data-v="${k.id}">辞めてもらう</button></div>`:""}`;};
  const lic=f=>{const Lv=rkLic(f),why=rkExamOk(G,f),nx=RK_LIC[Lv];return `<div class="kv-row"><span>${esc(f.name)} · ${Lv?`レベル ${Lv} · 担当 ${rkLoad(G,f.id)}/${Lv} · 疲労 +${RK_FAT[Lv]}/人`:"未所持"}</span>${nx?`<button class="btn sm ${why?"":"gold"}" data-act="rkexam" data-v="${f.id}" ${why?"disabled":""}>${why||`受験 レベル${Lv+1} ${fmt(nx.fee)}`}</button>`:""}</div>`;};
  return `<section class="px card cpane on rkpage"><h3>🥊 後輩 ${L.length}/${cap}</h3>
   <p class="meta">自分で練習して試合に出る · 指導役がいると早く強くなり、ジムに残りたくなる</p>
   ${L.length?L.map(row).join(""):`<p class="meta center">後輩はまだいない · 入門希望の子か、支部の県王者を待とう</p>`}
   <details class="rklic"${UI.rkLicOpen?" open":""}><summary>トレーナー免許（レベル＝担当できる人数）</summary>${R.map(lic).join("")}</details></section>`;}
/* v1.91.475: the rookie card has its own place now — Camp ▸ People ▸ Rookies */

if(typeof ACT!=="undefined")Object.assign(ACT,{
 rkpick:d=>{UI.rkPick=UI.rkPick===d.v?null:d.v;render();},
 rkset:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;if(d.k){const f=G.F[d.k];if(!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;toast(`${f.name}が指導役になった。相手：${rkName(k)}`);}else k.mentor=null;UI.rkPick=null;save();render();},
 rkrel:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;rkLeave(G,k,"released");UI.rkPick=null;toast(`${rkName(k)}はジムを去った`);save();render();},
 rkexam:d=>{UI.rkLicOpen=1;if(!rkExam(G,d.v,()=>render()))toast(rkExamOk(G,G.F[d.v])||"受験できない");}});

if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={RK_LIC,rkWeekly,rkNew};
