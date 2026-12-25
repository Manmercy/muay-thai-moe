/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      All four share ONE timing gauge (one tap a turn, first to three). No new menu, stat or currency. Once won, it is done.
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
/* her own line on the result card, beside our fighter's */
function rfFace(d){return `<i class="rf-face" style="background-image:url(${ASSET}rgp_${d}_sheet.webp)" aria-hidden="true"></i>`;}
if(typeof resultHTML==="function"&&!window.__rfRes){window.__rfRes=1;const _r=resultHTML;
  const wrap=function(){const h=_r.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return h;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);
    const row=`<div class="ctip hersay rf-say">${rfFace(d)}<span><b>${esc(rfWho(G,d))}:</b> ${esc(U.rfSay)}</span></div>`;
    const i=h.indexOf('<ul class="insight">'),j=h.indexOf('<div class="rs3">'),k=i>=0?i:j;return k<0?h:h.slice(0,k)+row+h.slice(k);}catch(e){return h;}};
  resultHTML=wrap;try{window.resultHTML=wrap;}catch(e){}}

/* ---------- 2) four folk bouts, one gauge ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"缠绳泰拳",ev:" 泰北庙会",
  ask:["拜布跑来敲房门，手里拿着一大捆棉绳","baibua:happy:今晚有庙会哦！是古式缠绳拳，用绳子缠手，不戴拳套……不过只是表演，轻轻打而已，不会真的打哦"],
  arr:["一位大叔坐着一圈一圈替你缠绳，又慢又紧，他说以前要缠上一个小时，观众可以吃完两盘饭等着","baibua:happy:通迪已经在等了哦，她左手的绳子还是断了半条"],
  tip:"箭头会来回移动，在金色区域点一下，先打中三次就赢",hit:["命中！绳子啪地一声","缠绳的大叔点了点头","拜布替你向通迪道歉"],miss:["落空！绳子松掉一圈","通迪露出白牙笑了","大叔叹了口气，重新替你缠好"],
  prize:"超大包炸猪皮，有腰那么高",
  win:{kati:"爷爷以前在我小时候，也这样缠绳给我看……最后那个结，我还记得哦",mali:"茉莉的手好像木乃伊～！冠军木乃伊！",rin:"缠绳花了二十三分钟，打两分钟，值得",ploy:"没有拳套，每一拳都要先想过再出……这样也不错",fah:"帅不帅！拍照了没！重拍，刚才闭眼了！"},
  lose:{kati:"绳子松了……我自己缠了一边，想试试看",mali:"会输都是因为茉莉一直在看炸猪皮啦～",rin:"我解不开绳子……请给我剪刀",ploy:"通迪一辈子都在做这个，输了也不丢脸",fah:"是绳子太滑！……这不是借口哦！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"古式拳 “猛虎拖尾”",ev:"功德会",
  ask:["寺庙广场传来芦笙和鼓声，塔婷拿着一支麦克风出现","tabtim:happy:今晚有功德会！有沙功那空的古式拳哦，边跳舞边跟着音乐打，还有猛虎拖尾的招式……塔婷来当播报员！"],
  arr:["两位拳手绕着广场跳舞，随着芦笙慢慢踏着三宫步，老人家也起身排成一列跟着跳","tabtim:happy:哎哟喂～！那一角是湄公河畔的美人天通，跳舞慢得像乌龟，可是出拳从来不轻哦，乡亲们！"],
  tip:"箭头会随着芦笙忽快忽慢，在金色区域点一下",hit:["哎哟喂～！结结实实！前排阿嬷的槟榔都飞出去了！","猛虎拖尾好漂亮！吹芦笙的都吹走音了！","跳得美，打得也准！村长说想娶回家当媳妇！"],miss:["哎哟喂～！打到空气！连空气都喊痛了，乡亲们！","明明是第一拍，却跳到第三拍去了！","天通动了！……在动……还在动……终于被打中了！"],
  prize:"一大瓮发酵鱼，盖子封了两层",
  win:{kati:"边跳边打，比拜师舞还难耶，不过好好玩！",mali:"茉莉会跳了～！是阿嬷刚教的，阿嬷比茉莉厉害多了",rin:"芦笙的拍子我数得出来……我承认脚是自己动的，我没有下令",ploy:"猛虎拖尾，要压低，然后等……膝盖有点抱怨，不过值得",fah:"珐才不会跳舞！……刚刚只是跌得很漂亮！"},
  lose:{kati:"我一直在听塔婷播报……笑到打不出去",mali:"天通太慢了，茉莉等到都睡着了～",rin:"她太慢，慢到我算错了整整两秒",ploy:"输给比我沉得住气的人……应该的",fah:"会输是因为歌太好听了啦！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"水椰叶拳",ev:"庙会",blind:1,
  ask:["艾丽西亚走进房间，额头上还绑着蒙眼布","alicia:happy:庙会有水椰叶拳哦！两个人都蒙住眼睛，地上铺满干椰叶，靠听叶子的声音找对方在哪里，听说在春武里那边超红的"],
  arr:["擂台地上铺满干椰叶，踩一下就喀嚓响，全场观众都帮忙报方向，没有一个报对","alicia:happy:曼库也蒙好眼睛了……她正在敲擂台柱，说这根柱子熟了"],
  tip:"蒙上眼睛后，箭头靠近金色区域会消失，听“喀嚓”声，抓好时机点下去",hit:["打中了！……还真的是打中曼库","喀嚓……啪！观众大声欢呼","耳朵好灵啊！艾丽西亚拍手"],miss:["打到擂台柱，柱子什么错都没有","打到裁判，裁判说已经习惯了","曼库和我们擦肩而过，各自走到不同的角落"],
  prize:"一颗大榴莲，上面写着“明天吃”",
  win:{kati:"闭上眼睛真的听得更清楚，还听到经理在加油",mali:"茉莉抱了裁判两次，还以为是对手～",rin:"椰叶一步大约响半秒……我喜欢这项运动",ploy:"看不见也好，不用担心谁在看我们",fah:"珐第一拳就打中了！……打完柱子之后的第一拳！"},
  lose:{kati:"我直接走出擂台了，还找到一摊丸子",mali:"茉莉整回合都背对着曼库吗～",rin:"我已经跟擂台柱道过歉了",ploy:"谁在擂台边吃零食……整回合的喀嚓声都是从那边来的",fah:"谁叫我往左的！谁的左啦！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海上拳",ev:"海滩庆典",sea:1,
  ask:["查芭静静站在房门口，手里拿着一瓶植物油","chaba:happy:……海上拳。跨坐在水中央的木杆上，先掉下去的输……这瓶用来涂木杆，让它滑"],
  arr:["一根木杆横在水面上，查芭涂油涂得非常认真，认真过头了","chaba:happy:……萨米拉在对面，她戴了三层浴帽护头发"],
  tip:"木杆摇来摇去，箭头落在木杆中央的金色区域时点一下，区域会越来越窄",hit:["萨米拉歪了！不过她先伸手按住浴帽","木杆下面的鱼都游走了","查芭点了一次头，意思是非常好"],miss:["木杆好滑，谁涂的油啊……查芭把头转向别处","歪了四十五度，还没掉下去！","刚好来了一个浪，不是谁的错"],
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
  playScene([...rfT(X.ask),rfN(`${X.name} · 趣味表演赛，不受伤，不计战绩 · 派谁上场？`,{choice:[...L.slice(0,4).map(f=>({t:`派 ${f.name}`,fx:()=>{pick=f.id;}})),{t:"今晚先休息",then:[rfN("庆典的歌声隐隐约约传到房间，直到深夜")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 赢了！奖品是${X.prize}`:`${f.name} 输了，不过观众给的掌声比赢的那边还响`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` 全团一路笑回饭店 · 士气 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* one gauge for all four: a pointer sweeps the bar, one tap a turn, first to three */
const RF_GAME={st:null,
  css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk{background:#120c22}#rgfolk .mbox{gap:10px}#rgfolk canvas{display:block;width:100%;aspect-ratio:16/10;border:3px solid #6b4a32;background:#120c22;image-rendering:pixelated}
#rgfolk .fhud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;font-weight:700}#rgfolk .fhud span:last-child{text-align:right}#rgfolk .fpip{display:inline-flex;gap:3px;vertical-align:middle;margin:0 4px}#rgfolk .fpip i{width:12px;height:12px;background:#3a2f55;box-shadow:inset 0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}
#rgfolk .fbar{position:relative;height:34px;background:#2a1d3a;border:3px solid #6b4a32;overflow:hidden}#rgfolk .fbar u{position:absolute;top:0;bottom:0;background:#d99a1c;box-shadow:inset 0 0 0 3px #ffe08a;text-decoration:none}
#rgfolk .fbar b{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#fff;box-shadow:0 0 0 2px #120c22}#rgfolk .ftxt{min-height:3em;margin:0;text-align:center;display:grid;place-items:center}@media (min-width:900px) and (min-height:620px){#rgfolk .mbox{width:min(980px,94vw,calc((100dvh - 300px)*1.6))}}#rgfolk .fbig{width:100%;min-height:60px;font-size:20px;touch-action:manipulation}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgfolk");},
  open(r,id,done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgfolk";el.className="mgame";document.body.appendChild(el);}
    this.st={r,id,done,X:RF_FOLK[r],a:0,b:0,n:0,phase:"intro",txt:"",act:null};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0});this.turn();}else if(a==="end")this.close();};
    el.onpointerdown=e=>{if(e.target.closest("[data-hit]")){e.preventDefault();this.hit();}};},
  pips(n,c){return `<em class="fpip ${c}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</em>`;},
  zw(n){const S=this.st;return S.X.sea?Math.max(.17,.27-.025*n):S.X.blind?.25:Math.max(.2,.26-.015*n);},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.id],op=rfWho(G,S.X.dest).split(" ")[0];
    el.innerHTML=`<div class="mbox px"><h2>${esc(S.X.name)}</h2><div class="fhud"><span>${esc(f.name)}${this.pips(S.a,"a")}</span><small>先中 3 次获胜</small><span>${this.pips(S.b,"b")}${esc(op)}</span></div>
      <canvas id="rfcv" width="640" height="400" aria-label="${esc(S.X.name)}"></canvas>
      <div class="fbar" id="rfbar"><u id="rfz"></u><b id="rfm" style="left:0"></b></div>
      <p class="ftxt" id="rftxt" aria-live="polite">${esc(S.phase==="intro"?S.X.tip:S.txt)}</p>
      ${S.phase==="intro"?`<button class="btn primary fbig" data-rf="go">开始 ▸</button>`:S.phase==="end"?(S.a>=3?`<button class="btn primary fbig" data-rf="end">去领奖品 ▸</button>`:`<button class="btn primary fbig" data-rf="again">再来一次</button><button class="btn" data-rf="end">到此为止</button>`):`<button class="btn primary fbig" data-hit="1">出拳！</button>`}</div>`;
    this.zone();this.loop();},
  zone(){const S=this.st,z=document.getElementById("rfz");if(!z)return;const w=this.zw(S.n);if(S.z==null)S.z=.5-w/2;z.style.left=S.z*100+"%";z.style.width=w*100+"%";},
  /* where the pointer is: isan walks unevenly like the khaen, the sea rocks like a swing */
  pos(t){const S=this.st,per=(S.X.blind?2100:S.X.sea?1900:1750)-S.n*70,u=(t/per)%2,v=u<1?u:2-u;
    if(S.r==="isan")return Math.max(0,Math.min(1,v+.09*Math.sin(v*Math.PI*4)));if(S.X.sea)return .5-.5*Math.cos(u*Math.PI);return v;},
  turn(){const S=this.st;if(!S)return;S.phase="play";const w=this.zw(S.n);S.z=S.X.sea?.5-w/2:.18+Math.random()*(.64-w);S.t0=performance.now();S.act=null;S.txt=S.X.blind?"听椰叶的声音……":"等时机……";S.sweep=0;this.draw();},
  loop(){const S=this.st,k=S.lk=(S.lk||0)+1;const tk=()=>{if(this.st!==S||S.lk!==k)return;const now=performance.now();
      if(S.phase==="play"){const t=now-S.t0;S.m=this.pos(t);const m=document.getElementById("rfm");if(m){m.style.left=S.m*100+"%";const w=this.zw(S.n),near=S.X.blind&&S.m>S.z-.1&&S.m<S.z+w+.1;m.style.opacity=near?0:1;if(near!==S.near){S.near=near;const tx=document.getElementById("rftxt");if(tx&&S.X.blind){tx.textContent=near?"喀嚓……喀嚓……":"听椰叶的声音……";if(near&&AU.sfx)AU.sfx("ui");}}}
        if(t>9000){this.grade(false);return;}}
      this.paint(now);requestAnimationFrame(tk);};tk();},
  hit(){const S=this.st;if(!S||S.phase!=="play"||performance.now()-S.t0<180)return;const w=this.zw(S.n);this.grade(S.m>=S.z-.012&&S.m<=S.z+w+.012);},
  grade(ok){const S=this.st;S.n++;if(ok)S.a++;else S.b++;S.phase="show";S.act={ok,t:performance.now()};const L=ok?S.X.hit:S.X.miss;S.txt=L[((ok?S.a:S.b)-1)%L.length];AU.sfx&&AU.sfx(ok?"level":"miss");
    const m=document.getElementById("rfm");if(m)m.style.opacity=1;const t=document.getElementById("rftxt");if(t)t.textContent=S.txt;this.el().querySelectorAll(".fpip").forEach((p,i)=>[...p.children].forEach((c,j)=>c.classList.toggle("on",j<(i?S.b:S.a))));
    const b=this.el().querySelector("[data-hit]");if(b)b.disabled=true;
    S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=3||S.b>=3){S.phase="end";S.txt=S.a>=3?(S.X.sea?"扑通！萨米拉掉进水里了！":"赢了！"):(S.X.sea?"扑通！我们先掉下去了！":"这次输了，不过观众要求再来一次");this.draw();}else this.turn();},1350);},
  paint(now){const S=this.st,cv=document.getElementById("rfcv");if(!cv)return;const x=cv.getContext("2d"),W=640,H=400,X=S.X;x.imageSmoothingEnabled=false;const bg=img(X.bg);
    if(bg.complete&&bg.naturalWidth){const r=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*r,h=bg.naturalHeight*r;x.drawImage(bg,(W-w)/2,(H-h)/2,w,h);}else{x.fillStyle="#120c22";x.fillRect(0,0,W,H);}
    const me=sheetFor(G.F[S.id]),op=img(`rgp_${X.dest}_sheet.webp`),A=S.act,e=A?now-A.t:9999,fr=Math.floor(now/260)%4,end=S.phase==="end",win=S.a>=3;
    if(X.blind){for(let i=0;i<46;i++){const a=(i*83)%W,b=318+(i*37)%78;x.fillStyle=["#8a7a3a","#a8944a","#6f6230"][i%3];x.fillRect(a,b,44,6);x.fillStyle="#574d26";x.fillRect(a+6,b+6,30,2);}}
    let foot=372,h=250,ax=W*.36,bx=W*.64;
    if(X.sea){for(let y=300;y<H;y+=6){x.fillStyle=(y/6)%2?"#2f6fa8":"#3a82bd";x.fillRect(0,y,W,6);}for(let i=0;i<14;i++){x.fillStyle="#bfe6ff";x.fillRect((i*97+now/40)%W,312+(i*29)%80,26,3);}foot=338;ax=W*.33;bx=W*.67;}
    const rock=X.sea?Math.sin(now/420)*.03:0;let ra=ROW.guard,ca=fr,rb=ROW.guard,cb=fr,da=0,db=0,ta=0,tb=0,ya=0,yb=0;
    if(A&&e<1100&&!end){if(A.ok){ra=ROW.punch;ca=e<140?1:e<700?2:3;db=e>140?Math.min(26,(e-140)/6):0;tb=X.sea&&e>140?.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}else{rb=ROW.punch;cb=e<140?1:e<700?2:3;da=e>140?-Math.min(26,(e-140)/6):0;ta=X.sea&&e>140?-.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}}
    if(end){if(win){ra=ROW.win;rb=ROW.idle;}else{rb=ROW.win;ra=ROW.idle;}if(X.sea){if(win)yb=400;else ya=400;}}
    if(rfDance(S)&&!A){da+=Math.sin(now/500)*10;db-=Math.sin(now/500+1)*10;}
    const who=(sh,row,col,cx,flip,tilt,dy,bob)=>{x.save();x.translate(cx,foot+dy);x.rotate(tilt+rock);drawFrame(x,sh,row,col,0,0,h,flip);if(X.blind&&!end&&row!==ROW.win){const s=h/128,k=flip?-1:1;x.fillStyle="#c8283c";x.fillRect(k>0?-20*s:-24*s,-(120.3-42)*s,44*s,11*s);x.fillStyle="#8a1a2a";x.fillRect(k>0?-20*s:-24*s,-(120.3-51)*s,44*s,2*s);}x.restore();};
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#3a2412";x.fillRect(-W*.46,-13,W*.92,26);x.restore();}
    who(me,ra,ca,ax+da,false,ta,ya);who(op,rb,cb,bx+db,true,tb,yb);
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#8a5a30";x.fillRect(-W*.46,-9,W*.92,18);x.fillStyle="#c48a50";x.fillRect(-W*.46,-9,W*.92,5);x.fillStyle="#5e3a1c";for(let i=0;i<9;i++)x.fillRect(-W*.44+i*66,3,30,3);x.restore();
      if(end){const cx=win?bx:ax,q=Math.min(1,(now-(A?A.t:now)-1350)/500);x.fillStyle="#e8f7ff";for(let i=0;i<14;i++){const a=i/14*Math.PI;x.fillRect(cx+Math.cos(a)*90*Math.max(.3,q)-5,350-Math.sin(a)*70*Math.max(.3,q),10,10);}}}
    if(A&&!end&&e>120)pfxDraw(x,"crit-hit",A.ok?bx+db-40:ax+da+40,foot-h*.5,e-120,1.5,!A.ok);
    if(A&&!end&&e>120&&e<420){const cx=(A.ok?bx+db-40:ax+da+40);x.fillStyle="#fff3b0";for(let i=0;i<8;i++){const a=i/8*Math.PI*2,q=18+(e-120)/7;x.fillRect(cx+Math.cos(a)*q-5,foot-h*.5+Math.sin(a)*q-5,10,10);}}},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done(S.a>=3);}}};
const rfDance=S=>S.r==="isan";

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
