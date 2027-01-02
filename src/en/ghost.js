// ================= MUAY THAI MOE — MERIT & THE GHOST OF THE BANANA TREE "นางตานี" (v1.91.144, Man 24 พ.ย.) =================
// Phase 1: camp merit (บุญ) from merit-making, the wai kru and new big merit events; it slowly runs down when nobody makes merit.
// Once the camp is big and busy, Nang Tani — whose banana trees the fighters kick in training (and whose trunks went into krathongs) —
// wakes up and starts haunting dreams: a random fighter boxes her in the dream while the manager can only shout; losing means a week
// in bed with a fever. Enough merit and Kru Daeng and Luang Pho suggest a spirit house; once it stands, Tani turns protector,
// hints lottery numbers and keeps the fighters healthy. A mor phi can be hired as an expensive, unreliable shortcut.
// Light comedy on purpose: at most one ghost-fever at a time, haunts several weeks apart, a skip option that never forces a fight.
(()=>{
const GH_MAX=100,GH_DECAY=1,GH_HOLD=50,GH_CD=4;
const ghSt=G=>{if(!G.gh)G.gh={merit:40,on:0,stage:0,last:-99,haunts:0,wins:0,shrine:0,shrineOK:0,calm:0,mw:-1};return G.gh;};
const ghAdd=(G,n)=>{const S=ghSt(G);S.merit=clamp(Math.round(S.merit+n),0,GH_MAX);S.mw=gameWeek(G);return S.merit;};
const ghWk=(d,m)=>dateWeek(d,m);
/* the Buddhist calendar on the game's year (week 1 = 25 May) */
const GH_LENT=()=>[ghWk(30,6),ghWk(25,9)];            /* เข้าพรรษา → ออกพรรษา */
const GH_KATHIN=()=>[ghWk(26,9),ghWk(24,10)];         /* the month after ออกพรรษา */
const GH_ORDAIN=()=>[ghWk(1,3),ghWk(10,4)];           /* summer novice ordination, April – early May */
const ghIn=(G,[a,b])=>a<=b?G.week>=a&&G.week<=b:G.week>=a||G.week<=b;
const ghMood=G=>{const S=ghSt(G);return S.shrine?"smile":S.stage>=2?"angry_smile":S.stage>=1?"angry":"scary";};
BGIMG.dream="bg_dream.webp";BGIMG.dream_room="bg_dream_room.webp";TIER_BG.dream="bg_dream.webp";
/* the ghost theme: slow heartbeat klong, a low drone that slips a tritone, a wobbling pi and a far-off bell */
AU.GHM=[57,0,0,60,0,58,0,0,64,0,63,0,0,0,0,0,57,0,60,0,61,0,0,0,52,0,0,0,0,51,0,0];
AU.ghostStep=function(s,t,spb){const m=this.music,st=s%16;
  if(st===0||st===2)this.tone(t,{f:st?70:85,to:45,dur:.25,peak:st?.32:.42,bus:m});
  if(s===0||s===16)this.tone(t,{f:s?51.9:55,dur:spb*15,peak:.16,type:"triangle",bus:m});
  if(s===4)[1760,2640,3520].forEach((f,k)=>this.tone(t,{f,dur:2.4/(k+1),peak:.05/(k+1),bus:m}));
  if(s===24)this.tone(t,{f:930,to:610,dur:spb*6,peak:.05,bus:m});
  const n=this.GHM[s];if(n){const f=440*Math.pow(2,(n-69)/12),c=this.ctx,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),bp=c.createBiquadFilter(),g=c.createGain();
    o.type="sawtooth";o.frequency.value=f;lfo.frequency.value=3.2;lg.gain.value=f*.03;lfo.connect(lg);lg.connect(o.frequency);bp.type="bandpass";bp.frequency.value=900;bp.Q.value=2.2;
    const dur=spb*3.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(bp);bp.connect(g);g.connect(m);[o,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.05);});}};
{const _ps=AU.playStep;AU.playStep=function(s,t,spb){if(this.mode==="ghost"){this.ghostStep(s,t,spb);return;}return _ps.call(this,s,t,spb);};
 const _sm=AU.startMusic;AU.startMusic=function(mode){_sm.call(this,mode);try{if(mode==="ghost"&&this.ctx){this.tempo=60;if(this.music)this.music.gain.setTargetAtTime(.3,this.ctx.currentTime,.4);}}catch(e){}};
 const _st=AU.setTempo;AU.setTempo=function(b){if(this.mode==="ghost")return;return _st.call(this,b);};}
const GMON=()=>({inject:()=>{try{AU.startMusic("ghost");if(UI.scene)UI.scene.music="ghost";}catch(e){}return [];}}),GMOFF=()=>({inject:()=>{try{AU.startMusic("hub");if(UI.scene)UI.scene.music=null;}catch(e){}return [];}});
const ghPlay=(steps,done,opts)=>{playScene([GMON(),...steps],()=>{try{AU.startMusic("hub");}catch(e){}done&&done();},opts);};
{const _fs=fightStart;fightStart=function(q){_fs(q);try{if(UI.fight&&UI.fight.b&&UI.fight.b.dream&&!(typeof FM!=="undefined"&&FM.ghost))AU.startMusic("ghost");}catch(e){}};} /* v1.91.634: ghost bouts have a band of their own (src/ghostmus.js) */
const TANI="Nang Tani",LP="The abbot",MP="Mor Phi Plian";
const TN=(t,img)=>({n:"npc",who:TANI,img:"tani_"+(img||ghMood(G)),t}),N=t=>({n:"nar",t}),C=t=>({n:"coach",t}),MY=t=>({n:"me",t});
const GL=(id,f,t,l)=>({n:id,f,l:l||"casual",t});

/* ---------- ghost fighters ---------- */
Object.assign(QK,{
 tani:{fst:"counter",name:"Nang Tani (dream)",sprite:"tani",lvl:0,tilt:{speed:1.5,kick:1.5,foot:1,counter:1,dur:-1,power:-.5},color:"#3f8a4f",grp:"ghost"},
 krasue:{fst:"footwork",name:"Krasue",sprite:"krasue",lvl:.7,tilt:{speed:2,elbow:1.5,dur:-2,clinch:-1.5},color:"#b04fd0",grp:"ghost"},
 krahang:{fst:"pressure",name:"Krahang",sprite:"krahang",lvl:-.8,tilt:{speed:1.5,kick:2,foot:1.5,power:-1},color:"#8a5a2b",grp:"ghost"},
 mabong:{fst:"power",name:"Phi Ma Bong",sprite:"mabong",lvl:.8,tilt:{power:2,kick:2,dur:1.5,iq:-1.5,guard:-1},color:"#3c3550",grp:"ghost"},
 phiphong:{fst:"inside",name:"Phi Phong",sprite:"phiphong",lvl:-.5,tilt:{clinch:2,knee:1.5,power:1,foot:-1.5},color:"#d0602a",grp:"ghost"}});
const GSK={tani:[{id:"g_t_leaf",name:"Banana-leaf slap",k:"atk",w:"kick"},{id:"g_t_sabai",name:"Sabai wrap",k:"def"},{id:"g_t_lol",name:"Midnight giggle",k:"atk",w:"elbow"}],
 krasue:[{id:"g_k_fly",name:"Flying head-butt",k:"atk",w:"elbow"},{id:"g_k_glow",name:"Glowing entrails",k:"def"}],
 krahang:[{id:"g_h_fan",name:"Winnowing-basket gust",k:"atk",w:"kick"},{id:"g_h_fly",name:"Fly off to the roof",k:"def"}],
 mabong:[{id:"g_m_hoof",name:"Thunder-hoof kick",k:"atk",w:"kick"},{id:"g_m_neigh",name:"Terrifying neigh",k:"rec"}],
 phiphong:[{id:"g_p_light",name:"Phong-light in the eyes",k:"def"},{id:"g_p_grab",name:"Fishy clinch",k:"atk",w:"knee"}]};
TIER.dream={name:"Dream ghost fight",win:0,lose:0,rep:0,off:1};
TIER_BG.dream="bg_camp_night.webp";
/* the ghost is as strong as the fighter she meets, a little stronger when the camp's merit is low */
function ghFoe(G,kind,f){const K=QK[kind],S=ghSt(G),adj=(S.merit<25?1.2:S.merit<45?.5:S.merit>=70?-.5:0)-(kind!=="tani"&&S.shrine?.6:0),t=Math.min(19.2,qTarget(G,f.id)+adj+(K.lvl||0)),rng=mulberry32((G.seed^0x6a05)+gameWeek(G)*31+kind.length);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_ghost_"+kind;const o=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite=K.sprite;o.kind=kind;o.grp="ghost";o.fstyle=K.fst;o.nlsk=(GSK[kind]||[]).slice(0,S.merit<30?3:2);o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=80;G.F[id]=o;syncFighterAges(G);return id;}

/* ---------- merit sources ---------- */
const GH_ACT={
 bigmerit:{name:"Big merit: host monks for a meal at camp",desc:"Camp merit +16 · everyone's morale +4",cost:8000,merit:16},
 phapa:{name:"Join a pha pa offering at the temple nearby",desc:"Camp merit +12 · fame +0.3",cost:4000,merit:12,gap:6},
 kathin:{name:"Host a kathin ceremony",desc:"Camp merit +30 · everyone's morale +6 · fame +1 (once a year, after the Rains Retreat)",cost:20000,merit:30,win:GH_KATHIN,yearly:1},
 ordain:{name:"Sponsor summer novice ordination",desc:"Camp merit +24 · fame +1 (once a year, April)",cost:15000,merit:24,win:GH_ORDAIN,yearly:1},
 morphi:{name:"Hire a mor phi for an exorcism",desc:"The ghosts go quiet for a while… if the ritual works (no guarantee)",cost:6000,merit:0},
 shrine:{name:"Build Nang Tani's shrine by the banana grove",desc:"A permanent shrine · Nang Tani guards the camp, hints lottery numbers, keeps the fighters healthy",cost:60000,merit:5},
 offer:{name:"Make offerings at Nang Tani's shrine",desc:"Camp merit +4 · Nang Tani's in a good mood",cost:300,merit:4}};
const ghActOpen=(G,k)=>{const S=ghSt(G),A=GH_ACT[k];if(!S.on)return false;S.done=S.done||{};
  if(k==="morphi")return !S.shrine;if(k==="shrine")return S.shrineOK&&!S.shrine;if(k==="offer")return !!S.shrine;
  if(A.win&&!ghIn(G,A.win()))return false;if(A.yearly&&S.done[k]===(G.season||1))return false;if(A.gap&&S.done[k+"Abs"]!=null&&gameWeek(G)-S.done[k+"Abs"]<A.gap)return false;return true;};
for(const k of Object.keys(GH_ACT)){const A=GH_ACT[k];CAMP_ACTIONS["gh_"+k]={name:A.name,desc:A.desc,cost:A.cost,get hidden(){return typeof G==="undefined"||!G||!ghActOpen(G,k);}};}
const GH_MERIT_ACTS={merit:6,waikhru:10};
{const _d=doCampAction;doCampAction=function(G,k){const note=_d(G,k);if(note==null)return note;const S=ghSt(G);let add="";
  if(GH_MERIT_ACTS[k]){ghAdd(G,GH_MERIT_ACTS[k]);if(S.on)add=` · camp merit +${GH_MERIT_ACTS[k]}`;}
  if(k.startsWith("gh_")){const kk=k.slice(3),A=GH_ACT[kk],R=roster(G);S.done=S.done||{};S.done[kk]=G.season||1;S.done[kk+"Abs"]=gameWeek(G);if(A.merit)ghAdd(G,A.merit);
    if(kk==="bigmerit"){R.forEach(f=>f.morale=clamp(f.morale+4,0,100));add="Monks come to the camp for the midday meal. Kru Daeng kneels so long his legs go numb. Everyone smiles all day";}
    if(kk==="phapa"){G.rep+=.3;add="Everyone helps parade the pha pa tree. Kati plays the long drum off-beat the whole way, but everyone has fun";}
    if(kk==="kathin"){G.rep+=1;R.forEach(f=>f.morale=clamp(f.morale+6,0,100));add="Sirichai camp's kathin procession is nearly half a kilometre long. The whole subdistrict talks about it";}
    if(kk==="ordain"){G.rep+=1;add="Three temple boys are ordained as summer novices. They cry when their heads are shaved and beam once they can chant";}
    if(kk==="morphi"){const ok=Math.random()<.55;S.mp=(S.mp||0)+1;if(ok){S.calm=gameWeek(G)+6;add="Mor Phi Plian dances with a sword round the banana grove and sprays holy water until Kru Daeng is soaked. That night is perfectly quiet… for now at least";}
      else{S.mpFail=1;add="Mor Phi Plian gets halfway through the ritual, then flees the camp still holding a boiled chicken, leaving one sandal behind";}}
    if(kk==="shrine"){S.shrine=gameWeek(G);S.pendShrine=1;add="A small wooden shrine painted green, three-coloured silk tied round the banana tree. Kru Daeng lights the first incense";}
    if(kk==="offer"){S.tb=clamp((S.tb||0)+2,0,ghCap(G));add="Khanom tom, bananas and red soda laid before the shrine. The wind stirs the leaves, as if someone nodded";}
    return add+(A.merit?` · camp merit +${A.merit}`:"");}
  return note+add;};}
/* the merit bar sits on top of the camp-activity list once Tani is awake */
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  const m=S.merit,lab=m>=70?"Merit carries you":m>=45?"Cool and calm":m>=25?"Getting eerie":"Goosebumps everywhere";
  return h.replace("</h2>",`</h2><div class="ghbar" title="Camp merit"><span>🪷 Camp merit</span><i><b style="width: ${m}%"></b></i><em>${m} · ${lab}</em></div>`);};}

/* ---------- Tani wakes up ---------- */
const ghReady=G=>{try{return !G.casual&&campLevel(G)>=3&&roster(G).length>=1;}catch(e){return false;}}; /* 28 Dec (Man): camp Lv.3 is enough */
EVENTS.push({id:"gh_wake",look:"casual",bg:"camp_night",pri:6,when:G=>!ghSt(G).on&&ghReady(G),steps:[
 N("Sirichai Camp is livelier than ever, with pads cracking every evening. As for the banana trees out back… they get kicked every day too"),
 C("Kicking banana trees, that's the real thing! When Kru was a kid there were no heavy bags — Kru kicked banana trees till his shins were like wood"),
 N("That night the wind stops at one a.m. The crickets go quiet. The dog next door howls three times and hides under the house"),
 GMON(),N("You open your eyes in the dream. You can't move. A woman in green stands by the bed, hair to the floor, glowing faint green"),
 TN("Who… kicks… my… banana trees…","scary"),
 MY("(You try to answer, but your mouth won't move)"),
 TN("Every day you kick… three hundred kicks a day… and last Loy Krathong… who took my banana stalk to make a krathong!!","scary"),
 TN("Three of them floated off… one with a crooked incense stick… I remember everything…","angry"),
 N("Then she sits on your chest, heavy as a fifty-kilo bag. You jolt awake at three a.m., pillow soaked in sweat"),
 GMOFF(),{n:"nar",t:"— The next morning —",bg:"camp",show:[]},
 C("Kru had a strange dream last night. A woman in green scolding Kru about banana trees…"),
 MY("…I had the same dream, Kru"),
 C("……"),
 N("The whole camp goes silent for three seconds, then everyone starts talking at once. Same dream for all — the only difference is who got sat on longer"),
 C("That's Nang Tani! The banana-tree ghost! We kick her home every day and float her trunks down the river… we need to make merit, fast"),
 C("Alms in the morning, the wai khru, pha pa offerings — anything that's merit. With plenty of camp merit, ghosts calm down. When it drops… she'll visit again"),
 N("🪷 “Camp merit” unlocked — see it in camp activities. Make merit, hold the wai khru or big merit events to raise it. Do nothing and it slowly runs down"),
 C("Kru will chant before bed tonight… every night, loudly. Apologies in advance to whoever's next door"),
],fx:null});
/* the wake event turns the system on (events have no fx, so a watcher does it right after) */
{const _rv=runEvents;runEvents=function(done){_rv(function(n){try{const S=ghSt(G);if(!S.on&&G.seen&&G.seen.gh_wake){S.on=1;G.ghTut=1;S.wakeAbs=gameWeek(G);S.last=gameWeek(G);save();}}catch(e){}if(done)done(n);});};}

/* ---------- weekly: merit drifts down, the shrine looks after the fighters, story beats unlock ---------- */
function ghWeekly(G){const S=ghSt(G);if(!S.on&&G.seen&&G.seen.gh_wake){S.on=1;S.wakeAbs=gameWeek(G);S.last=gameWeek(G);}if(!S.on)return;
  if(gameWeek(G)-(S.mw??-99)>1&&S.merit<GH_HOLD&&!(S.shrine&&(S.slv||1)>=4))S.merit=clamp(S.merit-GH_DECAY,0,GH_MAX); /* v1.91.29x (Man): merit at 50+ holds; below that it runs down by 1 a week (was 3 at any level) */
  if(S.merit>=45&&S.stage<1&&S.haunts>=1)S.stage=1;if(S.merit>=60&&S.stage<2&&S.haunts>=2)S.stage=2;
  if(!S.shrineOK&&S.merit>=60&&gameWeek(G)-(S.wakeAbs||0)>=6)S.shrineOK=1;
  if(S.shrine){for(const f of roster(G))f.fatigue=clamp(f.fatigue-(S.merit>=40?2:1),0,100);}
  if(S.sick&&G.F[S.sick]&&!G.F[S.sick].injury)S.sick=null;}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{ghWeekly(G);}catch(e){console.error("ghost",e);}};}

/* ---------- the haunting: weekly extra scene ---------- */
const GH_OPEN=[
 [N("2:15 a.m. You wake to banana leaves rustling, though there's no wind at all"),N("You can't move. The blanket is heavy as lead. A green shadow crouches at the foot of the bed")],
 [N("Tonight Kru Daeng gets halfway through his chant and falls asleep on the prayer book"),N("You dream you're standing in a ring roped with banana trees. The referee is a human-sized gecko")],
 [N("The smell of khanom tom drifts into the bedroom at three a.m. Who makes sweets at three a.m."),N("You can't move your toes. Long hair slowly pours down from the ceiling")]];
const GH_TANI_LINE=[["Right… tonight I've come to collect the banana-tree rent","Someone kicked my tree again yesterday… one hundred and twelve times. I counted!","That's all the merit you made? I smelled one incense stick"],
 ["Back again… not because I missed you. I came because your camp's merit is low","Didn't losing to me last time teach you? Or did you win… I forget. Again, tonight!"],
 ["I'm still angry, you know. Just… a little less","Who left red soda in front of the banana grove… I'm not thanking you. Just asking"]];
const GH_ENTER={kati:"Kati bursts through the door of the dream in bear-print pyjamas. “Ghosts can be punched! Manager, stand back!”",
 mali:"Mali pops into the dream, crying and putting her guard up. “Mali is scared of ghosts more than anything… but nobody touches the manager!”",
 rin:"Rin walks into the dream with a notebook. “Ghosts aren't real, scientifically… so why are my legs shaking?”",
 ploy:"Ploy stands in the middle of the dream, arms crossed. “You're disturbing my camp's sleep? Get in the ring and we'll talk.”",
 fah:"Fah yawns. “Hmph, a ghost? Waking Fah at two a.m.?… Fine, Fah's awake now.”",
 prod_B:"Baiyok appears in the dream, standing at attention: “Anomaly detected in the manager's dream. Commencing elimination.” Then she whispers: “…Kidding. I'm not a robot. Fah just likes it.”",
 _:"{f} wanders into the dream, rubbing their eyes: “Manager… why are we on a banana-tree ring?”"};
const GH_MORN={kati:{w:"Last night Kati dreamt she fought a ghost lady in green — and won! …Why are you making that face, manager? You had the same dream!?",l:"Kati's burning up… dreamt a ghost kicked her with a banana leaf and woke up with a fever. Achoo!"},
 mali:{w:"Mali dreamt she beat the ghost! But Mali cried the whole fight… woke up with a soaked pillow",l:"Mali… shook all night. Dreamt she lost to the ghost in green, and she giggled in Mali's ear all night…"},
 rin:{w:"I dreamt I beat something… green. Scientifically, dreams are the brain sorting memories …right? Right?",l:"I have a fever. 38.4 degrees. Definitely nothing to do with ghosts… Manager, could you leave the light on for me?"},
 ploy:{w:"Last night Ploy dreamt she beat a ghost …stop smiling. Ploy wasn't scared",l:"…Ploy is a little unwell. Definitely not because of a dream. Don't tell anyone"},
 fah:{w:"Fah dreamt she kicked a ghost into a mango tree. Easy. So why is Fah so tired",l:"Achoo! …Fah didn't lose to a ghost. Fah let the ghost win out of pity"},
 prod_B:{w:"Dream log: victory. Target retreated toward the banana clump. …I'm watching banana trees from now on. Not a joke.",l:"…Fever. I'm resting a week. Training waits."},
 _:{w:"Last night I dreamt I fought a ghost — and won. Weird",l:"I've got a fever. Last night I dreamt a ghost slapped me with a banana leaf…"}};
const GH_CHEER={push:"Shout “Punch it! Ghosts have faces too!”",counter:"Rapid-chant “Itipiso…” for moral support",range:"Shout “Don't let it get close! It's freeezing!”",
 clinch:"Shout “Hold it!” …then change your mind: “Wait! Don't hug it!”",defend:"Shout “Guard up! You can wai while you're at it!”"};
const GH_SHOUT={push:["punch","Hit it! Ghosts have faces too!"],counter:["bell","Pray… really fast!"],range:["cond","Don't let it get close!"],defend:["defense","Guard up! Pray while you're at it!"],clinch:["knee","Clinch it! …Wait, don't hug it!"]};
const GH_CHEER_TANI=["“I heard you!”","“Quiet, I'm being cool”","“You shout more off-key than your kru chants”","“Hee hee, cheer me louder!”"];
const GH_CHEER_BACK=["“I knooow!”","“Manager, could you be quiet for a sec!”","“Why are you chanting Itipiso NOW!”","“I heard you! The whole dream heard you!”","(Nods while getting whacked by a ghost)"];
function ghHauntDue(G,rng){const S=ghSt(G);if(!S.on||S.shrine)return false;if(gameWeek(G)-S.last<GH_CD)return false;if(S.calm&&gameWeek(G)<S.calm)return false;
  const R=roster(G).filter(f=>!f.injury);if(!R.length)return false;const p=S.merit<25?.55:S.merit<45?.38:S.merit<70?.22:.12;return rng()<p;} /* even at merit 100 she still drops by now and then */
function ghPickFighter(G){const R=roster(G).filter(f=>!f.injury);const named=R.filter(f=>GH_ENTER[f.id]);const L=named.length&&Math.random()<.8?named:R;return L[Math.floor(Math.random()*L.length)];}
function ghHaunt(done){const S=ghSt(G),f=ghPickFighter(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();
  const nm=f.name,enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,nm),open=GH_OPEN[S.haunts%GH_OPEN.length],tl=GH_TANI_LINE[Math.min(2,S.stage)];
  const steps=[...open,TN(tl[S.haunts%tl.length]),N(enter),MY("(Want to help, but only your mouth can move… so, cheering only)"),
   {choice:[{t:`Cheer ${nm} with all your heart (dream fight)`,fx:()=>{UI.ghGo={fid:f.id,live:1};},then:[TN("Good… get up here!")]},
    {t:"Rapid-chant Itipiso with your eyes squeezed shut (skip the fight, let it resolve)",fx:()=>{UI.ghGo={fid:f.id,live:0};},then:[N("You get the Itipiso chant to its seventeenth round. The thumping in the dream slowly fades…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done);},{bg:"dream_room",look:"casual"});}
/* with her shrine up, Nang Tani sometimes takes the dream fight herself — a little stronger than the fighter she stands in for */
function ghAlly(G,f){const K=QK.tani,t=Math.min(19.4,qTarget(G,f.id)+.8),rng=mulberry32((G.seed^0x7a11)+gameWeek(G));const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_tani_ally",o=baseFighter(id,{name:TANI,full:TANI,div:"X",camp:"quest",color:K.color,potential:t+2,a});{const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite="tani";o.kind="tani";o.grp="ghost";o.fstyle=K.fst;o.nlsk=GSK.tani.slice();o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=90;G.F[id]=o;syncFighterAges(G);return id;}
const GH_TANI_WIN=["I kicked it into the rice paddy. No need to thank me …you may, if it comes with red soda","Hmph! Country ghosts. Don't they know this camp has a guardian?","Crocodile Whips Its Tail! …I watch your boxers train every day — I know all the moves"];
function ghFight(fid,live,done,kind,taniOn){kind=kind||"tani";const f=G.F[fid],qid=ghFoe(G,kind,f),gn=GH_NAME[kind]||"the ghost",ally=taniOn?ghAlly(G,f):null;
  if(ally){const fin=win=>{const S=ghSt(G);delete G.F[qid];delete G.F[ally];if(win){S.wins++;S.tb=clamp((S.tb||0)+2,0,ghCap(G));}else S.merit=clamp(S.merit-3,0,GH_MAX);save();
      ghPlay([N(win?`Nang Tani spins and whips a banana leaf. ${gn} flies off into the dark`:`${gn} laughs out loud. Nang Tani staggers back against the corner post`),TN(win?GH_TANI_WIN[S.wins%GH_TANI_WIN.length]:"It was stronger than I thought tonight… make me a little more merit so I have the strength",win?"angry_smile":"angry"),
        GMOFF(),{n:"nar",t:"— The next morning —",bg:"camp",show:[]},GH_ENTER[f.id]?GL(f.id,"happy",`Last night I dreamt Nang Tani fought ${gn} for us — so cool! Nobody got a fever`):{n:"nar",t:`The whole camp wakes up refreshed. Nobody has a fever`}],done,{bg:"dream",look:"casual"});};
    if(!live){const F=quickFight(G.F[ally],G.F[qid],(G.seed^0xd2eb)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
    const bk={id:"bdream"+gameWeek(G),a:ally,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});return;}
  const fin=win=>{const S=ghSt(G);delete G.F[qid];if(win)S.wins++; /* 28 Dec (Man): a lost dream never costs a week of training */
    if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
    const T=kind==="tani",M=T?(GH_MORN[f.id]||GH_MORN._):(GH_MORN2[f.id]||GH_MORN2._),line=pk(win?M.w:M.l).replace(/\{f\}/g,f.name).replace(/\{g\}/g,gn);
    const steps=[...(T?[N(win?`${f.name} swats the banana leaf away. Nang Tani retreats into her grove, leaving a giggle behind`:`${f.name} falls on the banana-tree ring. Nang Tani giggles and vanishes in a cold gust`),
      TN(win?"…I'll let it go today… I didn't lose, I'm just sleepy":"Hee hee hee. Make plenty of merit, then come challenge me again")]
      :[N(win?`${f.name} sends ${gn} flying off the stage. The ${GH_SOUND[kind]} fades into silence`:`${gn} laughs and vanishes into the dark. ${f.name} sinks to the canvas`),...(ghSt(G).shrine?[TN(win?"Begone! Don't let me see you round here again":"I couldn't stop it in time… I'll watch over the child myself tonight",win?"angry":"neutral")]:[])]),
      GMOFF(),{n:"nar",t:"— The next morning —",bg:"camp",show:[]},
      GH_ENTER[f.id]?GL(f.id,win?"happy":"sad",line):{n:"nar",t:line},
      ...(win?[C("Beat a ghost in a dream… Kru has no idea how to log that")]:[])];
    ghPlay(steps,done,{bg:"dream",look:"casual"});};
  if(!live){const F=quickFight(f,G.F[qid],(G.seed^0xd2ea)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
  const bk={id:"bdream"+gameWeek(G),a:fid,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}
  openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});}
/* in a dream fight the manager can only shout — the corner becomes a row of (useless, loud) cheers */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream)return _c(F);if(U.b.ctrl)return _c(F).replace(/src="[^"]*q_tani_ally[^"]*"/g,`src="${taniFace()}"`);
  /* v1.91.578 (Man: "the ghost corner isn't pretty"): five speech buttons with a picture, short words, nothing stretched */
  return `<div class="corner px ghc"><div class="ghc-h"><b>Break ${F.round}</b><em>Landed ${F.A.rlanded}–${F.B.rlanded}</em></div><p>You can't move in a dream. Shout from the corner instead</p>
   <div class="ghc-l">${Object.entries(GH_SHOUT).map(([k,[ic,t]])=>`<button data-act="ghcheer" data-v="${k}">${PIC(ic)}<span>“${t}”</span></button>`).join("")}</div><p class="meta">With camp merit 60 or the shrine built, you can run the corner as if awake</p></div>`;};}
Object.assign(ACT,{ghcheer:d=>{const U=UI.fight;if(!U||!U.b||!U.b.dream)return;const C=U.care;if(C&&!C.done){C.q=.5;C.done=true;try{applyCare(U.F,.5);}catch(e){}}
  U.pick=d.v;const L=U.F.A.f.id==="q_tani_ally"?GH_CHEER_TANI:GH_CHEER_BACK;U.caption={text:`${U.F.A.f.name}: ${L[Math.floor(Math.random()*L.length)]}`,side:"A"};ACT.cgo();}});
{const _q=questExtra;questExtra=function(done,rng){try{if(G&&!G.ended){const S=ghSt(G);
  if(ghStory(done)){S.lastAny=gameWeek(G);return true;}            /* the rare story beats keep their place */
  if(_q(done,rng))return true;                                      /* v1.91.144 (Man): the main quests go before any ghost */
  if(S.on&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){let hit=false;     /* at most one ghost scene every GH_GAP weeks, all kinds together */
    if(ghHauntDue(G,rng)){ghHaunt(done);hit=true;}
    else{const o=ghOtherDue(G,rng);if(o){ghOther(o,done);hit=true;}else if(ghOdd(G,rng)){ghOddPlay(done);hit=true;}}
    if(hit){S.lastAny=gameWeek(G);return true;}}}}catch(e){console.error("ghost",e);}return false;};}

/* ---------- story beats (played as weekly extras so they can carry state) ---------- */
function ghStory(done){const S=ghSt(G);if(!S.on)return false;
  if(S.mpFail===1){S.mpFail=2;save();playScene([N("Three days after the exorcism, a letter in messy handwriting arrives at camp"),{n:"npc",who:MP,img:"morphi",t:"Your camp has something strong. I can't continue. I'm keeping the fee to restore my own spirits. And… my left sandal — please post it to me"},C("Kru told you… make merit. It's cheaper too")],done,{bg:"camp",look:"casual"});return true;}
  if(S.shrineOK===1){S.shrineOK=2;S.sq=1;S.sqAbs=gameWeek(G);save();playScene([N("On a holy-day afternoon, Luang Pho from the temple next door walks by and stands looking at the banana grove for a long time"),
    {n:"npc",who:LP,img:"luangpho",t:"This camp makes a lot of merit; I see it every time… but this banana grove — someone lives here"},C("You can see her too, Luang Pho!"),
    {n:"npc",who:LP,img:"luangpho",t:"She isn't wicked. She's just hurt. Her home gets kicked every day and nobody ever apologised… build her a shrine. She'll look after this place"},
    C("Nang Tani's shrine… Kru thinks that's good, manager. Tie three-coloured silk, offer khanom tom, and… stop kicking the trees near it"),
    N("🏮 Nang Tani's shrine quest begins — first step: find a spot for the shrine (it happens by itself next week)")],done,{bg:"temple",look:"casual"});return true;}
  if(S.pendShrine){S.pendShrine=0;S.stage=3;save();playScene([N("The first night after the shrine goes up, a cool breeze blows. No howling dogs. No smell of khanom tom at three a.m."),
    N("But you still dream of her… this time she sits on the wooden shrine's ledge, swinging her feet, not on your chest"),
    TN("…A green shrine, three-coloured silk, and the khanom tom is still warm","shy"),TN("I'm not touched! It's just… nobody ever built me a house before","angry_smile"),
    MY("I'm sorry about the banana trees — the kicking, and the krathongs"),
    TN("Hmph… an apology years too late. Still better than none","neutral"),
    TN("Very well. From now on I'll look after this camp. Any ghost who wants trouble goes through me first. I'll keep the children here from injury and fever","smile"),
    TN("And if your kru wants a lottery ticket… whisper to me first. No guarantees, but I often see numbers floating in the dew","smile"),
    TN("Oh, and the tree next to the shrine — never kick it! The others you may. Gently","angry_smile"),
    N("🏮 Nang Tani's shrine stands: she guards the camp · fighters recover from fatigue faster every week · she hints lottery numbers when Kru Daeng asks you to buy · make offerings at the shrine in camp activities")],done,{bg:"camp_night",look:"casual"});return true;}
  return false;}

/* ---------- the shrine whispers a lottery number ---------- */
{const _p=lottoPickHTML;lottoPickHTML=function(i){const h=_p(i);const S=G&&G.gh;if(!S||!S.shrine)return h;const k=ghLottoK(G,i);
  return h.replace('<div class="ltgrid">',`<p class="ghhint"><img src="${taniFace()}" alt="">Nang Tani whispers as Kru Daeng lights incense at the shrine: “Ticket ${k+1}… I saw this number floating in the dew this morning”</p><div class="ltgrid">`).replace(`data-v="${k}"`,`data-v="${k}" style="outline:3px solid #6fcf7f;outline-offset:2px"`);};}
const ghLottoK=(G,i)=>((G.seed||1)+(G.season||1)*7+i*3)%6;
{const _b=lottoBuy;lottoBuy=function(G,i,k){const d=_b(G,i,k);try{if(d&&G.gh&&G.gh.shrine&&k===ghLottoK(G,i))d.tani=1;}catch(e){}return d;};}
{const _r=lottoResult;lottoResult=function(G,d){const R=_r(G,d);if(d.tani&&R.out==="none"){const r=mulberry32((G.seed||1)*131+d.season*17+d.i);const x=r(),p=d.pick||"000000";
    if(x<.25){R.out="last2";R.l2=p.slice(-2);R.prize=LOTTO_PRIZE.last2;}else if(x<.33){R.out="last3";R.l3=p.slice(-3);R.prize=LOTTO_PRIZE.last3;}}return R;};}

/* ---------- test hook: the test save gets Tani awake and a haunt ready ---------- */
{const _t=xlTestSetup;xlTestSetup=function(G){_t(G);try{const S=ghSt(G);S.on=1;S.wakeAbs=gameWeek(G)-8;S.last=-99;S.merit=30;G.seen=G.seen||{};G.seen.gh_wake=true;}catch(e){console.error(e);}};}

/* ================= Phase 2: the Rains Retreat, the other ghosts, the girls' ghost stories, odd happenings ================= */
/* v1.91.144 (Man): through the Rains Retreat Luang Pho must stay at his temple and can't come out to help — the other ghosts come out then, and often */
const GH_SEASON=()=>GH_LENT();
const GH_OTHER=["krasue","krahang","mabong","phiphong"];
const GH_NAME={krasue:"Krasue",krahang:"Krahang",mabong:"Phi Ma Bong",phiphong:"Phi Phong",tani:"Nang Tani"};
const GH_SOUND={krasue:"Hee… hee… hee…",krahang:"Flap! Flop! Flap! Flop!",mabong:"Neeeeigh!",phiphong:"Sniff… sniff… smells like pla ra…"};
EVENTS.push({id:"gh_lp_go",annual:true,look:"casual",bg:"temple",pri:3,when:G=>ghSt(G).on&&ghIn(G,GH_SEASON()),steps:[
 N("First day of the Rains Retreat: the whole camp offers a Lent candle at the temple next door. Luang Pho walks you to the temple gate"),
 {n:"npc",who:LP,img:"luangpho",t:"For these three months I must stay in the temple for the Rains Retreat. I can't spend a night outside — if something troubles you at night, I can't come to help"},
 C("Three whole months, Luang Pho… Kru will chant twice a day"),
 {n:"npc",who:LP,img:"luangpho",t:"Chant by all means, but the right one — last time I heard you doing the victory blessing before bed …Bad things know the monks won't leave the temple now, so they like to wander. Make merit and your heart won't waver"},
 N("🌙 During Lent (late July to late October) the abbot stays in his temple and ghosts come more often. Leave offerings for Nang Tani in advance")]});
EVENTS.push({id:"gh_lp_back",annual:true,look:"casual",bg:"temple",pri:2,when:G=>{const S=ghSt(G),L=GH_LENT();return S.on&&G.seenY&&G.seenY.gh_lp_go===(G.season||1)&&G.week>L[1]&&G.week<=L[1]+6;},steps:[
 N("End of the Rains Retreat: the Tak Bat Devo alms round at dawn. Luang Pho smiles wider than ever"),
 {n:"npc",who:LP,img:"luangpho",t:"The Retreat is over. I can go where I like again …I hear a lot came visiting your camp these three months"},
 C("Plenty, Luang Pho. Kru chanted until he knows the whole book by heart")]});
const ghSight={
 krasue:f=>[N(`One a.m. ${f} gets up for the bathroom and sees a purple light floating low by the chicken coop behind camp`),{n:"_f",t:"Manager! A lost lantern… wait, why does the lantern have a face!"},
   N("The light turns and smiles. Long hair spills out, something glittering dangles below — then it shoots off into the dark"),C("Krasue! Cover every water jar, bring in the laundry! …Kru's pha khao ma is still out — someone grab it")],
 krahang:f=>[N("Flapping on the camp roof all night, like someone fanning with two winnowing baskets"),{n:"_f",t:"Manager… someone can fly! Winnowing baskets for wings, riding a rice pestle!"},
   C("Krahang! Never leave baskets and pestles outside …Kru bets it borrowed Auntie Taew's"),N("Next morning Auntie Taew comes complaining that two of her winnowing baskets and a pestle are missing")],
 mabong:f=>[N("In the dead of night a “NEIGH!” comes from the field behind camp, then hooves galloping three times round the camp"),{n:"_f",t:"Whose horse is running around at two a.m.? Are there even horses in Chiang Mai?"},
   C("Phi ma bong… a true northern ghost. Whoever it possesses runs and neighs like a horse all night …who ran round the camp last night? Hands up"),N("Nobody raises a hand, but two morning-course students have legs as sore as if they ran a marathon")],
 phiphong:f=>[N("An orange light flickers by the ditch, and a fishy smell drifts over in waves"),{n:"_f",t:"Such a big firefly… why does it have a nose, and why is the light coming out of it"},
   C("Phi phong! The light comes out of its nostrils and it loves raw, fishy things. Lid on the pla ra in the kitchen!"),N("In the morning half the camp's small jar of pla ra is gone, greasy fingerprints on the lid")]};
const GH_GOPEN={krasue:[N("You dream you're standing in a ring in the middle of a rice field. A woman's head floats around it, its entrails glittering like fairy lights")],
 krahang:[N("In the dream the ring sits on the camp roof. A thin man spreads two rice-winnowing baskets and glides down into the blue corner")],
 mabong:[N("In the dream, hooves stamp the canvas — thud, thud. A black, red-eyed horse stands on two legs with its guard up")],
 phiphong:[N("In the dream every light in the arena goes out, except an orange glow from someone's nose in the blue corner")]};
const GH_MORN2={kati:{w:"Kati dreamt she punched {g} until it ran away! Cool-season ghosts aren't scary at all",l:"Achoo… Kati dreamt she lost to {g} and woke up with a fever. Not fair!"},
 mali:{w:"Mali beat {g} too! …but can Mali sleep in Kru Daeng's room one more night?",l:"Mali's not feeling well… dreamt about {g} all night"},
 rin:{w:"I dreamt I beat {g}. I noted its features in case there's research on this",l:"38.2 degrees. Definitely nothing to do with {g} …Manager, close the window please"},
 ploy:{w:"Last night Ploy beat {g}. No need to tell anyone",l:"Ploy's a little unwell …{g} was only a dream"},
 fah:{w:"Fah kicked {g} two rice fields away. Easy",l:"Achoo! Fah didn't lose to {g}. Fah was just sleepy"},
 prod_B:{w:"In the dream I chased off {g}. …I've memorised its moves.",l:"…Fever. I'd never met {g} before, so I couldn't block it in time."},
 _:{w:"Last night I dreamt I beat {g}",l:"I've got a fever. Last night I dreamt I lost to {g}"}};
function ghOtherDue(G,rng){const S=ghSt(G);if(!S.on||!ghIn(G,GH_SEASON()))return null;S.og=S.og||{};const yr=G.season||1;
  if(gameWeek(G)-(S.lastO??-99)<3)return null;S.ogSeen=S.ogSeen||{};const fresh=GH_OTHER.filter(k=>S.ogSeen[k]!==yr),left=fresh.length&&rng()<.5?fresh:GH_OTHER;
  const p=(S.merit<40?.6:S.merit<70?.45:.3)*(S.shrine?.6:1)*((S.th||0)>=3?.75:1);if(rng()>=p)return null;return left[Math.floor(rng()*left.length)];} /* v1.91.144 (Man): often, all Lent long, and never quite gone even at merit 100 */
function ghOther(kind,done){const S=ghSt(G),yr=G.season||1;S.lastO=gameWeek(G);S.og=S.og||{};S.ogSeen=S.ogSeen||{};const seen=S.ogSeen[kind]===yr;
  const R=roster(G).filter(f=>!f.injury);if(!R.length){done();return;}const named=R.filter(f=>GH_ENTER[f.id]),f=(named.length?named:R)[Math.floor(Math.random()*(named.length?named:R).length)];
  if(!seen){S.ogSeen[kind]=yr;save();const st=ghSight[kind](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s);
    ghPlay([N("— Something strange in the night —"),...st,...(S.shrine?[TN("Hmph… the Rains Retreat lot have arrived. I'll keep an eye out","angry_smile")]:[])],done,{bg:"camp_night",look:"casual"});return;}
  S.og[kind]=yr;save();const enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name),tani=S.shrine&&Math.random()<.45;
  const steps=[pk(GH_GOPEN[kind]),{n:"npc",who:GH_NAME[kind],t:GH_SOUND[kind]},
   ...(tani?[TN("Stand back, children. Tonight I'll handle this myself!","angry"),N("A green light shoots down into the ring. Nang Tani tucks up her sarong and raises a guard she's learned from watching the camp train every day")]
     :[N(enter),...(S.shrine?[TN("Stop right there! This camp already has a guardian… me!","angry"),TN("Boxer, hit it! I'll hold the ring for you — it'll weaken on its own","angry_smile")]:[])]),
   MY("(Can't move again… so, shouting only)"),
   {choice:[{t:tani?"Cheer Nang Tani with all your heart (dream fight)":`Cheer ${f.name} with all your heart (dream fight)`,fx:()=>{UI.ghGo={fid:f.id,live:1,tani};}},{t:"Rapid-chant Itipiso (skip the fight, let it resolve)",fx:()=>{UI.ghGo={fid:f.id,live:0,tani};},then:[N("You chant Itipiso twelve times. The sounds in the dream fade little by little…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done,kind,go.tani);},{bg:"dream_room",look:"casual"});}

/* ---------- the girls' ghost stories (one each, once Tani is awake) ---------- */
const ghGirl=(id,b=12)=>G=>{const S=ghSt(G);return S.on&&inCamp(G,id)&&(G.F[id].bond||0)>=b&&gameWeek(G)-(S.wakeAbs||0)>=3;};
const BOND=(id,v)=>({inject:G=>{add(G,id,"bond",v);return [];}});
EVENTS.push(
 {id:"gh_kati",look:"casual",bg:"camp_night",when:ghGirl("kati"),steps:[
  N("One a.m. You find Kati patrolling the camp with a coconut-rib broom as a weapon and a headlamp on"),
  GL("kati","happy","Manager! Kati will guard the camp. If a ghost comes, Kati will hit it with the broom like Crocodile Whips Its Tail!"),
  MY("Can you hit a ghost with a broom?"),GL("kati","flustered","Dunno. But grandma said ghosts are scared of brooms… or was it witches… which one?"),
  N("The leaves behind camp sway though there's no wind. Kati whirls round, broom up in guard"),TN("…Whack who with a broom?","angry_smile"),
  GL("kati","surprised","…M-m-manager, RUN!!"),N("Kati runs three steps, then turns back and drags you along by the arm. The broom lies in the middle of the yard"),
  N("The next morning the broom is propped neatly against Kati's door, a green ribbon tied round the handle"),GL("kati","flustered","…She even gave it back. So kind. Kati's sorry she was going to whack you!"),BOND("kati",2)]},
 {id:"gh_mali",look:"casual",bg:"camp_night",when:ghGirl("mali"),steps:[
  N("Mali knocks on your door at eleven, hugging a bolster pillow"),GL("mali","sad","Manager… Mali can't sleep. Someone's giggling in the banana grove"),
  MY("Maybe you heard wrong. Could be a cat"),GL("mali","sad","Can cats laugh “hee hee hee”…?"),
  N("Mali asks to sit and read comics with you until midnight, then dozes off in the chair, still mouthing the Itipiso chant"),
  TN("…This child is that scared of me?","neutral"),N("A thin blanket floats over and settles on Mali's shoulders by itself. You look, but see no one"),
  GL("mali","happy","(Next morning) Did the manager put a blanket on Mali? Thank you!"),MY("…Mm, yeah, yeah"),BOND("mali",2)]},
 {id:"gh_rin",look:"casual",bg:"camp_night",when:ghGirl("rin"),steps:[
  GL("rin","happy","I set up three infrared cameras around the banana grove. If there's a ghost, we'll have proof. If not, everyone can stop being scared"),
  N("The next morning Rin calls everyone to watch the clip"),GL("rin","surprised","…There's only one thing in the footage all night"),
  N("On screen: Kru Daeng in elephant-print pyjamas, walking seven times around the banana grove with incense, mumbling chants, at 2:15 a.m."),C("…Kru was making merit. You can make merit at two a.m."),
  GL("rin","flustered","But camera three… someone covered the lens with a banana leaf from three a.m. till morning. There are green fingerprints"),N("The room goes silent. Rin deletes the file in front of everyone"),
  GL("rin","sad","No evidence, no ghost. The end …Manager, would you walk me to my room tonight?"),BOND("rin",2)]},
 {id:"gh_ploy",look:"casual",bg:"camp_night",when:ghGirl("ploy"),steps:[
  N("Ploy's room has a dim light on all night. You only notice walking past"),GL("ploy","angry","A dim light helps you sleep. Nothing to do with ghosts"),
  N("Suddenly a horse's “NEIGH!!” rings out from the rice field. Ploy grabs your arm so hard her nails dig in"),MY("…Ploy. My arm"),
  GL("ploy","flustered","Ploy was just… checking the manager's pulse, to see if you were scared …your pulse is racing, manager"),
  N("The sound turns out to be Uncle Khiao's horse from next door, loose from its pen — not a horse ghost"),GL("ploy","pout","Don't tell anyone. If you do, Ploy will say the manager screamed"),BOND("ploy",2)]},
 {id:"gh_fah",look:"casual",bg:"camp_night",when:ghGirl("fah"),steps:[
  GL("fah","happy","Fah will sleep under the banana grove for one night. If there's no ghost, everyone buys Fah a milk tea"),N("One a.m. Fah lies on a mat under the banana trees playing on her phone. You watch from the window"),
  TN("…What are you playing, shining light in my face?","angry"),GL("fah","surprised","…Whoa, a real ghost. Nice dress. Can we take a selfie?"),TN("If you take it, will I show up on your camera…","neutral"),
  N("The two of them talk until three. Fah teaches Nang Tani a match-three game; Nang Tani teaches Fah how to pick lottery numbers"),
  GL("fah","happy","(Morning) Fah lost the bet — the ghost is real …but Fah made a new friend. She's better at the game than Fah. Annoying"),BOND("fah",2)]},
 {id:"gh_baiyok",look:"casual",bg:"camp_night",when:G=>ghGirl("prod_B",10)(G)&&ghSt(G).shrine,steps:[
  {n:"npc",who:"Baiyok",t:"I've watched Nang Tani's shrine three nights. It's colder round there than anywhere else. …Even Grandma can't explain it."},
  TN("This robot girl has been staring at me for three nights…","angry_smile"),{n:"npc",who:"Baiyok",t:"…Someone's talking. There's no one there."},
  N("Baiyok's ponytail slowly braids itself into two plaits before your eyes. Baiyok stands perfectly still"),{n:"npc",who:"Baiyok",t:"……Error. Error. …I'm not joking this time. I'm actually scared."},
  TN("Hee hee, cute. Such long pretty hair, I just helped braid it","smile"),
  {n:"npc",who:"Baiyok",t:"(Morning comes and Baiyok's hair is still braided.) …I'm not undoing it. …It looks good."}]});

/* ---------- odd happenings (light, every so often; more of them when merit is low) ---------- */
const GH_ODD=[
 f=>[N("Two a.m. A light blinking three colours hangs still over the rice field behind camp for almost an hour"),{n:"_f",t:"UFO! Manager, a UFO!"},C("That's a drone filming Uncle Khiao's ordination party… probably. Kru's not sure. Do they ordain at night?")],
 f=>[N("The whole camp hears a ranat playing the Sarama faintly at midnight, though there's no temple fair nearby"),C("…That's my phone. I set an alarm and forgot to turn it off. Sorry")],
 f=>[N("This morning there are tiny footprints on the kitchen ceiling, walking from the corner to the rice pot"),{n:"_f",t:"Must be a ghost child!"},N("A gecko as big as an arm pokes its head from behind the cupboard, looks at everyone, and calls “To-kay!” once")],
 f=>[N("Kru Daeng has chanted before bed every night for three weeks. Tonight he's extra loud"),C("Itipiso bhagava… who turned on Kru's fan! Kru didn't turn it on! Araham!"),N("That fan has been broken for two months")],
 f=>[N("Auntie Taew's rooster crows three times at midnight. The dog next door howls back twice. The cat says nothing"),C("They say a rooster crowing at midnight is a bad omen… or the rooster set its clock wrong")],
 f=>[N("Someone has written three digits on a banana leaf at the camp gate in white powder"),C("What number is that… Kru's just writing it down. Not buying. Just writing"),N("The whole camp copies it down. Auntie Taew does too. Uncle Khiao posts a photo in the village group")],
 f=>[N("A black cat climbs into the middle of the camp ring and sits there all afternoon. Nobody can shoo it away"),{n:"_f",t:"Is it here to sign up as a boxer?"},C("If it can box, I'll sign it. One mackerel a day")],
 f=>[N("The community radio in the kitchen turns itself on at four a.m. and plays the same country song on repeat until morning"),{n:"_f",t:"This song… is it “Butterfly Tears”?"},C("Ghosts like sad songs. Let's put on something upbeat instead")],
 f=>[N("The evening course kids say they saw a monk walk past the camp at nine, while Luang Pho is staying inside his temple for the Rains Retreat"),C("…A monk from another temple, maybe, out on alms at the wrong hour. Don't overthink it. And… let's all sleep in one room tonight")]];
function ghOdd(G,rng){const S=ghSt(G);if(!S.on||gameWeek(G)-(S.lastOdd??-99)<3)return false;if(rng()>=(S.merit<30?.16:S.merit<60?.09:.05))return false;return true;}
function ghOddPlay(done){const S=ghSt(G);S.lastOdd=gameWeek(G);S.oddI=((S.oddI??-1)+1)%GH_ODD.length;save();const R=roster(G).filter(f=>GH_ENTER[f.id]),f=R[Math.floor(Math.random()*R.length)];
  const st=GH_ODD[S.oddI](f?f.name:"").map(s=>s.n==="_f"?(f?GL(f.id,"surprised",s.t):{n:"nar",t:"A course kid: "+s.t}):s);ghPlay([N("— Strange things in camp —"),...st],done,{bg:"camp_night",look:"casual"});}


/* ================= Phase 3: sitting with Nang Tani at her shrine (friendship, not romance) ================= */
/* once a week, in place of spending time with a fighter; topics never repeat until all are heard; heart scenes at 20/40/70 */
const TT=[
 {k:"green",o:[TN("Why are you staring at my dress… I've worn green since I was born. I was born from a banana tree — should I wear red?","angry_smile")],
  c:[["Green suits you",3,"…Sweet talker. I won't fall for it, but thank you","shy"],["Ever tried another colour?",0,"If I wore yellow, people would think I'm a banana-flower ghost. Never","angry"],["How do you wash hair that long?",2,"Morning dew. Free. No shampoo. Humans are so pitiful","smile"]]},
 {k:"lotto",o:[TN("I've wondered for ages… why do people scratch my tree looking for lottery numbers? It hurts, you know","angry")],
  c:[["I'm sorry on everyone's behalf",3,"Hmph… you're the first to apologise on everyone else's behalf. Strange","shy"],["So what's next draw's number?",-1,"See! Only ever asking for numbers! …The last two digits have a seven. Off you go","angry_smile"],["I'll put up a ‘no scratching’ sign",2,"Make it big, and write ‘Owner of this tree is fierce’","smile"]]},
 {k:"daeng",o:[TN("Your kru… chants every night, but half the chants are wrong. Last night he did the merit-sharing water chant before bed","neutral")],
  c:[["The kru's just scared",2,"I know. That's why I turned his fan on as a joke, hee hee… oh, should I not have said that?","angry_smile"],["Teach the kru the right chant, please",3,"I'm a ghost, not a monk! …but I'll go whisper in his ear tonight","smile"],["No pranking the kru",1,"Fine, no tricks… I'll just turn the fan on to keep him cool","neutral"]]},
 {k:"snack",o:[TN("The khanom tom offered yesterday… who made it? The coconut was a bit too sweet, but I ate it all","smile")],
  c:[["What sweets do you like best?",2,"Khanom tom, khao tom mat, bananas in coconut milk… wait, no bananas in coconut milk. That's like eating a relative","angry"],["Next time I'll bring fried bananas",-2,"……How about I deep-fry your bones","scary"],["And red soda?",2,"Red soda must be cold, lots of ice. Ghosts get hot too","smile"]]},
 {k:"radio",o:[TN("Last night I listened to the community radio in the kitchen. A game show — someone got question two wrong and still went home with balm. I laughed till my tree shook","smile")],
  c:[["I've been on that show",3,"Really!? Did the seventh mortar really pound by itself? …Don't tell me. I don't want to know. I want to believe","shy"],["Ghosts can listen to the radio?",1,"I can, but I can't change the station, so it's country music all night","neutral"],["Next time I'll call you as my lifeline",2,"Call, then… I don't have a phone, but I'll whisper in your ear","angry_smile"]]},
 {k:"girls",o:[TN("The girls in your camp… I've been watching a long time. Some sneak looks at you during training. I see everything","angry_smile")],
  c:[["Who?",1,"I won't tell. I'm a ghost, not a matchmaker …but the one with the red-and-white cord looks most often","smile"],["Don't tease them",2,"I don't tease them. I just tuck them in while they sleep… sometimes I braid their hair","shy"],["Are you lonely?",3,"……You ask far too directly","shy"]]},
 {k:"fear",o:[TN("Do you know what I'm most afraid of?","neutral")],
  c:[["Chanting?",0,"Not at all, I like listening — even if your kru chants off-key","smile"],["Termites?",2,"…Yes! They eat my trees! No ghost is as scary as a big swarm of termites","scary"],["A chainsaw",3,"Don't say that word… I get goosebumps, and I'm a real ghost","angry"]]},
 {k:"moon",o:[TN("On full-moon nights I'm strongest. If any ghost wanders around that night, I'll kick it into the rice paddy","smile")],
  c:[["You can kick?",2,"Boxers have kicked me for a hundred years — I know every move! Crocodile Whips Its Tail… whoosh!","angry_smile"],["Come and teach the kids sometime",3,"I could teach. But the kids wouldn't sleep for three nights","smile"],["Don't kick too hard",1,"Not hard. Just enough to remember it in their next life","neutral"]]},
 {k:"slang",o:[TN("I heard the course kids say “lit” and “queen” …what do they mean? I want to use them","neutral")],
  c:[["“Queen” means the best at something",3,"Then I'm the queen of banana-tree ghosts in Chiang Mai! …Did I say it right? Is it lit?","smile"],["Don't. It doesn't suit a ghost",0,"Hmph. People turn ghosts into memes these days — I have to keep up","angry"],["“Lit” means really good",2,"My shrine… is lit! Hee hee","shy"]]},
 {k:"kicks",o:[TN("The kids kicked the back tree today… but they came and bowed at the shrine first, so I let it go","smile")],
  c:[["I told everyone to ask permission before kicking",3,"…Thank you. Just ask first, and I'd give you the whole grove","shy"],["Can they kick the other trees instead?",1,"You may. But not the one that's flowering — the little one will get scared","neutral"],["Better buy more heavy bags",2,"Good! Spend the money on bags. My banana trees can live in peace","smile"]]}];
const TH=[
 {at:20,steps:()=>[N("Tonight you sit at the shrine longer than usual. Nang Tani sits on its roof, swinging her feet"),
  TN("Do you know… who planted this banana grove?","neutral"),MY("No idea"),
  TN("Your own grandfather. When he was young — no camp, no heavy bags, just banana trees and a dream","smile"),
  TN("Every morning before kicking, he'd raise his hands in a wai and say, ‘May I borrow your tree, lady? Three hundred kicks today’ — and in the evening he'd water it","shy"),
  TN("After he died… nobody asked me again. They just kicked, and then floated me down the river","neutral"),
  MY("So when you were haunting everyone…"),TN("I just wanted someone to remember that somebody lives here… even a ghost gets lonely","shy"),
  N("The wind stirs the banana leaves gently, as if someone is nodding"),N("💚 Your bond with Nang Tani grows")]},
 {at:40,steps:()=>{const f=roster(G).find(x=>x.injury>0)||roster(G)[0];const nm=f?f.name:"one of the kids";return [
  N(`That night ${nm} was down with a fever. You went to check on her late at night`),N("Beside the mattress, Nang Tani kneels, slowly fanning with a banana leaf"),
  TN("Shh… keep it down. She just fell asleep","neutral"),MY("You were the one giving everyone fevers at first, you know"),
  TN("I know… back then I was angry. Now I sit with them to pay it back","shy"),TN("The fever's down. She can eat rice porridge this morning. Don't make her train hard, or I'll haunt you instead","angry_smile"),
  N(`The next morning, ${nm} woke up refreshed, saying she dreamt a woman in green sang lullabies all night — slightly off-key`),N("💚 Your bond with Nang Tani grows")];}},
 {at:70,steps:()=>[N("Loy Krathong night. The whole camp went to the river; you come back to the shrine holding one bread krathong"),
  TN("…A bread krathong. Not banana trunk","shy"),MY("This year I made everyone use bread. The fish can eat them too"),
  TN("Hee hee hee… you really are crazy","smile"),N("Nang Tani floats down and sits beside you — the closest she has ever sat. She's cool as morning dew"),
  TN("I'm a ghost, you're a person. I'll be here another hundred years; you've got a few decades","neutral"),
  TN("But I think… we can be friends. Friends who watch over this camp together, until you're too old to kick a banana tree","smile"),
  MY("Friends it is"),TN("Good! Then a friend brings red soda every Buddhist holy day. Don't forget!","angry_smile"),
  N("Far away, fireworks burst over the river. A faint green light rises from the banana grove and mixes with the sparks"),N("💚 Nang Tani is your close friend now — she'll guard the camp even harder")]}];
/* v1.91.331 (Man): Tani's own route past "best friend" — never the harem, the girls never learn of it, no clash with anyone.
   Two more heart scenes (85, 100) end in a status of its own: คู่บุญ (souls bound by merit made together). */
const TH_KB=[
 {at:85,steps:()=>[N("It's late. The whole camp is asleep, only crickets left. Out of habit, you go sit on the shrine's step."),
  TN("Give me your hand. Left wrist.","neutral"),MY("What are you doing?"),
  N("Nang Tani draws a white thread from the edge of her sash, yellowed with age."),
  TN("The last sacred thread your grandfather tied to my tree. I've kept it fifty years.","shy"),
  TN("With this, other spirits will know this one… has a guardian. Hands off.","angry_smile"),
  N("Her hands are cool as dew, but she ties the knot very slowly, as if she doesn't want to finish."),
  MY("And if the kids ask?"),TN("Say you went to the temple! What happens at this shrine is between us two. The living don't need to know everything.","shy"),
  TN("…You sit here every night like this, and I've got used to it. If you ever don't come, I'll sit counting banana leaves until you do.","neutral"),
  N("The thread on your wrist glows faint green for a moment, then it's just thread again."),N("💚 Nang Tani tied a sacred thread on your wrist.")]},
 {at:100,steps:()=>[N("A holy night under a full moon. You bring a bowl of water and a lotus to the shrine. This morning you made merit at the temple."),
  TN("A bowl of water… you're dedicating merit to me?","neutral"),
  MY("All the merit from this year, the camp's and mine. May it reach you."),
  TN("You fool… don't you know a ghost given enough merit can be reborn?","shy"),
  N("The water trickles from the bowl onto the roots. The green light around Nang Tani grows brighter until the whole grove glows."),
  MY("……Are you leaving?"),
  TN("I get to choose. And I've chosen.","neutral"),
  TN("I'm staying. I'll keep the merit you gave me, and we'll make merit together like this every year, until you're old.","smile"),
  TN("The old folks call it being merit-bound. Make merit together, and you meet again in every life.","shy"),
  TN("Wherever you're born next, I'll be the banana tree in front of your house. No kicking! …You can kick, but ask first.","angry_smile"),
  MY("Deal. Merit-bound."),
  N("In the camp everyone sleeps soundly. No one knows the banana grove behind the camp glowed all night."),
  N("🪷 You and Nang Tani are now merit-bound."),{inject:G=>{ghSt(G).kb=1;return [];}}]}];
/* after คู่บุญ, a talk at the shrine can be one of these */
const TT_KB=[
 {k:"kb_thread",o:[TN("Do you still have the sacred thread? Let me see.","neutral")],
  c:[["Still here. I never take it off.",3,"…Good. Don't take it off. Five knots, you couldn't if you tried. Hehe.","shy"],["It slipped off in the shower.",1,"What?! …Come here. I'll tie a new one. Seven knots this time.","angry"],["The kids asked who tied it.",2,"And what did you say? …The temple? That's half true.","smile"]]},
 {k:"kb_next",o:[TN("What do you want to be born as in your next life?","neutral")],
  c:[["A world champion fighter.",2,"Fine, I'll be your heavy bag… no, that hurts. I'll stay a banana tree.","smile"],["The same person I am now.",3,"…That answer was too good. I don't know what to say.","shy"],["A banana tree next to yours.",3,"No copying! …but if you grew close by, I wouldn't mind.","shy"]]},
 {k:"kb_merit",o:[TN("Tomorrow is a holy day. Are you going to the temple?","neutral")],
  c:[["I'll go, and pour the merit water for you.",3,"I'll be waiting at the foot of my tree. I like the water cool.","smile"],["Can Coach Daeng go instead?",1,"Your coach spills the merit water on his own feet every time. No. You go yourself.","angry_smile"],["Want to come with me?",2,"Ghosts can only go as far as the temple gate… but I can wait for you at the gate.","shy"]]}];
function ghTalk(back){const S=ghSt(G);if(!S.shrine||S.mindW===gameWeek(G))return;S.mindW=gameWeek(G);const end=()=>back?back():render();/* v1.91.578 (Man): a mind link, once a week, no longer in place of time with a fighter */S.tb=S.tb||0;S.th=S.th||0;S.tt=S.tt||[];
  const heart=TH.find((h,i)=>i>=S.th&&S.tb>=h.at);
  /* คู่บุญ route: its own counter (S.kh), opens once she is a best friend (3 hearts, the last on Loy Krathong night) */
  if(!heart&&S.th>=3){const kh=TH_KB.find((h,i)=>i>=(S.kh||0)&&S.tb>=h.at);if(kh){S.kh=TH_KB.indexOf(kh)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("You walk to Nang Tani's shrine"),...kh.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}}
  if(heart){S.th=TH.indexOf(heart)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("You walk to Nang Tani's shrine"),...heart.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}
  const TTx=S.kb?[...TT,...TT_KB]:TT;let pool=TTx.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TTx;}const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([N("You walk to Nang Tani's shrine and light one incense stick. A soft green glow drifts down to sit on the shrine's ledge"),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},
   {inject:()=>[N(`💚 Closeness with Nang Tani ${S.tb}`)]}],end,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{ghtalk:()=>{UI.modal=null;ghTalk();}});
/* she sits at the end of the people list once the shrine stands */
{const _p=peopleHTML;peopleHTML=function(){const h=_p();const S=G&&G.gh;if(!S||!S.shrine)return h;const tb=S.tb||0;
  return h+`<div class="pcard ghcard"><img class="face" src="${taniFace()}" alt=""><div><b>Nang Tani</b><small>The camp's guardian spirit · closeness ${tb}/100${S.kb?" · 🪷 Merit-bound":S.th>=3?" · best friends":""}</small></div>
   <button class="btn sm primary" data-act="ghtalk" ${S.mindW===gameWeek(G)?"disabled":""}>Sit at the shrine</button></div>`;};}


/* ================= Phase 4 (v1.91.144, Man): a three-year Tani arc, then a merit-keeping loop =================
   Year 1 after she wakes — chaos: Tani and the Lent ghosts haunt; no shrine yet; ends with the dark-moon brawl where Tani "doesn't help".
   Year 2 — merit: Luang Pho's advice, finding the spot, the teak, Tani's test, then the shrine (฿60,000).
   Year 3 — closeness: deeper talks, her blossom day, Loy Krathong together, the Lent truce with the four ghosts.
   After that — a loop: keep merit up or her shrine gathers dust and she sulks (and haunts) until you make it up to her. */
const ghYear=G=>{const S=ghSt(G);if(S.ys==null)S.ys=S.shrine?Math.max(1,(G.season||1)-1):S.wakeAbs?Math.floor((S.wakeAbs-1)/52)+1:(G.season||1);return Math.max(1,(G.season||1)-S.ys+1);};
const pk=x=>Array.isArray(x)?x[Math.floor(Math.random()*x.length)]:x;
const LPS=t=>({n:"npc",who:LP,img:"luangpho",t});

/* --- more variety for every repeating beat --- */
GH_OPEN.push(
 [N("Three a.m. exactly. The kitchen clock ticks backward twice, then stops."),N("Your blanket is being pulled down, little by little, as if someone wants you awake.")],
 [N("A light rain falls all night, but the drops on the window run upward."),N("The shadow of a banana leaf on the wall stretches and stretches until it becomes a woman's hand.")],
 [N("You dream you're eating sticky rice with Kru Daeng. He turns and smiles, and his face slowly goes green."),N("\"Hee hee, just kidding, it's me,\" says a woman's voice from Kru Daeng's mouth.")],
 [N("A cold breath brushes your neck though the window is shut. The ceiling fan turns slowly though it isn't plugged in."),N("At the foot of the bed lie three banana sheaths in a row, chalked: 3… 2… 1…")]);
GH_TANI_LINE[0].push("I saw you in the daytime… walking past my grove in flip-flops without so much as a wai.","The moon's not full tonight, but my temper is.");
GH_TANI_LINE[1].push("Your fighters kicked my tree three hundred times. Tonight I pay back three hundred and one.","Your Kru chants every night… says 'Bhagava' as 'Bhagavow'. I laughed so hard I nearly fell out of my tree.");
GH_TANI_LINE[2].push("You're making more merit, I know… but I still have to come. Ghosts have jobs too.","I came tonight… in case you were lonely. Not because I am.");
const GH_SULK=["Three inches of dust on my shrine! The last khanom tom has gone hard as a rock. I'm sulking!","Your camp's merit dropped so low I'm hungry. Hungry ghosts get mean.","I'm not haunting you because I'm angry… I'm here because I miss the khanom tom."];
const MORE_W={kati:["Kati dreamt again! This time the lady in green wanted to swap kicks. Kati taught her the crocodile tail-whip…","How many ghosts has Kati beaten now? Lost count. Manager, write it down for me!"],
 mali:["Mali won! And the ghost patted Mali's head before it left… should Mali be happy or scared?","Mali dreamt she beat a ghost and then treated it to milk tea. It said too sweet."],
 rin:["I won again. My record against ghosts is now winning. Publishable… kidding, no journal would take it.","In the dream I kept my range. The ghost couldn't adjust. Great data, all noted."],
 ploy:["Ploy won. The ghost even bowed… Ploy bowed back. Manners.","Again? …A win's a win. Ploy wants one more hour of sleep."],
 fah:["Fah beat a ghost again. Boring. Aren't there any tougher ghosts in Chiang Mai?","Fah took a selfie with the ghost in the dream, but woke up with a dead battery. Ugh."],
 prod_B:["Won again… I'm starting to enjoy it. Ghosts shouldn't be this fun.","New algorithm applied. Ghost defeated in one round. Efficiency up 34 percent. …I counted the punches myself, okay. No processing."],
 _:["I beat a ghost again. Not scared anymore, just sleepy."]};
const MORE_L={kati:"Achoo… Kati lost because the ghost tickled! Cheater!",mali:"Mali's sick… dreamt a ghost braided Mali's hair all night. It's all tangled.",rin:"I've got a fever… in the dream the ghost read my game. I need to rewatch my tapes.",
 ploy:"Ploy is unwell. Don't ask why.",fah:"Achoo… don't feel sorry for Fah. Fah just slipped up in a dream.",prod_B:"…System entering maintenance mode. …No, I really have a fever. A week off.",_:"I've got a fever… dreamt a ghost kicked soft but accurate."};
const MORE2={kati:["Last night Kati punched {g} till it begged for its life! …Do ghosts have lives?","{g} cheats! It kept floating away, Kati couldn't catch it. Achoo."],mali:["Mali beat {g}! But I punched with my eyes shut the whole time, no idea what I hit.","Mali's got a fever… {g} was scarier than I thought."],
 rin:["{g} drops its left guard. I've noted it.","I misread {g}… and caught a fever. Double loss."],ploy:["{g} is no match for Ploy.","…{g} got lucky. Ploy hadn't had dinner yet."],
 fah:["{g}? Fah can't even remember its name. Too easy.","Fah didn't lose to {g}. Fah just wanted a rest."],prod_B:["{g} eliminated. Added to the database. …The database is my sketchbook.","Error… {g} out of range. …Its moves really are hard to memorise."],
 _:["I beat {g}. I never want to meet it again.","I lost to {g}. I'm burning up."]};
for(const k of Object.keys(GH_MORN)){const M=GH_MORN[k];M.w=[M.w,...(MORE_W[k]||[])];M.l=[M.l,MORE_L[k]].filter(Boolean);}
for(const k of Object.keys(GH_MORN2)){const M=GH_MORN2[k],X=MORE2[k];if(X){M.w=[M.w,X[0]];M.l=[M.l,X[1]];}}
GH_GOPEN.krasue.push(N("In the dream the ring floats in mid-air. A sweetly smiling woman's head drifts over to the blue corner post, her innards twinkling like temple-fair lights."),N("In the dream a floating head giggles three laps round your head before drifting down… to hover in the blue corner."));
GH_GOPEN.krahang.push(N("In the dream two winnowing baskets glide down onto the ring, and a rice pestle stands planted in the centre like a flag."),N("In the dream a skinny man flaps his winnowing baskets till the ring dust swirls — \"flap! flap!\" — his warm-up."));
GH_GOPEN.mabong.push(N("In the dream a black horse gallops three laps round the ring, then leaps the ropes and puts up its guard."),N("In the dream a 'NEIGH!' shakes the ropes. The Ma Bong raises its front legs in a wai khru."));
GH_GOPEN.phiphong.push(N("In the dream the smell of pla ra arrives before he does; orange light beams out of his nostrils onto the ring like a torch."),N("In the dream the blue corner is pitch black, just two orange dots blinking… no, those are nostrils."));
const ghSight2={
 krasue:[f=>[N("Tonight a purple light drifts over to the clothesline behind camp and studies Kru Daeng's pha khao ma with great interest."),{n:"_f",t:"Manager… is the krasue picking out clothes?"},C("Don't you take my pha khao ma! I've used that one for ten years!"),N("In the morning Kru Daeng's pha khao ma is gone, leaving a heart-shaped scorch mark on the line.")],
  f=>[N("The purple light circles the banana grove three times, then hangs still as if waiting to be invited."),{n:"_f",t:"I heard two women arguing about the clothesline… are two ghosts fighting?"},C("Better this year. At least they're arguing with each other instead of haunting us.")]],
 krahang:[f=>[N("In the middle of the night a winnowing basket glides down into the camp yard. Written on it: 'Thanks for the loan.'"),{n:"_f",t:"He returned it… better manners than some people."},C("Pa Taew got her winnowing basket back, but not the pestle!")],
  f=>[N("Tonight the flapping on the roof keeps time with the Sarama tune."),{n:"_f",t:"Is the Krahang practising flying to the pi-klong beat… or does he want to learn Muay Thai?"},C("If he wants to learn, he pays the course fee. Fifteen hundred a course.")]],
 mabong:[f=>[N("Tonight the hoofbeats circle the camp only twice, then stop at the training yard."),{n:"_f",t:"Is it coming to watch us run? This morning it felt like someone was running behind us the whole way."},C("The Ma Bong is fast. If it weren't a ghost, I'd sign it up as a running partner.")],
  f=>[N("Hoofprints all over the training yard this morning, spelling out 'race me?'"),{n:"_f",t:"A ghost challenging us to a race… who'd accept?"},C("Nobody's going! …Let me think. What's the prize?")]],
 phiphong:[f=>[N("The pla ra jar was hidden on top of the kitchen cupboard, but by morning half of it was still gone."),{n:"_f",t:"The Phi Phong can climb cupboards too…"},C("Next year I'll ferment two jars. One for the ghost, one for the people.")],
  f=>[N("A little orange light stops in front of the kitchen and leaves a tiny jar of pla ra at the door."),{n:"_f",t:"He brought the pla ra back… or brought us some. It smells better than ours."},C("The Phi Phong ferments pla ra better than I do… I won't stand for it. Next year, a contest.")]]};
GH_ODD.push(
 f=>[N("Pa Taew says she saw a shadow kicking the banana tree at 3 a.m. When she shone a torch, the tree was kicking the shadow back."),C("…How many glasses of rice whisky did Pa Taew have?")],
 f=>[N("This morning every pair of fighters' shoes in camp has been lined up pointing out the door."),{n:"_f",t:"Who did this? So neat."},C("They say shoes pointing out means 'guests, go home'… or maybe someone's just tidy.")],
 f=>[N("The middle heavy bag swings gently all night, as if someone were punching it in rhythm."),C("If ghosts train here too, I'm charging equipment rental.")],
 f=>[N("This morning three jasmine petals are floating in the tin of boxing liniment."),{n:"_f",t:"Smells lovely. Who put it there?"},C("Nobody… just use it. Smells nice.")],
 f=>[N("The TV in the dorm turns itself on at 1 a.m., replaying old fights on the boxing channel."),C("That's my fight! Who wants to see your Kru when he was young? Hands up.")],
 f=>[N("The dog next to camp sits facing the banana grove, wagging its tail all night."),{n:"_f",t:"Is it seeing someone?"},C("Dogs know. Whoever's kind, they wag for.")],
 f=>[N("The bathroom light flickers in a rhythm: short-long-short."),{n:"_f",t:"Morse code?"},C("I can't read it, but it probably means 'change the bulb already'.")],
 f=>[N("This morning every banana-leaf packet of sticky rice has been folded into a bird."),C("…Whoever did it, thanks. Very pretty. But one packet of sticky rice is missing.")],
 f=>[N("The morning-course kids say a lady in green held pads for them. They kicked and her hands didn't even budge."),C("We don't have a female trainer in green… never mind. Thank her for me.")],
 f=>[N("A bicycle bell rings outside camp at midnight. There isn't a single bicycle."),{n:"_f",t:"Late delivery tonight."},C("The post doesn't come at midnight… go to bed.")],
 f=>[N("The changing-room mirror has green lipstick on it: 'Wear sunscreen.'"),{n:"_f",t:"The ghost worries about our skin too?"},C("Our house ghost is kind. Just a bit blunt.")]);

/* --- Luang Pho's Lent visits change with the years --- */
{const go=EVENTS.find(e=>e.id==="gh_lp_go"),bk=EVENTS.find(e=>e.id==="gh_lp_back");const g1=go.steps,b1=bk.steps;
 go.steps=[{inject:G=>{const y=ghYear(G);return y<=1?g1:y===2?[N("Another Lent. Luang Pho smiles at you from far off."),LPS("You've made more merit this year, I can see… but the bad things still come. They remember the way from last year."),C("I bought a new chanting book, Luang Pho. Big print."),LPS("Good. Then you won't chant the victory blessing at bedtime again."),N("🌙 Buddhist Lent: Luang Pho stays in the temple; the other ghosts will come often")]
   :y===3?[N("This Lent, Luang Pho lingers in front of Nang Tani's shrine longer than ever."),LPS("This Lent I'm not worried. This camp has a good guardian."),C("Luang Pho knows her better than I do."),LPS("I've watched her since your grandfather was a young man… back then she smiled a lot."),N("🌙 Buddhist Lent: the other ghosts will come often")]
   :[N("Another Lent. The whole camp parades the Lent candle to the temple like every year."),LPS(pk(["Merit is like boxing liniment, my child. Rub it in every day and it stays warm; stop and it goes cold.","I keep the Rains Retreat for three months, so you keep the camp's merit up for three months. The bad things know monks don't leave the temple now.","And this year please remind Kru Daeng: chanting is fine, but not loudly past midnight. The neighbours have complained."])),N("🌙 Buddhist Lent: the other ghosts will come often")];}}];
 bk.steps=[{inject:G=>{const y=ghYear(G),S=ghSt(G);return y<=1?b1:[N("The end of Lent. Tak Bat Thewo alms at dawn."),LPS(S.shrine?pk(["Your shrine by the grove was lively this Lent. I heard laughing every night.","I hear your guardian chased the Phi Phong into the ditch twice… good. Your pla ra will stop disappearing."]):(S.merit>=50?"Lent is over and I can leave the temple… I'll drop by the camp in a few days. We need to talk about the banana grove.":"Lent is over, my child. I'd like to help with the banana grove, but your camp's merit is still low. Bring it to fifty, then I'll come.")),C("Yes, Luang Pho.")];}}];}

/* --- weekly arc state --- */
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),was=S.shrineOK;_w(G);if(!S.on)return;const y=ghYear(G);
  if(S.sq==null)S.sq=S.shrine?5:S.shrineOK>=2?1:0; /* saves from before the quest */
  const lpOK=S.merit>=50&&(y>=3||(y===2&&G.week>GH_LENT()[1])); /* v1.91.144: Luang Pho comes once the year-2 Lent is over */
  if(!was&&S.shrineOK&&!lpOK)S.shrineOK=0;
  if(!S.shrineOK&&lpOK)S.shrineOK=1;
  if(S.stage<1&&(S.wins>=2||S.haunts>=3))S.stage=1;if(S.stage<2&&S.wins>=4&&S.haunts>=5)S.stage=2;
  if(S.shrine){S.lowW=S.merit<25?(S.lowW||0)+1:0;if(!S.sulk&&S.lowW>=3)S.sulk=1;if(S.sulk===1&&S.merit>=45)S.sulk=2;}};}
{const _d=ghHauntDue;ghHauntDue=function(G,rng){const S=ghSt(G);if(S.on&&S.shrine&&S.sulk===1){if(gameWeek(G)-S.last<GH_CD)return false;return rng()<.45;}return _d(G,rng);};}
/* the shrine needs the year-2 quest; the teak is a camp action */
GH_ACT.wood={name:"Order shrine teak from a Phrae carpenter",desc:"Step 2 of Nang Tani's shrine quest",cost:15000,merit:3};
CAMP_ACTIONS.gh_wood={name:GH_ACT.wood.name,desc:GH_ACT.wood.desc,cost:15000,get hidden(){return typeof G==="undefined"||!G||!ghSt(G).on||ghSt(G).sq!==2;}};
{const A=CAMP_ACTIONS.gh_shrine;Object.defineProperty(A,"hidden",{get(){if(typeof G==="undefined"||!G)return true;const S=ghSt(G);return !S.on||S.shrine||(S.sq||0)<4;}});}
{const _d=doCampAction;doCampAction=function(G,k){const n=_d(G,k);if(n!=null&&k==="gh_wood"){const S=ghSt(G);S.sq=3;S.sqAbs=gameWeek(G);save();return "The Phrae carpenter sends a whole truckload of teak; Kru Daeng haggles until the man nearly cries · Next: Nang Tani will test your heart in a dream";}return n;};}

/* --- a generic dream duel for the big nights --- */
function ghDuel(o,cb){const f=G.F[o.fid];const S=ghSt(G),save0=S.merit;if(o.adj)S.merit=clamp(S.merit-(o.adj*20),0,GH_MAX);const qid=ghFoe(G,o.kind,f);S.merit=save0;
  const a=o.tani?ghAlly(G,f):f.id,clean=()=>{delete G.F[qid];if(o.tani)delete G.F[a];};
  if(!o.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x5ee)+gameWeek(G)*17+o.kind.length,o.rounds||GH_ROUNDS);clean();cb(dmWinFrom(F)==="A");return;}
  const bk={id:"bduel"+gameWeek(G)+o.kind,a,b:qid,week:G.week,tier:"gnight",rounds:o.rounds||GH_ROUNDS,ev:1,dream:1,ctrl:o.tani?true:ghCtrl(G,0),waiDone:true,bg:o.bg||"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;clean();cb(!!(F&&F.result&&F.result.win==="A"));});}
const CHOOSE=(t1,t2)=>({choice:[{t:t1,fx:()=>{UI.ghLive=1;}},{t:t2,fx:()=>{UI.ghLive=0;}}]});
const MORNING=()=>({n:"nar",t:"— The next morning —",bg:"camp",show:[]});

/* --- story beats across the three years (weekly extras) --- */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;const y=ghYear(G),L=GH_LENT(),R=roster(G).filter(f=>!f.injury);
  /* year 1 finale: the dark-moon brawl after Lent */
  if(!S.f1&&!S.shrine&&S.haunts>=2&&G.week>L[1]&&(y>=2||Object.keys(S.ogSeen||{}).length>=1)&&R.length){S.f1=1;save();const f=ghPickFighter(G)||R[0];
    ghPlay([N("A moonless night after Lent. Every light in camp goes out at midnight."),{n:"nar",t:"In the dream the whole camp stands on a banana-tree ring. Around it: purple light, orange light, hoofbeats and flapping… all four ghosts have come at once.",bg:"dream"},
     {n:"npc",who:"Phi Ma Bong",t:"Neigh! This camp has far too much merit. We'll stamp the whole place flat!"},TN("…Who's flattening what?","scary"),
     N("A streak of green light drops into the middle of the ring. Nang Tani stands with her arms folded, her long hair spread across the ring."),TN("This spot is mine to haunt! You country bumpkins go haunt somewhere else!","angry"),
     MY("(…She's standing in front of us again)"),TN(`I'm not protecting anyone! It's my ground, that's all! …I'll deal with that mad horse myself. ${f.name}, keep the little ones busy for me`,"angry_smile"),
     CHOOSE("Stand in Nang Tani's corner against Phi Ma Bong","Chant the Itipiso and let it play out")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"mabong",adj:.4,live,bg:"bg_dream.webp"},win=>{S.stage=Math.max(S.stage,2);save();
        ghPlay([N(win?"The Ma Bong ghost bolts out of camp, neighing all the way. The other three scatter after it.":"Phi Ma Bong kicks Nang Tani flying, but she gets up and swings her banana stalk once more, and it runs"),
          TN(win?"Hmph… This ground is mine. Remember it":"See? Without me you'd all be done for.",win?"angry_smile":"angry"),
          TN("Don't think I helped you… but if you make enough merit next year, I might think about moving somewhere with a roof.","shy"),
          GMOFF(),MORNING(),C("Last night I dreamt Nang Tani helped us… I think next year we really need to make merit."),
          N("📜 Your first year with Nang Tani is over — next year: get through the second Lent. If camp merit is 50 after Lent, Luang Pho will come to help with a shrine")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  /* year 2: the shrine quest — Luang Pho (old beat, now sq=1), the spot, the teak (camp action), Tani's test */
  if(S.sq===1&&gameWeek(G)-(S.sqAbs||0)>=1){S.sq=2;S.sqAbs=gameWeek(G);save();
    playScene([N("Kru Daeng has been walking round camp with a tape measure since morning, looking for a place for the shrine."),C("Where do you think, manager? I reckon we should ask the owner of the house too…"),
     {choice:[{t:"By the grove, under the biggest tree",nk:1,then:[N("The whole grove's leaves sway gently, though there's no wind."),C("…I think she just nodded.")]},
      {t:"By the ring, so she can watch fights every day",nk:1,then:[N("Kru Daeng's tape measure snaps back by itself with a smack, catching his finger."),C("Ow! …Fine, not the ring. By the grove, then.")]},
      {t:"By the kitchen, so the offerings stay hot",nk:1,then:[N("The smell of fried bananas drifts from the kitchen, and a wok flips over all by itself."),C("…There are fried bananas by the kitchen. She won't like it. By the grove, then.")]}]},
     N("🏮 Nang Tani's shrine quest: the spot is chosen — next, order the teak from Phrae (camp activity)")],done,{bg:"camp",look:"casual"});return true;}
  if(S.sq===3&&gameWeek(G)-(S.sqAbs||0)>=1){S.sqAbs=gameWeek(G);let ok=0;const Q=(_,o)=>({choice:o.map(([t,good,reply,img])=>({t,fx:()=>{if(good)ok++;},then:[TN(reply,img)]}))});save();
    ghPlay([N("The night the teak arrives, you dream of Nang Tani sitting cross-legged on the timber pile."),TN("You'd build me a house? …First I need to know how well you know me. Answer three questions.","angry_smile"),
     TN("First: what's my favourite offering?","neutral"),Q(0,[["Khanom tom",1,"Right… and the coconut not too sweet.","smile"],["Fried bananas",0,"……Do you want three more years of haunting?","scary"],["Pizza",0,"What's a pizza… doesn't sound like a ghost thing.","angry"]]),
     TN("Second: what cloth should be tied round my tree?","neutral"),Q(1,[["Three-colour silk",1,"Yes… green, yellow and pink. The prettiest.","shy"],["Kru Daeng's pha khao ma",0,"That cloth smells of ten years of boxing liniment. No!","angry"],["Pink ribbon with little hearts",0,"…Not bad, but no.","angry_smile"]]),
     TN("Last one… why do you want to build me a shrine?","neutral"),Q(2,[["To thank you, and to say sorry about the banana trees",1,"…A better answer than I expected.","shy"],["I want lucky numbers",0,"I knew it! The whole village thinks that way.","angry"],["Because I'm scared of ghosts",0,"You're scared, so you build a ghost a house? …Human logic is so strange.","angry_smile"]]),
     {inject:()=>{if(ok>=2){S.sq=4;save();return [TN(`Got ${ok} right… you pass! You may build me a shrine. But paint it green. No other colour.`,"smile"),GMOFF(),N("🏮 Test passed — \"Build Nang Tani's shrine\" is unlocked in camp activities")];}
       return [TN(`Only ${ok} right… go get to know me better, then come back.`,"angry"),GMOFF(),N("Nang Tani will come to test you again in a few weeks.")];}}],done,{bg:"dream",look:"casual"});
    S.sqAbs=gameWeek(G)+1;return true;} /* sq stays 3 unless she passes you inside the scene; a retry comes two weeks on */
  /* the shrine is neglected: she sulks, then makes up once merit comes back */
  if(S.sulk===2){S.sulk=0;S.lowW=0;save();playScene([N("The shrine has been wiped till it shines. A fresh plate of khanom tom is still warm, and the red soda is full of ice."),TN("…Hmph. That's better.","angry_smile"),TN("I'm not over it because of the snacks. I'm over it because you remembered me again.","shy"),N("🏮 Nang Tani has stopped sulking — she's guarding the camp again.")],done,{bg:"camp_night",look:"casual"});return true;}
  /* year 3 finale: the Lent truce — your fighter, then Tani against the phi phong elder */
  if(!S.f3&&S.shrine&&y>=3&&G.week>L[1]&&R.length){S.f3=1;S.f3Abs=gameWeek(G);save();const f=ghPickFighter(G)||R[0];let w1=false;
    ghPlay([N("The end of the third Lent. That night the wind is strangely strong; the whole grove rustles like a hundred people whispering at once."),{n:"nar",t:"In the dream four strange ghosts stand in a row across the ring. In the middle is a huge Phi Phong you have never seen, the light from its nose bright enough to hurt",bg:"dream"},
     {n:"npc",who:"Elder Phi Phong",t:"Sniff… three years this camp has been talking every ghost in the district out of haunting. Our good name is ruined! We settle it tonight. Win two bouts and we'll trouble you no more"},
     TN("Challenge accepted! I'll take both bouts myself. If I go down, this house's fighter takes over","angry"),MY("(This time nobody needs to tell me… cheer as loud as I can)"),
     CHOOSE("Stand in Nang Tani's corner against Krasue","Chant the Itipiso and let it play out")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"krasue",adj:.6,live,bg:"bg_dream.webp"},win=>{w1=win;
        ghPlay([N(win?"Krasue spins away over the rice fields, all tied up in knots":"Krasue giggles, floats once around the ring and is gone"),TN(win?"One down! Next!":"Never mind… I'll get it back in the next bout",win?"smile":"angry"),
          CHOOSE("Stand in Nang Tani's corner against Elder Phi Phong","Chant the Itipiso and let it play out")],()=>{const live2=UI.ghLive;UI.ghLive=null;
          gnBout({k:"phiphong",name:"Elder Phi Phong",adj:1,live:live2,bg:"bg_ghost_ruin.webp"},win2=>{const both=w1&&win2;S.truce=win2?1:0;S.tb=clamp((S.tb||0)+(win2?6:2),0,ghCap(G));save();
            ghPlay([N(win2?"The banana stalk cracks. Elder Phi Phong rolls into the ditch and his orange light goes out":"The Elder Phi Phong shoves Nang Tani back to the corner post, but she stays on her feet."),
              {n:"npc",who:"Elder Phi Phong",t:win2?"Sniff sniff… I yield, I yield. A promise is a promise. We'll only drop by once in a while… just leave a cup of pla ra by the kitchen.":"Sniff sniff… this house's guardian has spirit. I'm not giving up, but I'll come round a little less."},
              TN(win2?"Hear that? This house has a guardian!":"…I'll train more next year.",win2?"angry_smile":"angry"),
              TN("Three years now, of you kicking, causing trouble, making merit, talking to me… I've never had years so un-lonely.","shy"),
              GMOFF(),MORNING(),C(both?"Last night I dreamt we beat the ghosts two fights straight… I'm writing it on the last page of the record book, the one nobody reads.":"I had another strange dream last night… but I woke up feeling lighter somehow."),
              N("📜 Three years of Nang Tani's story are complete — from now on keep the camp's merit up. If it drops, her shrine gathers dust and she sulks. The Lent ghosts will still drop by now and then.")],done,{bg:"dream",look:"casual"});});},{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  return _s(done);};}
/* once the truce stands, the Lent ghosts drop by less */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.truce&&rng()<.3)return null;if(S.sulk===1)return _o(G,()=>rng()*.8);return _o(G,rng);};}

/* --- year-by-year sightings and the haunt lines while she sulks --- */
{const _h=ghHaunt;ghHaunt=function(done){const S=ghSt(G);if(S.shrine&&S.sulk===1){const keep=GH_TANI_LINE[2];GH_TANI_LINE[2]=GH_SULK;const st=S.stage;S.stage=2;try{_h(done);}finally{GH_TANI_LINE[2]=keep;S.stage=st;}return;}_h(done);};}
{const s0=Object.assign({},ghSight);for(const k of Object.keys(ghSight))ghSight[k]=f=>{const y=ghYear(G);return y<=1?s0[k](f):ghSight2[k][Math.min(y,3)-2](f);};}

/* --- Tani's year-3 talks, hearts gated by year, and her yearly days --- */
const TT3=[
 {k:"fights",o:[TN("A hundred years ago there was a temple fair here every month. Men fought with bound hands in the temple yard. I watched every fight from the grove.","smile")],
  c:[["Was Muay Thai different back then?",3,"No rounds, no gloves. You fought till one side gave up, then ate together… that's the part I loved most.","smile"],["Who's the best you ever saw?",2,"One man kicked my tree in half. I was furious… but I'll admit he was good.","angry_smile"],["You like Muay Thai too?",1,"I was born beside a ring. How could I not?","neutral"]]},
 {k:"name",o:[TN("I don't have a real name. 'Nang Tani' is just what people call me… if you gave me a name, what would it be?","shy")],
  c:[["Tani is a lovely name already.",3,"…Then I'll like this name even more.","shy"],["Emerald Green",1,"Sounds like the gold shop at the market, but… not bad.","angry_smile"],["Little Banana",-1,"……Do you want me to go back to haunting you?","scary"]]},
 {k:"future",o:[TN("Yesterday a man in a suit came to measure the land next to camp… will they cut down the grove?","neutral")],
  c:[["I won't let anyone cut this banana grove.",4,"…You sound just like your grandpa. The exact same words.","shy"],["They're only measuring the plot next door.",1,"I'm possessive. Even next door, I'm possessive.","angry"],["If they cut it, we move the shrine together.",3,"Move house with you… doesn't sound bad.","smile"]]},
 {k:"jealous",o:[TN("I'm not jealous. Ghosts don't get jealous… I just want to know who you've been going out with lately.","angry_smile")],
  c:[["Just the kids in camp.",2,"Good. Look after them well. I'm watching.","neutral"],["Sitting here talking to you, mostly.",3,"…Sweet talker again. But it's true.","shy"],["Why do you want to know?",1,"I'm the house spirit! The house spirit has to know everything in the house!","angry"]]},
 {k:"sleep",o:[TN("Ghosts don't sleep, but some nights I close my eyes and listen to you all snore… your Kru snores in luk thung.","smile")],
  c:[["Can you dream?",3,"I dream in the daytime… that I finally get to kick the heavy bag.","smile"],["Who snores loudest in camp?",2,"Kru Daeng. Second is the one with the red-and-white rope… don't tell her.","angry_smile"],["Don't you get lonely at night?",2,"Lonely… but now I've got snores to count, so not as lonely as before.","shy"]]},
 {k:"grandpa",o:[TN("Your grandpa, when he was young, lost a temple-fair fight once. He came and cried by my banana grove all night.","neutral")],
  c:[["What did you do?",3,"I covered him with banana leaves… the next day he kicked my tree five hundred times. I let him.","shy"],["My grandpa was a crybaby?",1,"Everyone's a crybaby when they lose. You too. I've seen it.","angry_smile"],["Thank you for looking after my grandpa.",4,"…I look after everyone in this house. You too.","smile"]]},
 {k:"scared",o:[TN("Are you still scared of me? Be honest.","neutral")],
  c:[["Not anymore.",2,"Good… but don't forget I can still haunt you.","angry_smile"],["A little, at 3 a.m.",3,"Hee hee, at 3 a.m. I'm a little scared of myself too.","smile"],["That one day you'll be gone.",4,"……I'm not going anywhere. Not while someone still remembers me.","shy"]]},
 {k:"promise",o:[TN("Will you promise me one thing?","neutral")],
  c:[["I'll promise anything.",3,"Bring red soda every Buddhist holy day, and tell the kids to wai before they kick… that's all. Easy, right?","smile"],["Depends what the promise is.",1,"Careful, aren't you. I like that.","angry_smile"],["No promises about lottery numbers.",2,"Hmph! That's not what I was going to ask… but maybe I'll drop you a hint anyway.","shy"]]}];
for(const t of TT3)t.y=3;TT.push(...TT3);
TH[0].need=G=>!!ghSt(G).shrine;TH[1].need=G=>ghYear(G)>=3;TH[1].at=35;TH.splice(2,1); /* the third heart now plays on Loy Krathong night */
{const _t=ghTalk;ghTalk=function(){const S=ghSt(G),y=ghYear(G),keepTT=TT.slice(),keepTH=TH.slice();
  const tt=TT.filter(t=>(t.y||2)<=y),th=TH.map(h=>h.need&&!h.need(G)?{...h,at:999}:h);TT.length=0;TT.push(...tt);TH.length=0;TH.push(...th);
  try{_t();}finally{TT.length=0;TT.push(...keepTT);TH.length=0;TH.push(...keepTH);}};}
const GH_SONG=()=>[ghWk(12,3),ghWk(16,3)],GH_BLOSSOM=()=>[ghWk(10,7),ghWk(17,7)],GH_LOY=()=>[ghWk(20,10),ghWk(28,10)];
EVENTS.push(
 {id:"gh_songkran",annual:true,look:"casual",bg:"camp",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=2&&ghIn(G,GH_SONG());},steps:[{inject:G=>{const S=ghSt(G),first=!S.songN;S.songN=(S.songN||0)+1;S.merit=clamp(S.merit+5,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));
   return first?[N("Songkran. The whole camp brings Thai scented water to bathe Nang Tani's shrine. Kru Daeng pours slowly and carefully."),N("Then Kati throws a whole bowl at the shrine… at the banana tree… at Kru Daeng."),TN("Hee hee hee hee! So cool! Another bowl!","smile"),C("Why does it feel like someone's splashing back from the banana grove…"),N("🪷 Camp merit +5 · Closeness with Nang Tani +2")]
    :[N("Another Songkran. The whole camp pours water over Nang Tani's shrine like every year."),TN(pk(["More scented water this year, please. I like that smell.","Don't splash as hard as last year. My silk ribbons were wet for three days.","Every Songkran it feels like my one bath of the year… kidding."]),"smile"),N("🪷 Camp merit +5")];}}]},
 {id:"gh_blossom",annual:true,look:"casual",bg:"camp_night",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_BLOSSOM());},steps:[{inject:G=>{const S=ghSt(G),first=!S.bloN;S.bloN=(S.bloN||0)+1;S.tb=clamp((S.tb||0)+3,0,ghCap(G));
   return first?[N("The banana tree by the shrine puts out the year's first purple-red blossom. Kru Daeng says it's a good omen."),TN("…Today's my birthday. Every year the first blossom comes out, I count myself a year older.","shy"),MY("So how old are you now?"),TN("Asking a lady her age… even a ghost lady, that's rude!","angry"),
     N("That night the whole camp lights little candles round the shrine. Mali brings a tray of khanom tom. Kati sings happy birthday off-key the whole way through."),TN("…Thank you, everyone.","smile"),N("💚 Closeness with Nang Tani +3")]
    :[N("The first banana blossom of the year is out again. Nang Tani's birthday comes round once more."),TN(pk(["The khanom tom is just sweet enough this year. You pass.","I'm a year older again… but don't you count!","More candles than last year. I saw. I counted."]),"smile"),N("💚 Closeness with Nang Tani +3")];}}]},
 {id:"gh_loy",annual:true,look:"casual",bg:"camp_night",pri:3,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_LOY());},steps:[{inject:G=>{const S=ghSt(G);
   if(!S.loyHeart&&(S.tb||0)>=55){S.loyHeart=1;S.th=Math.max(S.th||0,3);S.tb=clamp(S.tb+5,0,ghCap(G));return [GMON(),N("Loy Krathong night. The whole camp went to the river; you come back to the shrine holding one bread krathong"),
     TN("…A bread krathong. Not banana trunk","shy"),MY("This year I made everyone use bread. The fish can eat them too"),TN("Hee hee hee… you really are crazy","smile"),
     N("Nang Tani floats down and sits beside you — the closest she has ever sat. She's cool as morning dew"),TN("I'm a ghost, you're a person. I'll be here another hundred years; you've got a few decades","neutral"),
     TN("But I think… we can be friends. Friends who watch over this camp together, until you're too old to kick a banana tree","smile"),MY("Friends it is"),
     TN("Good! Then a friend brings red soda every Buddhist holy day. Don't forget!","angry_smile"),N("Far away, fireworks burst over the river. A faint green light rises from the banana grove and mixes with the sparks"),GMOFF(),N("💚 Nang Tani is your close friend now — she'll guard the camp even harder")];}
   return [N("Loy Krathong night. Everyone floats bread krathongs. Nobody touches a single banana sheath."),TN(pk(["Kati's bread krathong sank fastest this year, hee hee.","The fish in the canal get fatter every year thanks to your camp.","I floated a krathong too this year… not telling you which one."]),"smile")];}}]});


/* ================= Phase 5 (v1.91.144, Man): a side story that guides the player and never crowds the main game =================
   - ghost scenes of every kind at most once every 3 weeks, after the main quests
   - fevers capped per season; Kru Daeng nudges a player who lets merit sink
   - closeness capped by year (the friendship belongs to year 3)
   - with merit (or the shrine) you command your fighter's corner in a dream; from heart 2 you command Tani's
   - after the story, Tani now and then brings a wandering ghost to fight; offerings at her card like gifts */
const GH_GAP=3,GH_FEVER_MAX=6,GH_ROUNDS=3; /* v1.91.144 (Man): dream fights go three rounds */
const ghCapY=G=>{const y=ghYear(G);return y>=3?100:y===2?40:20;},ghCap=G=>Math.max(ghCapY(G),ghSt(G).tb||0); /* never takes back closeness an older save already has */
const ghCtrl=(G,tani)=>{const S=ghSt(G);return tani?(S.th||0)>=2:(S.merit>=60||!!S.shrine);};
const ghCtrlToast=bk=>{try{if(bk.ctrl)setTimeout(()=>toast(bk.a==="q_tani_ally"?"💚 Nang Tani listens to you now — full corner commands for her":"🪷 The camp's merit is strong — you can move in the dream. Full corner commands"),400);}catch(e){}};

/* what to do next — shown on the merit bar, in the help and in Kru Daeng's tips */
function ghGoal(G){const S=ghSt(G),y=ghYear(G);if(!S.on)return "";
  if(S.shrine&&S.sulk===1)return "Nang Tani is sulking, her shrine is dusty — raise camp merit back to 45";
  if(y<=1)return S.f1?"Next year: get through Lent; with merit 50 after Lent, Luang Pho will come about a shrine":"Year one: make merit and leave offerings on the table by the banana trees, so Nang Tani has the strength to chase ghosts";
  if(!S.shrine){if(!S.sq)return y===2&&G.week<=GH_LENT()[1]?"Wait for Lent to end and keep camp merit at 50 — Luang Pho will come about a shrine":"Raise camp merit to 50 — Luang Pho will come about a shrine";
    return ["","Wait for Kru Daeng to find a spot for the shrine (next week)","Order teak from Phrae — in camp activities","Wait for Nang Tani to test you in a dream","Build Nang Tani's shrine, ฿60,000 — in camp activities"][S.sq]||"";}
  if(y===2)return "Talk or make offerings at her shrine — Characters tab (closeness can reach 40 this year)";
  if(!S.f3)return "Year three: grow close to Nang Tani, float a krathong together, and get ready for the challenge after Lent";
  return "Keep camp merit at 25 or above — or her shrine gathers dust and Nang Tani sulks";}
const GH_HELP=G=>{const S=ghSt(G);return [N("🪷 What is camp merit?"),
  N(`Camp merit now ${S.merit}/100 · Shown on the home screen (Camp activity button) and above the camp activity list. Merit at 50 or more holds steady; below 50 it drops by 1 in any week without a merit activity`),
  N("High merit: weaker ghosts, a stronger Nang Tani · Under 25: stronger ghosts, a weaker Nang Tani, and she may sulk"),
  N("Make merit through \"Camp activities\" (one a week): morning alms +6 · wai khru +10 · shrine offering +4 · pha pa +12 (every 6 weeks) · big merit meal +16 · summer ordination +24 (April) · kathin +30 (after Lent)"),
  N("A ghost night comes about every six weeks. During Lent (late July to late October) the abbot stays in his temple and they come more often. On the night Lent ends, once a year, a big one comes to challenge you"),
  N(`🎯 Now: ${ghGoal(G)}`)];};
Object.assign(ACT,{ghhelp:()=>{UI.modal=null;playScene(GH_HELP(G),()=>render(),{bg:"temple",look:"casual"});}});
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  return h.replace(/(<div class="ghbar"[^]*?<\/div>)/,`$1<div class="ghgoal"><span>🎯 ${ghGoal(G)}</span><button class="btn sm" data-act="ghhelp">What is camp merit?</button></div>`);};}
{const _h=homeHTML;homeHTML=function(){const h=_h();try{const S=G&&G.gh;if(!S||!S.on)return h;const m=S.merit,c=m<25?"ghlow":"";
  return h.replace("<small>This week's camp activity",`<small><em class="ghm ${c}">🪷 Merit ${m}</em> · This week's camp activity`);}catch(e){return h;}};}
{const _t=coachTips;coachTips=function(force){const T=_t(force);try{const S=G&&G.gh;if(!S||!S.on||(!coachOn()&&!force))return T;
  if(S.merit<25)T.push({p:7,t:`Camp merit is down to ${S.merit}. Ghosts will be stronger and Nang Tani weaker. Pick morning alms or a wai khru in Camp Activities, manager`,act:{k:"campacts",label:"Choose activity"}});
  else if(S.sq===2||(S.sq===4&&!S.shrine))T.push({p:5,t:`Nang Tani's shrine: ${ghGoal(G)}`,act:{k:"campacts",label:"Camp activities"}});
  return T.sort((a,b)=>b.p-a.p);}catch(e){return T;}};}
/* the camp actions that make merit say so */
for(const [k,v] of [["merit",6],["waikhru",10]]){const A=CAMP_ACTIONS[k];if(!A)continue;const d0=A.desc;Object.defineProperty(A,"desc",{configurable:true,get(){try{return G&&G.gh&&G.gh.on?`${d0} · 🪷 Camp merit +${v}`:d0;}catch(e){return d0;}}});}
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),m0=S.merit;_w(G);if(!S.on)return;
  S.lowRun=S.merit<25?(S.lowRun||0)+1:0;
  if(m0>=25&&S.merit<25)try{setTimeout(()=>toast("🪷 Camp merit is under 25. Ghosts grow stronger. See Camp Activities for ways to make merit"),600);}catch(e){}};}

/* Kru Daeng's nudge, and the loop's wandering ghosts */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;
  if(S.lowRun>=8&&gameWeek(G)-(S.nudge??-99)>=20){S.nudge=gameWeek(G);save();
    playScene([C("Manager… can we talk about the camp's merit?"),C(`Our camp merit is down to ${S.merit}. The ghosts get stronger every month and I've chanted myself hoarse`),
      C("No need for anything big. Morning alms every other week is enough, and it's cheap — three hundred baht. A wai khru is even better."),C("It's in camp activities — the 🪷 camp merit bar is at the top."),
      {choice:[{t:"Got it, Coach",nk:1,then:[C("Good! I'll get up at five and buy the alms food.")]},{t:"What is camp merit, again?",nk:1,then:GH_HELP(G)}]}],done,{bg:"camp",look:"casual"});return true;}
  return _s(done);};}
const GH_WANDER=[["krasue","Young Krasue from Ban Pong","I hear this camp's guardian can fight. I've come to test her!"],["krahang","Drifting Krahang from Ayutthaya","I've flown three days and nights… one round, then some rice, please."],
 ["mabong","Speed-demon Ma Bong from Korat","Neigh! Who says I can run but can't fight? Try me!"],["phiphong","Young Phi Phong from Ubon","Sniff sniff… I smelled this camp's pla ra three provinces away. One fight for it."]];
/* offerings at her card, like gifts — once a week, does not use the week's free time */
const GH_GIFTS=[{k:"tom",n:"Khanom tom, coconut, not too sweet",c:200,tb:4,m:3,img:"smile",r:["Khanom tom! …Just sweet enough. You know me now.","Hee hee, khanom tom again. I'll never get tired of it."]},
 {k:"red",n:"Red soda on ice",c:100,tb:3,m:2,img:"smile",r:["Red soda… refreshing. Ghosts get hot too, you know.","Lots of ice, just like this. I like it."]},
 {k:"jas",n:"Jasmine garland",c:150,tb:3,m:2,img:"shy",r:["Jasmine… lovely. I'll wear it all night.","I'm not blushing! …It is pretty, though."]},
 {k:"silk",n:"New three-colour silk",c:800,tb:6,m:4,img:"shy",r:["New cloth! So much brighter than the old one… thank you.","Green, yellow, pink… you've learned to pick colours."]},
 {k:"boba",n:"Bubble milk tea",c:120,tb:2,m:1,img:"neutral",r:["What are these black balls… chewy. I haven't decided if I like them.","People these days eat such strange things… can I have another cup?"]},
 {k:"fry",n:"Fried bananas",c:80,tb:-2,m:0,img:"angry",r:["……Fried bananas. For the banana-tree ghost. What were you thinking?","You want me to eat my own relatives?!"]}];
Object.assign(ACT,{ghgift:()=>{UI.modal=null;ACT.ghshrine({});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const S=G&&G.gh;if(!S||!S.shrine)return h;
  return h.replace(/(data-act="ghtalk"[^>]*>[^<]*<\/button>)/,`$1<button class="btn sm" data-act="ghgift">Offerings</button>`).replace(/(ความสนิท|closeness) (\d+)\/100/,(a,w,n)=>w+" "+n+"/"+(+n>ghCapY(G)?100:ghCapY(G)));}catch(e){return h;}};}

/* ================= Phase 6 (Man, 3 Dec 2026): the shrine grows with money, Tani gets her own skills, a ritual corner, and ghosts come in waves =================
   - shrine Lv.1–5 (money): Tani a little stronger each level, more rituals per fight, small camp perks
   - Tani's skills: points from closeness (every 10 = 1), three branches, used whenever she fights a ghost
   - in her fights the break is a ritual at the shrine (incense, khanom tom, red soda, chanting, sacred thread) — one a break, as many a fight as the shrine level
   - with the shrine up, the Lent ghosts no longer haunt one by one: they come as a wave every ~11 weeks (every ~4 in Lent) and Tani fights them back to back */
const W4=["punch","kick","knee","elbow"];
const GH_SLV=[null,
 {n:"Small teak shrine",c:0,d:"Nang Tani fights ghosts for the camp · 1 rite per fight (incense · khanom tom)"},
 {n:"Shrine with a wooden porch and courtyard",c:40000,d:"Nang Tani stronger · 2 rites per fight · Unlocks the red soda offering"},
 {n:"Two-storey shrine with a bamboo fence round the grove",c:90000,d:"Nang Tani stronger again · 3 rites per fight · Unlocks chanting · Fighters recover from fatigue faster"},
 {n:"Carved banana-leaf shrine with seven-colour silks",c:160000,d:"Nang Tani stronger again · 4 rites per fight · Unlocks the sacred thread · Camp merit never drops"},
 {n:"A beautiful Thai-house shrine whose flowers never wilt",c:250000,d:"Nang Tani at full power · 5 rites per fight · Ghost-raid rewards +50%"}];
const GH_SLV_UP=[null,null,
 ["A new porch! …Now I can swing my legs and don't have to sit on anyone's chest.","smile"],
 ["Two floors! I sleep upstairs, guests downstairs… no ghost guests, though.","angry_smile"],
 ["Banana-leaf carvings… prettier than my real stalks. Hmph, I'm not jealous.","shy"],
 ["A whole Thai house… you really are crazy. I'll guard this camp for a hundred years.","smile"]];
const ghSlv=G=>{const S=ghSt(G);return S.shrine?clamp(S.slv||1,1,5):0;};
/* --- Tani's own skills --- */
const GH_TREE=[
 {k:"leaf1",b:0,c:1,n:"Banana-stalk lash",d:"Kick power +6% · Kick accuracy +2%",fx:{dmg:{kick:.06},hit:{kick:.02}}},
 {k:"leaf2",b:0,c:1,pre:"leaf1",n:"Banana-leaf wrap",d:"Evasion +2.5% · Starting HP +6",fx:{evade:.025},hp:6},
 {k:"leaf3",b:0,c:2,pre:"leaf2",n:"Banana grove around the ring",d:"All weapons +5% power, +1% accuracy",fx:{dmg:{punch:.05,kick:.05,knee:.05,elbow:.05},hit:{punch:.01,kick:.01,knee:.01,elbow:.01}}},
 {k:"dew1",b:1,c:1,n:"Morning dew",d:"Recovers stamina during exchanges",fx:{regen:.1}},
 {k:"dew2",b:1,c:1,pre:"dew1",n:"Cool breath of banana leaves",d:"Incense and khanom tom rites are 50% stronger",rit:1.5},
 {k:"dew3",b:1,c:2,pre:"dew2",n:"Call the field's dew",d:"Starting HP +10 · 1 extra rite per fight",hp:10,ch:1},
 {k:"ex1",b:2,c:1,n:"Sacred thread on her wrist",d:"Ghosts dodge 3% less",gfx:{evade:-.03}},
 {k:"ex2",b:2,c:1,pre:"ex1",n:"Knows what ghosts fear",d:"Ghost accuracy −2.5%",gfx:{hit:-.025}},
 {k:"ex3",b:2,c:2,pre:"ex2",n:"Luang Pho's warding spell",d:"Ghosts hit 6% softer",gfx:{dmg:-.06}}];
const GH_BR=["🍃 Banana · attack","💧 Dew · recovery","🧵 Exorcism · counters"];
const ghTkPts=G=>Math.floor((ghSt(G).tb||0)/10),ghTkSpent=G=>GH_TREE.reduce((s,n)=>s+((ghSt(G).tk||{})[n.k]?n.c:0),0);
const ghTk=G=>{const T=gnTk(G),o={fx:{hit:{},dmg:{},evade:0,regen:0},g:{hit:0,dmg:0,evade:0},hp:0,ch:0,rit:1};
  for(const n of GH_TREE){if(!T[n.k])continue;if(n.fx)for(const x in n.fx){if(typeof n.fx[x]==="object")for(const w in n.fx[x])o.fx[x][w]=(o.fx[x][w]||0)+n.fx[x][w];else o.fx[x]+=n.fx[x];}
    if(n.gfx)for(const x in n.gfx)o.g[x]+=n.gfx[x];o.hp+=n.hp||0;o.ch+=n.ch||0;if(n.rit)o.rit=n.rit;}return o;};
/* Tani's strength: the shrine level and the camp's merit add to what she already had */
{const _a=ghAlly;ghAlly=function(G,f){const S=ghSt(G),lv=ghSlv(G),aura=S.merit>=70?.4:S.merit>=45?.2:S.merit<25?-.4:0,up=Math.max(0,lv-1)*.25+aura;const id=_a(G,f),o=G.F[id];
  if(up)for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+up,3,19.8);const T=ghTk(G);o.pfx=T.fx;o.hpX=T.hp;o.lvl=clamp(Math.round(ovr(o.a)-6),1,10);return id;};}
/* her exorcism branch works on the ghost across the ring */
{const _n=newFight;newFight=function(fa,fb,o){const F=_n(fa,fb,o);try{if(F.A.f.id==="q_tani_ally"&&F.B.f.grp==="ghost"&&typeof G!=="undefined"&&G&&G.gh){const g=ghTk(G).g;
  for(const w of W4){F.B.sk.hit[w]=(F.B.sk.hit[w]||0)+g.hit;F.B.sk.dmg[w]=(F.B.sk.dmg[w]||0)+g.dmg;}F.B.sk.evade+=g.evade;}}catch(e){}return F;};}
/* --- the ritual corner --- */
const GH_RIT=[
 {k:"incense",lv:1,n:"Incense",ic:"🕯️",d:"Nang Tani recovers stamina",t:"The smell of incense… I'm not tired anymore.",fx:(F,m)=>{staAddPts(F.A,22*m);}},
 {k:"tom",lv:1,n:"Khanom tom",ic:"🍡",d:"Nang Tani recovers HP",t:"Khanom tom! Just sweet enough. I could go ten more rounds.",fx:(F,m)=>{F.A.hp=clamp(F.A.hp+Math.round(12*m),0,Math.max(100,F.A.hp0||100));}},
 {k:"red",lv:2,n:"Red soda",ic:"🥤",d:"Nang Tani hits harder for the rest of the fight",t:"Ice-cold red soda! Now I'm hitting for real.",fx:F=>{for(const w of W4)F.A.sk.dmg[w]=(F.A.sk.dmg[w]||0)+.12;}},
 {k:"chant",lv:3,n:"Chant",ic:"📿",d:"The ghost misses more for the rest of the fight",t:"Hear that chanting? That ghost's ears must be ringing.",fx:F=>{for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)-.06;}},
 {k:"thread",lv:4,n:"Sacred thread",ic:"🧵",d:"The ghost dodges less and loses stamina",t:"The sacred thread rings the stage now. You can't run from me!",fx:F=>{F.B.sk.evade-=.08;staAddPts(F.B,-15);}}];
const ghRitLeft=F=>{const R=F.rit||{used:[]};return ghSlv(G)+ghTk(G).ch-R.used.length;};
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream||!F||F.A.f.id!=="q_tani_ally"||typeof G==="undefined"||!G||!ghSlv(G))return _c(F);
  if(U.care&&!U.care.done){U.care.mode="off";U.care.done=true;U.care.q=0;}
  const R=F.rit||(F.rit={used:[],r:-1,now:null});if(R.r!==F.round)R.now=null;const h=_c(F),lv=ghSlv(G),left=ghRitLeft(F),cur=R.now&&GH_RIT.find(r=>r.k===R.now);
  const btns=GH_RIT.map(r=>{const lock=lv<r.lv,used=R.used.includes(r.k);return `<button data-act="ghrit" data-v="${r.k}" ${lock||used||left<=0||R.now?"disabled":""} class="${R.now===r.k?"picked":""}"><span>${r.ic}</span><small>${lock?`🔒 Shrine Lv.${r.lv}`:r.n}</small></button>`;}).join("");
  const blk=`<div class="care ghrit"><div class="need"><img class="face sm" src="${taniFace()}" alt=""><span>${cur?`${cur.n} done · ${cur.d}`:left>0?`Shrine rites, one per break · ${left} left this fight`:"All rites used this fight"}</span></div><div class="carebtns five">${btns}</div></div>`;
  return h.includes('<div class="ohead">')?h.replace('<div class="ohead">',blk+'<div class="ohead">'):h.replace('<div class="opts">',blk+'<div class="opts">');};}
Object.assign(ACT,{ghrit:d=>{const U=UI.fight,F=U&&U.F;if(!F||!F.rit||F.rit.now||ghRitLeft(F)<=0)return;const r=GH_RIT.find(x=>x.k===d.v);if(!r||ghSlv(G)<r.lv||F.rit.used.includes(r.k))return;
  r.fx(F,r.lv===1?ghTk(G).rit:1);F.rit.used.push(r.k);F.rit.now=r.k;F.rit.r=F.round;U.caption={text:`${TANI}: “${r.t}”`,side:"A"};try{AU.sfx("skillup");}catch(e){}render();}});
Object.assign(ACT,{
 ghslvup:()=>{const S=ghSt(G),lv=ghSlv(G),nx=GH_SLV[lv+1];if(!nx||G.cash<nx.c)return;G.cash-=nx.c;S.slv=lv+1;save();UI.modal=null;const L=GH_SLV_UP[lv+1];
   playScene([N(`The carpenters work on the shrine all week · ${nx.n}`),TN(L[0],L[1]),N(`🏮 Shrine Lv.${lv+1} · ${nx.d}`)],()=>{UI.modal={type:"ghshrine"};render();},{bg:"camp_night",look:"casual"});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{if(!G||!ghSlv(G))return h;return h.replace(/(<button class="btn sm primary" data-act="ghtalk")/,`<button class="btn sm gold" data-act="ghshrine">🏮 Shrine Lv.${ghSlv(G)}</button>$1`);}catch(e){return h;}};}
/* --- camp perks of the higher shrine --- */
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=ghSt(G);if(!S.on||!S.shrine)return;if(ghSlv(G)>=3)for(const f of roster(G))f.fatigue=clamp(f.fatigue-1,0,100);};}
/* --- ghost waves --- */
const ghWaveDue=G=>{const S=ghSt(G),L=GH_LENT();return !!(S.on&&S.shrine&&S.sulk!==1&&!S.pendShrine&&ghIn(G,L)&&G.week>=L[0]+6&&S.wvY!==(G.season||1)&&gameWeek(G)-S.shrine>=3);}; /* 28 Dec: one procession a Lent, in the middle of it; the other nights are single bouts (Phase 7) */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.shrine&&S.sulk!==1)return null;return _o(G,rng);};} /* with the shrine up, the Lent ghosts come as waves */
const GH_WV_IN=[["2 a.m. Green light flickers at the shrine three times. You open your eyes in a dream — Nang Tani is waiting on the banana-tree ring.","Wake up! They've come in a whole parade tonight. Help me with the rites in my corner."],
 ["A moonless night. A cold wind blows through the banana grove though every door is shut. In the dream, the shrine bell won't stop ringing.","Uninvited guests are knocking at your camp's door… I'll chase them off one at a time. Hold that incense steady."],
 ["Three dogs next to the camp howl at once, then fall dead silent. In the dream you stand by the shrine and see shadows lined up at the edge of the field.","Hmph… what a crowd. Did you think this camp has no guardian spirit? Come on! I'm ready."]];
const GH_WV_NEXT=["Next one! Pass me some khanom tom, I'm hungry.","Not done yet… another one's waiting with its arms crossed.","I can still go! Cheer louder!"];
const GH_WV_WIN=["That's the whole parade! Go tell your friends — this camp has me guarding it.","Hee hee hee, I won all night! Bring me two bottles of red soda tomorrow.","The kids are sleeping soundly now… you go to bed too. I'll keep watch."];
const GH_WV_LOSE=["One got past me… it slipped off to haunt one of your kids. I'm sorry.","I wasn't strong enough tonight… upgrade my shrine, or make more merit. I'll come back stronger."];
function ghWave(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];S.wvAbs=gameWeek(G);S.wvY=G.season||1;save();if(!ref){done();return;}
  const lent=ghIn(G,GH_LENT()),n=lent?3:2,pool=GH_OTHER.slice().sort(()=>Math.random()-.5),kinds=pool.slice(0,n),wv=S.wvN=(S.wvN||0)+1;
  const I=GH_WV_IN[wv%GH_WV_IN.length],W={k:0,hp:100,sta:100,beat:0,live:1};
  const intro=[N(I[0]),TN(I[1],"angry_smile"),N(`👻 Ghost raid × ${n}${lent?" (Buddhist Lent)":""}: ${kinds.map(k=>GH_NAME[k]).join(" → ")} · Nang Tani fights them back to back; HP and stamina don't fully refill in between`),
   ...(ghSlv(G)?[N(`🏮 Shrine Lv.${ghSlv(G)}: rites between rounds × ${ghSlv(G)+ghTk(G).ch} per ghost`)]:[]),
   {choice:[{t:"Stand by Nang Tani and perform rites in her corner (dream fight)",fx:()=>{W.live=1;}},{t:"Let Nang Tani handle it (auto result)",fx:()=>{W.live=0;},then:[N("You sit lighting incense at the shrine, listening to the thuds of the dream far away…")]}]}];
  const foe=k=>{const qid=ghFoe(G,kinds[k],ref),o=G.F[qid],d=.15*k+(lent?.2:0)+Math.min(.6,(wv-1)*.05)+(k===n-1?.2:0);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=(k===n-1?"Ringleader · ":"")+GH_NAME[kinds[k]];o.gn={k:kinds[k],kn:1};if(k===n-1)o.sprite="boss_"+kinds[k];return qid;};
  const end=()=>{const S2=ghSt(G),all=W.beat===n,boost=ghSlv(G)>=5?1.5:1,cash=Math.round((W.beat*1500+(all?3000:0))*boost);G.cash+=cash;S2.tb=clamp((S2.tb||0)+W.beat*2+(all?3:0),0,ghCap(G));S2.merit=clamp(S2.merit+W.beat*2-(all?0:3),0,GH_MAX);if(all)S2.wvWin=(S2.wvWin||0)+1;
    S2.sh=(S2.sh||0)+W.beat*3+(all?4:0);S2.pl=[];S2.lastAny=gameWeek(G);
    save();ghPlay([TN(pk(all?GH_WV_WIN:GH_WV_LOSE),all?"smile":"neutral"),N(`👻 Ghosts beaten: ${W.beat}/${n} · ฿${cash.toLocaleString()} · 💚 Closeness +${W.beat*2+(all?3:0)}${all?"":" · 🪷 Camp merit −3"}`),GMOFF(),MORNING(),
      N(`You receive ${W.beat*3+(all?4:0)} ghost cowries`),(all?C("Best night's sleep I've had all year… but why is every khanom tom at the shrine gone?"):N("The whole camp wakes up quietly. Nobody mentions last night's dream."))],()=>gnShop(done),{bg:"dream",look:"casual"});};
  const bout=()=>{const k=W.k,qid=foe(k),a=ghAlly(G,ref),rounds=k===n-1?3:2,clean=()=>{delete G.F[qid];delete G.F[a];};
    const after=win=>{const LF=LASTF;clean();if(!win&&W.live&&!W.sub){W.sub=1;ghSub(LF,k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp",w=>{if(w){W.hp=70;W.sta=75;after(true);}else end();});return;}if(!win){end();return;}W.beat++;W.k++;if(W.k>=n){end();return;}ghPlay([TN(pk(GH_WV_NEXT),"angry_smile"),{n:"npc",who:GH_NAME[kinds[W.k]],t:GH_SOUND[kinds[W.k]]}],bout,{bg:W.k===n-1?"ghost_banyan":"dream",look:"casual"});};
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x3a7e)+gameWeek(G)*19+k,rounds);after(dmWinFrom(F)==="A");return;}
    const bk={id:"bwave"+gameWeek(G)+k,a,b:qid,week:G.week,tier:"gnight",rounds,ev:1,dream:1,ctrl:true,waiDone:true,carry:{hp:W.hp,sta:W.sta},bg:k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF,win=!!(F&&F.result&&F.result.win==="A");if(F){W.hp=Math.min(100,Math.round(F.A.hp)+18);W.sta=Math.min(100,Math.round(F.A.sta)+25);}after(win);});};
  ghPlay(intro,()=>bout(),{bg:"dream_room",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);if(ghWaveDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){S.lastAny=gameWeek(G);ghWave(done);return true;}}}catch(e){console.error("ghost wave",e);}return false;};}
{const _g=ghGoal;ghGoal=function(G){const S=ghSt(G),g=_g(G);return S.shrine&&S.sulk!==1?`${g} · tap the shrine in the camp picture to make offerings and upgrade it`:g;};}

/* ================= Phase 7 (Man, 28 Dec 2026: "the camp at Lv.3 is enough" · "money you only get from ghost bouts, spent only right after one" · "Tani's level and numbers go up by themselves, we make her stronger at her shrine" ·
   "one more scene that is fun but doesn't take over the game" · "and worth something") =================
   About one ghost night a month. Nang Tani does the boxing from the start, the player stands in her corner, so no fighter loses a day of training.
   Every ghost has a trick and one corner order that undoes it · cowrie shells (เบี้ยผี) are won here only and spent only at the 3 a.m. market that opens after the bout ·
   she levels by herself · three plates at her table or shrine (tap it in the camp picture) feed her for the next night · a big ghost once a year, on the night Lent ends, to take or leave ·
   beat a ghost three times and you learn what still ties it here; share merit and it opens a stall instead. Kru Daeng's notebook keeps what people used to say about each one */
const gnSt=G=>{const S=ghSt(G);if(!S.v7){S.v7=1;S.sh=S.sh||0;S.ex=S.ex==null?(S.wins||0)*3+Math.floor((S.tb||0)/2):S.ex;S.pl=S.pl||[];S.kn=S.kn||{};S.fr=S.fr||{};S.it=S.it||{};if(S.on&&(S.shrine||S.haunts>=1))S.alt=1;}return S;};
const gnNeed=l=>2+Math.floor(l/2),GN_LV=30;
const gnLv=G=>{let l=1,x=gnSt(G).ex;while(l<GN_LV&&x>=gnNeed(l)){x-=gnNeed(l);l++;}return [l,l>=GN_LV?0:x,gnNeed(l)];};
/* her own moves come by level; anything picked by hand before this stays */
const GN_AUTO=[["leaf1",2],["dew1",3],["ex1",5],["leaf2",7],["dew2",9],["ex2",11],["leaf3",13],["dew3",15],["ex3",18]];
function gnTk(G){const l=gnLv(G)[0],o={...(gnSt(G).tk||{})};for(const [k,v] of GN_AUTO)if(l>=v)o[k]=1;return o;}
/* what each ghost does, the order that undoes it (the same circle of styles as every other bout), and what it leaves behind */
const GN={
 krasue:{ans:"counter",tip:"The Krasue floats high, so kicks and knees fall short. Wait and counter when it dives",say:"It's floating over my head, my kicks can't reach. I have to wait for it to dive!",fx:{ah:{kick:-.24,knee:-.24}}},
 krahang:{ans:"range",tip:"The Krahang swoops from the roof and hits harder. Keep your distance and its glides miss",say:"It keeps swooping at me. Don't let it get close!",fx:{bd:.26,ae:-.05}},
 mabong:{ans:"clinch",tip:"The Phi Ma Bong charges and kicks back. Clinch its neck and it can't run",say:"Ow, those hind legs! If I could only get hold of its neck…",fx:{bdk:.55}},
 phiphong:{ans:"push",tip:"The Phi Phong's nose-light dazzles you. Press in close and the light can't keep up",say:"My eyes! The further off I am, the less I can see!",fx:{ah:{punch:-.11,kick:-.11,knee:-.11,elbow:-.11}}}};
const GN_KS=Object.keys(GN);
/* offerings: ordinary ones cost baht, the others come from the market. e: hp, dmg, hit, ev, regen on her side · gh: the ghost's aim · safe: its trick never works · xp: twice what she learns */
const GN_OFF={
 tom:{n:"Khanom tom",c:200,d:"Starting health +12",e:{hp:12}},red:{n:"Red soda",c:100,d:"Damage +9%",e:{dmg:.09}},jas:{n:"Jasmine garland",c:150,d:"Dodge +4%",e:{ev:.04}},
 silk:{n:"Three-colour silk",c:800,d:"Accuracy +5%",e:{hit:.05}},boba:{n:"Bubble milk tea",c:120,d:"Recovers stamina faster",e:{regen:.1}},fry:{n:"Fried bananas",c:80,d:"Furious! Damage +16%, dodge −3%",e:{dmg:.16,ev:-.03}},
 dew:{n:"Midnight Dew",s:6,d:"The ghost's tricks fail all bout",e:{safe:1}},lotus:{n:"Glowing Lotus",s:5,d:"Starting health +20, recovers stamina faster",e:{hp:20,regen:.1}},moon:{n:"Bottled Moonlight",s:7,d:"Double experience",e:{xp:1}},
 fire:{n:"Krasue Fire",s:5,from:"krasue",d:"The ghost misses 6% more",e:{gh:-.06}},pest:{n:"Rice Pestle",s:5,from:"krahang",d:"Damage +15%",e:{dmg:.15}},shoe:{n:"Horseshoe",s:5,from:"mabong",d:"Dodge +5%, recovers stamina faster",e:{ev:.05,regen:.12}},herb:{n:"Glowing Herb",s:5,from:"phiphong",d:"Accuracy +7%",e:{hit:.07}}};
/* the rest of the market. col = keeps for good, only to look at */
const GN_SHOP={seed:{n:"Hundred-Year Banana Seed",d:"Plant it near her and Nang Tani is stronger for good",max:5,cost:n=>10+4*n},
 sleep:{n:"Sound-Sleep Charm",s:4,d:"Whole camp's fatigue −12",use:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-12,0,100))},dream:{n:"Sweet-Dream Cake",s:4,d:"Whole camp's morale +5",use:G=>roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100))},
 k1:{n:"Warding Cowrie",s:10,col:1,d:"People once carried one to ward off harm. Nang Tani sniffed it and says it's real"},k2:{n:"Tiny Phi Ta Khon Mask",s:10,col:1,d:"From the festival at Dan Sai: ghosts a whole town loves"},
 k3:{n:"Newspaper Amulet",s:6,col:1,d:"The seller swears it's powerful. Nang Tani can't stop laughing"},k4:{n:"Old Seven-Colour Silk",s:8,col:1,d:"Once tied round this camp's very first banana tree"},
 k5:{n:"Krasue Lamp",s:12,col:1,from:"krasue",d:"A soft glow, with a whiff of sour curry"},k6:{n:"Flying Rice Tray",s:12,col:1,from:"krahang",d:"It really flies. About a hand's width"},
 k7:{n:"Silver Horseshoe",s:12,col:1,from:"mabong",d:"Warm, as if it had only just arrived"},k8:{n:"Phi Phong Light in a Bottle",s:12,col:1,from:"phiphong",d:"Lovely by the bed, as long as you can't smell it"}};
const GN_COL=Object.keys(GN_SHOP).filter(k=>GN_SHOP[k].col),GN_REL={r1:"Abandoned Temple Bell",r2:"Thousand-Year Candle",r3:"Broken Boundary Stone",r4:"Sky Lantern That Never Went Out"};
/* Kru Daeng's notebook: what people used to say, and what it was good for */
const GN_BOOK={tani:["She lives in wild banana trees and dresses in green. Nobody cuts the tree she lives in, and the old folk bring sweets, incense and flowers","What she taught: thank the tree before you use it. One banana plant gives food, tools and something to kick"],
 krasue:["A head that floats out to feed at night. It likes raw food and fears thorns, so families with a newborn piled thorny branches under the house","What it taught: keep the house clean and take good care of a new mother"],
 krahang:["The Krasue's counterpart: a man who studied magic and broke its rules. Rice trays for wings, a pestle to ride","What it taught: every craft has its rules, and the more you know the more care you take"],
 mabong:["A ghost of the North, half horse, half man. It chases young men who go courting late at night","What it taught: be home before it's late, and don't walk alone"],
 phiphong:["Light shines from its nose. It smells, lives in damp undergrowth and likes raw food","What it taught: clear the weeds round the house, and never follow a strange light"]};

const gnRef=G=>roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||roster(G)[0];
const gnE=G=>{const o={hp:0,dmg:0,hit:0,ev:0,regen:0,gh:0,safe:0,xp:0};for(const k of gnSt(G).pl){const e=(GN_OFF[k]||{}).e||{};for(const x in e)o[x]+=e[x];}return o;};
{const _a=ghAlly;ghAlly=function(G,f){const id=_a(G,f),o=G.F[id],S=gnSt(G),l=gnLv(G)[0],up=(l-1)*.045+(S.it.seed||0)*.12,E=gnE(G),p={hit:{...o.pfx.hit},dmg:{...o.pfx.dmg},evade:o.pfx.evade+E.ev,regen:o.pfx.regen+E.regen};
  for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+up,3,20);for(const w of W4){p.hit[w]=(p.hit[w]||0)+E.hit;p.dmg[w]=(p.dmg[w]||0)+E.dmg;}o.pfx=p;o.hpX=(o.hpX||0)+E.hp;o.lvl=l;return id;};}
/* the trick: on while the order in her corner is not the one that undoes it; half as strong in the first round against one she has beaten before */
const gnTrick=F=>{const q=F&&F.A&&F.A.f.id==="q_tani_ally"&&F.B.f.gn;return q?{q,K:GN[q.k2&&F.round%2===0?q.k2:q.k]}:null;};
{const _n=newFight;newFight=function(fa,fb,o){const F=_n(fa,fb,o);try{if(F.A.f.id==="q_tani_ally"&&F.B.f.gn){const E=gnE(G);F.gnSafe=E.safe;for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)+E.gh;}}catch(e){}return F;};}
{const _x=fightEx;fightEx=function(F){const T=gnTrick(F);if(!T)return _x.apply(this,arguments);const s=F.gnSafe||F.A.instr===T.K.ans?0:T.q.kn&&F.round===1?.5:1;F.gnOn=s;if(F.gnSafe)return _x.apply(this,arguments);
  const A=F.A.sk,B=F.B.sk,u=T.K.fx,put=s?m=>{for(const w in u.ah||{})A.hit[w]=(A.hit[w]||0)+u.ah[w]*m;if(u.ae)A.evade+=u.ae*m;if(u.bd)for(const w of W4)B.dmg[w]=(B.dmg[w]||0)+u.bd*m;if(u.bdk)B.dmg.kick=(B.dmg.kick||0)+u.bdk*m;}:m=>{for(const w of W4)A.hit[w]=(A.hit[w]||0)+.05*m;}; /* caught out, it is easier to hit */
  const m=s||1;put(m);try{return _x.apply(this,arguments);}finally{put(-m);}};}
{const _c=aiCorner;aiCorner=function(F,me,op){const T=me===F.A?gnTrick(F):null;return T&&F.round>0&&(T.q.kn||F.round>=2)&&!F.gnSafe?gnNext(F).ans:_c.apply(this,arguments);};}
const gnNext=F=>{const q=F.B.f.gn;return GN[q.k2&&(F.round+1)%2===0?q.k2:q.k];}; /* the trick of the round to come */
/* between rounds she says what it is doing to her; an order that worked before carries a small mark */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight,T=gnTrick(F);if(T&&U&&U.care&&!U.care.done&&!ghSlv(G)){U.care.mode="off";U.care.done=true;U.care.q=.5;try{applyCare(F,.5);}catch(e){}} /* before the shrine stands there is only one thing to think about here: the order */
  const h=_c(F);if(!T||!U||!U.b||!U.b.dream)return h;if(!F.gnOn)(F.gnSaid=F.gnSaid||{})[T.K.ans]=1;const N2=gnNext(F),kn=T.q.kn||F.gnSaid&&F.gnSaid[N2.ans],t=F.gnSafe?"Your dew is working! Its tricks can't touch me":F.gnOn?T.K.say:"That's it! It's out of tricks";
  const b=`<div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${t}”</span>${gnSt(G).pl.length?`<b class="gnhp">${gnSt(G).pl.map(k=>`<i class="gni">${PIC("gn_"+k)}</i>`).join("")}</b>`:""}</div>`;
  let r=h.replace('<div class="ohead">',b+'<div class="ohead">');if(kn&&!F.gnSafe)r=r.replace(new RegExp(`(data-v="${N2.ans}"[^>]*>)`),"$1<em class=\"gnk\">Answer</em>");return r;};}

/* ---------- when ---------- */
const gnGap=G=>ghIn(G,GH_LENT())?4:7;
function gnPlan(G){const S=gnSt(G),L=GN_KS.filter(k=>!S.fr[k]&&k!==S.nk),P=L.length?L:GN_KS.filter(k=>!S.fr[k]);S.nw=gameWeek(G)+gnGap(G);S.wd=P.length?null:Math.floor(Math.random()*GH_WANDER.length);S.nk=P.length?P[Math.floor(Math.random()*P.length)]:GH_WANDER[S.wd][0];}
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=gnSt(G);if(S.on&&S.alt&&S.nw==null&&roster(G).length){gnPlan(G);S.nw=gameWeek(G)+2;}};} /* a camp that already knew her gets its first ghost night soon after this update */
const gnQuiet=(G,S)=>!S.on||!S.alt||S.sulk===1||S.pendShrine||gameWeek(G)-(S.lastAny??-99)<2||!roster(G).length;
{const _d=ghHauntDue;ghHauntDue=function(G,rng){const S=gnSt(G);if(!S.on)return false;if(!S.alt)return gameWeek(G)-(S.wakeAbs||0)>=1;return S.shrine&&S.sulk===1?_d(G,rng):false;};} /* once she boxes for the camp she only haunts it when she sulks */
{const _h=ghHaunt;ghHaunt=function(done){return gnSt(G).alt?_h(done):gnFirst(done);};}
ghOtherDue=function(){return null;}; /* the Lent visitors are nights now */
const gnBossDue=G=>{const S=gnSt(G),e=GH_LENT()[1],y=ghYear(G);return G.week>e&&G.week<=e+5&&S.bs!==(G.season||1)&&(S.f1||S.shrine)&&!(S.shrine&&y>=3&&!S.f3);};
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const S=gnSt(G),w=gameWeek(G);if(gnQuiet(G,S))return false;
  if(gnBossDue(G)){S.lastAny=w;gnBoss(done);return true;}
  if(S.nw==null)gnPlan(G);
  if(!(S.om=S.om||{})[S.nk]&&!S.kn[S.nk]&&S.wd==null&&w>=S.nw-2){S.om[S.nk]=1;S.nw=Math.max(S.nw,w+2);save();const f=ghPickFighter(G)||gnRef(G);ghPlay([N("— Something strange in the night —"),...ghSight[S.nk](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s)],done,{bg:"camp_night",look:"casual"});return true;}
  if(w>=S.nw){S.lastAny=w;gnNight(done);return true;}}}catch(e){console.error("ghost night",e);}return false;};}
/* weeks full of camp stories keep her waiting, but only for so long: a week late and the night follows the week's scenes (never in a finals week) */
window.gnLate=function(done){try{if(G&&!G.ended&&!G.casual&&G.week!==44&&G.week!==49){const S=gnSt(G),w=gameWeek(G),rest=w-(S.lastAny??-99),L=GH_LENT();if(S.on&&roster(G).length){
  if(rest>=3&&ghStory(done)){S.lastAny=w;return;}
  if(rest>=2&&S.sulk!==1&&!S.pendShrine){
    if(!S.alt){if(w-(S.wakeAbs||0)>=2){S.lastAny=w;gnFirst(done);return;}}
    else if(gnBossDue(G)&&G.week>=L[1]+3){S.lastAny=w;gnBoss(done);return;}
    else if(ghWaveDue(G)&&G.week>=L[1]-3){S.lastAny=w;ghWave(done);return;}
    else if(S.nw!=null&&w>=S.nw+1){S.lastAny=w;gnNight(done);return;}
    else{const V=rest>=4&&gnVisit(G);if(V){gnVisitPlay(V,done);return;}}}}}}catch(e){console.error("ghost late",e);}done();};
/* the two old end-of-Lent chapters of her story are that year's big night */
{const _s=ghStory;ghStory=function(done){const S=gnSt(G),a=S.f1,b=S.f3;return _s(()=>{if(!a&&S.f1||!b&&S.f3){S.bs=G.season||1;gnRelic(S);S.sh+=10;save();gnShop(done);}else done&&done();});};}
const gnRelic=S=>{const k=Object.keys(GN_REL).find(k=>!S.it[k]);if(k)S.it[k]=1;return k;};

/* ---------- the first night: another ghost climbs on what is hers, and she asks for somebody in her corner; it can be slept through ---------- */
function gnFirst(done){const S=gnSt(G),f=gnRef(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();const W={};
  const end=(win,F,by)=>{S.alt=1;S.sh+=win==null?0:win?3:2;if(win){S.wins++;S.kn.krahang=(S.kn.krahang||0)+1;}gnPlan(G);S.nw=gameWeek(G)+3;save();
    ghPlay([...(win==null?[MY("I'm sorry about the banana trees… tomorrow I'll tell everyone to go easy"),TN("…So you do know how to apologise. Better than I expected","neutral")]:[TN(by?pk(GH_SUB_W).replace("{f}",by.name):win?"Hee hee, you're not bad in a corner …I'll let you off half the rent":"I only slipped on a banana leaf! …But thank you for standing there with me",win?"smile":"shy")]),
      GMOFF(),MORNING(),C("This morning I set out an old table and a red soda for her by the banana trees. It's only right to say sorry"),{n:"nar",t:"That night, half the red soda is gone",bg:"camp_night"},
      TN("I'm not doing this to help you. But any ghost that sets foot on my ground, I'll chase off myself","angry_smile"),N("Tap the table by the banana trees in the camp picture to see how Nang Tani is doing and set out offerings before the next ghost night")],done,{bg:"dream",look:"casual"});};
  ghPlay([...GH_OPEN[1],TN("Three hundred kicks a day on my tree… Tonight I've come for the rent","angry_smile"),N("Before she can finish, a black shadow glides down from the roof and lands in the middle of the ring"),{n:"npc",who:GH_NAME.krahang,t:GH_SOUND.krahang},
    TN("…Who said you could step onto my ground?","scary"),TN("You there, come and stand in my corner. I've never had anyone in my corner before","shy"),
    {choice:[{t:"Stand in Nang Tani's corner",fx:()=>{W.go=1;}},{t:"Apologise to Nang Tani and go back to sleep",fx:()=>{W.go=0;}}]}],()=>{if(W.go)gnBout({k:"krahang",adj:-1.6,live:1,bg:"bg_dream.webp"},end);else end(null);},{bg:"dream_room",look:"casual"});}

/* ---------- a ghost night ---------- */
const GN_IN=["Three dogs next door howl together, then not a sound. In the dream a ring stands in the middle of a banana grove","Two in the morning. There is a smell of incense nobody lit. In the dream you stand beside a ring in the banana grove","A cold wind blows through the banana trees though every window is shut. In the grove the ring lights come on one by one"];
const GN_GO=["Here comes another. You take my corner","This camp already has a spirit. Who said you could come in?","I'm just getting hungry. Let's finish this and go to the market"];
const GN_W=["Off you go! And tell the others this place is guarded","Hee hee, I got better again. Did you see?","You're not bad in a corner"],GN_L=["It was stronger than I thought. Feed me first next time","I just slipped! …Don't tell anyone","Remember its trick. Next time we pay it back"];
/* v1.91.634 (Man, 3 Jan 2027: "make Nang Tani fight first, before our fighters"): she opens every ghost bout. If she goes down, the camp's best one may climb in once, against what is left of the ghost.
   cb(win, F, by): by = the fighter who finished it, or null when she did */
const GH_SUB_T=["Let me rest a moment… Somebody go up for me","It's almost done for. Give me a hand","My foot's caught in my sash! Don't let it get away yet"];
const GH_SUB_W=["{f}'s not bad …But I tired it out first. Remember that","This camp really does kick hard. Now you see why I complain every day","Thank you, {f} …You may kick my tree five times tomorrow. On the house"];
function ghSub(F,bg,cb){const f=gnRef(G),q=F&&F.B&&F.B.f;if(!f||!q){cb(false,F,null);return;}const W={go:0},left=clamp((F.B.hp||50)/(F.B.hp0||100),.3,.85);
  ghPlay([TN(pk(GH_SUB_T),"angry"),N((GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name)),{choice:[{t:`${f.name} takes over`,fx:()=>{W.go=1;}},{t:"That's enough for tonight",fx:()=>{W.go=0;}}]}],()=>{if(!W.go){cb(false,F,null);return;}
    const id=q.id;G.F[id]=q;q.__ladHp=left;q.fatigue=0;const bk={id:"bsub"+gameWeek(G)+(W.n=Math.floor(Math.random()*1e4)),a:f.id,b:id,week:G.week,tier:"gnight",rounds:2,ev:1,dream:1,ctrl:true,waiDone:true,bg:bg||"bg_dream.webp"};
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}delete q.__ladHp;delete G.F[id];const F2=LASTF,w=dmWinFrom(F2)==="A";cb(w,w?F2:F,w?f:null);});},{bg:"dream",look:"casual"});}
/* one bout of hers: live with the player in the corner, or decided while he sleeps on */
function gnBout(o,cb){const ref=gnRef(G),m0=ghSt(G).merit,qid=ghFoe(G,o.k,ref),q=G.F[qid],a=ghAlly(G,ref);for(const [x] of ATTRS)q.a[x]=clamp(q.a[x]+(o.adj||0)+Math.min(1.2,(gnLv(G)[0]-1)*.055),3,19.9);q.name=q.full=o.name||GH_NAME[o.k];q.hpX=o.hp||0;q.gn={k:o.k,k2:o.k2,kn:o.kn?1:0};if(o.k2)q.sprite="boss_"+o.k; /* the big ones have their own look: a/boss_<id>_sheet.webp (code-made stand-ins until Codex's art arrives, same file names) */
  const end=F=>{delete G.F[qid];delete G.F[a];const w=dmWinFrom(F)==="A";if(!w&&o.live)ghSub(F,o.bg,cb);else cb(w,F,null);};
  if(!o.live){end(quickFight(G.F[a],q,(G.seed^0x71e3)+gameWeek(G)*29,GH_ROUNDS));return;}
  const bk={id:"bgn"+gameWeek(G),a,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:true,waiDone:true,bg:o.bg};
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}end(LASTF);});}
/* what a night gives: shells, what she learnt, a little merit; the plates are empty again */
function gnGain(S,win,F,x){const l0=gnLv(G)[0],E=gnE(G),ko=win&&F&&F.result&&/KO/.test(F.result.type||""),sh=(win?5:2)+(ko?2:0)+(x||0);S.sh+=sh;S.ex+=(win?3:2)*(E.xp?2:1)+(x?4:0);S.pl=[];S.haunts++;if(win)S.wins++;S.tb=clamp((S.tb||0)+(win?2:1),0,ghCap(G));if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
  const l1=gnLv(G)[0],nw=GN_AUTO.filter(([k,v])=>v>l0&&v<=l1).map(([k])=>GH_TREE.find(n=>n.k===k).n);return [N(`You receive ${sh} ghost cowries ${ko?" (2 extra for the knockout)":""}`),...(l1>l0?[N(`Nang Tani is now Lv.${l1}${nw.length?` · new move: ${nw.join(" ")}`:""}`)]:[])];}
function gnNight(done){const S=gnSt(G),k=S.nk,wd=S.wd!=null?GH_WANDER[S.wd]:null,nm=wd?wd[1]:GH_NAME[k],kn=(S.kn[k]||0)>0,W={live:1};(S.ogSeen=S.ogSeen||{})[k]=G.season||1;
  ghPlay([N(pk(GN_IN)),{n:"npc",who:nm,t:wd?wd[2]:GH_SOUND[k]},TN(pk(GN_GO),"angry_smile"),...(kn?[N(`Kru Daeng's ghost book: ${GN[k].tip}`)]:[]),
    {choice:[{t:"Stand in Nang Tani's corner",fx:()=>{W.live=1;}},{t:"Sleep on and let Nang Tani handle it",fx:()=>{W.live=0;}}]}],()=>
    gnBout({k,name:nm,kn,live:W.live,adj:wd?.35:0,bg:"bg_dream.webp"},(win,F,by)=>{if(win)S.kn[k]=(S.kn[k]||0)+1;gnPlan(G);const g=gnGain(S,win,F),fr=win&&!wd&&!S.fr[k]&&S.kn[k]>=3;
      ghPlay([TN(by?pk(GH_SUB_W).replace("{f}",by.name):pk(win?GN_W:GN_L),win?"smile":"angry"),...g],()=>fr?gnFree(k,()=>gnShop(done)):gnShop(done),{bg:"dream",look:"casual"});}),{bg:"dream",look:"casual"});}
TIER.gnight={...TIER.dream,name:"Ghost night"};TIER_BG.gnight="bg_dream.webp";BGIMG.ghost_banyan="bg_ghost_banyan.webp";BGIMG.ghost_ruin="bg_ghost_ruin.webp";

/* ---------- three wins: what still ties it here ---------- */
const GN_KNOT={
 krasue:{who:"Krasue",a:["When I was alive I cooked for the whole village. Everyone went home full… and nobody ever asked if I had eaten","So I've been hungry ever since"],o:"Eat with me? I cooked extra rice",z:["…“Have you eaten yet?” I waited a hundred years to hear that","I'm full… next time let me cook for you"]},
 krahang:{who:"Krahang",a:["I learned the craft so I could fly home each night and see my child. But I flew too high… every roof looks the same from up there","I can't tell which one is mine any more"],o:"Then I'll keep a lamp lit on the camp roof every night",z:["One light, waiting for me… that's as good as having a home","I'll take Auntie Taew's trays back to her"]},
 mabong:{who:"Phi Ma Bong",a:["I promised a girl I'd reach her before dawn… so I run every night, and I've never once made it","She must have been so angry with me"],o:"The abbot told me about an old woman who made merit on every holy day of her life, for a sweetheart who never arrived",z:["……She was waiting for me? She wasn't angry?","Neigh… so I can stop running now?"]},
 phiphong:{who:"Phi Phong",a:["This light was never meant to scare anyone. I'm looking for something… my wedding ring fell in the ditch by your camp","I've been searching with this light for decades"],o:"Tomorrow the whole camp will climb down and look for it",z:["Sniff… I'm not crying. My nose is always like this","The gold hasn't faded at all… thank you. From now on I'll light the way when you lose things"]}};
function gnFree(k,done){const S=gnSt(G),X=GN_KNOT[k],n=t=>({n:"npc",who:X.who,t});S.fr[k]=G.season||1;S.merit=clamp(S.merit+6,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));gnPlan(G);save();
  ghPlay([N(`${X.who} doesn't run off this time, but sits down beside the ring`),MY("Is something still holding you here?"),...X.a.map(n),{choice:[{t:X.o,then:[]},{t:"Put your palms together and share your merit",then:[N("You put your palms together. Nang Tani does the same. For the first time the whole banana grove is perfectly quiet")]}]},...X.z.map(n),TN("You… can't chase a ghost off to save your life. You only know how to invite them in","shy"),
    N(`${X.who} has given up haunting and opened a stall at the 3 a.m. ghost market instead · camp merit +6`)],done,{bg:"dream",look:"casual"});}

/* ---------- the big one, once a year, the night Lent ends ---------- */
const GN_BOSS=[["krahang","mabong","Old Krahang of the Temple Yard","I was circling this temple before your great-grandfather was born"],["mabong","krasue","Red-Eyed Ma Bong","My hooves are heard in seven villages. There's nowhere to run"],["krasue","phiphong","The Thousand-Year Krasue","I was floating above that pagoda before there was a pagoda"],["phiphong","krahang","Phi Phong the Field-Burner","Tonight my nose will light up the whole field"]];
function gnBoss(done){const S=gnSt(G),B=GN_BOSS[((S.bn||0))%4],W={go:0};S.bs=G.season||1;save();
  ghPlay([N("The night Lent ends, a full moon. In the dream an old ring stands in the yard of an abandoned temple, and every spectator is a shadow"),{n:"npc",who:B[2],t:B[3]},TN("This one's the real thing… it has two tricks and swaps them every round. Do we fight? It's up to you","angry"),
    {choice:[{t:"Accept, and stand in Nang Tani's corner",fx:()=>{W.go=1;}},{t:"Not this year",fx:()=>{W.go=0;},then:[TN("Fine. It'll be back next year anyway. Go to sleep","neutral")]}]}],()=>{if(!W.go){done();return;}S.bn=(S.bn||0)+1;
    gnBout({k:B[0],k2:B[1],name:B[2],live:1,adj:1.1,hp:12,kn:(S.kn[B[0]]||0)>0&&(S.kn[B[1]]||0)>0,bg:"bg_ghost_ruin.webp"},(win,F,by)=>{const g=gnGain(S,win,F,win?10:3),r=win?gnRelic(S):null;if(win)S.bw=(S.bw||0)+1;save();
      ghPlay([TN(by?"We won! …Let's call it a shared win. Half of it is yours":win?"I won! I beat that one! You saw it, didn't you? Say you saw it!":"So close… just a little more. I'll get it back next year",win?"smile":"angry"),...g,...(r?[N(`You find “${GN_REL[r]}” lying in the middle of the ring. Nang Tani is keeping it for you`)]:[])],()=>gnShop(done),{bg:"ghost_ruin",look:"casual"});});},{bg:"ghost_ruin",look:"casual"});}

/* ---------- the 3 a.m. market: open only now ---------- */
const gnPic=k=>`<i class="gni">${PIC("gn_"+k)}</i>`,gnSh=n=>`<span class="gnc">${PIC("gn_shell")}<b class="num">${n}</b></span>`;
const gnCost=(S,k)=>{const o=GN_OFF[k]||GN_SHOP[k];return o.cost?o.cost(S.it[k]||0):o.s;};
const gnStock=S=>[...Object.keys(GN_OFF).filter(k=>GN_OFF[k].s),...Object.keys(GN_SHOP)].filter(k=>{const o=GN_OFF[k]||GN_SHOP[k];return (!o.from||S.fr[o.from])&&!(o.col&&S.it[k])&&!(o.max&&(S.it[k]||0)>=o.max);});
function gnShop(done){UI.gnDone=done;UI.gnW=gameWeek(G);UI.gnSay=null;UI.modal={type:"ghmkt"};render();} /* v1.91.634: the market has its own tune (ghostmus.js) */
const GN_HI=["The ghost market opens at three and shuts at cockcrow. Choose quickly","Ghost cowries are no good by day. The papaya salad stall won't take them","No receipts here, but nobody dares cheat me"];
XMODAL.ghmkt=()=>{const S=gnSt(G),L=gnStock(S),fr=GN_KS.filter(k=>S.fr[k]),row=k=>{const o=GN_OFF[k]||GN_SHOP[k],c=gnCost(S,k),h=S.it[k]||0;return `<button class="gnr" data-act="gnbuy" data-v="${k}" ${S.sh<c?"disabled":""}>${gnPic(k)}<span><b>${o.n}${h&&!o.col?` <em>have ${h}</em>`:""}</b><small>${o.d}</small></span>${gnSh(c)}</button>`;},
  sec=(t,A)=>A.length?`<h3>${t}</h3><div class="gnl">${A.map(row).join("")}</div>`:"";
  return {foot:false,body:`<div class="gnm"><div class="gnmh"><h2>3 a.m. ghost market</h2>${gnSh(S.sh)}</div><div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${UI.gnSay||GN_HI[(S.haunts||0)%GN_HI.length]}”</span></div>
   ${fr.length?`<p class="meta">Stalls run by: ${fr.map(k=>GH_NAME[k]).join(" · ")}</p>`:""}${sec("Offerings for Nang Tani",L.filter(k=>GN_OFF[k]||k==="seed"))}${sec("For the camp",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].use))}${sec("Keepsakes",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].col))}
   <button class="btn primary gnbye" data-act="gnbye">The rooster crows, back to bed</button></div>`};};
const gnBye=()=>{const d=UI.gnDone;UI.gnDone=null;UI.modal=null;try{AU.startMusic("hub");}catch(e){}save();if(d)d();else render();};
{const _x=ACT.closeModal,_b=ACT.closeModalBg;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="ghmkt")return gnBye();return _x.apply(this,arguments);};ACT.closeModalBg=function(){if(UI.modal&&UI.modal.type==="ghmkt")return;return _b.apply(this,arguments);};}
Object.assign(ACT,{gnbye:gnBye,gnbuy:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k]||GN_SHOP[k];if(!UI.gnDone||!o||!gnStock(S).includes(k))return;const c=gnCost(S,k);if(S.sh<c)return;S.sh-=c;if(o.use){o.use(G);UI.gnSay=k==="sleep"?"Hang one over every bed":"Tomorrow morning they'll all be smiling and not know why";}else{S.it[k]=(S.it[k]||0)+1;UI.gnSay=o.col?GN_COL.every(x=>S.it[x])?"That's every last one! I'll invite the fireflies to come and stay":"Leave it with me, I'll look after it":k==="seed"?"A hundred years… this seed is older than Kru Daeng":"Good stuff! Don't forget to set it out for me before the ghost night";}try{AU.sfx("coin");}catch(e){}save();render();}});

/* ---------- her table, later her shrine ---------- */
const gnHas=G=>{const S=G&&G.gh;return !!(S&&S.on&&(S.shrine||gnSt(G).alt));};
function gnStats(G){const r=gnRef(G);if(!r)return null;const id=ghAlly(G,r),a={...G.F[id].a};delete G.F[id];return a;}

/* ---------- v1.91.578 (Man: "I can't talk to Nang Tani any more; a mind link at her shrine, she could come and thank us in a dream if we give often, or ask for something") ----------
   Once a week the player can reach her from her table (before the shrine) or her shrine: free, and it does not use up the week. Now and then she asks for one thing; it is marked on the
   offerings until it is given. Every few weeks of giving she comes into a dream to say thank you, with something small. */
const GN_WISH={tom:["I dreamed of khanom tom… Ghosts dream too, you know","Khanom tom! I was only mumbling. You remembered?"],red:["So hot… A glass of red soda, with lots of ice","So refreshing! Didn't I tell you? Ghosts feel the heat too"],jas:["My old garland has wilted. I'm not complaining. Just letting you know","A new one! …I won't take it off until it wilts again"],
 silk:["This silk has faded. The ghosts at other houses get a new one every year","Such bright colors! Tonight I'll walk past the other houses very slowly"],boba:["That cup with the black beads in it… your kids slurp it so loudly every evening","You slurp it like this, right? …Sluuurp! Hee hee. Now I understand the kids"]};
const gnAsk=S=>{const a=S.ask;if(!a)return null;if(gameWeek(G)-a.w>5){S.ask=null;S.askN=gameWeek(G)+4;return null;}return a.k;};
const GN_IDLE=["My banana leaves are extra pretty today. Did you notice?","I counted stars until dawn. I got to three thousand, then lost count","Hear the heavy bags? That's my alarm clock","Seven ants walked across my plate. I let them. I'm in a kind mood today","Who cooks instant noodles at 2 a.m.? I can smell it from my grove"];
function gnMindHTML(S){const k=gnAsk(S),used=S.mindW===gameWeek(G),sulk=S.sulk===1;return `<div class="gnmd${k?" ask":""}"><p>“${sulk?"……(She turns her back on you)":k?GN_WISH[k][0]:GN_IDLE[gameWeek(G)%GN_IDLE.length]}”</p><button class="btn sm ${used||sulk?"":"gold"}" data-act="gnmind" ${used||sulk?"disabled":""}>${used?"Chatted":"Mind link"}</button></div>`;}
/* before the shrine: eight talks of her table days, then the ones that fit anywhere */
const TT0=[
 {k:"t_table",o:[TN("One leg of this table is a bit short. My red soda tilts every night","neutral")],c:[["I'll put some wood under it",3,"…No one has ever bent down to look at my table leg before","shy"],["A tilt looks cool",1,"Cool and spilled are only a hair apart","angry_smile"],["I'll buy you a new table",2,"No. I'm getting used to this one","smile"]]},
 {k:"t_cat",o:[TN("A cat naps at the foot of my tree every afternoon. It can see me. It just doesn't care","angry")],c:[["That's cats for you",2,"A hundred-year-old ghost, beaten by a three-year-old cat… Don't tell anyone","shy"],["It means it trusts you",3,"…Really? Then I'll shade it from the sun tomorrow","smile"],["I'll shoo it away",0,"Don't you dare! I was only grumbling","angry"]]},
 {k:"t_wifi",o:[TN("One of your kids stands by my tree every night holding a flat thing, saying “the signal's good here.” What signal am I sending?","neutral")],c:[["You're the camp's signal tower",3,"I'm a tower… the prettiest tower, right? Answer quickly","smile"],["They're watching fight clips",2,"I peek from behind too. Last night I cheered for the blue corner. We lost","angry_smile"],["I'll tell them to stand elsewhere",0,"No need… It's quiet late at night. It's nice when someone stands there","shy"]]},
 {k:"t_punch",o:[TN("Last night I practised a straight punch the way your coach teaches. Three banana leaves tore","angry_smile")],c:[["Can I see them?",3,"Hup! …That breeze on your face just now? My punch","smile"],["Turn your hips too",2,"I'm not sure I have hips… but I'll try","neutral"],["Poor banana leaves",1,"I've apologised to them. They're like my hair, after all","shy"]]},
 {k:"t_name",o:[TN("You call me Nang Tani. Your coach calls me Lady. The kids say “that tree there”… I like the first one best","neutral")],c:[["Do you have another name?",2,"I used to… I'll tell you when we're closer. If I still remember it","shy"],["Can I call you Miss Tani?",3,"Miss Tani… far too polite. Say it again","smile"],["That tree there",-1,"……Sleep on your left side tonight. I'll be sitting on the right","scary"]]},
 {k:"t_rain",o:[TN("Whenever it rains, the kids all run under the roof. Nobody ever brings me an umbrella","neutral")],c:[["Do ghosts get wet?",1,"No. But it's the thought that counts","angry_smile"],["I'll stick an umbrella there for you",3,"…Green. I get to choose, right?","shy"],["Don't banana trees like rain?",2,"We do. But it's nice to be asked","smile"]]},
 {k:"t_shrine",o:[TN("The bodhi tree by the temple has a whole shrine, with stairs. I'm not jealous. Just saying","angry_smile")],c:[["I'll build you one too",3,"I didn't ask! …One with a porch, so I can swing my feet","shy"],["How do we get one?",2,"Make plenty of merit for the camp. Then the Luang Pho will come walking by","smile"],["The table's fine",0,"…It is fine. It's only short one leg","neutral"]]},
 {k:"t_door",o:[TN("Entering a dream is like knocking on a door. Some lock it, some leave it wide open. Yours is wide open. And messy","angry_smile")],c:[["Messy how?",2,"Nothing but numbers and food. I tripped over receipts three times","smile"],["I'll tidy up next time",3,"Just leave me a chair","shy"],["I'm locking the door",0,"Go ahead. I'll use the window","scary"]]}];
function gnMind(){const S=gnSt(G),w=gameWeek(G);if(!gnHas(G)||S.mindW===w||S.sulk===1)return;const back=()=>{UI.modal={type:"ghshrine"};render();};UI.modal=null;if(S.shrine){ghTalk(back);return;}
  S.mindW=w;S.tt=S.tt||[];const first=!S.mind1;S.mind1=1;const ok=TT.filter(t=>["green","lotto","daeng","radio","girls","fear","moon","slang"].includes(t.k));let pool=TT0.filter(t=>!S.tt.includes(t.k));if(!pool.length)pool=ok.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TT0;}
  const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([...(first?[N("You rest your hand on the wooden table, close your eyes and call out in your mind. The wind by the banana grove stops"),TN("…Hey! Who's knocking on my head?","angry"),MY("It's me, the manager"),TN("Humans can send thoughts too? …Knock softly. Even I get startled","shy")]:[N("You rest your hand on the wooden table, close your eyes and call out in your mind. A green light drifts slowly out of the banana grove")]),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},{inject:()=>[N(`Closeness with Nang Tani ${S.tb}`)]}],back,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{gnmind:()=>{AU.sfx("bell1");gnMind();}});
const GN_THX=[
 {at:3,sh:3,s:()=>[N("No dogs howl tonight. In the dream there's the old wooden table, and every plate is spotless"),TN("I washed them myself. See? Ghosts can do dishes","smile"),TN("…Thank you for not forgetting me","shy")]},
 {at:8,sh:5,s:()=>[N("In the dream, a banana leaf folded into a tiny boxing glove lies on your pillow"),TN("I folded it for you. You've given me things eight times. I've been counting","shy"),TN("Take these cowries too. I found them at the foot of my tree. I didn't steal them","angry_smile")]},
 {at:15,sh:3,rest:6,s:()=>[N("You dream you walk into the kitchen. Nang Tani has her back to you, stirring a pot"),TN("Khao tom mat. I wrapped fifteen of them myself, one for each gift you gave me","smile"),MY("Ghosts can cook?"),TN("We can, but you can only eat it in dreams. Hurry, before the rooster crows","angry_smile"),N("The next morning, everyone in camp says they woke up strangely full")]},
 {at:24,sh:8,s:()=>[N("In the dream, Nang Tani sits by your bed counting on her fingers"),TN("Twenty-four times… Even your grandfather never gave me this much","shy"),TN("Don't tell him. He'd be hurt","angry_smile"),N("Far away, an old man laughs softly")]},
 {at:36,sh:10,s:()=>[N("You dream of the camp just before dawn. The whole banana grove is in flower at once"),TN("I usually bloom one tree at a time. Tonight I wanted to show off","smile"),TN("All of this is yours …and no making curry out of it","angry_smile")]}];
const GN_THX2={sh:4,s:()=>[N("A cool breeze passes over the bed, with a faint scent of jasmine"),TN("It's nothing. I only stopped by to say thank you. Go back to sleep","smile")]};
/* thanks first, then a wish; at most one of them, and never on top of another ghost scene */
const gnVisit=G=>{const S=gnSt(G),w=gameWeek(G);if(!S.on||!gnHas(G)||S.sulk===1||w-(S.lastAny??-99)<2||w-(S.visAbs??-99)<3)return null;const i=S.thx||0,T=GN_THX[i];if(T?(S.gv||0)>=T.at:(S.gv||0)>=36+14*(i-GN_THX.length+1))return {k:"thx",T:T||GN_THX2};
  if(S.askN==null)S.askN=w+2;return !gnAsk(S)&&w>=S.askN?{k:"ask"}:null;};
function gnVisitPlay(V,done){const S=gnSt(G),w=gameWeek(G);S.visAbs=w;S.lastAny=w;
  if(V.k==="thx"){const T=V.T;S.thx=(S.thx||0)+1;S.sh=(S.sh||0)+T.sh;if(T.rest)for(const f of roster(G))f.fatigue=clamp(f.fatigue-T.rest,0,100);save();ghPlay([...T.s(),N(`You receive ${T.sh} ghost cowries ${T.rest?` · Whole camp's fatigue −${T.rest}`:""}`)],done,{bg:"dream_room",look:"casual",tf:1});return;}
  const L=Object.keys(GN_WISH).filter(k=>k!==S.askL&&!S.pl.includes(k)),k=L[Math.floor(Math.random()*L.length)]||"tom";S.ask={k,w};S.askL=k;save();ghPlay([N("Two in the morning. A soft knock on the headboard"),TN(GN_WISH[k][0],k==="jas"||k==="silk"?"shy":"neutral"),N(`Nang Tani would like ${GN_OFF[k].n}. Leave it at ${S.shrine?"the shrine":"Nang Tani's table"}`)],done,{bg:"dream_room",look:"casual",tf:1});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const V=gnVisit(G);if(V){gnVisitPlay(V,done);return true;}}}catch(e){console.error("tani visit",e);}return false;};}
/* v1.91.587 (Man): the first thing she is given each week is what brings her closer; the rows say so until it has been given */
const gnTb=k=>(GH_GIFTS.find(q=>q.k===k)||{tb:4}).tb;
const GN_TABS=[["o","Make an offering"],["s","Skill"],["b","Ghost book"]];
function ghShrineHTML(){const S=gnSt(G),t=UI.gnTab||"o",[l,x,n]=gnLv(G),lv=ghSlv(G),a=gnStats(G)||{},wk=S.nw==null?null:Math.max(1,S.nw-gameWeek(G)),used=S.giftW===gameWeek(G);
  const bar=(k,v)=>`<div class="gnb"><span>${k}</span><i><b style="width:${Math.min(100,v*5)}%"></b></i><em class="num">${v.toFixed(1)}</em></div>`;
  const head=`<h2>${lv?"Nang Tani's shrine":"Nang Tani's table"}</h2><div class="gnt"><img class="face" src="${taniFace()}" alt=""><div><b>${TANI} Lv.${l}</b><i class="gnx" role="img" aria-label="${x}/${n}"><b style="width:${l>=GN_LV?100:x/n*100}%"></b></i><small>Closeness ${S.tb||0} · Camp merit ${S.merit}</small></div>${taniFitBtn(gnSh(S.sh))}</div>
   ${gnMindHTML(S)}<div class="seg gntabs" role="group">${GN_TABS.map(([k,v])=>`<button data-act="gntab" data-v="${k}" aria-pressed="${t===k}">${v}</button>`).join("")}</div>`;
  let b="";
  if(t==="o"){const pl=[0,1,2].map(i=>{const k=S.pl[i];return k?`<div class="gnp">${gnPic(k)}<small>${GN_OFF[k].n}</small></div>`:`<div class="gnp no"><small>Empty plate</small></div>`;}).join("");
    const wn=gnAsk(S),row=k=>{const o=GN_OFF[k],h=S.it[k]||0,on=S.pl.includes(k),no=on||S.pl.length>=3&&wn!==k||(o.s?!h:G.cash<o.c);return `<button class="gnr${wn===k&&!on?" want":""}" data-act="gnoff" data-v="${k}" ${no?"disabled":""}>${gnPic(k)}<span><b>${o.n}</b><small>${o.d}</small></span><em>${on?"On a plate":o.s?`Have ${h}`:fmt(o.c)}${hb&&!no&&gnTb(k)>0?` <i class="gnhh">♥+${gnTb(k)}</i>`:""}</em></button>`;},hb=!used&&S.sulk!==1&&(S.tb||0)<ghCap(G);
    b=`<p class="gnw">${S.sulk===1?"Nang Tani is sulking. Bring camp merit back to 45 first":wk==null?"":`Next ghost night: ${S.wd!=null?GH_WANDER[S.wd][1]:S.kn[S.nk]||S.om&&S.om[S.nk]?GH_NAME[S.nk]:"no telling who will come"} · in about ${wk} weeks`}</p><div class="gnpl">${pl}</div>
     <div class="gnl of">${Object.keys(GN_OFF).filter(k=>!GN_OFF[k].s||S.it[k]||S.pl.includes(k)).map(row).join("")}</div>`;}
  else if(t==="s"){const T=gnTk(G),nx=GH_SLV[lv+1];
    b=`<p class="meta">She watches us train every night. As the camp gets better, so does she</p>${bar("Punch",a.punch||0)}${bar("Kick",a.kick||0)}${bar("Knee/elbow",((a.knee||0)+(a.elbow||0))/2)}${bar("Guard",((a.guard||0)+(a.counter||0))/2)}${bar("Endurance",((a.stamina||0)+(a.dur||0))/2)}
     ${lv?(nx?`<div class="ghup"><div><b>Shrine Lv.${lv} ▸ ${nx.n}</b><small>${nx.d}</small></div><button class="btn primary" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>Upgrade ${fmt(nx.c)}</button></div>`:`<p class="meta">Shrine Lv.5, as grand as it gets</p>`):""}
     <h3>Her moves</h3><div class="gnl two">${GN_AUTO.map(([k,v])=>{const m=GH_TREE.find(q=>q.k===k),on=T[k];return `<div class="gnv${on?" on":""}"><b>${m.n}</b><small>${on?m.d:`Lv.${v}`}</small></div>`;}).join("")}</div>`;}
  else{const own=GN_COL.filter(k=>S.it[k]),rel=Object.keys(GN_REL).filter(k=>S.it[k]);
    b=`${["tani",...GN_KS].map(k=>{const w=S.kn[k]||0,on=k==="tani"||w||S.om&&S.om[k];return `<div class="gnk2${on?"":" no"}"><b>${on?GH_NAME[k]:"???"}</b>${k==="tani"?"":`<em>${S.fr[k]?"A friend now":`Won ${Math.min(3,w)}/3`}</em>`}${on?`<p>${GN_BOOK[k][0]}</p><p class="v">${GN_BOOK[k][1]}</p>${w?`<p class="t">${GN[k].tip}</p>`:""}`:""}</div>`;}).join("")}
     <h3>Keepsakes ${own.length+rel.length}/${GN_COL.length+4}</h3><div class="gncol">${own.map(k=>`<div>${gnPic(k)}<small>${GN_SHOP[k].n}</small></div>`).join("")}${rel.map(k=>`<div>${gnPic(k)}<small>${GN_REL[k]}</small></div>`).join("")||(own.length?"":"<p class=\"meta\">Sold at the 3 a.m. ghost market, open only after a ghost bout</p>")}</div>`;}
  return `<div class="gnm">${head}${b}</div>`;}
Object.assign(ACT,{ghshrine:()=>{if(!gnHas(G))return;UI.modal={type:"ghshrine"};UI.gnTab="o";AU.sfx("ui");render();},gntab:d=>{UI.gnTab=d.v;AU.sfx("ui");render();},
 gnoff:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k];if(!o||S.pl.includes(k)||S.pl.length>=3&&gnAsk(S)!==k)return;if(o.s){if(!S.it[k])return;S.it[k]--;}else{if(G.cash<o.c)return;G.cash-=o.c;}if(S.pl.length<3)S.pl.push(k);
   if(S.giftW!==gameWeek(G)){S.giftW=gameWeek(G);const g=GH_GIFTS.find(q=>q.k===k)||{tb:4,m:2,r:["A curiosity from the ghost market… you choose well"]};S.tb=clamp((S.tb||0)+g.tb,0,ghCap(G));S.merit=clamp(S.merit+g.m,0,GH_MAX);S.gv=(S.gv||0)+1;if(gnAsk(S)!==k)toast(`${TANI}: “${pk(g.r)}”`);}if(gnAsk(S)===k){S.ask=null;S.askN=gameWeek(G)+6+Math.floor(Math.random()*4);S.tb=clamp((S.tb||0)+3,0,ghCap(G));S.sh=(S.sh||0)+2;toast(`${TANI}: “${GN_WISH[k][1]}” · Ghost cowries +2`);}try{AU.sfx("bell1");}catch(e){}save();render();}});
/* tap it in the camp picture (320×180 units; src/micro.js asks first) */
window.gnTap=(x,y)=>{if(!gnHas(G)||UI.modal||UI.campBack||x<286||x>320||y<104||y>144)return false;ACT.ghshrine({});return true;};
/* drawn until the real shrine stands: a small old table with a glass of red soda and a candle; the fireflies come once every keepsake is found */
window.gnAltar=(ctx,S,t)=>{const s=G&&G.gh,P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.ceil(w*S),Math.ceil(h*S));};if(!s)return;
  if(s.alt&&!s.shrine){const D=["..........kkk.......","....kkk..kEEk..kkk..","..kkEEekkEeek.kEEekk","kkEEeeekkEefkkEeeefk","kEeefffkEefkkEeeffkk","kefkkkkfkefkEefkkkkk","kk...kkfkekkefk.....",".......kkekkfk......",".......kmEekkk......",".......kmEek........",".......kmEek........",".......kmeek........",".......kmeek........",".......kmeek........"],C={k:"#17251a",E:"#8fd66a",e:"#4fae4a",f:"#2c7a3c",m:"#7fa04a"};
    D.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(C[r[x]])P(299+x,110+y*1.9,1.05,2,C[r[x]]);}); /* the banana clump, and in front of it the table: red soda, a khanom tom, a candle */
    P(289,125,21,4,"#2a1608");P(290,126,19,1,"#d79a5a");P(290,127,19,1,"#8a5a32");P(290,129,3,8,"#2a1608");P(291,129,1,7,"#8a5a32");P(306,129,3,8,"#2a1608");P(307,129,1,7,"#8a5a32");
    P(292,118,5,8,"#2a1608");P(293,119,3,6,"#e23b4e");P(293,119,1,5,"#ff9aa6");P(294,116,1,3,"#fff6e6");P(298,122,5,4,"#2a1608");P(299,123,3,2,"#fff6e6");P(304,119,3,7,"#2a1608");P(305,121,1,4,"#fff6e6");P(305,Math.floor(t/180)%2?118:119,1,2,"#ffd34a");}
  if(s.it&&GN_COL.every(k=>s.it[k]))for(let i=0;i<5;i++){const a=t/900+i*1.7;if(Math.sin(t/300+i*2)>0)P(303+Math.cos(a)*13,122+Math.sin(a*1.3)*9,1,1,"#d8ff7a");}};

/* Man (3 Dec 2026): Tani's card always sits last in the People tab, even if a later module adds people — this wrapper goes on after every file has loaded */
setTimeout(()=>{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const m=h.match(/<div class="pcard ghcard">[\s\S]*?<\/div>[\s\S]*?<\/div>/);if(!m)return h;const rest=h.slice(0,m.index)+h.slice(m.index+m[0].length);return rest+m[0];}catch(e){return h;}};},0);
/* ---------- v1.91.326 (Man: "he keeps coming back to challenge Nang Tani, and the player gets to control her") ----------
   หมอผีเปลี่ยน turns up on his own every couple of months to duel Tani at the banana grove. The player stands in her corner and
   calls her moves (always — no closeness needed), or watches from behind a post. Low stakes: he drops his fee when he loses,
   nobody gets a fever when he wins. Art: npc_morphi{,_confident,_scared}, morphi_sheet, morphi_water / morphi_rice specials. */
QK.morphi={fst:"pressure",name:MP,sprite:"morphi",lvl:.2,tilt:{punch:1.5,elbow:1.5,power:1,iq:1,kick:-1,foot:-1.5},color:"#3b3f8f",grp:"ghost"};
GSK.morphi=[{id:"g_mp_water",name:"Seven-Temple Holy Water",k:"atk",w:"punch"},{id:"g_mp_rice",name:"Blessed Rice Barrage",k:"atk",w:"elbow"},{id:"g_mp_chant",name:"Ghost-Warding Chant",k:"def"}];
GH_NAME.morphi=MP;TIER.mpduel={...TIER.dream,name:"Mor Phi Plian's Challenge"};TIER_BG.mpduel="bg_camp_night.webp";GH_SOUND.morphi="Jingle… jingle…";
const MPS=(t,e)=>({n:"npc",who:MP,img:e?"morphi_"+e:"morphi",t});
const MP_AGAIN=[
 [N("Buddhist holy-day night. The bells ring at the gate again: Mor Phi Plian is back, with a new, bigger bowl of holy water."),MPS("I've trained under a master at Khao Yai. This time you're done for!","confident"),{tani:["You again… I was just about to sleep.","neutral"]}],
 [N("1 am. Grains of rice tap against your window. Tik, tik, tik."),MPS("Wake up, manager! I'm here to challenge Nang Tani again. Tell her to come out!","confident"),{tani:["That exorcist again. Doesn't he have any other work?","angry_smile"]}],
 [N("After training, Mor Phi Plian has been squatting by the banana grove since dusk, two hands of bananas beside him."),MPS("These aren't an offering! I brought them as bait… er, as a greeting. Tonight, another round!","confident"),{tani:["…I'm keeping the bananas. As for you, get in the ring.","smile"]}],
 [N("The rain has just stopped. Mor Phi Plian wades through the mud into camp, in two sandals of different colours."),MPS("Don't look at my feet! I lost both of my old sandals running from you. Tonight I'm taking them back!","confident"),{tani:["Hee hee, your sandals are hanging up on that banana tree. Beat me and you can fetch them.","angry_smile"]}]];
const MP_SHRINE=[N("Mor Phi Plian stands before the shrine with palms pressed together for a long time, then slowly rolls up his sleeves."),MPS("A new shrine deserves a test. Let's see how strong this camp's guardian really is.","confident"),{tani:["If you came to visit my shrine, pay respects and go home. Why roll up your sleeves?","smile"]}];
const MP_LOSE=["My bowl ran dry! Doesn't count! Next time I'm bringing a whole water jar!","Wait! My rice got damp, it rained today. Doesn't count!","What ghost kicks harder than a boxer?! I'll go and regroup first.","I yield… but only for tonight!"];
const MP_FLEE=["Mor Phi Plian grabs his bowl and flees the camp, leaving yet another sandal behind.","Mor Phi Plian runs so fast his sash falls off. He comes back for it, then keeps running.","The jingle of his amulets fades further and further away, until it's gone."];
const MP_TWIN=["Hee hee… his holy water is nice and cool. I like it.","You call timing better than I thought. Stand in my corner again next time.","He'll be back, I know it… good. I was getting bored."];
const MP_WIN=["See?! My magic is the real thing! Tomorrow the whole market will hear about it.","Ha! So that's all a banana ghost has! …Don't look at me like that."];
const MP_TLOSE=["I was just sleepy! Tomorrow night I'll be far stronger.","…Don't tell anyone I lost to a man with a topknot.","Next time I'm serious. And you, shout louder."];
const ghMpDue=G=>{const S=ghSt(G);if(!S.on||S.pendShrine||S.sulk===1)return false;const w=gameWeek(G);if(w-(S.wakeAbs||0)<4)return false;return !!S.alt&&w-(S.mpdW??-99)>=(S.mpd?17:6);};
function ghMp(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];if(!ref){done();return;}
  const n=S.mpd=(S.mpd||0)+1;S.mpdW=gameWeek(G);save();const W={live:1};
  const tl=([t,m])=>TN(t,m),open=n===1?[N("11 pm. Amulets jingle at the camp gate. A man with a white-streaked topknot stands under the streetlight, holding a bowl of holy water."),
     MPS("This is Sirichai camp? I am Mor Phi Plian. Word is a banana-grove ghost goes about scaring the kids here.","confident"),
     S.mp?MPS("Last time I only slipped a little. I still haven't got my left sandal back. Tonight I've come for my honour.","confident"):MPS("Tonight I'll exorcise it for free. No fee… just a good story to tell at the market.","confident"),
     N("Every leaf in the grove sways at once, though there's no wind."),TN("Who's shouting at my banana grove in the dead of night?","angry"),
     MPS("So you show yourself! Nang Tani, I challenge you, one on one. Whoever loses leaves this camp.","confident"),
     TN("Hmph… fine. You there, stand in my corner and shout the timing. I've never fought a living man before.","angry_smile")]
   :(S.shrine&&n%2===0?MP_SHRINE:MP_AGAIN[(n-2)%MP_AGAIN.length]).map(x=>x.tani?tl(x.tani):x);
  const intro=[...open,N(`🔔 Mor Phi Plian's challenge no. ${n} · Nang Tani has won ${S.mpW||0} times`),
   {choice:[{t:"Stand in Nang Tani's corner and call her moves (control Nang Tani)",fx:()=>{W.live=1;}},
     {t:"Watch from a distance (auto result)",fx:()=>{W.live=0;},then:[N("You watch from behind a post. For a long while there's nothing but splashing water and slapping banana bark…")]}]}];
  const qid=ghFoe(G,"morphi",ref),o=G.F[qid],m0=S.merit,d=Math.min(.6,.12*(n-1))-(m0<25?1.2:m0<45?.5:m0>=70?-.5:0); /* he is no ghost: camp merit does not feed him */for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=MP;
  let a=null;const clean=()=>{delete G.F[qid];if(a)delete G.F[a];};
  const end=win=>{clean();const S2=ghSt(G);if(win){S2.mpW=(S2.mpW||0)+1;G.cash+=1000;S2.tb=clamp((S2.tb||0)+3,0,ghCap(G));S2.merit=clamp(S2.merit+1,0,GH_MAX);}save();
    const steps=win?[MPS(pk(MP_LOSE),"scared"),N(pk(MP_FLEE)),TN(pk(MP_TWIN),"smile"),
        ...(S2.mpW===3?[MPS("…Fine, I admit it. You're the strongest guardian spirit I've ever met. But I'll keep coming back until I win!","confident"),TN("Then I'll wait… and don't forget to bring bananas.","shy")]:[]),
        N("💚 Closeness with Nang Tani +3 · 🪷 Camp merit +1 · You pick up the ฿1,000 he dropped")]
      :[MPS(pk(MP_WIN),"confident"),N("Mor Phi Plian strides out of camp like a champion… and trips over a banana root, face-first, right at the gate."),TN(pk(MP_TLOSE),"angry"),
        N("Nobody's hurt, nobody catches a fever. Only Nang Tani, who sulks all night.")];
    ghPlay(steps,done,{bg:"night",look:"casual"});};
  const go=()=>{a=ghAlly(G,ref);
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x6f0e)+gameWeek(G)*23,2);end(dmWinFrom(F)==="A");return;}
    const bk={id:"bmp"+gameWeek(G),a,b:qid,week:G.week,tier:"mpduel",rounds:2,ev:1,dream:1,ctrl:true,waiDone:true,bg:"bg_camp_night.webp"};ghCtrlToast(bk);
    openFight2(bk,()=>{const F=LASTF;end(!!(F&&F.result&&F.result.win==="A"));});};
  ghPlay(intro,go,{bg:"night",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);
  if(ghMpDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP&&(!S.mpd||rng()<.6)){S.lastAny=gameWeek(G);ghMp(done);return true;}}}catch(e){console.error("morphi",e);}return false;};}
/* ================= v1.91.331 (Man): Tani's story with the camp and the community, by closeness =================
   Six one-off scenes, comedy first and sweeter as she warms up. Never the harem: the girls stay out of it.
   One at a time, at least four weeks apart and never in the same week as another ghost scene. */
const TS_GAP=4,LV="Banana-fritter vendor",tsOK=(G,n,at,more)=>{const S=ghSt(G);return S.on&&S.shrine&&(S.tb||0)>=at&&(n===1||G.seen["gh_ts"+(n-1)])&&gameWeek(G)-(S.tsW??-99)>=TS_GAP&&gameWeek(G)-(S.lastAny??-99)>=1&&(!more||more(S));},
 TSEND=n=>({inject:G=>{const S=ghSt(G);S.tsW=gameWeek(G);S.tb=clamp((S.tb||0)+2,0,ghCap(G));return [N("💚 Closeness with Nang Tani +2")];}});
EVENTS.push(
 /* 1 · funny · Kru Daeng's chanting */
 {id:"gh_ts1",look:"casual",bg:"camp_night",pri:2,when:G=>tsOK(G,1,15),steps:[
  N("9 p.m. Coach Daeng chants in front of Nang Tani's shrine as he does every night. His deep voice carries across the camp."),
  C("Itipi so bhagava… araham… samma… samma…"),N("Coach Daeng stops and frowns. He can't remember the next line."),
  TN("…Sammasambuddho.","neutral"),C("Sammasambuddho! Thanks…"),
  N("Coach Daeng goes still for three seconds, then slowly turns to look at you."),C("Just now… that was you prompting me, right?"),MY("I've been standing right here the whole time, Coach."),
  C("……"),N("Coach Daeng chants to the end, twice as fast and three times as loud as usual."),
  TN("Your coach drops that line every single night. I couldn't take it anymore.","angry_smile"),MY("He'll definitely bring a chant book tomorrow."),
  TN("Good! And tell him being off-key is fine. I like listening.","smile"),TSEND(1)]},
 /* 2 · funny · Mor Phi Plian comes to "save" the manager */
 {id:"gh_ts2",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,2,30),steps:[
  N("Late morning, Mor Phi Plian walks into the camp with his shoulder bag, more serious than ever."),
  {n:"npc",who:MP,img:"morphi_confident",t:"Listen! I read your fortune last night. A woman ghost is clinging to your side. Clinging tight."},
  MY("A woman ghost in green who likes red soda, right?"),{n:"npc",who:MP,img:"morphi",t:"……How do you know that?"},
  MY("Last night she complained to me about termites for two hours."),
  {n:"npc",who:MP,img:"morphi_confident",t:"Danger! I must cut the bond. Three handfuls of blessed rice…"},
  N("Mor Phi Plian's bag feels oddly light. He reaches in and pulls out a bunch of bananas."),
  {n:"npc",who:MP,img:"morphi_scared",t:"Where's my rice!! Who turned it into bananas!"},
  TN("Your blessed rice? I fed it to the neighbour's chickens. They're nice and plump now.","angry_smile"),
  {n:"npc",who:MP,img:"morphi_scared",t:"……No need to cut this one loose. I can't. I'll cut myself loose from this camp instead."},
  N("Mor Phi Plian leaves very fast, but doesn't forget to take the bananas."),TSEND(2)]},
 /* 3 · community · the banana-fritter vendor and the missing bananas */
 {id:"gh_ts3",look:"casual",bg:"market_morning",pri:2,when:G=>tsOK(G,3,45),steps:[
  N("A holy-day morning at the market by the temple. Your usual banana-fritter vendor waves you over."),
  {n:"npc",who:LV,img:"vendor_red",t:"Boxing camp boss! A bunch of my bananas goes missing every holy day lately. Nobody sees who takes them."},
  {n:"npc",who:LV,img:"vendor_red",t:"But in the morning there's a quarter-baht coin in the basket instead. Very old. No idea which reign it's from."},
  MY("……I'll pay you back for the bananas."),{n:"npc",who:LV,img:"vendor_red",t:"Why would you pay? You didn't take them."},
  MY("I know who took them. She… doesn't really get out to shop in the daytime."),
  N("That night there are two bunches of bananas at the shrine. One has a note stuck on it: “The boss's. Paid.”"),
  TN("I did pay! I've kept those coins since the camp was first built. They're worth far more than bananas.","angry"),
  MY("Nobody uses quarter-baht coins anymore."),TN("……Really? Then what money do I pay with now?","shy"),
  MY("I'll pay for you. One bunch a month, on holy days."),TN("……Then I owe you. A ghost's debt must be repaid. What should I repay you with?","smile"),TSEND(3)]},
 /* 4 · gentle · Luang Pho on people and spirits */
 {id:"gh_ts4",look:"casual",bg:"temple",pri:2,when:G=>tsOK(G,4,60,S=>S.th>=3),steps:[
  N("A holy-day afternoon. You help wash alms bowls at the temple. The abbot rests under the bodhi tree and calls you over."),
  {n:"npc",who:LP,img:"luangpho",t:"I see you go sit at the shrine every night. Your flashlight flickers past while I do walking meditation."},
  MY("Are you going to scold me, Luang Pho?"),
  {n:"npc",who:LP,img:"luangpho",t:"Why would I? People and spirits can be friends, as long as neither harms the other."},
  {n:"npc",who:LP,img:"luangpho",t:"But I'll tell you this. A spirit stays because something binds it. Some are bound by anger, some by worry."},
  {n:"npc",who:LP,img:"luangpho",t:"Your Nang Tani used to be bound by loneliness. Now, I think… she's bound by something else."},
  MY("Something else like what?"),{n:"npc",who:LP,img:"luangpho",t:"Go ask her yourself. I'm a monk, not a matchmaker."},
  N("That night at the shrine, you tell Nang Tani."),TN("The abbot said that……?","shy"),
  TN("I'm not answering! Go to bed. The kids train early tomorrow.","angry"),
  N("You walk back to your room. When you look back, the green light at the shrine is still on, like someone sitting there smiling to herself."),TSEND(4)]},
 /* 5 · sweet · a blackout in the rain */
 {id:"gh_ts5",look:"casual",bg:"camp_rain",pri:2,when:G=>tsOK(G,5,80,S=>S.th>=3),steps:[
  N("A storm hits at 11 p.m. and the whole subdistrict loses power. You go out with a flashlight to check the gym roof. The rain is so heavy you can't see the path."),
  N("The flashlight flickers twice and dies."),
  N("Beside you a soft green light slowly brightens, just enough to see the path."),
  TN("Bought a cheap flashlight again.","angry_smile"),MY("……Why are you out in the rain?"),
  TN("Ghosts don't get wet. The rain goes right through me. …But you do.","neutral"),
  N("Nang Tani picks the biggest leaf in the grove and holds it over your head. One banana leaf, wide enough for two."),
  TN("Careful, it's slippery here.","shy"),N("You check the whole roof. The two of you walk back slower than you came, though the rain is heavier."),
  MY("Thank you."),TN("…Don't thank me. You're mine to look after.","shy"),
  N("The power comes back at 1 a.m. In the morning you find that banana leaf leaning by your door, still fresh."),TSEND(5)]},
 /* 6 · funny + warm · the village rumour, after คู่บุญ */
 {id:"gh_ts6",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,6,90,S=>S.kb),steps:[
  N("Coach Daeng walks into the office, shuts the door and sits across from you, face tense like before a big fight."),
  C("The village says the owner of Sirichai camp talks to a banana tree every night. And laughs alone."),MY("……"),
  C("The som tam stall says they saw you hand red soda to a banana tree, and half the glass vanished."),
  C("So I told everyone you're rehearsing a radio drama. Love in the Banana Grove. Very sad ending."),
  MY("Since when are you this good at making things up, Coach?"),C("Since your grandfather talked to that same banana tree. I made up stories for him for forty years."),
  N("Coach Daeng gets up, walks to the door, and stops."),
  C("……This evening I'll bring her a glass of red soda too. Tell her I'm grateful she looks after the camp."),
  N("That night there are two glasses of red soda at the shrine. One is yours. The other has a note in scrawled handwriting: “From Daeng.”"),
  TN("Your coach knew all along……?","shy"),TN("Most embarrassing thing in a hundred years! …But the red soda is good.","smile"),TSEND(6)]});
/* v1.91.595 (Man: "the ghosts' lines after a fight" — a krahang was talking about his mother watching the live stream): every ghost has its own parting words, in the bubble over the ring.
   chief = the last one of a procession · big_* = the once-a-year ones. The green banana grove (bg_dream) is the ordinary ghosts' ring, the red ones only for these two. */
const GH_BUB={
 krasue:{lose:["My hair's caught in the ropes! Somebody untangle me!","I'm nothing but a head! Wherever it lands, it's my face!","I give up! No hands to wai with, so a nod will have to do","My glow's gone out… lend me a torch to get home","Losing makes me hungry. Anything left in the camp kitchen?"],win:["Hee… hee… I don't have a single fist, and I still beat you","Kick as high as you like, you won't reach me. Hee hee","I won, so supper first. Which way's the kitchen?","Don't turn the lights on yet, I'm glowing so nicely"],draw:["A draw? Then I'll float right here until another night"]},
 krahang:{lose:["There's a hole in my basket! How do I fly home tonight?","When the owner sees this torn basket, I'm dead all over again","Flap… flop… ow, I sprained a wing. Got any balm?","It was the wind! I lost my balance on my own, nothing to do with you","Where did I drop my pestle… let me get my things, I'll fly myself out"],win:["Flap flop! You never even saw me come off the roof, did you?","Two baskets and a pestle, and that was enough to beat you","I won! Tonight I'll fly a victory lap round the camp roof","Anyone got rice to winnow? I'm in a good mood, I'll do it free"],draw:["A draw… then first one onto the roof wins. Deal?"]},
 mabong:{lose:["Neigh… my legs have gone. All four of them","I lost a shoe, or I'd never have lost!","Neigh! I ran past the ring, I didn't fall out of it","Fine, I lost. But in a race you'd never catch me","A handful of grass, please… I mean, a glass of water"],win:["Neigh! All you saw was my dust","One hoof was plenty. I never even used the other three","Learn to run first, then come and box a horse","Not a hair of my mane out of place. Look! Neigh!"],draw:["Neigh… a draw. Shall we race round the camp to settle it?"]},
 phiphong:{lose:["Sniff… my nose! You hit the light switch!","Who turned a fan on my smell? That's not fair!","Fine, I lost. One bowl of pla ra to take home, though?","You held your breath the whole fight? …That hurts my feelings","Let me eat one frog first. I'll get up in a minute"],win:["Sniff… stings, doesn't it? Bring sunglasses next time","One whiff and your head was spinning? I hadn't even started","I won! Quick, bring out the pla ra!","My light's brighter than the ring's. See?"],draw:["A draw… sniff. Then we split the pla ra, half each"]},
 chief:{lose:["Fall back! The whole procession, fall back!","A hundred years as ringleader, and tonight I lose in front of my gang","Men! …Where did everybody go?"],win:["See that, gang? That's all this camp's guardian has got","Come on, the whole camp's ours to haunt tonight!","Line up! We're going home as winners."],draw:["A draw… anyone who tells is out of the procession"]},
 big_krahang:{lose:["Hundreds of years circling this temple, and I never once touched the ground… until tonight","This basket was woven before you were born… and tonight it broke.","The wind has died… I have never heard a silence like this."],win:["Look up again. That isn't a cloud. That's my wing","I have perched on every roof in this district.","That wind you just heard… was me laughing."]},
 big_mabong:{lose:["My hooves have gone quiet… seven villages will sleep soundly tonight","Nobody has ever run me down… but you didn't run. You stood and waited.","Enough… My legs have wanted to rest for centuries."],win:["Run… I'll give you a head start","Hear the hooves behind you…? I'm already in front.","Don't blink. I've already passed you three times."]},
 big_krasue:{lose:["A thousand years, and tonight is the first time it hurt…","My light has dimmed for the first time… Don't tell the other villages.","Turn off the light for me… Tonight I'd like to sleep too."],win:["Don't close your eyes… that's exactly where I'll be","The light you've been following all this way… was me.","A thousand years, and I'm still hungry."]},
 big_phiphong:{lose:["Every light in the field has gone out… no one has ever done that","My smell is gone… only the scent of earth after rain is left.","You put out my light, so you can walk home in the dark."],win:["When you see a light out in the field, don't follow it… it's me","One single light in this whole field… Who do you think lit it?","Go on, hold your breath… I can wait longer than you can."]},
 big:{draw:["This isn't over… I can wait another hundred years","Dawn is coming… Lucky you."]},
 tani:{lose:["You've creased my whole sabai! You're ironing it","My hair's a mess! Who taught you to box like that?"],win:["Hee hee, it only took one banana sheath","When you wake up, go and say sorry to my banana tree"],draw:["A draw? Then let's both get some sleep"]},
 morphi:{lose:["Wait, wait, wait! Let me check the book first!","I only got one word of the chant wrong!","My pha khao ma is slipping! Time out, time out!"],win:["See that? Holy water from seven temples, the real thing!","I won! …I really did win, didn't I?"],draw:["A draw? Then I'll only charge half my fee"]}};
{const _p=postBubble,last={};postBubble=function(op,res,seed){if(op&&op.grp==="ghost"){const big=op.gn&&op.gn.k2,k=big?"big_"+op.kind:/^boss_/.test(op.sprite||"")?"chief":op.kind,L=(GH_BUB[k]||{})[res]||(big?GH_BUB.big[res]:null);
  if(L){let i=Math.abs(seed|0)%L.length;if(L.length>1&&last[k+res]===i)i=(i+1)%L.length;last[k+res]=i;return L[i];}}return _p.apply(this,arguments);};}

try{window.GHX={ghMp,ghMpDue,ghAlly,ghFoeT:ghFoe,ghSt,ghAdd,ghHaunt,ghFight,ghStory,ghWeekly,ghHauntDue,ghReady,ghOther,ghOtherDue,ghOddPlay,ghTalk,TT,TH,gnMind,gnVisit,gnVisitPlay,gnHas,GN_WISH,GN_THX,TT0,ghYear,ghDuel,ghOddDue:ghOdd,ghGoal,ghCap,ghWave,ghWaveDue,gnSt,gnPlan,gnLv,gnBout,gnNight,gnBoss,gnShop,gnFree,gnFirst,gnTk,gnBossDue,GN,GN_OFF,GN_SHOP,GH_BUB,ghTk,ghSlv,ghShrineHTML,GH_TREE,GN_AUTO,GN_COL,GN_REL,GN_BOOK,GN_KS,GN_HI,GN_IDLE,GH_NAME,GH_WANDER,GH_SLV,GN_LV,gnAsk,gnStats,gnCost,gnStock,gnTb,ghSub,gnDone:()=>UI.gnDone};}catch(e){}
})();
