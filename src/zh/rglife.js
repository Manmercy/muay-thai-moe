/* v1.91.582 (Man, 29 Dec: "I want the camp's girls to react to the regional girls a lot, so it feels alive; the camp's girls are always thrilled to go up-country and keep begging the manager to take them travelling;
   Baibua says กิ๋นข้าวรึยังเจ้า, สักกำบ๋อ, จะยะจะไดดี, บ่เป็นหยังเจ้า, and calls the manager อ้ายผู้จัดการเจ้า / อ้ายเจ้า; find small habits like that for the others too").
   Habits: Baibua asks everyone whether they have eaten, and apologises first · Tabtim calls people to come and eat, laughs too loud, runs out of words (เบิดคำสิเว้า) · Chaba says two syllables, has a cousin on every corner
   (southerners love tracing kin), ได้แรงอก when she is pleased, อย่าหวังเหวิด when she comforts · Alicia says เกรงใจ and takes it anyway, and her country "จ้ะแม่ จ้า" slips out.
   Sources of the words: Man (Northern), Thairath and Sanook word lists (Isan, Southern); no native speaker has read the Isan and Southern lines yet. */
/* ---------- how Baibua calls the manager: อ้าย (elder brother) / ปี้ (elder sister) + ผู้จัดการ; once they are a couple only อ้าย / ปี้. Thai only, on every screen where she speaks ---------- */
{const _n=nameCall;nameCall=function(n,t){const r=_n(n,t);if(n!=="baibua"||typeof r!=="string"||typeof G==="undefined"||!G||(window.LANG&&window.LANG!=="th"))return r;const a=(G.player||{}).gender==="f"?"姐姐":"哥哥";
  if(typeof isLov==="function"&&G.F.baibua&&isLov(G,"baibua"))return r.replace(/(?:อ้าย|ปี้|พี่)?ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,a);
  return r.replace(/(^|[^ก-๛]|[ก-๛])ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,(m,p,i,S)=>/(อ้าย|ปี้|พี่)$/.test(S.slice(0,i+p.length))?m:p+a+"经理");};}
/* ---------- the camp's girl and the region's champion, at the hotel before the bout: [champion, girl, lines] ---------- */
const RL_MIX=[
["baibua","kati",[["baibua","卡蒂，吃饭了吗"],["kati","吃过了！……不过要是有糯米粽，那就是还没吃"],["baibua","我带了两串"]]],
["baibua","kati",[["kati","拜布！刚才那个转身肘，再让珐看一次！"],["baibua","再来一次吗？……小心酒店的灯哦"],["nar","酒店的灯没能幸免"]]],
["baibua","mali",[["mali","拜布冷吗～茉莉抱抱你"],["baibua","没……没关系……我穿了三件"],["mali","那拜布抱茉莉吧～茉莉只穿了一件"]]],
["baibua","mali",[["mali","这条筒裙很适合拜布呢～"],["baibua","怎么办呢……穿上的话，大家会看我吗"],["mali","一定会看的～茉莉就是一个"]]],
["baibua","rin",[["rin","从酒店门口到现在，拜布跟二十三个人行了礼"],["baibua","对不起……其中有一个是自动售货机"]]],
["baibua","rin",[["baibua","琳姐，这附近有去赛场的近路"],["rin","地图上没有……可以画给我吗"],["baibua","在白水牛那里转弯，要是水牛不在，就迷路了"]]],
["baibua","ploy",[["ploy","拜布，你干嘛离那么远跟着"],["baibua","我怕碍事"],["ploy","……来旁边走"]]],
["baibua","ploy",[["baibua","珀洛伊姐，吃饭了吗"],["ploy","还没……你呢"],["baibua","我忘了问自己"]]],
["baibua","fah",[["fah","拜布！大声点！珐听不到！"],["baibua","吃饭了吗——！"],["fah","听到了！整个市场都听到了！"]]],
["baibua","fah",[["fah","拜布，调皮一次给珐看看"],["baibua","……我不调皮"],["fah","看吧！调皮了！"]]],
["tabtim","kati",[["tabtim","卡蒂！来一起吃饭！"],["kati","我才刚吃过"],["tabtim","那是上一顿，这是新的一顿啦！"]]],
["tabtim","kati",[["kati","这臼凉拌木瓜放了几根辣椒呀"],["tabtim","一点点啦，十二根"],["kati","“一点点”不是很少的意思吗！"]]],
["tabtim","mali",[["mali","塔婷～教茉莉跳舞嘛"],["tabtim","转手腕，甜甜地笑……太可爱了！人家认输！"]]],
["tabtim","mali",[["tabtim","你的椰香饼超好吃！跟烤鸡换不换？"],["mali","换呀～一个椰香饼换一只鸡"],["tabtim","哎呀！这个老板娘太狠了！"]]],
["tabtim","rin",[["rin","塔婷的笑声有96分贝"],["tabtim","那这样呢？哈哈哈哈！"],["rin","……仪器已经停止工作了"]]],
["tabtim","rin",[["tabtim","琳，开个玩笑嘛，别摆师傅那种脸"],["rin","这就是开玩笑的脸"],["tabtim","说不出话来了……"]]],
["tabtim","ploy",[["tabtim","珀洛伊！到我们老家了！跟人家说伊善话嘛！"],["ploy","……香不香"],["tabtim","人家眼泪都流出来了！"]]],
["tabtim","ploy",[["ploy","你背四篓糯米饭干嘛"],["tabtim","怕朋友会饿嘛！"],["ploy","你有几个朋友啊"],["tabtim","还有朋友的朋友的份！"]]],
["tabtim","fah",[["fah","谁笑得大声谁请客！"],["tabtim","大声的人应该免费吃才对吧！"],["nar","老板请她们俩小声点，然后送了一盘凉拌肉末"]]],
["tabtim","fah",[["tabtim","珐，快快快！花车来了！"],["fah","最后到车头的人洗碗！"],["nar","那两个人直到花车熄火了才回来"]]],
["chaba","kati",[["kati","查芭姐，今天的海漂亮吗！"],["chaba","……哦"],["kati","有多漂亮！"],["chaba","……打得好"]]],
["chaba","kati",[["chaba","……卡蒂，快来"],["kati","发生什么事了！"],["chaba","……沙蟹"],["nar","两个人蹲着看沙蟹看了半小时"]]],
["chaba","mali",[["mali","查芭姐～有没有想茉莉"],["chaba","……没有"],["mali","可是你手上拿着两盒咸蛋哦～"],["chaba","……很重，帮我拿着"]]],
["chaba","mali",[["mali","那个是亲戚，这个也是亲戚，查芭姐到底有几个亲戚呀"],["chaba","……从没数过，怕数一整天"]]],
["chaba","rin",[["rin","查芭的回答平均三个字"],["chaba","……两个"],["rin","数字已更正"]]],
["chaba","rin",[["rin","这里什么时候会下雨呢"],["chaba","……数到十"],["nar","数到九就下雨了"]]],
["chaba","ploy",[["nar","珀洛伊和查芭并肩看海看了二十分钟，谁都没说一句话"],["ploy","……聊得挺开心"],["chaba","……嗯，舒坦"]]],
["chaba","ploy",[["chaba","……手"],["ploy","什么"],["chaba","……缠手带松了，重新缠好了"],["ploy","……谢啦"]]],
["chaba","fah",[["fah","查芭！笑一个！"],["chaba","……在笑了"],["fah","哪里啊！"],["chaba","……在里面"]]],
["chaba","fah",[["fah","比赛吃南部咖喱！谁先喝水谁输！"],["fah","水！水！水！"],["chaba","……这是儿童咖喱"]]],
["alicia","kati",[["kati","艾丽西亚每天都好漂亮，几点起床呀"],["alicia","四点 ……but I woke up like this."],["kati","四点啊！"]]],
["alicia","kati",[["alicia","卡蒂，不好意思，帮我拿一下灯"],["kati","好的！这么高可以吗"],["alicia","再高一点……不好意思，再来一次"]]],
["alicia","mali",[["mali","艾丽西亚～跟茉莉拍张照嘛"],["alicia","Fine. 就一张"],["nar","拍了四十七张，每次都是艾丽西亚自己要求再来一张"]]],
["alicia","mali",[["alicia","哎哟！我的老天爷！壁虎！"],["mali","艾丽西亚的泰语说得真好～"],["alicia","…I mean, oh my god."]]],
["alicia","rin",[["alicia","Rin，我可是有两百万粉丝"],["rin","我有十二本笔记"],["alicia","……为什么我有种输了的感觉"]]],
["alicia","rin",[["rin","昨天直播里，你眨眼打的摩斯密码是“饿了”"],["alicia","……居然都没有人看出来"],["rin","给你盒饭"]]],
["alicia","ploy",[["ploy","有人在草丛里拍你"],["alicia","是我的团队"],["ploy","……三个草丛里都是？"]]],
["alicia","ploy",[["alicia","珀洛伊，教我摆凶一点的表情"],["ploy","这是我平常的脸"],["alicia","Exactly. 教教我"]]],
["alicia","fah",[["fah","公主！会吃路边的咖喱饭吗！"],["alicia","太麻烦阿姨了……给我两盘，再加荷包蛋"],["fah","珐喜欢这个公主！"]]],
["alicia","fah",[["alicia","珐，我需要有人在视频里追我"],["fah","珐真的会追哦！"],["nar","艾丽西亚跑出了人生最快速度，那段视频有一百万播放"]]]];
/* the first thing one of them says in the room */
const RL_WOW={
 north:{kati:"真的是雾！经理，我可以抓一把吗！",mali:"好凉快～茉莉可以戴第一条围巾了！",rin:"这里比拳馆低九度……我在笑哦",ploy:"这里泥土的味道跟拳馆不一样……真好",fah:"珐（天空）站得比天空还高！……听得懂吧！"},
 isan:{kati:"天空好宽阔！我可以绕着田野跑一圈吗！",mali:"听到芦笙的声音了吗～茉莉的脚自己动起来了",rin:"五百米内有十九家凉拌木瓜店，路线我规划好了",ploy:"……跟小时候的味道一样",fah:"喂！那边有烤鸡！那边也有！珐完蛋了！"},
 central:{kati:"古寺好漂亮！我想把每一尊佛都拜一遍！",mali:"满店都是泰式点心～茉莉每一盘都想尝尝",rin:"这座城市有几百年历史，我们有四个小时……得用跑的",ploy:"河边的风真舒服……再坐一会儿好吗",fah:"船！喂！珐想开船！"},
 south:{kati:"大海——！我可以穿着衣服直接冲进去吗！",mali:"海的味道～茉莉回家了！跟着茉莉来吧！",rin:"浪每六秒来一次，我站着数了十分钟……没有理由，只是喜欢",ploy:"你看她们，训练的时候可没跑这么快",fah:"珐跟海是同一个颜色！快帮珐拍照快快快！"},
 any:{kati:"我出去散步一下下哦！才三个小时！",mali:"还有小香皂～茉莉已经集齐八家酒店的了",rin:"观光我按分钟排好了，现在已经晚了两分钟",ploy:"靠窗的床可以给我吗……想看早晨",fah:"珐要第一个跳上床！……床好硬"}};
/* the night after the bout: hers first, then one of ours */
const RL_AFTER={W:{
 baibua:["赢了！我拍手拍得手都红了","好厉害……今晚一起吃饭吧，我请客"],tabtim:["太厉害了！人家加油加到嗓子都哑了！","来来来，一起吃饭！打的人先吃，加油的人吃更多！"],
 chaba:["……痛快","……太棒了"],alicia:["Yes!! ……我是说，还不错","每个角度我都拍了，不好意思，今晚就要发出去"],
 kati:["经理！全场都在喊我们拳馆的名字！","今晚我要吃两顿，一顿庆胜利，一顿庆祝！"],mali:["赢了就要去玩哦～说好了的","茉莉抱过每个人了～就剩经理一个"],
 rin:["我算过胜率61%……不过烟花已经先买好了","我大声加油了两次，有证人"],ploy:["……做得好，大家","刚才你的声音，我听得比谁都清楚"],fah:["珐就说吧！珐在车上就说了！","庆祝庆祝！哪家店开到最晚！"]},
 L:{baibua:["没关系的……再来一次，下次一定可以","我不知道该怎么办才好……要吃糯米粽吗"],tabtim:["没关系啦！今天休息，改天再来！","先吃点超辣的凉拌木瓜，流眼泪就可以怪辣椒啦"],
 chaba:["……别担心，明天浪还会再来","……痛吗……给，药膏，我亲戚做的"],alicia:["Hey. 观众给你的掌声，比我赢的时候还久","不好意思，不许哭，不然我也会跟着哭"],
 kati:["下次我们再来吧，路我已经记住了","我还是很骄傲。只是……想先吃个冰淇淋"],mali:["输了肚子还是会饿嘛～我们去吃饭吧","茉莉想抱一下……其实是茉莉想要人抱"],
 rin:["有三个地方可以改进，我都记下来了","今晚的数据比胜利更有价值……不过胜利我也想要"],ploy:["来人家地盘输了不丢脸……不敢来才丢脸","抬起头，今天又还没要回家"],fah:["珐没有哭！是烤鸡的烟啦！","给珐记住这个拳台！珐会回来把它踩扁！"]}};
/* ---------- picking, so that nothing comes round before the rest has been heard ---------- */
function rlNext(G,key,L){const R=G.region,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=L.map((_,i)=>i).filter(i=>!seen.includes(i));if(!P.length){M[key]=[];P=L.map((_,i)=>i);}const i=P[Math.floor(Math.random()*P.length)];M[key].push(i);return L[i];}
const rlF=(n,t)=>n==="nar"?{n:"nar",t}:{n,f:/!$|~$|ฮ่า/.test(t)?"happy":/^…|บ่…/.test(t)?(n==="baibua"||n==="ploy"?"flustered":"happy"):"happy",l:"casual",t};
/* the hotel, before the bout: one of ours is thrilled to be there, then the champion of the region drops by (not on the day she met the camp at the petrol station) */
function rlArrive(G,T,girls){try{const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],ids=girls.map(g=>g.id).filter(i=>RL_WOW[r][i]);if(!ids.length)return [];const out=[],R=G.region,k=ids[((R.rlN=(R.rlN||0)+1))%ids.length],W=(R.rlW=R.rlW||{})[r+k]?RL_WOW.any[k]:RL_WOW[r][k];R.rlW[r+k]=1;out.push(rlF(k,W));
  if(T.fa||T.series)return out;const pool=RL_MIX.map((m,i)=>[m,i]).filter(([m])=>m[0]===cid&&ids.includes(m[1]));if(!pool.length)return out;const key="mx"+cid,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=pool.filter(([,i])=>!seen.includes(i));if(!P.length){M[key]=[];P=pool;}
  const [m,i]=P[Math.floor(Math.random()*P.length)];M[key].push(i);if(!(R.joined&&R.joined[cid]))out.push({n:"nar",t:RL_POP[cid]});for(const l of m[2])out.push(rlF(l[0],l[1]));return out;}catch(e){return [];}}
const RL_POP={baibua:"门上传来很轻很轻的敲门声，拜布过来了",tabtim:"塔婷的声音比她本人早两分钟到房间",chaba:"一回头，查芭已经坐在窗边了，没人看见她什么时候进来的",alicia:"门口闪光灯一亮，艾丽西亚来了"};
/* the first night after the bout */
function rlAfter(G,T){try{if(T.rlA||T.series)return [];T.rlA=1;const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],K=T.won?"W":"L",ids=roadRiders(G).map(f=>f.id).filter(i=>RL_AFTER[K][i]&&i!==cid&&CANON_IDS.includes(i));if(!ids.length)return [];const g=ids[Math.floor(Math.random()*ids.length)],o=[];
  o.push(rlF(cid,rlNext(G,"af"+K+cid,RL_AFTER[K][cid])));o.push({...rlF(g,rlNext(G,"af"+K+g,RL_AFTER[K][g])),f:K==="L"&&(g==="kati"||g==="mali")?"sad":K==="L"&&g==="fah"?"pout":"happy"});return o;}catch(e){return [];}}
/* ---------- "take us travelling!": now and then, when the car has stood still for a while ---------- */
const RL_BEG=[
{g:["mali","kati"],L:[["nar","卡蒂和茉莉把地图摊在饭桌上，用红笔圈了十七个地方"],["mali","经理～去海边嘛，好不好好不好"],["kati","我的训练都做完了！……连下个月的也做完了！"]]},
{g:["fah","rin"],L:[["nar","珐从早上就坐在拳馆车的引擎盖上，怎么都不下来"],["fah","去哪都行！珐看腻这堵墙了，墙也看腻珐了！"],["rin","车停太久电瓶会坏……这个理由说得过去吗"]]},
{g:["ploy","mali"],L:[["nar","珀洛伊把车钥匙放在你的盘子旁，然后默默继续吃饭"],["ploy","……没有，没想去哪里，只是放在那儿"],["mali","珀洛伊姐已经收拾好行李了～茉莉看到了"]]},
{g:["fah","kati"],L:[["nar","今天早上大家都用行李箱代替哑铃训练"],["fah","巧合！重量刚刚好！"],["kati","包里刚好有三天的衣服，真是太巧了"]]},
{g:["rin","mali"],L:[["nar","训练表上有人加了一行：“星期五：练习吃海鲜”"],["rin","是茉莉的字，不过我赞成"],["mali","字是琳姐教我写的～"]]},
{g:["ploy","kati"],L:[["nar","卡蒂在沙袋周围贴满了外地的明信片"],["kati","一边踢一边看，就像在旅行……就像那么一点点"],["ploy","……带她去吧，她叹了一整天的气了"]]}];
const RL_YES={kati:"耶！我先去车上等！……衣服还没换呢！",mali:"耶～！茉莉先去告诉大家！",rin:"我准备了四条路线，随便选",ploy:"……我先去发动车子",fah:"副驾驶归珐！珐先说的！"},
 RL_NO={kati:"……好的，那我先把地图放在枕头底下",mali:"好吧～不过茉莉明天还会来问",rin:"明白了，我168小时后再问",ploy:"……嗯，那钥匙就放在这里",fah:"哼！珐就坐在车上等！"};
function rlBeg(G,done){try{const R=G.region,now=gameWeek(G);if(!R||G.demo||!R.gala||!R.galaDone||R.trip||typeof REGION.travelOk==="function"&&!REGION.travelOk(G)||(R.final&&!R.final.won))return false;if(R.rlTrip==null)R.rlTrip=now;const tw=REGION.tripWeek(G);if(tw!==G.week&&tw!==G.week+1)return false;
  const last=Math.max(R.rlBegAt||0,(R.nextTripAbs||RG_TRIP_GAP)-RG_TRIP_GAP,R.rlTrip);if(now-last<4||now-(R.rlBegAt||-99)<6)return false;const here=new Set(rgCampGirls(G)),L=RL_BEG.filter(b=>b.g.every(i=>here.has(i)));if(!L.length)return false;
  const b=L[(R.rlBegN=(R.rlBegN||0)+1)%L.length],w=b.g[0];R.rlBegAt=now;let go=0;
  playScene([...b.L.map(l=>rlF(l[0],l[1])),{n:"nar",t:"带她们出去玩吗？",choice:[{t:"走！选个府 ▸",fx:G2=>{go=1;add(G2,w,"bond",1);},then:[{n:w,f:"happy",l:"casual",t:RL_YES[w]}]},{t:"先训练吧",nk:1,then:[{n:w,f:"pout",l:"casual",t:RL_NO[w]}]}]}],()=>{save();done();
    if(go){let n=0;const open=()=>{if(++n>40)return;if(typeof G==="undefined"||UI.modal||UI.scene||UI.montage||UI.fight||(G.pops&&G.pops.length)){setTimeout(open,300);return;}if(!G.region.trip&&ACT.rgtravel)ACT.rgtravel({});};setTimeout(open,350);}},{bg:"camp_day",look:"casual"});return true;}catch(e){return false;}}
/* ---------- the yard: the champions talk with the camp, and the camp talks about going away (pixel.js asks for these) ---------- */
const CTALK_RG=[
 [["B","吃饭了吗"],["k","吃过了！都吃第三顿了"]],
 [["B","吃饭了吗"],["c","你问我五遍了，我撑得不行了"]],
 [["B","对不起……"],["r","拜布在跟沙袋道歉"]],
 [["m","拜布～再唱一首！"],["B","再来一次……好害羞"]],
 [["f","拜布！大声喊出来！"],["B","……加油"]],
 [["p","你手肘破了，去处理一下"],["B","没关系的……"]],
 [["T","来来来，一起吃饭！"],["c","还没到中午！先训练！"]],
 [["T","好玩吗！"],["p","……好玩"],["T","珀洛伊说伊善话了！！"]],
 [["T","哈哈哈哈！"],["r","全村的鸡都被吓到了"]],
 [["k","塔婷，今天几根辣椒"],["T","一点点啦……十一根"]],
 [["T","说不出话来了……"],["f","塔婷安静了！要下雨了！"]],
 [["m","查芭姐笑了，茉莉看得出来～"],["C","……没有笑"]],
 [["C","……快点"],["k","我跟不上啦，查芭姐！"]],
 [["f","查芭，说句话！"],["C","……句话"]],
 [["C","……痛快"],["c","又打破一个沙袋！"]],
 [["r","查芭把风扇修好了"],["C","……看了它一眼，就好了"]],
 [["A","不好意思，借一下风扇"],["f","已经借走三台了！"]],
 [["A","Rin, am I glowing?"],["r","是汗"]],
 [["A","好的妈，好的……"],["k","听到了哦！"],["A","No, you didn't."]],
 [["A","在直播哦，大家笑一个！"],["c","我在笑啊！"],["A","……师傅，这是在笑吗"]],
 [["B","塔婷，小声一点好吗"],["T","人家已经在小声说了啦！"]],
 [["T","查芭，说句话嘛！"],["C","……嘛"]],
 [["A","Chaba, smile!"],["C","……笑过了，昨天"]]];
const CTALK_BEG=[
 [["me",""],["m","经理～大海想念茉莉了"]],
 [["me",""],["k","经理！什么时候才能再坐车出门呀！"]],
 [["me",""],["f","喂！带我们出去玩！……去比赛也行！"]],
 [["me",""],["r","拳馆的车好几天没动了……只是汇报一下"]],
 [["me",""],["p","……我的行李收拾好了，万一有人问"]],
 [["k","去北部！"],["m","去南部～"],["f","两边都去！"]],
 [["f","珐把车擦好了！"],["c","擦它干嘛"],["f","车干净了就该上路啊！"]],
 [["m","珀洛伊姐想去哪里呀～"],["p","哪里都行，只要有人开车"]],
 [["k","琳姐，我们最远能去到哪里"],["r","要看经理"]]];
window.ctalkRG=(G,mood)=>{const o=[],R=G&&G.region;if(!R||!regionOn())return o;if(R.joined&&Object.keys(R.joined).length)o.push(CTALK_RG,CTALK_RG);if(R.galaDone&&!R.trip&&mood!=="night"&&gameWeek(G)>=(R.nextTripAbs||0))o.push(CTALK_BEG);return o;};
