/* v1.91.532 (Man 24 Dec): "วิถีหมัดหญิง" — the regional chapter's second thread, about women's Muay Thai itself.
   1) เชือกเส้นบน: eight beats from the first belt to after the Naka night — the bottom rope, the three uncles who always guess wrong,
      Grandma Bunma who fought for a duck, half purses, cramps before roadwork, a little girl's question, and the night she steps over the top rope.
      Continues chai_girls (wmt.js): Kati once had to duck under the bottom rope, Grandpa Chai led her over the top one.
   2) after they move in: seven house scenes with the four champions together, two scenes of her own for each.
   3) seven more chats each · four more silly hotel nights a region.
   Tone: laugh first, then mean it. Dialect stays light enough to follow from context. Made-up stadium and people. Ships with region.js. */
const rwN=(t,x)=>Object.assign({n:"nar",t},x||{}),rwS=(id,f,t)=>({n:id,f,l:"casual",t}),rwC=t=>({n:"coach",t}),rwP=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
const rwSt=G=>{const R=G.region;return R.way=R.way||{done:{},last:-99,ch:{}};};
const rwDone=(G,k)=>!!(G.region&&G.region.way&&G.region.way.done[k]);
const rwCount=G=>G.region&&G.region.way?Object.keys(G.region.way.done).filter(k=>/^w[1-8]$/.test(k)).length:0;
const rwMark=(G,k)=>{const W=rwSt(G);W.done[k]=gameWeek(G);W.last=gameWeek(G);};
const rwGap=(G,n)=>gameWeek(G)-rwSt(G).last>=n;
const rwB=(ids,n)=>G=>{for(const id of ids)if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",n);};
const rwMor=n=>G=>{for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+n);};
const rwRep=n=>G=>{G.rep=Math.round(((G.rep||0)+n)*100)/100;};
const rwAll=(...a)=>G=>a.forEach(f=>f(G));
const rwPick=(k,v,fx)=>G=>{rwSt(G).ch[k]=v;if(fx)fx(G);};
/* a later edition of the tournament empties the belts: the thread keeps counting from the first one */
const rwBt=G=>rgEd(G)>1?16:rgB(G),rwCt=G=>rgEd(G)>1?4:rgC(G);
const RW_U=["Uncle Maen","Uncle Muean","Uncle Muan"];

/* ---------- 1) the top rope: on the road ---------- */
const RW_TRIP={
 w1:{need:G=>rwBt(G)>=1,bg:"temple_dusk",s:(G,D,h)=>[
  rwN(`That evening in ${D.name}, the uncle who looks after the ring by the temple lets the camp train there for free. He has one condition, written on a red wooden sign`),
  rwN("\"Women boxers must not cross the ropes. Please use the bottom rope\""),
  ...(h("kati")?[rwS("kati","sad","…That sign again. At my first temple fair fight, they made me go under too")]:[]),
  rwP("Uncle Chuai","I've nothing against you girls. That sign's been there since my father's day. When the paint peels I paint over it. I never asked anyone why, either"),
  rwC("It's an old belief. They were afraid the ring's charms would lose their power. Some places have dropped it, some haven't… Our camp never had it"),
  rwN("Everyone turns to look at you",{choice:[
   {t:"Be the first to duck under",fx:rwPick("w1","duck",rwMor(4)),then:[rwN("You go under first and the camp follows, one by one. Kru Daeng goes last, and gets stuck halfway"),rwC("Don't pull! …I'm not stuck. I'm resting my back"),rwN("It takes four people to pull Kru Daeng out. Uncle Chuai laughs so hard he has to hold on to a post · Whole camp's morale +4")]},
   {t:"Lay mats and train on the ground",fx:rwPick("w1","ground",rwRep(.1)),then:[rwN("The camp trains on the dirt in front of the ring. Local kids sit down to watch. Nobody looks at the empty ring behind them"),rwP("Uncle Chuai","…My ring looks lonely"),rwN("Camp reputation +0.1")]},
   {t:"\"If this sign were gone one day, would you mind?\"",fx:rwPick("w1","ask",rwB(["kati"],2)),then:[rwP("Uncle Chuai","…Nobody's ever asked me that"),rwN("He looks at the sign for a long time, then takes a cloth and wipes the dust off it. He doesn't answer")]}]}),
  rwN("Three uncles sit by the ring on plastic chairs, drinking sugar-cane juice, in the same shirt in three colours"),
  rwP(RW_U[0],"Women's boxing, eh… Forty years I've watched fights. I'm calling it: dull"),
  rwP(RW_U[1],"I'm calling it too"),
  rwP(RW_U[2],"I'm already asleep"),
  ...(h("fah")?[rwS("fah","angry","Who's boring?! You, uncle, come here and hold the pads for me right now!"),rwN("Thirty seconds later Uncle Muan is wide awake, sitting on the ground, the pad still on his hand")]
   :[rwN("The first kick cracks into the pads. Uncle Maen spills cane juice down his trousers, and Uncle Muan is wide awake")]),
  rwP(RW_U[2],"…What time's training tomorrow?")]},
 w2:{need:G=>rwDone(G,"w1")&&rwBt(G)>=3&&rwGap(G,3),bg:"fair",s:(G,D,h)=>[
  rwN(`At ringside in ${D.name}, a huge banner hangs over the front row, spray-painted: "GO GO SIRI-GUY CAMP"`),
  ...(h("mali")?[rwS("mali","surprised","Siri… guy~? It sounds familiar, but I don't think that's us")]:[rwC("Siri-guy… whose camp is that?")]),
  rwP(RW_U[0],"There they are! Our Siri-guy Camp! We were on the bus for nine hours!"),
  rwN("The three uncles from that day. Same patterned shirts, same plastic chairs, carried from home"),
  rwP(RW_U[1],"We've got a bet on. Whoever's wrong buys the noodles. I'm calling it: your camp loses tonight"),
  ...(h("rin")?[rwS("rin","happy","How many times have you been wrong?"),rwP(RW_U[2],"Every time"),rwS("rin","surprised","…An accuracy of exactly zero percent. That's very valuable data. Please keep predicting that we lose")]
   :[rwP(RW_U[2],"He's wrong every time. I've had three months of free noodles")]),
  rwN("The banner is still up, and the whole venue has started to read it",{choice:[
   {t:"Tell him it's misspelled",fx:rwPick("w2","fix",rwMor(2)),then:[rwP(RW_U[0],"Oh! I'll fix it!"),rwN("Uncle Maen crosses it out, writes \"Srichai\", and steps back to admire it. Nobody has the heart to tell him again · Morale +2")]},
   {t:"Pose with the \"Siri-guy\" banner",fx:rwPick("w2","photo",rwRep(.1)),then:[rwN("The photo spreads everywhere. The top comment: \"Women boxers from 'Siri-guy' Camp. Confused, but cheering\" · Reputation +0.1")]},
   {t:"Ask why they came all this way",fx:rwPick("w2","why",rwMor(3)),then:[rwP(RW_U[2],"My wife's gone. The kids work in Bangkok… That day one of your girls threw one kick and I laughed for the first time in a year"),rwN("Uncle Maen and Uncle Muean slurp their cane juice loudly at the same moment, pretending they didn't hear · Morale +3")]}]})]},
 w4:{need:G=>rwDone(G,"w2")&&rwBt(G)>=6&&rwGap(G,3),bg:"night",s:(G,D,h)=>[
  rwN(`Backstage in ${D.name}, a promoter in a Hawaiian shirt hands over the envelope for the special bout. It is half as thick as agreed`),
  rwP("Promoter Pong","Don't take it to heart, Manager. That's the rate for women everywhere. Men fight longer, hurt more, draw more"),
  ...(h("ploy")?[rwS("ploy","sad","I've been hearing that line since I was seventeen. …Word for word")]:[rwC("I've heard that line for thirty years. Word for word")]),
  rwN("The ticket book lies open on the table. Tonight sold out by afternoon, and the bout that got people on their feet was Sirichai's",{choice:[
   {t:"Point at the ticket sales and ask for the full purse",fx:rwPick("w4","book",G2=>{G2.cash+=12000;}),then:[
     ...(h("rin")?[rwS("rin","happy","You sold twice as many tickets as last time, and last time had no women's bouts. …Shall I do the division for you?")]:[rwN("You turn back to the last show, the one without women's bouts. It sold half as many tickets")]),
     rwP("Promoter Pong","…Fine, fine, full pay. Next time I'll put that book away first"),rwN("Paid in full · Cash +฿12,000")]},
   {t:"\"Shall we ask the audience?\"",fx:rwPick("w4","crowd",rwRep(.3)),then:[rwN("You pull back the curtain. The three uncles are standing right there. No telling how long they've been listening"),rwP(RW_U[0],"Then give us half our money back too! We came to see the women!"),rwP(RW_U[1],"Refund! Refund!"),rwN("The whole row joins in without knowing what it's about. Promoter Pong hurriedly finds a second envelope · Reputation +0.3")]},
   {t:"Take the half, and give it to the girl who fought the opening bout",fx:rwPick("w4","kid",rwAll(rwMor(5),rwB(["kati","ploy"],2))),then:[rwN("She fought the first bout, before the crowd arrived, for one boxed meal. She takes the envelope with both hands and bows until her gloves touch the floor"),rwP("Girl from the opening bout","I'm going to buy shin guards! …And give half to my mum"),rwN("Promoter Pong watches from behind and says nothing · Whole camp's morale +5")]}]})]},
 w6:{need:G=>rwDone(G,"w4")&&rwBt(G)>=10&&rwGap(G,3),bg:"temple",s:(G,D,h)=>{const g=["kati","mali","ploy","rin","fah"].find(h)||null,L=g?G.F[g].name:"Kru Daeng";return [
  rwN("Before dawn Uncle Chuai, the ring's caretaker, calls. He doesn't sound the way he did that day"),
  rwP("Uncle Chuai","Manager… my granddaughter's eight. She saw your camp on TV and she wants to fight. I took her to the ring yesterday"),
  rwP("Uncle Chuai","She can read the sign now. She asked me, \"Grandpa, why do I have to go under?\" …I had no answer"),
  rwN("On the way home our ride turns toward that ring by the temple without anyone suggesting it. A little girl in pigtails stands before the sign, holding gloves bigger than her face",{bg:"temple_dusk"}),
  rwP("Little Khaochao","Do I have to go under too?"),
  rwN(`${L} crouches until their eyes are level, then turns to look at you`,{choice:[
   {t:`${L} takes her hand and leads her over the top rope`,fx:rwPick("w6","over",g?rwB([g],4):rwMor(4)),then:[
     ...(g==="kati"?[rwS("kati","sad","Someone took me by the hand like this once… He said, \"Here, you can always step over\"")]:[]),
     rwN(`${L} presses the top rope down with one arm and lifts little Khaochao over with the other. No lightning. Nothing loses its magic. Only a child laughing`)]},
   {t:"Hand Uncle Chuai a screwdriver. Take that sign down",fx:rwPick("w6","screw",rwRep(.3)),then:[rwN("He holds the screwdriver for a long time, then turns the first screw. The sign that had been repainted for forty years crashes to the ground in a cloud of dust"),rwP("Uncle Chuai","…It's lighter than I thought"),rwN("Camp reputation +0.3")]}]}),
  rwN("Little Khaochao stands in the middle of the ring, throws the first punch of her life, and lands on her bottom"),
  rwP("Little Khaochao","Grandpa! I'm up here!"),
  rwN("Uncle Chuai turns his back to everyone and says there's dust in his eye. The dust settled a while ago")];}}};
/* ---------- 1) the top rope: at home, one a month at most ---------- */
const RW_CAMP={
 w3:{need:G=>rwDone(G,"w2")&&rwBt(G)>=4&&rwGap(G,3),bg:"camp_day",s:(G,h)=>[
  rwN("Sunday morning. A tiny white-haired woman carrying boiled eggs stops at the camp gate and looks at the name on the sign for a long time"),
  rwP("Grandma Bunma","This is Chai's camp, isn't it… Is he still around?"),
  rwC("…Grandpa Chai passed away years ago, ma'am"),
  rwP("Grandma Bunma","Mm. I thought so. Good people are always in a hurry"),
  rwN("She puts down her baskets and unwraps an old yellow fight ticket. In tiny print at the bottom: \"Extra bout: Miss Bunma vs anybody\""),
  ...(h("kati")?[rwS("kati","surprised","Grandma… you used to fight?!")]:[rwN("The whole camp crowds around the ticket")]),
  rwP("Grandma Bunma","Fifty years ago. Thirty-one fights. My biggest purse was one duck. …A big one"),
  rwP("Grandma Bunma","Nobody would work a woman's corner. One night I was squatting on the canvas between rounds. Chai was in the other corner. He carried his own stool over and gave it to me. The whole temple booed him"),
  rwN("Kru Daeng takes off his cap and says nothing"),
  rwP("Grandma Bunma","Now then, why the funeral faces? Who here can hold pads?"),
  rwN("Kru Daeng holds the pads for her, going easy. On the first punch his cap flies off. On the second he is sitting on the floor"),
  ...(h("fah")?[rwS("fah","surprised","GRANDMAAA!! Teach me that right now!!")]:[rwC("…One duck was too cheap, ma'am")]),
  rwN("She sits down to rest and peels eggs for everyone",{choice:[
   {t:"\"Would you teach here on Sundays?\"",fx:rwPick("w3","teach",G2=>{for(const f of roster(G2))f.exp=(f.exp||0)+8;}),then:[rwP("Grandma Bunma","My fee is one duck a day. …I'm joking. Just buy my eggs"),rwN("The whole camp eats boiled eggs for two weeks · Everyone's EXP +8")]},
   {t:"\"Is there anything you still want to do in the ring?\"",fx:rwPick("w3","wish",rwMor(4)),then:[rwP("Grandma Bunma","Thirty-one fights, and I ducked under the bottom rope every time… I do wonder what you can see from up there"),rwP("Grandma Bunma","But my knees have retired, dear. Never mind. Eat your egg"),rwN("Nobody at camp forgets those words · Morale +4")]}]}),
  rwP("Grandma Bunma","You know, Chai told me that one day he'd build a camp where every girl had a chair to sit on"),
  rwN("She counts the chairs in the gym one by one, then shoulders her eggs and leaves, standing straighter than when she came")]},
 w5:{need:G=>rwDone(G,"w3")&&rwGap(G,4),bg:"camp",s:(G,h)=>{const g=h("fah")?"fah":h("mali")?"mali":h("kati")?"kati":null;if(!g)return [rwN("Kru Daeng hangs a new board by the training schedule: \"Period cramps? Tell me. No excuses needed.\" Then he walks away very fast")];const n=G.F[g].name;return [
  rwN(`Half past five. Everyone else is out running. ${n} is sitting outside the gym hugging her knees, her face pale`),
  rwC("What's the matter? Leg hurt?"),
  g==="fah"?rwS("fah","angry","Nothing's wrong! …Just my left leg. I mean right leg. I mean my shoe's rubbing!"):g==="mali"?rwS("mali","flustered","My shoe's just rubbing, Kru~"):rwS("kati","flustered","Th-the shoe is rubbing, Kru"),
  rwC("You're wearing sandals"),
  rwN(`${n} looks down. Kru Daeng looks at her, looks at the hand on her stomach, and his ears turn red one at a time`),
  rwC("…Oh"),
  rwN("Kru Daeng grabs his motorbike keys. Forty minutes later he is back with a big convenience-store bag and empties it onto the table. Fourteen kinds of sanitary pads"),
  rwC("I didn't know which kind, so I got them all. …This one says it has wings. What does a boxer need wings for?"),
  g==="fah"?rwS("fah","flustered","KRU!! Keep your voice down!!"):rwS(g,"flustered","Kru! Not so loud!"),
  rwN("Under the bag there is a hot-water bottle and a bar of chocolate. Kru Daeng acts as if he has no idea how they got there",{choice:[
   {t:"\"From now on just say so, and it's a light day\"",fx:rwPick("w5","tell",rwAll(rwB([g],4),rwMor(3))),then:[rwC("Right. It's like a sprained ankle. Push it and it breaks, rest it and it heals. Nothing to be ashamed of"),rwN("That afternoon a small board hangs next to the schedule in Kru Daeng's handwriting: \"Cramps? Tell me. Stop blaming the shoes\" · Morale +3")]},
   {t:"Help Kru Daeng shelve all fourteen kinds",fx:rwPick("w5","shelf",rwB(["kati","mali","rin","ploy","fah"],1)),then:[rwN("The gym's medicine shelf has a new row, lined up by size like the gloves. Nobody has to whisper about it any more"),...(h("rin")?[rwS("rin","happy","I've made a restocking table. …Kru Daeng bought enough night ones to last until next year")]:[])]}]}),
  rwC("This is why they never let women cross the ropes in the old days. …Fifty years in boxing, and I never once asked if you girls were hurting. Today's the first time"),
  g==="fah"?rwS("fah","flustered","…Thanks, Kru. …The chocolate's good. That's not a compliment"):rwS(g,"happy","…Thank you, Kru")];}},
 w7:{need:G=>rwDone(G,"w3")&&(rwDone(G,"w6")||!!(G.region.final&&G.region.final.won))&&rwCt(G)>=3&&rwGap(G,3),bg:"letter",s:(G,h)=>[
  rwN("A letter with a gold heading comes from Bangkok. Ratchaphruek Stadium: an old, famous ring that has not let a woman up in more than seventy years"),
  rwN("\"This year Ratchaphruek Stadium will hold its first women's night. The prize money equals the men's, to the last baht. We invite Sirichai Camp to open the show\"",{bg:"camp_night"}),
  ...(h("kati")?[rwS("kati","surprised","Equal… every single baht?")]:[]),
  ...(h("ploy")?[rwS("ploy","happy","Read that again, the part that says \"equal\". …One more time")]:[]),
  rwC("I fought there when I was young. The sign at the door said \"Ladies must not touch the ring\". It was bigger than the stadium's own name"),
  rwN("The letter ends by asking which woman should be the first to step into the ring. The room goes quiet, and everyone thinks of the same person"),
  rwN("On Sunday afternoon Grandma Bunma puts down her egg baskets, listens to the end, and waves it away",{bg:"camp_day"}),
  rwP("Grandma Bunma","Are you mad? I sell eggs. They want boxers up there"),
  rwN("The hand peeling the egg trembles a little",{choice:[
   {t:"Lay the old \"Extra bout\" ticket in front of her",fx:rwPick("w7","ticket",rwMor(3)),then:[rwP("Grandma Bunma","…This one says \"anybody\""),rwN("You cross out the word \"Extra\". Now it only says \"Bout: Miss Bunma\". She looks at it for a long time, then folds it away inside her blouse"),rwP("Grandma Bunma","…I'll go. But I'm bringing eggs to sell")]},
   {t:"\"Everyone has a chair now. The only one left is yours\"",fx:rwPick("w7","chair",rwMor(3)),then:[rwN("She looks up at the row of chairs in the gym. On one of them someone has chalked a name: Bunma"),rwP("Grandma Bunma","…Chai, you old fool"),rwP("Grandma Bunma","All right, I'll go. But I'm bringing eggs to sell")]}]}),
  rwN("That evening the three uncles call to book seats. They say it's a sure flop. Everyone at camp is hugely relieved")]},
 w8:{need:G=>rwDone(G,"w7")&&!!(G.region.final&&G.region.final.won)&&gameWeek(G)-(G.region.final.wonAbs||0)>=3&&rwGap(G,2),bg:"final",s:(G,h)=>{const W=rwSt(G).ch;return [
  rwN("Ratchaphruek Stadium. Every tier is so full they open the doors so people can watch from the street. The sign that said \"Ladies must not touch the ring\" is in a storeroom",{show:[]}),
  rwN("Backstage, Grandma Bunma sits on the chair with her name on it, in a new sarong. Both her knees are shaking"),
  rwP("Grandma Bunma","The rope's high, dear… I can duck under. I'm used to it"),
  rwN("Chaba comes in without a word and sets down a wooden staircase. Three steps, sanded edges, a rail to hold",{show:[{id:"chaba",l:"casual"}]}),
  rwS("chaba","flustered","…Made this for you. Measured your knee while buying eggs. …It's not high"),
  rwS("tabtim","happy","I tested it, Grandma! Jumped on it ten times, didn't break! …It broke once. Chaba fixed it"),
  rwS("baibua","happy","I wove this shawl myself. Two rows are wrong, but I left them in"),
  rwS("alicia","happy","Every camera is waiting for you, Grandma. You don't have to smile for anyone. Just walk."),
  rwN("The stadium goes dark except for one light. The announcer reads the name slowly",{show:[]}),
  rwP("Announcer","In the red corner… thirty-one fights, top purse one duck… Miss Bunma Sirichai!"),
  rwP("Grandma Bunma","…Who said you could use the camp's name?"),
  rwC("It was Grandpa Chai, ma'am. First line of the camp register, written the day he opened. In brackets it says, 'place saved, not here yet'"),
  rwN("She climbs the first step. The second. The third. The four regional champions hold the top rope down, one at each corner"),
  rwN("And then she crosses over"),
  rwN("For two seconds there is no sound. She stands in the middle of the ring and turns, looking up at every tier until she has seen them all"),
  rwP("Grandma Bunma","…Oh. From up here you can see their faces"),
  rwN("The cheer is so loud the eggs roll in their baskets",{choice:[
   {t:"Put a stool in her corner",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("You lift the stool over the ropes and set it in the red corner. She sits down and closes her eyes, as if hearing the jeers of fifty years ago slowly turn into this")]},
   {t:"Wai to her from ringside",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("You wai. The people beside you follow, and then the whole stadium raises its hands together without anyone being told")]}]}),
  rwN("In the very front row the three uncles unfurl a new banner. This time it says \"Sirichai Camp\", every letter correct, and it is upside down"),
  rwP(RW_U[2],"I called it. I said it'd be a good one"),
  rwP(RW_U[0],"You didn't call it a good one. You were asleep!"),
  ...(h("kati")?[rwS("kati","happy","Manager… from now on, I can always step over, anywhere. Right?")]:[]),
  ...(!rwDone(G,"w6")?[]:[rwN(W.w6==="screw"?"Uncle Chuai sends a photo. That red sign is a plant shelf in front of the ring now. Little Khaochao waters it every morning":"Uncle Chuai sends a photo. Little Khaochao is crossing the top rope by herself. Her legs are so short she has to jump")]),
  rwN("The Top Rope · The End · Camp reputation +1 · Whole camp's morale +10")];}}};
/* on the road: a tied moment of the trip (one a trip, after the girls' own growth scenes) */
for(const k in RW_TRIP)RG_WARM.push({id:"way_"+k,g:[],tie:1,bg:RW_TRIP[k].bg,ok:G=>{const T=G.region.trip;/* one big thing a night: not on a night a champion's own chapter plays */if(k!=="w1"&&T&&typeof epDueAt==="function"&&epDueAt(G,T.dest))return false;return !rwDone(G,k)&&RW_TRIP[k].need(G);},
  s:(G,D,T)=>{const P=(T&&T.party)||[],h=id=>P.includes(id)&&!!G.F[id]&&G.F[id].camp==="player";const st=RW_TRIP[k].s(G,D,h);rwMark(G,k);return st;}});
/* at home: only on a week when the chapter has nothing else to show */
function rwCampDue(G){const R=G&&G.region;if(!R||!R.galaDone||(R.trip&&R.trip.abs===gameWeek(G))||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;for(const k of ["w3","w5","w7","w8"])if(!rwDone(G,k)&&RW_CAMP[k].need(G))return k;return null;}
const rwCampPlay=(G,k,done)=>{const h=id=>!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id),st=RW_CAMP[k].s(G,h);rwMark(G,k);save();
  playScene(st,()=>{save();done();},{bg:RW_CAMP[k].bg==="letter"?"camp":RW_CAMP[k].bg,look:"casual"});};
{const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;
  /* a busy camp (hearts, calls, concerts) used to push these back most of a year: after two weeks of waiting the scene goes first */
  {const k=rwCampDue(G);if(k){const W=rwSt(G);W.due=W.due||{};if(W.due[k]==null)W.due[k]=gameWeek(G);if(gameWeek(G)-W.due[k]>=2){rwCampPlay(G,k,done);return;}}}
  o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;
  const k=rwCampDue(G);if(!k){done();return;}
  rwCampPlay(G,k,done);};}

/* ---------- 2) after they move in ---------- */
const rwIn=(G,...c)=>c.every(x=>rgdIn(G,x)),rwWk=(G,c)=>{const f=G.F[c],j=f&&f.joinAbs!=null?f.joinAbs:(G.region&&G.region.joined||{})[c];return j!=null?gameWeek(G)-j:-1;};
const rwH=(G,id)=>!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id);
const rwMk={fx:G=>rgdMark(G)},rwIf=(id,L)=>({inject:G=>rwH(G,id)?L:[]});
const RW_EV=[
 {id:"rw_h_tasty",bg:"kitchen",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("The first dinner with all four regional champions at one table. Auntie Daeng puts down a huge pot of curry and stands there waiting for praise"),
  rwS("baibua","happy","Lam khanat!"),
  rwIf("fah",[rwS("fah","surprised","Lam? Lam-phong, like a speaker? How big?")]),
  rwS("tabtim","happy","Saep ili!"),rwS("chaba","happy","…Tasty."),rwS("alicia","happy","So good!"),
  rwN("Auntie Daeng stands there with the ladle in the air, looking from face to face"),
  rwP("Auntie Daeng","So is it good or not?"),
  rwIf("rin",[rwS("rin","happy","All four mean delicious. I've made a table. It's on the fridge")]),
  rwN("That night there is a sheet on the fridge: \"Delicious = lam / saep / roi / So good.\" Someone has scrawled underneath: \"Not delicious = do not say it\"",{choice:[
   {t:"Add another row for \"hungry\"",fx:rwB(["baibua","tabtim","chaba","alicia"],2),then:[rwN("By morning the row is full: khai yak / hio / hio raeng / Starving. Nobody knows which are right, but everybody got fed")]},
   {t:"Praise Auntie Daeng with all four words in a row",fx:rwMor(3),then:[rwP("Auntie Daeng","…Have another ladle"),rwN("Everyone sees and does the same. The pot is empty in six minutes · Morale +3")]}]})]},
 {id:"rw_h_dip",bg:"kitchen",c:["baibua","tabtim"],s:[
  rwN("Two mortars face each other across the kitchen table: Baibua's nam prik num on one side, Tabtim's jaew bong on the other"),
  rwS("tabtim","happy","My jaew bong is number one in the village! There are thirty houses in the village!"),
  rwS("baibua","happy","My nam prik num has never been in a contest. …Nobody dared"),
  rwN("The kitchen goes silent. Baibua covers her mouth"),
  rwS("baibua","flustered","S-sorry, my mouth went off by itself"),
  rwS("tabtim","surprised","Ooooh, Baibua's calling me out! I've got goosebumps! Come on, let the judge taste!"),
  rwC("I'll judge. Nobody handles chili better than me"),
  rwN("Kru Daeng takes two big mouthfuls at once. Three seconds later a tear runs down from one eye"),
  rwC("…I'm thinking of my mother"),
  rwN("Everyone turns to wait for you",{choice:[
   {t:"\"The nam prik num smells better\"",fx:rwB(["baibua"],3),then:[rwS("baibua","happy","I won! …I mean, thank you"),rwS("tabtim","happy","I give in! But rematch tomorrow, with one more fistful of chilies!")]},
   {t:"\"I can't stop eating the jaew bong\"",fx:rwB(["tabtim"],3),then:[rwS("tabtim","happy","Thirty houses, hooray!!"),rwS("baibua","pout","…Tomorrow I'll roast the chilies myself")]},
   {t:"Mix the two mortars together",fx:rwB(["baibua","tabtim"],2),then:[rwN("It tastes like an elbow and a kick at the same time. Everyone goes back for more. Auntie Daeng asks for the recipe and sells it as \"Two Champions Chili Dip\"")]}]})]},
 {id:"rw_h_ghost",bg:"gym_night",c:["chaba"],g:["fah"],s:[
  rwN("Two a.m. A chain drags across the gym floor. Krrk… krrk… Fah knocks on your door with a pillow and a broom"),
  rwS("fah","flustered","Hey! I'm not scared! I just came to ask if YOU are scared!"),
  rwN("In the dark a shape with long hair over its face squats under the heavy bag, lit white from below the chin"),
  rwS("fah","surprised","EEEEEEEEK!!"),
  rwS("chaba","surprised","…Eek"),
  rwN("The shadow has a torch in its mouth and a wrench in its hand, the bag's chain over one shoulder"),
  rwS("chaba","flustered","…The chain was noisy. Couldn't sleep. So I'm fixing it"),
  rwS("fah","angry","Fix it in the morning!! And turn the light on!!"),
  rwS("chaba","pout","…Light wakes people. Didn't want to bother anyone"),
  rwN("Every light in the camp comes on at once",{choice:[
   {t:"Hold the torch until Chaba finishes",fx:rwB(["chaba","fah"],2),then:[rwN("Ten minutes later Fah is sitting there passing wrenches one by one, still not letting go of the broom"),rwS("chaba","happy","…Good scream. Like a ship's horn"),rwS("fah","flustered","Is that a compliment!?")]},
   {t:"Announce that the ghost is called Chaba and it eats roti",fx:rwB(["chaba"],3),then:[rwN("In the morning someone has left a banana roti under the heavy bag with one stick of incense. Chaba eats the roti, then pays her respects to the incense too")]}]})]},
 {id:"rw_h_queue",bg:"dorm_room",c:["baibua","tabtim","alicia"],s:[
  rwN("Six a.m. Eight people are queuing for the dorm bathroom. Someone inside has been singing mor lam for twenty-five minutes"),
  rwP("Voice from the bathroom","Oh oh ohhh… this is the Orange Caaat…"),
  rwS("alicia","pout","Tabtim, I have a shoot at seven. Please."),
  rwP("Voice from the bathroom","Nearly done! Two more verses!"),
  rwS("baibua","happy","It's all right. I can wait"),
  rwN("Baibua smiles sweetly, but her left elbow is resting on the door, and the door has begun to creak"),
  rwIf("rin",[rwS("rin","happy","The average is eleven minutes each. Without Tabtim it's six")]),
  rwN("All eyes turn to you, along with eight toothbrushes",{choice:[
   {t:"Put up a queue sheet and a round timer",fx:rwMor(3),then:[rwN("From then on a bell rings after three minutes and Kru Daeng yells \"End of round!\" Whoever is inside comes out, shampoo and all · Morale +3")]},
   {t:"Move Tabtim to the tap behind the camp",fx:rwB(["tabtim"],3),then:[rwN("The neighbours come to listen every morning. On day three someone hangs a garland of twenty-baht notes on her"),rwS("tabtim","happy","Boss! I took a bath and got paid!")]}]})]},
 {id:"rw_h_wai",bg:"river_dawn",c:["baibua","tabtim","chaba","alicia"],g:["kati"],s:[
  rwN("Before dawn on a holy day, Kati asks the four champions into the training ring together. Not to fight. To dance the wai khru"),
  rwS("kati","happy","Grandpa used to say you can tell who someone loves by watching them dance. I wanted to see everyone's"),
  rwN("The old speaker gets through half a verse of the Java pipe, then dies"),
  rwS("alicia","happy","It's all right. I know the tune. My first teacher played it every morning"),
  rwN("Alicia softly hums the pipe melody. Chaba taps the edge of the ring in time, slow and steady as waves"),
  rwN("Baibua goes first, her hands opening slowly like a lotus. Tabtim takes long strides and stamps until the floor shakes. Chaba barely moves, but everyone holds their breath with her. Alicia's bow is the longest"),
  rwS("tabtim","sad","…That bow, my dad taught me. He still wouldn't accept that I kick, but he taught me how to pay respect"),
  rwS("baibua","sad","Mine was my dad too"),rwS("chaba","sad","…My brother"),rwS("alicia","sad","Mine… was my first teacher"),
  rwS("kati","happy","Mine… was Grandpa"),
  rwN("The first light comes in just then. Five of them stand in a row in the middle of the ring, with no audience at all but you",{choice:[
   {t:"Raise your hands in a wai with them",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwN("All five turn and wai back together. Nobody speaks until the sun clears the treetops · Morale +4")]},
   {t:"Invite Kru Daeng up to dance too",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwC("I haven't danced it in twenty years…"),rwN("Kru Daeng remembers every step. On the last bow he turns to face Grandpa Chai's picture · Morale +4")]}]})]},
 {id:"rw_h_idol",bg:"fair_fest",c:["tabtim","alicia","chaba"],s:[
  rwN("The band for the temple fair next door has cancelled. A committee member comes running to Alicia. There is half an hour left"),
  rwS("alicia","flustered","All I have is karaoke tracks on my phone, and the crowd is all grandparents…"),
  rwS("tabtim","happy","Then we do idol mor lam! You sing the sweet bits, I'll do the spicy ones!"),
  rwS("alicia","surprised","And who plays the instruments?"),
  rwN("Everyone turns to look at Chaba, who is quietly eating corn"),
  rwS("chaba","surprised","…No."),
  rwN("Five minutes later Chaba is standing centre stage with the cymbals, stone-faced, on the beat every single time",{show:[{id:"chaba",l:"casual"}]}),
  rwS("alicia","happy","I love you, I love you, baby~"),rwS("tabtim","happy","Love me but won't buy me dinner? Then go on hooome!"),rwS("chaba","happy","…Chaek"),
  rwN("The grandmas in the front row get up to dance, walking sticks left on the ground. Up in the hall the abbot's fingers are tapping along. He stops when he sees you looking",{show:[],choice:[
   {t:"Dance with the grandmas",fx:rwAll(rwB(["tabtim","alicia","chaba"],2),rwRep(.2)),then:[rwN("That night's clip is titled \"Chaek\". It gets more views than Sportygal's real songs. The whole country knows Chaba by one word · Reputation +0.2")]},
   {t:"Ask for an encore of \"chaek\"",fx:rwB(["chaba","tabtim","alicia"],3),then:[rwS("chaba","flustered","…Chaek"),rwN("The whole fair is silent for one second, then roars. Chaba is red from her ears to her neck")]}]})]},
 {id:"rw_h_moms",bg:"camp",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("Six a.m. All four champions' phones go off at once. A new group chat, \"Boxers' Mums 🌹\", with a picture of a rose that says Happy Monday"),
  rwS("alicia","surprised","Who taught my mother to send flower pictures?"),
  rwS("tabtim","happy","My mum! She sends eight a day! Her data runs out by the fifth of every month!"),
  rwS("baibua","flustered","My mum has already sent everyone massage coupons…"),
  rwS("chaba","flustered","…Dad's in the group too"),
  rwN("Under twenty-three pictures of flowers there is a single message from Chaba's father: \"Yes.\""),
  rwN("The four scroll up to last night's messages, and the laughter slowly fades"),
  rwP("Tabtim's mother","When your girl fights, do you put the TV on? I've never managed it once. I go and sit in the bathroom","tabtim_mom"),
  rwP("Alicia's mother","I thought I was the only one. I mute it and just watch the score","alicia_mom"),
  rwP("Baibua's mother","Then next time, shall we stay on a call during the fight? So no one has to sit alone","baibua_mom_soft"),
  rwP("Chaba's father","Good","chaba_dad"),
  rwN("For a while nobody in the room says a word",{choice:[
   {t:"Invite all the families to watch the next fight at camp",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia"],3),rwMor(3)),then:[rwN("On fight night three mothers and one father sit in one row, holding hands until their knuckles go white. Nobody goes to the bathroom · Morale +3")]},
   {t:"\"Send some flowers back\"",fx:rwB(["baibua","tabtim","chaba","alicia"],3),then:[rwN("Chaba sends a photo of the frangipani outside the camp with \"Miss you\" under it. Her father reads it and doesn't reply. Ten minutes later his profile picture is that same flower")]}]})]},
 /* her own road as a woman who fights: one that hurts a little, one that is just silly */
 {id:"rw_bb_spa",bg:"home_baibua",c:["baibua"],wk:5,s:[
  rwN("Baibua's mother calls, speaking low. A customer grabbed a masseuse's hand and wouldn't let go. It is the second time this month"),
  rwN("On her day off Baibua drives home and lines up all the masseuses by the lotus pond. The eldest is sixty-one"),
  rwS("baibua","happy","I'll teach you one move. It's the easiest in the world"),
  rwS("baibua","angry","\"Let go\""),
  rwN("Birds burst out of the tree. Every masseuse jumps, and so do you"),
  rwS("baibua","flustered","…That's move number one. Most of the time it ends there. If it doesn't, then you use the elbow"),
  rwP("Mae Ui Kham","I've smiled and said sorry to them for forty years, dear. Am I really allowed to talk like that?"),
  rwN("Baibua doesn't answer right away. She looks at her mother, who is standing behind the counter"),
  rwP("Baibua's mother","…You may. From today, our spa is gentle with people who respect us, and only them","baibua_mom_soft"),
  rwN("Baibua bites her lip hard",{choice:[
   {t:"Be the first to shout \"Let go\"",fx:rwB(["baibua"],4),then:[rwN("The whole line shouts after you. Mae Ui Kham is the loudest, and then she laughs until she has to sit down"),rwS("baibua","happy","Your accent is terrible… but nice and loud")]},
   {t:"Stand quietly beside Baibua",fx:rwB(["baibua"],4),then:[rwS("baibua","sad","When I was fifteen, I wish someone had taught me this… Today I got to be that person")]}]})]},
 {id:"rw_bb_nail",bg:"fair_fest",c:["baibua"],wk:9,s:[
  rwN("At the temple fair Baibua has promised the lady next door a fingernail dance at six, and the temple committee a boxing show at half past"),
  rwN("At 6:29 she runs up to you in full traditional dress, all eight six-inch golden nails still on her fingers"),
  rwS("baibua","flustered","Manager! The gloves won't go on!"),
  rwN("You pull three nails off. The fourth is glued tight, and the announcer is calling her name",{choice:[
   {t:"\"Then use your elbows\"",fx:rwAll(rwB(["baibua"],3),rwRep(.1)),then:[rwN("Baibua steps up with her nails on, dances one verse, and puts one elbow through a pad. The whole temple goes silent. Then the saw singer makes up a verse on the spot"),rwP("Saw singer","Fair maid of the golden nails, so gentle and so sweet~ bother her and mind the elbow~"),rwN("Reputation +0.1")]},
   {t:"Put the gloves on over the nails",fx:rwB(["baibua"],3),then:[rwN("On the first punch seven golden nails poke through the glove like a hedgehog. The children scream with joy, and the queue for a photo with the \"Claw Angel\" reaches the temple gate"),rwS("baibua","flustered","I will never promise two people the same day again…")]}]})]},
 {id:"rw_tt_girl",bg:"home_tabtim",c:["tabtim"],wk:5,s:[
  rwN("A twelve-year-old girl named Kaew has come from Phimai on the bus, alone, to see Tabtim. Her gloves are in a plastic bag",{bg:"camp_day"}),
  rwP("Kaew","Orange Cat… Mum says I have to stop fighting. She says my arms will get big and nobody will want me"),
  rwN("Tabtim doesn't laugh. It is only the second time you have ever seen her not laugh"),
  rwS("tabtim","happy","Come on! I'll take you home. I feel like eating at your place anyway"),
  rwN("The yard of a house in Phimai. Kaew's mother stands with her arms folded. Her arms are big too, from a lifetime of carrying rice"),
  rwS("tabtim","happy","Ma'am, my arms are bigger than your daughter's. Take a look"),
  rwS("tabtim","sad","These arms put my little brother through law school. These arms bought my mum a new roof. …I'm not sitting around waiting to be picked. I do the picking"),
  rwN("Kaew's mother looks at her own arms, then at her daughter"),
  rwP("Kaew's mother","I'm just afraid she'll get hurt… I didn't know how to say it, so I said that instead"),
  rwN("Tabtim turns to you, as if waiting for you to go on",{choice:[
   {t:"\"We have a doctor, coaches and rules about rest. Come and see for yourself\"",fx:rwAll(rwB(["tabtim"],4),rwRep(.1)),then:[rwN("A week later Kaew's mother really is sitting at ringside, with enough sticky rice for everyone · Reputation +0.1")]},
   {t:"\"Would you like to hold the pads for her?\"",fx:rwB(["tabtim"],4),then:[rwN("Kaew's mother holds the pads. Her daughter's kick cracks. She goes back a step, eyes wide"),rwP("Kaew's mother","…Again, sweetie. I wasn't ready that time")]}]}),
  rwN("On the way home Tabtim is silent for three bus stops"),
  rwS("tabtim","flustered","Those words… my mum said them too, boss. Today I finally got to answer")]},
 {id:"rw_tt_truck",bg:"camp",c:["tabtim"],wk:9,s:[
  rwN("Five a.m. A huge parade truck parks outside the camp and turns on twelve speakers at once"),
  rwP("Parade truck","Hello, test, hello… This is for Miss Tabtim, Mummy's orange cat. Have you eaten, dear? Wrap up warm. I had a bad dream last night"),
  rwN("House by house, the whole village switches its lights on. Dogs howl in relay"),
  rwS("tabtim","flustered","Mum!! You could have just called!!"),
  rwP("Parade truck","I called and you didn't pick up, so I hired Big Boem. I paid for three songs, there are two left… Here we go!"),
  rwN("The second song starts. Auntie Daeng walks out in her pyjamas and begins to dance without asking a single question",{choice:[
   {t:"Let all three songs play",fx:rwAll(rwB(["tabtim"],3),rwMor(4)),then:[rwN("Nobody needs to run that morning. The whole camp is soaked in sweat before six. Kru Daeng logs it as \"cardio\" · Morale +4")]},
   {t:"Ask for the mic and answer Mum through the speakers",fx:rwB(["tabtim"],4),then:[rwN("You hand Tabtim the microphone. Her voice reaches three villages"),rwS("tabtim","happy","I've eaten, Mum! I'm fine! I miss you too!"),rwN("Big Boem records it and sends it back. Her mum plays it every morning instead of music")]}]})]},
 {id:"rw_cb_nora",bg:"pier_south",c:["chaba"],wk:5,s:[
  rwN("Chaba takes you south for a day without saying where, until you reach an old wooden nora hall by a canal"),
  rwP("Kru Phen, nora master","So you came, Iat's granddaughter. …You even stand like her"),
  rwN("Chaba freezes. She is only standing there: knees slightly bent, back arched, hands raised. The same stance she uses in the ring"),
  rwP("Kru Phen, nora master","Your grandmother danced nora. In those days they said a woman couldn't lead a troupe. She led one anyway, and drew bigger crowds than the men"),
  rwS("chaba","surprised","…Nobody told me"),
  rwP("Kru Phen, nora master","Your father says you're no good with words. Neither was Iat. She danced instead"),
  rwN("The master lays old nora nails and a beaded wing across her lap. Chaba touches the beads one at a time"),
  rwS("chaba","sad","…I thought I was the only strange one"),
  rwN("The drum and gongs begin",{choice:[
   {t:"Nod for her to go up",fx:rwB(["chaba"],5),then:[rwN("Chaba dances for three minutes. Not as beautifully as the master, but nobody in the hall looks away. It is the first time you have seen her move without fighting anyone"),rwS("chaba","happy","…Just now I said a lot. Did you see?")]},
   {t:"Ask what Grandma Iat was like",fx:rwB(["chaba"],4),then:[rwP("Kru Phen, nora master","Shy, stubborn, and she hugged every cat that walked by"),rwN("The cat Chaba has been holding since she walked in meows once"),rwS("chaba","flustered","…That is not evidence")]}]}),
  rwN("One of the nora nails comes back to camp with you. Chaba hangs it beside her gloves")]},
 {id:"rw_cb_fish",bg:"market_morning",c:["chaba"],wk:9,s:[
  rwN("The fish seller at the market has a bad stomach and leaves her stall with Chaba for half an hour. You happen to walk past"),
  rwN("Chaba stands behind the stall with a filleting knife, staring at each customer who walks by"),
  rwS("chaba","happy","…Fish"),
  rwN("An old man stops walking and slowly raises both hands"),
  rwP("Old man","I-I'll buy some"),
  rwS("chaba","happy","…Fresh"),
  rwP("Old man","Two kilos, please!"),
  rwN("Twenty minutes later the stall is empty and people are queuing to ask what time \"Scary Sister\" opens. Chaba turns to you, baffled",{choice:[
   {t:"Teach her to smile while she sells",fx:rwB(["chaba"],3),then:[rwN("Chaba tries a smile. The customers all step back at once, then buy another kilo each")]},
   {t:"\"You're perfect like this\"",fx:rwB(["chaba"],4),then:[rwS("chaba","flustered","…Sold forty fish. Used nine words"),rwN("The fish seller comes back to an empty stall with tears in her eyes. She gives Chaba a bag of dried squid and the offer of a permanent job")]}]})]},
 {id:"rw_al_real",bg:"local",c:["alicia"],wk:5,s:[
  rwN("Under Alicia's latest fight clip, the most-liked comment says: \"A singer who mixes English into every sentence. What would she know about real Muay Thai?\""),
  rwS("alicia","happy","I'm not angry. I just… read it six times"),
  rwN("The next day an old master in Lopburi invites her to open an event with the wai khru. The crowd raises its phones, waiting for her to get it wrong"),
  rwN("Alicia takes off her earrings, ties up her hair, hands you her phone, and walks to the ring barefoot"),
  rwN("She doesn't do the moves people like in her clips. She does an old Lopburi form, very slowly, the one she learned at fifteen, before anyone knew her name"),
  rwN("One by one, the phones come down"),
  rwP("Old Muay Thai master","I thought that form died with my teacher… Who taught you?"),
  rwS("alicia","sad","My first teacher. She told me a pretty face won't help when you get hit. …I do this one every morning so I won't forget it"),
  rwN("The old master takes off his own mongkhon and offers it to her with both hands",{choice:[
   {t:"Help her hold it when her hands shake",fx:rwB(["alicia"],5),then:[rwS("alicia","sad","I'm okay. …No. I'm not okay at all. But it's a very good not-okay")]},
   {t:"Take a photo, but don't post it",fx:rwB(["alicia"],5),then:[rwS("alicia","happy","Thank you for not posting it. …Real things don't need likes, do they?")]}]}),
  rwN("That night she answers the old comment in one line: \"Come and see it at ringside. Everyone is welcome.\" It gets three times the likes")]},
 {id:"rw_al_moo",bg:"night",c:["alicia"],wk:9,s:[
  rwN("Alicia wants to eat moo kratha like a normal person. Hat, sunglasses, mask, scarf, sitting in front of a hot grill"),
  rwS("alicia","happy","Nobody will recognise me like this"),
  rwN("The whole restaurant is staring, because she is the only one wearing sunglasses at nine p.m."),
  rwP("Auntie at the next table","You know, dear, you look just like Alicia"),
  rwS("alicia","flustered","N-no! Everyone says that. My name is… Somying"),
  rwN("Smoke fogs her glasses until she can't see. She picks up a lump of charcoal and heads for the dipping sauce",{choice:[
   {t:"Grab her chopsticks just in time",fx:rwB(["alicia"],3),then:[rwS("alicia","surprised","Oh! …This isn't liver?"),rwN("She takes everything off, red from the heat and sweating, and eats seven plates. The auntie at the next table slips her a piece of paper to sign. She signs it \"Somying\"")]},
   {t:"\"Somying, the liver's on your right\"",fx:rwB(["alicia"],4),then:[rwN("Alicia laughs so hard her glasses drop into the broth. The whole place recognises her at once, but not one phone goes up. The owner just brings another plate of pork"),rwP("Restaurant owner","For Miss Somying. Eat up. You've got a fight tomorrow"),rwS("alicia","happy","…I love this country")]}]}),
  rwN("Ever since, her name in your phone has been \"Somying 🥓\"")]}];
for(const e of RW_EV){const x={id:e.id,look:"casual",bg:e.bg,pri:26,
  when:G=>rwIn(G,...e.c)&&(e.g||[]).every(id=>rwH(G,id))&&e.c.every(c=>rwWk(G,c)>=(e.wk||2))&&(!e.wk||(G.F[e.c[0]].bond||0)>=(e.wk>=9?45:35))&&rgdGap(G),steps:[rwMk,...e.s]};
  if(!EVENTS.some(y=>y.id===x.id))EVENTS.push(x);}

/* ---------- 3) seven more chats each ---------- */
const RW_CHATS={
 baibua:[
  ["rwb_nick",["The delivery man has been calling me \"Miss Buabuap\" for two weeks",["Why don't you tell him?",1,"I wanted to on day one, but he smiled so happily"],["Buabuap is cute",2,"…Don't you start calling me that!"],["Close enough",0,"It is not close! That's a gourd. It goes in soup"]],["Today I found my courage and told him. He said, \"Got it, Miss Buabuap\"",["I'll sign for it tomorrow",2,"Don't scold him! …A tiny bit is all right"],["Just give up",1,"I already signed for the parcel as Buabuap. Waah"],["Send him a parcel addressed to \"Baibua\"", 1, "I tried. He said it was a typo and corrected it for me"]]],
  ["rwb_heels",["There's a party at the spa and Mum put me in high heels. Three steps in, my guard came up by itself",["Why your guard?",1,"I was falling over. My body thought someone had swept my leg"],["Wear trainers",2,"…Can I do that? I never even thought of it"],["They look good on you",1,"Pretty, but it hurts more than a kick"]],["I've taken them off. I'm walking barefoot by the lotus pond. It's lovely",["Did your mum mind?",1,"She looked at me. Then she took hers off too"],["That's the real Baibua",2,"…Mm. The ground is nice and cool"],["Mind the gravel", 0, "Too late. Ow"]]],
  ["rwb_first",["Did you know? In my very first fight, the other girl never came",["What happened?",1,"The referee raised my hand and I cried. Dad had to comfort me for ages"],["A walkover is still a win",0,"I trained for three months and only got to fight the air"],["You must have been crushed",2,"…Yes. It was hard to find another girl back then. The whole province had her and me"]],["Seven girls have joined Dad's camp now. I framed that ticket so they can see it",["Now they have someone to fight",2,"Yes. Nobody has to fight the air any more"],["Tell them you cried, too",1,"I will not! I'm Teacher Bua now"],["And the girl who never came?", 1, "I only found out this year. She was crying at home too. Her dad wouldn't let her come"]]],
  ["rwb_horse",["Manager, Tabtim found out I'm afraid of horses. She came to training in a rubber horse head",["What did you do?",1,"I elbowed it once. By accident"],["I'll confiscate that head",2,"Thank you. …It's in the fridge. I don't know why"],["Haha",0,"It isn't funny!"]],["The horse head is bent to one side now. Tabtim brought it over to say sorry, with sticky rice",["Do you forgive her?",1,"I forgave her at the sticky rice"],["Is it scarier crooked?",2,"…Three times scarier. It's looking at me"],["Shall we get you a real horse?", 0, "…I'm not talking to you for two days"]]],
  ["rwb_scar",["A spa guest noticed the scar on my eyebrow. She said it was a shame, with such a pretty face",["What do you say?",1,"I said, \"It's not a shame. I won that one\""],["I like that scar",2,"…When you say things like that I have to go and wash my face. It's hot"],["Put some cream on it",0,"…Jao."]],["Then she went quiet. Before she left she asked if our camp takes people who are forty",["Of course we do",2,"That's what I said! She's here already. She kicks so hard I wonder who made her angry"],["Will your spa have any customers left?",1,"She will. They train, then they come for a massage. Mum is delighted"],["Did she go and kick someone?", 1, "I don't dare ask. But the heavy bag is scared of her"]]],
  ["rwb_lie",["Manager, I told the first lie of my life",["About what?",1,"Fah asked if her new shorts were pretty. I said yes"],["Hard to believe",1,"I can't either. My mouth just went ahead"],["Was it a big lie?",0,"It is. They're neon green"]],["And now Fah has bought me a pair. The same ones",["You'll have to wear them",2,"I'm wearing them now. …Every car stops to let me cross"],["That's what lying gets you",1,"Yes. I'll never lie again as long as I live"],["I want to see a picture", 1, "No! …Sent it. No zooming in"]]],
  ["rwb_rest",["I didn't smile all day today. I was trying it out",["How was it?",1,"My cheeks feel wonderful"],["Did anyone say anything?",1,"Kru Daeng asked if I had a toothache"],["I noticed",2,"…You noticed?"]],["And then you walked by and I smiled without meaning to. Does that count as failing?",["That's not failing at all",2,"Then I'll save it for people I want to smile at"],["Start counting again tomorrow",1,"All right… but please don't walk past"],["It's nice when you always smile", 0, "…Yes. But my cheeks need a day off too"]]]],
 tabtim:[
  ["rwt_lotto",["Boss! I dreamed you were in a chicken suit! Mum says it has to be a lucky number",["Which number?",1,"Mum says two. Grandma says seven. Dad says go to bed"],["Why a chicken suit?",1,"I wonder that too. You crowed as well. Lovely voice"],["Forget the lottery and train",1,"Ugh, you sound just like my dad"]],["In the end nobody won a thing. But Mum spent the ticket money on grilled chicken and the whole house ate well",["Sounds like you won after all",2,"Yeah! We won dinner, hahaha"],["Do you dream about me a lot?",2,"…What kind of question is that? I'm going for a run!"],["Any chicken left for me?", 1, "Only bones, haha. …Kidding, there's a drumstick in the fridge"]]],
  ["rwt_brother",["My little brother got an internship at a law office, boss!",["Well done to him, and to you for paying his way",2,"…Say things like that and I'll cry"],["Congratulations.",1,"Thanks! The whole village set off firecrackers. Every dog ran away"],["Dinner's on you",0,"Haha, come over! One cup of instant noodles"]],["He called to say that if he makes it as a lawyer, his first case will be child boxers' contracts, for free. He says he grew up on my fists",["Your fists went further than the ring",2,"…I mostly kick. But that got me"],["He's a good kid",1,"He is. He got his good looks from me"],["Can the camp hire him as our lawyer?", 1, "Sure! But he charges in my som tam"]]],
  ["rwt_diet",["Boss, I have to drop two kilos before the weigh-in, and Auntie Daeng is frying chicken right under my window",["Close the window",1,"I did. The smell is coming through the power socket"],["I'll ask Auntie Daeng to move the stove",2,"You're my hero, boss!"],["Just eat it",0,"Don't test my soul like that!"]],["Made weight! I was a hair over, so I breathed out and it dropped",["That works?",1,"It does! Even the referee clapped"],["Next time, start three weeks early",2,"…I will, boss. I know cutting fast is bad. A kid at my old camp fainted once"],["So you can eat now", 1, "I'm eating! Auntie Daeng moved the stove back!"]]],
  ["rwt_loud",["The village head came to warn me that my laugh carries past the village limits",["Really?",1,"Really! He brought a map. The circle goes past the rice mill"],["I like your laugh",2,"…Don't sweet-talk me while I'm in trouble"],["Quieter would be nice.",0,"I tried. It comes out of my nose instead"]],["Now the rice mill people have called to ask why it was quiet yesterday. They use my laugh as the closing bell",["Keep laughing",2,"Hahahaha! …It's five o'clock, everybody!"],["Send the rice mill a bill",1,"You've got a real head for business!"],["Try laughing to a tune", 1, "Ha haa ha haa~ …The village head's calling again"]]],
  ["rwt_nil",["My brother Nil sent me a message. It says \"Eaten yet?\"",["What's strange about that?",1,"Boss! Nil hasn't asked me about food in sixteen years!"],["Did you answer?",1,"I've been staring at it for an hour. Maybe he sent it to the wrong person"],["That's a good thing",2,"…Yeah. So good it scares me"]],["I wrote \"I have. You?\" He sent a photo of fried rice. The egg is burnt",["Invite him to eat at the camp",2,"…He wrote \"when I'm free.\" Boss, from Nil, that means he's definitely coming"],["So burnt eggs run in the family",1,"Haha, it's in the blood!"],["Just ask him if he misses you", 1, "Boss! He'd switch his phone off and run!"]]],
  ["rwt_ribbon",["A whole class back home went to school with orange cloth tied on their arms. The teacher asked what they were protesting",["What are they protesting?",1,"No protest! They say it's the Orange Cat armband!"],["You're an idol now",2,"…I used to tie on my dad's cloth like that. I stole it off the washing line"],["Did the teacher mind?",1,"Teacher asked for one"]],["Three boys are wearing it too. They said they want to kick as well as a girl",["That's a great line",2,"Right? When I was little, \"you kick like a girl\" was an insult. Now it's a compliment!"],["Teach them all",1,"Deal! I take seven on Saturdays. Forty came"],["And the lesson fee?", 1, "Paid in laughs. Three each"]]],
  ["rwt_quiet",["Boss, I've got no jokes today",["You don't need one",2,"…For real? You won't get bored of me?"],["Is something wrong?",2,"Nothing's wrong, just tired. Normally I prepare my jokes in advance"],["Think harder",0,"Okay, so there's this chicken… No. I've really got nothing"]],["Just wanted to say hi. I'm sitting here watching the ring lights by myself. It's kind of nice",["I'll come and sit with you",2,"Come, come, bring water. …No need to say anything"],["Get some rest",1,"Will do, boss. Sweet dreams. If you dream of a chicken, tell me"],["Good night, then", 0, "Night, boss. …I'll sit a bit longer"]]]],
 chaba:[
  ["rwc_word",["…Mali is making me say ten sentences a day",["How far are you?",1,"…This is number two"],["Does this one count?",2,"…Three. Thanks"],["You don't have to force it",1,"…Not forcing. Want to try. Four"]],["…What is the name of the dog on the corner. Five. …Why is Fah loud. Six. …Did you eat today. Seven",["I have. You?",2,"…Ate. Eight. …Glad you asked. Nine"],["Three to go",1,"…Good night, eight. Good night, nine. Good night, ten"],["The dog on the corner is called Khaotu", 1, "…Khaotu. Eight. Good name. Nine. …Thanks. Ten"]]],
  ["rwc_cat",["…The cat next door had kittens in my shoes",["How many?",1,"…Four in the left. One in the right"],["So what are you training in?",2,"…Fah's shoes. She doesn't know yet"],["Move them out",0,"…No. They're asleep"]],["…Named them. North, Isan, Central, South. The one in the right shoe is Manager",["Why is that one named after me?",2,"…It sleeps apart. But they all go and sleep on top of it"],["Take good care of them",1,"…Watching them. Since four"],["Do North and South fight?", 1, "…Yes. South wins. Quietly"]]],
  ["rwc_boat",["…When I was small, some fishermen wouldn't let a woman step on the bow of a boat",["Just like the ropes on a ring",2,"…Mm. Same"],["What did you do?",1,"…Stood on it. At four a.m. Nobody saw"],["It's just their belief",0,"…Mm."]],["…Dad saw. Didn't scold. Tied new ribbons on the bow and said \"Stand firm\"",["Your dad is cool",2,"…Cool. Talks even less than me"],["And you've stood firm ever since",2,"…Same stance in the ring"],["Do they let you now?", 1, "…Yes. They call me to step on every new boat. They say it's lucky"]]],
  ["rwc_gift",["…Fah's birthday. Gave her pliers",["Pliers?",1,"…Good pliers. Stainless"],["What did she say?",1,"…Screamed. Not sure if happy or scared"],["Maybe try something sweet?",1,"…Pink pliers"]],["…Today Fah showed them to everyone. \"Nobody else has a pair like this\"",["You understand Fah well",2,"…She breaks her locker every week. Thought she'd use them"],["What will I get for my birthday?",2,"…Ready already. Not telling. …Not pliers"],["What does Fah use them for?", 1, "…Picking up snacks. Says it's cool"]]],
  ["rwc_song",["…Karaoke. Forty-one points",["Three points better!",2,"…You remember."],["What did you sing?",1,"…The Elephant Song. It was the only one I knew. So everyone had to do the actions"],["That machine is harsh",1,"…Mm. Tabtim got a hundred. Unfair"]],["…The other tables did the trunk too. The whole shop",["You turned the whole place into elephants",2,"…The owner gave us fried bananas"],["I'll help you pick next time",2,"…A short one. Few words"],["I want to come too", 2, "…Come. You can be the trunk"]]],
  ["rwc_hug",["…Manager. Question. How many seconds is a hug",["There's no set time",2,"…No limit. Difficult"],["Three seconds",1,"…Too short"],["Why do you ask?",1,"…Mali lost. Want to hug her. Scared of getting the time wrong"]],["…Hugged her. Mali cried harder. Did I do it wrong?",["No. It means you did it right",2,"…Strange. But I'll remember"],["She was waiting for that hug",2,"…Nineteen seconds. I counted"],["Why not ask Mali?", 1, "…Asked. She said \"Again\""]]],
  ["rwc_sea",["…Raining tonight. Slept anyway. Just woke up to say so",["I'm glad",2,"…Mm. Glad"],["You woke up to tell me?",2,"…Was asleep. Then thought you might want to know"],["Go back to sleep",1,"…Mm."]],["…That's all. Going back to sleep",["Night",1,"…zzz"],["Tell me next time too",2,"…Every rain"],["See you tomorrow", 1, "…Mm. See you"]]]],
 alicia:[
  ["rwa_thai",["Someone asked me what \"kee kiat\" is in English. I said \"Sunday\"",["Correct",2,"Right? Minnie gave me zero"],["It's \"lazy\"",0,"I know! But it was Sunday when they asked"],["Are you tired?",2,"…A little. But it's the good kind of tired"]],["And how do I explain \"kreng jai\"? I can never translate it for my overseas fans",["Worrying about them before yourself",2,"…Then everyone in this camp is the translation"],["There isn't a word for it",1,"Then I'll just teach them to say \"kreng jai\""],["Give me an example", 1, "Like saying \"It's fine\" when it really isn't. …Right?"]]],
  ["rwa_muscle",["The tailor says he has to let my sleeves out again. Third time this year",["It means you hit harder",2,"That's exactly what I told him!"],["Go sleeveless",1,"Good idea. Saves fabric too"],["Does it bother you?",2,"I used to. They once told me to hide them under long sleeves"]],["I went sleeveless at tonight's concert, and there was a light-up sign that said \"I want arms like Alicia\"",["Did you like that sign?",2,"More than all the heart signs put together"],["Who was holding it?",1,"A girl of about ten, standing on a chair and flexing"],["Did you take a photo with her?", 1, "I did. We flexed together. She won"]]],
  ["rwa_durian",["I ate durian on a live stream for the first time. A hundred thousand people. I had no idea what my face was doing",["You didn't like it?",1,"I loved it! But halfway through I remembered tonight's music video. I have to whisper in the leading man's ear"],["What did he say?",2,"He asked for a stand-in"],["Brush your teeth",0,"Five times. It's still there"]],["In the end the director changed it to \"they talk from opposite sides of the street\"",["That scene might be a hit",2,"It did! People say the distance hurts"],["Bring me some durian",2,"It's at the camp gate. Kru Daeng just walked past in a mask"],["What's the video called?", 1, "\"Some Distance\". It used to be called \"Closer\""]]],
  ["rwa_mint",["Mint took her first holiday in three years, so I have to run my own schedule",["Coping?",1,"I've gone to the wrong building twice. The second one was a wedding"],["Ask Rin to help",1,"Rin sent me a seventeen-page schedule. It has an index"],["Whose wedding?",2,"No idea, but I sang them one song. The bride cried"]],["I only just found out how much Mint does… She even wrote my water breaks into the calendar",["Give Mint a raise",2,"Already did. And I put \"Drink water\" in Mint's calendar every two hours"],["Call and thank her",2,"She's on holiday. No disturbing her. …I sent her a song instead"],["Take her to dinner when she's back", 1, "Already booked. …In a calendar I wrote myself. I hope it's the right day"]]],
  ["rwa_ring",["A little girl asked me, \"If you're a singer, why do you have to get punched?\"",["What did you say?",1,"I asked back, \"You like drawing, so why do you run around?\""],["Question number sixty-two",2,"You remember the number! …Yes, but this one didn't tire me out"],["Kids just ask things",0,"That's true"]],["She thought for a long time and said, \"Then I'll be a doctor who can kick\"",["The world needs that doctor",2,"Yes! Her patients will take their medicine on time"],["You changed that kid's life",2,"…Or maybe she changed mine"],["What else do you want to be?", 1, "Someone who sleeps eight hours"]]],
  ["rwa_bus",["I took a bus by myself for the first time in six years!",["How is it?",1,"The bus conductor is terrifying. I like her"],["Did anyone recognise you?",1,"One grandma did. She said, \"You look like the girl on the milk carton\""],["That's risky",1,"Fah is guarding me from the back seat. She thinks I haven't noticed"]],["I missed my stop by four stops because I was watching people. Everyone was going home",["What about you?",2,"I'm going home too. …The camp. I mean the camp"],["I'll come and get you",2,"No need. I want to walk through the gate by myself and hear someone shout, \"Oh, you're back?\""],["Watch the signs next time", 0, "I will. Fah fell asleep and missed the stop too. We walked home together and pretended we'd met by chance"]]],
  ["rwa_unfilter",["I posted a photo with no editing at all. Puffy eye, split eyebrow, wet hair. I pressed the button. It's too late now",["Do you want to delete it?",1,"For the first minute, yes. By the second… no"],["That's your most beautiful photo",2,"…Don't say that while my eyebrow is still split. It hurts when I smile"],["Are people being mean?",0,"I don't dare read them yet"]],["The first comment is from a woman boxer I've never met. She posted her own cut eyebrow. We're at two hundred eyebrows now",["Cut eyebrows nationwide",2,"Yes! Under my post it looks like a first-aid room, but everyone is smiling"],["You've started something",2,"…I only forgot to edit a photo. But I'll take it, thank you"],["Has your eyebrow healed?", 1, "Not yet. But two hundred new friends' eyebrows make it hurt less"]]]]};
for(const c in RW_CHATS){CHAT[c]=CHAT[c]||[];RW_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=1+i,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* ---------- 3) four more silly nights a region ---------- */
const RW_ODD={
 north:[{t:"The café by the hotel has a cat called Champ, asleep on {g}'s scorebook. Nobody dares move him. Everyone waits two hours for him to wake up",fx:"morale"},
  {t:"{g} climbs to the holy relic to pray for a win. Halfway home she remembers she never gave her name, and climbs all three hundred steps again",fx:"exp"},
  {t:"The sai ua lady asks {g} if she is a woman boxer, then throws in three extra coils. \"My daughter wants to fight too. I haven't dared say yes… I'll go home and talk to her again\"",fx:"morale"},
  {t:"At six a.m. the village loudspeaker welcomes the boxing camp. It gets {g}'s name wrong three times, gives up, and says \"the young lady who punches well\"",fx:"none"}],
 isan:[{t:"The Bun Phawet parade is short of people to carry the long cloth, so the whole camp is drafted. {g} is in the middle, sees nothing, and reaches the temple without knowing it",fx:"exp"},
  {t:"The som tam vendor asks {g} how many chilies. \"Champion style,\" says {g}. All night the camp hears the fridge open every twenty minutes",fx:"tired"},
  {t:"A village kid in a Phi Ta Khon ghost mask knocks on {g}'s door. {g} jumps and puts her guard up. The kid puts his guard up too. It ends in a boxing lesson until nine",fx:"exp"},
  {t:"The old man who owns the hotel plays the khaen to lull the camp to sleep. He plays so well that nobody sleeps. Everyone gets up to dance",fx:"morale"}],
 central:[{t:"Someone has left a tiny pair of gloves at the hotel's spirit house. {g} bows and asks to borrow some luck. In the morning there is layer cake outside the door, and nobody admits to leaving it",fx:"morale"},
  {t:"A likay troupe is staying at the same hotel. The leading man borrows {g}'s mirror for his make-up and returns it with one free eyebrow jewel",fx:"none"},
  {t:"The samlor driver tells {g} the history of the whole town. It is so good they overshoot the venue by two kilometres and have to run back for the weigh-in",fx:"exp"},
  {t:"At the evening floating market {g} orders twelve bowls of boat noodles and stacks them into a tower. The vendor pins the photo to her boat: \"Champion (eating)\"",fx:"morale"}],
 south:[{t:"The shadow puppet troupe next door asks to put {g} in tonight's show. The puppet's chin is far too big, but it beats the giant",fx:"morale"},
  {t:"{g} orders fish-innard curry without asking how hot it is. The cook asks \"Are you sure?\" three times. {g} says yes three times",fx:"tired"},
  {t:"The locals take everyone to a zebra dove singing contest. Two hours of total silence. {g} sneezes in the last minute, and the losing bird gets such a fright it sings its way to first place",fx:"morale"},
  {t:"Rain washes out the road, and the camp spends the night stuck in a tea shop with the other team. {g} loses six games of checkers to tomorrow's opponent",fx:"none"}]};
for(const r in RW_ODD)RG_ODD[r].push(...RW_ODD[r]);
