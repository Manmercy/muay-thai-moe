/* v1.91.545 (Man, 25 Dec: "the accent and the way the belt is received must not be the same, they are different provinces — having a ceremony
   there gives a better experience" · "a real award ceremony" · "a stamp that says พิชิตแชมป์"):
   1) RC: sixteen belt ceremonies — the MC's own accent, a local custom for handing the belt over, the winner's own line, the province on the belt.
   2) rcAward: the ceremony the camp never got (Ladda broke up the closing one) — the week after the Naka night. The chapter ends here.
   3) rs*: the "champion beaten" stamps — pressed by the player when a regional cup is won, then kept on her card, the region row and the trophy room.
   Dialect notes: claude/dialect-research-2026-11-19.md. Ships with region.js. */

/* ---------- 1) sixteen belt ceremonies ---------- */
/* m: the MC calls the name · m2: when the camp wins this belt again · g: the handing over (narrator, "!" = the MC, "+" = the belt comes out on this line)
   ch: the province champion's part, first edition only ("@" = she speaks) · s: the winner's line · c: confetti · e: the emblem on the belt */
const RC_F={chiangrai:1};
const RC={
 chiangrai:{c:["#ffffff","#f7ce57","#cfe6f5"],
  m:N=>`Folks of Chiang Rai! This belt now belongs to ${N} of Sirichai Camp! Give her a big, big hand!`,m2:N=>`Folks! ${N} is back to take the Chiang Rai belt again!`,
  g:N=>["Two grandmothers roll out a long white cloth from the steps to the middle of the ring. Gold paper banners flutter on both sides","!Gloves off first, dear! In Chiang Rai we take a belt with bare hands, on white cloth",`+${N} sits down on the cloth with her legs folded to one side. A grandmother puts the belt around her as if wrapping a shawl on a grandchild, then pats her head`],
  ch:["Kaewkan kneels down and polishes the buckle once more. She keeps at it so long that the referee has to ask for it back"],
  s:{kati:"The cloth is so white… I'm afraid to move, in case I drip sweat on it!",mali:"Grandma patted Mali on the head too~ That was warmer than the belt~",rin:"Forty-two steps, and not one smudge. …The cloth is still white, isn't it?",ploy:"I've won plenty of belts, but nobody ever let me sit down for one… I quite like it",fah:"Fah didn't get it dirty, see! …Hey, whose footprint is that? Not Fah's!",_:"Thank you, Grandma. I'll keep it as clean as this cloth"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`Here we go! Folks of Nan! We win the boat races, and we win in the ring just like this! The champion of Nan, ${N}!`,m2:N=>`Here we go! On your feet again, oarsmen! ${N} is back, and first over the line in Nan again!`,
  g:N=>["Forty oarsmen sit in one long row from the stadium door to the ring, as if they were all in the same boat","The belt travels from hand to hand, heave-ho, from the stern to the prow. Eighty hands, and nobody drops it",`+The man at the prow lifts the belt like a naga's head, then buckles it around ${N}, right on the drumbeat`],
  ch:["Namphueng whispers something. Forty oarsmen shout the translation together: \"She says congratulations!\""],
  s:{kati:"Forty people passed this along just for me… I promise I won't drop it!",mali:"Heave-ho~ Can Mali join the crew too~?",rin:"Eighty hands in nineteen seconds… That beats express delivery",ploy:"Our camp's in one boat too, just like this. We only have fewer oarsmen",fah:"Fah wants to sit at the front! …There's no boat? Then Fah will ride on an oarsman's shoulders!",_:"Thank you, all of you oarsmen. I'll row this one safely home to camp"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`Folks! The town of Phraya Phichai of the Broken Sword salutes a fighting heart! The champion of Uttaradit, ${N}!`,m2:N=>`Folks! The sword is still broken, and the same fighter is here to win again! ${N}!`,
  g:N=>["Two old sword masters step into the ring and cross their blades in an arch just above head height. The one on the right is broken in half","!Walk under, my friend! If your heart wavers, the swords will rattle. If it's steady, they'll keep quiet!",`+${N} walks slowly under the swords. Not a sound. The masters buckle the belt on her, and the whole stadium turns to bow towards the statue together`],
  ch:["Thongdee claps harder than anyone, until the broken umbrella in her hand breaks once more"],
  s:{kati:"The Tha Sao style has come home… I'd like to bow here one more time",mali:"Mali held her breath under the swords~ and then forgot to breathe out~",rin:"He won with a broken sword… I won't say \"impossible\" for a whole week",ploy:"Broken doesn't mean beaten… I keep telling myself that, too",fah:"Can Fah go through again? That was so cool! Nobody filmed it?",_:"My heart isn't broken either! Thank you both, masters!"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`Here we go, folks! Lampang's horse carriage is ready for the parade! Our new champion, ${N}, up you get!`,m2:N=>`Here we go! The horse remembers you! ${N} is back for another carriage ride!`,
  g:N=>["A horse carriage covered in flowers clip-clops up to the ring. The belt hangs around the horse's neck like a garland",`${N} reaches for it. The horse takes one step back. She tries again, and it takes another. The driver whispers that you have to scratch behind its ear first`,`+Three scratches, and the horse lowers its head. The belt slides into ${N}'s hands by itself, and the carriage takes her once around the stadium`],
  ch:["@She doesn't give it to just anyone, you know. I still have to scratch her every morning"],
  s:{kati:"That's a very big horse! My heart's beating faster than in the fight!",mali:"Clip-clop, clip-clop~ Is this how the festival queens wave~?",rin:"The spot it likes is three centimetres behind the left ear. I've written it down for the next person",ploy:"…Soft, isn't it. Behind a horse's ear. Don't look at me like that",fah:"Can Fah just ride on its back? The carriage is slow!",_:"Thanks, horse. I'll bring you some grass"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`Folks of Udon! Our new champion, ${N}! The red lotus lake is in bloom to welcome you! What a night!`,m2:N=>`Folks of Udon! ${N} is back to reach into the jar again!`,
  g:N=>["Two grandmothers carry in a jar with red swirls, Ban Chiang style, and set it down in the middle of the ring. The belt is coiled at the bottom","!It's a new jar, not a thousand-year-old one! But don't you break it!",`+${N} reaches in up to the shoulder. She has the belt, but now her hand is stuck. The whole ring helps to pull until it goes pop, and a handful of red lotus petals flies out with it`],
  ch:["Buadaeng yawns, takes the jar, and goes back to sleep hugging it"],
  s:{kati:"I thought I'd have to wear that jar all the way back to camp!",mali:"Mali's hair is full of petals~ They smell so nice, Mali's leaving them in~",rin:"With a closed fist, my hand is wider than the jar's mouth. …I worked that out after I was already stuck",ploy:"…Nobody filmed that, right?",fah:"Fah wasn't stuck! Fah was just shaking hands with the jar!",_:"I almost went home with a jar!"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`Khon Kaen, everybody! Even the Phu Wiang dinosaurs are looking up! Our new champion, ${N}! Unbelievable!`,m2:N=>`Khon Kaen, everybody! An old friend is back to visit! ${N}!`,
  g:N=>["A white-haired elder carries a tray of folded banana leaves into the ring, then calls the winner and the loser to sit side by side","!In this town, once you've fought, you tie the siao thread! Then you're friends for life!",`+${N} and her opponent are bound wrist to wrist with a single white thread. Only then does the belt go on, and the two must leave the ring together`],
  ch:["@Maikaew spun this thread herself. It doesn't come undone"],
  s:{kati:"We were just punching each other, and now we're friends… This is why I love Muay Thai",mali:"A belt and a friend, both at once~ Let's go and eat grilled chicken together~",rin:"I've read many contracts… This one is a single thread, and it holds tighter than any of them",ploy:"I don't have many friends… I won't be cutting this thread off",fah:"Fah's siao! The very first one! Fah's taking you home to show Grandma!",_:"Thank you, sir. I'm going home with one more friend"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`Buriram, the loudest place in all of Isan! Make some noise for our new champion, ${N}!`,m2:N=>`Buriram! Last time wasn't loud enough, so let's do it again! The same champion, ${N}!`,
  g:N=>["Every light goes out at once. Drums thunder. The belt comes down from the roof on a rope, then stops in mid-air","!The pulley's stuck! Shout, everybody! Make the roof hear you and it'll come down!",`+The whole stadium shouts ${N}'s name three times. On the third the pulley gives, and the belt drops neatly over her shoulder`],
  ch:["Behind the post, the old man with the tin sheet gives a thumbs up, and throws in one more thunderclap for free"],
  s:{kati:"The whole stadium called my name… My ears are ringing, and I don't want it to stop!",mali:"Right on the shoulder~ Mali wasn't being cool, she was just too startled to move~",rin:"One hundred and twelve decibels. I'd like a pair of earplugs. …But please don't stop",ploy:"Nobody has ever shouted my name that loud. …You can do it again, if you like",fah:"Louder!! That's not enough!! Fah can still hear herself!!",_:"Thank you, every one of you! If your throat's dry, go and drink some water!"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`Folks of Ubon! The festival candles light the way for our new champion! ${N}! What a beautiful night!`,m2:N=>`Folks of Ubon! Light the candles again! ${N} is back!`,
  g:N=>["The stadium lights sink until only candlelight is left. A small procession climbs slowly into the ring, and nobody says a word",`A child hands a small candle to ${N}. She has to carry it once around the ring without letting it go out`,"+The candle is still burning. The whole stadium breathes out together, and the belt is quietly lifted from its carved candle stand and buckled on"],
  ch:["@Con… gra… tu…","\"-lations!\" the whole stadium finishes for her. The candle flame shivers, but it doesn't go out"],
  s:{kati:"I didn't dare laugh, in case the candle went out… I never knew you could celebrate quietly",mali:"Mali has never walked so softly in her life~ The floorboards usually creak~",rin:"The draught came from the second fan. I got my hand up in time… My heart was beating faster than during the fight",ploy:"Quiet like this. I like it",fah:"(whispering) Fah won… (whispering) Fah really, really wants to shout",_:"I'm taking this candle back to light at our camp"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`Ladies and gentlemen of Lopburi! Our new champion, ${N}! …Hold on. Where's the belt?`,m2:N=>`Lopburi! ${N} is back, and this time we've tied the belt down nice and tight! …Oh`,
  g:N=>["Everyone looks up at the roof. A big monkey sits there wearing the belt. It gives its belly a slap","!Negotiate! Somebody negotiate! We throw the monkeys a banquet every year, so it knows the going rate!",`+One bag of peanuts, two bunches of bananas, five minutes of haggling. At last the monkey lowers the belt to ${N}, then holds out a hand to shake`],
  ch:["@It's not with me, you know. …But it says you fought well"],
  s:{kati:"I beat my opponent, and now I have to win over a monkey too?",mali:"It looks so good on you, little monkey~ Oh, no no, that one's Mali's~",rin:"One bag of peanuts and two bunches of bananas… much cheaper than a lawyer",ploy:"It haggles better than our manager does",fah:"Give it back, monkey! Fah punched for that! Fah didn't just find it!",_:"Thank you, monkey. We shook on it, so no taking it back"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`Folks of Suphan! Our new champion, ${N}! Let me hear you louder than a country song!`,m2:N=>`Folks of Suphan! ${N} is back! You've been practising your singing this time, haven't you?`,
  g:N=>["The e-saew folk singers climb into the ring with finger cymbals and wooden clappers, their Suphan drawl filling both speakers. The crowd claps the beat and waits","!It's our custom here, dear. If you want the belt, you sing one line back first!",`The singer makes it up on the spot, working ${N} into her verses, teasing everything from her punches to her hair. Then she stops and waits. The whole stadium turns to look`,`+${N} lets out an "Oeh, oeeey!" at the top of her lungs, two keys off. It gets a stadium full of laughter, and one belt`],
  ch:["Maemai opens her manual and writes on a blank page: \"Sirichai Camp singing technique. Do not copy\""],
  s:{kati:"I usually sing better than this! …No, I don't. That's as good as it gets",mali:"Can Mali do another verse~? It was just getting fun~",rin:"I prepared a plan for every technique… I have no plan for singing",ploy:"…Whoever laughed the loudest, I've memorized your face",fah:"Fah's the best singer in Suphan! Everyone's laughing so hard! …Wait, why are they laughing?",_:"My apologies to folk singing everywhere. I'm better at punching"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`Phetchaburi! Lose, this one does not! Fear anyone, she does not! Our new champion, ${N}!`,m2:N=>`Phetchaburi! ${N} is back, and lose, she still does not!`,
  g:N=>["The craftsmen of Phetchaburi carry in three trays, each under a carved banana-stalk cover, all exactly alike","!Only one tray has the belt! The other two are custard cake. Pick wrong, and you have to finish it first!",`+${N} lifts the first lid: custard. The second: custard. The last one is the belt at last, with a bit of something sticky on the buckle`],
  ch:["@Switch the trays, I did not. …I just thought you might like some"],
  s:{kati:"Wrong twice… I didn't do it on purpose! Really! I didn't!",mali:"Mali picked wrong on purpose~ It was delicious~",rin:"The odds of picking wrong twice in a row are one in three. …And now I'm full",ploy:"I'll worry about the scales some other day. Tonight I'm eating all of it",fah:"Full, Fah is not! Another tray! …Is that how you say it?",_:"Sweetest belt I've ever won"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`Chanthaburi, come and look at this, will you! Our new champion, ${N}! All the mangosteens in town aren't as sweet as tonight!`,m2:N=>`Chanthaburi, take another look, will you! ${N}, same champion, and still the genuine article!`,
  g:N=>["A lady from the gem market rolls out a Chanthaburi reed mat in the ring, lays the belt on it and takes out a loupe","!Anything good in Chanthaburi goes past her eyes first! Real or fake, she knows!",`+She studies the belt for a long time, then lifts the loupe and studies ${N} instead. "Now this is the genuine article," she says, and buckles the belt on her`],
  ch:["Mangkhut taps the buckle twice, tilts her head to listen, and nods. \"Perfectly ripe\""],
  s:{kati:"I'm the real thing? …Then I'll be careful not to crack!",mali:"She looked from so close~ Mali smiled till her cheeks hurt~",rin:"May I borrow the loupe? I'd like to know what she saw in my face",ploy:"My name means gem, and this is the gem town. If she'd called me a fake, I could never go home",fah:"Fah's the real thing! You all heard that! Somebody write it down!",_:"Thank you, ma'am. This one's not for sale"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`Folks of Chumphon! Say it loud: what a fight! Our new champion, ${N}! Up the prow you go, and grab that belt!`,m2:N=>`Folks of Chumphon! ${N} is back to climb the prow again!`,
  g:N=>["A longboat's prow stands slanted in the middle of the ring. At the very top there is a small red flag, with the belt tied to it","!This is how Lang Suan races are won! Getting there first isn't enough, you have to grab the flag!",`+${N} climbs all the way up. The prow swings left, then right. The crowd holds its breath, and then she has them both, the flag and the belt`],
  ch:["Nangnuan swoops in from the other side, a moment too late. All she gets is the tip of the flag"],
  s:{kati:"I didn't fall! I hugged that prow tighter than my pillow!",mali:"Everyone's speaking Southern~ It's like Mali went home for a bit. Roi raeng~!",rin:"The view is good. My centre of gravity is good. …Could someone help me down, please?",ploy:"Grip with your legs, don't pull with your arms… I asked one of the oarsmen first",fah:"Fah can see the sea from here! …Not really, but Fah's very high up!",_:"Got it! Somebody hold the prow, please!"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`All of us in Surat! Our new champion, ${N}! What a fight! We're hauling the belt up to you!`,m2:N=>`All of us in Surat! ${N} is here again! Hands on the rope, everybody!`,
  g:N=>["Drums start up. The front rows get to their feet, take hold of a long rope and haul a big wooden cart to the ring, just like at the Chak Phra festival","On the cart sits a giant wooden oyster painted like pearl, shut tight. Everyone knocks on it three times, and nothing happens","!It won't open! You have to ask an oyster nicely!",`+${N} leans down and whispers a polite request. The shell slowly opens, and there lies the belt like a pearl`],
  ch:["It was Nangrom who opened the shell from inside. She peeks out, just her eyes. \"…Congratulations.\" Then she shuts the lid again"],
  s:{kati:"I can talk to oysters now! …Or did it just feel sorry for me?",mali:"This is Mali's home~ Mali knows almost everyone who pulled that rope~",rin:"It opens with manners, not force… I'll write that down, though it may not work on opponents",ploy:"I sweet-talked an oyster in front of an entire province… You don't have to tell anyone",fah:"You just ask nicely and it gives it to you! Why did nobody tell Fah that before!",_:"Thank you, oyster. I'll take good care of it"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`Nakhon says it loud and clear! Our new champion, ${N}! She's the real thing, not a shadow puppet!`,m2:N=>`Nakhon says it again! ${N}, same champion, brand-new show!`,
  g:N=>["The lights go out and a white screen glows beside the ring. One gong, and shadow puppets walk out one after another",`One shadow has the very same hair as ${N}. It knocks out the other shadow in three seconds and shows off a shadow belt to the crowd`,`+"The shadow's got hers. What's the real one waiting for!" grumbles the puppet, and the real belt comes flying over the screen. ${N} catches it in mid-air`],
  ch:["@\"Quick hands, huh!\" …It really is a compliment. I'm translating"],
  s:{kati:"My shadow's cooler than I am! Can I take a photo with it?",mali:"Mali's shadow has the same round cheeks~ Whoever carved it is so good~",rin:"I know exactly how light and shadow work. …I still have goosebumps",ploy:"My shadow finished her a lot faster than I did. …Next time I won't lose to my own shadow",fah:"How come Fah's shadow got the belt before Fah! That's cheating!",_:"The shadow got hers first, but the real one's heavier!"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`All of us in Songkhla! Our new champion, ${N}! The Samila mermaid is waving at you!`,m2:N=>`All of us in Songkhla! ${N} is back to see the mermaid!`,
  g:N=>["A stage rock is wheeled into the middle of the ring. Blue lights ripple everywhere like waves","!In Songkhla you take the belt sitting like the mermaid, or the photo won't come out pretty!",`+${N} sits sideways on the rock, still dripping with sweat. Someone combs her hair three times and lays the belt in her lap. Cameras flash all over the stadium`],
  ch:["@You're sitting beautifully. …Chin up a little. Yes, like that. I've held this pose for years"],
  s:{kati:"I've never sat this gracefully in my life! But my legs are asleep!",mali:"Mali's a mermaid now~ Can I have the tail too~?",rin:"Do not send this photo to the camp chat. …Just send it to me",ploy:"Shoot my left side. The right one took an elbow",fah:"Hurry up! Fah can only sit still for ten seconds!",_:"My good side is every side, except the one that got punched"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"\"Geng kanat!\" …I only learned to say it this morning. Did I get it right?",isan:"I shouted \"kak ee lee!\" ten times, and the man next to me gave me a thumbs up!",central:"I've got the snack bag ready. Let's celebrate in the van!",south:"I shouted \"roi raeng!\" and a food seller handed me a fried fish!"},
 mali:{north:"Yay~ Mali waved her towel so hard the referee thought we were giving up~",isan:"Mali's been dancing at ringside since round one~ Did you see~?",central:"You're the best~ Tonight Mali's buying you two bowls of boat noodles~",south:"\"Roi jang hoo~!\" Nobody at camp says that better than Mali~"},
 rin:{north:"My heart rate reached a hundred and forty, and I wasn't even fighting. …Congratulations",isan:"The cheering was so loud I wrote two numbers in the wrong boxes. …Never mind. Congratulations",central:"I wrote three pages of plans and you only needed one. Very well done",south:"It's more humid here than at camp, yet your form was the best I've recorded. Congratulations"},
 ploy:{north:"That last exchange was lovely. I might borrow it",isan:"I wasn't screaming. …I was just shouting along with everyone else",central:"Straighten your back. That photo will be on the camp wall for a long time",south:"That was a long ride down here, and it was worth it. Congratulations"},
 fah:{north:"Fah wants the next one! Fah called it!",isan:"So cool! Fah almost jumped into the ring too!",central:"Let Fah try it on! Just as far as the van!",south:"We wonnn! Let's go play in the sea! Is the belt waterproof?"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["First belt of the North. Take three more provinces and the regional champion will write to us","Two belts, exactly halfway through the North. Rest until the fatigue is gone, then we go again","One more belt and you can challenge the Northern champion. I'll start looking for her tapes tonight","Four belts, the North is done. Go home and wait for the letter"],
 isan:["First belt of Isan. The ride was so long my back aches, but it was worth it","Two belts, halfway through Isan… Whoever eats spicy som tam on the way back isn't sitting next to me","One more belt to go in Isan. Their champion has heard of our camp by now, that's for sure","Four belts, Isan is done. The challenge letter won't be long. Go home and get a proper sleep first"],
 central:["First belt of the Central Plains. The crowds round here have sharp tongues. They went quiet tonight","Two belts, halfway through the Central Plains… Whoever finished the snacks in the van, hands up","One more belt and you can challenge the Central champion. There'll be ten times this crowd that night. Remember to breathe","Four belts, the Central Plains are done. Wait for the letter at camp. This one will probably come with a photographer"],
 south:["All that way south, and we go home with the first belt. That covers the petrol","Two belts in the South. That's halfway, and you've seen the sea. What's left is training","One more belt to go in the South. Their champion's probably watching our tapes. Well, we're watching hers","Four belts, the South is done. The letter will find its way to the camp… if the postman doesn't stop for a swim first"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"Local MC":"Local MC",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
    old=(G.honors||[]).filter(x=>x.kind==="rgbelt"&&x.venue===d).length>1,first=typeof rfFirst==="function"?rfFirst(G):rgEd(G)<=1,win=[{id:h.id,l:"fight",f:"happy"}];
  const S=[mc((old?C.m2:C.m)(N),1)];
  for(const t of C.g(N)){if(t[0]==="!")S.push(mc(t.slice(1)));else if(t[0]==="+")S.push({fx:rcOut},{n:"nar",show:win,t:t.slice(1)});else S.push({n:"nar",show:[],t});}
  if(first)for(const t of C.ch)S.push(t[0]==="@"?{n:"npc",who:REGION.oppName(G,d),show:[],t:t.slice(1)}:{n:"nar",show:[],t});
  const L=HON_SAY[h.id];S.push({n:h.id,f:"happy",l:"fight",t:old&&L?L.def[(h.week||0)%L.def.length]:C.s[h.id]||C.s._});
  const T=G.region.trip&&G.region.trip.party,n=REGION.beltCount(G,r),fans=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40&&(!T||T.includes(id)));
  if(fans.length){const w=fans[(REGION.beltTotal(G)+(h.week||0))%fans.length];S.push({n:w,f:"happy",l:"casual",t:RC_FAN[w][r]});}
  S.push({n:"coach",t:RC_MSG[r][Math.max(0,Math.min(3,n-1))]});return S;}
/* the belt, the fireworks and the fanfare come with the line that hands it over */
function rcOut(){const S=UI.scene;if(!S)return;S.awOn=1;S.awT0=Date.now();try{AU.sfx("champ");buzz([40,60,120]);}catch(e){}[300,900,1700,2700,4000].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}
const rcOpts=(G,h)=>RC[h.venue]?{awLate:true,...(rgEd(G)<=1?{fig:{sheet:`rgp_${h.venue}_sheet.webp`}}:{})}:{};
const rcVars=h=>{const C=h&&h.kind==="rgbelt"&&RC[h.venue];return C?` style="--c1:${C.c[0]};--c2:${C.c[1]};--c3:${C.c[2]};--rc:${RG[ROAD_DEST[h.venue].r].col}${h.venue==="nakhonsi"?";--sb:#f3e2b8,#c89a5a":""}"`:"";};
const rcSeal=h=>!h?"":h.kind==="rgbelt"&&RC_PX[h.venue]?pxIcon(RC_PX[h.venue][0],RC_PX[h.venue][1]):/^rg(_|nat)/.test(h.kind)&&typeof trophySVG==="function"?trophySVG("cup",CUP_PAL[h.cup?"rg_"+h.cup:h.kind]||CUP_PAL.rgnat):"";
/* 12 × 12 emblems: white temple · naga prow · broken sword · carriage horse · red lotus · dinosaur · lightning · candle · monkey · krap clappers · dessert tray · gem · flag on the prow · oyster · shadow puppet · mermaid tail */
const RC_K="#3a2412";
const RC_PX={
 chiangrai:[["......w.....","......w.....",".....www....","w....wkw...w","w...wwwww..w","ww..wkwkw.ww","ww.wwwwwwwww","wwwwwkkkwwww",".wwkwkkkwkw.",".wwkwkkkwkw.","wwwwwkkkwwww","bbbbbbbbbbbb"],{w:"#ffffff",k:"#7d93b8",b:"#cfe0f0"}],
 nan:[["..y..y......",".yyyyyy.....",".ygggggy....","ygkggggg....","ygggggrr....",".gggg.......",".ggg........",".gggg.......","..ggggg....r","...gggggggrr","bbbbbbbbbbbb",".b.bb.bb.b.b"],{g:"#2f9a5a",y:"#f7d24a",k:RC_K,r:"#e23b4e",b:"#5ab4ff"}],
 uttaradit:[["ww........s.",".ww......ss.","..ww....ss..","...ww..sk...","....wwk.....","............","....ss......","...ssww.....","y.yss.ww.y..",".yy....wyy..","ddy.....ydd.","dd.......dd."],{w:"#f4f8ff",s:"#c6d2e4",k:RC_K,y:"#f7d24a",d:"#8a3a22"}],
 lampang:[[".....h.h....","....hbbb....","...hbbkbb...","..hbbbbbbb..","..hbbbbbbbb.",".hhbbbb.bb..",".hbbbbb.....","hhbbbbb.....","hbbbbbbb....","rryrryrr....","bbbbbbbb....","bbbbbbbb...."],{b:"#a8673a",h:"#4a2a18",k:"#1a1010",r:"#ff7fb0",y:"#f7d24a"}],
 udon:[["............",".....pp.....","..p..pp..p..","..pp.pp.pp..",".ppppwwpppp.","p.pppwwppp.p","ppppwwwwpppp",".pppwyywppp.","..ppwyywpp..","gg.pppppp.gg",".gggggggggg.","...gggggg..."],{p:"#f0408a",w:"#ffd0e4",y:"#f7d24a",g:"#3f9a5a"}],
 khonkaen:[[".......ggg..","......gkggg.","......ggggg.","......gg....",".....gg.....","....ggg.....","g..ggggg....","gg.gggggg...",".gggggggg...","..ggllggg...","...gg..gg...","...gg..gg..."],{g:"#7a9a4a",l:"#c8d890",k:"#1a1010"}],
 buriram:[["......yyyy..",".....yyyy...","....yyyy....","...yyyy.....","..yyyyyyy...",".....yyy....","....yyy.....","...yyy......","...yy.......","..yy........","..y.........","............"],{y:"#ffe14a"}],
 ubon:[["......o.....",".....oy.....",".....yyo....","......y.....",".....www....",".....wcw....",".....www....",".....wcw....",".....www....","...ddwcwdd..","..dyddddyyd.",".dddddddddd."],{o:"#ff7a2a",y:"#ffe14a",w:"#fff0c2",c:"#e0a030",d:"#b06a1a"}],
 lopburi:[["............","...bbbbbb...","..bbbbbbbb..",".tbffffffbt.","ttbfkffkfbtt","ttbffffffbtt",".tbfffffbbt.","..bfkkkkfb..","...ffffff...","....bbbb....","...bbbbbb...","..bb.bb.bb.."],{b:"#8a5a34",f:"#f0c89a",t:"#d89a6a",k:"#2a1410"}],
 suphan:[["............","..ww....ww..",".wwww..wwww.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wwww..wwww.","..ww....ww..","n..n....n..n",".n........n."],{w:"#d89a4a",d:"#8a4a1a",n:"#8fdc4a"}],
 phetchaburi:[["............","............","..yyyyyyyy..",".ybbybbybby.",".yyyyyyyyyy.",".ooooooooow.",".oyyyyyyyyo.",".oooooooooo.","ssssssssssss",".swwssswwss.","..ssssssss..","............"],{y:"#f7d98a",b:"#b0702a",o:"#e0a040",s:"#c8d0dc",w:"#ffffff"}],
 chanthaburi:[["............","...pppppp...","..pwwpplpp..",".pwppppplpp.","ppppppppppPP",".dPpppppPPd.","..dPpppPPd..","...dPpPPd...","....dPPd....",".....dd.....","............","............"],{p:"#b06ae8",P:"#7a34c0",l:"#d8a8ff",w:"#ffffff",d:"#5a2090"}],
 chumphon:[["..krrrr.....","..krrrrrr...","..krrrrr....","..krrr......","..k.........","..bb........","..bbb.......","...bbb......","...ybbb.....","....ybbbb..b","wwwwwbbbbbbb",".w.ww.ww.ww."],{k:"#3a2412",r:"#e23b4e",b:"#b06a34",y:"#f7d24a",w:"#5ab4ff"}],
 surat:[["............","...gggggg...","..gglglggg..",".glgglgglgg.",".gggggggggg.",".wwwwwwwwww.",".wwwppPwwww.",".gwwppPwwwg.",".glwwwwwwlg.","..gglgglgg..","...gggggg...","............"],{g:"#7f93a0",l:"#b8ccd6",w:"#f4f8ff",p:"#ffd0e4",P:"#f0a0c0"}],
 nakhonsi:[[".....kk.....","....kkkk....","...kkkkk....","..kkkoko....",".kkkkkkkkk..","...kkkkk....","....kkk...k.","..kkkkkkkkk.",".kk.kkk.....","k...kkkk....","...kk..kk...","..kkk..kkk.."],{k:"#2a1810",o:"#f7a531"}],
 songkhla:[["............",".tt......tt.","tttt....tttt","tTttt..tttTt",".tTttttttTt.","..tttTTttt..","....tTTt....","....tttt....",".....TT.....",".w..tttt..w.","www.tTTt.www","wwwwttttwwww"],{t:"#3fd0b0",T:"#1f8a80",w:"#8fd3ff"}]};

/* ---------- 3) the stamps (the ceremony below ends with one) ---------- */
/* 16 × 16 ring with a small emblem: lotus and thorn (Baibua) · ruby (Tabtim) · crown (Alicia) · hibiscus (Chaba) · four petals (the whole tournament) */
const RS_RING=["....oooooooo....","..oowwwwwwwwoo..",".owwccccccccwwo.",".owccccccccccwo.","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo",".owccccccccccwo.",".owwccccccccwwo.","..oowwwwwwwwoo..","....oooooooo...."];
const RS_EM={
 north:[".....ll.....","..l..ll..l..",".ll.llll.ll.",".lll.ll.lll.","llllllllllll",".llll..llll.","..lllyylll..","...llllll..."],
 isan:["............","...llllll...","..llwwllll..",".lllwllllll.","..dllllldd..","...dllldd...","....dldd....",".....dd....."],
 central:["............",".l....l....l",".ll..lll..ll",".lll.lyl.lll",".lllllllllll",".llyllyllyll",".lllllllllll",".ddddddddddd"],
 south:["....lll.....","..l.lll.l...",".llllllllll.",".lll.y.llll.","..lllyylll..",".llllyyyll..",".lll.ll.yll.","..l..ll..l.."]};
const RS_C={north:["#7a2048","#e86fa0","#ffe3ef"],isan:["#6a0f1c","#d23246","#ffd9d2"],central:["#122a60","#2f62c8","#dbe8ff"],south:["#0b4636","#1f9a7a","#d8fff0"],nat:["#7a4a08","#f1c232","#fff6cf"]};
function rsSVG(k){const C=RS_C[k];if(rsSVG[k])return rsSVG[k];const rows=RS_RING.map(x=>[...x]);
  if(k==="nat"){const P=(x,y,c)=>{for(const [i,j] of [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]])rows[y+j][x+i]=c;};P(6,2,"1");P(10,6,"2");P(6,10,"3");P(2,6,"4");for(const [x,y] of [[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]])rows[y][x]="s";}
  else RS_EM[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==".")rows[y+4][x+2]=c;}));
  return rsSVG[k]=pxIcon(rows.map(x=>x.join("")),{o:C[0],w:C[2],c:C[1],l:C[2],d:C[0],y:"#f7ce57",s:"#ffffff",1:RS_C.north[1],2:RS_C.isan[1],3:RS_C.south[1],4:RS_C.central[1]});}
const RS_CID=r=>RG_CID0[r],rsHas=(G,r)=>!!(G&&(r==="nat"?G.rgSt&&G.rgSt.nat:(G.rgSt&&G.rgSt[r])||(G.region&&(G.region.cups||[]).includes(r))||(G.honors||[]).some(h=>h.kind==="rg_"+r)));
const rsNew=(G,r)=>!(G.rgSt&&G.rgSt[r])&&(G.honors||[]).filter(h=>h.kind==="rg_"+r).length<=1;
const rsN=G=>RG_ORDER.filter(r=>rsHas(G,r)).length;
const rsTxt=k=>k==="nat"?["Four Regions Champion","Sirichai Camp"]:["Conquered",RG0[k].name];
/* the stamp itself: the ring and a ribbon with the words */
const rsMark=(k,cl)=>{const t=rsTxt(k);return `<span class="rgst k-${k} ${cl||""}" style="--so:${RS_C[k][0]};--sc:${RS_C[k][1]}">${rsSVG(k)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>`;};
/* on her card in the Characters tab: low on the picture, clear of the face */
const rsBadge=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?rsMark(r,"card"):"";};
/* her profile page and her row in the card album */
const rsChip=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?`<span class="beltb">${rsMini(r)}${esc(rsTxt(r).join(" · "))}</span>`:"";},rsAlb=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?" "+rsMini(r):"";};
const rsMini=r=>`<i class="rgst-i">${rsSVG(r)}</i>`;
/* the trophy room: four places, the gold one in the middle */
function rsShelf(G){if(!G||!G.region||!rsN(G))return "";REGION.css&&REGION.css();rsCss();
  const cell=k=>`<span class="rs-slot${rsHas(G,k)?"":" off"}">${rsHas(G,k)?rsMark(k):`<i></i><small>${esc(rsTxt(k)[k==="nat"?0:1])}</small>`}</span>`;
  return `<div class="tshelf rs-shelf"><span class="tlbl">Champion stamps <b>${rsN(G)}/4</b> <small>Four Regions Championship</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"Four Regions Champion":esc(RG0[k].nick)}</h2><p>${nat?"Sirichai Camp, the number one women's Muay Thai camp of the four regions":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?"<button class=\"btn primary\" data-act=\"rsgo\">Continue ▸</button>":"<button class=\"btn gold big\" data-act=\"rspress\">Press the stamp</button>"}</div></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rgstamp=m=>({body:rsPopHTML(m),foot:false});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rspress:()=>{const m=UI.modal;if(!m||m.type!=="rgstamp"||m.on)return;m.on=1;G.rgSt=G.rgSt||{};if(!G.rgSt[m.k])G.rgSt[m.k]=gameWeek(G);save();try{AU.sfx("kick");buzz([90]);}catch(e){}render();setTimeout(()=>{try{AU.sfx("champ");}catch(e){}},260);},
  rsgo:()=>{const f=UI.rsNext;UI.rsNext=null;UI.modal=null;render();if(f)f();}});
/* leaving the page by ✕ or Esc still leaves the stamp on, and the trip carries on */
if(typeof ACT!=="undefined"&&!ACT._rsx){ACT._rsx=1;const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal;if(m&&m.type==="rgstamp"){if(!m.on)ACT.rspress();ACT.rsgo();return;}return _c.apply(this,arguments);};}
function rsCss(){if(typeof document==="undefined"||document.getElementById("rscss"))return;const s=document.createElement("style");s.id="rscss";s.textContent=`
.rgst{display:inline-grid;justify-items:center;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.rgst svg{width:48px;height:48px;display:block;margin:0}
.rgst b,.rgst small{display:block;white-space:nowrap;color:#fff;background:var(--so);font-weight:700}
.rgst b{font-size:12px;padding:3px 7px 2px;margin-top:-12px;border:2px solid var(--sc);border-bottom:0;position:relative}
.rgst small{font-size:11px;padding:1px 7px 3px;border:2px solid var(--sc);border-top:0;position:relative}
.rgst-i{display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:4px}.rgst-i svg{width:20px;height:20px;display:block;margin:0}
.pcard .pthumb .rgst.card{position:absolute;left:50%;bottom:5px;transform:translateX(-50%) rotate(-5deg);max-width:96%}
.pcard .pthumb .rgst.card svg{width:32px;height:32px}.pcard .pthumb .rgst.card b{margin-top:-7px;font-size:11px;padding:2px 5px 1px}.pcard .pthumb .rgst.card small{font-size:10px;padding:1px 5px 2px}
.rs-shelf .rs-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;align-items:end;padding:8px 2px 10px}
.rs-slot{display:grid;justify-items:center;align-content:end;gap:4px;min-width:0}.rs-slot .rgst{max-width:100%}.rs-shelf .rgst svg{width:40px;height:40px}.rs-shelf .rgst b{white-space:normal;text-align:center;font-size:10px;padding:2px 4px;margin-top:-9px;border-bottom:2px solid var(--sc)}.rs-shelf .rgst:not(.k-nat) b,.rs-shelf .rgst.k-nat small{display:none}.rs-shelf .rgst small{white-space:normal;text-align:center;font-size:10.5px;line-height:1.15;padding:2px 4px;margin-top:-9px;border-top:2px solid var(--sc)}
.rs-slot.off i{width:40px;height:40px;border:3px dashed #6a5a86;border-radius:50%;display:block}.rs-slot.off small{font-size:10.5px;color:#a99cc4;text-align:center}
.rs-pop{display:grid;gap:8px;text-align:center}.rs-pop h2,.rs-pop p{margin:0;padding:0;text-align:center;justify-content:center}
.rs-pic{position:relative;height:min(46dvh,340px);overflow:hidden;background:linear-gradient(rgba(20,16,32,.1),rgba(20,16,32,.55)),var(--bg) center/cover;image-rendering:auto;border:3px solid var(--sc)}
.rs-ch{position:absolute;left:36%;top:4%;height:190%;width:auto;max-width:none;transform:translateX(-50%)}
.rs-at{position:absolute;right:5%;bottom:7%;display:grid;place-items:center;min-width:112px;min-height:112px}
.rs-hole{width:96px;height:96px;border:4px dashed #fff;border-radius:50%;opacity:.75;animation:rsHole 1.2s steps(2) infinite}
.rgst.big svg{width:96px;height:96px}.rgst.big b{font-size:17px;margin-top:-20px;padding:5px 10px 2px}.rgst.big small{font-size:14px;padding:2px 10px 5px}
.rgst.big{animation:rsSlam .34s cubic-bezier(.3,0,.7,1) both;rotate:-6deg}.rs-pop.on .rs-pic{animation:rsShake .3s steps(4) .24s both}
.rs-four{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;justify-items:center;align-content:space-between;padding:8px 6px}.rs-four .rgst svg{width:40px;height:40px}.rs-four .rgst b{font-size:11px;padding:2px 5px 1px;margin-top:-9px}.rs-four .rgst small{font-size:10.5px;padding:1px 5px 2px}.rs-pop.nat .rgst.big svg{width:80px;height:80px}.rs-pop.nat .rgst.big b{font-size:14px;margin-top:-16px;padding:4px 8px 2px}.rs-pop.nat .rgst.big small{font-size:12px;padding:1px 8px 4px}.rs-pop.nat .rs-hole{width:80px;height:80px}
.rs-pop.nat .rs-at{right:auto;left:50%;bottom:50%;transform:translate(-50%,50%)}.rs-pop.nat .rgst.big{rotate:0deg}
.rs-pips{display:flex;gap:6px;justify-content:center}.rs-pips i{width:14px;height:14px;border:2px solid #6a5a86;background:#241a38}.rs-pips i.on{background:var(--c);border-color:#fff}
@keyframes rsSlam{0%{opacity:0;scale:2.6}60%{opacity:1;scale:2.1}100%{scale:1}}@keyframes rsShake{0%,100%{translate:0 0}25%{translate:-4px 3px}50%{translate:4px -2px}75%{translate:-2px -3px}}@keyframes rsHole{50%{opacity:.35}}
.awardfx.pv>i{background:var(--c1)}.awardfx.pv>i:nth-child(3n){background:var(--c2)}.awardfx.pv>i:nth-child(4n){background:var(--c3)}
.awardfx.pv .awardbelt .strap{background:linear-gradient(var(--rc),#1a1024 55%,var(--rc))}.awardfx.pv .awardbelt .seal{background:radial-gradient(circle,var(--sb,#5a3a7a,#2a1a42 70%))}.awardfx.pv .awardbelt .seal svg{width:44px;height:44px;display:block;margin:0}
.awardfx.pv .awardname,.awardfx.cup .awardname{max-width:94vw;overflow:hidden;text-overflow:ellipsis}
@media (max-height:700px){.awardfx.pv .awardbelt{top:1%;height:52px;width:min(190px,48vw)}.awardfx.pv .awardbelt .strap{height:26px}.awardfx.pv .awardbelt .seal{width:68px;height:48px;border-width:4px}.awardfx.pv .awardbelt .seal svg{width:32px;height:32px}.awardfx.pv .awardname,.awardfx.cup .awardname{top:calc(1% + 54px);padding:2px 10px;font-size:12.5px}.awardfx.cup .awardbelt{top:1%;height:52px}.awardfx.cup .awardbelt .seal,.awardfx.cup .awardbelt .seal svg{width:50px!important;height:50px!important}}
.awardfx.cup .awardbelt .strap{display:none}.awardfx.cup .awardbelt .seal{border:0;background:none;box-shadow:none;width:84px;height:84px;filter:drop-shadow(0 0 12px #ffcc53)}.awardfx.cup .awardbelt .seal svg{width:78px;height:78px;display:block}
.rs-pop .mfoot .btn{flex:1 1 100%;width:100%}
@media (min-width:980px){.rs-shelf .rgst b,.rs-shelf .rgst small{font-size:12px}.rs-shelf .rgst svg{width:52px;height:52px}.rs-slot.off i{width:52px;height:52px}}
@media (prefers-reduced-motion:reduce){.rgst.big,.rs-pop.on .rs-pic,.rs-hole{animation:none}}`;document.head.appendChild(s);}
rsCss();

/* ---------- 2) the award ceremony ---------- */
const RC_BACK={baibua:n=>`I asked to engrave ${n}'s name myself. My hand shook on one letter… and that's the one I like best`,tabtim:n=>`Tabtim polished it till she could see her own face! And the loser in there was smiling, ha ha! …Here you go, ${n}!`,
 alicia:n=>`Nobody told me to smile tonight. …This one is my own. Go on, take it, ${n}`,chaba:n=>`…Cut it deeper than the others. ${n}'s name …so it won't wear off`};
const RC_GIRL={kati:["happy","When we started, the camp was a handful of people and one old heavy bag… Now I can't even count everyone at ringside"],mali:["happy","Mali isn't crying~ …Okay, Mali is, but they're the sweet kind of tears~"],
 rin:["happy","I once calculated our chance of getting here at one in two hundred. …Thank you all for not believing me"],ploy:["happy","I used to fight so other people could be proud. …Tonight I'm proud myself. It's a strange feeling. Nice, though"],fah:["happy","The champion of the Four Regions is Fah! …Okay, Fah and everyone! But Fah gets the middle!"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"Four Regions Champion · Sirichai Camp"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"Sirichai Camp";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"The Four Regions Muay Thai Association's old pickup stops in front of the camp. The sports official from that night gets out, carrying an empty wooden box"},
 {n:"npc",who:"Sports official",t:"That closing ceremony ended before anyone announced the winner. I haven't slept well since"},
 {n:"npc",who:"Sports official",t:all?"Let me borrow all four cups to have the names engraved. Then come to the ring on Saturday night, all of you, and take them back":"Let me borrow the cups to have the names engraved. Then come to the ring on Saturday night, all of you, and take them back"},
 {n:"npc",who:"Sports official",t:"No sponsors this time. No Naka banners. Just a ring and people watching"},
 {n:"nar",bg:"hall",show:[],t:"Saturday night, Tha Phae Stadium. It's so full that people are sitting on the steps. Old kru from all four regions fill the front row"},
 {n:"npc",who:"MC",img:"gala_mc_hype",t:"Ladies and gentlemen! The Four Regions Championship! Sixteen provinces, four champions, and one name nobody has heard from this ring yet!"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"MC",img:"gala_mc_hype",t:"The champions of the Four Regions… Sirichai Camp!"},
 {n:"nar",show:ours.slice(0,3),t:"The whole camp climbs into the ring together. Someone holds the top rope down so everyone can step over it"},
 {n:"nar",t:"No official carries the cups in. The regional champions bring the ones they lost, and walk up to hand them over themselves, one by one"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))} kept the cup at home. The champion walks up to stand with everyone all the same, and says to come back for the full set next time`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"There is an empty chair in the red corner. Kati sets a small photo of Grandpa Chai on it, and turns it to face the whole ring":"There is an empty chair in the red corner. Kru Daeng sets a small photo of Grandpa Chai on it, and turns it to face the whole ring"},
 {n:"npc",who:"MC",img:"gala_mc",t:"Kru Daeng, a few words, please? …Even just a few"},
 {n:"coach",t:"…How's the seat, Grandpa Chai?"},
 {n:"nar",show:photo,t:"The photographer waves everyone in closer. Five girls from a small camp, four champions from four regions, one coach and one chair. One, two, three"},
 {n:"npc",who:"Sports official",t:"One last thing. This is the association's plaque. We left the middle empty, so the manager can press the stamp"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"Late that night the plaque goes up beside the old wooden sign Grandpa Chai painted himself. The paint on the sign has faded, but nobody thinks of changing it"},
 {n:"coach",t:"It's hanging a little crooked"},
 {n:"nar",show:[],t:fah?"Fah nudges it straight. Kru Daeng nudges it crooked again. \"It's fine like that. Just like the old sign.\"":"When someone reaches to straighten it, Kru Daeng waves a hand. \"It's fine like that. Just like the old sign.\""},
 {n:"nar",t:"The Four Regions Championship · The End"},
 {n:"coach",t:"Off to bed now. Five a.m. tomorrow, same as always"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`The lights are full at Tha Phae Stadium once more. Four Regions Championship No. ${ed} — complete`},
 {n:"npc",who:"MC",img:"gala_mc_hype",t:"The champions of the Four Regions… are still Sirichai Camp, everyone!"},
 {n:"npc",who:"Sports official",t:"There is still room on the plaque. I left some space the very first time, just in case"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"I'm not nervous at all this time! …That's a lie. My hands are shaking",mali:"Mali brought two handkerchiefs this time~",rin:"This time I calculated that we would win… I'm glad I got it right",ploy:"Keeping it is harder than taking it… but I like it this way",fah:"Fah told you Fah would be standing in the middle again!"}[id]}]:[]),
 {n:"coach",t:"Good. …Five a.m. tomorrow, same as always"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"Four Regions Champion · Sirichai Camp"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"Four Regions Champion · Sirichai Camp"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
    playScene(rcAgain(G,rgEd(G)),()=>{try{AU.startMusic("hub");}catch(e){}save();done();},{bg:"hall",look:"fight",award:aw});}});
