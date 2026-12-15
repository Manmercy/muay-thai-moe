/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
const FEAT_NAME={gift:"Gift",staff:"Team",fac:"Upgraded ",dgift:"Daily gift box",cards:"Guard",merch:"Merch",decor:"Decor",hall:"The "};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;const w=FEAT_WK[k];if(w==null)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean))return true; /* v1.91.488: …or with the first achievement badge */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?"<i class=\"ftnew\">NEW</i>":"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","The kids train hard all week. A little something goes a long way."],["coach","The Characters page has a \"Gift\" button now, once per person per week. Give what she likes and you will grow closer faster than with any old present."]],
 staff:[["coach","The camp is getting a name. Kids around here are asking about lessons."],["coach","Under Camp there is a \"Team\" tab for students and hiring coaches, and an \"Upgrade\" tab to fix the camp one thing at a time. No need to do it all at once."]],
 dgift:[["coach","From this week there is a gift box at the top right. You can claim it once a day."],["coach","Some days it is cash, some days an item. Grab it whenever you open the game."]],
 cards:[["coach","I like keeping photos of the camp's big moments. They've turned into cards now."],["coach","Cards can be equipped on fighters to make training pay off more. Check each fighter's training card and the card album on the Characters page."]],
 merch:[["coach","People around the district are asking for Sirichai camp shirts now, you know."],["coach","The \"Merch\" tab under Camp lets us make things to sell for extra income. Start small."]],
 decor:[["coach","Grandpa's camp looks a bit run-down. Want to make it nicer?"],["coach","The \"Decor\" tab lets you change the trees, ring and running track. A nicer camp brings in more students."]],
 hall:[["coach","Every trophy and certificate is up in the trophy room now."],["coach","The \"Trophies\" tab under Camp shows what we've won and the certificates still missing."]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;}},{n:"nar",t:`Kru Daeng walks over with his old notebook · New: ${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"We've got two fighters now. Let them spar. A heavy bag never hits back."},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"The training page has a \"Sparring\" button. Tap two faces to pair them. Whoever is better at something teaches the other, so both grow faster, and the longer a pair stays together the better they click."},
   {n:"coach",t:"Don't feel like sorting it out? Hit \"Auto-pair\" and I'll do it."}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}
