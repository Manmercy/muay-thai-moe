// v1.91.230 (Man): the Golden Tiger arc — it opens only once Fah and Ploy both train with us (and Ploy's knee has healed),
// then runs about a year on its own clock: Coach Kriangkrai on screen, a contract fight over Fah, four challenge bouts
// (Fah vs Baiyok, Ploy vs Petchara among them), a smear the player has to answer, and a 3-on-3 reckoning.
// Afterwards Petchara stays on as Golden Tiger's captain and Baiyok walks her own road, training as a guest at other gyms.
TIER.tiger={name:"Golden Tiger Challenge",win:16000,lose:7000,rep:3};
TIER.tigerfin={name:"Sirichai × Golden Tiger Reckoning",win:30000,lose:12000,rep:5};
const TG_KR="Coach Kraingkrai",TG_BOSS="Boss Suea";
const tgF=G=>(G.flags=G.flags||{});
const tgReady=G=>inCamp(G,"fah")&&inCamp(G,"ploy")&&G.flags&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0);
// arc clock in weeks since it opened (-1 = not open yet); starts the first week both are with us
function tgT(G){const F=tgF(G);if(F.tgAbs==null){if(!tgReady(G))return -1;F.tgAbs=absWeek(G);tgSquad(G);}return absWeek(G)-F.tgAbs;}
// Golden Tiger's two senior fighters besides the prodigies, so Kati and Mali have someone to answer (made once, matched to our best in each division)
const TG_SQUAD={A:["tg_A","Ampan Golden Tiger","Amphan","#8a6d1f"],B:["tg_B","Thongkwao Golden Tiger","Thongkwao","#a8461e"]};
function tgSquad(G){for(const div of ["A","B"]){const [id,full,name,color]=TG_SQUAD[div];if(G.F[id])continue;
  const src=roster(G).filter(f=>f.div===div).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||G.F[LEADS[div][0]];if(!src)continue;
  const f=baseFighter(id,{name,full,div,camp:"rival",color,potential:Math.min(20,(src.potential||16)),a:{}});
  for(const k in src.a)f.a[k]=Math.max(1,Math.min(20,src.a[k]-.4));f.lvl=Math.max(1,src.lvl||5);f.xp=0;f.canon=false;f.met=true;f.skills={...(src.skills||{})};f.elo=Math.max(1000,(src.elo||1200)-40);
  G.F[id]=f;G.rank=G.rank||{A:{},B:{}};G.rank[div]=G.rank[div]||{};G.rank[div][id]={pts:0,w:0,l:0,d:0};}
  if(typeof syncFighterAges==="function")syncFighterAges(G);}
const tgDone=G=>!!tgF(G).tgEnd;
const tgActive=G=>tgF(G).tgAbs!=null&&!tgDone(G);
const tgAvail=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const tgIsGT=f=>!!f&&f.camp==="rival"&&!f.indie&&!f.lab&&(f.prodigy||/^tg_/.test(f.id));
const tgPet=G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];return tgIsGT(f)?f:null;};
const tgBy=G=>{const id=G.prodigy&&G.prodigy.B,f=id&&G.F[id];return f&&f.camp!=="player"&&!(typeof byFree==="function"&&byFree(G))&&tgIsGT(f)?f:null;};
const tgTop=(G,div,excl=[])=>Object.values(G.F).filter(f=>tgIsGT(f)&&f.div===div&&!(f.injury>0)&&!excl.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||null;
const tgWeek=(G,a,b)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=44&&!isBooked(G,b,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
const tgWin=G=>G.week>=3&&G.week<=37; // challenges stay clear of the provincial finals
function tgBook(G,a,b,n,tier){const wk=tgWeek(G,a,b);if(!wk)return false;const T=TIER[tier||"tiger"];
  G.bookings.push({id:`tg${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier:tier||"tiger",rounds:5,win:T.win,lose:T.lose,tg:n});return wk;}
// who answers each challenge: 1 Kati vs their best A · 2 Fah vs Baiyok · 3 Ploy vs Petchara · 4 the manager's pick
function tgPair(G,n){
  if(n===1){const o=tgTop(G,G.F.kati.div,[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean));return tgAvail(G,"kati")&&o?{a:"kati",b:o.id}:null;}
  if(n===2){const o=tgBy(G)||tgTop(G,G.F.fah.div);return tgAvail(G,"fah")&&o?{a:"fah",b:o.id}:null;}
  if(n===3){const o=tgPet(G)||tgTop(G,G.F.ploy.div);return tgAvail(G,"ploy")&&o?{a:"ploy",b:o.id}:null;}
  return null;}
const TG_CH_AT=[0,7,14,21,28];
EVENTS.push(
 {id:"tg_gate",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=1&&!tgDone(G),steps:[
  {n:"nar",t:"Monday afternoon, a black pickup pulls up at Sirichai Camp. A man in a crisply ironed polo steps out, tablet in hand, looking at nothing but the ring."},
  {n:"npc",who:TG_KR,t:"Kriangkrai, head coach of Golden Tiger. I came to see what's so special here that you took two of my fighters."},
  {n:"fah",f:"angry",l:"casual",t:"Fah doesn't belong to anyone!"},
  {n:"npc",who:TG_KR,t:"See? Still interrupting… nobody here teaches manners, I suppose."},
  {n:"ploy",f:"sad",l:"casual",t:"Here they teach you to speak up when it hurts, Coach. Not to keep training until your ligament tears."},
  {n:"nar",t:"Coach Kriangkrai looks at Ploy's knee for a moment, then notes something on his tablet."},
  {n:"npc",who:TG_KR,t:"I've seen plenty of camps that let fighters whine like this. They close within a year… See you in the ring, manager."},
  {choice:[{t:"Ask him to leave the camp",fx:G=>{add(G,"fah","morale",4);add(G,"ploy","morale",4);},then:[{n:"coach",t:"You heard. The gate's that way."},{n:"nar",t:"Kati stands beside Kru Daeng holding a broom, looking ready to use it."}]},
   {t:"Invite him in to watch training properly",fx:G=>{add(G,"ploy","trust",3);},then:[{n:"nar",t:"Kriangkrai watches for five minutes, sees Fah laughing mid-round because Mali dropped a pad, then shakes his head and walks back to his truck."},{n:"ploy",f:"happy",l:"casual",t:"He can't stand watching happy people for even five minutes."}]}]},
  {n:"nar",t:"(The Golden Tiger story has begun · over the coming year Golden Tiger will challenge our camp again and again)"}]},
 {id:"tg_contract",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=4&&G.seen.tg_gate&&!tgDone(G),steps:[
  {n:"nar",t:"A brown envelope stamped by a law office arrives at the camp: a demand for ฿50,000 for Fah's breach of contract, due within three weeks."},
  {n:"fah",f:"sad",l:"casual",t:"…Fah already paid the buyout. Why is there more?"},
  {n:"rin",f:"angry",t:"There's a tiny clause at the bottom: 'compensation for lost marketing opportunity.' Nobody reads that far. It was written that way on purpose."},
  {choice:[{t:"Pay it and end this — don't let Fah worry (−฿50,000)",fx:G=>{G.cash-=50000;add(G,"fah","bond",4);tgF(G).tgContract="paid";},then:[{n:"fah",f:"sad",l:"casual",t:"…Fah will fight to earn back every baht. Promise."},{n:"coach",t:"Money can be earned again. A fighter's heart is harder to win back."}]},
   {t:"Have Rin read every line and fight it",fx:G=>{const F=tgF(G);F.tgContract="rin";F.tgContractAt=absWeek(G)+3;add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",t:"Give me three weeks. I have a law-student friend who reads weird contracts for fun."}]},
   {t:"Ignore it — it's only a threat",fx:G=>{G.rep=Math.max(0,G.rep-3);add(G,"fah","morale",-8);tgF(G).tgContract="ignored";},then:[{n:"nar",t:"The next week a boxing news page runs 'Sirichai Camp dodges debt to fighter's old camp.' Fah reads it and trains in silence all day."},{n:"fah",f:"sad",l:"casual",t:"…The camp's getting trashed, all because of Fah."}]}]}]},
 {id:"tg_contract_rin",pri:4,look:"casual",bg:"gym",when:G=>tgF(G).tgContract==="rin"&&absWeek(G)>=(tgF(G).tgContractAt||0),steps:[
  {n:"rin",f:"happy",t:"Found it. The penalty is three times what sports labour law allows. That whole clause can't be enforced."},
  {n:"nar",t:"Golden Tiger's lawyer withdraws the demand within a day. A boxing news page runs it as 'Big camp uses contracts to exploit kids.'"},
  {n:"fah",f:"happy",l:"casual",t:"Riiin! Fah's buying you milk tea for a whole month!"},{n:"rin",f:"flustered",t:"…One month is plenty. That's a lot of sugar."},
  {fx:G=>{G.rep+=2;add(G,"fah","bond",5);add(G,"rin","bond",3);tgF(G).tgContract="won";}}]},
 // ---- four challenge letters
 ...[1,2,3,4].map(n=>({id:"tg_ch"+n,pri:3,look:"casual",bg:n===2||n===3?"night":"camp",
  when:G=>tgT(G)>=TG_CH_AT[n]&&!tgDone(G)&&tgWin(G)&&(n===1||tgF(G)["tgCh"+(n-1)])&&(n===4?roster(G).some(f=>tgAvail(G,f.id)):!!tgPair(G,n)),
  steps:[{inject:G=>tgChallenge(G,n)}]})),
 {id:"tg_smear",pri:4,look:"casual",bg:"market",when:G=>tgT(G)>=17&&tgF(G).tgCh2&&!tgDone(G),steps:[
  {n:"nar",t:"Wednesday morning, the whole market is passing phones around. Coach Kriangkrai's interview on a big boxing page has over a hundred thousand views."},
  {n:"npc",who:TG_KR,t:"(in the clip) Ploy's knee broke down because she trains at a small camp — no system, no doctor, no data. I'm genuinely worried about that girl."},
  {n:"ploy",f:"sad",l:"casual",t:"…My knee tore while I was with him. He told me to keep training, with his own mouth."},
  {n:"kati",f:"angry",l:"casual",t:"How can he turn it upside down like that! Everyone watching believes him!"},
  {choice:[{t:"Hold a press conference with Ploy's doctor's certificate",fx:G=>{const F=tgF(G);F.tgSmear="press";F.tgSmearAt=absWeek(G)+2;G.rep=Math.max(0,G.rep-2);},then:[{n:"nar",t:"At the press conference the reporters ask only about the knee. Ploy answers every question herself, her voice steady throughout."},{n:"ploy",f:"sad",l:"casual",t:"…Talking about this in front of cameras is harder than fighting."}]},
   {t:"Have Rin dig to the source",fx:G=>{const F=tgF(G);F.tgSmear="rin";F.tgSmearAt=absWeek(G)+3;},then:[{n:"rin",f:"angry",t:"A man like that keeps training logs, I'm sure of it. He writes everything down. Give me three weeks."}]},
   {t:"Don't respond — let results speak",fx:G=>{const F=tgF(G);F.tgSmear="quiet";F.tgSmearAt=absWeek(G)+3;},then:[{n:"coach",t:"Fine. But until then, people who don't know us will believe him. Be ready for that."}]}]}]},
 {id:"tg_smear_end",pri:4,look:"casual",bg:"camp",when:G=>!!tgF(G).tgSmear&&!tgF(G).tgSmearDone&&absWeek(G)>=(tgF(G).tgSmearAt||0),steps:[{inject:G=>tgSmearEnd(G)}]},
 // ---- the reckoning: announced, then three bouts in one week
 {id:"tg_final",pri:4,look:"casual",bg:"ring",when:G=>!tgDone(G)&&tgF(G).tgCh4&&tgT(G)>=34&&absWeek(G)>=(tgF(G).tgFinalNext||0)&&tgWin(G)&&!tgF(G).tgFinalOn&&tgLineup(G).length>=3,steps:[{inject:G=>tgFinalSteps(G)}]},
 {id:"tg_final_res",pri:6,look:"fight",bg:"ring",when:G=>{const F=tgF(G);return !!F.tgFinalOn&&((F.tgFinalR||[]).length>=3||!G.bookings.some(b=>b.tg==="fin"));},steps:[{inject:G=>tgFinalResult(G)},{fx:G=>{delete G.seen.tg_final_res;delete G.seen.tg_final;}}]},
 {id:"tg_after",pri:4,look:"casual",bg:"market",when:G=>tgF(G).tgEnd==="won"&&absWeek(G)>=(tgF(G).tgEndAbs||0)+2,steps:[
  {n:"nar",t:"Two weeks after the reckoning, the banner outside Golden Tiger comes down. The new one is handwritten: 'Train hard. Rest is allowed. If it hurts, say so.'"},
  {n:"npc",who:"Petchara",t:"I wrote it myself. The boss let me hang it… after Coach Kriangkrai drove back to Bangkok the day before yesterday."},
  {n:"ploy",f:"happy",l:"casual",t:"Petchara… you're really not leaving? There's room here."},
  {n:"npc",who:"Petchara",t:"No. Eleven trainees still run with me every morning. Golden Tiger isn't just the boss and the coach… it's them too."},
  {n:"npc",who:"Petchara",t:"Next year I'll bring a better Golden Tiger to fight you. If we lose again, nobody will get yelled at in front of the market."},
  {n:"kati",f:"happy",l:"casual",t:"Then I'll come cheer for your trainees too! …But if we meet in the ring, I won't go easy."},
  {n:"nar",t:"(Petchara stays at Golden Tiger as captain · Coach Kriangkrai has left Chiang Mai)"}]}
);

function tgChallenge(G,n){const F=tgF(G);F["tgCh"+n]=1;
  const head={1:[{n:"nar",t:"A letter sealed in gold wax, a roaring tiger on the letterhead, delivered straight to the manager's office."},{n:"npc",who:TG_BOSS,t:"(letter) Sirichai took two of my people, so it pays for that in the ring. Golden Tiger challenges Kati, your camp's first fighter."}],
   2:[{n:"nar",t:"Friday night, a note is tucked into the heavy bag behind the camp, the handwriting as neat as print."},{n:"npc",who:"Baiyok",t:"(note) Coach told me to challenge Fah. I don't want to fight because he says so… but I want to know how much better Fah has got."},{n:"fah",f:"surprised",l:"casual",t:"Baiyok wrote a note herself!? She never used to write anything except training schedules!"}],
   3:[{n:"nar",t:"Petchara waits at the gate at dusk, still in black and gold, two Golden Tiger trainees peeking from behind her."},{n:"npc",who:"Petchara",t:"The boss sent me to challenge you, Ploy… I won't lie and say I don't want it. I've wanted to fight you since you were still captain."},{n:"ploy",f:"sad",l:"casual",t:"Back then I never really looked at you, did I, Petchara."},{n:"npc",who:"Petchara",t:"It's not too late to look now."}],
   4:[{n:"nar",t:"Boss Suea comes to the camp in person, standing behind the fence, refusing to step inside."},{n:"npc",who:TG_BOSS,t:"One last bout before we settle accounts. Send anyone you like — your choice… so the whole province can see how much a wrong pick hurts."}]}[n];
  if(n<4){const p=tgPair(G,n),o=p&&G.F[p.b];if(!p)return head;
    const vs=n===2&&tgBy(G)&&o.id===tgBy(G).id?"Baiyok":n===3&&tgPet(G)&&o.id===tgPet(G).id?"Petchara":o.name;
    return [...head,{choice:[{t:`Accept: ${G.F[p.a].name} vs ${vs}`,fx:G2=>{const wk=tgBook(G2,p.a,p.b,n);tgF(G2)["tgAcc"+n]=!!wk;if(!wk){delete tgF(G2)["tgCh"+n];delete G2.seen["tg_ch"+n];}/* calendar full: the letter comes again next week */},then:[{n:"nar",t:`(Fight: ${TIER.tiger.name} · ${G.F[p.a].name} vs ${vs} · in a few weeks · a win pays well and lifts your reputation)`}]},
      {t:"Decline — not yet",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"nar",t:"The next day Boss Suea tells reporters 'Sirichai Camp didn't dare accept.' The market talks about it for days."}]}]}];}
  const PX=[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean),picks=roster(G).filter(f=>tgAvail(G,f.id)).map(f=>({f,o:tgTop(G,f.div,PX)})).filter(x=>x.o).sort((x,y)=>ovr(y.f.a)-ovr(x.f.a)).slice(0,3);
  return [...head,{choice:[...picks.map(({f,o})=>({t:`Send ${f.name} (vs ${o.name})`,fx:G2=>{const wk=tgBook(G2,f.id,o.id,4);tgF(G2).tgAcc4=!!wk;if(!wk){delete tgF(G2).tgCh4;delete G2.seen.tg_ch4;}},then:[{n:"coach",t:` sold ${f.name} fights for the camp. Tell the boss we didn't pick wrong.`}]})),
    {t:"No.",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"npc",who:TG_BOSS,t:"Hmph! At least you know your place."}]}]}];}

// results of tagged bouts (called from the fight screen before the prodigy and Vector lines)
function tgRecord(G,b,res){const F=tgF(G),W=res==="W";F.tgB=F.tgB||[];if(F.tgB.includes(b.id))return;F.tgB.push(b.id);if(F.tgB.length>20)F.tgB.shift();/* one result per booking */
  if(typeof prodCount==="function"&&G.prodigy&&(b.b===G.prodigy.A||b.b===G.prodigy.B))prodCount(G,b.a);
  if(b.tier==="tigerfin"){F.tgFinalR=(F.tgFinalR||[]).concat([{a:b.a,b:b.b,w:W,id:b.id}]);return;}
  F.tgW=(F.tgW||0)+(W?1:0);F.tgL=(F.tgL||0)+(W?0:1);}
function tigerResultScene(G,b,win){if(!b||!b.tg)return null;const me=b.a,W=win==="A";
  if(b.tier==="tigerfin"){
    return [{n:"nar",t:W?`${G.F[me].name} wins! The whole Sirichai row is on its feet.`:`${G.F[me].name} loses… the Golden Tiger stands roar.`}];}
  const by=G.prodigy&&b.b===G.prodigy.B,pet=G.prodigy&&b.b===G.prodigy.A;
  if(me==="fah"&&by)return W?[{n:"nar",t:"The final bell. Baiyok stands panting in her corner, then crosses the ring to touch gloves with Fah. Nobody told her to."},{n:"npc",who:"Baiyok",t:"That spinning kick… Coach called it a pointless show move. But it really landed on me."},{n:"fah",f:"happy",l:"fight",t:"Because Fah trains for fun! You should try it, Baiyok."},{n:"nar",t:"In the Golden Tiger corner, Coach Kriangkrai snaps his tablet shut and leaves the stadium early."}]
    :[{n:"nar",t:"Baiyok wins on points but doesn't raise her hands. She looks to Coach Kriangkrai's corner; he nods once and turns back to his phone."},{n:"fah",f:"flustered",l:"fight",t:"You won and nobody even hugged you… Baiyok, if you ever want a hug, Fah's right here."},{n:"npc",who:"Baiyok",t:"…Next fight, I won't fight just to get a nod from him."}];
  if(me==="ploy"&&pet)return W?[{n:"nar",t:"Ploy wins, but she's the first to bend down and help Petchara up. The two of them stand leaning on each other in the middle of the ring for a long time."},{n:"npc",who:"Petchara",t:"You're as good as ever… no, better. At Golden Tiger you never fought like you were enjoying it."},{n:"ploy",f:"happy",l:"fight",t:"Because I'm not fighting to prove I'm not damaged goods anymore."}]
    :[{n:"nar",t:"Petchara edges it on points. Boss Suea claps louder than anyone, but Petchara walks over to Ploy first."},{n:"npc",who:"Petchara",t:"Your knee isn't a hundred percent, is it? I felt it from round two… next time I want you at full strength."},{n:"ploy",f:"sad",l:"fight",t:"…Then get ready for next time."}];
  return W?[{n:"nar",t:`${G.F[me].name} wins! Boss Suea leaves his seat before the referee even announces it.`},{n:"coach",t:"See? A small camp can bring down a tiger."}]
    :[{n:"nar",t:`${G.F[me].name} loses. Boss Suea stands smiling for the cameras at ringside.`},{n:"npc",who:TG_BOSS,t:"That's all Sirichai Camp has!"},{n:"coach",t:"Let him talk. We've written down what we need to fix."}];}

function tgSmearEnd(G){const F=tgF(G),m=F.tgSmear;F.tgSmearDone=1;
  if(m==="press"){G.rep+=6;add(G,"ploy","trust",4);
    return [{n:"nar",t:"The orthopaedic doctor who treated Ploy posts her certificate. The date of the torn ligament falls squarely in Ploy's Golden Tiger days."},{n:"nar",t:"The boxing page that shared Coach Kriangkrai's clip posts an apology. It gets twice as many shares as the clip did."},{n:"ploy",f:"happy",l:"casual",t:"First time anyone's listened to the truth about my knee… thank you for standing next to me in front of the cameras."}];}
  if(m==="rin"){G.rep+=7;add(G,"rin","trust",4);add(G,"ploy","bond",5);
    return [{n:"rin",f:"happy",t:"Got it. Two years of Golden Tiger training logs. Someone inside the camp sent them — they'd rather not be named."},{n:"nar",t:"On the day Ploy got hurt, Coach Kriangkrai's handwriting is plain: 'Knee pain — keep training, no rest.'"},{n:"nar",t:"Rin sends that page to the provincial boxing association and the press. Boss Suea has to come out and say he knew nothing about it."},{n:"ploy",f:"sad",l:"casual",t:"…He really wrote it down. All this time I thought I'd remembered it wrong."},{n:"rin",f:"angry",t:"You didn't remember wrong. Now the whole province knows."}];}
  G.rep=Math.max(0,G.rep-3);add(G,"ploy","morale",-5);
  return [{n:"nar",t:"Three weeks later, two students ask to move elsewhere because their parents are worried about the clip."},{n:"ploy",f:"sad",l:"casual",t:"Don't worry about me. I'm used to people getting my knee wrong."},{n:"coach",t:"Staying quiet hurts less, sure. But sometimes people in our camp need someone to speak up for them."}];}

function tgLineup(G){const L=[],used=[];const pet=tgPet(G),by=tgBy(G);
  const take=(me,o)=>{if(me&&o&&tgAvail(G,me)&&!used.includes(me)&&!used.includes(o.id)){L.push({a:me,b:o.id});used.push(me,o.id);}};
  take("ploy",pet||tgTop(G,G.F.ploy.div,used));take("fah",by||tgTop(G,G.F.fah.div,used));
  for(const f of roster(G).sort((x,y)=>ovr(y.a)-ovr(x.a)))if(L.length<3)take(f.id,tgTop(G,f.div,used));
  return L;}
function tgFinalSteps(G){const F=tgF(G),L=tgLineup(G),again=(F.tgFinalTry||0)>0;
  const nm=p=>{const o=G.F[p.b];return G.prodigy&&p.b===G.prodigy.A?"Petchara":G.prodigy&&p.b===G.prodigy.B?"Baiyok":o.name;};
  return [{n:"nar",t:again?"Two months after losing the reckoning, Boss Suea sends the same letter again. This time the word 'rematch' is written in red pen.":"Boss Suea holds a press conference in the provincial ring, Coach Kriangkrai at his side with his tablet."},
   {n:"npc",who:TG_BOSS,t:"The reckoning! Three from Golden Tiger, three from Sirichai. Win two of three and take the title of the province's number-one camp!"},
   {n:"npc",who:TG_KR,t:"And if Sirichai wins… I'll stop coaching Golden Tiger. That's how sure I am of my system."},
   {n:"ploy",f:"happy",l:"casual",t:"Accepted. I want Petchara."},{n:"fah",f:"angry",l:"casual",t:"Fah wants Baiyok! This time Fah will show her how hard you can hit when you're happy."},
   {choice:[{t:`Accept: ${L.map(p=>`${G.F[p.a].name}–${nm(p)}`).join(" · ")}`,fx:G2=>{const F2=tgF(G2),n0=G2.bookings.length;let ok=true;
       for(const p of L)if(!tgBook(G2,p.a,p.b,"fin","tigerfin")){ok=false;break;}
       if(!ok){G2.bookings.length=n0;F2.tgFinalNext=absWeek(G2)+2;delete G2.seen.tg_final;return;}
       F2.tgFinalOn=1;F2.tgFinalR=[];F2.tgFinalTry=(F2.tgFinalTry||0)+1;},
     then:[{n:"nar",t:`(${TIER.tigerfin.name} · three fights over the next few weeks · win two of three to win)`}]},
    {t:"Ask for a little more time to prepare",fx:G2=>{tgF(G2).tgFinalNext=absWeek(G2)+4;delete G2.seen.tg_final;},then:[{n:"npc",who:TG_BOSS,t:"Four weeks! Any longer and Sirichai forfeits."}]}]}];}
function tgFinalResult(G){const F=tgF(G),R=F.tgFinalR||[],w=R.filter(r=>r.w).length,won=w>=2;F.tgFinalOn=0;
  if(won){F.tgEnd="won";F.tgEndAbs=absWeek(G);G.rep+=6;G.flags.tgTop=G.season||1;
    return [{n:"nar",t:`The reckoning ends ${w} to ${3-w} — Sirichai wins! Kru Daeng stands frozen in the corner, then covers his face with a towel.`},
     {n:"npc",who:TG_BOSS,t:"(in front of the cameras) …Coach Kriangkrai, I'll keep my word. From today, you don't need to come to the camp."},
     {n:"npc",who:TG_KR,t:"My numbers weren't wrong… I just didn't count what can't be counted."},
     {n:"ploy",f:"happy",l:"fight",t:"The thing you can't count is the people in our corner, Coach."},
     {n:"fah",f:"happy",l:"fight",t:"Fah's dancing! Nobody gets to stop Fah today!"},
     {n:"nar",t:"(Sirichai Camp is now the province's number-one camp · Reputation +6)"}];}
  if((F.tgFinalTry||0)>=2){F.tgEnd="lost";F.tgEndAbs=absWeek(G);G.rep=Math.max(0,G.rep-3);
    return [{n:"nar",t:`The rematch ends ${w} to ${3-w} — Golden Tiger wins again.`},{n:"npc",who:"Petchara",t:"(ringside) We won, but it doesn't feel like winning… your camp fights the way I want to fight."},
     {n:"coach",t:"Losing twice hurts. But the ring's still here and so is every one of us. Next year we go up again."},{n:"nar",t:"(This year's Golden Tiger story is over · Petchara is still Golden Tiger's captain)"}];}
  F.tgFinalNext=absWeek(G)+10;/* v1.91.256 (Man): no empty half-year — the rematch comes in about ten weeks */G.rep=Math.max(0,G.rep-4);
  return [{n:"nar",t:`The reckoning ends ${w} to ${3-w} to Golden Tiger. Boss Suea raises Coach Kriangkrai's hand in the middle of the ring.`},
   {n:"npc",who:TG_KR,t:"Systems beat feelings every time. Remember that, manager."},
   {n:"ploy",f:"sad",l:"fight",t:"…I'm sorry, everyone."},{n:"kati",f:"angry",l:"fight",t:"Don't apologise! In two months we take our rematch!"},
   {n:"nar",t:"(Reputation −4 · Golden Tiger will offer a rematch in about two months)"}];}
