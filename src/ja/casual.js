/* v1.91.361 (Man, 8 Dec): Quick Mode — pick one of the five girls and take her to the provincial title in one year, then it ends.
   The other four become rivals (two of them, drawn at random, in her division). Its own save (slot "c"), apart from the three Story Mode slots.
   Story Mode events are switched off here (pendingEvents in ui.js lets only e.casual through); this file adds the few scenes Casual needs. */
const CASUAL_IDS=["kati","mali","rin","ploy","fah","pailin","prod_B"];
/* v1.91.366 (Man): every fighter trains at her own camp — some poor, some rich. In a one-year run the camp only sets the start:
   cash, debt and one small edge. v1.91.412 (Man): she signs a one-year contract with Red Line Gym, run by your friend Chomphu, who pulls you in as manager; her home camp is where she comes from and what she fights for. */
const QGYM="レッドラインジム";
const QP_CAMP={kati:{n:"シリチャイジム",at:"チェンマイ",w:0,cash:40000,debt:30000,edge:"闘志 +1.5",fx:f=>{f.a.comp+=1.5;}},
 mali:{n:"ドーンサックの海辺のジム",at:"スラーターニー",w:0,cash:35000,debt:0,edge:"スタミナ +1.5",fx:f=>{f.a.stamina+=1.5;}},
 fah:{n:"ピン川沿いの長屋のジム",at:"チェンマイ",w:1,cash:70000,debt:0,edge:"パワー +1",fx:f=>{f.a.power+=1;}},
 ploy:{n:"学校の体育館のジム",at:"コラート",w:1,cash:70000,debt:0,edge:"タフネス +1",fx:f=>{f.a.dur+=1;}},
 rin:{n:"町なかのジム",at:"バンコク",w:2,cash:110000,debt:0,edge:"機転 +1",fx:f=>{f.a.iq+=1;}},
 prod_B:{n:"黄金虎ジム",at:"チェンマイ",w:3,cash:160000,debt:0,edge:"レベル2から開始",fx:f=>{f.lvl=2;}},
 pailin:{n:"ベクタージム",at:"バンコク",w:4,cash:220000,debt:0,edge:"スピード +1 · 士気は低めで開始",fx:f=>{f.a.speed+=1;f.morale=60;}}};
const QP_WEALTH=["貧しいジム","中くらい","やや裕福","裕福なジム","いちばん裕福"];
const qpName=id=>(typeof CANON!=="undefined"&&CANON[id]&&CANON[id]["name"])||{pailin:"パイリン",prod_B:"バイヨック"}[id]||id;
/* Pailin and Baiyok only join later in Story Mode — make them here for a Quick run */
function casEnsure(G){if(!G.F.pailin&&typeof VECTOR_SPEC!=="undefined"){const f=G.F.pailin=baseFighter("pailin",VECTOR_SPEC.pailin);f.name="パイリン";f.full="パイリン";f.sprite="pailin";f.met=true;}
  if(!G.F.prod_B&&typeof makeProdigy==="function"){G.prodigy=G.prodigy||{};delete G.prodigy.B;const f=makeProdigy(G,"B","fah");f.sprite="baiyok";f.full="バイヨック・黄金虎";}
  syncFighterAges(G);return G;}
const CASUAL_SLOT="c";
const CASUAL_BLURB={kati:"パンチが速く、足も速い。闘志は決して引かない",mali:"美しいキックに、いいフットワーク。スタミナが切れない",rin:"作戦を立てて打ち返す。ガードが固い",ploy:"膝が重く、首相撲が得意。どんなパンチにも耐える",fah:"激しいヒジに重いパンチ。痛いほど強くなる",pailin:"すべての武器が使えて、カウンターが正確。プロイの姉",prod_B:"リズムを正確に数えてカウンター。機械のように冷静"}; /* v1.91.364: matched to their real stats */
const casualOn=G=>!!(G&&G.casual);
const casualSave=()=>{try{return loadSlot(CASUAL_SLOT);}catch(e){return null;}};
function casScale(f,target){const o=ovr(f.a);if(!o)return;const k=target/o;for(const [a] of ATTRS)f.a[a]=clamp(f.a[a]*k,1,20);}
/* v1.91.384: the fight engine favours fast punch/kick styles at this level (bot sims: Kati 69%, Rin 79% vs their local field, Ploy 20%, Fah 24%, Golden Tiger 43%).
   In Quick Mode every pick should start with a fair chance (~60–67%), so the clinch/elbow fighters get a head start. Story Mode is untouched. */
const QP_START={ploy:2.7,fah:1.5,prod_B:2,pailin:2.25};
/* v1.91.401: active play time of a Quick run — counts only while the page is visible and the player touched it in the last 90 s */
let qLastIn=Date.now();if(typeof document!=="undefined"){["pointerdown","keydown"].forEach(t=>document.addEventListener(t,()=>{qLastIn=Date.now();},{passive:true,capture:true}));
  setInterval(()=>{try{if(typeof G!=="undefined"&&G&&G.casual&&!G.ended&&document.visibilityState==="visible"&&Date.now()-qLastIn<90000)G.casual.ms=(G.casual.ms||0)+15000;}catch(e){}},15000);}
function casualSetup(G,pick){try{window.MTM_STATS&&MTM_STATS.track("quick_start",{girl:pick});}catch(e){}casEnsure(G);const rng=mulberry32((G.seed^0x5bd1e995)>>>0),me=G.F[pick],div=me.div,others=CASUAL_IDS.filter(id=>id!==pick);
  for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  const same=others.slice(0,2),away=others.slice(2),C=QP_CAMP[pick]||QP_CAMP.kati;
  /* the one you train starts where Kati starts: level 1, the same strength, her own style */
  me.camp="player";me.met=true;me.lvl=1;delete me.aura;me.lab=false;me.indie=false;casScale(me,8.4);C.fx(me);{const bo=QP_START[pick]||0;if(bo)for(const k in me.a)me.a[k]+=bo;}me.potential=19;me.wage=1500;me.bond=Math.max(me.bond||0,12);me.trust=Math.max(me.trust||0,10);
  /* two rivals in her division: one ahead of her, one about level · the other two fight in the other division */
  const prof=[[5,11.6,17],[3,9.8,16]];
  same.forEach((id,i)=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div;f.met=true;f.lvl=prof[i][0];casScale(f,prof[i][1]);f.potential=prof[i][2];f.wage=0;});
  away.forEach(id=>{const f=G.F[id];f.camp="rival";f.gymName=QP_CAMP[id].n;f.div=div==="A"?"B":"A";f.met=true;f.lvl=2;casScale(f,9.4);f.potential=15.5;f.wage=0;});
  for(const id of CASUAL_IDS){for(const d of ["A","B"])if(G.rank[d])delete G.rank[d][id];const f=G.F[id];G.rank[f.div]=G.rank[f.div]||{};G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
  G.casual={pick,rivals:same,at:Date.now(),camp:C.n,campAt:C.at};qLegacyApply(G,me);G.cash=C.cash;G.debt=C.debt;G.gt=0;G.ob=0;G.seen.prologue=true;G.seen.spot=true;
  return G;}

/* ---- scenes ---- */
const CAS_INTRO={pailin:"ベクターでは何でも数字で測ります。今年はラボのスマートウォッチの代わりに、父の時計で練習します。人の手で育てた選手がどこまで行けるのか、知りたいんです。よろしくお願いします",prod_B:"目標はもうノートに書いた。新しいマネージャー一人、一年、ベルト一本…よろしく",kati:"わたしが育ったシリチャイジムは、まだ終わってません。今年ここで練習するのは、それを証明するためです。よろしくお願いします、マネージャー！",
 mali:"マリはチャイヤーの海辺のジムから来ました。北へ来たのは、人生でいちばん遠くです〜。今年は賞金をおばあちゃんの治療費にしたいんです。ベルト、一本お願いします！",
 rin:"今年優勝できる確率は31%と見積もっています…高くはありません。でも、マネージャーが手伝ってくれれば、この数字は動くはずです",
 ploy:"父が体育の先生をしてる学校の体育館で育ったんだ。子どもの頃から、父がずっと時間を計ってくれた。今年は全部の試合に車で見に来るって。一度くらい、私が勝った時に時計を止めさせてあげたい",
 fah:"ファーのジムは、おばあちゃんちの隣の長屋なの。ちょっと小さいけど…いいの！今年はチェンマイ中に、うちのジムの名前を覚えさせてやるんだから！"};
const CAS_MID={pailin:"半年たちました。ラボから毎朝グラフが届きます。時々、こっそり閉じるようになりました",prod_B:"半分来た。練習で打ったパンチを数えてる。一万二千三百十発",kati:"半分まで来ましたね。足はまだ大丈夫です。心は、もっと大丈夫です！",
 mali:"もう半年ですか〜。今までのファイトマネー、マリは全部おばあちゃんに送りましたよ",
 rin:"計画より二週間遅れています…でも、私の31%も上がりました。引き分けということにしましょう",
 ploy:"半分来たね。父さん、私の練習タイムを毎日、十五歳の時と同じノートに書いてるんだ…こっそり見たこと、父さんには内緒だよ",
 fah:"もう半年！おばあちゃん、試合のたびに電話で結果を聞いてくるの。後半は、「負けた」なんて二度と聞かせないんだから！"};
const CAS_WIN={pailin:"このベルトは、ラボのどの数字も予測していませんでした…信じてくれて、ありがとうございます",prod_B:"県王者、一本…今すぐ描きたい。でも、手が震えすぎてる",kati:"本当に一年で…わたしとマネージャー、やりました！",
 mali:"お母さん〜、マリ、ベルト取りました！賞金の半分は家に送って、残りの半分でジムのみんなにカノムクロックをごちそうします〜",
 rin:"今年の記録は、一冊まるごと取っておきます…最初のページには「マネージャー」と書いてあります",
 ploy:"一年で私を王者にするなんて、マネージャー、ただ者じゃないね",
 fah:"言ったでしょ、ファーがいちばん強いって！…マネージャーのおかげでも、あるけどね。ちょっとだけ"};
const CAS_LOSE={pailin:"今年は届きませんでした。でも、隣に誰かがいる練習がどれほど違うものか、わかりました",prod_B:"目標には届かなかった。今年のノートで、もう一度やり直す…来年も、あなたにいてほしい",kati:"今年はわたしたちの年じゃありませんでした。でも、やめません。来年、もう一回です！",
 mali:"残念です〜。でも今年、マリはすっごく楽しかったです。マネージャー、ありがとうございました",
 rin:"今年のデータはそろいました。来年があるなら、どこを直せばいいのか、もうわかっています",
 ploy:"負けは負け…でも、ここで練習したことは後悔してない",
 fah:"ファー、泣いてないから！…目にゴミが入っただけ。来年は絶対にやり返すんだから！"};
const casPick=G=>G.casual.pick,casName=(G,id)=>(G.F[id]||{}).name||"";
const qcHome=G=>{const p=casPick(G);return p==="kati"?"gymdusk":QC_BG[p]||"gym";};
/* v1.91.412 (Man): she trains at Chomphu's Red Line Gym; the room gets nicer at 5 and 12 upgrades (painted art for now, pixel room later) */
const qGymLv=G=>{const t=typeof qfTotal==="function"?qfTotal(G):0;return t>=12?3:t>=5?2:1;};
const qcKey=G=>"qgym"+qGymLv(G);
if(typeof BGIMG!=="undefined")Object.assign(BGIMG,{qgym1:"bg_qgym_1.webp",qgym2:"bg_qgym_2.webp",qgym3:"bg_qgym_3.webp",qroom1:"qgym/bg_qgym_room.webp",qroom2:"qgym/bg_qgym_room_2.webp",qroom3:"qgym/bg_qgym_room_3.webp",qroom1n:"qgym/bg_qgym_room_night.webp",qroom2n:"qgym/bg_qgym_room_2_night.webp",qroom3n:"qgym/bg_qgym_room_3_night.webp"}); /* (Man: "the pixel room is too contrasty behind the portraits"): scenes use the soft painted gym, the gym tab keeps the pixel room */ /* v1.91.413: pixel room (Codex), same scale as the Sirichai gym */
/* v1.91.413 (Man: "a gym picture like the camp, pixel people walking around, equipment upgrades with it"): the room is 640×360 art pixels;
   each upgrade level adds its own piece at the spot from Codex's manifest [file, w, h, x, y, anchor]. Bags come with the training gear. */
/* v1.91.413b (Man: "the things in the room look messy"): laid out in three depth rows so nothing piles up —
   back wall (shelf, kitchen, TV), middle (ring under the bags), front corners (conditioning left, recovery and sauna right); front pieces sit over the people */
const QRA={gear:[[140,110],[140,130],[150,130],[160,140],[170,150]].map(([w,h],i)=>[`gear_${i+1}`,w,h,88,262,"b"]),
 lights:[[640,40],[640,44],[640,48]].map(([w,h],i)=>[`lights_${i+1}`,w,h,0,4,"tl"]),
 hill:[[120,80],[140,100],[150,110]].map(([w,h],i)=>[`hill_${i+1}`,w,h,78,354,"b"]),
 sauna:[[70,110],[80,120]].map(([w,h],i)=>[`sauna_${i+1}`,w,h,600,356,"b"]),
 recovery:[[110,70],[120,80],[130,100],[140,110]].map(([w,h],i)=>[`recovery_${i+1}`,w,h,476,356,"b"]),
 kitchen:[[100,90],[110,100]].map(([w,h],i)=>[`kitchen_${i+1}`,w,h,222,260,"b"]),
 video:[[70,50,548,258],[90,60,88,108],[110,70,88,108]].map(([w,h,x,y],i)=>[`video_${i+1}`,w,h,x,y,"b"]),
 ring:[[220,70],[240,110],[260,130]].map(([w,h],i)=>[`ring_${i+1}`,w,h,512,300,"b"])};
const QRA_BAGS=[[["bag_1",330]],[["bag_1",300],["bag_2",360]],[["bag_3",300],["bag_3",360]],[["bag_4",330]],[["bag_5",280],["bag_5",330],["bag_5",380]]],QRA_BAG_Y=136; /* (Man: "how do you punch a bag hanging up there?") bags hang to chest height on a chain from the beam, over open floor */
const QRA_ORDER=["lights","video","gear","kitchen","ring","sauna","hill","recovery"]; /* back to front */
/* v1.91.413c (Man: "Codex's pixel art is clean, why does it look messy in the game?"): the pieces are now cut from Codex's full-size originals and drawn smooth-scaled; this is where each one sits inside its manifest box [boxW, boxH, x0, y0, x1, y1] */
const QRA_BOX={"gear_1":[140,110,10,0,128,110],"gear_2":[140,130,6,0,134,130],"gear_3":[150,130,28,0,122,130],"gear_4":[160,140,4,0,154,140],"gear_5":[170,150,22,0,146,150],"bag_1":[50,130,6,0,42,128],"bag_2":[50,130,6,0,42,128],"bag_3":[50,130,6,0,42,128],"bag_4":[50,130,2,0,46,88],"bag_5":[50,130,6,0,44,128],"hill_1":[120,80,2,24,118,80],"hill_2":[140,100,22,0,118,100],"hill_3":[150,110,2,26,148,110],"recovery_1":[110,70,2,30,108,70],"recovery_2":[120,80,14,0,104,80],"recovery_3":[130,100,2,42,128,100],"recovery_4":[140,110,2,54,138,110],"kitchen_1":[100,90,2,34,98,90],"kitchen_2":[110,100,2,26,108,100],"sauna_1":[70,110,2,0,68,110],"sauna_2":[80,120,2,2,78,120],"video_1":[70,50,18,0,50,50],"video_2":[90,60,2,2,88,60],"video_3":[110,70,2,22,108,70],"ring_1":[220,70,2,20,218,70],"ring_2":[240,110,2,2,238,110],"ring_3":[260,130,2,8,258,130]};
function qNight(){const h=new Date().getHours();return h>=18||h<6;}
function qRoomArt(f){const F=G.fac||{},pc=(x,W)=>(x/W*100).toFixed(2)+"%";
  const piece=([n,w,h,x,y,an],cls)=>{const B=QRA_BOX[n];let l=an==="tl"?x:x-w/2,t=an==="b"?y-h:y,ww=w;if(B){l=x-B[0]/2+B[2];t=(an==="b"?y-B[1]:y)+B[3];ww=B[4]-B[2];}const front=an==="b"&&y>=340;return `<img class="qra-p ${cls||""}${front?" front":""}" src="${ASSET}qgym/${n}.webp" alt="" style="left:${pc(l,640)};top:${pc(t,360)};width:${pc(ww,640)}">`;};
  let L="";for(const k of QRA_ORDER){const lv=F[k==="gear"?"gym":k]||0;if(!lv)continue;const r=QRA[k][Math.min(lv,QRA[k].length)-1];L+=piece(r);
    if(k==="gear")for(const [n,x] of QRA_BAGS[Math.min(lv,5)-1])L+=`<i class="qra-chain" style="left:${pc(x,640)};top:${pc(44,360)};height:${pc(QRA_BAG_Y-44+4,360)}"></i>`+piece([n,50,130,x,QRA_BAG_Y,"t"],"bag");
    if(k==="lights"&&lv>=2)L+=piece(["lights_glow",640,40,0,269,"tl"],"glow");}
  const nt=qNight();/* v1.91.431 (Man: night = same room, dark outside): 18:00–05:59 on the player's clock the windows go dark and the lamps glow */
  return `<div class="qra${nt?" night":""}" style="background-image:url(${ASSET}${BGIMG["qroom"+qGymLv(G)+(nt?"n":"")]})">${L}
   <div class="qra-coach" aria-hidden="true"><i></i></div>
   <canvas class="qra-me" width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>`;}
function casualIntroSteps(G){const p=casPick(G),R=(G.casual.rivals||[]).map(id=>`${casName(G,id)}、${(G.F[id]||{}).gymName||"よそのジム"}`);return [
 {n:"nar",bg:qcKey(G),t:`クイックモード · 夜中の一時に電話が鳴った。学生時代の友達のチョムプーが、チェンマイで小さなムエタイジムを開いたばかりだという。名前は「${QGYM}」`},
 {n:"coach",f:"happy",t:`ジムの最初の選手とは、もう契約したの。まるまる一年。でもマネージャーがまだいないのよ…あんた、暇なんでしょ？`},
 {n:"coach",t:`${casName(G,p)}は、${G.casual.camp} ${G.casual.campAt} から来た。実家のジムから一年間預かっている。今年は${QGYM}で練習し、試合には自分のジムの名で出る`},
 {n:p,f:"happy",l:"train",t:CAS_INTRO[p]},
 {n:"coach",t:"私たちの仕事は、この子を鍛えること。毎週、練習を一つ選ぶの。左側は武器、右側は体づくりと試合の準備と休み。変えなければ、前の練習を続けるわ"},
 {n:"coach",t:"試合は三週間に一回くらい、ジムで組むわ。「次の試合」のカードで見られる。疲労の棒も見てね。七十を超えるとけがが危ないから"},
 {n:"coach",t:`練習画面のいちばん上に、四つの関門の目標があるわ。どこかで失敗したら、仕事はそこで終わり。最後の関門は、第49週の県王者よ${R.length?` 同じ階級のライバルは ${R.join(" と ")}`:""}`},
 {n:p,f:"flustered",l:"train",t:"…じゃあ、練習を始めましょ！"}];}
function casualMidSteps(G){const p=casPick(G),cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;return [
 {n:"coach",bg:qcKey(G),t:`半年たったわね。${casName(G,p)}成績は ${w} 勝 ${l} 敗。あと二十数週で決勝よ`},
 {n:p,f:"happy",l:"train",t:CAS_MID[p]},
 {n:"nar",t:"練習の最中にチョムプーの電話が鳴り、部屋の隅へ出に行った"},
 {n:"coach",f:"angry",t:"はい…わかってる、ガードは高く。毎回言わなくてもいいって…食べたわよ。心配しないで"},
 {n:"coach",f:"happy",t:"なんでもない。口うるさい年寄りよ。練習に戻って"}];}
function casualQualSteps(G){const p=casPick(G),inS=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);return [
 {n:"coach",bg:"hall",t:inS?`郡大会の結果発表！${casName(G,p)}四強に入った。第44週に準決勝。あと一勝で、県王者決定戦よ！`:"今年の郡予選は、四強に届かなかった…でも、年末まで試合はまだあるわ"},
 {n:p,f:inS?"happy":"sad",l:"train",t:inS?"あと二試合…たったの二試合！":"まだ終わりじゃない！残りの試合、全力で戦う！"}];}
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...(G.finalists.A||[]),...(G.finalists.B||[])].includes(p),semi=[...(G.semis.A||[]),...(G.semis.B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?qGoals(G)[G.casual.fail]:null;
  if(G.casual&&!G.casual.legacyDone)qLegacyAdd(G,champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth");
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth",title=champ?"一年で県王者！":miss?`目標失敗： ${miss.t}`:fin?"県大会準優勝":semi?"準決勝まで進出":"育てた最初の一年";
  return {key,title,steps:[
   {n:"nar",bg:qcKey(G),t:`一年の歩み：${casName(G,p)}、会場は${QGYM}：試合数 ${w+l} 試合、勝ち ${w} 負け ${l}`},
   {n:p,f:champ?"happy":"sad",l:"casual",t:(champ?CAS_WIN:CAS_LOSE)[p]},
   {n:"coach",t:champ?"一年契約で、ベルトが一本。開いたばかりのジムで、こんなに運のいいところがほかにある？":"一年では足りなかった。恥ずかしいことじゃないわ。ムエタイは、練習をやめないことで決まるんだから"},
   {n:"coach",f:"happy",t:"契約は終わりね…でも来年、契約を待ってる子がもう一人いるの。まだ暇よね、マネージャー？"},
   ...(G.casual&&G.casual.legacyDone?[{n:"nar",t:`今年の思い出： ${ATTR_LABEL[G.casual.legacyDone.top]||""} +${G.casual.legacyDone.g} を次の選手に引き継ぎます`}]:[]),
   {n:"nar",t:"― クイックモード 完 · 別の選手を育てるか、ストーリーモードで本編をどうぞ ―"}]};}
if(typeof EVENTS!=="undefined"){EVENTS.push(
 {id:"cas_mid",casual:true,pri:60,look:"train",bg:"gym",when:G=>casualOn(G)&&G.week>=26&&G.week<=30,steps:[{inject:G=>casualMidSteps(G)}]},
 {id:"cas_qual",casual:true,pri:80,look:"fight",bg:"hall",when:G=>casualOn(G)&&G.week>=41&&G.week<=44,steps:[{inject:G=>casualQualSteps(G)}]});
 for(const id of ["semi_result","champ_parade"]){const e=EVENTS.find(x=>x.id===id);if(e)e.casual=true;}}

/* ---- title menu: the 2.5D picker (v1.91.364, Man) ----
   three on stage at a time: the one in the middle in full colour, half-body, tilting with your finger; her neighbours as dark
   silhouettes behind her. Swipe, tap the arrows or the silhouettes, or use the arrow keys. Stats come from her real numbers. */
const QP_STATS=[["punch","パンチ"],["kick","キック"],["knee","ヒザ"],["elbow","ヒジ"],["clinch","首相撲"],["speed","スピード"]];
let QP_A=null;
function qpStats(){if(QP_A)return QP_A;try{const g=newGame({seed:1});casEnsure(g);QP_A=Object.fromEntries(CASUAL_IDS.map(id=>[id,{a:{...g.F[id].a},style:styleOf(g.F[id].a)}]));}catch(e){QP_A={};}return QP_A;}
const qpIdx=()=>((UI.casIdx|0)%CASUAL_IDS.length+CASUAL_IDS.length)%CASUAL_IDS.length;
const qpArt=id=>`${ASSET}${id==="prod_B"?"npc_baiyok_black":id}_fight_happy.webp`.replace("npc_baiyok_black_fight_happy","npc_baiyok_black_happy");
const QP_COL={kati:"#d9373b",mali:"#2f6fdc",rin:"#2f9a5a",ploy:"#7b3fbf",fah:"#c98d0e",pailin:"#3b2a6b",prod_B:"#1f1f24"};
/* Umamusume-style letter grades from the 1–20 stat */
const qpApt=r=>r>=1.3?"S":r>=1.17?"A":r>=1.06?"B":r>=.95?"C":r>=.85?"D":r>=.75?"E":"G";
const qpGrade=v=>v>=16?"S":v>=13.5?"A":v>=11?"B":v>=9?"C":v>=7?"D":v>=5?"E":"G";
/* v1.91.367 (Man): back to the cleaner card layout, in the game's own colours. The fighters sit on a carousel you drag with a finger:
   the one in the middle is in colour, the next ones wait as silhouettes; while you drag, the info card folds down and pops back
   up for the new fighter. The arrows are plain ‹ › glyphs. Full-length figures, nothing faded. */
const QP_GAP=44; /* % of the stage width between neighbours */
function qpFigV(e){const d=Math.min(1,Math.abs(e)),o=Math.max(0,1-Math.max(0,Math.abs(e)-1));
  return {left:(50+e*QP_GAP).toFixed(2)+"%",transform:`translateX(-50%) scale(${(1-.24*d).toFixed(3)})`,filter:`brightness(${(1-d).toFixed(3)})${d>.5?" drop-shadow(0 0 1px #d9c8ff) drop-shadow(0 0 6px #9b62e099)":""}`,opacity:(o*(d>.5?.85:1)).toFixed(2),zIndex:String(3-Math.round(d*2))};}
function qpFig(k,e){const v=qpFigV(e);return `left:${v.left};transform:${v.transform};filter:${v.filter};opacity:${v.opacity};z-index:${v.zIndex}`;}
function casualHTML(){const sv=casualSave(),n=CASUAL_IDS.length,i=qpIdx(),id=CASUAL_IDS[i],S=qpStats()[id]||{a:{}},col=QP_COL[id]||"#d9373b",pop=UI.casPop;UI.casPop=false;
  const cont=sv&&sv.casual?`<button class="qp-cont" data-act="casualcont">▶ 続きから · ${esc(casName(sv,sv.casual.pick))} · 第${Math.min(sv.week,52)}週${sv.ended?" · 終了":""}</button>`:"";
  const vals=Object.values(S.a),avg=vals.length?vals.reduce((x,y)=>x+y,0)/vals.length:1;
  const bars=QP_STATS.map(([k,t])=>{const r=(S.a[k]||0)/avg,g=qpApt(r);return `<div class="qp-bar"><span class="qp-bl">${t}</span><b class="qp-g g-${g}">${g}</b><i><u style="width:${Math.round(Math.min(1,Math.max(.08,(r-.55)/.9))*100)}%"></u></i></div>`;}).join("");
  const lock=quLocked(id);
  const figs=[-2,-1,0,1,2].map(s=>{const x=CASUAL_IDS[((i+s)%n+n)%n];return `<div class="qp-fig${quLocked(x)?" lk":""}" data-s="${s}" style="${qpFig(x,s)}"><img src="${qpArt(x)}" alt="${s||quLocked(x)?"":esc(qpName(x))}" draggable="false"></div>`;}).join("");
  return `<div class="qp" style="--qbg:url('${ASSET}bg_qpick_gym.webp');--qc:${col}">
   <div class="qp-bg"></div>
   <div class="qp-top"><button class="qp-back" data-act="closeModal" aria-label="戻る">‹</button><div class="qp-title"><b>クイックモード</b><small>選手を選ぶ · 1年でベルト1本</small></div><button class="qp-hallb" data-act="qhall" aria-label="クイックモードの栄誉の殿堂">🏆</button></div>
   ${cont?`<div class="qp-controw">${cont}</div>`:""}
   <div class="qp-stage" id="qpStage"><div class="qp-floor"></div>${figs}
    <button class="qp-arr l" data-act="qprev" aria-label="前の選手">‹</button><button class="qp-arr r" data-act="qnext" aria-label="次の選手">›</button>
   </div>
   <div class="qp-card ${pop?"pop":""}">
    ${lock?`<div class="qp-name"><span class="qp-ribbon">???</span><b>???</b></div>
    <div class="qp-lock big" role="note"><b>🔒 先にストーリーモードで解放してください</b><span>${QU_RULE[id].hint}</span></div>`:`<div class="qp-name"><span class="qp-ribbon">${esc(S.style||"")}</span><b>${esc(qpName(id))}</b></div>
    <div class="qp-camp"><b>${QP_CAMP[id].n}</b><span>${QP_CAMP[id].at} · ${QP_WEALTH[QP_CAMP[id].w]}</span><em>${QP_CAMP[id].edge}</em></div>
    <p class="qp-blurb">${CASUAL_BLURB[id]}</p>
    ${qLegacyHTML()}<div class="qp-apt">適性</div><div class="qp-bars">${bars}</div>`}
    <div class="qp-thumbs" role="tablist" aria-label="選手">${CASUAL_IDS.map((x,k)=>`<button role="tab" aria-selected="${k===i}" class="qp-th ${k===i?"on":""}${quLocked(x)?" lk":""}" data-act="casualpick" data-v="${x}" style="--tc:${QP_COL[x]||"#888"}" aria-label="${quLocked(x)?"未解放":esc(qpName(x))}"><img src="${faceSrc(x,"happy")}" alt="" draggable="false"></button>`).join("")}</div>
    ${lock?"":`<button class="qp-go" data-act="casualgo" data-v="${id}">育てる：${esc(qpName(id))} ▸</button>`}
    ${sv&&sv.casual?`<p class="qp-note">新しく始めると、前のクイックモードのデータは上書きされます</p>`:""}
   </div></div>`;}
/* the carousel: p is how far you've dragged, in fighters (−1 = one to the left). Figures follow the finger; on release they glide to
   the nearest fighter, and only then the screen re-renders with her in the middle (same positions, so nothing jumps) */
function qpLay(p,glide){const st=document.getElementById("qpStage");if(!st)return;const q=st.closest(".qp");
  st.querySelectorAll(".qp-fig").forEach(el=>{const s=+el.dataset.s;el.style.transition=glide?"left .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1),filter .28s,opacity .28s":"none";Object.assign(el.style,qpFigV(s+p));});
  if(q){q.style.setProperty("--dx",p.toFixed(3));q.classList.toggle("qp-drag",Math.abs(p)>.04);}}
function qpGo(t){/* t=+1: the one on the left comes in (previous) · t=−1: the next one */
  if(qpGo.busy)return;qpGo.busy=1;const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{AU.sfx("ui");}catch(e){}const done=()=>{qpGo.busy=0;UI.casIdx=qpIdx()-t;UI.casPop=true;render();};
  if(rm){done();return;}qpLay(t,true);setTimeout(done,290);}
function qpMove(d){qpGo(-d);}
if(typeof document!=="undefined"&&!window.__qpWired2){window.__qpWired2=1;let sx=null,sy=0,p=0,on=false,w=1;
  const st=()=>document.getElementById("qpStage");
  document.addEventListener("pointerdown",e=>{const el=st();if(!el||!el.contains(e.target)||e.target.closest(".qp-arr")||qpGo.busy){sx=null;return;}sx=e.clientX;sy=e.clientY;p=0;on=false;w=el.getBoundingClientRect().width*QP_GAP/100;},{passive:true});
  document.addEventListener("pointermove",e=>{if(sx==null)return;const dx=e.clientX-sx;if(!on){if(Math.abs(dx)<8)return;if(Math.abs(e.clientY-sy)>Math.abs(dx)){sx=null;return;}on=true;}
    p=Math.max(-1,Math.min(1,dx/w));qpLay(p,false);},{passive:true});
  const end=()=>{if(sx==null)return;sx=null;if(!on)return;on=false;window.__qpSwiped=Date.now();const t=p<=-.22?-1:p>=.22?1:0;if(t)qpGo(t);else qpLay(0,true);};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
  document.addEventListener("keydown",e=>{if(!(UI.modal&&UI.modal.type==="casual"))return;if(e.key==="ArrowLeft")qpGo(1);else if(e.key==="ArrowRight")qpGo(-1);});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qnameok:d=>{const el=document.getElementById("qnamein"),v=(el&&el.value||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(!v){toast("先に名前をつけてね");el&&el.focus();return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
  try{window.MTM_STATS&&MTM_STATS.track("quick_name_set",{});}catch(e){}const M=UI.modal||{},pick=M.pick;if(M.ren){if(typeof qlbSend==="function")qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});UI.hofQ=true;UI.modal={type:"hof",back:M.back};toast("名前を変えました");render();return;}UI.modal=null;if(pick)ACT.casualgo({v:pick});else render();},
 casualmenu:()=>{UI.casAsk=null;UI.modal={type:"casual"};render();},
 quickmode:()=>{try{localStorage.setItem("mtm-quick-seen","1");}catch(e){}ACT.casualmenu();},
 qprev:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(1);},
 qnext:()=>{if(Date.now()-(window.__qpSwiped||0)<300)return;qpGo(-1);},
 casualpick:d=>{const k=CASUAL_IDS.indexOf(d.v);if(k===qpIdx())return;UI.casIdx=k;UI.casPop=true;try{AU.sfx("ui");}catch(e){}render();},casualno:()=>{UI.casAsk=null;render();},
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}if(!CASUAL_IDS.includes(pick))return;UI.casAsk=null;
  /* v1.91.500 (Man): Quick Mode has its own manager name, asked once; it is the name on the Quick board too */
  let qn="";try{qn=localStorage.getItem("mtm_qname")||"";}catch(e){}if(!qn){UI.modal={type:"qname",pick};try{AU.sfx("ui");}catch(e){}render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);return;}
  const look=CHIBI.randomManager(Math.random),sv=loadSave(),gender=(sv&&sv.player&&sv.player.gender)||"m",name=qn;
  G=newGame({name,gender,diff:"normal",avatar:(sv&&sv.avatar)||{...look,gender}});casualSetup(G,pick);G.newsSeen=PATCH.id;genOffers(G);qAutoBook(G);
  UI.slot=CASUAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};AU.resume();AU.startMusic("date");
  playScene(casualIntroSteps(G),()=>{save();UI.tab="home";AU.startMusic("hub");render();},{bg:qcKey(G),look:"train"});},
 casualcont:()=>{backupSlot(CASUAL_SLOT);const s0=casualSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("このセーブはこのバージョンでは開けない。データは全部残っていて、消えていない");return;}
  G=s;UI.slot=CASUAL_SLOT;tabClaim(CASUAL_SLOT);UI.tab="home";UI.modal=null;UI.title=null;UI.advCache={};withArt(()=>{AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}render();});}});

/* ---- v1.91.368 (Man): the Quick Mode hub — one fighter, so the home screen is her training room.
   Her pixel sprite in the middle of her own camp, training menus left and right (tap one = this week's programme, confirmed),
   intensity under her, Kru Daeng's one-line tip, the next fight, and the year's checkpoints. Camp systems are hidden. ---- */
if(typeof BGIMG!=="undefined")Object.assign(BGIMG,{qc_mali:"bg_qc_mali.webp",qc_fah:"bg_qc_fah.webp",qc_ploy:"bg_qc_ploy.webp",qc_rin:"bg_qc_rin.webp",qc_baiyok:"bg_qc_baiyok.webp"});
const QC_BG={kati:"camp",mali:"qc_mali",fah:"qc_fah",ploy:"qc_ploy",rin:"qc_rin",prod_B:"qc_baiyok",pailin:"vector_lab"};
const qcBg=G=>BGIMG["qroom"+qGymLv(G)]||BGIMG.camp;
const QH_L=[["punch","パンチ","👊"],["kick","キック","🦶"],["knee","ヒザ・首相撲","🦵"],["elbow","ヒジ・接近戦","🦾"]];
const QH_R=[["defense","防御・カウンター","🛡"],["cond","体力づくり","🏃"],["prep","試合準備","📋"],["rest","回復","💤"]];
const QH_SHOW=[["punch","パンチ"],["kick","キック"],["knee","ヒザ"],["elbow","ヒジ"],["guard","ガード"],["stamina","スタミナ"]];
function qhTip(G,f){const nb=nextBooking(f),wk=nb?nb.week-G.week:99;
  if(f.injury)return "けがをしてる。治るまで休んで。今練習しても悪くなるだけ";
  if(f.fatigue>=65)return "かなり疲れてる。今週は回復しましょ。じゃないとけがするわ";
  if(wk<=1)return "試合が近い。試合の準備、負荷を下げて作戦練習を";
  if(nb&&wk>=2&&wk<=3)return `あと${wk}週で対戦：${(G.F[nb.b]||{}).name||"対戦相手"} 計画的にね。きつい練習はあと一週。それから試合の準備よ`;
  if(f.fatigue<45&&typeof twCoach==="function"){const C=twCoach(f);if(C)return `今は「${PRESETS[C.p].name}」を練習すると勝ちやすくなる。${TW_WHY[C.p]}`;} /* v1.91.535: agrees with the marks on the menu */
  const top=Object.entries(f.a).filter(([k])=>["punch","kick","knee","elbow"].includes(k)).sort((x,y)=>y[1]-x[1])[0][0];
  return f.fatigue>=45?"そこそこ疲れてる。軽めの練習にしてもいいわよ":`強みは${({punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"})[top]} まずそこを磨いて、それから足りないところを補いましょ`;}
/* v1.91.396: Quick Mode gets the same timing drill, once a week, for the menus that hit the bag */
function qDrillBtn(f){if(f.injury||!DRILL_ROW[f.plan.preset])return `<span class="qh-drill ph" aria-hidden="true">·</span>`; /* keeps the stage the same height, so nothing below jumps */if(f.drillWeek===gameWeek(G))return `<span class="qh-drill done">練習ボーナス +${Math.round((f.drillBonus||0)*100)}%</span>`;
  return `<button class="qh-drill" data-act="qdrill">🥊 リズム練習でボーナスを狙う</button>`;}

/* v1.91.409 (Man: "Quick Mode has nothing to do besides picking a menu — no dates, no gifts, no camp"):
   the story's own outing, gift and camp-upgrade screens, one row under the training. Outings and gifts also raise the run's ♥.
   Like Umamusume's Recreation, an outing is the week's free time; training still happens. */
function qLifeHTML(f){const wk=gameWeek(G),out=G.casual.outWk===wk,up=qfCanBuy(G),sp=f.sp||0;
  return `<div class="qh-life"><button class="qh-l ${out?"on":""}" data-act="qout" ${out||f.injury?"disabled":""}><span class="qh-ic" aria-hidden="true">💖</span><b>${out?"お出かけ済み":"お出かけ"}</b><small>${out?"今週は練習休み":"今週の練習の代わり · 士気 ♥ が大きく上がる"}</small></button>
   <button class="qh-l ${sp?"nw":""}" data-act="fighter" data-id="${f.id}" data-v="skill"><span class="qh-ic" aria-hidden="true">✨</span><b>スキル</b><small>${sp?`スキルptが${sp}pt`:"スキルツリーを見る"}</small></button>
   ${(G.pets||[]).length?`<button class="qh-l" data-act="petsopen"><span class="qh-ic" aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>一緒に遊ぶ</small></button>`:""}
   <button class="qh-l ${up?"nw":""}" data-act="qfac"><span class="qh-ic" aria-hidden="true">🏠</span><b>ジム強化</b><small>${up?"強化できるお金あり":`強化済み ${qfTotal(G)}/${qfMaxTotal}`}</small></button></div>`;}
/* v1.91.410 (Man: "more levels for the training gear, a picture of the gym, things to build differently next run"):
   Quick Mode's own upgrade list — three paths, more levels, Quick prices. The engine already reads these facility levels.
   Prize money buys about half of it in a good run, so each run has to pick a path. The gym picture grows with the total. */
const QF=[["train","猛練習系",[["gym",[11000,22000,36000,58000,86000],"すべての練習効果 +10%（1段階ごと）"],["lights",[18000,40000,72000],"夜の練習。練習効果 +6%（1段階ごと）"],["hill",[14000,32000,54000],"体づくりの効果 +20%、疲労も減る（1段階ごと）"]]],
 ["body","回復系",[["recovery",[11000,25000,47000,72000],"疲労回復 +5/週（1段階ごと）"],["kitchen",[14000,36000],"疲労回復 +2、けが 20% 減（1段階ごと）"],["sauna",[16000,36000],"疲労回復 +3、毎週 士気 +1（1段階ごと）"]]],
 ["mind","試合運び系",[["video",[18000,43000,72000],"試合の仕上がり +0.8%（1段階ごと）"],["ring",[22000,47000,79000],"EXP +15%（1段階ごと）。スキルポイントが早くたまる"]]]];
const qfDef=k=>{for(const [,,L] of QF)for(const r of L)if(r[0]===k)return r;return null;};
const qfTotal=G=>QF.reduce((a,[,,L])=>a+L.reduce((b,[k])=>b+(G.fac[k]||0),0),0);
const qfMaxTotal=QF.reduce((a,[,,L])=>a+L.reduce((b,r)=>b+r[1].length,0),0);
const qfCanBuy=G=>QF.some(([,,L])=>L.some(([k,c])=>(G.fac[k]||0)<c.length&&G.cash>=c[G.fac[k]||0]));
function qfacHTML(){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">最大</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `<h2>ジム強化</h2>${qfBody(true)}<div class="mfoot"><button class="btn primary" data-act="closeModal">完了</button></div>`;}
function qfBody(pic){const t=qfTotal(G),gl=t>=12?3:t>=5?2:1,nx=gl===1?5:gl===2?12:null;
  const row=([k,c,d])=>{const lv=G.fac[k]||0,full=lv>=c.length,cost=c[lv];return `<div class="qf-r"><div><b>${FACILITIES[k].name}</b><span class="qf-pips">${c.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span><small>${esc(d)}</small></div>${full?`<span class="pill green">最大</span>`:`<button class="btn sm ${G.cash>=cost?"primary":""}" data-act="qbuy" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div>`;};
  return `${pic?`<div class="qf-gym" style="background-image:linear-gradient(180deg,rgba(20,16,32,0) 40%,rgba(20,16,32,.92)),url(${ASSET}bg_qgym_${gl}.webp)"><b>練習場 Lv.${gl}</b><small>${nx?`あと ${nx-t} 段階で練習場の見た目が変わります`:"練習場は最高の状態です"} · 強化済み ${t}/${qfMaxTotal}</small></div>`:""}
   ${pic?`<p class="meta">所持金 <b class="goldt">${fmt(G.cash)}</b> · 試合と予選大会の賞金で増えます。一周で全部は強化できません。選手に合う系統を選びましょう</p>`:`<p class="meta">賞金 <b class="goldt">${fmt(G.cash)}</b> · 一周で全部は強化できません。選手に合う系統を選びましょう</p>`}
   ${QF.map(([id,nm,L])=>`<div class="qf-g"><h3>${nm}</h3><div class="qf">${L.map(row).join("")}</div></div>`).join("")}`;}

/* v1.91.410 (Man: "maybe one pet, picked mid-year"): week 24–28, three strays turn up at the camp; she keeps the one you pick.
   It is the story's own pet (window, play, weekly passive); Quick Mode just gets one. */
const QPET_OPT=[["cat","茶トラ猫","毎週、士気が上がる"],["dog","雑種の犬","毎週、疲労が減る"],["rooster","闘鶏","練習効果が少し上がる"]];
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qpet",casual:true,pri:57,look:"casual",bg:"gym",when:G=>casualOn(G)&&G.week>=24&&G.week<=28&&G.casual&&G.casual.fail==null&&!(G.pets||[]).length,
 steps:[{inject:G=>{const p=casPick(G),nm=casName(G,p);return [
  {n:"nar",bg:qcKey(G),t:`月曜の朝。ジムの門の前で、迷い込んだ動物が三匹眠っていた。茶トラの猫と、雑種の犬と、闘鶏が一羽`},
  {n:p,f:"happy",l:"casual",t:`マネージャー！一匹飼ってもいい？ ${nm}が自分で世話するから！`},
  {n:"coach",t:"一匹だけよ。うちのジム、ご飯が余ってるわけじゃないんだから。自分で選んで"},
  {choice:QPET_OPT.map(([k,label,eff])=>({t:`${label} (${eff})`,then:[{inject:G2=>{adoptPet(G2,k,PET_NAMES[k][0]);try{window.MTM_STATS&&MTM_STATS.track("quick_pet",{pet:k,girl:casPick(G2)});}catch(e){}return [{n:p,f:"happy",l:"casual",t:`${PET_NAMES[k][0]}！今日からうちのジムの一員だからね`},{n:"nar",t:`🐾 ${PET_NAMES[k][0]} がジムに来ました。練習場のタブで一緒に遊べます`}];}}]}))}];}}]});
function qintroHTML(){const nm=esc(qpName(casPick(G)));
  return `<div class="qin"><h2>クイックモードの遊び方</h2><p class="meta">育成： ${nm} · まる一年で県王者を目指します。一周およそ1時間</p>
   <ol class="qin-l"><li><b>練習</b> メニューを選んで「プログラム決定」。針が金の枠にある時に押すとボーナス。そのあと週を終えると、ジムが試合を組みます</li><li><b>試合</b> 次の試合の確認、作戦の設定、今年の目標：第12、20、40週と、第49週の王者決定戦</li><li><b>練習場</b> 賞金で設備を強化。部屋の見た目も少しずつ変わります</li><li><b>選手</b> 週に一回、練習の代わりにお出かけできます。4回ある特別な場面で心に響く答えを選ぶと、最後にハートの場面が開きます</li></ol>
   <p class="qin-s">何人もの選手を育てながら、デートや長い物語も楽しむジム暮らしは、<b>ストーリーモード</b>でどうぞ</p>
   <div class="mfoot"><button class="btn primary" data-act="qintrook">始める</button></div></div>`;}
const qIntroSeen=()=>{try{return !!localStorage.getItem("mtm_qintro_seen");}catch(e){return true;}};
if(typeof ACT!=="undefined"){Object.assign(ACT,{qfac:()=>{UI.modal={type:"qfac"};render();},qbuy:d=>{const r=qfDef(d.v);if(!r||!G||!G.casual)return;const lv=G.fac[d.v]||0,c=r[1][lv];if(c==null||G.cash<c)return;const t0=qfTotal(G);G.cash-=c;G.fac[d.v]=lv+1;const t1=qfTotal(G);try{AU.sfx("build");}catch(e){}toast((t0<5&&t1>=5)||(t0<12&&t1>=12)?"練習場の見た目が変わりました！":`強化：${FACILITIES[d.v].name}`);try{window.MTM_STATS&&MTM_STATS.track("quick_upgrade",{fac:d.v,lv:lv+1,week:G.week});}catch(e){}save();render();},qintrook:()=>{try{localStorage.setItem("mtm_qintro_seen","1");}catch(e){}UI.modal=null;render();}});
 {const _d=ACT.date;ACT.date=function(d){const q=G&&G.casual;if(q){const f=G.F[casPick(G)];if(f){f.plan.preset="rest";f.plan.intensity="normal";f.lockWeek=gameWeek(G);f.morale=Math.min(100,(f.morale||0)+10);}G.casual.outWk=gameWeek(G);qBondAdd(G,8);try{window.MTM_STATS&&MTM_STATS.track("quick_outing",{girl:casPick(G),place:d.v,week:G.week});}catch(e){}}return _d.apply(this,arguments);};}
  ACT.qout=()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||f.injury||G.casual.outWk===gameWeek(G))return;UI.modal={type:"hang",id:f.id};render();};}
{const _r=render;render=function(){try{if(typeof G!=="undefined"&&G&&G.casual&&!G.ended&&!UI.scene&&!UI.modal&&!UI.fight&&!UI.montage&&!qIntroSeen()){UI.modal={type:"qintro"};try{localStorage.setItem("mtm_qintro_seen","1");}catch(e){}} /* marked seen when shown, so closing it any way never brings it back */}catch(e){}return _r.apply(this,arguments);};}
/* v1.91.413 (Man: "tabs like Story Mode — ห้องซ้อม | ฝึก | ไฟต์ | ตัวละคร, and a confirm-training button at the bottom; after it, go on to the tabs").
   The old single page is split by job: the gym (room, coach, upgrades, pet), training (menu + confirm), fights (goals, next bout, record, table), the girl (bond, outing, skills, outfits). */
const QT_ORDER=["home","train","fights","people"];
function qhubHTML(){const f=G.F[casPick(G)];if(!f)return "";if(!QT_ORDER.includes(UI.tab))UI.tab="train";
  const body=({home:qRoomHTML,train:qTrainHTML,fights:qFightsHTML,people:qPeopleHTML})[UI.tab](f);
  return `<div class="qh qt-${UI.tab}" style="--qc:${QP_COL[f.id]||"#d9373b"}">${body}</div>`;}
const qCoachTip=f=>`<div class="qh-coach"><img src="${faceSrc("coach")}" alt=""><p><b>${coachNm()}</b> ${esc(qhTip(G,f))}</p></div>`;
const qOuting=f=>G.casual.outWk===gameWeek(G);
/* v1.91.418 (Man: "a dot that stays and I don't know what to do"): the gym dot shows once when new money can buy an upgrade, and clears when you open the gym tab */
function qTabDots(f){const C=G.casual;if(UI.tab==="home")C.homeSeen=G.cash;return {home:qfCanBuy(G)&&G.cash>(C.homeSeen||0),train:!f.injury&&!qOuting(f)&&!trLocked(f),fights:qqDue(G)||(G.bookings||[]).some(b=>b.a===f.id&&b.week===G.week),people:(f.sp||0)>0};}
function qRoomHTML(f){const t=qfTotal(G),gl=qGymLv(G);
  return `<div class="qr-room">${qRoomArt(f)}
    <div class="qr-cap"><b>${QGYM} · 練習場 Lv.${gl}</b><small>強化済み ${t}/${qfMaxTotal}${gl<3?`・あと ${(gl===1?5:12)-t} 段階で部屋の見た目が変わります`:""}</small></div></div>
   ${(G.pets||[]).length?`<button class="qr-pet" data-act="petsopen"><span aria-hidden="true">🐾</span><b>${esc(G.pets[0].name)}</b><small>一緒に遊ぶ</small></button>`:""}
   <section class="qr-up"><h3>練習場の強化</h3>${qfBody(false)}</section>`;}
function qTrainHTML(f){const L=trLocked(f),cur=f.plan.preset,out=qOuting(f),SA=qSupAt(G);
  const btn=([k,t,ic])=>{const ids=SA[k]||[],fr=ids.some(id=>qFr(G,id)>=80);return `<button class="qh-m ${cur===k?"on":""}${ids.length?" sup":""}${fr?" frt":""}" data-act="qtrain" data-v="${k}" title="${esc((PRESETS[k].desc||"").split(":").pop().trim())}" aria-pressed="${cur===k}" ${(f.injury&&k!=="rest")||out?"disabled":""}><span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b>${ids.length?`<span class="qsup-f">${ids.map(id=>`<img src="${faceSrc(id,"happy")}" alt="${esc(qSupName(G,id))}">`).join("")}</span>`:""}</button>`;};
  const supL=Object.entries(SA).filter(([k])=>PRESETS[k]),supCur=SA[cur]||[];
  const stats=QH_SHOW.map(([k,t])=>{const v=f.a[k]||0,g=qpGrade(v);return `<div class="qh-st"><span>${t}</span><b class="qp-g g-${g}">${g}</b><em class="num">${v.toFixed(1)}</em></div>`;}).join("");
  const ok=out?`<div class="qt-ok done"><b>今週はお出かけ ♥ 練習休み</b><button class="btn" data-act="tab" data-v="fights">試合を見る ▸</button></div>`
   :L?`<div class="qt-ok done"><b>✓ プログラム決定済み</b><button class="btn" data-act="tab" data-v="fights">試合を見る ▸</button></div>`
   :`<div class="qt-ok"><button class="btn gold big" data-act="qtok">プログラム決定</button></div>`;
  return `<div class="qh-main">
    <div class="qh-col">${QH_L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${qcBg(G)})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)} <em class="qh-bond" title="親密度">♥ ${qBond(G)}</em></b><span>Lv.${f.lvl} · ${esc(G.casual.camp||"")}</span></div>
     ${qMoodHTML(f)}
     <div class="qh-pre ${L?"ok":""}"><b>${f.injury?`療養中 · あと ${f.injury}週`:out?"お出かけ ♥（練習休み）":PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${L&&!out?" ✓":""}</b>${f.injury||out?"":`<small>${esc((PRESETS[cur].desc||"").split(":").pop().trim())}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div>
   </div>
   <div class="qh-row">${cur==="rest"||f.injury||out?`<div class="qh-int off" role="group" aria-label="強度"><span class="qh-il">強度</span><span class="qh-inote">${f.injury?"ケガのため練習なし":out?"今週は練習していません":"休養は強弱なし"}</span></div>`:`<div class="qh-int" role="group" aria-label="強度"><span class="qh-il">強度</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="qint" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${supL.length&&!out&&!f.injury?`<p class="qsup-l">${supCur.length?`一緒に練習：${supCur.map(id=>qSupName(G,id)).join("と")} · 練習効果 +${Math.round(qSupBonus(G,supCur)*100)}% · 仲間との親密度 +8`:`今日は仲間が練習に来ています： ${supL.map(([k,ids])=>`${ids.map(id=>qSupName(G,id)).join(", ")} (${(PRESETS[k]||{}).name||k})`).join(" · ")} · そのメニューを選ぶと一緒に練習できます`}</p>`:""}
   ${qCoachTip(f)}
   <div class="qh-stats">${stats}</div>
   ${ok}`;}
/* v1.91.414 (Man: "why doesn't the fights page look like Story Mode?"): it is Story Mode's own fights page (offers & schedule, ranking, tape, fight plan), with Quick's qualifier card and goals on top */
function qFightsHTML(f){if(!UI.fsub)UI.fsub="offers";
  return `${typeof qqCardHTML==="function"?qqCardHTML(G):""}${qGoalsHTML(G)}${fightsHTML()}`;}
function qPeopleHTML(f){const b=qBond(G),out=qOuting(f),sp=f.sp||0,log=(G.casual.bondLog||[]).length,look=typeof XL_LOOK!=="undefined"&&(f.canon&&typeof KIT_MASK!=="undefined"&&KIT_MASK[f.id]||XL_LOOK.includes(f.id)),talked=G.casual.talkWk===gameWeek(G);
  /* v1.91.413 (Man: "portrait cards like Story Mode, buttons that look pressable; Chomphu only if she can talk"): Story's character card, Quick's own buttons */
  return `<p class="meta qpc-lead">週に一回、練習の代わりにお出かけできます · 特別な場面で心に響く答えを選ぶと、最後にハートの場面が開きます</p>
   <section class="px pcard qpc"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="rel" aria-label="プロフィールを見る：${esc(f.name)}"><img src="${pCardSrc(f)}" alt=""></button>
    <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">Lv.${f.lvl} · 出身：${esc(G.casual.camp||"")}</span></div>
     <div class="qp-bond"><span>親密度</span><b>♥ ${b}</b><i><em style="width:${b}%"></em></i></div><p class="qp-mom">特別な場面 ${log}/4${qHeartOK(G)&&log?" · 心に響いた答え ♥":""}</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qout" ${out||f.injury?"disabled":""}>${out?"お出かけ済み":f.injury?"けが中":"💖 お出かけ"}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="rel">経歴</button><button class="btn sm ${sp?"gold":""}" data-act="fighter" data-id="${f.id}" data-v="skill">✨ スキル${sp?` (${sp})`:""}</button><button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="over">能力値</button>${look?`<button class="btn sm" data-act="fighter" data-id="${f.id}" data-v="look">衣装</button>`:""}</div></div></section>
   <section class="px pcard qpc"><div class="pthumb qpc-coach"><img src="${ASSET}qcoach_happy.webp" alt=""></div>
    <div class="pbody"><div class="pnm"><b class="nm">${coachNm()}</b><span class="meta">昔からの友達 · 経営：${QGYM}</span></div>
     <p class="qp-mom">あなたをマネージャーに引っぱってきた人。一年契約</p>
     <div class="pbtns qpbtns"><button class="btn sm primary" data-act="qctalk" ${talked?"disabled":""}>${talked?"今週は会話済み":"💬 話す"}</button></div></div></section>
   <section class="qfr"><h3>練習仲間 <small>週によって練習メニューに現れます · 一緒に練習すると仲良くなる · 80で友情練習 +15%</small></h3><ul>${qSupDeck(G).map(id=>{const v=qFr(G,id);return `<li class="${v>=80?"fr":""}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(qSupName(G,id))}</b><i><em style="width:${v}%"></em></i><span class="num">${v}</span></li>`;}).join("")}</ul></section>`;}
/* Chomphu's small talk: once a week, one line about her (in order, a few hint at whose daughter she is), then her tip for the week */
const QC_TALK=[["happy","このジム、開いて三か月なの。最初の月の電気代で、もう少しで潰れるところだった…誰にも言わないでよ"],
 ["","この近くの古いムエタイジムで育ったの。朝五時に起きて、練習生と毎日走らされてた。走りたいかなんて、誰も聞かなかったわ"],
 ["angry","ガードが下がった時が、痛い目を見る時…誰に教わったかって？口うるさい人よ"],
 ["happy","どうしてあんたをマネージャーに呼んだかって？私の知ってる中で、何も途中で投げ出さなかったの、あんただけだからよ"],
 ["","この笛はね、ムエタイ指導者の試験に受かった日にもらったの。誰かが部屋の前にこっそり置いていって、誰だか言わないのよ…カードの字で、すぐわかったけど"],
 ["surprised","シリチャイジムのチャイさん？業界で知らない人はいないわ。子どもの頃、弟子にバンデージを巻くところを座って見てたの。すごく速かった"],
 ["happy","契約は一年だけど、今年うまくいけば、来年はうちと契約したい子がもっと来るわよ"],
 ["","夜になると、作戦のことを家の人に電話で聞くこともあるの…わからないからじゃないわよ。小言が聞きたくなるだけ"]];
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qtrain:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!PRESETS[d.v])return;if(G.casual.outWk===gameWeek(G)){toast("今週はもうお出かけしました。一週間、練習はお休みです");return;}if(f.injury&&d.v!=="rest")return;f.plan.preset=d.v;if(d.v==="rest")f.plan.intensity="normal";f.lockWeek=null;try{AU.sfx("choose");}catch(e){}save();render();},
 qtok:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f)return; /* v1.91.413 (Man: "what's the difference between the timing drill and confirm? just confirm"): one button, same as Story Mode — confirm opens the timing drill for a bonus, then you land on the fights tab */
  UI.tab="fights";try{const m=document.querySelector("main");if(m)m.scrollTop=0;}catch(e){}ACT.tlock({id:f.id});if(!UI.modal)toast("プログラムを決定しました");},
 qctalk:()=>{if(!G||!G.casual||G.casual.talkWk===gameWeek(G))return;const n=G.casual.talkN||0,[mood,t]=QC_TALK[n%QC_TALK.length],f=G.F[casPick(G)];G.casual.talkWk=gameWeek(G);G.casual.talkN=n+1;save();
  playScene([{n:"coach",f:mood||"neutral",bg:qcKey(G),t},{n:"coach",t:qhTip(G,f)}],()=>{render();},{bg:qcKey(G),look:"train"});},
 qdrill:()=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||f.injury||!DRILL_ROW[f.plan.preset]||f.drillWeek===gameWeek(G))return;f.drillBonus=0;UI.drill={id:f.id,taps:0,need:drillInt(f).need,res:[],hitT:0};UI.modal={type:"drill",id:f.id};render();},
 qint:d=>{const f=G&&G.casual&&G.F[casPick(G)];if(!f||!INTENSITY[d.v])return;f.plan.intensity=d.v;f.lockWeek=null;try{AU.sfx("ui");}catch(e){}save();render();}});

/* ---- v1.91.368 (Man): checkpoints through the year, Umamusume-style. Miss one and the run ends there.
   v1.91.383: 1 fight by week 12, top 4 of the division by week 20, the last four by week 40, then the title. ---- */
const qYearFights=G=>(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===casPick(G));
/* v1.91.414 (Man: "goals that differ per girl", Umamusume-style): the first checkpoint is hers — about 9 in 10 runs make it */
const qWins=(G,ko)=>qYearFights(G).filter(c=>c.res==="W"&&(ko==null||(ko?/KO/.test(c.type||""):!/KO/.test(c.type||"")))).length;
const QG1={kati:{wk:12,t:"1勝する。小さなジムの子でも戦えると証明するために",ok:G=>qWins(G)>=1},
 mali:{wk:12,t:"2試合に出る。おばあちゃんの治療費のために",ok:G=>qYearFights(G).length>=2},
 rin:{wk:14,t:"計算どおり1試合勝つ",ok:G=>qWins(G)>=1}, /* v1.91.535 (Man): a knockout counts too; winning on points, the way she planned it, lifts her morale (qRinPlan) */
 ploy:{wk:14,t:"1勝する。父に時計を止めてもらうために",ok:G=>qWins(G)>=1},
 fah:{wk:16,t:"2勝する。チェンマイに、うちのジムの名前を知ってもらうために",ok:G=>qWins(G)>=2},
 pailin:{wk:14,t:"1勝する。ラボのグラフを外れさせるために",ok:G=>qWins(G)>=1},
 prod_B:{wk:14,t:"3試合に出る。ノートに書いた通りに",ok:G=>qYearFights(G).length>=3}};
const qGoals=G=>[QG1[casPick(G)]||QGOALS[0],...QGOALS.slice(1)];
const QGOALS=[
 {wk:12,t:"少なくとも1試合に出る",ok:G=>qYearFights(G).length>=1},
 /* v1.91.383 (Man): the goals follow the real cut-offs of the year (roadmap: ตำบล → อำเภอ → รองชิง → ชิงแชมป์), so a run that is out ends there instead of playing 25 dead weeks */
 {wk:20,t:"階級の4位以内に入る",ok:G=>{const p=casPick(G),d=(G.F[p]||{}).div;return !!(d&&((G.qual||{})[d]||[]).includes(p));}},
 {wk:40,t:"準決勝に進む",ok:G=>[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(casPick(G))},
 {wk:49,t:"県王座を獲得",ok:G=>Object.values(G.champ||{}).includes(casPick(G)),last:true}];
function qGoalState(G){const C=G.casual||{};C.done=C.done||{};return qGoals(G).map((g,i)=>({...g,i,done:!!C.done[i]||(g.ok(G)&&(C.done[i]=true)),failed:C.fail===i}));}
/* called at the end of each week (engine.js) */
function qRinPlan(G){const C=G.casual;if(!C||casPick(G)!=="rin"||C.rinPt||G.week>15||qWins(G,false)<1)return;C.rinPt=1;const f=G.F.rin;f.morale=Math.min(100,(f.morale||0)+10);G.log.push("リンが計算どおり判定勝ち · 士気 +10");if(typeof toast==="function")try{toast("リンが計算どおり判定勝ち · 士気 +10");}catch(e){}}
function qGoalCheck(G){if(!G.casual||G.ended)return;qRinPlan(G);const S=qGoalState(G);for(const g of S){if(g.done||g.last)continue;if(G.week>g.wk){G.casual.fail=g.i;G.ended="season";return;}break;}}
function qGoalsHTML(G){const S=qGoalState(G),cur=S.find(g=>!g.done&&!g.failed); /* v1.91.398 (usability: hub too dense): one line for the goal that matters now, the year as four dots */
  const left=cur?cur.wk-G.week:0,lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<div class="qg2">${cur?`<div class="qg2-now"><small>目標 · 第${cur.wk}週 · <em>${left>0?`あと${left}週`:"今週！"}</em></small><b>${cur.t}</b></div>`:""}<ol class="qg2-road" aria-label="今年の目標">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="第${g.wk}週: ${g.t}"><i>${lab(g)}</i><span class="sr">第${g.wk}週: ${g.t}${g.done?"（達成）":g.failed?"（失敗）":""}</span></li>`).join("")}</ol></div>`;}

/* ---- v1.91.368 (Man): legacy, Umamusume-style. Every finished run leaves a "memory" of the fighter's best weapon;
   the next run starts with all memories so far (each stat capped at +2). Kept on this device, apart from the saves. ---- */
const QL_KEY="mtm-quick-legacy",QL_GAIN={champion:.6,final:.45,semi:.35,growth:.2,missed:.1},QL_CAP=2;
const qlLoad=()=>{try{return JSON.parse(localStorage.getItem(QL_KEY)||"null")||{runs:[],mem:{}};}catch(e){return {runs:[],mem:{}};}};
function qLegacyAdd(G,res){const p=casPick(G),f=G.F[p];if(!f)return;const L=qlLoad();
  const top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0],g=QL_GAIN[res]||.2;
  L.mem[top]=Math.min(QL_CAP,Math.round(((L.mem[top]||0)+g)*100)/100);L.runs.push({p,res,top,g,at:Date.now()});L.runs=L.runs.slice(-40);
  try{localStorage.setItem(QL_KEY,JSON.stringify(L));}catch(e){}G.casual.legacyDone={top,g};try{save();}catch(e){}}
function qLegacyApply(G,f){const L=qlLoad();let any=0;for(const [k,v] of Object.entries(L.mem||{}))if(f.a[k]!=null&&v>0){f.a[k]=Math.min(20,f.a[k]+v);any+=v;}G.casual.legacy=any?{...L.mem}:null;}
function qLegacyHTML(){const L=qlLoad(),M=Object.entries(L.mem||{}).filter(([k,v])=>v>0);if(!M.length)return "";
  return `<div class="qp-leg" title="育て終えた周回で獲得： ${L.runs.length} 周"><b>思い出</b>${M.map(([k,v])=>`<span>${ATTR_LABEL[k]||k} +${v.toFixed(2).replace(/0$/,"")}</span>`).join("")}</div>`;}

/* ---- v1.91.370 (Man): Pailin and Baiyok are locked in Quick Mode until you've reached them in Story Mode.
   Checked across the three Story saves; once unlocked it stays unlocked on this device (even if that save is deleted). ---- */
const QU_KEY="mtm-quick-unlock";
/* v1.91.418 (Man): Quick Mode opens with Kati, Mali and Rin; Ploy and Fah unlock once a Story save has met them (end of week 1).
   A girl you already ran in Quick Mode stays open. */
const QU_MET=id=>s=>!!(s&&s.F&&s.F[id]&&(s.F[id].met||s.F[id].camp==="player"));
const QU_RULE={ploy:{ok:QU_MET("ploy"),hint:"ヒント：ストーリーモードを第1週の終わりまで進める"},
 fah:{ok:QU_MET("fah"),hint:"ヒント：ストーリーモードを第1週の終わりまで進める"},
 pailin:{ok:s=>!!(s&&s.F&&s.F.pailin),hint:"ヒント：ストーリーを進めて、誰かの生き別れの姉に会う"},
 prod_B:{ok:s=>!!(s&&s.flags&&s.flags.byFree!=null),hint:"ヒント：ストーリーを進めて、誰かを黄金虎ジムから自由にする"}};
function quUnlocked(){let U={};try{U=JSON.parse(localStorage.getItem(QU_KEY)||"{}")||{};}catch(e){}
  const need=Object.keys(QU_RULE).filter(id=>!U[id]);if(need.length){let ch=false;
    try{const qs=casualSave(),ran=[qs&&qs.casual&&qs.casual.pick].concat(typeof qHall==="function"?qHall().map(r=>r.p):[]);for(const id of need)if(!U[id]&&ran.includes(id)){U[id]=Date.now();ch=true;}}catch(e){}
    for(const i of [1,2,3]){const s=typeof loadSlot==="function"?loadSlot(i):null;if(!s)continue;for(const id of need)if(!U[id]&&QU_RULE[id].ok(s)){U[id]=Date.now();ch=true;}}
    if(ch)try{localStorage.setItem(QU_KEY,JSON.stringify(U));}catch(e){}}
  return U;}
const quLocked=id=>!!QU_RULE[id]&&!quUnlocked()[id];

/* ---- v1.91.373 (Man): in Quick Mode you're a hired trainer, not the camp owner — the camp books her fights itself,
   about every three weeks, from the offers it gets. You see the next one on the training screen and plan training and rest
   around it. If she's injured, the camp pulls her out of booked (non-tournament) fights. Fight-night tactics are still yours. ---- */
const QAB_GAP=3;
const TIER_NAME_Q=t=>({local:"地区大会",district:"郡大会",semi:"準決勝",final:"県大会決勝"})[t]||"";
/* a bout that counts for the division table (mirrors applyResult in engine.js) */
function qRanked(o){const t=(typeof TIER!=="undefined"&&TIER[o.tier])||{};return (!t.off&&!["exhibition","special","lab","final"].includes(o.tier)&&!o.tg&&!o.vc&&!o.cup)?1:0;}
/* v1.91.384: how much stronger the opponent is (0 if she is not) — the camp's matchmaker avoids bad mismatches while the table still counts */
function qGap(G,f,o){const b=G.F[o.b];return b?Math.max(0,Math.round((ovr(b.a)-ovr(f.a))*2)/2):0;}
/* v1.91.385: before the cuts the matchmaker avoids a big mismatch (a gap under 1 point counts as even) and a rematch with someone she already fought this year —
   bot runs showed the camp booking the same star rival three times before week 20 */
function qPick(G,f,o,p){const gap=qGap(G,f,o),seen=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p&&c.b===o.b).length;return (gap<1?0:gap)+seen*2;}
/* v1.91.418 (Man: "she met Ploy in week 3 — rivals should meet at the end"): her two rivals are kept for the qualifiers and the title rounds (week 40 on) */
const qRivalEarly=(G,o)=>o.week<40&&((G.casual&&G.casual.rivals)||[]).includes(o.b);
function qAutoBook(G){if(!G||!G.casual||G.ended)return null;const p=casPick(G),f=G.F[p];if(!f)return null;
  {const early=(G.bookings||[]).filter(b=>b.a===p&&/^b/.test(b.id)&&b.week>G.week&&qRivalEarly(G,b));if(early.length)G.bookings=G.bookings.filter(b=>!early.includes(b));}
  if(f.injury){const out=(G.bookings||[]).filter(b=>b.a===p&&/^b/.test(b.id)&&b.week>=G.week);if(out.length){G.bookings=G.bookings.filter(b=>!out.includes(b));G.casual.pulled=(G.casual.pulled||0)+out.length;G.casual.lastAuto={wd:true,week:G.week};}return null;}
  const pend=(G.bookings||[]).filter(b=>b.a===p&&b.week>=G.week);
  if(pend.length>=(G.week<20?2:1))return null;
  /* v1.91.414 (Man: "let me pick the fights"): you choose from the fights tab; the gym only steps in when she has nothing booked and her last bout (or the start) is 3+ weeks back */
  {const lastF=Math.max(0,...(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p).map(c=>c.wk||0));if(pend.length||G.week-lastF<(G.week<20?1:2))return null;} /* v1.91.384: before the week-20 cut the camp keeps two bouts lined up, so she fights about every 2 weeks like the field does */
  const last=Math.max(0,...(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.a===p).map(c=>c.wk||0),...pend.map(b=>b.week));
  const gap=G.week<20?2:QAB_GAP; /* v1.91.383: every 2 weeks before the week-20 cut, so a winning fighter has enough points to make the top 4 */
  const want=Math.max(G.week+1,last?last+gap:G.week+1);
  const O=(G.offers||[]).filter(o=>o.a===p&&!qRivalEarly(G,o)&&o.status!=="conflict"&&o.week>=G.week+1&&!pend.some(b=>Math.abs(b.week-o.week)<2)&&!(typeof QQ!=="undefined"&&(QQ[o.week]||QQ[o.week+1]))) /* v1.91.386: keeps the qualifier week and the week before it clear */.sort((x,y)=>(G.week<41?qRanked(y)-qRanked(x):0)||(G.week<41?qPick(G,f,x,p)-qPick(G,f,y,p):0)||Math.abs(x.week-want)-Math.abs(y.week-want)||(y.win||0)-(x.win||0)); /* v1.91.383: before the cuts, ranked bouts first — exhibitions earn no table points */
  for(const o of O){const r=acceptOffer(G,o.id);if(r&&r.ok){G.casual.lastAuto={week:o.week,b:o.b,at:G.week};return o;}}
  return null;}

/* ---- v1.91.386 (Man): Quick Mode qualifiers. Weeks 20 and 40 are no longer "top 4 of the points table" but a one-day 8-fighter
   knockout in her division, seeded from the table. Win the first bout = into the last four = through. Every further win pays and
   seeds her higher for what comes next (week 40's last four are the provincial semi-finals, 1 v 4 and 2 v 3). Story Mode is untouched. ---- */
const QQ={20:{n:"町予選",short:"町予選",prize:[0,2000,4000,8000],rep:[0,.5,1,2]},40:{n:"郡予選",short:"郡予選",prize:[0,4000,8000,16000],rep:[0,1,2,3]}};
const qqDue=G=>!!(G&&G.casual&&!G.ended&&QQ[G.week]&&!((G.qqRes||{})[G.week]));
function qqCardHTML(G){const w=qqNear(G);if(!w||w-G.week>4)return "";const Q=QQ[w],due=w===G.week;
  return `<div class="qh-qq ${due?"due":""}"><span>${due?"今週！":`あと${w-G.week}週`} · 第${w}週</span><b>${Q.n}</b><small>階級の8人 · 初戦に勝てば突破 · 当日までに疲れを抜いておこう</small>${due?`<button class="btn gold" data-act="qqopen">予選大会へ ▸</button>`:""}</div>`;}
const qqNear=G=>G&&G.casual?Object.keys(QQ).map(Number).find(w=>w>=G.week&&!((G.qqRes||{})[w])):null;
function qqBuild(G){const p=casPick(G),f=G.F[p],div=f.div;
  // the field: her and the 7 best of her division's table (seeded by points), 1v8 4v5 2v7 3v6
  const tab=standings(G,div).filter(x=>x.id!==p&&G.F[x.id]&&!G.F[x.id].injury).map(x=>x.id);
  const me=standings(G,div).findIndex(x=>x.id===p);const field=tab.slice(0,7);field.splice(Math.max(0,Math.min(7,me<0?7:me)),0,p);
  const S=field.slice(0,8);while(S.length<8)S.push(null);
  const slots=[S[0],S[7],S[3],S[4],S[1],S[6],S[2],S[5]];
  if(f.injury){f.injury=0;f.fatigue=Math.max(f.fatigue,60);} /* she still walks out — banged up, not benched */
  (G.bookings||[]).filter(b=>b.a===p&&b.week===G.week).forEach(b=>{G.bookings=G.bookings.filter(x=>x!==b);});
  return {wk:G.week,absWeek:gameWeek(G),slots,w:[[],[],[]],r:0,mine:[p],out:{},done:false,qq:G.week,div,seed:S.indexOf(p)+1};}
function qqFinish(D){const p=casPick(G),wk=D.qq,Q=QQ[wk];D.done=true;D.paid=true;
  const lv=D.champ===p?3:D.w[1].includes(p)?2:D.w[0].includes(p)?1:0;D.best=lv;
  const sfLost=D.w[0].filter(id=>!D.w[1].includes(id)),runner=D.w[1].find(id=>id!==D.champ);
  const top4=[D.champ,runner,...sfLost].filter(Boolean);
  G.qqRes=G.qqRes||{};G.qqRes[wk]={div:D.div,top4,lv,seed:D.seed};
  D.prize=Q.prize[lv]||0;G.cash+=D.prize;G.wkFight=(G.wkFight||0)+D.prize;G.rep+=Q.rep[lv]||0;
  if(lv===3)recordHonor(G,"local",p,D.div,wk,null,Q.n,runner);
  save();}
function qqBracketHTML(){const D=G.dm,Q=QQ[D.qq],p=casPick(G),nm=id=>id&&G.F[id]?esc(G.F[id].name):"…";
  const cell=(id,r)=>{if(!id||!G.F[id])return `<div class="dmc tbd">…</div>`;const won=(D.w[r]||[]).includes(id),lost=r<3&&D.w[r]&&D.w[r].length*2>((r===0?D.slots:D.w[r-1]).indexOf(id))&&!won;
    return `<div class="dmc ${id===p?"mine":""} ${won?"won":""} ${lost?"lost":""}">${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}</b><small>#${D.slots.indexOf(id)>=0?[1,8,4,5,2,7,3,6][D.slots.indexOf(id)]:"–"}</small></div>`;};
  const col=(L,r,title)=>`<div class="dmcol"><h4>${title}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r)}${cell(L[i*2+1],r)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  const nx=dmNextMatch();let foot="";
  const through=D.w[0].includes(p),out=D.out[p]!=null||(D.done&&!through);
  if(D.done){const lab=["初戦敗退","予選突破 · 準決勝敗退","予選突破 · 準優勝","大会優勝！"][D.best];
    foot=`<div class="dmend ${D.best===3?"champ":""}"><b>${D.best>=1?"✓ ":"✕ "}${esc(G.F[p].name)} ${lab}</b><span>${D.best>=1?(D.qq===20?"郡予選に進出":"県の準決勝に進出"):"今年の道はここまで"}${D.prize?` · 賞金 ${fmt(D.prize)}`:""}</span></div><button class="btn primary big" data-act="qqclose">${D.best>=1?"ジムに帰る":"続ける"}</button>`;}
  else if(nx){const a=nx[0]===p?nx[0]:nx[1],b=nx[0]===p?nx[1]:nx[0];
    foot=`<button class="btn primary big" data-act="dmgo" data-id="${a}" data-v="${b}">リングへ！ ${nm(a)} vs ${nm(b)} ▸</button><p class="meta center">${["8人の初戦 · 勝てば突破","準決勝 · 勝つと賞金と、よりよいシード","大会の決勝"][D.r]}</p>`;}
  else if(through&&!D.done)foot=`<button class="btn primary big" data-act="qqrest">残りの結果を見る ▸</button>`;
  return `<h2>${Q.n}</h2><p class="meta">階級の8人で勝ち抜き戦。今週中に終わります · 初戦に勝てば突破 · ${esc(G.F[p].name)} がシード入り ${D.seed}</p>
   <div class="dmb">${col(D.slots,0,"8人")}${col(pad(D.w[0],4),1,"4人")}${col(pad(D.w[1],2),2,"決勝")}<div class="dmcol"><h4>優勝</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
{const _ew=ACT.endweek;ACT.endweek=function(...a){if(qqDue(G)){ACT.qqopen();return;}return _ew.apply(this,a);};}
Object.assign(ACT,{
  qqopen:()=>{if(!qqDue(G))return;if(!(G.dm&&G.dm.qq===G.week)){const p=casPick(G);G.dm=qqBuild(G);save();
      const Q=QQ[G.week];playScene([{n:"npc",who:"リングアナウンサー",img:"caster_shout",t:`${Q.n}！階級の八人が一日で決着。初戦に勝てば次へ進めるわ！`},
        {n:"coach",t:`いちばん大事なのは初戦よ。これさえ越えれば、残りはおまけ`},{n:p,f:"angry",l:"fight",t:"今日ですね。ずっと練習してきたのは、今日のためです"}],
        ()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"hall",look:"fight"});return;}
    dmAdvance();UI.modal={type:"dm"};render();},
  qqrest:()=>{const D=G.dm;if(!D||!D.qq)return;/* she is out after making the cut: the rest plays itself */const p=casPick(G);
    while(!D.done){const nx=dmNextMatch();if(!nx)break;if(nx.includes(p)){const o=nx[0]===p?nx[1]:nx[0];D.w[D.r].push(o);D.out[p]=D.r+1;}dmAdvance();}render();},
  qqclose:()=>{UI.modal=null;save();render();},
});


/* ===================== v1.91.414 (Man: "make it play like Umamusume: training partners, pick your fights, random events, visible mood, goals per girl") ===================== */
/* ---- mood: the engine already scales training by morale (×0.8 at 0 … ×1.2 at 100); now it is shown as five levels with the real % ---- */
const QMOOD=[[85,"絶好調","m5"],[65,"グッド","m4"],[45,"ふつう","m3"],[25,"不調","m2"],[0,"絶不調","m1"]];
function qMood(f){const m=f.morale||0,r=QMOOD.find(x=>m>=x[0]);return {name:r[1],cls:r[2],pct:Math.round((m/250-.2)*100)};}
const qMoodHTML=f=>{const M=qMood(f);return `<span class="qmood ${M.cls}" title="気分がいいほど練習の効果が上がります。お出かけや休みで気分が良くなります"><i aria-hidden="true"></i>気分${M.name} · 練習 ${M.pct>0?"+":""}${M.pct}%</span>`;};

/* ---- training partners (support cards): friends drop by and stand at a menu; train there together for a bonus and their friendship.
   At friendship 80 it becomes friendship training (orange), like Umamusume. Rivals in her division don't come. ---- */
const QSUP_PREF={kati:"punch",mali:"kick",rin:"defense",ploy:"knee",fah:"elbow",pailin:"defense",prod_B:"cond",coach:"prep"};
const QSUP_MENUS=["punch","kick","knee","elbow","defense","cond"];
function qSupDeck(G){const C=G.casual;if(!C.sup){const rv=C.rivals||[];C.sup=CASUAL_IDS.filter(id=>id!==casPick(G)&&!rv.includes(id)&&!(typeof quLocked==="function"&&quLocked(id))).slice(0,4).concat(["coach"]);C.fr={};for(const id of C.sup)C.fr[id]=id==="coach"?20:10;}return C.sup;}
const qFr=(G,id)=>((G.casual.fr||{})[id]||0);
const qSupName=(G,id)=>id==="coach"?coachNm():casName(G,id)||((typeof qpName==="function")?qpName(id):id);
function qSupAt(G){const C=G.casual,wk=gameWeek(G);if(C.supWk===wk&&C.supAt)return C.supAt;const rng=mulberry32((G.seed^0x51ed)+wk*131),A={};
  for(const id of qSupDeck(G)){if(rng()>.55)continue;const m=id==="coach"?(rng()<.5?"prep":QSUP_MENUS[Math.floor(rng()*6)]):rng()<.6?QSUP_PREF[id]:QSUP_MENUS[Math.floor(rng()*6)];(A[m]=A[m]||[]).push(id);}
  C.supWk=wk;C.supAt=A;return A;}
const qSupBonus=(G,ids)=>ids.reduce((n,id)=>n+(qFr(G,id)>=80?.15:.05+qFr(G,id)/2000),0);
if(typeof trainWeek==="function"){const _tw=trainWeek;trainWeek=function(G,f,rng){
  if(G&&G.casual&&f&&f.id===casPick(G)&&!f.injury&&G.casual.outWk!==gameWeek(G)){const ids=(qSupAt(G)[f.plan.preset])||[];
    if(ids.length){f.drillBonus=(f.drillBonus||0)+qSupBonus(G,ids);const C=G.casual;C.fr=C.fr||{};
      for(const id of ids){const b=C.fr[id]||0,a=Math.min(100,b+8);C.fr[id]=a;if((b<40&&a>=40)||(b<80&&a>=80))(C.supEv=C.supEv||[]).push([id,a>=80?2:1]);}}}
  return _tw.apply(this,arguments);};}
/* friendship scenes at 40 and 80 */
const QSUP_TALK={kati:["一緒に練習したら、本当にわたしのパンチが速くなりました！来週も来てくださいね","これからはどの試合でも、わたしがコーナーで応援します！もう練習の相棒ですから"],
 mali:["こうやって一緒に蹴るほうが、サンドバッグよりずっと楽しいです〜","マリ、チャイヤーのお菓子を持ってきました。練習が終わったら一緒に食べましょうね〜"],
 rin:["二人の練習の記録はもう書いておきました。予想よりいい数字です","今年いちばんの練習相手です。表計算に、名前を入れておきました"],
 ploy:["組みがきつくなったね。認めるよ","こんなにあきらめない子と練習してると、私も本気になるしかない"],
 fah:["一緒に練習したくて来たんじゃないからね！…通りかかっただけ","…暇なら、来週も来ていいけど。誘ってるんじゃないからね！"],
 pailin:["あなたのリズム、グラフとまったく合いません。面白いですね","二人の練習データは、ラボには送りません"],
 prod_B:["一緒の練習、十回目。笛はなし…あなたの動き、もう全部覚えた","いつもの練習相手、一人。最初のページに描いた"],
 coach:["私と組んでまだ立ってられるなんて、やるじゃない","知ってる？こんなふうに誰かとグローブを合わせるの、ずいぶん久しぶりなのよ"]};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qsup",casual:true,pri:58,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&((G.casual.supEv||[]).length>0),
 steps:[{inject:G=>{const [id,lv]=G.casual.supEv.shift(),p=casPick(G),t=(QSUP_TALK[id]||QSUP_TALK.coach)[lv-1];
  return [{n:"nar",bg:qcKey(G),t:lv>=2?`${qSupName(G,id)}と${casName(G,p)}気心の知れた練習相手に · これからの一緒の練習は友情練習に（練習効果 +15%）`:`${qSupName(G,id)}よく一緒に練習するうちに仲良くなってきた：${casName(G,p)} `},
   id==="coach"?{n:"coach",f:"happy",t}:{n:id,f:"happy",l:"train",t}];}}]});

/* ---- random events through the year: one in about four weeks, never two in a row, each seen once per run ---- */
const QEV=[
 {t:"大雨で、ジム中が停電した",l:"こんなに暗くても、練習できますか",c:[["ろうそくをつけてガードの練習を続ける",{guard:.35,fatigue:5}],["今日は休もう",{morale:8,fatigue:-10}]]},
 {t:"近所の子どもたちが柵につかまって、サインをねだっている",l:"十分だけ、子どもたちにガードを教えてもいいですか",c:[["いいよ、教えてあげて",{morale:10,bond:4}],["先に練習を終わらせてから",{main:.3}]]},
 {t:"同じ階級のライバルが、ジムの前でこっそり見ている",l:"見に来てますね…見せてあげます？",c:[["全力の練習を見せつける",{morale:8,fatigue:8}],["必殺技は隠して、スタミナ練習に切り替える",{stamina:.35}]]},
 {t:"今朝は、膝がいつもと違ってこわばっている",l:"ほんの少しです。練習できます",c:[["だめ。一日休もう",{fatigue:-15,morale:-3}],["軽く練習して様子を見る",{gamble:1}]]},
 {t:"最近の試合のニュースを見たと、隣のカオマンガイ屋がジム全員にごちそうしてくれた",l:"何皿まで食べていいですか！",c:[["思いっきり食べて。今日はお祝い",{morale:10,fatigue:3}],["一皿だけ。試合が近いから",{stamina:.2}]]},
 {t:"地元の新聞記者に取材を申し込まれた",l:"何を話せばいいんでしょう。取材なんて初めてです",c:[["取材を受けて、自分の話をする",{rep:.5,morale:5}],["試合のあとにしてもらう",{fatigue:-6}]]},
 {t:"チョムプーが自分でグローブをはめて、一ラウンド練習したいと言ってきた",l:"チョムプーさん、そこまで本気なんですか",c:[["遠慮なしの全力で",{knee:.2,elbow:.2,fatigue:6}],["軽く、技術を中心に",{morale:6,guard:.15}]]},
 {t:"愛用のグローブの縫い目が破れてしまった",l:"最初からずっと使ってきたのに…",c:[["新しいのを買ってあげる（฿3,000）",{cash:-3000,morale:8}],["一緒に縫って直す",{bond:6}]]},
 {t:"ジムのみんなが応援歌を作って、練習場いっぱいに歌っている",l:"照れますね…でも、嬉しいです",c:[["一緒に歌う",{morale:12,bond:3}],["最後まで聴いて練習に戻る",{cond:.25}]]},
 {t:"朝のランニングで、お寺の犬に追いかけられた",l:"助けてください！",c:[["全力で走って逃げる",{stamina:.3,fatigue:4}],["じっと立ち止まって、頭をなでる",{morale:8}]]},
 {t:"近所のジムから、合同スパーリングに誘われた",l:"行ってみます？違う型に会えるかも",c:[["行こう。いい経験になる",{main:.25,guard:.15,fatigue:7}],["行かない。体力を取っておく",{fatigue:-8}]]},
 {t:"今夜は眠れないらしく、夜中の二時にメッセージが来た",l:"マネージャー、まだ起きてますか",c:[["眠るまで話し相手になる",{bond:6,fatigue:3}],["早く寝るように言う。明日は朝練だから",{fatigue:-5}]]}];
const QEV_STAT={guard:"guard",stamina:"stamina",knee:"knee",elbow:"elbow",cond:"stamina"};
function qEvDue(G){const C=G.casual;if(!C||C.fail!=null||G.week<3||G.week>48)return false;if(QQ[G.week]||(C.evLast&&G.week-C.evLast<3))return false;if((C.evSeen||[]).length>=QEV.length)return false;
  return mulberry32((G.seed^0x7a11)+gameWeek(G)*97)()<.3;}
function qEvApply(G,E){const f=G.F[casPick(G)],R=[];for(const [k,v] of Object.entries(E)){
  if(k==="morale"){f.morale=clamp(f.morale+v,0,100);R.push(`士気 ${v>0?"+":""}${v}`);}
  else if(k==="fatigue"){f.fatigue=clamp(f.fatigue+v,0,100);R.push(`疲労 ${v>0?"+":""}${v}`);}
  else if(k==="bond"){qBondAdd(G,v);R.push(`♥ +${v}`);}
  else if(k==="cash"){G.cash+=v;R.push(`お金 ${fmt(v)}`);}
  else if(k==="rep"){G.rep+=v;R.push(`名声 +${v}`);}
  else if(k==="main"){const ms=["punch","kick","knee","elbow"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];f.a[ms]=Math.min(20,f.a[ms]+v);R.push(`${ATTR_LABEL[ms]||ms} +${v}`);}
  else if(k==="gamble"){if(mulberry32(G.seed+gameWeek(G)*13)()<.5){const ms=["punch","kick","knee","elbow"][G.week%4];f.a[ms]=Math.min(20,f.a[ms]+.4);R.push(`無事に終わった · ${ATTR_LABEL[ms]||ms} +0.4`);}else{f.injury=Math.max(f.injury||0,1);R.push("膝を痛めた。治療で1週間休み");}}
  else if(QEV_STAT[k]){const a=QEV_STAT[k];f.a[a]=Math.min(20,(f.a[a]||0)+v);R.push(`${ATTR_LABEL[a]||a} +${v}`);}}
  return R.join(" · ");}
if(typeof EVENTS!=="undefined")EVENTS.push({id:"qev",casual:true,pri:41,look:"train",bg:"gym",rep:true,when:G=>casualOn(G)&&qEvDue(G),
 steps:[{inject:G=>{const C=G.casual;C.evSeen=C.evSeen||[];C.evLast=G.week;const left=QEV.map((e,i)=>i).filter(i=>!C.evSeen.includes(i)),i=left[Math.floor(mulberry32((G.seed^0x3c)+G.week)()*left.length)];C.evSeen.push(i);
  const E=QEV[i],p=casPick(G);return [{n:"nar",bg:qcKey(G),t:E.t},{n:p,f:"surprised",l:"train",t:E.l},
   {choice:E.c.map(([t,fx])=>({t,then:[{inject:G2=>[{n:"nar",t:"結果： "+qEvApply(G2,fx)}]}]}))}];}}]});

/* ---- pick your fights: the fights tab lists her offers; the gym books one itself only if you leave her idle too long ---- */
function qOfferList(G){const p=casPick(G),pend=(G.bookings||[]).filter(b=>b.a===p&&b.week>=G.week);
  return (G.offers||[]).filter(o=>o.a===p&&!qRivalEarly(G,o)&&o.status!=="conflict"&&o.week>=G.week+1&&G.F[o.b]&&!pend.some(b=>Math.abs(b.week-o.week)<2)&&!(QQ[o.week]||QQ[o.week+1]))
   .sort((x,y)=>x.week-y.week||qGap(G,G.F[p],x)-qGap(G,G.F[p],y)).slice(0,4);}
function qOffersHTML(G,f){const L=qOfferList(G),pend=(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=G.week).length;
  if(f.injury)return "";
  return `<section class="qf-off"><h3>試合を選ぶ <small>${pend?`予約済み ${pend}勝`:"予約した試合はありません"} · 選ばなければジムが組みます</small></h3>${L.length?`<ul>${L.map(o=>{const b=G.F[o.b],gap=qGap(G,f,o),dif=gap>=1.5?["むずかしい","hard"]:gap>=.5?["互角","even"]:["体重が軽い","easy"],rk=qRanked(o);
    return `<li><div><b>vs ${esc(b.name)}</b><small>第${o.week}週 · ${esc((TIER[o.tier]||{}).name||TIER_NAME_Q(o.tier)||"")}${rk?" · ランキングの対象":""}</small></div><span class="qf-dif ${dif[1]}">${dif[0]}</span><span class="qf-pay">${fmt(o.win||0)}</span><button class="btn sm primary" data-act="qtake" data-v="${o.id}">試合を受ける</button></li>`;}).join("")}</ul>`:`<p class="meta">今週は新しいオファーがありません</p>`}</section>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{qtake:d=>{if(!G||!G.casual)return;const r=acceptOffer(G,d.v);if(r&&r.ok){G.casual.picked=(G.casual.picked||0)+1;try{AU.sfx("sign");}catch(e){}toast("試合を受けました");save();}else toast((r&&r.reason)||"この試合は受けられません");render();}});
