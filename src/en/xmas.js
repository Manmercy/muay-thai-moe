// ================= MUAY THAI MOE — Christmas event 2026 "ซานต้าค่ายศิริชัย" =================
/* v1.91.288 (Man): a Christmas event like Loy Krathong — a code brings a letter from the village school; the camp plays Santa
   for the kids' party (story scenes in the Christmas outfits), a gift-handing mini-game with three endings, a walk under the
   city lights with one girl, and a seasonal gacha machine. Event and machine run 20 Dec – 4 Jan; the code works any time.
   Cast: the five heroines + Kru Daeng in every save; Baiyok (once she is free), Pailin (once met) and Nang Tani (shrine built) join. */
const XMAS_FEST={get from(){return xmasYr()+"-12-04";},get to(){return (xmasYr()+1)+"-01-04";}}; /* v1.91.526 (Man): every real year */ /* Man (3 Dec 2026): opens 4 Dec, the day of release; the round-up still waits for 25 Dec */
/* Man (3 Dec 2026): the event opens at noon on 4 Dec, together with Coach Daeng's announcement */
const xmasBeforeNoon=()=>todayStr()===XMAS_FEST.from&&new Date().getHours()<12;
function xmasOn(){if(liveEvOff())return false;const t=todayStr();return evTest()||(t>=XMAS_FEST.from&&t<=XMAS_FEST.to&&!xmasBeforeNoon());}
/* v1.91.573 (Man, 28 Dec): "Christmas has passed, take the Santa hat off" — Kru Daeng wears it from the opening day to 25 Dec each year; the event itself still runs to 4 Jan */
function santaOn(){return xmasOn()&&todayStr()<=xmasYr()+"-12-25";}
function xmasSoon(){return !liveEvOff()&&!evTest()&&(todayStr()<XMAS_FEST.from||xmasBeforeNoon());}
const xmasOf=G=>G&&G.ev&&G.ev.xmas;
const XMAS_GIRLS=["kati","mali","rin","ploy","fah"];
/* art: <id>_xmas[_fl|_pout].webp (+ _face) — Baiyok uses npc_baiyok_xmas, Kru Daeng coach_xmas (one picture) */
function xmasArt(id,mood){const suf=["flustered","surprised"].includes(mood)?"_fl":["pout","angry","sad"].includes(mood)?"_pout":"";
  if(id==="coach")return "coach_xmas";if(id==="tani")return "npc_tani_xmas"; /* her N/R cards showed a missing picture in the box and album */if(id==="prod_B")return "npc_baiyok_xmas"+suf;
  if(XMAS_GIRLS.includes(id)||id==="pailin")return id+"_xmas"+suf;return null;}
const xmasBy=G=>!!(G&&G.F&&G.F.prod_B&&G.F.prod_B.met); /* v1.91.304 (Man): Baiyok joins the Christmas party (and the walk) once you have met her, not only after she leaves Golden Tiger */
const xmasPl=G=>!!(G.F.pailin&&G.F.pailin.met);
const xmasTani=G=>!!(G&&G.gh&&G.gh.shrine); /* ghSt lives inside ghost.js, so read the save directly */
/* the Christmas look in the profile once the tier-2 ending gave the outfits away */
const xmasDressed=id=>{const L=typeof G!=="undefined"&&xmasOf(G);return !!(L&&((L.dress&&(XMAS_GIRLS.includes(id)||(id==="prod_B"&&xmasBy(G))||(id==="pailin"&&xmasPl(G))))||(L.dp&&L.dp[id])));};
/* v1.91.326 (Man: "the outfit came in and nothing showed a dot") — newly unlocked looks wait with a dot on the People tab, her card and her “ชุด” tab */
const xmasNewLook=ids=>{G.newLook=G.newLook||{};for(const id of ids)if(G.F[id])G.newLook[id]=1;};
const XW_NEED=3;

/* ---------- code + letter ---------- */
const xmasInvite=G=>addMail(G,{kind:"event",ev:"xmas",from:"Teacher Nuch · Ban Doi Hom School",title:"Could We Borrow a Camp of Santas?",
    body:"Dear manager of Sirichai camp, every year on the 24th our school throws a Christmas party for the kids. This year our usual Santa (Uncle Chan, the caretaker) has a bad back and can't bend down to hand out presents in the suit. Forty-odd kids from Grades 1–6 have already written letters asking for presents, and the gifts donated by the villagers are all wrapped — we just need someone to hand them out. Many of the kids watch the Sirichai girls fight on community TV. If you could bring them along as Santas, the kids would be so happy. P.S. The school has a Santa suit ready, but only one in adult size"});
function xmasRedeem(){if(!xmasOn()&&xmasSoon()){toast("This code opens at noon on 4 Dec · follow the page and Discord for the announcement");return;}
  if(xmasOf(G)){toast("This save has already used this code. Check the letter in your mailbox");return;}
  G.ev=G.ev||{};G.ev.xmas={best:0,tier:0,runs:0,day:"",intro:0,walk:{},dress:0,tani:0,yr:xmasYr()};
  xmasInvite(G);
  save();AU.sfx("level");toast("A letter from Ban Doi Hom School! Check your mailbox");}
/* v1.91.526 (Man): next December the same save starts a new round — the joy gauge, its rewards and the finale can be earned again and Kru Nuch writes again; best scores, medals, outfits, hat, theme and cards stay */
function xmasYear(G){const L=xmasOf(G);if(!L||G.casual||!xmasOn())return;const y=xmasYr();if((L.yr||2026)>=y)return;L.yr=y;L.pts=0;L.fin=0;L.xw=[];L.xdec=0;L.grun=null;L.gdays=0;
  if(L.rew)for(const k of Object.keys(L.rew))if(/^t\d+$/.test(k))delete L.rew[k];
  if(G.flags){delete G.flags.xpop;delete G.flags.xpopN;}G.mail=(G.mail||[]).filter(m=>!["xmas","xtum","xrem"].includes(m.ev));xmasInvite(G);}
const xmasReady=G=>{const L=xmasOf(G);return !!L&&xmasPlay()&&L.day!==todayStr();}; /* = the first round of the day (fills the joy meter) */
/* v1.91.319 (Man): the gift game can be played again and again, like the Loy Krathong gauntlet — only the first round of the day fills the joy meter and gives the daily dust */
const xmasCan=G=>!!xmasOf(G)&&xmasPlay(); /* v1.91.580: all year (oldev.js) */
function xmasMailAct(m){const L=xmasOf(G);if(!L)return "";const T=XMAS_TIERS[L.tier-1];
  const play=!xmasPlay()?`<p class="meta center">${xmasSoon()?"The Christmas event starts 4 Dec":"This year's Christmas party is over. Thank you for helping!"}</p>`
    :`<button class="btn primary" data-act="evxmas">${!L.runs?"Go to Ban Doi Hom School":xmasReady(G)?"Go help hand out presents again":"Hand out gifts again"}</button>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">Ending · ${t.n}</button>`).join("");
  const ex=xmasPlay()&&L.runs>0?`<div class="xmex">${!xgangOpen()?`<button class="btn" disabled>🔒 Fake Santa round-up · ${xgNeed()}</button>`:`<button class="btn red" data-act="xgopen">${L.grun&&!L.grun.done?`🎅 Round up the fake Santas · Fight ${L.grun.k+1}/9 (continue)`:"🎅 Round up the fake Santas · Tha Phae Gate"}</button>`}
    <button class="btn gold" data-act="xtumopen" ${xtumReady(G)?"":"disabled"}>${xtumReady(G)?`🦌 Catch ${xthief(L).name}`:"Reindeer caught today (come back tomorrow)"}</button></div>`:"";
  return `${L.runs?`<p class="meta center">Best score <b class="goldt num">${L.best}</b>${T?` · ${T.n}`:""}</p>`:""}${play}${ex}
   ${L.intro?`<div class="evrep"><button class="btn sm" data-act="xmasintro">Watch the opening again</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">The party on the 24th</button>`:""}${L.tier>=1?`<button class="btn sm gold" data-act="xmaswalkopen">🎄 See the lights in town</button>`:""}</div>`:""}`;}

/* ---------- story ---------- */
const XL=(n,f,t,l="xmas")=>({n,f,l,t});
const XN=(t,bg)=>bg?{n:"nar",bg,t}:{n:"nar",t};
const XC=t=>({n:"coach",l:"xmas",t});
const XNPC=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
function xmasGuests(G){return XMAS_GIRLS.filter(id=>!inCamp(G,id)).map(id=>G.F[id]&&G.F[id].name).filter(Boolean);}
function xmasIntro(G){const g=xmasGuests(G);const A=[
  XN("On the morning of 24 December a box from Ban Doi Hom School arrives at the camp. Inside: one adult Santa suit, one red hat and one fake white beard","camp_day"),
  ...(g.length?[XN(`${g.join(" ")} heard from Auntie Taew that the Sirichai camp was playing Santa, and dropped by to help`)]:[]),
  XL("fah","happy","Only one suit! Then we fight for it! Winner gets to be Santa!","casual"),
  XL("rin","happy","This suit has a 120-centimetre chest. Only one person here fits it","casual"),
  XN("Everyone turns to look at Coach Daeng at once"),
  {n:"coach",t:"No way! I'm a Muay Thai coach, not some uncle handing out sweets!"},
  XL("mali","happy","But Coach, Santa's big, stern-faced, white-haired… you fit every requirement~","casual"),
  XL("kati","happy","Forty-odd kids are waiting for Santa, Coach. If nobody goes, this year's party has no Santa at all","casual"),
  XN("Coach Daeng is silent for a long time"),
  {n:"coach",t:"…One hour only. Anyone who posts a photo on Facebook runs ten laps of the mountain"},
  XL("ploy","happy","…So what do we wear?","casual"),
  XN("Auntie Taew turns up outside the camp lugging three big bags"),
  XNPC("Auntie Taew","Wear what you've got on to the school, girls, and help Coach Daeng hand out the presents! The bags have Christmas outfits from my niece's costume rental — save them for the camp party tonight. No peeking!"),
  XL("mali","flustered","…That bag's awfully small, Auntie, for six outfits","casual")];
  if(xmasBy(G))A.push(XN("Baiyok has been wrapping presents in front of the camp since dawn. Auntie Taew dragged her in to help"),
    {n:"prod_B",f:"happy",t:"I've wrapped 47 presents. Average 2 minutes 10 seconds each"},
    {n:"prod_B",f:"flustered",t:"…Grandma never did Christmas, so I don't know what face to make. But I've written down that today is the 24th"});
  if(xmasPl(G))A.push(XN("Vector's black van pulls up outside the camp. Pailin gets out with two cardboard crates"),
    {n:"pailin",f:"happy",t:"Vector's sponsor donated two crates of toys. I'm just dropping them off"},
    {n:"pailin",f:"flustered",t:"…Auntie Taew said there's a party tonight. I didn't plan to stay, Ploy. Don't look at me like that"});
  return A;}
/* v1.91.288 (Man): no Santa outfits in front of the kids — the girls go to the school in their own clothes (only Kru Daeng wears the school's Santa suit);
   the Christmas outfits come out at the camp party that night (xmasParty), the city walk and the event bouts */
function xmasOpening(after){playScene(xmasIntro(G),()=>playScene(xmasSchool(),after,{bg:"xmas_school",look:"casual"}),{bg:"camp_day",look:"casual"});}
function xmasParty(G){const S=[XN("That night at camp, Auntie Taew sets up a moo kratha grill in the yard, fairy lights wound round every ring post","camp_night"),
  XNPC("Auntie Taew","Right! Open the bags, girls, go change quickly, the pork's about to burn!"),
  XN("Ten minutes later, everyone comes out in Christmas outfits"),
  XL("fah","happy","This outfit! This red! Fah was born for this outfit!"),
  XL("rin","flustered","It came with antlers… Auntie Taew says the reindeer has to lead the way. I'm not sure that's a compliment"),
  XL("ploy","pout","…The skirt's shorter than I thought. With a bag that small, it figures"),
  XL("mali","happy","Mali's has a hooded cape~ Like Little Red Riding Hood, Christmas version!"),
  XL("kati","flustered","Manager… don't stare so long. I've never worn anything this short"),
  XC("…I haven't even taken the Santa suit off. I've been in it all day. Too late now")];
  if(xmasBy(G))S.push({n:"prod_B",f:"flustered",l:"xmas",t:"Auntie Taew said there was one outfit left over. I put it on… I don't know what face to make anymore"});
  if(xmasPl(G))S.push({n:"pailin",f:"flustered",l:"xmas",t:"I didn't mean to stay, but Auntie Taew locked the van door… and she made me wear this"});
  S.push(XNPC("Auntie Taew","Looking good, everyone! Glasses up — to the Sirichai Santas!"));return S;}
const xmasSchool=()=>[XN("Ban Doi Hom School's hall is decorated with fairy lights and a Christmas tree made of pine branches. Forty-odd kids sit waiting on the floor","xmas_school"),
  XN("Coach Daeng walks in wearing the school's Santa suit, the Sirichai girls behind him carrying sacks of presents. The front row goes completely silent, and one kid starts crying"),
  XC("…Ho ho ho, I… er, Santa's here"),
  XNPC("Teacher Nuch","The kids have written what they want on cards. Call them up one at a time, read the card and pick the matching box. No two presents are the same, so be careful not to mix them up"),
  XL("rin","happy","Forty-two kids, forty-two presents, one hour before lunch… doable","casual")];
const xmasAgain=()=>[XN("Teacher Nuch calls again: the branch school up the mountain wants the Sirichai Santas to hand out presents there too","xmas_school"),
  XC("Ho ho ho… I'm getting used to this. Don't tell anyone")];
const XMAS_TIERS=[{n:"Every Hand Filled",min:250,dust:20,re:5},{n:"Songs from the Kids",min:600,dust:40,re:10},{n:"The First Gloves",min:900,dust:60,re:15}];
const xmasTierOf=sc=>XMAS_TIERS.reduce((t,T,i)=>sc>=T.min?i+1:t,0);
/* v1.91.326 (Man: "this time it's all confusing — what did I get?") — every step names its prize up front, and the result card lists what this round gave */
const XT_REW=["🚶 Unlocks the city-lights walk with the girls","🎄 The girls' Christmas outfits (in-ring outfit + scene art)","🎁 1 free Christmas machine pull"];
function xmasGain(sc){const L=xmasOf(G);if(!L)return null;const k=xmasTierOf(sc),was=L.tier||0,fresh=L.day!==todayStr(),it=[];let dust=0;
  if(k>was){for(let i=was;i<k;i++){dust+=XMAS_TIERS[i].dust;if(XT_REW[i])it.push(XT_REW[i]);}}else if(k)dust=fresh?XMAS_TIERS[k-1].re:0;
  return {k,was,dust,it,fresh,next:XMAS_TIERS[k]||null};}
const XMAS_END=[
  ()=>[XN("The last present reaches a child just as the lunch bell rings. A few got mixed up, but the kids swapped among themselves until everyone had theirs","xmas_school"),
    XN("Coach Daeng's white beard falls on the floor. The whole room bursts out laughing"),
    XC("…Nobody saw that. Nobody saw"),
    XNPC("Teacher Nuch","Thank you so much. Please come again next year — Uncle Chan says he's retiring from being Santa")],
  ()=>[XN("Before you leave, the whole Grade 2 class stands up and sings Jingle Bells in northern dialect, Teacher Nuch's own version. Off-key the whole way through, but nobody wants it to stop"),
    XL("fah","flustered","…Fah's not crying. Dust in her eye. Dust from Coach Daeng's beard","casual"),
    XNPC("Auntie Taew","(calling on the way back) Those Christmas outfits from the party — my niece says you can keep them, dear. Wear them for New Year photos. You can even fight in them!")],
  ()=>[XN("A small boy is still sitting at the back of the room. His card says, in pencil, \"I want boxing gloves so I can fight as good as the Sirichai girls\""),
    XN("There was only one pair of boxing gloves in the pile, and it's already gone to another child"),
    XL("kati","happy","(takes her own training gloves out of her bag) These are mine. I've used them three years… wait, everyone sign them too!","casual"),
    XN("Everyone signs the gloves. Coach Daeng signs biggest of all"),
    XC("Kiddo, when you're bigger, come train at my camp. No fees"),
    XN("The boy hugs the gloves tight, speechless, then runs to tell his mum waiting at the door"),
    XL("rin","flustered","I got one calculation wrong: today didn't count as work","casual")]];
const XMAS_SHORT=["Every child got a present. The kids run back to class hugging their boxes","The kids sing the Sirichai Santas off once more, off-key as ever","Every child got the right present. Teacher Nuch keeps thanking everyone until she forgets her lunch break"];
/* the walk under the city lights — one girl, two lines */
const XMAS_WALK={kati:[["happy","I've never come to see the Christmas lights in town before. I thought it was a city-people thing… but it's pretty"],["flustered","Manager… next year, can we come again? You don't have to dress as Santa"]],
  mali:[["happy","The Christmas tree's bigger than Mali's house~ Take a photo for me, get the whole tree in"],["flustered","…You don't have to get the whole tree. Just make sure the Manager's in the photo too"]],
  rin:[["happy","There are about thirty thousand lights on this street. I couldn't count them all because people kept walking in front"],["flustered","…I mean I couldn't finish counting because I kept looking at you. That's a flaw in the data collection method, nothing else"]],
  ploy:[["happy","There are no light streets like this in Korat… I'm not used to crowds"],["flustered","But walking next to you, I'm not looking at anyone else"]],
  fah:[["pout","It's freezing! Why doesn't the Santa outfit have long sleeves!"],["flustered","…Then I'm borrowing your arm instead of a sleeve. No complaints"]],
  prod_B:[["happy","I counted two hundred and ten people smiling on this street"],["flustered","…Two hundred and eleven. I forgot to count myself"]],
  pailin:[["happy","I didn't open my tablet once today. First time all year"],["flustered","Today's data, I'll just remember myself"]]};
/* v1.91.329 (Man): Baiyok and Pailin walk the lights (and cheer, give a finale gift) only once their relationship is open — met alone is not enough. An outfit already earned keeps her. */
const xmasRel=(G,id)=>!!(G.F[id]&&G.F[id].met&&((typeof xlOn==="function"&&xlOn(G,id))||inCamp(G,id)||((xmasOf(G)||{}).dp||{})[id]));
const xmasWalkers=G=>[...XMAS_GIRLS.filter(id=>G.F[id]&&(G.F[id].met||inCamp(G,id))), /* v1.91.303 (Man): only girls you have met walk with you (and cheer in the gift game) */...["prod_B","pailin"].filter(id=>xmasRel(G,id))];
/* v1.91.319 (Man): "after the walk, what then? so little story, and it drops you on the home screen" — each walk is now a short scene with a choice of where to go (everyone has a favourite spot), the first walk with each girl gives closeness + ✦30, walking with everyone gives a free Christmas pull, and the walk ends back on the event page */
const XW_SPOTS=[["tree","🎄 The giant Christmas tree outside the mall"],["cocoa","☕ The hot cocoa stall by the moat"],["bridge","🌉 Nawarat Bridge, lights on the Ping"]];
const XW_FAV={kati:"cocoa",mali:"tree",rin:"bridge",ploy:"bridge",fah:"cocoa",prod_B:"tree",pailin:"bridge"};
const XW_RE={
 kati:{tree:[["happy","It's as tall as two camp roofs! Let me stand here a moment. I want to remember it."]],
  cocoa:[["happy","So warm… I hardly ever just sit like this. Normally I'd be running laps round the camp by now."],["flustered","Can we sit a little longer tonight, manager?"]],
  bridge:[["happy","The lights on the Ping look like golden skipping ropes… I'm thinking about training again. Sorry."]]},
 mali:{tree:[["happy","Take Mali's picture~ This angle, bend your knees a bit… oh no, the manager cut Mali's head off again!"],["flustered","…but this blurry one is Mali's favourite."]],
  cocoa:[["happy","Cocoa with five marshmallows~ Mali counted. The manager's got four — not fair!"]],
  bridge:[["flustered","The river wind is so cold… can Mali walk a little closer~? Just to block the wind."]]},
 rin:{tree:[["happy","The baubles come in three colours. Twelve more red than gold… I like that they're uneven."]],
  cocoa:[["happy","Sixty-five baht a cup. Three times the cost price… I'm ordering a second one anyway."]],
  bridge:[["happy","The lights on the bridge and the lights in the water come out exactly even. I like things balanced like that."],["flustered","…Two of us standing here. Two of us in the water too."]]},
 ploy:{tree:[["happy","Too many people taking photos. This corner is fine… I can only see half the tree, but I can see all of you."]],
  cocoa:[["happy","I don't do sweet… that cup's yours. Just one sip."]],
  bridge:[["happy","Quiet here. Just the water."],["flustered","In Korat I used to sit by the Lam Takhong… this feels the same, except someone is sitting next to me."]]},
 fah:{tree:[["happy","Fah's climbing up to touch the star on top! …Kidding. The guard is looking. Go, go!"]],
  cocoa:[["happy","Hot! Hot! But so good! Fah wants the biggest cup — manager's paying!"],["flustered","…Cold hands? You can hold the cup with me. Fah's not being nice, the cup's just big."]],
  bridge:[["pout","River wind! It's even colder! Why did you bring me here!"]]},
 prod_B:{tree:[["happy","The lights on this tree blink every seven seconds. I've counted thirty rounds."],["flustered","…I usually count because I can't settle. Tonight I'm counting because I don't want it to end."]],
  cocoa:[["happy","Grandma puts a pinch of salt in her cocoa every New Year. This place doesn't… but drinking it with you, it's just as good."]],
  bridge:[["happy","The bridge rail has forty-eight posts. I'll count them on the way back too, if you're not in a hurry."]]},
 pailin:{tree:[["happy","About twelve metres tall. That's by eye, not measured… tonight I'm going on feeling."]],
  cocoa:[["happy","Ploy likes it unsweetened. I like it as sweet as it gets. Don't tell anyone."]],
  bridge:[["happy","The Ping is flowing slower than usual tonight. Or maybe I'm the one walking slower."],["flustered","You don't have to answer. I already know."]]}};
const XW_DUST=30,XW_BOND=4,XW_FAVB=3;
function xmasWalkScene(id){const L=xmasOf(G),first=!(L&&L.walk[id]),W=XMAS_WALK[id],nm=G.F[id]?G.F[id].name:"";
  const pick=sp=>({t:XW_SPOTS.find(x=>x[0]===sp)[1],fx:G=>{const L=xmasOf(G);if(!L)return;const fav=XW_FAV[id]===sp;if(first){add(G,id,"bond",XW_BOND+(fav?XW_FAVB:0));G.dust=(G.dust||0)+XW_DUST;}else if(fav&&!(L.wfav||{})[id]){L.wfav=L.wfav||{};L.wfav[id]=1;add(G,id,"bond",XW_FAVB);}L.walk[id]=1;save();},
    then:[...XW_RE[id][sp].map(([f,t])=>({n:id,f,l:"xmas",t})),{n:id,f:W[1][0],l:"xmas",t:W[1][1]},
      ...(XW_FAV[id]===sp?[{n:"nar",t:"Looks like this is a favourite spot of "+nm}]:[]),
      ...(first?[{n:"nar",t:"Bond with "+nm+" went up · ✦ "+XW_DUST}]:[])]});
  return [XN("That evening the streets of Chiang Mai are lit from end to end, and a cold wind blows down from the mountains","xmas_lights"),{n:id,f:W[0][0],l:"xmas",t:W[0][1]},
    {n:"nar",t:"Where will you take "+nm+"?"},{choice:XW_SPOTS.map(([k])=>pick(k))}];}
const xmasTaniScene=()=>[XN("Late at night, a red Santa hat sits on the shrine by the banana grove. Nobody remembers putting it there","night"),
  XNPC("Nang Tani","I could hear the children singing all the way out here… Next year, could I have a card too? Nobody has ever written me a letter asking for anything","tani_xmas"),
  XN("The next morning every banana by the shrine ripens at once")];
/* v1.91.326 (Man): no shrine yet? she still drops by once in the festival — a stranger under the banana leaves for a new camp,
   a few shy words for a camp that has met her (the shrine scene above still plays later if the shrine goes up in time) */
const xmasTaniPeek=G=>G.gh&&G.gh.on?[XN("Late at night, a red Santa hat hangs from a banana stalk beside the camp. Nobody remembers hanging it there.","night"),
  XNPC("Nang Tani","Those children sang loud enough to reach all the way here… I wasn't eavesdropping. I was just passing by.","tani_xmas"),
  XNPC("Nang Tani","Someone left this hat lying around. I'm only trying it on… don't stare.","tani_xmas"),
  XN("A cold wind passes, the banana leaves sway, and the spot is empty again, with only a faint scent of incense. With a shrine for her, she might stay to talk longer.")]
 :[XN("That night, walking back into camp, you hear a faint bell from the banana grove behind the camp.","night"),
  XN("Under the banana leaves stands a long-haired woman in a Santa hat. She looks your way and smiles."),
  XNPC("Woman in the banana grove","The children sang so sweetly today… thank them for me.","tani_xmas"),
  XN("You blink, and there's only a red hat hanging from a banana stalk."),
  {n:"coach",l:"xmas",t:"Why're you staring at the banana grove? …Best keep clear of it at night."}];

/* ---------- mini-game: hand each kid the gift on their card ---------- */
const XG_ITEMS=[["🧸","Teddy bear"],["🚗","RC car"],["🥊","Boxing gloves"],["🖍","Crayons"],["⚽","Ball"],["📚","Storybook"],["🪁","Kite"],["🎸","Toy guitar"],["🦖","Dinosaur"]];
const XG_KIDS=["Tonkhao, Grade 1","Praewa, Grade 2","Boss, Grade 3","Baitoey, Grade 1","Guy, Grade 4","Muk, Grade 2","Keng, Grade 5","Namwan, Grade 3","Pan, Grade 6","Ob-un, Grade 1","Jedi, Grade 4","Khaohom, Grade 2","Itim, Grade 3","Phupha, Grade 5"];
const XG_CHEER={kati:"Great job! Almost there!",mali:"They're smiling~ Keep going!",rin:"Hit rate's very high right now. Keep it up",ploy:"…Good. Next",fah:"Combo! Fah told you we're good!",prod_B:"I'm counting. That's a streak",pailin:"Very good data"};
const XG={st:null,
  start(done,o){const L=xmasOf(G);this.st={hard:!!(o&&o.hard),t0:0,left:60,score:0,combo:0,best:0,served:0,miss:0,kid:null,done,over:false,cheer:null,cheerT:0,tick:null};
    let el=document.getElementById("xmg");if(!el){el=document.createElement("div");el.id="xmg";el.className="xmg";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-xg]");if(!b)return;const v=b.dataset.xg;if(v==="go")this.begin();else if(v==="end")this.finish();else this.pick(+v);};
    this.draw();try{AU.startMusic&&AU.startMusic("xmas");}catch(e){}},
  begin(){const S=this.st;S.t0=performance.now();S.phase="live";this.next();S.tick=setInterval(()=>this.step(),100);this.draw();},
  boxesFor(t){return this.st&&this.st.hard?6:t<20?3:t<40?4:5;}, /* Man (3 Dec 2026): easier — five boxes at the end, kids wait longer, picture wishes until 45 s, tiers 250/600/900 */
  next(){const S=this.st,el=performance.now()-S.t0,t=el/1000,n=this.boxesFor(t),want=Math.floor(Math.random()*XG_ITEMS.length);
    const pool=XG_ITEMS.map((_,i)=>i).filter(i=>i!==want).sort(()=>Math.random()-.5).slice(0,n-1);pool.splice(Math.floor(Math.random()*n),0,want);
    S.kid={name:XG_KIDS[Math.floor(Math.random()*XG_KIDS.length)],want,boxes:pool,text:S.hard||t>=45,pat:S.hard?Math.max(2,3.4-t*.025):Math.max(3.6,6.5-t*.04),born:performance.now(),mood:""};},
  step(){const S=this.st;if(!S||S.over)return;const now=performance.now();S.left=Math.max(0,60-(now-S.t0)/1000);
    if(S.kid&&(now-S.kid.born)/1000>S.kid.pat){S.miss++;S.combo=0;AU.sfx("miss");this.next();}
    if(S.cheer&&now>S.cheerT)S.cheer=null;
    if(S.left<=0){this.end();return;}this.tick();},
  /* every 100 ms only the clock and the kid's patience bar change — the rest is rebuilt when the kid, score or cheer changes,
     so the enter animations play once instead of restarting ten times a second */
  tick(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;const key=(S.kid?S.kid.born+S.kid.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    if(key!==S.key){S.key=key;this.draw();return;}const K=S.kid;
    const c=el.querySelector(".xmg-clock");if(c)c.textContent="⏱ "+Math.ceil(S.left);
    const b=el.querySelector(".xmg-pat");if(b&&K)b.style.setProperty("--v",Math.round(Math.max(0,1-(performance.now()-K.born)/1000/K.pat)*100)+"%");},
  pick(i){const S=this.st;if(!S||S.over||!S.kid)return;const K=S.kid,now=performance.now();
    if(K.boxes[i]===K.want){const pf=Math.max(0,1-(now-K.born)/1000/K.pat);S.combo++;S.best=Math.max(S.best,S.combo);S.served++;
      S.score+=10+Math.min(S.combo,S.hard?20:10)*2+Math.floor(pf*10);AU.sfx(S.combo%5===0?"level":"ui");
      if(S.combo%5===0){const C=xmasWalkers(G).filter(id=>XG_CHEER[id]);const id=C[Math.floor(Math.random()*C.length)]||"kati";S.cheer={id,t:XG_CHEER[id]};S.cheerT=now+1800;}
      this.next();}
    else{S.combo=0;S.score=Math.max(0,S.score-(S.hard?15:5));K.born-=1000;AU.sfx("miss");K.mood="wrong";setTimeout(()=>{if(S.kid===K)K.mood="";},300);}
    this.draw();},
  end(){const S=this.st;S.over=true;clearInterval(S.tick);S.kid=null;this.draw();},
  finish(){const S=this.st;const el=document.getElementById("xmg");if(el)el.remove();this.st=null;try{AU.startMusic("hub");}catch(e){}if(S&&S.done)S.done(S);},
  draw(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;
    if(!S.phase&&S.hard){el.innerHTML=xhIntroHTML();return;}
    if(S.over&&S.hard){el.innerHTML=xhOverHTML(S);return;}
    if(!S.phase){el.innerHTML=`<div class="xmg-card px"><h2>🎁 Gift Hand-out</h2><p>Children come up one at a time with a card showing what they want. Tap the matching box as fast as you can.</p>
      <ul class="xmg-rules"><li>Matches in a row build a combo, and the score shoots up</li><li>Kids can't wait long; too slow and they sulk off</li><li>Near the end the cards are words; you'll have to read them</li><li>60 seconds</li></ul>
      <div class="xmg-tiers">${XMAS_TIERS.map((t,i)=>{const got=((xmasOf(G)||{}).tier||0)>i;return `<div class="${got?"got":""}"><b>${t.min}+ · ${t.n}</b><span>${got?`Got it ✓ · replay on a new day ✦${t.re}`:`✦${t.dust}${XT_REW[i]?" · "+XT_REW[i]:""}`}</span></div>`;}).join("")}</div>
      <button class="btn primary big" data-xg="go">Start handing out! ▸</button></div>`;return;}
    if(S.over){const k=xmasTierOf(S.score),T=XMAS_TIERS[k-1];
      el.innerHTML=`<div class="xmg-card px"><h2>${T?`🎄 ${T.n}`:"Not everyone got a present…"}</h2><p class="xmg-big num">${S.score}</p>
       <p class="meta">Right presents ${S.served} · best combo ${S.best} · kids who sulked ${S.miss}</p>${T?"":`<p class="meta">You need ${XMAS_TIERS[0].min} points or more · This round doesn't count, try again</p>`}
       ${(()=>{const R=xmasGain(S.score);if(!R||!T)return "";const got=[...(R.dust?[`✦ Stardust ${R.dust}`]:[]),...R.it];
         return `<div class="xmg-rew"><b>You got</b>${got.length?got.map(x=>`<div>${x}</div>`).join(""):`<div class="meta">${R.fresh?"—":"You've had today's stardust. Come back tomorrow to hand out more."}</div>`}
          ${R.next?`<small>${R.next.min-S.score} more points to “${R.next.n}” → ${XT_REW[R.k]||"✦"+R.next.dust}</small>`:""}</div>`;})()}
       <button class="btn primary big" data-xg="end">Continue ▸</button></div>`;return;}
    const K=S.kid,fr=K?Math.max(0,1-(performance.now()-K.born)/1000/K.pat):0,[ic,nm]=K?XG_ITEMS[K.want]:["",""];
    S.key=(K?K.born+K.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    el.innerHTML=`<div class="xmg-top"><span class="num xmg-clock">⏱ ${Math.ceil(S.left)}</span><b class="num">${S.score}</b><span class="xmg-combo${S.combo>=5?" hot":""}">Combo ×${S.combo}</span></div>
     ${K?`<div class="xmg-kid ${K.mood}"><small>${esc(K.name)}</small><div class="xmg-wish">${K.text?`<b class="xmg-txt">${nm}</b>`:`<span class="xmg-ic">${ic}</span><b>${nm}</b>`}</div><i class="xmg-pat" style="--v:${Math.round(fr*100)}%"></i></div>`:""}
     ${S.cheer?`<div class="xmg-cheer"><img src="${faceSrc(S.cheer.id,"happy","casual")}" alt=""><span>${esc(S.cheer.t)}</span></div>`:""}
     <div class="xmg-boxes n${K?K.boxes.length:0}">${K?K.boxes.map((b,i)=>`<button data-xg="${i}" aria-label="${XG_ITEMS[b][1]}"><span class="xmg-bow"></span><span class="xmg-ic">${XG_ITEMS[b][0]}</span></button>`).join(""):""}</div>`;}};

/* ---------- flow ---------- */
function xmasRun(){const L=xmasOf(G);if(!L||!xmasCan(G))return;UI.modal=null;
  const go=()=>XG.start(S=>xmasResult(S));
  if(!L.intro)xmasOpening(()=>{L.intro=1;save();go();});
  else playScene(xmasAgain(),go,{bg:"xmas_school",look:"casual"});}
function xmasResult(S){const L=xmasOf(G);if(!L)return;const k=xmasTierOf(S.score);
  if(!k){render();toast("Not every kid got a present. Try again — this round doesn't count");return;}
  const gw=xgangOpen(),fresh=L.day!==todayStr();if(fresh)L.gdays=xgDays(L)+1;L.runs++;L.day=todayStr();L.best=Math.max(L.best,S.score);if(fresh)xpAdd(G,Math.min(300,Math.floor(S.score/10)),"Hand out presents");const was=L.tier;let dust=0;const msg=[];
  if(k>was){for(let i=was;i<k;i++)dust+=XMAS_TIERS[i].dust;L.tier=k;
    if(k>=3&&was<3){G.xmasFree=(G.xmasFree||0)+1;msg.push("1 free Christmas box pull");}}
  else dust=fresh?XMAS_TIERS[k-1].re:0;
  if(Math.max(k,L.tier||0)>=2&&!L.dress){L.dress=1;L.dressNew=1;msg.push("Christmas outfits");xmasNewLook(xmasWalkers(G).filter(id=>!(L.dp||{})[id]));}
  if(!gw&&xgangOpen())msg.push("🎅 The fake Santa round-up is open!");
  G.dust=(G.dust||0)+dust;save();
  const tail0=()=>{if(!gw&&xgangOpen())toast("🎅 The fake Santa round-up is open!");
    if(xmasTani(G)&&!L.tani){L.tani=1;save();playScene(xmasTaniScene(),rest,{bg:"night",look:"xmas"});return;}
    if(!xmasTani(G)&&!L.taniPeek&&L.runs>=2){L.taniPeek=1;save();playScene(xmasTaniPeek(G),rest,{bg:"night",look:"xmas"});return;}
    rest();};
  const rest=()=>{
    if(L.dressNew){L.dressNew=0;save();UI.modal={type:"xdress",next:k>=3};render();return;}
    if(k>=3){UI.modal={type:"xmaswalk"};}render();};
  const tail=()=>{if(!L.party){L.party=1;save();playScene(xmasParty(G),tail0,{bg:"camp_night",look:"xmas"});}else tail0();};
  if(k>was){const steps=[];for(let i=Math.max(0,was);i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,tail,{bg:"xmas_school",look:"casual"});}
  else playScene([XN(XMAS_SHORT[k-1],"xmas_school")],tail,{bg:"xmas_school",look:"casual"});}
function xmasWalkHTML(){const L=xmasOf(G);if(!L)return "";const W=xmasWalkers(G);
  const left=W.filter(id=>!L.walk[id]).length;
  return `<h2>🎄 A walk under the city lights</h2><p class="meta">Tonight every street in town is strung with lights. Who will you ask along?</p>
   <ul class="xwrew"><li>💗 First walk with each girl: closeness up + ✦ ${XW_DUST}</li><li>📍 Everyone has a favourite spot — take her there for extra closeness</li><li>🎄 Walk with everyone: one free Christmas pull ${L.wall?" · got it ✓":left?` · ${left} fighters in camp`:""}</li></ul>
   ${L.dress?"":`<p class="xwdp">🎄 Walk ${XW_NEED} days (once a day) with someone to earn her Christmas outfit</p>`}
   <div class="xmw">${W.map(id=>{const n=Math.min(XW_NEED,(L.wn||{})[id]||0),dd=xmasDressed(id),tdy=(L.wd||{})[id]===todayStr();
     return `<button class="px" data-act="xmaswalk" data-v="${id}">${`<img src="${faceSrc(id,"happy","xmas")}" alt="">`}<b>${esc(G.F[id].name)}</b>${L.dress?(L.walk[id]?"<small class=\"meta\">Already walked</small>":""):dd?"<small class=\"goldt\">Outfit unlocked ✓</small>":`<small class="${tdy?"meta":"goldt"}">Dates ${n}/${XW_NEED}${tdy?" · walked today":""}</small>`}</button>`;}).join("")}</div>`;}
/* v1.91.318 (Man): unlocking the girls' Christmas outfits gets its own popup that says where to change them (a toast was easy to miss) */
function xDressHTML(){const L=xmasOf(G);if(!L)return "";const one=UI.modal&&UI.modal.one,ids=one?[one]:xmasWalkers(G).slice(0,7);
  if(one){const f=G.F[one],ring=LOY_SP.includes(one);return `<h2>🎄 Christmas outfit unlocked: ${esc(f.name)}!</h2><div class="xdr"><img src="${faceSrc(one,"happy","xmas")}" alt="${esc(f.name)}"></div>
   <p>You walked the lights together for ${XW_NEED} days</p><ul class="xwrew">${ring?`<li>🥊 <b>In-ring fight outfit</b> · ${esc(f.name)}'s profile › “Outfit” tab › Christmas Santa outfit ${f.camp==="player"?"":` <small class="meta">(wearable once she's in your camp)</small>`}</li>`:""}
    <li>🖼 <b>Scene and profile art</b> · the “Christmas” button under the profile picture</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall" data-v="${one}">Wear it now</button><button class="btn ghost" data-act="xdressok">Later</button></div>`;}
  const go=ids.find(id=>G.F[id].camp==="player"&&LOY_SP.includes(id))||ids.find(id=>G.F[id].camp==="player")||ids[0];
  return `<h2>🎄 The girls' Christmas outfits are unlocked!</h2><div class="xdr">${ids.map(id=>`<img src="${faceSrc(id,"happy","xmas")}" alt="${esc(G.F[id].name)}">`).join("")}</div>
   <p>Unlocked for everyone at once. Two ways to wear it:</p>
   <ul class="xwrew"><li>🥊 <b>In-ring fight outfit</b> · Fighters › tap a fighter › “Outfit” tab › Christmas Santa outfit <small class="meta">(Kati, Mali, Rin, Ploy and Fah, while in your camp)</small></li>
    <li>🖼 <b>Scene and profile art</b> · the “Christmas” button under the profile picture</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall">Dress everyone now</button><button class="btn" data-act="xdressgo" data-v="${go}">Choose one by one</button><button class="btn ghost" data-act="xdressok">Later</button></div>`;}
Object.assign(ACT,{
  evxmas:()=>xmasRun(),
  xdressgo:d=>{const id=d.v,f=G.F[id];UI.tab="people";ACT.fighter({id,v:f&&f.camp==="player"&&f.canon&&KIT_MASK[id]?"look":undefined});ACT.plook({v:"xmas"});},
  xdressall:d=>{let n=0;for(const id of (d&&d.v?[d.v]:xmasWalkers(G))){const f=G.F[id];if(!f||!xmasDressed(id))continue;let did=0;
      if(f.camp==="player"&&LOY_SP.includes(id)&&outfitOk(G,f,"xmas")){f.outfit="xmas";did=1;}
      if(f.canon||(f.camp==="player"&&CHAMP_IDS.includes(id))||id==="prod_B"||id==="pailin"){G.pLook=G.pLook||{};G.pLook[id]="xmas";did=1;}if(id==="prod_B"||id==="pailin"){xlOutOf(id);G.xlOut[id]="xmas";}if(did&&G.newLook)delete G.newLook[id];n+=did;}
    save();toast(`🎄 Christmas outfits on: ${n} dressed · change back in their profile`);ACT.xdressok();},
  xdressok:()=>{const M=UI.modal||{},nx=M.next;UI.modal=nx?{type:"xmaswalk"}:null;if(M.one){xopenHub();return;}render();},
  xmasintro:()=>{UI.modal=null;xmasOpening(()=>render());},
  xmasend:d=>{const k=+d.v;UI.modal=null;const steps=[];for(let i=0;i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,()=>render(),{bg:"xmas_school",look:"casual"});},
  xmasparty:()=>{UI.modal=null;playScene(xmasParty(G),()=>render(),{bg:"camp_night",look:"xmas"});},
  xmaswalkopen:()=>{UI.modal={type:"xmaswalk"};render();},
  xmaswalk:d=>{const L=xmasOf(G);if(!L||!XMAS_WALK[d.v]||!G.F[d.v])return;UI.modal=null;playScene(xmasWalkScene(d.v),()=>{
    {const id=d.v,td=todayStr();L.wd=L.wd||{};L.wn=L.wn||{};if(L.wd[id]!==td){L.wd[id]=td;L.wn[id]=(L.wn[id]||0)+1;}
     if(!xmasDressed(id)&&L.wn[id]>=XW_NEED){L.dp=L.dp||{};L.dp[id]=1;xmasNewLook([id]);save();UI.modal={type:"xdress",one:id};render();return;}save();}
    if(!L.wall&&xmasWalkers(G).every(id=>L.walk[id])){L.wall=1;G.xmasFree=(G.xmasFree||0)+1;save();toast("🎄 You walked with everyone! One free Christmas pull");}
    xopenHub();},{bg:"xmas_lights",look:"xmas"});}});

/* ---------- the Christmas gacha machine (xg:1) — 20 Dec – 4 Jan, cards stay in the album for good ---------- */
const XG_COST=30,XG_PITY=10,XG_HINT="From the Christmas box (festival only, 4 Dec – 4 Jan)";
const XT=(n,f,t)=>({n,f,l:"xmas",t}),XNa=t=>({n:"nar",t}),XB=(f,t)=>({n:"prod_B",f,l:"xmas",t}),XPl=(f,t)=>({n:"pailin",f,l:"xmas",t});
Object.assign(CARDS,{
 xg_kati_r:{c:"kati",r:"R",xg:1,t:"Wrapped Like Hand Wraps",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("That night's party has a gift-swap draw. Kati finishes wrapping hers first: layer after layer of paper wound round the box, tight as a drum"),
  XT("kati","happy","I wrapped it like hand wraps before a fight. Three times round the wrist, twice over the knuckles, crossed in the middle. It's not coming off!"),
  XNa("Ten minutes later Coach Daeng, who drew that box, is trying to open it with his teeth"),
  XT("kati","flustered","…Manager, could you find Coach a box cutter? It's a little tight")]},
 xg_mali_r:{c:"mali",r:"R",xg:1,t:"Luk Thung Jingle Bells",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Auntie Taew's Bluetooth speaker plays Jingle Bells. Mali listens for two lines, then grabs the karaoke mic"),
  XT("mali","happy","This line needs a luk thung slide~ Jingle bells, jingle bells, oh-oh-oh-oi~"),
  XNa("The whole camp sings along. Auntie Taew laughs so hard she has to sit down by the grill"),
  XT("mali","flustered","Manager, if anyone recorded that, please tell them not to send it to Mali's mum. She'll post it in the village LINE group")]},
 xg_rin_r:{c:"rin",r:"R",xg:1,t:"Santa Has to Be a Team",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("The party's winding down. Rin sits doing sums at a table covered in scraps of wrapping paper. The reindeer antlers on her head wobble every time she presses the calculator"),
  XT("rin","happy","About two billion kids in the world, one night. Santa would have to hand out over twenty thousand presents a second"),
  XT("rin","happy","Only one conclusion: Santa can't do it alone. It has to be a team"),
  XT("rin","flustered","…Just like our camp. That's not me being sentimental. It's a mathematical conclusion")]},
 xg_ploy_r:{c:"ploy",r:"R",xg:1,t:"A Hat and Two Braids",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Ploy's Santa hat falls off every time she leans in for the pork, because her two braids are heavier than the hat"),
  XT("ploy","pout","…This hat wasn't made for people with long hair"),
  XNa("Auntie Taew comes up behind her, takes two red hairpins from her shirt pocket and pins the hat to both braids"),
  XT("ploy","flustered","…Thank you, Auntie. Mum in Korat used to pin it like this too")]},
 xg_fah_r:{c:"fah",r:"R",xg:1,t:"Santa's High Kick",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Someone dares Santa to show off some Muay Thai mid-party. Fah is on her feet at once"),
  XT("fah","happy","Watch closely! The Santa edition neck kick!"),
  XNa("Fah's Santa hat flies up and lands right on top of the pine in front of the camp, as if planned. The whole camp applauds"),
  XT("fah","flustered","…On purpose! Fah kicked the hat up next to the star on purpose! Who said she hit it with her elbow by mistake!")]},
 xg_coach_r:{c:"coach",r:"R",xg:1,face:"coach_xmas_face",t:"The Spare Beard",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Back at camp that evening, Coach Daeng folds the Santa suit into its box, but the fake white beard isn't in the box"),
  {n:"coach",t:"The beard? I threw it out. Who'd keep a silly thing like that"},
  XNa("When Coach Daeng digs for a lighter for the mosquito coil, a fluffy tuft of white pokes out of his shirt pocket"),
  {n:"coach",t:"…In case of next year. Uncle Chan's back still isn't better. Not that I like it"}]},
 xg_kati_sr:{c:"kati",r:"SR",xg:1,t:"The Red Sack Under the Bed",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Before the party you walk past Kati's room. The door's ajar, and a big red cloth sack is poking out of the wooden chest under her bed"),
  XT("kati","flustered","Ah! Manager! Don't look yet! …Fine, come in. But don't tell anyone"),
  XT("kati","happy","I saved a little of my fight money every month to buy presents for everyone in camp. Knitted gloves for Ploy — I knitted them myself. A new notebook for Rin. Pink hand wraps for Fah…"),
  XT("kati","flustered","And this Santa hat I sewed myself, for Coach Daeng, because the school's suit has to go back… but it's a bit lopsided"),
  {choice:[{t:"\"Wonky like that, he'll love it\"",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","Really? Then I won't unpick it. So Coach knows I really made it myself")]},
   {t:"Help Kati wrap the rest",fx:G=>add(G,"kati","bond",2),then:[XNa("You and Kati sit on the floor wrapping until nearly 8 p.m. She ties the ribbons so tight every one has to be cut with scissors")]}]},
  XT("kati","flustered","…And the Manager's is at the bottom of the sack. No feeling around for it!")]},
 xg_mali_sr:{c:"mali",r:"SR",xg:1,t:"A Thousand Paper Birds",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("It's late, the party long over. Mali still sits cross-legged on the mat in front of the camp, folding one paper bird after another"),
  XT("mali","happy","At the school today Mali taught the kids to fold birds. I got so into it I couldn't stop~"),
  XT("mali","pout","When I was little Mum said if you fold a thousand you get one wish. Mali never finished — I always had to help Mum string garlands to sell first"),
  {choice:[{t:"Sit down and help Mali fold",fx:G=>add(G,"mali","bond",3),then:[XNa("You fold thirty wonky birds. Mali puts every one of them in the jar with hers. She doesn't throw out a single one")]},
   {t:"Ask what she'll wish for this year",fx:G=>add(G,"mali","bond",2),then:[XT("mali","flustered","It's a secret~ All I can say is it's about Mum's new house in Chaiya… and one more thing. No asking")]}]},
  XT("mali","flustered","Manager, tonight Mali got more presents than anyone. No idea why")]},
 xg_rin_sr:{c:"rin",r:"SR",xg:1,t:"The Card She Didn't Calculate",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("While everyone fights over the moo kratha, Rin stands under the fairy lights in a corner of the camp, hugging a handmade card to her chest"),
  XT("rin","flustered","…This afternoon the kids at the school made cards for Coach Daeng. I tried too. It came out asymmetrical. Nobody should see it"),
  XT("rin","happy","But statistically, people keep handmade cards about three times longer than shop-bought ones. So I… made you one"),
  {choice:[{t:"Open it right in front of Rin",fx:G=>add(G,"rin","bond",3),then:[XNa("Inside, in careful handwriting: \"Thank you for never asking why I'm always doing sums.\" Rin turns away so fast the antlers on her head wobble")]},
   {t:"Keep it to open alone later",fx:G=>add(G,"rin","bond",2),then:[XT("rin","happy","…The right choice. Then I don't have to watch your face while you read it")]}]},
  XT("rin","flustered","I won't log this card in my work schedule")]},
 xg_ploy_sr:{c:"ploy",r:"SR",xg:1,t:"Christmas in Korat",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("Ploy stands in front of the mall's Christmas tree for a long time, holding a hot cocoa she hasn't drunk"),
  XT("ploy","happy","In Korat we never had a Christmas tree, just one string of fairy lights Mum wrapped round the post of the house"),
  XT("ploy","pout","The year Pailin went to Bangkok, half that string stopped working. Nobody fixed it"),
  {choice:[{t:"Buy Ploy a string of fairy lights",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…I'll wrap them round the post outside my room. I don't need a tree")]},
   {t:"Ask Ploy to stay and look at the tree a little longer",fx:G=>add(G,"ploy","bond",2),then:[XNa("Ploy finishes her cocoa without a word, but stands half a step closer to you")]}]},
  XT("ploy","flustered","This year my lights aren't broken anymore")]},
 xg_fah_sr:{c:"fah",r:"SR",xg:1,t:"The Star on the Pine",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Before the party starts, the little pine in front of the camp is already wrapped in lights. Only the star on top is missing. Fah stands, hands on hips, holding a gold paper star"),
  XT("fah","happy","A little wooden ladder, nobody needs to hold it! Fah can do it herself! A tree this short, she could kick the top!"),
  XNa("Fah reaches the top rung, and the wooden ladder starts leaning the same way Fah does"),
  {choice:[{t:"Hold the ladder steady at the bottom",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","Hold it tight! If Fah falls, you catch her! …Not that she wants you to!")]},
   {t:"Lift Fah so she can place the star from the ground",fx:G=>add(G,"fah","bond",2),then:[XT("fah","flustered","Huh!? Wait! …Fine, it's on! Put me down now! Right now!")]}]},
  XT("fah","happy","The star on top is Fah, the lights round the tree are everyone else. That's fair!")]},
 xg_by_sr:{c:"prod_B",r:"SR",xg:1,xlg:1,t:"The 24th in the Notebook",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Baiyok sits on the camp's front steps with her thirteenth notebook open. The page for 24 December is still blank"),
  XB("happy","Every day I write down what I trained and how many times. Today I didn't train. I don't know what to write"),
  XB("flustered","Grandma used to say that on days with nothing to count, you count the people who smiled at you"),
  {choice:[{t:"\"Then count today\"",fx:G=>add(G,"prod_B","bond",3),then:[XB("happy","Forty-two kids, plus Teacher Nuch, plus Auntie Taew, plus everyone in camp… plus you")]},
   {t:"Write one line in her notebook for her",fx:G=>add(G,"prod_B","bond",2),then:[XNa("You write \"Today Baiyok was Santa\". Baiyok reads it and doesn't erase it")]}]},
  XB("flustered","…I won't tear this page out")]},
 xg_pl_sr:{c:"pailin",r:"SR",xg:1,xlg:1,t:"A Gift With No Data",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("Pailin hands you a small box in silver paper. Under the bow, Ploy's name is written in tiny handwriting"),
  XPl("happy","Please give this to Ploy. Don't say who it's from"),
  XPl("flustered","Inside is a string of fairy lights, the same kind Mum used to wrap round the post at our house in Korat… I couldn't find the old kind. There's no data online"),
  {choice:[{t:"\"Better to give it yourself\"",fx:G=>add(G,"pailin","bond",3),then:[XPl("flustered","…Next year. This year I just want it to get there")]},
   {t:"Take the box quietly",fx:G=>add(G,"pailin","bond",2),then:[XNa("Pailin nods once, then walks back to the black van without turning round")]}]},
  XPl("happy","Merry Christmas, manager of Sirichai camp")]},
 xg_team_ssr:{c:"kati",r:"SSR",xg:1,t:"Sirichai Camp's Santas",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("On New Year's Eve everyone sits round the moo kratha in front of the camp again, a red box of names beside them"),
  {n:"coach",l:"xmas",t:"Gift swap draw! No complaining about what you get. I stuck to the 150-baht budget"},
  XT("fah","happy","Fah got Coach Daeng's! …Two rolls of hand wraps. Coach, that's training gear, not a present!"),
  XT("rin","happy","I got Mali's: dried jasmine in a glass jar labelled \"Our camp's scent\" …full marks"),
  XT("ploy","flustered","…Kati's: hand-knitted gloves. The left thumb's a bit longer than the right. I'll wear them every day"),
  XT("mali","happy","Mali got Rin's! A training planner… but every Sunday page says \"day off\"~"),
  XT("kati","flustered","And I got the Manager's… I'm not telling what it is. I'm keeping it"),
  {n:"coach",l:"xmas",t:"Come on, squeeze in, I'll take it… no need to put me in it. My face breaks cameras"},
  XNa("Coach Daeng's phone flash goes off: the first group photo of the Sirichai girls in Santa outfits. Everyone throws up a peace sign, except Ploy, who manages half of one")]}});
Object.assign(CARD_ART,{xg_kati_sr:{f:"sr_xg_kati",at:1},xg_mali_sr:{f:"sr_xg_mali",at:1},xg_rin_sr:{f:"sr_xg_rin",at:1},xg_ploy_sr:{f:"sr_xg_ploy",at:1},xg_fah_sr:{f:"sr_xg_fah",at:2},
 xg_by_sr:{f:"sr_xg_by",at:1},xg_pl_sr:{f:"sr_xg_pl",at:1},xg_team_ssr:{f:"ssr_xg_team",at:8}});
const xmasPool=G=>Object.keys(CARDS).filter(k=>CARDS[k].xg&&cardOpen(G,k));
function xmasPull(G){const free=(G.xmasFree||0)>0;if((!xmasOn()&&!(free&&xmasPlay()))||(!free&&(G.dust||0)<XG_COST))return null;if(free)G.xmasFree--;else G.dust-=XG_COST;
  G.xgPity=(G.xgPity||0)+1;G.xgPulls=(G.xgPulls||0)+1;G.cards=G.cards||{};const pool=xmasPool(G),by=r=>pool.filter(k=>CARDS[k].r===r);
  const x=srand(G,(G.xgPity*191+G.xgPulls*13)|0),pity=G.xgPity>=XG_PITY;let r=pity?"SSR":gbRoll("xmas",x);if(r==="SSR")G.xgPity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}if(!L.length)L=by("R");if(!L.length)L=by("N");const id=L[Math.floor(srand(G,G.xgPulls*97+7)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};}
  res.xmas=1;return res;}
function xmasGachaHTML(){const all=xmasPool(G).length;if(xmasSoon())return `<div class="gacha loyg xmg-box soon"><span><b class="goldt">Christmas box</b> <small>Open 4 Dec to 4 Jan · Christmas cards ${all} cards · save up stardust for it</small></span><button class="btn sm" disabled aria-disabled="true">🔒 Opens 4 Dec</button></div>`;
  if(!xmasOn())return "";const own=xmasPool(G).filter(k=>(G.cards||{})[k]).length,free=G.xmasFree||0;
  return `<div class="gacha loyg xmg-box"><span><b class="goldt">Christmas box</b> <small>Open until 4 Jan only · Christmas cards ${own}/${all} cards · guaranteed SSR in ${Math.max(1,XG_PITY-(G.xgPity||0))} times ${free?` · free pull ${free} times`:""}</small></span><button class="btn sm gold" data-act="gopen" data-v="xmas">🎄 Christmas box ${free?"Free":XG_COST+"✦"}</button></div>`;}

/* ---------- v1.91.288 (Man): the Christmas Day brawl with the Gold Helmet's fake Santas + Tum the reindeer thief ----------
   Both open once the school party is done (L.runs>0). The fake Santas: three bouts in a row from 25 Dec (once a real day),
   one girl per bout, lose and the night ends. Tum: one 2-round bout once a real day for the whole festival. No injuries (ev bouts). */
const xgangFrom=()=>xmasYr()+"-12-25";
/* v1.91.319 (Man): the round-up opens after three days of handing out gifts (the 25th was too late — everyone is busy that day); the 25th still opens it for everyone */
const xgDays=L=>L?(L.gdays!=null?L.gdays:(L.runs||0)):0,xgL=()=>typeof G!=="undefined"&&G?xmasOf(G):null;
/* v1.91.319 (Man): with the gift game replayable, the round-up opens once the gifts reach the top step ("นวมคู่แรก") on at least the second day of handing out gifts — keeps a reason to come back tomorrow; the 25th opens it for everyone */
/* v1.91.474 (Man, 15 Dec): PostHog showed 13 of 17 players hand out gifts on one day only, so the round-up never opened for them — reaching the top step is enough now */
const XG_DAYS=1,xgDaysLeft=()=>Math.max(0,XG_DAYS-xgDays(xgL()));
const xgangOpen=()=>!liveEvOff()&&(evTest()||(((xgL()||{}).tier||0)>=3&&xgDaysLeft()<=0)||todayStr()>=xgangFrom());
const xgNeed=()=>((xgL()||{}).tier||0)>=3?"hand out gifts again tomorrow":"get the gifts to “{t}”".replace("{t}",XMAS_TIERS[2].n);
const xgangReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasPlay()&&xgangOpen();};
const xgangHot=G=>{const L=xmasOf(G);return xgangReady(G)&&L.gday!==todayStr()&&!(L.grun&&!L.grun.done);};
const xtumReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasOn()&&L.tday!==todayStr();};
const xmasHot=G=>{const L=xmasOf(G);if(!L)return false;const t=todayStr();if(L.day===t||L.gday===t)return false; /* Man: the letter stops glowing once you have played something today */return xmasReady(G)||xgangHot(G);};
/* a bout left half-way (app closed mid-fight) never reaches its callback — sweep any leftover event foes before building new ones */
const xmasSweep=G=>{for(const k of Object.keys(G.F))if(/^q_evx/.test(k))delete G.F[k];};
function xmasFoe(G,f,kind,mul,name,sprite,id,lv,tint){const K=QK[kind],target=Math.max(6,thiefBase(G,f)*mul),t=Math.min(19.5,target),rng=mulberry32((G.seed^0x5a7a)+absWeek(G)*31+lv*7);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);
  const o=baseFighter(id,{name,full:name,div:"X",camp:"quest",color:K.color,potential:t+2,a});o.vet=Math.min(12,Math.max(0,target-ovr(a)));
  o.nlsk=QSK.gang.slice(0,lv);o.sprite=sprite;if(tint!=null)o.tintHue=tint;o.kind=kind;o.grp="gang";o.lvl=campLv(G)+lv;o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
const xmasPool2=()=>{const R=roster(G).filter(f=>!f.injury);return R.length?R:roster(G);};
const xSay=(id,f,t)=>G.F[id]&&G.F[id].canon?{n:id,f,l:"xmas",t}:{n:"nar",t:`${G.F[id]?G.F[id].name:""} steps into the ring`};
/* the gang */
/* v1.91.288 (Man): the gang has been beaten before, so they don't call anyone out — they try to blend into the crowd and slip away,
   get spotted and cornered by the old city wall, and only then fight their way out. No ring: the bouts happen on the square itself.
   Man: run it like the Loy Krathong gauntlet he liked — nine helmets in Santa suits, three girls, three bouts each in a row,
   health and stamina only partly back between bouts, the next girl steps in when one falls; score tiers bronze / silver / gold (gold needs the boss). */
const XLAD=["gang1","gang1","gang2","gang2","gang3","gang3","gang4","gang6","gang5"];
const XSANTA={gang1:"Fake Santa, Red Helmet",gang2:"Fake Santa, Black Jacket",gang3:"Fake Santa, Black-and-Red Helmet",gang4:"Silver Helmet Santa",gang6:"Black-and-Gold Helmet Santa",gang5:"Boss Gold Helmet (Golden Santa)"};
const XG_TAUNT={gang1:"I'm just a regular Santa! …Don't believe me? Fine. You'll have to catch me first!",gang2:"This leather jacket under the Santa suit is roasting. Don't make me take it off!",
 gang3:"A lieutenant like me never runs! …That was just walking fast",gang4:"A silver helmet under the Santa hat. I polished it all night for this. Not one punch mark",
 gang6:"To get to the boss you go through his right hand first. A Santa suit doesn't make me any nicer"};
const XG_BOSS_IN=[{n:"nar",t:"His goons sit slumped on the brick ground. Boss Gold Helmet rips off his fake beard and tosses it, clamping the donation box tight under his arm"},
 {n:"npc",who:"Boss Gold Cap",img:"gang5_xmas",t:"Last year I lost to your camp by the river! Tonight I'm not giving up a single box!"}];
const XG_TIERS=[["gold","Gold",1200,60,5000],["silver","Silver",800,40,2000],["bronze","Bronze",400,20,0]];
const xgTier=(sc,boss)=>{for(const T of XG_TIERS)if(sc>=T[2]&&(T[0]!=="gold"||boss))return T;return null;};
const XGANG_REPLY={kati:"That money belongs to the kids at the school! Give it back right now!",mali:"What kind of Santa takes kids' money~? Mali'll deliver your present by elbow",
 rin:"No foundation registration number, no receipts. Three laws broken. Too late to run",ploy:"…That way's a dead end. Don't bother running",fah:"Running again?! Fah'll kick your beard off right here in the square!",
 prod_B:"I've counted what you collected: thirty-two thousand four hundred baht. I'm getting every baht back",pailin:"The data says real Santas don't wear motorbike helmets"};
const XGANG_IN=[{n:"nar",bg:"xmas_gate",t:"Saturday night, the square at Tha Phae Gate is packed with people out to see the lights. Several Santas walk round with red donation boxes labelled \"Help the kids of Ban Doi Hom School\""},
 {n:"npc",who:"Auntie Taew",t:"Wait… Ban Doi Hom School? Teacher Nuch never mentioned anyone collecting for them"},
 {n:"rin",f:"pout",l:"xmas",t:"The middle Santa's hat bulges oddly. Under it is something round and hard… and gold"},
 {n:"nar",t:"That Santa turns and sees you, then quickly turns away, pulls his hat down over his eyes and whispers to the Santa beside him"},
 {n:"npc",who:"Fake Santa",img:"gang5_xmas",t:"(quietly) Sirichai camp…! Split up, act natural, walk slowly, don't run. Just regular Santas. Ho… ho…"},
 {n:"nar",t:"The Santa gang slowly slip into the crowd, boxes clutched tight, but every way out is blocked by people looking at the lights. They back up until they hit the city wall"},
 {n:"npc",who:"Black-and-Gold Helmet Santa",img:"gang4_xmas",t:"Boss! There's a wall behind us! We're trapped!"},
 {n:"npc",who:"Boss Gold Cap",img:"gang5_xmas",t:"…Fine! We're caught anyway! One at a time — whoever breaks through, grab the boxes and run!"},
 {n:"coach",l:"xmas",t:"The crowd's made a circle already, no ring needed. Send three in, three each. When one runs out of gas, the next takes over"}];
/* later nights: the gang tries a new disguise each time, gets spotted again */
const XGANG_RE=[["The fake Santas move to another corner of the square to collect, now wearing sunglasses over their Santa hats","I'm not the boss! I'm Sunglasses Santa! …Damn, they recognised me again! Surround them!"],
 ["The fake Santas' donation box now says \"Help Tha Phae's Stray Cats\", but the one holding it still wears a motorbike helmet under his Santa hat","Cats need to eat too! …Don't look at me like that! Get 'em!"],
 ["The fake Santa gang is back, this time the whole gang dressed as reindeer","Tum said the reindeer costume was the best disguise! …Tum lied to me!"],
 ["It's New Year now, and the fake Santas have switched to god-of-fortune costumes. Same box, fresh coat of gold paint","I changed outfits! I changed festivals! How do you still recognise me?!"]];
const xgangIntro=L=>{if(!L.gtry)return XGANG_IN;const R=XGANG_RE[(L.gtry-1)%XGANG_RE.length];
  return [{n:"nar",bg:"xmas_gate",t:R[0]},{n:"npc",who:"Boss Gold Cap",img:"gang5_xmas",t:R[1]},{n:"coach",l:"xmas",t:"Same three as before. Go"}];};
const XGANG_WIN=[{n:"nar",bg:"xmas_gate",t:"Boss Gold Helmet hits the brick ground. His fake beard flies off and catches on the Christmas tree. The crowd round the square bursts into applause"},
 {n:"npc",who:"Boss Gold Cap",img:"gang5_xmas",t:"The donation boxes… take them! Take them all! But you're not getting my helmet!"},
 {n:"npc",who:"Auntie Taew",t:"I've called Teacher Nuch! All the money's going on school shoes for every kid in the school!"},
 {n:"coach",l:"xmas",t:"…Ho ho ho, this year the Sirichai Santas give out presents twice"}];
const XGANG_LOSE=[{n:"nar",bg:"xmas_gate",t:"The fake Santa gang pushes through the crowd and escapes with the donation boxes into a lane by the wall"},
 {n:"npc",who:"Auntie Taew",t:"Never mind, dear. That money won't even cover his helmet. He'll be back collecting in this square for sure. I'll come lie in wait with you"}];
function xgangHTML(){const L=xmasOf(G);if(!L)return "";const R=L.grun;
  const head=`<h2>🎅 Round Up the Fake Santas · Tha Phae Gate</h2><p class="meta">Three fighters, three fights each in a row. Strength doesn't fully refill between fights; when one loses, the next steps in · The last fight is Boss Gold Helmet (3 rounds) · No injuries · Everyone fights in Santa outfits</p>`;
  const ladder=cur=>`<div class="gl">${XLAD.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}_xmas"></canvas><span><b>${i+1}. ${esc(XSANTA[k])}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"Skipped (previous fighter lost)":i===8?"Boss · 3 rounds":"2 rounds"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=xmasPool2(),P=L.gpick||[],need=Math.min(3,pool.length);
    return head+`<p><b>Choose your fighter order</b> <small class="meta">(${P.length}/${need}) tap fighters in the order they go in</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="xgpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">Your camp has fewer than three fighters, so some will go again (full HP each new turn)</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="xgstart" ${P.length<need?"disabled":""}>Start the round-up</button><button class="btn" data-act="closeModal">Later</button></div>
      <p class="meta">First-time reward for each tier: Bronze ${XG_TIERS[2][2]}+ stardust ✦ ${XG_TIERS[2][3]} · money ${XG_TIERS[1][2]}+ stardust ✦ ${XG_TIERS[1][3]} + ${fmt(XG_TIERS[1][4])} · Gold ${XG_TIERS[0][2]}+ and beat the boss: stardust ✦ ${XG_TIERS[0][3]} + ${fmt(XG_TIERS[0][4])}${L.gbest?` · Best ${L.gbest}`:""}</p>${ladder(-1)}`;}
  if(R.done){const T=xgTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">Total score</p><p class="gsc num">${R.score}</p>${T?`<span class="pill gold">Tier ${T[1]}</span>`:`<span class="pill">No reward tier yet (Bronze ${XG_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}<p class="meta">Best ${L.gbest||0} · Gold needs ${XG_TIERS[0][2]}+ and beat Boss Gold Helmet</p></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgretry">Round them up again</button><button class="btn" data-act="closeModal">Close</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">Score <b class="goldt num">${R.score}</b> · Fighter ${R.slot+1}/3 · Bout ${R.k+1}/9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>HP ${Math.round(R.hp)} · Stamina ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgfight">Take fight ${R.k+1}</button><button class="btn" data-act="xgquit">Call it (keep your score)</button></div>${ladder(R.k)}`;}
/* lines between bouts: the corner story on the first bout, each helmet's first taunt, the hand-over when the next girl steps in, the boss's own entrance */
function xgBanter(L,R,f){const S=[],kind=XLAD[R.k];R.seenK=R.seenK||{};
  if(R.k===0&&R.j===0&&!R.intro){R.intro=1;S.push(...xgangIntro(L));L.gtry=(L.gtry||0)+1;}
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"xmas",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name} steps out of the circle and tags in the next fighter`});
    S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"xmas",t:LOY_IN[f.id]}:{n:"nar",t:`${f.name} steps into the circle`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...XG_BOSS_IN);S.push(XGANG_REPLY[f.id]?xSay(f.id,"angry",XGANG_REPLY[f.id]):{n:"nar",t:`${f.name} doesn't answer, just raises her guard`});}
    else S.push({n:"npc",who:XSANTA[kind],img:QK[kind].sprite+"_xmas",t:XG_TAUNT[kind]});}
  return S;}
function xgFoe(R,f){const kind=XLAD[R.k],id=evGang(G,R.k,f),o=G.F[id];o.sprite=QK[kind].sprite+"_xmas";o.name=o.full=XSANTA[kind];return id;}
function xgNextSlot(L,R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)xgFinish(L,R);}
function xgFinish(L,R){R.done=true;if(L.gpd!==todayStr()){L.gpd=todayStr();xpAdd(G,Math.min(250,Math.floor(R.score/6)),"Round up the fake Santas");} /* joy points once a day; replays stay free */L.gruns=(L.gruns||0)+1;L.gbest=Math.max(L.gbest||0,R.score);R.got=[];L.gtiers=L.gtiers||{};
  const T=xgTier(R.score,R.boss);
  if(T){for(const X of XG_TIERS.slice(XG_TIERS.indexOf(T)))if(!L.gtiers[X[0]]){L.gtiers[X[0]]=1;G.dust=(G.dust||0)+X[3];G.cash+=X[4];G.rep+=X[0]==="gold"?1:.3;
      R.got.push(`Tier ${X[1]} first time: stardust ✦ +${X[3]}${X[4]?` · money +${fmt(X[4])}`:""}`);
      {const d=XG_MED_DEC[X[0]];if(d&&xUnlockDec(d[0],d[1]))R.got.push(`🏮 Camp decor “${CAMP_DECOR[d[0]].items[d[1]].name}”`);}}
    if(!R.got.length&&L.gdd!==todayStr()){L.gdd=todayStr();G.dust=(G.dust||0)+5;R.got.push("First round-up of the day: stardust ✦ +5");}}
  if(R.boss)L.gwin=(L.gwin||0)+1;
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();
  const sc=R.boss?XGANG_WIN:XGANG_LOSE;R.endSeen=0;
  playScene(R.boss&&L.gwin>1?[sc[0],sc[sc.length-1]]:sc,()=>{UI.modal={type:"xmasgang"};render();},{bg:"xmas_gate",look:"xmas"});}
function xgAfter(){const L=xmasOf(G),R=L&&L.grun,F=LASTF;if(!R||!F){UI.modal={type:"xmasgang"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`Won by KO, round ${F.round}`:"Decision win";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="Draw";}else txt=/KO|น็อก/.test(r.type||"")?`Lost by KO, round ${F.round}`:"Lost on points";
  R.log[R.k]={res,pts,txt};R.score+=pts;const f=G.F[R.order[R.slot]];if(f&&f.camp==="player")gainXP(G,f,res==="W"?12:4);
  if(res==="L")xgNextSlot(L,R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20);R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.k>=9)xgFinish(L,R);else if(R.j>=3)xgNextSlot(L,R);}
  save();if(!R.done){UI.modal={type:"xmasgang"};render();}}
/* Tum (green balaclava) and his little brother Tuy (red balaclava, the tougher one — same as Loy Krathong) take turns: one reindeer a night, Man's portraits and sprites */
const XTUM={name:"Tum the Reindeer",img:"thief_xmas",sprite:"thief_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"Late at night, bells jingle behind the camp. A shadow with two antlers is dragging a red sack of presents toward the fence"},
  {n:"npc",who:"Auntie Taew",t:"Tum!! Diving for krathong coins wasn't enough, now you dress up as a reindeer to steal Christmas presents!"},
  {n:"npc",who:"Tum the Reindeer",img:"thief_xmas",t:"Santa has reindeer to pull the sleigh, right?! I'm a reindeer, so I can pull stuff too! Want it back? Come get it!"}],
 re:[["Tum is back again, this time with three more bells tied round his neck","I'm the lead reindeer! The bells show the way, not that I'm coming!"],
  ["Tum stands outside the camp holding a paper sign: \"Reindeer will mind your presents\"","I'm here to help deliver them! Every Santa needs a reindeer!"],
  ["Tum has repainted his red nose with somebody's lipstick","Tonight I'm Rudolph! The real red-nosed reindeer gets the biggest present!"],
  ["Tum turns up in a freshly washed reindeer suit, smelling of fabric softener","Auntie Taew hired me to wash dishes, so I washed them! But after that I was gonna take the sack with me!"]],
 win:[{n:"nar",bg:"camp_night",t:"Tum lands hard on his backside, antlers knocked sideways. The sack rolls back"},
  {n:"npc",who:"Tum the Reindeer",img:"thief_xmas",t:"…I just wanted a present too. Nobody's ever given me one, not one year"},
  {n:"npc",who:"Auntie Taew",t:"Well then! Sit down for moo kratha with us tonight, come help me wash dishes at the stall tomorrow, and then go find yourself a proper job!"}],
 lose:[{n:"nar",bg:"camp_night",t:"Tum leaps the fence. The sack rips on the way and presents scatter down the lane"},
  {n:"npc",who:"Tum the Reindeer",img:"thief_xmas",t:"Hey! Those are mine!! …I'll be back tomorrow!"},{n:"npc",who:"Auntie Taew",t:"We got almost everything back, dear. It's fine"}]};
const XTUY={name:"Tuy the Reindeer",img:"thief2_xmas",sprite:"thief2_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"Tonight the bell behind the camp rings again, but this reindeer wears a red knitted balaclava and stands on the pile of presents, finger to his lips"},
  {n:"npc",who:"Auntie Taew",t:"Tuy, Tum's little brother! His brother gets caught every night, so they've sent the little one again!"},
  {n:"npc",who:"Tuy the Reindeer",img:"thief2_xmas",t:"Shh… brother Tum's soft. A real reindeer is quiet like me. Come and get it back if you're so tough!"}],
 re:[["Tuy is back, this time with a green cloth sack twice the size of his brother's","Brother Tum's sack is too small, so I brought a big one. One trip and done!"],
  ["Tuy creeps in over the roof, the bell at his neck wrapped in cloth so it won't ring","No bells this time! …How did you know?! Oh, the antlers caught the fairy lights"],
  ["Tuy came with brother Tum, but Tum is washing dishes at Auntie Taew's stall and won't join him","Brother Tum's quit! One plate of moo kratha and he went soft! I won't!"]],
 win:[{n:"nar",bg:"camp_night",t:"Tuy falls flat on his back, red balaclava sliding down over his eyes. The sack slips from his hands and rolls back"},
  {n:"npc",who:"Tuy the Reindeer",img:"thief2_xmas",t:"…Fine, fine, I give up. But can I have moo kratha like brother Tum got?"},
  {n:"npc",who:"Auntie Taew",t:"Both brothers! Tomorrow you can both go wash dishes!"}],
 lose:[{n:"nar",bg:"camp_night",t:"Tuy steps off the wall and hops the fence without a sound. Half the sack of presents goes with him"},
  {n:"npc",who:"Tuy the Reindeer",img:"thief2_xmas",t:"Shh… told you I'm not like my brother!"},{n:"npc",who:"Auntie Taew",t:"Never mind, dear. I saw him run toward the market. I'll go collect tomorrow"}]};
XTUM.line={kati:"I wrapped every present in that sack myself! Put it down right now!",mali:"What reindeer has a red nose from drinking~? Give the sack back",rin:"Real reindeer run 80 km an hour. You can't do ten. Don't bother running",
  ploy:"…Take the antlers off first. They'll break",fah:"A fake reindeer! Fah's gonna kick his antlers clean off!",prod_B:"That sack has 14 presents in it. I wrapped them myself. Put it down",pailin:"The camp's front camera got all of it"};
XTUY.line=XTUM.line;
/* nights go Tum, Tuy, Tum, Tuy… — the first visit of each plays the full set-up, later ones a new excuse */
const xthief=L=>(L.tumC||0)%2?XTUY:XTUM;
const xtumPre=L=>{const T=xthief(L),n=Math.floor((L.tumC||0)/2);if(!n)return T.pre;const R=T.re[(n-1)%T.re.length];
  return [{n:"nar",bg:"camp_night",t:R[0]},{n:"npc",who:T.name,img:T.img,t:R[1]}];};
function xtumHTML(){const L=xmasOf(G),T=L?xthief(L):XTUM,tuy=T===XTUY;return `<h2>🦌 Catch ${T.name.split(" ")[0]} the Reindeer</h2><p class="meta">2-round fight, no injuries · Win for EXP, money and stardust ✦ (a little stardust even if you lose) · Scales with the fighter you send ${tuy?" · Tuy is a little stronger than his big brother":""} · Tum and Tuy take turns, one a night, once a day</p>
  <div class="gpick">${xmasPool2().map(f=>`<button class="gpk" data-act="xtumgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">Later</button></div>${L&&L.tumN?`<p class="meta">Fake reindeer caught: ${L.tumN} times</p>`:""}`;}
function xtumGo(fid){const L=xmasOf(G);const f=G.F[fid];if(!L||!f||!xtumReady(G))return;UI.modal=null;xmasSweep(G);const T=xthief(L),tuy=T===XTUY,P0=xtumPre(L);L.tumC=(L.tumC||0)+1;L.tday=todayStr();save();
  const pre=[...P0,T.line[fid]?xSay(fid,"angry",T.line[fid]):{n:"nar",t:`${f.name} runs out after him by the fence`}];
  playScene(pre,()=>{const qid=xmasFoe(G,f,"gang1",tuy?THIEF_SCALE.mt:THIEF_SCALE.m,T.name,T.sprite,"q_evxtum",tuy?2:1);
    openFight2({id:"bxtum",a:fid,b:qid,week:G.week,tier:"evxmas",rounds:2,ev:1,xev:1,bg:"bg_camp_night.webp"},()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A";delete G.F[qid];
      const yr=G.season||1,xp=win?30+10*yr+(tuy?10:0):10,du=win?(tuy?7:5):1,cash=win?(tuy?500:300):0;if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;G.cash+=cash;if(win)L.tumN=(L.tumN||0)+1;(G.mail||[]).forEach(m=>{if(m.ev==="xtum"&&!m.done)m.done=true;});xpAdd(G,win?60:20,"Catch the fake reindeer");save();
      const rw=[cash?`Cash +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`Stardust ✦ +${du}`].filter(Boolean).join(" · ");
      playScene([...(win?T.win:T.lose),{n:"nar",t:(win?`Fake reindeer caught: ${L.tumN} · `:"")+rw}],()=>{AU.startMusic("hub");UI.tab="home";render();},{bg:"camp_night",look:"xmas"});});},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{
  xgopen:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;for(const k of ["gang1","gang2","gang3","gangsilver","gang4","gang5"])img(k+"_xmas_sheet.webp");if(!L.grun||L.grun.done){L.grun=null;L.gpick=[];}UI.modal={type:"xmasgang"};render();},
  xgpick:d=>{const L=xmasOf(G);if(!L)return;const P=L.gpick=L.gpick||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<Math.min(3,xmasPool2().length))P.push(d.v);render();},
  xgstart:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;const P=(L.gpick||[]).filter(id=>G.F[id]);if(!P.length)return;xmasSweep(G);
    L.grun={order:[0,1,2].map(i=>P[i%P.length]),slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};L.gday=todayStr();save();ACT.xgfight();},
  xgfight:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=xgFoe(R,f);
    const bk={id:"bxg"+R.k,a:f.id,b:qid,week:G.week,tier:"evxmas",rounds:R.k===8?3:2,ev:1,xev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_xmas_gate.webp"};
    UI.modal=null;const go=()=>openFight2(bk,xgAfter),S=xgBanter(L,R,f);save();if(S.length)playScene(S,go,{bg:"xmas_gate",look:"xmas"});else go();},
  xgquit:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;xgFinish(L,R);},
  xgretry:()=>{const L=xmasOf(G);if(!L)return;L.grun=null;L.gpick=[];render();},
  xtumopen:()=>{if(!xtumReady(G))return;for(const k of ["thief_xmas","thief2_xmas"])img(k+"_sheet.webp");UI.modal={type:"xmastum"};render();},
  xtumgo:d=>xtumGo(d.v)});
/* v1.91.288 (Man): seven more Christmas cards — 21 in the machine */
const XC2=(n,f,t)=>({n,f,l:"casual",t});
Object.assign(CARDS,{
 xg_by_r:{c:"prod_B",r:"R",xg:1,xlg:1,t:"Counting the Moo Kratha",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Baiyok sits by the moo kratha grill, placing pork on the pan one piece at a time in a perfectly straight row"),
  XB("happy","Twelve pieces per round, all done at once. Exactly two each"),
  XNa("Fah grabs three pieces in a row. Baiyok stares at Fah for a long time"),
  XB("flustered","…I've noted it. Fah owes me one piece of pork")]},
 xg_pl_r:{c:"pailin",r:"R",xg:1,xlg:1,t:"Santa Hat Data",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Pailin stands exactly three steps from the party circle, holding a soda she doesn't drink"),
  XPl("happy","I'm not here for the party. I'm here to collect data on why this camp improves every month"),
  XNa("Ploy walks over and puts a Santa hat on her older sister's head without a word, then goes back to the grill"),
  XPl("flustered","…First data point: people here don't ask before they act")]},
 xg_mali_school:{c:"mali",r:"SR",xg:1,ci:"mali_casual",face:"mali_casual_face",t:"Teach the Kids to Fold Birds",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("The presents are handed out half an hour early. Teacher Nuch passes over a big stack of coloured paper. \"Could you play with the kids a little longer?\""),
  XC2("mali","happy","Shall we fold paper birds~? Mali's the best folder in the whole camp!"),
  {n:"npc",who:"Muk, Grade 2",t:"Miss, why is my bird's head stuck in the ground?"},
  XC2("mali","flustered","Oh… your bird's bending down to look for worms! It's the hardest-working bird in the room"),
  {choice:[{t:"Help fold birds for the kids who can't yet",fx:G=>add(G,"mali","bond",3),then:[XNa("Every one of your birds nosedives. The kids name them \"Big Santa's birds\". Mali laughs till she has to wipe her eyes")]},
   {t:"Take a photo of Mali with the kids",fx:G=>add(G,"mali","bond",2),then:[XNa("In the photo Mali sits in the middle of the kids, hands full of coloured paper, smiling wider than after any win")]}]},
  XC2("mali","happy","Manager, next year can Mali come back to teach origami birds? We don't even need to bring presents~")]},
 xg_kati_sr2:{c:"kati",r:"SR",xg:1,t:"Christmas Night Punch",hint:XG_HINT,bg:"xmas_gate",need:()=>false,steps:[
  XNa("In the square at Tha Phae Gate, people out to see the lights stop and form a circle. In the middle: Kati in her Santa outfit, and the fake Santa gang cornered against the city wall"),
  XT("kati","flustered","Manager… there's a bigger crowd than any fight I've ever had. No ring, no referee, and I'm wearing this"),
  XT("kati","happy","But it's okay. The money in those boxes belongs to the kids we gave presents to yesterday. I'm getting it back"),
  {choice:[{t:"\"Brick ground's fine for fighting. Same as always\"",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","Yes! Same as always! …Except the skirt. I won't kick high")]},
   {t:"Wrap Kati's hands yourself",fx:G=>add(G,"kati","bond",2),then:[XNa("You wrap Kati's hands yourself: three turns round the wrist, two over the knuckles, crossed in the middle — the way she teaches everyone in camp. She makes a fist, then nods")]}]},
  XT("kati","happy","Merry Christmas, all you fake Santas! Put the boxes down first, please!")]},
 xg_rin_sr2:{c:"rin",r:"SR",xg:1,t:"A Donation Box Without Receipts",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("After the fake Santas are rounded up, Rin carries the red donation box to a bench by the moat to count it, calculator in her other hand"),
  XT("rin","happy","Thirty-two thousand four hundred baht, three buttons, and a lottery ticket that won the last-two-digits prize"),
  XT("rin","pout","Someone put buttons in a charity box… humans are the least predictable data there is"),
  {choice:[{t:"Help Rin with a second count",fx:G=>add(G,"rin","bond",3),then:[XT("rin","flustered","…They match. Normally I don't trust anyone's count but mine, but this time they match")]},
   {t:"Bring her a hot cocoa",fx:G=>add(G,"rin","bond",2),then:[XNa("For the first time since the brawl, Rin puts the calculator down and holds the cup in both hands")]}]},
  XT("rin","flustered","I'll cash that ticket in for the school. Not that I want to know how much it won")]},
 xg_ploy_sr2:{c:"ploy",r:"SR",xg:1,t:"One Antler",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("The night Tum is caught, Ploy sits on the camp's front steps holding a felt antler with one prong snapped off"),
  XT("ploy","happy","He ran so hard his antler came off… I kept it for him. Nobody should lose things on Christmas night, not even a thief"),
  XNa("Beside Ploy sits a plate of sticky rice and grilled pork that nobody has touched"),
  {choice:[{t:"\"Is that plate for Tum?\"",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…He said nobody's ever given him a present. I'm not going soft. I just had rice left over")]},
   {t:"Sit down quietly beside Ploy",fx:G=>add(G,"ploy","bond",2),then:[XNa("At 1 a.m. the plate of sticky rice is gone from the step. So are the antlers she'd left beside it")]}]},
  XT("ploy","happy","He'll probably come again next year… I'll make extra")]},
 xg_fah_sr2:{c:"fah",r:"SR",xg:1,t:"Santa Chases the Reindeer",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("Tum, in a reindeer suit, drags the sack of presents along the lit-up moat road. Fah is right behind him in her Santa outfit"),
  XT("fah","happy","Stop! No story has Santa chasing her own reindeer, but tonight does!"),
  XNa("Three lanes later Tum runs out of steam and slumps against a lamppost. Fah snatches the sack back, then keeps running another fifty metres because she can't stop in time"),
  {choice:[{t:"Shout to Fah that she's run past him",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","On purpose! Fah meant to do a cool-down run! …Don't laugh!")]},
   {t:"Run after her and help carry the sack",fx:G=>add(G,"fah","bond",2),then:[XT("fah","happy","No need! Fah can carry it! …Fine, half each. Don't tell anyone Fah got tired")]}]},
  XT("fah","happy","Next year let Fah be the reindeer! She runs way faster than Tum!")]}});
Object.assign(CARD_ART,{xg_mali_school:{f:"sr_xg_mali_school",at:1},xg_kati_sr2:{f:"sr_xg_kati2",at:1},xg_rin_sr2:{f:"sr_xg_rin2",at:1},xg_ploy_sr2:{f:"sr_xg_ploy2",at:1},xg_fah_sr2:{f:"sr_xg_fah2",at:1}});
/* v1.91.288 (Man): a proper rarity pyramid — N 19 · R 14 · SR 13 · SSR 1 — and Nang Tani's own Christmas cards: in the machine once you have met her (gh:1), not only after the shrine — the machine is only open for the festival */
const XTN=(t,img="tani_xmas")=>({n:"npc",who:"Nang Tani",img,t});
Object.assign(CARDS,{
 xg_kati_n1:{c:"kati",r:"N",xg:1,t:"Leftover Ribbon",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("After wrapping there's a whole roll of red ribbon left over. Kati ties bows on both her training gloves"),
  XT("kati","happy","Pretty, right? Christmas gloves! …Coach Daeng says I have to take them off before sparring or the bows'll go in my partner's eyes")]},
 xg_kati_n2:{c:"kati",r:"N",xg:1,t:"Socks by the Bed",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Kati hangs her running socks at the head of her bed. \"That's what they do in movies. So Santa knows where to put things\""),
  XT("kati","flustered","In the morning there were two sweets and a banana… nobody will admit who put them there")]},
 xg_kati_n3:{c:"kati",r:"N",xg:1,face:"kati_casual_face",t:"Boxes Taller Than Her",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("At the school, Kati carries five present boxes stacked so high she can't see where she's going"),
  {n:"kati",f:"flustered",l:"casual",t:"Manager, give me directions! Left… right… oh, that's a pillar, not Teacher Nuch!"}]},
 xg_mali_n1:{c:"mali",r:"N",xg:1,t:"Jasmine on a Santa Hat",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Mali tucks a fresh jasmine flower into the white pom-pom of her Santa hat. The scent drifts round the whole group"),
  XT("mali","happy","A Chaiya Santa has to smell like this~ A red hat on its own is missing something")]},
 xg_mali_n2:{c:"mali",r:"N",xg:1,t:"Reindeer Cookies",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Mali bakes reindeer cookies in Auntie Taew's oven. Every one comes out looking like a temple dog"),
  XT("mali","pout","…The antlers melted, okay? It's not that Mali can't shape them. Taste it first — definitely reindeer flavour~")]},
 xg_mali_n3:{c:"mali",r:"N",xg:1,t:"Video Call to Chaiya",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Mali twirls to show Mum her Santa outfit over video call. Her three younger siblings squeeze into the screen"),
  XT("mali","flustered","Mum asked just one thing: \"Aren't you cold, dear?\" …Back in Chaiya she's never seen anyone wear a short skirt in the cool season")]},
 xg_rin_n1:{c:"rin",r:"N",xg:1,t:"The 150-Baht Budget",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Rin opens the gift-swap budget sheet. Everyone agreed on 150 baht"),
  XT("rin","pout","Coach Daeng spent 153 baht. Three over… I won't chase it, but I'm writing it down")]},
 xg_rin_n2:{c:"rin",r:"N",xg:1,t:"Antlers vs Glasses",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Rin's antler headband slides down and pushes her glasses every three minutes"),
  XT("rin","flustered","I timed it: three minutes ten seconds, very consistent… at least it's good data")]},
 xg_rin_n3:{c:"rin",r:"N",xg:1,t:"Round-Timer Lights",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("The fairy lights round the camp ring blink in an odd rhythm: three minutes on, one minute off"),
  XT("rin","happy","I set them to match sparring rounds, so anyone shadowboxing knows when to rest… pretty and useful")]},
 xg_ploy_n1:{c:"ploy",r:"N",xg:1,t:"The Extra Cocoa",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Ploy brings two hot cocoas and hands you one without looking at you"),
  XT("ploy","flustered","…I made too much. I didn't make it for you. Drink it")]},
 xg_ploy_n2:{c:"ploy",r:"N",xg:1,t:"Ninety-Degree Corners",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Every present Ploy wraps has corners folded as if with a ruler"),
  XT("ploy","happy","Hand wraps have to be tight, presents have to be tight… same principle")]},
 xg_ploy_n3:{c:"ploy",r:"N",xg:1,t:"Jingle Bells, Korat Style",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Washing up, Ploy hums Jingle Bells under her breath, but the last line turns into a Korat folk tune"),
  XT("ploy","flustered","…That's how Mum sang it, so that's how I sing it. Don't laugh")]},
 xg_fah_n1:{c:"fah",r:"N",xg:1,t:"Sparkler at Arm's Length",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Fah holds a sparkler out at arm's length, leaning away at forty-five degrees"),
  XT("fah","flustered","Fah's not scared! She just wants the sparks to look pretty from far away! …Too close isn't pretty!")]},
 xg_fah_n2:{c:"fah",r:"N",xg:1,t:"Baubles Aren't Targets",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Three red baubles go missing from the Christmas tree. They turn up behind the heavy bag"),
  {n:"coach",l:"xmas",t:"Fah! The tree baubles are not kick targets!"},XT("fah","happy","But it was hanging right at neck height, Coach!")]},
 xg_fah_n3:{c:"fah",r:"N",xg:1,t:"Santa on a Motorbike",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("The ice runs out mid-party. Fah grabs the motorbike keys and goes to buy more, still in her Santa outfit, hat blown back onto her neck"),
  XT("fah","happy","Modern Santas don't use reindeer! They use a Wave 110!")]},
 xg_coach_n:{c:"coach",r:"N",xg:1,face:"coach_xmas_face",t:"Jingle Bells Ringtone",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Coach Daeng's phone rings in the middle of the moo kratha circle: a luk thung version of Jingle Bells"),
  {n:"coach",l:"xmas",t:"Who changed my ringtone?! …Mali! I don't know how to change it back!"}]},
 xg_by_n:{c:"prod_B",r:"N",xg:1,xlg:1,t:"Three Bells",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Baiyok watches Tum run off over the fence, counting the bells at his neck"),
  XB("happy","Three bells, three rings a step. I know where he is with every step… no need to hurry after him")]},
 xg_pl_n:{c:"pailin",r:"N",xg:1,xlg:1,t:"The Midnight Message",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("At midnight on the 24th Pailin types a long message to Ploy, then deletes all of it"),
  XPl("flustered","…I sent a single dot: \".\" Ploy replied \"same\". I don't know how we communicate, but we do")]},
 xg_tani_n:{c:"tani",r:"N",xg:1,gh:1,face:"npc_tani_xmas_face",t:"A Whole Bunch of Bananas",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Christmas morning: every banana on the grove behind the camp has ripened at once, a red bow tied to the stalk"),
  XTN("A present… I saw humans tie bows, so I tied one too")]},
 xg_kati_r2:{c:"kati",r:"R",xg:1,t:"Laps at 9 p.m.",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("The party's still going, but Kati has vanished. You find her running laps of the camp alone in her Santa outfit"),
  XT("kati","flustered","Three plates of moo kratha… I have to run it all off before Monday's weigh-in"),
  XNa("You follow her for two more laps. Kati laughs so hard she has to stop"),
  XT("kati","happy","Didn't you eat four plates, Manager? Then you have to run two more laps than me!")]},
 xg_mali_r2:{c:"mali",r:"R",xg:1,t:"The First Piece",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Mali mans the moo kratha grill and places the first perfectly cooked piece of pork on your plate before anyone else's"),
  XT("mali","happy","The first piece goes to the hardest-working person in camp~"),
  XNa("Fah asks why it didn't go to Coach Daeng"),
  XT("mali","flustered","…Coach Daeng gets the second piece! Don't overthink it, just eat!")]},
 xg_rin_r2:{c:"rin",r:"R",xg:1,t:"Santa's Chiang Mai Route",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Rin spreads a map of Chiang Mai on the table and draws a red-pen loop all over the city"),
  XT("rin","happy","If Santa delivered to all of Chiang Mai in one night, this is the shortest route. It starts at our camp"),
  XNa("You ask why it starts at the camp"),
  XT("rin","flustered","…Because the most important presents are here. Logistically speaking")]},
 xg_ploy_r2:{c:"ploy",r:"R",xg:1,face:"ploy_casual_face",t:"New Year's Morning Gloves",hint:XG_HINT,bg:"camp_day",need:()=>false,steps:[
  {n:"nar",t:"New Year's morning, thick with mist. Ploy comes out to run in her tracksuit, wearing the knitted gloves Kati made her"},
  {n:"ploy",f:"happy",l:"casual",t:"The left thumb's a bit long… but they're the warmest I've ever worn"},
  {n:"nar",t:"Kati peeks from her bedroom window, then ducks away when Ploy turns round"},
  {n:"ploy",f:"flustered",l:"casual",t:"…I saw you. No need to hide. Thanks"}]},
 xg_fah_r2:{c:"fah",r:"R",xg:1,t:"Lend Me Your Antlers",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("Fah walks up to Rin with her hand held out"),
  XT("fah","happy","Lend me your antlers! Tonight Fah's dressing as a reindeer to ambush Tum. A reindeer meeting a reindeer — he'll be so confused!"),
  XT("rin","pout","The chance he gets confused is very low. The chance you snap my antlers is very high"),
  XT("fah","flustered","…Fah'll give them both back! Unless Tum grabs them first!")]},
 xg_tani_r:{c:"tani",r:"R",xg:1,gh:1,face:"npc_tani_xmas_face",t:"Merry… What Was It?",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Late at night, a whisper repeats over and over from the banana grove"),
  XTN("Mer… Merry… Chris… I've practised for three nights. Farang words are hard"),
  XNa("You say it for her slowly, once. The banana leaves sway gently"),
  XTN("Merry Christmas …did I say it right? Don't tell anyone I practised")]},
 xg_tani_sr:{c:"tani",r:"SR",xg:1,gh:1,face:"npc_tani_xmas_face",t:"Nang Tani's First Card",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("Mali writes a little card and leaves it at the banana grove behind the camp. \"Nang Tani's been here so long. I bet nobody's ever written her a card\""),
  XNa("Late at night the fairy lights wound round the banana trees switch on by themselves, one by one. Nang Tani sits at the foot of a trunk, holding the card in both hands"),
  XTN("\"Thank you for looking after our camp. May every bunch of bananas ripen next year\" …this human's handwriting is as round as a banana"),
  {choice:[{t:"\"Next year everyone will write you one each\"",fx:G=>add(G,"mali","bond",1),then:[XTN("Everyone? …Then I need somewhere to keep them. One banana sheath won't be enough")]},
   {t:"Ask what she'd like as a present",then:[XTN("I got it… I used to be here all alone. Now people walk past every day and say hello every day")]}]},
  XNa("The next morning Mali's card is gone from the banana grove. In its place sits a banana leaf folded into a heart"),
  {n:"mali",f:"flustered",l:"xmas",t:"…Manager, Nang Tani wrote back to Mali! Mali's keeping it forever~"}]}});
Object.assign(CARD_ART,{xg_tani_sr:{f:"sr_xg_tani",at:1}});

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas letter opens as an event hub — banner and countdown, the three-step track, one card per activity, shortcuts, and the replays and the letter folded away ---------- */
const XH_REW=["✦ 20 · city-lights walk","✦ 40 · Christmas outfit","✦ 60 · free pull"];
function xmasDaysLeft(){const t=todayStr(),a=new Date(t+"T00:00:00"),b=new Date(XMAS_FEST.to+"T00:00:00");return Math.max(0,Math.round((b-a)/864e5)+1);}
/* v1.91.304 (Man): "I don't know what to do next" — a short what's-next list at the top of the hub; the walk button glows while someone is still waiting */
function xmasNextHTML(L,on){if(!on||!L.runs)return "";const R=[];const T=XMAS_TIERS[L.tier||0];
  if(xmasReady(G))R.push(`<li>🎁 You can hand out gifts at the school again today<button class="btn sm primary xglow" data-act="evxmas">Go</button></li>`);
  const td=todayStr(),W=(L.tier||0)>=1?xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td):[];
  if(W.length)R.push(`<li>${(L.dress?"🌃 You can invite {n} for a walk under the lights":"🌃 Take {n} to see the lights today · 3 days with someone earns her Christmas outfit").replace("{n}",W.map(id=>esc(G.F[id].name)).join(" · "))}<button class="btn sm gold xglow" data-act="xmaswalkopen">Invite</button></li>`);
  if((G.xmasFree||0)>0)R.push(`<li>${"🎄 {n} free Christmas pulls".replace("{n}",G.xmasFree)}<button class="btn sm gold xglow" data-act="gopen" data-v="xmas">Pull</button></li>`);
  if(T&&!xmasReady(G))R.push(`<li>${"{n} more points to “{t}” · play another round".replace("{n}",Math.max(0,T.min-(L.best||0))).replace("{t}",T.n)}<button class="btn sm primary xglow" data-act="evxmas">Hand out gifts</button></li>`);
  if(!xgangOpen())R.push(`<li class="meta">🎅 Fake Santa round-up · ${xgNeed()}</li>`);
  if(!R.some(x=>x.includes("xglow")))R.unshift(`<li>✅ Joy meter filled for today · come back tomorrow for the day's first round</li>`);
  return `<div class="px xhnext"><b>What's next</b><ul>${R.join("")}</ul></div>`;}
function xmasHubHTML(m){const L=xmasOf(G);if(!L)return "";
  /* v1.91.326 (Man reached 900+ before the outfit reward existed and never got it): a save past the second step always holds the outfit */
  if((L.tier||0)>=2&&!L.dress){L.dress=1;xmasNewLook(xmasWalkers(G));save();setTimeout(()=>{UI.modal={type:"xdress"};render();},0);}
  else if(xfinDue(G))setTimeout(()=>xmasFinaleGo(),0);
  for(const [md,[slot,key]] of Object.entries(XG_MED_DEC))if((L.gtiers||{})[md]&&xUnlockDec(slot,key))save(); /* medals won before the decor came with them */m.read=true;const on=xmasPlay(),live=xmasOn(),soon=xmasSoon(),best=L.best||0,tier=L.tier||0,top=XMAS_TIERS[XMAS_TIERS.length-1].min;
  const pct=Math.min(100,best/top*100),nx=XMAS_TIERS[tier],dl=xmasDaysLeft();
  const ban=`<div class="xhban" style="background-image:linear-gradient(90deg,rgba(14,10,24,.92) 0%,rgba(14,10,24,.55) 55%,rgba(14,10,24,.15)),url(${ASSET+"bg_xmas_lights.webp"})">
    <div class="xhbt"><small>Christmas event</small><h2>Sirichai Camp's Santas</h2><span class="xhcd">${on&&!live?"Open all year":on?(evTest()&&!(todayStr()>=XMAS_FEST.from)?"🎄 Test mode · ":(dl<=1?"🎄 Last day · ":`🎄 ${dl} days left · `))+" 4 Dec – 4 Jan":soon?"🎄 Starts 4 Dec":"This year's event is over. Thank you for helping!"}</span></div>
    <div class="xhfaces">${["fah","ploy","kati","mali","rin"].map(id=>`<img src="${ASSET}${id}_xmas_face.webp" alt="">`).join("")}</div></div>`;
  const track=tier>=XMAS_TIERS.length?`<div class="xhdone px">🎁 Gift hand-out: all 3 steps done ✓ · best score <b class="goldt num">${best.toLocaleString()}</b></div>`:`<div class="xhtrack"><div class="xhbar"><i style="width:${pct}%"></i>${XMAS_TIERS.map((T,i)=>`<span class="xhnode ${tier>i?"on":""}" style="left:${T.min/top*100}%"><b>${tier>i?"✓":i+1}</b></span>`).join("")}</div>
    <div class="xhsteps">${XMAS_TIERS.map((T,i)=>`<div class="${tier>i?"on":""}"><b>${T.n}</b><small>${T.min}+ · ${XH_REW[i]}</small></div>`).join("")}</div>
    <p class="meta">${best?`Best score <b class="goldt num">${best}</b>`:"No presents handed out yet"}${nx?` · <b class="num">${Math.max(0,nx.min-best)}</b> points to “${nx.n}”`:" · every tier done!"}</p></div>`;
  const card=(img,title,desc,st,stc,btn)=>`<div class="xhact"><div class="xhimg" style="background-image:url(${ASSET}${img});${/^npc_/.test(img)?"background-position:center 12%":""}"></div><div class="xhbody"><b>${title}</b><small>${desc}</small><span class="xhst ${stc}">${st}</span>${btn}</div></div>`;
  const gOpen=xgangOpen(),gRun=L.grun&&!L.grun.done,med=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]}"></i>`).join("");
  const acts0=on?`<div class="xhacts">
    ${card("bg_xmas_school.webp","🎁 Hand Out Presents at the School","60-second minigame · replay as often as you like · your best score sets the reward step · the first round of the day fills the joy meter",xmasReady(G)?(L.runs?"Ready":"Start here"):"Replay","go",`<button class="btn primary" data-act="evxmas">${!L.runs?"Go to Ban Doi Hom School":"Hand out again"}</button>`)}
    ${card("bg_xmas_gate.webp","🎅 Round Up the Fake Santas","9 fights back to back at Tha Phae Gate · win bronze, silver and gold medals",!L.runs?"Hand out presents first":!gOpen?`🔒 ${xgNeed()}`:gRun?`Fighting ${L.grun.k+1}/9`:`Best ${L.gbest||0}`,!L.runs||!gOpen?"lock":gRun?"go":"",`<div class="xmeds">${med}</div><button class="btn red" data-act="xgopen" ${xgangReady(G)?"":"disabled"}>${gRun?"Continue":"Round up"}</button>`)}
   </div>${xpGaugeHTML(L)}`:"";
  const own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length,all=xmasPool(G).length;
  const acts=on?xpGaugeHTML(L):"";
  const links0=`<div class="xhlinks">${on?`<button class="btn gold" data-act="gopen" data-v="xmas">🎄 Christmas box ${(G.xmasFree||0)>0?` · <b>free pulls ${G.xmasFree}</b>`:""}</button>`:""}<button class="btn" data-act="album">🃏 Christmas cards ${own}/${all}</button>${L.tier>=1&&on?`<button class="btn${xmasWalkers(G).some(id=>!L.walk[id])?" gold xglow":""}" data-act="xmaswalkopen">🌃 Walk under the lights</button>`:""}</div>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">Ending · ${t.n}</button>`).join("");
  const reps=L.intro?`<details class="xhmore"><summary>Replay scenes</summary><div class="evrep"><button class="btn sm" data-act="xmasintro">Opening</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">The party on the 24th</button>`:""}${L.fin?`<button class="btn sm gold" data-act="xfinale">${xfinLb2()}</button>`:""}</div></details>`:"";
  const letter=m.gone?"":`<details class="xhmore" ${L.runs?"":"open"}><summary>Letter from ${esc(m.from)}</summary><div class="letter px"><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></details>`;
  return `<button class="btn sm ghost mback" data-act="mail">◂ Mailbox</button><div class="xhub">${ban}${track}${acts}${xmasTodayHTML(L,on)}<div class="xhlinks"><button class="btn" data-act="album">🃏 Christmas cards ${own}/${all}</button></div>${letter}${reps}${m.gone?"":`<div class="mdelrow">${mailDelRow(m)}</div>`}</div>`;}

/* ---------- v1.91.326 (Man: "a harder mode people can keep replaying, best scores, rare decor as the prize — only from this quest") ----------
   Opens once the gift game reaches its top step. Six boxes from the first kid, word cards only, kids wait about half as long,
   combo counts up to ×20, a wrong box costs 15. Prizes: the starlight decor set (taken off the shop — only earned here).
   Best five scores are kept on this device. */
const XH_DEC=[[1200,"bags","xstar"],[1700,"track","xstar"],[2200,"gate","xstar"],[2600,"ring","xstar"],[3000,"vehicle","xstar"],[3400,"tree","xbells"]];
const xhOn=G=>{const L=xmasOf(G);return !!L&&(L.tier||0)>=3&&xmasPlay();};
const xhGot=G=>XH_DEC.filter(([n,s,k])=>decorOwned(G,s,k)).length;
const xhName=([n,s,k])=>CAMP_DECOR[s].items[k].name;
function xhIntroHTML(){const L=xmasOf(G),hs=L.hs||[];
  return `<div class="xmg-card px xmg-hard"><h2>🔥 Gift Hand-out: Hard Mode</h2><p>The kids are in a hurry, every card is words from the first kid, and there are six boxes all game.</p>
   <ul class="xmg-rules"><li>Combo counts up to ×20 · a wrong box costs 15 points</li><li>60 seconds · replay as often as you like</li></ul>
   <div class="xmg-tiers">${XH_DEC.map(d=>{const got=decorOwned(G,d[1],d[2]);return `<div class="${got?"got":""}"><b>${d[0].toLocaleString()}+</b><span>${got?"Got ✓ · ":"🏮 "}${esc(xhName(d))}</span></div>`;}).join("")}</div>
   ${hs.length?`<div class="xmg-hs"><b>Best scores on this device</b>${hs.map((h,i)=>`<div><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.d.slice(8)}/${h.d.slice(5,7)}</small></div>`).join("")}</div>`:""}
   <button class="btn primary big" data-xg="go">Start! ▸</button></div>`;}
function xhGain(sc){return XH_DEC.filter(([n,s,k])=>sc>=n&&!decorOwned(G,s,k));}
function xhOverHTML(S){const L=xmasOf(G),hs=(L.hs||[]).concat([{s:S.score,d:todayStr(),now:1}]).sort((a,b)=>b.s-a.s).slice(0,5),rank=hs.findIndex(h=>h.now)+1,g=xhGain(S.score),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k)&&S.score<n);
  return `<div class="xmg-card px xmg-hard"><h2>${rank===1&&S.score>0?"🏆 New record!":"🔥 Hard mode"}</h2><p class="xmg-big num">${S.score.toLocaleString()}</p>
   <p class="meta">Right gifts: ${S.served} · best combo ${S.best} · kids who sulked ${S.miss} fighters in camp ${rank?` · rank ${rank} on this device`:""}</p>
   <div class="xmg-rew"><b>You got</b>${g.length?g.map(d=>`<div>🏮 ${esc(xhName(d))} <small class="meta">(camp decor)</small></div>`).join(""):`<div class="meta">—</div>`}
    ${nx?`<small>${(nx[0]-S.score).toLocaleString()} points → ${esc(xhName(nx))}</small>`:xhGot(G)+g.length>=XH_DEC.length?`<small>Full starlight decor set collected!</small>`:""}</div>
   <div class="xmg-hs"><b>Best scores on this device</b>${hs.map((h,i)=>`<div class="${h.now?"now":""}"><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.now?"this run":h.d.slice(8)+"/"+h.d.slice(5,7)}</small></div>`).join("")}</div>
   <button class="btn primary big" data-xg="end">Continue ▸</button></div>`;}
function xmasHard(){if(!xhOn(G))return;UI.modal=null;render();XG.start(S=>xmasHardResult(S),{hard:1});}
function xmasHardResult(S){const L=xmasOf(G);if(!L)return;L.hruns=(L.hruns||0)+1;L.hb=Math.max(L.hb||0,S.score);
  L.hs=(L.hs||[]).concat([{s:S.score,d:todayStr()}]).sort((a,b)=>b.s-a.s).slice(0,5);
  const g=xhGain(S.score);G.decorUnlocks=G.decorUnlocks||{};for(const [n,slot,key] of g){G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);}
  save();if(g.length){AU.sfx("gift");toast(`🏮 New camp decor: ${g.map(xhName).join(" · ")} · use it in Camp › Decor`);}xopenHub();}
Object.assign(ACT,{xhard:()=>xmasHard(),xtumletter:()=>{const m=(G.mail||[]).find(x=>x.ev==="xtum"&&!x.done&&!x.expired);if(m){UI.modal={type:"letter",id:m.id};render();}}});

/* ---------- v1.91.326 (Man: "I don't know what to press") — the hub becomes one list of what can be done today:
   one button per thing, a dot on what is still waiting, finished things dimmed with when they come back, the gift-step track
   folds to one line once all three steps are done ---------- */
function xmasTomorrow(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),h=Math.ceil((m-n)/36e5);return h<=1?"Back in under an hour":`Back tomorrow (in ${h} h)`;}
function xmasTodayHTML(L,on){if(!on)return "";const td=todayStr(),rows=[];
  const row=(o)=>rows.push(o);
  /* gifts */
  {const T=XMAS_TIERS[L.tier||0],ready=xmasReady(G);
   row({ic:"🎁",t:"Hand out presents at the school",s:!L.runs?"Start the event here":ready?"Today's first round fills the joy gauge "+(T?` · ${Math.max(0,T.min-(L.best||0))} to “${T.n}”`:""):T?`${Math.max(0,T.min-(L.best||0))} points to “${T.n}” · replay any time`:"Joy gauge filled today · "+xmasTomorrow(),
     todo:!L.runs||ready||!!T,btn:`<button class="btn primary" data-act="evxmas">${!L.runs?"Go to the school":"Hand out gifts"}</button>`,cool:!ready&&!T&&L.runs});}
  if(!L.runs)return xmasRowsHTML(rows);
  if((L.pts||0)>=XP_MAX&&!L.fin)row({ic:"🎄",t:"Christmas Night",s:xfinDue(G)?"The joy gauge is full · everyone has a gift ready for you (including Comedy Christmas Outfits)":"The joy gauge is full · everyone has something ready for you… come back on 16 Dec",todo:xfinDue(G),cool:!xfinDue(G),btn:xfinDue(G)?`<button class="btn gold" data-act="xfinale">${xfinLb()}</button>`:""});
  /* hard mode */
  if(xhOn(G)){const g=xhGot(G),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k));
   row({ic:"🔥",t:"Gift hand-out: hard mode",s:`Best ${(L.hb||0).toLocaleString()} · starlight decor ${g}/${XH_DEC.length}${nx?` · next ${nx[0].toLocaleString()}+`:" · full set!"}`,todo:!!nx&&!L.hruns,btn:`<button class="btn" data-act="xhard">Try hard mode</button>`,isNew:!L.hruns});}
  /* round-up */
  {const open=xgangOpen(),run=L.grun&&!L.grun.done,meds=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]} ${T[2]}+"></i><small>${T[2]}</small>`).join(""),allMed=XG_TIERS.every(T=>(L.gtiers||{})[T[0]]),today=L.gday===td||L.gpd===td;
   row({ic:"🎅",t:"Round up the fake Santas",s:!open?`🔒 ${xgNeed()}`:run?`In progress · fight ${L.grun.k+1}/9`:`<span class="xmeds">${meds}</span>`+(L.gbest?` · Best ${L.gbest}`:" · 9 fights, score points for medals"),
     todo:open&&(run||!allMed||!today),isNew:open&&!L.gruns,lock:!open,btn:open?`<button class="btn red" data-act="xgopen">${run?"Continue":"Go"}</button>`:"",cool:open&&allMed&&today});}
  /* reindeer */
  /* v1.91.326 (Man: "how does catching the reindeer work? it should come by letter, like Loy Krathong") — the row only opens Aunt Taew's letter */
  if(xmasOn()){const mt=(G.mail||[]).find(m=>m.ev==="xtum"&&!m.done&&!m.expired),r=!!mt&&xtumReady(G);
   row({ic:"🦌",t:`Catch ${xthief(L).name.split(" ")[0]} (fake reindeer)`,s:r?"Aunt Taew's letter is here · a short 2-round fight for cash, ✦ and joy points":"The fake reindeer comes by letter from Aunt Taew every 2 days · wait for the next one",todo:r,cool:!r,btn:r?`<button class="btn" data-act="xtumletter">Open letter</button>`:""});}
  /* walk */
  if((L.tier||0)>=1){const W=xmasWalkers(G),wait=L.dress?W.filter(id=>!L.walk[id]):W.filter(id=>!xmasDressed(id)&&(L.wd||{})[id]!==td);
   row({ic:"🌃",t:"City-lights walk",s:wait.length?`Waiting for a walk: ${wait.map(id=>esc(G.F[id].name)).join(" · ")}${L.dress?"":" · 3 days earns her outfit"}`:L.dress?"Walked with everyone · you can walk again":"Walked with everyone today · "+xmasTomorrow(),todo:wait.length>0,cool:!wait.length,btn:`<button class="btn" data-act="xmaswalkopen">Invite</button>`});}
  /* machine */
  if(!xmasOn()){if((G.xmasFree||0)>0)row({ic:"🎰",t:"Free Christmas cards",s:`Open ${G.xmasFree} more`,todo:true,btn:`<button class="btn" data-act="oevcard">Open a card</button>`});}
  else{const fr=G.xmasFree||0;row({ic:"🎰",t:"Christmas box",s:fr?`Free pulls: ${fr} times`:`Costs ✦${XG_COST} per pull · you have ✦${G.dust||0}`,todo:fr>0,btn:`<button class="btn" data-act="gopen" data-v="xmas">Open machine</button>`});}
  return xmasRowsHTML(rows);}
function xmasRowsHTML(rows){const A=rows.filter(r=>r.todo),B=rows.filter(r=>!r.todo);let first=true;
  const one=r=>{const b=r.todo&&first&&r.btn?r.btn.replace(/class="btn( [a-z]+)?"/,'class="btn primary"'):r.btn;if(r.todo&&r.btn)first=false;
    return `<div class="xtd ${r.todo?"todo":"done"} ${r.lock?"lock":""}">${r.todo?"<i class=\"tdot2\" aria-label=\"Not done yet\"></i>":""}<span class="xtd-ic">${r.ic}</span><span class="xtd-b"><b>${r.t}${r.isNew?" <em class=\"xnew\">New!</em>":""}</b><small>${r.s}</small></span>${b||""}</div>`;};
  return `<div class="px xtoday"><h3>🎄 What you can do today</h3>${A.map(one).join("")}${B.length?`<div class="xtd-sep">Done / back tomorrow</div>${B.map(one).join("")}`:""}</div>`;}

/* ---------- v1.91.326 (Man: "when the joy gauge is full, a special ending — a recap of the camp, and each girl gives the player a present her own way") ----------
   Plays on the night of the 25th (right away if the gauge fills later). Gifts come from whoever walks with you in the event (met girls),
   Nang Tani leaves bananas once she has woken. Reward: the holly frangipani tree (finale only) and closeness +3 with each giver. */
const xfinDay=()=>xmasYr()+"-12-16"; /* v1.91.483 (Man, 15 Dec: "people may be busy on Christmas Day") — the finale opens on 16 Dec */
const xfinDue=G=>{const L=xmasOf(G);return !!L&&!L.fin&&(L.pts||0)>=XP_MAX&&xmasPlay()&&(todayStr()>=xfinDay()||evTest());};
const XFIN_GIFT={kati:[["happy","Hand wraps! I sewed them myself, with your name stitched at the wrist."],["flustered","…the letters are a bit crooked. The needle was stubborn."]],
 mali:[["happy","Gingerbread cookies~ Mali baked them at 5 am. The one shaped like you is the biggest."],["happy","Don't eat them all yourself~ share some with Kru Daeng."]],
 rin:[["happy","The camp's statistics for the whole year. Every fight, every decision you made."],["flustered","I wrote a summary on the last page… don't read it in front of me."]],
 ploy:[["pout","(Holds out a box without looking at you) …Winter gloves."],["flustered","Chiang Mai gets cold. If you get sick, nobody plans our training. That's all."]],
 fah:[["happy","Fah's is the biggest! A teddy bear as tall as a person!"],["happy","If you don't know where to put it, keep it in your room. Then Fah can visit it a lot."]],
 prod_B:[["happy","A boxing-glove keyring. I bought two."],["flustered","…the other one's with me. That's all. It doesn't mean anything."]],
 pailin:[["happy","A pen. By my calculation you lose two pens a month on average."],["flustered","This one has a lanyard… not because I worry. It's about efficiency."]]};
function xmasFinale(G){const L=xmasOf(G),W=xmasWalkers(G),med=XG_TIERS.slice().reverse().filter(T=>(L.gtiers||{})[T[0]]).map(T=>T[1]),walk=W.filter(id=>L.walk[id]).length,own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length;
  const recap=[`🎁 Gift rounds at the school: ${L.runs||0} rounds · best score ${(L.best||0).toLocaleString()}`,...(L.hb?[`🔥 Best hard-mode score ${L.hb.toLocaleString()}`]:[]),
    ...(L.gruns?[`🎅 Fake Santa round-up nights: ${L.gruns} night(s)${med.length?` · medals: ${med.join(" ")}`:""}`]:[]),...(L.tumC?[`🦌 Fake reindeer caught: ${L.tumC} times`]:[]),...(walk?[`🌃 Walked the lights with ${walk} fighters in camp`]:[]),...(own?[`🃏 Christmas cards: ${own} more`]:[])]; /* v1.91.483 (Man: "make it fun"): only what you did — no "0 times" lines */
  const S=[XN("Christmas night at camp. The lights around the camp blink slowly, and Coach Daeng calls everyone to sit around the table in the yard.","camp_night"),
   XC("This year our camp played Santa for a whole month. I wrote it all down. Listen."),{n:"nar",t:recap.join("\n")},
   XC("…I've never seen a camp work this hard for something that pays nothing. But it was worth it."),
   XN("Then the girls, one by one, bring out the boxes they'd hidden under the table.")];
  for(const id of W){const g=XFIN_GIFT[id];if(!g)continue;for(const [f,t] of g)S.push({n:id,f,l:"xmas",t});S.push(...(XFIN_TEASE[id]||[]).filter(x=>W.includes(x.n)).map(x=>({...x,l:"xmas"})));}
  if(G.gh&&G.gh.on){S.push(XN("A cool wind passes the banana grove. A whole bunch of bananas sits at the end of the table, and nobody saw who put it there."));
    if(G.gh.shrine)S.push(XNPC("Nang Tani","Mine needs no wrapping… happy whatever-day-it-is to you all.","tani_xmas"));}
  S.push(...xfunReveal(G,W));
  S.push(XC("And mine… (pulls an old Santa hat from his shirt) I sewed the camp's name on the back. Next year, you wear it instead of me."),
   {choice:[{t:"Thank you, everyone. Let's be Santas together again next year.",then:[XL(W.includes("fah")?"fah":W[0]||"kati","happy","That's a promise! Whoever breaks it wears Kru Daeng's beard!")]},
    {t:"(Hug the presents tight) …I don't know what to say.",then:[XL(W.includes("mali")?"mali":W[0]||"kati","happy","You don't have to say anything~ your face says it all.")]},
    {t:"Wait, I haven't got a present for anyone yet!",nk:1,then:[XL(W.includes("kati")?"kati":W[0]||"kati","happy","You don't need to… you've given us plenty this year.")]}]},
   ...xfinPhoto(G,W),...xfinMoment(G,W),
   XN("The holly frangipani everyone decorated together stands in the middle of the camp from that night on."),
   XN(`🎄 New camp decor: “${CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]].name}” · closeness +3 with everyone who brought a present`));
  return S;}

/* ---------- v1.91.483 (Man, 15 Dec): "ชุดตลกคริสต์มาส" — Codex's comedy costumes (tree, snowman, reindeer, gift box, gingerbread, giant bell, penguin),
   to celebrate the friendship route and as a gentler alternative to the Santa dresses. A gift in the Christmas finale (gauge full) — the finale opens on 16 Dec;
   a letter from Kru Daeng tells every save about it, with a preview of the costumes. Worn from the "ชุด" button like the Santa outfit; portraits as the "ชุดตลก" look. */
const xfinLb=()=>"Watch the finale",xfinLb2=()=>"Christmas Night";
const XFUN_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin"];
const xfunHave=G=>{try{const L=xmasOf(G);return !!(L&&L.fun);}catch(e){return false;}};
const xfunArt=id=>id==="prod_B"?"npc_baiyok_xfun":XFUN_IDS.includes(id)?id+"_xfun":null;
const xfunOk=(G,id)=>!!G&&xfunHave(G)&&XFUN_IDS.includes(id)&&!!G.F[id]&&(id!=="prod_B"||xmasBy(G))&&(id!=="pailin"||xmasPl(G));
const XFUN_LINE={kati:"A Christmas tree! …The star on top is a bit small, but I can balance. Look, I can even stand on one leg.",
 mali:"Mali the snowman~ I can only walk half a step at a time. Someone please lead me.",
 rin:"…A reindeer. Mali picked it. I did not consent, but the data says everyone here is smiling, so I'm wearing it.",
 ploy:"A gift box. No opening, no shaking. …And no photos either. Fah, put the phone down.",
 fah:"A gingerbread cookie! You can bite me… kidding! Whoever bites Fah gets punched for real!",
 prod_B:"A penguin. They said I have to walk like this. I practiced for three days.",
 pailin:"A bell. Three rings for every step, I counted. …Ploy, don't laugh."};
function xfunReveal(G,W){const ids=XFUN_IDS.filter(id=>W.includes(id)&&G.F[id]);if(!ids.length)return [];const has=id=>ids.includes(id),lk=xfunHave(G)||true;
  const Y=(n,f,t)=>({n,f,l:"xfun",relook:true,t});const out=[{fx:()=>{try{if(UI.scene)UI.scene.cast=[];}catch(e){}}},XC("Wait, it's not over. I sent them off to change. I had these made myself this year."),
   XN("The back door of the camp opens, and one by one they step out, in outfits nobody in Chiang Mai has ever seen.")];
  if(has("kati"))out.push(Y("kati","happy",XFUN_LINE.kati));
  if(has("mali"))out.push(Y("mali","happy",XFUN_LINE.mali));
  if(has("kati")&&has("mali"))out.push(Y("mali","happy","Kati, lead me please~"),Y("kati","flustered","I'm standing on one leg too! Wait, wait, whoa!"),XN("The Christmas tree and the snowman tumble over together in the middle of the yard. The star on Kati's head flies off and lands on the plate of khanom khrok."));
  if(has("rin"))out.push(Y("rin","pout",XFUN_LINE.rin));
  if(has("fah"))out.push(Y("fah","happy",XFUN_LINE.fah));
  if(has("rin")&&has("fah"))out.push(Y("fah","happy","Rin, nice antlers. Can I hang my jacket on them?"),Y("rin","pout","Don't touch. There's a bell. If it rings, I'll lose focus for the whole night."),XN("Fah flicks the bell. Jingle. Rin slowly turns her head without a word. Fah backs off three steps."));
  if(has("ploy"))out.push(Y("ploy","pout",XFUN_LINE.ploy));
  if(has("pailin"))out.push(Y("pailin","happy",XFUN_LINE.pailin));
  if(has("ploy")&&has("pailin"))out.push(XN("Ploy, in her gift box, spins around and her corner clangs into Pailin's bell."),Y("pailin","happy","Exactly three times. Whoever shut their eyes first, I've got your face memorized."),Y("ploy","flustered","…Sis, don't count."));
  if(has("prod_B"))out.push(Y("prod_B","happy",XFUN_LINE.prod_B),XN("Baiyok waddles once around the table, deadpan with every step."+(has("fah")?" Fah laughs so hard she falls off her chair.":"")));
  out.push(XN("The whole camp laughs until they cry. The kids next door run over to cling to the fence. Coach Daeng laughs so hard his mustache shakes."),
   XC("Right. Who's the funniest? The manager decides. The winner gets the last plate of khanom khrok."));
  const pick=["mali","fah","prod_B","rin","kati","ploy","pailin"].filter(has).slice(0,3);
  out.push({choice:[...pick.map(id=>({t:XFUN_VOTE[id][0],fx:G2=>add(G2,id,"bond",2),then:[Y(id,"happy",XFUN_VOTE[id][1])]})),
   {t:"Everyone's equally funny. One khanom khrok each.",then:[XN("Everyone boos you at once, then fights over the last plate of khanom khrok until it's gone in five seconds."),XC("You really are the manager. Never picking just one.")]}]},
   XC("They can wear these all year. To train, to fight, I don't care."),
   XN("🎁 Got everyone's “Comedy Christmas Outfit” · change outfits with the “Outfit” button on a character's page"));
  return out;}
const XFUN_VOTE={kati:["The Christmas tree that fell over","I win! …Wait, I won for being funny? Not for being cute?"],
 mali:["The snowman walking half-steps","Yay~ Mali wins! Is the prize getting out of the costume first? It's so hot in here."],
 rin:["The most deadpan reindeer in the world","…I object to this result. But I accept that the vote was transparent."],
 ploy:["The gift box you can't open","…Remember this. Next year I'm wearing a normal outfit."],
 fah:["The gingerbread cookie threatening to punch biters","Fah wins! Of course the funniest one is Fah! …Wait, was that a compliment?"],
 prod_B:["The penguin waddling round the table","First place… the first time in my life. I'll write it on the back of a photo."],
 pailin:["The bell that counts its own rings","I miscalculated. I thought I was three percent less funny than Ploy."]};
/* small teases during the gifts (only when both are there) */
const XFIN_TEASE={rin:[{n:"mali",f:"happy",t:"What does the last page say, Rin?"},{n:"rin",f:"flustered",t:"…It's blank. Nothing at all."}],
 fah:[{n:"ploy",f:"pout",t:"Fah, that bear is bigger than the manager's bed."},{n:"fah",f:"angry",t:"Then the bear sleeps on the bed and the manager sleeps on the floor. Easy!"}]};
/* after the hat: the whole camp in one photo, still in costume */
function xfinPhoto(G,W){const has=id=>W.includes(id)&&G.F[id];const lead=has("mali")?"mali":has("kati")?"kati":W[0];if(!lead)return [];
  return [XN("Before everyone heads off, "+G.F[lead].name+" props her phone on a hay bale and sets a ten-second timer. Everyone is still in costume."),
   {n:lead,f:"happy",l:"xfun",relook:true,t:lead==="mali"?"Everyone smile~ Three, two…":"Everyone smile! Three, two…"},
   XN("The flash goes off "+(has("pailin")?" along with three rings of Pailin's bell":"")+(has("prod_B")?" Baiyok is the only one who didn't blink.":"")),
   ...(has("fah")?[{n:"fah",f:"angry",l:"xfun",relook:true,t:"Who closed their eyes?! Again!"},XC("Enough, I'm tired. That's the best one.")]:[XC("That's the best one. Frame it and hang it in the gym.")])];}
/* the last moment of the night goes to the one closest to you: your love, your team, or your truest friend */
const XFIN_LOVE={kati:"I already got the best present this year… you're still here. You didn't leave.",mali:"Next year's Christmas tree, I'll put just one big star on top. One for the two of us~",
 rin:"I didn't write anything down tonight. …I wanted to remember it myself for once.",ploy:"Your hands are freezing. Wear the gloves I gave you… or I could just hold them instead.",fah:"Fah doesn't like Christmas… but this year I do. You know why already, don't make me say it!"};
const XFIN_PACT={kati:"This year someone turns off the gym lights with me. …The promise still stands. We get there together.",mali:"Has the wrist garland wilted yet? For New Year I'll string you a new one, a gift from family~",
 rin:"Our deal still stands: we always tell the truth. …The truth is, tonight was the most fun night of the year.",ploy:"Tomorrow at five, we still run together. Not even Christmas is a day off.",
 fah:"Friends for life! Next year too, okay? Don't you disappear.",prod_B:"Photo number 1 is still in my bag. Tonight, let's take another one. Number 2.",
 pailin:"I timed tonight with Dad's watch. Four hours and twelve minutes. Not a single minute wasted."};
function xfinMoment(G,W){const lk=id=>xfunOk(G,id)||XFUN_IDS.includes(id)?"xfun":"xmas";
  const lov=typeof romFirst==="function"?romFirst(G):null;
  if(lov&&W.includes(lov)&&G.F[lov]){const f=G.F[lov];return [XN(`The party ends at midnight. ${f.name} tugs your sleeve and leads you out behind the camp, just the two of you.`,"xmas_lights"),
    XFIN_LOVE[lov]?{n:lov,f:"flustered",l:lk(lov),relook:true,t:XFIN_LOVE[lov]}:XN(`${f.name} leans her head on your shoulder. Nobody says a word.`),XN("The lights around the camp blink far away, as if trying not to disturb you.")];}
  if(G.harem&&typeof hmList==="function"&&hmList(G).some(k=>W.includes(k))){const T=hmList(G).filter(k=>W.includes(k)&&G.F[k]);
    return [XN("The party ends at midnight. The manager's team drags you up to sit on the camp roof, all squeezed under one blanket.","xmas_lights"),
     ...T.slice(0,2).map((k,i)=>({n:k,f:i?"flustered":"happy",l:lk(k),relook:true,t:i?"Who stole the whole blanket?! …Never mind. Let's sit like this again next year.":"This is the first Christmas that's cold but not lonely."}))];}
  const sw=W.filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&XFIN_PACT[k]).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(sw){const f=G.F[sw];return [XN(`Everyone heads off to bed, leaving ${f.name} sitting with you, clearing the plates at the table in the yard.`),{n:sw,f:"happy",l:lk(sw),relook:true,t:XFIN_PACT[sw]},XN(`🤝 ${f.name} clinks mugs of Ovaltine with you, then helps you carry the table back.`)];}
  return [];}
/* the letter: every save, from the day the finale opens */
function xfunMail(G){if(!G||!G.flags||G.flags.xfunMail||todayStr()<xfinDay()||!xmasOn())return;G.flags.xfunMail=1;
  addMail(G,{kind:"event",ev:"xfun",from:"Kru Daeng",title:"Your Christmas gift is waiting in the finale",
    body:"This year I had funny costumes made for everyone in camp: a Christmas tree, a snowman, a reindeer, a gift box, gingerbread, a bell and a penguin. You can wear them in training and in fights. Fill the Christmas happiness bar, then come watch Christmas night at camp. Your gift is waiting there · And the costume party photo I sneaked, I've put in this letter. It's a free card for every camp"});}
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xfunMail(G);}catch(e){console.error("xfun mail",e);}};}
/* v1.91.539 (Man, 24 Dec: "an invitation letter with a button"): Kru Daeng asks every story save, once, to send its camp card — quietly in the mailbox, live site only.
   The button opens the card with the send question ready. Settled once sent; the letter leaves by itself when sending closes. */
function xcardMail(G){if(!G||G.casual||G.trial||!G.flags||G.flags.xcardMail||G.flags.xshow||!xshowOn()||!((G.season||1)>1||G.week>=3))return;G.flags.xcardMail=1;
  addMail(G,{kind:"event",ev:"xcard",from:"Kru Daeng",title:"Let me see your camp",
    body:"Manager, this Christmas I want to see everyone's camp. Finished decorating or not, send it over. Only the staff will see it; I won't post it anywhere. On 5 January I'll draw 3 camps to win the Christmas Best Camp prize, right in the game."});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xcardMail(g||arguments[0]);}catch(e){console.error("xcard mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xcardMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xcard")return _a(m);const F=G.flags||{};
  if(F.xshow)return `<p class="meta center">Got your card. Results on 5 Jan!</p>`;if(!xshowOn())return `<p class="meta center">Expired</p>`;
  return `<button class="btn primary" data-act="xcardgo">${F.xcamp?"Send my camp card":"Send my camp card · get ✦130"}</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xcard"?"":_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&Date.now()>=XSHOW_END&&G.mail.some(m=>m.ev==="xcard"))G.mail=G.mail.filter(m=>m.ev!=="xcard");};}
{const _c=ACT.showcase;ACT.showcase=function(){ccOpt().ltr=0;return _c.apply(this,arguments);};}
ACT.xcardgo=()=>{ACT.showcase({});if(xshowOn()){const o=ccOpt();o.ask=o.ltr=1;render();}};
/* v1.91.552 (Man, 25 Dec: "a Merry Christmas letter in the game"): Kati writes just to say it — no errand, a small gift inside. Every story save gets one each Christmas (25–27 Dec, by the player's own calendar);
   it stays out of a new camp's first two weeks, signs only the people who really live here, and leaves by itself after the 27th. */
const xgrtOn=()=>{if(typeof liveEvOff==="function"&&liveEvOff())return false;const d=todayStr().slice(5);return d>="12-25"&&d<="12-27";};
function xgrtMail(G){if(!G||G.casual||G.trial||!G.flags||!xgrtOn()||!((G.season||1)>1||G.week>=3))return;const y=todayStr().slice(0,4),K=G.F&&G.F.kati;if(G.flags.xgrt===y||!K||K.camp!=="player")return;G.flags.xgrt=y;
  const who=["kati","mali","rin","ploy","fah","prod_B","pailin"].filter(id=>G.F[id]&&G.F[id].camp==="player").map(id=>G.F[id].name).concat("Kru Daeng").join(" · ");
  addMail(G,{kind:"event",ev:"xgrt",from:K.name,title:"Merry Christmas",
    body:"No errands today. I just wanted to write to you.\n\nThis morning I hung a stocking at the camp gate. By evening someone had stuffed it full of unwashed hand wraps. I still haven't caught them.\n\nThank you for always being there at ringside. Rest well tonight, and we'll train again tomorrow."+"\n\n"+who});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xgrtMail(g||arguments[0]);}catch(e){console.error("xgrt mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xgrtMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xgrt")return _a(m);return m.done?`<p class="meta center">✦25 stardust collected</p>`:`<button class="btn primary" data-act="xgrtok" data-v="${m.id}">Collect ✦25 stardust</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xgrt"?(m.done?"":"act"):_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&!xgrtOn()&&G.mail.some(m=>m.ev==="xgrt"))G.mail=G.mail.filter(m=>m.ev!=="xgrt");};}
ACT.xgrtok=d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!=="xgrt"||m.done)return;m.done=true;G.dust=(G.dust||0)+25;save();AU.sfx("level");render();};
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xfun")return xfunLetterHTML(m);}catch(e){console.error("xfun letter",e);}return _l(m);};}

/* v1.91.490 (Man, 15 Dec: "SR — give it free"): the comedy-outfit party card, art by Man (all seven in costume on the sofa) — free for every save through Kru Daeng's letter, never in a gacha box */
const XFUN_CARD="xfun_team",XF=(n,f,t)=>({n,f,l:"xfun",t});
CARDS[XFUN_CARD]={c:"kati",r:"SR",t:"Comedy Costume Party",hint:"Christmas 2026 gift from Coach Daeng's letter",bg:"dorm_room",need:()=>false,steps:[
  XNa("The night after the costume vote, nobody would take their funny outfit off. The camp's living room turned into a party, and Coach Daeng secretly set a camera on the bookshelf"),
  XF("fah","happy","The last drumstick is Fah's! A gingerbread cookie is supposed to do the eating, not get eaten!"),
  XF("mali","happy","Mali already bit the little gingerbread cookie~ Its face looks just like Fah's"),
  XF("ploy","happy","…Who chose a box for me? I'm keeping my arms crossed until someone confesses"),
  XF("rin","happy","(laughing so hard she covers her mouth) …Sorry, Ploy. I calculated that I wouldn't laugh. The data was wrong"),
  XNa("Baiyok lies on the rug in her penguin suit, chin in her hands. Pailin in her bell costume lifts her glass of soda high, and the bell rings every time she laughs"),
  XF("kati","happy","Everyone, look at the camera! Coach is about to press it!"),
  {choice:[{t:"Raise your cocoa and clink mugs with everyone",fx:G=>["kati","mali","rin","ploy","fah"].forEach(id=>{if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",1);}),then:[XNa("The cocoa mugs clink, Pailin's bell rings along, and Ploy cracks a smile right as the flash goes off")]},
   {t:"Sneak one more photo of Ploy's grumpy face",fx:G=>{if(G.F.ploy)add(G,"ploy","bond",1);},then:[XF("ploy","happy","…Don't send that picture to Mum. …You already did? Fine. She'll probably like it")]}]},
  XNa("Coach Daeng framed that photo and hung it next to the timer group shot. Under the frame, in his wobbly handwriting: \"Our first Christmas together\"")]};
Object.assign(CARD_ART,{[XFUN_CARD]:{f:"sr_xfun_team",at:6}});
function xfunCardGive(G){if(!G)return false;G.cards=G.cards||{};if(G.cards[XFUN_CARD])return false;G.cards[XFUN_CARD]={n:1,lv:1,wk:absWeek(G),seen:false};try{save();}catch(e){}return true;}
function xfunLetterHTML(m){m.read=true;const newCard=xfunCardGive(G);const L=xmasOf(G),got=xfunHave(G),full=!!L&&(L.pts||0)>=XP_MAX;
  const st=got?"✅ Comedy Christmas Outfits received · change outfits with the “Outfit” button on a character's page":!L?"You haven't started the Christmas event yet · tap below to begin":full?"The joy gauge is full · go watch the Christmas night scene and get your gift":`Christmas joy ${L.pts||0} / ${XP_MAX} · fill it up, then come watch the finale`;
  const mb="Mailbox",kx="Christmas",alt="Preview of the Comedy Christmas Outfits: portraits and pixel sprites";const btn=got?`<button class="btn" data-act="mail">◂ ${mb}</button>`:!xmasOn()?"":`<button class="btn primary" data-act="${full?"xfinale":"evxmasmail"}">${full?"Watch the finale, get your gift":"Go to the Christmas event"}</button>`;
  const fr=" from ",cardTxt=newCard?"The SR card “Comedy Costume Party” is in your album · a free gift from Coach Daeng":"The SR card “Comedy Costume Party” is already in your album",cardBtn="View card";return `<button class="btn sm ghost mback" data-act="mail">◂ ${mb}</button><div class="letter px xfunl"><div class="lhead"><small>${fr}</small><b>${esc(m.from)}</b><small>${kx}</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>
   <div class="xfunprev"><img src="${ASSET}xfun_preview.webp" alt="${alt}" loading="lazy"></div>
   <p class="meta center">${cardTxt}</p><div class="center endbtns"><button class="btn sm gold" data-act="cardinfo" data-v="xfun_team">${cardBtn}</button></div>
   <p class="meta center">${st}</p><div class="center endbtns">${btn}</div></div><div class="mdelrow">${mailDelRow(m)}</div>`;}
Object.assign(ACT,{evxmasmail:()=>{UI.modal=null;xopenHub();}});
function xmasFinaleGo(){const L=xmasOf(G);if(!L)return;const first=!L.fin;
  if(!L.fun){L.fun=1;xmasNewLook(XFUN_IDS.filter(id=>xfunOk(G,id)));save();}
  if(first){L.fin=1;xfinQuiet(G);xUnlockDec(XFIN_DEC[0],XFIN_DEC[1]);for(const id of xmasWalkers(G))if(XFIN_GIFT[id]&&G.F[id])add(G,id,"bond",3);save();}
  UI.modal=null;playScene(xmasFinale(G),()=>{xopenHub();},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{xfinale:()=>xmasFinaleGo()});
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xmas"&&xmasOf(G))return xmasHubHTML(m);}catch(e){console.error("xmas hub",e);}return _l(m);};}

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas joy gauge, Tum/Tuy by letter, the manager's Santa hat, a Christmas camp-card theme ---------- */
const XP_TRACK=[{at:100,k:"dust",n:20,t:"Stardust ✦ 20"},{at:250,k:"hat",t:"The manager's Santa hat"},{at:450,k:"free",n:1,t:"1 free Christmas box pull"},{at:700,k:"theme",t:"Camp card theme “Christmas”"},{at:1000,k:"dust",n:80,t:"Stardust ✦ 80"},{at:1300,k:"srpick",t:"Pick 1 Christmas SR card"}];
const XP_MAX=XP_TRACK[XP_TRACK.length-1].at;
const xmasRew=k=>{try{const L=xmasOf(G);return !!(L&&L.rew&&L.rew[k]);}catch(e){return false;}};
function xpAdd(G,n,why){const L=xmasOf(G);if(!L||!n)return;const was=L.pts||0;L.pts=was+n;L.rew=L.rew||{};const got=[];
  for(const T of XP_TRACK){if(was<T.at&&L.pts>=T.at&&!L.rew["t"+T.at]){L.rew["t"+T.at]=1;
    if(T.k==="dust")G.dust=(G.dust||0)+T.n;else if(T.k==="free")G.xmasFree=(G.xmasFree||0)+T.n;else if(T.k==="hat")L.rew.hat=1;else if(T.k==="theme")L.rew.theme=1;else if(T.k==="srpick")L.rew.srpick=(L.rew.srpick||0)+1;got.push(T.t);}}
  try{toast(`🎄 Christmas joy +${n}${why?` (${why})`:""}${got.length?` · earned ${got.join(" · ")}`:""}`);}catch(e){}}
function xpGaugeHTML(L){const p=L.pts||0,pct=Math.min(100,p/XP_MAX*100),nx=XP_TRACK.find(T=>p<T.at),pick=(L.rew&&L.rew.srpick)||0;
  return `<div class="xhgauge"><div class="xhgh"><b>🎄 Christmas Joy</b><span class="num">${p}${p<XP_MAX?` / ${XP_MAX}`:""}</span></div>
   <div class="xhbar xgbar"><i style="width:${pct}%"></i>${XP_TRACK.map(T=>`<button class="xhnode ${p>=T.at?"on":""}" style="left:${T.at/XP_MAX*100}%" data-act="xpnode" data-v="${T.at}" aria-label="${T.at} pts: ${T.t}${p>=T.at?" (collected)":""}"><b>${p>=T.at?"✓":"🎁"}</b></button>`).join("")}</div>
   <p class="meta">${nx?`<b class="num">${nx.at-p}</b> more for ${nx.t}`:"Every reward collected!"} · ${L.fin?"":"Gauge full: the Christmas night scene + gifts from everyone (Comedy Christmas Outfits) · "}${xmasOn()?"Earn points from gifts, the Santa round-up and catching the fake reindeer (Auntie Taew's letters)":"Earn points from gifts and the Santa round-up"}</p>
   ${pick?`<button class="btn gold" data-act="xsrpick">🎁 Pick a Christmas SR card (${pick})</button>`:""}${G.flags&&G.flags.xbpick?`<button class="btn gold" data-act="xbpick">🏆 Pick your Best Camp card</button>`:""}</div>`;}
/* the last step: the player picks one Christmas SR they do not own yet */
function xsrPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&CARDS[k].r==="SR"&&cardOpen(G,k)&&!(G.cards||{})[k]);
  return `<h2>🎁 Pick 1 Christmas SR Card</h2><p class="meta">The last reward on the Christmas joy gauge · only cards you don't have yet</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xsrget" data-v="${k}" data-rarity="SR" style="--rc:${CARD_R.SR.c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>SR</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>You already have every Christmas SR card. Take ✦ 120 stardust instead</p><div class="center endbtns"><button class="btn gold" data-act="xsrget" data-v="dust">Take stardust</button></div>`}`;}
Object.assign(ACT,{
 xpnode:d=>{const T=XP_TRACK.find(x=>x.at===+d.v);if(T)toast(`🎁 ${T.at} pts: ${T.t}${(xmasOf(G).pts||0)>=T.at?" · collected":""}`);},
 xsrpick:()=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;UI.modal={type:"xsrpick"};render();},
 xsrget:d=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;L.rew.srpick--;if(d.v==="dust"){G.dust=(G.dust||0)+120;save();UI.modal=null;render();toast("Stardust ✦ +120");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v]){L.rew.srpick++;return;}G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`Got the card “${C.t}”`);}});
/* Tum and Tuy come by letter now, every other day while the event runs (after the first present run) */
const xdays=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);
function xtumMail(G){const L=xmasOf(G);if(!L||!xtumReady(G))return;if((G.mail||[]).some(m=>m.ev==="xtum"&&!m.done&&!m.expired))return;const t=todayStr();if(L.tmail&&xdays(L.tmail,t)<2)return;
  L.tmail=t;const T=xthief(L),tuy=T===XTUY;
  addMail(G,{kind:"event",ev:"xtum",from:"Auntie Taew, som tam stall by the temple",title:tuy?"Tuy's in a reindeer suit too!":"A fake reindeer is stealing presents!",
    body:tuy?"Manager dear, Tum's agreed to wash dishes, but his little brother Tuy in the red mask is sneaking round the camp in a reindeer suit too, with a sack even bigger than his brother's. Send the kids to catch him. I saw him circling the back fence today":"Manager dear, it's Tum the krathong-coin thief again. This year he's in a red-nosed reindeer suit dragging off a sack of the villagers' presents. I heard his bells out behind your camp. Send the kids to catch him, would you? Get the presents back and I'll treat everyone to moo kratha"});}
/* v1.91.326 (Man: "a letter that reminds the player what is still waiting in the event and what it gives; the button goes to the overview") —
   at most one a real day, the old reminder is taken away when a new one comes, Tum keeps his own letter */
function xremList(G){const L=xmasOf(G),td=todayStr(),R=[];if(!L||!xmasOn()||!L.runs)return R;
  if(xmasReady(G))R.push("🎁 Today's first gift round · fills the joy gauge");
  {const T=XMAS_TIERS[L.tier||0];if(T)R.push(`🎁 Reach ${T.min} points · gives ✦${T.dust}${XT_REW[L.tier||0]?" · "+XT_REW[L.tier||0]:""}`);}
  if(xgangOpen()&&!(L.grun&&!L.grun.done)){const left=XG_TIERS.slice().reverse().filter(T=>!(L.gtiers||{})[T[0]]);if(left.length)R.push(`🎅 Fake Santa round-up · ${left.map(T=>`Medal: ${T[1]} ${T[2]}+ gives ✦${T[3]}${T[4]?" ฿"+T[4].toLocaleString():""}`).join(" · ")}`);}
  else if(L.grun&&!L.grun.done)R.push(`🎅 Fake Santa round-up · unfinished, fight ${L.grun.k+1}/9`);
  if((L.tier||0)>=1){const W=xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td);if(W.length)R.push(`🌃 Walk the lights with ${W.map(id=>G.F[id].name).join(" · ")}${L.dress?" · closeness up + ✦":" · 3 days earns her Christmas outfit"}`);}
  if(xhOn(G)){const nx=XH_DEC.find(([n,s2,k])=>!decorOwned(G,s2,k));if(nx)R.push(`🔥 Gift hand-out hard mode ${nx[0].toLocaleString()}+ · earns the camp decor “${xhName(nx)}” (not sold in the shop)`);}
  if((G.xmasFree||0)>0)R.push(`🎰 Free Christmas machine pulls: ${G.xmasFree} times`);
  return R;}
/* v1.91.517 (Man): the finale has been seen = the event is done for this player. No more daily reminder from Kru Nuch, and the other Christmas letters arrive already read (still there to open and play) */
function xfinQuiet(G){const L=xmasOf(G);if(!L||!L.fin||!G.mail)return false;if(G.mail.some(m=>m.ev==="xrem"))G.mail=G.mail.filter(m=>m.ev!=="xrem");for(const m of G.mail)if(m.kind==="event"&&(m.ev==="xmas"||m.ev==="xtum"))m.read=true;return true;}
function xremMail(G){const L=xmasOf(G);if(!L||!xmasOn()||!L.runs||L.fin||L.noRem===xmasYr())return;const td=todayStr();if(L.remD===td)return;const R=xremList(G);L.remD=td;if(!R.length)return;
  G.mail=(G.mail||[]).filter(m=>m.ev!=="xrem");
  addMail(G,{kind:"event",ev:"xrem",from:"Teacher Nuch · Ban Doi Hom School",title:"The Christmas event is still waiting for you today",body:"Hello, manager! Today there are still "+R.length+" things you can still do.\n\n"+R.map(x=>"• "+x).join("\n")+"\n\nThe children send their thanks to Sirichai camp."});}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xrem")return `<button class="btn primary" data-act="xremgo">🎄 Go to the Christmas page</button>`;return _a(m);};}
ACT.xremgo=()=>{const m=(G.mail||[]).find(x=>x.ev==="xrem");if(m){m.read=true;m.done=true;}xopenHub();};
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){console.error("xtum mail",e);}};}
{const _e=evSettle;evSettle=function(m){if(m&&!m.done&&m.kind==="event"&&m.ev==="xtum"&&!xtumReady(G))m.done=true;return _e(m);};}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xtum"){const L=xmasOf(G);return m.done||!L||!xtumReady(G)?`<p class="meta center">Reindeer caught · Christmas joy added to the gauge</p>`:`<button class="btn primary" data-act="xtumopen">🦌 Go catch ${xthief(L).name.split(" ")[0]}</button><p class="meta center">2-round fight, no injuries · Win: Christmas joy +60 (lose: +20)</p>`;}return _a(m);};}
/* the manager's Santa hat (chibi) and the Christmas camp-card theme */

/* ---------- v1.91.29x (Man, 3 Dec 2026): the event announces itself — a one-time popup with the poster and the code, and a slim banner on the home screen ---------- */
const XMAS_CODE="XMASMOE69";
function xpopHTML(){const L=xmasOf(G),own=xmasPool(G).filter(k=>(G.cards||{})[k]).length;
  return `<div class="xpop"><img class="xpopimg" src="${ASSET+"xmas_pop.webp"}" alt="Christmas event poster: the Sirichai camp in Santa outfits">
   <h2>🎄 The Christmas event is here!</h2><p class="meta">Sirichai Camp's Santas · 4 Dec – 4 Jan</p>
   <ul class="xpopl"><li>🎁 Help hand out presents at Ban Doi Hom School (replayable)</li><li>🦌 Catch the fake reindeer · 🎅 Round up the fake Santas</li><li>🃏 Christmas card box: ${xmasPool(G).length} cards · a Santa hat for the manager</li></ul>
   <div class="xpcode"><small>Event code</small><b>${XMAS_CODE}</b></div>
   <div class="xpbtns">${L?`<button class="btn primary" data-act="xpopgo">Go to the event</button>`:`<button class="btn primary" data-act="xpopgo">Use the code and join</button>`}<button class="btn gold" data-act="xpopbox">🎄 See the Christmas box</button></div>
   <button class="btn ghost sm" data-act="closeModal">Later</button></div>`;}
/* v1.91.395 (journey test): the poster shows once per device, not once per save; the event stays in the mail and the event button */
const xpopSeen=()=>{try{localStorage.setItem("mtm_xpop_seen",String(xmasYr()));}catch(e){}};
const xpopDue=()=>{try{return !!(G&&xmasOn()&&!(G.flags&&G.flags.xpop)&&!(function(){try{const v=+localStorage.getItem("mtm_xpop_seen")||0;return v&&(v>1?v:2026)>=xmasYr();}catch(e){return null;}})()&&((G.flags&&G.flags.xpopN)||0)<3&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&UI.tab==="home"&&!newQuiet(G)&&obOpen("xpop"));}catch(e){return false;}};
/* Man (3 Dec 2026): light snow over the game while the event runs; off in scenes and fights, with reduced motion, or from Settings */
let xrDay="";
/* the v2.2 "what's new" card is the Christmas popup in the game (Rin posts the long version on Discord) */
{const _w=maybeWhatsNew;maybeWhatsNew=function(){try{const P=nextPatch();if(P&&P.id==="2.2"&&G){if(xmasOn())G.newsSeen="2.2";return;} /* before 4 Dec: keep it for later; from 4 Dec the Christmas popup takes its place */}catch(e){}return _w.apply(this,arguments);};}
function xsnowSync(){try{let el=document.getElementById("xsnow");const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on=!!G&&xmasOn()&&SETTINGS.snow!==false&&!rm;if(!on){if(el)el.remove();return;}if(el)return;
  el=document.createElement("div");el.id="xsnow";el.setAttribute("aria-hidden","true");let s="";
  for(let i=0;i<26;i++){const x=(i*37+11)%100,d=9+(i*7)%9,dl=-((i*13)%17),z=2+(i*5)%4,o=(.3+(i%4)*.12).toFixed(2);
    s+=`<i style="left:${x}%;width:${z}px;height:${z}px;opacity:${o};animation-duration:${d}s,${(d/3).toFixed(1)}s;animation-delay:${dl}s,${dl}s"></i>`;}
  el.innerHTML=s;document.body.appendChild(el);}catch(e){}}
{const _r=render;render=function(){if(xpopDue()){G.flags=G.flags||{};G.flags.xpopN=(G.flags.xpopN||0)+1; /* v1.91.325: counted as seen when it is closed or used — a tap elsewhere no longer loses it (at most 3 tries) */try{save();}catch(e){}UI.modal={type:"xpop"};}if(G&&xmasOn()){G.flags=G.flags||{};G.flags.xcc=1;const td=todayStr();if(xrDay!==td){xrDay=td;try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){}}} /* a game left open past midnight still gets the day's Tum letter */const r=_r.apply(this,arguments);xsnowSync();return r;};}
const xopenHub=()=>{G.flags=G.flags||{};if(!(xmasOf(G)&&xmasOf(G).old))G.flags.evAsk=1;if(!xmasOf(G))xmasRedeem();const m=(G.mail||[]).find(x=>x.ev==="xmas");if(m)UI.modal={type:"letter",id:m.id};else UI.modal={type:"xmhub"};render();save();};
Object.assign(ACT,{xpopgo:()=>{G.flags.xpop=1;xpopSeen();UI.modal=null;xopenHub();},xpopbox:()=>{G.flags.xpop=1;G.flags.evAsk=1;xpopSeen();UI.modal=null;if(!xmasOf(G))xmasRedeem();ACT.gopen({v:"xmas"});},xhome:()=>xopenHub(),xpopshow:()=>{UI.modal={type:"xpop"};render();}});
{const _cm=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="xpop"&&G){G.flags=G.flags||{};G.flags.xpop=1;xpopSeen();}return _cm.apply(this,arguments);};}
/* Man (3 Dec 2026): no home-screen event banner — the opening popup and the glowing letter are enough */

/* ---------- Man (3 Dec 2026): Discord camp-decorating contest (#แต่งค่ายคริสต์มาส) ----------
   Everyone who posts their camp gets XCAMP… by DM from Coach Daeng (✦130 — plain dust, because the codes arrive on 5 Jan after the Christmas box has closed).
   Coach Daeng draws 3 posters at the end: each gets a one-off XBEST… code by DM — gold frame + title on the camp card,
   and any Christmas card they pick. The bot writes only hashes of those codes to discord/xbest.json (public repo). */
const XC_SALT="siriCHAI-xmascamp";
function xcFnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function xcampCode(){return "XCAMP"+(xcFnv(XC_SALT+"|all").toString(36).toUpperCase()+"00000").slice(0,5);}
async function xbestOk(v){try{const r=await fetch("discord/xbest.json",{cache:"no-store"});if(!r.ok)return false;const j=await r.json();
  const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xbest|"+v));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  return Array.isArray(j.h)&&j.h.includes(h);}catch(e){return false;}}
function xcRedeem(v){if(!G)return false;G.flags=G.flags||{};
  if(v===xcampCode()){if(G.flags.xcamp){toast("This save has already used this code.");return true;}
    G.flags.xcamp=1;G.dust=(G.dust||0)+130;save();AU.sfx("level");toast("Thanks for showing off your camp! Stardust ✦ 130");return true;}
  if(/^XBEST[0-9A-Z]{6}$/.test(v)){if(G.flags.xbest){toast("This save already claimed the Best Camp prize");return true;}
    xbestOk(v).then(ok=>{if(!ok){AU.sfx("miss");toast("This code isn't active yet. If Coach Daeng just sent it, wait 5 minutes and try again");return;}
      G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 Congratulations! Best Christmas Camp 2026");});return true;}
  return false;}
{const _rc=redeemCode;redeemCode=function(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(v&&xcRedeem(v))return;return _rc.apply(this,arguments);};}
function xbPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&(CARDS[k].r==="SR"||CARDS[k].r==="SSR")&&!(G.cards||{})[k]).sort((a,b)=>(CARDS[b].r==="SSR")-(CARDS[a].r==="SSR"));
  return `<h2>🏆 Best Christmas Camp 2026</h2><p class="meta">Your camp card now has a gold frame and the title · pick 1 Christmas card you don't have yet</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xbget" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>${C.r}</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>You already own every Christmas SR and SSR card — take Stardust ✦ 300 instead</p><div class="center endbtns"><button class="btn gold" data-act="xbget" data-v="dust">Take Stardust</button></div>`}`;}
/* v1.91.469 (Man, 15 Dec): players who sent their camp card from the game (privately) are in the same 5 Jan draw.
   Their prize arrives in the game: discord/xwin.json holds only SHA-256 hashes of the winning camps' ids (the repo is public). */
let xwinDone="";
async function xwinCheck(){if(typeof G==="undefined"||!G||!G.flags||!G.flags.xshow||G.flags.xbest||!G.hofId||xwinDone===G.hofId)return;if(Date.now()<Date.UTC(2027,0,4,17))return;xwinDone=G.hofId;
  try{const r=await fetch("discord/xwin.json",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xwin|"+G.hofId));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    if(!Array.isArray(j.h)||!j.h.includes(h)||G.flags.xbest)return;
    G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 Congratulations! Coach Daeng drew your camp as Best-Decorated Camp of Christmas 2026");}catch(e){}}
setInterval(()=>{if(typeof UI!=="undefined"&&!UI.scene&&!UI.fight&&!UI.modal)xwinCheck();},20000);
Object.assign(ACT,{
 xbpick:()=>{if(G&&G.flags&&G.flags.xbpick){UI.modal={type:"xbpick"};render();}},
 xbget:d=>{if(!G.flags||!G.flags.xbpick)return;if(d.v==="dust"){G.flags.xbpick--;G.dust=(G.dust||0)+300;save();UI.modal=null;render();toast("Stardust ✦ +300");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v])return;G.flags.xbpick--;G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`Got the card “${C.t}”`);}});

/* ---------- Man (3 Dec 2026): Christmas camp decor — the shop sells all of it during the event; one piece a week is free for playing the event ----------
   Man drew all 24 pieces (+ the 4 matching training yards and the event versions of the buildings); art:1 pieces show once their layer is in a/camp/. */
const XDEC={tree:{xfir:{name:"Santa Christmas Tree",r:"SR",price:38000,art:1},xbells:{name:"Golden Bells Tree",r:"SR",price:38000,art:1},xholly:{name:"Holly Frangipani",r:"R",price:30000,art:1},xblossom:{name:"Twinkle Blossom",r:"R",price:30000,art:1}},
 gate:{xsanta:{name:"Santa Arch",r:"R",price:22000,art:1},xever:{name:"Evergreen Arch",r:"R",price:22000,art:1},xcandy:{name:"Candy Cane Arch",r:"R",price:22000,art:1},xstar:{name:"Starlight Arch",r:"SR",price:32000,art:1}},
 ring:{xsanta:{name:"Santa Ring",r:"SR",price:42000,art:1},xever:{name:"Evergreen Ring",r:"SR",price:42000,art:1},xcandy:{name:"Candy Cane Ring",r:"SR",price:42000,art:1},xstar:{name:"Starlight Ring",r:"SR",price:52000,art:1}},
 vehicle:{xsanta:{name:"Santa Rot Daeng",r:"SR",price:48000,art:1},xever:{name:"Evergreen Minibus",r:"SR",price:48000,art:1},xcandy:{name:"Candy Cane Van",r:"SR",price:48000,art:1},xstar:{name:"Starlight Tuk-tuk",r:"SR",price:48000,art:1}},
 track:{xsanta:{name:"Santa Track",r:"R",price:20000,art:1},xever:{name:"Evergreen Track",r:"R",price:20000,art:1},xcandy:{name:"Candy Cane Track",r:"R",price:20000,art:1},xstar:{name:"Starlight Track",r:"SR",price:28000,art:1}},
 bags:{xsanta:{name:"Santa Bag",r:"R",price:12000,art:1},xever:{name:"Evergreen Bag",r:"R",price:12000,art:1},xcandy:{name:"Candy Cane Bag",r:"R",price:12000,art:1},xstar:{name:"Starlight Bag",r:"R",price:16000,art:1}}};
for(const [slot,O] of Object.entries(XDEC))for(const [k,v] of Object.entries(O))CAMP_DECOR[slot].items[k]={...v,shop:1,xm:1};
/* v1.91.326 (Man: "is there enough camp decor in the event?") — the round-up medals and the joy-gauge finale give decor too; those pieces leave the shop */
const XG_MED_DEC={bronze:["bags","xever"],silver:["track","xever"],gold:["ring","xever"]},XFIN_DEC=["tree","xholly"];
for(const [m,[slot,key]] of Object.entries(XG_MED_DEC)){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`Fake Santa round-up medal: ${{bronze:"Bronze",silver:"Silver",gold:"Gold"}[m]}`;}
{const D=CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]];D.shop=0;D.xq="Christmas night scene (full joy gauge)";}
function xUnlockDec(slot,key){G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(G.decorUnlocks[slot].includes(key))return false;G.decorUnlocks[slot].push(key);return true;}
/* v1.91.326: the starlight set (and the golden bells tree) leave the shop — they come only from the hard gift mode (XH_DEC) */
for(const [n,slot,key] of XH_DEC){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`Gift hard mode ${n.toLocaleString()}+ points`;D.r="SR";}
/* colours count in the yearly camp beauty contest: santa red, evergreen green, candy cane white, starlight gold; the trees by what they look like */
{const TC={xsanta:"red",xever:"green",xcandy:"white",xstar:"gold",xfir:"green",xbells:"gold",xholly:"white",xblossom:"pink"};
 for(const [slot,O] of Object.entries(XDEC))for(const k of Object.keys(O))DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{[k]:TC[k]});}
/* a drawn piece shows once its layer for the painted camp is in a/camp/ (the build lists them in __MTM_CAMPART); a tree also needs its 8-frame sheet, leaf layer and CA_TREE entry */
const XDEC_PFX={tree:"tree_",gate:"gate_",ring:"ring_",vehicle:"car_",track:"track_",bags:"bag_"};
function xdecArt(slot,key){const L=(typeof window!=="undefined"&&window.__MTM_CAMPART)||[];if(!L.includes(XDEC_PFX[slot]+key+".webp"))return false;
  return slot!=="tree"||(L.includes("leaf_"+key+".webp")&&typeof CA_TREE!=="undefined"&&!!CA_TREE[key]);}
function decorOwned(G,slot,key){return !!(G&&G.decorUnlocks&&G.decorUnlocks[slot]&&G.decorUnlocks[slot].includes(key));}
function decorVis(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D)return false;
  if(D.art&&!xdecArt(slot,key))return false;
  if(D.xm&&!xmasOn()&&!decorOwned(G,slot,key))return false;return true;}
/* the free piece of each event week: drawn pieces first once they exist, the coded ones fill in */
const XDEC_FREE=[["bags","xsanta"],["track","xsanta"],["gate","xsanta"],["tree","xfir"],["ring","xsanta"],["vehicle","xsanta"],["bags","xcandy"],["gate","xcandy"]];
const xwk=()=>{const t=todayStr();return t<XMAS_FEST.from?0:Math.min(4,Math.floor(xdays(XMAS_FEST.from,t)/7));};
function xdecFree(G){return XDEC_FREE.filter(([s,k])=>decorVis(G,s,k)||decorOwned(G,s,k));}
function xdecClaimable(G){const L=xmasOf(G);if(!L||!xmasOn())return null;const weeks=(L.xw||[]).length,got=L.xdec||0,list=xdecFree(G);
  if(got>=weeks)return null;const nx=list.slice(got).find(([s,k])=>!decorOwned(G,s,k));return nx||null;}
{const _xa=xpAdd;xpAdd=function(G,n){const L=xmasOf(G);if(L&&n){L.xw=L.xw||[];const w=xwk();if(!L.xw.includes(w))L.xw.push(w);}return _xa.apply(this,arguments);};}
{const _xg=xpGaugeHTML;xpGaugeHTML=function(L){const h=_xg.apply(this,arguments);if(!xmasOn())return h;/* v1.91.580: the weekly free decor belongs to the real festival */const c=xdecClaimable(G),got=L.xdec||0;
  const box=c?`<div class="xdec"><span class="xdec-ic">🎁</span><span><b>Decor of the week</b><small>${esc(CAMP_DECOR[c[0]].items[c[1]].name)} · free for playing the event this week</small></span><button class="btn sm gold" data-act="xdecget">Claim</button></div>`
   :`<p class="meta xdec-line">🎄 One free camp decor piece a week ${got?` · claimed: ${got} sold`:""} · come back next week for the next one</p>`;
  return h+box;};}
ACT.xdecget=()=>{const L=xmasOf(G),c=xdecClaimable(G);if(!L||!c)return;const [slot,key]=c;L.xdec=(L.xdec||0)+1;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];
  if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor=G.decor||{};G.decor[slot]=key;save();AU.sfx("gift");render();toast(`Got “${CAMP_DECOR[slot].items[key].name}” — it's up in your camp now`);};

/* v1.91.340 (Man): Nang Tani's Christmas outfit — once per festival-time camp, leave her a present at the banana grove (or her shrine).
   Pick one of three; whichever it is, she turns up in the dream that night wearing the outfit, and wears it in dream fights during the festival. */
CAMP_ACTIONS.xm_tani_gift={get name(){return typeof G!=="undefined"&&G&&G.gh&&G.gh.shrine?"Offer a Christmas present at Nang Tani's shrine":"Leave a Christmas present at the banana grove";},
  desc:"Once only · pick a present for Nang Tani · unlocks her Christmas outfit",cost:500,
  get hidden(){try{return typeof G==="undefined"||!G||!xmasOn()||!G.gh||!G.gh.on||!!G.gh.xg;}catch(e){return true;}}};
function xtGiftScene(G){const S=G.gh,sh=!!S.shrine,give=(k,m)=>G2=>{S.xg=k;S.merit=Math.min(100,(S.merit||0)+m);S.mw=typeof gameWeek==="function"?gameWeek(G2):S.mw;};
  const dream={n:"nar",bg:"dream",t:"That night you dream of the banana grove, every tree wrapped in blinking red and green lights."};
  return [XN(sh?"Christmas Eve. You carry a small gift box to Nang Tani's shrine by the banana grove. The fairy lights from the front only reach halfway.":"Christmas Eve. You carry a small gift box to the banana grove behind the camp. The fairy lights from the front only reach halfway.","camp_night"),
    XNa("What should go in the box?"),
    {choice:[
      {t:"Khanom tom wrapped in red paper with a green bow",fx:give("khanom",3),then:[XNa("You set the box at the foot of the banana trees. The leaves stir softly, though there's no wind."),dream,
        XTN("Hmph… nicely wrapped. I haven't unwrapped a present in a long time."),XTN("Your khanom tom is a little too sweet. I ate them all anyway. Don't ask how many.")]},
      {t:"Three-coloured silk with gold stars",fx:give("silk",8),then:[XNa("You tie the silk around the biggest banana tree. The gold stars catch the fairy lights and twinkle."),dream,
        XTN("Silk with stars on it… tied so tight. Afraid I'll run off?"),XTN("…Prettiest tree in the grove now. The others are all jealous of me. Heh heh.")]},
      {t:"A little Santa hat",fx:give("hat",3),then:[XNa("You set the little Santa hat on a banana stalk. The white pom-pom sways in the breeze. When you look back, the hat is gone."),dream,
        XTN("Someone left this hat lying around. I'm only trying it on."),XTN("…Don't stare! I'm not embarrassed!")]}]},
    XTN("I saw the children in town wearing these everywhere, so I tried one. I don't like it! I'm just trying it on."),
    XTN("Any night I come to box your people in a dream, I'll wear this. Call it a present in return."),
    {inject:G2=>[XNa(`🎄 Nang Tani's Christmas outfit unlocked · during the festival she wears it in dream fights · camp merit +${G2.gh.xg==="silk"?8:3}`)]}];}
{const _c=ACT.campact;ACT.campact=function(d){if(d&&d.v==="xm_tani_gift"){UI.cfxIds=null;const note=doCampAction(G,d.v);if(note==null)return;UI.modal=null;save();
    playScene(xtGiftScene(G),()=>{save();render();},{bg:"camp_night",look:"casual"});render();return;}return _c.apply(this,arguments);};}
