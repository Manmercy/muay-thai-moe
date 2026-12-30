/* v1.91.260 (Man): the manager's own story. Grandpa Chai's real grandchild; moved to Bangkok with Mom and Dad in lower secondary
   school, grew up to be an accountant at a company, felt life had no colour; Grandpa died, so came back "to see what could be done",
   and slowly got attached — the countryside camp feels like home. The girls find this out one at a time (seven scenes, years 1–4,
   no romance needed), and Mom and Dad call from Bangkok all through the game: worried, pushing, comparing, quietly watching the
   live streams, and in the end letting go. The old job is only hinted at — it belongs to the international chapter. */
const MGP="母（電話の向こう）",MGD="父（電話の向こう）";
const mgIn=(G,id)=>inCamp(G,id)&&!isAway(G,id);
const mgAt=(G,a)=>absWeek(G)>=a;
const mgPhone=[{n:"nar",show:[],t:"マネージャーの携帯が机の上で震えた。画面には「母」"}];
const mgDadPhone=[{n:"nar",show:[],t:"マネージャーの携帯が机の上で震えた。画面には「父」。自分から電話してくることはほとんどない人だ"}];
const mgM=t=>({n:"npc",who:MGP,show:[],t});
const mgF=t=>({n:"npc",who:MGD,show:[],t});

/* ---------- the girls find out, one at a time ---------- */
EVENTS.push(
 {id:"mg_kati",pri:2,look:"casual",bg:"river_dawn",when:G=>mgAt(G,7)&&mgIn(G,"kati"),steps:[
  {n:"nar",t:"日曜の夕方、カティがおじいちゃんの古い自転車を物置から押して出てきた。タイヤは2つともぺしゃんこ"},
  {n:"kati",f:"happy",l:"casual",t:"マネージャー、この自転車覚えてますか。わたしが8歳の年、マネージャーがこれで乗り方を教えてくれたんです。それで2人一緒にジムの裏のどぶに落ちて"},
  {n:"kati",l:"casual",t:"おばあちゃん、笑いすぎて地面に座りこんじゃって …それで次の年の夏、マネージャーはもう来なかった"},
  {n:"kati",f:"sad",l:"casual",t:"毎年おじいちゃんに聞いてたんです。あの人は来るのって。おじいちゃんは「お父さんとお母さんとバンコクで学校に行ってる。大きくなったら戻ってくる」って"},
  {n:"nar",t:"何と答える？",choice:[
   {t:"中学のときに両親のところへ移り、そのまま忙しくて戻ってこられなかったと話す",fx:G=>add(G,"kati","trust",3),then:[
     {n:"kati",l:"casual",t:"…一度も夏に戻ってこなかったんですね"},{n:"kati",f:"happy",l:"casual",t:"でも、おじいちゃんの言った通りでした。マネージャーは本当に戻ってきた。ちょっと遅かっただけ"}]},
   {t:"「ごめん、ずっといなくなって」",fx:G=>add(G,"kati","bond",3),then:[
     {n:"kati",f:"flustered",l:"casual",t:"謝らなくていいです …もういなくならないでくれれば、それで"},{n:"kati",f:"happy",l:"casual",t:"それと、タイヤに空気入れるの手伝ってください。今度はどぶに連れて行かないでくださいね"}]}]}]},

 {id:"mg_mali",pri:2,look:"casual",bg:"camp",when:G=>mgAt(G,16)&&mgIn(G,"mali")&&!!(G.seen&&G.seen.mg_kati),steps:[
  {n:"nar",t:"夜中の1時、マリが水を飲みに下りてきた。マネージャーの部屋はまだ明かりがついている。机には領収書の山と、練習表よりきっちりマス目が分かれた表"},
  {n:"mali",f:"surprised",l:"casual",t:"あれ、このマスは緑、こっちは赤、数式まで入ってる… マネージャー、どうしてこんなに帳簿つけるのが上手なんですか"},
  {n:"mali",f:"happy",l:"casual",t:"前は何のお仕事してたんですか～"},
  {n:"nar",t:"何と答える？",choice:[
   {t:"正直に、バンコクの会社で経理をしていたと話す",fx:G=>add(G,"mali","trust",3),then:[
     {n:"mali",f:"surprised",l:"casual",t:"経理の人がムエタイジムを！？マリ、マネージャーは元ムエタイ選手だと思ってた～"},
     {n:"mali",f:"happy",l:"casual",t:"じゃあこれから、マリのカノムクロック代は「士気向上費」の欄に入れてくださいね。必要経費です"}]},
   {t:"「ここほど楽しくない仕事」",fx:G=>add(G,"mali","bond",3),then:[
     {n:"mali",f:"pout",l:"casual",t:"…楽しくなかったんですか"},{n:"mali",f:"happy",l:"casual",t:"じゃあマリ、ここをもっと楽しくします。マネージャーが戻りたくなくなるように"}]}]},
  {n:"nar",t:"マリは床に落ちた領収書を拾い、バナナの葉に包んだカノムクロックをひとつキーボードの横に置いた"}]},

 {id:"mg_rin",pri:2,look:"casual",bg:"dorm_room",when:G=>mgAt(G,60)&&mgIn(G,"rin"),steps:[
  {n:"nar",t:"リンが黒いノートを、あるページを開いたまま差し出した。見出しは「マネージャー」、その下は空白"},
  {n:"rin",l:"casual",t:"ジムの全員のデータをつけています。クルー・デーン、デーンおばさん、毎晩ご飯を食べに来るお寺の犬まで。あなた一人を除いて"},
  {n:"rin",f:"flustered",l:"casual",t:"知りたいわけではありません。ただ、データの空欄があると眠れないんです"},
  {n:"rin",l:"casual",t:"最初の質問：バンコクにいたときの幸せ度は、1から10でいくつですか"},
  {n:"nar",t:"何と答える？",choice:[
   {t:"「4 …かな。毎日同じだった」",fx:G=>add(G,"rin","trust",4),then:[
     {n:"rin",l:"casual",t:"4。記録しました"},{n:"rin",l:"casual",t:"2つ目の質問：ここではどうですか"},
     {n:"nar",t:"答える前に、リンはもう数字を書きこんで、急いでノートを閉じた"},
     {n:"rin",f:"flustered",l:"casual",t:"答えなくていいです。車の中であなたが笑った回数から、もう推定しました"}]},
   {t:"「もう覚えてない。ここに来てから数えなくなった」",fx:G=>add(G,"rin","bond",3),then:[
     {n:"rin",f:"surprised",l:"casual",t:"…数えなくなった"},{n:"rin",l:"casual",t:"統計的に、誰も数えない値はたいてい良い値です。人は心配なことしか数えませんから"}]}]}]},

 {id:"mg_fah",pri:2,look:"casual",bg:"rooftop",when:G=>mgIn(G,"fah")&&G.flags.fahJoinedAbs!=null&&mgAt(G,G.flags.fahJoinedAbs+6),steps:[
  {n:"nar",t:"ファーは体育館の屋根に座って足をぶらぶらさせ、マネージャーの前の職場の先輩の投稿を開いたままにしていた。バンコクの20階のオフィスの写真"},
  {n:"fah",f:"pout",l:"casual",t:"ファーはのぞいてたわけじゃないからね！勝手に出てきたの！"},
  {n:"fah",f:"sad",l:"casual",t:"…エアコンの部屋、高いビル、高い給料。なんであんた、屋根が雨漏りする田舎にいるのよ"},
  {n:"fah",f:"sad",l:"casual",t:"いつかは帰るんでしょ。大事な人はみんないなくなる …あんたはいつ帰るの"},
  {n:"nar",t:"こんなにまっすぐ聞かれたのは初めてだ。何と答える？",choice:[
   {t:"「最初は、何ができるか見に来ただけ …でも今は、帰るつもりはない」",fx:G=>add(G,"fah","trust",5),then:[
     {n:"fah",f:"flustered",l:"casual",t:"…本当ね。ウソだったら、ファーが毎日あんたの腕に虎を描くから"},{n:"fah",f:"happy",l:"casual",t:"うれしいわけじゃないからね！サイクロークイサーン代を払う人を探し直すのが面倒なだけ"}]},
   {t:"「まだわからない。でも今はここにいる」",fx:G=>add(G,"fah","bond",2),then:[
     {n:"fah",f:"pout",l:"casual",t:"大人はみんなそういう答え方するよね"},{n:"fah",f:"sad",l:"casual",t:"でもウソよりはまし。あと何日いられるか、ファーが自分で数える"}]}]}]},

 {id:"mg_ploy",pri:2,look:"casual",bg:"camp",when:G=>mgIn(G,"ploy")&&G.flags.ployJoinedAbs!=null&&mgAt(G,G.flags.ployJoinedAbs+10)&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"プロイは、マネージャーが母親との電話を切ったあと、長いこと黙って座っているのを見ていた"},
  {n:"ploy",l:"casual",t:"お母さんにまた聞かれたんでしょ。いつちゃんとした仕事に戻るのかって"},
  {n:"ploy",f:"sad",l:"casual",t:"あなたはお母さんに「うん」「まだ」「そのうち考える」…もう3回聞いた"},
  {n:"ploy",l:"casual",t:"あなたは他人のためならうまく話せる。私の父のときも、虎のボスのときも。でも自分のことになると、全然話せない"},
  {n:"ploy",l:"casual",t:"会社を辞めたとき、決めたのは誰？あなた？おじいさん？"},
  {n:"nar",t:"何と答える？",choice:[
   {t:"「…自分で。人生で初めて自分で決めた」",fx:G=>add(G,"ploy","trust",4),then:[
     {n:"ploy",f:"happy",l:"casual",t:"なら、お母さんにそう言えばいい。ひとことだけ、長い説明はいらない"},{n:"ploy",l:"casual",t:"私の家はひとこと通じるまで十何年かかった。私の家みたいにならないで"}]},
   {t:"「チャイじいちゃん。でなきゃ勇気が出なかった」",fx:G=>add(G,"ploy","bond",3),then:[
     {n:"ploy",f:"sad",l:"casual",t:"…チャイじいちゃんは私も誘ってくれたの。15のとき。私は勇気が出なかった"},{n:"ploy",f:"happy",l:"casual",t:"あなたは私より10年早く勇気を出した。それだけで十分すごい"}]}]}]},

 /* a year since the manager came back */
 {id:"mg_year",pri:3,look:"casual",bg:"camp",when:G=>mgAt(G,53)&&absWeek(G)<=60,steps:[
  {n:"nar",t:"月曜の朝、クルー・デーンがマネージャーをジムの前のベンチに呼んだ。デーンおばさんのカオソーイが2杯、もう待っている"},
  {n:"coach",t:"今日でちょうど1年だな。お前が長距離バスから降りてきた日だ。小さなスーツケースひとつでな"},
  {n:"coach",t:"あのカバンを見てすぐわかったぞ。お前は2週間もいるつもりはなかった"},
  {n:"coach",t:"昨日お前の部屋にバンテージを取りに入ったら、歩く場所がなかった。物だらけだ"},
  {inject:G=>{const who=["kati","mali","rin"].filter(id=>mgIn(G,id));return who.length?[{n:"nar",t:"ジムの子どもたちがマネージャーを呼ぶ声がする。リングで何か見てほしいらしい"},{n:who[0],f:"happy",l:"casual",t:"マネージャー！早く早く！"}]:[];}},
  {n:"coach",t:"チャイじいさんがワシに言ったことがある。「あの孫は戻ってきたら、もう帰らん」とな。わかっていたような口ぶりだった"},
  {n:"nar",t:"（シリチャイジムに戻って1年）"}]}
);

/* ---------- Mom and Dad call from Bangkok (in order, at least eight weeks apart) ---------- */
const MG_CALLS=[
 [4,G=>[...mgPhone,mgM("着いたならなんでお母さんに電話しないの。お母さん一晩じゅう待ってたのよ …ご飯は食べた？"),mgM("おじいちゃんのジムのことを片づけたら、早く帰ってきなさい。会社はそんなに休ませてくれないでしょう"),
   {n:"nar",t:"遠くからお父さんの声"},mgF("ジムの借金のことも聞いておけ。簡単に何かにサインするんじゃないぞ"),
   {n:"nar",t:"お母さんに何と答える？",choice:[{t:"「もう少しここにいたい」",then:[mgM("もう少しって何日よ …まあいいわ。体に気をつけて。厚い布団をかけなさい、チェンマイは寒いから")]},
    {t:"「まだわからない」",nk:1,then:[mgM("わからないってどういうこと …いいわ、ゆっくり考えなさい。でもお母さんにちょくちょく電話してね")]}]}]],
 [13,G=>[...mgPhone,mgM("会社辞めたの！？ニットおばさんから聞いたのよ。ニットおばさんは、あなたと同じビルで働いてる娘さんから聞いたって"),mgM("どうしてお父さんとお母さんに相談しなかったの"),
   {n:"nar",t:"少し沈黙があって、お父さんの声が電話に近づいてきた"},mgF("…社会保険はどうした。自分で払い続ける手続きはしたのか"),
   {n:"nar",t:"（父は理由を聞かなかった。社会保険のことだけ聞いた）"}]],
 [22,G=>[{n:"nar",t:"大きな段ボールがジムに届いた。宛名は母の字。中には肉でんぶが3瓶、蚊取り線香が2箱、セーター、それにメモが1枚"},
   {n:"nar",t:"「田舎は蚊が多いから。朝ごはんを忘れずに。肉でんぶは子どもたちにも分けてあげて — 母」"},
   ...(mgIn(G,"mali")?[{n:"mali",f:"happy",l:"casual",t:"マネージャーのお母さんの肉でんぶ！マリ、1瓶もらっていいですか～ 田舎の人を刺す蚊はおいしくないですよ"}]:[{n:"kati",f:"happy",l:"casual",t:"マネージャーのお母さん、すごくやさしいですね。蚊取り線香まで。わたし、2つもらいますね"}])]],
 [32,G=>[...mgPhone,mgM("お母さんの友達の子、あなたと同級生の。あの子、部長になったんですって。お給料もまた上がって"),mgM("お母さん、何も言ってないわよ。ただ話しただけ"),
   {n:"nar",t:"何と答える？",choice:[{t:"「ここでも一日中マネージャーって呼ばれてる」",then:[{n:"nar",t:"電話の向こうが2秒黙って、それから母が笑い出した"},mgM("この子ったら …本当ね。お母さんも友達に話しちゃおう")]},
    {t:"黙って、母に話を続けさせる",then:[mgM("…疲れてるの？声が疲れてるみたい"),mgM("急いで何かになる必要なんてないのよ。お母さんは心配なだけ")]}]}]],
 [44,G=>[...mgPhone,mgM("ニットおばさんが家族のLINEグループに動画を送ってきたの。赤い布を巻いたあの女の子、おじいちゃんが育てた子じゃない？"),mgM("強いのね。お母さん、見ててハラハラしちゃった"),
   mgM("お父さんも見てたのよ。2回も。でも押し間違えたって言い張ってる"),{n:"nar",t:"遠くからお父さんの「本当に押し間違えたんだ」という声"}]],
 [51,G=>[{n:"nar",t:"大晦日の夜、街の花火の音がジムまで届く。カウントダウンのちょうどそのとき、電話が鳴った"},
   {n:"nar",t:"今度、最初に話したのは母ではなかった"},mgF("…正月は帰ってくるのか"),
   {n:"nar",t:"お父さんに何と答える？",choice:[{t:"「今年はジムでお祝いしたい」",then:[mgF("うむ"),{n:"nar",t:"長い沈黙。電話が切れたかと思うほどだった"},mgF("…じいさんに手を合わせておいてくれ")]},
    {t:"「まだ考えてない」",nk:1,then:[mgF("考えなくていい。来ないなら来なくていい。聞いただけだ"),mgM("（電話を奪って）お父さんはね、会いたいって意味よ")]}]}]],
 [62,G=>[...mgPhone,mgM("家のあなたの部屋、まだ片づけてないの。シーツは毎月洗ってるわ"),mgM("帰ってこいって意味じゃないのよ …まだあるって言いたいだけ")]],
 [76,G=>[...mgPhone,mgM("ナムプリック・ナロックと肉でんぶを郵便で送ったわ。2箱。小さい箱はあなたの、大きい箱は子どもたちで分けて"),mgM("…それで、自分のお給料はいくらなの。ジムはあなたに払えてるの？"),
   {n:"nar",t:"何と答える？",choice:[{t:"正直に、会社より少ないけれど暮らしていけると話す",then:[mgM("…暮らしていけるならそれでいいの。お金がほしいんじゃない。あなたが困ってないか知りたいだけ")]},
    {t:"「お母さん、心配しないで」",then:[mgM("あなたがそう言うたびに、お母さんは心配になるの")]}]}]],
 [90,G=>[...mgDadPhone,mgF("母さんは市場に行った"),mgF("…ジムの帳簿はどうだ。あの借金の利子はほったらかすな。できるなら元本から先に払え"),
   mgF("お前は経理だ。父さんよりよく知ってるだろう。言ってみただけだ"),{n:"nar",t:"また長い沈黙"},mgF("じいさんも喜んでるだろう。ジムを継ぐ者がいて"),{n:"nar",t:"そして父は、さよならも言わずに電話を切った"}]],
 [102,G=>[...mgPhone,mgM("お母さんが秘密を教えてあげる。お父さんには内緒よ"),mgM("お父さんね、あなたのジムの試合結果表を印刷して冷蔵庫の横に貼ってるの。勝った試合には赤ペンで線を引いて、負けた試合には引かない。でも消しもしないの"),
   mgM("家に来た人みんなに見せてるのよ。忘れないように貼ってるだけだって。何を忘れるんだか")]],
 [116,G=>[...mgPhone,mgM("誰かいい人できたの？最近電話してくる声が、やけに機嫌いいじゃない"),
   {n:"nar",t:"何と答える？",choice:[{t:"「お母さん、聞きすぎ」",then:[mgM("生まれたときから育ててるんだから、聞けばわかるわよ。いるなら一度連れてきてね")]},
    {t:"話を変えて、父のヒザのことを聞く",then:[mgM("話を変えるのがお父さんそっくり …お父さんのヒザはあんまりよくないけど、毎日文句は言えてるから、まだ元気ってこと")]}]}]],
 [130,G=>[...mgPhone,mgM("今年のソンクラーン、お父さんとチェンマイに行こうかと思ってるの。あなたが20階のビルを捨てて住んでるジム、見てみたくて"),
   mgM("でもお父さん、ヒザがよくなくて。お医者さんに遠出はしばらく控えろって …また別の日を探すわね")]],
 [144,G=>[...mgPhone,mgM("前の会社の人から家に電話があったのよ。あなたを探してて、戻ってきてほしいって。前よりいいポジションで"),mgM("番号はまだ教えてないわ。先にあなたに聞こうと思って"),
   {n:"nar",t:"お母さんに何と答える？",choice:[{t:"「今は仕事があるって伝えて」",then:[mgM("…そう答えると思った。昨日もうそう伝えておいたわよ。あなたにはもう仕事があるって")]},
    {t:"「とりあえず番号を聞いておいて」",then:[mgM("わかった、控えておくわね …でもあなたの声、戻りたい人の声じゃないわよ。お母さんにはわかる")]}]}]],
 [158,G=>[...mgDadPhone,mgF("父さんは昨日の夜、お前のジムの大一番のライブを見た"),mgF("…最初は、お前が仕事から逃げてあっちへ行ったと思っていた"),mgF("父さんが間違っていた"),
   mgF("ジムがうまくいってるなら、そこにいろ。父さんは何も言わん"),{n:"nar",t:"父が電話で話した中で、いちばん長い言葉だった"},mgM("（電話を奪って）お父さん泣いてるのよ。お母さんが言ったって言わないでね")]]
];
/* afterwards: small everyday calls now and then */
const MG_SMALL=[
 G=>[...mgPhone,mgM("ご飯食べた？…食べたならよかった。別に用はないの、聞きたかっただけ")],
 G=>[...mgPhone,mgM("バンコクは一日中雨よ。チェンマイも降ってる？…ちゃんと布団かけてね")],
 G=>[...mgPhone,mgM("ニットおばさんがね、あなたのジムは男子の選手も取るのかって。甥っ子が試合に出たいんだって。お母さん、あなたのジムは女子の選手だけって言っておいたわ")],
 G=>[...mgPhone,mgM("肉でんぶ、また3瓶送ったわよ。この前、子どもたちが取り合いして食べたって聞いたから")],
 G=>[...mgDadPhone,mgF("…押し間違えた"),{n:"nar",t:"そして電話は切れた。10分後に母からメッセージ。「お父さん、わざと電話したのよ。照れくさくて切っちゃったの」"}],
 G=>[...mgPhone,mgM("ガパオを作ったら、あなたのことを思い出したの。目玉焼き2つのせるのが好きだったでしょ。ジムで誰か卵を焼いてくれる？")]
];
EVENTS.push(
 {id:"mg_call",pri:1,look:"casual",bg:"camp",when:G=>{const F=G.flags;if(F.mgCall==null){const a=absWeek(G);F.mgCall=a<=8?0:Math.max(0,MG_CALLS.findIndex(c=>c[0]>=a-4));if(F.mgCall<0||MG_CALLS.every(c=>c[0]<a-4))F.mgCall=MG_CALLS.length;}/* saves from before v1.91.260 join the calls where their year is */
   const i=F.mgCall,last=F.mgCallAbs||-99;
   if(absWeek(G)<last+8)return false;return i<MG_CALLS.length?absWeek(G)>=MG_CALLS[i][0]:absWeek(G)>=last+13;},
  steps:[{inject:G=>{const F=G.flags,i=F.mgCall||0;F.mgCall=i+1;F.mgCallAbs=absWeek(G);
   return i<MG_CALLS.length?MG_CALLS[i][1](G):MG_SMALL[(i-MG_CALLS.length)%MG_SMALL.length](G);}},{fx:G=>{delete G.seen.mg_call;}}]}
);
