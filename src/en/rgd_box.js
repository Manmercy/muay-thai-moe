/* v1.91.569 (Man, 28 Dec 2026): "what matters far more is the cards — add cards, and a machine for the four regions (it opens once you have won
   one region)". 44 cards on a machine of their own (GB.box "four"): Fah and Kru Daeng from the first day, then ten more for every regional cup —
   the champion, the camp girl from that part of the country, and the four province champions as pixel cards. Same price, odds and guarantee as the
   camp machine. Ships with region.js; pictures are switched on one by one in G4_READY when their files land in a/ (ssr_g4_x, ssr_g4_x_2, sr_g4_x). */
const G4_READY=["g4_bb_ssr","g4_bb_sr","g4_kati_ssr","g4_kati_sr","g4_tt_ssr","g4_tt_sr","g4_ploy_ssr","g4_ploy_sr","g4_al_ssr","g4_al_sr","g4_rin_ssr","g4_rin_sr","g4_cb_ssr","g4_cb_sr","g4_mali_ssr","g4_mali_sr","g4_fah_ssr","g4_fah_sr"];
{const N=t=>({n:"nar",t}),G5=(n,f,t)=>({n,f,l:"casual",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
const HINT={north:"the Four Regions machine (after beating the northern champion)",isan:"the Four Regions machine (after beating the Isan champion)",central:"the Four Regions machine (after beating the central champion)",south:"the Four Regions machine (after beating the southern champion)"};
const D={
 g4_bb_ssr:{rev:1,c:"baibua",r:"SSR",zone:"north",t:"Eight Golden Nails",q:"The nail dance needs patience, jao. …So does an elbow.",bg:"phrathat",at:3,steps:[
  N("A temple courtyard just after dark. Eleven dancers stand in two rows, long brass nails on all eight fingers. One dancer is missing."),
  G5("baibua","flustered","Auntie number twelve has a bad stomach, jao… They all looked at me, and I was too slow to say no."),
  N("Five minutes later Baibua stands at the end of the row in a pink tin jok skirt, an orchid behind her ear."),
  N("Slow drum, slow gong. Twelve pairs of hands sweep out together, and the steadiest pair is Baibua's: the hands of someone who knows where her arms are at every instant."),
  N("On the last turn her elbow floats up by itself. The auntie beside her leans out of the way just in time. The crowd takes it for choreography and the whole courtyard claps."),
  G5("baibua","flustered","The elbow went by itself, jao! …Auntie dodges well, doesn't she."),
  G5("baibua","happy","The teacher says I'm a bit stiff… but next year she wants me in the front row."),
  N("She takes the nails off one by one, leaves the little finger, and holds her hand out to you. That last nail is so loose it nearly falls off."),
  G5("baibua","flustered","…This one's tight, jao. I can't get it off myself."),
  Q(["Ease it off gently",N("The nail slips off with no trouble at all. Baibua still hasn't drawn back her hand."),G5("baibua","flustered","…It was so tight, wasn't it, jao.")],["“It really is tight. Better leave it on.”",G5("baibua","flustered","I could keep it on, jao. Take it off tomorrow. …Or the day after.")])]},
 g4_bb_sr:{c:"baibua",r:"SR",zone:"north",t:"Forty-Seven Petals",bg:"market_morning",at:2,steps:[
  N("The paper umbrella village. Hundreds of umbrellas dry in the sun. Baibua is given a blank white one and a brush."),
  G5("baibua","happy","I'll paint a lotus, jao. Easy. I see one every day."),
  N("A drop of paint lands on a petal. She paints another petal over it. Another drop, another petal. An hour later the lotus has forty-seven petals."),
  G5("baibua","flustered","…It has bloomed too much, jao."),
  N("The old umbrella maker looks at it for a long time, then asks if it's for sale. Forty years in the trade and he has never seen anyone dare this pattern."),
  G5("baibua","happy","Not for sale. The first drop was because you sneezed in my ear. So this umbrella is half yours, half mine.")]},
 g4_bb_r:{c:"baibua",r:"R",zone:"north",t:"Haggling With a Smile",bg:"night_north",at:0,steps:[
  N("The walking street. A cloth lantern, five hundred baht. Baibua presses her palms together, smiles, and says nothing at all."),
  {n:"npc",who:"Lantern seller",t:"Four hundred… Three fifty… So how much do you want?!"},
  N("Baibua keeps smiling. Her head tilts a tiny bit to the left."),
  {n:"npc",who:"Lantern seller",t:"One eighty! And a cloth bag! Happy now?!"},
  G5("baibua","happy","Thank you, jao. …I was only going to ask if it comes in another colour.")]},
 g4_kati_ssr:{rev:1,c:"kati",r:"SSR",zone:"north",t:"One Bud, Two Leaves",q:"Hands that hit the bag every day can be gentle too.",bg:"mountain",at:5,steps:[
  N("Doi Mae Salong before the mist lifts. Tea terraces run out of sight. Kati, in a cotton blouse with red embroidery, has a basket on her back and the stance of someone waiting for a bell."),
  G5("kati","happy","That grandma is seventy-two, and I've challenged her! Half an hour, first full basket wins!"),
  N("Half an hour later Kati's basket is overflowing. Grandma's is half full. Kati raises both arms."),
  {n:"npc",who:"Tea-field grandma",t:"Oh, sweetie, yours is all twigs and old leaves. For tea you only take the bud and the two leaves next to it."},
  G5("kati","flustered","…So I lost by unanimous decision?"),
  N("She empties the basket and starts over, slowly this time. Fingertips hardened by the bag pick one bud at a time, and not a single leaf is bruised."),
  G5("kati","happy","So this is how light it has to be… I've only ever used these hands for hitting. I didn't know they could be this gentle."),
  N("Grandma brews a pot from the second basket. Kati offers you the first cup with both hands."),
  G5("kati","flustered","There are eleven buds in this cup. I counted… Please drink it slowly."),
  Q(["Sip it a little at a time",N("By the time the cup is empty, the mist has come down over the field. Kati was counting down beside you. At the third bud she stopped counting.")],["Give her half the cup",G5("kati","flustered","Five and a half! …I'll have five and you have six, Manager. You're bigger.")])]},
 g4_kati_sr:{c:"kati",r:"SR",zone:"north",t:"The Seventeen-Minute Egg",bg:"mountain",at:1,steps:[
  N("Chae Son hot springs, steam everywhere. Everyone lowers their basket of eggs and wanders off. Only Kati stays, squatting on guard."),
  G5("kati","happy","The man said seventeen minutes exactly. Soft white, sticky yolk. I'm timing it in rounds, three minutes each."),
  N("Round five and she hasn't blinked. Passers-by stop to watch, and a ring forms around her."),
  G5("kati","angry","Ten seconds! Nine! Eight!"),
  N("The whole spring counts down with her. The basket comes up exactly on zero, to loud applause."),
  G5("kati","happy","This one's the prettiest, so it's yours, Manager… I'll have the cracked one. I wanted the cracked one anyway.")]},
 g4_kati_r:{c:"kati",r:"R",zone:"north",t:"A Jog in the Wrong Town",bg:"lampang_street",at:0,steps:[
  N("Six in the morning in an unfamiliar town. Kati goes out for a three-kilometre run. At half past seven she still isn't back."),
  N("At eight a vegetable cart pulls up outside the hotel. Kati is sitting on the cabbages."),
  G5("kati","flustered","I only took one wrong turn! …And then six more."),
  {n:"npc",who:"Vegetable seller",t:"She pushed me up three hills. I'm paying her in lettuce."},
  G5("kati","happy","That counts as leg day! Manager, can three kilos of lettuce go in the back of the truck?")]},
 g4_tt_ssr:{rev:1,c:"tabtim",r:"SSR",zone:"isan",t:"Behind the Phi Ta Khon Mask",q:"If you can't find me, just listen for the laugh!",bg:"fair_fest",at:4,steps:[
  N("The Phi Ta Khon parade fills the street. Hundreds of ghost masks, cowbells clanking everywhere. Tabtim vanished into it in the first ten minutes."),
  N("You stand there looking. Everyone is masked, everyone is dancing, and nobody looks like Tabtim."),
  N("One ghost dances up, pokes your shoulder twice with a wooden sword, and dances away."),
  N("Then the ghost trips over its own feet and laughs so loudly the whole parade turns around."),
  N("She pushes the mask up onto her head. Red hair damp with sweat, a costume of bright patchwork fluttering around her."),
  G5("tabtim","happy","You knew?! And I didn't say a single word!"),
  G5("tabtim","flustered","With a mask on, nobody knows who you are. I thought I'd feel lonely… but you found me by my laugh."),
  N("She drops another mask over your head and drags you into the middle of the parade."),
  G5("tabtim","happy","My turn to find you! No laughing! …You're laughing already!"),
  Q(["Dance as ghostly as you can",N("Tabtim walks past twice, then stops in front of the only ghost in the parade who's off the beat."),G5("tabtim","happy","Found you! What kind of ghost can't dance!")],["Sneak round and stand behind her",G5("tabtim","flustered","…Where are you? I can't see you any more. …Hey."),N("You poke her shoulder twice with that same wooden sword."),G5("tabtim","happy","You scared me to death! …Hold my hand. No more disappearing.")])]},
 g4_tt_sr:{c:"tabtim",r:"SR",zone:"isan",t:"Noodles in a Wok Like a Truck Wheel",bg:"night_isan",at:0,steps:[
  N("Tabtim has borrowed a wok from the temple festival. It's as wide as a truck wheel, and the spatula is as long as an oar."),
  G5("tabtim","happy","Korat noodles have to be fried for extra people! A small batch just isn't tasty!"),
  G5("ploy","pout","Extra for who?"),
  G5("tabtim","happy","For whoever walks by!"),
  N("An hour later the people walking by have queued to the end of the street: motorbike taxis, a policeman, and tomorrow's opponent."),
  G5("ploy","flustered","…That's who you're fighting tomorrow."),
  G5("tabtim","happy","Well, she was hungry! We can kick each other tomorrow!")]},
 g4_tt_r:{c:"tabtim",r:"R",zone:"isan",t:"The Snore Keeps Time",bg:"night_isan",at:0,steps:[
  N("The fighters' lodge, the night before weigh-in. Snoring comes from the middle room, in perfect mor lam drum time."),
  G5("mali","happy","I slept so well~ Like someone was singing me to sleep."),
  G5("rin","happy","I recorded it. A hundred and twenty beats per minute, and not one missed."),
  N("In the morning Tabtim listens to the whole clip and nods along."),
  G5("tabtim","happy","Whoever's snoring, that's a great beat! …Hey, wait, that's not me!")]},
 g4_ploy_ssr:{rev:1,c:"ploy",r:"SSR",zone:"isan",t:"The Purple Field",q:"It's my colour, isn't it? …Say it. I want to hear it.",bg:"hill",at:4,steps:[
  N("A quarter past four. Ploy is already waiting by the truck. She says she's going for a run, in a silk skirt and sandals."),
  G5("ploy","pout","A light run… up a mountain… There happens to be a flower field nearby. Coincidence."),
  N("Chaiyaphum. Thin mist lies over a whole hillside of Siam tulips, violet-pink all the way to the cliff edge."),
  N("Ploy doesn't run. She says nothing for a long while, then crouches, purple silk pooling on the wet grass."),
  N("She touches one flower with a fingertip and smiles, a smile no opponent has ever seen."),
  G5("ploy","flustered","…Don't look. I'm only checking if it's strong."),
  N("You ask if she planned this. Ploy is silent for one full round."),
  G5("ploy","happy","I pinned it on the map before we left camp. Anyone who asked would've been told I was running. …But you asked. So I have to say it."),
  G5("ploy","flustered","It's my colour, isn't it? …Say it. I want to hear it."),
  Q(["“It is.”",G5("ploy","flustered","…Again."),N("You say it once more. Ploy turns to face the cliff and stays that way until the sun is up.")],["“No. Flowers aren't this fierce.”",G5("ploy","pout","…Run back to the bus. Now. Twice."),N("She sounds very stern. But there's a purple petal tucked behind her ear, and nobody saw when it got there.")])]},
 g4_ploy_sr:{c:"ploy",r:"SR",zone:"isan",t:"The Kite That Sings All Night",bg:"night_isan",at:2,steps:[
  N("The first cool wind in Buriram. At dusk the villagers fly their ek kites. A strip of palm leaf on top hums in the wind and sings all night long."),
  G5("ploy","happy","Let me try."),
  N("Ploy grips the string with both hands and gives one tug. The kite shoots above all the others, the line so tight the song changes key."),
  {n:"npc",who:"Kite man",t:"Ease off, girl! A kite's not an opponent!"},
  N("The string snaps. The kite drifts off into the dark, still singing."),
  G5("ploy","sad","…Too much power."),
  N("Next morning someone rides over to return it. It came down three villages away. The old man says that's a new record."),
  G5("ploy","happy","Three villages. …Write that down.")]},
 g4_ploy_r:{c:"ploy",r:"R",zone:"isan",t:"Bunny Pyjamas",bg:"night_isan",at:0,steps:[
  N("Ploy's bag left on a different coach. The only shop still open has one kind of pyjamas left: bunnies, with ears on the hood."),
  G5("ploy","pout","One night. Nobody will see."),
  N("Two in the morning the fire alarm goes off. Someone was grilling squid in their room. The whole hotel stands in the car park."),
  {n:"npc",who:"Hotel clerk",t:"Excuse me, are you Ploy…? Could I take a photo?"},
  G5("ploy","flustered","…Make sure you get the ears.")]},
 g4_al_ssr:{rev:1,c:"alicia",r:"SSR",zone:"central",t:"Thai Dress, No Photographer",q:"Not one person asked for my photo. Best day ever.",bg:"ayutthaya",at:5,steps:[
  N("A riverside temple in Ayutthaya at last light. The prangs glow orange, and the lawn is full of people in Thai dress taking photos."),
  G5("alicia","happy","The crew's gone home. All of them. I said I had a headache. …I lied."),
  N("She rented the dress herself from a shop by the gate. A blue sabai, three hundred baht. Her hair is the same as always, because there's no hairdresser."),
  G5("alicia","flustered","Usually someone fixes the sash every three minutes. It's crooked now, isn't it? …Leave it."),
  {n:"npc",who:"Tourist auntie",t:"Excuse me, dear, could you take a picture of me?"},
  N("Alicia freezes for half a second, then laughs out loud, orange light all over her golden hair."),
  G5("alicia","happy","Back straight, chin down a little. Perfect! …I know my angles. It's kind of my job."),
  G5("alicia","flustered","Not one person has asked for my photo. …It's the best day I've had this month."),
  G5("alicia","happy","You can take one. Just one. Don't send it to me. Keep it."),
  Q(["Take it while the sabai is crooked",G5("alicia","flustered","Now?! …All right. It's prettier crooked anyway.")],["Lower your phone and don't take it",N("Alicia waits three seconds for the shutter, then turns round."),G5("alicia","flustered","…You're just going to remember it? That's cheating.")])]},
 g4_al_sr:{c:"alicia",r:"SR",zone:"central",t:"Boat Song, No Microphone",bg:"amphawa",at:4,steps:[
  N("The canal by the temple. Eight grandmothers of the boat-song club invite Alicia aboard. One pair of wooden clappers, no mic, no lyrics."),
  G5("alicia","happy","I sing for a living. Easy."),
  N("An eighty-two-year-old improvises a verse. She teases the blonde hair, teases the gloves, and lands the rhyme perfectly. The whole canal cheers."),
  G5("alicia","flustered","…She destroyed me."),
  N("Alicia clacks the clappers, fires back a verse, and misses the beat twice. The grandmother slaps her knee laughing, then teaches her word by word until dark."),
  G5("alicia","happy","I lost to an eighty-two-year-old, and nobody can edit it for me. …I'm coming back next week for a rematch.")]},
 g4_al_r:{c:"alicia",r:"R",zone:"central",t:"Not Spicy",bg:"night_central",at:0,steps:[
  N("A roadside jungle-curry stall. The owner asks if she can handle spice. Alicia takes off her sunglasses."),
  G5("alicia","happy","Of course. I'm Thai."),
  G5("alicia","pout","(First bite) Not spicy."),
  G5("alicia","pout","(Second bite) …It's not spicy."),
  N("The third bite has no words, only a hand held out under the table for water. Her face is still magazine-cover perfect."),
  G5("alicia","flustered","…Don't tell anyone. Water. Now.")]},
 g4_rin_ssr:{rev:1,c:"rin",r:"SSR",zone:"central",t:"The Light at Eleven",q:"I forgot one variable. A cloud.",bg:"temple",at:5,steps:[
  N("A great cave in Phetchaburi. Light falls through a hole in the roof for only a short while each day. Rin has three pages of sun-angle calculations."),
  G5("rin","happy","Ten fifty-two. The light will hit the exact centre of the hall. Stand here. Don't move."),
  N("Ten fifty-two: no light. Five past eleven: still none. Rin turns her pages back and forth."),
  G5("rin","sad","…I forgot one variable. A cloud."),
  N("She folds the paper away, sits on a stone step, and takes off her glasses to wipe them. She isn't waiting for anything any more."),
  N("Then the cloud moves. The whole beam falls exactly where Rin is sitting, and the dust in the air turns to gold around her."),
  G5("rin","flustered","…I can't see it properly. My glasses are in my hand. …Is it beautiful?"),
  N("You say it's very beautiful. Rin turns, and realises you aren't looking at the light."),
  G5("rin","flustered","…I don't have a column for that answer."),
  Q(["Take the glasses from her hand and put them on her",N("Rin blinks twice. The world comes into focus, and with it your face, closer than she had calculated."),G5("rin","flustered","…Twelve centimetres too close. Don't step back.")],["“Then leave it blank.”",G5("rin","happy","Left blank, then. …I've already folded down the corner of this page.")])]},
 g4_rin_sr:{c:"rin",r:"SR",zone:"central",t:"Three Boats Bumped",bg:"amphawa",at:1,steps:[
  N("Late morning at the floating market. Rin steps into a boat, paddle in hand, buoyancy formula in her head, ninety-eight percent confident."),
  G5("rin","happy","Two strokes on the left, and the boat turns fifteen degrees right."),
  N("The boat turns fifteen degrees right, straight into the fried-banana boat. Bump."),
  {n:"npc",who:"Banana-fritter vendor",t:"No harm done! Buy a bag and we're even."},
  N("Ten minutes later she has also hit the coffee boat and the flower boat. Her own now carries fried bananas, iced black coffee, and a bunch of marigolds."),
  G5("rin","flustered","…New data. If I hit every boat, we'll have a balanced breakfast.")]},
 g4_rin_r:{c:"rin",r:"R",zone:"central",t:"Souvenir Row Fifteen",bg:"market",at:0,steps:[
  N("Rin buys souvenirs from a printed list. Fourteen rows, fourteen people, on budget to the baht."),
  G5("rin","happy","Dried bananas for Kati, soap for Mali, two jars of balm for Kru Daeng. That's everyone."),
  G5("mali","happy","And what about yours, Rin~?"),
  G5("rin","flustered","…I didn't put myself on the list."),
  N("That night the list has a fifteenth row, in your handwriting. Beside it lies a new green pen.")]},
 g4_cb_ssr:{rev:1,c:"chaba",r:"SSR",zone:"south",t:"Peranakan Dress and a Screwdriver",q:"…I'll wear it again. If something needs fixing.",bg:"night_south",at:5,steps:[
  N("Phuket Old Town. A Peranakan dress rental pulls Chaba inside before she can shake her head."),
  N("Ten minutes later she walks out in pale green lace, a flowered batik skirt, three gold brooches, and the face of someone about to get an injection."),
  G5("chaba","flustered","…Can't walk right."),
  N("Outside an old shophouse a wooden shutter hangs from one hinge, creaking in the wind. Chaba stops and looks."),
  N("Before you can say anything, a screwdriver has come out of the tiny beaded purse."),
  N("She stands on a bench and tightens the hinge under a red lantern, as focused as if she were in the boatyard. Not one mark on the lace."),
  N("The owner opens the window and comes face to face with her. Both jump. Then the shutter closes without a sound for the first time in twenty years."),
  G5("chaba","happy","…Fixed."),
  G5("chaba","flustered","This dress… if you want me to wear it again, you can break something."),
  Q(["Look round for something breakable",N("The parasol outside the shop snaps with a crack. Nobody knows who did it."),G5("chaba","flustered","…Tomorrow. I'll wear it.")],["“You can just wear it. Nothing has to break.”",G5("chaba","flustered","…Nothing to fix. Then what do my hands do?"),N("You hold out your hand. She looks at it for a long while, then puts the screwdriver away in her bag.")])]},
 g4_cb_sr:{c:"chaba",r:"SR",zone:"south",t:"The Songbird Ring",bg:"market_morning",at:4,steps:[
  N("Six in the morning at the songbird contest. Over a hundred cages hang in rows, over a hundred people sit in silence. There are judges, rounds and a bell."),
  G5("chaba","happy","…Like boxing. But better."),
  N("You ask what makes it better."),
  G5("chaba","happy","Nobody asks Chaba anything."),
  N("The old man beside her holds out a glass of tea. Chaba takes it and nods. He nods back. They sit like that until the end of round four."),
  {n:"npc",who:"Bird owner",t:"This young lady's great company. Lovely conversation."},
  G5("chaba","flustered","…New friend.")]},
 g4_cb_r:{c:"chaba",r:"R",zone:"south",t:"One Hairpin",bg:"gas_station",at:0,steps:[
  N("Ten at night. The camp truck dies at an empty petrol station. Everyone looks at each other. Chaba, who hitched a ride, already has the bonnet open."),
  G5("chaba","pout","…Hairpin."),
  N("Mali hands over a hairpin. Fah hands over a torch. Kru Daeng hands over advice nobody asked for."),
  N("Three minutes later the engine starts. Chaba shuts the bonnet and gives the hairpin back."),
  G5("mali","happy","You're amazing, Chaba~ …The hairpin's pitch black."),
  G5("chaba","flustered","…I'll buy you a new one. With flowers. Right?")]},
 g4_mali_ssr:{rev:1,c:"mali",r:"SSR",zone:"south",t:"The Raft That Drifted Off",q:"If someone rescues us too soon, Mali will be a little sad~",bg:"reservoir",at:5,steps:[
  N("Before dawn on Cheow Lan Lake. The mist is so thick only the limestone peaks show. Mali, in a white blouse and blue batik, knocks on your raft-house door to go and see the sunrise."),
  G5("mali","happy","Let's sit on this little raft~ It's quiet, and nobody can see us."),
  N("Fifteen minutes of happy chatting later, the big raft beside you keeps getting smaller."),
  G5("mali","flustered","Manager… I did tie the rope… I tied it to the chair on our raft. Not to the dock."),
  N("No paddle. No signal. Just one packet of custard sticky rice Mali had been hiding for herself."),
  N("Then the mist opens. First light pours between the rocks across the whole lake. Mali, feet in the water, turns and smiles until her eyes close."),
  G5("mali","happy","If someone rescues us too soon, I'll be a little sad~"),
  N("Twenty minutes later Kru Daeng rows out to fetch you, looking furious. He asks for some sticky rice before he starts scolding."),
  G5("mali","flustered","…About the rope. It was one mistake. Really, just the one~"),
  Q(["“Really just once?”",G5("mali","flustered","…Twice. The first time it wouldn't come loose, so Mali had to tie it again.")],["Give her the last bite of sticky rice",N("Kru Daeng turned round just then. That bite of sticky rice did not survive."),G5("mali","surprised","Kru~! That was Mali's bite!")])]},
 g4_mali_sr:{c:"mali",r:"SR",zone:"south",t:"The Flying Roti",bg:"night_south",at:1,steps:[
  N("A roti stall outside the hotel in Hat Yai. The vendor slaps the dough so thin the light shines through. Mali watches wide-eyed for ten minutes, until he hands her a ball of dough."),
  G5("mali","happy","You spin it and let go, right~? Easy."),
  N("The first is thin. The second is thinner. The third slips, sails over the stall, and lands on Kru Daeng's head as he orders an egg."),
  {n:"coach",t:"…Who turned off the lights?"},
  N("The whole queue bursts out laughing. The vendor says in thirty years he has never seen anyone throw one that far."),
  G5("mali","flustered","Sorry, Kru! …Can we still eat that one? It'd be a waste~")]},
 g4_mali_r:{c:"mali",r:"R",zone:"south",t:"The Shell Was Taken",bg:"samila",at:0,steps:[
  N("Mali has gathered a handful of shells on the beach. She picks out the prettiest and offers it to you."),
  G5("mali","happy","This one's for you~ Prettiest pattern on the whole beach."),
  N("The shell sticks out six legs and walks off across your palm."),
  G5("mali","flustered","Ah! Someone lives there! Sorry, I didn't knock!"),
  N("She runs to put it back in exactly the same spot, then sits on guard until it has walked safely into the sea.")]},
 g4_fah_ssr:{rev:1,c:"fah",r:"SSR",t:"Tigers on the Roof",q:"You draw this one. …Anything you like, but it has to sit next to Fah's tiger!",bg:"river_night",at:5,steps:[
  N("One in the morning, everyone asleep. Something is rattling on the roof of the camp truck. You climb up and find Fah lying there with a paint box and a torch."),
  G5("fah","flustered","You! …Keep it down! If you're up here, lie down!"),
  N("On the metal roof is a row of tiny painted tigers. One with an umbrella, one eating som tam, one in a boat. One for each province. The other squares are still empty."),
  G5("fah","flustered","Fah paints one everywhere we fight. …Nobody's seen them. Who looks at the roof of a truck?"),
  G5("fah","happy","Now there's one person who has! Don't tell anyone! Especially Kru. He'll charge me for the paint!"),
  N("The sky is full of stars. Fah lies beside you laughing, a streak of yellow paint in her silver hair."),
  N("She holds out the brush and points at the next empty square."),
  G5("fah","flustered","You draw this one. …Anything you like, but it has to sit next to Fah's tiger!"),
  Q(["Paint another tiger",G5("fah","happy","Is that a dog or a tiger! …Whatever. It's smiling. It passes.")],["Paint yourself holding a lunch box",G5("fah","flustered","Then why are there two boxes… oh."),N("Fah dabs yellow into the second box and says it's an omelette.")])]},
 g4_fah_sr:{c:"fah",r:"SR",t:"Tiger-Stripe Navigator",bg:"mountain",at:2,steps:[
  N("No signal. Fah grabs a paper map, takes the front seat, and declares herself navigator."),
  G5("fah","happy","Left! Then left! Then… hey, the map's upside down!"),
  N("Two hours later the road ends at a cliff. There's no stadium, just a sea of mist and the sun coming up."),
  N("Nobody says anything for a long time. Kru Daeng switches off the engine and gets out to look too."),
  {n:"coach",t:"…Take a picture. I'll do all my yelling when we get to the stadium."},
  G5("fah","happy","Fah brought us here on purpose! …Half on purpose! The other half was really lost!")]},
 g4_fah_r:{c:"fah",r:"R",t:"Seven Layers of Souvenir",bg:"market",at:0,steps:[
  N("Fah buys a souvenir T-shirt in every province. They're all the same design. Only the province name changes."),
  G5("fah","happy","They're totally different! This one has red letters! This one's redder!"),
  N("On the last day her bag won't close, so Fah wears seven shirts at once and walks like a mascot."),
  G5("ploy","happy","…What does the innermost one say?"),
  G5("fah","flustered","…Fah forgot! And it won't come off! You! Pull this sleeve!")]},
 g4_coach_r:{c:"coach",r:"R",t:"Kru Daeng Is Not Carsick",face:"coach_face",bg:"gas_station",at:0,steps:[
  N("Bend number one hundred and twenty-seven. Kru Daeng sits upright, eyes closed, palms together. He hasn't spoken for half an hour."),
  G5("mali","happy","Are you meditating, Kru~? So peaceful."),
  {n:"coach",t:"…Yeah. …Don't. …Shake me."},
  G5("rin","happy","Pulse one hundred and twelve, face light green. This is not meditation."),
  N("The truck stops. Kru Daeng walks behind a bush with great dignity and comes back a new man."),
  {n:"coach",t:"I was paying respects to the local spirit. …Anyone smiling runs ten laps tomorrow!"}]},
 g4_p_chiangrai:{c:"prov",r:"N",zone:"north",t:"Twelve White Cloths",pv:"chiangrai",who:RG_OPP.chiangrai,face:"rgc_chiangrai",ci:"rgc_chiangrai",bg:"rgring_chiangrai",at:0,steps:[
  N("A parcel from Chiang Rai. Inside are twelve white cloths, neatly folded, and a note: 'One a month.'"),
  {n:"npc",who:RG_OPP.chiangrai,t:"Your ring is so dusty, jao. I haven't slept for three nights."},
  {n:"coach",t:"…I thought our ring was clean."}]},
 g4_p_nan:{c:"prov",r:"N",zone:"north",t:"The Call Nobody Heard",pv:"nan",who:RG_OPP.nan,face:"rgc_nan",ci:"rgc_nan",bg:"rgring_nan",at:0,steps:[
  N("Namphueng phones the camp. She talks for four minutes. Nobody can hear a word."),
  {n:"npc",who:RG_OPP.nan,t:"(whispering) …jao. …right, jao?"},
  N("Forty oarsmen shout into the phone: \"She says happy birthday!\" It isn't anybody's birthday.")]},
 g4_p_uttaradit:{c:"prov",r:"N",zone:"north",t:"Right Twice a Day",pv:"uttaradit",who:RG_OPP.uttaradit,face:"rgc_uttaradit",ci:"rgc_uttaradit",bg:"rgring_uttaradit",at:0,steps:[
  N("Thongdee sends the camp a wall clock. One hand is broken off. It has stopped at three o'clock."),
  {n:"npc",who:RG_OPP.uttaradit,t:"It's right twice a day, jao. Some things aren't broken and are never right at all."},
  G5("rin","happy","…I can't find a flaw in that logic. Hang it up.")]},
 g4_p_lampang:{c:"prov",r:"N",zone:"north",t:"Horse Parking",pv:"lampang",who:RG_OPP.lampang,face:"rgc_lampang",ci:"rgc_lampang",bg:"rgring_lampang",at:0,steps:[
  N("Ma Lek said she'd visit on Saturday. She arrives on Monday."),
  {n:"npc",who:RG_OPP.lampang,t:"The horse found a banana orchard on the way, jao."},
  {n:"coach",t:"Park over there… Hey! I just planted that!"}]},
 g4_p_udon:{c:"prov",r:"N",zone:"isan",t:"Four Cheerful Minutes",pv:"udon",who:RG_OPP.udon,face:"rgc_udon",ci:"rgc_udon",bg:"rgring_udon",at:0,steps:[
  N("The camp phone rings at five in the morning. The caller is wide awake and very cheerful."),
  {n:"npc",who:RG_OPP.udon,t:"You up yet?! I've already run ten K! Want to fight right now?!"},
  N("Before Kati can answer there's a thud, then snoring. It is four minutes past five.")]},
 g4_p_khonkaen:{c:"prov",r:"N",zone:"isan",t:"The Missing Tracksuit",pv:"khonkaen",who:RG_OPP.khonkaen,face:"rgc_khonkaen",ci:"rgc_khonkaen",bg:"rgring_khonkaen",at:0,steps:[
  N("A box from Khon Kaen for Kru Daeng. Inside are his old track pants, missing for a month. The waist now fits perfectly."),
  {n:"npc",who:RG_OPP.khonkaen,t:"These were three inches loose. I couldn't bear to look, so I took them home and fixed them."},
  {n:"coach",t:"I wear them loose so I can eat, damn it!"}]},
 g4_p_buriram:{c:"prov",r:"N",zone:"isan",t:"Travel-Size Thunder",pv:"buriram",who:RG_OPP.buriram,face:"rgc_buriram",ci:"rgc_buriram",bg:"rgring_buriram",at:0,steps:[
  N("Saifah drops by without warning. Everyone knows anyway, because thunder is coming up the lane."),
  {n:"npc",who:RG_OPP.buriram,t:"Uncle tied the tin sheet to the back of the bike! Now I've got sound wherever I go!"},
  N("The policeman who followed them flips through his ticket book for a long time, then gives up. It isn't in there.")]},
 g4_p_ubon:{c:"prov",r:"N",zone:"isan",t:"Typing",pv:"ubon",who:RG_OPP.ubon,face:"rgc_ubon",ci:"rgc_ubon",bg:"rgring_ubon",at:0,steps:[
  N("Thianthong is messaging the camp. The screen has said 'typing…' since Monday."),
  N("On Thursday evening the message arrives."),
  {n:"npc",who:RG_OPP.ubon,t:"Have…"},
  G5("fah","angry","Have what?! Fah's been waiting four days!!")]},
 g4_p_lopburi:{c:"prov",r:"N",zone:"central",t:"A Letter From the Monkey",pv:"lopburi",who:RG_OPP.lopburi,face:"rgc_lopburi",ci:"rgc_lopburi",bg:"rgring_lopburi",at:0,steps:[
  N("An envelope from Lopburi. No letter inside, just a banana peel and the camp's bathroom key, missing for two weeks."),
  {n:"npc",who:RG_OPP.lopburi,t:"It's not my monkey. …But it says sorry."},
  G5("ploy","pout","…When was it ever at our camp?")]},
 g4_p_suphan:{c:"prov",r:"N",zone:"central",t:"Page Seventy-One",pv:"suphan",who:RG_OPP.suphan,face:"rgc_suphan",ci:"rgc_suphan",bg:"rgring_suphan",at:0,steps:[
  N("A thick manual arrives from Suphan Buri. The bookmark is at page seventy-one, where the whole of Sirichai camp has been drawn."),
  {n:"npc",who:RG_OPP.suphan,t:"It's a new technique, dear: 'Sirichai Runs for the Truck'. I saw it with my own eyes."},
  G5("kati","flustered","…I really was holding just one shoe.")]},
 g4_p_phetchaburi:{c:"prov",r:"N",zone:"central",t:"Sweet, Not",pv:"phetchaburi",who:RG_OPP.phetchaburi,face:"rgc_phetchaburi",ci:"rgc_phetchaburi",bg:"rgring_phetchaburi",at:0,steps:[
  N("Mokaeng sends ten trays of custard, each with its own label: 'less sweet', 'even less sweet', all the way to 'sweet, not'."),
  {n:"npc",who:RG_OPP.phetchaburi,t:"The last tray has no sugar at all, dear. …Well, a little. …Half a kilo."},
  {n:"coach",t:"I'm fat, not! …Another tray, please."}]},
 g4_p_chanthaburi:{c:"prov",r:"N",zone:"central",t:"Knock Before Use",pv:"chanthaburi",who:RG_OPP.chanthaburi,face:"rgc_chanthaburi",ci:"rgc_chanthaburi",bg:"rgring_chanthaburi",at:0,steps:[
  N("Mangkhut visits the camp. She knocks on the door three times and tilts her head to listen before opening it."),
  {n:"npc",who:RG_OPP.chanthaburi,t:"It sounds hollow. Termites. I'd give it two months."},
  N("Two months later the door falls off just as Kru Daeng leans on it. Since then everyone knocks on everything in the camp before using it.")]},
 g4_p_chumphon:{c:"prov",r:"N",zone:"south",t:"The Lighter Fridge",pv:"chumphon",who:RG_OPP.chumphon,face:"rgc_chumphon",ci:"rgc_chumphon",bg:"rgring_chumphon",at:0,steps:[
  N("Nangnuan stays one night. In the morning the camp fridge holds only ice and one big bag of dried squid."),
  {n:"npc",who:RG_OPP.chumphon,t:"I didn't steal it! It's a trade. So tasty!"},
  G5("rin","happy","I ran the numbers… The squid is worth more. We made a profit.")]},
 g4_p_surat:{c:"prov",r:"N",zone:"south",t:"The Second Towel",pv:"surat",who:RG_OPP.surat,face:"rgc_surat",ci:"rgc_surat",bg:"rgring_surat",at:0,steps:[
  N("Nangrom sends the camp one towel and no letter. Mali tries wrapping herself in it and doesn't come out all afternoon."),
  G5("mali","flustered","…It's warm. …I understand now."),
  {n:"npc",who:RG_OPP.surat,t:"(on the phone) …Right?"}]},
 g4_p_nakhonsi:{c:"prov",r:"N",zone:"south",t:"The Puppet Picks Up",pv:"nakhonsi",who:RG_OPP.nakhonsi,face:"rgc_nakhonsi",ci:"rgc_nakhonsi",bg:"rgring_nakhonsi",at:0,steps:[
  N("You phone Talung in Nakhon. It isn't Talung who answers."),
  {n:"npc",who:RG_OPP.nakhonsi,t:"\"Which camp? Oh, the one with the fat manager!\" …Sorry. It grabbed the phone. I'm really sorry."},
  N("You hang up, then run three laps around the camp and tell nobody why.")]},
 g4_p_songkhla:{c:"prov",r:"N",zone:"south",t:"The Queue That Follows Her",pv:"songkhla",who:RG_OPP.songkhla,face:"rgc_songkhla",ci:"rgc_songkhla",bg:"rgring_songkhla",at:0,steps:[
  N("Samila visits the camp. She has combed her hair in the practice ring for ten minutes when thirty-two people are queuing at the gate."),
  {n:"npc",who:RG_OPP.songkhla,t:"I didn't call them. The queue just comes, wherever I go."},
  {n:"coach",t:"Twenty baht each! …Did I say that out loud?"}]}};
for(const k in D){const C=D[k],m=/^g4_([a-z]+)_(ssr|sr)$/.exec(k);CARDS[k]=Object.assign({rg:1,g4:1,need:()=>false,hint:HINT[C.zone]||"the Four Regions machine"},C);
  if(m&&G4_READY.includes(k)){const f=m[2]+"_g4_"+m[1];CARD_ART[k]=m[2]==="ssr"?{f,f2:f+"_2",at:C.at}:{f,at:C.at};}}}
/* ---------- the machine ---------- */
/* regions won stay won: the list is kept on the save, so a new edition (cups start over) never empties the machine */
function g4Zones(G){if(!G)return [];const S=G.g4=G.g4||{z:[],pity:0,n:0};for(const r of (G.region&&G.region.cups)||[])if(!S.z.includes(r))S.z.push(r);return S.z;}
const g4On=G=>g4Zones(G).length>0;
const g4Pool=G=>{const Z=g4Zones(G);return Object.keys(CARDS).filter(k=>{const C=CARDS[k];return C.g4&&(!C.zone||Z.includes(C.zone));});};
function g4Track(G,id,isNew){try{if(typeof track==="function")track("gacha_pull",{box:"four",rarity:CARDS[id].r,card:id,is_new:isNew,spent:GACHA_COST,dust_left:G.dust||0,cards_owned:Object.keys(G.cards||{}).length});}catch(e){}}
function g4Pull(G){if(!g4On(G)||(G.dust||0)<GACHA_COST)return null;const S=G.g4;G.dust-=GACHA_COST;S.pity=(S.pity||0)+1;S.n=(S.n||0)+1;G.cards=G.cards||{};
  const pool=g4Pool(G),by=r=>pool.filter(k=>CARDS[k].r===r),x=srand(G,(S.pity*149+S.n*11)|0),pity=S.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("four",x);if(r==="SSR")S.pity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}const id=L[Math.floor(srand(G,S.n*103+9)*L.length)];
  const o=G.cards[id];if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};g4Track(G,id,true);return {id,isNew:true};}
  g4Track(G,id,false);o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;return {id,spare:o.spare,canUp:(o.lv||1)<3};}
/* v1.91.628 (Man, 1 Jan: "it should pop up when the box opens"): once per save, on the quiet camp page after the first regional title — three cards, one line, one button.
   A camp that has already drawn from it knows; the demo and the trial never see it */
function g4NewHTML(){const Z=g4Zones(G)[0],W={SSR:0,SR:1},L=Object.keys(CARDS).filter(k=>CARDS[k].g4&&CARDS[k].zone===Z&&W[CARDS[k].r]!=null&&CARD_ART[k]).sort((a,b)=>W[CARDS[a].r]-W[CARDS[b].r]).slice(0,3),n=g4Pool(G).length;
  return `<div class="g4new"><div class="g4new-c">${L.map((k,i)=>`<i style="--i:${i-1};background-image:url(${ASSET}${CARD_ART[k].f}.webp)"></i>`).join("")}</div><h2>The Four Regions machine is open!</h2><p>${n} new cards are waiting inside</p><div class="g4new-b"><button class="btn primary" data-act="g4newgo">Go to the machine ▸</button><button class="btn" data-act="closeModal">Later</button></div></div>`;}
function g4Tick(){if(typeof popQuiet!=="function"||!popQuiet()||!g4On(G)||G.g4.told)return;G.g4.told=1;try{save();}catch(e){}if(G.g4.n)return;UI.modal={type:"g4new"};render();try{AU.sfx&&AU.sfx("level");}catch(e){}try{if(typeof track==="function")track("box_open_popup",{box:"four",dust:G.dust||0});}catch(e){}}
if(typeof XMODAL!=="undefined")XMODAL.g4new=()=>({body:g4NewHTML(),foot:false});
if(typeof ACT!=="undefined")ACT.g4newgo=()=>{UI.modal=null;ACT.gopen({v:"four"});};
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{g4Tick();}catch(e){}},1500);
/* found it by herself in the album: no popup after that */
if(typeof ACT!=="undefined"&&ACT.gopen&&!ACT._g4n){ACT._g4n=1;const o=ACT.gopen;ACT.gopen=function(d){if(d&&d.v==="four"&&typeof G!=="undefined"&&G&&g4On(G))G.g4.told=1;return o.apply(this,arguments);};}
/* a cup just won: one quiet line, no letter */
if(typeof REGION!=="undefined"&&REGION.seriesResult){const o=REGION.seriesResult;REGION.seriesResult=function(G,r,p){const n=g4Zones(G).length,v=o.apply(this,arguments);
  try{const m=g4Zones(G).length;if(m>n){G.log=G.log||[];G.log.push(n?"10 new cards joined the Four Regions machine":"The Four Regions machine is open. Find it in the card album");}}catch(e){}return v;};}
