/* ฝันของปู่ชัย — the roguelite tower (Man 17 Dec 2026, design: project doc claude/grandpa-dream-tower.md).
   Grandpa Chai visits the manager's dream and takes three fighters up the rings of his memories: 12 floors in 5 parts, HP and tiredness carry
   from floor to floor, every win offers one of Grandpa's lessons, each part ends with a fork (rest or wager). Young Chai waits at the top.
   One rewarded run per in-game week (more runs are practice); nothing carries back to the real camp except a little morale.
   Hidden behind upgOn() with the rest of the big upgrade. Run state lives in G.dream.run so a reload doesn't lose it. */
const DR_SCHOOL={
 temple:{n:"庙会泰拳",d:"一般规则"},
 kad:{n:"缠绳泰拳",d:"所有武器都变强，但双方都容易累",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"猜也流",d:"防守坚固，攻击难打中",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"呵叻流",d:"大动作很重，但容易累",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"华富里流",d:"擅长闪躲，反击锐利",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"他绍流",d:"快速低扫腿",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"泰式兵器术",d:"距离远，我方的腿和膝难打中",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"相扑",d:"推到围绳边，双方的膝和肘都变强",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 capo:{n:"卡波耶拉",d:"动作难以捉摸，常常躲开",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"功夫",d:"快速的反击拳",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"拳击",d:"连打，双方都禁止用腿",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"空手道",d:"一击很重",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"黄金时代的大舞台",d:"高手，绝不折断的心",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"泰拳四流派",d:"每回合更换流派，防守坚固、反击锐利",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 chai:{n:"诗里猜流",d:"爷爷记得孙女所有的招式",foe:{prep:.03,ctr:.02},weak:null}};
/* the five parts of the dream — 2+3+3+3+1 = 12 floors */
const DR_CH=[
 {n:"爷爷年轻时的庙会泰拳",bg:"bg_temple_dusk.webp",floors:2,foes:[["棍拳阿丹","temple","power","dr_daeng"],["踢椰子的小伙子","temple","footwork","dr_coconut"]],boss:["蛮拳阿虎","kad","pressure","dr_tiger"]},
 {n:"泰拳四流派",bg:"bg_fair_fest.webp",floors:3,foes:[["猜也的佩师傅","chaiya","counter","dr_chaiya"],["呵叻的欣师傅","korat","power","dr_korat"],["华富里的通师傅","lopburi","footwork","dr_lopburi"],["他绍的皎师傅","thasao","pressure","dr_thasao"]],boss:["四流派大宗师","all4","counter","dr_fourlines"]},
 {n:"异国武术",bg:"bg_gang_hq.webp",floors:3,foes:[["醉拳老师父","kungfu","counter","dr_kungfu"],["黑带武士空手家","karate","power","dr_karate"],["巨汉横纲","sumo","inside","dr_sumo"],["卡波耶拉的保罗","capo","footwork","dr_capo"],["拳击手强尼","boxing","pressure","dr_boxer"],["兵器术宗师","krabi","footwork","dr_krabi"]],boss:["全流派冠军","kad","power","dr_allstyle"]},
 {n:"黄金时代的大舞台",bg:"bg_final.webp",floors:3,foes:[["飞膝贵公子","gold","inside","dr_knee"],["折颈踢之王","gold","footwork","dr_kick"],["切风左拳","gold","power","dr_left"],["撼天反肘","gold","counter","dr_elbow"],["狮心少年","gold","pressure","dr_lion"]],boss:["拉差达慕恩的王者","gold","counter","dr_king"]},
 {n:"梦的顶端",bg:"bg_grandpa_letter.webp",floors:1,foes:[],boss:["年轻时的阿猜","chai","pressure","dr_chai"]}];
/* sprite sheets that exist in a/ (dr_*_sheet.webp, brief: claude/dream-sprite-brief.md); until then a plain NPC sprite stands in */
const DR_HAVE=new Set([]);
/* what each part's boss says before the bout (shown on the floor card) */
const DR_BOSS_LINE={"蛮拳阿虎":"阿猜！上次让你跑了，今天换孙女替你来吗","四流派大宗师":"四方的泰拳全在我身上，选吧，看你想怎么输",
 "全流派冠军":"中国的拳、日本的腿、相扑的推，全都到齐了","拉差达慕恩的王者":"年轻的阿猜只上过我的拳台一次……还记得是谁赢了吗","年轻时的阿猜":"来啦，孩子。让爷爷看看，我们拳馆走到哪里了"};
const DR_FLOORS=DR_CH.reduce((n,c)=>n+c.floors,0);
const DR_LV_MAX=5;
/* Grandpa's lessons — one of three after every win (shown with pixel icons in the UI) */
const DR_BOON={
 breath:{n:"深深吸一口气",d:"全员体力立刻恢复20%",ic:"heal"},
 jab:{n:"第一拳就要打中",d:"拳 +8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"踢到脖子的高度",d:"腿 +10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"膝是爷爷的宝贝",d:"膝 +10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"肘要锋利",d:"肘 +10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"先躲开再还手",d:"反击 +3%",ic:"counter",fx:{ctr:.03}},
 heart:{n:"心不倒，身体就不会倒",d:"第一次输时不会沉睡，留下15%体力（每人1次）",ic:"heart"},
 calm:{n:"别着急",d:"疲劳累积减半",ic:"calm"},
 rice:{n:"一大锅粥",d:"叫醒1名沉睡的选手，体力40%",ic:"rice",need:R=>R.team.some(id=>R.sleep[id])},
 cheer:{n:"梦里的应援团",d:"赛前状态 +3%",ic:"cheer",fx:{prep:.03}},
 short:{n:"小时候的丹师傅",d:"一般楼层只打2回合",ic:"clock"},
 school:{n:"同一流派",d:"派出克制该层武术的风格，全武器 +8%",ic:"book"},
 sight:{n:"知己知彼",d:"能看到接下来2层的武术",ic:"eye"}};
const DR_LV=[null,{n:"浅浅的梦",d:"开始"},{n:"深深的梦",d:"在芒果树下休息，体力只恢复20%"},{n:"非常深的梦",d:"爷爷的教导只有2张可选"},
 {n:"梦中梦",d:"所有敌人再强一级"},{n:"梦的中心",d:"年轻时的阿猜认真起来，分两个阶段"}];
/* Grandpa's short stories — first win over each part's boss, any dream level */
const DR_STORY=[
 ["爷爷第一次上拳台的那晚","爷爷那时十六岁，借了隔壁大哥的短裤，因为庙会缺人就上了拳台","三回合就输了，可是得到一碗粥，还有奶奶的加油声","“从那一晚起，爷爷就再也不想走下拳台了”"],
 ["走遍四方","爷爷坐着三等火车走遍各地，身上只带着一副旧拳套","在猜也，对手守得滴水不漏，完全打不进去；在呵叻，吃了一记大甩拳，耳朵嗡嗡响","“泰拳就像各地的方言，先听懂了再回答”"],
 ["和异国拳头对打的那晚","园游会上来了一群异国格斗家挑战泰拳，爷爷第一个报名","有赢有输，可是每晚都一起去吃饭","“拳头的语言不一样，可是疲惫的语言，大家都相同”"],
 ["一生一次的大舞台","爷爷只站上过曼谷的大舞台一次，对手是那个时代的高手","输了点数，可是第一次拿到一大笔钱，在河边买了一小块地","“那个地方，就是现在的诗里猜拳馆”"],
 ["年轻时的阿猜","梦里年轻的爷爷，笑得比家里任何一张照片都灿烂","“爷爷不是来教你泰拳的，只是想看看，我们拳馆走到哪里了”","“去吧，孩子，爷爷会看着你”"]];
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"这一拳……不就是爷爷教的吗",ploy:"你就是爷爷寄过信的那孩子吧……终于来了",mali:"防守这么稳，是猜也流吧",
 baibua:"这一肘……跟爷爷在芒府拳台上对打过的兰纳流一模一样",tabtim:"用长腿保持距离……爷爷当年也被这招踢得满腿青紫",
 alicia:"重拳加内围……正宗的华富里流，爷爷还记得呢",chaba:"边躲边攻，停不下来……这是南部的海风。爷爷在那儿连续三晚上过台"};
const DR_CHAI_DEF="这招是阿丹那小子教的吧";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["醒来吧，孩子，鸡叫了","那年夏天你把卡蒂弄进水沟的时候，爷爷笑了一整晚","拳馆的账要好好记啊，爷爷一次都没记好过","早饭也要吃，孩子，别忙着工作就忘了","阿丹那小子还是那么倔吗？帮爷爷看看他的膝盖","这间拳馆已经不是爷爷的了，是你的",
 "体育馆屋顶左边角落会漏雨，爷爷没来得及修","阿丹姨的椰香饼还是那么好吃吗","告诉卡蒂，爷爷一次都没后悔过把她接回家",
 "爷爷以前大赛前也睡不着，没什么好害羞的","架子上的旧拳套，可以丢了……不，先别丢","晚安，孩子。今晚只是来看看你"];

const drS=G=>{const D=G.dream=G.dream||{lvl:1,best:{},story:{},clr:{},runs:0};D.best=D.best||{};D.story=D.story||{};D.clr=D.clr||{};return D;};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
/* the 12 floors of a run: fixed strength per dream level (does not follow the player's team — Man's rule) */
function drFloors(R){if(R.fl)return R.fl;const r=drRng(R.seed),L=R.lvl,t0=9+(L-1)*2.5,t1=[0,18,20.5,23,25,26.5][L],out=[];let i=0;
  DR_CH.forEach((c,ci)=>{const pool=c.foes.slice();for(let k=0;k<c.floors;k++){const boss=k===c.floors-1,f=boss?c.boss:pool.splice(Math.floor(r()*pool.length),1)[0];
      out.push({ch:ci,boss,n:f[0],sch:f[1],sty:f[2],spr:f[3],t:+(t0+(t1-t0)*i/(DR_FLOORS-1)+(boss?.5:0)).toFixed(2),seed:Math.floor(r()*1e9)});i++;}});
  R.fl=out;return out;}
const drFloor=R=>drFloors(R)[R.floor];
const drAwake=R=>R.team.filter(id=>!R.sleep[id]&&G.F[id]);
const drPractice=(G,D)=>D.wk===gameWeek(G);
/* ---- the foe ---- */
function drFoe(G,R,fl){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;
  if(fl.sch==="chai"&&R.last&&G.F[R.last])sty=fightStyle(G.F[R.last]); /* Young Chai fights in the style of the fighter we sent last */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id)&&!f.sprite);
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id="q_lad_dream";
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:fl.n,full:fl.n,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:fl.n,full:fl.n,div:"X",camp:"quest",color:"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  if(fl.spr&&DR_HAVE.has(fl.spr))o.sprite=fl.spr; /* Man's sprites (Codex) — listed in DR_HAVE once each sheet is in a/ */
  o.fstyle=sty;o.lvl=clamp(Math.round(t-(fl.boss?4:6)),1,60);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;
  if(fl.sch==="chai"){o.color="#c8a24a";if(R.lvl>=5&&R.foeHp!=null&&R.foeHp<.5)o.__ladFx={dmg:{punch:.12,kick:.12,knee:.12,elbow:.12},prep:.04};}
  G.F[id]=o;return id;}
/* our side: Grandpa's lessons → one fx block */
function drBoonFx(R,f,fl){const fx={dmg:{},hit:{}};for(const k of R.boons){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  const S=DR_SCHOOL[fl.sch];if(R.boons.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* register each school as a ring rule so the fight engine applies it (same hook as the tower's rules) */
if(typeof LAD_RULES!=="undefined")for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
/* ---- start / fight / pick / fork / wake ---- */
function drStart(G,ids,lvl){const D=drS(G);if(D.run)return D.run;const team=(ids||[]).filter(id=>G.F[id]&&G.F[id].camp==="player").slice(0,3);if(team.length<1)return null;
  const R={lvl:clamp(lvl||1,1,D.lvl||1),team,hp:{},sta:{},sleep:{},used:{},boons:[],floor:0,seed:Math.floor(Math.random()*1e9),log:[],won:0,practice:drPractice(G,D),pick:null,fork:null,quick:0};
  team.forEach(id=>{R.hp[id]=1;R.sta[id]=0;});if(!R.practice)D.wk=gameWeek(G);D.runs=(D.runs||0)+1;D.run=R;drFloors(R);save();return R;}
function drBout(G,id,live){const D=drS(G),R=D.run;if(!R||R.pick||R.fork||R.done||R.busy)return;const f=G.F[id];if(!f||R.sleep[id])return;const fl=drFloor(R);
  ladClean(G);const foe=drFoe(G,R,fl),fo=G.F[foe];f.__ladHp=R.hp[id];f.__ladSta=Math.round(R.sta[id]||0);f.__ladFx=drBoonFx(R,f,fl);if(R.foeHp!=null)fo.__ladHp=R.foeHp;
  const rounds=fl.boss?5:(R.boons.includes("short")?2:3);LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;R.busy=1;R.last=id;
  if(fl.sch==="chai"&&live)toast(`年轻的阿猜：“${DR_CHAI_LINE[id]||DR_CHAI_DEF}”`);
  const after=F=>{R.busy=0;LAD_RULE=null;LAD_BG=null;const win=ladWin(F)==="A";const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):R.hp[id];
    R.sta[id]=Math.min(40,(R.sta[id]||0)+(R.boons.includes("calm")?3:6));
    if(win){R.hp[id]=Math.max(.05,mine);R.foeHp=null;R.won++;R.log.unshift({id,fl:R.floor,win:1});drNext(G,R);}
    else{const foeLeft=F?clamp(F.B.hp/(F.B.hp0||100),0,1):1;R.foeHp=Math.max(.05,foeLeft);
      if(R.boons.includes("heart")&&!R.used[id]){R.used[id]=1;R.hp[id]=.15;R.log.unshift({id,fl:R.floor,heart:1});}
      else{R.hp[id]=0;R.sleep[id]=1;R.log.unshift({id,fl:R.floor,sleep:1});}
      if(!drAwake(R).length)drEnd(G,false);}
    ladClean(G);save();UI.modal={type:"dream"};render();};
  if(live)UI.modal=null;
  try{ladBout(id,foe,rounds,!!live,"dream",after);}catch(e){console.error("dream",e);R.busy=0;LAD_RULE=null;LAD_BG=null;ladClean(G);render();}}
/* after a won floor: Grandpa's lesson, then (at a part's end) the fork, then the next floor */
function drNext(G,R){const fl=drFloor(R);if(R.floor>=DR_FLOORS-1){drEnd(G,true);return;}
  R.floor++;R.wager=0;if(R.quick)return; /* "ฝันผ่าน" deals one lesson at the end of the part instead */
  const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,R.extra?2:1);R.extra=0;R.forkAfter=fl.boss&&fl.ch<DR_CH.length-1?1:0;}
function drDeal(R,n,take){const r=drRng(R.seed+R.floor*31+R.won*7),keys=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(R))return false;return !["short","school","sight","calm","heart"].includes(k)||!R.boons.includes(k);});
  const out=[];while(out.length<n&&keys.length)out.push(keys.splice(Math.floor(r()*keys.length),1)[0]);return {opts:out,take:take||1};}
function drTake(G,k){const R=drS(G).run;if(!R||!R.pick||!R.pick.opts.includes(k))return;const b=DR_BOON[k];
  if(k==="breath")R.team.forEach(id=>{if(!R.sleep[id])R.hp[id]=Math.min(1,R.hp[id]+.2);});
  else if(k==="rice"){const s=R.team.find(id=>R.sleep[id]);if(s){R.sleep[s]=0;R.hp[s]=.4;R.sta[s]=0;}}
  else R.boons.push(k);
  R.pick.opts=R.pick.opts.filter(x=>x!==k);R.pick.take--;if(R.pick.take<=0||!R.pick.opts.length){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}}save();render();}
function drFork(G,v){const R=drS(G).run;if(!R||!R.fork)return;R.fork=null;
  if(v==="rest"){const k=R.lvl>=2?.2:.35;R.team.forEach(id=>{if(!R.sleep[id]){R.hp[id]=Math.min(1,R.hp[id]+k);R.sta[id]=0;}});}
  else{R.wager=1;R.extra=1;const fl=drFloor(R);fl.t=+(fl.t+.8).toFixed(2);}save();render();}
/* "ฝันผ่าน": sim a whole part when the team clearly outclasses it — one lesson at the end instead of one per floor */
function drCanQuick(G,R){if(!R||R.pick||R.fork||R.busy||R.done)return false;const fl=drFloor(R),c=DR_CH[fl.ch];if(fl.ch>=DR_CH.length-1)return false;
  const first=drFloors(R).findIndex(x=>x.ch===fl.ch);if(R.floor!==first||R.foeHp!=null)return false;const top=Math.max(...drFloors(R).filter(x=>x.ch===fl.ch).map(x=>x.t));
  const aw=drAwake(R);return aw.length&&aw.reduce((n,id)=>n+ovr(G.F[id].a),0)/aw.length>=top+2.5;}
function drQuick(G){const R=drS(G).run;if(!drCanQuick(G,R))return;const ch=drFloor(R).ch;let guard=0;R.quick=1;
  while(!R.done&&R.floor<DR_FLOORS&&drFloor(R).ch===ch&&guard++<12){const aw=drAwake(R).sort((a,b)=>R.hp[b]-R.hp[a]);if(!aw.length)break;drBout(G,aw[0],false);}
  R.quick=0;if(!R.done&&drFloor(R).ch!==ch){const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,1);R.forkAfter=ch<DR_CH.length-1?1:0;}save();UI.modal={type:"dream"};render();}
function drEnd(G,cleared){const D=drS(G),R=D.run;if(!R||R.done)return;R.done=cleared?"win":"lose";const fl=R.won,L=R.lvl;const res={floors:fl,coins:0,dust:0,story:null,unlock:null,title:null};
  D.best[L]=Math.max(D.best[L]||0,fl);
  if(!R.practice){res.coins=Math.round(4*fl*(1+.25*(L-1)))+(cleared?30:0);if(res.coins)shopGain(G,"tower",res.coins);
    const reached=drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch);for(const ch of reached){const k=L+":"+ch;if(!D.clr[k]){D.clr[k]=1;res.dust+=10+5*ch;}}
    if(res.dust)G.dust=(G.dust||0)+res.dust;
    const used=R.team.filter(id=>G.F[id]);if(fl>=drFloors(R).findIndex(x=>x.ch===2))used.forEach(id=>{G.F[id].morale=Math.min(100,(G.F[id].morale||70)+2);});
    if(cleared)Object.values(G.F).forEach(f=>{if(f&&f.camp==="player")f.morale=Math.min(100,(f.morale||70)+2);});}
  for(const ch of drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch))if(!D.story[ch]){D.story[ch]=1;if(res.story==null)res.story=ch;}
  if(cleared){if(L>=(D.lvl||1)&&L<DR_LV_MAX){D.lvl=L+1;res.unlock=L+1;}
    const t=L===1?"猜爷爷的孙辈":L===5?"梦中拳台的传人":null;if(t&&!(D.titles||[]).includes(t)){(D.titles=D.titles||[]).push(t);if(!G.ptitle)G.ptitle=t;res.title=t;}}
  res.wake=DR_WAKE[(D.runs||0)%DR_WAKE.length];R.res=res;save();try{AU.sfx&&AU.sfx(cleared?"level":"ui");}catch(e){}}
function drWake(G){const R=drS(G).run;if(!R||R.busy)return;if(!R.done)drEnd(G,false);render();}
TIER.dream={name:"猜爷爷的梦",win:0,lose:0,rep:0,off:1};
/* ---- the window ---- */
const DR_ICO={heal:"💚",punch:"👊",kick:"🦶",knee:"🦵",elbow:"💥",counter:"🛡",heart:"♥",calm:"⏳",rice:"☕",cheer:"📣",clock:"⏱",book:"📘",eye:"👁"}; /* all have pixel versions (pxemoji.js) */
function drBoonCard(k,act){const b=DR_BOON[k];return `<button class="drboon" ${act?`data-act="drtake" data-v="${k}"`:"disabled"}><i class="drbi">${DR_ICO[b.ic]||"✦"}</i><b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}
function dreamHTML(){const D=drS(G),R=D.run;
  if(R&&R.done){const r=R.res||{},st=r.story!=null?DR_STORY[r.story]:null;
    return `<div class="drw"><div class="drhead done"><small>${R.done==="win"?"赢了年轻时的阿猜！":"醒来了"} · ${esc(DR_LV[R.lvl].n)}</small><h2>到达楼层 ${r.floors}/${DR_FLOORS}</h2><p class="drwake">爷爷：“${esc(r.wake||"")}”</p></div>
      ${R.practice?`<p class="meta">练习梦 — 本周奖励已领取</p>`:`<p class="drrew">🌟 +${r.coins||0}${r.dust?` · ✦ +${r.dust}`:""}${r.unlock?` · 解锁 <b>${esc(DR_LV[r.unlock].n)}</b>`:""}${r.title?` · 称号“${esc(r.title)}”`:""}</p>`}
      ${st?`<div class="drstory"><h3>爷爷的往事：${esc(st[0])}</h3>${st.slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot"><button class="btn gold" data-act="drclear">回到梦境画面</button><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
  if(!R){const okIds=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).map(f=>f.id);const need=Math.min(3,okIds.length); /* v1.91.504 bug hunt: a camp with fewer than 3 healthy fighters could never enter; injured/away fighters stayed in an old pick */
    const pick=(UI.drPick&&UI.drPick.length?UI.drPick:okIds.slice(0,3)).filter(id=>okIds.includes(id));UI.drPick=pick;
    const lv=clamp(UI.drLv||D.lvl||1,1,D.lvl||1),prac=drPractice(G,D);
    const roster=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a));
    const stories=DR_STORY.map((s,i)=>D.story[i]?`<button class="drst" data-act="drread" data-v="${i}">${esc(s[0])}</button>`:`<span class="drst lock">???</span>`).join("");
    return `<div class="drw"><div class="drhead"><small>拳馆安静的夜晚……</small><h2>猜爷爷的梦</h2><p>爷爷带你爬上回忆里的拳台 ${DR_FLOORS} 层 · 楼层之间体力不恢复 · 赢了可以选爷爷的教导</p></div>
      <div class="drlv">${Array.from({length:DR_LV_MAX},(_,i)=>{const L=i+1,ok=L<=(D.lvl||1);return `<button class="drlvb${L===lv?" on":""}" ${ok?`data-act="drlv" data-v="${L}"`:"disabled"} title="${esc(DR_LV[L].d)}"><b>${L}</b><small>${ok?esc(DR_LV[L].n):"🔒"}</small></button>`;}).join("")}</div>
      <p class="meta">${esc(DR_LV[lv].n)}: ${esc(DR_LV[lv].d)} · 纪录 楼层 ${D.best[lv]||0}/${DR_FLOORS}</p>
      ${need?"":`<p class="meta center">现在没有能出赛的选手（受伤或不在拳馆）· 好了再来梦里吧</p>`}${need&&need<3?`<p class="meta center">能出赛的选手有 ${need} 人 · 可以爬，但会更难</p>`:""}<div class="rdpick drpick">${roster.map(f=>{const on=pick.includes(f.id);return `<button class="rdpf${on?" on":""}" data-act="drpick" data-v="${f.id}" aria-pressed="${on}"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small></button>`;}).join("")}</div>
      <details class="ladguide"><summary>爷爷的往事（${Object.keys(D.story).length}/${DR_STORY.length})</summary><div class="drsts">${stories}</div></details>
      ${UI.drRead!=null&&D.story[UI.drRead]?`<div class="drstory"><h3>${esc(DR_STORY[UI.drRead][0])}</h3>${DR_STORY[UI.drRead].slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot">${!need?`<button class="btn gold need" disabled>没有能出赛的选手</button>`:pick.length>=need?`<button class="btn gold" data-act="drgo">${prac?"练习梦（没有奖励）":"进入梦境"}</button>`:`<button class="btn gold need" disabled>再选 ${need-pick.length} 人</button>`}<button class="btn primary" data-act="closeModal">关闭</button></div>`;}
  /* in a run */
  const fl=drFloor(R),S=DR_SCHOOL[fl.sch]||{},F=drFloors(R),ch=DR_CH[fl.ch];
  const path=DR_CH.map((c,ci)=>`<li class="${ci<fl.ch?"past":ci===fl.ch?"now":""}"><b>${esc(c.n)}</b><span>${F.map((x,i)=>x.ch===ci?`<i class="${i<R.floor?"ok":i===R.floor?"cur":""}${x.boss?" boss":""}"></i>`:"").join("")}</span></li>`).join("");
  const peek=R.boons.includes("sight")?F.slice(R.floor+1,R.floor+3).map(x=>esc((DR_SCHOOL[x.sch]||{}).n||"")).join(" · "):"";
  const team=R.team.map(id=>{const f=G.F[id];if(!f)return "";const out=!!R.sleep[id],weak=S.weak&&fightStyle(f)===S.weak;
    return `<button class="rdm${UI.drSel===id?" sel":""}${out?" out":""}${weak&&!out?" react":""}" data-act="drsel" data-v="${id}" ${out||R.pick||R.fork?"disabled":""}><img src="${faceSrc(id,out?"sad":"happy")}" alt=""><b>${esc(f.name)}</b>
      <i class="rdhp"><u style="width:${Math.round((R.hp[id]||0)*100)}%"></u></i><small>${out?"沉睡中":weak?"克制此武术":`疲劳 ${Math.round(R.sta[id]||0)}`}</small></button>`;}).join("");
  const boons=R.boons.length?`<div class="drown">${R.boons.map(k=>`<span title="${esc(DR_BOON[k].d)}">${DR_ICO[DR_BOON[k].ic]||"✦"} ${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:"";
  let mid="",foot="";
  if(R.pick){mid=`<div class="drpickb"><h3>爷爷的教导${R.pick.take>1?` （选择 ${R.pick.take})`:""}</h3><div class="drboons">${R.pick.opts.map(k=>drBoonCard(k,1)).join("")}</div></div>`;foot=`<button class="btn" data-act="drskip">不拿</button>`;}
  else if(R.fork){mid=`<div class="drpickb"><h3>梦中的岔路</h3><div class="drboons"><button class="drboon" data-act="drfork" data-v="rest"><i class="drbi">♥</i><b>在芒果树下休息</b><small>全员体力恢复 ${R.lvl>=2?20:35}%，疲劳消除</small></button><button class="drboon" data-act="drfork" data-v="bet"><i class="drbi">✦</i><b>赌一把</b><small>下一层更难，但能拿到爷爷的2条教导</small></button></div></div>`;}
  else{const sel=UI.drSel&&!R.sleep[UI.drSel]?UI.drSel:null;
    foot=`${drCanQuick(G,R)?`<button class="btn" data-act="drquick">在梦中跳过这一段</button>`:""}${sel?`<button class="btn" data-act="drgo1" data-v="sim">模拟</button><button class="btn gold" data-act="drgo1" data-v="live">派出 ${esc(G.F[sel].name)}上场！</button>`:`<button class="btn gold need" disabled>请先点选选手</button>`}`;}
  return `<div class="drw"><div class="drhead run"><small>${esc(DR_LV[R.lvl].n)}${R.practice?" · 练习梦":""} · 楼层 ${R.floor+1}/${DR_FLOORS}</small><h2>${fl.boss?"👑 ":""}${esc(fl.n)}</h2>
      <p class="drsch"><b>${esc(S.n||"")}</b> ${esc(S.d||"")}${S.weak?` · 被克${esc((typeof FSTYLE!=="undefined"&&FSTYLE[S.weak])||"")}`:""} · ${fl.boss?5:(R.boons.includes("short")?2:3)} 回合${R.foeHp!=null?` · 剩余体力 ${Math.round(R.foeHp*100)}%`:""}${R.wager?" · 赌一把":""}</p>${fl.boss&&DR_BOSS_LINE[fl.n]?`<p class="drbl">“${esc(DR_BOSS_LINE[fl.n])}”</p>`:""}${peek?`<p class="meta">接下来：${peek}</p>`:""}</div>
    <ol class="drpath">${path}</ol>${mid}<div class="rdparty">${team}</div>${boons}<p class="drwkrow"><button class="drwk${UI.drWakeAsk?" ask":""}" data-act="drwake">${UI.drWakeAsk?`再点一次就醒来 · 本次结束于楼层 ${R.floor+1}/${DR_FLOORS}`:"从梦中醒来（结束这一轮）"}</button></p></div>
    <div class="mfoot">${foot}<button class="btn primary" data-act="closeModal" title="关闭窗口，之后可以继续爬">先放着</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.dream=dreamHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn())return;UI.drWakeAsk=0;UI.modal={type:"dream"};render();},
  drlv:d=>{UI.drLv=+d.v;render();},
  drpick:d=>{const cur=(UI.drPick||[]).slice(),i=cur.indexOf(d.v);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(d.v);}UI.drPick=cur;render();},
  drread:d=>{UI.drRead=UI.drRead===+d.v?null:+d.v;render();},
  drgo:()=>{if(!drStart(G,UI.drPick,UI.drLv||drS(G).lvl)){toast("请先选选手");return;}UI.drSel=null;render();},
  drsel:d=>{UI.drSel=d.v;UI.drWakeAsk=0;render();},
  drgo1:d=>{UI.drWakeAsk=0;if(UI.drSel)drBout(G,UI.drSel,d&&d.v==="live");},
  drtake:d=>drTake(G,d.v),
  drskip:()=>{const R=drS(G).run;if(R&&R.pick){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}save();render();}},
  drfork:d=>drFork(G,d.v),
  drquick:()=>drQuick(G),
  drwake:()=>{if(!UI.drWakeAsk){UI.drWakeAsk=1;render();return;}UI.drWakeAsk=0;drWake(G);},
  drclear:()=>{drS(G).run=null;UI.drSel=null;save();render();},
});
