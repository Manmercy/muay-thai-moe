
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
const SK4_SCH={north:{v:"快过他绍",c:"#7fd6ff",belt:"北部腰带",cup:"北部奖杯",w1:"需要先拿到一条北部腰带",w2:"第3级需要先赢得北部奖杯"},
  isan:{v:"呵叻重拳",c:"#ff9a5a",belt:"伊森腰带",cup:"伊森奖杯",w1:"需要先拿到一条伊森腰带",w2:"第3级需要先赢得伊森奖杯"},
  central:{v:"聪慧的华富里",c:"#ffd65a",belt:"中部腰带",cup:"中部奖杯",w1:"需要先拿到一条中部腰带",w2:"第3级需要先赢得中部奖杯"},
  south:{v:"猜也的美形",c:"#6fe3a0",belt:"南部腰带",cup:"南部奖杯",w1:"需要先拿到一条南部腰带",w2:"第3级需要先赢得南部奖杯"}};
const SK4_FXN={hit:{kick:"腿命中",knee:"膝命中",elbow:"肘命中"},dmg:{punch:"拳威力",kick:"腿威力",knee:"膝威力",elbow:"肘威力"},pts:{punch:"拳得分",kick:"腿得分"},
  evade:"闪避",ctr:"反击",ctrDmg:"反击拳威力",prep:"基础命中",corner:"回合间指令",clutch:"体力低时命中提高"};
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
 kati:{north:["他绍归乡腿","kick",["kick","speed"],1,"卡蒂踢了一辈子的腿，源头就在这里"],isan:["借力呵叻拳","punch",["punch","power"],0,"用胯打，不是用手臂打"],central:["华富里式三思而踢","prep",["iq"],0,"先吸一口气，再踢"],south:["猜也闭门式","def",["guard","counter"],0,"护、拨、闭、开，猜也师傅让她背的四个字"]},
 mali:{north:["他绍快腿","kick",["kick","speed"],0,"对手还没眨眼，脚已经落回地面"],isan:["呵叻重膝","knee",["knee","power"],0,"像扔米袋一样把膝盖甩出去"],central:["华富里假笑","ctr",["comp"],0,"笑在左边，反击从右边来"],south:["猜也归乡肘","elbow",["elbow","foot"],1,"茉莉一直在练的肘，终于回家了"]},
 rin:{north:["他绍数拍腿","kick",["kick","foot"],0,"每三拍一腿，不多不少"],isan:["呵叻负重拳","punch",["punch","counter"],0,"打到之前，先把体重移到拳上"],central:["华富里归乡拳谱","corner",["iq"],1,"琳翻到散页的那本书，就是在这座城写的"],south:["猜也师傅招式笔记","def",["counter","guard"],0,"记下每个防守动作，再用对手没见过的那个"]},
 ploy:{north:["他绍疾腿","kick",["kick","speed"],0,"腿本来就重，只差变快"],isan:["呵叻归乡拳","punch",["punch","power"],1,"珀洛伊一直用的摆拳，就诞生在这座城"],central:["华富里看穿","ctr",["iq"],0,"等对手想完了，再反击"],south:["猜也之墙","def",["guard","counter"],0,"站低一掌，硬上两倍"]},
 fah:{north:["他绍风步","kick",["kick","foot"],0,"脚步轻得只听得见风声"],isan:["呵叻狂摆","punch",["punch","power"],0,"先挥再想"],central:["华富里式挑衅","ctr",["comp"],0,"把脸凑过去让她打，人却不在那里"],south:["猜也表演肘","elbow",["elbow","foot"],0,"最后一排都听得见的肘"]},
 prod_B:{north:["仿·他绍腿","kick",["kick","foot"],0,"看三遍，踢得就跟本人一样"],isan:["仿·呵叻拳","punch",["punch","power"],0,"记得住分量，就记得住拳"],central:["华富里步步铭记","ctr",["comp"],0,"连对手打空的节奏都不会忘"],south:["仿·猜也肘","elbow",["elbow","foot"],0,"师傅的肘，白钰的节奏"]},
 pailin:{north:["他绍测速腿","kick",["kick","speed"],0,"一直踢到屏幕上的数字不再变"],isan:["呵叻冲击力","punch",["punch","power"],0,"力等于质量乘加速度，剩下的就是打中"],central:["华富里图表","corner",["iq"],0,"从前三回合画一条线，连到下一回合"],south:["猜也防守角","def",["guard","counter"],0,"护架倾斜四十五度，拳头自己会滑开"]},
 baibua:{north:["他绍归乡肘","elbow",["elbow","power"],1,"心最静的时候，肘最利"],isan:["呵叻全力挥拳","punch",["punch","power"],0,"不先道歉，把手臂挥到底"],central:["聆听华富里的擂台","ctr",["iq"],0,"听台板的声音，就知道对手要往哪边走"],south:["猜也柔守","def",["guard","counter"],0,"轻轻接住力道，再放回去"]},
 tabtim:{north:["欢乐他绍腿","kick",["kick","speed"],0,"边踢边笑，对手抓不到节奏"],isan:["披迈归乡腿","kick",["kick","power"],1,"在披迈的泥地上长大的腿"],central:["华富里快算","prep",["iq"],0,"脚落地之前，心里把数算完"],south:["猜也接招大笑","def",["guard","counter"],0,"挨了打还在笑，先泄气的是对手"]},
 alicia:{north:["他绍快步","kick",["kick","foot"],0,"脚步快到镜头都跟不上"],isan:["呵叻重勾拳","punch",["punch","counter"],0,"一记勾拳，让观众从座位上站起来"],central:["公主归乡华富里","ctr",["iq"],1,"在还没有任何镜头的时候，就练起的古典招式"],south:["猜也师傅的架势","def",["counter","guard"],0,"美到能上封面，稳到能挡拳的架势"]},
 chaba:{north:["无声他绍腿","kick",["kick","speed"],0,"打中之前，没有声音"],isan:["呵叻钉钉拳","punch",["punch","power"],0,"敲同一个地方，直到钉进去"],central:["华富里对视","prep",["comp"],0,"盯久了，对手自己会移开眼睛"],south:["猜也海边肘","elbow",["elbow","foot"],1,"每天早上伴着浪声练出来的肘"]}};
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
  const lb="地区",nm="四地区";
  return `<div class="seg sklines rg4"><span class="sklbl">${lb}</span><button data-act="skline" data-id="${f.id}" data-v="6" aria-pressed="${li===6}"><span>${nm}</span><i class="rg4l">${RG_ORDER.map(r=>`<em class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}"></em>`).join("")}</i>${can?'<i class="tdot2"></i>':""}</button></div>`;}
const sk4Head=()=>`<p class="rg4v">${["isan","central","south","north"].map(r=>`<span class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}">${SK4_SCH[r].v}</span>`).join("")}</p>`;

/* ================= 2. ท่าไม้ตาย ================= */
/* what a finisher does (k) — ten kinds, each one line on the card */
const FIN_TX={blow:{punch:"全力一拳，必定命中",kick:"全力一腿，必定命中",elbow:"全力一肘，必定命中"},
  storm:{punch:"连续三拳，全部命中",kick:"连续三腿，全部命中",elbow:"连续三肘，全部命中"},
  drain:{kick:"必中一腿，对手喘不过气",knee:"必中一膝，对手喘不过气"},wild:{punch:"必中一拳，威力不定，可能很轻，也可能很重"},
  read:"接下来四个来回，闪得准、反击重",stand:"恢复10点体力，本回合内不会倒下",rage:"爆气模式，出招更准，耐力也回来",
  mirror:"用对手最拿手的武器，必中一击",double:"一拳一腿，全部命中",breath:"恢复一半以上耐力，之后五个来回更会闪"};
const finText=X=>{const t=FIN_TX[X.k];return typeof t==="string"?t:t[X.w];};
const finWins=(G,id,from)=>{const S=new Set();for(const c of G.cal||[])if(c.a===id&&c.res==="W"&&(c.absWeek||0)>=from)S.add(c.absWeek+"|"+c.b);return S.size;};
const finRg=(G,id,ok)=>(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&c.tier==="region"&&(!ok||ok(c)));
const finAt=p=>c=>String(c.b).indexOf("rg_"+p+"_")===0;
const finCh10=(G,id)=>finWins(G,id,G.region.startAbs||0)>=10;
const finHome=(p,ch)=>(G,id)=>finRg(G,id,c=>finAt(p)(c)||c.b===ch).length>0||finCh10(G,id);
const finOurs=(G,id)=>{const f=G.F[id];return finWins(G,id,(f&&f.joinAbs)||0)>=5;};
const FIN_HOW10="或在本章赢下10场";
/* n name · k kind · w weapon · ok(G,id) unlocked · how what to do (second) · hint (third, name hidden) · say her line the day it comes */
const FINM={
 kati:[{n:"诗里猜之魂反肘",k:"blow",w:"elbow",say:"这记肘我每天早上都练。一场只留一下，所以绝对不能打空！"},
  {n:"梅师傅的他绍腿",k:"storm",w:"kick",ok:finHome("uttaradit","baibua"),how:"在他绍拳的故乡程逸取胜",say:"听说梅师傅的腿快到没人来得及反应。我也要那样踢、踢、踢！"},
  {n:"因为开心而打",k:"stand",w:"elbow",ok:G=>!!(G.seen&&G.seen.kati_grown),hint:"卡蒂一天都没停过训练，像是在害怕什么",say:"以前我是因为害怕才打。现在不管被打得多重，我居然都会笑……很奇怪吗？"}],
 mali:[{n:"茉莉绽放踢",k:"blow",w:"kick",say:"这朵花一场只开一次哦～一开，对手就倒啦"},
  {n:"迦楼罗擒那伽",k:"storm",w:"elbow",ok:finHome("surat","chaba"),how:"在猜也拳的故乡素叻他尼取胜",say:"猜也的师傅说，先抓稳再用肘～一肘不够，要连着来！"},
  {n:"让我喘口气",k:"breath",w:"elbow",ok:G=>!!(G.seen&&G.seen.mali_grown),hint:"茉莉每天都在笑，却从没跟谁说过累",say:"敢说累之后，茉莉恢复得快多了～只要让茉莉喘一口气就好"}],
 rin:[{n:"胜利方程式",k:"read",w:"knee",say:"接下来四拍，她会出什么，我已经知道了"},
  {n:"鸯伽陀舞剑",k:"blow",w:"punch",ok:finHome("lopburi","alicia"),how:"在琳自己拳派的故乡华富里取胜",say:"这是华富里猴兵的招式。转身的角度我算好了，剩下的就是力气"},
  {n:"没算过的一击",k:"wild",w:"punch",ok:G=>!!(G.seen&&G.seen.rin_grown),hint:"琳从来没有不先测量就做过什么事",say:"没称过，也没量过。可能很轻，也可能KO……我开始喜欢这种不知道了"}],
 ploy:[{n:"虎之壁",k:"stand",w:"punch",say:"我当了一辈子的墙，一回合而已，轻松"},
  {n:"哈奴曼破关",k:"blow",w:"punch",ok:finHome("buriram","tabtim"),how:"在披迈战胜塔婷，或在武里南取胜",say:"呵叻的拳不用多，一拳就破关"},
  {n:"不背负任何人的拳",k:"storm",w:"punch",ok:G=>!!(G.seen&&G.seen.ploy_grown),hint:"珀洛伊还在一个人扛着所有事",say:"以前每一拳都背着整个拳馆……放下来之后，手轻得吓人"}],
 fah:[{n:"雷鸣天空的风暴",k:"storm",w:"punch",say:"暴风雨来啦！观众不准眨眼，珐要打个不停！"},
  {n:"狮子过溪",k:"drain",w:"kick",ok:(G,id)=>finRg(G,id,c=>/KO/.test(c.type||"")).length>=2||finCh10(G,id),how:"在四地区赛中KO取胜2次",say:"往支撑腿踢一脚，对手就像螃蟹一样走路！帅吧！"},
  {n:"不闭眼的老虎",k:"rage",w:"punch",ok:G=>!!(G.seen&&G.seen.fah_grown),hint:"打雷的夜里，珐会安静得反常",say:"珐以前怕打雷哦……现在声音越大，珐的眼睛就睁得越大！给我记住！"}],
 prod_B:[{n:"白莲月踢",k:"blow",w:"kick",say:"只踢一脚，我数到一就够了"},
  {n:"物归原主",k:"mirror",w:"elbow",ok:(G,id)=>new Set(finRg(G,id).map(c=>{const p=String(c.b).split("_")[1];return RG_ORDER.find(r=>RG[r].provs?RG[r].provs.includes(p):(((G.region.belts||{})[r]||{})[p]))||c.b;})).size>=2||finCh10(G,id),how:"在四地区赛中，赢下两个不同的地区",say:"你的招，我看了整整一回合……还你"},
  {n:"白钰的肘",k:"blow",w:"elbow",ok:G=>!!(G.flags&&(G.flags.ybSeen||G.flags.ybWater)),hint:"大家都说白钰打起来像别人",say:"这一招不是跟谁学的，不用问像谁"}],
 pailin:[{n:"维克特反击",k:"read",w:"punch",say:"四拍。她会从哪个方向出拳，我都已经画好线了"},
  {n:"最短直线",k:"blow",w:"punch",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"拳头和下巴之间，最短的是直线。这个不需要电脑"},
  {n:"不用想的半秒",k:"storm",w:"punch",ok:G=>!!(G.flags&&G.flags.plJust),hint:"派琳在公交站有一件事，从没跟任何人说过",say:"这次没有图表。我会像那晚在公交站一样做"}],
 baibua:[{n:"莲开反肘",k:"blow",w:"elbow",say:"莲花开得慢，可一旦开了，谁都来不及躲"},
  {n:"兰纳武舞",k:"read",w:"elbow",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"爸爸先教我跳武舞，才教我打拳。边舞边闪，然后一肘……对不起"},
  {n:"不再道歉",k:"storm",w:"elbow",ok:G=>!!(G.flags&&G.flags.bbFree),hint:"拜布对谁都道歉，连沙袋都不例外",say:"这一下我不道歉。我一点都没做错"}],
 tabtim:[{n:"红宝石飞踢",k:"blow",w:"kick",say:"跳得比火箭还高！一脚搞定！"},
  {n:"巨型火箭膝",k:"drain",w:"knee",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"这膝盖顶到肚子，可喘不过气哦，哈哈"},
  {n:"全国级橘猫",k:"stand",w:"kick",ok:G=>!!(G.flags&&G.flags.ttGoal),hint:"塔婷笑得最大声的日子，其实一点都不好笑",say:"第九名又怎样？离全国还远着呢，这只橘猫可不能倒！"}],
 alicia:[{n:"公主上勾拳",k:"blow",w:"punch",say:"One shot。镜头准备好没有，我都会出拳"},
  {n:"最后回合的安可",k:"stand",w:"punch",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"观众还没走，我就不会倒。Encore!"},
  {n:"我不选",k:"double",w:"punch",ok:G=>!!(G.flags&&G.flags.alBoth),hint:"艾丽西亚已经被人要求“选一个”六十一次了",say:"拳还是腿？……I love both. 两个都给你"}],
 chaba:[{n:"平浪风暴拳",k:"blow",w:"punch",say:"……一拳，够了"},
  {n:"第七道浪",k:"storm",w:"elbow",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"……跑船的人都知道，第七道最猛"},
  {n:"五秒拥抱",k:"drain",w:"knee",ok:G=>!!(G.flags&&G.flags.cbFriend),hint:"星期五晚上，查芭站在门口等着给大家开门",say:"……三秒不够，五秒"}]};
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
  const w=X.k==="mirror"?oppTop(o.f):X.w;ev(`${s.name} 使出决胜技“${X.n}"!!`,"big","fin",{skn:X.n,w,fk:X.k,npc:s.f.camp!=="player"});
  const hit=(w,q,soft)=>{if(F.over)return;const dm=finDmg(s,o,w,q)*pw;o.hp-=dm;o.sta=clamp(o.sta-dm*STA.hit,0,100);s.landed++;s.thrown++;s.rlanded++;s.rthrown++;s.wl[w]++;s.rw[w]++;s.dmgDealt+=dm;s.rdmg+=dm;s.pts+=3*q;s.rpts+=3*q;
    if(o.hp<=0&&o.standR===F.round)o.hp=1;
    ev(soft?`${soft===1?"第一下！":"第二下！"}${s.name}还没停！`:`结结实实打中！${o.name}整个人晃了一下！`,"big","hit",{w,crit:!soft,fin:soft?2:1,skn:X.n,fk:X.k});
    if(o.hp<=0){F.over=true;F.result={win:sd,type:"KO",round:F.round,fin:X.n};ev(`${o.name} 倒下站不起来！裁判挥手终止比赛`,"big","ko",{fin:2});}
    else if(!soft&&o.hp<38&&o.standR!==F.round&&F.rng()<.5){o.kd++;s.pts+=3;s.rpts+=3;if(o.kd>=3){F.over=true;F.result={win:sd,type:"TKO（3次击倒）",round:F.round,fin:X.n};}else o.hp+=8;ev(`${o.name} 倒下！裁判开始数……站起来了`,"big","kd",{fin:2});}};
  const k=X.k,V=FIN_N,burst=(b)=>{s.finB=b;s.burst=b;};
  if(k==="blow"||k==="mirror")hit(w,V.blow);
  else if(k==="double"){hit("punch",V.double);hit("kick",V.double);}
  else if(k==="wild")hit(w,V.wild[0]+F.rng()*V.wild[1]);
  else if(k==="drain"){hit(w,V.drain[0]);if(!F.over){staAddPts(o,-V.drain[1]*pw);ev(`${o.name}喘不过气了！耐力一下子掉了`,"warn","wake",{fin:2});}}
  else if(k==="storm"){for(let i=1;i<=V.storm[0];i++)hit(w,V.storm[1],i<V.storm[0]?i:0);}
  else if(k==="read"){burst({k:"def",left:V.read[0],pw:V.read[1]*pw});ev(`${s.name}全看穿了！${o.name}出什么都打不中`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="stand"){s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.stand[0]*pw);s.standR=F.round;burst({k:"def",left:V.stand[1],pw:V.stand[2]*pw,r:F.round});ev(`${s.name}站稳了！这一回合谁也放不倒她`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="rage"){s.sta=clamp(s.sta+V.rage[1],0,100);s.rageUsed=true;s.rage=V.rage[0];ev(`${s.name} 杀红了眼！爆气模式！`,"big","rage",{fin:1,fk:k,skn:X.n});}
  else if(k==="breath"){s.sta=clamp(s.sta+V.breath[3],0,100);burst({k:"def",left:V.breath[0],pw:V.breath[1]*pw});s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.breath[2]);ev(`${s.name}深深吸了一口气，力气回来了！`,"big","wake",{fin:1,fk:k,skn:X.n});}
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
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name}不肯倒下！还站着！`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,lock=!used&&F.round<Math.min(FIN_RD,F.rounds);
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"已使用":lock?"第2回合起可按":"决胜技"}</small></button>`;}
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
function finCutHTML(C){const f=G.F[C.id]||{},col=f.color||"#d23246";return (()=>{const lb="决胜技";return `<div class="fincut ${C.side}" aria-live="assertive" style="--c:${col};--d:-${Math.max(0,Math.round(performance.now()-(C.t||0)))}ms;--t:${Math.round(C.ms||1500)}ms"><div class="fc-band"><i></i><div class="fc-face">${finPic(C.id)}</div></div><div class="fc-tx"><small>${lb}</small><b>${esc(C.skill)}</b><span>${esc(C.name)}</span></div></div>`;})();}
/* the result card names it when a finisher ended the bout, or when ours was never pressed */
if(typeof fightInsight==="function"){const o=fightInsight;window.fightInsight=fightInsight=function(F,U){const h=o.apply(this,arguments),r=F&&F.result;if(!r||!r.fin||r.win!=="A")return h;
  const first=String(h).split("</li>")[0];const t=`用决胜技终结比赛：${esc(r.fin)}`;return `<li class="pos">▲ ${t}</li>${first?first+"</li>":""}`;};}
if(typeof lossWhy==="function"){const o=lossWhy;window.lossWhy=lossWhy=function(F){const L=o.apply(this,arguments);try{const r=F.result;if(!F.A.fin)return L;
  if(r&&r.fin&&r.win==="B"){const t=`败给决胜技：${r.fin}`;L.unshift([t,"","她常在我们血少时使出来，提前下令防守",t]);}
  if(!F.A.finUsed&&F.round>=FIN_RD)L.splice(Math.min(1,L.length),0,["我们还没用决胜技","","第2回合起可以按技能下面的金色按钮，对手血少时效果最好","还没按决胜技"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n;
  const row=X=>{const on=(G.fins||{})[X.id],c=cur&&cur.id===X.id,ps=X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"";
    if(!on){const how=X.i===0?`亲密度 ♥ Lv.7 · 现在 Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
      return `<div class="q-fn lock"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${X.i===2?"???":esc(X.n)}</b><small>${esc(how)}</small></div></div>`;}
    return `<div class="q-fn${c?" on":""}"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${esc(X.n)}${mine&&c?" <em>携带中</em>":""}</b><small>${esc(finText(X))}</small>${ps}</div>${mine&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">携带</button>`:""}</div>`;};
  const use="四地区的比赛可用 · 带1招 · 每场只能按一次";
  return `<div class="q-fns"><p class="meta">${use}</p>${FINM[f.id].map(row).join("")}</div>`;}

/* ---------- how they arrive: short scenes in the weekly queue ---------- */
const finName=(G,id)=>(G.F[id]||{}).name||"";
function finScene(G){const N=finNext(G);if(!N)return [];const {id,X}=N,f=G.F[id],had=finCarried(G,f);G.finW=gameWeek(G);(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!had)f.fin=X.id;
  const out=[{n:"nar",show:[{id,l:"fight"}],t:`${f.name}学会了新的决胜技：${X.n} · ${finText(X)}`},{n:id,f:X.i===2?"happy":"angry",l:"fight",t:X.say}];
  if(had)out.push({n:"nar",t:"下一场要带哪一招上台？",choice:[{t:`带新招：${X.n}`,fx:G2=>{G2.F[id].fin=X.id;},then:[]},{t:`带原来的：${had.n}`,fx:G2=>{G2.F[id].fin=had.id;},then:[]}]});
  else out.push({n:"nar",t:`已经为她带上这招 · 可在选手页的技能栏更换`});
  return out;}
const SK4_SAY={north:"这条腰带，把他绍的速度也带回来了",isan:"这条腰带，把呵叻拳头的分量也带回来了",central:"这条腰带，把华富里的聪明也带回来了",south:"这条腰带，把猜也的好架势也带回来了"};
function sk4Scene(G,r){const n=RG_ORDER.filter(x=>(G.seen||{})["sk4_"+x]).length,all=RG_ORDER.every(x=>sk4Got(G,x)>0);
  return [...(n<=1?[{n:"coach",t:"老拳手们从古念到今：“呵叻重拳，聪慧的华富里，猜也的美形，快过他绍。”走遍四个地区，四句就都是你的了"}]:[]),
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"四地区路线有了全馆都能学的新招 · 可在选手页的技能栏提升"},
   ...(all?[{n:"coach",t:"四句都齐了……第五句，该我们自己来写了"}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"四地区赛里，对手个个更强。是时候让我们的拳手有自己的决胜技了"},
    {n:"coach",t:"四地区的比赛里才能用。一场只能按一次，第二回合起，时机要挑好"},
    {n:"coach",t:"还有，小心点。各地区的冠军，也都有自己的一招"},
    {n:"nar",t:"每个人的决胜技和解锁方法，都能在选手页的技能栏查看"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();
