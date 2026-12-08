/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah"];
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"Fast hands, high speed, never backs down",mali:"Clean kicks, good footwork, never runs out of gas",rin:"วางแผน สวนBack การ์ดแน่น",ploy:"Heavy knees, strong clinch, takes any punch",fah:"Fierce elbows, heavy hands, hits harder when hurt"}; /* v1.91.364: matched to their real stats */
const casualOn=G=>!!(G&&G.casual);
const casualSave=()=>{try{return loadSlot(CASUAL_SLOT);}catch(e){return null;}};
function casScale(f,target){const o=ovr(f.a);if(!o)return;const k=target/o;for(const [a] of ATTRS)f.a[a]=clamp(f.a[a]*k,1,20);}
function casualSetup(G,pick){const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2);
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;casScale(me,8.4);me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now()};G.cash=80000;G.debt=30000;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={kati:"This year I'll show Grandpa this camp isn't dead. I'm in your hands, Manager!",
 mali:"Mali's from Chaiya, and she wants to send money home to Mom too~ One belt this year, please!",
 rin:"I've done the maths. One year is enough for the provincial title if the Manager follows my schedule. …Kidding. We'll plan it together.",
 ploy:"I've fought for a big camp before. This year I want to see how far a small one can take me.",
 fah:"Bit of a small camp… but fine! This year Fah will make the whole province know it!"};
const CAS_MID={kati:"Halfway there! My legs can still take it, and my heart can take even more!",
 mali:"Half a year already~? Mali hasn't even tried khanom khrok from every stall in the village yet.",
 rin:"We're two weeks behind plan. …But the muscle came faster than planned, so call it even.",
 ploy:"Halfway. I'm starting to like this camp. …Don't tell anyone.",
 fah:"Half a year! In the second half, Fah won't lose to anyone!"};
const CAS_WIN={kati:"Just one year… Grandpa, the Manager and I did it!",
 mali:"Mom~ Mali won the belt! Half the prize goes home, the other half buys khanom khrok for the whole camp~",
 rin:"I'm keeping this whole year's stats in one notebook. …The first page says 'Manager'.",
 ploy:"One year to make me champion. You're no ordinary manager.",
 fah:"Told you, Fah's the strongest! …The Manager helped too. A little."};
const CAS_LOSE={kati:"This wasn't our year, but I'm not quitting. Next year we go again!",
 mali:"Such a shame~ But Mali had so much fun this year. Thank you, Manager.",
 rin:"I have a full year of data now. If there's a next year, I know exactly what to fix.",
 ploy:"A loss is a loss. …But I don't regret coming to this camp.",
 fah:"Fah's not crying! …Just dust in her eye. Next year Fah gets it back!"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>casName(G,id));return [
 {n:"nar",bg:"gymdusk",t:`Quick Mode: one year, one fighter, one goal, the provincial belt · Saved apart from Story Mode`},
 {n:"nar",t:`The Sirichai Camp Grandpa Chai left you has just one fighter this year: ${casName(G,p)}`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"There's one goal: the provincial final in week 49. Before that, get through the sub-district round, the district round and the semifinal."},
 {n:"coach",t:R.length?`The rivals to watch in your division are ${R.join(" and ")}, both from Golden Tiger`:"This year's rivals are no joke. Train hard."},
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
function qpStats(){if(QP_A)return QP_A;try{const g=newGame({seed:1});QP_A=Object.fromEntries(CASUAL_IDS.map(id=>[id,{a:{...g.F[id].a},style:styleOf(g.F[id].a)}]));}catch(e){QP_A={};}return QP_A;}
const qpIdx=()=>((UI.casIdx|0)%CASUAL_IDS.length+CASUAL_IDS.length)%CASUAL_IDS.length;
const qpArt=id=>`${ASSET}${id}_fight_happy.webp`;
const QP_COL={kati:"#d9373b",mali:"#2f6fdc",rin:"#2f9a5a",ploy:"#7b3fbf",fah:"#c98d0e"};
/* Umamusume-style letter grades from the 1–20 stat */
const qpGrade=v=>v>=16?"S":v>=13.5?"A":v>=11?"B":v>=9?"C":v>=7?"D":v>=5?"E":"G";
function casualHTML(){const sv=casualSave(),n=CASUAL_IDS.length,i=qpIdx(),id=CASUAL_IDS[i],L=CASUAL_IDS[(i+n-1)%n],R=CASUAL_IDS[(i+1)%n],S=qpStats()[id]||{a:{}},dir=UI.casDir||"",col=QP_COL[id]||"#d9373b";UI.casDir="";
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ Continue · ${esc(casName(sv,sv.casual.pick))} · Week ${Math.min(sv.week,52)}${sv.ended?" · finished":""}</button>`:"";
  const bars=QP_STATS.map(([k,t])=>{const v=S.a[k]||0,g=qpGrade(v);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,v/18)*100)}%"></u></i></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="Back">‹</button><div class="qp-title"><b>Quick Mode</b><small>Pick a fighter · One year, one belt</small></div></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage">
    <button class="qp-side l" data-act="qprev" aria-label="Previous fighter" tabindex="-1"><img src="${qpArt(L)}" alt="" draggable="false"></button>
    <button class="qp-side r" data-act="qnext" aria-label="Next fighter" tabindex="-1"><img src="${qpArt(R)}" alt="" draggable="false"></button>
    <div class="qp-main ${dir}"><div class="qp-floor"></div><img src="${qpArt(id)}" alt="${esc(CANON[id].name)}" draggable="false"></div>
    <div class="qp-dust" aria-hidden="true">${Array.from({length:12},(_,k)=>`<i style="--k:${k}"></i>`).join("")}</div>
    <button class="qp-arr l" data-act="qprev" aria-label="Previous fighter"><span>‹</span></button><button class="qp-arr r" data-act="qnext" aria-label="Next fighter"><span>›</span></button>
   </div>
   <div class="qp-card">
    <div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(CANON[id].name)}</b></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    <div class="qp-bars">${bars}</div>
    <div class="qp-thumbs" role="tablist" aria-label="Fighters">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${esc(CANON[x].name)}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    <button class="qp-go" data-act="casualgo" data-v="${id}">Train ${esc(CANON[id].name)} ▸</button>
    ${sv&&sv.casual?`<p class="qp-note">Starting again replaces your current Quick Mode game</p>`:""}
   </div></div>`;}
function qpMove(d){UI.casIdx=qpIdx()+d;UI.casDir=d<0?"from-l":"from-r";try{AU.sfx("ui");}catch(e){}render();}
/* tilt + parallax follow the finger or mouse; a swipe changes fighter */
if(typeof document!=="undefined"&&!window.__qpWired){window.__qpWired=1;let sx=null,sy=0;
  const st=()=>document.getElementById("qpStage");
  document.addEventListener("pointermove",e=>{const el=st();if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    const q=el.closest(".qp");if(q){q.style.setProperty("--tx",x.toFixed(3));q.style.setProperty("--ty",y.toFixed(3));}},{passive:true});
  document.addEventListener("pointerdown",e=>{const el=st();sx=el&&el.contains(e.target)?e.clientX:null;sy=e.clientY;},{passive:true});
  document.addEventListener("pointerup",e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.clientY-sy)){e.preventDefault&&e.preventDefault();qpMove(dx<0?1:-1);window.__qpSwiped=Date.now();}});
  document.addEventListener("keydown",e=>{if(!(UI.modal&&UI.modal.type==="casual"))return;if(e.key==="ArrowLeft")qpMove(-1);else if(e.key==="ArrowRight")qpMove(1);});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpMove(-1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpMove(1);},
 casualpick:d=>{UI.casIdx=CASUAL_IDS.indexOf(d.v);render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=(sv&&sv.player&&sv.player.name)||(gender==="m"?"Ton":"Dao");
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:"gymdusk",look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}
  G=s;UI.slot=CASUAL_SLOT;UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});
