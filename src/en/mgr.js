/* v1.91.260 (Man): the manager's own story. Grandpa Chai's real grandchild; moved to Bangkok with Mom and Dad in lower secondary
   school, grew up to be an accountant at a company, felt life had no colour; Grandpa died, so came back "to see what could be done",
   and slowly got attached — the countryside camp feels like home. The girls find this out one at a time (seven scenes, years 1–4,
   no romance needed), and Mom and Dad call from Bangkok all through the game: worried, pushing, comparing, quietly watching the
   live streams, and in the end letting go. The old job is only hinted at — it belongs to the international chapter. */
const MGP="Mom (on the phone)",MGD="Dad (on the phone)";
const mgIn=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const mgAt=(G,a)=>absWeek(G)>=a;
const mgPhone=[{n:"nar",show:[],t:"The manager's phone buzzes on the table. The screen says 'Mom'."}];
const mgDadPhone=[{n:"nar",show:[],t:"The manager's phone buzzes on the table. The screen says 'Dad', who almost never calls."}];
const mgM=t=>({n:"npc",who:MGP,show:[],t});
const mgF=t=>({n:"npc",who:MGD,show:[],t});

/* ---------- the girls find out, one at a time ---------- */
EVENTS.push(
 {id:"mg_kati",pri:2,look:"casual",bg:"river_dawn",when:G=>mgAt(G,7)&&mgIn(G,"kati"),steps:[
  {n:"nar",t:"Sunday evening. Kati wheels Grandpa's old bicycle out of the shed. Both tyres are flat."},
  {n:"kati",f:"happy",l:"casual",t:"Do you remember this bike? The year I was eight, you taught me to ride on this one. Then we both fell into the ditch behind the camp."},
  {n:"kati",l:"casual",t:"Grandpa laughed so hard he had to sit on the ground. …And the next summer, you didn't come."},
  {n:"kati",f:"sad",l:"casual",t:"I asked Grandpa every year if that big boy was coming. He said, 'He's gone to school in Bangkok with his mom and dad. He'll be back when he's grown.'"},
  {n:"nar",t:"What will you reply?",choice:[
   {t:"Tell her that in lower secondary you moved to live with your parents, and life got so busy you never came back",fx:G=>add(G,"kati","trust",3),then:[
     {n:"kati",l:"casual",t:"…And you didn't come back until Grandpa was gone."},{n:"kati",f:"happy",l:"casual",t:"But Grandpa was right. You really did come back. Just a bit late."}]},
   {t:"\"Sorry I was gone so long\"",fx:G=>add(G,"kati","bond",3),then:[
     {n:"kati",f:"flustered",l:"casual",t:"Don't apologise to me. …If you want to apologise, go apologise to Grandpa at the shrine over there."},{n:"kati",f:"happy",l:"casual",t:"And help me pump up the tyres. No riding into the ditch this time."}]}]}]},

 {id:"mg_mali",pri:2,look:"casual",bg:"camp",when:G=>mgAt(G,16)&&mgIn(G,"mali")&&!!(G.seen&&G.seen.mg_kati),steps:[
  {n:"nar",t:"One a.m. Mali comes down for water and sees the manager's light still on. Receipts are piled like a mountain on the desk, next to a spreadsheet neater than the training schedule."},
  {n:"mali",f:"surprised",l:"casual",t:"Ooh, this box is green, this one's red, and there are formulas… How are you this good at accounts?"},
  {n:"mali",f:"happy",l:"casual",t:"What did you do before~?"},
  {n:"nar",t:"What will you reply?",choice:[
   {t:"Tell her straight: you were an accountant at a company in Bangkok",fx:G=>add(G,"mali","trust",3),then:[
     {n:"mali",f:"surprised",l:"casual",t:"An accountant came to run a boxing camp?! Mali thought you used to be a boxer~"},
     {n:"mali",f:"happy",l:"casual",t:"Then from now on Mali's khanom khrok goes in the 'morale' column, okay? It's an essential expense."}]},
   {t:"\"A job that wasn't as fun as here\"",fx:G=>add(G,"mali","bond",3),then:[
     {n:"mali",f:"sad",l:"casual",t:"…Not fun?"},{n:"mali",f:"happy",l:"casual",t:"Then Mali will make it more fun here than that, so you won't want to go back."}]}]},
  {n:"nar",t:"Mali picks up the receipts that blew onto the floor and leaves a banana-leaf packet of khanom khrok by the keyboard."}]},

 {id:"mg_rin",pri:2,look:"casual",bg:"dorm_room",when:G=>mgAt(G,60)&&mgIn(G,"rin"),steps:[
  {n:"nar",t:"Rin holds out her black notebook, open at a page headed 'Manager'. Below it, nothing."},
  {n:"rin",l:"casual",t:"I keep data on everyone in the camp. Kru Daeng, Auntie Daeng, even the temple dog that comes for dinner every evening. Everyone except you."},
  {n:"rin",f:"flustered",l:"casual",t:"Not that I want to know. A gap in the data set just keeps me up at night."},
  {n:"rin",l:"casual",t:"Question one: in Bangkok, how happy were you, from one to ten?"},
  {n:"nar",t:"What will you reply?",choice:[
   {t:"\"Four …maybe. Every day was the same.\"",fx:G=>add(G,"rin","trust",4),then:[
     {n:"rin",l:"casual",t:"Four. Noted."},{n:"rin",l:"casual",t:"Question two: and here?"},
     {n:"nar",t:"Before you can answer, Rin has written a number down and snapped the notebook shut."},
     {n:"rin",f:"flustered",l:"casual",t:"Don't answer. I've already estimated it from how many times you laugh in the car."}]},
   {t:"\"I don't remember. I haven't counted since I came here.\"",fx:G=>add(G,"rin","bond",3),then:[
     {n:"rin",f:"surprised",l:"casual",t:"…You stopped counting."},{n:"rin",l:"casual",t:"Statistically, values nobody counts are usually good already. People only count what they worry about."}]}]}]},

 {id:"mg_fah",pri:2,look:"casual",bg:"rooftop",when:G=>mgIn(G,"fah")&&G.flags.fahJoinedAbs!=null&&mgAt(G,G.flags.fahJoinedAbs+6),steps:[
  {n:"nar",t:"Fah sits with her legs dangling over the gym roof, phone stuck on a post from someone at the manager's old office: a twentieth-floor office in Bangkok."},
  {n:"fah",f:"pout",l:"casual",t:"I wasn't stalking! It just popped up!"},
  {n:"fah",f:"sad",l:"casual",t:"…Air-con, tall buildings, a big salary. Then why come live in the countryside with a leaking roof?"},
  {n:"fah",f:"sad",l:"casual",t:"You'll go back someday, right? Everyone who matters leaves. …When are you going back?"},
  {n:"nar",t:"It's the first time anyone has asked straight out. What do you say?",choice:[
   {t:"\"At first I only came to see what I could do. …But now I'm not thinking of going back.\"",fx:G=>add(G,"fah","trust",5),then:[
     {n:"fah",f:"flustered",l:"casual",t:"…Really? If you're lying, I'll draw a tiger on your arm every day."},{n:"fah",f:"happy",l:"casual",t:"I'm not happy about it! I just don't want to find someone new to pay for my Isan sausages."}]},
   {t:"\"I don't know. But right now I'm here.\"",fx:G=>add(G,"fah","bond",2),then:[
     {n:"fah",f:"pout",l:"casual",t:"…Grown-ups always answer like that."},{n:"fah",f:"sad",l:"casual",t:"Still better than lying. I'll count the days you stay myself."}]}]}]},

 {id:"mg_ploy",pri:2,look:"casual",bg:"camp",when:G=>mgIn(G,"ploy")&&G.flags.ployJoinedAbs!=null&&mgAt(G,G.flags.ployJoinedAbs+10)&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"Ploy sees the manager hang up on Mom and then sit very still for a long time."},
  {n:"ploy",l:"casual",t:"Your mom asked again, didn't she? When you're going back to a real job."},
  {n:"ploy",f:"sad",l:"casual",t:"You answer your mom with 'mm', 'not yet', 'let me see'. …I've heard it three times."},
  {n:"ploy",l:"casual",t:"You're great at speaking for other people. For my dad, for Boss Suea. But when it's about you, you can't say a thing."},
  {n:"ploy",l:"casual",t:"When you quit the company, who chose? You or Grandpa?"},
  {n:"nar",t:"What will you reply?",choice:[
   {t:"\"…Me. The first time in my life I chose for myself.\"",fx:G=>add(G,"ploy","trust",4),then:[
     {n:"ploy",f:"happy",l:"casual",t:"Then tell your mom exactly that. One sentence. No long explanation."},{n:"ploy",l:"casual",t:"My family took over ten years to say one sentence that made sense. Don't be like my family."}]},
   {t:"\"Grandpa. Otherwise I'd never have dared.\"",fx:G=>add(G,"ploy","bond",3),then:[
     {n:"ploy",f:"sad",l:"casual",t:"…Grandpa Chai invited me too, when I was fifteen. I didn't dare."},{n:"ploy",f:"happy",l:"casual",t:"You were ten years braver than me. That's not bad."}]}]}]},

 /* a year since the manager came back */
 {id:"mg_year",pri:3,look:"casual",bg:"camp",when:G=>mgAt(G,53)&&absWeek(G)<=60,steps:[
  {n:"nar",t:"Monday morning. Kru Daeng calls the manager over to the bench out front. Two bowls of Auntie Daeng's khao soi are already waiting."},
  {n:"coach",t:"A year exactly today. The day you got off the coach with one tiny suitcase."},
  {n:"coach",t:"I saw that bag and knew. You meant to stay two weeks, tops."},
  {n:"coach",t:"Yesterday I went into your room for hand wraps. There's no floor left, just stuff."},
  {inject:G=>{const who=["kati","mali","rin"].filter(id=>mgIn(G,id));return who.length?[{n:"nar",t:"The kids in the camp shout for the manager to come and see something at the ring."},{n:who[0],f:"happy",l:"casual",t:"Manager! Quick, come here!"}]:[];}},
  {n:"coach",t:"Grandpa Chai once told me, 'If that grandson ever comes back, he won't leave again.' He talked like he knew."},
  {n:"nar",t:"(One year since you came back to the Sirichai camp)"}]}
);

/* ---------- Mom and Dad call from Bangkok (in order, at least eight weeks apart) ---------- */
const MG_CALLS=[
 [4,G=>[...mgPhone,mgM("You got there and didn't call me! I waited up all night. …Have you eaten?"),mgM("Sort out your grandpa's camp and come back soon, sweetheart. The company only gave you a few days' leave, didn't they?"),
   {n:"nar",t:"Dad's voice from somewhere far off."},mgF("Ask about the camp's debt too. Don't go signing things just like that."),
   {n:"nar",t:"What do you tell Mom?",choice:[{t:"\"I'd like to stay a little while longer\"",then:[mgM("A little while is how many days? …Fine. Look after yourself. Use a thick blanket, Chiang Mai is cold.")]},
    {t:"\"I don't know yet either\"",then:[mgM("How can you not know? …Never mind, think about it. But call me often.")]}]}]],
 [13,G=>[...mgPhone,mgM("You quit?! I heard from Auntie Nid! Auntie Nid heard from her daughter, who works in your building!"),mgM("Why didn't you talk to your father and me first?"),
   {n:"nar",t:"A brief silence, then Dad's voice comes closer to the phone."},mgF("…And what about your social security? Have you kept up the payments yourself?"),
   {n:"nar",t:"(Dad didn't ask why. Only about the social security.)"}]],
 [22,G=>[{n:"nar",t:"A big parcel arrives at the camp, addressed in Mom's handwriting. Inside: three jars of pork floss, two boxes of mosquito coils, a jumper, and one note."},
   {n:"nar",t:"'Lots of mosquitoes in the countryside. Don't skip breakfast. Share the pork floss with the girls. — Mom'"},
   ...(mgIn(G,"mali")?[{n:"mali",f:"happy",l:"casual",t:"Pork floss from your mom! Can Mali have a jar~? Out here the mosquitoes are the only ones eating well."}]:[{n:"kati",f:"happy",l:"casual",t:"Your mom's so sweet! She sent mosquito coils too. Can I have two?"}])]],
 [32,G=>[...mgPhone,mgM("My friend's kid, the one in your year at school? They've made him a department manager now. Another pay rise."),mgM("I'm not saying anything. I'm just telling you."),
   {n:"nar",t:"What will you reply?",choice:[{t:"\"People here call me manager all day long too\"",then:[{n:"nar",t:"Two seconds of silence on the line, then Mom bursts out laughing."},mgM("Oh, you… That's true, isn't it. I'm going to tell my friends that one.")]},
    {t:"Stay quiet and let Mom go on",then:[mgM("…Are you tired? You sound tired."),mgM("You don't have to hurry to be anything, sweetheart. I just worry.")]}]}]],
 [44,G=>[...mgPhone,mgM("Auntie Nid sent a clip to the family LINE group. That girl in the red headband, is she the one your grandpa raised?"),mgM("She fights so well. My heart was in my mouth."),
   mgM("Your father watched it too. Twice. Then pretended he pressed the wrong button."),{n:"nar",t:"Dad's voice from somewhere far off: 'It really was the wrong button.'"}]],
 [51,G=>[{n:"nar",t:"New Year's Eve. Fireworks from the city carry all the way to the camp. The phone rings right in the middle of the countdown."},
   {n:"nar",t:"This time the first voice isn't Mom's."},mgF("…New Year. Are you coming home?"),
   {n:"nar",t:"What do you tell Dad?",choice:[{t:"\"This year I'd like to celebrate with the camp\"",then:[mgF("Mm"),{n:"nar",t:"A long silence. So long you think the call dropped."},mgF("…Wai to your grandpa for me.")]},
    {t:"\"Haven't thought about it yet\"",then:[mgF("No need to think. If you're not coming, don't come. I'm only asking."),mgM("(Grabbing the phone) He means he misses you.")]}]}]],
 [62,G=>[...mgPhone,mgM("Your room at home, I haven't cleared it out. I wash the sheets every month."),mgM("I don't mean come back. …I'm just saying it's still there.")]],
 [76,G=>[...mgPhone,mgM(G.cup?"I watched the District Cup on the stream too. You were at ringside shouting yourself hoarse.":"I watched your camp's fights on the stream too. You were at ringside shouting yourself hoarse."),mgM("…And how much do you get paid? Can the camp afford to pay you?"),
   {n:"nar",t:"What will you reply?",choice:[{t:"Tell her honestly it's less than the company paid, but enough to live on",then:[mgM("…Enough to live on is enough. I don't want your money. I want to know you're not struggling.")]},
    {t:"\"Don't worry, Mom.\"",then:[mgM("Every time you say that, I worry.")]}]}]],
 [90,G=>[...mgDadPhone,mgF("Your mother's gone to the market."),mgF("…How are the camp's books? Don't let the interest on that debt pile up. Pay down the principal first if you can."),
   mgF("You're the accountant, you'd know better than me. I'm just saying."),{n:"nar",t:"Another long silence."},mgF("Your grandpa would be glad someone's looking after the camp."),{n:"nar",t:"Then Dad just hangs up, no goodbye."}]],
 [102,G=>[...mgPhone,mgM("I'll tell you a secret. Don't tell your father."),mgM("Your father watches your camp's live stream every night. Puts on his glasses and watches to the end, but never presses like, in case you find out he watches."),
   mgM(inCamp(G,"fah")?"Last night your father grumbled that the silver-haired girl drops her guard. She should keep her arms up more.":"Last night your father grumbled that the girl with the red headband drops her guard. She should keep her arms up more.")]],
 [116,G=>[...mgPhone,mgM("Have you got someone yet? On the streams I see you smiling at someone a lot."),
   {n:"nar",t:"What will you reply?",choice:[{t:"\"Mom, you watch the streams way too closely.\"",then:[mgM("I watch every night, of course I notice. …If there is someone, bring them to meet me.")]},
    {t:"Change the subject and ask about Dad's knee",then:[mgM("You change the subject just like your father. …His knee's not great, but he still complains every day, so he's fine.")]}]}]],
 [130,G=>[...mgPhone,mgM("This Songkran your father and I are thinking of coming up to Chiang Mai at last. I want to see the camp you left a twenty-storey building for."),
   mgM("But your father's knee isn't good. The doctor says no long trips for now. …I'll find another date, sweetheart.")]],
 [144,G=>[...mgPhone,mgM("Someone from your old company called the house asking for you. They want you back, in a better position too."),mgM("I haven't given them your number. I'm asking you first."),
   {n:"nar",t:"What do you tell Mom?",choice:[{t:"\"Tell them I have a job now\"",then:[mgM("…I thought you'd say that. I told them yesterday that you have a job already.")]},
    {t:"\"Take their number for now\"",then:[mgM("Fine, I'll write it down for you. …But you don't sound like someone who wants to go back. I can tell.")]}]}]],
 [158,G=>[...mgDadPhone,mgF("I watched the live stream of your camp's big fight last night."),mgF("…At first I thought you went up there to run away from work."),mgF("I was wrong."),
   mgF("If the camp's doing well, stay. I won't mind."),{n:"nar",t:"It's the longest thing Dad has ever said on the phone."},mgM("(Grabbing the phone) Your father's crying. Don't tell him I told you.")]]
];
/* afterwards: small everyday calls now and then */
const MG_SMALL=[
 G=>[...mgPhone,mgM("Have you eaten? …Good. Nothing's wrong, I just called to ask.")],
 G=>[...mgPhone,mgM("It's been raining all day in Bangkok. Is it raining in Chiang Mai? …Use a blanket.")],
 G=>[...mgPhone,mgM("Auntie Nid asked if your camp takes male boxers. Her grandson wants to fight. I told her your camp only takes women.")],
 G=>[...mgPhone,mgM("I'm sending three more jars of pork floss. Last time I heard the girls fought over it.")],
 G=>[...mgDadPhone,mgF("…Wrong button."),{n:"nar",t:"Then the line goes dead. Ten minutes later Mom texts: 'Your father meant to call. He got shy and hung up.'"}],
 G=>[...mgPhone,mgM("I made basil pork stir-fry and thought of you. You always wanted two fried eggs on top. Does anyone at the camp fry you an egg?")]
];
EVENTS.push(
 {id:"mg_call",pri:1,look:"casual",bg:"camp",when:G=>{const F=G.flags;if(F.mgCall==null){const a=absWeek(G);F.mgCall=a<=8?0:Math.max(0,MG_CALLS.findIndex(c=>c[0]>=a-4));if(F.mgCall<0||MG_CALLS.every(c=>c[0]<a-4))F.mgCall=MG_CALLS.length;}/* saves from before v1.91.260 join the calls where their year is */
   const i=F.mgCall,last=F.mgCallAbs||-99;
   if(absWeek(G)<last+8)return false;return i<MG_CALLS.length?absWeek(G)>=MG_CALLS[i][0]:absWeek(G)>=last+13;},
  steps:[{inject:G=>{const F=G.flags,i=F.mgCall||0;F.mgCall=i+1;F.mgCallAbs=absWeek(G);
   return i<MG_CALLS.length?MG_CALLS[i][1](G):MG_SMALL[(i-MG_CALLS.length)%MG_SMALL.length](G);}},{fx:G=>{delete G.seen.mg_call;}}]}
);
