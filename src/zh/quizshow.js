// ================= MUAY THAI MOE — RADIO GAME SHOW "แฟนพันแท้มวยเด็ดเจ็ดครก" (v1.91.127, Man 24 พ.ย.) =================
// The community radio invites the player after they keep answering its weekly quiz right (every 3 right answers, at most 4 shows a season).
// 20 questions up a money ladder to ฿100,000, a timer on each, safe points at Q5/Q10/Q15, walk away any time with what is banked.
// Lifelines (once each): cut two wrong answers · ask the studio audience · phone someone close (Kru Daeng or a fighter you know).
// Everything the show needs to resume lives on the mail itself (m.k, m.bank, m.cq, m.ord, m.used…), so a reload never loses a show.
const QS_LAD=[200,400,700,1000,2000,2500,3000,4000,5000,7000,8000,9000,11000,13000,15000,18000,21000,25000,30000,40000]; /* v1.91.585 (Man, 29 Dec: "lower it"): 12 shows a year instead of 4, so a year still pays about what it did (top 480k, was 400k) */
const QS_SAFE=[4,9,14];
const QS_TIME=[35,40,45,50]; /* v1.91.497 (player feedback 12 Dec: "the timer runs out too fast") — +10 s on every tier, and the clock starts 1.5 s after the question appears */
const QS_ABC=["A","B","C","D"];
const QS_HOST="皮亚老大";
// [question, [4 answers], right index, fact shown after the answer]
const QS_Q=[
[ // tier 1 — warm-up (Q1–5)
["泰拳被称为“几种武器的艺术”？",["两种武器","八种武器","四十八手","八百万"],1,"拳、腿、膝、肘各两个，合起来就是八种武器"],
["比赛前，选手怀着对师傅的敬意，在拳台上跳的舞叫什么？",["盂兰盆舞","拜师舞","有氧舞蹈","还愿舞"],1,"拜师舞是表达对师傅、父母和神圣事物的感谢，也有热身和观察对手的意思"],
["跳拜师舞时，选手头上戴的环叫什么？",["蒙空","头盔","猫耳发箍","大花环"],0,"由师傅或助手为选手戴上，比赛开始前取下"],
["选手相信能保佑自己、绑在手臂上的布叫什么？",["泰式格纹腰布","护臂带","围巾","奶奶的手帕"],1,""],
["拳台上两位选手的角落是什么颜色？",["红色和蓝色","粉红色和紫色","白色和黑色","绿色和金箔色"],0,"剩下的两个叫中立角"],
["依照大型赛场的标准，职业泰拳打几回合？",["3回合","5回合","12回合","打到其中一方肚子饿为止"],1,"每回合3分钟，中间休息2分钟"],
["要把抱在一起不放的选手分开时，裁判会喊什么？",["“Yaek！（分开）”","“请稍等一下”","“先进一段广告”","“吃饭了吗？”"],0,"“Chok！”是开始比赛的口令"],
["泰拳比赛中演奏的，是哪种乐器组合？",["爪哇双簧管、对鼓、小铜钹","吉他、贝斯和鼓","三弦琴、芦笙和排箫，伊桑地区的乐器","四把小提琴"],0,"叫做“笛鼓乐团”，打得越激烈，节奏就越快"],
["泰拳中的“teep”，是什么招式？",["用脚底把对手推开","在拳台四周骑脚踏车","讲笑话","逃到角落去"],0,"前踢用得好，就能整个回合都掌控距离"],
["比赛前选手抹在身上、用来温热肌肉、整个会场都闻得到浓浓味道的东西叫什么？",["泰拳油","沙拉油","蚝油","机油"],0,""],
["比赛中，选手为了保护牙齿放进嘴里的是？",["牙套","奶奶的假牙","口香糖","捏成饭团的糯米饭"],0,""],
["“泰拳馆”是什么样的地方？",["选手练习和生活的地方","童子军营地","乡村歌的集训所","烤肉火锅店"],0,"也有很多选手从小就住在拳馆里"],
["在角落递水给选手、休息时传达战术的人叫什么？",["助手","电影导演","“mae yok”（热情的女粉丝）","送货员"],0,"顺带一提，“mae yok”是指全力加油的粉丝"],
["倒地的选手站不起来，裁判数到几就算KO落败？",["十分","三","一百","数到睡着为止"],0,""],
["以下哪一个在泰拳中是犯规？",["咬对手","踢躯干","膝撞","用前踢推开"],0,""],
["“低踢”主要踢对手的哪里？",["腿","裁判的膝盖","会场的天花板","钱包"],0,"一点一点打伤腿，到了后半段，对手就站不稳了"],
["泰拳和拳击最大的差别是？",["拳、腿、膝、肘全部都能用","会戴拳套","有裁判","有四方形的拳台"],0,""],
["如果没有KO，打完全部回合，胜负怎么决定？",["由裁判打分数","猜拳","看谁比较帅","丢硬币"],0,""],
["跳起来撞向对手的膝撞叫什么？",["Khao loi（飞膝）","Khao taek（裂膝）","Khao on（软膝）","Khao phap（折膝）"],0,""],
["泰拳中的“guard”是什么？",["举起手臂保护自己","集点卡","喜帖","在我们拳馆收集的卡片"],0,"防守放下来的时候，就是拳头飞过来的时候"],
["比赛前，选手站上体重计是为了什么？",["确认体重符合级别","量心有多重","量黄金有多重","量供品猪头有多重"],0,""],
["回合之间的休息，选手坐在哪里？",["自己的角落","裁判的大腿上","对手的角落","观众席那边的拳台边"],0,""],
["泰拳的踢腿，主要用腿的哪个部位去击中？",["小腿胫骨","脚的小趾","鞋跟","袜子"],0,"泰拳选手会锻炼小腿，一踢的威力，就像被棒球棍打到一样"],
["“高踢”瞄准的是哪里？",["脖子附近","芭蕉茎","香的棒子","脚踝"],0,""],
["泰拳中的“mai tai（决胜技）”是什么？",["决定胜负的必杀技","枯死的树","爷爷的拐杖","牙签"],0,""],
["被称为“muay khao”的选手，主要武器是什么？",["膝撞和箍颈","高踢","连续出拳","跳起来闪避"],0,""],
["泰拳中的“yok”是什么？",["比赛的一段时间（回合）","举重","合掌打招呼","拍裁判马屁"],0,""],
["以泰拳为国技的国家是？",["泰国","日本","巴西","冥王星"],0,"这一题是送分题，因为皮亚老大很善良"],
["以下哪个是使用“肘”的招式？",["反肘","用前踢推开","斜踢","直拳"],0,""],
["抱住对手的脖子，在近距离用膝撞互攻，统称叫什么？",["Plum（箍颈）","美国职业摔角","道别的拥抱","跟作业搏斗"],0,""]
],
[ // tier 2 — getting warm (Q6–10)
["泰拳比赛中，乐团演奏的曲子叫什么？",["沙拉玛","《老挝月圆》","《大象歌》","《蝙蝠吃香蕉》"],0,"跳拜师舞时很慢，打得越激烈就越快"],
["泰拳选手进拳台时，为什么不从围绳下面钻过去，而是跨过最上面那条？",["因为头是尊贵的，不从低处钻过","因为下面的绳子有电","因为弯腰很麻烦","因为想秀长腿"],0,""],
["“muay khat chueak”是什么？",["用麻绳缠拳代替拳套的古代泰拳","在绳子上对打的泰拳","拖着绳子对打的泰拳","跳绳热身"],0,"后来为了安全，改用拳套"],
["老歌谣里说，“拳重___，聪明华富里，架势美猜也，迅捷他绍”，空格里是哪座城？",["呵叻","普吉","罗勇","曼谷"],0,"呵叻的泰拳，以沉重的甩拳闻名"],
["“Chorakhe fad hang（鳄鱼摆尾）”是什么招式？",["转身后踢","压低身体闪避","Khao loi（飞膝）","倒下装死"],0,"泰拳母招之一"],
["泰拳中的“krajab”是什么？",["保护胯下的护具","古代的武器","泰国点心","淡水鱼"],0,"是男选手一生中最重要的东西，老大我保证"],
["“乃克侬东”以打败哪个国家的拳手而闻名？",["缅甸","日本","葡萄牙","火星"],0,"相传他在孟驳王面前，连续打败了十个人"],
["每年3月17日，是为了纪念谁？",["泰拳之父，乃克侬东","断剑披猜将军","所有被KO的选手","皮亚老大"],0,""],
["播求·班柴明因为在哪个大赛夺冠而闻名世界？",["K-1 World MAX","温布尔登","东南亚运动会的国际象棋","乡村歌歌唱比赛"],0,"他在2004年和2006年两度夺冠"],
["“Sok klap”是什么攻击？",["转身向后甩肘","借用别人的手肘再归还","扭到的手肘自己好了","走回角落"],0,""],
["由上往下劈的肘叫什么？",["Sok sap（劈肘）","Sok ngat（上顶肘）","Sok chiang（斜肘）","牙签肘"],0,"“sok ngat”是由下往上顶的肘"],
["在职业泰拳中，哪个是犯规？",["头槌","箍颈后的膝撞","切肘","踢后颈"],0,""],
["比赛前，由谁把蒙空从选手头上取下来？",["角落的师傅或助手","裁判","对手","看起来很和善的前排观众"],0,"蒙空是尊贵的东西，不可以放在地上，也不可以跨过去"],
["跳拜师舞时，选手通常要跪拜几次？",["三次","一次","七次，跟摄影棚里的石臼一样多","酬劳高的话就十次"],0,""],
["职业泰拳回合之间的休息是多久？",["2分钟","10秒","三十分钟","到丹师傅的往事讲完为止"],0,""],
["被称为“muay femur”的技巧派，重视的是什么？",["周旋、闪避和反击","只重视重拳","不后退地对攻","唱歌干扰对手"],0,""],
["泰拳选手拳名的后半部分，大多来自什么？",["拳馆或赞助商的名字","妈妈的名字","泡面的牌子","电话号码"],0,"有的以“Sit…（徒弟）”开头，有的就是所属拳馆的名字"],
["在泰拳的世界里，“mae yok”是指谁？",["全力为选手加油打气的粉丝","会举重物的妈妈","女裁判","把拳台举起来的女人"],0,""],
["“lom muay（打假拳）”是什么？",["为了操控结果故意输，既违规也违法","拳台太滑跌倒","闪拳时倒下去","不当选手了"],0,"好的拳馆绝对不会牵扯进去，这是皮亚老大的请求"],
["“Krabi krabong”是什么？",["使用武器的泰国武术","古早的泰国点心","泰拳曲子的名称","踢腿的一种"],0,""],
["对被视为尊贵的蒙空，不可以做什么？",["放在地上，或跨过去","收在高处","请师傅帮忙戴上","戴之前先拜一拜"],0,""],
["被称为泰国第一座常设正规赛场的是？",["拉差达慕恩体育馆","塔佩体育馆","家后面的寺庙广场","空通夜市"],0,"1945年启用"],
["拉差达慕恩体育馆在哪里？",["曼谷","清迈","普吉","火星"],0,""],
["用“teep”踢对手躯干来拉开距离的招式是？",["Teep yan（正面前踢）","低踢","斜肘","弧膝"],0,""],
["拳台的“中立角”是什么？",["不是红色也不是蓝色的角落","裁判一直站着的角落","卖饮料的角落","观众拍照的角落"],0,"对手倒地时，另一位选手要在中立角等待"],
["被称为“左拳贯穿内脏”的泰国拳手是谁？",["考赛·加拉西","播求·班柴明","宋拉克·康星","彭·京披"],0,"他用刺进躯干的左拳，让许多对手站不起来"]
],
[ // tier 3 — the real fans (Q11–15)
["母招中的“孟人撑柱”，是什么招式？",["用脚底推蹬","踢后颈","反肘","抱住脖子缠斗"],0,""],
["母招中的“举起须弥山”，是什么攻击？",["压低身体，朝下巴下方打上勾拳","爬上角落","用前踢推胸口","跳起来高踢"],0,""],
["广为教授的泰拳母招有几种？",["15种","8种","108种","3种"],0,"另外还有15种子招"],
["相传隐藏身份，与达拉固村的人比试泰拳的国王是？",["虎王","达信王","兰甘亨王","纳黎萱王"],0,"据说他打败了当地三位高手"],
["被称为“虎王”的国王，是在哪个王朝在位？",["大城","素可泰府","拉达那哥欣","兰纳"],0,""],
["孟驳王用什么话称赞乃克侬东？",["暹罗人全身都是毒","暹罗人很能吃辣","暹罗人的舞最美","暹罗人爱睡懒觉"],0,"意思是说，就算空手，也能打败十个人"],
["乃克侬东被带到缅甸，是在哪个事件之后？",["大城第二次沦陷","第二次世界大战","素可泰建国","迁都清迈"],0,"大城在1767年沦陷"],
["为泰国拿下第一面奥运金牌的选手是谁？",["宋拉克·康星","沙玛·帕亚卡伦","考赛·加拉西","播求·班柴明"],0,"1996年亚特兰大奥运，业余拳击"],
["泰拳传奇沙玛·帕亚卡伦，也曾是哪个组织的拳击世界冠军？",["WBC","FIFA","NBA","UNESCO"],0,"他是超雏量级的世界冠军"],
["“甩水牛拳”是哪个流派的特色？",["呵叻流","猜也流","华富里流","他绍流"],0,""],
["以三角形移动脚步的古代泰拳步法叫什么？",["三步行","恰恰恰","前进三步，后退两步","金三角"],0,""],
["猜也泰拳诞生在现今的哪个府？",["素叻他尼","清莱","呵叻府","春武里"],0,"以优美的架势和稳固的防守闻名 — “架势美猜也”"],
["老歌谣里被说“聪明”的，是哪个流派？",["华富里流","呵叻流","他绍流","猜也流"],0,"擅长周旋和引诱对手"],
["断剑披猜将军当官之前名叫“通迪”，后面接的外号是？",["Fan khao（白牙）","Fan thong（金牙）","铁拳","Kha wai（快腿）"],0,"因为他不像当时的人一样嚼槟榔，所以牙齿很白"],
["伦披尼体育馆由哪个机构管理？",["陆军","森林局","铁路局","泰国 mae yok 协会"],0,""],
["依照自古的说法，绑在选手手臂上的护臂带，常常是用什么做的？",["在妈妈给的布上写上护身符文","塑料袋","拳馆的窗帘","对手的衣服"],0,"据说绑在手臂上，就像妈妈在保护自己"],
["播求·班柴明第一次夺得K-1 World MAX冠军是哪一年？",["2004","1984","2015","2025"],0,"2006年他又再夺冠一次"],
["第一位成为职业拳击世界冠军的泰国人是谁？",["彭·京披","考赛·加拉西","沙玛·帕亚卡伦","宋拉克·康星"],0,"他在1960年夺得王座"],
["相传乃克侬东连续打败了几位缅甸拳手？",["十位","两位","五十位","一百零八位"],0,""],
["“khao khong（弯膝）”和“khao trong（直膝）”有什么不同？",["弯膝从侧面斜着撞，直膝往正前方顶","弯膝是腿扭到的时候用的","直膝只能在星期一用","没有不同"],0,""],
["泰拳中，由下往上打下巴的拳叫什么？",["上勾拳","直拳","勾拳","反手拳"],0,""],
["哪一个是真正存在的泰拳母招？",["鳄鱼摆尾","踩到尾巴的大象","偷鲹鱼的猫","跳过围栏的斗鸡"],0,""],
["攻击倒地的对手会怎样？",["算犯规","得到特别分数","被裁判称赞","观众会给小费"],0,""],
["泰拳选手为什么要踢沙袋和手靶几千次？",["为了强化小腿，让身体记住踢腿的节奏","因为沙袋会高兴","为了让师傅休息","为了把沙袋踢坏"],0,""],
["乃克侬东表演拳技的那场庆典，是谁下令举办的？",["孟驳王","莽应龙王","雍籍牙王","达信王"],0,""],
["拉差达慕恩体育馆第一次启用是公元哪一年？",["2488","2400","2525","2560"],0,""]
],
[ // tier 4 — the big money (Q16–20)
["母招中的“那伽绞尾”是什么？",["抓住踢过来的脚扭转","转身后踢","反肘","用前踢推开"],0,""],
["母招中的“打桩”，是用哪种武器挡下对手的踢腿？",["肘","牙齿","头","师傅的棒子"],0,"把手肘往踢来的腿上刺下去，踢的人反而会痛"],
["母招中的“爱罗婆多折颈”是什么？",["把对手的脖子往下拉，用膝撞击","踢真正的大象的脖子","弯腰躲开拳头","用前踢推胸口"],0,""],
["乃克侬东表演拳技的，是哪座佛塔的庆典？",["仰光的大金塔","素贴山寺的佛塔","佛统大塔","帕侬塔"],0,"是庆祝修复佛塔、安上宝伞的庆典"],
["伦披尼体育馆在2014年迁到哪条路？",["兰因塔拉","是隆","宁曼路","考山"],0,""],
["“迅捷他绍”的他绍泰拳，诞生在哪个府？",["程逸","普吉","北榄","达叻"],0,"以脚步的速度和踢腿闻名"],
["传承并推广猜也泰拳、被尊为大师傅的是谁？",["克特·西亚派师傅","乃克侬东","断剑披猜将军","皮亚老大"],0,""],
["相传呵叻泰拳的麻绳，会缠到哪里？",["缠到手肘","只缠指尖","缠到肩膀，再缠到脖子","完全不缠"],0,"为了支撑呵叻派的大甩拳"],
["国际泰拳协会联盟（IFMA）是在哪一年获得国际奥委会正式承认？",["2021年","1950年","1988年","还没有被承认"],0,"是迈向奥运的一大步"],
["泰国最早架设国际式围绳拳台的地方是？",["玫瑰园学校的操场","清迈的塔佩","皇家田广场","黎明寺前面"],0,"是1921年的事"],
["拜师舞中，选手向四个方向都跪拜的动作叫什么？",["四面梵天","征服四方石臼","绕十字路口","转一圈打招呼"],0,""],
["在虎王与达拉固村的传说中，名叫“乃列”的拳手，外号是什么？",["“重拳”","“黄金拳”","“快腿”","“钻石肘”"],0,"另外两位，是死拳乃格朗，和铁拳乃亚"],
["打败十个人之后，乃克侬东向孟驳王请求的是什么？",["让暹罗的俘虏回到故乡","缅甸的妻子","满满一秤的黄金","将军的地位"],0,"俘虏们得以回到出生的国家"],
["泰拳改用拳套代替麻绳，主要的理由是什么？",["为了选手的安全","因为拳套比麻绳便宜","因为麻绳卖完了","因为拍照好看"],0,""],
["母招中的“断象鼻”，是用来对付什么的招式？",["接住对手的踢腿，反击他的腿","勾肩搭背一起唱歌","用直拳打鼻子","钻过围绳逃走"],0,""],
["泰拳的“子招”跟“母招”有什么不同？",["子招是从母招分出来发展的招式","子招是指拳馆里种的水果","子招是小孩专用的招式","没有不同"],0,""],
["在职业泰拳的计分中，赢下一回合的选手通常得几分？",["10分","100分","1分","没有逐回合计分"],0,"处于劣势的一方得9分以下"],
["老歌谣里的“架势美”，说的是哪个流派？",["猜也流","呵叻流","华富里流","他绍流"],0,""],
["沙玛·帕亚卡伦成为WBC世界冠军的是哪个级别？",["超雏量级","重量级","中量级","无重力级"],0,"他在1986年夺得王座"],
["乃克侬东被带走之前，是哪个城的人？",["大城","清迈","北大年","呵叻府"],0,""],
["在泰拳的世界里，弟子为了表达对师傅的敬意，每年举办的仪式是？",["一年一度的拜师仪式","师傅的生日会","烤肉火锅聚餐","足球大赛"],0,""],
["以下哪一个“不是”泰拳母招？",["跳进锅里的鲹鱼","鳄鱼摆尾","孟人撑柱","爱罗婆多折颈"],0,"跳进锅里的鲹鱼，是皮亚老大今天早上才想到的"]
]];

/* ---------------- host lines (funny on purpose) ---------------- */
const QSL={
 open:"全国的拳迷朋友们大家好！社区电台“我们的泰拳”欢迎您来到……七个！七——个！石臼——！",
 intro:["我是大家熟悉的主持人皮亚老大，西装只有三套，轮流穿了十五年，今天这套是洗过的哦",
  "今天的挑战者是{n}！因为电台问答答对太多次，所以电台把这位拳馆老板请来了，不然放奖品的架子就要空了！",
  "本节目由“香气穿透拳套”的金石臼牌发酵鱼酱，和“抹了十秒内站起来”的倒地牌药膏赞助播出",
  "本节目的舞台前面，摆着七个石臼，请不要问为什么……我也不知道，从我来上班的时候就在了",
  "请大家给{n}热烈的掌声！……好大声啊，观众席明明只有十二个人，谢谢大家"],
 rule:"规则很简单，答对二十题，四万铢就是你的！第 5、10、15 题是保底点，随时可以停下来拿钱走人。帮手有三个，每个只能用一次，就像拳师的好心，数量有限！",
 ask:[["第{k}题，很简单，简单到连石臼都会笑","第{k}题，挑战{a}！请仔——细听哦","先从热身开始，第{k}题","第{k}题！这题答错的话，我就去跟电台前面卖青木瓜沙拉的阿姨告状哦"],
  ["第{k}题，开始流汗了……是我的汗，不是您的","第{k}题，挑战{a}！观众席一片寂静……石臼也一片寂静","钱越来越大了哦，第{k}题，小心反击！","第{k}题，工作人员都站在玻璃后面看，没有人在吃饭"],
  ["第{k}题！各位，已经第三回合了，钱变重了，石臼也开始发抖了","第{k}题，挑战{a}！最前排的大叔坐直了","第{k}题，这题很多人答错，不是在吓您，只是告诉您一声"],
  ["第{k}题……已经是第五回合了，现在还站着的人，是真材实料哦","第{k}题，挑战{a}！！让我喘口气……嘶……好，请听","第{k}题！这题连我都偷看了两次答案卡"]],
 last:"各位，最后一题了!! 四万铢!! 我们传说中的第七个石臼，已经搬到舞台正中央了！",
 lock:["{c}是吧……最终答案吗？锁定！锁得比第五回合的箍颈还紧！","{c}……让我看看{n}的表情……完全看不出来，比裁判还面无表情","答案是{c}……工作人员，请给鼓声……咚……咚……咚……","{c}啊……嗯……（皮亚老大盯着你的脸，盯得比需要的还久）","{c}……可以让我说一句话吗……没什么，只是想让您心跳加速"],
 right:["答——对了！大正解！比隔壁阿姨上次中的彩票还准！","答对了！！七个石臼一起庆祝，咚、咚、咚！","正确！{n}，这样就有{a}了！笑得比支持的选手KO获胜的粉丝还开心呢","没错！后排的观众站起来了……啊，是去厕所，不过他有鼓掌","答对了！我高兴到忘词了……工作人员，那个牌子写什么……啊，“继续”"],
 safe:"安全区到了！这{a}确定可以带回家，就算下一题回答“我不知道”！",
 wrong:["好痛痛痛……比转身肘还痛！正确答案是{c}","错了……七个石臼同时，咚——！答案是{c}","哎呀……最前排的观众遮住眼睛了，我也遮，答案是{c}","好——可——惜！就像踢空了，自己滑倒一样，正确答案是{c}"],
 timeout:["时间到！想得比裁判数十秒还久啊！答案是{c}","哔——！时间到！时钟不等人，就像永远不够的回合休息，答案是{c}"],
 quitAsk:"要到此为止吗？是带{a}回家，还是继续挑战{nx}？如果继续却答错，就只剩{sf}哦……",
 quit:["不走险路，就不会受伤！好像五个回合只用前踢，靠判定赢的选手一样。{n}，{a}请收下！","聪明！师傅说过，知道退的人，才知道赢……刚刚才想到的，不过是句好话吧？","拿了钱，回家睡觉吧！有{a}的话，可以买全馆的人份的金石臼牌发酵鱼酱哦！"],
 quitReveal:"……顺便告诉您，如果继续的话，答案是{c}，嘻嘻嘻",
 nostart:"一铢都还没拿到，就要回去了吗？摄影棚的门我锁起来了，开玩笑的，不过，要不要至少答一题再走？",
 win:"四万铢——!!! {n}，你就是真正的七石臼泰拳大师！第七个石臼没人碰，自己就捣起来了！奇迹啊！",
 zero:"两手空空地回去……不过，送您一瓶倒地牌药膏，请抹在心上吧",
 home:"就算这样，{a}还是带回家！不错了哦，可以买一整年份的金石臼牌发酵鱼酱",
 bye:"感谢{n}，感谢各位拳迷朋友，我们下次再见……就在七个……七——个……石臼——！",
 cut:"工作人员，请删掉两个！……咔嚓！咔嚓！不好意思有点吵，我们的工作人员用的是割草剪",
 aud:"观众席的各位，拜托了！请按下按钮……（第二排的阿姨按了三次，不过工作人员没有阻止）",
 heck:["后排的大叔：“是{x}！老子从1987年就支持{x}了！”","最前排的小孩：“{x}！……猜的啦。”","粉丝阿姨：“哪个都好！我全部都爱——！”","摩托车司机大哥：“是{x}，我还在等客人回来，麻烦长话短说。”","路边摊阿姨：“{x}！答对的话，也来买我们家的青木瓜沙拉吧！”"],
 phone:"打电话给亲近的人！可以说三十秒，这通电话的赞助商是……没有，电话费由{n}付",
 phoneBack:"通话结束！得到线索了吧，信还是不信，都是您的人生",
 hurry:["时钟在走哦……比他绍泰拳的脚步还快！","最后五秒！随便答一个！最前排的粉丝说，每个答案她都爱！","快点快点！要跟听到有人请烤肉火锅的选手一样快！","{n}……我看得到时钟，您看得到吗？"]
};
/* v1.91.144: more host material, so a season of shows does not run out of jokes */
QSL.ask[0].push("第{k}题，听工作人员说，连小学生都会……我们的工作人员就是小学生，是电台老板的孩子","第{k}题，挑战{a}！这样就能买半瓮发酵鱼了……小瓮的","第{k}题！我慢慢念，因为赞助商是按秒付钱的","第{k}题，答错我也不会生气，不过七个石臼会非常失望");
QSL.ask[1].push("第{k}题，挑战{a}！现在，在家收听的听众有四十人了！是本台的新纪录！","第{k}题，{n}在擦汗……啊，在擦汗的是我","第{k}题！工作人员递来纸条，“请说短一点”……我就照这样继续","第{k}题，挑战{a}！请打开第二盏聚光灯……他们说电费还没缴，一盏就够了");
QSL.ask[2].push("第{k}题，挑战{a}！卖青木瓜沙拉的阿姨关了店，在玻璃前面看，有一臼还捣到一半","第{k}题……我用低沉的声音念哦……（清喉咙）……一点都不低沉，算了","第{k}题，这题是我去问电台附近的师傅的，师傅答不出来，踢了我一脚","第{k}题！这个金额，等于庙会比赛三场的酬劳哦");
QSL.ask[3].push("第{k}题，挑战{a}！！台长就站在我后面，脸都发青了","第{k}题……本来有十二位观众，现在剩十一位，有一位昏过去了，没事，等一下就会醒","第{k}题，挑战{a}！我没有权利给建议……不过，我超——想给建议的");
/* pacing: a real host does not joke on every answer — short plain lines in between (these may repeat) */
QSL.lockShort=["{c}是吧……最终答案吗？","{c}……锁定！","答案是{c}……好，结果是……","{c}是吧……好的……我们来看答案……"];
QSL.rightShort=["答对了！","正确！进入下一题！","答对了！这样就有{a}！","Yes！答——对了！"];
QSL.legend="第16题之前，说一个传说……第七个石臼，是创立这家电台的人的东西，他留下遗言说，当有人二十题全部答对的那天，这个石臼会自己响起来，我等了十五年了……第16题，挑战{a}！";
QSL.lock.push("{c}……工作人员，灯光调暗……（摄影棚的灯全部熄灭）……不用暗成这样啦！","{c}是吧……先进三十秒广告……开玩笑的，我们没有广告预算","{c}……{n}，您有百分之几的把握？……不用回答，看发抖的手就知道了","答案是{c}……七个石臼都屏住了呼吸（石臼不会呼吸，不过请想象一下）","{c}……我来打开答案的信封……被胶水粘住了……工作人员！再拿一次割草剪来！");
QSL.right.push("答对了！第二排的阿姨又按了投票按钮……阿姨，现在不是投票的时间","正确！让我抱一下……台子隔了三米，我先抱抱空气","答对了！第三个石臼自己响了……啊，是工作人员踢到桌子，不好意思","对！正确！我从一开始就知道，{n}一定答得出来（其实不知道）","答对了！有一通来自听众的称赞电话……是我妈打来的","答——对了！三位评审全部给十分满分（本节目的评审只有一位，就是我）","答对了！电台前面的摩托车司机按了三声喇叭……也可能只是在招揽客人");
QSL.wrong.push("答错了……第四个石臼在哭（是工作人员浇的水），答案是{c}","错了，真的很可惜……等等，我在笑吗？不好意思，我的脸天生就长这样，答案是{c}","哇啊啊！后排的大叔把糯米饭篓掉到地上了，正确答案是{c}","答错了……工作人员放了悲伤的音乐……是比赛的配乐，不怎么悲伤，答案是{c}");
QSL.timeout.push("时间到……{n}一动也不动，我还以为画面卡住了，明明是电台节目，答案是{c}");
QSL.safeAt=["第一个安全区！{a}确定带回家，第一个石臼点了点头（是工作人员摇了桌子）","第二个安全区！{a}已经是您的了，第二个到第六个石臼开始动了……也可能只是桌子不稳","最后的安全区！{a}！只剩还没动过的第七个石臼……十五年来，都没有动过"];
QSL.retWin="{n}又来了！上次奖金被拿走太多，电台只好卖掉一个石臼……开玩笑的，七个石臼都在";
QSL.retZero="{n}来雪耻了！上次带回去的是药膏，已经用完了吗？今天也准备了一瓶";
QSL.retChamp="四万铢冠军回来了！电台差点破产，但台长说收听率很好，所以又把你请来了";
QSL.campCall=["开始之前有件事要通知。{g}打了三通电话来电台，说想为{n}点歌……小姐，这是问答节目，不接受点歌","{n}的拳馆有人来玻璃前面加油……{g}连发光的牌子都带来了，上面写着“加油”，字也没写错，真棒"];
QSL.fast=["好快！我题目都还没念完呢","比裁判的哨子还快！是有把握呢，还是手滑了，到底是哪个？"];
QSL.clutch=["剩{s}秒才回答！我的心脏差点停了","千钧一发！工作人员的手指，都已经放在时间到的按钮上了"];
QSL.fRight="是{f}的功劳！电台会寄一瓶药膏当谢礼";
QSL.fIgnoreRight="没有相信{f}，结果答对了！{f}，如果您在听的话……我代替您的朋友道歉";
QSL.fIgnoreWrong="{f}明明说是{x}……为什么不相信呢……我就不多说了，不过拳馆的人应该会说吧";
QSL.fWrong={coach:"丹师傅！您答应要请全馆的人吃猪肉串和糯米饭哦，电台可是有好好记录下来！",kati:"卡蒂……刚才的百分之一千，现在变成零了哦",mali:"茉莉……不要再一边等微波炉一边看书了",rin:"琳，这次的误差，说不定真的是那杯牛奶害的",ploy:"珀洛伊……你没有把握的事，我不会告诉任何人（全府的人都在听）",fah:"珐说过，答错的话就怪主持人是吧……对不起，虽然我也不知道自己在道什么歉",prod_B:"白钰……原来机器人也会出错啊"};
QSL.audWrong="观众席的各位在道歉……后排的大叔，已经偷偷从后门走了";
QSL.audAgainst="没有听观众席的意见，结果答对了！第二排的阿姨在笔记本写下{n}的名字，是好的意思还是坏的意思，我就不知道了";
/* the people you can phone — each answers in their own voice; acc = chance of being right by tier */
const QS_FRIENDS={
 coach:{acc:[.95,.85,.72,.6],hi:["喂喂！是经理吗？你上电台了吧？我也在听，声音在抖啊","这个啊，是我年轻时去打庙会比赛的时候，有个拿着糯米饭篓的老爷爷……"],
  sure:"……算了，选{x}，我有把握，要是错了，就请全馆的人吃猪肉串和糯米饭",unsure:"嗯……没什么把握，不过我的心是{x}……就算错了，也不准跟任何人说是我讲的哦",bye:"（嘟……嘟……）家里捣辣椒的声音太吵，师傅在时间到之前就挂断了"},
 kati:{acc:[.8,.6,.45,.3],always:1,hi:["你好！我刚好在听电台！连我都紧张起来，坐都坐不住了！"],
  sure:"是{x}！百分之百确定！……不不，是百分之一千！",unsure:"是{x}！百分之百确定！",bye:"……为什么确定？我不知道，可是因为这个名字听起来拳头很重！加油哦！"},
 mali:{acc:[.85,.65,.5,.35],hi:["哇啊！从收音机听到茉莉的声音了！茉莉上电台了！大家好——！"],
  sure:"茉莉觉得是{x}！用微波炉热饭的时候看过～",unsure:"嗯——……是{x}吗？是用猜的啦，不过茉莉最相信经理了！",bye:"拿到钱的话，要请茉莉吃刨冰哦！加油～！"},
 rin:{acc:[.95,.9,.8,.65],pct:1,hi:["我是琳，节目我在听，这题写在我的笔记本上"],
  sure:"根据我手边的数据，答案是{x}，概率大约百分之{p}",unsure:"数据不足……要选的话是{x}，概率大约百分之{p}",bye:"剩下的，是喝牛奶喝到一半接到电话造成的误差"},
 ploy:{acc:[.9,.8,.65,.5],hi:["我是珀洛伊……在全府的人都在听的节目上，你打来就为了问这个？"],
  sure:"{x}。这种基本的，在以前的拳馆第一年就会学到",unsure:"我觉得是{x}……我听起来没什么把握这件事，不准说出去",bye:"我要挂了……给我好好答对，我在听"},
 fah:{acc:[.8,.55,.4,.3],hi:["哼，我是珐。你是上了电台太紧张，才打电话给珐的吧？"],
  sure:"是{x}吧，轻松",unsure:"珐不知道，不过{x}听起来很帅，就选那个啦，错了就怪主持人",bye:"……拿到钱，不准忘了珐哦"},
 prod_B:{acc:[.9,.9,.85,.8],pct:1,hi:["……来电，机器人模式，启动"],
  sure:"处理中……答案：{x}，确信度百分之{p}……是珐叫我这样说的",unsure:"处理中……数据有矛盾，答案：{x}，确信度百分之{p}……机器人也会用猜的",bye:"……下次，没事也可以打来，就算没有问题要问"}
};

/* ---------------- invitation + counting ---------------- */
function qsState(G){if(!G.qs){const r=(G.mail||[]).filter(m=>m.kind==="quiz"&&m.done&&m.ok).length;G.qs={right:r,used:0,yr:{},last:-99,seen:{},shows:0,best:0};}return G.qs;}
function qsInvite(G){const S=qsState(G);S.last=gameWeek(G);const yk=G.season||1;S.yr[yk]=(S.yr[yk]||0)+1;
  return addMail(G,{kind:"event",ev:"qshow",from:"地方电台“我们的泰拳”",title:"上节目的邀请！七个石臼",
    body:"你常常答对我们电台的题目，皮亚老大很想见见你本人！诚邀你参加《七个石臼》现场直播，答对 20 题最高可得 ฿40,000（请在 2 周内前来）",exp:G.week+2});}
function qsWeekly(G){const S=qsState(G);if(G.week<5||G.week>50||!evOpen(G))return;if((G.mail||[]).some(m=>m.ev==="qshow"&&!m.done&&!m.expired))return;
  if(S.right-S.used>=3&&(S.yr[G.season||1]||0)<4&&gameWeek(G)-S.last>=6){S.used+=3;qsInvite(G);}}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{qsWeekly(G);}catch(e){console.error("qshow",e);}};}
{const _q=ACT.mquiz;ACT.mquiz=d=>{const m=G.mail.find(x=>x.id===d.v);const was=m&&m.done;_q(d);if(m&&!was&&m.done&&m.ok)qsState(G).right++;};}
{const _e=evMailAct;evMailAct=function(m){if(m.ev!=="qshow")return _e(m);
  if(m.done)return `<p class="meta center">${m.win?`已播出 · 获得奖金 ${fmt(m.win)}（答对 ${m.k||0}题）`:`已播出 · 答对 ${m.k||0}题 · 带了倒地牌药膏回家`}</p>`;
  if(m.expired)return `<p class="meta center">这次没有上节目，继续回答电台问答，就会再收到电台的邀请</p>`;
  return `<button class="btn primary" data-act="qsgo" data-v="${m.id}">${m.st?"回到摄影棚 ▸":"去上节目 ▸"}</button>`;};}
Object.assign(ACT,{qsgo:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();QS.open(m);}});
{const _t=xlTestSetup;xlTestSetup=function(G){_t(G);try{qsState(G);qsInvite(G);}catch(e){console.error(e);}};}

/* ---------------- the show ---------------- */
const QS={st:null,tm:null,
  m(){return this.st&&G.mail.find(x=>x.id===this.st.mid);},
  fill(s,o){const m=this.m(),k=m?m.k||0:0;o=o||{};return String(s).replace(/\{n\}/g,ME(G)).replace(/\{k\}/g,k+1).replace(/\{a\}/g,fmt(o.a!=null?o.a:QS_LAD[k])).replace(/\{nx\}/g,fmt(QS_LAD[Math.min(19,k)])).replace(/\{sf\}/g,fmt(qsSafe(k))).replace(/\{c\}/g,o.c||"").replace(/\{x\}/g,o.x||"").replace(/\{p\}/g,o.p||"");},
  pick(a){return a[Math.floor(Math.random()*a.length)];},
  /* v1.91.144 (Man: "ลองเทสความฮา"): host lines never repeat inside one show, and prefer lines this player has not heard in recent shows */
  line(a,short){const S=this.st,Q=qsState(G);Q.heard=Q.heard||[];const U=S?(S.usedL=S.usedL||[]):[];let c=a.filter(x=>!U.includes(x));if(short&&(!c.length||Math.random()<.45))return this.pick(short);if(!c.length)c=a;const f=c.filter(x=>!Q.heard.includes(x));const r=this.pick(f.length?f:c);U.push(r);Q.heard.push(r);if(Q.heard.length>90)Q.heard.splice(0,Q.heard.length-90);return r;},
  introLines(){const Q=qsState(G),L=[QSL.open];const ret=Q.shows>0;if(ret)L.push(Q.lastWin===100000||Q.lastWin===QS_LAD[19]?QSL.retChamp:Q.lastWin>0?QSL.retWin:QSL.retZero);
    const g=["kati","mali","rin","ploy","fah","prod_B"].filter(id=>G.F[id]&&inCamp(G,id));if(g.length&&Math.random()<.6)L.push(this.line(QSL.campCall).replace(/\{g\}/g,(SPK[this.pick(g)]||{}).name||""));
    while(L.length<3)L.push(this.line(QSL.intro));L.push(QSL.rule);return L;},
  open(m){if(!m.st){m.st=1;m.k=0;m.bank=0;m.used={};}this.st={mid:m.id,phase:m.cq?"q":"intro",step:0,host:"excited",say:QSL.open,me:"smile"};this.st.intro=this.introLines();
    if(m.cq){this.st.host="smile";this.st.say="欢迎回到摄影棚！信号刚恢复，我们从同一题继续！";this.st.left=QS_TIME[qsTier(m.k)]*1000;}
    save();this.mount();this.draw();if(this.st.phase==="q")this.startTimer();try{AU.sfx("bell");AU.startMusic("quiz");AU.stPre();}catch(e){}},
  shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},
  mount(){let el=document.getElementById("qshow");if(!el){el=document.createElement("div");el.id="qshow";el.className="mgame qshow";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-qs]");if(!b||b.disabled)return;if(performance.now()<(this.armAt||0))return;/* swallow the 2nd tap of a double-tap: "next question" and the answer buttons share a spot */this.act(b.dataset.qs,b.dataset.v);};},
  close(){this.stopTimer();const el=document.getElementById("qshow");if(el)el.remove();this.st=null;save();try{AU.startMusic("hub");}catch(e){}render();},
  q(){const m=this.m();if(!m||!m.cq)return null;const [t,i]=m.cq.split(".").map(Number);const Q=QS_Q[t]&&QS_Q[t][i];return Q?{q:Q[0],o:Q[1],a:Q[2],x:Q[3]||"",t}:null;},
  draw1(){const m=this.m(),t=qsTier(m.k),S=qsState(G),key="t"+t;S.seen[key]=S.seen[key]||[];let pool=QS_Q[t].map((_,i)=>i).filter(i=>!S.seen[key].includes(i));if(!pool.length){S.seen[key]=[];pool=QS_Q[t].map((_,i)=>i);}
    const i=this.pick(pool);S.seen[key].push(i);m.cq=t+"."+i;m.ord=this.shuf([0,1,2,3]);m.cut=null;m.aud=null;m.hint=null;save();},
  next(){const m=this.m();this.draw1();this.st.phase="q";this.st.host="smile";this.st.me="normal";this.st.react="";this.st.say=this.fill(m.k===19?QSL.last:m.k===15?QSL.legend:this.line(QSL.ask[qsTier(m.k)]));this.st.left=QS_TIME[qsTier(m.k)]*1000;this.st.hurried=false;this.st.lastSec=null;this.draw();clearTimeout(this.gr);const k0=m.k,go=()=>{if(!this.st||this.st.phase!=="q"||!this.m()||this.m().k!==k0||this.st.end!=null||this.tm)return;if(document.body.classList.contains("qs-cutting")){this.gr=setTimeout(go,400);return;}this.startTimer();};this.gr=setTimeout(go,1500);},
  arm(ms=650){this.armAt=performance.now()+ms;},
  startTimer(){this.stopTimer();this.st.end=performance.now()+this.st.left;this.tm=setInterval(()=>this.tick(),200);},
  stopTimer(){if(this.tm){clearInterval(this.tm);this.tm=null;}if(this.st&&this.st.end!=null){this.st.left=Math.max(0,this.st.end-performance.now());this.st.end=null;}},
  tick(){const S=this.st;if(!S||S.phase!=="q"){this.stopTimer();return;}const left=S.end-performance.now(),m=this.m(),tot=QS_TIME[qsTier(m.k)]*1000;
    const bar=document.querySelector(".qs-time i"),num=document.querySelector(".qs-time b");if(bar)bar.style.width=Math.max(0,left/tot*100)+"%";if(num)num.textContent=Math.max(0,Math.ceil(left/1000));
    const sec=Math.ceil(left/1000);if(sec<=5&&sec!==S.lastSec&&left>0){S.lastSec=sec;try{AU.sfx("tick");}catch(e){}if(!S.hurried){S.hurried=true;try{AU.trkRate(1.12);}catch(e){}S.me="flustered";S.host="suspense";S.say=this.fill(this.line(QSL.hurry));this.stopTimer();this.st.left=left;this.draw();this.startTimer();}}
    if(left<=0){this.stopTimer();this.reveal(-1);}},
  act(a,v){const S=this.st,m=this.m();if(!S||!m)return;if(a!=="aud")S.heck=null;
    if(a==="introNext"){S.step++;if(S.step<S.intro.length){S.say=this.fill(S.intro[S.step]);S.host=S.step===S.intro.length-1?"correct":"smile";this.draw();}else this.next();return;}
    if(a==="ans"&&S.phase==="q"){const d=+v;if(m.cut&&m.cut.includes(d))return;S.ansLeft=S.end!=null?S.end-performance.now():S.left;this.stopTimer();S.phase="lock";S.sel=d;S.host="suspense";S.me="serious";S.say=this.fill(this.line(QSL.lock,QSL.lockShort),{c:QS_ABC[d]});this.draw();try{AU.sfx("choose");}catch(e){}setTimeout(()=>{if(this.st===S)this.reveal(d);},1900);return;}
    if(a==="cut"&&S.phase==="q"&&!m.used.c){m.used.c=1;const Q=this.q(),ri=m.ord.indexOf(Q.a),wr=[0,1,2,3].filter(i=>i!==ri);m.cut=this.shuf(wr).slice(0,2);if(m.aud)m.aud=this.audience();S.host="excited";S.say=QSL.cut;save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="aud"&&S.phase==="q"&&!m.used.a){m.used.a=1;m.aud=this.audience();S.host="excited";const top=m.aud.indexOf(Math.max(...m.aud));S.heck=this.fill(this.line(QSL.heck),{x:QS_ABC[Math.random()<.6?top:this.pick([0,1,2,3].filter(i=>!(m.cut||[]).includes(i)))]});S.say=QSL.aud;save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="phone"&&S.phase==="q"&&!m.used.p){this.stopTimer();S.phase="phone";S.host="smile";S.say=this.fill(QSL.phone);this.draw();return;}
    if(a==="phoneBack"&&S.phase==="phone"){S.phase="q";S.say="不打电话了吗？留着也是一招，聪明！";this.draw();this.startTimer();return;}
    if(a==="call"&&S.phase==="phone"){m.used.p=1;S.call=this.callLines(v);S.callI=0;S.phase="call";save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="callNext"&&S.phase==="call"){S.callI++;if(S.callI>=S.call.lines.length){m.hint={id:S.call.id,x:S.call.x,p:S.call.p};S.phase="q";S.host="smile";S.say=this.fill(QSL.phoneBack);save();this.draw();this.startTimer();}else this.draw();return;}
    if(a==="quit"&&S.phase==="q"){this.stopTimer();if(!m.k){S.say=this.fill(QSL.nostart);S.host="wrong";this.draw();this.startTimer();return;}S.phase="quitask";S.host="suspense";S.say=this.fill(QSL.quitAsk,{a:m.bank});this.draw();return;}
    if(a==="quitNo"&&S.phase==="quitask"){S.phase="q";S.host="excited";S.say="有胆量！这才是泰拳馆老板！继续冲吧！";this.draw();this.startTimer();return;}
    if(a==="quitYes"&&S.phase==="quitask"){const Q=this.q();S.host="correct";S.me="smile";S.say=this.fill(this.line(QSL.quit),{a:m.bank});S.post=this.fill(QSL.quitReveal,{c:`${QS_ABC[m.ord.indexOf(Q.a)]}. ${Q.o[Q.a]}`});S.rightD=m.ord.indexOf(Q.a);this.finish(m.bank,"quit");return;}
    if(a==="go"&&S.phase==="right"){this.next();return;}
    if(a==="close"&&S.phase==="end"){this.close();return;}},
  audience(){const m=this.m(),Q=this.q(),t=qsTier(m.k),ri=m.ord.indexOf(Q.a),live=[0,1,2,3].filter(i=>!(m.cut||[]).includes(i));
    const w=[0,0,0,0];for(const i of live)w[i]=.15+Math.random()*.55;w[ri]+=[1.6,1.05,.7,.45][t]+Math.random()*.3;const s=w.reduce((a,b)=>a+b,0);const p=w.map(x=>Math.round(x/s*100));p[ri]+=100-p.reduce((a,b)=>a+b,0);return p;},
  friends(){const L=["coach"];for(const id of ["kati","mali","rin","ploy","fah","prod_B"]){const f=G.F[id];if(f&&(inCamp(G,id)||(f.bond||0)>=40))L.push(id);}return L;},
  callLines(id){const P=QS_FRIENDS[id]||QS_FRIENDS.coach,m=this.m(),Q=this.q(),t=qsTier(m.k),ri=m.ord.indexOf(Q.a),live=[0,1,2,3].filter(i=>!(m.cut||[]).includes(i));
    const ok=Math.random()<P.acc[t],x=ok?ri:this.pick(live.filter(i=>i!==ri)),sure=P.always||(ok?Math.random()<.75:Math.random()<.35);
    const p=P.pct?String(ok?60+Math.floor(Math.random()*35):35+Math.floor(Math.random()*25))+(id==="prod_B"?"."+Math.floor(Math.random()*10):""):"";
    const xs=`${QS_ABC[x]}. ${Q.o[m.ord[x]]}`;
    const lines=[...P.hi.map(s=>this.fill(s)),this.fill(sure?P.sure:P.unsure,{x:xs,p}),this.fill(P.bye)];return {id,x,p,lines};},
  /* what the host says about HOW you answered: on the buzzer, in a hurry, with or against your phone friend / the audience */
  reactTo(d,ok){const S=this.st,m=this.m(),R=[];if(d<0)return "";const tot=QS_TIME[qsTier(m.k)]*1000,left=S.ansLeft||0;
    if(m.hint){const nm=(SPK[m.hint.id]||{name:"丹师傅"}).name,fol=d===m.hint.x,xs=QS_ABC[m.hint.x];
      R.push(ok&&fol?QSL.fRight:ok?QSL.fIgnoreRight:fol?(QSL.fWrong[m.hint.id]||QSL.fWrong.coach):QSL.fIgnoreWrong);S._f={f:nm,x:xs};}
    else if(m.aud){const top=m.aud.indexOf(Math.max(...m.aud)),fol=d===top;if(!ok&&fol)R.push(QSL.audWrong);else if(ok&&!fol)R.push(QSL.audAgainst);}
    if(!R.length&&left>tot-3000&&qsTier(m.k)>0)R.push(this.line(QSL.fast));
    if(!R.length&&left<3000)R.push(this.line(QSL.clutch));
    const f=S._f||{};S._f=null;return R.length?this.fill(R[0].replace(/\{f\}/g,f.f||"").replace(/\{x\}/g,f.x||"").replace(/\{s\}/g,Math.max(1,Math.ceil(left/1000)))):"";},
  reveal(d){const S=this.st,m=this.m(),Q=this.q();if(!Q)return;const ri=m.ord.indexOf(Q.a),cs=`${QS_ABC[ri]}. ${Q.o[Q.a]}`;try{AU.trkRate(1);}catch(e){}S.sel=d;S.rightD=ri;S.lastQ=Q;S.lastOrd=m.ord;S.react=this.reactTo(d,d===ri);
    if(d===ri){m.k++;m.bank=QS_LAD[m.k-1];S.fact=Q.x;
      if(m.k>=20){S.host="excited";S.me="surprised";S.say=this.fill(QSL.win);this.finish(QS_LAD[19],"win");return;}
      S.phase="right";S.host="correct";S.me="smile";S.say=this.fill(this.line(QSL.right,QSL.rightShort),{a:m.bank});if(QS_SAFE.includes(m.k-1))S.safe=this.fill(QSL.safeAt[QS_SAFE.indexOf(m.k-1)],{a:m.bank});else S.safe="";m.cq=null;save();this.draw();S.bump=1;return;}
    S.host="wrong";S.me="sad";S.fact=Q.x;const sf=qsSafe(m.k);S.say=this.fill(this.line(d<0?QSL.timeout:QSL.wrong),{c:cs});S.post=this.fill(sf?QSL.home:QSL.zero,{a:sf});S.shake=1;this.finish(sf,"lose");},
  finish(amt,how){const S=this.st,m=this.m(),Q=qsState(G);this.stopTimer();m.done=true;m.win=amt;m.how=how;m.cq=null;G.cash+=amt;Q.shows++;Q.lastWin=amt;Q.best=Math.max(Q.best||0,m.k||0);S.phase="end";S.amt=amt;
    if(amt>0)toast(`从节目获得奖金 ${fmt(amt)}`);save();this.draw();},
  meImg(e){const L=G.avatar||{gender:G.player.gender};const u=typeof MGRP!=="undefined"?MGRP.url(L,e,()=>{if(this.st)this.draw();}):"";if(u)this.lastMe=u;return u||this.lastMe||"";},
  draw(){const S=this.st,el=document.getElementById("qshow"),m=this.m();if(!S||!el||!m)return;const qk=S.phase+":"+(m.k||0);if(qk!==this.lastQk){this.lastQk=qk;this.arm();}const k=m.k||0,Q=this.q()||(S.phase==="right"?S.lastQ:null),t=qsTier(Math.min(19,k));
    const me=this.meImg(S.me==="normal"?"normal":S.me);
    const lad=`<ol class="qs-lad">${QS_LAD.map((a,i)=>`<li class="${i===k&&S.phase!=="end"?"on":""} ${i<k?"ok":""} ${QS_SAFE.includes(i)?"sf":""}"><span>${i+1}</span><b>${fmt(a)}</b></li>`).reverse().join("")}</ol>`;
    const krok=`<div class="qs-krok ${S.shake?"shake":""} ${S.phase==="right"||S.phase==="end"&&S.amt>=QS_LAD[19]?"hop":""}">${"<i></i>".repeat(7)}</div>`;
    const stage=`<div class="qs-stage"><div class="qs-pod me"><div class="qs-fig">${me?`<img src="${me}" alt="">`:`<div class="qs-sil"></div>`}</div><div class="qs-plate">${esc(ME(G))}</div></div>
      <div class="qs-pod host"><div class="qs-fig"><img src="${ASSET}qhost_${S.host||"smile"}_half.webp" alt=""></div><div class="qs-plate">${QS_HOST}</div></div>${krok}</div>`;
    const say=`<div class="qs-say"><small>${QS_HOST}</small><p>${esc(S.say||"")}</p>${S.heck&&S.phase==="q"&&m.aud?`<p class="qs-heck">${esc(S.heck)}</p>`:""}${S.react&&(S.phase==="right"||S.phase==="end")?`<p class="qs-heck">${esc(S.react)}</p>`:""}</div>`;
    let body="";
    if(S.phase==="intro")body=`<div class="qs-foot"><button class="btn primary" data-qs="introNext">${S.step>=S.intro.length-1?"开始！▸":"继续 ▸"}</button></div>`;
    else if(S.phase==="end"){body=`<div class="qs-end"><p class="qs-amt ${S.amt?"":"zero"}">${S.amt?"+"+fmt(S.amt):"฿0"}</p>${S.post?`<p class="meta center">${esc(S.post)}</p>`:""}${S.fact&&m.how==="lose"?`<p class="qs-fact">💡 ${esc(S.fact)}</p>`:""}<p class="meta center">${esc(this.fill(QSL.bye))}</p><div class="qs-foot"><button class="btn primary" data-qs="close">回拳馆 ▸</button></div></div>`;}
    else if(Q){const ord=S.phase==="right"?S.lastOrd:m.ord,cut=m.cut||[],live=S.phase==="q";
      const info=S.phase==="right"?`<div class="qs-info"><span>通过第 <b>${k}</b>/20 题</span><span>手上 <b class="goldt">${fmt(m.bank)}</b></span></div>`:`<div class="qs-info"><span>第 <b>${k+1}</b>/20 题</span><span>挑战 <b class="goldt">${fmt(QS_LAD[k])}</b></span><span>${k?`手上 ${fmt(m.bank)}`:""}${QS_SAFE.some(i=>i<k)?` · 保底 ${fmt(qsSafe(k))}`:""}</span></div>`;
      const tot=QS_TIME[t]*1000,lf=S.left||0;
      const timer=S.phase==="q"||S.phase==="phone"||S.phase==="call"||S.phase==="quitask"?`<div class="qs-time ${S.phase!=="q"?"pause":""}"><i style="width:${Math.max(0,lf/tot*100)}%"></i><b>${Math.ceil(lf/1000)}</b></div>`:"";
      const opts=`<div class="qs-opts">${ord.map((oi,d)=>{const c=[cut.includes(d)?"qcut":"",S.sel===d&&S.phase==="lock"?"lock":"",(S.phase==="right"||S.phase==="end")&&d===S.rightD?"right":"",S.phase==="end"&&S.sel===d&&d!==S.rightD?"bad":""].join(" ");
        return `<button class="qs-o ${c}" data-qs="ans" data-v="${d}" ${!live||cut.includes(d)?"disabled":""}><i>${QS_ABC[d]}</i><span>${cut.includes(d)?"":esc(Q.o[oi])}</span>${m.aud&&!cut.includes(d)&&S.phase!=="right"?`<em style="--p:${m.aud[d]}%">${m.aud[d]}%</em>`:""}</button>`;}).join("")}</div>`;
      const hint=m.hint&&S.phase==="q"?`<p class="qs-hint">📞 ${esc((SPK[m.hint.id]||{name:"丹师傅"}).name)}: ${QS_ABC[m.hint.x]}${m.hint.p?` (${m.hint.p}%)`:""}</p>`:"";
      let ctl="";
      if(S.phase==="q")ctl=`<div class="qs-life"><button class="qs-l" data-qs="cut" ${m.used.c?"disabled":""}>✂️<small>删到剩2个</small></button><button class="qs-l" data-qs="aud" ${m.used.a?"disabled":""}>📣<small>问观众</small></button><button class="qs-l" data-qs="phone" ${m.used.p?"disabled":""}>📞<small>打给亲近的人</small></button><button class="qs-l stop" data-qs="quit">🏳️<small>${k?`到此为止，拿 ${fmt(m.bank)}`:"我要回去"}</small></button></div>`;
      if(S.phase==="quitask")ctl=`<div class="qs-foot"><button class="btn" data-qs="quitNo">继续！</button><button class="btn primary" data-qs="quitYes">拿 ${fmt(m.bank)} 回家</button></div>`;
      if(S.phase==="right")ctl=`${S.safe?`<p class="qs-safe">🛡️ ${esc(S.safe)}</p>`:""}${S.fact?`<p class="qs-fact">💡 ${esc(S.fact)}</p>`:""}<div class="qs-foot"><button class="btn primary" data-qs="go">下一题，挑战 ${fmt(QS_LAD[k])} ▸</button></div><p class="meta center">想停了？下一题可以按 🏳️ — 目前手上有 ${fmt(m.bank)}</p>`;
      if(S.phase==="phone")ctl=`<div class="qs-phone"><p class="meta center">要打给谁呢？（通话时时间会暂停）</p><div class="qs-fr">${this.friends().map(id=>`<button class="qs-f" data-qs="call" data-v="${id}"><img src="${faceSrc(id,"happy")}" alt=""><small>${esc((SPK[id]||{name:"丹师傅"}).name)}</small></button>`).join("")}</div><div class="qs-foot"><button class="btn ghost" data-qs="phoneBack">不打了</button></div></div>`;
      if(S.phase==="call"){const c=S.call,nm=(SPK[c.id]||{name:"丹师傅"}).name,last=S.callI>=c.lines.length-1;ctl=`<div class="qs-callbox"><img src="${faceSrc(c.id,S.callI===c.lines.length-2?"happy":"flustered")}" alt=""><div><small>📞 ${esc(nm)}</small><p>${esc(c.lines[S.callI])}</p></div></div><div class="qs-foot"><button class="btn primary" data-qs="callNext">${last?"挂断电话 ▸":"继续 ▸"}</button></div>`;}
      body=`${info}${timer}<div class="qs-q"><p>${esc(Q.q)}</p></div>${hint}${opts}${ctl}`;}
    el.innerHTML=`<div class="qs-wrap"><div class="qs-main"><div class="qs-top"><span class="qs-air">● ON AIR</span><h2>电台问答节目<br><b>七个石臼</b></h2><span class="qs-fm">FM 99.7</span></div>${stage}${say}${body}</div>${lad}</div>`;
    S.shake=0;const on=el.querySelector('.qs-lad li.on');if(on&&getComputedStyle(el.querySelector('.qs-lad')).flexDirection==='row-reverse'){const L=on.parentElement;L.scrollLeft=on.offsetLeft-L.clientWidth/2+on.clientWidth/2;}}
};
const qsTier=k=>k<5?0:k<10?1:k<15?2:3;
const qsSafe=k=>{let s=0;for(const i of QS_SAFE)if(i<k)s=QS_LAD[i];return s;};

/* v1.91.153 (Man): the contestant talks back — a sigh, a mutter, a jab at Pa Piak, under the host's line */
const QS_ME={
 q:["（这题……在等选手上场的时候，好像在哪里读过）","（照丹师傅教的，深呼吸……吸……吐……）","（为什么摄影棚的灯，比拳台的灯还热啊）","（丹师傅一定在听电台，不能乱回答）","（冷静……这不是考试，只是几万铢而已）"],
 qh:["等等等等，时钟是不是走得比平常快？老大！","老大，先别说话，让我想一下就好！","（脑袋一片空白，跟全新的缠手带一样）"],
 lock:["我已经决定了……不用把声音拖那么长啦，老大","（心跳比选手争腰带的时候还快）","老大……拜托，公布答案之前不要露出悲伤的表情","（要是答错，回去会被卡蒂笑一个月）"],
 right:["呼……又活过一题了","老大每次都先发出悲伤的声音，心脏会停的！","答对了！回去请全馆的人吃烤肉火锅吧！","（笑到牙龈都干了）","丹师傅！有在听吗！？又答对了！"],
 cut:["就算只剩两个……头还是很痛","（剩下的两个，长得一模一样）"],
 aud:["问观众吧……希望今天的观众，不是对手拳馆的应援团","（为什么最前排的人，笑得那么诡异）"],
 phone:["求救吧……拜托，接电话","（希望对方不是正在练习）"],
 quitask:["（是手上的钱……还是林子里的鸟……为什么现在问啊，老大）"],
 win:["这是真的吧……谁来捏我一下！","四万铢！全馆的沙袋都可以换新的了！"],
 lose:["（长长的叹气）会被丹师傅笑一整年吧","呼……算了，至少上过电台了","这题太难了吧，老大！是谁出的！"],
 quit:["今天就到这里，拳馆的电费也得付","（用赢家的步伐走出摄影棚……虽然没有拿到四万铢）"]};
{const _d=QS.draw;QS.draw=function(){_d.call(this);try{const S=this.st,m=this.m();if(!S||!m)return;
  const used=m.used||{};const key=S.phase==="end"?(m.how||"lose"):S.phase==="q"?(S.hurried?"qh":used.c&&!S.myC?"cut":used.a&&!S.myA?"aud":"q"):S.phase;
  if(key==="cut")S.myC=1;if(key==="aud")S.myA=1;
  const kk=key+"|"+(m.k||0);
  if(kk!==S.myK){S.myK=kk;const L=QS_ME[key];S.my=L&&(key!=="q"||Math.random()<.45)?L[Math.floor(Math.random()*L.length)]:null;}
  if(!S.my)return;const box=document.querySelector("#qshow .qs-say");if(!box||box.querySelector(".qs-my"))return;
  const p=document.createElement("p");p.className="qs-my";const b=document.createElement("b");b.textContent=`${ME(G)}: `;p.appendChild(b);p.appendChild(document.createTextNode(S.my));box.appendChild(p);}catch(e){}};}

/* v1.91.155 (Man): phone calls and Pa Piak's jokes play as ordinary story cutscenes (the show steps aside, then comes back) */
const QS_CUT=(steps,done,bg)=>{try{const S=QS.st;if(S){S.log=S.log||[];for(const x of steps){if(!x.t||typeof x.t!=="string")continue;const who=x.n==="npc"?x.who:x.n==="me"?""+ME(G):x.n==="nar"?"":x.n==="coach"?"丹师傅":((SPK[x.n]||{}).name||"");if(who&&who!==QS_HOST)S.log.push({who,t:x.t,c:x.n==="me"?"m":"f"});}}}catch(e){}document.body.classList.add("qs-cutting");   /* the show dims behind; the scene's own background is hidden */
  const back=()=>{document.body.classList.remove("qs-cutting");QS.arm();done&&done();};
  try{playScene(steps,back,{bg:bg||"tvstudio",look:"casual"});}catch(e){console.error("qs cut",e);back();}};
const QS_PICK=a=>a[Math.floor(Math.random()*a.length)];
const QS_TEASE=["公布答案之前……{n}，您对“{c}”有多少把握？十分满分，十分吗？","“{c}”……听到这个答案，后台的工作人员全部都沉默了","{n}，万一错了……请别担心，我们准备了嗅盐","让我看看{n}的表情……嗯……这个表情……完全看不出来","“{c}”是吧……不改了吧？决定了吧？是真的吧？……只是问问而已，已经不能改了"];
const QS_ME_TEASE=["把握……一半","老大，告诉我答案，拜托","（双腿发抖地点了点头）","十分满分！……九分半也可以啦","老大，不要用那种表情看我！"];
const QS_DRAG=["正确答案是……咚……咚咚……咚咚咚咚咚……","请冷静哦，{n}……咚咚咚咚咚……咚咚咚咚……","{n}的答案是……（憋气三秒）……咚咚咚咚……","在家收听的各位，也请一起紧张哦……咚……咚……咚咚咚咚咚咚……","因为没有音效，所以由老大我自己来……咚咚咚咚咚……咚！"];
{const _d=QS.draw;QS.draw=function(){const S=this.st,m=this.m();
  if(S&&m&&S.phase==="call"&&S.call&&!S.callScene){S.callScene=1;const c=S.call,n=c.lines.length,nm=(SPK[c.id]||{name:"丹师傅"}).name;
    const say=(t,i)=>c.id==="coach"?{n:"coach",t}:{n:c.id,f:i===n-2?"happy":i===0?"surprised":"flustered",l:"casual",t};
    QS_CUT([{n:"nar",t:`📞 嘟……嘟……已接通：${nm}（诗里猜拳馆）`},...c.lines.map(say)],()=>{if(this.st!==S)return;S.callScene=0;S.callI=n-1;this.act("callNext");});_d.call(this);return;}
  _d.call(this);
  /* v1.91.156 (Man): the middle box is a running log — host lines, jabs, the contestant's mutters and each result */
  if(S&&m){S.log=S.log||[];const add=(who,t,c)=>{if(!t)return;const L=S.log,last=L[L.length-1];if(last&&last.t===t)return;L.push({who,t,c:c||""});if(L.length>30)L.shift();};
    if(S.say!==S.lgSay){S.lgSay=S.say;add(QS_HOST,S.say,"h");}
    if(S.heck&&S.heck!==S.lgHeck){S.lgHeck=S.heck;add("观众席",S.heck,"a");}
    if(S.react&&S.react!==S.lgReact){S.lgReact=S.react;add(QS_HOST,S.react,"h");}
    if(S.my&&S.my!==S.lgMy&&S.phase!=="right"&&S.phase!=="end"){S.lgMy=S.my;add(""+ME(G),S.my,"m");}
    const rk=S.phase+"|"+(m.k||0);if((S.phase==="right"||S.phase==="end")&&S.lgRes!==rk){S.lgRes=rk;const how=S.phase==="end"?(m.how||"lose"):"right";
      add("结果",how==="right"?`✓ 答对 · 通过第${m.k}题 · 手上 ${fmt(m.bank)}`:how==="win"?`🏆 20题全部答对！${fmt(S.amt||0)}`:how==="quit"?`🏳 退出 · 拿 ${fmt(S.amt||0)}`:`✗ 答错 · 带回家 ${fmt(S.amt||0)}`,how==="right"||how==="win"?"r":"x");}
    const box=document.querySelector("#qshow .qs-say");if(box){box.classList.add("qs-log");box.innerHTML=`<small>${QS_HOST} · 节目记录</small><div class="qs-logl">${S.log.slice(-6).map(e=>`<p class="lg-${e.c}"><b>${esc(e.who)}:</b> ${esc(e.t)}</p>`).join("")}</div>`;const l=box.querySelector(".qs-logl");if(l)l.scrollTop=l.scrollHeight;}}
  /* every reveal is a cutscene: Pa Piak drags it out, then right or wrong, his jab if he has one, and the contestant's answer */
  if(S&&m&&(S.phase==="right"||S.phase==="end")&&S.revK!==S.phase+"|"+(m.k||0)){S.revK=S.phase+"|"+(m.k||0);
    const key=S.phase==="end"?(m.how||"lose"):"right",H=(img,t)=>({n:"npc",who:QS_HOST,img:"qhost_"+img,t}),steps=[];
    const Q=S.lastQ,od=S.lastOrd,ch=Q&&od&&S.sel>=0&&S.sel!=null?`${QS_ABC[S.sel]}. ${Q.o[od[S.sel]]}`:"";
    /* v1.91.535: twenty full reveals a show was too many to sit through — the first show, every fifth question and the final verdict play in full; the rest are two lines, and one skip shortens the rest of the show */
    const brief=key==="right"&&(S.skp||(qsState(G).shows>0&&(m.k||0)%5!==0));
    if(!brief&&key!=="quit"&&ch&&Math.random()<.65){steps.push(H("suspense",QS_PICK(QS_TEASE).replace(/\{n\}/g,ME(G)).replace(/\{c\}/g,ch)));steps.push({n:"me",t:QS_PICK(QS_ME_TEASE)});}
    if(key!=="quit")steps.push(H("suspense",QS_PICK(QS_DRAG).replace(/\{n\}/g,ME(G))));
    // Cue the result only when the host reaches the verdict, after all suspense lines.
    if(key!=="quit")steps.push({fx:()=>{
      if(this.st!==S)return;
      const ok=key==="right"||key==="win";
      try{AU.sting(ok?"ok":"ng");}catch(e){}
      try{AU.sfx(key==="win"?"champ":ok?"level":"miss");}catch(e){}
    }});
    if(S.say)steps.push(H(S.host||"smile",S.say));if(S.react&&!brief)steps.push(H(S.host||"smile",S.react));
    const L=QS_ME[key];if(L&&!brief)steps.push({n:"me",t:QS_PICK(L)});
    setTimeout(()=>{if(this.st===S)QS_CUT(steps,()=>{if(this.st===S)this.draw();});},350);}};}

/* v1.91.156 (Man): the opening monologue and the audience heckle are cutscenes too (the clock is stopped while they play) */
{const _d=QS.draw;QS.draw=function(){const S=this.st,m=this.m();
  if(S&&m&&S.phase==="intro"&&S.intro&&!S.introScene&&S.step===0){S.introScene=1;_d.call(this);
    const steps=S.intro.map((t,i)=>({n:"npc",who:QS_HOST,img:"qhost_"+(i===S.intro.length-1?"correct":i===0?"excited":"smile"),t:this.fill(t)}));
    setTimeout(()=>{if(this.st===S)QS_CUT(steps,()=>{if(this.st!==S||S.phase!=="intro")return;S.step=S.intro.length-1;this.act("introNext");});},250);return;}
  _d.call(this);};}
{const _a=QS.act;QS.act=function(a,v){const S=this.st,m=this.m(),was=m&&m.used&&m.used.a;_a.call(this,a,v);
  if(a==="aud"&&S&&m&&!was&&m.used.a&&S.phase==="q"&&S.heck){this.stopTimer();const i=S.heck.indexOf(": ");const who=i>0?S.heck.slice(0,i):"观众席",t=i>0?S.heck.slice(i+2):S.heck;
    const steps=[{n:"nar",t:"📣 把麦克风递给观众席……"},{n:"npc",who,t},{n:"npc",who:QS_HOST,img:"qhost_excited",t:QS_PICK(QS_AUDC)},{n:"me",t:QS_PICK(QS_ME.aud)}];
    QS_CUT(steps,()=>{if(this.st===S&&S.phase==="q"){this.draw();this.startTimer();}});}};}
const QS_AUDC=["听得很清楚呢，是最前排各位专家的意见！","民意就是天意……虽然偶尔，也有迷路的天意","谢谢！工作人员送上一瓶水"];
if(typeof ACT!=="undefined"&&typeof ACT.vskip==="function"){const _v=ACT.vskip;ACT.vskip=function(){try{if(document.body.classList.contains("qs-cutting")&&QS.st)QS.st.skp=1;}catch(e){}return _v.apply(this,arguments);};}
