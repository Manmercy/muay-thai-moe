/* v1.91.461 (Man 15 Dec): the four regional champions get the same "inner side" as the five heroines, once they train with us —
   a hint scene, a chat that opens the subject, a wound scene with a good and a bad answer, a second chance after a bad answer,
   and camp talk that changes once it is resolved. Facts: claude/champion-depth.md.
   Baibua — two selves (fierce in the ring, the smiling spa receptionist off it, not sure which one is her)
   Tabtim — never good enough yet, wants to reach the national top · Alicia — band and boxing both, tired but loves both
   Chaba — can't read or show feelings, lonely, never been to karaoke or a night market with friends.
   Also Alicia's concert weeks: every 4–6 weeks she sings with Sportygal — no fights that week, half training, the camp takes a share. */
const rdF=(G,c)=>G&&G.F&&G.F[c];
const rdIn=(G,c)=>typeof rgdIn==="function"&&rgdIn(G,c);
const rdWk=(G,c)=>{const f=rdF(G,c);return f&&f.joinAbs!=null?gameWeek(G)-f.joinAbs:-1;};
const rdB=(G,c)=>(rdF(G,c)&&rdF(G,c).bond)||0;
const rdFl=(G,k)=>!!(G.flags&&G.flags[k]);
const rdSet=(G,k,v)=>{(G.flags=G.flags||{})[k]=v;};
const rdGo=G=>typeof rgdGap!=="function"||rgdGap(G);
const rdMk={fx:G=>{if(typeof rgdMark==="function")rgdMark(G);}};
const rdChatSeen=(G,c,id)=>!!(G.chatSeen&&Array.isArray(G.chatSeen[c])&&G.chatSeen[c].includes(id)); /* chat.js keeps G.chatSeen[fighter]=[chat ids] */

/* ---------- chats ---------- */
const RD_CHATS={
 baibua:{id:"bbx_smile",need:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=3&&rdB(G,"baibua")>=40&&!!(G.seen&&G.seen.bbx_hint),x:[
  ["家にいた頃は、十五歳からスパの受付に立っていました。いらっしゃいませ、ようこそ。一日に百回以上",[["一日じゅう立ってたの？",1,"朝九時から夕方六時までです。土日も"],["きっと笑顔が上手なんだね",2,"…笑いすぎて頬がつりました。夜は自分で頬をもんでました"],["楽な仕事だね",0,"…はい。楽です"]]],
  ["待たされたからって、おしぼりを顔に投げつけたお客さんがいて。それでも私、笑って謝ったんですよ",[["君は何も悪くないよ",2,"…母が、スパの家の娘はやさしくしていなさいって。意地悪じゃないんです。お客さんに私を好きになってほしかっただけで"],["ひどい人だ",1,"その日は、家の裏でサンドバッグを破れるまで蹴りました"],["いろんなお客さんがいるからね",0,"…はい"]]],
  ["ときどき、わからなくなるんです。受付で笑っている私と、リングで叫んでいる私。どっちが私なのかなって",[["ゆっくり、一緒に答えを探そう",2,"…はい。まだわからないけど、マネージャーさんに聞いてもらったら、少し軽くなりました"],["どっちもだよ",1,"…そうかもしれませんね"],["考えすぎじゃない？",0,"…すみません"]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["マネージャーさん。地方王者になっても、自分がへっぽこだって思うの、これって普通？",[["普通だよ。強い人ほどそう思うんだ",2,"…そうなの？あたしだけ変なのかと思ってた"],["どこがへっぽこなの？",1,"左の蹴りは半拍遅いし、ジャブは軽いし、足さばきは田んぼを耕す水牛。リストがあるんだよ、あはは"],["すごく強いのに",0,"あはは、母ちゃんみたいなこと言うね"]]],
  ["イサーンには、あたしより強いのに大会に出てない人が、まだ何十人もいるんだ。ニン兄ちゃんが、地方のベルトなんてただの地方のベルトだって",[["それは違うよ",1,"…わかってる。でも勝つたびに、その言葉が頭の中で鳴るんだ"],["どこまで行きたい？",2,"全国！茶トラ猫キックがどんなものか、国じゅうに見せてやるんだ！"],["気にしなくていいよ",0,"あはは、もう聞いちゃったよ"]]],
  ["でも、誰にも言わないでね。みんな、タプティムは悩まないって思ってるから",[["約束する",2,"…ありがと。このジムで知ってるの、マネージャーさんだけだよ"],["どうして隠すの？",1,"だって、みんなを笑わせるのがあたしの役だから。あたしが落ち込んだら、長いテーブルが静かになっちゃう"],["つらいときは言ってね",1,"…今、言ったじゃん。あはは"]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["知ってますか？インタビューでは毎回、同じことを聞かれるんです。「バンドとムエタイ、どちらかを選ぶなら？」って",[["何て返したの？",2,"選びません、って答えると、見出しはいつも「アリシア、まだ決められず」になるんです"],["どのくらい聞かれるの？",1,"六十一回です。数えてます"],["さっと選べば終わりだよ",0,"…That's exactly what they say."]]],
  ["料理好きの歌手には、誰も選べなんて言わない。でもムエタイをする女の子には、みんなすぐ選ばせたがるんです",[["二つとも、うますぎるからだよ",2,"…ふふ、その答え、新しいですね。次のインタビュー用にメモしておきます"],["それは不公平だね",1,"Not fair at all. でも、おかしくないって思わせてみせます"],["体を心配してるんだよ",1,"そういう人もいます。わかってます"]]],
  ["歌い終わるのが夜中の一時で、朝五時から練習っていう日もあって。私もこっそり思うんです、一つだけなら楽だったのにって",[["思うだけなら、負けじゃない",2,"…ありがとうございます。思っただけで、もう負けなんじゃないかって怖かったんです"],["どっちを残したい？",0,"…いいえ。一つにしたいんじゃないんです。ただ、疲れただけ"],["疲れたら、話してよ",2,"Deal. でも、夜中の一時でも電話に出てくださいね"]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["…カラオケって、どうやって歌うの",[["曲を選んで、画面を見ながら歌うんだよ",1,"…それだけ。簡単だね"],["行ったことないの？",2,"…ない"],["どうして聞くの？",1,"…なんでもない"]]],
  ["子どもの頃は四時に起きて、お父さんと船に乗って、帰ったら練習、夕方もまた練習。学校の友達は金曜に市場へ行ってた。私は行ったことない",[["誰も誘ってくれなかった？",2,"…一度だけ。時間がないって言ったら、もう誰も誘わなくなった"],["大変だったね",1,"…大変じゃない。慣れてる"],["市場なんて、ただの市場だよ",0,"…うん"]]],
  ["今日、マリが泣いてた。なんで泣いてるのって聞いたら、もっと泣いた。…私、また言い方まちがえた？",[["まちがってないよ。でも「大丈夫？」って聞いてみて",2,"…大丈夫？ …覚えた"],["抱きしめてほしかったんじゃないかな",2,"…抱きしめる。私、苦手。三秒でいい？"],["気にしなくていいよ",0,"…うん"]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"木曜の午後のスパーリング。リングの上はバイブアとカティ。カティの蹴りが一度、空を切った"},
  {n:"baibua",f:"angry",t:"来なさいよ！その程度！？もう一発！"},
  {n:"nar",t:"その声が大きくて、サンドバッグを叩いていた子たちが一斉に振り向いた。バイブアが踏み込み、ヒジがカティのあごをかすめる"},
  {n:"nar",t:"終わりのゴング。バイブアはロープをくぐって出てくると、すぐカティに頭を下げた"},
  {n:"baibua",f:"flustered",t:"すみません、すみません。痛くないですか、お水いりますか、私、取ってきます"},
  {n:"kati",f:"surprised",t:"待って、さっきの、誰？"},
  {n:"baibua",f:"happy",t:"私です …たぶん"},
  {n:"nar",t:"バイブアは小さく笑って、水を取りに行った。でも、コップを持つ手はまだ震えていた"}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"バイブアの最新の試合動画がフィードに上がった。相手に叫んだ場面だけが切り取られ、何度も繰り返されている"},
  {n:"nar",t:"いちばん上のコメントは「男みたいに荒っぽい。かわいくない」。二番目は「リングの上と外で別人。猫かぶり？」"},
  {n:"nar",t:"その夜、バイブアの母から電話が来た。部屋の前を通りかかると、スピーカーから声が聞こえた"},
  {n:"nar",t:"「スパのお客さんが動画を見てね、受付の子よねって聞くから、そうですって言ったの。…リングを下りたら、いつものバイブアに戻るのよ」"},
  {n:"baibua",f:"happy",l:"casual",t:"はい、お母さん。わかってます"},
  {n:"nar",t:"夜十時、更衣室の明かりがまだついていた。鏡の前にバイブアがいる。スパの受付の笑顔、それからリングの上の顔。交互に作っている"},
  {n:"baibua",f:"surprised",l:"casual",t:"…マネージャーさん。私、変なことなんてしてませんよ"},
  {n:"baibua",f:"pout",l:"casual",t:"ただ…見てただけです。どの顔が本当の私なのかなって"},
  {n:"baibua",f:"pout",l:"casual",t:"リングの上なら叫べます。誰も怖くない。下りたら、みんなに謝って、みんなに笑う。みんな、笑ってる私が好きなんです。でも、笑ってる私は疲れます"},
  {n:"baibua",f:"pout",l:"casual",t:"叫んでるほうが本当の私だったら、私、母が望むようないい娘じゃないってことですよね"},
  {n:"nar",t:"バイブアは鏡を見た。笑っていなかった",choice:[
   {t:"どれが本物か、急いで答えを出さなくていい。このジムでは、誰かのために笑わなくていいんだ。笑いたくなければ、笑わなくていい",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…笑わなくても、いいんですか"},
    {n:"nar",t:"バイブアは鏡に向かって、何もない顔をしてみた。受付でも選手でもない。ただの、眠そうな女の子の顔"},
    {n:"baibua",f:"happy",l:"casual",t:"…笑ってない私の顔、別に怖くないですね"},
    {n:"nar",t:"そして彼女は笑い出した。今まで聞いたどの笑い声より大きく、口も隠さずに"},
    {n:"baibua",f:"happy",l:"casual",t:"明日は、先に謝るのをやめてみます。何も悪いことをしてないなら。…まずは、一日だけ"}]},
   {t:"リングを下りたら、いつものかわいいバイブアでいればいいよ。みんな、それが好きなんだから",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"はい。マネージャーさん、母と同じことを言いますね。そうします"},
    {n:"nar",t:"バイブアは君に笑いかけた。スパの受付と寸分違わない笑顔だった。それから、更衣室の明かりを消した"}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"配達の人がグローブの箱を入口に放り投げ、箱が割れた。バイブアが急いで拾いに走る。投げたのは相手なのに、笑って謝っていた"},
  {n:"nar",t:"その深夜、サンドバッグの音がやまなかった。バイブアが一人で蹴っている。鎖が震えるほど蹴って、止まり、サンドバッグに頭を下げた"},
  {n:"baibua",f:"pout",l:"casual",t:"…すみません"},
  {n:"nar",t:"彼女は、サンドバッグに謝っていた",choice:[
   {t:"あの日の言葉はまちがいだった。このジムでは、誰にも笑わなくていいし、悪くないなら謝らなくていい",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…覚えててくれたんですか"},
    {n:"baibua",f:"happy",l:"casual",t:"じゃあ明日また配達の人が箱を投げたら、「丁寧に置いてください」って言います …笑わないで"}]},
   {t:"いい蹴りだね。もう寝なさい",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"はい、おやすみなさい"},{n:"nar",t:"彼女は君に笑いかけ、それからサンドバッグにも笑いかけた"}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"試合に勝った夜。長いテーブルは今月いちばんのにぎやかさだった。タプティムは誰よりも大きく笑い、赤いジュースで全員と二回ずつ乾杯した"},
  {n:"nar",t:"夜十一時、ビデオ室の前を通ると、まだ明かりがついていた。タプティムが自分の試合を四分の一の速さで見て、ひとつの蹴りで止めている"},
  {n:"tabtim",f:"surprised",l:"casual",t:"あ、マネージャーさん！何もしてないよ。ただ見てただけ"},
  {n:"tabtim",f:"happy",l:"casual",t:"勝ったんだけどね、あはは …でもこの蹴り、半拍遅い。もっと強い相手だったら、カウンターでやられてた"},
  {n:"nar",t:"いつもより早く画面を消し、笑ってごまかすと、長いテーブルへ戻っていった"}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"有名な女子ムエタイのページが、今年の全国女子選手ランキングを発表した。タプティムは九位だった"},
  {n:"tabtim",f:"happy",l:"casual",t:"九位！あはは、思ったよりいいじゃん。十位にも入らないかと思ってた！"},
  {n:"nar",t:"長いテーブルのみんなが拍手した。タプティムは大声で笑って、早めに寝ると席を立った"},
  {n:"nar",t:"午前四時。ミットの音が一定のリズムで響き、君は目を覚ました。タプティムが柱に吊ったミットを一人で蹴っている。バンテージの指の関節に、血がにじんでいた"},
  {n:"tabtim",f:"surprised",l:"casual",t:"…マネージャーさん、なんで起きてるの。寝てよ。ちょっと多めに練習してるだけだから"},
  {n:"nar",t:"彼女は笑った。でもその笑顔は、目まで届いていなかった"},
  {n:"tabtim",f:"sad",l:"casual",t:"…九位ってことはさ、あたしより強い人が八人いるってことだよね。ニン兄ちゃんから「たった九位か」ってメッセージが来た"},
  {n:"tabtim",f:"sad",l:"casual",t:"負けるたびに笑うのはね、笑わなかったら泣いちゃうからだよ。みんな、タプティムは悩まないって思ってる"},
  {n:"tabtim",f:"sad",l:"casual",t:"まだ足りないんだ。全国まで行きたい。でも練習するほど、自分がまだ遠いってわかるの"},
  {n:"nar",t:"バンテージの別のところにも、血がにじんできた",choice:[
   {t:"もう十分強いよ。そして、まだまだ強くなれる。二つとも本当だ。全国へ一緒に行こう。でも、自分を傷つけないやり方で",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…もう強い、と、まだ強くなれる。両方いっしょでもいいの？"},
    {n:"nar",t:"バンテージをほどくのを手伝った。タプティムはリングの床に座り込み、長いこと黙っていた。やがて涙がこぼれた。笑い声でごまかさずに"},
    {n:"tabtim",f:"happy",l:"casual",t:"…はは、泣いちゃった。マネージャーさんの前で、恥ずかしいな"},
    {n:"nar",t:"その朝、練習場の前のホワイトボードに大きな字があった。「茶トラ猫 → 全国」。その下に小さく「日曜は休み（マネージャー命令）」"}]},
   {t:"全国九位だって、もう十分すごいよ。満足していいんじゃない？",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"あはは、そうだよね。満足してるよ。さ、寝よ寝よ"},
    {n:"nar",t:"彼女はいつもどおりのところで笑った。でもその週、練習場の明かりは毎晩午前四時についていた"}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"長いテーブルの夕食。ファーが、いつもならタプティムが涙を流して笑うネタを話した。今日は、笑うのが二秒遅かった"},
  {n:"fah",f:"pout",l:"casual",t:"タプティム！これ、ファーのいちばん面白いネタなんだからね！"},
  {n:"tabtim",f:"happy",l:"casual",t:"あはは、面白い面白い"},
  {n:"nar",t:"夕食のあと、彼女の指の関節に新しい絆創膏が三枚貼ってあるのが見えた",choice:[
   {t:"あの日の言葉はまちがいだった。もう十分強いし、まだ強くなれる。一緒に全国へ行こう。でも日曜は休むこと",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…覚えててくれたんだ"},
    {n:"tabtim",f:"happy",l:"casual",t:"じゃあ、ボードに書いていい？「茶トラ猫 → 全国」って、大きな字で。みんなに見えたら、もう四時にこっそり練習しなくていいし"}]},
   {t:"手、どうしたの？",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"走ってて転んだんだ、あはは。ほんとドジだよね"}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"アリシアがジムの前で、ラジオの電話インタビューに答えていた。英語とタイ語を混ぜながら、合いの手のようにきれいに笑う"},
  {n:"alicia",f:"happy",l:"casual",t:"…選びません。どちらも私の夢ですから。呼んでいただいて、ありがとうございました"},
  {n:"nar",t:"電話を切ると、スマホのメモを開いた。画面をそらされる前に、いちばん上の行が見えた。「選べと言われた回数：60」。彼女はゼロを消して、一を打った"},
  {n:"alicia",f:"flustered",l:"casual",t:"…見てませんよね？ Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"午前五時、レコード会社のバンがジムの前に止まった。アリシアはステージの化粧のまま、頬にラメをつけて降りてきて、まっすぐバンテージを巻きに行った"},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. コンサートが終わったのが一時。車で三時間寝ました。十分です。今日はキックの練習ですね"},
  {n:"nar",t:"片手だけバンテージを巻いたところで、ベンチに座ったまま眠ってしまった。もう一巻きが床に転がっていく"},
  {n:"nar",t:"朝七時、クルー・デーンが見つけてタオルをかけてやり、「体は一つしかないんだぞ」と小声で言ってから、練習場の明かりをつけに行った"},
  {n:"alicia",f:"surprised",l:"casual",t:"…何時ですか。七時！？朝の練習、逃しちゃった"},
  {n:"alicia",f:"pout",l:"casual",t:"クルー・デーンが言ってたんですね。体は一つしかないって。みんなそう言います。ショーの監督も、母も一度だけ"},
  {n:"alicia",f:"pout",l:"casual",t:"疲れました。すごく疲れた …でも、どっちかをやめたら、選べって言った人たちに「ほらね」って言われる。そしたら、私の負けです"},
  {n:"alicia",f:"sad",l:"casual",t:"選びたくないんです。バンドもムエタイも好き。I love both. 二つ好きなだけで、どうしてこんなに疲れるの"},
  {n:"nar",t:"頬のラメが、涙でにじんでいた",choice:[
   {t:"あの人たちに証明しなくていい。好きだから二つやる、それで十分だ。疲れた日は休んでいい。休んでも、誰にも負けたことにならないよ",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"…休んでも、負けじゃない"},
    {n:"alicia",f:"happy",l:"casual",t:"選べじゃなくて、休めって言ってくれたの、あなたが初めてです …考えてみたら、いちばん簡単な答えなのに"},
    {n:"nar",t:"その日の昼前、アリシアと二人で予定表を作った。コンサートのある週は、軽めでも練習は続ける。次の週にしっかりやる"},
    {n:"alicia",f:"happy",l:"casual",t:"半分の練習は、あきらめじゃない。It's a plan. 六十二回目のインタビューで、そう答えます"}]},
   {t:"そんなに疲れるなら、どちらか選んでみたら？",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"…あなたも、みんなと同じこと言うんですね"},
    {n:"nar",t:"アリシアはもう片方の手にもバンテージを巻き終え、何も言わずに練習場へ入っていった。頬のラメは、一日中ついたままだった"}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"午前一時、電話が鳴った。コンサートの舞台裏にいるアリシアからだった"},
  {n:"alicia",f:"sad",l:"casual",t:"…夜遅くにすみません。今日、歌い終わって思い出したんです。明日は五時から練習だって。そしたら、どっちを選べばいいのって、もう誰にも聞きたくなくなって"},
  {n:"alicia",f:"sad",l:"casual",t:"あの日、選べって言われて、私、怒ってました …なのに、まだあなたに電話してる。変ですよね"},
  {n:"nar",t:"彼女の後ろで、舞台を片づける音がしていた",choice:[
   {t:"あの日の言葉はまちがいだった。選ばなくていい。明日の五時は来なくていいから、まず休んで。それから一緒に予定表を作ろう",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"…八時まで寝てても、いいんですか？"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. でも、予定表はきれいに作ってくださいね。両方の楽屋に貼りますから"}]},
   {t:"もう寝なさい。明日また話そう",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"…はい。Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"金曜の夕方、女の子たちが市場の裏のカラオケに行く約束をして、ジムの前はにぎやかだった"},
  {n:"nar",t:"チャバーは近くのベンチで、バンテージをたたんでいた。同じ一本を、三回目"},
  {n:"nar",t:"誰も彼女を誘わなかった。誘いたくないからではなく、チャバーはこういうのが好きじゃないと、みんな思っていたから"},
  {n:"nar",t:"車が出ていった。チャバーは長いことジムの門を見つめ、それから同じバンテージを、四回目にたたみ始めた"},
  {n:"chaba",f:"happy",l:"casual",t:"…なんでもない"}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"マリが縁日の試合に判定負けして、舞台裏で泣いていた。みんなが囲んで慰めている"},
  {n:"chaba",f:"happy",l:"casual",t:"負けたのは、ガードが下がったから。三ラウンドで十二回"},
  {n:"nar",t:"みんなが黙った。マリの泣き声が大きくなる。チャバーはまわりを見回し、わけがわからないまま、その場を離れた"},
  {n:"nar",t:"夜八時、女の子たちはマリを元気づけようと夜市へ出かけた。チャバーに声をかけた人はいなかった"},
  {n:"nar",t:"君は、ジムの裏の水辺で一人座っているチャバーを見つけた。もう誰も使っていない古い扇風機を直している"},
  {n:"chaba",f:"happy",l:"casual",t:"…本当のことを言った。なんでみんな黙るの"},
  {n:"chaba",f:"pout",l:"casual",t:"人の気持ちが、わからない。いつも、言ってからまちがいだって気づく …それで、一人になる"},
  {n:"chaba",f:"pout",l:"casual",t:"子どもの頃は、船とムエタイしかなかった。友達と夜市に行ったことない。カラオケも行ったことない"},
  {n:"chaba",f:"pout",l:"casual",t:"…一度だけ、行ってみたい。普通の人みたいに"},
  {n:"nar",t:"手の中のドライバーが止まった",choice:[
   {t:"夜市に行こう。今から。道々、みんながどう思ってるか教えるから、マリに自分でごめんって言ってみて",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"…今から"},
    {n:"nar",bg:"night_north",t:"夜市は人でいっぱい。チャバーはぴったり横を歩いた。負けて泣いている人は、負けた理由を聞きたいわけじゃない。ただ、そばに誰かがいるって知りたいだけだと、歩きながら話した"},
    {n:"chaba",f:"happy",l:"casual",t:"…覚えた"},
    {n:"nar",t:"焼き団子の屋台で女の子たちに会った。チャバーはまっすぐマリのところへ歩いていく"},
    {n:"chaba",f:"pout",l:"casual",t:"…ごめん。言い方、きつかった。マリ、いい試合だった。一ラウンド目、すごくよかった"},
    {n:"mali",f:"surprised",l:"casual",t:"…チャバー先輩"},
    {n:"nar",t:"マリがチャバーを抱きしめた。チャバーは棒立ちになった"},
    {n:"chaba",f:"flustered",l:"casual",t:"…三秒 …五秒でもいい"},
    {n:"nar",t:"その夜、チャバーはまだ試したことのない屋台を全部回った。お菓子の袋が五つ。ジムに着く前に二つ食べきった"}]},
   {t:"言ったことは正しいよ。みんなが気にしすぎなんだ",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"…うん"},
    {n:"nar",t:"チャバーは扇風機を直しきった。羽根は回る。でも使う人はいない。翌週、長いテーブルの彼女の席は、もうひとつ端へずれていた"}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"みんながカラオケから帰ってきた。車の中でもまだ大声で歌っている。チャバーはいつものように、ジムの門を開けて待っていた"},
  {n:"nar",t:"マリがチャバーに、カラオケの小さなペンライトを渡した。「おみやげです～」チャバーは受け取り、何と言えばいいかわからなかった"},
  {n:"chaba",f:"pout",l:"casual",t:"…マネージャー。あの日、みんなが気にしすぎだって言ってた。でも、マリがおみやげをくれた。何て言えばいい"},
  {n:"nar",t:"チャバーは手の中のペンライトを見つめた",choice:[
   {t:"あの日の言葉はまちがいだった。「ありがとう。次は一緒に行ってもいい？」って言ってみて",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"…マリ、ありがとう。次、一緒に行ってもいい？"},
    {n:"mali",f:"happy",l:"casual",t:"もちろんです、チャバー先輩！次の金曜にもう行きましょう！"},
    {n:"chaba",f:"happy",l:"casual",t:"…次の金曜。書いた"}]},
   {t:"ありがとうって言えばいいよ",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"…ありがと"},{n:"nar",t:"マリは笑って、部屋へ入っていった。チャバーはペンライトを持ったまま、しばらく扉の前に立っていた"}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","丁寧に置いてください"],["k","バイブアが笑ってない！"],["baibua","今日は笑いたくないんです …でもカオソーイがおいしかったので、ちょっとだけ笑いました"]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","バイブア先輩、今日謝ったのたったの三回です！数えました！"],["baibua","その三回は、本当に私が悪かったんです"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","今日はプロイに練習で負けた。笑ってごまかさないよ。もう一回！"],["p","…来な"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","（ボードの「茶トラ猫 → 全国」の横に、もう一本線を引く）"],["tabtim","日曜は休みだよ、マネージャー命令！"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","今週はコンサートなので、軽めの練習です。It's a plan."],["r","彼女の予定表、私のより正確です"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","（Sportygalの曲を口ずさみながら、ミットを叩く）"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","…マリ、今日はどんな気持ち？"],["m","チャバー先輩が聞いてくれた！元気です～！すっごく元気！"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","チャバー、三十八点！あはは"],["chaba","…もう一曲"]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["ロッブリー","バンコク","コーンケン","ハートヤイ","チェンマイ","パタヤ"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"アリシアはその週Sportygalのコンサートがあって、試合に出られない":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ アリシアがSportygalのコンサートで歌った：${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} ジムの取り分 ฿${sh.toLocaleString()}${both?" · 決めた予定表どおり軽めの練習":" · 練習は半分、疲労が増える"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"アリシアのコンサートの予定",d:`アリシアのSportygalコンサート：${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]}年目 第${alGigWkLabel(G,q.at)}週 · その週は試合を入れられない ${both?"決めた予定表どおり軽めの練習":"練習は半分、疲労も増える"}`,
    res:`ジムの取り分 ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

/* ---------- register ---------- */
(function(){for(const c in RD_CHATS){if(typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];if(!CHAT[c].some(x=>x.id===RD_CHATS[c].id))CHAT[c].push(RD_CHATS[c]);}}
  if(typeof EVENTS!=="undefined")for(const e of RD_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RD_TALK);})();
