/* v1.91.461 (Man 15 Dec): the four regional champions get the same "inner side" as the five heroines, once they train with us —
   a hint scene, a chat that opens the subject, a wound scene with a good and a bad answer, a second chance after a bad answer,
   and camp talk that changes once it is resolved. Facts: claude/champion-depth.md.
   Baibua — two selves (fierce in the ring, the smiling spa receptionist off it, not sure which one is her)
   Tabtim — never good enough yet, wants to reach the national top · Alicia — band and boxing both, tired but loves both
   Chaba — can't read or show feelings, lonely, never been to karaoke or a night market with friends.
   Also Alicia's concert weeks: every 4–6 weeks she sings with Sportygal — no fights that week, half training, the camp takes a share. */
const rdF=(G,c)=>G&&G.F&&G.F[c];
const rdIn=(G,c)=>typeof rgdIn==="function"&&rgdIn(G,c);
const rdWk=(G,c)=>{const f=rdF(G,c);return f&&f.joinAbs!=null?gameWeek(G)-f.joinAbs:-1;};
const rdB=(G,c)=>(rdF(G,c)&&rdF(G,c).bond)||0;
const rdFl=(G,k)=>!!(G.flags&&G.flags[k]);
const rdSet=(G,k,v)=>{(G.flags=G.flags||{})[k]=v;};
const rdGo=G=>typeof rgdGap!=="function"||rgdGap(G);
const rdMk={fx:G=>{if(typeof rgdMark==="function")rgdMark(G);}};
const rdChatSeen=(G,c,id)=>!!(G.chatSeen&&Array.isArray(G.chatSeen[c])&&G.chatSeen[c].includes(id)); /* chat.js keeps G.chatSeen[fighter]=[chat ids] */

/* ---------- chats ---------- */
const RD_CHATS={
 baibua:{id:"bbx_smile",need:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=3&&rdB(G,"baibua")>=40&&!!(G.seen&&G.seen.bbx_hint),x:[
  ["在家的时候，我十五岁就开始站水疗馆的柜台了，您好，欢迎光临，一天要说一百多次",[["站一整天？",1,"早上九点到晚上六点，周末也是"],["你一定很会笑",2,"……笑到脸颊都抽筋了，晚上还得自己按摩脸颊"],["工作很轻松嘛",0,"……嗯，很轻松"]]],
  ["有个客人因为等太久，把冷毛巾丢到我脸上，我还是笑着跟他道歉",[["你一点错都没有",2,"……妈妈说，水疗馆家的女儿要温柔，妈妈不是坏心，只是希望客人喜欢我"],["那个人好过分",1,"那天我去家后面踢沙袋，踢到沙袋都破了"],["客人本来就有各种各样",0,"……好"]]],
  ["有时候我也会想，在柜台微笑的那个人，跟在擂台上大喊的那个人，哪一个才是我呢",[["慢慢一起找答案吧",2,"……好，我还不知道答案，不过问了经理之后，心里轻了一点点"],["两个都是你",1,"……也许是吧"],["想太多了吧",0,"……对不起"]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["经理，当上地区冠军了，还是觉得自己很逊，这样正常吗？",[["很正常，厉害的人常常这么想",2,"……是吗？我还以为只有我怪怪的"],["哪里逊了？",1,"左踢慢半拍，刺拳太轻，脚步像水牛犁田，人家有一张清单哦，哈哈"],["你明明很厉害",0,"哈哈，你说话好像我妈"]]],
  ["伊善比我强却没来参赛的，还有好几十个，宁哥说，地区腰带也不过就是地区腰带",[["他说错了",1,"……我知道，可是每次我赢，那句话就会在脑袋里响"],["那你想走到哪里？",2,"全国！我要让全国都知道橘猫踢是什么样子！"],["别听他的",0,"哈哈，已经听进去啦"]]],
  ["不过，不可以跟别人说哦，大家都以为塔婷从来没有烦恼",[["我答应你",2,"……谢谢啦，这间拳馆里，只有经理知道"],["为什么要藏着？",1,"因为我是负责让大家笑的人啊，我一烦恼，长桌就会安静下来"],["有烦恼就说出来",1,"……我不是说了吗，哈哈"]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["你知道吗？每次访问都会有同一个问题：“如果要在乐队和泰拳之间选一个，你会选什么？”",[["你怎么回？",2,"我说不选，结果标题每次都写“艾丽西亚还没决定”"],["被问过几次？",1,"六十一次，我数过"],["随便选一个就好了",0,"…That's exactly what they say."]]],
  ["没有人会问喜欢做菜的歌手要选哪一个，可是换成打拳的女生，大家就急着要你选",[["因为你两样都做得太好了",2,"……哈，这个回答很新鲜，我记下来，下次访问用"],["真的不公平",1,"Not fair at all. 不过，我会让它变得一点都不奇怪"],["可能是担心你的身体",1,"有些人是，我知道"]]],
  ["有时候唱完已经凌晨一点，早上五点又要起来练拳，我也偷偷想过，如果只有一样，应该会轻松一点",[["想一想，不代表认输",2,"……谢谢你，我还怕光是这么想，就等于放弃了"],["那你想留下哪一个？",0,"……不是，我不是想只留一个，只是累了"],["累了就跟我说",2,"Deal. 不过，凌晨一点你也要接电话哦"]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["……卡拉OK，要怎么唱",[["选好歌，看着屏幕跟着唱",1,"……就这样，不难嘛"],["没去过吗？",2,"……没有"],["为什么问这个？",1,"……没什么"]]],
  ["小时候四点起床，跟爸爸出海，回来练拳，傍晚再练，学校的同学星期五都去逛市集，我从来没去过",[["没有人约你吗？",2,"……只约过一次，我说没空，之后就没有人再约了"],["你的生活好辛苦",1,"……不辛苦，习惯了"],["市集也就是市集而已",0,"……嗯"]]],
  ["今天茉莉在哭，我问她哭什么，她哭得更凶……我又说错话了，对吧？",[["没有错，不过可以试试问“你还好吗？”",2,"……你还好吗？ ……记住了"],["茉莉大概比较想要一个抱抱",2,"……抱抱，我不太会，三秒够吗？"],["算了，别在意",0,"……嗯"]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"星期四下午的对练，台上是拜布和卡蒂，卡蒂有一脚踢空了"},
  {n:"baibua",f:"angry",t:"来啊！就这样吗！再来一下！"},
  {n:"nar",t:"那声音大到正在打沙袋的孩子们同时转过头来，拜布又踏进一步，肘击差一点就擦过卡蒂的下巴"},
  {n:"nar",t:"回合铃响，拜布钻出围绳，立刻向卡蒂低头"},
  {n:"baibua",f:"flustered",t:"对不起，对不起，痛不痛，要不要冰水，我去拿来"},
  {n:"kati",f:"surprised",t:"等一下，刚才那个是谁啊"},
  {n:"baibua",f:"happy",t:"是我啊……大概吧"},
  {n:"nar",t:"拜布轻轻笑了笑，走去拿水，可是握着杯子的手还在抖"}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"拜布最近一场比赛的影片出现在动态上，她对着对手大喊的那一刻，被剪下来反复播放"},
  {n:"nar",t:"最热门的留言是“跟男生一样粗鲁，一点都不可爱”，第二则是“台上台下两个人，装的吧”"},
  {n:"nar",t:"那天晚上，拜布的妈妈打电话来，你经过房间时，听见扩音里的声音"},
  {n:"nar",t:"“水疗馆的客人看到影片，问是不是站在柜台的那个拜布，妈妈说是……下了擂台，就要变回原来的拜布哦”"},
  {n:"baibua",f:"happy",l:"casual",t:"好的，妈妈，我知道"},
  {n:"nar",t:"晚上十点，更衣室的灯还亮着，你看见拜布站在镜子前，先是水疗馆柜台的笑脸，再换成擂台上的表情，来回切换"},
  {n:"baibua",f:"surprised",l:"casual",t:"……经理，我没有在做什么奇怪的事哦"},
  {n:"baibua",f:"pout",l:"casual",t:"我只是……想看看，哪一张脸才是真正的我"},
  {n:"baibua",f:"pout",l:"casual",t:"在擂台上我可以大喊，谁都不怕，下了台我跟每个人道歉，对每个人微笑，大家喜欢微笑的拜布，可是微笑的拜布，好累"},
  {n:"baibua",f:"pout",l:"casual",t:"如果大喊的那个才是真正的我，那我就不是妈妈想要的那种好女孩了，对吧"},
  {n:"nar",t:"拜布看着镜子，没有笑",choice:[
   {t:"不用急着找出哪个才是真的，在这间拳馆，你不必为了讨好谁而笑，不想笑，就不用笑",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"……不笑，也可以吗"},
    {n:"nar",t:"拜布试着对镜子摆出没有表情的脸，不是接待员，也不是拳手，只是一个困了的女孩"},
    {n:"baibua",f:"happy",l:"casual",t:"……我不笑的脸，也没有很可怕嘛"},
    {n:"nar",t:"然后她笑了出来，比你听过的每一次都大声，也没有遮住嘴巴"},
    {n:"baibua",f:"happy",l:"casual",t:"明天，我要试试看不先道歉，如果没有做错事的话……先试一天就好"}]},
   {t:"下了擂台，就做原来那个可爱的拜布吧，大家都喜欢那样",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"好的，经理说的话跟妈妈一样呢，我会那样做的"},
    {n:"nar",t:"拜布对你笑了笑，跟水疗馆柜台的笑容一模一样，然后关掉更衣室的灯"}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"送货员把拳套箱子丢在门口，箱子破了，拜布赶紧跑去收拾，明明是对方丢的，她还笑着跟他道歉"},
  {n:"nar",t:"那天深夜，你听见沙袋声响个不停，拜布一个人在踢，踢到沙袋的铁链都在抖，然后停下来，向沙袋低头"},
  {n:"baibua",f:"pout",l:"casual",t:"……对不起"},
  {n:"nar",t:"她在跟沙袋道歉",choice:[
   {t:"那天是我说错了，在这间拳馆，不用对谁笑，没有做错，就不用跟谁道歉",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"……经理还记得吗？"},
    {n:"baibua",f:"happy",l:"casual",t:"那明天送货员要是再丢箱子，我就跟他说“请好好放下”……不笑"}]},
   {t:"踢得很好，该去睡了",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"好，晚安"},{n:"nar",t:"她对你笑了笑，又对沙袋笑了笑"}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"赢了比赛的晚上，长桌吵得是整个月之最，塔婷笑得比谁都大声，举着红色汽水跟每个人碰了两轮杯"},
  {n:"nar",t:"晚上十一点，你经过看带室，灯还亮着，塔婷用四分之一的速度看自己的比赛，停在某一脚踢上"},
  {n:"tabtim",f:"surprised",l:"casual",t:"啊，经理！我没在做什么啦，随便看看"},
  {n:"tabtim",f:"happy",l:"casual",t:"赢了嘛，哈哈……可是这一脚慢了半拍，要是对手再厉害一点，早就被反击打倒了"},
  {n:"nar",t:"她比平常更快关掉屏幕，用笑声盖过去，走回长桌"}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"知名女子泰拳专页公布了今年全国女拳手排名，塔婷排第九"},
  {n:"tabtim",f:"happy",l:"casual",t:"第九名！哈哈，比想的好耶，我还以为进不了前十！"},
  {n:"nar",t:"整张长桌都在拍手，塔婷大声笑了笑，然后说要早点去睡"},
  {n:"nar",t:"凌晨四点，你被一下一下的踢靶声吵醒，塔婷一个人踢着挂在柱子上的靶，手带的指节处渗着血迹"},
  {n:"tabtim",f:"surprised",l:"casual",t:"……经理，怎么醒了，快去睡啦，我只是多练一下下"},
  {n:"nar",t:"她笑了，可是那笑意没有到眼睛里"},
  {n:"tabtim",f:"sad",l:"casual",t:"……第九名，就表示有八个人比我强，宁哥传讯息来说“才第九名啊”"},
  {n:"tabtim",f:"sad",l:"casual",t:"我每次输都笑，经理，因为不笑的话，我就会哭，大家都以为塔婷从来不烦恼"},
  {n:"tabtim",f:"sad",l:"casual",t:"我还不够，我想走到全国，可是越练，就越看见自己还差那么远"},
  {n:"nar",t:"手带上又渗出一处血",choice:[
   {t:"你已经很强了，而且还能更强，这两件事同时都是真的，我们一起走到全国，不过要用不伤害自己的方式",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"……已经很强，跟还能更强，可以同时存在吗？"},
    {n:"nar",t:"你帮她拆开手带，塔婷坐在擂台地上，沉默了很久，然后眼泪流了下来，这次没有用笑声盖过去"},
    {n:"tabtim",f:"happy",l:"casual",t:"……哈，还是哭了，在经理面前，好丢脸"},
    {n:"nar",t:"那天早上，训练场前的白板上写着大大的字：“橘猫 → 全国”，下面一行小字：“星期天休息（经理的命令）”"}]},
   {t:"全国第九已经很厉害了，知足吧",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"哈哈，对啊，很知足啦，去睡吧"},
    {n:"nar",t:"她笑得每个时机都刚刚好，可是那整个星期，训练场的灯每晚凌晨四点都亮着"}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"长桌晚餐，珐讲了那个每次都让塔婷笑到流眼泪的笑话，今天塔婷慢了两秒才笑"},
  {n:"fah",f:"pout",l:"casual",t:"塔婷！这可是珐最好笑的笑话耶！"},
  {n:"tabtim",f:"happy",l:"casual",t:"哈哈，好笑好笑"},
  {n:"nar",t:"晚餐后，你看见她的指节上贴了三片新的创可贴",choice:[
   {t:"那天是我说错了，你已经很强，也还能更强，我们一起去全国，不过星期天要休息",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"……你还记得啊"},
    {n:"tabtim",f:"happy",l:"casual",t:"那我可以写在白板上吗？“橘猫 → 全国”，写大大的，让大家都看到，这样就不用再偷偷凌晨四点练了"}]},
   {t:"手怎么了？",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"跑步跌倒啦，哈哈，真是笨手笨脚"}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"艾丽西亚在拳馆前接受电台电话访问，英语夹着泰语回答，配合节奏漂亮地笑着"},
  {n:"alicia",f:"happy",l:"casual",t:"……我不选，两样都是我的梦想，谢谢你们邀请我"},
  {n:"nar",t:"挂断电话后，她打开手机备忘录，在她把屏幕转开之前，你看见最上面一行：“被要求做选择的次数：60”，她删掉零，改成一"},
  {n:"alicia",f:"flustered",l:"casual",t:"……你没看见，对吧？ Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"清晨五点，唱片公司的面包车停在拳馆门口，艾丽西亚顶着舞台妆下车，脸颊上还沾着亮粉，直接走去缠手带"},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. 演唱会一点结束，在车上睡了三小时，够了，今天练踢腿"},
  {n:"nar",t:"她只缠好一只手，就坐在长椅上睡着了，另一卷手带滚到地上"},
  {n:"nar",t:"早上七点，丹师傅走过来看见，替她盖上毛巾，小声对你说：“身体只有一个啊”，然后去打开训练场的灯"},
  {n:"alicia",f:"surprised",l:"casual",t:"……几点了？七点！？我错过早上的练习了"},
  {n:"alicia",f:"pout",l:"casual",t:"丹师傅说的吧，身体只有一个，大家都这么说，节目导演也说过，妈妈也说过一次"},
  {n:"alicia",f:"pout",l:"casual",t:"我累了，好累……可是如果我停掉哪一个，那些叫我选的人就会说“你看吧”，那我就输给他们了"},
  {n:"alicia",f:"sad",l:"casual",t:"我不想选，乐队跟泰拳我都爱，I love both. 为什么同时爱两样东西，会这么累"},
  {n:"nar",t:"脸颊上的亮粉被眼泪晕开了",choice:[
   {t:"你不用向那些人证明什么，因为喜欢，所以两样都做，这样就够了，累的时候可以休息，休息不代表输给任何人",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"……休息，不代表输"},
    {n:"alicia",f:"happy",l:"casual",t:"你是第一个没有叫我选，而是叫我休息的人……明明这才是最简单的答案呢"},
    {n:"nar",t:"那天上午，艾丽西亚和你一起排行程表，有演唱会的星期，练轻一点但不中断，下一周再加重"},
    {n:"alicia",f:"happy",l:"casual",t:"练一半不是放弃，It's a plan. 第六十二次访问，我就这么回答"}]},
   {t:"既然这么累，要不要试着选一边？",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"……你说的话，也跟大家一样"},
    {n:"nar",t:"艾丽西亚把另一只手的手带缠完，没再说一句话，走进训练场，脸上的亮粉沾了一整天"}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"凌晨一点，你的电话响了，是艾丽西亚从演唱会后台打来的"},
  {n:"alicia",f:"sad",l:"casual",t:"……抱歉这么晚打来，今天唱完歌，我突然想到明天五点要练拳，然后，我不想再问任何人该选哪一个了"},
  {n:"alicia",f:"sad",l:"casual",t:"那天你叫我选，我很生气……可是我还是打给你了，很好笑吧"},
  {n:"nar",t:"她身后传来拆舞台的声音",choice:[
   {t:"那天是我说错了，你不用选，明天五点不用来，先休息，然后我们一起排行程表",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"……可以睡到八点吗？"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. 不过行程表要做漂亮一点哦，我要贴在两边的休息室"}]},
   {t:"先去睡吧，明天再说",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"……好，Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"星期五傍晚，女孩们约好去市场后面唱卡拉OK，拳馆门口吵吵闹闹的"},
  {n:"nar",t:"查芭坐在附近的长椅上折手带，同一条，已经折第三次了"},
  {n:"nar",t:"没有人约她，不是不想约，而是大家都以为查芭不喜欢这种事"},
  {n:"nar",t:"车子开走了，查芭看着拳馆大门看了很久，然后低头折起同一条手带，第四次"},
  {n:"chaba",f:"happy",l:"casual",t:"……没什么"}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"茉莉在庙会比赛点数输了，坐在后台哭，大家围着她安慰"},
  {n:"chaba",f:"happy",l:"casual",t:"会输是因为防守掉了，第三回合掉了十二次"},
  {n:"nar",t:"大家都安静了，茉莉哭得更厉害，查芭环顾四周，不明白为什么，就走开了"},
  {n:"nar",t:"晚上八点，女孩们为了让茉莉打起精神去逛夜市，没有人叫查芭"},
  {n:"nar",t:"你在拳馆后面的水边找到查芭，她一个人坐着修一台没有人再用的旧电扇"},
  {n:"chaba",f:"happy",l:"casual",t:"……我说的是实话，为什么大家都不说话了"},
  {n:"chaba",f:"pout",l:"casual",t:"我不懂别人的感受，每次都是说出口才知道说错……然后就一个人了"},
  {n:"chaba",f:"pout",l:"casual",t:"小时候只有船和泰拳，没有跟朋友逛过夜市，也没有去过卡拉OK"},
  {n:"chaba",f:"pout",l:"casual",t:"……我想去一次，像普通人一样"},
  {n:"nar",t:"她手里的螺丝刀停了下来",choice:[
   {t:"我们去夜市吧，现在就去，路上我会告诉你别人是怎么想的，然后你自己去跟茉莉说对不起",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"……现在"},
    {n:"nar",bg:"night_north",t:"夜市人挤人，查芭紧紧走在你旁边，一路上你解释，输了哭的人，不想听为什么会输，只是想知道，有人在身边"},
    {n:"chaba",f:"happy",l:"casual",t:"……记住了"},
    {n:"nar",t:"在烤丸子摊遇到女孩们，查芭直直走向茉莉"},
    {n:"chaba",f:"pout",l:"casual",t:"……对不起，我说得太重了，茉莉打得很好，第一回合特别好"},
    {n:"mali",f:"surprised",l:"casual",t:"……查芭姐"},
    {n:"nar",t:"茉莉抱住查芭，查芭僵在原地"},
    {n:"chaba",f:"flustered",l:"casual",t:"……三秒……五秒也可以"},
    {n:"nar",t:"那晚查芭把没试过的摊子全试了一遍，提着五袋点心，回拳馆前就吃光了两袋"}]},
   {t:"你说的没有错啊，是别人太敏感了",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"……嗯"},
    {n:"nar",t:"查芭把电扇修好了，它会转，可是没有人用，隔周，她坐在长桌的末端，又更远了一个位子"}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"大家从卡拉OK回来，在车上还大声唱个不停，查芭照例站着等着替大家开拳馆大门"},
  {n:"nar",t:"茉莉递给查芭一支卡拉OK的小荧光棒：“买给你的伴手礼～”，查芭接过来，却不知道该说什么"},
  {n:"chaba",f:"pout",l:"casual",t:"……经理，那天你说是别人太敏感，可是茉莉买东西给我，我该说什么"},
  {n:"nar",t:"查芭看着手里的荧光棒",choice:[
   {t:"那天是我说错了，试试看说“谢谢，下次我可以一起去吗”",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"……茉莉，谢谢，下次，我可以一起去吗？"},
    {n:"mali",f:"happy",l:"casual",t:"当然可以啊，查芭姐！就下星期五！"},
    {n:"chaba",f:"happy",l:"casual",t:"……下星期五，记下来了"}]},
   {t:"说谢谢就好",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"……谢啦"},{n:"nar",t:"茉莉笑了笑，走进房间，查芭还拿着荧光棒，在门口站了好一会儿"}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","请好好放下"],["k","拜布没有笑！"],["baibua","今天不想笑……不过咖喱面很好吃，就笑了一下下"]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","拜布今天只道歉了三次！我数的！"],["baibua","那三次，我是真的做错了"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","今天练习输给珀洛伊，我不用笑混过去，再来一次！"],["p","……来吧"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","（在白板上的“橘猫 → 全国”旁边，又画了一条线）"],["tabtim","星期天休息哦，经理的命令！"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","这周有演唱会，练轻一点，It's a plan."],["r","她的行程表，比我的还准"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","（一边哼着Sportygal的歌，一边打靶）"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","……茉莉，今天感觉怎么样？"],["m","查芭姐竟然问我了！很好哦～！超级好！"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","查芭三十八分！哈哈"],["chaba","……再来一首"]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["华富里","曼谷","孔敬","合艾","清迈","芭提雅"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"艾丽西亚那周有Sportygal的演唱会，不能接比赛":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ 艾丽西亚在Sportygal演唱会演出：${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} 拳馆分成 ฿${sh.toLocaleString()}${both?" · 按排好的行程轻度练习":" · 只能练一半，疲劳增加"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"艾丽西亚的演唱会行程",d:`艾丽西亚的Sportygal演唱会：${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]}，第${alGigWkLabel(G,q.at)}周  · 那周不能替她接比赛 ${both?"按排好的行程轻度练习":"只能练一半，疲劳增加"}`,
    res:`拳馆分成 ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

/* ---------- register ---------- */
(function(){for(const c in RD_CHATS){if(typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];if(!CHAT[c].some(x=>x.id===RD_CHATS[c].id))CHAT[c].push(RD_CHATS[c]);}}
  if(typeof EVENTS!=="undefined")for(const e of RD_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RD_TALK);})();
