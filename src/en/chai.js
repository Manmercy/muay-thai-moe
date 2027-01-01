/* v1.91.602 (Man, 30 Dec 2026, 18:56–18:59): Grandpa Chai becomes a person of his own — a famous camp and a man who hid behind a broom, the soldier he carried
   on a bicycle, the year he sent everybody away, the wife whose name comes first, the girl no camp would take, and the son who only wanted a father who asked.
   Ten short scenes from year 1 to year 4, told by things and by other people (never by Kati missing him), five weeks apart at least.
   The canon behind them: project doc claude/character-bible-update-2026-12-30.md, part 1. Two threads are left open on purpose:
   the boy with the iced coffee is Arun of Yaksha (Arc 5), the girl of the postcards coaches the national team (Arc 6) — nobody says their names here. */
const chAt=(G,prev,gap,at)=>!G.casual&&absWeek(G)>=at&&(!prev||!!(G.seenAbs&&G.seenAbs[prev]!=null&&gameWeek(G)>=G.seenAbs[prev]+gap));
const chAll=n=>G=>{for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+n);};
const chDad=(t,s)=>({n:"npc",who:"Dad",img:s?"medad_soft":"medad",show:[],t}); /* v1.91.630: he has a face from the morning he comes himself; on the phone he stays a voice */
const chWho=(G,ids)=>ids.find(id=>mgIn(G,id));
EVENTS.push(
 /* 1 · the soldier under the banana trees */
 {id:"ch_scar",pri:2,look:"casual",bg:"camp_night",when:G=>chAt(G,null,0,20),steps:[
  {n:"nar",t:"It's been threatening rain since noon. Kru Daeng sits rubbing his thigh under the light at the front of camp, trouser leg rolled up over a small round scar, very old."},
  {n:"coach",t:"Heavy rain tonight. This leg's better than the weather bureau.",choice:[
   {t:"\"Which ring did you get that scar in?\"",then:[{n:"coach",t:"Wasn't a ring. …It was up that mountain, behind the district office."}]},
   {t:"\"Should a doctor look at that?\"",then:[{n:"coach",t:"The doctor who stitched it has retired."}]}]},
  {n:"coach",t:"Forty years ago I was a soldier. They sent us after bandits who robbed the buses going up the mountain. The night we caught up with them I took a bullet in the leg and rolled down the slope, right into the banana trees behind this camp."},
  {n:"coach",t:"A dog wouldn't stop barking, and a man came out with a lantern. …Your grandpa."},
  {n:"coach",t:"The bandits followed me to the fence. He stood in the gate and said, 'There's twenty fighters asleep in here. Anyone who wants to wake them, go ahead.'"},
  {n:"coach",t:"They looked at each other, and went back the way they came."},
  {n:"coach",t:"There was one fighter in the whole camp back then. Him."},
  {n:"coach",t:"He put me on the back of his bicycle and rode to the hospital. Twelve kilometres. We fell off twice. It's the one in the shed."},
  {n:"coach",t:"The doctor said this leg would never work the same. Your grandpa said, 'Then use it differently,' and picked up the pads. …The first kick of my life was me learning to walk again."},
  {n:"coach",t:"When they let me out of the army, I took the train home. Then I took it back here."},
  {n:"nar",t:"He doesn't say why."},
  {n:"coach",t:"I asked him how I could ever pay him back. He said, 'Eat first.' …Forty years, and I still haven't finished the plate."},
  {n:"nar",t:"The first drop of rain hits the tin roof, right on time."}]},

 /* 2 · whose name comes first */
 {id:"ch_name",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_scar",8,30)&&mgIn(G,"kati"),steps:[
  {inject:G=>{const r=mgIn(G,"rin");return [
   {n:"nar",t:r?"Rin goes to the district office for a copy of the camp's registration. She comes back with one yellow sheet of paper and a frown.":"You ask the district office for a copy of the camp's registration, and come back with one yellow sheet of paper."},
   r?{n:"rin",f:"surprised",l:"casual",t:"The name under 'Owner' isn't Grandpa Chai's"}:{n:"nar",t:"The name under 'Owner' isn't Grandpa Chai's."}];}},
  {n:"nar",t:"It says 'Mrs. Siri', in letters so big they spill out of the box."},
  {n:"coach",t:"That's your grandma. The ring ropes, the first heavy bag, all of it came out of her mango sticky rice."},
  {n:"kati",f:"surprised",l:"casual",t:"Siri, and Chai… Sirichai! Thirteen years here, and I only ever called her Grandma. I never even noticed!"},
  {n:"coach",t:"Your grandpa wanted 'Camp of Victory in Battle'. Your grandma asked him two words: 'Whose money?'"},
  {n:"coach",t:"A man who never backed down from anyone in all four regions. Backed down from one sticky-rice seller."},
  {n:"coach",t:"They met right there at ringside. Your grandpa had lost and couldn't buy dinner. She held out a bag of mango sticky rice. 'Owe me. Pay when you win.'"},
  {n:"coach",t:"Next year he won. He called her up and paid her in the middle of the ring, in front of the whole crowd. …Paid with a ring."},
  {n:"nar",t:"Everyone turns to the picture of the two of them on the shelf.",choice:[
   {t:"\"So the real owner was Grandma.\"",fx:chAll(3),then:[{n:"coach",t:"Yep. Your grandpa was just employee of the month."}]},
   {t:"\"Let's get mango sticky rice for Grandma.\"",fx:G=>{chAll(3)(G);add(G,"kati","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"I'll go! …Can I get some for the living too?"}]}]},
  {n:"nar",t:"That evening there are two bags of mango sticky rice on the shelf. Grandma's is bigger."}]},

 /* 3 · a famous camp with an empty shelf */
 {id:"ch_fame",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_name",8,42),steps:[
  {n:"nar",show:[{id:"npc:reporter"}],t:"An old man with a film camera on his shoulder walks into camp. He used to write for a boxing paper, he says."},
  {n:"npc",who:"Old reporter",t:"I'd like a picture of your trophy cabinet. Last time I came, the owner wouldn't let me."},
  {n:"nar",t:"He unfolds an old clipping. The headline shouts: 'Sirichai, the camp nobody wants to be matched with'. In the photo, fighters stand three rows deep."},
  {inject:G=>{const w=chWho(G,["mali","fah","rin","kati"]);return w==="mali"?[{n:"mali",f:"surprised",l:"casual",t:"Three rows~? Where did they all sleep"}]:w==="fah"?[{n:"fah",f:"surprised",l:"casual",t:"Three rows! Our camp used to be bigger than Golden Tiger!?"}]:w==="rin"?[{n:"rin",f:"surprised",l:"casual",t:"Forty-two people. …I counted twice"}]:w?[{n:"kati",f:"surprised",l:"casual",t:"Three rows! Grandpa never told me about this"}]:[];}},
  {n:"npc",who:"Old reporter",t:"In those days, half of them pulled out when they saw Sirichai on the match sheet. More than ten champions walked out of that gate."},
  {n:"npc",who:"Old reporter",t:"When he was young he was sponsored to fight abroad, several times a year. He had friends in every school there was: judo, kung fu, boxing. Pictures with every big name of the day, too."},
  {n:"coach",t:"Those pictures are in a crate under the stairs. He used them to prop up a table."},
  {n:"nar",t:"He turns to Grandpa's old cabinet. There's one cup in it, from a sports day."},
  {n:"coach",t:"Whoever won a title, he made them take the cup home to their mother. 'The one who washes your shorts should have it on her shelf.'"},
  {n:"npc",who:"Old reporter",t:"The day I came to interview him, a man with a ripped armpit was sweeping the yard. I asked if the owner was in. He said no, and handed me the other broom."},
  {n:"npc",who:"Old reporter",t:"I'd swept half the yard before I worked out who I was talking to."},
  {n:"coach",t:"Someone gave him a car once. He sold it, bought forty pairs of gloves, and went on riding his bicycle.",choice:[
   {t:"\"Could the camp keep this clipping?\"",fx:chAll(3),then:[{n:"npc",who:"Old reporter",t:"Take it. It should have been here all along."}]},
   {t:"\"Will you take a picture of the camp as it is now, to go with it?\"",fx:chAll(3),then:[{n:"npc",who:"Old reporter",t:"Sure! …One row will do. You lot look meaner than that lot did."}]}]},
  {n:"nar",t:"Before he goes, the old man takes the broom by the gate and finishes the half of the yard he'd left undone."}]},

 /* 4 · the year he sent everybody away */
 {id:"ch_drive",pri:2,look:"casual",bg:"camp_night",when:G=>chAt(G,"ch_fame",8,57),steps:[
  {n:"nar",t:"It's late, and Kru Daeng is still standing at the old clipping by the board, counting heads row by row with his finger."},
  {n:"nar",t:"What do you ask?",choice:[
   {t:"\"Where did all these people go?\"",then:[{n:"coach",t:"Your grandpa sent them all away."}]},
   {t:"\"Who are you missing?\"",then:[{n:"coach",t:"All three rows. …Your grandpa sent every one of them away."}]}]},
  {n:"coach",t:"Twenty-some years ago the doctor told him it was cancer. He was afraid the kids would have nowhere to go once he was gone, so he walked them round, one by one, and found each a place."},
  {n:"coach",t:"Which camp fed them well, which coach didn't hit the kids. He went and sat in every one to see for himself. And him that sick."},
  {n:"nar",t:"Kru Daeng's finger stops on a boy in the middle of the front row."},
  {n:"coach",t:"This one was the best of them, so he was the first to go. He wouldn't leave. Sat at the gate all night. Your grandpa set an iced black coffee down beside him and said, 'This place is too small for you now.'"},
  {n:"nar",t:"You ask where he is now."},
  {n:"coach",t:"A lot further than your grandpa ever imagined. …The day he's brave enough to come back, ask him yourself."},
  {n:"coach",t:"Once the kids were gone he went up a ladder to take the sign down. He was closing the camp. Your grandma walked out with a hammer."},
  {n:"coach",t:"'My name comes first on this sign, and I haven't said yes.' …Then she nailed it back up herself. Crooked. Nobody dared say so."},
  {n:"coach",t:"And then he got better. The doctors never worked it out. He had nearly twenty more years."},
  {n:"coach",t:"When it came back, he sent the kids away all over again. That time there was one who wouldn't go, whatever he said."},
  {inject:G=>mgIn(G,"kati")?[{n:"nar",t:"The heavy bag is still thumping in the gym. It's ten at night, and Kati won't stop."},{n:"coach",t:"Kati! Bed!"}]:[{n:"nar",t:"You don't need to ask who."}]},
  {n:"nar",t:"The next morning you go out and look at the sign. It really does lean a little to the left."}]},

 /* 5 · the girl of the postcards */
 {id:"ch_girl",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_drive",8,68),steps:[
  {n:"nar",t:"The postman hands you a postcard of a stadium somewhere abroad. The back says only 'Still at it'. No name."},
  {n:"coach",t:"Stubborn. …One a year. Never missed."},
  {n:"nar",t:"Kru Daeng opens a drawer. There's a thick stack of postcards inside, the same words on every one."},
  {n:"coach",t:"Not long after he nearly closed the camp, your grandpa was at the market and heard the camp next door roaring with laughter. A girl of eleven was standing in the middle. She'd said she wanted to fight."},
  {n:"coach",t:"That was her fourth camp of the day. The first sent her home. The second told her to wash the dishes. The third asked if her parents had raised her wrong."},
  {n:"coach",t:"The fourth one threw a pair of torn gloves on the floor. If she wanted it that badly, she could bend down and get them."},
  {n:"coach",t:"Your grandpa walked in, bent down and picked those gloves up himself. Dusted them off. Then he sat and laced them on her, in front of everybody."},
  {n:"coach",t:"Then he told the head of that camp, 'Next year, send one of yours to meet this girl.'"},
  {inject:G=>{const w=chWho(G,["fah","mali","kati","ploy","rin"]),T={fah:["surprised","Did she win? She won, right?"],mali:["surprised","Did she win?"],kati:["surprised","Did she win, Kru?"],ploy:["surprised","…So did she win?"],rin:["surprised","What was the result?"]};return w?[{n:w,f:T[w][0],l:"casual",t:T[w][1]}]:[{n:"nar",t:"You ask if she won."}];}},
  {n:"coach",t:"Lost. Then lost again. …The third year, their girl had to pick her own mouthguard up off the floor."},
  {n:"coach",t:"Ever since, any girl no camp would take has known which gate to walk to.",choice:[
   {t:"\"Where is she now?\"",fx:chAll(3),then:[{n:"coach",t:"Never says. Only says she's still at it. …I suppose that's enough."}]},
   {t:"Pin the postcard up by the board",fx:chAll(3),then:[{n:"coach",t:"Higher. …Stubborn never liked being looked over."}]}]},
  {n:"nar",t:"That evening, under 'Still at it', somebody has pencilled 'Same here'. No two lines are in the same hand."}]},

 /* 6 · the second line of the book */
 {id:"ch_dad1",pri:2,look:"casual",bg:"gym_night",when:G=>chAt(G,"ch_girl",8,80),steps:[
  {n:"nar",t:"You open the red roll book to its first page. Line one says 'Miss Bunma', and in brackets, 'place saved, not here yet'."},
  {n:"nar",t:"The second line is struck out in red ink, but you can still read it. It's your father's name."},
  {n:"coach",t:"…So you found it."},
  {n:"coach",t:"Your grandpa named his son Chana. It means 'win'. Had him in gloves at fourteen. Never once asked if he wanted to."},
  {n:"nar",t:"What do you ask?",choice:[
   {t:"\"Was he any good?\"",then:[{n:"coach",t:"Better than me. Eleven fights, nine wins. …Hated every one."}]},
   {t:"\"Dad never told me.\"",then:[{n:"coach",t:"People don't talk much about what still hurts."}]}]},
  {n:"coach",t:"The morning of his entrance exam, your grandpa had gone and booked him a fight. Never looked at the calendar. Your father twisted his knee in round two, gritted his teeth and won. …He didn't make it to the exam."},
  {n:"coach",t:"You could hear them all over camp that night. Your father said, 'You can't eat Muay, Dad.' Your grandpa said, 'No, but nobody has to bow their head.'"},
  {n:"coach",t:"They were both right. …So neither would give in."},
  {n:"nar",t:"That night he crossed out his own name and took the five a.m. bus."},
  {n:"nar",t:"The inside of the cover bulges. There's an envelope tucked in it. Grandpa's handwriting, addressed to your father. No stamp."},
  {n:"coach",t:"I've never seen that one.",choice:[
   {t:"Stamp it and send it to Bangkok, unopened",then:[{n:"coach",t:"Good. …It's been thirty-some years. Two more days won't hurt."}]},
   {t:"Call Dad first",then:[{n:"nar",show:[],t:"You only say you've found a letter from Grandpa. The line goes quiet for a long time."},mgF("…Don't read it. Send it."),{n:"nar",t:"You stick on a stamp and walk out to post it that same night."}]}]}]},

 /* 7 · the pawnshop */
 {id:"ch_dad2",pri:3,look:"casual",bg:"night",when:G=>chAt(G,"ch_dad1",4,84)&&absWeek(G)>=(G.flags.mgCallAbs||0)+3,steps:[
  {fx:G=>{G.flags.mgCallAbs=absWeek(G);}},
  {n:"nar",show:[],t:"One in the morning. The phone buzzes. The screen says 'Dad'. This time there's no Mom in the background."},
  mgF("…I read it."),
  mgF("He says he's sorry. Three lines. Two spelling mistakes."),
  mgF("Kru Daeng's told you one side, I expect. Let me tell the other."),
  mgF("Back then we were feeding fifteen fighters. At the end of every month your grandma took her necklace to the pawnshop. I held the umbrella."),
  mgF("I never hated Muay. I hated the pawnshop."),
  mgF("When the camp got famous, I called and asked how much he was making. He laughed. He said he'd got eight more kids."),
  mgF("We used to own three plots on that riverbank. He signed one over to a friend who was in debt. He sold another to pay for somebody else's child's operation."),
  mgF("I asked him why he never kept any for his own children and grandchildren. He said, 'Mine have rice to eat already.'"),
  mgF("The first time he had cancer, I told him I'd pay for the treatment. I asked for one thing: close the camp. …He nearly said yes. Your grandma stopped him."),
  {n:"nar",show:[],t:"What do you ask him?",choice:[
   {t:"\"So did you pay?\"",then:[mgF("…Of course I paid. He's my father. Don't tell anyone. I had them write 'anonymous' on the receipt.")]},
   {t:"\"Is that why you stopped letting me come here?\"",then:[mgF("That last summer I came to fetch you, and he was teaching you to wrap your hands. You had such a big smile. …It scared me.")]}]},
  mgF("One more thing. The letter, the one where Grandpa left you the camp. It wasn't late. I kept it. Two years."),
  {n:"nar",show:[],t:"The line is quiet. All you can hear is a fan.",choice:[
   {t:"\"Why didn't you tell me?\"",then:[mgF("If I'd told you, you'd have gone.")]},
   {t:"\"Then why did you give it to me?\"",then:[mgF("It was yours.")]}]},
  mgF("You were coming home at ten every night, eating on your feet in front of the fridge. You had my face, the one I had on that five a.m. bus."),
  mgF("So I went and dropped it in our own mailbox, at five in the morning. Then I came back and pretended to be asleep."),
  mgF("…It's late. Have you done this month's books?"),
  {n:"nar",show:[],t:"You're an accountant. You know what that sentence means."}]},

 /* 9 (v1.91.603, Man 19:21): his friends were everywhere and the funeral was told to nobody — the people who find out late. The one from Tokyo is the first of those who come back in Arc 5 */
 {id:"ch_late",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_dad2",8,100),steps:[
  {n:"nar",show:[{id:"npc:tokyo"}],t:"An old foreign man stands at the gate, back straight as a ruler, holding a box of sweets wrapped in cloth in both hands."},
  {n:"npc",who:"Old foreign man",t:"…Chai."},
  {n:"nar",t:"He holds out an old photograph. Two young men flat on their backs on a judo mat, laughing with every tooth showing."},
  {n:"coach",t:"…That's Chai. From when he fought abroad."},
  {n:"nar",t:"Kru Daeng points to the shelf. The old man walks up to Grandpa's picture, stands there a long while, and slowly sets the box of sweets down."},
  {n:"npc",who:"Auntie Daeng",t:"I'm the only one he told. Three nights of prayers, a plain coffin, don't tell anybody. …'They'd only have to pay the bus fare,' he said."},
  {n:"coach",t:"That's how they come, the ones who've only just heard. He's the fourth this year."},
  {n:"npc",who:"Auntie Daeng",t:"The last night there was a man in an ironed shirt, stood outside the fence till morning. I took him some food. He said he was only passing by."},
  {n:"nar",t:"The old man bows to Grandpa's picture, very low, and stays there.",choice:[
   {t:"Ask him to sit down and eat with you",fx:chAll(3),then:[{n:"nar",t:"Auntie Daeng brings him a big bowl of khao soi. He looks at it, and slowly says something in Thai."}]},
   {t:"Ask how he knew Grandpa",fx:chAll(3),then:[{n:"nar",t:"He doesn't understand, but he points at the bowl of rice on the table, and then back at Grandpa's picture."}]}]},
  {n:"npc",who:"Old foreign man",t:"Eat… first."},
  {n:"nar",show:[{id:"npc:tokyo_tear"}],t:"Kru Daeng looks the other way. The old man laughs, with tears running down to his chin."},
  {inject:G=>mgIn(G,"rin")?[{n:"nar",t:"Before he leaves he writes something down for you. Rin holds her phone over it to translate."},{n:"rin",f:"happy",l:"casual",t:"It's an address in Tokyo. …The bottom line says, 'If you're hungry, come any time'"}]:[{n:"nar",t:"Before he leaves he writes down an address in Tokyo. The bottom line says, 'If you're hungry, come any time.'"}]}]},

 /* 10 · two mistakes a page: the book of bowls. The core of Arcs 5–6 — everyone behind a bowl comes back when the big camps lean on his grandchild (project doc claude/m11-core-chai-friends.md) */
 {id:"ch_book",pri:3,look:"casual",bg:"gym_night",when:G=>chAt(G,"ch_dad3",10,176),steps:[
  {n:"nar",t:"You open Grandpa's ledger, the one your father said was wrong twice a page, and check it against the receipts one by one until two in the morning."},
  {n:"nar",t:"Beside every mistake there's a tiny rice bowl, drawn in pencil."},
  {n:"nar",t:"You're an accountant. You know these aren't mistakes. These are entries someone didn't want found."},
  {n:"coach",t:"…So you've seen it. Anyone who came to him in trouble, he gave them everything he had. Then he drew a bowl where the name should go.",choice:[
   {t:"\"Why didn't he write the names?\"",then:[{n:"coach",t:"He was afraid it would shame them."}]},
   {t:"\"Did they ever pay it back?\"",then:[{n:"coach",t:"He never asked for it. 'If they ate their fill, that's enough.'"}]}]},
  {n:"coach",t:"For some it was the bus fare. For some, school fees. One of them took a whole plot of land."},
  {n:"nar",t:"You count the whole book. Two hundred and eleven bowls."},
  {n:"nar",t:"You ask where they all are now."},
  {n:"coach",t:"All over the world, I suppose. …Most of them don't even know he's gone."},
  {n:"nar",show:[],t:"You text your father: 'Grandpa didn't make mistakes.' It says Read. No answer, not until almost three."},
  {n:"npc",who:MGD,show:[],t:"…What does it come to?"},
  {n:"nar",show:[],t:"You look at the total for a long time. Then you type back: 'Two hundred and eleven people.'"}]},

 /* 8 · a visitor at five in the morning */
 {id:"ch_dad3",pri:3,look:"train",bg:"gym",when:G=>chAt(G,"ch_dad2",10,166),steps:[
  {n:"nar",show:[],t:"Five in the morning. The gym light is already on. The bag booms once, very hard, and then nothing."},
  {n:"nar",show:[],t:"A man in a neatly ironed shirt stands holding his knee in front of the bag, a small suitcase by his foot."},
  chDad("…You got a new bag?"),
  {n:"nar",show:[],t:"Kru Daeng walks out with his toothbrush still in his mouth."},
  {n:"coach",t:"Kid."},
  chDad("I'm past fifty, Kru."),
  {n:"coach",t:"Fine, kid. That right leg's still dead straight."},
  chDad("The knee's not so straight anymore, sir."),
  {inject:G=>{const w=chWho(G,["fah","mali","kati"]);return w==="fah"?[{n:"fah",f:"pout",l:"train",t:"Hey, mister! That bag's mine!"}]:w==="mali"?[{n:"mali",f:"happy",l:"train",t:"Are you here to sign up, sir~? The adult class starts at six"}]:w?[{n:"kati",f:"happy",l:"train",t:"Sir, are you here to sign up? The adult class starts at six!"}]:[];}},
  {n:"nar",show:[],t:"Dad walks to the shelf, takes a thin gold necklace from his shirt pocket, and hangs it on the frame of Grandma's picture."},
  chDad("I bought it back with my very first pay. She wouldn't take it. Told me to keep it for my wife. Then your mother found out, and she won't wear it either. Says it's Grandma's."),
  {n:"nar",show:[],t:"Then Dad turns to Grandpa's picture, and stands there for a very long time."},
  chDad("…Is the food here still good, Dad?",1),
  {n:"nar",show:[],t:"What do you do?",choice:[
   {t:"\"Eat first.\"",fx:chAll(5),then:[{n:"coach",t:"Kid, that was your father's line."},chDad("…Yes, sir. I'll eat.",1)]},
   {t:"Hand him the new roll book",fx:chAll(5),then:[{n:"nar",show:[],t:"Dad writes his own name on the last line. Under 'Here to', he puts: 'check the books'."}]}]},
  {n:"nar",show:[],t:"Dad stays three days. He checks every one of the camp's ledgers and finds two mistakes."},
  chDad("Two mistakes. …Your grandpa made two a page."),
  {n:"nar",show:[{id:"npc:medad_soft"}],bg:"bus_terminal",t:"Before he gets on the bus, Dad picks up your hand and wraps it, just the one, too fast to follow."},
  {n:"nar",show:[{id:"npc:medad_soft"}],t:"Wrapped exactly the way Grandpa did it."}]}
);
