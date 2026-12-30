/* v1.91.231 (Man): Baiyok gets as much to say as the five heroines — twenty more chats, two more heart scenes, seven chapters
   of her own (for a lover, or a close friend at closeness 60), four festivals and three anniversaries once she is yours,
   five more cards, and her own voice in the live-sale minigame once she trains with us.
   Her arc: a girl raised on orders learns what she wants, learns to rest, learns from other gyms, makes peace with Petchara,
   finds her grandmother's ring past, lets Fah in, and ends up the one who counts kicks for somebody else. */
const ybF=G=>G.F.prod_B;
const ybIn=G=>!!ybF(G)&&ybF(G).camp==="player";
const ybFree=G=>!!ybF(G)&&(ybIn(G)||(typeof byFree==="function"&&byFree(G)));
const ybL=G=>typeof xlLov==="function"&&xlLov(G,"prod_B");
const yL=(G,a,b)=>ybL(G)?a:b;
const ybOK=G=>typeof xlOn==="function"&&xlOn(G,"prod_B")&&!isAway(G,"prod_B");
const ybGap=G=>gameWeek(G)-(G.xlHeartAbs??-99)>=2;
const ybMark=G=>{G.xlHeartAbs=gameWeek(G);};
const ybBond=(G,n)=>{add(G,"prod_B","bond",n);return [{n:"nar",t:`Closeness with Baiyok +${n}`}];};

/* ---------- twenty more chats ---------- */
CHAT.prod_B.push(
 {id:"yb_book",x:[
  ["My ninth kick notebook is full. I bought a new one… but I don't know what to write on the first page.",[["Why not write things you want to do?",2,"…Things I want to do. I've never had a list like that. Let me think."],["You could just write numbers like before.",0,"Mm. 300 / 300."],["Write your own name first.",1,"Every notebook had the camp's name on the cover. This time I'll write mine."]]],
  ["The first thing I could write was 'eat ice cream before a fight'… silly, right?",[["Not silly at all. Let's go get some.",2,"…Coconut ice cream. I'll eat it slowly."],["Before a fight might not be ideal.",0,"After the fight, then."],["That's a great first item.",1,"It took me three days to think of it."]]],
  ["Item two is still empty. What would you write?",[["You should write item two yourself.",2,"…Fair. I won't copy you."],["Go to the sea once.",1,"I've never seen the sea… I'll borrow that one for now."],["Win ten fights in a row.",0,"That's my old coach's wish, not mine."]]]]},
 {id:"yb_gym",x:[
  ["Today I asked to train at a boxing gym near Chang Phueak. The coach laughed when I put my guard up.",[["Why did he laugh?",1,"My guard's too high. He said I look like I'm sheltering from rain."],["Being a beginner is fun.",2,"…Yes. I'd forgotten what it's like not knowing how to do something."],["Were you angry?",0,"No. I just wrote it down."]]],
  ["I landed less than half my jabs. The twelve-year-old next to me landed every one.",[["That kid must have trained for years.",1,"Three years, he says. And he taught me too."],["Sounds like you've got a new teacher.",2,"A twelve-year-old teacher. I actually call him 'sir'."],["You'll get better soon.",0,"I know."]]],
  ["I smiled the whole way home, even though today was my worst since I started boxing.",[["Because it was a day you chose.",2,"…Yes. Nobody sent me. I walked there myself."],["That's unusual",1,"Strange, but I like it."],["Going again tomorrow?",1,"Yes. Wednesdays and Fridays."]]]]},
 {id:"yb_rest",x:[
  ["You told me I should rest sometimes. Today I tried not training at all.",[["How did it go?",1,"By five in the evening I couldn't sit still. Grandma made me wash the dishes."],["Well done. I'm proud of you.",2,"…Really? I just lay around."],["One day off won't hurt.",1,"My legs told me the same thing."]]],
  ["This afternoon I took a nap for the first time in seven years. I woke up panicking that I'd missed training.",[["You didn't miss anything.",2,"Right. I sat there breathing for ages before I believed it."],["Did you dream?",1,"I dreamed I was eating porridge with Grandma. No whistle."],["Your body must have been tired for a long time.",0,"…Probably."]]],
  ["Next rest day, I want to try going somewhere that isn't the temple yard or a gym.",[["Want to go to the market?",2,"Okay. I won't wear training clothes."],["A bookshop would be nice.",1,"I haven't read anything but training manuals in a long time."],["Anywhere's fine.",0,"…Pick for me."]]]]},
 {id:"yb_black",x:[
  ["The black-and-gold kit is still in my wardrobe. I didn't throw it away.",[["You don't have to throw it out. It's part of you.",2,"…Yes. I wore it for seven years. Throwing it out would be like throwing out thirteen-year-old me."],["Why do you still keep it?",1,"I don't know. Every time I try to throw it out, my hands won't let go."],["Want to donate it?",0,"Not yet."]]],
  ["As a kid I was so proud to wear it. The coach only let two of us wear it.",[["The other one was Petchara, right?",2,"…Yes. We stood side by side in every photo but never really talked."],["You should be proud. You really are good.",1,"I was good… but back then I didn't know what I was good for."],["Aren't you proud anymore?",0,"A different kind of proud."]]],
  ["If I wear the black kit again someday, will you think I've gone back to who I was?",[["No. The old you isn't in the clothes.",2,"Then maybe one day I'll wear it in the ring again, under my own name."],["Another colour would be better.",0,"…Hm."],["It's up to you.",1,"I'm learning to choose for myself."]]]]},
 {id:"yb_petch",x:[
  ["Petchara sent a photo of the Golden Tiger trainees. Everyone's smiling. I've never seen anyone smile in a photo there.",[["Petchara must be changing that place.",2,"…Yes. She's doing what I couldn't. I ran away; she stayed and fixed it."],["What did you reply?",1,"I sent one sticker. It took me twenty minutes to choose."],["Don't you miss that place?",0,"No. I miss some of the people."]]],
  ["When we were fifteen, Petchara was sick and still ordered to train. I saw it and said nothing.",[["You were just a kid then too.",2,"Grandma said the same. But I still want to apologise to Petchara."],["It's not too late to apologise now.",2,"I'll try. I need to find the words first."],["That's in the past.",0,"It's not over for me."]]],
  ["Petchara says if we meet in the ring, she won't hold back.",[["Good. That's respect.",2,"Yes. I won't hold back either, and then we'll be able to talk afterwards."],["I don't want you two fighting.",1,"I want to fight her. It's the only way of talking we're both good at."],["Watch out for her elbows.",1,"I know every one of her elbows."]]]]},
 {id:"yb_maerim",x:[
  ["A little camp in Mae Rim has a seventy-three-year-old master who teaches nothing but the clinch.",[["A teacher like that must know something special.",2,"…He does. I hit the floor seventeen times on the first day."],["The clinch really matters.",1,"Golden Tiger didn't allow clinching. They said it loses points."],["Isn't that boring?",0,"Not boring. Sore neck."]]],
  ["The master never says I did it right. He just nods. But his nod isn't like Coach Kriangkrai's.",[["How are they different?",2,"The master's means 'I saw that'. The coach's meant 'still not enough'."],["Old masters don't talk much.",1,"Grandma talks a lot, so the master has to talk less to balance it out."],["A little praise would be nice.",0,"I don't need praise anymore."]]],
  ["The master asked who I fight for. I couldn't answer. He told me to go and think about it and come back.",[["Have you worked it out?",1,"Not yet. But there are a lot of people in the answer."],["No need to answer quickly.",2,"The master said that too. I'll answer when I'm sure."],["Fight for yourself.",1,"I'm learning."]]]]},
 {id:"yb_night",x:[
  ["I've got a fight tomorrow and I can't sleep. That's a first.",[["Nerves are good. It means you care.",2,"…At Golden Tiger I never got nervous. I just followed the plan."],["Take long breaths. Let's count together.",2,"One… two… I'm counting too fast. Count slower for me."],["Hurry up and sleep.",0,"I'm trying."]]],
  ["At thirteen, my first night in the Golden Tiger dorm, I cried all night. Then I never cried again.",[["You stopped crying because you weren't sad, or because nobody was listening?",2,"…The second one. I only realised when you asked."],["You must have been so lonely.",1,"Lonely. But I didn't know that was the word for it."],["Every kid probably goes through that.",0,"…Hm."]]],
  ["If I cry tonight, will you think I'm weak?",[["Not at all. Cry all you want.",2,"…I won't. But I'm glad I'm allowed to."],["Want me to come over?",2,"No need… staying on the line like this is enough."],["Don't cry, you're fighting tomorrow.",0,"…All right."]]]]},
 {id:"yb_kid",x:[
  ["A little girl comes and watches me train at the temple yard every morning. She never says a word.",[["Invite her to train with you.",2,"…I don't know how. I've never been good at inviting people."],["A kid from the neighbourhood?",1,"The sticky-rice seller's daughter. Her name's Khao Pun. She's eight."],["Careful she doesn't get kicked.",1,"My kicks are more accurate than that."]]],
  ["Today Khao Pun showed me her pink plastic skipping rope. One handle was cracked in half.",[["Buy her a new one?",1,"I'll give her my old one instead. Not Grandma's."],["She wants you to teach her.",2,"I'll teach her. But first I have to work out how to teach without a whistle."],["That's sweet",1,"It was. I don't know what face to make around kids."]]],
  ["Khao Pun skipped seventeen times without tripping. I counted every one.",[["You're counting for someone else now.",2,"Yes. I didn't know counting for someone could feel this warm."],["Seventeen is great.",1,"That's what I told her. She ran off to tell her mum."],["Twenty tomorrow.",0,"…No. Seventeen is enough."]]]]},
 {id:"yb_style",x:[
  ["A reporter asked what style I fight now. I couldn't answer.",[["Because it doesn't have a name yet.",2,"…Yes. It's a mix of many places. Nobody's named it yet."],["A technician, obviously.",1,"No. I don't fight just to look good anymore."],["Say Golden Tiger style.",0,"Not anymore."]]],
  ["Grandma's elbows, the Mae Rim master's clinch, the Chang Phueak gym's jab… and the spinning kick Fah loves.",[["Put together, that's Baiyok.",2,"…Put together, they make me. I never thought of it like that."],["Isn't that a lot?",0,"It's not. Everything has its place."],["The spinning kick too?",1,"I practise in secret. Don't tell Fah."]]],
  ["If it has to have a name, I want to call it 'temple-yard boxing'.",[["That's the perfect name.",2,"…Because everything started there. When I was seven, and now."],["Isn't it a bit plain?",0,"Plain, but it's mine."],["Your grandma will love it.",1,"Grandma laughed and said, 'I named it fifty years before you did.'"]]]]},
 {id:"yb_sunday",x:[
  ["What do other people do on Sundays? I'm serious.",[["Sleep in, eat with their family.",1,"I already eat with Grandma every Sunday… one out of two."],["Do things they like for no reason.",2,"…No reason. I'm still looking for something I like like that."],["They train, like you.",0,"Nobody trains like me."]]],
  ["I tried growing basil in a pot outside Grandma's house. It wilted on the third day.",[["Did you water it too much?",1,"…Three times a day. Like a training schedule."],["You can try again.",2,"Grandma says plants need rest too. I only just learned that."],["Easier to just buy vegetables.",0,"That's true"]]],
  ["The second one survived. I take a photo of it every morning.",[["Send me some.",2,"…Sent. Thirty photos. Look at them one by one."],["You're getting better at this.",1,"It did it by itself. I just left it alone a bit."],["It's ready for a stir-fry.",0,"Absolutely no picking."]]]]},
 {id:"yb_ask",x:[
  ["I have a question. Do you ever get tired of being the manager?",[["Often.",2,"…I thought you never got tired. Then today I'll count for you."],["Never.",0,"Liar"],["Tired, but it's worth it.",1,"I understand 'worth it' now."]]],
  ["When you're tired, who takes care of you?",[["Everyone in the camp takes turns.",1,"…Good. I want to be on that list too."],["There aren't any",2,"Now someone does. I'll send you some of Grandma's porridge."],["I'll be fine",0,"It does matter."]]],
  ["I've never asked about you, even though you always ask about me. I'm sorry.",[["Ask me anything.",2,"…Then what do you like to eat? I'll write it in my notebook."],["No need to apologise.",1,"I want to apologise. It makes me feel like we're equals."],["There's nothing worth telling.",0,"There is. I'll wait."]]]]},
 {id:"yb_fahdance",x:[
  ["Fah sent me a dance clip and told me to copy it.",[["Dance and send one back.",2,"…I recorded twelve takes and sent one. Don't ask to see it."],["Fah's really serious about it.",1,"She's been asking every day for three weeks."],["You don't have to dance.",0,"…Fine"]]],
  ["Fah wrote back 'Baiyok dances like she's holding a guard' and sent twenty laughing emojis.",[["But she must have been really happy you sent it.",2,"…Yes. She sent a picture of herself fake-crying too, saying she was so happy she cried."],["Fah's such a tease.",1,"A tease, but never to hurt."],["That's true.",0,"You're a tease too."]]],
  ["At Golden Tiger I envied Fah, because she could laugh when she lost.",[["You can laugh now too.",2,"…Yes. I lost my last fight and laughed in my corner. The Mae Rim master was shocked."],["That's Fah's charm.",1,"Yes. I admit it."],["You don't have to envy anyone.",0,"Back then I didn't know how not to."]]]]},
 {id:"yb_grandma2",x:[
  ["Grandma's knees are bad, but she still gets up at four every day to make porridge to sell.",[["Can you help her?",2,"I already slice the ginger every morning… but she won't let me lift the pot. She says a boxer's hands must be protected."],["Your grandma's tough.",1,"Grandma says someone who used to box doesn't lose to her own knees."],["Get her to rest sometimes.",1,"I did. She laughed at me."]]],
  ["Wait. Grandma used to box. I just heard her say it herself.",[["Ask her!",2,"…I'll ask on Sunday, when she's in a good mood."],["So that's how she could teach you elbows.",2,"Right… why did I never wonder about that?"],["She might've been joking.",0,"Grandma never jokes about boxing."]]],
  ["If Grandma's gone one day, I don't know what I'll wake up at five for.",[["For the boxing Grandma gave you.",2,"Yes. Grandma gave it to me before anyone else did."],["You have other people too.",2,"I know. I'm counting how many. More than I thought."],["Don't think about that yet.",1,"Okay… it was only a passing thought."]]]]},
 /* v1.91.444 (Man: always second, always the backup — and the painter who sees colours) */
 {id:"yb_second",need:G=>(ybF(G).bond||0)>=35,x:[
  ["When I joined Golden Tiger I was thirteen and Ploy was captain. I got the black kit, but my real job was 'Ploy's backup.'",[["Backup how?",1,"Every night Ploy fought, I wrapped my hands, warmed up till I sweated, and sat ringside in case she got hurt."],["That must've been tiring.",2,"…Nobody ever asked if it was tiring."],["At least you learned up close from the captain.",1,"Yes. I watched every step, until my kick looked exactly like hers."]]],
  ["Three years, and Ploy never got hurt once. Every night I'd finish warming up, unwrap my hands, and go back to the dorm.",[["So when did you get to fight?",1,"When Ploy had another bout, they sent me instead and announced me as 'Golden Tiger's substitute.'"],["You must have wished she'd get hurt sometimes.",0,"Never. …I never wanted anything that badly."],["That sounds lonely.",2,"…It was. I thought everyone felt like that."]]],
  ["School was the same. Hundred metres on sports day, I came second six years running. Same winner every year. Nobody remembers second.",[["Well, now I'll remember.",2,"…What for? I think this is fine as it is."],["Second is still good.",1,"Everyone says that. Then they turn round and photograph the winner."],["Did you want to be first?",1,"I don't know. …Nobody asked, so I never asked myself."]]]]},
 {id:"yb_paint",need:G=>(ybF(G).bond||0)>=60&&!!(G.seen&&G.seen.ybk_second),x:[
  ["The notebook I carry isn't just numbers. The back half is drawings. …I've never shown anyone.",[["Can I see?",2,"…Okay. This page is Grandma's hands. I painted it last night."],["You don't have to show me. I'm glad just knowing you draw.",2,"…Then one day I'll show you myself."],["Why not show anyone?",1,"At Golden Tiger, drawing cost you your break."]]],
  ["I copy other people's moves fast because I've drawn since I was little. To draw something you have to look a long time, until you see how it moves.",[["Copying is a gift, you know.",1,"They called it a gift at Golden Tiger. It never sounded like praise."],["You notice so much.",2,"…I'm good at noticing others. Never myself."],["Try drawing your own moves sometime.",2,"…My own moves. I'm not sure what they look like."]]]]},
 /* event chats */
 {id:"yb_tg",need:G=>!!(G.flags&&G.flags.tgAbs!=null&&!G.flags.tgEnd&&G.flags.tgCh2)&&!ybFree(G),x:[
  ["Coach Kriangkrai is making me watch Fah's tapes every night again, like when I was fifteen.",[["Do you want to watch them?",2,"…I do. But not to find weaknesses. I want to see when she smiles."],["Watching to win is fine too.",1,"I'll win, but not because of those tapes."],["Just say no.",0,"There's no such word as 'no' there."]]],
  ["I'm still here because the little trainees need someone to run with in the mornings.",[["You're kinder than you let on.",2,"I'm not kind. I just remember that nobody ran with me when I was little."],["And what about you?",2,"I'll think about myself after these fights."],["Petchara's here too.",1,"Yes. We take turns running with the kids."]]],
  ["After the reckoning, win or lose, I'll probably have to decide something.",[["Decide with your own heart.",2,"I'll remember that when I have to choose."],["Want to move here?",1,"I don't know where my place is yet. Let me find it myself first."],["You could stay, you know.",0,"…Hm."]]]]},
 {id:"yb_free",need:G=>ybFree(G)&&!ybIn(G)&&G.flags&&typeof G.flags.byFree==="number"&&absWeek(G)-G.flags.byFree<=10,x:[
  ["My first week without a camp, I woke at four even though nobody blew a whistle.",[["Your body clock hasn't stopped yet.",1,"Yes… but today I woke up and slept ten more minutes, because I could choose to."],["How is it, without a camp?",2,"Strange. Like walking in a ring with no ropes. But I'm not as scared as I thought."],["You can train here for now.",1,"Thanks. I'll come on Sunday."]]],
  ["The Chang Phueak gym's guest fee is fifteen hundred a month. I paid it myself. The first receipt of my life.",[["Keep the receipt in your ticket box.",2,"…Done. Next to my first fight ticket."],["Is it expensive?",1,"Not expensive. I've saved for three years and never knew what to spend it on."],["There are free places, you know.",0,"I want to pay. It tells me I chose this."]]],
  ["A reporter asked which camp I'd choose. I said I haven't chosen. Everyone looked at me like I'd said something wrong.",[["You didn't say anything wrong. There's no rush.",2,"Thanks. I want to get to know lots of kinds of boxing first."],["This place can always wait for you.",2,"I know. That's why it isn't scary."],["It'd be good to pick somewhere.",0,"Someday."]]]]},
 {id:"yb_campin",need:G=>{if(!ybIn(G))return false;const j=(G.joinLog||[]).find(x=>x.id==="prod_B");return !!j&&j.season===(G.season||1)&&G.week-j.wk<=8;},x:[
  ["The second-floor room has a window facing the mountain. I sat looking out for an hour before I unpacked.",[["Do you like the room?",1,"I do. The bed's a bit too soft, so I slept on the floor the first night."],["Welcome home.",2,"…'Home'. I've never had anywhere to use that word except Grandma's house."],["Training's at seven tomorrow.",0,"I'll be there at six."]]],
  ["Auntie Daeng shouted that dinner was ready and I got to the table first. Everyone laughed.",[["Because you looked so happy.",2,"I once said I wanted to hear a call to dinner instead of a whistle. Now I do."],["Were you hungry?",1,"Hungry, but that's not the main reason."],["You don't have to rush like that.",0,"…You can't forbid that one."]]],
  ["Kati asked my favourite colour, Mali asked about food allergies, Rin asked my blood type.",[["Everyone wants to get to know you.",2,"I answered every question. I talked more today than I have all year."],["Rin must have written it down.",1,"On a form, too."],["What did you tell them?",1,"Sky blue, no allergies, type B… they all remembered."]]]]},
 {id:"yb_fahbout",need:G=>{const c=(G.cal||[]).filter(c=>(c.a==="fah"&&c.b==="prod_B")||(c.a==="prod_B"&&c.b==="fah")).pop();return !!c&&gameWeek(G)-(c.absWeek||0)<=2;},rep:10,x:[
  ["My fight with Fah is over, and I can still hear her laughing in round three.",[["Laughing when she got hit, or when she kicked?",1,"When she missed a kick, she laughed at herself. I almost laughed too."],["Was it fun?",2,"…The most fun I've had since I started boxing. Don't tell Fah."],["Who won matters more.",0,"No. It doesn't matter more."]]],
  ["After the fight she hugged me in front of the crowd. I didn't know what to do with my hands.",[["You can hug her back, you know.",2,"…Next time I'll try. I've practised on a pillow."],["That's just Fah.",1,"Yes. She hugged the referee too."],["You didn't like it?",1,"I liked it. But it surprised me."]]],
  ["I wrote down that her spinning kick got faster. Not to find a counter. Because I was happy for her.",[["That's what friends are.",2,"…Friend. I'll write that word in my notebook too."],["Show it to Fah.",1,"No. She'll get a big head."],["Good to have for finding a counter, though.",0,"Fine. Both."]]]]},
 /* when she is yours */
 {id:"yb_l4",when:ybL,x:[
  ["On my wish page, item seven — I wrote your name, erased it, and wrote it again.",[["What does item seven say?",2,"'See the sea with this person'… I told you not to laugh."],["Make it item one.",1,"Item one is ice cream. The ice cream won't give it up."],["Why did you erase it?",1,"I was scared it wouldn't come true."]]],
  ["If we really go to the sea, what do I need to bring?",[["Just yourself and some sandals.",2,"…I only have one pair of sandals. I've worn them for five years."],["Sunscreen.",1,"Already bought it. SPF fifty."],["Gloves, maybe?",0,"The sea is not a ring."]]],
  ["The southern sea, the eastern sea — I've read about them all and I still can't choose.",[["Go to all of them, one each year.",2,"…One a year. You talk like we have lots of years."],["Go to the nearest one first.",1,"I like that idea. Start with what's close."],["Up to you.",0,"Help me pick."]]]]},
 {id:"yb_l5",when:ybL,x:[
  ["I saw you laughing with someone at the camp today. I'm not jealous… I just want to know what was so funny.",[["A little jealousy is allowed.",2,"…Just a little. Less than a round."],["Just something silly.",1,"Tell me. I want to laugh too."],["It was nothing.",0,"…Hm."]]],
  ["I'm not good at saying what I feel. Grandma says I talk with rice porridge instead.",[["Your porridge speaks very clearly.",2,"…Today I added extra ginger. That means I missed you."],["You can learn to say it slowly.",1,"I practise every night. With my pillow."],["Saying it straight is better.",0,"I know. But it's hard."]]],
  ["I miss you. Typed it. Sent it. Don't reply with too much.",[["Missed you too.",2,"Nice and short. I'll read it again."],["Can I at least say I'm happy?",2,"Yes. But only one word."],["Noted",0,"'Noted'?"]]]]},
 {id:"yb_l6",when:ybL,x:[
  ["I made rice porridge myself for the first time. I didn't let Grandma help.",[["How was it?",1,"Very salty. Grandma finished the bowl and said it was the best of her life. She lied."],["Bring me some to taste.",2,"…You're not allowed to say it's salty. Even if it is."],["Buying Grandma's is easier.",0,"I want to learn how."]]],
  ["Why people want to cook for someone they like — I only just understood.",[["Because you want to watch them clear the bowl",2,"…Yes. I want you to eat and not have to hurry."],["Because you want them to praise you.",1,"I don't need praise… maybe a little."],["No idea.",0,"I know now, but I'm not telling."]]],
  ["Next time I'll use half the salt and add more heart… Grandma made me type that.",[["Grandma's your love adviser now?",2,"Grandma says she once had a sweetheart who fought at temple fairs… I never knew."],["Half the salt is plenty",1,"Grandma said you'd answer exactly like that."],["Haha.",0,"Grandma's waiting to read your reply."]]]]},
 {id:"yb_l7",when:ybL,x:[
  ["People at the gym asked who my sweetheart is. I said your name, and the whole gym went quiet.",[["Why did they go quiet?",1,"Because you're more famous than I thought… the Sirichai manager."],["I'm proud you told them.",2,"…I was proud to say it too."],["You don't have to tell anyone.",0,"I wanted to tell them."]]],
  ["I'm fighting under my own name next time, but I want to wear hand wraps that you tied.",[["I'll wrap them for every fight.",2,"Every fight. I've written it down. No taking it back."],["You can wrap them yourself, you know.",0,"I can… but it's not the same."],["Is it tight enough?",1,"Just right. Like when you hold my hand."]]],
  ["Sometimes I'm afraid this happiness will vanish, like the Sundays I never had.",[["It won't disappear. We'll look after it together.",2,"…Together. I like that word more than 'promise'."],["It's okay to be scared. Just don't run.",2,"I don't run anymore. I ran once, and that time it was right."],["You're overthinking.",0,"Maybe."]]]]},
 {id:"yb_l8",when:ybL,x:[
  ["Grandma wants you to come eat on the holy day. She'll tell you stories from when she was young.",[["I'll be there. I'd love to hear it.",2,"…Grandma will wear her best outfit. She's never worn it for me."],["Which day is the holy day?",1,"I'll send you a calendar."],["When I'm free.",0,"Grandma can wait. I'm not so good at waiting."]]],
  ["Grandma says you look like someone she once fought at the San Kamphaeng temple fair.",[["Did she win or lose?",1,"Grandma won. She says you should be careful."],["Grandma's memory is amazing.",2,"She remembers every fight, but forgets where she put her glasses every day."],["I doubt I look like him.",0,"Grandma is never wrong."]]],
  ["After you left, Grandma sat quietly for a long time, then said, 'My girl has someone now. I can rest easy.'",[["Tell Grandma I'll take good care of you.",2,"…I told her. Grandma cried, and so did I. The first time in front of her."],["Your grandma's so sweet.",1,"Grandma says you're cuter."],["Tell Grandma not to think so far ahead.",0,"Grandma always thinks ahead."]]]]},
 {id:"yb_l9",when:ybL,x:[
  ["Khao Pun asked what a sweetheart is. I didn't know how to answer.",[["So what did you say?",1,"I said 'someone who counts for you when you're tired'. She nodded like she understood."],["A sweetheart is the person you want to spend Sundays with.",2,"…I'll tell Khao Pun that. But it's your line."],["She'll find out when she's older.",0,"She won't wait."]]],
  ["Today Khao Pun skipped a hundred times. The whole temple yard clapped. I cried.",[["Happy tears?",2,"Yes. I cry more easily lately. Because of you."],["Khao Pun's good because she has a good teacher.",2,"A teacher with no whistle."],["Congratulate Khao Pun for me.",1,"She told me to thank you too. I don't know why."]]],
  ["If one day there's a kid sitting and watching at the temple yard because of us, I want them to have Sundays from the start.",[["They will. We'll give it to them.",2,"'We' again. I won't erase that word from my notebook."],["That's thinking far ahead.",1,"Grandma taught me to think ahead."],["You mean Khao Pun?",1,"Khao Pun, and others too."]]]]});

/* ---------- two more heart scenes (closeness 35 between the first two · 85 after the third) ---------- */
EVENTS.push(
 {id:"ybh_a",look:"casual",bg:"night",pri:30,when:G=>ybOK(G)&&!!G.seen["xlh_prod_B_0"]&&(ybF(G).bond||0)>=35&&ybGap(G),steps:[{fx:ybMark},
  xN("Past eleven, the phone rings. It's Baiyok, but she says nothing — just breathing and the hum of a fan."),
  xB("pout","…I have a fight tomorrow and I can't sleep. This has never happened before."),
  xB("sad","My first night in the Golden Tiger dorm, I was thirteen and cried all night. In the morning the coach wrote in his book: 'Soft-hearted, must fix.'"),
  xB("sad","I never cried again after that. I thought I'd fixed it… really I just stopped letting anyone see."),
  {n:"nar",t:"What do you do?",choice:[
   {t:"\"Let's count together. Breathe in… one…\"",fx:G=>add(G,"prod_B","bond",3),then:[xN("You count slowly to thirty. Her breathing on the line slows little by little."),xB("flustered","…I've counted kicks my whole life. I never knew counting breaths could help.")]},
   {t:"\"You can cry. I'm listening\"",fx:G=>add(G,"prod_B","bond",3),then:[xN("The line goes quiet for a long time, then there's a soft sob. Once. Twice."),xB("flustered","…I'm not crying. Dust in my eye. At eleven at night. In a room with the windows shut.")]}]},
  xB("happy","Thanks… you can hang up. Five a.m. tomorrow."),
  {inject:G=>ybBond(G,3)}]},
 {id:"ybh_b",look:"casual",bg:"river_dawn",pri:30,when:G=>ybOK(G)&&!!G.seen["xlh_prod_B_2"]&&(ybF(G).bond||0)>=85&&ybGap(G),steps:[{fx:ybMark},
  xN("Five a.m. at the riverside temple yard. Baiyok isn't training. She sits on the bench, her little notebook open to the middle."),
  xB("happy","This page is 'Things I want to do'. I started it when you asked. There are fourteen items now."),
  xN("Item one: eat ice cream before a fight (crossed out) · Item four: take a nap (crossed out) · Item nine: apologise to Petchara · Item twelve: ask Grandma about boxing"),
  xB("pout","Item fifteen is still empty. I want you to write it. Not something you want me to do… something you want to do with me."),
  {n:"nar",t:"What will you write?",choice:[
   {t:"\"Watch the sunrise over the sea together\"",fx:G=>{add(G,"prod_B","bond",3);(G.flags=G.flags||{}).ybWish="sea";},then:[xB("flustered","…My item seven is the sea too. Did you peek?"),xB("happy","You didn't peek… then these two become one item.")]},
   {t:"\"Be in your corner for your last fight\"",fx:G=>{add(G,"prod_B","bond",3);(G.flags=G.flags||{}).ybWish="corner";},then:[xB("sad","…My last fight is a long way off."),xB("happy","Good. That means you have to stay a long time.")]},
   {t:"\"Nothing special — just sit here together for many more mornings\"",fx:G=>{add(G,"prod_B","bond",4);(G.flags=G.flags||{}).ybWish="mornings";},then:[xN("Baiyok closes the notebook, rests it on her lap and leans her head on your shoulder."),xB("happy","…I can never cross this one out, because it never ends.")]}]},
  {inject:G=>ybBond(G,3)}]});

/* ---------- seven chapters of her own (a lover, or a close friend at 60) ---------- */
const YB_MS=[
 {bg:"river_dawn",steps:G=>[xN("Five a.m. at the riverside temple yard. Baiyok hands you her little brown notebook — the first time she hasn't forbidden you to read it."),
   xN("The first page is in a child's wobbly hand: 'Left kick 20, right 20'. Below it, in someone else's writing: 'Grandma's girl kicks beautifully'."),
   xB("happy","Grandma wrote that when I was seven. Every page after it, nine notebooks, is only my handwriting. Nobody wrote anything for me again."),
   xB("pout","Seven years at Golden Tiger, I counted every kick but never once counted what I wanted."),
   xB("sad","Over there, counting was how I proved I wasn't lazy. Nobody listened. Nobody saw."),
   xB("flustered","The first time you counted for me, I finally understood… having someone count for you means someone is seeing you."),
   {n:"nar",t:"What do you say?",choice:[
    {t:"\"Then start counting now. What do you want?\"",fx:G=>add(G,"prod_B","bond",4),then:[xB("pout","…I don't know. Let me think."),xN("She turns to a fresh page, writes 'Things I want to do' at the top, then stares at the blank page for a long time."),xB("flustered","Item one… eat ice cream before a fight. Don't laugh.")]},
    {t:"Write under Grandma's line: 'Still kicks beautifully'",fx:G=>add(G,"prod_B","bond",4),then:[xB("flustered","…You wrote in my notebook."),xN("She stares at the two lines for a long time — Grandma's handwriting and yours, thirteen years apart."),xB("happy","Don't erase it. I won't.")]}]},
   xB("happy",yL(G,"From now on I'll write down what I want to do too. Whenever one comes true, you get to cross it out.","From now on I'll write down what I want to do too… thanks for not laughing."))]},
 {bg:"gymdusk",steps:G=>[xN("The boxing gym near Chang Phueak: the smell of old gloves and country songs on a speaker. Baiyok has invited you to watch her guest session."),
   xN("The fifty-year-old boxing coach has her jab the pads. She hits hard enough to snap them back, but lands less than half."),
   {n:"npc",who:"Chang Phueak gym coach",t:"Strong as an elephant, accurate as a blind one! Drop your shoulders, kid. This isn't Muay Thai."},
   xN("The twelve-year-old boy beside her lands every punch, then turns to coach her, though he only comes up to her shoulder."),
   xB("pout","I've been a prodigy since I was thirteen… today I was the worst in the gym."),
   {n:"nar",t:"What do you say?",choice:[
    {t:"\"Worst means the most room to get better\"",fx:G=>add(G,"prod_B","bond",4),then:[xB("happy","…I'll write that on the first page of my new notebook."),xN("Next round she drops her shoulders and lands three jabs in a row. The boy claps loudest of all.")]},
    {t:"\"It's fine. You can go back to training the old way\"",fx:G=>add(G,"prod_B","bond",1),then:[xB("pout","…No, I'm staying. I want to know what it's like to be a beginner nobody yells at."),xN("Next round she drops her shoulders and lands two jabs in a row.")]}]},
   xN("On the way back Baiyok smiles the whole way, though her arms shake so much she can barely hold her water bottle."),
   xB("flustered","Today nobody told me I had to win… and I had more fun than I have in years.")]},
 {bg:"market",steps:G=>[xN("A Wednesday with no training. Baiyok is at the camp gate from nine, in a sky-blue T-shirt, not training gear."),
   xB("pout","Today I'm resting all day. Grandma's orders. You have to make sure I don't sneak off to kick a bag."),
   xN("Warorot Market. She walks past the boxing-gear shop three times, eyeing new gloves in the window like a child eyeing sweets."),
   xN("By two she's counting her steps under her breath. By three she's kicking the air under the noodle-shop table."),
   xB("sad","…I don't know how to rest. When I sit still I hear the whistle in my head, like someone telling me I'm wasting time."),
   {n:"nar",t:"What do you do?",choice:[
    {t:"Take her to sit by the Ping river and count passing boats instead of kicks",fx:G=>add(G,"prod_B","bond",4),then:[xN("Eleven longtail boats go by. She counts every one, and falls asleep on your shoulder at the twelfth."),xB("flustered","(waking at five in the evening) …I fell asleep? I didn't hear the whistle at all.")]},
    {t:"\"Wasting time is fine. Today your time is yours\"",fx:G=>add(G,"prod_B","bond",4),then:[xB("pout","…My time."),xN("She says it twice more, as if testing her own voice, then orders two cups of coconut ice cream and eats them slower than you've ever seen.")]}]},
   xB("happy",yL(G,"Next rest day I'm booking you for the whole day. No other plans.","Next rest day I'll try it alone… if I can't manage, I'll call."))]},
 {bg:"river_dawn",steps:G=>{const won=G.flags&&G.flags.tgEnd==="won";return [xN("Before dawn, someone is already waiting at the temple yard before Baiyok — black-and-gold tracksuit, hair tied high. Petchara."),
   {n:"npc",who:"Petchara",t:won?"Nobody orders me to come anymore… I came on my own.":"Coach doesn't know I'm here. I said I was running further than usual."},
   xB("pout","…I thought you were angry with me, for leaving and abandoning you there alone."),
   {n:"npc",who:"Petchara",t:"Of course I'm angry. I've been angry since we were thirteen — when the coach picked you first, when everyone called you the prodigy and called me 'the other one'."},
   xB("sad","…When you were sick at fifteen and they made you train anyway, I saw it and said nothing. I'm sorry, Petchara. I've wanted to say that for five years."),
   xN("Petchara is quiet for a long time, then laughs softly."),
   {n:"npc",who:"Petchara",t:"I envied you for five years… but the day you walked out of the camp, I realised you never had a single friend. At least I had trainees to run with."},
   {n:"nar",t:"They both turn to look at you.",choice:[
    {t:"\"It's not too late to start being friends now\"",fx:G2=>add(G2,"prod_B","bond",4),then:[{n:"npc",who:"Petchara",t:"…Friends who fight each other twice a year."},xB("happy","Fight all out every time, and eat porridge together afterwards.")]},
    {t:"Hand them a rope each and step back",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("Golden Tiger's two prodigies skip rope side by side without a word. Their ropes slowly fall into the same rhythm, with nobody counting."),xB("happy","…Five hundred. You still skip a little faster than me.")]}]},
   {n:"npc",who:"Petchara",t:won?"Come see the trainees at the camp some Sunday. There are rest days there now — I wrote the sign myself.":"If that place can change one day, I want you to come and see… but I have to get to training now. Coach is timing me."},
   xB("happy","Item nine in my notebook, 'Apologise to Petchara'… crossed out.")];}},
 {bg:"food",steps:G=>[xN("A Buddhist holy day; the porridge shop is closed. Baiyok's grandmother opens an old wooden chest from under her bed in front of you both."),
   xN("Inside: a faded red prajiad, a black-and-white photo of a short-haired girl in boxing shorts, and a poster from the San Kamphaeng temple fair, 1975."),
   {n:"npc",who:"Baiyok's grandmother",t:"Back then women couldn't fight at temple fairs. I cut my hair, wore my brother's shirt and fought as 'Ai Chan'. Seventeen fights. Lost two."},
   xB("surprised","…You never told me. Thirteen years you trained me at the temple yard and you never said a word."),
   {n:"npc",who:"Baiyok's grandmother",t:"In my eighteenth fight they found out I was a woman and threw me out of the ring in front of the whole fair. That's why I never wanted you to feel that."},
   {n:"npc",who:"Baiyok's grandmother",t:"When Golden Tiger came asking for you, I thought they'd let you fight where I never could… I didn't know they'd take your Sundays too."},
   xB("sad","It's not your fault, Grandma… I got to fight on the stages you dreamed of. And now I fight under my own name too."),
   {n:"nar",t:"Grandma holds the red prajiad out to her granddaughter, then looks at you.",choice:[
    {t:"\"Will you tie it on her, Grandma?\"",fx:G=>add(G,"prod_B","bond",4),then:[xN("Grandma's hands tremble a little as she ties the prajiad around her granddaughter's arm — the same knot she tied for herself fifty years ago."),{n:"npc",who:"Baiyok's grandmother",t:"That downward elbow you finish rounds with… that one belonged to Ai Chan."}]},
    {t:"Ask to see the black-and-white photo up close",fx:G=>add(G,"prod_B","bond",4),then:[xN("The girl in the photo holds a high guard, shoulders tight — the same stance Baiyok takes every morning at the temple yard."),xB("flustered","…The high guard the Chang Phueak coach laughed at — I got it from Grandma.")]}]},
   xB("happy",yL(G,"I'll wear this prajiad in my next fight, and you have to sit with Grandma. She's coming to watch for the first time.","I'll wear this prajiad in my next fight… Grandma says she'll come and watch for the first time."))]},
 {bg:"camp_night",steps:G=>[xN("Saturday night after training, Fah drags Baiyok into the middle of the yard and turns a Bluetooth speaker up so loud Auntie Daeng shouts from the kitchen."),
   {n:"fah",f:"happy",l:"casual",t:"Today Baiyok has to dance one whole song! Fah's been waiting since the Golden Tiger fights!"},
   xB("pout","…I dance like I'm holding my guard. You said so yourself."),
   {n:"fah",f:"happy",l:"casual",t:"Then dance with your guard up! Fah's been fighting like it's dancing her whole life!"},
   xN("First song, Baiyok stands still. Second song, her shoulders move to the beat the way her feet move in the ring. Third song, Fah grabs her hands and spins her until she nearly falls."),
   xB("flustered","…At Golden Tiger, the coach made me watch your tapes every night and told me to be better than you. So I never dared look at you straight."),
   {n:"fah",f:"sad",l:"casual",t:"Fah knows… Fah was scared of you too. When we were kids Fah thought you were a robot they built to replace Fah."},
   {n:"nar",t:"Midway through the fourth song, they both turn to you.",choice:[
    {t:"Jump in and dance — worst of the three",fx:G=>{add(G,"prod_B","bond",3);add(G,"fah","bond",2);},then:[xN("Baiyok laughs so hard she has to sit on the floor. Fah films it and sends it to the whole camp."),xB("happy","…You dance like someone who just took a kick to the ribs.")]},
    {t:"\"You two are more alike than you think\"",fx:G=>{add(G,"prod_B","bond",3);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"Alike how?! Fah's prettier!"},xB("happy","…In that we both fought so somebody would see us. And now somebody does, for both of us.")]}]},
   xB("happy","Fah… next time in the ring, let's use our names. No more 'Sirichai' and 'Golden Tiger'."),
   {n:"fah",f:"happy",l:"casual",t:"Baiyok! Starting right now! Baiyok, Baiyok, Baiyok!"}]},
 {bg:"river_dawn",steps:G=>[xN("Five a.m. on a Sunday. Four kids stand in line at the riverside temple yard. Khao Pun is at the front, holding Baiyok's old skipping rope."),
   xN("Baiyok has no whistle, no stopwatch — just a little notebook and a pencil."),
   xB("happy","Today everyone skips as much as they want. If you're tired, sit down. I'll count for everyone and write it in my notebook."),
   xN("Khao Pun manages a hundred and twenty skips. The smallest boy gets nine and sits down crying. Baiyok sits beside him and writes the biggest number nine on the page."),
   xB("flustered","…Grandma counted for me when I was seven. You counted for me at twenty. Now it's my turn to count for someone else."),
   xN("A local reporter out on a morning run asks what this camp is called and what style it teaches."),
   xB("pout","It's not a camp… it's temple-yard boxing. Grandma's elbows, the Mae Rim master's clinch, the Chang Phueak gym's jab, a friend's spinning kick."),
   {n:"nar",t:"Baiyok turns to you, waiting for you to say something.",choice:[
    {t:"\"Put up a sign: 'Sunday Temple Yard — No Whistles'\"",fx:G=>{add(G,"prod_B","bond",5);(G.flags=G.flags||{}).ybClass=1;},then:[xB("happy","…I'll write the sign myself. Neat handwriting, so Grandma can read it."),xN("The four kids shout the name together, and every pigeon in the temple takes off at once.")]},
    {t:"\"Sirichai Camp will send gloves and pads every month\"",fx:G=>{add(G,"prod_B","bond",5);G.rep=(G.rep||0)+2;(G.flags=G.flags||{}).ybClass=1;},then:[xB("happy","…Don't put the camp's name on it. Kids should have a place that doesn't belong to anyone."),xN("The next month, people in the neighbourhood start mentioning Sunday Temple Yard and Sirichai Camp in the same breath (Reputation +2)")]}]},
   xB("happy",yL(G,"The last line on my wish-list page, written last night: 'Sleep in one day.' …Haven't managed it yet.","The last line on my wish-list page, written last night: 'Sleep in one day.' …Can't yet. My eyes open at five on their own.")),
   xN("(All seven chapters of Baiyok's story are complete)")]}];
YB_MS.forEach((M,k)=>EVENTS.push({id:"yb_ms_"+k,look:"casual",bg:M.bg,pri:24,
  when:G=>ybOK(G)&&ybFree(G)&&(ybL(G)||(ybF(G).bond||0)>=60)&&ybGap(G)&&absWeek(G)-(G.ybMsAbs??-99)>=7&&
   (k===0?absWeek(G)-((G.xl&&G.xl.prod_B&&G.xl.prod_B.open)||0)>=10:!!G.seen["yb_ms_"+(k-1)])&&(k!==5||(inCamp(G,"fah")&&!isAway(G,"fah"))),
  steps:[{fx:G=>{G.ybMsAbs=absWeek(G);ybMark(G);}},{inject:G=>M.steps(G)},{inject:G=>ybBond(G,3)}]}));

/* ---------- four festivals and three anniversaries once she is yours ---------- */
const YB_FEST=[
 ["sports",25,"sportsday",G=>[xN("The district sports day is over. Baiyok stands looking at the colour flags still planted in the field for an unusually long time."),
   xB("pout","I never had a sports day. When I was a kid, that day at school was always a day Golden Tiger took me to fight out of town."),
   {n:"nar",t:"The field is empty. The three-legged-race ropes are still piled by a tent.",choice:[
    {t:"Tie your leg to hers and run three-legged across the field",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("On the third step you both tumble over. By the tenth she's counting 'left, right' all the way to a finish line nobody drew."),xB("happy","…First place. Our team. There were no other teams, but first place.")]},
    {t:"Buy her a small sky-blue flag",fx:G2=>add(G2,"prod_B","bond",4),then:[xB("flustered","…Sky blue. The colour I only just found out I like."),xN("She tucks the flag into her glove bag and doesn't take it out for the rest of the year.")]}]}]],
 ["loy",27,"loy_night",G=>[xN("The full moon of the twelfth month. The Ping riverbank glows with krathongs. Baiyok folds banana leaves petal by petal, the way Grandma taught her."),
   xB("happy","Grandma says you have to put something of your own in it and let the river take it."),
   xN("She takes an old black hair tie from her bag — the one she wore in every fight at Golden Tiger — and sets it in the middle of the krathong."),
   {n:"nar",t:"What will you float with it?",choice:[
    {t:"A scrap of paper that says 'May she have a Sunday every week'",fx:G2=>add(G2,"prod_B","bond",4),then:[xB("flustered","…You made a wish for me, not for yourself."),xB("happy","Then I'll wish for you instead. Don't ask what.")]},
    {t:"Float one krathong together, both holding its edge",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("The krathong drifts slowly away, the black hair tie vanishing under the candlelight."),xB("happy","…Lighter now. I didn't know it was that heavy.")]}]}]],
 ["newyear",33,"newyear",G=>[xN("New Year's Eve. The yard outside the camp counts down loudly. Baiyok stands beside you, lips silently counting along."),
   xB("pout","For seven years, I went to bed at nine on this night, because there was training at five on New Year's morning."),
   xB("flustered","I usually only count down before the bell… counting down to a day off isn't bad."),
   {n:"nar",t:"Three… two… one…",choice:[
    {t:"Hold her hand as the fireworks burst",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("Her hand is ice-cold, but it squeezes back harder than it grips a glove."),xB("happy","…Happy New Year. This year I'll fill a whole page of things I want to do.")]},
    {t:"\"Let me keep counting for you this year\"",fx:G2=>add(G2,"prod_B","bond",4),then:[xB("flustered","…Three hundred and sixty-five days. Can you count that many?"),xB("happy","Don't answer. I'll count for you too.")]}]}]],
 ["songkran",48,"songkran",G=>[xN("Songkran. Baiyok takes you to Grandma's house early. A small silver bowl of Thai scented water waits on the table."),
   xB("happy","We pour water for Grandma first, then go play… I've never played Songkran. At my old camp this was a closed-door training day."),
   xN("Grandma sprinkles water back over you both and gives a blessing so long the scented water runs out."),
   {n:"npc",who:"Baiyok's grandmother",t:"May my granddaughter always have someone to lean on when she's tired. And may that someone never get so tired they forget to lean on her too."},
   {n:"nar",t:"Out front, Khao Pun and the temple-yard kids are already waiting with water guns.",choice:[
    {t:"Stand in front of Baiyok as a shield",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("You're drenched in three seconds. Baiyok laughs so hard she has to hold your shoulder."),xB("happy","…Thanks. My turn now."),xN("She fires back with perfect aim. The kids flee screaming down the whole lane.")]},
    {t:"Hand her a bowl of water and run in together",fx:G2=>add(G2,"prod_B","bond",4),then:[xN("Baiyok splashes water for the first time in her life — at Khao Pun — then stands still, waiting to see if the kid will be angry."),xN("Khao Pun shrieks with laughter and splashes back. Baiyok laughs too, soaked through.")]}]}]]];
YB_FEST.forEach(([k,wk,bg,S])=>EVENTS.push({id:"yb_fest_"+k,annual:true,look:"casual",bg,pri:29,
  when:G=>ybL(G)&&!G.harem&&!isAway(G,"prod_B")&&absWeek(G)-G.xlov.prod_B>=3&&G.week>=wk&&G.week<=wk+2&&ybGap(G),
  steps:[{fx:ybMark},{inject:G=>S(G)},{inject:G=>ybBond(G,2)}]}));
const YB_ANNIV=[
 [13,"river_dawn",G=>[xN("Exactly three months after Baiyok said yes, she hands you a ring ticket — from her first fight against Sirichai Camp."),
   xN("On the back are three lines of handwriting. The top one, most faded: 'Lost, must fix' · middle: 'Fun' · bottom, the ink still fresh: 'Three months'"),
   xB("flustered","I didn't know what you give for an anniversary. Grandma said give the most important thing… this is the most important thing in the box."),
   xB("happy","Keep it. If you lose it, I'll know. I count my tickets every day.")]],
 [26,"food",G=>[xN("Half a year together. Baiyok borrows Grandma's shop kitchen for the afternoon and makes a whole pot of fish porridge herself. Grandma is ordered to sit still."),
   xB("pout","The first was salty, the second bland, the seventh Grandma called passable… this is the thirteenth."),
   {n:"nar",t:"How does it taste?",choice:[
    {t:"\"Exactly like Grandma's\"",fx:G2=>add(G2,"prod_B","bond",3),then:[xB("pout","…Liar. I used twice as much ginger as Grandma."),xB("flustered","I put in a lot because you like ginger. I wrote it in my notebook in the first month.")]},
    {t:"\"Not like Grandma's. It's yours, and to me it's better.\"",fx:G2=>add(G2,"prod_B","bond",4),then:[{n:"npc",who:"Baiyok's grandmother",t:"(from the back of the shop) Grandma heard that!"},xB("happy","…Grandma's not angry. She's smiling.")]}]}]],
 [52,"river_dawn",G=>[xN("One year. Five a.m. at the temple yard, Baiyok hands you a new notebook with a sky-blue cover. Not a kick log."),
   xN("Every page holds only dates and short lines, one per day: 'Ate porridge together' · 'You miscounted my kicks twice' · 'Rain, sheltered in the car' · 'Missed you, didn't say'"),
   xB("happy","Three hundred and sixty-five lines. I counted every day, and not one of them says 300 / 300."),
   xB("flustered","This one's for you. I've already bought the next one… write the first line for me."),
   {n:"nar",t:"What will you write on the first line?",choice:[
    {t:"\"Year two: begun\"",fx:G2=>add(G2,"prod_B","bond",4),then:[xB("happy","…Short. Like something I'd write. Good.")]},
    {t:"\"See the sea together\" — and circle a date",fx:G2=>{add(G2,"prod_B","bond",5);},then:[xB("flustered","…Item seven on my wish page. You remembered."),xB("happy","I'll buy new sandals. I've worn the old ones for five years.")]}]}]]];
YB_ANNIV.forEach(([n,bg,S])=>EVENTS.push({id:"yb_ann_"+n,look:"casual",bg,pri:31,
  when:G=>ybL(G)&&!isAway(G,"prod_B")&&absWeek(G)-G.xlov.prod_B>=n&&absWeek(G)-G.xlov.prod_B<=n+6&&ybGap(G),
  steps:[{fx:ybMark},{inject:G=>S(G)},{inject:G=>ybBond(G,3)}]}));

/* ---------- five more cards (hidden like her others until she has opened up) ---------- */
Object.assign(CARDS,{
 xl_by_n2:{c:"prod_B",xl:1,r:"N",t:"Ice Cream Before the Fight",hint:"Read Baiyok's first chapter",bg:"market",need:G=>!!G.seen.yb_ms_0,steps:[
  xN("The coconut ice-cream stand outside the stadium, two hours before her fight. Baiyok holds the cup in both hands like a trophy."),xB("pout","…Everyone at the stadium is looking at me. They must think I'm a crazy fighter."),xB("happy","Item one in the notebook — crossed out. Ten times better than I thought.")]},
 xl_by_r2:{c:"prod_B",xl:1,r:"R",t:"Chang Phueak Beginner",hint:"Watch Baiyok guest-train at the boxing gym",bg:"gymdusk",need:G=>!!G.seen.yb_ms_1,steps:[
  xN("The member board at the Chang Phueak boxing gym. The newest name is in marker: 'Baiyok — beginner'"),xB("flustered","The coach wrote it. I asked him to write 'beginner', not 'prodigy'."),xB("happy","…'Beginner' feels so much lighter.")]},
 xl_by_r3:{c:"prod_B",xl:1,r:"R",t:"Ai Chan's Prajiad",hint:"Hear the story of Baiyok's grandmother's boxing",bg:"food",need:G=>!!G.seen.yb_ms_4,steps:[
  xN("A faded red prajiad tied around her upper arm, in the tight old knot Grandma tied."),xB("happy","Fifty years ago it was on Grandma's arm, in fights where nobody knew she was a woman."),xB("pout","…Now everyone knows. I fight under my own name. So does Grandma.")]},
 xl_by_sr2:{c:"prod_B",xl:1,r:"SR",t:"Two Prodigies",hint:"Baiyok and Petchara make peace",bg:"river_dawn",need:G=>!!G.seen.yb_ms_3,steps:[
  xN("The temple yard at dawn. Two skipping ropes swing to one rhythm, white and black kit an arm's length apart."),{n:"npc",who:"Petchara",t:"Five years standing side by side in photos, and today we finally skipped rope together."},xB("happy","…Next year we'll fight each other, and eat rice porridge together afterwards.")]},
 xl_by_ssr2:{rev:1,c:"prod_B",xl:1,r:"SSR",t:"The One Who Counts",hint:"Baiyok's last chapter — Sunday Temple Yard",bg:"river_dawn",need:G=>!!G.seen.yb_ms_6,steps:[
  xN("A small wooden sign hangs from the tamarind branch, the handwriting as neat as print: 'Sunday Temple Yard — No Whistles'"),xN("Under the sign, Baiyok squats with her little notebook, counting skips for four children one at a time."),
  xB("happy","Grandma counted for me. You counted for me… today I can count for someone else."),xB("flustered","Don't take a picture while I'm smiling… you already did? Then send it to Grandma too."),
  xN("The fourth child trips on the rope at number nine and looks about to cry."),xB("happy","Nine. …Better than me when I started. I got three."),{choice:[{t:"“Really three?”",then:[xB("flustered","…Twenty-two. Don't tell the children.")]},{t:"Join the queue and jump with the children",then:[xN("You manage six. All four children clap politely."),xB("happy","Six. Noted.")]}]},xN("There are five names on that page. The last one is yours. Beside it she has written: “Needs practice.”")]}});

/* ---------- her own voice in the live-sale minigame once she trains with us ---------- */
if(typeof LIVE_VOICE!=="undefined")LIVE_VOICE.prod_B={greet:["h|…Baiyok, Sirichai Camp. Today I'm selling, not fighting.","s|Is the camera on…? Hello. I'm not good at talking, but I'll try.","h|Nobody watches a live at five a.m.? Then we start now."],
 idle:["h|I trained in this {I}. Three hundred kicks and it didn't tear.","s|…Manager, you're making a nervous face behind the camera. I can see it.","h|Whoever just joined — I'm counting. Thirty-seven now.","h|Grandma says good things don't need many words… so I should be great at this."],
 meh:["d|…I don't know that one. Sorry.","d|Skip. I'll ask Rin and come back with the answer.","d|(stares at the camera) …Mm."],og:["h|Sold out. Thank you, everyone… Grandma's watching too. She says thanks.","h|That was fun. I didn't count the time at all."],
 ob:["d|Didn't sell… that's fine. I've lost plenty. Next time I fix it.","d|…Today isn't our day. That's what Grandma says."],
 r:{price:{g:["h|I already knocked the price down. It can't go lower."]},order:{g:["h|Written down. My handwriting is neat. It won't go to the wrong place."]},hype:{g:["h|(kicks the bag behind the camera three times) Like that."]},fan:{g:["s|…Thanks. I read every comment."]},
  troll:{g:["h|Thanks for watching. Want to train at the temple yard at five a.m.?"],b:["a|…Not answering. I'd rather go train."]},pet:{g:["s|…Cute. (stares for a very long time)"]},food:{g:["h|Grandma's rice porridge, by the Mae Kha canal. The best."]},dare:{g:["s|…Meow. No recording."]}}};
if(typeof LIVE_HOST!=="undefined")LIVE_HOST.prod_B="Few words, straight answers · no special bonus";

/* v1.91.444 (Man): Baiyok was always second and always the backup — Ploy's spare at Golden Tiger, second on every school sports day —
   so copying came easily and she stopped thinking she was any good. The manager tells her she has been really good all along.
   Deeper in, she paints: she sees every fighter as a colour and herself as plain water. */
EVENTS.push(
 {id:"ybk_hint",look:"casual",bg:"camp",pri:22,when:G=>ybOK(G)&&(ybF(G).bond||0)>=12&&ybGap(G),steps:[{fx:ybMark},
  xN("Baiyok drops by in the afternoon and watches Kati kick pads for five minutes without a word."),
  xN("Then she kicks the next pad once, exactly like Kati, from the hip angle to the breath. Nobody in camp looks over except you."),
  xB("pout","I've got Kati's kick now."),
  {n:"nar",t:"What do you say?",choice:[{t:"\"That was spot on. What does a Baiyok kick look like?\"",fx:G=>{add(G,"prod_B","bond",2);},then:[xB("surprised","…I don't know. Nobody's ever asked.")]},{t:"\"You've got sharp eyes.\"",fx:G=>{add(G,"prod_B","bond",1);},then:[xB("happy","Sharp eyes. …That one I'll accept.")]}]},
  xN("Before she leaves you see her sketching in the little notebook. Not numbers: a line drawing of a kicking foot. Then she snaps it shut."),
  xB("flustered","…It's nothing."),
  {inject:G=>ybBond(G,2)}]},
 {id:"ybk_second",look:"casual",bg:"fair_ring",pri:28,when:G=>ybOK(G)&&!!G.seen.ybk_hint&&!!G.seen["xlh_prod_B_0"]&&(ybF(G).bond||0)>=50&&!!((G.chatSeen||{}).prod_B||[]).includes("yb_second")&&ybGap(G),steps:[{fx:ybMark},
  xN("Saturday night at the temple fair. Baiyok wins by knockout in round two with a teep the whole crowd recognises: Ploy's teep."),
  {n:"npc",who:"Ringside fan",t:"That's Ploy to a T! Where's the real Ploy got to?"},
  {n:"npc",who:"Local reporter",t:"Baiyok, how does it feel when people say you fight just like Ploy of Sirichai?"},
  xB("happy","…Glad. Ploy's good."),
  xN("Backstage she unwraps her hands slowly. Nobody asks for a photo. Nobody mentions the third kick, the one she came up with herself, that almost ended it in round one."),
  xB("pout","I'm used to it. Three years as Ploy's backup at Golden Tiger. Six years second at school. People only look at first."),
  xB("sad","They called me a genius. They meant a genius at copying. So I copied until it was a habit. Everyone else's always looked worth more than mine."),
  xB("pout","…It's fine. I think this is good enough."),
  {n:"nar",t:"Baiyok rolls her wraps up neatly, like every night.",choice:[{t:"\"Baiyok, you've been really, really good all along.\"",fx:G=>{add(G,"prod_B","bond",4);(G.flags=G.flags||{}).ybSeen=1;},then:[xN("The hands rolling the wrap stop halfway."),xB("surprised","…Can you say that again?"),xN("You say it again, slowly. Baiyok bows her head until her hair hides her eyes. Her shoulders shake once."),xB("sad","Not good like Ploy. Not good for a runner-up. …Just good."),xB("flustered","I didn't even know I was waiting for someone to say that. Just once."),xN("She opens the notebook and writes one line on a blank page: 'I'm good (someone said so).' Then she crosses out the part in brackets.")]},{t:"\"Second's not bad. Don't overthink it.\"",fx:G=>{add(G,"prod_B","bond",1);(G.flags=G.flags||{}).ybSecondCold=1;},then:[xB("pout","…Right. Everyone says that."),xN("She smiles at you, the smile she gives reporters, and walks out alone.")]}]},
  xN("On the way out a boy runs up for an autograph, holding a poster with a tiny photo of Baiyok in the bottom corner."),
  xB("happy","…Sign by my picture. Right there."),
  {inject:G=>ybBond(G,3)}]},
 {id:"ybk_water",look:"casual",bg:"food",pri:28,when:G=>ybOK(G)&&!!G.seen.ybk_second&&!!(G.seen&&G.seen.yb_paint)&&(ybF(G).bond||0)>=70&&ybGap(G),steps:[{fx:ybMark},
  xN("A holy day; Grandma's rice-soup shop is shut. Baiyok spreads paper on the wooden table out back: a watercolour palette, a glass of plain water, and the little notebook open at the back."),
  xB("pout","You have to be really close for me to tell this. …I see fighters as colours."),
  xN("She turns the pages one by one. Kati is the red-orange of an ember that won't go out. Mali is pink with a razor-sharp gold edge. Rin is a cool blue that burns hot in the middle like a gas flame. Ploy is deep green, a forest at dawn. Fah is orange and black with lightning across it."),
  xB("sad","Mine's like plain water. No colour. Because I don't have one, I see everyone else's more clearly than anyone, and I can put on anyone easily."),
  xB("pout","Sometimes I wonder where someone with no colour belongs in the picture."),
  {n:"nar",t:"Baiyok sets her brush down beside the glass of water.",choice:[{t:"\"No colour, but you can't do without it if the picture's going to be whole.\"",fx:G=>{add(G,"prod_B","bond",4);(G.flags=G.flags||{}).ybWater=1;},then:[xN("You point at the glass. Every colour on the paper had to touch water first. Without water it's just a hard cake in the palette."),xB("surprised","…I've used a glass like this for ten years. I never thought of it being in every picture.")]},{t:"\"Only clear water catches the light. You've got a light of your own.\"",fx:G=>{add(G,"prod_B","bond",4);(G.flags=G.flags||{}).ybWater=1;},then:[xN("Afternoon sun passes through the glass and throws a trembling ring of light onto the blank paper."),xB("flustered","…I didn't paint that bit. It's the prettiest thing on the page.")]}]},
  xB("happy","Next page I'll paint the whole camp together. …And I won't forget to put myself in the middle."),
  {inject:G=>G.flags&&G.flags.ybSecondCold?[xN("Baiyok speaks quietly while rinsing her brush."),xB("pout","At the fair you said second's not bad. I was angry for three days."),xB("happy","Today I know what you really meant. …But next time, you can just say I'm good.")]:[]},
  xN("(For the first time, Baiyok paints the water into the middle of the picture.)"),
  {inject:G=>ybBond(G,3)}]});
/* v1.91.446: a second way back if the knot went wrong */
EVENTS.push(
 {id:"ybk_second2",look:"casual",bg:"gymdusk",pri:2,when:G=>ybOK(G)&&!!(G.flags&&G.flags.ybSecondCold)&&!!G.seen.ybk_second&&ybGap(G)&&gameWeek(G)-((G.seenAbs||{}).ybk_second||0)>=4,steps:[
  {fx:ybMark},
  {n:"nar",t:"Baiyok wins again with an elbow of her own invention. The crowd still shouts Ploy's name."},
  xB("pout","At the fair you said second's not bad. …What about today?"),
  {n:"nar",t:"Baiyok waits for your answer.",choice:[{t:"\"I was wrong. You've been really, really good all along, Baiyok.\"",fx:G=>{(G.flags=G.flags||{}).ybSecondCold=0;G.flags.ybSeen=1;add(G,"prod_B","bond",4);},then:[xB("flustered","…I've waited my whole life for that. And another month from you.")]},{t:"\"That elbow wasn't like anyone's. It was all yours.\"",fx:G=>{(G.flags=G.flags||{}).ybSecondCold=0;G.flags.ybSeen=1;add(G,"prod_B","bond",4);},then:[xB("happy","…Someone saw. I'm writing it in the notebook: 'Baiyok's elbow.'")]}]}]});
