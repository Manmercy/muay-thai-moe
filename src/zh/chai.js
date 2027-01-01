/* v1.91.602 (Man, 30 Dec 2026, 18:56–18:59): Grandpa Chai becomes a person of his own — a famous camp and a man who hid behind a broom, the soldier he carried
   on a bicycle, the year he sent everybody away, the wife whose name comes first, the girl no camp would take, and the son who only wanted a father who asked.
   Ten short scenes from year 1 to year 4, told by things and by other people (never by Kati missing him), five weeks apart at least.
   The canon behind them: project doc claude/character-bible-update-2026-12-30.md, part 1. Two threads are left open on purpose:
   the boy with the iced coffee is Arun of Yaksha (Arc 5), the girl of the postcards coaches the national team (Arc 6) — nobody says their names here. */
const chAt=(G,prev,gap,at)=>!G.casual&&absWeek(G)>=at&&(!prev||!!(G.seenAbs&&G.seenAbs[prev]!=null&&gameWeek(G)>=G.seenAbs[prev]+gap));
const chAll=n=>G=>{for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+n);};
const chDad=(t,s)=>({n:"npc",who:"爸爸",img:s?"medad_soft":"medad",show:[],t}); /* v1.91.630: he has a face from the morning he comes himself; on the phone he stays a voice */
const chWho=(G,ids)=>ids.find(id=>mgIn(G,id));
EVENTS.push(
 /* 1 · the soldier under the banana trees */
 {id:"ch_scar",pri:2,look:"casual",bg:"camp_night",when:G=>chAt(G,null,0,20),steps:[
  {n:"nar",t:"从下午就要下雨的样子。丹师傅坐在拳馆门口的灯下揉着大腿，裤管卷起，露出一个圆圆的、很旧的伤疤"},
  {n:"coach",t:"今晚有大雨，我这条腿比气象局还准",choice:[
   {t:"“那个伤疤是在哪个拳台留下的”",then:[{n:"coach",t:"不是拳台……就在县城后面那座山上"}]},
   {t:"“要不要去看医生”",then:[{n:"coach",t:"缝这个伤口的医生早就退休了"}]}]},
  {n:"coach",t:"四十年前我还是个兵，部队被派来抓在山路上抢车的强盗。交火那晚，我腿上中了一枪，滚下山坡，正好停在我们拳馆后面的芭蕉丛里"},
  {n:"coach",t:"有条狗一直叫个不停，然后一个男人提着灯走了出来……就是你爷爷"},
  {n:"coach",t:"强盗追到围篱外，他挡在门口说：“里面睡着二十个拳手，谁想叫醒他们，请便。”"},
  {n:"coach",t:"他们互相看了看，就退回去了"},
  {n:"coach",t:"那时候整间拳馆只有一个拳手，就是他自己"},
  {n:"coach",t:"他用脚踏车载我去医院，十二公里，摔了两次。就是停在仓库里的那辆"},
  {n:"coach",t:"医生说这条腿不会跟以前一样了。你爷爷说“那就换个用法”，然后举起了脚靶……我这辈子的第一脚，是为了重新学走路"},
  {n:"coach",t:"退伍以后，我坐火车回了家，然后又坐火车回到这里"},
  {n:"nar",t:"他没有说为什么"},
  {n:"coach",t:"我问他要怎么还这份恩情，他说“先吃饭”……四十年了，我这顿饭还没吃完"},
  {n:"nar",t:"第一滴雨正好落在铁皮屋顶上"}]},

 /* 2 · whose name comes first */
 {id:"ch_name",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_scar",8,30)&&mgIn(G,"kati"),steps:[
  {inject:G=>{const r=mgIn(G,"rin");return [
   {n:"nar",t:r?"琳去县公所申请拳馆登记的副本，带回一张发黄的纸，还有皱着的眉头":"你去县公所申请拳馆登记的副本，拿回一张发黄的纸"},
   r?{n:"rin",f:"surprised",l:"casual",t:"馆主那一栏，不是猜爷爷的名字"}:{n:"nar",t:"馆主那一栏，不是猜爷爷的名字"}];}},
  {n:"nar",t:"那一栏写着“诗里女士”，字大得都超出了格子"},
  {n:"coach",t:"就是你奶奶啊。拳台的围绳、第一个沙袋，全是她卖芒果糯米饭的钱买的"},
  {n:"kati",f:"surprised",l:"casual",t:"诗里，和猜……诗里猜拳馆！我住了十三年，一直只叫奶奶，从来没发现！"},
  {n:"coach",t:"你爷爷想取名“百战百胜拳馆”，你奶奶只问了一句：“谁的钱？”"},
  {n:"coach",t:"走遍四个地区从没向谁退过一步的人，只向一个卖糯米饭的退了"},
  {n:"coach",t:"他们就是在拳台边认识的。那天你爷爷输了，没钱吃饭，你奶奶递给他一份芒果糯米饭，说：“先欠着，赢了再来还。”"},
  {n:"coach",t:"隔年他赢了，就把你奶奶叫上拳台中央，当着全场观众的面还债……用戒指还"},
  {n:"nar",t:"大家同时转头看供架上两个人的合照",choice:[
   {t:"“原来真正的馆主是奶奶”",fx:chAll(3),then:[{n:"coach",t:"对，你爷爷只是优秀员工"}]},
   {t:"“去买芒果糯米饭供奶奶吧”",fx:G=>{chAll(3)(G);add(G,"kati","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"我去买！……可以顺便买活人的份吗？"}]}]},
  {n:"nar",t:"那天傍晚，供架上放着两份芒果糯米饭，奶奶那份比较大"}]},

 /* 3 · a famous camp with an empty shelf */
 {id:"ch_fame",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_name",8,42),steps:[
  {n:"nar",show:[{id:"npc:reporter"}],t:"一个背着胶片相机的老人走进拳馆，说自己以前是拳击报的记者"},
  {n:"npc",who:"老记者",t:"我想拍一下奖杯柜，上次来的时候，馆主不让我拍"},
  {n:"nar",t:"他摊开一张旧剪报，头条大字写着“诗里猜，没人想对上的拳馆”，照片里的拳手站了整整三排"},
  {inject:G=>{const w=chWho(G,["mali","fah","rin","kati"]);return w==="mali"?[{n:"mali",f:"surprised",l:"casual",t:"三排耶～那要怎么睡啊"}]:w==="fah"?[{n:"fah",f:"surprised",l:"casual",t:"三排！我们拳馆以前比黄金虎还大吗！"}]:w==="rin"?[{n:"rin",f:"surprised",l:"casual",t:"四十二个人……我数了两遍"}]:w?[{n:"kati",f:"surprised",l:"casual",t:"三排！爷爷从来没跟我说过"}]:[];}},
  {n:"npc",who:"老记者",t:"那时候，在对阵单上看到诗里猜的名字，有一半人会退赛。从这扇门走出去的冠军有十几个"},
  {n:"npc",who:"老记者",t:"他年轻时拿资助出国比赛，一年好几趟。每个流派都有朋友，柔道、中国功夫、拳击。跟那个年代的名人，也几乎都有合照"},
  {n:"coach",t:"那些照片都在楼梯下的箱子里，他拿来垫桌脚"},
  {n:"nar",t:"大叔转头看爷爷的旧柜子，里面只有一座运动会的奖杯"},
  {n:"coach",t:"谁拿了冠军，他就叫谁把奖杯带回家给妈妈，说“替你洗拳裤的人，家里才该摆着它”"},
  {n:"npc",who:"老记者",t:"我来采访那天，有个腋下破了洞的人在扫院子。我问馆主在不在，他说不在，然后递给我另一把扫帚"},
  {n:"npc",who:"老记者",t:"我扫了半个院子，才发现自己在跟谁说话"},
  {n:"coach",t:"有人送过他一辆轿车，他卖了买了四十副拳套，自己照样骑脚踏车",choice:[
   {t:"“这张剪报可以留在拳馆吗”",fx:chAll(3),then:[{n:"npc",who:"老记者",t:"拿去吧，它本来就该在这里"}]},
   {t:"“要不要也拍一张现在的拳馆，放在一起”",fx:chAll(3),then:[{n:"npc",who:"老记者",t:"好啊！……站一排就够了，这一届看起来比那一届还凶"}]}]},
  {n:"nar",t:"临走前，大叔拿起门边的扫帚，把当年没扫完的那半个院子扫完了"}]},

 /* 4 · the year he sent everybody away */
 {id:"ch_drive",pri:2,look:"casual",bg:"camp_night",when:G=>chAt(G,"ch_fame",8,57),steps:[
  {n:"nar",t:"夜深了，丹师傅还站在告示板旁那张旧剪报前，用手指一排一排数着照片里的人头"},
  {n:"nar",t:"要问什么？",choice:[
   {t:"“这些人都去哪里了”",then:[{n:"coach",t:"全被你爷爷赶走了"}]},
   {t:"“在想谁”",then:[{n:"coach",t:"三排都想……全被你爷爷赶走了"}]}]},
  {n:"coach",t:"二十多年前，医生说他得了癌症。他怕自己走了，孩子们没地方去，就一个一个带着去托付"},
  {n:"coach",t:"哪间饭菜好，哪间师傅不打孩子，他每一间都亲自去坐着看。明明自己还病着"},
  {n:"nar",t:"丹师傅的手指停在第一排中间的一个男孩身上"},
  {n:"coach",t:"这小子最强，所以第一个被赶。他不肯走，在门口坐了一整夜。你爷爷在他旁边放了一杯冰黑咖啡，说：“这里对你来说太小了。”"},
  {n:"nar",t:"你问他现在在哪里"},
  {n:"coach",t:"比你爷爷想的远多了……哪天他敢回来了，你自己问他"},
  {n:"coach",t:"孩子们都走了，他就爬上梯子要把招牌拆下来，打算关馆。你奶奶拿着锤子走了出来"},
  {n:"coach",t:"“这招牌我的名字排前面，我还没答应。”……说完她自己把它钉了回去，钉歪了，没有人敢说"},
  {n:"coach",t:"然后他就好了，医生到现在都想不通，又活了将近二十年"},
  {n:"coach",t:"后来复发了，他又把孩子们赶了一遍，这次有一个怎么赶都不走"},
  {inject:G=>mgIn(G,"kati")?[{n:"nar",t:"练习场传来沙袋的声音，都晚上十点了，卡蒂还不肯停"},{n:"coach",t:"卡蒂！睡觉！"}]:[{n:"nar",t:"你不用问是谁"}]},
  {n:"nar",t:"第二天早上你走出去看拳馆的招牌，真的有一点往左歪"}]},

 /* 5 · the girl of the postcards */
 {id:"ch_girl",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_drive",8,68),steps:[
  {n:"nar",t:"邮差递来一张明信片，上面是国外的一座体育场，背面只写着“还没放弃”，没有寄件人的名字"},
  {n:"coach",t:"倔丫头……一年一张，从来没断过"},
  {n:"nar",t:"丹师傅打开抽屉，里面还有厚厚一叠明信片，每一张都是同一句话"},
  {n:"coach",t:"差点关馆之后没多久，你爷爷去市场，听见旁边那间拳馆哄堂大笑。一个十一岁的女孩站在中间，说她想打拳"},
  {n:"coach",t:"那是她当天去的第四间。第一间赶她走，第二间叫她去洗碗，第三间问她父母是怎么教的"},
  {n:"coach",t:"第四间把一副破拳套扔在地上，说那么想要就弯腰去捡"},
  {n:"coach",t:"你爷爷走进去，自己弯腰捡起那副拳套，拍掉灰，当着所有人的面蹲下来替她绑好"},
  {n:"coach",t:"然后他对那个馆主说：“明年，派你们的人来跟这孩子打。”"},
  {inject:G=>{const w=chWho(G,["fah","mali","kati","ploy","rin"]),T={fah:["surprised","赢了吗！赢了对吧！"],mali:["surprised","赢了吗！"],kati:["surprised","赢了吗，师傅！"],ploy:["surprised","……那赢了吗"],rin:["surprised","结果怎么样了"]};return w?[{n:w,f:T[w][0],l:"casual",t:T[w][1]}]:[{n:"nar",t:"你问她赢了没有"}];}},
  {n:"coach",t:"输了，第二年又输……第三年，是他们的人弯腰捡自己的牙套回家"},
  {n:"coach",t:"从那以后，没有拳馆肯收的女孩都知道该走进哪扇门",choice:[
   {t:"“她现在在哪里”",fx:chAll(3),then:[{n:"coach",t:"从来不说，只说还没放弃……这样也就够了吧"}]},
   {t:"把明信片贴在告示板旁边",fx:chAll(3),then:[{n:"coach",t:"再高一点……那个倔丫头不喜欢被人从头顶看过去"}]}]},
  {n:"nar",t:"那天傍晚，“还没放弃”下面有人用铅笔加了“我也是”，每一行的笔迹都不一样"}]},

 /* 6 · the second line of the book */
 {id:"ch_dad1",pri:2,look:"casual",bg:"gym_night",when:G=>chAt(G,"ch_girl",8,80),steps:[
  {n:"nar",t:"你翻开红色的门生名册第一页，第一行写着“汶玛小姐”，括号里写着“位子留着，人还没来”"},
  {n:"nar",t:"第二行被红笔划掉了，但还看得出来，那是你爸爸的名字"},
  {n:"coach",t:"……还是被你找到了"},
  {n:"coach",t:"你爷爷给儿子取名“查纳”，就是“赢”的意思。十四岁就让他戴上拳套，从没问过一句他想不想打"},
  {n:"nar",t:"要问什么？",choice:[
   {t:"“爸爸打得好吗”",then:[{n:"coach",t:"比我还强，十一场赢九场……每一场都讨厌"}]},
   {t:"“爸爸从来没说过”",then:[{n:"coach",t:"还在痛的事，人是不太会说的"}]}]},
  {n:"coach",t:"升学考试那天早上，你爷爷偏偏替他接了一场比赛，也没看日历。你爸第二回合就扭了膝盖，咬着牙打赢了……考试却没赶上"},
  {n:"coach",t:"那天晚上两个人吵得整个拳馆都听得见。你爸说：“泰拳不能当饭吃啊，爸。”你爷爷说：“可是它能让人不用低头。”"},
  {n:"coach",t:"两个人都没说错……所以谁也不肯让谁"},
  {n:"nar",t:"爸爸当晚划掉自己的名字，搭凌晨五点的巴士走了"},
  {n:"nar",t:"封面内侧鼓鼓的，里面夹着一个信封，是爷爷的字，写给爸爸，没有贴邮票"},
  {n:"coach",t:"这封信我从没见过",choice:[
   {t:"贴上邮票，不拆开，直接寄去曼谷",then:[{n:"coach",t:"这样好。……都三十多年了，再晚两天也没关系"}]},
   {t:"先打电话告诉爸爸",then:[{n:"nar",show:[],t:"你只说找到了爷爷的信，电话那头沉默了很久"},mgF("……不用看，寄过来"),{n:"nar",t:"你贴上邮票，当晚就走去投进了邮筒"}]}]}]},

 /* 7 · the pawnshop */
 {id:"ch_dad2",pri:3,look:"casual",bg:"night",when:G=>chAt(G,"ch_dad1",4,84)&&absWeek(G)>=(G.flags.mgCallAbs||0)+3,steps:[
  {fx:G=>{G.flags.mgCallAbs=absWeek(G);}},
  {n:"nar",show:[],t:"凌晨一点，手机震动，屏幕上写着“爸爸”，这次旁边没有妈妈的声音"},
  mgF("……我看了"),
  mgF("你爷爷跟我道歉了，三行，写错两个字"),
  mgF("丹师傅大概讲过一边了，另一边让我来讲"),
  mgF("那时候我们家要养十五个拳手，每到月底，你奶奶就拿项链去当铺，我负责撑伞"),
  mgF("我不是讨厌泰拳，我讨厌的是当铺"),
  mgF("拳馆出名以后，我打电话问他赚了多少。他笑了，说又多了八个孩子"),
  mgF("河边那块地，我们家本来有三块。一块他过户给朋友去还债，另一块卖了，给别人的孩子付手术费"),
  mgF("我问他为什么不留点给自己的儿孙，他说“我的儿孙有饭吃了”"),
  mgF("他第一次得癌症那年，我说治疗费我来出，只求他一件事，把拳馆关了……他差点就答应了，要不是你奶奶拦着"),
  {n:"nar",show:[],t:"要问爸爸什么？",choice:[
   {t:"“那你付了吗”",then:[mgF("……付了啊，那是我爸。别说出去，收据上我让人家写“不愿具名者”")]},
   {t:"“所以你才不让我再来这里吗”",then:[mgF("最后那年暑假我去接你，看见爷爷在教你缠手，你笑得好开心……我怕了")]}]},
  mgF("还有一件事。爷爷把拳馆托给你的那封信，不是寄晚了，是我收着，收了两年"),
  {n:"nar",show:[],t:"电话那头很安静，只听得见风扇的声音",choice:[
   {t:"“为什么不告诉我”",then:[mgF("说了，你就会去")]},
   {t:"“那为什么又肯拿出来”",then:[mgF("那本来就是你的")]}]},
  mgF("那阵子你每天十点才回家，站在冰箱前吃饭，那张脸跟我当年坐凌晨五点那班巴士时一模一样"),
  mgF("所以我自己把信投进了家门口的信箱，凌晨五点。然后回来装睡"),
  mgF("……很晚了，这个月的账记了吗"),
  {n:"nar",show:[],t:"你是会计，你知道那句话是什么意思"}]},

 /* 9 (v1.91.603, Man 19:21): his friends were everywhere and the funeral was told to nobody — the people who find out late. The one from Tokyo is the first of those who come back in Arc 5 */
 {id:"ch_late",pri:2,look:"casual",bg:"camp_day",when:G=>chAt(G,"ch_dad2",8,100),steps:[
  {n:"nar",show:[{id:"npc:tokyo"}],t:"一位外国老人站在拳馆门口，背挺得像尺子一样直，双手捧着一盒用布包着的点心"},
  {n:"npc",who:"外国老人",t:"……猜"},
  {n:"nar",t:"他递来一张旧照片，两个年轻人仰面躺在柔道垫上，笑得牙齿全露了出来"},
  {n:"coach",t:"……那是猜哥，他在国外打拳的时候"},
  {n:"nar",t:"丹师傅指了指供架。老人走到爷爷的照片前，站了很久，才慢慢放下那盒点心"},
  {n:"npc",who:"阿丹姨",t:"他只交代了我一个人，念经三晚就好，棺材用普通的，谁都别通知……他说“人家还得花车费赶来”"},
  {n:"coach",t:"刚知道消息的人都是这样来的，他是今年第四个了"},
  {n:"npc",who:"阿丹姨",t:"最后一晚，有个衬衫熨得笔挺的人在围篱外站了一整夜。我端饭给他，他说只是路过"},
  {n:"nar",t:"老人对着爷爷的照片深深鞠躬，久久没有起身",choice:[
   {t:"请他坐下来一起吃饭",fx:chAll(3),then:[{n:"nar",t:"阿丹姨端来一大碗咖喱面，他看着碗，慢慢说出几个泰语字"}]},
   {t:"问他怎么认识爷爷的",fx:chAll(3),then:[{n:"nar",t:"他听不懂，却指了指桌上的饭碗，又指回爷爷的照片"}]}]},
  {n:"npc",who:"外国老人",t:"先……吃……饭"},
  {n:"nar",show:[{id:"npc:tokyo_tear"}],t:"丹师傅把脸转开。老人笑了，眼泪却一直流到下巴"},
  {inject:G=>mgIn(G,"rin")?[{n:"nar",t:"临走前，他写了张纸条，琳用手机对着翻译"},{n:"rin",f:"happy",l:"casual",t:"是东京的地址……最下面写着“饿了，随时来”"}]:[{n:"nar",t:"临走前，他写下一个东京的地址，最下面一行的意思是“饿了，随时来”"}]}]},

 /* 10 · two mistakes a page: the book of bowls. The core of Arcs 5–6 — everyone behind a bowl comes back when the big camps lean on his grandchild (project doc claude/m11-core-chai-friends.md) */
 {id:"ch_book",pri:3,look:"casual",bg:"gym_night",when:G=>chAt(G,"ch_dad3",10,176),steps:[
  {n:"nar",t:"你翻开爷爷的账本，就是爸爸说一页错两处的那本，一张一张对着收据，一直对到凌晨两点"},
  {n:"nar",t:"每一处错误旁边，都用铅笔画着一个小小的饭碗"},
  {n:"nar",t:"你是会计，你知道这不是记错，是不想让人知道的记法"},
  {n:"coach",t:"……还是被你看出来了。谁有难处来找他，他就全给出去，然后画个碗代替名字",choice:[
   {t:"“为什么不写名字”",then:[{n:"coach",t:"他怕人家难堪"}]},
   {t:"“那他们有还吗”",then:[{n:"coach",t:"他从来不讨，只说“人家吃饱了就够了”"}]}]},
  {n:"coach",t:"有的是车费，有的是学费，还有一个拿走了一整块地"},
  {n:"nar",t:"你数完整本账，一共两百一十一个碗"},
  {n:"nar",t:"你问他们现在都在哪里"},
  {n:"coach",t:"大概全世界都有吧……大部分人连他已经不在了都不知道"},
  {n:"nar",show:[],t:"你给爸爸发了条消息：“爷爷没有记错。”显示已读，却没有回复，直到快凌晨三点"},
  {n:"npc",who:MGD,show:[],t:"……加起来一共多少"},
  {n:"nar",show:[],t:"你盯着总数看了很久，然后回了一句：“两百一十一个人”"}]},

 /* 8 · a visitor at five in the morning */
 {id:"ch_dad3",pri:3,look:"train",bg:"gym",when:G=>chAt(G,"ch_dad2",10,166),steps:[
  {n:"nar",show:[],t:"凌晨五点，练习场的灯已经亮着。沙袋响了一声，非常重，然后就安静了"},
  {n:"nar",show:[],t:"一个衬衫熨得笔挺的男人捂着膝盖站在沙袋前，脚边放着一个小行李箱"},
  chDad("……沙袋换新的了？"),
  {n:"nar",show:[],t:"丹师傅走了出来，嘴里还叼着牙刷"},
  {n:"coach",t:"小子"},
  chDad("师傅，我都五十多了"),
  {n:"coach",t:"行，小子。右腿还是那么直"},
  chDad("膝盖已经不直了"),
  {inject:G=>{const w=chWho(G,["fah","mali","kati"]);return w==="fah"?[{n:"fah",f:"pout",l:"train",t:"大叔！那个沙袋是珐的！"}]:w==="mali"?[{n:"mali",f:"happy",l:"train",t:"叔叔是来报名的吗～成人班六点开始哦"}]:w?[{n:"kati",f:"happy",l:"train",t:"叔叔是来报名的吗！成人班六点开始！"}]:[];}},
  {n:"nar",show:[],t:"爸爸走到供架前，从衬衫口袋里拿出一条细细的金项链，挂在奶奶的相框上"},
  chDad("我领第一份薪水就赎回来了。你奶奶不肯收，叫我留给老婆。你妈知道以后也不肯戴，说那是奶奶的"),
  {n:"nar",show:[],t:"然后爸爸转向爷爷的照片，就那样站了很久很久"},
  chDad("……这里的饭菜还好吃吗，爸",1),
  {n:"nar",show:[],t:"要怎么做？",choice:[
   {t:"“先吃饭”",fx:chAll(5),then:[{n:"coach",t:"小子，那可是你爸的口头禅"},chDad("……好，我吃",1)]},
   {t:"把新的门生名册递给他",fx:chAll(5),then:[{n:"nar",show:[],t:"爸爸在最后一行写下自己的名字，“来做什么”那一栏写着“查账”"}]}]},
  {n:"nar",show:[],t:"爸爸住了三天，把拳馆所有旧账都查了一遍，找出两处错误"},
  chDad("两处啊。……你爷爷是一页错两处"),
  {n:"nar",show:[{id:"npc:medad_soft"}],bg:"bus_terminal",t:"上车前，爸爸拉起你的手，替你缠了一只手的绷带，快得看不清"},
  {n:"nar",show:[{id:"npc:medad_soft"}],t:"缠法跟爷爷一模一样"}]}
);
