/* v1.91.361 (Man, 8 Dec): Casual Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah"];
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"Heavy kicks, footwork, never backs down",mali:"Elbows, knees, clinch, slippery",rin:"Planner, counters, quick wits",ploy:"Heavy hands, huge power",fah:"Fierce elbows, fast, sharper when hurt"};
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
 {n:"nar",bg:"gymdusk",t:`Casual Mode: one year, one fighter, one goal, the provincial belt · Saved apart from Story Mode`},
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
   {n:"nar",t:"— End of Casual Mode · Try another fighter, or play Story Mode for the full story —"}]};}
if(typeof EVENTS!=="undefined"){EVENTS.push(
 {id:"cas_mid",casual:true,pri:60,look:"train",bg:"gym",when:G=>casualOn(G)&&G.week>=26&&G.week<=30,steps:[{inject:G=>casualMidSteps(G)}]},
 {id:"cas_qual",casual:true,pri:80,look:"fight",bg:"hall",when:G=>casualOn(G)&&G.week>=41&&G.week<=44,steps:[{inject:G=>casualQualSteps(G)}]});
 for(const id of ["semi_result","champ_parade"]){const e=EVENTS.find(x=>x.id===id);if(e)e.casual=true;}}

/* ---- title menu ---- */
function casualHTML(){const sv=casualSave(),ask=UI.casAsk;
  const cont=sv&&sv.casual?`<div class="slot"><div class="sl-i">▶</div><div class="sl-t"><b>Continue</b><small>${esc(casName(sv,sv.casual.pick))} · Week ${Math.min(sv.week,52)}${sv.ended?" · finished":""}</small></div><button class="btn sm gold" data-act="casualcont">Load</button></div>`:"";
  return `<h2>Casual Mode</h2><p class="meta">Pick one fighter and take her to the provincial title within one year, then it ends · The other four become your rivals · Saved apart from Story Mode</p>
   ${cont?`<div class="slots">${cont}</div><p class="meta">Starting again replaces your current Casual game</p>`:""}
   <div class="caspick">${CASUAL_IDS.map(id=>`<button class="cascard ${ask===id?"on":""}" data-act="casualpick" data-v="${id}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(CANON[id].name)}</b><small>${CASUAL_BLURB[id]}</small></button>`).join("")}</div>
   ${ask?`<div class="mfoot"><button class="btn ghost" data-act="casualno">Cancel</button><button class="btn primary" data-act="casualgo">Train ${esc(CANON[ask].name)} ▸</button></div>`:`<div class="mfoot"><button class="btn ghost" data-act="closeModal">Close</button></div>`}`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 casualpick:d=>{UI.casAsk=d.v;render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:()=>{const pick=UI.casAsk;if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=(sv&&sv.player&&sv.player.name)||(gender==="m"?"Ton":"Dao");
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:"gymdusk",look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}
  G=s;UI.slot=CASUAL_SLOT;UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});
