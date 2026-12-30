/* v1.91.582 (Man, 29 Dec: "I want the camp's girls to react to the regional girls a lot, so it feels alive; the camp's girls are always thrilled to go up-country and keep begging the manager to take them travelling;
   Baibua says กิ๋นข้าวรึยังเจ้า, สักกำบ๋อ, จะยะจะไดดี, บ่เป็นหยังเจ้า, and calls the manager อ้ายผู้จัดการเจ้า / อ้ายเจ้า; find small habits like that for the others too").
   Habits: Baibua asks everyone whether they have eaten, and apologises first · Tabtim calls people to come and eat, laughs too loud, runs out of words (เบิดคำสิเว้า) · Chaba says two syllables, has a cousin on every corner
   (southerners love tracing kin), ได้แรงอก when she is pleased, อย่าหวังเหวิด when she comforts · Alicia says เกรงใจ and takes it anyway, and her country "จ้ะแม่ จ้า" slips out.
   Sources of the words: Man (Northern), Thairath and Sanook word lists (Isan, Southern); no native speaker has read the Isan and Southern lines yet. */
/* ---------- how Baibua calls the manager: อ้าย (elder brother) / ปี้ (elder sister) + ผู้จัดการ; once they are a couple only อ้าย / ปี้. Thai only, on every screen where she speaks ---------- */
{const _n=nameCall;nameCall=function(n,t){const r=_n(n,t);if(n!=="baibua"||typeof r!=="string"||typeof G==="undefined"||!G||(window.LANG&&window.LANG!=="th"))return r;const a=(G.player||{}).gender==="f"?"You":"You";
  if(typeof isLov==="function"&&G.F.baibua&&isLov(G,"baibua"))return r.replace(/(?:อ้าย|ปี้|พี่)?ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,a);
  return r.replace(/(^|[^ก-๛]|[ก-๛])ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,(m,p,i,S)=>/(อ้าย|ปี้|พี่)$/.test(S.slice(0,i+p.length))?m:p+a+" Manager");};}
/* ---------- the camp's girl and the region's champion, at the hotel before the bout: [champion, girl, lines] ---------- */
const RL_MIX=[
["baibua","kati",[["baibua","Kati, have you eaten yet?"],["kati","I have! …But if there's sticky rice, then no, I haven't"],["baibua","I brought two bunches"]]],
["baibua","kati",[["kati","Baibua! That spinning elbow, show Fah again!"],["baibua","One more time? …Mind the hotel lamp"],["nar","The hotel lamp did not survive"]]],
["baibua","mali",[["mali","Cold, Baibua~? Mali will hug you"],["baibua","It's… it's all right… I'm wearing three layers"],["mali","Then hug Mali~ Mali's only wearing one"]]],
["baibua","mali",[["mali","This sarong really suits you, Baibua~"],["baibua","What should I do… if I wear it, will people look?"],["mali","They will~ Mali will, for one"]]],
["baibua","rin",[["rin","Since the hotel door, Baibua has bowed to twenty-three people"],["baibua","Sorry… one of them was a drinks machine"]]],
["baibua","rin",[["baibua","Rin, there's a short cut to the ring near here"],["rin","That's not on the map… could you draw it for me?"],["baibua","Turn at the white buffalo. If the buffalo isn't there, you're lost"]]],
["baibua","ploy",[["ploy","Baibua, why are you walking so far behind?"],["baibua","I didn't want to be in the way"],["ploy","…Walk here, beside me"]]],
["baibua","ploy",[["baibua","Ploy, have you eaten yet?"],["ploy","Not yet… have you?"],["baibua","I forgot to ask myself"]]],
["baibua","fah",[["fah","Baibua! Louder! Fah can't hear you!"],["baibua","HAVE YOU EATEN YET?!"],["fah","We heard! The whole market heard!"]]],
["baibua","fah",[["fah","Baibua, be naughty for once. Show Fah"],["baibua","…I'm not naughty"],["fah","There! That was naughty!"]]],
["tabtim","kati",[["tabtim","Kati! Come and eat with me!"],["kati","I just ate"],["tabtim","That was the last meal. This is a new one!"]]],
["tabtim","kati",[["kati","How many chillies are in this?"],["tabtim","Just a few. Twelve"],["kati","Doesn't \"a few\" mean a few?!"]]],
["tabtim","mali",[["mali","Tabtim~ teach Mali to dance"],["tabtim","Turn your wrist, smile sweetly… so cute! I give up!"]]],
["tabtim","mali",[["tabtim","Your coconut pancakes are so good! Swap for grilled chicken?"],["mali","Deal~ One pancake per chicken"],["tabtim","Ouch! This seller's ruthless!"]]],
["tabtim","rin",[["rin","Tabtim's laugh is 96 decibels"],["tabtim","How about this one? Ha ha ha ha!"],["rin","…The meter has stopped working"]]],
["tabtim","rin",[["tabtim","Rin, tell a joke! Stop making that coach face"],["rin","This is my joking face"],["tabtim","No words left…"]]],
["tabtim","ploy",[["tabtim","Ploy! We're home! Speak Isan with me!"],["ploy","…Tasty?"],["tabtim","I'm crying!"]]],
["tabtim","ploy",[["ploy","Why are you carrying four baskets of rice?"],["tabtim","In case my friends get hungry!"],["ploy","How many friends do you have?"],["tabtim","And for the friends of my friends!"]]],
["tabtim","fah",[["fah","Loudest laugh pays!"],["tabtim","No way, the loudest should eat free!"],["nar","The owner asks them both to quiet down, then gives them a free plate of larb"]]],
["tabtim","fah",[["tabtim","Fah, quick! The parade truck's here!"],["fah","Last one to the truck washes the dishes!"],["nar","They only come back when the parade truck turns its engine off"]]],
["chaba","kati",[["kati","Chaba, is the sea pretty today?"],["chaba","…Hm."],["kati","How beautiful?"],["chaba","…Tasty."]]],
["chaba","kati",[["chaba","…Kati, quick"],["kati","What happened?!"],["chaba","…Ghost crab"],["nar","The two of them crouch and watch ghost crabs for half an hour"]]],
["chaba","mali",[["mali","Chaba~ did you miss Mali?"],["chaba","…No."],["mali","You're carrying two boxes of salted eggs~"],["chaba","…They're heavy. Hold these"]]],
["chaba","mali",[["mali","That's a cousin, that's a cousin. How many do you have, Chaba?"],["chaba","…Never counted. It'd take all day"]]],
["chaba","rin",[["rin","Chaba answers in three syllables on average"],["chaba","…Two"],["rin","Figure corrected"]]],
["chaba","rin",[["rin","When will it rain here?"],["chaba","…Count to ten"],["nar","It rains at nine"]]],
["chaba","ploy",[["nar","Ploy and Chaba stand watching the sea for twenty minutes. Neither says a word"],["ploy","…Good talk"],["chaba","…Mm. That felt good"]]],
["chaba","ploy",[["chaba","…Hand"],["ploy","What?"],["chaba","…Loose wrap. I redid it"],["ploy","…Thanks."]]],
["chaba","fah",[["fah","Chaba! Give us a smile!"],["chaba","…I am smiling"],["fah","Where?!"],["chaba","…On the inside"]]],
["chaba","fah",[["fah","Southern curry contest! First to drink water loses!"],["fah","Water! Water! Water!"],["chaba","…That's the kids' curry"]]],
["alicia","kati",[["kati","Alicia, you're pretty every day. What time do you get up?"],["alicia","Four …but I woke up like this."],["kati","That's four in the morning!"]]],
["alicia","kati",[["alicia","Kati, sorry to bother you. Hold the light for me?"],["kati","Sure! This high?"],["alicia","A little higher… sorry, again"]]],
["alicia","mali",[["mali","Alicia~ take a photo with Mali"],["alicia","Fine. One photo"],["nar","Forty-seven photos. Alicia asked for every extra one"]]],
["alicia","mali",[["alicia","Eek! Goodness gracious! A gecko!"],["mali","Alicia's Thai is perfect~"],["alicia","…I mean, oh my god."]]],
["alicia","rin",[["alicia","Rin, I have two million followers"],["rin","I have twelve notebooks"],["alicia","…Why do I feel like I lost?"]]],
["alicia","rin",[["rin","In yesterday's stream you blinked \"hungry\" in Morse code"],["alicia","…And nobody else noticed"],["rin","Here's a boxed lunch"]]],
["alicia","ploy",[["ploy","Someone's photographing you from the bushes"],["alicia","That's my crew"],["ploy","…In all three bushes?"]]],
["alicia","ploy",[["alicia","Ploy, teach me to look fierce"],["ploy","This is my normal face"],["alicia","Exactly. Teach me"]]],
["alicia","fah",[["fah","Princess! Can you eat at a roadside curry stall?"],["alicia","I don't want to trouble the auntie… two plates, please. With fried eggs"],["fah","Fah likes this princess!"]]],
["alicia","fah",[["alicia","Fah, I need someone to chase me for a clip"],["fah","Fah'll really chase you!"],["nar","Alicia has never run so fast. The clip got a million views"]]]];
/* the first thing one of them says in the room */
const RL_WOW={
 north:{kati:"Real fog! Manager, can I catch it?",mali:"So cool~ Mali finally gets to wear scarf number one!",rin:"It's nine degrees cooler here than at camp… I am smiling, by the way",ploy:"The earth smells different here… it's nice",fah:"Fah is higher than the sky! …Get it?!"},
 isan:{kati:"The sky's so wide! Can I run around the field?",mali:"Can you hear the khaen~? Mali's feet are moving by themselves",rin:"Nineteen papaya-salad stalls within five hundred metres. I've planned a route",ploy:"…It smells just like when I was little",fah:"Hey! Grilled chicken there! And over there! Fah's done for!"},
 central:{kati:"The old temples are so beautiful! I want to bow to every single Buddha!",mali:"A shop full of Thai sweets~ Mali would like to try every tray",rin:"This city has centuries of history. We have four hours… we'll have to run",ploy:"Nice breeze by the river… can we sit a bit longer?",fah:"A boat! Hey! Fah wants to drive it!"},
 south:{kati:"The seaaa! Can I run in with my clothes on?",mali:"The smell of the sea~ Mali's home! Follow me!",rin:"A wave comes every six seconds. I've counted for ten minutes… no reason. I just like it",ploy:"Look at them. They never run that fast in training",fah:"Fah and the sea are the same colour! Take a photo, quick quick!"},
 any:{kati:"I'm just popping out for a walk! Only three hours!",mali:"They have tiny soaps~ Mali has collected eight hotels' worth",rin:"I've planned our sightseeing by the minute. We're already two minutes late",ploy:"Can I have the bed by the window? …I want to see the morning",fah:"Fah jumps on the bed first! …It's hard"}};
/* the night after the bout: hers first, then one of ours */
const RL_AFTER={W:{
 baibua:["We won! I clapped until my hands went red","You were wonderful… let's all eat together tonight. My treat"],tabtim:["Amazing! I cheered till my voice was gone!","Come on, eat with me! The fighter eats first, the fans eat more!"],
 chaba:["…That felt good","…Really good"],alicia:["Yes!! …I mean, that was nice","I filmed every angle. Sorry, but I'm posting it tonight"],
 kati:["Manager! The whole arena was shouting our camp's name!","I'm eating twice tonight. Once for the win, once for the party!"],mali:["We won, so we go sightseeing~ You promised","Mali has hugged everyone~ Only you are left, Manager"],
 rin:["I had us winning at 61%… but I'd already bought fireworks","I shouted twice. There are witnesses"],ploy:["…Well done, everyone","I heard you louder than anyone in there"],fah:["Fah said so! Fah said so back in the car!","Party! Party! Which place stays open latest?!"]},
 L:{baibua:["It's all right… one more time. Next time you'll do it","I don't know what to do… would you like some sticky rice?"],tabtim:["Never mind! Rest today, try again another day!","Eat some spicy papaya salad first. Then you can blame the tears on the chillies"],
 chaba:["…Don't worry. There'll be new waves tomorrow","…Does it hurt? …Here. Balm. My cousin makes it"],alicia:["Hey. They clapped longer for you than when I win","Sorry, but no crying, please. Or I'll start too"],
 kati:["Let's come again next time. I know the way now","I'm still proud. I just… want an ice cream first"],mali:["You still get hungry when you lose~ Let's go eat","Can Mali have a hug? …Mali's the one who needs it"],
 rin:["Three things we can fix. I've written them all down","Tonight's data is worth more than a win… though I'd have liked the win too"],ploy:["Losing on their home ground is no shame… not coming would be","Head up. We're not going home today anyway"],fah:["Fah's not crying! It's the chicken smoke!","Remember this ring! Fah's coming back to stomp it flat!"]}};
/* ---------- picking, so that nothing comes round before the rest has been heard ---------- */
function rlNext(G,key,L){const R=G.region,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=L.map((_,i)=>i).filter(i=>!seen.includes(i));if(!P.length){M[key]=[];P=L.map((_,i)=>i);}const i=P[Math.floor(Math.random()*P.length)];M[key].push(i);return L[i];}
const rlF=(n,t)=>n==="nar"?{n:"nar",t}:{n,f:/!$|~$|ฮ่า/.test(t)?"happy":/^…|บ่…/.test(t)?(n==="baibua"||n==="ploy"?"flustered":"happy"):"happy",l:"casual",t};
/* the hotel, before the bout: one of ours is thrilled to be there, then the champion of the region drops by (not on the day she met the camp at the petrol station) */
function rlArrive(G,T,girls){try{const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],ids=girls.map(g=>g.id).filter(i=>RL_WOW[r][i]);if(!ids.length)return [];const out=[],R=G.region,k=ids[((R.rlN=(R.rlN||0)+1))%ids.length],W=(R.rlW=R.rlW||{})[r+k]?RL_WOW.any[k]:RL_WOW[r][k];R.rlW[r+k]=1;out.push(rlF(k,W));
  if(T.fa||T.series)return out;const pool=RL_MIX.map((m,i)=>[m,i]).filter(([m])=>m[0]===cid&&ids.includes(m[1]));if(!pool.length)return out;const key="mx"+cid,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=pool.filter(([,i])=>!seen.includes(i));if(!P.length){M[key]=[];P=pool;}
  const [m,i]=P[Math.floor(Math.random()*P.length)];M[key].push(i);if(!(R.joined&&R.joined[cid]))out.push({n:"nar",t:RL_POP[cid]});for(const l of m[2])out.push(rlF(l[0],l[1]));return out;}catch(e){return [];}}
const RL_POP={baibua:"A very soft knock at the door. Baibua has dropped by",tabtim:"Tabtim's voice reaches the room two minutes before she does",chaba:"You turn around and Chaba is sitting by the window. Nobody saw her come in",alicia:"A flash goes off at the door. Alicia's here"};
/* the first night after the bout */
function rlAfter(G,T){try{if(T.rlA||T.series)return [];T.rlA=1;const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],K=T.won?"W":"L",ids=roadRiders(G).map(f=>f.id).filter(i=>RL_AFTER[K][i]&&i!==cid&&CANON_IDS.includes(i));if(!ids.length)return [];const g=ids[Math.floor(Math.random()*ids.length)],o=[];
  o.push(rlF(cid,rlNext(G,"af"+K+cid,RL_AFTER[K][cid])));o.push({...rlF(g,rlNext(G,"af"+K+g,RL_AFTER[K][g])),f:K==="L"&&(g==="kati"||g==="mali")?"sad":K==="L"&&g==="fah"?"pout":"happy"});return o;}catch(e){return [];}}
/* ---------- "take us travelling!": now and then, when the car has stood still for a while ---------- */
const RL_BEG=[
{g:["mali","kati"],L:[["nar","Kati and Mali spread a map on the dinner table. Seventeen places are circled in red"],["mali","Manager~ let's go to the sea, please please please"],["kati","I've finished all my training! …Next month's too!"]]},
{g:["fah","rin"],L:[["nar","Fah has been sitting on the camp car's bonnet since morning and won't get down"],["fah","Anywhere! Fah's sick of this wall, and the wall's sick of Fah!"],["rin","The battery will die if the car stands too long… is that a convincing reason?"]]},
{g:["ploy","mali"],L:[["nar","Ploy puts the car keys beside your plate and goes on eating in silence"],["ploy","…No. I don't want to go anywhere. I just put them there"],["mali","Ploy's already packed~ Mali saw"]]},
{g:["fah","kati"],L:[["nar","This morning everyone is lifting suitcases instead of dumbbells"],["fah","Coincidence! They're just the right weight!"],["kati","And there are three days of clothes in it. What a coincidence"]]},
{g:["rin","mali"],L:[["nar","Someone has added to the training board: \"Friday: seafood-eating practice\""],["rin","It's Mali's handwriting, but I agree with it"],["mali","Rin helped with the spelling~"]]},
{g:["ploy","kati"],L:[["nar","Kati has taped postcards from other provinces all around the heavy bag"],["kati","Kick and look, kick and look. It's like travelling… well, a tiny bit"],["ploy","…Just take them. She's been sighing all day"]]}];
const RL_YES={kati:"Yay! I'll wait in the car! …I haven't even changed!",mali:"Yay~! Mali will go tell everyone!",rin:"I've prepared four routes. Take your pick",ploy:"…I'll go start the car",fah:"Fah gets the front seat! Fah called it!"},
 RL_NO={kati:"…Okay. I'll keep the map under my pillow, then",mali:"Okay~ but Mali will ask again tomorrow",rin:"Understood. I'll ask again in 168 hours",ploy:"…Mm. I'll leave the keys here, then",fah:"Hmph! Fah's going to sit on the car and wait!"};
function rlBeg(G,done){try{const R=G.region,now=gameWeek(G);if(!R||G.demo||!R.gala||!R.galaDone||R.trip||typeof REGION.travelOk==="function"&&!REGION.travelOk(G)||(R.final&&!R.final.won))return false;if(R.rlTrip==null)R.rlTrip=now;const tw=REGION.tripWeek(G);if(tw!==G.week&&tw!==G.week+1)return false;
  const last=Math.max(R.rlBegAt||0,(R.nextTripAbs||RG_TRIP_GAP)-RG_TRIP_GAP,R.rlTrip);if(now-last<4||now-(R.rlBegAt||-99)<6)return false;const here=new Set(rgCampGirls(G)),L=RL_BEG.filter(b=>b.g.every(i=>here.has(i)));if(!L.length)return false;
  const b=L[(R.rlBegN=(R.rlBegN||0)+1)%L.length],w=b.g[0];R.rlBegAt=now;let go=0;
  playScene([...b.L.map(l=>rlF(l[0],l[1])),{n:"nar",t:"Take them on a trip?",choice:[{t:"Let's go! Pick a province ▸",fx:G2=>{go=1;add(G2,w,"bond",1);},then:[{n:w,f:"happy",l:"casual",t:RL_YES[w]}]},{t:"Let's train first",nk:1,then:[{n:w,f:"pout",l:"casual",t:RL_NO[w]}]}]}],()=>{save();done();
    if(go){let n=0;const open=()=>{if(++n>40)return;if(typeof G==="undefined"||UI.modal||UI.scene||UI.montage||UI.fight||(G.pops&&G.pops.length)){setTimeout(open,300);return;}if(!G.region.trip&&ACT.rgtravel)ACT.rgtravel({});};setTimeout(open,350);}},{bg:"camp_day",look:"casual"});return true;}catch(e){return false;}}
/* ---------- the yard: the champions talk with the camp, and the camp talks about going away (pixel.js asks for these) ---------- */
const CTALK_RG=[
 [["B","Have you eaten yet?"],["k","I ate! Three times already"]],
 [["B","Have you eaten yet?"],["c","You've asked me five times. I'm stuffed"]],
 [["B","I'm sorry…"],["r","Baibua is apologising to the heavy bag"]],
 [["m","Baibua~ sing another one!"],["B","One more time…? I'm shy"]],
 [["f","Baibua! Shout it!"],["B","…Fight"]],
 [["p","Your elbow's cut. Get it treated"],["B","It's all right…"]],
 [["T","Come on, eat with me!"],["c","It's not even noon! Train first!"]],
 [["T","Having fun?"],["p","…Fun"],["T","Ploy spoke Isan!!"]],
 [["T","Ha ha ha ha!"],["r","Every chicken in the village just jumped"]],
 [["k","Tabtim, how many chillies today?"],["T","Just a few… eleven"]],
 [["T","No words left…"],["f","Tabtim's quiet! It's going to rain!"]],
 [["m","Chaba's smiling. Mali can tell~"],["C","…I'm not smiling"]],
 [["C","…Hurry"],["k","I can't keep up, Chaba!"]],
 [["f","Chaba, say something!"],["C","…Something"]],
 [["C","…That felt good"],["c","Another bag's torn!"]],
 [["r","Chaba fixed the fan"],["C","…I just looked at it. It got better"]],
 [["A","So sorry to ask, but may I borrow the fan?"],["f","That's the third one you've borrowed!"]],
 [["A","Rin, am I glowing?"],["r","It's sweat"]],
 [["A","Yes, Mum. Yes…"],["k","We heard that!"],["A","No, you didn't."]],
 [["A","We're live, everyone smile!"],["c","I am smiling!"],["A","…Coach, is that a smile?"]],
 [["B","Tabtim, a little quieter, please"],["T","This is me whispering!"]],
 [["T","Chaba, say something, please!"],["C","…Please"]],
 [["A","Chaba, smile!"],["C","…I smiled. Yesterday"]]];
const CTALK_BEG=[
 [["me",""],["m","Manager~ the sea misses Mali"]],
 [["me",""],["k","Manager! When do we get to ride again?"]],
 [["me",""],["f","Hey! Take us somewhere! …A fight's fine too!"]],
 [["me",""],["r","The camp car hasn't moved in days… I'm only reporting it"]],
 [["me",""],["p","…My bag's packed. In case anyone asks"]],
 [["k","North!"],["m","South~"],["f","Let's do both!"]],
 [["f","Fah polished the car for you!"],["c","Why wash it?"],["f","A clean car wants to be driven!"]],
 [["m","Where do you want to go, Ploy~?"],["p","Anywhere, as long as someone else drives"]],
 [["k","Rin, how far could we go?"],["r","That depends on the manager"]]];
window.ctalkRG=(G,mood)=>{const o=[],R=G&&G.region;if(!R||!regionOn())return o;if(R.joined&&Object.keys(R.joined).length)o.push(CTALK_RG,CTALK_RG);if(R.galaDone&&!R.trip&&mood!=="night"&&gameWeek(G)>=(R.nextTripAbs||0))o.push(CTALK_BEG);return o;};
