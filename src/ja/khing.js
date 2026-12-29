/* ================= v1.91.567 (Man, 28 Dec 2026): "students with a story and decisions — sometimes we take in a troublemaker, and she may turn into a good fighter one day; try the whole loop here" =================
   One student, the whole loop: Khing, 18, three jobs in, three jobs out. A letter asks for her (never a card on the home picture); take her or not, with what it costs in sight.
   Then three light episodes about five weeks apart, one decision each, and four ways it can end: a junior fighter of ours, the assistant teacher, the regular who opens a shop — or she
   leaves (or was never let in) and one day stands in the other corner. Her sprite is an existing one dyed ginger; no number of a bout is touched. State: G.kh. */
const KH_N="キン",KH_ID="npc_khing",khF={id:KH_ID,sprite:"khing"}; /* v1.91.587: her own art (Man, 28 Dec) — four portraits and a sheet, instead of a dyed npc1 */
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
      addMail(G,{kind:"camp",ev:"kh",from:"ケーオおばさん（学校前のカレー屋）",title:"娘をお願いします（最後まで読んでください）",body:"娘のキンは18歳、学校を出たばかりです。仕事は三つ経験して、三つとも辞めました。最後の職場では言い合いの末、お客さんを泣かせました（警察官でした）。一か月以上続いたのは、柵ごしにそちらの練習をのぞくことだけです。月謝は必ず期日に払います。娘のほうは…保証できません",exp:G.week+6});}return;}
  if(K.st==="mail"&&now-K.at>7){K.st="no";K.at=now;}
  if((K.st==="no"||K.st==="left")&&!K.np&&now-K.at>=(K.st==="no"?14:7))khRival(G);
  if(K.st==="shop"&&now-K.at>=4){K.at=now;K.sp=(K.sp||0)+1;G.cash+=1500;G.log=G.log||[];G.log.push("キンがかき氷屋で売るジムのシャツを注文 +฿1,500");}
  if(K.st==="rook"&&!K.rk&&typeof rkOn==="function"&&rkOn(G)&&typeof rkNew==="function"){try{const k=rkNew(G,Math.min(7,3+Math.floor((now-K.at)/20)),"walk"),f=G.F[k.id];f.name=f.full=KH_N;f.sprite="khing";k.loy=85;k.kh=1;K.rk=k.id;}catch(e){}}}
{const _m=mailWeekly;mailWeekly=function(g){const r=_m.apply(this,arguments);try{khWeekly(g);}catch(e){console.warn("khing",e);}return r;};
 const _a=campMailAct;campMailAct=function(m){if(m.ev!=="kh"||m.done||m.expired)return _a.apply(this,arguments);return `<div class="khm"><canvas width="96" height="96" data-khing="1"></canvas><button class="btn khb" data-act="khans" data-id="${m.id}" data-v="yes"><b>${"受け入れる"}</b><small>${"生徒2人がクラス替えを希望 · でも闘志は抜群"}</small></button><button class="btn khb" data-act="khans" data-id="${m.id}" data-v="no"><b>${"受けない"}</b><small>${"クラスは今までどおり平和"}</small></button></div>`;};
 const _c=mountCanvases;mountCanvases=function(){const r=_c.apply(this,arguments);document.querySelectorAll("canvas[data-khing]").forEach(cv=>{if(cv._k)return;cv._k=1;const x=cv.getContext("2d");const go=()=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(khF),ROW.idle,Math.floor(performance.now()/260)%4,cv.width/2,cv.height*.95,cv.height*.95,false);requestAnimationFrame(go);};go();});return r;};}
ACT.khans=d=>{const m=(G.mail||[]).find(x=>x.id===d.id);if(!m||m.done||!G.kh)return;m.done=true;const now=gameWeek(G);if(d.v==="no"){m.res="キンは受け入れませんでした";G.kh.st="no";G.kh.at=now;save();toast("返事を出しました");render();return;}
  m.res="キンがジムに入りました";G.kh.st="in";G.kh.at=now;G.kh.on=now;G.stu=Math.max(0,students(G)-2);UI.modal=null;save();
  playScene([khUp(),khNar("朝七時。門は開いているのに、誰かがジムの柵を乗り越えてきた"),khS("門、開いてたの？…まあいいや。あたしはキン。チャンピオンになりに来た"),{n:"coach",t:"何がチャンピオンだ、準備運動もまだだろう"},khS("準備運動ならしたよ。柵を登ったから"),khNar("その午後、二人がクラス替えを希望した。でもクルー・デーンが今月初めて笑った · 生徒 −2",{show:[]})],()=>{AU.startMusic("hub");render();},{bg:"gym",look:"train"});};
/* ---------- the other corner ---------- */
function khRival(G){const K=G.kh,L=roster(G);if(!L.length||G.F[KH_ID])return;const me=L.slice().sort((a,b)=>ovr(b.a)-ovr(a.a))[Math.min(1,L.length-1)],rng=mulberry32((G.seed||1)*31+gameWeek(G)),f=baseFighter(KH_ID,mkNPC(KH_ID,KH_N,me.div,Math.max(5,Math.min(17,Math.round(ovr(me.a)-1))),rng,3));
  f.sprite="khing";f.met=true;f.gymName="ペッラーンナージム";f.lvl=Math.max(1,(me.lvl||1)-1);G.F[KH_ID]=f;if(G.rank&&G.rank[f.div]&&!G.rank[f.div][KH_ID])G.rank[f.div][KH_ID]={pts:0,w:0,l:0,d:0};K.np=1;
  const m=addMail(G,{kind:"quest",q:"challenge",npc:KH_ID,from:KH_N+" · ペットラーンナージム",title:K.st==="no"?"あたしのこと、覚えてる？":"前のジムへ",body:K.st==="no"?"母さんの手紙で頼んだのに断られた、あの子だよ。怒ってない、むしろ感謝してる。じゃなきゃここまで頑張れなかった。市場の裏で会おう。一番強い人を連れてきて":"あの一か月のトイレ掃除で、足がすごく強くなったんだよ、知ってた？どこまで来たか見せたい。市場の裏で待ってる。手加減はなし。したら分かるから",pay:6000,exp:G.week+6});K.mid=m.id;}
/* ---------- the three episodes and how it ends ---------- */
/* v1.91.589 (Man said yes, 29 Dec): the temple-fair bout is fought for real, three rounds with the manager in her corner. Two people who exist for this bout only; nothing of the camp's record,
   money or rating is touched, and win or lose she goes on the same way — only the scene after it differs. How well she trained before (K.h) makes her a little stronger. */
TIER.khfair={name:"市場裏の縁日マッチ",win:0,lose:0,rep:0,off:1};TIER_BG.khfair="bg_fair_fest.webp";
const KH_ME="q_kh_me",KH_OP="q_kh_op";
function khMake(id,name,sprite,sty,t,tilt,seed,sk,full){const rng=mulberry32(seed),a={};for(const [k] of ATTRS)a[k]=clamp(t+(tilt[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
  const f=baseFighter(id,{name,full:full||name,div:"X",camp:"quest",color:id===KH_ME?"#e0a02c":"#5a8ad8",potential:t+2,a});Object.assign(f,{sprite,fstyle:sty,rgLocal:1,nlsk:[sk],lvl:3,fatigue:0,morale:75});G.F[id]=f;return f;}
function khBout(G){const K=G.kh,sd=((G.seed||1)^0x5b17)+gameWeek(G)*17;khMake(KH_ME,KH_N,"khing","pressure",9+Math.min(3,Math.max(0,(K.h||0)-3))*.25,{kick:1.6,stamina:.8,guard:-1},sd,{id:"kh_400",name:"四百本蹴り",k:"atk",w:"kick",r:1});khMake(KH_OP,"ルークチン","npc7","pressure",9,{punch:1.2,dur:.8,kick:-1},sd+5,{id:"kh_ball",name:"はずむ肉だんごパンチ",k:"atk",w:"punch",r:1},"ルークチン（ウアンおばさんの店）");syncFighterAges(G);}
function khFair(step){khBout(G);const end=()=>{const F=LASTF,w=F&&F.result&&F.result.win;delete G.F[KH_ME];delete G.F[KH_OP];G.kh.won=w==="A"?1:0;save();
    playScene(w==="A"?[khNar("レフェリーがキンの片手を上げた。もう片方は自分で上げた",{show:[]}),khS("見た！？見たよね！？誰かうちの母さんに電話して！",{img:"khing_smile"}),{n:"coach",t:"電話はいらん。お前の母さんなら一ラウンド目からリングにしがみついとる"},khNar("ケーオおばさんはおたまを持ったまま、泣きながら叫んでいる",{show:[]})]
      :w==="D"?[khNar("レフェリーが二人の手を同時に上げた。キンは自分の手を長いこと見ていた",{show:[]}),khS("引き分け…つまり半分は勝ったってこと。残り半分は次ね",{img:"khing_smile"}),{n:"coach",t:"明日の五時、残りの半分を取りに来い"}]
      :[khNar("キンは負けた。生まれて初めて、黙ってリングを降りた",{show:[]}),khS("…先生、明日は朝五時だよね",{img:"khing_sad"}),{n:"coach",t:"四時半だ"},khNar("ケーオおばさんが何も言わずカレーご飯の包みを渡した。目玉焼きが二つ入っている",{show:[]})],step,{bg:"fair",look:"train"});};
  openFight2({id:"bkhfair"+gameWeek(G),a:KH_ME,b:KH_OP,week:G.week,tier:"khfair",rounds:3,ev:1,khf:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}/* straight into the ring: nothing on the page before it is about her */
const khDue=(G,ep,w)=>khIn(G)&&G.kh.st==="in"&&G.kh.ep===ep&&gameWeek(G)-G.kh.at>=w&&!(G.region&&G.region.trip);
const khEnd=K=>K.r>=4?"left":K.c>=3?"shop":K.h>=4?"rook":K.t>=3?"teach":K.h>=K.t?"rook":"shop";
const khSet=(st,fx)=>({inject:G2=>{G2.kh.st=st;G2.kh.at=gameWeek(G2);if(fx)fx(G2);return [];}});
EVENTS.push(
 {id:"kh_ep1",look:"train",bg:"gym",pri:3,when:G=>khDue(G,0,4)&&inCamp(G,"kati"),steps:[khUp(),khNar("一番大きなサンドバッグが庭の真ん中に転がっている。横でキンが知らん顔"),khS("勝手に落ちたんだよ…あたしが四百回蹴ったあとに",{img:"khing_sad"}),{n:"kati",f:"surprised",t:"四百回も！？…じゃなくて、いけませんよ！"},{n:"coach",t:"あの鉄のフックは二十年もった。この子は来てたった一か月。さて、誰が面倒を見る？"},
  {inject:G2=>[{choice:[
   {t:"クルー・デーンが直々に (上達は早い · でも命令は嫌い)",fx:khAdd({h:2,r:1,ep:1}),then:[khS("五時？毎日五時？…先生、心ってもんある？",{img:"khing_angry"}),{n:"coach",t:"あるさ、左側にな。当ててみろ"}]},
   {t:"カティに頼む (カティの疲労 +6 · キンが心を開く)",fx:G3=>{khAdd({h:1,t:1,ep:1})(G3);G3.F.kati.fatigue=Math.min(100,(G3.F.kati.fatigue||0)+6);add(G3,"kati","bond",1);},then:[{n:"kati",f:"happy",t:"はい！…でも蹴りは二百回までですよ"},khS("三百"),{n:"kati",f:"pout",t:"二百五十！"}]},
   ...(G2.cash>=2000?[{t:"一般クラスで続ける (フック修理 ฿2,000 · 本人は気楽)",fx:G3=>{khAdd({c:2,ep:1})(G3);G3.cash-=2000;},then:[khS("このクラス、おばちゃんが多いね。ニットおばさんの蹴り、あたしより強い",{img:"khing_smile"})]}]:[])]}]}]},
 {id:"kh_ep2",look:"train",bg:"gym",pri:3,when:G=>khDue(G,1,5),steps:[khUp(),khNar("棚から古いグローブが六組消えた。毎晩、大きな袋をさげて出ていくキンを見た人がいる"),khNar("橋の下までついて行くと、大きすぎるグローブの子どもが八人、曲がった列で並んでいた。前に立つのはキン",{bg:"river"}),khS("ガード高く！もっと高く！…あ、マネージャー。返すつもりだったんだって、ほんとに",{img:"khing_sad"}),khS("この子たち、月謝が払えないんだ。あたしも昔は柵の外から見てた",{img:"khing_sad"}),
  {inject:G2=>[{choice:[
   {t:"返して、一か月トイレ掃除 (規律は守られる · でも怒る)",fx:khAdd({h:1,r:2,ep:1}),then:[khS("…いいよ。でもここのトイレ、橋の下より汚いからね。言っとくけど",{img:"khing_angry"})]},
   ...(G2.cash>=3000?[{t:"グローブ六組はあげる (−฿3,000 · 彼女は忘れない)",fx:G3=>{khAdd({t:2,r:-1,ep:1})(G3);G3.cash-=3000;},then:[khS("マジで？怒らないの？…そういうの、どうしていいか分かんない",{img:"khing_sad"})]}]:[]),
   ...(G2.cash>=5000?[{t:"子どもたちを土曜の練習に招く (−฿5,000 · 評判 +1)",fx:G3=>{khAdd({t:3,ep:1})(G3);G3.cash-=5000;G3.rep=(G3.rep||0)+1;},then:[{n:"coach",bg:"gym",t:"今週の土曜は八人、来週は二十人…飯をおごるってのは冗談だぞ"},khS("あいつらにはもう言ってあるから")]}]:[])]}]}]},
 {id:"kh_ep3",look:"train",bg:"gym",pri:3,when:G=>khDue(G,2,5),steps:[khUp(),khNar("ジムの前に縁日の新しいポスター。第三試合：キン・シリチャイ。ジムの誰も知らなかった"),{n:"coach",t:"誰がわしの名前でサインした？わしのサインはもっときれいだぞ"},khS("もう何か月も練習したんだよ！来週、市場の奥のお寺で…見に来る？それとも止める？",{img:"khing_angry"}),
  {choice:[
   {t:"セコンドにつく（本当の3ラウンド・負けるかも）",fx:khAdd({h:3,ep:1}),then:[khNar("縁日の夜。リングの上で電球がちらつき、焼きイカのにおいが赤コーナーまで届く",{bg:"fair",show:[]}),{n:"coach",t:"腕のプラジアットが裏返しだ…こっち来い"},khS("緊張？誰が！…先生の手、冷たいよ",{img:"khing_sad"}),{inject:()=>{UI.evThen=step=>khFair(step);return [];}}]},
   {t:"まだ早い。まず準備を (安全 · でも面目を失う)",fx:khAdd({h:1,r:2,ep:1}),then:[khS("市場じゅうがあたしの試合を知ってるんだよ！…わかった、出ないよ、出なきゃいいんでしょ",{img:"khing_angry"})]},
   {t:"自分のことは自分で決めな (一度自分で考えさせる)",fx:khAdd({c:1,t:1,r:-1,ep:1}),then:[khS("…そんなこと言われたの、初めて。ちょっと考えさせて",{img:"khing_sad"}),khNar("結局キンは縁日に行った。でもお母さんの店の手伝いで。全試合を応援して声をからした",{bg:"fair",show:[]})]}]}]},
 {id:"kh_rook",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="rook",steps:[khUp(),khNar("柵を乗り越えてきた日から五か月。今日のキンは、門から入ってきた"),khS("マネージャー、あたしを正式にこのジムの選手にして…ちゃんと頼むことだってできるんだから",{img:"khing_smile"}),{n:"coach",t:"その言葉を五か月待ってた…誰にも言うなよ"},khUp(1),khNar("キンがシリチャイジムの後輩になりました · 評判 +1",{show:[]}),khSet("rook",G2=>{G2.rep=(G2.rep||0)+1;})]},
 {id:"kh_teach",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="teach",steps:[khUp(),khNar("土曜の朝、庭は子どもでいっぱい。列の前に立っているのはクルー・デーンじゃない"),khS("ガード高く！もっと高く！…キン先生が見てるぞ！"),{n:"coach",t:"わしより声がでかい。ジムじゅうの耳がやられるぞ"},khNar("キンがアシスタントコーチになりました · 生徒 +3 · 評判 +1",{show:[]}),khSet("teach",G2=>{G2.stu=Math.min(studentCap(G2),students(G2)+3);G2.rep=(G2.rep||0)+1;})]},
 {id:"kh_shop",look:"train",bg:"market",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="shop",steps:[khUp(),khNar("市場の前に手書きの新しい看板：キンのかき氷、シリチャイの選手は半額"),khS("チャンピオンになりたかったわけじゃない。追い出されない場所がほしかっただけ…このジムは追い出さなかった",{img:"khing_smile"}),{inject:G2=>[inCamp(G2,"mali")?{n:"mali",f:"happy",l:"casual",t:"赤シロップ二つください〜 …二つともマリのです"}:{n:"kati",f:"happy",l:"casual",t:"赤シロップを一つ！…本当に半額ですか？"}]},khNar("キンは一年分の月謝を前払い。毎月ジムのシャツも仕入れて売ってくれる · +฿12,000",{show:[]}),khSet("shop",G2=>{G2.cash+=12000;})]},
 {id:"kh_left",look:"train",bg:"gym",pri:4,when:G=>khDue(G,3,5)&&khEnd(G.kh)==="left",steps:[khNar("キンのロッカーは空っぽ。紙が一枚貼ってあるだけ"),khNar("「怒ってない…ちょっとだけ怒ってる。リングで会おう。手加減なしで — キン」"),{n:"coach",t:"…字の汚さは相変わらずだな"},khNar("キンは別のジムへ行きました。いつかまた会えるかも"),khSet("left")]},
 {id:"kh_after",look:"train",bg:"market",pri:3,when:G=>!!(kh(G)&&G.kh.mid&&(G.mail||[]).some(m=>m.id===G.kh.mid&&m.done&&!m.declined&&!m.expired)),steps:[khUp(),khNar("翌日、キンが市場の前で待っていた。片手にかき氷を二つ持って"),khS("これ、あんたたちの分…おごり。毒なんて入ってないって。食べなよ",{img:"khing_smile"}),khS("次はちゃんとリングでやろう。レフェリーつきで。そしたらズルできないから",{img:"khing_smile"}),{n:"kati",f:"happy",l:"casual",t:"…ってことは、昨日はズルしたんですか？"},khNar("キンの大笑いに、屋台の列がいっせいに振り向いた · 評判 +1",{show:[]}),{inject:G2=>{G2.rep=(G2.rep||0)+1;G2.kh.fr=1;return [];}}]});
/* while she is one of ours she is in the yard like everybody else: always moving, usually jumping the queue. v1.91.589: tap her and she answers — what she says follows her story */
const KHY={on:0,off:0,h:42},KH_SAY={0:["何見てんの、練習中！","この塀、登りやすいね","198… 199… 350!"],1:["ニットおばさんの蹴り、強い","グローブ借りる、返すから","あのフックは古かったの"],2:["先生のサインってどう書く？","本物の試合ってどんな？","母さんの弁当、食べる？"],3:["今日は門から来たよ","先生が笑った、見た？","五時。ニワトリより先"],won:["勝ったんだけど、聞いた？","母さんが写真貼ってた"],lost:["次は負けないから","四時半とか鬼だよ"],
 rook:["選手って呼んでよ","次、あたしの番！","次の王者はここ"],teach:["ガード高く！もっと！","キン先生が見てるぞ！","笑ったの誰？十周！"]};
{const _w=ctWord;ctWord=function(id){if(id!=="kh")return _w.apply(this,arguments);const K=kh(G)||{},L=K.st==="in"?[...(K.won===1?KH_SAY.won:K.won===0?KH_SAY.lost:[]),...(KH_SAY[Math.min(3,K.ep||0)]||KH_SAY[0])]:KH_SAY[K.st]||KH_SAY[0];return L[CT.n++%L.length];};}
{const _y=campYard;campYard=function(ctx,g,t,S,P,L){try{if(g&&!L.area&&khIn(g)){(L.extra=L.extra||[]).push({y:164,f:()=>{const hop=ctHop("kh",t),on=CT.id==="kh"&&ctOn(t);if(on){if(!KHY.on)KHY.on=t;}else if(KHY.on){KHY.off+=t-KHY.on;KHY.on=0;}
   const T=(KHY.on||t)-KHY.off,u=(T/5200)%2,q=u<1?u:2-u,x=150+q*44,mv=Math.floor(T/2600)%3!==2;if(CT.pos&&ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu")CT.pos.kh=[x,124];
   caShadow(ctx,S,x-2,164,14);ctx.imageSmoothingEnabled=true;drawFrame(ctx,sheetFor(khF),on?(hop?ROW.win:ROW.idle):mv?ROW.walk:ROW.knee,Math.floor(t/(mv?130:190))%4,x*S,(164-hop)*S,KHY.h*S,!on&&u>=1);}});}}catch(e){}return _y.apply(this,arguments);};}
