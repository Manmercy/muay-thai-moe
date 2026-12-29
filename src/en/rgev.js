/* v1.91.582 (Man, 29 Dec: "do the things that happen while driving repeat? make more of them, funny and varied: caught speeding at a checkpoint and fined, a pig or a dog runs out in front of the car,
   you pay the vet, but you can take it home"): something happens on the road. One a trip, never the same twice until the list has run out. It plays inside the driving scene itself (the car stops, whoever it is
   walks in), two buttons, one answer, on we go. Small money only.
   s = who stands on the road (RT_EVA) · r = regions · bus = only on the public bus (else only in our own car) · need = who must be on board · tm = time of day · w = who speaks (nar when left out)
   o = the buttons: [label, {c money, m cheer, f tiredness, p chance of this ending, L lines}, …]; when there are several endings the first whose dice come up is played. L = [[who, text], …] or a list of such
   lists under A: the first one whose people are all on board (picked at random among those) is said. {g} = whoever sits in front */
const RT_EVS=[
{i:"police",s:"police",v:3,w:"Highway police",t:"You were doing 118. The sign says 90",o:[
 ["Pay the fine ฿500",{c:-500,A:[[["rin","I said so at 112. I noted the time too"]],[["fah","Only 118?! Fah thought it was 40"]],[["coach","The camp's first ticket… frame it"]],[["nar","The trip's first ticket. Two minutes of silence, then everyone bursts out laughing"]]]}],
 ["Say you're rushing to a fight",{p:.5,c:0,m:2,L:[["w","Which one's the fighter? …Just a warning, then. Drive slowly. You'll still make the bout"]]},{c:-800,L:[["w","I'm in a hurry too. To write this. No rear seat belts either, so 800"]]}]]},
{i:"dog",s:"dog",v:3,t:"A black dog runs out! We stop in time, but it sprains a leg in fright",o:[
 ["Take it to the vet ฿600",{c:-600,L:[["nar","The vet wraps its leg. It follows us to the car and takes the front seat"]],pet:"stray"}],
 ["Leave it with the food-stall auntie ฿200",{c:-200,L:[["nar","Auntie takes it in. Visit on the way home… it already has a stick of grilled chicken"]]}]]},
{i:"pig",s:"pig",v:3,t:"A piglet tumbles off the truck ahead, gets up and runs right in front of us!",o:[
 ["Take it to the vet ฿800",{c:-800,L:[["nar","Only a scrape, says the vet. The owner catches up, but the piglet won't leave our laps. \"Keep it,\" he says"]],pet:"piglet"}],
 ["Honk for the driver ahead",{m:1,L:[["nar","He lifts the pig back in and hands us a big bag of pork crackling… nobody dares eat it in front of the pig"]]}]]},
{i:"blow",s:"police",w:"Checkpoint police",t:"Blow here, please… why does this car smell so strong?",o:[
 ["Blow",{m:2,L:[["w","Zero… but I'm crying. What is that smell?"],["nar","A whole bottle of liniment spilled at the last stop. Nobody noticed. We're all used to it"]]}],
 ["Open the bag for him",{m:2,L:[["w","Fourteen pairs of unwashed gloves… you're free to go. Please, quickly"]]}]]},
{i:"cows",s:"cows",r:["isan","central","north"],t:"A herd of cows crosses. The last one stops in the lane and sits down",o:[
 ["Sit and wait",{m:2,A:[[["ploy","No hurry. It was on this road before us"]],[["mali","It's chewing~ Just like Fah at dinner"]],[["nar","Ten minutes later it gets up. Everyone claps"]]]}],
 ["Honk the horn",{f:1,A:[[["rin","It lay down. One honk added fourteen minutes"]],[["nar","The cow turns to look, then lies down. Now the whole herd does"]]]}]]},
{i:"flat",s:"flat",t:"Bang! A flat at the back. The jack… is at camp",o:[
 ["Lift the car together",{f:2,m:3,A:[[["fah","Who needs a jack? Fah'll lift it! …You can help a bit"]],[["ploy","Lift on three… three"]],[["nar","They actually lift it. A car that had passed reverses to film it"]]]}],
 ["Call a mechanic ฿400",{c:-400,L:[["nar","The mechanic arrives in two minutes. His shop is across the road"]]}]]},
{i:"parade",s:"parade",t:"The phone map takes a short cut, right into the middle of an ordination parade",o:[
 ["Get out and dance",{m:4,f:1,A:[[["mali","Mali danced the parade all the way to the temple~ They gave us lunch too"]],[["nar","The hosts think we're from the mother's side. Boxed lunches for all"]]]}],
 ["Follow the parade slowly",{m:2,L:[["nar","Two kilometres behind the parade. Everyone waves: they think we're the sound truck"]]}]]},
{i:"durian",s:"granny",r:["south","central"],w:"Roadside grandma",t:"Give me a lift to the market, dear? I've only got a little durian. Seven",o:[
 ["Hop in, Grandma",{m:2,A:[[["rin","The highest odour reading I have ever taken"]],[["kati","I'm breathing through my mouth… now I can taste it"]],[["nar","Grandma got off. The smell is still riding with us"]]]}],
 ["Durian goes on the roof",{m:1,L:[["nar","Grandma's happy, the durian's happy. The driver behind, less so"]]}]]},
{i:"monkey",s:"monkey",r:["central"],t:"A monkey jumps on the bonnet and pulls off a wiper like a sword",o:[
 ["Trade a banana ฿40",{c:-40,m:2,A:[[["rin","It returned the wiper… now where are my glasses?"]],[["nar","It gives back the wiper and takes Kru Daeng's hat instead"]]]}],
 ["Buy a new wiper ฿250",{c:-250,m:1,L:[["nar","The monkey waves the wiper at us until we're out of sight"]]}]]},
{i:"elephant",s:"elephant",r:["north"],t:"An elephant walks up, stops beside the car and puts its trunk through the window",o:[
 ["Buy it sugar cane ฿60",{c:-60,m:3,A:[[["mali","It held Mali's hand too~ Its trunk is so soft!"]],[["kati","I shook hands with an elephant! …My hand's soaked"]],[["nar","Done with the sugar cane, it gives everyone a free blow-dry"]]]}],
 ["Close the window",{L:[["nar","The elephant watches through the glass. Nobody in the car dares eat another snack"]]}]]},
{i:"merit",s:"merit",w:"Merit fund volunteer",t:"Stop and make merit! Your punches will hit harder, I guarantee it",o:[
 ["Join in ฿100",{c:-100,m:3,A:[[["coach","Don't know if my punches got heavier. My heart got lighter"]],[["nar","We get a holy thread for the steering wheel. No bend can scare us now"]]]}],
 ["Bow and pass",{m:1,L:[["nar","He bows back and blesses us over a speaker you can hear three kilometres away"]]}]]},
{i:"karaoke",s:"party",t:"The bus beside us blasts karaoke our way, disco lights spinning on the glass",o:[
 ["Fight back with music!",{m:3,A:[[["fah","Sing them into the ground! …Wait, Fah doesn't know this one"]],[["mali","The uncle over there is clapping for Mali~"]],[["nar","Three songs head to head. No one lost, because no one was in key"]]]}],
 ["Shut the windows and sway along",{m:2,L:[["nar","Nobody admits to dancing, but the whole car is swaying"]]}]]},
{i:"left",s:"moto",need:["coach"],t:"Twelve kilometres past the station, it's strangely quiet… Kru Daeng's not here!",o:[
 ["Go back for him ฿120",{c:-120,m:2,L:[["coach","I was in the toilet three minutes! …My iced coffee's all melted"]]}],
 ["Call him",{m:3,L:[["coach","No need. I passed you on a motorbike. I'm at the next station"]]}]]},
{i:"camera",s:"camera",t:"Flash! The speed camera got the whole car… and everyone is smiling",o:[
 ["Pay online ฿500",{c:-500,m:2,A:[[["kati","Could we have the file? I want to frame it"]],[["nar","The best group photo the camp has. It cost five hundred baht"]]]}],
 ["Go to the station, ask to see it ฿500",{c:-500,m:4,f:1,L:[["nar","The officer prints two sheets: one fine, one group photo"]]}]]},
{i:"fan",s:"fan",w:"Pump attendant",t:"You're the camp from that fight clip! I've watched it nine hundred times!",o:[
 ["Take a group photo",{m:3,A:[[["ploy","…My eyes were shut. Again"]],[["nar","Twelve photos. Kru Daeng's eyes are shut in all of them"]]]}],
 ["Sign his cap",{c:80,m:2,L:[["w","I'm never taking this cap off! Take a discount, 80 baht!"]]}]]},
{i:"khaolam",s:"seller",w:"Bamboo-rice uncle",t:"Three for a hundred! The fourth one's free: it's a story",o:[
 ["Buy some ฿100",{c:-100,m:3,L:[["nar","His story outlasts the red light. The whole line behind us is honking"]]}],
 ["Just the story, please",{m:1,L:[["w","…and then the tiger turned! For the ending, three for a hundred"]]}]]},
{i:"shrine",s:"shrine",tm:"night",t:"The short cut passes an old shrine. A wooden sign: \"Honk three times before passing\"",o:[
 ["Honk three times",{m:1,A:[[["fah","A horn answered! …Who's holding Fah's hand?!"]],[["nar","Beep, beep, beep… then one beep answers. There's no other car"]]]}],
 ["Drive past quickly",{f:1,L:[["nar","The engine dies right in front of the shrine. Everyone gets out and bows, no one had to say it"]]}]]},
{i:"chicken",s:"rooster",t:"A chicken crosses the road, very slowly, like it has an appointment",o:[
 ["Wait for it to cross",{m:2,A:[[["fah","Why does the chicken have to cross the road?"],["rin","The grilled chicken shop is on this side"]],[["kati","What a cool walk! Like it's entering the ring"]],[["nar","On the far side, it turns and crows once, as if to say \"you may go\""]]]}],
 ["Carry it across",{m:1,L:[["nar","We set it down on the other side. It walks straight back"]]}]]},
{i:"lost",s:"view",need:["kati"],t:"Kati held the map upside down. We're at a cliff that isn't on any map",o:[
 ["Stop for the view",{m:4,L:[["kati","If this is lost, can I get lost again?"]]}],
 ["Turn back ฿90",{c:-90,L:[["nar","We turned around, but everyone has a stiff neck from looking back"]]}]]},
{i:"band",s:"party",r:["isan"],w:"Parade truck singer",t:"Coming through! …Oh, fighters! Come dance first!",o:[
 ["Get out and dance",{m:4,f:2,A:[[["fah","Fah out-danced the whole village! …Legs are shaking"]],[["nar","Three songs, a red soda each, and a whole village of new friends"]]]}],
 ["Ask to pass",{m:1,L:[["w","The car behind wants to pass! Give them a hand, everyone!"],["nar","The whole village claps us past the bend"]]}]]},
{i:"honest",s:"stall",t:"An orange stand with no seller. Just a money can and a note: \"We trust you\"",o:[
 ["Pay the price ฿60",{c:-60,m:2,A:[[["ploy","Lovely handwriting… must be a lovely person"]],[["nar","Sweeter than any orange in town"]]]}],
 ["Pay a little extra ฿100",{c:-100,m:3,L:[["nar","Under the can, another note: \"Thank you. We knew you were kind\""]]}]]},
{i:"sea",s:"police",r:["south"],t:"The \"No stopping for the view\" sign stands exactly where the view is best",o:[
 ["Stop for a moment",{p:.6,m:4,L:[["sp:Highway police","I stopped to look too… five more minutes, then we both go"]]},{c:-400,m:2,L:[["sp:Highway police","The view's free. Parking's four hundred"]]}],
 ["Drive as slowly as you can",{m:3,L:[["nar","Twelve kilometres an hour. A grandpa on a bicycle passes us twice"]]}]]},
{i:"train",s:"train",t:"The track runs beside the road. Kids on the train wave us to a race",o:[
 ["Race!",{m:3,A:[[["fah","Faster! …Red light! Cheating! Trains don't have red lights!"]],[["nar","A crushing defeat. Trains don't get red lights"]]]}],
 ["Wave back",{m:2,L:[["nar","We wave until the train is gone. Arms more tired than after training"]]}]]},
{i:"bmovie",bus:1,s:"none",t:"The film on the bus is about to name the killer. The driver turns it off: rest stop",o:[
 ["Ask for five more minutes",{m:3,L:[["nar","The driver gives in. It was the hero! The whole bus gasps together"]]}],
 ["Ask the next seat",{m:2,A:[[["rin","The gardener. I knew in the fourth minute"]],[["nar","The auntie beside us tells us, plus three more films we haven't seen"]]]}]]},
{i:"bsleep",bus:1,s:"none",t:"The man in the next seat sleeps on our fighter's shoulder. No one dares move",o:[
 ["Let him sleep",{m:2,L:[["nar","He wakes up and praises the shoulder. Firmer than his pillow at home"]]}],
 ["Slip him a pillow",{m:2,L:[["nar","He mumbles \"Thanks, Mum\" and hugs the pillow all the way"]]}]]},
{i:"bnoodle",bus:1,s:"none",t:"Ten-minute stop. The noodles only just arrived, still steaming",o:[
 ["Eat fast!",{m:3,L:[["nar","Nine minutes fifty. Every bowl empty. The driver did the countdown"]]}],
 ["Bag it and get on",{m:2,L:[["nar","The smell makes the whole bus hungry. The driver gives everyone ten more minutes"]]}]]},
{i:"bsnore",bus:1,s:"none",need:["coach"],t:"Kru Daeng snores so loud the whole bus turns to look",o:[
 ["Wake him up",{m:2,L:[["coach","Who's snoring?! …I was asleep. How would I know?"]]}],
 ["Pretend you don't know him",{m:3,L:[["nar","But his shirt says SIRICHAI in big letters, just like ours"]]}]]}];
/* ---------- who stands on the road: small people and things in the same blocks as the driving scene (units of RS) ---------- */
function rtMan(F,x,y,o,t){const ol="#120c1c",b=o.wave?Math.sin(t/130)>0?-2:0:0,sk=o.sk||"#ffd9b5";F.shadow(x+6,y,8,1.6);
  F.box(x+2,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+7,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+1,y-18,10.5,11,o.sh||"#c8b48a",ol,o.sh2);if(o.belt)F(x+1,y-9,10.5,1.5,o.belt);
  if(o.vest){F(x+1,y-18,3,11,o.vest);F(x+8.500,y-18,3,11,o.vest);F(x+1,y-13,10.5,1.2,"#f4f4e8");}
  F.box(x+1.5,y-28,9.5,10,sk,ol);F(x+3.5,y-24,1.5,2.500,ol);F(x+7.500,y-24,1.5,2.500,ol);F(x+5,y-20.5,2.500,.8,"#b8605a");
  if(o.hat){F.box(x+.5,y-30.5,11.5,3.5,o.hat,ol);F(x-1,y-27.500,14.5,1.2,o.brim||ol);}else{F.box(x+1,y-30,10.5,4,o.hr||"#2b1a2e",ol);F(x+1,y-26,1.5,3,o.hr||"#2b1a2e");}
  const ax=o.left?x-3.5:x+11.5;F.box(ax,y-17+b,3.5,8,o.sh||"#c8b48a",ol);F.box(ax,y-10+b,3.5,2.500,sk,ol);if(o.hold)o.hold(ax+1.7,y-10+b);}
const rtSpr=(F,k,x,y,s,fl)=>{const q=rtI(k),R=RTi[k];if(!q||!R)return;const c=F.ctx,w=q.width*s,h=q.height*s;c.save();c.imageSmoothingEnabled=false;c.translate(x*RS,y*RS);if(fl)c.scale(-1,1);c.drawImage(q,-w/2,-h,w,h);c.restore();};
const rtPet=(F,k,x,y,h,fl,t,a)=>typeof petDraw==="function"&&petDraw(F.ctx,k,x*RS,y*RS,h*RS,fl,t,a);
const RT_EVA={
 police(F,e,t,dk){const X=212-Math.max(0,1-e/420)*0,bl=Math.floor(t/160)%2;for(const [a,b] of [[196,172],[246,158]]){F.shadow(a,b,5,1);for(let i=0;i<5;i++)F(a-4+i*.8,b-2-i*2,8-i*1.6,2,i%2?"#fff":dk("#ff7a2a"));}
  F.box(256,136,46,18,dk("#e9edf5"),"#120c1c");F.box(265,126,26,11,dk("#e9edf5"),"#120c1c");F(267,128,10,8,dk("#7fa6c8"));F(279,128,10,8,dk("#7fa6c8"));F(256,143,46,4,dk("#7a2440"));F(272,122,6,4,bl?"#ff3b4e":"#5a1420");F(278,122,6,4,bl?"#1b2a66":"#4a8aff");F.glow(278,122,24,bl?"rgba(255,60,80,.4)":"rgba(80,140,255,.4)");for(const w of [264,293]){F.disc(w,155,4,"#120c1c");F.disc(w,155,2,"#9aa0aa");}
  rtMan(F,X,170,{sh:dk("#a98f63"),pt:dk("#4a3b2a"),belt:"#2b1a12",hat:dk("#4a3b2a"),vest:"#d8f23a",left:1,wave:1,hold:(a,b)=>{F(a-1.2,b-12,2.4,11,"#ff3b4e");F.glow(a,b-8,9,"rgba(255,70,80,.55)");}},t);},
 dog(F,e,t){const u=Math.min(1,e/620),x=336-u*(336-214);rtPet(F,"stray",x,172,32,-1,t,u<1?"run":e<2400?"sulk":"idle");if(u<1)for(let i=0;i<4;i++)F(x+14+i*6,166-(i%2)*2,4,2.500,"rgba(235,220,190,.7)");},
 pig(F,e,t,dk){F.box(268,138,36,14,dk("#c23a4a"),"#120c1c");F.box(290,128,16,11,dk("#c23a4a"),"#120c1c");F(293,130,9,7,dk("#bfe6ff"));F(268,136,22,2,dk("#7a5a3a"));for(const w of [276,298]){F.disc(w,153,3.6,"#120c1c");F.disc(w,153,1.6,"#9aa0aa");}
  const u=Math.min(1,e/760),x=272-u*56,y=u<.45?146-Math.sin(u/.45*3.14)*22+u/.45*24:170;rtPet(F,"piglet",x,y+2,27,-1,t,u<1?"run":e<2300?"sulk":"idle");},
 cows(F,e,t){const u=Math.min(1,e/900);for(const [a,b,s] of [[272,152,1.15],[240,156,1.25]])rtSpr(F,"ev_cow",a+(1-u)*70,b,RS*s);rtSpr(F,"ev_cow",212+(1-u)*70,174+(e>1300?4:0),RS*1.6);},
 flat(F,e,t,dk){for(let i=0;i<3;i++)F.disc(108-i*5,166-((t/60+i*6)%14),1.8+i*.6,"rgba(230,225,215,.55)");F.box(206,160,14,8,dk("#3a3f55"),"#120c1c",dk("#6a7090"));F(209,157,8,3,dk("#6a7090"));F.disc(236,164,7,"#120c1c");F.disc(236,164,3.4,"#9aa0aa");},
 parade(F,e,t,dk){const u=Math.min(1,e/800),d=(1-u)*90,b=Math.abs(Math.sin(t/200))*2,q=rtI("cr_elephant"),k=2.9,top=168-(q?q.height*k:40)+7;rtSpr(F,"cr_elephant",262+d,168,RS*k,1);F.box(253+d,top,24,5,dk("#d9a21b"),"#120c1c");rtMan(F,259+d,top+1,{sh:"#fff",pt:"#fff",hat:"#ffd34d"},t);
  for(let i=0;i<3;i++)rtMan(F,186+i*16+d*.6,173-(i%2)*4-(i%2?b:2-b),{sh:dk(["#e8558f","#2f8a4f","#4a7de0"][i]),pt:dk("#5a3a7a"),wave:1,left:i%2},t+i*140);},
 granny(F,e,t,dk){rtMan(F,206,170,{sh:dk("#c87ab0"),pt:dk("#6a4a8a"),hr:"#d8d4e0",wave:1,left:1},t);for(let i=0;i<4;i++){const a=228+i*11,b=170-(i===1||i===2?0:1);F.ell(a,b-6,5.5,6.5,"#120c1c");F.ell(a,b-6,4.8,5.8,dk("#a7b83a"));for(let k=0;k<6;k++)F(a-3+k%3*2.6,b-9+Math.floor(k/3)*4,1,1.4,dk("#6a7a1c"));F(a-.6,b-14,1.4,3,"#6a4a2a");}for(let i=0;i<3;i++)F(236+i*9+Math.sin(t/300+i)*2,150-((t/50+i*9)%20),2,2,"rgba(190,220,80,.6)");},
 monkey(F,e,t){const u=Math.min(1,e/420),x=236-u*70,y=168-Math.sin(u*3.14)*40-(u>=1?25:u*25);rtSpr(F,"cr_monkey",x,y,RS*1.05,1);if(u>=1){const a=Math.sin(t/120)*3;F(x+7,y-22+a,1.6,14,"#120c1c");F(x+6.2,y-24+a,3,5,"#8a90a0");}},
 elephant(F,e){const u=Math.min(1,e/900);rtSpr(F,"cr_elephant",222+(1-u)*110,174,RS*3.4,1);},
 merit(F,e,t,dk){for(const x of [200,292]){F(x,118,2,52,dk("#6a4a2a"));}F.box(202,118,90,13,dk("#f2b134"),"#120c1c");F.text("Merit-making Parade",247,125,8,"#7a1c2c");for(let i=0;i<7;i++){F(206+i*12.500,131,6,7-(i%2)*2,["#e23b4e","#fff","#4a7de0"][i%3]);}rtMan(F,214,171,{sh:"#fff",pt:dk("#3a3350"),wave:1,left:1},t);
  F(252,152,2,18,"#6a4a2a");for(let i=0;i<9;i++)F(246+i%3*5,140+Math.floor(i/3)*5,4,3,i%2?"#7fc46a":"#5fa0d8");F.box(243,168,20,3,dk("#d9a21b"),"#120c1c");},
 party(F,e,t,dk){const u=Math.min(1,e/600),d=(1-u)*120,c=["#ff5a8a","#ffd34d","#5ad0ff","#8aff9a"];F.box(206+d,124,100,34,dk("#6a3ab0"),"#120c1c");for(let i=0;i<7;i++){F(211+i*13+d,128,10,10,c[(Math.floor(t/180)+i)%4]);}F(206+d,142,100,3,"#ffd34d");for(const w of [222,288]){F.disc(w+d,159,5,"#120c1c");F.disc(w+d,159,2.4,"#9aa0aa");}for(let i=0;i<3;i++)F.glow(224+i*30+d,132,16,`rgba(255,${120+i*50},220,.35)`);
  for(let i=0;i<4;i++){const a=222+i*22+d,b=112-((t/22+i*17)%30);F(a,b,3,2.500,c[i]);F(a+2.200,b-6,1,7,c[i]);}},
 moto(F,e,t,dk){const S=ROAD.st,V=S&&S.ev;if(!V||V.ask){/* an empty seat: all anybody sees is three dots over the car */const b=Math.sin(t/300);F(137,107+b,30,17,"#120c1c");F(135,109+b,34,13,"#120c1c");F(141,124+b,6,4,"#120c1c");F(137,109+b,30,13,"#fff");F(139,108+b,26,15,"#fff");F(142,122+b,4,4,"#fff");for(let i=0;i<3;i++)if((t/350)%4>i)F(143+i*7,114+b,3.2,3.2,"#2b1a3a");return;}
  if(V.pick!==1)return;const x=Math.max(196,320-(performance.now()-V.at)/9),b=Math.sin(t/60)*.6;F.shadow(x+18,172,20,1.8);for(const w of [6,32]){F.disc(x+w,166,5.5,"#120c1c");F.disc(x+w,166,2.400,"#9aa0aa");}F.box(x+5,156+b,28,6,dk("#e23b4e"),"#120c1c");rtMan(F,x+19,159+b,{sh:dk("#c8283c"),pt:"#1f1f24",hr:"#c9ced8",sk:dk("#b97d55"),wave:1},t);rtMan(F,x+6,160+b,{sh:dk("#ff8a2a"),hat:dk("#ff8a2a"),pt:"#3a3350",left:1},0);F(x+1,150+b,2,9,"#5a527a");},
 camera(F,e,t,dk){F(232,96,3,74,dk("#7a7f90"));F.box(222,86,22,13,dk("#2f3548"),"#120c1c",dk("#6a7090"));F.disc(228,92.500,3.6,"#0d0818");F.disc(228,92.500,1.8,"#5ad0ff");if(e<260){F(0,0,RW,RH,`rgba(255,255,255,${(1-e/260)*.9})`);}F(239,88,2.500,2.500,Math.floor(t/400)%2?"#ff3b4e":"#5a1420");},
 fan(F,e,t,dk){F.box(246,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(249,132,14,9,"#1a2a1a");F(251,134,10,2,"#7aff9a");F.box(272,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(275,132,14,9,"#1a2a1a");rtMan(F,212,171-(Math.sin(t/110)>0?3:0),{sh:dk("#ffd34d"),pt:dk("#2c5fb3"),hat:dk("#e23b4e"),wave:1,left:1},t);},
 seller(F,e,t,dk){rtMan(F,212,171,{sh:dk("#7fae4a"),pt:"#3a3350",hat:dk("#e6c288"),brim:dk("#c9a05a"),wave:1,left:1},t);F.box(232,158,42,4,dk("#8a5a34"),"#120c1c");F(235,162,2.500,9,"#5a3a20");F(268,162,2.500,9,"#5a3a20");for(let i=0;i<8;i++)F.box(234+i*4.8,143,3.6,15,dk(i%2?"#d8c06a":"#b89a48"),"#120c1c");for(let i=0;i<3;i++)F.disc(244+i*8,140-((t/45+i*8)%16),1.6,"rgba(240,240,240,.5)");},
 shrine(F,e,t,dk){F(230,142,3,28,"#6a4a3a");F(248,142,3,28,"#6a4a3a");F.box(222,136,37,6,dk("#a8283c"),"#120c1c");F.box(228,120,25,16,dk("#d9a21b"),"#120c1c");for(let i=0;i<5;i++)F(224+i*3.4,120-i*3,33-i*6.800,3,dk(i%2?"#2f8a4f":"#e8892a"));F(237,125,7,11,"#1a0c14");F.glow(240,130,20,"rgba(255,150,60,.5)");for(const x of [226,254]){F(x,130,1.4,6,"#ff7a5a");F(x,129,1.4,1.4,Math.floor(t/200)%2?"#ffe08a":"#ff5a2a");}for(let i=0;i<3;i++)F(214+i*5+Math.sin(t/400+i*2)*4,150-i*7,9,9,`rgba(200,240,230,${.10+.05*Math.sin(t/300+i)})`);},
 rooster(F,e){const u=Math.min(1,e/3800);rtSpr(F,"cr_rooster",250-u*38,152+u*20-(Math.floor(e/220)%2)*1.500,RS*1.2,1);},
 view(F,e,t){for(let i=0;i<6;i++){const a=206+i*18+Math.sin(t/900+i)*5,b=96+Math.sin(i*2.1)*14;F(a,b,3,1,"#fff");F(a+3,b-1,2,1,"#fff");F(a-2,b-1,2,1,"#fff");}F(200,150,3,20,"#8a5a34");F(296,150,3,20,"#8a5a34");F(200,154,99,2.500,"#a9744a");F(200,162,99,2.500,"#a9744a");},
 stall(F,e,t,dk){F(206,130,3,40,"#6a4a2a");F(272,130,3,40,"#6a4a2a");for(let i=0;i<6;i++)F(200+i*13.500,124,13.500,8,i%2?"#fff":dk("#ff8a2a"));F.box(206,152,69,6,dk("#a9744a"),"#120c1c");for(let i=0;i<9;i++){F.disc(213+i*6.200,149-(i%2)*2.500,3.4,"#120c1c");F.disc(213+i*6.200,149-(i%2)*2.500,2.8,dk("#ff9a2a"));}F.box(262,141,9,10,dk("#c0c6d6"),"#120c1c");F(263,144,7,3,"#e23b4e");F.box(222,134,34,10,"#fff8e0","#120c1c");F.text("We trust you",239,139.500,6,"#7a3a1c");},
 train(F,e,t,dk){const d=((t/9)%420)-60;F(0,129,RW,1.500,"#6a6458");for(let i=0;i<4;i++){const x=RW+30-d-(-i*58);F.box(x,110,54,17,dk(i?"#4a7de0":"#e2a020"),"#120c1c");F(x,120,54,2.500,"#fff");for(let k=0;k<4;k++){F(x+5+k*12,113,8,6,dk("#dff2ff"));F(x+7+k*12,114-(Math.sin(t/120+k+i)>0?2:0),3,3,"#ffd9b5");}}},
 none(){}};
RTi.ev_cow=[26,17,x=>{RTb(x,"#f1e6d6",[5,4,16,8],[3,5,3,6]);RTb(x,"#b5622e",[8,4,5,4],[15,6,5,5],[5,9,3,3]);RTb(x,"#d9c9b4",[5,11,16,1]);RTb(x,"#f1e6d6",[6,12,2,4],[9,12,2,4],[16,12,2,4],[19,12,2,4]);RTb(x,"#3a2418",[6,15,2,1],[9,15,2,1],[16,15,2,1],[19,15,2,1]);RTb(x,"#f1e6d6",[1,2,6,6]);RTb(x,"#e8a0a0",[0,6,4,3]);RTb(x,"#1a1026",[3,4,1,1],[1,7,1,1]);RTb(x,"#d8c08a",[2,0,1,2],[6,0,1,2]);RTb(x,"#b5622e",[7,3,2,2]);RTb(x,"#b5622e",[21,4,1,6],[21,10,2,2]);}];
/* ---------- the event itself ---------- */
const rtEvMin=o=>Math.min(...o.slice(1).map(x=>-(x.c||0)));/* v1.91.583 (play-test): a camp with no money must always have an answer it can afford */
function rtEvPick(S){const R=G&&G.region,on=new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[])]),said=R?(R.evSaid=R.evSaid||[]):[],bus=S.plan.car==="none",r=S.plan.D.r;
  const has=k=>typeof hasPet==="function"&&G&&hasPet(G,k),ok=RT_EVS.filter(e=>!!e.bus===bus&&(!e.r||e.r.includes(r))&&(!e.need||e.need.every(x=>on.has(x)))&&(!e.tm||S.end===e.tm)&&!(e.i==="dog"&&has("stray"))&&!(e.i==="pig"&&has("piglet"))&&(!G||S.demo||e.o.some(o=>rtEvMin(o)<=G.cash)));
  if(!ok.length)return null;let L=ok.filter(e=>!said.includes(e.i));if(!L.length){if(R)R.evSaid=said.filter(i=>!ok.some(e=>e.i===i));L=ok;}
  const w=e=>(e.v||1)+(e.r?1:0);let n=Math.random()*L.reduce((a,e)=>a+w(e),0),e=L[0];for(const q of L){n-=w(q);if(n<=0){e=q;break;}}if(R)(R.evSaid=R.evSaid||[]).push(e.i);return e.i;}
const rtEvCrew=S=>new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[]),"nar","w"]);
Object.assign(ROAD,{
 rtEvent(i){const S=this.st,m=S.marks[i],E=RT_EVS.find(e=>e.i===m.ev);if(!E||!document.querySelector("#roadtrip .rtw")){this.rtOn(i);return;}S.hold=1;S.f=m.i/S.road.N;S.fv=0;RMK.sfx("rgbrake");RAMB.low(.3);buzz&&buzz(24);
  S.ev={E,i,t0:performance.now(),q:[{n:E.w?"w":"nar",t:E.t}],k:0,ask:1,frz:performance.now()-S.t0};const c=document.querySelector("#roadtrip .rtscn");if(c&&!RMK.calm())mcAnim(c,[{translate:"0 0"},{translate:"9px 2px",offset:.2},{translate:"-5px -1px",offset:.5},{translate:"2px 0",offset:.8},{translate:"0 0"}],{duration:300,easing:"steps(6)"});
  /* v1.91.587: once the answer is given, a tap on the picture moves on too, not only on the text box */
  if(c)c.onclick=e=>{const V=this.st&&this.st.ev;if(!V||V.ask&&V.k===V.q.length-1/* v1.91.591: only while the question itself is up; "take it to the vet" has a line before the naming question and that line ignored the tap */||e.target.closest("[data-rd]"))return;e.stopPropagation();this.next();};
  document.getElementById("roadtrip").classList.add("rtevon");this.rtEvSay();},
 rtEvSay(){const S=this.st,V=S.ev,l=V.q[V.k],e=document.querySelector("#roadtrip .rtsay");if(!e||!l)return;const sp=l.n.startsWith("sp:"),npc=l.n==="w"||sp,who=l.n!=="nar"&&!npc,nm=npc?(sp?l.n.slice(3):V.E.w||""):who?rtNm(l.n):"",im=l.n==="coach"?faceSrc("coach","happy"):who?faceSrc(l.n,l.f||"happy","casual"):"";
  const last=V.k===V.q.length-1,O=last&&V.ask?V.opt||V.E.o.map(o=>o[0]):null;e.classList.toggle("nar",!who&&!npc);e.classList.toggle("npc",npc);e.classList.toggle("evq",!!O);
  e.innerHTML=(who?`<img src="${im}" alt=""><div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:npc?`<div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:`<p>${esc(l.t)}</p>`)+(O?`<div class="rtevo">${O.map((t,j)=>`<button class="btn${j?"":" primary"}" data-rd="ev" data-v="${j}">${esc(t)}</button>`).join("")}</div>`:`<i class="rtnx">▸</i>`);
  mcAnim(e.firstElementChild,[{transform:"translateY(8px)",opacity:0},{transform:"none",opacity:1}],{duration:130,easing:"steps(4)"});if(O&&!RMK.calm())[...e.querySelectorAll(".rtevo .btn")].forEach((b,j)=>mcAnim(b,[{transform:"scale(.7)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.7},{transform:"none"}],{duration:190,delay:120+j*70,easing:"steps(6)",fill:"backwards"}));if(who||npc)RMK.sfx("tick");},
 rtEvGo(j){const S=this.st,V=S&&S.ev;if(!V||!V.ask)return;const on=rtEvCrew(S);RMK.sfx("ui");
  if(V.pet){const k=V.pet,nm=PET_NAMES[k]||[];V.ask=0;V.opt=null;if(j<nm.length){if(G&&!S.demo){adoptPet(G,k,nm[j],S.front||S.riders[0]);save();}V.q=[{n:"nar",t:RT_EVPET[k].yes.replace("{p}",nm[j])},...(on.has("coach")?[{n:"coach",t:RT_EVPET[k].coach}]:[])];RMK.sfx("level");}else V.q=[{n:"nar",t:RT_EVPET[k].no}];V.pet=null;V.k=0;this.rtEvSay();return;}
  const o=V.E.o[j];if(!o)return;V.pick=j;V.at=performance.now();const can=x=>!G||S.demo||(x.c||0)>=0||G.cash>=-x.c,P=o.slice(1).filter(can),X=P.find(x=>x.p==null||Math.random()<x.p)||P[P.length-1]||o[o.length-1],c=X.c||0;
  if(c<0&&G&&!S.demo&&G.cash<-c){toast("Not enough money");return;}V.ask=0;if(G&&!S.demo){if(c){G.cash+=c;S.cash=G.cash;}for(const f of roadRiders(G)){if(X.m)f.morale=Math.min(100,(f.morale||0)+X.m);if(X.f)f.fatigue=Math.min(100,(f.fatigue||0)+X.f);}save();}
  this.rtEvPay(c);if(X.m||X.f)toast([X.m?`${"Morale"} +${X.m}`:"",X.f?`${"Fatigue"} +${X.f}`:""].filter(Boolean).join(" · "));
  let L=X.L;if(!L){const K=X.A.filter(a=>a.every(l=>on.has(l[0]))),P=K.length>1?K.filter(a=>a[0][0]!=="nar"):K;L=P[Math.floor(Math.random()*P.length)]||X.A[X.A.length-1];}
  V.q=L.map(l=>({n:l[0],t:l[1]}));V.k=0;if(X.pet&&PET_NAMES[X.pet]){V.pet=X.pet;V.q.push({n:"nar",t:RT_EVPET[X.pet].ask});V.ask=1;V.opt=[...PET_NAMES[X.pet],RT_EVPET[X.pet].leave];}this.rtEvSay();},
 rtEvPay(c){if(!c)return;const S=this.st,e=document.getElementById("rtcash");if(!e)return;const b=e.querySelector("b");if(b)b.textContent=fmt(S.cash);RMK.sfx(c<0?"rgbump":"coin");mcAnim(e,[{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"none"}],{duration:240,easing:"steps(6)"});},
 rtEvNext(){const S=this.st,V=S&&S.ev;if(!V)return;if(V.k<V.q.length-1){V.k++;this.rtEvSay();return;}if(V.ask)return;const i=V.i;S.t0+=performance.now()-V.t0;S.ev=null;const el=document.getElementById("roadtrip"),e=document.querySelector("#roadtrip .rtsay");if(el)el.classList.remove("rtevon");if(e)e.classList.remove("npc","evq");this.rtOn(i);},
 rtEvDraw(){const S=this.st,V=S.ev,x=S.x,now=performance.now(),e=now-V.t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,RW*RS,RH*RS);
  /* the camera goes in on the car and whoever stands in front of it */
  const k=V.E.s==="none"||V.E.s==="view"?0:RMK.calm()?1:Math.min(1,Math.max(0,(e-120)/300)),z=1+(V.E.s==="train"||V.E.s==="party"?.42:.72)*(k*k*(3-2*k)),cx=RW/2+(V.E.s==="camera"?34:42)*k,cy=RH-RH/z/2;x.imageSmoothingEnabled=false;x.setTransform(z,0,0,z,Math.min(0,Math.max(RW*RS*(1-z),RW*RS/2-cx*RS*z)),RH*RS/2-cy*RS*z);
  roadDraw(x,S,V.frz);const F=decorPainter(x,RS),dim=(ROAD_DIM[S.wet?"wet":S.time]||0)*.7,dk=c=>dim?shadeHex(c,-Math.min(.6,dim)):c;try{(RT_EVA[V.E.s]||RT_EVA.none)(F,RMK.calm()?9999:e,RMK.calm()?0:now,dk);}catch(err){}
  if(e<620&&V.E.s!=="none"&&V.E.s!=="camera"){const q=Math.min(1,e/120);F.box(S.carX+20,96-q*8,9,20,"#ffd34d","#120c1c");F(S.carX+23.500,98.500-q*8,2.200,10,"#120c1c");F(S.carX+23.500,111-q*8,2.200,2.500,"#120c1c");}}});
const RT_EVPET={stray:{ask:"It's staring at us without a blink… keep it? What name?",leave:"Leave it at the temple nearby",yes:"{p} has joined the camp! Its tail thumps the seat all the way",no:"The abbot takes it in. It runs to the fan in the pavilion like it owns the temple",coach:"Is this a boxing camp or a zoo? …Get it some water first"},
 piglet:{ask:"The piglet's asleep on your lap… keep it? What name?",leave:"Give it back to the uncle",yes:"{p} has joined the camp! It ate two bags of snacks while you were picking a name",no:"The uncle carries it back to his truck. It oinks goodbye until the bend",coach:"Nobody says \"grilled pork\" in front of it. Ever"}};
{const _a=ROAD.act;ROAD.act=function(a,v){const S=this.st;if(S&&S.phase==="drive"&&a==="ev"){this.rtEvGo(+v);return;}return _a.apply(this,arguments);};
 const _n=ROAD.next;ROAD.next=function(){if(this.st&&this.st.ev){this.rtEvNext();return;}return _n.apply(this,arguments);};
 const _s=ROAD.rtStop;ROAD.rtStop=function(i){const m=this.st&&this.st.marks[i];if(m&&m.ev){this.rtEvent(i);return;}return _s.apply(this,arguments);};
 const _t=ROAD.rtStep;ROAD.rtStep=function(dt,now){const r=_t.apply(this,arguments),S=this.st;if(S&&S.ev&&S.x&&S.x.canvas.isConnected)this.rtEvDraw();return r;};}
