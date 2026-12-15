/* v1.91.461 (Man 15 Dec): the four regional champions get the same "inner side" as the five heroines, once they train with us —
   a hint scene, a chat that opens the subject, a wound scene with a good and a bad answer, a second chance after a bad answer,
   and camp talk that changes once it is resolved. Facts: claude/champion-depth.md.
   Baibua — two selves (fierce in the ring, the smiling spa receptionist off it, not sure which one is her)
   Tabtim — never good enough yet, wants to reach the national top · Alicia — band and boxing both, tired but loves both
   Chaba — can't read or show feelings, lonely, never been to karaoke or a night market with friends.
   Also Alicia's concert weeks: every 4–6 weeks she sings with Sportygal — no fights that week, half training, the camp takes a share. */
const rdF=(G,c)=>G&&G.F&&G.F[c];
const rdIn=(G,c)=>typeof rgdIn==="function"&&rgdIn(G,c);
const rdWk=(G,c)=>{const f=rdF(G,c);return f&&f.joinAbs!=null?gameWeek(G)-f.joinAbs:-1;};
const rdB=(G,c)=>(rdF(G,c)&&rdF(G,c).bond)||0;
const rdFl=(G,k)=>!!(G.flags&&G.flags[k]);
const rdSet=(G,k,v)=>{(G.flags=G.flags||{})[k]=v;};
const rdGo=G=>typeof rgdGap!=="function"||rgdGap(G);
const rdMk={fx:G=>{if(typeof rgdMark==="function")rgdMark(G);}};
const rdChatSeen=(G,c,id)=>!!(G.chatSeen&&Array.isArray(G.chatSeen[c])&&G.chatSeen[c].includes(id)); /* chat.js keeps G.chatSeen[fighter]=[chat ids] */

/* ---------- chats ---------- */
const RD_CHATS={
 baibua:{id:"bbx_smile",need:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=3&&rdB(G,"baibua")>=40&&!!(G.seen&&G.seen.bbx_hint),x:[
  ["At home I've stood at the spa's front desk since I was fifteen. 'Hello, welcome.' Over a hundred times a day.",[["Standing all day?",1,"Nine in the morning to six in the evening. Weekends too."],["You must be good at smiling.",2,"…I smile until my cheeks cramp. At night I have to massage my own cheeks."],["Sounds like an easy job.",0,"…Yes. Easy."]]],
  ["A customer threw a cold towel in my face for waiting too long. I still smiled and said sorry to him.",[["You did nothing wrong at all.",2,"…Mum says a spa family's daughter has to be sweet. She isn't unkind. She just wants the customers to love me."],["He was awful.",1,"That day I kicked the bag behind the house until it split."],["Customers come in all kinds.",0,"…Jao."]]],
  ["Sometimes I wonder. The one who smiles at the counter, or the one who shouts in the ring. Which is me?",[["We'll find the answer slowly, together.",2,"…I still don't know. But asking you makes it a little lighter."],["It's both of them.",1,"…Maybe."],["Maybe you're overthinking it.",0,"…Sorry."]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["Manager, if someone's a regional champion and still feels like she's rubbish, is that normal?",[["It's normal. Good fighters often think that.",2,"…Really? I thought I was the only weird one."],["Bad at what?",1,"Left kick half a beat slow, lead punch too light, footwork like a buffalo ploughing a field. I have a list, haha."],["You're amazing.",0,"Haha, you sound like my mum."]]],
  ["There are a dozen fighters in Isan better than me who just didn't enter. Nil says a regional belt is just a regional belt.",[["He's wrong.",1,"…I know. But that line rings in my head every time I win."],["Then how far do you want to go?",2,"The national top! I want the whole country to know what the Orange Cat's kick is like."],["Don't listen to him.",0,"Haha, I already listened."]]],
  ["But don't tell anyone, manager. Everyone thinks Tabtim never gets stressed.",[["I promise, jao.",2,"…Thanks. In this camp only you know."],["Why keep it to yourself?",1,"Because I'm the one who makes everyone laugh. If I'm stressed, the long table goes quiet."],["You can tell me when you're stressed.",1,"…I just did, haha."]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["You know, every interview has the same question: 'If you had to choose between the band and boxing, which would it be?'",[["What do you say?",2,"I say I don't choose. And the headline always says 'Alicia still can't decide'."],["How often do they ask?",1,"Sixty-one times. I counted."],["Just pick one and be done.",0,"…That's exactly what they say."]]],
  ["Nobody asks a singer who loves cooking to choose. But when it's a woman who boxes, everyone rushes her to choose.",[["Because you're too good at both.",2,"…Huh. That's a new answer. Let me write it down for the next interview."],["That's really unfair.",1,"Not fair at all. But I'll make it look normal."],["Maybe they worry about your health.",1,"For some of them, yes. I know."]]],
  ["Some nights I finish singing at one and have to get up to train at five. I secretly think too that it'd be easier with just one.",[["Thinking it doesn't mean you lost.",2,"…Thank you. I was afraid that just thinking it meant I'd given up."],["Which one would you keep?",0,"…No. I don't want only one. I'm just tired."],["Tell me when you're tired.",2,"Deal. But you have to pick up at one in the morning."]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["…Karaoke. How do you sing it?",[["Pick a song and sing along with the screen.",1,"…That's all? Not hard."],["You've never been?",2,"…Never."],["Why do you ask?",1,"…Nothing."]]],
  ["As a kid, up at four, out on the boat with Dad, back to train, train again in the evening. School friends went to the night market on Fridays. Chaba never went.",[["Nobody invited you?",2,"…They asked once. Chaba said she was busy. Then nobody asked again."],["That's a tiring life.",1,"…Not tired. Used to it."],["A night market is just a market.",0,"…Mm."]]],
  ["Mali cried today. Chaba asked why she was crying and she cried harder. …Chaba said the wrong thing again, didn't she?",[["Not wrong, but try asking 'Are you okay?'",2,"…'Are you okay.' …Got it."],["Mali probably wanted a hug more.",2,"…Hugs. Chaba isn't good at hugs. Is three seconds enough?"],["Forget it.",0,"…Mm."]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Thursday-afternoon sparring. Baibua and Kati are in the ring. Kati mistimes a kick."},
  {n:"baibua",f:"angry",t:"Come on! Is that all? Again!"},
  {n:"nar",t:"It's loud enough that the kids hitting bags all turn at once. Baibua steps in again, an elbow missing Kati's chin by a hair."},
  {n:"nar",t:"The bell ends the round. Baibua ducks through the ropes and bows to Kati at once."},
  {n:"baibua",f:"flustered",t:"Sorry, sorry! Does it hurt? Want some cold water? I'll get it."},
  {n:"kati",f:"surprised",t:"Wait, who was that just now?"},
  {n:"baibua",f:"happy",t:"It was me… I think."},
  {n:"nar",t:"Baibua laughs softly and goes for water, but the hand holding the glass is still shaking."}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Baibua's latest fight clip is all over the feed, the moment she shouts at her opponent cut into a loop."},
  {n:"nar",t:"Top comment: 'Rough as a man, not cute at all.' Second: 'Different person in and out of the ring. Fake much?'"},
  {n:"nar",t:"That evening Baibua's mother calls. You hear her through the speaker as you pass the room."},
  {n:"nar",t:"'A customer at the spa saw the clip and asked if that was our Bua from the front desk. I said yes… When you come down from the ring, come back as our Bua, all right?'"},
  {n:"baibua",f:"happy",l:"casual",t:"Yes, Mum. I know."},
  {n:"nar",t:"Ten at night, the dressing-room light is still on. You see Baibua at the mirror, giving the spa-counter smile, then the ring face, back and forth."},
  {n:"baibua",f:"surprised",l:"casual",t:"…Manager, I'm not doing anything strange."},
  {n:"baibua",f:"pout",l:"casual",t:"I'm just… trying to see which face is really me."},
  {n:"baibua",f:"pout",l:"casual",t:"In the ring I can shout and I'm not afraid of anyone. Out of it I say sorry to everyone and smile at everyone. People like the Bua who smiles. But the Bua who smiles is tired."},
  {n:"baibua",f:"pout",l:"casual",t:"And if the one who shouts is really me, then I'm not the good girl my mother wants, am I?"},
  {n:"nar",t:"Baibua looks in the mirror, not smiling.",choice:[
   {t:"No need to rush to decide which one is the real you. Here at the camp you don't have to smile to please anyone. If you don't feel like smiling, don't.",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…I don't have to smile?"},
    {n:"nar",t:"Baibua tries a blank face in the mirror. Not a receptionist, not a fighter, just a sleepy young woman."},
    {n:"baibua",f:"happy",l:"casual",t:"…My face isn't scary when I don't smile."},
    {n:"nar",t:"And then she laughs, louder than you've ever heard her, without covering her mouth."},
    {n:"baibua",f:"happy",l:"casual",t:"Tomorrow I'll try not to say sorry first, if I haven't done anything wrong. …Just one day, to try."}]},
   {t:"Off the stage, just be the sweet Bua you've always been. Everyone likes that.",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"Yes. You sound just like my mother. I'll do that."},
    {n:"nar",t:"Baibua smiles at you, exactly the spa-counter smile, and switches off the dressing-room light."}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"A delivery man tosses a box of gloves at the gate and it splits. Baibua runs to pick it up, smiling and apologising to him, though he threw it."},
  {n:"nar",t:"Late that night you hear the bag thudding without a pause. Baibua is kicking alone, until the chain rattles, then stops and bows to the bag."},
  {n:"baibua",f:"pout",l:"casual",t:"…Sorry."},
  {n:"nar",t:"She is apologising to the sandbag.",choice:[
   {t:"I was wrong that day. At this camp you don't have to smile for anyone, or say sorry when you did nothing wrong.",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…You remember that?"},
    {n:"baibua",f:"happy",l:"casual",t:"Then tomorrow, if the delivery man throws a box again, I'll tell him 'Put it down gently, please.' …Without smiling."}]},
   {t:"Good kicks. Go to sleep now.",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"Yes. Good night."},{n:"nar",t:"She smiles at you, then smiles at the bag."}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"The night of a win, the long table is the loudest it's been all month. Tabtim laughs loudest of all and clinks her red soda with everyone twice."},
  {n:"nar",t:"Eleven at night. You pass the tape room and the light is still on. Tabtim is watching her own fight at quarter speed, paused on a single kick."},
  {n:"tabtim",f:"surprised",l:"casual",t:"Oh, manager! I wasn't doing anything. Just watching for fun."},
  {n:"tabtim",f:"happy",l:"casual",t:"We won, haha… but this kick was half a beat slow. A better opponent would have countered me flat."},
  {n:"nar",t:"She shuts the screen faster than usual, laughs it off, and heads back to the long table."}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"A big women's Muay Thai page publishes its yearly national ranking. Tabtim is ninth."},
  {n:"tabtim",f:"happy",l:"casual",t:"Ninth! Haha, better than I thought! I didn't think I'd make the top ten!"},
  {n:"nar",t:"The whole table claps. Tabtim laughs loudly, then turns in early."},
  {n:"nar",t:"Four in the morning. You wake to the steady thud of pads. Tabtim is kicking a pad hung on a post, alone. There's blood on the knuckles of her wraps."},
  {n:"tabtim",f:"surprised",l:"casual",t:"…Manager, why are you up? Go back to bed. I'm just doing a little extra."},
  {n:"nar",t:"She smiles, but it doesn't reach her eyes."},
  {n:"tabtim",f:"sad",l:"casual",t:"…Ninth means eight people are better than me. Nil texted: 'Only ninth?'"},
  {n:"tabtim",f:"sad",l:"casual",t:"I laugh every time I lose, manager. If I don't laugh, I'll cry. Everyone thinks Tabtim never gets stressed."},
  {n:"tabtim",f:"sad",l:"casual",t:"I'm not enough. I want to reach the national top, but the more I train, the further away it looks."},
  {n:"nar",t:"Blood seeps through the wrap in one more spot.",choice:[
   {t:"You're good already, and you can get better still. Both are true at once. We'll go for the national top together, but without hurting yourself.",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…Good already, and can get better. Both at once?"},
    {n:"nar",t:"You help her unwrap her hands. Tabtim sits down on the ring floor, still for a long time, and then the tears come with no laugh to cover them."},
    {n:"tabtim",f:"happy",l:"casual",t:"…Ha. Cried after all. So embarrassing, manager."},
    {n:"nar",t:"That morning the whiteboard outside the training room says in big letters 'Orange Cat → National Top', with a small line below: 'Rest on Sundays (manager's orders)'."}]},
   {t:"Ninth in the country is already really good. Be happy with it.",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"Haha, right, I'm happy with it. Let's go to bed."},
    {n:"nar",t:"She laughs at all the right moments, but all that week the training-room light comes on at four every night."}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"Dinner at the long table. Fah tells the joke that always makes Tabtim laugh till she cries. Tonight Tabtim laughs two seconds late."},
  {n:"fah",f:"pout",l:"casual",t:"Tabtim! That's Fah's best joke!"},
  {n:"tabtim",f:"happy",l:"casual",t:"Haha, it's funny, it's funny."},
  {n:"nar",t:"After dinner you see three new plasters on her knuckles.",choice:[
   {t:"I was wrong that day. You're good already, and you can get better. We'll go for the national top together, but Sunday is rest.",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…You remembered."},
    {n:"tabtim",f:"happy",l:"casual",t:"Then let me write it on the board, big, 'Orange Cat → National Top', so everyone sees it. Then I won't have to sneak out at four."}]},
   {t:"What happened to your hands?",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"Fell while running. Haha, so clumsy."}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Alicia is doing a radio interview by phone outside the camp, switching between English and Thai, laughing prettily on cue."},
  {n:"alicia",f:"happy",l:"casual",t:"…I don't choose. Both are my dream. Thank you for having me."},
  {n:"nar",t:"After she hangs up, she opens a notes app. You glimpse the top line before she turns the screen away: 'Asked to choose: 60'. She deletes the zero and types a one."},
  {n:"alicia",f:"flustered",l:"casual",t:"…You didn't see that, right? Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Five in the morning. The label's van stops at the gate. Alicia steps out still in stage make-up, glitter on her cheek, and walks straight over to wrap her hands."},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. The show ended at one, I slept three hours in the van. That's enough. Kicks today."},
  {n:"nar",t:"She gets one hand wrapped, then falls asleep sitting on the bench. The other roll of wrap rolls onto the floor."},
  {n:"nar",t:"At seven Kru Daeng finds her, puts a towel over her, and says quietly to you, 'One body, you know,' before going to switch on the training-room lights."},
  {n:"alicia",f:"surprised",l:"casual",t:"…What time is it? Seven!? I missed the morning session."},
  {n:"alicia",f:"pout",l:"casual",t:"Kru Daeng said it, didn't he? One body. Everyone says that. The show director says it. Even my mother said it once."},
  {n:"alicia",f:"pout",l:"casual",t:"I'm tired. So tired. …But if I stop either one, the people who told me to choose will say 'See?' and I'll have lost to them."},
  {n:"alicia",f:"sad",l:"casual",t:"I don't want to choose. I love the band and boxing. I love both. Why does loving two things have to be this tiring?"},
  {n:"nar",t:"The glitter on her cheek runs with tears.",choice:[
   {t:"You don't have to prove anything to them. Doing both because you love both is enough. On tired days, rest. Resting doesn't mean you lost to anyone.",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"…Resting doesn't mean losing."},
    {n:"alicia",f:"happy",l:"casual",t:"You're the first who didn't tell me to choose. You told me to rest. …And it's the easiest answer of all."},
    {n:"nar",t:"That afternoon, you and Alicia sit down and make a schedule together: in concert weeks she trains light but never skips, and trains hard the week after."},
    {n:"alicia",f:"happy",l:"casual",t:"Training at half isn't giving up. It's a plan. I'll use that line for interview number sixty-two."}]},
   {t:"If you're this tired, why not pick one path?",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"…You sound like everyone else."},
    {n:"nar",t:"Alicia finishes wrapping the other hand and walks into the training room without another word. The glitter stays on her cheek all day."}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"One in the morning. Your phone rings. Alicia, calling from backstage after a concert."},
  {n:"alicia",f:"sad",l:"casual",t:"…Sorry for calling so late. The show just ended and I remembered I have to train at five tomorrow, and I didn't want to ask anyone what I should choose."},
  {n:"alicia",f:"sad",l:"casual",t:"That day you told me to choose and I was angry. …But I still called you. Funny, isn't it?"},
  {n:"nar",t:"Behind her you can hear the crew taking down the stage.",choice:[
   {t:"I was wrong that day. You don't have to choose. Don't come at five tomorrow. Rest first, then we'll make a schedule together.",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"…I can sleep until eight?"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. But it has to be a pretty schedule. I'll stick it up in both dressing rooms."}]},
   {t:"Go to sleep. We'll talk tomorrow.",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"…Okay. Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Friday evening. The girls are off to karaoke behind the market, loud enough to hear from the gate."},
  {n:"nar",t:"Chaba sits on a bench nearby folding hand wraps, folding the same one for the third time."},
  {n:"nar",t:"Nobody invites her. Not because they don't want to, but because everyone thinks Chaba doesn't like that sort of thing."},
  {n:"nar",t:"The van drives off. Chaba looks at the camp gate for a long time, then bends to fold the same hand wrap a fourth time."},
  {n:"chaba",f:"happy",l:"casual",t:"…Nothing."}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Mali loses a temple-fair fight on points and sits crying backstage. Everyone gathers round to comfort her."},
  {n:"chaba",f:"happy",l:"casual",t:"Lost because the guard dropped. Dropped it twelve times in round three."},
  {n:"nar",t:"Everyone goes quiet. Mali cries harder. Chaba looks around, not understanding why, and walks off."},
  {n:"nar",t:"At eight, the girls go to the night market to cheer Mali up. Nobody calls Chaba."},
  {n:"nar",t:"You find Chaba alone by the river behind the camp, fixing an old fan nobody uses anymore."},
  {n:"chaba",f:"happy",l:"casual",t:"…Chaba told the truth. Why did everyone go quiet?"},
  {n:"chaba",f:"pout",l:"casual",t:"Chaba never understands how other people feel. Every time. Says it, then finds out it was wrong. …Then is alone."},
  {n:"chaba",f:"pout",l:"casual",t:"Growing up it was only boats and boxing. Never went to a night market with friends. Never went to karaoke."},
  {n:"chaba",f:"pout",l:"casual",t:"…Chaba wants to go once. Like a normal person."},
  {n:"nar",t:"The screwdriver in her hand stops turning.",choice:[
   {t:"Let's go to the night market. Right now. On the way I'll help you read how others feel, and then you tell Mali sorry yourself.",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"…Right now?"},
    {n:"nar",bg:"night_north",t:"The night market is packed. Chaba walks close beside you. On the way you explain that someone crying after a loss doesn't want to hear why she lost, just that someone is there."},
    {n:"chaba",f:"happy",l:"casual",t:"…Got it."},
    {n:"nar",t:"They find the girls at the grilled meatball stall. Chaba walks straight to Mali."},
    {n:"chaba",f:"pout",l:"casual",t:"…Sorry. Chaba said it too hard. Mali fought well. The first round was very good."},
    {n:"mali",f:"surprised",l:"casual",t:"…Chaba."},
    {n:"nar",t:"Mali hugs Chaba. Chaba stands stiff as a post."},
    {n:"chaba",f:"flustered",l:"casual",t:"…Three seconds. …Five is fine."},
    {n:"nar",t:"That night Chaba tries every stall she's never tried, carries five bags of snacks, and finishes two before they reach the camp."}]},
   {t:"She was right, though. The others are just too sensitive.",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"…Mm."},
    {n:"nar",t:"Chaba keeps fixing the fan until it works. It turns, but nobody uses it. The next week she sits at the far end of the long table, one seat further than before."}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"Everyone comes back from karaoke, still singing loudly in the van. Chaba waits to open the camp gate for them, like always."},
  {n:"nar",t:"Mali hands Chaba a little karaoke light stick. 'I got you this.' Chaba takes it, and doesn't know what to say."},
  {n:"chaba",f:"pout",l:"casual",t:"…Manager. That day you said the others were too sensitive. But Mali bought me something. What should Chaba say?"},
  {n:"nar",t:"Chaba looks at the light stick in her hand.",choice:[
   {t:"I was wrong that day. Try saying 'Thanks. Next time, can Chaba come too?'",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"…Mali. Thanks. Next time, can Chaba come too?"},
    {n:"mali",f:"happy",l:"casual",t:"Sure, Chaba! Next Friday!"},
    {n:"chaba",f:"happy",l:"casual",t:"…Next Friday. Noted."}]},
   {t:"Just say thanks.",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"…Thanks."},{n:"nar",t:"Mali smiles and goes into her room. Chaba stands at the door holding the light stick for a long while."}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","Put it down gently, please."],["k","Baibua isn't smiling!"],["baibua","I don't feel like smiling today… but the khao soi is good, so a little smile."]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","Baibua only said sorry three times today. I counted!"],["baibua","Those three times I really was wrong."]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","Lost a spar to Ploy today. No laughing it off. Rematch!"],["p","…Come on, then."]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","(Adds one more line under 'Orange Cat → National Top' on the board)"],["tabtim","Sunday is rest day, the manager said so!"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","Concert this week, so light training. It's a plan."],["r","Her schedule is more precise than mine."]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","(Hums a Sportygal song in time with the pads)"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","…Mali. How do you feel today?"],["m","Chaba asked! I'm good~ really good."]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","Chaba scored thirty-eight! Haha!"],["chaba","…One more song."]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["Lopburi","Bangkok","Khon Kaen","Hat Yai","Chiang Mai","Pattaya"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"Alicia has a Sportygal concert that week. She can't take a fight.":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ Alicia sang a Sportygal concert in ${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} The camp took a share of ฿${sh.toLocaleString()}${both?" · Light training, as planned":" · Half training, more fatigue"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"Alicia's concert week",d:`Alicia has a Sportygal concert in ${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]} in week ${alGigWkLabel(G,q.at)} · No fights can be booked for her that week. ${both?"Light training, as planned":"Half training, and more fatigue"}`,
    res:`The camp will take a share: ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

/* ---------- register ---------- */
(function(){for(const c in RD_CHATS){if(typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];if(!CHAT[c].some(x=>x.id===RD_CHATS[c].id))CHAT[c].push(RD_CHATS[c]);}}
  if(typeof EVENTS!=="undefined")for(const e of RD_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RD_TALK);})();
