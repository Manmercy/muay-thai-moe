/* v1.91.256 (Man): year 2 gets a goal — the District Cup, a three-fighter team tournament. Arc 1 ends here: our three against
   Golden Tiger with Ploy as captain and Fah beside her. Rounds in weeks 8, 15 and 22 (three bouts each, two wins go through).
   After the final Golden Tiger turns on both of them (Ploy is pushed onto a hurt knee, Fah is thrown off the team for trying to stop it),
   and both end up at our gate around mid-year whatever the closeness — closeness only brings them sooner and warmer.
   Saves already past week 3 of year 2, or beyond year 2, never see the cup. */
TIER.cup={name:"县团体对抗赛杯",win:9000,lose:4000,rep:2};
TIER.cupfin={name:"县团体对抗赛杯 · 决赛",win:15000,lose:6000,rep:3};
const CUP_WK=[8,15,22],CUP_TEAM=["讪赛县代表队","湄林县代表队"];
const cupS=G=>G.cup||null;
const cupOn=G=>!!(G.cup&&!G.cup.done&&(G.season||1)===G.cup.season);
const cupLetJoin=G=>!G.cup||!!G.cup.done||(G.season||1)!==G.cup.season; /* Fah and Ploy wait for the final */
function cupWeekly(G){if(G.cup||(G.season||1)!==2||(G.week||1)>3)return;G.cup={season:2,round:0,res:{},done:0};}
const cupAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
/* our three: best available, one per bout; their side matches each one's division */
function cupLineup(G){return roster(G).filter(f=>cupAv(G,f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3);}
/* v1.91.563: the cup now waits for Arc 1, so Fah — sometimes Ploy too — has usually moved in with us before it starts. Their old lines on Golden Tiger's side
   play only while they are still there; otherwise the pair that took their places speaks (Petchara, Baiyok) */
const cupFah=G=>inCamp(G,"fah"),cupPloy=G=>inCamp(G,"ploy"),cupPloyRv=G=>!!(G.F.ploy&&G.F.ploy.camp==="rival"&&!((G.flags||{}).ployV));
const cupPet=G=>{const f=G.prodigy&&G.F[G.prodigy.A];return !!f&&f.camp==="rival";};
function cupFoes(G,n,ours,taken){const used=[...(taken||[])];
  if(n===3){if(typeof tgSquad==="function")tgSquad(G);/* Amphan and Thongkwao join the Golden Tiger side a year early */ensureStageNPCs(G,"district");const tg=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie&&!(f.injury>0));
    return ours.map(me=>{const pref=[G.F.ploy,G.F.fah].filter(f=>f&&f.camp==="rival"&&f.div===me.div&&!used.includes(f.id)&&(f.id!=="ploy"||cupPloyRv(G)));
      const o=pref[0]||tg.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||Object.values(G.F).filter(f=>f.camp==="npc"&&/^x/.test(f.id)&&f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(o)used.push(o.id);return o||null;});}
  ensureStageNPCs(G,n===1?"local":"district");const pool=Object.values(G.F).filter(f=>f.camp==="npc"&&!(f.injury>0)&&(n===1?/^l/.test(f.id):/^x/.test(f.id)));
  return ours.map(me=>{const o=pool.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>Math.abs(ovr(a.a)-ovr(me.a)+(n===1?.8:0))-Math.abs(ovr(b.a)-ovr(me.a)+(n===1?.8:0)))[0];if(o)used.push(o.id);return o||null;});}
function cupBook(G,n){const C=G.cup,wk=Math.max(CUP_WK[n-1],G.week+1),ours=cupLineup(G),foes=cupFoes(G,n,ours),tier=n===3?"cupfin":"cup",T=TIER[tier];C.lineup=C.lineup||{};C.lineup[n]=[];
  ours.forEach((me,i)=>{const o=foes[i];if(!o)return;G.bookings=G.bookings.filter(b=>!((b.a===me.id||b.b===me.id)&&Math.abs(b.week-wk)<=1&&!b.cup));
    G.bookings.push({id:`cup${n}_${absWeek(G)}_${me.id}`,a:me.id,b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});C.lineup[n].push([me.id,o.id]);});
  C.round=n;C.booked=n;(C.wk=C.wk||{})[n]=wk;return C.lineup[n];}
function cupRecord(G,b,res){const C=G.cup;if(!C)return;C.res[b.cup]=C.res[b.cup]||[];if(C.res[b.cup].some(r=>r.id===b.id))return;C.res[b.cup].push({id:b.id,a:b.a,b:b.b,w:res==="W"});}
/* a booked rival left before the bout (Fah moved in, Ploy hurt her knee): the next one on their side takes her place, our girl keeps her fight */
function cupMend(G){const C=G.cup;if(!cupOn(G)||!C.booked)return;const n=C.booked,wk=(C.wk||{})[n],L=(C.lineup||{})[n]||[],tier=n===3?"cupfin":"cup",T=TIER[tier];if(!wk||G.week>wk)return;
  for(const p of L){if(G.bookings.some(b=>b.cup===n&&b.a===p[0])||((C.res||{})[n]||[]).some(r=>r.a===p[0])||!cupAv(G,p[0]))continue;
    const o=cupFoes(G,n,[G.F[p[0]]],L.map(x=>x[1]))[0];if(!o)continue;p[1]=o.id;G.bookings.push({id:`cup${n}_${absWeek(G)}_${p[0]}`,a:p[0],b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});}}
const cupDue=(G,n)=>cupOn(G)&&G.cup.booked===n&&G.week>((G.cup.wk||{})[n]||CUP_WK[n-1])&&!G.bookings.some(b=>b.cup===n);
const cupWins=(G,n)=>((G.cup.res||{})[n]||[]).filter(r=>r.w).length;
const cupNames=(G,n)=>(G.cup.lineup&&G.cup.lineup[n]||[]).map(([a])=>G.F[a]&&G.F[a].name).filter(Boolean).join(" · ");

EVENTS.push(
 /* week 2 · the poster */
 {id:"cup_open",pri:4,look:"casual",bg:"market",when:G=>cupOn(G)&&G.week>=2&&!G.cup.round,steps:[
  {n:"nar",t:"市场前挂起了大横幅：“女子泰拳团体赛 县长杯 · 每队3人”"},
  {n:"coach",t:"每队三个人，一人打一场。三场赢两场就晋级，赢三次就拿杯……猜师傅在我还年轻的时候，带队打进过决赛"},
  {inject:G=>cupGuests(G)},
  {inject:G=>{const n=roster(G).length;return n>=3?[{n:"kati",f:"angry",l:"casual",t:"我们的队伍到齐了，决赛见！"}]
    :[{n:"kati",f:"angry",l:"casual",t:"我们只有 "+n+" 个人耶，师傅"},{n:"coach",t:"离第一轮的第8周还有时间，去把队友凑齐。在拳馆门口犹豫的人可不少"}];}},
  {n:"nar",t:"（县团体对抗赛杯 · 第一轮 第8周 · 半决赛 第15周 · 决赛 第22周 · 每队3人，3场赢2场晋级）"},
  {fx:G=>{G.cup.round=.5;}}]},
 /* rounds 1 and 2: the line-up, two weeks before */
 ...[1,2].map(n=>({id:"cup_r"+n,pri:4,look:"casual",bg:"camp",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[n-1]-2&&G.cup.round===(n===1?.5:1.5),steps:[
  {inject:G=>{const L=cupBook(G,n),foe=CUP_TEAM[n-1];
    const head=[{n:"nar",t:n===1?`第一轮抽签结果，诗里猜对上${foe}，比赛在第${CUP_WK[0]}周 `:`半决赛，诗里猜对上${foe}，这支队伍刚以3比0获胜，比赛在第${CUP_WK[1]}周 `}];
    if(!L.length)return [...head,{n:"coach",t:"没有一个人能上场……这次只能弃权了"}];
    return [...head,{n:"nar",t:`（出场：${cupNames(G,n)}${L.length<3?` · 缺 ${3-L.length} 人，算输）`:""})`},
     ...(L.length<3?[{n:"coach",t:"人不够，就等于白送一分，剩下的全都得赢"}]:[]),
     n===1?{n:"kati",f:"happy",l:"casual",t:"我们拳馆第一次打团体赛呢……让我来打头阵吧"}
      :{n:"coach",t:"这次不轻松，湄林代表队个个腿重。先赢进决赛再说，黄金虎的事以后再想"}];}}]})),
 ...[1,2].map(n=>({id:"cup_r"+n+"_res",pri:5,look:"casual",bg:"camp",when:G=>cupDue(G,n)&&G.cup.round===n,steps:[{inject:G=>cupRoundResult(G,n)}]})),
 /* the final: Golden Tiger (week 20 line-up, bouts week 22) */
 {id:"cup_final",pri:5,look:"casual",bg:"hall",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[2]-2&&G.cup.round===2.5,steps:[{inject:G=>cupFinalSteps(G)}]},
 {id:"cup_final_res",pri:6,look:"fight",bg:"final",when:G=>cupDue(G,3)&&G.cup.round===3,steps:[{inject:G=>cupFinalResult(G)}]},
 /* knocked out early: Golden Tiger lifts the cup and we watch what it costs them */
 {id:"cup_watch",pri:5,look:"casual",bg:"final",when:G=>cupOn(G)&&!!G.cup.out&&G.week>=CUP_WK[2]+1,steps:[{inject:G=>cupWatch(G)}]},
 /* after the final: Golden Tiger turns on Fah (Ploy's knee follows in ploy_injury) */
 {id:"cup_fah_out",pri:5,look:"casual",bg:"night",when:G=>!!(G.cup&&G.cup.done)&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+1&&fahRival(G)&&!!G.F.fah.met,steps:[
  {n:"nar",t:"黄金虎的传闻比本人还早传到市场。半决赛那晚，主教练逼左膝肿起来的珀洛伊对练，说“让客人看看，黄金虎的队长没有休息日”"},
  {n:"nar",t:"珐爬上训练拳台，拍掉陪练的手靶，在所有人面前挡在珀洛伊身前"},
  {n:"npc",who:"虎老板",t:"（在市场里疯传的影片）违抗教练命令的选手，不再是黄金虎的选手。珐的合约今晚就到此为止"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"sad",l:"casual",t:"珐姐为了护着珀洛伊姐，被赶出来了……接下来珐姐要去哪里呢"}]:[{n:"kati",f:"sad",l:"casual",t:"珐为了护着珀洛伊姐，被赶出来了……接下来珐要去哪里呢"}]},
  {n:"coach",t:"别担心，那孩子很清楚来这里的路"},
  {fx:G=>{G.cup.fahFree=1;G.F.fah.bond=Math.max(G.F.fah.bond||0,40);G.seen.fah_trainer=true;}}]}
);

const cupBoss=t=>({n:"npc",who:"虎老板",t}),cupPetS=t=>({n:"npc",who:"佩查拉",t}),cupFahS=(f,t)=>({n:"fah",f,l:"casual",t}),cupPloyS=(f,t)=>({n:"ploy",f,l:"casual",t});
/* who climbs out of the gold pickup */
function cupGuests(G){const run=(G.s2||{}).ploy==="yes"?[{n:"nar",t:"擦肩而过时，珀洛伊压低声音，只让我们这边听见。"},{n:"ploy",f:"flustered",t:"明天凌晨五点，老样子。……不过上了擂台，我可不会留手"}]:[],ask={n:"ploy",f:"happy",t:"诗里猜拳馆现在有几个选手了？一队要三个人哦，可不是把丹师傅算进去凑三个"},wait={n:"fah",f:"happy",t:"珐在决赛等你们！来不了的话，我会把奖杯照片传给你们看！"};
  if(cupPloyRv(G)&&!cupFah(G))return [{n:"nar",t:"一辆金色皮卡在横幅前长长地按了声喇叭，虎老板带着两位穿黑底金边衣服的选手下了车"},
    cupBoss("这座杯子是黄金虎的了！队长珀洛伊，加上希望新星珐，剩下一个随便谁来都赢定了"),ask,wait,...run];
  if(cupPloyRv(G))return [{n:"nar",t:"一辆金色皮卡在横幅前长长地按了声喇叭，虎老板带着穿黑底金边衣服的珀洛伊下了车，她旁边的座位是空的"},
    cupBoss("这座杯子是黄金虎的了！想走的就走吧，我的队长还在这里，剩下的随便谁来都赢定了"),ask,
    cupFahS("happy","把珐也算进去！这次珐在这边了，珀洛伊姐你准备好吧！"),...run];
  return [{n:"nar",t:"一辆金色皮卡在横幅前长长地按了声喇叭，虎老板一个人下了车"},
    cupBoss("这座杯子是黄金虎的了！走掉的人，我一天就能找到新的"),
    ...(cupPloy(G)?[cupPloyS("happy","……我在那间拳馆待了十年，他们真的一天就找到人顶替我。也是那天，我才知道自己该去哪里")]:[]),
    ...(cupFah(G)?[cupFahS("angry","一天！？那就决赛见，看看新人和珐谁踢得更响！")]:[wait])];}
/* the old kneeling pair, or the new one, after our semi-final */
function cupSemiTalk(G){const wait={n:"fah",f:"happy",t:"珐说过会等你们的吧！给我做好准备！"},mine=cupFahS("happy","决赛打以前的拳馆！珐要第一个上！");
  if(cupPloyRv(G))return [{n:"ploy",f:"happy",t:"终于走到这里了，诗里猜拳馆……我在决赛等你们。不会手下留情"},cupFah(G)?mine:wait];
  return [...(cupPet(G)?[{n:"nar",t:"台边，有个穿黑底金边衣服的人，从第一回合起就一直站着看"},cupPetS("决赛见。……珀洛伊姐的位置，现在是我站着")]:[]),
    ...(cupPloy(G)&&cupPet(G)?[cupPloyS("sad","那个位置很冷的，佩查拉……决赛见")]:[]),cupFah(G)?mine:wait];}
function cupRoundResult(G,n){const C=G.cup,R=(C.res[n]||[]),w=R.filter(r=>r.w).length,sent=(C.lineup[n]||[]).length,won=w>=2;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"胜":"负"} ${G.F[r.b].name}`).join(" · ")||"没有比赛";
  if(won){C.round=n+.5;G.rep+=1;
    return [{n:"nar",t:`比赛结果：${n===1?"第一轮":"半决赛"}: ${lines} · 诗里猜获胜 ${w} 对 ${3-w}`},
     n===1?{n:"coach",t:"第一轮过了！猜师傅一定也在笑。接下来是半决赛"}:{n:"coach",t:"进决赛了！这次要和黄金虎正面对决"},
     ...(n===2?cupSemiTalk(G):[])];}
  C.out=n;C.round=n+.5;
  return [{n:"nar",t:`比赛结果：${n===1?"第一轮":"半决赛"}: ${lines} · 诗里猜落败 ${w} 对 ${3-w}`+(sent<3?` （只能派出 ${sent} 人）`:"")},
   {n:"coach",t:sent<3?"人凑不齐，上台之前就已经输了。明年我们拳馆得有更多人才行":"输就是输了。可是每个人都打到了最后的钟声，我很骄傲"},
   {n:"kati",f:"sad",l:"casual",t:!cupPloyRv(G)?"……决赛应该是黄金虎对某一队吧。我想去看，想知道换了人的黄金虎会怎么打":cupFah(G)?"……决赛应该是黄金虎对某一队吧。我想去看，想知道珐不在身边，珀洛伊姐会怎么打":"……决赛应该是黄金虎对某一队吧。我想去看，想知道珀洛伊姐和珐会怎么打"}];}

function cupFinalSteps(G){const C=G.cup;C.round=3;const L=cupBook(G,3),bouts=L.map(([a,b])=>`${G.F[a].name} 对 ${G.F[b].name}`).join(" · ");
  const Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),us=x=>({...x,...(F?{l:"casual"}:{})}),seat=[P&&(G.prodigy||{}).A,(G.prodigy||{}).B].map(id=>id&&G.F[id]).filter(f=>f&&f.camp==="rival").map(f=>f.name).join(" · ");/* who sits where they used to */
  return [{n:"nar",t:"县礼堂里正在开县长杯决赛记者会，左边是丹师傅刚重新漆过的红色诗里猜招牌，右边是一人高的金老虎"},
   cupBoss(F||!Rv?"这间拳馆是捡黄金虎不要的来组队的，奖杯就别想了":"去年只有一个选手的拳馆，今年能凑出三个人就很了不起了，奖杯就别指望啦"),
   ...(Rv?[{n:"ploy",f:"happy",t:"老板，请少说两句。上台的是我们"},
     {n:"nar",t:F?"珀洛伊从椅子上站起来，比平常慢，站起来时一只手抓着桌沿。坐在我们这边的珐，一直盯着她的膝盖":"珀洛伊从椅子上站起来，比平常慢，站起来时一只手抓着桌沿。珐瞥了一眼她的膝盖，马上移开了视线"}]
    :[...(seat&&F?[{n:"nar",t:(P?"珀洛伊和珐坐在红色牌子这边。她们在金虎那边的旧位置，现在坐着 ":"珐坐在红色牌子这边。她在金虎那边的旧位置，现在坐着 ")+seat}]:[]),
     ...(P?[cupPloyS("happy","老板，请少说两句。上台的是我们")]:[])]),
   us({n:"fah",f:"angry",t:"珐会赢给你们看，用珐自己的方式赢。赢了就要跳舞，拦得住就来拦啊！"}),
   ...(Rv?[{n:"nar",t:"房间角落，黄金虎的主教练抱着胳膊站着，每次珀洛伊动一下腿，就在平板上写些什么"},
     {inject:G2=>inCamp(G2,"rin")?[{n:"rin",f:"sad",l:"casual",t:"……珀洛伊姐的左膝没有完全承重。我都看得出来，那位教练也一定看得出来"}]:[{n:"kati",f:"sad",l:"casual",t:"师傅，珀洛伊姐走路是不是怪怪的？还是我想太多了"}]},
     {n:"coach",t:"现在只看拳台上的事。对方拳馆的事，迟早会知道"}]
    :[{n:"coach",t:"谁以前站在哪个角落不重要。比赛那天，只要看谁跟我们站在同一个角落就够了"}]),
   {n:"nar",t:L.length?`（决赛在第${C.wk[3]}周 : ${bouts}${L.length<3?` · 缺 ${3-L.length} 人，算输）`:""})`:"（没有人能上场，诗里猜放弃决赛）"}];}

function cupFinalResult(G){const C=G.cup,R=C.res[3]||[],w=R.filter(r=>r.w).length,won=w>=2;C.done=1;C.doneAbs=absWeek(G);C.won=won?1:0;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"胜":"负"} ${G.F[r.b].name}`).join(" · ");const vsPloy=R.find(r=>r.b==="ploy"),Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),Pt=cupPet(G);
  const head=[{n:"nar",t:`县长杯决赛：${lines} · ${won?"诗里猜获胜":"黄金虎获胜"} ${won?w:3-w} 对 ${won?3-w:w}`}];
  if(won){G.rep+=4;roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);});
    return [...head,{n:"nar",t:"县长把小小的银杯交到丹师傅手上，丹师傅用两只手捧着，像怕它掉下来"},
     {n:"coach",t:"……猜师傅走了之后，这是拳馆的第一座杯"},
     ...(Rv?(vsPloy&&vsPloy.w?[{n:"ploy",f:"sad",t:"你赢了我。今天我没有手下留情，这点请你记住"}]:[{n:"ploy",f:"happy",t:vsPloy?"我赢了自己那场，可是团队是你们赢了……恭喜你们，诗里猜拳馆":"你们队赢了……恭喜，诗里猜拳馆"}])
      :[...(Pt?[cupPetS("……今天的诗里猜，打起来就像背后一直站着人。我从来没有过那种感觉")]:[]),...(P?[cupPloyS("happy","在以前的拳馆，赢了当晚还要继续练……今天就让我坐着看看奖杯吧")]:[])]),
     ...(Rv&&!F?[{n:"nar",t:"台边，黄金虎的主教练把珀洛伊和珐叫进休息室，门砰地一声关上"},{n:"fah",f:"sad",t:"（门后传来的声音）……可是珀洛伊姐膝盖受伤了啊！教练你明明知道！"}]
      :Rv?[{n:"nar",t:"台边，黄金虎的主教练把珀洛伊叫进休息室，门砰地一声关上"},cupFahS("sad","珀洛伊姐的膝盖受伤了，教练明明知道！……珐已经不在那里了，谁来替她说话呢")]
      :[{n:"nar",t:"台边，黄金虎的主教练把选手们叫进休息室，门砰地一声关上"},...(F?[cupFahS("sad","……珐记得那扇门的声音。不想再让任何人听到了")]:[])]),
     {n:"nar",t:"（县长杯冠军 · 名望 +4 · 全馆士气 +10）"}];}
  G.rep+=1;return [...head,{n:"nar",t:!Rv?"小小的银杯落在虎老板手上，他对着满屋子的镜头高高举起，可是他的选手没有一个人笑":F?"小小的银杯落在虎老板手上，他对着满屋子的镜头高高举起，可是珀洛伊一次都没笑":"小小的银杯落在虎老板手上，他对着满屋子的镜头高高举起，可是珀洛伊和珐一次都没笑"},
   {n:"coach",t:"输在决赛不丢人。去年只有一个选手的拳馆，今年走到了决赛"},
   ...(Rv?[{n:"ploy",f:"sad",t:"赢了，却觉得什么都没得到……教练说今晚还要继续练，“队长要以身作则”"},{n:"fah",f:"angry",...(F?{l:"casual"}:{}),t:"珀洛伊姐的膝盖都肿了耶！"}]
    :[...(Pt?[cupPetS("赢了，却觉得什么都没得到……教练说今晚还要继续练，“队长要以身作则”")]:[]),...(P&&Pt?[cupPloyS("sad","……那句话我听了十年。佩查拉，要是累了，这间拳馆的门没有门闩")]:F?[cupFahS("angry","赢了还要继续练！？……所以珐才离开的啊")]:[])]),
   {n:"nar",t:"（县长杯决赛 · 名望 +1）"}];}

function cupWatch(G){const C=G.cup;C.done=1;C.doneAbs=absWeek(G);C.won=0;
  const Rv=cupPloyRv(G),F=cupFah(G),K=t=>({n:"kati",f:"sad",l:"casual",t});
  return [{n:"nar",t:"县长杯决赛，诗里猜拳馆全员坐在第十排看。黄金虎以3比0赢了湄林代表队"},
   ...(Rv&&!F?[{n:"nar",t:"珀洛伊赢了自己那场，下台时几乎是单脚走的。珐跑过去想扶，黄金虎的主教练却把珐的胳膊扯开了"},K("……师傅，为什么不让珐扶珀洛伊姐？")]
    :Rv?[{n:"nar",t:"珀洛伊赢了自己那场，下台时几乎是单脚走的，没有人过去扶。珐从第十排猛地站起来，却被保安拦住了"},cupFahS("sad","……以前都是珐去扶珀洛伊姐的，现在没有人做了")]
    :[{n:"nar",t:"黄金虎的新队长赢了自己那场，下台时却几乎走不动。队友跑过去想扶，主教练把那人的胳膊扯开了"},K("……师傅，为什么不让队友互相帮忙呢？"),...(F?[cupFahS("sad","……以前在那里的，是珐和珀洛伊姐")]:[])]),
   {n:"coach",t:"禁止互相扶持的拳馆，奖杯再大也撑不久"}];}

/* ---------- v1.91.256 (Man): Grandpa Chai's letter box — opened one letter at a time through year 2; seeds for Arcs 3 and 4 ---------- */
const glAt=(G,k)=>(G.flags&&G.flags.glBox!=null)?absWeek(G)>=G.flags.glBox+k:false;
EVENTS.push(
 {id:"gl_box",pri:3,look:"casual",bg:"camp_day",when:G=>(G.season||1)>=2&&G.week>=5&&inCamp(G,"kati")&&!isAway(G,"kati"),steps:[
  {n:"nar",t:"猜爷爷周年法事前，卡蒂上楼去收拾爷爷的房间。床底下有一个花纹饼干铁盒，盖子生锈了"},
  {n:"nar",t:"里面没有饼干，而是十几封信。收件人、邮票都有，却一封都没寄出去"},
  {n:"kati",f:"surprised",l:"casual",t:"师傅……爷爷写了好多信，可是一封都没寄"},
  {n:"coach",t:"他就是那种人，写完就收起来，说：“要是重读之后还想寄，到时候再寄”"},
  {n:"nar",t:"最上面那封信的收件人写着：“给孙女卡蒂，等你大到看得懂的时候”"},
  {n:"kati",f:"sad",l:"casual",t:"（念信）“就算有一天这间拳馆的人变少了，也不要以为结束了。泰拳馆不是用人数算的，而是用最后的钟声响起前，还站在角落的人来算的”"},
  {n:"kati",f:"sad",l:"casual",t:"……这是我十岁、拳馆里还满满都是人的时候写的。爷爷怎么会知道"},
  {n:"coach",t:"他不是知道，只是害怕……剩下的信，一封一封慢慢拆吧。他是慢慢写的，你就慢慢读"},
  {fx:G=>{G.flags.glBox=absWeek(G);}},{n:"nar",t:"（猜爷爷的信盒 · 花一年时间一封一封打开）"}]},
 {id:"gl_ploy",pri:2,look:"casual",bg:"night",when:G=>glAt(G,7)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"第二封比别的薄，是复写纸的底稿，原件已经寄出了。收件人写着：“珀洛伊，15岁，呵叻”"},
  {n:"kati",l:"casual",t:"（念信）“叔叔叫阿猜，在清迈开一间小小的泰拳馆。我在庙会比赛上看到了你。你的拳里，有一种没法教的东西”"},
  {n:"kati",l:"casual",t:"（念信）“这间拳馆的门没有门闩。什么时候来都行，什么时候走也都行”"},
  {n:"kati",f:"surprised",l:"casual",t:"原来爷爷从珀洛伊姐十五岁起就邀请过她！可是珀洛伊姐去了黄金虎"},
  {n:"coach",t:"那孩子家里需要奖学金，黄金虎出得起，猜师傅能给的只有饭和一张床……他一次都没怪过那孩子"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"……原件还在我的包里。带着走了十几年了"}]:[{n:"kati",f:"sad",l:"casual",t:"这份底稿我来收着，说不定哪天珀洛伊姐会想再读一次"}]},
  {fx:G=>{G.flags.glPloy=1;}}]},
 {id:"gl_fah",pri:2,look:"casual",bg:"market",when:G=>glAt(G,13)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"第三封的收件人是“屏河边木屋的老奶奶”，爷爷的字比其他信封上的更抖"},
  {n:"kati",l:"casual",t:"（念信）“今天早上，我看到您家那位银发的孙女在市场把摩托车的轮胎踢凹了。如果不嫌弃，请让她来我们拳馆练拳，不收学费”"},
  {n:"kati",f:"surprised",l:"casual",t:"银发的孙女……是说珐吗！？"},
  {n:"coach",t:"那一年，爷爷寄信前三天，黄金虎就先跟珐的奶奶提了奖学金，所以他把信收起来了"},
  {inject:G=>inCamp(G,"fah")?[{n:"nar",t:"卡蒂把信封递给珐。珐读完之后，仔细折好，放回信封里"},{n:"fah",f:"flustered",l:"casual",t:"……爷爷比黄金虎更早找到珐耶。好不公平！要是那时候就来，市场里的轮胎珐早就全踢过一遍了"},{n:"fah",f:"flustered",l:"casual",t:"这封珐收下了，要念给奶奶听"}]
    :[{n:"kati",f:"sad",l:"casual",t:"我替珐留着。要是哪天珐来到这里，我要让她知道，有人比谁都先邀请过她"}]},
  {fx:G=>{G.flags.glFah=1;}}]},
 /* the one Fah never saw: she reads it once she is here */
 {id:"gl_fah_give",pri:2,look:"casual",bg:"camp",when:G=>!!(G.flags&&G.flags.glFah)&&inCamp(G,"fah")&&!G.seen.gl_fah_read&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"吃晚饭时，卡蒂把一个旧信封递给珐，只说：“是爷爷的，我一直留着”"},
  {n:"fah",f:"flustered",l:"casual",t:"……爷爷在市场看到珐踢轮胎，就叫珐来免费练拳。比黄金虎还早"},
  {n:"fah",f:"sad",l:"casual",t:"珐走到这扇门，晚了好多年"},
  {n:"kati",f:"happy",l:"casual",t:"不晚啦，这扇门本来就没有门闩"},
  {fx:G=>{G.seen.gl_fah_read=true;add(G,"fah","bond",3);add(G,"kati","bond",2);}}]},
 {id:"gl_green",pri:2,look:"casual",bg:"night",when:G=>glAt(G,25),steps:[
  {n:"nar",t:"盒子里最后一个信封没有邮票也没有收件人，里面是划掉重写了三次的草稿"},
  {n:"coach",t:"（念信）“致每个月寄来绿金信封的那位：这间拳馆不卖，出多少都不卖。我虽然老了，钱还是会数的。您出的价钱，远远超过一间小拳馆真正的价值”"},
  {n:"coach",t:"（念信）“肯付得比价值还多的人，要的不是那样东西，而是想让那样东西消失”"},
  {n:"nar",t:"丹师傅慢慢把信折起来"},
  {n:"coach",t:"绿金色的信封……老爷子身体变差的那年，真的每个月都来。我以为只是哪里都有的房地产公司，他却一次都没说过那是谁"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"sad",l:"casual",t:"师傅……那个人，现在还在寄吗？"},{n:"coach",t:"老爷子走了以后就停了……不过，说不定只是换了收件人"}]:[]},
  {fx:G=>{G.flags.glGreen=1;}},{n:"nar",t:"（猜爷爷的信盒全部打开了）"}]}
);
