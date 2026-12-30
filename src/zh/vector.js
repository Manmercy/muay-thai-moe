/* v1.91.249 (Man): Arc 3 in one year, right after the Golden Tiger — Pailin comes to take Ploy to Vector.
   Vector has what our camp doesn't (a knee surgeon, a lab, a national stage) and Pailin means it kindly; the family leans her way.
   The player can't win the argument with money or orders — only by showing, scene after scene, that here Ploy gets to be herself.
   G.vec.stay (0–100, starts 50) is where Ploy's heart sits. Two data challenges (Night, Vega), then the sisters fight at home in Korat:
   Ploy wins → she stays · Pailin wins but Ploy's heart is here (stay ≥ 60) → Pailin lets her go · otherwise Ploy keeps her word and
   spends sixteen weeks at Vector, then comes home on her own. Seeds for Arc 4: the green-gold sponsor on Vector's van, a call Pailin won't take.
   Saves that were already in the old two-year Vector story (or with no Ploy in camp) keep that version (G.vec.legacy). */
TIER.vec={name:"维克特挑战赛",win:16000,lose:7000,rep:3};
TIER.vecfin={name:"姐妹对决 · 呵叻的拳台",win:30000,lose:12000,rep:5};
const VEC_OLD=["y4_pailin_arrive","y4_pailin_sister","y4_pailin_warning","y5_vector_arrive","y5_vector_fighters","y5_vector_contract","y5_vector_challenge","y5_vector_resolve"];
function vecInit(G){if(G.vec)return G.vec;const seen=k=>!!(G.seen&&G.seen[k]);
  G.vec=(VEC_OLD.some(seen)||arcYear(G,"vector")>=2||!inCamp(G,"ploy")||(G.week||1)>8)?{legacy:1}:{stay:50,start:absWeek(G)};return G.vec;}
/* v1.91.254 (Man): Arc 3 counts its own weeks — it starts eight weeks after the Golden Tiger arc closes, whatever the calendar says */
const sOfAbs=a=>Math.ceil(a/52);
const vecW=G=>{const V=G.vec;if(!V)return 0;const st=V.start!=null?V.start:((G.arcs&&G.arcs.vector||G.season||1)-1)*52+1;const w=absWeek(G)-st+1;return w>1&&typeof upgOn==="function"&&upgOn()?Math.floor((w-1)*1.6)+1:w;}; /* v1.91.557 (Man 26 Dec): Pailin's chapter runs 1.6x faster; the weeks left to book the sisters' bout stay as they were (54 -> 66, 50 -> 62) */
function vecWeekly(G){if(G.vec||!inCamp(G,"ploy")||typeof tgF!=="function")return;const F=tgF(G);if(!F.tgEnd||absWeek(G)<(F.tgEndAbs||0)+4)return;
  G.arcs=G.arcs||{};if(G.arcs.vector==null)G.arcs.vector=G.season||1;G.vec={stay:50,start:absWeek(G)};if(typeof ensureVector==="function"){ensureVector(G);if(typeof lateSeasonOpposition==="function"){G.flags.oppositionSeason=0;lateSeasonOpposition(G);}}}
const vecNew=G=>!!(G.vec&&!G.vec.legacy);
const vecLeg=G=>!G.vec||!!G.vec.legacy;
const vecOn=G=>vecNew(G)&&!G.vec.end&&vecW(G)>=1;
const vecSettled=G=>!G.vec||!!G.vec.legacy||!!G.vec.end;
const vecPost=G=>vecLeg(G)?arcYear(G,"vector")>=3:!!G.vec.end2&&(G.season||1)>sOfAbs(G.vec.end2Abs||G.vec.endAbs||1);
const vecSeen=(G,k)=>!!(G.seen&&G.seen[k]);
const vecAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const vecWeek=(G,a,b,max)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=(max||46)&&!isBooked(G,b,w)&&!isBooked(G,a,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
function vecBook(G,a,b,n){const wk=vecWeek(G,a,b,n==="fin"||n==="re"?48:46);if(!wk)return false;const tier=n==="fin"||n==="re"?"vecfin":"vec",T=TIER[tier];
  G.bookings.push({id:`vc${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier,rounds:5,win:T.win,lose:T.lose,vc:n});return wk;}
/* Ploy's heart: a line only when it moves enough to notice */
const vecMove=n=>({fx:G=>{const V=G.vec;if(V)V.stay=Math.max(0,Math.min(100,(V.stay??50)+n));}});
const vecFeel=n=>n>=5?{n:"nar",t:"（珀洛伊的心，偏向了诗里猜）"}:n<=-5?{n:"nar",t:"（珀洛伊的心，偏向了维克特）"}:null;
const vecThen=(n,arr)=>[vecMove(n),...arr,...(vecFeel(n)?[vecFeel(n)]:[])];
/* who answers each data challenge: Night takes our best A who isn't Ploy, Vega our best B */
function vecPair(G,n){const op=G.F[n===1?"vector_A":"vector_B"];if(!op)return null;const div=n===1?"A":"B";
  const me=roster(G).filter(f=>f.div===div&&f.id!=="ploy"&&vecAv(G,f.id)).sort((x,y)=>ovr(y.a)-ovr(x.a))[0];return me?{a:me.id,b:op.id}:null;}
const vecOdds=(G,p)=>Math.round(Math.max(56,Math.min(88,62+(ovr(G.F[p.b].a)-ovr(G.F[p.a].a))*9)));
function vecRecord(G,b,res){const V=G.vec;if(!V)return;V.done=V.done||[];if(V.done.includes(b.id))return;V.done.push(b.id);
  if(b.vc==="fin"){V.fin=res==="W"?"W":"L";return;}if(b.vc==="re"){V.re=res;return;}V["r"+b.vc]=res;if(res==="W")V.stay=Math.min(100,(V.stay??50)+4);}
function vecResultScene(G,b,win){if(!b||!b.vc||b.vc==="fin")return null;
  if(b.vc==="re")return win==="A"?[{n:"nar",t:"最后的铃声响了，珀洛伊站着，派琳靠着围绳坐着，在笑。一胜一败"},{n:"pailin",f:"happy",t:"……这样就平手了，明年，做个了断吧"},{n:"ploy",f:"happy",l:"fight",t:"放马过来，姐"}]
   :[{n:"nar",t:"又是派琳赢，这次，两个人一起走下拳台，已经没有谁，非得去哪里不可了"},{n:"ploy",f:"pout",l:"fight",t:"明年"},{n:"pailin",f:"happy",t:"明年"}];const W=win==="A",me=G.F[b.a],n=b.vc;
  return W?[{n:"nar",t:`维克特的预测单，还折着放在${me.name}的裤子口袋里，纸角被汗水浸湿，数字都模糊了`},
     {n:"npc",who:n===1?"奈特":"维嘉",t:n===1?"……你在第三回合改变了节奏呢，这是档案里哪里都没有的动作":"我的腿还没事，只是对手没有照图表走而已"},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"你看吧，姐的数字，从来没有算过站在角落的人的心情"}]:[])]
   :[{n:"nar",t:"裁判举起了维克特那边的手。梅莎什么都没说，把预测单收进文件夹。维克特没有一个人高兴，像是从昨天就知道结果一样"},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:`…${me.name}打得很好哦，比那张纸上写的好多了`}]:[])];}

/* ---------- the scenes ---------- */
const vecGap=(G,k,w)=>vecSeen(G,k)&&vecW(G)>=w;
EVENTS.push(
 /* 1 · the van at the gate (week 3) */
 {id:"vec_arrive",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecW(G)>=3&&!!G.F.pailin&&!isAway(G,"ploy"),steps:[
  {inject:G=>typeof tgDone==="function"&&tgDone(G)?[{n:"nar",t:"跟黄金虎决战的布条，还卷着靠在拳台旁边，没有人敢丢掉"}]:[]},
  {n:"nar",t:"早上七点，一辆曼谷车牌的黑紫色面包车，静静停在拳馆门前，没有人下来，直到珀洛伊晨跑回来"},
  {n:"nar",t:"车身侧面，有赞助商贴纸没撕干净的痕迹，像是什么东西的尾巴，留着淡淡的绿色和金边"},
  {n:"nar",t:"穿黑色外套的女性下了车，长发低低地绑着，左手腕上，是一支太大的男用旧手表"},
  {n:"ploy",f:"surprised",l:"casual",t:"……派琳姐"},
  {n:"pailin",f:"happy",t:"十一分四十秒，比三年前慢了三十秒。从第二个弯开始，你的重量就没有完全放在左膝上"},
  {n:"ploy",f:"angry",l:"casual",t:"一来就计时？跟爸一模一样"},
  {n:"pailin",f:"happy",t:"我是有事才来的，不是来吵架的"},
  {n:"pailin",f:"happy",t:"我是派琳，曼谷维克特拳馆的代表。想请经理给我五分钟"},
  {n:"nar",t:"派琳递出紫色的文件夹，第一页是珀洛伊的名字，下面是长长的清单：膝盖的外科医生、专属的物理治疗师、研究室、全国规模的比赛日程"},
  {n:"pailin",f:"happy",t:"被黄金虎弄坏的膝盖，在这里治不好。没有仪器，没有医生，也没有钱。我不是在怪谁，只是数字这么说而已"},
  {n:"pailin",f:"sad",t:"用这个膝盖认真打，只剩几年了。我不希望她把它，全用在府的比赛上"},
  {n:"coach",t:"……才五分钟，就挑了我拳馆三个毛病啊"},
  {n:"nar",t:"珀洛伊什么都没说，她的眼睛没有看姐姐，而是看着紫色的文件夹",choice:[
   {t:"“珀洛伊的事，珀洛伊自己会回答”",fx:G=>add(G,"ploy","trust",3),then:vecThen(5,[{n:"ploy",f:"flustered",l:"casual",t:"……谢谢"},
     {n:"ploy",l:"casual",t:"文件夹放下吧，我会看，不过不是今天"}])},
   {t:"“珀洛伊的膝盖，一直是这间拳馆在保护的”",then:vecThen(2,[{n:"pailin",f:"happy",t:"用什么保护？冰毛巾，和药膏吗？"},
     {n:"nar",t:"珀洛伊紧紧握起拳头，可是，她什么都没有反驳"}])},
   {t:"让我先看看文件",nk:1,then:vecThen(-4,[{n:"pailin",f:"happy",t:"至少，经理好像看得懂数字"},
     {n:"nar",t:"珀洛伊盯着你手上的文件夹，看得比需要的还久，然后先走进了拳馆"}])}]},
  {n:"nar",t:"派琳搭车离开了，紫色的文件夹，还放在拳馆门前的长椅上。那天晚上，珀洛伊房间的灯，亮到两点"},
  {n:"nar",t:"隔周，维克特报名了府拳台一整年的比赛，还带来A级的奈特和B级的维嘉。球探梅莎，在泰拳市场到处发名片"}]},

 /* 2 · Night's challenge (week 6) */
 {id:"vec_ch1",pri:3,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",6)&&!!vecPair(G,1)&&!!vecWeek(G,vecPair(G,1).a,"vector_A"),steps:[{inject:G=>vecChallenge(G,1)}]},

 /* 3 · the parents come (week 10) */
 {id:"vec_home",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",10)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"早上五点，一个头发全白的男人，站在拳馆的跑步路线旁边，手上拿着掉漆露出金属底的银色秒表"},
  {n:"nar",t:"珀洛伊从宿舍跑出来，刚好碰上，当场停下了脚步"},
  {n:"ploy",f:"surprised",l:"casual",t:"……爸"},
  {n:"npc",who:"珀洛伊的父亲",t:"跑"},
  {n:"nar",t:"珀洛伊跑了，没有人告诉她要跑几圈，她就一直跑到爸爸按下秒表。爸爸没有说出时间"},
  {n:"nar",t:"派琳把车停在大门边，珀洛伊的妈妈提着三层饭盒和乌龙茶保温瓶下了车"},
  {n:"npc",who:"珀洛伊的妈妈",t:"我跟派琳说先不要去，可是你爸晚上十点就坐上车了，怎么拦都不听"},
  {n:"nar",bg:"kitchen",t:"拳馆食堂的午餐，直到爸爸放下汤匙，都没有人提起紫色的文件夹"},
  {n:"npc",who:"珀洛伊的父亲",t:"去你姐姐那里，那边有医生"},
  {n:"ploy",f:"sad",l:"casual",t:"坐九个小时的车，就只来说这个？"},
  {n:"npc",who:"珀洛伊的父亲",t:"爸，不会说长的话"},
  {n:"ploy",f:"sad",l:"casual",t:"我十岁的时候，你也没说过长的话。“太慢”、“再一次”、“还不够”。派琳姐去曼谷的时候，你也什么都没说"},
  {n:"ploy",f:"sad",l:"casual",t:"我的膝盖断掉的时候，你打电话来，问医生说要几个月……就只有这样"},
  {n:"npc",who:"珀洛伊的妈妈",t:"珀洛伊……"},
  {n:"nar",t:"爸爸站起来，走到拳馆门口，派琳跟了出去。妈妈低着头收盘子，手在抖，饭盒的盖子咔嗒咔嗒地响"},
  {n:"nar",bg:"rooftop",t:"那天晚上，珀洛伊坐在练习场的屋顶上，看着清迈街上的灯火，左膝直直地伸在前面"},
  {n:"ploy",f:"sad",l:"casual",t:"家人又替我选了。十岁的时候，爸决定我要打拳。十五岁的时候，因为有奖学金，家里叫我去黄金虎"},
  {n:"ploy",f:"sad",l:"casual",t:"……我讨厌的是，派琳姐说的可能是对的，膝盖的事"},
  {n:"nar",t:"要说什么？",choice:[
   {t:"“我去跟你爸说，不要再逼珀洛伊了”",then:vecThen(-4,[
     {n:"ploy",f:"sad",l:"casual",t:"不行，不要替我跟爸吵架"},{n:"ploy",f:"sad",l:"casual",t:"……我人生里的人，每个都想替我说话。连你也，不要变成那样"}])},
   {t:"“走或留，拳馆都不会生气。只是希望至少有一次，由珀洛伊自己来选”",fx:G=>add(G,"ploy","trust",5),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"……会这样说的人，到现在为止没有过"},{n:"ploy",l:"casual",t:"大家都希望我变成什么，问我想变成什么的，你是第一个"}])},
   {t:"“留下来吧，这间拳馆需要珀洛伊”",fx:G=>add(G,"ploy","bond",3),then:vecThen(1,[
     {n:"ploy",f:"flustered",l:"casual",t:"……我很高兴，有人说需要我"},{n:"ploy",f:"sad",l:"casual",t:"可是爸也说需要我，派琳姐也说需要我。当大家抢来抢去的东西，我累了"}])},
   {t:"“你可以先去看看维克特，看过真的，再决定就好”",fx:G=>add(G,"ploy","trust",3),then:vecThen(-4,[
     {n:"ploy",f:"surprised",l:"casual",t:"……你不怕我去了，就不回来吗？"},{n:"ploy",f:"sad",l:"casual",t:"说得真简单"}])}]},
  {n:"nar",t:"隔天早上，面包车在天亮前就离开了。拳馆门前的长椅上，放着一个乌龙茶保温瓶，没有留字条"}]},

 /* 4 · the lab in Bangkok (week 14) */
 {id:"vec_lab",pri:4,look:"casual",bg:"vector_lab",when:G=>vecOn(G)&&vecGap(G,"vec_home",14)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"曼谷市中心，十四楼的维克特研究室，冷气很强，珀洛伊把袖子拉到指尖。派琳亲自带她看每一个房间"},
  {n:"nar",t:"珀洛伊在装了六台动作捕捉摄像机的跑步机上跑步。十分钟后，左膝变成橘色的线，映在屏幕上，着地的时候，弯曲的角度偏了三度"},
  {n:"pailin",f:"happy",t:"就是因为这三度，你每场比赛后才会痛。手术可以治好，复健六个月。那样的话，不是只剩三年，而是还能再打六年"},
  {n:"nar",t:"珀洛伊盯着屏幕，把她的膝盖说明得这么仔细的人，以前一个都没有"},
  {n:"nar",t:"下一个房间，维嘉把脚踝泡在冰桶里坐着，一位工作人员拿着平板站在旁边"},
  {n:"npc",who:"维克特的工作人员",show:[{id:"npc:vector_vega"}],t:"发炎指数还没有变红，对练还可以再两回合"},
  {n:"ploy",f:"sad",l:"casual",t:"……这句话，我听过，在黄金虎，膝盖断掉的前一晚"},
  {n:"pailin",f:"angry",t:"维嘉，从桶子里出来，今天不对练了"},
  {n:"pailin",f:"sad",t:"数字没有变红，不代表不痛。这句话我跟团队说过一百次了"},
  {n:"nar",t:"派琳跟工作人员说话的时候，梅莎路过，在你旁边停了半秒，把一张折好的纸放在桌上就走了"},
  {n:"nar",t:"是十一位来自外地的选手名单，每个名字都被划掉了，最后一栏写着：“退队 — 检查不合格 · 数据依合约第九条继续保存”"},
  {n:"nar",t:"珀洛伊还在看自己膝盖的影像，怎么办？",choice:[
   {t:"老实告诉珀洛伊，这里的仪器比我们拳馆好得多",fx:G=>add(G,"ploy","trust",4),then:vecThen(3,[
     {n:"ploy",f:"surprised",l:"casual",t:"……你这么干脆就承认了"},{n:"ploy",l:"casual",t:"派琳姐明明一次都没有承认过，别人的东西比较好"}])},
   {t:"把梅莎的名单给珀洛伊看",fx:G=>{add(G,"ploy","trust",-1);add(G,"pailin","bond",-2);},then:vecThen(5,[
     {n:"ploy",f:"angry",l:"casual",t:"十一个人"},{n:"ploy",f:"sad",l:"casual",t:"……派琳姐那边，我自己去问，不用别人拿证据给我"}])},
   {t:"把名单收起来，让珀洛伊用自己的眼睛看完全部",fx:G=>{add(G,"ploy","trust",3);G.vec.list=1;},then:vecThen(4,[
     {n:"nar",t:"珀洛伊又花了一个小时看研究室，把仪器的事全部问过，最后停在维嘉的冰桶前"},
     {n:"ploy",f:"sad",l:"casual",t:"在这里，痛的时候，不会命令你继续练……他们只是一直量，量到找出可以继续的理由为止"}])}]},
  {n:"nar",t:"临走前，派琳送到电梯口。手里的手机震了两下，屏幕上出现“赞助商”，派琳挂掉了"},
  {n:"pailin",f:"happy",t:"十二楼是选手宿舍，最边上的房间空着，我还没有让任何人住进去"}]},

 /* 5 · Vega's challenge (week 17) */
 {id:"vec_ch2",pri:3,look:"casual",bg:"night",when:G=>vecOn(G)&&vecGap(G,"vec_lab",17)&&vecSeen(G,"vec_ch1")&&!!vecPair(G,2)&&!!vecWeek(G,vecPair(G,2).a,"vector_B"),steps:[{inject:G=>vecChallenge(G,2)}]},

 /* 6 · the contract and the price (week 21) */
 {id:"vec_offer",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_lab",21)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"黑紫色的信封寄到经理室，里面是合约全文，和一张还没写日期的支票"},
  {n:"nar",t:"给所属拳馆的补偿金，三十万铢"},
  {n:"pailin",f:"happy",t:"（信）小拳馆少了一位选手，理应收下补偿。这不是在买妹妹，是付给照顾妹妹的时间的"},
  {n:"coach",t:"三十万啊……猜老师傅以前，也拒绝过这种钱，我那时还年轻，跟他吵了一整夜"},
  {n:"nar",t:"房间的门半开着，珀洛伊从什么时候开始站在外面，你不知道",choice:[
   {t:"当场撕掉支票，“这间拳馆不卖人”",fx:G=>add(G,"ploy","bond",4),then:vecThen(8,[
     {n:"nar",t:"支票裂成两半，门开了，珀洛伊站在那里"},
     {n:"ploy",f:"sad",l:"casual",t:"撕得太快了吧，你都还没有问我想不想去"},
     {n:"ploy",f:"flustered",l:"casual",t:"……不过，谢谢你，一点都没有犹豫"}])},
   {t:"“跟钱没有关系，由珀洛伊来决定”",fx:G=>add(G,"ploy","trust",4),then:vecThen(6,[
     {n:"nar",t:"门开了，珀洛伊走进来，拿起支票看了看，又放回信封里"},
     {n:"ploy",l:"casual",t:"派琳姐给我开了三十万的价钱啊……要是爸，应该会说，还不够吧"},
     {n:"ploy",f:"happy",l:"casual",t:"收在抽屉里吧，因为我还没有回答任何人，也包括我自己"}])},
   {t:"沉默着，盯着支票看太久",fx:G=>{add(G,"ploy","bond",-5);G.vec.hes=1;},then:vecThen(-12,[
     {n:"nar",t:"脚步声从门口远去，你抬起头时，只看得到珀洛伊的发尾了"},
     {n:"coach",t:"……现在别追，我啊，以前也在这种事上犯过错"}])}]}]},

 /* 7 · the night the sisters say it all (week 25) */
 {id:"vec_storm",pri:5,look:"casual",bg:"camp_rain",when:G=>vecOn(G)&&vecGap(G,"vec_offer",25)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"入夜后的大雨，黑紫色的面包车没有约，就停在拳馆门前，派琳连伞都没撑就下来了"},
  {n:"pailin",f:"angry",t:"上一场比赛，你用肿着的左膝打了吧，影片我看了。这间拳馆，为什么让你做那种事？"},
  {n:"ploy",f:"angry",l:"casual",t:"是我选的，在这里，可以自己选"},
  {n:"pailin",f:"angry",t:"你是说，比起让我帮你，你宁愿选择慢慢弄坏自己？"},
  {n:"ploy",f:"sad",l:"casual",t:"帮我？姐在我十三岁的时候去了曼谷，把我和爸和秒表留在一起，每天早上五点，十年以上，一次都没有来看过我的比赛"},
  {n:"ploy",f:"sad",l:"casual",t:"我的膝盖断掉的时候，黄金虎一天就把合约撕了，姐那时在哪里？"},
  {n:"nar",t:"派琳沉默了好久，雨水沿着发梢，滴在父亲手表的表盘上"},
  {n:"pailin",f:"sad",t:"你膝盖的手术费，九万四千铢，妈妈说，是她自己的积蓄吧？"},
  {n:"ploy",f:"surprised",l:"casual",t:"…"},
  {n:"pailin",f:"sad",t:"体育老师的薪水，养不起两个选手，珀洛伊。我十八岁就不打了，去曼谷的研究室工作，因为家里，有一个比我更强的孩子。能再一次站上拳台，是有了自己的拳馆之后的事"},
  {n:"pailin",f:"sad",t:"我一次都没有去看，是因为一看，自己就会想打"},
  {n:"nar",t:"珀洛伊转身走进雨里，没有人追上去，派琳一直站在屋檐下，直到面包车按喇叭"},
  {n:"nar",bg:"rooftop",t:"半夜一点，雨停了，珀洛伊浑身湿透，坐在练习场屋顶的老位子上"},
  {n:"ploy",f:"sad",l:"casual",t:"十年以上，我都在气派琳姐，我一直在气，那个帮我付膝盖钱的人"},
  {n:"ploy",f:"sad",l:"casual",t:"去维克特的话，说不定就能还清……这样听起来，很有道理吧"},
  {n:"nar",t:"要说什么？",choice:[
   {t:"“你们是姐妹，不用交出整个人生来还”",fx:G=>add(G,"ploy","trust",4),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"……姐也没有叫我还，只是想治好妹妹的膝盖而已"},{n:"ploy",l:"casual",t:"我得找出道谢的方法，不是丢掉自己的方法"}])},
   {t:"“我不会把珀洛伊交给任何人，我不准”",then:vecThen(-5,[
     {n:"ploy",f:"sad",l:"casual",t:"……你看，那个，跟派琳姐一模一样"},{n:"ploy",f:"sad",l:"casual",t:"大家都想把我收在某个地方，只是地方不一样"}])},
   {t:"“要还派琳的钱，拳馆也一起筹”",then:vecThen(2,[
     {n:"ploy",f:"sad",l:"casual",t:"钱是最简单的部分"},{n:"ploy",f:"sad",l:"casual",t:"……难的是，十年以上，我气错了人"}])},
   {t:"“如果去了心情会比较轻松，就去吧”",fx:G=>add(G,"ploy","trust",2),then:vecThen(-6,[
     {n:"ploy",f:"sad",l:"casual",t:"……轻松，是吗"},{n:"nar",t:"珀洛伊短短地笑了，看起来一点都不开心"}])}]}]},

 /* 8 · mother comes alone (week 29) */
 {id:"vec_mom",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecGap(G,"vec_storm",29)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"星期六下午，珀洛伊的妈妈一个人在市场前的站牌下了长途巴士，带着茶的保温瓶和一袋炸猪皮，没有告诉任何人她要来"},
  {n:"nar",t:"拳馆里，珀洛伊正在看六个小学生踢靶。其中一个踢空，一屁股坐在地上，珀洛伊大声笑了出来，排队的孩子们也跟着笑"},
  {n:"npc",who:"练习生小朋友",show:[{id:"ploy",l:"casual",f:"happy"}],t:"高高的姐姐！再一次！再让我踢一次！"},
  {n:"nar",t:"妈妈在围栏外看了好久，不肯进来，直到你出去迎接她"},
  {n:"npc",who:"珀洛伊的妈妈",t:"那孩子一边练习一边笑的声音，我从她十岁以后，就没有听过了"},
  {n:"npc",who:"珀洛伊的妈妈",t:"她爸爸不是坏人，他只是害怕。派琳不打了的时候留下的拳套，第一副，他到现在还收在床底下呢"},
  {n:"npc",who:"珀洛伊的妈妈",img:"ploy_mom_cry",t:"哪一边比较好，我不知道，医生、机器，我都不懂。我知道的，只有在这里，我的女儿笑得出来"},
  {n:"nar",t:"要怎么做？",choice:[
   {t:"邀她进来，近一点看珀洛伊教孩子们",fx:G=>{G.vec.mom=1;add(G,"ploy","bond",3);},then:vecThen(6,[
     {n:"nar",t:"珀洛伊回过头，发现垫子边的妈妈，踢腿停了半拍"},{n:"ploy",f:"flustered",l:"casual",t:"……妈，什么时候来的？怎么不说一声"},
     {n:"npc",who:"珀洛伊的妈妈",t:"说了，你就会不笑了吧"}])},
   {t:"拜托她再来看一次珀洛伊的比赛",fx:G=>{G.vec.mom=1;},then:vecThen(5,[
     {n:"npc",who:"珀洛伊的妈妈",t:"女儿的比赛，我已经好几年没看了，心脏受不了"},{n:"npc",who:"珀洛伊的妈妈",t:"……不过，如果有一场，是那孩子自己想打才打的比赛，我会坐在第一排"}])},
   {t:"告诉她，珀洛伊在这里比在老家幸福",then:vecThen(-4,[
     {n:"npc",who:"珀洛伊的妈妈",t:"……我知道，不用说出来"},{n:"nar",t:"妈妈往站牌的方向走回去了，茶的保温瓶还拿在手上，没有托给任何人"}])},
   {t:"让妈妈就这样静静地看着",nk:1,then:vecThen(3,[{n:"nar",t:"妈妈一直看到孩子们全部回家，把茶的保温瓶托在警卫室，一句话都没有跟女儿说"}])}]}]},

 /* 9 · Pailin calls it: the sisters fight in Korat (week 33) */
 {id:"vec_final",pri:5,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_mom",33)&&!G.vec.finOn&&absWeek(G)>=(G.vec.finNext||0)&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin,steps:[{inject:G=>vecFinalSteps(G)}]},
 {id:"vec_final_res",pri:6,look:"fight",bg:"final",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&(V.fin!=null||!G.bookings.some(b=>b.vc==="fin"));},steps:[{inject:G=>vecFinalResult(G)},{fx:G=>{delete G.seen.vec_final_res;delete G.seen.vec_final;}}]},
 /* the season ran out before the sisters met: Ploy's heart decides */
 {id:"vec_lapse",pri:5,look:"casual",bg:"night",when:G=>vecOn(G)&&vecSeen(G,"vec_mom")&&vecW(G)>=66&&!G.vec.finOn,steps:[{inject:G=>vecLapse(G)}]},
 /* 10 · after (two weeks on) */
 {id:"vec_after",pri:4,look:"casual",bg:"camp",when:G=>vecNew(G)&&(G.vec.end==="won"||G.vec.end==="kept")&&absWeek(G)>=(G.vec.endAbs||0)+2&&!isAway(G,"ploy"),steps:[{inject:G=>vecAfter(G)}]},
 /* Ploy comes home from her sixteen weeks */
 {id:"vec_back",pri:5,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&!isAway(G,"ploy")&&inCamp(G,"ploy"),steps:[{inject:G=>vecBack(G)}]}
);

function vecChallenge(G,n){const p=vecPair(G,n),me=G.F[p.a],op=G.F[p.b],odds=vecOdds(G,p),V=G.vec,prev=V.r1;
  const head=n===1?[
    {n:"nar",t:"维克特的球探梅莎，拿着一个透明的信封在拳馆门前等着，里面是一张印好的纸"},
    {n:"npc",who:"梅莎",t:`代表送来了挑战书，奈特想对战的是${me.name} ……还有，她也叫我送这个来`},
    {n:"nar",t:`纸的开头写着“预测结果”，下面是两条线的图表，和一行大大的数字：${me.name} 落败 ${odds}%`},
    {n:"npc",who:"奈特",t:"我是乌汶的小拳馆出身的，以前的师傅太忙，没有时间告诉我哪里做错了。维克特的机器，全部都会告诉我……我不是在嘲笑，只是说说而已"},
    ...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"那个数字，是送来给我看的，不是给大家看的。她想让我看到，这间拳馆输的样子"}]:[])]
   :[{n:"nar",t:"星期五晚上，又有一个透明信封夹在拳馆大门上，信封上是维嘉的字，圆圆的，像孩子写的"},
    {n:"npc",who:"维嘉",t:`（便条）我想对战的是${me.name} 。脚踝已经好了，代表说，在真的好之前，不让我对练……也请帮我谢谢珀洛伊姐`},
    {n:"nar",t:`预测单一样附在里面：${me.name} 落败 ${odds}%`},
    ...(prev==="W"?[{n:"nar",t:"纸的下角，有派琳补写的字：“上次数字失准了，这次已经调整过”"}]:prev==="L"?[{n:"nar",t:"纸的下角，有派琳补写的字：“上次说中了，这次也会说中”"}]:[])];
  return [...head,{choice:[{t:`接受挑战：${me.name} 对 ${op.name}`,fx:G2=>{const wk=vecBook(G2,p.a,p.b,n);if(!wk){delete G2.seen["vec_ch"+n];}},then:[{n:"nar",t:`(${TIER.vec.name} · 六周内 · 胜利酬劳 ฿${TIER.vec.win.toLocaleString()})`},
      {n:"coach",t:"预测单好好留着，赢了就裱框"}]},
    {t:"不接，让数字自己去说就好",fx:G2=>{G2.rep=Math.max(0,G2.rep-1.5);},then:vecThen(-3,[{n:"nar",t:"曼谷的泰拳专页贴出预测单，写着“府的拳馆没胆量碰数据”，在整个市场传开了"}])}]}];}

function vecFinalSteps(G){const V=G.vec;V.finOn=1;
  if(V.reTry)return [{n:"nar",t:"黑紫色的信封寄到拳馆，里面只有一张纸，写着日期、拳台，和两个名字"},{n:"ploy",f:"sad",l:"casual",t:"……大家一起去拜托姐了吧"},
   ...(["kati","mali","rin","fah"].some(id=>vg(G,id))?[{n:["fah","kati","mali","rin"].find(id=>vg(G,id)),l:"casual",f:"flustered",t:"……不是替珀洛伊拜托的，是为了自己拜托的"}]:[]),
   {n:"ploy",f:"happy",l:"casual",t:"真是的，整间拳馆的人都不会说谎"},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · 复仇战 · 珀洛伊 对 派琳 · 五回合)`}]:[]}];
  return [{n:"nar",t:"派琳自己开车来了，没有工作人员，没有文件，也没有平板，站在空无一人的拳馆拳台正中央"},
   {n:"pailin",f:"angry",t:"珀洛伊，我说了一整年，数字、仪器、医生。你全部都听了，却还没有回答"},
   {n:"pailin",f:"angry",t:"那，就用我们家的方式回答吧。在呵叻的拳台，三个星期后，我和你，五回合"},
   {n:"pailin",f:"happy",t:"我赢了，你就到维克特一个赛季，做手术，做复健，之后再决定就好。你赢了，我就不再问，文件也一辈子不再寄"},
   {n:"coach",t:"你啊，不是停了十年没打吗？回到拳台，是这几年的事吧"},
   {n:"pailin",f:"happy",t:"是每天早上在跑步机上跑步的十年，师傅，父亲教我的是一样的东西。而且，我会回来打，是想知道，我做的机器，测不出什么"},
   {n:"ploy",f:"happy",l:"casual",t:"接受"},
   {n:"nar",t:"要说什么？",choice:[
    {t:"“珀洛伊不是赌注的奖品”",then:vecThen(3,[{n:"ploy",l:"casual",t:"这不是赌注，是回答。派琳姐那边，我在拳台上回答，因为我们家的人，不在拳台上就说不通"}])},
    {t:"“五回合全部，拳馆都会在珀洛伊的角落”",fx:G2=>add(G2,"ploy","bond",3),then:vecThen(4,[{n:"ploy",f:"happy",l:"casual",t:"……是五回合哦，中途不准跑去买冰块"}])},
    {t:"“拳馆替珀洛伊接下”",then:vecThen(-6,[{n:"ploy",f:"happy",l:"casual",t:"我刚才自己回答了，你有听到吗？"},{n:"pailin",f:"happy",t:"……你看吧，珀洛伊，这里也有人，替你回答"}])}]},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");V2.finTry=(V2.finTry||0)+1;if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · 珀洛伊 对 派琳 · 五回合)`}]:[{n:"nar",t:"（比赛排满了，下星期派琳会回来选别的日子）"}]}];}

function vecEnd(G,how){const V=G.vec;V.end=how;V.endAbs=absWeek(G);V.finOn=0;
  if(how==="won"){G.rep+=5;add(G,"ploy","bond",8);add(G,"ploy","trust",6);V.stay=100;const f=G.F.ploy;if(f){f.a.punch=Math.min(20,f.a.punch+1);f.a.power=Math.min(20,f.a.power+1);f.morale=100;}}
  else if(how==="kept"){G.rep+=2;add(G,"ploy","bond",6);add(G,"ploy","trust",4);}
  else if(how==="loan"){sendAway(G,"ploy",16,"曼谷维克特拳馆");G.bookings=G.bookings.filter(b=>b.a!=="ploy");}}

function vecFinalResult(G){const V=G.vec,mom=!!V.mom;
  if(V.fin==null){/* the bout fell through (injury, calendar) — Pailin reschedules once more, then the heart decides */
    if((V.finTry||0)<3&&vecW(G)<=62){V.finOn=0;V.finNext=absWeek(G)+2;return [{n:"nar",t:"姐妹的比赛延期了，派琳传来短短的信息：“我可以等，因为我已经等了十年以上”"}];}
    return vecLapse(G);}
  const head=[{n:"nar",t:"星期六晚上，呵叻的拳台，热风把停车场的尘土吹到拳台边。座位坐满了，连走道上都站着人"},
   ...(mom?[{n:"nar",t:"台边第一排，珀洛伊的妈妈挺直背坐着，紧紧握着手帕，旁边是爸爸，手上拿着银色的秒表"}]:[{n:"nar",t:"最后面，珀洛伊的爸爸一个人靠着柱子站着，手上拿着银色的秒表"}])];
  if(V.fin==="W"){vecEnd(G,"won");return [...head,
   {n:"nar",t:"第五回合，力气用尽的派琳，还是踢出了左膝。珀洛伊用防守接下，踏了进去，只挥出一记甩水牛拳"},
   {n:"nar",t:"派琳坐倒在拳台上，不是倒下，而是像一个跑到终点的人一样，坐了下来"},
   {n:"nar",t:"台下，爸爸按下秒表，没有看数字，就放回胸前的口袋"},
   {n:"pailin",f:"sad",t:"……我的数据，从来没有测出过这一拳的重量"},
   {n:"ploy",f:"sad",l:"fight",t:"因为姐一次都没有问过，我是为了什么而打"},
   {n:"ploy",l:"fight",t:"我是为了角落的那些人而打。膝盖肿了就不让我练的丹师傅，叫我高高的姐姐的六个孩子，还有从来没有问过我跑几分钟的人"},
   {n:"pailin",f:"happy",t:"……去吧，你角落的人，在等你"},
   {n:"nar",t:"派琳伸出手，妹妹把她拉了起来，两个人在拳台正中央互相扶着站着，呵叻的观众全体起立鼓掌"},
   ...(mom?[{n:"npc",who:"珀洛伊的妈妈",img:"ploy_mom_cry",t:"……是妈妈的女儿哦，两个都是"}]:[]),
   {n:"nar",t:"（珀洛伊留在诗里猜 · 名望 +5 · 与珀洛伊的羁绊 +8 · 珀洛伊的拳 +1 · 拳力 +1）"}];}
  if((V.stay??50)>=60){vecEnd(G,"kept");return [...head,
   {n:"nar",t:"第五回合，派琳总是比妹妹的动作早读半拍，铃声响了，裁判举起派琳的手"},
   {n:"nar",t:"派琳从播报员手上接过麦克风，全场安静了下来，因为大家都知道，这场比赛赌上了什么"},
   {n:"pailin",f:"sad",t:"是我赢了……不过，我不会带你走"},
   {n:"pailin",f:"sad",t:"每次你看向那间拳馆的角落，心率就会下降。我看你的数字看了十年以上，这样的下降，从来没有看过"},
   {n:"pailin",f:"happy",t:"从第二回合起，数字就告诉我了，你早就已经回答了，只是我不想听而已"},
   {n:"ploy",f:"sad",l:"fight",t:"……姐"},
   {n:"nar",t:"台下，爸爸按下秒表，没有看数字，就放回胸前的口袋"},
   ...(mom?[{n:"npc",who:"珀洛伊的妈妈",img:"ploy_mom_cry",t:"……是妈妈的女儿哦，两个都是"}]:[]),
   {n:"nar",t:"（珀洛伊留在诗里猜 · 名望 +2 · 与珀洛伊的羁绊 +6）"}];}
  if((V.stay??50)>=40&&!V.reTry)return vecAgain(G,head);
  vecEnd(G,"loan");return [...(V.reTry?[{n:"nar",t:"同一座拳台，一样满座的观众席，这次比赛前，拳馆没有一个人说话"}]:head),
   {n:"nar",t:"第五回合，派琳总是比妹妹的动作早读半拍，铃声响了，裁判举起派琳的手"},
   ...(V.reTry?[{n:"ploy",f:"sad",l:"fight",t:"第二次了……各位来拜托过我一次，再打一场。再多的话，我不会再要求了"}]:[]),
   {n:"ploy",f:"sad",l:"fight",t:"……因为约好了，一个赛季，我去去就回"},
   {n:"nar",t:"珀洛伊回头看向诗里猜的角落，对丹师傅笑了，那是已经决定好的人的笑容，不是在等谁来阻止的表情"},
   {n:"ploy",f:"sad",l:"fight",t:"孩子们就拜托了，跟他们说，高高的姐姐只是去看医生，不是不见了"},
   {n:"coach",t:"……去给医生看好，回来之后，跟我说说，那边的机器测得出什么"},
   {n:"nar",t:"（珀洛伊前往维克特拳馆 16周）"}];}

/* v1.91.254 (Man): lost in Korat, heart half here (stay 40–59) — the girls go to Pailin and ask for one more bout, same stakes */
function vecAgain(G,head){const V=G.vec;V.reTry=1;V.fin=null;V.finOn=0;V.finNext=absWeek(G)+2;
  const who=["kati","mali","rin","fah"].filter(id=>vg(G,id)),lead=who[0];
  return [...head,{n:"nar",t:"第五回合，派琳总是比妹妹的动作早读半拍，铃声响了，裁判举起派琳的手"},
   {n:"ploy",f:"sad",l:"fight",t:"……因为约好了"},
   {n:"nar",bg:"night",t:"晚上十一点，会场附近的饭店，派琳的房门前，好几个人站成一排"},
   ...(lead?[]:[{n:"coach",t:"我是自己来拜托的，一把年纪了，没什么好失去的"}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"再打一场！今天珀洛伊的膝盖不是最好的状态！派琳姐在数据上也看到了吧！"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"第四回合，珀洛伊姐的心率，每次看向我们的角落就会下降。如果你看到跟我一样的数字，就会知道，她还没有回答"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"pout",l:"casual",t:"茉莉没有数据～，只有第二十盘炒面……再打一场就好，拜托你了"}]),
   ...vgIf(G,"kati",[{n:"kati",f:"sad",l:"casual",t:"爷爷写过，我们家的大门没有门闩。珀洛伊姐可以走。不过，要走的话，我希望是在每个回合都自己回答过之后，而不是因为输了半拍"}]),
   {n:"nar",t:"派琳靠着门框，一个一个看着大家的脸，手腕上父亲的手表，走了将近一分钟"},
   {n:"pailin",f:"sad",t:"……你们是替珀洛伊来拜托的吗？"},
   {inject:G2=>lead?[{n:lead,l:"casual",f:"angry",t:"不是，珀洛伊姐不知道我们来了，我们是为了自己来拜托的"}]:[{n:"coach",t:"不，珀洛伊不知道我来，我是为了自己来拜托的"}]},
   {n:"pailin",f:"happy",t:"就再一场，同一座拳台，同样的条件，如果再输，没有第三次"},
   {n:"pailin",f:"sad",t:"……请告诉珀洛伊，我很羡慕她。我的房门前，从来没有人这样站过"},
   {n:"nar",t:"（在呵叻再战 · 近期派琳会寄来比赛日期）"}];}
function vecLapse(G){const V=G.vec;V.finOn=0;
  if((V.stay??50)>=50){vecEnd(G,"kept");return [{n:"nar",t:"年底，姐妹的比赛还没有实现。派琳寄来最后一个黑紫色信封，里面没有合约，只有一张纸"},
   {n:"pailin",f:"sad",t:"（信）一整年，我都在等你站上拳台，然后我发现，你每个星期，都已经回答了我。在你没有被任何人强迫，选择在那间拳馆早上五点起床的时候"},
   {n:"pailin",f:"happy",t:"（信）我不再问了。不过，我不会停止看着你"},{n:"nar",t:"（珀洛伊留在诗里猜 · 与珀洛伊的羁绊 +6）"}];}
  vecEnd(G,"loan");return [{n:"nar",t:"年底，姐妹的比赛还没有实现。珀洛伊提着一个包包，来到你面前"},
   {n:"ploy",f:"sad",l:"casual",t:"我去维克特试一个赛季。不是因为姐赢了，是因为，我还给不出自己的答案"},
   {n:"ploy",l:"casual",t:"如果我觉得不是那里，我会自己回来，不用来接我"},{n:"nar",t:"（珀洛伊前往维克特拳馆 16周）"}];}

function vecAfter(G){const V=G.vec;V.end2=1;V.end2Abs=absWeek(G);
  return [{n:"nar",t:"两个星期后，梅莎贴出维克特练习场前的新公告，派琳端正的字写着：“选手有权利停止检查、停止练习，并带走自己的数据”"},
   {n:"npc",who:"梅莎",t:"合约第九条，在大家面前撕掉了，名单上那十一个人，代表亲自打了电话给他们"},
   {n:"npc",who:"维嘉",t:"从现在起，奈特和我，也可以自己选比赛和休息的日子了……是珀洛伊姐回去之前，跟代表说的"},
   {n:"nar",t:"那天傍晚，派琳来到拳馆，和珀洛伊一起坐在大门前的长椅上，吃阿丹姨的考索面。膝盖的事，一句话都没有提起"},
   {n:"ploy",f:"happy",l:"casual",t:"姐，你一直都戴着爸的手表呢"},
   {n:"pailin",f:"happy",t:"搬到曼谷的时候，爸给我的，只说了一句话，“也帮妹妹计时吧”"},
   {n:"ploy",f:"sad",l:"casual",t:"……那句话，比爸一年跟我说的话还长"},
   {n:"nar",t:"派琳的手机在桌上震动，屏幕上是“赞助商”，今天第四次了，派琳把它翻过去盖住"},
   ...(V.fin==="L"?[{n:"ploy",f:"pout",l:"casual",t:"不准笑哦，在呵叻赢，是因为早读了半拍吧，明年我会讨回来"},{n:"pailin",f:"happy",t:"我等你，也带新的数据来吧"}]:[]),
   {n:"pailin",f:"angry",t:"明年，维克特也会来挑战诗里猜，每年都来，直到赢过全馆的人为止"},
   {n:"coach",t:"哈哈哈，拳馆有宿敌了啊，那，我们也得每年练得更勤才行了"}];}

function vecBack(G){const V=G.vec;V.end="back";V.endAbs=absWeek(G);V.end2=1;V.end2Abs=absWeek(G);V.stay=100;add(G,"ploy","bond",6);add(G,"ploy","trust",6);
  return [{n:"nar",t:"星期一早上，珀洛伊背着同一个包包，在市场前的站牌下了长途巴士，左膝上，贴着维克特的紫色胶带"},
   {n:"ploy",f:"happy",l:"casual",t:"膝盖，真的好多了哦，那三度，原来可以矫正，派琳姐没有说谎"},
   {n:"ploy",l:"casual",t:"在那边，什么都能测，心率、膝盖的角度、睡眠时间……可是，想不想起床练习，测不出来，因为没有那一栏可以填"},
   {n:"ploy",f:"flustered",l:"casual",t:"姐亲自开车送我到客运站，说“回你的家去吧”……她说的，是家"},
   {n:"npc",who:"练习生小朋友",show:[{id:"ploy",l:"casual",f:"happy"}],t:"高高的姐姐回来了——！！"},
   {n:"nar",t:"（珀洛伊回到诗里猜 · 与珀洛伊的羁绊 +6）"},
   {n:"nar",t:"同一个星期，维克特练习场前的新公告，登在梅莎的专页上，“选手有权利停止检查、停止练习，并带走自己的数据”"},
   {n:"pailin",f:"angry",t:"（信息）明年，维克特也会去挑战诗里猜，每年都去。请转告妹妹，不管在拳台里还是拳台外，我一定会赢"}];}

/* ---------- v1.91.253 (Man): the girls try to keep Ploy — five scenes where the camp talks to her and to each other ---------- */
const vg=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const vgN=G=>["kati","mali","rin","fah"].filter(id=>vg(G,id)).length;
const vgIf=(G,id,arr)=>vg(G,id)?arr:[];
EVENTS.push(
 /* the secret meeting at 1 a.m. (week 8) */
 {id:"vec_girls",pri:3,look:"casual",bg:"kitchen",when:G=>vecOn(G)&&vecGap(G,"vec_ch1",8)&&vgN(G)>=2&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"半夜一点，食堂的灯还亮着，桌上的大纸上，用马克笔写着“作战：让珀洛伊姐留下来”"},
  {inject:G=>[...vgIf(G,"kati",[{n:"kati",f:"surprised",l:"casual",t:"你来得正好，我们在开秘密会议，不可以告诉珀洛伊姐哦"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"能测量的部分，维克特的条件全部都赢，医生、仪器、钱，我都数过了……我们只能在测不出来的地方决胜负"}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"什么测不出来的地方啊！跟派琳下战书就好啦！打赢就结束了！"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"茉莉觉得从吃的下手比较好～，呵叻炒面！茉莉要打电话问珀洛伊姐的妈妈怎么做～"}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"我每天早上约珀洛伊姐去跑步，不戴手表"}])]},
  {n:"nar",t:"食堂的门开了，穿着睡衣的珀洛伊，拿着水杯站在那里"},
  {n:"ploy",f:"surprised",l:"casual",t:"……什么作战？"},
  {inject:G=>vg(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"没什么！是拳馆的菜单会议！"}]:[{n:"mali",f:"flustered",l:"casual",t:"是菜单会议哦～"}]},
  {n:"nar",t:"珀洛伊走过来读那张纸，手指停在第四点"},
  {n:"ploy",l:"casual",t:"“四、珀洛伊姐一天最多只能打开紫色文件夹一小时”……谁写的？"},
  {inject:G=>vg(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"是我，我已经给你一个小时了"}]:[]},
  {n:"ploy",f:"sad",l:"casual",t:"大家半夜一点，在规划我的人生啊，就像我的家人一直以来做的那样"},
  {n:"nar",t:"食堂安静了下来，大家都看着你",choice:[
   {t:"“真的，只是菜单会议”",then:vecThen(-4,[{n:"ploy",f:"pout",l:"casual",t:"整间拳馆的人，都不会说谎呢"},{n:"nar",t:"珀洛伊放下杯子，走了出去"},
     {inject:G=>vg(G,"fah")?[{n:"fah",f:"sad",l:"casual",t:"……作战，从第一点就失败了"}]:[]}])},
   {t:"“大家自己跟她说比较好”",then:vecThen(4,[{inject:G=>[
     ...vgIf(G,"kati",[{n:"kati",f:"happy",l:"casual",t:"把我的比赛影片全部看过的，珀洛伊姐是第一个，从我们还是对手的时候开始"}]),
     ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"茉莉输了在哭的时候，珀洛伊姐没有安慰茉莉，只是坐在旁边，一直到茉莉不哭了……茉莉喜欢那样"}]),
     ...vgIf(G,"rin",[{n:"rin",f:"sad",l:"casual",t:"我为什么连再见都没说就离开黄金虎，你一次都没有问过，我还欠你一个解释"}]),
     ...vgIf(G,"fah",[{n:"fah",f:"sad",l:"casual",t:"珀洛伊不在的话，谁来阻止珐啊"}]),
     {n:"ploy",f:"flustered",l:"casual",t:"……你们，真是的"}]}])},
   {t:"“嗯，我们真的在订作战计划，因为害怕失去珀洛伊”",then:vecThen(6,[{n:"ploy",f:"surprised",l:"casual",t:"……害怕，失去我？"},
     {n:"nar",t:"珀洛伊坐下来，用马克笔划掉第四点，在底下加上第五点，“先问珀洛伊”"},
     {inject:G=>vg(G,"mali")?[{n:"ploy",f:"happy",l:"casual",t:"还有，茉莉，我妈的炒面糖放很多，电话里问到的做法不能信，她每次都说得比真的少"},{n:"mali",f:"happy",l:"casual",t:"茉莉记下来了～"}]:[{n:"ploy",f:"happy",l:"casual",t:"谢谢你们……不过，第四点我不会遵守哦"}]}])}]}]},

 /* Rin's black notebook (week 16) */
 {id:"vec_rin",pri:3,look:"casual",bg:"dorm_room",when:G=>vecOn(G)&&vecGap(G,"vec_lab",16)&&vg(G,"rin")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"琳把珀洛伊和你叫到房间，桌上有平常那本黑色笔记本，和开着图表的电脑"},
  {n:"rin",l:"casual",t:"从珀洛伊姐来这里的那天起，我每天都在写膝盖的事，是你每天早上跟丹师傅说的疼痛数字，从一到十"},
  {n:"rin",l:"casual",t:"维克特的仪器能测膝盖的角度，我能测的，只有珀洛伊姐亲口说的数字……不过，请看这个"},
  {n:"nar",t:"一条线，一整年上上下下。最低的，是珀洛伊教小学生的那个星期，最高的，却不是练习最辛苦的那个星期"},
  {n:"rin",f:"sad",l:"casual",t:"这一年膝盖最痛的，是爸爸来的那个星期"},
  {n:"ploy",f:"surprised",l:"casual",t:"……你连这个都写下来了？"},
  {n:"rin",f:"flustered",l:"casual",t:"在黄金虎的时候，我只写老板想知道的事，什么都没说就离开，是因为不知道该怎么解释"},
  {n:"rin",l:"casual",t:"这次，我想写珀洛伊姐应该知道的事。维克特的数据比较优秀，我承认，不过我的数据，有那边没有的一栏"},
  {n:"nar",t:"这个档案怎么办？",choice:[
   {t:"拿去给派琳看，告诉她我们拳馆也有数据",then:vecThen(-4,[{n:"ploy",f:"sad",l:"casual",t:"不要再有更多人，拿我的膝盖来比输赢了"},
     {n:"rin",f:"sad",l:"casual",t:"……对不起，这不是为了赢过谁才做的"}])},
   {t:"请琳也传一份给派琳",fx:G=>{add(G,"rin","trust",3);G.vec.rinFile=1;},then:vecThen(5,[{n:"ploy",l:"casual",t:"……传给她吧，姐喜欢读自己没有的数据"},
     {n:"rin",f:"happy",l:"casual",t:"我会附上脚注和出处，维克特的代表应该会高兴"}])},
   {t:"让珀洛伊自己留着",fx:G=>add(G,"rin","bond",2),then:vecThen(4,[{n:"nar",t:"琳把那一页撕下来交给她，珀洛伊折成四折，收进胸前的口袋"},
     {n:"ploy",f:"happy",l:"casual",t:"……你还欠我一个解释，琳，等你能说的那天再说吧，我哪里都不去……至少，今晚不去"}])}]}]},

 /* Fah hears about the cheque (two weeks after it) */
 {id:"vec_fah",pri:4,look:"casual",bg:"rooftop",when:G=>vecOn(G)&&vecGap(G,"vec_offer",23)&&vg(G,"fah")&&!isAway(G,"ploy"),steps:[
  {inject:G=>G.vec.hes?[{n:"nar",bg:"camp",t:"经理室的门猛地打开，撞上了墙，珐喘着气站在那里"},
    {n:"fah",f:"angry",l:"casual",t:"你盯着支票看了多久啊！珀洛伊都看到了！茉莉说，珀洛伊在屋顶坐了一整晚！"},
    {n:"fah",f:"angry",l:"casual",t:"会卖珀洛伊的拳馆，是不是也会把珐卖掉！？"},
    {n:"nar",t:"珐转过身，冲上了往屋顶的楼梯"}]
   :[{n:"nar",bg:"camp",t:"吃饭的时候，茉莉把三十万支票的事悄悄告诉珐，珐放下汤匙，饭还没吃完就上屋顶去了"}]},
  {n:"nar",bg:"rooftop",t:"练习场的屋顶，珀洛伊坐在老位子上，珐没有问一声，就重重地在她旁边坐下"},
  {n:"fah",f:"angry",l:"casual",t:"重要的人，全部都会不见，妈妈在暴风雨的晚上不见了，爸爸也不见了，猜爷爷也是……然后这次，连你也是"},
  {n:"ploy",f:"sad",l:"casual",t:"我还没有去哪里，珐"},
  {n:"fah",f:"sad",l:"casual",t:"可是，你也没有说你不去啊！"},
  {n:"ploy",f:"sad",l:"casual",t:"……我不能约定，因为约好了却做不到，比不约定还过分"},
  {n:"fah",f:"sad",l:"casual",t:"那，只要约定一件事，要走的时候，第一个告诉珐，不准在珐睡着的时候走"},
  {n:"ploy",l:"casual",t:"……我答应你"},
  {n:"nar",t:"你刚好爬上屋顶，两个人看向你",choice:[
   {t:"“谁都不会去哪里的，珐”",then:vecThen(-5,[{n:"ploy",f:"sad",l:"casual",t:"不要替我做约定"},{n:"fah",f:"sad",l:"casual",t:"……大人都这样说，然后，每次都不见"}])},
   {t:"“珐，你怎么想的，老实跟珀洛伊说吧”",fx:G=>add(G,"fah","trust",4),then:vecThen(5,[{n:"fah",f:"flustered",l:"casual",t:"……珐不想要你走啦！这样满意了吧！？"},
     {n:"nar",t:"珀洛伊红着眼睛笑了，把珐的头拉过来，靠在自己的肩膀上"},{n:"ploy",f:"happy",l:"casual",t:"全镇的人都听到了吧"}])},
   {t:"坐到两个人旁边，什么都不说",fx:G=>add(G,"fah","bond",2),then:vecThen(3,[{n:"nar",t:"三个人看着清迈街上的灯火，风渐渐变冷，珐先靠着珀洛伊的肩膀睡着了"},
     {n:"ploy",l:"casual",t:"（小声）……今晚我绝对不走，因为珐在睡觉"}])}]},
  {inject:G=>vg(G,"mali")?[{n:"nar",t:"楼梯传来脚步声，茉莉拿着一盘呵叻炒面，探出头来"},{n:"mali",f:"happy",l:"casual",t:"已经是第十二盘了～，请帮茉莉试吃～"},
    {n:"ploy",f:"happy",l:"casual",t:"……太甜"},{n:"ploy",f:"sad",l:"casual",t:"跟我妈的一模一样"}]:[]}]},

 /* Kati and Grandpa Chai's letter (week 31) */
 {id:"vec_kati",pri:3,look:"casual",bg:"river_dawn",when:G=>vecOn(G)&&vecGap(G,"vec_mom",31)&&vg(G,"kati")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"早上五点，卡蒂在屏河边的跑步路线等着，手腕上没有手表"},
  {n:"kati",l:"casual",t:"珀洛伊姐，今天请让我一起跑，还有，跑完之后……我想请你教我“甩水牛拳”"},
  {n:"ploy",f:"surprised",l:"casual",t:"怎么突然"},
  {n:"kati",f:"sad",l:"casual",t:"因为就算珀洛伊姐走了，我也希望那一拳，留在这间拳馆"},
  {n:"nar",t:"两个人一直跑到太阳升起，然后珀洛伊拿起卡蒂的手，把关节一个一个，慢慢地、耐心地调整。珀洛伊自己，从来没有被这样教过"},
  {n:"kati",l:"casual",t:G=>G.flags&&G.flags.glPloy?"我从爷爷的箱子里，带来了信的副本，是珀洛伊姐十五岁的时候，爷爷寄给你的信":"昨天翻爷爷的抽屉，找到了珀洛伊姐十五岁时寄的那封信的副本"},
  {n:"kati",f:"sad",l:"casual",t:"爷爷在最后一行写着，“这间拳馆的大门没有门闩，随时可以来，随时可以走”"},
  {n:"ploy",f:"sad",l:"casual",t:"……那一行，我记得，正本还在我的包包里，我读了十年以上"},
  {n:"ploy",f:"sad",l:"casual",t:"我家里，没有一扇门是没有门闩的"},
  {n:"nar",t:"要怎么做？",choice:[
   {t:"拿着手靶进去，帮珀洛伊教卡蒂",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:vecThen(4,[{n:"nar",t:"卡蒂的第一拳，整个人都甩了出去，到第十拳，手靶的声音，响到连树上的鸟都飞了起来"},
     {n:"ploy",f:"happy",l:"casual",t:"……合格，爷爷一定在某个地方笑着吧"}])},
   {t:"远远看着，让她们两个人独处",then:vecThen(3,[{n:"nar",t:"从这里只听得到，一直到七点，手靶声和笑声，轮流响着"}])}]}]},

 /* the dressing room in Korat (the day before the bout) */
 {id:"vec_eve",pri:6,look:"casual",bg:"backstage",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&V.fin==null&&!!V.finWk&&G.week>=V.finWk-1&&G.bookings.some(b=>b.vc==="fin");},steps:[
  {n:"nar",t:"呵叻会场的休息室，吊扇慢慢转着，泰拳药油的味道飘满整个房间"},
  {inject:G=>[...vgIf(G,"fah",[{n:"fah",f:"happy",l:"casual",t:"珀洛伊！看珐的布条！“高高的姐姐 清迈—呵叻”！珐写了一整个晚上才写好的！"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"糯米饭和烤鸡～，只能吃一半哦，剩下的一半，比赛之后再吃"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:G.vec.rinFile?"昨晚，维克特的代表回信了，只有一句“谢谢”……第三回合，派琳姐长长吐气的时候，左踢就会来":"第三回合，派琳姐长长吐气的时候，左踢就会来，我看了一整个星期以前的影片"}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"手靶我来拿，珀洛伊姐的甩拳，我已经接得住了"}])]},
  {n:"nar",t:"门开了，珀洛伊的爸爸站在那里，大家像约好的一样站起来，一个一个走出房间"},
  {n:"nar",t:"爸爸拿起缠手带，珀洛伊什么都没说，伸出了手"},
  {n:"nar",t:"爸爸慢慢地，一圈一圈缠着，跟十岁的时候一样的方法，指关节要紧，手腕要松"},
  {n:"ploy",f:"sad",l:"casual",t:"……今天，不要说时间哦，爸"},
  {n:"npc",who:"珀洛伊的父亲",t:"从你十五岁起，爸就没有看过数字了"},
  {n:"npc",who:"珀洛伊的父亲",img:"pailin_dad_soft",t:"只是按下去而已，让你听到，爸还在看着"},
  {n:"nar",t:"爸爸在缠好的手背上拍了两下，走了出去，珀洛伊静静地坐了好久，直到你敲门",choice:[
   {t:"“准备好了吗？”",then:vecThen(2,[{n:"ploy",l:"fight",t:"……好了，走吧，去回答姐姐"}])},
   {t:"走进去静静坐在旁边，等珀洛伊自己站起来",then:vecThen(3,[{n:"nar",t:"两分钟后，珀洛伊站起来，用爸爸帮她缠好的手背擦了擦眼睛"},{n:"ploy",l:"fight",t:"走吧，我角落的人"}])}]}]},

 /* the rematch a year later (only after a loss in Korat) */
 {id:"vec_rematch",pri:3,look:"casual",bg:"camp",when:G=>{const V=G.vec;return vecNew(G)&&V.fin==="L"&&!!V.end2&&!V.reBook&&absWeek(G)>=(V.end2Abs||0)+20&&G.week<=40&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin;},steps:[
  {n:"nar",t:"是到现在为止最薄的黑紫色信封，里面只有一张纸，没有预测单"},
  {n:"pailin",f:"happy",t:"（信）这场比赛我没有预测，因为这次，我想和你一起知道结果"},
  {n:"ploy",f:"happy",l:"casual",t:"已经没有赌什么了，这次，只是讨回来而已"},
  {choice:[{t:"接受再战：珀洛伊 对 派琳",fx:G2=>{const wk=vecBook(G2,"ploy","pailin","re");if(wk)G2.vec.reBook=1;else delete G2.seen.vec_rematch;},then:[{n:"nar",t:`（姐妹的雪耻战 · 六周内）`},
     ...[{inject:G2=>vg(G2,"fah")?[{n:"fah",f:"happy",l:"casual",t:"那条布条，还在哦！珐收在床底下了！"}]:[]}]]},
   {t:"今年先不要",fx:G2=>{G2.vec.reBook=1;},then:[{n:"ploy",f:"pout",l:"casual",t:"……知道了，不过，我会一边练习一边等"}]}]}]},

 /* letters home while Ploy is at Vector */
 ...[[4,"来这里的第一个星期，每天早上，眼睛都还没完全睁开，就被量心率。姐说的那间最边上的房间，非常安静，安静到睡不着","fah","跟珀洛伊说！我们这边也没有人睡得着！珐每天晚上都在看守大门！"],
   [9,"手术做完了，膝盖真的好多了，这里的医生技术很好，大家也很亲切……今天维嘉问我，在清迈的时候，早上五点是跟谁一起跑。我没办法回答，因为喉咙很干","kati","我每天早上都在跑，没有戴手表，这样珀洛伊姐回来的时候，就可以一起跑"],
   [13,"复健快结束了，姐不再问我要不要续约了。昨晚她改问，“那间拳馆是谁做饭？”，我回答得太长，被姐笑了","mali","茉莉做好炒面等你～，第二十盘了，甜度也刚刚好哦"]]
  .map(([wk,msg,who,reply],k)=>({id:"vec_loan"+k,pri:2,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&isAway(G,"ploy")&&absWeek(G)>=(G.vec.endAbs||0)+wk,steps:[
   {n:"nar",t:"拳馆的群组里，收到珀洛伊的信息"},{n:"ploy",show:[],l:"casual",t:"（信息） "+msg},
   {inject:G=>vg(G,who)?[{n:who,l:"casual",f:"happy",t:reply}]:[{n:"coach",t:"回她吧，跟她说，床还空着"}]}]}))
);
