/* v1.91.235 (Man): ใบบัว — the girl who apologises before every elbow learns to take her own space:
   her father's little camp, the tin-jok she embroiders slowly on purpose, the camera she hides from, her mother at the spa,
   Kati and the Tha Sao line they share, and the erased line in her first letter. Northern speech (เจ้า · บ่ · เน้อ · จะใด). */
{const c="baibua",B=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),K=(f,t)=>({n:"kati",f,l:"casual",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
rgdRegister(c,{
 chats:[
  {id:"bbd_sorry",x:[
   ["Today Kati said I said 'sorry' seventeen times during sparring.",[["You count them?",1,"Kati counted… and then teased me about it all evening."],["You don't need to apologise to your sparring partner.",2,"I know. But my mouth always speaks before my head thinks."],["That's polite of you.",0,"…So polite that Kati laughed."]]],
   ["At Dad's camp, if I did something wrong, Dad had to apologise to customers for me. So I always rushed to apologise before he had to.",[["You've been carrying things for your dad for a long time.",2,"…Yes. I only realised when you said it."],["Your dad probably didn't want you to think that way.",2,"Dad says so too, but it's stuck now."],["That's good manners.",0,"…Jao."]]],
   ["Tomorrow I'll count how many times I apologise. If it's under ten, you owe me khao soi.",[["Deal",2,"It's a promise! I'll bite my lip all day."],["And if it's more than ten?",1,"…Then I'll treat. Either way we eat khao soi together."],["Count yourself.",0,"Okay…"]]]]},
  {id:"bbd_camp",x:[
   ["Dad called. There are only three kids left training at the camp back home. He wants to close it.",[["Do you want it to close?",2,"…I don't. But I don't live there anymore. I have no right to say."],["Three kids is still a camp.",2,"…Dad said that when I was the only kid in the camp."],["Maybe closing is fine.",0,"…Jao."]]],
   ["Those three kids are the grandchildren of the som tam auntie outside the camp. I taught them their first kicks myself.",[["They must miss Teacher Bua.",2,"…Teacher Bua. No one's ever called me that."],["You still remember the kids.",1,"I remember every one. The littlest couldn't kick with his left at all."],["Are there many kids around there?",1,"Lots. But they all play video games."]]],
   ["If I go back to teach once a month, will you think I'm abandoning this camp?",[["Not at all. You can have two homes.",2,"…Two homes. I'll remember that."],["If it doesn't affect training, go.",1,"It won't. I promise."],["I need to think about it.",0,"…Okay. I can wait."]]]]},
  {id:"bbd_tinjok",x:[
   ["I've done three rows of a new tin-jok cloth. Slower than usual.",[["Why slower?",1,"…I won't say."],["Who's it for?",2,"…It's a secret. Don't ask again."],["Embroidering it to sell?",0,"Not for sale."]]],
   ["Grandma says a cloth for someone must only be embroidered while thinking of them, or the pattern won't be beautiful.",[["Then the pattern must be beautiful.",2,"…When you say that, I mess up a stitch."],["Your grandma says lovely things.",1,"Grandma is Tai Lue. She speaks in verse about everything."],["That's a bit superstitious.",0,"…It's not superstition. It's true."]]],
   ["When this one's finished… nothing. Forget it.",[["I can wait until it's done.",2,"…You'll really wait? Then I'll keep embroidering slowly."],["Tell me.",1,"I'm not telling. It's not time yet."],["OK",0,""]]]]},
  {id:"bbd_camera",x:[
   ["A boxing magazine wants a cover shoot of the Northern champion. I really don't want to go.",[["If you don't want to, you can say no.",1,"…But Dad wants to see me on a cover."],["Scared of cameras?",2,"I'm afraid of being stared at. When I was little, someone photographed me crying after losing my first fight, and it got shared around the whole village."],["Go — you'll be famous.",0,"…I don't want to be famous."]]],
   ["That photo is still on the neighbour's Facebook. I've asked him three times to delete it.",[["I'm sorry you went through that.",2,"…It's not your fault. But thank you for apologising for it."],["A crying kid photo is cute.",0,"…It's not cute."],["Want me to talk to that neighbour?",1,"No need. He deleted it… just today, after I told you. What a coincidence."]]],
   ["If I really have to do it, can I be photographed while training, without looking at the camera?",[["Of course. Let's tell them together",2,"…Come with me, okay? I can't say it alone."],["Look at the camera for one shot",1,"Just one photo, okay?"],["Just do what they want.",0,"…Jao."]]]]},
  {id:"bbd_mother",x:[
   ["Mum called on her lunch break. The fake waterfall was louder than her voice.",[["Your mum works hard.",2,"Twenty years. Eight customers a day. Her hands are harder than my fists."],["Do you miss your mum?",2,"…I miss her. She's so busy we hardly get to talk for long."],["Which spa?",1,"The spa by the lotus pond at home. I can take you. Mum will do acupressure for free."]]],
   ["I only just found out Mum opened the spa because Dad's camp was in debt, back when I was little.",[["Your mum probably didn't want you to feel guilty.",2,"…Yes. Mum said exactly that."],["Now you can help your mum.",2,"I send half my purse every month. Mum sends half of it back every month."],["Is the debt paid off?",1,"Long gone. These days every room at the spa is booked."]]],
   ["Mum asked if your shoulders are stiff. She'll massage them.",[["I'd love a massage.",2,"…Mum says she'll prepare the best room. I'll come too."],["Your mum knows about me?",1,"I talk about you every time I call… I won't say what."],["No problem",0,"Mum will be hurt."]]]]},
  {id:"bbd_kati",x:[
   ["Kati and I are both Tha Sao, but Kati kicks faster and my elbows are tighter.",[["You complement each other perfectly.",2,"…Yes. Kati's grandpa and my dad used to say that too."],["Who's better?",0,"…No comment. Kati's reading the chat over my shoulder."],["Do you spar together often?",1,"Every morning. Kati gets up before me every day."]]],
   ["Kati asked me to braid her hair every morning. I never had a little sister — I'm an only child.",[["You're a good big sister.",2,"…I'll try. Tomorrow I'll braid it even nicer."],["Do you like it?",1,"I do. It's like having another home."],["Kati's everyone's little sister.",1,"…Yes, but I'll think of it as special."]]],
   ["If Kati and I fight each other in a big event, don't feel torn, okay? We've already agreed.",[["What did you agree?",1,"Fight all out, and no crying if you lose… I'll probably cry first."],["I'll watch every round.",2,"…Watch both of us, okay?"],["I hope you don't meet.",0,"…Jao."]]]]},
  {id:"bbd_mist",x:[
   ["Five a.m. The mist is so thick I can't see the ring. I've run three laps around the camp.",[["Don't run into a post.",1,"I already ran into one. A mango tree."],["Send me a photo of the mist",2,"…Sent. I'm in the photo too, but the mist hides my face."],["Is it cold?",1,"Cold, but I like it."]]],
   ["At home, the mist rises off the rice fields every morning. Dad says the mist is the mountain's blanket.",[["Your dad's a poet.",2,"…Dad doesn't know he is. I'll tell him."],["Homesick?",1,"Just a little. There's mist here too."],["Mist comes from humidity.",0,"…You're not romantic at all."]]],
   ["If the mist comes down again tomorrow, will you run with me?",[["Sure. See you at five",2,"…I'll wait by the mango tree. The one I ran into."],["Five's too early. Half past five.",1,"At half past five the mist will still be there."],["I'd rather sleep.",0,"…Jao."]]]]},
  {id:"bbd_kammuang",x:[
   ["Do you know what 'muan jai' means?",[["It means fun, right?",2,"Yes! You're good!"],["Does it mean dizzy?",0,"Haha, no. It means joyful."],["Teach me.",1,"Muan jai means a happy heart, a joyful heart."]]],
   ["Another word today: 'khit toeng ha' means I miss you.",[["Khit toeng ha too.",2,"…When you speak Kham Mueang my face gets hot."],["It sounds sweeter than Central Thai.",1,"The language of my home is gentle."],["It's hard to remember.",0,"Remember slowly."]]],
   ["If you speak Kham Mueang to Dad, he'll love you for sure.",[["Then I'll practise every day.",2,"…I'll teach you every day. One word a day."],["Your dad will laugh more than anything.",1,"He'll laugh at your accent first, then like you."],["Is your dad scary?",1,"Dad's kind. He just has a stern face."]]]]},
  {id:"bbd_khaosoi",x:[
   ["The owner of my secret khao soi shop behind the market is closing down.",[["Let's eat there together before it closes",2,"…Let's go. I've booked the window table."],["Why is she stopping?",1,"Auntie's eighty. Her grandchildren are taking her to live in Bangkok."],["There are lots of other shops.",0,"…It's not the same."]]],
   ["I asked Auntie for her curry paste recipe. She gave it to me, but said I have to pound it by hand — no machines.",[["You can pound it yourself, surely.",2,"Boxer's arms. Three hours of pounding and I won't be tired."],["Want help pounding?",2,"…Please help. Two of us is faster."],["Ready-made is easier.",0,"…No. Auntie would know."]]],
   ["If I can make Auntie's khao soi, the secret shop will live on — in our camp kitchen.",[["A secret shop with the whole camp as customers.",2,"…Yes. Secret only within our camp."],["It has to be as good as Auntie's.",1,"I'll practise until it is."],["Make it often.",1,"Every other Sunday."]]]]},
  {id:"bbd_elbow2",x:[
   ["Today I countered with an elbow without apologising for the first time. My sparring partner was more surprised than I was.",[["I'm so proud of you.",2,"…Yes. I'm a little proud too."],["Did the elbow land clean?",1,"Full. But I secretly apologised in my head."],["Careful not to get hurt.",0,"It didn't hurt. We wore headguards."]]],
   ["Kru Daeng says my elbows got faster because I don't hesitate anymore.",[["Hesitation is a half second lost.",2,"…The half second I spent apologising."],["Kru Daeng rarely praises.",1,"I've written it down."],["You really have improved.",1,"Thank you."]]],
   ["Dad came up with the blooming-lotus elbow when he saw a lotus open… a lotus never apologises when it blooms.",[["That's a beautiful line.",2,"…I thought of it myself, while kicking the bag."],["A blooming lotus has to bloom.",1,""],["What does 'bua ban' mean?",0,"It means the lotus blooms."]]]]},
  {id:"bbd_rain",x:[
   ["It's been raining all day. I'm embroidering by the window. The rain sounds like Grandma's loom.",[["Send me the sound of the rain.",2,"…I recorded it and sent it. Three minutes. Don't skip."],["How far have you got?",1,"Row five… slow as always."],["If it rains, train indoors.",0,"Today's a rest day."]]],
   ["When I was little and it rained, Dad's camp roof leaked. Dad and I caught the water in twelve basins.",[["Is the roof fixed now?",1,"Fixed. With my purse from my first fight."],["That sounds cosy.",2,"…It was. Dad told a story every time a drop fell."],["That sounds hard.",0,"It wasn't hard. It was fun."]]],
   ["If Sirichai's roof ever leaks, I have twelve basins.",[["Then I'll trust the roof to you.",2,"…You can. I'll catch every drop."],["Let's hope it doesn't leak.",1,"I hope so too."],["Why bring them?",0,"…Just in case."]]]]},
  {id:"bbd_letter",x:[
   ["I still keep my first promise letter. The paper gets thinner every day.",[["Why is it getting thinner?",1,"…Because I keep erasing one line. Erased it many times."],["You read it every day?",2,"Not every day… on days I miss home."],["Throw it away.",0,"I won't throw it out."]]],
   ["The line I erased — I wrote it at two a.m. and erased it at three.",[["What did it say?",1,"…I'm not telling yet."],["Two a.m. is the hour of truth.",2,"…Yes. But three a.m. is the hour of fear."],["Go to sleep early.",0,"…Jao."]]],
   ["Someday I'll tell you what that line said. I promise.",[["I can wait",2,"…You won't have to wait long."],["Tell me now.",0,"I can't."],["I really want to know.",1,"…Be patient, okay?"]]]]},
  {id:"bbd_alms",x:[
   ["I gave alms outside the camp this morning. The monk from my home village is ordained at a temple nearby.",[["What a coincidence.",1,"The monk remembered me. He asked if I'm still good at apologising."],["Let's give alms together tomorrow",2,"…I'll steam extra sticky rice."],["You're up early.",0,"I wake at five every day."]]],
   ["The monk said people who apologise a lot are afraid they're taking up someone else's space.",[["You always have a place.",2,"…I'll remember."],["The monk's very direct.",1,"The monk boxed before he was ordained."],["That's deep.",1,"I thought about it all day."]]],
   ["I wished that no one in this camp gets badly hurt… and one more, which I won't tell.",[["The second one must come true.",2,"…If it comes true, I'll tell you."],["Tell me.",0,"I won't tell."],["Wish for yourself sometimes.",2,"…The second one is for me."]]]]},
  {id:"bbd_gloves",x:[
   ["My first gloves were second-hand from the flea market — Dad bought them. The leather's all peeled and I still keep them.",[["Those gloves must have lots of stories.",2,"Twelve fights. Lost three, won nine."],["Buy a new pair to show your dad?",1,"Dad says the old pair is better."],["You can throw them out now.",0,"…I won't throw them out."]]],
   ["Do you keep old things?",[["I keep everything that means something.",2,"…Could I be something meaningful you keep? Just kidding."],["Not really.",1,"Then I'll keep things for you."],["I keep receipts.",0,"Haha."]]],
   ["The camp's new gloves — may I embroider small names on the wrists?",[["Sure, embroider the camp's name too",2,"…I'll embroider both names. Home's name and this camp's."],["Why embroider them?",1,"So they don't get lost… and because I want to."],["No need",0,"…Jao."]]]]},
  /* when she is yours */
  {id:"bbd_l1",need:G=>rgdL(G,c),x:[
   ["I'm still not used to the word 'sweetheart'. Every time I say it my face gets hot.",[["No need to rush it.",2,"…Get used to it slowly, okay?"],["Say it a lot and you'll get used to it.",1,"Sweetheart, sweetheart, sweetheart… I'm not used to it. My face is even hotter."],["Then call it something else.",1,"…I'll keep calling you manager for now."]]],
   ["Kati asked when I started liking you. I couldn't answer.",[["So when?",2,"…When you took Dad's notebook with both hands."],["Tell Kati it's a secret",1,"I said that, and Kati pestered me even more."],["You don't have to answer.",0,""]]],
   ["Tonight I embroidered two rows — the fastest since I started.",[["Why faster?",2,"…Because now I'm not afraid that once it's done I'll have no reason to be near you."],["Don't embroider too late.",1,"Bed at eleven."],["Great job",0,"Thank you."]]]]},
  {id:"bbd_l2",need:G=>rgdL(G,c),x:[
   ["Dad's asking when I'll bring you home for dinner again. He's already fermenting naem.",[["Let's go this Saturday",2,"…I'll tell Dad right now."],["Your dad makes naem himself?",1,"Grandpa's recipe. Very sour."],["When I'm free.",0,"…Okay. Dad can wait."]]],
   ["I like it when you call me Bua. Call me that a lot.",[["Bua",2,"…Jao."],["Blooming lotus",1,"No teasing!"],["Of course.",1,""]]],
   ["I want one day where no one knows where we've gone. Just the two of us.",[["Let's go to Doi Inthanon",2,"…When the mist comes down, okay? I'll make a packed lunch."],["Go to the morning market quietly",1,"I know every stall at the market. Hard to keep it quiet."],["Everyone would find out anyway.",0,"…Jao."]]]]},
  {id:"bbd_l3",need:G=>rgdL(G,c),x:[
   ["Someone at the competition asked if I have a sweetheart. I said yes, and I didn't apologise.",[["Well done, Bua.",2,"…I've grown up."],["Why did he ask?",1,"He wanted my number. I said no."],["Why would you apologise?",0,"…Habit."]]],
   ["If I do something you don't like, tell me straight, okay? I won't be angry.",[["You can tell me straight too.",2,"…I'll try. First: you stay up too late."],["Nothing so far.",1,"Strange. I thought there'd be something."],["OK",0,""]]],
   ["That tin-jok cloth has three rows left.",[["No need to hurry.",2,"…I'm not hurrying anymore. But I'm not going slow to run away either."],["Who's it for when it's done?",1,"You're still asking! …You already know."],["Finish it soon.",0,""]]]]},
  {id:"bbd_l4",need:G=>rgdL(G,c),x:[
   ["I can massage your shoulders the way Mum taught me now. She sent me tutorial clips.",[["One session tonight, please.",2,"…Sit outside your room, okay? I'll come after my shower."],["She teaches you by video?",1,"Mum demonstrates on a teddy bear."],["No need",0,"…Mum will be disappointed."]]],
   ["Mum says stiff shoulders belong to people who carry other people's worries — like me and Dad.",[["Then we take turns massaging.",2,"…Take turns carrying, take turns massaging."],["Your mum is very wise.",1,"Mum reads people from their shoulders."],["Stiff shoulders come from sitting too long.",0,"…Not romantic again."]]],
   ["One day I want to bring Mum to watch me fight at a big stadium. She's never come — she always has to work.",[["Book your mum a front-row seat",2,"…Next to you, okay? So she has someone to talk to."],["Get your mum a day off too.",2,"Mum says she'll close the shop herself that day."],["She could watch the live.",0,"…It's not the same."]]]]},
  {id:"bbd_l5",need:G=>rgdL(G,c),x:[
   ["Kati secretly asked me if we'll get married. I spilled hot water.",[["Was it hot?",1,"Hot… the water and my face."],["What did you answer?",2,"…I said it isn't time yet. But I was smiling when I said it."],["Kati's good at teasing.",1,"Kati teases everyone, but she teases me the hardest."]]],
   ["In the North, if you want to ask for someone's hand, you first have a wrist-tying ceremony with her elders… I'm just mentioning it.",[["Noted.",2,"…Don't write it down! I'm just mentioning it."],["Your grandma will tie it for sure.",1,"Grandma already has cotton thread ready. I don't know who it's for."],["Why are you telling me?",0,"…It's nothing."]]],
   ["Never mind. Let's go train. My face is so red Kru Daeng asked if I have a fever.",[["Go on, red-face.",2,"…You're red too. I can see it."],["Is it a real fever?",1,"No. Just hot."],["Go train.",0,""]]]]},
  {id:"bbd_l6",need:G=>rgdL(G,c),x:[
   ["Today it's been one year since I moved here, and I didn't apologise to anyone all day.",[["Let's celebrate.",2,"…Let's celebrate with Auntie's khao soi recipe. I can make it now."],["You counted?",1,"Kati counted for me. Kati gives up."],["Great job",1,"Thank you… that's the twelfth time today."]]],
   ["I just realised I apologise so much because I thought I didn't deserve to get anything easily.",[["You don't have to give it back",2,"…Okay. I won't."],["And what do you think now?",2,"Now I think: once you have something, take good care of it."],["Who taught you that?",0,"Nobody taught me. I thought it myself."]]],
   ["Khit toeng ha.",[["Khit toeng ha too.",2,"…Your Kham Mueang is getting clearer. I'm proud."],["I'm right in the next room.",1,"You can miss someone in the next room too."],["Go to sleep",0,"…Jao."]]]]},
  /* things that happen */
  {id:"bbd_vs_kati",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="kati"&&x.b===c)||(x.a===c&&x.b==="kati"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Kati and I just fought each other. We both cried in the locker room.",[["Why were you crying?",1,"…Because we were happy the other one had got better. Sounds strange?"],["It's not strange at all.",2,"…You always understand."],["Who won?",0,"It doesn't matter."]]],
   ["Kati said my elbows didn't hesitate at all today. She's prouder of me than of herself.",[["That's a good little sister.",2,"…Little sister."],["Kati's right.",1,"I didn't apologise when I countered with my elbow, either."],["And what did you say?",1,"I said Kati's kicks were so fast I couldn't see them."]]],
   ["Kati's grandpa and my dad would be smiling if they saw this fight.",[["Your dad's watching for sure.",2,"Dad watched the live and called me crying… this whole family cries easily."],["And Grandpa Chai too.",2,"…Jao."],["Probably",0,""]]]]},
  {id:"bbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["My first night at this camp, I fell asleep to people laughing in the next room.",[["Must be Fah and Ploy's room.",1,"…Yes. They played cards until one in the morning."],["Too noisy?",0,"It wasn't loud. It was fun."],["It's never quiet here.",2,"…I like it this way. Home is too quiet."]]],
   ["I got up and washed last night's dishes before anyone else. Auntie Daeng chased me off to training.",[["You don't have to carry everything alone here.",2,"…I have to learn. Learn to let other people help."],["Auntie Daeng guards her kitchen.",1,"Auntie Daeng says washing up is the job of whoever loses at cards."],["So hardworking.",0,""]]],
   ["I sent Dad a photo of my room. He says it's tidier than at home.",[["Because you don't have much stuff yet.",1,"…It'll fill up soon."],["Your dad must be happy.",2,"Dad says he's glad I have another place to come home to."],["Send me a photo too.",1,"Sent."]]]]}],
 hearts:{
  30:G=>[N("Heavy rain at night. Baibua runs out through the downpour to bring in the washing behind the camp and comes back soaked, arms full of everyone's training clothes."),{...N("Not one of them is hers."),bg:"camp_rain"},
   B("flustered","Sorry! I got the floor wet, sorry, sorry!"),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Stop apologising for a second and go dry off\"",3,[B("sad","…I've apologised so much I'm used to it. Since I was little — if I don't apologise first, I'm afraid people will think I shouldn't be here."),B("flustered","You told me to stop… I'll try to stop for one minute.")]),
    C("Grab a towel and drape it over her head",3,[N("Baibua goes completely still. From under the towel comes a small voice."),B("flustered","…Th— thank you. I almost said sorry again.")])]},
   B("happy","Everyone's clothes are dry now… only mine is wet. It's fine, I'm used to it."),
   N("That night, Baibua's pink training shirt hangs in the middle of the line, between Kati's shirt and yours.")],
  85:G=>[{...N("Sunday night. Baibua hands you a sheet folded in four — the first promise letter she wrote when she decided to move here. The paper is so thin the light shines through."),bg:"dorm_room"},
   B("sad","The line I erased… today I'll tell you."),
   N("She holds the paper up to the light. The pencil, erased many times, is still just legible: 'I want to stay here, because here there's someone I want to see me when I'm not apologising.'"),
   B("flustered","I erased it because I was afraid writing it would look selfish… wanting a place of my own like this."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Write it back in. In big letters\"",4,[N("Baibua picks up a ballpoint pen, not a pencil, and writes the same sentence over the erased marks, pressing so hard the paper nearly tears."),B("happy","…A pen can't be erased anymore.")]),
    C("\"I saw it already — the first time you countered with your elbow without apologising\"",4,[B("flustered","…You remember that?"),B("happy","Then I don't need to rewrite it. It's already come true.")])]}]},
 ms:[
  {bg:"camp",steps:G=>[N("Monday morning sparring. Baibua lands a full-power counter elbow on Kati's guard, then immediately bows her head."),B("flustered","Sorry! Does it hurt? Sorry, sorry!"),
   K("pout","Baibua! That's the eighteenth time! Are you going to apologise to your opponent in a real fight too?"),
   B("sad","…Sorr— no. I didn't mean it. My mouth says it by itself."),
   N("Kru Daeng turns to you, as if waiting to see what the manager will say."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Change the word. Every time you want to say sorry, say thank you instead\"",4,[B("flustered","Thank you… for getting hit by my elbow?"),K("happy","Thank you for sparring with me, Baibua! I love it!"),N("Next round Baibua mutters 'thank you' after every counter elbow. The whole camp laughs, but her elbows get so fast Kati has to back off.")]),
    C("\"You can apologise — after the bell, not during the round\"",3,[B("pout","…After the bell. I'll save my apologies for the end."),N("At the end of the round Baibua walks over to Kati, opens her mouth to apologise, stops, and laughs instead."),K("happy","See! You don't have to apologise!")])]},
   B("happy",rgdYL(G,c,"Today I only apologised five times… so you owe me khao soi, as promised.","Today I only apologised five times… Kati counted."))]},
  {bg:"camp_buatasao",steps:G=>[N("Baibua takes you back to her father's little camp at home. The wooden sign 'Bua Tha Sao Camp' is peeling; one side of the ring ropes sags."),
   N("Three kids wait on the edge of the ring. The littlest hugs an adult-sized glove to his chest."),
   {n:"npc",who:"Baibua's father",t:"These three come every Saturday. I can't teach anymore — my knee won't let me… it's time to close this camp, dear."},
   B("sad","…Dad, I grew up in this camp. I threw my first kick right in that corner."),
   N("The littlest kid gets up wearing one glove, kicks left at the air and lands on his bottom."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Could Baibua come back to teach once a month? Sirichai will send equipment\"",4,[{n:"npc",who:"Baibua's father",t:"…My daughter got a new camp without leaving the old one. First time I've heard anyone say that."},B("flustered","Every first Saturday of the month. I promise.")]),
    C("Hand Baibua the gloves and step back so she can teach",4,[N("Baibua kneels beside the littlest kid and adjusts his legs into stance bit by bit. Not one apology — only 'well done'."),{n:"npc",who:"Baibua's father",t:"…She teaches just like her mother. That calm."}])]},
   B("happy","The Bua Tha Sao sign stays… and I'll repaint it too.")]},
  {bg:"dorm_room",steps:G=>[N("Months pass. The tin-jok Baibua is embroidering is still only half done, folded in a basket by her bed."),
   K("pout","(whispering) Baibua embroiders that cloth slowly on purpose. I've seen her unpick the thread at night!"),
   N("That night you knock on Baibua's door. She really is unpicking the row she just finished."),
   B("sad","…Kati told on me, didn't she."),
   B("sad","Grandma says a cloth embroidered for someone must be given once it's finished. And I'm afraid that once I give it, I won't have a reason to stay near that person anymore."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"You don't need a reason to be close to someone\"",4,[B("flustered","…No reason needed."),N("Baibua sets the needle down, then rethreads the row she unpicked, stitch by stitch. Slowly — but not slow out of fear.")]),
    C("Sit down beside her and hold the embroidery hoop",4,[N("You embroider together until midnight. She teaches you one stitch — the most crooked in the whole cloth."),B("happy","I'm not unpicking this stitch. It has to stay in this cloth.")])]},
   B("happy",rgdYL(G,c,"It'll be finished… and I'll embroider the next one for the same person.","It'll be finished… and I'll give it to the one who should have it."))]},
  {bg:"tvstudio",steps:G=>[N("A boxing magazine cover shoot. Blinding flashes. The photographer tells her 'look at the camera, smile a little' for the tenth time."),
   B("sad","…I can't look at it. Every time I see a lens, I see the picture of me crying when I was ten."),
   N("Baibua stands frozen in the middle of the white backdrop, gripping her gloves so hard her knuckles go pale."),
   {n:"nar",t:"What do you do?",choice:[
    C("Ask the photographer to put on music and let her hit pads with you instead",4,[N("You hold the pads. Baibua strikes to the beat and forgets the camera within three minutes. The shutter never stops."),N("The cover shot catches her mid-elbow, eyes on the pad, a small smile on her lips."),B("flustered","…That's me? I didn't know I smile when I fight.")]),
    C("\"Look at me instead of the camera. I'm right behind the photographer\"",4,[N("Baibua looks past the photographer's shoulder, meets your eyes, and her shoulders slowly drop."),N("The cover shot is her looking straight out — not smiling widely, but no longer looking away."),B("flustered","…Everyone who buys the magazine will see me looking at you.")])]},
   B("happy","Dad bought ten copies and gave them out to the whole village… including that neighbour.")]},
  {bg:"market_morning",steps:G=>[N("The spa by the lotus pond at Baibua's home. Lemongrass and massage oil. Baibua's mother has just finished her eighth client of the day."),
   {n:"npc",who:"Baibua's mother",t:"You're here, dear… so this is the manager. Shoulders as stiff as you said."},
   N("While massaging your shoulder, her mother tells a story Baibua has never heard."),
   {n:"npc",who:"Baibua's mother",t:"When your father's camp was in debt, Mum sold the gold necklace Grandma gave her at her wedding and opened a little spa here by the lotus pond. I never told you because I was afraid you'd spend your whole life apologising to me."},
   B("sad","…Mum, I—"),
   {n:"npc",who:"Baibua's mother",t:"Don't apologise. I chose this. I wanted you to fight in the place your father built."},
   {n:"nar",t:"Baibua turns to you, eyes brimming.",choice:[
    C("\"Tell your mum what you want to say instead of sorry\"",4,[B("flustered","…Thank you, Mum. Thank you for choosing me."),N("Baibua's mother stops kneading your shoulder and hugs her daughter, massage oil and all.")]),
    C("\"Next fight, Mum gets a front-row seat\"",4,[{n:"npc",who:"Baibua's mother",t:"…Mum will close the spa three days ahead."},B("happy","That necklace — I'll buy it back for Mum with my purse from that fight.")])]},
   B("happy","Is your shoulder less stiff now…? Mum says it's only a little less stiff than mine.")]},
  {bg:"tasao_shrine",steps:G=>[N("The Tha Sao boxing masters' shrine in Uttaradit. Kati and Baibua pay respects together while you wait on the steps."),
   N("The shrine keeper shows you an old black-and-white photo: two young men with arms around each other in front of a wooden ring."),
   K("surprised","That's Grandpa! Grandpa Chai when he was young! And the man next to him is…"),B("surprised","…That's my dad. Dad at twenty."),
   {n:"npc",who:"Shrine keeper",t:"The one on the left was a student here. The one on the right couldn't pay the teacher, so he watched over the fence every morning, and then the two of them trained together. Later they set up camps in Chiang Mai, a district apart. They promised their children would fight each other one day."},
   K("happy","Then Baibua and I have kept Grandpa's promise!"),
   {n:"nar",t:"They both turn to look at you.",choice:[
    C("\"Take a photo in the same pose as Grandpa and Dad?\"",4,[N("Kati and Baibua put their arms around each other in front of the shrine, in the same pose as the old photo. Kati grins; Baibua smiles shyly but doesn't hide from the lens."),B("happy","I'll send this photo to Dad… I'm not hiding from the camera anymore.")]),
    C("\"Two Tha Sao lines in one camp\"",4,[K("happy","Baibua and I are officially line sisters now!"),B("flustered","…Yes. Officially line sisters.")])]},
   B("happy","Dad and Grandpa Chai never trained together again after they split… but today their children are in the same camp.")]},
  {bg:"rg_north",steps:G=>[N("A big fight at the Chiang Mai stadium. Baibua wears pink shorts embroidered at the hem with two small names: 'Bua Tha Sao' and 'Sirichai'."),
   N("In the front row sit her father, her mother and her Tai Lue grandmother. Her mother wears a new gold necklace."),
   N("Round three: Baibua lands her blooming-lotus elbow straight through her opponent's guard. No hesitation, no apology. The opponent drops; the referee counts."),
   B("happy","(raising her hand in victory, then turning to her corner) …Thank you!"),
   N("After the fight, in the locker room, Baibua hands you the tin-jok cloth, every row finished — a lotus rising above the water, one crooked stitch in the middle."),
   B("flustered",rgdYL(G,c,"It's finished. I'm giving it to the one I want to be near, without needing a reason.","It's finished. I'm giving it to the one who made me stop apologising for being here.")),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Thank you, Bua\"",5,[B("happy","…You said my words. Thank you instead of sorry.")]),
    C("Tie it around your wrist, beside the small one she wove before",5,[B("flustered","…That's two now. I'll embroider the next one faster.")])]},
   B("happy","I don't apologise anymore. I say thank you instead… thank you for letting me have a place of my own."),N("(All seven chapters of Baibua's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Sirichai Camp is the pink cheer squad, and Kati drags Baibua to the very front to hold the sign."),
   B("flustered","I've never cheered loudly for anyone… at Dad's camp it was only me and Dad. There was no one to cheer for."),
   {n:"nar",t:"Pink's relay team is about to lose.",choice:[
    C("Cheer beside her as loud as you can",4,[N("Baibua watches you shout yourself hoarse, then shouts along in Kham Mueang — 'Su su nae!' — so loud the whole field turns."),B("happy","…I shouted! So much fun!")]),
    C("Let her run the last leg instead",4,[N("Baibua runs the last leg, passes green on the final bend — then turns and bows an apology to the runner she passed."),K("happy","Baibua! You won, you don't need to apologise!"),B("flustered","…Habit.")])]}]],
  ["salak","temple",G=>[N("The Salak festival at the temple near camp. Baibua weaves a small bamboo basket and fills it with rice, sweets and one small piece of tin-jok cloth."),
   B("happy","In the North we offer salak baskets to those who've passed… this one's for my grandfather. I never met him."),
   B("sad","But this year I want to add another name too — Grandpa Chai, Kati's grandfather, the one who made this camp."),
   {n:"nar",t:"What do you do?",choice:[
    C("Help write Grandpa Chai's name in your own hand",4,[N("The monk draws Baibua's lot and reads the two names on the basket slowly aloud. Kati stands behind, eyes brimming."),B("happy","…Two grandfathers fed by the same granddaughter now.")]),
    C("Invite Kati to make the offering together",4,[K("sad","…Baibua, I didn't know you could do that in the North."),B("happy","Of course. Your grandfather is like my grandfather too.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Baibua carries two thick blankets up to the camp roof to watch the fireworks."),
   B("happy","Every year Dad and I watch the fireworks from the roof of our camp. This year I called to tell him I'd watch here."),
   B("flustered","Dad said, 'Good. Next year bring them home to watch too.' …He means you."),
   {n:"nar",t:"Three… two… one…",choice:[
    C("Share one blanket",4,[N("Baibua inches closer little by little until your shoulders touch as the first firework bursts."),B("happy","…The first New Year I haven't been cold at all.")]),
    C("\"Next year let's watch them at your home\"",4,[B("flustered","…Dad will be fermenting naem all year for that."),B("happy","It's a promise, okay? Next New Year, on the roof of Bua Tha Sao Camp.")])]}]],
  ["songkran","songkran",G=>[N("Northern New Year. Baibua takes you home to pay respects to her parents. A bowl of som poi water waits on the wooden table."),
   {n:"npc",who:"Baibua's father",t:"You're doing the dam hua for me too…? I'm not your father, you know."},B("flustered","Dad!"),
   {n:"npc",who:"Baibua's mother",t:"(laughing) Let him do the dam hua. He'll have to do it next year anyway."},
   {n:"nar",t:"Baibua's father holds out his hands, waiting.",choice:[
    C("Pour the som poi water over his hands and say a blessing in Kham Mueang",4,[N("You get two Northern words wrong. Her father laughs so hard he spills the som poi water, then ties a cotton thread around your wrist."),{n:"npc",who:"Baibua's father",t:"…Keep practising. My daughter's a good teacher."}]),
    C("Pour the water and thank him for building the camp Bua grew up in",4,[{n:"npc",who:"Baibua's father",t:"…My camp is small, but my daughter's bigger than the camp."},N("Her father ties a cotton thread around your wrist, the same knot he ties for his daughter every year.")])]},
   B("happy","Don't cut that thread, okay? Let it break on its own — that's how the blessing works.")]]],
 anniv:[
  [13,"camp",G=>[N("Exactly three months. Baibua hands you a small cloth pouch; inside is a handkerchief embroidered with a single lotus bud."),
   B("flustered","A bud… at three months it's still a bud. I'll embroider one for you every three months, and the flower will slowly open."),
   B("happy","I embroidered this one really fast. Two nights. Because I'm not afraid of it being finished anymore.")]],
  [26,"kitchen",G=>[N("Half a year. Baibua cooks the secret shop's khao soi recipe for the whole camp, pounding the curry paste herself for three hours."),
   B("happy","The auntie who owns the recipe video-called to taste through the screen. She says it's ninety percent the same."),
   {n:"nar",t:"How does the khao soi taste?",choice:[
    C("\"The other ten percent is Bua's own taste\"",4,[B("flustered","…You get better with words every day. I have to be careful now.")]),
    C("Finish the bowl and ask for another",3,[B("happy","You can have more! I made a big pot — enough for the whole camp and two bowls for you.")])]}]],
  [52,"river",G=>[N("One year. Baibua takes you to the Ping river landing behind the camp — the same spot where she once borrowed the neighbour's raft to pole."),
   N("She hands you a fourth handkerchief, embroidered with a lotus in full bloom."),
   B("happy","Three months, six months, nine months, a year… it's bloomed."),
   B("flustered","Next year I'll start a new flower. After the lotus blooms there's a seed pod, and the pod has seeds… I mean the fabric pattern, okay!"),
   {n:"nar",t:"What do you say?",choice:[C("\"Just a fabric pattern is fine. Keep every one\"",4,[B("happy","…Every one, okay? That's a promise.")]),C("\"Next year let's release lanterns at your home\"",4,[B("flustered","…Yi Peng next year at home. Dad will get two lanterns ready.")])]}]]],
 cards:{
  rgd_bb_n:{r:"N",t:"Thank You Instead of Sorry",hint:"Read Baibua's first chapter",bg:"camp",need:G=>!!G.seen.rgd_baibua_ms_0,steps:[N("A small paper note taped to Baibua's heavy bag, in Kati's handwriting: 'Sorry = 0 times / Thank you = unlimited'"),B("flustered","Kati wrote it… I don't dare take it down."),B("happy","Today I said thank you twenty-three times and sorry once… and that one time I really did step on Auntie Daeng's foot.")]},
  rgd_bb_r1:{r:"R",t:"Bua Tha Sao Camp",hint:"Return to Baibua's father's little camp",bg:"camp_buatasao",need:G=>!!G.seen.rgd_baibua_ms_1,steps:[N("The wooden sign 'Bua Tha Sao Camp', freshly painted pink. Ropes taut on all four sides. Seven kids lined up for the first Saturday of the month."),B("happy","From three kids to seven… and the littlest one can kick with her left now.")]},
  rgd_bb_r2:{r:"R",t:"The Cover That Doesn't Look Away",hint:"Baibua shoots a magazine cover",bg:"tvstudio",need:G=>!!G.seen.rgd_baibua_ms_3,steps:[N("Boxing magazines lined up at the market stall. On the cover, Baibua in pink — not smiling widely, but not looking away from anyone."),B("flustered","…Whenever I pass this stall I look at the ground. But the girl on the cover doesn't anymore.")]},
  rgd_bb_sr:{rev:1,r:"SR",t:"Two Tha Sao Lines",hint:"Baibua and Kati at the Tha Sao shrine",bg:"tasao_shrine",need:G=>!!G.seen.rgd_baibua_ms_5,steps:[N("Two photos side by side on the shelf in Baibua's room: an old black-and-white one of two young men with arms around each other, and a new colour one of two girls in the same pose."),K("happy","Fifty years later — the exact same pose!"),
   N("It took Rin seventeen tries to get this one."),B("flustered","In the first one I blinked. In the second I said sorry to the camera. In the third the tripod fell over, so I said sorry again, jao."),K("happy","In the ninth I hugged her neck a bit too tight. So she elbowed me!"),B("flustered","The elbow went by itself, jao!"),
   N("For the seventeenth nobody posed. They had their arms round each other's necks, laughing about the ninth."),B("happy","…This time I didn't hide from the camera.")]},
  rgd_bb_ssr:{rev:1,r:"SSR",t:"The Lotus Rises",hint:"Baibua's last chapter",bg:"night_north",need:G=>!!G.seen.rgd_baibua_ms_6,steps:[N("Eight in the evening. Baibua spreads the finished tin-jok cloth out on the balcony. She began it in last year's rains, and it was done only a moment ago."),B("happy","The lotus is out of the water, every petal of it, jao. …But there's one crooked stitch, right in the middle."),
   N("She points. You have to stare a long time to see it. It's off by a single thread."),B("flustered","I used to unpick the whole row and do it over. And apologise to the cloth, jao."),
   Q(["“When did that stitch go crooked?”",B("flustered","The night I first won without saying sorry to anyone, jao. My hands were shaking. …So I want to keep it.")],["“Leave it just like that.”",B("happy","I thought I'd leave it too, jao. No lotus in the pond is perfectly round either.")]),
   N("She pulls loose the thread end from that stitch and ties it round your wrist, beside the first small cloth."),B("happy","The lotus has risen above the water and bloomed. It doesn't have to apologise to anyone for blooming."),B("flustered","…Thank you for waiting for it to bloom, okay?"),
   N("Down below, Kati shouts to ask who took the washing pole. Baibua opens her mouth to say sorry, and laughs instead.")]}}});}
