// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"Chiang Mai town, near Kad Luang market",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"People walk past all day here. But rent is expensive and the training yard is small"},
  {n:"On the Chiang Mai–Lampang Superhighway",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Right on the main road, drivers see the camp sign every day. Not too pricey, not too cheap"},
  {n:"Village at the foot of the hills, Mae Rim",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Fresh air, plenty of space, run up the mountain every morning. But fewer people will sign up"}],
 isan:[{n:"Korat town, near the Ya Mo Monument",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"Right in the city centre. Lots of people, but the land costs a lot too"},
  {n:"On Mittraphap Road",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"A thousand cars pass every hour. Everyone will see our camp sign"},
  {n:"Village among the rice fields, Phimai",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Farm kids are tough and never complain about training. But fewer people will sign up"}],
 central:[{n:"Lopburi town, near Phra Prang Sam Yot",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"So many tourists. So many monkeys too. Don't leave your gloves lying around"},
  {n:"On Phahonyothin Road, Ayutthaya",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Easy to reach from Bangkok. Office workers can drop by after work"},
  {n:"Riverside village, Bang Pa-in",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Quiet and peaceful, perfect for training. But the yard may flood in the rainy season"}],
 south:[{n:"Phuket Old Town",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"Foreigners walk past all day, easy to sell courses to them. But the land is eye-wateringly expensive"},
  {n:"On Thepkrasattri Road",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Halfway between the airport and town. Easy to get anywhere"},
  {n:"Fishing village, Rawai",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Morning runs on the beach every day, legs like steel. Fewer people, but foreigners love a quiet place"}]};
const BR_FAC={class:{n:"Class yard",c:[0,150000,280000,450000,650000],d:"Room for 10 students per level"},
 ring:{n:"Boxing ring",c:[150000,300000,500000],d:"Branch fighters win more · branch reputation rises faster"},
 yard:{n:"training yard",c:[90000,200000,380000],d:"Branch fighters improve faster"},
 dorm:{n:"Fighters' dorm",c:[120000,250000,400000,600000],d:"Room for 2 branch fighters per level"}};
const BR_ROLE={mgr:{n:"Branch manager",base:4000,d:"Runs the money and day-to-day · a good one makes orders work better and causes less trouble"},
 coach:{n:"Coach",base:3500,d:"Trains the branch fighters and finds new ones"},
 teacher:{n:"Course teacher",base:3000,d:"Teaches regular students · without one, very few students come"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"Stingy",d:"Branch costs −10%, but staff complain often"},{k:"social",n:"Smooth talker",d:"Marketing +20%"},{k:"sloppy",n:"Forgetful",d:"Cheap, but trouble happens often"},{k:"steady",n:"Calm",d:"Morale drops slowly"}],
 coach:[{k:"hot",n:"Hot-headed",d:"Fighters improve +20% faster but get hurt more"},{k:"kind",n:"Kind",d:"Fighters rarely get hurt · good morale"},{k:"scout",n:"Sharp eye",d:"Often finds talented fighters"},{k:"old",n:"Old-school coach",d:"Teaches old-school techniques · fighters win a little more"}],
 teacher:[{k:"eng",n:"Speaks English",d:"Can sell courses to foreigners"},{k:"fun",n:"Fun teacher",d:"Students stay longer and tell friends"},{k:"kids",n:"Good with kids",d:"Kids' classes +30%"},{k:"strict",n:"Strict",d:"Can charge higher fees, but slightly fewer students"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"Focus on online marketing",d:"Branch reputation and would-be students rise · ads ฿2,500/week · works best in town",cost:2500},
 flyer:{n:"Hand out flyers around the village",d:"Would-be students rise slowly · ฿500/week · works best in villages",cost:500},
 drill:{n:"Focus on training fighters",d:"Branch fighters improve fast · slightly fewer students",cost:0},
 foreign:{n:"Sell courses to foreigners",d:"Much higher fees · needs a teacher who speaks English · works best near tourist spots",cost:0},
 kids:{n:"Cheap kids' classes",d:"Lots of students at low fees · a talented kid sometimes becomes a fighter",cost:0},
 fight:{n:"Send fighters to fight often",d:"Earn purses and reputation · fighters get hurt more",cost:0},
 save:{n:"Cut costs",d:"Costs −20% · morale and students slowly drop",cost:0}};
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
const BR_SKP=[{id:"rk_jab",name:"Rapid Jab",k:"atk",w:"punch"},{id:"rk_mid",name:"Body Kick",k:"atk",w:"kick"},{id:"rk_knee",name:"Curved knee",k:"atk",w:"knee"},{id:"rk_elb",name:"Spinning elbow",k:"atk",w:"elbow"},{id:"rk_guard",name:"Tight Guard",k:"def"},{id:"rk_wind",name:"Iron Lungs",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`Sirichai camp, branch: ${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`Bought land: ${L.n}. Opened the Sirichai camp branch in ${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n} upgraded to level ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`Hire ${brName(c,r)} to ${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)} left the post of ${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`New order: ${BR_ORD[k].n}`);return true;}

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
      if(typeof dsRec==="function"){const how=FR&&FR.type||"points",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)} is injured and must rest ${f.inj} weeks`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)} joined the branch as a fighter`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`Not enough dorm rooms. ${brName(f,B.r)} moved to another camp`,"bad");}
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
 online:["A slow-motion clip of a branch fighter kicking the bag got tens of thousands of views","People messaged the branch page about course prices all night","A live stream teaching basic guard drew almost a hundred viewers at once"],
 flyer:["This round of flyers ended up at Auntie Taew's papaya salad stall. Three people called to ask","Camp kids cycled around handing out flyers on every lane","A flyer blew onto the temple roof and the abbot brought it back himself"],
 drill:["The coach added five extra kilometres of running every morning","The whole camp drilled kicks until dark","Branch fighters sparred until the gloves echoed down the lane"],
 foreign:["A foreign student asked what to recite during the wai khru","The teacher has tourists say \"sawasdee krub\" before every class","A Japanese student has stayed for three weeks straight"],
 kids:["The kids' class is so loud the shop next door asked them to keep it down","A primary-school kid kicked the pad so hard the coach turned to look","Mums waiting for their kids' class have started their own little market"],
 fight:["Branch fighters fought at temple fairs three nights in a row","The coach drove the fighters to a ring in another district"],
 save:["The manager switched off half the fans to save on electricity","Torn bags get stitched up instead of replaced"],
 any:["The coach lost to a cat sleeping on the ring and had to train in the car park","A new kid wore the gloves on the wrong hands all week. Nobody dared to say","The big gym fan broke mid-class. Everyone is drenched in sweat",
  "Someone left a rooster behind the camp. It crows at four every morning","A student lost eight kilos and brought snacks for the whole camp","Heavy rain. The gym roof leaks over a corner of the ring",
  "A parent came to say thanks: their kid quit gaming to come to Muay Thai","The rice shop in front of the camp added a \"boxer's lunch box\" to the menu","A letter fell off the camp sign and people misread the name all week","Power cut on the whole lane. Training by phone torchlight"],
 north:["Cold mornings now. The coach boils ginger tea for everyone","The neighbours invited everyone to help at the temple's Poi Luang festival","A student brought sai ua sausage for the whole camp"],
 isan:["The mor lam from the temple fair next door is so loud you can punch to the beat","Heavy rain turned the rice field behind the camp into a pond","Villagers bring sticky rice and grilled chicken for the whole camp"],
 central:["A monkey from the old temple towers stole a roll of hand wraps","Tourists take photos at the gate and ask to try kicking a pad","A long-tail boat roars past in the middle of class"],
 south:["The sea wind blew so hard the camp sign is crooked","A foreign student got so sunburnt they had to skip class","Fishermen bring grilled squid for the whole camp"],
 win:["{f} won by KO in round two. The whole market talked about it all week","{f} won a lopsided decision at the temple-fair ring","{f} won her first bout at an out-of-province ring"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"The staff";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"Request: new training gear",b:`${mn} writes that several bags and kick pads are torn, and asks to buy new ones for ${fmt(amt)} If we don't, the fighters and students will complain for sure.`,o:[["ok",`Approve ${fmt(amt)}`,amt],["no","Decline. Use the old gear for now",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"Few people know the branch yet",b:`${mn} says people around there barely know there's a Sirichai branch in ${nm} A visit or live stream from one of the main camp's fighters would help a lot`,o:[["live","We'll bring the girls to visit soon (the next visit boosts reputation more than usual)",0],["no","Not now",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn} asks for a raise`,b:`${mn} has worked at the branch for half a year and asks for a 20% raise, mentioning that other camps have approached them`,o:[["ok",`Raise it (+${fmt(Math.round(mgr.wage*.2/100)*100)}/wk)`,0],["no","Sorry, I can't raise it right now",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`A local camp wants ${brName(best,B.r)}`,b:`A big camp in ${nm} is courting ${brName(best,B.r)}, the branch's best fighter, offering us ฿30,000. Or we can pay her a bonus to stay`,o:[["keep","Pay a ฿20,000 bonus to keep her",20000],["let","Let her go and take ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"Storm damage to the gym roof",b:`Last night's storm tore the gym roof at the branch in ${nm} half off. Urgent repairs cost ${fmt(40000)} or leave it for now, but some students will probably leave`,o:[["ok",`Repair it now ${fmt(40000)}`,40000],["no","Leave it for now",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`Sirichai camp, branch: ${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="This branch is closed";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="Approved. Everyone at the branch is happy";brLog(B,"New training gear arrived. The whole camp is excited","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="No new gear. The branch staff grumble a little";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="The branch is waiting for the girls from the main camp";}else{B.rep=Math.max(0,B.rep-1);res="The branch will find students on its own";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`Raised the pay. ${brName(mgr,B.r)} is staying on happily`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)} quit to join another camp`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)} grumbled a little but is staying`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="Paid the bonus. She stays with the branch";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`Let her go and received a fee of ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}, a kid raised at the Sirichai camp, joined the branch as a fighter`,"good");res=`Send ${D.nm} to the branch: ${RG[r].name}`;m.done=true;m.res=res;return true;}
    if(B2){res="That branch's fighters' dorm is full. She keeps studying at the main camp for now";}else res=`${D.nm||""} keeps studying at the main camp`;}
  else if(t==="storm"){if(k==="ok"){res="The roof is fixed";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="Not repaired yet. Some students left";brLog(B,"The roof leaked after the storm and many students left","bad");}}
  m.done=true;m.res=res||"Noted";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`Send to the branch: ${RG[r].name}${room?"":" (dorm full)"}`,0];}).concat([["no","Keep studying at the main camp for now",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"Coach Daeng",title:`${nm} wants to be a fighter`,
    body:`${nm} has taken courses at our camp for ${yrs} years. Now she's old enough to fight for real, and told the coach she wants to be a Sirichai fighter.

She's not as skilled as the fighters we hire, but she costs half the wage and loves our camp. Which branch should she go to?`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)} Win the provincial championship ${D?D.name:""}! The main camp's reputation rose too`,"good");
    addMail(G,{kind:"letter",from:`Sirichai camp, branch: ${RG[B.r].name}`,title:`${brName(F,B.r)} won the provincial title of ${D?D.name:""}`,body:`Good news from the branch: ${RG[B.r].name}! ${brName(F,B.r)}, a fighter of the branch, won the provincial championship of ${D?D.name:""} this year

The whole province knows the Sirichai name now · branch reputation +8 · main camp reputation +1`});}
  else brLog(B,`${brName(F,B.r)} went for the provincial title of ${D?D.name:""} lost in the final. Next year, then`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "No branch manager yet · hire one to set 2 orders";
  if(!brStaff(B,"teacher"))return "No class teacher yet · hire one and more students will come";
  if(!brStaff(B,"coach"))return "No coach yet · hire one and fighters will apply";
  if(B.dem>brCap(B)&&need("class"))return "More students want in than fit · expand the class yard for more fees";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "Dorm full · build more rooms for more fighters";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "Losing money two months running · try the \"Cut costs\" or \"Cheap kids' classes\" order";
  if(!(B.ord||[]).some(Boolean))return "No orders set · set them and the branch runs them every week";
  return "Nothing to do this month · let the branch run.";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"Empty";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ Branch: ${RG[r].name} · ${Lc.n} ━━`,
      `Money: in ${fmt(M.inc)} · paid ${fmt(M.out)} · ${net>=0?"profit":"loss"} ${fmt(Math.abs(net))}${prev?` (last month ${fmt(prev.inc-prev.out)})`:""}`,
      `Tuition: ${B.stu}/${brCap(B)} · fame ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · morale ${Math.round(B.mood)}`,
      `Fighters: ${F.length}/${brDorm(B)} · this month won ${M.w} lost ${M.l}${best?` · best: ${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · hurt: ${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `Staff: manager ${st("mgr")} · coach ${st("coach")} · class teacher ${st("teacher")}`,
      `Buildings: ${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `Orders: ${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"Not set"}`,
      ...(news.length?["This month's news:",...news]:[]),
      `Tip: ${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"Sirichai · Branch office",title:`Monthly branch report · ${tot>=0?"profit":"loss"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`

All branches this month: ${tot>=0?"profit":"loss"} ${fmt(Math.abs(tot))} · open a branch in Camp ▸ Business ▸ Branches`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ} promised to show you land for a Sirichai branch in ${RG[r].name}. The car tours the area all day.`},
   {...me,t:r==="north"?"I've looked at three places. Each one's good in its own way. You choose, Manager.":r==="isan"?"I've found three places for you. Each one's good in its own way.":r==="south"?"Three places to see. Each one's good in its own way.":"I've picked out three places. Each one is good in its own way."},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"In the evening everyone eats together, the three spots marked on a map in the middle of the table. Pick a site in Camp ▸ Branches."}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g} goes live from the branch gate, and the neighbourhood kids pack the lane.`],["g","Hi everyone! Today we're visiting the Sirichai branch in ${RG[B.r].name}!"],["nar","The viewer count keeps climbing until the manager has to hand out sign-up forms at the gate."]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`A primary-school kid challenges ${g} to a pad-kicking contest`],["g","Come on! If you kick harder than me, ice cream's on me for the whole class."],["nar",`${g} kicks softly on purpose and lets the kid win. The whole class runs off to the ice-cream shop.`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"The manager takes everyone for khao soi at the famous shop in front of the camp.":B.r==="isan"?"The villagers bring papaya salad with fermented fish and grilled chicken to welcome everyone.":B.r==="south"?"The manager takes everyone for southern curry noodles, so hot their ears ring.":"The manager takes everyone for boat noodles by the river."],["g","So good… but so spicy! Another glass of water, please!"],["nar","The whole table bursts out laughing."]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`The branch coach asks ${g} to demonstrate a move for the branch fighters`],["g","Put your weight on the back leg for this one. Follow me slowly first."],["nar","The branch fighters watch without blinking, then practise it until dark."]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","Heavy rain knocks out the power to the whole camp."],["g","It's fine, we can train by torchlight. Just like when our camp was starting out."],["nar","The whole camp turns on their phone torches and trains until the rain stops."]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`In the evening, ${g} suggests a walk around the branch`],["g","I never thought Grandpa's little camp would have a branch this far away."],["g","…Thanks for bringing me along."]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g} and the manager travel to visit the Sirichai branch: ${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name} and the manager visited the branch. Everyone there was thrilled`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>Branches</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>Branches</h3>
   <p class="meta">Sirichai camps in other regions. They run themselves with the staff you hire and the orders you set · no weekly chores · a report arrives in the mailbox every month</p>${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">Open a branch: ${RG[r].name}</div><div class="meta">${RG[r].champ} will show you three plots · land ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">See the land</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">Finish a region's story (📜 on the Four Regions tab) and its champion will invite you to open a branch</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · finish that region's story first (📜 on the Four Regions tab)</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>Choose a plot: ${RG[r].name}</b> · you can't move once chosen</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">Special price · this land comes from the story the camp helped with</div>`:""}<div class="meta">Would-be students: ${l.dem>=1.3?"many":l.dem>=.9?"some":"few"} · upkeep ${l.up>=1.3?"pricey":l.up>=.9?"average":"cheap"} · class yard up to level ${l.cap.class} · fighters' dorm up to level ${l.cap.dorm}${l.tour>=1.2?" · lots of tourists":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>Buy ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">Later</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">Branch: ${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">Branch reputation <b>${Math.round(B.rep)}</b> · morale <b>${Math.round(B.mood)}</b> · students <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?" (more want to join)":""} · fighters <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">Last week: in ${fmt(x.inc||0)} · paid ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 Visit with the girls ${fmt(BR_VISIT_COST)}`:`Visit again in ${BR_VISIT_GAP-(now-B.lastVisit)} weeks`}</button>${B.wantLive?` <span class="pill">The branch is waiting for a live stream</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>Who comes along?</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">Cancel</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","Overview"],["people","Staff"],["ord","Orders"],["log","Log"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>Buildings</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">Max</span>"}</div>`;}).join("")}</div>
      <p class="meta">This plot allows the levels shown · invested so far ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>Last week's money</h3>
      <div class="kv-row"><span>Fees ${B.stu} × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>Branch fighters' purses</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>Staff and fighter wages</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>Branch upkeep ${x.ords?" + orders":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 Provincial champions: ${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} year ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">Monthly: ${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>Branch staff</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">vacant</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""} wage ${fmt(s.wage)}/wk`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">Let go</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"Find someone new":"Hire"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · wage ${fmt(c.wage)}/week</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>Hire (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">No new applicants yet. Check back in a few weeks</p>`}<p class="meta">New applicants every 4 weeks · the more famous the main camp, the better the applicants</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>Branch fighters ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">Camp kid</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">Hurt ${f.inj} more weeks</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"The coach is looking for fighters":"Build the fighters' dorm first so fighters can live here"):"Hire a coach first. The coach will find fighters for the branch"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>Camp orders</h3><p class="meta">The branch follows them every week · full effect in 6 weeks</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">Slot ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">effect ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">Not set</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">Clear</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>Branch log</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>Year ${Math.ceil(l.w/52)} week ${((l.w-1)%52)+1}</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">Nothing has happened yet</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("level");save();toast(`Opened the Sirichai camp branch: ${RG[d.v].name} · hire staff and set orders now`);}else toast("Not enough money");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("level");save();}else toast("Not enough money");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("Hired");}else toast("Not enough money");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("You can't visit yet");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}
if(typeof module!=="undefined")module.exports={BR_LOC,BR_FAC,BR_ORD,brBuy,brTick,brWeekly};

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`Students: ${l*10} fighters in camp`:"Not built yet",ring:l=>l?`Win more easily · fame grows faster (level ${l})`:"Not built yet",yard:l=>l?`Fighters improve faster (level ${l})`:"Not built yet",dorm:l=>l?`Fighters housed: ${l*2} fighters in camp`:"Not built yet"};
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
  return `<section class="px card cpane on brpage"><h3>Branches ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>Branch: ${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">Fighters ${(B.fighters||[]).length} · ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/week</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ Open a branch in ${RG[r].name}</b><span class="meta">${RG[r].champ} will show you the land</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"Finish a region's story and its champion will invite you to open a branch":"🔒 Branches open after winning the Naka final"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> level ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>Now</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>Level ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:"<span class=\"pill green\">Max</span>"}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">No fighters yet</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="Branch camp in ${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>Fame</small><b>${Math.round(B.rep)}</b></div><div><small>Students</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>Fighters</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>Per week</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 Visit with the girls ${fmt(BR_VISIT_COST)}`:`Visit again in ${BR_VISIT_GAP-(now-B.lastVisit)} weeks`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">Cancel</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","Buildings"],["staff","People"],["fighters","Fighters"],["money","Money"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"New! Branch camps",d:`The Naka final is won and Sirichai is famous nationwide · the champions' families you helped have land waiting (${L.map(r=>RG[r].name).join(" · ")}) · branches run themselves with the people you hire, and report by letter every month`,res:"Go see the land in Camp ▸ Business ▸ Branches"};};
