// ================= MUAY THAI MOE — Christmas event 2026 "ซานต้าค่ายศิริชัย" =================
/* v1.91.288 (Man): a Christmas event like Loy Krathong — a code brings a letter from the village school; the camp plays Santa
   for the kids' party (story scenes in the Christmas outfits), a gift-handing mini-game with three endings, a walk under the
   city lights with one girl, and a seasonal gacha machine. Event and machine run 20 Dec – 4 Jan; the code works any time.
   Cast: the five heroines + Kru Daeng in every save; Baiyok (once she is free), Pailin (once met) and Nang Tani (shrine built) join. */
const XMAS_FEST={get from(){return xmasYr()+"-12-04";},get to(){return (xmasYr()+1)+"-01-04";}}; /* v1.91.526 (Man): every real year */ /* Man (3 Dec 2026): opens 4 Dec, the day of release; the round-up still waits for 25 Dec */
/* Man (3 Dec 2026): the event opens at noon on 4 Dec, together with Coach Daeng's announcement */
const xmasBeforeNoon=()=>todayStr()===XMAS_FEST.from&&new Date().getHours()<12;
function xmasOn(){if(liveEvOff())return false;const t=todayStr();return evTest()||(t>=XMAS_FEST.from&&t<=XMAS_FEST.to&&!xmasBeforeNoon());}
/* v1.91.573 (Man, 28 Dec): "Christmas has passed, take the Santa hat off" — Kru Daeng wears it from the opening day to 25 Dec each year; the event itself still runs to 4 Jan */
function santaOn(){return xmasOn()&&todayStr()<=xmasYr()+"-12-25";}
function xmasSoon(){return !liveEvOff()&&!evTest()&&(todayStr()<XMAS_FEST.from||xmasBeforeNoon());}
const xmasOf=G=>G&&G.ev&&G.ev.xmas;
const XMAS_GIRLS=["kati","mali","rin","ploy","fah"];
/* art: <id>_xmas[_fl|_pout].webp (+ _face) — Baiyok uses npc_baiyok_xmas, Kru Daeng coach_xmas (one picture) */
function xmasArt(id,mood){const suf=["flustered","surprised"].includes(mood)?"_fl":["pout","angry","sad"].includes(mood)?"_pout":"";
  if(id==="coach")return "coach_xmas";if(id==="tani")return "npc_tani_xmas"; /* her N/R cards showed a missing picture in the box and album */if(id==="prod_B")return "npc_baiyok_xmas"+suf;
  if(XMAS_GIRLS.includes(id)||id==="pailin")return id+"_xmas"+suf;return null;}
const xmasBy=G=>!!(G&&G.F&&G.F.prod_B&&G.F.prod_B.met); /* v1.91.304 (Man): Baiyok joins the Christmas party (and the walk) once you have met her, not only after she leaves Golden Tiger */
const xmasPl=G=>!!(G.F.pailin&&G.F.pailin.met);
const xmasTani=G=>!!(G&&G.gh&&G.gh.shrine); /* ghSt lives inside ghost.js, so read the save directly */
/* the Christmas look in the profile once the tier-2 ending gave the outfits away */
const xmasDressed=id=>{const L=typeof G!=="undefined"&&xmasOf(G);return !!(L&&((L.dress&&(XMAS_GIRLS.includes(id)||(id==="prod_B"&&xmasBy(G))||(id==="pailin"&&xmasPl(G))))||(L.dp&&L.dp[id])));};
/* v1.91.326 (Man: "the outfit came in and nothing showed a dot") — newly unlocked looks wait with a dot on the People tab, her card and her “ชุด” tab */
const xmasNewLook=ids=>{G.newLook=G.newLook||{};for(const id of ids)if(G.F[id])G.newLook[id]=1;};
const XW_NEED=3;

/* ---------- code + letter ---------- */
const xmasInvite=G=>addMail(G,{kind:"event",ev:"xmas",from:"努老师 · 香山村学校",title:"请把圣诞老人，连同整间拳馆借给我们",
    body:"致诗里猜拳馆的经理　学校每年24日，都会为孩子们办圣诞会。今年，平常当圣诞老人的占叔（工友）腰受伤了，没办法穿着衣服弯腰发礼物。从小学一年级到六年级，四十多个孩子，都已经把想要的东西写在信上了，村里各位送的礼物也都包好了，缺的只有发礼物的人。很多孩子，都在地方电视上看过诗里猜拳馆选手的比赛，如果各位愿意来当圣诞老人，他们一定会非常高兴。附注：圣诞老人的衣服学校已经准备好了，不过大人的只有一套。"});
function xmasRedeem(){if(!xmasOn()&&xmasSoon()){toast("这个兑换码从12月4日中午起可以使用，公告请看专页和Discord");return;}
  if(xmasOf(G)){toast("这个存档已经用过兑换码了，信在信箱里");return;}
  G.ev=G.ev||{};G.ev.xmas={best:0,tier:0,runs:0,day:"",intro:0,walk:{},dress:0,tani:0,yr:xmasYr()};
  xmasInvite(G);
  save();AU.sfx("level");toast("香山村学校寄信来了！去看看信箱吧");}
/* v1.91.526 (Man): next December the same save starts a new round — the joy gauge, its rewards and the finale can be earned again and Kru Nuch writes again; best scores, medals, outfits, hat, theme and cards stay */
function xmasYear(G){const L=xmasOf(G);if(!L||G.casual||!xmasOn())return;const y=xmasYr();if((L.yr||2026)>=y)return;L.yr=y;L.pts=0;L.fin=0;L.xw=[];L.xdec=0;L.grun=null;L.gdays=0;
  if(L.rew)for(const k of Object.keys(L.rew))if(/^t\d+$/.test(k))delete L.rew[k];
  if(G.flags){delete G.flags.xpop;delete G.flags.xpopN;}G.mail=(G.mail||[]).filter(m=>!["xmas","xtum","xrem"].includes(m.ev));xmasInvite(G);}
const xmasReady=G=>{const L=xmasOf(G);return !!L&&xmasPlay()&&L.day!==todayStr();}; /* = the first round of the day (fills the joy meter) */
/* v1.91.319 (Man): the gift game can be played again and again, like the Loy Krathong gauntlet — only the first round of the day fills the joy meter and gives the daily dust */
const xmasCan=G=>!!xmasOf(G)&&xmasPlay(); /* v1.91.580: all year (oldev.js) */
function xmasMailAct(m){const L=xmasOf(G);if(!L)return "";const T=XMAS_TIERS[L.tier-1];
  const play=!xmasPlay()?`<p class="meta center">${xmasSoon()?"圣诞活动从12月4日开始":"今年的圣诞活动已经结束，谢谢你的参加"}</p>`
    :`<button class="btn primary" data-act="evxmas">${!L.runs?"前往香山村学校":xmasReady(G)?"再去发一次礼物":"再发一次"}</button>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">结局 · ${t.n}</button>`).join("");
  const ex=xmasPlay()&&L.runs>0?`<div class="xmex">${!xgangOpen()?`<button class="btn" disabled>🔒 包围假圣诞老人 · ${xgNeed()}</button>`:`<button class="btn red" data-act="xgopen">${L.grun&&!L.grun.done?`🎅 包围假圣诞老人 · 第${L.grun.k+1}场/9（继续）`:"🎅 包围假圣诞老人作战 · 塔佩门"}</button>`}
    <button class="btn gold" data-act="xtumopen" ${xtumReady(G)?"":"disabled"}>${xtumReady(G)?`🦌 追捕：${xthief(L).name}`:"今天已经抓到假驯鹿了（明天再来吧）"}</button></div>`:"";
  return `${L.runs?`<p class="meta center">最佳分数 <b class="goldt num">${L.best}</b>${T?` · ${T.n}`:""}</p>`:""}${play}${ex}
   ${L.intro?`<div class="evrep"><button class="btn sm" data-act="xmasintro">重看开场</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">24日晚上的派对</button>`:""}${L.tier>=1?`<button class="btn sm gold" data-act="xmaswalkopen">🎄 去看街上的灯饰</button>`:""}</div>`:""}`;}

/* ---------- story ---------- */
const XL=(n,f,t,l="xmas")=>({n,f,l,t});
const XN=(t,bg)=>bg?{n:"nar",bg,t}:{n:"nar",t};
const XC=t=>({n:"coach",l:"xmas",t});
const XNPC=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
function xmasGuests(G){return XMAS_GIRLS.filter(id=>!inCamp(G,id)).map(id=>G.F[id]&&G.F[id].name).filter(Boolean);}
function xmasIntro(G){const g=xmasGuests(G);const A=[
  XN("12月24日早上，香山村的学校一大早就寄来一个箱子，里面有一套大人的圣诞老人衣服、一顶红色帽子，和一副白色假胡子","camp_day"),
  ...(g.length?[XN(`${g.join(" ")}从阿黛姨那里听说，诗里猜拳馆要去当圣诞老人，就过来帮忙了`)]:[]),
  XL("fah","happy","只有一套！那，来比赛！赢的人当圣诞老人！","casual"),
  XL("rin","happy","这套衣服的胸围是120厘米，穿起来合身的人，这里只有一个","casual"),
  XN("全员同时看向丹师傅"),
  {n:"coach",t:"我不要！我是泰拳师傅，不是发糖果的大叔！"},
  XL("mali","happy","可是师傅，身体很大，脸很凶，又有白头发……条件全部都符合耶～","casual"),
  XL("kati","happy","四十多个孩子在等圣诞老人哦，师傅，如果没有人去，今年就没有圣诞老人了","casual"),
  XN("丹师傅沉默了好久"),
  {n:"coach",t:"……只有一个小时哦，谁敢把照片传上网，就绕山跑十圈"},
  XL("ploy","happy","……那，我们穿什么？","casual"),
  XN("阿黛姨抱着三个大袋子，出现在拳馆门前"),
  XNPC("阿黛姨","去学校就穿这样就好，因为你们是丹师傅的帮手嘛！这几个袋子，是我外甥女服装出租店的圣诞装，今晚拳馆的派对再穿，不准先看哦！"),
  XL("mali","flustered","……好小的袋子呢，阿姨，以六套来说","casual")];
  if(xmasBy(G))A.push(XN("白钰从鸡叫的时候，就在拳馆门前包礼物了，是阿黛姨带她来的"),
    {n:"prod_B",f:"happy",t:"已经包了47个，平均一个2分10秒"},
    {n:"prod_B",f:"flustered",t:"……奶奶没有过过圣诞节，所以我不知道该露出什么表情。不过，我写下了今天是24日"});
  if(xmasPl(G))A.push(XN("维克特的黑色面包车停在拳馆门前，派琳抱着两个纸箱下来了"),
    {n:"pailin",f:"happy",t:"维克特的赞助商捐了两箱玩具，我只是送来而已"},
    {n:"pailin",f:"flustered",t:"……听阿黛姨说，今晚有派对。我没有打算留下来哦，珀洛伊，不要用那种眼神看我"});
  return A;}
/* v1.91.288 (Man): no Santa outfits in front of the kids — the girls go to the school in their own clothes (only Kru Daeng wears the school's Santa suit);
   the Christmas outfits come out at the camp party that night (xmasParty), the city walk and the event bouts */
function xmasOpening(after){playScene(xmasIntro(G),()=>playScene(xmasSchool(),after,{bg:"xmas_school",look:"casual"}),{bg:"camp_day",look:"casual"});}
function xmasParty(G){const S=[XN("那天晚上的拳馆，阿黛姨在广场正中央摆上烤肉火锅，拳台的每根柱子，都缠上了灯串","camp_night"),
  XNPC("阿黛姨","好了！可以打开袋子了，快去换衣服，肉要烤焦了哦！"),
  XN("十分钟后，全员穿着圣诞装走了出来"),
  XL("fah","happy","这件衣服！这个红色！珐就是为了穿这件衣服才出生的！"),
  XL("rin","flustered","连驯鹿角都有……阿黛姨说，带路是驯鹿的工作，我不知道这算不算夸奖"),
  XL("ploy","pout","……裙子比想象中短，毕竟是那么小的袋子，也难怪"),
  XL("mali","happy","茉莉的是有帽子的斗篷～，圣诞版的小红帽耶！"),
  XL("kati","flustered","经理……不要一直看哦，这么短的，我没有穿过"),
  XC("……我连圣诞老人的衣服都还没脱，一整天都穿着，现在哪有空脱啊")];
  if(xmasBy(G))S.push({n:"prod_B",f:"flustered",l:"xmas",t:"阿黛姨说多了一套，我就穿了……又，不知道该露出什么表情了"});
  if(xmasPl(G))S.push({n:"pailin",f:"flustered",l:"xmas",t:"我没有打算留下来的，可是阿黛姨把面包车锁起来了……这件衣服，也是她逼我穿的"});
  S.push(XNPC("阿黛姨","大家都好漂亮！来，举杯，敬诗里猜拳馆的圣诞老人！"));return S;}
const xmasSchool=()=>[XN("香山村学校的礼堂，用灯串和松枝做的圣诞树装饰着，四十多个孩子坐在地上等着","xmas_school"),
  XN("丹师傅穿着学校的圣诞老人衣服走进来，诗里猜拳馆的女孩们拿着礼物袋跟在后面，前排的孩子们全部安静下来，有一个哭了"),
  XC("……呵、呵、呵，我……不对，圣诞老人来了"),
  XNPC("努老师","想要的东西，孩子们都写在卡片上了，我会一个一个叫，请看卡片，把对的箱子交给他们。没有一样东西是重复的，请小心不要拿错哦"),
  XL("rin","happy","四十二个人，四十二份礼物，到午休还有一个小时……做得到","casual")];
const xmasAgain=()=>[XN("努老师又打电话来了，说山上的分校，也希望诗里猜拳馆的圣诞老人去一趟","xmas_school"),
  XC("呵、呵、呵……竟然慢慢习惯了，不准告诉任何人哦")];
const XMAS_TIERS=[{n:"送到每个人手上",min:250,dust:20,re:5},{n:"孩子们的歌",min:600,dust:40,re:10},{n:"第一副拳套",min:900,dust:60,re:15}];
const xmasTierOf=sc=>XMAS_TIERS.reduce((t,T,i)=>sc>=T.min?i+1:t,0);
/* v1.91.326 (Man: "this time it's all confusing — what did I get?") — every step names its prize up front, and the result card lists what this round gave */
const XT_REW=["🚶 解锁与女孩们的灯饰散步","🎄 女孩们的圣诞装（比赛用＋场景图）","🎁 免费圣诞抽卡1次"];
function xmasGain(sc){const L=xmasOf(G);if(!L)return null;const k=xmasTierOf(sc),was=L.tier||0,fresh=L.day!==todayStr(),it=[];let dust=0;
  if(k>was){for(let i=was;i<k;i++){dust+=XMAS_TIERS[i].dust;if(XT_REW[i])it.push(XT_REW[i]);}}else if(k)dust=fresh?XMAS_TIERS[k-1].re:0;
  return {k,was,dust,it,fresh,next:XMAS_TIERS[k]||null};}
const XMAS_END=[
  ()=>[XN("最后一份礼物交到孩子手上的时候，午休的铃声刚好响了。虽然拿错了两三份，孩子们自己交换之后，每个人都拿到了","xmas_school"),
    XN("丹师傅的白胡子掉到地上，整间教室都笑翻了"),
    XC("……没有人看到吧，没有人看到哦"),
    XNPC("努老师","真的非常谢谢各位，明年也请一定要来，占叔说，他要从圣诞老人退休了")],
  ()=>[XN("回去之前，二年级的孩子全部站起来，唱了努老师改成北部话的铃儿响叮当，从头到尾都走音，却没有一个人希望他们停下来"),
    XL("fah","flustered","……珐没有哭，是眼睛进东西了，是丹师傅的胡子","casual"),
    XNPC("阿黛姨","（回程的电话里）派对穿的圣诞装啊，我外甥女说送你们了，过年拍照也能用，穿去比赛也可以哦！")],
  ()=>[XN("有一个小男孩，还坐在教室后面，卡片上用铅笔写着：“我想要泰拳拳套，我想变得像诗里猜拳馆的姐姐们一样强。”"),
    XN("礼物里拳套只有一副，而那一副，已经交给别的孩子了"),
    XL("kati","happy","（从包包拿出自己练习用的拳套）这个，是我的，用了三年……等一下，大家都来签名！","casual"),
    XN("大家都在拳套上签了名，丹师傅的字最大"),
    XC("小子，长大了就来我的拳馆，不收学费"),
    XN("那孩子紧紧抱着拳套，什么话都说不出来，往在门口等着的妈妈跑去了"),
    XL("rin","flustered","我算错了一件事，今天，不算工作","casual")]];
const XMAS_SHORT=["全部发完了，孩子们抱着礼物箱，跑回教室去","孩子们又为诗里猜拳馆的圣诞老人唱了一次歌，果然还是走音","每个人想要的东西都准确送到，努老师一直合掌道谢，连午休都忘了"];
/* the walk under the city lights — one girl, two lines */
const XMAS_WALK={kati:[["happy","我第一次来看街上的圣诞灯饰，以前都以为，那是给城里人看的……不过，好漂亮哦"],["flustered","经理，明年也……可以来吗？不用打扮成圣诞老人也没关系"]],
  mali:[["happy","这棵树，比茉莉家还大～。帮茉莉拍照嘛，要全部拍进去哦"],["flustered","……还是，不用全部拍进去也可以，只要经理跟茉莉一起入镜就好"]],
  rin:[["happy","这条街的灯大约有三万颗，因为有人走过会挡住，所以没办法全部数完"],["flustered","……不对，是因为一直在看你，才数不完的，是收集数据时的失误，没有别的意思"]],
  ploy:[["happy","呵叻没有这样的灯街……人多的地方，我不习惯"],["flustered","不过，走在你旁边，就看不到别人了"]],
  fah:[["pout","太冷了吧！为什么圣诞老人的衣服没有长袖啊！"],["flustered","……那，珐借你的手臂当袖子，不准抱怨"]],
  prod_B:[["happy","这条街上在笑的人，我数了两百一十个"],["flustered","……两百一十一个，我忘记数自己了"]],
  pailin:[["happy","今天，我一次都没有打开平板，是今年第一次"],["flustered","今天的数据，我自己来记"]]};
/* v1.91.329 (Man): Baiyok and Pailin walk the lights (and cheer, give a finale gift) only once their relationship is open — met alone is not enough. An outfit already earned keeps her. */
const xmasRel=(G,id)=>!!(G.F[id]&&G.F[id].met&&((typeof xlOn==="function"&&xlOn(G,id))||inCamp(G,id)||((xmasOf(G)||{}).dp||{})[id]));
const xmasWalkers=G=>[...XMAS_GIRLS.filter(id=>G.F[id]&&(G.F[id].met||inCamp(G,id))), /* v1.91.303 (Man): only girls you have met walk with you (and cheer in the gift game) */...["prod_B","pailin"].filter(id=>xmasRel(G,id))];
/* v1.91.319 (Man): "after the walk, what then? so little story, and it drops you on the home screen" — each walk is now a short scene with a choice of where to go (everyone has a favourite spot), the first walk with each girl gives closeness + ✦30, walking with everyone gives a free Christmas pull, and the walk ends back on the event page */
const XW_SPOTS=[["tree","🎄 百货公司前的大圣诞树"],["cocoa","☕ 护城河边的热可可店"],["bridge","🌉 那瓦拉桥 映在屏河上的灯光"]];
const XW_FAV={kati:"cocoa",mali:"tree",rin:"bridge",ploy:"bridge",fah:"cocoa",prod_B:"tree",pailin:"bridge"};
const XW_RE={
 kati:{tree:[["happy","有拳馆两层楼屋顶那么高耶！可以在这里站一下下吗？我想记住"]],
  cocoa:[["happy","好暖和……我很少像这样静静坐着，平常这个时间，都在绕着拳馆跑步"],["flustered","今天，可以再坐一下下吗，经理？"]],
  bridge:[["happy","灯光在屏河上映成一条一条的，好像金色的跳绳……啊，又想到练习了，对不起"]]},
 mali:{tree:[["happy","帮茉莉拍照～，站这里，膝盖弯一点……讨厌，茉莉的头又被切掉了！"],["flustered","……可是，这张糊掉的，茉莉最喜欢"]],
  cocoa:[["happy","有五颗棉花糖～，茉莉数过了，经理的是四颗，茉莉好狡猾！"]],
  bridge:[["flustered","河上的风好冷……可以再靠近一点走吗～？是挡风哦，挡风"]]},
 rin:{tree:[["happy","这棵树的球有三种颜色，红色比金色多十二颗……我喜欢这种不整齐的地方"]],
  cocoa:[["happy","一杯六十五铢，从成本算起来是三倍……不过，我要再点一杯"]],
  bridge:[["happy","桥上的灯，和水里的灯，数量刚刚好一样，我喜欢这样的平衡"],["flustered","……这里站着两个人，水里的影子，也是两个人呢"]]},
 ploy:{tree:[["happy","拍照的人太多了，我在这个角落就好……树只看得到一半，不过，你全部都看得到"]],
  cocoa:[["happy","我不喝甜的……这杯是你的，我喝一口就好"]],
  bridge:[["happy","这里安静，真好，只听得到水声"],["flustered","在呵叻，我常坐在兰塔空河边……这里很像，不一样的是，旁边有人"]]},
 fah:{tree:[["happy","珐要爬上去摸最上面的星星！……开玩笑的，警卫在看这边了，快走啦！"]],
  cocoa:[["happy","好烫！好烫！可是好喝！珐要最大杯的，经理请客！"],["flustered","……手，会冷吗？可以一起拿杯子哦，不是珐温柔，只是杯子太大而已"]],
  bridge:[["pout","河上的风！比刚才还冷嘛！为什么要带珐来这种地方！"]]},
 prod_B:{tree:[["happy","这棵树的灯，每7秒闪一次，我已经数了三十次"],["flustered","……平常是因为静不下来才数，今晚，是因为不想结束才数"]],
  cocoa:[["happy","奶奶过年的时候，会在热可可里加一撮盐，这家店不加……不过，跟你一起喝，一样好喝"]],
  bridge:[["happy","桥的栏杆柱子有四十八根，回程也要数，如果你不急的话"]]},
 pailin:{tree:[["happy","高度大约十二米吧，是目测，我没有测量……今天，我想试试用感觉"]],
  cocoa:[["happy","珀洛伊喜欢不甜的，我喜欢非常甜的，请不要告诉任何人"]],
  bridge:[["happy","今晚的屏河，流得比平常慢，还是说，是我走路变慢了呢？"],["flustered","不用回答，因为我已经知道了"]]}};
const XW_DUST=30,XW_BOND=4,XW_FAVB=3;
function xmasWalkScene(id){const L=xmasOf(G),first=!(L&&L.walk[id]),W=XMAS_WALK[id],nm=G.F[id]?G.F[id].name:"";
  const pick=sp=>({t:XW_SPOTS.find(x=>x[0]===sp)[1],fx:G=>{const L=xmasOf(G);if(!L)return;const fav=XW_FAV[id]===sp;if(first){add(G,id,"bond",XW_BOND+(fav?XW_FAVB:0));G.dust=(G.dust||0)+XW_DUST;}else if(fav&&!(L.wfav||{})[id]){L.wfav=L.wfav||{};L.wfav[id]=1;add(G,id,"bond",XW_FAVB);}L.walk[id]=1;save();},
    then:[...XW_RE[id][sp].map(([f,t])=>({n:id,f,l:"xmas",t})),{n:id,f:W[1][0],l:"xmas",t:W[1][1]},
      ...(XW_FAV[id]===sp?[{n:"nar",t:"看来最喜欢这个地方的，是"+nm}]:[]),
      ...(first?[{n:"nar",t:"亲密度："+nm+" 增加了 · 获得星屑 ✦ "+XW_DUST}]:[])]});
  return [XN("那天傍晚，清迈的街道，整条街都亮起了灯，冷风从山上吹下来","xmas_lights"),{n:id,f:W[0][0],l:"xmas",t:W[0][1]},
    {n:"nar",t:"要带"+nm+"去哪里呢？"},{choice:XW_SPOTS.map(([k])=>pick(k))}];}
const xmasTaniScene=()=>[XN("半夜，芭蕉树旁边的神龛上，放着一顶红色的圣诞帽，是谁放的，没有人记得","night"),
  XNPC("芭蕉娘娘","孩子们的歌，连这里都听到了哦……明年，可以也给妾身一张卡片吗？会写信跟妾身要礼物的人，一个都没有呢","tani_xmas"),
  XN("隔天早上，神龛前的香蕉，整串都熟了")];
/* v1.91.326 (Man): no shrine yet? she still drops by once in the festival — a stranger under the banana leaves for a new camp,
   a few shy words for a camp that has met her (the shrine scene above still plays later if the shrine goes up in time) */
const xmasTaniPeek=G=>G.gh&&G.gh.on?[XN("半夜，拳馆旁边的芭蕉茎上，挂着一顶红色的圣诞帽，是谁挂的，没有人记得","night"),
  XNPC("芭蕉娘娘","那些孩子的歌，都传到这里来了……妾身可不是来偷听的哦，只是路过","tani_xmas"),
  XNPC("芭蕉娘娘","不知道是谁留下的帽子，只是戴戴看而已……不要这样一直看","tani_xmas"),
  XN("冷风吹过，香蕉叶摇了起来，回过神来，那里已经没有任何人，只留下淡淡的香火味。如果有神龛，也许就能聊得更久")]
 :[XN("那天晚上，回拳馆的路上，后面的芭蕉丛传来小小的铃声","night"),
  XN("香蕉叶下，站着一个戴圣诞帽的长发女孩，她看着你，微微一笑"),
  XNPC("芭蕉丛的女孩","今天孩子们的歌，很好听呢……帮我跟他们说谢谢","tani_xmas"),
  XN("眨了眨眼，那里只剩一顶红色帽子，挂在芭蕉茎上"),
  {n:"coach",l:"xmas",t:"干嘛盯着芭蕉丛看？……晚上最好避开那边"}];

/* ---------- mini-game: hand each kid the gift on their card ---------- */
const XG_ITEMS=[["🧸","小熊布偶"],["🚗","遥控车"],["🥊","拳套"],["🖍","蜡笔"],["⚽","球"],["📚","绘本"],["🪁","风筝"],["🎸","玩具吉他"],["🦖","恐龙"]];
const XG_KIDS=["小稻 一年级","普蕾娃 二年级","小波 三年级","班兰 一年级","小凯 四年级","小珠 二年级","阿肯 五年级","蜜蜜 三年级","阿潘 六年级","噗噗 一年级","杰迪 四年级","香米 二年级","冰冰 三年级","小蟹 五年级"];
const XG_CHEER={kati:"好厉害！再一下下！",mali:"他笑了～，下一个，下一个！",rin:"正确率非常高，就这样保持",ploy:"……很好，下一个",fah:"连击！珐就说我们很厉害吧！",prod_B:"我在数，连续答对中",pailin:"非常好的数据"};
const XG={st:null,
  start(done,o){const L=xmasOf(G);this.st={hard:!!(o&&o.hard),t0:0,left:60,score:0,combo:0,best:0,served:0,miss:0,kid:null,done,over:false,cheer:null,cheerT:0,tick:null};
    let el=document.getElementById("xmg");if(!el){el=document.createElement("div");el.id="xmg";el.className="xmg";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-xg]");if(!b)return;const v=b.dataset.xg;if(v==="go")this.begin();else if(v==="end")this.finish();else this.pick(+v);};
    this.draw();try{AU.startMusic&&AU.startMusic("xmas");}catch(e){}},
  begin(){const S=this.st;S.t0=performance.now();S.phase="live";this.next();S.tick=setInterval(()=>this.step(),100);this.draw();},
  boxesFor(t){return this.st&&this.st.hard?6:t<20?3:t<40?4:5;}, /* Man (3 Dec 2026): easier — five boxes at the end, kids wait longer, picture wishes until 45 s, tiers 250/600/900 */
  next(){const S=this.st,el=performance.now()-S.t0,t=el/1000,n=this.boxesFor(t),want=Math.floor(Math.random()*XG_ITEMS.length);
    const pool=XG_ITEMS.map((_,i)=>i).filter(i=>i!==want).sort(()=>Math.random()-.5).slice(0,n-1);pool.splice(Math.floor(Math.random()*n),0,want);
    S.kid={name:XG_KIDS[Math.floor(Math.random()*XG_KIDS.length)],want,boxes:pool,text:S.hard||t>=45,pat:S.hard?Math.max(2,3.4-t*.025):Math.max(3.6,6.5-t*.04),born:performance.now(),mood:""};},
  step(){const S=this.st;if(!S||S.over)return;const now=performance.now();S.left=Math.max(0,60-(now-S.t0)/1000);
    if(S.kid&&(now-S.kid.born)/1000>S.kid.pat){S.miss++;S.combo=0;AU.sfx("miss");this.next();}
    if(S.cheer&&now>S.cheerT)S.cheer=null;
    if(S.left<=0){this.end();return;}this.tick();},
  /* every 100 ms only the clock and the kid's patience bar change — the rest is rebuilt when the kid, score or cheer changes,
     so the enter animations play once instead of restarting ten times a second */
  tick(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;const key=(S.kid?S.kid.born+S.kid.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    if(key!==S.key){S.key=key;this.draw();return;}const K=S.kid;
    const c=el.querySelector(".xmg-clock");if(c)c.textContent="⏱ "+Math.ceil(S.left);
    const b=el.querySelector(".xmg-pat");if(b&&K)b.style.setProperty("--v",Math.round(Math.max(0,1-(performance.now()-K.born)/1000/K.pat)*100)+"%");},
  pick(i){const S=this.st;if(!S||S.over||!S.kid)return;const K=S.kid,now=performance.now();
    if(K.boxes[i]===K.want){const pf=Math.max(0,1-(now-K.born)/1000/K.pat);S.combo++;S.best=Math.max(S.best,S.combo);S.served++;
      S.score+=10+Math.min(S.combo,S.hard?20:10)*2+Math.floor(pf*10);AU.sfx(S.combo%5===0?"level":"ui");
      if(S.combo%5===0){const C=xmasWalkers(G).filter(id=>XG_CHEER[id]);const id=C[Math.floor(Math.random()*C.length)]||"kati";S.cheer={id,t:XG_CHEER[id]};S.cheerT=now+1800;}
      this.next();}
    else{S.combo=0;S.score=Math.max(0,S.score-(S.hard?15:5));K.born-=1000;AU.sfx("miss");K.mood="wrong";setTimeout(()=>{if(S.kid===K)K.mood="";},300);}
    this.draw();},
  end(){const S=this.st;S.over=true;clearInterval(S.tick);S.kid=null;this.draw();},
  finish(){const S=this.st;const el=document.getElementById("xmg");if(el)el.remove();this.st=null;try{AU.startMusic("hub");}catch(e){}if(S&&S.done)S.done(S);},
  draw(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;
    if(!S.phase&&S.hard){el.innerHTML=xhIntroHTML();return;}
    if(S.over&&S.hard){el.innerHTML=xhOverHTML(S);return;}
    if(!S.phase){el.innerHTML=`<div class="xmg-card px"><h2>🎁 发礼物</h2><p>孩子们会拿着写了愿望的卡片，一个一个走过来，请尽快点击和卡片相符的箱子</p>
      <ul class="xmg-rules"><li>连续答对会有连击，分数大涨</li><li>孩子等不了太久，太慢会生气走掉</li><li>后半段卡片只有文字，要自己读</li><li>60秒</li></ul>
      <div class="xmg-tiers">${XMAS_TIERS.map((t,i)=>{const got=((xmasOf(G)||{}).tier||0)>i;return `<div class="${got?"got":""}"><b>${t.min}+ · ${t.n}</b><span>${got?`已获得 ✓ · 改天再玩 ✦${t.re}`:`✦${t.dust}${XT_REW[i]?" · "+XT_REW[i]:""}`}</span></div>`;}).join("")}</div>
      <button class="btn primary big" data-xg="go">开始发！▸</button></div>`;return;}
    if(S.over){const k=xmasTierOf(S.score),T=XMAS_TIERS[k-1];
      el.innerHTML=`<div class="xmg-card px"><h2>${T?`🎄 ${T.n}`:"还没发完……"}</h2><p class="xmg-big num">${S.score}</p>
       <p class="meta">合心意 ${S.served}人 · 最高连击 ${S.best} · 生气的孩子 ${S.miss} 人</p>${T?"":`<p class="meta">需要 ${XMAS_TIERS[0].min}分以上 · 这次不计，可以马上再挑战</p>`}
       ${(()=>{const R=xmasGain(S.score);if(!R||!T)return "";const got=[...(R.dust?[`✦ 星屑 ${R.dust}`]:[]),...R.it];
         return `<div class="xmg-rew"><b>获得</b>${got.length?got.map(x=>`<div>${x}</div>`).join(""):`<div class="meta">${R.fresh?"—":"今天的星屑已经领过了，明天再来发吧"}</div>`}
          ${R.next?`<small>再 ${R.next.min-S.score}分，就能达到“${R.next.n}” → ${XT_REW[R.k]||"✦"+R.next.dust}</small>`:""}</div>`;})()}
       <button class="btn primary big" data-xg="end">继续 ▸</button></div>`;return;}
    const K=S.kid,fr=K?Math.max(0,1-(performance.now()-K.born)/1000/K.pat):0,[ic,nm]=K?XG_ITEMS[K.want]:["",""];
    S.key=(K?K.born+K.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    el.innerHTML=`<div class="xmg-top"><span class="num xmg-clock">⏱ ${Math.ceil(S.left)}</span><b class="num">${S.score}</b><span class="xmg-combo${S.combo>=5?" hot":""}">连击 ×${S.combo}</span></div>
     ${K?`<div class="xmg-kid ${K.mood}"><small>${esc(K.name)}</small><div class="xmg-wish">${K.text?`<b class="xmg-txt">${nm}</b>`:`<span class="xmg-ic">${ic}</span><b>${nm}</b>`}</div><i class="xmg-pat" style="--v:${Math.round(fr*100)}%"></i></div>`:""}
     ${S.cheer?`<div class="xmg-cheer"><img src="${faceSrc(S.cheer.id,"happy","casual")}" alt=""><span>${esc(S.cheer.t)}</span></div>`:""}
     <div class="xmg-boxes n${K?K.boxes.length:0}">${K?K.boxes.map((b,i)=>`<button data-xg="${i}" aria-label="${XG_ITEMS[b][1]}"><span class="xmg-bow"></span><span class="xmg-ic">${XG_ITEMS[b][0]}</span></button>`).join(""):""}</div>`;}};

/* ---------- flow ---------- */
function xmasRun(){const L=xmasOf(G);if(!L||!xmasCan(G))return;UI.modal=null;
  const go=()=>XG.start(S=>xmasResult(S));
  if(!L.intro)xmasOpening(()=>{L.intro=1;save();go();});
  else playScene(xmasAgain(),go,{bg:"xmas_school",look:"casual"});}
function xmasResult(S){const L=xmasOf(G);if(!L)return;const k=xmasTierOf(S.score);
  if(!k){render();toast("还没发完，这次不计，再挑战一次吧");return;}
  const gw=xgangOpen(),fresh=L.day!==todayStr();if(fresh)L.gdays=xgDays(L)+1;L.runs++;L.day=todayStr();L.best=Math.max(L.best,S.score);if(fresh)xpAdd(G,Math.min(300,Math.floor(S.score/10)),"发礼物");const was=L.tier;let dust=0;const msg=[];
  if(k>was){for(let i=was;i<k;i++)dust+=XMAS_TIERS[i].dust;L.tier=k;
    if(k>=3&&was<3){G.xmasFree=(G.xmasFree||0)+1;msg.push("免费圣诞抽卡1次");}}
  else dust=fresh?XMAS_TIERS[k-1].re:0;
  if(Math.max(k,L.tier||0)>=2&&!L.dress){L.dress=1;L.dressNew=1;msg.push("圣诞装");xmasNewLook(xmasWalkers(G).filter(id=>!(L.dp||{})[id]));}
  if(!gw&&xgangOpen())msg.push("🎅 解锁包围假圣诞老人作战！");
  G.dust=(G.dust||0)+dust;save();
  const tail0=()=>{if(!gw&&xgangOpen())toast("🎅 解锁包围假圣诞老人作战！");
    if(xmasTani(G)&&!L.tani){L.tani=1;save();playScene(xmasTaniScene(),rest,{bg:"night",look:"xmas"});return;}
    if(!xmasTani(G)&&!L.taniPeek&&L.runs>=2){L.taniPeek=1;save();playScene(xmasTaniPeek(G),rest,{bg:"night",look:"xmas"});return;}
    rest();};
  const rest=()=>{
    if(L.dressNew){L.dressNew=0;save();UI.modal={type:"xdress",next:k>=3};render();return;}
    if(k>=3){UI.modal={type:"xmaswalk"};}render();};
  const tail=()=>{if(!L.party){L.party=1;save();playScene(xmasParty(G),tail0,{bg:"camp_night",look:"xmas"});}else tail0();};
  if(k>was){const steps=[];for(let i=Math.max(0,was);i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,tail,{bg:"xmas_school",look:"casual"});}
  else playScene([XN(XMAS_SHORT[k-1],"xmas_school")],tail,{bg:"xmas_school",look:"casual"});}
function xmasWalkHTML(){const L=xmasOf(G);if(!L)return "";const W=xmasWalkers(G);
  const left=W.filter(id=>!L.walk[id]).length;
  return `<h2>🎄 去看街上的灯饰</h2><p class="meta">今天傍晚，街上整条路都装饰着灯，要约谁一起走走呢？</p>
   <ul class="xwrew"><li>💗 和每个人第一次散步：亲密度增加 + ✦ ${XW_DUST}</li><li>📍 每个人都有喜欢的地方，带对地方会更亲密</li><li>🎄 和所有人都走过：免费圣诞抽卡1次${L.wall?" · 已获得 ✓":left?` · 还剩 ${left} 人`:""}</li></ul>
   ${L.dress?"":`<p class="xwdp">🎄 和同一个人走满 ${XW_NEED}天（一天一次），就能获得她的圣诞装</p>`}
   <div class="xmw">${W.map(id=>{const n=Math.min(XW_NEED,(L.wn||{})[id]||0),dd=xmasDressed(id),tdy=(L.wd||{})[id]===todayStr();
     return `<button class="px" data-act="xmaswalk" data-v="${id}">${`<img src="${faceSrc(id,"happy","xmas")}" alt="">`}<b>${esc(G.F[id].name)}</b>${L.dress?(L.walk[id]?"<small class=\"meta\">已经一起走过</small>":""):dd?"<small class=\"goldt\">已获得服装 ✓</small>":`<small class="${tdy?"meta":"goldt"}">约会 ${n}/${XW_NEED}${tdy?" · 今天已经走过了":""}</small>`}</button>`;}).join("")}</div>`;}
/* v1.91.318 (Man): unlocking the girls' Christmas outfits gets its own popup that says where to change them (a toast was easy to miss) */
function xDressHTML(){const L=xmasOf(G);if(!L)return "";const one=UI.modal&&UI.modal.one,ids=one?[one]:xmasWalkers(G).slice(0,7);
  if(one){const f=G.F[one],ring=LOY_SP.includes(one);return `<h2>🎄 获得圣诞装：${esc(f.name)}！</h2><div class="xdr"><img src="${faceSrc(one,"happy","xmas")}" alt="${esc(f.name)}"></div>
   <p>一起看灯饰走满 ${XW_NEED}天</p><ul class="xwrew">${ring?`<li>🥊 <b>拳台上的比赛服</b> · 资料：${esc(f.name)} › “服装”分页 › 圣诞老人装${f.camp==="player"?"":` <small class="meta">（只有在拳馆时才能穿）</small>`}</li>`:""}
    <li>🖼 <b>场景图和资料</b> · 资料照片下方的“圣诞”按钮</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall" data-v="${one}">马上穿</button><button class="btn ghost" data-act="xdressok">之后再说</button></div>`;}
  const go=ids.find(id=>G.F[id].camp==="player"&&LOY_SP.includes(id))||ids.find(id=>G.F[id].camp==="player")||ids[0];
  return `<h2>🎄 获得女孩们的圣诞装了！</h2><div class="xdr">${ids.map(id=>`<img src="${faceSrc(id,"happy","xmas")}" alt="${esc(G.F[id].name)}">`).join("")}</div>
   <p>一次为所有人解锁，有两种穿法</p>
   <ul class="xwrew"><li>🥊 <b>拳台上的比赛服</b> · 角色 › 点选手 › “服装”分页 › 圣诞老人装 <small class="meta">（在拳馆的卡蒂、茉莉、琳、珀洛伊、珐）</small></li>
    <li>🖼 <b>场景图和资料</b> · 资料照片下方的“圣诞”按钮</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall">让所有人马上穿</button><button class="btn" data-act="xdressgo" data-v="${go}">一个一个选</button><button class="btn ghost" data-act="xdressok">之后再说</button></div>`;}
Object.assign(ACT,{
  evxmas:()=>xmasRun(),
  xdressgo:d=>{const id=d.v,f=G.F[id];UI.tab="people";ACT.fighter({id,v:f&&f.camp==="player"&&f.canon&&KIT_MASK[id]?"look":undefined});ACT.plook({v:"xmas"});},
  xdressall:d=>{let n=0;for(const id of (d&&d.v?[d.v]:xmasWalkers(G))){const f=G.F[id];if(!f||!xmasDressed(id))continue;let did=0;
      if(f.camp==="player"&&LOY_SP.includes(id)&&outfitOk(G,f,"xmas")){f.outfit="xmas";did=1;}
      if(f.canon||(f.camp==="player"&&CHAMP_IDS.includes(id))||id==="prod_B"||id==="pailin"){G.pLook=G.pLook||{};G.pLook[id]="xmas";did=1;}if(id==="prod_B"||id==="pailin"){xlOutOf(id);G.xlOut[id]="xmas";}if(did&&G.newLook)delete G.newLook[id];n+=did;}
    save();toast(`🎄 已穿上圣诞装 ${n}人 · 可以在资料里换回来`);ACT.xdressok();},
  xdressok:()=>{const M=UI.modal||{},nx=M.next;UI.modal=nx?{type:"xmaswalk"}:null;if(M.one){xopenHub();return;}render();},
  xmasintro:()=>{UI.modal=null;xmasOpening(()=>render());},
  xmasend:d=>{const k=+d.v;UI.modal=null;const steps=[];for(let i=0;i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,()=>render(),{bg:"xmas_school",look:"casual"});},
  xmasparty:()=>{UI.modal=null;playScene(xmasParty(G),()=>render(),{bg:"camp_night",look:"xmas"});},
  xmaswalkopen:()=>{UI.modal={type:"xmaswalk"};render();},
  xmaswalk:d=>{const L=xmasOf(G);if(!L||!XMAS_WALK[d.v]||!G.F[d.v])return;UI.modal=null;playScene(xmasWalkScene(d.v),()=>{
    {const id=d.v,td=todayStr();L.wd=L.wd||{};L.wn=L.wn||{};if(L.wd[id]!==td){L.wd[id]=td;L.wn[id]=(L.wn[id]||0)+1;}
     if(!xmasDressed(id)&&L.wn[id]>=XW_NEED){L.dp=L.dp||{};L.dp[id]=1;xmasNewLook([id]);save();UI.modal={type:"xdress",one:id};render();return;}save();}
    if(!L.wall&&xmasWalkers(G).every(id=>L.walk[id])){L.wall=1;G.xmasFree=(G.xmasFree||0)+1;save();toast("🎄 和所有人都看过灯饰了！获得免费圣诞抽卡1次");}
    xopenHub();},{bg:"xmas_lights",look:"xmas"});}});

/* ---------- the Christmas gacha machine (xg:1) — 20 Dec – 4 Jan, cards stay in the album for good ---------- */
const XG_COST=30,XG_PITY=10,XG_HINT="从圣诞抽卡获得（期间 12月4日～1月4日）";
const XT=(n,f,t)=>({n,f,l:"xmas",t}),XNa=t=>({n:"nar",t}),XB=(f,t)=>({n:"prod_B",f,l:"xmas",t}),XPl=(f,t)=>({n:"pailin",f,l:"xmas",t});
Object.assign(CARDS,{
 xg_kati_r:{c:"kati",r:"R",xg:1,t:"缠手带式包装法",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("那天晚上的派对有抽签交换礼物，第一个包好的是卡蒂，包装纸在箱子上缠了好几层，绑得紧紧的"),
  XT("kati","happy","跟比赛前缠手带一样的缠法，手腕三圈，拳头两圈，中间交叉，绝对不会松开！"),
  XNa("十分钟后，抽到那个箱子的丹师傅，正想用牙齿咬开"),
  XT("kati","flustered","……经理，请帮师傅找一把美工刀，我好像缠得太紧了")]},
 xg_mali_r:{c:"mali",r:"R",xg:1,t:"乡村歌版铃儿响叮当",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("阿黛姨的音箱里传出铃儿响叮当，茉莉听了一下，就抓起了卡拉OK的麦克风"),
  XT("mali","happy","这里要像乡村歌一样拉长音哦～，叮叮当～，叮叮当～，哦～呜～哦咿～"),
  XNa("全馆的人一起唱，阿黛姨笑到坐倒在烤肉火锅旁边"),
  XT("mali","flustered","经理，要是有人录影，请跟他说不要传给茉莉的妈妈，会被放到村里的群组的")]},
 xg_rin_r:{c:"rin",r:"R",xg:1,t:"圣诞老人应该是一个团队",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("派对快结束了，桌上满是包装纸的碎屑，琳在桌前计算，每按一次计算器，头上的驯鹿角就晃一下"),
  XT("rin","happy","世界上的孩子大约有二十亿人，如果一个晚上要发完，圣诞老人每秒要发两万个以上"),
  XT("rin","happy","结论只有一个，圣诞老人一个人不可能做到，必须是一个团队"),
  XT("rin","flustered","……就像我们拳馆一样。不是感动的意思，是数学上的结论")]},
 xg_ploy_r:{c:"ploy",r:"R",xg:1,t:"帽子和两条辫子",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珀洛伊每次弯腰夹肉，圣诞帽就会掉下来，两条辫子比帽子还重"),
  XT("ploy","pout","……这顶帽子，没有考虑到头发长的人呢"),
  XNa("阿黛姨从后面走来，从胸前口袋拿出两根红色发夹，把帽子别在两条辫子上"),
  XT("ploy","flustered","……谢谢您，阿姨。呵叻的妈妈，以前也常这样帮我弄")]},
 xg_fah_r:{c:"fah",r:"R",xg:1,t:"圣诞老人的高踢",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("派对进行到一半，有人说，来露一手圣诞老人的招式吧，珐马上站了起来"),
  XT("fah","happy","看清楚哦！圣诞老人版高踢！"),
  XNa("珐的圣诞帽飞了出去，刚好套在拳馆门前的松树顶端，就像瞄准好的一样，大家都鼓掌了"),
  XT("fah","flustered","……是瞄准的啦！珐是想让它飞到星星旁边才踢的！谁敢说是失误，就赏他一肘哦！")]},
 xg_coach_r:{c:"coach",r:"R",xg:1,face:"coach_xmas_face",t:"备用的胡子",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("傍晚回到拳馆，丹师傅把圣诞老人的衣服折好收进箱子，可是，只有那副白色假胡子，不在箱子里"),
  {n:"coach",t:"胡子？丢了，那种蠢东西，谁会留着"},
  XNa("丹师傅想点蚊香，找着打火机，胸前口袋里，露出了一撮白白软软的毛"),
  {n:"coach",t:"……是为了明年，因为占叔的腰还没好，不是我喜欢哦"}]},
 xg_kati_sr:{c:"kati",r:"SR",xg:1,t:"床底下的红色袋子",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("派对之前，你经过卡蒂的房间，门开了一点点，床底下的木箱里，露出一个大大的红色布袋"),
  XT("kati","flustered","啊！经理！还不可以看！……讨厌，进来吧，不过不准告诉任何人哦"),
  XT("kati","happy","我每个月存一点奖金，买了礼物给全馆的人。珀洛伊姐的是毛线手套，这是我织的。琳姐的是新笔记本，珐的是粉红色的缠手带……"),
  XT("kati","flustered","还有，这顶圣诞帽是我自己缝的，要给丹师傅，因为学校的衣服要还……可是，有一边缝歪了"),
  {choice:[{t:"“歪的地方才好，师傅一定会高兴的”",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","真的吗！那，我不重缝了，这样师傅才看得出来是手工的")]},
   {t:"帮忙包剩下的",fx:G=>add(G,"kati","bond",2),then:[XNa("你和卡蒂两个人，坐在地上包礼物，包到快晚上八点。卡蒂绑的缎带太紧，每一条都得用剪刀剪开")]}]},
  XT("kati","flustered","……经理的那份在袋子的最底下，不准用手摸来摸去哦！")]},
 xg_mali_sr:{c:"mali",r:"SR",xg:1,t:"千纸鹤",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("夜已经深了，派对早就结束了，茉莉还盘腿坐在拳馆门前的草席上，一只又一只地折着纸鹤"),
  XT("mali","happy","今天在学校教小朋友折纸鹤，太好玩了，就停不下来了～"),
  XT("mali","pout","听说折一千只，就能实现一个愿望，小时候妈妈教茉莉的。可是茉莉，从来没有折到一千只过，因为每次在那之前，就得去帮忙做要拿去卖的花环"),
  {choice:[{t:"坐下来一起折",fx:G=>add(G,"mali","bond",3),then:[XNa("折了三十只歪歪的纸鹤，茉莉一只都没有丢，全部放进跟自己的纸鹤一样的瓶子里")]},
   {t:"问她今年要许什么愿",fx:G=>add(G,"mali","bond",2),then:[XT("mali","flustered","秘密～。只告诉你，是猜也的妈妈新家的事……还有另外一个，不准问")]}]},
  XT("mali","flustered","经理，茉莉觉得今晚，自己收到的礼物最多，为什么呢？")]},
 xg_rin_sr:{c:"rin",r:"SR",xg:1,t:"没有计算过的卡片",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("大家在抢烤肉火锅的肉的时候，琳站在拳馆角落的灯串下，胸前抱着一张手工卡片"),
  XT("rin","flustered","……中午，学校的孩子们做卡片给丹师傅，我试着模仿，却做得左右不对称，不应该给任何人看"),
  XT("rin","happy","不过根据统计，手工卡片被保存的时间，大约是市售卡片的三倍，所以……我做给你"),
  {choice:[{t:"在琳面前打开来看",fx:G=>add(G,"rin","bond",3),then:[XNa("里面用工整的字写着：“谢谢你，一次都没有问过我为什么总是在计算。”琳别过脸去，头上的角晃了一下")]},
   {t:"等一下一个人的时候再打开",fx:G=>add(G,"rin","bond",2),then:[XT("rin","happy","……正确的选择，这样我就不用看到你读的时候的表情了")]}]},
  XT("rin","flustered","这张卡片的事，我不会记录在工作的表格里")]},
 xg_ploy_sr:{c:"ploy",r:"SR",xg:1,t:"呵叻的圣诞节",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("珀洛伊抬头看着百货公司前的圣诞树，看了好久，手里的热可可，一口都还没有喝"),
  XT("ploy","happy","我们呵叻的家，没有什么圣诞树，只有妈妈缠在柱子上的一条灯串"),
  XT("ploy","pout","派琳去曼谷的那年，那条灯串有一半不亮了，没有人去修"),
  {choice:[{t:"买一条灯串给珀洛伊",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","……我要缠在房门前的柱子上，没有树也没关系")]},
   {t:"再一起看一会儿这棵树",fx:G=>add(G,"ploy","bond",2),then:[XNa("珀洛伊什么都没说，把热可可喝完了，不过，往你这边靠近了半步")]}]},
  XT("ploy","flustered","今年，我的灯，已经没有熄灭了")]},
 xg_fah_sr:{c:"fah",r:"SR",xg:1,t:"松树顶端的星星",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("派对开始之前，拳馆门前的小松树缠好了灯串，只差顶端的星星，珐拿着金色的纸星星，双手叉腰站着"),
  XT("fah","happy","这种梯子，不用谁来扶！珐自己一个人爬！这么矮的树，用踢的都踢得到！"),
  XNa("珐爬到最上面一阶的时候，梯子开始往跟珐一样的方向歪过去"),
  {choice:[{t:"在下面扶住梯子",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","要扶好哦！掉下来的话，你要接住珐！……才不是想被你接住哦！")]},
   {t:"把珐抱起来，让她从下面放星星",fx:G=>add(G,"fah","bond",2),then:[XT("fah","flustered","哈！？喂！……好、好啦，放好了！快放珐下来！现在！")]}]},
  XT("fah","happy","顶端的星星是珐，周围的灯是其他人，嗯，很公平！")]},
 xg_by_sr:{c:"prod_B",r:"SR",xg:1,xlg:1,t:"笔记本的24日",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("白钰坐在拳馆门前的台阶上，翻开第十三本笔记本，12月24日那一页，还是空白的"),
  XB("happy","每天，我都写练了什么、练了几次，今天没有练习，不知道该写什么"),
  XB("flustered","奶奶以前说过，没有东西可数的日子，就数对你笑的人"),
  {choice:[{t:"“那，今天就数数看吧”",fx:G=>add(G,"prod_B","bond",3),then:[XB("happy","四十二个人，还有努老师，阿黛姨，全馆的人……还有，你")]},
   {t:"在笔记本上帮她写一行",fx:G=>add(G,"prod_B","bond",2),then:[XNa("你写下“今天，白钰是圣诞老人”。白钰读了，没有擦掉")]}]},
  XB("flustered","……这一页，我不会撕掉")]},
 xg_pl_sr:{c:"pailin",r:"SR",xg:1,xlg:1,t:"没有数据的礼物",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("派琳递出一个用银色纸包着的小箱子，缎带底下，用非常小的字，写着珀洛伊的名字"),
  XPl("happy","可以帮我交给珀洛伊吗？请不要说是谁送的"),
  XPl("flustered","里面是灯串，跟妈妈以前缠在呵叻家里柱子上的很像……一模一样的我找不到，网络上也没有数据"),
  {choice:[{t:"“还是你自己给她比较好”",fx:G=>add(G,"pailin","bond",3),then:[XPl("flustered","……明年吧。今年，只要能送到就好")]},
   {t:"默默收下箱子",fx:G=>add(G,"pailin","bond",2),then:[XNa("派琳点了一下头，没有回头，走回黑色面包车去了")]}]},
  XPl("happy","圣诞快乐，诗里猜拳馆的经理")]},
 xg_team_ssr:{c:"kati",r:"SSR",xg:1,t:"诗里猜拳馆的圣诞老人",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("除夕夜，大家又在拳馆门前围着烤肉火锅，旁边有一个装着签的红色箱子"),
  {n:"coach",l:"xmas",t:"抽签交换礼物，不喜欢也不准抱怨哦，我的预算是一百五"},
  XT("fah","happy","珐，抽到丹师傅的！……缠手带两卷。师傅，这是练习用品吧，才不是礼物！"),
  XT("rin","happy","我是茉莉的，装在玻璃瓶里的干燥茉莉花，标签写着“我们拳馆的味道”……满分"),
  XT("ploy","flustered","……我是卡蒂的，手织的毛线手套，左边的大拇指比右边长一点，我每天都会戴"),
  XT("mali","happy","茉莉是琳姐的！练习表的笔记本……可是打开一看，星期天那页，全部都写着“休息”～"),
  XT("kati","flustered","我抽到经理的……是什么我不说，我要好好收起来"),
  {n:"coach",l:"xmas",t:"来，再靠近一点，我来拍……我不用入镜，相机会坏掉"},
  XNa("丹师傅手机的闪光灯亮了，诗里猜拳馆的女孩们，第一张穿圣诞老人装的大合照，大家都比着耶，只有珀洛伊，比了大概一半的耶")]}});
Object.assign(CARD_ART,{xg_kati_sr:{f:"sr_xg_kati",at:1},xg_mali_sr:{f:"sr_xg_mali",at:1},xg_rin_sr:{f:"sr_xg_rin",at:1},xg_ploy_sr:{f:"sr_xg_ploy",at:1},xg_fah_sr:{f:"sr_xg_fah",at:2},
 xg_by_sr:{f:"sr_xg_by",at:1},xg_pl_sr:{f:"sr_xg_pl",at:1},xg_team_ssr:{f:"ssr_xg_team",at:8}});
const xmasPool=G=>Object.keys(CARDS).filter(k=>CARDS[k].xg&&cardOpen(G,k));
function xmasPull(G){const free=(G.xmasFree||0)>0;if((!xmasOn()&&!(free&&xmasPlay()))||(!free&&(G.dust||0)<XG_COST))return null;if(free)G.xmasFree--;else G.dust-=XG_COST;
  G.xgPity=(G.xgPity||0)+1;G.xgPulls=(G.xgPulls||0)+1;G.cards=G.cards||{};const pool=xmasPool(G),by=r=>pool.filter(k=>CARDS[k].r===r);
  const x=srand(G,(G.xgPity*191+G.xgPulls*13)|0),pity=G.xgPity>=XG_PITY;let r=pity?"SSR":gbRoll("xmas",x);if(r==="SSR")G.xgPity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}if(!L.length)L=by("R");if(!L.length)L=by("N");const id=L[Math.floor(srand(G,G.xgPulls*97+7)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};}
  res.xmas=1;return res;}
function xmasGachaHTML(){const all=xmasPool(G).length;if(xmasSoon())return `<div class="gacha loyg xmg-box soon"><span><b class="goldt">圣诞抽卡</b> <small>12月4日至1月4日开放 · 圣诞装卡片 ${all}张 · 可以先存星屑</small></span><button class="btn sm" disabled aria-disabled="true">🔒 12月4日开放</button></div>`;
  if(!xmasOn())return "";const own=xmasPool(G).filter(k=>(G.cards||{})[k]).length,free=G.xmasFree||0;
  return `<div class="gacha loyg xmg-box"><span><b class="goldt">圣诞抽卡</b> <small>只到1月4日 · 圣诞装卡片 ${own}/${all} 张 · SSR保底还差 ${Math.max(1,XG_PITY-(G.xgPity||0))} 次${free?` · 免费抽 ${free} 次`:""}</small></span><button class="btn sm gold" data-act="gopen" data-v="xmas">🎄 圣诞抽卡 ${free?"免费":XG_COST+"✦"}</button></div>`;}

/* ---------- v1.91.288 (Man): the Christmas Day brawl with the Gold Helmet's fake Santas + Tum the reindeer thief ----------
   Both open once the school party is done (L.runs>0). The fake Santas: three bouts in a row from 25 Dec (once a real day),
   one girl per bout, lose and the night ends. Tum: one 2-round bout once a real day for the whole festival. No injuries (ev bouts). */
const xgangFrom=()=>xmasYr()+"-12-25";
/* v1.91.319 (Man): the round-up opens after three days of handing out gifts (the 25th was too late — everyone is busy that day); the 25th still opens it for everyone */
const xgDays=L=>L?(L.gdays!=null?L.gdays:(L.runs||0)):0,xgL=()=>typeof G!=="undefined"&&G?xmasOf(G):null;
/* v1.91.319 (Man): with the gift game replayable, the round-up opens once the gifts reach the top step ("นวมคู่แรก") on at least the second day of handing out gifts — keeps a reason to come back tomorrow; the 25th opens it for everyone */
/* v1.91.474 (Man, 15 Dec): PostHog showed 13 of 17 players hand out gifts on one day only, so the round-up never opened for them — reaching the top step is enough now */
const XG_DAYS=1,xgDaysLeft=()=>Math.max(0,XG_DAYS-xgDays(xgL()));
const xgangOpen=()=>!liveEvOff()&&(evTest()||(((xgL()||{}).tier||0)>=3&&xgDaysLeft()<=0)||todayStr()>=xgangFrom());
const xgNeed=()=>((xgL()||{}).tier||0)>=3?"明天再来发":"达到发礼物评级“{t}”".replace("{t}",XMAS_TIERS[2].n);
const xgangReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasPlay()&&xgangOpen();};
const xgangHot=G=>{const L=xmasOf(G);return xgangReady(G)&&L.gday!==todayStr()&&!(L.grun&&!L.grun.done);};
const xtumReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasOn()&&L.tday!==todayStr();};
const xmasHot=G=>{const L=xmasOf(G);if(!L)return false;const t=todayStr();if(L.day===t||L.gday===t)return false; /* Man: the letter stops glowing once you have played something today */return xmasReady(G)||xgangHot(G);};
/* a bout left half-way (app closed mid-fight) never reaches its callback — sweep any leftover event foes before building new ones */
const xmasSweep=G=>{for(const k of Object.keys(G.F))if(/^q_evx/.test(k))delete G.F[k];};
function xmasFoe(G,f,kind,mul,name,sprite,id,lv,tint){const K=QK[kind],target=Math.max(6,thiefBase(G,f)*mul),t=Math.min(19.5,target),rng=mulberry32((G.seed^0x5a7a)+absWeek(G)*31+lv*7);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);
  const o=baseFighter(id,{name,full:name,div:"X",camp:"quest",color:K.color,potential:t+2,a});o.vet=Math.min(12,Math.max(0,target-ovr(a)));
  o.nlsk=QSK.gang.slice(0,lv);o.sprite=sprite;if(tint!=null)o.tintHue=tint;o.kind=kind;o.grp="gang";o.lvl=campLv(G)+lv;o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
const xmasPool2=()=>{const R=roster(G).filter(f=>!f.injury);return R.length?R:roster(G);};
const xSay=(id,f,t)=>G.F[id]&&G.F[id].canon?{n:id,f,l:"xmas",t}:{n:"nar",t:`${G.F[id]?G.F[id].name:""}站上拳台`};
/* the gang */
/* v1.91.288 (Man): the gang has been beaten before, so they don't call anyone out — they try to blend into the crowd and slip away,
   get spotted and cornered by the old city wall, and only then fight their way out. No ring: the bouts happen on the square itself.
   Man: run it like the Loy Krathong gauntlet he liked — nine helmets in Santa suits, three girls, three bouts each in a row,
   health and stamina only partly back between bouts, the next girl steps in when one falls; score tiers bronze / silver / gold (gold needs the boss). */
const XLAD=["gang1","gang1","gang2","gang2","gang3","gang3","gang4","gang6","gang5"];
const XSANTA={gang1:"假圣诞老人 红头盔",gang2:"假圣诞老人 黑夹克",gang3:"假圣诞老人 黑红头盔",gang4:"银头盔圣诞老人",gang6:"金黑头盔圣诞老人",gang5:"金盔老大（黄金圣诞老人）"};
const XG_TAUNT={gang1:"我只是普通的圣诞老人啦！……不信？好啊，抓得到就来抓啊！",gang2:"圣诞老人衣服底下的皮夹克，热得我快死了，你还想叫我脱掉吗！",
 gang3:"我堂堂副团长怎么可能逃跑！……刚才那是快走！",gang4:"圣诞帽底下的银头盔，为了今晚，我擦了一整夜，不准留下拳印",
 gang6:"想去老大那里，先打倒我这个左右手再说，就算穿着圣诞老人的衣服，我也不会手软"};
const XG_BOSS_IN=[{n:"nar",t:"手下们用尽力气，坐倒在砖地上。金盔老大扯下假胡子丢掉，把募款箱紧紧夹在腋下"},
 {n:"npc",who:"金盔老大",img:"gang5_xmas",t:"去年在河边，输给你们拳馆！今晚，这个箱子绝对不会交出去！"}];
const XG_TIERS=[["gold","金",1200,60,5000],["silver","钱",800,40,2000],["bronze","铜",400,20,0]];
const xgTier=(sc,boss)=>{for(const T of XG_TIERS)if(sc>=T[2]&&(T[0]!=="gold"||boss))return T;return null;};
const XGANG_REPLY={kati:"那是学校孩子们的钱！请马上还来！",mali:"哪里会有抢孩子钱的圣诞老人啊～。茉莉送的礼物，是手肘哦",
 rin:"箱子上没有团体登记编号，也没有收据，违规三件，你们已经逃不掉了",ploy:"……那边是死路，跑也没用",fah:"又想逃！在广场正中央，珐要把那胡子踢飞！",
 prod_B:"你们募到的钱，我数过了，三万两千四百铢，全部还来",pailin:"根据数据，真正的圣诞老人不戴头盔"};
const XGANG_IN=[{n:"nar",bg:"xmas_gate",t:"星期六晚上，塔佩门的广场，挤满了来看灯饰的人，好几个圣诞老人拿着红色募款箱走来走去，箱子上写着“为了香山村学校的孩子们”"},
 {n:"npc",who:"阿黛姨",t:"等一下……香山村学校？努老师没有说过有拜托人募款啊"},
 {n:"rin",f:"pout",l:"xmas",t:"中间那个圣诞老人的帽子，鼓得很不自然，底下有又圆又硬的东西……金色的"},
 {n:"nar",t:"那个圣诞老人发现了你们，慌忙转过身，把帽子重新拉低，对旁边的圣诞老人小声说了些什么"},
 {n:"npc",who:"假圣诞老人",img:"gang5_xmas",t:"（小声）是诗里猜拳馆……！散开，自然一点，慢慢走，不要跑，装成普通的圣诞老人，呵……呵……"},
 {n:"nar",t:"圣诞老人一行抱着募款箱，一点一点混进人群，可是每个出口都被看灯的人堵住了，最后被逼到城墙边"},
 {n:"npc",who:"金黑头盔圣诞老人",img:"gang4_xmas",t:"老大！后面是墙！已经逃不掉了！"},
 {n:"npc",who:"金盔老大",img:"gang5_xmas",t:"……好吧！反正都露馅了！一个一个上，突破的人，就抱着箱子全部带走！"},
 {n:"coach",l:"xmas",t:"人群已经围成一圈了，不需要什么拳台，三个人上，一个人打三场，力气用尽就换下一个接手"}];
/* later nights: the gang tries a new disguise each time, gets spotted again */
const XGANG_RE=[["假圣诞老人们移到广场的另一个角落募款，这次圣诞帽上面，还戴着黑墨镜","老子不是老大！是戴墨镜的圣诞老人！……可恶，又露馅了！围上去！"],
 ["假圣诞老人的募款箱，改成“为了塔佩门的流浪猫”，可是拿箱子的人，圣诞帽底下还是戴着头盔","猫也是要吃饭的！……不要用那种眼神看我！上！"],
 ["假圣诞老人帮又出现了，这次全员都打扮成驯鹿","阿墩说，驯鹿最自然！……阿墩那家伙，竟敢骗我！"],
 ["过了新年，假圣诞老人换成了财神爷的衣服，箱子是同一个，重新漆成了金色","衣服换了！季节也换了！为什么还是认得出来啊！"]];
const xgangIntro=L=>{if(!L.gtry)return XGANG_IN;const R=XGANG_RE[(L.gtry-1)%XGANG_RE.length];
  return [{n:"nar",bg:"xmas_gate",t:R[0]},{n:"npc",who:"金盔老大",img:"gang5_xmas",t:R[1]},{n:"coach",l:"xmas",t:"跟往常一样三个人，上吧"}];};
const XGANG_WIN=[{n:"nar",bg:"xmas_gate",t:"金盔老大倒在砖地上，假胡子飞出去，挂在圣诞树上，广场的人群爆出热烈的掌声"},
 {n:"npc",who:"金盔老大",img:"gang5_xmas",t:"募款箱……拿去！全部拿去！可是头盔不给！"},
 {n:"npc",who:"阿黛姨",t:"我已经打电话给努老师了！她说，这些钱全部会变成学校每个孩子的鞋子！"},
 {n:"coach",l:"xmas",t:"……呵、呵、呵，今年诗里猜拳馆的圣诞老人，发了两次礼物啊"}];
const XGANG_LOSE=[{n:"nar",bg:"xmas_gate",t:"假圣诞老人帮突破人群，抱着募款箱，消失在城墙旁边的巷子里"},
 {n:"npc",who:"阿黛姨",t:"没事的，才那么一点，连头盔钱都不够，一定还会再来这个广场募款的，阿姨也陪你们一起埋伏"}];
function xgangHTML(){const L=xmasOf(G);if(!L)return "";const R=L.grun;
  const head=`<h2>🎅 包围假圣诞老人作战 · 塔佩门</h2><p class="meta">三个人，每人连打3场，比赛之间体力不会完全恢复，输了就换下一位选手 · 最后的对手是金盔老大（3回合） · 不会受伤 · 全员穿圣诞装出战</p>`;
  const ladder=cur=>`<div class="gl">${XLAD.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}_xmas"></canvas><span><b>${i+1}. ${esc(XSANTA[k])}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"跳过（前一位选手已败）":i===8?"老大 · 3回合":"2回合"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=xmasPool2(),P=L.gpick||[],need=Math.min(3,pool.length);
    return head+`<p><b>选择选手顺序</b> <small class="meta">（${P.length}/${need}）点击排列上场先后</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="xgpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">拳馆选手不足3人，因此同一位选手会再次上场（每次重新上场体力全满）</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="xgstart" ${P.length<need?"disabled":""}>开始包围</button><button class="btn" data-act="closeModal">先不要</button></div>
      <p class="meta">各等级首次奖励：铜 ${XG_TIERS[2][2]}＋星屑 ✦ ${XG_TIERS[2][3]} · 银 ${XG_TIERS[1][2]}＋星屑 ✦ ${XG_TIERS[1][3]} + ${fmt(XG_TIERS[1][4])} · 金 ${XG_TIERS[0][2]}，并打倒老大，星屑 ✦ ${XG_TIERS[0][3]} + ${fmt(XG_TIERS[0][4])}${L.gbest?` · 最佳 ${L.gbest}`:""}</p>${ladder(-1)}`;}
  if(R.done){const T=xgTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">总分</p><p class="gsc num">${R.score}</p>${T?`<span class="pill gold">等级：${T[1]}</span>`:`<span class="pill">尚未达到奖励等级（铜 ${XG_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}<p class="meta">最佳 ${L.gbest||0} · 金级需要 ${XG_TIERS[0][2]}，并打倒金盔老大</p></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgretry">再包围一次</button><button class="btn" data-act="closeModal">关闭</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">分数 <b class="goldt num">${R.score}</b> · 第${R.slot+1}位 /3 · 第${R.k+1}场 /9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>战力 ${Math.round(R.hp)} · 体力 ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgfight">开始第${R.k+1}场</button><button class="btn" data-act="xgquit">到此为止（保留目前分数）</button></div>${ladder(R.k)}`;}
/* lines between bouts: the corner story on the first bout, each helmet's first taunt, the hand-over when the next girl steps in, the boss's own entrance */
function xgBanter(L,R,f){const S=[],kind=XLAD[R.k];R.seenK=R.seenK||{};
  if(R.k===0&&R.j===0&&!R.intro){R.intro=1;S.push(...xgangIntro(L));L.gtry=(L.gtry||0)+1;}
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"xmas",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name}退出圈子，击掌交棒`});
    S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"xmas",t:LOY_IN[f.id]}:{n:"nar",t:`${f.name}踏进圈子中央，接替`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...XG_BOSS_IN);S.push(XGANG_REPLY[f.id]?xSay(f.id,"angry",XGANG_REPLY[f.id]):{n:"nar",t:`${f.name} 没有回答，只是举起了防守`});}
    else S.push({n:"npc",who:XSANTA[kind],img:QK[kind].sprite+"_xmas",t:XG_TAUNT[kind]});}
  return S;}
function xgFoe(R,f){const kind=XLAD[R.k],id=evGang(G,R.k,f),o=G.F[id];o.sprite=QK[kind].sprite+"_xmas";o.name=o.full=XSANTA[kind];return id;}
function xgNextSlot(L,R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)xgFinish(L,R);}
function xgFinish(L,R){R.done=true;if(L.gpd!==todayStr()){L.gpd=todayStr();xpAdd(G,Math.min(250,Math.floor(R.score/6)),"包围假圣诞老人作战");} /* joy points once a day; replays stay free */L.gruns=(L.gruns||0)+1;L.gbest=Math.max(L.gbest||0,R.score);R.got=[];L.gtiers=L.gtiers||{};
  const T=xgTier(R.score,R.boss);
  if(T){for(const X of XG_TIERS.slice(XG_TIERS.indexOf(T)))if(!L.gtiers[X[0]]){L.gtiers[X[0]]=1;G.dust=(G.dust||0)+X[3];G.cash+=X[4];G.rep+=X[0]==="gold"?1:.3;
      R.got.push(`等级：${X[1]}首次：星屑 ✦ +${X[3]}${X[4]?` · 金钱 +${fmt(X[4])}`:""}`);
      {const d=XG_MED_DEC[X[0]];if(d&&xUnlockDec(d[0],d[1]))R.got.push(`🏮 拳馆装饰“${CAMP_DECOR[d[0]].items[d[1]].name}”`);}}
    if(!R.got.length&&L.gdd!==todayStr()){L.gdd=todayStr();G.dust=(G.dust||0)+5;R.got.push("今天第一次包围：星屑 ✦ +5");}}
  if(R.boss)L.gwin=(L.gwin||0)+1;
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();
  const sc=R.boss?XGANG_WIN:XGANG_LOSE;R.endSeen=0;
  playScene(R.boss&&L.gwin>1?[sc[0],sc[sc.length-1]]:sc,()=>{UI.modal={type:"xmasgang"};render();},{bg:"xmas_gate",look:"xmas"});}
function xgAfter(){const L=xmasOf(G),R=L&&L.grun,F=LASTF;if(!R||!F){UI.modal={type:"xmasgang"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`KO胜 第${F.round}回合 `:"点数胜";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="平";}else txt=/KO|น็อก/.test(r.type||"")?`KO负 第${F.round}回合 `:"判定负";
  R.log[R.k]={res,pts,txt};R.score+=pts;const f=G.F[R.order[R.slot]];if(f&&f.camp==="player")gainXP(G,f,res==="W"?12:4);
  if(res==="L")xgNextSlot(L,R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20);R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.k>=9)xgFinish(L,R);else if(R.j>=3)xgNextSlot(L,R);}
  save();if(!R.done){UI.modal={type:"xmasgang"};render();}}
/* Tum (green balaclava) and his little brother Tuy (red balaclava, the tougher one — same as Loy Krathong) take turns: one reindeer a night, Man's portraits and sprites */
const XTUM={name:"阿墩（驯鹿）",img:"thief_xmas",sprite:"thief_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"半夜，拳馆后面传来叮铃铃的铃铛声，一个有两只角的影子，拖着红色的礼物袋，往围栏走去"},
  {n:"npc",who:"阿黛姨",t:"阿墩！！水灯节捞零钱还不够，圣诞节又变成驯鹿来偷礼物啊！"},
  {n:"npc",who:"阿墩（驯鹿）",img:"thief_xmas",t:"圣诞老人不是都有拉雪橇的驯鹿吗！我就是驯鹿，所以可以把东西拉走！想拿回去，就追上来啊！"}],
 re:[["阿墩又来了，这次脖子上的铃铛，多了三个","我可是带路的驯鹿！这些铃铛是用来告诉大家路的，不是用来告诉大家我来了！"],
  ["阿墩站在拳馆门前，纸牌子上写着“驯鹿代为保管礼物”","我是来帮忙搬的！哪个圣诞老人没有驯鹿啊！"],
  ["阿墩用不知道谁的口红，把鼻子重新涂红了才来","今晚的我是鲁道夫！真正的红鼻子驯鹿，要最大的礼物！"],
  ["阿墩穿着刚洗好的驯鹿装来了，有柔顺剂的香味","阿黛姨叫我洗碗，我就洗了！可是洗完之后，我打算顺便把袋子也带走！"]],
 win:[{n:"nar",bg:"camp_night",t:"阿墩一屁股坐在地上，一只角歪了，礼物袋滚了回来"},
  {n:"npc",who:"阿墩（驯鹿）",img:"thief_xmas",t:"……我也只是想要礼物而已，从来没有一次，收过别人的礼物"},
  {n:"npc",who:"阿黛姨",t:"好了好了！那今晚就跟我们一起围着烤肉火锅吧，明天来店里帮忙洗碗，然后去找一份正经的工作！"}],
 lose:[{n:"nar",bg:"camp_night",t:"阿墩跳过围栏，袋子半路破了，礼物散落在巷子里"},
  {n:"npc",who:"阿墩（驯鹿）",img:"thief_xmas",t:"啊！我的！！……明天我还会来的！"},{n:"npc",who:"阿黛姨",t:"大部分都捡回来了，没事的"}]};
const XTUY={name:"阿堆（驯鹿）",img:"thief2_xmas",sprite:"thief2_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"今晚拳馆后面也响起了铃铛，不过今天的驯鹿，用红色毛线帽遮住脸，在礼物堆上，把手指放在嘴边"},
  {n:"npc",who:"阿黛姨",t:"是阿墩的弟弟阿堆吧！因为哥哥每天晚上都被抓，又换弟弟来了吗！"},
  {n:"npc",who:"阿堆（驯鹿）",img:"thief2_xmas",t:"嘘……哥哥太嫩了，真正的驯鹿，就要像我一样安静，对自己的身手有信心，就来拿回去吧！"}],
 re:[["阿堆回来了，这次拿着比哥哥的袋子大一倍的绿色布袋","哥哥的袋子太小，所以我带大的来，一次就能全部搬走！"],
  ["阿堆从屋顶偷溜进来，脖子上的铃铛用布包着，不让它响","这次没有铃声！……为什么又露馅了！啊，角勾到电线了"],
  ["阿堆本来要跟哥哥阿墩一起来的，可是阿墩在阿黛姨的店里洗碗，没有来","哥哥已经不干了！才一盘烤肉火锅就被收买了！我才不会被收买！"]],
 win:[{n:"nar",bg:"camp_night",t:"阿堆翻倒在地，红色毛线帽滑下来遮住眼睛，礼物袋从手里滚了过来"},
  {n:"npc",who:"阿堆（驯鹿）",img:"thief2_xmas",t:"……好啦，我投降，不过，也可以像哥哥一样，给我吃烤肉火锅吗？"},
  {n:"npc",who:"阿黛姨",t:"兄弟两个一起来吧！明天两个人一起洗碗！"}],
 lose:[{n:"nar",bg:"camp_night",t:"阿堆蹬了一下墙，无声无息地跳过围栏，礼物也少了半袋"},
  {n:"npc",who:"阿堆（驯鹿）",img:"thief2_xmas",t:"嘘……我就说我跟哥哥不一样吧！"},{n:"npc",who:"阿黛姨",t:"没事的，我看到他往市场跑了，明天阿姨去帮你们拿回来"}]};
XTUM.line={kati:"那个袋子里的，全部都是我包的！请马上放下来！",mali:"哪里有喝酒喝到鼻子红红的驯鹿啊～，请把袋子还来",rin:"真正的驯鹿时速80公里，你不到十公里，逃跑也没用",
  ploy:"……先把角拿下来，会断掉的",fah:"假驯鹿！珐要踢到你的角掉下来为止！",prod_B:"那个袋子里有14个，是我包的，放下",pailin:"拳馆门前的摄像机，全部都拍到了哦"};
XTUY.line=XTUM.line;
/* nights go Tum, Tuy, Tum, Tuy… — the first visit of each plays the full set-up, later ones a new excuse */
const xthief=L=>(L.tumC||0)%2?XTUY:XTUM;
const xtumPre=L=>{const T=xthief(L),n=Math.floor((L.tumC||0)/2);if(!n)return T.pre;const R=T.re[(n-1)%T.re.length];
  return [{n:"nar",bg:"camp_night",t:R[0]},{n:"npc",who:T.name,img:T.img,t:R[1]}];};
function xtumHTML(){const L=xmasOf(G),T=L?xthief(L):XTUM,tuy=T===XTUY;return `<h2>🦌 追捕驯鹿：${T.name.split(" ")[0]}</h2><p class="meta">2回合比赛，不会受伤 · 赢了有EXP、钱和星屑 ✦（输了也有安慰的星屑） · 强度随派出的选手提升${tuy?" · 阿堆比哥哥强一点":""} · 阿墩和阿堆轮流来，一天一次</p>
  <div class="gpick">${xmasPool2().map(f=>`<button class="gpk" data-act="xtumgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">以后再说</button></div>${L&&L.tumN?`<p class="meta">已抓到假驯鹿 ${L.tumN}次</p>`:""}`;}
function xtumGo(fid){const L=xmasOf(G);const f=G.F[fid];if(!L||!f||!xtumReady(G))return;UI.modal=null;xmasSweep(G);const T=xthief(L),tuy=T===XTUY,P0=xtumPre(L);L.tumC=(L.tumC||0)+1;L.tday=todayStr();save();
  const pre=[...P0,T.line[fid]?xSay(fid,"angry",T.line[fid]):{n:"nar",t:`${f.name}往围栏那边追了出去`}];
  playScene(pre,()=>{const qid=xmasFoe(G,f,"gang1",tuy?THIEF_SCALE.mt:THIEF_SCALE.m,T.name,T.sprite,"q_evxtum",tuy?2:1);
    openFight2({id:"bxtum",a:fid,b:qid,week:G.week,tier:"evxmas",rounds:2,ev:1,xev:1,bg:"bg_camp_night.webp"},()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A";delete G.F[qid];
      const yr=G.season||1,xp=win?30+10*yr+(tuy?10:0):10,du=win?(tuy?7:5):1,cash=win?(tuy?500:300):0;if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;G.cash+=cash;if(win)L.tumN=(L.tumN||0)+1;(G.mail||[]).forEach(m=>{if(m.ev==="xtum"&&!m.done)m.done=true;});xpAdd(G,win?60:20,"追捕假驯鹿");save();
      const rw=[cash?`资金 +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`星屑 ✦ +${du}`].filter(Boolean).join(" · ");
      playScene([...(win?T.win:T.lose),{n:"nar",t:(win?`已抓到假驯鹿 ${L.tumN} 次 · `:"")+rw}],()=>{AU.startMusic("hub");UI.tab="home";render();},{bg:"camp_night",look:"xmas"});});},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{
  xgopen:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;for(const k of ["gang1","gang2","gang3","gangsilver","gang4","gang5"])img(k+"_xmas_sheet.webp");if(!L.grun||L.grun.done){L.grun=null;L.gpick=[];}UI.modal={type:"xmasgang"};render();},
  xgpick:d=>{const L=xmasOf(G);if(!L)return;const P=L.gpick=L.gpick||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<Math.min(3,xmasPool2().length))P.push(d.v);render();},
  xgstart:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;const P=(L.gpick||[]).filter(id=>G.F[id]);if(!P.length)return;xmasSweep(G);
    L.grun={order:[0,1,2].map(i=>P[i%P.length]),slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};L.gday=todayStr();save();ACT.xgfight();},
  xgfight:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=xgFoe(R,f);
    const bk={id:"bxg"+R.k,a:f.id,b:qid,week:G.week,tier:"evxmas",rounds:R.k===8?3:2,ev:1,xev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_xmas_gate.webp"};
    UI.modal=null;const go=()=>openFight2(bk,xgAfter),S=xgBanter(L,R,f);save();if(S.length)playScene(S,go,{bg:"xmas_gate",look:"xmas"});else go();},
  xgquit:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;xgFinish(L,R);},
  xgretry:()=>{const L=xmasOf(G);if(!L)return;L.grun=null;L.gpick=[];render();},
  xtumopen:()=>{if(!xtumReady(G))return;for(const k of ["thief_xmas","thief2_xmas"])img(k+"_sheet.webp");UI.modal={type:"xmastum"};render();},
  xtumgo:d=>xtumGo(d.v)});
/* v1.91.288 (Man): seven more Christmas cards — 21 in the machine */
const XC2=(n,f,t)=>({n,f,l:"casual",t});
Object.assign(CARDS,{
 xg_by_r:{c:"prod_B",r:"R",xg:1,xlg:1,t:"数烤肉火锅",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("白钰坐在烤肉火锅旁边，用筷子把肉一片一片排成一直线"),
  XB("happy","一次十二片，同时烤好，刚刚好一个人两片"),
  XNa("珐突然夹走了三片，白钰盯着珐的脸看了好久"),
  XB("flustered","……写下来了，珐欠我一片肉")]},
 xg_pl_r:{c:"pailin",r:"R",xg:1,xlg:1,t:"圣诞帽的数据",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("派琳站在离派对圈子刚好三步的地方，拿着一杯汽水，没有喝"),
  XPl("happy","我不是来参加派对的，我是来调查，这间拳馆的成绩为什么每个月都上升"),
  XNa("珀洛伊走过来，什么都没说，把圣诞帽戴在姐姐头上，又走回锅边去了"),
  XPl("flustered","……第一项数据：这里的人，问之前就先行动")]},
 xg_mali_school:{c:"mali",r:"SR",xg:1,ci:"mali_casual",face:"mali_casual_face",t:"纸鹤教室",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("礼物比预定早三十分钟就发完了，努老师递来一叠色纸，“可以再陪孩子们玩一下吗？”"),
  XC2("mali","happy","大家一起来折纸鹤吧～，茉莉姐姐是拳馆里最厉害的哦！"),
  {n:"npc",who:"小珠 二年级",t:"姐姐，为什么我的纸鹤头朝下？"},
  XC2("mali","flustered","啊……那只在低头找虫虫哦！是全教室最勤劳的纸鹤"),
  {choice:[{t:"帮还不会折的孩子",fx:G=>add(G,"mali","bond",3),then:[XNa("你折的纸鹤全部都是头朝下栽下去的样子，被孩子们取名叫“大圣诞老人的纸鹤”，茉莉笑到擦眼泪")]},
   {t:"拍茉莉和孩子们的照片",fx:G=>add(G,"mali","bond",2),then:[XNa("照片里的茉莉坐在孩子们中间，手里满满的色纸，笑得比赢了任何一场比赛都开心")]}]},
  XC2("mali","happy","经理，明年茉莉也想来教折纸鹤，不用发礼物也没关系哦～")]},
 xg_kati_sr2:{c:"kati",r:"SR",xg:1,t:"圣诞夜的拳头",hint:XG_HINT,bg:"xmas_gate",need:()=>false,steps:[
  XNa("塔佩门的广场，看灯饰的人停下脚步，围成一个圆圈，正中央，是穿圣诞老人装的卡蒂，和被逼到城墙前的假圣诞老人帮"),
  XT("kati","flustered","经理……比到现在为止打过的任何比赛，人都多。没有拳台，也没有裁判，而且，我还穿成这样"),
  XT("kati","happy","不过没问题，那个箱子里的钱，是昨天拿到礼物的孩子们的，我一定会拿回来"),
  {choice:[{t:"“在砖地上也能打，跟平常一样”",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","好！跟平常一样！……除了裙子以外，高踢就先不要了")]},
   {t:"帮卡蒂缠手带",fx:G=>add(G,"kati","bond",2),then:[XNa("手腕三圈，拳头两圈，中间交叉，是卡蒂教全馆的人的缠法，卡蒂握了握拳头，点了点头")]}]},
  XT("kati","happy","圣诞快乐，各位假圣诞老人！请先把箱子放下来哦！")]},
 xg_rin_sr2:{c:"rin",r:"SR",xg:1,t:"没有收据的募款箱",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("抓到假圣诞老人之后，琳把红色募款箱搬到护城河边的长椅上，一手拿着计算器，开始数"),
  XT("rin","happy","三万两千四百铢，还有三颗纽扣，和一张后两位中奖的彩票"),
  XT("rin","pout","竟然有人往募款箱里放纽扣……人类，是最难预测的数据"),
  {choice:[{t:"一起数第二次",fx:G=>add(G,"rin","bond",3),then:[XT("rin","flustered","……一致。平常，我不相信自己以外的人的计算，不过这次，一致了")]},
   {t:"去买热可可来",fx:G=>add(G,"rin","bond",2),then:[XNa("比赛结束以后，琳第一次放下计算器，用双手捧起杯子")]}]},
  XT("rin","flustered","那张彩票，我会帮学校去兑奖，才不是在意中了多少哦")]},
 xg_ploy_sr2:{c:"ploy",r:"SR",xg:1,t:"只有一边的角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("抓到阿墩的那天晚上，珀洛伊坐在拳馆门前的台阶上，手上拿着一只断掉的布做的角"),
  XT("ploy","happy","他逃走的时候掉的……我帮他留着，圣诞夜，不应该有人丢掉东西，就算是小偷"),
  XNa("珀洛伊旁边，有一盘糯米饭和烤肉串，还没有人动过"),
  {choice:[{t:"“那是阿墩的份？”",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","……因为他说，从来没有收过别人的礼物，不是同情他，只是饭有剩")]},
   {t:"静静坐到珀洛伊旁边",fx:G=>add(G,"ploy","bond",2),then:[XNa("半夜一点，台阶上的糯米饭盘子不见了，放在旁边的角，也一起不见了")]}]},
  XT("ploy","happy","明年他还会再来吧……我会连他的份也一起做")]},
 xg_fah_sr2:{c:"fah",r:"SR",xg:1,t:"追驯鹿的圣诞老人",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("扮成驯鹿的阿墩拖着礼物袋，沿着护城河的灯街逃跑，穿圣诞老人装的珐紧追在后"),
  XT("fah","happy","给珐站住！追着自己驯鹿跑的圣诞老人，哪本绘本里都没有，可是今晚这里就有！"),
  XNa("穿过三条巷子，阿墩用尽力气，靠在电线杆上，珐抢回袋子，却停不下来，往前冲了五十米"),
  {choice:[{t:"大喊，跑过头了",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","故意的！珐在做缓和跑！……不准笑！")]},
   {t:"追上去帮忙拿袋子",fx:G=>add(G,"fah","bond",2),then:[XT("fah","happy","不用！珐一个人拿得动！……好啦，一人一半，珐累了的事，不准告诉任何人")]}]},
  XT("fah","happy","明年换珐当驯鹿！比阿墩快多了！")]}});
Object.assign(CARD_ART,{xg_mali_school:{f:"sr_xg_mali_school",at:1},xg_kati_sr2:{f:"sr_xg_kati2",at:1},xg_rin_sr2:{f:"sr_xg_rin2",at:1},xg_ploy_sr2:{f:"sr_xg_ploy2",at:1},xg_fah_sr2:{f:"sr_xg_fah2",at:1}});
/* v1.91.288 (Man): a proper rarity pyramid — N 19 · R 14 · SR 13 · SSR 1 — and Nang Tani's own Christmas cards: in the machine once you have met her (gh:1), not only after the shrine — the machine is only open for the festival */
const XTN=(t,img="tani_xmas")=>({n:"npc",who:"芭蕉娘娘",img,t});
Object.assign(CARDS,{
 xg_kati_n1:{c:"kati",r:"N",xg:1,t:"剩下的缎带",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("包完礼物，还剩一卷红色缎带，卡蒂在练习用拳套的两边，都绑上了缎带"),
  XT("kati","happy","很可爱吧！是圣诞拳套！……丹师傅说，练习前要拿下来，因为会跑进对手的眼睛")]},
 xg_kati_n2:{c:"kati",r:"N",xg:1,t:"床边的袜子",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("卡蒂把跑步用的袜子挂在枕头边，“电影里是这样做的，这样圣诞老人才知道要放在哪里”"),
  XT("kati","flustered","早上起来，里面有两颗糖果和一根香蕉……是谁放的，没有人肯承认")]},
 xg_kati_n3:{c:"kati",r:"N",xg:1,face:"kati_casual_face",t:"比头还高的箱子",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("在学校，卡蒂抱着叠了五层的礼物箱，高到看不见前面"),
  {n:"kati",f:"flustered",l:"casual",t:"经理，帮我指路！左边……右边……啊，这个是柱子，不是努老师！"}]},
 xg_mali_n1:{c:"mali",r:"N",xg:1,t:"圣诞帽上的茉莉花",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("茉莉在圣诞帽的白毛球上插了新鲜的茉莉花，香味飘到大家身边"),
  XT("mali","happy","猜也的圣诞老人，就是要香香的才行～，只有红帽子的话，好像少了点什么")]},
 xg_mali_n2:{c:"mali",r:"N",xg:1,t:"驯鹿饼干",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("茉莉用阿黛姨的烤箱烤了驯鹿饼干，拿出来的，每一块都长得跟寺庙旁边的狗一模一样"),
  XT("mali","pout","……是角融化了啦，不是茉莉手艺不好哦，先吃吃看嘛，味道绝对是驯鹿～")]},
 xg_mali_n3:{c:"mali",r:"N",xg:1,t:"打给猜也的视频通话",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("茉莉转了一圈，在视频通话里给妈妈看圣诞老人装，屏幕里挤着弟弟和妹妹，三个人塞得满满的"),
  XT("mali","flustered","妈妈只说了一句，“不冷吗？”……因为在猜也，没有看过冬天穿短裙走路的人")]},
 xg_rin_n1:{c:"rin",r:"N",xg:1,t:"预算是一百五",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("琳打开交换礼物的预算表，规定每人一百五十铢"),
  XT("rin","pout","丹师傅花了一百五十三铢，超出三铢……我不会跟他要，不过会记录下来")]},
 xg_rin_n2:{c:"rin",r:"N",xg:1,t:"顶到眼镜的角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("琳的驯鹿角发箍，每隔三分钟就会滑下来，顶到眼镜"),
  XT("rin","flustered","我计时了，每三分十秒一次，非常稳定……至少，是很好的数据")]},
 xg_rin_n3:{c:"rin",r:"N",xg:1,t:"定时器灯串",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("拳馆拳台的灯串，用奇怪的节奏在亮，亮三分钟，熄一分钟"),
  XT("rin","happy","我配合了练习的回合，打空拳的人，就知道什么时候该休息……又漂亮，又有用")]},
 xg_ploy_n1:{c:"ploy",r:"N",xg:1,t:"多做的热可可",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珀洛伊拿来两杯热可可，没有看你的眼睛，递出其中一杯"),
  XT("ploy","flustered","……只是做太多了，不是连你的份也做了，喝吧")]},
 xg_ploy_n2:{c:"ploy",r:"N",xg:1,t:"九十度的角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珀洛伊包的礼物，每一个的纸角都像用尺量过一样整齐"),
  XT("ploy","happy","缠手带要拉紧，包装纸也要拉紧……是一样的原则")]},
 xg_ploy_n3:{c:"ploy",r:"N",xg:1,t:"呵叻口音的铃儿响叮当",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珀洛伊一边洗碗，一边小声哼着铃儿响叮当，可是到了最后，不知不觉变成了呵叻的民谣"),
  XT("ploy","flustered","……妈妈都这样唱，所以我也这样唱，不准笑")]},
 xg_fah_n1:{c:"fah",r:"N",xg:1,t:"伸直手臂的仙女棒",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珐拿着仙女棒，手臂伸到最长，身体往后斜了四十五度在躲"),
  XT("fah","flustered","才不是怕！火花从远一点的地方看比较漂亮！……近了就不漂亮了啦！")]},
 xg_fah_n2:{c:"fah",r:"N",xg:1,t:"装饰球不是靶子",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("圣诞树上的红球少了三颗，找到的地方，是沙袋后面"),
  {n:"coach",l:"xmas",t:"珐！树上的装饰不是踢靶啊！"},XT("fah","happy","因为刚好挂在脖子的高度嘛，师傅！")]},
 xg_fah_n3:{c:"fah",r:"N",xg:1,t:"骑摩托车的圣诞老人",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("派对中途冰块没了，珐穿着圣诞老人装，抓起摩托车钥匙就冲出去，帽子被风吹飞，挂在脖子后面"),
  XT("fah","happy","现在的圣诞老人才不用什么驯鹿！是一百一十cc的摩托车！")]},
 xg_coach_n:{c:"coach",r:"N",xg:1,face:"coach_xmas_face",t:"铃儿响叮当的来电铃声",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("在烤肉火锅的圈子正中央，丹师傅的手机响了，来电铃声是乡村歌版的铃儿响叮当"),
  {n:"coach",l:"xmas",t:"是谁换了我的铃声！……茉莉！我不会换回来啊！"}]},
 xg_by_n:{c:"prod_B",r:"N",xg:1,xlg:1,t:"三个铃铛",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("白钰看着阿墩越过围栏逃走，一边数着他脖子上铃铛的声音"),
  XB("happy","铃铛三个，一步响三下，在哪里全部都知道……不用急着追")]},
 xg_pl_n:{c:"pailin",r:"N",xg:1,xlg:1,t:"半夜的信息",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("24日半夜，派琳打了一封长长的信息给珀洛伊，又全部删掉"),
  XPl("flustered","……我只传了一个“.”，珀洛伊回“我也是”。为什么会懂，我不知道，可是，她懂了")]},
 xg_tani_n:{c:"tani",r:"N",xg:1,gh:1,face:"npc_tani_xmas_face",t:"一整串香蕉",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("圣诞节早上，拳馆后面的香蕉整串都熟了，茎上绑着红色的缎带"),
  XTN("是礼物哦……人类都绑缎带，所以妾身也绑绑看")]},
 xg_kati_r2:{c:"kati",r:"R",xg:1,t:"晚上九点的跑步",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("派对还在继续，却不见卡蒂。找到她的时候，她还穿着圣诞老人装，一个人绕着拳馆跑"),
  XT("kati","flustered","三盘烤肉火锅……星期一量体重之前，得跑掉才行"),
  XNa("你陪她多跑了两圈，卡蒂笑到跑不动"),
  XT("kati","happy","经理明明吃了四盘！那，得比我多跑两圈哦！")]},
 xg_mali_r2:{c:"mali",r:"R",xg:1,t:"第一片肉",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("顾着烤肉火锅的茉莉，把烤得刚刚好的第一片肉，比谁都先放到你的盘子里"),
  XT("mali","happy","第一片，是给拳馆里最努力的人的～"),
  XNa("珐问，为什么不是丹师傅"),
  XT("mali","flustered","……丹师傅是第二片！不要想太多，快吃！")]},
 xg_rin_r2:{c:"rin",r:"R",xg:1,t:"清迈的圣诞老人之路",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("琳在桌上摊开清迈的地图，用红笔把整座城市连成一圈"),
  XT("rin","happy","如果圣诞老人要在一个晚上发完整个清迈，最短的路是这一条，出发点是我们拳馆"),
  XNa("你问，为什么从拳馆开始"),
  XT("rin","flustered","……因为最重要的礼物在这里，是物流上的意思")]},
 xg_ploy_r2:{c:"ploy",r:"R",xg:1,face:"ploy_casual_face",t:"元旦早上的手套",hint:XG_HINT,bg:"camp_day",need:()=>false,steps:[
  {n:"nar",t:"元旦早上，浓雾。珀洛伊穿着训练服，戴着卡蒂织的毛线手套出来跑步"},
  {n:"ploy",f:"happy",l:"casual",t:"左边的大拇指长了一点……不过，是到现在为止最温暖的"},
  {n:"nar",t:"卡蒂从房间窗户偷偷看着，珀洛伊一回头，她就慌忙躲起来"},
  {n:"ploy",f:"flustered",l:"casual",t:"……看得到，不用躲，谢谢"}]},
 xg_fah_r2:{c:"fah",r:"R",xg:1,t:"借我角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("珐伸着手，来到琳面前"),
  XT("fah","happy","驯鹿的角，借珐！今晚珐要变成驯鹿，埋伏等阿墩，驯鹿遇到驯鹿，一定会搞混吧！"),
  XT("rin","pout","他搞混的概率非常低，不过，你折断我的角的概率非常高"),
  XT("fah","flustered","……就说会两只都好好还你啦！只要没有先被阿墩拔走的话！")]},
 xg_tani_r:{c:"tani",r:"R",xg:1,gh:1,face:"npc_tani_xmas_face",t:"圣诞……什么来着",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("半夜，芭蕉丛传来反复低语的声音"),
  XTN("圣……圣诞……快……妾身都练习三个晚上了，外国的话真难呢"),
  XNa("你慢慢地说了一遍给她听，香蕉叶轻轻摇了一下"),
  XTN("圣诞快乐……这样对吗？练习过的事，不准告诉任何人哦")]},
 xg_tani_sr:{c:"tani",r:"SR",xg:1,gh:1,face:"npc_tani_xmas_face",t:"芭蕉娘娘的第一张卡片",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("茉莉写了一张小卡片，放在拳馆后面的芭蕉丛，“芭蕉娘娘从以前就一直在这里，应该没有收过卡片吧”"),
  XNa("夜深了，缠在芭蕉树上的灯串，一颗一颗自己亮了起来，坐在树根的芭蕉娘娘，双手拿着卡片"),
  XTN("“谢谢你守护拳馆，希望明年，香蕉也能每一串都熟。”……这个人类的字，跟香蕉一样圆呢"),
  {choice:[{t:"“明年，大家每个人都写一张”",fx:G=>add(G,"mali","bond",1),then:[XTN("大家……那，得找个地方收起来了，一片芭蕉鞘不够呢")]},
   {t:"问她想要什么礼物",then:[XTN("已经，收到了哦……以前，这里只有妾身一个，现在每天都有人经过，每天都会跟妾身打招呼")]}]},
  XNa("隔天早上，茉莉的卡片从芭蕉丛里不见了，取而代之的，是一片折成心形的香蕉叶"),
  {n:"mali",f:"flustered",l:"xmas",t:"……经理，芭蕉娘娘给茉莉回信了，茉莉要一辈子好好珍惜～"}]}});
Object.assign(CARD_ART,{xg_tani_sr:{f:"sr_xg_tani",at:1}});

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas letter opens as an event hub — banner and countdown, the three-step track, one card per activity, shortcuts, and the replays and the letter folded away ---------- */
const XH_REW=["✦ 20 · 灯饰散步","✦ 40 · 圣诞装","✦ 60 · 免费抽卡"];
function xmasDaysLeft(){const t=todayStr(),a=new Date(t+"T00:00:00"),b=new Date(XMAS_FEST.to+"T00:00:00");return Math.max(0,Math.round((b-a)/864e5)+1);}
/* v1.91.304 (Man): "I don't know what to do next" — a short what's-next list at the top of the hub; the walk button glows while someone is still waiting */
function xmasNextHTML(L,on){if(!on||!L.runs)return "";const R=[];const T=XMAS_TIERS[L.tier||0];
  if(xmasReady(G))R.push(`<li>🎁 今天也可以在学校发礼物<button class="btn sm primary xglow" data-act="evxmas">去发礼物</button></li>`);
  const td=todayStr(),W=(L.tier||0)>=1?xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td):[];
  if(W.length)R.push(`<li>${(L.dress?"🌃 可以约{n}去看街上的灯饰":"🌃 今天约{n}去看灯饰吧 · 走满3天就能获得她的圣诞装").replace("{n}",W.map(id=>esc(G.F[id].name)).join(" · "))}<button class="btn sm gold xglow" data-act="xmaswalkopen">约去走走</button></li>`);
  if((G.xmasFree||0)>0)R.push(`<li>${"🎄 免费圣诞抽卡：还有{n}次".replace("{n}",G.xmasFree)}<button class="btn sm gold xglow" data-act="gopen" data-v="xmas">去抽卡</button></li>`);
  if(T&&!xmasReady(G))R.push(`<li>${"离“{t}”还差{n}分 · 再去发一次吧".replace("{n}",Math.max(0,T.min-(L.best||0))).replace("{t}",T.n)}<button class="btn sm primary xglow" data-act="evxmas">去发礼物</button></li>`);
  if(!xgangOpen())R.push(`<li class="meta">🎅 包围假圣诞老人 · ${xgNeed()}</li>`);
  if(!R.some(x=>x.includes("xglow")))R.unshift(`<li>✅ 今天的幸福条已补充 · 明天再来发第一份礼物吧</li>`);
  return `<div class="px xhnext"><b>接下来做什么</b><ul>${R.join("")}</ul></div>`;}
function xmasHubHTML(m){const L=xmasOf(G);if(!L)return "";
  /* v1.91.326 (Man reached 900+ before the outfit reward existed and never got it): a save past the second step always holds the outfit */
  if((L.tier||0)>=2&&!L.dress){L.dress=1;xmasNewLook(xmasWalkers(G));save();setTimeout(()=>{UI.modal={type:"xdress"};render();},0);}
  else if(xfinDue(G))setTimeout(()=>xmasFinaleGo(),0);
  for(const [md,[slot,key]] of Object.entries(XG_MED_DEC))if((L.gtiers||{})[md]&&xUnlockDec(slot,key))save(); /* medals won before the decor came with them */m.read=true;const on=xmasPlay(),live=xmasOn(),soon=xmasSoon(),best=L.best||0,tier=L.tier||0,top=XMAS_TIERS[XMAS_TIERS.length-1].min;
  const pct=Math.min(100,best/top*100),nx=XMAS_TIERS[tier],dl=xmasDaysLeft();
  const ban=`<div class="xhban" style="background-image:linear-gradient(90deg,rgba(14,10,24,.92) 0%,rgba(14,10,24,.55) 55%,rgba(14,10,24,.15)),url(${ASSET+"bg_xmas_lights.webp"})">
    <div class="xhbt"><small>圣诞活动</small><h2>诗里猜拳馆的圣诞老人</h2><span class="xhcd">${on&&!live?"全年都能玩":on?(evTest()&&!(todayStr()>=XMAS_FEST.from)?"🎄 测试模式 · ":(dl<=1?"🎄 最后一天 · ":`🎄 还剩 ${dl}天 · `))+"12月4日 – 1月4日":soon?"🎄 12月4日开始":"今年的活动已结束，谢谢你的参加"}</span></div>
    <div class="xhfaces">${["fah","ploy","kati","mali","rin"].map(id=>`<img src="${ASSET}${id}_xmas_face.webp" alt="">`).join("")}</div></div>`;
  const track=tier>=XMAS_TIERS.length?`<div class="xhdone px">🎁 发礼物：3个阶段全部完成 ✓ · 最高分 <b class="goldt num">${best.toLocaleString()}</b></div>`:`<div class="xhtrack"><div class="xhbar"><i style="width:${pct}%"></i>${XMAS_TIERS.map((T,i)=>`<span class="xhnode ${tier>i?"on":""}" style="left:${T.min/top*100}%"><b>${tier>i?"✓":i+1}</b></span>`).join("")}</div>
    <div class="xhsteps">${XMAS_TIERS.map((T,i)=>`<div class="${tier>i?"on":""}"><b>${T.n}</b><small>${T.min}+ · ${XH_REW[i]}</small></div>`).join("")}</div>
    <p class="meta">${best?`最高分 <b class="goldt num">${best}</b>`:"还没发过"}${nx?` · 再 <b class="num">${Math.max(0,nx.min-best)}</b> 分达到“${nx.n}”`:" · 全部阶段达成！"}</p></div>`;
  const card=(img,title,desc,st,stc,btn)=>`<div class="xhact"><div class="xhimg" style="background-image:url(${ASSET}${img});${/^npc_/.test(img)?"background-position:center 12%":""}"></div><div class="xhbody"><b>${title}</b><small>${desc}</small><span class="xhst ${stc}">${st}</span>${btn}</div></div>`;
  const gOpen=xgangOpen(),gRun=L.grun&&!L.grun.done,med=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]}"></i>`).join("");
  const acts0=on?`<div class="xhacts">
    ${card("bg_xmas_school.webp","🎁 在学校发礼物","60秒小游戏 · 可以反复玩 · 最高分决定奖励阶段 · 每天第一次会补充幸福条",xmasReady(G)?(L.runs?"准备好了":"从这里开始吧"):"可以反复玩","go",`<button class="btn primary" data-act="evxmas">${!L.runs?"前往香山村学校":"再去发一次"}</button>`)}
    ${card("bg_xmas_gate.webp","🎅 包围假圣诞老人作战","在塔佩门连打9场 · 收集铜、银、金牌",!L.runs?"先发一次礼物吧":!gOpen?`🔒 ${xgNeed()}`:gRun?`正在比赛 ${L.grun.k+1}/9`:`最佳 ${L.gbest||0}`,!L.runs||!gOpen?"lock":gRun?"go":"",`<div class="xmeds">${med}</div><button class="btn red" data-act="xgopen" ${xgangReady(G)?"":"disabled"}>${gRun?"继续":"包围"}</button>`)}
   </div>${xpGaugeHTML(L)}`:"";
  const own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length,all=xmasPool(G).length;
  const acts=on?xpGaugeHTML(L):"";
  const links0=`<div class="xhlinks">${on?`<button class="btn gold" data-act="gopen" data-v="xmas">🎄 圣诞抽卡${(G.xmasFree||0)>0?` · <b>免费抽 ${G.xmasFree}</b>`:""}</button>`:""}<button class="btn" data-act="album">🃏 圣诞卡片 ${own}/${all}</button>${L.tier>=1&&on?`<button class="btn${xmasWalkers(G).some(id=>!L.walk[id])?" gold xglow":""}" data-act="xmaswalkopen">🌃 去看街上的灯饰</button>`:""}</div>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">结局 · ${t.n}</button>`).join("");
  const reps=L.intro?`<details class="xhmore"><summary>回顾场景</summary><div class="evrep"><button class="btn sm" data-act="xmasintro">开场</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">24日晚上的派对</button>`:""}${L.fin?`<button class="btn sm gold" data-act="xfinale">${xfinLb2()}</button>`:""}</div></details>`:"";
  const letter=m.gone?"":`<details class="xhmore" ${L.runs?"":"open"}><summary>来信：${esc(m.from)}</summary><div class="letter px"><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></details>`;
  return `<button class="btn sm ghost mback" data-act="mail">◂ 信箱</button><div class="xhub">${ban}${track}${acts}${xmasTodayHTML(L,on)}<div class="xhlinks"><button class="btn" data-act="album">🃏 圣诞卡片 ${own}/${all}</button></div>${letter}${reps}${m.gone?"":`<div class="mdelrow">${mailDelRow(m)}</div>`}</div>`;}

/* ---------- v1.91.326 (Man: "a harder mode people can keep replaying, best scores, rare decor as the prize — only from this quest") ----------
   Opens once the gift game reaches its top step. Six boxes from the first kid, word cards only, kids wait about half as long,
   combo counts up to ×20, a wrong box costs 15. Prizes: the starlight decor set (taken off the shop — only earned here).
   Best five scores are kept on this device. */
const XH_DEC=[[1200,"bags","xstar"],[1700,"track","xstar"],[2200,"gate","xstar"],[2600,"ring","xstar"],[3000,"vehicle","xstar"],[3400,"tree","xbells"]];
const xhOn=G=>{const L=xmasOf(G);return !!L&&(L.tier||0)>=3&&xmasPlay();};
const xhGot=G=>XH_DEC.filter(([n,s,k])=>decorOwned(G,s,k)).length;
const xhName=([n,s,k])=>CAMP_DECOR[s].items[k].name;
function xhIntroHTML(){const L=xmasOf(G),hs=L.hs||[];
  return `<div class="xmg-card px xmg-hard"><h2>🔥 发礼物困难模式</h2><p>孩子们比之前更急，卡片从第一个人开始就只有文字，全程六个箱子</p>
   <ul class="xmg-rules"><li>连击最多算到 ×20 · 拿错扣15分</li><li>60秒 · 可以无限次重玩</li></ul>
   <div class="xmg-tiers">${XH_DEC.map(d=>{const got=decorOwned(G,d[1],d[2]);return `<div class="${got?"got":""}"><b>${d[0].toLocaleString()}+</b><span>${got?"已获得 ✓ · ":"🏮 "}${esc(xhName(d))}</span></div>`;}).join("")}</div>
   ${hs.length?`<div class="xmg-hs"><b>本机最高分</b>${hs.map((h,i)=>`<div><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.d.slice(8)}/${h.d.slice(5,7)}</small></div>`).join("")}</div>`:""}
   <button class="btn primary big" data-xg="go">开始！▸</button></div>`;}
function xhGain(sc){return XH_DEC.filter(([n,s,k])=>sc>=n&&!decorOwned(G,s,k));}
function xhOverHTML(S){const L=xmasOf(G),hs=(L.hs||[]).concat([{s:S.score,d:todayStr(),now:1}]).sort((a,b)=>b.s-a.s).slice(0,5),rank=hs.findIndex(h=>h.now)+1,g=xhGain(S.score),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k)&&S.score<n);
  return `<div class="xmg-card px xmg-hard"><h2>${rank===1&&S.score>0?"🏆 新纪录！":"🔥 困难模式"}</h2><p class="xmg-big num">${S.score.toLocaleString()}</p>
   <p class="meta">合心意 ${S.served}人 · 最高连击 ${S.best} · 生气的孩子 ${S.miss} 人${rank?` · 第 ${rank} 名（本机）`:""}</p>
   <div class="xmg-rew"><b>获得</b>${g.length?g.map(d=>`<div>🏮 ${esc(xhName(d))} <small class="meta">（拳馆装饰）</small></div>`).join(""):`<div class="meta">—</div>`}
    ${nx?`<small>再 ${(nx[0]-S.score).toLocaleString()} 分 → ${esc(xhName(nx))}</small>`:xhGot(G)+g.length>=XH_DEC.length?`<small>星光装饰已经全部收齐！</small>`:""}</div>
   <div class="xmg-hs"><b>本机最高分</b>${hs.map((h,i)=>`<div class="${h.now?"now":""}"><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.now?"本次":h.d.slice(8)+"/"+h.d.slice(5,7)}</small></div>`).join("")}</div>
   <button class="btn primary big" data-xg="end">继续 ▸</button></div>`;}
function xmasHard(){if(!xhOn(G))return;UI.modal=null;render();XG.start(S=>xmasHardResult(S),{hard:1});}
function xmasHardResult(S){const L=xmasOf(G);if(!L)return;L.hruns=(L.hruns||0)+1;L.hb=Math.max(L.hb||0,S.score);
  L.hs=(L.hs||[]).concat([{s:S.score,d:todayStr()}]).sort((a,b)=>b.s-a.s).slice(0,5);
  const g=xhGain(S.score);G.decorUnlocks=G.decorUnlocks||{};for(const [n,slot,key] of g){G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);}
  save();if(g.length){AU.sfx("gift");toast(`🏮 获得拳馆装饰：${g.map(xhName).join(" · ")} · 可在拳馆管理 › 装饰 使用`);}xopenHub();}
Object.assign(ACT,{xhard:()=>xmasHard(),xtumletter:()=>{const m=(G.mail||[]).find(x=>x.ev==="xtum"&&!x.done&&!x.expired);if(m){UI.modal={type:"letter",id:m.id};render();}}});

/* ---------- v1.91.326 (Man: "I don't know what to press") — the hub becomes one list of what can be done today:
   one button per thing, a dot on what is still waiting, finished things dimmed with when they come back, the gift-step track
   folds to one line once all three steps are done ---------- */
function xmasTomorrow(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),h=Math.ceil((m-n)/36e5);return h<=1?"1小时内可以再玩":`明天可以再玩（还有 ${h}小时）`;}
function xmasTodayHTML(L,on){if(!on)return "";const td=todayStr(),rows=[];
  const row=(o)=>rows.push(o);
  /* gifts */
  {const T=XMAS_TIERS[L.tier||0],ready=xmasReady(G);
   row({ic:"🎁",t:"到学校送礼物",s:!L.runs?"活动从这里开始":ready?"每天第一轮会补充幸福条"+(T?` · 还差 ${Math.max(0,T.min-(L.best||0))}达到“${T.n}”`:""):T?`还差 ${Math.max(0,T.min-(L.best||0))} 分达到“${T.n}” · 可以重玩`:"今天已补充 · "+xmasTomorrow(),
     todo:!L.runs||ready||!!T,btn:`<button class="btn primary" data-act="evxmas">${!L.runs?"去学校":"去发礼物"}</button>`,cool:!ready&&!T&&L.runs});}
  if(!L.runs)return xmasRowsHTML(rows);
  if((L.pts||0)>=XP_MAX&&!L.fin)row({ic:"🎄",t:"圣诞之夜",s:xfinDue(G)?"幸福条满了 · 大家为经理准备了礼物（还有圣诞搞笑服）":"幸福条满了 · 大家正在为经理准备什么……请12月16日再来",todo:xfinDue(G),cool:!xfinDue(G),btn:xfinDue(G)?`<button class="btn gold" data-act="xfinale">${xfinLb()}</button>`:""});
  /* hard mode */
  if(xhOn(G)){const g=xhGot(G),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k));
   row({ic:"🔥",t:"送礼物 · 困难模式",s:`最佳 ${(L.hb||0).toLocaleString()} · 星光装饰 ${g}/${XH_DEC.length}${nx?` · 下一个 ${nx[0].toLocaleString()}+`:" · 收集完成！"}`,todo:!!nx&&!L.hruns,btn:`<button class="btn" data-act="xhard">挑战困难模式</button>`,isNew:!L.hruns});}
  /* round-up */
  {const open=xgangOpen(),run=L.grun&&!L.grun.done,meds=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]} ${T[2]}+"></i><small>${T[2]}</small>`).join(""),allMed=XG_TIERS.every(T=>(L.gtiers||{})[T[0]]),today=L.gday===td||L.gpd===td;
   row({ic:"🎅",t:"包围假圣诞老人作战",s:!open?`🔒 ${xgNeed()}`:run?`正在比赛 第${L.grun.k+1}场/9`:`<span class="xmeds">${meds}</span>`+(L.gbest?` · 最佳 ${L.gbest}`:" · 连打9场，累积分数拿奖牌"),
     todo:open&&(run||!allMed||!today),isNew:open&&!L.gruns,lock:!open,btn:open?`<button class="btn red" data-act="xgopen">${run?"继续":"去包围"}</button>`:"",cool:open&&allMed&&today});}
  /* reindeer */
  /* v1.91.326 (Man: "how does catching the reindeer work? it should come by letter, like Loy Krathong") — the row only opens Aunt Taew's letter */
  if(xmasOn()){const mt=(G.mail||[]).find(m=>m.ev==="xtum"&&!m.done&&!m.expired),r=!!mt&&xtumReady(G);
   row({ic:"🦌",t:`抓${xthief(L).name.split(" ")[0]}假驯鹿`,s:r?"阿黛姨寄信来了 · 2回合的短比赛，可以获得钱、✦ 和幸福点数":"假驯鹿会随着阿黛姨的信，每2天出现一次 · 等下一封信吧",todo:r,cool:!r,btn:r?`<button class="btn" data-act="xtumletter">打开信</button>`:""});}
  /* walk */
  if((L.tier||0)>=1){const W=xmasWalkers(G),wait=L.dress?W.filter(id=>!L.walk[id]):W.filter(id=>!xmasDressed(id)&&(L.wd||{})[id]!==td);
   row({ic:"🌃",t:"去看街上的灯饰",s:wait.length?`还没一起走的：${wait.map(id=>esc(G.F[id].name)).join(" · ")}${L.dress?"":" · 走满3天就有她的服装"}`:L.dress?"和所有人都走过了 · 可以一直走下去":"今天都走过了 · "+xmasTomorrow(),todo:wait.length>0,cool:!wait.length,btn:`<button class="btn" data-act="xmaswalkopen">约去散步</button>`});}
  /* machine */
  if(!xmasOn()){if((G.xmasFree||0)>0)row({ic:"🎰",t:"免费圣诞卡片",s:`还能打开 ${G.xmasFree} 张`,todo:true,btn:`<button class="btn" data-act="oevcard">打开卡片</button>`});}
  else{const fr=G.xmasFree||0;row({ic:"🎰",t:"圣诞抽卡",s:fr?`免费抽 ${fr} 次`:`使用星屑 ✦${XG_COST} 每次 · 持有 ✦${G.dust||0}`,todo:fr>0,btn:`<button class="btn" data-act="gopen" data-v="xmas">去抽卡</button>`});}
  return xmasRowsHTML(rows);}
function xmasRowsHTML(rows){const A=rows.filter(r=>r.todo),B=rows.filter(r=>!r.todo);let first=true;
  const one=r=>{const b=r.todo&&first&&r.btn?r.btn.replace(/class="btn( [a-z]+)?"/,'class="btn primary"'):r.btn;if(r.todo&&r.btn)first=false;
    return `<div class="xtd ${r.todo?"todo":"done"} ${r.lock?"lock":""}">${r.todo?"<i class=\"tdot2\" aria-label=\"还没做\"></i>":""}<span class="xtd-ic">${r.ic}</span><span class="xtd-b"><b>${r.t}${r.isNew?" <em class=\"xnew\">新！</em>":""}</b><small>${r.s}</small></span>${b||""}</div>`;};
  return `<div class="px xtoday"><h3>🎄 今天能做的事</h3>${A.map(one).join("")}${B.length?`<div class="xtd-sep">已完成 / 等明天</div>${B.map(one).join("")}`:""}</div>`;}

/* ---------- v1.91.326 (Man: "when the joy gauge is full, a special ending — a recap of the camp, and each girl gives the player a present her own way") ----------
   Plays on the night of the 25th (right away if the gauge fills later). Gifts come from whoever walks with you in the event (met girls),
   Nang Tani leaves bananas once she has woken. Reward: the holly frangipani tree (finale only) and closeness +3 with each giver. */
const xfinDay=()=>xmasYr()+"-12-16"; /* v1.91.483 (Man, 15 Dec: "people may be busy on Christmas Day") — the finale opens on 16 Dec */
const xfinDue=G=>{const L=xmasOf(G);return !!L&&!L.fin&&(L.pts||0)>=XP_MAX&&xmasPlay()&&(todayStr()>=xfinDay()||evTest());};
const XFIN_GIFT={kati:[["happy","是缠手带，我自己缝的，在手腕的地方，也绣上了经理的名字"],["flustered","……字有点歪，因为针都不听话"]],
 mali:[["happy","是姜饼～，茉莉从早上五点就开始烤了，经理形状的那块，最大哦"],["happy","不可以一个人全部吃掉哦，也要分给丹师傅～"]],
 rin:[["happy","是这一年拳馆的记录本，每一场比赛，还有你的每一个判断"],["flustered","最后一页，我写了总结……不用在我面前打开"]],
 ploy:[["pout","（别过脸去，递出箱子）……防寒的手套"],["flustered","因为清迈冷。你感冒的话，就没有人排练习表了，只是这样而已"]],
 fah:[["happy","珐的最大！跟人一样高的小熊布偶！"],["happy","没地方放的话，放在经理的房间就好了啊，珐会常常去看它的"]],
 prod_B:[["happy","拳套钥匙圈，我买了两个"],["flustered","……另外一个，在我这里。就这样，没有意思"]],
 pailin:[["happy","是笔，根据计算，你平均每个月弄丢两支笔"],["flustered","这支可以挂在脖子上……不是因为担心，是效率的问题"]]};
function xmasFinale(G){const L=xmasOf(G),W=xmasWalkers(G),med=XG_TIERS.slice().reverse().filter(T=>(L.gtiers||{})[T[0]]).map(T=>T[1]),walk=W.filter(id=>L.walk[id]).length,own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length;
  const recap=[`🎁 去学校发礼物 ${L.runs||0}次 · 最高分 ${(L.best||0).toLocaleString()}`,...(L.hb?[`🔥 困难模式最佳 ${L.hb.toLocaleString()}`]:[]),
    ...(L.gruns?[`🎅 包围假圣诞老人 ${L.gruns}晚${med.length?` · 奖牌：${med.join(" ")}`:""}`]:[]),...(L.tumC?[`🦌 抓到假驯鹿 ${L.tumC} 次`]:[]),...(walk?[`🌃 一起看灯饰 ${walk} 人`]:[]),...(own?[`🃏 圣诞卡片 ${own} 张`]:[])]; /* v1.91.483 (Man: "make it fun"): only what you did — no "0 times" lines */
  const S=[XN("拳馆的圣诞之夜，装饰的灯慢慢闪烁着，丹师傅把大家叫到广场的桌边","camp_night"),
   XC("今年，我们全馆当了整整一个月的圣诞老人，我全部都写下来了，听好"),{n:"nar",t:recap.join("\n")},
   XC("……为了没钱赚的事，累成这副德性的拳馆，我从来没看过。不过啊，我觉得很值得"),
   XN("这时，女孩们从桌子底下，一人一个，拿出藏好的箱子")];
  for(const id of W){const g=XFIN_GIFT[id];if(!g)continue;for(const [f,t] of g)S.push({n:id,f,l:"xmas",t});S.push(...(XFIN_TEASE[id]||[]).filter(x=>W.includes(x.n)).map(x=>({...x,l:"xmas"})));}
  if(G.gh&&G.gh.on){S.push(XN("冷风吹过芭蕉丛，桌边放着一整串香蕉，是谁拿来的，没有人看到"));
    if(G.gh.shrine)S.push(XNPC("芭蕉娘娘","妾身的，不用包装也可以吧……你们也是，那个什么日子，快乐","tani_xmas"));}
  S.push(...xfunReveal(G,W));
  S.push(XC("还有，我的是……（从衣服里拿出旧圣诞帽）后面缝上了拳馆的名字，明年，你代替我戴吧"),
   {choice:[{t:"谢谢大家，明年也一起当圣诞老人吧",then:[XL(W.includes("fah")?"fah":W[0]||"kati","happy","约好了哦！不守约的人，要戴丹师傅的胡子！")]},
    {t:"（紧紧抱着礼物）……说不出话来",then:[XL(W.includes("mali")?"mali":W[0]||"kati","happy","不用说也可以哦～，经理的脸上，全部都写着呢")]},
    {t:"等一下，我没有准备礼物给任何人！",nk:1,then:[XL(W.includes("kati")?"kati":W[0]||"kati","happy","没关系的……今年，已经从经理那里收到好多了")]}]},
   ...xfinPhoto(G,W),...xfinMoment(G,W),
   XN("大家一起装饰的鸡蛋花冬青树，从那天晚上起，就摆在拳馆广场的正中央"),
   XN(`🎄 获得拳馆装饰“${CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]].name}” · 与所有送礼物来的人亲密度 +3`));
  return S;}

/* ---------- v1.91.483 (Man, 15 Dec): "ชุดตลกคริสต์มาส" — Codex's comedy costumes (tree, snowman, reindeer, gift box, gingerbread, giant bell, penguin),
   to celebrate the friendship route and as a gentler alternative to the Santa dresses. A gift in the Christmas finale (gauge full) — the finale opens on 16 Dec;
   a letter from Kru Daeng tells every save about it, with a preview of the costumes. Worn from the "ชุด" button like the Santa outfit; portraits as the "ชุดตลก" look. */
const xfinLb=()=>"看结局",xfinLb2=()=>"圣诞之夜";
const XFUN_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin"];
const xfunHave=G=>{try{const L=xmasOf(G);return !!(L&&L.fun);}catch(e){return false;}};
const xfunArt=id=>id==="prod_B"?"npc_baiyok_xfun":XFUN_IDS.includes(id)?id+"_xfun":null;
const xfunOk=(G,id)=>!!G&&xfunHave(G)&&XFUN_IDS.includes(id)&&!!G.F[id]&&(id!=="prod_B"||xmasBy(G))&&(id!=="pailin"||xmasPl(G));
const XFUN_LINE={kati:"是圣诞树！……头上的星星有点小，不过平衡没问题哦，你看，单脚也站得住",
 mali:"雪人是茉莉～，一次只能走半步，谁来牵茉莉的手",
 rin:"……是驯鹿装，茉莉选的，我没有同意。不过根据数据，广场上的人全部都在笑，所以我决定穿着",
 ploy:"礼物箱。禁止打开，也禁止摇晃……也禁止拍照，珐，把手机放下",
 fah:"是姜饼！要咬也可以哦……开玩笑的！真的咬就揍你哦！",
 prod_B:"企鹅，听说是要这样走的，我练习了三天",
 pailin:"是铃铛，走一步会响三下，我数过了……珀洛伊，不准笑"};
function xfunReveal(G,W){const ids=XFUN_IDS.filter(id=>W.includes(id)&&G.F[id]);if(!ids.length)return [];const has=id=>ids.includes(id),lk=xfunHave(G)||true;
  const Y=(n,f,t)=>({n,f,l:"xfun",relook:true,t});const out=[{fx:()=>{try{if(UI.scene)UI.scene.cast=[];}catch(e){}}},XC("等等，还没结束，我叫这些家伙去换衣服，今年是我特地订做的"),
   XN("拳馆的后门打开，她们一个一个走出来，穿着清迈谁都没有看过的衣服")];
  if(has("kati"))out.push(Y("kati","happy",XFUN_LINE.kati));
  if(has("mali"))out.push(Y("mali","happy",XFUN_LINE.mali));
  if(has("kati")&&has("mali"))out.push(Y("mali","happy","卡蒂姐，牵茉莉的手～"),Y("kati","flustered","我也是单脚站着的耶！等等等等，哇！"),XN("圣诞树和雪人一起在广场中央滚来滚去，卡蒂头上的星星飞出去，掉进了椰香饼的盘子"));
  if(has("rin"))out.push(Y("rin","pout",XFUN_LINE.rin));
  if(has("fah"))out.push(Y("fah","happy",XFUN_LINE.fah));
  if(has("rin")&&has("fah"))out.push(Y("fah","happy","琳，那对角很漂亮呢，借珐挂衣服啦"),Y("rin","pout","请不要碰，上面有铃铛，一响，我整个晚上都没办法专心"),XN("珐戳了一下铃铛，叮铃铃。琳一句话都没说，慢慢地转过头来，珐退了三步"));
  if(has("ploy"))out.push(Y("ploy","pout",XFUN_LINE.ploy));
  if(has("pailin"))out.push(Y("pailin","happy",XFUN_LINE.pailin));
  if(has("ploy")&&has("pailin"))out.push(XN("礼物箱珀洛伊转了一圈，箱子的角撞到派琳的铃铛，铛地响了一声"),Y("pailin","happy","刚好三下，第一个偷偷闭上眼睛的人，我已经记住脸了哦"),Y("ploy","flustered","……姐，不要数"));
  if(has("prod_B"))out.push(Y("prod_B","happy",XFUN_LINE.prod_B),XN("白钰摇摇摆摆地绕着桌子走了一圈，每一步都面无表情"+(has("fah")?" 珐笑到从椅子上摔下来":"")));
  out.push(XN("整个广场的人都笑到流泪，附近的孩子们跑来趴在围栏上，丹师傅笑得胡子直抖"),
   XC("好，谁最好笑，由经理来决定，赢的人，最后一颗椰香饼就给她"));
  const pick=["mali","fah","prod_B","rin","kati","ploy","pailin"].filter(has).slice(0,3);
  out.push({choice:[...pick.map(id=>({t:XFUN_VOTE[id][0],fx:G2=>add(G2,id,"bond",2),then:[Y(id,"happy",XFUN_VOTE[id][1])]})),
   {t:"大家都一样好笑，椰香饼一人一颗",then:[XN("全员同时发出嘘声，最后一盘椰香饼，五秒就空了"),XC("你真是天生的经理啊，从来没有选过谁")]}]},
   XC("这些衣服，一整年都可以穿着玩，练习穿也好，比赛穿也好，我什么都不会说"),
   XN("🎁 获得全员的“圣诞搞笑服” · 可以用角色画面的“服装”按钮更换"));
  return out;}
const XFUN_VOTE={kati:["滚来滚去的圣诞树","是我赢！……等一下，是因为好笑吗？不是因为可爱？"],
 mali:["一次走半步的雪人","太好了～，是茉莉赢！奖品是可以先去换衣服，对吧？里面超级热的"],
 rin:["全世界最面无表情的驯鹿","……我对这个结果提出异议，不过，我承认投票是公正的"],
 ploy:["不可以打开的礼物箱","……你给我记住，明年我要穿普通的衣服"],
 fah:["咬了就会被揍的姜饼","珐赢了！最好笑的当然是珐啊！……等等，那是在夸奖吗？"],
 prod_B:["绕桌子一圈的企鹅","第一名……出生以来第一次，我要写在照片背面"],
 pailin:["数自己声音的铃铛","我计算错误了，我以为我比珀洛伊不好笑百分之三"]};
/* small teases during the gifts (only when both are there) */
const XFIN_TEASE={rin:[{n:"mali",f:"happy",t:"最后一页写了什么啊，琳？"},{n:"rin",f:"flustered",t:"……是空白的，什么都没写"}],
 fah:[{n:"ploy",f:"pout",t:"珐，那只熊比经理的床还大耶"},{n:"fah",f:"angry",t:"熊睡床，经理睡地板就好啦，很简单吧！"}]};
/* after the hat: the whole camp in one photo, still in costume */
function xfinPhoto(G,W){const has=id=>W.includes(id)&&G.F[id];const lead=has("mali")?"mali":has("kati")?"kati":W[0];if(!lead)return [];
  return [XN("解散之前，"+G.F[lead].name+"把手机放在稻草堆上，设好十秒定时，大家都还穿着搞笑服"),
   {n:lead,f:"happy",l:"xfun",relook:true,t:lead==="mali"?"大家笑一个哦～，三、二……":"大家请笑一个！三、二……"},
   XN("闪光灯一亮"+(has("pailin")?"的同时，派琳的铃铛响了三下":"")+(has("prod_B")?" 没有闭上眼睛的，只有白钰":"")),
   ...(has("fah")?[{n:"fah",f:"angry",l:"xfun",relook:true,t:"是谁闭眼睛了！重拍！"},XC("算了，我累了，这张照片最好")]:[XC("这张照片最好，裱框挂在拳馆吧")])];}
/* the last moment of the night goes to the one closest to you: your love, your team, or your truest friend */
const XFIN_LOVE={kati:"今年最棒的礼物，我已经收到了……就是你在这里，哪里都不去",mali:"明年的圣诞树，只要挂一颗大大的星星，是两个人的星星～",
 rin:"今晚，我什么都没有写……因为偶尔，也想自己记住",ploy:"手这么冰，给你的手套，拿去戴……如果希望我帮你握着，那样也可以",fah:"珐才不喜欢什么圣诞节……不过今年喜欢，理由你知道吧，不要让珐说出来啦！"};
const XFIN_PACT={kati:"今年，已经有人跟我一起关拳馆的灯了……约定还算数哦，一起，到对岸去",mali:"手腕上的花环，已经枯了吗？过年茉莉会做新的，是家人送的礼物哦～",
 rin:"我们的约定还有效，要一直说实话……说实话，今晚是今年最开心的一次",ploy:"明天早上五点也一起跑步哦，圣诞节也不休息",
 fah:"一辈子的伙伴！明年也是一辈子的伙伴哦，不准自己跑掉！",prod_B:"一号照片，还在包包里，今晚又拍了一张，二号",
 pailin:"今晚的时间，我用父亲的手表在计。四小时十二分，没有一分钟是浪费的"};
function xfinMoment(G,W){const lk=id=>xfunOk(G,id)||XFUN_IDS.includes(id)?"xfun":"xmas";
  const lov=typeof romFirst==="function"?romFirst(G):null;
  if(lov&&W.includes(lov)&&G.F[lov]){const f=G.F[lov];return [XN(`派对在半夜结束了，${f.name}拉着你的袖子，两个人走到拳馆后面`,"xmas_lights"),
    XFIN_LOVE[lov]?{n:lov,f:"flustered",l:lk(lov),relook:true,t:XFIN_LOVE[lov]}:XN(`${f.name}把头靠在你的肩膀上，谁都没有说话`),XN("拳馆的灯在远处闪烁着，像是在体贴地不打扰你们")];}
  if(G.harem&&typeof hmList==="function"&&hmList(G).some(k=>W.includes(k))){const T=hmList(G).filter(k=>W.includes(k)&&G.F[k]);
    return [XN("派对在半夜结束了，你被经理团队拉上拳馆的屋顶，大家挤在一条毯子里坐着","xmas_lights"),
     ...T.slice(0,2).map((k,i)=>({n:k,f:i?"flustered":"happy",l:lk(k),relook:true,t:i?"是谁把毯子全部拿走了！……算了，明年也这样坐着吧":"冷却不寂寞的圣诞节，今年是第一次"}))];}
  const sw=W.filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&XFIN_PACT[k]).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(sw){const f=G.F[sw];return [XN(`大家都各自去睡了，剩下${f.name}，在广场中央的桌边，和你一起收盘子`),{n:sw,f:"happy",l:lk(sw),relook:true,t:XFIN_PACT[sw]},XN(`🤝 ${f.name}用阿华田和你碰杯，然后一起把桌子搬回原位`)];}
  return [];}
/* the letter: every save, from the day the finale opens */
function xfunMail(G){if(!G||!G.flags||G.flags.xfunMail||todayStr()<xfinDay()||!xmasOn())return;G.flags.xfunMail=1;
  addMail(G,{kind:"event",ev:"xfun",from:"丹师傅",title:"圣诞礼物在结局等着你",
    body:"今年，我帮全馆的人订做了搞笑服，圣诞树、雪人、驯鹿、礼物箱、姜饼、铃铛、企鹅，练习和比赛都可以穿。把圣诞幸福条补满，来看拳馆的圣诞之夜吧，礼物就在那里 · 还有，我偷拍的搞笑服派对照片，也放在这封信里了，我把它做成卡片，免费送给每一间拳馆"});}
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xfunMail(G);}catch(e){console.error("xfun mail",e);}};}
/* v1.91.539 (Man, 24 Dec: "an invitation letter with a button"): Kru Daeng asks every story save, once, to send its camp card — quietly in the mailbox, live site only.
   The button opens the card with the send question ready. Settled once sent; the letter leaves by itself when sending closes. */
function xcardMail(G){if(!G||G.casual||G.trial||!G.flags||G.flags.xcardMail||G.flags.xshow||!xshowOn()||!((G.season||1)>1||G.week>=3))return;G.flags.xcardMail=1;
  addMail(G,{kind:"event",ev:"xcard",from:"丹师傅",title:"让我看看你的拳馆",
    body:"经理，今年圣诞节，我想看看大家的拳馆。布置好了没布置好，都发来吧。只有制作组看得到，我不会发到别处。1月5日我会抽三家拳馆，直接在游戏里发圣诞最美拳馆奖"});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xcardMail(g||arguments[0]);}catch(e){console.error("xcard mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xcardMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xcard")return _a(m);const F=G.flags||{};
  if(F.xshow)return `<p class="meta center">卡片收到了，1月5日揭晓</p>`;if(!xshowOn())return `<p class="meta center">已经过期了</p>`;
  return `<button class="btn primary" data-act="xcardgo">${F.xcamp?"发送拳馆卡片":"发送拳馆卡片 · 得星屑 ✦130"}</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xcard"?"":_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&Date.now()>=XSHOW_END&&G.mail.some(m=>m.ev==="xcard"))G.mail=G.mail.filter(m=>m.ev!=="xcard");};}
{const _c=ACT.showcase;ACT.showcase=function(){ccOpt().ltr=0;return _c.apply(this,arguments);};}
ACT.xcardgo=()=>{ACT.showcase({});if(xshowOn()){const o=ccOpt();o.ask=o.ltr=1;render();}};
/* v1.91.552 (Man, 25 Dec: "a Merry Christmas letter in the game"): Kati writes just to say it — no errand, a small gift inside. Every story save gets one each Christmas (25–27 Dec, by the player's own calendar);
   it stays out of a new camp's first two weeks, signs only the people who really live here, and leaves by itself after the 27th. */
const xgrtOn=()=>{if(typeof liveEvOff==="function"&&liveEvOff())return false;const d=todayStr().slice(5);return d>="12-25"&&d<="12-27";};
function xgrtMail(G){if(!G||G.casual||G.trial||!G.flags||!xgrtOn()||!((G.season||1)>1||G.week>=3))return;const y=todayStr().slice(0,4),K=G.F&&G.F.kati;if(G.flags.xgrt===y||!K||K.camp!=="player")return;G.flags.xgrt=y;
  const who=["kati","mali","rin","ploy","fah","prod_B","pailin"].filter(id=>G.F[id]&&G.F[id].camp==="player").map(id=>G.F[id].name).concat("丹师傅").join(" · ");
  addMail(G,{kind:"event",ev:"xgrt",from:K.name,title:"圣诞快乐",
    body:"今天没有事要拜托你，就是想给你写封信。\n\n早上我在拳馆门口挂了一只袜子，到了傍晚，被人塞满了没洗的缠手带。到现在还没找到是谁干的。\n\n谢谢你一直陪在擂台边。今晚好好休息，明天我们再接着练。"+"\n\n"+who});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xgrtMail(g||arguments[0]);}catch(e){console.error("xgrt mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xgrtMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xgrt")return _a(m);return m.done?`<p class="meta center">已领取星屑 ✦25</p>`:`<button class="btn primary" data-act="xgrtok" data-v="${m.id}">领取星屑 ✦25</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xgrt"?(m.done?"":"act"):_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&!xgrtOn()&&G.mail.some(m=>m.ev==="xgrt"))G.mail=G.mail.filter(m=>m.ev!=="xgrt");};}
ACT.xgrtok=d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!=="xgrt"||m.done)return;m.done=true;G.dust=(G.dust||0)+25;save();AU.sfx("level");render();};
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xfun")return xfunLetterHTML(m);}catch(e){console.error("xfun letter",e);}return _l(m);};}

/* v1.91.490 (Man, 15 Dec: "SR — give it free"): the comedy-outfit party card, art by Man (all seven in costume on the sofa) — free for every save through Kru Daeng's letter, never in a gacha box */
const XFUN_CARD="xfun_team",XF=(n,f,t)=>({n,f,l:"xfun",t});
CARDS[XFUN_CARD]={c:"kati",r:"SR",t:"搞笑服派对",hint:"2026年的圣诞礼物（来自丹师傅的信）",bg:"dorm_room",need:()=>false,steps:[
  XNa("服装投票结束的那天晚上，没有人肯脱下搞笑服，拳馆的客厅直接变成派对会场，丹师傅偷偷在书架上放了相机"),
  XF("fah","happy","最后一根鸡腿是珐的！姜饼是吃的那边，不是被吃的那边！"),
  XF("mali","happy","茉莉咬了小姜饼～，脸跟珐长得一模一样"),
  XF("ploy","happy","……是谁把我变成箱子的，在招供之前，我就双手抱胸坐着"),
  XF("rin","happy","（用手捂着嘴笑）……抱歉，珀洛伊，按照计算我是不会笑的，是数据错了"),
  XNa("穿企鹅装的白钰，在地毯正中央托着脸趴着。穿铃铛装的派琳，高高举起汽水杯，每笑一次，铃铛就响一次"),
  XF("kati","happy","各位，请看镜头！丹师傅要拍了哦！"),
  {choice:[{t:"用热可可的杯子跟大家干杯",fx:G=>["kati","mali","rin","ploy","fah"].forEach(id=>{if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",1);}),then:[XNa("杯子叮地碰在一起，派琳的铃铛也跟着响了，闪光灯亮起的瞬间，珀洛伊不小心笑了")]},
   {t:"偷偷再拍一张板着脸的珀洛伊",fx:G=>{if(G.F.ploy)add(G,"ploy","bond",1);},then:[XF("ploy","happy","……那张照片，不准传给我妈……已经传了？那算了，妈应该会很高兴")]}]},
  XNa("丹师傅把那张照片裱框，挂在定时拍的大合照旁边，相框底下，用歪歪的字写着“我们的第一个圣诞节”")]};
Object.assign(CARD_ART,{[XFUN_CARD]:{f:"sr_xfun_team",at:6}});
function xfunCardGive(G){if(!G)return false;G.cards=G.cards||{};if(G.cards[XFUN_CARD])return false;G.cards[XFUN_CARD]={n:1,lv:1,wk:absWeek(G),seen:false};try{save();}catch(e){}return true;}
function xfunLetterHTML(m){m.read=true;const newCard=xfunCardGive(G);const L=xmasOf(G),got=xfunHave(G),full=!!L&&(L.pts||0)>=XP_MAX;
  const st=got?"✅ 已获得圣诞搞笑服 · 可以用角色画面的“服装”按钮更换":!L?"圣诞活动还没开始 · 用下面的按钮开始吧":full?"幸福条满了 · 在圣诞之夜的场景领取礼物吧":`圣诞幸福 ${L.pts||0} / ${XP_MAX} · 补满后来看结局吧`;
  const mb="信箱",kx="圣诞",alt="圣诞搞笑服预览：角色图和像素图";const btn=got?`<button class="btn" data-act="mail">◂ ${mb}</button>`:!xmasOn()?"":`<button class="btn primary" data-act="${full?"xfinale":"evxmasmail"}">${full?"看结局并领取礼物":"前往圣诞活动"}</button>`;
  const fr="，来自",cardTxt=newCard?"SR卡“搞笑服派对”已放入图鉴，是丹师傅的免费礼物":"SR卡“搞笑服派对”已经在图鉴里了",cardBtn="查看卡片";return `<button class="btn sm ghost mback" data-act="mail">◂ ${mb}</button><div class="letter px xfunl"><div class="lhead"><small>${fr}</small><b>${esc(m.from)}</b><small>${kx}</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>
   <div class="xfunprev"><img src="${ASSET}xfun_preview.webp" alt="${alt}" loading="lazy"></div>
   <p class="meta center">${cardTxt}</p><div class="center endbtns"><button class="btn sm gold" data-act="cardinfo" data-v="xfun_team">${cardBtn}</button></div>
   <p class="meta center">${st}</p><div class="center endbtns">${btn}</div></div><div class="mdelrow">${mailDelRow(m)}</div>`;}
Object.assign(ACT,{evxmasmail:()=>{UI.modal=null;xopenHub();}});
function xmasFinaleGo(){const L=xmasOf(G);if(!L)return;const first=!L.fin;
  if(!L.fun){L.fun=1;xmasNewLook(XFUN_IDS.filter(id=>xfunOk(G,id)));save();}
  if(first){L.fin=1;xfinQuiet(G);xUnlockDec(XFIN_DEC[0],XFIN_DEC[1]);for(const id of xmasWalkers(G))if(XFIN_GIFT[id]&&G.F[id])add(G,id,"bond",3);save();}
  UI.modal=null;playScene(xmasFinale(G),()=>{xopenHub();},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{xfinale:()=>xmasFinaleGo()});
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xmas"&&xmasOf(G))return xmasHubHTML(m);}catch(e){console.error("xmas hub",e);}return _l(m);};}

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas joy gauge, Tum/Tuy by letter, the manager's Santa hat, a Christmas camp-card theme ---------- */
const XP_TRACK=[{at:100,k:"dust",n:20,t:"星屑 ✦ 20"},{at:250,k:"hat",t:"经理的圣诞帽"},{at:450,k:"free",n:1,t:"免费圣诞抽卡1次"},{at:700,k:"theme",t:"拳馆卡主题“圣诞节”"},{at:1000,k:"dust",n:80,t:"星屑 ✦ 80"},{at:1300,k:"srpick",t:"选1张圣诞SR卡"}];
const XP_MAX=XP_TRACK[XP_TRACK.length-1].at;
const xmasRew=k=>{try{const L=xmasOf(G);return !!(L&&L.rew&&L.rew[k]);}catch(e){return false;}};
function xpAdd(G,n,why){const L=xmasOf(G);if(!L||!n)return;const was=L.pts||0;L.pts=was+n;L.rew=L.rew||{};const got=[];
  for(const T of XP_TRACK){if(was<T.at&&L.pts>=T.at&&!L.rew["t"+T.at]){L.rew["t"+T.at]=1;
    if(T.k==="dust")G.dust=(G.dust||0)+T.n;else if(T.k==="free")G.xmasFree=(G.xmasFree||0)+T.n;else if(T.k==="hat")L.rew.hat=1;else if(T.k==="theme")L.rew.theme=1;else if(T.k==="srpick")L.rew.srpick=(L.rew.srpick||0)+1;got.push(T.t);}}
  try{toast(`🎄 圣诞幸福 +${n}${why?` (${why})`:""}${got.length?` · 获得 ${got.join(" · ")}`:""}`);}catch(e){}}
function xpGaugeHTML(L){const p=L.pts||0,pct=Math.min(100,p/XP_MAX*100),nx=XP_TRACK.find(T=>p<T.at),pick=(L.rew&&L.rew.srpick)||0;
  return `<div class="xhgauge"><div class="xhgh"><b>🎄 圣诞幸福</b><span class="num">${p}${p<XP_MAX?` / ${XP_MAX}`:""}</span></div>
   <div class="xhbar xgbar"><i style="width:${pct}%"></i>${XP_TRACK.map(T=>`<button class="xhnode ${p>=T.at?"on":""}" style="left:${T.at/XP_MAX*100}%" data-act="xpnode" data-v="${T.at}" aria-label="${T.at}点：${T.t}${p>=T.at?"（已获得）":""}"><b>${p>=T.at?"✓":"🎁"}</b></button>`).join("")}</div>
   <p class="meta">${nx?`再 <b class="num">${nx.at-p}</b> 获得 ${nx.t}`:"已获得所有阶段的奖励！"} · ${L.fin?"":"补满：圣诞之夜的场景 + 大家送的礼物（圣诞搞笑服） · "}${xmasOn()?"发礼物、包围假圣诞老人、抓假驯鹿（阿黛姨的信）都能获得点数":"发礼物、包围假圣诞老人都能获得点数"}</p>
   ${pick?`<button class="btn gold" data-act="xsrpick">🎁 选择圣诞SR卡（${pick})</button>`:""}${G.flags&&G.flags.xbpick?`<button class="btn gold" data-act="xbpick">🏆 选择美丽拳馆的奖品卡</button>`:""}</div>`;}
/* the last step: the player picks one Christmas SR they do not own yet */
function xsrPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&CARDS[k].r==="SR"&&cardOpen(G,k)&&!(G.cards||{})[k]);
  return `<h2>🎁 选1张圣诞SR卡</h2><p class="meta">圣诞幸福条最后阶段的奖品 · 只能选还没有的卡</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xsrget" data-v="${k}" data-rarity="SR" style="--rc:${CARD_R.SR.c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>SR</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>圣诞SR卡你已经全部拥有，改领星屑 ✦ 120吧</p><div class="center endbtns"><button class="btn gold" data-act="xsrget" data-v="dust">领取星屑</button></div>`}`;}
Object.assign(ACT,{
 xpnode:d=>{const T=XP_TRACK.find(x=>x.at===+d.v);if(T)toast(`🎁 ${T.at}点：${T.t}${(xmasOf(G).pts||0)>=T.at?" · 已获得":""}`);},
 xsrpick:()=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;UI.modal={type:"xsrpick"};render();},
 xsrget:d=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;L.rew.srpick--;if(d.v==="dust"){G.dust=(G.dust||0)+120;save();UI.modal=null;render();toast("星屑 ✦ +120");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v]){L.rew.srpick++;return;}G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`获得卡片“${C.t}”`);}});
/* Tum and Tuy come by letter now, every other day while the event runs (after the first present run) */
const xdays=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);
function xtumMail(G){const L=xmasOf(G);if(!L||!xtumReady(G))return;if((G.mail||[]).some(m=>m.ev==="xtum"&&!m.done&&!m.expired))return;const t=todayStr();if(L.tmail&&xdays(L.tmail,t)<2)return;
  L.tmail=t;const T=xthief(L),tuy=T===XTUY;
  addMail(G,{kind:"event",ev:"xtum",from:"寺庙前的青木瓜沙拉店，阿黛姨",title:tuy?"连扮成驯鹿的阿堆都出现了！":"假驯鹿来偷礼物了！",
    body:tuy?"经理啊，阿墩总算肯洗碗了，不过这次换他弟弟了。蒙着红面罩的阿堆，扮成驯鹿跑到拳馆附近来了，扛着比哥哥还大的袋子。请让女孩们去抓他，今天他在拳馆后面的围栏附近晃来晃去呢":"经理啊，那个捞水灯零钱的小偷阿墩啊，今年扮成红鼻子驯鹿，拖着村里人的礼物袋，拳馆后面那边，有铃铛声呢。请让女孩们去抓他，帮忙拿回来的话，阿姨请你们吃烤肉火锅"});}
/* v1.91.326 (Man: "a letter that reminds the player what is still waiting in the event and what it gives; the button goes to the overview") —
   at most one a real day, the old reminder is taken away when a new one comes, Tum keeps his own letter */
function xremList(G){const L=xmasOf(G),td=todayStr(),R=[];if(!L||!xmasOn()||!L.runs)return R;
  if(xmasReady(G))R.push("🎁 今天第一次发礼物 · 补充幸福条");
  {const T=XMAS_TIERS[L.tier||0];if(T)R.push(`🎁 发礼物达到 ${T.min} 分 · 获得 ✦${T.dust}${XT_REW[L.tier||0]?" · "+XT_REW[L.tier||0]:""}`);}
  if(xgangOpen()&&!(L.grun&&!L.grun.done)){const left=XG_TIERS.slice().reverse().filter(T=>!(L.gtiers||{})[T[0]]);if(left.length)R.push(`🎅 包围假圣诞老人 · ${left.map(T=>`奖牌：${T[1]} ${T[2]}＋获得 ✦${T[3]}${T[4]?" ฿"+T[4].toLocaleString():""}`).join(" · ")}`);}
  else if(L.grun&&!L.grun.done)R.push(`🎅 包围假圣诞老人 · 停在第${L.grun.k+1}场/9`);
  if((L.tier||0)>=1){const W=xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td);if(W.length)R.push(`🌃 一起去看灯饰：${W.map(id=>G.F[id].name).join(" · ")}${L.dress?" · 亲密度提升 + ✦":" · 走满3天就能获得她的圣诞装"}`);}
  if(xhOn(G)){const nx=XH_DEC.find(([n,s2,k])=>!decorOwned(G,s2,k));if(nx)R.push(`🔥 发礼物困难模式 ${nx[0].toLocaleString()}＋ · 获得拳馆装饰“${xhName(nx)}”（商店没有卖）`);}
  if((G.xmasFree||0)>0)R.push(`🎰 免费圣诞抽卡 ${G.xmasFree} 次`);
  return R;}
/* v1.91.517 (Man): the finale has been seen = the event is done for this player. No more daily reminder from Kru Nuch, and the other Christmas letters arrive already read (still there to open and play) */
function xfinQuiet(G){const L=xmasOf(G);if(!L||!L.fin||!G.mail)return false;if(G.mail.some(m=>m.ev==="xrem"))G.mail=G.mail.filter(m=>m.ev!=="xrem");for(const m of G.mail)if(m.kind==="event"&&(m.ev==="xmas"||m.ev==="xtum"))m.read=true;return true;}
function xremMail(G){const L=xmasOf(G);if(!L||!xmasOn()||!L.runs||L.fin||L.noRem===xmasYr())return;const td=todayStr();if(L.remD===td)return;const R=xremList(G);L.remD=td;if(!R.length)return;
  G.mail=(G.mail||[]).filter(m=>m.ev!=="xrem");
  addMail(G,{kind:"event",ev:"xrem",from:"努老师 · 香山村学校",title:"今天圣诞活动也在等着你哦",body:"经理你好，今天还有可以做的事，共 "+R.length+" 件。\n\n"+R.map(x=>"• "+x).join("\n")+"\n\n孩子们也要我替他们谢谢诗里猜拳馆。"});}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xrem")return `<button class="btn primary" data-act="xremgo">🎄 前往圣诞活动</button>`;return _a(m);};}
ACT.xremgo=()=>{const m=(G.mail||[]).find(x=>x.ev==="xrem");if(m){m.read=true;m.done=true;}xopenHub();};
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){console.error("xtum mail",e);}};}
{const _e=evSettle;evSettle=function(m){if(m&&!m.done&&m.kind==="event"&&m.ev==="xtum"&&!xtumReady(G))m.done=true;return _e(m);};}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xtum"){const L=xmasOf(G);return m.done||!L||!xtumReady(G)?`<p class="meta center">抓到假驯鹿了 · 圣诞幸福已加进幸福条</p>`:`<button class="btn primary" data-act="xtumopen">🦌 去追捕${xthief(L).name.split(" ")[0]}</button><p class="meta center">2回合比赛，不会受伤 · 赢了圣诞幸福 +60（输了 +20）</p>`;}return _a(m);};}
/* the manager's Santa hat (chibi) and the Christmas camp-card theme */

/* ---------- v1.91.29x (Man, 3 Dec 2026): the event announces itself — a one-time popup with the poster and the code, and a slim banner on the home screen ---------- */
const XMAS_CODE="XMASMOE69";
function xpopHTML(){const L=xmasOf(G),own=xmasPool(G).filter(k=>(G.cards||{})[k]).length;
  return `<div class="xpop"><img class="xpopimg" src="${ASSET+"xmas_pop.webp"}" alt="圣诞活动海报，诗里猜拳馆的五位女孩穿着圣诞老人装">
   <h2>🎄 圣诞活动来了！</h2><p class="meta">诗里猜拳馆的圣诞老人 · 12月4日 – 1月4日</p>
   <ul class="xpopl"><li>🎁 到香山村学校帮忙发礼物（可以反复玩）</li><li>🦌 抓假驯鹿 · 🎅 包围假圣诞老人</li><li>🃏 圣诞抽卡 ${xmasPool(G).length}张 · 经理的圣诞帽</li></ul>
   <div class="xpcode"><small>活动兑换码</small><b>${XMAS_CODE}</b></div>
   <div class="xpbtns">${L?`<button class="btn primary" data-act="xpopgo">前往活动页</button>`:`<button class="btn primary" data-act="xpopgo">使用兑换码开始活动</button>`}<button class="btn gold" data-act="xpopbox">🎄 看圣诞抽卡</button></div>
   <button class="btn ghost sm" data-act="closeModal">之后再说</button></div>`;}
/* v1.91.395 (journey test): the poster shows once per device, not once per save; the event stays in the mail and the event button */
const xpopSeen=()=>{try{localStorage.setItem("mtm_xpop_seen",String(xmasYr()));}catch(e){}};
const xpopDue=()=>{try{return !!(G&&xmasOn()&&!(G.flags&&G.flags.xpop)&&!(function(){try{const v=+localStorage.getItem("mtm_xpop_seen")||0;return v&&(v>1?v:2026)>=xmasYr();}catch(e){return null;}})()&&((G.flags&&G.flags.xpopN)||0)<3&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&UI.tab==="home"&&!newQuiet(G)&&obOpen("xpop"));}catch(e){return false;}};
/* Man (3 Dec 2026): light snow over the game while the event runs; off in scenes and fights, with reduced motion, or from Settings */
let xrDay="";
/* the v2.2 "what's new" card is the Christmas popup in the game (Rin posts the long version on Discord) */
{const _w=maybeWhatsNew;maybeWhatsNew=function(){try{const P=nextPatch();if(P&&P.id==="2.2"&&G){if(xmasOn())G.newsSeen="2.2";return;} /* before 4 Dec: keep it for later; from 4 Dec the Christmas popup takes its place */}catch(e){}return _w.apply(this,arguments);};}
function xsnowSync(){try{let el=document.getElementById("xsnow");const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on=!!G&&xmasOn()&&SETTINGS.snow!==false&&!rm;if(!on){if(el)el.remove();return;}if(el)return;
  el=document.createElement("div");el.id="xsnow";el.setAttribute("aria-hidden","true");let s="";
  for(let i=0;i<26;i++){const x=(i*37+11)%100,d=9+(i*7)%9,dl=-((i*13)%17),z=2+(i*5)%4,o=(.3+(i%4)*.12).toFixed(2);
    s+=`<i style="left:${x}%;width:${z}px;height:${z}px;opacity:${o};animation-duration:${d}s,${(d/3).toFixed(1)}s;animation-delay:${dl}s,${dl}s"></i>`;}
  el.innerHTML=s;document.body.appendChild(el);}catch(e){}}
{const _r=render;render=function(){if(xpopDue()){G.flags=G.flags||{};G.flags.xpopN=(G.flags.xpopN||0)+1; /* v1.91.325: counted as seen when it is closed or used — a tap elsewhere no longer loses it (at most 3 tries) */try{save();}catch(e){}UI.modal={type:"xpop"};}if(G&&xmasOn()){G.flags=G.flags||{};G.flags.xcc=1;const td=todayStr();if(xrDay!==td){xrDay=td;try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){}}} /* a game left open past midnight still gets the day's Tum letter */const r=_r.apply(this,arguments);xsnowSync();return r;};}
const xopenHub=()=>{G.flags=G.flags||{};if(!(xmasOf(G)&&xmasOf(G).old))G.flags.evAsk=1;if(!xmasOf(G))xmasRedeem();const m=(G.mail||[]).find(x=>x.ev==="xmas");if(m)UI.modal={type:"letter",id:m.id};else UI.modal={type:"xmhub"};render();save();};
Object.assign(ACT,{xpopgo:()=>{G.flags.xpop=1;xpopSeen();UI.modal=null;xopenHub();},xpopbox:()=>{G.flags.xpop=1;G.flags.evAsk=1;xpopSeen();UI.modal=null;if(!xmasOf(G))xmasRedeem();ACT.gopen({v:"xmas"});},xhome:()=>xopenHub(),xpopshow:()=>{UI.modal={type:"xpop"};render();}});
{const _cm=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="xpop"&&G){G.flags=G.flags||{};G.flags.xpop=1;xpopSeen();}return _cm.apply(this,arguments);};}
/* Man (3 Dec 2026): no home-screen event banner — the opening popup and the glowing letter are enough */

/* ---------- Man (3 Dec 2026): Discord camp-decorating contest (#แต่งค่ายคริสต์มาส) ----------
   Everyone who posts their camp gets XCAMP… by DM from Coach Daeng (✦130 — plain dust, because the codes arrive on 5 Jan after the Christmas box has closed).
   Coach Daeng draws 3 posters at the end: each gets a one-off XBEST… code by DM — gold frame + title on the camp card,
   and any Christmas card they pick. The bot writes only hashes of those codes to discord/xbest.json (public repo). */
const XC_SALT="siriCHAI-xmascamp";
function xcFnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function xcampCode(){return "XCAMP"+(xcFnv(XC_SALT+"|all").toString(36).toUpperCase()+"00000").slice(0,5);}
async function xbestOk(v){try{const r=await fetch("discord/xbest.json",{cache:"no-store"});if(!r.ok)return false;const j=await r.json();
  const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xbest|"+v));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  return Array.isArray(j.h)&&j.h.includes(h);}catch(e){return false;}}
function xcRedeem(v){if(!G)return false;G.flags=G.flags||{};
  if(v===xcampCode()){if(G.flags.xcamp){toast("这个兑换码在此存档已经用过了");return true;}
    G.flags.xcamp=1;G.dust=(G.dust||0)+130;save();AU.sfx("level");toast("谢谢你来秀拳馆！获得星屑 ✦ 130");return true;}
  if(/^XBEST[0-9A-Z]{6}$/.test(v)){if(G.flags.xbest){toast("这个存档已经领过美丽拳馆的奖品了");return true;}
    xbestOk(v).then(ok=>{if(!ok){AU.sfx("miss");toast("这个兑换码还不能用。如果刚从丹师傅那里收到，请等5分钟左右再试一次");return;}
      G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 恭喜！2026年圣诞美丽拳馆");});return true;}
  return false;}
{const _rc=redeemCode;redeemCode=function(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(v&&xcRedeem(v))return;return _rc.apply(this,arguments);};}
function xbPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&(CARDS[k].r==="SR"||CARDS[k].r==="SSR")&&!(G.cards||{})[k]).sort((a,b)=>(CARDS[b].r==="SSR")-(CARDS[a].r==="SSR"));
  return `<h2>🏆 2026年圣诞美丽拳馆</h2><p class="meta">你的拳馆卡已获得金框和称号 · 选1张还没有的圣诞卡</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xbget" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>${C.r}</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>圣诞的SR和SSR卡你已经全部拥有，改领星屑 ✦ 300吧</p><div class="center endbtns"><button class="btn gold" data-act="xbget" data-v="dust">领取星屑</button></div>`}`;}
/* v1.91.469 (Man, 15 Dec): players who sent their camp card from the game (privately) are in the same 5 Jan draw.
   Their prize arrives in the game: discord/xwin.json holds only SHA-256 hashes of the winning camps' ids (the repo is public). */
let xwinDone="";
async function xwinCheck(){if(typeof G==="undefined"||!G||!G.flags||!G.flags.xshow||G.flags.xbest||!G.hofId||xwinDone===G.hofId)return;if(Date.now()<Date.UTC(2027,0,4,17))return;xwinDone=G.hofId;
  try{const r=await fetch("discord/xwin.json",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xwin|"+G.hofId));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    if(!Array.isArray(j.h)||!j.h.includes(h)||G.flags.xbest)return;
    G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 恭喜！在丹师傅的抽选中，你的拳馆当选为2026年圣诞美丽拳馆");}catch(e){}}
setInterval(()=>{if(typeof UI!=="undefined"&&!UI.scene&&!UI.fight&&!UI.modal)xwinCheck();},20000);
Object.assign(ACT,{
 xbpick:()=>{if(G&&G.flags&&G.flags.xbpick){UI.modal={type:"xbpick"};render();}},
 xbget:d=>{if(!G.flags||!G.flags.xbpick)return;if(d.v==="dust"){G.flags.xbpick--;G.dust=(G.dust||0)+300;save();UI.modal=null;render();toast("星屑 ✦ +300");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v])return;G.flags.xbpick--;G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`获得卡片“${C.t}”`);}});

/* ---------- Man (3 Dec 2026): Christmas camp decor — the shop sells all of it during the event; one piece a week is free for playing the event ----------
   Man drew all 24 pieces (+ the 4 matching training yards and the event versions of the buildings); art:1 pieces show once their layer is in a/camp/. */
const XDEC={tree:{xfir:{name:"圣诞老人的圣诞树",r:"SR",price:38000,art:1},xbells:{name:"金铃铛树",r:"SR",price:38000,art:1},xholly:{name:"鸡蛋花冬青树",r:"R",price:30000,art:1},xblossom:{name:"灯串樱花",r:"R",price:30000,art:1}},
 gate:{xsanta:{name:"圣诞老人门",r:"R",price:22000,art:1},xever:{name:"绿松金门",r:"R",price:22000,art:1},xcandy:{name:"糖果门",r:"R",price:22000,art:1},xstar:{name:"星光门",r:"SR",price:32000,art:1}},
 ring:{xsanta:{name:"圣诞老人拳台",r:"SR",price:42000,art:1},xever:{name:"绿松金拳台",r:"SR",price:42000,art:1},xcandy:{name:"糖果拳台",r:"SR",price:42000,art:1},xstar:{name:"星光拳台",r:"SR",price:52000,art:1}},
 vehicle:{xsanta:{name:"圣诞老人的红色车",r:"SR",price:48000,art:1},xever:{name:"绿松小巴",r:"SR",price:48000,art:1},xcandy:{name:"糖果面包车",r:"SR",price:48000,art:1},xstar:{name:"星光嘟嘟车",r:"SR",price:48000,art:1}},
 track:{xsanta:{name:"圣诞老人跑道",r:"R",price:20000,art:1},xever:{name:"绿松跑道",r:"R",price:20000,art:1},xcandy:{name:"糖果跑道",r:"R",price:20000,art:1},xstar:{name:"星光跑道",r:"SR",price:28000,art:1}},
 bags:{xsanta:{name:"圣诞老人沙袋",r:"R",price:12000,art:1},xever:{name:"绿松沙袋",r:"R",price:12000,art:1},xcandy:{name:"糖果沙袋",r:"R",price:12000,art:1},xstar:{name:"星光沙袋",r:"R",price:16000,art:1}}};
for(const [slot,O] of Object.entries(XDEC))for(const [k,v] of Object.entries(O))CAMP_DECOR[slot].items[k]={...v,shop:1,xm:1};
/* v1.91.326 (Man: "is there enough camp decor in the event?") — the round-up medals and the joy-gauge finale give decor too; those pieces leave the shop */
const XG_MED_DEC={bronze:["bags","xever"],silver:["track","xever"],gold:["ring","xever"]},XFIN_DEC=["tree","xholly"];
for(const [m,[slot,key]] of Object.entries(XG_MED_DEC)){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`包围假圣诞老人 奖牌：${{bronze:"铜",silver:"钱",gold:"金"}[m]}`;}
{const D=CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]];D.shop=0;D.xq="圣诞之夜的场景（幸福条全满）";}
function xUnlockDec(slot,key){G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(G.decorUnlocks[slot].includes(key))return false;G.decorUnlocks[slot].push(key);return true;}
/* v1.91.326: the starlight set (and the golden bells tree) leave the shop — they come only from the hard gift mode (XH_DEC) */
for(const [n,slot,key] of XH_DEC){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`发礼物困难模式 ${n.toLocaleString()}分以上`;D.r="SR";}
/* colours count in the yearly camp beauty contest: santa red, evergreen green, candy cane white, starlight gold; the trees by what they look like */
{const TC={xsanta:"red",xever:"green",xcandy:"white",xstar:"gold",xfir:"green",xbells:"gold",xholly:"white",xblossom:"pink"};
 for(const [slot,O] of Object.entries(XDEC))for(const k of Object.keys(O))DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{[k]:TC[k]});}
/* a drawn piece shows once its layer for the painted camp is in a/camp/ (the build lists them in __MTM_CAMPART); a tree also needs its 8-frame sheet, leaf layer and CA_TREE entry */
const XDEC_PFX={tree:"tree_",gate:"gate_",ring:"ring_",vehicle:"car_",track:"track_",bags:"bag_"};
function xdecArt(slot,key){const L=(typeof window!=="undefined"&&window.__MTM_CAMPART)||[];if(!L.includes(XDEC_PFX[slot]+key+".webp"))return false;
  return slot!=="tree"||(L.includes("leaf_"+key+".webp")&&typeof CA_TREE!=="undefined"&&!!CA_TREE[key]);}
function decorOwned(G,slot,key){return !!(G&&G.decorUnlocks&&G.decorUnlocks[slot]&&G.decorUnlocks[slot].includes(key));}
function decorVis(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D)return false;
  if(D.art&&!xdecArt(slot,key))return false;
  if(D.xm&&!xmasOn()&&!decorOwned(G,slot,key))return false;return true;}
/* the free piece of each event week: drawn pieces first once they exist, the coded ones fill in */
const XDEC_FREE=[["bags","xsanta"],["track","xsanta"],["gate","xsanta"],["tree","xfir"],["ring","xsanta"],["vehicle","xsanta"],["bags","xcandy"],["gate","xcandy"]];
const xwk=()=>{const t=todayStr();return t<XMAS_FEST.from?0:Math.min(4,Math.floor(xdays(XMAS_FEST.from,t)/7));};
function xdecFree(G){return XDEC_FREE.filter(([s,k])=>decorVis(G,s,k)||decorOwned(G,s,k));}
function xdecClaimable(G){const L=xmasOf(G);if(!L||!xmasOn())return null;const weeks=(L.xw||[]).length,got=L.xdec||0,list=xdecFree(G);
  if(got>=weeks)return null;const nx=list.slice(got).find(([s,k])=>!decorOwned(G,s,k));return nx||null;}
{const _xa=xpAdd;xpAdd=function(G,n){const L=xmasOf(G);if(L&&n){L.xw=L.xw||[];const w=xwk();if(!L.xw.includes(w))L.xw.push(w);}return _xa.apply(this,arguments);};}
{const _xg=xpGaugeHTML;xpGaugeHTML=function(L){const h=_xg.apply(this,arguments);if(!xmasOn())return h;/* v1.91.580: the weekly free decor belongs to the real festival */const c=xdecClaimable(G),got=L.xdec||0;
  const box=c?`<div class="xdec"><span class="xdec-ic">🎁</span><span><b>本周的拳馆装饰</b><small>${esc(CAMP_DECOR[c[0]].items[c[1]].name)} · 本周玩过活动的人免费</small></span><button class="btn sm gold" data-act="xdecget">领取</button></div>`
   :`<p class="meta xdec-line">🎄 每周免费1件拳馆装饰${got?` · 已领取 ${got} 件`:""} · 下周再来领</p>`;
  return h+box;};}
ACT.xdecget=()=>{const L=xmasOf(G),c=xdecClaimable(G);if(!L||!c)return;const [slot,key]=c;L.xdec=(L.xdec||0)+1;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];
  if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor=G.decor||{};G.decor[slot]=key;save();AU.sfx("gift");render();toast(`获得“${CAMP_DECOR[slot].items[key].name}”，已经帮你装饰在拳馆了`);};

/* v1.91.340 (Man): Nang Tani's Christmas outfit — once per festival-time camp, leave her a present at the banana grove (or her shrine).
   Pick one of three; whichever it is, she turns up in the dream that night wearing the outfit, and wears it in dream fights during the festival. */
CAMP_ACTIONS.xm_tani_gift={get name(){return typeof G!=="undefined"&&G&&G.gh&&G.gh.shrine?"在芭蕉娘娘的神龛供上圣诞礼物":"在芭蕉丛放圣诞礼物";},
  desc:"仅1次 · 选一份送给芭蕉娘娘的礼物 · 获得她的圣诞装",cost:500,
  get hidden(){try{return typeof G==="undefined"||!G||!xmasOn()||!G.gh||!G.gh.on||!!G.gh.xg;}catch(e){return true;}}};
function xtGiftScene(G){const S=G.gh,sh=!!S.shrine,give=(k,m)=>G2=>{S.xg=k;S.merit=Math.min(100,(S.merit||0)+m);S.mw=typeof gameWeek==="function"?gameWeek(G2):S.mw;};
  const dream={n:"nar",bg:"dream",t:"那天晚上，你梦到所有的芭蕉树都缠上了红色和绿色的灯串"};
  return [XN(sh?"圣诞节前一晚，你拿着小小的礼物箱，走到芭蕉丛旁边芭蕉娘娘的神龛，拳馆的灯，只照到半路":"圣诞节前一晚，你拿着小小的礼物箱，走到拳馆后面的芭蕉丛，拳馆的灯，只照到半路","camp_night"),
    XNa("箱子里放什么呢"),
    {choice:[
      {t:"用红纸包着、绑绿缎带的椰丝糯米球",fx:give("khanom",3),then:[XNa("把箱子放在芭蕉树根，明明没有风，叶子却轻轻摇了起来"),dream,
        XTN("呵呵……包得真漂亮呢，拆礼物这种事，不知道是多久以前的事了"),XTN("糯米球有一点太甜，不过妾身全部吃掉了，吃了几颗，不准问哦")]},
      {t:"金色星星图案的三色丝布",fx:give("silk",8),then:[XNa("你把丝布缠在最大的芭蕉树上，星星图案映着灯光，闪闪发亮"),dream,
        XTN("星星图案的丝布……绑得好紧呢，你以为妾身会逃走吗？"),XTN("……这下，妾身就是芭蕉丛里最美的了，其他的树全都在嫉妒呢，呵呵，呵呵")]},
      {t:"小小的圣诞帽",fx:give("hat",3),then:[XNa("把圣诞帽放在香蕉叶根部，白色的毛球在风中摇晃，再次回头的时候，帽子已经不见了"),dream,
        XTN("不知道是谁留下的帽子，只是稍微戴戴看而已"),XTN("……不要这样一直看！才没有害羞！")]}]},
    XTN("这件衣服，街上的女孩子都在穿，所以妾身也穿穿看，不是喜欢哦！只是穿穿看而已"),
    XTN("哪天晚上，在梦里跟你的选手对战的时候，妾身就穿这件来吧，就当作是礼物的回礼"),
    {inject:G2=>[XNa(`🎄 获得芭蕉娘娘的圣诞装 · 节日期间，在梦里对战时她会穿这件 · 拳馆功德 +${G2.gh.xg==="silk"?8:3}`)]}];}
{const _c=ACT.campact;ACT.campact=function(d){if(d&&d.v==="xm_tani_gift"){UI.cfxIds=null;const note=doCampAction(G,d.v);if(note==null)return;UI.modal=null;save();
    playScene(xtGiftScene(G),()=>{save();render();},{bg:"camp_night",look:"casual"});render();return;}return _c.apply(this,arguments);};}
