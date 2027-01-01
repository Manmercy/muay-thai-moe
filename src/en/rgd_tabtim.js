/* v1.91.235 (Man): ทับทิม — the loud one who can't stand silence or eating alone. Her arc: why the table matters
   (the year her father stopped eating with her after she chose kicks over his punches), her two big brothers, sitting in silence,
   Ploy and the Korat line, her little brother's law degree, her father's phin, and a mo lam stage at Phimai.
   Isan speech (ข้อย · เด้อ · บ่ · อีหลี · คัก · ม่วน). */
{const c="tabtim",T=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),P=(f,t)=>({n:"ploy",f,l:"casual",t}),D=t=>({n:"npc",who:"Tabtim's father",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
rgdRegister(c,{
 chats:[
  {id:"ttd_alone",x:[
   ["Have you eaten yet? I don't want to eat alone!",[["Just about to. Come along.",2,"Let's go! I'm already waiting outside your room with a plate, haha."],["I already ate.",0,"…Oh no, too late again."],["Why don't you like eating alone?",1,"…I'll tell you another day. Let's eat first."]]],
   ["At home in Korat, we eat in a circle — ten people at least. If you don't show up, Mum comes to your bedroom.",[["Sounds warm.",2,"So much! So loud the neighbour's dog barks."],["The camp has a long table too.",2,"Yes! That's why I loved this camp from the first meal."],["Sounds chaotic.",0,"Chaotic but fun!"]]],
   ["If I ever eat alone, just message me. That's all I need.",[["I'll message every time.",2,"…That's a promise! I screenshotted it."],["We can eat together over video call.",2,"Oh, great idea! Prop the phone against a glass!"],["You're grown up — you can eat alone.",0,"…I can. But I don't like it."]]]]},
  {id:"ttd_bros",x:[
   ["Phet sent me a fight clip — knockout in round one. Showing off.",[["Your brother's good.",1,"He's good! Heavy hands like Dad. I admit it."],["What did you reply?",2,"I sent back a clip of me knocking someone out with a neck kick, haha. He hasn't even read it."],["You two are always competing.",1,"Since birth!"]]],
   ["Nil still says women's boxing is pretty kicks for photos.",[["He's never taken one of your kicks full on.",2,"Haha! He'll get one soon!"],["Don't take it to heart.",1,"I do care! I care a lot!"],["Your brother's harsh.",1,"Harsh words, but his heart isn't that harsh."]]],
   ["As kids, my brothers used me as a living punching bag, so I learned to dodge before I learned to punch.",[["That's what made you good.",2,"…I never thought of it that way. They taught me without meaning to."],["Poor you.",0,"Don't pity me! I kicked back at twelve."],["Your parents didn't stop them?",1,"Mum chased them both with a fly swatter, haha."]]]]},
  {id:"ttd_quiet",x:[
   ["The camp's so quiet today. Where did everyone go? My heart feels cold.",[["They went to the market. They'll be back soon.",1,"…I've put mo lam on while I wait."],["Let's talk for a bit.",2,"Yay! Let's talk for ages. Don't hang up."],["Quiet is nice.",0,"It's not good!"]]],
   ["Why am I scared of silence… I don't know. Only that it feels like when Dad wouldn't speak to me.",[["Your dad went silent on you?",2,"…A whole year, when I was twelve. I'll tell you when I'm ready."],["Silence doesn't always mean anger.",2,"I know… but part of me doesn't believe it yet."],["Put some music on.",0,"It's on! Already at full volume!"]]],
   ["If you ever go quiet on me, tell me why first. That's all I ask.",[["Promise. I'll tell you every time.",2,"…Thank you. I'll keep that in my heart."],["I'll never go quiet on you.",1,"That's not true, but I love hearing it."],["Sure",0,"…All right."]]]]},
  {id:"ttd_ploy",x:[
   ["Ploy's Korat like me, but so quiet! I say ten sentences, Ploy answers with one word.",[["You complement each other.",2,"Yes! I do the talking, Ploy does the thinking."],["Does Ploy get annoyed?",1,"Ploy says it doesn't annoy her… with an annoyed face, haha."],["Can you two even talk?",1,"We talk with knees. We train knees together every morning."]]],
   ["Today Ploy laughed at my joke about eating meatballs standing up. I'm so proud.",[["Ploy doesn't laugh easily.",2,"Yes! I wrote down the date!"],["What joke?",1,"Can't tell. Korat joke — nobody else gets it."],["Great job",1,"Haha, thanks!"]]],
   ["Ploy told me about her knee. I cried for her.",[["You're so kind.",2,"…I cry easily, but I really was crying because it hurt for her."],["What did Ploy say?",1,"Ploy handed me a tissue and said, 'The one telling it doesn't cry, the one listening does', haha."],["You cry easily.",0,"…Yes. I cry easily."]]]]},
  {id:"ttd_law",x:[
   ["My little brother came third in his year in the law midterms!",[["I'm proud for you.",2,"I'm crying! Crying in front of the heavy bag!"],["Because his sister paid for school.",2,"…No, it's because he works hard. I just pay the fees."],["Only third?",0,"Third out of three hundred!"]]],
   ["He says he wants to drop out and work to pay me back. I'm so angry.",[["He just wants to repay you.",2,"…I know. But I didn't pay his tuition to get money back."],["Tell him straight.",1,"I already shouted at him over the phone, haha."],["Let him decide.",1,"…If he chooses it because he wants to, fine. If he chooses it out of guilt, no."]]],
   ["My brother says he studies law because he wants to write contracts that don't exploit fighters, like the one I nearly signed.",[["Your brother's amazing.",2,"…I only found out today. I cried again."],["Our camp could hire him in the future.",2,"What! Really?! I'm telling him right now!"],["A good career.",1,"So good!"]]]]},
  {id:"ttd_phin",x:[
   ["Dad's phin has had a broken string for three years. I still carry it even though I can't play.",[["Why not fix it?",1,"…I want Dad to fix it himself, but I don't dare ask."],["That phin means a lot to you.",2,"Dad played this one the night I was born. Mum told me."],["Buy new ones",0,"No! This is the only one."]]],
   ["Dad taught me that good boxing needs rhythm like a phin, so I kick to the lam phloen beat.",[["Now I want to see it.",2,"Come watch! I'll kick like a song."],["Your dad taught you well.",1,"He taught well — back when he still talked to me."],["What's lam phloen?",1,"A slow, fun mo lam rhythm."]]],
   ["If Dad ever fixes the phin for me, I'll cry harder than when I won the cup.",[["I'll be there that day.",2,"…Promise. You have to hold the tissues for me."],["Maybe soon.",1,"…Don't get my hopes up."],["You cry a lot.",0,"Yes! I cry a lot!"]]]]},
  {id:"ttd_molam",x:[
   ["Do you listen to mo lam? I sent you ten songs — listen to all of them!",[["Listened to all of them. I like the third.",2,"The third one's my favourite! Our hearts match!"],["That's long.",0,"Listen to all of them!"],["I'll listen while driving.",1,"Great! Sing along!"]]],
   ["As a kid I wanted to be a mo lam dancer, even before I wanted to be a fighter.",[["What changed?",1,"Because long legs kick further than they dance, haha."],["You still can be, in your heart.",2,"…Yes! I dance alone every night."],["I can picture it.",1,"And pretty, I guarantee it."]]],
   ["If our camp has a party, can I play mo lam sing?",[["Sure, play it loud.",2,"Yay! I'll hire a mo lam band myself — kidding… or not."],["Something quieter, please.",1,"There's no such thing as quiet mo lam."],["Kru Daeng will complain.",0,"Kru Daeng dances better than anyone. I've seen it!"]]]]},
  {id:"ttd_somtam",x:[
   ["Som tam with ten chillies — how many can you handle?",[["Two is enough.",1,"Weak! I'll make you three."],["Ten, like you.",2,"Whoa! Brave! But don't cry."],["I don't eat spicy",0,"…I'll make you a sweet Thai-style one."]]],
   ["Auntie Daeng banned me from pounding in the kitchen. She says the chilli dust makes everyone cough.",[["Pound it outside.",2,"I moved my mortar outside the camp. People walking by stop to buy some!"],["Use fewer chillies.",1,"Not cutting down! I can only cut down my feelings."],["Auntie Daeng's right.",0,"…True. The whole camp was coughing."]]],
   ["Today Fah ate ten chillies to match me and cried all evening, haha.",[["Fah won't give up, surely.",2,"Fah says eleven tomorrow! I love Fah."],["Teasing Fah again.",1,"I didn't tease her! Fah dared me!"],["Poor Fah.",1,"I already gave her a pink milk."]]]]},
  {id:"ttd_cry",x:[
   ["I cried three times today: once at a video of a dog greeting its owner, once after training, and now.",[["Why this time?",2,"…Because you messaged just when I was alone."],["That's a lot of crying.",0,"Crying makes me feel lighter."],["Send me the dog video too.",1,"Sent! Don't cry along!"]]],
   ["My brothers said crying is weak, so I always cried in the bathroom.",[["Cry anywhere. It's not weak.",2,"…I'll cry outside from now on. In front of you, too."],["Your brothers are wrong.",1,"I know! But they won't admit it."],["The bathroom is private, at least.",0,"…It's cold in there."]]],
   ["People who cry easily feel a lot. My primary-school teacher told me that.",[["Your teacher was right.",2,"…I only believed her today."],["Feeling a lot is a good thing.",2,"Good when you're happy, exhausting when you're sad."],["You remember that?",1,"I remember every word that makes me feel good."]]]]},
  {id:"ttd_silk",x:[
   ["Mum's weaving a new mudmee silk with a naga pattern. Four months so far.",[["It must be beautiful.",1,"Mum sent a photo! It's gorgeous!"],["Who's it for?",2,"…She won't say, but she asked for your measurements."],["Four months is a long time.",1,"Good silk takes time."]]],
   ["Last time I sold Mum's silk on a live, people asked about the model more than the silk.",[["Next time you model it",2,"…When I wear it nobody asks, haha. Kidding. I'll wear it."],["Models are expensive, you know.",1,"Can I pay in som tam?"],["No more lives.",0,"…Mum would be sad."]]],
   ["Mum says the first silk she ever wove was for Dad, before they married.",[["Your mum's romantic.",2,"…Mum says back then Dad didn't even know the cloth was a confession."],["Does your dad still have it?",1,"Dad wears it to every merit ceremony. It's worn thin."],["How long did it take?",0,"Six months!"]]]]},
  {id:"ttd_kicks",x:[
   ["My family's a heavy-punch camp, but I kick, so Dad gave me the camp nickname 'the stray'.",[["That sounds painful.",2,"…It hurt. I never told anyone."],["Does your dad still call you that?",1,"He stopped, since I won the cup."],["That's funny",0,"…It's not funny."]]],
   ["At twelve I chose kicks because of my long legs. Dad didn't speak to me for a year.",[["A whole year?",2,"…The whole year. Dad ate before I got back from training every day, so I always ate alone."],["Your dad's tough.",1,"Dad's hard on his kids but soft on fighting cocks."],["When did it change?",1,"…The day Dad stood at the back of the hall at Phimai."]]],
   ["Now I know why I hate eating alone.",[["Because of that year, right?",2,"…Yes, you guessed right. You always listen to me."],["From now on you don't have to eat alone.",2,"…Promise! I'll remember."],["That's in the past.",0,"…It's not over."]]]]},
  {id:"ttd_rice",x:[
   ["It's raining in Korat. Mum sent a photo of green rice fields. I miss home so much.",[["Want to visit your home?",2,"Let's go! I'll take you rice planting — wet up to your knees."],["Beautiful photo.",1,"The rice fields at home are the most beautiful in the world."],["It's raining here too.",1,"But there are no rice fields."]]],
   ["As a kid I ran along the rice-field dikes to practise balance. I fell in a hundred times.",[["That's what gives you high kicks.",2,"…Yes! You understand my boxing."],["You must have got soaked.",1,"Soaked, and then Mum chased me with a stick, haha."],["That's hilarious.",1,"Haha, yes!"]]],
   ["If I ever stop fighting, I want to go home and farm with Mum — but with a little camp next to the rice field.",[["Sounds wonderful.",2,"…Will you come visit?"],["It'll be a long time before you quit.",1,"A long time. I can still kick."],["Farming is hard work.",0,"Tiring but filling."]]]]},
  /* when she is yours */
  {id:"ttd_l1",need:G=>rgdL(G,c),x:[
   ["I told Mum I have a sweetheart! Her first question was whether you can eat spicy food.",[["Tell her I can handle three chillies",1,"Mum says practise more, haha."],["Tell your mum I can eat pla ra",2,"…Mum says you pass question one. Question two is an exam at home."],["Your mum didn't ask anything else?",1,"The second was whether you can eat sticky rice."]]],
   ["I practised saying 'mak' in front of the mirror for three weeks before saying it to you for real.",[["Now I want to hear it again.",2,"…Mak… enough! My face is hot!"],["The mirror heard it before me.",1,"The mirror doesn't answer. You do."],["Three whole weeks?",1,"Three weeks and five days!"]]],
   ["I haven't eaten alone for thirty days now. I counted.",[["Day thirty-one won't be alone either.",2,"…When you say things like that I cry again."],["You count like Rin.",1,"Rin taught me, haha."],["Good",0,"So good!"]]]]},
  {id:"ttd_l2",need:G=>rgdL(G,c),x:[
   ["A fan asked to hold my hand today. I said my left hand is reserved.",[["Reserved by whom?",2,"…Why ask? You know."],["Let them hold your right hand.",1,"The right one's for kicking, haha."],["You have lots of fans.",1,"Loads. Half of them are aunties from the Korat market, haha."]]],
   ["If you go quiet for a long time, my heart still sinks, even though I know you're busy.",[["I'll send a ginger cat sticker every hour.",2,"…I'll keep every one."],["Sorry, I've been busy.",1,"No need to apologise. Just tell me before you go quiet, like we promised."],["Don't worry.",0,"…I do worry."]]],
   ["Tonight I was quiet for ten minutes without music, because I was sitting next to you.",[["Quiet like this is nice.",2,"…Strangely nice. First time I've heard crickets at this camp."],["Ten whole minutes.",1,"Yes! New record!"],["Why not put music on?",0,"…No need for music anymore."]]]]},
  {id:"ttd_l3",need:G=>rgdL(G,c),x:[
   ["Phet and Nil found out I have a sweetheart. They both sent you threatening messages. I deleted them.",[["What did they threaten?",1,"…If you make me cry, they'll come to Chiang Mai. I told them I cry every day anyway, haha."],["You didn't need to delete them.",2,"…You're brave. Then I'll forward them."],["Your brothers care about you.",2,"…Worrying the Korat way. Worrying with fists."]]],
   ["Nil asked for your number. He says he wants to talk about the women fighters at our camp.",[["Give it to him.",2,"…Nil apologised for the 'women's boxing' thing too — through me."],["What does he want to talk about?",1,"He wants to send our cousin to train with us!"],["Afraid of getting punched.",0,"…He wouldn't punch his sister's sweetheart. Probably."]]],
   ["My family is really loud. Can you handle it?",[["I like loud like this.",2,"…Good, because you'll be hearing it your whole life."],["I'll buy earplugs.",1,"Haha, they don't work. Mum's louder than earplugs."],["Maybe I'll manage.",0,"'Maybe' isn't allowed!"]]]]},
  {id:"ttd_l4",need:G=>rgdL(G,c),x:[
   ["I'm writing you a mo lam song! Not finished — only one verse so far.",[["Sing me that verse.",2,"…I sent a voice note. Don't play it in front of anyone!"],["One verse is already good.",1,"One verse, but I've rewritten it thirty times."],["You can write songs too?",1,"A little. Dad taught me."]]],
   ["That verse goes, 'The ginger cat isn't lonely anymore, because someone eats with her'… don't laugh.",[["I'm not laughing",2,"…I cried while writing it."],["The ginger cat is cute.",1,"Haha, the ginger cat is me!"],["Isn't it a bit short?",0,"I'll write more!"]]],
   ["One day I want to sing this on a real mo lam stage, in front of you.",[["I'll stand in front of the stage.",2,"…The front row! I'll look for you."],["Sing it at camp first.",1,"If you sing at camp, Kru Daeng will definitely dance!"],["Embarrassed?",1,"Embarrassed! But I'll sing!"]]]]},
  {id:"ttd_l5",need:G=>rgdL(G,c),x:[
   ["Dad asked if you can box. I said no. He went quiet for a long time.",[["What does your dad think?",1,"Dad said, 'That's fine — someone who doesn't box won't punch my daughter.' Haha."],["I could learn boxing from your dad.",2,"…Dad would be thrilled. He wants another heavy-punch student."],["You don't need to be able to box.",0,"Dad doesn't think like that."]]],
   ["Mum finished that silk — the naga pattern. Exactly your size.",[["Your mum wove it for me?",2,"…Mum says the first cloth was for Dad, and this one's for her son-in-law — oops, I said too much!"],["It's beautiful. Thank your mum for me.",2,"Mum says wear it to merit-making ceremonies!"],["Isn't it hot to wear?",0,"Silk keeps you cool!"]]],
   ["I said too much — forget it! …Or maybe you don't have to.",[["No need to forget.",2,"…I won't forget either."],["Forgotten.",0,"…You really forgot?"],["I'll remember every word.",2,"Oh, my face is so hot!"]]]]},
  {id:"ttd_l6",need:G=>rgdL(G,c),x:[
   ["Since you, I cry less, but I laugh twice as much.",[["Laughing more is good.",2,"…You laugh along every time I laugh. I see it."],["You count that too?",1,"Rin counts for me! Haha."],["You can cry, you know.",2,"I know! Because I know I'm allowed to cry, I cry less."]]],
   ["Today I ate alone without feeling lonely for the first time, because I knew I'd eat with you tonight.",[["What are we eating tonight?",2,"Grilled chicken and sticky rice! Already ordered!"],["You've grown up.",1,"…Yes. I've grown up."],["Good",0,"So good!"]]],
   ["I mak you. I didn't practise in the mirror. I can just say it.",[["Mak too.",2,"…You said an Isan word! I'm going to cry again!"],["You really don't need to practise anymore.",1,"No need anymore. It just comes out."],["I know.",0,"…Say mak back!"]]]]},
  {id:"ttd_vs_ploy",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="ploy"&&x.b===c)||(x.a===c&&x.b==="ploy"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Ploy and I just fought — Korat versus Korat! Dad watched the live and called us both.",[["What did your dad say?",1,"Dad said, 'These two Korat girls — one kicks, one knees. I'm proud of both.' …Dad finally said the word 'kick'!"],["Was it fun?",2,"So much fun! Ploy smiled in round five too!"],["Who won?",0,"It doesn't matter! We went for som tam afterwards."]]],
   ["Ploy says my kicks made her knees have to think. I'm so proud.",[["That's big praise from Ploy.",2,"…Yes! Ploy's harder to impress than Kru Daeng."],["Good kicks, really.",1,"Thank you!"],["Is Ploy's knee okay?",1,"It's fine. Ploy says it's stronger than before."]]],
   ["Tonight Ploy and I ate meatballs standing up together. Ploy laughed at my joke again.",[["The same joke?",1,"Same joke! Ploy laughs every time."],["I'm glad you two are close.",2,"…Two Korat girls in one camp. So good."],["Were the meatballs good?",1,"Delicious! I bought you some."]]]]},
  {id:"ttd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["My first meal here, I sat between Fah and Kati. Louder than my house!",[["Welcome.",2,"…Thank you. I cried a little while serving my rice."],["Fah's the loudest, right?",1,"Fah and I are tied! Kru Daeng had to bang on a plate."],["Used to it yet?",1,"Since the first bite!"]]],
   ["My room's next to Ploy's. She's knocked on the wall three times telling me to turn down the mo lam.",[["Turn it down a bit.",1,"…Turned it down two notches. Still loud."],["Ploy will get used to it.",2,"Ploy says the third song is nice! Haha."],["Use headphones.",0,"It's no fun that way."]]],
   ["Auntie Daeng says I eat more sticky rice than the male fighters.",[["Sticky rice is power.",2,"Yes! Korat power!"],["You eat a lot but don't get fat.",1,"Kicking burns it all!"],["Cut down a bit?",0,"Not cutting down!"]]]]}],
 hearts:{
  30:G=>[{...N("Past ten at night, Tabtim calls from the roadside porridge stall behind the stadium. It's unusually quiet around her."),bg:"night_isan"},
   T("sad","I lost on points today… everyone went back to camp. I said I'd follow, but I'm sitting here alone."),
   T("sad","This porridge has gone cold and I haven't had a single bite… I can't eat alone."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Wait there. I'm coming to eat with you\"",3,[N("Twenty minutes later you sit down opposite her and order another bowl. Tabtim finishes the cold one completely."),T("flustered","…It's gone stone cold, but I ate it all.")]),
    C("Video-call, prop the phone against a glass, and eat instant noodles together through the screen",3,[N("Tabtim laughs through her tears at the sight of you boiling instant noodles in the camp kitchen at ten at night."),T("happy","…I'm not eating alone anymore.")])]},
   T("happy","Thanks… I'm paying for the khao tom.")],
  85:G=>[{...N("A small party after training. Tabtim blasts mo lam as always — then suddenly switches it off and stands in the middle of the yard holding her father's repaired phin."),bg:"camp_night"},
   T("flustered","I finished the song — the one I said had only one verse… now it has four."),
   N("Tabtim plucks the three-string phin, her voice still trembling a little, and sings a slow lam phloen. The whole camp falls silent; nobody even dares breathe loudly."),
   N("The last verse goes: 'The ginger cat isn't lonely anymore — not because it's loud, but because she can be quiet with this one.'"),
   T("sad","…It's over. Everyone's gone quiet. I'm scared of this kind of silence."),
   {n:"nar",t:"What do you do?",choice:[
    C("Be the first to clap, then shout for an encore",4,[N("The whole camp joins in. Fah cries, Kati shouts for an encore, Ploy nods slowly."),T("happy","…So the silence just now was everyone listening hard? I only just understood.")]),
    C("Walk over, sit beside her in silence and take her hand",4,[N("You sit down beside Tabtim in the middle of the yard without a word. The silence lasts ten seconds, then the whole camp starts to applaud."),T("flustered","…Ten seconds where I wasn't scared at all.")])]}]},
 ms:[
  {bg:"kitchen",steps:G=>[N("One evening, only you and Tabtim are left at the camp's long table; the others have gone to the temple fair. Tabtim is unusually quiet."),
   T("sad","Brother… I'll tell you the story I said I'd tell later. Why I hate eating alone."),
   T("sad","At twelve I chose kicks over punches because of my long legs. Dad's camp is a heavy-punchers' camp, and his daughter chose kicks… Dad didn't speak to me for a whole year."),
   T("sad","Dad ate before I got home from training every day. My food waited under a cover. I ate alone in the kitchen for three hundred and sixty-five days."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"I'll wait to eat with you tomorrow. And the day after.\"",4,[T("flustered","…Promise? I'll be checking."),N("The next day there's a sheet taped to the head of the table, in Kru Daeng's writing: 'Rule 1 of this table: Nobody eats alone.'"),T("happy","Kru Daeng wrote it himself! I took a photo!")]),
    C("Put sticky rice on her plate and sit with her until she finishes",4,[N("You eat as slowly as you can. Tabtim slows down too, and the two of you sit until the curry goes cold."),T("happy","…If someone had sat with me like this even once that year, I wouldn't be this scared.")])]},
   T("happy",rgdYL(G,c,"I've never told anyone this except Mum… you're the second.","I've never told anyone this… thank you for listening to the end."))]},
  {bg:"camp_phimai",steps:G=>[N("The Phimai heavy-hitters' camp. Phet and Nil wait at the ring behind the house, arms folded."),
   {n:"npc",who:"Brother Nil",t:"I hear your Chiang Mai camp is something special, Tabtim. Get in here for a round and show me what your pretty kicks can do against my punches."},
   T("pout","…One round. You'll see."),
   N("Round one, Nil drives forward with heavy punches. Tabtim circles back on the lam phloen beat, then lands a left kick to the neck in a single beat. Nil staggers into the ropes."),
   {n:"npc",who:"Brother Petch",t:"…Nil, come down. Your sister's been better than you for three years."},
   {n:"nar",t:"Nil stands still, then turns to look at you.",choice:[
    C("\"Tabtim's kicks came from dodging both your punches when she was little\"",4,[{n:"npc",who:"Brother Nil",t:"…Really, Tabtim?"},T("flustered","It's true! You two taught me to dodge without meaning to!"),{n:"npc",who:"Brother Nil",t:"…Then it's our family's kick too. Sorry, sis, about the 'pretty kicks'."}]),
    C("Hand Nil a cold towel",3,[{n:"npc",who:"Brother Nil",t:"…This camp has good manners, Tabtim."},T("happy","It's my camp!"),{n:"npc",who:"Brother Nil",t:"Next year come teach me to kick. I want to learn at forty."}])]},
   T("happy","All my life I waited for my brothers to see me… today they did.")]},
  {bg:"khmer",steps:G=>[N("Five a.m. at the Phimai stone sanctuary. Tabtim brought you to watch the sunrise through the doorway. Not a single tourist."),
   T("flustered","I'll try being quiet. Ten minutes — no talking, no music… and you're not allowed to speak first."),
   N("Minute one, Tabtim fidgets. Minute three, she taps her foot in rhythm. Minute five, she's still, watching the first light slowly enter the stone doorway."),
   N("In the eighth minute, tears run silently down her cheeks without a sob."),
   {n:"nar",t:"Ten minutes are up.",choice:[
    C("Stay quiet. Let her speak first",4,[T("sad","…I miss Dad. The year he didn't speak to me, I thought he hated me. But just now, in the quiet, I thought maybe he didn't know how to talk either."),T("happy","Silence doesn't always mean hate… I only just learned that here.")]),
    C("\"That's ten minutes of quiet\"",3,[T("happy","…Ten minutes where I wasn't scared at all, because someone was sitting next to me."),T("sad","But I don't know why I'm crying… maybe I miss Dad.")])]},
   T("happy","This temple's been quiet for a thousand years… I managed ten minutes. I'll call that good.")]},
  {bg:"camp",steps:G=>[N("Ploy sits alone in a corner of the yard wrapping her knee. Tabtim walks over and sits beside her with two meatball skewers."),
   T("happy","Ploy! New joke! Why do Korat people eat meatballs standing up… because sitting down kills the Korat mood!"),
   P("pout","…That's the worst joke I've ever heard."),N("Ploy finishes speaking and bursts out laughing, louder than anyone in camp has ever heard."),
   P("sad","Tabtim… nobody at the Korat camp I used to be at laughed like you. We trained in silence, won in silence, got hurt in silence."),
   T("sad","…I'm loud because I'm scared of silence, Ploy. It's not a talent."),
   {n:"nar",t:"The two Korat girls turn to look at you.",choice:[
    C("\"Take turns teaching each other. One teaches stillness, one teaches laughing.\"",4,[P("happy","…You can teach laughing?"),T("happy","Then Ploy teaches me calm and I teach Ploy to laugh! Deal!")]),
    C("Sit down and eat meatballs with them",3,[N("The three of you eat meatballs in a short silence. Tabtim isn't afraid; Ploy isn't uncomfortable."),P("happy","…Quiet like this is fine, Tabtim."),T("happy","Yes! Quiet with Ploy and you — I can do that!")])]},
   T("happy","Two Korat girls in one camp. I'm calling Dad!")]},
  {bg:"lecture_hall",steps:G=>[N("Tabtim takes you to Bangkok to watch her little brother present in his law class: 'Fair Contracts for Athletes'."),
   N("On the screen is Naka League contract clause 14.3, underlined in red. Her brother calmly explains how it exploits fighters."),
   {n:"npc",who:"Tabtim's little brother",t:"I chose law because my sister nearly signed a contract like this… I want every fighter to have someone read their contract for them, the way my sister never did."},
   T("sad","…I never knew. I thought you studied because I made you."),
   N("After class, her brother comes over and hands you a stack of papers."),
   {n:"npc",who:"Tabtim's little brother",t:"A new fighter's contract — I wrote it as my final project. I'd like your camp to try it, if you don't mind."},
   {n:"nar",t:"What will you reply?",choice:[
    C("\"Sirichai will use it, and hire this legal adviser when he graduates\"",4,[T("happy","…Hey! I'm crying again — in front of the whole faculty!"),{n:"npc",who:"Tabtim's little brother",t:"You've been crying since I came on screen."}]),
    C("\"Thank you for looking after your sister this way\"",4,[{n:"npc",who:"Tabtim's little brother",t:"…My sister looks after me with kicks. I look after her with a pen. Seems fair."},T("happy","Totally fair!")])]},
   T("happy","Every baht of tuition I paid… came back as fair contracts for everyone.")]},
  {bg:"home_tabtim",steps:G=>[N("The farmhouse at Phimai. Tabtim's father sits under the mango tree, rough hands cradling the old wooden phin with a broken string that Tabtim brought."),
   D("…You still have this phin? I thought it was thrown away."),T("sad","I didn't throw it away, Dad. I was waiting for you to fix it."),
   N("Her father is quiet for a long time, then goes into the house for a new string and restrings it himself, slowly, hands trembling a little."),
   D("I played this song the night you were born… back then I hoped this child would punch heavy like me."),
   D("The year I didn't speak to you, I wasn't angry. I was ashamed — ashamed that my child chose a path I couldn't teach… and then you got better than me on that path."),
   N("Her father plays a slow lam phloen. Tabtim cries so loudly the chickens wake up in the coop."),
   {n:"nar",t:"What do you do?",choice:[
    C("Hand her tissues, as promised",4,[T("flustered","…You really brought tissues!"),D("Haha, my son-in-law knows what's needed."),T("flustered","Dad! He's not your son-in-law yet!")]),
    C("\"Uncle, would you teach Tabtim to play this song?\"",4,[D("…Come sit here, child."),N("Her father places his daughter's hand on the strings and teaches her note by note, like fifteen years ago, before anyone had chosen kicks or punches.")])]},
   T("happy","Dad called me his child… not 'the stray' anymore.")]},
  {bg:"fair_fest",steps:G=>[N("The Phimai festival. A big mo lam stage beside the stone sanctuary. Tabtim is invited to open with a boxing wai khru, accompanied by her father's phin."),
   N("Her father plays phin beside the stage, Phet and Nil keep time on drums, her mother and siblings sit in the front row, and her law-student brother holds a light-up sign that says 'Tabtim'."),
   N("Tabtim performs the wai khru slowly. Every move is Korat boxing, every step on the lam phloen beat. The whole crowd watches in silence; nobody makes a sound."),
   N("Tabtim isn't afraid of that silence at all."),
   T("happy","(finishing the dance, she turns to you in front of the stage and shouts into the mic) Manager! I finished! Tonight the whole family eats together!"),
   N("That night the khao pa circle under the mango tree is the longest this house has ever seen — Tabtim's family, the Sirichai camp who came to watch, and you beside her."),
   {n:"nar",t:"Tabtim raises her glass of water.",choice:[
    C("\"To Auntie Daeng, who has to do the dishes tomorrow\"",5,[T("happy","…To Auntie Daeng! Haha, she's not raising her glass."),N("The whole circle raises their glasses. Tabtim's father raises his highest.")]),
    C("Ask her to sing the ginger cat song in front of everyone",5,[T("flustered","…In front of Dad?!"),N("Tabtim sings those four verses under the mango tree, her father following on the phin without needing the key.")])]},
   T("happy",rgdYL(G,c,"The ginger cat isn't lonely anymore — not because it's loud, but because someone eats with her every meal… every meal from now on, too.","The ginger cat isn't lonely anymore… thank you for always eating with me.")),N("(All seven chapters of Tabtim's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Tabtim volunteers as pink's cheerleader without anyone asking — full make-up, a pom-pom in each hand."),
   T("happy","I was a school cheerleader for three years! I still remember all the moves!"),
   {n:"nar",t:"Tabtim holds out one pom-pom.",choice:[
    C("Take the pom-pom and dance along",4,[N("Your dancing is so bad the green cheer squad laughs. Tabtim laughs louder, and both colours end up dancing together across the stands."),T("happy","Who wins doesn't matter. This is already so much fun!")]),
    C("Hold a cheer sign with her name instead",4,[T("flustered","…A sign with my name?! Who made it?!"),N("The sign says 'Go Ginger Cat!' in your handwriting. Tabtim bursts into tears in the middle of the stands in front of every colour's cheer squad.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong night. Tabtim builds the biggest banana-trunk krathong at the festival, crammed with so many candles and incense sticks there's barely room."),
   T("happy","Big, so I can make lots of wishes! One for my brother to graduate, two for Dad's health, three for my brothers to calm down, four…"),
   T("flustered","Wish four is a secret."),
   {n:"nar",t:"How will you float the krathong?",choice:[
    C("Float the same one and guess wish number four",4,[T("flustered","…You guessed right! Don't say it out loud!"),N("The big krathong drifts slowly away, a dozen candles lighting up the water.")]),
    C("Make a small krathong to float beside hers",4,[T("happy","Your small one and my big one, floating together!"),N("The two krathongs drift the same way; the small one bumps the big one and they stay together all the way.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Tabtim sets up a moo kratha grill outside the camp and invites everyone — the shops next door and three stray dogs included."),
   T("happy","New Year has to be eaten with lots of people! Lots of people means a year that isn't lonely!"),
   {n:"nar",t:"Three… two… one…",choice:[
    C("Grill her the first piece of pork of the year",4,[T("flustered","…The first piece of the year! I'll eat it slowly."),N("Tabtim chews more slowly than ever in her life as fireworks fill the sky.")]),
    C("Get everyone to count down in Isan",4,[N("The whole camp counts 'three, two, one' in a wobbly Isan accent. Tabtim laughs so hard she has to sit on the ground."),T("happy","The most fun New Year of my life!")])]}]],
  ["kathin","temple",G=>[N("The kathin merit ceremony at the Phimai village temple. Tabtim takes you home to join the procession, her mother leading it with robes she wove herself."),
   T("happy","Mum wove these monk's robes over three months. Every year I couldn't come home because of fights. This year I can."),
   {n:"npc",who:"Tabtim's mother",t:"Come help carry the kathin tree, son-in-law. It's as heavy as my daughter was as a child."},T("flustered","Mum!"),
   {n:"nar",t:"What do you do?",choice:[
    C("Carry the kathin tree with Phet and Nil",4,[N("The three of you carry the kathin tree around the ordination hall three times. Nil quietly tells you, 'My sister loves hard. Take good care of her.'"),T("happy","…What did Nil say to you? I saw that!")]),
    C("Walk beside Tabtim's mother and help carry the robes",4,[{n:"npc",who:"Tabtim's mother",t:"My daughter's loud but soft-hearted. Look after her."},T("flustered","…What did Mum say to you?! I heard the words 'soft heart'!")])]}]]],
 anniv:[
  [13,"food",G=>[N("Three months. Tabtim takes you to the roadside porridge stall behind the stadium — the same one where she sat alone the night she lost."),
   T("happy","The khao tom here is actually good. That night I never tasted it."),
   T("flustered","I ordered two bowls of porridge, both piping hot. Not letting them go cold anymore.")]],
  [26,"home_tabtim",G=>[N("Half a year. Tabtim takes you back to Phimai, and her mother presents the naga-pattern mudmee silk with both hands."),
   {n:"npc",who:"Tabtim's mother",t:"The first cloth I wove was for her father. This one I wove for the person who makes sure my daughter eats her fill."},
   {n:"nar",t:"What do you do?",choice:[
    C("Put on the silk right away and wai her mother",4,[T("flustered","…You look so handsome in it! Mum! Don't go showing the whole village!"),N("Her mother has already taken thirty photos.")]),
    C("\"Thank you for weaving this, Mum\"",4,[{n:"npc",who:"Tabtim's mother",t:"…You called me Mum, too."},T("happy","Mum's crying now! This whole family cries!")])]}]],
  [52,"camp_night",G=>[N("One year. Tabtim turns off the mo lam in the whole camp and drags two chairs up to the roof. No music, no snacks, only the sky."),
   T("happy","A year ago, silence was what scared me most in the world."),
   T("flustered","Tonight I'll try to stay quiet longer than at Phimai. Time me."),
   {n:"nar",t:"What do you do?",choice:[C("Sit in silence until the sky fills with stars",4,[N("You sit in silence for two hours. Tabtim says one word when a shooting star passes: 'mak'."),T("happy","…That doesn't count as talking.")]),C("Whisper \"mak\" and stay quiet",4,[T("flustered","…Cheater! Now I can't stay quiet!")])]}]]],
 cards:{
  rgd_tt_n:{r:"N",t:"Rule 1 of This Table",hint:"Read Tabtim's first chapter",bg:"kitchen",need:G=>!!G.seen.rgd_tabtim_ms_0,steps:[N("A sheet of paper taped to the head of the camp's long table, in Kru Daeng's writing: 'Rule 1 of this table: Nobody eats alone.'"),T("happy","I laminated it! Rain won't ruin it!")]},
  rgd_tt_r1:{r:"R",t:"Two Big Brothers",hint:"Tabtim steps into the ring with Nil at Phimai",bg:"camp_phimai",need:G=>!!G.seen.rgd_tabtim_ms_1,steps:[N("Brothers Phet and Nil flank Tabtim in front of the Phimai heavy-hitters' ring, each raising a fist; Tabtim raises a foot instead."),T("happy","Two punchers and one kicker… our family's full recipe!")]},
  rgd_tt_r2:{r:"R",t:"Ten Minutes at Phimai",hint:"Tabtim sits in silence at Phimai",bg:"khmer",need:G=>!!G.seen.rgd_tabtim_ms_2,steps:[N("First light slips through the stone doorway. Tabtim sits still on the steps — no music, no sound, only dried tear tracks on her cheeks."),T("flustered","…Don't tell anyone I can be quiet. It'll ruin my reputation.")]},
  rgd_tt_sr:{rev:1,r:"SR",t:"Two Korat Girls",hint:"Tabtim and Ploy share meatballs",bg:"camp",need:G=>!!G.seen.rgd_tabtim_ms_3,steps:[N("A corner of the training yard. Ploy and Tabtim lean on the same post, a meatball skewer each. Tabtim is about to tell the same joke for the fifth time."),T("happy","Which boxer never goes hungry!"),P("pout","…The one who gets served every fight."),T("happy","Right! You remember it now!"),
   N("Ploy bites her meatball a little too fast. Her shoulders start to shake, and then she's laughing with her mouth still full."),P("happy","…Fifth time. Still terrible."),T("happy","But Ploy laughs every time!"),
   N("That night, before lights out, Mali heard Ploy through the wall, asking Fah which boxer never goes hungry.")]},
  rgd_tt_ssr:{rev:1,r:"SSR",t:"Mo Lam on the Phimai Stage",hint:"Tabtim's last chapter",bg:"fair_fest",need:G=>!!G.seen.rgd_tabtim_ms_6,steps:[N("Backstage at the mo lam by the Phimai sanctuary, Tabtim hasn't said a word for ten minutes. The bandleader has come to check on her twice. He thinks she's ill."),T("flustered","I've talked my whole life. But I've never had a thousand people stop to listen at once."),
   Q(["“If you forget the steps, tell the joke.”",T("happy","The one about getting served? …No, no, everyone would go home.")],["Hand her a meatball skewer",N("Tabtim finishes it in three bites and hands back the stick with great dignity."),T("happy","Now I've got power!")]),
   N("Her father's phin begins. Tabtim steps out into the light and performs the wai khru in Korat style, her two brothers on the drums. The whole crowd watches in silence."),T("happy","The whole festival went silent, but I wasn't scared at all… because I knew everyone was listening."),
   N("For the last pose she holds one leg in the air. Nobody dares breathe. And then her stomach growls, out of all four speakers."),N("One second of silence. Then the whole crowd laughs at once, and Tabtim laughs loudest."),T("flustered","Tonight the whole festival eats together! Nobody eats alone!")]}}});}
