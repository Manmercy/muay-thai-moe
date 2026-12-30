// ================= MUAY THAI MOE — RADIO GAME SHOW "แฟนพันแท้มวยเด็ดเจ็ดครก" (v1.91.127, Man 24 พ.ย.) =================
// The community radio invites the player after they keep answering its weekly quiz right (every 3 right answers, at most 4 shows a season).
// 20 questions up a money ladder to ฿100,000, a timer on each, safe points at Q5/Q10/Q15, walk away any time with what is banked.
// Lifelines (once each): cut two wrong answers · ask the studio audience · phone someone close (Kru Daeng or a fighter you know).
// Everything the show needs to resume lives on the mail itself (m.k, m.bank, m.cq, m.ord, m.used…), so a reload never loses a show.
const QS_LAD=[200,400,700,1000,2000,2500,3000,4000,5000,7000,8000,9000,11000,13000,15000,18000,21000,25000,30000,40000]; /* v1.91.585 (Man, 29 Dec: "lower it"): 12 shows a year instead of 4, so a year still pays about what it did (top 480k, was 400k) */
const QS_SAFE=[4,9,14];
const QS_TIME=[35,40,45,50]; /* v1.91.497 (player feedback 12 Dec: "the timer runs out too fast") — +10 s on every tier, and the clock starts 1.5 s after the question appears */
const QS_ABC=["A","B","C","D"];
const QS_HOST="ピアック親分";
// [question, [4 answers], right index, fact shown after the answer]
const QS_Q=[
[ // tier 1 — warm-up (Q1–5)
["ムエタイは「いくつの武器の芸術」と呼ばれる？",["二つの武器","八つの武器","四十八手","八百万"],1,"パンチ、キック、ヒザ、ヒジが二つずつで、合わせて八つの武器"],
["試合の前に、選手が師への敬意をこめてリングで舞うことを何という？",["盆踊り","ワイクルー・ラムムアイ","エアロビクス","お礼参りの舞"],1,"ワイクルーは師や両親、神聖なものへの感謝を表す。体を温め、相手の様子を見る意味もある"],
["ワイクルーの時、選手が頭につけている輪を何という？",["モンコン","ヘルメット","猫耳カチューシャ","大きな花輪"],0,"師匠やセコンドがかぶせ、試合が始まる前に外す"],
["身を守ってくれると信じて、選手が腕に巻く布を何という？",["パーカオマー（腰布）","プラチアット","マフラー","おばあちゃんのハンカチ"],1,""],
["リングの二人の選手のコーナーは何色？",["赤と青","ピンクと紫","白と黒","緑と金箔"],0,"残りの二つはニュートラルコーナーと呼ばれる"],
["大きな会場の基準では、プロのムエタイは何ラウンド？",["3ラウンド","5ラウンド","12ラウンド","どちらかのお腹がすくまで"],1,"1ラウンド3分、間の休憩は2分"],
["組み合ったままの選手を離れさせる時、審判は何と言う？",["「イェーク！（離れて）」","「ちょっと待ってね」","「いったんCMです」","「ご飯食べた？」"],0,"「チョック！」は試合を始める合図"],
["ムエタイの試合中に演奏されるのは、どんな楽器の組み合わせ？",["ジャワ笛、ケーク太鼓、チン（小さなシンバル）","ギターとベースとドラム","ピン、ケーン、ウォートのイサーン楽器","バイオリン四本"],0,"「ウォン・ピークローン」という楽団で、戦いが激しくなるほどリズムが速くなる"],
["ムエタイで「ティープ」とは、どんな技？",["足の裏で相手を押す","リングの周りを自転車で走る","冗談を言う","コーナーへ逃げる"],0,"うまいティープは、ラウンド中ずっと間合いを支配する"],
["試合の前に選手が体に塗って筋肉を温める、会場中に強い匂いが広がるものを何という？",["ムエタイオイル","サラダ油","オイスターソース","エンジンオイル"],0,""],
["試合中、選手が歯を守るために口に入れるものは？",["マウスピース","おばあちゃんの入れ歯","チューインガム","おにぎりにしたもち米"],0,""],
["「カーイ・ムエ（ムエタイジム）」とは、どんな場所？",["選手が練習し、暮らす場所","ボーイスカウトのキャンプ場","ルークトゥンの合宿所","ムーガタ屋"],0,"子どもの頃からジムに住み込む選手も多い"],
["コーナーで選手に水を渡し、休憩中に作戦を伝える人を何という？",["セコンド","映画監督","メーヨック（熱心な女性ファン）","配達員"],0,"ちなみにメーヨックは、全力で応援してくれるファンのこと"],
["倒れた選手が立てない時、審判はいくつまで数えるとKO負けになる？",["十点","三","百","寝てしまうまで数える"],0,""],
["ムエタイで反則になるのはどれ？",["相手にかみつく","胴へのキック","ヒザ蹴り","前蹴りで押す"],0,""],
["「ローキック」は主に相手のどこを蹴る？",["脚","審判の膝","会場の天井","財布"],0,"脚に少しずつ効かせると、終盤には相手がまともに立てなくなる"],
["ムエタイとボクシングのいちばん大きな違いは？",["パンチ、キック、ヒザ、ヒジが全部使える","グローブをつける","審判がいる","四角いリングがある"],0,""],
["KOなしで全ラウンドが終わったら、勝敗はどう決まる？",["審判が採点する","じゃんけん","どちらがイケメンかで決める","コイントス"],0,""],
["跳び上がって相手に打ち込むヒザを何という？",["カオ・ローイ（跳びヒザ）","カオ・テーク（割れヒザ）","カオ・オーン（笑うヒザ）","カオ・パップ（折れヒザ）"],0,""],
["ムエタイで「ガード」とは？",["腕を上げて身を守ること","ポイントカード","結婚式の招待状","うちのジムで集めているカード"],0,"ガードが下がった時が、パンチの来る時"],
["試合の前に、選手が体重計に乗るのは何のため？",["体重が階級に合っているか確かめるため","心の重さを量るため","金の重さを量るため","お供えの豚の頭を量るため"],0,""],
["ラウンドの間の休憩中、選手はどこに座る？",["自分のコーナー","審判のひざの上","相手のコーナー","客席側のリングのふち"],0,""],
["ムエタイのキックは、主に脚のどこを当てる？",["すね","足の小指","靴のかかと","靴下"],0,"ムエタイの選手はすねを鍛える。一発でバットに殴られたような威力になる"],
["「テ・カーンコー」は、どこを狙うキック？",["首のあたり","バナナの茎","線香の柄","足首"],0,""],
["ムエタイで「マーイ・ターイ」とは？",["試合を決める必殺技","枯れた木","おじいちゃんの杖","つまようじ"],0,""],
["「ムエ・カオ」と呼ばれる選手の主な武器は？",["ヒザと首相撲","ハイキック","パンチの連打","跳んで避けること"],0,""],
["ムエタイで「ヨック」とは？",["試合の一区切りの時間（ラウンド）","重量挙げ","手を合わせる挨拶","審判へのおだて"],0,""],
["ムエタイを国技とする国は？",["タイ","日本","ブラジル","冥王星"],0,"この問題はサービスです。ピアック親分は優しいので"],
["「ヒジ」を使う技はどれ？",["バックヒジ","前蹴りで押す","斜めのキック","ストレートパンチ"],0,""],
["相手の首を抱え、近い距離でヒザを打ち合うことをまとめて何という？",["プラム（首相撲）","アメリカのプロレス","お別れのハグ","宿題との取っ組み合い"],0,""]
],
[ // tier 2 — getting warm (Q6–10)
["ムエタイの試合中に楽団が演奏する曲の名前は？",["サラマー","ラーオ・ドゥアンドゥアン","ぞうの歌","バナナを食べるコウモリ"],0,"ワイクルーの時はゆっくりで、戦いが激しくなるほど速くなる"],
["ムエタイの選手がリングに入る時、ロープをくぐらず、いちばん上をまたぐのはなぜ？",["頭は尊いものなので、低い所をくぐらない","下のロープに電気が流れているから","かがむのが面倒だから","長い脚を見せたいから"],0,""],
["「ムエ・カートチュアック」とは？",["グローブの代わりに麻ひもを拳に巻いた昔のムエタイ","ロープの上で戦うムエタイ","ひもを引きずりながら戦うムエタイ","縄跳びの準備運動"],0,"その後、安全のためにグローブを使うようになった"],
["昔の歌に「重い拳の___、賢いロッブリー、美しい構えのチャイヤー、素早いターサオ」とある。空欄に入る町は？",["コラート","プーケット","ラヨーン","バーンコーク"],0,"コラートのムエタイは、重い振り打ちのパンチで有名"],
["「チョラケー・ファートハーン（ワニの尾打ち）」とは、どんな技？",["体を回しての後ろ回し蹴り","低くかがんで避ける","カオ・ローイ（跳びヒザ）","倒れて死んだふりをする"],0,"メーマイ・ムエタイの一つ"],
["ムエタイで「グラジャップ」とは？",["股間を守る防具","昔の武器","タイのお菓子","淡水魚"],0,"男子選手の人生でいちばん大事な物です。親分が保証します"],
["「ナーイ・カノムトム」は、どこの国の選手に勝ったことで有名？",["ビルマ","日本","ポルトガル","火星"],0,"マンラ王の前で、続けて十人に勝ったと伝えられる"],
["毎年3月17日は、誰をしのぶ日？",["ムエタイの父、ナーイ・カノムトム","プラヤー・ピチャイ・ダープハック（折れた刀のピチャイ）","KOされたすべての選手","ピアック親分"],0,""],
["ブアカーオ・バンチャメークは、どの大会の優勝で世界的に有名になった？",["K-1 World MAX","ウィンブルドン","東南アジア大会のチェス","ルークトゥン歌謡コンテスト"],0,"2004年と2006年の二度優勝した"],
["「ソーク・グラップ」とは、どんな攻撃？",["体を回転させて後ろ向きにヒジを振る","人のヒジを借りて返す","ひねったヒジが自然に治る","コーナーに歩いて戻る"],0,""],
["上から下へ打ち下ろすヒジを何という？",["ソーク・サップ（打ち下ろし）","ソーク・ガット（突き上げ）","ソーク・チアン（横からの斜めヒジ）","つまようじのヒジ"],0,"「ソーク・ガット」は、下から突き上げるヒジ"],
["プロのムエタイで反則になるのは？",["頭突き","首相撲からのヒザ","切るヒジ","首筋への蹴り"],0,""],
["試合の前に、選手の頭からモンコンを外すのは誰？",["コーナーの師匠やセコンド","審判","対戦相手","優しそうな最前列のお客さん"],0,"モンコンは尊いもの。床に置いたり、またいだりしてはいけない"],
["ワイクルーの時、選手はふつう何回ひれ伏す？",["三回","一回","七回。スタジオの石臼と同じ数","ギャラが高ければ十回"],0,""],
["プロのムエタイの、ラウンドの間の休憩はどのくらい？",["2分","10秒","三十分","クルー・デーンの昔話が終わるまで"],0,""],
["「ムエ・フィームー」と呼ばれる技巧派が大事にするのは？",["駆け引き、回避、カウンター","重いパンチだけ","下がらずに打ち合うこと","歌って相手の邪魔をすること"],0,""],
["ムエタイ選手のリングネームの後ろの部分は、主に何から来ている？",["ジムやスポンサーの名前","お母さんの名前","インスタント麺の銘柄","電話番号"],0,"「シット…（弟子）」で終わったり、所属ジムの名前だったりする"],
["ムエタイの世界で「メーヨック」とは誰のこと？",["選手を全力で応援し、励ますファン","重い物を持ち上げるお母さん","女性の審判","リングを持ち上げる女性"],0,""],
["「ロム・ムエ（八百長）」とは？",["結果を操作するためにわざと負けること。規則にも法律にも反する","リングが滑って転ぶこと","パンチを避けて倒れ込むこと","選手をやめること"],0,"良いジムは絶対に関わりません。ピアック親分からのお願いです"],
["「クラビー・クラボーン」とは？",["武器を使うタイの武術","昔のタイのお菓子","ムエタイの曲の名前","キックの一種"],0,""],
["尊いものとされるモンコンに、してはいけないことは？",["床に置いたり、またいだりする","高い所にしまう","師匠にかぶせてもらう","かぶる前に拝む"],0,""],
["タイで最初の常設の公認スタジアムと呼ばれるのは？",["ラジャダムナン・スタジアム","ターペー・スタジアム","家の裏のお寺の広場","クローントム夜市"],0,"1945年に開場した"],
["ラジャダムナン・スタジアムはどこにある？",["バンコク","チェンマイ","プーケット","火星"],0,""],
["相手の胴を「ティープ」して間合いを取る技は？",["ティープ・ヤン（正面の前蹴り）","ローキック","斜めのヒジ","弧のヒザ"],0,""],
["リングの「ニュートラルコーナー」とは？",["赤でも青でもないコーナー","審判がずっと立っているコーナー","飲み物を売るコーナー","お客さんの撮影コーナー"],0,"相手が倒れた時、もう一人の選手はニュートラルコーナーで待つ"],
["「内臓を貫く左」と呼ばれたタイの選手は誰？",["カオサイ・ギャラクシー","ブアカーオ・バンチャメーク","ソムラック・カムシン","ポーン・キングピッチ"],0,"胴に突き刺さる左で、多くの相手を立てなくさせた"]
],
[ // tier 3 — the real fans (Q11–15)
["メーマイの「モーン・ヤンラック」とは、どんな技？",["足の裏で突き押す","首筋への蹴り","バックヒジ","首を抱えて組む"],0,""],
["メーマイの「ヨー・カオ・プラスメーン」とは、どんな攻撃？",["腰を落として、あごの下へアッパー","コーナーに登る","胸を前蹴りで押す","跳んでハイキック"],0,""],
["広く教えられているメーマイ・ムエタイは何種類？",["15種類","8種類","108種類","3種類"],0,"ほかにルークマイも15種類ある"],
["身分を隠して、タラート・クルアット村の人々とムエタイで戦ったと伝えられる王は？",["スア王（虎王）","タークシン王","ラームカムヘーン王","ナレースワン王"],0,"その町の強豪三人に勝ったという"],
["「虎王」と呼ばれた王は、どの王朝の時代に在位した？",["アユタヤ","スコータイ","ラタナコーシン","ランナー"],0,""],
["マンラ王は、ナーイ・カノムトムを何と言って褒めた？",["シャムの者は全身に毒がある","シャムの者は辛い物に強い","シャムの者は舞がいちばん美しい","シャムの者は朝寝坊だ"],0,"素手でも、十人に勝てるほどだと"],
["ナーイ・カノムトムがビルマへ連れて行かれたのは、どの出来事のあと？",["アユタヤの二度目の陥落","第二次世界大戦","スコータイの建国","チェンマイへの遷都"],0,"アユタヤは1767年に陥落した"],
["タイに初めてオリンピックの金メダルをもたらした選手は誰？",["ソムラック・カムシン","サーマート・パヤクアルン","カオサイ・ギャラクシー","ブアカーオ・バンチャメーク"],0,"1996年アトランタオリンピック、アマチュアボクシング"],
["ムエタイの伝説サーマート・パヤクアルンは、どの団体のボクシング世界王者にもなった？",["WBC","FIFA","NBA","UNESCO"],0,"スーパーバンタム級の世界王者"],
["「マット・ウィアンクワーイ（水牛の振り打ち）」は、どの流派の特徴？",["コラート流","チャイヤー流","ロッブリー流","ターサオ流"],0,""],
["三角形に足を運ぶ、昔のムエタイの歩法を何という？",["三歩の歩み","チャチャチャ","三歩進んで二歩下がる","黄金の三角地帯"],0,""],
["チャイヤーのムエタイは、今のどの県で生まれた？",["スラーターニー","チェンライ","ナコーンラーチャシーマー","チョンブリー"],0,"美しい構えと固い守りで有名 ―「美しい構えのチャイヤー」"],
["昔の歌で「賢い」と言われたのは、どの流派？",["ロッブリー流","コラート流","ターサオ流","チャイヤー流"],0,"駆け引きと誘いがうまい"],
["プラヤー・ピチャイ・ダープハックが仕官する前の名は「トーンディー」。それに続くあだ名は？",["ファンカーオ（白い歯）","ファントーン（金の歯）","テッケン","カーワイ（速い足）"],0,"当時の人のようにキンマを噛まなかったので、歯が白かった"],
["ルンピニー・スタジアムを管理しているのは、どの機関？",["陸軍","森林局","鉄道","タイ・メーヨック協会"],0,""],
["昔からの言い伝えでは、選手の腕に巻くプラチアットは何から作ることが多い？",["お母さんがくれた布に護符を書いたもの","ビニール袋","ジムのカーテン","相手の服"],0,"腕に巻くと、お母さんが守ってくれているようだという"],
["ブアカーオ・バンチャメークがK-1 World MAXで初優勝したのは何年？",["2004","1984","2015","2025"],0,"2006年にも、もう一度優勝した"],
["タイ人で初めて、プロボクシングの世界王者になったのは誰？",["ポーン・キングピッチ","カオサイ・ギャラクシー","サーマート・パヤクアルン","ソムラック・カムシン"],0,"1960年に王座を獲得した"],
["言い伝えでは、ナーイ・カノムトムは続けて何人のビルマの選手に勝った？",["十人","二人","五十人","百八人"],0,""],
["「カオ・コーン（曲線のヒザ）」と「カオ・トロン（まっすぐのヒザ）」の違いは？",["コーンは横から斜めに、トロンはまっすぐ前に突く","コーンは脚をひねった時に使う","トロンは月曜日しか使えない","違いはない"],0,""],
["ムエタイで、下からあごを打ち上げるパンチを何という？",["アッパー","ストレートパンチ","フック","裏拳"],0,""],
["本当にあるメーマイ・ムエタイはどれ？",["ワニの尾払い","しっぽを踏む象","アジを盗む猫","柵を跳び越える軍鶏"],0,""],
["倒れた相手を攻撃するとどうなる？",["反則になる","特別点がもらえる","審判に褒められる","お客さんがチップをくれる"],0,""],
["ムエタイの選手が、サンドバッグやミットを何千回も蹴るのはなぜ？",["すねを強くし、キックのリズムを体に覚えさせるため","サンドバッグが喜ぶから","先生を休ませるため","サンドバッグを壊すため"],0,""],
["ナーイ・カノムトムが戦いを披露した祝宴を開かせたのは誰？",["マンラ王","バインナウン王","アラウンパヤー王","タークシン王"],0,""],
["ラジャダムナン・スタジアムが最初に開場したのは西暦何年？",["2488","2400","2525","2560"],0,""]
],
[ // tier 4 — the big money (Q16–20)
["メーマイの「ナーカー・ビットハーン（尾をねじるナーガ）」とは？",["蹴ってきた相手の足をつかんでねじる","体を回しての後ろ回し蹴り","バックヒジ","前蹴りで押す"],0,""],
["メーマイの「パック・ルークトーイ」は、どの武器で相手のキックを止める？",["ヒジ","歯","頭","先生の棒"],0,"蹴ってきた脚にヒジを突き立てる。蹴ったほうが痛い"],
["メーマイの「ハックコー・エラワン（エラワンの首折り）」とは？",["相手の首を引き下げてヒザを打つ","本物の象の首を蹴る","かがんでパンチを避ける","胸を前蹴りで押す"],0,""],
["ナーイ・カノムトムが戦いを披露したのは、どの仏塔の祝宴？",["ヤンゴンのシュエダゴン","ドイステープ寺院の仏塔","プラパトムチェディ","タートパノム"],0,"仏塔を修復し、傘蓋を掲げる祝いだった"],
["ルンピニー・スタジアムが2014年に移転した先の通りは？",["ラームイントラー","シーロム","ニマーンヘーミン","カオサン"],0,""],
["「素早いターサオ」のムエ・ターサオは、どの県で生まれた？",["ウッタラディット","プーケット","サムットプラカーン","トラート"],0,"足の速さとキックで有名"],
["チャイヤーのムエタイを受け継ぎ、広めた大師範として敬われているのは誰？",["クルー・ケート・シーヤーパイ","ナーイ・カノムトム","プラヤー・ピチャイ・ダープハック（折れた刀のピチャイ）","ピアック親分"],0,""],
["言い伝えでは、コラートのムエタイは麻ひもをどこまで巻いた？",["ヒジまで","指先だけ","肩まで巻いてから首にも巻く","まったく巻かない"],0,"コラート流の大きな振り打ちを支えるため"],
["国際ムエタイ協会連盟（IFMA）が、国際オリンピック委員会から正式に承認されたのは何年？",["2021年","1950年","1988年","まだ承認されていない"],0,"オリンピックへの道の大きな一歩"],
["タイで最初に、国際式のロープを張ったリングが作られたのはどこ？",["スアンクラープ学校のグラウンド","チェンマイのターペー","サナームルアン（王宮前広場）","暁の寺の前"],0,"1921年のこと"],
["ワイクルーの舞で、選手が四つの方角すべてに拝む動きを何という？",["四面梵天","四方の石臼征服","交差点回り","ぐるりと挨拶"],0,""],
["虎王のタラート・クルアットの伝説で、「ナーイ・レック」という選手のあだ名は？",["「重い拳」","「黄金の拳」","「速い足」","「ダイヤモンドのヒジ」"],0,"あとの二人は、死の拳のナーイ・グラーンと、鉄の拳のナーイ・ヤイ"],
["十人に勝ったあと、ナーイ・カノムトムがマンラ王に願ったものは？",["シャムの捕虜を故郷に帰すこと","ビルマ人の妻","天秤一杯の金","将軍の位"],0,"捕虜たちは生まれた国に帰ることができた"],
["ムエタイで麻ひもの代わりにグローブが使われるようになった、主な理由は？",["選手の安全のため","グローブのほうがひもより安いから","ひもが品切れになったから","写真映えするから"],0,""],
["メーマイの「ハック・グアン・アイヤラー（象の鼻折り）」は、何に対する技？",["相手のキックを受けて脚に反撃する","肩を組んで歌う","鼻にストレートを打つ","ロープをくぐって逃げる"],0,""],
["ムエタイの「ルークマイ」は「メーマイ」とどう違う？",["ルークマイは、メーマイから枝分かれして発展した技","ルークマイは、ジムで採れる果物のこと","ルークマイは、子ども専用の技","違いはない"],0,""],
["プロのムエタイの採点では、ラウンドの勝者はふつう何点もらえる？",["10点","100点","1点","ラウンドごとの採点はない"],0,"劣勢だったほうは9点以下になる"],
["昔の歌の「美しい構え」とは、どの流派のこと？",["チャイヤー流","コラート流","ロッブリー流","ターサオ流"],0,""],
["サーマート・パヤクアルンがWBC世界王者になったのは、どの階級？",["スーパーバンタム級","ヘビー級","ミドル級","無重力級"],0,"1986年に王座を獲得した"],
["ナーイ・カノムトムは、連れて行かれる前はどの町の人だった？",["アユタヤ","チェンマイ","パッタニー","ナコーンラーチャシーマー"],0,""],
["ムエタイの世界で、弟子が師匠への敬意を表すために毎年行う儀式は？",["年に一度のワイクルー式","師匠の誕生日会","ムーガタの食事会","サッカー大会"],0,""],
["次のうち、メーマイ・ムエタイで「ない」のは？",["鍋に飛び込むアジ","ワニの尾払い","モーン、柱を支える","エラワンの首折り"],0,"鍋に飛び込むアジ。ピアック親分が今朝思いつきました"]
]];

/* ---------------- host lines (funny on purpose) ---------------- */
const QSL={
 open:"全国のムエタイファンの皆さん、こんにちは！コミュニティラジオ「ぼくらのムエタイ」がお送りする…七つの！なな～つの！石臼～！",
 intro:["私がおなじみの司会、ピアック親分です。スーツは三着、十五年着回しています。今日のは洗ってあるやつですよ",
  "本日の挑戦者は{n}さん！ラジオのクイズに当たりすぎて、局からお呼びした、ムエタイジムのオーナーです。でないと賞品の棚が空になりますからね！",
  "番組の提供は、「グローブも突き抜ける香り」の黄金石臼印の発酵魚ソースと、「塗れば十カウント前に立てる」のダウン印の軟膏です",
  "この番組には、ステージの前に石臼が七つ置いてあります。なぜあるのかは聞かないでください…私も知りません。働き始めた時からありました",
  "{n}さんに大きな拍手を！…すごい音ですね。客席には十二人しかいないのに。ありがとうございます"],
 rule:"ルールはとても簡単。20問正解で四万バーツです！5、10、15問目はセーフポイント。いつでもやめて賞金を持ち帰れます。助っ人は3つ、使えるのは1回ずつ。ムエタイの先生の優しさと同じで、数に限りがあります！",
 ask:[["第{k}問です。簡単です。石臼も笑うくらい簡単です","第{k}問、{a}をかけて！よーく聞いてくださいね","まずは準備運動から。第{k}問です","第{k}問！これを間違えたら、局の前のソムタム屋のおばさんに言いつけますよ"],
  ["第{k}問。汗が出てきました…私のですよ。あなたのじゃありません","第{k}問、{a}をかけて！客席は静まり返り…石臼も静まり返りました","お金が大きくなってきましたよ。第{k}問、カウンターに気をつけて！","第{k}問です。スタッフがガラスの向こうで立って見ています。誰もご飯を食べていません"],
  ["第{k}問！もう第三ラウンドですよ、みなさん。お金は重くなり、石臼は震え始めました","第{k}問、{a}をかけて！最前列のおじさんが姿勢を正しました","第{k}問です。間違えた人の多い問題です。脅しじゃありません。お伝えしただけです"],
  ["第{k}問…もう第五ラウンドです。今も立っている人は本物ですよ","第{k}問、{a}をかけて！！ひと息つかせてください…すぅぅ…よし、聞いてください","第{k}問！これは私も、答えのカードを二回のぞき見しました"]],
 last:"いよいよ最後の問題です!! 四万バーツ!! 伝説の七つ目の石臼が、ステージの真ん中に運ばれました！",
 lock:["{c}番ですね…最終回答ですか？ロック！第五ラウンドの首相撲より固くロック！","{c}番…{n}さんの顔をちょっと拝見…まったく読めません。審判より無表情です","答えは{c}番…スタッフさん、太鼓の音をください…ドン…ドン…ドン…","{c}番ですか…ふーむ…（ピアック親分が必要以上に長くあなたの顔を見つめる）","{c}番…一言いいですか……何でもありません。どきどきしてほしかっただけです"],
 right:["せぇぇいかい！大正解！この前の隣のおばさんの宝くじより当たってる！","正解です！！七つの石臼がお祝いに鳴ります。トン、トン、トン！","正解！{n}さん、これで{a}です！推しがKO勝ちしたファンより大きな笑顔ですね","その通り！後ろの列のお客さんが立ち上がりました…ああ、トイレですね。でも拍手はしてくれました","正解です！嬉しくて台本を忘れました…スタッフさん、その札は何ですか…ああ、「続けて」"],
 safe:"安全地帯です！この{a}は確実に持って帰れます。次の答えが「わかりません」でも！",
 wrong:["あいたたた…回転ヒジより痛い！正解は{c}番です","違います…七つの石臼がいっせいに、ドーン！答えは{c}番","あちゃー…最前列のお客さんが目をおおいました。私もおおいます。答えは{c}番","惜しぃぃい！キックを空振りして、自分で滑って転んだみたいです。正解は{c}番"],
 timeout:["時間切れです！審判の十カウントより長く考えましたね！答えは{c}番","ピーッ！時間です！時計は誰も待ちません。いつも足りないインターバルみたいに。答えは{c}番"],
 quitAsk:"ここでやめますか？{a}を持って帰るか、{nx}をかけて進むか。進んで間違えたら、残るのは{sf}だけですよ…",
 quit:["危ない橋を渡らなければ、けがもしない！五ラウンド前蹴りだけで判定勝ちした選手みたいですね。{n}さん、{a}をどうぞ！","賢い！師匠は言います、退くことを知る者は勝つことを知る…今思いつきましたが、いい言葉でしょう？","お金をもらって、帰って寝ましょう！{a}あれば、ジム全員分の黄金石臼印の発酵魚ソースが買えますよ！"],
 quitReveal:"…ちなみに、続けていたら答えは{c}番でした。ひっひっひ",
 nostart:"まだ一バーツも取っていないのに、もう帰るんですか？スタジオのドアは鍵をかけました。冗談です。でも、一問くらい答えていきませんか",
 win:"四万バーーーツ!!! {n}さんこそ、本物の七つの石臼マスターです！七つ目の石臼が、誰もついていないのに勝手に鳴った！奇跡です！",
 zero:"手ぶらでお帰りです…でも、ダウン印の軟膏を一瓶差し上げます。心に塗ってくださいね",
 home:"それでも{a}はお持ち帰りです！悪くないですよ。黄金石臼印の発酵魚ソースが一年分買えます",
 bye:"{n}さん、そしてムエタイファンの皆さん、ありがとうございました。また次回…七つの…なな～つの…石臼～！",
 cut:"スタッフさん、二つ消してください！…チョキン！チョキン！うるさくてすみません。うちのスタッフは草刈りばさみを使うんです",
 aud:"客席のみなさん、お願いします！ボタンを押してください…（二列目のおばさんが三回押したが、スタッフは止めない）",
 heck:["後ろの列のおじさん：「{x}番だ！わしは1987年から{x}番を応援しとる！」","最前列の子ども：「{x}番！…勘だけど」","ファンのおばさん：「何番でもいいのよ。全部大好きぃぃ！」","バイクタクシーの兄さん：「{x}番です。お客さんの帰りを待ってるんで、手短に頼みます」","屋台のおばさん：「{x}番！当たったら、うちのソムタムも買いに来ておくれよ」"],
 phone:"親しい人に電話！三十秒話せますよ。この通話の提供は…ありません。電話代は{n}さん持ちです",
 phoneBack:"通話終了！手がかりをもらいましたね。信じるも信じないも、あなたの人生です",
 hurry:["時計が動いていますよ…ムエ・ターサオの足より速い！","最後の五秒！何でもいいから答えて！最前列のファンは全部の答えを愛しているそうです！","早く早く！ムーガタのおごりと聞いた選手みたいに早く！","{n}さん…私には時計が見えています。あなたには見えていますか"]
};
/* v1.91.144: more host material, so a season of shows does not run out of jokes */
QSL.ask[0].push("第{k}問です。スタッフいわく、小学生でも答えられるそうです…うちのスタッフは小学生です。局のオーナーのお子さんです","第{k}問、{a}をかけて！これで発酵魚がかめ半分は買えます…小さいかめですよ","第{k}問！ゆっくり読みますね。スポンサーは秒数で払ってくれるので","第{k}問です。間違えても私は怒りません。でも、七つの石臼はとてもがっかりします");
QSL.ask[1].push("第{k}問、{a}をかけて！今、ご家庭のリスナーが四十人になりました。当局の新記録です！","第{k}問です。{n}さんが汗をふいています…あ、ふいているのは私でした","第{k}問！スタッフから紙が来ました。「もっと短くしゃべって」…このまま続けます","第{k}問、{a}をかけて！二つ目のスポットライトをつけてください…電気代が未払いなので一つで十分だそうです");
QSL.ask[2].push("第{k}問、{a}をかけて！ソムタム屋のおばさんが店を閉めて、ガラスの前で見ています。石臼一杯、つきかけのまま","第{k}問…低い声で読みますね…（せき払い）…全然低くない。もういいです","第{k}問です。これは局の近くの師匠に聞きに行った問題です。師匠は答えられず、私を蹴りました","第{k}問！この金額なら、お寺の祭りの試合のギャラ三試合分ですよ");
QSL.ask[3].push("第{k}問、{a}をかけて！！局長が私の後ろに立っています。顔が真っ青です","第{k}問…十二人いたお客さんが、今は十一人。一人は気を失いました。大丈夫、そのうち起きます","第{k}問、{a}をかけて！助言する権利は私にはありません…でも、すごーく助言したいです");
/* pacing: a real host does not joke on every answer — short plain lines in between (these may repeat) */
QSL.lockShort=["{c}番ですね…最終回答ですか？","{c}番…ロック！","答えは{c}番…さあ、どうだ…","{c}番ですね…はい…答えを見てみましょう…"];
QSL.rightShort=["正解です！","正解！次へ進みます！","正解です！これで{a}！","イエス！せぇいかい！"];
QSL.legend="第16問の前に、伝説を一つ…七つ目の石臼は、この局を作った方の物です。二十問全部に正解する人が現れた日、この石臼はひとりでに鳴る、と言い残されました。私は十五年待っています…第16問、{a}をかけて！";
QSL.lock.push("{c}番…スタッフさん、照明を暗く…（スタジオ中の明かりが消える）…そこまで暗くしなくていいです！","{c}番ですね…三十秒間のCMをどうぞ…冗談です。CMの予算はありません","{c}番…{n}さん、自信は何パーセントですか？…答えなくていいです。震える手でわかります","答えは{c}番…七つの石臼が息をのんでいます（石臼は息をしませんが、想像してください）","{c}番…答えの封筒を開けます…のりでくっついています…スタッフさん！もう一度草刈りばさみを！");
QSL.right.push("正解です！二列目のおばさんがまた投票ボタンを押しました…おばさん、今は投票の時間じゃありません","正解！抱きしめさせてください…台が三メートル離れているので、とりあえず空気を抱きしめます","正解です！三つ目の石臼がひとりでに鳴りました…ああ、スタッフが机を蹴ったんですね。すみません","そう！正解！{n}さんなら答えられると、最初からわかっていました（わかっていませんでした）","正解です！ご家庭からお褒めの電話が一件…うちの母でした","せぇいかい！審査員三人全員が十点満点です（この番組の審査員は一人、私だけです）","正解です！局の前のバイクタクシーがクラクションを三回鳴らしてくれました…お客を呼んでいるだけかもしれません");
QSL.wrong.push("不正解です…四つ目の石臼が泣いています（スタッフが水をかけました）。答えは{c}番","違います。本当に残念です…待って、私は笑っていますか？すみません、こういう顔なんです。答えは{c}番","うわぁぁ！後ろの列のおじさんが、もち米のかごを落としました。正解は{c}番","不正解です…スタッフが悲しい曲を流してくれました…試合の曲ですね。あまり悲しくないです。答えは{c}番");
QSL.timeout.push("時間切れです…{n}さんがぴくりとも動かないので、映像が止まったのかと思いました。ラジオなんですけどね。答えは{c}番");
QSL.safeAt=["最初の安全地帯！{a}は確実にお持ち帰り。一つ目の石臼がうなずきました（スタッフが机を揺らしました）","二つ目の安全地帯！{a}はもうあなたの物。二つ目から六つ目の石臼が動き始めました…机がぐらついているだけかもしれません","最後の安全地帯！{a}！残るは、まだ動かない七つ目の石臼だけ…十五年間、動いていません"];
QSL.retWin="{n}さんがまた来てくれました！前回は賞金を持っていかれすぎて、局は石臼を一つ売るはめに…冗談です。石臼は七つそろっています";
QSL.retZero="{n}さんがリベンジに来ました！前回は軟膏をお持ち帰り。もう使い切りましたか？今日ももう一瓶ご用意してあります";
QSL.retChamp="四万バーツの王者が帰ってきました！局は破産しかけましたが、局長が「視聴率がよかった」と言うので、またお招きしました";
QSL.campCall=["始める前にお知らせです。{g}さんから局に三回も電話があり、{n}さんのために曲をリクエストしたいと…お嬢さん、この番組はクイズです。リクエストは受けていません","{n}さんのジムから、ガラスの前に応援が来ています…{g}さんは光るボードまで。「がんばれ」と書いてあります。字も合っている。えらい"];
QSL.fast=["速い！まだ問題を読み終わっていませんよ","審判の笛より速い！自信があるのか、手がすべったのか、どっちですか"];
QSL.clutch=["残り{s}秒で答えた！心臓が止まるかと思いました","ぎりぎり！スタッフはもう時間切れのボタンに指を当てていましたよ"];
QSL.fRight="{f}さんのお手柄です！局からお礼に軟膏を一瓶送ります";
QSL.fIgnoreRight="{f}さんを信じずに正解！{f}さん、もしお聞きなら…代わりに私が謝ります";
QSL.fIgnoreWrong="{f}さんは{x}番だと言いましたよね…どうして信じなかったんですか…これ以上は言いません。でもジムのみんなは言うでしょうね";
QSL.fWrong={coach:"クルー・デーンさん！ジム中に豚の串焼きともち米をおごると約束しましたね。局はちゃんと記録しましたよ！",kati:"カティさん…さっきの千パーセント、今はゼロになりましたよ",mali:"マリさん…電子レンジを待ちながら読むのは、もうやめましょう",rin:"リンさん、今回の誤差は、本当にあの牛乳のせいかもしれませんね",ploy:"プロイさん…自信がなかったことは誰にも言いません（県中の人が聞いています）",fah:"ファーさんは、間違えたら司会のせいにしろと言っていましたね…すみません。何を謝っているのか、私にもわかりませんが",prod_B:"バイヨックさん…ロボットも間違えることはあるんですね"};
QSL.audWrong="客席のみなさんが謝っています…後ろの列のおじさんは、こっそり裏口から出ていきました";
QSL.audAgainst="客席の声に逆らって正解！二列目のおばさんが{n}さんの名前をノートに書いています。いい意味か悪い意味かはわかりません";
/* the people you can phone — each answers in their own voice; acc = chance of being right by tier */
const QS_FRIENDS={
 coach:{acc:[.95,.85,.72,.6],hi:["もしもし！マネージャーか。ラジオに出てるんだろ？ワシも聞いてるぞ。声が震えてるな","これはな、ワシが若い頃、祭りの試合に出た時に、もち米のかごを持ったじいさんがいてな…"],
  sure:"…まあいい。{x}番にしろ。自信がある。間違ってたら、ジム中に豚の串焼きともち米をおごってやる",unsure:"うーん…自信はねえが、ワシの心は{x}番だ…間違っても、ワシが言ったとは誰にも言うなよ",bye:"（プー…プー…）家で唐辛子をつく音がうるさくて、クルーは時間より早く電話を切った"},
 kati:{acc:[.8,.6,.45,.3],always:1,hi:["こんにちは！ちょうどラジオを聞いてました！わたしまでどきどきして、座っていられません！"],
  sure:"{x}番です！百パーセント確実！…いえいえ、千パーセント！",unsure:"{x}番です！百パーセント確実！",bye:"…どうして確実かって？わかりません。でも名前のパンチが強そうなので！頑張ってください！"},
 mali:{acc:[.85,.65,.5,.35],hi:["きゃあ！ラジオからマリの声がします！マリ、放送に出てます！みなさーん、こんにちはー！"],
  sure:"マリは{x}番だと思います！レンジでご飯を温めてる時に読んだことがあります",unsure:"うーーん…{x}番でしょうか？勘ですけど、マリはマネージャーをいちばん信じてますから！",bye:"お金がもらえたら、マリにかき氷をおごってくださいね！頑張って！"},
 rin:{acc:[.95,.9,.8,.65],pct:1,hi:["リンです。番組は聞いています。この問題はノートに書いてあります"],
  sure:"手元のデータでは、答えは{x}番。確率はおよそ{p}パーセントです",unsure:"データが足りません…選ぶなら{x}番。確率はおよそ{p}パーセントです",bye:"残りは、牛乳を飲んでいる時に電話をもらったことによる誤差です"},
 ploy:{acc:[.9,.8,.65,.5],hi:["プロイよ…県中の人が聞いてる番組で、こんなことを聞くためにかけてきたの？"],
  sure:"{x}番。こんな基本、前のジムでは一年目に習うわ",unsure:"{x}番だと思う…私が自信なさそうだったなんて、言わないでよ",bye:"切るわよ…ちゃんと当てて。聞いてるから"},
 fah:{acc:[.8,.55,.4,.3],hi:["ふん、ファーよ。ラジオに出たら緊張して、ファーに電話しちゃったわけ？"],
  sure:"{x}番でしょ。楽勝",unsure:"知らないけど、{x}番がかっこいい。それにしなさいよ。間違ってたら司会のせいね",bye:"…お金もらったら、ファーのこと忘れないでよ"},
 prod_B:{acc:[.9,.9,.85,.8],pct:1,hi:["…着信。ロボットモード、オン"],
  sure:"処理中…答え：{x}番。確信度{p}パーセント…ファーがこう言えって",unsure:"処理中…データに矛盾。答え：{x}番。確信度{p}パーセント…ロボットも勘で答える",bye:"…次は、用がなくてもかけてきていい。問題がなくても"}
};

/* ---------------- invitation + counting ---------------- */
function qsState(G){if(!G.qs){const r=(G.mail||[]).filter(m=>m.kind==="quiz"&&m.done&&m.ok).length;G.qs={right:r,used:0,yr:{},last:-99,seen:{},shows:0,best:0};}return G.qs;}
function qsInvite(G){const S=qsState(G);S.last=gameWeek(G);const yk=G.season||1;S.yr[yk]=(S.yr[yk]||0)+1;
  return addMail(G,{kind:"event",ev:"qshow",from:"地域ラジオ局「ぼくらのムエタイ」",title:"出演のご招待！七つの石臼",
    body:"ラジオの問題によく正解するので、ピアック親分が会いたがっています！「七つの石臼」の生放送に出ませんか。20問正解で最高฿40,000（2週間以内にお越しください）",exp:G.week+2});}
function qsWeekly(G){const S=qsState(G);if(G.week<5||G.week>50||!evOpen(G))return;if((G.mail||[]).some(m=>m.ev==="qshow"&&!m.done&&!m.expired))return;
  if(S.right-S.used>=3&&(S.yr[G.season||1]||0)<4&&gameWeek(G)-S.last>=6){S.used+=3;qsInvite(G);}}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{qsWeekly(G);}catch(e){console.error("qshow",e);}};}
{const _q=ACT.mquiz;ACT.mquiz=d=>{const m=G.mail.find(x=>x.id===d.v);const was=m&&m.done;_q(d);if(m&&!was&&m.done&&m.ok)qsState(G).right++;};}
{const _e=evMailAct;evMailAct=function(m){if(m.ev!=="qshow")return _e(m);
  if(m.done)return `<p class="meta center">${m.win?`放送済み · 賞金 ${fmt(m.win)}（正解数：${m.k||0}問）`:`放送済み · 正解数：${m.k||0}問 · ダウン印の軟膏をお持ち帰り`}</p>`;
  if(m.expired)return `<p class="meta center">今回は出られなかった。ラジオのクイズに答え続ければ、また局から招待が来る</p>`;
  return `<button class="btn primary" data-act="qsgo" data-v="${m.id}">${m.st?"スタジオに戻る ▸":"出演しに行く ▸"}</button>`;};}
Object.assign(ACT,{qsgo:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();QS.open(m);}});
{const _t=xlTestSetup;xlTestSetup=function(G){_t(G);try{qsState(G);qsInvite(G);}catch(e){console.error(e);}};}

/* ---------------- the show ---------------- */
const QS={st:null,tm:null,
  m(){return this.st&&G.mail.find(x=>x.id===this.st.mid);},
  fill(s,o){const m=this.m(),k=m?m.k||0:0;o=o||{};return String(s).replace(/\{n\}/g,ME(G)).replace(/\{k\}/g,k+1).replace(/\{a\}/g,fmt(o.a!=null?o.a:QS_LAD[k])).replace(/\{nx\}/g,fmt(QS_LAD[Math.min(19,k)])).replace(/\{sf\}/g,fmt(qsSafe(k))).replace(/\{c\}/g,o.c||"").replace(/\{x\}/g,o.x||"").replace(/\{p\}/g,o.p||"");},
  pick(a){return a[Math.floor(Math.random()*a.length)];},
  /* v1.91.144 (Man: "ลองเทสความฮา"): host lines never repeat inside one show, and prefer lines this player has not heard in recent shows */
  line(a,short){const S=this.st,Q=qsState(G);Q.heard=Q.heard||[];const U=S?(S.usedL=S.usedL||[]):[];let c=a.filter(x=>!U.includes(x));if(short&&(!c.length||Math.random()<.45))return this.pick(short);if(!c.length)c=a;const f=c.filter(x=>!Q.heard.includes(x));const r=this.pick(f.length?f:c);U.push(r);Q.heard.push(r);if(Q.heard.length>90)Q.heard.splice(0,Q.heard.length-90);return r;},
  introLines(){const Q=qsState(G),L=[QSL.open];const ret=Q.shows>0;if(ret)L.push(Q.lastWin===100000||Q.lastWin===QS_LAD[19]?QSL.retChamp:Q.lastWin>0?QSL.retWin:QSL.retZero);
    const g=["kati","mali","rin","ploy","fah","prod_B"].filter(id=>G.F[id]&&inCamp(G,id));if(g.length&&Math.random()<.6)L.push(this.line(QSL.campCall).replace(/\{g\}/g,(SPK[this.pick(g)]||{}).name||""));
    while(L.length<3)L.push(this.line(QSL.intro));L.push(QSL.rule);return L;},
  open(m){if(!m.st){m.st=1;m.k=0;m.bank=0;m.used={};}this.st={mid:m.id,phase:m.cq?"q":"intro",step:0,host:"excited",say:QSL.open,me:"smile"};this.st.intro=this.introLines();
    if(m.cq){this.st.host="smile";this.st.say="スタジオへお帰りなさい！信号が戻ったばかりです。同じ問題から続けましょう！";this.st.left=QS_TIME[qsTier(m.k)]*1000;}
    save();this.mount();this.draw();if(this.st.phase==="q")this.startTimer();try{AU.sfx("bell");AU.startMusic("quiz");AU.stPre();}catch(e){}},
  shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},
  mount(){let el=document.getElementById("qshow");if(!el){el=document.createElement("div");el.id="qshow";el.className="mgame qshow";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-qs]");if(!b||b.disabled)return;if(performance.now()<(this.armAt||0))return;/* swallow the 2nd tap of a double-tap: "next question" and the answer buttons share a spot */this.act(b.dataset.qs,b.dataset.v);};},
  close(){this.stopTimer();const el=document.getElementById("qshow");if(el)el.remove();this.st=null;save();try{AU.startMusic("hub");}catch(e){}render();},
  q(){const m=this.m();if(!m||!m.cq)return null;const [t,i]=m.cq.split(".").map(Number);const Q=QS_Q[t]&&QS_Q[t][i];return Q?{q:Q[0],o:Q[1],a:Q[2],x:Q[3]||"",t}:null;},
  draw1(){const m=this.m(),t=qsTier(m.k),S=qsState(G),key="t"+t;S.seen[key]=S.seen[key]||[];let pool=QS_Q[t].map((_,i)=>i).filter(i=>!S.seen[key].includes(i));if(!pool.length){S.seen[key]=[];pool=QS_Q[t].map((_,i)=>i);}
    const i=this.pick(pool);S.seen[key].push(i);m.cq=t+"."+i;m.ord=this.shuf([0,1,2,3]);m.cut=null;m.aud=null;m.hint=null;save();},
  next(){const m=this.m();this.draw1();this.st.phase="q";this.st.host="smile";this.st.me="normal";this.st.react="";this.st.say=this.fill(m.k===19?QSL.last:m.k===15?QSL.legend:this.line(QSL.ask[qsTier(m.k)]));this.st.left=QS_TIME[qsTier(m.k)]*1000;this.st.hurried=false;this.st.lastSec=null;this.draw();clearTimeout(this.gr);const k0=m.k,go=()=>{if(!this.st||this.st.phase!=="q"||!this.m()||this.m().k!==k0||this.st.end!=null||this.tm)return;if(document.body.classList.contains("qs-cutting")){this.gr=setTimeout(go,400);return;}this.startTimer();};this.gr=setTimeout(go,1500);},
  arm(ms=650){this.armAt=performance.now()+ms;},
  startTimer(){this.stopTimer();this.st.end=performance.now()+this.st.left;this.tm=setInterval(()=>this.tick(),200);},
  stopTimer(){if(this.tm){clearInterval(this.tm);this.tm=null;}if(this.st&&this.st.end!=null){this.st.left=Math.max(0,this.st.end-performance.now());this.st.end=null;}},
  tick(){const S=this.st;if(!S||S.phase!=="q"){this.stopTimer();return;}const left=S.end-performance.now(),m=this.m(),tot=QS_TIME[qsTier(m.k)]*1000;
    const bar=document.querySelector(".qs-time i"),num=document.querySelector(".qs-time b");if(bar)bar.style.width=Math.max(0,left/tot*100)+"%";if(num)num.textContent=Math.max(0,Math.ceil(left/1000));
    const sec=Math.ceil(left/1000);if(sec<=5&&sec!==S.lastSec&&left>0){S.lastSec=sec;try{AU.sfx("tick");}catch(e){}if(!S.hurried){S.hurried=true;try{AU.trkRate(1.12);}catch(e){}S.me="flustered";S.host="suspense";S.say=this.fill(this.line(QSL.hurry));this.stopTimer();this.st.left=left;this.draw();this.startTimer();}}
    if(left<=0){this.stopTimer();this.reveal(-1);}},
  act(a,v){const S=this.st,m=this.m();if(!S||!m)return;if(a!=="aud")S.heck=null;
    if(a==="introNext"){S.step++;if(S.step<S.intro.length){S.say=this.fill(S.intro[S.step]);S.host=S.step===S.intro.length-1?"correct":"smile";this.draw();}else this.next();return;}
    if(a==="ans"&&S.phase==="q"){const d=+v;if(m.cut&&m.cut.includes(d))return;S.ansLeft=S.end!=null?S.end-performance.now():S.left;this.stopTimer();S.phase="lock";S.sel=d;S.host="suspense";S.me="serious";S.say=this.fill(this.line(QSL.lock,QSL.lockShort),{c:QS_ABC[d]});this.draw();try{AU.sfx("choose");}catch(e){}setTimeout(()=>{if(this.st===S)this.reveal(d);},1900);return;}
    if(a==="cut"&&S.phase==="q"&&!m.used.c){m.used.c=1;const Q=this.q(),ri=m.ord.indexOf(Q.a),wr=[0,1,2,3].filter(i=>i!==ri);m.cut=this.shuf(wr).slice(0,2);if(m.aud)m.aud=this.audience();S.host="excited";S.say=QSL.cut;save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="aud"&&S.phase==="q"&&!m.used.a){m.used.a=1;m.aud=this.audience();S.host="excited";const top=m.aud.indexOf(Math.max(...m.aud));S.heck=this.fill(this.line(QSL.heck),{x:QS_ABC[Math.random()<.6?top:this.pick([0,1,2,3].filter(i=>!(m.cut||[]).includes(i)))]});S.say=QSL.aud;save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="phone"&&S.phase==="q"&&!m.used.p){this.stopTimer();S.phase="phone";S.host="smile";S.say=this.fill(QSL.phone);this.draw();return;}
    if(a==="phoneBack"&&S.phase==="phone"){S.phase="q";S.say="電話はやめますか？取っておくのも手です。賢い！";this.draw();this.startTimer();return;}
    if(a==="call"&&S.phase==="phone"){m.used.p=1;S.call=this.callLines(v);S.callI=0;S.phase="call";save();this.draw();try{AU.sfx("pop");}catch(e){}return;}
    if(a==="callNext"&&S.phase==="call"){S.callI++;if(S.callI>=S.call.lines.length){m.hint={id:S.call.id,x:S.call.x,p:S.call.p};S.phase="q";S.host="smile";S.say=this.fill(QSL.phoneBack);save();this.draw();this.startTimer();}else this.draw();return;}
    if(a==="quit"&&S.phase==="q"){this.stopTimer();if(!m.k){S.say=this.fill(QSL.nostart);S.host="wrong";this.draw();this.startTimer();return;}S.phase="quitask";S.host="suspense";S.say=this.fill(QSL.quitAsk,{a:m.bank});this.draw();return;}
    if(a==="quitNo"&&S.phase==="quitask"){S.phase="q";S.host="excited";S.say="度胸がある！これぞムエタイジムのオーナー！どんどん行きましょう！";this.draw();this.startTimer();return;}
    if(a==="quitYes"&&S.phase==="quitask"){const Q=this.q();S.host="correct";S.me="smile";S.say=this.fill(this.line(QSL.quit),{a:m.bank});S.post=this.fill(QSL.quitReveal,{c:`${QS_ABC[m.ord.indexOf(Q.a)]}. ${Q.o[Q.a]}`});S.rightD=m.ord.indexOf(Q.a);this.finish(m.bank,"quit");return;}
    if(a==="go"&&S.phase==="right"){this.next();return;}
    if(a==="close"&&S.phase==="end"){this.close();return;}},
  audience(){const m=this.m(),Q=this.q(),t=qsTier(m.k),ri=m.ord.indexOf(Q.a),live=[0,1,2,3].filter(i=>!(m.cut||[]).includes(i));
    const w=[0,0,0,0];for(const i of live)w[i]=.15+Math.random()*.55;w[ri]+=[1.6,1.05,.7,.45][t]+Math.random()*.3;const s=w.reduce((a,b)=>a+b,0);const p=w.map(x=>Math.round(x/s*100));p[ri]+=100-p.reduce((a,b)=>a+b,0);return p;},
  friends(){const L=["coach"];for(const id of ["kati","mali","rin","ploy","fah","prod_B"]){const f=G.F[id];if(f&&(inCamp(G,id)||(f.bond||0)>=40))L.push(id);}return L;},
  callLines(id){const P=QS_FRIENDS[id]||QS_FRIENDS.coach,m=this.m(),Q=this.q(),t=qsTier(m.k),ri=m.ord.indexOf(Q.a),live=[0,1,2,3].filter(i=>!(m.cut||[]).includes(i));
    const ok=Math.random()<P.acc[t],x=ok?ri:this.pick(live.filter(i=>i!==ri)),sure=P.always||(ok?Math.random()<.75:Math.random()<.35);
    const p=P.pct?String(ok?60+Math.floor(Math.random()*35):35+Math.floor(Math.random()*25))+(id==="prod_B"?"."+Math.floor(Math.random()*10):""):"";
    const xs=`${QS_ABC[x]}. ${Q.o[m.ord[x]]}`;
    const lines=[...P.hi.map(s=>this.fill(s)),this.fill(sure?P.sure:P.unsure,{x:xs,p}),this.fill(P.bye)];return {id,x,p,lines};},
  /* what the host says about HOW you answered: on the buzzer, in a hurry, with or against your phone friend / the audience */
  reactTo(d,ok){const S=this.st,m=this.m(),R=[];if(d<0)return "";const tot=QS_TIME[qsTier(m.k)]*1000,left=S.ansLeft||0;
    if(m.hint){const nm=(SPK[m.hint.id]||{name:"クルー・デーン"}).name,fol=d===m.hint.x,xs=QS_ABC[m.hint.x];
      R.push(ok&&fol?QSL.fRight:ok?QSL.fIgnoreRight:fol?(QSL.fWrong[m.hint.id]||QSL.fWrong.coach):QSL.fIgnoreWrong);S._f={f:nm,x:xs};}
    else if(m.aud){const top=m.aud.indexOf(Math.max(...m.aud)),fol=d===top;if(!ok&&fol)R.push(QSL.audWrong);else if(ok&&!fol)R.push(QSL.audAgainst);}
    if(!R.length&&left>tot-3000&&qsTier(m.k)>0)R.push(this.line(QSL.fast));
    if(!R.length&&left<3000)R.push(this.line(QSL.clutch));
    const f=S._f||{};S._f=null;return R.length?this.fill(R[0].replace(/\{f\}/g,f.f||"").replace(/\{x\}/g,f.x||"").replace(/\{s\}/g,Math.max(1,Math.ceil(left/1000)))):"";},
  reveal(d){const S=this.st,m=this.m(),Q=this.q();if(!Q)return;const ri=m.ord.indexOf(Q.a),cs=`${QS_ABC[ri]}. ${Q.o[Q.a]}`;try{AU.trkRate(1);}catch(e){}S.sel=d;S.rightD=ri;S.lastQ=Q;S.lastOrd=m.ord;S.react=this.reactTo(d,d===ri);
    if(d===ri){m.k++;m.bank=QS_LAD[m.k-1];S.fact=Q.x;
      if(m.k>=20){S.host="excited";S.me="surprised";S.say=this.fill(QSL.win);this.finish(QS_LAD[19],"win");return;}
      S.phase="right";S.host="correct";S.me="smile";S.say=this.fill(this.line(QSL.right,QSL.rightShort),{a:m.bank});if(QS_SAFE.includes(m.k-1))S.safe=this.fill(QSL.safeAt[QS_SAFE.indexOf(m.k-1)],{a:m.bank});else S.safe="";m.cq=null;save();this.draw();S.bump=1;return;}
    S.host="wrong";S.me="sad";S.fact=Q.x;const sf=qsSafe(m.k);S.say=this.fill(this.line(d<0?QSL.timeout:QSL.wrong),{c:cs});S.post=this.fill(sf?QSL.home:QSL.zero,{a:sf});S.shake=1;this.finish(sf,"lose");},
  finish(amt,how){const S=this.st,m=this.m(),Q=qsState(G);this.stopTimer();m.done=true;m.win=amt;m.how=how;m.cq=null;G.cash+=amt;Q.shows++;Q.lastWin=amt;Q.best=Math.max(Q.best||0,m.k||0);S.phase="end";S.amt=amt;
    if(amt>0)toast(`番組の賞金を獲得 ${fmt(amt)}`);save();this.draw();},
  meImg(e){const L=G.avatar||{gender:G.player.gender};const u=typeof MGRP!=="undefined"?MGRP.url(L,e,()=>{if(this.st)this.draw();}):"";if(u)this.lastMe=u;return u||this.lastMe||"";},
  draw(){const S=this.st,el=document.getElementById("qshow"),m=this.m();if(!S||!el||!m)return;const qk=S.phase+":"+(m.k||0);if(qk!==this.lastQk){this.lastQk=qk;this.arm();}const k=m.k||0,Q=this.q()||(S.phase==="right"?S.lastQ:null),t=qsTier(Math.min(19,k));
    const me=this.meImg(S.me==="normal"?"normal":S.me);
    const lad=`<ol class="qs-lad">${QS_LAD.map((a,i)=>`<li class="${i===k&&S.phase!=="end"?"on":""} ${i<k?"ok":""} ${QS_SAFE.includes(i)?"sf":""}"><span>${i+1}</span><b>${fmt(a)}</b></li>`).reverse().join("")}</ol>`;
    const krok=`<div class="qs-krok ${S.shake?"shake":""} ${S.phase==="right"||S.phase==="end"&&S.amt>=QS_LAD[19]?"hop":""}">${"<i></i>".repeat(7)}</div>`;
    const stage=`<div class="qs-stage"><div class="qs-pod me"><div class="qs-fig">${me?`<img src="${me}" alt="">`:`<div class="qs-sil"></div>`}</div><div class="qs-plate">挑戦者 ${esc(ME(G))}</div></div>
      <div class="qs-pod host"><div class="qs-fig"><img src="${ASSET}qhost_${S.host||"smile"}_half.webp" alt=""></div><div class="qs-plate">${QS_HOST}</div></div>${krok}</div>`;
    const say=`<div class="qs-say"><small>${QS_HOST}</small><p>${esc(S.say||"")}</p>${S.heck&&S.phase==="q"&&m.aud?`<p class="qs-heck">${esc(S.heck)}</p>`:""}${S.react&&(S.phase==="right"||S.phase==="end")?`<p class="qs-heck">${esc(S.react)}</p>`:""}</div>`;
    let body="";
    if(S.phase==="intro")body=`<div class="qs-foot"><button class="btn primary" data-qs="introNext">${S.step>=S.intro.length-1?"スタート！ ▸":"続ける ▸"}</button></div>`;
    else if(S.phase==="end"){body=`<div class="qs-end"><p class="qs-amt ${S.amt?"":"zero"}">${S.amt?"+"+fmt(S.amt):"฿0"}</p>${S.post?`<p class="meta center">${esc(S.post)}</p>`:""}${S.fact&&m.how==="lose"?`<p class="qs-fact">💡 ${esc(S.fact)}</p>`:""}<p class="meta center">${esc(this.fill(QSL.bye))}</p><div class="qs-foot"><button class="btn primary" data-qs="close">ジムに帰る ▸</button></div></div>`;}
    else if(Q){const ord=S.phase==="right"?S.lastOrd:m.ord,cut=m.cut||[],live=S.phase==="q";
      const info=S.phase==="right"?`<div class="qs-info"><span>正解 <b>${k}</b>/20</span><span>手持ち <b class="goldt">${fmt(m.bank)}</b></span></div>`:`<div class="qs-info"><span>第<b>${k+1}</b>/20問</span><span>賞金 <b class="goldt">${fmt(QS_LAD[k])}</b></span><span>${k?`手持ち ${fmt(m.bank)}`:""}${QS_SAFE.some(i=>i<k)?` · 保証 ${fmt(qsSafe(k))}`:""}</span></div>`;
      const tot=QS_TIME[t]*1000,lf=S.left||0;
      const timer=S.phase==="q"||S.phase==="phone"||S.phase==="call"||S.phase==="quitask"?`<div class="qs-time ${S.phase!=="q"?"pause":""}"><i style="width:${Math.max(0,lf/tot*100)}%"></i><b>${Math.ceil(lf/1000)}</b></div>`:"";
      const opts=`<div class="qs-opts">${ord.map((oi,d)=>{const c=[cut.includes(d)?"qcut":"",S.sel===d&&S.phase==="lock"?"lock":"",(S.phase==="right"||S.phase==="end")&&d===S.rightD?"right":"",S.phase==="end"&&S.sel===d&&d!==S.rightD?"bad":""].join(" ");
        return `<button class="qs-o ${c}" data-qs="ans" data-v="${d}" ${!live||cut.includes(d)?"disabled":""}><i>${QS_ABC[d]}</i><span>${cut.includes(d)?"":esc(Q.o[oi])}</span>${m.aud&&!cut.includes(d)&&S.phase!=="right"?`<em style="--p:${m.aud[d]}%">${m.aud[d]}%</em>`:""}</button>`;}).join("")}</div>`;
      const hint=m.hint&&S.phase==="q"?`<p class="qs-hint">📞 ${esc((SPK[m.hint.id]||{name:"クルー・デーン"}).name)}: ${QS_ABC[m.hint.x]}${m.hint.p?` (${m.hint.p}%)`:""}</p>`:"";
      let ctl="";
      if(S.phase==="q")ctl=`<div class="qs-life"><button class="qs-l" data-qs="cut" ${m.used.c?"disabled":""}>✂️<small>2つに絞る</small></button><button class="qs-l" data-qs="aud" ${m.used.a?"disabled":""}>📣<small>客席に聞く</small></button><button class="qs-l" data-qs="phone" ${m.used.p?"disabled":""}>📞<small>誰かに電話</small></button><button class="qs-l stop" data-qs="quit">🏳️<small>${k?`ここでやめて受け取る ${fmt(m.bank)}`:"帰ります"}</small></button></div>`;
      if(S.phase==="quitask")ctl=`<div class="qs-foot"><button class="btn" data-qs="quitNo">続ける！</button><button class="btn primary" data-qs="quitYes">受け取る ${fmt(m.bank)} 帰る</button></div>`;
      if(S.phase==="right")ctl=`${S.safe?`<p class="qs-safe">🛡️ ${esc(S.safe)}</p>`:""}${S.fact?`<p class="qs-fact">💡 ${esc(S.fact)}</p>`:""}<div class="qs-foot"><button class="btn primary" data-qs="go">次の問題 賞金 ${fmt(QS_LAD[k])} ▸</button></div><p class="meta center">やめたい？次の問題で 🏳️ を押せばいい ― 今の手持ち ${fmt(m.bank)}</p>`;
      if(S.phase==="phone")ctl=`<div class="qs-phone"><p class="meta center">誰に電話する？（話している間、時計は止まる）</p><div class="qs-fr">${this.friends().map(id=>`<button class="qs-f" data-qs="call" data-v="${id}"><img src="${faceSrc(id,"happy")}" alt=""><small>${esc((SPK[id]||{name:"クルー・デーン"}).name)}</small></button>`).join("")}</div><div class="qs-foot"><button class="btn ghost" data-qs="phoneBack">電話しない</button></div></div>`;
      if(S.phase==="call"){const c=S.call,nm=(SPK[c.id]||{name:"クルー・デーン"}).name,last=S.callI>=c.lines.length-1;ctl=`<div class="qs-callbox"><img src="${faceSrc(c.id,S.callI===c.lines.length-2?"happy":"flustered")}" alt=""><div><small>📞 ${esc(nm)}</small><p>${esc(c.lines[S.callI])}</p></div></div><div class="qs-foot"><button class="btn primary" data-qs="callNext">${last?"電話を切る ▸":"続ける ▸"}</button></div>`;}
      body=`${info}${timer}<div class="qs-q"><p>${esc(Q.q)}</p></div>${hint}${opts}${ctl}`;}
    el.innerHTML=`<div class="qs-wrap"><div class="qs-main"><div class="qs-top"><span class="qs-air">● ON AIR</span><h2>ラジオのクイズ番組<br><b>七つの石臼</b></h2><span class="qs-fm">FM 99.7</span></div>${stage}${say}${body}</div>${lad}</div>`;
    S.shake=0;const on=el.querySelector('.qs-lad li.on');if(on&&getComputedStyle(el.querySelector('.qs-lad')).flexDirection==='row-reverse'){const L=on.parentElement;L.scrollLeft=on.offsetLeft-L.clientWidth/2+on.clientWidth/2;}}
};
const qsTier=k=>k<5?0:k<10?1:k<15?2:3;
const qsSafe=k=>{let s=0;for(const i of QS_SAFE)if(i<k)s=QS_LAD[i];return s;};

/* v1.91.153 (Man): the contestant talks back — a sigh, a mutter, a jab at Pa Piak, under the host's line */
const QS_ME={
 q:["（この問題…選手の出番を待ってる時に、どこかで読んだぞ）","（クルー・デーンに教わった通り、深呼吸…吸って…吐いて…）","（どうしてスタジオの照明は、リングの照明より熱いんだ）","（クルー・デーンは絶対ラジオを聞いてる。変な答えはできない）","（落ち着け…試験じゃない。たかが数万バーツだ）"],
 qh:["待って待って、時計がいつもより速くない？親分！","親分、まだ話さないで。ちょっとだけ考えさせて！","（頭の中が、新品のバンデージみたいに真っ白だ）"],
 lock:["もう決めたから…そんなに声を伸ばさなくていいよ、親分","（選手がベルトを懸けて戦う時より、心臓が速い）","親分…お願いだから、答えの前に悲しい顔をしないで","（間違えたら、帰ってから一か月はカティにからかわれる）"],
 right:["ふう…また一問、生き延びた","親分はいつも先に悲しい声を出すんだから。心臓が止まるよ！","正解だ！帰ったらジムのみんなにムーガタをおごろう！","（笑いすぎて歯ぐきが乾いた）","クルー・デーン！聞いてる！？また正解だよ！"],
 cut:["二つに絞っても…やっぱり頭が痛い","（残った二つ、見た目がそっくりだ）"],
 aud:["客席に聞こう…今日のお客さんが、ライバルジムの応援団じゃありませんように","（どうして最前列の人は、あんなふうににやにやしてるんだ）"],
 phone:["助けを借りよう…どうか電話に出て","（相手が練習中じゃありませんように）"],
 quitask:["（手の中のお金か…それとも森の鳥か…どうして今聞くんだ、親分）"],
 win:["これ、現実だよね…誰か、つねって！","四万バーツ！ジム中のサンドバッグを新しくできる！"],
 lose:["（長いため息）クルー・デーンに一年中からかわれるな","ふう…まあいいか。少なくともラジオには出られた","この問題は厳しすぎるよ、親分！誰が作ったの！"],
 quit:["今日はここまで。ジムの電気代も払わないといけないし","（勝者の足取りでスタジオを出た…四万バーツは取れなかったけど）"]};
{const _d=QS.draw;QS.draw=function(){_d.call(this);try{const S=this.st,m=this.m();if(!S||!m)return;
  const used=m.used||{};const key=S.phase==="end"?(m.how||"lose"):S.phase==="q"?(S.hurried?"qh":used.c&&!S.myC?"cut":used.a&&!S.myA?"aud":"q"):S.phase;
  if(key==="cut")S.myC=1;if(key==="aud")S.myA=1;
  const kk=key+"|"+(m.k||0);
  if(kk!==S.myK){S.myK=kk;const L=QS_ME[key];S.my=L&&(key!=="q"||Math.random()<.45)?L[Math.floor(Math.random()*L.length)]:null;}
  if(!S.my)return;const box=document.querySelector("#qshow .qs-say");if(!box||box.querySelector(".qs-my"))return;
  const p=document.createElement("p");p.className="qs-my";const b=document.createElement("b");b.textContent=`${ME(G)}: `;p.appendChild(b);p.appendChild(document.createTextNode(S.my));box.appendChild(p);}catch(e){}};}

/* v1.91.155 (Man): phone calls and Pa Piak's jokes play as ordinary story cutscenes (the show steps aside, then comes back) */
const QS_CUT=(steps,done,bg)=>{try{const S=QS.st;if(S){S.log=S.log||[];for(const x of steps){if(!x.t||typeof x.t!=="string")continue;const who=x.n==="npc"?x.who:x.n==="me"?""+ME(G):x.n==="nar"?"":x.n==="coach"?"クルー・デーン":((SPK[x.n]||{}).name||"");if(who&&who!==QS_HOST)S.log.push({who,t:x.t,c:x.n==="me"?"m":"f"});}}}catch(e){}document.body.classList.add("qs-cutting");   /* the show dims behind; the scene's own background is hidden */
  const back=()=>{document.body.classList.remove("qs-cutting");QS.arm();done&&done();};
  try{playScene(steps,back,{bg:bg||"tvstudio",look:"casual"});}catch(e){console.error("qs cut",e);back();}};
const QS_PICK=a=>a[Math.floor(Math.random()*a.length)];
const QS_TEASE=["答えの前に…{n}さん、「{c}」にどのくらい自信がありますか？十点満点の十点？","「{c}」…この答えに、裏のスタッフが全員黙りました","{n}さん、もし間違っていても…ご心配なく。気つけ薬を用意してあります","{n}さんの顔を見せてください…うーん…この顔は…まったく読めません","「{c}」ですね…変えませんね？決まりですね？本当ですね？…聞いてみただけです。もう変えられません"];
const QS_ME_TEASE=["自信は…半分","親分、答えを教えて。お願い","（脚を震わせながらうなずく）","十点満点！…九点半でもいいや","親分、そんな顔で見ないで！"];
const QS_DRAG=["正解は…ダ…ダダ…ダダダダダ…","落ち着いてくださいね、{n}さん…ダダダダダ…ダダダダ…","{n}さんの答えは…（三秒息を止める）…ダダダダ…","ご家庭のみなさんも一緒にどきどきしてくださいね…ダ…ダ…ダダダダダダ…","効果音はないので、親分が自分でやっています…ダダダダダ…ドン！"];
{const _d=QS.draw;QS.draw=function(){const S=this.st,m=this.m();
  if(S&&m&&S.phase==="call"&&S.call&&!S.callScene){S.callScene=1;const c=S.call,n=c.lines.length,nm=(SPK[c.id]||{name:"クルー・デーン"}).name;
    const say=(t,i)=>c.id==="coach"?{n:"coach",t}:{n:c.id,f:i===n-2?"happy":i===0?"surprised":"flustered",l:"casual",t};
    QS_CUT([{n:"nar",t:`📞 プルル…プルル…電話がつながった：${nm}（シリチャイジム）`},...c.lines.map(say)],()=>{if(this.st!==S)return;S.callScene=0;S.callI=n-1;this.act("callNext");});_d.call(this);return;}
  _d.call(this);
  /* v1.91.156 (Man): the middle box is a running log — host lines, jabs, the contestant's mutters and each result */
  if(S&&m){S.log=S.log||[];const add=(who,t,c)=>{if(!t)return;const L=S.log,last=L[L.length-1];if(last&&last.t===t)return;L.push({who,t,c:c||""});if(L.length>30)L.shift();};
    if(S.say!==S.lgSay){S.lgSay=S.say;add(QS_HOST,S.say,"h");}
    if(S.heck&&S.heck!==S.lgHeck){S.lgHeck=S.heck;add("客席",S.heck,"a");}
    if(S.react&&S.react!==S.lgReact){S.lgReact=S.react;add(QS_HOST,S.react,"h");}
    if(S.my&&S.my!==S.lgMy&&S.phase!=="right"&&S.phase!=="end"){S.lgMy=S.my;add(""+ME(G),S.my,"m");}
    const rk=S.phase+"|"+(m.k||0);if((S.phase==="right"||S.phase==="end")&&S.lgRes!==rk){S.lgRes=rk;const how=S.phase==="end"?(m.how||"lose"):"right";
      add("結果",how==="right"?`✓ 正解 · 第${m.k}問クリア · 手持ち ${fmt(m.bank)}`:how==="win"?`🏆 20問達成！ ${fmt(S.amt||0)}`:how==="quit"?`🏳 辞退 · 受け取り ${fmt(S.amt||0)}`:`✗ 不正解 · お持ち帰り ${fmt(S.amt||0)}`,how==="right"||how==="win"?"r":"x");}
    const box=document.querySelector("#qshow .qs-say");if(box){box.classList.add("qs-log");box.innerHTML=`<small>${QS_HOST} · 番組の記録</small><div class="qs-logl">${S.log.slice(-6).map(e=>`<p class="lg-${e.c}"><b>${esc(e.who)}:</b> ${esc(e.t)}</p>`).join("")}</div>`;const l=box.querySelector(".qs-logl");if(l)l.scrollTop=l.scrollHeight;}}
  /* every reveal is a cutscene: Pa Piak drags it out, then right or wrong, his jab if he has one, and the contestant's answer */
  if(S&&m&&(S.phase==="right"||S.phase==="end")&&S.revK!==S.phase+"|"+(m.k||0)){S.revK=S.phase+"|"+(m.k||0);
    const key=S.phase==="end"?(m.how||"lose"):"right",H=(img,t)=>({n:"npc",who:QS_HOST,img:"qhost_"+img,t}),steps=[];
    const Q=S.lastQ,od=S.lastOrd,ch=Q&&od&&S.sel>=0&&S.sel!=null?`${QS_ABC[S.sel]}. ${Q.o[od[S.sel]]}`:"";
    /* v1.91.535: twenty full reveals a show was too many to sit through — the first show, every fifth question and the final verdict play in full; the rest are two lines, and one skip shortens the rest of the show */
    const brief=key==="right"&&(S.skp||(qsState(G).shows>0&&(m.k||0)%5!==0));
    if(!brief&&key!=="quit"&&ch&&Math.random()<.65){steps.push(H("suspense",QS_PICK(QS_TEASE).replace(/\{n\}/g,ME(G)).replace(/\{c\}/g,ch)));steps.push({n:"me",t:QS_PICK(QS_ME_TEASE)});}
    if(key!=="quit")steps.push(H("suspense",QS_PICK(QS_DRAG).replace(/\{n\}/g,ME(G))));
    // Cue the result only when the host reaches the verdict, after all suspense lines.
    if(key!=="quit")steps.push({fx:()=>{
      if(this.st!==S)return;
      const ok=key==="right"||key==="win";
      try{AU.sting(ok?"ok":"ng");}catch(e){}
      try{AU.sfx(key==="win"?"champ":ok?"level":"miss");}catch(e){}
    }});
    if(S.say)steps.push(H(S.host||"smile",S.say));if(S.react&&!brief)steps.push(H(S.host||"smile",S.react));
    const L=QS_ME[key];if(L&&!brief)steps.push({n:"me",t:QS_PICK(L)});
    setTimeout(()=>{if(this.st===S)QS_CUT(steps,()=>{if(this.st===S)this.draw();});},350);}};}

/* v1.91.156 (Man): the opening monologue and the audience heckle are cutscenes too (the clock is stopped while they play) */
{const _d=QS.draw;QS.draw=function(){const S=this.st,m=this.m();
  if(S&&m&&S.phase==="intro"&&S.intro&&!S.introScene&&S.step===0){S.introScene=1;_d.call(this);
    const steps=S.intro.map((t,i)=>({n:"npc",who:QS_HOST,img:"qhost_"+(i===S.intro.length-1?"correct":i===0?"excited":"smile"),t:this.fill(t)}));
    setTimeout(()=>{if(this.st===S)QS_CUT(steps,()=>{if(this.st!==S||S.phase!=="intro")return;S.step=S.intro.length-1;this.act("introNext");});},250);return;}
  _d.call(this);};}
{const _a=QS.act;QS.act=function(a,v){const S=this.st,m=this.m(),was=m&&m.used&&m.used.a;_a.call(this,a,v);
  if(a==="aud"&&S&&m&&!was&&m.used.a&&S.phase==="q"&&S.heck){this.stopTimer();const i=S.heck.indexOf(": ");const who=i>0?S.heck.slice(0,i):"客席",t=i>0?S.heck.slice(i+2):S.heck;
    const steps=[{n:"nar",t:"📣 マイクを客席へ…"},{n:"npc",who,t},{n:"npc",who:QS_HOST,img:"qhost_excited",t:QS_PICK(QS_AUDC)},{n:"me",t:QS_PICK(QS_ME.aud)}];
    QS_CUT(steps,()=>{if(this.st===S&&S.phase==="q"){this.draw();this.startTimer();}});}};}
const QS_AUDC=["はっきり聞こえましたね。最前列の識者の方々のご意見です！","民の声は天の声…たまに、道に迷った天の声もありますけどね","ありがとうございます！スタッフからお水を一本差し上げます"];
if(typeof ACT!=="undefined"&&typeof ACT.vskip==="function"){const _v=ACT.vskip;ACT.vskip=function(){try{if(document.body.classList.contains("qs-cutting")&&QS.st)QS.st.skp=1;}catch(e){}return _v.apply(this,arguments);};}
