// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"チェンマイ市内、ワローロット市場の近く",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ここは一日中人が通りますよ。でも家賃が高くて、練習場も狭いんです"},
  {n:"チェンマイ–ランパーン スーパーハイウェイ沿い",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"大きな道沿いだから、毎日ジムの看板を見てもらえますよ。高くも安くもない、ちょうどいいところです"},
  {n:"山のふもとの村、メーリム",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"空気がよくて広くて、毎朝山まで走れますよ。でも習いに来る人は少なめですね"}],
 isan:[{n:"コラート市内、ヤーモー像の近く",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"町のど真ん中だよ！人はいっぱい、でも土地代もいっぱい！"},
  {n:"ミットラパープ通り沿い",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"一日に千台は車が通るからね、うちの看板、ばっちり見えるよ！"},
  {n:"田んぼの真ん中の村、ピマーイ",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"農家の子は丈夫だよ、練習で文句なんか言わない！でも習いに来る人はちょっと少ないかな"}],
 central:[{n:"ロッブリー市内、プラ・プラーン・サームヨートの近く",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"観光客がとても多いです。猿もとても多いです。グローブを置きっぱなしにしないでくださいね"},
  {n:"アユタヤ、パホンヨーティン通り沿い",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"バンコクから来やすい場所です。働いている人も、仕事帰りに寄れますよ"},
  {n:"川沿いの村、バーンパイン",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"静かで、思いきり練習できます。ただ、雨季は練習場まで水が来るかもしれません"}],
 south:[{n:"プーケット旧市街",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"外国人が一日中歩いてるさ。外国人向けコースはいくらでも売れる。けど土地代は目が回るほど高い"},
  {n:"テープカサットリー通り沿い",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"空港と町のちょうど間さ。どこへ行くのも楽だよ"},
  {n:"漁師の村、ラワイ",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"毎朝砂浜を走れば、足が鉄みたいになるさ。人は少なめだけど、静かな場所を探してる外国人には人気だよ"}]};
const BR_FAC={class:{n:"講習場",c:[0,150000,280000,450000,650000],d:"レベルごとに生徒を10人受け入れられる"},
 ring:{n:"リング",c:[150000,300000,500000],d:"支部の選手が勝ちやすくなる · 支部の名声が早く上がる"},
 yard:{n:"練習場",c:[90000,200000,380000],d:"支部の選手が早く強くなる"},
 dorm:{n:"選手寮",c:[120000,250000,400000,600000],d:"レベルごとに支部の選手が2人住める"}};
const BR_ROLE={mgr:{n:"支部マネージャー",base:4000,d:"お金と全体のことを見る · 優秀だと方針の効果が上がり、もめ事が減る"},
 coach:{n:"トレーナー",base:3500,d:"支部の選手を育て、新しい選手を探してくる"},
 teacher:{n:"コース講師",base:3000,d:"一般の生徒に教える · 講師がいないと生徒はほとんど来ない"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"けち",d:"支部の費用 −10%、でもジムの人がよく文句を言う"},{k:"social",n:"口がうまい",d:"宣伝の効果 +20%"},{k:"sloppy",n:"忘れっぽい",d:"給料は安いが、もめ事が多い"},{k:"steady",n:"穏やか",d:"ジムの士気が下がりにくい"}],
 coach:[{k:"hot",n:"短気",d:"選手の成長 +20%、でもけがをしやすい"},{k:"kind",n:"優しい",d:"選手がけがをしにくく、士気も高い"},{k:"scout",n:"目利き",d:"腕のいい選手をよく見つけてくる"},{k:"old",n:"昔ながらの先生",d:"伝統の技を教える。選手が少し勝ちやすくなる"}],
 teacher:[{k:"eng",n:"英語が話せる",d:"外国人向けコースを売れる"},{k:"fun",n:"教え方が楽しい",d:"生徒が長く続き、口コミが広がる"},{k:"kids",n:"子どもの扱いが上手",d:"子どもクラスの効果 +30%"},{k:"strict",n:"厳しい",d:"受講料を上げられるが、生徒は少し減る"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"ネット宣伝に力を入れる",d:"支部の名声と入会希望者が増える · 広告費 ฿2,500/週 · 町なかで効果大",cost:2500},
 flyer:{n:"村じゅうにチラシを配る",d:"入会希望者が少しずつ増える · ฿500/週 · 村で効果大",cost:500},
 drill:{n:"選手の育成に力を入れる",d:"支部の選手が早く強くなる · 生徒は少し減る",cost:0},
 foreign:{n:"外国人向けコースに力を入れる",d:"受講料が大きく上がる · 英語が話せる講師が必要 · 観光地の近くで効果大",cost:0},
 kids:{n:"安い子どもクラスを開く",d:"生徒は多く、受講料は安い · ときどき才能のある子が選手になる",cost:0},
 fight:{n:"選手を頻繁に試合へ出す",d:"賞金と名声が入る · 選手がけがをしやすくなる",cost:0},
 save:{n:"節約する",d:"費用 −20% · 士気と生徒が少しずつ減る",cost:0}};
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
const BR_SKP=[{id:"rk_jab",name:"ジャブ連打",k:"atk",w:"punch"},{id:"rk_mid",name:"ミドルキック",k:"atk",w:"kick"},{id:"rk_knee",name:"弧のヒザ",k:"atk",w:"knee"},{id:"rk_elb",name:"バックヒジ",k:"atk",w:"elbow"},{id:"rk_guard",name:"堅いガード",k:"def"},{id:"rk_wind",name:"鉄の肺",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`シリチャイジム支部：${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`土地を購入：${L.n}、シリチャイジム支部を開設：${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}が次のレベルに ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`雇う${brName(c,r)}→${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}が退任${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`の新しい方針：${BR_ORD[k].n}`);return true;}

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
      if(typeof dsRec==="function"){const how=FR&&FR.type||"判定",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}がけが。休養 ${f.inj}週`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}が支部の選手に応募してきた`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`の寮が足りず、${brName(f,B.r)}がほかのジムへ移った`,"bad");}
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
 online:["支部の選手がサンドバッグを蹴るスロー動画が、数万回再生された","支部のページに、一晩中コースの値段の問い合わせが来た","バンテージの巻き方の生配信を、百人近くが同時に見ていた"],
 flyer:["今回のチラシはテーウおばさんのソムタム屋に貼られて、三人から電話が来た","ジムの子が自転車で、路地という路地にチラシを配りきった","チラシが飛んで寺の屋根に張りついた。和尚さんが拾って届けてくれた"],
 drill:["トレーナーが、毎朝の走り込みを五キロ増やした","ジムのみんなで、暗くなるまでミット蹴り","支部の選手がペアで練習し、グローブの音が路地じゅうに響いた"],
 foreign:["外国人の生徒が、ワイクルーでは何を唱えるのかと聞いてきた","講師が、クラスの前に必ず観光客に「サワディークラップ」を言わせている","日本人の生徒が、三週間続けて習いに来ている"],
 kids:["子どもクラスがにぎやかすぎて、隣の店に少し静かにと頼まれた","小学生の一人がミットを強く蹴って、先生が思わず振り返った","子どもを待つお母さんたちが、自分たちで物の売り買いを始めた"],
 fight:["支部の選手が、三晩続けて縁日の試合に出た","トレーナーが選手を車いっぱいに乗せて、よその郡の会場へ行った"],
 save:["マネージャーが、電気代の節約で扇風機を半分止めた","破れたサンドバッグは買わずに、自分たちで縫って直した"],
 any:["トレーナーが、リングで寝ている猫のせいでアレルギーに。練習は駐車場でやることに","新入りが一週間、グローブを左右逆につけていた。誰も言えなかった","ジムの大きな扇風機がクラスの途中で壊れ、全員汗だく",
  "誰かがジムの裏に鶏を預けていった。毎朝四時に鳴く","八キロやせた生徒が、お菓子を持ってきてジムのみんなにごちそうした","大雨で、リングの角の上が雨漏りした",
  "親御さんがお礼に来た。ムエタイを始めて、子どものゲーム漬けが直ったという","ジムの前の食堂に「選手弁当」が加わった","看板の文字が一つ落ちて、一週間ずっと読み間違えられた","路地じゅうが停電。スマホの明かりで練習した"],
 north:["朝がだんだん寒くなり、トレーナーがみんなに生姜湯を作ってくれた","近所の人に誘われて、寺の大きなお祭りを手伝いに行った","生徒がサイウアを、ジムのみんなに持ってきてくれた"],
 isan:["隣の法事のモーラムが大きすぎて、そのリズムでパンチが打てる","大雨で、ジムの裏の田んぼが池になった","村の人たちが、もち米と焼き鳥をジムのみんなにごちそうしてくれた"],
 central:["プラーンの猿に、バンテージを一巻き盗まれた","観光客がジムの前で写真を撮り、ミットを蹴らせてほしいと言った","クラスの途中で、長い尾の船が大きな音で通っていった"],
 south:["海風が強くて、ジムの看板が傾いた","外国人の生徒が日焼けで全身真っ赤になり、練習に来られなくなった","漁師さんが、焼きイカをジムのみんなに持ってきてくれた"],
 win:["{f}が二ラウンドでKO勝ち。市場は一週間その話で持ちきり","{f}が縁日の会場で大差の判定勝ち","{f}がよその県での初試合に勝った"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"ジムの人";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"ジムの備品の修理費の申請",b:`${mn}から手紙。サンドバッグとキックミットがいくつも破れたので、買い替えたいとのこと ${fmt(amt)}。買わないと、選手も生徒もきっと文句を言います`,o:[["ok",`承認する ${fmt(amt)}`,amt],["no","承認しない。今あるものを使う",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"支部の知名度が低い",b:`${mn}によると、近所の人は支部のことをまだあまり知らないそうだ：${nm}。本部の女子選手が一度、生配信かイベントに来てくれれば、だいぶ違うはずだという`,o:[["live","近いうちにみんなで行く（次の訪問で、名声がいつもより多く上がる）",0],["no","今は都合がつかない",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}が昇給を希望`,b:`${mn}は支部で半年働いた。20%の昇給を希望している。ほかのジムからも誘われているらしい`,o:[["ok",`上げる (+${fmt(Math.round(mgr.wage*.2/100)*100)}/週）`,0],["no","ごめん、今は上げられない",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`近くのジムが欲しがる選手：${brName(best,B.r)}`,b:`大きなジム（${nm}）が声をかけてきた。相手は${brName(best,B.r)}、支部でいちばん強い選手だ。移籍金は三万バーツ。ボーナスを出して引き止めることもできる`,o:[["keep","ボーナスで引き止める ฿20,000",20000],["let","送り出して移籍金をもらう ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"嵐でジムの屋根が壊れた",b:`昨夜の嵐で、支部の屋根が飛んだ：${nm}、半分なくなった。急ぎの修理費 ${fmt(40000)}。あとにしてもいいが、生徒は少し減りそうだ`,o:[["ok",`すぐ直す ${fmt(40000)}`,40000],["no","今はそのままにする",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`シリチャイジム支部：${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="この支部はもう閉まった";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="承認した。支部のみんなが喜んでいる";brLog(B,"新しい練習道具が届き、ジムじゅうが大はしゃぎ","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="新しいものは買えず、支部の人が少し文句を言っている";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="支部は本部の女の子たちの訪問を待っている";}else{B.rep=Math.max(0,B.rep-1);res="支部は少しずつ、自分たちで生徒を集めている";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`の給料を上げた ${brName(mgr,B.r)}はまた頑張って働いている`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}は辞めて、ほかのジムへ行った`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}は少し文句を言ったが、残ってくれた`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="ボーナスを渡した。彼女は支部に残ってくれた";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`を送り出した。移籍金 ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}（シリチャイジムの育成選手）が支部の選手になった：`,"good");res=`派遣：${D.nm}の行き先は支部：${RG[r].name}`;m.done=true;m.res=res;return true;}
    if(B2){res="その支部の選手寮は満室。しばらく本部で続けてもらう";}else res=`${D.nm||""}は本部で続ける`;}
  else if(t==="storm"){if(k==="ok"){res="屋根の修理が終わった";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="まだ直していない。生徒が少し減った";brLog(B,"嵐のあとの雨漏りで、生徒が何人もやめた","bad");}}
  m.done=true;m.res=res||"了解";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`支部に送る：${RG[r].name}${room?"":"（寮が満室）"}`,0];}).concat([["no","しばらく本部で続けてもらう",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"クルー・デーン",title:`${nm}は選手になりたい`,
    body:`${nm}はうちのジムのコースに通って ${yrs}年。もう本当の試合に出られる年になった。シリチャイジムの選手になりたいと、先生に話したそうだ

腕は雇った選手にまだ及ばない。でも給料は半分で、このジムが大好きだ。どの支部へ行ってもらう？`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}県王座を獲得${D?D.name:""}！本部の名声も上がった`,"good");
    addMail(G,{kind:"letter",from:`シリチャイジム支部：${RG[B.r].name}`,title:`${brName(F,B.r)}が県王者に${D?D.name:""}`,body:`支部からうれしい知らせ：${RG[B.r].name}! ${brName(F,B.r)}（支部の選手）が王座決定戦に勝った。県王者：${D?D.name:""}、今年の王者だ

県じゅうの人がシリチャイジムの名前を知った · 支部の名声 +8 · 本部の名声 +1`});}
  else brLog(B,`${brName(F,B.r)}が県王座に挑戦：${D?D.name:""}、決勝で敗れた。来年また挑もう`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "支部マネージャーがいない · 雇うと方針を2つ決められる";
  if(!brStaff(B,"teacher"))return "コース講師がいない · 雇うと生徒が増える";
  if(!brStaff(B,"coach"))return "トレーナーがいない · 雇うと選手が応募してくる";
  if(B.dem>brCap(B)&&need("class"))return "入会希望者があふれている · 教室を広げると受講料が増える";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "寮が満室 · 増築すると選手が増える";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "二か月連続の赤字 · 「節約する」か「安い子どもクラス」の方針を試そう";
  if(!(B.ord||[]).some(Boolean))return "方針がまだない · 決めておくと、毎週支部が自分で進める";
  return "今月はすることなし · このまま支部に任せて大丈夫";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"空き";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ 支部：${RG[r].name} · ${Lc.n} ━━`,
      `お金：収入 ${fmt(M.inc)} · 支払い ${fmt(M.out)} · ${net>=0?"黒字":"赤字"} ${fmt(Math.abs(net))}${prev?`（先月 ${fmt(prev.inc-prev.out)})`:""}`,
      `生徒 ${B.stu}/${brCap(B)} · 名声 ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · 士気 ${Math.round(B.mood)}`,
      `選手 ${F.length}/${brDorm(B)} · 今月の勝ち ${M.w} 負け ${M.l}${best?` · 注目：${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · けが：${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `スタッフ：マネージャー ${st("mgr")} · トレーナー ${st("coach")} · コース講師 ${st("teacher")}`,
      `建物：${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `方針：${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"未設定"}`,
      ...(news.length?["今月の出来事：",...news]:[]),
      `おすすめ：${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"シリチャイジム · 支部担当",title:`支部の月間報告 · ${tot>=0?"黒字":"赤字"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`

今月の全支部合計 ${tot>=0?"黒字":"赤字"} ${fmt(Math.abs(tot))} · 支部は ジム ▸ 事業 ▸ 支部 で見られる`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}が約束してくれた。シリチャイジムの支部を開く土地を見に行こう。場所は${RG[r].name}。車で一日じゅう見て回った`},
   {...me,t:r==="north"?"三か所見つけておきましたよ。それぞれに良さがありますから、マネージャーさんが選んでくださいね":r==="isan"?"三か所、目をつけといたよ！どこもそれぞれいいとこがあるからね":r==="south"?"三か所連れてってあげる。どこも良さが違うさ":"三か所選んでおきました。それぞれ良さが違います"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"夕方、みんなで食卓を囲んだ。三つの印がついた地図が、テーブルの真ん中にある。場所は ジム ▸ 支部 で選べる"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}が支部の前から生配信。近所の子どもたちが集まって、路地がいっぱいになった`],["g",`みなさん、こんにちは！今日は遊びに来ました、シリチャイジム支部 ${RG[B.r].name}！`],["nar","視聴者がどんどん増えて、支部マネージャーがジムの前で入会用紙を配りに出てきた"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`小学生が勝負を挑んできた。相手は${g}、ミット蹴り対決だ`],["g","おいで！こっちより強く蹴れたら、クラス全員にアイスをごちそうするよ"],["nar",`${g}はわざと弱く蹴って、その子を勝たせた。クラス全員がアイス屋へ走っていった`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"支部マネージャーが、ジムの前の人気店でカオソーイをごちそうしてくれた":B.r==="isan"?"村の人たちが、カニとパラー入りのソムタムと焼き鳥で歓迎してくれた":B.r==="south"?"支部マネージャーが、耳がキーンとするほど辛い南部カレーのカノムジーンを食べさせてくれた":"支部マネージャーが、川沿いの店でボートヌードルを食べさせてくれた"],["g","おいしい…でも、辛い！お水をもう一杯ください"],["nar","テーブルのみんなが笑った"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`支部のトレーナーに頼まれて、お手本を見せるのは${g}。支部の選手たちが見守っている`],["g","この技は、後ろ足に体重を乗せるんだよ。まずゆっくり、ついてきて"],["nar","支部の選手たちは、まばたきもせずに見つめ、日が暮れるまで真似て練習した"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","大雨で、ジムじゅうが停電した"],["g","大丈夫、懐中電灯の明かりでも練習できるよ。うちのジムが始まった頃みたいだね"],["nar","みんなでスマホのライトをつけて、雨がやむまで練習を続けた"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`夕方、${g}に誘われて、支部のまわりを散歩した`],["g","思ってもみなかったな。じいちゃんの小さなジムが、こんな遠くに支部を持つなんて"],["g","…連れてきてくれて、ありがとう"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}とマネージャーが支部を訪ねた。シリチャイジム支部：${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}とマネージャーが支部に来た。ジムのみんなが大喜びした`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>支部</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>支部</h3>
   <p class="meta">各地方のシリチャイジム支部。雇った人と決めた方針で、自分で動く · 毎週の世話はいらない · 毎月、郵便受けに報告が届く</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">支部を開く：${RG[r].name}</div><div class="meta">${RG[r].champ}が三か所の土地を案内してくれる · 土地代 ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">土地を見に行く</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">その地方の物語（📜 四地方の戦いの画面）を終えると、地方王者が支部の開設に誘ってくれる</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · その地方の物語（📜 四地方の戦いの画面）を先に終えよう</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>支部の場所を選ぶ：${RG[r].name}</b> · 選んだら移せない</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">特別価格 · この土地は、ジムが助けた人たちとの縁によるもの</div>`:""}<div class="meta">入会希望者 ${l.dem>=1.3?"多い":l.dem>=.9?"ふつう":"少ない"} · 維持費 ${l.up>=1.3?"高い":l.up>=.9?"ふつう":"安い"} · 教室の最大レベル ${l.cap.class} · 選手寮の最大レベル ${l.cap.dorm}${l.tour>=1.2?" · 観光客が多い":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>購入 ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">あとで</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">支部：${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">支部の名声 <b>${Math.round(B.rep)}</b> · 士気 <b>${Math.round(B.mood)}</b> · 生徒 <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?"（入会希望者があふれている）":""} · 選手 <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">先週の収入 ${fmt(x.inc||0)} · 支払い ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 女の子たちと訪ねる ${fmt(BR_VISIT_COST)}`:`次に訪問できるまで ${BR_VISIT_GAP-(now-B.lastVisit)}週`}</button>${B.wantLive?` <span class="pill">支部が生配信を待っている</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>誰と行く？</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">やめる</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","概要"],["people","人"],["ord","方針"],["log","保存"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>施設</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">最高</span>"}</div>`;}).join("")}</div>
      <p class="meta">この場所で上げられる最大は、見えている点の数まで · これまでの投資合計 ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>先週のお金</h3>
      <div class="kv-row"><span>受講料 ${B.stu}人 × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>支部の選手の賞金</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>スタッフと選手の給料</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>支部の維持費${x.ords?" + 方針の費用":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 県王者：${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} 年 ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">月ごと：${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>支部の人</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">空き</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}給料 ${fmt(s.wage)}/週`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">辞めてもらう</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"ほかの人を探す":"雇う"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · 給料 ${fmt(c.wage)}/週</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>雇う (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">新しい応募者はまだいない。あと二、三週間待とう</p>`}<p class="meta">応募者は4週ごとに入れ替わる · 本部の名声が高いほど、優秀な人が来る</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>支部の選手 ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">育成</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">けが ${f.inj}週</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"トレーナーが選手を探している":"先に選手寮を建てると、選手が住めるようになる"):"先にトレーナーを雇おう。選手を探してきてくれる"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>ジムの方針</h3><p class="meta">支部が毎週この方針で動く · 6週で効果が最大に</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">枠 ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">効果 ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">未設定</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">外す</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>支部の記録</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>年 ${Math.ceil(l.w/52)} 第${((l.w-1)%52)+1}週</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">まだ何もない</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`シリチャイジム支部を開設：${RG[d.v].name} · 人を雇って方針を決めよう`);}else toast("お金が足りない");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("お金が足りない");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("雇いました");}else toast("お金が足りない");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("まだ訪問できない");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={BR_LOC,BR_FAC,BR_ORD,brBuy,brTick,brWeekly};

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`受け入れられる生徒 ${l*10}人`:"未建設",ring:l=>l?`勝ちやすくなる · 名声が早く上がる（レベル ${l})`:"未建設",yard:l=>l?`選手が早く強くなる（レベル ${l})`:"未建設",dorm:l=>l?`住める選手 ${l*2}人`:"未建設"};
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
  return `<section class="px card cpane on brpage"><h3>支部 ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>支部：${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">選手 ${(B.fighters||[]).length} · 生徒 ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/週</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ 支部を開く：${RG[r].name}</b><span class="meta">${RG[r].champ}が土地を案内してくれる</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"その地方の物語を終えると、地方王者が支部の開設に誘ってくれる":"🔒 ナーガリーグ優勝後に支部を開ける"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> レベル ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>今</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>レベル ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:"<span class=\"pill green\">最高</span>"}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">選手はまだいない</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="支部の絵 ${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">支部：${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>名声</small><b>${Math.round(B.rep)}</b></div><div><small>生徒</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>選手</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>週あたり</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 女の子たちと訪ねる ${fmt(BR_VISIT_COST)}`:`次に訪問できるまで ${BR_VISIT_GAP-(now-B.lastVisit)}週`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">やめる</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","建物"],["staff","人材"],["fighters","選手"],["money","お金"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"新しい！支部",d:`ナーガリーグに勝って、シリチャイジムの名は全国に響いた · 助けた王者の家族が土地を用意して待っている（${L.map(r=>RG[r].name).join(" · ")}） · 支部は雇った人が動かしてくれる。毎月、手紙で報告が届く`,res:"土地は ジム ▸ 事業 ▸ 支部 で見に行ける"};};
