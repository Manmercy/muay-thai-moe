/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"Ring on a rocking boat",d:"Kicks miss more · tire faster, both sides"},
 dirt:{n:"Dirt ring at the temple",d:"Harder to dodge · knees land easier, both sides"},
 slope:{n:"Sloped dirt yard",d:"Kicks lose balance · heavier punches, both sides"},
 dim:{n:"Dim warehouse",d:"Weapons miss more, both sides"},
 lot:{n:"Car park at midnight",d:"Cold air · sharper elbows, both sides"},
 kids:{n:"Kids cheering ringside",d:"Our morale +"},
 charity:{n:"Strict charity referee",d:"Breaks clinches fast · knees harder, both sides"},
 fairloud:{n:"Temple fair, loud music",d:"Can't hear the corner · morale −, both sides"},
 wood:{n:"Old camp's wooden floor",d:"Sure footing · kicks land more, both sides"},
 shop:{n:"Narrow shopfront",d:"Harder to dodge · more clinching, both sides"},
 yard:{n:"Dirt yard under the house",d:"Harder to dodge, both sides"},
 pier:{n:"The pier at 2 a.m.",d:"Wet boards · kicks miss more, both sides"},
 lamp:{n:"Temple yard by lamplight",d:"Weapons miss more, both sides"},
 lotsouth:{n:"Car park outside the shop",d:"Hot concrete · slow recovery, both sides"},
 monkey:{n:"Monkeys causing chaos ringside",d:"Easily distracted · weapons miss more, both sides"},
 track:{n:"Cycle-track rubber floor",d:"Light feet · easier to dodge, both sides"},
 sand:{n:"Beach ring, deep sand",d:"Kicks miss more · slow recovery, both sides"},
 lights:{n:"Light sticks in the eyes",d:"Our side misses more"},
 court:{n:"Slippery basketball court",d:"kicks miss more for both"},
 gala_phone:{n:"Phone torches across the room",d:"Low light, but the whole camp's cheering · our morale +"},
 gala_lit:{n:"Ballroom lights are back",d:"Fight at full strength"},
 studio:{n:"Scorching studio lights",d:"Slow recovery, both sides"},
 storm:{n:"Pier in a storm",d:"Heavy rain · every weapon misses more, both sides"},
 live:{n:"Live in the Ayutthaya square",d:"Tens of thousands watching · both sides fired up"}});
const EP_ARENA={n1:"boat",n2:"dirt",n3:"slope",n4:"dim",n5:"lot",i1:"kids",i2:"charity",i3:"fairloud",i4:"fairloud",i5:"wood",
 s1:"shop",s2:"yard",s3:"pier",s4:"lamp",s5:"lotsouth",c1:"monkey",c2:"track",c3:"sand",c4:"lights",c5:"court",
 fin_isan:"studio",fin_south:"storm",fin_central:"live"};
const EP_CONDFX={
 boat:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.05);S.brk*=.9;}},
 dirt:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.03);}},
 slope:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);ad(S,"dmg","punch",.04);}},
 dim:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lot:(A,B,ad)=>{for(const S of [A,B])ad(S,"dmg","elbow",.06);},
 kids:(A)=>{A.mor+=.05;},
 charity:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","knee",-.04);},
 fairloud:(A,B)=>{A.mor-=.03;B.mor-=.03;},
 wood:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",.03);},
 shop:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.02);}},
 yard:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)-.03;},
 pier:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.05);},
 lamp:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lotsouth:(A,B)=>{for(const S of [A,B])S.brk*=.9;},
 monkey:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.03);},
 track:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)+.03;},
 sand:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);S.brk*=.9;}},
 lights:(A,B,ad)=>{for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,-.03);},
 court:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.04);},
 gala_phone:(A,B,ad)=>{A.mor+=.06;for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.02);},
 gala_lit:()=>{},
 studio:(A,B)=>{for(const S of [A,B])S.brk*=.88;},
 storm:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.05);},
 live:(A,B)=>{A.mor+=.05;B.mor+=.05;}};

/* ---------- the bosses' own moves (opponent side only) ---------- */
const EP_SIG={
 ep_n5:{n:"Hired Elbows",d:"Unusually heavy elbows",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"Suit-On Punches",d:"Very heavy punches, but slow to recover",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"Hired Clinch",d:"Accurate, heavy inside knees",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"Scout's Eye",d:"Reads the fight · dodges well",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"The bear's right hand",d:"Heavy right hand",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"The new right hand",d:"Heavy right hand",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"White Bear Hug",d:"Bear-hug clinch · heavy knees",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"Counter on cue",d:"Precise counters",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"Smile for the camera",d:"Won't lose heart · dodges well",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

/* what a bout of the story carries: the place, the boss move, and the edge the approach bought */
function epEdge(e,F,last){const id=e.id==="fin"?"fin_"+(e.__r||""):e.id,w=(e.__way&&e.__way.fx)||{};
  let cond=e.__cond!==undefined?e.__cond:("cond" in w?w.cond:EP_ARENA[id]);if(cond&&!RING_COND[cond])cond=null;
  const x={amor:(w.amor||0)+((last&&e.__ev)?e.__ev.amor:0),bmor:(w.bmor||0)+((last&&e.__ev)?e.__ev.bmor:0),intel:w.intel?1:0};
  return {cond:cond||undefined,sig:EP_SIG[F.qk]?F.qk:undefined,epx:x};}
{const af=applyFlavor;applyFlavor=function(F,b){af(F,b);if(!b)return;const A=F.A,B=F.B,ad=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  if(b.cond&&EP_CONDFX[b.cond])EP_CONDFX[b.cond](A,B,ad);
  if(b.sig&&EP_SIG[b.sig])EP_SIG[b.sig].fx(B,ad);
  const x=b.epx;if(x){A.mor+=x.amor||0;B.mor-=x.bmor||0;if(x.intel)for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,.03);}};}
/* pills on the pre-fight sheet */
function epPreHTML(b){if(!b||(!b.sig&&!b.epx&&!b.region))return "";const out=[];
  if(b.region&&b.cond&&RING_COND[b.cond])out.push(`<span class="pill sm red" title="${RING_COND[b.cond].d}">⚠ ${RING_COND[b.cond].n}</span>`);
  if(b.sig&&EP_SIG[b.sig])out.push(`<span class="pill sm red" title="${EP_SIG[b.sig].d}">💀 ${EP_SIG[b.sig].n}</span>`);
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"Knows their game":x.bmor>=x.amor?"Opponent rattled":"Fired up"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"Board from the front and challenge the boss in front of the crowd",fx:{amor:.05,rep:1},then:[epN("The whole boat turns to look. The casino boss laughs and tosses over gloves.")]},
  {t:"Have Uncle Kham pull alongside the stern and force the cabinet before anyone notices",fx:{skip:1,cost:8000},then:[epN("Uncle Kham's boat scrapes the casino boat's side; the steel cabinet opens… but the best guard hears it and blocks the way out.")],wx:[epNpc("Uncle Kham","My boat lost a strip of paint. Eight thousand to fix… worth it.")]},
  {t:"Have Kati look at the ledger on the banker's table",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"Grandpa's debt book looked just like this… every line is somebody's home."},{n:"kati",l:"casual",f:"angry",t:"The casino boss drops his guard when he's tired — I saw it when he threw people off the boat."}]}],
 n2:[{t:"Fight on the dirt ring at the temple, as Kru Paeng says",fx:{allySk:1},then:[epNpc("Teacher Paeng","Take your shoes off. The dirt will tell you where to stand.")]},
  {t:"Ask the whole village to stand around the ring",fx:{amor:.06,bmor:.06},then:[epN("The villagers pack in around the dirt ring with brooms and salt pots. The leather jackets look at each other.")]},
  {t:"Take the deeds to the district office first, then come back",fx:{skip:1,cost:5000},then:[epN("The land office confirms the deed number is fake. One of the men with files hears and drives off; only the guard who won't back down remains.")]}],
 n3:[{t:"Walk up the main path, past the guards one by one",fx:{amor:.04}},
  {t:"Have Nam Phueng lead you up the shortcut behind the orchard",fx:{skip:1,cond:"slope"},then:[epN("The shortcut is so steep you grab durian roots. You come out right where the last guard is waiting on the hillside.")]},
  {t:"Stop at Kru Tha Sao's shrine with Kati before climbing the hill",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"Kru Tha Sao, please lend me some strength. Today I'm not fighting for myself."}]}],
 n4:[{t:"Smash through the front door",fx:{amor:.05},then:[epN("The steel door crashes down; every guard runs out at once.")]},
  {t:"Cut the warehouse power and go in the back",fx:{skip:1},then:[epN("The whole factory goes dark. The first guard runs to the fuse box; the back way is clear… but inside the warehouse you can only see shadows.")]},
  {t:"Have Fah pull the spark-plug leads on the three vans",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"Black-plated vans standing guard… when I was a kid, Dad's debt collectors parked like that outside my school. Give me five minutes."},{n:"nar",t:"The three vans won't start. The first guard runs out to check them; fewer people guard the warehouse door."}]}],
 n5:[{t:"Accept the challenge and show up on time",fx:{amor:.05}},
  {t:"Go half an hour early and check the escape routes",fx:{bmor:.08},then:[epN("When Hia Long arrives, both exits already have camp people standing in them. He stops half a step.")]},
  {t:"Have Baibua talk to Hia Long before it starts",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","Hia Long, your boss has never once come to watch you fight, has he?"),epNpc("Hia Long","…Shut up.","hialong_angry")]}],
 i1:[{t:"Challenge the scout in front of all the parents",fx:{rep:1,amor:.04}},
  {t:"Have Kru Somporn read clause 14.3 to the parents first",fx:{bmor:.1,allySk:1},then:[epNpc("Teacher Somporn","If your child quits before eighteen, you repay every baht Naka gave, plus a fine three times over… who's read this clause?"),epN("The parents fall silent. The scout starts packing his files.")]},
  {t:"Have Tabtim teach the kids to kick for ten minutes before the fight",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","Knees up high, then kick! Great! Tabtim trained like this when she was your size!"),epN("Half the kids move over to stand by the Sirichai corner.")]},
  {t:"Have Mali talk to the mothers at the back",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"My mum raised us kids on her own… if someone had held out a wad of cash back then, she might have signed."},{n:"mali",l:"casual",f:"happy",t:"But my siblings want to fight because they want to, not because they owe anyone… read the contract first, okay?"},epN("Three mothers fold the forms back into their bags.")]}],
 i2:[{t:"Step in and fight in the kid's place right away",fx:{amor:.06}},
  {t:"Let Dr Praew collect all the evidence first, then fight",fx:{allySk:1,bmor:.05},then:[epNpc("Dr. Praew","Weigh-in, urine test, photos of the cutting schedule… done. Go.")]},
  {t:"Have Rin talk weight-cut charts with Dr Praew",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"My old camp sent injured fighters into the ring too… I quit that night. Didn't say goodbye to anyone."},{n:"rin",l:"casual",f:"angry",t:"Clause 14.3 in this kid's contract… is the clause Mr Krerk once wanted me to write. The hired fighter cut weight on the same chart. He'll be empty by round three."}]}],
 i3:[{t:"Have Suea Dang cheer in our corner",fx:{amor:.08},then:[epNpc("Seua Dang","I once stood in this corner cheering my son… today I'm cheering your camp.","suea")]},
  {t:"Pretend to sell a fighter to Naka to get him to open the envelope",fx:{skip:1,rep:-1},then:[epN("The scout counts out the cash. When he realises he's been tricked, he's so angry he sends his best hired fighter straight in."),epN("Some people at the fair saw the camp sitting with Naka. The whispers spread across the grounds.")]},
  {t:"Have Ploy talk to the parents in Korat dialect",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"Our kids aren't for sale, Mae. Train at home and they can still be champions."},epN("Several parents hand the envelopes back to the scout in front of everyone.")]}],
 i4:[{t:"Fight where Nil can see every second",fx:{amor:.04}},
  {t:"Message Nil before stepping into the ring",fx:{bmor:.08},then:[epN("Nil reads the message and turns his phone face down. No reply. The Naka fighter beside him gives him an odd look.")]},
  {t:"Have Tabtim go sit beside Nil before it starts",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","You don't have to say anything… Tabtim just wants to sit here for a minute."),epNpc("Brother Nil","…Sit, then.","nil")]}],
 i5:[{t:"Throw Naka's men out directly",fx:{amor:.04}},
  {t:"Help the coach unload the heavy bags from the truck first",fx:{amor:.06,bmor:.06},then:[epN("The whole camp lifts the bags down one by one. Naka's men watch until the last bag hangs in its old place.")]},
  {t:"Have Tabtim kick the pads so the coach can see her dad's kick",need:"tabtim",fx:{amor:.12},then:[epN("The old coach watches Tabtim kick three times and laughs through tears: \"Kicks just like your dad — left leg floats a little too.\"")]}],
 s1:[{t:"Wait in the shop until they come to collect",fx:{amor:.04}},
  {t:"Have Je Huai pay in a whole bag of one-baht coins to stall them",fx:{bmor:.08,allySk:1},then:[epNpc("Je Huay","Count it all, you. I counted three nights."),epN("The collector counts coins till he's sweating; the whole shop is laughing.")]},
  {t:"Have Fah stand blocking the shop door",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"When I was ten I stood blocking the school gate just like this… \"I'll bring the money tomorrow.\""},{n:"fah",l:"casual",t:"Today there's no tomorrow. You don't pay a single baht, Jae."},epNpc("Je Huay","Girl… you stand like a tiger."),epN("The collector stops at the shop front, stares at the tiger on Fah's arm for a long time, then turns to call his fighter instead.")]},
  {t:"Have Chaba rattle off southern dialect at them",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","…You can't collect from this shop. Get lost."),epN("The two foreigners don't understand a word, but they get every word.")]}],
 s2:[{t:"The whole camp stands guard in front of Mali's mother's house",fx:{amor:.05}},
  {t:"Follow the pickup and cut it off at the pier",fx:{skip:1},then:[epN("The camp catches the pickup at the pier; the second driver's still in it. Back home, Mali's mother sits watch alone.")],wx:[epNpc("Mali's mom","…I sat under the house hugging the curry pot all night, dear.")]},
  {t:"Have Mali bring Chaba into the house",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"Chaba… your bed's still here. Mum never put it away."},epC("south","sad","…Mm.")]}],
 s3:[{t:"Wait behind the crates and strike as the boat docks",fx:{bmor:.08}},
  {t:"Tip off the marine police first so Dima has to rush",fx:{skip:1,rep:1},then:[epN("Marine police sirens come from the bay mouth. The crew flee on the speedboat; Dima has no choice but to fight right now.")]},
  {t:"Have Chaba listen to the engines and say who's on which boat",need:"chaba",fx:{intel:1},then:[epC("south","angry","…Left boat's engine is louder, more people. Right one's quiet. Dima's on the right.")]}],
 s4:[{t:"Go up behind the shadow-puppet screen head on",fx:{amor:.04}},
  {t:"Ask the puppeteer to play the story of the gang seizing the boats",fx:{amor:.06,bmor:.08},then:[epN("A white-bear puppet appears on the screen. The villagers boo; the gang at the back start edging away.")]},
  {t:"Have Chaba voice the puppets herself",need:"chaba",fx:{amor:.12},then:[epC("south","happy","…The white bear seized the boats, but the sea won't have it."),epN("The whole yard laughs. Chaba narrates slowly, but every line lands.")]}],
 s5:[{t:"Open the shop as usual and let them come",fx:{amor:.04}},
  {t:"Have Kru Amy translate the gang's voice messages first",fx:{intel:1,allySk:1},then:[epNpc("Teacher Amy","They're saying the lefty goes first, then the big one kicks low.")]},
  {t:"Have Chaba call her dad first",need:"chaba",fx:{amor:.12},then:[epNpc("Chaba's father","Open, the shop's yours… closed, I still have you."),epC("south","sad","…Mm.")]}],
 c1:[{t:"Storm the fake-clip shoot head on",fx:{amor:.04}},
  {t:"Have Oat stream the whole thing live",fx:{bmor:.08,rep:1},then:[epN("Oat's live hits ten thousand viewers in five minutes. The fake crew tries to cover the lens.")]},
  {t:"Have Alicia go stand beside the actress dressed as her",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. Lovely hair — but I never wear just one earring."),epN("The fake actress goes pale. The whole crew freezes.")]}],
 c2:[{t:"Go after whoever cut the brakes right away",fx:{amor:.05}},
  {t:"Have Rin match the tent camera against the fans' clips",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"Frame 212: someone in a green cap crouches by the bike… a fan's clip from this angle shows the face clearly."},epC("central","happy","Lopburi-smart by the numbers."),{n:"rin",l:"casual",t:"…Lopburi-smart by camera, you mean."},epN("The camp walks straight up to the one who did it; his friend runs first.")]},
  {t:"Have Mabelle point out who's been photographing her at every race",fx:{bmor:.08},then:[epNpc("Mabelle","Him… and him. I've seen those faces at every race for three months.","mabelle")]}],
 c3:[{t:"Lure the Sasaeng out onto the beach",fx:{amor:.04}},
  {t:"Quietly move the changing room and see who finds out",fx:{intel:1},then:[epN("Within ten minutes, light sticks gather outside the new room. The schedule really is leaking from inside.")]},
  {t:"Have Alicia walk out to them herself",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","Film it. Film it clearly — I'm not scared.")]}],
 c4:[{t:"Go down to the parking lot as arranged",fx:{amor:.04}},
  {t:"Ask hotel security to close the exits first",fx:{bmor:.1},then:[epN("The lot's gates close one by one. The Sasaeng leader glances at the exit once, then smiles to cover it.")]},
  {t:"Have Alicia go live as she walks down",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","Everyone, tonight I'll show you the person who's followed me all year."),epN("The live viewer count keeps climbing. One by one, the light sticks in the lot go down.")]}],
 c5:[{t:"Chase off the people photographing the kids",fx:{amor:.04}},
  {t:"Have Minnie take the kids to the changing room first",fx:{amor:.08},then:[epNpc("Minnie","Into the changing room, everyone. Leave the balls, I'll get them.")]},
  {t:"Have Alicia sit hugging her knees beside Minnie first",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","Minnie… you did nothing wrong."),epNpc("Minnie","…I know. Just let me sit like this a bit longer.")]},
  {t:"Have Ploy take the kids running on the far track",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"My dad used to paint these lanes for kids like you… slow start, run it again."},{n:"ploy",l:"casual",f:"angry",t:"Don't look at those cameras. Look at the finish line."},epN("The kids run to the far side of the field; the cameramen are left with empty stands.")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"Before the last bout, Baibua's father opens the file… which evidence goes in front of Hia Long first?",best:3,
  good:[epNpc("Hia Long","…This signature.","hialong"),epC("north","angry","Your boss's signature is on every page, but your name isn't on a single one… he planned to drop you from the start."),epN("Hia Long stares up at the VIP room on the second floor for a long time, then slowly takes off his suit jacket and drapes it over the ropes.")],
  meh:[epNpc("Hia Long","I've seen this stuff. It won't make me lose.","hialong")]},
 isan:{q:"Before the main event Tabtim gets the mic for one minute… which evidence goes in front of the camera?",best:1,
  good:[epN("Tabtim holds the thirteen-year-old's medical report up to the studio's big screen. Messages flood in until the system crashes."),epNpc("Brother Petch","…The whole country's seen it.","phet"),epN("The Naka head scout looks at the control room. Nobody dares cut the feed.")],
  meh:[epN("Tabtim holds the file up to the camera. Some viewers look confused; the control room cuts to an ad.")],
  note:{3:[epC("isan","sad","…This is Nil's letter. Tabtim will keep it for him to read himself. It's not going on screen.")]}},
 south:{q:"Before the main event with Boris, Chaba's brother holds the radio… which evidence goes out across the pier?",best:2,
  good:[epN("Tai Mad's voice comes out of every radio on the pier: \"I saw it with my own eyes. The night they seized the boats, I was there.\""),epN("Every fisherman on the Rawai pier stands up in the rain. Boris looks around — for the first time he looks small.")],
  meh:[epNpc("Chaba's brother","He won't listen… the rain drowns everything.")]},
 central:{q:"Before the main event, Mint holds the tablet backstage… which evidence goes up on the live?",best:3,
  good:[epN("Krit's voice rings across the Ayutthaya square: \"Even fired, the band's shared calendar still opens for me.\""),epN("The live chat freezes for a moment, then explodes by the tens of thousands. The Sasaeng leader stops smiling for the first time.")],
  meh:[epN("The evidence goes up on the live. Viewers send hearts, but the Sasaeng leader keeps smiling at the camera.")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"Show nothing. Let the boxing speak.",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("The whole camp nods together. Nobody says another word.")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"I heard from Dad… Jinlong's men are back. Not on their own — in someone else's shadow.",
 isan:"Manager… Tabtim needs your help. It's about the Isan kids and the Naka League. And… Nil.",
 central:"Manager… Sasaeng is back. This time he's not only after me — he's after my friends too.",
 south:"…The bar's closed, but the bear isn't dead. I heard that speedboat again."};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`The first story is waiting in ${where} · plan a trip to ${where} now (look for the 📜 mark on the trip planner)`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · next chapter in ${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`Manager… the villagers in ${w} are still waiting for us. I can't sleep.`,isan:w=>`Manager! ${w} is still waiting for us! Tabtim's already packed.`,
 south:w=>`…${w} is still waiting.`,central:w=>`Manager… the story in ${w} isn't over yet. I check the news every night.`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["One more thing… if I asked to train at Sirichai, beside Kati, would you take me?","Sirichai… one day I'd like to train there too. I just don't dare ask yet."],
 isan:["Manager… can Tabtim move to Sirichai? Dad says the camp that helped our family is the camp Tabtim should fight for.","Tabtim wants to join your camp… but let's get to know each other a bit more first, haha."],
 south:["…I'll come to Sirichai, if you'll have me.","…Sirichai. I want to go. Not yet, though."],
 central:["Manager… I want to fight for the camp that protected my friends. May I join Sirichai?","Someday I'd like to join your camp… for now, let's get closer first."]};
const EP_CUP={north:"But the northern cup is still with me… win it first, then I'll think about Sirichai.",isan:"But the Isan cup's still Tabtim's! Come take it first, haha.",
 south:"…The southern cup's still with me. Come take it first.",central:"But the Central cup is still mine… beat me first, then we'll talk."};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("Win her cup first, and she'll ask to join the camp herself.")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("Her contract letter will reach the camp next week."):epN("You're not close enough yet · go on outings, chat, and take her on trips often, and she'll ask herself.")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"The evidence is complete… but the northern cup isn't decided yet. Beat me in the ring first, then we deal with the big boss together.",
 isan:"All done! But the Isan cup is still Tabtim's. Win it first, then we wreck Naka's stage together.",
 south:"…Evidence complete. But the southern cup isn't settled. Fight me first, then we go after the bear together.",
 central:"The evidence is all here… but the Central cup is still mine. Beat me first, then we go live together."};
const EP_RIVAL={n1:["north","The cup we'll settle in the ring… but this, I need your help with first."],i1:["isan","We're still fighting over the Isan cup, haha. But the kids matter more than a cup."],
 s1:["south","…The southern cup, we fight for it later. This first."],c1:["central","On the ring we're still rivals… but off it, I trust your camp."]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&/^ค่ายศิริชัยเปิดสาขา/.test(x.t||""));if(k>=0)L[k]=epN(`${RG[r].champ}'s family is holding the land for us · branches open after winning the Naka final`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"Kati",mali:"Mali",ploy:"Ploy",rin:"Rin",fah:"Fah"};
{const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p);if(!e)continue;
  const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need));if(!w)continue;const nm=G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||"";
  h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 Story waiting</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 Story waiting · ${esc(nm)} would like to come</small>`);}}catch(x){}
  /* v1.91.481: chapters no longer wait for the belt, so a province still showing its distance gets the scroll too */
  try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]):"";
    h=h.replace(`data-v="${p}">${esc(D.name)}<small>${D.km} km</small>`,`data-v="${p}">${esc(D.name)}<small class="ep-due">${D.km} km · 📜 Story waiting ${nm?` · ${esc(nm)} would like to come`:""}</small>`);}}catch(x){}return h;};}
