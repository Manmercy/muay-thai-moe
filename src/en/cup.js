/* v1.91.256 (Man): year 2 gets a goal — the District Cup, a three-fighter team tournament. Arc 1 ends here: our three against
   Golden Tiger with Ploy as captain and Fah beside her. Rounds in weeks 8, 15 and 22 (three bouts each, two wins go through).
   After the final Golden Tiger turns on both of them (Ploy is pushed onto a hurt knee, Fah is thrown off the team for trying to stop it),
   and both end up at our gate around mid-year whatever the closeness — closeness only brings them sooner and warmer.
   Saves already past week 3 of year 2, or beyond year 2, never see the cup. */
TIER.cup={name:"District Cup Team Bouts",win:9000,lose:4000,rep:2};
TIER.cupfin={name:"District Cup Team Bouts · Final",win:15000,lose:6000,rep:3};
const CUP_WK=[8,15,22],CUP_TEAM=["San Sai All-Stars","Mae Rim All-Stars"];
const cupS=G=>G.cup||null;
const cupOn=G=>!!(G.cup&&!G.cup.done&&(G.season||1)===G.cup.season);
const cupLetJoin=G=>!G.cup||!!G.cup.done||(G.season||1)!==G.cup.season; /* Fah and Ploy wait for the final */
function cupWeekly(G){if(G.cup||(G.season||1)!==2||(G.week||1)>3)return;G.cup={season:2,round:0,res:{},done:0};}
const cupAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
/* our three: best available, one per bout; their side matches each one's division */
function cupLineup(G){return roster(G).filter(f=>cupAv(G,f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3);}
/* v1.91.563: the cup now waits for Arc 1, so Fah — sometimes Ploy too — has usually moved in with us before it starts. Their old lines on Golden Tiger's side
   play only while they are still there; otherwise the pair that took their places speaks (Petchara, Baiyok) */
const cupFah=G=>inCamp(G,"fah"),cupPloy=G=>inCamp(G,"ploy"),cupPloyRv=G=>!!(G.F.ploy&&G.F.ploy.camp==="rival"&&!((G.flags||{}).ployV));
const cupPet=G=>{const f=G.prodigy&&G.F[G.prodigy.A];return !!f&&f.camp==="rival";};
function cupFoes(G,n,ours,taken){const used=[...(taken||[])];
  if(n===3){if(typeof tgSquad==="function")tgSquad(G);/* Amphan and Thongkwao join the Golden Tiger side a year early */ensureStageNPCs(G,"district");const tg=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie&&!(f.injury>0));
    return ours.map(me=>{const pref=[G.F.ploy,G.F.fah].filter(f=>f&&f.camp==="rival"&&f.div===me.div&&!used.includes(f.id)&&(f.id!=="ploy"||cupPloyRv(G)));
      const o=pref[0]||tg.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||Object.values(G.F).filter(f=>f.camp==="npc"&&/^x/.test(f.id)&&f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(o)used.push(o.id);return o||null;});}
  ensureStageNPCs(G,n===1?"local":"district");const pool=Object.values(G.F).filter(f=>f.camp==="npc"&&!(f.injury>0)&&(n===1?/^l/.test(f.id):/^x/.test(f.id)));
  return ours.map(me=>{const o=pool.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>Math.abs(ovr(a.a)-ovr(me.a)+(n===1?.8:0))-Math.abs(ovr(b.a)-ovr(me.a)+(n===1?.8:0)))[0];if(o)used.push(o.id);return o||null;});}
function cupBook(G,n){const C=G.cup,wk=Math.max(CUP_WK[n-1],G.week+1),ours=cupLineup(G),foes=cupFoes(G,n,ours),tier=n===3?"cupfin":"cup",T=TIER[tier];C.lineup=C.lineup||{};C.lineup[n]=[];
  ours.forEach((me,i)=>{const o=foes[i];if(!o)return;G.bookings=G.bookings.filter(b=>!((b.a===me.id||b.b===me.id)&&Math.abs(b.week-wk)<=1&&!b.cup));
    G.bookings.push({id:`cup${n}_${absWeek(G)}_${me.id}`,a:me.id,b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});C.lineup[n].push([me.id,o.id]);});
  C.round=n;C.booked=n;(C.wk=C.wk||{})[n]=wk;return C.lineup[n];}
function cupRecord(G,b,res){const C=G.cup;if(!C)return;C.res[b.cup]=C.res[b.cup]||[];if(C.res[b.cup].some(r=>r.id===b.id))return;C.res[b.cup].push({id:b.id,a:b.a,b:b.b,w:res==="W"});}
/* a booked rival left before the bout (Fah moved in, Ploy hurt her knee): the next one on their side takes her place, our girl keeps her fight */
function cupMend(G){const C=G.cup;if(!cupOn(G)||!C.booked)return;const n=C.booked,wk=(C.wk||{})[n],L=(C.lineup||{})[n]||[],tier=n===3?"cupfin":"cup",T=TIER[tier];if(!wk||G.week>wk)return;
  for(const p of L){if(G.bookings.some(b=>b.cup===n&&b.a===p[0])||((C.res||{})[n]||[]).some(r=>r.a===p[0])||!cupAv(G,p[0]))continue;
    const o=cupFoes(G,n,[G.F[p[0]]],L.map(x=>x[1]))[0];if(!o)continue;p[1]=o.id;G.bookings.push({id:`cup${n}_${absWeek(G)}_${p[0]}`,a:p[0],b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});}}
const cupDue=(G,n)=>cupOn(G)&&G.cup.booked===n&&G.week>((G.cup.wk||{})[n]||CUP_WK[n-1])&&!G.bookings.some(b=>b.cup===n);
const cupWins=(G,n)=>((G.cup.res||{})[n]||[]).filter(r=>r.w).length;
const cupNames=(G,n)=>(G.cup.lineup&&G.cup.lineup[n]||[]).map(([a])=>G.F[a]&&G.F[a].name).filter(Boolean).join(" · ");

EVENTS.push(
 /* week 2 · the poster */
 {id:"cup_open",pri:4,look:"casual",bg:"market",when:G=>cupOn(G)&&G.week>=2&&!G.cup.round,steps:[
  {n:"nar",t:"A huge vinyl banner goes up outside the market: 'Women's Team Muay Thai · District Chief's Cup · Three to a team'."},
  {n:"coach",t:"Three to a team, one bout each, two wins go through, three rounds to the cup. …Grandpa Chai once took a team to the final, back when I was young."},
  {inject:G=>cupGuests(G)},
  {inject:G=>{const n=roster(G).length;return n>=3?[{n:"kati",f:"angry",l:"casual",t:"Our team's full! See you in the final!"}]
    :[{n:"kati",f:"angry",l:"casual",t:"There are only "+n+" of us, Kru."},{n:"coach",t:"There's time before the first round in week eight. Go find teammates. There are plenty of fighters hesitating outside our gate."}];}},
  {n:"nar",t:"(District Cup team bouts · first round week 8 · semi-final week 15 · final week 22 · three fighters per team, two wins go through)"},
  {fx:G=>{G.cup.round=.5;}}]},
 /* rounds 1 and 2: the line-up, two weeks before */
 ...[1,2].map(n=>({id:"cup_r"+n,pri:4,look:"casual",bg:"camp",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[n-1]-2&&G.cup.round===(n===1?.5:1.5),steps:[
  {inject:G=>{const L=cupBook(G,n),foe=CUP_TEAM[n-1];
    const head=[{n:"nar",t:n===1?`The first-round draw is in: Sirichai face the ${foe}. Bouts in week ${CUP_WK[0]}`:`Semi-final: Sirichai face the ${foe}, a team that just won three–nil. Bouts in week ${CUP_WK[1]}`}];
    if(!L.length)return [...head,{n:"coach",t:"Nobody's fit to fight. …We withdraw this round."}];
    return [...head,{n:"nar",t:`(Sending in: ${cupNames(G,n)}${L.length<3?` · ${3-L.length} short, counted as losses`:""})`},
     ...(L.length<3?[{n:"coach",t:"A missing fighter is a point handed to them. We'll have to win every bout we've got."}]:[]),
     n===1?{n:"kati",f:"happy",l:"casual",t:"Our camp's first team fight… let me go first."}
      :{n:"coach",t:"This round won't be easy. The Mae Rim All-Stars all kick hard. Get to the final first, then think about Golden Tiger."}];}}]})),
 ...[1,2].map(n=>({id:"cup_r"+n+"_res",pri:5,look:"casual",bg:"camp",when:G=>cupDue(G,n)&&G.cup.round===n,steps:[{inject:G=>cupRoundResult(G,n)}]})),
 /* the final: Golden Tiger (week 20 line-up, bouts week 22) */
 {id:"cup_final",pri:5,look:"casual",bg:"hall",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[2]-2&&G.cup.round===2.5,steps:[{inject:G=>cupFinalSteps(G)}]},
 {id:"cup_final_res",pri:6,look:"fight",bg:"final",when:G=>cupDue(G,3)&&G.cup.round===3,steps:[{inject:G=>cupFinalResult(G)}]},
 /* knocked out early: Golden Tiger lifts the cup and we watch what it costs them */
 {id:"cup_watch",pri:5,look:"casual",bg:"final",when:G=>cupOn(G)&&!!G.cup.out&&G.week>=CUP_WK[2]+1,steps:[{inject:G=>cupWatch(G)}]},
 /* after the final: Golden Tiger turns on Fah (Ploy's knee follows in ploy_injury) */
 {id:"cup_fah_out",pri:5,look:"casual",bg:"night",when:G=>!!(G.cup&&G.cup.done)&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+1&&fahRival(G)&&!!G.F.fah.met,steps:[
  {n:"nar",t:"News from Golden Tiger reaches the market before anyone does: the night after the final, the head coach ordered Ploy to spar on a swollen left knee, 'so people see Golden Tiger's captain never stops'."},
  {n:"nar",t:"Fah walked up into the training ring, knocked the sparring partner's pads aside, and stood in front of Ploy in front of everyone."},
  {n:"npc",who:"Boss Suea",t:"(In a clip shared all over the market) A fighter who disobeys her coach is no longer a Golden Tiger fighter. Fah's contract ends tonight."},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"sad",l:"casual",t:"Fah got thrown out for protecting Ploy… where's she going to go now?"}]:[{n:"kati",f:"sad",l:"casual",t:"Fah got thrown out for protecting Ploy… where's she going to go now?"}]},
  {n:"coach",t:"Don't worry. That girl knows the way here."},
  {fx:G=>{G.cup.fahFree=1;G.F.fah.bond=Math.max(G.F.fah.bond||0,40);G.seen.fah_trainer=true;}}]}
);

const cupBoss=t=>({n:"npc",who:"Boss Suea",t}),cupPetS=t=>({n:"npc",who:"Petchara",t}),cupFahS=(f,t)=>({n:"fah",f,l:"casual",t}),cupPloyS=(f,t)=>({n:"ploy",f,l:"casual",t});
/* who climbs out of the gold pickup */
function cupGuests(G){const run=(G.s2||{}).ploy==="yes"?[{n:"nar",t:"As we pass each other, Ploy speaks low enough that only our side hears."},{n:"ploy",f:"flustered",t:"Five tomorrow, same as always. …But in the ring, I won't go easy on you."}]:[],ask={n:"ploy",f:"happy",t:"How many fighters does Sirichai have now? A team needs three. Three not counting Kru Daeng."},wait={n:"fah",f:"happy",t:"I'll be waiting in the final! If you don't make it, I'll send you a photo of the cup!"};
  if(cupPloyRv(G)&&!cupFah(G))return [{n:"nar",t:"A gold pickup gives a long blast of its horn by the poster. Boss Suea climbs out with two fighters in black trimmed with gold."},
    cupBoss("This cup's already booked for Golden Tiger! Captain Ploy and rising star Fah. Whoever the third is, we win anyway."),ask,wait,...run];
  if(cupPloyRv(G))return [{n:"nar",t:"A gold pickup gives a long blast of its horn by the poster. Boss Suea climbs out with Ploy, in black trimmed with gold. The seat beside hers is empty."},
    cupBoss("This cup's already booked for Golden Tiger! Let whoever wants to leave, leave. My captain's right here. Whoever the rest are, we win anyway."),ask,
    cupFahS("happy","Count me in! I'm on this side now. You'd better get ready, Ploy!"),...run];
  return [{n:"nar",t:"A gold pickup gives a long blast of its horn by the poster. Boss Suea climbs out alone."},
    cupBoss("This cup's already booked for Golden Tiger! Anyone who walks out, I can replace in a day."),
    ...(cupPloy(G)?[cupPloyS("happy","…I gave that camp ten years, and they really did replace me in a day. That was the day I knew where I should be.")]:[]),
    ...(cupFah(G)?[cupFahS("angry","One day, huh!? Then let's see in the final whose kick lands louder, the new girl's or mine!")]:[wait])];}
/* the old kneeling pair, or the new one, after our semi-final */
function cupSemiTalk(G){const wait={n:"fah",f:"happy",t:"I said I'd wait! Get ready!"},mine=cupFahS("happy","My old camp in the final! I'm going up first!");
  if(cupPloyRv(G))return [{n:"ploy",f:"happy",t:"You made it, Sirichai. …I'll be waiting in the final. I won't hold back."},cupFah(G)?mine:wait];
  return [...(cupPet(G)?[{n:"nar",t:"At ringside, someone in gold-trimmed black has been watching since round one."},cupPetS("See you in the final. …I'm the one standing in Ploy's place now.")]:[]),
    ...(cupPloy(G)&&cupPet(G)?[cupPloyS("sad","It's cold in that spot, Petchara. …See you in the final.")]:[]),cupFah(G)?mine:wait];}
function cupRoundResult(G,n){const C=G.cup,R=(C.res[n]||[]),w=R.filter(r=>r.w).length,sent=(C.lineup[n]||[]).length,won=w>=2;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"Win":"Loss"} ${G.F[r.b].name}`).join(" · ")||"no bouts";
  if(won){C.round=n+.5;G.rep+=1;
    return [{n:"nar",t:`Result of the ${n===1?"first round":"semi-final"}: ${lines} · Sirichai win ${w} to ${3-w}`},
     n===1?{n:"coach",t:"Through the first round! Grandpa Chai must be smiling. On to the semi-final."}:{n:"coach",t:"Into the final! This time we get Golden Tiger at full strength."},
     ...(n===2?cupSemiTalk(G):[])];}
  C.out=n;C.round=n+.5;
  return [{n:"nar",t:`Result of the ${n===1?"first round":"semi-final"}: ${lines} · Sirichai lose ${w} to ${3-w}`+(sent<3?` (only ${sent} fighters)`:"")},
   {n:"coach",t:sent<3?"A team that isn't full loses before it gets in the ring. Next year this camp needs more people.":"We lost, but everyone fought to the bell. I'm proud."},
   {n:"kati",f:"sad",l:"casual",t:!cupPloyRv(G)?"…The final will be Golden Tiger against someone. I want to go and watch. I want to see how Golden Tiger fights with its new faces.":cupFah(G)?"…The final will be Golden Tiger against someone. I want to go and watch. I want to see how Ploy fights without Fah beside her.":"…The final will be Golden Tiger against someone. I want to go and watch. I want to see how Ploy and Fah fight."}];}

function cupFinalSteps(G){const C=G.cup;C.round=3;const L=cupBook(G,3),bouts=L.map(([a,b])=>`${G.F[a].name} vs ${G.F[b].name}`).join(" · ");
  const Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),us=x=>({...x,...(F?{l:"casual"}:{})}),seat=[P&&(G.prodigy||{}).A,(G.prodigy||{}).B].map(id=>id&&G.F[id]).filter(f=>f&&f.camp==="rival").map(f=>f.name).join(" · ");/* who sits where they used to */
  return [{n:"nar",t:"District hall, the press call for the District Cup final. On the left, Sirichai's red sign, freshly painted by Kru Daeng. On the right, a life-size golden tiger."},
   cupBoss(F||!Rv?"This camp built its team from what Golden Tiger threw away. They can forget about the cup.":"Last year this camp had one fighter. Three this year is already an achievement. Don't get your hopes up for the cup."),
   ...(Rv?[{n:"ploy",f:"happy",t:"Boss, talk a little less. We're the ones getting in the ring."},
     {n:"nar",t:F?"Ploy gets up from her chair more slowly than usual, one hand on the table edge as she stands. On our side, Fah can't take her eyes off Ploy's knee.":"Ploy gets up from her chair more slowly than usual, one hand on the table edge as she stands. Fah glances at Ploy's knee, then quickly looks away."}]
    :[...(seat&&F?[{n:"nar",t:(P?"Ploy and Fah sit on the red-banner side. Their old seats on the gold-tiger side now belong to ":"Fah sits on the red-banner side. Her old seat on the gold-tiger side now belongs to ")+seat}]:[]),
     ...(P?[cupPloyS("happy","Boss, talk a little less. We're the ones getting in the ring.")]:[])]),
   us({n:"fah",f:"angry",t:"I'm going to win. My way. And I'll dance when I win. Try and stop me!"}),
   ...(Rv?[{n:"nar",t:"In the corner, Golden Tiger's head coach stands with his arms folded, noting something on his tablet every time Ploy moves her leg."},
     {inject:G2=>inCamp(G2,"rin")?[{n:"rin",f:"sad",l:"casual",t:"…Ploy's left knee isn't taking full weight. If I can see it, that coach can too."}]:[{n:"kati",f:"sad",l:"casual",t:"Kru, is Ploy walking strangely, or am I imagining it?"}]},
     {n:"coach",t:"Just watch what happens in the ring for now. Their camp's business will come out on its own."}]
    :[{n:"coach",t:"Whose corner anyone used to stand in doesn't matter. On fight day, just look at who's standing in yours."}]),
   {n:"nar",t:L.length?`(Final, week ${C.wk[3]}: ${bouts}${L.length<3?` · ${3-L.length} short, counted as losses`:""})`:"(Nobody is fit to fight. Sirichai withdraws from the final)"}];}

function cupFinalResult(G){const C=G.cup,R=C.res[3]||[],w=R.filter(r=>r.w).length,won=w>=2;C.done=1;C.doneAbs=absWeek(G);C.won=won?1:0;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"Win":"Loss"} ${G.F[r.b].name}`).join(" · ");const vsPloy=R.find(r=>r.b==="ploy"),Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),Pt=cupPet(G);
  const head=[{n:"nar",t:`District Cup final: ${lines} · ${won?"Sirichai win":"Golden Tiger win"} ${won?w:3-w} to ${won?3-w:w}`}];
  if(won){G.rep+=4;roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);});
    return [...head,{n:"nar",t:"The district chief hands the little silver cup to Kru Daeng. He holds it in both hands, as if scared he'll drop it."},
     {n:"coach",t:"…The camp's first cup since Grandpa Chai."},
     ...(Rv?(vsPloy&&vsPloy.w?[{n:"ploy",f:"sad",t:"You beat me. Remember I wasn't holding back today."}]:[{n:"ploy",f:"happy",t:vsPloy?"I won my bout, but your team won. …Congratulations, Sirichai.":"Your team won. …Congratulations, Sirichai."}])
      :[...(Pt?[cupPetS("…Today Sirichai fought as if someone was standing behind you the whole time. I've never felt that.")]:[]),...(P?[cupPloyS("happy","At my old camp, you won and then trained again the same night. …Today I just want to sit and look at the cup.")]:[])]),
     ...(Rv&&!F?[{n:"nar",t:"At ringside, Golden Tiger's head coach calls Ploy and Fah into the dressing room. The door slams."},{n:"fah",f:"sad",t:"(Through the door) …But Ploy's knee is hurt! You know it is!"}]
      :Rv?[{n:"nar",t:"At ringside, Golden Tiger's head coach calls Ploy into the dressing room. The door slams."},cupFahS("sad","Ploy's knee is hurt, and the coach knows it! …I'm not in there anymore. Who's going to speak up for her?")]
      :[{n:"nar",t:"At ringside, Golden Tiger's head coach calls his fighters into the dressing room. The door slams."},...(F?[cupFahS("sad","…I remember that door. I don't want anyone to ever hear it again.")]:[])]),
     {n:"nar",t:"(District Cup won · Fame +4 · camp morale +10)"}];}
  G.rep+=1;return [...head,{n:"nar",t:!Rv?"The little silver cup is in Boss Suea's hands. He holds it up to every camera in the room, but not one of his fighters smiles.":F?"The little silver cup is in Boss Suea's hands. He holds it up to every camera in the room, but Ploy never smiles.":"The little silver cup is in Boss Suea's hands. He holds it up to every camera in the room, but neither Ploy nor Fah smiles."},
   {n:"coach",t:"Losing in a final is nothing to be ashamed of. A camp with one fighter last year made it to the final."},
   ...(Rv?[{n:"ploy",f:"sad",t:"Winning feels like nothing. …The coach says we train again tonight, 'so the captain sets an example'."},{n:"fah",f:"angry",...(F?{l:"casual"}:{}),t:"Ploy's knee is swollen!"}]
    :[...(Pt?[cupPetS("Winning feels like nothing. …The coach says we train again tonight, 'so the captain sets an example'.")]:[]),...(P&&Pt?[cupPloyS("sad","…I listened to that line for ten years, Petchara. If you ever get tired, this camp's door has no lock.")]:F?[cupFahS("angry","You won and you still have to train!? …That's exactly why I left.")]:[])]),
   {n:"nar",t:"(District Cup final · Fame +1)"}];}

function cupWatch(G){const C=G.cup;C.done=1;C.doneAbs=absWeek(G);C.won=0;
  const Rv=cupPloyRv(G),F=cupFah(G),K=t=>({n:"kati",f:"sad",l:"casual",t});
  return [{n:"nar",t:"District Cup final. The whole Sirichai camp watches from row ten. Golden Tiger beat the Mae Rim All-Stars three–nil."},
   ...(Rv&&!F?[{n:"nar",t:"Ploy wins her bout but comes down the steps almost on one leg. Fah runs to hold her up. Golden Tiger's head coach pulls Fah away by the arm."},K("…Kru, why won't they let Fah help Ploy?")]
    :Rv?[{n:"nar",t:"Ploy wins her bout but comes down the steps almost on one leg. Nobody goes to hold her up. Fah jumps up from row ten, but the guards won't let her through."},cupFahS("sad","…I used to be the one who held her up. Now nobody does.")]
    :[{n:"nar",t:"Golden Tiger's new captain wins her bout but can barely walk down the steps. A teammate runs to hold her up. The head coach pulls the girl away by the arm."},K("…Kru, why won't they let friends help each other?"),...(F?[cupFahS("sad","…That used to be me and Ploy.")]:[])]),
   {n:"coach",t:"A camp that won't let its people help each other doesn't last long, however big the cup."}];}

/* ---------- v1.91.256 (Man): Grandpa Chai's letter box — opened one letter at a time through year 2; seeds for Arcs 3 and 4 ---------- */
const glAt=(G,k)=>(G.flags&&G.flags.glBox!=null)?absWeek(G)>=G.flags.glBox+k:false;
EVENTS.push(
 {id:"gl_box",pri:3,look:"casual",bg:"camp_day",when:G=>(G.season||1)>=2&&G.week>=5&&inCamp(G,"kati")&&!isAway(G,"kati"),steps:[
  {n:"nar",t:"Before the merit-making for Grandpa Chai's anniversary, Kati goes up to tidy his room. Under the bed is a flowered biscuit tin with a rusty lid."},
  {n:"nar",t:"No biscuits inside. Just a dozen or so envelopes, all addressed and stamped, none of them ever posted."},
  {n:"kati",f:"surprised",l:"casual",t:"Kru… Grandpa wrote so many letters, and never sent a single one."},
  {n:"coach",t:"That was him. Wrote it, then put it away. He used to say, 'If I read it again and still want to send it, I'll send it.'"},
  {n:"nar",t:"The top envelope reads 'To my granddaughter Kati, when you're old enough to read this'."},
  {n:"kati",f:"sad",l:"casual",t:"(Reading) 'If one day this camp is down to a few people, don't think it's over. A boxing camp isn't counted in people. It's counted in who stays in each other's corner until the last bell.'"},
  {n:"kati",f:"sad",l:"casual",t:"…Written when I was ten, when the camp was still full. How did he know?"},
  {n:"coach",t:"He didn't know. He was just scared. …Open the rest one at a time. He wrote them slowly. You can read them slowly."},
  {fx:G=>{G.flags.glBox=absWeek(G);}},{n:"nar",t:"(Grandpa Chai's letter box · one letter at a time through the year)"}]},
 {id:"gl_ploy",pri:2,look:"casual",bg:"night",when:G=>glAt(G,7)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"The second envelope is thinner than the rest: a carbon copy, the original already sent. It's addressed to 'Ploy, age fifteen, Korat'."},
  {n:"kati",l:"casual",t:"(Reading) 'My name is Chai. I have a small boxing camp in Chiang Mai. I saw you fight at the temple fair. Your punch has something nobody can teach.'"},
  {n:"kati",l:"casual",t:"(Reading) 'This camp's door has no lock. Come whenever you like. Leave whenever you like.'"},
  {n:"kati",f:"surprised",l:"casual",t:"Grandpa invited Ploy when she was fifteen! And she went to Golden Tiger instead."},
  {n:"coach",t:"Her family needed a scholarship. Golden Tiger gave one. Grandpa Chai could only offer food and a bed. …He was never angry with that girl."},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"…The original's still in my bag. I've carried it for over ten years."}]:[{n:"kati",f:"sad",l:"casual",t:"I'll keep this copy. One day Ploy might want to read it again."}]},
  {fx:G=>{G.flags.glPloy=1;}}]},
 {id:"gl_fah",pri:2,look:"casual",bg:"market",when:G=>glAt(G,13)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"The third envelope is addressed to 'Grandma in the wooden house by the Ping'. Grandpa's handwriting shakes more than on the others."},
  {n:"kati",l:"casual",t:"(Reading) 'This morning I saw your silver-haired granddaughter kick a motorbike tyre at the market until it went flat. If you don't mind, send her to train at my camp. No fees.'"},
  {n:"kati",f:"surprised",l:"casual",t:"Silver-haired granddaughter… Fah?!"},
  {n:"coach",t:"That year Golden Tiger offered her grandma a scholarship three days before Grandpa could post this. So he kept it."},
  {inject:G=>inCamp(G,"fah")?[{n:"nar",t:"Kati hands the envelope to Fah. Fah reads it to the end, then folds it back in very carefully."},{n:"fah",f:"flustered",l:"casual",t:"…Grandpa saw me before Golden Tiger did. Not fair! If I'd come then, I'd have kicked every tyre in the market flat by now!"},{n:"fah",f:"flustered",l:"casual",t:"Can I keep it? I'll read it to Grandma."}]
    :[{n:"kati",f:"sad",l:"casual",t:"I'll keep it for Fah. Whenever she comes here, she'll know someone asked her first."}]},
  {fx:G=>{G.flags.glFah=1;}}]},
 /* the one Fah never saw: she reads it once she is here */
 {id:"gl_fah_give",pri:2,look:"casual",bg:"camp",when:G=>!!(G.flags&&G.flags.glFah)&&inCamp(G,"fah")&&!G.seen.gl_fah_read&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"Kati hands Fah an old envelope over dinner and says only, 'Grandpa's. I kept it for you.'"},
  {n:"fah",f:"flustered",l:"casual",t:"…Grandpa saw me kicking tyres at the market and invited me to train for free. Before Golden Tiger did."},
  {n:"fah",f:"sad",l:"casual",t:"I took years to get to this door."},
  {n:"kati",f:"happy",l:"casual",t:"You're not late. This door has no lock."},
  {fx:G=>{G.seen.gl_fah_read=true;add(G,"fah","bond",3);add(G,"kati","bond",2);}}]},
 {id:"gl_green",pri:2,look:"casual",bg:"night",when:G=>glAt(G,25),steps:[
  {n:"nar",t:"The last envelope in the box has no stamp and no address. It's a draft, crossed out and rewritten three times."},
  {n:"coach",t:"(Reading) 'To whoever sends the green-gold envelope every month: this camp is not for sale, whatever you offer. I'm old, but I can still count. What you're offering is more than a small camp is really worth.'"},
  {n:"coach",t:"(Reading) 'Someone who pays more than a thing is worth doesn't want the thing. He wants it gone.'"},
  {n:"nar",t:"Kru Daeng folds the letter slowly."},
  {n:"coach",t:"Green-gold envelopes… The year Grandpa was ill, someone really did send one every month. I thought it was some property company. He never said who."},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"sad",l:"casual",t:"Kru… are they still sending them?"},{n:"coach",t:"They stopped when Grandpa died. …Or maybe they just started sending them somewhere else."}]:[]},
  {fx:G=>{G.flags.glGreen=1;}},{n:"nar",t:"(Grandpa Chai's letter box is fully opened)"}]}
);
