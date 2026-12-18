/* ฝันของปู่ชัย — the roguelite tower (Man 17 Dec 2026, design: project doc claude/grandpa-dream-tower.md).
   Grandpa Chai visits the manager's dream and takes three fighters up the rings of his memories: 12 floors in 5 parts, HP and tiredness carry
   from floor to floor, every win offers one of Grandpa's lessons, each part ends with a fork (rest or wager). Young Chai waits at the top.
   One rewarded run per in-game week (more runs are practice); nothing carries back to the real camp except a little morale.
   Hidden behind upgOn() with the rest of the big upgrade. Run state lives in G.dream.run so a reload doesn't lose it. */
const DR_SCHOOL={
 temple:{n:"Temple fair muay",d:"Normal rules"},
 kad:{n:"Rope-bound Muay (Kad Chuek)",d:"Every weapon hits harder, but both sides tire fast",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"Chaiya style",d:"Tight guard, hard to land on",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"Korat style",d:"Big looping punches, but tires fast",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"Lopburi style",d:"Slippery and sharp on the counter",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"Tha Sao style",d:"Fast low kicks",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"Krabi-Krabong",d:"Long range: our kicks and knees land less",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"Sumo",d:"Pushes you to the ropes: knees and elbows hit harder for both",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 capo:{n:"Capoeira",d:"Unpredictable moves, dodges a lot",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"Kung Fu",d:"Fast counter-punches",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"Boxing",d:"Combinations, and no kicking for either side",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"Karate",d:"One heavy strike at a time",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"The Golden Era Stage",d:"Masters with hearts that never quit",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"The Four Lines of Muay Thai",d:"Switches lineage each round: tight guard and sharp counters",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 chai:{n:"Sirichai Muay",d:"Grandpa remembers all your moves",foe:{prep:.03,ctr:.02},weak:null}};
/* the five parts of the dream — 2+3+3+3+1 = 12 floors */
const DR_CH=[
 {n:"Temple Fair Bouts of Grandpa's Youth",bg:"bg_temple_dusk.webp",floors:2,foes:[["Mr Daeng the Cudgel Fist","temple","power","dr_daeng"],["Coconut-Kick Kid","temple","footwork","dr_coconut"]],boss:["Wild-Fist Tiger","kad","pressure","dr_tiger"]},
 {n:"The Four Lines of Muay Thai",bg:"bg_fair_fest.webp",floors:3,foes:[["Kru Phet of Chaiya","chaiya","counter","dr_chaiya"],["Kru Hin of Korat","korat","power","dr_korat"],["Kru Thong of Lopburi","lopburi","footwork","dr_lopburi"],["Kru Kaew of Tha Sao","thasao","pressure","dr_thasao"]],boss:["Grandmaster of the Four Lines","all4","counter","dr_fourlines"]},
 {n:"Foreign Arts",bg:"bg_gang_hq.webp",floors:3,foes:[["Drunken-Fist Sifu","kungfu","counter","dr_kungfu"],["Black-Belt Karate Samurai","karate","power","dr_karate"],["Giant Yokozuna","sumo","inside","dr_sumo"],["Paulo the Capoeirista","capo","footwork","dr_capo"],["Johnny the Boxer","boxing","pressure","dr_boxer"],["Master of Krabi-Krabong","krabi","footwork","dr_krabi"]],boss:["Champion of All Styles","kad","power","dr_allstyle"]},
 {n:"The Golden Era Stage",bg:"bg_final.webp",floors:3,foes:[["Flying-Knee Prince","gold","inside","dr_knee"],["Neck-Cutter Kick King","gold","footwork","dr_kick"],["Wind-Whipping Left","gold","power","dr_left"],["Sky-Splitting Back Elbow","gold","counter","dr_elbow"],["Lionheart Kid","gold","pressure","dr_lion"]],boss:["King of the Ratchadamnoen Stage","gold","counter","dr_king"]},
 {n:"Dream's Peak",bg:"bg_grandpa_letter.webp",floors:1,foes:[],boss:["Young Chai","chai","pressure","dr_chai"]}];
/* sprite sheets that exist in a/ (dr_*_sheet.webp, brief: claude/dream-sprite-brief.md); until then a plain NPC sprite stands in */
const DR_HAVE=new Set([]);
/* what each part's boss says before the bout (shown on the floor card) */
const DR_BOSS_LINE={"Wild-Fist Tiger":"Chai! You got away last time — sending your grandkids instead today?","Grandmaster of the Four Lines":"All four directions of muay live in me. Pick which one you lose to.",
 "Champion of All Styles":"Chinese fists, Japanese kicks, a sumo shove — the full set, here it comes.","King of the Ratchadamnoen Stage":"Young Chai stepped into my ring once… remember who won?","Young Chai":"You came, kiddo. Show Grandpa how far our camp has come."};
const DR_FLOORS=DR_CH.reduce((n,c)=>n+c.floors,0);
const DR_LV_MAX=5;
/* Grandpa's lessons — one of three after every win (shown with pixel icons in the UI) */
const DR_BOON={
 breath:{n:"Breathe deep, kiddo",d:"Everyone heals 20% now",ic:"heal"},
 jab:{n:"Land the first punch",d:"Punches +8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"Kick to the neck",d:"Kicks +10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"Knees are Grandpa's favourite",d:"Knees +10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"Keep your elbows sharp",d:"Elbows +10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"Dodge first, then counter",d:"Counters +3%",ic:"counter",fx:{ctr:.03}},
 heart:{n:"A heart that won't fall",d:"First loss doesn't put her to sleep — 15% HP left (once each)",ic:"heart"},
 calm:{n:"Don't rush",d:"Tiredness builds up half as fast",ic:"calm"},
 rice:{n:"A big pot of rice soup",d:"Wake one sleeper with 40% HP",ic:"rice",need:R=>R.team.some(id=>R.sleep[id])},
 cheer:{n:"Dream crowd",d:"Readiness before a bout +3%",ic:"cheer",fx:{prep:.03}},
 short:{n:"Young Kru Daeng",d:"Normal floors last only 2 rounds",ic:"clock"},
 school:{n:"Same lineage",d:"Send a style that counters the floor's style: all weapons +8%",ic:"book"},
 sight:{n:"Know your foe",d:"See the styles of the next two floors",ic:"eye"}};
const DR_LV=[null,{n:"Shallow Dream",d:"The beginning"},{n:"Deep Dream",d:"Resting under the mango tree heals only 20%"},{n:"Deeper Dream",d:"Only 2 lessons to choose from"},
 {n:"Dream Within a Dream",d:"Every enemy one step stronger"},{n:"Heart of the Dream",d:"Young Chai fights in two phases"}];
/* Grandpa's short stories — first win over each part's boss, any dream level */
const DR_STORY=[
 ["Grandpa's first night in the ring","Grandpa was sixteen, in shorts borrowed from the boy next door, fighting at a temple fair because they were a fighter short.","Lost in round three, but got a bowl of rice soup and Grandma's cheering.","\"From that night on, Grandpa never wanted to leave the ring again.\""],
 ["Touring the four directions","Grandpa rode third-class trains to every region with one old pair of gloves.","In Chaiya the guard shut him out; in Korat the looping punches left his ears ringing.","\"Every region's muay is like a dialect. Listen first, then answer.\""],
 ["The night he traded blows with foreigners","Fighters from abroad came to challenge Muay Thai at a fair. Grandpa volunteered first.","Won some, lost some, but ate dinner together every night.","\"Fists speak different languages, but tiredness speaks just one.\""],
 ["The one big stage of his life","Grandpa fought on the big stage in Bangkok just once, against the best of his era.","Lost on points, but the first purse bought a small plot of land by the river.","\"That spot is where Sirichai Camp stands today.\""],
 ["Young Chai","In the dream, young Grandpa smiles wider than in any photo at home.","\"Grandpa didn't come to teach muay. He just wanted to see how far our camp has come.\"","\"Go on, kiddo. Grandpa's watching.\""]];
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"This punch… Grandpa taught you this one.",ploy:"You're the girl Grandpa sent a letter to, aren't you… you made it after all.",mali:"A guard that tight… that's Chaiya muay from your home, isn't it?",
 baibua:"An elbow like that… the same Lanna line Grandpa traded with at Khuang Mueang.",tabtim:"Long kicks, keeping range… Grandpa's shins went blue from these.",
 alicia:"Heavy hands and the clinch… real Lopburi muay. Grandpa still remembers.",chaba:"Dodge then press, never stop… the southern sea wind. Grandpa fought there three nights running."};
const DR_CHAI_DEF="Daeng taught you that one, didn't he?";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["Time to wake up, kiddo. The rooster's crowed.","That summer you tipped Kati into the ditch, Grandpa laughed all night.","Keep the camp books tidy. Grandpa never could.","Eat breakfast, kiddo. Don't work till you forget.","Is Daeng still stubborn? Keep an eye on his knee for me.","This camp isn't Grandpa's anymore. It's yours now.",
 "The gym roof leaks in the left corner. Grandpa never got round to fixing it.","Does Auntie Daeng still make khanom krok as good as ever?","Tell Kati Grandpa never once regretted taking her in.",
 "Grandpa couldn't sleep before big fights either. Nothing to be ashamed of.","Those old gloves in the cupboard, you can throw them out… no wait, don't.","Sweet dreams, kiddo. Grandpa just dropped by tonight."];

const drS=G=>{const D=G.dream=G.dream||{lvl:1,best:{},story:{},clr:{},runs:0};D.best=D.best||{};D.story=D.story||{};D.clr=D.clr||{};return D;};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
/* the 12 floors of a run: fixed strength per dream level (does not follow the player's team — Man's rule) */
function drFloors(R){if(R.fl)return R.fl;const r=drRng(R.seed),L=R.lvl,t0=9+(L-1)*2.5,t1=[0,18,20.5,23,25,26.5][L],out=[];let i=0;
  DR_CH.forEach((c,ci)=>{const pool=c.foes.slice();for(let k=0;k<c.floors;k++){const boss=k===c.floors-1,f=boss?c.boss:pool.splice(Math.floor(r()*pool.length),1)[0];
      out.push({ch:ci,boss,n:f[0],sch:f[1],sty:f[2],spr:f[3],t:+(t0+(t1-t0)*i/(DR_FLOORS-1)+(boss?.5:0)).toFixed(2),seed:Math.floor(r()*1e9)});i++;}});
  R.fl=out;return out;}
const drFloor=R=>drFloors(R)[R.floor];
const drAwake=R=>R.team.filter(id=>!R.sleep[id]&&G.F[id]);
const drPractice=(G,D)=>D.wk===gameWeek(G);
/* ---- the foe ---- */
function drFoe(G,R,fl){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;
  if(fl.sch==="chai"&&R.last&&G.F[R.last])sty=fightStyle(G.F[R.last]); /* Young Chai fights in the style of the fighter we sent last */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id)&&!f.sprite);
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id="q_lad_dream";
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:fl.n,full:fl.n,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:fl.n,full:fl.n,div:"X",camp:"quest",color:"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  if(fl.spr&&DR_HAVE.has(fl.spr))o.sprite=fl.spr; /* Man's sprites (Codex) — listed in DR_HAVE once each sheet is in a/ */
  o.fstyle=sty;o.lvl=clamp(Math.round(t-(fl.boss?4:6)),1,60);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;
  if(fl.sch==="chai"){o.color="#c8a24a";if(R.lvl>=5&&R.foeHp!=null&&R.foeHp<.5)o.__ladFx={dmg:{punch:.12,kick:.12,knee:.12,elbow:.12},prep:.04};}
  G.F[id]=o;return id;}
/* our side: Grandpa's lessons → one fx block */
function drBoonFx(R,f,fl){const fx={dmg:{},hit:{}};for(const k of R.boons){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  const S=DR_SCHOOL[fl.sch];if(R.boons.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* register each school as a ring rule so the fight engine applies it (same hook as the tower's rules) */
if(typeof LAD_RULES!=="undefined")for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
/* ---- start / fight / pick / fork / wake ---- */
function drStart(G,ids,lvl){const D=drS(G);if(D.run)return D.run;const team=(ids||[]).filter(id=>G.F[id]&&G.F[id].camp==="player").slice(0,3);if(team.length<1)return null;
  const R={lvl:clamp(lvl||1,1,D.lvl||1),team,hp:{},sta:{},sleep:{},used:{},boons:[],floor:0,seed:Math.floor(Math.random()*1e9),log:[],won:0,practice:drPractice(G,D),pick:null,fork:null,quick:0};
  team.forEach(id=>{R.hp[id]=1;R.sta[id]=0;});if(!R.practice)D.wk=gameWeek(G);D.runs=(D.runs||0)+1;D.run=R;drFloors(R);save();return R;}
function drBout(G,id,live){const D=drS(G),R=D.run;if(!R||R.pick||R.fork||R.done||R.busy)return;const f=G.F[id];if(!f||R.sleep[id])return;const fl=drFloor(R);
  ladClean(G);const foe=drFoe(G,R,fl),fo=G.F[foe];f.__ladHp=R.hp[id];f.__ladSta=Math.round(R.sta[id]||0);f.__ladFx=drBoonFx(R,f,fl);if(R.foeHp!=null)fo.__ladHp=R.foeHp;
  const rounds=fl.boss?5:(R.boons.includes("short")?2:3);LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;R.busy=1;R.last=id;
  if(fl.sch==="chai"&&live)toast(`Young Chai: “${DR_CHAI_LINE[id]||DR_CHAI_DEF}”`);
  const after=F=>{R.busy=0;LAD_RULE=null;LAD_BG=null;const win=ladWin(F)==="A";const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):R.hp[id];
    R.sta[id]=Math.min(40,(R.sta[id]||0)+(R.boons.includes("calm")?3:6));
    if(win){R.hp[id]=Math.max(.05,mine);R.foeHp=null;R.won++;R.log.unshift({id,fl:R.floor,win:1});drNext(G,R);}
    else{const foeLeft=F?clamp(F.B.hp/(F.B.hp0||100),0,1):1;R.foeHp=Math.max(.05,foeLeft);
      if(R.boons.includes("heart")&&!R.used[id]){R.used[id]=1;R.hp[id]=.15;R.log.unshift({id,fl:R.floor,heart:1});}
      else{R.hp[id]=0;R.sleep[id]=1;R.log.unshift({id,fl:R.floor,sleep:1});}
      if(!drAwake(R).length)drEnd(G,false);}
    ladClean(G);save();UI.modal={type:"dream"};render();};
  if(live)UI.modal=null;
  try{ladBout(id,foe,rounds,!!live,"dream",after);}catch(e){console.error("dream",e);R.busy=0;LAD_RULE=null;LAD_BG=null;ladClean(G);render();}}
/* after a won floor: Grandpa's lesson, then (at a part's end) the fork, then the next floor */
function drNext(G,R){const fl=drFloor(R);if(R.floor>=DR_FLOORS-1){drEnd(G,true);return;}
  R.floor++;R.wager=0;if(R.quick)return; /* "ฝันผ่าน" deals one lesson at the end of the part instead */
  const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,R.extra?2:1);R.extra=0;R.forkAfter=fl.boss&&fl.ch<DR_CH.length-1?1:0;}
function drDeal(R,n,take){const r=drRng(R.seed+R.floor*31+R.won*7),keys=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(R))return false;return !["short","school","sight","calm","heart"].includes(k)||!R.boons.includes(k);});
  const out=[];while(out.length<n&&keys.length)out.push(keys.splice(Math.floor(r()*keys.length),1)[0]);return {opts:out,take:take||1};}
function drTake(G,k){const R=drS(G).run;if(!R||!R.pick||!R.pick.opts.includes(k))return;const b=DR_BOON[k];
  if(k==="breath")R.team.forEach(id=>{if(!R.sleep[id])R.hp[id]=Math.min(1,R.hp[id]+.2);});
  else if(k==="rice"){const s=R.team.find(id=>R.sleep[id]);if(s){R.sleep[s]=0;R.hp[s]=.4;R.sta[s]=0;}}
  else R.boons.push(k);
  R.pick.opts=R.pick.opts.filter(x=>x!==k);R.pick.take--;if(R.pick.take<=0||!R.pick.opts.length){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}}save();render();}
function drFork(G,v){const R=drS(G).run;if(!R||!R.fork)return;R.fork=null;
  if(v==="rest"){const k=R.lvl>=2?.2:.35;R.team.forEach(id=>{if(!R.sleep[id]){R.hp[id]=Math.min(1,R.hp[id]+k);R.sta[id]=0;}});}
  else{R.wager=1;R.extra=1;const fl=drFloor(R);fl.t=+(fl.t+.8).toFixed(2);}save();render();}
/* "ฝันผ่าน": sim a whole part when the team clearly outclasses it — one lesson at the end instead of one per floor */
function drCanQuick(G,R){if(!R||R.pick||R.fork||R.busy||R.done)return false;const fl=drFloor(R),c=DR_CH[fl.ch];if(fl.ch>=DR_CH.length-1)return false;
  const first=drFloors(R).findIndex(x=>x.ch===fl.ch);if(R.floor!==first||R.foeHp!=null)return false;const top=Math.max(...drFloors(R).filter(x=>x.ch===fl.ch).map(x=>x.t));
  const aw=drAwake(R);return aw.length&&aw.reduce((n,id)=>n+ovr(G.F[id].a),0)/aw.length>=top+2.5;}
function drQuick(G){const R=drS(G).run;if(!drCanQuick(G,R))return;const ch=drFloor(R).ch;let guard=0;R.quick=1;
  while(!R.done&&R.floor<DR_FLOORS&&drFloor(R).ch===ch&&guard++<12){const aw=drAwake(R).sort((a,b)=>R.hp[b]-R.hp[a]);if(!aw.length)break;drBout(G,aw[0],false);}
  R.quick=0;if(!R.done&&drFloor(R).ch!==ch){const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,1);R.forkAfter=ch<DR_CH.length-1?1:0;}save();UI.modal={type:"dream"};render();}
function drEnd(G,cleared){const D=drS(G),R=D.run;if(!R||R.done)return;R.done=cleared?"win":"lose";const fl=R.won,L=R.lvl;const res={floors:fl,coins:0,dust:0,story:null,unlock:null,title:null};
  D.best[L]=Math.max(D.best[L]||0,fl);
  if(!R.practice){res.coins=Math.round(4*fl*(1+.25*(L-1)))+(cleared?30:0);if(res.coins)shopGain(G,"tower",res.coins);
    const reached=drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch);for(const ch of reached){const k=L+":"+ch;if(!D.clr[k]){D.clr[k]=1;res.dust+=10+5*ch;}}
    if(res.dust)G.dust=(G.dust||0)+res.dust;
    const used=R.team.filter(id=>G.F[id]);if(fl>=drFloors(R).findIndex(x=>x.ch===2))used.forEach(id=>{G.F[id].morale=Math.min(100,(G.F[id].morale||70)+2);});
    if(cleared)Object.values(G.F).forEach(f=>{if(f&&f.camp==="player")f.morale=Math.min(100,(f.morale||70)+2);});}
  for(const ch of drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch))if(!D.story[ch]){D.story[ch]=1;if(res.story==null)res.story=ch;}
  if(cleared){if(L>=(D.lvl||1)&&L<DR_LV_MAX){D.lvl=L+1;res.unlock=L+1;}
    const t=L===1?"Grandpa Chai's Grandkid":L===5?"Heir of the Dream Ring":null;if(t&&!(D.titles||[]).includes(t)){(D.titles=D.titles||[]).push(t);if(!G.ptitle)G.ptitle=t;res.title=t;}}
  res.wake=DR_WAKE[(D.runs||0)%DR_WAKE.length];R.res=res;save();try{AU.sfx&&AU.sfx(cleared?"level":"ui");}catch(e){}}
function drWake(G){const R=drS(G).run;if(!R||R.busy)return;if(!R.done)drEnd(G,false);render();}
TIER.dream={name:"Grandpa Chai's Dream",win:0,lose:0,rep:0,off:1};
/* ---- the window ---- */
const DR_ICO={heal:"💚",punch:"👊",kick:"🦶",knee:"🦵",elbow:"💥",counter:"🛡",heart:"♥",calm:"⏳",rice:"☕",cheer:"📣",clock:"⏱",book:"📘",eye:"👁"}; /* all have pixel versions (pxemoji.js) */
function drBoonCard(k,act){const b=DR_BOON[k];return `<button class="drboon" ${act?`data-act="drtake" data-v="${k}"`:"disabled"}><i class="drbi">${DR_ICO[b.ic]||"✦"}</i><b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}
function dreamHTML(){const D=drS(G),R=D.run;
  if(R&&R.done){const r=R.res||{},st=r.story!=null?DR_STORY[r.story]:null;
    return `<div class="drw"><div class="drhead done"><small>${R.done==="win"?"Beat Young Chai!":"Awake"} · ${esc(DR_LV[R.lvl].n)}</small><h2>Reached floor ${r.floors}/${DR_FLOORS}</h2><p class="drwake">Grandpa: “${esc(r.wake||"")}”</p></div>
      ${R.practice?`<p class="meta">Practice dream — this week's reward is already claimed</p>`:`<p class="drrew">🌟 +${r.coins||0}${r.dust?` · ✦ +${r.dust}`:""}${r.unlock?` · unlocked <b>${esc(DR_LV[r.unlock].n)}</b>`:""}${r.title?` · Title “${esc(r.title)}”`:""}</p>`}
      ${st?`<div class="drstory"><h3>Grandpa's story: ${esc(st[0])}</h3>${st.slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot"><button class="btn gold" data-act="drclear">Back to the dream</button><button class="btn primary" data-act="closeModal">Close</button></div>`;}
  if(!R){const okIds=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).map(f=>f.id);const need=Math.min(3,okIds.length); /* v1.91.504 bug hunt: a camp with fewer than 3 healthy fighters could never enter; injured/away fighters stayed in an old pick */
    const pick=(UI.drPick&&UI.drPick.length?UI.drPick:okIds.slice(0,3)).filter(id=>okIds.includes(id));UI.drPick=pick;
    const lv=clamp(UI.drLv||D.lvl||1,1,D.lvl||1),prac=drPractice(G,D);
    const roster=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a));
    const stories=DR_STORY.map((s,i)=>D.story[i]?`<button class="drst" data-act="drread" data-v="${i}">${esc(s[0])}</button>`:`<span class="drst lock">???</span>`).join("");
    return `<div class="drw"><div class="drhead"><small>A quiet night at camp…</small><h2>Grandpa Chai's Dream</h2><p>Grandpa takes you up the rings of his memories: ${DR_FLOORS} floors · HP doesn't recover between floors · each win earns one of Grandpa's lessons</p></div>
      <div class="drlv">${Array.from({length:DR_LV_MAX},(_,i)=>{const L=i+1,ok=L<=(D.lvl||1);return `<button class="drlvb${L===lv?" on":""}" ${ok?`data-act="drlv" data-v="${L}"`:"disabled"} title="${esc(DR_LV[L].d)}"><b>${L}</b><small>${ok?esc(DR_LV[L].n):"🔒"}</small></button>`;}).join("")}</div>
      <p class="meta">${esc(DR_LV[lv].n)}: ${esc(DR_LV[lv].d)} · best floor ${D.best[lv]||0}/${DR_FLOORS}</p>
      ${need?"":`<p class="meta center">No fighter is ready right now (injured or away) · come back to dream once they recover</p>`}${need&&need<3?`<p class="meta center">Fighters ready: ${need} ready · you can climb, but it is harder</p>`:""}<div class="rdpick drpick">${roster.map(f=>{const on=pick.includes(f.id);return `<button class="rdpf${on?" on":""}" data-act="drpick" data-v="${f.id}" aria-pressed="${on}"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small></button>`;}).join("")}</div>
      <details class="ladguide"><summary>Grandpa's stories (${Object.keys(D.story).length}/${DR_STORY.length})</summary><div class="drsts">${stories}</div></details>
      ${UI.drRead!=null&&D.story[UI.drRead]?`<div class="drstory"><h3>${esc(DR_STORY[UI.drRead][0])}</h3>${DR_STORY[UI.drRead].slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot">${!need?`<button class="btn gold need" disabled>No fighter is ready</button>`:pick.length>=need?`<button class="btn gold" data-act="drgo">${prac?"Practice dream (no rewards)":"Enter the dream"}</button>`:`<button class="btn gold need" disabled>Pick ${need-pick.length} fighters</button>`}<button class="btn primary" data-act="closeModal">Close</button></div>`;}
  /* in a run */
  const fl=drFloor(R),S=DR_SCHOOL[fl.sch]||{},F=drFloors(R),ch=DR_CH[fl.ch];
  const path=DR_CH.map((c,ci)=>`<li class="${ci<fl.ch?"past":ci===fl.ch?"now":""}"><b>${esc(c.n)}</b><span>${F.map((x,i)=>x.ch===ci?`<i class="${i<R.floor?"ok":i===R.floor?"cur":""}${x.boss?" boss":""}"></i>`:"").join("")}</span></li>`).join("");
  const peek=R.boons.includes("sight")?F.slice(R.floor+1,R.floor+3).map(x=>esc((DR_SCHOOL[x.sch]||{}).n||"")).join(" · "):"";
  const team=R.team.map(id=>{const f=G.F[id];if(!f)return "";const out=!!R.sleep[id],weak=S.weak&&fightStyle(f)===S.weak;
    return `<button class="rdm${UI.drSel===id?" sel":""}${out?" out":""}${weak&&!out?" react":""}" data-act="drsel" data-v="${id}" ${out||R.pick||R.fork?"disabled":""}><img src="${faceSrc(id,out?"sad":"happy")}" alt=""><b>${esc(f.name)}</b>
      <i class="rdhp"><u style="width:${Math.round((R.hp[id]||0)*100)}%"></u></i><small>${out?"Deep sleep":weak?"Counters this style":`Fatigue ${Math.round(R.sta[id]||0)}`}</small></button>`;}).join("");
  const boons=R.boons.length?`<div class="drown">${R.boons.map(k=>`<span title="${esc(DR_BOON[k].d)}">${DR_ICO[DR_BOON[k].ic]||"✦"} ${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:"";
  let mid="",foot="";
  if(R.pick){mid=`<div class="drpickb"><h3>Grandpa's lesson ${R.pick.take>1?` (pick ${R.pick.take})`:""}</h3><div class="drboons">${R.pick.opts.map(k=>drBoonCard(k,1)).join("")}</div></div>`;foot=`<button class="btn" data-act="drskip">Skip</button>`;}
  else if(R.fork){mid=`<div class="drpickb"><h3>A fork in the dream</h3><div class="drboons"><button class="drboon" data-act="drfork" data-v="rest"><i class="drbi">♥</i><b>Rest under the mango tree</b><small>Everyone recovers ${R.lvl>=2?20:35}% and clears tiredness</small></button><button class="drboon" data-act="drfork" data-v="bet"><i class="drbi">✦</i><b>Wager bout</b><small>Next floor is harder, but you get 2 of Grandpa's lessons</small></button></div></div>`;}
  else{const sel=UI.drSel&&!R.sleep[UI.drSel]?UI.drSel:null;
    foot=`${drCanQuick(G,R)?`<button class="btn" data-act="drquick">Dream through this part</button>`:""}${sel?`<button class="btn" data-act="drgo1" data-v="sim">Simulate</button><button class="btn gold" data-act="drgo1" data-v="live">Send ${esc(G.F[sel].name)} — fight!</button>`:`<button class="btn gold need" disabled>Tap a fighter first</button>`}`;}
  return `<div class="drw"><div class="drhead run"><small>${esc(DR_LV[R.lvl].n)}${R.practice?" · practice dream":""} · floor ${R.floor+1}/${DR_FLOORS}</small><h2>${fl.boss?"👑 ":""}${esc(fl.n)}</h2>
      <p class="drsch"><b>${esc(S.n||"")}</b> ${esc(S.d||"")}${S.weak?` · weak to ${esc((typeof FSTYLE!=="undefined"&&FSTYLE[S.weak])||"")}`:""} · ${fl.boss?5:(R.boons.includes("short")?2:3)} rounds ${R.foeHp!=null?` · HP left ${Math.round(R.foeHp*100)}%`:""}${R.wager?" · wager":""}</p>${fl.boss&&DR_BOSS_LINE[fl.n]?`<p class="drbl">“${esc(DR_BOSS_LINE[fl.n])}”</p>`:""}${peek?`<p class="meta">Next: ${peek}</p>`:""}</div>
    <ol class="drpath">${path}</ol>${mid}<div class="rdparty">${team}</div>${boons}<p class="drwkrow"><button class="drwk${UI.drWakeAsk?" ask":""}" data-act="drwake">${UI.drWakeAsk?`Tap again to wake · ends the run at floor ${R.floor+1}/${DR_FLOORS}`:"Wake up (end this run)"}</button></p></div>
    <div class="mfoot">${foot}<button class="btn primary" data-act="closeModal" title="Close the window; you can keep climbing later">Pause</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.dream=dreamHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn())return;UI.drWakeAsk=0;UI.modal={type:"dream"};render();},
  drlv:d=>{UI.drLv=+d.v;render();},
  drpick:d=>{const cur=(UI.drPick||[]).slice(),i=cur.indexOf(d.v);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(d.v);}UI.drPick=cur;render();},
  drread:d=>{UI.drRead=UI.drRead===+d.v?null:+d.v;render();},
  drgo:()=>{if(!drStart(G,UI.drPick,UI.drLv||drS(G).lvl)){toast("Pick your fighters first");return;}UI.drSel=null;render();},
  drsel:d=>{UI.drSel=d.v;UI.drWakeAsk=0;render();},
  drgo1:d=>{UI.drWakeAsk=0;if(UI.drSel)drBout(G,UI.drSel,d&&d.v==="live");},
  drtake:d=>drTake(G,d.v),
  drskip:()=>{const R=drS(G).run;if(R&&R.pick){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}save();render();}},
  drfork:d=>drFork(G,d.v),
  drquick:()=>drQuick(G),
  drwake:()=>{if(!UI.drWakeAsk){UI.drWakeAsk=1;render();return;}UI.drWakeAsk=0;drWake(G);},
  drclear:()=>{drS(G).run=null;UI.drSel=null;save();render();},
});
