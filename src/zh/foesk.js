/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["断灯柱踢","kick"]],jl2:[["掀赌桌膝","knee"],["收牌格挡"]],jl3:[["全押拳","punch"],["庄家扑克脸"]],
 ep_n1:[["庄家通吃拳","punch"]],ep_n2:[["黑皮衣拳","punch"]],ep_n3:[["清账膝","knee"],["袖里藏牌"]],ep_n4:[["窑炉肘","elbow"],["鸡公碗格挡"]],
 ep_n5:[["双倍酬劳拳","punch"],["雇佣拳手护体"]],ep_n6:[["神龙清盘拳","punch"],["再赌一把"]],
 wn1:[["摩天轮拳","punch"]],wn2:[["白酒拳","punch"],["晃而不倒"]],wn3:[["花斑虎扑膝","knee"],["三届虎皮"]],
 ep_i1:[["急招报名拳","punch"]],ep_i2:[["教练哨子踢","kick"]],ep_i3:[["巨蛇缠腰膝","knee"],["那伽之鳞"]],ep_i4:[["卖身合同拳","punch"],["合同小字"]],
 ru1:[["酒吧门口拳","punch"]],ru2:[["熊抱膝","knee"],["熊毛大衣"]],ru3:[["白熊掌","punch"],["冬日熊皮"]],
 ep_s1:[["西伯利亚寒风拳","punch"]],ep_s2:[["船尾浪膝","knee"]],ep_s3:[["暴风雪拳","punch"],["零下冷血"]],ep_s3b:[["冰锤拳","punch"],["雪墙"]],
 ep_s4:[["白熊冬眠苏醒","punch"],["双层熊毛"]],
 ss1:[["荧光棒乱拳","punch"]],ss2:[["长焦镜头踢","kick"]],ss3:[["前排门票肘","elbow"],["饭圈人墙"]],
 ep_c1:[["剪辑视频踢","kick"]],ep_c2:[["荧光棒连拳","punch"]],ep_c3:[["饭圈封杀肘","elbow"],["全部拉黑"]],ep_c4:[["小号肘击","elbow"],["设为私密"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("金龙手下","jl_man");put("那伽工作人员","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};

/* v1.91.618 (Man, 31 Dec: "are the lines after a fight varied and right for each part?"): all 31 of them shouted the helmet gang's lines ("who pays for my helmet!"). Each gang now speaks of its own trade, the ones with a job of their own and the five bosses have lines nobody else says */
const FOE_BUB={
 jl:{win:["庄家通吃！这一把你们拳馆输光了","还要下注吗？还是空着手回家","早说了别坐这张桌子","比发牌还简单"],lose:["手上牌明明这么好，怎么会输！","龙哥肯定要扣我工资了…","我的皮衣破了！分期还没还完呢！","我全押了…一点都不剩"],draw:["平局…庄家最讨厌这个词"]},
 ep_n4:{win:["工厂关门了，回去吧","碎了的碗都算你的"],lose:["就这点夜班费…挨这顿打不划算","进就进吧！别踩到碗就行"]},
 ep_n5:{win:["双倍工钱，就得双倍力气","活干完了，记得转账"],lose:["工钱都不够看医生了…","这一场该收三倍的，怎么没人先告诉我"]},
 jl3:{win:["哈！明天准备好笔，签字卖地吧","这张桌子我坐庄，你赢不了的","我的西装都还没皱呢"],lose:["还没完！我只是输了一把！","这套西装比你们拳馆还贵！…哎哟","谁换了我的牌！我不可能输！"]},
 ep_n6:{win:["看见没，我的手气回来了","上次是我让着你们，这次我全讨回来了"],lose:["大老板…我已经尽力了","再来一把！就一把！…不行吗","输了两回…新西装一点用都没有"]},
 fair:{win:["今晚庙会最大的娃娃归我了！","回去玩射气球吧！","虎哥你在看吗！我赢了！"],lose:["哎哟…脑子里有摩天轮在转","这件背心可是我妈买的！","虎哥！这家拳馆可不只是表演啊！","先退到车上！皮卡钥匙在谁那儿！"],draw:["平局？那去射击摊上分胜负"]},
 wn2:{win:["一杯就赢了…嗝","我看见两个你，就两个都打了"],lose:["嗝…是地板歪了","我的杯子呢…我的杯子在哪儿"]},
 wn3:{win:["是三届冠军，不是三场！","女人打拳只是表演！…累死我了"],lose:["女人打拳只是表演…谁说的，我吗？","三届冠军…今年先跳过吧","酒醒了…比醉的时候还疼"]},
 naka:{win:["那伽联赛可不是闹着玩的","有兴趣转会吗？申请表就在我包里","已写进报告：这家拳馆未达标准"],lose:["…我的申请表全被吹走了","报告里得写输了…头儿非骂死我不可","我是来找好苗子的，没想到好成这样","你们拳馆…怎么会漏在我们名单之外"],draw:["报告里没有填平局的格子啊"]},
 ep_i2:{win:["我哨子都还没吹呢","我们馆的孩子每天练得比这还狠"],lose:["我的哨子碎了…","我一直都是命令孩子…从没自己上过场"]},
 ep_i3:{win:["蛇缠上了就不会松开","那伽按场付钱，谢谢你来给我打"],lose:["连那伽之鳞也挡不住…","合同里可没说会碰上这样的人"]},
 ep_i4:{win:["每个人都有价码，你们拳馆也有","下次上台前，请先把小字看完"],lose:["…合同哪一条写着我可以输","我只是照公司吩咐做事…别拍我","这事绝不能让总部知道"]},
 wb:{win:["酒吧打烊了，回去","熊醒了，你们该跑了","这扇门，拳馆的人不许进"],lose:["…海风比我想的还大","鲍里斯不雇输家…","守了十年门，从来没人闯过去","够了…我给你开门就是"],draw:["…平局。去喝点热的吧"]},
 ep_s1:{win:["按时交钱，就不用挨打","记下了：诗里猜拳馆，欠款"],lose:["…这个月不收也行","我的账本掉水里了…"]},
 ep_s2:{win:["上了我的船，就得晕成这样","我整天站在快艇上，这点力道倒不了"],lose:["…我是晕陆地，不是输了","谁把我的引擎关了…"]},
 ru2:{win:["右手就够了，用不着鲍里斯出马","抱一下就喘不过气了"],lose:["…鲍里斯看见了吗？别说看见了","鲍里斯的右手…抬不起来了"]},
 ep_s3:{win:["我回来了，暴风雨也回来了","上次我留了手"],lose:["又输了…比西伯利亚还冷","告诉鲍里斯…我撑了很久"]},
 ep_s3b:{win:["我是新来的，但不是来玩的","这位子我才刚坐上，不会还的"],lose:["…上班第一天就输了","怪不得这个位子空着…"]},
 ru3:{win:["…结束了，去收钱","熊不追人，只是等","别再浪费我的时间"],lose:["…从来没有人打倒过我","闭嘴，别让酒吧里的人知道"]},
 ep_s4:{win:["暴风雨是我的，码头也是","…冬眠结束了"],lose:["…风向变了","白熊…不该到温暖的海里来","…我没有退，只是站不住了"]},
 ss:{win:["艾丽西亚看见了吗！我们能保护你！","我们的荧光棒可不是玩具","拳馆别来抢我们本命！"],lose:["荧光棒断了…还是限量版的","把这视频删了！绝对不许发！","要是被别家粉丝知道，丢脸死了","通宵排队都没这么累…"],draw:["平局？要不去群里投票？"]},
 ss2:{win:["连倒下的瞬间都拍到了，超清楚","这镜头连后台都看得见哦"],lose:["我的镜头！还有十八期没还呢！","照片全糊了…我的脸也糊了"]},
 ep_c1:{win:["等我剪一剪，让它看起来更惨","这视频肯定破百万"],lose:["这条不要！重拍！","都不用剪…真的输了"]},
 ep_c3:{win:["拉黑，然后踢出群","饭圈规矩第一条：别挡我们的路"],lose:["群里安静了…没有一个人安慰我","我申请辞去副会长…"]},
 ss3:{win:["我以前打过业余拳，忘了说了","跟了三年，我从没让过谁"],lose:["不可能…她应该选我们的","别拉黑我！什么都行，就是别拉黑！","我的眼镜…谁看见我的眼镜了？"]},
 ep_c4:{win:["封了这个号，我还有新号","都设成私密了，谁也找不到我"],lose:["三年了…我一次都没问过她想要什么","已经没有账号可开了…"]}};
const FOE_GRP={jl:/^(jl|ep_n)/,fair:/^wn/,naka:/^ep_i/,wb:/^(ru|ep_s)/,ss:/^(ss|ep_c)/};
/* the last three lines of each champion are kept in the save, so a three-bout series never hears the same one twice; the foes only avoid the one just said */
{const _p=postBubble,last={},CH=["baibua","tabtim","alicia","chaba"],pick=(L,seed,used)=>{const free=L.map((_,i)=>i).filter(i=>!used.includes(i)),P=free.length?free:L.map((_,i)=>i);return P[Math.abs(seed|0)%P.length];};
 postBubble=function(op,res,seed,me){const say=t=>t.replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op&&op.grp==="gang"&&FOE_SK[op.kind]){const k=op.kind,g=Object.keys(FOE_GRP).find(x=>FOE_GRP[x].test(k)),L=(FOE_BUB[k]||{})[res]||(FOE_BUB[g]||{})[res];if(L){const id=(FOE_BUB[k]&&FOE_BUB[k][res]?k:g)+res,i=pick(L,seed,[last[id]]);last[id]=i;return say(L[i]);}}
  if(op&&CH.includes(op.id)&&op.camp!=="player"&&res!=="draw"&&typeof G!=="undefined"&&G&&G.region){const L=POST_BUBBLE[op.id][res],S=G.region.bub=G.region.bub||{},k=op.id+"_"+res,u=S[k]=S[k]||[],i=pick(L,seed,u.slice(-3));u.push(i);if(u.length>3)u.shift();return say(L[i]);}
  return _p.apply(this,arguments);};}
