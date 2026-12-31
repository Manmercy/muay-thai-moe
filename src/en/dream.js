/* ================= Grandpa Chai's dream stairs (Man, 31 Dec 2026: "take everybody, then choose who boxes; 50 floors, bosses from Grandpa's memory, other fighters in between, start over every month";
   "make it fun and pretty; stars between the floors, by how well it went") =================
   Fifty rings on one winding stair, five times of Grandpa's life, ten rings each. The whole camp runs up together (the picture is src/stair.js); the player picks who boxes on each ring.
   - Health carries from ring to ring; the end of each time gives it all back. A girl who loses falls asleep. Resting gives everything back at any moment, for the price of the newest lesson.
   - Losing never sends anybody down. A new REAL month (Thai time) starts the stairs again with another order of opponents, the same for every camp.
   - Three stars a ring: won, three quarters of her health left, knocked out. They lie on the steps up to the next ring and open the chests of the month.
   - Grandpa gives one lesson of three every five rings. Outfits, titles and Grandpa's stories stay for good.
   - Strength per ring is fixed; it does not follow the player's team (Man's rule).
   State: G.dstair (G.dream belongs to the girls' own dream funds and to the hidden 12-floor version of 17 Dec, which is not read any more). */
const DR_SCHOOL={
 temple:{n:"Temple fair muay",d:"Normal rules"},
 kad:{n:"Rope-bound Muay (Kad Chuek)",d:"Every weapon hits harder, but both sides tire fast",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"Chaiya style",d:"Tight guard, hard to land on",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"Korat style",d:"Big looping punches, but tires fast",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"Lopburi style",d:"Slippery and sharp on the counter",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"Tha Sao style",d:"Fast low kicks",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"Krabi-Krabong",d:"Long range: our kicks and knees land less",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"Sumo",d:"Pushes you to the ropes: knees and elbows hit harder for both",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 judo:{n:"Judo",d:"Throws up close; knees and elbows hit harder for both",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 kendo:{n:"Kendo",d:"Long range: our kicks and knees land less",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 capo:{n:"Capoeira",d:"Unpredictable moves, dodges a lot",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"Kung Fu",d:"Fast counter-punches",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"Boxing",d:"Heavy punches; kicks are weaker for both sides",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"Karate",d:"One heavy strike at a time",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"The Golden Era Stage",d:"Masters with hearts that never quit",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"The Four Lines of Muay Thai",d:"Switches lineage each round: tight guard and sharp counters",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 mirror:{n:"Inner Shadow: ",d:"Fights exactly like her",weak:null},
 chai:{n:"Sirichai Muay",d:"Grandpa remembers all your moves",foe:{prep:.03,ctr:.02},weak:null}};
/* the five times: background, boss, and the people one meets on the way (name, school, style, sprite, new colour of a red kit) */
const DR_N=50,DR_SEG=10;
const DR_CH=[
 {n:"Temple Fair Bouts of Grandpa's Youth",bg:"bg_dream_1.webp",boss:["Wild-Fist Tiger","kad","pressure","dr_tiger"],foes:[["Mae Daeng of the Club Fist","temple","power","npc1"],["Coconut-Kicking Girl","temple","footwork","npc3"],["North Temple Gamecock","temple","pressure","rooster1"],["South Temple Gamecock","temple","counter","rooster3"],["Cart-Pulling Buffalo Mama","temple","inside","bull1"],["Likay Star Behind the Temple","temple","counter","npc4",290],["Heavy-Handed Khanom Krok Seller","kad","power","npc5",130],["Long-Drum Girl","temple","pressure","npc9"],["Quick-Feet Temple Kid","kad","footwork","npc11"],["Fairground Buffalo","kad","inside","bull2"]]},
 {n:"The Four Lines of Muay Thai",bg:"bg_dream_2.webp",boss:["Grandmaster of the Four Lines","all4","counter","dr_fourlines"],foes:[["Kru Phet of Chaiya","chaiya","counter","rgp_surat"],["Kru Hin of Korat","korat","power","rgp_khonkaen"],["Kru Thong of Lopburi","lopburi","footwork","rgp_lopburi"],["Kru Kaew of Tha Sao","thasao","pressure","rgp_uttaradit"],["Iron-Guard Chaiya Pupil","chaiya","inside","rgp_chumphon"],["Haymaker Korat Pupil","korat","pressure","rgp_ubon"],["Slippery Lopburi Pupil","lopburi","counter","rgp_suphan"],["Low-Kick Tha Sao Pupil","thasao","footwork","rgp_lampang"],["Twin-Elbow Chaiya Pupil","chaiya","counter","rgp_nakhonsi"],["Hot-Headed Korat Pupil","korat","power","rgp_buriram"]]},
 {n:"Foreign Arts",bg:"bg_dream_3.webp",boss:["Champion of All Styles","kad","power","dr_allstyle"],foes:[["Auntie Drunken Fist","kungfu","counter","dr_drunk"],["Black-Belt Samurai Girl","karate","power","dr_karate"],["Yoko-Buffalo the Giant","sumo","inside","bull3"],["Capoeira Paula","capo","footwork","dr_capo"],["Boxer Jenny","boxing","pressure","dr_boxing"],["Master of Krabi-Krabong","krabi","footwork","dr_krabi"],["Sweeping Ah Muay","kungfu","footwork","dr_wushu"],["Manila Gamecock","boxing","pressure","rooster2"],["Non-Stop Judo Girl","judo","inside","dr_judo"],["Bamboo Swordswoman","kendo","counter","dr_kendo"]]},
 {n:"The Golden Era Stage",bg:"bg_dream_4.webp",boss:["King of the Ratchadamnoen Stage","gold","counter","dr_king"],foes:[["Flying-Knee Goddess","gold","inside","npc13"],["High-Kick Queen","gold","footwork","npc7"],["Wind-Whipping Left","gold","power","npc9"],["Sky-Splitting Back Elbow","gold","counter","npc6"],["Diamond-Heart Lioness","gold","pressure","npc11"],["Golden Rooster of the Big Ring","gold","counter","rooster5"],["Red-Tail Black, Main Event","gold","footwork","rooster4"],["Main-Event Empress","gold","inside","npc8"],["Ringside Darling","gold","pressure","npc2"],["Touch-and-Run Ace","gold","footwork","npc10",280]]},
 {n:"Dream's Peak",bg:"bg_dream_5.webp",boss:["Young Chai","chai","pressure","dr_chai"],foes:[]}];
/* what a boss says while she waits on her ring */
const DR_BOSS_LINE={"Wild-Fist Tiger":"Chai! You got away last time — sending your grandkids instead today?","Grandmaster of the Four Lines":"All four directions of muay live in me. Pick which one you lose to.",
 "Champion of All Styles":"Chinese fists, Japanese kicks, a sumo shove — the full set, here it comes.","King of the Ratchadamnoen Stage":"Young Chai stood in my ring just once. Remember who won?","Young Chai":"You came, kiddo. Show Grandpa how far our camp has come.","Young Daeng":"Grandpa Chai's best student is right here! Get past me first if you want to see him"};
/* strength per ring: a first-year camp gets stuck around ring 10, a fifth-year one around 35–40, the top is for those who can beat Ladda (checked with bots, tools/dream-bot.js) */
const DR_T=[[1,6.8],[5,9.8],[10,13.2],[15,15.4],[20,18],[30,23],[40,26.8],[49,28.8],[50,29.2]];
const drT=n=>{for(let i=1;i<DR_T.length;i++)if(n<=DR_T[i][0]){const [a,x]=DR_T[i-1],[b,y]=DR_T[i];return x+(y-x)*(n-a)/(b-a);}return DR_T[DR_T.length-1][1];};
/* Grandpa's lessons, one of three every five rings; they stay until the month ends or the camp takes a rest */
const DR_BOON={
 breath:{n:"Breathe deep, kiddo",d:"Everybody gets 35% health back now",ic:"s_breath",now:1},
 jab:{n:"Land the first punch",d:"Punches 8% harder",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"Kick to the neck",d:"Kicks 10% harder",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"Knees are Grandpa's favourite",d:"Knees 10% harder",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"Keep your elbows sharp",d:"Elbows 10% harder",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"Dodge first, then counter",d:"Counters 3% more often",ic:"defense",fx:{ctr:.03}},
 heart:{n:"A heart that won't fall",d:"Her first loss leaves 25% health, not sleep",ic:"heart",one:1},
 calm:{n:"Don't rush",d:"Tiredness builds up half as fast",ic:"tape",one:1},
 rice:{n:"A big pot of rice soup",d:"Everybody asleep wakes up with 50% health",ic:"p_bowl",now:1,need:(G,D)=>drTeam(G).some(f=>D.sl[f.id])},
 cheer:{n:"Dream crowd",d:"Readiness +3%",ic:"p_mic",fx:{prep:.03}},
 short:{n:"Fight fast, finish fast",d:"Normal floors last only 2 rounds",ic:"bell",one:1},
 school:{n:"Same lineage",d:"Send a fighter with the edge: every strike 8% harder",ic:"g_book",one:1}};
const DR_CHEST=[[30,{coin:15}],[60,{dust:20}],[90,{coin:30}],[120,{dust:40}],[150,{coin:60}]];
const DR_MILE={20:{out:"ladder"},30:{title:"Grandpa Chai's Grandkid"},40:{out:"ladgold"},50:{title:"Heir of the Dream Ring"}};
const DR_HP2=.75,DR_TRIES=3; /* a boss keeps her wounds while up to three of ours box her one after the other */
const DR_STORY=[
 ["Grandpa's first night in the ring","Grandpa was sixteen, in shorts borrowed from the boy next door, fighting at a temple fair because they were a fighter short.","Lost in round three, but got a bowl of rice soup and Grandma's cheering.","\"From that night on, Grandpa never wanted to leave the ring again.\""],
 ["Touring the four directions","Grandpa rode third-class trains to every region with one old pair of gloves.","In Chaiya the guard shut him out; in Korat the looping punches left his ears ringing.","\"Every region's muay is like a dialect. Listen first, then answer.\""],
 ["The night he traded blows with foreigners","Fighters from abroad came to challenge Muay Thai at a fair. Grandpa volunteered first.","Won some, lost some, but ate dinner together every night.","\"Fists speak different languages, but tiredness speaks just one.\""],
 ["The one big stage of his life","Grandpa fought on the big stage in Bangkok just once, against the best of his era.","He lost on points, but it was the one purse he hadn't managed to give away yet. It bought the land by the river.","\"That spot is where Sirichai Camp stands today.\""],
 ["Young Chai","In the dream, young Grandpa smiles wider than in any photo at home.","\"Grandpa didn't come to teach muay. He just wanted to see how far our camp has come.\"","\"Go on, kiddo. Grandpa's watching.\""]];
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"This punch… Grandpa taught you this one.",ploy:"You're the girl Grandpa sent a letter to, aren't you… you made it after all.",mali:"A guard that tight… that's Chaiya muay from your home, isn't it?",
 baibua:"An elbow like that… the same Lanna line Grandpa traded with at Khuang Mueang.",tabtim:"Long kicks, keeping range… Grandpa's shins went blue from these.",
 alicia:"Heavy hands and the clinch… real Lopburi muay. Grandpa still remembers.",chaba:"Dodge then press, never stop… the southern sea wind. Grandpa fought there three nights running."};
const DR_CHAI_DEF="Daeng taught you that one, didn't he?";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["Time to wake up, kiddo. The rooster's crowed.","That summer you tipped Kati into the ditch, Grandpa laughed all night.","Keep the camp books tidy. Grandpa never could.","Eat breakfast, kiddo. Don't work till you forget.","Is Daeng still stubborn? Keep an eye on his knee for me.","This camp isn't Grandpa's anymore. It's yours now.",
 "The gym roof leaks in the left corner. Grandpa never got round to fixing it.","Does Auntie Daeng still make khanom krok as good as ever?","Tell Kati Grandpa never once regretted taking her in.",
 "Grandpa couldn't sleep before big fights either. Nothing to be ashamed of.","Those old gloves in the cupboard, you can throw them out… no wait, don't.","Sweet dreams, kiddo. Grandpa just dropped by tonight."];


/* ---------- the state ---------- */
const drMonth=()=>{const d=hnTh();return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0");};
const drDays=()=>{const d=hnTh();return Math.max(1,Math.ceil((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-d.getTime())/864e5));};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function drS(G){const D=G.dstair=G.dstair||{best:0,paid:{},story:{},titles:[]},k=drMonth();
  if(D.k!==k){D.was=D.k&&D.fl?{fl:D.fl,st:drStars(D)}:null;Object.assign(D,{k,fl:0,st:{},hp:{},sta:{},sl:{},hu:{},bo:[],pick:null,hurt:null,ch:{},nb:0});}
  return D;}
const drStars=D=>Object.values(D.st||{}).reduce((n,s)=>n+s,0);
function drTeam(G){return ladRoster().filter(f=>f.canon||f.id==="prod_B").sort((a,b)=>ovr(b.a)-ovr(a.a));}
const drAwake=(G,D)=>drTeam(G).filter(f=>!D.sl[f.id]);
const drHp=(D,id)=>D.hp[id]==null?1:D.hp[id];
const drPart=n=>Math.min(DR_CH.length-1,Math.floor((Math.max(1,n)-1)/DR_SEG));
/* one ring; the order of the month is the same for every camp */
function drFloor(G,n){const D=drS(G),seed=[...D.k].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),ch=drPart(n),C=DR_CH[ch],i=(n-1)%DR_SEG,boss=i===DR_SEG-1;let f;
  if(boss)f=C.boss;
  else if(ch<4){const r=drRng(seed+ch*977),L=C.foes.slice();for(let q=L.length-1;q>0;q--){const w=Math.floor(r()*(q+1));[L[q],L[w]]=[L[w],L[q]];}f=L[i];}
  else if(i<4){const B=DR_CH[i].boss;f=[B[0]+" (rematch)",B[1],B[2],B[3]];}
  else if(i===4)f=["Young Daeng","gold","pressure","dr_daeng"];
  else{const L=CANON_IDS.filter(id=>["kati","mali","rin","ploy","fah"].includes(id)&&G.F[id]),r=drRng(seed+4e3),q=Math.floor(r()*L.length),id=L[(q+i)%L.length]||"kati";f=["Inner Shadow: "+(G.F[id]||{name:"Kati"}).name,"mirror",G.F[id]?fightStyle(G.F[id]):"counter",id,null,1];}
  return {n,ch,boss,name:f[0],sch:f[1],sty:f[2],spr:f[3],hue:f[4],shade:f[5],t:+(drT(n)+(!boss&&i===4?.4:0)).toFixed(2),seed:(seed+n*7919)>>>0,ro:boss?5:3};}
const drCur=G=>{const D=drS(G);return UI.drRe&&UI.drRe<=D.fl?UI.drRe:Math.min(DR_N,D.fl+1);};
const drRo=(D,fl)=>fl.boss?5:D.bo.includes("short")?2:3;
/* a shadow of one of the girls: her own sheet, painted over with the night */
function drShade(id){const k="drsh_"+id+"_sheet.webp";if(IMGS[k])return "drsh_"+id;const s=img(spriteFile(id+"_sheet"));if(!s.complete||!s.naturalWidth)return id;
  const c=document.createElement("canvas");c.width=s.naturalWidth;c.height=s.naturalHeight;const x=c.getContext("2d");x.drawImage(s,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(30,12,66,.72)";x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="lighter";x.globalAlpha=.16;x.drawImage(s,0,0);IMGS[k]=c;return "drsh_"+id;}
/* who has a painted face: the people of Grandpa's memory, and the shadows (the girl herself, darkened) */
const DR_POR={dr_tiger:1,dr_fourlines:1,dr_allstyle:1,dr_king:1,dr_chai:1,dr_daeng:1};
const drFacePic=fl=>fl.shade?fl.spr+"_angry":DR_POR[fl.spr]?"npc_"+fl.spr:"";
const drFace=fl=>{const k=drFacePic(fl);return k?`<img class="dfa${fl.shade?" shd":""}" src="${ASSET}${k}_face.webp" alt="" onerror="this.remove()">`:"";};
function drFoe(G,D,fl,last){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;if(fl.sch==="chai"&&last&&G.F[last])sty=fightStyle(G.F[last]); /* Young Chai boxes in the style of the girl we send */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const id="q_lad_dream",o=baseFighter(id,{name:fl.name,full:fl.name,div:"X",camp:"quest",color:fl.sch==="chai"?"#c8a24a":fl.shade?"#6a4bd0":"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  o.sprite=fl.shade?drShade(fl.spr):fl.spr;if(fl.hue!=null)o.tintHue=fl.hue;
  o.fstyle=sty;o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;o.facePic=drFacePic(fl);o.lvl=powLv(o);G.F[id]=o;return id;}
function drFx(D,f,fl){const fx={dmg:{},hit:{}},S=DR_SCHOOL[fl.sch];for(const k of D.bo){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  if(D.bo.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* each school is a ring rule of the fight engine (the hook of the old tower) */
for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
TIER.dream={name:"Grandpa's Dream Stairs",win:0,lose:0,rep:0,off:1};

/* ---------- one bout ---------- */
const drStarOf=(win,hp,ko)=>win?1+(hp>=DR_HP2?1:0)+(ko?1:0):0;
/* the bout itself: fills in the state and says what happened; it draws nothing */
function drSettle(G,n,id,F){const D=drS(G),fl=drFloor(G,n),win=ladWin(F)==="A",hp=win?Math.max(.05,ladHp(F,"A")):0,ko=win&&ladKO(F),st=drStarOf(win,hp,ko),E={n,id,win,ko,hp,st,got:[],cards:[],spr:fl.spr};
  D.nb=(D.nb||0)+1;D.sta[id]=Math.min(40,(D.sta[id]||0)+(D.bo.includes("calm")?3:6));
  if(win){D.hp[id]=hp;D.hurt=null;const was=D.st[n]||0,t0=drStars(D);if(st>was)D.st[n]=st;E.was=was;const t1=drStars(D);
    if(n===D.fl+1){D.fl=n;E.up=1;const c=4+2*fl.ch+(fl.boss?20:0);
      if(!D.paid[n]){D.paid[n]=1;shopGain(G,"tower",c);E.got.push(["sp_coin",c]);if(fl.boss){const u=10+5*fl.ch;G.dust=(G.dust||0)+u;E.got.push(["sp_dust",u]);}}
      if(n>(D.best||0)){D.best=n;const M=DR_MILE[n];if(M){if(M.out)E.cards.push({t:"out",k:M.out});if(M.title&&!(D.titles||[]).includes(M.title)){(D.titles=D.titles||[]).push(M.title);if(!G.ptitle)G.ptitle=M.title;E.cards.push({t:"title",v:M.title});}}}
      if(fl.boss){E.boss=1;D.hp={};D.sta={};D.sl={};D.hu={};if(!D.story[fl.ch]){D.story[fl.ch]=1;E.cards.unshift({t:"story",i:fl.ch});}for(const f of drTeam(G))f.morale=Math.min(100,(f.morale||70)+2);}
      if(n%5===0&&n<DR_N)D.pick=drDeal(G,D,n);}
    for(const [q,g] of DR_CHEST)if(t0<q&&t1>=q&&!D.ch[q]){D.ch[q]=1;if(g.coin){shopGain(G,"tower",g.coin);E.got.push(["sp_coin",g.coin,"chest"]);}if(g.dust){G.dust=(G.dust||0)+g.dust;E.got.push(["sp_dust",g.dust,"chest"]);}}}
  else{const left=F?Math.max(.05,ladHp(F,"B")):1;
    if(D.bo.includes("heart")&&!D.hu[id]){D.hu[id]=1;D.hp[id]=.25;E.held=1;}else{D.hp[id]=0;D.sl[id]=1;}
    if(fl.boss){const H=D.hurt&&D.hurt.n===n?D.hurt:{n,k:0};H.k++;H.hp=left;D.hurt=H.k>=DR_TRIES?null:H;if(!D.hurt)E.fresh=1;}
    if(!drAwake(G,D).length)E.out=1;}
  if(E.cards.length)D.show=(D.show||[]).concat(E.cards); /* kept in the save: closing the window or the game during the run does not lose them */
  if(typeof popT==="function")popT("dream_bout",{feat:"dream",floor:n,part:fl.ch+1,boss:!!fl.boss,school:fl.sch,win,stars:st,style:G.F[id]?fightStyle(G.F[id]):null,ovr:G.F[id]?+ovr(G.F[id].a).toFixed(1):null,hp_left:Math.round(hp*100),quick:!!UI.drRunning,again:!E.up&&win,lessons:D.bo.length});
  return E;}
function drFight(G,n,id,live,cb){const D=drS(G),k0=D.k,f=G.F[id],fl=drFloor(G,n);ladClean(G);const foe=drFoe(G,D,fl,id);f.__ladHp=drHp(D,id);f.__ladSta=Math.round(D.sta[id]||0);f.__ladFx=drFx(D,f,fl);if(fl.boss&&D.hurt&&D.hurt.n===n)G.F[foe].__ladHp=D.hurt.hp;
  LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;const end=F=>{LAD_RULE=null;LAD_BG=null;let E=null;try{if(drS(G).k===k0)E=drSettle(G,n,id,F);/* the real month turned during the bout: that stair is gone */else{UI.drRe=null;D.was=null;toast("New month, new stairs!");}}finally{ladClean(G);}cb(E);};
  try{ladBout(id,foe,drRo(D,fl),!!live,"dream",end);}catch(e){console.error("dream",e);LAD_RULE=null;LAD_BG=null;ladClean(G);cb(null);}}
/* how strong one of ours really is: her stats, and from the second year the edge her skills give (the same measure the bout offers use). It takes a while to work out,
   so a girl nobody has measured yet counts by her stats until the small steps below are through */
const drPow=(G,f)=>ovr(f.a)+(f.vet||0)+((G.season||1)>=2&&_edge[f.id]?_edge[f.id].v:0);
function drWarm(G){if((G.season||1)<2||UI.drWarm)return;const L=drTeam(G).filter(f=>!_edge[f.id]);if(!L.length)return;UI.drWarm=1;let g=null,ch=0;const go=()=>{const t=performance.now();while(performance.now()-t<7){if(!g){const f=L.shift();if(!f||!UI.modal||UI.modal.type!=="dream"){UI.drWarm=0;if(ch&&UI.modal&&UI.modal.type==="dream"&&!UI.drEvs)render();return;}g=edgeRun(f);ch=1;}if(g.next().done)g=null;}setTimeout(go,16);};setTimeout(go,900);}
/* what that means for the player */
const drTag=d=>d<-1?["Easy","easy"]:d<1.5?["Even",""]:d<3.5?["It is","hard"]:["Very hard","hard"];
/* who to send when nobody is chosen: whoever has the best mix of strength, health and the right style */
function drScore(G,D,fl,f){const S=DR_SCHOOL[fl.sch]||{};return drPow(G,f)+(S.weak&&fightStyle(f)===S.weak?1:0)-(1-drHp(D,f.id))*7-(D.sta[f.id]||0)*.04;}
const drBest=(G,D,fl)=>drAwake(G,D).sort((a,b)=>drScore(G,D,fl,b)-drScore(G,D,fl,a))[0]||null;
const drSel=(G,D,fl)=>{const s=UI.drSel&&G.F[UI.drSel];return s&&s.camp==="player"&&!D.sl[s.id]&&drTeam(G).some(f=>f.id===s.id)?s:drBest(G,D,fl);};
function drGo(G,live){const D=drS(G);if(UI.drBusy||D.pick)return;const n=drCur(G),fl=drFloor(G,n),f=drSel(G,D,fl);if(!f)return;UI.drBusy=1;
  if(fl.sch==="chai"&&live)toast(`Young Chai: “${DR_CHAI_LINE[f.id]||DR_CHAI_DEF}”`);if(live)UI.modal=null;
  drFight(G,n,f.id,live,E=>{UI.drBusy=0;save();UI.modal={type:"dream"};if(E)drShow(E);render();});}
/* rings far below the team are run through, up to the next lesson */
const DR_EASY=2;
function drCanRun(G,D){if(D.pick||UI.drRe||D.fl>=DR_N)return false;const f=drBest(G,D,drFloor(G,D.fl+1));return !!f&&drHp(D,f.id)>=.45&&drPow(G,f)>=drFloor(G,D.fl+1).t+DR_EASY;}
function drRun(G){const D=drS(G);if(UI.drBusy||!drCanRun(G,D))return;const L=[];UI.drRunning=1;let g=0;
  while(!D.pick&&D.fl<DR_N&&g++<DR_SEG&&drCanRun(G,D)){const n=D.fl+1,f=drBest(G,D,drFloor(G,n));let E=null;drFight(G,n,f.id,false,x=>{E=x;});if(!E)break;L.push(E);if(!E.win)break;}
  UI.drRunning=0;if(typeof popT==="function")popT("dream_quick",{feat:"dream",from:L.length?L[0].n:null,to:D.fl,n:L.length});save();if(L.length)drShow(L);render();}
function drRest(G){const D=drS(G),lost=D.bo.pop()||null;D.hp={};D.sta={};D.sl={};D.hu={};D.hurt=null;if(typeof popT==="function")popT("dream_rest",{feat:"dream",floor:D.fl+1,lost});save();return lost;}
/* ---------- lessons ---------- */
function drDeal(G,D,n){const r=drRng((drFloor(G,n).seed^((G.seed||1)*2654435761))>>>0),K=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(G,D))return false;if(k==="breath"&&n%DR_SEG===0)return false;return !b.one||!D.bo.includes(k);}),o=[];while(o.length<3&&K.length)o.push(K.splice(Math.floor(r()*K.length),1)[0]);return o;}
function drTake(G,k){const D=drS(G);if(!D.pick||!D.pick.includes(k))return;if(k==="breath")for(const f of drTeam(G)){if(!D.sl[f.id])D.hp[f.id]=Math.min(1,drHp(D,f.id)+.35);}
  else if(k==="rice"){for(const id in D.sl)if(D.sl[id]){D.sl[id]=0;D.hp[id]=.5;D.sta[id]=0;}}
  else D.bo.push(k);D.pick=null;if(typeof popT==="function")popT("dream_boon",{feat:"dream",boon:k,floor:D.fl});try{AU.sfx("whup");}catch(e){}save();render();}

/* ---------- the window: the stair fills it, one small panel lies on it ---------- */
const drPic=(k,c)=>`<i class="dpi${c?" "+c:""}">${PIC(k)}</i>`;
/* cards that come after the run: a story of Grandpa's, an outfit, a title */
const drWait=G=>{const D=drS(G);return D.show&&D.show.length?D.show.slice():null;};
function drShow(E){const L=[].concat(E);UI.drSel=null;UI.drEvs=L;stPlay(L,()=>{const l=L[L.length-1];UI.drEvs=null;UI.drCards=drWait(G);UI.drNote=l.win?(L.length>1?{t:"run",n:L.length,st:L.reduce((a,e)=>a+Math.max(0,e.st-(e.was||0)),0)}:null):{t:l.out?"out":l.held?"held":l.fresh?"fresh":"lost",id:l.id,n:l.n};if(l.win&&UI.drRe)UI.drRe=null;render();});}
/* the words over the run: the ring, the new time, what was won */
function drBig(E){const fl=drFloor(G,E.n),nx=E.up&&E.n<DR_N?drPart(E.n+1):fl.ch,got=E.got.map(([k,n,c])=>`<span>${c?s2Pic("sp_chestx","mid"):""}${s2Pic(k,"mid")}+${n}</span>`).join("");
  return `${E.up?E.n>=DR_N?"<b>The top of the dream!</b>":nx!==fl.ch?`<small>Era ${nx+1}</small><b>${esc(DR_CH[nx].n)}</b>`:`<b>Floor ${E.n}</b>`:`<b>${E.st>(E.was||0)?"More stars!":"No new star"}</b>`}${got?`<em>${got}</em>`:""}`;}
/* Grandpa looks over the edge of the panel when it is him who speaks */
const drGp=()=>`<span class="dgp" aria-hidden="true"><img src="${ASSET}npc_puchai.webp" alt=""></span>`;
const drStarRow=(s,c)=>`<span class="dst3${c?" "+c:""}">${[0,1,2].map(i=>`<i class="${i<s?"on":""}">${PIC("star")}</i>`).join("")}</span>`;
function drChip(f,D,fl,sel){const S=DR_SCHOOL[fl.sch]||{},out=!!D.sl[f.id],hp=Math.round(drHp(D,f.id)*100),good=!out&&S.weak&&fightStyle(f)===S.weak;
  return `<button class="dch${sel?" on":""}${out?" out":""}${good?" good":""}" data-act="drsel" data-v="${f.id}" aria-pressed="${sel}" ${out?"disabled":""}><span><img src="${faceSrc(f.id,out?"sad":hp<35?"flustered":"happy")}" alt="" onerror="this.onerror=null;this.src='${faceSrc(f.id,"happy")}'">${good?`<em>Edge</em>`:""}${out?`<em class="z">Asleep</em>`:""}</span><b>${esc(f.name)}</b><u class="${hp<35?"lo":hp<65?"md":""}"><s style="width:${out?0:hp}%"></s></u></button>`;}
function dreamHTML(){const D=drS(G),st=drStars(D),n=drCur(G),fl=drFloor(G,n),mv=!!UI.drEvs,top=D.fl>=DR_N&&!UI.drRe;
  const shown=mv?UI.drEvs[0].n-1:D.fl,s0=mv?st-UI.drEvs.reduce((a,e)=>a+(e.win?Math.max(0,e.st-(e.was||0)):0),0):st;
  const head=`<div class="dst-top"><h2>${UI.drInfo?"Prizes and stories":`Floor <b>${Math.max(0,shown)}</b><small>/${DR_N}</small>`}</h2><button class="dst-st" data-act="drinfo" aria-label="See prizes and stars">${drPic("star")}<b>${s0}</b><small>/150</small></button></div>`;
  let p="";
  if(mv)p="";
  else if(UI.drInfo)p=drInfoHTML(D,st);
  else if(UI.drCards&&UI.drCards.length)p=drCardHTML(UI.drCards[0]);
  else if(D.pick)p=`<div class="dsh pick">${drGp()}<h3>What should Grandpa teach?</h3><div class="dbs">${D.pick.map(k=>{const b=DR_BOON[k];return `<button class="dbn" data-act="drtake" data-v="${k}">${drPic(b.ic,"big")}<b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}).join("")}</div></div>`;
  else if(top)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">${st>=150?"You have every star":`${150-st} stars to go. Tap a floor to go back for them`}</p>${st>=150?"":drMissHTML(D)}<div class="dft"><button class="btn gold" data-act="closeModal">Back to camp</button></div></div>`;
  else{const T=drTeam(G),aw=drAwake(G,D);
    if(!T.length)p=`<div class="dsh"><p class="dn">Nobody can fight right now. Come back when somebody is healthy and at the camp</p><div class="dft"><button class="btn gold" data-act="closeModal">Back to camp</button></div></div>`;
    else if(!aw.length)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">Everybody is asleep. After a nap you go on from floor ${n}</p><div class="dft"><button class="btn" data-act="closeModal">Back to camp</button><button class="btn gold" data-act="drrest">Awake! Go on</button></div>${drLostNote(D)}</div>`;
    else{const f=drSel(G,D,fl),S=DR_SCHOOL[fl.sch]||{},c=drTag(fl.t-drPow(G,f)),re=!!UI.drRe,run=drCanRun(G,D),had=D.st[n]||0,hu=fl.boss&&D.hurt&&D.hurt.n===n?D.hurt:null,N=UI.drNote,hurtAny=T.some(q=>D.sl[q.id]||drHp(D,q.id)<.995);
      const note=N&&N.t!=="run"&&G.F[N.id]?`<p class="dn bad">${N.t==="held"?`${esc(G.F[N.id].name)} did not give up. She can still fight!`:N.t==="fresh"?`All ${DR_TRIES} have tried. The boss is fully recovered`:`${esc(G.F[N.id].name)} is fast asleep. Send somebody else`}</p>`:"";
      p=`<div class="dsh"><div class="dfo">${drFace(fl)}<div><b>${fl.boss?drPic("qz_crown"):""}${esc(fl.name)}</b><small>${esc(S.n||"")}${S.weak?` · weak to ${esc(FSTYLE[S.weak]||"")}`:""} · ${drRo(D,fl)} rounds</small></div><span class="dcp ${c[1]}">${c[0]}</span></div>
        ${hu?`<u class="dbh"><s style="width:${Math.round(hu.hp*100)}%"></s><em>Boss health ${Math.round(hu.hp*100)}% · you can send ${DR_TRIES-hu.k} more</em></u>`:""}
        <div class="dgo"><span class="${had>=1?"on":""}">${PIC("star")} Win</span><span class="${had>=2?"on":""}">${PIC("star")} 75% health</span><span class="${had>=3?"on":""}">${PIC("star")} Knockout</span></div>${note}
        <div class="dtm" data-sk="drtm">${T.map(q=>drChip(q,D,fl,q.id===f.id)).join("")}</div>
        <div class="dft">${re?`<button class="btn" data-act="drre" data-v="0">Back up</button>`:hurtAny?`<button class="btn drr${UI.drRestAsk?" ask":""}" data-act="drrest">${UI.drRestAsk?`Give up “${esc(DR_BOON[D.bo[D.bo.length-1]].n)}”?`:"Rest"}</button>`:""}${run?`<button class="btn" data-act="drrun">Rush up</button>`:`<button class="btn" data-act="drgo" data-v="sim">Simulate</button>`}<button class="btn gold" data-act="drgo" data-v="live">Fight!</button></div></div>`;}}
  const say=!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&DR_BOSS_LINE[fl.name]&&!UI.drHush?`<p class="dsay">${DR_BOSS_LINE[fl.name].split(" ").map(w=>`<span>${esc(w)}</span>`).join(" ")}</p>`:"";
  return `<div class="dst${mv?" mv":""}${UI.drInfo?" inf":""}"><canvas data-dst aria-hidden="true"${mv?' data-act="drskip"':""}></canvas>${head}<div class="dst-big" aria-live="polite"></div>${say}${p}</div>`;}
const drLostNote=D=>D.bo.length?`<p class="dn sm">The newest lesson will be lost: ${esc(DR_BOON[D.bo[D.bo.length-1]].n)}</p>`:"";
/* rings below that still miss a star */
const drMissHTML=D=>{const L=[];for(let i=D.fl;i>=1;i--)if((D.st[i]||0)<3)L.push(i);return L.length?`<div class="dms" data-sk="drms">${L.map(i=>`<button data-act="drre" data-v="${i}" aria-label="Go back to floor ${i}"><b>${i}</b>${drStarRow(D.st[i]||0)}</button>`).join("")}</div>`:"";};
function drInfoHTML(D,st){const M=[[20,"ladder"],[40,"ladgold"]].map(([n,k])=>`<li class="${outfitOk(G,null,k)?"got":""}"><button data-act="opv" data-v="ladder,ladgold" data-i="${n===20?0:1}" aria-label="See it in the ring">${`<canvas width="112" height="112" data-dro="${k}"></canvas>`}</button><b>Floor ${n}</b><small>${esc(OUTFITS[k].name)}</small></li>`).join("")+`<li class="${D.best>=DR_N?"got":""}"><span class="${D.best>=DR_N-1?"":"who"}"><img src="${ASSET}npc_dr_chai_fight.webp" alt=""></span><b>Floor ${DR_N}</b><small>${D.best>=DR_N-1?"Young Chai":"Who waits at the top?"}</small></li>`;
  return `<div class="dsh dinf"><div class="dif" data-sk="drif"><ul class="dmi">${M}</ul>
    <div class="s2ch dci"><u class="s2bar"><s style="width:${Math.min(100,Math.round(st/150*100))}%"></s></u>${DR_CHEST.map(([q,g])=>`<span class="${D.ch[q]?"got":""}" style="left:${q/150*100}%">${s2Pic(D.ch[q]?"sp_chestx":"sp_chest","mid")}<small>${q}</small><b>${s2Pic(g.coin?"sp_coin":"sp_dust")}${g.coin||g.dust}</b></span>`).join("")}</div>
    ${D.bo.length?`<h3>Lessons you carry</h3><div class="dbo">${D.bo.map(k=>`<span>${drPic(DR_BOON[k].ic)}${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:""}
    ${drMissHTML(D)?`<h3>Floors still missing stars</h3>${drMissHTML(D)}`:""}
    <h3>Grandpa's stories</h3><div class="dst5">${DR_STORY.map((s,i)=>D.story[i]?`<button data-act="drread" data-v="${i}">${drPic("g_book")}${esc(s[0])}</button>`:`<span>${drPic("g_book")} Beat the boss of floor ${(i+1)*DR_SEG}</span>`).join("")}</div>
    <p class="dn sm">The whole camp comes along. Health does not come back until you beat the boss of every 10th floor · losing never sends you down · new stairs in ${drDays()} days</p></div>
    <div class="dft"><button class="btn gold" data-act="drinfo">Back to the stairs</button></div></div>`;}
function drCardHTML(c){if(c.t==="story"){const s=DR_STORY[c.i];return `<div class="dsh card sto">${drGp()}<img class="dsp" src="${ASSET}dream_story_${c.i+1}.webp" alt="" onerror="this.remove()"><small>Grandpa's story</small><h3>${esc(s[0])}</h3>${s.slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}<div class="dft"><button class="btn gold" data-act="drcard">I heard it all</button></div></div>`;}
  if(c.t==="out")return `<div class="dsh card"><div class="dop">${opvCv(c.k)}</div><h3>${esc(OUTFITS[c.k].name)} is yours!</h3><p class="dn">Wear it on the character page, Outfits tab</p><div class="dft"><button class="btn gold" data-act="drcard">Great</button></div></div>`;
  return `<div class="dsh card"><h3>A new title for the camp</h3><p class="dtt">${esc(c.v)}</p><div class="dft"><button class="btn gold" data-act="drcard">So proud</button></div></div>`;}
UPG_MODAL.dream=dreamHTML;
/* small still pictures of the two outfits */
function drThumbs(k){let left=0;document.querySelectorAll("canvas[data-dro]").forEach(c=>{if(c.__ok)return;const q=c.dataset.dro,f=G.F[opvWho(q)],s=f&&sheetFor({...f,outfit:q,camp:"player"});if(!s||s.complete===false||!(s.width||s.naturalWidth)){left=1;return;}const x=c.getContext("2d");x.clearRect(0,0,112,112);drawFrame(x,s,ROW.guard,0,56,107,106,false);c.__ok=1;});if(left&&(k||0)<40)setTimeout(()=>drThumbs((k||0)+1),150);}
Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn())return;const D=drS(G);Object.assign(UI,{drRestAsk:0,drInfo:0,drRe:null,drSel:null,drNote:null,drCards:drWait(G),drEvs:null,drBusy:0,drHush:0});ST.ev=null;ST.cam=null;ST.free=null;if(D.was){toast(`New month, new stairs! Last month you reached floor ${D.was.fl}`);D.was=null;save();}
    if(!D.seen){D.seen=1;if(typeof popT==="function")popT("dream_start",{feat:"dream",month:D.k,team:drTeam(G).length,best:D.best||0});}UI.modal={type:"dream"};render();drWarm(G);},
  drsel:d=>{UI.drSel=d.v;UI.drRestAsk=0;UI.drNote=null;ST.hopId=d.v;ST.hopT=performance.now();try{AU.sfx("ui");}catch(e){}render();},
  drgo:d=>{UI.drRestAsk=0;UI.drNote=null;drGo(G,d&&d.v==="live");},
  drrun:()=>{UI.drRestAsk=0;UI.drNote=null;drRun(G);},
  drskip:()=>{if(ST.ev)ST.ev.skip=1;},
  drtake:d=>drTake(G,d.v),
  drrest:()=>{const D=drS(G);if(D.bo.length&&!UI.drRestAsk&&drAwake(G,D).length){UI.drRestAsk=1;render();return;}UI.drRestAsk=0;UI.drNote=null;drRest(G);try{AU.sfx("whsoft");}catch(e){}render();},
  drinfo:()=>{UI.drInfo=UI.drInfo?0:1;UI.drRestAsk=0;render();if(UI.drInfo)drThumbs(0);},
  drre:d=>{UI.drRe=+d.v||null;UI.drInfo=0;UI.drSel=null;UI.drNote=null;ST.cam=null;render();},
  drread:d=>{UI.drInfo=0;UI.drCards=[{t:"story",i:+d.v,re:1}];render();},
  drcard:()=>{const C=UI.drCards||[],c=C.shift(),D=drS(G);if(c&&!c.re&&D.show){D.show.shift();if(!D.show.length)delete D.show;save();}UI.drCards=C.length?C:null;render();}});
/* the two outfits that belong to the stair: whoever had them from the old tower keeps them */
{const N={ladder:[20,15],ladgold:[40,50]};for(const k in N)if(OUTFITS[k]){OUTFITS[k].hint=`Reach this floor of Grandpa's Dream Stairs: ${N[k][0]}`;OUTFITS[k].need=G=>((G.dstair&&G.dstair.best)||0)>=N[k][0]||((G.ladder&&G.ladder.best)||0)>=N[k][1];}}
