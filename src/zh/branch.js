// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"清迈市区，瓦洛洛市场附近",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"这里整天都有人经过哦，不过租金很贵，练习场也小"},
  {n:"清迈—南邦高速公路旁",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"就在大马路边，来往的车每天都看得到拳馆招牌，不贵也不便宜，刚刚好"},
  {n:"山脚下的村子，湄林",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"空气好，地方大，每天早上都能跑上山，不过来学的人会少一点"}],
 isan:[{n:"呵叻市区，娅莫纪念碑附近",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"就在市中心啦！人超多，不过地价也超贵！"},
  {n:"友谊路旁",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"一天有上千辆车经过，我们的招牌看得清清楚楚！"},
  {n:"田野中间的村子，披迈",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"农家的孩子结实得很，练习从来不喊累！不过来学的人会少一点"}],
 central:[{n:"华富里市区，三峰塔附近",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"游客非常多，猴子也非常多，拳套请不要随便放着哦"},
  {n:"大城，帕凤裕庭路旁",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"从曼谷过来很方便，上班族下班后也能来学"},
  {n:"河边的村子，邦芭茵",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"很安静，可以尽情练习，不过雨季时，水可能会淹到练习场哦"}],
 south:[{n:"普吉老城区",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"外国人整天走来走去，外国人课程随便卖，不过地价贵到眼前发黑"},
  {n:"帖卡萨里路旁",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"在机场和市区中间，去哪都方便"},
  {n:"渔村，拉威",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"每天早上在沙滩上跑，腿会硬得像铁，人是少了点，不过外国人喜欢来找安静的地方"}]};
const BR_FAC={class:{n:"教学场",c:[0,150000,280000,450000,650000],d:"每级可收10名学生"},
 ring:{n:"拳台",c:[150000,300000,500000],d:"分馆选手更容易赢 · 分馆名望升得更快"},
 yard:{n:"训练场",c:[90000,200000,380000],d:"分馆选手进步更快"},
 dorm:{n:"选手宿舍",c:[120000,250000,400000,600000],d:"每级可住2名分馆选手"}};
const BR_ROLE={mgr:{n:"分馆经理",base:4000,d:"管钱和日常事务 · 能力强的话，方针效果更好，麻烦更少"},
 coach:{n:"教练",base:3500,d:"培养分馆选手，寻找新选手入馆"},
 teacher:{n:"课程老师",base:3000,d:"教一般学生 · 没有老师的话，来学的人会很少"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"小气",d:"分馆开支 −10%，但馆里的人常抱怨"},{k:"social",n:"嘴甜",d:"宣传效果 +20%"},{k:"sloppy",n:"健忘",d:"薪水便宜，但常出状况"},{k:"steady",n:"沉稳",d:"拳馆士气降得慢"}],
 coach:[{k:"hot",n:"急性子",d:"选手成长 +20%，但容易受伤"},{k:"kind",n:"好心肠",d:"选手不容易受伤，士气好"},{k:"scout",n:"眼光好",d:"常找来身手好的选手"},{k:"old",n:"老派师傅",d:"教传统招式，选手稍微容易赢"}],
 teacher:[{k:"eng",n:"会说英语",d:"可以卖外国人课程"},{k:"fun",n:"教得有趣",d:"学生留得久，口碑传开"},{k:"kids",n:"擅长带孩子",d:"儿童班效果 +30%"},{k:"strict",n:"严厉",d:"学费可以收高一点，但学生会少一些"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"主打网络宣传",d:"分馆名望和想学的人增加 · 广告费 ฿2,500/周 · 在市区效果好",cost:2500},
 flyer:{n:"在村子四周发传单",d:"想学的人慢慢增加 · ฿500/周 · 在村子效果好",cost:500},
 drill:{n:"主打培养选手",d:"分馆选手进步快 · 来学的人稍微减少",cost:0},
 foreign:{n:"主打外国人课程",d:"学费大幅提高 · 需要会说英语的老师 · 在景点附近效果好",cost:0},
 kids:{n:"开便宜的儿童班",d:"学生多，学费便宜 · 有时会冒出有天分的孩子当选手",cost:0},
 fight:{n:"常派选手出赛",d:"有奖金和名望 · 选手较容易受伤",cost:0},
 save:{n:"节省开支",d:"开支 −20% · 士气和学生慢慢减少",cost:0}};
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
const BR_SKP=[{id:"rk_jab",name:"连环刺拳",k:"atk",w:"punch"},{id:"rk_mid",name:"中段扫踢",k:"atk",w:"kick"},{id:"rk_knee",name:"弧膝",k:"atk",w:"knee"},{id:"rk_elb",name:"反肘",k:"atk",w:"elbow"},{id:"rk_guard",name:"防守严密",k:"def"},{id:"rk_wind",name:"铁肺",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`诗里猜拳馆分馆：${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`买下土地：${L.n}，开设诗里猜拳馆分馆：${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}升到等级 ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`雇用${brName(c,r)}换成了${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}离职${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`设定新方针：${BR_ORD[k].n}`);return true;}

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
      if(typeof dsRec==="function"){const how=FR&&FR.type||"点数",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}受伤，需要休息 ${f.inj} 周`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}来应征分馆选手`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`宿舍不够，${brName(f,B.r)}转去别的拳馆了`,"bad");}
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
 online:["分馆选手踢沙袋的慢动作短片，有上万人观看","分馆的专页整晚都有人来问课程价钱","教缠手带的直播，同时有将近一百人在看"],
 flyer:["这次的传单贴到了阿黛姨的凉拌木瓜店，有三个人打电话来问","馆里的孩子骑着脚踏车，把每条巷子都发遍了传单","传单飞去贴在寺庙屋顶上，住持亲自捡回来"],
 drill:["教练让选手每天早上多跑五公里","全馆一起踢靶，踢到天黑","分馆选手两两对练，拳套声响遍整条巷子"],
 foreign:["外国学生问，跳拜师舞时要念什么","老师每次上课前，都教游客说“萨瓦迪卡”","有位日本学生已经连来学了三个星期"],
 kids:["儿童班太吵，隔壁店家来请大家小声一点","有个小学生踢靶踢得好用力，老师都回头看了","等孩子下课的妈妈们，自己围起来做买卖"],
 fight:["分馆选手连三晚去庙会打比赛","教练载了一整车选手，去外县的擂台"],
 save:["经理关掉一半的电扇来省电费","破掉的沙袋不买新的，自己缝补"],
 any:["教练对偷睡在擂台上的猫过敏，只好搬到停车场练习","新来的孩子整个星期都把拳套左右戴反，没有人敢说","馆里的大电扇上课到一半坏了，大家满身大汗",
  "有人把鸡寄养在拳馆后面，每天凌晨四点就叫","有位学生瘦了八公斤，带点心来请全馆吃","下大雨，拳馆屋顶在擂台角落漏水",
  "家长来道谢，说孩子学了泰拳后，不再沉迷游戏","拳馆前的饭店多了一道“拳手便当”","招牌掉了一个字，大家念错了一整个星期","整条巷子停电，大家用手机灯光练习"],
 north:["早上越来越冷，教练煮姜茶分给全馆","附近的人邀请大家去寺庙帮忙办大庙会","学生带了泰北香肠来请全馆"],
 isan:["隔壁功德会的莫兰唱得好大声，可以跟着节拍打拳","下大雨，拳馆后面的田变成了池塘","村民带了糯米饭和烤鸡来请全馆"],
 central:["塔庙的猴子偷走了一卷手带","游客在拳馆前拍照，还说想踢踢看靶","上课到一半，长尾船轰隆隆地开过去"],
 south:["海风太强，拳馆招牌都歪了","外国学生晒到全身通红，没办法来上课了","渔夫带了烤鱿鱼来请全馆"],
 win:["{f}第二回合KO获胜，市场的人聊了一整个星期","{f}在庙会擂台大比分获胜","{f}赢了在外府的第一场比赛"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"馆里的人";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"申请拳馆用品维修费",b:`${mn}写信说，好几个沙袋和踢靶都破了，想申请买新的 ${fmt(amt)}。不买的话，选手和学生一定会抱怨`,o:[["ok",`批准 ${fmt(amt)}`,amt],["no","不批准，先用旧的",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"最近知道分馆的人不多",b:`${mn}说，附近的人还不太知道诗里猜拳馆有分馆：${nm}。要是总馆的女选手来直播或出席活动一次，应该会很有帮助`,o:[["live","近期会带大家去（下次拜访时，名望会升得比平常多）",0],["no","现在没空",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}要求加薪`,b:`${mn}在分馆工作半年了，希望加薪20%，说也有别的拳馆来找`,o:[["ok",`加薪（+${fmt(Math.round(mgr.wage*.2/100)*100)}/周）`,0],["no","抱歉，现在还没办法加",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`附近的拳馆想要：${brName(best,B.r)}`,b:`大拳馆（${nm}）来挖角，对象：${brName(best,B.r)}，分馆最强的选手，对方愿意付三万铢转会费，也可以给她奖金留住她`,o:[["keep","给奖金留住她 ฿20,000",20000],["let","让她走，收转会费 ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"暴风雨来袭，拳馆屋顶受损",b:`昨晚的暴风雨吹坏了分馆屋顶：${nm}，掀掉了一半，紧急维修 ${fmt(40000)}，也可以先放着，不过学生可能会少一些`,o:[["ok",`马上修 ${fmt(40000)}`,40000],["no","先放着",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`诗里猜拳馆分馆：${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="这间分馆已经关闭";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="已批准，分馆的大家都很高兴";brLog(B,"收到了新的练习用品，全馆都很兴奋","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="没有买新的，分馆的人有点抱怨";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="分馆等着总馆的女孩们来访";}else{B.rep=Math.max(0,B.rep-1);res="分馆慢慢自己找学生来";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`加薪了 ${brName(mgr,B.r)}继续努力工作`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}辞职去别的拳馆了`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}抱怨了几句，但还是留下来了`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="给了奖金，她继续留在分馆";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`离开了，收到转会费 ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}，诗里猜拳馆培养的孩子，成为分馆选手：`,"good");res=`派 ${D.nm}前往分馆：${RG[r].name} `;m.done=true;m.res=res;return true;}
    if(B2){res="那间分馆的选手宿舍满了，先留在总馆继续学";}else res=`${D.nm||""}继续在总馆学`;}
  else if(t==="storm"){if(k==="ok"){res="屋顶修好了";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="还没修，少了一些学生";brLog(B,"暴风雨后屋顶漏水，少了好几个学生","bad");}}
  m.done=true;m.res=res||"收到";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`派去分馆：${RG[r].name}${room?"":"（宿舍满了）"}`,0];}).concat([["no","先留在总馆继续学",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"丹师傅",title:`${nm}想当选手`,
    body:`${nm}在我们拳馆上课已经 ${yrs}年了，现在已经长大到可以真正出赛，跟老师说想当诗里猜拳馆的选手

身手还比不上外聘的选手，但薪水只要一半，而且非常爱我们拳馆，要派去哪间分馆？`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}夺得府冠军${D?D.name:""}！总馆名望也提升了`,"good");
    addMail(G,{kind:"letter",from:`诗里猜拳馆分馆：${RG[B.r].name}`,title:`${brName(F,B.r)}成为府冠军${D?D.name:""}`,body:`分馆传来好消息：${RG[B.r].name}! ${brName(F,B.r)}，分馆的选手，赢得府冠军赛：${D?D.name:""}，今年的冠军

全府的人都认识诗里猜拳馆了 · 分馆名望 +8 · 总馆名望 +1`});}
  else brLog(B,`${brName(F,B.r)}挑战府冠军：${D?D.name:""}，决赛落败，明年再来`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "还没有分馆经理 · 雇用后可设定2项方针";
  if(!brStaff(B,"teacher"))return "还没有课程老师 · 雇用后会有更多人来学";
  if(!brStaff(B,"coach"))return "还没有教练 · 雇用后会有选手来应征";
  if(B.dem>brCap(B)&&need("class"))return "想学的人爆满 · 扩建课程场地可增加学费收入";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "宿舍满了 · 扩建可增加选手";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "连续两个月亏损 · 试试“节省开支”或“便宜的儿童班”方针";
  if(!(B.ord||[]).some(Boolean))return "还没设定方针 · 设定后，分馆每周会自己执行";
  return "这个月没有要处理的事 · 让分馆继续运作就好";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"空";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ 分馆：${RG[r].name} · ${Lc.n} ━━`,
      `金钱：收入 ${fmt(M.inc)} · 支付 ${fmt(M.out)} · ${net>=0?"盈利":"亏损"} ${fmt(Math.abs(net))}${prev?`（上个月 ${fmt(prev.inc-prev.out)})`:""}`,
      `学员 ${B.stu}/${brCap(B)} · 名望 ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · 士气 ${Math.round(B.mood)}`,
      `选手 ${F.length}/${brDorm(B)} · 本月胜场 ${M.w} 负 ${M.l}${best?` · 亮眼：${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · 受伤：${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `团队：经理 ${st("mgr")} · 教练 ${st("coach")} · 课程老师 ${st("teacher")}`,
      `建筑：${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `方针：${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"尚未设定"}`,
      ...(news.length?["本月大事：",...news]:[]),
      `建议：${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"诗里猜拳馆 · 分馆部",title:`分馆月报 · ${tot>=0?"盈利":"亏损"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`

本月所有分馆合计 ${tot>=0?"盈利":"亏损"} ${fmt(Math.abs(tot))} · 可在 拳馆 ▸ 业务 ▸ 分馆 查看`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}答应带大家去看开诗里猜拳馆分馆的土地，地点：${RG[r].name}，开着车看了一整天`},
   {...me,t:r==="north"?"我看好三个地方了，每个地方的好都不一样，请经理来选哦":r==="isan"?"我帮你盯好三个地方啦！每个都有每个的好！":r==="south"?"带你去看三个地方，每个地方的好都不一样":"我帮忙挑了三个地方，各有各的优点"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"傍晚，大家一起吃饭，标着三个点的地图放在桌子中间，可在 拳馆 ▸ 分馆 选择地点"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}在分馆门前直播，附近的孩子围过来，把巷子挤得满满的`],["g","大家好！今天来到诗里猜拳馆${RG[B.r].name}分馆咯！"],["nar","观看人数一直往上升，分馆经理只好出来，在门口发报名表"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`有个小学生来挑战：${g}，比赛踢靶`],["g","来吧！要是踢得比我用力，就请全班吃冰淇淋"],["nar",`${g}故意踢得很轻，让孩子赢，全班一起跑去冰淇淋店`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"分馆经理带大家去门口有名的店吃咖喱面":B.r==="isan"?"村民端来螃蟹鱼露木瓜沙拉和烤鸡欢迎大家":B.r==="south"?"分馆经理带大家去吃南部咖喱米线，辣到耳朵嗡嗡响":"分馆经理带大家去河边吃船面"],["g","好好吃……可是好辣！再给我一杯水"],["nar","整桌人都笑了"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`分馆教练请人来示范，由谁示范：${g}，分馆选手都在看`],["g","这招要把重心放在后脚，先慢慢跟着我做"],["nar","分馆选手眼睛眨都不眨地看着，跟着练到天黑"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","下大雨，整间拳馆停电"],["g","没关系，用手电筒也能练，就像我们拳馆刚开始的时候一样"],["nar","全馆打开手机灯，继续练到雨停"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`傍晚，${g}邀我在分馆附近散步`],["g","真没想到，爷爷的小拳馆，会在这么远的地方有分馆"],["g","……谢谢你带我来"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}和经理去拜访诗里猜拳馆分馆：${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}和经理来分馆了，馆里的大家都很高兴`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>分馆</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>分馆</h3>
   <p class="meta">各地区的诗里猜拳馆分馆，由你雇的人和设定的方针自行运作 · 不用每周照顾 · 每个月邮箱会收到报告</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">开设分馆：${RG[r].name}</div><div class="meta">${RG[r].champ}会带你去看三块地 · 地价 ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">去看地</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">完成某地区的故事（📜 在四地区之战页面）后，该地区冠军会邀请你开分馆</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · 要先完成该地区的故事（📜 在四地区之战页面）</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>选择分馆地点：${RG[r].name}</b> · 选定后不能搬</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">特别价 · 这块地来自拳馆帮过的那件事</div>`:""}<div class="meta">想学的人 ${l.dem>=1.3?"多":l.dem>=.9?"中等":"少"} · 维护费 ${l.up>=1.3?"贵":l.up>=.9?"普通":"便宜"} · 教学场最高等级 ${l.cap.class} · 选手宿舍最高等级 ${l.cap.dorm}${l.tour>=1.2?" · 游客多":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>购买 ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">先不要</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">分馆：${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">分馆名望 <b>${Math.round(B.rep)}</b> · 士气 <b>${Math.round(B.mood)}</b> · 学生 <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?"（想学的人爆满）":""} · 选手 <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">上周收入 ${fmt(x.inc||0)} · 支付 ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 带女孩们去拜访 ${fmt(BR_VISIT_COST)}`:`距离下次可拜访 ${BR_VISIT_GAP-(now-B.lastVisit)} 周`}</button>${B.wantLive?` <span class="pill">分馆等着直播</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>带谁一起去？</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">取消</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","总览"],["people","人员"],["ord","方针"],["log","保存"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>建筑</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">最高</span>"}</div>`;}).join("")}</div>
      <p class="meta">这个地点最高可升到显示的格数 · 已投资合计 ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>上周财务</h3>
      <div class="kv-row"><span>学费 ${B.stu} 人 × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>分馆选手奖金</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>老师与选手薪水</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>分馆维护费${x.ords?" + 方针费用":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 府冠军：${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} 第 ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">每月：${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>分馆人员</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">空缺</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}薪水 ${fmt(s.wage)}/周`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">让其离开</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"找新人":"雇人"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · 工资 ${fmt(c.wage)}/周</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>雇用 (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">还没有新的人来应征，再等两三周吧</p>`}<p class="meta">应征者每4周更换 · 总馆名望越高，来应征的人越优秀</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>分馆选手 ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">自家培养</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">受伤 ${f.inj} 周</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"教练正在寻找选手":"要先盖选手宿舍，才会有选手入住"):"先雇用教练，教练会找选手来"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>拳馆方针</h3><p class="meta">分馆每周照方针执行 · 6周后效果达到最大</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">栏位 ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">效果 ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">尚未设定</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">清除</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>分馆记录</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>第 ${Math.ceil(l.w/52)} 第${((l.w-1)%52)+1}周</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">还没有任何事</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`诗里猜拳馆分馆开张：${RG[d.v].name} · 可以开始雇人和设定方针了`);}else toast("钱不够");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("钱不够");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("已雇用");}else toast("钱不够");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("现在还不能拜访");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={BR_LOC,BR_FAC,BR_ORD,brBuy,brTick,brWeekly};

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`可收学生 ${l*10} 人`:"尚未建造",ring:l=>l?`更容易赢 · 名望升得快（等级 ${l})`:"尚未建造",yard:l=>l?`选手进步更快（等级 ${l})`:"尚未建造",dorm:l=>l?`可住选手 ${l*2} 人`:"尚未建造"};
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
  return `<section class="px card cpane on brpage"><h3>分馆 ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>分馆：${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">选手 ${(B.fighters||[]).length} · 学员 ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/周</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ 开设分馆：${RG[r].name}</b><span class="meta">${RG[r].champ}会带你去看地</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"完成某地区的故事后，该地区冠军会邀请你开分馆":"🔒 赢得那伽联赛后可开设分馆"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> 等级 ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>现在</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>等级 ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:"<span class=\"pill green\">最高</span>"}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">还没有选手</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="分馆图片 ${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">分馆：${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>名望</small><b>${Math.round(B.rep)}</b></div><div><small>学生</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>选手</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>每周</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 带女孩们去拜访 ${fmt(BR_VISIT_COST)}`:`距离下次可拜访 ${BR_VISIT_GAP-(now-B.lastVisit)} 周`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">取消</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","建筑"],["staff","人手"],["fighters","选手"],["money","钱"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"新！分馆",d:`赢得那伽联赛，诗里猜拳馆名扬全国 · 曾经帮助过的冠军家人备好了土地等着你（${L.map(r=>RG[r].name).join(" · ")}） · 分馆由你雇的人自行运作，每个月会寄来报告`,res:"可到 拳馆 ▸ 业务 ▸ 分馆 去看地"};};
