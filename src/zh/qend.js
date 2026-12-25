/* v1.91.372 (Man, 8 Dec): Quick Mode, complete — every run now ends in itself.
   · Each fighter has four endings of her own (champion / lost the final / out earlier / missed a checkpoint) that close the story her camp opened.
   · A grade G–S for the run, a Quick Mode hall of fame (every run, best per fighter, titles to collect).
   · Before a run you may pick up to two mentors from finished runs (Umamusume-style inheritance): each passes on her best weapon,
     more for more stars; a champion also passes on composure.
   · When all seven have been champions, a special scene opens in the hall.
   Loaded after casual.js; it replaces casualEnding and the old automatic "memories". */

/* ---- endings: [champion, final, lose, missed] ---- */
const QEND={
 kati:{champion:[
   {n:"nar",t:"那天晚上，卡蒂把腰带挂在诗里猜拳馆储藏室的墙上，看了好久，直到灯都熄了"},
   {n:"kati",f:"happy",l:"casual",t:"大家都说要关门的拳馆，今年有府冠军了！"},
   {n:"nar",t:"星期六早上，三个女孩抓着拳馆的围栏，小声地问：“这里，女生也可以练吗？”"},
   {n:"kati",f:"happy",l:"casual",t:"可以！在这间拳馆，什么时候都可以跨过围绳！"}],
  final:[
   {n:"nar",t:"卡蒂在拳台上没有哭。把拳套收进柜子的时候，才在拳馆后面哭了"},
   {n:"kati",f:"sad",l:"casual",t:"只差一场而已……明年，我还要站上那座拳台"},
   {n:"coach",t:"在决赛输了三次、四次，才终于拿到第一条腰带的冠军多得是。你才第一次而已"},
   {n:"kati",f:"happy",l:"casual",t:"那，就是还可以再输两次啰！……开玩笑的，下次一定拿下"}],
  lose:[
   {n:"nar",t:"今年的卡蒂，在决赛之前就落败了，拳馆安静了整整两天"},
   {n:"kati",f:"sad",l:"casual",t:"对不起，经理……说好的地方，我没有走到"},
   {n:"nar",t:"第三天，早上五点第一个来开拳馆大门的，是卡蒂，跟平常一样"},
   {n:"kati",f:"happy",l:"casual",t:"来练习吧！这间拳馆，从来没有因为输了一次就关门过！"}],
  missed:[
   {n:"nar",t:"今年，还没走到大舞台，我们的工作就结束了"},
   {n:"kati",f:"sad",l:"casual",t:"我太急了……明明好多人都说过，我的心总是跑太快"},
   {n:"coach",t:"知道就好。明年，用正确的节奏跑吧"}]},
 mali:{champion:[
   {n:"nar",t:"茉莉穿着比赛的衣服，直接打视频通话给猜也的妈妈"},
   {n:"mali",f:"happy",l:"casual",t:"妈妈～，看得到腰带吗！奖金，茉莉已经寄去当奶奶的医药费了哦～"},
   {n:"nar",t:"电话那头弟弟插嘴进来，说学校的泰拳社，要把姐姐的照片贴在社团门口"},
   {n:"mali",f:"flustered",l:"casual",t:"脸肿起来的照片不行哦！要选漂亮的哦～！"}],
  final:[
   {n:"mali",f:"happy",l:"casual",t:"亚军也有奖金哦……够付奶奶好几个月的药钱呢"},
   {n:"nar",t:"回家路上，茉莉一直笑着。车子一停在猜也的家门前，她就靠在妈妈肩上哭了出来"},
   {n:"mali",f:"happy",l:"casual",t:"明年，茉莉会带金色的回来～，约好了"}],
  lose:[
   {n:"nar",t:"茉莉一个人坐在栋萨的码头，直到太阳下山都没有动"},
   {n:"mali",f:"sad",l:"casual",t:"本来想让妈妈骄傲的……今年，没有做到"},
   {n:"nar",t:"妈妈传来短短的信息：“回来吃鱼肠咖喱吧，从你站上拳台那天起，妈妈就一直很骄傲”"},
   {n:"mali",f:"happy",l:"casual",t:"妈妈好狡猾～，偏偏在人家难过的时候传来"}],
  missed:[
   {n:"mali",f:"sad",l:"casual",t:"大比赛，连参加都没能参加……"},
   {n:"coach",t:"在我看过的孩子里，你是最有毅力的。今年，只是时机没对上"},
   {n:"mali",f:"happy",l:"casual",t:"那明年，茉莉会早一点起跑～"}]},
 rin:{champion:[
   {n:"nar",t:"琳打开电脑，在表格最后一行输入比赛结果，然后沉默了好久"},
   {n:"rin",f:"flustered",l:"casual",t:"是“夺冠概率”那一栏，年初的时候，我估了31%"},
   {n:"rin",f:"happy",l:"casual",t:"这个数字，我不改了，想就这样留着，好提醒自己，也有计算不出来的事"},
   {n:"nar",t:"那天晚上，琳的频道更新了新影片，标题是“#计算不出来”"}],
  final:[
   {n:"rin",f:"sad",l:"casual",t:"对手在第三回合中途改变了战术，我的解读，慢了一拍"},
   {n:"rin",f:"sad",l:"casual",t:"一拍……明年，不会再慢了"},
   {n:"coach",t:"比赛影片先别看了，去睡觉"},
   {n:"rin",f:"flustered",l:"casual",t:"……好，睡眠也是变量之一"}],
  lose:[
   {n:"rin",f:"sad",l:"casual",t:"根据数据，应该是我会赢。可是，站上拳台的不是数据，是我"},
   {n:"nar",t:"琳把旧的计划全部删掉，只留下一张空白页，写了一行：“练习要比计算多”"}],
  missed:[
   {n:"rin",f:"sad",l:"casual",t:"我把一年的计划订得非常仔细，可是年初的时候，没有考虑到计划会乱掉的情况"},
   {n:"coach",t:"再好的计划，不站上拳台也没有意义"},
   {n:"rin",f:"happy",l:"casual",t:"记下了，教训第一条"}]},
 ploy:{champion:[
   {n:"nar",t:"白发的体育老师，把学校体育馆改成了拳馆。珀洛伊的爸爸，在裁判举起手的瞬间想按下秒表，却忘了按停"},
   {n:"ploy",f:"happy",l:"casual",t:"爸……表还在跑哦"},
   {n:"nar",t:"爸爸笑了，然后转向观众席的角落，擦了擦眼睛"},
   {n:"ploy",f:"flustered",l:"casual",t:"这条腰带，让我放在学校的奖杯柜吧，让孩子们每天都看得到"}],
  final:[
   {n:"ploy",f:"sad",l:"casual",t:"膝盖还没事，今天，只是对手比较强"},
   {n:"nar",t:"爸爸走过来拍了两下肩膀，什么都没说，递来一瓶水"},
   {n:"ploy",f:"happy",l:"casual",t:"……明年吧，爸，明年"}],
  lose:[
   {n:"ploy",f:"sad",l:"casual",t:"背着全校的期待……却掉在地上了"},
   {n:"coach",t:"你一直都一个人背着吧。明年，也让别人帮你拿一点"},
   {n:"ploy",f:"happy",l:"casual",t:"……这种建议，我很少听到。谢谢您，老师"}],
  missed:[
   {n:"ploy",f:"sad",l:"casual",t:"起步太晚了，今年，我一直只顾着护膝盖"},
   {n:"nar",t:"爸爸把明年的练习表写满一整张纸，第一格写着“不要怕膝盖”"}]},
 fah:{champion:[
   {n:"nar",t:"珐用奶奶的摩托车载着腰带，骑到屏河边的木屋。奶奶从中午过后，就坐在门口等了"},
   {n:"fah",f:"flustered",l:"casual",t:"奶奶！不用站起来啦！……珐只是来给你看看的，没有哭哦！"},
   {n:"nar",t:"奶奶摸着珐手臂上的老虎，小声地说：“我们家的老虎，回来了呢”"},
   {n:"fah",f:"happy",l:"casual",t:"只有今天让珐哭，只有今天！"}],
  final:[
   {n:"fah",f:"angry",l:"casual",t:"输了！决赛输了！……珐才不难过！只是很生气！"},
   {n:"nar",t:"那天晚上，奶奶像平常一样打电话来问结果，珐沉默了好久"},
   {n:"fah",f:"sad",l:"casual",t:"奶奶……明年珐一定会拿回来，等着看哦"}],
  lose:[
   {n:"fah",f:"sad",l:"casual",t:"重要的人，全部都会不见……今年，连胜利都不见了"},
   {n:"coach",t:"我还在，经理也在，谁都不会去哪里"},
   {n:"fah",f:"flustered",l:"casual",t:"……又没有人问你！不过……算了，随便啦"}],
  missed:[
   {n:"fah",f:"angry",l:"casual",t:"珐什么都还没给大家看耶！不公平！"},
   {n:"coach",t:"想给人看，就得先站上拳台"},
   {n:"fah",f:"flustered",l:"casual",t:"知道啦！明年就明年啦！"}]},
 pailin:{champion:[
   {n:"nar",t:"维克特的研究室寄来附十二页图表的恭喜邮件，派琳没有看就关掉了"},
   {n:"pailin",f:"happy",l:"fight",t:"今年，每一场比赛我都戴着父亲的手表。今天，它一秒都没有差"},
   {n:"nar",t:"派琳传出的第一条信息，不是给拳馆，是给珀洛伊：“我做到了，过几天就回呵叻，再跟你说”"}],
  final:[
   {n:"pailin",f:"sad",l:"fight",t:"每一个数字都说我会赢……我忘了，对手没有看我的数字"},
   {n:"coach",t:"像个人一样练习，你还不习惯吧"},
   {n:"pailin",f:"happy",l:"fight",t:"还不习惯。不过，比以前喜欢多了"}],
  lose:[
   {n:"pailin",f:"sad",l:"fight",t:"研究室会问我，为什么结果跟模型不一样吧。我会回答：“因为今年，我不是当图表，而是当一个人来练习的”"},
   {n:"nar",t:"那天晚上，派琳拿出父亲收在床底下的第一副拳套，十年来第一次，戴着它练习"}],
  missed:[
   {n:"pailin",f:"sad",l:"fight",t:"研究室什么都给我了，除了时间。今年，真的来不及"},
   {n:"coach",t:"时间谁都不会给你，要自己去拿"}]},
 prod_B:{champion:[
   {n:"nar",t:"白钰翻开小笔记本，最后一页只有一行，“目标：腰带1条”"},
   {n:"prod_B",f:"flustered",l:"fight",t:"这一行，我要划掉……手，不肯划掉"},
   {n:"nar",t:"结果她没有划掉，在底下补了一行：“用奶奶的招式，赢了”"}],
  final:[
   {n:"prod_B",f:"sad",l:"fight",t:"决赛，判定48比47，差一分输了"},
   {n:"prod_B",f:"angry",l:"fight",t:"那一分，是在哪一瞬间，我全部都看得到。明年，拿回来"},
   {n:"coach",t:"这孩子，真的什么都数呢"}],
  lose:[
   {n:"prod_B",f:"sad",l:"fight",t:"在黄金虎，输一次，名字就会从名单上消失"},
   {n:"nar",t:"可是今年，你的选手名单上，只有白钰的名字，而你没有把它划掉"},
   {n:"prod_B",f:"happy",l:"fight",t:"……谢谢。这个，我要画下来留着"}],
  missed:[
   {n:"prod_B",f:"sad",l:"fight",t:"比赛不够多，今年，开始得太晚"},
   {n:"coach",t:"没有选手比赛是够的，多站上拳台吧"},
   {n:"prod_B",f:"happy",l:"fight",t:"记住了，多站上拳台"}]}};

/* ---- grade ---- */
const QG_RES={champion:60,final:45,semi:34,growth:22,missed:10};
const QG_CUT=[["S",95],["A",82],["B",70],["C",58],["D",46],["E",34],["G",0]];
function qRunScore(G,res,w,l){const f=G.F[casPick(G)],gain=f?Math.max(0,Math.min(20,(ovr(f.a)-8.4)*5)):0,goals=Object.keys((G.casual||{}).done||{}).length;
  return Math.round(QG_RES[res]+goals*4+gain+Math.min(12,w*1.2)-l*.5);}
const qGradeOf=sc=>QG_CUT.find(([g,c])=>sc>=c)[0];

/* ---- hall of fame (kept on this device, apart from the saves) ---- */
const QH_KEY="mtm-quick-hall";
const qHall=()=>{try{return JSON.parse(localStorage.getItem(QH_KEY)||"[]")||[];}catch(e){return [];}};
const qHallSave=H=>{try{localStorage.setItem(QH_KEY,JSON.stringify(H.slice(-200)));}catch(e){}};
const QSTARS={S:3,A:3,B:2,C:2,D:1,E:1,G:1};
const QTITLES=[
 {id:"first",t:"第一次培养完成",d:"把一名选手带满一年",ok:H=>H.length>=1},
 {id:"champ1",t:"第一位冠军",d:"第一次成为府冠军",ok:H=>H.some(r=>r.res==="champion")},
 {id:"poor",t:"从穷拳馆到冠军",d:"用穷拳馆的选手夺冠",ok:H=>H.some(r=>r.res==="champion"&&QP_CAMP[r.p]&&QP_CAMP[r.p].w===0)},
 {id:"unbeaten",t:"年度不败",d:"一场都没输就夺冠",ok:H=>H.some(r=>r.res==="champion"&&r.l===0)},
 {id:"gradeS",t:"评级S",d:"以评级S结束",ok:H=>H.some(r=>r.g==="S")},
 {id:"comeback",t:"雪耻归来",d:"用曾经落败的选手夺冠",ok:H=>H.some((r,i)=>r.res==="champion"&&H.slice(0,i).some(x=>x.p===r.p&&x.res!=="champion"))},
 {id:"three",t:"三家拳馆的冠军",d:"用3名选手夺冠",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=3},
 {id:"all7",t:"踏遍七家拳馆",d:"培养全部7名选手",ok:H=>new Set(H.map(r=>r.p)).size>=7},
 {id:"allchamp",t:"七条腰带",d:"用全部7名选手夺冠",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7}];
const qTitlesOf=H=>QTITLES.filter(x=>x.ok(H)).map(x=>x.id);
function qHallAdd(G,res,w,l){if(G.casual.hall)return G.casual.hall;const p=casPick(G),f=G.F[p],H=qHall(),before=qTitlesOf(H);
  const sc=qRunScore(G,res,w,l),g=qGradeOf(sc),top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];
  const rng=mulberry32((G.seed^0x2c1b3c6d)>>>0),st=Math.max(1,Math.min(3,QSTARS[g]-(rng()<.35?1:0)+(g==="B"&&rng()<.25?1:0)));
  const hv=typeof qHeartOK==="function"&&qHeartOK(G)?(res==="champion"||res==="final"?"win":"lose"):"";
  const rec={id:Date.now().toString(36)+Math.floor(rng()*1e4).toString(36),p,camp:G.casual.camp,res,g,sc,w,l,o:Math.round(ovr(f.a)*10)/10,top,st,at:Date.now(),m:(G.casual.mentors||[]).map(m=>m.p),hv,bd:typeof qBond==="function"?qBond(G):0,ms:Math.round(G.casual.ms||0),wk:G.week}; /* v1.91.401: heart scene seen, bond, active play time, last week */
  try{window.MTM_STATS&&MTM_STATS.track("quick_end",{girl:p,result:res,grade:g,wins:w,losses:l,heart:hv||"none",bond:rec.bd,minutes:Math.round(rec.ms/60000),end_week:G.week,mentors:rec.m.length,choices:(G.casual.bondLog||[]).map(x=>x[1]).join(",")});}catch(e){}
  H.push(rec);qHallSave(H);try{if(typeof qlbSend==="function")setTimeout(qlbSend,0);}catch(e){} /* v1.91.404: keeps the online board current when the player joined it */const now=qTitlesOf(H),fresh=now.filter(x=>!before.includes(x));
  G.casual.hall={rec,fresh};try{save();}catch(e){}return G.casual.hall;}

/* ---- the ending ---- */
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p),semi=[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&(!c.a||c.a===p)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?(typeof qGoals==="function"?qGoals(G):QGOALS)[G.casual.fail]:null;
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth";
  const H=G.casual?qHallAdd(G,key,w,l):{rec:{g:"G",st:1},fresh:[]},g=H.rec.g;
  const title=(champ?"一年拿下府冠军！":miss?`未达目标：${miss.t}`:fin?"府赛亚军":semi?"打进半决赛":"培养的第一年")+` · 评级 ${g}`;
  const E=(QEND[p]||QEND.kati)[champ?"champion":miss?"missed":fin?"final":"lose"]||[];
  return {key,title,grade:g,steps:[
   {n:"nar",bg:qcKey(G),t:`这一年的${casName(G,p)}，地点 ${QGYM}：出赛 ${w+l} 场，胜 ${w} 负 ${l}`},
   ...E.map((s,i)=>i===0?{...s,bg:s.bg||qcHome(G)}:s),
   {n:"coach",f:"happy",bg:qcKey(G),t:"一年合约结束了呢……不过明年，还有一个孩子在等合约，你还有空吧，经理？"},
   ...(typeof qHeartSteps==="function"?qHeartSteps(G,champ||fin):[]), /* v1.91.400: her heart epilogue when the bond is high enough */
   ...qByeSteps(G,champ||fin),
   {n:"coach",bg:qcKey(G),t:"啊，还有一件事。清迈有一家叫诗里猜的老泰拳馆，正在找经理。那边的师傅，有点啰嗦，不过人很好哦"},
   {n:"coach",f:"surprised",t:"……我可不是私下认识他哦！只是听说的。想照顾一整间拳馆的话，去看看吧"},
   {n:"nar",t:`培养结果：评级 ${g} · ${"★".repeat(H.rec.st)}${"☆".repeat(3-H.rec.st)} · 已记录到快速模式名人堂${H.fresh.length?` · 获得新称号：${H.fresh.map(id=>QTITLES.find(x=>x.id===id).t).join(", ")}`:""}`},
   {n:"nar",t:`${casName(G,p)}下一轮可以担任选手的陪练了（开始新一轮前可以选择）`},
   {n:"nar",t:"— 快速模式 完 · 其他选手随时都可以培养 · 想在自己的拳馆一边培养好几名选手，一边约会、享受跨越多年的长篇故事的话，请到诗里猜拳馆的剧情模式 —"}]};}
/* v1.91.415 (Man: "does she say goodbye to the manager? how does Umamusume end?"): the last day of the contract.
   She goes home to her camp; if your answers stayed close to her heart she asks to sign again next year instead of saying goodbye. */
const QBYE={kati:{bye:[["nar","","合约的最后一天，卡蒂背着装旧拳套的包包，站在拳馆门前"],["kati","happy","诗里猜拳馆在等我了。经理教的，我会全部用上！"],["kati","flustered","……经过诗里猜附近的话，要来哦，我请你吃考索面"]],
  stay:[["nar","","合约的最后一天，卡蒂站在拳馆门前，包包还放在地上"],["kati","flustered","经理，合约到今天就结束了吧"],["kati","happy","那……明年，可以再跟我签一次约吗？这次，我想让你带我走到更远的地方！"]]},
 mali:{bye:[["nar","","客运站里，茉莉紧紧抱着一大袋伴手礼"],["mali","happy","回到猜也，茉莉要把每一场比赛都讲给奶奶听～"],["mali","sad","……茉莉家的海，很漂亮哦。有空的时候，要来玩哦"]],
  stay:[["nar","","客运站，最后一班车已经开走了，茉莉还站在同一个地方"],["mali","flustered","车子走掉了，茉莉忘记上车……真的是忘记了哦～"],["mali","happy","可以再签一年吗？奶奶说，这个经理绝对不能放走～"]]},
 rin:{bye:[["nar","","琳寄来一年份的总结档案，名称是“final_v3”"],["rin","happy","数据全部齐了，在镇上的拳馆，全部都用得上"],["rin","sad","……只有一个变量，带不回去。经理，就是你"]],
  stay:[["nar","","琳寄来一年份的总结档案，名称是“next_year_v1”"],["rin","flustered","我算过了，再签一年的话，夺冠概率会大幅提高"],["rin","happy","……其实，没有算，只是想待在这里"]]},
 ploy:{bye:[["nar","","珀洛伊的爸爸开着皮卡到拳馆前来接她，窗边挂着秒表"],["ploy","happy","今年我懂了，不用什么都一个人背。谢谢你"],["ploy","happy","爸说，学校的体育馆，随时都欢迎经理"]],
  stay:[["nar","","珀洛伊的爸爸开着皮卡来接她，可是，珀洛伊还不肯上车"],["ploy","flustered","爸问，明年经理有没有空"],["ploy","happy","……我也想问。明年，也签约吧"]]},
 fah:{bye:[["nar","","珐骑着奶奶的摩托车，最后一次来到拳馆前"],["fah","pout","才不是来道别的！只是来还柜子的钥匙！"],["fah","sad","……奶奶家隔壁那排屋里的拳馆，没有很远，路要记好哦"]],
  stay:[["nar","","珐骑着奶奶的摩托车来到拳馆前，手上拿着一支笔"],["fah","flustered","合约结束了又怎样……珐自己，签一份新的！"],["fah","happy","明年，后年，几年都行。珐已经，哪里都不去了"]]},
 pailin:{bye:[["nar","","派琳归还了拳馆的出入证，再一次，让你看了父亲的手表"],["pailin","happy","由人来带的这一年，结果比研究室的预测好得多"],["pailin","sad","我必须回维克特了……不过，在这里，人像人一样地练习，我不会忘记"]],
  stay:[["nar","","派琳在桌上放了两份合约，一份有维克特研究室的标志"],["pailin","flustered","研究室寄来了新的合约，我还没有签"],["pailin","happy","我想签的是另一份，旁边有经理名字的那份"]]},
 prod_B:{bye:[["nar","","白钰翻开今年的最后一页，上面写着“合约结束”"],["prod_B","happy","谢谢你，一次都没有吹过哨子"],["prod_B","sad","新笔记本的第一页，我要画你"]],
  stay:[["nar","","白钰翻开今年的最后一页，“合约结束”四个字，被划掉了"],["prod_B","flustered","我自己划掉的"],["prod_B","happy","明年的目标：同一个经理，一位……可以吗？"]]}};
function qByeSteps(G,title){const p=casPick(G),B=QBYE[p];if(!B)return [];const stay=typeof qHeartOK==="function"&&qHeartOK(G);
  return (stay?B.stay:B.bye).map(([n,f,t],i)=>{const s=n==="nar"?{n:"nar",t}:{n,f:f||"happy",l:"casual",t};if(i===0)s.bg=qcKey(G);return s;});}

/* ---- mentors (replace the old automatic memories) ---- */
const qMentorGain=r=>({top:r.top,v:Math.round(r.st*.25*100)/100,comp:r.res==="champion"?.3:0});
function qLegacyApply(G,f){const sel=(UI.qMentorSel||[]).map(id=>qHall().find(r=>r.id===id)).filter(Boolean).slice(0,2);UI.qMentorSel=null;
  G.casual.mentors=sel.map(r=>{const m=qMentorGain(r);f.a[m.top]=Math.min(20,(f.a[m.top]||0)+m.v);if(m.comp)f.a.comp=Math.min(20,f.a.comp+m.comp);return {p:r.p,g:r.g,st:r.st,top:m.top,v:m.v,comp:m.comp};});
  G.casual.legacy=null;}
function qLegacyHTML(){return "";}
function qmentorHTML(){const m=UI.modal,H=qHall().slice().reverse(),sel=UI.qMentorSel||[],pick=m.pick;
  const card=r=>{const g=qMentorGain(r),on=sel.includes(r.id);return `<button class="qm-c ${on?"on":""}" data-act="qmtog" data-v="${r.id}" aria-pressed="${on}"><img src="${faceSrc(r.p,"happy")}" alt=""><span class="qm-t"><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ${QRES_T[r.res]||""}</small></span><span class="qm-g"><b class="qp-g g-${r.g}">${r.g}</b><i>${"★".repeat(r.st)}</i></span><span class="qm-b">${ATTR_LABEL[g.top]||g.top} +${g.v}${g.comp?` · 平常心 +${g.comp}`:""}</span></button>`;};
  return ` <div class="qm"><h2>选择陪练</h2><p class="meta">可以从已经带完的轮次中最多选2人。陪练会把自己的强项传给${esc(qpName(pick))}星星越多，得到的越多，冠军还会附送平常心</p>
   <div class="qm-list">${H.map(card).join("")}</div>
   <div class="qm-foot"><button class="btn" data-act="qmgo" data-v="0">不用陪练</button><button class="btn primary" data-act="qmgo" data-v="1">开始培养${esc(qpName(pick))}${sel.length?` (${sel.length})`:""} ▸</button></div></div>`;}
const QRES_T={champion:"冠军：",final:"亚军",semi:"半决赛",growth:"县赛落败",missed:"未达目标"};


/* ---- v1.91.401 (Man): the player's own Quick Mode numbers — heart scenes, results per girl, time per run; backup to a file ---- */
const qMin=ms=>{const m=Math.max(1,Math.round(ms/60000));return m>=60?`${Math.floor(m/60)}小时 ${m%60} 分钟`:`${m} 分钟`;};
const qHeartsOf=(H,id)=>[...new Set(H.filter(r=>r.p===id&&r.hv).map(r=>r.hv))];
function qStatsHTML(H){if(!H.length)return "";const timed=H.filter(r=>r.ms>60000),avg=timed.length?timed.reduce((a,r)=>a+r.ms,0)/timed.length:0,best=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),cnt=k=>H.filter(r=>r.res===k).length;
  const rows=CASUAL_IDS.map(id=>{const R=H.filter(r=>r.p===id);if(!R.length)return "";const c=k=>R.filter(r=>r.res===k).length,hv=qHeartsOf(H,id),bd=Math.max(0,...R.map(r=>r.bd||0));
    return `<tr><th>${esc(qpName(id))}</th><td>${R.length}</td><td>${c("champion")}</td><td>${c("final")}</td><td>${c("semi")+c("growth")}</td><td>${c("missed")}</td><td class="qst-h"><i class="qhv ${hv.includes("win")?"on":""}" title="胜利版心动场景">♥</i><i class="qhv ${hv.includes("lose")?"on":""}" title="明年之约版心动场景">♥</i><small title="最高亲密度">${bd||""}</small></td></tr>`;}).join("");
  return `<h3>你的统计</h3>
   <div class="qst-wrap"><table class="qst"><thead><tr><th></th><th>轮次</th><th>冠军</th><th>亚军</th><th>落败</th><th>未达</th><th>心动</th></tr></thead><tbody>${rows}</tbody></table></div>
   <p class="meta">每人有两颗心：第一颗来自拿到冠军或亚军的轮次，第二颗来自未达目标的轮次。几乎每次回答都要合她的心意</p>`;}
function qHallExport(){const data=JSON.stringify({kind:"mtm-quick-stats",v:1,at:Date.now(),hall:qHall()});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=`muaythaimoe-quick-stats-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function qHallImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.kind!=="mtm-quick-stats"||!Array.isArray(d.hall))throw 0;
  const H=qHall(),ids=new Set(H.map(x=>x.id));let n=0;for(const x of d.hall)if(x&&x.id&&x.p&&!ids.has(x.id)){H.push(x);n++;}H.sort((a,b)=>(a.at||0)-(b.at||0));qHallSave(H);toast(n?`已导入统计 ${n}轮`:"这个文件里没有新的轮次");render();}catch(e){toast("这不是快速模式的统计文件");}};r.readAsText(file);}
if(typeof document!=="undefined")document.addEventListener("change",e=>{const el=e.target;if(el&&el.dataset&&el.dataset.act==="qhimp"&&el.files&&el.files[0]){qHallImport(el.files[0]);el.value="";}});


/* ---- v1.91.402 (Man: "make the stats colorful, something people want to share"): the manager card.
   A Thai fight-poster look — red sunburst, yellow band, stamped numbers, the girl you trained most — drawn on one 1080×1350 canvas,
   so the card on screen and the shared image are the same picture. ---- */
const QC_GC={S:"#e6a817",A:"#c8402c",B:"#b83f76",C:"#2a7d4a",D:"#2f6fb8",E:"#6758c4",G:"#7a7488"};
const qcImgs={};const qcImg=src=>qcImgs[src]||(qcImgs[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;}));
const qcPort=id=>`${ASSET}${id==="prod_B"?"npc_baiyok":id}_casual.webp`;
function qcFav(H){const n={};for(const r of H)n[r.p]=(n[r.p]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||0)[0]||"kati";}
function qcHeart(x,cx,cy,s,fill,line){x.save();x.translate(cx,cy);x.scale(s/32,s/32);x.beginPath();x.moveTo(0,10);x.bezierCurveTo(-16,-2,-14,-16,-6,-16);x.bezierCurveTo(-2,-16,0,-12,0,-9);x.bezierCurveTo(0,-12,2,-16,6,-16);x.bezierCurveTo(14,-16,16,-2,0,10);x.closePath();
  if(fill){x.fillStyle=fill;x.fill();}x.lineWidth=3;x.strokeStyle=line;x.stroke();x.restore();}
function qcFit(x,t,max,size,w){let s=size;do{x.font=`${w||800} ${s}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;s-=2;}while(x.measureText(t).width>max&&s>14);}
async function qcDraw(cv){const H=qHall();if(!H.length)return;const x=cv.getContext("2d"),W=1080,Hh=1350,fav=qcFav(H),R=H.filter(r=>r.p===fav);
  try{await Promise.all([document.fonts.load('800 80px "Chakra Petch"'),document.fonts.load('600 30px "IBM Plex Sans Thai"')]);}catch(e){}
  const [port,logo,...faces]=await Promise.all([qcImg(qcPort(fav)),qcImg(ASSET+"logo.webp"),...CASUAL_IDS.map(id=>qcImg(faceSrc(id,"happy")))]);
  const INK="#1b1530",RED="#d7263d",YEL="#ffd23f",PAPER="#fff4d6",PINK="#ff5fa2";
  x.clearRect(0,0,W,Hh);x.fillStyle=RED;x.fillRect(0,0,W,Hh);
  x.save();x.translate(330,700);for(let i=0;i<28;i++){x.rotate(Math.PI*2/28);if(i%2)continue;x.beginPath();x.moveTo(0,0);x.lineTo(1400,-90);x.lineTo(1400,90);x.closePath();x.fillStyle="#bf1d32";x.fill();}x.restore();
  x.fillStyle=YEL;x.beginPath();x.moveTo(600,150);x.lineTo(W,120);x.lineTo(W,960);x.lineTo(640,1000);x.closePath();x.fill();
  x.fillStyle="rgba(27,21,48,.16)";for(let yy=160;yy<990;yy+=22)for(let xx=620+((yy/22)%2)*11;xx<W;xx+=22){const r=Math.max(0,(xx-620)/460*5);if(r>.4){x.beginPath();x.arc(xx,yy,r,0,7);x.fill();}}
  if(port){const sc=Math.max(700/port.width,1040/port.height),w=port.width*sc,h=port.height*sc;x.drawImage(port,320-w/2,140,w,h);}
  x.fillStyle=INK;x.fillRect(0,0,W,124);if(logo){const lh=88,lw=logo.width*lh/logo.height;x.drawImage(logo,32,18,lw,lh);}
  x.fillStyle=YEL;x.textAlign="right";qcFit(x,"经理卡",560,44);x.fillText("经理卡",1044,62);x.fillStyle="#fff";x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText("Quick Mode",1044,100);
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),timed=H.filter(r=>r.ms>60000),fast=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const ST=[[String(H.length),"培养轮次"],[String(champ),"冠军腰带"],[`${hearts}/${CASUAL_IDS.length*2}`,"心动场景"],[fast?qMin(fast):"–","最快通关"]];
  ST.forEach(([v,l],i)=>{const bx=672,by=176+i*190,rot=(i%2?1.6:-1.6)*Math.PI/180;x.save();x.translate(bx+180,by+80);x.rotate(rot);
    x.fillStyle=INK;x.fillRect(-180+8,-80+8,360,160);x.fillStyle=PAPER;x.fillRect(-180,-80,360,160);x.lineWidth=6;x.strokeStyle=INK;x.strokeRect(-180,-80,360,160);
    x.fillStyle=i===1?RED:INK;x.textAlign="center";qcFit(x,v,320,v.length>5?64:88);x.fillText(v,0,18);x.fillStyle=INK;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(l,0,62);x.restore();});
  x.save();x.translate(40,930);x.rotate(-3*Math.PI/180);x.fillStyle=INK;x.fillRect(0,0,600,118);x.fillStyle=YEL;x.fillRect(0,0,14,118);
  x.textAlign="left";x.fillStyle="#fff";qcFit(x,qpName(fav),540,64);x.fillText(qpName(fav),38,64);
  const best=R.slice().sort((a,b)=>QG_CUT.findIndex(q=>q[0]===a.g)-QG_CUT.findIndex(q=>q[0]===b.g))[0];
  x.fillStyle=YEL;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(`最常培养的搭档 ${R.length}轮 最佳评级 ${best?best.g:"-"}`,38,100);x.restore();
  x.fillStyle=INK;x.fillRect(0,1066,W,284);
  CASUAL_IDS.forEach((id,i)=>{const cx=96+i*148,cy=1146,r=56,mine=H.filter(q=>q.p===id),hv=qHeartsOf(H,id),ch=mine.some(q=>q.res==="champion"),img=faces[i];
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.closePath();x.fillStyle="#2a2340";x.fill();x.clip();if(img){if(!mine.length)x.filter=typeof quLocked==="function"&&quLocked(id)?"brightness(0)":"grayscale(1) brightness(.35)";x.drawImage(img,cx-r,cy-r,r*2,r*2);x.filter="none";}x.restore();
    x.lineWidth=6;x.strokeStyle=ch?YEL:mine.length?(QP_COL[id]||"#fff"):"#3a3354";x.beginPath();x.arc(cx,cy,r+2,0,7);x.stroke();
    if(ch){x.fillStyle=YEL;x.beginPath();x.arc(cx+r-6,cy-r+8,16,0,7);x.fill();x.fillStyle=INK;x.font='800 20px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(String(mine.filter(q=>q.res==="champion").length),cx+r-6,cy-r+15);}
    qcHeart(x,cx-18,cy+r+30,30,hv.includes("win")?PINK:null,hv.includes("win")?PINK:"#4a4366");qcHeart(x,cx+18,cy+r+30,30,hv.includes("lose")?PINK:null,hv.includes("lose")?PINK:"#4a4366");});
  const n={};H.forEach(r=>n[r.g]=(n[r.g]||0)+1);let gx=40;const gw=1000,gy=1272;
  QG_CUT.forEach(([g])=>{if(!n[g])return;const w=gw*n[g]/H.length;x.fillStyle=QC_GC[g];x.fillRect(gx,gy,w-4,34);if(w>40){x.fillStyle="#fff";x.font='800 24px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(`${g}×${n[g]}`,gx+w/2,gy+26);}gx+=w;});
  x.textAlign="left";x.fillStyle="#b9b2d0";x.font='500 24px "IBM Plex Sans Thai",sans-serif';x.fillText("全部轮次的评级",40,1336);x.textAlign="right";x.fillText("manmercy.github.io/muay-thai-moe",1040,1336);
  cv.dataset.painted="1";}
function qCardHTML(H){if(!H.length)return `<div class="qcard-empty"><b>经理卡</b><span>带完一轮选手，你的卡片就会出现在这里</span></div>`;
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0);
  return `<figure class="qcard"><canvas width="1080" height="1350" data-qcard="1" role="img" aria-label="经理卡：培养 ${H.length}轮 夺冠 ${champ}次 心动场景 ${hearts} 名，共 ${CASUAL_IDS.length*2}"></canvas>
   <div class="qcard-btns"><button class="btn primary qcard-share" data-act="qshare">分享卡片</button><button class="btn qcard-save" data-act="qsave">保存图片</button><button class="btn gold qcard-lb" data-act="qlbopen">🏆 在线排行</button></div></figure>`;}
async function qShare(saveOnly){const cv=document.querySelector("canvas[data-qcard]");if(!cv)return;if(!cv.dataset.painted)await qcDraw(cv);
  const blob=await new Promise(r=>{try{cv.toBlob(r,"image/png");}catch(e){r(null);}});if(!blob){toast("这个浏览器无法保存图片");return;}
  const file=new File([blob],"muaythaimoe-manager-card.png",{type:"image/png"});try{window.MTM_STATS&&MTM_STATS.track("quick_share",{runs:qHall().length,how:saveOnly?"save":"share"});}catch(e){}
  try{if(!saveOnly&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Muay Thai Moe",text:"我的快速模式经理卡"});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);toast("已保存卡片图片");}
{const _rq=render;render=function(){const out=_rq.apply(this,arguments);try{const cv=document.querySelector("canvas[data-qcard]:not([data-painted])");if(cv){cv.dataset.painted="0";qcDraw(cv);}}catch(e){}return out;};}


/* ---- v1.91.404 Quick Mode online board: the best run of each player, top 10 + your rank. Opt-in with a name; removable.
   Server: tools/worker-qlb.js (an endpoint for the existing mtm-online worker). Only the name, girl, grade, score, record and minutes go up. ---- */
const QLB_URL=()=>(typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev")+"/qlb";
const qlbId=()=>{try{let id=localStorage.getItem("mtm_qid");if(!id){const a="abcdefghijklmnopqrstuvwxyz0123456789";id="";for(let i=0;i<20;i++)id+=a[Math.floor(Math.random()*36)];localStorage.setItem("mtm_qid",id);}return id;}catch(e){return "";}};
/* v1.91.499 (Man: "show Quick Mode players' names automatically, like the story board") — everyone is on the board by default under
   their manager name (the newest story save's, or the Quick run's), unless they chose "ออกจากกระดาน" (mtm_qoff) or typed their own name */
const qlbAutoName=()=>{try{const nm=x=>String((x&&x.player&&x.player.name)||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(typeof G!=="undefined"&&G&&G.casual&&nm(G))return nm(G);const c=typeof loadSlot==="function"?loadSlot("c"):null; /* v1.91.500: Quick runs only — the story save keeps its own name */
  return nm(c)||"经理 "+qlbId().slice(0,4).toUpperCase();}catch(e){return "";}};
const qlbName=()=>{try{if(localStorage.getItem("mtm_qoff"))return "";return localStorage.getItem("mtm_qname")||qlbAutoName();}catch(e){return "";}};
const qlbBest=()=>{const H=qHall();return H.slice().sort((a,b)=>b.sc-a.sc||(a.ms||9e9)-(b.ms||9e9))[0]||null;};
function qlbSend(){const nm=qlbName(),b=qlbBest();if(!nm||!b||!(typeof lbLive==="function"&&lbLive()))return Promise.resolve();
  const body={id:qlbId(),name:nm,p:b.p,g:b.g,sc:b.sc,w:b.w,l:b.l,res:b.res,ms:b.ms||0,run:b.id,v:typeof VERSION!=="undefined"?VERSION:""};
  return fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(body)}).catch(()=>{});}
function qlbLoad(){if(UI.qlbBusy)return;UI.qlbBusy=true;UI.qlbErr=false;try{fetch(QLB_URL()+"?me="+qlbId()).then(r=>r.ok?r.json():null).then(j=>{UI.qlbBusy=false;if(j&&j.ok)UI.qlbData=j;else UI.qlbErr=true;render();}).catch(()=>{UI.qlbBusy=false;UI.qlbErr=true;render();});}catch(e){UI.qlbBusy=false;UI.qlbErr=true;}}
function qlbHTML(){const D=UI.qlbData,me=qlbId().slice(0,8),L=D&&D.top||[],nm=qlbName();
  const row=(r,i)=>`<li class="${r.c===me?"me":""}"><span class="hofr">${i+1}</span><img class="qlb-f" src="${faceSrc(r.p,"happy")}" alt=""><span class="hofn">${esc(r.name)}<small>${esc(qpName(r.p))} · 胜 ${r.w} 负 ${r.l}</small></span><b class="qp-g g-${r.g}">${r.g}</b><span class="hofw lbv"><b>${r.sc}</b> 分</span></li>`;
  const list=!D?`<p class="meta">${UI.qlbErr?"现在连不上榜单，等一下再试试":"读取中……"}</p>${UI.qlbErr?`<button class="btn sm" data-act="qlbretry">再试一次</button>`:""}`:L.length?`<ol class="hofl lbl">${L.map(row).join("")}</ol>`:`<p class="meta hofe">快速模式的排行榜上还没有人，要不要当第一个？</p>`;
  const M=D&&D.me,b=qlbBest();
  const mine=nm&&M?`<div class="hofme lbme"><span><b>你的排名</b><small>${esc(M.name)} · 最佳一轮 ${esc(qpName(M.p))} 评级 ${M.g}</small></span><span class="lbrk">#${M.rank}<small>${M.sc} 分</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">改名</button><button class="btn sm ghost qlb-off" data-act="qlboff">退出排行榜</button></span></div>`
    :nm?`<div class="hofme lbme"><span><b>${esc(nm)}</b><small>${b?"正在上传你的最佳一轮…":"带完一轮后，名字就会登上排行榜"}</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">改名</button><button class="btn sm ghost" data-act="qlboff">退出排行榜</button></span></div>`
    :`<div class="hofme"><span><b>已退出排行榜</b><small>随时都可以回来，请在这里输入要显示的名字（只会显示名字、选手、评级和最佳一轮的分数）</small></span><span class="hofjoin"><input id="qlbname" maxlength="16" value="" placeholder="显示的名字" aria-label="在排行榜上显示的名字"><button class="btn sm primary" data-act="qlbjoin">登上排行榜</button></span></div>`;
  return `<p class="meta">每个人最佳一轮的分数（与评级使用的分数相同）${D&&D.n?` · 共 ${D.n} 人`:""}</p>${mine}<div class="hofcat lbcat">${list}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qlbjoin:()=>{const el=document.getElementById("qlbname"),v=(el&&el.value||"").replace(/[<>]/g,"").trim().slice(0,16);if(!v){toast("请先输入要显示的名字");return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
   try{window.MTM_STATS&&MTM_STATS.track("quick_board_join",{});}catch(e){}qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlboff:()=>{try{localStorage.removeItem("mtm_qname");localStorage.setItem("mtm_qoff","1");}catch(e){}(typeof lbLive==="function"&&lbLive()?fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({id:qlbId(),remove:true})}):Promise.resolve()).catch(()=>{}).finally(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlbren:()=>{UI.modal={type:"qname",ren:true,back:UI.modal&&UI.modal.back};render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);},
 qlbretry:()=>{UI.qlbErr=false;UI.qlbData=null;qlbLoad();render();},
 qlbopen:()=>{UI.hofQ=true;UI.qlbData=null;UI.modal={type:"hof",back:"qhall"};render();}});

/* ---- the Quick Mode hall ---- */
function qhallHTML(){const H=qHall(),T=qTitlesOf(H),byP={};for(const r of H){const b=byP[r.p]=byP[r.p]||{n:0,best:null,champ:0};b.n++;if(r.res==="champion")b.champ++;if(!b.best||QG_CUT.findIndex(x=>x[0]===r.g)<QG_CUT.findIndex(x=>x[0]===b.best))b.best=r.g;}
  const all7=new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7;
  return `<div class="qhl"><h2>快速模式名人堂</h2>${qCardHTML(H)}
   <div class="qhl-girls">${CASUAL_IDS.map(id=>{const b=byP[id],lk=quLocked(id);return `<${b&&b.champ?`button data-act="qcg" data-v="${id}" aria-label="看夺冠庆祝画面"`:"div"} class="qhl-g ${b&&b.champ?"champ":""}"><img src="${faceSrc(id,"happy")}" alt="" class="${lk?"lk":""}"><b>${lk?"???":esc(qpName(id))}</b><small>${b?`${b.n}轮 · 最佳 ${b.best}${qHeartsOf(H,id).length?` · ♥${qHeartsOf(H,id).length}/2`:""}`:"尚未培养"}</small>${b&&b.champ?`<i class="qhl-belt" title="夺冠 ${b.champ}次">🏆${b.champ>1?"×"+b.champ:""}</i>`:""}</${b&&b.champ?"button":"div"}>`;}).join("")}</div>
   <p class="meta">点有奖杯的图，就能看夺冠庆祝画面</p>
   ${qStatsHTML(H)}
   <h3>称号 ${T.length}/${QTITLES.length}</h3>
   <div class="qhl-titles">${QTITLES.map(x=>`<div class="qhl-t ${T.includes(x.id)?"on":""}"><b>${T.includes(x.id)?"🏅 ":"🔒 "}${x.t}</b><small>${x.d}</small></div>`).join("")}</div>
   ${all7?`<button class="btn gold qhl-sp" data-act="qall7">✨ 特别场景：七条腰带 ▸</button>`:`<p class="meta">用全部7名选手夺冠，就会开启特别场景</p>`}
   <h3>培养记录（${H.length})</h3>
   ${H.length?`<div class="qhl-runs">${H.slice().reverse().slice(0,30).map(r=>`<div class="qhl-r"><img src="${faceSrc(r.p,"happy")}" alt=""><span><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · 胜 ${r.w} 负 ${r.l}${r.ms?` · ${qMin(r.ms)}`:""}${r.hv?" · ♥":""}</small></span><span class="pill ${r.res==="champion"?"gold":""}">${QRES_T[r.res]||""}</span><b class="qp-g g-${r.g}">${r.g}</b></div>`).join("")}</div>`:`<p class="meta">还没有带完的轮次</p>`}
   <div class="qhl-io"><button class="btn sm" data-act="qhexp">把统计备份成文件</button><label class="btn sm">导入统计<input type="file" accept=".json,application/json" data-act="qhimp" hidden></label></div>
   <div class="mfoot"><button class="btn" data-act="qhallback">返回</button></div></div>`;}
function qAll7Steps(){return [
 {n:"nar",bg:"fair_fest",t:"年末的庙会，寺庙广场中央的拳台上，挂着写着“七条腰带，七家拳馆”的布条，丹师傅双手抱胸站在前面"},
 {n:"kati",f:"happy",l:"casual",t:"大家真的都来了！诗里猜、栋萨、屏河、呵叻、曼谷、黄金虎、维克特，七家全部到齐了！"},
 {n:"mali",f:"happy",l:"casual",t:"茉莉带了猜也的点心给每一家拳馆～。要是抢起来，就先打一场哦"},
 {n:"rin",f:"happy",l:"casual",t:"七个人，七种流派，比较表我已经做好了……不过，今晚好像不要打开比较好"},
 {n:"ploy",f:"happy",l:"casual",t:"爸说，明年要不要在呵叻的体育馆一起合练"},
 {n:"fah",f:"flustered",l:"casual",t:"珐才不是想见谁才来的！是奶奶叫珐来的！"},
 {n:"pailin",f:"happy",l:"fight",t:"去年我们在不同的拳馆，站在拳台的另一边。今年只有一晚，请让我站在同一边"},
 {n:"prod_B",f:"happy",l:"fight",t:"大合照我每年都画。冠军有七个人……正中间，每年都是同一个经理"},
 {n:"coach",f:"surprised",t:"……为什么，那个人会站在这里啊"},
 {n:"nar",t:"丹师傅朝莲雾点了一下头，莲雾双手抱胸回敬，分毫不差，是同一个架势"},
 {n:"coach",f:"happy",t:"别问，你不用知道……我的小拳馆，把七个人全部送上了冠军。每一年，都很值得"},
 {n:"nar",t:"那天晚上，七个人一起站上拳台，不是为了打，而是一起跳拜师舞，在希望谁都不要消失的庙会灯光下"}];}
if(typeof ACT!=="undefined"){const _go=ACT.casualgo;Object.assign(ACT,{
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}
  if(!(d&&d.mOk)&&qHall().length){UI.qMentorSel=[];UI.modal={type:"qmentor",pick};try{AU.sfx("ui");}catch(e){}render();return;}
  _go({v:pick});},
 qmtog:d=>{const s=UI.qMentorSel=UI.qMentorSel||[];const i=s.indexOf(d.v);if(i>=0)s.splice(i,1);else{if(s.length>=2)s.shift();s.push(d.v);}try{AU.sfx("choose");}catch(e){}render();},
 qmgo:d=>{const pick=UI.modal&&UI.modal.pick;if(!pick)return;if(d.v!=="1")UI.qMentorSel=[];const sel=UI.qMentorSel;ACT.casualgo({v:pick,mOk:1});},
 qhall:()=>{UI.modal={type:"qhall"};render();},
 qhexp:()=>qHallExport(),
 qshare:()=>{qShare(false);},
 qsave:()=>{qShare(true);},
 qhallback:()=>{UI.modal={type:"casual"};render();},
 qcg:d=>{UI.modal={type:"qcg",id:d.v};render();},
 qall7:()=>{const tmp=!G;if(tmp){G=newGame({seed:7});G.__tmp=1;}UI.modal=null;UI.title=null;try{AU.startMusic("parade");}catch(e){}playScene(qAll7Steps(),()=>{try{AU.startMusic("title");}catch(e){}if(G&&G.__tmp)G=null;UI.title="menu";UI.modal={type:"qhall"};render();},{bg:"fair_fest",look:"casual",parade:true});}});}
function qcgHTML(){const id=UI.modal.id;return `<div class="cdfull" data-act="qhall"><img src="${ASSET}cg_champ_${id}.webp" alt=""><p class="meta center">${esc(qpName(id))} · 府冠军 · 点击返回</p></div>`;}
