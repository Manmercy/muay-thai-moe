/* v1.91.526 (Man: "more Thai jokes, sprinkle them in"): small, very Thai gags in the slots the game already has —
   one-off happenings (only on weeks with no story scene), camp banter bubbles and the village news line. No new popups or screens. */
{const near=(G,k,n)=>{for(const f of roster(G))add(G,f.id,k,n);};
if(typeof HAPPENINGS!=="undefined")HAPPENINGS.push(
 {id:"h_th_monday",look:"casual",bg:"camp_day",need:G=>G.week>=2&&!(G.seen&&G.seen.fun_line),steps:[
  {n:"nar",cg:"coach_mon_card",t:"Monday morning, and every phone in camp buzzes at once. Kru Daeng has sent the group a picture of himself with yellow roses, captioned 'Happy Monday'"},
  {n:"kati",f:"surprised",l:"casual",t:"Kru only learned to use chat yesterday… and that's seventeen pictures already today"},
  {n:"coach",t:"Pretty, eh? I picked every one myself. Tomorrow's Tuesday, I've got the pink ones ready"},
  {choice:[{t:"Send a flower back",fx:G=>near(G,"morale",2),then:[
    {n:"coach",t:"Hey, you get it! …Now, this button that sent it to everyone in the district. How do I undo that?"},
    {n:"nar",t:"That afternoon the District Chief, Auntie Taew and the Golden Tiger owner all send Kru Daeng flowers back."}]},
   {t:"Quietly mute the group",fx:G=>{},then:[
    {n:"nar",cg:"coach_tue_card",t:"Next day at five in the morning Kru Daeng is standing by your bed. In person, out loud: 'Happy Tuesday.'"}]}]}]},
 {id:"h_th_truck",look:"casual",bg:"camp_day",need:G=>G.week>=3&&G.cash>=2000,steps:[
  {n:"nar",t:"An old grocery pickup stops outside, so covered in hanging bags of vegetables you can't see the truck. A crackly speaker calls: 'Fresh greens, fresh mackerel, fresh gossip!'"},
  {n:"npc",who:"Veggie-truck Uncle",t:"Greens ten baht a bunch, news on your opponents free. I drive past their gyms every morning, I see everything"},
  {n:"kati",f:"surprised",l:"casual",t:"Really, Uncle?! What's my next opponent like?"},
  {choice:[{t:"Buy a big bunch and hear the news (฿300)",fx:G=>{G.cash-=300;near(G,"morale",2);},then:[
    {n:"npc",who:"Veggie-truck Uncle",t:"Heavy kicks! The bag shakes the whole street! …Or hang on, was that the sugarcane truck?"},
    {n:"nar",t:"The tip is useless, but the cabbage soup that evening is delicious."}]},
   {t:"No news, just one mackerel (฿50)",fx:G=>{G.cash-=50;},then:[
    {n:"npc",who:"Veggie-truck Uncle",t:"Mackerel go in pairs. They've been squashed in that basket together since the sea. Split them up and they get lonely"},
    {n:"kati",f:"sad",l:"casual",t:"Manager… please, let's buy two"}]}]}]},
 {id:"h_th_mic",look:"casual",bg:"camp_day",need:G=>G.week>=5,steps:[
  {n:"nar",t:"Half past five. The village loudspeaker comes on. Headman Jamnong finishes his fertiliser announcement and forgets to switch off the mic."},
  {n:"npc",who:"Village Headman Jamnong (loudspeaker)",t:"…Yes dear, yes. I didn't go anywhere last night, honestly. Just watched the boxing at Sirichai… and no, I did not sneak off for larb"},
  {n:"kati",f:"surprised",l:"casual",t:"Manager! The whole village can hear him! And our lights were out by eight last night!"},
  {choice:[{t:"Run and tell him the mic is on",fx:G=>{G.rep+=1;},then:[
    {n:"npc",who:"Village Headman Jamnong (loudspeaker)",t:"Thank you, dear… Hello, hello, residents. That was just a sound check"},
    {n:"nar",t:"Nobody in the village believes it, but everyone agrees to pretend."}]},
   {t:"Make coffee and keep listening",fx:G=>near(G,"morale",3),then:[
    {n:"nar",t:"The whole camp sits in a circle and listens to the end. Verdict: the headman's wife, by first-round KO."},
    {n:"coach",t:"Counter timing like hers? She'd have been a champion here years ago"}]}]}]},
 {id:"h_th_call",look:"casual",bg:"camp",need:G=>G.week>=6&&!(G.seen&&G.seen.fun_scam),steps:[
  {n:"nar",t:"The camp phone rings. The caller sounds very official, except ten other people behind him are saying the exact same sentence."},
  {n:"npc",who:"Voice on the phone",t:"Good morning. Your parcel has been seized. It contains forty pairs of illegal boxing gloves. Please transfer money to confirm your identity"},
  {n:"coach",t:"Forty pairs?! I only ordered two! …What was that account number? Let me write it down"},
  {n:"kati",f:"angry",l:"casual",t:"Kru, don't transfer anything! It's a phone scam gang!"},
  {inject:G=>[{choice:[
   inCamp(G,"rin")?{t:"Hand the phone to Rin",fx:G=>add(G,"rin","bond",2),then:[
    {n:"rin",f:"happy",l:"casual",t:"Tracking number, your name, and the section of the law, please. …That's three laws you've got wrong so far"},
    {n:"npc",who:"Voice on the phone",t:"…Ma'am, it's my first day. Is it okay if I quit?"}]}
   :{t:"Hand the phone to Kati",fx:G=>add(G,"kati","bond",2),then:[
    {n:"kati",f:"angry",l:"casual",t:"Forty pairs of gloves? Great! Bring them to Sirichai yourself. I'll be waiting in the ring!"},
    {n:"npc",who:"Voice on the phone",t:"…beep, beep, beep"}]},
   {t:"Invite the caller to join a class",fx:G=>near(G,"morale",3),then:[
    {n:"npc",who:"Voice on the phone",t:"Do you have weekend classes? …I sit all day, my back is killing me"},
    {n:"coach",t:"We do! But come in person. I don't take transfers up front, people might think it's a scam"}]}]}]}]},
 {id:"h_th_table",look:"casual",bg:"fair",need:G=>G.week>=7,steps:[
  {n:"nar",t:"Auntie Sai's niece is getting married. Sirichai gets a banquet table right by the speakers. Nobody can hear a word, but everyone hears a dish lid open."},
  {n:"npc",who:"Auntie Taew",t:"I came prepared: ten takeaway bags and a fistful of rubber bands. Whatever's left over is mine"},
  {n:"nar",t:"The last prawn sits in the middle of the table. Everyone eyes everyone. Nobody moves first."},
  {choice:[{t:"Give the prawn to Kati",fx:G=>add(G,"kati","bond",2),then:[
    {n:"kati",f:"flustered",l:"casual",t:"For me…? Thank you! …Wait, where did the prawn go?"},
    {n:"npc",who:"Auntie Taew",t:"Oops, I thought that was a leftover (snap of a rubber band)"}]},
   {t:"Spin the tray away from Auntie Taew",fx:G=>near(G,"morale",3),then:[
    {n:"nar",t:"The tray spins three times. Auntie Taew circles it three times. Her footwork is so good Kru Daeng stands up to applaud."},
    {n:"coach",t:"Watch her! THAT is what I call controlling distance"}]}]}]},
 {id:"h_th_shoe",look:"casual",bg:"temple",need:G=>G.week>=8,steps:[
  {n:"nar",t:"The whole camp makes merit at the temple. Coming out of the hall, one of your flip-flops is gone, and the one that's left isn't yours either."},
  {n:"kati",f:"surprised",l:"casual",t:"One's green, one's pink… and they're both left feet!"},
  {n:"npc",who:"Auntie Taew",t:"There he is! Tum, the village krathong thief, standing right there grinning!"},
  {n:"npc",who:"Tum the Krathong Thief",t:"Why's everyone looking at me?! I steal krathongs, not shoes. A man has his pride!"},
  {choice:[{t:"Just wear these home",fx:G=>near(G,"morale",3),then:[
    {n:"nar",t:"You limp home leaning left and meet the old monk coming the other way, wearing the green right one. He smiles: 'You picked up the wrong pair too, did you?'"}]},
   {t:"Pay Tum to look for it (฿100)",fx:G=>{G.cash-=100;},then:[
    {n:"nar",t:"Five minutes later Tum is back with twelve flip-flops. None of them is yours."},
    {n:"npc",who:"Tum the Krathong Thief",t:"I found some, didn't I? The twelve owners chasing me are not my problem"}]}]}]},
 {id:"h_th_mlm",look:"casual",bg:"food",need:G=>G.week>=10,steps:[
  {n:"nar",t:"A school friend you haven't spoken to in ten years messages 'How are you? Miss you!' and wants to meet at the khao soi shop right away."},
  {n:"npc",who:"Old friend",t:"Ever thought about financial freedom? I only need five minutes… hang on, let me set up the whiteboard"},
  {n:"coach",t:"New formula liniment, three thousand a bottle, rub it on and get rich… Rub it where, exactly?"},
  {choice:[{t:"Counter: sell them the camp's own liniment",fx:G=>{G.cash+=200;near(G,"morale",2);},then:[
    {n:"npc",who:"Old friend",t:"…Okay, yours is only a hundred and it smells better. I'll take two"},
    {n:"nar",t:"Your old friend goes home with two bottles of our liniment and leaves the whiteboard behind."}]},
   {t:"Say you have to pick up your dog at the temple",fx:G=>{},then:[
    {n:"npc",who:"Old friend",t:"Your dog? Perfect! We have supplements for dogs too"}]}]}]},
 {id:"h_th_pants",look:"casual",bg:"gym",need:G=>G.week>=9,steps:[
  {n:"nar",t:"Six tourists come to try Muay Thai for a day. Every one of them is wearing the same baggy elephant-print pants."},
  {n:"npc",who:"Tourist",t:"The market said this is the traditional Muay Thai uniform! I bought seven, one for each day!"},
  {n:"kati",f:"surprised",l:"casual",t:"Manager… should we tell them?"},
  {choice:[{t:"Break it to them gently",fx:G=>{G.rep+=1;},then:[
    {n:"npc",who:"Tourist",t:"It isn't…? But they're really comfy to kick in!"},
    {n:"coach",t:"…Huh. He's right, nothing catches on a high kick. How much a pair?"}]},
   {t:"Whole camp trains in elephant pants",fx:G=>near(G,"morale",4),then:[
    {n:"nar",t:"That evening a photo of Kru Daeng kicking the bag in elephant pants goes up. The tourists bury it in hearts."},
    {n:"coach",t:"If that photo isn't deleted, it's ten extra laps tomorrow!"}]}]}]});
/* camp banter: c = Kru Daeng, k Kati, m Mali, r Rin, p Ploy, f Fah, s a student */
if(typeof CTALK_DAY!=="undefined")CTALK_DAY.push(
 [["c","Happy Monday! I sent you all a flower"],["k","Kru, it's Thursday…"]],
 [["c","Who took my flip-flops?!"],["s","Kru… you're wearing them"]],
 [["k","Kru, your inhaler's gone!"],["c","It's up my nose, look"]],
 [["s","Kru, my tummy hurts, can I go home?"],["c","If your tummy hurts, why the meatballs?"]],
 [["m","It's lottery day today~"],["c","Train first! …What number came up?"]],
 [["r","A caller said I'd won a prize"],["k","What did you tell them, Rin?"],["r","I asked for a tax invoice. They hung up"]],
 [["f","Who ate Fah's instant noodles?!"],["m","Mali was only checking it hadn't gone off~"]],
 [["p","I don't eat spicy food"],["f","You just ordered ten chillies"],["p","…I ordered wrong"]],
 [["k","Auntie Taew says it's not spicy"],["c","If Taew says that, get the water ready"]],
 [["s","Kru, are we there yet?"],["c","Five more minutes! …You only just started running!"]],
 [["m","Kru, any discount on the laps~?"],["c","This is a gym, not a flea market!"]],
 [["f","Fah's almost there!"],["k","Fah, you're still brushing your teeth!"]]);
/* the village news line */
if(typeof FUNNY_NEWS!=="undefined")FUNNY_NEWS.push(
 "Headman Jamnong leaves the village loudspeaker on. Everyone hears all three of his bathroom songs",
 "The veggie-truck uncle claims the most accurate news in the district, after getting one tip right out of twenty",
 "Kru Daeng posts a 'Happy Monday' flower in the District Chief's group. The Chief replies with a lotus",
 "Phone scammers call Auntie Taew and hang up with a papaya salad recipe and two jars of fermented fish on order",
 "Seven flip-flops vanish from outside the temple hall. Police are baffled: the thief only takes left ones",
 "Auntie Sai's banquet is over in 12 minutes. Guests report 'the takeaway bags arrived before the food'",
 "Tourist in elephant pants chases an ice-cream cart for two kilometres. Three gyms are fighting to sign him",
 "The red light by the market is so long that the garland seller now knows every driver by name",
 "The auntie next door asks a Sirichai fighter 'so when are you getting a boyfriend?' The fighter runs straight back to training",
 "Temple-gate fortune teller predicts customers today. None come. He insists 'the stars are running late'",
 "Builder says 'done tomorrow, for sure' for the fourth month running. The homeowner has started calling him 'son'",
 "Noodle shop puts up a sign: 'Special: with egg'. A customer asks what the ordinary one comes with. The owner needs time to think",
 "A parade sound truck got stuck at the red light outside Sirichai. The fighters trained to the beat until Kru Daeng requested two more songs");
}
/* second helping (Man: "I like them all, find lots of places for them") — callbacks to the first scenes, and one funny chat topic per girl */
{const near=(G,k,n)=>{for(const f of roster(G))add(G,f.id,k,n);};
if(typeof HAPPENINGS!=="undefined")HAPPENINGS.push(
 {id:"h_th_call2",look:"casual",bg:"camp",need:G=>!!(G.seen&&G.seen.h_th_call)&&G.week>=9,steps:[
  {n:"nar",t:"A young man in a smart shirt is hovering outside the camp. His voice is very familiar, but nobody has ever seen his face."},
  {n:"npc",who:"Familiar-voiced young man",t:"Good morning, your parcel has been… I mean! I'm here to sign up for Muay Thai. I quit my old job"},
  {n:"coach",t:"It's YOU! The one who wanted me to pay for forty pairs of gloves!"},
  {choice:[{t:"Sign him up, but no touching the camp phone",fx:G=>{G.rep+=1;},then:[
    {n:"nar",t:"He becomes the hardest worker in his class. One habit remains: before every punch he says 'this call is being recorded'."}]},
   {t:"Make him call Auntie Taew and apologise first",fx:G=>near(G,"morale",3),then:[
    {n:"npc",who:"Auntie Taew",t:"Oh, you're the two-jars-of-fermented-fish boy! I'm still waiting for your transfer, dear"},
    {n:"npc",who:"Familiar-voiced young man",t:"…Now I'm the one being asked for money"}]}]}]},
 {id:"h_th_icecream",look:"casual",bg:"camp_day",need:G=>!!(G.seen&&G.seen.h_th_truck)&&G.week>=8,steps:[
  {n:"nar",t:"The veggie truck and the ice-cream cart park outside at the same time. With both speakers on, it comes out as 'fresh greens, vanilla, fresh mackerel, fresh kati!'"},
  {n:"kati",f:"surprised",l:"casual",t:"Did somebody just put me up for sale?!"},
  {n:"npc",who:"Veggie-truck Uncle",t:"This street is my turf! Loudest speaker gets the parking spot!"},
  {choice:[{t:"Settle it in the ring: one round of arm wrestling",fx:G=>near(G,"morale",4),then:[
    {n:"coach",t:"Ready… box! I mean, wrestle!"},
    {n:"nar",t:"It's a draw, because the ice cream started melting. They agree to split the days and give the whole camp free coconut ice cream."}]},
   {t:"Buy from both (฿400)",fx:G=>{G.cash-=400;near(G,"morale",5);},then:[
    {n:"nar",t:"That evening the camp has cabbage soup, then ice cream in bread. Kru Daeng adds mackerel to his and says it's good."}]}]}]},
 {id:"h_th_mic2",look:"casual",bg:"camp_day",need:G=>!!(G.seen&&G.seen.h_th_mic)&&G.week>=11,steps:[
  {n:"npc",who:"Village Headman Jamnong (loudspeaker)",t:"Hello, hello. An announcement: the Sirichai manager left something at the flower shop. It's a note that reads 'which flower would make her smile?'"},
  {n:"kati",f:"flustered",l:"casual",t:"M-Manager… 'her'… who would that be?"},
  {n:"npc",who:"Village Headman Jamnong (loudspeaker)",t:"I repeat: make her smile. I'd go with marigolds. They last, and you can offer them at the temple afterwards"},
  {choice:[{t:"Say they're for everyone in camp",fx:G=>near(G,"bond",1),then:[
    {n:"nar",t:"That day there's a marigold on every bed. Kru Daeng gets the biggest garland, because the headman picked it out."}]},
   {t:"Hand Kati the flowers right there",fx:G=>add(G,"kati","bond",3),then:[
    {n:"kati",f:"flustered",l:"casual",t:"For me…! Thank you! …But is the headman's mic still on?"},
    {n:"npc",who:"Village Headman Jamnong (loudspeaker)",t:"It is. The whole village is waiting for the next episode"}]}]}]},
 {id:"h_th_tree",look:"casual",bg:"gym",need:G=>G.week>=7,steps:[
  {n:"nar",t:"This morning twenty villagers are standing around our old punching bag, each with a tin of talcum powder. Someone has already lit incense."},
  {n:"npc",who:"Auntie Taew",t:"The cracks on this bag are lottery numbers, clear as day! I've powdered it: seven-four, or possibly a duck"},
  {n:"kati",f:"surprised",l:"casual",t:"That's my shin mark from yesterday! I just kicked it crooked!"},
  {choice:[{t:"Have Kati kick in one more digit",fx:G=>near(G,"morale",4),then:[
    {n:"nar",t:"Kati kicks. Thwack! The crowd yells 'NINE!' and runs to the lottery stall together."},
    {n:"nar",t:"Every other number comes up that draw. Auntie Taew concludes that Kati didn't kick hard enough."}]},
   {t:"Put a donation box next to the bag",fx:G=>{G.cash+=500;},then:[
    {n:"nar",t:"It brings in five hundred baht, three garlands, and a bottle of red soda that Kru Daeng finishes before anyone can stop him."}]}]}]},
 {id:"h_th_photo",look:"casual",bg:"camp_day",need:G=>G.week>=6,steps:[
  {n:"nar",t:"Kru Daeng wants a group photo for the wall. Everyone lines up smiling in the noon sun, with the motorbike-taxi uncle as photographer."},
  {n:"npc",who:"Uncle Wang, motorbike taxi",t:"One, two… wait, one more, in case someone blinked"},
  {n:"nar",t:"Forty-seven photos later nobody is blinking, because nobody can feel their eyelids."},
  {choice:[{t:"Hold on for just one more",fx:G=>{G.rep+=1;},then:[
    {n:"nar",t:"Photo forty-eight is perfect. Everyone smiling, lovely light, and Uncle Wang's thumb covering all of Kru Daeng."}]},
   {t:"Use the one where everyone is arguing",fx:G=>near(G,"morale",3),then:[
    {n:"coach",t:"…This is the one. It looks the most like us"}]}]}]},
 {id:"h_th_bargain",look:"casual",bg:"market",need:G=>G.week>=5&&G.cash>=2000,steps:[
  {n:"nar",t:"Weekend market. A tank top is tagged two hundred baht. The seller has her guard up high. Kru Daeng says this bout is yours."},
  {n:"npc",who:"Clothes vendor",t:"Two hundred, final price! Good fabric. Makes you slimmer, makes you richer, gets you a sweetheart"},
  {n:"coach",t:"Open at fifty! Then walk away! Footwork is everything!"},
  {choice:[{t:"Haggle and walk away",fx:G=>{G.cash-=120;near(G,"morale",3);},then:[
    {n:"npc",who:"Clothes vendor",t:"One-fifty! …One-thirty! …Wait, come back! One-twenty, take it, I give up!"},
    {n:"coach",t:"Unanimous decision! Remember that feeling. Next time we take on the landlady"}]},
   {t:"Pay full price, you feel sorry for her",fx:G=>{G.cash-=200;G.rep+=1;},then:[
    {n:"npc",who:"Clothes vendor",t:"…You're not even going to haggle? (hands trembling) Twenty years, this has never happened. Take some socks! Two pairs!"}]}]}]},
 {id:"h_th_lemongrass",look:"casual",bg:"camp_day",need:G=>G.week>=10,steps:[
  {n:"nar",t:"The camp has an outdoor event tomorrow, but dark clouds are rolling in. Auntie Taew comes running with a bunch of lemongrass."},
  {n:"npc",who:"Auntie Taew",t:"Plant lemongrass upside down and it won't rain! But it has to be planted by someone Kru Daeng has never told off"},
  {n:"nar",t:"The camp goes quiet. Everyone looks at each other. Not one hand goes up. Even the orange cat slinks away."},
  {choice:[{t:"Let Kru Daeng plant it himself",fx:G=>near(G,"morale",3),then:[
    {n:"coach",t:"I've never told myself off. I qualify!"},
    {n:"nar",t:"It really doesn't rain. Auntie Taew says the clouds must be scared of him too."}]},
   {t:"Put the lemongrass in tom yum instead",fx:G=>near(G,"morale",4),then:[
    {n:"nar",t:"It pours all night, but everyone sits slurping hot tom yum and listening to the rain. Nobody complains."}]}]}]},
 {id:"h_th_fan",look:"casual",bg:"dorm_room",need:G=>G.week>=4&&G.cash>=2000,steps:[
  {n:"nar",t:"It's a hot night and the dorm has one oscillating fan. Everyone lies in a row waiting for their three seconds of breeze."},
  {n:"kati",f:"pout",l:"casual",t:"Who stopped it turning?! No air is coming my way!"},
  {n:"coach",t:"…I was just testing the button"},
  {choice:[{t:"Buy a second fan (฿600)",fx:G=>{G.cash-=600;near(G,"morale",4);},then:[
    {n:"nar",t:"You get the new fan, but there's only one socket. That night it's a choice between the fan and the rice cooker."}]},
   {t:"Tie a string to it and share the breeze evenly",fx:G=>near(G,"morale",3),then:[
    {n:"nar",t:"Everyone takes a ten-minute turn on the string. Equal breeze, bigger arms. Kru Daeng wants it in the training programme."}]}]}]});
if(typeof CTALK_DAY!=="undefined")CTALK_DAY.push(
 [["c","Tomorrow's Tuesday, get ready for pink flowers!"],["m","You already sent them, Kru. Three times~"]],
 [["s","What do the numbers on the bag mean?"],["k","They mean I kicked it crooked"]],
 [["r","The snack budget is 14% over this month"],["m","Mali calls it the happiness budget~"]],
 [["f","This sun is nothing. Fah's not hot!"],["p","Then why are you in front of the fan?"],["f","…Guarding it"]],
 [["c","Who took a coat hanger to scratch their back?!"],["s","Kru, it's still hanging on your back"]],
 [["k","The taxi uncle says it's close by"],["r","From him, that means four kilometres"]]);
if(typeof CTALK_NIGHT!=="undefined")CTALK_NIGHT.push(
 [["k","The gecko chirped at us, Kru! That's an omen!"],["c","It's telling you to go to bed!"]],
 [["m","Who opened the fridge~?"],["c","Just checking the light goes off"]],
 [["r","Nine mosquito bites so far"],["k","You count those too, Rin?!"]],
 [["f","Noodles at midnight have no calories!"],["p","…Give me half"]]);
if(typeof FUNNY_NEWS!=="undefined")FUNNY_NEWS.push(
 "Villagers rub powder on Sirichai's punching bag looking for lottery numbers. The kicker says 'I just missed a bit'",
 "Motorbike-taxi Uncle Wang takes 48 group photos for a gym. One is usable. His thumb is in all of them",
 "New barber shop opens with one hairstyle. Customers may choose to have it or not",
 "Auntie Taew guarantees her salad is 'not spicy'. The first customer couldn't speak until three in the afternoon",
 "Downpour five minutes after man washes car. The weather office asks for his number to help with forecasts",
 "Camp's orange cat falls asleep on a fighter's application form. Kru Daeng: 'We wait until he wakes up'",
 "Headman Jamnong asks everyone to keep the noise down, over the loudest speaker in the district",
 "Temple boy swears he didn't eat the monks' sweets, with golden threads of dessert all over his cheeks");
if(typeof CHAT!=="undefined"){
CHAT.kati.push({id:"k_thfun",when:G=>inCamp(G,"kati"),x:[
 ["Manager! A lady on our street asked 'have you eaten yet?' I said no, and now I have five boxes of rice",[["Save me a box",2,"Sure! I already put aside the one with the fried egg for you!"],["Say you've eaten next time",1,"I tried that. She said 'then eat again'"],["Eat them all.",0,"All five…? I'll do my best"]]],
 ["I waved at the bus today and it didn't stop. So I ran after it, and then I overtook it",[["Impressive. No need for the bus then",2,"Right? I got to the market first. The conductor clapped!"],["That's dangerous, wait for the next one",1,"Okay… but the driver promised to stop next time"],["Did they charge you?",0,"I never got on!"]]],
 ["Kru Daeng asked me 'was there traffic?' I've been in camp all day",[["He just wants to chat",2,"…You're right. Then I'll say it was terrible and go sit with him"],["Just say yes",1,"I did. He said 'I knew it'"],["Too much sun, maybe",0,"Manager! He's standing right next to me!"]]]]});
CHAT.mali.push({id:"m_thfun",when:G=>inCamp(G,"mali"),x:[
 ["Mali went out for one bag of ice and came back with fried bananas, meatballs and grilled squid~",[["And the ice?",2,"…Ah! Mali forgot the ice! Now she has to go again. Want to come along~?"],["Any left for me?",1,"The meatball sticks are~ Kidding! It's all here"],["The snack money is all gone",0,"Aww… Mali can pay for it herself"]]],
 ["A market lady called Mali 'beautiful', so Mali bought everything. Next stall over, a man with a moustache got called 'beautiful' too",[["But you really are beautiful",2,"…Hehe, then Mali's not returning anything. Worth every baht~"],["I bet it made his day",1,"He bought two bags!"],["You got sold to",0,"Mali knows… but it's so tasty"]]],
 ["Mali dreamed of three snakes. Auntie Taew says it's a lottery number, Kru Daeng says it's a soulmate, Rin says Mali went to bed too late",[["I say soulmate",2,"Three of them?! …One is enough for Mali. The one she's texting right now"],["Listen to Rin",1,"Then Mali will sleep at nine tonight~ …or ten"],["Buy a ticket",0,"Mali did. Nothing. The snakes lied"]]]]});
CHAT.rin.push({id:"r_thfun",when:G=>inCamp(G,"rin"),x:[
 ["I analysed Kru Daeng's 'in a minute' across 40 samples. The average is two hours and seventeen minutes",[["And my 'in a minute'?",2,"…Four minutes. The fastest in camp. I wrote it in red ink"],["You could make a chart",1,"I did. He asked to see it, then said 'in a minute'"],["Not busy, are you?",0,"…I call it research"]]],
 ["Auntie Taew said she adds 'just a little' fish sauce. I asked to weigh it. One hundred and twenty grams",[["Her 'a little' isn't a metric unit",2,"Correct. I've defined a new one. One Taew equals 120 grams"],["Was it good?",1,"Delicious, which contradicts every theory I have"],["Don't weigh her cooking",0,"That's what she said, while holding the pestle"]]],
 ["My family group chat says boiled durian leaves cure every disease. I sent six research papers. My aunt replied with a bear sticker bowing",[["A bowing bear means she gave up",2,"Really…? Then that's my first win in three years"],["Send her a flower back",1,"I did. She sent twelve"],["So does it work?",0,"…I'll pretend I didn't read that"]]]]});
CHAT.ploy.push({id:"p_thfun",x:[
 ["I went to a made-to-order place and said 'anything is fine'. She asked, 'does your anything come with an egg?'",[["With a fried egg, runny",2,"…How did you know that's what I ordered?"],["Ordering isn't your strong suit",1,"I fight better than I order. I admit it"],["You shouldn't have said that",0,"Yes, that's what she said"]]],
 ["An old man asked whose daughter I am. I gave my father's name and he said 'ah, the noodle seller'. He isn't, but the man gave me extra meatballs, so I didn't correct him",[["Your secret's safe with me",2,"Thank you… Next time I'll share the meatballs with whoever keeps my secret"],["How many did you get?",1,"Four. So good I feel slightly guilty"],["You should tell him the truth",0,"…Yes. I'll tell him tomorrow, after one more bowl"]]],
 ["Someone at the market asked for a photo with me. Afterwards they said, 'so, who are you?'",[["What did you reply?",2,"The noodle seller's daughter… Don't laugh"],["They must have thought you were pretty",1,"…Let's change the subject"],["Bit of a blow",0,"A little"]]]]});
CHAT.fah.push({id:"f_thfun",x:[
 ["Hey, you! A dog chased Fah for three blocks! …Not scared! Just leading the race!",[["Who won?",2,"Fah did! …The dog stopped for grilled pork, but it counts!"],["Are you hurt?",1,"Lost one shoe. No problem, Fah's got another one!"],["Big dog or small dog?",0,"…Chihuahua. No more questions"]]],
 ["Fah ordered the spiciest noodles in the shop. He asked 'are you sure?' Fah's sure! Now she's typing with one hand and holding ice with the other",[["I'll bring you some pink milk",2,"…Hurry! Not because it's spicy! Fah just wants pink milk!"],["Just give up",1,"Never! Only… the whole bowl left"],["I told you not to show off",0,"You never told me anything!"]]],
 ["An auntie said Fah looks just like her nephew, then stuffed a twenty in her hand for sweets",[["Did you take it?",2,"Of course! She was sweet. Fah bought snacks and shared them with her"],["The nephew must be handsome",1,"Hey! …Well, he must be, with Fah's face"],["It's only twenty",0,"It's the thought that counts!"]]]]});}
}
