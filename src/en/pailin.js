/* v1.91.238 (Man): Pailin gets as much to say as Baiyok — twenty more chats, two more heart scenes, seven chapters of her own
   (for a lover, or a close friend at closeness 60), four festivals and three anniversaries once she is yours, five more cards.
   She stays head of Vector in Bangkok, so her scenes are visits, calls and trips.
   Her arc: the sister who left Korat but kept Ploy's training log, makes it right with Mesa, finds out why her father's watch runs
   two minutes slow, tells Ploy at Khao Yai, goes home to Pak Chong, lets Night and Vega choose their own fights, and opens the
   small room in Chiang Mai she rented months ago — a clinic where the fighter owns her own numbers. */
const plF=G=>G.F.pailin;
const plL=G=>typeof xlLov==="function"&&xlLov(G,"pailin");
const pL=(G,a,b)=>plL(G)?a:b;
const plOK=G=>typeof xlOn==="function"&&xlOn(G,"pailin")&&!isAway(G,"pailin");
const plGap=G=>gameWeek(G)-(G.xlHeartAbs??-99)>=2;
const plMark=G=>{G.xlHeartAbs=gameWeek(G);};
const plBond=(G,n)=>{add(G,"pailin","bond",n);return [{n:"nar",t:`Closeness with Pailin +${n}`}];};
const plNpc=(who,t)=>({n:"npc",who,t});

/* ---------- twenty more chats ---------- */
CHAT.pailin.push(
 {id:"pl_sheet",x:[
  ["The oldest file on my computer is called 'ploy_training.xls.' I started it at nineteen.",[["What did you record?",2,"…Pulse after hill runs, weight, hours of sleep. Every day Mum called and told me."],["Spreadsheets at nineteen?",1,"I've used them since fifteen. This is just the file I never deleted."],["Does Ploy know?",1,"No. And she doesn't need to."]]],
  ["When I went to Bangkok to study, Ploy was twelve. I thought if I kept the data, it would be like still being home.",[["Did it help?",2,"…No. The numbers never told me when she cried."],["You've always worried about her",1,"Worried in a way she couldn't see. Which isn't very useful."],["Going to study wasn't wrong",1,"I know. But knowing doesn't stop the feeling."]]],
  ["The last row is dated five years ago. I stopped because I couldn't stand looking at numbers I wasn't part of.",[["Try opening a new row",2,"…Today's data: Ploy won on points, ate omelette rice. I got it from you. Logged."],["Just delete the file",0,"I can't. It's the only thing I did for my sister back then."],["I get it",1,"Thank you"]]]]},
 {id:"pl_mesa",x:[
  ["Mesa was one of Vector's A-division fighters. I cut her name because of a knee test.",[["Is she still hurt?",2,"…Her knee healed long ago. But her name never went back on the roster."],["Was the test wrong?",1,"The result was right. But I never once asked her if she wanted to rest."],["Rules are rules",0,"…I said exactly that sentence to her."]]],
  ["Mesa scouts for me now. Best in the team, and she's never mentioned it.",[["Talk to her directly once",2,"…I've drafted three apologies. Haven't sent any."],["She's probably forgotten",0,"Mesa isn't one to forget. She keeps better notes than I do."],["You're giving her a chance",1,"Or I gave her a job so I wouldn't have to apologise. I'm not sure."]]],
  ["Mesa asked for Friday off. I approved it without asking why. The whole team was stunned.",[["Good",2,"…I'll start with small things like this."],["Why were they shocked?",1,"Normally I ask for three reasons and one document."],["Others will want leave too",0,"Then let them. Rested people come back working better. The data says so."]]]]},
 {id:"pl_kids",x:[
  ["Night and Vega want to choose their own opponents next month. Night handed me a two-page handwritten letter.",[["Have you finished reading it?",2,"Three times. Four spelling mistakes on page two, but not one flaw in the reasoning."],["Let them choose",1,"I want to say yes right away. But I'm still scared."],["Kids can't choose yet",0,"I said the same at your age… and I was wrong."]]],
  ["Vega asked why my lab has no windows. I couldn't answer.",[["So you don't get distracted?",1,"That was the answer when we designed it. Now it sounds strange."],["Put in a window",2,"…I've called the contractor. Vega asked for one that looks out on a tree."],["Windows are expensive",0,"Not as expensive as a team that doesn't want to come to work."]]],
  ["Night won, then looked to the corner for me before looking at the referee. I've never seen anyone do that for me.",[["She trusts you",2,"…Or she's scared I'll log something wrong. I want to believe the first one."],["Young fighters do that",1,"Yes. But I've never been the one people look for."],["Good that she won",0,"It is"]]]]},
 {id:"pl_coffee",x:[
  ["The doctor told me to cut from five coffees to two. I tried to negotiate three and a half.",[["Did the doctor agree?",1,"The doctor says I'm the first patient to negotiate with a graph."],["Two means two",2,"…Fine. My third will be tea, and I'll count it as zero point five."],["Five cups isn't much",0,"It is. My hand's shaking as I type this."]]],
  ["I had my second cup at ten. The whole rest of the day without coffee. I don't know how to plan my life.",[["Go for a walk instead",2,"I walked round the building three times. Found two cats I never knew lived here."],["Sneak another one",0,"…I log every cup. I can't sneak one."],["You can do it, I believe in you",1,"Thank you. I'll use that faith instead of caffeine."]]],
  ["The lab team bought me a tea maker with a label: 'Head only. No coffee.'",[["Your team's sweet",1,"Sweet in a fault-finding way. They also log how many times I walk past the coffee machine."],["Is the tea good?",2,"Oolong from Chiang Mai… I picked it for reasons unrelated to taste."],["They care about you",1,"I'm learning to accept it without arguing."]]]]},
 {id:"pl_mom",x:[
  ["Mum calls every Sunday at six p.m. and asks the same three questions: eaten yet, what time did you sleep, how's Ploy.",[["What do you tell her?",2,"First one, lie. Second one, lie. Third one, true — because you told me."],["Your mum loves both her daughters",1,"I know. Mum just doesn't know what else to ask me."],["Only three?",0,"Three questions, ten years, never changed."]]],
  ["Today Mum asked a fourth question: 'Are you happy?' I went quiet for seven seconds.",[["What did you answer?",2,"…I said I'm starting to be. Mum cried. I don't know if that was the right answer."],["You counted seven seconds?",1,"The watch counted. I didn't mean to."],["That's a hard question",1,"Harder than my thesis."]]],
  ["Mum asks how spicy you can take Korat noodles. She'll send some with me next time.",[["As spicy as she likes",1,"Mum will believe you. I've warned you."],["Medium spicy, and thank her for me",2,"…Mum says people who say thank you before eating were raised well. She likes you already."],["Don't go to any trouble",0,"Mum didn't ask if it was trouble."]]]]},
 {id:"pl_dad",x:[
  ["Dad retired from coaching and grows mangoes in Pak Chong. He says trees don't argue.",[["Does he like it?",2,"Dad sends a mango photo every morning. No message, just the photo. That means he loves it."],["Trees can be stubborn",1,"Dad says that too. Tree number three still won't fruit."],["Sounds boring",0,"For you. For Dad it's heaven."]]],
  ["Dad's never said he's proud of me. He only says 'Pailin thinks too much.'",[["That's his way of praising you",2,"…I only figured that out last year, at thirty."],["You do think a lot",1,"Thank you for confirming the data."],["Your dad's tough.",0,"Dad isn't hard. He just can't talk."]]],
  ["Dad sent ten mangoes to the lab. On the box: 'Share with whoever makes Pailin come home more often.'",[["I'll take two",2,"…Dad already wrote a two under the box lid. He knew before I did."],["Who does he mean?",1,"The team asked that too. I said the airline."],["What kind of mango?",0,"Nam Dok Mai. Not the point."]]]]},
 {id:"pl_battery",x:[
  ["My heart-rate watch died mid-meeting. I feel like I forgot to put on shoes.",[["Try a day without measuring",2,"…A whole day? I'll try until noon first."],["You've got two others",1,"One counts steps, one is Dad's, two minutes slow. No help at all."],["Charge it",0,"The charger's at my condo. I miscalculated."]]],
  ["It's noon. I don't know my heart rate, but I know the khao man gai downstairs is better than I thought.",[["Because you weren't looking at your wrist",2,"…Possibly. I saw the vendor's face for the first time in two years."],["How good?",1,"Eight out of ten. No instruments. Tongue only."],["Charge it now",0,"Not yet. I want to see what the afternoon is like."]]],
  ["Half-day experiment result: slightly less stressed. No evidence… only a feeling.",[["Feelings are data too",2,"…I'm using that sentence in my research. Without your name."],["Do it again tomorrow",1,"Sunday. I don't dare on a weekday yet."],["Luck, maybe",0,"I'm afraid of that too."]]]]},
 {id:"pl_flight",x:[
  ["Seat 12A, the Friday evening flight, Bangkok–Chiang Mai. I book the same seat every time.",[["Why 12A?",2,"The wing doesn't block the view of Doi Suthep when we land. I've tried every row."],["Weren't you bored?",1,"No. The same seat means I don't have to think."],["The bus is cheaper",0,"Ten hours. I only get two days there."]]],
  ["The cabin crew know me now. Today they brought water before I asked.",[["That means you fly a lot",2,"Seventeen trips this year. I still don't dare add up the fares."],["Good service",1,"Good. But I'm a little embarrassed."],["Try another airline?",0,"Why?"]]],
  ["The flight's delayed again. I'm waiting at gate nine, opening my work files and closing them, opening and closing.",[["Let's talk on the phone until you board",2,"…All right. But if they call boarding mid-sentence, don't be upset."],["Read a book",1,"I brought one. The same book I haven't finished in three months."],["Take a nap",0,"I can't sleep in airports. Personal data."]]]]},
 {id:"pl_paper",x:[
  ["My study on fatigue in women fighters was rejected. The reviewer said the sample was too small.",[["How big was the sample?",1,"Twelve. That's how many women fighters in this country would agree to be measured."],["Try another journal?",1,"Sent it. Third journal. I don't give up that easily."],["Can our camp help?",2,"…Yes. If your fighters agree themselves, and every line of the data is theirs."]]],
  ["Another reviewer wrote, 'Why study women's boxing separately?' I typed four pages, then deleted down to one line.",[["What did the line say?",2,"'Because nobody has studied it before.' Short and true."],["Send the four pages",1,"I want to send it. But the reviewer isn't the one who has to change. The work is."],["You don't have to answer.",0,"I have to. Otherwise the next one will ask again."]]],
  ["I'll put every fighter's name in the acknowledgements, not a participant code.",[["That's the difference",2,"…Five years ago I used codes. P01 to P12. I couldn't even remember all their names."],["Will they agree?",1,"I asked. They all agreed. Vega wants her nickname spelled out too."],["That's not formal",0,"Then I'll make it formal."]]]]},
 {id:"pl_sleep",x:[
  ["Two a.m. I've counted two hundred and fourteen ceiling tiles.",[["Count your breaths instead",2,"…Four seconds in, six out. I know the theory. I've just never done it while someone's talking to me."],["How many tiles are there?",1,"Two hundred and sixteen. The last two are behind the wardrobe."],["Take a sleeping pill?",0,"No. I'm afraid I'd miss my seven a.m. meeting."]]],
  ["Whenever I can't sleep I put on fight tapes, and then I sleep even less.",[["Don't open them tonight",2,"…Then let's talk about anything without numbers. I'll try to listen."],["Which tapes?",1,"The fights I lost to your camp. All of them. I know the crowd noise by heart."],["Watch it to the end, then sleep",0,"It never ends. I always open the next one."]]],
  ["Last night I fell asleep at half past midnight. The last thing on my phone was a half-sent message to you.",[["What was the sentence?",2,"'Tomorrow I'll' …and then I fell asleep. I don't know what I was going to type."],["Good that you slept",1,"Good. Six full hours. Best this month."],["Why didn't you finish typing?",0,"Because I fell asleep."]]]]},
 {id:"pl_cook",x:[
  ["I can't cook. Yesterday I tried boiling eggs and got three different levels of done.",[["Three levels is great — you got to try them all",2,"…How do you see the world like that? I'm writing it down."],["Use a timer",1,"I did. The problem is the pot, not the time."],["Just eat out",0,"I've done that for ten years. I want to try."]]],
  ["Mum sent me her Korat stir-fried noodle recipe. It says 'about right' twelve times.",[["'About right' is Mum's heart",2,"…That unit isn't in the metric system. But I'll try measuring by heart."],["Call your mum and ask one by one",1,"I did. She said 'about right' another twelve times."],["Just buy them",0,"There's no Korat noodle place near my condo."]]],
  ["My first plate of noodles was salty. I ate it all and sent Mum a photo of the empty plate.",[["What did your mum say?",2,"Mum sent three crying stickers and said next time use less fish sauce — 'about right.'"],["You ate it all even though it was salty?",1,"I couldn't throw it away. I made it."],["Make some for me next time",1,"…All right. But only from attempt five onwards."]]]]},
 {id:"pl_ring",x:[
  ["There's a warm-up fight at Lumpinee next month. I've already signed up. My team doesn't know.",[["Tell your team",1,"If I tell them, someone will measure everything. Just once I want to fight without a graph."],["I'll come cheer",2,"…Sit anywhere, but not where I can see you between rounds. I'll lose focus."],["Careful not to get hurt.",1,"I'm thirty-one. I'm careful about everything already — except this."]]],
  ["My opponent is twenty and definitely faster. The data gives me a thirty-one percent chance.",[["Thirty-one isn't low",2,"…The same as my age. I'll take it as a good sign — which is not how I think at all."],["Will you withdraw?",0,"No. I don't fight for odds."],["You have more experience",1,"Experience in losing, too. Which is useful."]]],
  ["Result: lost on points. But in round three I landed three clean kicks, none of them planned.",[["Round three was really your boxing",2,"…I won't watch the tape of this one. I want to remember it the way I remember it."],["Losing is fine",1,"I know. I just wanted to hear someone say it."],["The data was right again",0,"Yes. The data's always right. So boring."]]]]},
 {id:"pl_ploy2",x:[
  ["Ploy sent me a sticker for the first time in three years. A cat giving a thumbs up. No message.",[["Did you reply?",2,"I typed seven replies and deleted them all. In the end I sent the same thumbs-up cat back."],["What does it mean?",1,"I've analysed it for twenty minutes. I think it means 'okay.'"],["It's just a sticker",0,"For Ploy, it's not 'just' anything."]]],
  ["Today Ploy actually texted. Three words: 'Sis, eaten yet?' …She used Mum's question.",[["Answer honestly",2,"…I said not yet. Ploy sent a photo of omelette rice and said, 'Then look at this for now.'"],["That's sweet",1,"Sweet. I've read it ten times."],["Say you've eaten",0,"I can lie to Mum. I can't lie to Ploy."]]],
  ["Ploy and I talk every day now. All small things. No boxing at all.",[["Small things matter most",2,"…Yes. Yesterday we talked about the dogs near Mum's house for an hour."],["You don't talk boxing at all?",1,"Not yet. We both know if we start, it'll never end."],["Good",1,"Good. Very good."]]]]},
 {id:"pl_bkk",x:[
  ["Forty minutes of Sukhumvit traffic. I got out of the taxi and ran to the lab. Beat the car.",[["You ran in heels?",1,"Sneakers. I keep heels in my bag and change in the lift."],["You run everywhere",2,"There's only one place I can't run to. Chiang Mai. I've done the maths."],["Isn't it hot?",0,"Hot. But on time."]]],
  ["Bangkok is never quiet. Twelve years and I'm still not used to it.",[["Chiang Mai isn't quiet either",1,"But quiet in a way I can hear myself."],["Do you miss Korat?",2,"…I miss the roosters at five a.m. I never thought I'd say that."],["Move here",1,"You say that a lot. I've been counting."]]],
  ["My condo is on the thirty-second floor with a river view, but I've never opened the curtains.",[["Open them one day",2,"…I opened them. The first ferry leaves at five-fifty. I only just found out."],["Why not put music on?",1,"Sun glare on the screen. A very sad reason."],["That's an expensive place",0,"It's close to the lab. That's the only reason."]]]]},
 {id:"pl_math",x:[
  ["As a kid I loved maths because the answers don't fool anyone. Wrong is wrong.",[["Boxing isn't like that",2,"Yes. So I ran to maths, and in the end I brought it back to boxing."],["Do you still like it?",1,"I do. But I'm not running to it anymore."],["I hate maths",0,"Statistics say most people hate it too. No need to feel bad."]]],
  ["Night asked me to tutor her maths for the equivalency exam. I taught for two hours and never looked at a watch.",[["You're a good teacher",2,"…Night says I explain like I'm teaching a technique, in counts. I hadn't noticed."],["Will Night pass?",1,"The exam's next week. I'm more nervous than when she fights."],["You've got enough work already",0,"Those two hours weren't work."]]],
  ["Night passed — the top maths score in the exam room. She brought me the result before she showed her mother.",[["You're the first person she wanted to tell",2,"…I've framed it on my desk. Next to Ploy's photo."],["You're both good",1,"Night did well. I just taught slowly."],["What score?",0,"Ninety-four."]]]]},
 /* when she is yours */
 {id:"pl_l4",when:plL,x:[
  ["The lab team knows I have a partner now. They've opened a betting pool on how many times I'll fly to Chiang Mai this month.",[["What's the stake?",1,"Bubble tea. Mesa bet on six trips. Best in the team."],["Tell them every week",2,"…If I tell them, Mesa wins. I don't want her winning that easily."],["Ignore them",0,"I'm the boss. I care about every bet in my lab."]]],
  ["Night asked, 'Does your partner know boxing?' I said yes, and Night looked unconvinced.",[["Send her a clip of me in the corner",2,"…Sent. Night watched and said, 'Pailin was telling the truth.' I don't know whether to be proud or annoyed."],["I only know half of it",1,"The other half you watch people, which I can't."],["It doesn't matter",0,"It does. Night will tell the whole lab."]]],
  ["I changed my laptop wallpaper from a graph to Doi Suthep. The team asked if I was ill again.",[["The one taken from 12A?",2,"…You remember the seat number too? Yes. The photo's from landing."],["Nice photo.",1,"Taken through the plane window. A bit blurry."],["Graphs are better",0,"The graphs are on the second monitor."]]]]},
 {id:"pl_l5",when:plL,x:[
  ["The lab aircon is freezing. I wore the purple silk scarf you gave me all day. Mesa says I look three levels softer.",[["How do you measure three levels?",1,"Mesa made up her own scale, one to five. I'm usually a five."],["Is it warm?",2,"Warm. Korat silk. Mum says it was woven in the same village she grew up in. You picked the right house."],["Turn up the aircon",0,"The lab equipment needs twenty degrees. I need a scarf."]]],
  ["The fountain pen you gave me — I only sign documents I agree with line by line.",[["Good rule",2,"…This month I've used it twice. The other eleven documents went back for revisions."],["The ink will last ages",1,"Very slowly. Which is good."],["Use it for all of them",0,"No. My name's engraved on it."]]],
  ["I've started keeping my boarding passes in my desk drawer. No statistics. Just keeping them.",[["Count them when it's a year",2,"…I've forbidden myself from counting before the year's up. Harder than cutting coffee."],["Why keep them?",1,"I don't know. I've never used that answer before."],["You could just photograph them",0,"Paper smells like the airport. Photos don't."]]]]},
 {id:"pl_l6",when:plL,x:[
  ["This Sunday I sat doing nothing for an hour and fifteen minutes without opening anything. New record.",[["What did you do in that time?",2,"I watched the ferries. Counted eleven… no. Didn't count. Just saw them."],["Great job",1,"Thank you. I'll try for two hours."],["Weren't you bored?",0,"Bored. Which is a feeling I haven't had in ten years."]]],
  ["If one day Vector doesn't need me, I don't know who I'd be.",[["Ploy's sister, your parents' daughter, the one who runs at five a.m.",2,"…That list is longer than I thought. Thank you."],["Vector will always need you",1,"I don't want it to be like that. A good team should work without its head."],["That's a long way off",1,"I know. But I plan everything ten years ahead."]]],
  ["Mesa says that since I got a partner, I say 'I don't know' four times as often.",[["It's fine not to know",2,"…I'm learning. It's actually lighter than I thought."],["Mesa counts that?",1,"Mesa learned from me. I created a monster."],["Does that mean worse?",0,"I don't know… oh. That's the fifth time today."]]]]},
 {id:"pl_l7",when:plL,x:[
  ["How many times have I told you 'that data hasn't been disclosed yet'? Do you remember?",[["Too many to count",1,"Nine times. I counted."],["Why do you ask?",2,"Because today I'm disclosing one item. Listen carefully."],["I don't remember",0,"Nine times."]]],
  ["Disclosed: when I asked what the variable I couldn't measure was, I knew the answer by the second month.",[["Then why didn't you say?",2,"…Because if I'd said, I'd have no excuse to get on a plane."],["What is it?",1,"You already know. I don't need to type it."],["I could guess anyway",0,"So I disclosed it for nothing, then."]]],
  ["Eight more items are still undisclosed. One at a time. No rush.",[["I can wait",2,"…The next one's on the day the fog comes down at Khao Yai. If the forecast's right."],["Tell me two",1,"No. I have a plan."],["You don't have to",0,"I want to. Don't stop me."]]]]},
 {id:"pl_l8",when:plL,x:[
  ["I had three Chiang Mai condo sites open, though I'm not planning to move. The team saw my screen.",[["Thinking of moving?",1,"No. Vector still needs me in Bangkok… but I wanted to know the prices."],["Look near the moat — good for running",2,"…I've already filtered by distance to the moat. Under five hundred metres."],["What did the team say?",0,"Mesa's opened a new betting pool."]]],
  ["Today I couldn't pick fights for my fighters because I was thinking about you mid-meeting.",[["Sorry",0,"No need to apologise. I'm just reporting."],["So how did you decide in the end?",2,"I let Night and Vega choose. It went better than when I choose."],["Focus on work",1,"I am concentrating. Just not on one thing."]]],
  ["The second-floor room in Chiang Mai — I still pay the rent every month. The treadmill's still in its plastic.",[["Tell me when it opens",2,"…You'll be the first to know. Before Ploy, even. Don't tell Ploy."],["Isn't the rent a waste?",1,"It is. I pay twelve thousand a month in rent on hope."],["Should you cancel it?",0,"No."]]]]}
);

/* ---------- two more heart scenes (closeness 35 between the first two · 85 after the third) ---------- */
EVENTS.push(
 {id:"plh_a",look:"casual",bg:"night",pri:30,when:G=>plOK(G)&&!!G.seen["xlh_pailin_0"]&&(plF(G).bond||0)>=35&&plGap(G),steps:[{fx:plMark},
  xN("Two-ten a.m. Your phone buzzes. Pailin is calling from a Bangkok hospital lobby, queue announcements in the background."),
  xP("sad","Night twisted her ankle in tonight's fight. My model said the risk was low, so I didn't stop her."),
  xP("sad","I've been going through the data since eleven, looking for where I went wrong. I still can't find it."),
  {n:"nar",t:"What do you say?",choice:[
   {t:"\"How is Night?\"",fx:G=>add(G,"pailin","bond",3),then:[xP("sad","…"),xN("The line goes quiet longer than ever before."),xP("flustered","The doctor says it's a sprain, not a fracture. Six weeks' rest. She's asleep now. Mesa's sitting with her."),xP("sad","…I've been on the phone three minutes. You're the first to ask about Night before the model. Including me.")]},
   {t:"\"Close the laptop first, then go sit by her bed\"",fx:G=>add(G,"pailin","bond",3),then:[xN("You hear a laptop lid close, then footsteps on a hospital floor."),xP("flustered","…I'm sitting now. Night is mumbling in her sleep that she wants khao man gai."),xP("happy","I'll buy it in the morning. Two packs. One for Mesa.")]}]},
  xP("happy","Thank you for picking up… the model can wait till tomorrow."),
  {inject:G=>plBond(G,3)}]},
 {id:"plh_b",look:"casual",bg:"river_dawn",pri:30,when:G=>plOK(G)&&!!G.seen["xlh_pailin_2"]&&(plF(G).bond||0)>=85&&plGap(G),steps:[{fx:plMark},
  xN("The rooftop of the Vector building at five a.m. Pailin worked all night to finish the annual report. You flew in last night as planned, but she hasn't left her office yet."),
  xN("She takes off her watches one by one and lines them up on the ledge: heart rate, step counter, the new one, and her father's."),
  xP("pout","I wear watches because I'm afraid of wasting time. My whole life I've never let a minute go to waste."),
  xP("flustered","This morning I want to try wasting time… can you tell me when it's time to go down?"),
  {n:"nar",t:"What will you reply?",choice:[
   {t:"\"No need to go down yet\"",fx:G=>add(G,"pailin","bond",4),then:[xN("Sunlight creeps up from the river to the rooftop. Neither of you says anything for a long time."),xP("happy","…I have no idea how many minutes have passed. Strange. It isn't as scary as I thought.")]},
   {t:"\"A bit longer, then rice porridge at the place downstairs\"",fx:G=>add(G,"pailin","bond",4),then:[xP("happy","That place opens at six… oh. I know the time without looking at a watch. Terrible habit."),xN("On the way down she puts every watch in her bag except her father's.")]}]},
  {inject:G=>plBond(G,3)}]});

/* ---------- seven chapters of her own (a lover, or a close friend at 60) ---------- */
const PL_MS=[
 {bg:"vector_lab",steps:G=>[xN("Nine p.m. at the Vector lab in Bangkok. Pailin puts 'ploy_training.xls' up on the big screen; the text is so small she has to zoom."),
   xP("sad","Five years of entries, and I've never shown anyone. Not even my team."),
   xN("The first row is dated fourteen years ago: 'Ploy, 12, hill run 11:40, pulse 182, ate omelette rice.' The notes column says: 'Mum says she cried in the evening, don't know why.'"),
   xN("In that same notes column, the words 'don't know' repeat on more than forty rows."),
   xP("sad","I got every number. But every time she cried, all I could write was 'don't know.'"),
   {n:"nar",t:"What do you do?",choice:[
    {t:"\"Show Ploy this file someday\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("flustered","…She'll laugh. Then she'll probably be angry I never once called myself."),xP("happy","Both of those are fair. I'll send it when I'm ready.")]},
    {t:"\"Add a new column: 'Ask Ploy myself'\"",fx:G2=>add(G2,"pailin","bond",4),then:[xN("Pailin types the new column heading slowly, then scrolls to the last row."),xP("happy","First entry in this column… I'll call tonight and ask if she's tired today.")]}]},
   xP("happy",pL(G,"I used to think this file was something I did for Ploy… really, I did it so I wouldn't have to feel guilty. Thank you for looking at it with me.","I used to think this file was something I did for Ploy… really, I did it so I wouldn't have to feel guilty."))]},
 {bg:"gymdusk",steps:G=>[xN("Vector's training room at six p.m. Everyone has gone home except Mesa, kicking a bag alone, her left knee taped."),
   plNpc("Mesa","You don't need to stand there, Pailin. I can train on my own. I'm not using the lab equipment either."),
   xP("sad","…Mesa, I've come to apologise. For cutting your name four years ago. I never asked you a single thing."),
   xN("Mesa stops kicking, one hand still on the bag, and looks at you by the door instead of at Pailin."),
   plNpc("Mesa","…You brought an outsider because you were scared I'd shout?"),
   {n:"nar",t:"Mesa is still waiting for an answer.",choice:[
    {t:"\"I came because she asked, but the apology is Pailin's alone\" — and step outside",fx:G2=>add(G2,"pailin","bond",5),then:[xN("You wait on the fire stairs for twenty minutes. Inside it's so quiet you hear only the bag swinging."),xN("When Pailin comes out, her eyes are red, but she's standing straighter than when she went in."),xP("happy","Mesa asked to fight once more. One fight, her choice. I've signed off on it.")]},
    {t:"\"I came because she was scared she couldn't get the words out, not scared of you shouting\"",fx:G2=>add(G2,"pailin","bond",4),then:[plNpc("Mesa","…You can't find the words either? I thought you could talk about anything."),xP("flustered","Not everything. I wrote this one three times and threw them all away."),plNpc("Mesa","Then say it without a draft. I'm listening.")]}]},
   plNpc("Mesa","I want one more fight. Not to get back on the roster. I just want to end it myself."),
   xP("happy","I'll watch that fight as a spectator. No tablet."),
   xP("happy",pL(G,"…Next month I'm making Mesa responsible for fighters' rights at Vector. She knows better than anyone why it matters.","…Next month I'm making Mesa responsible for fighters' rights at Vector."))]},
 {bg:"market",steps:G=>[xN("A shophouse watch-repair stall in Warorot Market. The old owner wears a loupe in one eye. Pailin lays her father's watch on the glass; it stopped three days ago."),
   xP("pout","I want it to run like before. Two minutes slow, exactly. Don't set it right."),
   plNpc("Watch repairman","…Dear, this one isn't slow from wear. Someone wound the hands back two minutes and put a rubber band on the gear so it wouldn't creep back. Done when it was new."),
   xN("Pailin goes still for so long the old man looks up."),
   xP("sad","Dad timed Ploy and me up the hill with this watch every morning. My times were always better than I really was."),
   {n:"nar",t:"What do you say?",choice:[
    {t:"\"Call your dad and ask\"",fx:G2=>add(G2,"pailin","bond",4),then:[xN("Pailin calls right there, back turned to the shop. On the other end, a man's voice says a few slow words."),xP("flustered","…Dad says, 'The eldest thinks too much. If she knew she was slow, she'd stop running.' Then he hung up to go look at his mangoes."),xP("happy","Dad read me when I was eight, without a single spreadsheet.")]},
    {t:"\"So he wanted you to keep running, not to win\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("sad","…I built a whole lab to measure as precisely as possible, but what kept me running was a wrong number."),xP("happy","I won't put this in a table. I'll just keep it.")]}]},
   plNpc("Watch repairman","Want me to set it right?"),
   xP("happy","No. Two minutes slow, same as before… and the same rubber band, if it still works."),
   xN("On the way back she wears only that watch. None of the others.")]},
 {bg:"mountain",steps:G=>[xN("Five-thirty a.m. at the Khao Yai viewpoint. The fog is so thick you can see only the wooden rail in front of you. Pailin checked ten years of weather records to pick today."),
   xP("happy","The probability of fog today was eighty-seven percent… and it came. I'm happier than when my paper got accepted."),
   xN("She takes out her phone. The screen is open on 'Ploy', her thumb hovering over the call button."),
   xP("flustered",pL(G,"I told myself I'd tell Ploy about us on a day the fog came down here, so we wouldn't have to see each other's faces clearly.","I told myself I'd call Ploy on a day the fog came down here, the place Dad ran us up.")),
   {n:"nar",t:"What do you do?",choice:[
    {t:"Stand beside her and wait until she presses it herself",fx:G2=>add(G2,"pailin","bond",4),then:[xN("Almost a minute passes before she presses call and puts it on speaker. Ploy's sleepy voice rises out of the fog."),{n:"ploy",f:"pout",l:"casual",t:"…Sis, it's five-thirty. What is it?"},
     xP("flustered",pL(G,"Ploy, I'm at Khao Yai, the spot Dad used to run us up… I'm here with your camp's manager. Not for work.","Ploy, I'm at Khao Yai, the spot Dad used to run us up. The fog's everywhere. I wanted you to see.")),
     {n:"ploy",f:"happy",l:"casual",t:pL(G,"…I've known for ages. The whole camp knows. I was just waiting to see when you'd dare say it.","…Send a photo. Next year I'm coming. You're not allowed to win.")}]},
    {t:"\"Run to the top first, then call\"",fx:G2=>add(G2,"pailin","bond",4),then:[xN("You both run the last steep stretch. Pailin overtakes you on the final bend and waits at the top, panting like a kid."),xP("happy","Eleven minutes forty. Exactly Ploy's time at twelve… by Dad's watch, which is two minutes slow."),xN("She laughs until she can't breathe, then calls Ploy while still panting.")]}]},
   xP("happy","Undisclosed data, item two: I'm more afraid of my sister than of losing every fight put together… less afraid now.")]},
 {bg:"food",steps:G=>[xN("A stilted wooden house in a Pak Chong mango orchard. Pailin's mother has laid lunch on the platform under the house: three plates of Korat noodles, one visibly spicier than the other two."),
   plNpc("Pailin's mother","That plate's for our guest. Pailin called a week ago to order it medium-spicy, no hotter."),
   xP("flustered","Mum."),
   xN("Pailin's father eats quietly at the end of the platform. He hasn't said anything since you arrived except one nod."),
   xP("sad","(whispering) Dad says fewer than twenty words a day. He's used three already — 'You've come, then.'"),
   {n:"nar",t:"After the meal her father gets up and walks into the orchard without asking anyone along.",choice:[
    {t:"Follow him and help pick mangoes",fx:G2=>add(G2,"pailin","bond",5),then:[xN("Her father hands you a basket without a word. The two of you pick mangoes tree by tree to the end of the row."),plNpc("Pailin's father","…Pailin thinks too much. Help her think a bit less."),xN("Then her father walks back to the house. That was the longest thing he said all day."),xP("happy","(on the way back) Dad said nine words to you. I counted… with me he's never gone past five.")]},
    {t:"Stay and help her mother with the dishes",fx:G2=>add(G2,"pailin","bond",4),then:[plNpc("Pailin's mother","Pailin's been calling me more since last year. Asking for recipes, asking if I'm well."),plNpc("Pailin's mother","I don't know who did it, but I'm grateful to them."),xP("flustered","Mum, just wash the dishes. Don't talk.")]}]},
   xN("As the car pulls away, her father stands out front, slowly raises one hand, and points to his own wrist where the watch used to be."),
   xP("happy","…Dad knows I took the watch to be fixed, and knows that I know. We don't need to say a word.")]},
 {bg:"ring",steps:G=>[xN("A suburban Bangkok ring. Night and Vega chose their own opponents. Pailin sits ringside with a towel and a water bottle. No tablet."),
   xP("pout","The team offered to feed opponent data into my earpiece between rounds. I said no. Tonight I'm the one holding the water."),
   xN("Round three, Night takes a body kick that rocks her. She comes back to the corner gasping and looks to Pailin like she's waiting for orders."),
   xP("sad","(turning to you) Normally I'd give numbers — output rate, weak spots… but tonight I promised no numbers. What should I say?"),
   {n:"nar",t:"Ten seconds to the bell.",choice:[
    {t:"\"Ask her how she wants to fight this round\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("flustered","Night, how do you want to fight this round?"),plNpc("Night","…I want to go inside. I think she's scared of my knees."),xP("happy","Then go in. I trust you."),xN("In round four Night drives inside and lands two full knees. The judges give her the round clearly.")]},
    {t:"\"Tell her that whatever happens, she already chose\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("happy","Night, tonight you chose everything yourself. The rest is just fight and have fun."),xN("Night smiles for the first time since she climbed in, bounces twice on her feet, and the bell rings.")]}]},
   xN("That night Night wins on points and Vega loses a close one, but both come down from the ring and hug Pailin before going to their coach."),
   xP("happy",pL(G,"One loss, one win. If I'd picked for them, the data says both would have won… but I've never been hugged after any fight before. Thank you for sitting with me.","One loss, one win. If I'd picked for them, the data says both would have won… but I've never been hugged after any fight before."))]},
 {bg:"vector_lab",steps:G=>[xN("The second-floor room of an old building in Chiang Mai. The plastic is off the treadmill; two motion-capture cameras stand by a wall where a window has just been cut."),
   xN("A cardboard sign on the door in Pailin's crisp handwriting: 'Small-camp clinic. Two days a month. Free · Every line of data belongs to the fighter.'"),
   plNpc("Mesa","The queue's full, Pailin. Two camps from Lamphun, one from Mae Hong Son, and one that walked over from the market after seeing the sign."),
   xP("flustered","I rented this room for eleven months before I dared take the plastic off. The most expensive hope I've ever paid rent on."),
   xN("The first fighter is a fourteen-year-old girl from a small camp that doesn't even own a scale. Pailin takes her pulse and prints her one result sheet."),
   xP("happy","This sheet belongs to you. Take it home. Anyone who wants to see it has to ask you first. Even me."),
   {n:"nar",t:"The girl walks out with a single sheet of paper. Pailin turns to you.",choice:[
    {t:"\"Sirichai wants to be the first client — at full price\"",fx:G2=>{add(G2,"pailin","bond",5);G2.rep=(G2.rep||0)+2;},then:[xP("happy","…You remember asking for a discount. Refused. The clinic is free for every camp, yours included."),xN("Next month, small camps in the north start mentioning the second-floor room and Sirichai in the same breath. (Reputation +2)")]},
    {t:"\"Say nothing\" and help move the queue along",fx:G2=>add(G2,"pailin","bond",5),then:[xN("All afternoon you call names from the queue, Pailin measures, Mesa explains rights. Nobody looks at a clock until the sun goes."),xP("happy","Seventeen. I didn't count. Mesa did.")]}]},
   xP("happy",pL(G,"This room won't make me move to Chiang Mai. Vector still needs me… but now I have a reason to fly up twice a month without lying to my team.","This room isn't for any one person… I just wanted that fourteen-year-old not to have to be code P01.")),
   xN("(All seven chapters of Pailin's story are complete)")]}];
PL_MS.forEach((M,k)=>EVENTS.push({id:"pl_ms_"+k,look:"casual",bg:M.bg,pri:24,
  when:G=>plOK(G)&&(plL(G)||(plF(G).bond||0)>=60)&&plGap(G)&&absWeek(G)-(G.plMsAbs??-99)>=7&&
   (k===0?absWeek(G)-((G.xl&&G.xl.pailin&&G.xl.pailin.open)||0)>=10:!!G.seen["pl_ms_"+(k-1)])&&(k!==3||!!(G.F.ploy&&G.F.ploy.met)),
  steps:[{fx:G=>{G.plMsAbs=absWeek(G);plMark(G);}},{inject:G=>M.steps(G)},{inject:G=>plBond(G,3)}]}));

/* ---------- four festivals and three anniversaries once she is yours ---------- */
const PL_FEST=[
 ["sports",25,"camp",G=>[xN("Vector's annual sports day on the field behind the building. Pailin invited you to fly down for the purple team; the whole lab staff is on yellow."),
   xP("pout","Yellow has won tug-of-war three years running, with Mesa as anchor. My analysis says we lose. But this year I have a new variable."),
   {n:"nar",t:"Tug-of-war final. The rope is taut on the centre line.",choice:[
    {t:"Pull to Pailin's count",fx:G2=>add(G2,"pailin","bond",4),then:[xN("'One, two, pull!' Pailin counts louder than anyone in the lab has ever heard. Purple drags the rope over the line on the seventh pull."),xP("happy","…I shouted. The whole lab saw. I'll have no authority left.")]},
    {t:"Secretly tell Mesa that Pailin will count to three, then pull",fx:G2=>add(G2,"pailin","bond",3),then:[xN("Yellow pulls back on two-and-a-half. Both teams collapse in a heap mid-field. Mesa laughs so hard she can't get up."),xP("pout","…You sold data to the other side."),xP("happy","I'm impressed. Next year you're on my team again — but you're not allowed to talk to Mesa.")]}]}]],
 ["loy",27,"river_night",G=>[xN("Loy Krathong at the Chao Phraya pier in front of Pailin's condo. She has bought two krathong made of bread."),
   xP("happy","Bread krathong break down fastest and the fish can eat them. I read three studies."),
   xN("She trims a fingernail into the krathong the way her mother taught her, then goes still, holding it just above the water."),
   {n:"nar",t:"What will you wish for?",choice:[
    {t:"\"I wish for one night where you don't have to calculate anything\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("flustered","…Just tonight is fine."),xN("You both let go at once. Pailin's krathong spins in front of the pier a long while before it drifts away.")]},
    {t:"Say nothing and let the krathong go together",fx:G2=>add(G2,"pailin","bond",4),then:[xN("The two krathong drift apart, then circle back and meet mid-river in an eddy."),xP("happy","The current here turns clockwise. I've always known… but tonight I won't explain it.")]}]}]],
 ["newyear",33,"camp_night",G=>[xN("New Year's Eve at Sirichai. Pailin lands at ten p.m., Vector staff badge still round her neck."),
   xP("flustered","I left the year-end review twenty minutes early. First time in my working life. Mesa closed the meeting for me."),
   xN("The camp starts counting down. Pailin looks at her father's watch on her wrist and laughs softly."),
   xP("happy","By this watch, there are still two minutes left."),
   {n:"nar",t:"Everyone shouts 'Happy New Year.'",choice:[
    {t:"\"Then let's wait two more minutes. Our own New Year\"",fx:G2=>add(G2,"pailin","bond",5),then:[xN("The whole camp is already celebrating. You and Pailin stand watching the old watch's second hand go round twice."),xP("happy","…Happy New Year. Two minutes behind everyone. The most on time I've ever been.")]},
    {t:"Pull her into the crowd with everyone",fx:G2=>add(G2,"pailin","bond",3),then:[xN("Fah hangs streamers round Pailin's neck, Mali pushes khanom khrok into her hand, and Ploy passes her a glass of orange juice without a word."),xP("flustered","…The loudest New Year since I left Korat.")]}]}]],
 ["songkran",48,"food",G=>[xN("Songkran at the mango orchard in Pak Chong. Pailin and Ploy kneel to pour water for their parents, passing the same silver bowl back and forth."),
   plNpc("Pailin's mother","This year both my daughters came home together. That's all I want. You don't need to give me anything else."),
   xN("Their father sprinkles water back on everyone, pausing on you one beat longer than the others."),
   {n:"nar",t:"Out front, Ploy is already waiting with a hose.",choice:[
    {t:"Shield Pailin",fx:G2=>add(G2,"pailin","bond",4),then:[xN("You're drenched before you can speak. Pailin laughs behind you, then grabs the hose from Ploy and fires back."),xP("happy","My aim's still good. Ploy is soaked.")]},
    {t:"Hand Pailin the bowl and step back so the sisters can play",fx:G2=>add(G2,"pailin","bond",4),then:[xN("The two sisters chase each other round the orchard with water like ten-year-olds. Their father watches from the platform, smiling wider than you've ever seen."),xP("happy","(soaked) …The last time we played like this was twenty years ago. Thank you for stepping back.")]}]}]]];
PL_FEST.forEach(([k,wk,bg,S])=>EVENTS.push({id:"pl_fest_"+k,annual:true,look:"casual",bg,pri:29,
  when:G=>plL(G)&&!G.harem&&!isAway(G,"pailin")&&absWeek(G)-G.xlov.pailin>=3&&G.week>=wk&&G.week<=wk+2&&plGap(G),
  steps:[{fx:plMark},{inject:G=>S(G)},{inject:G=>plBond(G,2)}]}));
const PL_ANNIV=[
 [13,"camp",G=>[xN("Three months after Pailin said yes, she gets out of a car at the camp gate with a three-tier tiffin carrier she hand-carried onto the plane from Bangkok."),
   xP("flustered","I didn't know what you do for three months together. I looked it up and got forty answers, so I called Mum."),
   xN("Top tier: Korat stir-fried noodles. Middle: chicken curry. Bottom: mango sticky rice from Dad's orchard. Each tier has a note in Mum's handwriting."),
   xP("happy","I made the top tier — attempt six, Mum taught me over video call… Mum made the middle and bottom. Don't tell me which tastes better."),
   {n:"nar",t:"What do you say?",choice:[
    {t:"Finish the top tier first",fx:G2=>add(G2,"pailin","bond",4),then:[xP("flustered","…No need to answer. The behavioural data is clear enough.")]},
    {t:"\"Number seven, we make together here\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("happy","Auntie Daeng's kitchen? I'll ask her permission in writing.")]}]}]],
 [26,"river_dawn",G=>[xN("Half a year together. Five-thirty a.m. at the Chiang Mai moat. Pailin warms up under a streetlight, no heart-rate watch on her wrist."),
   xP("happy","Ten kilometres. Today I have no pace target, no heart rate, no distance on a screen… I'll run at your rhythm."),
   xN("At kilometre six you slow down. Pailin doesn't pass you or jog backwards to wait — she just matches your stride."),
   {n:"nar",t:"The finish line nobody drew is at Tha Phae Gate.",choice:[
    {t:"Race the last hundred metres",fx:G2=>add(G2,"pailin","bond",3),then:[xN("Pailin wins by half a body length and raises her arms like she's won a fight."),xP("happy","…Sorry. Korat runner's instinct.")]},
    {t:"Cross the line together",fx:G2=>add(G2,"pailin","bond",4),then:[xN("You stop together in front of Tha Phae Gate. A flock of pigeons takes off."),xP("happy","I don't know how many minutes, and I don't want to… first time I've ever finished a run and not wanted to know.")]}]}]],
 [52,"cafe",G=>[xN("One year. The late-night café in Nimman, the same table as the first day she sat waiting with twenty questions."),
   xN("She sets a brown envelope on the table. Inside are boarding passes in date order, every one seat 12A."),
   xP("happy","Twenty-eight. I wouldn't let myself count until today… I've worked out what they cost in total, but I'm not telling."),
   xP("flustered","Questions four to twenty that I filed in the wrong category that day — I've got answers to all of them now. Except one."),
   {n:"nar",t:"What will you reply?",choice:[
    {t:"\"Next year, I'll fly to Bangkok half the time\"",fx:G2=>add(G2,"pailin","bond",5),then:[xP("happy","…That's the one. Question nineteen: 'If one day I'm tired of flying, will you fly to me?' Answered."),xP("flustered","Seat 12A. I'll book it for you.")]},
    {t:"\"Ask me the rest next year\"",fx:G2=>add(G2,"pailin","bond",4),then:[xP("happy","All right. I'll bring twenty new questions, every one in the wrong category from the very first."),xN("She puts the boarding passes back in the envelope, keeps out just the first one, and hands it to you.")]}]}]]];
PL_ANNIV.forEach(([n,bg,S])=>EVENTS.push({id:"pl_ann_"+n,look:"casual",bg,pri:31,
  when:G=>plL(G)&&!isAway(G,"pailin")&&absWeek(G)-G.xlov.pailin>=n&&absWeek(G)-G.xlov.pailin<=n+6&&plGap(G),
  steps:[{fx:plMark},{inject:G=>S(G)},{inject:G=>plBond(G,3)}]}));

/* ---------- five more cards (hidden like her others until she has opened up) ---------- */
Object.assign(CARDS,{
 xl_pl_n2:{c:"pailin",xl:1,r:"N",t:"ploy_training.xls",hint:"Read Pailin's first chapter",bg:"vector_lab",need:G=>!!G.seen.pl_ms_0,steps:[
  xN("The big screen in the lab. The newest column is 'Ask Ploy myself.' First entry: 'Tired? — No, but hungry.'"),xP("happy","The best data in this file. I got it by calling and asking, once.")]},
 xl_pl_r2:{c:"pailin",xl:1,r:"R",t:"Mesa's Last Fight",hint:"Pailin makes peace with Mesa",bg:"ring",need:G=>!!G.seen.pl_ms_1,steps:[
  xN("Round five. Mesa raises her arms at the final bell, not knowing the scores, not caring."),xN("Pailin sits in the crowd, no tablet, clapping until her hands go red."),plNpc("Mesa","It's over. I ended it myself.")]},
 xl_pl_r3:{c:"pailin",xl:1,r:"R",t:"Two Minutes Slow",hint:"Take Pailin's father's watch to be repaired",bg:"market",need:G=>!!G.seen.pl_ms_2,steps:[
  xN("An old watch face under a loupe. A faded little rubber band still wraps the gear where it always has."),xP("happy","Dad lied to me for twenty years with one rubber band."),xP("flustered","…I'll keep it another twenty years.")]},
 xl_pl_sr2:{c:"pailin",xl:1,r:"SR",t:"Two Sisters on the Hill",hint:"Pailin calls Ploy from Khao Yai",bg:"mountain",need:G=>!!G.seen.pl_ms_3,steps:[
  xN("A phone screen in the fog. A two-way video call: Pailin on the summit, Ploy under a blanket."),{n:"ploy",f:"happy",l:"casual",t:"Next year I'm running too. You're not allowed to time it with Dad's watch."},xP("happy","…Deal. We'll use one that's accurate.")]},
 xl_pl_ssr2:{rev:1,c:"pailin",xl:1,r:"SSR",t:"The Second-Floor Room",hint:"Pailin's last chapter — the small-camp clinic",bg:"vector_lab",need:G=>!!G.seen.pl_ms_6,steps:[
  xN("A new window in the second-floor room. Afternoon sun falls on the treadmill, plastic just off. The first result sheet is folded into a fourteen-year-old's bag."),
  xP("happy","This room has no participant codes. Only names."),xP("flustered","I made a copy of the first result sheet… with its owner's permission."),
  xN("The kid comes running back up. She forgot to ask whether a result like this counts as good."),xP("happy","Numbers don't say whether you're good. They say what we'll talk about next month."),{choice:[{t:"“So is she good?” Ask it for the kid",then:[xP("flustered","…You are. Very good. But the machine has no box for that word.")]},{t:"Take a pen and draw a star on the sheet",then:[xN("Pailin looks at the star for a long time, then asks what unit it's in."),xP("happy","…I'll add that box to the form.")]}]},xN("The next day the clinic's form has a new box, labelled “Good”. It is already ticked on every sheet.")]}});

/* v1.91.447 (Man): Pailin is grown-up about it — she loves her family and what's fair, and hates scumbag men. Charm first (she silences
   a rude man with a stopwatch), then the arm-wrestle heartbreak and her exes (a woman, then a man — told plainly, not a twist),
   then the bus stop at twenty-two: five conscripts, a police station, the savings she never sent home, and Mew who became her girlfriend.
   Ploy finds out last, from a birthday cake. Every bad choice has a second chance. */
EVENTS.push(
 {id:"plk_hint",look:"casual",bg:"cafe",pri:30,when:G=>plOK(G)&&(G.F.pailin.bond||0)>=15&&plGap(G),steps:[{fx:plMark},
  xN("The late-night café in Nimman. Pailin is explaining a punch-speed graph on her tablet. At the next table a man snaps his fingers at the young waitress: 'Oi, girl, you're slow.'"),
  xN("Pailin puts the tablet down, goes and stands beside his table without a word, and starts the stopwatch on her wrist where he can see it."),
  xP("pout","Thirty seconds. Apologise to her."),
  xN("He apologises at second eleven, pays fast and leaves. Pailin sits back down and scrolls the graph as if nothing happened."),
  {n:"nar",t:"What do you say?",choice:[{t:"\"Do you do that a lot?\"",fx:G=>{add(G,"pailin","bond",2);},then:[xP("happy","More often than the data says I should. …Back to the graph.")]},{t:"\"That was really cool.\"",fx:G=>{add(G,"pailin","bond",2);},then:[xP("flustered","…I didn't do it to look cool. I did it because I couldn't stand it.")]}]},
  xN("When you pay, the waitress has written 'Thank you, sis' on the receipt. Pailin folds it into her breast pocket instead of throwing it away."),
  {inject:G=>plBond(G,3)}]},
 {id:"plk_bus",look:"casual",bg:"night",pri:30,when:G=>plOK(G)&&!!G.seen.plk_hint&&!!((G.chatSeen||{}).pailin||[]).includes("pl_arm")&&(G.F.pailin.bond||0)>=55&&plGap(G),steps:[{fx:plMark},
  xN("11 p.m., the bus stop outside the café. A drunk man grabs the arm of a woman waiting for the bus. Pailin is there before you can move; she turns his wrist half a circle and he staggers off."),
  xN("The woman has boarded her bus. Pailin is still standing there, hands shaking so badly she pushes them into her coat pockets."),
  xP("sad","…Nine years ago, a bus stop like this in Bangkok. Five conscripts on leave were pulling a woman around by the arms. Nobody else at that stop moved."),
  xP("pout","I was twenty-two and hadn't fought in four years. I went in alone. One nose broken. Two of my ribs cracked."),
  xP("sad","I sat in the police station till morning. My lab boss nearly fired me. The settlement ate the savings I'd been sending home. I never told my parents. Never told Ploy."),
  xP("flustered","Her name was Mew. …She's the ex who sends a coconut cake every year."),
  xP("sad","Some nights I still think, if I'd just walked past that day, life would've been easier."),
  {n:"nar",t:"Pailin doesn't look at you. She waits for your answer the way she waits for a test result.",choice:[{t:"\"You did the right thing, and none of it was your fault.\"",fx:G=>{add(G,"pailin","bond",4);(G.flags=G.flags||{}).plJust=1;},then:[xN("Pailin lets out a long breath, as if she'd been holding it for nine years."),xP("flustered","…Nobody ever said that to me. The police said I used excessive force. My boss said I didn't think."),xP("happy","I did think. For half a second. And I'd do it the same every time.")]},{t:"\"Maybe you should have called the police instead.\"",fx:G=>{add(G,"pailin","bond",1);(G.flags=G.flags||{}).plCold=1;},then:[xP("pout","…I did call. They arrived forty minutes later. By then Mew wouldn't have been at the stop any more."),xN("Pailin hails a taxi and leaves alone, without saying goodbye.")]}]},
  {inject:G=>plBond(G,3)}]},
 {id:"plk_bus2",look:"casual",bg:"cafe",pri:30,when:G=>plOK(G)&&!!(G.flags&&G.flags.plCold)&&!!G.seen.plk_bus&&plGap(G)&&gameWeek(G)-((G.seenAbs||{}).plk_bus||0)>=4,steps:[{fx:plMark},
  xN("Pailin puts her phone on the table: a news clip of a woman harassed on a bus. Everyone filmed. Nobody helped."),
  xP("pout","At the bus stop you said I should've called the police. …Everyone in this clip thought the same."),
  {n:"nar",t:"Pailin waits.",choice:[{t:"\"I was wrong. You did the right thing, and none of it was your fault.\"",fx:G=>{add(G,"pailin","bond",4);(G.flags=G.flags||{}).plCold=0;G.flags.plJust=1;},then:[xP("flustered","…Thank you. I've waited four weeks for you to correct that dataset.")]},{t:"\"If it happens again, I'll be standing right next to you.\"",fx:G=>{add(G,"pailin","bond",4);(G.flags=G.flags||{}).plCold=0;G.flags.plJust=1;},then:[xP("happy","…Two is better than one. That one doesn't need data.")]}]},
  {inject:G=>plBond(G,3)}]},
 {id:"plk_sisters",look:"casual",bg:"camp",pri:30,when:G=>plOK(G)&&!!(G.flags&&G.flags.plJust)&&xlPloyNear(G)&&!isAway(G,"ploy")&&(G.F.pailin.bond||0)>=70&&plGap(G),steps:[{fx:plMark},
  xN("A parcel reaches camp on Pailin's birthday: a coconut cake addressed to Pailin, care of Ploy. The card says: 'Thank you for the bus stop, nine years ago. Mew.'"),
  {n:"ploy",f:"angry",l:"casual",t:"Pailin. What bus stop?"},
  xP("sad","…I didn't want home to worry. You were seventeen, about to fight for a title."),
  xN("Pailin tells it all again. This time without a single number. Ploy listens without interrupting to the end."),
  {n:"ploy",f:"sad",l:"casual",t:"Dad taught us both never to bully anyone weaker, and to protect whoever's being bullied. …You're the only one of us who actually did it."},
  {n:"ploy",f:"flustered",l:"casual",t:"The money home went missing that year. I was angry at you for ages. I thought you'd spent it on yourself."},
  {n:"nar",t:"Both sisters turn to look at you at once.",choice:[{t:"\"You two are more alike than you think. Both of you carry it all alone.\"",fx:G=>{add(G,"pailin","bond",3);add(G,"ploy","bond",3);(G.flags=G.flags||{}).plSisters=1;},then:[{n:"ploy",f:"happy",l:"casual",t:"…From now on, for things like this, I stand next to you. You don't go in alone again."},xP("flustered","…Agreed. No — agreed, Ploy.")]},{t:"Cut the cake for them both and step away to let them talk",fx:G=>{add(G,"pailin","bond",3);add(G,"ploy","bond",3);(G.flags=G.flags||{}).plSisters=1;},then:[xN("Half an hour later you see the sisters arm-wrestling on the dining table. Ploy loses, and laughs louder than she has since she joined camp."),xP("happy","Five years since I arm-wrestled anyone. …It's fine to lose, Ploy. I won't break up with you.")]}]},
  xN("Pailin saves the last slice of coconut cake in the fridge with a note: 'The manager's.'"),
  {inject:G=>plBond(G,3)}]});
