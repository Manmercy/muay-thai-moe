/* v1.91.360 (Man, 8 Dec): women's Muay Thai, the real story behind the game — and a proper celebration when the camp wins the province.
   Real events are told with made-up stadium and camp names, the way the rest of the game does it.
   Hooks: newsItems (ui.js) · startLine (data.js) · EV_MUST (ui.js) · quiz questions pushed into QS_Q. */

/* ---- news bar: one item every third week ---- */
const WMT_NEWS=[
 "都の大きなムエタイ会場が、数十年ぶりに初めて女子の階級を設けると発表。切符を求めるファンの列が道路まで続いた",
 "今年の大きな大会は、女子王者の賞金が男子王者と同じに。ベテランの師範は「昔は、こんな日が来るなんて誰も信じなかった」",
 "県ムエタイ協会が初の女性審判講習を開講、二日で満席に",
 "県内の多くのジムが女子ムエタイ教室を開き、新しい生徒がほぼ倍に",
 "一部のお祭りのリングでは今も女子選手にロープの下をくぐらせている。ネットで一晩中議論に",
 "七十歳の師範が語る。「昔は女がリングに触ることすら禁止だった。今日、私の弟子が女子王者になったよ」",
 "タイの女子選手がまた世界王座を獲得。海外のリングの真ん中でのワイクルーの写真がSNSで広まる"];
function wmtNews(G){if(!G||(G.week||0)%3!==0)return null;const i=Math.floor(((G.season||1)*17+(G.week||0))/3)%WMT_NEWS.length;return WMT_NEWS[i];}

/* ---- ring call: now and then, round 1 of a proper bout ---- */
const WMT_CALL=["この試合は女子ムエタイです、みなさん！昔は女性がリングに触ることも許されませんでした。今日はメインイベントです！",
 "女子の試合は添え物だなんて誰が言いました？今夜は本物が見られますよ！",
 "両陣営の女子選手が、堂々とロープを越えてリングに上がりました！今の時代、リングはみんなのものです！"];
const WMT_TIERS={local:1,district:1,semi:1,final:1,special:1};
function wmtCall(F){if(!F||F.round!==1||!WMT_TIERS[F.tier])return "";const id=(F.A&&F.A.f&&F.A.f.id)||"",h=((F.week||0)*7+id.length*3+((F.B&&F.B.f&&F.B.f.id)||"").length)%9;
  return h===0?WMT_CALL[((F.week||0)+id.length)%WMT_CALL.length]+" ":"";}

/* ---- quiz show: real history, checked against news and the Ministry of Culture ---- */
if(typeof QS_Q!=="undefined"&&Array.isArray(QS_Q)&&QS_Q.length>=3){QS_Q[1].push(
 ["タイの「ムエタイの日」は何月何日？",["2月6日","3月17日","4月13日","5月1日"],0,"「ムエタイの父」と呼ばれるスア王（虎王）が即位した日です"],
 ["「ムエタイの父」とたたえられている王は？",["スア王（虎王）","ラームカムヘーン王","タークシン王","ナーラーイ王"],0,""]);QS_Q[2].push(
 ["ラチャダムヌンは、女子選手の試合を初めて認めるまで、およそ何年間禁止していた？",["およそ77年","5年","禁止したことはない","200年"],0,"タイ最初のムエタイスタジアムは、RWSの大会で女子の試合に門戸を開きました"],
 ["2023年のRWSで、女子王者の賞金は男子王者と比べてどうだった？",["まったく同じ","半分だけ","賞金なし","代わりに贈り物"],0,"トーナメント王者の賞金は、どちらも300万バーツでした"],
 ["一部のリングの古いしきたりで、女子選手はどうやってリングに上がった？",["いちばん下のロープをくぐる","いちばん上のロープを越える","コーナーの柱を登る","リングごと飛び越える"],0,"女性がリングのロープの上を越えてはいけない、という古い信仰のためです"]);}

/* ---- the championship parade (each year the camp wins the province) ---- */
const WMT_RING={pailin:"ラボには何でもグラフがあります。今のこの歓声以外は…プロイ、姉さん、やったよ",prod_B:"この光景、私の代わりに覚えておいて…手が震えて、描けない",kati:"おじいちゃん…わたし、ここまで来ました！マネージャー！やりましたよ！",
 mali:"お母さん、絶対に配信見てますよね！お母さん〜、マリ、チャンピオンになりました〜！",
 rin:"すべて計画通りです…涙以外は。これは計画にありませんでした",
 ploy:"このベルト、思ったより重い…一年間、隣に立っててくれたみんなにあげる",
 fah:"見たでしょ！ファーがいちばん強いって言ったじゃない！…マネージャー、今ファーの顔見ないで！"};
const WMT_PARADE={pailin:"十五歳の時から、荷台に座ったことがありませんでした。この風が、こんなに気持ちいいなんて、忘れていました",prod_B:"道の両側で、みんなが手を振ってる。数えきれない…今日は、数えなくてもいい",kati:"子どもの頃、この荷台に乗ってお祭りの試合に行ってたんです。今日は、ベルトと一緒に帰ってきました…",
 mali:"マリ、手を振りすぎて腕が疲れました〜。またカノムクロックをくれたのは誰ですか〜！",
 rin:"道の両側に、およそ三百人…いえ、もう数えきれません",
 ploy:"こんなふうに手を振ってもらうの、全然慣れない…でも、悪くないね",
 fah:"みんなファーに手を振ってる！…ファーにじゃないの？いいわよ、うちのジムにってことで！"};
function wmtChamps(G){return Object.values(G.champ||{}).filter(id=>G.F[id]&&G.F[id].camp==="player");}
/* v1.91.362 (Man, 8 Dec): the parade is the spectacle now — the ring moment already plays in the belt award, so this is the next day:
   a flower-decked pickup, klong yao drums, the whole tambon at the temple ground, and a painted picture of her that you only see by winning */
function champParadeSteps(G){const ids=wmtChamps(G);if(!ids.length)return [];const c=ids[0],
  times=(G.honors||[]).filter(h=>h.kind==="province"&&h.id===c).length;
  const cgOf=id=>`cg_champ_${id}`,hasCG=id=>["kati","mali","rin","ploy","fah","pailin","prod_B"].includes(id);
  const out=[{inject:G=>{try{AU.startMusic("parade");}catch(e){}G.champCG=G.champCG||{};ids.forEach(id=>{if(hasCG(id))G.champCG[id]=G.season||1;});return [];}},
   G.casual?{n:"nar",bg:"market_morning",t:`翌朝、${G.casual.camp||"ジム"}の人たちが、スピーカーを積んでマリーゴールドで飾りつくしたトラックで、ジムの前まで迎えに来た。荷台のクルー・デーンは、来たくなかったという顔をしているくせに、降りようとしなかった`}:{n:"nar",bg:"market_morning",t:times>1?"翌朝、トラックの行列がまた町に入ってきた。今年は町の人たちが、前の晩から横断幕と花輪を用意して待っていた":"翌朝、ワンおじさんのバイクタクシーが、スピーカーを積んでマリーゴールドで飾りつくしたトラックを先導した。テーウおばさんはソムタム屋の前で布を振っている"},
   {n:"nar",bg:"temple",t:"行列がお寺の広場に入ると、長太鼓の楽隊がドン、ドン、ティンと迎えた。町じゅうの人が道の両側に出てきて、顔が見えなくなるほど花輪をかけ合った"}];
  ids.forEach((id,k)=>{const cg=hasCG(id)?cgOf(id):null,st=x=>cg?{...x,cg}:x;
   out.push(st({n:id,f:"happy",l:"fight",t:WMT_RING[id]||(k?"二つの階級で二本のベルト。同じジムです！":"信じてくれたみなさん、ありがとうございます！このベルトは、シリチャイジムのものです！")}),
    st({n:id,f:"flustered",l:"fight",t:WMT_PARADE[id]||"町の人がこんなに待っていてくれるなんて、思わなかった…"}));});
  out.push({n:"coach",t:times>1?"泣いてもいいが、先に全員に手を振ってこい…今年は、去年より少なめに泣いてくれると助かる":"泣くな。先に全員に手を振ってから、お堂の裏で泣いてこい"},
   G.casual?{n:"nar",bg:typeof qcHome==="function"?qcHome(G):"camp",t:`行列は${G.casual.camp||"ジム"}の前に戻ってきた。みんなで押し合いながら集合写真を撮る。あなたは雇われトレーナーがよく立つ、いちばん端にいた…でも、${G.F[c].name}が腕を引いて、写真の真ん中に連れていった`}:{n:"nar",bg:"camp",t:"行列がシリチャイジムの看板の前で止まった。チャンピオンベルトは栄誉のコーナーに飾られ、みんなで練習リングの前に押し合って集合写真を撮った"},
   {inject:()=>{try{if(typeof UI!=="undefined"&&UI){UI.ccard=UI.ccard||{mood:"sunset",theme:"dex",lineup:1};UI.ccard.theme="gold";UI.ccard.lineup=1;}}catch(e){}try{AU.startMusic("hub");}catch(e){}return [];}},
   {n:"nar",t:G.casual?"📸 優勝祝いの写真を栄誉の殿堂に保存しました":"📸 優勝祝いの写真を栄誉の殿堂に保存しました · ジムの前の 📸 をタップすると、「王者の金」テーマのジムカードを保存して友達に自慢できます"});
  return out;}

/* ---- Grandpa Chai took in girls when no camp would ---- */
function wmtChaiSteps(){return [
 {n:"nar",bg:"night",t:"練習後のある夜、クルー・デーンが木の額の古い写真を拭いていた。チャイじいさんの隣に、ぶかぶかのムエタイパンツをはいた小さな女の子が立っている"},
 {n:"coach",t:"チャイじいさんが女の子を受け入れ始めた時、郡じゅうが笑ったもんだ。あの頃のジムは取らんかった。女にはロープに触らせん会場さえあったからな"},
 {n:"coach",t:"カティの代になっても、まだ笑うやつはおった。チャイじいさんは誰とも言い争わん。ただ「拳は、誰が打ったかなんて聞きやせん」と言っただけだ"},
 {n:"kati",f:"flustered",l:"casual",t:"先生！またその話ですか…"},
 {n:"kati",f:"sad",l:"casual",t:"初めてお祭りで戦った時、いちばん下のロープをくぐって上がらされました。女はロープを越えちゃいけないからって。恥ずかしくて、顔の感覚がなくなりました"},
 {n:"kati",f:"happy",l:"casual",t:"ジムに帰ってきたら、おじいちゃんがわたしの手を引いて、練習リングのいちばん上のロープを越えさせてくれたんです。「このジムでは、お前はいつだって越えていい」って"},
 {n:"coach",t:"だからこのジムはこうなんだ。よそで断られた女の子を、チャイじいさんは全部引き受けた"},
 {choice:[
  {t:"チャイじいさんって、思ったより進んだ人だったんだね",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"はい！…それで、今その役目はマネージャーのものですよ"}]},
  {t:"これからはどのリングでも、みんなにロープを越えてもらう",fx:G=>add(G,"kati","trust",3),then:[{n:"coach",t:"言うのは簡単だ…だが、うちが王者を十分に出せば、どこのリングも道を開けるしかなくなる"}]}]},
 {n:"nar",t:"古い写真は元の場所に掛け直された。誰もくぐらされたことのない、練習リングのロープの隣に"}];}

if(typeof EVENTS!=="undefined")EVENTS.push(
 {id:"champ_parade",annual:true,pri:90,look:"fight",bg:"market_morning",parade:true,when:G=>G.week>=49&&wmtChamps(G).length>0,steps:[{inject:G=>champParadeSteps(G)}]},
 {id:"chai_girls",pri:20,look:"train",bg:"night",when:G=>(G.season||1)===1&&G.week>=9&&G.week<=40&&!!(G.seen&&G.seen.prologue)&&inCamp(G,"kati"),steps:wmtChaiSteps()});
