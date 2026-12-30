/* ================= v1.91.593 (Man, 30 Dec 2026): Children's Day, Chinese New Year and Valentine — built, and hidden =================
   "build the three of them now but keep them hidden; judge how long each should run and what it gives; a fun, new story, old ways of playing mixed with new ones"
   This file is the door: the dates, the letter, the switch and the loader. Everything a player only needs once an event is open (scenes, games, music, pictures) sits in fest.js,
   a file of its own like region.js, so nobody downloads it before. Before its first day nothing of an event shows: no letter, no card in the album, no line in Settings.
   30 Dec, Man: "let them open by themselves on their dates" — FEV_LIVE.<k>=1 means exactly that; 0 shuts one for good. To look at one before its day: …/#festdev (stays on in this browser), or …/#fest=kid | cny | val to walk straight into one. */
const FEV_LIVE={kid:1,cny:1,val:1};
/* Every event runs ten real days with two weekends in them, and comes back by itself every year.
   Children's Day = the second Saturday of January (from the Friday before). Chinese New Year follows the moon: big day from the table, eight days before it to the day after. Valentine = 12–21 February.
   Why ten days: of the players of the last ten days nine in ten came on a single day (PostHog, 30 Dec), so the first outfit is won on the first visit and whoever comes late can catch up on every day missed (fevCap). */
const FEV_MOON={2027:"02-06",2028:"01-26",2029:"02-13",2030:"02-03",2031:"01-23",2032:"02-11",2033:"01-31",2034:"02-19",2035:"02-08"};
const FEV={
 kid:{n:"Children's Day",t:"The Day the Whole Camp Was Seven",img:"bg_kidday.webp",ic:"🎈",per:6,from:"Auntie Taew, som tam stall by the temple",say:"This year we're opening the camp to every kid in the district, dear. I've made two big jars of red soda. Just don't let anybody touch Grandpa Chai's old camera. You've been warned!"},
 cny:{n:"Chinese New Year",t:"This Lion Has No Tail",img:"bg_cny_poles.webp",ic:"🦁",per:6,from:"Hong, Blue Swan Lion Troupe",say:"To the manager of Sirichai Camp. My name is Hong and I lead a lion dance troupe. The man who played our lion's tail has quit to sell bubble tea, and we have only days left. I hear your camp is full of strong legs. May I borrow two?"},
 val:{n:"Valentine",t:"How Many Boxes on This Stage?",img:"bg_val_stage.webp",ic:"🎁",per:6,from:"Cocoa, chocolate chef and three-time present champion",say:"Hello, Sirichai Camp! This year the Valentine stage is scored in presents thrown by the crowd. I've had the most for three years now, and it's so lonely. Anyone brave enough to come and compete?"}};
const fevDay=(y,m,d)=>{const t=new Date(y,m-1,d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;};
function fevWin(k,y){y=y||+todayStr().slice(0,4);if(k==="kid"){const s=1+(6-new Date(y,0,1).getDay())+7;return {from:fevDay(y,1,s-1),big:fevDay(y,1,s),to:fevDay(y,1,s+8)};}
  if(k==="cny"){const [m,d]=(FEV_MOON[y]||"02-06").split("-").map(Number);return {from:fevDay(y,m,d-8),big:fevDay(y,m,d),to:fevDay(y,m,d+1)};}
  return {from:fevDay(y,2,12),big:fevDay(y,2,14),to:fevDay(y,2,21)};}
function fevDev(){try{if(/festdev|fest=/.test(location.hash||""))localStorage.setItem("mtm_festdev","1");return window.MTM_FESTGO||localStorage.getItem("mtm_festdev")==="1";}catch(e){return false;}}
const fevIn=k=>{const W=fevWin(k),t=todayStr();return t>=W.from&&t<=W.to;};
/* on = its days are here (or it is being looked at before they are) */
const fevOn=k=>!liveEvOff()&&(FEV_LIVE[k]?fevIn(k)||fevDev():fevDev());
const fevOf=(G,k)=>G&&G.ev&&G.ev[k]&&G.ev[k].got?G.ev[k]:null;
const fevShown=k=>(!!FEV_LIVE[k]&&fevIn(k))||fevDev()||!!(typeof G!=="undefined"&&fevOf(G,k));
/* stars that can be on the board by now: so many for every day the event has been running, whether the player was there or not; all of them once it is over */
function fevCap(G,k){const L=fevOf(G,k);if(!L)return 0;const W=fevWin(k,L.yr),t=todayStr();if(t<W.from||t>W.to)return 999;return FEV[k].per*(1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5));}
/* which day of the event it is, for the numbers in PostHog: 1..10, 0 before it, 99 after */
function fevDayN(G,k){const L=fevOf(G,k),W=fevWin(k,L&&L.yr),t=todayStr();return t<W.from?0:t>W.to?99:1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5);}
const fevBig=k=>todayStr()===fevWin(k).big;
let FEST_P=null;
function festLoad(){if(typeof FXG!=="undefined")return Promise.resolve(1);if(FEST_P)return FEST_P;if(typeof window==="undefined"||!window.MTM_JS)return Promise.reject(new Error("no loader"));
  const l=window.LANG;FEST_P=window.MTM_JS((l==="en"?"fest-en.js":l==="ja"?"fest-ja.js":l==="zh"?"fest-zh.js":"fest.js")+"?v="+(window.MTM_BUILD||"")).then(()=>{if(typeof FXG==="undefined")throw new Error("fest.js did not run");return 1;},e=>{FEST_P=null;throw e;});return FEST_P;}
function fevNew(G,k){G.ev=G.ev||{};const d=G.ev[k]&&G.ev[k].dress||{},y=+todayStr().slice(0,4);G.ev[k]=Object.assign({st:0,best:{},runs:{},seen:{},rw:{},won:0},G.ev[k]||{},{got:G.week||1,season:G.season||1,yr:todayStr()>fevWin(k,y).to?y+1:y,dress:d});return G.ev[k];}
/* a bout of an event dresses its fighter for the evening; if the page was closed in the middle she gets her own clothes back here */
function fevUndress(G){if(typeof UI!=="undefined"&&UI.fight)return;for(const k in FEV){const L=fevOf(G,k);if(L&&L.of){for(const [id,o] of L.of)if(G.F[id])G.F[id].outfit=o;delete L.of;}}}
function fevOpen(k){if(!G||!FEV[k])return;fevUndress(G);festLoad().then(()=>{const L=fevOf(G,k)||fevNew(G,k);evTrack("fest_open",{k,first:L.seen.a?0:1,day:fevDayN(G,k),st:L.st,week:G.week,season:G.season||1});save();if(!L.seen.a)FXG.story(k,"a",()=>fevHub(k));else fevHub(k);})
  .catch(e=>{console.warn("fest",e);evTrack("fest_fail",{k,msg:String(e&&e.message||e).slice(0,120)});toast("Could not open the event. Please try again.");});}
function fevHub(k){UI.modal={type:"fev",k};render();}
UPG_MODAL.fev=m=>{if(typeof FXG==="undefined"){festLoad().then(()=>render()).catch(()=>{});return `<p class="center">Opening the event…</p>`;}return FXG.hub(m.k);};
/* ---------- Tani, some nights later: she kept the suit on, and comes to say so in a dream (Man, 30 Dec) ---------- */
{const T=t=>({n:"npc",who:"Nang Tani",img:"tani_dino",t}),R=t=>({n:"npc",who:"Nang Tani",img:"tani_cny",t}),N=(t,o)=>({n:"nar",t,...(o||{})}),due=(G,k)=>{const L=fevOf(G,k);return !!(L&&L.tani&&!G.casual&&!G.trial&&typeof GHX!=="undefined"&&GHX.gnHas(G)&&absWeek(G)>=(L.twk||0)+2);};
EVENTS.push({id:"fev_tani_kid",pri:22,look:"casual",bg:"dream",when:G=>due(G,"kid"),steps:G=>[
  N("That night you dream that you are standing before the banana grove. The leaves sway though there is no wind."),
  T("Asleep, are you? Good. I dislike talking to people who snore."),
  N("Tani is still wearing the dinosaur suit. Its tail is draped over a banana leaf."),
  T("Do not misunderstand. I wear it because it is warm. …Nights in the banana grove are cold."),
  {choice:[{t:"“It suits you.”",then:[T("…Say that again. The wind was loud just now. I could not hear.")]},{t:"“Did they have Children's Day in your time?”",then:[T("No. In my day children grew a little at a time, and nobody celebrated it.")]}]},
  T("I no longer remember what being seven was like. It was too long ago."),
  T("But that day, when the white-haired child climbed up and sat on my shoulders, I remembered, just a little… that someone once carried me like that too."),
  N("A banana leaf falls into your hand. It has been folded into a tiny dinosaur."),
  T("Give it to them. Say you found it. Do not say I folded it."),
  N("In the morning there is a dry banana leaf in your hand, still folded in the same shape.",{bg:"camp",show:[]})]},
 {id:"fev_tani_cny",pri:22,look:"casual",bg:"dream",when:G=>due(G,"cny"),steps:G=>[
  N("You dream of a red lantern hanging in the middle of the banana grove, though nobody has hung one there."),
  R("They say ghosts fear red. I have worn it all night and am not the least bit afraid."),
  {choice:[{t:"“Red suits you.”",then:[R("…I am aware. But you may go on.")]},{t:"“Did you eat well that night?”",then:[R("Ghosts don't get full. We only get the smell. …The smell of that crispy pork was quite something, though.")]}]},
  R("Long ago, on a night like that, every house would set one more plate, for those who were no longer there."),
  R("I saw it, you know. There was one plate too many on your table, and nobody asked whose it was."),
  N("You remember now. That night Mali counted the plates twice and said it was right, though there was one too many."),
  R("Sixty years since anyone last set a plate for me."),
  R("…Tell her it was delicious."),
  N("That morning there was an orange on the kitchen table, next to Mali's plate. Nobody knew who had put it there.",{bg:"camp",show:[]})]});}
/* ---------- the letter: one per event and year, from somebody who has a part in it ---------- */
const fevMail=(G,k)=>(G.mail||[]).find(m=>m.kind==="event"&&m.ev===k);
function fevWeekly(G){if(!G||G.casual||G.trial||G.ended)return;for(const k in FEV){if(!fevOn(k)||!evOpen(G))continue;const y=+todayStr().slice(0,4),F=G.flags=G.flags||{};if(F["fev_"+k]===y||fevMail(G,k))continue;F["fev_"+k]=y;
  addMail(G,{kind:"event",ev:k,from:FEV[k].from,title:`${FEV[k].n}: ${FEV[k].t}`,body:FEV[k].say});evTrack("fest_letter",{k,week:G.week,season:G.season||1});}}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{fevUndress(G);fevWeekly(G);}catch(e){console.warn("fest letter",e);}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||!FEV[m.ev])return _a.apply(this,arguments);const W=fevWin(m.ev);return `<button class="fevgo" data-act="fevgo" data-v="${m.ev}"><span style="background-image:url(${ASSET+FEV[m.ev].img})"></span><b>Go to ${FEV[m.ev].n} ▸</b><small>until ${dayTxt(W.to)}</small></button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.kind==="event"&&FEV[m.ev]?"event":_k.apply(this,arguments);};}
{const _h=loyMailHot;loyMailHot=function(m){return m&&m.kind==="event"&&FEV[m.ev]?true:_h.apply(this,arguments);};}
EV_SHOWN.push("kid","cny","val");
/* an event that was opened is played from Settings from then on, like the older ones */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments),B=Object.keys(FEV).filter(k=>fevOf(G,k)||(fevDev()&&!liveEvOff())).map(k=>`<button class="btn sm" data-act="fevgo" data-v="${k}">${FEV[k].n} ▸</button>`).join("");if(!B)return h;
  return h?h.replace('<span class="obtns">',`<span class="obtns">${B}`):`<div class="set"><span><b>Events</b><small>Go back and play any time</small></span><span class="obtns">${B}</span></div>`;};}
/* ================= v1.91.618 (Man, 31 Dec 2026, 01:10): "make camp decorations to give away in the Children's Day, Chinese New Year and Valentine events too, along the lines of Christmas" =================
   Six pieces an event, all of them won with the stars of the board and none of them sold; they stay with the camp for good. The pictures are put together from the events' own drawings (balloons, firecrackers, chocolate boxes) on the camp's own gates, rings and trees.
   [stars, slot, name, stars on the decor page] — the slot's key is f + the event */
const FEV_DEC={kid:[[2,"bags","Balloon Bags","R"],[6,"track","Balloon Track","R"],[11,"gate","Dinosaur Balloon Gate","SR"],[16,"tree","Balloon Tree","SR"],[20,"vehicle","Children's Day Parade Truck","SR"],[24,"ring","Children's Day Ring","SR"]],
 cny:[[2,"bags","Plum Blossom Bags","R"],[6,"track","Lucky Carpet Track","R"],[11,"gate","Firecracker Lantern Gate","SR"],[16,"tree","Red Envelope Plum Tree","SR"],[20,"vehicle","Lion Troupe Red Truck","SR"],[24,"ring","Gold Ingot Ring","SR"]],
 val:[[2,"bags","Heart Bags","R"],[6,"track","Heart Track","R"],[11,"gate","Heart Flower Gate","SR"],[16,"tree","Heart Sakura Tree","SR"],[20,"vehicle","Chocolate Delivery Van","SR"],[24,"ring","Heart Box Ring","SR"]]};
{const COL={kid:{ring:"blue",tree:"green",track:"blue"},cny:{tree:"pink"},val:{}},ALL={kid:"yellow",cny:"red",val:"pink"};
 for(const k in FEV_DEC)for(const [at,slot,name,r] of FEV_DEC[k]){CAMP_DECOR[slot].items["f"+k]={name,r,fe:k,xq:`Event: ${FEV[k].n} ★ ${at}`};DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{["f"+k]:COL[k][slot]||ALL[k]});}}
/* on the decor page from the day the event opens; afterwards only for whoever has it */
{const _v=decorVis;decorVis=function(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(D&&D.fe&&!decorOwned(G,slot,key)&&!fevOn(D.fe))return false;return _v.apply(this,arguments);};}
const FEV_PFX={bags:"bag_",track:"track_",gate:"gate_",tree:"tree_",vehicle:"car_",ring:"ring_"},fevDecImg=(slot,k)=>"camp/"+FEV_PFX[slot]+"f"+k+".webp";
/* everything the stars have earned by now and the camp does not have yet */
function fevDecDue(G,k){const L=fevOf(G,k);return L?FEV_DEC[k].filter(([at,slot])=>L.st>=at&&!decorOwned(G,slot,"f"+k)):[];}
function fevDecGive(G,k){return fevDecDue(G,k).map(([at,slot,name])=>{xUnlockDec(slot,"f"+k);evTrack("fest_decor",{k,slot,at,day:fevDayN(G,k)});return {t:name,img:fevDecImg(slot,k),dec:slot};});}
const fevDecUse=(G,k,slot)=>{G.decor=G.decor||{};G.decor[slot]="f"+k;};
Object.assign(ACT,{fevgo:d=>{AU.sfx&&AU.sfx("gift");UI.modal=null;fevOpen(d.v);}});
/* ---------- festival clothes in the talks: look "kid", "dino", "cny", "val" ---------- */
function festArt(id,look,mood){if(!/^(kid|dino|cny|val)$/.test(look||""))return null;const five=THAI_IDS.includes(id);if(id==="coach")return look==="cny"?"coach_cny":look==="val"?null:"coach_dino";
  if(id==="pailin")return look==="cny"?"pailin_cny":null;if(id==="prod_B")return look==="cny"?"npc_baiyok_cny":null;if(!five)return null;return `${id}_${look}${look==="val"&&/^(shy|flustered|surprised|pout|sad)$/.test(mood||"")?"_fl":""}`;}
/* read by stand() in ui.js */
/* k, dy, height — measured against the five fighting portraits; the seven-year-olds stand lower and a little smaller */
Object.assign(STAND_SCALE,{kati_kid:[.8,-.027,1536],mali_kid:[.79,-.012,1536],rin_kid:[.8,-.034,1536],ploy_kid:[.78,-.008,1536],fah_kid:[.76,-.02,1536],kati_dino:[1.1,-.004,1536],mali_dino:[1.03,-.082,1536],rin_dino:[1.15,.006,1536],ploy_dino:[1.13,.032,1536],fah_dino:[.98,-.068,1536],
 kati_cny:[1.06,.022,1536],mali_cny:[1.03,.016,1536],rin_cny:[1.13,.034,1536],ploy_cny:[1.08,.05,1536],fah_cny:[.98,.003,1536],kati_val:[1.045,.006,1536],kati_val_fl:[1.045,-.014,1536],mali_val:[.93,-.034,1536],mali_val_fl:[.95,-.044,1536],rin_val:[1.06,.001,1536],rin_val_fl:[1.03,-.022,1536],
 ploy_val:[1.02,.033,1536],ploy_val_fl:[1,.006,1536],fah_val:[1.03,.001,1536],fah_val_fl:[1.03,.013,1536],pailin_cny:[1.1,.032,1536],npc_baiyok_cny:[1,-.034,1536],npc_hong:[1.09,.039,1536],npc_hong_smile:[1.07,.024,1536],npc_koko:[1.1,.053,1536],npc_koko_laugh:[1.1,.055,1536],
 npc_tani_dino:[1.2,.017,1536],npc_tani_cny:[1.22,.076,1536],coach_cny:[1.15,-.002,1536],coach_dino:[1.12,-.004,1536]});
Object.assign(STANDFIT,{kati_kid:[1.7,-.8,.554],mali_kid:[1.7,-.8,.506],rin_kid:[1.7,-.8,.554],ploy_kid:[1.7,-.8,.469],fah_kid:[1.7,-.8,.555],kati_dino:[1.7,-.8,.566],mali_dino:[1.7,-.8,.505],rin_dino:[1.7,-.8,.559],ploy_dino:[1.7,-.8,.456],fah_dino:[1.7,-.8,.58],
 kati_cny:[1.7,-.8,.563],mali_cny:[1.7,-.8,.479],rin_cny:[1.7,-.8,.536],ploy_cny:[1.7,-.8,.47],fah_cny:[1.7,-.8,.531],kati_val:[1.7,-.8,.545],kati_val_fl:[1.7,-.8,.557],mali_val:[1.7,-.8,.486],mali_val_fl:[1.7,-.8,.501],rin_val:[1.7,-.8,.537],rin_val_fl:[1.7,-.8,.532],ploy_val:[1.7,-.8,.435],ploy_val_fl:[1.7,-.8,.456],fah_val:[1.7,-.8,.526],fah_val_fl:[1.7,-.8,.522],
 pailin_cny:[1.7,-.8,.484],npc_baiyok_cny:[1.7,-.8,.544],npc_hong:[1.7,-.8,.526],npc_hong_smile:[1.7,-.8,.538],npc_koko:[1.7,-.8,.517],npc_koko_laugh:[1.7,-.8,.518],npc_tani_dino:[1.7,-.8,.56],npc_tani_cny:[1.7,-.8,.514],coach_cny:[1.7,-.8,.515],coach_dino:[1.7,-.8,.532]});
Object.assign(BGIMG,{kidday:"bg_kidday.webp",kidstage:"bg_kidstage.webp",cnypoles:"bg_cny_poles.webp",cnytable:"bg_cny_table.webp",valstage:"bg_val_stage.webp",valkitchen:"bg_val_kitchen.webp"});
/* ---------- the cards of the events: never in a machine, and in the album only for whoever can win them ----------
   v1.91.594 (Man, 30 Dec: "fix them, make the stories fun to read"): each card is a scene of its own, what happened after the event, not one line under a picture.
   tm:1 = a picture of the whole camp: it works like the other group cards (every stat, half as much) and not as one girl's own card, so no girl is ahead because of an event */
const FC={N:(t,o)=>({n:"nar",t,...(o||{})}),G:(n,f,t)=>({n,f,l:"casual",t}),P:(who,t)=>({n:"npc",who,t}),C:t=>({n:"coach",t}),Q:(...L)=>({choice:L.map(([t,...then])=>({t,then}))})};
const fevCard=(id,k,c,r,t,f,bg,at,q,steps,o)=>{CARDS[id]={c,r,ev:1,fev:k,t,q,hint:`Reward from ${FEV[k].n}`,bg,need:()=>false,steps,...(o||{})};CARD_ART[id]={f,at};};
{const {N,G:S,P,C,Q}=FC,TW="Auntie Taew";
fevCard("fev_kid","kid","kati","SSR","The Children's Day Photo","ssr_kidday","kidday",0,"Five seven-year-olds in front, one dinosaur behind. Everyone smiling at the very same moment, and nobody counted to three.",[
 N("The Children's Day photo has hung beside the food cupboard for three days when Auntie Taew comes up to peer at it, her nose almost on the glass.",{bg:"kitchen"}),
 P(TW,"These five children in the front row. I laid out mats for their nap that day, and then where did they all go? They never got their sweets."),
 N("The five who were eating all stop chewing at the same moment."),
 S("kati","flustered","They've gone home! Home's really far away!"),
 P(TW,"How far?"),
 S("rin","flustered","About seventeen years."),
 S("ploy","pout","…Rin."),
 P(TW,"This one with the purple hair charged me five baht for a spot by the fan."),
 N("Ploy puts down her spoon, digs out a five-baht coin and lays it on the table without a word."),
 S("ploy","flustered","…She asked me to give it back."),
 P(TW,"And there's one too many in the back row. I never laid out a mat for this one."),
 N("Everyone turns to look at you. You start eating faster."),
 Q(["“They'll be back next year.”",P(TW,"Then tell them from me. Auntie will be waiting."),S("mali","happy","We heard you~"),N("Under the table, Rin kicks Mali's leg once.")],
   ["“You remember their faces?”",P(TW,"Of course I do. This one smiled all day long, but when she slept she held on tight to my finger."),N("Mali bends low over her bowl of rice. Her ears have gone red.")]),
 N("That evening five bags of khanom khrok hang under the photo, and one more small one, labelled “For the extra one”."),
 S("fah","happy","This bag's mine! …It's that silver-haired kid's! I'm just keeping it for her!"),
 N("Auntie Taew turned away to wash the dishes. Her shoulders shook for a very long time. Nobody dared ask how long she had known.")],{tm:1});
fevCard("fev_cny","cny","fah","SSR","The Family Table","ssr_cny_table","cnytable",10,"There were not enough chairs, so the training mats came out. Everyone with no home to go back to at New Year had a seat here.",[
 N("The afternoon before the reunion dinner, Rin puts a seating plan up beside the ring. Ten seats, a perfect fit. Nobody touch it.",{bg:"camp"}),
 S("kati","flustered","Um… I invited the old silversmith. He says he eats with the TV every year."),
 S("rin","happy","Eleven. I can still make it work."),
 S("mali","happy","Mali invited someone too~ The auntie from the market …and her friend …and her friend's grandchild."),
 S("ploy","pout","I didn't invite anyone."),
 N("A man is standing at the gate with a crate of oranges. He says the one with purple hair gave him the address."),
 S("ploy","flustered","…He's a guard at the mall. He's stood at that door for ten years and never once sat down to eat at New Year. That's all."),
 N("Rin crosses out seating plan number seven and lays down her pen."),
 S("rin","happy","I'm not drawing any more. Whoever comes can drag something over and sit on it."),
 N("When the chairs ran out they used water crates. When the crates ran out they used training mats. When the mats ran out Kru Daeng laid a punching bag on its side. It seated four."),
 N("That evening not one person sat where the plan said. And not one person had nowhere to sit."),
 C("This bag's been kicked for ten years. Let it have the day off."),
 Q(["Try counting heads",N("You count three times and get three different numbers. People keep walking in."),S("rin","flustered","You don't have to count. …I can't believe I just said that.")],
   ["Watch from beside the ring",S("fah","happy","Why are you standing? Your seat's here!"),N("Fah pats the mat beside her twice. One cloud of dust goes up.")]),
 N("The guard got through half his bowl, then went and stood at the camp gate out of habit."),
 S("ploy","happy","Sit down. Nobody has to guard the door today. Whoever wants to come in can come in."),
 N("The camp gate stood open until morning. Two dogs wandered in. They both got seats.")],{tm:1});
fevCard("fev_lion","cny","fah","SR","The Lion of Sirichai Camp","ssr_cny_lion","cnypoles",8,"The head went left and the tail went right, but they reached the last pole together.",[
 N("The next day the front of the camp is full of children from the market, asking to see the lion jump again.",{bg:"camp"}),
 S("kati","happy","Fah! Once more! One pole's enough!"),
 S("fah","pout","The bottom's on holiday."),
 N("A child walks round behind the lion and asks why its bottom has no eyes."),
 S("fah","flustered","…Because the front's already got some. The back's there to push you up in the air."),
 P("Kid from the market","So the bottom's better than the head. The head just floats."),
 N("Fah gets up and into the lion's legs, faster than at any time in the last ten days."),
 Q(["“Not on holiday any more?”",S("fah","happy","The bottom has fans now! Didn't you see?")],
   ["Go and play the drum",N("You drum one beat too fast. Half the lion turns left, the other half turns right."),S("kati","surprised","Manager! Now we're two lions!")]),
 N("Then the two of them jump together. The red cloth opens across the sky, and the whole row of children shouts with one voice."),
 N("Somewhere in that shout, one voice yelled, “Go, bottom!”"),
 S("fah","flustered","…I don't want to be the head next year. Tell Kati.")]);
/* the five evenings of Valentine: SR, they are given and not drawn, so an SSR from a machine keeps its worth. The first line is that night, the rest is what came of it */
fevCard("fev_val_kati","val","kati","SR","Wrapping This Hand","ssr_val_kati","valstage",0,"Kati wraps very slowly, because once it is done she has no excuse to keep sitting there.",[
 N("Valentine's night. Kati wrapped your hand very slowly, because if she finished quickly she'd have no reason to stay.",{bg:"camp"}),
 N("Four days later the paper cut has completely healed. The wrap is still on."),
 C("That hand's been hurt four days now. Want to see a doctor?"),
 N("Kati misses the bag for the first time all week."),
 S("kati","flustered","I-it's not better yet, Kru! I wrapped it, so I know!"),
 C("What sort of wrap is that? The knot's come out as a letter K."),
 Q(["“This knot won't come undone.”",S("kati","flustered","You can. Pull the tail. …But please don't.")],
   ["Hide the hand behind your back",N("Kru Daeng looks at your hand, looks at Kati, and looks up at the ceiling."),C("…Yeah. That kind takes a while to heal.")]),
 N("That evening Kati came to find you, holding a new roll of hand wrap."),
 S("kati","flustered","The old one's dirty. I've come to change it. …You can still change it when it's healed, can't you?"),
 N("This time it took ten minutes longer than it had that night.")]);
fevCard("fev_val_mali","val","mali","SR","The First Bite","ssr_val_mali","valstage",0,"Mali always gives the first dumpling to somebody else. Tonight somebody gave one back.",[
 N("Valentine's night. Mali gave the first dumpling to somebody else, as always. And somebody gave one back.",{bg:"kitchen"}),
 N("Since that night, Mali's rule hasn't been working properly."),
 N("At breakfast Mali takes the first spoonful of omelette and holds it out to Kati. The spoon stops in mid-air."),
 S("kati","surprised","Mali? Aren't you giving it to me?"),
 S("mali","flustered","I am! I am… Wait. Mali's forgotten what comes next."),
 N("She turns the spoon round and puts it in her own mouth. Every other spoon at the table goes down at once."),
 S("fah","surprised","Mali ate the first bite herself!"),
 S("mali","flustered","It's so good… So this is how hot the first bite is~"),
 Q(["Give her the second bite too",S("mali","flustered","Manager! At this rate Mali won't get to give any to anyone~"),N("She says that, but her mouth is already open.")],
   ["“Whose first bite is it tomorrow?”",S("mali","happy","Tomorrow it's yours, Manager~ The day after, Mali's. We'll take turns.")]),
 N("A new rule went up beside the food cupboard, in Mali's handwriting: “We take turns with the first bite. Except Kru Daeng. He takes it anyway.”")]);
fevCard("fev_val_rin","val","rin","SR","The Page Still Blank","ssr_val_rin","valstage",0,"There is one page in Rin's notebook still blank. She left it that way on purpose.",[
 N("Valentine's night. Rin showed you a blank page, without even a date on it. She had left it blank on purpose.",{bg:"kitchen"}),
 N("And then she left the notebook in the dining hall."),
 N("The next afternoon the whole camp stood round that blank page."),
 S("fah","happy","Rin must've run out of time! I'll fill it in for her!"),
 N("Fah drew a tiger. Mali stuck on a dried flower. Kati wrote “You can do it!” Kru Daeng took down the number of a noodle shop."),
 S("ploy","pout","…And who's going to tell her?"),
 N("Rin walks in, sees the page, and stands still for four and a half seconds."),
 S("rin","flustered","This page… was finished. It was finished blank."),
 Q(["“I'll help you rub it out.”",S("rin","flustered","You don't have to. …I remember that blank page, every square centimetre of it.")],
   ["Turn to the next page and hand her the pen",N("Rin takes the pen, looks at the new page for a moment, and closes the notebook without writing anything."),S("rin","happy","I'll keep this one free, too. In case you are.")]),
 N("That night Rin rang the noodle shop, the number Kru Daeng had written down. She booked a table for two.")]);
fevCard("fev_val_ploy","val","ploy","SR","Just Take It","ssr_val_ploy","valstage",0,"Ploy said it was from the camp. Your name was under the lid.",[
 N("Valentine's night. Ploy held out a box and said it was from the camp. But your name was under the lid.",{bg:"kitchen"}),
 N("The next morning Rin opens the camp's accounts in the middle of breakfast."),
 S("rin","happy","Last night's gift from the camp, which heading does it go under? I can't find the request slip."),
 S("ploy","pout","…You don't need to enter it."),
 S("kati","surprised","The camp was giving things out?! I didn't get any!"),
 S("mali","happy","Mali didn't get one either~"),
 S("fah","surprised","I didn't get one either! How many were there?"),
 N("Ploy goes on chewing the same mouthful for a very long time."),
 Q(["“There was only one box. It's gone.”",N("The whole table turns to look at you, and then the whole table turns to look at Ploy."),S("ploy","flustered","…Eat your food.")],
   ["Eat in silence",N("Under the table, a foot nudges yours, once. Either a thank-you or a threat.")]),
 N("Late that morning there are four more boxes of chocolate in the fridge, with a note: “From the camp.” The same handwriting."),
 S("ploy","flustered","Now it can go in the books. …But those four don't have a name under the lid.")]);
fevCard("fev_val_fah","val","fah","SR","The Last One Left","ssr_val_fah","valstage",0,"Fah was winning the chocolate contest by a mile, and gave it up at the last piece.",[
 N("Valentine's night. Fah was winning the chocolate race by a mile, and gave up on the very last one.",{bg:"dorm_room"}),
 N("The next morning she had a stomach ache."),
 S("fah","sad","Hey… Fah's dying… Tell Kati… my omelette… hands off…"),
 N("Rin leaves stomach medicine by the pillow with a graph of her sugar intake. The line runs off the edge of the paper."),
 N("While the blanket is being changed, an elephant folded from a chocolate wrapper falls out of her hood. Then another. Then another."),
 S("fah","flustered","Don't look! …They're just scraps! I was fiddling!"),
 Q(["“I thought you never kept anything.”",S("fah","flustered","They're flat! They fit in a pocket! They don't count!")],
   ["Line the elephants up beside her bed",N("Twelve of them in a row. The last is folded better than the rest."),S("fah","flustered","…That's from the one I lost on.")]),
 N("By the afternoon Fah is fine again. She goes out and buys one small tin box."),
 S("fah","happy","For the elephants! I can carry it in one hand wherever I go. …The other hand's free. Just saying.")]);}
/* cardOpen() in story.js keeps them out of sight until the event is open or the card is owned */
/* Tani's two festival suits hang in her own wardrobe */
Object.assign(TANI_FITS,{dino:{n:"Dinosaur",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.kid&&G.ev.kid.tani),pic:"npc_tani_dino",face:"npc_tani_dino_face",sheet:"tani_dino_sheet.webp",say:"The shop said two were cheaper. It's not that I wanted one."},
 cny:{n:"Chinese New Year",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.cny&&G.ev.cny.tani),pic:"npc_tani_cny",face:"npc_tani_cny_face",sheet:"tani_cny_sheet.webp",say:"Red is fine. …Banana leaves are still prettier."}});
(()=>{const s=document.createElement("style");s.textContent=`.fevgo{position:relative;display:grid;grid-template-columns:1fr auto;align-items:end;width:100%;min-height:120px;margin:10px 0 6px;padding:12px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#2a1a30;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.fevgo:active{translate:0 4px}
.fevgo span{position:absolute;inset:0;background:center/cover;image-rendering:auto}.fevgo span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(12,8,24,.88))}.fevgo b{position:relative;font-size:20px}.fevgo small{position:relative;color:#ffe9b0}`;document.head.appendChild(s);})();
/* …/#fest=kid: straight into the event, in a save of its own (slot "f"), so nobody has to play up to it */
function fevDemo(k){if(!FEV[k])return;UI.modal=null;toast("Opening the event…");Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),festLoad()]).then(([s])=>{if(typeof I18N_FIX==="function")s=I18N_FIX(s);s=safeFix(s);if(!s)throw 0;const sv=typeof loadSave==="function"?loadSave():null;G=s;delete G.demo;G.trial=1;G.lb={off:1};G.gid="fest"+Date.now().toString(36);G.newsSeen=PATCH.id;if(sv&&sv.player)G.player={name:sv.player.name,gender:sv.player.gender};
  G.ev={};G.region=null;try{Object.assign(GHX.ghSt(G),{on:1,stage:3,shrine:1,shrineOK:1});}catch(e){}UI.slot="f";UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}render();fevOpen(k);}).catch(e=>{console.error(e);toast("Could not open the event. Please try again.");});}
try{const _h=window.MTM_FESTGO||((/fest=(kid|cny|val)/.exec(location.hash||"")||[])[1]);if(_h)setTimeout(()=>{if(fevDev()&&!(typeof G!=="undefined"&&G))fevDemo(_h);},900);}catch(e){}
