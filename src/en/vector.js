/* v1.91.249 (Man): Arc 3 in one year, right after the Golden Tiger — Pailin comes to take Ploy to Vector.
   Vector has what our camp doesn't (a knee surgeon, a lab, a national stage) and Pailin means it kindly; the family leans her way.
   The player can't win the argument with money or orders — only by showing, scene after scene, that here Ploy gets to be herself.
   G.vec.stay (0–100, starts 50) is where Ploy's heart sits. Two data challenges (Night, Vega), then the sisters fight at home in Korat:
   Ploy wins → she stays · Pailin wins but Ploy's heart is here (stay ≥ 60) → Pailin lets her go · otherwise Ploy keeps her word and
   spends sixteen weeks at Vector, then comes home on her own. Seeds for Arc 4: the green-gold sponsor on Vector's van, a call Pailin won't take.
   Saves that were already in the old two-year Vector story (or with no Ploy in camp) keep that version (G.vec.legacy). */
TIER.vec={name:"Vector Challenge",win:16000,lose:7000,rep:3};
TIER.vecfin={name:"Sisters' Bout · Korat Stadium",win:30000,lose:12000,rep:5};
const VEC_OLD=["y4_pailin_arrive","y4_pailin_sister","y4_pailin_warning","y5_vector_arrive","y5_vector_fighters","y5_vector_contract","y5_vector_challenge","y5_vector_resolve"];
function vecInit(G){if(G.vec)return G.vec;const seen=k=>!!(G.seen&&G.seen[k]);
  G.vec=(VEC_OLD.some(seen)||arcYear(G,"vector")>=2||!inCamp(G,"ploy")||(G.week||1)>8)?{legacy:1}:{stay:50,start:absWeek(G)};return G.vec;}
/* v1.91.254 (Man): Arc 3 counts its own weeks — it starts eight weeks after the Golden Tiger arc closes, whatever the calendar says */
const sOfAbs=a=>Math.ceil(a/52);
const vecW=G=>{const V=G.vec;if(!V)return 0;const st=V.start!=null?V.start:((G.arcs&&G.arcs.vector||G.season||1)-1)*52+1;const w=absWeek(G)-st+1;return w>1&&typeof upgOn==="function"&&upgOn()?Math.floor((w-1)*1.6)+1:w;}; /* v1.91.557 (Man 26 Dec): Pailin's chapter runs 1.6x faster; the weeks left to book the sisters' bout stay as they were (54 -> 66, 50 -> 62) */
function vecWeekly(G){if(G.vec||!inCamp(G,"ploy")||typeof tgF!=="function")return;const F=tgF(G);if(!F.tgEnd||absWeek(G)<(F.tgEndAbs||0)+4)return;
  G.arcs=G.arcs||{};if(G.arcs.vector==null)G.arcs.vector=G.season||1;G.vec={stay:50,start:absWeek(G)};if(typeof ensureVector==="function"){ensureVector(G);if(typeof lateSeasonOpposition==="function"){G.flags.oppositionSeason=0;lateSeasonOpposition(G);}}}
const vecNew=G=>!!(G.vec&&!G.vec.legacy);
const vecLeg=G=>!G.vec||!!G.vec.legacy;
const vecOn=G=>vecNew(G)&&!G.vec.end&&vecW(G)>=1;
const vecSettled=G=>!G.vec||!!G.vec.legacy||!!G.vec.end;
const vecPost=G=>vecLeg(G)?arcYear(G,"vector")>=3:!!G.vec.end2&&(G.season||1)>sOfAbs(G.vec.end2Abs||G.vec.endAbs||1);
const vecSeen=(G,k)=>!!(G.seen&&G.seen[k]);
const vecAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const vecWeek=(G,a,b,max)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=(max||46)&&!isBooked(G,b,w)&&!isBooked(G,a,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
function vecBook(G,a,b,n){const wk=vecWeek(G,a,b,n==="fin"||n==="re"?48:46);if(!wk)return false;const tier=n==="fin"||n==="re"?"vecfin":"vec",T=TIER[tier];
  G.bookings.push({id:`vc${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier,rounds:5,win:T.win,lose:T.lose,vc:n});return wk;}
/* Ploy's heart: a line only when it moves enough to notice */
const vecMove=n=>({fx:G=>{const V=G.vec;if(V)V.stay=Math.max(0,Math.min(100,(V.stay??50)+n));}});
const vecFeel=n=>n>=5?{n:"nar",t:"(Ploy's heart leans toward Sirichai)"}:n<=-5?{n:"nar",t:"(Ploy's heart leans toward Vector)"}:null;
const vecThen=(n,arr)=>[vecMove(n),...arr,...(vecFeel(n)?[vecFeel(n)]:[])];
/* who answers each data challenge: Night takes our best A who isn't Ploy, Vega our best B */
function vecPair(G,n){const op=G.F[n===1?"vector_A":"vector_B"];if(!op)return null;const div=n===1?"A":"B";
  const me=roster(G).filter(f=>f.div===div&&f.id!=="ploy"&&vecAv(G,f.id)).sort((x,y)=>ovr(y.a)-ovr(x.a))[0];return me?{a:me.id,b:op.id}:null;}
const vecOdds=(G,p)=>Math.round(Math.max(56,Math.min(88,62+(ovr(G.F[p.b].a)-ovr(G.F[p.a].a))*9)));
function vecRecord(G,b,res){const V=G.vec;if(!V)return;V.done=V.done||[];if(V.done.includes(b.id))return;V.done.push(b.id);
  if(b.vc==="fin"){V.fin=res==="W"?"W":"L";return;}if(b.vc==="re"){V.re=res;return;}V["r"+b.vc]=res;if(res==="W")V.stay=Math.min(100,(V.stay??50)+4);}
function vecResultScene(G,b,win){if(!b||!b.vc||b.vc==="fin")return null;
  if(b.vc==="re")return win==="A"?[{n:"nar",t:"The final bell. Ploy is standing. Pailin sits against the ropes, laughing. One apiece."},{n:"pailin",f:"happy",t:"…We're even. Next year's the decider."},{n:"ploy",f:"happy",l:"fight",t:"Bring it, Sis."}]
   :[{n:"nar",t:"Pailin wins again. This time they leave the ring together, and nobody has to move anywhere."},{n:"ploy",f:"pout",l:"fight",t:"Next year."},{n:"pailin",f:"happy",t:"Next year."}];const W=win==="A",me=G.F[b.a],n=b.vc;
  return W?[{n:"nar",t:`Vector's prediction is still folded in the shorts pocket of ${me.name}. The corner is so damp with sweat the numbers have run.`},
     {n:"npc",who:n===1?"Night":"Vega",t:n===1?"…You changed rhythm in round three. That's nowhere in the file.":"My legs were fine. You just didn't move the way the graph said."},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"See? Your numbers never count the heart of whoever's in the corner."}]:[])]
   :[{n:"nar",t:"The referee raises the Vector fighter's hand. Mesa files the prediction without a word. Nobody on Vector's side celebrates, as if they'd known since yesterday."},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:`…${me.name} fought well. Much better than that sheet said.`}]:[])];}

/* ---------- the scenes ---------- */
const vecGap=(G,k,w)=>vecSeen(G,k)&&vecW(G)>=w;
EVENTS.push(
 /* 1 · the van at the gate (week 3) */
 {id:"vec_arrive",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecW(G)>=3&&!!G.F.pailin&&!isAway(G,"ploy"),steps:[
  {inject:G=>typeof tgDone==="function"&&tgDone(G)?[{n:"nar",t:"The banner from the Golden Tiger reckoning is still rolled up beside the camp ring. Nobody has had the heart to throw it out."}]:[]},
  {n:"nar",t:"Seven a.m. A black-and-purple van with Bangkok plates sits motionless at the camp gate. Nobody gets out until Ploy comes back from her morning run."},
  {n:"nar",t:"On the side of the van is a sponsor sticker that didn't peel off cleanly, leaving a faded green-gold edge in the shape of some kind of tail."},
  {n:"nar",t:"A woman in a black coat steps out. Long hair tied low. On her left wrist, an old man's watch too big for it."},
  {n:"ploy",f:"surprised",l:"casual",t:"…Pailin."},
  {n:"pailin",f:"happy",t:"Eleven forty. Thirty seconds slower than three years ago. The left knee stopped taking full weight from the second bend."},
  {n:"ploy",f:"angry",l:"casual",t:"You show up and start timing me? Just like Dad."},
  {n:"pailin",f:"happy",t:"I'm here on business. Not to fight."},
  {n:"pailin",f:"happy",t:"I'm Pailin, head of Vector Camp in Bangkok. I'd like five minutes with the manager."},
  {n:"nar",t:"She hands over a purple folder. Ploy's name is on the first page. Under it is a long list: knee surgeon, personal physio, lab, a national fight schedule."},
  {n:"pailin",f:"happy",t:"The knee Golden Tiger wrecked can't be fixed here. This camp has no machines, no doctors, no money. I'm not blaming anyone. That's just what the numbers say."},
  {n:"pailin",f:"sad",t:"A knee like that has a few serious years left. I don't want my sister spending them all on a provincial ring."},
  {n:"coach",t:"…Five minutes, and she's already found three things wrong with my camp."},
  {n:"nar",t:"Ploy says nothing. Her eyes are on the purple folder, not on her sister.",choice:[
   {t:"\"This is Ploy's to answer.\"",fx:G=>add(G,"ploy","trust",3),then:vecThen(5,[{n:"ploy",f:"flustered",l:"casual",t:"…Thanks."},
     {n:"ploy",l:"casual",t:"Leave the folder. I'll read it. Not today."}])},
   {t:"\"This camp has looked after Ploy's knee just fine.\"",then:vecThen(2,[{n:"pailin",f:"happy",t:"Looked after it with what? Cold towels and tiger balm?"},
     {n:"nar",t:"Ploy's fist tightens, but she doesn't argue."}])},
   {t:"Ask to read the folder first",nk:1,then:vecThen(-4,[{n:"pailin",f:"happy",t:"At least the manager can read numbers."},
     {n:"nar",t:"Ploy looks at the folder in your hands longer than she should, then goes inside ahead of everyone."}])}]},
  {n:"nar",t:"Pailin gets back in the van. The purple folder is left on the bench outside. That night the light in Ploy's room stays on until two."},
  {n:"nar",t:"The next week Vector signs up for the provincial ring all year, bringing Night in Division A and Vega in Division B. A scout called Mesa hands out business cards all over the fight market."}]},

 /* 2 · Night's challenge (week 6) */
 {id:"vec_ch1",pri:3,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",6)&&!!vecPair(G,1)&&!!vecWeek(G,vecPair(G,1).a,"vector_A"),steps:[{inject:G=>vecChallenge(G,1)}]},

 /* 3 · the parents come (week 10) */
 {id:"vec_home",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",10)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Five a.m. A man with a full head of white hair stands beside the camp's running track, holding a silver stopwatch worn down to bare metal."},
  {n:"nar",t:"Ploy comes out of the dorm for her run and stops dead."},
  {n:"ploy",f:"surprised",l:"casual",t:"…Dad."},
  {n:"npc",who:"Ploy's dad",t:"Run."},
  {n:"nar",t:"Ploy runs. Nobody tells her how many laps. She runs until her father clicks the watch, and then he doesn't tell her the time."},
  {n:"nar",t:"Pailin's car is at the gate. Ploy's mom gets out with a three-tier tiffin and a flask of oolong tea."},
  {n:"npc",who:"Ploy's mom",t:"I told Pailin not to come yet, but your father got on the bus at ten last night. He wouldn't listen."},
  {n:"nar",bg:"kitchen",t:"Lunch in the camp kitchen. Nobody mentions the purple folder, until Dad puts down his spoon."},
  {n:"npc",who:"Ploy's dad",t:"Go stay with your sister. They've got doctors there."},
  {n:"ploy",f:"sad",l:"casual",t:"Dad, you rode nine hours to say that?"},
  {n:"npc",who:"Ploy's dad",t:"I don't know how to say long things."},
  {n:"ploy",f:"sad",l:"casual",t:"When I was ten you didn't say much either. 'Too slow.' 'Again.' 'Not enough.' When Pailin went to Bangkok, you didn't say anything at all."},
  {n:"ploy",f:"sad",l:"casual",t:"When my knee tore, Dad called to ask how many months the doctor said. …That's all he asked."},
  {n:"npc",who:"Ploy's mom",t:"Ploy…"},
  {n:"nar",t:"Dad gets up from the table and goes to stand out front. Pailin follows him. Mom keeps her head down clearing plates, her hands shaking so hard the tiffin lids clatter."},
  {n:"nar",bg:"rooftop",t:"That evening, Ploy sits on the gym roof looking at the lights of Chiang Mai, her left leg stretched straight out in front of her."},
  {n:"ploy",f:"sad",l:"casual",t:"My family's choosing for me again. At ten Dad chose that I'd fight. At fifteen the family chose Golden Tiger because they paid for school."},
  {n:"ploy",f:"sad",l:"casual",t:"…The worst part is, she might be right. About the knee."},
  {n:"nar",t:"What do you say?",choice:[
   {t:"\"I'll talk to your dad myself and get him to stop pressuring you.\"",then:vecThen(-4,[
     {n:"ploy",f:"sad",l:"casual",t:"Don't. Don't go fight with Dad for me."},{n:"ploy",f:"sad",l:"casual",t:"…Everyone in my life likes to speak for me. Don't you be one more."}])},
   {t:"\"Go or stay, nobody here will be angry. I just want you to be the one who chooses, for once.\"",fx:G=>add(G,"ploy","trust",5),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"…Nobody's ever said that to me."},{n:"ploy",l:"casual",t:"Everyone wants me to be something. You're the first one who asked what I want to be."}])},
   {t:"\"Stay. This camp needs you.\"",fx:G=>add(G,"ploy","bond",3),then:vecThen(1,[
     {n:"ploy",f:"flustered",l:"casual",t:"…It's nice, being wanted."},{n:"ploy",f:"sad",l:"casual",t:"But Dad wants me, Pailin wants me. I'm tired of being the thing everyone fights over."}])},
   {t:"\"Go and see Vector first. Decide from the real thing.\"",fx:G=>add(G,"ploy","trust",3),then:vecThen(-4,[
     {n:"ploy",f:"surprised",l:"casual",t:"…You're not scared I'll go and not come back?"},{n:"ploy",f:"sad",l:"casual",t:"You make it sound so easy."}])}]},
  {n:"nar",t:"The van leaves the next morning before dawn. On the bench outside the camp sits one flask of oolong tea. No note."}]},

 /* 4 · the lab in Bangkok (week 14) */
 {id:"vec_lab",pri:4,look:"casual",bg:"vector_lab",when:G=>vecOn(G)&&vecGap(G,"vec_home",14)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Vector's lab, fourteenth floor, central Bangkok. The air-con is so cold Ploy pulls her sleeves over her hands. Pailin shows them every room herself."},
  {n:"nar",t:"Ploy runs on a treadmill watched by six motion-capture cameras. Ten minutes later the screen shows her left knee as an orange line, three degrees off as her foot lands."},
  {n:"pailin",f:"happy",t:"Those three degrees are why you hurt after every fight. Surgery fixes it. Six months of rehab, and you'll have six more years of fighting instead of three."},
  {n:"nar",t:"Ploy stares at the screen. In her whole life nobody has ever explained her knee in this much detail."},
  {n:"nar",t:"In the next room, Vega sits with her ankle in an ice bucket. A staff member stands over her holding a tablet."},
  {n:"npc",who:"Vector staff",show:[{id:"npc:vector_vega"}],t:"Inflammation's not in the red. She can spar two more rounds."},
  {n:"ploy",f:"sad",l:"casual",t:"…I've heard that line before. At Golden Tiger, the night before my knee went."},
  {n:"pailin",f:"angry",t:"Vega, out of the bucket. No sparring today."},
  {n:"pailin",f:"sad",t:"A number that isn't red doesn't mean it doesn't hurt. I've told the team a hundred times."},
  {n:"nar",t:"While Pailin talks to the staff, Mesa walks past, stops beside you for half a second, and leaves a folded sheet of paper on the table."},
  {n:"nar",t:"It's a list of eleven provincial fighters. Every name is crossed out. The last column reads 'Withdrawn: failed testing · data retained under clause 9'."},
  {n:"nar",t:"Ploy is still staring at the image of her own knee. What do you do?",choice:[
   {t:"Tell Ploy straight that the machines here are far better than ours",fx:G=>add(G,"ploy","trust",4),then:vecThen(3,[
     {n:"ploy",f:"surprised",l:"casual",t:"…You just admit it, like that?"},{n:"ploy",l:"casual",t:"My sister has never once admitted anyone else had something better."}])},
   {t:"Hand Mesa's list to Ploy",fx:G=>{add(G,"ploy","trust",-1);add(G,"pailin","bond",-2);},then:vecThen(5,[
     {n:"ploy",f:"angry",l:"casual",t:"Eleven people."},{n:"ploy",f:"sad",l:"casual",t:"…I'll ask Pailin myself. Nobody needs to carry evidence to me."}])},
   {t:"Keep the list for now. Let Ploy see everything with her own eyes",fx:G=>{add(G,"ploy","trust",3);G.vec.list=1;},then:vecThen(4,[
     {n:"nar",t:"Ploy spends another hour walking the lab, asking about every machine, and the last room she stops in front of is Vega's ice bucket."},
     {n:"ploy",f:"sad",l:"casual",t:"They don't make you train hurt here. …They just measure until they find a reason you can."}])}]},
  {n:"nar",t:"On the way out, Pailin walks them to the lift. The phone in her hand buzzes twice. The screen says 'Sponsor'. She declines the call."},
  {n:"pailin",f:"happy",t:"Fighters' rooms are on the twelfth floor. The end room is empty. I haven't let anyone have it."}]},

 /* 5 · Vega's challenge (week 17) */
 {id:"vec_ch2",pri:3,look:"casual",bg:"night",when:G=>vecOn(G)&&vecGap(G,"vec_lab",17)&&vecSeen(G,"vec_ch1")&&!!vecPair(G,2)&&!!vecWeek(G,vecPair(G,2).a,"vector_B"),steps:[{inject:G=>vecChallenge(G,2)}]},

 /* 6 · the contract and the price (week 21) */
 {id:"vec_offer",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_lab",21)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"A black-and-purple envelope arrives at the manager's office. Inside is the full contract and one undated cheque."},
  {n:"nar",t:"Compensation to her current camp: three hundred thousand baht."},
  {n:"pailin",f:"happy",t:"(Letter) A small camp losing a fighter should be compensated. I'm not buying my sister. I'm paying for the time this camp spent looking after her."},
  {n:"coach",t:"Three hundred thousand. …Grandpa Chai turned down money like this once. I was young. I argued with him all night."},
  {n:"nar",t:"The office door is ajar. The manager has no idea how long Ploy has been standing outside.",choice:[
   {t:"Tear the cheque up on the spot. \"This camp doesn't sell people.\"",fx:G=>add(G,"ploy","bond",4),then:vecThen(8,[
     {n:"nar",t:"The cheque comes apart in two pieces. The door swings open. Ploy is standing right there."},
     {n:"ploy",f:"sad",l:"casual",t:"You tore it too fast. You didn't even ask me if I wanted to go."},
     {n:"ploy",f:"flustered",l:"casual",t:"…But thanks. For not hesitating."}])},
   {t:"\"Money has nothing to do with it. Ploy decides.\"",fx:G=>add(G,"ploy","trust",4),then:vecThen(6,[
     {n:"nar",t:"The door opens. Ploy walks in, picks up the cheque, looks at it, and slides it back into the envelope."},
     {n:"ploy",l:"casual",t:"Pailin priced me at three hundred thousand. …Dad would probably say it's not enough."},
     {n:"ploy",f:"happy",l:"casual",t:"Put it in the drawer for now. I haven't answered anyone yet. Including myself."}])},
   {t:"Say nothing. Look at the cheque too long",fx:G=>{add(G,"ploy","bond",-5);G.vec.hes=1;},then:vecThen(-12,[
     {n:"nar",t:"Footsteps move away from the door. The manager looks up just in time to see the end of Ploy's ponytail."},
     {n:"coach",t:"…Don't go after her now. I made that mistake once too."}])}]}]},

 /* 7 · the night the sisters say it all (week 25) */
 {id:"vec_storm",pri:5,look:"casual",bg:"camp_rain",when:G=>vecOn(G)&&vecGap(G,"vec_offer",25)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Heavy rain since dusk. The black-and-purple van pulls up at the gate unannounced. Pailin gets out without an umbrella."},
  {n:"pailin",f:"angry",t:"Last fight you threw your left knee while it was swollen. I watched the clip. How does this camp let you do that?"},
  {n:"ploy",f:"angry",l:"casual",t:"I chose it. Here I get to choose."},
  {n:"pailin",f:"angry",t:"So you choose to wreck yourself slowly instead of letting me help?"},
  {n:"ploy",f:"sad",l:"casual",t:"Help? You went to Bangkok when I was thirteen and left me with Dad and his stopwatch. Five a.m. every morning, for over ten years. You never came back to watch one fight."},
  {n:"ploy",f:"sad",l:"casual",t:"When my knee tore, Golden Tiger ripped up my contract in a single day. Where were you?"},
  {n:"nar",t:"Pailin is silent a long time. Rain runs from the ends of her hair and drips onto the face of Dad's watch."},
  {n:"pailin",f:"sad",t:"Your knee surgery. Ninety-four thousand baht. Mom told you it was her savings, didn't she?"},
  {n:"ploy",f:"surprised",l:"casual",t:"…"},
  {n:"pailin",f:"sad",t:"A PE teacher's salary can't feed two fighters, Ploy. I quit at eighteen and took a lab job in Bangkok because there was someone better than me in the house. I didn't get back in the ring until I had a camp of my own."},
  {n:"pailin",f:"sad",t:"I never came to a single fight because if I had, I'd have wanted to fight again."},
  {n:"nar",t:"Ploy turns and walks out into the rain. Nobody follows. Pailin stands under the eaves until the van has to honk for her."},
  {n:"nar",bg:"rooftop",t:"One a.m. The rain has stopped. Ploy sits in the same spot on the gym roof, soaked through."},
  {n:"ploy",f:"sad",l:"casual",t:"I was angry at Pailin for over ten years. Angry at the person who paid for my knee."},
  {n:"ploy",f:"sad",l:"casual",t:"If I go to Vector, it'd be like paying off a debt. …Sounds reasonable, doesn't it."},
  {n:"nar",t:"What do you say?",choice:[
   {t:"\"Sisters don't pay back a debt by handing over a whole life.\"",fx:G=>add(G,"ploy","trust",4),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"…Pailin didn't even ask to be paid back. She just wanted her little sister's knee to be okay."},{n:"ploy",l:"casual",t:"I have to find a way to thank her that isn't throwing myself away."}])},
   {t:"\"Nobody's taking you anywhere. I won't let them.\"",then:vecThen(-5,[
     {n:"ploy",f:"sad",l:"casual",t:"…There. You sound exactly like Pailin."},{n:"ploy",f:"sad",l:"casual",t:"Everyone wants to keep me somewhere. Just different places."}])},
   {t:"\"The camp will help find the money to pay Pailin back.\"",then:vecThen(2,[
     {n:"ploy",f:"sad",l:"casual",t:"Money's the easy part."},{n:"ploy",f:"sad",l:"casual",t:"…The hard part is the ten-odd years I was angry at the wrong person."}])},
   {t:"\"If going makes your heart lighter, then go.\"",fx:G=>add(G,"ploy","trust",2),then:vecThen(-6,[
     {n:"ploy",f:"sad",l:"casual",t:"…Lighter?"},{n:"nar",t:"Ploy gives a short laugh. She isn't amused at all."}])}]}]},

 /* 8 · mother comes alone (week 29) */
 {id:"vec_mom",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecGap(G,"vec_storm",29)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Saturday afternoon, Ploy's mom steps off the coach at the market stop alone, with a tea flask and a bag of pork cracklings. She told no one she was coming."},
  {n:"nar",t:"Inside, Ploy is running six primary-school kids through pad kicks. One misses and lands on her bottom. Ploy laughs so loud the whole line laughs with her."},
  {n:"npc",who:"Trainee",show:[{id:"ploy",l:"casual",f:"happy"}],t:"Tall Big Sister! Again! One more time!"},
  {n:"nar",t:"Mom stands behind the fence for a long time and won't come in, until the manager walks out to her."},
  {n:"npc",who:"Ploy's mom",t:"I haven't heard her laugh in training since she was ten."},
  {n:"npc",who:"Ploy's mom",t:"Her father isn't cruel. He's scared. When Pailin quit, he kept her first pair of gloves under the bed. They're still there."},
  {n:"npc",who:"Ploy's mom",img:"ploy_mom_cry",t:"I don't know which place is better. Doctors, machines, I don't understand any of that. I only know that here, my girl can laugh."},
  {n:"nar",t:"What do you do?",choice:[
   {t:"Invite her in to sit close and watch Ploy teach",fx:G=>{G.vec.mom=1;add(G,"ploy","bond",3);},then:vecThen(6,[
     {n:"nar",t:"Ploy turns and sees her mother sitting by the mat. Her kick freezes half a beat."},{n:"ploy",f:"flustered",l:"casual",t:"…Mom, how long have you been here? Why didn't you say?"},
     {n:"npc",who:"Ploy's mom",t:"Tell her I'm here and she'll stop laughing."}])},
   {t:"Ask her to come and watch Ploy fight one more time",fx:G=>{G.vec.mom=1;},then:vecThen(5,[
     {n:"npc",who:"Ploy's mom",t:"I stopped watching her fight years ago. My heart couldn't take it."},{n:"npc",who:"Ploy's mom",t:"…But if there's ever a fight my girl takes because she wants to, I'll sit in the front row."}])},
   {t:"Tell Mom that Ploy is happier here than at home",then:vecThen(-4,[
     {n:"npc",who:"Ploy's mom",t:"…I know. You don't have to tell me."},{n:"nar",t:"Mom turns back toward the coach stop, the tea flask still in her hand. She doesn't leave it for anyone."}])},
   {t:"Let her keep watching quietly",nk:1,then:vecThen(3,[{n:"nar",t:"Mom watches until the last kid has gone home, then leaves the tea flask at the guard hut without saying a word to her daughter."}])}]}]},

 /* 9 · Pailin calls it: the sisters fight in Korat (week 33) */
 {id:"vec_final",pri:5,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_mom",33)&&!G.vec.finOn&&absWeek(G)>=(G.vec.finNext||0)&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin,steps:[{inject:G=>vecFinalSteps(G)}]},
 {id:"vec_final_res",pri:6,look:"fight",bg:"final",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&(V.fin!=null||!G.bookings.some(b=>b.vc==="fin"));},steps:[{inject:G=>vecFinalResult(G)},{fx:G=>{delete G.seen.vec_final_res;delete G.seen.vec_final;}}]},
 /* the season ran out before the sisters met: Ploy's heart decides */
 {id:"vec_lapse",pri:5,look:"casual",bg:"night",when:G=>vecOn(G)&&vecSeen(G,"vec_mom")&&vecW(G)>=66&&!G.vec.finOn,steps:[{inject:G=>vecLapse(G)}]},
 /* 10 · after (two weeks on) */
 {id:"vec_after",pri:4,look:"casual",bg:"camp",when:G=>vecNew(G)&&(G.vec.end==="won"||G.vec.end==="kept")&&absWeek(G)>=(G.vec.endAbs||0)+2&&!isAway(G,"ploy"),steps:[{inject:G=>vecAfter(G)}]},
 /* Ploy comes home from her sixteen weeks */
 {id:"vec_back",pri:5,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&!isAway(G,"ploy")&&inCamp(G,"ploy"),steps:[{inject:G=>vecBack(G)}]}
);

function vecChallenge(G,n){const p=vecPair(G,n),me=G.F[p.a],op=G.F[p.b],odds=vecOdds(G,p),V=G.vec,prev=V.r1;
  const head=n===1?[
    {n:"nar",t:"Mesa, Vector's scout, is waiting at the camp gate with one clear envelope. Inside is a single printed sheet."},
    {n:"npc",who:"Mesa",t:`The boss sent a challenge. Night wants to fight ${me.name} …and she sent this too.`},
    {n:"nar",t:`At the top it says 'Prediction'. Underneath are two graphs and one line in big type: ${me.name} loses ${odds}%`},
    {n:"npc",who:"Night",t:"I'm from a little camp in Ubon. My old coach never had time to tell me where I went wrong. Vector's machines tell me everything. …I'm not looking down on anyone. Just telling you."},
    ...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"Pailin sent those numbers more for me than for you lot. She wants me to see this camp lose."}]:[])]
   :[{n:"nar",t:"Friday night, another clear envelope is tucked into the camp gate. The writing on it is Vega's, round and childlike."},
    {n:"npc",who:"Vega",t:`(Note) I'd like to fight ${me.name}. My ankle's healed. The boss wouldn't let me spar until it really was. …Please tell Ploy thank you.`},
    {n:"nar",t:`The prediction is attached as before: ${me.name} loses ${odds}%`},
    ...(prev==="W"?[{n:"nar",t:"In the bottom corner, Pailin has added in her own hand: 'Last time the numbers were wrong. This time they're adjusted.'"}]:prev==="L"?[{n:"nar",t:"In the bottom corner, Pailin has added in her own hand: 'Last time it was right. This time it will be too.'"}]:[])];
  return [...head,{choice:[{t:`Accept: ${me.name} vs ${op.name}`,fx:G2=>{const wk=vecBook(G2,p.a,p.b,n);if(!wk){delete G2.seen["vec_ch"+n];}},then:[{n:"nar",t:`(${TIER.vec.name} · within six weeks · win purse ฿${TIER.vec.win.toLocaleString()})`},
      {n:"coach",t:"Keep that prediction safe. When we win, we're framing it."}]},
    {t:"Decline. Let the numbers do all the talking",fx:G2=>{G2.rep=Math.max(0,G2.rep-1.5);},then:vecThen(-3,[{n:"nar",t:"A Bangkok fight page posts the prediction with the line 'Provincial camp won't touch the data.' The whole market shares it."}])}]}];}

function vecFinalSteps(G){const V=G.vec;V.finOn=1;
  if(V.reTry)return [{n:"nar",t:"A black-and-purple envelope arrives at the camp. One sheet inside: a date, a ring and two names."},{n:"ploy",f:"sad",l:"casual",t:"…You went and asked her, didn't you?"},
   ...(["kati","mali","rin","fah"].some(id=>vg(G,id))?[{n:["fah","kati","mali","rin"].find(id=>vg(G,id)),l:"casual",f:"flustered",t:"…We didn't ask for you. We asked for ourselves."}]:[]),
   {n:"ploy",f:"happy",l:"casual",t:"This whole camp really is bad at lying."},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · rematch · Ploy vs Pailin · five rounds)`}]:[]}];
  return [{n:"nar",t:"Pailin drives herself. No crew, no folder, no tablet. She stands in the middle of the empty camp ring."},
   {n:"pailin",f:"angry",t:"Ploy, I've talked all year. Numbers, machines, doctors. You listened to all of it, and you still haven't answered."},
   {n:"pailin",f:"angry",t:"Then we answer it the way our family does. Korat stadium, three weeks from now. You and me, five rounds."},
   {n:"pailin",f:"happy",t:"If I win, you come to Vector for one season. Surgery, rehab, then you decide again. If you win, I stop asking, and I'll never send you another folder as long as I live."},
   {n:"coach",t:"You quit fighting for ten years. You've only been back in the ring a few."},
   {n:"pailin",f:"happy",t:"Ten years of running every morning, Kru. Dad taught us both the same way. And I came back to fighting to learn what the machines I built can't measure."},
   {n:"ploy",f:"happy",l:"casual",t:"Accepted."},
   {n:"nar",t:"What do you say?",choice:[
    {t:"\"Ploy isn't something to bet.\"",then:vecThen(3,[{n:"ploy",l:"casual",t:"It's not a bet. It's an answer. I'll answer Pailin in the ring, because our family never talks things out anywhere else."}])},
    {t:"\"The camp will be in your corner for all five rounds.\"",fx:G2=>add(G2,"ploy","bond",3),then:vecThen(4,[{n:"ploy",f:"happy",l:"casual",t:"…Five rounds. No sneaking out to buy ice halfway through."}])},
    {t:"\"The camp accepts on Ploy's behalf.\"",then:vecThen(-6,[{n:"ploy",f:"happy",l:"casual",t:"Ploy just answered for herself. Did you hear her?"},{n:"pailin",f:"happy",t:"…See, Ploy? Here, too, someone answers for you."}])}]},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");V2.finTry=(V2.finTry||0)+1;if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · Ploy vs Pailin · five rounds)`}]:[{n:"nar",t:"(The calendar is full. Pailin will pick a new date next week)"}]}];}

function vecEnd(G,how){const V=G.vec;V.end=how;V.endAbs=absWeek(G);V.finOn=0;
  if(how==="won"){G.rep+=5;add(G,"ploy","bond",8);add(G,"ploy","trust",6);V.stay=100;const f=G.F.ploy;if(f){f.a.punch=Math.min(20,f.a.punch+1);f.a.power=Math.min(20,f.a.power+1);f.morale=100;}}
  else if(how==="kept"){G.rep+=2;add(G,"ploy","bond",6);add(G,"ploy","trust",4);}
  else if(how==="loan"){sendAway(G,"ploy",16,"Vector Gym, Bangkok");G.bookings=G.bookings.filter(b=>b.a!=="ploy");}}

function vecFinalResult(G){const V=G.vec,mom=!!V.mom;
  if(V.fin==null){/* the bout fell through (injury, calendar) — Pailin reschedules once more, then the heart decides */
    if((V.finTry||0)<3&&vecW(G)<=62){V.finOn=0;V.finNext=absWeek(G)+2;return [{n:"nar",t:"The sisters' fight is postponed. Pailin sends a short message: 'I can wait. I've waited over ten years.'"}];}
    return vecLapse(G);}
  const head=[{n:"nar",t:"Korat stadium, Saturday night. A hot wind blows dust from the car park right up to the apron. Every seat is taken and people stand in the aisles."},
   ...(mom?[{n:"nar",t:"Front row, ringside: Ploy's mom sits bolt upright, a handkerchief balled in her fist. Next to her is Dad, a silver stopwatch in his hand."}]:[{n:"nar",t:"Alone at the very back, Ploy's dad leans against a pillar, a silver stopwatch in his hand."}])];
  if(V.fin==="W"){vecEnd(G,"won");return [...head,
   {n:"nar",t:"Round five. Pailin throws her left knee on empty legs. Ploy takes it on the guard, steps inside and lets go one overhand right."},
   {n:"nar",t:"Pailin sits down on the canvas. She doesn't fall. She sits, like someone who has just reached the finish line."},
   {n:"nar",t:"Below the ring, Dad clicks the stopwatch and puts it back in his shirt pocket without looking at the time."},
   {n:"pailin",f:"sad",t:"…My data has never been able to measure that punch."},
   {n:"ploy",f:"sad",l:"fight",t:"Because you never asked what I fight for."},
   {n:"ploy",l:"fight",t:"I fight for the people in my corner. Kru Daeng, who won't let me train on a swollen knee. Six kids who call me Tall Big Sister. People who never once asked how many minutes I can run."},
   {n:"pailin",f:"happy",t:"…Go on. Your corner's waiting."},
   {n:"nar",t:"Pailin holds out a hand and her sister pulls her up. They stand leaning on each other in the middle of the ring. All of Korat is on its feet, clapping."},
   ...(mom?[{n:"npc",who:"Ploy's mom",img:"ploy_mom_cry",t:"…My girls. Both of them."}]:[]),
   {n:"nar",t:"(Ploy stays at Sirichai · Fame +5 · Bond with Ploy +8 · Ploy Punch +1 · Power +1)"}];}
  if((V.stay??50)>=60){vecEnd(G,"kept");return [...head,
   {n:"nar",t:"Round five. Pailin reads every step her sister takes half a beat early. The bell goes. The referee raises Pailin's hand."},
   {n:"nar",t:"Pailin takes the mic from the announcer. The whole crowd goes quiet. Everyone knows what this fight was for."},
   {n:"pailin",f:"sad",t:"I won. …But I'm not taking you."},
   {n:"pailin",f:"sad",t:"Your pulse drops every time you look over at that camp's corner. I've watched your numbers for over ten years. I've never seen them drop like that."},
   {n:"pailin",f:"happy",t:"The numbers told me in round two that you answered long ago. I just didn't want to hear it."},
   {n:"ploy",f:"sad",l:"fight",t:"…Sis."},
   {n:"nar",t:"Below the ring, Dad clicks the stopwatch and puts it back in his shirt pocket without looking at the time."},
   ...(mom?[{n:"npc",who:"Ploy's mom",img:"ploy_mom_cry",t:"…My girls. Both of them."}]:[]),
   {n:"nar",t:"(Ploy stays at Sirichai · Fame +2 · Bond with Ploy +6)"}];}
  if((V.stay??50)>=40&&!V.reTry)return vecAgain(G,head);
  vecEnd(G,"loan");return [...(V.reTry?[{n:"nar",t:"Same ring, a full house again. This time nobody from the camp says anything before she goes up."}]:head),
   {n:"nar",t:"Round five. Pailin reads every step her sister takes half a beat early. The bell goes. The referee raises Pailin's hand."},
   ...(V.reTry?[{n:"ploy",f:"sad",l:"fight",t:"Twice now. …You lot asked for me once. I won't ask for more."}]:[]),
   {n:"ploy",f:"sad",l:"fight",t:"…I gave my word. I'll go for one season."},
   {n:"nar",t:"Ploy turns to Sirichai's corner and smiles at Kru Daeng, the smile of someone who has decided and isn't waiting for anyone to stop her."},
   {n:"ploy",f:"sad",l:"fight",t:"Look after the kids. Tell them Tall Big Sister went to see a doctor. She hasn't gone anywhere."},
   {n:"coach",t:"…Let the doctors have a look, then come back and tell me what their machines can measure."},
   {n:"nar",t:"(Ploy goes to Vector for 16 weeks)"}];}

/* v1.91.254 (Man): lost in Korat, heart half here (stay 40–59) — the girls go to Pailin and ask for one more bout, same stakes */
function vecAgain(G,head){const V=G.vec;V.reTry=1;V.fin=null;V.finOn=0;V.finNext=absWeek(G)+2;
  const who=["kati","mali","rin","fah"].filter(id=>vg(G,id)),lead=who[0];
  return [...head,{n:"nar",t:"Round five. Pailin reads every step her sister takes half a beat early. The bell goes. The referee raises Pailin's hand."},
   {n:"ploy",f:"sad",l:"fight",t:"…I gave my word."},
   {n:"nar",bg:"night",t:"Eleven p.m. Outside Pailin's room at the hotel by the stadium, people are standing in a row at her door."},
   ...(lead?[]:[{n:"coach",t:"I'll ask myself. I'm old. Nothing to lose."}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"One more bout! Ploy's knee wasn't a hundred percent tonight, and you saw it in the data!"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"Round four: Ploy's heart rate dropped every time she looked at our corner. If you're reading the same numbers I am, you know she hasn't answered yet."}]),
   ...vgIf(G,"mali",[{n:"mali",f:"pout",l:"casual",t:"Mali doesn't have data. Mali only has plate number twenty of pad mi. …Just one more bout."}]),
   ...vgIf(G,"kati",[{n:"kati",f:"sad",l:"casual",t:"Grandpa wrote that our camp's door has no lock. Ploy can go if she wants. But let her go after she's answered every round herself, not because she lost by half a beat."}]),
   {n:"nar",t:"Pailin leans in the doorway and looks at each of them in turn. Her father's watch ticks on for almost a minute."},
   {n:"pailin",f:"sad",t:"…You've come to ask on Ploy's behalf?"},
   {inject:G2=>lead?[{n:lead,l:"casual",f:"angry",t:"No. Ploy doesn't know we're here. We're asking for ourselves."}]:[{n:"coach",t:"No. Ploy doesn't know I came. I'm asking for myself."}]},
   {n:"pailin",f:"happy",t:"One more bout. Same ring, same stakes. If she loses again, there's no third."},
   {n:"pailin",f:"sad",t:"…Tell Ploy I envy her. Nobody has ever stood outside my door like this."},
   {n:"nar",t:"(A rematch in Korat · Pailin will send the date soon)"}];}
function vecLapse(G){const V=G.vec;V.finOn=0;
  if((V.stay??50)>=50){vecEnd(G,"kept");return [{n:"nar",t:"Year's end, and the sisters' fight never happened. Pailin sends one last black-and-purple envelope. No contract inside, just a single sheet."},
   {n:"pailin",f:"sad",t:"(Letter) I waited all year for you to step into the ring, and then I realised you'd been answering me every week. Every morning you chose to get up at five at that camp with nobody making you."},
   {n:"pailin",f:"happy",t:"(Letter) I'll stop asking. I won't stop watching."},{n:"nar",t:"(Ploy stays at Sirichai · Bond with Ploy +6)"}];}
  vecEnd(G,"loan");return [{n:"nar",t:"Year's end, and the sisters' fight never happened. Ploy comes to the manager with a single bag."},
   {n:"ploy",f:"sad",l:"casual",t:"I'm going to try Vector for one season. Not because my sister won. Because I still can't answer myself."},
   {n:"ploy",l:"casual",t:"If it's not the place, I'll come back on my own. Don't come get me."},{n:"nar",t:"(Ploy goes to Vector for 16 weeks)"}];}

function vecAfter(G){const V=G.vec;V.end2=1;V.end2Abs=absWeek(G);
  return [{n:"nar",t:"Two weeks later, Mesa posts a photo of a new sign outside Vector's gym, in Pailin's sharp handwriting: 'A fighter may stop any test, stop any session, and take her own data home.'"},
   {n:"npc",who:"Mesa",t:"Clause 9 was torn up in front of everyone. All eleven names on that list, the boss called each one herself."},
   {n:"npc",who:"Vega",t:"Night and I pick our own fights and rest days now. …Ploy told the boss before she left."},
   {n:"nar",t:"That evening Pailin drops by the camp. She and Ploy eat Auntie Daeng's khao soi on the bench out front. The sisters don't say one word about knees."},
   {n:"ploy",f:"happy",l:"casual",t:"You never take Dad's watch off."},
   {n:"pailin",f:"happy",t:"Dad gave it to me when I moved to Bangkok. He said one thing: 'Time your sister for me.'"},
   {n:"ploy",f:"sad",l:"casual",t:"…That's longer than Dad's ever talked to me in a whole year."},
   {n:"nar",t:"Pailin's phone buzzes on the table. The screen says 'Sponsor', the fourth time today. She turns it face down."},
   ...(V.fin==="L"?[{n:"ploy",f:"pout",l:"casual",t:"Don't you smile. You won in Korat because you read me half a beat early. Next year I'm taking it back."},{n:"pailin",f:"happy",t:"I'll be waiting. Bring new data."}]:[]),
   {n:"pailin",f:"angry",t:"Vector will be back next year to challenge Sirichai. Every year, until we beat this whole camp."},
   {n:"coach",t:"Ha! Now we've got a rival for keeps. Then we'll have to train harder every year too."}];}

function vecBack(G){const V=G.vec;V.end="back";V.endAbs=absWeek(G);V.end2=1;V.end2Abs=absWeek(G);V.stay=100;add(G,"ploy","bond",6);add(G,"ploy","trust",6);
  return [{n:"nar",t:"Monday morning, Ploy steps off the coach at the market stop with the same bag. Her left knee is taped in Vector purple."},
   {n:"ploy",f:"happy",l:"casual",t:"The knee really is better. Those three degrees could be fixed. Pailin wasn't lying."},
   {n:"ploy",l:"casual",t:"Everything there gets measured. Pulse, knee angle, hours of sleep… except whether you wake up wanting to train. There's no box for that."},
   {n:"ploy",f:"flustered",l:"casual",t:"She drove me to the bus station herself. She said, 'Go home.' …She used the word home."},
   {n:"npc",who:"Trainee",show:[{id:"ploy",l:"casual",f:"happy"}],t:"Tall Big Sister's back!!"},
   {n:"nar",t:"(Ploy is back at Sirichai · Bond with Ploy +6)"},
   {n:"nar",t:"The same week, Mesa's page posts the new sign outside Vector's gym: 'A fighter may stop any test, stop any session, and take her own data home.'"},
   {n:"pailin",f:"angry",t:"(Message) Vector will be back next year to challenge Sirichai. Every year. Tell my sister I'll beat her, in the ring and out of it."}];}

/* ---------- v1.91.253 (Man): the girls try to keep Ploy — five scenes where the camp talks to her and to each other ---------- */
const vg=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const vgN=G=>["kati","mali","rin","fah"].filter(id=>vg(G,id)).length;
const vgIf=(G,id,arr)=>vg(G,id)?arr:[];
EVENTS.push(
 /* the secret meeting at 1 a.m. (week 8) */
 {id:"vec_girls",pri:3,look:"casual",bg:"kitchen",when:G=>vecOn(G)&&vecGap(G,"vec_ch1",8)&&vgN(G)>=2&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"One a.m. The kitchen light is still on. On the table is a big sheet of paper headed in marker: 'Mission: Ploy Stays'."},
  {inject:G=>[...vgIf(G,"kati",[{n:"kati",f:"surprised",l:"casual",t:"Kru, perfect timing. Secret meeting. Don't tell Ploy."}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"Vector's offer beats us on everything that can be measured. Doctors, machines, money, I counted. …We have to compete on what can't be."}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"What's the thing you can't measure?! I say we challenge Pailin to a fight. Win and it's over!"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"Mali says start with food~ Pad mi Korat. Mali will call Ploy's mom for the recipe."}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"I'll ask Ploy to run with me every morning. Without a watch."}])]},
  {n:"nar",t:"The kitchen door opens. Ploy is standing there in her pyjamas, holding an empty glass."},
  {n:"ploy",f:"surprised",l:"casual",t:"…Mission what?"},
  {inject:G=>vg(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"Nothing! It's a meeting about the camp menu!"}]:[{n:"mali",f:"flustered",l:"casual",t:"A meeting about the camp menu~"}]},
  {n:"nar",t:"Ploy walks over to read the paper. Her finger stops at rule four."},
  {n:"ploy",l:"casual",t:"'Rule 4: Ploy may not open the purple folder for more than an hour a day.' …Who wrote this?"},
  {inject:G=>vg(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"Me. I already made it a whole hour."}]:[]},
  {n:"ploy",f:"sad",l:"casual",t:"You're all sitting up at one a.m. planning my life. Just like my family always did."},
  {n:"nar",t:"The kitchen goes quiet. Everyone turns to the manager.",choice:[
   {t:"\"It really is just a meeting about the camp menu.\"",then:vecThen(-4,[{n:"ploy",f:"pout",l:"casual",t:"This whole camp is bad at lying."},{n:"nar",t:"Ploy puts down her glass and walks out."},
     {inject:G=>vg(G,"fah")?[{n:"fah",f:"sad",l:"casual",t:"…The plan fell apart at step one."}]:[]}])},
   {t:"\"Let them tell you themselves.\"",then:vecThen(4,[{inject:G=>[
     ...vgIf(G,"kati",[{n:"kati",f:"happy",l:"casual",t:"You were the first person to watch every one of my fight tapes. Back when we were still rivals."}]),
     ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"When I cried after losing, you didn't comfort me. You just sat next to me until I stopped on my own. …I liked that."}]),
     ...vgIf(G,"rin",[{n:"rin",f:"sad",l:"casual",t:"You never asked why I left Golden Tiger without saying goodbye. I still owe you that explanation."}]),
     ...vgIf(G,"fah",[{n:"fah",f:"sad",l:"casual",t:"If you go, who's going to stop me?"}]),
     {n:"ploy",f:"flustered",l:"casual",t:"…You lot, honestly."}]}])},
   {t:"\"Yes. We really were planning. Because we're scared of losing you.\"",then:vecThen(6,[{n:"ploy",f:"surprised",l:"casual",t:"…Scared of losing me?"},
     {n:"nar",t:"Ploy sits down, takes the marker, crosses out rule four, and adds rule five underneath: 'Ask Ploy first.'"},
     {inject:G=>vg(G,"mali")?[{n:"ploy",f:"happy",l:"casual",t:"And Mali, Mom's pad mi has a lot of sugar. Don't trust the recipe she tells you on the phone. She always says less than she uses."},{n:"mali",f:"happy",l:"casual",t:"Already written down~"}]:[{n:"ploy",f:"happy",l:"casual",t:"Thanks. …But I'm not following rule four."}]}])}]}]},

 /* Rin's black notebook (week 16) */
 {id:"vec_rin",pri:3,look:"casual",bg:"dorm_room",when:G=>vecOn(G)&&vecGap(G,"vec_lab",16)&&vg(G,"rin")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Rin calls Ploy and the manager to her room. On the desk are the same black notebook and a laptop with a graph open."},
  {n:"rin",l:"casual",t:"I've logged your knee every day since you came here, Ploy. The pain number you give Kru Daeng each morning, one to ten."},
  {n:"rin",l:"casual",t:"Vector's machines measure knee angle. Mine only measure the number you say out loud. …But look at this."},
  {n:"nar",t:"One line, rising and falling all year. The lowest points match the weeks Ploy taught the primary kids. The highest don't match the heavy training weeks."},
  {n:"rin",f:"sad",l:"casual",t:"The week your knee hurt most all year was the week your dad came."},
  {n:"ploy",f:"surprised",l:"casual",t:"…You write down things like that?"},
  {n:"rin",f:"flustered",l:"casual",t:"At Golden Tiger I only wrote down what the boss wanted to know. I left without saying goodbye because I didn't know how to explain."},
  {n:"rin",l:"casual",t:"This time I wanted to record what you need to know. Vector's data is better. I admit it. But mine has a column theirs doesn't."},
  {n:"nar",t:"What do you do with the file?",choice:[
   {t:"Use the file to argue back at Pailin, show her our camp has data too",then:vecThen(-4,[{n:"ploy",f:"sad",l:"casual",t:"Don't make my knee a contest for one more person."},
     {n:"rin",f:"sad",l:"casual",t:"…Sorry. I didn't make it so anyone could win."}])},
   {t:"Have Rin send the file to Pailin too",fx:G=>{add(G,"rin","trust",3);G.vec.rinFile=1;},then:vecThen(5,[{n:"ploy",l:"casual",t:"…Send it. She loves reading data she doesn't have."},
     {n:"rin",f:"happy",l:"casual",t:"I'll add citations. Vector's boss will like that."}])},
   {t:"Let Ploy keep the file herself",fx:G=>add(G,"rin","bond",2),then:vecThen(4,[{n:"nar",t:"Rin tears that page out and hands it over. Ploy folds it in four and tucks it in her shirt pocket."},
     {n:"ploy",f:"happy",l:"casual",t:"…You still owe me an explanation, Rin. Tell me when you're ready. I'm not going anywhere. …Tonight, at least."}])}]}]},

 /* Fah hears about the cheque (two weeks after it) */
 {id:"vec_fah",pri:4,look:"casual",bg:"rooftop",when:G=>vecOn(G)&&vecGap(G,"vec_offer",23)&&vg(G,"fah")&&!isAway(G,"ploy"),steps:[
  {inject:G=>G.vec.hes?[{n:"nar",bg:"camp",t:"The manager's door is shoved open so hard it bangs the wall. Fah stands there panting."},
    {n:"fah",f:"angry",l:"casual",t:"How long did you stare at that cheque?! Ploy saw! Mali saw her sitting on the roof all night!"},
    {n:"fah",f:"angry",l:"casual",t:"If this camp can sell Ploy, it can sell me too, right?!"},
    {n:"nar",t:"Fah turns and runs up the stairs toward the roof."}]
   :[{n:"nar",bg:"camp",t:"Mali whispers about the three-hundred-thousand cheque to Fah over dinner. Fah puts down her spoon and goes up to the roof with her plate half full."}]},
  {n:"nar",bg:"rooftop",t:"On the gym roof, Ploy sits in her usual spot. Fah drops down beside her without asking."},
  {n:"fah",f:"angry",l:"casual",t:"Everyone who matters leaves. Mom left on a stormy night, Dad's gone, Grandpa Chai's gone… and now you're leaving too."},
  {n:"ploy",f:"sad",l:"casual",t:"I haven't gone anywhere, Fah."},
  {n:"fah",f:"sad",l:"casual",t:"But you didn't say you won't!"},
  {n:"ploy",f:"sad",l:"casual",t:"…I can't promise. Promising and not doing it is worse than not promising."},
  {n:"fah",f:"sad",l:"casual",t:"Then promise one thing. If you're going, tell me first. Don't leave while I'm asleep."},
  {n:"ploy",l:"casual",t:"…Promise."},
  {n:"nar",t:"The manager reaches the roof just then. Both of them turn to look.",choice:[
   {t:"\"Nobody's going anywhere, Fah.\"",then:vecThen(-5,[{n:"ploy",f:"sad",l:"casual",t:"Don't promise for me."},{n:"fah",f:"sad",l:"casual",t:"…Grown-ups always say that, and then they go."}])},
   {t:"\"Fah, tell Ploy straight how you feel.\"",fx:G=>add(G,"fah","trust",4),then:vecThen(5,[{n:"fah",f:"flustered",l:"casual",t:"…I don't want you to go! Happy now?!"},
     {n:"nar",t:"Ploy laughs, eyes red, and pulls Fah's head onto her shoulder."},{n:"ploy",f:"happy",l:"casual",t:"The whole subdistrict heard that."}])},
   {t:"Sit down beside them both and say nothing",fx:G=>add(G,"fah","bond",2),then:vecThen(3,[{n:"nar",t:"The three of them watch the lights of Chiang Mai until the wind turns cool. Fah falls asleep on Ploy's shoulder first."},
     {n:"ploy",l:"casual",t:"(Whispering) …Not going anywhere tonight. Fah's asleep."}])}]},
  {inject:G=>vg(G,"mali")?[{n:"nar",t:"Footsteps on the stairs. Mali's head pops up with a plate of pad mi Korat."},{n:"mali",f:"happy",l:"casual",t:"Plate number twelve~ Have a taste."},
    {n:"ploy",f:"happy",l:"casual",t:"…Too sweet."},{n:"ploy",f:"sad",l:"casual",t:"Just like Mom's."}]:[]}]},

 /* Kati and Grandpa Chai's letter (week 31) */
 {id:"vec_kati",pri:3,look:"casual",bg:"river_dawn",when:G=>vecOn(G)&&vecGap(G,"vec_mom",31)&&vg(G,"kati")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"Five a.m. Kati is waiting on the track by the Ping, no watch on her wrist."},
  {n:"kati",l:"casual",t:"Ploy, can I run with you today? And after… can you teach me your overhand?"},
  {n:"ploy",f:"surprised",l:"casual",t:"Why all of a sudden?"},
  {n:"kati",f:"sad",l:"casual",t:"If you go, I want your punch to still be at this camp."},
  {n:"nar",t:"They run until the sun is up. Then Ploy takes Kati's hands and sets the punch joint by joint, slow and patient, the way nobody ever taught Ploy."},
  {n:"kati",l:"casual",t:G=>G.flags&&G.flags.glPloy?"I brought the copy from Grandpa's tin. The letter he sent you when you were fifteen.":"Yesterday I went through Grandpa's drawer and found a copy of the letter he sent you when you were fifteen."},
  {n:"kati",f:"sad",l:"casual",t:"Grandpa's last line says, 'This camp's door has no lock. Come whenever you like. Leave whenever you like.'"},
  {n:"ploy",f:"sad",l:"casual",t:"…I know that line. I have the original in my bag. I've read it for over ten years."},
  {n:"ploy",f:"sad",l:"casual",t:"In my family there was never a door without a lock."},
  {n:"nar",t:"What do you do?",choice:[
   {t:"Step in and hold pads so Ploy can keep teaching Kati",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:vecThen(4,[{n:"nar",t:"Kati's first punch twists her whole body. By the tenth, the pad cracks so loud the birds leave the tree."},
     {n:"ploy",f:"happy",l:"casual",t:"…Not bad. Your grandpa's laughing somewhere."}])},
   {t:"Watch from a distance and leave the two of them to it",then:vecThen(3,[{n:"nar",t:"From here all you can hear is pads and laughter, back and forth, until seven."}])}]}]},

 /* the dressing room in Korat (the day before the bout) */
 {id:"vec_eve",pri:6,look:"casual",bg:"backstage",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&V.fin==null&&!!V.finWk&&G.week>=V.finWk-1&&G.bookings.some(b=>b.vc==="fin");},steps:[
  {n:"nar",t:"The dressing room at Korat. The ceiling fan turns slowly. The smell of boxing liniment fills the room."},
  {inject:G=>[...vgIf(G,"fah",[{n:"fah",f:"happy",l:"casual",t:"Ploy! Look at my sign! 'Tall Big Sister, Chiang Mai–Korat'! I made it myself, all night!"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"Sticky rice and grilled chicken~ Only eat half. Save the rest for after."}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:G.vec.rinFile?"Vector's boss answered my email last night. One word: 'Thanks.' …Round three: when Pailin breathes out long, the left kick follows.":"Round three: when Pailin breathes out long, the left kick follows. I watched her old tapes all week."}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"I'll hold pads for your warm-up. I can take your overhand now."}])]},
  {n:"nar",t:"The door opens and Ploy's dad is standing there. Everyone in the room gets up as if they'd planned it, and files out one by one."},
  {n:"nar",t:"Dad picks up a roll of hand wraps. Ploy holds out her hands without a word."},
  {n:"nar",t:"Dad wraps slowly, one turn at a time, the same way as when she was ten. Tight over the knuckles, loose at the wrist."},
  {n:"ploy",f:"sad",l:"casual",t:"…Don't tell me the time today, Dad."},
  {n:"npc",who:"Ploy's dad",t:"I haven't looked at the numbers since you were fifteen."},
  {n:"npc",who:"Ploy's dad",img:"pailin_dad_soft",t:"I just press it so you can hear I'm still watching."},
  {n:"nar",t:"Dad pats the back of each finished hand twice, then walks out. Ploy sits very still for a long time, until the manager knocks.",choice:[
   {t:"\"Ready?\"",then:vecThen(2,[{n:"ploy",l:"fight",t:"…Ready. Let's go answer her."}])},
   {t:"Go in and sit beside her quietly until she gets up on her own",then:vecThen(3,[{n:"nar",t:"Two minutes later, Ploy stands and wipes her eyes with the back of the hand her father wrapped."},{n:"ploy",l:"fight",t:"Let's go. My corner."}])}]}]},

 /* the rematch a year later (only after a loss in Korat) */
 {id:"vec_rematch",pri:3,look:"casual",bg:"camp",when:G=>{const V=G.vec;return vecNew(G)&&V.fin==="L"&&!!V.end2&&!V.reBook&&absWeek(G)>=(V.end2Abs||0)+20&&G.week<=40&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin;},steps:[
  {n:"nar",t:"The thinnest black-and-purple envelope she's ever sent. One sheet inside. No prediction."},
  {n:"pailin",f:"happy",t:"(Letter) I haven't predicted this fight. This time I want to find out the result with you."},
  {n:"ploy",f:"happy",l:"casual",t:"No stakes this time. This one's purely to get it back."},
  {choice:[{t:"Take the rematch: Ploy vs Pailin",fx:G2=>{const wk=vecBook(G2,"ploy","pailin","re");if(wk)G2.vec.reBook=1;else delete G2.seen.vec_rematch;},then:[{n:"nar",t:`(Sisters' rematch · within six weeks)`},
     ...[{inject:G2=>vg(G2,"fah")?[{n:"fah",f:"happy",l:"casual",t:"The old banner's still here! I kept it under my bed!"}]:[]}]]},
   {t:"Not this year",fx:G2=>{G2.vec.reBook=1;},then:[{n:"ploy",f:"pout",l:"casual",t:"…Fine. But I'll keep training for it."}]}]}]},

 /* letters home while Ploy is at Vector */
 ...[[4,"First week here. Every morning someone takes my pulse before I'm fully awake. The end room she told me about is very quiet. So quiet I can't sleep.","fah","Tell Ploy nobody here sleeps either! I guard the gate every night!"],
   [9,"Surgery's done. The knee really is better. The doctors here are brilliant and everyone's kind to me. …Today Vega asked if anyone in Chiang Mai runs with me at five. I couldn't answer. My throat went dry.","kati","I run every morning. No watch. So when you're back we'll keep pace."],
   [13,"Rehab's almost done. Pailin's stopped asking if I'll sign on. Last night she asked instead, 'Who cooks at that camp?' I answered for ages. So long she laughed.","mali","Mali's got pad mi ready~ Plate number twenty. The sweetness is just right now, too."]]
  .map(([wk,msg,who,reply],k)=>({id:"vec_loan"+k,pri:2,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&isAway(G,"ploy")&&absWeek(G)>=(G.vec.endAbs||0)+wk,steps:[
   {n:"nar",t:"A message from Ploy pops up in the camp group chat."},{n:"ploy",show:[],l:"casual",t:"(Message) "+msg},
   {inject:G=>vg(G,who)?[{n:who,l:"casual",f:"happy",t:reply}]:[{n:"coach",t:"Write back. Tell her her bed's still waiting here."}]}]}))
);
