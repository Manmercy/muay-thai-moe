
/* v1.91.564 (Man, 27 Dec: "new skill lines and new finishing moves for the regional level, some with a condition to unlock; the four champions too; one system for everybody").
   Two things for all eleven fighters, both only once the regional chapter runs:
   1. the regions' moves — two under the trunk of every line, school and open alike (28 Dec; until then a seventh line of four). A region's moves open with the camp's FIRST BELT there
      (not by level: camps reach the regions around Lv.15–25, a Lv.44 gate would never be seen) once the line itself is built down to them; step 3 asks for that region's cup.
   2. ท่าไม้ตาย — a finishing move the player presses in the ring, once a bout, from round 2. Three a fighter, one carried:
      the first by closeness, the second by a win that fits her, the third (hidden) when the knot in her own story is untied.
   Regional champions, belt holders and the Naka League use theirs on us, so the bouts stay as hard as before (numbers: claude/finisher-spec.md).
   A bout has finishers only when BOTH sides have one: they live in the four-region bouts and change nothing anywhere else (stadiums, arenas, raids, ladder).
   Hidden until SK4_LIVE — planned for January, after the 30 Dec opening. Test link: #sk4dev (off again: #sk4off) */
const SK4_LIVE=false;
let SK4_ON=null;
const sk4On=()=>{if(SK4_ON!=null)return SK4_ON;let d=false;try{const h=location.hash||"";if(/sk4off/.test(h))localStorage.removeItem("mtm_sk4dev");else if(/sk4dev/.test(h))localStorage.setItem("mtm_sk4dev","1");d=localStorage.getItem("mtm_sk4dev")==="1";}catch(e){}return SK4_ON=SK4_LIVE||d;};
const sk4Run=G=>sk4On()&&!!G&&!!G.region&&!G.casual;
const SK4_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"];

/* ================= 1. the regions' moves ================= */
/* the old boxers' rhyme gives each region its character: heavy Korat, clever Lopburi, fine-form Chaiya, faster than Tha Sao */
const SK4_SCH={north:{v:"Faster than Tha Sao",c:"#7fd6ff",belt:"Northern belt",cup:"Northern Cup",w1:"needs a Northern belt first",w2:"step 3 needs the Northern Cup first"},
  isan:{v:"Korat Heavy Hands",c:"#ff9a5a",belt:"Isan belt",cup:"Isan Cup",w1:"needs an Isan belt first",w2:"step 3 needs the Isan Cup first"},
  central:{v:"Clever Lopburi",c:"#ffd65a",belt:"Central belt",cup:"Central Cup",w1:"needs a Central belt first",w2:"step 3 needs the Central Cup first"},
  south:{v:"Fine form of Chaiya",c:"#6fe3a0",belt:"Southern belt",cup:"Southern Cup",w1:"needs a Southern belt first",w2:"step 3 needs the Southern Cup first"}};
const SK4_FXN={hit:{punch:"Sharpshooter",kick:"kick accuracy",knee:"knee accuracy",elbow:"elbow accuracy"},dmg:{punch:"punch power",kick:"kick power",knee:"knee power",elbow:"elbow power"},pts:{punch:"punch score",kick:"kick score"},clDef:"Inside defence",
  evade:"Evade",ctr:"Counter",ctrDmg:"counter-punch power",prep:"base accuracy",corner:"Corner orders",clutch:"Accuracy when hurt"};
const sk4Pc=v=>`${Math.round(v*1000)/10}%`;
function sk4FxText(e){const o=[];for(const k in e){const N=SK4_FXN[k];if(!N)continue;if(typeof e[k]==="object"){for(const w in e[k])o.push(`${N[w]} +${sk4Pc(e[k][w])}`);}else o.push(`${N} +${k==="clDef"?Math.round(e[k]*10)/10:sk4Pc(e[k])}`);}if(typeof window==="undefined"||window.LANG!=="en")return o.join(" ");const t=o.join(", ").toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
/* builders: north = fast and clean · isan = heavy · central = always on · south = take it and answer. h = her own school's region: a little more */
const SK4_FX={
  north:(w,h)=>r=>({hit:{[w]:(h?.05:.035)*r},dmg:{[w]:(h?.16:.11)*r}}),
  isan:(w,h)=>r=>w==="tough"?{clDef:.6*r,clutch:.03*r}:w==="knee"?{dmg:{knee:.3*r},hit:{knee:.06*r}}:{dmg:{[w]:(h?.26:.19)*r},pts:{[w]:(h?.08:.06)*r}}, /* a knee is thrown less often, so it hits harder */
  central:(w,h)=>r=>w==="ctr"?{ctr:(h?.014:.01)*r,ctrDmg:(h?.06:.04)*r}:w==="corner"?{corner:(h?.1:.08)*r,prep:(h?.006:.004)*r}:{prep:(h?.007:.005)*r,clutch:.01*r},
  south:(w,h)=>r=>w==="elbow"?{dmg:{elbow:(h?.23:.17)*r},evade:.01*r}:{evade:.015*r,ctr:.024*r,ctrDmg:.07*r}};
/* (Man, 28 Dec: "I didn't want a line of its own: the new moves should grow down from สายปั้น and สายสำนัก")
   Two moves under the end of every line's trunk, in the middle between its two roots: [region, name, weapon or kind, the stats it trains on, her own school, one line of hers, an id letter of its own].
   A move whose id letter is left out keeps the id it had as a fourth-family move, so a point spent on it stays. */
const SK4={
 kati:[[["north","Tha Sao Homecoming Shin","kick",["kick","speed"],1,"The kick Kati has thrown all her life started here"],["central","Lopburi Think First","prep",["iq"],0,"One breath, then the kick"]],
  [["isan","Borrowed Korat Fist","punch",["punch","power"],0,"Punch with the hips, not the arm"],["south","Chaiya Door-Opening Elbow","elbow",["elbow","speed"],0,"She can shut the door. Now she learns to open it","x"]],
  [["south","Chaiya Closed Door","def",["guard","counter"],0,"Guard, parry, close, open: four words the Chaiya teacher had her recite"],["isan","Korat Main Pillar","tough",["dur","guard"],0,"However many land, she stands where she stood","x"]]],
 mali:[[["south","Chaiya Homecoming Elbow","elbow",["elbow","foot"],1,"The elbow Mali has always practised finally comes home"],["isan","Heavy Korat Knee","knee",["knee","power"],0,"Throw the knee like a sack of rice"]],
  [["north","Quick Tha Sao Kick","kick",["kick","speed"],0,"Her foot is back on the floor before the opponent blinks"],["central","Lopburi Foot Reading","prep",["foot","iq"],0,"Watch her feet first, then choose which way to go","x"]],
  [["central","Lopburi Trick Smile","ctr",["comp"],0,"Smile to the left, counter from the right"],["south","Chaiya Petal Parry","def",["guard","foot"],0,"A soft parry, like picking jasmine without a bruise","x"]]],
 rin:[[["isan","Weighted Korat Fist","punch",["punch","counter"],0,"Shift your weight into the fist before it lands"],["south","Chaiya Master's Notes","def",["counter","guard"],0,"Note every defence, then use the one she's never seen"]],
  [["central","Lopburi Homecoming Textbook","corner",["iq"],1,"The book Rin read until it fell apart was written in this town"],["north","Tha Sao Data Kick","kick",["kick","iq"],0,"One kick, three lines of data","x"]],
  [["north","Counted Tha Sao Kick","kick",["kick","foot"],0,"A kick every three beats, no more, no less"],["south","Chaiya Half Step Back","def",["foot","guard"],0,"Exactly half a step. No margin needed","x"]]],
 ploy:[[["isan","Korat Homecoming Fist","punch",["punch","power"],1,"The hook Ploy has always thrown was born in this town"],["central","Lopburi Clear Read","ctr",["iq"],0,"Let her finish thinking, then counter"]],
  [["north","Swift Tha Sao Shin","kick",["kick","speed"],0,"The legs were already heavy. Now make them fast"],["isan","Korat Pile-Driver Kick","kick",["kick","power"],0,"All the weight in it. One is enough","x"]],
  [["south","Chaiya Wall","def",["guard","counter"],0,"Stand a hand lower, twice as solid"],["isan","Korat No Step Back","tough",["dur","guard"],0,"There's nowhere to retreat to, so she doesn't","y"]]],
 fah:[[["south","Chaiya Show Elbow","elbow",["elbow","foot"],0,"An elbow they can hear in the back row"],["north","Tha Sao Faster-Than-Sound Elbow","elbow",["elbow","speed"],0,"The crowd sees the elbow first and hears it after","x"]],
  [["isan","Korat Wild Swing","punch",["punch","power"],0,"Swing first, think later"],["north","Tha Sao Wind Step","kick",["kick","foot"],0,"Feet so light you only hear the wind"]],
  [["central","Lopburi Taunt","ctr",["comp"],0,"Offer your chin, then don't be there"],["south","Chaiya Dodge and Bow","def",["foot","counter"],0,"After the dodge, a bow to the crowd","x"]]],
 prod_B:[[["north","Copied Tha Sao Shin","kick",["kick","foot"],0,"Watch it three times, kick it like the owner"],["south","Copied Chaiya Elbow","elbow",["elbow","foot"],0,"The teacher's elbow, in Baiyok's own rhythm"]],
  [["isan","Copied Korat Fist","punch",["punch","power"],0,"Remember the weight and you remember the punch"],["north","Copied Tha Sao Rhythm","punch",["punch","speed"],0,"She copies the breathing, not just the move","x"]],
  [["central","Every Lopburi Move, Remembered","ctr",["comp"],0,"She doesn't forget even the beat where the opponent missed"],["south","Chaiya Master's Calm","def",["guard","iq"],0,"Don't move until it's worth moving","x"]]],
 pailin:[[["isan","Korat Impact Force","punch",["punch","power"],0,"Force equals mass times acceleration. The rest is landing it"],["central","Lopburi Intersection","ctr",["counter","iq"],0,"Her punch line and mine cross right here","x"]],
  [["north","Speed-Tested Tha Sao Kick","kick",["kick","speed"],0,"Kick until the number on the screen stops climbing"],["central","Lopburi Graph","corner",["iq"],0,"Draw a line from the last three rounds to the next one"]],
  [["south","Chaiya Guard Angle","def",["guard","counter"],0,"Tilt the guard forty-five degrees and punches slide right off"],["isan","Korat Centre of Gravity","tough",["dur","guard"],0,"Lower the centre a little and you're much harder to drop","x"]]],
 baibua:[[["north","Tha Sao Winter Kick","kick",["kick","speed"],0,"Light as wind, cold to the bone","x"],["central","Lopburi Mindful Kick","prep",["iq","kick"],0,"A wai in your heart, then the kick","x"]],
  [["north","Tha Sao Homecoming Elbow","elbow",["elbow","power"],1,"The elbow is sharpest when the heart is calmest"],["isan","Full-Swing Korat Fist","punch",["punch","power"],0,"Swing all the way, without saying sorry first"]],
  [["central","Listen to the Lopburi Ring","ctr",["iq"],0,"Listen to the ring floor and know where she'll step"],["south","Soft Chaiya Guard","def",["guard","counter"],0,"Take the force gently, then set it back down"]]],
 tabtim:[[["isan","Korat Laughing Punch","punch",["punch","power"],0,"Laugh it all out, then punch as the sound ends","x"],["central","Quick Lopburi Thinking","prep",["iq"],0,"Finish the sum in your head before your foot lands"]],
  [["isan","Phimai Homecoming Shin","kick",["kick","power"],1,"A shin raised on the dirt yards of Phimai"],["north","Happy Tha Sao Shin","kick",["kick","speed"],0,"Kicking while laughing, so nobody can catch her rhythm"]],
  [["south","Chaiya Block and Laugh","def",["guard","counter"],0,"Still laughing after a hit. The opponent loses heart first"],["isan","Solid as Phimai","tough",["dur","guard"],0,"The castle has stood a thousand years. Tabtim only needs five rounds","y"]]],
 alicia:[[["isan","Heavy Korat Hook","punch",["punch","counter"],0,"One hook to get the crowd out of their seats"],["south","Chaiya Master's Pose","def",["counter","guard"],0,"A stance pretty enough for a cover and tight enough to stop a punch"]],
  [["central","Princess Returns to Lopburi","ctr",["iq"],1,"Classic techniques she learned before there was a single camera"],["north","Tha Sao Camera Jab","punch",["punch","speed"],0,"Jab before the flash goes out","x"]],
  [["north","Fast Tha Sao Step","kick",["kick","foot"],0,"Feet so quick the cameras can't keep up"],["south","Chaiya Distance","def",["foot","guard"],0,"Close enough for a photo, too far for a punch","x"]]],
 chaba:[[["south","Chaiya Seaside Elbow","elbow",["elbow","foot"],1,"An elbow practised to the sound of waves every morning"],["isan","Korat Nail-Driver","punch",["punch","power"],0,"Hammer the same spot until it sinks"]],
  [["north","Silent Tha Sao Shin","kick",["kick","speed"],0,"No sound until it lands"],["south","Chaiya Sand Step","def",["foot","speed"],0,"Walk on sand without leaving a print and no one can find you","x"]],
  [["central","Lopburi Eye Contact","prep",["comp"],0,"Look long enough and the opponent looks away first"],["isan","Korat Breakwater","tough",["guard","dur"],0,"A good breakwater needn't be tall. It just mustn't break","x"]]]};
/* the open lines: the same two for everybody */
const SK4_SH=[[["isan","Korat Weight Drop",r=>({dmg:{punch:.13*r,knee:.1*r}}),["power","punch"],"Drop your whole body into a single blow"],["north","Tha Sao In and Out",r=>({dmg:{kick:.12*r},hit:{kick:.02*r,punch:.02*r}}),["speed","power"],"Heavy isn't enough. You have to get back out in time"]],
 [["central","Lopburi Point Count",r=>({prep:.006*r,corner:.06*r}),["iq"],"Know how many points you're up without looking at the board"],["north","Tha Sao Half Beat",r=>({pts:{kick:.1*r,punch:.1*r},hit:{kick:.015*r}}),["speed","kick"],"Half a beat early, and the judges see every one"]],
 [["south","Block, Parry, Close, Open",r=>({evade:.015*r,ctr:.02*r,ctrDmg:.05*r}),["guard","counter"],"Four short words that last all five rounds"],["isan","Korat Bull Grit",r=>({clDef:.7*r,clutch:.035*r}),["dur"],"One step at a time, and nobody can stop it"]]];
const sk4Id=(id,r,x)=>`${id}_r4${r[0]}${x||""}`;
/* the camp's best result in each region: 1 = a belt, 2 = the cup. Kept for good, also when a new edition clears the belts */
function sk4Sync(G){if(!G||!G.region)return {};const R=G.region,K=((G.flags=G.flags||{}).sk4=G.flags.sk4||{});
  for(const r of RG_ORDER){let v=0;try{if((R.cups||[]).includes(r))v=2;else if(REGION.beltCount(G,r)>0)v=1;}catch(e){}if(v>(K[r]||0))K[r]=v;}return K;}
/* fighters whose closeness is already there get their first finisher with the coach's talk, not one scene each */
function finFirsts(G){for(const id of SK4_IDS){const f=G.F[id],X=FINM[id][0];if(f&&f.camp==="player"&&!(G.fins||{})[X.id]&&finOpen(G,id,X)){(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!f.fin)f.fin=X.id;}}}
const finTrial=G=>{if(G.trial&&!G.fins)finFirsts(G);}; /* the try-it camp has them from its first bout */
const sk4Got=(G,r)=>((G&&G.flags&&G.flags.sk4)||{})[r]||0;
function sk4Init(){if(!sk4On()||typeof SKILLS==="undefined")return;try{REGION.treeInit();}catch(e){}
  if(SKILLS.ploy&&(!SKILLS.pailin||SKILLS.pailin===SKILLS.ploy))SKILLS.pailin=SKILLS.ploy.slice(); /* Pailin learns on her sister's tree — her own copy now, so her regional moves stay hers */
  const end=(L,li)=>{const T=L.filter(s=>s.line===li&&s.br==null&&!s.rg4).sort((a,b)=>b.row-a.row)[0];return T||null;};
  for(const id of SK4_IDS){const L=SKILLS[id];if(!L||L.some(s=>s.rg4))continue;const sch=(L.find(s=>s.school&&s.school!=="build")||{}).school;
    SK4[id].forEach((A,li)=>{const t=end(L,li);let pre=t&&t.id;A.forEach(([r,name,w,req,h,fl,x],i)=>{const fx=SK4_FX[r](w,h),k=sk4Id(id,r,x);
      L.push(SKX(k,li,t.row+1+i,pre,req,sch,name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,nr:i+1,passive:r==="central"?1:undefined}));pre=k;});});}
  if(!SHARED_SKILLS.some(s=>s.rg4))SK4_SH.forEach((A,i)=>{const li=3+i,t=end(SHARED_SKILLS,li);let pre=t.id;A.forEach(([r,name,fx,req,fl],n)=>{const k=`sh${li}r${n+1}`;
      SHARED_SKILLS.push(SKX(k,li,t.row+1+n,pre,req,"build",name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,nr:n+1,shared:1,passive:r==="central"?1:undefined}));pre=k;});});
  if(typeof SK_ICONS!=="undefined")SK_ICONS=null;}
if(typeof skillBlock==="function"){const o=skillBlock;window.skillBlock=skillBlock=function(f,sk){const B=o.apply(this,arguments),d=skillDef(f.id,sk);if(!d||!d.rg4||B.some(b=>b.t==="max"||b.t==="none"))return B;
  const v=typeof G!=="undefined"?sk4Got(G,d.rg4):0,r=(f.skills&&f.skills[sk])||0;if(f.camp!=="player"||!v||!sk4Run(G))return [{t:"rg",r:d.rg4,n:1}].concat(B.filter(b=>b.t==="pre"));if(r>=2&&v<2)return [{t:"rg",r:d.rg4,n:2}];return B;};}
const sk4Why=b=>SK4_SCH[b.r][b.n===2?"w2":"w1"],sk4Tag=b=>SK4_SCH[b.r][b.n===2?"cup":"belt"];
const sk4Kind=s=>SK4_SCH[s.rg4].v;

/* ================= 2. ท่าไม้ตาย ================= */
/* what a finisher does (k) — ten kinds, each one line on the card */
const FIN_TX={blow:{punch:"One full-power punch that always lands",kick:"One full-power kick that always lands",elbow:"One full-power elbow that always lands"},
  storm:{punch:"Three punches in a row, all land",kick:"Three kicks in a row, all land",elbow:"Three elbows in a row, all land"},
  drain:{kick:"One sure kick that leaves her gasping",knee:"One sure knee that leaves her gasping"},wild:{punch:"One sure punch of unknown power: maybe light, maybe huge"},
  read:"For the next four exchanges she dodges well and counters hard",stand:"Recovers 10 health and can't go down for the rest of the round",rage:"Blood-boil mode: sharper strikes, and stamina comes back",
  mirror:"One sure hit with the opponent's own best weapon",double:"One punch, one kick, both land",breath:"Over half her stamina comes back, and she dodges better for five exchanges"};
const finText=X=>{const t=FIN_TX[X.k];return typeof t==="string"?t:t[X.w];};
const finWins=(G,id,from)=>{const S=new Set();for(const c of G.cal||[])if(c.a===id&&c.res==="W"&&(c.absWeek||0)>=from)S.add(c.absWeek+"|"+c.b);return S.size;};
const finRg=(G,id,ok)=>(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&c.tier==="region"&&(!ok||ok(c)));
const finAt=p=>c=>String(c.b).indexOf("rg_"+p+"_")===0;
const finCh10=(G,id)=>finWins(G,id,G.region.startAbs||0)>=10;
const finHome=(p,ch)=>(G,id)=>finRg(G,id,c=>finAt(p)(c)||c.b===ch).length>0||finCh10(G,id);
const finOurs=(G,id)=>{const f=G.F[id];return finWins(G,id,(f&&f.joinAbs)||0)>=5;};
const FIN_HOW10="or win 10 bouts in this chapter";
/* n name · k kind · w weapon · ok(G,id) unlocked · how what to do (second) · hint (third, name hidden) · say her line the day it comes */
const FINM={
 kati:[{n:"Sirichai Heart Spinning Elbow",k:"blow",w:"elbow",say:"I practise this elbow every single morning. I save just one a fight, so I can't miss!"},
  {n:"Kru Mek's Tha Sao Shin",k:"storm",w:"kick",ok:finHome("uttaradit","baibua"),how:"Win in Uttaradit, home of Tha Sao boxing",say:"They say Kru Mek kicked so fast nobody could get set. I'm going to kick, kick, kick, just like that!"},
  {n:"Fighting for Fun",k:"stand",w:"elbow",ok:G=>!!(G.seen&&G.seen.kati_grown),hint:"Kati never takes a day off training, as if she's afraid of something",say:"I used to fight because I was scared. Now, no matter how hard I'm hit, I catch myself smiling. …Is that weird?"}],
 mali:[{n:"Jasmine Bloom Kick",k:"blow",w:"kick",say:"This flower only blooms once a fight~ And when it does, down she goes"},
  {n:"Garuda Grips the Naga",k:"storm",w:"elbow",ok:finHome("surat","chaba"),how:"Win in Surat Thani, home of Chaiya boxing",say:"The Chaiya teacher said hold her still first, then elbow~ And one isn't enough, keep them coming!"},
  {n:"Just One Breath",k:"breath",w:"elbow",ok:G=>!!(G.seen&&G.seen.mali_grown),hint:"Mali smiles every day, but has never told anyone she's tired",say:"Once Mali dared to say she was tired, she started recovering so much faster~ Just one breath, okay?"}],
 rin:[{n:"The Winning Equation",k:"read",w:"knee",say:"For the next four beats, I already know what she's going to throw."},
  {n:"Angkhot Whirls the Sword",k:"blow",w:"punch",ok:finHome("lopburi","alicia"),how:"Win in Lopburi, home of Rin's own style",say:"A move from Lopburi's monkey soldiers. I've worked out the angle of the turn. All that's left is power."},
  {n:"The Uncalculated One",k:"wild",w:"punch",ok:G=>!!(G.seen&&G.seen.rin_grown),hint:"Rin has never done anything without measuring it first",say:"Not weighed, not measured. It could be light, it could be a knockout. …I'm starting to like not knowing."}],
 ploy:[{n:"Tiger Wall",k:"stand",w:"punch",say:"I've been a wall my whole life. One round is easy."},
  {n:"Hanuman Breaks the Gate",k:"blow",w:"punch",ok:finHome("buriram","tabtim"),how:"Beat Tabtim in Phimai, or win in Buriram",say:"Korat fists don't need many. One, and the gate comes down."},
  {n:"Fists That Carry No One",k:"storm",w:"punch",ok:G=>!!(G.seen&&G.seen.ploy_grown),hint:"Ploy is still carrying everything alone",say:"Every punch used to carry the whole camp. …Then I put it down, and my hands got so light it scared me."}],
 fah:[{n:"Thundering Sky Storm",k:"storm",w:"punch",say:"Here comes the storm! Nobody blink, Fah isn't going to stop!"},
  {n:"Lion Crosses the Stream",k:"drain",w:"kick",ok:(G,id)=>finRg(G,id,c=>/KO/.test(c.type||"")).length>=2||finCh10(G,id),how:"Win 2 Four Regions bouts by KO",say:"One kick to the standing leg and she walks like a crab! Cool, right?!"},
  {n:"The Tiger Keeps Her Eyes Open",k:"rage",w:"punch",ok:G=>!!(G.seen&&G.seen.fah_grown),hint:"On stormy nights, Fah goes strangely quiet",say:"Fah used to be scared of thunder, you know. …Now the louder it gets, the wider Fah's eyes open! Remember that!"}],
 prod_B:[{n:"White Lotus Moon Kick",k:"blow",w:"kick",say:"One kick. I only need to count to one."},
  {n:"Return to Sender",k:"mirror",w:"elbow",ok:(G,id)=>new Set(finRg(G,id).map(c=>{const p=String(c.b).split("_")[1];return RG_ORDER.find(r=>RG[r].provs?RG[r].provs.includes(p):(((G.region.belts||{})[r]||{})[p]))||c.b;})).size>=2||finCh10(G,id),how:"Win Four Regions bouts in two different regions",say:"I've watched your moves for one full round. …Here, have it back."},
  {n:"Baiyok's Own Elbow",k:"blow",w:"elbow",ok:G=>!!(G.flags&&(G.flags.ybSeen||G.flags.ybWater)),hint:"Everyone says Baiyok fights like somebody else",say:"I didn't copy this one from anybody. Don't ask who it looks like."}],
 pailin:[{n:"Vector Counter",k:"read",w:"punch",say:"Four beats. I've already drawn a line for every direction she can punch from."},
  {n:"The Shortest Straight Line",k:"blow",w:"punch",ok:finOurs,how:"Win 5 bouts for Sirichai Camp",say:"The shortest distance between a fist and a chin is a straight line. You don't need a computer for that."},
  {n:"Half a Second, No Thinking",k:"storm",w:"punch",ok:G=>!!(G.flags&&G.flags.plJust),hint:"Something happened to Pailin at a bus stop, and she has never told anyone",say:"No graphs this time. I'll do what I did that night at the bus stop."}],
 baibua:[{n:"Blooming Lotus Back Elbow",k:"blow",w:"elbow",say:"A lotus opens slowly. But when it does, nobody gets out of the way in time."},
  {n:"Lanna Battle Dance",k:"read",w:"elbow",ok:finOurs,how:"Win 5 bouts for Sirichai Camp",say:"My father taught me the battle dance before he taught me to box. You dance, you slip, and then the elbow. …Sorry."},
  {n:"Not Sorry Anymore",k:"storm",w:"elbow",ok:G=>!!(G.flags&&G.flags.bbFree),hint:"Baibua apologises to everyone, even the punching bag",say:"I'm not sorry for this one. I haven't done a single thing wrong."}],
 tabtim:[{n:"Ruby Leaping Kick",k:"blow",w:"kick",say:"Jump higher than the rockets! One kick and it's over!"},
  {n:"Giant Rocket Knee",k:"drain",w:"knee",ok:finOurs,how:"Win 5 bouts for Sirichai Camp",say:"Take this knee in the belly and you can't breathe, haha!"},
  {n:"National-Class Orange Cat",k:"stand",w:"kick",ok:G=>!!(G.flags&&G.flags.ttGoal),hint:"Tabtim laughs loudest on the days nothing is funny",say:"Ninth place, so what? The national top is still a long way off. This orange cat can't go down now!"}],
 alicia:[{n:"Princess Uppercut",k:"blow",w:"punch",say:"One shot. Cameras ready or not, I'm throwing it."},
  {n:"Last-Round Encore",k:"stand",w:"punch",ok:finOurs,how:"Win 5 bouts for Sirichai Camp",say:"The crowd hasn't gone home, so I'm not going down. Encore!"},
  {n:"I Won't Choose",k:"double",w:"punch",ok:G=>!!(G.flags&&G.flags.alBoth),hint:"Alicia has been asked to choose sixty-one times",say:"Punch or kick? …I love both. So take both."}],
 chaba:[{n:"Storm Fist That Calms the Waves",k:"blow",w:"punch",say:"…One. Enough."},
  {n:"The Seventh Wave",k:"storm",w:"elbow",ok:finOurs,how:"Win 5 bouts for Sirichai Camp",say:"…Boat people know. The seventh is the strongest."},
  {n:"Five-Second Hug",k:"drain",w:"knee",ok:G=>!!(G.flags&&G.flags.cbFriend),hint:"On Friday nights, Chaba waits at the gate to open it for everyone",say:"…Three seconds isn't enough. Five."}]};
for(const id in FINM)FINM[id].forEach((X,i)=>{X.id=`${id}_f${i+1}`;X.i=i;});
const FIN_HEART=60; /* ♥ Lv.7 */
const finOpen=(G,id,X)=>{if((G.fins||{})[X.id])return true;const f=G.F[id];if(!f||f.camp!=="player")return false;try{return X.i===0?(f.bond||0)>=FIN_HEART||!!G.trial:!!X.ok(G,id);}catch(e){return false;}};
const finList=(G,id)=>(FINM[id]||[]).filter(X=>(G.fins||{})[X.id]);
const finCarried=(G,f)=>{const L=finList(G,f.id);return L.find(X=>X.id===f.fin)||L[0]||null;};
/* the next one that is ready but not yet shown to the player */
function finNext(G){if(!sk4Run(G))return null;for(const id of SK4_IDS){const f=G.F[id];if(!f||f.camp!=="player"||(typeof isAway==="function"&&isAway(G,id)))continue;for(const X of FINM[id])if(!(G.fins||{})[X.id]&&finOpen(G,id,X))return {id,X};}return null;}

/* ---------- in the ring ---------- */
const FIN_BASE=15;
/* (Man, 28 Dec: "the finisher should need a gauge that fills while you fight") s.fg, 0–100 on both sides: blows that land, blows made to miss or stopped, and a little from being hurt, so the one who is behind keeps a chance.
   Usually full in the middle of round 2 (a bout often ends in round 2 or 3); still one a bout. Win rates with and without finishers stay within a point (even bout 65 against 66). */
const FG={land:8.5,save:3,hurt:.85};
const finGain=(s,n)=>{if(s.fin&&!s.finUsed&&(s.fg||0)<100){s.fg=Math.min(100,(s.fg||0)+n);if(s.fg>=100&&!s.fgT)s.fgT=1;}};
/* strength of each kind, tuned so that all ten are worth about the same in an even bout (claude/finisher-spec.md) */
const FIN_N={blow:1,storm:[3,.37],read:[4,3.2],stand:[10,5,1.2],drain:[.6,15],wild:[.45,1.25],double:.54,rage:[5,35],breath:[5,2,4,60]};
const FIN_PW={us:1,champ:1,belt:1,nl:1,ladda:1}; /* measured, see claude/finisher-spec.md */
/* plain data only: corner odds clone the whole fighter side */
function finFor(f){if(typeof G==="undefined"||!sk4Run(G)||!f)return null;
  if(f.camp==="player"){const X=FINM[f.id]&&finCarried(G,f);return X?{id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.us}:null;}
  if(f.nl){const L=(f.spl||[]).filter(m=>!m.awaken),m=(f.nl==="ladda"?L.find(x=>x.prey):null)||L.find(x=>x.w)||L[0];return m?{id:"nl_"+f.nl,n:m.def,k:"blow",w:m.w||"knee",pw:f.nl==="ladda"?FIN_PW.ladda:FIN_PW.nl}:null;}
  if(f.camp==="region"){const X=FINM[f.id]&&FINM[f.id][0];if(X)return {id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.champ};
    const r=RG_ORDER.find(r=>REGION.champId[r]===f.id),N=r&&G.region.nc&&G.region.nc[r],P=N&&RG_PSP[N.home];return P?{id:"nc_"+r,n:P[0],k:"blow",w:P[1],pw:FIN_PW.champ}:null;} /* later editions: the new champion brings her home province's move */
  if(f.rg&&RG_PSP[f.rg])return {id:"pv_"+f.rg,n:RG_PSP[f.rg][0],k:"blow",w:RG_PSP[f.rg][1],pw:FIN_PW.belt};
  return null;}
/* one of ours against a belt holder, a regional champion or the Naka League — not our own girls sparring */
const finFoe=f=>!!(f&&(f.nl||f.rg||f.camp==="region")),finBout=(a,b)=>(a.camp==="player"&&finFoe(b))||(b.camp==="player"&&finFoe(a));
if(typeof newFight==="function"){const o=newFight;window.newFight=newFight=function(fa,fb,op){const F=o.apply(this,arguments);try{if(F&&F.A&&!(op&&op.noFin)&&finBout(F.A.f,F.B.f)&&sk4Run(G)){finTrial(G);const a=finFor(F.A.f),b=finFor(F.B.f);if(a&&b){F.A.fin=a;F.B.fin=b;}}}catch(e){}return F;};}
/* about 15 health between two even fighters, more from a strong one, less into a good guard */
function finDmg(s,o,w,q){const a=s.f.a,d=o.f.a;return FIN_BASE*q*((.6+a.power/25)/1.35)*((1-d.guard/70)/.79)*((1.25-d.dur/40)/.875)*(1+(s.sk.dmg[w]||0)*.4)*(o.f.hurt?.8:1);}
const finReady=(F,s)=>!!(s&&s.fin&&!s.finUsed&&!F.over&&(s.fg||0)>=100);
function useFin(F,s){if(!finReady(F,s))return null;const X=s.fin,o=s===F.A?F.B:F.A,sd=s===F.A?"A":"B",pw=X.pw,L=[];s.finUsed=F.round;
  const ev=(t,k,e,x)=>{const q={ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:sd,t,k,ev:e,rid:s.f.id,an:s.name,dn:o.name,...x};L.push(q);return q;};
  const w=X.k==="mirror"?oppTop(o.f):X.w;ev(`${s.name} unleashes her finisher "${X.n}"!!`,"big","fin",{skn:X.n,w,fk:X.k,npc:s.f.camp!=="player"});
  const hit=(w,q,soft)=>{if(F.over)return;const dm=finDmg(s,o,w,q)*pw;o.hp-=dm;o.sta=clamp(o.sta-dm*STA.hit,0,100);s.landed++;s.thrown++;s.rlanded++;s.rthrown++;s.wl[w]++;s.rw[w]++;s.dmgDealt+=dm;s.rdmg+=dm;s.pts+=3*q;s.rpts+=3*q;
    if(o.hp<=0&&o.standR===F.round)o.hp=1;
    ev(soft?`${soft===1?"One! ":"Two! "}${s.name} isn't done!`:`Clean hit! ${o.name} staggers!`,"big","hit",{w,crit:!soft,fin:soft?2:1,skn:X.n,fk:X.k});
    if(o.hp<=0){F.over=true;F.result={win:sd,type:"KO",round:F.round,fin:X.n};ev(`${o.name} goes down and can't get up! The referee waves it off`,"big","ko",{fin:2});}
    else if(!soft&&o.hp<38&&o.standR!==F.round&&F.rng()<.5){o.kd++;s.pts+=3;s.rpts+=3;if(o.kd>=3){F.over=true;F.result={win:sd,type:"TKO (3 knockdowns)",round:F.round,fin:X.n};}else o.hp+=8;ev(`${o.name} goes down! The referee starts the count… back on her feet`,"big","kd",{fin:2});}};
  const k=X.k,V=FIN_N,burst=(b)=>{s.finB=b;s.burst=b;};
  if(k==="blow"||k==="mirror")hit(w,V.blow);
  else if(k==="double"){hit("punch",V.double);hit("kick",V.double);}
  else if(k==="wild")hit(w,V.wild[0]+F.rng()*V.wild[1]);
  else if(k==="drain"){hit(w,V.drain[0]);if(!F.over){staAddPts(o,-V.drain[1]*pw);ev(`${o.name} is gasping! Her stamina drops at once`,"warn","wake",{fin:2});}}
  else if(k==="storm"){for(let i=1;i<=V.storm[0];i++)hit(w,V.storm[1],i<V.storm[0]?i:0);}
  else if(k==="read"){burst({k:"def",left:V.read[0],pw:V.read[1]*pw});ev(`${s.name} has read every move! ${o.name} can't land a thing`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="stand"){s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.stand[0]*pw);s.standR=F.round;burst({k:"def",left:V.stand[1],pw:V.stand[2]*pw,r:F.round});ev(`${s.name} plants her feet! Nobody puts her down this round`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="rage"){s.sta=clamp(s.sta+V.rage[1],0,100);s.rageUsed=true;s.rage=V.rage[0];ev(`${s.name} — the eyes change! Blood-boil mode!`,"big","rage",{fin:1,fk:k,skn:X.n});}
  else if(k==="breath"){s.sta=clamp(s.sta+V.breath[3],0,100);burst({k:"def",left:V.breath[0],pw:V.breath[1]*pw});s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.breath[2]);ev(`${s.name} takes one deep breath, and her strength is back!`,"big","wake",{fin:1,fk:k,skn:X.n});}
  return L;}
/* rivals, and our own on AUTO: late, when behind or hurt, or when one blow can close it */
function aiFin(F,s){if(!finReady(F,s)||F.ex<2)return null;const o=s===F.A?F.B:F.A,k=s.fin.k,last=F.round>=F.rounds,behind=F.cards.reduce((x,c)=>x+(s===F.A?c[0]-c[1]:c[1]-c[0]),0)<0;
  const heal=k==="stand"||k==="breath"||k==="rage";let p=.04+(last?.12:0)+(behind?.07:0);if(heal)p+=s.hp<45?.3:s.sta<35?.15:-.03;else if(o.hp<40)p+=.22;else if(s.hp<45)p+=.12;
  if(last&&F.ex>=EX_PER_ROUND-3)p=1;return F.rng()<p?useFin(F,s):null;}
if(typeof fightEx==="function"){const o=fightEx;window.fightEx=fightEx=function(F){if(!(F.A.fin||F.B.fin))return o.apply(this,arguments);
  /* a normal skill in the middle of a finisher only pauses it */
  for(const s of [F.A,F.B])if(s.finB){if(s.finB.left<=0||(s.finB.r&&s.finB.r!==F.round))s.finB=null;else if(!s.burst)s.burst=s.finB;}
  const pre=[];for(const s of [F.A,F.B])if(s.fin&&s.autoSkill!==false&&!F.over){const e=aiFin(F,s);if(e)pre.push(...e);}
  if(pre.length){F.rlog.push(...pre);if(F.over){F.ex++;return pre;}}
  const at=[F.A,F.B].map(s=>[s.landed,s.thrown,s.hp]),log=o.apply(this,arguments);
  [F.A,F.B].forEach((s,i)=>{const q=i?F.A:F.B,L=s.landed-at[i][0],ms=(q.thrown-at[1-i][1])-(q.landed-at[1-i][0]);finGain(s,L*FG.land+Math.max(0,ms)*FG.save+Math.max(0,at[i][2]-s.hp)*FG.hurt);});
  for(const e of log)e.fg=[Math.floor(F.A.fg||0),Math.floor(F.B.fg||0)];
  /* "won't fall this round": a knockout or a third knockdown is taken back */
  for(const s of [F.A,F.B])if(s.standR===F.round&&F.over&&F.result&&F.result.win!==(s===F.A?"A":"B")){const i=log.findIndex(q=>q.ev==="ko");if(i<0&&s.kd<3)continue;F.over=false;F.result=null;s.hp=Math.max(1,s.hp);if(s.kd>=3)s.kd=2;
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name} refuses to fall! She's still standing!`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
/* the other side's gauge: a small star by her name that fills from below and blinks when she is ready */
function finFoeMark(){const U=UI.fight,F=U&&U.F;if(!F||!F.B.fin||F.B.finUsed||U.tape||U.brawl||U.stage!=="playing")return "";const g=Math.min(100,Math.floor(F.B.fg||0));return `<i class="fgb${g>=100?" full":""}" style="--fg:${Math.floor(g/10)*10}%" role="img" aria-label="Opponent's finisher gauge ${g}%"></i>`;}
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,g=Math.min(100,Math.floor(F.A.fg||0)),lock=!used&&g<100;if(g>=100&&!used&&F.A.fgT===1){F.A.fgT=2;try{AU.sfx("skillup");}catch(e){}}
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" style="--fg:${used?0:Math.floor(g/5)*5}%" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"Used":lock?`Gauge ${g}%`:"Ready!"}</small></button>`;}
if(typeof skillBarHTML==="function"){const o=skillBarHTML;window.skillBarHTML=skillBarHTML=function(){return o.apply(this,arguments)+finBtn();};}
if(typeof ACT!=="undefined"){
  ACT.ffin=()=>{const U=UI.fight;if(!U||U.stage!=="playing"||U.tape||U.brawl)return;const F=U.F,p0=ptNow(F),L=useFin(F,F.A);if(!L)return;ptMark(F,L,p0);F.rlog&&F.rlog.push(...L);U.pending.unshift(...L);clearTimeout(U.timer);tick();};
  ACT.fintog=d=>{UI.finOp=UI.finOp===d.id?null:d.id;AU.sfx("ui");render();};
  ACT.finput=d=>{const f=G.F[d.id];if(!f||!finList(G,f.id).some(X=>X.id===d.v))return;f.fin=d.v;UI.finPv=null;AU.sfx("ui");save();render();};}
/* called from tick(). The press shows the cut-in alone; the blow that follows plays her drawn special together with the damage */
/* v1.91.566: her drawn move starts as the cut-in closes, and the blow (its burst, number and sound) lands on the frame where it touches — they used to come apart by half a second.
   delay = when the move may start; gives back how much longer to wait for the blow */
function finPre(U,F,delay){const e=U.pending[0];if(!e||e.fin!==1||e.ev!=="hit"||HIT_CALM())return 0;const sd=sideOf(e,F),me=F[sd].f,m=spSheet(me.id,e.w,null,me),mv=m&&m.img&&!m.td&&!m.ph&&!m.awaken?m:null;if(!mv)return 0;
  const tr=spTier(me),lead=Math.max(0,(SP_HIT[mv.img]??5)*SP_TIER[tr].fr-170);e.pre=1;
  setTimeout(()=>{if(UI.fight!==U||!FS[sd])return;const n=performance.now();FS.special({side:sd,mv,w:e.w,kind:"atk",name:e.skn},F.round||1,n);FS.banner=null;FS.heat={tier:Math.max(2,tr),t0:n,side:sd,len:FS[sd].sp?FS[sd].sp.len:1300};},Math.max(0,delay));return lead;}
function finShow(U,e,F,now){const sd=sideOf(e,F),k=spdK(),calm=HIT_CALM(),ms=calm?380:Math.max(1500/k,850);
  U.cutin={id:e.rid,name:e.an,side:sd,t:now,skill:e.skn,kind:"fin",w:e.w,fin:1,ms};U.caption={text:e.t,side:sd,heat:4};AU.sfx("kd");AU.cheer(1);if(navigator.vibrate&&SETTINGS.sfx!==false)try{navigator.vibrate(sd==="A"?[30,40,60]:40)}catch(_){}
  setTimeout(()=>{if(UI.fight===U&&U.cutin&&U.cutin.t===now){U.cutin=null;render();}},ms-30);return (ms+finPre(U,F,ms-30))*k;}
/* what the ring plays for a finisher's own events (fin 1 = the big one, 2 = the quick blows and the count after it) */
function finPlay(U,e,sd,F,now){U.caption={text:e.t,side:sd,heat:4};if(e.fin!==1){if(e.ev==="hit")U.finW=520+finPre(U,F,520/spdK())*spdK();return;}
  if(e.pre){const s=FS[sd];if(s&&s.sp)s.anim="special";AU.cheer(1);U.spWait=1300+finPre(U,F,1300/spdK())*spdK();return;}
  const me=F[sd].f,atk=e.ev==="hit",m=atk?spSheet(me.id,e.w,null,me):e.fk==="read"||e.fk==="breath"?spSheet(me.id,null,"def"):null,mv=m&&!m.td&&!m.ph&&!m.awaken?m:null;
  if(!atk&&FS.skill&&!HIT_CALM())FS.skill(sd,5,e.fk==="rage"||e.fk==="breath"?"rec":"def",now); /* guard, reading, breath: the ring's strongest skill burst, in pixels */
  FS.special({side:sd,mv,w:e.w,kind:atk?"atk":e.fk==="rage"||e.fk==="breath"?"rec":"def",name:e.skn},F.round||1,now);FS.banner=null;
  if(!HIT_CALM())FS.heat={tier:Math.max(2,spTier(me)),t0:now,side:sd,len:(FS[sd].sp&&mv?FS[sd].sp.len:1300)};AU.cheer(1);U.spWait=1900;}
/* v1.91.565: the cut-in shows her from head to chest and never larger than the picture's own pixels allow (Man: a portrait must not go soft — it was 4–6 times enlarged on phones).
   [eye line as a share of the picture's height, the picture's height] */
const FIN_EYE={kati:[.155,1536],mali:[.145,1536],rin:[.141,1536],ploy:[.086,1536],fah:[.122,1536],prod_B:[.154,1536],pailin:[.121,1448],baibua:[.153,1536],tabtim:[.135,1536],alicia:[.121,1536],chaba:[.128,1536],nl_nia:[.169,1534],nl_varya:[.201,1530],nl_meili:[.118,1519],nl_rosa:[.104,1535],nl_ladda:[.142,1440]};
function finPic(id){const h=cutPic(id),m=/class="cut-art" src="([^"]+)"[^>]*height:(-?\d+)%;top:(-?\d+)%[^>]*translateX\((-?[\d.]+)%\)/.exec(h);if(!m)return h;
  const k=m[1].split("/").pop().replace(/\.\w+(\?.*)?$/,""),e=FIN_EYE[id]||[(50-m[3])/m[2],((typeof STAND_SCALE!=="undefined"&&STAND_SCALE[k])||[])[2]||960];
  return `<img class="fc-p" src="${m[1]}" alt="" style="--eye:${e[0]};--src:${e[1]};--cx:${m[4]}%">`;}
function finCutHTML(C){const f=G.F[C.id]||{},col=f.color||"#d23246";return (()=>{const lb="Finisher";return `<div class="fincut ${C.side}" aria-live="assertive" style="--c:${col};--d:-${Math.max(0,Math.round(performance.now()-(C.t||0)))}ms;--t:${Math.round(C.ms||1500)}ms"><div class="fc-band"><i></i><div class="fc-face">${finPic(C.id)}</div></div><div class="fc-tx"><small>${lb}</small><b>${esc(C.skill)}</b><span>${esc(C.name)}</span></div></div>`;})();}
/* the result card names it when a finisher ended the bout, or when ours was never pressed */
if(typeof fightInsight==="function"){const o=fightInsight;window.fightInsight=fightInsight=function(F,U){const h=o.apply(this,arguments),r=F&&F.result;if(!r||!r.fin||r.win!=="A")return h;
  const first=String(h).split("</li>")[0];const t=`Finished it with ${esc(r.fin)}`;return `<li class="pos">▲ ${t}</li>${first?first+"</li>":""}`;};}
if(typeof lossWhy==="function"){const o=lossWhy;window.lossWhy=lossWhy=function(F){const L=o.apply(this,arguments);try{const r=F.result;if(!F.A.fin)return L;
  if(r&&r.fin&&r.win==="B"){const t=`Lost to the finisher ${r.fin}`;L.unshift([t,"","She tends to use it when we're low on health, so order defence before that",t]);}
  if(!F.A.finUsed&&(F.A.fg||0)>=100)L.splice(Math.min(1,L.length),0,["We never used our finisher","","Press the gold button under the skills when the gauge is full. It works best when she's low on health","You never pressed the finisher"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n,L=FINM[f.id],at=finPvAt(f),P=L[at],has=X=>!!(G.fins||{})[X.id];
  const row=X=>{const on=has(X),c=cur&&cur.id===X.id,ps=on&&X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"",how=on?finText(X):X.i===0?`Closeness ♥ Lv.7 · now Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
    return `<div class="q-fn${c?" on":""}${on?"":" lock"}${at===X.i?" pv":""}"><button class="q-fnb" data-act="finpv" data-id="${f.id}" data-v="${X.i}" aria-pressed="${at===X.i}"><i class="q-ic">${finArt(f.id,X.i)}</i><span><b>${!on&&X.i===2?"???":esc(X.n)}${mine&&c?" <em>Carried</em>":""}</b><small>${esc(how)}</small>${ps}</span></button>${mine&&on&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">Carry</button>`:""}</div>`;};
  const use="For Four Regions bouts. Carry one. Once the gauge is full, press it once a bout";
  finPvGo(f,P);
  return `<div class="q-fns"><p class="meta">${use}</p>${L.map(row).join("")}</div><div class="finpv${has(P)?"":P.i===2?" dark":" dim"}"><canvas width="960" height="540" role="img" aria-label="Preview of the move"></canvas><b>${!has(P)&&P.i===2?"???":esc(P.n)}</b></div>`;}
/* (Man, 28 Dec: "a small screen underneath that shows the move while you choose") the ring itself, small: she does the move on a sparring partner, again and again, without sound.
   It uses the one ring engine, so it stops the moment the sheet closes or a bout opens. A move not found yet is only a dark shape */
const FPV={f:null,X:null,run:0,t:0,n:0,cv:null};
const finPvAt=f=>{const q=UI.finPv;if(q&&q.id===f.id)return q.i;const c=finCarried(G,f);return c?FINM[f.id].findIndex(X=>X.id===c.id):0;};
let FPV_FOE=null;
const finFoeDoll=()=>FPV_FOE||(FPV_FOE=(()=>{const a={};for(const [k] of ATTRS)a[k]=10;return baseFighter("pv_dummy",{name:"Sparring partners",full:"Sparring partners",div:"X",camp:"quest",color:"#7a86a8",potential:12,a});})());
function finPvGo(f,X){const k=f.id+X.id;if(FPV.key!==k){FPV.key=k;FPV.f=f;FPV.X=X;FPV.t=0;FPV.cv=null;}if(!FPV.run&&typeof requestAnimationFrame!=="undefined"){FPV.run=1;requestAnimationFrame(finPvLoop);}}
function finPvLoop(){const cv=document.querySelector(".finpv canvas");if(!cv||UI.fight||!FPV.f){FPV.run=0;FPV.cv=null;FPV.key=null;return;}
  requestAnimationFrame(finPvLoop);const now=performance.now();if(now-(FPV.last||0)<30)return;FPV.last=now;
  if(FPV.cv!==cv){if(!FPV.cv||FPV.t===0){FS.init(cv,"bg_local.webp",FPV.f,finFoeDoll());FPV.t=now+350;FPV.q=[];}else FS.attach(cv);FPV.cv=cv;}
  if(now>=FPV.t&&!FPV.q.length){finPvPlay(now);}
  while(FPV.q.length&&now>=FPV.q[0][0]){const q=FPV.q.shift();try{q[1](now);}catch(e){}}
  try{FS.render(now);}catch(e){}if(JUICE_RM()&&!FPV.q.length&&now<FPV.t-600)FPV.last=now+400;}
/* one turn of it: the same calls the bout makes, spaced as in the bout */
function finPvPlay(now){const X=FPV.X,f=FPV.f,A=FS.A,B=FS.B,Q=FPV.q=[],k=X.k,at=(ms,fn)=>Q.push([now+ms,fn]);if(!A||!B)return;for(const s of [A,B]){s.anim="guard";s.x=s.base;s.ko=s.win=false;s.sp=null;}
  const w=k==="mirror"?"punch":X.w||"punch",atk=k!=="read"&&k!=="stand"&&k!=="rage"&&k!=="breath",hit=(ms,w,big)=>at(ms,n=>{FS.play({ev:"hit",side:"A",w,crit:big},n);});let end=2600;
  const go=(ms,w)=>{const m=spSheet(f.id,w,null,f),mv=m&&!m.td&&!m.ph&&!m.awaken?m:null,tr=spTier(f),lead=mv&&mv.img?Math.max(0,(SP_HIT[mv.img]??5)*SP_TIER[tr].fr-170):120;at(ms,n=>{FS.special({side:"A",mv,w,kind:"atk",name:""},1,n);FS.banner=null;if(!HIT_CALM())FS.heat={tier:Math.max(2,tr),t0:n,side:"A",len:FS.A.sp?FS.A.sp.len:1300};});return ms+lead;};
  if(atk){if(k==="storm"){let t=go(0,w);hit(t,w,false);hit(t+430,w,false);hit(t+860,w,true);end=t+2300;}
    else if(k==="double"){const t=go(0,"punch");hit(t,"punch",false);const u=go(t+650,"kick");hit(u,"kick",true);end=u+1700;}
    else{const t=go(0,w);hit(t,w,true);end=t+2000;}}
  else{at(0,n=>{const kd=k==="rage"||k==="breath"?"rec":"def",m=k==="read"||k==="breath"?spSheet(f.id,null,"def"):null;if(!HIT_CALM())FS.skill("A",5,kd,n);FS.special({side:"A",mv:m&&!m.td&&!m.ph&&!m.awaken?m:null,kind:kd,name:""},1,n);FS.banner=null;});
    if(k==="read"||k==="breath"){at(1000,n=>FS.play({ev:"miss",side:"B",w:"punch"},n));at(1650,n=>FS.play({ev:"miss",side:"B",w:"kick"},n));}
    else if(k==="stand")at(1200,n=>FS.play({ev:"hit",side:"B",w:"punch"},n));else at(1300,n=>FS.play({ev:"hit",side:"A",w:"punch",crit:true},n));end=2900;}
  FPV.t=now+end+(JUICE_RM()?2500:700);}
if(typeof ACT!=="undefined")ACT.finpv=d=>{UI.finPv={id:d.id,i:+d.v};AU.sfx("ui");render();};

/* ---------- how they arrive: short scenes in the weekly queue ---------- */
const finName=(G,id)=>(G.F[id]||{}).name||"";
function finScene(G){const N=finNext(G);if(!N)return [];const {id,X}=N,f=G.F[id],had=finCarried(G,f);G.finW=gameWeek(G);(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!had)f.fin=X.id;
  const out=[{n:"nar",show:[{id,l:"fight"}],t:`${f.name} has a new finisher: ${X.n} · ${finText(X)}`},{n:id,f:X.i===2?"happy":"angry",l:"fight",t:X.say}];
  if(had)out.push({n:"nar",t:"Which one goes into the ring next fight?",choice:[{t:`Carry the new one: ${X.n}`,fx:G2=>{G2.F[id].fin=X.id;},then:[]},{t:`Keep the old one: ${had.n}`,fx:G2=>{G2.F[id].fin=had.id;},then:[]}]});
  else out.push({n:"nar",t:`She's carrying it now · change it on her fighter page, Skills tab`});
  return out;}
const SK4_SAY={north:"This belt brings some of Tha Sao's speed home with it.",isan:"This belt brings some of Korat's heavy hands home with it.",central:"This belt brings some of Lopburi's cleverness home with it.",south:"This belt brings some of Chaiya's fine form home with it."};
function sk4Scene(G,r){const n=RG_ORDER.filter(x=>(G.seen||{})["sk4_"+x]).length,all=RG_ORDER.every(x=>sk4Got(G,x)>0);
  return [...(n<=1?[{n:"coach",t:"Boxers have recited it since the old days: 'Heavy hands of Korat, clever Lopburi, fine form of Chaiya, faster than Tha Sao.' Travel all four regions and all four lines are yours."}]:[]),
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"Everyone in the camp can now learn this region's moves · they continue below School and Training path in the Skills tab"},
   ...(all?[{n:"coach",t:"That's all four lines. …Now it's our turn to write the fifth."}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"In the Four Regions, every opponent is a step up. It's time our fighters had finishers of their own."},
    {n:"coach",t:"Every blow you land and every one you slip fills the gauge. When it's full you can press it, once a bout. Pick your moment"},
    {n:"coach",t:"And watch out. Every regional champion has one of her own."},
    {n:"nar",t:"See each fighter's finishers, and how to unlock more, on her fighter page, Skills tab"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();
