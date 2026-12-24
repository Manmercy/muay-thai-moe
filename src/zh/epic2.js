/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"摇晃的船上擂台",d:"踢腿容易落空 · 双方都更快没力"},
 dirt:{n:"寺庙前的泥地擂台",d:"双方都难闪避 · 膝撞容易命中"},
 slope:{n:"山坡上的泥地",d:"双方踢腿都容易失衡 · 拳变重"},
 dim:{n:"昏暗的仓库",d:"双方出招都容易落空"},
 lot:{n:"午夜停车场",d:"天气凉 · 双方的肘击都更锐利"},
 kids:{n:"孩子们在擂台边加油",d:"我方士气 +"},
 charity:{n:"严格的慈善赛裁判",d:"缠抱很快被分开 · 双方膝撞都难命中"},
 fairloud:{n:"音乐震耳的庙会广场",d:"听不清角落的声音 · 双方士气 −"},
 wood:{n:"老拳馆的木地板",d:"脚步稳 · 双方踢腿更准"},
 shop:{n:"狭窄的店门口",d:"难闪避 · 双方容易缠抱"},
 yard:{n:"高脚屋下的泥地",d:"双方都难闪避"},
 pier:{n:"凌晨两点的码头",d:"地面湿 · 双方踢腿容易落空"},
 lamp:{n:"油灯下的寺庙空地",d:"双方出招都容易落空"},
 lotsouth:{n:"店门前的停车场",d:"水泥地发烫 · 双方体力恢复慢"},
 monkey:{n:"猴子在擂台边捣乱",d:"容易分心 · 双方出招容易落空"},
 track:{n:"自行车场的橡胶地",d:"脚步轻 · 双方容易闪避"},
 sand:{n:"沙滩上的擂台，沙很深",d:"踢腿容易落空 · 双方体力恢复慢"},
 lights:{n:"刺眼的荧光棒",d:"我方出招容易落空"},
 court:{n:"湿滑的篮球场",d:"双方都容易踢空"},
 gala_phone:{n:"满场的手机灯",d:"光线暗，但全馆都在加油 · 我方士气 +"},
 gala_lit:{n:"宴会厅的灯亮了",d:"可以尽情打"},
 studio:{n:"滚烫的摄影棚灯光",d:"双方体力恢复慢"},
 storm:{n:"暴风雨中的码头",d:"大雨 · 双方所有招式都容易落空"},
 live:{n:"大城广场现场直播",d:"数万人观看 · 双方士气 +"}});
const EP_ARENA={n1:"boat",n2:"dirt",n3:"slope",n4:"dim",n5:"lot",i1:"kids",i2:"charity",i3:"fairloud",i4:"fairloud",i5:"wood",
 s1:"shop",s2:"yard",s3:"pier",s4:"lamp",s5:"lotsouth",c1:"monkey",c2:"track",c3:"sand",c4:"lights",c5:"court",
 fin_isan:"studio",fin_south:"storm",fin_central:"live"};
const EP_CONDFX={
 boat:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.05);S.brk*=.9;}},
 dirt:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.03);}},
 slope:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);ad(S,"dmg","punch",.04);}},
 dim:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lot:(A,B,ad)=>{for(const S of [A,B])ad(S,"dmg","elbow",.06);},
 kids:(A)=>{A.mor+=.05;},
 charity:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","knee",-.04);},
 fairloud:(A,B)=>{A.mor-=.03;B.mor-=.03;},
 wood:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",.03);},
 shop:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.02);}},
 yard:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)-.03;},
 pier:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.05);},
 lamp:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lotsouth:(A,B)=>{for(const S of [A,B])S.brk*=.9;},
 monkey:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.03);},
 track:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)+.03;},
 sand:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);S.brk*=.9;}},
 lights:(A,B,ad)=>{for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,-.03);},
 court:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.04);},
 gala_phone:(A,B,ad)=>{A.mor+=.06;for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.02);},
 gala_lit:()=>{},
 studio:(A,B)=>{for(const S of [A,B])S.brk*=.88;},
 storm:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.05);},
 live:(A,B)=>{A.mor+=.05;B.mor+=.05;}};

/* ---------- the bosses' own moves (opponent side only) ---------- */
const EP_SIG={
 ep_n5:{n:"雇佣肘",d:"肘击异常沉重",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"不脱西装的拳头",d:"拳非常重，但体力恢复慢",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"雇佣缠抱",d:"内围膝撞又准又重",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"星探的眼光",d:"看透比赛，擅长闪避",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"白熊的右手",d:"右拳很重",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"新的右手",d:"右拳很重",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"白熊之抱",d:"缠抱紧到无法呼吸 · 膝撞沉重",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"照剧本反击",d:"反击准",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"对着镜头微笑",d:"士气不掉 · 擅长闪避",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

/* what a bout of the story carries: the place, the boss move, and the edge the approach bought */
function epEdge(e,F,last){const id=e.id==="fin"?"fin_"+(e.__r||""):e.id,w=(e.__way&&e.__way.fx)||{};
  let cond=e.__cond!==undefined?e.__cond:("cond" in w?w.cond:EP_ARENA[id]);if(cond&&!RING_COND[cond])cond=null;
  const x={amor:(w.amor||0)+((last&&e.__ev)?e.__ev.amor:0),bmor:(w.bmor||0)+((last&&e.__ev)?e.__ev.bmor:0),intel:w.intel?1:0};
  return {cond:cond||undefined,sig:EP_SIG[F.qk]?F.qk:undefined,epx:x};}
{const af=applyFlavor;applyFlavor=function(F,b){af(F,b);if(!b)return;const A=F.A,B=F.B,ad=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  if(b.cond&&EP_CONDFX[b.cond])EP_CONDFX[b.cond](A,B,ad);
  if(b.sig&&EP_SIG[b.sig])EP_SIG[b.sig].fx(B,ad);
  const x=b.epx;if(x){A.mor+=x.amor||0;B.mor-=x.bmor||0;if(x.intel)for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,.03);}};}
/* pills on the pre-fight sheet */
function epPreHTML(b){if(!b||(!b.sig&&!b.epx&&!b.region))return "";const out=[];
  if(b.region&&b.cond&&RING_COND[b.cond])out.push(`<span class="pill sm red" title="${RING_COND[b.cond].d}">⚠ ${RING_COND[b.cond].n}</span>`);
  if(b.sig&&EP_SIG[b.sig])out.push(`<span class="pill sm red" title="${EP_SIG[b.sig].d}">💀 ${EP_SIG[b.sig].n}</span>`);
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"看穿对手":x.bmor>=x.amor?"对手动摇":"我方振奋"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"从正面上船，当着客人的面挑战赌场打手",fx:{amor:.05,rep:1},then:[epN("整艘船的人都转头看，打手笑了笑，把拳套丢过来")]},
  {t:"请坎叔把船靠到船尾，趁没人发现先撬开铁柜",fx:{skip:1,cost:8000},then:[epN("坎叔的船擦到赌船，漆都刮掉了，铁柜打开了……可是最强的看守听见声音，正好挡住出口")],wx:[epNpc("坎叔","我的船掉了一条漆，要花八千修……值得")]},
  {t:"让卡蒂去看庄家桌上的账本",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"爷爷的欠债账本，也长得像这样……每一行，都是某个人的家"},{n:"kati",l:"casual",f:"angry",t:"赌场打手累的时候防守会放低，他把人赶下船的时候我看到的"}]}],
 n2:[{t:"照邦师傅说的，在寺庙前的泥地擂台打",fx:{allySk:1},then:[epNpc("邦师傅","把鞋脱了，该站哪里，泥土会告诉你")]},
  {t:"请全村的人来围着擂台站",fx:{amor:.06,bmor:.06},then:[epN("村民拿着扫把和煮盐的锅子，把泥地擂台围得满满的，穿皮衣的人面面相觑")]},
  {t:"先把地契拿去县公所查，再回来",fx:{skip:1,cost:5000},then:[epN("土地官确认地契号码是假的，一个拿文件夹的人听到消息就先开车跑了，只剩不肯退让的打手")]}],
 n3:[{t:"走正面的路上山，一个一个打过打手",fx:{amor:.04}},
  {t:"让南蓬带路走果园后的捷径",fx:{skip:1,cond:"slope"},then:[epN("捷径陡到要抓着榴莲树根爬，一爬上去，就遇到最后一个打手正站在坡上空地等着")]},
  {t:"上山前，和卡蒂先去拜他绍师傅的祠",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"他绍师傅，请借我一点力量，今天，不是为了自己而打"}]}],
 n4:[{t:"直接冲破正门进去",fx:{amor:.05},then:[epN("铁门倒下的巨响传遍工厂，所有看守同时跑了出来")]},
  {t:"切断仓库的电，从后面进去",fx:{skip:1},then:[epN("整间工厂停电，第一个看守跑去看电箱，后面没人……可是仓库里暗到只看得见影子")]},
  {t:"让珐偷偷拔掉三辆面包车的火星塞线",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"挂黑牌的面包车停着监视……小时候来讨爸爸债的人，也是这样把车停在珐的学校门口，给珐五分钟"},{n:"nar",t:"三辆面包车都发不动，第一个看守跑去看车，仓库入口的人变少了"}]}],
 n5:[{t:"接下挑战，准时赴约",fx:{amor:.05}},
  {t:"提早半小时去，先看好退路",fx:{bmor:.08},then:[epN("龙哥到的时候，两个出口都已经站着拳馆的人，他停了半步")]},
  {t:"让拜布在开始前跟龙哥说话",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","龙哥，你的老大，从来没有来看过你打拳，对吧？"),epNpc("龙哥","……闭嘴","hialong_angry")]}],
 i1:[{t:"当着所有家长的面挑战星探",fx:{rep:1,amor:.04}},
  {t:"先请颂蓬老师把第14.3条念给家长听",fx:{bmor:.1,allySk:1},then:[epNpc("颂蓬老师","如果孩子在十八岁前退出，父母必须退还那伽给的每一分钱，外加三倍违约金……有谁读过这一条了？"),epN("全场的家长都安静下来，星探开始收文件夹")]},
  {t:"让塔婷在比赛前教孩子们踢十分钟",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","膝盖抬高高，踢！好棒！塔婷像你们这么大的时候，也是这样练的！"),epN("一半的孩子，都跑到诗里猜拳馆的角落边站着")]},
  {t:"让茉莉去跟站在后面的妈妈们聊聊",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"茉莉的妈妈也是一个人养弟弟妹妹……如果那时候有人拿一大笔钱来，妈妈说不定也会签"},{n:"mali",l:"casual",f:"happy",t:"可是，孩子想打拳，是因为想打，不是因为欠了谁……妈妈们，请先看合约哦"},epN("三位妈妈把报名表折起来收进包包")]}],
 i2:[{t:"立刻代替那孩子上场",fx:{amor:.06}},
  {t:"先让佩医生收集好证据，再打",fx:{allySk:1,bmor:.05},then:[epNpc("佩医生","量体重、验尿、拍下减重表……好了，去吧")]},
  {t:"让琳跟佩医生谈减重表的事",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"我以前的拳馆，也叫受伤的选手上场……我当晚就离开了，没有跟任何人道别"},{n:"rin",l:"casual",f:"angry",t:"这孩子合约里的第14.3条……就是格立先生曾经想叫我写的那一条，雇佣拳手也照同一张表减重，第三回合他就会没力"}]}],
 i3:[{t:"让斑虎站在我们的角落加油",fx:{amor:.08},then:[epNpc("斑虎","以前我就站在这个角落替自己的孩子加油……今天，我替你们拳馆加油","suea")]},
  {t:"假装要把选手卖给那伽，引他打开信封",fx:{skip:1,rep:-1},then:[epN("星探当面打开信封数钱，发现被骗后大怒，立刻派出最强的雇佣拳手"),epN("庙会里有人看见诗里猜拳馆跟那伽的人坐着谈，整个广场都在窃窃私语")]},
  {t:"让珀洛伊用呵叻话跟孩子的父母聊",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"我们家的孩子，不用卖给任何人，妈妈，在自己家乡练，也能当冠军"},epN("好几位父母当面把信封退给星探")]}],
 i4:[{t:"上场，让宁哥看个清楚",fx:{amor:.04}},
  {t:"上场前先传讯息给宁哥",fx:{bmor:.08},then:[epN("宁哥看完讯息，把手机盖了起来，没有回，旁边的那伽选手奇怪地看了他一眼")]},
  {t:"让塔婷在开始前去坐在宁哥旁边",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","哥，你什么都不说也没关系……塔婷只想在这里坐一下下"),epNpc("宁哥","……坐啊","nil")]}],
 i5:[{t:"直接把那伽的人赶走",fx:{amor:.04}},
  {t:"先帮师傅把沙袋从车上搬下来",fx:{amor:.06,bmor:.06},then:[epN("全馆一起把沙袋一个一个搬下来，那伽的人站着看，直到最后一个沙袋挂回原位")]},
  {t:"让塔婷踢靶，给师傅看爸爸的踢法",need:"tabtim",fx:{amor:.12},then:[epN("老师傅看塔婷踢了三下，笑着流下眼泪：“跟你爸一模一样，连左脚会稍微离地都一样”")]}],
 s1:[{t:"坐在店里等他们来收钱",fx:{amor:.04}},
  {t:"让惠姐用一整袋一铢硬币付钱，拖延时间",fx:{bmor:.08,allySk:1},then:[epNpc("惠姐","你要数清楚啊，我可是数了三个晚上"),epN("收保护费的人数硬币数到满头大汗，整间店的客人都笑了")]},
  {t:"让珐挡在店门口",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"珐十岁的时候，也是这样挡在学校门口……说“明天珐自己拿钱来”"},{n:"fah",l:"casual",t:"今天，已经没有明天了，惠姐，一毛钱都不用付"},epNpc("惠姐","小姑娘……你站在那里，好像老虎啊"),epN("收钱的人停在店门口，盯着珐手臂上的虎纹看了好久，才转头叫自己的打手来")]},
  {t:"让查芭用南部话快速地骂他们",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","……别想在这家店收钱，滚远点"),epN("两个外国男人一个字都听不懂，却每个字都明白")]}],
 s2:[{t:"全馆守在茉莉妈妈家门前",fx:{amor:.05}},
  {t:"跟着皮卡车去码头堵人",fx:{skip:1},then:[epN("拳馆在码头追上了皮卡车，第二个司机还在车上，而茉莉家里，只剩妈妈一个人守着")],wx:[epNpc("茉莉的妈妈","……妈妈抱着咖喱锅，在屋子底下等了一整晚哦")]},
  {t:"让茉莉带查芭走进家里",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"查芭……这个家，还有查芭睡觉的地方哦，妈妈从来没有收掉"},epC("south","sad","……嗯")]}],
 s3:[{t:"埋伏在木箱后面，等船靠岸就突击",fx:{bmor:.08}},
  {t:"先通报水警，让季马着急",fx:{skip:1,rep:1},then:[epN("海湾口传来水警的警笛声，船员先搭快艇跑了，季马别无选择，只好自己上场")]},
  {t:"让查芭听船引擎的声音，说谁在哪艘船上",need:"chaba",fx:{intel:1},then:[epC("south","angry","……左边那艘引擎声大，人多，右边安静，季马在右边那艘")]}],
 s4:[{t:"直接上皮影戏幕后的擂台",fx:{amor:.04}},
  {t:"请皮影师傅演一出抢船帮派的戏给村民看",fx:{amor:.06,bmor:.08},then:[epN("白熊的皮影出现在幕上，全场村民一片嘘声，站在后面的帮派分子开始往后退")]},
  {t:"让查芭自己替皮影配音",need:"chaba",fx:{amor:.12},then:[epC("south","happy","……白熊抢了船，可是，大海不答应"),epN("全场大笑，查芭讲得慢，可是每个字都打中了")]}],
 s5:[{t:"照常开店，等他们自己来",fx:{amor:.04}},
  {t:"先请艾米老师翻译帮派的语音讯息",fx:{intel:1,allySk:1},then:[epNpc("艾米老师","他们说左撇子会先上，大个子会踢低腿")]},
  {t:"让查芭先打电话给爸爸",need:"chaba",fx:{amor:.12},then:[epNpc("查芭的爸爸","店能开，就开吧……就算店关了，爸爸还有女儿"),epC("south","sad","……嗯")]}],
 c1:[{t:"直接闯进假影片的拍摄现场",fx:{amor:.04}},
  {t:"请阿奥哥全程直播，让观众全部看见",fx:{bmor:.08,rep:1},then:[epN("阿奥哥的直播五分钟内就破万人，假摄影团队想用手遮镜头")]},
  {t:"让艾丽西亚走去站在扮成她的演员旁边",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. 你的发型很漂亮呢，不过我从来没有只戴过一边耳环"),epN("假演员脸色发白，整个剧组都停了下来")]}],
 c2:[{t:"马上去追剪断刹车线的人",fx:{amor:.05}},
  {t:"让琳比对帐篷前的监视器和粉丝的影片",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"第212格，戴绿帽子的人在脚踏车旁弯腰……粉丝从这个角度拍的影片，脸看得很清楚"},epC("central","happy","华富里的聪明，数字版呢"),{n:"rin",l:"casual",t:"……应该是镜头版的聪明"},epN("拳馆直接走向动手的那个人，他的同伴已经先跑了")]},
  {t:"请梅贝尔指出每场都在拍她的人",fx:{bmor:.08},then:[epNpc("梅贝尔","那个人……还有那个人，三个月来，每一场我都看到他们的脸","mabelle")]}],
 c3:[{t:"把私生饭引到沙滩上",fx:{amor:.04}},
  {t:"悄悄换休息室，看谁会知道",fx:{intel:1},then:[epN("不到十分钟，就有人拿着荧光棒站在新休息室门口，这表示行程真的是内部的人泄漏的")]},
  {t:"让艾丽西亚自己走出去面对他们",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","拍吧，拍清楚一点，我一点都不怕")]}],
 c4:[{t:"依约下去停车场",fx:{amor:.04}},
  {t:"先请饭店保安关上出口",fx:{bmor:.1},then:[epN("停车场的门一扇一扇关上，私生饭首领回头看了一眼出口，又用笑容掩饰过去")]},
  {t:"让艾丽西亚边直播边走下去",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","各位，今晚我要带大家去看，跟踪了我一整年的人"),epN("直播人数一直往上冲，停车场里的荧光棒，一支一支地变少")]}],
 c5:[{t:"把拍小朋友的人赶出球场",fx:{amor:.04}},
  {t:"先请米妮带孩子们进更衣室",fx:{amor:.08},then:[epNpc("米妮","大家进去吧，篮球不用收，等一下我来收")]},
  {t:"让艾丽西亚先抱着膝盖坐在米妮旁边",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","米妮……你一点错都没有哦"),epNpc("米妮","……我知道，可是，再让我这样坐一下")]},
  {t:"让珀洛伊带孩子们去球场另一边跑跑道",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"这种跑道的线，我爸爸以前替像你们这样的孩子画过……起跑慢的，重跑"},{n:"ploy",l:"casual",f:"angry",t:"不用回头看那些镜头，看着终点就好"},epN("孩子们跑到球场另一边去了，拿相机的人只剩空荡荡的看台可拍")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"最后一组开始前，拜布的爸爸打开文件夹……要先给龙哥看哪一样证据？",best:3,
  good:[epNpc("龙哥","……这个签名","hialong"),epC("north","angry","每一页都有你老大的签名，可是没有一页有龙哥的名字……他从一开始，就打算丢下你了"),epN("龙哥朝二楼的贵宾室看了很久，才慢慢脱下西装外套，搭在围绳上")],
  meh:[epNpc("龙哥","这些东西我早就看过了，不会因此就输","hialong")]},
 isan:{q:"主赛前，塔婷拿到一分钟的麦克风……要给镜头看哪一样证据？",best:1,
  good:[epN("塔婷把十三岁孩子的医疗报告放上摄影棚的大屏幕，观众的讯息涌进来，系统都当掉了"),epNpc("碧哥","……全国都看到了","phet"),epN("那伽的星探头子转头看向控制室，没有人敢下令切画面")],
  meh:[epN("塔婷把文件夹举上屏幕，有些观众看不懂，控制室赶紧切进广告")],
  note:{3:[epC("isan","sad","……这封信是宁哥的，塔婷要留着给哥哥自己看，不会放上屏幕")]}},
 south:{q:"跟鲍里斯的主赛前，查芭的哥哥握着无线电……要让哪一样证据传遍整个码头？",best:2,
  good:[epN("码头上每一台无线电都传出玛叔的声音：“我亲眼看见，他们抢船的那个晚上，我就在那里”"),epN("码头上的拉威渔民全都在雨中站了起来，鲍里斯环顾四周，第一次，他看起来像个小个子")],
  meh:[epNpc("查芭的哥哥","他根本没在听……雨声都盖过去了")]},
 central:{q:"主赛前，敏在后台拿着平板……要在直播放哪一样证据？",best:3,
  good:[epN("吉先生的声音响遍大城广场：“就算我被开除，乐队的共用行事历还是打得开”"),epN("直播的留言停了一下，然后一口气冲上万条，私生饭首领第一次收起了笑容")],
  meh:[epN("直播放出了证据，观众送上爱心，可是私生饭首领还是对着镜头笑")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"什么都不用拿出来，让拳头说话",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("全馆同时点头，没有人再多说一句话")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"爸爸那边传来消息……金龙的人回来了，不是他自己来，而是躲在某个人的影子里",
 isan:"经理……塔婷有事想请你帮忙，伊善的孩子们和那伽联赛的事，还有……宁哥的事",
 central:"那个……私生饭又回来了，这次他们不只跟踪我，还跟踪我的朋友",
 south:"……酒吧关了，可是，熊还没死，我又听见那艘快艇的声音了"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`第一个故事在等着：${where} · 可以计划旅程前往：${where}（计划旅程页面有 📜 标记）`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · 下一段故事地点：${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`经理……村民还在等我们，地点：${w}，我担心到睡不着`,isan:w=>`经理！还有人在等我们，地点：${w}！塔婷已经收好行李了`,
 south:w=>`…${w}，还在等`,central:w=>`那个……有件事还没结束，地点：${w}，我每晚都在看新闻`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["还有一件事想问……如果我说，想去诗里猜拳馆练习，在卡蒂旁边打拳，经理会收我吗？","诗里猜拳馆……总有一天，我也想去那里练习，可是，还不敢开口"],
 isan:["经理……塔婷可以搬去诗里猜拳馆吗？爸爸说，帮过我们家的拳馆，塔婷要去替他们打拳","塔婷想去经理的拳馆……不过先再熟一点再说啦！哈哈"],
 south:["……我要去诗里猜拳馆，如果经理肯收的话","……诗里猜拳馆，我想去，可是，时候还没到"],
 central:["那个……我想替保护过我朋友的拳馆打拳，我可以去诗里猜拳馆吗？","总有一天，我想去你的拳馆……现在，请让我们先更熟一点吧"]};
const EP_CUP={north:"可是，北部的奖杯还在我手上哦……先来赢走它，我再考虑诗里猜拳馆的事",isan:"不过伊善的奖杯还是塔婷的！先来抢走再说，哈哈",
 south:"……南部的奖杯还在我这里，先来拿吧",central:"不过中部的奖杯还是我的……先赢过我，我们再谈"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("先赢得她的奖杯，她就会自己开口想来拳馆")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("下周她会寄合约信到拳馆"):epN("和她的亲密度还不够 · 常约会、聊天或带她一起旅行，她就会自己开口")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"证据都齐了……可是北部的奖杯还没分出胜负，先在擂台上赢过我，我们再一起去对付大老板",
 isan:"齐了！不过伊善的奖杯还在塔婷这里，先来抢走，我们再一起去掀了那伽的擂台！",
 south:"……证据齐了，可是南部的奖杯还没分胜负，先跟我打，再一起去找熊",
 central:"证据都齐了……不过中部的奖杯还是我的，先赢过我，我们再一起上直播"};
const EP_RIVAL={n1:["north","奖杯的事以后在擂台上解决……不过这件事，请先帮帮我"],i1:["isan","伊善的奖杯我们还在抢啦，哈哈，可是孩子们的事，比奖杯更重要"],
 s1:["south","……南部的奖杯，以后再打，先处理这件事"],c1:["central","在擂台上，我们还是对手……可是下了擂台，我相信你的拳馆"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&/^ค่ายศิริชัยเปิดสาขา/.test(x.t||""));if(k>=0)L[k]=epN(`家人：${RG[r].champ}已经替你留好土地 · 赢得那伽联赛后可开分馆`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"卡蒂",mali:"茉莉",ploy:"珀洛伊",rin:"琳",fah:"珐"};
{const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p);if(!e)continue;
  const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need));if(!w)continue;const nm=G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||"";
  h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 有故事在等</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 有故事在等 · ${esc(nm)}应该也想去</small>`);}}catch(x){}
  /* v1.91.481: chapters no longer wait for the belt, so a province still showing its distance gets the scroll too */
  try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]):"";
    h=h.replace(`data-v="${p}">${esc(D.name)}<small>${D.km} 公里</small>`,`data-v="${p}">${esc(D.name)}<small class="ep-due">${D.km} 公里 · 📜 有故事在等${nm?` · ${esc(nm)}应该也想去`:""}</small>`);}}catch(x){}return h;};}
