/* v1.91.360 (Man, 8 Dec): women's Muay Thai, the real story behind the game — and a proper celebration when the camp wins the province.
   Real events are told with made-up stadium and camp names, the way the rest of the game does it.
   Hooks: newsItems (ui.js) · startLine (data.js) · EV_MUST (ui.js) · quiz questions pushed into QS_Q. */

/* ---- news bar: one item every third week ---- */
const WMT_NEWS=[
 "首都的大型泰拳会场宣布，数十年来首次设立女子量级，抢票的拳迷一路排到了马路上",
 "今年的大赛，女子冠军奖金和男子冠军一样多。老师傅说：“以前谁都不敢相信会有这么一天”",
 "府泰拳协会首次开办女裁判培训，两天就额满了",
 "府内许多拳馆开了女子泰拳班，新学员几乎翻倍",
 "部分庙会拳台到现在还让女选手从围绳底下钻过去，在网上吵了一整晚",
 "七十岁的师傅说：“以前连让女人碰拳台都不准，今天，我的徒弟当上了女子冠军”",
 "泰国女选手再夺世界冠军，在国外拳台中央跳拜师舞的照片传遍社交平台"];
function wmtNews(G){if(!G||(G.week||0)%3!==0)return null;const i=Math.floor(((G.season||1)*17+(G.week||0))/3)%WMT_NEWS.length;return WMT_NEWS[i];}

/* ---- ring call: now and then, round 1 of a proper bout ---- */
const WMT_CALL=["这一场是女子泰拳，各位观众！以前女性连碰一下拳台都不行，今天她们是压轴大战！",
 "谁说女子比赛只是配菜？今晚让你们看看真本事！",
 "双方的女选手堂堂正正跨过围绳上台了！这个时代，拳台是大家的！"];
const WMT_TIERS={local:1,district:1,semi:1,final:1,special:1};
function wmtCall(F){if(!F||F.round!==1||!WMT_TIERS[F.tier])return "";const id=(F.A&&F.A.f&&F.A.f.id)||"",h=((F.week||0)*7+id.length*3+((F.B&&F.B.f&&F.B.f.id)||"").length)%9;
  return h===0?WMT_CALL[((F.week||0)+id.length)%WMT_CALL.length]+" ":"";}

/* ---- quiz show: real history, checked against news and the Ministry of Culture ---- */
if(typeof QS_Q!=="undefined"&&Array.isArray(QS_Q)&&QS_Q.length>=3){QS_Q[1].push(
 ["泰国的“泰拳日”是几月几日？",["2月6日","3月17日","4月13日","5月1日"],0,"是被尊为“泰拳之父”的虎王登基的日子"],
 ["被尊为“泰拳之父”的国王是哪一位？",["虎王（帕昭素）","兰甘亨王","达信王","那莱王"],0,""]);QS_Q[2].push(
 ["拉差达慕恩体育馆在首次允许女选手比赛之前，大约禁止了多少年？",["大约77年","5年","从没禁止过","200年"],0,"泰国第一座泰拳体育馆，在RWS赛事中向女子比赛敞开了大门"],
 ["2023年的RWS，女子冠军的奖金和男子冠军比起来如何？",["完全一样","只有一半","没有奖金","改送礼物"],0,"锦标赛冠军的奖金，双方都是300万铢"],
 ["在部分拳台的老规矩里，女选手要怎么上台？",["从最下面的围绳钻过去","从最上面的围绳跨过去","爬上角柱","直接跳过拳台"],0,"因为旧时相信，女性不能从围绳上方跨过"]);}

/* ---- the championship parade (each year the camp wins the province) ---- */
const WMT_RING={pailin:"实验室里什么都有图表，就是没有现在这片欢呼……珀洛伊，姐姐做到了",prod_B:"替我记住这个画面……我的手在抖，画不了",kati:"爷爷……我走到这里了！经理！我们做到了！",
 mali:"妈妈，你一定在看直播吧！妈妈～茉莉当上冠军了～！",
 rin:"一切都照计划……除了眼泪。这个不在计划里",
 ploy:"这条腰带比想象中重……送给这一年来站在我旁边的每个人",
 fah:"看到了吧！珐就说自己最强！……经理，现在不准看珐的脸！"};
const WMT_PARADE={pailin:"从十五岁起，我就没坐过车斗了。都忘了这风吹起来这么舒服",prod_B:"路两边大家都在挥手，数不过来……今天，不数也没关系",kati:"小时候我就是坐这个车斗去打庙会比赛的。今天，我带着腰带一起回来了……",
 mali:"茉莉挥手挥到胳膊酸了～又是谁给我椰香饼呀～！",
 rin:"道路两旁，大约三百人……不，已经数不清了",
 ploy:"被这样挥手，我完全不习惯……不过，也不坏",
 fah:"大家都在对珐挥手！……不是对珐？行吧，就当是对我们拳馆！"};
function wmtChamps(G){return Object.values(G.champ||{}).filter(id=>G.F[id]&&G.F[id].camp==="player");}
/* v1.91.362 (Man, 8 Dec): the parade is the spectacle now — the ring moment already plays in the belt award, so this is the next day:
   a flower-decked pickup, klong yao drums, the whole tambon at the temple ground, and a painted picture of her that you only see by winning */
function champParadeSteps(G){const ids=wmtChamps(G);if(!ids.length)return [];const c=ids[0],
  times=(G.honors||[]).filter(h=>h.kind==="province"&&h.id===c).length;
  const cgOf=id=>`cg_champ_${id}`,hasCG=id=>["kati","mali","rin","ploy","fah","pailin","prod_B"].includes(id);
  const out=[{inject:G=>{try{AU.startMusic("parade");}catch(e){}G.champCG=G.champCG||{};ids.forEach(id=>{if(hasCG(id))G.champCG[id]=G.season||1;});return [];}},
   G.casual?{n:"nar",bg:"market_morning",t:`隔天早上，这一带的人：${G.casual.camp||"拳馆"} 开来装着音箱、挂满万寿菊的皮卡，一直接到拳馆门口。丹师傅坐在车斗尾端，一脸不想来，却又不肯下车`}:{n:"nar",bg:"market_morning",t:times>1?"隔天早上，车队又开进镇上。今年镇上的人前一晚就备好了横幅和花环等着":"隔天早上，旺叔的摩的带头，后面是装着音箱、挂满万寿菊的皮卡，阿黛姨在青木瓜沙拉店前挥着布"},
   {n:"nar",bg:"temple",t:"车队开进寺庙广场，长鼓乐队咚、咚、锵地迎接。全镇的人都站到路边，花环套了又套，套到都看不见脸了"}];
  ids.forEach((id,k)=>{const cg=hasCG(id)?cgOf(id):null,st=x=>cg?{...x,cg}:x;
   out.push(st({n:id,f:"happy",l:"fight",t:WMT_RING[id]||(k?"两个量级，两条腰带，同一间拳馆！":"谢谢相信我们的每个人！这条腰带属于诗里猜拳馆！")}),
    st({n:id,f:"flustered",l:"fight",t:WMT_PARADE[id]||"没想到镇上有这么多人等着我们……"}));});
  out.push({n:"coach",t:times>1?"要哭可以，先去跟每个人挥挥手……今年要是能比去年哭得少一点就好了":"别哭。先跟大家挥完手，再去佛堂后面哭"},
   G.casual?{n:"nar",bg:typeof qcHome==="function"?qcHome(G):"camp",t:`车队回到这里停下：${G.casual.camp||"拳馆"} 门口，大家挤在一起拍合照。你站在最边上，就是临时雇来的教练平常站的位置……可是 ${G.F[c].name} 拉着你的胳膊，把你带到了照片正中央`}:{n:"nar",bg:"camp",t:"车队在诗里猜拳馆的招牌前停下，冠军腰带摆进了荣誉角，大家在训练拳台前挤成一团拍合照"},
   {inject:()=>{try{if(typeof UI!=="undefined"&&UI){UI.ccard=UI.ccard||{mood:"sunset",theme:"dex",lineup:1};UI.ccard.theme="gold";UI.ccard.lineup=1;}}catch(e){}try{AU.startMusic("hub");}catch(e){}return [];}},
   {n:"nar",t:G.casual?"📸 夺冠庆祝照已保存到名人堂":"📸 夺冠庆祝照已保存到名人堂 · 点拳馆门口的 📸，可以保存“冠军金”主题的拳馆卡片，跟朋友炫耀"});
  return out;}

/* ---- Grandpa Chai took in girls when no camp would ---- */
function wmtChaiSteps(){return [
 {n:"nar",bg:"night",t:"训练后的一个晚上，丹师傅擦着一张木框旧照片。猜师傅旁边，站着一个穿着宽大泰拳短裤的小女孩"},
 {n:"coach",t:"猜师傅收卡蒂练拳的时候，全县的人都在笑。那时候的拳馆不收女孩，有的会场连围绳都不让女人碰"},
 {n:"coach",t:"因为这样，有些师兄就转走了。猜师傅谁也没拦，只说了一句：“拳头可不会问是谁打的”"},
 {n:"kati",f:"flustered",l:"casual",t:"师傅！又讲这件事……"},
 {n:"kati",f:"sad",l:"casual",t:"第一次打庙会比赛，他们叫我从最下面的围绳钻上去，说女人不能跨过围绳。我丢脸到整张脸都没感觉了"},
 {n:"kati",f:"happy",l:"casual",t:"回到拳馆后，爷爷牵着我的手，让我从训练拳台最上面的围绳跨过去，说：“在这间拳馆，你什么时候都可以跨过去”"},
 {n:"coach",t:"所以这间拳馆才会是这个样子。别处不肯收的女孩，猜师傅全都收了"},
 {choice:[
  {t:"猜师傅比我想的还要开明呢",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"嗯！……现在，这个角色轮到经理了哦"}]},
  {t:"以后不管在哪座拳台，都要让大家跨过围绳",fx:G=>add(G,"kati","trust",3),then:[{n:"coach",t:"说起来简单……不过，只要我们出的冠军够多，哪座拳台都得让路"}]}]},
 {n:"nar",t:"旧照片挂回了原处，就在那条没有让任何人钻过的训练拳台围绳旁边"}];}

if(typeof EVENTS!=="undefined")EVENTS.push(
 {id:"champ_parade",annual:true,pri:90,look:"fight",bg:"market_morning",parade:true,when:G=>G.week>=49&&wmtChamps(G).length>0,steps:[{inject:G=>champParadeSteps(G)}]},
 {id:"chai_girls",pri:20,look:"train",bg:"night",when:G=>(G.season||1)===1&&G.week>=9&&G.week<=40&&!!(G.seen&&G.seen.prologue)&&inCamp(G,"kati"),steps:wmtChaiSteps()});
