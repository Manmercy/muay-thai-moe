/* v1.91.260 (Man): the manager's own story. Grandpa Chai's real grandchild; moved to Bangkok with Mom and Dad in lower secondary
   school, grew up to be an accountant at a company, felt life had no colour; Grandpa died, so came back "to see what could be done",
   and slowly got attached — the countryside camp feels like home. The girls find this out one at a time (seven scenes, years 1–4,
   no romance needed), and Mom and Dad call from Bangkok all through the game: worried, pushing, comparing, quietly watching the
   live streams, and in the end letting go. The old job is only hinted at — it belongs to the international chapter. */
const MGP="妈妈（电话那头）",MGD="爸爸（电话那头）";
const mgIn=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const mgAt=(G,a)=>absWeek(G)>=a;
const mgPhone=[{n:"nar",show:[],t:"经理的手机在桌上震动，屏幕上写着“妈妈”"}];
const mgDadPhone=[{n:"nar",show:[],t:"经理的手机在桌上震动，屏幕上写着“爸爸”，那个几乎从不主动打电话来的人"}];
const mgM=t=>({n:"npc",who:MGP,show:[],t});
const mgF=t=>({n:"npc",who:MGD,show:[],t});

/* ---------- the girls find out, one at a time ---------- */
EVENTS.push(
 {id:"mg_kati",pri:2,look:"casual",bg:"river_dawn",when:G=>mgAt(G,7)&&mgIn(G,"kati"),steps:[
  {n:"nar",t:"星期天傍晚，卡蒂把爷爷的旧自行车从仓库里推了出来，两个轮胎都瘪了"},
  {n:"kati",f:"happy",l:"casual",t:"经理，你还记得这辆车吗？我八岁那年，你就是用这辆教我骑车的，然后我们两个一起掉进拳馆后面的水沟里"},
  {n:"kati",l:"casual",t:"奶奶笑到坐在地上……然后第二年暑假，你就再也没来了"},
  {n:"kati",f:"sad",l:"casual",t:"我每年都问爷爷，那个人会来吗。爷爷说：“跟爸爸妈妈在曼谷上学呢，长大就会回来了”"},
  {n:"nar",t:"你怎么回答？",choice:[
   {t:"告诉她：初中时搬去跟父母住，之后一直忙，就没能回来",fx:G=>add(G,"kati","trust",3),then:[
     {n:"kati",l:"casual",t:"……一次暑假都没回来呢"},{n:"kati",f:"happy",l:"casual",t:"不过，爷爷说得没错。你真的回来了，只是晚了一点点"}]},
   {t:"“对不起，消失了这么久”",fx:G=>add(G,"kati","bond",3),then:[
     {n:"kati",f:"flustered",l:"casual",t:"不用道歉……只要你别再消失，就好了"},{n:"kati",f:"happy",l:"casual",t:"还有，帮我给轮胎打气。这次不准再带我掉进水沟哦"}]}]}]},

 {id:"mg_mali",pri:2,look:"casual",bg:"camp",when:G=>mgAt(G,16)&&mgIn(G,"mali")&&!!(G.seen&&G.seen.mg_kati),steps:[
  {n:"nar",t:"半夜一点，茉莉下楼喝水，经理的房间还亮着灯，桌上是一堆收据，还有一张格子画得比训练表还整齐的表"},
  {n:"mali",f:"surprised",l:"casual",t:"咦，这格是绿色，那格是红色，连公式都有……经理，你怎么这么会记账呀"},
  {n:"mali",f:"happy",l:"casual",t:"你以前是做什么工作的呀～"},
  {n:"nar",t:"你怎么回答？",choice:[
   {t:"老实说：在曼谷的公司当会计",fx:G=>add(G,"mali","trust",3),then:[
     {n:"mali",f:"surprised",l:"casual",t:"会计来开泰拳馆！？茉莉还以为经理以前是拳手呢～"},
     {n:"mali",f:"happy",l:"casual",t:"那以后茉莉的椰香饼钱，请记在“提升士气费”那一栏哦，是必要开支"}]},
   {t:"“没有这里好玩的工作”",fx:G=>add(G,"mali","bond",3),then:[
     {n:"mali",f:"pout",l:"casual",t:"……不好玩呀"},{n:"mali",f:"happy",l:"casual",t:"那茉莉让这里变得更好玩，好玩到经理不想回去"}]}]},
  {n:"nar",t:"茉莉捡起掉在地上的收据，把一个用香蕉叶包着的椰香饼放在键盘旁边"}]},

 {id:"mg_rin",pri:2,look:"casual",bg:"dorm_room",when:G=>mgAt(G,60)&&mgIn(G,"rin"),steps:[
  {n:"nar",t:"琳把黑色笔记翻开某一页递过来，标题写着“经理”，底下一片空白"},
  {n:"rin",l:"casual",t:"拳馆里每个人的数据我都有记，丹师傅、阿丹姨，连每晚来吃饭的寺庙狗都有。只有你没有"},
  {n:"rin",f:"flustered",l:"casual",t:"我不是想知道。只是数据有空白，我会睡不着"},
  {n:"rin",l:"casual",t:"第一题：在曼谷的时候，你的幸福度从1到10是多少？"},
  {n:"nar",t:"你怎么回答？",choice:[
   {t:"“4……吧。每天都一样”",fx:G=>add(G,"rin","trust",4),then:[
     {n:"rin",l:"casual",t:"4，记下了"},{n:"rin",l:"casual",t:"第二题：那在这里呢？"},
     {n:"nar",t:"你还没回答，琳就已经写下数字，匆匆合上笔记"},
     {n:"rin",f:"flustered",l:"casual",t:"不用回答了。我已经从你在车上笑的次数推算出来了"}]},
   {t:"“不记得了，来这里之后就没再数”",fx:G=>add(G,"rin","bond",3),then:[
     {n:"rin",f:"surprised",l:"casual",t:"……没再数"},{n:"rin",l:"casual",t:"统计上，没人去数的数值，通常都是好的数值。人只会数让自己担心的事"}]}]}]},

 {id:"mg_fah",pri:2,look:"casual",bg:"rooftop",when:G=>mgIn(G,"fah")&&G.flags.fahJoinedAbs!=null&&mgAt(G,G.flags.fahJoinedAbs+6),steps:[
  {n:"nar",t:"珐坐在体育馆屋顶上晃着腿，手机停在经理前公司前辈的帖子上，一张曼谷20楼办公室的照片"},
  {n:"fah",f:"pout",l:"casual",t:"珐才没有偷看呢！是它自己跳出来的！"},
  {n:"fah",f:"sad",l:"casual",t:"……有空调的房间、高楼、高薪水。你干吗待在屋顶会漏水的乡下啊"},
  {n:"fah",f:"sad",l:"casual",t:"总有一天会回去吧。重要的人全都会走……你什么时候要走？"},
  {n:"nar",t:"第一次被这么直接地问。你怎么回答？",choice:[
   {t:"“一开始只是来看看能做什么……可是现在，我不打算回去了”",fx:G=>add(G,"fah","trust",5),then:[
     {n:"fah",f:"flustered",l:"casual",t:"……真的？要是骗人，珐就每天在你手臂上画老虎"},{n:"fah",f:"happy",l:"casual",t:"才不是高兴呢！只是要重新找人付东北香肠的钱很麻烦啦"}]},
   {t:"“还不知道。但现在我在这里”",fx:G=>add(G,"fah","bond",2),then:[
     {n:"fah",f:"pout",l:"casual",t:"大人都这样回答"},{n:"fah",f:"sad",l:"casual",t:"不过总比骗人好。还能待几天，珐自己会数"}]}]}]},

 {id:"mg_ploy",pri:2,look:"casual",bg:"camp",when:G=>mgIn(G,"ploy")&&G.flags.ployJoinedAbs!=null&&mgAt(G,G.flags.ployJoinedAbs+10)&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"珀洛伊看到经理挂了妈妈的电话后，默默坐了很久"},
  {n:"ploy",l:"casual",t:"你妈妈又问了吧，什么时候回去做正经工作"},
  {n:"ploy",f:"sad",l:"casual",t:"你对妈妈说“嗯”“还没”“以后再想”……我已经听到三次了"},
  {n:"ploy",l:"casual",t:"为了别人，你很会说话。我爸爸那次是，虎老板那次也是。可是轮到自己，你就什么都说不出来"},
  {n:"ploy",l:"casual",t:"辞职的时候，是谁决定的？你？还是爷爷？"},
  {n:"nar",t:"你怎么回答？",choice:[
   {t:"“……是我自己。这辈子第一次自己决定”",fx:G=>add(G,"ploy","trust",4),then:[
     {n:"ploy",f:"happy",l:"casual",t:"那就这样告诉妈妈。一句话就够了，不用长篇解释"},{n:"ploy",l:"casual",t:"我家为了说通一句话，花了十几年。别变成我家那样"}]},
   {t:"“是猜爷爷，不然我没那个勇气”",fx:G=>add(G,"ploy","bond",3),then:[
     {n:"ploy",f:"sad",l:"casual",t:"……猜爷爷也邀请过我，十五岁的时候。我没有勇气"},{n:"ploy",f:"happy",l:"casual",t:"你比我早十年鼓起勇气，光这样就很了不起了"}]}]}]},

 /* a year since the manager came back */
 {id:"mg_year",pri:3,look:"casual",bg:"camp",when:G=>mgAt(G,53)&&absWeek(G)<=60,steps:[
  {n:"nar",t:"星期一早上，丹师傅把经理叫到拳馆门口的长椅，阿丹姨的两碗咖喱面已经摆好了"},
  {n:"coach",t:"今天刚好满一年啊。你从长途巴士下来的那天，就提着一个小行李箱"},
  {n:"coach",t:"看到那个箱子我就知道，你压根没打算待超过两周"},
  {n:"coach",t:"昨天我去你房里拿缠手带，连走路的地方都没有，到处都是东西"},
  {inject:G=>{const who=["kati","mali","rin"].filter(id=>mgIn(G,id));return who.length?[{n:"nar",t:"拳馆的孩子们在喊经理，好像有什么要你到拳台上看"},{n:who[0],f:"happy",l:"casual",t:"经理！快点快点！"}]:[];}},
  {n:"coach",t:"猜师傅跟我说过：“那孩子要是回来了，就不会再走。”说得好像早就知道一样"},
  {n:"nar",t:"（回到诗里猜拳馆 满一年）"}]}
);

/* ---------- Mom and Dad call from Bangkok (in order, at least eight weeks apart) ---------- */
const MG_CALLS=[
 [4,G=>[...mgPhone,mgM("到了怎么不给妈妈打电话？妈妈等了一整晚……吃饭了没？"),mgM("爷爷拳馆的事处理完就早点回来，公司不会让你请那么久的假吧"),
   {n:"nar",t:"远处传来爸爸的声音"},mgF("拳馆欠债的事也问清楚，别随便在什么东西上签字"),
   {n:"nar",t:"怎么回答妈妈？",choice:[{t:"“我想再待一阵子”",then:[mgM("一阵子是几天……算了。注意身体，盖厚一点的被子，清迈冷")]},
    {t:"“还不知道”",nk:1,then:[mgM("什么叫还不知道……好吧，慢慢想。不过要常给妈妈打电话哦")]}]}]],
 [13,G=>[...mgPhone,mgM("你辞职了！？我是听尼姨说的，尼姨是听她在你们同一栋楼上班的女儿说的"),mgM("怎么不跟爸爸妈妈商量一下"),
   {n:"nar",t:"沉默了一会儿，爸爸的声音靠近了电话"},mgF("……社保呢？自己续缴的手续办了没有"),
   {n:"nar",t:"（爸爸没有问原因，只问了社保）"}]],
 [22,G=>[{n:"nar",t:"一个大纸箱寄到了拳馆，收件人是妈妈的字迹，里面有3瓶肉松、2盒蚊香、一件毛衣，还有一张纸条"},
   {n:"nar",t:"“乡下蚊子多。别忘了吃早饭。肉松也分给孩子们 — 妈妈”"},
   ...(mgIn(G,"mali")?[{n:"mali",f:"happy",l:"casual",t:"经理妈妈的肉松！茉莉可以拿一瓶吗～叮乡下人的蚊子可不好吃哦"}]:[{n:"kati",f:"happy",l:"casual",t:"经理的妈妈好温柔哦，连蚊香都有，我要拿两个"}])]],
 [32,G=>[...mgPhone,mgM("妈妈朋友家的孩子，跟你同班的那个，听说当上部长了，薪水也又涨了"),mgM("妈妈可没说什么哦，只是讲给你听"),
   {n:"nar",t:"你怎么回答？",choice:[{t:"“我在这里也整天被叫经理”",then:[{n:"nar",t:"电话那头静了两秒，然后妈妈笑了出来"},mgM("你这孩子……也是。妈妈也去跟朋友讲")]},
    {t:"不说话，让妈妈继续说",then:[mgM("……累了吗？声音听起来很累"),mgM("不用急着成为什么人物，妈妈只是担心你")]}]}]],
 [44,G=>[...mgPhone,mgM("尼姨在家族LINE群里发了段影片，绑红布的那个女孩，不就是爷爷带大的孩子吗？"),mgM("好厉害哦，妈妈看得提心吊胆"),
   mgM("爸爸也看了，看了两遍，还硬说是按错了"),{n:"nar",t:"远处传来爸爸的声音：“真的是按错了”"}]],
 [51,G=>[{n:"nar",t:"除夕夜，市区的烟火声传到拳馆，倒数的那一刻，电话响了"},
   {n:"nar",t:"这次先开口的不是妈妈"},mgF("……过年回不回来？"),
   {n:"nar",t:"怎么回答爸爸？",choice:[{t:"“今年想在拳馆过”",then:[mgF("嗯"),{n:"nar",t:"长长的沉默，久到以为电话断了"},mgF("……替我给你爷爷上个香")]},
    {t:"“还没想好”",nk:1,then:[mgF("不用想。不回来就不回来，我只是问问"),mgM("（把电话抢过来）爸爸的意思是想你了")]}]}]],
 [62,G=>[...mgPhone,mgM("家里你的房间还没收拾掉，床单每个月都洗"),mgM("不是要你回来的意思……只是想告诉你，它还在")]],
 [76,G=>[...mgPhone,mgM("辣椒酱和肉松给你寄过去了，两箱。小的是你的，大的跟孩子们分"),mgM("……那，你自己的薪水是多少？拳馆发得出你的薪水吗？"),
   {n:"nar",t:"你怎么回答？",choice:[{t:"老实说：比公司少，不过够生活",then:[mgM("……够生活就好。妈妈不是想要钱，只是想知道你过得好不好")]},
    {t:"“妈，别担心”",then:[mgM("每次你这么说，妈妈就更担心")]}]}]],
 [90,G=>[...mgDadPhone,mgF("你妈去市场了"),mgF("……拳馆的账怎么样。那笔债的利息别放着不管，可以的话先还本金"),
   mgF("你是会计，比我懂。我只是说说"),{n:"nar",t:"又是一阵长长的沉默"},mgF("你爷爷也会高兴吧，拳馆有人接了"),{n:"nar",t:"然后爸爸没说再见，就挂了电话"}]],
 [102,G=>[...mgPhone,mgM("妈妈告诉你一个秘密，别跟爸爸说"),mgM("爸爸把你拳馆的比赛成绩表打印出来，贴在冰箱旁边。赢的比赛就用红笔画线，输的不画，可是也不擦掉"),
   mgM("家里来了客人他都给人看，还说贴着只是怕忘记，也不知道是怕忘记什么")]],
 [116,G=>[...mgPhone,mgM("是不是有喜欢的人了？最近打来的声音，心情特别好呢"),
   {n:"nar",t:"你怎么回答？",choice:[{t:"“妈，你问太多了”",then:[mgM("从你出生就带着你，一听就知道啦。有的话带来给我看看")]},
    {t:"换个话题，问爸爸的膝盖",then:[mgM("换话题的样子跟爸爸一模一样……爸爸的膝盖不太好，不过每天还能抱怨，那就是还健康")]}]}]],
 [130,G=>[...mgPhone,mgM("今年泼水节，我想跟爸爸去清迈。想看看你丢下20楼的大楼跑去住的拳馆"),
   mgM("可是爸爸膝盖不好，医生说暂时别出远门……再找别的日子吧")]],
 [144,G=>[...mgPhone,mgM("你以前公司的人打电话到家里来，在找你，想请你回去，职位比以前还好"),mgM("我还没给他们电话号码，想先问你"),
   {n:"nar",t:"怎么回答妈妈？",choice:[{t:"“告诉他们我现在有工作了”",then:[mgM("……我就知道你会这么说。昨天我已经那样回了，说你已经有工作了")]},
    {t:"“先把号码记下来吧”",then:[mgM("好，我记着……不过你的声音，可不像想回去的人。妈妈听得出来")]}]}]],
 [158,G=>[...mgDadPhone,mgF("昨晚我看了你们拳馆那场大赛的直播"),mgF("……一开始，我以为你是逃避工作才去那边的"),mgF("是我想错了"),
   mgF("拳馆做得好，就待在那里吧，我没意见"),{n:"nar",t:"这是爸爸在电话里说过最长的一段话"},mgM("（把电话抢过来）爸爸在哭呢，别说是妈妈说的")]]
];
/* afterwards: small everyday calls now and then */
const MG_SMALL=[
 G=>[...mgPhone,mgM("吃饭了没？……吃了就好。没什么事，只是想问问")],
 G=>[...mgPhone,mgM("曼谷下了一整天雨，清迈也在下吗？……被子要盖好哦")],
 G=>[...mgPhone,mgM("尼姨问你们拳馆收不收男选手，她外甥想打比赛。妈妈说你们拳馆只有女选手")],
 G=>[...mgPhone,mgM("又寄了三瓶肉松过去，听说上次孩子们抢着吃")],
 G=>[...mgDadPhone,mgF("……按错了"),{n:"nar",t:"然后电话就挂了。十分钟后妈妈传来讯息：“爸爸是故意打的，不好意思就挂掉了”"}],
 G=>[...mgPhone,mgM("今天做了打抛肉，想起你来了。你最喜欢放两个荷包蛋对吧？拳馆有人给你煎蛋吗？")]
];
EVENTS.push(
 {id:"mg_call",pri:1,look:"casual",bg:"camp",when:G=>{const F=G.flags;if(F.mgCall==null){const a=absWeek(G);F.mgCall=a<=8?0:Math.max(0,MG_CALLS.findIndex(c=>c[0]>=a-4));if(F.mgCall<0||MG_CALLS.every(c=>c[0]<a-4))F.mgCall=MG_CALLS.length;}/* saves from before v1.91.260 join the calls where their year is */
   const i=F.mgCall,last=F.mgCallAbs||-99;
   if(absWeek(G)<last+8)return false;return i<MG_CALLS.length?absWeek(G)>=MG_CALLS[i][0]:absWeek(G)>=last+13;},
  steps:[{inject:G=>{const F=G.flags,i=F.mgCall||0;F.mgCall=i+1;F.mgCallAbs=absWeek(G);
   return i<MG_CALLS.length?MG_CALLS[i][1](G):MG_SMALL[(i-MG_CALLS.length)%MG_SMALL.length](G);}},{fx:G=>{delete G.seen.mg_call;}}]}
);
