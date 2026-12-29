/* ================= v1.91.567 (Man, 28 Dec 2026): "students with a story and decisions — sometimes we take in a troublemaker, and she may turn into a good fighter one day; try the whole loop here" =================
   One student, the whole loop: Khing, 18, three jobs in, three jobs out. A letter asks for her (never a card on the home picture); take her or not, with what it costs in sight.
   Then three light episodes about five weeks apart, one decision each, and four ways it can end: a junior fighter of ours, the assistant teacher, the regular who opens a shop — or she
   leaves (or was never let in) and one day stands in the other corner. Her sprite is an existing one dyed ginger; no number of a bout is touched. State: G.kh. */
const KH_N="小姜",KH_ID="npc_khing",khF={id:KH_ID,sprite:"khing"}; /* v1.91.587: her own art (Man, 28 Dec) — four portraits and a sheet, instead of a dyed npc1 */
const kh=G=>G&&G.kh,khIn=G=>!!(kh(G)&&["in","rook","teach"].includes(G.kh.st));
/* her pixel figure on the stage when nobody else is up there */
let KH_URL="";function khFig(win){try{const s=sheetFor(khF);if(!KH_URL&&s&&s.toDataURL)KH_URL=s.toDataURL();}catch(e){}return {sheet:KH_URL||"khing_sheet.webp",win:!!win};}
const khS=(t,o)=>({n:"npc",who:KH_N,show:[],t,...(o||{})}),khNar=(t,o)=>({n:"nar",t,...(o||{})}),khUp=()=>({inject:()=>[]});
/* saves from before keep her and only change her picture */
{const _f=fixSave;fixSave=function(g){const r=_f.apply(this,arguments);try{const q=r&&r.F?r:g,K=q&&q.kh;for(const id of [KH_ID,K&&K.rk]){const f=id&&q.F&&q.F[id];if(f&&f.sprite==="npc1"){f.sprite="khing";delete f.tintHue;}}}catch(e){}return r;};}
const KH_FROM=57; /* v1.91.589 (Man, 29 Dec: "Khing comes in after year two, so newcomers keep their learning curve"): she used to write in week 13 of the first year; now week 5 of the second. Camps that already have her go on */
const khAdd=(o)=>G2=>{const K=G2.kh;for(const k in o)K[k]=(K[k]||0)+o[k];K.at=gameWeek(G2);};
/* ---------- the letter ---------- */
function khWeekly(G){if(!G||G.casual||G.ended)return;const now=gameWeek(G),K=G.kh;
  if(!K){if(now>=KH_FROM&&roster(G).length>=2&&students(G)>=5&&!(G.region&&G.region.trip)&&!(G.mail||[]).some(m=>m.kind==="camp"&&!m.done&&!m.expired)){G.kh={st:"mail",at:now,h:0,t:0,c:0,r:0,ep:0};
      addMail(G,{kind:"camp",ev:"kh",from:"阿娇姨（学校门口的咖喱饭店）",title:"请收下我女儿（请先看完）",body:"我女儿叫小姜，18岁，刚毕业。做过三份工，辞了三份。最后一份跟客人吵架，把客人吵哭了（那客人是警察）。她唯一坚持超过一个月的事，就是隔着围墙偷看你们训练。学费我一定准时交。至于女儿本人…不保证",exp:G.week+6});}return;}
  if(K.st==="mail"&&now-K.at>7){K.st="no";K.at=now;}
  if((K.st==="no"||K.st==="left")&&!K.np&&now-K.at>=(K.st==="no"?14:7))khRival(G);
  if(K.st==="shop"&&now-K.at>=4){K.at=now;K.sp=(K.sp||0)+1;G.cash+=1500;G.log=G.log||[];G.log.push("小姜订了拳馆T恤放在刨冰摊卖 +฿1,500");}
  if(K.st==="rook"&&!K.rk&&typeof rkOn==="function"&&rkOn(G)&&typeof rkNew==="function"){try{const k=rkNew(G,Math.min(7,3+Math.floor((now-K.at)/20)),"walk"),f=G.F[k.id];f.name=f.full=KH_N;f.sprite="khing";k.loy=85;k.kh=1;K.rk=k.id;}catch(e){}}}
{const _m=mailWeekly;mailWeekly=function(g){const r=_m.apply(this,arguments);try{khWeekly(g);}catch(e){console.warn("khing",e);}return r;};
 const _a=campMailAct;campMailAct=function(m){if(m.ev!=="kh"||m.done||m.expired)return _a.apply(this,arguments);return `<div class="khm"><canvas width="96" height="96" data-khing="1"></canvas><button class="btn khb" data-act="khans" data-id="${m.id}" data-v="yes"><b>${"收下她"}</b><small>${"会有2名学员要求换班 · 但她斗志十足"}</small></button><button class="btn khb" data-act="khans" data-id="${m.id}" data-v="no"><b>${"不接受"}</b><small>${"课堂和以前一样平静"}</small></button></div>`;};
 const _c=mountCanvases;mountCanvases=function(){const r=_c.apply(this,arguments);document.querySelectorAll("canvas[data-khing]").forEach(cv=>{if(cv._k)return;cv._k=1;const x=cv.getContext("2d");const go=()=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(khF),ROW.idle,Math.floor(performance.now()/260)%4,cv.width/2,cv.height*.95,cv.height*.95,false);requestAnimationFrame(go);};go();});return r;};}
ACT.khans=d=>{const m=(G.mail||[]).find(x=>x.id===d.id);if(!m||m.done||!G.kh)return;m.done=true;const now=gameWeek(G);if(d.v==="no"){m.res="没有收下小姜";G.kh.st="no";G.kh.at=now;save();toast("已回信");render();return;}
  m.res="小姜加入了拳馆";G.kh.st="in";G.kh.at=now;G.kh.on=now;G.stu=Math.max(0,students(G)-2);UI.modal=null;save();
  playScene([khUp(),khNar("早上七点，大门明明开着，却有人翻墙进了拳馆"),khS("门是开着的？…算了。我叫小姜，来当冠军的"),{n:"coach",t:"当什么冠军，热身都还没做"},khS("热过身了，翻墙嘛"),khNar("那天下午有两个人要求换班，但丹师傅这个月第一次笑了 · 学员 −2",{show:[]})],()=>{AU.startMusic("hub");render();},{bg:"gym",look:"train"});};
/* ---------- the other corner ---------- */
function khRival(G){const K=G.kh,L=roster(G);if(!L.length||G.F[KH_ID])return;const me=L.slice().sort((a,b)=>ovr(b.a)-ovr(a.a))[Math.min(1,L.length-1)],rng=mulberry32((G.seed||1)*31+gameWeek(G)),f=baseFighter(KH_ID,mkNPC(KH_ID,KH_N,me.div,Math.max(5,Math.min(17,Math.round(ovr(me.a)-1))),rng,3));
  f.sprite="khing";f.met=true;f.gymName="兰纳钻拳馆";f.lvl=Math.max(1,(me.lvl||1)-1);G.F[KH_ID]=f;if(G.rank&&G.rank[f.div]&&!G.rank[f.div][KH_ID])G.rank[f.div][KH_ID]={pts:0,w:0,l:0,d:0};K.np=1;
  const m=addMail(G,{kind:"quest",q:"challenge",npc:KH_ID,from:KH_N+" · 兰纳钻石拳馆",title:K.st==="no"?"还记得我吗":"致老拳馆",body:K.st==="no"?"我就是妈妈写信托付、你们却没收的那个人。没生气，还要谢谢你们，不然我不会这么拼。菜市场后面见，把最强的带来":"洗了一个月厕所，我的腿变得特别结实，你知道吗？我想让你看看我走了多远。菜市场后面见，不许放水，放水我看得出来",pay:6000,exp:G.week+6});K.mid=m.id;}
/* ---------- the three episodes and how it ends ---------- */
/* v1.91.589 (Man said yes, 29 Dec): the temple-fair bout is fought for real, three rounds with the manager in her corner. Two people who exist for this bout only; nothing of the camp's record,
   money or rating is touched, and win or lose she goes on the same way — only the scene after it differs. How well she trained before (K.h) makes her a little stronger. */
TIER.khfair={name:"市场后头的庙会赛",win:0,lose:0,rep:0,off:1};TIER_BG.khfair="bg_fair_fest.webp";
const KH_ME="q_kh_me",KH_OP="q_kh_op";
function khMake(id,name,sprite,sty,t,tilt,seed,sk,full){const rng=mulberry32(seed),a={};for(const [k] of ATTRS)a[k]=clamp(t+(tilt[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
  const f=baseFighter(id,{name,full:full||name,div:"X",camp:"quest",color:id===KH_ME?"#e0a02c":"#5a8ad8",potential:t+2,a});Object.assign(f,{sprite,fstyle:sty,rgLocal:1,nlsk:[sk],lvl:3,fatigue:0,morale:75});G.F[id]=f;return f;}
function khBout(G){const K=G.kh,sd=((G.seed||1)^0x5b17)+gameWeek(G)*17;khMake(KH_ME,KH_N,"khing","pressure",9+Math.min(3,Math.max(0,(K.h||0)-3))*.25,{kick:1.6,stamina:.8,guard:-1},sd,{id:"kh_400",name:"四百连踢",k:"atk",w:"kick",r:1});khMake(KH_OP,"肉丸妹","npc7","pressure",9,{punch:1.2,dur:.8,kick:-1},sd+5,{id:"kh_ball",name:"弹弹肉丸拳",k:"atk",w:"punch",r:1},"肉丸妹（胖婶小吃店）");syncFighterAges(G);}
function khFair(step){khBout(G);const end=()=>{const F=LASTF,w=F&&F.result&&F.result.win;delete G.F[KH_ME];delete G.F[KH_OP];G.kh.won=w==="A"?1:0;save();
    playScene(w==="A"?[khNar("裁判举起小姜一只手，另一只她自己举了起来",{show:[]}),khS("看到了吗！看到了吧！谁帮我给我妈打个电话！",{img:"khing_smile"}),{n:"coach",t:"不用打，你妈从第一回合就扒着擂台边了"},khNar("阿娇姨手里还拿着汤勺，一边哭一边喊",{show:[]})]
      :w==="D"?[khNar("裁判同时举起两人的手，小姜盯着自己的手看了很久",{show:[]}),khS("平局…就是赢了一半。另一半下次再拿",{img:"khing_smile"}),{n:"coach",t:"明早五点，来拿另一半"}]
      :[khNar("小姜输了。她有生以来第一次一声不吭地走下擂台",{show:[]}),khS("…老师，明天早上五点对吧",{img:"khing_sad"}),{n:"coach",t:"四点半"},khNar("阿娇姨递来一包咖喱饭，什么也没说。里面有两个荷包蛋",{show:[]})],step,{bg:"fair",look:"train"});};
  openFight2({id:"bkhfair"+gameWeek(G),a:KH_ME,b:KH_OP,week:G.week,tier:"khfair",rounds:3,ev:1,khf:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}/* straight into the ring: nothing on the page before it is about her */
const khDue=(G,ep,w)=>khIn(G)&&G.kh.st==="in"&&G.kh.ep===ep&&gameWeek(G)-G.kh.at>=w&&!(G.region&&G.region.trip);
const khEnd=K=>K.r>=4?"left":K.c>=3?"shop":K.h>=4?"rook":K.t>=3?"teach":K.h>=K.t?"rook":"shop";
const khSet=(st,fx)=>({inject:G2=>{G2.kh.st=st;G2.kh.at=gameWeek(G2);if(fx)fx(G2);return [];}});
EVENTS.push(
 {id:"kh_ep1",look:"train",bg:"gym",pri:3,when:G=>khDue(G,0,4)&&inCamp(G,"kati"),steps:[khUp(),khNar("最大的沙袋躺在院子中央，小姜站在旁边一脸无辜"),khS("它自己掉的…在我踢了四百下之后",{img:"khing_sad"}),{n:"kati",f:"surprised",t:"四百下？！…我是说，这样很不好！"},{n:"coach",t:"那铁钩用了二十年，这孩子才来一个月，谁来管她好呢"},
  {inject:G2=>[{choice:[
   {t:"由丹师傅亲自带 (进步快 · 但她不爱被管)",fx:khAdd({h:2,r:1,ep:1}),then:[khS("五点？每天五点？…老师你有没有心啊",{img:"khing_angry"}),{n:"coach",t:"有，在左边，有本事踢中它"}]},
   {t:"请卡蒂照看她 (卡蒂疲劳 +6 · 小姜敞开心扉)",fx:G3=>{khAdd({h:1,t:1,ep:1})(G3);G3.F.kati.fatigue=Math.min(100,(G3.F.kati.fatigue||0)+6);add(G3,"kati","bond",1);},then:[{n:"kati",f:"happy",t:"好的！…但是踢腿不许超过两百下哦"},khS("三百"),{n:"kati",f:"pout",t:"两百五十！"}]},
   ...(G2.cash>=2000?[{t:"继续跟普通班上课 (修钩子 ฿2,000 · 她很自在)",fx:G3=>{khAdd({c:2,ep:1})(G3);G3.cash-=2000;},then:[khS("这个班阿姨真多，妮阿姨踢得比我还重",{img:"khing_smile"})]}]:[])]}]}]},
 {id:"kh_ep2",look:"train",bg:"gym",pri:3,when:G=>khDue(G,1,5),steps:[khUp(),khNar("架子上少了六副旧拳套，有人看见小姜每天傍晚拎着大袋子出去"),khNar("一路跟到桥底下，市场里的八个孩子戴着过大的拳套，歪歪扭扭排成一队，小姜站在队伍前面",{bg:"river"}),khS("护手抬高！再高！…啊，经理，我会还的，真的",{img:"khing_sad"}),khS("这些孩子没钱上课，我以前也是隔着墙看的",{img:"khing_sad"}),
  {inject:G2=>[{choice:[
   {t:"还回来，再洗一个月厕所 (拳馆有规矩 · 但她生气)",fx:khAdd({h:1,r:2,ep:1}),then:[khS("…行吧。不过你们的厕所比桥底下还脏，先说一声",{img:"khing_angry"})]},
   ...(G2.cash>=3000?[{t:"那六副拳套送给他们 (−฿3,000 · 她不会忘记)",fx:G3=>{khAdd({t:2,r:-1,ep:1})(G3);G3.cash-=3000;},then:[khS("真的？不骂我？…这样我反而不知道怎么办了",{img:"khing_sad"})]}]:[]),
   ...(G2.cash>=5000?[{t:"邀请孩子们周六来拳馆练 (−฿5,000 · 声望 +1)",fx:G3=>{khAdd({t:3,ep:1})(G3);G3.cash-=5000;G3.rep=(G3.rep||0)+1;},then:[{n:"coach",bg:"gym",t:"这周六八个，下周六二十个…管饭那句我是开玩笑的"},khS("我已经跟他们说了")]}]:[])]}]}]},
 {id:"kh_ep3",look:"train",bg:"gym",pri:3,when:G=>khDue(G,2,5),steps:[khUp(),khNar("拳馆门口贴着新的庙会海报，第三场：小姜·西里猜。馆里没人知道这事"),{n:"coach",t:"谁签了我的名字？我的签名比这好看"},khS("我都练了好几个月了！下周，市场后面的寺庙…你是来看，还是要拦我？",{img:"khing_angry"}),
  {choice:[
   {t:"去给她当助手（真打3回合 · 可能会输）",fx:khAdd({h:3,ep:1}),then:[khNar("庙会之夜，灯泡在擂台上方一闪一闪，烤鱿鱼的香味飘到了红角",{bg:"fair",show:[]}),{n:"coach",t:"臂环绑反了…过来"},khS("紧张？谁紧张了！…师傅你手好凉",{img:"khing_sad"}),{inject:()=>{UI.evThen=step=>khFair(step);return [];}}]},
   {t:"还不行，先练好 (安全 · 但她没面子)",fx:khAdd({h:1,r:2,ep:1}),then:[khS("整个市场都知道我要打了！…行，不打就不打",{img:"khing_angry"})]},
   {t:"你的事，你自己决定 (让她自己想一次)",fx:khAdd({c:1,t:1,r:-1,ep:1}),then:[khS("…从来没人这样跟我说过。让我想想",{img:"khing_sad"}),khNar("最后小姜还是去了庙会，不过是帮妈妈卖东西，还给每一场加油，喊到失声",{bg:"fair",show:[]})]}]}]},
 {id:"kh_rook",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="rook",steps:[khUp(),khNar("从小姜翻墙进来那天算起五个月，今天她从大门走了进来"),khS("经理，我想真正成为这个拳馆的拳手…我也是会好好说话的",{img:"khing_smile"}),{n:"coach",t:"这句话我等了五个月…别告诉别人"},khUp(1),khNar("小姜成为西里猜拳馆的后辈 · 声望 +1",{show:[]}),khSet("rook",G2=>{G2.rep=(G2.rep||0)+1;})]},
 {id:"kh_teach",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="teach",steps:[khUp(),khNar("周六早上，院子里全是上课的孩子。站在队伍前面的不是丹师傅"),khS("护手抬高！再高！…小姜老师看着呢！"),{n:"coach",t:"嗓门比我还大，全馆的人都要聋了"},khNar("小姜成了助理教练 · 学员 +3 · 声望 +1",{show:[]}),khSet("teach",G2=>{G2.stu=Math.min(studentCap(G2),students(G2)+3);G2.rep=(G2.rep||0)+1;})]},
 {id:"kh_shop",look:"train",bg:"market",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="shop",steps:[khUp(),khNar("市场前的新招牌，手写的：小姜刨冰，西里猜拳手半价"),khS("我不是想当冠军，只是想要一个不会赶我走的地方…这个拳馆就没赶我",{img:"khing_smile"}),{inject:G2=>[inCamp(G2,"mali")?{n:"mali",f:"happy",l:"casual",t:"两杯红糖水~ …两杯都是茉莉的"}:{n:"kati",f:"happy",l:"casual",t:"来一杯红糖水！…真的半价吗？"}]},khNar("小姜预付了一年学费，还会每月进拳馆T恤去卖 · +฿12,000",{show:[]}),khSet("shop",G2=>{G2.cash+=12000;})]},
 {id:"kh_left",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="left",steps:[khNar("小姜的柜子空了，只贴着一张纸"),khNar("“我没生气…就一点点。擂台上见，别手下留情 — 小姜”"),{n:"coach",t:"…字还是写得那么丑"},khNar("小姜去了别的拳馆，也许有一天还会再见"),khSet("left")]},
 {id:"kh_after",look:"train",bg:"market",pri:3,when:G=>!!(kh(G)&&G.kh.mid&&(G.mail||[]).some(m=>m.id===G.kh.mid&&m.done&&!m.declined&&!m.expired)),steps:[khUp(),khNar("第二天，小姜在市场门口等着，一只手拿着两杯刨冰"),khS("这杯是你们的…我请客。没下毒，吃吧",{img:"khing_smile"}),khS("下次在真正的擂台上打吧，有裁判，我就没法作弊了",{img:"khing_smile"}),{n:"kati",f:"happy",l:"casual",t:"…也就是说昨天你作弊了？"},khNar("小姜笑得太大声，整排摊贩都回头看 · 声望 +1",{show:[]}),{inject:G2=>{G2.rep=(G2.rep||0)+1;G2.kh.fr=1;return [];}}]});
/* while she is one of ours she is in the yard like everybody else: always moving, usually jumping the queue. v1.91.589: tap her and she answers — what she says follows her story */
const KHY={on:0,off:0,h:42},KH_SAY={0:["看什么，练着呢！","这围墙真好爬","198… 199… 350!"],1:["妮阿姨踢得比我重","借下拳套，会还的","那钩子本来就旧"],2:["师傅签名怎么写","真打一场会怎样呢","我妈送饭来了，吃吗"],3:["今天走的是大门","师傅笑了，看见没","五点，比公鸡还早"],won:["我赢了，听说没","我妈把照片贴柜子上了"],lost:["下次不会输了","四点半，太狠了"],
 rook:["叫我拳手","下一个轮到我！","下一个冠军在这儿"],teach:["护手抬高！再高！","小姜老师看着呢！","谁笑的？跑十圈！"]};
{const _w=ctWord;ctWord=function(id){if(id!=="kh")return _w.apply(this,arguments);const K=kh(G)||{},L=K.st==="in"?[...(K.won===1?KH_SAY.won:K.won===0?KH_SAY.lost:[]),...(KH_SAY[Math.min(3,K.ep||0)]||KH_SAY[0])]:KH_SAY[K.st]||KH_SAY[0];return L[CT.n++%L.length];};}
{const _y=campYard;campYard=function(ctx,g,t,S,P,L){try{if(g&&!L.area&&khIn(g)){(L.extra=L.extra||[]).push({y:164,f:()=>{const hop=ctHop("kh",t),on=CT.id==="kh"&&ctOn(t);if(on){if(!KHY.on)KHY.on=t;}else if(KHY.on){KHY.off+=t-KHY.on;KHY.on=0;}
   const T=(KHY.on||t)-KHY.off,u=(T/5200)%2,q=u<1?u:2-u,x=150+q*44,mv=Math.floor(T/2600)%3!==2;if(CT.pos&&ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu")CT.pos.kh=[x,124];
   caShadow(ctx,S,x-2,164,14);ctx.imageSmoothingEnabled=true;drawFrame(ctx,sheetFor(khF),on?(hop?ROW.win:ROW.idle):mv?ROW.walk:ROW.knee,Math.floor(t/(mv?130:190))%4,x*S,(164-hop)*S,KHY.h*S,!on&&u>=1);}});}}catch(e){}return _y.apply(this,arguments);};}
