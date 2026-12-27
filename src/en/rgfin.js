
/* v1.91.564 (Man, 27 Dec: "new skill lines and new finishing moves for the regional level, some with a condition to unlock; the four champions too; one system for everybody").
   Two things for all eleven fighters, both only once the regional chapter runs:
   1. สายสี่ภาค — a seventh skill line of four moves, one from each region's old school. A region's move opens with the camp's FIRST BELT there
      (not by level: camps reach the regions around Lv.15–25, a Lv.44 gate would never be seen); step 3 asks for that region's cup.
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

/* ================= 1. สายสี่ภาค ================= */
/* the old boxers' rhyme gives each region its character: heavy Korat, clever Lopburi, fine-form Chaiya, faster than Tha Sao */
const SK4_SCH={north:{v:"Faster than Tha Sao",c:"#7fd6ff",belt:"Northern belt",cup:"Northern Cup",w1:"needs a Northern belt first",w2:"step 3 needs the Northern Cup first"},
  isan:{v:"Korat Heavy Hands",c:"#ff9a5a",belt:"Isan belt",cup:"Isan Cup",w1:"needs an Isan belt first",w2:"step 3 needs the Isan Cup first"},
  central:{v:"Clever Lopburi",c:"#ffd65a",belt:"Central belt",cup:"Central Cup",w1:"needs a Central belt first",w2:"step 3 needs the Central Cup first"},
  south:{v:"Fine form of Chaiya",c:"#6fe3a0",belt:"Southern belt",cup:"Southern Cup",w1:"needs a Southern belt first",w2:"step 3 needs the Southern Cup first"}};
const SK4_FXN={hit:{kick:"kick accuracy",knee:"knee accuracy",elbow:"elbow accuracy"},dmg:{punch:"punch power",kick:"kick power",knee:"knee power",elbow:"elbow power"},pts:{punch:"punch score",kick:"kick score"},
  evade:"Evade",ctr:"Counter",ctrDmg:"counter-punch power",prep:"base accuracy",corner:"Corner orders",clutch:"Accuracy when hurt"};
const sk4Pc=v=>`${Math.round(v*1000)/10}%`;
function sk4FxText(e){const o=[];for(const k in e){const N=SK4_FXN[k];if(!N)continue;if(typeof e[k]==="object"){for(const w in e[k])o.push(`${N[w]} +${sk4Pc(e[k][w])}`);}else o.push(`${N} +${sk4Pc(e[k])}`);}if(typeof window==="undefined"||window.LANG!=="en")return o.join(" ");const t=o.join(", ").toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
/* builders: north = fast and clean · isan = heavy · central = always on · south = take it and answer. h = her own school's region: a little more */
const SK4_FX={
  north:(w,h)=>r=>({hit:{[w]:(h?.05:.035)*r},dmg:{[w]:(h?.16:.11)*r}}),
  isan:(w,h)=>r=>w==="knee"?{dmg:{knee:.3*r},hit:{knee:.06*r}}:{dmg:{[w]:(h?.26:.19)*r},pts:{[w]:(h?.08:.06)*r}}, /* a knee is thrown less often, so it hits harder */
  central:(w,h)=>r=>w==="ctr"?{ctr:(h?.014:.01)*r,ctrDmg:(h?.06:.04)*r}:w==="corner"?{corner:(h?.1:.08)*r,prep:(h?.006:.004)*r}:{prep:(h?.007:.005)*r,clutch:.01*r},
  south:(w,h)=>r=>w==="elbow"?{dmg:{elbow:(h?.23:.17)*r},evade:.01*r}:{evade:.015*r,ctr:.024*r,ctrDmg:.07*r}};
/* [name, weapon or kind, the two stats it trains on, her own school, one line of hers] */
const SK4={
 kati:{north:["Tha Sao Homecoming Shin","kick",["kick","speed"],1,"The kick Kati has thrown all her life started here"],isan:["Borrowed Korat Fist","punch",["punch","power"],0,"Punch with the hips, not the arm"],central:["Lopburi Think First","prep",["iq"],0,"One breath, then the kick"],south:["Chaiya Closed Door","def",["guard","counter"],0,"Guard, parry, close, open: four words the Chaiya teacher had her recite"]},
 mali:{north:["Quick Tha Sao Kick","kick",["kick","speed"],0,"Her foot is back on the floor before the opponent blinks"],isan:["Heavy Korat Knee","knee",["knee","power"],0,"Throw the knee like a sack of rice"],central:["Lopburi Trick Smile","ctr",["comp"],0,"Smile to the left, counter from the right"],south:["Chaiya Homecoming Elbow","elbow",["elbow","foot"],1,"The elbow Mali has always practised finally comes home"]},
 rin:{north:["Counted Tha Sao Kick","kick",["kick","foot"],0,"A kick every three beats, no more, no less"],isan:["Weighted Korat Fist","punch",["punch","counter"],0,"Shift your weight into the fist before it lands"],central:["Lopburi Homecoming Textbook","corner",["iq"],1,"The book Rin read until it fell apart was written in this town"],south:["Chaiya Master's Notes","def",["counter","guard"],0,"Note every defence, then use the one she's never seen"]},
 ploy:{north:["Swift Tha Sao Shin","kick",["kick","speed"],0,"The legs were already heavy. Now make them fast"],isan:["Korat Homecoming Fist","punch",["punch","power"],1,"The hook Ploy has always thrown was born in this town"],central:["Lopburi Clear Read","ctr",["iq"],0,"Let her finish thinking, then counter"],south:["Chaiya Wall","def",["guard","counter"],0,"Stand a hand lower, twice as solid"]},
 fah:{north:["Tha Sao Wind Step","kick",["kick","foot"],0,"Feet so light you only hear the wind"],isan:["Korat Wild Swing","punch",["punch","power"],0,"Swing first, think later"],central:["Lopburi Taunt","ctr",["comp"],0,"Offer your chin, then don't be there"],south:["Chaiya Show Elbow","elbow",["elbow","foot"],0,"An elbow they can hear in the back row"]},
 prod_B:{north:["Copied Tha Sao Shin","kick",["kick","foot"],0,"Watch it three times, kick it like the owner"],isan:["Copied Korat Fist","punch",["punch","power"],0,"Remember the weight and you remember the punch"],central:["Every Lopburi Move, Remembered","ctr",["comp"],0,"She doesn't forget even the beat where the opponent missed"],south:["Copied Chaiya Elbow","elbow",["elbow","foot"],0,"The teacher's elbow, in Baiyok's own rhythm"]},
 pailin:{north:["Speed-Tested Tha Sao Kick","kick",["kick","speed"],0,"Kick until the number on the screen stops climbing"],isan:["Korat Impact Force","punch",["punch","power"],0,"Force equals mass times acceleration. The rest is landing it"],central:["Lopburi Graph","corner",["iq"],0,"Draw a line from the last three rounds to the next one"],south:["Chaiya Guard Angle","def",["guard","counter"],0,"Tilt the guard forty-five degrees and punches slide right off"]},
 baibua:{north:["Tha Sao Homecoming Elbow","elbow",["elbow","power"],1,"The elbow is sharpest when the heart is calmest"],isan:["Full-Swing Korat Fist","punch",["punch","power"],0,"Swing all the way, without saying sorry first"],central:["Listen to the Lopburi Ring","ctr",["iq"],0,"Listen to the ring floor and know where she'll step"],south:["Soft Chaiya Guard","def",["guard","counter"],0,"Take the force gently, then set it back down"]},
 tabtim:{north:["Happy Tha Sao Shin","kick",["kick","speed"],0,"Kicking while laughing, so nobody can catch her rhythm"],isan:["Phimai Homecoming Shin","kick",["kick","power"],1,"A shin raised on the dirt yards of Phimai"],central:["Quick Lopburi Thinking","prep",["iq"],0,"Finish the sum in your head before your foot lands"],south:["Chaiya Block and Laugh","def",["guard","counter"],0,"Still laughing after a hit. The opponent loses heart first"]},
 alicia:{north:["Fast Tha Sao Step","kick",["kick","foot"],0,"Feet so quick the cameras can't keep up"],isan:["Heavy Korat Hook","punch",["punch","counter"],0,"One hook to get the crowd out of their seats"],central:["Princess Returns to Lopburi","ctr",["iq"],1,"Classic techniques she learned before there was a single camera"],south:["Chaiya Master's Pose","def",["counter","guard"],0,"A stance pretty enough for a cover and tight enough to stop a punch"]},
 chaba:{north:["Silent Tha Sao Shin","kick",["kick","speed"],0,"No sound until it lands"],isan:["Korat Nail-Driver","punch",["punch","power"],0,"Hammer the same spot until it sinks"],central:["Lopburi Eye Contact","prep",["comp"],0,"Look long enough and the opponent looks away first"],south:["Chaiya Seaside Elbow","elbow",["elbow","foot"],1,"An elbow practised to the sound of waves every morning"]}};
const sk4Id=(id,r)=>`${id}_r4${r[0]}`;
/* the camp's best result in each region: 1 = a belt, 2 = the cup. Kept for good, also when a new edition clears the belts */
function sk4Sync(G){if(!G||!G.region)return {};const R=G.region,K=((G.flags=G.flags||{}).sk4=G.flags.sk4||{});
  for(const r of RG_ORDER){let v=0;try{if((R.cups||[]).includes(r))v=2;else if(REGION.beltCount(G,r)>0)v=1;}catch(e){}if(v>(K[r]||0))K[r]=v;}return K;}
/* fighters whose closeness is already there get their first finisher with the coach's talk, not one scene each */
function finFirsts(G){for(const id of SK4_IDS){const f=G.F[id],X=FINM[id][0];if(f&&f.camp==="player"&&!(G.fins||{})[X.id]&&finOpen(G,id,X)){(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!f.fin)f.fin=X.id;}}}
const finTrial=G=>{if(G.trial&&!G.fins)finFirsts(G);}; /* the try-it camp has them from its first bout */
const sk4Got=(G,r)=>((G&&G.flags&&G.flags.sk4)||{})[r]||0;
function sk4Init(){if(!sk4On()||typeof SKILLS==="undefined")return;try{REGION.treeInit();}catch(e){}
  if(SKILLS.ploy&&(!SKILLS.pailin||SKILLS.pailin===SKILLS.ploy))SKILLS.pailin=SKILLS.ploy.slice(); /* Pailin learns on her sister's tree — her own copy now, so her regional moves stay hers */
  for(const id of SK4_IDS){const L=SKILLS[id];if(!L||L.some(s=>s.rg4))continue;let pre=null;
    for(const r of RG_ORDER){const [name,w,req,h,fl]=SK4[id][r],fx=SK4_FX[r](w,h),pas=r==="central";
      L.push(SKX(sk4Id(id,r),6,3,null,req,"region4",name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,passive:pas?1:undefined}));}}
  if(typeof SK_ICONS!=="undefined")SK_ICONS=null;}
if(typeof skillBlock==="function"){const o=skillBlock;window.skillBlock=skillBlock=function(f,sk){const B=o.apply(this,arguments),d=skillDef(f.id,sk);if(!d||!d.rg4||B.some(b=>b.t==="max"||b.t==="none"))return B;
  const v=typeof G!=="undefined"?sk4Got(G,d.rg4):0,r=(f.skills&&f.skills[sk])||0;if(f.camp!=="player"||!v)return [{t:"rg",r:d.rg4,n:1}];if(r>=2&&v<2)return [{t:"rg",r:d.rg4,n:2}];return B;};}
const sk4Why=b=>SK4_SCH[b.r][b.n===2?"w2":"w1"],sk4Tag=b=>SK4_SCH[b.r][b.n===2?"cup":"belt"];
const sk4Kind=s=>SK4_SCH[s.rg4].v;
/* the third row of the line buttons in the skill tab: one button, four small region lights */
function sk4Nav(f,li,mine){if(!sk4Run(G)||!(SKILLS[f.id]||[]).some(s=>s.rg4))return "";sk4Sync(G);const can=mine&&SKILLS[f.id].some(s=>s.rg4&&skState(f,s,mine).st==="can");
  const lb="Region",nm="Four Regions";
  return `<div class="seg sklines rg4"><span class="sklbl">${lb}</span><button data-act="skline" data-id="${f.id}" data-v="6" aria-pressed="${li===6}"><span>${nm}</span><i class="rg4l">${RG_ORDER.map(r=>`<em class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}"></em>`).join("")}</i>${can?'<i class="tdot2"></i>':""}</button></div>`;}
const sk4Head=()=>`<p class="rg4v">${["isan","central","south","north"].map(r=>`<span class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}">${SK4_SCH[r].v}</span>`).join("")}</p>`;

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
const FIN_RD=2,FIN_BASE=15;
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
const finReady=(F,s)=>!!(s&&s.fin&&!s.finUsed&&!F.over&&F.round>=Math.min(FIN_RD,F.rounds));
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
  const log=o.apply(this,arguments);
  /* "won't fall this round": a knockout or a third knockdown is taken back */
  for(const s of [F.A,F.B])if(s.standR===F.round&&F.over&&F.result&&F.result.win!==(s===F.A?"A":"B")){const i=log.findIndex(q=>q.ev==="ko");if(i<0&&s.kd<3)continue;F.over=false;F.result=null;s.hp=Math.max(1,s.hp);if(s.kd>=3)s.kd=2;
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name} refuses to fall! She's still standing!`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,lock=!used&&F.round<Math.min(FIN_RD,F.rounds);
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"Used":lock?"From round 2":"Finisher"}</small></button>`;}
if(typeof skillBarHTML==="function"){const o=skillBarHTML;window.skillBarHTML=skillBarHTML=function(){return o.apply(this,arguments)+finBtn();};}
if(typeof ACT!=="undefined"){
  ACT.ffin=()=>{const U=UI.fight;if(!U||U.stage!=="playing"||U.tape||U.brawl)return;const F=U.F,p0=ptNow(F),L=useFin(F,F.A);if(!L)return;ptMark(F,L,p0);F.rlog&&F.rlog.push(...L);U.pending.unshift(...L);clearTimeout(U.timer);tick();};
  ACT.fintog=d=>{UI.finOp=UI.finOp===d.id?null:d.id;AU.sfx("ui");render();};
  ACT.finput=d=>{const f=G.F[d.id];if(!f||!finList(G,f.id).some(X=>X.id===d.v))return;f.fin=d.v;AU.sfx("ui");save();render();};}
/* called from tick(). The press shows the cut-in alone; the blow that follows plays her drawn special together with the damage */
function finShow(U,e,F,now){const sd=sideOf(e,F),k=spdK(),calm=HIT_CALM(),ms=calm?380:Math.max(1500/k,850);
  U.cutin={id:e.rid,name:e.an,side:sd,t:now,skill:e.skn,kind:"fin",w:e.w,fin:1,ms};U.caption={text:e.t,side:sd,heat:4};AU.sfx("kd");AU.cheer(1);if(navigator.vibrate&&SETTINGS.sfx!==false)try{navigator.vibrate(sd==="A"?[30,40,60]:40)}catch(_){}
  setTimeout(()=>{if(UI.fight===U&&U.cutin&&U.cutin.t===now){U.cutin=null;render();}},ms-30);return ms*k;}
/* what the ring plays for a finisher's own events (fin 1 = the big one, 2 = the quick blows and the count after it) */
function finPlay(U,e,sd,F,now){U.caption={text:e.t,side:sd,heat:4};if(e.fin!==1){if(e.ev==="hit")U.finW=520;return;}
  const me=F[sd].f,atk=e.ev==="hit",m=atk?spSheet(me.id,e.w,null,me):e.fk==="read"||e.fk==="breath"?spSheet(me.id,null,"def"):null,mv=m&&!m.td&&!m.ph&&!m.awaken?m:null;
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
  if(!F.A.finUsed&&F.round>=FIN_RD)L.splice(Math.min(1,L.length),0,["We never used our finisher","","From round 2, press the gold button under the skills. It works best when she's low on health","You never pressed the finisher"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n;
  const row=X=>{const on=(G.fins||{})[X.id],c=cur&&cur.id===X.id,ps=X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"";
    if(!on){const how=X.i===0?`Closeness ♥ Lv.7 · now Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
      return `<div class="q-fn lock"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${X.i===2?"???":esc(X.n)}</b><small>${esc(how)}</small></div></div>`;}
    return `<div class="q-fn${c?" on":""}"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${esc(X.n)}${mine&&c?" <em>Carried</em>":""}</b><small>${esc(finText(X))}</small>${ps}</div>${mine&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">Carry</button>`:""}</div>`;};
  const use="For the Four Regions bouts · carry 1 · one press a fight";
  return `<div class="q-fns"><p class="meta">${use}</p>${FINM[f.id].map(row).join("")}</div>`;}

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
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"The Four Regions line has a new move for everyone in camp · raise it on the fighter page, Skills tab"},
   ...(all?[{n:"coach",t:"That's all four lines. …Now it's our turn to write the fifth."}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"In the Four Regions, every opponent is a step up. It's time our fighters had finishers of their own."},
    {n:"coach",t:"They work in the Four Regions bouts. One press a fight, from round two on, so pick your moment."},
    {n:"coach",t:"And watch out. Every regional champion has one of her own."},
    {n:"nar",t:"See each fighter's finishers, and how to unlock more, on her fighter page, Skills tab"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();
