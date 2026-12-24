/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah","pailin","prod_B"];
/* v1.91.366 (Man): every fighter trains at her own camp — some poor, some rich. In a one-year run the camp only sets the start:
   cash, debt and one small edge. v1.91.412 (Man): she signs a one-year contract with Red Line Gym, run by your friend Chomphu, who pulls you in as manager; her home camp is where she comes from and what she fights for. */
const QGYM="Red Line Gym";
const QP_CAMP={kati:{n:"Sirichai Camp",at:"Chiang Mai",w:0,cash:40000,debt:30000,edge:"Composure +1.5",fx:f=>{f.a.comp+=1.5;}},
 mali:{n:"Don Sak Seaside Camp",at:"Surat Thani",w:0,cash:35000,debt:0,edge:"Stamina +1.5",fx:f=>{f.a.stamina+=1.5;}},
 fah:{n:"Ping Riverside Shophouse Camp",at:"Chiang Mai",w:1,cash:70000,debt:0,edge:"Power +1",fx:f=>{f.a.power+=1;}},
 ploy:{n:"School Gym Camp",at:"Korat",w:1,cash:70000,debt:0,edge:"Durability +1",fx:f=>{f.a.dur+=1;}},
 rin:{n:"City Camp",at:"Bangkok",w:2,cash:110000,debt:0,edge:"Fight IQ +1",fx:f=>{f.a.iq+=1;}},
 prod_B:{n:"Golden Tiger Camp",at:"Chiang Mai",w:3,cash:160000,debt:0,edge:"Starts at level 2",fx:f=>{f.lvl=2;}},
 pailin:{n:"Vector Gym",at:"Bangkok",w:4,cash:220000,debt:0,edge:"Speed +1 · low starting morale",fx:f=>{f.a.speed+=1;f.morale=60;}}};
const QP_WEALTH=["Poor camp","Middling","Well off","Rich camp","Richest"];
const qpName=id=>(typeof CANON!=="undefined"&&CANON[id]&&CANON[id]["name"])||{pailin:"Pailin",prod_B:"Baiyok"}[id]||id;
/* Pailin and Baiyok only join later in Story Mode — make them here for a Quick run */
function casEnsure(G){if(!G.F.pailin&&typeof VECTOR_SPEC!=="undefined"){const f=G.F.pailin=baseFighter("pailin",VECTOR_SPEC.pailin);f.name="Pailin";f.full="Pailin";f.sprite="pailin";f.met=true;}
  if(!G.F.prod_B&&typeof makeProdigy==="function"){G.prodigy=G.prodigy||{};delete G.prodigy.B;const f=makeProdigy(G,"B","fah");f.sprite="baiyok";f.full="Baiyok Golden Tiger";}
  syncFighterAges(G);return G;}
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"Fast hands, high speed, never backs down",mali:"Clean kicks, good footwork, never runs out of gas",rin:"วางแผน สวนBack การ์ดแน่น",ploy:"Heavy knees, strong clinch, takes any punch",fah:"Fierce elbows, heavy hands, hits harder when hurt",pailin:"Every weapon, sharp counters, Ploy's older sister",prod_B:"Perfect timing, counters, calm as a machine"}; /* v1.91.364: matched to their real stats */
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
const CAS_INTRO={pailin:"At Vector everything is a number. This year I'm training with Dad's watch instead of the lab's smartwatch. I want to see how far someone trained by hand can go. I'm counting on you.",prod_B:"I've written the goal in my notebook: one new manager, one year, one belt. …Look after me.",kati:"Sirichai, the camp I grew up in, isn't finished yet. I'm training away from it this year to prove that. Please look after me, Manager!",
 mali:"I'm from a beach camp in Chaiya. This is the farthest north I've ever been~ This year I want prize money for Grandma's treatment. Just one belt, please!",
 rin:"I put our chance of the title this year at 31%… not high. But with your help, Manager, that number should move.",
 ploy:"I grew up in the school gym where Dad teaches PE. He's timed me since I was little. This year he says he'll drive up for every fight. I want him to stop the clock on a win, just once.",
 fah:"My camp is a shophouse next to Grandma's. A bit small… but that's fine! This year all of Chiang Mai will know our camp's name!"};
const CAS_MID={pailin:"Half a year in. The lab sends me graphs every morning. I've started closing them unread.",prod_B:"Halfway. I've counted my training punches: twelve thousand three hundred and ten.",kati:"Halfway there! My legs can still take it, and my heart can take even more!",
 mali:"Half a year already~ Mali has sent every baht from her fights to Grandma.",
 rin:"We're two weeks behind plan… but my 31% has gone up. Let's call it even.",
 ploy:"Halfway. Dad writes my training times in the same notebook he used when I was fifteen… don't tell him I peeked.",
 fah:"Half a year! Grandma calls about every fight. In the second half, Fah won't let her hear the word “lost” again!"};
const CAS_WIN={pailin:"No number in the lab ever predicted this belt… Thank you for believing in me.",prod_B:"Provincial champion. One belt. …I want to paint this right now, but my hands are shaking too much.",kati:"Just one year… Manager, we really did it!",
 mali:"Mom~ Mali won the belt! Half the prize goes home, the other half buys khanom khrok for the whole camp~",
 rin:"I'm keeping this whole year's stats in one notebook. …The first page says 'Manager'.",
 ploy:"One year to make me champion. You're no ordinary manager.",
 fah:"Told you, Fah's the strongest! …The Manager helped too. A little."};
const CAS_LOSE={pailin:"Not this year. But now I know how different it is to train with someone standing beside me.",prod_B:"Missed the goal. I'll start again from this year's notebook. …Next year I still want you there.",kati:"This wasn't our year, but I'm not quitting. Next year we go again!",
 mali:"Such a shame~ But Mali had so much fun this year. Thank you, Manager.",
 rin:"I have a full year of data now. If there's a next year, I know exactly what to fix.",
 ploy:"A loss is a loss… but I don't regret training here.",
 fah:"Fah's not crying! …Just dust in her eye. Next year Fah gets it back!"};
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
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>`${casName(G,id)} from ${(G.F[id]||{}).gymName||"another camp"}`);return [
 {n:"nar",bg:qcKey(G),t:`Quick Mode · A phone call at 1 a.m. Chomphu, an old school friend, just opened a small Muay Thai gym called ${QGYM} in Chiang Mai.`},
 {n:"coach",f:"happy",t:`The gym's first fighter just signed. One full year. There's no manager yet… you're free, aren't you?`},
 {n:"coach",t:`${casName(G,p)} is from ${G.casual.camp} ${G.casual.campAt}. Her home camp sent her to us for a year. This year she trains at ${QGYM}, fighting under her own camp's name.`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"Our job is to train her. Each week, pick one training menu: weapons on the left; body, fight prep and rest on the right. If you don't change it, she keeps the same plan."},
 {n:"coach",t:"The gym books a fight about every three weeks. See the next fight card, and watch the fatigue bar: over seventy risks injury."},
 {n:"coach",t:`Four checkpoints sit at the top of the Train page. Miss one and the job ends there. The last is the provincial title in week 49.${R.length?` Your rivals in the same division: ${R.join(" and ")}`:""}`},
 {n:p,f:"flustered",l:"train",t:"…Then let's start training!"}];}
function casualMidSteps(G){const p=casPick(G),cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;return [
 {n:"coach",bg:qcKey(G),t:`Half the year gone. ${casName(G,p)} has won ${w} fights and lost ${l} fights. Twenty-odd weeks to the final`},
 {n:p,f:"happy",l:"train",t:CAS_MID[p]},
 {n:"nar",t:"Chomphu's phone rings mid-session. She takes it in the corner."},
 {n:"coach",f:"angry",t:"Yes… I know. Keep the guard up. You don't have to tell me every time… I ate. Don't worry."},
 {n:"coach",f:"happy",t:"Nothing. Just a grumpy old man. Back to training."}];}
function casualQualSteps(G){const p=casPick(G),inS=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);return [
 {n:"coach",bg:"hall",t:inS?`District results! ${casName(G,p)} is in the last four! Semifinal in week 44. Win one more and she fights for the provincial title!`:"We didn't make the last four in the district round this year… but there are still fights to fight until the year ends."},
 {n:p,f:inS?"happy":"sad",l:"train",t:inS?"Two more fights… just two more!":"It's not over! Every fight left, I'll give it everything!"}];}
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...(G.finalists.A||[]),...(G.finalists.B||[])].includes(p),semi=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?qGoals(G)[G.casual.fail]:null;
  if(G.casual&&!G.casual.legacyDone)qLegacyAdd(G,champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth");
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth",title=champ?"Provincial champion in one year!":miss?`Missed goal: ${miss.t}`:fin?"Provincial runner-up":semi?"Made the semifinal":"A first year of training";
  return {key,title,steps:[
   {n:"nar",bg:qcKey(G),t:`${casName(G,p)}${QGYM}: fought ${w+l} fights, won ${w} lost ${l}`},
   {n:p,f:champ?"happy":"sad",l:"casual",t:(champ?CAS_WIN:CAS_LOSE)[p]},
   {n:"coach",t:champ?"A one-year contract and a belt. No new gym gets that lucky.":"One year wasn't enough. No shame in that. Muay Thai is measured by who keeps training."},
   {n:"coach",f:"happy",t:"The contract's up… but someone else is waiting to sign next year. Still free, manager?"},
   ...(G.casual&&G.casual.legacyDone?[{n:"nar",t:`This year's memory: ${ATTR_LABEL[G.casual.legacyDone.top]||""} +${G.casual.legacyDone.g} carries into your next run`}]:[]),
   {n:"nar",t:"— End of Quick Mode · Try another fighter, or play Story Mode for the full story —"}]};}
if(typeof EVENTS!=="undefined"){EVENTS.push(
 {id:"cas_mid",casual:true,pri:60,look:"train",bg:"gym",when:G=>casualOn(G)&&G.week>=26&&G.week<=30,steps:[{inject:G=>casualMidSteps(G)}]},
 {id:"cas_qual",casual:true,pri:80,look:"fight",bg:"hall",when:G=>casualOn(G)&&G.week>=41&&G.week<=44,steps:[{inject:G=>casualQualSteps(G)}]});
 for(const id of ["semi_result","champ_parade"]){const e=EVENTS.find(x=>x.id===id);if(e)e.casual=true;}}

/* ---- title menu: the 2.5D picker (v1.91.364, Man) ----
   three on stage at a time: the one in the middle in full colour, half-body, tilting with your finger; her neighbours as dark
   silhouettes behind her. Swipe, tap the arrows or the silhouettes, or use the arrow keys. Stats come from her real numbers. */
const QP_STATS=[["punch","Punch"],["kick","Kick"],["knee","Knee"],["elbow","Elbow"],["clinch","Clinch"],["speed","Speed"]];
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
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ Continue · ${esc(casName(sv,sv.casual.pick))} · Week ${Math.min(sv.week,52)}${sv.ended?" · finished":""}</button>`:"";
  const vals=Object.values(S.a),avg=vals.length?vals.reduce((x,y)=>x+y,0)/vals.length:1;
  const bars=QP_STATS.map(([k,t])=>{const r=(S.a[k]||0)/avg,g=qpApt(r);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,Math.max(.08,(r-.55)/.9))*100)}%"></u></i></div>`;}).join("");
  const lock=quLocked(id);
  const figs=[-2,-1,0,1,2].map(s=>{const x=CASUAL_IDS[((i+s)%n+n)%n];return `<div class="qp-fig${quLocked(x)?" lk":""}" data-s="${s}" style="${qpFig(x,s)}"><img src="${qpArt(x)}" alt="${s||quLocked(x)?"":esc(qpName(x))}" draggable="false"></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="Back">‹</button><div class="qp-title"><b>Quick Mode</b><small>Pick a fighter · One year, one belt</small></div><button class="qp-hallb" data-act="qhall" aria-label="Quick Mode Hall of Fame">🏆</button></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage"><div class="qp-floor"></div>${figs}
    <button class="qp-arr l" data-act="qprev" aria-label="Previous fighter">‹</button><button class="qp-arr r" data-act="qnext" aria-label="Next fighter">›</button>
   </div>
   <div class="qp-card ${pop?"pop":""}">
    ${lock?`<div class="qp-name"><span class="qp-ribbon">???</span><b>???</b></div>
    <div class="qp-lock big" role="note"><b>🔒 Unlock her in Story Mode first</b><span>${QU_RULE[id].hint}</span></div>`:`<div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(qpName(id))}</b></div>
    <div class="qp-camp"><b>${QP_CAMP[id].n}</b><span>${QP_CAMP[id].at} · ${QP_WEALTH[QP_CAMP[id].w]}</span><em>${QP_CAMP[id].edge}</em></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    ${qLegacyHTML()}<div class="qp-apt">Aptitude</div><div class="qp-bars">${bars}</div>`}
    <div class="qp-thumbs" role="tablist" aria-label="Fighters">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}${quLocked(x)?" lk":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${quLocked(x)?"Not unlocked yet":esc(qpName(x))}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    ${lock?"":`<button class="qp-go" data-act="casualgo" data-v="${id}">Train ${esc(qpName(id))} ▸</button>`}
    ${sv&&sv.casual?`<p class="qp-note">Starting again replaces your current Quick Mode game</p>`:""}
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
  if(!v){toast("Enter a name first");el&&el.focus();return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
  try{window.MTM_STATS&&MTM_STATS.track("quick_name_set",{});}catch(e){}const M=UI.modal||{},pick=M.pick;if(M.ren){if(typeof qlbSend==="function")qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});UI.hofQ=true;UI.modal={type:"hof",back:M.back};toast("Name changed");render();return;}UI.modal=null;if(pick)ACT.casualgo({v:pick});else render();},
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
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}
  G=s;UI.slot=CASUAL_SLOT;tabClaim(CASUAL_SLOT);UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});

/* ---- v1.91.368 (Man): the Quick Mode hub — one fighter, so the home screen is her training room.
   Her pixel sprite in the middle of her own camp, training menus left and right (tap one = this week's programme, confirmed),
   intensity under her, Kru Daeng's one-line tip, the next fight, and the year's checkpoints. Camp systems are hidden. ---- */
if(typeof BGIMG!=="undefined")Object.assign(BGIMG,{qc_mali:"bg_qc_mali.webp",qc_fah:"bg_qc_fah.webp",qc_ploy:"bg_qc_ploy.webp",qc_rin:"bg_qc_rin.webp",qc_baiyok:"bg_qc_baiyok.webp"});
const QC_BG={kati:"camp",mali:"qc_mali",fah:"qc_fah",ploy:"qc_ploy",rin:"qc_rin",prod_B:"qc_baiyok",pailin:"vector_lab"};
const qcBg=G=>BGIMG["qroom"+qGymLv(G)]||BGIMG.camp;
const QH_L=[["punch","Punch","👊"],["kick","Kick","🦶"],["knee","Knee-Clinch","🦵"],["elbow","Elbow-Inside","🦾"]];
const QH_R=[["defense","Defense-Counter","🛡"],["cond","Conditioning","🏃"],["prep","Fight prep","📋"],["rest","Recovery","💤"]];
const QH_SHOW=[["punch","Punch"],["kick","Kick"],["knee","Knee"],["elbow","Elbow"],["guard","Guard"],["stamina","Stamina"]];
function qhTip(G,f){const nb=nextBooking(f),wk=nb?nb.week-G.week:99;
  if(f.injury)return "She's injured. Let her heal first — pushing now only makes it worse.";
  if(f.fatigue>=65)return "She's worn out. Rest this week or she'll get hurt.";
  if(wk<=1)return "The fight is close. Fight prep: lighter load, drill the plan.";
  if(nb&&wk>=2&&wk<=3)return `${wk} weeks until she fights ${(G.F[nb.b]||{}).name||"Opponent"}. Plan it well: one more hard week, then fight prep.`;
  if(f.fatigue<45&&typeof twCoach==="function"){const C=twCoach(f);if(C)return `Right now, training "${PRESETS[C.p].name}" helps her win a lot more: ${TW_WHY[C.p]}`;} /* v1.91.535: agrees with the marks on the menu */
  const top=Object.entries(f.a).filter(([k])=>["punch","kick","knee","elbow"].includes(k)).sort((x,y)=>y[1]-x[1])[0][0];
  return f.fatigue>=45?"She's fairly tired. Light training is fine this week.":`Her strength is ${({punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"})[top]}. Sharpen that first, then fill the gaps.`;}
/* v1.91.396: Quick Mode gets the same timing drill, once a week, for the menus that hit the bag */
function qDrillBtn(f){if(f.injury||!DRILL_ROW[f.plan.preset])return `<span class="qh-drill ph" aria-hidden="true">·</span>`; /* keeps the stage the same height, so nothing below jumps */if(f.drillWeek===gameWeek(G))return `<span class="qh-drill done">Drill bonus +${Math.round((f.drillBonus||0)*100)}%</span>`;
  return `<button class="qh-drill" data-act="qdrill">🥊 Timing drill for a bonus</button>`;}

/* v1.91.409 (Man: "Quick Mode has nothing to do besides picking a menu — no dates, no gifts, no camp"):
   the story's own outing, gift and camp-upgrade screens, one row under the training. Outings and gifts also raise the run's ♥.
   Like Umamusume's Recreation, an outing is the week's free time; training still happens. */
function qLifeHTML(f){const wk=gameWeek(G),out=G.casual.outWk===wk,up=qfCanBuy(G),sp=f.sp||0;
  return `<div class="qh-life"><button class="qh-l ${out?"on":""}" data-act="qout" ${out||f.injury?"disabled":""}><span class="qh-ic" aria-hidden="true">💖</span><b>${out?"Outing done":"Outing"}</b><small>${out?"No training this week":"Instead of training · big morale ♥"}</small></button>
   <button class="qh-l ${sp?"nw":""}" data-act="fighter" data-id="${f.id}" data-v="skill"><span class="qh-ic" aria-hidden="true">✨</span><b>Skills</b><small>${sp?`You have ${sp} pts`:"Skill tree"}</small></button>
   ${(G.pets||[]).length?`<button class="qh-l" data-act="petsopen"><span class="qh-ic" aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>Play together</small></button>`:""}
   <button class="qh-l ${up?"nw":""}" data-act="qfac"><span class="qh-ic" aria-hidden="true">🏠</span><b>Camp upgrades</b><small>${up?"You can afford one":`Upgraded ${qfTotal(G)}/${qfMaxTotal}`}</small></button></div>`;}
/* v1.91.410 (Man: "more levels for the training gear, a picture of the gym, things to build differently next run"):
   Quick Mode's own upgrade list — three paths, more levels, Quick prices. The engine already reads these facility levels.
   Prize money buys about half of it in a good run, so each run has to pick a path. The gym picture grows with the total. */
const QF=[["train","Hard training path",[["gym",[11000,22000,36000,58000,86000],"All training +10% per level"],["lights",[18000,40000,72000],"Night training, +6% training per level"],["hill",[14000,32000,54000],"Conditioning +20% and less fatigue, per level"]]],
 ["body","Recovery path",[["recovery",[11000,25000,47000,72000],"Fatigue −5 a week per level"],["kitchen",[14000,36000],"Fatigue −2, 20% fewer injuries, per level"],["sauna",[16000,36000],"Fatigue −3, morale +1 every week, per level"]]],
 ["mind","Fight IQ path",[["video",[18000,43000,72000],"Fight readiness +0.8% per level"],["ring",[22000,47000,79000],"EXP +15% per level, skill points come faster"]]]];
const qfDef=k=>{for(const [,,L] of QF)for(const r of L)if(r[0]===k)return r;return null;};
const qfTotal=G=>QF.reduce((a,[,,L])=>a+L.reduce((b,[k])=>b+(G.fac[k]||0),0),0);
const qfMaxTotal=QF.reduce((a,[,,L])=>a+L.reduce((b,r)=>b+r[1].length,0),0);
const qfCanBuy=G=>QF.some(([,,L])=>L.some(([k,c])=>(G.fac[k]||0)<c.length&&G.cash>=c[G.fac[k]||0]));
function qfacHTML(){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">Maxed</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `<h2>Camp upgrades</h2>${qfBody(true)}<div class="mfoot"><button class="btn primary" data-act="closeModal">Done</button></div>`;}
function qfBody(pic){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">Maxed</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `${pic?`<div class="qf-gym" style="background-image:linear-gradient(180deg,rgba(20,16,32,0) 40%,rgba(20,16,32,.92)),url(${ASSET}bg_qgym_${gl}.webp)"><b>Gym Lv.${gl}</b><small>${nx?`${nx-t} more upgrades and the gym gets a makeover`:"The gym is fully built"} · upgraded ${t}/${qfMaxTotal}</small></div>`:""}
   ${pic?`<p class="meta">Cash <b class="goldt">${fmt(G.cash)}</b> · from fight and qualifier prize money. One run can't buy everything, so pick the path that suits your fighter.</p>`:`<p class="meta">You have <b class="goldt">${fmt(G.cash)}</b> from prize money · one run can't buy it all, pick the path that suits her</p>`}
   ${QF.map(([id,nm,L])=>`<div class="qf-g"><h3>${nm}</h3><div class="qf">${L.map(row).join("")}</div></div>`).join("")}`;}

/* v1.91.410 (Man: "maybe one pet, picked mid-year"): week 24–28, three strays turn up at the camp; she keeps the one you pick.
   It is the story's own pet (window, play, weekly passive); Quick Mode just gets one. */
const QPET_OPT=[["cat","Orange cat","morale up every week"],["dog","Mixed-breed dog","less fatigue every week"],["rooster","Fighting rooster","a small training boost"]];
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qpet",casual:true,pri:57,look:"casual",bg:"gym",when:G=>casualOn(G)&&G.week>=24&&G.week<=28&&G.casual&&G.casual.fail==null&&!(G.pets||[]).length,
 steps:[{inject:G=>{const p=casPick(G),nm=casName(G,p);return [
  {n:"nar",bg:qcKey(G),t:`Monday morning, three strays are sleeping at the gym door: an orange cat, a mixed-breed dog and a fighting rooster.`},
  {n:p,f:"happy",l:"casual",t:`Manager! Can we keep one? ${nm} will look after it!`},
  {n:"coach",t:"One is enough. The gym doesn't have much rice. You choose."},
  {choice:QPET_OPT.map(([k,label,eff])=>({t:`${label} (${eff})`,then:[{inject:G2=>{adoptPet(G2,k,PET_NAMES[k][0]);try{window.MTM_STATS&&MTM_STATS.track("quick_pet",{pet:k,girl:casPick(G2)});}catch(e){}return [{n:p,f:"happy",l:"casual",t:`${PET_NAMES[k][0]}! From now on you're one of the gym.`},{n:"nar",t:`🐾 ${PET_NAMES[k][0]} lives at the gym now. Play with them from the Gym tab.`}];}}]}))}];}}]});
function qintroHTML(){const nm=esc(qpName(casPick(G)));
  return `<div class="qin"><h2>How Quick Mode works</h2><p class="meta">Train ${nm} A full year. Win the provincial title. About 1 hour per run.</p>
   <ol class="qin-l"><li><b>Train</b> Pick a menu and confirm the programme. Tap when the needle is in the gold for a bonus, then end the week. The gym books fights for you.</li><li><b>Fights</b> See the next fight, set the fight plan, and the year's goals: weeks 12, 20, 40 and the title fight in week 49.</li><li><b>Gym</b> Upgrade the equipment with prize money. The room changes as you go.</li><li><b>Character</b> Take her out instead of training once a week, and answer from her heart in 4 special moments to unlock the heart ending.</li></ol>
   <p class="qin-s">Want the full camp life, several fighters, dates and the long story? Go to <b>Story Mode</b>.</p>
   <div class="mfoot"><button class="btn primary" data-act="qintrook">Let's go</button></div></div>`;}
const qIntroSeen=()=>{try{return !!localStorage.getItem("mtm_qintro_seen");}catch(e){return true;}};
if(typeof ACT!=="undefined"){Object.assign(ACT,{qfac:()=>{UI.modal={type:"qfac"};render();},qbuy:d=>{const r=qfDef(d.v);if(!r||!G||!G.casual)return;const lv=G.fac[d.v]||0,c=r[1][lv];if(c==null||G.cash<c)return;const t0=qfTotal(G);G.cash-=c;G.fac[d.v]=lv+1;const t1=qfTotal(G);try{AU.sfx("build");}catch(e){}toast((t0<5&&t1>=5)||(t0<12&&t1>=12)?"The gym got a makeover!":`Upgraded ${FACILITIES[d.v].name}`);try{window.MTM_STATS&&MTM_STATS.track("quick_upgrade",{fac:d.v,lv:lv+1,week:G.week});}catch(e){}save();render();},qintrook:()=>{try{localStorage.setItem("mtm_qintro_seen","1");}catch(e){}UI.modal=null;render();}});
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
    <div class="qr-cap"><b>${QGYM} · Gym Lv.${gl}</b><small>Upgraded ${t}/${qfMaxTotal}${gl<3?` · ${(gl===1?5:12)-t} more and the gym gets a makeover`:""}</small></div></div>
   ${(G.pets||[]).length?`<button class="qr-pet" data-act="petsopen"><span aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>Play together</small></button>`:""}
   <section class="qr-up"><h3>Gym upgrades</h3>${qfBody(false)}</section>`;}
function qTrainHTML(f){const L=trLocked(f),cur=f.plan.preset,out=qOuting(f),SA=qSupAt(G);
  const btn=([k,t,ic])=>{const ids=SA[k]||[],fr=ids.some(id=>qFr(G,id)>=80);return `<button class="qh-m ${cur===k?"on":""}${ids.length?" sup":""}${fr?" frt":""}" data-act="qtrain" data-v="${k}" title="${esc((PRESETS[k].desc||"").split(":").pop().trim())}" aria-pressed="${cur===k}" ${(f.injury&&k!=="rest")||out?"disabled":""}><span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b>${ids.length?`<span class="qsup-f">${ids.map(id=>`<img src="${faceSrc(id,"happy")}" alt="${esc(qSupName(G,id))}">`).join("")}</span>`:""}</button>`;};
  const supL=Object.entries(SA).filter(([k])=>PRESETS[k]),supCur=SA[cur]||[];
  const stats=QH_SHOW.map(([k,t])=>{const v=f.a[k]||0,g=qpGrade(v);return `<div class="qh-st"><span>${t}</span><b class="qp-g g-${g}">${g}</b><em class="num">${v.toFixed(1)}</em></div>`;}).join("");
  const ok=out?`<div class="qt-ok done"><b>Outing this week ♥ no training</b><button class="btn" data-act="tab" data-v="fights">See fights ▸</button></div>`
   :L?`<div class="qt-ok done"><b>✓ Programme confirmed</b><button class="btn" data-act="tab" data-v="fights">See fights ▸</button></div>`
   :`<div class="qt-ok"><button class="btn gold big" data-act="qtok">Confirm programme</button></div>`;
  return `<div class="qh-main">
    <div class="qh-col">${QH_L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${qcBg(G)})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)} <em class="qh-bond" title="Bond">♥ ${qBond(G)}</em></b><span>Lv.${f.lvl} · ${esc(G.casual.camp||"")}</span></div>
     ${qMoodHTML(f)}
     <div class="qh-pre ${L?"ok":""}"><b>${f.injury?`Recovering · ${f.injury} weeks`:out?"Outing ♥ (no training)":PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${L&&!out?" ✓":""}</b>${f.injury||out?"":`<small>${esc((PRESETS[cur].desc||"").split(":").pop().trim())}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div>
   </div>
   <div class="qh-row">${cur==="rest"||f.injury||out?`<div class="qh-int off" role="group" aria-label="Intensity"><span class="qh-il">Intensity</span><span class="qh-inote">${f.injury?"Injured, no training":out?"No training this week":"No intensity while resting"}</span></div>`:`<div class="qh-int" role="group" aria-label="Intensity"><span class="qh-il">Intensity</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="qint" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${supL.length&&!out&&!f.injury?`<p class="qsup-l">${supCur.length?`Training with ${supCur.map(id=>qSupName(G,id)).join(" and ")} · training +${Math.round(qSupBonus(G,supCur)*100)}% · friendship +8`:`Friends training here today: ${supL.map(([k,ids])=>`${ids.map(id=>qSupName(G,id)).join(", ")} (${(PRESETS[k]||{}).name||k})`).join(" · ")} · pick that menu to train together`}</p>`:""}
   ${qCoachTip(f)}
   <div class="qh-stats">${stats}</div>
   ${ok}`;}
/* v1.91.414 (Man: "why doesn't the fights page look like Story Mode?"): it is Story Mode's own fights page (offers & schedule, ranking, tape, fight plan), with Quick's qualifier card and goals on top */
function qFightsHTML(f){if(!UI.fsub)UI.fsub="offers";
  return `${typeof qqCardHTML==="function"?qqCardHTML(G):""}${qGoalsHTML(G)}${fightsHTML()}`;}
function qPeopleHTML(f){const b=qBond(G),out=qOuting(f),sp=f.sp||0,log=(G.casual.bondLog||[]).length,look=typeof XL_LOOK!=="undefined"&&(f.canon&&typeof KIT_MASK!=="undefined"&&KIT_MASK[f.id]||XL_LOOK.includes(f.id)),talked=G.casual.talkWk===gameWeek(G);
  /* v1.91.413 (Man: "portrait cards like Story Mode, buttons that look pressable; Chomphu only if she can talk"): Story's character card, Quick's own buttons */
  return `<p class="meta qpc-lead">Take her out instead of training once a week · answer from her heart in the special moments to unlock the heart ending</p>
   <section class="px pcard qpc"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="rel" aria-label="View profile of ${esc(f.name)}"><img src="${pCardSrc(f)}" alt=""></button>
    <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · from ${esc(G.casual.camp||"")}</span></div>
     <div class="qp-bond"><span>Closeness</span><b>♥ ${b}</b><i><em style="width:${b}%"></em></i></div><p class="qp-mom">Special moments ${log}/4${qHeartOK(G)&&log?" · close to her heart ♥":""}</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qout" ${out||f.injury?"disabled":""}>${out?"Outing done":f.injury?"Injured":"💖 Outing"}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="rel">History</button><button class="btn sm ${sp?"gold":""}" data-act="fighter" data-id="${f.id}" data-v="skill">✨ Skills ${sp?` (${sp})`:""}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="over">Stats</button>${look?`<button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="look">Outfits</button>`:""}</div></div></section>
   <section class="px pcard qpc"><div class="pthumb qpc-coach"><img src="${ASSET}qcoach_happy.webp" alt=""></div>
    <div class="pbody"><div class="pnm"><b class="nm">${coachNm()}</b><span class="meta">Old friend · owner of ${QGYM}</span></div>
     <p class="qp-mom">The one who pulled you in as manager. A one-year contract.</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qctalk" ${talked?"disabled":""}>${talked?"Talked this week":"💬 Talk"}</button></div></div></section>
   <section class="qfr"><h3>Training partners <small>They stand at a training menu some weeks · train together to get closer · at 80, friendship training +15%</small></h3><ul>${qSupDeck(G).map(id=>{const v=qFr(G,id);return `<li class="${v>=80?"fr":""}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(qSupName(G,id))}</b><i><em style="width:${v}%"></em></i><span class="num">${v}</span></li>`;}).join("")}</ul></section>`;}
/* Chomphu's small talk: once a week, one line about her (in order, a few hint at whose daughter she is), then her tip for the week */
const QC_TALK=[["happy","This gym has been open three months. The first electricity bill nearly closed it… don't tell anyone."],
 ["","I grew up in an old Muay Thai camp not far from here. Up at five, running with the camp kids every day. Nobody asked if I wanted to."],
 ["angry","Drop your guard, you get hurt… Who taught me that? A grumpy man."],
 ["happy","Why did I call you to be manager? You're the only person I know who never quits halfway."],
 ["","I got this whistle the day I passed my trainer's exam. Someone left it outside my door and never said who… but I knew the handwriting on the card."],
 ["surprised","Pu Chai of Sirichai camp? Everyone in the sport knows him. As a kid I used to watch him wrap his students' hands. So fast."],
 ["happy","It's only a one-year contract, but if this year goes well, plenty more will want to sign with us next year."],
 ["","Some nights I still call home to ask about a fight plan… not because I don't know. I just want to hear the grumbling."]];
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qtrain:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!PRESETS[d.v])return;if(G.casual.outWk===gameWeek(G)){toast("You went on an outing this week. Training is off for one week.");return;}if(f.injury&&d.v!=="rest")return;f.plan.preset=d.v;if(d.v==="rest")f.plan.intensity="normal";f.lockWeek=null;try{AU.sfx("choose");}catch(e){}save();render();},
 qtok:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f)return; /* v1.91.413 (Man: "what's the difference between the timing drill and confirm? just confirm"): one button, same as Story Mode — confirm opens the timing drill for a bonus, then you land on the fights tab */
  UI.tab="fights";try{const m=document.querySelector("main");if(m)m.scrollTop=0;}catch(e){}ACT.tlock({id:f.id});if(!UI.modal)toast("Programme confirmed");},
 qctalk:()=>{if(!G||!G.casual||G.casual.talkWk===gameWeek(G))return;const n=G.casual.talkN||0,[mood,t]=QC_TALK[n%QC_TALK.length],f=G.F[casPick(G)];G.casual.talkWk=gameWeek(G);G.casual.talkN=n+1;save();
  playScene([{n:"coach",f:mood||"neutral",bg:qcKey(G),t},{n:"coach",t:qhTip(G,f)}],()=>{render();},{bg:qcKey(G),look:"train"});},
 qdrill:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||f.injury||!DRILL_ROW[f.plan.preset]||f.drillWeek===gameWeek(G))return;f.drillBonus=0;UI.drill={id:f.id,taps:0,need:drillInt(f).need,res:[],hitT:0};UI.modal={type:"drill",id:f.id};render();},
 qint:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!INTENSITY[d.v])return;f.plan.intensity=d.v;f.lockWeek=null;try{AU.sfx("ui");}catch(e){}save();render();}});

/* ---- v1.91.368 (Man): checkpoints through the year, Umamusume-style. Miss one and the run ends there.
   v1.91.383: 1 fight by week 12, top 4 of the division by week 20, the last four by week 40, then the title. ---- */
const qYearFights=G=>(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===casPick(G));
/* v1.91.414 (Man: "goals that differ per girl", Umamusume-style): the first checkpoint is hers — about 9 in 10 runs make it */
const qWins=(G,ko)=>qYearFights(G).filter(c=>c.res==="W"&&(ko==null||(ko?/KO/.test(c.type||""):!/KO/.test(c.type||"")))).length;
const QG1={kati:{wk:12,t:"Win 1 fight to prove a kid from a small camp can fight",ok:G=>qWins(G)>=1},
 mali:{wk:12,t:"Fight 2 bouts to pay for Grandma's treatment",ok:G=>qYearFights(G).length>=2},
 rin:{wk:14,t:"Win 1 fight, as calculated",ok:G=>qWins(G)>=1}, /* v1.91.535 (Man): a knockout counts too; winning on points, the way she planned it, lifts her morale (qRinPlan) */
 ploy:{wk:14,t:"Win 1 fight so Dad gets to stop the clock",ok:G=>qWins(G)>=1},
 fah:{wk:16,t:"Win 2 fights so Chiang Mai knows our camp",ok:G=>qWins(G)>=2},
 pailin:{wk:14,t:"Win 1 fight and prove the lab's graph wrong",ok:G=>qWins(G)>=1},
 prod_B:{wk:14,t:"Fight 3 bouts, as written in her notebook",ok:G=>qYearFights(G).length>=3}};
const qGoals=G=>[QG1[casPick(G)]||QGOALS[0],...QGOALS.slice(1)];
const QGOALS=[
 {wk:12,t:"Fight at least once",ok:G=>qYearFights(G).length>=1},
 /* v1.91.383 (Man): the goals follow the real cut-offs of the year (roadmap: ตำบล → อำเภอ → รองชิง → ชิงแชมป์), so a run that is out ends there instead of playing 25 dead weeks */
 {wk:20,t:"Top 4 in the division",ok:G=>{const p=casPick(G),d=(G.F[p]||{}).div;return !!(d&&((G.qual||{})[d]||[]).includes(p));}},
 {wk:40,t:"Reach the semi-final",ok:G=>[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(casPick(G))},
 {wk:49,t:"Win the provincial championship",ok:G=>Object.values(G.champ||{}).includes(casPick(G)),last:true}];
function qGoalState(G){const C=G.casual||{};C.done=C.done||{};return qGoals(G).map((g,i)=>({...g,i,done:!!C.done[i]||(g.ok(G)&&(C.done[i]=true)),failed:C.fail===i}));}
/* called at the end of each week (engine.js) */
function qRinPlan(G){const C=G.casual;if(!C||casPick(G)!=="rin"||C.rinPt||G.week>15||qWins(G,false)<1)return;C.rinPt=1;const f=G.F.rin;f.morale=Math.min(100,(f.morale||0)+10);G.log.push("Rin won on points, just as she calculated · morale +10");if(typeof toast==="function")try{toast("Rin won on points, just as she calculated · morale +10");}catch(e){}}
function qGoalCheck(G){if(!G.casual||G.ended)return;qRinPlan(G);const S=qGoalState(G);for(const g of S){if(g.done||g.last)continue;if(G.week>g.wk){G.casual.fail=g.i;G.ended="season";return;}break;}}
function qGoalsHTML(G){const S=qGoalState(G),cur=S.find(g=>!g.done&&!g.failed); /* v1.91.398 (usability: hub too dense): one line for the goal that matters now, the year as four dots */
  const left=cur?cur.wk-G.week:0,lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<div class="qg2">${cur?`<div class="qg2-now"><small>Goal · week ${cur.wk} · <em>${left>0?`${left} weeks`:"This week!"}</em></small><b>${cur.t}</b></div>`:""}<ol class="qg2-road" aria-label="This year's goals">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="Week ${g.wk}: ${g.t}"><i>${lab(g)}</i><span class="sr">Week ${g.wk}: ${g.t}${g.done?" (passed)":g.failed?" (missed)":""}</span></li>`).join("")}</ol></div>`;}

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
  return `<div class="qp-leg" title="From finished runs: ${L.runs.length} runs"><b>Memories</b>${M.map(([k,v])=>`<span>${ATTR_LABEL[k]||k} +${v.toFixed(2).replace(/0$/,"")}</span>`).join("")}</div>`;}

/* ---- v1.91.370 (Man): Pailin and Baiyok are locked in Quick Mode until you've reached them in Story Mode.
   Checked across the three Story saves; once unlocked it stays unlocked on this device (even if that save is deleted). ---- */
const QU_KEY="mtm-quick-unlock";
/* v1.91.418 (Man): Quick Mode opens with Kati, Mali and Rin; Ploy and Fah unlock once a Story save has met them (end of week 1).
   A girl you already ran in Quick Mode stays open. */
const QU_MET=id=>s=>!!(s&&s.F&&s.F[id]&&(s.F[id].met||s.F[id].camp==="player"));
const QU_RULE={ploy:{ok:QU_MET("ploy"),hint:"Hint: play Story Mode past the first week"},
 fah:{ok:QU_MET("fah"),hint:"Hint: play Story Mode past the first week"},
 pailin:{ok:s=>!!(s&&s.F&&s.F.pailin),hint:"Hint: play the story until you meet someone's long-lost older sister"},
 prod_B:{ok:s=>!!(s&&s.flags&&s.flags.byFree!=null),hint:"Hint: play the story until you help someone break free of Golden Tiger"}};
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
const TIER_NAME_Q=t=>({local:"Subdistrict round",district:"District round",semi:"Semi-final",final:"Provincial final"})[t]||"";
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
const QQ={20:{n:"Subdistrict Qualifier",short:"Subdistrict qualifier",prize:[0,2000,4000,8000],rep:[0,.5,1,2]},40:{n:"District Qualifier",short:"District qualifier",prize:[0,4000,8000,16000],rep:[0,1,2,3]}};
const qqDue=G=>!!(G&&G.casual&&!G.ended&&QQ[G.week]&&!((G.qqRes||{})[G.week]));
function qqCardHTML(G){const w=qqNear(G);if(!w||w-G.week>4)return "";const Q=QQ[w],due=w===G.week;
  return `<div class="qh-qq ${due?"due":""}"><span>${due?"This week!":`${w-G.week} weeks`} · Week ${w}</span><b>${Q.n}</b><small>8 from the division · win the first bout = through · rest up before the day</small>${due?`<button class="btn gold" data-act="qqopen">To the qualifier ▸</button>`:""}</div>`;}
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
  if(D.done){const lab=["out in the first round","through · out in the semi-final","through · runner-up","won the qualifier!"][D.best];
    foot=`<div class="dmend ${D.best===3?"champ":""}"><b>${D.best>=1?"✓ ":"✕ "}${esc(G.F[p].name)} ${lab}</b><span>${D.best>=1?(D.qq===20?"On to the district round":"Into the provincial semi-final"):"The road ends here this year"}${D.prize?` · prize ${fmt(D.prize)}`:""}</span></div><button class="btn primary big" data-act="qqclose">${D.best>=1?"Back to camp":"Continue"}</button>`;}
  else if(nx){const a=nx[0]===p?nx[0]:nx[1],b=nx[0]===p?nx[1]:nx[0];
    foot=`<button class="btn primary big" data-act="dmgo" data-id="${a}" data-v="${b}">Fight! ${nm(a)} vs ${nm(b)} ▸</button><p class="meta center">${["Last 8 · win this bout = through","Semi-final · another win pays and earns a better seed","Final of the qualifier"][D.r]}</p>`;}
  else if(through&&!D.done)foot=`<button class="btn primary big" data-act="qqrest">See the rest ▸</button>`;
  return `<h2>${Q.n}</h2><p class="meta">8 fighters from the division, knockout, all this week · win the first bout = through · ${esc(G.F[p].name)} is seed ${D.seed}</p>
   <div class="dmb">${col(D.slots,0,"Last 8")}${col(pad(D.w[0],4),1,"Last 4")}${col(pad(D.w[1],2),2,"Final")}<div class="dmcol"><h4>Champ</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
{const _ew=ACT.endweek;ACT.endweek=function(...a){if(qqDue(G)){ACT.qqopen();return;}return _ew.apply(this,a);};}
Object.assign(ACT,{
  qqopen:()=>{if(!qqDue(G))return;if(!(G.dm&&G.dm.qq===G.week)){const p=casPick(G);G.dm=qqBuild(G);save();
      const Q=QQ[G.week];playScene([{n:"npc",who:"Ring announcer",img:"caster_shout",t:`${Q.n}! Eight fighters from the division, all done in one day — win your first bout and you go through!`},
        {n:"coach",t:`The first bout is the one that matters. Win it and the rest is a bonus.`},{n:p,f:"angry",l:"fight",t:"This is the day. Everything I trained for was for today."}],
        ()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"hall",look:"fight"});return;}
    dmAdvance();UI.modal={type:"dm"};render();},
  qqrest:()=>{const D=G.dm;if(!D||!D.qq)return;/* she is out after making the cut: the rest plays itself */const p=casPick(G);
    while(!D.done){const nx=dmNextMatch();if(!nx)break;if(nx.includes(p)){const o=nx[0]===p?nx[1]:nx[0];D.w[D.r].push(o);D.out[p]=D.r+1;}dmAdvance();}render();},
  qqclose:()=>{UI.modal=null;save();render();},
});


/* ===================== v1.91.414 (Man: "make it play like Umamusume: training partners, pick your fights, random events, visible mood, goals per girl") ===================== */
/* ---- mood: the engine already scales training by morale (×0.8 at 0 … ×1.2 at 100); now it is shown as five levels with the real % ---- */
const QMOOD=[[85,"great","m5"],[65,"Good","m4"],[45,"Normal","m3"],[25,"bad","m2"],[0,"awful","m1"]];
function qMood(f){const m=f.morale||0,r=QMOOD.find(x=>m>=x[0]);return {name:r[1],cls:r[2],pct:Math.round((m/250-.2)*100)};}
const qMoodHTML=f=>{const M=qMood(f);return `<span class="qmood ${M.cls}" title="A good mood makes training work better. Outings or rest lift it."><i aria-hidden="true"></i>Mood: ${M.name} · training ${M.pct>0?"+":""}${M.pct}%</span>`;};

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
const QSUP_TALK={kati:["Sparring with her made my punches faster! Come again next week!","From now on, any fight, I'll be cheering in your corner! We're sparring partners now!"],
 mali:["Kicking with a partner is way more fun than kicking a bag~","I brought snacks from Chaiya. Let's eat together after training~"],
 rin:["I've logged our sparring stats. The numbers are better than expected.","Best sparring partner of the year. I've put your name in my spreadsheet."],
 ploy:["Your clinch got tighter. I'll admit it.","Sparring with someone who won't give up like this, I have to keep up too."],
 fah:["I didn't come because I wanted to spar with you! …I was just passing by.","…if you're free, you can come again next week. I'm not inviting you!"],
 pailin:["Your rhythm doesn't match any graph. Interesting.","The data from our sparring? I'm not sending it to the lab."],
 prod_B:["Tenth sparring session. No whistle. …I've memorised all your moves.","Regular sparring partner: one. I drew you on the first page."],
 coach:["You sparred with me and you're still standing. Not bad.","You know, I haven't put on gloves with anyone like this in a long time"]};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qsup",casual:true,pri:58,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&((G.casual.supEv||[]).length>0),
 steps:[{inject:G=>{const [id,lv]=G.casual.supEv.shift(),p=casPick(G),t=(QSUP_TALK[id]||QSUP_TALK.coach)[lv-1];
  return [{n:"nar",bg:qcKey(G),t:lv>=2?`${qSupName(G,id)} and ${casName(G,p)} now spar like old partners · from now on, training together is friendship training (training +15%)`:`${qSupName(G,id)} keeps coming to spar with ${casName(G,p)} so often they're becoming close`},
   id==="coach"?{n:"coach",f:"happy",t}:{n:id,f:"happy",l:"train",t}];}}]});

/* ---- random events through the year: one in about four weeks, never two in a row, each seen once per run ---- */
const QEV=[
 {t:"Heavy rain knocks out the power in the whole gym",l:"It's this dark… can we still train?",c:[["Light a candle and keep training the guard",{guard:.35,fatigue:5}],["Rest for today",{morale:8,fatigue:-10}]]},
 {t:"Kids from the street hang on the fence asking for autographs",l:"Can I teach the kids to keep their guard up for ten minutes?",c:[["Sure, go teach",{morale:10,bond:4}],["Finish training first, then go",{main:.3}]]},
 {t:"A rival from her division is watching from outside the gym",l:"They're watching us… should I show off a little?",c:[["Train all out and let them see",{morale:8,fatigue:8}],["Hide the special move, train stamina instead",{stamina:.35}]]},
 {t:"This morning her knee feels unusually tight",l:"It's nothing, I can keep training",c:[["No. Rest for a day",{fatigue:-15,morale:-3}],["Try training lightly first",{gamble:1}]]},
 {t:"The chicken-rice shop next door feeds the whole gym for free after seeing the last fight in the news",l:"How many plates can I have?!",c:[["Eat all you want, today we celebrate",{morale:10,fatigue:3}],["One plate is enough, the fight is close",{stamina:.2}]]},
 {t:"A local newspaper reporter asks for an interview",l:"What do I say? I've never been interviewed",c:[["Do the interview, tell her story",{rep:.5,morale:5}],["Ask to do it after the fight",{fatigue:-6}]]},
 {t:"Chomphu puts on gloves herself and asks for one round",l:"Chomphu is this serious?!",c:[["Go all out, no holding back",{knee:.2,elbow:.2,fatigue:6}],["Spar light, focus on technique",{morale:6,guard:.15}]]},
 {t:"Her favourite gloves split at the seam",l:"I've had these since the very start…",c:[["Buy a new pair (฿3,000)",{cash:-3000,morale:8}],["Sew them back together",{bond:6}]]},
 {t:"People at the gym wrote her a cheer song and sing it in the training room",l:"So embarrassing… but I love it",c:[["Sing along",{morale:12,bond:3}],["Listen, then back to training",{cond:.25}]]},
 {t:"On the morning run a temple dog chases her",l:"Help!",c:[["Run as fast as you can",{stamina:.3,fatigue:4}],["Stop still and pat its head",{morale:8}]]},
 {t:"The gym next door invites her to cross-gym sparring",l:"Should I go? I'd see new styles",c:[["Go, get the experience",{main:.25,guard:.15,fatigue:7}],["Don't go, save energy",{fatigue:-8}]]},
 {t:"She can't sleep tonight and texts you at 2 a.m.",l:"You're still up, manager?",c:[["Keep her company until she falls asleep",{bond:6,fatigue:3}],["Tell her to sleep, early training tomorrow",{fatigue:-5}]]}];
const QEV_STAT={guard:"guard",stamina:"stamina",knee:"knee",elbow:"elbow",cond:"stamina"};
function qEvDue(G){const C=G.casual;if(!C||C.fail!=null||G.week<3||G.week>48)return false;if(QQ[G.week]||(C.evLast&&G.week-C.evLast<3))return false;if((C.evSeen||[]).length>=QEV.length)return false;
  return mulberry32((G.seed^0x7a11)+gameWeek(G)*97)()<.3;}
function qEvApply(G,E){const f=G.F[casPick(G)],R=[];for(const [k,v] of Object.entries(E)){
  if(k==="morale"){f.morale=clamp(f.morale+v,0,100);R.push(`Morale ${v>0?"+":""}${v}`);}
  else if(k==="fatigue"){f.fatigue=clamp(f.fatigue+v,0,100);R.push(`Fatigue ${v>0?"+":""}${v}`);}
  else if(k==="bond"){qBondAdd(G,v);R.push(`♥ +${v}`);}
  else if(k==="cash"){G.cash+=v;R.push(`Cash ${fmt(v)}`);}
  else if(k==="rep"){G.rep+=v;R.push(`Fame +${v}`);}
  else if(k==="main"){const ms=["punch","kick","knee","elbow"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];f.a[ms]=Math.min(20,f.a[ms]+v);R.push(`${ATTR_LABEL[ms]||ms} +${v}`);}
  else if(k==="gamble"){if(mulberry32(G.seed+gameWeek(G)*13)()<.5){const ms=["punch","kick","knee","elbow"][G.week%4];f.a[ms]=Math.min(20,f.a[ms]+.4);R.push(`Got through it · ${ATTR_LABEL[ms]||ms} +0.4`);}else{f.injury=Math.max(f.injury||0,1);R.push("Knee injured, 1 week to heal");}}
  else if(QEV_STAT[k]){const a=QEV_STAT[k];f.a[a]=Math.min(20,(f.a[a]||0)+v);R.push(`${ATTR_LABEL[a]||a} +${v}`);}}
  return R.join(" · ");}
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qev",casual:true,pri:41,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&qEvDue(G),
 steps:[{inject:G=>{const C=G.casual;C.evSeen=C.evSeen||[];C.evLast=G.week;const left=QEV.map((e,i)=>i).filter(i=>!C.evSeen.includes(i)),i=left[Math.floor(mulberry32((G.seed^0x3c)+G.week)()*left.length)];C.evSeen.push(i);
  const E=QEV[i],p=casPick(G);return [{n:"nar",bg:qcKey(G),t:E.t},{n:p,f:"surprised",l:"train",t:E.l},
   {choice:E.c.map(([t,fx])=>({t,then:[{inject:G2=>[{n:"nar",t:"Result: "+qEvApply(G2,fx)}]}]}))}];}}]});

/* ---- pick your fights: the fights tab lists her offers; the gym books one itself only if you leave her idle too long ---- */
function qOfferList(G){const p=casPick(G),pend=(G.bookings||[]).filter(b=>b.a===p&&b.week>=G.week);
  return (G.offers||[]).filter(o=>o.a===p&&!qRivalEarly(G,o)&&o.status!=="conflict"&&o.week>=G.week+1&&G.F[o.b]&&!pend.some(b=>Math.abs(b.week-o.week)<2)&&!(QQ[o.week]||QQ[o.week+1]))
   .sort((x,y)=>x.week-y.week||qGap(G,G.F[p],x)-qGap(G,G.F[p],y)).slice(0,4);}
function qOffersHTML(G,f){const L=qOfferList(G),pend=(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=G.week).length;
  if(f.injury)return "";
  return `<section class="qf-off"><h3>Pick a fight <small>${pend?`Booked ${pend} fights`:"Nothing booked yet"} · if you don't pick, the gym books one</small></h3>${L.length?`<ul>${L.map(o=>{const b=G.F[o.b],gap=qGap(G,f,o),dif=gap>=1.5?["It is","hard"]:gap>=.5?["Even","even"]:["Easier","easy"],rk=qRanked(o);
    return `<li><div><b>vs ${esc(b.name)}</b><small>Week ${o.week} · ${esc((TIER[o.tier]||{}).name||TIER_NAME_Q(o.tier)||"")}${rk?" · counts for the table":""}</small></div><span class="qf-dif ${dif[1]}">${dif[0]}</span><span class="qf-pay">${fmt(o.win||0)}</span><button class="btn sm primary" data-act="qtake" data-v="${o.id}">Take fight</button></li>`;}).join("")}</ul>`:`<p class="meta">No new offers this week</p>`}</section>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{qtake:d=>{if(!G||!G.casual)return;const r=acceptOffer(G,d.v);if(r&&r.ok){G.casual.picked=(G.casual.picked||0)+1;try{AU.sfx("sign");}catch(e){}toast("Fight booked");save();}else toast((r&&r.reason)||"Can't take this fight");render();}});
