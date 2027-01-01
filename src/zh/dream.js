/* ================= Grandpa Chai's dream stairs (Man, 31 Dec 2026: "take everybody, then choose who boxes; 50 floors, bosses from Grandpa's memory, other fighters in between, start over every month";
   "make it fun and pretty; stars between the floors, by how well it went") =================
   Fifty rings on one winding stair, five times of Grandpa's life, ten rings each. The whole camp runs up together (the picture is src/stair.js); the player picks who boxes on each ring.
   - Health carries from ring to ring; the end of each time gives it all back. A girl who loses falls asleep. Resting gives everything back at any moment, for the price of the newest lesson.
   - Losing never sends anybody down. A new REAL month (Thai time) starts the stairs again with another order of opponents, the same for every camp.
   - Three stars a ring: won, three quarters of her health left, knocked out. They lie on the steps up to the next ring and open the chests of the month.
   - Grandpa gives one lesson of three every five rings. Outfits, titles and Grandpa's stories stay for good.
   - Strength per ring is fixed; it does not follow the player's team (Man's rule).
   State: G.dstair (G.dream belongs to the girls' own dream funds and to the hidden 12-floor version of 17 Dec, which is not read any more). */
const DR_SCHOOL={
 temple:{n:"庙会泰拳",d:"一般规则"},
 kad:{n:"缠绳泰拳",d:"所有武器都变强，但双方都容易累",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"猜也流",d:"防守坚固，攻击难打中",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"呵叻流",d:"大动作很重，但容易累",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"华富里流",d:"擅长闪躲，反击锐利",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"他绍流",d:"快速低扫腿",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"泰式兵器术",d:"距离远，我方的腿和膝难打中",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"相扑",d:"推到围绳边，双方的膝和肘都变强",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 judo:{n:"柔道",d:"近身抱摔，双方的膝和肘都更重",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 kendo:{n:"剑道",d:"距离远，我方的腿和膝难打中",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 capo:{n:"卡波耶拉",d:"动作难以捉摸，常常躲开",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"功夫",d:"快速的反击拳",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"拳击",d:"拳很重，双方的腿法都会变弱",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"空手道",d:"一击很重",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"黄金时代的大舞台",d:"高手，绝不折断的心",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"泰拳四流派",d:"每回合更换流派，防守坚固、反击锐利",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 mirror:{n:"心影·",d:"打法和本人一模一样",weak:null},
 chai:{n:"诗里猜流",d:"爷爷记得孙女所有的招式",foe:{prep:.03,ctr:.02},weak:null}};
/* the five times: background, boss, and the people one meets on the way (name, school, style, sprite, new colour of a red kit) */
const DR_N=50,DR_SEG=10;
const DR_CH=[
 {n:"爷爷年轻时的庙会泰拳",bg:"bg_dream_1.webp",boss:["蛮拳阿虎","kad","pressure","dr_tiger"],foes:[["木棒拳红姐","temple","power","npc1"],["踢椰子的姑娘","temple","footwork","npc3"],["北寺斗鸡","temple","pressure","rooster1"],["南寺斗鸡","temple","counter","rooster3"],["拉车水牛妈妈","temple","inside","bull1"],["寺后的梨伽花旦","temple","counter","npc4",290],["重手椰香小饼摊主","kad","power","npc5",130],["长鼓姑娘","temple","pressure","npc9"],["快腿寺童","kad","footwork","npc11"],["庙会水牛","kad","inside","bull2"]]},
 {n:"泰拳四流派",bg:"bg_dream_2.webp",boss:["四流派大宗师","all4","counter","dr_fourlines"],foes:[["猜也的佩师傅","chaiya","counter","rgp_surat"],["呵叻的欣师傅","korat","power","rgp_khonkaen"],["华富里的通师傅","lopburi","footwork","rgp_lopburi"],["他绍的皎师傅","thasao","pressure","rgp_uttaradit"],["铁壁猜亚弟子","chaiya","inside","rgp_chumphon"],["抡拳呵叻弟子","korat","pressure","rgp_ubon"],["滑溜华富里弟子","lopburi","counter","rgp_suphan"],["低扫他骚弟子","thasao","footwork","rgp_lampang"],["双肘猜亚弟子","chaiya","counter","rgp_nakhonsi"],["急性子呵叻弟子","korat","power","rgp_buriram"]]},
 {n:"异国武术",bg:"bg_dream_3.webp",boss:["全流派冠军","kad","power","dr_allstyle"],foes:[["醉拳大嫂","kungfu","counter","dr_drunk"],["黑带女武士","karate","power","dr_karate"],["巨型横纲水牛","sumo","inside","bull3"],["卡波耶拉宝拉","capo","footwork","dr_capo"],["拳击珍妮","boxing","pressure","dr_boxing"],["兵器术宗师","krabi","footwork","dr_krabi"],["扫腿阿妹","kungfu","footwork","dr_wushu"],["马尼拉斗鸡","boxing","pressure","rooster2"],["狂摔柔道妹","judo","inside","dr_judo"],["竹剑女侠","kendo","counter","dr_kendo"]]},
 {n:"黄金时代的大舞台",bg:"bg_dream_4.webp",boss:["大擂台之王","gold","counter","dr_king"],foes:[["飞膝女神","gold","inside","npc13"],["高扫腿女王","gold","footwork","npc7"],["切风左拳","gold","power","npc9"],["撼天反肘","gold","counter","npc6"],["钻石心母狮","gold","pressure","npc11"],["大擂台金鸡王","gold","counter","rooster5"],["主赛红尾黑鸡","gold","footwork","rooster4"],["主赛女王","gold","inside","npc8"],["擂台边的宠儿","gold","pressure","npc2"],["点到就跑的高手","gold","footwork","npc10",280]]},
 {n:"梦的顶端",bg:"bg_dream_5.webp",boss:["年轻时的阿猜","chai","pressure","dr_chai"],foes:[]}];
/* what a boss says while she waits on her ring */
const DR_BOSS_LINE={"蛮拳阿虎":"阿猜！上次让你跑了，今天换孙女替你来吗","四流派大宗师":"四方的泰拳全在我身上，选吧，看你想怎么输",
 "全流派冠军":"中国的拳、日本的腿、相扑的推，全都到齐了","大擂台之王":"小伙子猜只上过一次我的擂台。还记得谁赢了吗","年轻时的阿猜":"来啦，孩子。让爷爷看看，我们拳馆走到哪里了","年轻时的阿丹":"猜师傅的大弟子就在这儿！想见师傅，先过我这关！"};
/* strength per ring: a first-year camp gets stuck around ring 10, a fifth-year one around 35–40, the top is for those who can beat Ladda (checked with bots, tools/dream-bot.js) */
const DR_T=[[1,6.8],[5,9.8],[10,13.2],[15,15.4],[20,18],[30,23],[40,26.8],[49,28.8],[50,29.2]];
const drT=n=>{for(let i=1;i<DR_T.length;i++)if(n<=DR_T[i][0]){const [a,x]=DR_T[i-1],[b,y]=DR_T[i];return x+(y-x)*(n-a)/(b-a);}return DR_T[DR_T.length-1][1];};
/* Grandpa's lessons, one of three every five rings; they stay until the month ends or the camp takes a rest */
const DR_BOON={
 breath:{n:"深深吸一口气",d:"所有人立即恢复 35% 体力",ic:"s_breath",now:1},
 jab:{n:"第一拳就要打中",d:"拳击 +8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"踢到脖子的高度",d:"踢击 +10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"膝是爷爷的宝贝",d:"膝撞 +10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"肘要锋利",d:"肘击 +10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"先躲开再还手",d:"反击率 +3%",ic:"defense",fx:{ctr:.03}},
 heart:{n:"心不倒，身体就不会倒",d:"第一次输不会睡着，留 25% 体力",ic:"heart",one:1},
 calm:{n:"别着急",d:"疲劳累积减半",ic:"tape",one:1},
 rice:{n:"一大锅粥",d:"睡着的人全部醒来，体力 50%",ic:"p_bowl",now:1,need:(G,D)=>drTeam(G).some(f=>D.sl[f.id])},
 cheer:{n:"梦里的应援团",d:"赛前准备 +3%",ic:"p_mic",fx:{prep:.03}},
 short:{n:"速战速决",d:"一般楼层只打2回合",ic:"bell",one:1},
 school:{n:"同一流派",d:"派克制对手的人，全部攻击 +8%",ic:"g_book",one:1}};
const DR_CHEST=[[30,{coin:15}],[60,{dust:20}],[90,{coin:30}],[120,{dust:40}],[150,{coin:60}]];
const DR_MILE={20:{out:"ladder"},30:{title:"猜爷爷的孙辈"},40:{out:"ladgold"},50:{title:"梦中拳台的传人"}};
const DR_HP2=.75,DR_TRIES=3; /* a boss keeps her wounds while up to three of ours box her one after the other */
/* Man, 31 Dec 17:30: "a fun story; let us understand Grandpa Chai better, know him better". Ten chapters he tells himself, one every five rings, one line at a time,
   told against himself: every one holds something he was wrong about. They answer the scenes of src/chai.js from his side (canon: claude/character-bible-update-2026-12-30.md, part 1).
   who: p Grandpa · s Grandma Siri · otherwise the name. The last chapter asks the player a question */
const DR_WHO={p:"猜爷爷",s:"西丽奶奶",t:"阿虎",k:"校长",a:"全流派冠军",r:"拳台之王",d:"年轻时的阿丹",y:"年轻时的阿猜",n:"记者"};
const DR_TALE={
 5:{t:"借来的短裤",pic:1,L:[["p","爷爷第一次上擂台那晚才十六岁。不是想打，是人家缺人"],["p","短裤是跟邻居大哥借的，大了两号。一手护头，另一手还得提着裤腰"],["p","对手叫阿虎，壮得像口水缸。他看着爷爷的短裤就笑了"],["p","第三回合他不笑了，于是爷爷就倒了"],["p","醒来时，头边放着一碗粥。是谁放的……那时爷爷还不知道"]]},
 10:{t:"第一碗粥",pic:2,L:[["p","过了十年才知道，那碗粥就是阿虎放的"],["t","你躺着肚子叫得比钟还响，烦死我了"],["p","他说“先吃饭，再记仇”。结果爷爷一次都没来得及记仇"],["p","那天早上爷爷抱着一副旧拳套，坐上三等火车，想看看别处是怎么打拳的"],["p","走到哪儿都遇见饿肚子的人，他那句话爷爷用得比拳头还多"]]},
 15:{t:"篱笆外的长凳",pic:"fence",L:[["p","爷爷想把四派都学全，可没钱拜师，就趴在篱笆上看"],["p","他们在里面踢，爷爷在外面踢，踢断了人家三棵香蕉树"],["k","我第一天就看见了，所以每天都教得更大声一点"],["p","第五天，篱笆外多了一张长凳。谁都没说一句话"],["p","所以自己有了拳馆，爷爷从不装门闩，说不定有人趴在篱笆外"]]},
 20:{t:"十九包糯米饭",pic:"mango",L:[["p","二十岁那年，爷爷输到没钱吃饭。卖芒果糯米饭的姑娘递来一包"],["s","先欠着，赢了再来付"],["p","爷爷继续输，一欠欠了十九包，她每一包都在绳子上打个结"],["p","朋友问怎么不去别家吃，爷爷说别家不凶"],["p","第二年赢了。爷爷把她叫到擂台中央付账，付的是戒指"],["s","那剩下的十八包呢？"]]},
 25:{t:"钱在朋友肚子里",pic:3,L:[["p","有人出钱让爷爷出国打拳，一年好几趟，柔道、中国拳、西洋拳都碰过"],["p","打完大家嘴都一样破，就一起去吃饭了"],["p","东京队输了，连饭钱都没有，爷爷就用出场费请他们全队吃饭"],["p","拳头各说各的语言，可肚子叫的声音全世界都一样"],["p","回到家，奶奶问钱呢。爷爷说，在朋友肚子里"]]},
 30:{t:"雪花球",pic:"home",L:[["p","那趟剩下的钱只够买一件礼物，一个雪花球"],["s","米从星期二就没了"],["p","爷爷这才发现她脖子上没了项链，已经当掉给孩子买米了"],["p","她一句都没骂，摇了摇雪花球说：“挺好看，不能吃”"],["p","爷爷帮遍了全世界，唯独没帮到自己家的那个星期二"]]},
 35:{t:"另一把扫帚",pic:"broom",L:[["p","拳馆出名那会儿，有记者来问老板在不在。爷爷正穿着破衫扫院子"],["p","爷爷说不在，然后递给他另一把扫帚"],["n","我扫了半个院子，才知道自己在跟谁说话"],["p","他问奖杯都去哪了。爷爷说在孩子们的妈妈家，谁洗短裤就该谁摆"],["p","他写报道说爷爷谦虚……其实是懒得擦奖杯"]]},
 40:{t:"一生一次的大舞台",pic:4,L:[["p","爷爷只上过一次曼谷的大擂台，灯亮得看不见观众"],["p","打满五回合，裁判举起了对方的手。爷爷在台上多站了一会儿"],["p","不是难过，爷爷在听。最高那排有个卖糯米饭的，一个人喊着爷爷的名字"],["p","那笔出场费是唯一没来得及分掉的，因为奶奶先抢走了"],["s","河边的地我买下了。去割草吧"],["p","那块地，就是今天的诗里猜拳馆"]]},
 45:{t:"阿丹的第一步",pic:"steps",L:[["p","阿丹总爱说，爷爷一个人挡住了一整伙贼人"],["p","他从不提爷爷腿抖得油灯直晃，贼人还以为有好多盏灯"],["p","医生说他的腿没法像从前那样用了。爷爷举起脚靶：“那就换个用法”"],["p","第一脚他摔了，爷爷也摔了，笑到奶奶都出来看"],["d","我问怎么报答，师傅说“先吃饭”"],["p","他吃了四十年，到现在还没吃饱"]]},
 50:{t:"爷爷忘了问的人",pic:5,L:[["p","爷爷问遍了全世界的人，吃饭了没有"],["p","可是有一个人，爷爷从没问过他想不想打拳"],["p","十一场赢了九场。爷爷太骄傲，竟没看出他一场都不喜欢"],["p","就是你爸爸"],["p","这次爷爷要问对人……你真的想经营这座拳馆吗",[["想","那爷爷就能睡个好觉了"],["还不知道","很好。爷爷自己也是四十岁才答得上来，慢慢想"]]],["p","不管你怎么回答……先吃饭，孩子"]]}};
const DR_TALES=Object.keys(DR_TALE).map(Number);
const drTalePic=q=>`dream_story_${q}.webp`;
/* the first time somebody of Grandpa's past stands in the way, the two of them talk over our heads (once for good) */
const DR_TALK={
 open:[["p","哟，来啦孩子。先脱鞋，楼梯刚扫过"],["p","这上面有五十层，每一层都是爷爷遇见过的人"],["p","有人把爷爷打倒，有人请爷爷吃饭，还有人一个晚上两样都干了"],["p","带孩子们上去打个招呼。用拳头打，那才最有礼貌"]],
 dr_tiger:[["t","阿猜！那条短裤还给人家没有！"],["p","还了……就是破了点"],["t","今天派孙辈来替你？好！上回我还没笑够呢"],["p","小心他的右拳，孩子。那滋味爷爷到现在还记得"]],
 dr_fourlines:[["k","四方的泰拳全在我身上，选吧，看你想怎么输"],["p","师傅，我还欠您三棵香蕉树的钱"],["k","都记在账上了，让你孙子孙女替你还"]],
 dr_allstyle:[["a","中国拳、日本腿、相扑推，全套奉上！"],["p","这小子拜过九个门派。有哪一家毕业了吗"],["a","……还在读"]],
 dr_king:[["r","阿猜只上过一次我的擂台。还记得是谁赢了吗"],["p","记得。那晚的出场费买下了河边一块地。你那条腰带又买到了什么？"],["r","…"],["p","看到没，孩子。输对了晚上，就能换来一整座拳馆"]],
 dr_daeng:[["d","猜师傅的大弟子就在这儿！想见师傅，先过我这关！"],["p","阿丹，膝盖好了吗"],["d","梦里不疼，师傅！"]],
 dr_chai:[["y","来了啊。让我看看，咱们拳馆走到多远了"],["p","那是爷爷自己，还没人教我收着力的时候"],["y","正因为是自家孩子，才更要动真格"],["p","孩子……爷爷先说声对不起"]]};
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"这一拳……不就是爷爷教的吗",ploy:"你就是爷爷寄过信的那孩子吧……终于来了",mali:"防守这么稳，是猜也流吧",
 baibua:"这一肘……跟爷爷在芒府拳台上对打过的兰纳流一模一样",tabtim:"用长腿保持距离……爷爷当年也被这招踢得满腿青紫",
 alicia:"重拳加内围……正宗的华富里流，爷爷还记得呢",chaba:"边躲边攻，停不下来……这是南部的海风。爷爷在那儿连续三晚上过台"};
const DR_CHAI_DEF="这招是阿丹那小子教的吧";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["醒来吧，孩子，鸡叫了","那年夏天你把卡蒂弄进水沟的时候，爷爷笑了一整晚","拳馆的账要好好记啊，爷爷一次都没记好过","早饭也要吃，孩子，别忙着工作就忘了","阿丹那小子还是那么倔吗？帮爷爷看看他的膝盖","这间拳馆已经不是爷爷的了，是你的",
 "体育馆屋顶左边角落会漏雨，爷爷没来得及修","阿丹姨的椰香饼还是那么好吃吗","告诉卡蒂，爷爷一次都没后悔过把她接回家",
 "爷爷以前大赛前也睡不着，没什么好害羞的","架子上的旧拳套，可以丢了……不，先别丢","晚安，孩子。今晚只是来看看你",
 "别告诉阿丹，爷爷讲了油灯的事","那四十副拳套啊……爷爷还是有一点点心疼那辆车","奶奶让我问，剩下的十八包谁来付"];


/* ---------- the state ---------- */
const drMonth=()=>{const d=hnTh();return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0");};
const drDays=()=>{const d=hnTh();return Math.max(1,Math.ceil((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-d.getTime())/864e5));};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function drS(G){const D=G.dstair=G.dstair||{best:0,paid:{},story:{},titles:[]},k=drMonth();
  if(D.k!==k){D.was=D.k&&D.fl?{fl:D.fl,st:drStars(D)}:null;Object.assign(D,{k,fl:0,st:{},hp:{},sta:{},sl:{},hu:{},bo:[],pick:null,hurt:null,ch:{},nb:0});}
  return D;}
const drStars=D=>Object.values(D.st||{}).reduce((n,s)=>n+s,0);
function drTeam(G){return ladRoster().filter(f=>f.canon||f.id==="prod_B").sort((a,b)=>ovr(b.a)-ovr(a.a));}
const drAwake=(G,D)=>drTeam(G).filter(f=>!D.sl[f.id]);
const drHp=(D,id)=>D.hp[id]==null?1:D.hp[id];
const drPart=n=>Math.min(DR_CH.length-1,Math.floor((Math.max(1,n)-1)/DR_SEG));
/* one ring; the order of the month is the same for every camp */
function drFloor(G,n){const D=drS(G),seed=[...D.k].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),ch=drPart(n),C=DR_CH[ch],i=(n-1)%DR_SEG,boss=i===DR_SEG-1;let f;
  if(boss)f=C.boss;
  else if(ch<4){const r=drRng(seed+ch*977),L=C.foes.slice();for(let q=L.length-1;q>0;q--){const w=Math.floor(r()*(q+1));[L[q],L[w]]=[L[w],L[q]];}f=L[i];}
  else if(i<4){const B=DR_CH[i].boss;f=[B[0]+"（再战）",B[1],B[2],B[3]];}
  else if(i===4)f=["年轻时的阿丹","gold","pressure","dr_daeng"];
  else{const L=CANON_IDS.filter(id=>["kati","mali","rin","ploy","fah"].includes(id)&&G.F[id]),r=drRng(seed+4e3),q=Math.floor(r()*L.length),id=L[(q+i)%L.length]||"kati";f=["心影·"+(G.F[id]||{name:"卡蒂"}).name,"mirror",G.F[id]?fightStyle(G.F[id]):"counter",id,null,1];}
  return {n,ch,boss,name:f[0],sch:f[1],sty:f[2],spr:f[3],hue:f[4],shade:f[5],t:+(drT(n)+(!boss&&i===4?.4:0)).toFixed(2),seed:(seed+n*7919)>>>0,ro:boss?5:3};}
const drCur=G=>{const D=drS(G);return UI.drRe&&UI.drRe<=D.fl?UI.drRe:Math.min(DR_N,D.fl+1);};
const drRo=(D,fl)=>fl.boss?5:D.bo.includes("short")?2:3;
/* a shadow of one of the girls: her own sheet, painted over with the night */
function drShade(id){const k="drsh_"+id+"_sheet.webp";if(IMGS[k])return "drsh_"+id;const s=img(spriteFile(id+"_sheet"));if(!s.complete||!s.naturalWidth)return id;
  const c=document.createElement("canvas");c.width=s.naturalWidth;c.height=s.naturalHeight;const x=c.getContext("2d");x.drawImage(s,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(30,12,66,.72)";x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="lighter";x.globalAlpha=.16;x.drawImage(s,0,0);IMGS[k]=c;return "drsh_"+id;}
/* who has a painted face: the people of Grandpa's memory, and the shadows (the girl herself, darkened) */
const DR_POR={dr_tiger:1,dr_fourlines:1,dr_allstyle:1,dr_king:1,dr_chai:1,dr_daeng:1};
const drFacePic=fl=>fl.shade?fl.spr+"_angry":DR_POR[fl.spr]?"npc_"+fl.spr:"";
const drFace=fl=>{const k=drFacePic(fl);return k?`<img class="dfa${fl.shade?" shd":""}" src="${ASSET}${k}_face.webp" alt="" onerror="this.remove()">`:"";};
function drFoe(G,D,fl,last){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;if(fl.sch==="chai"&&last&&G.F[last])sty=fightStyle(G.F[last]); /* Young Chai boxes in the style of the girl we send */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const id="q_lad_dream",o=baseFighter(id,{name:fl.name,full:fl.name,div:"X",camp:"quest",color:fl.sch==="chai"?"#c8a24a":fl.shade?"#6a4bd0":"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  o.sprite=fl.shade?drShade(fl.spr):fl.spr;if(fl.hue!=null)o.tintHue=fl.hue;
  o.fstyle=sty;o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;o.facePic=drFacePic(fl);o.lvl=powLv(o);G.F[id]=o;return id;}
function drFx(D,f,fl){const fx={dmg:{},hit:{}},S=DR_SCHOOL[fl.sch];for(const k of D.bo){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  if(D.bo.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* each school is a ring rule of the fight engine (the hook of the old tower) */
for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
TIER.dream={name:"猜爷爷的梦之阶",win:0,lose:0,rep:0,off:1};

/* ---------- one bout ---------- */
const drStarOf=(win,hp,ko)=>win?1+(hp>=DR_HP2?1:0)+(ko?1:0):0;
/* the bout itself: fills in the state and says what happened; it draws nothing */
function drSettle(G,n,id,F){const D=drS(G),fl=drFloor(G,n),win=ladWin(F)==="A",hp=win?Math.max(.05,ladHp(F,"A")):0,ko=win&&ladKO(F),st=drStarOf(win,hp,ko),E={n,id,win,ko,hp,st,got:[],cards:[],spr:fl.spr};
  D.nb=(D.nb||0)+1;D.sta[id]=Math.min(40,(D.sta[id]||0)+(D.bo.includes("calm")?3:6));
  if(win){D.hp[id]=hp;D.hurt=null;const was=D.st[n]||0,t0=drStars(D);if(st>was)D.st[n]=st;E.was=was;const t1=drStars(D);
    if(n===D.fl+1){D.fl=n;E.up=1;const c=4+2*fl.ch+(fl.boss?20:0);
      if(!D.paid[n]){D.paid[n]=1;shopGain(G,"tower",c);E.got.push(["sp_coin",c]);if(fl.boss){const u=10+5*fl.ch;G.dust=(G.dust||0)+u;E.got.push(["sp_dust",u]);}}
      if(n>(D.best||0)){D.best=n;const M=DR_MILE[n];if(M){if(M.out)E.cards.push({t:"out",k:M.out});if(M.title&&!(D.titles||[]).includes(M.title)){(D.titles=D.titles||[]).push(M.title);if(!G.ptitle)G.ptitle=M.title;E.cards.push({t:"title",v:M.title});}}}
      if(fl.boss){E.boss=1;D.hp={};D.sta={};D.sl={};D.hu={};for(const f of drTeam(G))f.morale=Math.min(100,(f.morale||70)+2);}
      if(DR_TALE[n]&&!D.story["f"+n]){D.story["f"+n]=1;E.cards.unshift({t:"story",n});}
      if(n%5===0&&n<DR_N)D.pick=drDeal(G,D,n);}
    for(const [q,g] of DR_CHEST)if(t0<q&&t1>=q&&!D.ch[q]){D.ch[q]=1;if(g.coin){shopGain(G,"tower",g.coin);E.got.push(["sp_coin",g.coin,"chest"]);}if(g.dust){G.dust=(G.dust||0)+g.dust;E.got.push(["sp_dust",g.dust,"chest"]);}}}
  else{const left=F?Math.max(.05,ladHp(F,"B")):1;
    if(D.bo.includes("heart")&&!D.hu[id]){D.hu[id]=1;D.hp[id]=.25;E.held=1;}else{D.hp[id]=0;D.sl[id]=1;}
    if(fl.boss){const H=D.hurt&&D.hurt.n===n?D.hurt:{n,k:0};H.k++;H.hp=left;D.hurt=H.k>=DR_TRIES?null:H;if(!D.hurt)E.fresh=1;}
    if(!drAwake(G,D).length)E.out=1;}
  if(E.cards.length)D.show=(D.show||[]).concat(E.cards); /* kept in the save: closing the window or the game during the run does not lose them */
  if(typeof popT==="function")popT("dream_bout",{feat:"dream",floor:n,part:fl.ch+1,boss:!!fl.boss,school:fl.sch,win,stars:st,style:G.F[id]?fightStyle(G.F[id]):null,ovr:G.F[id]?+ovr(G.F[id].a).toFixed(1):null,hp_left:Math.round(hp*100),quick:!!UI.drRunning,again:!E.up&&win,lessons:D.bo.length});
  return E;}
function drFight(G,n,id,live,cb){const D=drS(G),k0=D.k,f=G.F[id],fl=drFloor(G,n);ladClean(G);const foe=drFoe(G,D,fl,id);f.__ladHp=drHp(D,id);f.__ladSta=Math.round(D.sta[id]||0);f.__ladFx=drFx(D,f,fl);if(fl.boss&&D.hurt&&D.hurt.n===n)G.F[foe].__ladHp=D.hurt.hp;
  LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;const end=F=>{LAD_RULE=null;LAD_BG=null;let E=null;try{if(drS(G).k===k0)E=drSettle(G,n,id,F);/* the real month turned during the bout: that stair is gone */else{UI.drRe=null;D.was=null;toast("新的一月，新的阶梯！");}}finally{ladClean(G);}cb(E);};
  try{ladBout(id,foe,drRo(D,fl),!!live,"dream",end);}catch(e){console.error("dream",e);LAD_RULE=null;LAD_BG=null;ladClean(G);cb(null);}}
/* how strong one of ours really is: her stats, and from the second year the edge her skills give (the same measure the bout offers use). It takes a while to work out,
   so a girl nobody has measured yet counts by her stats until the small steps below are through */
const drPow=(G,f)=>ovr(f.a)+(f.vet||0)+((G.season||1)>=2&&_edge[f.id]?_edge[f.id].v:0);
function drWarm(G){if((G.season||1)<2||UI.drWarm)return;const L=drTeam(G).filter(f=>!_edge[f.id]);if(!L.length)return;UI.drWarm=1;let g=null,ch=0;const go=()=>{const t=performance.now();while(performance.now()-t<7){if(!g){const f=L.shift();if(!f||!UI.modal||UI.modal.type!=="dream"){UI.drWarm=0;if(ch&&UI.modal&&UI.modal.type==="dream"&&!UI.drEvs)render();return;}g=edgeRun(f);ch=1;}if(g.next().done)g=null;}setTimeout(go,16);};setTimeout(go,900);}
/* what that means for the player */
const drTag=d=>d<-1?["轻松","easy"]:d<1.5?["势均力敌",""]:d<3.5?["困难","hard"]:["非常难","hard"];
/* who to send when nobody is chosen: whoever has the best mix of strength, health and the right style */
function drScore(G,D,fl,f){const S=DR_SCHOOL[fl.sch]||{};return drPow(G,f)+(S.weak&&fightStyle(f)===S.weak?1:0)-(1-drHp(D,f.id))*7-(D.sta[f.id]||0)*.04;}
const drBest=(G,D,fl)=>drAwake(G,D).sort((a,b)=>drScore(G,D,fl,b)-drScore(G,D,fl,a))[0]||null;
const drSel=(G,D,fl)=>{const s=UI.drSel&&G.F[UI.drSel];return s&&s.camp==="player"&&!D.sl[s.id]&&drTeam(G).some(f=>f.id===s.id)?s:drBest(G,D,fl);};
function drGo(G,live){const D=drS(G);if(UI.drBusy||D.pick)return;const n=drCur(G),fl=drFloor(G,n),f=drSel(G,D,fl);if(!f)return;UI.drBusy=1;
  const go=()=>{if(live)UI.modal=null;
  drFight(G,n,f.id,live,E=>{UI.drBusy=0;save();UI.modal={type:"dream"};if(E)drShow(E);render();});};
  const B=live&&typeof DMV!=="undefined"&&DMV[fl.spr];if(B){dmWarm(fl.spr);dmPlay(fl.spr,B.m[B.m.length-1],{intro:1,T:1750,sub:`楼层 ${n}`,title:fl.name,say:fl.sch==="chai"?DR_CHAI_LINE[f.id]||DR_CHAI_DEF:fl.boss?DR_BOSS_LINE[fl.name]||"":""},go);}else go();}
/* rings far below the team are run through, up to the next lesson */
const DR_EASY=2;
function drCanRun(G,D){if(D.pick||UI.drRe||D.fl>=DR_N)return false;const f=drBest(G,D,drFloor(G,D.fl+1));return !!f&&drHp(D,f.id)>=.45&&drPow(G,f)>=drFloor(G,D.fl+1).t+DR_EASY;}
function drRun(G){const D=drS(G);if(UI.drBusy||!drCanRun(G,D))return;const L=[];UI.drRunning=1;let g=0;
  while(!D.pick&&D.fl<DR_N&&g++<DR_SEG&&drCanRun(G,D)){const n=D.fl+1,f=drBest(G,D,drFloor(G,n));let E=null;drFight(G,n,f.id,false,x=>{E=x;});if(!E)break;L.push(E);if(!E.win)break;}
  UI.drRunning=0;if(typeof popT==="function")popT("dream_quick",{feat:"dream",from:L.length?L[0].n:null,to:D.fl,n:L.length});save();if(L.length)drShow(L);render();}
function drRest(G){const D=drS(G),lost=D.bo.pop()||null;D.hp={};D.sta={};D.sl={};D.hu={};D.hurt=null;if(typeof popT==="function")popT("dream_rest",{feat:"dream",floor:D.fl+1,lost});save();return lost;}
/* ---------- lessons ---------- */
function drDeal(G,D,n){const r=drRng((drFloor(G,n).seed^((G.seed||1)*2654435761))>>>0),K=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(G,D))return false;if(k==="breath"&&n%DR_SEG===0)return false;return !b.one||!D.bo.includes(k);}),o=[];while(o.length<3&&K.length)o.push(K.splice(Math.floor(r()*K.length),1)[0]);return o;}
function drTake(G,k){const D=drS(G);if(!D.pick||!D.pick.includes(k))return;if(k==="breath")for(const f of drTeam(G)){if(!D.sl[f.id])D.hp[f.id]=Math.min(1,drHp(D,f.id)+.35);}
  else if(k==="rice"){for(const id in D.sl)if(D.sl[id]){D.sl[id]=0;D.hp[id]=.5;D.sta[id]=0;}}
  else D.bo.push(k);D.pick=null;if(typeof popT==="function")popT("dream_boon",{feat:"dream",boon:k,floor:D.fl});try{AU.sfx("whup");}catch(e){}save();render();}

/* ---------- the window: the stair fills it, one small panel lies on it ---------- */
const drPic=(k,c)=>`<i class="dpi${c?" "+c:""}">${PIC(k)}</i>`;
/* cards that come after the run: a story of Grandpa's, an outfit, a title */
const drWait=G=>{const D=drS(G);if(D.show){D.show=D.show.filter(c=>c.t!=="story"||DR_TALE[c.n]);if(!D.show.length)delete D.show;}return D.show&&D.show.length?D.show.slice():null;};
function drShow(E){const L=[].concat(E);UI.drSel=null;UI.drEvs=L;stPlay(L,()=>{const l=L[L.length-1];UI.drEvs=null;UI.drCards=drWait(G);UI.drLn=0;UI.drAns=null;UI.drNote=l.win?(L.length>1?{t:"run",n:L.length,st:L.reduce((a,e)=>a+Math.max(0,e.st-(e.was||0)),0)}:null):{t:l.out?"out":l.held?"held":l.fresh?"fresh":"lost",id:l.id,n:l.n};if(l.win&&UI.drRe)UI.drRe=null;render();});}
/* the words over the run: the ring, the new time, what was won */
function drBig(E){const fl=drFloor(G,E.n),nx=E.up&&E.n<DR_N?drPart(E.n+1):fl.ch,got=E.got.map(([k,n,c])=>`<span>${c?s2Pic("sp_chestx","mid"):""}${s2Pic(k,"mid")}+${n}</span>`).join("");
  return `${E.up?E.n>=DR_N?"<b>到达梦之顶！</b>":nx!==fl.ch?`<small>时代 ${nx+1}</small><b>${esc(DR_CH[nx].n)}</b>`:`<b>楼层 ${E.n}</b>`:`<b>${E.st>(E.was||0)?"又得星星！":"没有新星星"}</b>`}${got?`<em>${got}</em>`:""}`;}
/* Grandpa looks over the edge of the panel when it is him who speaks */
const drGp=()=>`<span class="dgp" aria-hidden="true"><img src="${ASSET}npc_puchai.webp" alt=""></span>`;
const drStarRow=(s,c)=>`<span class="dst3${c?" "+c:""}">${[0,1,2].map(i=>`<i class="${i<s?"on":""}">${PIC("star")}</i>`).join("")}</span>`;
function drChip(f,D,fl,sel){const S=DR_SCHOOL[fl.sch]||{},out=!!D.sl[f.id],hp=Math.round(drHp(D,f.id)*100),good=!out&&S.weak&&fightStyle(f)===S.weak;
  return `<button class="dch${sel?" on":""}${out?" out":""}${good?" good":""}" data-act="drsel" data-v="${f.id}" aria-pressed="${sel}" ${out?"disabled":""}><span><img src="${faceSrc(f.id,out?"sad":hp<35?"flustered":"happy")}" alt="" onerror="this.onerror=null;this.src='${faceSrc(f.id,"happy")}'">${good?`<em>克制</em>`:""}${out?`<em class="z">睡着</em>`:""}</span><b>${esc(f.name)}</b><u class="${hp<35?"lo":hp<65?"md":""}"><s style="width:${out?0:hp}%"></s></u></button>`;}
function dreamHTML(){const D=drS(G),st=drStars(D),n=drCur(G),fl=drFloor(G,n),mv=!!UI.drEvs,top=D.fl>=DR_N&&!UI.drRe;
  if(!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&!UI.drRe){const T=D.tk||{},k=!T.open?"open":DR_TALK[fl.spr]&&(fl.boss||fl.spr==="dr_daeng")&&!T[fl.spr]?fl.spr:null;if(k){UI.drCards=[{t:"talk",k}];UI.drLn=0;UI.drAns=null;}}
  const shown=mv?UI.drEvs[0].n-1:D.fl,s0=mv?st-UI.drEvs.reduce((a,e)=>a+(e.win?Math.max(0,e.st-(e.was||0)):0),0):st;
  const head=`<div class="dst-top"><h2>${UI.drInfo?"奖品与故事":`楼层 <b>${Math.max(0,shown)}</b><small>/${DR_N}</small>`}</h2><button class="dst-st" data-act="drinfo" aria-label="查看奖品和星星">${drPic("star")}<b>${s0}</b><small>/150</small></button></div>`;
  let p="";
  if(mv)p="";
  else if(UI.drInfo)p=drInfoHTML(D,st);
  else if(UI.drCards&&UI.drCards.length)p=drCardHTML(UI.drCards[0]);
  else if(D.pick)p=`<div class="dsh pick">${drGp()}<h3>让爷爷教什么？</h3><div class="dbs">${D.pick.map(k=>{const b=DR_BOON[k];return `<button class="dbn" data-act="drtake" data-v="${k}">${drPic(b.ic,"big")}<b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}).join("")}</div></div>`;
  else if(top)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">${st>=150?"星星全部集齐了":`还差 ${150-st} 颗星。点一层就能回去拿`}</p>${st>=150?"":drMissHTML(D)}<div class="dft"><button class="btn gold" data-act="closeModal">回拳馆</button></div></div>`;
  else{const T=drTeam(G),aw=drAwake(G,D);
    if(!T.length)p=`<div class="dsh"><p class="dn">现在没有人能上场。等伤好或回到拳馆再来做梦吧</p><div class="dft"><button class="btn gold" data-act="closeModal">回拳馆</button></div></div>`;
    else if(!aw.length)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">大家都睡着了。小睡一下，从这一层继续：${n}</p><div class="dft"><button class="btn" data-act="closeModal">回拳馆</button><button class="btn gold" data-act="drrest">醒了！继续</button></div>${drLostNote(D)}</div>`;
    else{const f=drSel(G,D,fl),S=DR_SCHOOL[fl.sch]||{},c=drTag(fl.t-drPow(G,f)),re=!!UI.drRe,run=drCanRun(G,D),had=D.st[n]||0,hu=fl.boss&&D.hurt&&D.hurt.n===n?D.hurt:null,N=UI.drNote,hurtAny=T.some(q=>D.sl[q.id]||drHp(D,q.id)<.995);
      const note=N&&N.t!=="run"&&G.F[N.id]?`<p class="dn bad">${N.t==="held"?`${esc(G.F[N.id].name)}没有认输，还能再战！`:N.t==="fresh"?`已有 ${DR_TRIES} 人都试过了，BOSS 体力全满`:`${esc(G.F[N.id].name)}睡着了，换别人继续`}</p>`:"";
      p=`<div class="dsh"><div class="dfo">${drFace(fl)}<div><b>${fl.boss?drPic("qz_crown"):""}${esc(fl.name)}</b><small>${esc(S.n||"")}${S.weak?` · 被克${esc(FSTYLE[S.weak]||"")}`:""} · ${drRo(D,fl)} 回合</small></div><span class="dcp ${c[1]}">${c[0]}</span></div>
        ${hu?`<u class="dbh"><s style="width:${Math.round(hu.hp*100)}%"></s><em>BOSS 体力 ${Math.round(hu.hp*100)}% · 还能派 ${DR_TRIES-hu.k} 人</em></u>`:""}
        <div class="dgo"><span class="${had>=1?"on":""}">${PIC("star")}获胜</span><span class="${had>=2?"on":""}">${PIC("star")}体力剩 75%</span><span class="${had>=3?"on":""}">${PIC("star")}击倒</span></div>${note}
        <div class="dtm" data-sk="drtm">${T.map(q=>drChip(q,D,fl,q.id===f.id)).join("")}</div>
        <div class="dft">${re?`<button class="btn" data-act="drre" data-v="0">回到上面</button>`:hurtAny?`<button class="btn drr${UI.drRestAsk?" ask":""}" data-act="drrest">${UI.drRestAsk?`用「${esc(DR_BOON[D.bo[D.bo.length-1]].n)}”?`:"休息"}</button>`:""}${run?`<button class="btn" data-act="drrun">一口气冲</button>`:`<button class="btn" data-act="drgo" data-v="sim">模拟</button>`}<button class="btn gold" data-act="drgo" data-v="live">上场！</button></div></div>`;}}
  const say=!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&DR_BOSS_LINE[fl.name]&&!UI.drHush?`<p class="dsay">${DR_BOSS_LINE[fl.name].split(" ").map(w=>`<span>${esc(w)}</span>`).join(" ")}</p>`:"";
  return `<div class="dst${mv?" mv":""}${UI.drInfo?" inf":""}"><canvas data-dst aria-hidden="true"${mv?' data-act="drskip"':""}></canvas>${head}<div class="dst-big" aria-live="polite"></div>${say}${p}</div>`;}
const drLostNote=D=>D.bo.length?`<p class="dn sm">最新的教诲会消失：${esc(DR_BOON[D.bo[D.bo.length-1]].n)}</p>`:"";
/* rings below that still miss a star */
const drMissHTML=D=>{const L=[];for(let i=D.fl;i>=1;i--)if((D.st[i]||0)<3)L.push(i);return L.length?`<div class="dms" data-sk="drms">${L.map(i=>`<button data-act="drre" data-v="${i}" aria-label="回到第几层 ${i}"><b>${i}</b>${drStarRow(D.st[i]||0)}</button>`).join("")}</div>`:"";};
function drInfoHTML(D,st){const M=[[20,"ladder"],[40,"ladgold"]].map(([n,k])=>`<li class="${outfitOk(G,null,k)?"got":""}"><button data-act="opv" data-v="ladder,ladgold" data-i="${n===20?0:1}" aria-label="看擂台效果">${`<canvas width="112" height="112" data-dro="${k}"></canvas>`}</button><b>楼层 ${n}</b><small>${esc(OUTFITS[k].name)}</small></li>`).join("")+`<li class="${D.best>=DR_N?"got":""}"><span class="${D.best>=DR_N-1?"":"who"}"><img src="${ASSET}npc_dr_chai_fight.webp" alt=""></span><b>楼层 ${DR_N}</b><small>${D.best>=DR_N-1?"年轻时的阿猜":"谁在顶端等着？"}</small></li>`;
  return `<div class="dsh dinf"><div class="dif" data-sk="drif"><ul class="dmi">${M}</ul>
    <div class="s2ch dci"><u class="s2bar"><s style="width:${Math.min(100,Math.round(st/150*100))}%"></s></u>${DR_CHEST.map(([q,g])=>`<span class="${D.ch[q]?"got":""}" style="left:${q/150*100}%">${s2Pic(D.ch[q]?"sp_chestx":"sp_chest","mid")}<small>${q}</small><b>${s2Pic(g.coin?"sp_coin":"sp_dust")}${g.coin||g.dust}</b></span>`).join("")}</div>
    ${D.bo.length?`<h3>已学到的教诲</h3><div class="dbo">${D.bo.map(k=>`<span>${drPic(DR_BOON[k].ic)}${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:""}
    ${drMissHTML(D)?`<h3>还没拿满 3 星的层</h3>${drMissHTML(D)}`:""}
    <h3>爷爷的故事</h3><div class="dst5">${DR_TALES.map(n=>D.story["f"+n]?`<button data-act="drread" data-v="${n}">${drPic("g_book")}${esc(DR_TALE[n].t)}</button>`:`<span>${drPic("g_book")}到达楼层 ${n}</span>`).join("")}</div>
    <p class="dn sm">全拳馆一起上。每 10 层打败 BOSS 之前体力不会恢复 · 输了也不会掉层 · 距离新阶梯还有 ${drDays()} 天</p></div>
    <div class="dft"><button class="btn gold" data-act="drinfo">回到阶梯</button></div></div>`;}
/* a chapter or a talk, one line at a time: who speaks, what he says, on to the next */
const drLines=c=>c.t==="story"?DR_TALE[c.n].L:DR_TALK[c.k];
function drSayHTML(c){const L=drLines(c),i=Math.min(UI.drLn||0,L.length-1),l=L[i],A=l[2],an=A&&UI.drAns!=null?A[UI.drAns]:null,w=l[0],ask=A&&!an,face=w==="p"?`<img class="dfa gp" src="${ASSET}npc_puchai.webp" alt="">`:{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]?`<img class="dfa" src="${ASSET}npc_${{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]}_face.webp" alt="" onerror="this.remove()">`:"";
  return `<div class="dsl w-${w}" aria-live="polite">${face}<div><small>${esc(DR_WHO[w])}</small><p>${esc(an?an[1]:l[1])}</p></div></div><div class="dft"><span class="dsn" aria-hidden="true">${L.map((_,q)=>`<i class="${q<=i?"on":""}"></i>`).join("")}</span>${ask?A.map((q,n)=>`<button class="btn ${n?"":"gold"}" data-act="drans" data-v="${n}">${esc(q[0])}</button>`).join(""):`${i<L.length-1?`<button class="btn dsk" data-act="drcard" data-v="skip">跳过</button>`:""}<button class="btn gold" data-act="drcard">${i<L.length-1?"继续 ▸":c.t==="talk"&&c.k!=="open"?"上台吧！":"继续爬 ▸"}</button>`}</div>`;}
function drCardHTML(c){if(c.t==="story"){const q=DR_TALE[c.n];return `<div class="dsh card sto"><img class="dsp" src="${ASSET}${drTalePic(q.pic)}" alt="" onerror="this.remove()"><h3><small>爷爷的故事 ${DR_TALES.indexOf(c.n)+1}/${DR_TALES.length}</small>${esc(q.t)}</h3>${drSayHTML(c)}</div>`;}
  if(c.t==="talk")return `<div class="dsh card sto tlk">${drSayHTML(c)}</div>`;
  if(c.t==="out")return `<div class="dsh card"><div class="dop">${opvCv(c.k)}</div><h3>${esc(OUTFITS[c.k].name)}到手了！</h3><p class="dn">在角色页「服装」里穿上</p><div class="dft"><button class="btn gold" data-act="drcard">太好了</button></div></div>`;
  return `<div class="dsh card"><h3>拳馆的新称号</h3><p class="dtt">${esc(c.v)}</p><div class="dft"><button class="btn gold" data-act="drcard">好骄傲</button></div></div>`;}
UPG_MODAL.dream=dreamHTML;
/* small still pictures of the two outfits */
function drThumbs(k){let left=0;document.querySelectorAll("canvas[data-dro]").forEach(c=>{if(c.__ok)return;const q=c.dataset.dro,f=G.F[opvWho(q)],s=f&&sheetFor({...f,outfit:q,camp:"player"});if(!s||s.complete===false||!(s.width||s.naturalWidth)){left=1;return;}const x=c.getContext("2d");x.clearRect(0,0,112,112);drawFrame(x,s,ROW.guard,0,56,107,106,false);c.__ok=1;});if(left&&(k||0)<40)setTimeout(()=>drThumbs((k||0)+1),150);}
Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn()){toast("1月2日开放");return;}const D=drS(G);Object.assign(UI,{drRestAsk:0,drInfo:0,drRe:null,drSel:null,drNote:null,drLn:0,drAns:null,drCards:drWait(G),drEvs:null,drBusy:0,drHush:0});ST.ev=null;ST.cam=null;ST.free=null;if(D.was){toast(`新的月份，新的阶梯！上个月到达层数：${D.was.fl}`);D.was=null;save();}
    if(!D.seen){D.seen=1;if(typeof popT==="function")popT("dream_start",{feat:"dream",month:D.k,team:drTeam(G).length,best:D.best||0});}UI.modal={type:"dream"};render();drWarm(G);},
  drsel:d=>{UI.drSel=d.v;UI.drRestAsk=0;UI.drNote=null;ST.hopId=d.v;ST.hopT=performance.now();try{AU.sfx("ui");}catch(e){}render();},
  drgo:d=>{UI.drRestAsk=0;UI.drNote=null;drGo(G,d&&d.v==="live");},
  drrun:()=>{UI.drRestAsk=0;UI.drNote=null;drRun(G);},
  drskip:()=>{if(ST.ev)ST.ev.skip=1;},
  drtake:d=>drTake(G,d.v),
  drrest:()=>{const D=drS(G);if(D.bo.length&&!UI.drRestAsk&&drAwake(G,D).length){UI.drRestAsk=1;render();return;}UI.drRestAsk=0;UI.drNote=null;drRest(G);try{AU.sfx("whsoft");}catch(e){}render();},
  drinfo:()=>{UI.drInfo=UI.drInfo?0:1;UI.drRestAsk=0;render();if(UI.drInfo)drThumbs(0);},
  drre:d=>{UI.drRe=+d.v||null;UI.drInfo=0;UI.drSel=null;UI.drNote=null;ST.cam=null;render();},
  drread:d=>{UI.drInfo=0;UI.drLn=0;UI.drAns=null;UI.drCards=[{t:"story",n:+d.v,re:1}];render();},
  drans:d=>{UI.drAns=+d.v;const D=drS(G);D.ans=+d.v;try{AU.sfx("choose");}catch(e){}if(typeof popT==="function")popT("dream_answer",{feat:"dream",answer:+d.v});save();render();},
  drcard:d=>{const C=UI.drCards||[],q=C[0],D=drS(G);if(q&&(q.t==="story"||q.t==="talk")){const L=drLines(q),i=UI.drLn||0,ask=L.findIndex((l,n)=>n>=i&&l[2]&&!(n===i&&UI.drAns!=null));
      if(d&&d.v==="skip"&&ask>=0||i<L.length-1&&!(d&&d.v==="skip")){UI.drLn=d&&d.v==="skip"?ask:i+1;UI.drAns=null;try{AU.sfx("ui");}catch(e){}render();return;}}
    UI.drLn=0;UI.drAns=null;C.shift();if(q&&q.t==="talk"){(D.tk=D.tk||{})[q.k]=1;UI.drHush=1;save();}else if(q&&!q.re&&D.show){D.show.shift();if(!D.show.length)delete D.show;save();}UI.drCards=C.length?C:null;render();}});
/* the two outfits that belong to the stair: whoever had them from the old tower keeps them */
{const N={ladder:[20,15],ladgold:[40,50]};for(const k in N)if(OUTFITS[k]){OUTFITS[k].hint=`在猜爷爷的梦之阶到达第几层：${N[k][0]}`;OUTFITS[k].need=G=>((G.dstair&&G.dstair.best)||0)>=N[k][0]||((G.ladder&&G.ladder.best)||0)>=N[k][1];}}
