/* v1.91.235 (Man): อลิเซีย — famous for her face, works harder than anyone so people remember her fists. Her arc: four hundred
   unposted 2 a.m. clips, the torn hand wraps from the Lopburi market, firing the manager who told her to smile, Rin and the Lopburi
   line, her mother's own unfinished dream, smiling only when she means it, and a channel of her own: "fists, not face".
   Polite central Thai, slipping into English when flustered. */
{const c="alicia",A=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),R=(f,t)=>({n:"rin",f,t}),MOM=t=>({n:"npc",who:"Alicia's mother",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
rgdRegister(c,{
 chats:[
  {id:"ald_clips",x:[
   ["It's two a.m. and I'm still editing training clips. Not insomnia. Just… working.",[["What clip?",1,"This morning's kick practice, cut so you can see the hip turn clearly… I'm not going to post it."],["You can sleep now.",1,"Five more minutes. …Ten."],["Send it to me.",2,"…Sent. Watch alone. Don't forward it."]]],
   ["I have over four hundred clips like this on my phone. Never posted one.",[["Why not post them?",2,"…Because every time I post, the comments talk about my face, not my kick."],["Four hundred is a lot.",1,"Four hundred and seventeen. I counted yesterday."],["Keeping them for yourself is nice too.",0,"…True."]]],
   ["The clip I sent… is the kick okay? Asking like a coach, not a fan.",[["Your hip turn is beautiful.",2,"…That's what I wanted to hear."],["Good",1,"Very good how? Be specific."],["Cute",0,"…I asked about the kick, not about cute."]]]]},
  {id:"ald_wraps",x:[
   ["These hand wraps are half torn, but I bring them to every fight.",[["Your first pair?",2,"…Yes. I bought them myself at fifteen with money from singing at the Lopburi market."],["Buy new ones?",0,"I have new ones. This pair isn't for using."],["Sounds like there's a lot of stories.",1,"Plenty. I'll tell you sometime."]]],
   ["At fifteen I sang by the monkey stall at the Phra Kan shrine. Three hundred baht a day.",[["Did the monkeys steal your money?",1,"They did! Snatched my money box twice, haha."],["You've sung since you were a kid.",2,"I sang because I wanted to buy hand wraps. I never wanted to be a singer."],["You're good.",0,"…Thank you."]]],
   ["Funny, isn't it? I sang so I could box, and now the label wants me to quit boxing to sing.",[["You can choose both.",2,"…I'm learning that I can choose."],["That's darkly funny.",1,"Very dark."],["Singing pays better.",0,"…I didn't ask about income."]]]]},
  {id:"ald_smile",x:[
   ["Today the shoot team told me to smile forty times. I counted.",[["How many times did you smile?",1,"Zero real smiles. Forty fake ones."],["If you don't want to smile, don't.",2,"…Nobody's ever said that to me on a shoot."],["You have a lovely smile.",0,"…Yes. That's exactly the problem."]]],
   ["People say I don't smile much, even though I smile in the ring every time I win.",[["A winning smile is a real smile.",2,"…Yes. Nobody can order a smile like that."],["Smiling often is nice.",0,"…No."],["They don't watch boxing.",1,"They don't. Only photos."]]],
   ["…At your camp, nobody's told me to smile once. Strange.",[["Because you smile on your own anyway.",2,"…Do I? When? That's not true."],["This isn't a film set.",1,"…Yes. This is a place to train."],["Give me a smile.",0,"…That's exactly what I don't like."]]]]},
  {id:"ald_manager",x:[
   ["The label sent next month's schedule: twelve days of shoots, three of training. Mint forwarded it with three apology stickers.",[["Can't you swap them?",2,"…That's exactly what I'm about to ask him. Cheer me on a bit."],["Lots of work is good.",0,"Too much. Not good."],["Tell him no.",1,"I did. The label said we'd talk later."]]],
   ["Mr. Krit used to call clause 14.3 \"industry standard\"… now I read every contract myself.",[["You've got so much better",2,"…Rin taught me. She charges tuition in palace desserts."],["Can you manage it?",1,"I can. Slowly, but nobody can fool me anymore."],["Mint could read them",0,"Mint reads them and cries. The print's too small."]]],
   ["If the label won't cut the shoots, I'll have to negotiate myself. Can I do that?",[["You can. And Rin can help.",2,"…Rin charges in royal Thai sweets. Seems fair."],["The camp can help.",2,"…Thank you. I didn't ask for help, I was just asking."],["That's hard.",0,"…I know."]]]]},
  {id:"ald_rin",x:[
   ["Rin says my left is 0.04 seconds slower than my right. She measured it with her phone camera.",[["Rin's very detailed.",1,"Scarily detailed."],["Can you fix it?",2,"Fixable. I did three hundred extra lefts… don't tell Rin I listened."],["0.04 is tiny.",0,"In the ring it's punch lands or punch doesn't."]]],
   ["Two from Lopburi in one camp. I use feel, Rin uses numbers.",[["Together you're the best.",2,"…Rin would say 'statistically'. Yes."],["Who's more right?",0,"Neither of us is right. You need both."],["Do you argue often?",1,"Every day. But we both get better after we argue."]]],
   ["Today Rin admitted my low kick is unpredictable. She said it like an insult, but I know it's a compliment.",[["From Rin, that's the highest praise.",2,"…Yes. I've written it down."],["Rin's hard to impress.",1,"Harder than Coach Daeng."],["Insult or compliment?",0,"Praising! Can't you tell?"]]]]},
  {id:"ald_mom",x:[
   ["Mum called to say she watches my training lives every day. She's watched through a screen for ten years.",[["Your mum has never watched live?",2,"…Mum says she's afraid of distracting me. I think she's afraid of seeing me hurt."],["Your mum must be proud.",1,"…Mum doesn't say much. She just watches."],["Nice that someone watches every day.",1,"It's nice. But I want Mum ringside once."]]],
   ["Mum was a backup dancer at concerts when she was young. She never got to stand at the front.",[["You've stood at the front for her.",2,"…I never thought of it like that. Mum never said."],["Is your mum a good dancer?",1,"Better than me. I've heard people say."],["So she pushed you?",1,"…No. Mum never pushed. She just stood and watched."]]],
   ["If I invite Mum to watch a fight, will she come?",[["Try inviting her.",2,"…I'll try. If she comes, you have to sit next to her."],["She'll come.",1,"…I hope so."],["Your mum watching the live is enough.",0,"…Not enough."]]]]},
  {id:"ald_desserts",x:[
   ["Royal Thai sweets from an old shop near Talat Noi. I bought some for the whole camp.",[["You like Thai sweets?",1,"I do. You have to make them with care, no shortcuts. Like boxing."],["Thanks",2,"…Your luk chup — I picked the colours myself."],["Too sweet?",0,"…Not too sweet. Just right."]]],
   ["As an idol, the team banned sweets — afraid I'd get fat. So I ate them secretly in the bathroom.",[["Now you can eat all you want.",2,"…Yes. I fight in a weight class that can eat sweets, haha."],["You hid in the bathroom?",1,"A five-star hotel bathroom. At least it was fancy."],["Poor thing.",1,"…Don't pity me. Sweets taste better when you sneak them."]]],
   ["Auntie Daeng asked for my luk chup recipe. I don't have one. I'm just good at buying.",[["Then let's learn together.",2,"…Learn to make sweets? With you? …Okay. Not excited, though."],["Being good at buying is a skill.",1,"It's an important skill."],["Auntie Daeng will be disappointed.",0,"…I'll buy more for Auntie Daeng."]]]]},
  {id:"ald_boat",x:[
   ["Tonight, another boat ride round the island city. Nobody filming, nobody live.",[["Can I come too?",2,"…I've already booked two seats. Not booked just in case — I just booked two."],["It's fun.",1,"Peaceful. Not fun."],["Do you go often?",1,"Whenever I want to disappear from the screen."]]],
   ["On the boat I don't have to be Alicia. I can be anyone.",[["Then who are you tonight?",2,"…The Lopburi kid who sang by the monkey stall."],["Just be yourself.",2,"…What kind of myself? I'm still looking."],["You don't have to be anyone.",1,"…That's nice."]]],
   ["The boatman didn't recognise me. He said I looked a bit like some celebrity.",[["What did you say?",1,"I said I'm a boxer. He said I don't look like one, haha."],["Nice that nobody recognised you.",2,"…Good. Very good."],["Just tell him.",0,"No."]]]]},
  {id:"ald_song",x:[
   ["That song I chose myself back then — I've kept writing it. Haven't told anyone.",[["Sing me some.",2,"…Just the first verse. I've sent a voice note. Don't play it loud."],["What's the song about?",1,"It's about hands, not faces."],["Will you release it?",1,"Not yet. I'm not ready."]]],
   ["The label says this song won't sell. There's no hook for people to dance to.",[["It doesn't have to sell.",2,"…Just sing for the people who want to listen, right?"],["Add a hook.",0,"…No."],["The label won't understand.",1,"They haven't understood since year one."]]],
   ["There's no last verse yet. I've written and erased it for two months.",[["No need to hurry.",2,"…The last verse has to be the truest. That's why it's hard."],["Want help thinking?",1,"…No. This song has to be mine."],["Just write anything.",0,"…I can't."]]]]},
  {id:"ald_lopburi",x:[
   ["The old gym in Lopburi is closing. Uncle Mat is seventy-five now.",[["Who's Uncle Mat?",2,"My first teacher. The only one who told me at fifteen, 'A pretty face won't help when you get punched.'"],["Shall we visit?",2,"…Let's go. I'll bring him sweets."],["Lots of old gyms are closing.",0,"…Yes."]]],
   ["Uncle Mat is the only person who's never taken a photo with me, even now I'm famous.",[["Because he sees you as a fighter.",2,"…Yes. I only just understood."],["That's unusual.",1,"Uncle doesn't have a phone."],["That's a shame.",0,"No regrets."]]],
   ["If the gym closes, I'll buy the gym's sign to keep.",[["Buy the whole gym?",2,"…You're joking, right? I'm thinking seriously."],["A sign means something too.",1,"A wooden sign. Hand-painted."],["Why keep it?",0,"…Because I want to keep it."]]]]},
  {id:"ald_words",x:[
   ["Have you noticed I mix in English when I'm flustered?",[["Noticed from the start.",2,"…Oh no. From the very start?"],["Never noticed.",0,"…Good."],["Cute",1,"I'm not trying to be cute!"]]],
   ["As an idol, the team made me speak English on lives to seem international. Now it slips out when I'm flustered.",[["It's a handy flustered signal.",2,"…Then you'd catch me every time. Not fair."],["Can you stop?",1,"I'm trying."],["That's funny",0,"…"]]],
   ["Today I spoke only Thai with you all day. That means I wasn't flustered at all.",[["Really?",1,"Really… totally."],["One slipped out just now.",2,"…That doesn't count!"],["Great job",1,"Thank— thank you."]]]]},
  {id:"ald_fans",x:[
   ["A fan wrote to say they've stopped supporting me because I cut my hair short.",[["Are you sad?",1,"…A little. They'd cheered for five years."],["Short hair suits boxing.",2,"It does. No tying it back, nothing to grab."],["Why did you cut it?",0,"…Because I wanted to."]]],
   ["But someone else wrote saying she started boxing because she watched my fight. She's thirteen.",[["That's the fan who matters.",2,"…Yes. I wrote that kid back. Two pages."],["I'm happy for you",1,"I'm so happy."],["Thirteen is still young.",0,"I started at fifteen. Not that young."]]],
   ["I want lots of fans like that kid, more than people who like my long hair.",[["It'll happen.",2,"…Thank you. I'll make it happen."],["You can have both kinds.",1,"Sure, but I'd choose the first kind."],["People who like long hair are fine too.",0,"…"]]]]},
  {id:"ald_late",x:[
   ["Can't sleep. Not because I miss anyone. Because of coffee.",[["How many coffees?",1,"One. At nine a.m.… the coffee probably isn't why."],["Then let's talk till you're sleepy.",2,"…Okay. Let's talk about anything that isn't me."],["You can sleep now.",0,"I told you, I can't sleep."]]],
   ["Tell me about you. I don't know anything about you except camp stuff.",[["I like fried rice late at night.",1,"…Noted. Not written down — remembered."],["As a kid I wanted to be a footballer.",2,"What position? …I won't tease."],["There's nothing worth telling.",0,"Of course there is."]]],
   ["…I'm sleepy now. Thanks for talking. I didn't talk because I was lonely.",[["Got it. Sweet dreams.",2,"…Sweet dreams."],["It's okay to be lonely.",2,"…A little. Good night."],["Bye",0,"Bye."]]]]},
  {id:"ald_stage",x:[
   ["What's the difference between a concert stage and a boxing ring — people always ask.",[["What do you answer?",1,"At a concert, the audience wants me pretty. In the ring, my opponent wants me down. I prefer the second."],["The ring is more real.",2,"…Yes. In the ring nobody pretends."],["Concerts are more fun.",0,"…For the audience, maybe."]]],
   ["But before the last song, when the lights go out for one second — I love that moment.",[["Why?",2,"Because nobody can see my face… one second where I'm just a voice."],["Nice and dark.",1,"It's nice and dark."],["That's unusual.",0,"…"]]],
   ["Next concert, I'll make the blackout longer and sing a song I wrote myself.",[["I'll definitely be there.",2,"…Stand in the same spot. I'll find you."],["Did the label agree?",1,"They didn't. I'm doing it anyway."],["Good",1,"…Thank you."]]]]},
  /* when she is yours */
  {id:"ald_l1",need:G=>rgdL(G,c),x:[
   ["I changed my LINE profile picture to a photo of hands, not my face. Whoever asks, I won't say whose.",[["Whose hands?",2,"…The hands that hold pads for me. Why ask? You know."],["Why a photo of hands?",1,"Because there are plenty of photos of my face online already."],["Nice photo.",1,"…Thank you."]]],
   ["A reporter asked today if I have a boyfriend. I said, 'That's not about boxing.'",[["Great answer.",2,"…But I smiled while answering, so the reporters knew."],["You can just tell them.",1,"Not yet. It'd become content."],["Don't tell anyone.",1,"Not telling… but smiling."]]],
   ["…Nothing. I just wanted to message you. You don't have to reply.",[["Replying anyway.",2,"…I knew you would."],["Missed you too.",2,"…I didn't ask. But that's nice."],["OK",0,"…That's all you're replying?"]]]]},
  {id:"ald_l2",need:G=>rgdL(G,c),x:[
   ["I wrote my label a new contract. Not one 'forever' in it.",[["I'm proud of you.",2,"…Rin helped read, you cheered, I wrote it. Good team."],["Did the label agree?",1,"They agreed. I threatened to go to another label, haha."],["Read it to me.",1,"Twelve pages. I could read it to you before bed."]]],
   ["The label wanted one change: a live once a month. I think that's fair.",[["You could do the live while training.",2,"…A live of me wrapping my hands. No music, no make-up. The label will get a headache."],["Isn't that giving in too easily?",1,"I got every clause I wanted. Giving one up costs nothing."],["Good",0,"…Okay."]]],
   ["Rin says I read contracts faster now. Three nights down to one.",[["You really have improved.",2,"…Still using the same red pen."],["Rin helps a lot",1,"She does. But I found the last clause myself."],["One night's still a late night",0,"…Two a.m. Same as always."]]]]},
  {id:"ald_l3",need:G=>rgdL(G,c),x:[
   ["Mum's asking what you can eat. She'll cook for you. She's never cooked for anyone I've brought before.",[["I eat anything.",1,"…She'll really make everything. Be warned."],["I most want to try her cooking.",2,"…If Mum heard that she'd cry. She's a quiet crier."],["She doesn't have to",0,"Mum wants to go to the trouble."]]],
   ["When I was little, Mum made me omelette rice every day before I went to sing at the market.",[["I'd love your mum's omelette.",2,"…I'll tell Mum. She'll load it with minced pork like when I was little."],["Your mum takes good care of you.",1,"She does. Quietly."],["Just ordinary omelette rice.",0,"…It's not ordinary."]]],
   ["I've never taken anyone home. You're the first. Not saying that to make you nervous.",[["Still nervous.",2,"…Me too."],["What an honour.",1,"…Too formal."],["Where's your home?",1,"Lopburi. Near the Phra Kan shrine. Watch out for monkeys."]]]]},
  {id:"ald_l4",need:G=>rgdL(G,c),x:[
   ["The last verse of the song I'm writing — I finally finished it.",[["Can I hear it?",2,"…You'll hear it with everyone else at the concert. I'll sing it for the first time there."],["What did it say?",1,"Not telling. You have to listen."],["Congratulations.",1,"…Thank you."]]],
   ["That verse is about someone who saw my hands before my face.",[["I know who it's about.",2,"…Don't say it out loud. I'm already embarrassed."],["That's touching.",1,"I haven't even heard it yet!"],["Who?",0,"…Are you serious?"]]],
   ["Next concert, stand in the same spot. When the lights go out, I'll sing that verse.",[["Same spot, for sure.",2,"…I won't point anymore. I'll just sing."],["Bring a light stick in your colour",1,"…Wave it in time like before."],["What if I can't make it?",0,"…You have to."]]]]},
  {id:"ald_l5",need:G=>rgdL(G,c),x:[
   ["Today I smiled in a photo without anyone telling me to. The photographer was shocked.",[["What made you smile?",2,"…Because you were pulling a weird face behind the camera. Don't do that again… you can."],["Did the photo come out nice?",1,"It's pretty. But I like it because it's real."],["Smile often.",0,"…No ordering, please."]]],
   ["People in the comments say I look happy in this photo. Not one says pretty.",[["The best ever.",2,"…Yes. The best I've ever posted."],["You look beautiful too.",1,"…No need to say so. I don't need it… a little."],["People have changed.",1,"I changed. People followed."]]],
   ["I'll post photos like this again, if I have reasons to smile.",[["Then I'll take them",2,"…Take them when I'm not looking. Otherwise they're not real."],["Whatever you like.",1,"It is"],["Post every day.",0,"No."]]]]},
  {id:"ald_l6",need:G=>rgdL(G,c),x:[
   ["My birthday falls when the Lopburi sunflowers bloom. Every year the team takes me to shoot in the fields, but I've never really looked at them.",[["Let's just go and look this year",2,"…Not a single photo. Promise."],["Must be beautiful",1,"It is. In photos."],["Photos are nice, though",0,"…Okay."]]],
   ["When I was little, Mum bought me one sunflower every birthday. She said it turns to the sun the way I turn to the stage.",[["What do you turn to now?",2,"…Not telling. You already know."],["Your mum was right",1,"She's always right. It's annoying."],["Sunflowers are pretty",0,"It is"]]],
   ["This year I want the fifteenth, all day. No work, no training. Just you.",[["Sure. Booked.",2,"…I booked it first. Three months ago."],["One hour of training?",0,"…No."],["Where shall we go?",1,"The sunflower fields. Before dawn, before the crowds."]]]]},
  {id:"ald_vs_rin",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="rin"&&x.b===c)||(x.a===c&&x.b==="rin"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Fought Rin. Rin read eighty percent of me; the other twenty I confused her.",[["That twenty is what makes you you.",2,"…Yes. Rin said the same, in statistics."],["Was it fun?",1,"Fun. More tiring for the brain than the body."],["Who won?",0,"…Does it matter?"]]],
   ["After the fight Rin handed me a sheet — a graph of my movement over all five rounds.",[["Rin gives presents the Rin way.",2,"…Yes. The best present this year."],["Can you read the graph?",1,"I can. I retreat to the left too much."],["That's unusual",0,"…It's not strange."]]],
   ["Two from Lopburi in one camp. Your teachers must be proud.",[["Of course",2,"…I'll send the graph to Uncle Mat. He won't be able to read it, haha."],["Spar together often.",1,"Every Wednesday."],["Good",0,"…Okay."]]]]},
  {id:"ald_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["The new room doesn't have a big mirror. I like that.",[["Why do you like that?",2,"…Because I don't have to look at my face all the time."],["Want me to buy you a mirror?",0,"No need!"],["Isn't the room small?",1,"Ten times smaller than the condo, but warmer."]]],
   ["First night: Fah asked for a selfie, Kati for an autograph, Rin for my height data.",[["Everyone's excited.",2,"…I gave them everything except my weight."],["Annoying?",1,"No. It's nice. Nobody asks me to smile."],["You really are famous.",0,"…Here I don't have to be famous."]]],
   ["Auntie Daeng gives me more rice than anyone. She says I'm too skinny.",[["Auntie Daeng cares.",2,"…Nobody's ever worried I'm too thin. Everyone worries I'll get fat."],["Eat it all.",1,"Finished it all. And asked for more."],["Auntie Daeng gives everyone a lot.",1,"…Let me think I'm special."]]]]}],
 hearts:{
  30:G=>[{...N("2:15 a.m. Your phone buzzes. Alicia has sent a clip with no message — thirty seconds of kicks, no make-up, no music."),bg:"camp_night"},
   N("Five minutes later a message follows: 'Sent by mistake.' A minute after that: 'Not by mistake.'"),
   A("flustered","(calling) …Clip four hundred and eighteen. I wanted someone to watch it. Just one person."),
   A("sad","Everyone who watches my clips looks at my face first. I want to know if anyone looks at my kick first."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"At second twelve, your hips turn a little slower than on the first kick\"",3,[A("flustered","…You really watched the kick."),A("happy","At second twelve I was tired. Nobody's ever caught that. Thank you.")]),
    C("\"I've watched it three times and haven't looked at your face yet\"",3,[A("flustered","…Liar."),A("happy","But it's a lie I want to believe.")])]},
   A("happy","…Clip number 419, tomorrow. I'll send it.")],
  85:G=>[{...N("Alicia sets a stack of paper on the table. The heading reads 'CONTRACT'. She has already signed; the other box is empty."),bg:"rooftop"},
   A("flustered","It's not a real contract. Joking… half joking."),
   N("Clause 1: Nobody has to smile if they don't want to · Clause 2: Look at the hands before the face · Clause 3: No 'forever' · Clause 4: But 'every day', auto-renewing"),
   A("flustered","Clause four… I wrote it at two a.m. Rin says legally it's 'forever' in disguise."),
   {n:"nar",t:"What do you do?",choice:[
    C("Sign in the empty box",4,[A("happy","…You actually signed."),A("flustered","I'll keep it in the same bag as my first hand wraps.")]),
    C("\"Add clause 5: every 15 December belongs to Alicia alone\"",4,[A("flustered","…You remember that day every year."),A("happy","Added. Clause five, in your handwriting.")])]}]},
 ms:[
  {bg:"dorm_room",steps:G=>[N("Half past two in the morning. Alicia opens her laptop: a folder called 'Not posting', four hundred and seventeen clips in date order, going back three years."),
   A("sad","I edit every clip myself so you can see the hips, the feet, the guard… but every time I go to post, I think about the comments."),
   A("sad","'So pretty' 'Single?' 'Why box, what a waste of a face'… not one person talks about the kick."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Post one clip, the one you're proudest of, and turn comments off for now\"",4,[A("flustered","…You can turn comments off? I didn't know."),N("Alicia picks a thirty-second low-kick clip — no music, no make-up — captions it 'Low kick, rep 300', and presses post with a shaking hand."),N("By morning it has more shares than any of her idol clips. Coaches from several camps share it with the note 'Watch the hips.'")]),
    C("\"Post it, and let's read the comments together\"",4,[N("The clip goes up at 3:05 a.m. For the first ten minutes, comments about her face still come — then suddenly one: 'Lopburi-style hip turn. Who's your teacher?'"),A("happy","…The first person to ask about boxing. I'll answer only this one.")])]},
   A("happy",rgdYL(G,c,"…I'll send you the next clip before I post it. Check my hips for me.","…Thank you for watching my kicks before my face."))]},
  {bg:"lopburi_monkeys",steps:G=>[N("Lopburi. An old gym behind the Phra Kan shrine with a hand-painted sign, 'Uncle Mat's Gym'. Three monkeys sit on the tin roof."),
   {n:"npc",who:"Uncle Mat",t:"…Alicia. What are you doing here? The gym's closing."},A("sad","I brought you something, Uncle. The royal Thai sweets you like."),
   N("Uncle Mat opens a drawer in his wooden desk and takes out a brittle old receipt: 'Hand wraps, 1 pair, 280 baht. Buyer: the girl singing by the monkey stall.'"),
   {n:"npc",who:"Uncle Mat",t:"That day you paid with fifty-six five-baht coins. I kept the receipt, because nobody had ever bought hand wraps with busking money."},
   A("sad","…You never took a photo with me. I thought you weren't proud."),
   {n:"npc",who:"Uncle Mat",t:"Everyone takes photos of you. I don't need to. I see your punches every day."},
   {n:"nar",t:"Alicia turns to you, eyes brimming.",choice:[
    C("\"This gym can't close. Sirichai and Alicia will look after it together\"",4,[{n:"npc",who:"Uncle Mat",t:"…I'm old now."},A("happy","You teach, I pay the electricity, the camp finds kids. Don't you dare refuse.")]),
    C("Ask to take a photo of Uncle Mat and Alicia — their first",4,[{n:"npc",who:"Uncle Mat",t:"…One photo. Just the hands."},N("The photo is Uncle Mat's wrinkled hand holding Alicia's hand, wrapped in the old half-torn wraps."),A("flustered","…The best photo I've ever had.")])]},
   A("happy","These wraps — 280 baht, fifty-six coins… I'll tell this story every time someone asks why I'm famous.")]},
  {bg:"cafe",steps:G=>[N("A café in Bangkok. Sportygal's label executive lays the schedule on the table: twenty days of shoots, zero days of training. Mint sits beside Alicia, hugging her folder tight."),
   {n:"npc",who:"Label executive",t:"Put boxing on hold, sweetie. Your face is trending right now — smile lots, post lots. We'll talk next year."},
   A("sad","…You said that last year too."),
   N("Alicia takes out the same red pen from the night she read the Naka League contract and sets it on the table, hand steady."),
   {n:"nar",t:"Alicia turns to you.",choice:[
    C("\"You can say it yourself. I'm right here\"",4,[A("happy","(turning to the label executive) Thank you for looking after the band for five years. But my schedule — from today, Mint and I set it ourselves."),{n:"npc",who:"Label executive",t:"How can you possibly manage yourself?!"},{n:"npc",who:"Mint",img:"mint_flustered",t:"I-I'm on Alicia's side!"},A("happy","Rin reads my contracts, Sirichai helps with boxing, and I read my own heart.")]),
    C("Slide the schedule over to her and hand her the pen",4,[N("Alicia draws red lines through fifteen shoot days and writes 'TRAINING' over each one."),A("happy","Five days of shoots, fifteen of training… if you don't agree, I'll terminate under clause 9.2, which Rin underlined for me.")])]},
   A("flustered","…I just negotiated with the label myself for the first time. Oh my god. I actually did it."),
   A("happy","I'm not scared… a little scared. But mostly relieved.")]},
  {bg:"lopburi_monkeys",steps:G=>[N("Uncle Mat's training yard, Sunday. Alicia and Rin spar for ten Lopburi kids. Rin has set up three cameras; Alicia ignores them all."),
   R("happy","The data says you kick left after a right hand seventy-three percent of the time."),A("happy","The data doesn't know I'll kick right next time."),
   N("Alicia really does kick right. Rin dodges by a hair; the kids scream across the yard."),
   R("pout","…The remaining twenty-seven percent, I call 'the Alicia variable'."),
   {n:"nar",t:"They both turn to you.",choice:[
    C("\"Design a move together — our camp's Lopburi move\"",4,[N("Half an hour later there's a new move: a right hand following Rin's data, then a kick from Alicia that no data could predict."),R("happy","The move's name… 'Margin of Error'."),A("happy","No! It's called 'Lopburi Monkey'. The kids voted.")]),
    C("\"Each of you teach half the kids\"",4,[N("Rin teaches five kids to count their footwork; Alicia teaches the other five to close their eyes and feel the distance. The two groups pair up again and laugh."),A("happy","…Rin and I teach differently, but the kids get both.")])]},
   R("happy","Two from Lopburi… statistically, we should beat every camp."),A("happy","By feel, we've already won.")]},
  {bg:"home_alicia",steps:G=>[N("A small townhouse in Lopburi. Alicia's mother has made omelette rice with minced pork — more pork than egg."),
   MOM("I didn't know what to make, so I made what you liked as a kid… nothing fancy."),
   N("After the meal, her mother opens an old shoebox. Inside is a photo of a young woman in a dancer's costume, standing in the very back row of a concert stage."),
   MOM("I danced at the back for six years and never stood at the front. The night you first went on stage, I watched on a screen and cried all night."),
   MOM("I didn't dare watch live because I was afraid you'd think I wanted you to do it for me… I didn't. I'm just proud."),
   A("sad","…Mum, I never knew you used to dance."),
   {n:"nar",t:"Alicia turns to you.",choice:[
    C("\"Next concert, Mum sits in the front row with me\"",4,[MOM("…The front row?"),A("happy","Front row, Mum. Next to this one — he waves the light stick in time. Help him keep the beat.")]),
    C("\"Could we see you dance a little?\"",4,[MOM("…I'm old now."),N("Her mother gets up and dances a section in the middle of the living room, so precise Alicia's jaw drops; then she joins in, and mother and daughter laugh until they're out of breath."),A("flustered","…Mum really does dance better than me.")])]},
   A("happy","Mum wasn't just standing and watching… she watched because she didn't want me to choose for her sake.")]},
  {bg:"tvstudio",steps:G=>[N("A sports-drink ad shoot. The photographer says 'Smile a little, Alicia' for the fifteenth time."),
   A("sad","(walking off set) …Five minutes, please."),
   N("Behind the set, Alicia sits on an equipment case, expressionless."),
   A("sad","Every time someone tells me to smile, it feels like my face isn't mine."),
   {n:"nar",t:"What do you do?",choice:[
    C("Talk to the photographer — ask to shoot her really hitting pads, no orders to smile",4,[N("The photographer agrees. You hold pads; Alicia hits them full power for five rounds, drenched in sweat."),N("In round five you trip over a cable and land on your backside. Alicia bursts out laughing across the studio as every shutter fires."),A("flustered","…That shot's unusable. I'm smiling too wide."),N("That photo ends up on billboards all over Bangkok.")]),
    C("\"Smile when you want to. If not, don't\"",4,[A("sad","…And what if I don't feel like smiling all day?"),N("You don't answer — just hand her one luk chup shaped like a grumpy pink pig."),A("happy","…A grumpy luk chup. Just like me. Oh no."),N("Alicia laughs, then walks back onto the set by herself.")])]},
   A("happy","The photographer wants you tripping over cables at every shoot… joking.")]},
  {bg:"rooftop",steps:G=>[N("The camp rooftop. Alicia sets up one camera — no ring light, no make-up artist, just a phone on a tripod and the old half-torn hand wraps on the table."),
   A("happy","(to the camera) Hello. This channel is called 'Fists, Not Face'. Each clip teaches one basic, for girls who want to box but get told it'd be a waste of a pretty face."),
   A("happy","Clip one: hand wrapping… this pair cost two hundred and eighty baht. I bought them with fifty-six five-baht coins when I was fifteen."),
   N("A twelve-minute clip. No edits, no music, not a single fake smile. Two real ones: when she talks about Uncle Mat, and when she looks past the camera at the person holding the tripod."),
   N("In the morning, the first comment is from the thirteen-year-old who once wrote to her: 'I wrapped my hands like you did. Is this right?'"),
   {n:"nar",t:"Alicia turns the screen to show you.",choice:[
    C("\"Reply to that kid before anyone\"",5,[A("happy","…Replied. 'That's right. Wrap the wrist once more and your punches won't hurt.'"),A("flustered","I cried while typing. Don't tell anyone.")]),
    C("\"That kid really did wrap it right\"",5,[A("happy","…Yes. Wrist nice and tight. I zoomed in three times.")])]},
   A("happy",rgdYL(G,c,"Next clip is the guard… hold the tripod again, okay?","Next clip is the guard. I bought my own tripod.")),N("(All seven chapters of Alicia's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. People recognise Alicia, and a queue for photos stretches from the stadium gate."),
   A("sad","…I came to cheer for the camp, not for photos."),
   {n:"nar",t:"What do you do?",choice:[
    C("Get her into the sack race — people will watch the race instead",4,[N("Alicia hops way ahead in her sack, falls at the finish line and laughs out loud. The crowd laughs with her; nobody raises a camera."),A("happy","…A sack race. Don't post this in the camp group chat.")]),
    C("Shield her and take her to sit with the pink cheer squad",4,[N("Alicia sits at the very back of the cheer squad in a cap, shouting for Fah in the relay until she's hoarse."),A("happy","…Nobody recognised me, because my voice isn't pretty when I shout, haha.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong at the pond outside town. Alicia doesn't buy a pretty krathong from a stall; she sits folding banana leaves herself though she has no idea how."),
   A("flustered","I don't know how to fold. Don't help… you can help."),
   {n:"nar",t:"One lopsided krathong, done.",choice:[
    C("Float that lopsided krathong together",4,[N("The krathong tilts to one side but doesn't sink, drifting further than plenty of pretty ones."),A("happy","…Not pretty, but it floats. I like it.")]),
    C("\"What did you wish for?\"",3,[A("flustered","…That I'll be able to fold a krathong next year."),A("happy","And to fold one with the same person again. That's all.")])]}]],
  ["cny","fair",G=>[N("Chinese New Year in Yaowarat, the whole street red. Alicia wears a face mask and cap so no one recognises her."),
   A("happy","Mum's grandmother was Chinese. Every Chinese New Year Mum brought me here to pray and buy khanom kheng."),
   {n:"nar",t:"Alicia hands you a red ang pao envelope.",choice:[
    C("Open the envelope",4,[N("There's no money in the envelope — just a small folded note in her handwriting: 'One Smile Voucher. Valid whenever you want to see me really smile.'"),A("flustered","…Not for using now! Keep it!")]),
    C("Give her an ang pao back — with one luk chup inside",4,[A("flustered","…The grumpy-faced luk chup? The same one?"),A("happy","You kept it? …It's gone hard. I'll make you a new one.")])]}]],
  ["songkran","songkran",G=>[N("Songkran in Lopburi. Alicia takes you to pour water for her mother, then for Uncle Mat at the gym."),
   {n:"npc",who:"Uncle Mat",t:"Pour it over my hands. Not my head — I've got no hair left."},
   N("A big troop of monkeys from the Phra Kan shrine snatches two water bowls. Alicia chases them half way down the lane."),
   {n:"nar",t:"What do you do?",choice:[
    C("Help chase the monkeys",4,[N("You both chase the monkeys until you're soaked. You get one bowl back; the monkeys keep the other."),A("happy","…The monkeys win this year. Next year we take it back.")]),
    C("Splash Alicia while her back is turned",4,[A("flustered","…! You!"),N("Alicia splashes back as accurately as a low kick. Uncle Mat laughs so hard he has to sit on the ring apron.")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("Three months. Alicia sends a file at two a.m. called 'Clip 501'. It isn't a training clip."),
   N("It's a montage of brief moments she secretly filmed over three months: your hand holding pads, your hand passing water, your hand unwrapping her hands. Not a single face."),
   A("flustered","…I didn't make it to be touching. I made it because I was free. At two a.m.")]],
  [26,"kitchen",G=>[N("Half a year. Alicia has been learning to make luk chup with Auntie Daeng for three weeks. Today she finished a tray; not one looks like its fruit."),
   A("flustered","This one's a mango… this one's a mango too. They're all mangoes. Mangoes are all I can make."),
   {n:"nar",t:"What do you say?",choice:[C("\"The best mango I've ever eaten\"",4,[A("happy","…You don't have to lie. But thank you.")]),C("Mould one luk chup into a boxing glove for her",4,[A("happy","…A glove! How? All I can make is mangoes.")])]}]],
  [52,"rooftop",G=>[N(rgHSeen(G,"alicia",70)?"One year. The camp rooftop at sunset. Alicia brings out the same acoustic guitar from that night.":"One year. The camp rooftop at sunset. Alicia brings out an acoustic guitar she's never played in front of anyone."),
   A("flustered",rgLSeen(G,"alicia",8)?"At the concert I sang this for tens of thousands of people… Today I want to sing it just for you. All four verses, no mic, nobody else listening.":rgHSeen(G,"alicia",70)?"That night on the rooftop I only got through half the song… Today it has all four verses. You're the first to hear the whole thing.":"A song I wrote myself. Four verses. I've never sung the whole thing for anyone."),
   N("She sings about hands holding pads, hand wraps that cost two hundred and eighty baht, and someone who watched her kicks before her face. Her voice trembles only on the last verse."),
   {n:"nar",t:"The song ends.",choice:[C("Clap slowly and ask to hear it again",4,[A("happy","…Once more, and next time at the concert. Stand in the same spot.")]),C("\"The third verse is the best\"",4,[A("flustered","…I rewrote the third verse twelve times. You could tell.")])]}]]],
 cards:{
  rgd_al_n:{r:"N",t:"Clip No. 418",hint:"Read Alicia's first chapter",bg:"dorm_room",need:G=>!!G.seen.rgd_alicia_ms_0,steps:[N("A laptop screen at three a.m. A thirty-second low-kick clip, shares climbing nonstop. Top comment: 'Watch the hips.'"),A("happy","…The first comment about my kick. I screenshotted it.")]},
  rgd_al_r1:{r:"R",t:"Fifty-Six Coins",hint:"Alicia returns to Uncle Mat's gym in Lopburi",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_1,steps:[N("A brittle receipt in a small frame on Alicia's wall: 'Hand wraps, 1 pair, 280 baht. Buyer: the girl singing by the monkey stall.'"),A("happy","Uncle Mat gave it to me. He said he'd kept it long enough.")]},
  rgd_al_r2:{r:"R",t:"The Red Pen",hint:"Alicia takes charge of her own schedule",bg:"cafe",need:G=>!!G.seen.rgd_alicia_ms_2,steps:[N("Next month's schedule is covered in red. Photo-shoot days are crossed out and 'TRAINING' written over them in Alicia's right-slanting hand."),A("flustered","…This pen's almost out of ink. I use it a lot.")]},
  rgd_al_sr:{rev:1,r:"SR",t:"The Alicia Variable",hint:"Alicia and Rin design a move together in Lopburi",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_3,steps:[N("Uncle Mat's gym. Rin writes figures on the whiteboard; Alicia erases the last number and draws a monkey instead. Ten kids laugh."),R("pout","…The remaining twenty-seven percent."),A("happy","It's the Lopburi monkey!"),R("pout","A monkey is not a variable."),
   N("A monkey hops in through the window, takes the marker out of Rin's hand, and leaves the way it came."),N("Rin looks at the window for a long time, takes out her spare pen, and writes “Monkey” in the last box."),A("happy","Science wins!"),
   R("flustered","…Seventy-three per cent is the plan. The rest is monkey. Write that down, everyone."),N("In her next fight Alicia won with a move that wasn't in the plan. Rin filed it under the name “Monkey”.")]},
  rgd_al_ssr:{rev:1,r:"SSR",t:"Fists, Not Face",hint:"Alicia's last chapter",bg:"rooftop",need:G=>!!G.seen.rgd_alicia_ms_6,steps:[N("Evening on the camp roof. Alicia has set up the camera herself. No crew, no lights. Take one is gone because she forgot to press record."),A("flustered","…Eighteen minutes. I was really good, too."),N("In take two the neighbour's rooster crowed. In take three she blew the camera a kiss out of habit, and deleted it on the spot."),
   Q(["“You don't have to talk. Just wrap your hands.”",A("flustered","Just wrap my hands… nobody's going to watch that."),N("She says that, but her hands have already begun.")],["Go and stand behind the camera",A("happy","Right there. Then I'll know where to look.")]),
   N("Take four. Alicia wraps her hands for the camera, the old half-torn wraps beside her. She looks up past the lens and smiles. A real one."),A("happy","This channel is called 'Fists, Not Face'… that smile doesn't count. That one was for the person behind the camera."),
   N("Nineteen people watched it that first night, seven of them from the camp. The first comment said, “Wrapped a finger too loose.” Signed, Uncle Mat."),N("Alicia reads it and smiles wider than she did at a million views.")]}}});}
