/* v1.91.249 (Man): Arc 3 in one year, right after the Golden Tiger — Pailin comes to take Ploy to Vector.
   Vector has what our camp doesn't (a knee surgeon, a lab, a national stage) and Pailin means it kindly; the family leans her way.
   The player can't win the argument with money or orders — only by showing, scene after scene, that here Ploy gets to be herself.
   G.vec.stay (0–100, starts 50) is where Ploy's heart sits. Two data challenges (Night, Vega), then the sisters fight at home in Korat:
   Ploy wins → she stays · Pailin wins but Ploy's heart is here (stay ≥ 60) → Pailin lets her go · otherwise Ploy keeps her word and
   spends sixteen weeks at Vector, then comes home on her own. Seeds for Arc 4: the green-gold sponsor on Vector's van, a call Pailin won't take.
   Saves that were already in the old two-year Vector story (or with no Ploy in camp) keep that version (G.vec.legacy). */
TIER.vec={name:"ベクター挑戦戦",win:16000,lose:7000,rep:3};
TIER.vecfin={name:"姉妹対決 · コラートのリング",win:30000,lose:12000,rep:5};
const VEC_OLD=["y4_pailin_arrive","y4_pailin_sister","y4_pailin_warning","y5_vector_arrive","y5_vector_fighters","y5_vector_contract","y5_vector_challenge","y5_vector_resolve"];
function vecInit(G){if(G.vec)return G.vec;const seen=k=>!!(G.seen&&G.seen[k]);
  G.vec=(VEC_OLD.some(seen)||arcYear(G,"vector")>=2||!inCamp(G,"ploy")||(G.week||1)>8)?{legacy:1}:{stay:50,start:absWeek(G)};return G.vec;}
/* v1.91.254 (Man): Arc 3 counts its own weeks — it starts eight weeks after the Golden Tiger arc closes, whatever the calendar says */
const sOfAbs=a=>Math.ceil(a/52);
const vecW=G=>{const V=G.vec;if(!V)return 0;const st=V.start!=null?V.start:((G.arcs&&G.arcs.vector||G.season||1)-1)*52+1;const w=absWeek(G)-st+1;return w>1&&typeof upgOn==="function"&&upgOn()?Math.floor((w-1)*1.6)+1:w;}; /* v1.91.557 (Man 26 Dec): Pailin's chapter runs 1.6x faster; the weeks left to book the sisters' bout stay as they were (54 -> 66, 50 -> 62) */
function vecWeekly(G){if(G.vec||!inCamp(G,"ploy")||typeof tgF!=="function")return;const F=tgF(G);if(!F.tgEnd||absWeek(G)<(F.tgEndAbs||0)+4)return;
  G.arcs=G.arcs||{};if(G.arcs.vector==null)G.arcs.vector=G.season||1;G.vec={stay:50,start:absWeek(G)};if(typeof ensureVector==="function"){ensureVector(G);if(typeof lateSeasonOpposition==="function"){G.flags.oppositionSeason=0;lateSeasonOpposition(G);}}}
const vecNew=G=>!!(G.vec&&!G.vec.legacy);
const vecLeg=G=>!G.vec||!!G.vec.legacy;
const vecOn=G=>vecNew(G)&&!G.vec.end&&vecW(G)>=1;
const vecSettled=G=>!G.vec||!!G.vec.legacy||!!G.vec.end;
const vecPost=G=>vecLeg(G)?arcYear(G,"vector")>=3:!!G.vec.end2&&(G.season||1)>sOfAbs(G.vec.end2Abs||G.vec.endAbs||1);
const vecSeen=(G,k)=>!!(G.seen&&G.seen[k]);
const vecAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const vecWeek=(G,a,b,max)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=(max||46)&&!isBooked(G,b,w)&&!isBooked(G,a,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
function vecBook(G,a,b,n){const wk=vecWeek(G,a,b,n==="fin"||n==="re"?48:46);if(!wk)return false;const tier=n==="fin"||n==="re"?"vecfin":"vec",T=TIER[tier];
  G.bookings.push({id:`vc${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier,rounds:5,win:T.win,lose:T.lose,vc:n});return wk;}
/* Ploy's heart: a line only when it moves enough to notice */
const vecMove=n=>({fx:G=>{const V=G.vec;if(V)V.stay=Math.max(0,Math.min(100,(V.stay??50)+n));}});
const vecFeel=n=>n>=5?{n:"nar",t:"（プロイの心がシリチャイに傾いた）"}:n<=-5?{n:"nar",t:"（プロイの心がベクターに傾いた）"}:null;
const vecThen=(n,arr)=>[vecMove(n),...arr,...(vecFeel(n)?[vecFeel(n)]:[])];
/* who answers each data challenge: Night takes our best A who isn't Ploy, Vega our best B */
function vecPair(G,n){const op=G.F[n===1?"vector_A":"vector_B"];if(!op)return null;const div=n===1?"A":"B";
  const me=roster(G).filter(f=>f.div===div&&f.id!=="ploy"&&vecAv(G,f.id)).sort((x,y)=>ovr(y.a)-ovr(x.a))[0];return me?{a:me.id,b:op.id}:null;}
const vecOdds=(G,p)=>Math.round(Math.max(56,Math.min(88,62+(ovr(G.F[p.b].a)-ovr(G.F[p.a].a))*9)));
function vecRecord(G,b,res){const V=G.vec;if(!V)return;V.done=V.done||[];if(V.done.includes(b.id))return;V.done.push(b.id);
  if(b.vc==="fin"){V.fin=res==="W"?"W":"L";return;}if(b.vc==="re"){V.re=res;return;}V["r"+b.vc]=res;if(res==="W")V.stay=Math.min(100,(V.stay??50)+4);}
function vecResultScene(G,b,win){if(!b||!b.vc||b.vc==="fin")return null;
  if(b.vc==="re")return win==="A"?[{n:"nar",t:"最後の鐘が鳴った。プロイは立ち、パイリンはロープにもたれて座って笑っている。一勝一敗"},{n:"pailin",f:"happy",t:"…これで引き分け。来年、決着をつけましょう"},{n:"ploy",f:"happy",l:"fight",t:"来なよ、姉さん"}]
   :[{n:"nar",t:"またパイリンの勝ち。今度は二人一緒にリングを下りた。もう誰も、どこへも移らなくていい"},{n:"ploy",f:"pout",l:"fight",t:"来年"},{n:"pailin",f:"happy",t:"来年"}];const W=win==="A",me=G.F[b.a],n=b.vc;
  return W?[{n:"nar",t:`ベクターの予測の紙はまだ折られたまま、${me.name}のズボンのポケットにある。紙の隅は汗で濡れ、数字がにじんでいた`},
     {n:"npc",who:n===1?"ナイト":"ヴェガ",t:n===1?"…第三ラウンドでリズムを変えましたね。ファイルのどこにもない動きです":"私の脚はまだ大丈夫です。ただ、相手がグラフ通りに歩いてくれなかっただけで"},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"ほらね。姉さんの数字は、コーナーにいる人の気持ちを数えたことがない"}]:[])]
   :[{n:"nar",t:"審判がベクター側の手を上げた。メーサーは何も言わず、予測の紙をファイルにしまった。ベクターの誰も喜ばなかった。昨日から結果を知っていたみたいに"},
     ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:`…${me.name}いい試合だった。あの紙に書いてあったより、ずっと`}]:[])];}

/* ---------- the scenes ---------- */
const vecGap=(G,k,w)=>vecSeen(G,k)&&vecW(G)>=w;
EVENTS.push(
 /* 1 · the van at the gate (week 3) */
 {id:"vec_arrive",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecW(G)>=3&&!!G.F.pailin&&!isAway(G,"ploy"),steps:[
  {inject:G=>typeof tgDone==="function"&&tgDone(G)?[{n:"nar",t:"黄金虎との決着戦の横断幕は、まだ丸めてリングの横に立てかけてある。誰も捨てる勇気がなかった"}]:[]},
  {n:"nar",t:"朝七時、バンコクナンバーの黒と紫のバンが、ジムの門の前にじっと停まっていた。誰も降りてこない。プロイが朝のランニングから戻ってくるまでは"},
  {n:"nar",t:"車の横には、はがしきれなかったスポンサーのステッカーの跡があった。何かの尾のような形の、薄い緑と金の縁が残っている"},
  {n:"nar",t:"黒いコートの女性が降りてきた。長い髪を低く結び、左の手首には、大きすぎる男物の古い時計"},
  {n:"ploy",f:"surprised",l:"casual",t:"…パイリン姉さん"},
  {n:"pailin",f:"happy",t:"十一分四十秒。三年前より三十秒遅い。二つ目のカーブから、左膝に体重を乗せきれていません"},
  {n:"ploy",f:"angry",l:"casual",t:"来た途端に時間を計るの？父さんにそっくり"},
  {n:"pailin",f:"happy",t:"用があって来ました。喧嘩しに来たのではありません"},
  {n:"pailin",f:"happy",t:"パイリンです。バンコクのベクタージムの代表です。マネージャーさんに五分だけお時間をいただきたいです"},
  {n:"nar",t:"パイリンは紫のファイルを差し出した。一ページ目にはプロイの名前。その下に長い一覧が続く。膝の外科医、専属の理学療法士、ラボ、全国規模の試合日程"},
  {n:"pailin",f:"happy",t:"黄金虎が壊した膝は、ここでは治せません。機器も、医者も、お金もない。誰かを責めているのではありません。数字がそう言っているだけです"},
  {n:"pailin",f:"sad",t:"この膝で本気で戦えるのは、あと数年です。それを県の大会で使い切ってほしくないんです"},
  {n:"coach",t:"…たった五分で、ワシのジムに三つもケチをつけおったな"},
  {n:"nar",t:"プロイは何も言わなかった。目は姉ではなく、紫のファイルに向いていた",choice:[
   {t:"「プロイのことは、プロイが自分で答えるよ」",fx:G=>add(G,"ploy","trust",3),then:vecThen(5,[{n:"ploy",f:"flustered",l:"casual",t:"…ありがとう"},
     {n:"ploy",l:"casual",t:"ファイルは置いていって。読むから。でも、今日じゃない"}])},
   {t:"「プロイの膝なら、このジムがずっと守ってきたよ」",then:vecThen(2,[{n:"pailin",f:"happy",t:"何で守るんですか。冷たいタオルと、塗り薬ですか"},
     {n:"nar",t:"プロイは拳を強く握った。それでも、何も言い返さなかった"}])},
   {t:"先にファイルを読ませてもらう",nk:1,then:vecThen(-4,[{n:"pailin",f:"happy",t:"少なくとも、マネージャーさんは数字が読めるようですね"},
     {n:"nar",t:"プロイはあなたの手のファイルを必要以上に長く見つめ、それから先にジムへ入っていった"}])}]},
  {n:"nar",t:"パイリンは車に乗って去った。紫のファイルはジムの前のベンチに置かれたまま。その夜、プロイの部屋の明かりは二時までついていた"},
  {n:"nar",t:"翌週、ベクターは県のリングの一年分に出場登録した。Aクラスのナイトと、Bクラスのヴェガも連れて。スカウトのメーサーは、ムエタイ市場中に名刺を配り歩いた"}]},

 /* 2 · Night's challenge (week 6) */
 {id:"vec_ch1",pri:3,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",6)&&!!vecPair(G,1)&&!!vecWeek(G,vecPair(G,1).a,"vector_A"),steps:[{inject:G=>vecChallenge(G,1)}]},

 /* 3 · the parents come (week 10) */
 {id:"vec_home",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_arrive",10)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"朝五時、髪の真っ白な男の人が、ジムのランニングコースの横に立っていた。手には、塗装がはげて地金の見える銀色のストップウォッチ"},
  {n:"nar",t:"寮から走って出てきたプロイが、ちょうど出くわして、その場で立ち止まった"},
  {n:"ploy",f:"surprised",l:"casual",t:"…父さん"},
  {n:"npc",who:"プロイの父",t:"走れ"},
  {n:"nar",t:"プロイは走った。何周とも言われないまま、お父さんが時計を押すまで走り続けた。お父さんは、タイムを言わなかった"},
  {n:"nar",t:"パイリンは門のところに車を停めていた。プロイのお母さんが、三段の弁当箱と烏龍茶の水筒を持って降りてきた"},
  {n:"npc",who:"プロイの母",t:"パイリンにはまだ行かないでって言ったのよ。でもお父さんが、夜の十時から車に乗っちゃって。止めても聞かないの"},
  {n:"nar",bg:"kitchen",t:"ジムの食堂での昼食。お父さんがスプーンを置くまで、誰も紫のファイルのことを口にしなかった"},
  {n:"npc",who:"プロイの父",t:"姉さんのところへ行け。あそこには医者がいる"},
  {n:"ploy",f:"sad",l:"casual",t:"九時間も車に乗って、言いに来たのはそれだけ？"},
  {n:"npc",who:"プロイの父",t:"父さんは、長く話せん"},
  {n:"ploy",f:"sad",l:"casual",t:"十歳の時も長くは話さなかったよね。「遅い」「もう一回」「まだ足りん」。パイリン姉さんがバンコクへ行った時も、何も言わなかった"},
  {n:"ploy",f:"sad",l:"casual",t:"私の膝が切れた時、電話してきて、医者は何か月と言ったかって聞いた…それだけだった"},
  {n:"npc",who:"プロイの母",t:"プロイ…"},
  {n:"nar",t:"お父さんは席を立ち、ジムの前に出ていった。パイリンがあとを追う。お母さんはうつむいて皿を片づけた。手が震えて、弁当箱のふたがかちゃかちゃ鳴っていた"},
  {n:"nar",bg:"rooftop",t:"その夜、プロイは練習場の屋根に座って、チェンマイの街の明かりを見ていた。左膝をまっすぐ前に伸ばして"},
  {n:"ploy",f:"sad",l:"casual",t:"また家族が私の代わりに選んだ。十歳の時は、父さんが私は戦うんだって決めた。十五歳の時は、奨学金が出るからって、家が黄金虎へ行かせた"},
  {n:"ploy",f:"sad",l:"casual",t:"…嫌なのは、パイリン姉さんの言う通りかもしれないってこと。膝のことは"},
  {n:"nar",t:"何て言う？",choice:[
   {t:"「プロイを追い詰めるのはやめてって、お父さんに話してくる」",then:vecThen(-4,[
     {n:"ploy",f:"sad",l:"casual",t:"だめ。私の代わりに父さんと喧嘩しないで"},{n:"ploy",f:"sad",l:"casual",t:"…私の人生にいる人は、みんな私の代わりに話したがる。あなたまで、そうならないで"}])},
   {t:"「行っても残っても、ジムは怒らないよ。ただ一度くらい、プロイに自分で選んでほしい」",fx:G=>add(G,"ploy","trust",5),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"…そんなふうに言ってくれた人、今までいなかった"},{n:"ploy",l:"casual",t:"みんな、私に何かになってほしがる。何になりたいかって聞いてくれたのは、あなたが初めて"}])},
   {t:"「残ってよ。このジムにはプロイが必要なんだ」",fx:G=>add(G,"ploy","bond",3),then:vecThen(1,[
     {n:"ploy",f:"flustered",l:"casual",t:"…嬉しいよ。必要だって言ってもらえるのは"},{n:"ploy",f:"sad",l:"casual",t:"でも父さんも必要だって言うし、パイリン姉さんも必要だって言う。みんなが取り合う物でいるのに、疲れた"}])},
   {t:"「先にベクターを見に行ってもいいよ。本物を見て決めればいい」",fx:G=>add(G,"ploy","trust",3),then:vecThen(-4,[
     {n:"ploy",f:"surprised",l:"casual",t:"…行ったまま、帰ってこなくなるって怖くないの？"},{n:"ploy",f:"sad",l:"casual",t:"簡単に言うね"}])}]},
  {n:"nar",t:"翌朝、バンは空が白む前に出ていった。ジムの前のベンチに、烏龍茶の水筒が一つ置いてあった。書き置きはなかった"}]},

 /* 4 · the lab in Bangkok (week 14) */
 {id:"vec_lab",pri:4,look:"casual",bg:"vector_lab",when:G=>vecOn(G)&&vecGap(G,"vec_home",14)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"バンコクの真ん中、十四階のベクターのラボ。冷房が強くて、プロイは袖を手の先まで引っぱった。パイリンが自分で全部の部屋を案内した"},
  {n:"nar",t:"プロイは動きを測るカメラが六台ついたランニングマシンで走った。十分後、画面に左膝がオレンジの線で映った。着地の時、曲がる角度が三度ずれている"},
  {n:"pailin",f:"happy",t:"この三度のせいで、毎試合あとに痛むんです。手術で治せます。リハビリに六か月。そうすれば、残り三年ではなく、あと六年戦えます"},
  {n:"nar",t:"プロイは画面をじっと見つめた。自分の膝をこんなに細かく説明してくれた人は、今まで一人もいなかった"},
  {n:"nar",t:"次の部屋では、ヴェガが氷のバケツに足首を入れて座っていた。スタッフが一人、タブレットを持って立っている"},
  {n:"npc",who:"ベクターのスタッフ",show:[{id:"npc:vector_vega"}],t:"炎症の値はまだ赤じゃない。スパーリング、あと二ラウンドいけるよ"},
  {n:"ploy",f:"sad",l:"casual",t:"…その言葉、聞いたことがある。黄金虎で。膝が切れる前の晩に"},
  {n:"pailin",f:"angry",t:"ヴェガ、バケツから出て。今日はスパーリングなしです"},
  {n:"pailin",f:"sad",t:"数字が赤くないことは、痛くないという意味ではありません。チームには百回も言っています"},
  {n:"nar",t:"パイリンがスタッフと話している間に、メーサーが通りかかり、あなたの横で半秒止まって、折った紙を机に置いていった"},
  {n:"nar",t:"地方出身の選手十一人の名簿だった。どの名前も線で消されている。最後の欄には「退団 ― 検査不合格 · データは契約第九条により保存を継続」"},
  {n:"nar",t:"プロイはまだ自分の膝の映像を見ている。どうする？",choice:[
   {t:"ここの機器はうちのジムよりずっといいと、正直にプロイに言う",fx:G=>add(G,"ploy","trust",4),then:vecThen(3,[
     {n:"ploy",f:"surprised",l:"casual",t:"…あっさり認めるんだ"},{n:"ploy",l:"casual",t:"パイリン姉さんは、人のもののほうがいいなんて、一度も認めたことがないのに"}])},
   {t:"メーサーの名簿をプロイに見せる",fx:G=>{add(G,"ploy","trust",-1);add(G,"pailin","bond",-2);},then:vecThen(5,[
     {n:"ploy",f:"angry",l:"casual",t:"十一人"},{n:"ploy",f:"sad",l:"casual",t:"…パイリン姉さんには、私が自分で聞く。誰かに証拠を持ってきてもらわなくていい"}])},
   {t:"名簿はしまっておいて、プロイに全部を自分の目で見てもらう",fx:G=>{add(G,"ploy","trust",3);G.vec.list=1;},then:vecThen(4,[
     {n:"nar",t:"プロイはもう一時間ラボを見て回り、機器のことを全部聞いて、最後にヴェガの氷のバケツの前で立ち止まった"},
     {n:"ploy",f:"sad",l:"casual",t:"ここでは、痛い時に練習を続けろとは命令しない…続けていい理由が見つかるまで、測るだけなんだ"}])}]},
  {n:"nar",t:"帰り際、パイリンはエレベーターまで見送りに来た。手の中の携帯が二回震え、画面に「スポンサー」と出た。パイリンは電話を切った"},
  {n:"pailin",f:"happy",t:"十二階の選手寮。いちばん端の部屋が空いています。まだ誰も入れていません"}]},

 /* 5 · Vega's challenge (week 17) */
 {id:"vec_ch2",pri:3,look:"casual",bg:"night",when:G=>vecOn(G)&&vecGap(G,"vec_lab",17)&&vecSeen(G,"vec_ch1")&&!!vecPair(G,2)&&!!vecWeek(G,vecPair(G,2).a,"vector_B"),steps:[{inject:G=>vecChallenge(G,2)}]},

 /* 6 · the contract and the price (week 21) */
 {id:"vec_offer",pri:4,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_lab",21)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"黒と紫の封筒がマネージャー室に届いた。中には契約書の全文と、まだ日付のない小切手が一枚"},
  {n:"nar",t:"所属ジムへの補償金、三十万バーツ"},
  {n:"pailin",f:"happy",t:"（手紙）小さなジムが選手を一人失うのですから、補償を受け取るべきです。妹を買うのではありません。妹を見てくださった時間への支払いです"},
  {n:"coach",t:"三十万か…チャイじいさんも昔、こういう金を断ったことがある。ワシもまだ若くてな、一晩中言い争ったもんだ"},
  {n:"nar",t:"部屋のドアは少し開いていた。プロイがいつから外に立っていたのか、あなたは知らない",choice:[
   {t:"その場で小切手を破る。「このジムは人を売らない」",fx:G=>add(G,"ploy","bond",4),then:vecThen(8,[
     {n:"nar",t:"小切手は真っ二つになった。ドアが開き、そこにプロイが立っていた"},
     {n:"ploy",f:"sad",l:"casual",t:"破るの早すぎ。私が行きたいかどうか、まだ聞いてもないのに"},
     {n:"ploy",f:"flustered",l:"casual",t:"…でも、ありがとう。少しも迷わないでくれて"}])},
   {t:"「お金は関係ない。プロイに決めてもらう」",fx:G=>add(G,"ploy","trust",4),then:vecThen(6,[
     {n:"nar",t:"ドアが開いてプロイが入ってきた。小切手を手に取って眺め、封筒に戻した"},
     {n:"ploy",l:"casual",t:"パイリン姉さんは、私に三十万って値段をつけたんだ…父さんなら、まだ足りんって言うだろうな"},
     {n:"ploy",f:"happy",l:"casual",t:"引き出しにしまっておいて。まだ誰にも答えてないから。自分にも"}])},
   {t:"黙ったまま、小切手を見つめすぎる",fx:G=>{add(G,"ploy","bond",-5);G.vec.hes=1;},then:vecThen(-12,[
     {n:"nar",t:"足音がドアから遠ざかっていった。顔を上げた時には、もうプロイの髪の先しか見えなかった"},
     {n:"coach",t:"…今は追わんでいい。ワシもな、昔これで間違えたことがある"}])}]}]},

 /* 7 · the night the sisters say it all (week 25) */
 {id:"vec_storm",pri:5,look:"casual",bg:"camp_rain",when:G=>vecOn(G)&&vecGap(G,"vec_offer",25)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"日が暮れてからの大雨。黒と紫のバンが、約束もなくジムの前に停まった。パイリンが傘も差さずに降りてきた"},
  {n:"pailin",f:"angry",t:"前の試合、腫れている左膝で戦いましたね。映像を見ました。このジムは、どうしてそんなことをさせるんですか"},
  {n:"ploy",f:"angry",l:"casual",t:"私が選んだ。ここでは、自分で選べる"},
  {n:"pailin",f:"angry",t:"私に助けさせるより、ゆっくり自分を壊すほうを選ぶというんですか"},
  {n:"ploy",f:"sad",l:"casual",t:"助ける？姉さんは私が十三歳の時にバンコクへ行った。父さんとストップウォッチと一緒に私を置いて。毎朝五時、十年以上。一度だって試合を見に来なかった"},
  {n:"ploy",f:"sad",l:"casual",t:"私の膝が切れた時、黄金虎は一日で契約を破り捨てた。姉さんはどこにいたの"},
  {n:"nar",t:"パイリンは長く黙っていた。雨が髪の先を伝い、父の時計の文字盤に落ちた"},
  {n:"pailin",f:"sad",t:"あなたの膝の手術代は九万四千バーツ。お母さんは、自分の貯金だと言ったでしょう？"},
  {n:"ploy",f:"surprised",l:"casual",t:"…"},
  {n:"pailin",f:"sad",t:"体育教師の給料では、選手を二人は養えないんです、プロイ。私は十八歳で試合をやめて、バンコクのラボで働きました。家に、私より強い子がいたからです。もう一度リングに上がれたのは、自分のジムを持ってからでした"},
  {n:"pailin",f:"sad",t:"一度も見に行かなかったのは、見たら、自分が戦いたくなってしまうからです"},
  {n:"nar",t:"プロイは背を向けて、雨の中へ出ていった。誰も追わなかった。パイリンは、バンがクラクションを鳴らすまで軒下に立っていた"},
  {n:"nar",bg:"rooftop",t:"夜中の一時。雨はやんだ。プロイはずぶ濡れのまま、練習場の屋根のいつもの場所に座っていた"},
  {n:"ploy",f:"sad",l:"casual",t:"十年以上、パイリン姉さんを怒ってた。膝のお金を出してくれた人を、怒ってた"},
  {n:"ploy",f:"sad",l:"casual",t:"ベクターに行けば、借りを返せるのかも…そう聞くと、筋は通ってるよね"},
  {n:"nar",t:"何て言う？",choice:[
   {t:"「姉妹なんだから、人生を丸ごと渡して借りを返さなくてもいいんだよ」",fx:G=>add(G,"ploy","trust",4),then:vecThen(8,[
     {n:"ploy",f:"sad",l:"casual",t:"…姉さんも、返してとは言ってない。ただ、妹の膝を治したいだけ"},{n:"ploy",l:"casual",t:"お礼の仕方を見つけないと。自分を捨てるんじゃない方法で"}])},
   {t:"「プロイは誰にも渡さない。許さないよ」",then:vecThen(-5,[
     {n:"ploy",f:"sad",l:"casual",t:"…ほら。それ、パイリン姉さんにそっくり"},{n:"ploy",f:"sad",l:"casual",t:"みんな私をどこかにしまっておきたがる。場所が違うだけ"}])},
   {t:"「パイリンに返すお金なら、ジムも一緒に集めるよ」",then:vecThen(2,[
     {n:"ploy",f:"sad",l:"casual",t:"お金はいちばん簡単な部分だよ"},{n:"ploy",f:"sad",l:"casual",t:"…難しいのは、十年以上、怒る相手を間違えてたこと"}])},
   {t:"「行って気持ちが軽くなるなら、行きなよ」",fx:G=>add(G,"ploy","trust",2),then:vecThen(-6,[
     {n:"ploy",f:"sad",l:"casual",t:"…軽くなる、か"},{n:"nar",t:"プロイは短く笑った。少しも楽しそうではなかった"}])}]}]},

 /* 8 · mother comes alone (week 29) */
 {id:"vec_mom",pri:4,look:"casual",bg:"camp_day",when:G=>vecOn(G)&&vecGap(G,"vec_storm",29)&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"土曜の午後。プロイのお母さんが市場前の停留所で、一人で長距離バスを降りた。お茶の水筒と、豚皮揚げの袋を持って。来ることは誰にも言っていなかった"},
  {n:"nar",t:"ジムではプロイが、六人の小学生のミット蹴りを見ていた。一人が空振りして尻もちをつき、プロイが大きな声で笑うと、列の子どもたちもつられて笑った"},
  {n:"npc",who:"練習生の子",show:[{id:"ploy",l:"casual",f:"happy"}],t:"背の高いお姉ちゃん！もう一回！もう一回やらせて！"},
  {n:"nar",t:"お母さんは柵の外から長いこと見ていて、中に入ろうとしなかった。あなたが迎えに出ていくまで"},
  {n:"npc",who:"プロイの母",t:"あの子が練習しながら笑う声なんて、十歳の時から聞いてなかったわ"},
  {n:"npc",who:"プロイの母",t:"お父さんはひどい人じゃないの。怖いのよ。パイリンが試合をやめた時のグローブ、最初の一組を、今でもベッドの下にしまってるんだから"},
  {n:"npc",who:"プロイの母",img:"ploy_mom_cry",t:"どっちがいいのか、私にはわからないわ。お医者さんも機械もさっぱり。わかるのは、ここにいると、うちの子が笑えるってことだけ"},
  {n:"nar",t:"どうする？",choice:[
   {t:"中に入って、子どもに教えるプロイを近くで見ませんかと誘う",fx:G=>{G.vec.mom=1;add(G,"ploy","bond",3);},then:vecThen(6,[
     {n:"nar",t:"プロイが振り返ってマットの端のお母さんに気づき、蹴りが半拍止まった"},{n:"ploy",f:"flustered",l:"casual",t:"…母さん、いつ来たの。どうして言わないの"},
     {n:"npc",who:"プロイの母",t:"言ったら、笑うのをやめちゃうでしょう"}])},
   {t:"もう一度プロイの試合を見に来てほしいと頼む",fx:G=>{G.vec.mom=1;},then:vecThen(5,[
     {n:"npc",who:"プロイの母",t:"娘の試合は、もう何年も見てないの。心臓が持たなくて"},{n:"npc",who:"プロイの母",t:"…でも、あの子が自分で戦いたくて戦う試合があったら、一番前に座るわ"}])},
   {t:"プロイは実家よりここのほうが幸せだと伝える",then:vecThen(-4,[
     {n:"npc",who:"プロイの母",t:"…わかってる。言わなくてもいいのよ"},{n:"nar",t:"お母さんは停留所のほうへ引き返していった。お茶の水筒は手に持ったまま、誰にも預けなかった"}])},
   {t:"お母さんが静かに見ているのを、そのままにしておく",nk:1,then:vecThen(3,[{n:"nar",t:"お母さんは子どもたちが全員帰るまで見ていて、お茶の水筒を守衛所に預けた。娘には一言も声をかけずに"}])}]}]},

 /* 9 · Pailin calls it: the sisters fight in Korat (week 33) */
 {id:"vec_final",pri:5,look:"casual",bg:"camp",when:G=>vecOn(G)&&vecGap(G,"vec_mom",33)&&!G.vec.finOn&&absWeek(G)>=(G.vec.finNext||0)&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin,steps:[{inject:G=>vecFinalSteps(G)}]},
 {id:"vec_final_res",pri:6,look:"fight",bg:"final",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&(V.fin!=null||!G.bookings.some(b=>b.vc==="fin"));},steps:[{inject:G=>vecFinalResult(G)},{fx:G=>{delete G.seen.vec_final_res;delete G.seen.vec_final;}}]},
 /* the season ran out before the sisters met: Ploy's heart decides */
 {id:"vec_lapse",pri:5,look:"casual",bg:"night",when:G=>vecOn(G)&&vecSeen(G,"vec_mom")&&vecW(G)>=66&&!G.vec.finOn,steps:[{inject:G=>vecLapse(G)}]},
 /* 10 · after (two weeks on) */
 {id:"vec_after",pri:4,look:"casual",bg:"camp",when:G=>vecNew(G)&&(G.vec.end==="won"||G.vec.end==="kept")&&absWeek(G)>=(G.vec.endAbs||0)+2&&!isAway(G,"ploy"),steps:[{inject:G=>vecAfter(G)}]},
 /* Ploy comes home from her sixteen weeks */
 {id:"vec_back",pri:5,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&!isAway(G,"ploy")&&inCamp(G,"ploy"),steps:[{inject:G=>vecBack(G)}]}
);

function vecChallenge(G,n){const p=vecPair(G,n),me=G.F[p.a],op=G.F[p.b],odds=vecOdds(G,p),V=G.vec,prev=V.r1;
  const head=n===1?[
    {n:"nar",t:"ベクターのスカウト、メーサーが、透明な封筒を一つ持ってジムの前で待っていた。中には印刷された紙が一枚"},
    {n:"npc",who:"メーサー",t:`代表から挑戦状です。ナイトの指名は、${me.name}です…それと、これも預かってきました`},
    {n:"nar",t:`紙の上には「予測結果」とある。その下にグラフの線が二本、そして大きな数字が一行：${me.name}敗北 ${odds}%`},
    {n:"npc",who:"ナイト",t:"私はウボンの小さなジムの出です。昔の先生は忙しくて、どこで間違えたのか教えてくれる時間がありませんでした。ベクターの機械は全部教えてくれます…ばかにしてるんじゃなくて、ただの話です"},
    ...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"あの数字は、みんなより私に見せるために送ってきたんだよ。このジムが負けるところを、私に見せたいの"}]:[])]
   :[{n:"nar",t:"金曜の夜、また透明な封筒がジムの門に挟んであった。封筒の字はヴェガのもの。子どもが書いたような丸い字だ"},
    {n:"npc",who:"ヴェガ",t:`（メモ）私の相手は、${me.name}さんがいいです。足首は治りました。代表は、完全に治るまでスパーリングをさせてくれませんでした…プロイさんに、ありがとうって伝えてください`},
    {n:"nar",t:`予測の紙は今回も入っていた：${me.name}敗北 ${odds}%`},
    ...(prev==="W"?[{n:"nar",t:"紙の下の隅に、パイリンの字で書き足してある。「前回は数字が外れました。今回は調整済みです」"}]:prev==="L"?[{n:"nar",t:"紙の下の隅に、パイリンの字で書き足してある。「前回は当たりました。今回も当たります」"}]:[])];
  return [...head,{choice:[{t:`挑戦を受ける：${me.name} 対 ${op.name}`,fx:G2=>{const wk=vecBook(G2,p.a,p.b,n);if(!wk){delete G2.seen["vec_ch"+n];}},then:[{n:"nar",t:`(${TIER.vec.name} · 六週間以内 · 勝利ボーナス ฿${TIER.vec.win.toLocaleString()})`},
      {n:"coach",t:"予測の紙は大事に取っておく。勝ったら額に入れよう"}]},
    {t:"受けない。数字にだけしゃべらせておく",fx:G2=>{G2.rep=Math.max(0,G2.rep-1.5);},then:vecThen(-3,[{n:"nar",t:"バンコクのムエタイページが「県のジムはデータに触れる勇気なし」と書いて予測の紙を投稿し、市場中に拡散された"}])}]}];}

function vecFinalSteps(G){const V=G.vec;V.finOn=1;
  if(V.reTry)return [{n:"nar",t:"黒と紫の封筒がジムに届いた。中には紙が一枚だけ。日付とリング、そして二つの名前が書いてある"},{n:"ploy",f:"sad",l:"casual",t:"…みんなで姉さんに頼みに行ったんでしょ"},
   ...(["kati","mali","rin","fah"].some(id=>vg(G,id))?[{n:["fah","kati","mali","rin"].find(id=>vg(G,id)),l:"casual",f:"flustered",t:"…プロイの代わりに頼んだんじゃないよ。自分のために頼んだの"}]:[]),
   {n:"ploy",f:"happy",l:"casual",t:"ほんと、ジム中みんな嘘が下手だね"},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · 再戦 · プロイ 対 パイリン · 五ラウンド）`}]:[]}];
  return [{n:"nar",t:"パイリンは自分で車を運転してきた。スタッフも、ファイルも、タブレットもない。誰もいないジムのリングの真ん中に立っていた"},
   {n:"pailin",f:"angry",t:"プロイ、私は一年中話してきました。数字も、機器も、医者も。あなたは全部聞いて、それでもまだ答えていません"},
   {n:"pailin",f:"angry",t:"だったら、うちの家のやり方で答えなさい。コラートのリングで三週間後。私とあなたで、五ラウンド"},
   {n:"pailin",f:"happy",t:"私が勝ったら、一シーズン、ベクターに来ること。手術をして、リハビリをして、それから決め直せばいい。あなたが勝ったら、もう聞きません。ファイルも、一生送りません"},
   {n:"coach",t:"お前さん、十年も試合をやめておったろう。リングに戻ったのは、ここ数年だ"},
   {n:"pailin",f:"happy",t:"毎朝ランニングマシンで走った十年です、先生。父から同じことを教わりました。それに、試合に戻ったのは、自分の作った機械に何が測れないのかを知るためです"},
   {n:"ploy",f:"happy",l:"casual",t:"受ける"},
   {n:"nar",t:"何て言う？",choice:[
    {t:"「プロイは賭けの景品じゃない」",then:vecThen(3,[{n:"ploy",l:"casual",t:"賭けじゃないよ。答えなんだ。パイリン姉さんには、リングで答える。うちの家族は、リングの上じゃないと話が通じないから"}])},
    {t:"「五ラウンド全部、ジムがプロイのコーナーにいるよ」",fx:G2=>add(G2,"ploy","bond",3),then:vecThen(4,[{n:"ploy",f:"happy",l:"casual",t:"…五ラウンドだからね。途中で氷を買いに行くの禁止"}])},
    {t:"「プロイの代わりに、ジムが受ける」",then:vecThen(-6,[{n:"ploy",f:"happy",l:"casual",t:"私が今、自分で答えたばかりなんだけど。聞こえた？"},{n:"pailin",f:"happy",t:"…ほらね、プロイ。ここにも、あなたの代わりに答える人がいる"}])}]},
   {fx:G2=>{const V2=G2.vec,wk=vecBook(G2,"ploy","pailin","fin");V2.finTry=(V2.finTry||0)+1;if(!wk){V2.finOn=0;V2.finNext=absWeek(G2)+1;}else V2.finWk=wk;}},
   {inject:G2=>G2.vec.finOn?[{n:"nar",t:`(${TIER.vecfin.name} · プロイ 対 パイリン · 五ラウンド）`}]:[{n:"nar",t:"（試合の予定がいっぱい。来週、パイリンが別の日を選びに戻ってくる）"}]}];}

function vecEnd(G,how){const V=G.vec;V.end=how;V.endAbs=absWeek(G);V.finOn=0;
  if(how==="won"){G.rep+=5;add(G,"ploy","bond",8);add(G,"ploy","trust",6);V.stay=100;const f=G.F.ploy;if(f){f.a.punch=Math.min(20,f.a.punch+1);f.a.power=Math.min(20,f.a.power+1);f.morale=100;}}
  else if(how==="kept"){G.rep+=2;add(G,"ploy","bond",6);add(G,"ploy","trust",4);}
  else if(how==="loan"){sendAway(G,"ploy",16,"バンコクのベクタージム");G.bookings=G.bookings.filter(b=>b.a!=="ploy");}}

function vecFinalResult(G){const V=G.vec,mom=!!V.mom;
  if(V.fin==null){/* the bout fell through (injury, calendar) — Pailin reschedules once more, then the heart decides */
    if((V.finTry||0)<3&&vecW(G)<=62){V.finOn=0;V.finNext=absWeek(G)+2;return [{n:"nar",t:"姉妹の試合は延期になった。パイリンから短いメッセージが届いた。「待てます。十年以上待ってきましたから」"}];}
    return vecLapse(G);}
  const head=[{n:"nar",t:"土曜の夜のコラートのリング。熱い風が駐車場の土ぼこりをリングの縁まで運んでくる。席は埋まり、通路にまで人が立っていた"},
   ...(mom?[{n:"nar",t:"リングサイドの最前列。プロイのお母さんは背筋を伸ばして座り、ハンカチを握りしめている。隣にはお父さん。手には銀色のストップウォッチ"}]:[{n:"nar",t:"いちばん後ろで、プロイのお父さんが一人、柱にもたれて立っている。手には銀色のストップウォッチ"}])];
  if(V.fin==="W"){vecEnd(G,"won");return [...head,
   {n:"nar",t:"第五ラウンド。力尽きたパイリンが、それでも左の膝を振るった。プロイはガードで受け、中へ踏み込み、水牛の振り回しを一発だけ放った"},
   {n:"nar",t:"パイリンはリングに座り込んだ。倒れたのではない。ゴールまで走ってきた人のように、座ったのだ"},
   {n:"nar",t:"リングの下で、お父さんはストップウォッチを押し、数字を見ずに胸ポケットへ戻した"},
   {n:"pailin",f:"sad",t:"…私のデータは、このパンチの重さを一度も測れませんでした"},
   {n:"ploy",f:"sad",l:"fight",t:"私が何のために戦うのか、姉さんが一度も聞かなかったからだよ"},
   {n:"ploy",l:"fight",t:"私は、コーナーにいる人たちのために戦ってる。膝が腫れたら練習させないデーン先生。背の高いお姉ちゃんって呼んでくれる六人の子ども。何分で走れるかなんて、一度も聞かない人"},
   {n:"pailin",f:"happy",t:"…行きなさい。あなたのコーナーの人たちが、待っていますよ"},
   {n:"nar",t:"パイリンが手を差し出し、妹が引っぱり起こした。二人はリングの真ん中で支え合って立ち、コラートの観客が総立ちで拍手した"},
   ...(mom?[{n:"npc",who:"プロイの母",img:"ploy_mom_cry",t:"…お母さんの娘よ。二人とも"}]:[]),
   {n:"nar",t:"（プロイはシリチャイに残る · 名声 +5 · プロイとの絆 +8 · プロイのパンチ +1 · パンチ力 +1）"}];}
  if((V.stay??50)>=60){vecEnd(G,"kept");return [...head,
   {n:"nar",t:"第五ラウンド。パイリンは妹の動きを、いつも半拍先に読んでいた。鐘が鳴り、審判がパイリンの手を上げた"},
   {n:"nar",t:"パイリンがアナウンサーからマイクを受け取ると、会場中が静まり返った。この試合に何がかかっているのか、みんな知っていたから"},
   {n:"pailin",f:"sad",t:"私の勝ちです…でも、あなたは連れていきません"},
   {n:"pailin",f:"sad",t:"あのジムのコーナーを見るたびに、あなたの心拍が下がりました。十年以上あなたの数字を見てきて、こんな下がり方は一度も見たことがありません"},
   {n:"pailin",f:"happy",t:"第二ラウンドから、数字は教えてくれていました。あなたはもう、とっくに答えていたって。私が聞きたくなかっただけです"},
   {n:"ploy",f:"sad",l:"fight",t:"…姉さん"},
   {n:"nar",t:"リングの下で、お父さんはストップウォッチを押し、数字を見ずに胸ポケットへ戻した"},
   ...(mom?[{n:"npc",who:"プロイの母",img:"ploy_mom_cry",t:"…お母さんの娘よ。二人とも"}]:[]),
   {n:"nar",t:"（プロイはシリチャイに残る · 名声 +2 · プロイとの絆 +6）"}];}
  if((V.stay??50)>=40&&!V.reTry)return vecAgain(G,head);
  vecEnd(G,"loan");return [...(V.reTry?[{n:"nar",t:"同じリング、同じ満員の客席。今度は試合の前、ジムの誰も何も言わなかった"}]:head),
   {n:"nar",t:"第五ラウンド。パイリンは妹の動きを、いつも半拍先に読んでいた。鐘が鳴り、審判がパイリンの手を上げた"},
   ...(V.reTry?[{n:"ploy",f:"sad",l:"fight",t:"二回目です…もう一度と、みなさんに一度頼まれました。これ以上は、私からは求めません"}]:[]),
   {n:"ploy",f:"sad",l:"fight",t:"…約束したから。一シーズン、行ってくる"},
   {n:"nar",t:"プロイはシリチャイのコーナーを振り返り、クルー・デーンに笑いかけた。もう決めた人の笑顔だった。誰かに止めてもらうのを待っている顔ではなかった"},
   {n:"ploy",f:"sad",l:"fight",t:"子どもたちをよろしくね。背の高いお姉ちゃんはお医者さんのところへ行くだけで、いなくなるんじゃないって伝えて"},
   {n:"coach",t:"…医者に診てもらってこい。戻ったら、あそこの機械が何を測れるのか、ワシに聞かせろ"},
   {n:"nar",t:"（プロイがベクタージムへ 16週間）"}];}

/* v1.91.254 (Man): lost in Korat, heart half here (stay 40–59) — the girls go to Pailin and ask for one more bout, same stakes */
function vecAgain(G,head){const V=G.vec;V.reTry=1;V.fin=null;V.finOn=0;V.finNext=absWeek(G)+2;
  const who=["kati","mali","rin","fah"].filter(id=>vg(G,id)),lead=who[0];
  return [...head,{n:"nar",t:"第五ラウンド。パイリンは妹の動きを、いつも半拍先に読んでいた。鐘が鳴り、審判がパイリンの手を上げた"},
   {n:"ploy",f:"sad",l:"fight",t:"…約束したから"},
   {n:"nar",bg:"night",t:"夜十一時、会場近くのホテル。パイリンの部屋のドアの前に、何人もが並んで立っていた"},
   ...(lead?[]:[{n:"coach",t:"ワシが自分で頼みに来た。もう年だ、失うものなんぞない"}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"もう一戦！今日のプロイの膝は万全じゃなかったの！パイリンさんだって、データで見たでしょ！"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"第四ラウンド、プロイさんの心拍は、私たちのコーナーを見るたびに下がりました。私と同じ数字を見ていたなら、プロイさんがまだ答えていないと、わかるはずです"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"pout",l:"casual",t:"マリにはデータがないです〜。あるのは二十皿目の焼き麺だけです…もう一戦だけ、お願いします"}]),
   ...vgIf(G,"kati",[{n:"kati",f:"sad",l:"casual",t:"うちの門にはかんぬきがないって、おじいちゃんが書いてました。プロイさんは行ってもいいんです。でも行くなら、全部のラウンドで自分で答えてからにしてほしいです。半拍の差で負けたからじゃなくて"}]),
   {n:"nar",t:"パイリンはドアの枠にもたれて、一人ずつ顔を見た。手首の父の時計が、一分近く進んだ"},
   {n:"pailin",f:"sad",t:"…プロイの代わりに頼みに来たんですか"},
   {inject:G2=>lead?[{n:lead,l:"casual",f:"angry",t:"違います。プロイさんは、私たちが来たことを知りません。自分たちのために頼みに来たんです"}]:[{n:"coach",t:"いいや、プロイはワシが来たことを知らん。ワシは自分のために頼みに来た"}]},
   {n:"pailin",f:"happy",t:"もう一戦だけです。同じリング、同じ条件で。また負けたら、三度目はありません"},
   {n:"pailin",f:"sad",t:"…プロイに伝えてください。うらやましいと。私の部屋の前には、こんなふうに誰かが立ってくれたことがありません"},
   {n:"nar",t:"（コラートで再戦 · 近いうちにパイリンから試合日が届く）"}];}
function vecLapse(G){const V=G.vec;V.finOn=0;
  if((V.stay??50)>=50){vecEnd(G,"kept");return [{n:"nar",t:"年の瀬。姉妹の試合はまだ実現していない。パイリンから最後の黒と紫の封筒が届いた。中に契約書はなく、紙が一枚だけ"},
   {n:"pailin",f:"sad",t:"（手紙）一年中、あなたがリングに上がるのを待っていました。そして気づいたんです。あなたは毎週、もう答えてくれていたと。誰にも強制されずに、あのジムで朝五時に起きることを選んだ時に"},
   {n:"pailin",f:"happy",t:"（手紙）もう聞くのはやめます。でも、見るのはやめません"},{n:"nar",t:"（プロイはシリチャイに残る · プロイとの絆 +6）"}];}
  vecEnd(G,"loan");return [{n:"nar",t:"年の瀬。姉妹の試合はまだ実現していない。プロイがかばんを一つ持って、あなたのところへ来た"},
   {n:"ploy",f:"sad",l:"casual",t:"一シーズン、ベクターで試してくる。姉さんが勝ったからじゃない。まだ、自分に答えが出せてないから"},
   {n:"ploy",l:"casual",t:"あそこじゃないって思ったら、自分で帰ってくる。迎えに来なくていいよ"},{n:"nar",t:"（プロイがベクタージムへ 16週間）"}];}

function vecAfter(G){const V=G.vec;V.end2=1;V.end2Abs=absWeek(G);
  return [{n:"nar",t:"二週間後、メーサーがベクターの練習場の前の新しい掲示を投稿した。パイリンのきりっとした字で「選手には、検査を止め、練習を止め、自分のデータを持ち帰る権利がある」"},
   {n:"npc",who:"メーサー",t:"契約の第九条は、みんなの前で破り捨てられました。あの名簿の十一人には、代表が自分で電話をかけました"},
   {n:"npc",who:"ヴェガ",t:"これからは、ナイトと私も、試合と休む日を自分で選べるんです…プロイさんが帰る前に、代表に言ってくれました"},
   {n:"nar",t:"その日の夕方、パイリンがジムに寄り、門の前のベンチでプロイと一緒にデーンおばさんのカオソーイを食べた。膝の話は、一言も出なかった"},
   {n:"ploy",f:"happy",l:"casual",t:"姉さん、ずっと父さんの時計つけてるね"},
   {n:"pailin",f:"happy",t:"バンコクへ引っ越す時に父さんがくれたの。一言だけ、「妹の時間も計ってやれ」って"},
   {n:"ploy",f:"sad",l:"casual",t:"…それ、父さんが一年で私に話すより長いよ"},
   {n:"nar",t:"パイリンの携帯がテーブルの上で震えた。画面に「スポンサー」。今日四回目だ。パイリンはそれを伏せた"},
   ...(V.fin==="L"?[{n:"ploy",f:"pout",l:"casual",t:"笑わないでよ。コラートで勝ったのは、半拍先に読んだからでしょ。来年は返してもらうから"},{n:"pailin",f:"happy",t:"待っています。新しいデータも持ってきなさい"}]:[]),
   {n:"pailin",f:"angry",t:"来年もベクターは、シリチャイに挑戦しに来ます。毎年です。ジム全員に勝てるまで"},
   {n:"coach",t:"ハッハッハ、ジムに宿敵ができたな。なら、うちも毎年もっと練習せんとな"}];}

function vecBack(G){const V=G.vec;V.end="back";V.endAbs=absWeek(G);V.end2=1;V.end2Abs=absWeek(G);V.stay=100;add(G,"ploy","bond",6);add(G,"ploy","trust",6);
  return [{n:"nar",t:"月曜の朝。プロイは同じかばんを持って、市場前の停留所で長距離バスを降りた。左膝にはベクターの紫のテープ"},
   {n:"ploy",f:"happy",l:"casual",t:"膝、本当によくなったよ。あの三度、直せるんだね。パイリン姉さんは嘘をついてなかった"},
   {n:"ploy",l:"casual",t:"あそこでは何でも測れる。心拍も、膝の角度も、睡眠時間も…でも、起きて練習したいと思うかどうかは測れない。書き込む欄がないんだ"},
   {n:"ploy",f:"flustered",l:"casual",t:"姉さんが自分で運転して、ターミナルまで送ってくれた。「あなたの家に帰りなさい」って…家って言ったんだ"},
   {n:"npc",who:"練習生の子",show:[{id:"ploy",l:"casual",f:"happy"}],t:"背の高いお姉ちゃんが帰ってきたー！！"},
   {n:"nar",t:"（プロイがシリチャイに戻った · プロイとの絆 +6）"},
   {n:"nar",t:"同じ週、ベクターの練習場の前の新しい掲示が、メーサーのページに載った。「選手には、検査を止め、練習を止め、自分のデータを持ち帰る権利がある」"},
   {n:"pailin",f:"angry",t:"（メッセージ）来年もベクターはシリチャイに挑戦しに行きます。毎年です。妹に伝えてください。リングの中でも外でも、必ず勝つと"}];}

/* ---------- v1.91.253 (Man): the girls try to keep Ploy — five scenes where the camp talks to her and to each other ---------- */
const vg=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const vgN=G=>["kati","mali","rin","fah"].filter(id=>vg(G,id)).length;
const vgIf=(G,id,arr)=>vg(G,id)?arr:[];
EVENTS.push(
 /* the secret meeting at 1 a.m. (week 8) */
 {id:"vec_girls",pri:3,look:"casual",bg:"kitchen",when:G=>vecOn(G)&&vecGap(G,"vec_ch1",8)&&vgN(G)>=2&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"夜中の一時。食堂の明かりがまだついている。机の上の大きな紙には、マジックで「作戦：プロイさんに残ってもらう」と書いてあった"},
  {inject:G=>[...vgIf(G,"kati",[{n:"kati",f:"surprised",l:"casual",t:"ちょうどよかったです。秘密会議なんです。プロイさんには内緒ですよ"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:"測れるものでは、ベクターの条件が全部勝っています。医者も、機器も、お金も。数えました…私たちは、測れないところで勝負するしかありません"}]),
   ...vgIf(G,"fah",[{n:"fah",f:"angry",l:"casual",t:"測れないところって何よ！パイリンに試合を申し込めばいいじゃない！勝って終わり！"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"マリは食べ物からがいいと思います〜。コラート風焼き麺！プロイさんのお母さんに、電話で作り方を聞きます〜"}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"わたしは毎朝、プロイさんを走りに誘います。時計なしで"}])]},
  {n:"nar",t:"食堂のドアが開いた。寝間着姿のプロイが、水のグラスを持って立っていた"},
  {n:"ploy",f:"surprised",l:"casual",t:"…何の作戦？"},
  {inject:G=>vg(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"なんでもない！ジムの献立の会議！"}]:[{n:"mali",f:"flustered",l:"casual",t:"献立の会議です〜"}]},
  {n:"nar",t:"プロイが来て紙を読み、指が四番で止まった"},
  {n:"ploy",l:"casual",t:"「四、プロイさんが紫のファイルを開くのは一日一時間まで」…誰が書いたの？"},
  {inject:G=>vg(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"私です。一時間もあげたんですよ"}]:[]},
  {n:"ploy",f:"sad",l:"casual",t:"みんなで夜中の一時に、私の人生の計画を立ててたんだ。うちの家族が、ずっとしてきたみたいに"},
  {n:"nar",t:"食堂が静まり返り、みんながあなたを見た",choice:[
   {t:"「本当に、ただの献立の会議だよ」",then:vecThen(-4,[{n:"ploy",f:"pout",l:"casual",t:"ジム中みんな、嘘が下手だね"},{n:"nar",t:"プロイはグラスを置いて出ていった"},
     {inject:G=>vg(G,"fah")?[{n:"fah",f:"sad",l:"casual",t:"…作戦、一番から失敗です"}]:[]}])},
   {t:"「みんなが自分で話したほうがいいよ」",then:vecThen(4,[{inject:G=>[
     ...vgIf(G,"kati",[{n:"kati",f:"happy",l:"casual",t:"わたしの試合の映像を全部見てくれたのは、プロイさんが初めてでした。まだライバルだった頃から"}]),
     ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"負けてマリが泣いた時、プロイさんは慰めたりしませんでした。マリが泣き止むまで、隣に座ってくれただけで…マリは、それが好きです"}]),
     ...vgIf(G,"rin",[{n:"rin",f:"sad",l:"casual",t:"どうして私がさよならも言わずに黄金虎を出たのか、一度も聞きませんでしたね。まだ、説明の借りが残っています"}]),
     ...vgIf(G,"fah",[{n:"fah",f:"sad",l:"casual",t:"プロイがいなくなったら、誰がファーを止めるのよ"}]),
     {n:"ploy",f:"flustered",l:"casual",t:"…みんな、もう"}]}])},
   {t:"「うん、本当に作戦を立ててた。プロイを失うのが怖かったから」",then:vecThen(6,[{n:"ploy",f:"surprised",l:"casual",t:"…私を失うのが、怖いの？"},
     {n:"nar",t:"プロイは座って、マジックで四番を線で消し、その下に五番を書き足した。「まずプロイに聞く」"},
     {inject:G=>vg(G,"mali")?[{n:"ploy",f:"happy",l:"casual",t:"それからマリ、母さんの焼き麺は砂糖が多いから。電話で聞いた作り方は信じちゃだめ。いつも本当より少なく言うんだ"},{n:"mali",f:"happy",l:"casual",t:"メモしました〜"}]:[{n:"ploy",f:"happy",l:"casual",t:"ありがとう…でも、四番は守らないからね"}]}])}]}]},

 /* Rin's black notebook (week 16) */
 {id:"vec_rin",pri:3,look:"casual",bg:"dorm_room",when:G=>vecOn(G)&&vecGap(G,"vec_lab",16)&&vg(G,"rin")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"リンがプロイとあなたを部屋に呼んだ。机にはいつもの黒いノートと、グラフを開いたままのパソコンがある"},
  {n:"rin",l:"casual",t:"プロイさんがここに来た日から、毎日膝のことを書いていました。朝、クルー・デーンに言う痛みの数字です。一から十で"},
  {n:"rin",l:"casual",t:"ベクターの機器は膝の角度が測れます。私に測れるのは、プロイさんが口で言った数字だけです…でも、これを見てください"},
  {n:"nar",t:"一本の線が一年中上下している。いちばん低いのは、プロイが小学生に教えた週。いちばん高いのは、厳しい練習の週ではなかった"},
  {n:"rin",f:"sad",l:"casual",t:"一年で膝がいちばん痛かったのは、お父さんが来た週です"},
  {n:"ploy",f:"surprised",l:"casual",t:"…そんなことまで書いてたの？"},
  {n:"rin",f:"flustered",l:"casual",t:"黄金虎にいた頃は、親方の知りたいことしか書いていませんでした。何も言わずに出ていったのは、どう説明すればいいのかわからなかったからです"},
  {n:"rin",l:"casual",t:"今度は、プロイさんが知るべきことを書きたかったんです。ベクターのデータのほうが優れています。認めます。でも私のデータには、あそこにはない欄があります"},
  {n:"nar",t:"このファイルをどうする？",choice:[
   {t:"パイリンに突きつけて、うちのジムにもデータがあると教える",then:vecThen(-4,[{n:"ploy",f:"sad",l:"casual",t:"私の膝で勝負する人を、これ以上増やさないでよ"},
     {n:"rin",f:"sad",l:"casual",t:"…すみません。誰かに勝つために作ったのではありません"}])},
   {t:"リンに、パイリンへも送ってもらう",fx:G=>{add(G,"rin","trust",3);G.vec.rinFile=1;},then:vecThen(5,[{n:"ploy",l:"casual",t:"…送ってあげて。姉さんは、自分の持ってないデータを読むのが好きだから"},
     {n:"rin",f:"happy",l:"casual",t:"脚注と出典もつけておきます。ベクターの代表なら、喜ぶと思います"}])},
   {t:"プロイ本人に持っていてもらう",fx:G=>add(G,"rin","bond",2),then:vecThen(4,[{n:"nar",t:"リンはそのページを破って渡した。プロイは四つに折って、胸ポケットにしまった"},
     {n:"ploy",f:"happy",l:"casual",t:"…まだ説明の借りがあるからね、リン。話せる日が来たら話して。私はどこにも行かない…少なくとも、今夜は"}])}]}]},

 /* Fah hears about the cheque (two weeks after it) */
 {id:"vec_fah",pri:4,look:"casual",bg:"rooftop",when:G=>vecOn(G)&&vecGap(G,"vec_offer",23)&&vg(G,"fah")&&!isAway(G,"ploy"),steps:[
  {inject:G=>G.vec.hes?[{n:"nar",bg:"camp",t:"マネージャー室のドアが、壁にぶつかる勢いで開いた。ファーが息を切らして立っていた"},
    {n:"fah",f:"angry",l:"casual",t:"小切手をどれだけ長く見てたのよ！プロイ、見てたんだからね！マリが、プロイが一晩中屋根に座ってたって！"},
    {n:"fah",f:"angry",l:"casual",t:"プロイを売れるジムなら、ファーのことも売れるってこと！？"},
    {n:"nar",t:"ファーは背を向けて、屋根への階段を駆け上がっていった"}]
   :[{n:"nar",bg:"camp",t:"食事中、マリが三十万の小切手のことをファーに耳打ちした。ファーはスプーンを置き、ご飯を残したまま屋根へ上がっていった"}]},
  {n:"nar",bg:"rooftop",t:"練習場の屋根。プロイはいつもの場所に座っていた。ファーは断りもなく、その隣にどさっと座り込んだ"},
  {n:"fah",f:"angry",l:"casual",t:"大事な人は、みんないなくなる。お母さんは嵐の夜にいなくなって、お父さんもいなくなって、チャイじいちゃんも…それで今度は、あんたまで"},
  {n:"ploy",f:"sad",l:"casual",t:"まだどこにも行ってないよ、ファー"},
  {n:"fah",f:"sad",l:"casual",t:"でも、行かないとも言ってないじゃない！"},
  {n:"ploy",f:"sad",l:"casual",t:"…約束はできない。約束して守れなかったら、約束しないよりひどいから"},
  {n:"fah",f:"sad",l:"casual",t:"じゃあ一つだけ約束して。行く時は、いちばん最初にファーに言うこと。ファーが寝てる間に行くのは禁止"},
  {n:"ploy",l:"casual",t:"…約束する"},
  {n:"nar",t:"ちょうど屋根に上がったところで、二人がこちらを見た",choice:[
   {t:"「誰もどこにも行かないよ、ファー」",then:vecThen(-5,[{n:"ploy",f:"sad",l:"casual",t:"私の代わりに約束しないで"},{n:"fah",f:"sad",l:"casual",t:"…大人はみんなそう言うの。それで、いっつもいなくなる"}])},
   {t:"「ファー、どう思ってるのか、プロイに正直に言いなよ」",fx:G=>add(G,"fah","trust",4),then:vecThen(5,[{n:"fah",f:"flustered",l:"casual",t:"…ファーは、行ってほしくないの！これで満足！？"},
     {n:"nar",t:"プロイは赤い目のまま笑い、ファーの頭を引き寄せて肩にもたれさせた"},{n:"ploy",f:"happy",l:"casual",t:"町じゅうに聞こえたんじゃない？"}])},
   {t:"二人の隣に座って、何も言わない",fx:G=>add(G,"fah","bond",2),then:vecThen(3,[{n:"nar",t:"三人でチェンマイの街の明かりを見ているうちに、風が冷たくなり、ファーがプロイの肩で先に眠ってしまった"},
     {n:"ploy",l:"casual",t:"（小声で）…今夜は絶対に行かない。ファーが寝てるから"}])}]},
  {inject:G=>vg(G,"mali")?[{n:"nar",t:"階段を上る足音がして、マリがコラート風焼き麺の皿を持って顔を出した"},{n:"mali",f:"happy",l:"casual",t:"もう十二皿目です〜。味見してください〜"},
    {n:"ploy",f:"happy",l:"casual",t:"…甘すぎ"},{n:"ploy",f:"sad",l:"casual",t:"母さんのとそっくり"}]:[]}]},

 /* Kati and Grandpa Chai's letter (week 31) */
 {id:"vec_kati",pri:3,look:"casual",bg:"river_dawn",when:G=>vecOn(G)&&vecGap(G,"vec_mom",31)&&vg(G,"kati")&&!isAway(G,"ploy"),steps:[
  {n:"nar",t:"朝五時。カティがピン川沿いのランニングコースで待っていた。手首に時計はない"},
  {n:"kati",l:"casual",t:"プロイさん、今日は一緒に走らせてください。それで、走ったあとに…プロイさんの「水牛の振り回し」を教えてほしいんです"},
  {n:"ploy",f:"surprised",l:"casual",t:"どうして急に"},
  {n:"kati",f:"sad",l:"casual",t:"プロイさんが行ってしまっても、あのパンチはこのジムに残っていてほしいからです"},
  {n:"nar",t:"二人は日が昇るまで走った。それからプロイはカティの手を取り、関節を一つずつ、ゆっくり、根気よく直していった。プロイ自身は、そんなふうに教わったことが一度もなかった"},
  {n:"kati",l:"casual",t:G=>G.flags&&G.flags.glPloy?"おじいちゃんの箱から、手紙の写しを持ってきました。プロイさんが十五歳の時に、おじいちゃんが送った手紙です":"昨日おじいちゃんの引き出しを探したら、プロイさんが十五歳の時に送った手紙の写しが出てきました"},
  {n:"kati",f:"sad",l:"casual",t:"おじいちゃんは最後の行に「このジムの門にはかんぬきがない。いつ来てもいい。いつ行ってもいい」と書いていました"},
  {n:"ploy",f:"sad",l:"casual",t:"…その行、覚えてる。本物はまだ、かばんの中にあるよ。十年以上、読んできた"},
  {n:"ploy",f:"sad",l:"casual",t:"私の家には、かんぬきのない扉なんて一つもなかった"},
  {n:"nar",t:"どうする？",choice:[
   {t:"ミットを持って入り、プロイがカティに教えるのを手伝う",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:vecThen(4,[{n:"nar",t:"カティの一発目は、体ごとすっぽ抜けた。十発目には、木の鳥が飛び立つほど大きなミットの音がした"},
     {n:"ploy",f:"happy",l:"casual",t:"…合格。おじいさん、どこかで笑ってるだろうね"}])},
   {t:"離れて見守り、二人だけにしておく",then:vecThen(3,[{n:"nar",t:"ここから聞こえるのは、七時までずっと、ミットの音と笑い声が交互に続くだけだった"}])}]}]},

 /* the dressing room in Korat (the day before the bout) */
 {id:"vec_eve",pri:6,look:"casual",bg:"backstage",when:G=>{const V=G.vec;return vecNew(G)&&!V.end&&!!V.finOn&&V.fin==null&&!!V.finWk&&G.week>=V.finWk-1&&G.bookings.some(b=>b.vc==="fin");},steps:[
  {n:"nar",t:"コラートの会場の控え室。天井の扇風機がゆっくり回り、ムエタイの塗り油の匂いが部屋いっぱいに漂っている"},
  {inject:G=>[...vgIf(G,"fah",[{n:"fah",f:"happy",l:"casual",t:"プロイ！ファーの横断幕、見て！「背の高いお姉ちゃん チェンマイ―コラート」！ファーが一晩中かけて書いたんだから！"}]),
   ...vgIf(G,"mali",[{n:"mali",f:"happy",l:"casual",t:"もち米と焼き鳥です〜。食べるのは半分だけですよ。残りの半分は試合のあとです"}]),
   ...vgIf(G,"rin",[{n:"rin",l:"casual",t:G.vec.rinFile?"昨夜、ベクターの代表からメールの返事が来ました。一言だけ、「ありがとう」と…第三ラウンド、パイリンさんが長く息を吐いたら、左のキックが来ます":"第三ラウンド、パイリンさんが長く息を吐いたら、左のキックが来ます。昔の映像を一週間ずっと見ていました"}]),
   ...vgIf(G,"kati",[{n:"kati",l:"casual",t:"ミットはわたしが持ちます。プロイさんの振り回し、もう受けられます"}])]},
  {n:"nar",t:"ドアが開き、プロイのお父さんが立っていた。みんな示し合わせたように立ち上がり、一人ずつ部屋を出ていった"},
  {n:"nar",t:"お父さんがバンデージを手に取り、プロイは何も言わずに手を差し出した"},
  {n:"nar",t:"お父さんはゆっくりと、一巻きずつ巻いていった。十歳の時と同じやり方で。指の関節はきつく、手首はゆるく"},
  {n:"ploy",f:"sad",l:"casual",t:"…今日は、タイムを言わないでね、父さん"},
  {n:"npc",who:"プロイの父",t:"お前が十五の時から、父さんは数字を見とらん"},
  {n:"npc",who:"プロイの父",img:"pailin_dad_soft",t:"ただ押すだけだ。父さんがまだ見てると、お前に聞こえるように"},
  {n:"nar",t:"お父さんは巻き終えた手の甲を二回たたき、出ていった。プロイは長いことじっと座っていた。あなたがドアを叩くまで",choice:[
   {t:"「準備はいい？」",then:vecThen(2,[{n:"ploy",l:"fight",t:"…いいよ。姉さんに、答えに行こう"}])},
   {t:"入って隣に静かに座り、プロイが自分で立つのを待つ",then:vecThen(3,[{n:"nar",t:"二分後、プロイは立ち上がり、お父さんが巻いてくれた手の甲で目を拭いた"},{n:"ploy",l:"fight",t:"行こう。私のコーナーの人"}])}]}]},

 /* the rematch a year later (only after a loss in Korat) */
 {id:"vec_rematch",pri:3,look:"casual",bg:"camp",when:G=>{const V=G.vec;return vecNew(G)&&V.fin==="L"&&!!V.end2&&!V.reBook&&absWeek(G)>=(V.end2Abs||0)+20&&G.week<=40&&!!vecWeek(G,"ploy","pailin",48)&&vecAv(G,"ploy")&&!!G.F.pailin;},steps:[
  {n:"nar",t:"今まででいちばん薄い黒と紫の封筒。中には紙が一枚だけ。予測の紙はなかった"},
  {n:"pailin",f:"happy",t:"（手紙）この試合は予測していません。今回は、結果をあなたと一緒に知りたいからです"},
  {n:"ploy",f:"happy",l:"casual",t:"もう何も賭けてない。今度は、ただの借り返し"},
  {choice:[{t:"再戦を受ける：プロイ 対 パイリン",fx:G2=>{const wk=vecBook(G2,"ploy","pailin","re");if(wk)G2.vec.reBook=1;else delete G2.seen.vec_rematch;},then:[{n:"nar",t:`（姉妹の雪辱戦 · 六週間以内）`},
     ...[{inject:G2=>vg(G2,"fah")?[{n:"fah",f:"happy",l:"casual",t:"あの横断幕、まだあるよ！ファーがベッドの下にしまっておいたの！"}]:[]}]]},
   {t:"今年はまだやめておく",fx:G2=>{G2.vec.reBook=1;},then:[{n:"ploy",f:"pout",l:"casual",t:"…わかった。でも、練習しながら待ってるから"}]}]}]},

 /* letters home while Ploy is at Vector */
 ...[[4,"ここに来て最初の週。毎朝、目がちゃんと覚める前に心拍を測られる。姉さんの言ってた端の部屋は、とても静か。静かすぎて眠れない","fah","プロイに言っといて！こっちだって誰も眠れてないんだから！ファーが毎晩、門を見張ってるの！"],
   [9,"手術が終わった。膝は本当によくなった。ここの医者は腕がいいし、みんな親切…今日ヴェガに、チェンマイでは朝五時に誰かと走ってたのって聞かれた。答えられなかった。喉が乾いてたから","kati","わたしは毎朝走ってます。時計なしで。プロイさんが帰ってきた時、一緒に走れるように"],
   [13,"リハビリはもうすぐ終わり。姉さんは、契約を続けるかって聞かなくなった。昨夜は代わりに「あのジムでは誰がご飯を作るの」って。長く答えすぎて、姉さんに笑われた","mali","マリ、焼き麺を作って待ってます〜。二十皿目です。甘さもちょうどいいですよ"]]
  .map(([wk,msg,who,reply],k)=>({id:"vec_loan"+k,pri:2,look:"casual",bg:"camp",when:G=>vecNew(G)&&G.vec.end==="loan"&&isAway(G,"ploy")&&absWeek(G)>=(G.vec.endAbs||0)+wk,steps:[
   {n:"nar",t:"ジムのグループチャットに、プロイからメッセージが届いた"},{n:"ploy",show:[],l:"casual",t:"（メッセージ）"+msg},
   {inject:G=>vg(G,who)?[{n:who,l:"casual",f:"happy",t:reply}]:[{n:"coach",t:"返事してやれ。ベッドはまだ空けてあるとな"}]}]}))
);
