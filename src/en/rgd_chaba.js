/* v1.91.235 (Man): ชบา — few words, fixes things that aren't broken. Her arc: why she fixes everything (she couldn't fix her
   brother), saying "tired" for the first time in ten years, a stray cat she keeps instead of fixing, her brother walking to her
   fight, a twelfth letter, the sea she secretly fears, and a fight for herself. Southern speech, terse (ม่าย · หรอย · แหลง · ฉาน). */
{const c="chaba",S=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),M=(f,t)=>({n:"mali",f,l:"casual",t}),BR=t=>({n:"npc",who:"Chaba's brother",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
rgdRegister(c,{
 chats:[
  {id:"cbd_fix",x:[
   ["…The fence behind camp. Fixed.",[["Was it broken?",1,"…Not broken. Going to break."],["Thanks",2,"…Mm."],["Why didn't you tell me first?",0,"…Telling you now."]]],
   ["Second-floor bathroom door. Fixed. Squeaky hinge.",[["That's been squeaking for three years. Nobody fixed it.",2,"…It's quiet now."],["You're good at fixing things.",1,"…Dad taught me. Fixing boats."],["Let them rest",0,"…No."]]],
   ["…Tomorrow I'll fix the kitchen fan.",[["It still blows cold.",2,"…I know. Fix before it breaks."],["Want help?",1,"…Just hold the screwdriver."],["Auntie Daeng must be pleased.",1,"…Auntie Daeng chased me off."]]]]},
  {id:"cbd_tired",x:[
   ["…Don't need to ask.",[["Ask what?",1,"…If I'm tired. Everyone asks."],["I don't have to ask.",2,"…Thanks."],["Tired?",0,"…I said don't ask."]]],
   ["When my brother's boat capsized, everyone asked Mum if she was tired. She said no. Every time.",[["Your mum lied?",1,"…Mum was tired. But if she said so, my brother would feel guilty."],["So you answer like your mum.",2,"…Mm. Picked it up."],["Your mum's strong.",1,"…So strong she got tired."]]],
   ["…Today, not tired.",[["Okay, I won't ask more.",2,"…Thanks… a little tired."],["Really?",0,"…Really."],["You can tell me if you're tired.",2,"…I know."]]]]},
  {id:"cbd_cat",x:[
   ["The same stray cat. Back again.",[["Have you named her yet?",2,"…Not naming. Name it and you love it."],["You feed her every day?",1,"…Twice a day."],["There are lots of strays around here.",0,"…This one's different."]]],
   ["She limps on her back leg. Like a car hit her.",[["Let's take her to the vet",2,"…Yes. Tomorrow. I'll pay."],["Can she still run?",1,"…Runs slow. But runs."],["That's how stray cats are.",0,"…Shouldn't be."]]],
   ["…She slept on my lap. One hour. Legs numb.",[["Don't move.",2,"…Not moving."],["That's sweet",1,"…Cute. Very."],["Put her down.",0,"…No."]]]]},
  {id:"cbd_brother",x:[
   ["My brother walked five steps.",[["Congratulations!",2,"…He cried. I didn't… a little."],["Faster than the doctor said.",2,"…Doctor said never. My brother didn't listen."],["Only five steps.",0,"…Five steps is five years."]]],
   ["My brother says next month he'll come watch me fight. Walking.",[["Come together — the camp will save a seat.",2,"…Thanks."],["Is it dangerous?",1,"…Scared he'll fall."],["That's lovely",1,"…Good. Scared too."]]],
   ["…If he falls in front of the crowd, what do I do?",[["Let him fall and get up on his own.",2,"…Hardest thing. Not helping."],["I'll stand beside your brother.",1,"…Thanks."],["He won't fall.",0,"…Don't know."]]]]},
  {id:"cbd_sea",x:[
   ["Mum sent a photo of the sea. Tonight, it's calm.",[["Want to go sit by the water together?",2,"…By Ang Kaew. Nine o'clock. Not the sea, but just as still."],["There's no sea here.",0,"…In a photo."],["Missing Phuket?",1,"…A little."]]],
   ["As a kid I was the best swimmer in Chaiya… before that night.",[["The night your brother's boat capsized.",2,"…Mm. Haven't gone in since."],["Can you still swim?",1,"…Don't know. Haven't tried."],["Better than Mali?",1,"…Better. Mali always sank."]]],
   ["…I can sail but can't go in the water. Strange?",[["Not strange. Being on the water and in the water are different.",2,"…Yes. Not the same."],["You'll manage soon.",1,"…Don't know."],["A little strange.",0,"…Mm."]]]]},
  {id:"cbd_mali",x:[
   ["Mali slipped a letter under my door again. Four lines.",[["How many lines did you reply?",1,"…Four. Equal. Fair."],["You two are so sweet.",2,"…Mali's sweet. I'm not."],["You could just use LINE.",0,"…Not like me."]]],
   ["Mali says when we were kids I taught her to tie her shoelaces. She remembers.",[["Do you remember?",2,"…I remember. Mali cried because the laces came undone. Three times."],["Mali's got a good memory.",1,"…Good about me."],["So sweet.",1,"…Mm."]]],
   ["…Eleven letters. Still in the drawer. Mali wants to read them.",[["Let her read them.",2,"…One a day."],["Up to you.",1,"…Thinking about it."],["You can throw them out now.",0,"…No."]]]]},
  {id:"cbd_food",x:[
   ["Khao yam. I'll make it myself. Tomorrow morning.",[["I'd love some.",2,"…Making two plates."],["What's khao yam?",1,"…Rice, vegetables, budu. Roi."],["I don't eat vegetables.",0,"…Have to."]]],
   ["This budu — Mum sent it from Phuket. She ferments it herself.",[["Your mum's good at fermenting.",1,"…Three years. In a jar."],["Share some with Auntie Daeng.",2,"…Auntie Daeng likes it. Stole half the bottle."],["Is the smell strong?",1,"…Strong. Roi."]]],
   ["…Roi?",[["So roi.",2,"...Speaking southern now. Who taught you."],["Delicious.",1,"…Good."],["A little salty.",0,"…Budu's salty. Normal."]]]]},
  {id:"cbd_words",x:[
   ["You talk a lot.",[["You talk little.",1,"…Just right."],["Annoyed?",2,"…No. I like listening."],["What's 'laeng'?",1,"…Talk."]]],
   ["At home, Dad says ten words a day. Mum talks for the whole house.",[["You're like your dad.",2,"…Mm. Dad and I talk by fixing boats."],["Your mum must get tired.",1,"…Mum likes talking."],["A quiet house.",1,"…A house full of waves."]]],
   ["…I talked a lot today. Thirty words already.",[["You count them?",1,"…Mali counted."],["Glad to hear it.",2,"…Thirty-one tomorrow."],["Great job",0,"…Mm."]]]]},
  {id:"cbd_boat",x:[
   ["The little sailboat at the dam. Torn sail. I sewed it.",[["You can sew sails too?",2,"…Dad taught me. At seven."],["Want to go sailing again?",2,"…Sunday. Good wind."],["Does the owner know?",0,"…He knows. He's given it to me now."]]],
   ["On a boat I'm not scared, because I have to keep my hands steady.",[["Steady hands like when you fight.",2,"…Mm. Wind and opponents. Same."],["But you're scared in the water?",1,"…In the water there's nothing to hold."],["Boats are risky too.",0,"…I know."]]],
   ["…One day, I'll take my brother sailing.",[["Your brother would love that.",2,"…He used to be the one taking me."],["Is it safe?",1,"…I'll watch it myself."],["Can I come too?",2,"…Yes. Three of us."]]]]},
  {id:"cbd_naka",x:[
   ["Naka once used my brother's story in an ad. Didn't ask once.",[["Still angry?",2,"…Angry. Quietly."],["That's awful.",1,"…Mm."],["That's in the past.",0,"…Not over it."]]],
   ["In the ad, my brother's in a wheelchair with sad music… he's never been sad like that. He's funny.",[["How is your brother funny?",2,"…Jokes about his own legs every day. I don't laugh. He laughs himself."],["They don't know your brother at all.",2,"…Don't know him."],["Ads are like that.",0,"…Shouldn't be."]]],
   ["…Thanks for not asking about my brother with pity.",[["Your brother's an ordinary guy who's funny.",2,"…Yes. Ordinary."],["I don't pity him.",1,"…Good."],["My pleasure",0,"…Mm."]]]]},
  {id:"cbd_gloves",x:[
   ["Oiled gloves for the whole camp. Twenty-three pairs.",[["Every single pair?",1,"…Yours too. You don't fight, but I oiled them."],["Thanks so much.",2,"…Leather dries and cracks. Not good."],["Hands tired?",0,"…Don't need to ask."]]],
   ["Kati's gloves have the most patches. I stitched more on.",[["Does Kati know?",1,"…She doesn't know. Don't tell."],["You quietly look after everyone.",2,"…Looking after things is easier than looking after people."],["You could buy her a new pair.",0,"…That pair was Grandpa Chai's."]]],
   ["…Looking after people, hard. I'm not good at it.",[["You're better than you think.",2,"…Don't know."],["Learn slowly.",1,"…Mm."],["That's true",0,"…Mm."]]]]},
  {id:"cbd_storm",x:[
   ["Storm coming. Checked the camp roof. Added more ropes.",[["Come down, it's dangerous.",2,"…Down. All tied."],["Great job",1,"…Mm."],["Why go up during a storm?",1,"…Before the storm. Not during."]]],
   ["Storm nights, I can't sleep. Since that night.",[["Was there a storm the night the boat capsized?",2,"…Mm. Wind like this."],["Let's talk before bed",2,"…Talk until the storm stops."],["Go to sleep.",0,"…Can't sleep."]]],
   ["…Wind's stopped.",[["You can sleep now.",2,"…Will try… thanks for talking."],["Nothing broke, right?",1,"…Not broken. Tied down."],["Good",0,"…Mm."]]]]},
  {id:"cbd_smile",x:[
   ["Mali says I smile a lot lately. Not true.",[["It's true. I've noticed too.",2,"…Not true… a little true."],["Mali has sharp eyes.",1,"…Sharp eyes about me."],["Smiling is nice.",1,"…Careful."]]],
   ["When I smile, I don't know. Only when people tell me.",[["Then I'll tell you every time.",2,"…No need to tell me… tell me, then."],["Smiling without knowing is the best kind.",2,"…Mm."],["Smile often.",0,"…No."]]],
   ["…Did I just smile?",[["Smile",2,"…Mm."],["I can't see — we're in chat.",1,"…Could send a photo. Won't."],["No idea.",0,"…Mm."]]]]},
  {id:"cbd_shop",x:[
   ["My brother's boat-repair shop in Phuket. He runs it alone.",[["Your brother repairs boats too?",1,"…Better at fixing than me. Fixes sitting down."],["Your brother must miss you.",2,"…Calls every night. Talks a lot."],["Does he have staff?",1,"…None. Can't afford to hire."]]],
   ["My last fight purse — I sent it to buy tools for my brother.",[["Your brother must be happy.",2,"…He scolded me. Said save the money."],["So kind",1,"…Not kind. He's my brother."],["Keep some for yourself.",1,"…Kept half."]]],
   ["…My brother says the tools are great. Fixes twice as fast.",[["You and your brother are so alike.",2,"…Fix, same."],["I'm happy for you",1,"…Mm."],["What's next to fix?",1,"…Dad's boat."]]]]},
  /* when she is yours */
  {id:"cbd_l1",need:G=>rgdL(G,c),x:[
   ["…Sweetheart.",[["Yes. Sweetheart.",2,"…Mm."],["Just one word?",1,"…One word is enough."],["Is something up?",0,"…Try typing it."]]],
   ["Mali told Mum. Mum told all of Chaiya and all of Phuket.",[["Now we're famous.",1,"…The khao yam shop in Phuket asked your name."],["Was your mum happy?",2,"…Mum cried. Mum never cried for me."],["Mali's got a big mouth.",1,"…Very fast."]]],
   ["…Tomorrow, what should I fix for you?",[["You don't have to fix anything.",2,"…No fixing, then what?"],["Fix my chair",1,"…The leg wobbles. Know. Fixed it last night."],["Just sit together",2,"…Hardest thing. But okay."]]]]},
  {id:"cbd_l2",need:G=>rgdL(G,c),x:[
   ["…Today I didn't fix anything. All day.",[["I'm proud of you.",2,"…Hands itchy."],["How did it go?",1,"…Watched the cat. Three hours."],["That's unusual.",0,"…Mm."]]],
   ["The cat's named 'Som'. Fix.",[["Perfect name.",2,"…She fixes me. Not me fixing her."],["Why 'Som'?",1,"…Guess."],["Strange name.",0,"…Not strange."]]],
   ["…Som's sleeping on your pillow. Don't know how she got up there.",[["Let her sleep.",2,"…You don't mind?"],["Shoo her down.",0,"…Won't come down."],["She knows who's important.",2,"…Smart cat."]]]]},
  {id:"cbd_l3",need:G=>rgdL(G,c),x:[
   ["…Tired.",[["Come lean on my shoulder.",2,"...Let's go."],["Rest.",1,"…Resting."],["Tired from what?",1,"…Nothing happened. Just tired. Just saying."]]],
   ["I only say that word to you. Not anyone else.",[["Thanks for telling me.",2,"…Mm."],["You can tell others too.",1,"…Slowly."],["Tell me often.",2,"…Not often. Just right."]]],
   ["…Leaned on your shoulder. Slept ten minutes.",[["You can keep sleeping.",2,"…Your legs have gone numb."],["Is your leg numb?",1,"…Numb. It's fine."],["Awake already?",0,"…Mm."]]]]},
  {id:"cbd_l4",need:G=>rgdL(G,c),x:[
   ["Dad's invited us fishing again. All night this time.",[["I'm in",2,"…Dad will get two life jackets ready. A big one for you."],["All night?",1,"…Fish come out at three a.m."],["I get seasick.",0,"…Seasickness pills. Already bought."]]],
   ["Dad said twelve words to you. More than he says to me in a month.",[["What did your dad say?",1,"…Not telling. Men's secret."],["Your dad's kind.",2,"…Kind. Few words. Like me."],["I didn't count.",0,"…I counted."]]],
   ["…Dad said, 'This one — steady hands.' His highest praise.",[["Then I've passed.",2,"…You passed."],["Steady hands hauling the net.",1,"…Mm."],["Happy.",1,"…I'm happy too."]]]]},
  {id:"cbd_l5",need:G=>rgdL(G,c),x:[
   ["Letter twelve. Written. To you.",[["Can you send it?",2,"…Under your door. Tonight."],["What did it say?",1,"…Read it yourself."],["Is it long?",1,"…Three lines."]]],
   ["…Three lines. Reply three lines. Equal.",[["Already replied.",2,"…Read it. Three times."],["Three lines is hard.",1,"…Hard. Took me three days."],["Can I not reply?",0,"…No."]]],
   ["Your last line — I'll keep it in a steel box. Waterproof.",[["Waterproof, even?",1,"…In case of the sea."],["Keep every one, okay?",2,"…Every one."],["Which line?",1,"…The third line."]]]]},
  {id:"cbd_l6",need:G=>rgdL(G,c),x:[
   ["…If I ever stop fighting, I'll go back to fixing boats with my brother.",[["I'll come help fix things.",2,"…Hold the screwdriver."],["Phuket's far.",1,"…Far. But there's sea."],["That's a long way off, right?",1,"…A long time."]]],
   ["But if you're in Chiang Mai, I'll open a repair shop in Chiang Mai.",[["There are no boats in Chiang Mai.",1,"…Wheelchairs. Bicycles."],["What about your brother?",1,"…My brother said I should choose for myself. First time."],["You don't have to pick yet",2,"…Mm… good."]]],
   ["…Sea or mountains, doesn't matter.",[["What matters is who you're with.",2,"…Mm."],["Mountains are better.",0,"…No sea."],["The South has both.",1,"…There are."]]]]},
  {id:"cbd_vs_mali",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="mali"&&x.b===c)||(x.a===c&&x.b==="mali"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Fought Mali. Mali cried from round one, but never stopped fighting.",[["Mali's got much better.",2,"…Good. Chaiya elbows, like my dad's."],["She cried while fighting?",1,"…Cried and fought, fought and cried."],["Who won?",0,"…Doesn't matter."]]],
   ["After the fight, Mali tied Chaba's shoelaces, saying she was paying her back for when they were kids.",[["That's touching.",2,"…Mm. I cried. A little."],["Mali remembers everything.",1,"…Everything."],["Is it tight enough?",1,"…Tight. Won't come undone."]]],
   ["…Two Chaiya fighters in one camp.",[["Your dad must be proud.",2,"…Dad said three words: 'good, good, good'."],["Spar together more often.",1,"…Once a year. Enough."],["Good",0,"…Mm."]]]]},
  {id:"cbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["New room. Fixed it.",[["The room's brand new.",1,"…The drawer stuck. Not anymore."],["Welcome.",2,"...Mm. Thanks."],["What did you fix?",1,"…Three things. Not telling."]]],
   ["Mali knocks on my door every morning to wake me for a run. I'm already up.",[["Mali's happy you're here.",2,"…Mm. Me too."],["You run together every morning?",1,"…Mali's slow. I wait."],["Doesn't it annoy you?",0,"…No."]]],
   ["…No sea here. But there are people's voices.",[["Is that a fair trade?",1,"…Yes. Some nights."],["Tell me when you miss the sea.",2,"…You'll take me to the sea? …Okay."],["Used to it yet?",1,"…Used to it."]]]]}],
 hearts:{
  30:G=>[{...N("One in the morning, the sound of a screwdriver from the manager's office. Chaba is squatting beside the chair that's wobbled for two months."),bg:"camp_night"},
   S("flustered","…I didn't sneak in. The door wasn't locked."),S("sad","Every time you sit, the chair wobbles and you shift. I can hear it… I don't like the sound of things about to break."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Why do you have to fix everything before it breaks?\"",3,[S("sad",rgHSeen(G,c,55)?"…You know already. About the sail rope that night.":"…That night, my brother's boat. The old sail rope. I saw it that evening. Didn't tell anyone."),S("sad","…Since then, if I see something about to break, I have to fix it."),N("Chaba tightens the last screw until her hand trembles.")]),
    C("Sit down beside her and hold the torch",3,[N("Chaba works in silence for ten more minutes. The torch beam never wavers."),S("happy","…Steady hands. Good.")])]},
   S("happy","…The chair doesn't wobble now. You can sit.")],
  85:G=>[{...N("Chaba puts an old hardback notebook on the table. The cover says 'Things I've fixed'. Inside is a long list going back to age thirteen."),bg:"dorm_room"},
   N("'Mum's fence · door hinge · Dad's sail · my brother's wheelchair (left wheel) · ...' The latest page has one line unlike the rest."),
   N("'The manager — doesn't need fixing'"),
   S("flustered","…The first one in this book I don't need to fix."),S("sad","Everything in this book, I was scared would break… you, I'm not scared of."),
   {n:"nar",t:"What do you say?",choice:[
    C("Write the next line for her: 'Chaba — doesn't need fixing either'",4,[N("Chaba stares at the line for a long time, then slowly closes the notebook."),S("flustered","…I'm not broken, Chaba?"),S("happy","…Mm. Not broken.")]),
    C("\"If I ever wobble, just tell me\"",4,[S("happy","…Tell you, then fix it together."),S("flustered","Not fixing alone anymore.")])]}]},
 ms:[
  {bg:"camp_day",steps:G=>[N("An afternoon off for the whole camp. Chaba is fixing the same fence for the third time. It doesn't wobble at all."),M("sad","Chaba fixes this fence once a week. I asked and she won't answer."),
   N("You go and stand beside Chaba. She stops."),S("sad","…If I don't fix it, it'll break."),
   {n:"nar",t:"What do you do?",choice:[
    C("Put your hand on the fence and shake it hard to show her",4,[N("The fence doesn't budge at all. Chaba looks at the fence, at your hand, then at the screwdriver in her own."),S("sad","…Not broken."),S("flustered","It isn't broken and I'm still scared… so scared I fix good things.")]),
    C("\"How about trying a day of not fixing anything?\"",4,[S("sad","…No fixing, then what do I do?"),N("You take her to sit under the mango tree. The screwdriver lies in her lap; she grips it all afternoon."),N("At five in the evening, Chaba puts the screwdriver on the ground herself, without anyone telling her to.")])]},
   S("happy",rgdYL(G,c,"…This fence. I won't fix it again until it really breaks. Promise.","…This fence. I won't fix it again. I'll try."))]},
  {bg:"backstage",steps:G=>[N("After the hardest five-round fight of the year, Chaba sits in the locker room, hand wraps still on, head against the wall."),
   N("Officials, the MC, reporters — everyone asks the same thing: 'Tired?' Chaba answers 'no' every time."),
   N("When everyone's gone and only you remain, Chaba still says nothing."),
   {n:"nar",t:"What do you do?",choice:[
    C("Don't ask. Just sit down and undo her hand wraps",4,[N("You unwind her left hand wrap slowly, round after round. Chaba looks at her own swollen red hand."),S("sad","…Tired."),N("One word, the quietest you've ever heard."),S("sad","Over ten years I never said it… Mum didn't, so I didn't.")]),
    C("\"Today nobody needs an answer anymore\"",4,[S("sad","…Then, tired."),S("sad","Tired since I was thirteen… never told anyone.")])]},
   N("Chaba falls asleep on your shoulder in the locker room, her right hand wrap still half on."),
   S("flustered","(waking) …I fell asleep? Don't tell anyone.")]},
  {bg:"camp",steps:G=>[N("One morning the stray cat isn't waiting outside Chaba's room. Chaba searches the whole camp three times."),
   N("She finds it breathing faintly under a water tank behind the kitchen, its back leg swollen."),S("sad","…I don't know how to fix this."),
   N("The vet clinic in town. The vet says the leg needs surgery and someone has to look after her for at least two months."),
   {n:"npc",who:"Vet",t:"If there's no owner, we can pass her on to a foundation."},
   S("sad","…I've never looked after anything. I don't know if I can. If she dies…"),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Keeping a pet isn't fixing. It's just living together\"",4,[S("sad","…Just living together."),N("Chaba signs in the 'owner' box in small, neat handwriting."),S("flustered","Her name… 'Som'. Fix."),S("happy","I don't fix her. She fixes me.")]),
    C("\"The camp will help look after her — everyone\"",4,[M("happy","Mali will give it the medicine herself! Phi Kati will play with it!"),S("happy","…Then, I'll keep her."),S("flustered","Her name's 'Som'… don't ask.")])]},
   S("happy","…Two months, Som walks now. Just a little limp. Like my brother.")]},
  {bg:"phuket_beach",steps:G=>[N("Phuket. Chaba's brother stands on two crutches outside his boat-repair shop, grinning just like in the photos she's described."),
   BR("Chaba! Next month I'm walking to watch you fight in Chiang Mai. On my own, from the door to my seat — thirty steps. I counted."),
   S("sad","…No. No need. Come in the wheelchair. I'll push."),BR("No! I've been practising for three months."),
   S("sad","If you fall in front of the crowd… I won't be able to fight."),
   {n:"nar",t:"The siblings turn to look at you.",choice:[
    C("\"Let him walk. If he falls, he gets up himself, and Chaba keeps fighting\"",4,[BR("See! The manager gets it."),S("sad","…Hardest thing. Not helping."),BR("You've been worrying about me for over ten years. Let me worry about myself for once.")]),
    C("\"The camp will build a walkway with a handrail all thirty steps\"",4,[BR("…A rail's fine. But I won't hold it unless I fall."),S("happy","…I'll fix the rail myself. This rail I can fix.")])]},
   N("The next month, fight night in Chiang Mai. Her brother walks thirty steps from the door to his seat, wobbles once at step twenty-two, and stays on his feet. The whole stadium applauds."),
   S("happy","…I saw from the corner. I didn't cry… I did.")]},
  {bg:"mali_home",steps:G=>[N("Chaiya. The old house next to Mali's belongs to someone else now, but the hibiscus out front is still there, covered in red flowers."),
   M("happy","This is the tree! Chaba picked a flower for me every day, and then one day she was gone…"),
   N("Chaba takes eleven old envelopes from her bag and hands them all to Mali, then pulls out a twelfth, still unsealed."),
   S("sad","…Letter twelve isn't to Mali. It's to me at thirteen, the night we moved."),
   {n:"nar",t:"Chaba hands you the envelope to read aloud.",choice:[
    C("Read it aloud slowly",4,[N("'Chaba, it wasn't your fault you didn't say goodbye to Mali. You were thirteen, your brother had just capsized. It wasn't your fault you didn't mention the sail rope. You saw an old rope, not a storm.'"),M("sad","…Chaba."),S("sad","…Not my fault."),N("Mali hugs Chaba under the hibiscus tree. They both cry; nobody tells them to stop.")]),
    C("\"Mali should read it\"",4,[M("sad","(reading, voice shaking) 'Chaba, it wasn't your fault…'"),N("Mali can't finish the sentence. She hugs the girl from next door tight."),S("sad","…Not my fault. It wasn't my fault.")])]},
   S("happy","…Hibiscus. One for Mali. One for you.")]},
  {bg:"andaman",steps:G=>[N("The Andaman Sea under a full moon. Chaba stands at the water's edge, the sea touching only her ankles. She's been standing like this for ten minutes."),
   S("sad","…I can sail, oil gloves, fix anything… but I can't go into the sea. Not since that night."),
   S("flustered","Tonight… I'll try. If you're standing here."),
   {n:"nar",t:"What do you do?",choice:[
    C("Wade in to your waist first, then hold out your hand",4,[N("Chaba holds your hand and wades in step by step — knee, waist, chest. She squeezes so hard it hurts."),N("Then she lets go and leans back, floating, eyes on the moon."),S("sad","…I can float. I still remember."),S("happy","The sea. It isn't that night anymore.")]),
    C("\"No rush. Let's just stand here together first\"",4,[N("You stand in the shallows while a hundred waves come and go. On the hundred and first, Chaba steps in on her own."),N("She swims out ten metres, then turns back and waves."),S("happy","…Still a better swimmer than Mali.")])]},
   S("flustered","Don't tell anyone… you can tell my brother. He'll cry.")]},
  {bg:"ring",steps:G=>[N("The night before a big fight, Chaba's brother calls. She puts him on speaker so you can hear."),
   BR("Chaba, I only ask one thing. Tomorrow's fight, don't fight for me. You've been fighting for me for over ten years. I can walk now. I can fix boats now."),
   BR("Fight for yourself for once. Fight because you love it, not because my legs are bad."),
   S("sad","…I don't know how to fight for myself."),
   {n:"nar",t:"Chaba turns to you.",choice:[
    C("\"Tomorrow I'll be in your corner. Fight the first round to find out what you like about boxing\"",5,[S("sad","…What I like?"),S("flustered","I like it when the elbow lands on the beat, like a wave hitting the shore… I like that moment.")]),
    C("\"Ask yourself why you still fight, if you don't have to fight for anyone else\"",5,[S("sad","…Because the ring is the only place I don't have to fix anything. I just fight."),S("happy","…Fighting because I like it.")])]},
   N("Fight night. Her brother stands in the corner beside you, crutches against the ropes. Chaba fights five full rounds; every elbow lands on rhythm like waves reaching the shore."),
   N("At the final bell, Chaba doesn't look to her brother first. She raises her hand, looks at the sky through the stadium roof, and smiles."),
   S("happy","…This time, I fought for me."),
   S("flustered",rgdYL(G,c,"…And a little bit for the one I don't need to fix.","…Thanks for being in my corner.")),N("(All seven chapters of Chaba's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Mali has dragged Chaba into the tug-of-war. She stands at the back of the line looking like she's about to fight a title bout."),
   S("flustered","…Never played."),
   {n:"nar",t:"The tug-of-war final.",choice:[
    C("Stand behind Chaba and pull together",4,[N("Chaba hauls in rhythm like pulling a net — a 'hup' every two seconds. The whole line pulls to her beat and pink wins easily."),S("happy","…Like hauling nets with Dad. Fun.")]),
    C("Cheer from the sidelines as loud as you can",3,[N("Chaba glances at you once when the rope is tightest, then pulls until the other team falls over in a heap."),M("happy","Chaba won because you cheered, manager~!"),S("flustered","…No… yes.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong night. Chaba builds a krathong from coconut husk like they do in Chaiya — sturdy enough to float to the Gulf of Thailand."),
   S("happy","…As a kid I thought krathong lights were shooting stars. I still do."),
   {n:"nar",t:"What will you wish for?",choice:[
    C("\"I wish Chaba never has to fix anything again\"",4,[S("flustered","…Strange wish."),S("happy","…But good. I wish the same.")]),
    C("Float the krathong together and count the drifting lights like shooting stars",4,[N("You count a hundred and thirty-seven lights. Chaba doesn't miscount a single one."),S("happy","…A hundred and thirty-seven. That's a hundred and thirty-seven wishes.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Chaba takes you up onto the camp roof — where she climbed to tie ropes during the storm."),
   S("happy","…From here you can see the whole city's fireworks. Nobody knows."),
   {n:"nar",t:"Three… two… one…",choice:[
    C("\"Happy New Year, Chaba\"",4,[S("flustered","…Happy New Year."),S("happy","This year… thirty-one words a day.")]),
    C("Hand her a blanket and lean on each other",4,[N("Chaba leans on your shoulder from the first firework to the last without a word."),S("happy","…New Year. No need to talk.")])]}]],
  ["songkran","songkran",G=>[N("Songkran. Chaba flies you to Phuket. Her father, mother and brother wait at the boat-repair shop with three water bowls lined up."),
   S("happy","…We pour for Mum and Dad, then my brother. He asks us to pour over his head too — says it's cool."),
   {n:"npc",who:"Chaba's father",t:"…Steady hands. Good."},BR("That's all the praise Dad gives in a whole year. You've had it twice."),
   {n:"nar",t:"What do you do?",choice:[
    C("Pour water over Chaba's father's hands, steady with both hands",4,[{n:"npc",who:"Chaba's father",t:"…Good. Good."},S("happy","…Two words. Dad praised you twice.")]),
    C("Play Songkran with her brother outside the shop",4,[N("Her brother fires water from his chair outside the shop with perfect aim. Chaba fires back. Their mother laughs so hard she has to sit."),BR("My sister's laughing! Do you see, manager?"),S("flustered","…I wasn't laughing.")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("Three months. Chaba slips an envelope under your door. No letter inside — just one small screw."),
   S("flustered","(the next morning) …The chair screw. The one from that night. Keep it."),S("happy","…Three months. Not loose.")]],
  [26,"food",G=>[N("Half a year. Chaba lays out a full table of khao yam — budu from her mother's jar, nine kinds of greens she went out to buy at five a.m."),
   S("happy","…Mum's khao yam. She made it for Dad on their half-year anniversary, she says."),
   {n:"nar",t:"How does the khao yam taste?",choice:[C("\"So roi\"",4,[S("flustered","…Your Southern's getting clear. Mum will like that.")]),C("Clean the plate and ask for the recipe",3,[S("happy","…Mum's recipe. I don't tell anyone… I'm telling you.")])]}]],
  [52,"andaman",G=>[N("One year. Chaba rents a small sailboat in Phang Nga Bay. Perfect wind, calm sea."),
   N("In the middle of the bay she drops the sail, lets the boat drift, then dives in and swims a lap around it."),
   S("happy","…One year. The sea isn't scary anymore."),S("flustered","Coming in? …I'll hold on to you."),
   {n:"nar",t:"What do you do?",choice:[C("Jump in and swim with her",4,[N("You both float on your backs beside the boat, looking at the sky. Chaba holds your hand the whole time."),S("happy","…Good.")]),C("Stay on the boat and hold the sail line steady",4,[S("happy","…Steady hands, steady sail. I can swim far."),N("Chaba swims three laps around the boat, turning each time to check you're still there.")])]}]]],
 cards:{
  rgd_cb_n:{r:"N",t:"The Fence That Doesn't Wobble",hint:"Read Chaba's first chapter",bg:"camp_day",need:G=>!!G.seen.rgd_chaba_ms_0,steps:[N("The fence behind the camp has a small note taped to it in Chaba's writing: 'Don't fix. Not until it really breaks.'"),S("flustered","…Mali already took a photo and sent it to the whole camp.")]},
  rgd_cb_r1:{r:"R",t:"Tired",hint:"Chaba says \"tired\" for the first time",bg:"backstage",need:G=>!!G.seen.rgd_chaba_ms_1,steps:[N("The locker room after the fight. Chaba asleep against your shoulder, her right hand wrap only half undone."),S("flustered","…No photos.")]},
  rgd_cb_r2:{r:"R",t:"A Cat Named Som",hint:"Chaba adopts the stray cat",bg:"camp",need:G=>!!G.seen.rgd_chaba_ms_2,steps:[N("A calico cat with a slight limp in her back leg sleeps on Chaba's lap on the dorm balcony. She hasn't moved for an hour."),S("happy","…Som's asleep. Don't wake her.")]},
  rgd_cb_sr:{rev:1,r:"SR",t:"Thirty Steps",hint:"Chaba's brother walks to watch her fight",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_3,steps:[N("The walkway from the stadium door to the front row. Chaba's brother walks on crutches; at step thirty he turns and gives his sister in the ring a thumbs-up."),BR("Thirty steps! I counted them myself!"),S("happy","…I counted too."),BR("You're in the ring! Your opponent's standing right in front of you!"),
   N("Her opponent nods. She was counting too."),N("The first bell rings a minute late. Nobody in the stadium says a word to the referee."),N("After the fight the two of them walk back the same way. Chaba goes at half her usual speed."),BR("You won, didn't you? Why so slow?"),S("flustered","…I'm counting.")]},
  rgd_cb_ssr:{rev:1,r:"SSR",t:"Chaba Fights for Chaba",hint:"Chaba's last chapter",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_6,steps:[N("Before the last round Kru Daeng asks Chaba what he asks at every fight: who is this one for?"),N("For her brother, for her father, for the boat: she has given all those answers already. Tonight she thinks until the bottle is empty."),S("flustered","…I'll think in the ring."),{n:"coach",t:"Fine! But don't think too long, she's hitting you out there!"},
   N("The final bell. Chaba raises her hand and looks up at the stadium roof, smiling wider than anyone has ever seen. Her brother leans on his crutches against the red corner ropes."),S("happy","…This time, I fought for me."),BR("See! My sister can smile!"),
   Q(["“And what did you say to yourself?”",S("happy","…I said, thank you. …And, hungry.")],["Give her a thumbs-up",N("Chaba gives a thumbs-up back, but with the glove on it looks like a fist. The whole front row ducks."),S("flustered","…No. That was praise.")]),
   N("That night, in Kru Daeng's notebook, the “Fighting for” column has a new answer next to Chaba's name. It is underlined twice.")]}}});}
