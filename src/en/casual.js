/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah","pailin","prod_B"];
/* v1.91.366 (Man): every fighter trains at her own camp — some poor, some rich. In a one-year run the camp only sets the start:
   cash, debt and one small edge. You (and Kru Daeng, who travels with you) sign with that camp for the year. */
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
function casualSetup(G,pick){casEnsure(G);const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2),C=QP_CAMP[pick]||QP_CAMP.kati;
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;me.lab=false;me.indie=false;casScale(me,8.4);C.fx(me);me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now(),camp:C.n,campAt:C.at};G.cash=C.cash;G.debt=C.debt;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={pailin:"At Vector everything is a number. This year I want to see how far someone trained by hand can go. I'm counting on you.",prod_B:"Baiyok has logged it: one new manager, one year, one belt as the goal… Pleased to work with you.",kati:"This year I'll show Grandpa this camp isn't dead. I'm in your hands, Manager!",
 mali:"Mali's from Chaiya, and she wants to send money home to Mom too~ One belt this year, please!",
 rin:"I've done the maths. One year is enough for the provincial title if the Manager follows my schedule. …Kidding. We'll plan it together.",
 ploy:"I've fought for a big camp before. This year I want to see how far a small one can take me.",
 fah:"Bit of a small camp… but fine! This year Fah will make the whole province know it!"};
const CAS_MID={pailin:"Half a year in. The lab sends me graphs every morning. I've started closing them unread.",prod_B:"Halfway. Baiyok has counted the punches trained: twelve thousand three hundred and ten.",kati:"Halfway there! My legs can still take it, and my heart can take even more!",
 mali:"Half a year already~? Mali hasn't even tried khanom khrok from every stall in the village yet.",
 rin:"We're two weeks behind plan. …But the muscle came faster than planned, so call it even.",
 ploy:"Halfway. I'm starting to like this camp. …Don't tell anyone.",
 fah:"Half a year! In the second half, Fah won't lose to anyone!"};
const CAS_WIN={pailin:"No number in the lab ever predicted this belt… Thank you for believing in me.",prod_B:"Logged: provincial title, one belt… Baiyok has no field for recording how this feels.",kati:"Just one year… Grandpa, the Manager and I did it!",
 mali:"Mom~ Mali won the belt! Half the prize goes home, the other half buys khanom khrok for the whole camp~",
 rin:"I'm keeping this whole year's stats in one notebook. …The first page says 'Manager'.",
 ploy:"One year to make me champion. You're no ordinary manager.",
 fah:"Told you, Fah's the strongest! …The Manager helped too. A little."};
const CAS_LOSE={pailin:"Not this year. But now I know how different it is to train with someone standing beside me.",prod_B:"The result missed the target. Baiyok will use this year's data to start again… and next year she still wants you here, Manager.",kati:"This wasn't our year, but I'm not quitting. Next year we go again!",
 mali:"Such a shame~ But Mali had so much fun this year. Thank you, Manager.",
 rin:"I have a full year of data now. If there's a next year, I know exactly what to fix.",
 ploy:"A loss is a loss. …But I don't regret coming to this camp.",
 fah:"Fah's not crying! …Just dust in her eye. Next year Fah gets it back!"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>casName(G,id));return [
 {n:"nar",bg:"gymdusk",t:`Quick Mode: one year, one fighter, one goal, the provincial belt · Saved apart from Story Mode`},
 {n:"nar",t:p==="kati"?`The Sirichai Camp Grandpa Chai left you has just one fighter this year: ${casName(G,p)}`:`You and Kru Daeng take a one-year job training a fighter at ${G.casual.camp} ${G.casual.campAt} The fighter you will train is ${casName(G,p)}`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"There's one goal: the provincial final in week 49. Before that, get through the sub-district round, the district round and the semifinal."},
 {n:"coach",t:R.length?`The rivals to watch in your division are ${(G.casual.rivals||[]).map(id=>`${casName(G,id)} from ${(G.F[id]||{}).gymName||"another camp"}`).join(" and ")}`:"This year's rivals are no joke. Train hard."},
 {n:p,f:"flustered",l:"train",t:"…Then let's start training!"}];}
function casualMidSteps(G){const p=casPick(G),cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;return [
 {n:"coach",bg:"gym",t:`Half the year gone. ${casName(G,p)} has won ${w} fights and lost ${l} fights. Twenty-odd weeks to the final`},
 {n:p,f:"happy",l:"train",t:CAS_MID[p]}];}
function casualQualSteps(G){const p=casPick(G),inS=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);return [
 {n:"coach",bg:"hall",t:inS?`District results! ${casName(G,p)} is in the last four! Semifinal in week 44. Win one more and she fights for the provincial title!`:"We didn't make the last four in the district round this year… but there are still fights to fight until the year ends."},
 {n:p,f:inS?"happy":"sad",l:"train",t:inS?"Two more fights… just two more!":"It's not over! Every fight left, I'll give it everything!"}];}
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...(G.finalists.A||[]),...(G.finalists.B||[])].includes(p),semi=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const key=champ?"champion":fin?"final":semi?"semi":"growth",title=champ?"Provincial champion in one year!":fin?"Provincial runner-up":semi?"Made the semifinal":"A first year of training";
  return {key,title,steps:[
   {n:"nar",bg:"camp",t:`${casName(G,p)}'s year at Sirichai Camp: ${w+l} fights, won ${w} lost ${l}`},
   {n:p,f:champ?"happy":"sad",l:"casual",t:(champ?CAS_WIN:CAS_LOSE)[p]},
   {n:"coach",t:champ?"One year, one belt. Grandpa Chai must be smiling wider than he ever did since he opened this camp.":"One year wasn't enough, and that's nothing to be ashamed of. A camp is measured by never quitting."},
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
  const figs=[-2,-1,0,1,2].map(s=>{const x=CASUAL_IDS[((i+s)%n+n)%n];return `<div class="qp-fig" data-s="${s}" style="${qpFig(x,s)}"><img src="${qpArt(x)}" alt="${s?"":esc(qpName(x))}" draggable="false"></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="Back">‹</button><div class="qp-title"><b>Quick Mode</b><small>Pick a fighter · One year, one belt</small></div></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage"><div class="qp-floor"></div>${figs}
    <button class="qp-arr l" data-act="qprev" aria-label="Previous fighter">‹</button><button class="qp-arr r" data-act="qnext" aria-label="Next fighter">›</button>
   </div>
   <div class="qp-card ${pop?"pop":""}">
    <div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(qpName(id))}</b></div>
    <div class="qp-camp"><b>${QP_CAMP[id].n}</b><span>${QP_CAMP[id].at} · ${QP_WEALTH[QP_CAMP[id].w]}</span><em>${QP_CAMP[id].edge}</em></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    <div class="qp-apt">Aptitude</div><div class="qp-bars">${bars}</div>
    <div class="qp-thumbs" role="tablist" aria-label="Fighters">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${esc(qpName(x))}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    <button class="qp-go" data-act="casualgo" data-v="${id}">Train ${esc(qpName(id))} ▸</button>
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
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(-1);},
 casualpick:d=>{const k=CASUAL_IDS.indexOf(d.v);if(k===qpIdx())return;UI.casIdx=k;UI.casPop=true;try{AU.sfx("ui");}catch(e){}render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=(sv&&sv.player&&sv.player.name)||(gender==="m"?"Ton":"Dao");
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:"gymdusk",look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}
  G=s;UI.slot=CASUAL_SLOT;UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});
