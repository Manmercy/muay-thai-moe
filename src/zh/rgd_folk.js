/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      First to three. No new menu, stat or currency. Once won, it is done.
   3) four more chats for each regional champion.
   First edition only for the champions' lines (later editions have other names). Ships with region.js. */
const rfN=(t,x)=>Object.assign({n:"nar",t},x||{}),rfS=(id,f,t)=>({n:id,f,l:"casual",t});
/* e: entrance · r: second try · w: she lost (result card) · l: she won (result card) · aw/al: after the bout. "@" = she speaks, otherwise narrator */
const RF_CH={
 chiangrai:{e:["高甘拿着一块白布上了擂台，跪下来把自己角落的地板擦到发亮，裁判站着等了三分钟","@擂台要先弄干净才行……那边也是，脚抬一下哦","裁判乖乖地抬脚让她擦"],
  r:["@又来啦，上次你们拳馆的鞋印，我刷了两天"],
  w:["输了……不过地板还是亮的","我的肘击白净又干净，你的拳头也一样干净呢"],l:["我帮你擦汗哦……擦的是地板上的","谢谢你上擂台前先脱鞋"],
  aw:["高甘把那块白布递过来，布上留着一个诗里猜拳馆的鞋印","@这个印子我不洗，留着看明年该站在哪里"],al:["@要再来哦，我会擦好擂台等你"]},
 nan:{e:["南蓬带着四十个助手走来，全都是同一艘龙舟的桨手，红角挤到围绳都绷紧了","南蓬说话太小声，裁判得把耳朵贴过去，然后转头说：“她说你的鞋很好看”"],
  r:["南蓬又小声说了什么，裁判翻译：“她说想你了”"],
  w:["（小声）你好厉害哦…… ","（小声）四十个桨手全都哭了"],l:["（小声）对不起，会痛吗","（小声）嘿……哟……嘿"],
  aw:["南蓬在赢家耳边小声说了好久，才走回四十个桨手那里","整车的人都问她说了什么，得到的回答是：“完全没听到，可是点头了”"],al:["四十个桨手为输的一方鼓掌，节奏整齐得像在划船"]},
 uttaradit:{e:["通迪戴着断了镜脚的眼镜走上擂台，拿着断柄的雨伞，角落里还有一支裂屏的手机在拍影片","@坏的东西也还能用，断刀将军披猜大人都打胜仗了","然后她对着镜头笑得好灿烂，牙齿白到反光"],
  r:["通迪带着只剩三只脚的角落椅回来了，她坐得稳如泰山"],
  w:["心还没断！……断的只有椅脚","输了还是笑得出来，牙齿都还在"],l:["断刀断一边就够了","赢了！先让我拍照，屏幕裂了可是拍得到哦"],
  aw:["@你知道吗，将军以前也叫通迪，跟我一样，因为他不像别人嚼槟榔，大家叫他白牙通迪","@所以我一天刷五次牙"],al:["@输了就带回去修，坏掉的东西都能修好"]},
 lampang:{e:["比赛时间到了，铁马还没来，广播说她的马车卡在草料店门口，马不肯走","十分钟后，马走到擂台边，铁马直接从马背跳上擂台","@不好意思，它饿了……“它”是指马哦，不是我"],
  r:["这次铁马准时到了，因为已经先买好了草料"],
  w:["连马都在对你点头了，我认输也可以","我每次踹完都会失去重心，马也是这样"],l:["马太高兴，把花环吃掉了","这种踹法是马教我的"],
  aw:["马走过来闻了闻腰带，然后把赢家的花环吃掉一半","@它喜欢你呢，平常它只吃我的"],al:["马把头靠在输家肩上好久，没有人敢动"]},
 udon:{e:["红莲打着哈欠走上擂台，助手端着两杯咖啡跟在后面","@不好意思啦，红莲早上开，过了十一点就合起来了……现在晚上八点耶","她喝光两杯咖啡，眼睛立刻睁得大大的"],
  r:["红莲带了四杯咖啡来，认真程度是上次的两倍"],
  w:["如果是早上七点打，红莲才不会输呢","已经输了哦……那可以去睡了吧"],l:["赢了吗，红莲还以为在做梦","第二杯咖啡刚好发作了"],
  aw:["早上醒来有人传来照片，是红莲清晨六点坐船在莲花湖中央，笑容满面，眼睛亮晶晶的","“下次早上来，带你去看真的红莲”"],al:["红莲挥手道别，然后撞上柱子，因为她已经睡着一半了"]},
 khonkaen:{e:["迈考走上擂台，直接走到对手面前，拿出皮尺量她泰拳短裤的腰围","@这条裤子剪歪了，打完迈考帮你改","等铃响的时候，她又坐着绑了两排扎染线"],
  r:["@还是上次那条裤子吗？迈考看不下去了啦"],
  w:["输可以，可是裤子不能皱","丝线断了可以再接，等一下迈考重新接"],l:["这样密密的膝撞，就叫做织得紧","来，帮你补裤子，打完了也要互相照顾"],
  aw:["回程那天早上，房门口挂着一条扎染丝绸泰拳短裤，裤腰绣着诗里猜拳馆的名字","太漂亮了，没有人敢穿去打"],al:["迈考替输家把裂开的线缝好，才肯下擂台"]},
 buriram:{e:["全场熄灯，一声雷鸣轰隆，然后赛法就站在擂台中央","灯一亮，看见一位大叔站在柱子后面摇着铁皮","@叔叔！不是叫你躲好吗！"],
  r:["又响起一声雷，这次全场先为大叔鼓掌，才为拳手鼓掌"],
  w:["雷不会打中同一个地方两次的……赛法忘了","叔叔！输的时候就不用打雷了啦！"],l:["轰隆！……叔叔，慢了一秒啦","光有拳头不够，还要有音效"],
  aw:["那天晚上真的打了一声雷，赛法拿布盖着头，蹲在擂台边","@别跟别人说哦……赛法怕打雷"],al:["大叔走过来为铁皮摇得太大声道歉，还给了一包糖果"]},
 ubon:{e:["天通走上擂台走得非常慢，慢到出场曲都放完两遍了","@很……高……兴……认……","“识你！”全场观众帮她接完，天通点头致谢……慢慢地"],
  r:["@又……来……","“啦！”观众熟练地替她回答"],
  w:["输……了……啦……","好……美……（指我们的拳头）"],l:["慢慢……可是……会……到","谢……（观众：谢！）"],
  aw:["天通送了一支小小的雕花蜡烛，花纹细到得拿灯照才看得清","问她刻了很久吗，她从擂台门口开始回答，说完时正好走到车边：“……三……个……月”"],al:["@下次……再……","“来哦！”全场一起挥手"]},
 lopburi:{e:["卓通背上趴着一只猴子走上擂台，没有人知道是谁的猴子，连卓通也不知道","猴子抢走裁判的哨子，自己吹了开始","@它不是跟我来的啦，不过它判得很准"],
  r:["这次裁判把哨子在脖子上绑了两圈，猴子看了看，转头抢走了他的领结"],
  w:["猴子给她十分满分，我说不过它","被骗的是我！那是我的招式耶"],l:["骗左边，骗右边，香蕉都不知道跑哪去了！","连猴子都在拍手，看到没"],
  aw:["上车回去时，经理找不到车钥匙，卓通叹了口气，走去跟屋顶上的猴子谈","钥匙拿回来了，用两包花生换的"],al:["猴子走来把半根香蕉放在输家旁边，然后静静走掉"]},
 suphan:{e:["美迈把一本厚厚的教本摊在角落柱上，向全场观众宣布","@我的第一脚在第四十七页哦，有书的人可以翻开来看","真的有三个观众翻开来看"],
  r:["美迈带着第二本教本来，封面写着“修订版”"],
  w:["那招教本里没有耶！……先让我记下来","最后一页写着“输了要行礼”，我来行礼"],l:["跟第九十二页写的一模一样呢","赢了，让我唱一段伊修民谣哦"],
  aw:["美迈请赢家把刚才那招再示范三遍，边做笔记边画图","@这一页我会写上诗里猜拳馆的名字哦，下次再版寄一本给你们"],al:["美迈撕下一张纸给你，上面把刚才输掉那招的破解法，每个步骤都写齐了"]},
 phetchaburi:{e:["莫耿端着一盘椰糖蛋羹走上擂台，第一个就走去找裁判","@要先吃吗？正宗佛丕的糖哦……我没有贿赂哦，只是大家一起分着吃","裁判盯着盘子看了很久，然后难过地说：“我有糖尿病”"],
  r:["莫耿带着新的一盘回来，贴着“少糖配方”，裁判眼眶都湿了"],
  w:["我没有难过啦……要吃椰糖蛋羹吗？","输了也没关系，点心整盘吃光了，就算我赢"],l:["膝撞是不是跟点心盘一样重？","赢了就发点心！……裁判只能闻哦"],
  aw:["佛丕人说话会把“不”放在后面，全馆整晚都在学着讲：“吃不”“困不”“输不”","回程时，丹师傅问是谁把整盘点心吃光的，大家异口同声回答：“知道不！”"],al:["@输了就要补充糖分，带两盘走吧"]},
 chanthaburi:{e:["曼库走过来轻轻敲对手的拳套，侧耳倾听，像在果园里挑榴莲一样","@嗯……声音很实，还没熟，再两回合应该刚刚好","她角落旁边的水果箱，叠得比擂台柱还高"],
  r:["曼库又敲了敲拳套，吓了一跳：“已经熟了！”"],
  w:["熟透了，是我敲错了","皮已经很厚了，竟然还钻得进来"],l:["果然还没熟呢，回去再放一放吧","山竹的壳要捏对地方，不是用砸的"],
  aw:["曼库送了三箱水果，有一颗榴莲写着：“星期四，中午前吃”","星期四中午十二点半吃了，大家一致认为，应该一开始就听她的"],al:["@水果治不了内伤啦，可是很好吃，拿一箱走吧"]},
 chumphon:{e:["经理刚打开烤丸子，还没送进嘴里，一只手从眼前掠过，只剩下竹签","@谢谢哦，超好吃……咦，还没有给我吗？","南鸥嚼着丸子，若无其事地走上擂台"],
  r:["这次经理买了两串丸子，南鸥两串都叼走了"],
  w:["真的没叼到……可以给我丸子安慰一下吗？","输了就饿嘛"],l:["叼一次，分数和丸子都有","今天风很好，飞得很舒服"],
  aw:["南鸥送到车边，手上提着一大包鱿鱼干，说是还丸子的债","车开走之后，才发现放在车顶上的糯米饭不见了"],al:["@拿走一串哦……就是经理的那串"]},
 surat:{e:["南隆裹着浴巾就走上擂台，只看得见眼睛","播报员问准备好了吗，浴巾点了点头","@……嗯"],
  r:["同一条浴巾走上擂台，这次稍微打开了一点点"],
  w:["……你好厉害","……打开了（指防守）"],l:["……关起来","……对不起"],
  aw:["南隆慢慢把脸从浴巾里探出来，然后开始说话","她讲了蚵田的事、渡船的事、家里猫的事，整整四十分钟都没停，牡蛎一打开，就很难再关上"],al:["浴巾里伸出一只手来握手，然后又缩回去"]},
 nakhonsi:{e:["塔隆自己不说话，举起一个突着下巴的皮影人偶替她说","@“三个人一起上也赢不了啦，老大！”……对不起，它嘴巴很坏，我完全没这样想","人偶又转头骂裁判，塔隆双手合十，一个一个地跟着道歉"],
  r:["@“又来了啊，手下败将！”……对不起，真的对不起"],
  w:["“裁判偏心！”……不是啦，他判得很对","“下次一定报仇！”……意思是会多练习"],l:["“这一拳送你！”……对不起，会痛吗？","“滚回家去！”……开车小心哦"],
  aw:["塔隆在擂台后面张起白布，免费演了一出，讲清迈的拳馆攻进洛坤城","经理的皮影肚子非常大，大家笑到从草席上滚下来，只有经理不觉得好笑"],al:["@“活该！”……才不活该，你很厉害，别听它的"]},
 songkhla:{e:["萨米拉侧坐在擂台中央梳头发，灯光刚好打在她身上，十二个观光客排队拍照","@等一下下哦，再三个人就排完了","裁判也去排队了，排在第十三个"],
  r:["萨米拉换了一把新梳子，拍照的队伍比上次更长了"],
  w:["输了没关系，头发不能乱","这一波浪好强啊"],l:["头发都还没乱呢","领腰带前，请让我先梳头发"],
  aw:["@摸了我的头发，就会再回到宋卡哦……大家都这么说","全馆静静排队摸她的头发，丹师傅也是"],al:["萨米拉把输家的头发梳得服服贴贴，再送她回饭店"]}};
const rfFirst=G=>rgEd(G)<=1;
const rfWho=(G,d)=>REGION.oppName(G,d);
const rfL=(G,d,L)=>(L||[]).map(t=>t[0]==="@"?{n:"npc",who:rfWho(G,d),t:t.slice(1)}:rfN(t));
const rfSt=G=>{const R=G.region;return R.folk=R.folk||{won:{},tried:{},n:{}};};
/* a province belt bout with its entrance and its after-scene */
function rfBout(b,T,cb){const G0=G,dest=b.region&&b.region.dest,C=RF_CH[dest];
  if(!C||!rfFirst(G0)||b.region.local||b.region.side||b.region.series){openFight(b,cb);return;}
  const S=rfSt(G0),n=S.n[dest]||0,bg=BGIMG["rgring_"+dest]?"rgring_"+dest:"ring";S.n[dest]=n+1;try{warm(`${ASSET}rgp_${dest}_sheet.webp`);}catch(e){}
  const after=()=>{const L=G.region&&G.region.lastRes,res=L&&L.bid===b.id?L.res:null;if(!res||res==="D"){cb();return;}
    const A=rfL(G,dest,res==="W"?C.aw:C.al);playScene(A,()=>{save();cb();},{bg,look:"casual",fig:{sheet:`rgp_${dest}_sheet.webp`,win:res!=="W"}});};
  playScene(rfL(G0,dest,n?C.r:C.e),()=>openFight(b,after),{bg,look:"fight",fig:{sheet:`rgp_${dest}_sheet.webp`}});}
/* what she says when the bout is over: in her speech bubble over the ring (v1.91.561; it used to be a row on the result card, which now has to fit one screen) */
if(typeof postBubble==="function"&&!window.__rfRes){window.__rfRes=1;const _p=postBubble;
  const wrap=function(){const t=_p.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return t;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);return U.rfSay;}catch(e){return t;}};
  postBubble=wrap;try{window.postBubble=wrap;}catch(e){}}

/* ---------- 2) four folk bouts ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"缠绳泰拳",ev:" 泰北庙会",
  ask:["拜布跑来敲房门，手里拿着一大捆棉绳","baibua:happy:今晚有庙会哦！是古式缠绳拳，用绳子缠手，不戴拳套……不过只是表演，轻轻打而已，不会真的打哦"],
  arr:["一位大叔坐着一圈一圈替你缠绳，又慢又紧，他说以前要缠上一个小时，观众可以吃完两盘饭等着","baibua:happy:通迪已经在等了哦，她左手的绳子还是断了半条"],
  tip:"她只能护住两处。在圆环合上之前，点那个空着的金色位置哦",hit:["命中！绳子啪地一声","缠绳的大叔点了点头","拜布替你向通迪道歉"],miss:["落空！绳子松掉一圈","通迪露出白牙笑了","大叔叹了口气，重新替你缠好"],
  prize:"超大包炸猪皮，有腰那么高",
  win:{kati:"爷爷以前在我小时候，也这样缠绳给我看……最后那个结，我还记得哦",mali:"茉莉的手好像木乃伊～！冠军木乃伊！",rin:"缠绳花了二十三分钟，打两分钟，值得",ploy:"没有拳套，每一拳都要先想过再出……这样也不错",fah:"帅不帅！拍照了没！重拍，刚才闭眼了！"},
  lose:{kati:"绳子松了……我自己缠了一边，想试试看",mali:"会输都是因为茉莉一直在看炸猪皮啦～",rin:"我解不开绳子……请给我剪刀",ploy:"通迪一辈子都在做这个，输了也不丢脸",fah:"是绳子太滑！……这不是借口哦！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"古式拳 “猛虎拖尾”",ev:"功德会",
  ask:["寺庙广场传来芦笙和鼓声，塔婷拿着一支麦克风出现","tabtim:happy:今晚有功德会！有沙功那空的古式拳哦，边跳舞边跟着音乐打，还有猛虎拖尾的招式……塔婷来当播报员！"],
  arr:["两位拳手绕着广场跳舞，随着芦笙慢慢踏着三宫步，老人家也起身排成一列跟着跳","tabtim:happy:哎哟喂～！那一角是湄公河畔的美人天通，跳舞慢得像乌龟，可是出拳从来不轻哦，乡亲们！"],
  tip:"跟着鼓点点三步，第四拍出拳哟",tip2:"跟着鼓点条迈步！红格是老虎尾巴，别踩。最后一格出拳",hit:["哎哟喂～！结结实实！前排阿嬷的槟榔都飞出去了！","猛虎拖尾好漂亮！吹芦笙的都吹走音了！","跳得美，打得也准！村长说想娶回家当媳妇！"],miss:["哎哟喂～！打到空气！连空气都喊痛了，乡亲们！","明明是第一拍，却跳到第三拍去了！","天通动了！……在动……还在动……终于被打中了！"],
  prize:"一大瓮发酵鱼，盖子封了两层",
  win:{kati:"边跳边打，比拜师舞还难耶，不过好好玩！",mali:"茉莉会跳了～！是阿嬷刚教的，阿嬷比茉莉厉害多了",rin:"芦笙的拍子我数得出来……我承认脚是自己动的，我没有下令",ploy:"猛虎拖尾，要压低，然后等……膝盖有点抱怨，不过值得",fah:"珐才不会跳舞！……刚刚只是跌得很漂亮！"},
  lose:{kati:"我一直在听塔婷播报……笑到打不出去",mali:"天通太慢了，茉莉等到都睡着了～",rin:"她太慢，慢到我算错了整整两秒",ploy:"输给比我沉得住气的人……应该的",fah:"会输是因为歌太好听了啦！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"水椰叶拳",ev:"庙会",blind:1,
  ask:["艾丽西亚走进房间，额头上还绑着蒙眼布","alicia:happy:庙会有水椰叶拳哦！两个人都蒙住眼睛，地上铺满干椰叶，靠听叶子的声音找对方在哪里，听说在春武里那边超红的"],
  arr:["擂台地上铺满干椰叶，踩一下就喀嚓响，全场观众都帮忙报方向，没有一个报对","alicia:happy:曼库也蒙好眼睛了……她正在敲擂台柱，说这根柱子熟了"],
  tip:"蒙着眼什么也看不见。听\"沙沙\"声，打最后响的那一边",hit:["打中了！……还真的是打中曼库","喀嚓……啪！观众大声欢呼","耳朵好灵啊！艾丽西亚拍手"],miss:["打到擂台柱，柱子什么错都没有","打到裁判，裁判说已经习惯了","曼库和我们擦肩而过，各自走到不同的角落"],
  prize:"一颗大榴莲，上面写着“明天吃”",
  win:{kati:"闭上眼睛真的听得更清楚，还听到经理在加油",mali:"茉莉抱了裁判两次，还以为是对手～",rin:"椰叶一步大约响半秒……我喜欢这项运动",ploy:"看不见也好，不用担心谁在看我们",fah:"珐第一拳就打中了！……打完柱子之后的第一拳！"},
  lose:{kati:"我直接走出擂台了，还找到一摊丸子",mali:"茉莉整回合都背对着曼库吗～",rin:"我已经跟擂台柱道过歉了",ploy:"谁在擂台边吃零食……整回合的喀嚓声都是从那边来的",fah:"谁叫我往左的！谁的左啦！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海上拳",ev:"海滩庆典",sea:1,
  ask:["查芭静静站在房门口，手里拿着一瓶植物油","chaba:happy:……海上拳。跨坐在水中央的木杆上，先掉下去的输……这瓶用来涂木杆，让它滑"],
  arr:["一根木杆横在水面上，查芭涂油涂得非常认真，认真过头了","chaba:happy:……萨米拉在对面，她戴了三层浴帽护头发"],
  tip:"…只有一个按钮。亮了就按。浪来了抱住，莎蜜拉歪了就打",tip2:"…红色和蓝色就按。黄色是她在骗你，别按",hit:["萨米拉歪了！不过她先伸手按住浴帽","木杆下面的鱼都游走了","查芭点了一次头，意思是非常好"],miss:["木杆好滑，谁涂的油啊……查芭把头转向别处","歪了四十五度，还没掉下去！","刚好来了一个浪，不是谁的错"],
  prize:"一串两米长的鱿鱼干",
  win:{kati:"我没掉下去！……可是要怎么从木杆上下来，经理帮帮我",mali:"萨米拉掉进水里头发还是那么美～犯规！",rin:"因为重心低才能保持平衡……矮也是有好处的",ploy:"腿夹木杆夹到麻……明天谁来扶我下一下楼梯",fah:"珐没掉！珐没掉—（扑通）……铃响之后的，不算！"},
  lose:{kati:"水温刚刚好耶……让我在这里再待一下下",mali:"茉莉掉得很漂亮对吧～",rin:"我的笔记本湿了，我忘了它在裤子口袋里",ploy:"掉进水里反而好畅快……好久没这样玩了",fah:"有鱼咬珐的脚！真的啦！为什么没有人信！"}}};
const rfT=(L)=>L.map(t=>{const m=/^([a-z]+):([a-z]+):([\s\S]+)$/.exec(t);return m?rfS(m[1],m[2],m[3]):rfN(t);});
function rfDue(G,T){const D=ROAD_DEST[T.dest],r=D&&D.r,X=RF_FOLK[r];if(!X||!rfFirst(G)||T.local||T.series||T.folkSeen||T.cupNight)return null;const S=rfSt(G);
  if(S.won[r]||S.tried[r]===T.abs)return null;const cid=RG_CID[r],R=G.region;if(R.joined&&R.joined[cid])return null;
  return rfBelts(G,r)>=2?{r,X}:null;}
const rfBelts=(G,r)=>Object.keys((G.region.belts||{})[r]||{}).length;
const rfRide=(G,T)=>{const P=T.party||null;return roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&(!P||P.includes(f.id))&&!(f.injury>=1));};
function rfRun(T,Q,done){const {r,X}=Q,S=rfSt(G);T.folkSeen=1;S.tried[r]=T.abs;const L=rfRide(G,T);if(!L.length){done();return;}rgTouch(G,X.cid);let pick=null;
  playScene([...rfT(X.ask),rfN(`${X.name} · 趣味表演赛，不受伤，不计战绩 · 派谁上场？`,{choice:[...L.slice(0,4).map(f=>({t:`派 ${f.name}`,fx:()=>{pick=f.id;}})),{t:"今晚先休息",nk:1,then:[rfN("庆典的歌声隐隐约约传到房间，直到深夜")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 赢了！奖品是${X.prize}`:`${f.name} 输了，不过观众给的掌声比赢的那边还响`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` 全团一路笑回饭店 · 士气 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* v1.91.573 (Man, 28 Dec: "the folk bouts, raise the pictures a little"): each region plays its own way now, on the full-height stage the other road games use. First to three, one calm tap at a time, nothing to mash
   north   corded hands: she can only cover two of three places, tap the open one
   isan    the old dance: three steps with the drum, then strike on the fourth beat
   central blindfolds on nipa leaves: tap the side that rustled last
   south   astride a greased log: hold left or right to stay up, punch when she leans */
/* 28 Dec, after playing all four (Man: "too short, make them longer and a little more fun" for the first three; the sea "confusing, make it easier"):
   first to five; from the third exchange a hit opens a second chance ("ซ้ำ!") that is pure bonus, and the corded hands come in sets of two and three;
   the sea has ONE key that lights up: a wave comes, hold on; she leans, punch. Nothing to balance. Points are kept as a score for replays */
/* v1.91.576 (Man, 28 Dec: "sea boxing doesn't read — shouldn't they be straddling it?"): the real thing is fought sitting astride a greased log. Nobody has a sitting sprite,
   so one is cut from the knee frame (thigh forward, shin hanging) without the leg she stands on; the punch and the win keep their own chest and arms on the same seat.
   h hem of the shorts · x middle of the seat · c top of the shorts · l/t where the raised leg starts · s left edge of its shin · p, w: [cut, dx, dy] of the punch and win frames */
const RF_SEAT={kati:{h:91,x:66,c:81,l:74,t:77,s:74,p:[87,5,-6],w:[82,-3.5,-1]},mali:{h:92,x:62,c:82,l:71,t:78,s:70,p:[88,2,-6],w:[83,-4.5,-1]},rin:{h:96,x:66,c:84,l:74,t:79,s:74,r:92,p:[90,1.5,-6],w:[88,-8,-4]},
 ploy:{h:93,x:66,c:83,l:75,t:75,s:75,p:[87,5,-4],w:[83,-3,0]},fah:{h:93,x:60,c:83,l:70,t:76,s:68,p:[87,-1.5,-4],w:[81,-7.5,2]},op:{h:92,x:59,c:79,l:71,t:73,s:68,p:[86,-4.5,-7],w:[82,-10.5,-3]}};
const RF_ROPE={kati:{10:[[67.5,74],[92.5,69.5]],11:[[68,65],[96,60]],12:[[69.5,66.5],[96,60]],13:[[68.5,74],[93.5,71]],30:[[68,75],[90,71]],31:[[75,75],[100.5,70.5]],32:[[111.5,66.5],[55,75.5]],33:[[64.5,75],[85,71]],52:[[33,43],[95.5,43]],53:[[99,38],[33,43]]},
 mali:{10:[[63.5,72],[86.5,70]],11:[[62,65.5],[89.5,61]],12:[[63.5,66],[88.5,61]],13:[[63.5,72.5],[86.5,71]],30:[[61.5,73],[85.5,71]],31:[[71.5,74],[97.5,69]],32:[[108,66],[54.5,75]],33:[[61,74],[85,71]],52:[[30,42.5],[91,40.5]],53:[[28.5,41],[95.5,38.5]]},
 rin:{10:[[70,77],[95.5,70.5]],11:[[68.5,73],[97.5,67.5]],12:[[70,75.5],[98,70.5]],13:[[71.5,73],[98,68.5]],30:[[74,78.5],[91.5,76.5]],31:[[74,77],[102.5,69.5]],32:[[113,67]],33:[[73,80],[92,76]],52:[[49,57],[101.5,57.5]],53:[[38.5,46],[102,44]]},
 ploy:{10:[[65,74.5],[92.5,68.5]],11:[[67.5,66.5],[95,61.5]],12:[[67.5,65.5],[94,59]],13:[[68.5,75.5],[93,69]],30:[[67.5,75.5],[90,72.5]],31:[[74.5,74.5],[99.5,70]],32:[[112,68]],33:[[65.5,76],[88,73.5]],52:[[30.5,42.5],[95.5,42.5]],53:[[99.5,38],[31.5,42.5]]},
 fah:{10:[[65,74.5],[89,69]],11:[[65.5,68.5],[92,62]],12:[[65,68],[92,62.5]],13:[[69,75],[91.5,69]],30:[[65,74.5],[87,73.5]],31:[[70,75],[96,67.5]],32:[[55.5,75],[105,63]],33:[[65.5,75.5],[86.5,71.5]],52:[[32.5,45],[95,43]],53:[[30.5,43.5],[96.5,37.5]]},
 op:{10:[[62,70],[90,71]],11:[[60,67],[90,64]],12:[[64,70],[90,67]],13:[[64,70],[91.5,68.5]],30:[[58,77],[83,76]],31:[[63,72],[97,68]],32:[[60,70],[106,64]],33:[[64,76],[89,75]],52:[[28.5,42],[96.5,46]],53:[[29.5,38],[101.5,39]]}};
Object.assign(FXN,{fktum:(D,t)=>{SV.tum(D,t,.3);SV.ting(D,t+.01,.06,1);},fkbig:(D,t)=>{SV.tum(D,t,.42);SV.ching(D,t,.12);},
 fkleaf:(D,t)=>{for(let i=0;i<5;i++)SV.n(D,t+i*.045,"bandpass",2600+i*260,1.6,.13-.015*i,.04);},fkcrisp:(D,t)=>{for(let i=0;i<3;i++)SV.n(D,t+i*.1,"highpass",5200,.7,.05,.03);},
 fkrope:(D,t)=>{SV.n(D,t,"bandpass",900,.9,.4,.07);SV.wood(D,t,.24,0);SV.tum(D,t+.02,.26);},fkcreak:(D,t)=>{SV.o(D,t,"sawtooth",150,.03,.03,.22,110);SV.wood(D,t+.1,.05,0);}});
/* v1.91.576 (Man, 28 Dec: "music, effects, sound, scenes — varied? do they fit?"): each bout has its own tune on the road-music engine, its own hit and its own miss.
   north a festival drum and a pi nae · isan the four beats of the bout ARE the song (the game reads the song's clock) · central next to nothing while you listen, a ranat when it lands · south in six, rocking like the log */
Object.assign(RMS,{
 fknorth:{bpm:126,sw:.1,v:1.55,sc:"c",vo:"plk",ch:"C C Am Am F G Am C",
  ld:"g5 . e5 . d5 e5 g5 . | a5 - g5 e5 d5 - - . | c5 . d5 e5 g5 . e5 d5 | c5 - a4 . c5 - - . | a5 . c6 a5 g5 . e5 . | g5 a5 g5 e5 d5 - - . | e5 . d5 c5 a4 . c5 d5 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if([0,3,6].includes(e))SV.tum(D,t,e?.2:.4);if(e===0)SV.kick(D,t,.4);if(e===4)SV.ching(D,t,.1);if([2,5,7].includes(e))SV.chap(D,t,.05);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.24,h*2.6);if(e%2)SV.plk(D,t,c[1+e%3],.06,.4);
   if(H>0){SV.shk(D,t,.04);if(e===2||e===6)SV.clap(D,t,.1);}if(H>1&&b%2&&e>4)SV.tum(D,t+h/2,.2);if(m){SV.reed(D,t,m[0],.13,Math.max(.18,m[1]*h*.95));if(H>1)SV.plk(D,t,m[0]+12,.08,.3);}}},
 fkisan:{bpm:92,sw:0,v:1.5,sc:"a",vo:"plk",ch:"Am Am C G Am Em G Am",
  ld:"a4 . c5 . d5 . e5 . | g5 . e5 . d5 . a4 . | c5 . d5 . e5 . g5 . | e5 . d5 . c5 . g4 . | a5 . g5 . e5 . a5 . | g5 . e5 . d5 . e5 . | d5 . e5 . g5 . d5 . | c5 . g4 . c5 . a4 .",
  f({e,b,t,h,H,D,c,m}){const S=RF_GAME.st;if(S&&S.phase==="play"&&S.c0!=null&&t<S.c0-.03){SV.wood(D,t,e%2?.05:.11,e%2===0);return;}/* counting in: no drum before the first step */if(e===0||e===2||e===4){SV.tum(D,t,.4);SV.ting(D,t+.01,.09,e===4);}if(e===6){SV.tum(D,t,.62);SV.kick(D,t,.5);SV.ching(D,t,.18);}if(e%2)SV.shk(D,t,.04);if(e===0)SV.bas(D,t,c[0],.3,h*5);if(e===6)SV.bas(D,t,c[0]+12,.26,h*1.4);
   if(e%2)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),.013,.012,h*.8));if(m){SV.plk(D,t,m[0],.24,.5);if(H>0)SV.plk(D,t+h,m[0],.1,.25);if(H>1)SV.plk(D,t,m[0]+12,.1,.3);}}},
 fkcentral:{bpm:100,sw:0,v:1.4,sc:"c",vo:"mal",ch:"C Am F G C Am G C",
  ld:"g5 a5 c6 a5 g5 e5 d5 e5 | g5 - e5 . g5 - - . | a5 g5 e5 g5 a5 c6 d6 c6 | a5 - g5 . d5 - - . | e5 g5 a5 g5 e5 d5 c5 d5 | e5 - c5 . a4 - - . | d5 e5 g5 e5 d5 c5 a4 g4 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===1)SV.o(D,t,"sine",e?64:72,H<0?.34:.2,.012,.2,44);/* a heart in the dark */if(H<0){if(b%2&&e===5)[4100,4300].forEach((f,i)=>SV.o(D,t+i*.05,"sine",f,.007,.004,.06));return;}
   if(e===0)SV.ching(D,t,.1);if(e===4)SV.chap(D,t,.08);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.26,h*2.4);if([2,5,6].includes(e))SV.tum(D,t,.2);if(e%4===2)SV.ting(D,t,.1);if(m){SV.mal(D,t,m[0],.22);SV.mal(D,t+h/2,m[0]-12,.09);if(H>1)SV.mal(D,t,m[0]+12,.1);}}},
 fksouth:{bpm:132,bar:6,sw:0,v:1.75,sc:"d",vo:"mal",ch:"Dm C Dm Am Dm F C Dm",
  ld:"d5 - f5 e5 - d5 | c5 - d5 e5 - . | f5 - a5 g5 - f5 | e5 - - a4 - . | a5 - a5 g5 - f5 | a5 - f5 c5 - f5 | g5 f5 e5 d5 e5 c5 | d5 - - d5 - .",
  f({n,e,b,t,h,H,D,c,m}){if(e===0){SV.bas(D,t,c[0],.34,h*2.4);SV.tum(D,t,.32);}if(e===3){SV.bas(D,t,c[0]+7,.22,h*2.2);SV.tum(D,t,.18);}if(e===2||e===5)SV.ting(D,t,.12,e===5);if(e===1||e===4)c.slice(1).forEach(k=>SV.ep(D,t,k,.045,h));if(e===0&&b%2===0)SV.n(D,t,"bandpass",520,.6,.07,1.5,1300,.5);/* a wave */
   if(H>0){SV.shk(D,t,.05);if(e===3)SV.clap(D,t,.12);if(e===0||e===3)SV.kick(D,t,.34);}if(m){SV.reed(D,t,m[0],.15,Math.max(.18,m[1]*h*.96));if(H>0)SV.mal(D,t,m[0]+12,.09);}}}});
for(const k of ["fknorth","fkisan","fkcentral","fksouth"]){const T=RMS[k];T.C=T.ch.split(" ").map(x=>FM_CH[x]);T.N=scP(T.ld);T.bar=T.bar||8;}
Object.assign(FXN,{
 fktiger(D,t){SV.tum(D,t,.55);SV.o(D,t,"sawtooth",210,.1,.02,.34,62);SV.n(D,t+.02,"bandpass",420,1.2,.24,.3,160,.02);SV.n(D,t,"highpass",3000,.7,.12,.05);},
 fkthud(D,t){SV.kick(D,t,.6);SV.n(D,t,"lowpass",700,.8,.4,.09);for(let i=0;i<6;i++)SV.n(D,t+.03+i*.04,"bandpass",2400+i*320,1.5,.15-.02*i,.05);},
 fkslap(D,t){SV.n(D,t,"bandpass",1900,1.1,.6,.05);SV.kick(D,t,.34);SV.n(D,t+.05,"bandpass",800,.7,.2,.24,2800,.01);for(let i=0;i<3;i++)SV.o(D,t+.09+i*.05,"sine",800+i*330,.04,.002,.05,1500);},
 fkpost(D,t){SV.n(D,t,"bandpass",700,.8,.16,.12,2200,.03);SV.wood(D,t+.13,.34,0);SV.wood(D,t+.2,.14,0);},
 fkoh(D,t){SV.n(D,t+.1,"bandpass",760,.9,.13,.7,380,.08);[300,360,430].forEach((f,i)=>SV.o(D,t+.1+i*.02,"triangle",f,.03,.07,.55,f*.72));}});
const FK_HIT={north:"fkrope",isan:"fktiger",central:"fkthud",south:"fkslap"},FK_MISS={north:"miss",isan:"miss",central:"fkpost",south:"fkcreak"};
/* v1.91.587 (Man, 29 Dec: "the easy games harder and longer, the hard ones easier"): both were 100% three stars at every level.
   Isan: no longer always one-two-three. Steps fall between the beats, some are missing, and the tiger's tail sweeps over a place where she must not step.
   South: Samila fakes. The key says so in its own colour; whoever presses then gets hit. Both are two or three points longer from level 2 on. Level 1 (the story) keeps its rules. */
const FK_STEP={/* s = step, x = the tail is there; times in beats, the punch is always on 3 */a:[[0],[1],[2]],b:[[0],[1],[1.5],[2]],c:[[0],[1.5],[2]],d:[[0],[.5],[1],[2]],e:[[0],[1],[2],[2.5]],f:[[0],[.5],[1],[1.5],[2]],g:[[0],[.5],[1.5],[2]],
 u:[[0],[1,1],[2]],v:[[0],[.5],[1,1],[2]],w:[[0],[1],[1.5],[2,1]],y:[[0,1],[1],[1.5],[2]]};
const FK_SET=[["a","a","a","b"],["a","b","c","u"],["b","c","d","e","u"],["b","d","e","f","u","v","w"],["d","e","f","g","v","w","y"]];
const RF_GAME={st:null,get NEED(){const r=this.st&&this.st.r,k=mgK();return r==="isan"||r==="south"?5+Math.ceil(k*1.6):5+k;},el(){return document.getElementById("rgfolk");},
 css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk .rmhud img{object-fit:cover;object-position:50% 12%}#rgfolk .rmhud .sp{display:grid;gap:3px;line-height:1.1}#rgfolk .rmhud .r{text-align:right;justify-items:end}#rgfolk .rmhud .sp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
#rgfolk .fkop{flex:none;width:40px;height:40px;background:#1a1230 -24px -92px/338px auto no-repeat;transform:scaleX(-1);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}#rgfolk .fpip{display:inline-flex;gap:4px}#rgfolk .fpip.lg{gap:3px}#rgfolk .fpip.lg i{width:min(9px,1.35vw)}#rgfolk .fpip i{width:min(12px,2.6vw);height:9px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}#rgfolk .fpip i.new{animation:rmst .4s steps(6) both}
#rgfolk .fkcom{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:9px;align-items:center;max-width:560px;margin:0 auto;padding:6px 10px 6px 6px;background:rgba(18,11,34,.86);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;pointer-events:none}#rgfolk .fkcom[hidden]{display:none}#rgfolk .fkcom img{width:42px;height:42px;flex:none;object-fit:cover}#rgfolk .fkcom p{margin:0;font-size:15px;line-height:1.35;min-height:2.7em;display:grid;align-items:center}
#rgfolk .rmctl .btn{touch-action:none;user-select:none;-webkit-user-select:none}#rgfolk .rmctl .btn.on{filter:brightness(1.35)}#rgfolk .rmpan:has(.rmstar) h3{padding:0 46px}@media (max-height:480px){#rgfolk .rmpan:has(.rmstar){display:flex;align-items:center;justify-content:center;gap:14px;padding:6px 54px 6px 12px;bottom:6px;min-height:46px;box-sizing:border-box}#rgfolk .rmpan:has(.rmstar) h3{padding:0;font-size:17px}#rgfolk .rmpan .rmstar i{width:24px;height:24px}}@media (max-height:560px){#rgfolk .fkcom p{min-height:0;font-size:14px}#rgfolk .fkcom img{width:32px;height:32px}}`;document.head.appendChild(s);},
 open(r,id,done){this.css();const el=RMK.shell("rgfolk"),X=RF_FOLK[r],c=document.createElement("div");c.className="fkcom";c.innerHTML=`<img src="${faceSrc(X.cid,"happy","casual")}" alt=""><p aria-live="polite"></p>`;el.querySelector(".rmst").appendChild(c);
  this.st={r,id,done,X,a:0,b:0,n:0,sc:0,cs:0,phase:"intro",txt:X.tip,dir:0,P:[],me:r==="north"||r==="south"?img(spriteFile(id+"_sheet")):sheetFor(G.F[id]),op:img(`rgp_${X.dest}_sheet.webp`)};img(X.bg);
  el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b||!this.st)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0,z:null,sc:0,cs:0});this.turn();}else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st,k=e.target.closest("[data-fk]");if(!S||S.phase!=="play")return;if(k){e.preventDefault();this.key(k.dataset.fk);}else if(e.target.closest(".rmst")){e.preventDefault();const q=RMK.q(this,".rmst").getBoundingClientRect();this.touch(e.clientX-q.left,e.clientY-q.top);}};
  el.onpointerup=el.onpointercancel=()=>{if(this.st)this.st.dir=0;};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key,m=S.r==="south"?{" ":"0",Enter:"0"}:S.r==="isan"?{" ":"0",Enter:"0"}:S.r==="north"?{ArrowUp:"0",ArrowRight:"1",ArrowDown:"2",1:"0",2:"1",3:"2"}:{ArrowLeft:"0",ArrowUp:"1",ArrowDown:"1",ArrowRight:"2",1:"0",2:"1",3:"2"};if(m[k]==null)return;e.preventDefault();if(!e.repeat)this.key(m[k]);};
   this.ku=e=>{if(this.st&&/^Arrow/.test(e.key))this.st.dir=0;};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);}
  this.st.nt=RMU.nt;RMU.nt=0;RMU.H=0;RMK.music(this.st,"rm_fk"+r);this.draw();RMK.loop(this);},
 pips(n,c){const S=this.st;return `<em class="fpip ${c}${this.NEED>9?" lg":""}" aria-label="${n}/${this.NEED}">${Array.from({length:this.NEED},(_,i)=>i).map(i=>`<i class="${i<n?"on":""}${i===n-1&&S.fresh===c?" new":""}"></i>`).join("")}</em>`;},
 say(t){const S=this.st,p=RMK.q(this,".fkcom p");S.txt=t;if(p)p.textContent=t;},
 hud(){const S=this.st;RMK.hud(this,`<img src="${faceSrc(S.id,S.mood||"happy")}" alt=""><span class="sp"><b>${esc(G.F[S.id].name)}</b>${this.pips(S.a,"a")}</span><span class="sp r"><b>${esc(rfWho(G,S.X.dest).split(" ")[0])}</b>${this.pips(S.b,"b")}</span><i class="fkop" style="background-image:url(${ASSET}rgp_${S.X.dest}_sheet.webp)"></i>`);},
 draw(){const S=this.st;if(!S)return;const X=S.X,c=RMK.q(this,".fkcom");this.hud();c.hidden=S.phase==="intro"||S.phase==="end";
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(X.name)}</h3>`+RMK.who(X.cid,"happy",mgK()&&X.tip2||X.tip)+`<p class="center meta">先得${this.NEED}分的一方获胜</p>`);RMK.ctl(this,`<button class="btn primary" data-rf="go">开始 ▸</button>`);}
  else if(S.phase==="end"){const win=S.a>=this.NEED;RMK.pan(this,`<h3>${win?(X.sea?"扑通！萨米拉掉进水里了！":"赢了！"):(X.sea?"扑通！我们先掉下去了！":"这次输了，不过观众要求再来一次")}</h3>${RMK.stars(win?S.b<2?3:S.b<this.NEED-1?2:1:0)}<div class="res"><span>${S.a} : ${S.b}</span><span>得分 ${S.sc}</span></div>`);
   RMK.ctl(this,win?`<button class="btn primary" data-rf="end">${MGR.on?"完成 ▸":"领奖 ▸"}</button>`:`<button class="btn" data-rf="end">到此为止</button><button class="btn primary" data-rf="again">再来一次</button>`);}
  else{RMK.pan(this,"");const B=(L)=>L.map(([k,t,l])=>`<button class="btn" data-fk="${k}"${l?` aria-label="${l}"`:""}>${t}</button>`).join("");
   RMK.ctl(this,S.r==="north"?B([["0","上"],["1","中间"],["2","下"]]):S.r==="isan"?`<button class="btn primary" data-fk="0" id="fkb">跟着鼓点</button>`:S.r==="central"?B([["0","◀ 左"],["1","中间"],["2","右 ▶"]]):`<button class="btn" data-fk="0" id="fkb">等…</button>`);}},
 /* ---------- one exchange ---------- */
 turn(){const S=this.st;if(!S)return;const first=S.phase!=="play"&&S.phase!=="show";S.n++;RMU.H=S.r==="central"?-1:S.r==="south"?0:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));S.phase="play";S.t=0;S.act=null;S.fresh=null;S.mood="happy";const K=mgK(),n=S.n+K*2;
  if(S.r==="north"){const z=[0,1,2].filter(q=>q!==S.z);S.z=z[Math.floor(Math.random()*2)];S.open=0;S.wait=.28+Math.random()*.42;S.lim=Math.max(.9-.06*K,1.3-.08*(n-1));S.set=n<2?1:n<4?2:3;S.ch=0;S.feint=S.set===1&&n>=2&&Math.random()<.55;if(first)this.say("看她哪里露出空当…");}
  if(S.r==="isan"){S.beat=Math.max(.41,.54-.02*(n-1));S.t=-S.beat*1.4;S.c0=null;if(RMU.on()&&AU.ctx.state==="running"){/* the song starts a bar where the first step falls */RMS.fkisan.bpm=AU.tempo=60/S.beat;if(RMU.m===AU.mode){RMU.n=Math.ceil(RMU.n/8)*8+5;S.c0=AU.next+S.beat*1.5;}else S.c0=AU.next+S.beat*4;S.t=AU.ctx.currentTime-S.c0;}{let q;const L=FK_SET[Math.min(4,K)];do q=S.n<3?L[S.n-1]:L[Math.floor(Math.random()*L.length)];while(K&&S.n>2&&q===S.pq);S.pq=q;S.ps=FK_STEP[q].map(([t,x],i,A)=>({t,x:x||0,f:i%3,h:0,w:Math.min(.27-.012*K,(i?t-A[i-1][0]:9)*S.beat*.56,(i<A.length-1?A[i+1][0]-t:3-t)*S.beat*.56)}));S.need=S.ps.filter(o=>!o.x).length;}S.good=0;S.hit=[0,0,0,0,0];S.two=n>=3;S.k=-1;if(first)this.say("迈步…迈步…迈步…出拳！");}
  if(S.r==="central"){const L=Math.min(4,2+Math.floor(n/2));S.seq=[];for(let i=0;i<L;i++){let q;do q=Math.floor(Math.random()*3);while(q===S.seq[i-1]);S.seq.push(q);}S.gap=Math.max(.42-.03*K,.6-.04*(n-1));S.i=-1;S.t=-.25;S.guess=0;S.sec=0;S.rip=[];S.crisp=n>=3&&Math.random()<.6?[0,1,2].filter(q=>q!==S.seq[L-1])[Math.floor(Math.random()*2)]:-1;this.say("听椰叶的声音……");}
  if(S.r==="south"){if(first){S.th=0;S.ev="";S.evn=0;this.say("等按钮亮起来…");}S.nx=.45+Math.random()*.6;S.hot=0;S.early=0;}
  if(first){this.draw();RMK.go(this,"开打！");}else{this.hud();this.lock(false);}},
 lock(v){const e=RMK.q(this,".rmctl");if(e&&this.st.r!=="south")e.querySelectorAll("button").forEach(b=>b.disabled=v);},
 touch(X,Y){const S=this.st;if(S.r==="isan")this.key("0");else if(S.r==="north"&&S.zp){let b=0,d=1e9;S.zp.forEach((p,i)=>{const q=Math.abs(p[1]-Y);if(q<d){d=q;b=i;}});this.key(String(b));}else if(S.r==="central")this.key(String(X<S.W*.36?0:X>S.W*.64?2:1));else if(S.r==="south")this.key("0");},
 key(k){const S=this.st;if(!S||S.phase!=="play")return;
  if(S.r==="north"){if(!S.open)return;/* a tap before anything is open costs nothing */S.pick=+k;if(+k===S.z&&++S.ch<S.set){const p=S.zp[S.z];this.mini(p[0]+10,p[1],`第${S.ch}!`);const o=S.z;S.z=[0,1,2].filter(q=>q!==o)[Math.floor(Math.random()*2)];S.t=0;S.lim=Math.max(.72,S.lim*.86);return;}this.grade(+k===S.z);}
  else if(S.r==="isan"){if(S.two&&S.hit[3]&&!S.hit[4]){const d=S.t-S.beat*3.5;if(d<-S.beat*.42)return;S.hit[4]=1;if(Math.abs(d)<.2)this.bonus(S.bx0,S.by0);this.grade(true);return;}const K=mgK();let o=null,od=9;for(const q of S.ps){if(q.h)continue;const d=S.t-q.t*S.beat;if(Math.abs(d)<=q.w&&Math.abs(d)<Math.abs(od)){o=q;od=d;}}
   if(o){o.h=1;const X=S.fx[o.f][0],Y=S.fx[o.f][1];if(o.x){RMK.pop(this,X,Y-34,"踩到尾巴了！","m");this.grade(false);return;}const a=Math.abs(od),g=a<.15-.012*K;if(g)S.good++;RMK.pop(this,X,Y-34,g?"漂亮！":od>0?"慢了一点":"快了一点",g?"p":"m");RMK.sfx(g?"whrise"+S.ps.indexOf(o):"ui");if(g)RMK.burst(S,X,Y,8,["#ffd34d","#ff9a3a","#fff3b0"],120,220,.6,5);return;}
   const d=S.t-3*S.beat,a=Math.abs(d);if(S.hit[3])return;if(a>.27){if(K&&S.t>-.3*S.beat&&S.good>0){S.good--;RMK.pop(this,S.fx[1][0],S.fx[1][1]-34,"节拍不对！","m");}return;}
   S.hit[3]=1;const ok=a<=.16-.026*K+.09*Math.min(1,S.good/S.need);if(ok&&S.two){this.mini(S.bx0,S.by0,"打！");return;}this.grade(ok);}
  else if(S.r==="central"){if(!S.guess)return;S.pick=+k;const T=S.seq[S.seq.length-1],ok=+k===T;if(S.sec){if(ok)this.bonus(S.sp[T][0],S.sp[T][1]-60);this.grade(true);return;}if(ok&&S.n>=3){const q=S.sp[T];this.mini(q[0],q[1]-60,"打中！");S.sec=1;S.guess=0;S.sq=[0,1,2].filter(z=>z!==T)[Math.floor(Math.random()*2)];S.st0=S.t+.34;return;}this.grade(ok);}
  else{if(S.hot>0){const ev=S.ev,q=S.hot/S.hot0;S.hot=0;if(ev==="fake"){S.oj=performance.now();S.th=-.7;RMK.pop(this,S.ax,S.ly-130,"上当了！","m");this.grade(false);this.say("那是假动作！黄色按钮别按");}else if(ev==="wave"){S.sc+=q>.5?40:20;S.hug=performance.now();S.nx=S.t+.5+Math.random()*.4;RMK.pop(this,S.ax,S.ly-130,q>.5?"抱得真紧！":"刚刚好！","g");RMK.sfx("rgwave");RMK.sfx("whrise2");this.say("浪过去了");}else if(ev==="more"){this.bonus(S.bx-20,S.ly-90);this.grade(true);}else if(S.n>=4&&Math.random()<.6){this.mini(S.bx-14,S.ly-90,"打中！");S.ev="more";S.hot0=S.hot=.62;}else this.grade(true);}
   else if(S.hot<=0){S.early=(S.early||0)+1;S.th=(S.early%2?-1:1)*.34;S.nx=Math.max(S.nx,S.t+.45);RMK.sfx("fkcreak");RMK.pop(this,S.ax,S.ly-120,"还没呢！","m");if(S.early>=3){S.early=0;this.grade(false);}}}},
 /* a hit inside the exchange: felt at once, the point comes with the last one */
 mini(X,Y,t){const S=this.st;S.mini=performance.now();S.mx=X;S.my=Y;S.sc+=30;RMK.pop(this,X,Y-46,t,"p");RMK.stop(this,38);RMK.punch(this,.6);RMK.sfx(FK_HIT[S.r]);RMK.sfx("whrise"+(2+(S.ch||1)*2));RMK.burst(S,X,Y,12,["#ffd34d","#fff","#ff9a3a"],240,380,.5,7);try{buzz(10);}catch(e){}},
 bonus(X,Y){const S=this.st;S.sc+=50;S.bon=1;RMK.pop(this,X,Y-70,"再来！+50","p big");RMK.burst(S,X,Y,20,["#ffd34d","#fff","#ff5a5a"],320,420,.7,8);RMK.sfx("whrise8");},
 grade(ok){const S=this.st;if(!S||S.phase!=="play")return;S.phase="show";S.act={ok,t:performance.now()};if(ok){S.a++;S.cs++;S.sc+=100+Math.min(5,S.cs-1)*20;}else{S.b++;S.cs=0;}S.fresh=ok?"a":"b";S.mood=ok?"happy":"surprised";S.cheer=ok?1:.45;
  const L=ok?S.X.hit:S.X.miss;this.say(L[((ok?S.a:S.b)-1)%L.length]);this.hud();this.lock(true);if(ok&&S.cs>1)RMK.pop(this,(S.W||380)/2,(S.H||560)*.3,`连击 ×${S.cs}`,"g");if(ok){RMK.punch(this,1.1);RMK.stop(this,60);}else RMK.jolt(this);RMK.sfx(ok?FK_HIT[S.r]:FK_MISS[S.r]);RMK.sfx(ok?"rgcrowd":"fkoh");if(S.r!=="isan")RMU.H=S.r==="central"?1:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));try{buzz(ok?18:8);}catch(e){}
  S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=this.NEED||S.b>=this.NEED)this.finish();else this.turn();},S.r==="central"?(ok?900:1100):ok?640:760);},
 finish(){const S=this.st,win=S.a>=this.NEED;S.phase="out";RMU.H=2;S.fin=0;S.dir=0;S.cheer=1;this.lock(true);RMK.ctl(this,"");RMK.q(this,".rmctl").innerHTML=`<button class="btn" disabled>…</button>`;if(S.X.sea)RMK.sfx("fkcreak");else RMK.sfx(win?"win":"lose");},
 skip(){},
 step(dt,now){const S=this.st;S.dt=dt;S.cheer=Math.max(0,(S.cheer||0)-dt*.8);
  if(S.phase==="out"){const f0=S.fin;S.fin+=dt;if(S.X.sea&&f0<.62&&S.fin>=.62){const x=S.a>=this.NEED?S.bx:S.ax;RMK.sfx("rgsplash");RMK.sfx("kd");RMK.burst(S,x,S.wy,46,["#e8f7ff","#9be0ff","#5fb4e0"],420,620,1.1,9);RMK.pop(this,x,S.wy-60,"扑通！","p big");}if(S.fin>1.35){S.phase="end";this.draw();RMK.sfx(S.a>=this.NEED?"level":"ui");}return;}
  if(S.r==="south"&&(S.phase==="play"||S.phase==="show"))this.sea(dt,now);
  if(S.phase!=="play")return;const t0=S.t;S.t+=dt;if(S.r==="isan"&&S.c0!=null){if(RMU.on()&&AU.ctx.state==="running")S.t=AU.ctx.currentTime-S.c0;else S.c0=null;}
  if(S.r==="north"){if(!S.open){if(S.t>=S.wait){S.open=1;S.t=0;RMK.sfx("tick");this.say("空当来了！");}}else{if(S.feint&&S.t>.36){S.feint=false;S.z=[0,1,2].filter(q=>q!==S.z)[Math.floor(Math.random()*2)];S.t=0;RMK.sfx("tick");this.say("是假动作！空当换了！");}if(S.t>S.lim){S.pick=-1;this.grade(false);}}}
  else if(S.r==="isan"){const k=Math.floor(S.t/S.beat);if(S.t>=0&&k>S.k&&k<=3){S.k=k;S.bt=now;if(!RMU.on())RMK.sfx(k===3?"fkbig":"fktum");}for(const q of S.ps){if(!q.s&&S.t>=(q.t-(q.x?.5:0))*S.beat){q.s=1;if(q.x)RMK.sfx("whsweep");else if(q.t%1)RMK.sfx("fktum");}}const b=document.getElementById("fkb"),h=S.t>S.beat*2.45;if(b&&h!==S.hb){S.hb=h;b.classList.toggle("hot",h);b.textContent=h?S.two?"打，再打！":"出拳！":"跟着鼓点";}if(S.two&&S.hit[3]){if(S.t>S.beat*3.5+.24)this.grade(true);}else if(S.t>S.beat*3+.3)this.grade(false);}
  else if(S.r==="central"&&S.sec){if(!S.guess&&S.t>=S.st0){const q=S.sp[S.sq];S.seq.push(S.sq);S.i=S.seq.length-1;S.guess=1;S.g0=S.t;S.rip.push({q:S.sq,t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"沙！再来！","p");RMK.burst(S,q[0],q[1],12,["#ffd34d","#a8944a","#c9b25a"],170,320,.7,6);}if(S.guess&&S.t-S.g0>1.05)this.grade(true);}
  else if(S.r==="central"){const L=S.seq.length;if(S.i<L-1&&S.t>=S.gap*(S.i+1)){S.i++;const q=S.sp[S.seq[S.i]];S.rip.push({q:S.seq[S.i],t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"沙沙","p");RMK.burst(S,q[0],q[1],9,["#c9b25a","#a8944a","#7d6c34"],130,320,.7,6);}
   else if(S.i===L-1&&S.crisp>=0&&S.t>=S.gap*L-.12){const q=S.sp[S.crisp];S.crisp=-1;RMK.sfx("fkcrisp");RMK.pop(this,q[0],S.H-70,"咔嚓咔嚓（观众在吃炸猪皮）","m");}
   if(S.i===L-1&&!S.guess&&S.t>=S.gap*L-.2){S.guess=1;S.g0=S.t;this.say("在哪边！快出拳！");}
   if(S.guess&&S.t-S.g0>1.9){S.pick=-1;this.grade(false);}}},
 /* the log: one key, two things that light it. ev: wave (hold on) · lean (punch) · more (once more, bonus). No event is ever hidden: the picture, the word on the key and the ring say the same */
 sea(dt,now){const S=this.st;S.th=(S.th||0)*(1-3.2*dt);const b=document.getElementById("fkb");
  if(S.phase==="play"){if(S.hot>0){S.hot-=dt;if(S.hot<=0){if(S.ev==="more")this.grade(true);else if(S.ev==="fake"){S.sc+=20;S.nx=S.t+.12+Math.random()*.35;RMK.pop(this,S.bx,S.ly-130,"没上当！","g");RMK.sfx("whrise1");}else if(S.ev==="wave"){S.th=-.95;RMK.sfx("rgsplash");RMK.burst(S,S.ax,S.ly,30,["#e8f7ff","#9be0ff"],320,520,.9,8);this.grade(false);this.say("被浪打到了！下次快点抱住");}else{S.oj=now;S.th=-.7;this.grade(false);this.say("她反击了！下次快点出拳");}}}
   else if(S.t>=S.nx){S.evn++;const K=mgK();S.ev=K&&S.evn>2&&S.lastE!=="fake"&&Math.random()<.2+.06*K?"fake":S.evn===1?"lean":S.evn===2?"wave":S.last2===S.lastE&&S.lastE!=="fake"?S.lastE==="wave"?"lean":"wave":Math.random()<.42?"wave":"lean";S.last2=S.lastE;S.lastE=S.ev;S.hot0=S.hot=S.ev==="fake"?.5+Math.random()*.22:K?Math.max(.7-.04*K,1.3-.08*(S.n+K)):Math.max(.8,1.45-.07*S.n);RMU.H=1;RMK.sfx("tick");if(S.ev==="wave"){RMK.sfx("rgwave");this.say("浪来了，抱住！");}else if(S.ev==="fake"){RMK.sfx("whsweep");this.say("她假装倾斜，先别按！");}else this.say("萨米拉歪了，出拳！");}}
  const k=S.phase==="play"&&S.hot>0?S.ev:"";if(b&&b.dataset.k!==k){b.dataset.k=k;b.textContent=k==="wave"?"抱住！":k==="lean"?"出拳！":k==="more"?"再来！":k==="fake"?"✕ 假动作！":"等…";b.style.background=k==="wave"?"#2f7ad8":k==="fake"?"#ffd34d":k?"#e2343a":"";b.style.color=k==="fake"?"#2a1626":k?"#fff":"";b.classList.toggle("on",!!k&&k!=="fake");}},
 /* ---------- pictures ---------- */
 rope(){return RMK.pix("fkrope",22,20,x=>{x.fillStyle="#e9d9b0";x.beginPath();x.roundRect(2,2,18,16,6);x.fill();x.fillStyle="#fff6dc";x.fillRect(5,4,11,3);x.fillStyle="#c2a469";for(let i=0;i<4;i++)RMK.poly(x,"#c2a469",3+i*5,17,5+i*5,17,9+i*5,3,7+i*5,3);x.fillStyle="#a8844a";x.fillRect(3,15,16,2);x.fillStyle="#fff6dc";for(let i=0;i<3;i++)x.fillRect(15,4+i*4,3,2);});},
 shield(){return RMK.pix("fkshield",26,28,x=>{RMK.poly(x,"#6d6390",3,3,23,3,23,16,13,26,3,16);RMK.poly(x,"#8f84b8",5,5,13,5,13,23,5,15);x.fillStyle="#e9d9b0";RMK.poly(x,"#e9d9b0",7,8,10,8,20,18,17,19);RMK.poly(x,"#e9d9b0",19,8,16,8,6,18,9,19);});},
 foot(on){return RMK.pix("fkfoot"+(on?1:0),14,22,x=>{x.fillStyle=on?"#ffd34d":"#e8dcff";x.beginPath();x.ellipse(7,8,5,6,0,0,7);x.fill();x.beginPath();x.ellipse(7,17,3.6,4,0,0,7);x.fill();x.fillRect(5,10,5,6);for(let i=0;i<4;i++)x.fillRect(2+i*3,0,2,3);});},
/* the tail comes in from her side and lies across the mark */
 tail(x,X,Y,s,u,now){const n=9,L=74*s,x0=X+L*(1.5-u*1.05);x.globalAlpha=Math.min(1,u*2.2);for(let i=0;i<n;i++){const v=i/(n-1),z=Math.round((15-Math.abs(v-.35)*7)*s*.62),px=Math.round(x0-L*.5+v*L),py=Math.round(Y-4+Math.sin(v*5+now/90)*5*s);x.fillStyle="#2a1626";x.fillRect(px-2,py-z/2-2,Math.ceil(L/n)+4,z+4);}for(let i=0;i<n;i++){const v=i/(n-1),z=Math.round((15-Math.abs(v-.35)*7)*s*.62),px=Math.round(x0-L*.5+v*L),py=Math.round(Y-4+Math.sin(v*5+now/90)*5*s);x.fillStyle=i%2?"#2a1626":i?"#ff8a2a":"#fff1dc";x.fillRect(px,py-z/2,Math.ceil(L/n)+1,z);}x.globalAlpha=1;},
 leaf(i){return RMK.pix("fkleaf"+i,30,8,x=>{const c=[["#a8944a","#cdb867"],["#8a7a3a","#ab984e"],["#93723a","#b8924e"]][i];RMK.poly(x,c[0],1,4,8,1,24,1,29,4,24,7,8,7);x.fillStyle=c[1];x.fillRect(5,3,21,1);});},
 head(i){return RMK.pix("fkhead"+i,34,40,x=>{const c="#170e28";x.fillStyle=c;x.beginPath();x.ellipse(17,17,10,11,0,0,7);x.fill();x.beginPath();x.ellipse(17,38,16,11,0,0,7);x.fill();if(i===1){x.beginPath();x.arc(17,4,5,0,7);x.fill();}if(i===2)RMK.poly(x,c,1,14,33,14,24,3,10,3);if(i===3){x.fillRect(5,9,24,4);x.beginPath();x.ellipse(17,9,10,6,0,0,7);x.fill();}if(i===4){x.beginPath();x.ellipse(5,22,4,9,.3,0,7);x.fill();}},[64,40,78]);},
 crowd(x,W,H,now){const S=this.st,low=H<340,k=low?.62:Math.max(1,Math.min(1.7,W/360)),n=Math.ceil(W/(30*k))+1,calm=RMK.calm();for(let r=low?1:0;r<2;r++)for(let i=0;i<n;i++){const q=(i*7+r*3)%5,j=calm?0:Math.round(Math.abs(Math.sin(now/(S.cheer>0?110:430)+i*1.7+r))*(S.cheer>0?7:2)),X=(i+(r?.5:0))*30*k,Y=H+10*k-(r?0:12*k)-j;
   if(S.cheer>.25&&(i+r)%3===0){x.fillStyle="#170e28";x.fillRect(X-13*k,Y-48*k,5*k,26*k);x.fillRect(X+8*k,Y-52*k,5*k,28*k);}RMK.put(x,this.head(q),X,Y,k,{ay:1});}},
 blind(x,s,k,now){/* a pha khao ma over the eyes, its tails in the wind */const c=(X,Y,w,h,q)=>{x.fillStyle=q;x.fillRect(Math.round(X*s),Math.round(Y*s),Math.ceil(w*s),Math.ceil(h*s));},y=-79,L=k>0?-20:-22;
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)c(L+i*4,y+j*4,4,4,(i+j)%2?"#d8343a":j===1?"#fff1dc":"#8f1c2a");c(L,y-1,44,1,"#2a0f16");c(L,y+12,44,1,"#2a0f16");const w=Math.round(Math.sin(now/260)*2);for(let i=0;i<4;i++){c(k*-20-(k>0?4*(i+1):-4*i),y+4+i*3+w*(i/3),4,5,i%2?"#d8343a":"#fff1dc");c(k*-20-(k>0?4*(i+1):-4*i),y+8+i*4+w*(i/2),4,4,i%2?"#8f1c2a":"#d8343a");}},
 /* one fighter: o.w who the rope table is for, o.blind the cloth, o.tilt round (cx, py), o.leg 1 only the front leg */
 fig(x,sh,row,col,cx,fy,h,flip,o={}){const s=h/128,k=flip?-1:1;x.save();x.translate(cx,o.py!=null?o.py:fy);if(o.tilt)x.rotate(o.tilt);if(o.sq)x.scale(1+o.sq*.35,1-o.sq);if(o.py!=null)x.translate(0,fy-o.py);if(o.a!=null)x.globalAlpha=o.a;
  if(o.leg){x.beginPath();x.rect(k>0?1*s:-44*s,-37*s,43*s,46*s);x.clip();}
  drawFrame(x,sh,row,col,0,0,h,flip,o.a);const R=o.w&&RF_ROPE[o.w][`${row}${col}`];if(R)for(const [gx,gy] of R)RMK.put(x,this.rope(),(gx-64)*s*k,(gy-120.3)*s,s*.98,{f:flip});if(o.blind)this.blind(x,s,k,fkNow(o));x.restore();},
 /* the one who lost: still on her feet, but the world is turning */
 star(){return RMK.pix("fkstar",11,11,x=>{x.fillStyle="#7a4a10";x.fillRect(4,0,3,11);x.fillRect(0,4,11,3);x.fillRect(2,2,7,7);x.fillStyle="#ffd34d";x.fillRect(5,1,1,9);x.fillRect(1,5,9,1);x.fillRect(3,3,5,5);x.fillStyle="#fff6c8";x.fillRect(4,4,2,2);});},
 dizzy(f,now){const c=RMK.calm();return {sq:f*(.09+(c?0:Math.sin(now/170)*.02)),tilt:c?f*.08:f*Math.sin(now/300)*.13};},
 stars(x,X,Y,h,f,now,front){const t=RMK.calm()?0:now/420;for(let i=0;i<4;i++){const a=t+i*1.571,z=Math.sin(a);if(z>0!==front)continue;RMK.put(x,this.star(),X+Math.cos(a)*h*.27,Y+z*h*.055,h/128*(1.02+z*.18),{a:f});}},
 ring(x,X,Y,r,c,w=4){const n=28;x.fillStyle="#120c22";for(let q=0;q<2;q++){for(let i=0;i<n;i++){const a=i/n*6.283,z=q?w:w+4;x.fillRect(Math.round(X+Math.cos(a)*r-z/2),Math.round(Y+Math.sin(a)*r-z/2),z,z);}x.fillStyle=c;}},
 paint(x,W,H,now){const S=this.st,X=S.X,sea=S.r==="south",dark=S.r==="central",calm=RMK.calm(),wide=W>620,A=S.act,e=A?now-A.t:9999,out=S.phase==="out"||S.phase==="end",win=S.a>=this.NEED,fr=Math.floor(now/(calm?420:240))%4;
  const h=Math.min(H*.47,W*.72,400),s=h/128,fy=Math.round(H*(dark?.84:sea?.62:H<340?.72:.76)),P={north:{g:.82,x:.45},isan:{g:.84,x:.5},central:{g:.86,x:.5},south:{g:.6,x:.55}}[S.r],bi=img(X.bg);
  x.save();if(A&&e<260&&!calm&&!out)x.translate(Math.round(Math.sin(e/18)*4*(1-e/260)),0);
  if(bi.complete&&bi.naturalWidth){const iw=bi.naturalWidth,ih=bi.naturalHeight,gy=sea?H*.7:dark?H*.8:fy,r=Math.max(W/iw,gy/(P.g*ih)),bw=iw*r;x.imageSmoothingEnabled=true;x.drawImage(bi,(W-bw)*P.x,gy-P.g*ih*r,bw,ih*r);x.imageSmoothingEnabled=false;if(!sea){const by=gy+(1-P.g)*ih*r;if(by<H)RMK.grad(x,0,by-2,W,H-by+2,...(S.r==="north"?["#5a3a22","#2a1a1c"]:["#3d2b52","#1c1230"]));}}else RMK.grad(x,0,0,W,H,"#2a1d4a","#4a2f5a");
  RMK.grad(x,0,0,W,H,"rgba(16,10,30,.30)","rgba(16,10,30,.04)","rgba(16,10,30,.30)");
  this.amb(x,W,H,now);if(sea)this.pSea(x,W,H,now,h,s,e,out,win,fr);else if(dark)this.pDark(x,W,H,now,h,s,fy,e,out,win,fr);else this.pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide);
  RMK.parts(S,x,S.dt||.016);x.restore();},
 shade(x,X,Y,w){x.fillStyle="rgba(18,10,28,.42)";for(let i=0;i<3;i++)x.fillRect(Math.round(X-w/2+i*w*.08),Math.round(Y-3+i*3),Math.round(w-i*w*.16),3);},
 /* one spark for all four would make them the same bout: cord fibres · claws · palm leaves · sea water */
 hitFx(x,X,Y,e,flip){const S=this.st,q=e-110;if(q<0||q>720)return;const r=S.r,k=flip?-1:1,u=q/720,z=Math.max(.8,(S.H||600)/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a-w/2),Math.round(b-h/2),Math.round(w),Math.round(h));};
  if(q<70){P(X,Y,46*z,46*z,"#fff6dc");P(X,Y,64*z,20*z,"#fff6dc");P(X,Y,20*z,64*z,"#fff6dc");}
  if(r==="isan"){if(q<420)for(let j=0;j<3;j++){const g=Math.min(1,q/90),n=11;for(let i=0;i<n*g;i++){const v=i/n-.5,wd=(1-Math.abs(v)*1.7)*11*z*(1-Math.max(0,q-200)/240);if(wd<2)continue;const a=X+k*(v*74+(j-1)*20)*z,b=Y+(v*92-(j-1)*7)*z;P(a+3,b+3,wd+5,wd+5,"#2a1626");P(a,b,wd+2,wd+2,i%3===2?"#ffd34d":"#ff8a2a");}}try{pfxDraw(x,"crit-hit",X,Y,q,1.2*z,flip);}catch(_){}return;}
  const N=r==="central"?16:14,calm=RMK.calm();for(let i=0;i<(calm?6:N);i++){const a=i/N*6.283+i*.7,sp=(46+i*37%62)*z,d=sp*(1-Math.pow(1-u,2)),fall=(r==="south"?150:r==="central"?70:44)*u*u*z,a1=1-Math.max(0,u-.55)/.45;x.globalAlpha=a1;const PX=X+Math.cos(a)*d*1.15,PY=Y+Math.sin(a)*d*.9+fall-(r==="south"?46*u*z:0);
   if(r==="central")RMK.put(x,this.leaf(i%3),PX,PY,.72*z,{r:a+u*5*(i%2?1:-1),f:i%2});
   else if(r==="south"){const w=(i%3?6:9)*z*(1-u*.4);P(PX,PY,w+3,w+3,"#2f6fa8");P(PX,PY,w,w,i%4?"#bfe6ff":"#ffffff");}
   else{for(let n=0;n<4;n++)P(PX+Math.cos(a+u*4)*(n-1.5)*5*z,PY+Math.sin(a+u*4)*(n-1.5)*5*z,6*z,5*z,n%2?"#c2a469":"#fff1cc");}}
  x.globalAlpha=1;if(r==="south"&&q<360)for(let i=0;i<18;i++){const a=i/18*6.283,R=(18+q/6)*z;P(X+Math.cos(a)*R,Y+Math.sin(a)*R*.8,6,6,"rgba(232,247,255,.85)");}
  if(r==="north"&&q<300)this.ring(x,X,Y,(16+q/7)*z,"#e9d9b0",5);},
 /* what moves in each place */
 amb(x,W,H,now){const S=this.st,t=now/1000,r=S.r;if(RMK.calm())return;const z=Math.max(.7,H/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h));};
  if(r==="north")for(let i=0;i<7;i++){const v=((t*.022*(1+i%3*.35)+i*.147)%1),X=W*((i*.29+.08)%1)+Math.sin(t*.5+i)*9,Y=H*(.44-v*.5),k=(1-v*.45)*z,f=Math.sin(t*7+i*2)>0?1:0;x.globalAlpha=Math.min(1,v*8)*(1-Math.max(0,v-.8)*5);P(X-7*k,Y-10*k,14*k,16*k,"#7a2f14");P(X-5*k,Y-9*k,10*k,14*k,f?"#ffb14a":"#ff9a3a");P(X-3*k,Y,6*k,5*k,"#fff0b0");x.globalAlpha=1;}
  if(r==="isan")for(let i=0;i<14;i++){const X=W*((i*.173+.05)%1)+Math.sin(t*.7+i*2)*16,Y=H*(.3+(i*.37%1)*.5)+Math.cos(t*.9+i)*11,g=Math.max(0,Math.sin(t*1.7+i*1.9));if(g<.15)continue;x.globalAlpha=g*.35;P(X-5,Y-5,11,11,"#d9ff7a");x.globalAlpha=g;P(X-2,Y-2,4,4,"#f4ffc0");x.globalAlpha=1;}
  if(r==="central"&&(S.cheer>0||S.phase==="out"||S.phase==="end"||S.phase==="intro"))for(let i=0;i<2;i++){const T=(now+i*1900)%3800,n=Math.floor((now+i*1900)/3800);try{pfxDraw(x,"firework-burst",W*(.2+((n*37+i*53)%60)/100),H*(.13+((n*23)%14)/100),T,.7*z);}catch(_){}}
  if(r==="south")for(let i=0;i<3;i++){const X=((t*(16+i*7)+i*W*.45)%(W+90))-45,Y=H*(.16+i*.055)+Math.sin(t*1.3+i*2)*6,w=Math.sin(t*6+i)>0?1:-1,k=(3-i*.5)*z;P(X-k*3,Y-w*k,k*3,k,"#fff7ee");P(X,Y,k*1.4,k*1.3,"#fff7ee");P(X+k*1.4,Y-w*k,k*3,k,"#fff7ee");P(X+k*1.2,Y,k,k*.8,"#ff9a3a");}},
 pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide){const S=this.st,A=S.act,north=S.r==="north",sp=Math.min(W*.215,h*.52),cx=W/2;let ax=cx-sp,bx=cx+sp,ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+1)%4,ta=0,tb=0,ya=0,yb=0,dz=null;
  x.save();x.translate(cx,fy);x.scale(1,.2);const g=x.createRadialGradient(0,0,10,0,0,W*.6);g.addColorStop(0,"rgba(255,214,140,.42)");g.addColorStop(1,"rgba(255,190,110,0)");x.fillStyle=g;x.fillRect(-W,-W,W*2,W*2);x.restore();
  if(!north){/* the old dance: sway, and a hop on every beat */const w=Math.sin(now/520);bx+=w*9;if(S.phase==="play"){S.bx0=bx-h*.1;S.by0=fy-h*.44;const q=S.k>=0&&S.bt?Math.min(1,(now-S.bt)/220):1;ax+=(S.k>=0?[-6,6,0,10][Math.min(3,S.k)]:0)*s;ya=-Math.sin(q*Math.PI)*9;ra=ROW.walk;ca=Math.max(0,S.k)%4;}/* where the tail is, the mark is red and striped */
   const lo=H<340?.42:1,F=S.fx=[[cx-sp*.2,fy+20*lo],[cx+sp*.34,fy+34*lo],[cx-sp*.36,fy+48*lo]];x.fillStyle="rgba(255,226,150,.34)";for(const [p,q] of [[0,1],[1,2],[2,0]])for(let i=1;i<9;i++)x.fillRect(F[p][0]+(F[q][0]-F[p][0])*i/9-2,F[p][1]+(F[q][1]-F[p][1])*i/9-2,4,4);
   const PS=S.phase==="play"&&S.ps||[],nx=PS.find(q=>!q.h&&S.t<q.t*S.beat+q.w);F.forEach((p,i)=>{const mine=PS.filter(q=>q.f===i&&q.t<=(nx?nx.t:3)),q=mine[mine.length-1],tl=PS.find(o=>o.f===i&&o.x&&!o.h&&S.t<o.t*S.beat+.12);RMK.put(x,this.foot(!!(q&&q.h&&!q.x)),p[0],p[1],s*.62,{r:[-.2,.2,0][i],a:S.phase==="play"&&q?1:.6});if(tl)this.tail(x,p[0],p[1],s,Math.max(0,Math.min(1,1-(tl.t*S.beat-S.t)/(S.beat*1.4))),now);});}
  if(S.phase==="play"&&S.mini&&now-S.mini<230){const m=(now-S.mini)/230;ra=north?ROW.punch:ROW.knee;ca=2;ax+=14*s*(1-m);bx+=9*s*(1-m);tb=.12*(1-m);}
  if(A&&!out&&e<1050){if(A.ok){ra=north?ROW.punch:ROW.knee;ca=e<110?1:e<620?2:3;ax+=Math.min(1,e/110)*(north?14:24)*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>110){bx+=Math.min(20,(e-110)/8);tb=.16*Math.sin(Math.min(1,(e-110)/420)*Math.PI);}}
   else{rb=ROW.punch;cb=e<140?1:e<620?2:3;bx-=Math.min(1,e/140)*12*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>140){ax-=Math.min(18,(e-140)/8);ta=-.14*Math.sin(Math.min(1,(e-140)/420)*Math.PI);}}}
  if(out){const f=S.fin>9?1:Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){ra=ROW.win;ca=2+fr%2;tb=dz.tilt;rb=ROW.guard;cb=0;}else{rb=ROW.win;cb=2+fr%2;ta=dz.tilt;ra=ROW.guard;ca=0;}}
  this.shade(x,ax,fy+2,h*.5);this.shade(x,bx,fy+2,h*.5);
  if(!north&&A&&A.ok&&!out&&e<620){/* the tiger drags its tail: a low striped sweep behind the strike */const q=Math.min(1,e/300);for(let i=0;i<22;i++){const u=i/22;if(u>q)break;const X0=ax-h*.42+(bx-ax+h*.1)*u,Y0=fy-6-Math.sin(u*Math.PI)*-10-u*u*h*.34,z=Math.round(6+u*12);x.globalAlpha=Math.max(0,1-(e-300)/320)*(e<300?1:1);x.fillStyle=i%3===2?"#2a1626":i%3?"#ff9a3a":"#ffd34d";x.fillRect(Math.round(X0),Math.round(Y0),z,z);}x.globalAlpha=1;}
  const lx=win?bx:ax,ly=fy-h*.88;if(dz)this.stars(x,lx,ly,h,1,now,false);this.fig(x,S.op,rb,cb,bx,fy+yb,h,true,{w:north?"op":0,tilt:tb,sq:dz&&win?dz.sq:0});this.fig(x,S.me,ra,ca,ax,fy+ya,h,false,{w:north?S.id:0,tilt:ta,sq:dz&&!win?dz.sq:0});if(dz)this.stars(x,lx,ly,h,1,now,true);
  if(north){/* three places, two of them covered */const zx=bx-h*.27,Z=S.zp=[[zx+h*.06,fy-h*.66],[zx,fy-h*.4],[zx+h*.04,fy-h*.15]];if(S.phase==="play"||(A&&!out&&e<500))Z.forEach((p,i)=>{const op=S.open&&i===S.z;if(op){const k=S.phase==="play"?1-S.t/S.lim:0;x.fillStyle="#ffd34d";x.fillRect(p[0]-7,p[1]-7,14,14);x.fillStyle="#fff6c8";x.fillRect(p[0]-4,p[1]-4,8,8);this.ring(x,p[0],p[1],15+18*Math.max(0,k),"#ffd34d",5);}else RMK.put(x,this.shield(),p[0],p[1]+Math.round(Math.sin(now/200+i)*1.5),s*.86,{a:S.open||A?1:.75});});
   if(A&&!out&&S.pick>=0)this.hitFx(x,A.ok?Z[S.pick][0]+12:ax+h*.16,A.ok?Z[S.pick][1]:fy-h*.5,e,!A.ok);else if(A&&!out)this.hitFx(x,ax+h*.16,fy-h*.5,e,true);}
  else{if(S.phase==="play"&&S.ps){const sc=S.two&&S.hit[3],q=sc?null:S.ps.find(o=>!o.h&&!o.x&&S.t<o.t*S.beat+o.w),st=!q,p=q?S.fx[q.f]:[bx-h*.1,fy-h*.42],u=((sc?3.5:q?q.t:3)*S.beat-S.t)/S.beat,R=st?26:16;if(!(st&&S.hit[3]&&!sc)&&!(sc&&S.hit[4])){this.ring(x,p[0],p[1],R,"#fff6c8",4);if(u<1.7)this.ring(x,p[0],p[1],R+Math.max(0,u)*(st?70:44),st?"#ff7a3a":"#ffd34d",5);}}
   if(A&&!out)this.hitFx(x,A.ok?bx-h*.1:ax+h*.16,fy-h*.44,e,!A.ok);}
  this.crowd(x,W,H,now);if(!north&&S.phase==="play"&&S.ps)this.bar(x,W,H);},
 /* the bar of drums, in front of the crowd: every step where it falls, the tail in red, the punch at the end */
 bar(x,W,H){const S=this.st,cx=W/2;
     const y0=H<340?H-26:Math.round(H*.9),bw=Math.min(W*.62,250),X=t=>cx-bw/2+bw*t/3,C=(X0,w,h2,c)=>{x.fillStyle="#120c22";x.fillRect(Math.round(X0-w/2-3),Math.round(y0-h2/2-3),w+6,h2+6);x.fillStyle=c;x.fillRect(Math.round(X0-w/2),Math.round(y0-h2/2),w,h2);};x.fillStyle="#120c22";x.fillRect(Math.round(cx-bw/2),y0-4,Math.round(bw),8);
     for(const o of S.ps){if(o.x){C(X(o.t),16,16,"#8f1c2a");x.fillStyle="#fff";for(let i=0;i<4;i++){x.fillRect(Math.round(X(o.t)-6+i*3),y0-6+i*3,3,3);x.fillRect(Math.round(X(o.t)+3-i*3),y0-6+i*3,3,3);}}else C(X(o.t),16,16,o.h?"#ffd34d":S.t>o.t*S.beat+o.w?"#4a3f6b":"#8f84b8");}C(X(3),22,24,S.hit[3]?"#ffd34d":"#ff7a3a");
     const tn=Math.max(-.12,Math.min(1.05,S.t/(S.beat*3)));if(S.t>-S.beat*.6){x.fillStyle="#120c22";x.fillRect(Math.round(cx-bw/2+bw*tn)-4,y0-20,8,40);x.fillStyle="#fff";x.fillRect(Math.round(cx-bw/2+bw*tn)-2,y0-18,4,36);}},
 pDark(x,W,H,now,h,s,fy,e,out,win,fr){const S=this.st,A=S.act,cx=W/2,gy=Math.round(H*.66),oh=h*.84,sw=Math.min(W*.31,260,W/2-oh*.36),SP=S.sp=[[cx-sw,gy],[cx,gy-H*.05],[cx+sw,gy]],lit=out?1:A?Math.min(1,e/160)*(e>1350?Math.max(0,1-(e-1350)/250):1):S.phase==="intro"?.85:0,tr=S.seq?S.seq[S.seq.length-1]:2;
  for(let i=0;i<64;i++){const u=(i*37%100)/100,v=(i*61%100)/100,Y=gy-H*.07+v*(H*.27);RMK.put(x,this.leaf(i%3),u*W,Y,s*(.5+v*.4),{r:((i*53)%60-30)/60,f:i%2});}
  /* what a blindfold leaves: almost nothing, and the sound */x.fillStyle=`rgba(10,6,24,${(.84*(1-lit)).toFixed(3)})`;x.fillRect(-10,0,W+20,H);
  SP.forEach((p,i)=>{for(let j=0;j<5;j++)RMK.put(x,this.leaf((i+j)%3),p[0]+(j-2)*13*s*.5,p[1]+((j*7)%5)*2,s*.62,{r:(j-2)*.16,a:.35+.65*lit});});
  if(S.rip)for(const r of S.rip){const q=(now-r.t)/900;if(q>1)continue;const p=SP[r.q];for(let j=0;j<2;j++){const R=(q*70+j*20)*Math.max(1,s*.55),n=22;x.globalAlpha=(1-q)*.9;x.fillStyle=j?"#c9b25a":"#ffe07a";for(let i=0;i<n;i++){const a=i/n*6.283;x.fillRect(Math.round(p[0]+Math.cos(a)*R-3),Math.round(p[1]+Math.sin(a)*R*.34-3),6,5);}x.globalAlpha=1;}}
  let bx=SP[tr][0],by=SP[tr][1],rb=ROW.guard,cb=fr,yb=0,tb=0,fl=bx>=cx,dz=null;if(lit>.02){if(A&&!out){if(A.ok&&e>130){yb=0;tb=(fl?1:-1)*.2*Math.sin(Math.min(1,(e-130)/500)*Math.PI);}else if(!A.ok){rb=ROW.win;cb=2+fr%2;}}if(out){const f=Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){rb=ROW.idle;cb=0;tb=dz.tilt;}else{rb=ROW.win;cb=2+fr%2;}}
   this.shade(x,bx,by+2,oh*.5);if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,false);this.fig(x,S.op,rb,cb,bx,by+yb,oh,fl,{blind:!(out&&!win),now,tilt:tb,a:lit,sq:dz&&win?dz.sq:0});if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,true);}
  const mn=S.phase==="play"&&S.mini&&now-S.mini<300,pk=(A||mn)&&S.pick>=0?S.pick:-1,mf=pk===0;let mx=cx,ra=ROW.guard,ca=fr,my=fy;if(mn&&pk>=0){ra=ROW.punch;ca=2;mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx);my+=SP[pk][1]+8-fy;}if(A&&!out&&pk>=0&&e<1100){ra=ROW.punch;ca=e<110?1:e<700?2:3;const q=Math.min(1,e/130)*(e<700?1:Math.max(0,1-(e-700)/300));mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx)*q;my+=(SP[pk][1]+8-fy)*q;}if(out){ra=win?ROW.win:ROW.idle;ca=win?2+fr%2:0;}
  this.shade(x,mx,my+2,h*.5);if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,false);this.fig(x,S.me,ra,ca,mx,my,h*.92,mf,{blind:!(out&&win),now,a:Math.max(.62,lit),tilt:dz&&!win?dz.tilt:0,sq:dz&&!win?dz.sq:0});if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,true);
  if(A&&!out&&A.ok)this.hitFx(x,bx+(mf?1:-1)*oh*.1,by-oh*.45,e,mf);if(A&&!out&&!A.ok&&pk>=0&&e>110&&e<800)MGA.txt(x,"落空！",SP[pk][0],SP[pk][1]-oh*.55,24,"#c9bfe6");
  if(S.phase==="play"&&S.guess&&!calmQ())SP.forEach((p,i)=>{const b=Math.round(Math.sin(now/130+i)*3);x.fillStyle="#120c22";x.fillRect(p[0]-11,p[1]-52+b,22,12);x.fillRect(p[0]-7,p[1]-40+b,14,6);x.fillStyle="#ffd34d";x.fillRect(p[0]-8,p[1]-49+b,16,6);x.fillRect(p[0]-4,p[1]-43+b,8,6);});
  this.crowd(x,W,H,now);},
 seat(sh,id){const P=RF_SEAT[id];if(!sh||!P||sh.complete===false||!(sh.naturalWidth||sh.width))return null;if(sh._seat)return sh._seat;const u=sheetK(sh),C=128*u,c=document.createElement("canvas");c.width=C*4;c.height=C;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
  const cp=(r,q,X,Y,X2,Y2,cell,dx=0,dy=0)=>{const w=(X2-X)*u,h=(Y2-Y)*u;x.drawImage(sh,(q*128+X)*u,(r*128+Y)*u,w,h,(cell*128+X+dx)*u,(Y+dy)*u,w,h);},leg=n=>{cp(4,1,P.l,P.t,P.r||102,P.t+6,n);cp(4,1,P.l,P.t+6,102,P.h+2,n);cp(4,1,P.s,P.h+2,102,109,n);};
  cp(4,1,0,0,128,P.h+2,0);leg(0);for(const [n,f,q] of [[1,3,P.p],[2,5,P.w]]){cp(4,1,P.x-12,P.c,P.l,P.h+2,n);leg(n);cp(f,n===1?2:3,0,0,128,q[0],n,Math.round(q[1]*u)/u,q[2]);}
  leg(3);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(24,12,44,.42)";x.fillRect(C*3,0,C,C);return sh._seat=c;},
 pSea(x,W,H,now,h,s,e,out,win,fr){const S=this.st,A=S.act,t=now/1000,calm=RMK.calm(),ly=S.ly=Math.round(H*.6),wy=S.wy=Math.round(H*.76),sp=Math.min(W*.22,h*.46),ax=S.ax=W/2-sp,bx=S.bx=W/2+sp,rock=calm?0:Math.sin(t*1.1)*.012;
  const band=(Y,c)=>{x.fillStyle=c;x.fillRect(-10,Math.round(Y),W+20,H);};band(H*.69,"#3f86b8");band(H*.73,"#2f6fa8");band(H*.82,"#255a92");band(H*.92,"#1c4577");
  for(let i=0;i<34;i++){const v=(i*41%100)/100,Y=H*.7+v*H*.29,w=10+v*30,X=((i*83+t*(14+v*26)*(i%2?1:-1))%(W+80)+W+80)%(W+80)-40;x.fillStyle=i%4?"rgba(190,230,255,.55)":"rgba(255,206,150,.6)";x.fillRect(Math.round(X),Math.round(Y),Math.round(w),v>.5?4:3);}
  /* two posts hold the log over the water */for(const q of [.045,.955]){const X=Math.round(W*q);x.fillStyle="#3a2412";x.fillRect(X-10,ly-14,20,H*.32);x.fillStyle="#6b4526";x.fillRect(X-7,ly-14,14,H*.32);x.fillStyle="#8a5a30";x.fillRect(X-7,ly-14,4,H*.32);x.fillStyle="#e9d9b0";x.fillRect(X-10,ly+12,20,5);x.fillRect(X-10,ly+20,20,3);}
  let ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+2)%4,ta=(S.th||0)*.5+(S.hug&&now-S.hug<420?.22:0)+(S.hot>0&&S.ev==="wave"?.08:0),tb=calm?0:Math.sin(t*1.7+1)*.09,ya=0,yb=0,za=0,zb=0;if(S.hot>0&&S.phase==="play"&&S.ev==="fake")tb=.17+Math.sin(t*13)*.1;else if(S.hot>0&&S.phase==="play"&&S.ev!=="wave")tb=.3+Math.sin(t*22)*.02;if(S.mini&&now-S.mini<240){ra=ROW.punch;ca=2;tb=.42;}if(S.oj&&now-S.oj<420){rb=ROW.punch;cb=2;tb=-.12;}
  if(A&&!out&&e<1050){if(A.ok){ra=ROW.punch;ca=e<100?1:e<560?2:3;tb=.3+.35*Math.sin(Math.min(1,e/700)*Math.PI);}else{ta=(S.th||0)*.5+Math.sin(e/60)*.09*(1-e/1050);ra=ROW.idle;}}
  if(out){const q=Math.min(1,(S.fin||0)/.62),fall=q*q;if(win){ra=ROW.win;ca=2+fr%2;ta=0;tb=.3+fall*1.7;yb=fall*(H*.36);if(S.fin>.62)zb=1;}else{rb=ROW.win;cb=2+fr%2;tb=0;ta=-(.3+fall*1.7);ya=fall*(H*.36);if(S.fin>.62)za=1;}}
  const lg=(front)=>{x.save();x.translate(W/2,ly);x.rotate(rock);const w=W*.98,k=Math.max(8,Math.round(6.4*s));if(!front){x.fillStyle="#2a180c";x.fillRect(-w/2,-k-3,w,k*2+6);x.fillStyle="#8a5a30";x.fillRect(-w/2,-k,w,k*2);x.fillStyle="#c48a50";x.fillRect(-w/2,-k,w,Math.round(k*.55));x.fillStyle="#e8b77a";x.fillRect(-w/2,-k,w,3);x.fillStyle="#5e3a1c";x.fillRect(-w/2,Math.round(k*.6),w,Math.round(k*.4));for(let i=0;i<Math.ceil(w/58);i++){x.fillRect(-w/2+i*58+8,-1,26,3);x.fillRect(-w/2+i*58+34,-Math.round(k*.35),14,2);}/* oil */x.fillStyle="rgba(255,248,214,.75)";for(let i=0;i<6;i++){const X=((i*97+t*20)%w)-w/2;x.fillRect(X,-k+4,16,3);x.fillRect(X+20,-k+4,5,3);}}x.restore();};
  /* she sits on it: the far leg hangs behind the log, the near one in front */
  const pose=r=>r===ROW.punch?1:r===ROW.win?2:0,bob=q=>calm?0:Math.round(Math.sin(t*2.3+q)*1.2)*Math.max(1,Math.round(s)),sit=(sh,id,r,X,flip,tilt,dy,far,q)=>{const c=this.seat(sh,id),P=RF_SEAT[id];if(!c)return;const u=c.height/128,d=flip?-1:1;
   x.save();x.translate(X,ly+dy);x.rotate(tilt+rock);x.scale(d,1);if(far){x.translate(-7*s,3*s);x.rotate(calm?0:Math.sin(t*2.1+q)*.07);}else x.translate(0,Math.min(0,bob(q)));
   x.imageSmoothingEnabled=false;x.drawImage(c,(far?3:pose(r))*128*u,0,128*u,128*u,-P.x*s,(-P.h+1.5)*s-k0,h,h);x.restore();},k0=Math.max(8,Math.round(6.4*s));
  if(!za)this.shade(x,ax,wy+6,h*.4);if(!zb)this.shade(x,bx,wy+6,h*.4);
  if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,1,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,1,0);lg();if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,0,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,0,0);
  if(out&&(za||zb)){const X=zb?bx:ax,q=Math.min(1,(S.fin-.62)/.9);x.fillStyle="#e8f7ff";for(let i=0;i<16;i++){const a=i/15*Math.PI;x.fillRect(Math.round(X+Math.cos(a)*(30+q*70)-5),Math.round(wy+8-Math.sin(a)*Math.sin(q*Math.PI)*60-4),10,8);}/* she comes up again, only the head */if(q>.75){x.save();x.beginPath();x.rect(X-h*.4,wy-h*.5,h*.8,h*.5+6);x.clip();this.fig(x,zb?S.op:S.me,ROW.idle,0,X,wy+h*.62,h,!!zb);x.restore();x.fillStyle="#bfe6ff";x.fillRect(X-h*.2,wy+4,h*.4,5);}}
  if(S.hot>0&&S.phase==="play"){const u=S.hot/S.hot0,wv=S.ev==="wave",X=wv?ax+h*.02:bx-h*.06,Y=ly-h*.42;
   if(wv){/* the wave rolls in from the side of the sea and stands higher than the log when it arrives */const q=1-u,wx=ax-h*.1+(W-ax+h*.4)*u,wh=H*(.1+.2*q),z=Math.max(5,Math.round(H/90));for(let i=-9;i<=9;i++){const c=Math.cos(i/9*1.571),hh=wh*c*c,X0=wx+i*z*2.2;x.fillStyle="#2f6fa8";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),Math.ceil(hh+20));x.fillStyle="#5fb4e0";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),z*2);x.fillStyle="#fff";x.fillRect(Math.round(X0),Math.round(wy-hh-z*.6),Math.ceil(z*2.3),z);}for(let i=0;i<6;i++){x.fillStyle="#e8f7ff";x.fillRect(Math.round(wx-z*3-i*z*1.6),Math.round(wy-wh*(.96-i*.07)+Math.sin(now/60+i)*3),z,z);}}
   if(S.ev==="fake"){MGA.txt(x,"✕",X+h*.1,ly-h*.8,46,"#ffd34d");}else{this.ring(x,X,Y,18,"#fff6c8",4);this.ring(x,X,Y,18+u*46,wv?"#7ad0ff":"#ffd34d",6);}}
  if(A&&!out)if(A.ok)this.hitFx(x,bx-h*.1,ly-h*.4,e,false);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);RMU.H=0;RMU.nt=S.nt;RMK.back(S);S.done&&S.done(S.a>=this.NEED,{sc:S.sc,star:S.a>=this.NEED?S.b<2?3:S.b<this.NEED-1?2:1:0});}}};
const fkNow=o=>o.now||performance.now(),calmQ=()=>RMK.calm();

/* ---------- 3) four more chats each: the folk bouts, the province champions' group chat, small things ---------- */
const RF_CHATS={
 baibua:[
  ["rfb_group",["通迪建了一个LINE群，叫“北部府冠军”，里面有五个人",["都聊些什么",1,"通迪每天传三张笑脸照，牙齿一天比一天白"],["南蓬打字也很小声吗",2,"字超级小！要放大才看得到"],["马也在群里吗",2,"在哦，铁马帮马注册了LINE，头像是它在吃草"]],["高甘每天晚上都会删旧消息，说群里要保持干净",["那拜布都传什么",1,"传“对不起”……明明还没做错什么"],["处得不错嘛",2,"对呀，以前大家都互相害怕，现在都在交换辣酱食谱了"],["让我也进群",2,"通迪说要先传笑脸照哦"]]],
  ["rfb_rope",["我留着爸爸的一副缠手绳，硬得跟木头一样",["要不要缠缠看",1,"缠了就解不开了，现在用一根大拇指打字"],["爸爸怎么说",2,"爸爸笑了，说这条绳子，我小时候还拿来绑过摇篮"],["我现在过去帮你解",2,"……快点来哦，我没办法上厕所"]],["解开了，手上留着绳子的花纹，好漂亮",["会痛吗？",1,"不痛，像戴着看不见的手套"],["绳子要好好收着哦",2,"嗯，我挂在床头，就在爸爸的笔记本旁边"],["像什么花纹",1,"像奶奶筒裙的花纹……不然就是像酸肉肠"]]],
  ["rfb_sorry",["今天我试着一整天都不说“对不起”",["做到了吗？",1,"撑到七点十五分，走路撞到沙包了"],["跟沙包道歉了吗",2,"沙包好好地待在那里，是我自己去撞它的"],["不用勉强自己啦",2,"……嗯，可是丹师傅说，如果响铃前就跟对手道歉，对方会搞不清楚状况"]],["所以改成说“谢谢”，效果非常好",["沙包怎么说",1,"沙包晃回来撞我，它收下我的谢谢了"],["很好啊",1,"嗯，今天我说了四十七次谢谢，是茉莉帮我数的"],["我也谢谢你",2,"……嗯……这次我不知道该怎么回了"]]],
  ["rfb_fog",["今天早上雾一直降到训练场，完全看不到擂台",["能练习吗",1,"可以，可是踢了三下靶，才发现那是丹师傅的背"],["想家了吗？",2,"一点点，家里起这种雾的时候，妈妈都会煮好粥等我"],["要不要一起出去看",2,"好！我在阳台上……应该是阳台吧，看不见"]],["雾散了，看见大家都站在空地中央喝粥",["谁煮的",2,"珀洛伊煮的，味道跟我妈妈煮的一模一样，她偷偷打电话去问我妈妈"],["还有剩吗",1,"还剩半锅，我盖好盖子，写上你的名字了"],["丹师傅的背还痛吗",1,"师傅说踢得很重很好，还给我打了分数"]]]],
 tabtim:[
  ["rft_mic",["功德会之后，已经有三场比赛请塔婷去播报了！",["酬劳多少",1,"两瓮发酵鱼，加上全程凉拌木瓜吃到饱！我当场就答应！"],["打拳好还是播报好",1,"可以边打边播吗！“塔婷出腿了，乡亲们！哎哟，塔婷中招了！”"],["声音真的很好听",2,"哈哈，我爸也这么说……是真的说哦，昨天打电话来"]],["不过天通托我说，我播太快了，她来不及动",["她讲了很久吗",2,"那一句话讲了十一分钟，我的糯米饭都硬了"],["试着慢慢播报看看",1,"“天……通……踏……”哎哟，我先睡着了！"],["想念擂台吗",1,"想念观众啊，那个欢呼声还留在耳朵里"]]],
  ["rft_thunder",["赛法半夜两点打来，说在打雷，睡不着",["那你怎么办",2,"我对着电话唱莫兰，唱到她睡着，连邻居也睡着了"],["她真的怕打雷啊",1,"真的啊，不过别跟别人说哦……我已经跟七个人说了"],["你心地真好",2,"武里南冠军拳头那么重，胆子却只有一粒米大，我超爱她"]],["早上那位摇铁皮的叔叔，还送点心来谢谢我",["什么点心",1,"椰糖软糕，黏到珐半天说不出话，好安静！"],["那位叔叔到底是谁啊",2,"是她爸爸啦，摇铁皮是想让女儿看起来很厉害……可爱吧"],["有留一点给我吗",1,"放在柜子里了，写着“经理的”，字比柜子还大"]]],
  ["rft_plara",["功德会拿到的那瓮发酵鱼啊……有人把它搬到拳馆后面去了，是谁呢",["是琳吧",1,"猜对了！琳量过，味道可以飘三十米，还画了地图"],["盖子有盖紧吗",1,"盖紧了！……直到今天早上，艾丽西亚问那是什么香水"],["招了吧",2,"就是你吧！我看到脚印了！哈哈，我没生气啦"]],["今晚我做发酵鱼凉拌木瓜给大家吃，这样大家就会相亲相爱",["艾丽西亚能吃吗",2,"吃了三盘哦！还跟那瓮发酵鱼道了一次歉"],["放几根辣椒",1,"你的两根，珐的九根，她说“不辣”，眼睛都红了"],["我等着吃哦",2,"来坐我旁边哦，位子留好了，离糯米饭最近"]]],
  ["rft_step",["我在拳馆门口教小朋友踢腿，那孩子踢到饭锅了",["饭洒了吗",1,"没洒！踢得太准，锅盖刚好盖上，天才！"],["那孩子难教吗",2,"不难啊，以前爸爸也是这样教宁哥的，我都躲在鸡舍后面偷看"],["你是个好老师呢",2,"……以前没有人教我，所以我想教会每一个人"]],["那孩子问：“塔婷姐姐，女生可以踢得比男生更重吗”",["你怎么回答？",2,"我说，去问问那个沙包……就是破掉的那个"],["当然可以",1,"对嘛！结果她跑去宁哥的影片下面问，宁哥直接把她拉黑！哈哈"],["那孩子真幸运",2,"我也很幸运啊……有训练场可以让我教"]]]],
 alicia:[
  ["rfa_blind",["看过水椰叶拳之后，我试着蒙眼做很多事",["都做了些什么",1,"化妆……敏到现在还在笑"],["小心哦",2,"对，我撞到门，还说了“需要签名吗”"],["听到什么了",2,"听到拳馆里大家走路，珐用跑的，珀洛伊拖着脚，琳每十步停一下……你经过我房间时，脚步很轻"]],["没有人看着我的脸，我觉得打得更好了，好奇怪哦",["不奇怪啊",2,"……嗯，平常我都先数镜头，才数对手"],["那关灯练习吗",1,"试过了，丹师傅从楼梯上摔下去了"],["你的脸也很好看啊",1,"嘴巴真甜，我蒙着眼哦，看不到你脸红"]]],
  ["rfa_fruit",["曼库寄来十二箱水果，每一颗都写着该吃的日期",["还是听她的吧",2,"对啊，茉莉提早三小时吃了红毛丹，现在正坐着后悔"],["有我的吗",1,"有哦，“给经理，最累的那天吃”，没有写日期"],["龙眼也要敲吗",1,"琳已经敲了三百颗，说还没找到规律"]],["小时候我只有在片场才吃得到水果，而且是塑胶的",["真的吗？",1,"真的，我咬过一口，那个镜头还真的用上了"],["今天就尽情吃吧",2,"好！我吃山竹吃到手指全紫了，摄影师会不会吓到"],["要我帮你剥吗",2,"……帮我剥一颗，剩下的我想自己学"]]],
  ["rfa_book",["美迈寄来新版教本，第128页有我的图",["画得好看吗",1,"是我被踢中时的线描，写着“错误示范”"],["骄傲吗？",2,"很骄傲！平常都只印我的脸，这本连我的脚都印了"],["那一页帮我签个名",2,"好啊，我会签“已改正”"]],["她还附上伊修民谣的词，我完全念不来",["要我帮你念吗",1,"敏已经念给我听了，敏变成素攀人整整两天"],["唱唱看",2,"“呃……嗯……诶……”比流行歌还难！"],["放进演唱会吧",1,"我正在考虑，伊修混音版，美迈说想当舞者"]]],
  ["rfa_monkey",["卓通来玩，然后我的墨镜不见了六副",["猴子？",1,"对，现在屋顶上有六只猴子，每只都比我帅"],["卓通怎么说",1,"她说“不是我的猴子”，有一只正在跟她挥手"],["要买新的吗？",2,"不用啦……不过你可以陪我去挑哦"]],["有一只猴子把墨镜还回来，然后换走了手机",["糟了",1,"它在直播，四万人在看，比我昨天的直播还多"],["谁去拿回来的",2,"查芭，递上香蕉，然后静静对看两分钟，猴子认输了"],["你现在用谁的手机聊天",1,"敏的……敏正在看猴子直播"]]]],
 chaba:[
  ["rfc_oil",["……厨房的植物油，用光了",["拿去涂木杆了吧",2,"……没有……有……一整瓶"],["我去买",1,"……两瓶……一瓶留着做菜"],["还涂了什么",1,"……楼梯扶手……很滑……先别下来"]],["……珐下楼很快……比以前都快",["珐没事吧",1,"……没事……已经上去再滑下来六次了"],["查芭！",2,"……擦了……对不起……留了一阶"],["在练平衡吗",2,"……嗯……家里在船上练……这里没有船，只有楼梯"]]],
  ["rfc_puppet",["……塔隆寄皮影人偶来，长得像我",["它说什么",1,"……不说话……真的很像我"],["给我看看",1,"……（面无表情的皮影人偶拿着鱿鱼的照片）……鱿鱼比脸还像"],["操作看看嘛",2,"……操作了，人偶说“经理很温柔”……我没说，是人偶说的"]],["……茉莉借去玩，现在人偶整天都在说话",["都说了些什么",1,"……“查芭爱大家”……我没有授权它说"],["真的是那样吗？",2,"……是人偶说的……可是也没说错"],["要拿回来吗",1,"……先给茉莉玩……它比我会说话"]]],
  ["rfc_oyster",["……南隆打来……两小时了，还没挂",["聊什么",1,"……牡蛎的事……还有另一种牡蛎的事"],["你有说话吗",2,"……说了一百一十次“嗯”……她说跟我聊天很开心"],["可以挂掉的",1,"……挂不下去……她才刚打开"]],["……她问我在新拳馆会不会寂寞",["那你寂寞吗",2,"……我说，这里吵得像海浪……很好睡"],["你怎么回答？",1,"……“嗯”……是不寂寞的那种嗯，她听得出来"],["邀她来玩啊",1,"……邀了……她问要带几袋牡蛎来"]]],
  ["rfc_hair",["……萨米拉寄梳子来，说我的头发很可怜",["梳了吗",1,"……梳子断了……头发赢了"],["你的头发本来就很好看",2,"……嗯……海风会帮我梳"],["要不要茉莉帮忙",1,"……茉莉给我编了十四条辫子……像鱿鱼"]],["……听说想回家的话，就去摸美人鱼的头发，就回得去",["想回去吗",2,"……想去看看……不是想回去……是不同的话"],["要不要一起去看看",2,"……去……开拳馆的车……带你去水最清的地方"],["摸过了吗",1,"……改摸自己的头发了……现在想待在这里"]]]]};
if(typeof CHAT!=="undefined"&&typeof RW_CHATS!=="undefined")for(const c in RF_CHATS){CHAT[c]=CHAT[c]||[];RF_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=2+i*2,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}
