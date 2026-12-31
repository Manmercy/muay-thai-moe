/* v1.91.569 (Man, 28 Dec 2026): "what matters far more is the cards — add cards, and a machine for the four regions (it opens once you have won
   one region)". 44 cards on a machine of their own (GB.box "four"): Fah and Kru Daeng from the first day, then ten more for every regional cup —
   the champion, the camp girl from that part of the country, and the four province champions as pixel cards. Same price, odds and guarantee as the
   camp machine. Ships with region.js; pictures are switched on one by one in G4_READY when their files land in a/ (ssr_g4_x, ssr_g4_x_2, sr_g4_x). */
const G4_READY=["g4_bb_ssr","g4_bb_sr","g4_kati_ssr","g4_kati_sr","g4_tt_ssr","g4_tt_sr","g4_ploy_ssr","g4_ploy_sr","g4_al_ssr","g4_al_sr","g4_rin_ssr","g4_rin_sr","g4_cb_ssr","g4_cb_sr","g4_mali_ssr","g4_mali_sr","g4_fah_ssr","g4_fah_sr"];
{const N=t=>({n:"nar",t}),G5=(n,f,t)=>({n,f,l:"casual",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
const HINT={north:"四地区扭蛋机（打败北部冠军后）",isan:"四地区扭蛋机（打败东北部冠军后）",central:"四地区扭蛋机（打败中部冠军后）",south:"四地区扭蛋机（打败南部冠军后）"};
const D={
 g4_bb_ssr:{rev:1,c:"baibua",r:"SSR",zone:"north",t:"八根金指甲",q:"指甲舞要沉住气……手肘也一样哦",bg:"phrathat",at:3,steps:[
  N("天刚黑的寺院广场，十一位舞者站成两排，八根手指都戴着长长的黄铜指甲，还差一个人"),
  G5("baibua","flustered","第十二位阿姨吃坏肚子了……大家都看着我，我来不及拒绝"),
  N("五分钟后，拜布站在队伍最后面，穿着粉红色的织花筒裙，耳边插着一朵兰花"),
  N("鼓声缓，锣声慢，十二双手同时划开，最稳的是拜布那一双，每个瞬间都清楚自己的手臂在哪里"),
  N("最后一段转身时，手肘自己抬了起来，旁边的阿姨侧身躲过，观众以为是舞步，整个广场都在鼓掌"),
  G5("baibua","flustered","是手肘自己跑出去的！……阿姨躲得真好呢"),
  G5("baibua","happy","老师说我跳得有点硬……但是明年要我站第一排"),
  N("她一根一根摘下金指甲，只留下小指那根，然后把手伸到经理面前，那根松得快自己掉下来了"),
  G5("baibua","flustered","……这根太紧了，我自己摘不下来"),
  Q(["慢慢帮她取下来",N("指套很轻松就取下来了，可是拜布还没把手收回去"),G5("baibua","flustered","……真的，好紧呢")],["“真的好紧，那先戴着吧”",G5("baibua","flustered","先戴着也行，明天再摘……后天也行")])]},
 g4_bb_sr:{c:"baibua",r:"SR",zone:"north",t:"四十七瓣莲花",bg:"market_morning",at:2,steps:[
  N("做纸伞的村子，几百把伞在广场上晒太阳，拜布拿到一把空白的白伞和一支画笔"),
  G5("baibua","happy","我要画莲花，很简单，我每天都看着它"),
  N("颜料滴在花瓣上一滴，她就多画一瓣盖住，又滴一滴，又盖一瓣，一个小时后，莲花有了四十七瓣"),
  G5("baibua","flustered","……开得太过头了"),
  N("做伞的大叔看了很久，问她卖不卖，他做了四十年伞，从没见过有人敢画这种花样"),
  G5("baibua","happy","不卖，第一滴是因为经理在我耳边打喷嚏，所以这把伞一人一半")]},
 g4_bb_r:{c:"baibua",r:"R",zone:"north",t:"微笑砍价",bg:"night_north",at:0,steps:[
  N("步行街上，一盏布灯五百铢，拜布双手合十，微笑，一句话也不说"),
  {n:"npc",who:"灯笼摊阿姨",t:"四百……三百五……那你到底要多少嘛！"},
  N("拜布还是在原地微笑，头往左边歪了一点点"),
  {n:"npc",who:"灯笼摊阿姨",t:"一百八！再送布袋！满意了吧！"},
  G5("baibua","happy","谢谢……我只是想问有没有别的颜色")]},
 g4_kati_ssr:{rev:1,c:"kati",r:"SSR",zone:"north",t:"一芽两叶",q:"每天打沙袋的手，也可以很轻的",bg:"mountain",at:5,steps:[
  N("雾还没散的美斯乐山，茶园一层一层延伸到看不见的地方，卡蒂穿着红色绣花棉衣，背着竹篓，摆出等钟响的架势"),
  G5("kati","happy","那位奶奶七十二岁，我已经跟她下战书了！半小时，谁的竹篓先满谁就赢！"),
  N("半小时后，卡蒂的竹篓满出来了，奶奶的只有一半，卡蒂高举双手"),
  {n:"npc",who:"茶园奶奶",t:"哎哟孩子，你摘的全是树枝和老叶子，做茶只要嫩芽和旁边两片叶子"},
  G5("kati","flustered","……我是被一致判负了吗"),
  N("她倒空竹篓重新开始，这次慢慢伸手，打沙袋打得长茧的指尖一芽一芽地摘，没有弄伤一片叶子"),
  G5("kati","happy","原来要这么轻……我的手一直都在做用力的事，今天才知道它也可以很轻"),
  N("奶奶用第二篓茶叶泡了一壶，卡蒂双手把第一杯递给经理"),
  G5("kati","flustered","这杯里有十一个嫩芽，我数过……要慢慢喝哦"),
  Q(["一小口一小口喝",N("一杯喝完，雾已经降到茶园里，卡蒂在旁边倒数，数到第三芽，她就不数了")],["分她半杯",G5("kati","flustered","五芽半！……我喝五芽，经理喝六芽，您个子比较大")])]},
 g4_kati_sr:{c:"kati",r:"SR",zone:"north",t:"十七分钟的蛋",bg:"mountain",at:1,steps:[
  N("占宋温泉，到处都是蒸汽，大家把装蛋的篮子放下去就去散步，只剩卡蒂蹲着守在那里"),
  G5("kati","happy","大叔说刚好十七分钟，蛋白像果冻，蛋黄黏黏的，我用回合计时，一回合三分钟"),
  N("第五回合，她眼睛都没眨，路过的人开始停下来，围成一圈一起紧张"),
  G5("kati","angry","还有十秒！九！八！"),
  N("整个温泉的人一起倒数，数到零的瞬间篮子提出水面，掌声雷动"),
  G5("kati","happy","这颗最漂亮，给经理……破的我自己吃，我本来就想吃破的")]},
 g4_kati_r:{c:"kati",r:"R",zone:"north",t:"在陌生城市晨跑",bg:"lampang_street",at:0,steps:[
  N("陌生城市的早上六点，卡蒂出去跑三公里，七点半了还没回来"),
  N("八点，一辆卖菜的三轮车停在旅馆门口，卡蒂坐在高丽菜堆上"),
  G5("kati","flustered","我只转错一次弯！……然后又转错了六次"),
  {n:"npc",who:"卖菜阿姨",t:"这孩子帮我推上了三个坡，工钱我用青菜付"},
  G5("kati","happy","今天就算练过腿了！经理，三公斤青菜可以放后车厢吗")]},
 g4_tt_ssr:{rev:1,c:"tabtim",r:"SSR",zone:"isan",t:"鬼脸面具底下",q:"找不到我的话，听笑声就对了",bg:"fair_fest",at:4,steps:[
  N("鬼脸节的队伍挤满街道，几百个面具，牛铃叮当响，塔婷在头十分钟就消失在队伍里"),
  N("经理站着找，每个人都戴面具，每个人都在跳舞，没有一个像塔婷"),
  N("一只鬼跳着靠过来，用木剑戳了经理肩膀两下，又跳着跑掉"),
  N("然后那只鬼被自己的脚绊到，笑得整个队伍都回头"),
  N("她把面具推到头顶，红发被汗水打湿，五颜六色的碎布衣在身边飘动"),
  G5("tabtim","happy","被认出来了！？我明明一个字都没说！"),
  G5("tabtim","flustered","戴上面具就没人知道你是谁，我还以为会寂寞……结果你听笑声就找到我了"),
  N("她把另一个面具扣到经理头上，拉着冲进队伍中间"),
  G5("tabtim","happy","换我找你！不可以笑哦！……看，已经笑了！"),
  Q(["跳得越像鬼越好",N("塔婷走过去两趟，然后停在队伍里唯一一只跟不上拍子的鬼面前"),G5("tabtim","happy","找到了！哪有鬼不会跳舞的！")],["偷偷绕到她背后",G5("tabtim","flustered","……你在哪？我看不到你了……喂"),N("你用刚才那把木剑，戳了戳她肩膀两下"),G5("tabtim","happy","吓死我了！……手牵好，不准再不见")])]},
 g4_tt_sr:{c:"tabtim",r:"SR",zone:"isan",t:"车轮大锅炒米粉",bg:"night_isan",at:0,steps:[
  N("塔婷从庙会借来一口锅，跟卡车轮子一样宽，锅铲跟船桨一样长"),
  G5("tabtim","happy","呵叻炒米粉要多炒一点！炒少了不好吃！"),
  G5("ploy","pout","多给谁"),
  G5("tabtim","happy","给路过的人！"),
  N("一小时后，路过的人排队排到巷口，有摩的司机，有警察，还有塔婷明天的对手"),
  G5("ploy","flustered","……那是你明天的对手"),
  G5("tabtim","happy","可是人家饿了嘛！明天再互踢就好！")]},
 g4_tt_r:{c:"tabtim",r:"R",zone:"isan",t:"有节奏的鼾声",bg:"night_isan",at:0,steps:[
  N("称重前一晚的选手宿舍，中间那间传来鼾声，刚好合上摩兰鼓的节拍"),
  G5("mali","happy","睡得好舒服～像有人在哄我睡"),
  G5("rin","happy","我录下来了，每分钟一百二十拍，一次都没漏"),
  N("早上，塔婷把录音听完，点了点头"),
  G5("tabtim","happy","谁打的鼾，好带劲！……咦，不是我啦！")]},
 g4_ploy_ssr:{rev:1,c:"ploy",r:"SSR",zone:"isan",t:"紫色花田",q:"颜色很像我吧……说啊，我想听",bg:"hill",at:4,steps:[
  N("凌晨四点十五分，珀洛伊已经在车边等着，说要去跑步，却穿着丝绸筒裙和拖鞋"),
  G5("ploy","pout","慢跑而已……在山上……刚好离花田很近，碰巧"),
  N("猜也蓬府，薄雾盖着整片姜荷花山坡，粉紫色一直延伸到悬崖边"),
  N("珀洛伊没有跑，沉默了很久，然后蹲下来，紫色裙摆铺在湿草地上"),
  N("她用指尖轻轻碰了一朵花，笑了，是任何对手都没见过的笑容"),
  G5("ploy","flustered","……别看，我只是看它结不结实"),
  N("经理问她是不是特地来的，珀洛伊沉默了整整一个回合"),
  G5("ploy","happy","出发前我就在地图上做了记号，谁问都打算说是来跑步……可是你问了，我只好说实话"),
  G5("ploy","flustered","颜色很像我吧……说啊，我想听"),
  Q(["“像”",G5("ploy","flustered","……再说一次"),N("你又说了一次，珀洛伊把脸转向悬崖，就那样站到太阳升起")],["“不像，花没这么凶”",G5("ploy","pout","……跑回车上，现在，跑两趟"),N("她语气很凶，可是耳后别着一片紫色花瓣，不知道是什么时候插上的")])]},
 g4_ploy_sr:{c:"ploy",r:"SR",zone:"isan",t:"唱整晚的风筝",bg:"night_isan",at:2,steps:[
  N("武里南的第一阵凉风，村民傍晚放起响风筝，风筝头上的贝叶片被风一吹，就会唱上整晚的歌"),
  G5("ploy","happy","让我试试"),
  N("珀洛伊双手握线，拉了一下，风筝冲得比谁都高，线绷得连歌都变了调"),
  {n:"npc",who:"风筝大叔",t:"姑娘，松一点！风筝不是对手啊！"},
  N("线啪地断了，风筝飘进黑暗里，还在唱歌"),
  G5("ploy","sad","……我太用力了"),
  N("第二天早上有人骑摩托车把风筝送回来，它掉在三个村子外，大叔说这是新纪录"),
  G5("ploy","happy","三个村子……帮我记下来")]},
 g4_ploy_r:{c:"ploy",r:"R",zone:"isan",t:"兔子睡衣",bg:"night_isan",at:0,steps:[
  N("珀洛伊的行李跟别的巴士走了，唯一还开着的店只剩一种睡衣，兔子图案，帽子上有耳朵"),
  G5("ploy","pout","就一晚，没人会看到"),
  N("凌晨两点火警响了，因为有人在房间烤鱿鱼，整个旅馆的人都站到停车场"),
  {n:"npc",who:"旅馆员工",t:"不好意思，您是珀洛伊吧……可以拍张照吗"},
  G5("ploy","flustered","……耳朵也要拍进去")]},
 g4_al_ssr:{rev:1,c:"alicia",r:"SSR",zone:"central",t:"没有摄影师的泰服",q:"没有一个人找我合照，今天真是太棒了",bg:"ayutthaya",at:5,steps:[
  N("大城河边的寺庙，最后一道光，塔身排成一列橘红色，广场上满是穿泰服拍照的人"),
  G5("alicia","happy","工作人员都回去了，全部，我说我头痛……I lied."),
  N("她自己到寺门口的店租了衣服，蓝色披肩，三百铢，发型还是原来的样子，因为没有造型师"),
  G5("alicia","flustered","平常每三分钟就有人帮我整理披肩，现在歪了对吧……就这样放着吧"),
  {n:"npc",who:"观光客阿姨",t:"小姑娘，帮阿姨拍张照好吗"},
  N("艾丽西亚愣了半秒，然后放声大笑，橘色的光洒满她的金发"),
  G5("alicia","happy","阿姨，背挺直一点，下巴收一下，Perfect! ……角度我很懂的，这是我的本行"),
  G5("alicia","flustered","没有一个人找我合照……这是我这个月最好的一天"),
  G5("alicia","happy","你可以拍一张，不用传给我，Keep it."),
  Q(["趁披肩歪着的时候拍",G5("alicia","flustered","现在拍吗！……好吧，歪的反而更好看")],["放下手机，不拍",N("艾丽西亚等了三秒快门声，然后回过头"),G5("alicia","flustered","……你要用记的吗 That's cheating.")])]},
 g4_al_sr:{c:"alicia",r:"SR",zone:"central",t:"没有麦克风的船歌",bg:"amphawa",at:4,steps:[
  N("寺前的运河，船歌社的八位奶奶邀艾丽西亚上船，只有一副响板，没有麦克风，没有歌词"),
  G5("alicia","happy","我可是靠唱歌吃饭的，Easy."),
  N("八十二岁的奶奶即兴来了一段，调侃金发，调侃拳套，押韵押得刚刚好，整条运河都在欢呼"),
  G5("alicia","flustered","…She destroyed me."),
  N("艾丽西亚打着响板回唱，漏了两拍，奶奶拍着膝盖大笑，然后一字一句教到天黑"),
  G5("alicia","happy","我输给八十二岁的奶奶，也没有人能帮我剪辑……下星期我要来复仇")]},
 g4_al_r:{c:"alicia",r:"R",zone:"central",t:"Not Spicy",bg:"night_central",at:0,steps:[
  N("路边的丛林咖喱摊，老板问能不能吃辣，艾丽西亚摘下墨镜"),
  G5("alicia","happy","Of course. 我是泰国人"),
  G5("alicia","pout","（第一口）Not spicy."),
  G5("alicia","pout","（第二口）……不辣"),
  N("第三口没有话了，只有桌子底下伸过来要水的手，脸还是美得像杂志封面"),
  G5("alicia","flustered","……不准告诉别人，Water. Now.")]},
 g4_rin_ssr:{rev:1,c:"rin",r:"SSR",zone:"central",t:"十一点的光",q:"我只漏了一个变量，云",bg:"temple",at:5,steps:[
  N("碧武里的大山洞，洞顶的石孔每天只有短短一段时间会透光，琳已经算了三页太阳角度"),
  G5("rin","happy","十点五十二分，光会刚好落在大厅中央，站在这里，不要动"),
  N("十点五十二分，没有光，十一点零五分还是没有，琳把纸翻来翻去"),
  G5("rin","sad","……我只漏了一个变量，云"),
  N("她把纸折好收起来，坐在石阶上，摘下眼镜擦拭，已经不再等什么了"),
  N("然后云移开了，整道光柱刚好落在琳坐的地方，空气里的灰尘在她身边变成金色"),
  G5("rin","flustered","……我看不清楚，眼镜在手上……漂亮吗"),
  N("经理说很漂亮，琳转过头，才发现经理看的不是光"),
  G5("rin","flustered","……这个答案，我没有栏位可以填"),
  Q(["拿过她手上的眼镜，替她戴上",N("琳眨了两下眼，世界变清楚了，你的脸也是，比她计算的还要近"),G5("rin","flustered","……近了十二公分，不准后退哦")],["“那就先空着”",G5("rin","happy","那就留空……这一页，我已经折好角了")])]},
 g4_rin_sr:{c:"rin",r:"SR",zone:"central",t:"撞了三条船",bg:"amphawa",at:1,steps:[
  N("上午的水上市场，琳拿着船桨上船，脑中有浮力公式，信心百分之九十八"),
  G5("rin","happy","左边划两下，船会右转十五度"),
  N("船右转十五度，直直撞上卖炸香蕉的船，砰"),
  {n:"npc",who:"卖炸香蕉的阿姨",t:"没关系！买一包就扯平了"},
  N("十分钟后，琳又撞了咖啡船和花船，她的船上有炸香蕉、冰黑咖啡和一把万寿菊"),
  G5("rin","flustered","……新数据，如果撞遍每条船，我们就有营养均衡的早餐了")]},
 g4_rin_r:{c:"rin",r:"R",zone:"central",t:"伴手礼第十五行",bg:"market",at:0,steps:[
  N("琳照着打印好的表格买伴手礼，十四行，十四个人，预算一铢不差"),
  G5("rin","happy","卡蒂的香蕉干，茉莉的香皂，丹师傅的药膏两罐，齐了"),
  G5("mali","happy","那琳姐自己的呢～"),
  G5("rin","flustered","……我没有把自己放进表格"),
  N("那天晚上，表格多了第十五行，是经理的字迹，旁边放着一支新的绿色笔")]},
 g4_cb_ssr:{rev:1,c:"chaba",r:"SSR",zone:"south",t:"娘惹装与螺丝刀",q:"……这件可以再穿，如果有东西要修",bg:"night_south",at:5,steps:[
  N("普吉老街，娘惹装出租店在查芭来得及摇头之前就把她拉了进去"),
  N("十分钟后她走出来，淡绿色蕾丝上衣，花卉蜡染筒裙，三枚金胸针，表情像要去打针"),
  G5("chaba","flustered","……不好走路"),
  N("老楼房前，一扇木窗只挂着一边，随风吱呀作响，查芭停下来看"),
  N("经理还没开口，螺丝刀已经从珠绣小包里拿出来了"),
  N("她站在长凳上，在红灯笼下拧紧铰链，认真得像在船坞里，蕾丝上一点污渍都没有"),
  N("屋主打开窗户，两人刚好面对面，都吓了一跳，然后窗户二十年来第一次安静地关上了"),
  G5("chaba","happy","……修好了"),
  G5("chaba","flustered","这件衣服……想让我再穿的话，弄坏点东西就行"),
  Q(["看看附近有什么可以弄坏的",N("店门口的伞啪地断了，没有人知道是谁干的"),G5("chaba","flustered","……明天，再穿")],["“想穿就穿，不用等东西坏掉”",G5("chaba","flustered","……没有要修的，那我的手做什么"),N("你伸出手，她看了好久，然后把螺丝刀收进包里")])]},
 g4_cb_sr:{c:"chaba",r:"SR",zone:"south",t:"鸟儿的擂台",bg:"market_morning",at:4,steps:[
  N("早上六点的赛鸟场，一百多个鸟笼挂成一排排，一百多个观众鸦雀无声，有裁判，有回合，有钟"),
  G5("chaba","happy","……像拳赛，但是更好"),
  N("经理问她好在哪里"),
  G5("chaba","happy","没有人问查芭问题"),
  N("旁边的大叔递来一杯茶，查芭接过来点点头，大叔也点点头，两个人就这样坐到第四回合结束"),
  {n:"npc",who:"养鸟大叔",t:"这姑娘真会聊天，跟她说话真开心"},
  G5("chaba","flustered","……新朋友")]},
 g4_cb_r:{c:"chaba",r:"R",zone:"south",t:"一根发夹",bg:"gas_station",at:0,steps:[
  N("晚上十点，拳馆的车在没人的加油站熄火，大家面面相觑，搭便车的查芭已经打开引擎盖"),
  G5("chaba","pout","……发夹"),
  N("茉莉递上发夹，珐递上手电筒，丹师傅递上没人要的建议"),
  N("三分钟后引擎发动了，查芭盖上引擎盖，把发夹还回去"),
  G5("mali","happy","查芭姐好厉害～……发夹变得黑漆漆的"),
  G5("chaba","flustered","……买新的给你，花的，对吧")]},
 g4_mali_ssr:{rev:1,c:"mali",r:"SSR",zone:"south",t:"自己漂走的竹筏",q:"要是太快有人来救，茉莉会觉得可惜的～",bg:"reservoir",at:5,steps:[
  N("天亮前的秋兰湖，雾浓得只看得见石灰岩山顶，茉莉穿着白上衣和蓝色蜡染裙，敲开水上小屋的门，邀经理去看日出"),
  G5("mali","happy","坐这个小竹筏吧～很安静，没人看得到"),
  N("聊得正开心，过了十五分钟，旁边的大竹筏变得越来越小"),
  G5("mali","flustered","经理……茉莉有绑绳子哦……绑在我们竹筏的椅子上，不是绑在码头"),
  N("没有船桨，没有手机信号，只有一包茉莉藏着打算自己吃的椰奶蛋糯米饭"),
  N("然后雾散开了，第一道光穿过岩山洒满整片湖水，茉莉把脚泡在水里，回头笑得眼睛都眯起来"),
  G5("mali","happy","要是太快有人来救，茉莉会觉得可惜的～"),
  N("二十分钟后丹师傅划船来接，脸很凶，但是先要了糯米饭吃才开始骂人"),
  G5("mali","flustered","……绳子的事，茉莉只绑错一次，真的只有一次哦～"),
  Q(["“真的只有一次？”",G5("mali","flustered","……两次。第一次没松开，茉莉只好重新绑一次")],["把最后一口糯米分给她",N("丹师傅刚好回头，那口糯米就这样没了"),G5("mali","surprised","师傅～！那口是茉莉的！")])]},
 g4_mali_sr:{c:"mali",r:"SR",zone:"south",t:"会飞的煎饼",bg:"night_south",at:1,steps:[
  N("合艾旅馆门口的煎饼摊，老板把面团甩得薄到透光，茉莉瞪大眼睛看了十分钟，老板就递给她一团面"),
  G5("mali","happy","转一转再放手对吧～很简单嘛"),
  N("第一张很薄，第二张更薄，第三张脱手，飞过摊子，盖住正在点蛋的丹师傅的头"),
  {n:"coach",t:"……谁把灯关了"},
  N("整排客人忍不住大笑，老板说卖了三十年，从没见过有人能扔这么远"),
  G5("mali","flustered","对不起师傅！……那张还能吃吗，茉莉觉得好可惜～")]},
 g4_mali_r:{c:"mali",r:"R",zone:"south",t:"有主人的贝壳",bg:"samila",at:0,steps:[
  N("茉莉在沙滩捡了满手贝壳，挑出最漂亮的一个递给经理"),
  G5("mali","happy","这个送你～是整个沙滩最漂亮的花纹"),
  N("贝壳伸出六只脚，在手掌上走着逃跑了"),
  G5("mali","flustered","啊！里面有人！对不起，茉莉没有先敲门！"),
  N("她跑去放回原来的位置，然后坐在旁边守着，直到它平安走进海里")]},
 g4_fah_ssr:{rev:1,c:"fah",r:"SSR",t:"车顶上的老虎",q:"这一格你来画……画什么都行，但是要坐在珐的老虎旁边！",bg:"river_night",at:5,steps:[
  N("凌晨一点，大家都睡了，拳馆的车顶有窸窸窣窣的声音，经理爬上去看，珐枕着手臂躺在那里，旁边是颜料盒和手电筒"),
  G5("fah","flustered","你！……小声点！上来了就躺下！"),
  N("铁皮车顶上画着一排小老虎，撑伞的，吃青木瓜沙拉的，坐船的，一个府一只，其余的格子还空着"),
  G5("fah","flustered","每个打过比赛的地方珐都画一只……没有人看过啦，谁会爬上车顶看"),
  G5("fah","happy","现在有你一个了！不准告诉别人！尤其是师傅，他会跟珐收烤漆钱！"),
  N("满天星星，珐躺在旁边笑，银色头发有一撮沾上了黄色颜料"),
  N("她把画笔递过来，指着下一个空格"),
  G5("fah","flustered","这一格你来画……画什么都行，但是要坐在珐的老虎旁边！"),
  Q(["再画一只老虎",G5("fah","happy","这是狗还是老虎！……算了，它在笑，算你过关")],["画自己拿着饭盒坐着",G5("fah","flustered","那为什么有两个饭盒……哦"),N("珐在第二个饭盒里点上黄色，说那是煎蛋")])]},
 g4_fah_sr:{c:"fah",r:"SR",t:"虎纹领航员",bg:"mountain",at:2,steps:[
  N("没有网络信号，珐抓起纸地图坐到副驾驶座，宣布自己是领航员"),
  G5("fah","happy","左边！再左边！然后……咦，地图拿反了！"),
  N("两小时后，路在悬崖尽头断了，没有拳场，只有云海和正在升起的太阳"),
  N("好一会儿没人说话，丹师傅熄了火，也下车站着看"),
  {n:"coach",t:"……拍张照吧，等到了拳场我再一次骂完"},
  G5("fah","happy","珐是故意带大家来的！……一半啦！另一半是真的迷路！")]},
 g4_fah_r:{c:"fah",r:"R",t:"七层纪念T恤",bg:"market",at:0,steps:[
  N("珐在每个府都买纪念T恤，图案全都一样，只有府名不同"),
  G5("fah","happy","哪里一样了！这件字是红的！这件更红！"),
  N("回程那天行李箱关不上，珐就把七件叠着穿，走起路来像吉祥物"),
  G5("ploy","happy","……最里面那件写什么"),
  G5("fah","flustered","……忘了！而且脱不下来！你！帮珐拉一下袖子！")]},
 g4_coach_r:{c:"coach",r:"R",t:"丹师傅没有晕车",face:"coach_face",bg:"gas_station",at:0,steps:[
  N("第一百二十七个弯，丹师傅坐得笔直，闭着眼，双手合十，已经半小时没说话"),
  G5("mali","happy","师傅在打坐吗～好平静哦"),
  {n:"coach",t:"……嗯……别……摇"},
  G5("rin","happy","脉搏一百一十二，脸色淡绿，这不是打坐"),
  N("车停了，丹师傅很有威严地走到树丛后面，回来时像换了个人"),
  {n:"coach",t:"我去拜了土地公……谁敢笑，明天跑十圈！"}]},
 g4_p_chiangrai:{c:"prov",r:"N",zone:"north",t:"十二块白布",pv:"chiangrai",who:RG_OPP.chiangrai,face:"rgc_chiangrai",ci:"rgc_chiangrai",bg:"rgring_chiangrai",at:0,steps:[
  N("清莱寄来包裹，里面是十二块叠得整整齐齐的白布，附一张纸写着『一个月一块』"),
  {n:"npc",who:RG_OPP.chiangrai,t:"你们的擂台灰尘好多，我已经三个晚上睡不着了"},
  {n:"coach",t:"……我还以为我们擂台很干净了"}]},
 g4_p_nan:{c:"prov",r:"N",zone:"north",t:"没人听见的电话",pv:"nan",who:RG_OPP.nan,face:"rgc_nan",ci:"rgc_nan",bg:"rgring_nan",at:0,steps:[
  N("南蓬打电话到拳馆，讲了四分钟，没有人听见她说什么"),
  {n:"npc",who:RG_OPP.nan,t:"（小声）……哦……对吧"},
  N("四十个桨手在电话里大喊：「她说生日快乐！」那天不是任何人的生日")]},
 g4_p_uttaradit:{c:"prov",r:"N",zone:"north",t:"一天准两次的钟",pv:"uttaradit",who:RG_OPP.uttaradit,face:"rgc_uttaradit",ci:"rgc_uttaradit",bg:"rgring_uttaradit",at:0,steps:[
  N("通迪送来一个挂钟，指针断得只剩一根，停在三点整"),
  {n:"npc",who:RG_OPP.uttaradit,t:"它一天会准两次哦，有些东西没断，却一次都不准呢"},
  G5("rin","happy","……我找不到这个逻辑的漏洞，挂起来吧")]},
 g4_p_lampang:{c:"prov",r:"N",zone:"north",t:"停马位",pv:"lampang",who:RG_OPP.lampang,face:"rgc_lampang",ci:"rgc_lampang",bg:"rgring_lampang",at:0,steps:[
  N("铁马约好星期六来拳馆，星期一才到"),
  {n:"npc",who:RG_OPP.lampang,t:"路上马儿发现了一片香蕉园"},
  {n:"coach",t:"停那边就好……喂！那是我刚种的树！"}]},
 g4_p_udon:{c:"prov",r:"N",zone:"isan",t:"精神四分钟",pv:"udon",who:RG_OPP.udon,face:"rgc_udon",ci:"rgc_udon",bg:"rgring_udon",at:0,steps:[
  N("凌晨五点拳馆电话响了，电话那头精神饱满，非常开朗"),
  {n:"npc",who:RG_OPP.udon,t:"起床没！我已经跑了十公里！现在就来打一场怎么样！"},
  N("卡蒂还没回答，就听到咚的一声，接着是鼾声，那时是五点零四分")]},
 g4_p_khonkaen:{c:"prov",r:"N",zone:"isan",t:"消失一个月的裤子",pv:"khonkaen",who:RG_OPP.khonkaen,face:"rgc_khonkaen",ci:"rgc_khonkaen",bg:"rgring_khonkaen",at:0,steps:[
  N("孔敬寄来一个箱子给丹师傅，里面是他上个月不见的旧运动裤，腰围改得刚刚好"),
  {n:"npc",who:RG_OPP.khonkaen,t:"这件松了三寸，我看不下去，就拿回来帮他改了"},
  {n:"coach",t:"我穿松的，是因为吃饱了舒服啊！"}]},
 g4_p_buriram:{c:"prov",r:"N",zone:"isan",t:"便携式打雷",pv:"buriram",who:RG_OPP.buriram,face:"rgc_buriram",ci:"rgc_buriram",bg:"rgring_buriram",at:0,steps:[
  N("赛珐没打招呼就来了，但是大家都知道，因为巷口传来了雷声"),
  {n:"npc",who:RG_OPP.buriram,t:"大叔把铁皮绑在摩托车后面了！走到哪里都有音效！"},
  N("跟在后面的警察翻了很久罚单本，最后放弃了，本子里没有这一条")]},
 g4_p_ubon:{c:"prov",r:"N",zone:"isan",t:"正在输入",pv:"ubon",who:RG_OPP.ubon,face:"rgc_ubon",ci:"rgc_ubon",bg:"rgring_ubon",at:0,steps:[
  N("天通要传讯息给拳馆，屏幕从星期一就一直显示『正在输入……』"),
  N("星期四傍晚，讯息终于跳出来了"),
  {n:"npc",who:RG_OPP.ubon,t:"吃……"},
  G5("fah","angry","吃什么！！珐等了四天了欸！！")]},
 g4_p_lopburi:{c:"prov",r:"N",zone:"central",t:"猴子的来信",pv:"lopburi",who:RG_OPP.lopburi,face:"rgc_lopburi",ci:"rgc_lopburi",bg:"rgring_lopburi",at:0,steps:[
  N("华富里寄来一个信封，里面没有信，只有香蕉皮和拳馆不见了两星期的厕所钥匙"),
  {n:"npc",who:RG_OPP.lopburi,t:"它不是我带来的哦……不过它要我帮忙道歉"},
  G5("ploy","pout","……它什么时候来过我们拳馆")]},
 g4_p_suphan:{c:"prov",r:"N",zone:"central",t:"秘籍第七十一页",pv:"suphan",who:RG_OPP.suphan,face:"rgc_suphan",ci:"rgc_suphan",bg:"rgring_suphan",at:0,steps:[
  N("素攀武里寄来一本厚厚的秘籍，书签夹在第七十一页，那一页画着整个诗里猜拳馆"),
  {n:"npc",who:RG_OPP.suphan,t:"新招式哦，叫『诗里猜赶不上车』，是我亲眼看见的呢"},
  G5("kati","flustered","……我真的只拿着一只鞋")]},
 g4_p_phetchaburi:{c:"prov",r:"N",zone:"central",t:"一点都不甜",pv:"phetchaburi",who:RG_OPP.phetchaburi,face:"rgc_phetchaburi",ci:"rgc_phetchaburi",bg:"rgring_phetchaburi",at:0,steps:[
  N("莫耿寄来十盘甜点，每盘标签都不同，『微甜』『更微甜』，一直到『不甜』"),
  {n:"npc",who:RG_OPP.phetchaburi,t:"最后一盘我没放糖哦……放了一点点……也就半公斤"},
  {n:"coach",t:"我才不胖！……再来一盘"}]},
 g4_p_chanthaburi:{c:"prov",r:"N",zone:"central",t:"使用前先敲",pv:"chanthaburi",who:RG_OPP.chanthaburi,face:"rgc_chanthaburi",ci:"rgc_chanthaburi",bg:"rgring_chanthaburi",at:0,steps:[
  N("曼库来拜访拳馆，敲了三下门，侧耳听了听才打开"),
  {n:"npc",who:RG_OPP.chanthaburi,t:"声音是空的，里面被白蚁蛀了，大概再两个月就会坏"},
  N("两个月后，丹师傅刚好靠着时门掉了，从那以后，大家用拳馆里的任何东西都会先敲一敲")]},
 g4_p_chumphon:{c:"prov",r:"N",zone:"south",t:"变轻的冰箱",pv:"chumphon",who:RG_OPP.chumphon,face:"rgc_chumphon",ci:"rgc_chumphon",bg:"rgring_chumphon",at:0,steps:[
  N("南鸥来住了一晚，早上拳馆的冰箱只剩冰块和一大包鱿鱼干"),
  {n:"npc",who:RG_OPP.chumphon,t:"不是偷哦，是交换，太好吃啦！"},
  G5("rin","happy","我算过了……鱿鱼比较贵，我们赚了")]},
 g4_p_surat:{c:"prov",r:"N",zone:"south",t:"第二条浴巾",pv:"surat",who:RG_OPP.surat,face:"rgc_surat",ci:"rgc_surat",bg:"rgring_surat",at:0,steps:[
  N("南隆寄来一条浴巾，没有信，茉莉试着裹起来，整个下午都不肯出来"),
  G5("mali","flustered","……好暖……茉莉懂了"),
  {n:"npc",who:RG_OPP.surat,t:"（电话里）……对吧"}]},
 g4_p_nakhonsi:{c:"prov",r:"N",zone:"south",t:"人偶抢接电话",pv:"nakhonsi",who:RG_OPP.nakhonsi,face:"rgc_nakhonsi",ci:"rgc_nakhonsi",bg:"rgring_nakhonsi",at:0,steps:[
  N("打电话给那空的塔隆，接电话的不是塔隆"),
  {n:"npc",who:RG_OPP.nakhonsi,t:"「哪个拳馆啊！喔，经理肚子很大的那个！」……对不起，它抢着接的，真的很对不起"},
  N("经理挂上电话，绕着拳馆跑了三圈，没告诉任何人为什么")]},
 g4_p_songkhla:{c:"prov",r:"N",zone:"south",t:"自己跟来的队伍",pv:"songkhla",who:RG_OPP.songkhla,face:"rgc_songkhla",ci:"rgc_songkhla",bg:"rgring_songkhla",at:0,steps:[
  N("萨米拉来拳馆玩，在练习擂台上梳头梳了十分钟，门口就排了三十二个人"),
  {n:"npc",who:RG_OPP.songkhla,t:"不是我叫来的哦，走到哪里队伍都会自己来"},
  {n:"coach",t:"一个人收二十！……我刚刚说出声了吗"}]}};
for(const k in D){const C=D[k],m=/^g4_([a-z]+)_(ssr|sr)$/.exec(k);CARDS[k]=Object.assign({rg:1,g4:1,need:()=>false,hint:HINT[C.zone]||"四地区扭蛋机"},C);
  if(m&&G4_READY.includes(k)){const f=m[2]+"_g4_"+m[1];CARD_ART[k]=m[2]==="ssr"?{f,f2:f+"_2",at:C.at}:{f,at:C.at};}}}
/* ---------- the machine ---------- */
/* regions won stay won: the list is kept on the save, so a new edition (cups start over) never empties the machine */
function g4Zones(G){if(!G)return [];const S=G.g4=G.g4||{z:[],pity:0,n:0};for(const r of (G.region&&G.region.cups)||[])if(!S.z.includes(r))S.z.push(r);return S.z;}
const g4On=G=>g4Zones(G).length>0;
const g4Pool=G=>{const Z=g4Zones(G);return Object.keys(CARDS).filter(k=>{const C=CARDS[k];return C.g4&&(!C.zone||Z.includes(C.zone));});};
function g4Track(G,id,isNew){try{if(typeof track==="function")track("gacha_pull",{box:"four",rarity:CARDS[id].r,card:id,is_new:isNew,spent:GACHA_COST,dust_left:G.dust||0,cards_owned:Object.keys(G.cards||{}).length});}catch(e){}}
function g4Pull(G){if(!g4On(G)||(G.dust||0)<GACHA_COST)return null;const S=G.g4;G.dust-=GACHA_COST;S.pity=(S.pity||0)+1;S.n=(S.n||0)+1;G.cards=G.cards||{};
  const pool=g4Pool(G),by=r=>pool.filter(k=>CARDS[k].r===r),x=srand(G,(S.pity*149+S.n*11)|0),pity=S.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("four",x);if(r==="SSR")S.pity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}const id=L[Math.floor(srand(G,S.n*103+9)*L.length)];
  const o=G.cards[id];if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};g4Track(G,id,true);return {id,isNew:true};}
  g4Track(G,id,false);o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;return {id,spare:o.spare,canUp:(o.lv||1)<3};}
/* v1.91.628 (Man, 1 Jan: "it should pop up when the box opens"): once per save, on the quiet camp page after the first regional title — three cards, one line, one button.
   A camp that has already drawn from it knows; the demo and the trial never see it */
function g4NewHTML(){const Z=g4Zones(G)[0],W={SSR:0,SR:1},L=Object.keys(CARDS).filter(k=>CARDS[k].g4&&CARDS[k].zone===Z&&W[CARDS[k].r]!=null&&CARD_ART[k]).sort((a,b)=>W[CARDS[a].r]-W[CARDS[b].r]).slice(0,3),n=g4Pool(G).length;
  return `<div class="g4new"><div class="g4new-c">${L.map((k,i)=>`<i style="--i:${i-1};background-image:url(${ASSET}${CARD_ART[k].f}.webp)"></i>`).join("")}</div><h2>四地区扭蛋机开放了！</h2><p>有 ${n} 张新卡在等你</p><div class="g4new-b"><button class="btn primary" data-act="g4newgo">去扭蛋机 ▸</button><button class="btn" data-act="closeModal">下次吧</button></div></div>`;}
function g4Tick(){if(typeof popQuiet!=="function"||!popQuiet()||!g4On(G)||G.g4.told)return;G.g4.told=1;try{save();}catch(e){}if(G.g4.n)return;UI.modal={type:"g4new"};render();try{AU.sfx&&AU.sfx("level");}catch(e){}try{if(typeof track==="function")track("box_open_popup",{box:"four",dust:G.dust||0});}catch(e){}}
if(typeof XMODAL!=="undefined")XMODAL.g4new=()=>({body:g4NewHTML(),foot:false});
if(typeof ACT!=="undefined")ACT.g4newgo=()=>{UI.modal=null;ACT.gopen({v:"four"});};
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{g4Tick();}catch(e){}},1500);
/* found it by herself in the album: no popup after that */
if(typeof ACT!=="undefined"&&ACT.gopen&&!ACT._g4n){ACT._g4n=1;const o=ACT.gopen;ACT.gopen=function(d){if(d&&d.v==="four"&&typeof G!=="undefined"&&G&&g4On(G))G.g4.told=1;return o.apply(this,arguments);};}
/* a cup just won: one quiet line, no letter */
if(typeof REGION!=="undefined"&&REGION.seriesResult){const o=REGION.seriesResult;REGION.seriesResult=function(G,r,p){const n=g4Zones(G).length,v=o.apply(this,arguments);
  try{const m=g4Zones(G).length;if(m>n){G.log=G.log||[];G.log.push(n?"四地区扭蛋机加入了10张新卡":"四地区扭蛋机开放了，在卡牌图鉴里可以看到");}}catch(e){}return v;};}
