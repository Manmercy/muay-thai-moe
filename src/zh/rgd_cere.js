/* v1.91.545 (Man, 25 Dec: "the accent and the way the belt is received must not be the same, they are different provinces — having a ceremony
   there gives a better experience" · "a real award ceremony" · "a stamp that says พิชิตแชมป์"):
   1) RC: sixteen belt ceremonies — the MC's own accent, a local custom for handing the belt over, the winner's own line, the province on the belt.
   2) rcAward: the ceremony the camp never got (Ladda broke up the closing one) — the week after the Naka night. The chapter ends here.
   3) rs*: the "champion beaten" stamps — pressed by the player when a regional cup is won, then kept on her card, the region row and the trophy room.
   Dialect notes: claude/dialect-research-2026-11-19.md. Ships with region.js. */

/* ---------- 1) sixteen belt ceremonies ---------- */
/* m: the MC calls the name · m2: when the camp wins this belt again · g: the handing over (narrator, "!" = the MC, "+" = the belt comes out on this line)
   ch: the province champion's part, first edition only ("@" = she speaks) · s: the winner's line · c: confetti · e: the emblem on the belt */
const RC_F={chiangrai:1};
const RC={
 chiangrai:{c:["#ffffff","#f7ce57","#cfe6f5"],
  m:N=>`清莱的乡亲们！这条腰带现在属于${N}，诗里猜拳馆！掌声大一点哦！`,m2:N=>`乡亲们！${N}又回来拿清莱的腰带咯！`,
  g:N=>["两位老奶奶把长长的白布从台阶一直铺到拳台中央，两旁的金色经幡随风飘动","!先把拳套脱掉哦。清莱的腰带，我们都是在白布上、用双手来接的",`+${N}侧身坐在白布上，老奶奶像给孙女披披肩一样替她系上腰带，再摸了摸她的头`],
  ch:["高甘跪下来把腰带扣又擦了一遍，擦得太久，裁判只好开口要回去"],
  s:{kati:"布好白……我都不敢动，怕汗滴下去！",mali:"奶奶还摸了茉莉的头～比腰带还暖～",rin:"四十二步，一步都没踩脏。……布还是白的吧？",ploy:"腰带我拿过不少，从来没有人让我坐着领……这样也挺好",fah:"珐没有弄脏哦，看到没！……欸，这是谁的脚印，不是珐的！",_:"谢谢奶奶。我会把它保养得像这块布一样干净"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`来来来！难府的乡亲们！龙舟要赢，泰拳也要赢，这才像话！难府冠军，${N}!`,m2:N=>`来来来！桨手们再站起来一次！${N}又回到难府，冲过终点咯！`,
  g:N=>["四十位桨手从入口一直坐到拳台边，排成长长一列，就像坐在同一条船上","腰带一双手接一双手地传过来，嘿哟嘿哟，从船尾传到船头，八十只手，没有一个人掉",`+船头的人把腰带像那伽头一样高高举起，然后系在${N}的腰上，正好踩在鼓点上`],
  ch:["南蓬小声说了句什么，四十位桨手齐声翻译：“她说恭喜你！”"],
  s:{kati:"四十个人为我一个人传过来……我一定不会掉的！",mali:"嘿哟、嘿哟～茉莉也可以上这条船吗～？",rin:"八十只手，用了十九秒……比快递还快",ploy:"我们拳馆也是这样同坐一条船，只是桨手少一点",fah:"珐要坐船头！……没有船吗？那骑在桨手大叔的肩膀上也行！",_:"谢谢每位桨手。这条腰带，我会一路划回拳馆"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`乡亲们！断剑披耶披猜的故乡，向斗志致敬！程逸冠军，${N}!`,m2:N=>`乡亲们！剑还是断的，可老朋友又赢回来咯！${N}!`,
  g:N=>["两位老剑师走上拳台，拔剑交叉成一道刚过头顶的剑门，右边那把断了一半","!从下面走过去吧！心不定，剑会响；心够坚定，剑就不出声！",`+${N}慢慢从剑门下走过，一点声音都没有。剑术师傅替她系上腰带，全场一起转身向雕像合十`],
  ch:["通迪拍手拍得比谁都响，结果手里那把断柄的伞又断了一截"],
  s:{kati:"塔绍派的拳法回到故乡了……请让我在这里再拜一次",mali:"从剑下走过的时候，茉莉屏住了呼吸～然后就忘了吐气～",rin:"剑断了还能打胜仗……这一个星期，我不会再说“不可能”了",ploy:"断了不等于输了……我也一直这样告诉自己",fah:"可以再走一次吗！刚才珐超帅的，没有人拍下来吗！",_:"我的心可没断！谢谢两位剑术师傅！"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`来来来，乡亲们！南邦的马车准备好游行咯！新冠军，${N}，请上马车咯！`,m2:N=>`来来来！马都认得你啦！${N}又回来坐马车咯！`,
  g:N=>["一辆缀满鲜花的马车嘚嘚地驶到拳台边，腰带像花环一样挂在马脖子上",`${N}伸手去拿，马退了一步。再伸手，马又退一步。车夫小声说，要先帮它挠挠耳朵后面`,`+挠了三下，马就低下头来，腰带自己滑进${N}的手里，马车接着载她绕场一圈`],
  ch:["@它可不会随便给人哦。连我都得每天早上帮它挠"],
  s:{kati:"好大的马！我比上场时还紧张！",mali:"嘚嘚、嘚嘚～像水灯节女王那样挥手，是这样吗～？",rin:"它喜欢的位置在左耳后面三厘米。我记下来给下一位了",ploy:"……马的耳朵后面，挺软的。别那样看我",fah:"珐可以直接骑马吗！坐车好慢！",_:"谢谢你，马儿。下次给你带草来"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`乌隆的乡亲们！新冠军，${N}！红莲湖都开花迎接你啦！今晚太开心啦！`,m2:N=>`乌隆的乡亲们！${N}又回来掏陶罐啦！`,
  g:N=>["两位老奶奶抬来一只班清风格的红色漩涡纹陶罐，放在拳台中央，腰带就盘在罐底","!这是新做的，不是千年古罐！可也别打破啦！",`+${N}把整条手臂伸进去，抓到了腰带，手却卡在罐里。台上的人一起拉，啵的一声，罐里的红莲花瓣跟着飞了出来`],
  ch:["红莲打了个哈欠，接过陶罐，抱着它又睡着了"],
  s:{kati:"我还以为要戴着陶罐回拳馆了！",mali:"满头都是花瓣～好香哦，茉莉不拍掉了～",rin:"一握拳，手就比罐口还粗。……这件事我是卡住之后才想到的",ploy:"……刚才没有人录下来吧",fah:"珐没有卡住！珐只是在跟陶罐握手！",_:"差点连陶罐一起带回家！"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`孔敬的乡亲们！连普威昂的恐龙都抬头看啦！新冠军，${N}！太厉害啦！`,m2:N=>`孔敬的乡亲们！老朋友回来看我们啦！${N}!`,
  g:N=>["白发老爷爷捧着拜喜花盘走上拳台，叫赢的和输的并肩坐下","!在我们这儿，打完就要结拜！绑了线，就是一辈子的朋友！",`+一条白棉线，把${N}和对手的手腕绑在一起，然后才系上腰带。两个人必须一起走下拳台`],
  ch:["@这条线是迈考自己纺的，解不开哦"],
  s:{kati:"刚刚还在对打，现在就是朋友了……我喜欢泰拳，就是因为这个",mali:"腰带有了，朋友也有了～一起去吃烤鸡吧～",rin:"我看过很多合约……这一份只有一条线，却是最牢的",ploy:"我没什么朋友……这条线，我不会剪掉",fah:"珐的结拜姐妹！第一个！改天珐带你去给奶奶看！",_:"谢谢老爷爷。我多带了一个朋友回家"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`武里南的声音是全东北最大的！乡亲们，为新冠军${N}呐喊吧！`,m2:N=>`武里南！上次还不够响，重来！还是那位冠军，${N}!`,
  g:N=>["全场的灯一下子全灭，鼓声大作。腰带吊着绳子从屋顶降下来，却卡在了半空中","!滑轮卡住啦！大家一起喊，喊到屋顶听见，它就下来啦！",`+全场一起喊${N}的名字三遍。第三遍时滑轮一松，腰带不偏不倚落在她肩上`],
  ch:["柱子后面，拿铁皮的大叔竖起大拇指，又免费送了一声响雷"],
  s:{kati:"全场都在喊我的名字……耳朵嗡嗡响，可是我不想让它停！",mali:"正好落在肩膀上～茉莉不是在耍帅，是吓到动不了～",rin:"一百一十二分贝。请给我一副耳塞。……不过不用停下来哦",ploy:"从来没有人这么大声喊过我的名字。……再来一次也可以哦",fah:"再大声！！还不够！！珐还听得到自己的声音！！",_:"谢谢每一个声音！喉咙干了要记得喝水哦！"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`乌汶的乡亲们！入夏节的烛光，照亮了新冠军的路！${N}！今晚真的好美啊！`,m2:N=>`乌汶的乡亲们！再把蜡烛点起来！${N}回来啦！`,
  g:N=>["场内的灯渐渐暗下，只剩烛光。一支小小的队伍慢慢走上拳台，没有一个人说话",`一个孩子把小蜡烛递给${N}，她得捧着它绕拳台走完一圈，不能让它灭`,"+蜡烛还亮着。全场同时松了一口气，雕花烛台上的腰带被轻轻捧起，安静地系到她身上"],
  ch:["@恭……","“喜！”全场帮她把话说完。烛火晃了一下，没有灭"],
  s:{kati:"我都不敢笑，怕蜡烛灭了……原来安安静静的，也可以庆祝",mali:"茉莉这辈子走路最轻的一次～平常走一步地板都会响～",rin:"风是从第二台风扇吹来的，我用手挡住了……心跳得比比赛时还快",ploy:"这样安安静静的，我喜欢",fah:"（小声）珐赢了哦……（小声）珐好想大叫",_:"这支蜡烛，我要带回拳馆点上"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`华富里的各位观众！新冠军，${N}！……等一下，腰带呢？`,m2:N=>`华富里的各位！${N}回来了！这次我们把腰带绑得紧紧的！……咦`,
  g:N=>["所有人抬头看屋顶。一只大猴子系着腰带坐在那里，还拍了一下肚皮炫耀","!谈判，快谈判！我们这儿年年给猴子办酒席，行情它清楚得很！",`+一袋花生，两串香蕉，讨价还价五分钟，猴子才终于把腰带垂下来给${N}，还伸出手来要握一下`],
  ch:["@它可不是跟我一起来的。……不过它说你打得不错"],
  s:{kati:"我都赢了对手，还得讨好猴子吗！",mali:"小猴子戴起来真好看～啊，不行不行，这条是茉莉的～",rin:"一袋花生加两串香蕉……比律师费便宜多了",ploy:"它比经理还会讨价还价",fah:"还来，臭猴子！这是珐打回来的，不是捡来的！",_:"谢谢你，猴子先生。握过手了，不可以再来抢回去哦"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`素攀的父老乡亲们！新冠军，${N}！掌声要比乡村歌曲还响亮哦！`,m2:N=>`素攀的父老乡亲们！${N}回来啦！这次歌也练过了吧！`,
  g:N=>["伊绍民谣的歌手们带着小铙钹和响板走上拳台，素攀口音从两个大喇叭里满满地传出来，观众打着拍子等着","!这是我们这儿的规矩。想要腰带，得先回唱一句！",`女歌手即兴把${N}的名字编进歌里，从拳头调侃到发型，然后停下来等着。全场都转头看过来`,`+${N}扯开嗓子唱了一句“呃～欸～”，跑调跑了两个音，却换来全场大笑和一条腰带`],
  ch:["美迈翻开秘籍，在空白页写下：“诗里猜拳馆的唱歌招式，请勿模仿”"],
  s:{kati:"我平常唱得更好的！……骗人的，我就这个水平",mali:"茉莉可以再唱一段吗～？正好玩呢～",rin:"每一招我都准备了对策……唯独没有唱歌的对策",ploy:"……笑得最大声的那个人，我记住你的脸了",fah:"珐唱得是素攀第一好听！大家都笑翻了！……欸，为什么在笑",_:"对不起民谣，我打拳比唱歌好"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`佛丕的各位！输，这位不会！怕，她也不会！新冠军，${N}!`,m2:N=>`佛丕的各位！${N}又回来了！这次还是输，她可不会！`,
  g:N=>["佛丕的工匠端上三个盘子，每个都盖着雕花的香蕉茎盖子，长得一模一样","!只有一盘是腰带！另外两盘是绿豆糕。开错了，要先吃完才行！",`+${N}打开第一盘，甜点。第二盘，还是甜点。最后一盘才是腰带，扣子上还沾了一点甜甜的东西`],
  ch:["@换盘子？我可没有。……只是想说你可能会想吃"],
  s:{kati:"开错两次……我不是故意的哦！真的、真的！",mali:"茉莉是故意开错的～很好吃～",rin:"连续两次开错的几率是三分之一。……而且我现在饱了",ploy:"体重的事以后再说，今晚我全部吃掉",fah:"饱，珐才没有！再来一盘！……是这样说的吗？",_:"这是我这辈子最甜的腰带"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`尖竹汶的各位，快来看嘛！新冠军，${N}！再多的山竹，也没有今晚甜！`,m2:N=>`尖竹汶的各位，再看一眼嘛！${N}，还是同一个人，还是如假包换！`,
  g:N=>["宝石市场的老板娘在拳台中央铺开尖竹汶草席，把腰带放好，拿出放大镜","!尖竹汶的好东西，都得先过老板娘这双眼！是真是假，她全知道！",`+她盯着腰带看了好久，然后把放大镜往上移，改对着${N}的脸上看。“这个才是真货。”老板娘说完，替她系上了腰带`],
  ch:["曼库敲了敲腰带扣两下，侧耳听了听，点点头。“熟得刚刚好”"],
  s:{kati:"我是真货吗！……那我会小心，不让自己裂开的！",mali:"她看得好近哦～茉莉笑到脸都酸了～",rin:"可以借一下放大镜吗？我想知道她在我脸上看到了什么",ploy:"我的名字就是“宝石”，来到宝石之城，要是被说是假的，就没脸回家了",fah:"珐是真货！听到没！谁快记下来！",_:"谢谢老板娘。这条不卖哦"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`春蓬的乡亲们！大声说一句：太赞了！新冠军，${N}！爬上船头，把腰带抓下来吧！`,m2:N=>`春蓬的乡亲们！${N}又回来爬船头啦！`,
  g:N=>["一截长龙舟的船头斜斜地立在拳台中央，最顶端插着一面小红旗，腰带就绑在旗子上","!廊萱的龙舟赛就看这一下！先到还不够，要抓到旗子才算！",`+${N}一路爬到船头顶端。船头左摇右晃，观众都屏住呼吸，然后她一把抓住了旗子和腰带`],
  ch:["南鸥从另一边扑过来，慢了一点点，只抓到旗子的一角"],
  s:{kati:"没有掉下来！我抱船头抱得比抱枕头还紧！",mali:"大家都说南部话～茉莉好像回了趟老家，太赞了～",rin:"风景不错，重心也很稳。……可以帮我下来吗",ploy:"用腿夹住，别用手拉……我先问过划船的大叔了",fah:"从这里能看到海！……其实看不到，可是珐在好高的地方！",_:"抓到了！谁来帮忙扶一下船头！"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`素叻他尼的各位！新冠军，${N}！打得太精彩了！腰带给你拉来啦！`,m2:N=>`素叻他尼的各位！${N}又来啦！大家把绳子抓好！`,
  g:N=>["鼓声响起，前排观众站起来抓住一条长绳，像拉佛节那样，一起把大木车拉了进来","车上是一只漆成珍珠色的巨大木牡蛎，壳闭得紧紧的，大家一起敲了三下也没开","!打不开！跟牡蛎要好好说话才行！",`+${N}弯下腰，小声地好好拜托了一句。贝壳慢慢打开，腰带像珍珠一样躺在里面`],
  ch:["从里面打开壳的是南隆。她只露出一双眼睛，“……恭喜你。”然后又把壳盖上了"],
  s:{kati:"我会跟牡蛎说话了！……还是它可怜我啊",mali:"这里是茉莉的老家～刚才拉绳子的人，茉莉几乎都认识～",rin:"靠礼貌打开，不是靠力气……我记下来了，不过对对手大概没用",ploy:"我在全府的人面前哄一只牡蛎……不用说出去哦",fah:"好好说就会给欸！为什么以前没人告诉珐！",_:"谢谢你，牡蛎先生。我会好好爱护它的"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`洛坤直说了！新冠军，${N}！真材实料，不是皮影戏！`,m2:N=>`洛坤再说一遍！${N}，还是原来的主角，换了新戏码！`,
  g:N=>["灯灭了，拳台边的白幕亮起来。一声铜锣，皮影一个接一个走了出来",`其中一个影子的发型跟${N}一模一样。它三秒就打倒了另一个影子，举起影子腰带向观众炫耀`,`+“影子都拿到了，人还在等什么！”皮影抱怨道，接着真的腰带就从幕布后飞了出来。${N}在半空中稳稳接住`],
  ch:["@“手还挺快的嘛！”……它是真的在夸你，我帮忙翻译"],
  s:{kati:"我的影子比本人还帅！可以跟它合照吗！",mali:"茉莉的影子连圆圆的脸颊都一模一样～是谁刻的呀，好厉害～",rin:"光和影的原理我都知道。……可是还是起了鸡皮疙瘩",ploy:"我的影子比我快多了就把对手放倒。……下次不会输给自己的影子",fah:"为什么珐的影子比珐先拿到腰带！作弊！",_:"虽然影子先拿到，不过真的比较重！"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`宋卡的各位！新冠军，${N}！沙米拉的美人鱼在向你挥手呢！`,m2:N=>`宋卡的各位！${N}又回来找美人鱼啦！`,
  g:N=>["一块道具岩石被推到拳台中央，蓝色的灯光像海浪一样晃动","!领宋卡的腰带，要先坐成美人鱼的姿势！不然照片拍出来不好看！",`+${N}满身是汗地侧坐在岩石上。有人帮她梳了三下头发，再把腰带放在她腿上，全场闪光灯亮成一片`],
  ch:["@坐得很美哦。……下巴再抬高一点，对，就是这样。这个姿势我坐了好多年"],
  s:{kati:"我从来没有坐得这么优雅过！可是腿麻了！",mali:"茉莉变成美人鱼了～可以连尾巴也给我吗～？",rin:"这张照片不要传到拳馆群里。……传给我一个人就好",ploy:"拍左边。右边挨了一肘",fah:"快点啦！珐只能坐着不动十秒！",_:"哪个角度都好看，除了挨揍的那边"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"“好厉害哟！”……这句北部话我早上才学的，说得对吗！",isan:"我用东北话喊了十遍“超厉害！”，旁边的人还对我竖大拇指！",central:"零食袋我准备好了，我们在车上庆祝吧！",south:"我大喊“好赞！”，结果卖吃的阿姨直接递给我一条炸鱼！"},
 mali:{north:"耶～茉莉挥毛巾挥得太用力，裁判还以为我们要认输～",isan:"茉莉从第一回合就在台边跳舞了～有看到吗～？",central:"你最棒了～今晚茉莉请你吃两碗船面～",south:"“太赞啦～”这句南部话，全馆就属茉莉说得最标准哦～"},
 rin:{north:"我的心跳升到一百四，明明没上场。……恭喜你",isan:"欢呼声太大，害我填错了两格数字。……算了，恭喜你",central:"我写了三页计划，结果只用了一页。很厉害",south:"这里比拳馆潮湿，状态却比哪次都好。恭喜你"},
 ploy:{north:"最后那一下节奏很漂亮，借我学一学",isan:"我没有尖叫哦。……只是跟着别人喊而已",central:"背挺直一点，这张照片会在拳馆墙上挂很久",south:"坐了那么远的车，值了。恭喜你"},
 fah:{north:"下一条归珐！珐预定了！",isan:"帅爆了！珐差点也跳上拳台了！",central:"让珐系一下！就走到车那边而已！",south:"赢啦啦啦！去海边玩吧！腰带防水吗！"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["北部第一条。再拿下三个府，地区冠军就会自己写信来","两条了，北部刚好走到一半。先休息到不累了，再出发","再一条就能挑战北部冠军。今晚我就开始找她的录像","北部四条齐了，回拳馆等信就行"],
 isan:["东北第一条。车坐得我腰都疼了，不过值得","两条了，东北走到一半。……回程谁要是吃了辣的青木瓜沙拉，不准坐我旁边","东北还差一条。那位冠军肯定听过我们拳馆的名字了","东北四条齐了，挑战信很快就到。先回去好好睡一觉"],
 central:["中部第一条。这一带的观众嘴巴很毒，今晚全都安静了","两条了，中部走到一半。……谁把车上的零食吃光的，举手","再一条就能挑战中部冠军。那天的观众会是今天的十倍，记得怎么呼吸","中部四条齐了，回拳馆等信吧。这次大概会连摄影师一起来"],
 south:["大老远跑到南部，带着第一条腰带回家，油钱值了","南部两条了，走到一半。海也看过了，剩下的就是训练","南部还差一条。那位冠军大概在看我们的录像，我们也在看她的","南部四条腰带齐了，信会自己寄到拳馆。……只要邮差没有先跑去玩水"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"当地女主持人":"当地主持人",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
    old=(G.honors||[]).filter(x=>x.kind==="rgbelt"&&x.venue===d).length>1,first=typeof rfFirst==="function"?rfFirst(G):rgEd(G)<=1,win=[{id:h.id,l:"fight",f:"happy"}];
  const S=[mc((old?C.m2:C.m)(N),1)];
  for(const t of C.g(N)){if(t[0]==="!")S.push(mc(t.slice(1)));else if(t[0]==="+")S.push({fx:rcOut},{n:"nar",show:win,t:t.slice(1)});else S.push({n:"nar",show:[],t});}
  if(first)for(const t of C.ch)S.push(t[0]==="@"?{n:"npc",who:REGION.oppName(G,d),show:[],t:t.slice(1)}:{n:"nar",show:[],t});
  const L=HON_SAY[h.id];S.push({n:h.id,f:"happy",l:"fight",t:old&&L?L.def[(h.week||0)%L.def.length]:C.s[h.id]||C.s._});
  const T=G.region.trip&&G.region.trip.party,n=REGION.beltCount(G,r),fans=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40&&(!T||T.includes(id)));
  if(fans.length){const w=fans[(REGION.beltTotal(G)+(h.week||0))%fans.length];S.push({n:w,f:"happy",l:"casual",t:RC_FAN[w][r]});}
  S.push({n:"coach",t:RC_MSG[r][Math.max(0,Math.min(3,n-1))]});return S;}
/* the belt, the fireworks and the fanfare come with the line that hands it over */
function rcOut(){const S=UI.scene;if(!S)return;S.awOn=1;S.awT0=Date.now();try{AU.sfx("champ");buzz([40,60,120]);}catch(e){}[300,900,1700,2700,4000].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}
const rcOpts=(G,h)=>RC[h.venue]?{awLate:true,...(rgEd(G)<=1?{fig:{sheet:`rgp_${h.venue}_sheet.webp`}}:{})}:{};
const rcVars=h=>{const C=h&&h.kind==="rgbelt"&&RC[h.venue];return C?` style="--c1:${C.c[0]};--c2:${C.c[1]};--c3:${C.c[2]};--rc:${RG[ROAD_DEST[h.venue].r].col}${h.venue==="nakhonsi"?";--sb:#f3e2b8,#c89a5a":""}"`:"";};
const rcSeal=h=>!h?"":h.kind==="rgbelt"&&RC_PX[h.venue]?pxIcon(RC_PX[h.venue][0],RC_PX[h.venue][1]):/^rg(_|nat)/.test(h.kind)&&typeof trophySVG==="function"?trophySVG("cup",CUP_PAL[h.cup?"rg_"+h.cup:h.kind]||CUP_PAL.rgnat):"";
/* 12 × 12 emblems: white temple · naga prow · broken sword · carriage horse · red lotus · dinosaur · lightning · candle · monkey · krap clappers · dessert tray · gem · flag on the prow · oyster · shadow puppet · mermaid tail */
const RC_K="#3a2412";
const RC_PX={
 chiangrai:[["......w.....","......w.....",".....www....","w....wkw...w","w...wwwww..w","ww..wkwkw.ww","ww.wwwwwwwww","wwwwwkkkwwww",".wwkwkkkwkw.",".wwkwkkkwkw.","wwwwwkkkwwww","bbbbbbbbbbbb"],{w:"#ffffff",k:"#7d93b8",b:"#cfe0f0"}],
 nan:[["..y..y......",".yyyyyy.....",".ygggggy....","ygkggggg....","ygggggrr....",".gggg.......",".ggg........",".gggg.......","..ggggg....r","...gggggggrr","bbbbbbbbbbbb",".b.bb.bb.b.b"],{g:"#2f9a5a",y:"#f7d24a",k:RC_K,r:"#e23b4e",b:"#5ab4ff"}],
 uttaradit:[["ww........s.",".ww......ss.","..ww....ss..","...ww..sk...","....wwk.....","............","....ss......","...ssww.....","y.yss.ww.y..",".yy....wyy..","ddy.....ydd.","dd.......dd."],{w:"#f4f8ff",s:"#c6d2e4",k:RC_K,y:"#f7d24a",d:"#8a3a22"}],
 lampang:[[".....h.h....","....hbbb....","...hbbkbb...","..hbbbbbbb..","..hbbbbbbbb.",".hhbbbb.bb..",".hbbbbb.....","hhbbbbb.....","hbbbbbbb....","rryrryrr....","bbbbbbbb....","bbbbbbbb...."],{b:"#a8673a",h:"#4a2a18",k:"#1a1010",r:"#ff7fb0",y:"#f7d24a"}],
 udon:[["............",".....pp.....","..p..pp..p..","..pp.pp.pp..",".ppppwwpppp.","p.pppwwppp.p","ppppwwwwpppp",".pppwyywppp.","..ppwyywpp..","gg.pppppp.gg",".gggggggggg.","...gggggg..."],{p:"#f0408a",w:"#ffd0e4",y:"#f7d24a",g:"#3f9a5a"}],
 khonkaen:[[".......ggg..","......gkggg.","......ggggg.","......gg....",".....gg.....","....ggg.....","g..ggggg....","gg.gggggg...",".gggggggg...","..ggllggg...","...gg..gg...","...gg..gg..."],{g:"#7a9a4a",l:"#c8d890",k:"#1a1010"}],
 buriram:[["......yyyy..",".....yyyy...","....yyyy....","...yyyy.....","..yyyyyyy...",".....yyy....","....yyy.....","...yyy......","...yy.......","..yy........","..y.........","............"],{y:"#ffe14a"}],
 ubon:[["......o.....",".....oy.....",".....yyo....","......y.....",".....www....",".....wcw....",".....www....",".....wcw....",".....www....","...ddwcwdd..","..dyddddyyd.",".dddddddddd."],{o:"#ff7a2a",y:"#ffe14a",w:"#fff0c2",c:"#e0a030",d:"#b06a1a"}],
 lopburi:[["............","...bbbbbb...","..bbbbbbbb..",".tbffffffbt.","ttbfkffkfbtt","ttbffffffbtt",".tbfffffbbt.","..bfkkkkfb..","...ffffff...","....bbbb....","...bbbbbb...","..bb.bb.bb.."],{b:"#8a5a34",f:"#f0c89a",t:"#d89a6a",k:"#2a1410"}],
 suphan:[["............","..ww....ww..",".wwww..wwww.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wwww..wwww.","..ww....ww..","n..n....n..n",".n........n."],{w:"#d89a4a",d:"#8a4a1a",n:"#8fdc4a"}],
 phetchaburi:[["............","............","..yyyyyyyy..",".ybbybbybby.",".yyyyyyyyyy.",".ooooooooow.",".oyyyyyyyyo.",".oooooooooo.","ssssssssssss",".swwssswwss.","..ssssssss..","............"],{y:"#f7d98a",b:"#b0702a",o:"#e0a040",s:"#c8d0dc",w:"#ffffff"}],
 chanthaburi:[["............","...pppppp...","..pwwpplpp..",".pwppppplpp.","ppppppppppPP",".dPpppppPPd.","..dPpppPPd..","...dPpPPd...","....dPPd....",".....dd.....","............","............"],{p:"#b06ae8",P:"#7a34c0",l:"#d8a8ff",w:"#ffffff",d:"#5a2090"}],
 chumphon:[["..krrrr.....","..krrrrrr...","..krrrrr....","..krrr......","..k.........","..bb........","..bbb.......","...bbb......","...ybbb.....","....ybbbb..b","wwwwwbbbbbbb",".w.ww.ww.ww."],{k:"#3a2412",r:"#e23b4e",b:"#b06a34",y:"#f7d24a",w:"#5ab4ff"}],
 surat:[["............","...gggggg...","..gglglggg..",".glgglgglgg.",".gggggggggg.",".wwwwwwwwww.",".wwwppPwwww.",".gwwppPwwwg.",".glwwwwwwlg.","..gglgglgg..","...gggggg...","............"],{g:"#7f93a0",l:"#b8ccd6",w:"#f4f8ff",p:"#ffd0e4",P:"#f0a0c0"}],
 nakhonsi:[[".....kk.....","....kkkk....","...kkkkk....","..kkkoko....",".kkkkkkkkk..","...kkkkk....","....kkk...k.","..kkkkkkkkk.",".kk.kkk.....","k...kkkk....","...kk..kk...","..kkk..kkk.."],{k:"#2a1810",o:"#f7a531"}],
 songkhla:[["............",".tt......tt.","tttt....tttt","tTttt..tttTt",".tTttttttTt.","..tttTTttt..","....tTTt....","....tttt....",".....TT.....",".w..tttt..w.","www.tTTt.www","wwwwttttwwww"],{t:"#3fd0b0",T:"#1f8a80",w:"#8fd3ff"}]};

/* ---------- 3) the stamps (the ceremony below ends with one) ---------- */
/* 16 × 16 ring with a small emblem: lotus and thorn (Baibua) · ruby (Tabtim) · crown (Alicia) · hibiscus (Chaba) · four petals (the whole tournament) */
const RS_RING=["....oooooooo....","..oowwwwwwwwoo..",".owwccccccccwwo.",".owccccccccccwo.","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo",".owccccccccccwo.",".owwccccccccwwo.","..oowwwwwwwwoo..","....oooooooo...."];
const RS_EM={
 north:[".....ll.....","..l..ll..l..",".ll.llll.ll.",".lll.ll.lll.","llllllllllll",".llll..llll.","..lllyylll..","...llllll..."],
 isan:["............","...llllll...","..llwwllll..",".lllwllllll.","..dllllldd..","...dllldd...","....dldd....",".....dd....."],
 central:["............",".l....l....l",".ll..lll..ll",".lll.lyl.lll",".lllllllllll",".llyllyllyll",".lllllllllll",".ddddddddddd"],
 south:["....lll.....","..l.lll.l...",".llllllllll.",".lll.y.llll.","..lllyylll..",".llllyyyll..",".lll.ll.yll.","..l..ll..l.."]};
const RS_C={north:["#7a2048","#e86fa0","#ffe3ef"],isan:["#6a0f1c","#d23246","#ffd9d2"],central:["#122a60","#2f62c8","#dbe8ff"],south:["#0b4636","#1f9a7a","#d8fff0"],nat:["#7a4a08","#f1c232","#fff6cf"]};
function rsSVG(k){const C=RS_C[k];if(rsSVG[k])return rsSVG[k];const rows=RS_RING.map(x=>[...x]);
  if(k==="nat"){const P=(x,y,c)=>{for(const [i,j] of [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]])rows[y+j][x+i]=c;};P(6,2,"1");P(10,6,"2");P(6,10,"3");P(2,6,"4");for(const [x,y] of [[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]])rows[y][x]="s";}
  else RS_EM[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==".")rows[y+4][x+2]=c;}));
  return rsSVG[k]=pxIcon(rows.map(x=>x.join("")),{o:C[0],w:C[2],c:C[1],l:C[2],d:C[0],y:"#f7ce57",s:"#ffffff",1:RS_C.north[1],2:RS_C.isan[1],3:RS_C.south[1],4:RS_C.central[1]});}
const RS_CID=r=>RG_CID0[r],rsHas=(G,r)=>!!(G&&(r==="nat"?G.rgSt&&G.rgSt.nat:(G.rgSt&&G.rgSt[r])||(G.region&&(G.region.cups||[]).includes(r))||(G.honors||[]).some(h=>h.kind==="rg_"+r)));
const rsNew=(G,r)=>!(G.rgSt&&G.rgSt[r])&&(G.honors||[]).filter(h=>h.kind==="rg_"+r).length<=1;
const rsN=G=>RG_ORDER.filter(r=>rsHas(G,r)).length;
const rsTxt=k=>k==="nat"?["四地区冠军","诗里猜拳馆"]:["击败冠军",RG0[k].name];
/* the stamp itself: the ring and a ribbon with the words */
const rsMark=(k,cl)=>{const t=rsTxt(k);return `<span class="rgst k-${k} ${cl||""}" style="--so:${RS_C[k][0]};--sc:${RS_C[k][1]}">${rsSVG(k)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>`;};
/* on her card in the Characters tab: low on the picture, clear of the face */
const rsBadge=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?rsMark(r,"card"):"";};
/* her profile page and her row in the card album */
const rsChip=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?`<span class="beltb">${rsMini(r)}${esc(rsTxt(r).join(" · "))}</span>`:"";},rsAlb=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?" "+rsMini(r):"";};
const rsMini=r=>`<i class="rgst-i">${rsSVG(r)}</i>`;
/* the trophy room: four places, the gold one in the middle */
function rsShelf(G){if(!G||!G.region||!rsN(G))return "";REGION.css&&REGION.css();rsCss();
  const cell=k=>`<span class="rs-slot${rsHas(G,k)?"":" off"}">${rsHas(G,k)?rsMark(k):`<i></i><small>${esc(rsTxt(k)[k==="nat"?0:1])}</small>`}</span>`;
  return `<div class="tshelf rs-shelf"><span class="tlbl">击败冠军印章 <b>${rsN(G)}/4</b> <small>四地区冠军赛</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"四地区冠军":esc(RG0[k].nick)}</h2><p>${nat?"诗里猜拳馆，四个地区第一的女子泰拳馆":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?"<button class=\"btn primary\" data-act=\"rsgo\">继续 ▸</button>":"<button class=\"btn gold big\" data-act=\"rspress\">盖章</button>"}</div></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rgstamp=m=>({body:rsPopHTML(m),foot:false});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rspress:()=>{const m=UI.modal;if(!m||m.type!=="rgstamp"||m.on)return;m.on=1;G.rgSt=G.rgSt||{};if(!G.rgSt[m.k])G.rgSt[m.k]=gameWeek(G);save();try{AU.sfx("kick");buzz([90]);}catch(e){}render();setTimeout(()=>{try{AU.sfx("champ");}catch(e){}},260);},
  rsgo:()=>{const f=UI.rsNext;UI.rsNext=null;UI.modal=null;render();if(f)f();}});
/* leaving the page by ✕ or Esc still leaves the stamp on, and the trip carries on */
if(typeof ACT!=="undefined"&&!ACT._rsx){ACT._rsx=1;const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal;if(m&&m.type==="rgstamp"){if(!m.on)ACT.rspress();ACT.rsgo();return;}return _c.apply(this,arguments);};}
function rsCss(){if(typeof document==="undefined"||document.getElementById("rscss"))return;const s=document.createElement("style");s.id="rscss";s.textContent=`
.rgst{display:inline-grid;justify-items:center;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.rgst svg{width:48px;height:48px;display:block;margin:0}
.rgst b,.rgst small{display:block;white-space:nowrap;color:#fff;background:var(--so);font-weight:700}
.rgst b{font-size:12px;padding:3px 7px 2px;margin-top:-12px;border:2px solid var(--sc);border-bottom:0;position:relative}
.rgst small{font-size:11px;padding:1px 7px 3px;border:2px solid var(--sc);border-top:0;position:relative}
.rgst-i{display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:4px}.rgst-i svg{width:20px;height:20px;display:block;margin:0}
.pcard .pthumb .rgst.card{position:absolute;left:50%;bottom:5px;transform:translateX(-50%) rotate(-5deg);max-width:96%}
.pcard .pthumb .rgst.card svg{width:32px;height:32px}.pcard .pthumb .rgst.card b{margin-top:-7px;font-size:11px;padding:2px 5px 1px}.pcard .pthumb .rgst.card small{font-size:10px;padding:1px 5px 2px}
.rs-shelf .rs-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;align-items:end;padding:8px 2px 10px}
.rs-slot{display:grid;justify-items:center;align-content:end;gap:4px;min-width:0}.rs-slot .rgst{max-width:100%}.rs-shelf .rgst svg{width:40px;height:40px}.rs-shelf .rgst b{white-space:normal;text-align:center;font-size:10px;padding:2px 4px;margin-top:-9px;border-bottom:2px solid var(--sc)}.rs-shelf .rgst:not(.k-nat) b,.rs-shelf .rgst.k-nat small{display:none}.rs-shelf .rgst small{white-space:normal;text-align:center;font-size:10.5px;line-height:1.15;padding:2px 4px;margin-top:-9px;border-top:2px solid var(--sc)}
.rs-slot.off i{width:40px;height:40px;border:3px dashed #6a5a86;border-radius:50%;display:block}.rs-slot.off small{font-size:10.5px;color:#a99cc4;text-align:center}
.rs-pop{display:grid;gap:8px;text-align:center}.rs-pop h2,.rs-pop p{margin:0;padding:0;text-align:center;justify-content:center}
.rs-pic{position:relative;height:min(46dvh,340px);overflow:hidden;background:linear-gradient(rgba(20,16,32,.1),rgba(20,16,32,.55)),var(--bg) center/cover;image-rendering:auto;border:3px solid var(--sc)}
.rs-ch{position:absolute;left:36%;top:4%;height:190%;width:auto;max-width:none;transform:translateX(-50%)}
.rs-at{position:absolute;right:5%;bottom:7%;display:grid;place-items:center;min-width:112px;min-height:112px}
.rs-hole{width:96px;height:96px;border:4px dashed #fff;border-radius:50%;opacity:.75;animation:rsHole 1.2s steps(2) infinite}
.rgst.big svg{width:96px;height:96px}.rgst.big b{font-size:17px;margin-top:-20px;padding:5px 10px 2px}.rgst.big small{font-size:14px;padding:2px 10px 5px}
.rgst.big{animation:rsSlam .34s cubic-bezier(.3,0,.7,1) both;rotate:-6deg}.rs-pop.on .rs-pic{animation:rsShake .3s steps(4) .24s both}
.rs-four{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;justify-items:center;align-content:space-between;padding:8px 6px}.rs-four .rgst svg{width:40px;height:40px}.rs-four .rgst b{font-size:11px;padding:2px 5px 1px;margin-top:-9px}.rs-four .rgst small{font-size:10.5px;padding:1px 5px 2px}.rs-pop.nat .rgst.big svg{width:80px;height:80px}.rs-pop.nat .rgst.big b{font-size:14px;margin-top:-16px;padding:4px 8px 2px}.rs-pop.nat .rgst.big small{font-size:12px;padding:1px 8px 4px}.rs-pop.nat .rs-hole{width:80px;height:80px}
.rs-pop.nat .rs-at{right:auto;left:50%;bottom:50%;transform:translate(-50%,50%)}.rs-pop.nat .rgst.big{rotate:0deg}
.rs-pips{display:flex;gap:6px;justify-content:center}.rs-pips i{width:14px;height:14px;border:2px solid #6a5a86;background:#241a38}.rs-pips i.on{background:var(--c);border-color:#fff}
@keyframes rsSlam{0%{opacity:0;scale:2.6}60%{opacity:1;scale:2.1}100%{scale:1}}@keyframes rsShake{0%,100%{translate:0 0}25%{translate:-4px 3px}50%{translate:4px -2px}75%{translate:-2px -3px}}@keyframes rsHole{50%{opacity:.35}}
.awardfx.pv>i{background:var(--c1)}.awardfx.pv>i:nth-child(3n){background:var(--c2)}.awardfx.pv>i:nth-child(4n){background:var(--c3)}
.awardfx.pv .awardbelt .strap{background:linear-gradient(var(--rc),#1a1024 55%,var(--rc))}.awardfx.pv .awardbelt .seal{background:radial-gradient(circle,var(--sb,#5a3a7a,#2a1a42 70%))}.awardfx.pv .awardbelt .seal svg{width:44px;height:44px;display:block;margin:0}
.awardfx.pv .awardname,.awardfx.cup .awardname{max-width:94vw;overflow:hidden;text-overflow:ellipsis}
@media (max-height:700px){.awardfx.pv .awardbelt{top:1%;height:52px;width:min(190px,48vw)}.awardfx.pv .awardbelt .strap{height:26px}.awardfx.pv .awardbelt .seal{width:68px;height:48px;border-width:4px}.awardfx.pv .awardbelt .seal svg{width:32px;height:32px}.awardfx.pv .awardname,.awardfx.cup .awardname{top:calc(1% + 54px);padding:2px 10px;font-size:12.5px}.awardfx.cup .awardbelt{top:1%;height:52px}.awardfx.cup .awardbelt .seal,.awardfx.cup .awardbelt .seal svg{width:50px!important;height:50px!important}}
.awardfx.cup .awardbelt .strap{display:none}.awardfx.cup .awardbelt .seal{border:0;background:none;box-shadow:none;width:84px;height:84px;filter:drop-shadow(0 0 12px #ffcc53)}.awardfx.cup .awardbelt .seal svg{width:78px;height:78px;display:block}
.rs-pop .mfoot .btn{flex:1 1 100%;width:100%}
@media (min-width:980px){.rs-shelf .rgst b,.rs-shelf .rgst small{font-size:12px}.rs-shelf .rgst svg{width:52px;height:52px}.rs-slot.off i{width:52px;height:52px}}
@media (prefers-reduced-motion:reduce){.rgst.big,.rs-pop.on .rs-pic,.rs-hole{animation:none}}`;document.head.appendChild(s);}
rsCss();

/* ---------- 2) the award ceremony ---------- */
const RC_BACK={baibua:n=>`我自己刻了${n}的名字。有一个字手抖了……可是我最喜欢的就是那个字`,tabtim:n=>`塔婷擦到能照出自己的脸！里面那个输家还在笑呢，哈哈！……来，拿去，${n}!`,
 alicia:n=>`今晚没有人叫我笑。……这个是我自己想笑的。来，拿着，${n}`,chaba:n=>`……这座刻得比其他的深。${n}的名字……这样就不会磨掉`};
const RC_GIRL={kati:["happy","刚开始的时候，拳馆只有几个人和一个旧沙袋……现在台边的人，我都数不过来了"],mali:["happy","茉莉没有哭哦～……好吧在哭，不过是甜甜的眼泪～"],
 rin:["happy","我算过我们能走到这里的几率，是两百分之一。……谢谢你们没有一个人相信我"],ploy:["happy","以前我是为了让别人骄傲才打拳的。……今晚是我自己觉得骄傲，感觉怪怪的，不过不坏"],fah:["happy","四地区冠军就是珐！……好啦，珐和大家！但是珐要站正中间！"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"四地区冠军 · 诗里猜拳馆"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"诗里猜拳馆";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"四地区泰拳协会的旧皮卡停在拳馆门口。那晚在场的体育代表下了车，抱着一个空木箱"},
 {n:"npc",who:"体育代表",t:"那晚的闭幕式，直到结束都没有人宣布赢家的名字。这几天我都睡不好"},
 {n:"npc",who:"体育代表",t:all?"请先把四座奖杯借给我刻名字。星期六晚上，请全馆的人到拳台上领回去":"请先把奖杯借给我刻名字。星期六晚上，请全馆的人到拳台上领回去"},
 {n:"npc",who:"体育代表",t:"这次没有赞助商，也没有纳迦的招牌，只有拳台和观众"},
 {n:"nar",bg:"hall",show:[],t:"星期六晚上，塔佩体育馆。人多到只能坐在台阶上，四个地区的老拳师们坐满了第一排"},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"各位观众！四地区冠军赛！十六个府，四位冠军，还有一个从没在这拳台上被念出来的名字！"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"四地区冠军……诗里猜拳馆！"},
 {n:"nar",show:ours.slice(0,3),t:"全馆的人一起走上拳台。最上面的围绳被压低，让每个人都跨过去"},
 {n:"nar",t:"捧奖杯上来的不是裁判。各地区冠军抱着自己曾经失去的奖杯，一个一个走上台，亲手交出来"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))}的奖杯留在了当地。不过冠军还是走上台和大家站在一起，说下次来把它们凑齐`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"红角有一把空椅子。卡蒂把猜师傅的小照片放在上面，转到能看见整个拳台的方向":"红角有一把空椅子。丹师傅把猜师傅的小照片放在上面，转到能看见整个拳台的方向"},
 {n:"npc",who:"主持人",img:"gala_mc",t:"丹师傅，请说几句吧。……短一点也行"},
 {n:"coach",t:"……猜师傅，这位子还行吧"},
 {n:"nar",show:photo,t:"摄影师让大家靠近一点。小拳馆的五个人，四个地区的四位冠军，一位师傅，还有一把椅子。一、二、三"},
 {n:"npc",who:"体育代表",t:"最后还有一样。这是协会的荣誉牌，正中间留了空位，请经理亲手盖章"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"那天深夜，荣誉牌挂在了猜师傅亲手写的旧木招牌旁边。招牌上的字褪色了，但没有人想过要换"},
 {n:"coach",t:"挂得有点歪"},
 {n:"nar",show:[],t:fah?"珐把它扶正，丹师傅又把它弄歪。“就这样，跟旧招牌一样。”":"有人想把它扶正，丹师傅摆了摆手。“就这样，跟旧招牌一样。”"},
 {n:"nar",t:"四地区冠军赛 完"},
 {n:"coach",t:"都去睡吧。明天一样早上五点"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`塔佩体育馆的灯再次全部亮起。四地区冠军赛 第${ed}，就此落幕`},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"四地区冠军……依然是诗里猜拳馆，各位观众！"},
 {n:"npc",who:"体育代表",t:"那块荣誉牌上还有空位。第一次的时候，我就先留好了"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"这次我一点都不紧张！……骗人的，手在抖",mali:"这次茉莉带了两条手帕～",rin:"这次我算的是我们会赢……很高兴这次算对了",ploy:"守住比夺下来更难呢……不过我喜欢这样",fah:"珐就说会再站在正中间的！"}[id]}]:[]),
 {n:"coach",t:"好。……明天一样早上五点"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"四地区冠军 · 诗里猜拳馆"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"四地区冠军 · 诗里猜拳馆"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
    playScene(rcAgain(G,rgEd(G)),()=>{try{AU.startMusic("hub");}catch(e){}save();done();},{bg:"hall",look:"fight",award:aw});}});
