/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
/* v1.91.516 (Man: "open them one at a time"): camps started from this version (G.lean.v 2) get ONE new thing a week —
   1 train + first fight · 2 camp activity · 3 characters + chat · 4 a day out · 5 gifts · 6 camp page · 7 daily gift · 8 cards · 9 goods · 10 decor · 11 trophies.
   Camps already running keep the timetable they started with. */
const FEAT_WK2={hang:4,gift:5,staff:6,fac:6,dgift:7,cards:8,merch:9,decor:10,hall:11};
const TLOCK_PX=typeof pxIcon==="function"?pxIcon(["..kkkk..",".k....k.",".k....k.","kkkkkkkk","kyyyyyyk","kyykkyyk","kyyyyyyk","kkkkkkkk"],{k:"#8d7fb0",y:"#4a3f68"}):"";
const TAB_WK={people:3,camp:6};
const lean2=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&G.lean&&G.lean.v>=2);
/* a tab stays in its place, dimmed with a padlock, until its week — or until the story sends the player there (then it stays open) */
const tabWk=k=>(typeof TAB_WK3!=="undefined"&&lean3()?TAB_WK3:TAB_WK)[k];
function tabLocked(k){if(!lean2()||!TAB_WK[k]||gameWeek(G)>=tabWk(k)||(G.lean.op&&G.lean.op[k]))return false;
  if(UI.tab===k){G.lean.op=G.lean.op||{};G.lean.op[k]=1;return false;}return true;}
const FEAT_NAME={gift:"Gift",staff:"Team",fac:"Upgraded ",dgift:"Daily gift box",cards:"Guard",merch:"Merch",decor:"Decor",hall:"The "};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;if(typeof lean3==="function"&&lean3()){const x=st3On(k);return x==null?true:x;}const w=(lean2()?FEAT_WK2:FEAT_WK)[k];if(w==null)return true;
  if((k==="staff"||k==="fac")&&G.lean.op&&G.lean.op.camp)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean)&&(!lean2()||gameWeek(G)>=4))return true; /* v1.91.488: …or with the first achievement badge · v1.91.561: not before week 4 of a new camp */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?"<i class=\"ftnew\">NEW</i>":"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","The kids train hard all week. A little something goes a long way."],["coach","The Characters page has a \"Gift\" button now, once per person per week. Give what she likes and you will grow closer faster than with any old present."]],
 staff:[["coach","The camp is getting a name. Kids around here are asking about lessons."],["coach","Under Camp there is a \"Team\" tab for students and hiring coaches, and an \"Upgrade\" tab to fix the camp one thing at a time. No need to do it all at once."]],
 dgift:[["coach","From this week a gift box drops into the camp yard every day. Tap it and it is yours"],["coach","There is stardust or a card inside. Keep playing for a while and another box will drop"]],
 cards:[["coach","I like keeping photos of the camp's big moments. They've turned into cards now."],["coach","Fighters can wear cards, and training pays off more. See what you own in \"Card album\" on the People page. New ones come from \"Gacha\", right beside it"]],
 merch:[["coach","People around the district are asking for Sirichai camp shirts now, you know."],["coach","The \"Merch\" tab under Camp lets us make things to sell for extra income. Start small."]],
 decor:[["coach","Grandpa's camp looks a bit run-down. Want to make it nicer?"],["coach","The \"Decor\" tab lets you change the trees, ring and running track. A nicer camp brings in more students."]],
 hall:[["coach","Every trophy and certificate is up in the trophy room now."],["coach","The \"Trophies\" tab under Camp shows what we've won and the certificates still missing."]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&!(typeof lean3==="function"&&lean3())&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;if(k==="cards"&&lean2())G.cardPend=[];/* cards found before the album opened wait in it, not in a row of pop-ups */}},{n:"nar",t:`Kru Daeng walks over with his old notebook · New: ${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"We've got two fighters now. Let them spar. A heavy bag never hits back."},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"The training page has a \"Sparring\" button. Tap two faces to pair them. Whoever is better at something teaches the other, so both grow faster, and the longer a pair stays together the better they click."},
   {n:"coach",t:"Don't feel like sorting it out? Hit \"Auto-pair\" and I'll do it."}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}

/* ================= v1.91.516 (playtest: "hard to understand, what do I do next?") — Kru Daeng's one next step on the home page =================
   One line: what to do, what it gives, a button that goes there. Each step stops showing once the player has done it in three weeks;
   when all are learned his normal weekly advice takes over. New camps only (G.lean.v 2). */
const NB_N=3;
const NEXT_OPEN={2:"Camp activities",3:"Chat with your fighters",4:"Days out",5:"Gift",6:"Camp",7:"Daily gift box",8:"Guard",9:"Camp goods",10:"Decorate the camp",11:"Trophy Room"};
const NX3={2:"Camp activities",3:"Chat with your fighters",4:"Days out",6:"Gift",8:"Camp",10:"Guard"};
const nextOpen=w=>(typeof lean3==="function"&&lean3()?NX3:NEXT_OPEN)[w];
function nbStep(){if(!lean2()||(G.season||1)>1||G.week>12)return null;const D=G.lean.did||{},R=roster(G),f=R.find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x));
  const learn=k=>(D[k]||0)<NB_N;
  if(f&&learn("train"))return {s:`${f.name} hasn't trained yet. Training makes her stronger`,t:`${f.name} hasn't trained this week. Training raises her stats.`,act:{k:"tab",v:"train",label:"Go to training"}};
  if(G.week>1&&!G.campUsed&&learn("act"))return {s:"Pick a camp activity for cash or stats",t:"Pick one camp activity. It gives cash or raises stats.",act:{k:"campacts",label:"Choose activity"}};
  if(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")&&learn("fight"))return {s:"A fight offer is in. Green ones are easier to win",t:"You have fight offers. Take a green-tag opponent first: easier to beat, and it pays cash and fame.",act:{k:"tab",v:"fights",label:"See opponents"}};
  if(!weekTodo().length&&(learn("train")||learn("act")||learn("fight"))){const n=nextOpen(G.week+1);return {s:"All done. You can end the week.",t:`All done. You can end the week.${n?` Opens next week: ${n}`:""}`,act:{k:"endweek",label:"End week"}};}
  return null;}
/* counted when the week closes, from what the player really did */
{const _wf=weekFinish;weekFinish=function(G){try{if(G&&G.lean&&G.lean.v>=2&&!G.casual&&(G.season||1)===1){const D=G.lean.did=G.lean.did||{},R=roster(G);
    if(R.some(f=>trLocked(f)))D.train=(D.train||0)+1;if(G.campUsed)D.act=(D.act||0)+1;if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))D.fight=(D.fight||0)+1;}}catch(e){}
  const r=_wf.apply(this,arguments);try{if(G&&G.lean&&G.lean.v>=2){G.lean.c0=G.lean.c1!=null?G.lean.c1:null;G.lean.c1=G.cash;G.lean.r0=G.lean.r1;G.lean.r1=nbRank();}}catch(e){}return r;};}
/* v1.91.516 (Man: "the reading load is high"): weeks 1–5 of a new camp hide what it can't use yet (style.css html.nbq) */
const nbRank=()=>{const f=roster(G)[0];if(!f)return null;const i=standings(G,f.div||"A").findIndex(r=>r.f.id===f.id);return i<0?null:i+1;}; /* the same rank the home goal shows */
function nbq(){return lean2()&&(G.season||1)===1&&G.week<=5;}
{const _r=render;render=function(){try{document.documentElement.classList.toggle("nbq",!!nbq());if(lean2()&&G.week===1&&G.lean.c1==null){G.lean.c1=G.cash;G.lean.r1=nbRank();}}catch(e){}return _r.apply(this,arguments);};}
Object.assign(ACT,{tablock:d=>{toast(`${d.v==="camp"?"Camp":"Portrait"} Opens week ${tabWk(d.v)}`);}});
{const _t=ACT.tab;ACT.tab=function(d,e){if(d&&d.key&&tabLocked(d.v))return ACT.tablock(d);return _t.apply(this,arguments);};}

/* ================= v1.91.516 (playtest: "why do the camp activities, what do I get?") — everyone: the card says what it gives (green) and costs (orange),
   the result screen shows the numbers that moved, before and after ================= */
const ACT_GIVE={class:["Cash +฿1,000","Fatigue +6"],rest:["Fatigue −4"],drum:["Kick, punch, stardust"],run:["Speed, stamina, stardust"],somtam:["Cash, fame, stardust"],live:["Sales cash, stardust"],promo:["Fame +0.6"],repair:["Camp looks better, morale +3"],
 merit:["Morale +5, trust +1"],clip:["Fame +0.9","Fatigue +3"],spar:["EXP +25 for everyone","Fatigue +8"],ladies:["Cash +฿2,500","Fatigue +5"],massage:["Fatigue −12, morale +3"],media:["Fame +2, morale +4"]};
function actGive(k){if(!ACT_GIVE[k]||(typeof actTier==="function"&&actTier(G,k)))return "";const [a,b]=ACT_GIVE[k];return `<em class="agv">${a}</em>${b?` <em class="acs">${b}</em>`:""}`;}
function campSnap(){const R=roster(G),av=k=>R.length?R.reduce((s,f)=>s+(f[k]||0),0)/R.length:0;
  return {cash:G.cash,rep:G.rep||0,dust:G.dust||0,beauty:(G.camp&&G.camp.beauty)||0,fat:av("fatigue"),mor:av("morale"),tr:av("trust"),a:Object.fromEntries(R.map(f=>[f.id,{...f.a}])),inj:R.reduce((s,f)=>s+(f.injury||0),0)};}
function campDiff(s){const e=campSnap(),L=[],row=(n,x,y,fx,bad)=>{const X=fx(x),Y=fx(y);if(X!==Y)L.push([n,X,Y,(y>x)!==!!bad]);};
  const r0=x=>String(Math.round(x)),r1=x=>x.toFixed(1),r2=x=>x.toFixed(2);
  row("Cash",s.cash,e.cash,fmt);row("Fame",s.rep,e.rep,r1);
  const up={};for(const f of roster(G)){const o=s.a[f.id];if(!o)continue;for(const k in f.a)if(Math.abs(f.a[k]-(o[k]||0))>.004)(up[k]=up[k]||[]).push([f,o[k],f.a[k]]);}
  for(const k in up)if(ATTR_LABEL[k]){const [f,x,y]=up[k].sort((p,q)=>(q[2]-q[1])-(p[2]-p[1]))[0];row(`${ATTR_LABEL[k]} · ${f.name}`,x,y,r2);}
  row("Fatigue",s.fat,e.fat,r0,1);row("Morale",s.mor,e.mor,r0);row("Trust",s.tr,e.tr,r0);row("Camp looks",s.beauty,e.beauty,r0);row("Stardust",s.dust,e.dust,r0);
  return L.slice(0,6);}
const campDiffHTML=L=>`<ul class="cdiff">${L.map(([n,x,y,ok])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}</span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
/* the numbers replace the note, except where the note says something the numbers can't */
const cnoteRest=(t,L)=>String(t||"").split(" · ").filter(p=>!L.some(r=>p.startsWith(r[0]+" ")&&/\d$/.test(p))).join(" · ");
const CNOTE_KEEP=new Set(["promo","tape","clinicday","live","ramfuk","spar"]);
{const _ca=ACT.campact;ACT.campact=function(d){const s=campSnap(),r=_ca.apply(this,arguments);try{const M=UI.modal;if(M&&M.type==="campres"&&M.k===d.v){M.d=campDiff(s);render();}}catch(e){}return r;};}

/* v1.91.516 (playtest: "when the camp page opens, tell me what each upgrade gives") — the first visit offers two ways, side by side, then shows the number that moved */
function upFirstDue(){return lean2()&&!(typeof lean3==="function"&&lean3())&&(G.season||1)===1&&G.week>=6&&G.week<=9&&!gtDone("cp")&&!(G.fac.gym||0)&&!(G.fac.classroom||0);}
function upFirstOpt(){const cap=studentCap(G),d=studentDemand(G),n=Math.max(0,Math.min(d,cap+3)-Math.min(d,cap));
  return {gym:{ic:"💪",t:"Fighters improve faster",row:["Training results","+0%","+10%"]},
   classroom:{ic:"🏫",t:"Earn more each week",row:["Student places",String(cap),String(cap+3)],x:n?`Students: ${n} waiting to join, adds ${fmt(n*studentFee(G))} per week`:`Each student pays ${fmt(studentFee(G))} per week`}};}
XMODAL.upfirst=m=>{if(m.done){const [n,x,y]=m.row;return {foot:false,body:`<div class="campres skip"><div class="cr-res"><h2>Upgraded ${esc(FACILITIES[m.done].name)}</h2>${campDiffHTML([[n,x,y,true],["Cash",fmt(m.c0),fmt(G.cash),false]])}
    <p class="cr-note">More upgrades are under the Upgrade button on this page</p><div class="mfoot"><button class="btn primary" data-act="closeModal">Great!</button></div></div></div>`};}
  const O=upFirstOpt();return {foot:false,body:`<h2>Your first camp upgrade</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> Two ways to go. You can do the other one later.</span></div>
   <div class="upf">${Object.entries(O).map(([k,o])=>{const c=FACILITIES[k].cost[0];return `<button class="actbtn" data-act="upfirst" data-v="${k}" ${G.cash<c?"disabled":""}><small>${o.t}</small><b>${o.ic} ${FACILITIES[k].name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button>`;}).join("")}</div>
   <p class="meta">Cash now: ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">Later</button></div>`};};
Object.assign(ACT,{upfirst:d=>{const o=upFirstOpt()[d.v];if(!o)return;const c0=G.cash;if(!buyFacility(G,d.v))return;save();AU.sfx("build");UI.modal={type:"upfirst",done:d.v,row:o.row,c0};render();}});
{const _t=ACT.tab;ACT.tab=function(d){const due=d&&d.v==="camp"&&upFirstDue();const r=_t.apply(this,arguments);if(due&&UI.tab==="camp"&&!UI.modal){gtMark("cp");featSeen("staff");featSeen("fac");UI.modal={type:"upfirst"};save();render();}return r;};}
