// v1.91.230 (Man): the Golden Tiger arc — it opens only once Fah and Ploy both train with us (and Ploy's knee has healed),
// then runs about a year on its own clock: Coach Kriangkrai on screen, a contract fight over Fah, four challenge bouts
// (Fah vs Baiyok, Ploy vs Petchara among them), a smear the player has to answer, and a 3-on-3 reckoning.
// Afterwards Petchara stays on as Golden Tiger's captain and Baiyok walks her own road, training as a guest at other gyms.
TIER.tiger={name:"来自黄金虎的战书",win:16000,lose:7000,rep:3};
TIER.tigerfin={name:"清算之战 诗里猜 × 黄金虎",win:30000,lose:12000,rep:5};
const TG_KR="格莱教练",TG_BOSS="虎老板";
const tgF=G=>(G.flags=G.flags||{});
const tgReady=G=>inCamp(G,"fah")&&inCamp(G,"ploy")&&G.flags&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0);
// arc clock in weeks since it opened (-1 = not open yet); starts the first week both are with us
function tgT(G){const F=tgF(G);if(F.tgAbs==null){if(!tgReady(G))return -1;F.tgAbs=absWeek(G);tgSquad(G);}return absWeek(G)-F.tgAbs;}
// Golden Tiger's two senior fighters besides the prodigies, so Kati and Mali have someone to answer (made once, matched to our best in each division)
const TG_SQUAD={A:["tg_A","安潘 · 黄金虎","安潘","#8a6d1f"],B:["tg_B","通寇 · 黄金虎","通寇","#a8461e"]};
function tgSquad(G){for(const div of ["A","B"]){const [id,full,name,color]=TG_SQUAD[div];if(G.F[id])continue;
  const src=roster(G).filter(f=>f.div===div).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||G.F[LEADS[div][0]];if(!src)continue;
  const f=baseFighter(id,{name,full,div,camp:"rival",color,potential:Math.min(20,(src.potential||16)),a:{}});
  for(const k in src.a)f.a[k]=Math.max(1,Math.min(20,src.a[k]-.4));f.lvl=Math.max(1,src.lvl||5);f.xp=0;f.canon=false;f.met=true;f.skills={...(src.skills||{})};f.elo=Math.max(1000,(src.elo||1200)-40);
  G.F[id]=f;G.rank=G.rank||{A:{},B:{}};G.rank[div]=G.rank[div]||{};G.rank[div][id]={pts:0,w:0,l:0,d:0};}
  if(typeof syncFighterAges==="function")syncFighterAges(G);}
const tgDone=G=>!!tgF(G).tgEnd;
const tgActive=G=>tgF(G).tgAbs!=null&&!tgDone(G);
const tgAvail=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const tgIsGT=f=>!!f&&f.camp==="rival"&&!f.indie&&!f.lab&&(f.prodigy||/^tg_/.test(f.id));
const tgPet=G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];return tgIsGT(f)?f:null;};
const tgBy=G=>{const id=G.prodigy&&G.prodigy.B,f=id&&G.F[id];return f&&f.camp!=="player"&&!(typeof byFree==="function"&&byFree(G))&&tgIsGT(f)?f:null;};
const tgTop=(G,div,excl=[])=>Object.values(G.F).filter(f=>tgIsGT(f)&&f.div===div&&!(f.injury>0)&&!excl.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||null;
const tgWeek=(G,a,b)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=44&&!isBooked(G,b,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
const tgWin=G=>G.week>=3&&G.week<=37; // challenges stay clear of the provincial finals
function tgBook(G,a,b,n,tier){const wk=tgWeek(G,a,b);if(!wk)return false;const T=TIER[tier||"tiger"];
  G.bookings.push({id:`tg${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier:tier||"tiger",rounds:5,win:T.win,lose:T.lose,tg:n});return wk;}
// who answers each challenge: 1 Kati vs their best A · 2 Fah vs Baiyok · 3 Ploy vs Petchara · 4 the manager's pick
function tgPair(G,n){
  if(n===1){const o=tgTop(G,G.F.kati.div,[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean));return tgAvail(G,"kati")&&o?{a:"kati",b:o.id}:null;}
  if(n===2){const o=tgBy(G)||tgTop(G,G.F.fah.div);return tgAvail(G,"fah")&&o?{a:"fah",b:o.id}:null;}
  if(n===3){const o=tgPet(G)||tgTop(G,G.F.ploy.div);return tgAvail(G,"ploy")&&o?{a:"ploy",b:o.id}:null;}
  return null;}
const TG_CH_AT=[0,7,14,21,28];
EVENTS.push(
 {id:"tg_gate",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=1&&!tgDone(G),steps:[
  {n:"nar",t:"星期一下午，一辆黑色皮卡停在诗里猜拳馆门口，一个穿着笔挺Polo衫的男人拿着平板下了车，除了拳台，他谁都不看"},
  {n:"npc",who:TG_KR,t:"我是黄金虎的主教练，格莱。顺路来看看，这里到底有什么，能把我们两个选手都挖走"},
  {n:"fah",f:"angry",l:"casual",t:"珐才不属于任何人！"},
  {n:"npc",who:TG_KR,t:"看吧，还是一样爱插嘴……看来这里没人教礼貌"},
  {n:"ploy",f:"sad",l:"casual",t:"在这里，教的是痛了就要说，教练。不是练到膝盖韧带断掉为止"},
  {n:"nar",t:"格莱教练看了珀洛伊的膝盖一会儿，在平板上写了些什么"},
  {n:"npc",who:TG_KR,t:"把选手宠成这样的拳馆我见多了，一年就倒……拳台上见，经理"},
  {choice:[{t:"请他离开拳馆",fx:G=>{add(G,"fah","morale",4);add(G,"ploy","morale",4);},then:[{n:"coach",t:"听到了吧，门在那边"},{n:"nar",t:"卡蒂拿着扫帚站在丹师傅旁边，一副真的要用上的表情"}]},
   {t:"让他慢慢看训练",fx:G=>{add(G,"ploy","trust",3);},then:[{n:"nar",t:"格莱看了五分钟左右，看到茉莉弄掉手靶、珐在回合中途笑出来，就摇摇头走回车上了"},{n:"ploy",f:"happy",l:"casual",t:"那个人，连看别人开心五分钟都受不了"}]}]},
  {n:"nar",t:"（黄金虎的故事开始了 · 今年黄金虎会不时来挑战我们拳馆）"}]},
 {id:"tg_contract",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=4&&G.seen.tg_gate&&!tgDone(G),steps:[
  {n:"nar",t:"一个盖着律师事务所章的牛皮纸信封送到了拳馆，里面是珐的违约金账单，要求三周内付清 ฿50,000"},
  {n:"fah",f:"sad",l:"casual",t:"……赎身费珐不是已经付了吗，怎么还有"},
  {n:"rin",f:"angry",t:"这份合约最后一页用小字写着“营销机会损失”条款，没人会看到那里，是故意这样写的"},
  {choice:[{t:"付掉了事，不想让珐烦恼（−฿50,000）",fx:G=>{G.cash-=50000;add(G,"fah","bond",4);tgF(G).tgContract="paid";},then:[{n:"fah",f:"sad",l:"casual",t:"……珐会打比赛，一铢不少地还清。我保证"},{n:"coach",t:"钱可以再赚，选手的心可不行"}]},
   {t:"让琳一行一行读合约，找办法反击",fx:G=>{const F=tgF(G);F.tgContract="rin";F.tgContractAt=absWeek(G)+3;add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",t:"给我三周。我法学院的朋友里，有人的嗜好就是读奇怪的合约"}]},
   {t:"不理它，只是吓唬人",fx:G=>{G.rep=Math.max(0,G.rep-3);add(G,"fah","morale",-8);tgF(G).tgContract="ignored";},then:[{n:"nar",t:"隔周，泰拳新闻页面登出“诗里猜拳馆赖掉选手原拳馆的债”，珐看完后，一整天都默默训练"},{n:"fah",f:"sad",l:"casual",t:"……都是珐，害拳馆被人说坏话"}]}]}]},
 {id:"tg_contract_rin",pri:4,look:"casual",bg:"gym",when:G=>tgF(G).tgContract==="rin"&&absWeek(G)>=(tgF(G).tgContractAt||0),steps:[
  {n:"rin",f:"happy",t:"找到了。违约金是运动劳动法上限的三倍，整条条款无效"},
  {n:"nar",t:"黄金虎的律师一天之内就撤回了请求，泰拳新闻页面追加报道：“大拳馆与孩子签不利合约”"},
  {n:"fah",f:"happy",l:"casual",t:"琳姐——！！珐请你喝一个月奶茶！"},{n:"rin",f:"flustered",t:"……一个月就够了，糖太多"},
  {fx:G=>{G.rep+=2;add(G,"fah","bond",5);add(G,"rin","bond",3);tgF(G).tgContract="won";}}]},
 // ---- four challenge letters
 ...[1,2,3,4].map(n=>({id:"tg_ch"+n,pri:3,look:"casual",bg:n===2||n===3?"night":"camp",
  when:G=>tgT(G)>=TG_CH_AT[n]&&!tgDone(G)&&tgWin(G)&&(n===1||tgF(G)["tgCh"+(n-1)])&&(n===4?roster(G).some(f=>tgAvail(G,f.id)):!!tgPair(G,n)),
  steps:[{inject:G=>tgChallenge(G,n)}]})),
 {id:"tg_smear",pri:4,look:"casual",bg:"market",when:G=>tgT(G)>=17&&tgF(G).tgCh2&&!tgDone(G),steps:[
  {n:"nar",t:"星期三早上，整个市场都在互相看手机。热门泰拳页面上格莱教练的采访影片，播放量超过十万"},
  {n:"npc",who:TG_KR,t:"（影片里）珀洛伊的膝盖会坏，是因为在没有制度、没有医生、没有数据的小拳馆训练。我是真的很担心那孩子"},
  {n:"ploy",f:"sad",l:"casual",t:"……我的膝盖断掉，是在那个人手底下的时候。明明是他自己下令继续练的"},
  {n:"kati",f:"angry",l:"casual",t:"怎么有人能把事情说反！看过影片的人全都信了！"},
  {choice:[{t:"附上治疗珀洛伊的医生诊断书，召开记者会",fx:G=>{const F=tgF(G);F.tgSmear="press";F.tgSmearAt=absWeek(G)+2;G.rep=Math.max(0,G.rep-2);},then:[{n:"nar",t:"记者会那天，记者问的全是膝盖。珀洛伊全部自己回答，声音一次都没抖"},{n:"ploy",f:"sad",l:"casual",t:"……在镜头前说这个，比打比赛还难"}]},
   {t:"让琳从根查起",fx:G=>{const F=tgF(G);F.tgSmear="rin";F.tgSmearAt=absWeek(G)+3;},then:[{n:"rin",f:"angry",t:"那种人一定会留下训练记录，因为他什么都要记。给我三周"}]},
   {t:"不反驳，让结果说话",fx:G=>{const F=tgF(G);F.tgSmear="quiet";F.tgSmearAt=absWeek(G)+3;},then:[{n:"coach",t:"可以。不过这段时间，不认识我们的人会相信他，请做好心理准备"}]}]}]},
 {id:"tg_smear_end",pri:4,look:"casual",bg:"camp",when:G=>!!tgF(G).tgSmear&&!tgF(G).tgSmearDone&&absWeek(G)>=(tgF(G).tgSmearAt||0),steps:[{inject:G=>tgSmearEnd(G)}]},
 // ---- the reckoning: announced, then three bouts in one week
 {id:"tg_final",pri:4,look:"casual",bg:"ring",when:G=>!tgDone(G)&&tgF(G).tgCh4&&tgT(G)>=34&&absWeek(G)>=(tgF(G).tgFinalNext||0)&&tgWin(G)&&!tgF(G).tgFinalOn&&tgLineup(G).length>=3,steps:[{inject:G=>tgFinalSteps(G)}]},
 {id:"tg_final_res",pri:6,look:"fight",bg:"ring",when:G=>{const F=tgF(G);return !!F.tgFinalOn&&((F.tgFinalR||[]).length>=3||!G.bookings.some(b=>b.tg==="fin"));},steps:[{inject:G=>tgFinalResult(G)},{fx:G=>{delete G.seen.tg_final_res;delete G.seen.tg_final;}}]},
 {id:"tg_after",pri:4,look:"casual",bg:"market",when:G=>tgF(G).tgEnd==="won"&&absWeek(G)>=(tgF(G).tgEndAbs||0)+2,steps:[
  {n:"nar",t:"清算之战两周后，黄金虎门口的横幅拆了下来，新的一面手写着：“努力练可以，休息也可以，痛的时候要说”"},
  {n:"npc",who:"佩查拉",t:"是我写的，老板准我挂上去……格莱教练前天坐车回曼谷以后"},
  {n:"ploy",f:"happy",l:"casual",t:"佩查拉……真的不转来吗？这里还有位子"},
  {n:"npc",who:"佩查拉",t:"不了，前辈。有十一个练习生，到现在每天早上都跟我一起跑步。黄金虎不只有老板和教练……还有那些孩子"},
  {n:"npc",who:"佩查拉",t:"明年我会带着比以前更好的黄金虎，来跟前辈打。就算又输了，也不会再有人在市场前面被骂了"},
  {n:"kati",f:"happy",l:"casual",t:"那我也去给前辈拳馆的练习生加油！……不过在拳台上碰到，我可不会放水"},
  {n:"nar",t:"（佩查拉以队长身份留在黄金虎 · 格莱教练离开了清迈）"}]}
);

function tgChallenge(G,n){const F=tgF(G);F["tgCh"+n]=1;
  const head={1:[{n:"nar",t:"一封金色封蜡的信，信纸抬头是咆哮的老虎，直接送到了经理的房间"},{n:"npc",who:TG_BOSS,t:"（信）诗里猜拳馆挖走了我两名选手，这笔账要在拳台上算。黄金虎向你们拳馆的第一位选手卡蒂提出挑战"}],
   2:[{n:"nar",t:"星期五晚上，拳馆后面的沙袋上夹着一张纸条，字直得像打印的一样"},{n:"npc",who:"白钰",t:"（纸条）教练叫我挑战珐。我不是因为教练叫我才想打的……可是，我想知道现在的珐变得多强"},{n:"fah",f:"surprised",l:"casual",t:"白钰自己写了纸条！？她以前除了训练表，什么都没写过耶"}],
   3:[{n:"nar",t:"太阳快下山时，佩查拉站在拳馆门口，还穿着黑底金边的衣服，后面有两个黄金虎的练习生偷偷探头"},{n:"npc",who:"佩查拉",t:"老板叫我来挑战珀洛伊前辈……我不会骗你说我不想打。从前辈还是队长的时候起，我就一直想跟你打"},{n:"ploy",f:"sad",l:"casual",t:"那时候，我一次都没有好好看过你，佩查拉"},{n:"npc",who:"佩查拉",t:"现在还不晚"}],
   4:[{n:"nar",t:"虎老板亲自来到拳馆，站在围栏外面，就是不肯踏进来"},{n:"npc",who:TG_BOSS,t:"清算之前的最后一场，派谁都行，你来选……我要让全府看看，选错了会有多痛"}]}[n];
  if(n<4){const p=tgPair(G,n),o=p&&G.F[p.b];if(!p)return head;
    const vs=n===2&&tgBy(G)&&o.id===tgBy(G).id?"白钰":n===3&&tgPet(G)&&o.id===tgPet(G).id?"佩查拉":o.name;
    return [...head,{choice:[{t:`接受挑战：${G.F[p.a].name} 对 ${vs}`,fx:G2=>{const wk=tgBook(G2,p.a,p.b,n);tgF(G2)["tgAcc"+n]=!!wk;if(!wk){delete tgF(G2)["tgCh"+n];delete G2.seen["tg_ch"+n];}/* calendar full: the letter comes again next week */},then:[{n:"nar",t:`（比赛 ${TIER.tiger.name} · ${G.F[p.a].name} 对 ${vs} · 两三周后 · 赢了有一大笔钱和名望）`}]},
      {t:"拒绝，还不是时候",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"nar",t:"隔天虎老板受访时说：“诗里猜拳馆没胆子接受挑战。”市场里为这事热闹了好几天"}]}]}];}
  const PX=[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean),picks=roster(G).filter(f=>tgAvail(G,f.id)).map(f=>({f,o:tgTop(G,f.div,PX)})).filter(x=>x.o).sort((x,y)=>ovr(y.f.a)-ovr(x.f.a)).slice(0,3);
  return [...head,{choice:[...picks.map(({f,o})=>({t:`派 ${f.name} （对战 ${o.name})`,fx:G2=>{const wk=tgBook(G2,f.id,o.id,4);tgF(G2).tgAcc4=!!wk;if(!wk){delete tgF(G2).tgCh4;delete G2.seen.tg_ch4;}},then:[{n:"coach",t:`： ${f.name}代表拳馆出战。去告诉老板，我们没有选错人`}]})),
    {t:"不接受",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"npc",who:TG_BOSS,t:"哼！看来你很清楚自己几斤几两"}]}]}];}

// results of tagged bouts (called from the fight screen before the prodigy and Vector lines)
function tgRecord(G,b,res){const F=tgF(G),W=res==="W";F.tgB=F.tgB||[];if(F.tgB.includes(b.id))return;F.tgB.push(b.id);if(F.tgB.length>20)F.tgB.shift();/* one result per booking */
  if(typeof prodCount==="function"&&G.prodigy&&(b.b===G.prodigy.A||b.b===G.prodigy.B))prodCount(G,b.a);
  if(b.tier==="tigerfin"){F.tgFinalR=(F.tgFinalR||[]).concat([{a:b.a,b:b.b,w:W,id:b.id}]);return;}
  F.tgW=(F.tgW||0)+(W?1:0);F.tgL=(F.tgL||0)+(W?0:1);}
function tigerResultScene(G,b,win){if(!b||!b.tg)return null;const me=b.a,W=win==="A";
  if(b.tier==="tigerfin"){
    return [{n:"nar",t:W?`${G.F[me].name}赢了！诗里猜这边整排人都站了起来`:`${G.F[me].name}输了……黄金虎那边的看台欢声雷动`}];}
  const by=G.prodigy&&b.b===G.prodigy.B,pet=G.prodigy&&b.b===G.prodigy.A;
  if(me==="fah"&&by)return W?[{n:"nar",t:"终场钟响，白钰在自己的角落喘着气，没有人叫她，她却穿过拳台，来和珐碰了碰拳套"},{n:"npc",who:"白钰",t:"那记回旋踢……教练说是没意义的花招，可是真的踢中我了"},{n:"fah",f:"happy",l:"fight",t:"珐练得很开心啊！你也试试看，白钰"},{n:"nar",t:"黄金虎那边，格莱教练啪地合上平板，先离开了会场"}]
    :[{n:"nar",t:"白钰以点数获胜，却没有举手庆祝。她回头看格莱教练的角落，教练只点了一次头，又回去打电话了"},{n:"fah",f:"flustered",l:"fight",t:"赢了却没有人抱抱你……白钰，想要抱抱的时候，珐就在这里"},{n:"npc",who:"白钰",t:"……下一场比赛，我不要再为了让那个人点头而打了"}];
  if(me==="ploy"&&pet)return W?[{n:"nar",t:"珀洛伊赢了，可是第一个弯下腰扶起佩查拉的也是她。两个人在拳台中央互相靠了很久"},{n:"npc",who:"佩查拉",t:"前辈还是一样强……不，比以前更强了。在黄金虎的时候，前辈从没打得这么开心过"},{n:"ploy",f:"happy",l:"fight",t:"现在的我，不是为了证明自己还没报废而打"}]
    :[{n:"nar",t:"佩查拉以些微点数获胜，虎老板拍手拍得全场最响，可是佩查拉先走向了珀洛伊"},{n:"npc",who:"佩查拉",t:"前辈的膝盖还没到百分之百吧，我从第二回合就感觉到了……下次我想跟完好的前辈打"},{n:"ploy",f:"sad",l:"fight",t:"……那下次好好准备"}];
  return W?[{n:"nar",t:`${G.F[me].name}赢了！虎老板还没等裁判宣布结果就离席了`},{n:"coach",t:"看到没，小拳馆也打得倒老虎"}]
    :[{n:"nar",t:`${G.F[me].name}输了，虎老板站在拳台前对着镜头笑`},{n:"npc",who:TG_BOSS,t:"诗里猜拳馆也不过就这点程度嘛！"},{n:"coach",t:"让他说去。该改的地方，我都记下来了"}];}

function tgSmearEnd(G){const F=tgF(G),m=F.tgSmear;F.tgSmearDone=1;
  if(m==="press"){G.rep+=6;add(G,"ploy","trust",4);
    return [{n:"nar",t:"治疗珀洛伊的骨科医生贴出了诊断书，膝盖韧带断裂的日期，全都是珀洛伊还在黄金虎的时候"},{n:"nar",t:"转发格莱教练影片的泰拳页面登了道歉文，转发数是原影片的两倍"},{n:"ploy",f:"happy",l:"casual",t:"第一次有人听到我膝盖的真相……谢谢你在镜头前站在我旁边"}];}
  if(m==="rin"){G.rep+=7;add(G,"rin","trust",4);add(G,"ploy","bond",5);
    return [{n:"rin",f:"happy",t:"拿到了，黄金虎两年份的训练记录。是拳馆里面的人寄来的，名字我不说"},{n:"nar",t:"珀洛伊受伤那天的记录上，用格莱教练的字清清楚楚写着：“膝痛 — 继续训练，不准休息”"},{n:"nar",t:"琳把那一页寄给了府泰拳协会和记者，虎老板只能说自己什么都不知道"},{n:"ploy",f:"sad",l:"casual",t:"……真的写在上面。我一直以为是自己记错了"},{n:"rin",f:"angry",t:"不是你记错。现在全府的人都知道了"}];}
  G.rep=Math.max(0,G.rep-3);add(G,"ploy","morale",-5);
  return [{n:"nar",t:"三周过去，两名练习生说想转去别的拳馆，因为父母看了影片很担心"},{n:"ploy",f:"sad",l:"casual",t:"别担心我，膝盖的事被人说错，我习惯了"},{n:"coach",t:"不出声的话，伤口确实比较浅。不过有时候，拳馆的伙伴需要有人替她们说话"}];}

function tgLineup(G){const L=[],used=[];const pet=tgPet(G),by=tgBy(G);
  const take=(me,o)=>{if(me&&o&&tgAvail(G,me)&&!used.includes(me)&&!used.includes(o.id)){L.push({a:me,b:o.id});used.push(me,o.id);}};
  take("ploy",pet||tgTop(G,G.F.ploy.div,used));take("fah",by||tgTop(G,G.F.fah.div,used));
  for(const f of roster(G).sort((x,y)=>ovr(y.a)-ovr(x.a)))if(L.length<3)take(f.id,tgTop(G,f.div,used));
  return L;}
function tgFinalSteps(G){const F=tgF(G),L=tgLineup(G),again=(F.tgFinalTry||0)>0;
  const nm=p=>{const o=G.F[p.b];return G.prodigy&&p.b===G.prodigy.A?"佩查拉":G.prodigy&&p.b===G.prodigy.B?"白钰":o.name;};
  return [{n:"nar",t:again?"清算之战输了两个月后，虎老板又寄来同样的信，这次用红笔写着“复仇”":"虎老板在府拳台正中央开记者会，旁边站着拿平板的格莱教练"},
   {n:"npc",who:TG_BOSS,t:"清算之战！黄金虎三人，诗里猜三人。三场赢两场的一方，拿走府内第一拳馆的宝座！"},
   {n:"npc",who:TG_KR,t:"而且要是诗里猜赢了……我就不再指导黄金虎。我对自己的制度有信心"},
   {n:"ploy",f:"happy",l:"casual",t:"我接受。让我跟佩查拉打"},{n:"fah",f:"angry",l:"casual",t:"珐打白钰！这次一定要让白钰看看，打得开心有多强！"},
   {choice:[{t:`接受挑战：${L.map(p=>`${G.F[p.a].name}–${nm(p)}`).join(" · ")}`,fx:G2=>{const F2=tgF(G2),n0=G2.bookings.length;let ok=true;
       for(const p of L)if(!tgBook(G2,p.a,p.b,"fin","tigerfin")){ok=false;break;}
       if(!ok){G2.bookings.length=n0;F2.tgFinalNext=absWeek(G2)+2;delete G2.seen.tg_final;return;}
       F2.tgFinalOn=1;F2.tgFinalR=[];F2.tgFinalTry=(F2.tgFinalTry||0)+1;},
     then:[{n:"nar",t:`(${TIER.tigerfin.name} · 接下来两三周打三场 · 三场赢两场就算赢）`}]},
    {t:"想多一点准备时间",fx:G2=>{tgF(G2).tgFinalNext=absWeek(G2)+4;delete G2.seen.tg_final;},then:[{n:"npc",who:TG_BOSS,t:"四周！再拖就算诗里猜投降"}]}]}];}
function tgFinalResult(G){const F=tgF(G),R=F.tgFinalR||[],w=R.filter(r=>r.w).length,won=w>=2;F.tgFinalOn=0;
  if(won){F.tgEnd="won";F.tgEndAbs=absWeek(G);G.rep+=6;G.flags.tgTop=G.season||1;
    return [{n:"nar",t:`清算之战结束 ${w} 对 ${3-w} 诗里猜获胜！丹师傅一动不动地站在角落，然后用毛巾捂住了脸`},
     {n:"npc",who:TG_BOSS,t:"（镜头前）……格莱教练，我说话算话。从今天起，你不用再来拳馆了"},
     {n:"npc",who:TG_KR,t:"我的数字没有错……只是没算进那些不能算的东西"},
     {n:"ploy",f:"happy",l:"fight",t:"不能算的东西，就是那些陪在角落的人啊，教练"},
     {n:"fah",f:"happy",l:"fight",t:"珐要跳舞啦！今天谁都拦不住珐！"},
     {n:"nar",t:"（诗里猜拳馆拿下府内第一拳馆的宝座 · 名望 +6）"}];}
  if((F.tgFinalTry||0)>=2){F.tgEnd="lost";F.tgEndAbs=absWeek(G);G.rep=Math.max(0,G.rep-3);
    return [{n:"nar",t:`复仇战结束 ${w} 对 ${3-w} 黄金虎再次获胜`},{n:"npc",who:"佩查拉",t:"（台边）赢了，却一点都不觉得赢了……前辈的拳馆，打得就像我一直想打的样子"},
     {n:"coach",t:"输两次是很痛。可是拳台还在，伙伴也都在，明年再重来一次"},{n:"nar",t:"（今年黄金虎的故事结束了 · 佩查拉继续担任黄金虎的队长）"}];}
  F.tgFinalNext=absWeek(G)+10;/* v1.91.256 (Man): no empty half-year — the rematch comes in about ten weeks */G.rep=Math.max(0,G.rep-4);
  return [{n:"nar",t:`清算之战结束 ${w} 对 ${3-w} 黄金虎获胜，虎老板在拳台中央举起格莱教练的手`},
   {n:"npc",who:TG_KR,t:"制度一定赢过感情，请记住这一点，经理"},
   {n:"ploy",f:"sad",l:"fight",t:"……大家，对不起"},{n:"kati",f:"angry",l:"fight",t:"别道歉，前辈！两个月后去复仇！"},
   {n:"nar",t:"（名望 −4 · 黄金虎大约两个月后会再来复仇战）"}];}
