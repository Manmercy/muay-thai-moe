/* ================= v1.91.577 (Man, 28 Dec 2026): side quest "the letters that never arrived" — Kru Daeng, Kru Thongbai and Saet =================
   Man's story, script draft 2 (project doc claude/kru-daeng-letters-quest.md). The first province belt → Saet phones → four provinces keep one letter each, taken on a trip there in any order → Surin.
   State: G.region.dl = {s 1 looking · 2 all four found · 3 home again, got{province:stars}, w{province:the first word read wrong}, last, b morning scene seen, v how many times somebody has spoken}
   The four letters: DL_LET and the games: rgd_letters.js. Rewards are proposals until Man gives the numbers (DL_GIVE). */
const DL_P=["nan","suphan","surat","buriram"],DL_GIVE={letter:10,end:40};
const dlQ=G=>G&&G.region&&G.region.dl||null;
const dlAt=(G,p)=>{const q=dlQ(G);return !!(q&&q.s===1&&DL_P.includes(p)&&!q.got[p]);};
const dlN=(t,x)=>Object.assign({n:"nar",t},x||{}),DL_IMG={"金叶师傅":["thong_stern","thong_shy","thong_smile"],"阿橙":["saet_happy","saet_sigh"]},
 dlS=(who,t,m)=>({n:"npc",who,t,img:DL_IMG[who]?DL_IMG[who][m||0]:/^(ใส|วาว|เงา|เกลี้ยง)$/.test(who)?"bald_happy":undefined}),/* m: which of her faces. The four students share one picture on purpose */
 /* his everyday clothes from the first line to the last, also while the camp is in its Christmas suits */dlC=(t,m)=>({n:"npc",who:"丹师傅",img:m?"coach_awkward":"coach_plain",t});
const dlPick=(...o)=>({n:"nar",t:"怎么回答呢",choice:o.map(([t,then])=>({t,then:then||[]}))});
/* what the people on the trip say: the same moment, six different mouths. "_" is for a trip without any of the five; a line that starts with * is told, not said */
const DL_SAY={
 a:{kati:"我什么都没听见！……我全听见了",mali:"茉莉保证不告诉别人～ 除了全拳馆的人",rin:"秘密保持了四秒",ploy:"……你可真会保密",fah:"哈哈，自己说出来了！珐喜欢她！",_:"*大家都假装在看鸟"},
 b:{kati:"丹师傅也写过这种话啊……我都替他害羞",mali:"“说一句我等你”耶～ 茉莉要再看一遍",rin:"三十六封，封封看不懂。非常稳定",ploy:"我不笑师傅。……就两天",fah:"师傅也年轻过！不可能！",_:"*一时间没人说话"},
 c:{kati:"要不要我喊船？我嗓门很大！",mali:"茉莉用手机照可以吗～ ……只剩百分之三",rin:"码头灯坏了，太阳还剩十四分钟",ploy:"就让他那么转着？",fah:"游过去拿行不行！珐会游泳！",_:"*船转到第五圈了"},
 d:{kati:"洋葱啊……",mali:"是甜甜的那种洋葱吗～",rin:"没在做饭，也没有洋葱",ploy:"……哪来的洋葱",fah:"她在做饭啊！",_:"*大家面面相觑。洋葱？"},
 e:{kati:"这封一定特别重要，不然她不会这么护着",mali:"别人都是玩游戏嘛～ 怎么这位要打架",rin:"派头号来守，说明是最后一封",ploy:"一张纸，还挺会摆谱",fah:"终于能打了！……咦，那信为什么重要",_:"*这封大概比别的都重要"},
 f:{kati:"师傅，您刚才还在唱歌呢",mali:"师傅～ 眼睛都没闭严呢",rin:"呼噜比平时快一倍，是装睡",ploy:"师傅，醒着就说醒着",fah:"珐能往师傅耳朵里吹气吗！",_:"*丹师傅的膝盖还在跟着歌打拍子"},
 g:{kati:"丹师傅也会逃跑啊！",mali:"师傅跑得快不快呀～",rin:"师傅教过，不许往后退",ploy:"……今早叫我跑十公里的就是这位",fah:["丹师傅怕老婆！","coach:珐，绕田跑一圈"],_:"*丹师傅抬头看天花板，可他站在室外"},
 h:{kati:"等等，阿暖是那个耷拉耳朵的——",mali:"茉莉认识阿暖！阿暖它——",rin:"第一页写得很清楚，阿暖是——",ploy:"……没人告诉她吗，阿暖——",fah:["啊，阿暖不就是——","*阿亮及时捂住了珐的嘴"],_:"*有人张嘴正要说阿暖是谁——"},
 i:{kati:"师傅！手抬起来！这可是您教我的！",mali:"师傅～ 护头！护头！",rin:"师傅，您全身都是空当",ploy:"……师傅真打算站着挨打？",fah:"师傅！躲啊！会不会躲！",_:"*有人喊“护头”，丹师傅一动不动"},
 j:{kati:"我什么都没说！……我只是想念小阿暖",mali:["茉莉不会笑的，茉莉——","*茉莉把脸埋进枕头，肩膀抖个不停"],rin:"犬科动物。……我可没说那个字",ploy:"换作是我，我也不说",fah:"珐去绕田跑一圈！憋不住了！",_:"*隔壁的狗正好叫了一声，谁也不敢看谁"},
 k:{kati:"师傅从来没跟我讲过",mali:"给茉莉一张纸巾嘛……两张",rin:"五点到中午，七个小时。……整整七个小时",ploy:"*珀洛伊起身去洗碗，可碗早就洗完了",fah:"*珐安静了，这趟旅行里头一回",_:"*有人悄悄把点心盘推到丹师傅面前"}};
const DL_FC={a:"surprised",b:"flustered",d:"surprised",g:"surprised",h:"surprised",i:"surprised",k:"sad"};
/* a different one of them each time, in the order they are closest */
function dlSay(k,L){const q=dlQ(G)||{};const id=L.length?L[(q.v=(q.v||0)+1)%L.length]:"_",v=DL_SAY[k][id]||DL_SAY[k]._;return (Array.isArray(v)?v:[v]).map(t=>t[0]==="*"?dlN(t.slice(1)):t.startsWith("coach:")?dlC(t.slice(6)):id==="_"?dlN(t):{n:id,f:DL_FC[k]||"happy",l:"casual",t});}
const dlRide=T=>(T?rfRide(G,T):roster(G).filter(f=>CANON_IDS.includes(f.id)&&!isAway(G,f.id))).map(f=>f.id);
const dlDust=(n,t)=>{G.dust=(G.dust||0)+n;save();toast(`${t} · 星屑 +${n}`);};

/* ---------- d0: a strange number ---------- */
const dlCall=()=>[dlN("晚上十点半，拳馆的电话响了，是个陌生号码"),dlS("阿橙","是诗里猜拳馆的经理吗？小声点，我爸在旁边没有"),dlPick(["谁爸？"],["是不是打错了"]),dlS("阿橙","我爸！丹师傅啊！"),
 dlN("你身后，卡蒂的水瓢掉在了地上"),{n:"kati",f:"surprised",l:"casual",t:"丹师傅有女儿！？"},dlS("阿橙","还有老婆呢，没人告诉你们？……哦，我爸肯定会说“又没人问”"),dlS("阿橙","我叫阿橙。爸的“红”加上妈的“金”，混出来的"),
 dlS("阿橙","我爸妈为同一件事吵了四十年。我爸说当兵时每月写一封信回家，一共三十六封"),dlS("阿橙","我妈说只收到半封，还不肯说那半封写了什么"),
 dlS("阿橙","昨天难府邮局来电话，说有个旧信封，收件人看不清。……我想我知道信都去哪儿了"),{n:"kati",f:"flustered",l:"casual",t:"丹师傅的字……我以前还以为他在画蚯蚓"},
 dlS("阿橙","已经找到四封，一个地区一封：难府、素攀、素叻、武里南。反正你要到处跑，帮我取一下。别告诉我爸"),dlC("跟谁说话呢"),
 dlPick(["卖保险的",[dlC("跟他们说我早就上了，两个膝盖都上了")]],["打错了",[dlC("这么晚了，打错电话还挺勤快")]]),dlN("电话那头静了一下，接着轻轻一笑，跟丹师傅一模一样"),dlN("支线：没寄到的信 0/4 · 地图上有信封的府，路过时顺便取就行")];

/* ---------- the four provinces ---------- */
const DL_STOP={
 nan:{bg:"nan_steps",game:"DL1",in:L=>[dlN("邮局门口已经有人在等。早晨的阳光从她头上反过来，晃得你眯起眼"),dlS("阿澈","是诗里猜拳馆的吗？我是久等拳馆的阿澈。金叶师傅叫我来拿信，还叫我别跟人说是她叫的"),dlS("阿澈","…"),dlS("阿澈","我说出来了，是不是"),...dlSay("a",L),
   dlS("邮局职员","这封比我出生还早到呢。信封上大大地写着“难分难舍”，老前辈看成难府，就送来难府了，也不算错"),dlS("阿澈","那就比一场。谁先挑水上坡，信就归谁。我们拳馆什么事都这么定，谁洗碗也这么定")],
  win:[dlS("阿澈","赢了，水还是满的。……金叶师傅肯定喜欢你。别说是我说的哦")],lose:[dlS("阿澈","给你吧，我想给你。不然我得自己带回去，我最会丢东西了")],out:L=>dlSay("b",L)},
 suphan:{bg:"suphan_yard",game:"DL2",in:L=>[dlN("下午的寺院里，五颗光头站成一排，远看像个鸡蛋摊"),dlS("阿闪","不是金叶师傅派我们来的"),dlN("没人问啊"),dlN("你问这位是不是阿澈"),dlS("阿闪","我是阿闪。阿澈的头比较尖"),
   ...(L.includes("rin")?[{n:"rin",f:"happy",l:"casual",t:"我目测过了，差两毫米"}]:[]),dlS("阿闪","信在我们其中一个人身上，看仔细是谁哦")],
  win:[dlS("阿闪","连我妈来学校接人都接错过")],lose:[dlS("阿闪","给你吧。西瓜都站着不动了，你还是选不对")],
  out:()=>[dlN("信封里只有一页。你问第二页在哪儿"),dlS("阿闪","……我不知道。真不知道。也不知道金叶师傅把它折好收在拳套盒里"),dlS("阿闪","我先走啦")]},
 surat:{bg:"surat_pier",game:"DL3",in:L=>[dlN("傍晚五点，码头的灯坏了。远处一条船在兜圈子，船上的人挥着一个信封"),dlS("阿亮","信封淋了雨，只看得出一个“素”字，邮递员就送到岛上的杂货店去了。大叔不好意思扔，在冰柜旁边贴了四十年"),...dlSay("c",L),dlS("阿亮","等一下哦"),
   dlN("阿亮把头转向太阳。橙色的光从她头上弹出去，打到灯柱，打到鱼桶，又打到你脸上"),dlS("阿亮","……有人说过，我们的头一点用都没有")],
  win:[dlS("店主大叔","还以为是新灯塔……四盏呢？镇上办事不错嘛")],lose:[dlS("店主大叔","天黑了才看见码头！我转圈转得油都快没了")],
  mid:L=>[dlS("阿亮","金叶师傅没哭哦。听说找到信的时候，她说是洋葱熏的"),...dlSay("d",L),dlS("阿亮","说是洋葱熏的，可她根本没在剥洋葱")],out:()=>[dlN("这回读完，没有人笑")]},
 buriram:{bg:"buriram_rail",bout:1,in:L=>[dlN("火车站后面有个小拳台。阿净坐在最上面那根围绳上等着，信封别在头环里"),dlS("阿净","阿澈、阿闪、阿亮，心太软"),dlS("阿净","我是拳馆头号。想要这封，就上来自己拿"),...dlSay("e",L),
   dlS("阿净","最后一封。邮袋从火车上掉了，离家就差一站。……我看不懂，不过金叶师傅说梦话时念过“清晨五点”")],
  win:[dlS("阿净","拿去吧。……别让金叶师傅一个人看")],lose:[dlS("阿净","还不给。先去吃饭，再上来")],out:()=>[dlN("拳台后面有火车开过。你等整列车过完，才把信折好")]}};
const DL_GM=()=>({DL1,DL2,DL3});
function dlRun(T,done){const p=T.dest,X=DL_STOP[p],L=dlRide(T),o={bg:X.bg,look:"casual"},read=st=>playScene((X.mid?X.mid(L):[]).concat([dlN("信封旧得发脆，里面是丹师傅的字")]),()=>DL7.open(p,r=>{const q=dlQ(G);q.got[p]=st;q.w[p]=r.first||null;q.last=gameWeek(G);const n=Object.keys(q.got).length;dlDust(DL_GIVE.letter,`没寄到的信 ${n}/4`);
   if(n>=4)q.s=2;save();playScene([...X.out(L),...(n>=4?[dlS("阿橙","（电话）四封齐了吧？……那就把爸拖来，素林，我妈家。别提前告诉他，不然他又要去修车")]:[])],done,o);}),o);
 if(X.bout){playScene(X.in(L),()=>dlBout(T,X,o,()=>playScene(X.win,()=>read(3),o),done),o);return;}
 playScene(X.in(L),()=>DL_GM()[X.game].open(r=>playScene(r.win?X.win:X.lose,()=>read(r.star),o),{me:L[0]||dlMe()}),o);}
/* Kliang, number one of the camp: a real bout over three rounds, as strong as a local fighter of that week. Lose and climb in again, or leave the letter for the next visit */
function dlBout(T,X,o,won,done){const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){playScene([dlN("今天没人能上场。阿净挥挥手，说会在这儿等着")],done,o);return;}
 let pick=null;playScene([dlN("三回合，不计战绩，不花钱。派谁上？",{choice:[...riders.slice(0,5).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),{t:"下次吧",nk:1,then:[dlS("阿净","我哪儿也不去，我们拳馆就叫“久等”")]}]})],()=>{if(!pick){save();done();return;}
  const me=G.F[pick],inj=me.injury||0,R=G.region,n=R.dlBn=(R.dlBn||0)+1,opp=REGION.localOpp(G,"buriram",me,`dl${T.abs}_${n}`,1),f=G.F[opp];f.name="阿净";f.full="阿净·久等";f.sprite="bald";(R.gc=R.gc||[]).push(opp);
  const b={id:`rgdl${T.abs}_${n}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r:"isan",side:1},bg:"bg_buriram_rail.webp",title:"阿净，久等拳馆头号选手"};
  openFight(b,()=>{me.injury=inj;const l=R.lastRes,res=l&&l.bid===b.id?l.res:null;save();if(res==="W")won();else playScene(X.lose,()=>dlBout(T,X,o,won,done),o);});},o);}

/* ---------- d3b: the envelope under your arm ---------- */
const dlMorning=()=>[dlN("天没亮，丹师傅一个人扫院子。往左扫迈右脚，往右扫迈左脚，在你面前停下"),dlC("什么信"),dlPick(["电费单",[dlC("现在电力局的字怎么跟蚯蚓似的")]],["拳迷寄来的",[dlC("字太丑了，叫他去练练")]]),dlN("他又扫了三步，回头再看了一眼信封"),dlC("……这字，我在哪儿见过"),{n:"kati",f:"flustered",l:"casual",t:"是我！那是我写的字！"},dlC("卡蒂，抄字三页")];

/* ---------- Surin ---------- */
function dlSurin(done){const L=dlRide(null),q=dlQ(G),yard={bg:"thong_camp",look:"casual"},ring=yard,night=yard;
 const d5=[dlN("“欢迎来到素林”的牌子刚冒出来，丹师傅立刻睡着了",{bg:"farm"}),dlC("……呼噜"),...dlSay("f",L),dlC("呼噜！"),dlPick(["那我就拐进久等拳馆了",[dlN("丹师傅睁开一只眼"),dlC("开过去也行，那儿什么都没有，只有头")]],["阿橙向您问好",[dlC("……闺女给你们打电话，不给她爸打？")]])];
 const d6=[dlN("木门开了。四颗光头排成一排，晃得人睁不开眼。正中间还有一颗，这颗不笑"),dlS("金叶师傅","谁来了"),dlS("阿橙","妈，你不是看见了嘛",1),...(G.seen&&G.seen.daeng_leave?[dlS("金叶师傅","我只看见上回孙辈婚礼，有人在柱子后头躲了一整天，还跟人说是跳拜师舞扭了腰"),dlC("……腰是真扭了",1),dlS("金叶师傅","是躲我跑出来的")]:[dlS("金叶师傅","我只看见有人说泼水节回来，没说哪一年"),dlC("……车坏了嘛",1),dlS("金叶师傅","车坏了，腿倒好着，从后门跑得飞快")]),...dlSay("g",L),
  dlS("金叶师傅","想进我家，先过我徒弟这关"),dlS("阿橙","妈从凌晨四点就开始做饭等你们"),dlS("金叶师傅","阿橙！",1)];
 const d7=[dlN("满桌的菜，谁也不敢动。你把四封信放在饭锅旁边"),dlN("金叶师傅看了很久，起身打开旧拳套盒，拿出一张折好的纸"),dlS("金叶师傅","三年，我就收到这一页"),
  dlN("第二页：“……冷死了，不过阿暖每晚都抱着我睡，身上可暖了。没有阿暖我真撑不下去。我先把饭分给阿暖才自己吃，你别生气 — 阿丹”"),...dlSay("h",L),dlS("金叶师傅","我话还没说完！"),dlS("阿闪","可是师傅，第一页写着——"),dlS("金叶师傅","阿闪！"),dlS("阿闪","好！"),dlS("金叶师傅","阿丹，上拳台"),dlC("先吃饭行不行",1),dlS("金叶师傅","上去"),
  dlN("她戴拳套，他不戴。丹师傅走到拳台中央，抱起胳膊，再也没动"),...dlSay("i",L),dlC("不用。这是我欠她的，欠很久了"),dlS("阿橙","经理，你去拦。我拦了三十年，嗓子都哑了",1)];
 const d7e=w=>[...(w?[dlN("拳头停在半空，离丹师傅的鼻子只差一寸")]:[dlN("丹师傅一屁股坐到地上，抬头往上看"),dlC("……阿暖是只狗啊，阿金",1),dlN("下一拳停在了半空")]),dlN("四十年前，一个年轻士兵蜷在帆布床上，一只耷拉耳朵的狗整个趴在他身上睡",{cg:"cg_daeng_dog"}),dlN("整个拳馆鸦雀无声。金叶师傅的头慢慢红起来，从下巴一直红到头顶"),dlS("金叶师傅","……我早知道了！",1),dlN("那只拳套没处落，就改成给丹师傅拍了拍肩上的灰"),
  ...(w?[]:[dlN("说完她走下拳台，拿着软拳药膏回来了"),dlS("金叶师傅","别动"),dlC("我从头到尾都没动过")])];
 const bad=DL_P.map(p=>q.w[p]).find(Boolean);
 const d8=[dlN("菜都凉了。金叶师傅谁也不看，把每道菜又热了一遍"),dlS("阿橙","妈……你说早知道了，是什么时候知道的",1),dlS("金叶师傅","三十多年",1),dlS("阿橙","三十！？"),dlS("金叶师傅","你爸的中士来吃功德宴，拿合影出来显摆。十二个兵加一只狗。他一个一个指过去，最后指着狗说，这个叫阿暖",1),dlS("阿橙","那妈怎么不告诉爸",1),dlS("金叶师傅","叫我怎么说！我头都剃了！",1),
  dlN("阿澈、阿闪、阿亮、阿净都不吭声，可四个人的肩膀一起在抖"),dlS("金叶师傅","谁敢说“狗”字，绕田跑一圈！",1),...dlSay("j",L),dlS("金叶师傅","我扫了三年寺院。往左扫迈右脚，往右扫迈左脚。老尼姑说，头一回见人扫地扫出步法来"),dlPick(["丹师傅扫我们院子也是这么扫"],["这动作好眼熟"]),dlS("金叶师傅","……他从哪儿学的"),
  dlC("跟你学的。入伍前，我老站着看你扫门口",1),dlN("金叶师傅一声不吭，又往丹师傅盘里添了三勺咖喱"),...(bad?[dlS("金叶师傅",`那这里是谁念成了“${bad}”……我第一眼也是这么看的`)]:[])];
 const d9=[dlN("她把第三十六封留到最后，读得比别的都慢",{show:[]}),dlS("金叶师傅","……清晨五点"),dlS("金叶师傅","那天早上我在扫寺院，听见火车鸣笛，还想着今天倒是准点"),dlN("空空的站台。年轻的士兵坐在布包上，手里攥着路边采的花，天刚蒙蒙亮",{cg:"cg_daeng_station"}),{...dlC("我等到中午，以为你在睡觉"),cg:"cg_daeng_station"},dlN("好一阵子，谁都没说话",{cg:"cg_daeng_station"}),...dlSay("k",L),dlS("阿橙","那爸你怎么不回家",1),
  dlC("当兵的时候，我在猜哥拳馆附近中了枪，他用脚踏车载我去医院，再用脚靶教我重新学会走路"),dlS("金叶师傅","三更半夜的，是谁去叫他来帮忙的"),dlC("……是阿暖，它跑去一直叫，叫到猜哥醒来",1),dlN("金叶师傅沉默了很久，然后盛了一碗饭，放在丹师傅身旁的空位上"),dlS("金叶师傅","这是它的",1),
  dlC("车站没有人来接我，我只想得起一扇门，那扇没有门闩的门"),dlC("我连败那阵子，猜哥天天请我吃咖喱面。我就留下帮了他一年，然后又一年。……泰拳就是这样，打完一回合，还有下一回合"),dlS("金叶师傅","我知道，所以我从没去追你"),dlS("金叶师傅","那边的孩子只剩你了，我这儿有四颗头呢"),
  dlPick(["一个月一次，拳馆给假",[dlC("……还能请假？",1),dlS("金叶师傅","四十年了才知道")]],["金叶师傅也来我们拳馆玩吧",[dlS("金叶师傅","……我去看看。什么拳馆，把别人老公抢走四十年",1)]])];
 const d10=[dlN("天没亮，丹师傅说想自己坐火车回去，伸伸腿",{show:[]}),dlN("站台上已经站着一个人，穿着运动服，提着饭盒"),dlC("……来送我的？",1),dlS("金叶师傅","不是来送你，是来锻炼"),dlC("提着饭盒锻炼？"),dlS("金叶师傅","它重！",1),dlN("火车进站。车站的钟正好指着五点"),dlC("来接你，晚了点"),dlS("金叶师傅","才四十年",2)];
 const end=()=>{q.s=3;if(typeof letAgain==="function")letAgain(G);q.last=gameWeek(G);dlDust(DL_GIVE.end,"丹师傅回家了");for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+5);G.log=G.log||[];G.log.push("四封信送到了素林的金叶师傅手里，迟了四十年");save();done();};
 playScene(d5,()=>playScene(d6,()=>DL5.open(r=>playScene(r.win?[dlS("阿澈","师傅，我们输了！"),dlS("金叶师傅","你高兴什么")]:[dlS("金叶师傅","可以进来，先把碗洗了"),dlN("四十个盘子。洗碗盆就是她们洗头的那个盆")],
  ()=>playScene(d7,()=>DL6.open(r2=>playScene(d7e(r2.win),()=>playScene(d8,()=>playScene(d9,()=>playScene(d10,end,{bg:"surin_station",look:"casual"}),night),night),ring)),yard),yard),{me:L[0]||dlMe()}),yard),yard);}

/* ---------- once a week at camp: the call, the morning, the road to Surin, and what came after ---------- */
function dlWeek(G,done){const R=G.region,now=gameWeek(G);if(!R||G.casual||G.demo||G.trial||(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs))return false;const q=R.dl;
 if(!q){if(R.trip||REGION.beltTotal(G)<1)return false;playScene(dlCall(),()=>{R.dl={s:1,got:{},w:{},last:now,v:0};save();done();},{bg:"camp_night",look:"casual"});return true;}
 const n=Object.keys(q.got).length;
 if(n>=3&&!q.b&&q.s<3&&now>q.last){q.b=1;playScene(dlMorning(),()=>{q.last=now;save();done();},{bg:"camp_day",look:"casual"});return true;}
 if(q.s===2&&now>q.last&&!R.trip){let go=0;playScene([dlN("四封信齐了。阿橙发来消息，说妈今天做的菜多得反常",{choice:[{t:"带丹师傅去素林",fx:()=>{go=1;}},{t:"下周再说",nk:1,then:[dlN("丹师傅盯着墙上的地图看了好久，然后说膝盖疼")]}]})],()=>{if(go)dlSurin(done);else{q.last=now+1;save();done();}},{bg:"camp_day",look:"casual"});return true;}
 if(q.s===3&&!q.m&&now>=q.last+4){q.m=1;addMail(G,{kind:"letter",from:"阿橙·久等拳馆",title:"第五封信",body:"诗里猜拳馆：\n\n普吉邮局来电话，又找到一封。剩下的还散在全国各地，你们路过哪儿，帮忙问一声。\n\n妈开始留头发了，现在一厘米。阿澈、阿闪、阿亮、阿净正在开会，商量要不要跟着留。\n\n妈说不是为了爸，是因为冷。\n\n— 阿橙\n\n又及：今天三十四度。"});save();return false;}
 if(q.s===3&&!q.vis&&now>=q.last+8&&!R.trip){q.vis=1;playScene([dlS("金叶师傅","你们拳馆真乱"),dlN("她边说边把一大锅咖喱放到桌子正中间"),dlS("金叶师傅","一个个瘦的，多吃点。……阿丹，你也是"),{n:"kati",f:"happy",l:"casual",t:"金叶师傅，丹师傅五点就开始梳头了！"},dlC("卡蒂，绕拳馆跑圈"),dlS("金叶师傅","别去跑了，就坐这儿",2)],()=>{for(const f of roster(G)){f.morale=Math.min(100,(f.morale||0)+6);f.fatigue=Math.max(0,(f.fatigue||0)-10);}save();done();},{bg:"camp_day",look:"casual"});return true;}
 return false;}
/* the envelope on the travel map */
const dlPin=()=>pxIcon(["kkkkkkkkkkkk","kwwwwwwwwwwk","kwrwwwwwwrwk","kwwrwwwwrwwk","kwwwrwwrwwwk","kwwwwrrwwwwk","kwwwwwwwwwwk","kkkkkkkkkkkk"],{k:"#2a1626",w:"#fff3d6",r:"#d8343a"});
