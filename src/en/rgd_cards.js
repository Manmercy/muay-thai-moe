/* v1.91.263 (Man): each regional champion gets as many cards as Pailin and Baiyok (17). Eleven more for each, all from
   ordinary days at our camp once she trains with us. They are rg cards, so they stay hidden until the regional chapter is open. */
{const N=rgdN,bd=(G,c)=>(rgdF(G,c)&&rgdF(G,c).bond)||0,inB=(c,n)=>G=>rgdIn(G,c)&&bd(G,c)>=n,sn=k=>G=>!!G.seen[k],
 G5=(n,f,t)=>({n,f,l:"casual",t}),CO=t=>({n:"coach",t});
const add2=(c,D)=>{for(const k in D)CARDS[k]=Object.assign({c,rg:1},D[k]);};

/* ---------- ใบบัว ---------- */
{const c="baibua",B=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_bb_n1:{r:"N",t:"Shoes in a Row",hint:"Baibua has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("On Baibua's first morning, every pair of shoes outside the training room is lined up straight, toes pointing out the door."),
  G5("fah","surprised","Who lined up Fah's shoes!? …Can't find them at all, it's too neat!"),
  B("flustered","Sor— I mean, I lined them up. At the spa Mom taught me guests' shoes face out so they're easy to put on."),
  B("happy","…But nobody's a guest here, are they. Tomorrow I'll let them be crooked.")]},
 rgd2_bb_n2:{r:"N",t:"Little Bottles of Plai Oil",hint:"Get a little closer to Baibua",bg:"camp",need:inB(c,25),steps:[
  N("After training, five little bottles of plai oil stand in a row by the heavy bag, each labelled in round handwriting."),
  B("happy","Mom sent them from the spa. Rub it in before bed and your muscles won't be tight in the morning."),
  G5("mali","happy","Mali's bottle has flowers on it~"),
  B("flustered","Yours doesn't have a picture. …I couldn't think what to draw, so I just drew a heart, I mean, no, a leaf. A leaf.")]},
 rgd2_bb_n3:{r:"N",t:"Five Bowls of Khao Soi",hint:"Get closer to Baibua",bg:"food",need:inB(c,40),steps:[
  N("Auntie Daeng's shop at noon. Baibua orders chicken khao soi with extra crispy noodles and chats with Auntie Daeng in kham mueang so fast the whole table can't keep up."),
  G5("kati","pout","What are you two talking about? All I understand is 'jao'."),
  B("happy","Auntie Daeng says Kati's eaten spicy food since she was little, and she said the manager…"),
  B("flustered","…Better not say. Auntie Daeng said not to.")]},
 rgd2_bb_r1:{r:"R",t:"Tha Sao Massage",hint:"Read Baibua's fifth chapter",bg:"camp_night",need:sn("rgd_baibua_ms_4"),steps:[
  N("Kru Daeng sits on a plastic chair, his operated leg stretched out on another. Baibua kneels beside him, slowly pressing her thumbs along the line."),
  CO("…Grandpa Chai used to press this exact line. Hurts the exact same way."),
  B("happy","Dad says the Tha Sao line and Grandpa Chai used to trade skills. Fighting moves for massage moves."),
  CO("Then you're paying back the old man's debt right here. …A bit more. Right there."),
  N("That night Kru Daeng walked down the stairs without holding the rail.")]},
 rgd2_bb_r2:{r:"R",t:"A Letter to Dad",hint:"Get very close to Baibua",bg:"camp_night",need:inB(c,55),steps:[
  N("Baibua writes a letter at the common-room table, writing and erasing until the paper is worn thin in spots."),
  B("sad","I wrote Dad that I'm fine, but the more I write, the more it reads like a training report."),
  B("flustered","…Can you tell me? What do people write in letters to their dads?"),
  N("In the end only one line at the bottom isn't erased: 'Lots of people to eat with at this camp. Don't worry, Dad.'")]},
 rgd2_bb_r3:{r:"R",t:"Half Soaked Each",hint:"Date Baibua",bg:"camp_rain",need:G=>rgdL(G,c),steps:[
  N("It rains as training ends and there's one umbrella left. Baibua tilts it toward the manager until her own shoulder is soaked."),
  B("flustered","It's fine. I'm used to it. At home I walk to the lotus pond in the rain every day."),
  N("The manager pushes the umbrella back to the middle, Baibua pushes it back, all the way to the door, until they're each exactly half wet."),
  B("happy","…Each half soaked. That's fair.")]},
 rgd2_bb_r4:{r:"R",t:"The Pink Headband",hint:"Baibua goes to sports day with the camp",bg:"sportsday",need:sn("rgd_baibua_fest_sports"),steps:[
  N("Community sports day. Baibua is the only one from camp on pink. Everyone else is blue."),
  B("sad","…I have to race against everyone?"),
  G5("fah","happy","If you don't want to lose, come be blue! Fah'll swap bands with you!"),
  B("happy","No thank you. I'll win in pink. …Sorry in advance."),
  N("Baibua wins the relay, then wais the whole blue team in apology.")]},
 rgd2_bb_sr1:{r:"SR",t:"A Lotus Pond at Camp",hint:"Read Baibua's third chapter",bg:"camp_day",need:sn("rgd_baibua_ms_2"),steps:[
  N("The old dragon jar behind the camp that only ever held rainwater now has two pink lotus flowers above the surface."),
  B("flustered","I brought a shoot from the pond at home and put it in last month. I didn't think it would bloom."),
  G5("kati","happy","Our camp has a lotus pond now! A bit small, but it's a pond!"),
  B("happy","Lotus grows anywhere, if the water's good. …The water here is good."),
  N("Next morning someone has stuck a little paper sign next to the jar: 'Tha Sao Lotus Pond, Sirichai Branch'.")]},
 rgd2_bb_sr2:{r:"SR",t:"Three Months, One Cloth",hint:"Date Baibua for three months",bg:"camp_night",need:sn("rgd_baibua_ann_13"),steps:[
  N("A small tin-jok cloth lies across her lap, the lotus pattern not yet finished. Baibua counts the stitches one by one with a fingertip."),
  B("happy","Grandma says good cloth has to be woven slowly. Too fast and it doesn't remember who wove it."),
  B("flustered","Three months, half a cloth. …I'm weaving slowly on purpose, so I have a reason to sit next to you every night.")]},
 rgd2_bb_sr3:{r:"SR",t:"I'm Asking",hint:"Become Baibua's closest friend",bg:"night_north",need:inB(c,80),steps:[
  N("The night before the first Saturday of the month, when Baibua goes back to teach the kids at her father's camp, she stops in front of the manager, gripping the hem of her shirt."),
  B("flustered","I… want to ask… not to apologise, I mean. I want to ask for something."),
  B("sad","All my life I waited for others to offer first. I've never asked anyone for anything straight out."),
  B("happy","…Will you come with me to Dad's camp tomorrow? That's all. I asked. I actually asked."),
  N("Next morning Baibua smiles the whole way to Bua Tha Sao camp, like someone who just won a fight.")]},
 /* v1.91.312 (Man): one more SR each — friends and family, not just the manager */
 rgd2_bb_sr4:{r:"SR",t:"The Lantern We Share",hint:"Very close with Baibua",bg:"night_north",need:inB(c,70),steps:[
  N("Yi Peng night. The temple grounds are full of lanterns, and Baibua has brought all the girls from camp to release one together."),
  B("happy","Everyone hold a corner. On three, we let go together. No rush."),
  G5("kati","happy","What should I wish for? Can I wish to win every fight?"),
  B("flustered","I wish that next year… I can still release lanterns with all of you, just like this."),
  N("The lanterns rise slowly over Doi Suthep. Nobody says a word until they vanish among the stars.")]},
 rgd2_bb_sr5:{r:"SR",t:"Gently, I Promise",hint:"Get very close to Baibua",bg:"camp_night",need:inB(c,60),steps:[
  N("After a hundred kicks, Tabtim's calves are rock-hard. Baibua brings a cup of herbal balm from her mother's spa and sits down beside her."),
  B("happy","Sorry in advance. I'll press gently."),
  G5("tabtim","flustered","Really gentle, okay... OW! Is this gentle up north?!"),
  B("happy","This spot is the tightest. Just a little longer."),
  N("Tabtim slaps the mat, laughing through tears. Baibua keeps her polite smile, and her thumbs don't give a millimetre."),
  G5("tabtim","happy","...Can you come again tomorrow? My leg feels like it isn't even mine.")]},
 rgd2_bb_ssr:{rev:1,r:"SSR",t:"The Elbow That Doesn't Apologise",hint:"Date Baibua for a year",bg:"ring",need:sn("rgd_baibua_ann_52"),steps:[
  N("The anniversary fight, round three. Baibua's counter elbow lands on the chin right on time. Her opponent staggers into the ropes."),
  N("The whole camp holds its breath at ringside, waiting to see if she'll raise her hand to apologise like always."),
  N("Baibua doesn't raise her hand. She steps back into her guard, waits for her opponent to come back, and nods once."),
  B("happy","…I'll apologise once, after the fight. During the fight I'll go all out, the way she goes all out at me."),
  B("flustered","Last year I couldn't. …This year I can, because someone sits by the ring who never once made me apologise."),
  N("When the fight is over Baibua spends two whole minutes apologising to her opponent. The woman walks into the changing room, and Baibua follows her in, still apologising."),{choice:[{t:"“Is that everyone?”",then:[B("flustered","There's still the referee, and the corner post, jao. I leaned on it a bit hard.")]},{t:"Hand her some water",then:[B("happy","Thank you, jao. …I don't have to wait till after the fight for that one.")]}]},N("That night her opponent sent a message: “Beautiful elbow. Thank you for not holding back.” Baibua hugged her phone all night.")]}});}

/* ---------- ทับทิม ---------- */
{const c="tabtim",T=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_tt_n1:{r:"N",t:"A Table Too Long",hint:"Tabtim has just moved into camp",bg:"kitchen",need:inB(c,10),steps:[
  N("At Tabtim's first dinner, she drags two tables together and moves everyone to sit on the same side."),
  G5("rin","surprised","…Why do we have to sit in a row?"),
  T("happy","So we can all see each other! With two sides, the head of the table can't talk to the end!"),
  N("In the end everyone ate the whole meal turned sideways, but nobody moved back to their old seat.")]},
 rgd2_tt_n2:{r:"N",t:"The Third Mortar",hint:"Get a little closer to Tabtim",bg:"somtam_stall",need:inB(c,25),steps:[
  N("Tabtim pounds three mortars of som tam in a row: the first mild, the second medium, the third so red you can't see the papaya."),
  T("happy","First mortar for Kati, second for Mali, third for me and Ploy!"),
  G5("ploy","happy","I didn't ask for it this spicy."),
  T("happy","A Korat girl who can't eat spicy isn't a Korat girl, Ploy!"),
  N("Ten minutes later both of them sit silent and sweating. Neither will put her spoon down first.")]},
 rgd2_tt_n3:{r:"N",t:"The Youngest's Tuition",hint:"Get closer to Tabtim",bg:"camp_night",need:inB(c,40),steps:[
  N("Tabtim sits on her bed counting prize money into big and small piles, each labelled with a sibling's name."),
  T("happy","The big pile's my youngest brother's tuition. He got into law school. Smarter than all of us."),
  T("flustered","…The smallest pile is mine. Enough for one glove of a new pair."),
  T("happy","No problem, I mostly fight with my feet anyway, ha ha.")]},
 rgd2_tt_r1:{r:"R",t:"Mom's Silk",hint:"Read Tabtim's fifth chapter",bg:"home_tabtim",need:sn("rgd_tabtim_ms_4"),steps:[
  N("A parcel from Phimai arrives: six lengths of brick-orange mudmee silk, neatly folded, each with a name tag for someone in camp."),
  T("flustered","Mom wove one for everyone. I tell her about the camp every night, so she remembers all the names."),
  G5("mali","happy","Mali's has flowers~ How did Tabtim's mom know?"),
  T("happy","I said Mali likes flowers, so Mom wove flowers. …I said Kati likes khanom krok, Mom didn't know how to weave that, so she wove circles.")]},
 rgd2_tt_r2:{r:"R",t:"Ten Minutes of Quiet",hint:"Get very close to Tabtim",bg:"rooftop",need:inB(c,55),steps:[
  N("On the camp roof at sunset, Tabtim sits hugging her knees. She hasn't said anything for five minutes."),
  N("The manager sits beside her, also saying nothing. The only sound is a motorbike far away."),
  T("happy","…Ten minutes! I stayed quiet for ten minutes. New record!"),
  T("flustered","Before, every time it went quiet I'd think of when Dad wouldn't talk to me. But today I didn't. …Today it's just quiet.")]},
 rgd2_tt_r3:{r:"R",t:"Orange Cat and Orange Cat",hint:"Date Tabtim",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("A fat orange cat from the shop next door comes to sleep on Tabtim's lap every afternoon, like they made a date."),
  T("happy","It knows I'm called Orange Cat too! We're the same kind!"),
  G5("fah","pout","It's never come to sleep on Fah… Fah's not jealous!"),
  T("flustered","…Manager, can you call me Orange Cat again? When nobody else is around. Softly.")]},
 rgd2_tt_r4:{r:"R",t:"Cheering Both Colours",hint:"Tabtim goes to sports day with the camp",bg:"sportsday",need:sn("rgd_tabtim_fest_sports"),steps:[
  N("Community sports day. Tabtim can't compete because she twisted her ankle yesterday, so she cheers from the edge of the field."),
  N("The blue side shouts Kati's name, the pink side shouts Mali's. Tabtim shouts both, back and forth, until she's hoarse."),
  T("happy","No need to pick a colour! Cheer for everyone in our camp!"),
  CO("Only one person here ever cheered this loud: Grandpa Chai, when Kati won her first fight.")]},
 rgd2_tt_sr1:{r:"SR",t:"Dad's Phin",hint:"Read Tabtim's sixth chapter",bg:"home_tabtim",need:sn("rgd_tabtim_ms_5"),steps:[
  N("An old three-string phin leans against Tabtim's wall. One string is new, shinier silver than the other two."),
  T("happy","Dad sent it. No letter, no call. Just the phin."),
  T("flustered","Dad changed that new string himself. He's never changed strings for anyone but himself."),
  N("That night a halting phin played in Tabtim's room until midnight. Nobody in camp complained.")]},
 rgd2_tt_sr2:{r:"SR",t:"Three Months of Dinners",hint:"Date Tabtim for three months",bg:"kitchen",need:sn("rgd_tabtim_ann_13"),steps:[
  N("Tabtim opens a little notebook on the dinner table. Every page has a date and one small tick."),
  T("happy","Three months, ninety dinners, zero eaten alone!"),
  T("flustered","…One night the manager was stuck in a meeting but video-called in to eat with me. I'm counting it. Counting it as eating together.")]},
 rgd2_tt_sr3:{r:"SR",t:"My Own Heavy Hands",hint:"Become Tabtim's closest friend",bg:"gymdusk",need:inB(c,80),steps:[
  N("Tabtim stands at the heavy bag. No kicks, no teeps, just heavy straight punches one by one, Korat heavy-hands style like her family's."),
  T("sad","Since I was twelve I never punched like this again. Scared people would say I gave in to Dad."),
  T("happy","But today I want to punch because I want to, not because anyone told me to."),
  N("The bag swings until the chain clanks. Tabtim laughs out loud with tears running down."),
  T("happy","Kicks are mine, punches are mine. …I'm taking both, P'.")]},
 rgd2_tt_sr4:{r:"SR",t:"A Rocket Named Orange Cat",hint:"Very close with Tabtim, once Nil accepts her",bg:"fair_fest",need:G=>inB(c,70)(G)&&(sn("rgd_tabtim_ms_1")(G)||!!(G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin)),steps:[
  N("Rocket festival. Phet and Nil drive their pickup all the way to the camp to fetch Tabtim — this year the family rocket has their little sister's name on it."),
  {n:"npc",who:"Brother Petch",t:"This one's called 'Orange Cat'. If it doesn't go high, blame Nil."},
  {n:"npc",who:"Brother Nil",img:"nil_smirk",t:"I just mixed the powder. The one who names it owns it."},
  T("happy","Up! Up it goes! Orange Cat is higher than the house next door!"),
  N("The rocket punches up through the smoke until they lose sight of it. Three siblings hug in the middle of the field, and nobody cares which village won.")]},
 rgd2_tt_sr5:{r:"SR",t:"The Orange Cat from the Ring Toss",hint:"Get very close to Tabtim",bg:"fair",need:inB(c,55),steps:[
  N("Friday night at the temple fair, Tabtim has spent ten rounds of rings and won a single keychain."),
  T("flustered","Last round, okay? If I miss, I'm going to sit in the car and sulk."),
  N("The last ring drops over the neck of the biggest bottle. The stall owner hauls down an orange cat plush as big as a person."),
  T("happy","Got it! The orange cat got an orange cat! Awesome!"),
  T("happy","One ring left. Manager, you throw it. We paid, so we use them all.")]},
 rgd2_tt_ssr:{rev:1,r:"SSR",t:"The Long Table at Phimai",hint:"Date Tabtim for a year",bg:"camp_phimai",need:sn("rgd_tabtim_ann_52"),steps:[
  N("On the anniversary, a long table stands in the middle of the Mat Nak Phimai yard, six tables joined end to end."),
  N("Every seat is full: Phet, Mom, the little ones, everyone from Sirichai, and at the head of the table, Tabtim's father scooping sticky rice onto each plate."),
  T("sad","…Dad put rice on my plate himself. First time since that year, phi."),
  T("happy","We don't have to say anything. Sitting at the same table is enough."),
  {inject:G=>G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin?[N("Nil's seat is empty while the rice goes round, but before dessert he walks in and sits down without a word."),T("happy","I saved the biggest piece of grilled chicken for him since the start of dinner.")]:[N("The only empty seat is Nil's. Tabtim sets a plate there anyway, with the biggest piece of grilled chicken.")]},
  N("Before the table is cleared her father says one word: “Tasty.” The whole table goes quiet and looks at one another."),{choice:[{t:"“Who was that for?”",then:[T("happy","Me! I pounded the som tam! …Phet, don't you argue!")]},{t:"Hold out your plate for more sticky rice",then:[N("Her father rolls you a ball of rice bigger than anyone else's. Tabtim's eyes go wide."),T("flustered","…That's bigger than mine! You've passed!")]}]},N("That night Tabtim sat counting the washed plates. Thirty-one. She said it was the most beautiful number she had ever counted.")]} /* v1.91.389: Nil comes to the table once the Isan epic is over */});}

/* ---------- ชบา ---------- */
{const c="chaba",S=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_cb_n1:{r:"N",t:"The Hinge That Doesn't Creak",hint:"Chaba has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("The camp bathroom door that has creaked for ten years opens silently this morning."),
  G5("kati","surprised","The door's quiet! …I thought it was a ghost."),
  S("happy","…Chaba. Oiled it."),
  CO("Grandpa Chai meant to fix that door since before Kati came. He let it creak until it became the sound of the camp."),
  S("flustered","…Make it creak again. No?")]},
 rgd2_cb_n2:{r:"N",t:"Fish From Home",hint:"Get a little closer to Chaba",bg:"kitchen",need:inB(c,25),steps:[
  N("A foam box from Phuket arrives before dawn, packed with Spanish mackerel and prawns on ice."),
  S("happy","From the family restaurants. …Every month."),
  G5("mali","happy","Chaba! Can you make spanish mackerel gaeng som like when we were little~"),
  S("happy","…Can. Tastier than when we were kids."),
  N("That meal Kru Daeng had three helpings of gaeng som, then sat silent because it was too spicy to speak.")]},
 rgd2_cb_n3:{r:"N",t:"The Wobbly Chair",hint:"Get closer to Chaba",bg:"camp",need:inB(c,40),steps:[
  N("Chaba crouches in front of an old wooden chair with a wobbly leg, screwdriver frozen in her hand for three minutes."),
  S("sad","…This one, Grandpa Chai sat in. Yes?"),
  CO("Yep, wobbly since the old man was alive. He said rocking helped him sleep."),
  N("Chaba puts down the screwdriver, strokes the back of the chair once, and goes to fix something else."),
  S("happy","…Some things don't need fixing.")]},
 rgd2_cb_r1:{r:"R",t:"The Patched Sail",hint:"Read Chaba's fifth chapter",bg:"pier_south",need:sn("rgd_chaba_ms_4"),steps:[
  N("An old canvas sail lies spread on the camp yard with a long tear down it. Chaba patches it stitch by stitch with a sail needle."),
  S("happy","Brother's boat. …His first, when he was fifteen."),
  G5("rin","happy","Every stitch is exactly the same distance apart. Three millimetres exactly."),
  S("flustered","…Brother taught Chaba when she was eight. He said fixing a sail takes more patience than the wind.")]},
 rgd2_cb_r2:{r:"R",t:"Saying 'Tired' a Second Time",hint:"Get very close to Chaba",bg:"camp_night",need:inB(c,55),steps:[
  N("After a late training session, Chaba sits against the gym wall, unwrapping her hands slower than usual."),
  S("sad","…Tired."),
  N("The manager hands her a water bottle. Chaba takes it and just holds it without drinking."),
  S("happy","Second time saying it. …Easier than the first.")]},
 rgd2_cb_r3:{r:"R",t:"Whose Lap Does Som Sleep On",hint:"Date Chaba",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("Chaba's cat Som has picked a regular spot: the manager's lap, during the three o'clock accounts."),
  S("flustered","…Som. Come here."),
  N("Som won't move. Chaba sits down beside them, reaches over to stroke the cat's head, and doesn't get up again all afternoon."),
  S("flustered","…Chaba just came for the cat.")]},
 rgd2_cb_r4:{r:"R",t:"The Last Leg",hint:"Chaba goes to sports day with the camp",bg:"sportsday",need:sn("rgd_chaba_fest_sports"),steps:[
  N("The sports-day relay. Team blue is half a lap behind when the last baton reaches Chaba's hand."),
  N("Chaba isn't the fastest on the field, but she never loses her rhythm once. She passes them one by one and crosses the line first."),
  G5("mali","happy","Chaba's run like this since we were kids! When she chased Mali on the beach!"),
  S("flustered","…Back then, let Mali win.")]},
 rgd2_cb_sr1:{r:"SR",t:"Sailing on the Reservoir",hint:"Read Chaba's sixth chapter",bg:"river",need:sn("rgd_chaba_ms_5"),steps:[
  N("A reservoir near camp, a light breeze. Chaba teaches the manager to hold the sheet of a little sailboat borrowed from a club nearby."),
  S("happy","Pull gently… listen to the wind, don't fight it."),
  N("The boat tilts a little. Chaba reaches over to the hand holding the rope, sets the tension just right, and doesn't let go."),
  S("sad","The sea, Chaba's still scared of. …But here the water's still, and someone's sitting with her."),
  S("happy","…Can try.")]},
 rgd2_cb_sr2:{r:"SR",t:"Three Months, Three Words",hint:"Date Chaba for three months",bg:"camp_night",need:sn("rgd_chaba_ann_13"),steps:[
  N("Chaba hands over a folded note in neat, straight handwriting. There's just one line inside."),
  N("'Three months. Chaba talks more. Three more words a day.'"),
  S("flustered","…Counted. It's true."),
  S("happy","Next year… five words a day.")]},
 rgd2_cb_sr3:{r:"SR",t:"Wheelchair Up the Slope",hint:"Become Chaba's closest friend",bg:"camp_day",need:inB(c,80),steps:[
  N("Chaba's brother visits the camp for the first time. The way in is a dirt slope and three steps."),
  N("That morning there's a wooden ramp just wide enough for a wheelchair, painted white, with rails on both sides. Nobody saw who built it."),
  {n:"npc",who:"Chaba's brother",t:"You did this all night?"},
  S("happy","…Manager held the torch. Chaba hammered the nails."),
  S("flustered","Can't fix you, brother. …But can make a way for you.")]},
 rgd2_cb_sr4:{r:"SR",t:"In the Same Boat Again",hint:"Very close with Chaba, once she sails at sea again",bg:"pier_south",need:G=>inB(c,70)(G)&&(sn("rgd_chaba_ms_6")(G)||!!(G.region&&G.region.ep&&G.region.ep.south&&G.region.ep.south.fin)),steps:[
  N("The sailing club in Phuket has a two-seater rigged so someone in a wheelchair can steer. Chaba booked one."),
  {n:"npc",who:"Chaba's brother",t:"…You really want me on the helm? I haven't touched a boat in years."},
  S("happy","You take the helm, I'll trim the sail. Like when I was eight."),
  N("The little boat leaves the pier and runs slowly with the wind. Her brother laughs so loudly that people on shore turn to look."),
  S("flustered","…Hearing that laugh, I don't want to beat anyone today.")]},
 rgd2_cb_sr5:{r:"SR",t:"Not Chaba's Cat",hint:"Get very close to Chaba",bg:"camp_day",need:inB(c,55),steps:[
  N("A grey tabby kitten from who-knows-where has been curled up on Chaba's lap on the bench under the camp roof since three in the afternoon."),
  S("flustered","...Not Chaba's cat. It came and slept here by itself."),
  G5("mali","happy","Chaba's been sitting still like this for two hours. She won't get up to train at all."),
  S("flustered","If I get up it wakes up. ...Not that I care. Chaba's just lazy."),
  N("In the evening a little bowl of rice sits outside the camp, with a note beside it in big letters: 'Its. Not Chaba's.'")]},
 rgd2_cb_ssr:{rev:1,r:"SSR",t:"Chaba Talks a Long Time",hint:"Date Chaba for a year",bg:"andaman",need:sn("rgd_chaba_ann_52"),steps:[
  N("The beach at dusk. Chaba sits facing the sea, not turning her back on it like she used to."),
  S("happy","Last year Chaba barely talked, because she was scared talking would break things. Like her brother. Like the boat. Like everything."),
  S("happy","But at your camp, when Chaba says the wrong thing, nothing breaks. Mali laughs, Kru Daeng grumbles, everyone's still here."),
  S("flustered","…That's the longest Chaba's ever talked. Remember it. Next year she won't talk this long again."),
  N("Then Chaba leans her head on a shoulder and watches the waves in silence until it's dark."),
  N("Half an hour goes by. Chaba's lips move as if she has something more to say."),S("happy","…Hungry."),{choice:[{t:"“I thought you were done talking.”",then:[S("flustered","…One word. Doesn't count.")]},{t:"Get up and hold out your hand",then:[N("Chaba takes your hand, gets up, and walks off just like that, as if she's forgotten to let go.")]}]},N("The beach restaurant has one last plate of prawns. Chaba peels them for you one by one until the plate is empty. She doesn't say a word, but you understand every one of them.")]}});}

/* ---------- อลิเซีย ---------- */
{const c="alicia",A=(f,t)=>G5(c,f,t),MB=t=>({n:"npc",who:"Mabelle",t}),MN=t=>({n:"npc",who:"Minnie",t});
add2(c,{
 rgd2_al_n1:{r:"N",t:"The Ring Light",hint:"Alicia has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("Alicia drags in two bags. One is clothes. The other is a ring light, a tripod and a mic."),
  G5("fah","surprised","Did you come to train or to open a studio!?"),
  A("pout","Both, obviously. …The ring light is for wrapping my hands too. The training room here is so dark."),
  N("A week later the ring light was hanging over the heavy bag for good. Everyone in camp admits it's really bright.")]},
 rgd2_al_n2:{r:"N",t:"Mint Spills the Coffee",hint:"Get a little closer to Alicia",bg:"camp",need:inB(c,25),steps:[
  N("Mint brings next month's schedule to the camp and spills coffee over the whole sheet while bowing to Kru Daeng."),
  {n:"npc",who:"Mint",t:"I-I'm so sorry! I'll print it again!"},
  A("happy","Mint, it's fine. Any day with coffee on it, I'm free. That's the deal."),
  N("That month Alicia got three extra days off. Nobody asked why the coffee spilled right on the Saturdays.")]},
 rgd2_al_n3:{r:"N",t:"Live, No Makeup",hint:"Get closer to Alicia",bg:"camp_night",need:inB(c,40),steps:[
  N("A 10 p.m. live. Alicia turns on the camera bare-faced, hair tied up messily, wrapping her hands on the training-room floor."),
  A("happy","No singing tonight. I'm just going to wrap my hands. Thirty minutes."),
  N("Half as many viewers as a normal live, but longer comments than ever. More than ten people seriously asked how to wrap a wrist the Lopburi way."),
  A("flustered","…These people didn't come to see my face. They came to see my hands. I like them.")]},
 rgd2_al_r1:{r:"R",t:"The Lopburi Monkey Stole My Glove",hint:"Read Alicia's sixth chapter",bg:"lopburi_monkeys",need:sn("rgd_alicia_ms_5"),steps:[
  N("In front of Uncle Mat's gym, a big monkey grabs Alicia's pink glove and leaps onto the roof."),
  A("pout","That's limited edition! Get down here right now!"),
  {n:"npc",who:"Uncle Mat",t:"When you were little this happened every week. You cried every time."},
  A("happy","…I don't cry anymore, Uncle. Now I climb after them."),
  N("Ten minutes later Alicia has her glove back, a scraped knee, and her most-watched clip of the month.")]},
 rgd2_al_r2:{r:"R",t:"Four and a Half Verses",hint:"Get very close to Alicia",bg:"rooftop",need:inB(c,55),steps:[
  N("On the camp roof, Alicia hums the song she wrote, the same four verses she's never sung to the end."),
  A("flustered","I only wrote half of the fifth verse. Last night."),
  A("happy","It's about a small camp with a ring light hanging over the heavy bag. …Don't make that face. It isn't about anyone."),
  N("Then she sang that half verse softly, once. No camera recorded it.")]},
 rgd2_al_r3:{r:"R",t:"A Day With the Phone Off",hint:"Date Alicia",bg:"market",need:G=>rgdL(G,c),steps:[
  N("Her first day off in a month, Alicia hands her switched-off phone to the manager to hold."),
  A("happy","No filming today, no posting, no checking views. Deal?"),
  N("They spent the whole day at Warorot Market, ate sai ua, tried on three woven hats. Alicia couldn't reach for her phone, so she just kept pointing at things."),
  A("flustered","…I didn't take a single photo, but I remember everything. Strange, isn't it.")]},
 rgd2_al_r4:{r:"R",t:"Sportygal Cheers Sports Day",hint:"Alicia goes to sports day with the camp",bg:"sportsday",need:sn("rgd_alicia_fest_sports"),steps:[
  N("This year's community sports day has two uninvited guests: one with blue hair and a horn, the other with pink hair and taller than everyone on the field."),
  MB("Sportygal never leaves anyone behind! Go blue!"),
  MN("Alicia, can we help pull in the tug of war? Slam dunk!"),
  A("flustered","No! This is a community sports day, not the national team!"),
  N("In the end Minnie refereed the tug of war, Mabelle cheered for both colours, and Kru Daeng got Minnie's autograph on his tank top.")]},
 rgd2_al_sr1:{r:"SR",t:"The Light Stick in Mom's Bag",hint:"Read Alicia's fifth chapter",bg:"gym",need:sn("rgd_alicia_ms_4"),steps:[
  N("After the fight in Lopburi, in the fighters' room, a neatly dressed woman in her fifties waits by the door, a Sportygal light stick poking out of her handbag."),
  {n:"npc",who:"Alicia's mother",t:"It's my first time watching you. I didn't know what to bring, so I grabbed this. But I didn't dare switch it on the whole fight."},
  A("flustered","...Where were you sitting, Mom? I didn't see you at all."),
  {n:"npc",who:"Alicia's mother",t:"The very last row, next to Uncle Mat. He told me to sit still and not scream."},
  N("Mom sits down by the bench and unwinds the hand wraps one turn at a time, her hands steady like someone who taped her feet for dance practice for six years."),
  A("happy","...Next time turn it on, Mom. I want to see it.")]},
 rgd2_al_sr2:{r:"SR",t:"Three Months of 2 a.m. Clips",hint:"Date Alicia for three months",bg:"dorm_room",need:sn("rgd_alicia_ann_13"),steps:[
  N("A new folder on Alicia's laptop is called 'Not posting — ours'. It has ninety-something short clips."),
  A("flustered","Still 2 a.m. clips. But they aren't training clips anymore."),
  N("The first clip is the manager asleep on the accounts desk. The latest is two hands holding on a table at the khao soi shop."),
  A("happy","This one isn't for anyone else. Just for us.")]},
 rgd2_al_sr3:{r:"SR",t:"Saturday Class",hint:"Become Alicia's closest friend",bg:"camp_day",need:inB(c,80),steps:[
  N("Kati's Saturday kids' class has a blonde assistant today, in an old T-shirt and track pants, no makeup."),
  {n:"npc",who:"Kid in the class",t:"Is the blonde girl a real boxer? How come she's never on TV?"},
  A("happy","…Yes, really. Not very famous. Look, guard up like this, elbows in."),
  G5("kati","happy","The kids don't know Sportygal at all. They only remember Alicia as the one who kicks the pads loudest."),
  A("flustered","Best review ever. …Manager, can I come again next Saturday?")]},
 rgd2_al_sr4:{r:"SR",t:"Sportygal, All Three",hint:"Very close with Alicia",bg:"gala",need:inB(c,70),steps:[
  N("A charity mini-concert in Lopburi. The poster says: Sportygal, all three of them."),
  MN("We only rehearsed three days, so if we mess up the dance, blame Alicia. She's spent the whole year kicking bags."),
  MB("Your spin on the hook is way faster than it used to be."),
  A("happy","I spin like I'm slipping a kick. A whole year of practice."),
  N("On the last chorus the three of them stand in a row, Alicia in the middle. She raises a fist instead of blowing a kiss, and the other two raise theirs without being told."),
  A("flustered","…We never rehearsed that. Everyone just knew.")]},
 rgd2_al_sr5:{r:"SR",t:"A Cover With Her Guard Up",hint:"Get very close to Alicia",bg:"tvstudio",need:inB(c,55),steps:[
  N("A sportswear magazine cover shoot. The studio lights are blinding, and the photographer asks for the usual poses: sweet smile, head tilt, a look over the shoulder."),
  A("happy","Can I try one other pose? Just one."),
  N("Alicia wraps her own hands, raises her guard, elbows tight, eyes locked on the lens. The photographer lowers the camera, lifts it again, and fires off a burst."),
  {n:"npc",who:"Photographer",t:"…That's the cover. We're done shooting."},
  A("flustered","It's the first cover where I'm not smiling at all. And it's my favourite.")]},
 rgd2_al_ssr2:{r:"SSR",t:"Three Names in Lights",hint:"Finish Sportygal's light-sign story",bg:"sunflower_stage",need:G=>!!(G.region&&G.region.arc&&G.region.arc.alicia&&G.region.arc.alicia.i>=6),steps:[
  N("A concert in the sunflower field. First song: Alicia runs out to centre stage, winks at the front row, and raises a fist instead of blowing a kiss."),
  A("happy","I'm opening the first song myself. The last song isn't mine anymore."),
  N("Last song. Signs with Mabelle's name, Minnie's name and Alicia's name trade places across the whole field. Alicia sings to the end of the verse while wiping away tears."),
  MN("I got seventeen signs. I counted. Three were spelled wrong. I'm keeping every one."),
  MB("Mine got nineteen. ...Not that it's a contest. Just saying."),
  A("flustered","The seats weren't full. But the signs had all three names. Next year we sell it ourselves.")]},
 rgd2_al_ssr:{rev:1,r:"SSR",t:"A Stage Without a Script",hint:"Date Alicia for a year",bg:"gala",need:sn("rgd_alicia_ann_52"),steps:[
  N("Sportygal's big concert, last song. Alicia asks for the mic and signals the band to stop."),
  A("happy","This song isn't in the script. It's my song, but tonight it has five verses. I only finished the last one last night."),
  N("She sang about a small camp and a ring light, and ended the last verse by raising her fist instead of blowing a kiss like always."),
  MB("…This girl's crying on stage. First time ever."),
  A("flustered","I'm not crying. It's sweat. …Fine, a little. Because someone by the stage cried first."),
  {choice:[{t:"“Dust in my eye.”",then:[A("happy","In an air-conditioned hall? You're a terrible liar.")]},{t:"Hand her a hand wrap to dry her face",then:[N("Alicia dabs her face with the hand wrap, then breathes it in."),A("flustered","…It smells like the camp. Give me five more minutes.")]}]},N("The next day the most shared clip isn't any part of the song. It's Alicia raising her fist. Someone wrote underneath, “Elbow in, too. Proper form.”")]}});}
}
