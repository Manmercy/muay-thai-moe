/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"揺れる船の上のリング",d:"キックを外しやすい · 二人とも早く疲れる"},
 dirt:{n:"寺の前の土のリング",d:"二人とも避けにくい · ヒザが入りやすい"},
 slope:{n:"山の斜面の土の広場",d:"二人ともキックで体勢を崩しやすい · パンチが重くなる"},
 dim:{n:"薄暗い倉庫",d:"二人とも攻撃を外しやすい"},
 lot:{n:"真夜中の駐車場",d:"空気が冷たい · 二人ともヒジが鋭くなる"},
 kids:{n:"子どもたちがリングサイドで応援",d:"こちらの士気 +"},
 charity:{n:"慈善試合の厳しい審判",d:"組み合いをすぐ離す · 二人ともヒザが入りにくい"},
 fairloud:{n:"音楽が鳴り響く縁日の広場",d:"コーナーの声が聞こえにくい · 二人の士気 −"},
 wood:{n:"古いジムの板の床",d:"足元がしっかり · 二人ともキックが当たりやすい"},
 shop:{n:"狭い店先",d:"避けにくい · 二人とも組み合いになりやすい"},
 yard:{n:"高床の家の下の土間",d:"二人とも避けにくい"},
 pier:{n:"午前二時の港",d:"床が濡れている · 二人ともキックを外しやすい"},
 lamp:{n:"灯りに照らされた寺の広場",d:"二人とも攻撃を外しやすい"},
 lotsouth:{n:"店の前の駐車場",d:"熱いコンクリートの床 · 二人とも体力の戻りが遅い"},
 monkey:{n:"リングサイドで猿が大暴れ",d:"集中が切れやすい · 二人とも攻撃を外しやすい"},
 track:{n:"自転車競技場のゴムの床",d:"足が軽い · 二人とも避けやすい"},
 sand:{n:"砂の深い浜辺のリング",d:"キックを外しやすい · 二人とも体力の戻りが遅い"},
 lights:{n:"目に刺さるペンライト",d:"こちらの攻撃が外れやすい"},
 court:{n:"滑るバスケットコート",d:"両者ともキックを外しやすい"},
 gala_phone:{n:"会場いっぱいのスマホの明かり",d:"暗いけれど、ジムのみんなが応援している · こちらの士気 +"},
 gala_lit:{n:"宴会場の明かりが戻った",d:"思いきり戦える"},
 studio:{n:"熱すぎるスタジオの照明",d:"二人とも体力の戻りが遅い"},
 storm:{n:"嵐の中の港",d:"大雨 · 二人ともすべての攻撃を外しやすい"},
 live:{n:"アユタヤの広場から生中継",d:"視聴者は数万人 · 二人の士気 +"}});
const EP_ARENA={n1:"boat",n2:"dirt",n3:"slope",n4:"dim",n5:"lot",i1:"kids",i2:"charity",i3:"fairloud",i4:"fairloud",i5:"wood",
 s1:"shop",s2:"yard",s3:"pier",s4:"lamp",s5:"lotsouth",c1:"monkey",c2:"track",c3:"sand",c4:"lights",c5:"court",
 fin_isan:"studio",fin_south:"storm",fin_central:"live"};
const EP_CONDFX={
 boat:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.05);S.brk*=.9;}},
 dirt:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.03);}},
 slope:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);ad(S,"dmg","punch",.04);}},
 dim:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lot:(A,B,ad)=>{for(const S of [A,B])ad(S,"dmg","elbow",.06);},
 kids:(A)=>{A.mor+=.05;},
 charity:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","knee",-.04);},
 fairloud:(A,B)=>{A.mor-=.03;B.mor-=.03;},
 wood:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",.03);},
 shop:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.02);}},
 yard:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)-.03;},
 pier:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.05);},
 lamp:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lotsouth:(A,B)=>{for(const S of [A,B])S.brk*=.9;},
 monkey:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.03);},
 track:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)+.03;},
 sand:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);S.brk*=.9;}},
 lights:(A,B,ad)=>{for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,-.03);},
 court:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.04);},
 gala_phone:(A,B,ad)=>{A.mor+=.06;for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.02);},
 gala_lit:()=>{},
 studio:(A,B)=>{for(const S of [A,B])S.brk*=.88;},
 storm:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.05);},
 live:(A,B)=>{A.mor+=.05;B.mor+=.05;}};

/* ---------- the bosses' own moves (opponent side only) ---------- */
const EP_SIG={
 ep_n5:{n:"雇われのヒジ",d:"ヒジが異常に重い",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"スーツを脱がないパンチ",d:"パンチは重いが、体力の戻りが遅い",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"雇われのクリンチ",d:"内側のヒザが正確で重い",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"スカウトの目",d:"試合を完全に読む。避けるのがうまい",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"白熊の右腕",d:"右のパンチが重い",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"新しい右腕",d:"右のパンチが重い",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"白熊の抱擁",d:"息ができないほどのクリンチ · ヒザが重い",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"台本どおりのカウンター",d:"カウンターが正確",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"カメラに向かって笑う",d:"士気が下がらない · 避けるのがうまい",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

/* what a bout of the story carries: the place, the boss move, and the edge the approach bought */
function epEdge(e,F,last){const id=e.id==="fin"?"fin_"+(e.__r||""):e.id,w=(e.__way&&e.__way.fx)||{};
  let cond=e.__cond!==undefined?e.__cond:("cond" in w?w.cond:EP_ARENA[id]);if(cond&&!RING_COND[cond])cond=null;
  const x={amor:(w.amor||0)+((last&&e.__ev)?e.__ev.amor:0),bmor:(w.bmor||0)+((last&&e.__ev)?e.__ev.bmor:0),intel:w.intel?1:0};
  return {cond:cond||undefined,sig:EP_SIG[F.qk]?F.qk:undefined,epx:x};}
{const af=applyFlavor;applyFlavor=function(F,b){af(F,b);if(!b)return;const A=F.A,B=F.B,ad=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  if(b.cond&&EP_CONDFX[b.cond])EP_CONDFX[b.cond](A,B,ad);
  if(b.sig&&EP_SIG[b.sig])EP_SIG[b.sig].fx(B,ad);
  const x=b.epx;if(x){A.mor+=x.amor||0;B.mor-=x.bmor||0;if(x.intel)for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,.03);}};}
/* pills on the pre-fight sheet */
function epPreHTML(b){if(!b||(!b.sig&&!b.epx&&!b.region))return "";const out=[];
  if(b.region&&b.cond&&RING_COND[b.cond])out.push(`<span class="pill sm red" title="${RING_COND[b.cond].d}">⚠ ${RING_COND[b.cond].n}</span>`);
  if(b.sig&&EP_SIG[b.sig])out.push(`<span class="pill sm red" title="${EP_SIG[b.sig].d}">💀 ${EP_SIG[b.sig].n}</span>`);
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"相手の手を読んだ":x.bmor>=x.amor?"相手の心が揺らいだ":"こちらが奮い立った"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"正面から船に乗り込み、客の前で賭場の番人に勝負を挑む",fx:{amor:.05,rep:1},then:[epN("船じゅうが振り向いた。番人は笑って、グローブを投げてよこした")]},
  {t:"カムおじさんに船尾へつけてもらい、気づかれる前に金庫をこじ開ける",fx:{skip:1,cost:8000},then:[epN("カムおじさんの船が賭場の船にこすれて、塗装がはげた。金庫は開いた…でも、いちばん強い番人が音を聞きつけて、出口をふさいだ")],wx:[epNpc("カムおじさん","わしの船の塗装が一筋はげた。直すのに八千…だが、その価値はあった")]},
  {t:"カティに胴元の机の帳簿を見に行ってもらう",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"じいちゃんの借金帳も、こんな感じでした…一行一行が、誰かの家なんです"},{n:"kati",l:"casual",f:"angry",t:"賭場の番人は、疲れるとガードが下がります。船から人を追い出すときに見ました"}]}],
 n2:[{t:"ペーン先生の言うとおり、寺の前の土のリングで戦う",fx:{allySk:1},then:[epNpc("ペーン先生","靴を脱ぎな。どこに立てばいいかは、土が教えてくれる")]},
  {t:"村じゅうの人に、リングを囲んで立ってもらう",fx:{amor:.06,bmor:.06},then:[epN("村の人たちが、ほうきや塩炊きの鍋を手に、土のリングをぎっしり囲んだ。革ジャンの男たちは顔を見合わせた")]},
  {t:"先に郡役所で権利書を調べてから、戻ってくる",fx:{skip:1,cost:5000},then:[epN("土地課が、権利書の番号は偽物だと確かめた。知らせを聞いて、書類を持った男の一人は車で逃げた。残ったのは、引き下がらない番人だけだ")]}],
 n3:[{t:"正面の道から山を登り、番人を一人ずつ越えていく",fx:{amor:.04}},
  {t:"ナムプンの案内で、果樹園の裏の近道を行く",fx:{skip:1,cond:"slope"},then:[epN("近道は、ドリアンの根につかまらないと登れないほど急だった。登りきると、ちょうど斜面の広場で最後の番人が待っていた")]},
  {t:"山に登る前に、カティとターサオ師範の祠にお参りする",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"ターサオ師範、少しだけ力を貸してください。今日は、自分のために戦うんじゃないんです"}]}],
 n4:[{t:"正面の門を破って入る",fx:{amor:.05},then:[epN("鉄の門が、工場じゅうに響く音を立てて倒れた。見張りが一斉に走り出てくる")]},
  {t:"倉庫の電気を切り、裏から入る",fx:{skip:1},then:[epN("工場じゅうが真っ暗になった。最初の見張りは配電盤を見に走り、裏はがら空き…でも倉庫の中は暗くて、影しか見えない")]},
  {t:"ファーがバン三台のプラグコードをこっそり抜く",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"黒いナンバーのバンが見張ってる…子どもの頃、パパの借金取りも学校の前にこうやって停めてた。五分ちょうだい"},{n:"nar",t:"バンは三台ともエンジンがかからない。最初の見張りが車を見に走り、倉庫の入口の守りが薄くなった"}]}],
 n5:[{t:"挑戦を受け、時間どおりに行く",fx:{amor:.05}},
  {t:"三十分早く行き、逃げ道を確かめておく",fx:{bmor:.08},then:[epN("ロン兄貴が来た時には、出口の二か所にもうジムの人が立っていた。彼の足が半歩止まった")]},
  {t:"始まる前に、バイブアがロン兄貴に話しかける",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","ロン兄貴、あなたの親分は、一度も試合を見に来てくれたことがないんでしょう？"),epNpc("ロン兄貴","…黙れ","hialong_angry")]}],
 i1:[{t:"保護者みんなの前で、スカウトに勝負を挑む",fx:{rep:1,amor:.04}},
  {t:"先にソムポーン先生に、14.3条を保護者へ読み聞かせてもらう",fx:{bmor:.1,allySk:1},then:[epNpc("ソムポーン先生","十八歳になる前にやめたら、ナーガからもらったお金を全額返し、その三倍の違約金も払うこと…この条項、読んだ方はいますか？"),epN("広場の保護者が静まり返った。スカウトは書類を片づけ始めた")]},
  {t:"試合の前に、タプティムが子どもたちに十分間キックを教える",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","ヒザを高く上げて、蹴る！いいよ、すごい！タプティムもみんなくらいの頃、こうやって練習したんだよ"),epN("子どもの半分が、シリチャイジムのコーナーのそばに移ってきた")]},
  {t:"マリが、広場の後ろに立っているお母さんたちと話す",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"マリのお母さんも、一人で弟や妹を育ててくれました…あの頃、誰かに大金を差し出されていたら、お母さんもサインしたかもしれません"},{n:"mali",l:"casual",f:"happy",t:"でも、子どもたちは戦いたいから戦うんです。誰かに借りがあるからじゃありません…契約書、読んでくださいね、お母さん"},epN("三人のお母さんが、申込書をたたんでかばんにしまった")]}],
 i2:[{t:"その子の代わりに、すぐリングに上がる",fx:{amor:.06}},
  {t:"先にプレーオ先生に証拠をそろえてもらってから戦う",fx:{allySk:1,bmor:.05},then:[epNpc("プレーオ先生","体重を量って、尿検査をして、減量表の写真も撮って…終わりました。行ってください")]},
  {t:"リンがプレーオ先生と減量表について話す",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"前のジムも、けがをした選手を試合に出してた…私はその夜に辞めた。誰にも挨拶しないで"},{n:"rin",l:"casual",f:"angry",t:"この子の契約の14.3条は…クルークさんが前に、私に書かせようとした条項です。雇われ選手も同じ表で減量しています。三ラウンドで力尽きます"}]}],
 i3:[{t:"スアダーンにこちらのコーナーで応援してもらう",fx:{amor:.08},then:[epNpc("スアダーン","このコーナーで、昔わしは自分の子を応援した…今日はお前さんのジムを応援する","suea")]},
  {t:"選手をナーガに売るふりをして、封筒を開けさせる",fx:{skip:1,rep:-1},then:[epN("スカウトは目の前で封筒を開けて金を数えた。だまされたと知ると怒り、いちばん強い雇われ選手をすぐに上げてきた"),epN("シリチャイジムがナーガと話しているのを見た客もいて、広場じゅうでひそひそ話が広がった")]},
  {t:"プロイが、子どもの親たちにコラートの言葉で話しかける",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"うちの子たちは、誰にも売らなくていいんだよ、お母さん。地元で練習しても、王者になれる"},epN("何人もの親が、スカウトの目の前で封筒を返した")]}],
 i4:[{t:"ニン兄ちゃんによく見えるように、リングに上がる",fx:{amor:.04}},
  {t:"リングに上がる前に、ニン兄ちゃんにメッセージを送る",fx:{bmor:.08},then:[epN("ニン兄ちゃんはメッセージを読んで、スマホを伏せた。返事はない。隣のナーガの選手が、変な目で彼を見た")]},
  {t:"始まる前に、タプティムがニン兄ちゃんの隣に座りに行く",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","兄ちゃん、何も言わなくていいよ…タプティム、一分だけここに座りたいんだ"),epNpc("ニン兄ちゃん","…座ってろ","nil")]}],
 i5:[{t:"ナーガの人たちを、正面から追い返す",fx:{amor:.04}},
  {t:"先に、先生のサンドバッグを車から下ろすのを手伝う",fx:{amor:.06,bmor:.06},then:[epN("ジムのみんなで、サンドバッグを一つずつ下ろした。ナーガの人たちは、最後の一つが元の場所に吊られるまで、黙って見ていた")]},
  {t:"タプティムがミットを蹴って、父のキックを先生に見せる",need:"tabtim",fx:{amor:.12},then:[epN("老先生はタプティムのキックを三回見て、泣きながら笑った。「親父さんにそっくりだ。左足が少し浮くところまでな」")]}],
 s1:[{t:"店の中で座って、集金に来るのを待つ",fx:{amor:.04}},
  {t:"フアイ姐さんに、一袋ぶんの一バーツ硬貨で払ってもらい、時間を稼ぐ",fx:{bmor:.08,allySk:1},then:[epNpc("フアイ姐さん","ちゃんと全部数えておくれよ。あたしは三晩かけて数えたんだからね"),epN("集金係は汗だくで硬貨を数えた。店じゅうのお客が笑った")]},
  {t:"ファーが店の入口に立ちふさがる",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"ファー、十歳の時も、こうやって学校の門の前に立ったの…「明日、ファーが自分でお金持ってくる」って"},{n:"fah",l:"casual",t:"今日はもう、明日なんてない。姐さん、一バーツも払わなくていいから"},epNpc("フアイ姐さん","お嬢ちゃん…あんた、虎みたいな立ち方だね"),epN("集金係は店の前で足を止め、ファーの腕の虎の模様をしばらく見つめてから、代わりに自分たちの選手を呼んだ")]},
  {t:"チャバーが南部の言葉で、早口でまくしたてる",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","…この店からは一バーツも取らせない。とっとと失せな"),epN("外国人の男二人は一言もわからなかった。でも、全部伝わった")]}],
 s2:[{t:"ジムのみんなで、マリのお母さんの家の前を守る",fx:{amor:.05}},
  {t:"ピックアップを追って、港で待ち伏せる",fx:{skip:1},then:[epN("ジムは港でピックアップに追いついた。二人目の運転手はまだ車の中だ。一方、マリの家では、お母さんが一人で番をしている")],wx:[epNpc("マリのお母さん","…お母さん、カレーの鍋を抱えて、一晩中縁の下で待ってたのよ")]},
  {t:"マリがチャバーを連れて家に入る",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"チャバー…この家には、まだチャバーの寝る場所があるのよ。お母さん、一度も片づけてないの"},epC("south","sad","…うん")]}],
 s3:[{t:"木箱の陰に隠れて待ち、船が着いたところを襲う",fx:{bmor:.08}},
  {t:"先に水上警察へ通報して、ディーマを焦らせる",fx:{skip:1,rep:1},then:[epN("湾の入口から水上警察のサイレンが響いた。船員は高速艇で逃げ出す。ディーマは自分で戦うしかなくなった")]},
  {t:"チャバーが船のエンジン音を聞いて、誰がどの船にいるか当てる",need:"chaba",fx:{intel:1},then:[epC("south","angry","…左の船は音が大きい、人が多い。右は静か。ディーマは右の船だ")]}],
 s4:[{t:"影絵芝居の幕の裏のリングへ、正面から上がる",fx:{amor:.04}},
  {t:"人形遣いに頼んで、船を奪うならず者の話を演じてもらう",fx:{amor:.06,bmor:.08},then:[epN("白熊の影絵が幕に現れると、広場じゅうが野次を飛ばした。後ろにいた一味の男たちが後ずさりする")]},
  {t:"チャバーが自分で影絵の語りをする",need:"chaba",fx:{amor:.12},then:[epC("south","happy","…白熊は船を奪った。でも、海が許さない"),epN("広場じゅうが笑った。チャバーの語りはゆっくりだけど、一言一言が効いた")]}],
 s5:[{t:"いつもどおり店を開けて、向こうから来るのを待つ",fx:{amor:.04}},
  {t:"先にエイミー先生に、一味の音声メッセージを訳してもらう",fx:{intel:1,allySk:1},then:[epNpc("エイミー先生","左利きの人が先に出て、大きい人はローキックを狙うって言ってるわ")]},
  {t:"先にチャバーがお父さんに電話する",need:"chaba",fx:{amor:.12},then:[epNpc("チャバーの父","店が開けられるなら、開けなさい…店が閉まっても、お父さんにはまだ娘がいる"),epC("south","sad","…うん")]}],
 c1:[{t:"偽動画の撮影現場に、正面から乗り込む",fx:{amor:.04}},
  {t:"オートさんにずっと生配信してもらい、視聴者に全部見せる",fx:{bmor:.08,rep:1},then:[epN("オートさんの配信は五分で視聴者が一万人を超えた。偽の撮影班が、手でカメラを隠そうとしている")]},
  {t:"アリシアが、自分に扮した役者の隣に立ちに行く",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. その髪型、すてきですね。でも私、片方だけのピアスはしたことないんです"),epN("偽物の役者が青ざめ、撮影班全員の動きが止まった")]}],
 c2:[{t:"ブレーキのワイヤーを切った犯人を、すぐ追いかける",fx:{amor:.05}},
  {t:"リンに、テント前のカメラとファンの動画を照らし合わせてもらう",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"212コマ目。緑の帽子の人が自転車のそばにかがんでいます…このファンの動画なら、顔がはっきり見えます"},epC("central","happy","ロッブリー流の賢さ、数字版ですね"),{n:"rin",l:"casual",t:"…カメラ版の間違いですよ"},epN("ジムは手を下した本人のところへ、まっすぐ向かった。仲間の一人は先に逃げていた")]},
  {t:"どの会場でも自分を撮っていた人を、メイベルに指さしてもらう",fx:{bmor:.08},then:[epNpc("メイベル","あの人…と、あの人。三か月間、どの会場でも見てる顔","mabelle")]}],
 c3:[{t:"サセンたちを浜辺におびき出す",fx:{amor:.04}},
  {t:"こっそり楽屋を移して、誰が気づくか見る",fx:{intel:1},then:[epN("十分もしないうちに、ペンライトを持った人が新しい部屋の前に現れた。予定は本当に、内部の人間から漏れていた")]},
  {t:"アリシアが、自分から相手の前へ出ていく",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","どうぞ、撮ってください。私が怖がっていないって、はっきり写して")]}],
 c4:[{t:"約束どおり、駐車場へ下りる",fx:{amor:.04}},
  {t:"先に、ホテルの警備員に出口を閉めてもらう",fx:{bmor:.1},then:[epN("駐車場の扉が一枚ずつ閉まっていく。サセンのリーダーは一度だけ出口を振り返り、笑ってごまかした")]},
  {t:"アリシアが生配信をしながら下りていく",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","みなさん、今夜は一年間ずっと私をつけてきた人たちを、お見せします"),epN("視聴者は増える一方。駐車場のペンライトが、一本また一本と消えていった")]}],
 c5:[{t:"子どもを撮っている人を、コートから追い出す",fx:{amor:.04}},
  {t:"先に、ミニーに子どもたちを更衣室へ連れていってもらう",fx:{amor:.08},then:[epNpc("ミニー","みんな、部屋に入って。ボールは片づけなくていいよ、あとでやっておくから")]},
  {t:"先に、アリシアがミニーの隣で膝を抱えて座る",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","ミニー…あなたは、何も悪くないからね"),epNpc("ミニー","…わかってる。でも、もうちょっとだけ、こうしていさせて")]},
  {t:"プロイが子どもたちを連れて、コートの反対側のレーンへ走りに行く",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"このレーンの線はね、父さんがみんなみたいな子のために引いたことがあるんだ…出遅れた人は、走り直しだよ"},{n:"ploy",l:"casual",f:"angry",t:"あのカメラは見なくていい。ゴールだけ見て"},epN("子どもたちは反対側へ走っていった。カメラを持った人に残ったのは、空っぽの観客席だけ")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"最後の一組の前に、バイブアの父がファイルを開いた…どの証拠を先にロン兄貴に見せる？",best:3,
  good:[epNpc("ロン兄貴","…このサイン","hialong"),epC("north","angry","どのページにも親分のサインがあります。でも、ロン兄貴の名前は一枚もない…最初から、あなたを切り捨てるつもりだったんですよ"),epN("ロン兄貴は二階のVIPルームを長いこと見つめ、それからゆっくり上着を脱いで、ロープに掛けた")],
  meh:[epNpc("ロン兄貴","そんなものは、もう見た。それで俺が負けるわけじゃない","hialong")]},
 isan:{q:"メインの前に、タプティムが一分だけマイクをもらった…どの証拠をカメラに見せる？",best:1,
  good:[epN("タプティムが、十三歳の子の診断書をスタジオの大画面に映した。視聴者のメッセージが殺到し、システムが落ちた"),epNpc("ペット兄ちゃん","…国じゅうが見たよ","phet"),epN("ナーガのスカウト長が調整室を振り返った。映像を切れと言える人は、誰もいない")],
  meh:[epN("タプティムがファイルを画面に映した。戸惑う視聴者もいて、調整室は急いでCMに切り替えた")],
  note:{3:[epC("isan","sad","…この手紙はニン兄ちゃんのだ。タプティム、兄ちゃんに自分で読んでもらうまで取っとく。画面には出さないよ")]}},
 south:{q:"ボリスとのメインの前に、チャバーの兄が無線を握った…どの証拠を港じゅうに流す？",best:2,
  good:[epN("港じゅうの無線から、マットさんの声が響いた。「この目で見た。奴らが船を奪った夜、わしはあそこにいた」"),epN("ラワイの漁師たちが、雨の中で一斉に立ち上がった。ボリスはあたりを見回した。初めて、彼が小さく見えた")],
  meh:[epNpc("チャバーの兄","聞いちゃいねえ…雨の音で全部消えちまう")]},
 central:{q:"メインの前、舞台裏でミントがタブレットを持っている…どの証拠を配信に流す？",best:3,
  good:[epN("アユタヤの広場にクリット氏の声が響いた。「クビになっても、バンドの共有カレンダーはまだ開けるんだよ」"),epN("配信のコメントが一瞬止まり、それから一気に一万件を超えた。サセンのリーダーの笑顔が、初めて消えた")],
  meh:[epN("証拠が配信の画面に映り、視聴者がハートを送った。でもサセンのリーダーは、まだカメラに笑っている")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"何も見せなくていい。拳で語ろう",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("ジムのみんなが同時にうなずいた。もう誰も、何も言わなかった")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"お父さんから知らせがありました…ジンロンの手下が戻ってきたそうです。本人じゃなくて、誰かの影に隠れて",
 isan:"マネージャーさん…タプティム、手伝ってほしいことがあるんだ。イサーンの子どもたちとナーガリーグのこと。それと…ニン兄ちゃんのこと",
 central:"あの…サセンが戻ってきました。今度は私だけじゃなくて、友達までつけ回してるんです",
 south:"…バーは閉まった。でも、熊はまだ死んでない。あの高速艇の音、また聞こえるんだ"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`最初の話が待つ場所：${where} · 旅の計画で行き先に選べる：${where}（旅の計画画面に 📜 の印がある）`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · 次の話の場所：${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`マネージャーさん…村の人たちが待っています。場所は${w}。心配で、眠れません`,isan:w=>`マネージャーさん！まだ待ってる人たちがいるよ。場所は${w}。タプティム、もう荷物まとめたよ`,
 south:w=>`…${w}が、まだ待ってる`,central:w=>`あの…まだ終わっていない件があります。場所は${w}。毎晩ニュースを確認しています`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["もうひとつ、聞きたいことがあって…もしシリチャイジムで練習したい、カティの隣で戦いたいって言ったら、受け入れてくれますか？","シリチャイジムで…いつか、一緒に練習したいです。でも、まだお願いする勇気がなくて"],
 isan:["マネージャーさん…タプティム、シリチャイジムに移ってもいい？父ちゃんがね、うちを助けてくれたジムのために戦ってこいって","タプティム、マネージャーさんのジムに行きたいんだ…でも、もうちょっと仲よくなってからね！あはは"],
 south:["…シリチャイジムに行く。マネージャーが受け入れてくれるなら","…シリチャイジム、行きたい。でも、まだその時じゃない"],
 central:["あの…友達を守ってくれたジムのために戦いたいんです。シリチャイジムに行ってもいいですか？","いつか、あなたのジムに行きたいです…今は、もっと仲よくなってからにさせてください"]};
const EP_CUP={north:"でも、北部のカップはまだ私のものですよ…先に勝ち取ってください。そしたらシリチャイジムのこと、考えます",isan:"でもイサーンのカップは、まだタプティムのものだよ！先に取りに来なよ、あはは",
 south:"…南部のカップはまだここにある。先に取りに来な",central:"でも中部のカップは、まだ私のものです…先に勝ってから、お話ししましょう"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("先に彼女のカップを勝ち取ろう。そうすれば、向こうからジムに来たいと言ってくる")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("来週、彼女から契約の手紙がジムに届く"):epN("まだ親密度が足りない · 出かける、チャットする、旅に連れていくを重ねると、向こうから言ってくる")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"証拠はそろいました…でも、北部のカップはまだ決着がついていません。先にリングで勝ってください。それから、一緒に黒幕を片づけましょう",
 isan:"そろったよ！でもイサーンのカップは、まだタプティムのところだ。先に取りに来て、それからナーガのリングをぶっ壊しに行こう！",
 south:"…証拠はそろった。でも、南部のカップはまだ決まってない。先に戦おう。熊のところへは、それから一緒に行く",
 central:"証拠はそろいました…でも、中部のカップはまだ私のものです。先に勝ってください。それから、一緒に配信に出ましょう"};
const EP_RIVAL={n1:["north","カップの決着は、いずれリングで…でも、今はこのことを先に手伝ってください"],i1:["isan","イサーンのカップは、まだ取り合いの最中だけどさ、あはは。でも、子どもたちのことはカップより大事なんだ"],
 s1:["south","…南部のカップは、あとで戦えばいい。こっちが先"],c1:["central","リングの上では、まだライバルです…でもリングの外では、あなたのジムを信じています"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&/^ค่ายศิริชัยเปิดสาขา/.test(x.t||""));if(k>=0)L[k]=epN(`家族から：${RG[r].champ}が土地を取っておいてくれた · 支部はナーガリーグ優勝後に開ける`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"カティ",mali:"マリ",ploy:"プロイ",rin:"リン",fah:"ファー"};
{const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p);if(!e)continue;
  const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need));if(!w)continue;const nm=G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||"";
  h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 待っている話がある</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 待っている話がある · ${esc(nm)}も行きたいはず</small>`);}}catch(x){}
  /* v1.91.481: chapters no longer wait for the belt, so a province still showing its distance gets the scroll too */
  try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]):"";
    h=h.replace(`data-v="${p}">${esc(D.name)}<small>${D.km} km</small>`,`data-v="${p}">${esc(D.name)}<small class="ep-due">${D.km} km · 📜 待っている話がある${nm?` · ${esc(nm)}も行きたいはず`:""}</small>`);}}catch(x){}return h;};}
