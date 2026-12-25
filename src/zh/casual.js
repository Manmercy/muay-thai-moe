/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah","pailin","prod_B"];
/* v1.91.366 (Man): every fighter trains at her own camp — some poor, some rich. In a one-year run the camp only sets the start:
   cash, debt and one small edge. v1.91.412 (Man): she signs a one-year contract with Red Line Gym, run by your friend Chomphu, who pulls you in as manager; her home camp is where she comes from and what she fights for. */
const QGYM="红线拳馆";
const QP_CAMP={kati:{n:"诗里猜拳馆",at:"清迈",w:0,cash:40000,debt:30000,edge:"斗志 +1.5",fx:f=>{f.a.comp+=1.5;}},
 mali:{n:"栋萨的海边拳馆",at:"素叻他尼",w:0,cash:35000,debt:0,edge:"耐力 +1.5",fx:f=>{f.a.stamina+=1.5;}},
 fah:{n:"屏河边的排屋拳馆",at:"清迈",w:1,cash:70000,debt:0,edge:"力量 +1",fx:f=>{f.a.power+=1;}},
 ploy:{n:"学校体育馆里的拳馆",at:"呵叻",w:1,cash:70000,debt:0,edge:"抗打 +1",fx:f=>{f.a.dur+=1;}},
 rin:{n:"镇上的拳馆",at:"曼谷",w:2,cash:110000,debt:0,edge:"机智 +1",fx:f=>{f.a.iq+=1;}},
 prod_B:{n:"黄金虎拳馆",at:"清迈",w:3,cash:160000,debt:0,edge:"从等级2开始",fx:f=>{f.lvl=2;}},
 pailin:{n:"维克特拳馆",at:"曼谷",w:4,cash:220000,debt:0,edge:"速度 +1 · 以较低的士气开始",fx:f=>{f.a.speed+=1;f.morale=60;}}};
const QP_WEALTH=["穷拳馆","普通","小康","有钱的拳馆","最有钱"];
const qpName=id=>(typeof CANON!=="undefined"&&CANON[id]&&CANON[id]["name"])||{pailin:"派琳",prod_B:"白钰"}[id]||id;
/* Pailin and Baiyok only join later in Story Mode — make them here for a Quick run */
function casEnsure(G){if(!G.F.pailin&&typeof VECTOR_SPEC!=="undefined"){const f=G.F.pailin=baseFighter("pailin",VECTOR_SPEC.pailin);f.name="派琳";f.full="派琳";f.sprite="pailin";f.met=true;}
  if(!G.F.prod_B&&typeof makeProdigy==="function"){G.prodigy=G.prodigy||{};delete G.prodigy.B;const f=makeProdigy(G,"B","fah");f.sprite="baiyok";f.full="白钰 · 黄金虎";}
  syncFighterAges(G);return G;}
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"出拳快，脚步也快，斗志绝不退缩",mali:"漂亮的踢腿，灵活的步法，耐力不会断",rin:"先拟战术再反击，防守很稳",ploy:"膝撞沉重，擅长箍颈，什么拳都扛得住",fah:"猛烈的肘和沉重的拳，越痛越强",pailin:"什么武器都会用，反击精准，珀洛伊的姐姐",prod_B:"准确数着节奏反击，像机器一样冷静"}; /* v1.91.364: matched to their real stats */
const casualOn=G=>!!(G&&G.casual);
const casualSave=()=>{try{return loadSlot(CASUAL_SLOT);}catch(e){return null;}};
function casScale(f,target){const o=ovr(f.a);if(!o)return;const k=target/o;for(const [a] of ATTRS)f.a[a]=clamp(f.a[a]*k,1,20);}
/* v1.91.384: the fight engine favours fast punch/kick styles at this level (bot sims: Kati 69%, Rin 79% vs their local field, Ploy 20%, Fah 24%, Golden Tiger 43%).
   In Quick Mode every pick should start with a fair chance (~60–67%), so the clinch/elbow fighters get a head start. Story Mode is untouched. */
const QP_START={ploy:2.7,fah:1.5,prod_B:2,pailin:2.25};
/* v1.91.401: active play time of a Quick run — counts only while the page is visible and the player touched it in the last 90 s */
let qLastIn=Date.now();if(typeof document!=="undefined"){["pointerdown","keydown"].forEach(t=>document.addEventListener(t,()=>{qLastIn=Date.now();},{passive:true,capture:true}));
  setInterval(()=>{try{if(typeof G!=="undefined"&&G&&G.casual&&!G.ended&&document.visibilityState==="visible"&&Date.now()-qLastIn<90000)G.casual.ms=(G.casual.ms||0)+15000;}catch(e){}},15000);}
function casualSetup(G,pick){try{window.MTM_STATS&&MTM_STATS.track("quick_start",{girl:pick});}catch(e){}casEnsure(G);const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2),C=QP_CAMP[pick]||QP_CAMP.kati;
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;me.lab=false;me.indie=false;casScale(me,8.4);C.fx(me);{const bo=QP_START[pick]||0;if(bo)for(const k in me.a)me.a[k]+=bo;}me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now(),camp:C.n,campAt:C.at};qLegacyApply(G,me);G.cash=C.cash;G.debt=C.debt;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={pailin:"在维克特，什么都用数字来测量。今年，我不戴研究室的智能手表，改戴父亲的手表练习。我想知道，由人来带的选手，能走到哪里。请多指教",prod_B:"目标已经写进笔记本了。新的经理一位，一年，腰带一条……请多指教",kati:"我长大的诗里猜拳馆，还没有结束。今年在这里练习，就是为了证明这件事。请多指教，经理！",
 mali:"茉莉是从猜也的海边拳馆来的，来到北部，是这辈子走最远的一次～。今年，茉莉想用奖金付奶奶的医药费，请给茉莉一条腰带！",
 rin:"今年夺冠的概率，我估计是31%……不高。不过，如果经理愿意帮忙，这个数字应该会动",
 ploy:"我是在爸当体育老师的学校体育馆长大的，从小，爸就一直帮我计时。他说今年每一场比赛都会开车来看。至少一次，我想让他在我赢的时候按停秒表",
 fah:"珐的拳馆，是奶奶家隔壁的排屋啦，虽然有点小……没关系！今年珐要让整个清迈，都记住我们拳馆的名字！"};
const CAS_MID={pailin:"半年过去了。研究室每天早上都寄图表来，有时候，我开始会偷偷关掉",prod_B:"一半了。练习中打出的拳我都在数，一万两千三百一十拳",kati:"走到一半了呢，脚还没问题，心更没问题！",
 mali:"已经半年了啊～。到现在为止的比赛酬劳，茉莉全部都寄给奶奶了哦",
 rin:"比计划晚了两个星期……不过，我的31%也上升了，就算平手吧",
 ploy:"一半了呢。爸把我的练习时间，每天都写在跟十五岁时同一本的笔记本上……我偷看了，别跟爸说哦",
 fah:"已经半年了！奶奶每场比赛都会打电话来问结果。下半年，珐绝对不会再让她听到“输了”！"};
const CAS_WIN={pailin:"这条腰带，研究室的任何数字都没有预测到……谢谢你相信我",prod_B:"府冠军，一条……现在就想画下来，可是，手抖得太厉害了",kati:"真的只用一年就……我和经理，做到了！",
 mali:"妈妈～，茉莉拿到腰带了！奖金一半寄回家，剩下的一半，请全馆的人吃椰香饼～",
 rin:"今年的记录，我会整本留下来……第一页写着“经理”",
 ploy:"用一年就让我当上冠军，经理，你不简单呢",
 fah:"珐就说吧，珐最强！……虽然，也是托经理的福啦，一点点而已"};
const CAS_LOSE={pailin:"今年没有达到。不过，我知道了，有人在旁边一起练习，有多么不一样",prod_B:"没有达到目标。今年的笔记本，我要从头再来一次……明年，也希望你在",kati:"今年不是我们的一年。不过，我不会放弃，明年再来一次！",
 mali:"好可惜哦～。不过今年，茉莉过得好开心，经理，谢谢你",
 rin:"今年的数据齐了。如果有明年，我已经知道该改哪里了",
 ploy:"输了就是输了……不过，在这里练习，我不后悔",
 fah:"珐没有哭哦！……只是眼睛进沙子而已！明年一定要讨回来！"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
const qcHome=G=>{const p=casPick(G);return p==="kati"?"gymdusk":QC_BG[p]||"gym";};
/* v1.91.412 (Man): she trains at Chomphu's Red Line Gym; the room gets nicer at 5 and 12 upgrades (painted art for now, pixel room later) */
const qGymLv=G=>{const t=typeof qfTotal==="function"?qfTotal(G):0;return t>=12?3:t>=5?2:1;};
const qcKey=G=>"qgym"+qGymLv(G);
if(typeof BGIMG!=="undefined")Object.assign(BGIMG,{qgym1:"bg_qgym_1.webp",qgym2:"bg_qgym_2.webp",qgym3:"bg_qgym_3.webp",qroom1:"qgym/bg_qgym_room.webp",qroom2:"qgym/bg_qgym_room_2.webp",qroom3:"qgym/bg_qgym_room_3.webp",qroom1n:"qgym/bg_qgym_room_night.webp",qroom2n:"qgym/bg_qgym_room_2_night.webp",qroom3n:"qgym/bg_qgym_room_3_night.webp"}); /* (Man: "the pixel room is too contrasty behind the portraits"): scenes use the soft painted gym, the gym tab keeps the pixel room */ /* v1.91.413: pixel room (Codex), same scale as the Sirichai gym */
/* v1.91.413 (Man: "a gym picture like the camp, pixel people walking around, equipment upgrades with it"): the room is 640×360 art pixels;
   each upgrade level adds its own piece at the spot from Codex's manifest [file, w, h, x, y, anchor]. Bags come with the training gear. */
/* v1.91.413b (Man: "the things in the room look messy"): laid out in three depth rows so nothing piles up —
   back wall (shelf, kitchen, TV), middle (ring under the bags), front corners (conditioning left, recovery and sauna right); front pieces sit over the people */
const QRA={gear:[[140,110],[140,130],[150,130],[160,140],[170,150]].map(([w,h],i)=>[`gear_${i+1}`,w,h,88,262,"b"]),
 lights:[[640,40],[640,44],[640,48]].map(([w,h],i)=>[`lights_${i+1}`,w,h,0,4,"tl"]),
 hill:[[120,80],[140,100],[150,110]].map(([w,h],i)=>[`hill_${i+1}`,w,h,78,354,"b"]),
 sauna:[[70,110],[80,120]].map(([w,h],i)=>[`sauna_${i+1}`,w,h,600,356,"b"]),
 recovery:[[110,70],[120,80],[130,100],[140,110]].map(([w,h],i)=>[`recovery_${i+1}`,w,h,476,356,"b"]),
 kitchen:[[100,90],[110,100]].map(([w,h],i)=>[`kitchen_${i+1}`,w,h,222,260,"b"]),
 video:[[70,50,548,258],[90,60,88,108],[110,70,88,108]].map(([w,h,x,y],i)=>[`video_${i+1}`,w,h,x,y,"b"]),
 ring:[[220,70],[240,110],[260,130]].map(([w,h],i)=>[`ring_${i+1}`,w,h,512,300,"b"])};
const QRA_BAGS=[[["bag_1",330]],[["bag_1",300],["bag_2",360]],[["bag_3",300],["bag_3",360]],[["bag_4",330]],[["bag_5",280],["bag_5",330],["bag_5",380]]],QRA_BAG_Y=136; /* (Man: "how do you punch a bag hanging up there?") bags hang to chest height on a chain from the beam, over open floor */
const QRA_ORDER=["lights","video","gear","kitchen","ring","sauna","hill","recovery"]; /* back to front */
/* v1.91.413c (Man: "Codex's pixel art is clean, why does it look messy in the game?"): the pieces are now cut from Codex's full-size originals and drawn smooth-scaled; this is where each one sits inside its manifest box [boxW, boxH, x0, y0, x1, y1] */
const QRA_BOX={"gear_1":[140,110,10,0,128,110],"gear_2":[140,130,6,0,134,130],"gear_3":[150,130,28,0,122,130],"gear_4":[160,140,4,0,154,140],"gear_5":[170,150,22,0,146,150],"bag_1":[50,130,6,0,42,128],"bag_2":[50,130,6,0,42,128],"bag_3":[50,130,6,0,42,128],"bag_4":[50,130,2,0,46,88],"bag_5":[50,130,6,0,44,128],"hill_1":[120,80,2,24,118,80],"hill_2":[140,100,22,0,118,100],"hill_3":[150,110,2,26,148,110],"recovery_1":[110,70,2,30,108,70],"recovery_2":[120,80,14,0,104,80],"recovery_3":[130,100,2,42,128,100],"recovery_4":[140,110,2,54,138,110],"kitchen_1":[100,90,2,34,98,90],"kitchen_2":[110,100,2,26,108,100],"sauna_1":[70,110,2,0,68,110],"sauna_2":[80,120,2,2,78,120],"video_1":[70,50,18,0,50,50],"video_2":[90,60,2,2,88,60],"video_3":[110,70,2,22,108,70],"ring_1":[220,70,2,20,218,70],"ring_2":[240,110,2,2,238,110],"ring_3":[260,130,2,8,258,130]};
function qNight(){const h=new Date().getHours();return h>=18||h<6;}
function qRoomArt(f){const F=G.fac||{},pc=(x,W)=>(x/W*100).toFixed(2)+"%";
  const piece=([n,w,h,x,y,an],cls)=>{const B=QRA_BOX[n];let l=an==="tl"?x:x-w/2,t=an==="b"?y-h:y,ww=w;if(B){l=x-B[0]/2+B[2];t=(an==="b"?y-B[1]:y)+B[3];ww=B[4]-B[2];}const front=an==="b"&&y>=340;return `<img class="qra-p ${cls||""}${front?" front":""}" src="${ASSET}qgym/${n}.webp" alt="" style="left:${pc(l,640)};top:${pc(t,360)};width:${pc(ww,640)}">`;};
  let L="";for(const k of QRA_ORDER){const lv=F[k==="gear"?"gym":k]||0;if(!lv)continue;const r=QRA[k][Math.min(lv,QRA[k].length)-1];L+=piece(r);
    if(k==="gear")for(const [n,x] of QRA_BAGS[Math.min(lv,5)-1])L+=`<i class="qra-chain" style="left:${pc(x,640)};top:${pc(44,360)};height:${pc(QRA_BAG_Y-44+4,360)}"></i>`+piece([n,50,130,x,QRA_BAG_Y,"t"],"bag");
    if(k==="lights"&&lv>=2)L+=piece(["lights_glow",640,40,0,269,"tl"],"glow");}
  const nt=qNight();/* v1.91.431 (Man: night = same room, dark outside): 18:00–05:59 on the player's clock the windows go dark and the lamps glow */
  return `<div class="qra${nt?" night":""}" style="background-image:url(${ASSET}${BGIMG["qroom"+qGymLv(G)+(nt?"n":"")]})">${L}
   <div class="qra-coach" aria-hidden="true"><i></i></div>
   <canvas class="qra-me" width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>`;}
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>`${casName(G,id)}，来自${(G.F[id]||{}).gymName||"别家拳馆"}`);return [
 {n:"nar",bg:qcKey(G),t:`快速模式 · 凌晨一点的电话声。大学时代的老朋友莲雾，刚开了一间小小的拳馆，叫${QGYM}，在清迈`},
 {n:"coach",f:"happy",t:`拳馆的第一位选手，我已经签下来了，整整一年。不过还没有经理……你，很闲吧？`},
 {n:"coach",t:`${casName(G,p)}来自${G.casual.camp} ${G.casual.campAt} 老家的拳馆托我们照顾一年，今年在${QGYM}练习，用自己拳馆的名义出赛`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"我们的工作，就是锻炼这孩子。每个星期选一种练习，左边是武器，右边是体能、赛前准备和休息。不改的话，就会继续上次的练习"},
 {n:"coach",t:"比赛大约三个星期一次，由拳馆安排，可以在“下一场比赛”的卡片上看到。疲劳条也要注意，超过七十就容易受伤"},
 {n:"coach",t:`四关目标在训练画面最上面，哪一关没过，工作就到此为止，最后一关是第49周的府冠军${R.length?` 同级别的对手是 ${R.join(" 和 ")}`:""}`},
 {n:p,f:"flustered",l:"train",t:"……那，开始练习吧！"}];}
function casualMidSteps(G){const p=casPick(G),cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;return [
 {n:"coach",bg:qcKey(G),t:`半年了，${casName(G,p)}已经赢了 ${w} 场，输了 ${l} 场，再过二十几个星期就是决赛`},
 {n:p,f:"happy",l:"train",t:CAS_MID[p]},
 {n:"nar",t:"练习到一半，莲雾的电话响了，她走到房间角落去接"},
 {n:"coach",f:"angry",t:"喂……知道啦，防守要举高，不用每次都说……吃过了啦，不用担心"},
 {n:"coach",f:"happy",t:"没什么，一个啰嗦的老人家。回去练习吧"}];}
function casualQualSteps(G){const p=casPick(G),inS=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);return [
 {n:"coach",bg:"hall",t:inS?`县大赛结果公布！${casName(G,p)}打进四强了，第44周打半决赛，再赢一场，就能争府冠军！`:"今年的县赛，没能进四强……不过，到年底还有比赛！"},
 {n:p,f:inS?"happy":"sad",l:"train",t:inS?"还有两场……只有两场！":"还没结束！剩下的比赛，全力去打！"}];}
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...(G.finalists.A||[]),...(G.finalists.B||[])].includes(p),semi=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?qGoals(G)[G.casual.fail]:null;
  if(G.casual&&!G.casual.legacyDone)qLegacyAdd(G,champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth");
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth",title=champ?"一年拿下府冠军！":miss?`未达目标：${miss.t}`:fin?"府赛亚军":semi?"打进半决赛":"培养的第一年";
  return {key,title,steps:[
   {n:"nar",bg:qcKey(G),t:`这一年的${casName(G,p)}，地点 ${QGYM}：出赛 ${w+l} 场，胜 ${w} 负 ${l}`},
   {n:p,f:champ?"happy":"sad",l:"casual",t:(champ?CAS_WIN:CAS_LOSE)[p]},
   {n:"coach",t:champ?"一年的合约，一条腰带。刚开张的拳馆，哪里还有这么好运的？":"一年不够。不是丢脸的事，因为泰拳，看的是有没有继续练下去"},
   {n:"coach",f:"happy",t:"合约结束了呢……不过明年，还有一个孩子在等合约，你还有空吧，经理？"},
   ...(G.casual&&G.casual.legacyDone?[{n:"nar",t:`今年的回忆：${ATTR_LABEL[G.casual.legacyDone.top]||""} +${G.casual.legacyDone.g} 会带给下一轮的选手`}]:[]),
   {n:"nar",t:"— 快速模式 完 · 可以培养别的选手，或到剧情模式体验主线 —"}]};}
if(typeof EVENTS!=="undefined"){EVENTS.push(
 {id:"cas_mid",casual:true,pri:60,look:"train",bg:"gym",when:G=>casualOn(G)&&G.week>=26&&G.week<=30,steps:[{inject:G=>casualMidSteps(G)}]},
 {id:"cas_qual",casual:true,pri:80,look:"fight",bg:"hall",when:G=>casualOn(G)&&G.week>=41&&G.week<=44,steps:[{inject:G=>casualQualSteps(G)}]});
 for(const id of ["semi_result","champ_parade"]){const e=EVENTS.find(x=>x.id===id);if(e)e.casual=true;}}

/* ---- title menu: the 2.5D picker (v1.91.364, Man) ----
   three on stage at a time: the one in the middle in full colour, half-body, tilting with your finger; her neighbours as dark
   silhouettes behind her. Swipe, tap the arrows or the silhouettes, or use the arrow keys. Stats come from her real numbers. */
const QP_STATS=[["punch","拳"],["kick","腿"],["knee","膝"],["elbow","肘"],["clinch","箍颈"],["speed","速度"]];
let QP_A=null;
function qpStats(){if(QP_A)return QP_A;try{const g=newGame({seed:1});casEnsure(g);QP_A=Object.fromEntries(CASUAL_IDS.map(id=>[id,{a:{...g.F[id].a},style:styleOf(g.F[id].a)}]));}catch(e){QP_A={};}return QP_A;}
const qpIdx=()=>((UI.casIdx|0)%CASUAL_IDS.length+CASUAL_IDS.length)%CASUAL_IDS.length;
const qpArt=id=>`${ASSET}${id==="prod_B"?"npc_baiyok_black":id}_fight_happy.webp`.replace("npc_baiyok_black_fight_happy","npc_baiyok_black_happy");
const QP_COL={kati:"#d9373b",mali:"#2f6fdc",rin:"#2f9a5a",ploy:"#7b3fbf",fah:"#c98d0e",pailin:"#3b2a6b",prod_B:"#1f1f24"};
/* Umamusume-style letter grades from the 1–20 stat */
const qpApt=r=>r>=1.3?"S":r>=1.17?"A":r>=1.06?"B":r>=.95?"C":r>=.85?"D":r>=.75?"E":"G";
const qpGrade=v=>v>=16?"S":v>=13.5?"A":v>=11?"B":v>=9?"C":v>=7?"D":v>=5?"E":"G";
/* v1.91.367 (Man): back to the cleaner card layout, in the game's own colours. The fighters sit on a carousel you drag with a finger:
   the one in the middle is in colour, the next ones wait as silhouettes; while you drag, the info card folds down and pops back
   up for the new fighter. The arrows are plain ‹ › glyphs. Full-length figures, nothing faded. */
const QP_GAP=44; /* % of the stage width between neighbours */
function qpFigV(e){const d=Math.min(1,Math.abs(e)),o=Math.max(0,1-Math.max(0,Math.abs(e)-1));
  return {left:(50+e*QP_GAP).toFixed(2)+"%",transform:`translateX(-50%) scale(${(1-.24*d).toFixed(3)})`,filter:`brightness(${(1-d).toFixed(3)})${d>.5?" drop-shadow(0 0 1px #d9c8ff) drop-shadow(0 0 6px #9b62e099)":""}`,opacity:(o*(d>.5?.85:1)).toFixed(2),zIndex:String(3-Math.round(d*2))};}
function qpFig(k,e){const v=qpFigV(e);return `left:${v.left};transform:${v.transform};filter:${v.filter};opacity:${v.opacity};z-index:${v.zIndex}`;}
function casualHTML(){const sv=casualSave(),n=CASUAL_IDS.length,i=qpIdx(),id=CASUAL_IDS[i],S=qpStats()[id]||{a:{}},col=QP_COL[id]||"#d9373b",pop=UI.casPop;UI.casPop=false;
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ 继续 · ${esc(casName(sv,sv.casual.pick))} · 第${Math.min(sv.week,52)}周${sv.ended?" · 已结束":""}</button>`:"";
  const vals=Object.values(S.a),avg=vals.length?vals.reduce((x,y)=>x+y,0)/vals.length:1;
  const bars=QP_STATS.map(([k,t])=>{const r=(S.a[k]||0)/avg,g=qpApt(r);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,Math.max(.08,(r-.55)/.9))*100)}%"></u></i></div>`;}).join("");
  const lock=quLocked(id);
  const figs=[-2,-1,0,1,2].map(s=>{const x=CASUAL_IDS[((i+s)%n+n)%n];return `<div class="qp-fig${quLocked(x)?" lk":""}" data-s="${s}" style="${qpFig(x,s)}"><img src="${qpArt(x)}" alt="${s||quLocked(x)?"":esc(qpName(x))}" draggable="false"></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="返回">‹</button><div class="qp-title"><b>快速模式</b><small>选择选手 · 1年 1条腰带</small></div><button class="qp-hallb" data-act="qhall" aria-label="快速模式名人堂">🏆</button></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage"><div class="qp-floor"></div>${figs}
    <button class="qp-arr l" data-act="qprev" aria-label="上一位">‹</button><button class="qp-arr r" data-act="qnext" aria-label="下一位">›</button>
   </div>
   <div class="qp-card ${pop?"pop":""}">
    ${lock?`<div class="qp-name"><span class="qp-ribbon">???</span><b>???</b></div>
    <div class="qp-lock big" role="note"><b>🔒 需要先在剧情模式解锁</b><span>${QU_RULE[id].hint}</span></div>`:`<div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(qpName(id))}</b></div>
    <div class="qp-camp"><b>${QP_CAMP[id].n}</b><span>${QP_CAMP[id].at} · ${QP_WEALTH[QP_CAMP[id].w]}</span><em>${QP_CAMP[id].edge}</em></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    ${qLegacyHTML()}<div class="qp-apt">擅长</div><div class="qp-bars">${bars}</div>`}
    <div class="qp-thumbs" role="tablist" aria-label="选手">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}${quLocked(x)?" lk":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${quLocked(x)?"尚未解锁":esc(qpName(x))}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    ${lock?"":`<button class="qp-go" data-act="casualgo" data-v="${id}">培养${esc(qpName(id))} ▸</button>`}
    ${sv&&sv.casual?`<p class="qp-note">重新开始的话，之前的快速模式数据会被覆盖</p>`:""}
   </div></div>`;}
/* the carousel: p is how far you've dragged, in fighters (−1 = one to the left). Figures follow the finger; on release they glide to
   the nearest fighter, and only then the screen re-renders with her in the middle (same positions, so nothing jumps) */
function qpLay(p,glide){const st=document.getElementById("qpStage");if(!st)return;const q=st.closest(".qp");
  st.querySelectorAll(".qp-fig").forEach(el=>{const s=+el.dataset.s;el.style.transition=glide?"left .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1),filter .28s,opacity .28s":"none";Object.assign(el.style,qpFigV(s+p));});
  if(q){q.style.setProperty("--dx",p.toFixed(3));q.classList.toggle("qp-drag",Math.abs(p)>.04);}}
function qpGo(t){/* t=+1: the one on the left comes in (previous) · t=−1: the next one */
  if(qpGo.busy)return;qpGo.busy=1;const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{AU.sfx("ui");}catch(e){}const done=()=>{qpGo.busy=0;UI.casIdx=qpIdx()-t;UI.casPop=true;render();};
  if(rm){done();return;}qpLay(t,true);setTimeout(done,290);}
function qpMove(d){qpGo(-d);}
if(typeof document!=="undefined"&&!window.__qpWired2){window.__qpWired2=1;let sx=null,sy=0,p=0,on=false,w=1;
  const st=()=>document.getElementById("qpStage");
  document.addEventListener("pointerdown",e=>{const el=st();if(!el||!el.contains(e.target)||e.target.closest(".qp-arr")||qpGo.busy){sx=null;return;}sx=e.clientX;sy=e.clientY;p=0;on=false;w=el.getBoundingClientRect().width*QP_GAP/100;},{passive:true});
  document.addEventListener("pointermove",e=>{if(sx==null)return;const dx=e.clientX-sx;if(!on){if(Math.abs(dx)<8)return;if(Math.abs(e.clientY-sy)>Math.abs(dx)){sx=null;return;}on=true;}
    p=Math.max(-1,Math.min(1,dx/w));qpLay(p,false);},{passive:true});
  const end=()=>{if(sx==null)return;sx=null;if(!on)return;on=false;window.__qpSwiped=Date.now();const t=p<=-.22?-1:p>=.22?1:0;if(t)qpGo(t);else qpLay(0,true);};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
  document.addEventListener("keydown",e=>{if(!(UI.modal&&UI.modal.type==="casual"))return;if(e.key==="ArrowLeft")qpGo(1);else if(e.key==="ArrowRight")qpGo(-1);});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qnameok:d=>{const el=document.getElementById("qnamein"),v=(el&&el.value||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(!v){toast("请先取名字");el&&el.focus();return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
  try{window.MTM_STATS&&MTM_STATS.track("quick_name_set",{});}catch(e){}const M=UI.modal||{},pick=M.pick;if(M.ren){if(typeof qlbSend==="function")qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});UI.hofQ=true;UI.modal={type:"hof",back:M.back};toast("已改名");render();return;}UI.modal=null;if(pick)ACT.casualgo({v:pick});else render();},
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 quickmode:()=>{try{localStorage.setItem("mtm-quick-seen","1");}catch(e){}ACT.casualmenu();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(-1);},
 casualpick:d=>{const k=CASUAL_IDS.indexOf(d.v);if(k===qpIdx())return;UI.casIdx=k;UI.casPop=true;try{AU.sfx("ui");}catch(e){}render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  /* v1.91.500 (Man): Quick Mode has its own manager name, asked once; it is the name on the Quick board too */
  let qn="";try{qn=localStorage.getItem("mtm_qname")||"";}catch(e){}if(!qn){UI.modal={type:"qname",pick};try{AU.sfx("ui");}catch(e){}render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);return;}
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=qn;
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);qAutoBook(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:qcKey(G),look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("这个存档在这个版本打不开。资料都还在，没有消失");return;}
  G=s;UI.slot=CASUAL_SLOT;tabClaim(CASUAL_SLOT);UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});

/* ---- v1.91.368 (Man): the Quick Mode hub — one fighter, so the home screen is her training room.
   Her pixel sprite in the middle of her own camp, training menus left and right (tap one = this week's programme, confirmed),
   intensity under her, Kru Daeng's one-line tip, the next fight, and the year's checkpoints. Camp systems are hidden. ---- */
if(typeof BGIMG!=="undefined")Object.assign(BGIMG,{qc_mali:"bg_qc_mali.webp",qc_fah:"bg_qc_fah.webp",qc_ploy:"bg_qc_ploy.webp",qc_rin:"bg_qc_rin.webp",qc_baiyok:"bg_qc_baiyok.webp"});
const QC_BG={kati:"camp",mali:"qc_mali",fah:"qc_fah",ploy:"qc_ploy",rin:"qc_rin",prod_B:"qc_baiyok",pailin:"vector_lab"};
const qcBg=G=>BGIMG["qroom"+qGymLv(G)]||BGIMG.camp;
const QH_L=[["punch","拳","👊"],["kick","腿","🦶"],["knee","膝和箍颈","🦵"],["elbow","肘和内围","🦾"]];
const QH_R=[["defense","防守和反击","🛡"],["cond","体能训练","🏃"],["prep","备战","📋"],["rest","恢复","💤"]];
const QH_SHOW=[["punch","拳"],["kick","腿"],["knee","膝"],["elbow","肘"],["guard","防守"],["stamina","耐力"]];
function qhTip(G,f){const nb=nextBooking(f),wk=nb?nb.week-G.week:99;
  if(f.injury)return "受伤了，休息到好为止，现在练习只会更严重";
  if(f.fatigue>=65)return "相当累了，这个星期恢复吧，不然会受伤";
  if(wk<=1)return "比赛快到了，做赛前准备，降低负荷，练习战术";
  if(nb&&wk>=2&&wk<=3)return `还差 ${wk}第${(G.F[nb.b]||{}).name||"对手"}周对战，好好计划。还能猛练一个星期，再来准备比赛`;
  if(f.fatigue<45&&typeof twCoach==="function"){const C=twCoach(f);if(C)return `这段时间练「${PRESETS[C.p].name}」会让她更容易赢，因为${TW_WHY[C.p]}`;} /* v1.91.535: agrees with the marks on the menu */
  const top=Object.entries(f.a).filter(([k])=>["punch","kick","knee","elbow"].includes(k)).sort((x,y)=>y[1]-x[1])[0][0];
  return f.fatigue>=45?"有点累了，练轻一点也可以":`强项是${({punch:"拳",kick:"腿",knee:"膝",elbow:"肘"})[top]}，把那里磨利，再来补不足的地方`;}
/* v1.91.396: Quick Mode gets the same timing drill, once a week, for the menus that hit the bag */
function qDrillBtn(f){if(f.injury||!DRILL_ROW[f.plan.preset])return `<span class="qh-drill ph" aria-hidden="true">·</span>`; /* keeps the stage the same height, so nothing below jumps */if(f.drillWeek===gameWeek(G))return `<span class="qh-drill done">训练加成 +${Math.round((f.drillBonus||0)*100)}%</span>`;
  return `<button class="qh-drill" data-act="qdrill">🥊 用节奏练习拿加成</button>`;}

/* v1.91.409 (Man: "Quick Mode has nothing to do besides picking a menu — no dates, no gifts, no camp"):
   the story's own outing, gift and camp-upgrade screens, one row under the training. Outings and gifts also raise the run's ♥.
   Like Umamusume's Recreation, an outing is the week's free time; training still happens. */
function qLifeHTML(f){const wk=gameWeek(G),out=G.casual.outWk===wk,up=qfCanBuy(G),sp=f.sp||0;
  return `<div class="qh-life"><button class="qh-l ${out?"on":""}" data-act="qout" ${out||f.injury?"disabled":""}><span class="qh-ic" aria-hidden="true">💖</span><b>${out?"已出门":"出门玩"}</b><small>${out?"这周休息不练习":"代替这周的练习 · 士气 ♥ 大幅上升"}</small></button>
   <button class="qh-l ${sp?"nw":""}" data-act="fighter" data-id="${f.id}" data-v="skill"><span class="qh-ic" aria-hidden="true">✨</span><b>技能</b><small>${sp?`有技能点 ${sp} 点`:"查看技能树"}</small></button>
   ${(G.pets||[]).length?`<button class="qh-l" data-act="petsopen"><span class="qh-ic" aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>一起玩</small></button>`:""}
   <button class="qh-l ${up?"nw":""}" data-act="qfac"><span class="qh-ic" aria-hidden="true">🏠</span><b>强化拳馆</b><small>${up?"有钱可以强化":`已强化 ${qfTotal(G)}/${qfMaxTotal}`}</small></button></div>`;}
/* v1.91.410 (Man: "more levels for the training gear, a picture of the gym, things to build differently next run"):
   Quick Mode's own upgrade list — three paths, more levels, Quick prices. The engine already reads these facility levels.
   Prize money buys about half of it in a good run, so each run has to pick a path. The gym picture grows with the total. */
const QF=[["train","猛练系",[["gym",[11000,22000,36000,58000,86000],"所有训练效果 +10%（每级）"],["lights",[18000,40000,72000],"夜间练习，训练效果 +6%（每级）"],["hill",[14000,32000,54000],"体能训练效果 +20%，疲劳也减少（每级）"]]],
 ["body","恢复系",[["recovery",[11000,25000,47000,72000],"疲劳恢复 +5/周（每级）"],["kitchen",[14000,36000],"疲劳恢复 +2，受伤减少20%（每级）"],["sauna",[16000,36000],"疲劳恢复 +3，每周士气 +1（每级）"]]],
 ["mind","比赛运营系",[["video",[18000,43000,72000],"赛前状态 +0.8%（每级）"],["ring",[22000,47000,79000],"EXP +15%（每级），技能点累积得更快"]]]];
const qfDef=k=>{for(const [,,L] of QF)for(const r of L)if(r[0]===k)return r;return null;};
const qfTotal=G=>QF.reduce((a,[,,L])=>a+L.reduce((b,[k])=>b+(G.fac[k]||0),0),0);
const qfMaxTotal=QF.reduce((a,[,,L])=>a+L.reduce((b,r)=>b+r[1].length,0),0);
const qfCanBuy=G=>QF.some(([,,L])=>L.some(([k,c])=>(G.fac[k]||0)<c.length&&G.cash>=c[G.fac[k]||0]));
function qfacHTML(){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">最高</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `<h2>强化拳馆</h2>${qfBody(true)}<div class="mfoot"><button class="btn primary" data-act="closeModal">完成</button></div>`;}
function qfBody(pic){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">最高</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `${pic?`<div class="qf-gym" style="background-image:linear-gradient(180deg,rgba(20,16,32,0) 40%,rgba(20,16,32,.92)),url(${ASSET}bg_qgym_${gl}.webp)"><b>训练场 Lv.${gl}</b><small>${nx?`再强化 ${nx-t}级，训练场就会改头换面`:"训练场已是最佳状态"} · 已强化 ${t}/${qfMaxTotal}</small></div>`:""}
   ${pic?`<p class="meta">目前资金 <b class="goldt">${fmt(G.cash)}</b> · 来自比赛奖金和选拔赛。一轮的钱不够强化全部，请选适合你选手的系统</p>`:`<p class="meta">有 <b class="goldt">${fmt(G.cash)}</b>，来自奖金 · 一轮强化不完全部，请选适合她的系统</p>`}
   ${QF.map(([id,nm,L])=>`<div class="qf-g"><h3>${nm}</h3><div class="qf">${L.map(row).join("")}</div></div>`).join("")}`;}

/* v1.91.410 (Man: "maybe one pet, picked mid-year"): week 24–28, three strays turn up at the camp; she keeps the one you pick.
   It is the story's own pet (window, play, weekly passive); Quick Mode just gets one. */
const QPET_OPT=[["cat","橘猫","每周士气上升"],["dog","混种狗","每周疲劳减少"],["rooster","斗鸡","训练效果稍微提升"]];
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qpet",casual:true,pri:57,look:"casual",bg:"gym",when:G=>casualOn(G)&&G.week>=24&&G.week<=28&&G.casual&&G.casual.fail==null&&!(G.pets||[]).length,
 steps:[{inject:G=>{const p=casPick(G),nm=casName(G,p);return [
  {n:"nar",bg:qcKey(G),t:`星期一早上，拳馆门前睡着三只迷路的动物：一只橘猫、一只混种狗，和一只斗鸡`},
  {n:p,f:"happy",l:"casual",t:`经理！可以养一只吗，${nm}会自己照顾的！`},
  {n:"coach",t:"只能养一只哦，我们拳馆的饭可没有多到有剩。自己选吧"},
  {choice:QPET_OPT.map(([k,label,eff])=>({t:`${label} (${eff})`,then:[{inject:G2=>{adoptPet(G2,k,PET_NAMES[k][0]);try{window.MTM_STATS&&MTM_STATS.track("quick_pet",{pet:k,girl:casPick(G2)});}catch(e){}return [{n:p,f:"happy",l:"casual",t:`${PET_NAMES[k][0]}！从现在起，你就是我们拳馆的一员了哦`},{n:"nar",t:`🐾 ${PET_NAMES[k][0]} 来到拳馆了，可以在训练场分页跟它玩`}];}}]}))}];}}]});
function qintroHTML(){const nm=esc(qpName(casPick(G)));
  return `<div class="qin"><h2>快速模式怎么玩</h2><p class="meta">把${nm}带满一整年，拿下府冠军，一轮约1小时</p>
   <ol class="qin-l"><li><b>训练</b> 选菜单，然后确定。指针在金色区时点下去有加成。接着点结束本周，比赛由拳馆安排</li><li><b>比赛</b> 看下一场比赛、设定战术，还有今年的目标：第12、20、40周，和第49周的冠军赛</li><li><b>训练场</b> 用奖金强化设备，场地会慢慢改变</li><li><b>角色</b> 每周一次，可以出门玩代替练习。在4次特别场景中回答合她的心意，就会解锁结局的心动场景</li></ol>
   <p class="qin-s">想过完整的拳馆生活、照顾好几名选手、约会和长篇故事？请到<b>剧情模式</b></p>
   <div class="mfoot"><button class="btn primary" data-act="qintrook">开始</button></div></div>`;}
const qIntroSeen=()=>{try{return !!localStorage.getItem("mtm_qintro_seen");}catch(e){return true;}};
if(typeof ACT!=="undefined"){Object.assign(ACT,{qfac:()=>{UI.modal={type:"qfac"};render();},qbuy:d=>{const r=qfDef(d.v);if(!r||!G||!G.casual)return;const lv=G.fac[d.v]||0,c=r[1][lv];if(c==null||G.cash<c)return;const t0=qfTotal(G);G.cash-=c;G.fac[d.v]=lv+1;const t1=qfTotal(G);try{AU.sfx("build");}catch(e){}toast((t0<5&&t1>=5)||(t0<12&&t1>=12)?"训练场的样子改变了！":`强化：${FACILITIES[d.v].name} `);try{window.MTM_STATS&&MTM_STATS.track("quick_upgrade",{fac:d.v,lv:lv+1,week:G.week});}catch(e){}save();render();},qintrook:()=>{try{localStorage.setItem("mtm_qintro_seen","1");}catch(e){}UI.modal=null;render();}});
 {const _d=ACT.date;ACT.date=function(d){const q=G&&G.casual;if(q){const f=G.F[casPick(G)];if(f){f.plan.preset="rest";f.plan.intensity="normal";f.lockWeek=gameWeek(G);f.morale=Math.min(100,(f.morale||0)+10);}G.casual.outWk=gameWeek(G);qBondAdd(G,8);try{window.MTM_STATS&&MTM_STATS.track("quick_outing",{girl:casPick(G),place:d.v,week:G.week});}catch(e){}}return _d.apply(this,arguments);};}
  ACT.qout=()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||f.injury||G.casual.outWk===gameWeek(G))return;UI.modal={type:"hang",id:f.id};render();};}
{const _r=render;render=function(){try{if(typeof G!=="undefined"&&G&&G.casual&&!G.ended&&!UI.scene&&!UI.modal&&!UI.fight&&!UI.montage&&!qIntroSeen()){UI.modal={type:"qintro"};try{localStorage.setItem("mtm_qintro_seen","1");}catch(e){}} /* marked seen when shown, so closing it any way never brings it back */}catch(e){}return _r.apply(this,arguments);};}
/* v1.91.413 (Man: "tabs like Story Mode — ห้องซ้อม | ฝึก | ไฟต์ | ตัวละคร, and a confirm-training button at the bottom; after it, go on to the tabs").
   The old single page is split by job: the gym (room, coach, upgrades, pet), training (menu + confirm), fights (goals, next bout, record, table), the girl (bond, outing, skills, outfits). */
const QT_ORDER=["home","train","fights","people"];
function qhubHTML(){const f=G.F[casPick(G)];if(!f)return "";if(!QT_ORDER.includes(UI.tab))UI.tab="train";
  const body=({home:qRoomHTML,train:qTrainHTML,fights:qFightsHTML,people:qPeopleHTML})[UI.tab](f);
  return `<div class="qh qt-${UI.tab}" style="--qc:${QP_COL[f.id]||"#d9373b"}">${body}</div>`;}
const qCoachTip=f=>`<div class="qh-coach"><img src="${faceSrc("coach")}" alt=""><p><b>${coachNm()}</b> ${esc(qhTip(G,f))}</p></div>`;
const qOuting=f=>G.casual.outWk===gameWeek(G);
/* v1.91.418 (Man: "a dot that stays and I don't know what to do"): the gym dot shows once when new money can buy an upgrade, and clears when you open the gym tab */
function qTabDots(f){const C=G.casual;if(UI.tab==="home")C.homeSeen=G.cash;return {home:qfCanBuy(G)&&G.cash>(C.homeSeen||0),train:!f.injury&&!qOuting(f)&&!trLocked(f),fights:qqDue(G)||(G.bookings||[]).some(b=>b.a===f.id&&b.week===G.week),people:(f.sp||0)>0};}
function qRoomHTML(f){const t=qfTotal(G),gl=qGymLv(G);
  return `<div class="qr-room">${qRoomArt(f)}
    <div class="qr-cap"><b>${QGYM} · 训练场 Lv.${gl}</b><small>已强化 ${t}/${qfMaxTotal}${gl<3?` · 还差 ${(gl===1?5:12)-t}级，场地就会改头换面`:""}</small></div></div>
   ${(G.pets||[]).length?`<button class="qr-pet" data-act="petsopen"><span aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>一起玩</small></button>`:""}
   <section class="qr-up"><h3>强化训练场</h3>${qfBody(false)}</section>`;}
function qTrainHTML(f){const L=trLocked(f),cur=f.plan.preset,out=qOuting(f),SA=qSupAt(G);
  const btn=([k,t,ic])=>{const ids=SA[k]||[],fr=ids.some(id=>qFr(G,id)>=80);return `<button class="qh-m ${cur===k?"on":""}${ids.length?" sup":""}${fr?" frt":""}" data-act="qtrain" data-v="${k}" title="${esc((PRESETS[k].desc||"").split(":").pop().trim())}" aria-pressed="${cur===k}" ${(f.injury&&k!=="rest")||out?"disabled":""}><span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b>${ids.length?`<span class="qsup-f">${ids.map(id=>`<img src="${faceSrc(id,"happy")}" alt="${esc(qSupName(G,id))}">`).join("")}</span>`:""}</button>`;};
  const supL=Object.entries(SA).filter(([k])=>PRESETS[k]),supCur=SA[cur]||[];
  const stats=QH_SHOW.map(([k,t])=>{const v=f.a[k]||0,g=qpGrade(v);return `<div class="qh-st"><span>${t}</span><b class="qp-g g-${g}">${g}</b><em class="num">${v.toFixed(1)}</em></div>`;}).join("");
  const ok=out?`<div class="qt-ok done"><b>本周出门玩 ♥ 不练习</b><button class="btn" data-act="tab" data-v="fights">看比赛 ▸</button></div>`
   :L?`<div class="qt-ok done"><b>✓ 已确定训练</b><button class="btn" data-act="tab" data-v="fights">看比赛 ▸</button></div>`
   :`<div class="qt-ok"><button class="btn gold big" data-act="qtok">确定训练</button></div>`;
  return `<div class="qh-main">
    <div class="qh-col">${QH_L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${qcBg(G)})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)} <em class="qh-bond" title="亲密度">♥ ${qBond(G)}</em></b><span>Lv.${f.lvl} · ${esc(G.casual.camp||"")}</span></div>
     ${qMoodHTML(f)}
     <div class="qh-pre ${L?"ok":""}"><b>${f.injury?`养伤 · 还有 ${f.injury} 周`:out?"出门玩 ♥（不练习）":PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${L&&!out?" ✓":""}</b>${f.injury||out?"":`<small>${esc((PRESETS[cur].desc||"").split(":").pop().trim())}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div>
   </div>
   <div class="qh-row">${cur==="rest"||f.injury||out?`<div class="qh-int off" role="group" aria-label="强度"><span class="qh-il">强度</span><span class="qh-inote">${f.injury?"受伤，不训练":out?"本周没有练习":"休息不分强度"}</span></div>`:`<div class="qh-int" role="group" aria-label="强度"><span class="qh-il">强度</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="qint" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${supL.length&&!out&&!f.injury?`<p class="qsup-l">${supCur.length?`一起练习：${supCur.map(id=>qSupName(G,id)).join("和")} · 训练效果 +${Math.round(qSupBonus(G,supCur)*100)}% · 与伙伴的亲密度 +8`:`今天有伙伴来一起练：${supL.map(([k,ids])=>`${ids.map(id=>qSupName(G,id)).join(", ")} (${(PRESETS[k]||{}).name||k})`).join(" · ")} · 选那个菜单，就能一起练习`}</p>`:""}
   ${qCoachTip(f)}
   <div class="qh-stats">${stats}</div>
   ${ok}`;}
/* v1.91.414 (Man: "why doesn't the fights page look like Story Mode?"): it is Story Mode's own fights page (offers & schedule, ranking, tape, fight plan), with Quick's qualifier card and goals on top */
function qFightsHTML(f){if(!UI.fsub)UI.fsub="offers";
  return `${typeof qqCardHTML==="function"?qqCardHTML(G):""}${qGoalsHTML(G)}${fightsHTML()}`;}
function qPeopleHTML(f){const b=qBond(G),out=qOuting(f),sp=f.sp||0,log=(G.casual.bondLog||[]).length,look=typeof XL_LOOK!=="undefined"&&(f.canon&&typeof KIT_MASK!=="undefined"&&KIT_MASK[f.id]||XL_LOOK.includes(f.id)),talked=G.casual.talkWk===gameWeek(G);
  /* v1.91.413 (Man: "portrait cards like Story Mode, buttons that look pressable; Chomphu only if she can talk"): Story's character card, Quick's own buttons */
  return `<p class="meta qpc-lead">每周一次，可以出门玩代替练习 · 在特别时刻回答合她的心意，就会解锁结局的心动场景</p>
   <section class="px pcard qpc"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="rel" aria-label="查看资料：${esc(f.name)}"><img src="${pCardSrc(f)}" alt=""></button>
    <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · 来自${esc(G.casual.camp||"")}</span></div>
     <div class="qp-bond"><span>亲密度</span><b>♥ ${b}</b><i><em style="width:${b}%"></em></i></div><p class="qp-mom">特别时刻 ${log}/4${qHeartOK(G)&&log?" · 打动她的回答 ♥":""}</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qout" ${out||f.injury?"disabled":""}>${out?"已出门":f.injury?"受伤中":"💖 出门玩"}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="rel">资料</button><button class="btn sm ${sp?"gold":""}" data-act="fighter" data-id="${f.id}" data-v="skill">✨ 技能${sp?` (${sp})`:""}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="over">能力</button>${look?`<button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="look">服装</button>`:""}</div></div></section>
   <section class="px pcard qpc"><div class="pthumb qpc-coach"><img src="${ASSET}qcoach_happy.webp" alt=""></div>
    <div class="pbody"><div class="pnm"><b class="nm">${coachNm()}</b><span class="meta">老朋友 · 老板：${QGYM}</span></div>
     <p class="qp-mom">把你拉来当经理的人，合约一年</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qctalk" ${talked?"disabled":""}>${talked?"本周已聊过":"💬 聊天"}</button></div></div></section>
   <section class="qfr"><h3>练习伙伴 <small>有些周会站在训练菜单旁 · 一起练习会更亲密 · 到80可进行友情训练 +15%</small></h3><ul>${qSupDeck(G).map(id=>{const v=qFr(G,id);return `<li class="${v>=80?"fr":""}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(qSupName(G,id))}</b><i><em style="width:${v}%"></em></i><span class="num">${v}</span></li>`;}).join("")}</ul></section>`;}
/* Chomphu's small talk: once a week, one line about her (in order, a few hint at whose daughter she is), then her tip for the week */
const QC_TALK=[["happy","这间拳馆，开张三个月了，第一个月的电费差点就把它弄倒……不准告诉别人哦"],
 ["","我是在这附近的老泰拳馆长大的，五点起床，每天跟练习生一起被赶去跑步，想不想跑，才没有人问我"],
 ["angry","防守放下来的时候，就是吃苦头的时候……谁教的？一个啰嗦的人"],
 ["happy","为什么找你来当经理？因为在我认识的人里，什么事都不会半途而废的，只有你"],
 ["","这支哨子啊，是考上泰拳教练那天收到的，有人偷偷放在我房门口，又不说是谁……不过，看卡片上的字，马上就知道了"],
 ["surprised","诗里猜拳馆的猜师傅？这一行没有人不认识他。小时候，我常坐着看他帮徒弟缠手带，快得不得了"],
 ["happy","合约是一年，不过今年要是顺利，明年会有更多孩子想跟我们签约哦"],
 ["","到了晚上，有时候我也会打电话问家里的人战术的事……不是因为不懂哦，只是有点想听他唠叨"]];
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qtrain:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!PRESETS[d.v])return;if(G.casual.outWk===gameWeek(G)){toast("这周已经出门玩过了，整个星期不练习");return;}if(f.injury&&d.v!=="rest")return;f.plan.preset=d.v;if(d.v==="rest")f.plan.intensity="normal";f.lockWeek=null;try{AU.sfx("choose");}catch(e){}save();render();},
 qtok:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f)return; /* v1.91.413 (Man: "what's the difference between the timing drill and confirm? just confirm"): one button, same as Story Mode — confirm opens the timing drill for a bonus, then you land on the fights tab */
  UI.tab="fights";try{const m=document.querySelector("main");if(m)m.scrollTop=0;}catch(e){}ACT.tlock({id:f.id});if(!UI.modal)toast("已确定训练");},
 qctalk:()=>{if(!G||!G.casual||G.casual.talkWk===gameWeek(G))return;const n=G.casual.talkN||0,[mood,t]=QC_TALK[n%QC_TALK.length],f=G.F[casPick(G)];G.casual.talkWk=gameWeek(G);G.casual.talkN=n+1;save();
  playScene([{n:"coach",f:mood||"neutral",bg:qcKey(G),t},{n:"coach",t:qhTip(G,f)}],()=>{render();},{bg:qcKey(G),look:"train"});},
 qdrill:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||f.injury||!DRILL_ROW[f.plan.preset]||f.drillWeek===gameWeek(G))return;f.drillBonus=0;UI.drill={id:f.id,taps:0,need:drillInt(f).need,res:[],hitT:0};UI.modal={type:"drill",id:f.id};render();},
 qint:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!INTENSITY[d.v])return;f.plan.intensity=d.v;f.lockWeek=null;try{AU.sfx("ui");}catch(e){}save();render();}});

/* ---- v1.91.368 (Man): checkpoints through the year, Umamusume-style. Miss one and the run ends there.
   v1.91.383: 1 fight by week 12, top 4 of the division by week 20, the last four by week 40, then the title. ---- */
const qYearFights=G=>(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===casPick(G));
/* v1.91.414 (Man: "goals that differ per girl", Umamusume-style): the first checkpoint is hers — about 9 in 10 runs make it */
const qWins=(G,ko)=>qYearFights(G).filter(c=>c.res==="W"&&(ko==null||(ko?/KO/.test(c.type||""):!/KO/.test(c.type||"")))).length;
const QG1={kati:{wk:12,t:"赢1场，证明小拳馆的孩子也能打",ok:G=>qWins(G)>=1},
 mali:{wk:12,t:"打2场比赛，为了奶奶的医药费",ok:G=>qYearFights(G).length>=2},
 rin:{wk:14,t:"按算好的计划赢下1场",ok:G=>qWins(G)>=1}, /* v1.91.535 (Man): a knockout counts too; winning on points, the way she planned it, lifts her morale (qRinPlan) */
 ploy:{wk:14,t:"赢1场，让爸按停秒表",ok:G=>qWins(G)>=1},
 fah:{wk:16,t:"赢2场，让清迈知道我们拳馆的名字",ok:G=>qWins(G)>=2},
 pailin:{wk:14,t:"赢1场，让研究室的图表失准",ok:G=>qWins(G)>=1},
 prod_B:{wk:14,t:"打3场比赛，照笔记本上写的",ok:G=>qYearFights(G).length>=3}};
const qGoals=G=>[QG1[casPick(G)]||QGOALS[0],...QGOALS.slice(1)];
const QGOALS=[
 {wk:12,t:"至少打1场比赛",ok:G=>qYearFights(G).length>=1},
 /* v1.91.383 (Man): the goals follow the real cut-offs of the year (roadmap: ตำบล → อำเภอ → รองชิง → ชิงแชมป์), so a run that is out ends there instead of playing 25 dead weeks */
 {wk:20,t:"进入同级别前4名",ok:G=>{const p=casPick(G),d=(G.F[p]||{}).div;return !!(d&&((G.qual||{})[d]||[]).includes(p));}},
 {wk:40,t:"晋级半决赛",ok:G=>[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(casPick(G))},
 {wk:49,t:"夺得府冠军",ok:G=>Object.values(G.champ||{}).includes(casPick(G)),last:true}];
function qGoalState(G){const C=G.casual||{};C.done=C.done||{};return qGoals(G).map((g,i)=>({...g,i,done:!!C.done[i]||(g.ok(G)&&(C.done[i]=true)),failed:C.fail===i}));}
/* called at the end of each week (engine.js) */
function qRinPlan(G){const C=G.casual;if(!C||casPick(G)!=="rin"||C.rinPt||G.week>15||qWins(G,false)<1)return;C.rinPt=1;const f=G.F.rin;f.morale=Math.min(100,(f.morale||0)+10);G.log.push("琳照着算好的计划，点数获胜 · 士气 +10");if(typeof toast==="function")try{toast("琳照着算好的计划，点数获胜 · 士气 +10");}catch(e){}}
function qGoalCheck(G){if(!G.casual||G.ended)return;qRinPlan(G);const S=qGoalState(G);for(const g of S){if(g.done||g.last)continue;if(G.week>g.wk){G.casual.fail=g.i;G.ended="season";return;}break;}}
function qGoalsHTML(G){const S=qGoalState(G),cur=S.find(g=>!g.done&&!g.failed); /* v1.91.398 (usability: hub too dense): one line for the goal that matters now, the year as four dots */
  const left=cur?cur.wk-G.week:0,lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<div class="qg2">${cur?`<div class="qg2-now"><small>目标 · 第${cur.wk}周  · <em>${left>0?`还差 ${left} 周`:"本周！"}</em></small><b>${cur.t}</b></div>`:""}<ol class="qg2-road" aria-label="今年的目标">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="第${g.wk}周: ${g.t}"><i>${lab(g)}</i><span class="sr">第${g.wk}周 : ${g.t}${g.done?"（达成）":g.failed?"（失败）":""}</span></li>`).join("")}</ol></div>`;}

/* ---- v1.91.368 (Man): legacy, Umamusume-style. Every finished run leaves a "memory" of the fighter's best weapon;
   the next run starts with all memories so far (each stat capped at +2). Kept on this device, apart from the saves. ---- */
const QL_KEY="mtm-quick-legacy",QL_GAIN={champion:.6,final:.45,semi:.35,growth:.2,missed:.1},QL_CAP=2;
const qlLoad=()=>{try{return JSON.parse(localStorage.getItem(QL_KEY)||"null")||{runs:[],mem:{}};}catch(e){return {runs:[],mem:{}};}};
function qLegacyAdd(G,res){const p=casPick(G),f=G.F[p];if(!f)return;const L=qlLoad();
  const top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0],g=QL_GAIN[res]||.2;
  L.mem[top]=Math.min(QL_CAP,Math.round(((L.mem[top]||0)+g)*100)/100);L.runs.push({p,res,top,g,at:Date.now()});L.runs=L.runs.slice(-40);
  try{localStorage.setItem(QL_KEY,JSON.stringify(L));}catch(e){}G.casual.legacyDone={top,g};try{save();}catch(e){}}
function qLegacyApply(G,f){const L=qlLoad();let any=0;for(const [k,v] of Object.entries(L.mem||{}))if(f.a[k]!=null&&v>0){f.a[k]=Math.min(20,f.a[k]+v);any+=v;}G.casual.legacy=any?{...L.mem}:null;}
function qLegacyHTML(){const L=qlLoad(),M=Object.entries(L.mem||{}).filter(([k,v])=>v>0);if(!M.length)return "";
  return `<div class="qp-leg" title="来自已带完的轮次 ${L.runs.length}轮"><b>回忆</b>${M.map(([k,v])=>`<span>${ATTR_LABEL[k]||k} +${v.toFixed(2).replace(/0$/,"")}</span>`).join("")}</div>`;}

/* ---- v1.91.370 (Man): Pailin and Baiyok are locked in Quick Mode until you've reached them in Story Mode.
   Checked across the three Story saves; once unlocked it stays unlocked on this device (even if that save is deleted). ---- */
const QU_KEY="mtm-quick-unlock";
/* v1.91.418 (Man): Quick Mode opens with Kati, Mali and Rin; Ploy and Fah unlock once a Story save has met them (end of week 1).
   A girl you already ran in Quick Mode stays open. */
const QU_MET=id=>s=>!!(s&&s.F&&s.F[id]&&(s.F[id].met||s.F[id].camp==="player"));
const QU_RULE={ploy:{ok:QU_MET("ploy"),hint:"提示：把剧情模式推进到第1周结束"},
 fah:{ok:QU_MET("fah"),hint:"提示：把剧情模式推进到第1周结束"},
 pailin:{ok:s=>!!(s&&s.F&&s.F.pailin),hint:"提示：推进剧情，遇见某个人失散的姐姐"},
 prod_B:{ok:s=>!!(s&&s.flags&&s.flags.byFree!=null),hint:"提示：推进剧情，让某个人从黄金虎拳馆获得自由"}};
function quUnlocked(){let U={};try{U=JSON.parse(localStorage.getItem(QU_KEY)||"{}")||{};}catch(e){}
  const need=Object.keys(QU_RULE).filter(id=>!U[id]);if(need.length){let ch=false;
    try{const qs=casualSave(),ran=[qs&&qs.casual&&qs.casual.pick].concat(typeof qHall==="function"?qHall().map(r=>r.p):[]);for(const id of need)if(!U[id]&&ran.includes(id)){U[id]=Date.now();ch=true;}}catch(e){}
    for(const i of [1,2,3]){const s=typeof loadSlot==="function"?loadSlot(i):null;if(!s)continue;for(const id of need)if(!U[id]&&QU_RULE[id].ok(s)){U[id]=Date.now();ch=true;}}
    if(ch)try{localStorage.setItem(QU_KEY,JSON.stringify(U));}catch(e){}}
  return U;}
const quLocked=id=>!!QU_RULE[id]&&!quUnlocked()[id];

/* ---- v1.91.373 (Man): in Quick Mode you're a hired trainer, not the camp owner — the camp books her fights itself,
   about every three weeks, from the offers it gets. You see the next one on the training screen and plan training and rest
   around it. If she's injured, the camp pulls her out of booked (non-tournament) fights. Fight-night tactics are still yours. ---- */
const QAB_GAP=3;
const TIER_NAME_Q=t=>({local:"区赛",district:"县赛",semi:"半决赛",final:"府冠军赛"})[t]||"";
/* a bout that counts for the division table (mirrors applyResult in engine.js) */
function qRanked(o){const t=(typeof TIER!=="undefined"&&TIER[o.tier])||{};return (!t.off&&!["exhibition","special","lab","final"].includes(o.tier)&&!o.tg&&!o.vc&&!o.cup)?1:0;}
/* v1.91.384: how much stronger the opponent is (0 if she is not) — the camp's matchmaker avoids bad mismatches while the table still counts */
function qGap(G,f,o){const b=G.F[o.b];return b?Math.max(0,Math.round((ovr(b.a)-ovr(f.a))*2)/2):0;}
/* v1.91.385: before the cuts the matchmaker avoids a big mismatch (a gap under 1 point counts as even) and a rematch with someone she already fought this year —
   bot runs showed the camp booking the same star rival three times before week 20 */
function qPick(G,f,o,p){const gap=qGap(G,f,o),seen=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p&&c.b===o.b).length;return (gap<1?0:gap)+seen*2;}
/* v1.91.418 (Man: "she met Ploy in week 3 — rivals should meet at the end"): her two rivals are kept for the qualifiers and the title rounds (week 40 on) */
const qRivalEarly=(G,o)=>o.week<40&&((G.casual&&G.casual.rivals)||[]).includes(o.b);
function qAutoBook(G){if(!G||!G.casual||G.ended)return null;const p=casPick(G),f=G.F[p];if(!f)return null;
  {const early=(G.bookings||[]).filter(b=>b.a===p&&/^b/.test(b.id)&&b.week>G.week&&qRivalEarly(G,b));if(early.length)G.bookings=G.bookings.filter(b=>!early.includes(b));}
  if(f.injury){const out=(G.bookings||[]).filter(b=>b.a===p&&/^b/.test(b.id)&&b.week>=G.week);if(out.length){G.bookings=G.bookings.filter(b=>!out.includes(b));G.casual.pulled=(G.casual.pulled||0)+out.length;G.casual.lastAuto={wd:true,week:G.week};}return null;}
  const pend=(G.bookings||[]).filter(b=>b.a===p&&b.week>=G.week);
  if(pend.length>=(G.week<20?2:1))return null;
  /* v1.91.414 (Man: "let me pick the fights"): you choose from the fights tab; the gym only steps in when she has nothing booked and her last bout (or the start) is 3+ weeks back */
  {const lastF=Math.max(0,...(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p).map(c=>c.wk||0));if(pend.length||G.week-lastF<(G.week<20?1:2))return null;} /* v1.91.384: before the week-20 cut the camp keeps two bouts lined up, so she fights about every 2 weeks like the field does */
  const last=Math.max(0,...(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p).map(c=>c.wk||0),...pend.map(b=>b.week));
  const gap=G.week<20?2:QAB_GAP; /* v1.91.383: every 2 weeks before the week-20 cut, so a winning fighter has enough points to make the top 4 */
  const want=Math.max(G.week+1,last?last+gap:G.week+1);
  const O=(G.offers||[]).filter(o=>o.a===p&&!qRivalEarly(G,o)&&o.status!=="conflict"&&o.week>=G.week+1&&!pend.some(b=>Math.abs(b.week-o.week)<2)&&!(typeof QQ!=="undefined"&&(QQ[o.week]||QQ[o.week+1]))) /* v1.91.386: keeps the qualifier week and the week before it clear */.sort((x,y)=>(G.week<41?qRanked(y)-qRanked(x):0)||(G.week<41?qPick(G,f,x,p)-qPick(G,f,y,p):0)||Math.abs(x.week-want)-Math.abs(y.week-want)||(y.win||0)-(x.win||0)); /* v1.91.383: before the cuts, ranked bouts first — exhibitions earn no table points */
  for(const o of O){const r=acceptOffer(G,o.id);if(r&&r.ok){G.casual.lastAuto={week:o.week,b:o.b,at:G.week};return o;}}
  return null;}

/* ---- v1.91.386 (Man): Quick Mode qualifiers. Weeks 20 and 40 are no longer "top 4 of the points table" but a one-day 8-fighter
   knockout in her division, seeded from the table. Win the first bout = into the last four = through. Every further win pays and
   seeds her higher for what comes next (week 40's last four are the provincial semi-finals, 1 v 4 and 2 v 3). Story Mode is untouched. ---- */
const QQ={20:{n:"区赛",short:"区赛",prize:[0,2000,4000,8000],rep:[0,.5,1,2]},40:{n:"县赛",short:"县赛",prize:[0,4000,8000,16000],rep:[0,1,2,3]}};
const qqDue=G=>!!(G&&G.casual&&!G.ended&&QQ[G.week]&&!((G.qqRes||{})[G.week]));
function qqCardHTML(G){const w=qqNear(G);if(!w||w-G.week>4)return "";const Q=QQ[w],due=w===G.week;
  return `<div class="qh-qq ${due?"due":""}"><span>${due?"本周！":`还差 ${w-G.week} 周`} · 第${w}周</span><b>${Q.n}</b><small>同级别8人，赢第一场 = 晋级 · 那天之前先休息到精神饱满</small>${due?`<button class="btn gold" data-act="qqopen">前往选拔赛 ▸</button>`:""}</div>`;}
const qqNear=G=>G&&G.casual?Object.keys(QQ).map(Number).find(w=>w>=G.week&&!((G.qqRes||{})[w])):null;
function qqBuild(G){const p=casPick(G),f=G.F[p],div=f.div;
  // the field: her and the 7 best of her division's table (seeded by points), 1v8 4v5 2v7 3v6
  const tab=standings(G,div).filter(x=>x.id!==p&&G.F[x.id]&&!G.F[x.id].injury).map(x=>x.id);
  const me=standings(G,div).findIndex(x=>x.id===p);const field=tab.slice(0,7);field.splice(Math.max(0,Math.min(7,me<0?7:me)),0,p);
  const S=field.slice(0,8);while(S.length<8)S.push(null);
  const slots=[S[0],S[7],S[3],S[4],S[1],S[6],S[2],S[5]];
  if(f.injury){f.injury=0;f.fatigue=Math.max(f.fatigue,60);} /* she still walks out — banged up, not benched */
  (G.bookings||[]).filter(b=>b.a===p&&b.week===G.week).forEach(b=>{G.bookings=G.bookings.filter(x=>x!==b);});
  return {wk:G.week,absWeek:gameWeek(G),slots,w:[[],[],[]],r:0,mine:[p],out:{},done:false,qq:G.week,div,seed:S.indexOf(p)+1};}
function qqFinish(D){const p=casPick(G),wk=D.qq,Q=QQ[wk];D.done=true;D.paid=true;
  const lv=D.champ===p?3:D.w[1].includes(p)?2:D.w[0].includes(p)?1:0;D.best=lv;
  const sfLost=D.w[0].filter(id=>!D.w[1].includes(id)),runner=D.w[1].find(id=>id!==D.champ);
  const top4=[D.champ,runner,...sfLost].filter(Boolean);
  G.qqRes=G.qqRes||{};G.qqRes[wk]={div:D.div,top4,lv,seed:D.seed};
  D.prize=Q.prize[lv]||0;G.cash+=D.prize;G.wkFight=(G.wkFight||0)+D.prize;G.rep+=Q.rep[lv]||0;
  if(lv===3)recordHonor(G,"local",p,D.div,wk,null,Q.n,runner);
  save();}
function qqBracketHTML(){const D=G.dm,Q=QQ[D.qq],p=casPick(G),nm=id=>id&&G.F[id]?esc(G.F[id].name):"…";
  const cell=(id,r)=>{if(!id||!G.F[id])return `<div class="dmc tbd">…</div>`;const won=(D.w[r]||[]).includes(id),lost=r<3&&D.w[r]&&D.w[r].length*2>((r===0?D.slots:D.w[r-1]).indexOf(id))&&!won;
    return `<div class="dmc ${id===p?"mine":""} ${won?"won":""} ${lost?"lost":""}">${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}</b><small>#${D.slots.indexOf(id)>=0?[1,8,4,5,2,7,3,6][D.slots.indexOf(id)]:"–"}</small></div>`;};
  const col=(L,r,title)=>`<div class="dmcol"><h4>${title}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r)}${cell(L[i*2+1],r)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  const nx=dmNextMatch();let foot="";
  const through=D.w[0].includes(p),out=D.out[p]!=null||(D.done&&!through);
  if(D.done){const lab=["首战落败","晋级 · 半决赛落败","晋级 · 亚军","大赛冠军！"][D.best];
    foot=`<div class="dmend ${D.best===3?"champ":""}"><b>${D.best>=1?"✓ ":"✕ "}${esc(G.F[p].name)} ${lab}</b><span>${D.best>=1?(D.qq===20?"晋级县赛":"晋级府半决赛"):"今年的路到此为止"}${D.prize?` · 奖金 ${fmt(D.prize)}`:""}</span></div><button class="btn primary big" data-act="qqclose">${D.best>=1?"回拳馆":"继续"}</button>`;}
  else if(nx){const a=nx[0]===p?nx[0]:nx[1],b=nx[0]===p?nx[1]:nx[0];
    foot=`<button class="btn primary big" data-act="dmgo" data-id="${a}" data-v="${b}">上场！ ${nm(a)} vs ${nm(b)} ▸</button><p class="meta center">${["8人首战 · 赢了就晋级","半决赛 · 赢了有奖金和更好的种子位","大赛决赛"][D.r]}</p>`;}
  else if(through&&!D.done)foot=`<button class="btn primary big" data-act="qqrest">看剩下的结果 ▸</button>`;
  return `<h2>${Q.n}</h2><p class="meta">同级别8人，单败淘汰，本周内打完 · 赢第一场 = 晋级 · ${esc(G.F[p].name)} 的种子顺位：第 ${D.seed}</p>
   <div class="dmb">${col(D.slots,0,"八强")}${col(pad(D.w[0],4),1,"4人")}${col(pad(D.w[1],2),2,"决赛")}<div class="dmcol"><h4>冠军</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
{const _ew=ACT.endweek;ACT.endweek=function(...a){if(qqDue(G)){ACT.qqopen();return;}return _ew.apply(this,a);};}
Object.assign(ACT,{
  qqopen:()=>{if(!qqDue(G))return;if(!(G.dm&&G.dm.qq===G.week)){const p=casPick(G);G.dm=qqBuild(G);save();
      const Q=QQ[G.week];playScene([{n:"npc",who:"拳台播报员",img:"caster_shout",t:`${Q.n}！同级别八个人，一天之内打完，赢了第一场就能晋级！`},
        {n:"coach",t:`最重要的是第一场哦，只要过了这关，剩下的都是多赚的`},{n:p,f:"angry",l:"fight",t:"就是今天了呢，一直以来的练习，就是为了今天"}],
        ()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"hall",look:"fight"});return;}
    dmAdvance();UI.modal={type:"dm"};render();},
  qqrest:()=>{const D=G.dm;if(!D||!D.qq)return;/* she is out after making the cut: the rest plays itself */const p=casPick(G);
    while(!D.done){const nx=dmNextMatch();if(!nx)break;if(nx.includes(p)){const o=nx[0]===p?nx[1]:nx[0];D.w[D.r].push(o);D.out[p]=D.r+1;}dmAdvance();}render();},
  qqclose:()=>{UI.modal=null;save();render();},
});


/* ===================== v1.91.414 (Man: "make it play like Umamusume: training partners, pick your fights, random events, visible mood, goals per girl") ===================== */
/* ---- mood: the engine already scales training by morale (×0.8 at 0 … ×1.2 at 100); now it is shown as five levels with the real % ---- */
const QMOOD=[[85,"状态极佳","m5"],[65,"不错","m4"],[45,"普通","m3"],[25,"状态不好","m2"],[0,"状态极差","m1"]];
function qMood(f){const m=f.morale||0,r=QMOOD.find(x=>m>=x[0]);return {name:r[1],cls:r[2],pct:Math.round((m/250-.2)*100)};}
const qMoodHTML=f=>{const M=qMood(f);return `<span class="qmood ${M.cls}" title="心情好，训练效果就更好，出门玩或休息可以让心情变好"><i aria-hidden="true"></i>心情${M.name} · 训练 ${M.pct>0?"+":""}${M.pct}%</span>`;};

/* ---- training partners (support cards): friends drop by and stand at a menu; train there together for a bonus and their friendship.
   At friendship 80 it becomes friendship training (orange), like Umamusume. Rivals in her division don't come. ---- */
const QSUP_PREF={kati:"punch",mali:"kick",rin:"defense",ploy:"knee",fah:"elbow",pailin:"defense",prod_B:"cond",coach:"prep"};
const QSUP_MENUS=["punch","kick","knee","elbow","defense","cond"];
function qSupDeck(G){const C=G.casual;if(!C.sup){const rv=C.rivals||[];C.sup=CASUAL_IDS.filter(id=>id!==casPick(G)&&!rv.includes(id)&&!(typeof quLocked==="function"&&quLocked(id))).slice(0,4).concat(["coach"]);C.fr={};for(const id of C.sup)C.fr[id]=id==="coach"?20:10;}return C.sup;}
const qFr=(G,id)=>((G.casual.fr||{})[id]||0);
const qSupName=(G,id)=>id==="coach"?coachNm():casName(G,id)||((typeof qpName==="function")?qpName(id):id);
function qSupAt(G){const C=G.casual,wk=gameWeek(G);if(C.supWk===wk&&C.supAt)return C.supAt;const rng=mulberry32((G.seed^0x51ed)+wk*131),A={};
  for(const id of qSupDeck(G)){if(rng()>.55)continue;const m=id==="coach"?(rng()<.5?"prep":QSUP_MENUS[Math.floor(rng()*6)]):rng()<.6?QSUP_PREF[id]:QSUP_MENUS[Math.floor(rng()*6)];(A[m]=A[m]||[]).push(id);}
  C.supWk=wk;C.supAt=A;return A;}
const qSupBonus=(G,ids)=>ids.reduce((n,id)=>n+(qFr(G,id)>=80?.15:.05+qFr(G,id)/2000),0);
if(typeof trainWeek==="function"){const _tw=trainWeek;trainWeek=function(G,f,rng){
  if(G&&G.casual&&f&&f.id===casPick(G)&&!f.injury&&G.casual.outWk!==gameWeek(G)){const ids=(qSupAt(G)[f.plan.preset])||[];
    if(ids.length){f.drillBonus=(f.drillBonus||0)+qSupBonus(G,ids);const C=G.casual;C.fr=C.fr||{};
      for(const id of ids){const b=C.fr[id]||0,a=Math.min(100,b+8);C.fr[id]=a;if((b<40&&a>=40)||(b<80&&a>=80))(C.supEv=C.supEv||[]).push([id,a>=80?2:1]);}}}
  return _tw.apply(this,arguments);};}
/* friendship scenes at 40 and 80 */
const QSUP_TALK={kati:["一起练习之后，我的拳真的变快了！下星期也要来哦","以后不管哪场比赛，我都会在角落帮你加油！因为我们已经是练习的搭档了"],
 mali:["像这样一起踢，比踢沙袋好玩多了～","茉莉带了猜也的点心来，练完我们一起吃哦～"],
 rin:["两个人的练习记录，我已经写好了，数字比预测的好","你是今年最好的练习对象，我已经把你的名字放进表格了"],
 ploy:["内围越来越紧了呢，我承认","跟这么不肯放弃的人一起练，我也只能认真起来了"],
 fah:["珐才不是想一起练才来的！……只是路过而已","……有空的话，下星期也可以来啦。不是在约你哦！"],
 pailin:["你的节奏，跟图表完全对不上，真有意思","我们两个人的练习数据，我不会传给研究室"],
 prod_B:["第十次一起练习，没有哨子……你的动作，我已经全部记住了","固定的练习对象，一位，我画在第一页了"],
 coach:["跟我对练还能站着，不错嘛","你知道吗？像这样跟人碰拳套，已经隔了好久了"]};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qsup",casual:true,pri:58,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&((G.casual.supEv||[]).length>0),
 steps:[{inject:G=>{const [id,lv]=G.casual.supEv.shift(),p=casPick(G),t=(QSUP_TALK[id]||QSUP_TALK.coach)[lv-1];
  return [{n:"nar",bg:qcKey(G),t:lv>=2?`${qSupName(G,id)}和${casName(G,p)}练到心意相通了 · 之后一起练习会变成友情训练（训练效果 +15%）`:`${qSupName(G,id)}常来和${casName(G,p)}一起练习，开始变熟了`},
   id==="coach"?{n:"coach",f:"happy",t}:{n:id,f:"happy",l:"train",t}];}}]});

/* ---- random events through the year: one in about four weeks, never two in a row, each seen once per run ---- */
const QEV=[
 {t:"下大雨，整间拳馆停电了",l:"这么暗，也可以练习吗？",c:[["点蜡烛继续练防守",{guard:.35,fatigue:5}],["今天休息吧",{morale:8,fatigue:-10}]]},
 {t:"附近的孩子们抓着围栏，要签名",l:"只要十分钟，可以教孩子们防守吗？",c:[["好啊，去教吧",{morale:10,bond:4}],["先把练习做完再说",{main:.3}]]},
 {t:"同级别的劲敌，在拳馆前偷看",l:"来看了呢……要给她看吗？",c:[["秀出全力的练习",{morale:8,fatigue:8}],["藏起必杀技，改练耐力",{stamina:.35}]]},
 {t:"今天早上，膝盖跟平常不一样，有点僵硬",l:"只有一点点，可以练习",c:[["不行，休息一天吧",{fatigue:-15,morale:-3}],["轻轻练，看看状况",{gamble:1}]]},
 {t:"隔壁的海南鸡饭店老板，看到最近的比赛新闻，请全馆的人吃饭",l:"可以吃到第几盘！",c:[["尽量吃，今天是庆祝",{morale:10,fatigue:3}],["只能一盘，因为比赛快到了",{stamina:.2}]]},
 {t:"地方报纸的记者来邀访",l:"该说什么才好呢？采访，还是第一次",c:[["接受采访，说自己的故事",{rep:.5,morale:5}],["请他等比赛之后",{fatigue:-6}]]},
 {t:"莲雾自己戴上拳套，说想练一回合",l:"莲雾姐，这么认真吗？",c:[["毫不客气，全力以赴",{knee:.2,elbow:.2,fatigue:6}],["轻轻来，以技术为主",{morale:6,guard:.15}]]},
 {t:"爱用的拳套，缝线破了",l:"从一开始就一直用着它……",c:[["买新的给她（฿3,000）",{cash:-3000,morale:8}],["一起缝好它",{bond:6}]]},
 {t:"全馆的人做了加油歌，唱得整个练习场都听得到",l:"好害羞哦……可是，很高兴",c:[["一起唱",{morale:12,bond:3}],["听到最后，然后回去练习",{cond:.25}]]},
 {t:"早上跑步时，被寺庙的狗追",l:"救命啊！",c:[["全力跑着逃走",{stamina:.3,fatigue:4}],["站着不动，摸摸它的头",{morale:8}]]},
 {t:"附近的拳馆邀请一起对练",l:"要去看看吗？说不定会遇到不同的流派",c:[["去吧，会是很好的经验",{main:.25,guard:.15,fatigue:7}],["不去，把体力留着",{fatigue:-8}]]},
 {t:"今晚好像睡不着，半夜两点传来了信息",l:"经理，还没睡吗？",c:[["陪她聊到睡着",{bond:6,fatigue:3}],["叫她早点睡，明天有晨练",{fatigue:-5}]]}];
const QEV_STAT={guard:"guard",stamina:"stamina",knee:"knee",elbow:"elbow",cond:"stamina"};
function qEvDue(G){const C=G.casual;if(!C||C.fail!=null||G.week<3||G.week>48)return false;if(QQ[G.week]||(C.evLast&&G.week-C.evLast<3))return false;if((C.evSeen||[]).length>=QEV.length)return false;
  return mulberry32((G.seed^0x7a11)+gameWeek(G)*97)()<.3;}
function qEvApply(G,E){const f=G.F[casPick(G)],R=[];for(const [k,v] of Object.entries(E)){
  if(k==="morale"){f.morale=clamp(f.morale+v,0,100);R.push(`士气 ${v>0?"+":""}${v}`);}
  else if(k==="fatigue"){f.fatigue=clamp(f.fatigue+v,0,100);R.push(`疲劳 ${v>0?"+":""}${v}`);}
  else if(k==="bond"){qBondAdd(G,v);R.push(`♥ +${v}`);}
  else if(k==="cash"){G.cash+=v;R.push(`现金 ${fmt(v)}`);}
  else if(k==="rep"){G.rep+=v;R.push(`名望 +${v}`);}
  else if(k==="main"){const ms=["punch","kick","knee","elbow"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];f.a[ms]=Math.min(20,f.a[ms]+v);R.push(`${ATTR_LABEL[ms]||ms} +${v}`);}
  else if(k==="gamble"){if(mulberry32(G.seed+gameWeek(G)*13)()<.5){const ms=["punch","kick","knee","elbow"][G.week%4];f.a[ms]=Math.min(20,f.a[ms]+.4);R.push(`平安度过 · ${ATTR_LABEL[ms]||ms} +0.4`);}else{f.injury=Math.max(f.injury||0,1);R.push("膝盖受伤了，治疗休息1周");}}
  else if(QEV_STAT[k]){const a=QEV_STAT[k];f.a[a]=Math.min(20,(f.a[a]||0)+v);R.push(`${ATTR_LABEL[a]||a} +${v}`);}}
  return R.join(" · ");}
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qev",casual:true,pri:41,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&qEvDue(G),
 steps:[{inject:G=>{const C=G.casual;C.evSeen=C.evSeen||[];C.evLast=G.week;const left=QEV.map((e,i)=>i).filter(i=>!C.evSeen.includes(i)),i=left[Math.floor(mulberry32((G.seed^0x3c)+G.week)()*left.length)];C.evSeen.push(i);
  const E=QEV[i],p=casPick(G);return [{n:"nar",bg:qcKey(G),t:E.t},{n:p,f:"surprised",l:"train",t:E.l},
   {choice:E.c.map(([t,fx])=>({t,then:[{inject:G2=>[{n:"nar",t:"结果："+qEvApply(G2,fx)}]}]}))}];}}]});

/* ---- pick your fights: the fights tab lists her offers; the gym books one itself only if you leave her idle too long ---- */
function qOfferList(G){const p=casPick(G),pend=(G.bookings||[]).filter(b=>b.a===p&&b.week>=G.week);
  return (G.offers||[]).filter(o=>o.a===p&&!qRivalEarly(G,o)&&o.status!=="conflict"&&o.week>=G.week+1&&G.F[o.b]&&!pend.some(b=>Math.abs(b.week-o.week)<2)&&!(QQ[o.week]||QQ[o.week+1]))
   .sort((x,y)=>x.week-y.week||qGap(G,G.F[p],x)-qGap(G,G.F[p],y)).slice(0,4);}
function qOffersHTML(G,f){const L=qOfferList(G),pend=(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=G.week).length;
  if(f.injury)return "";
  return `<section class="qf-off"><h3>选择比赛 <small>${pend?`已预约 ${pend} 场`:"没有预约的比赛"} · 不选的话，拳馆会帮你安排</small></h3>${L.length?`<ul>${L.map(o=>{const b=G.F[o.b],gap=qGap(G,f,o),dif=gap>=1.5?["困难","hard"]:gap>=.5?["势均力敌","even"]:["体重较轻","easy"],rk=qRanked(o);
    return `<li><div><b>vs ${esc(b.name)}</b><small>第${o.week}周  · ${esc((TIER[o.tier]||{}).name||TIER_NAME_Q(o.tier)||"")}${rk?" · 计入排名":""}</small></div><span class="qf-dif ${dif[1]}">${dif[0]}</span><span class="qf-pay">${fmt(o.win||0)}</span><button class="btn sm primary" data-act="qtake" data-v="${o.id}">接下比赛</button></li>`;}).join("")}</ul>`:`<p class="meta">本周没有新的邀约</p>`}</section>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{qtake:d=>{if(!G||!G.casual)return;const r=acceptOffer(G,d.v);if(r&&r.ok){G.casual.picked=(G.casual.picked||0)+1;try{AU.sfx("sign");}catch(e){}toast("已接下比赛");save();}else toast((r&&r.reason)||"无法接这场比赛");render();}});
