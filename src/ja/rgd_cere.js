/* v1.91.545 (Man, 25 Dec: "the accent and the way the belt is received must not be the same, they are different provinces — having a ceremony
   there gives a better experience" · "a real award ceremony" · "a stamp that says พิชิตแชมป์"):
   1) RC: sixteen belt ceremonies — the MC's own accent, a local custom for handing the belt over, the winner's own line, the province on the belt.
   2) rcAward: the ceremony the camp never got (Ladda broke up the closing one) — the week after the Naka night. The chapter ends here.
   3) rs*: the "champion beaten" stamps — pressed by the player when a regional cup is won, then kept on her card, the region row and the trophy room.
   Dialect notes: claude/dialect-research-2026-11-19.md. Ships with region.js. */

/* ---------- 1) sixteen belt ceremonies ---------- */
/* m: the MC calls the name · m2: when the camp wins this belt again · g: the handing over (narrator, "!" = the MC, "+" = the belt comes out on this line)
   ch: the province champion's part, first edition only ("@" = she speaks) · s: the winner's line · c: confetti · e: the emblem on the belt */
const RC_F={chiangrai:1};
const RC={
 chiangrai:{c:["#ffffff","#f7ce57","#cfe6f5"],
  m:N=>`チェンライの皆さん！このベルトは${N}、シリチャイジムのものになりましたよ～。大きな拍手をお願いします！`,m2:N=>`皆さん！${N}が、またチェンライのベルトを取りに来ましたよ！`,
  g:N=>["おばあさんが二人、階段からリングの真ん中まで長い白い布を敷いた。両脇では金色ののぼりが風に揺れている","!先にグローブを外してね。チェンライのベルトは、白い布の上で、素手で受け取るものなんですよ",`+${N}が布の上に横座りする。おばあさんは孫に肩掛けをかけるようにベルトを巻き、頭をひとなでした`],
  ch:["ケーオカーンがひざをつき、バックルをもう一度磨く。あまりに長く磨くので、審判が返してくださいと頼んだ"],
  s:{kati:"布が真っ白で…汗が落ちそうで、動けません！",mali:"おばあちゃんがマリの頭もなでてくれました～。ベルトよりあったかいです～",rin:"四十二歩、一度も汚していません。…布、まだ白いですよね？",ploy:"ベルトは何本ももらったけど、座ってもらうのは初めてだよ…こういうのも悪くないね",fah:"ファー、汚してないよ、ほら！…あれ、これ誰の足あと？ファーのじゃないからね！",_:"おばあちゃん、ありがとうございます。この布みたいに、きれいに大事にします"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`さあさあ！ナーンの皆さんよ！ボートレースも勝つ、ムエタイも勝つ、そういうもんだよ！ナーンのチャンピオン、${N}!`,m2:N=>`さあさあ！漕ぎ手の衆、もう一度立っておくれ！${N}が、またナーンで一着だよ！`,
  g:N=>["四十人の漕ぎ手が、会場の入口からリングの縁まで一列に座った。まるで一艘の舟に乗っているようだ","ベルトが手から手へ渡ってくる。えいさ、ほいさ、艫から舳先まで。八十の手の誰ひとり、落とさない",`+舳先の男がベルトを竜神ナーガの頭のように掲げ、${N}の腰に、太鼓の一打ちに合わせて巻きつけた`],
  ch:["ナムプンが何かをそっとささやいた。四十人の漕ぎ手が声をそろえて通訳する。「おめでとうだって！」"],
  s:{kati:"四十人がわたしひとりのために渡してくれた…絶対に落としません！",mali:"えいさ、ほいさ～。マリもこの舟に乗せてもらえますか～？",rin:"八十の手で、十九秒…宅配便より速いです",ploy:"うちのジムも、こんなふうにひとつの舟に乗ってるんだよ。漕ぎ手が少ないだけでね",fah:"ファー、舳先に座る！…舟ないの？じゃあ漕ぎ手のおじさんの肩車でいい！",_:"漕ぎ手の皆さん、ありがとうございます。このベルト、ジムまで漕いで帰ります"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`皆さんよ！折れ刀のプラヤー・ピチャイの町から、闘う心に敬礼だよ！ウッタラディットのチャンピオン、${N}!`,m2:N=>`皆さんよ！刀は折れたままだけど、あの人がまた勝ちに来たよ！${N}!`,
  g:N=>["老いた剣の師匠が二人リングに上がり、頭ほどの高さで刀を交えてアーチを作った。右の刀は、半分に折れている","!さあ、くぐっておくれ！心が揺れれば刀が鳴る。心が据わっていれば、刀は黙ってるよ！",`+${N}が刀のアーチをゆっくりくぐる。音ひとつしない。師匠がベルトを巻くと、会場じゅうがいっせいに像の方へ手を合わせた`],
  ch:["トーンディーが誰よりも大きく拍手した。手にしていた折れた傘の柄が、もう一か所折れるほどに"],
  s:{kati:"ターサオの技が、生まれた町に帰ってきました…ここでもう一度、手を合わせさせてください",mali:"刀の下をくぐる時、マリ、息を止めてました～。それで、吐くのを忘れてました～",rin:"刀が折れても勝ったんですね…これから一週間、「不可能」とは言いません",ploy:"折れたからって、負けたわけじゃない…私も自分にそう言い聞かせてるんだ",fah:"もう一回くぐっていい！？今のファー、すっごくかっこよかった！誰も撮ってないの！？",_:"心は折れてません！お二人の剣の師匠、ありがとうございました！"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`さあさあ、皆さんよ！ランパーンの馬車がお待ちかねだよ！新チャンピオン、${N}、どうぞ馬車にお乗りくださいな！`,m2:N=>`さあさあ！馬も顔を覚えてるよ！${N}が、また馬車に乗りに来たよ！`,
  g:N=>["花で飾られた馬車がぱかぱかと入ってきて、リングの横に止まった。ベルトは花輪のように馬の首にかかっている",`${N}が手を伸ばすと、馬が一歩下がる。もう一度伸ばすと、また一歩。先に耳の後ろをかいてやるんだよ、と御者がささやいた`,`+三度かくと、馬が首を下げた。ベルトはするりと${N}の手の中へ。それから馬車が、会場をぐるりと一周してくれた`],
  ch:["@この子、誰にでも渡すわけじゃないんですよ。私だって毎朝かいてあげてるんですから"],
  s:{kati:"すっごく大きい馬です！試合の時よりドキドキしてます！",mali:"ぱっか、ぱっか～。お祭りの女王みたいに手を振るの、こうで合ってますか～？",rin:"好きな場所は、左耳の後ろ三センチです。次の人のためにメモしておきました",ploy:"…柔らかいんだね、馬の耳の後ろって。そんな目で見ないでよ",fah:"ファー、馬の背中に乗っていい！？馬車だと遅いんだもん！",_:"ありがとうね、お馬さん。今度、草を買ってきます"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`ウドーンの皆さんよ！新チャンピオン、${N}！赤い蓮の湖も満開でお出迎えだよ！今夜は最高だね！`,m2:N=>`ウドーンの皆さんよ！${N}が、また壺に手を突っ込みに来たよ！`,
  g:N=>["おばあさんが二人がかりで、バーンチアン風の赤い渦巻き模様の壺を運び、リングの真ん中に置いた。ベルトは壺の底でとぐろを巻いている","!新しく作った壺だよ、千年前のじゃないからね！でも割っちゃだめだよ！",`+${N}が肩まで腕を突っ込む。ベルトはつかんだのに、手が抜けない。みんなで引っぱると、ぽん！と音がして、赤い蓮の花びらがひとつかみ舞い上がった`],
  ch:["ブアデーンがあくびをひとつして、壺を受け取り、抱えたまままた眠ってしまった"],
  s:{kati:"壺をつけたままジムに帰るのかと思いました！",mali:"髪が花びらだらけです～。いい匂いだから、払わないでおきますね～",rin:"こぶしを握ると、手が壺の口より太くなります。…はまってから気づきました",ploy:"…今の、誰も撮ってないよね",fah:"はまってないもん！壺と握手してただけ！",_:"もう少しで壺ごと帰るところでした！"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`コーンケンの皆さんよ！プーウィアンの恐竜も見上げてるよ！新チャンピオン、${N}！すごいよ！`,m2:N=>`コーンケンの皆さんよ！昔なじみの友達が会いに来てくれたよ！${N}!`,
  g:N=>["白髪の長老がバーイシーの飾りをのせた盆を抱えてリングに上がり、勝った方も負けた方も隣り合って座らせた","!この町じゃ、戦ったあとは義兄弟の糸を結ぶんだよ！結んだら、一生の友達だからね！",`+一本の白い木綿糸で、${N}と対戦相手の手首が一緒に結ばれる。その上からようやくベルトが巻かれ、二人は並んでリングを降りなければならない`],
  ch:["@この糸はマイケーオが紡いだんだよ。ほどけないからね"],
  s:{kati:"さっきまで殴り合ってたのに、もう友達なんですね…ムエタイのこういうところ、好きです",mali:"ベルトもお友達も、いっぺんにもらっちゃいました～。一緒にガイヤーン食べに行きましょうね～",rin:"契約書はたくさん読んできました…これは糸一本だけなのに、いちばん固い契約です",ploy:"友達は多くないんだ…この糸は切らずにおくよ",fah:"ファーの義兄弟！初めての！今度おばあちゃんに自慢しに連れてくね！",_:"ありがとうございます。友達がひとり増えて帰れます"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`ブリーラムはイーサーンでいちばん声がでかいよ！みんな、新チャンピオン、${N}に声援を送っておくれ！`,m2:N=>`ブリーラムだよ！前回はまだ声が小さかったから、やり直しだ！おなじみのチャンピオン、${N}!`,
  g:N=>["明かりがいっせいに消え、太鼓が鳴り響く。ロープにつるされたベルトが屋根から下りてきて、宙で止まってしまった","!滑車が引っかかったよ！みんなで叫んでおくれ！屋根まで届いたら下りてくるからね！",`+会場じゅうが${N}の名前を三度叫ぶ。三度目で滑車が外れ、ベルトが肩にぴたりと落ちてきた`],
  ch:["柱の陰で、トタン板のおじさんが親指を立て、おまけにもう一発、雷を鳴らしてくれた"],
  s:{kati:"会場みんながわたしの名前を…耳がキーンとしてます。でも、終わってほしくないです！",mali:"肩にぴったり落ちてきました～。かっこつけたんじゃなくて、びっくりして動けなかったんです～",rin:"百十二デシベルです。耳栓を一組ください。…でも、やめないでくださいね",ploy:"あんなに大きな声で名前を呼ばれたの、初めてだよ。…もう一回でもいいけどね",fah:"もっと！！まだ足りない！！自分の声が聞こえちゃってるよ！！",_:"みんなの声、ありがとうございます！喉が渇いたら、お水を飲んでくださいね！"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`ウボンの皆さんよ！入安居のロウソクが、新チャンピオンの道を照らしたよ！${N}！今夜は本当に美しいね！`,m2:N=>`ウボンの皆さんよ！もう一度ロウソクを灯しておくれ！${N}が帰ってきたよ！`,
  g:N=>["会場の明かりが落ち、ロウソクの灯だけが残った。小さな行列がゆっくりとリングに上がってくる。誰も口をきかない",`子どもが小さなロウソクを${N}に手渡した。消さずにリングを一周しなければならない`,"+ロウソクはまだ灯っている。会場じゅうが同時に息をついた。彫刻のロウソク台からベルトが静かに持ち上げられ、そっと巻かれた"],
  ch:["@お… め… で…","「とう！」会場じゅうが続きを言ってあげた。炎がゆらりと揺れたが、消えなかった"],
  s:{kati:"笑ったらロウソクが消えそうで…静かにお祝いすることもできるんですね。初めて知りました",mali:"マリ、人生でいちばん静かに歩きました～。いつもは床がギシギシ鳴るんです～",rin:"風は二台目の扇風機からでした。手でかばうのが間に合って…試合中より心臓が速く打っています",ploy:"こういう静けさ、好きだな",fah:"（小声で）ファー、勝ったよ…（小声で）すっごく叫びたい",_:"このロウソク、ジムに持って帰って灯します"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`ロッブリーの皆さん！新チャンピオン、${N}！…ちょっと待ってください、ベルトはどこです？`,m2:N=>`ロッブリーの皆さん！${N}が帰ってきました！今回はベルトをしっかり縛ってありますよ！…あれ`,
  g:N=>["全員が屋根を見上げた。大きな猿がベルトを巻いて座っている。猿は腹をぽんとたたいてみせた","!交渉です、交渉！うちの町は毎年、猿に宴会を開いてますからね。相場をよく知ってるんですよ！",`+ピーナッツ一袋、バナナ二房、交渉五分。猿はやっとベルトを${N}に下ろし、握手を求めて手を差し出した`],
  ch:["@あの子、私の連れじゃないよ。…でも、いい試合だったって言ってる"],
  s:{kati:"相手に勝ったのに、猿にも気に入られなきゃいけないんですか！",mali:"お猿さん、よく似合ってます～。あっ、だめだめ、それはマリのです～",rin:"ピーナッツ一袋とバナナ二房…弁護士よりずっと安いです",ploy:"マネージャーより値切るのがうまいね",fah:"返して、この猿！それはファーが殴って取ったの！拾ったんじゃないんだから！",_:"ありがとう、お猿さん。握手したんだから、取り返しに来ちゃだめですよ"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`スパンブリーの皆さーん！新チャンピオン、${N}！ルークトゥンの歌より大きな声、聞かせてちょうだいよ！`,m2:N=>`スパンブリーの皆さーん！${N}が帰ってきたよ！今度は歌も練習してきたんだろうねえ！`,
  g:N=>["民謡イーセオの歌い手たちが、小さなシンバルと拍子木を持ってリングに上がった。スパン訛りがスピーカーいっぱいに響き、観客は手拍子で待つ","!うちの習わしでねえ。ベルトが欲しけりゃ、まずひと声、歌で返してちょうだいよ！",`歌い手が即興で${N}の名前を織り込み、パンチから髪型までからかう。それから、ぴたりと止まって待った。会場じゅうがこちらを見ている`,`+${N}が「ウーア、ウーイ！」と声を張り上げた。音は二つも外れていたが、会場じゅうの大笑いとベルトを一本もらった`],
  ch:["メーマイが教本の白いページに書き込んだ。「シリチャイジムの歌唱技。まねしないこと」"],
  s:{kati:"いつもはもっと上手なんですよ！…うそです。これが精一杯です",mali:"マリ、もう一節いいですか～？楽しくなってきたところなんです～",rin:"どの技にも対策を用意してありました…歌の対策だけ、ありません",ploy:"…一番大きい声で笑った人、顔は覚えたからね",fah:"ファー、スパンブリーで一番歌うまい！みんな大笑いしてる！…あれ、なんで笑ってるの",_:"民謡の皆さん、ごめんなさい。歌より殴るほうが得意なんです"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`ペッブリーの皆さん！この人、負けは知りません！怖いもの、ありません！新チャンピオン、${N}!`,m2:N=>`ペッブリーの皆さん！${N}が帰ってきた！今回も負け、知りません！`,
  g:N=>["ペッブリーの職人たちが皿を三つ運んできた。どれにも、寸分たがわぬ彫り模様のバナナの茎の蓋がかぶせてある","!ベルトは一皿だけ！残りの二皿はカノムモーケーンですよ。外したら、全部食べてからね！",`+${N}が最初の蓋を開ける。お菓子。二つ目も、お菓子。最後の皿がようやくベルトで、バックルに甘いものが少しついていた`],
  ch:["@お皿を入れ替えたり、してないよ。…食べたいかなって思っただけ"],
  s:{kati:"二回も外した…わざとじゃないですよ！本当に、本当です！",mali:"マリ、わざと外しました～。とってもおいしかったです～",rin:"二回続けて外す確率は三分の一です。…そして今、おなかがいっぱいです",ploy:"計量のことは、また今度。今夜は全部食べるよ",fah:"おなかいっぱい、じゃないもん！もう一皿！…この言い方で合ってる？",_:"人生でいちばん甘いベルトです"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`チャンタブリーの皆さん、見に来てよ！新チャンピオン、${N}！マンゴスチンが何個あっても、今夜の甘さにはかないません！`,m2:N=>`チャンタブリーの皆さん、もう一度よーく見てよ！${N}、前と同じ人で、今回も本物です！`,
  g:N=>["宝石市場の女将がリングの真ん中にチャンタブリーのゴザを敷き、ベルトを置いて、ルーペを取り出した","!チャンタブリーのいい物は、まずこの人の目を通さないとね！本物か偽物か、全部お見通しですよ！",`+長いことベルトを調べたあと、ルーペを上げて、今度は${N}の顔をのぞき込んだ。「こっちが本物だよ」そう言って、ベルトを巻いてくれた`],
  ch:["マンクットがバックルを二度たたき、耳をすませて、うなずいた。「ちょうど食べ頃です」"],
  s:{kati:"わたし、本物なんですか！…じゃあ、ひびが入らないように気をつけます！",mali:"すっごく近くで見られました～。マリ、笑いすぎてほっぺが痛いです～",rin:"そのルーペ、少しお借りできますか。私の顔に何が見えたのか知りたいです",ploy:"プロイって名前で宝石の町に来たんだから、偽物なんて言われたら家に帰れないところだったよ",fah:"ファーは本物！聞いた？誰かメモしといて！",_:"ありがとうございます。これは売りませんからね"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`チュムポーンの皆さん！大きな声で言うよ、最高だ！新チャンピオン、${N}！さあ舳先に登って、ベルトをつかみ取っておくれ！`,m2:N=>`チュムポーンの皆さん！${N}が、また舳先を登りに来たよ！`,
  g:N=>["細長い舟の舳先が、リングの真ん中に斜めに立っている。いちばん先に小さな赤い旗、そこにベルトが結んである","!ランスワンのボートレースは、ここで決まるんだよ！先に着くだけじゃだめ、旗をつかまなきゃ！",`+${N}が舳先をてっぺんまで登る。左へ右へ揺れるたび、観客が息をのむ。そして手が、旗もベルトも一緒につかんだ`],
  ch:["ナーンヌアンが反対側から飛びかかったが、ほんの一瞬遅かった。取れたのは旗の端だけ"],
  s:{kati:"落ちませんでした！枕を抱くより強く舳先にしがみついてました！",mali:"みんな南の言葉です～。マリ、里帰りしたみたい。最高です～",rin:"眺めは良好、重心も安定しています。…すみません、下ろしてもらえますか",ploy:"脚で挟むの。腕で引っぱらないで…先に漕ぎ手のおじさんに聞いておいたんだ",fah:"ここから海が見える！…見えないけど、ファー、すっごく高いところにいる！",_:"取りました！誰か、舳先を押さえてください！"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`スラーターニーのみんな！新チャンピオン、${N}！最高の試合だったよ！ベルトを引っぱってきたからね！`,m2:N=>`スラーターニーのみんな！${N}が、また来たよ！綱の準備はいいかい！`,
  g:N=>["太鼓が鳴り始めた。前列の客が立ち上がって長い綱をつかみ、チャックプラ祭りのように、大きな木の台車をみんなで引いてくる","台車の上には、真珠色に塗られた木の大牡蠣。蓋はぴったり閉じていて、みんなで三度たたいても開かない","!開かないよ！牡蠣にはやさしく頼まなきゃ！",`+${N}がかがんで、そっと丁寧にお願いした。貝がゆっくり開くと、ベルトが真珠のように入っていた`],
  ch:["中から蓋を開けたのはナーンロムだった。目だけのぞかせて「…おめでとうございます」と言い、また蓋を閉めた"],
  s:{kati:"牡蠣と話が通じました！…それとも、かわいそうに思われたのかな",mali:"ここ、マリの地元なんです～。綱を引いてた人、ほとんど知り合いですよ～",rin:"力ではなく、礼儀で開く…メモしておきます。対戦相手には使えないと思いますが",ploy:"県じゅうの人の前で牡蠣のご機嫌を取っちゃったよ…人に話さなくていいからね",fah:"ちゃんとお願いしたらくれるんだ！なんで今まで誰も教えてくれなかったの！",_:"ありがとうございます、牡蠣さん。大事にします"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`ナコーンシータンマラートからはっきり言うよ！新チャンピオン、${N}！本物だよ、影絵芝居じゃないよ！`,m2:N=>`ナコーンシータンマラートから、もう一度言うよ！${N}、同じ主役で、新しい演目だよ！`,
  g:N=>["明かりが消え、リングの横で白い幕が光った。銅鑼がひとつ鳴り、影絵の人形が一体ずつ歩いて出てくる",`影のひとつは、髪型が${N}そっくり。もうひとつの影を三秒で倒し、影のベルトを観客に見せびらかした`,`+「影はもうもらったぞ。人間のほうは何を待ってんだ！」と人形がぼやくと、本物のベルトがスクリーンを越えて飛んできた。${N}は空中でぴたりと受け止めた`],
  ch:["@「手が早いじゃねえか！」…本当に褒めてるんです。私が通訳します"],
  s:{kati:"影のほうがわたしよりかっこいいです！一緒に写真を撮ってもいいですか！",mali:"マリの影、ほっぺまで本物そっくりです～。彫った人、上手ですね～",rin:"光と影の仕組みは知っています。…それでも鳥肌が立ちます",ploy:"私の影のほうが、ずっと早く倒してたね。…次は自分の影に負けないよ",fah:"なんでファーの影のほうが先にベルトもらってるの！ずるい！",_:"影に先を越されましたけど、本物のほうが重いです！"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`ソンクラーのみんな！新チャンピオン、${N}！サミラの人魚も手を振ってるよ！`,m2:N=>`ソンクラーのみんな！${N}が、また人魚に会いに来たよ！`,
  g:N=>["作りものの岩がリングの真ん中に運び込まれた。青い光が波のように揺れている","!ソンクラーのベルトは、人魚のポーズで受け取るもんだよ！でないと写真がきれいに撮れないからね！",`+${N}は汗だくのまま岩の上に横座りした。髪を三度とかしてもらい、膝にベルトがそっと置かれると、会場じゅうのフラッシュが光った`],
  ch:["@きれいに座れてますよ。…あごをもう少し上げて。そう、それです。私、このポーズ何年もやってるんです"],
  s:{kati:"こんなにきれいに座ったの、初めてです！でも足がしびれました！",mali:"マリ、人魚になっちゃいました～。しっぽもいただけますか～？",rin:"この写真はジムのグループに送らないでください。…私にだけ送ってください",ploy:"左から撮ってね。右は肘をもらったから",fah:"早く！ファー、じっとしてられるのは十秒だけなんだから！",_:"どこから撮ってもきれいですよ。殴られたところ以外は"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"「ケン・カナート！」…今朝覚えたばかりなんだけど、合ってる？",isan:"「カック・イーリー！」って十回叫んだら、隣の人が親指を立ててくれたよ！",central:"お菓子の袋、準備してあるよ。車の中でお祝いしよう！",south:"「ローイレーン！」って叫んだら、屋台のおばさんが揚げ魚をくれたよ！"},
 mali:{north:"わーい～。マリ、タオルを振りすぎて、審判に降参だと思われちゃいました～",isan:"マリ、1ラウンドからずっとリングの横で踊ってました～。見えましたか～？",central:"最高です～。今夜はマリがボートヌードルを二杯おごります～",south:"「ローイ・チャンフー」～。この南の言葉は、ジムでマリがいちばん上手なんですよ～"},
 rin:{north:"私の脈拍が百四十まで上がりました。戦ってもいないのに。…おめでとうございます",isan:"歓声が大きすぎて、数字を二つ書き間違えました。…まあ、いいです。おめでとうございます",central:"三ページ分の作戦を用意しましたが、使ったのは一ページだけでした。お見事です",south:"ジムより湿度が高いのに、これまでで一番いい動きでした。おめでとうございます"},
 ploy:{north:"最後のタイミング、きれいだったね。私も借りて使おうかな",isan:"叫んでたわけじゃないよ。…周りに合わせて声を出しただけ",central:"背筋を伸ばして。その写真、長いことジムの壁に飾られるんだから",south:"遠くまで乗ってきた甲斐があったね。おめでとう"},
 fah:{north:"次の一本はファーがもらう！もう予約したからね！",isan:"かっこよすぎ！ファーまでリングに飛び込むところだったよ！",central:"ファーにも巻かせて！車まで歩くだけだから！",south:"勝ったーー！海で遊ぼう！ベルトって防水？"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["北部の最初の一本だ。あと三県取れば、王者のほうから手紙が来る","二本だ。北部はちょうど半分。疲れが抜けるまで休んでから、また出発だ","あと一本で北部の王者に挑める。ワシは今夜から映像を探し始めるぞ","北部のベルトは四本そろった。ジムに帰って、手紙を待て"],
 isan:["イサーンの最初の一本だ。長旅でワシの腰が痛いが、来た甲斐はあった","二本だ。イサーンも半分まで来た。…帰りに辛いソムタムを食うやつは、ワシの隣に座るなよ","イサーンはあと一本。向こうの王者も、うちの名前はもう耳にしてるはずだ","イサーンは四本そろった。じきに挑戦状が来る。まずは帰ってたっぷり寝ろ"],
 central:["中部の最初の一本だ。この辺の客は口が悪いんだが、今夜は全員黙ったな","二本だ。中部も半分まで来た。…車の菓子を全部食ったやつ、手を挙げろ","あと一本で中部の王者に挑める。その日の客は今日の十倍だ。息の仕方を忘れるなよ","中部のベルトは四本そろった。手紙はジムで待て。今度のは、カメラマンも一緒に来そうだな"],
 south:["はるばる南まで来て、最初の一本を持って帰れる。ガソリン代の元は取ったな","南部は二本。これで半分だ。海も見たし、あとは練習だけだな","南部はあと一本だ。向こうの王者もうちの映像を見てるだろう。こっちも見てるがな","南部のベルトは四本そろった。手紙はジムに届く。…郵便屋が先に海で遊ばなければな"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"地元の女性司会者":"地元の司会者",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
    old=(G.honors||[]).filter(x=>x.kind==="rgbelt"&&x.venue===d).length>1,first=typeof rfFirst==="function"?rfFirst(G):rgEd(G)<=1,win=[{id:h.id,l:"fight",f:"happy"}];
  const S=[mc((old?C.m2:C.m)(N),1)];
  for(const t of C.g(N)){if(t[0]==="!")S.push(mc(t.slice(1)));else if(t[0]==="+")S.push({fx:rcOut},{n:"nar",show:win,t:t.slice(1)});else S.push({n:"nar",show:[],t});}
  if(first)for(const t of C.ch)S.push(t[0]==="@"?{n:"npc",who:REGION.oppName(G,d),show:[],t:t.slice(1)}:{n:"nar",show:[],t});
  const L=HON_SAY[h.id];S.push({n:h.id,f:"happy",l:"fight",t:old&&L?L.def[(h.week||0)%L.def.length]:C.s[h.id]||C.s._});
  const T=G.region.trip&&G.region.trip.party,n=REGION.beltCount(G,r),fans=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40&&(!T||T.includes(id)));
  if(fans.length){const w=fans[(REGION.beltTotal(G)+(h.week||0))%fans.length];S.push({n:w,f:"happy",l:"casual",t:RC_FAN[w][r]});}
  S.push({n:"coach",t:RC_MSG[r][Math.max(0,Math.min(3,n-1))]});return S;}
/* the belt, the fireworks and the fanfare come with the line that hands it over */
function rcOut(){const S=UI.scene;if(!S)return;S.awOn=1;S.awT0=Date.now();try{AU.sfx("champ");buzz([40,60,120]);}catch(e){}[300,900,1700,2700,4000].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}
const rcOpts=(G,h)=>RC[h.venue]?{awLate:true,...(rgEd(G)<=1?{fig:{sheet:`rgp_${h.venue}_sheet.webp`}}:{})}:{};
const rcVars=h=>{const C=h&&h.kind==="rgbelt"&&RC[h.venue];return C?` style="--c1:${C.c[0]};--c2:${C.c[1]};--c3:${C.c[2]};--rc:${RG[ROAD_DEST[h.venue].r].col}${h.venue==="nakhonsi"?";--sb:#f3e2b8,#c89a5a":""}"`:"";};
const rcSeal=h=>!h?"":h.kind==="rgbelt"&&RC_PX[h.venue]?pxIcon(RC_PX[h.venue][0],RC_PX[h.venue][1]):/^rg(_|nat)/.test(h.kind)&&typeof trophySVG==="function"?trophySVG("cup",CUP_PAL[h.cup?"rg_"+h.cup:h.kind]||CUP_PAL.rgnat):"";
/* 12 × 12 emblems: white temple · naga prow · broken sword · carriage horse · red lotus · dinosaur · lightning · candle · monkey · krap clappers · dessert tray · gem · flag on the prow · oyster · shadow puppet · mermaid tail */
const RC_K="#3a2412";
const RC_PX={
 chiangrai:[["......w.....","......w.....",".....www....","w....wkw...w","w...wwwww..w","ww..wkwkw.ww","ww.wwwwwwwww","wwwwwkkkwwww",".wwkwkkkwkw.",".wwkwkkkwkw.","wwwwwkkkwwww","bbbbbbbbbbbb"],{w:"#ffffff",k:"#7d93b8",b:"#cfe0f0"}],
 nan:[["..y..y......",".yyyyyy.....",".ygggggy....","ygkggggg....","ygggggrr....",".gggg.......",".ggg........",".gggg.......","..ggggg....r","...gggggggrr","bbbbbbbbbbbb",".b.bb.bb.b.b"],{g:"#2f9a5a",y:"#f7d24a",k:RC_K,r:"#e23b4e",b:"#5ab4ff"}],
 uttaradit:[["ww........s.",".ww......ss.","..ww....ss..","...ww..sk...","....wwk.....","............","....ss......","...ssww.....","y.yss.ww.y..",".yy....wyy..","ddy.....ydd.","dd.......dd."],{w:"#f4f8ff",s:"#c6d2e4",k:RC_K,y:"#f7d24a",d:"#8a3a22"}],
 lampang:[[".....h.h....","....hbbb....","...hbbkbb...","..hbbbbbbb..","..hbbbbbbbb.",".hhbbbb.bb..",".hbbbbb.....","hhbbbbb.....","hbbbbbbb....","rryrryrr....","bbbbbbbb....","bbbbbbbb...."],{b:"#a8673a",h:"#4a2a18",k:"#1a1010",r:"#ff7fb0",y:"#f7d24a"}],
 udon:[["............",".....pp.....","..p..pp..p..","..pp.pp.pp..",".ppppwwpppp.","p.pppwwppp.p","ppppwwwwpppp",".pppwyywppp.","..ppwyywpp..","gg.pppppp.gg",".gggggggggg.","...gggggg..."],{p:"#f0408a",w:"#ffd0e4",y:"#f7d24a",g:"#3f9a5a"}],
 khonkaen:[[".......ggg..","......gkggg.","......ggggg.","......gg....",".....gg.....","....ggg.....","g..ggggg....","gg.gggggg...",".gggggggg...","..ggllggg...","...gg..gg...","...gg..gg..."],{g:"#7a9a4a",l:"#c8d890",k:"#1a1010"}],
 buriram:[["......yyyy..",".....yyyy...","....yyyy....","...yyyy.....","..yyyyyyy...",".....yyy....","....yyy.....","...yyy......","...yy.......","..yy........","..y.........","............"],{y:"#ffe14a"}],
 ubon:[["......o.....",".....oy.....",".....yyo....","......y.....",".....www....",".....wcw....",".....www....",".....wcw....",".....www....","...ddwcwdd..","..dyddddyyd.",".dddddddddd."],{o:"#ff7a2a",y:"#ffe14a",w:"#fff0c2",c:"#e0a030",d:"#b06a1a"}],
 lopburi:[["............","...bbbbbb...","..bbbbbbbb..",".tbffffffbt.","ttbfkffkfbtt","ttbffffffbtt",".tbfffffbbt.","..bfkkkkfb..","...ffffff...","....bbbb....","...bbbbbb...","..bb.bb.bb.."],{b:"#8a5a34",f:"#f0c89a",t:"#d89a6a",k:"#2a1410"}],
 suphan:[["............","..ww....ww..",".wwww..wwww.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wwww..wwww.","..ww....ww..","n..n....n..n",".n........n."],{w:"#d89a4a",d:"#8a4a1a",n:"#8fdc4a"}],
 phetchaburi:[["............","............","..yyyyyyyy..",".ybbybbybby.",".yyyyyyyyyy.",".ooooooooow.",".oyyyyyyyyo.",".oooooooooo.","ssssssssssss",".swwssswwss.","..ssssssss..","............"],{y:"#f7d98a",b:"#b0702a",o:"#e0a040",s:"#c8d0dc",w:"#ffffff"}],
 chanthaburi:[["............","...pppppp...","..pwwpplpp..",".pwppppplpp.","ppppppppppPP",".dPpppppPPd.","..dPpppPPd..","...dPpPPd...","....dPPd....",".....dd.....","............","............"],{p:"#b06ae8",P:"#7a34c0",l:"#d8a8ff",w:"#ffffff",d:"#5a2090"}],
 chumphon:[["..krrrr.....","..krrrrrr...","..krrrrr....","..krrr......","..k.........","..bb........","..bbb.......","...bbb......","...ybbb.....","....ybbbb..b","wwwwwbbbbbbb",".w.ww.ww.ww."],{k:"#3a2412",r:"#e23b4e",b:"#b06a34",y:"#f7d24a",w:"#5ab4ff"}],
 surat:[["............","...gggggg...","..gglglggg..",".glgglgglgg.",".gggggggggg.",".wwwwwwwwww.",".wwwppPwwww.",".gwwppPwwwg.",".glwwwwwwlg.","..gglgglgg..","...gggggg...","............"],{g:"#7f93a0",l:"#b8ccd6",w:"#f4f8ff",p:"#ffd0e4",P:"#f0a0c0"}],
 nakhonsi:[[".....kk.....","....kkkk....","...kkkkk....","..kkkoko....",".kkkkkkkkk..","...kkkkk....","....kkk...k.","..kkkkkkkkk.",".kk.kkk.....","k...kkkk....","...kk..kk...","..kkk..kkk.."],{k:"#2a1810",o:"#f7a531"}],
 songkhla:[["............",".tt......tt.","tttt....tttt","tTttt..tttTt",".tTttttttTt.","..tttTTttt..","....tTTt....","....tttt....",".....TT.....",".w..tttt..w.","www.tTTt.www","wwwwttttwwww"],{t:"#3fd0b0",T:"#1f8a80",w:"#8fd3ff"}]};

/* ---------- 3) the stamps (the ceremony below ends with one) ---------- */
/* 16 × 16 ring with a small emblem: lotus and thorn (Baibua) · ruby (Tabtim) · crown (Alicia) · hibiscus (Chaba) · four petals (the whole tournament) */
const RS_RING=["....oooooooo....","..oowwwwwwwwoo..",".owwccccccccwwo.",".owccccccccccwo.","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo",".owccccccccccwo.",".owwccccccccwwo.","..oowwwwwwwwoo..","....oooooooo...."];
const RS_EM={
 north:[".....ll.....","..l..ll..l..",".ll.llll.ll.",".lll.ll.lll.","llllllllllll",".llll..llll.","..lllyylll..","...llllll..."],
 isan:["............","...llllll...","..llwwllll..",".lllwllllll.","..dllllldd..","...dllldd...","....dldd....",".....dd....."],
 central:["............",".l....l....l",".ll..lll..ll",".lll.lyl.lll",".lllllllllll",".llyllyllyll",".lllllllllll",".ddddddddddd"],
 south:["....lll.....","..l.lll.l...",".llllllllll.",".lll.y.llll.","..lllyylll..",".llllyyyll..",".lll.ll.yll.","..l..ll..l.."]};
const RS_C={north:["#7a2048","#e86fa0","#ffe3ef"],isan:["#6a0f1c","#d23246","#ffd9d2"],central:["#122a60","#2f62c8","#dbe8ff"],south:["#0b4636","#1f9a7a","#d8fff0"],nat:["#7a4a08","#f1c232","#fff6cf"]};
function rsSVG(k){const C=RS_C[k];if(rsSVG[k])return rsSVG[k];const rows=RS_RING.map(x=>[...x]);
  if(k==="nat"){const P=(x,y,c)=>{for(const [i,j] of [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]])rows[y+j][x+i]=c;};P(6,2,"1");P(10,6,"2");P(6,10,"3");P(2,6,"4");for(const [x,y] of [[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]])rows[y][x]="s";}
  else RS_EM[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==".")rows[y+4][x+2]=c;}));
  return rsSVG[k]=pxIcon(rows.map(x=>x.join("")),{o:C[0],w:C[2],c:C[1],l:C[2],d:C[0],y:"#f7ce57",s:"#ffffff",1:RS_C.north[1],2:RS_C.isan[1],3:RS_C.south[1],4:RS_C.central[1]});}
const RS_CID=r=>RG_CID0[r],rsHas=(G,r)=>!!(G&&(r==="nat"?G.rgSt&&G.rgSt.nat:(G.rgSt&&G.rgSt[r])||(G.region&&(G.region.cups||[]).includes(r))||(G.honors||[]).some(h=>h.kind==="rg_"+r)));
const rsNew=(G,r)=>!(G.rgSt&&G.rgSt[r])&&(G.honors||[]).filter(h=>h.kind==="rg_"+r).length<=1;
const rsN=G=>RG_ORDER.filter(r=>rsHas(G,r)).length;
const rsTxt=k=>k==="nat"?["四地方王者","シリチャイジム"]:["王者撃破",RG0[k].name];
/* the stamp itself: the ring and a ribbon with the words */
const rsMark=(k,cl)=>{const t=rsTxt(k);return `<span class="rgst k-${k} ${cl||""}" style="--so:${RS_C[k][0]};--sc:${RS_C[k][1]}">${rsSVG(k)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>`;};
/* on her card in the Characters tab: low on the picture, clear of the face */
const rsBadge=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?rsMark(r,"card"):"";};
/* her profile page and her row in the card album */
const rsChip=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?`<span class="beltb">${rsMini(r)}${esc(rsTxt(r).join(" · "))}</span>`:"";},rsAlb=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?" "+rsMini(r):"";};
const rsMini=r=>`<i class="rgst-i">${rsSVG(r)}</i>`;
/* the trophy room: four places, the gold one in the middle */
function rsShelf(G){if(!G||!G.region||!rsN(G))return "";REGION.css&&REGION.css();rsCss();
  const cell=k=>`<span class="rs-slot${rsHas(G,k)?"":" off"}">${rsHas(G,k)?rsMark(k):`<i></i><small>${esc(rsTxt(k)[k==="nat"?0:1])}</small>`}</span>`;
  return `<div class="tshelf rs-shelf"><span class="tlbl">王者撃破の印 <b>${rsN(G)}/4</b> <small>四地方王座戦</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"四地方王者":esc(RG0[k].nick)}</h2><p>${nat?"シリチャイジム、四地方で一番の女子ムエタイジム":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?"<button class=\"btn primary\" data-act=\"rsgo\">次へ ▸</button>":"<button class=\"btn gold big\" data-act=\"rspress\">印を押す</button>"}</div></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rgstamp=m=>({body:rsPopHTML(m),foot:false});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rspress:()=>{const m=UI.modal;if(!m||m.type!=="rgstamp"||m.on)return;m.on=1;G.rgSt=G.rgSt||{};if(!G.rgSt[m.k])G.rgSt[m.k]=gameWeek(G);save();try{AU.sfx("kick");buzz([90]);}catch(e){}render();setTimeout(()=>{try{AU.sfx("champ");}catch(e){}},260);},
  rsgo:()=>{const f=UI.rsNext;UI.rsNext=null;UI.modal=null;render();if(f)f();}});
/* leaving the page by ✕ or Esc still leaves the stamp on, and the trip carries on */
if(typeof ACT!=="undefined"&&!ACT._rsx){ACT._rsx=1;const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal;if(m&&m.type==="rgstamp"){if(!m.on)ACT.rspress();ACT.rsgo();return;}return _c.apply(this,arguments);};}
function rsCss(){if(typeof document==="undefined"||document.getElementById("rscss"))return;const s=document.createElement("style");s.id="rscss";s.textContent=`
.rgst{display:inline-grid;justify-items:center;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.rgst svg{width:48px;height:48px;display:block;margin:0}
.rgst b,.rgst small{display:block;white-space:nowrap;color:#fff;background:var(--so);font-weight:700}
.rgst b{font-size:12px;padding:3px 7px 2px;margin-top:-12px;border:2px solid var(--sc);border-bottom:0;position:relative}
.rgst small{font-size:11px;padding:1px 7px 3px;border:2px solid var(--sc);border-top:0;position:relative}
.rgst-i{display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:4px}.rgst-i svg{width:20px;height:20px;display:block;margin:0}
.pcard .pthumb .rgst.card{position:absolute;left:50%;bottom:5px;transform:translateX(-50%) rotate(-5deg);max-width:96%}
.pcard .pthumb .rgst.card svg{width:32px;height:32px}.pcard .pthumb .rgst.card b{margin-top:-7px;font-size:11px;padding:2px 5px 1px}.pcard .pthumb .rgst.card small{font-size:10px;padding:1px 5px 2px}
.rs-shelf .rs-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;align-items:end;padding:8px 2px 10px}
.rs-slot{display:grid;justify-items:center;align-content:end;gap:4px;min-width:0}.rs-slot .rgst{max-width:100%}.rs-shelf .rgst svg{width:40px;height:40px}.rs-shelf .rgst b{white-space:normal;text-align:center;font-size:10px;padding:2px 4px;margin-top:-9px;border-bottom:2px solid var(--sc)}.rs-shelf .rgst:not(.k-nat) b,.rs-shelf .rgst.k-nat small{display:none}.rs-shelf .rgst small{white-space:normal;text-align:center;font-size:10.5px;line-height:1.15;padding:2px 4px;margin-top:-9px;border-top:2px solid var(--sc)}
.rs-slot.off i{width:40px;height:40px;border:3px dashed #6a5a86;border-radius:50%;display:block}.rs-slot.off small{font-size:10.5px;color:#a99cc4;text-align:center}
.rs-pop{display:grid;gap:8px;text-align:center}.rs-pop h2,.rs-pop p{margin:0;padding:0;text-align:center;justify-content:center}
.rs-pic{position:relative;height:min(46dvh,340px);overflow:hidden;background:linear-gradient(rgba(20,16,32,.1),rgba(20,16,32,.55)),var(--bg) center/cover;image-rendering:auto;border:3px solid var(--sc)}
.rs-ch{position:absolute;left:36%;top:4%;height:190%;width:auto;max-width:none;transform:translateX(-50%)}
.rs-at{position:absolute;right:5%;bottom:7%;display:grid;place-items:center;min-width:112px;min-height:112px}
.rs-hole{width:96px;height:96px;border:4px dashed #fff;border-radius:50%;opacity:.75;animation:rsHole 1.2s steps(2) infinite}
.rgst.big svg{width:96px;height:96px}.rgst.big b{font-size:17px;margin-top:-20px;padding:5px 10px 2px}.rgst.big small{font-size:14px;padding:2px 10px 5px}
.rgst.big{animation:rsSlam .34s cubic-bezier(.3,0,.7,1) both;rotate:-6deg}.rs-pop.on .rs-pic{animation:rsShake .3s steps(4) .24s both}
.rs-four{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;justify-items:center;align-content:space-between;padding:8px 6px}.rs-four .rgst svg{width:40px;height:40px}.rs-four .rgst b{font-size:11px;padding:2px 5px 1px;margin-top:-9px}.rs-four .rgst small{font-size:10.5px;padding:1px 5px 2px}.rs-pop.nat .rgst.big svg{width:80px;height:80px}.rs-pop.nat .rgst.big b{font-size:14px;margin-top:-16px;padding:4px 8px 2px}.rs-pop.nat .rgst.big small{font-size:12px;padding:1px 8px 4px}.rs-pop.nat .rs-hole{width:80px;height:80px}
.rs-pop.nat .rs-at{right:auto;left:50%;bottom:50%;transform:translate(-50%,50%)}.rs-pop.nat .rgst.big{rotate:0deg}
.rs-pips{display:flex;gap:6px;justify-content:center}.rs-pips i{width:14px;height:14px;border:2px solid #6a5a86;background:#241a38}.rs-pips i.on{background:var(--c);border-color:#fff}
@keyframes rsSlam{0%{opacity:0;scale:2.6}60%{opacity:1;scale:2.1}100%{scale:1}}@keyframes rsShake{0%,100%{translate:0 0}25%{translate:-4px 3px}50%{translate:4px -2px}75%{translate:-2px -3px}}@keyframes rsHole{50%{opacity:.35}}
.awardfx.pv>i{background:var(--c1)}.awardfx.pv>i:nth-child(3n){background:var(--c2)}.awardfx.pv>i:nth-child(4n){background:var(--c3)}
.awardfx.pv .awardbelt .strap{background:linear-gradient(var(--rc),#1a1024 55%,var(--rc))}.awardfx.pv .awardbelt .seal{background:radial-gradient(circle,var(--sb,#5a3a7a,#2a1a42 70%))}.awardfx.pv .awardbelt .seal svg{width:44px;height:44px;display:block;margin:0}
.awardfx.pv .awardname,.awardfx.cup .awardname{max-width:94vw;overflow:hidden;text-overflow:ellipsis}
@media (max-height:700px){.awardfx.pv .awardbelt{top:1%;height:52px;width:min(190px,48vw)}.awardfx.pv .awardbelt .strap{height:26px}.awardfx.pv .awardbelt .seal{width:68px;height:48px;border-width:4px}.awardfx.pv .awardbelt .seal svg{width:32px;height:32px}.awardfx.pv .awardname,.awardfx.cup .awardname{top:calc(1% + 54px);padding:2px 10px;font-size:12.5px}.awardfx.cup .awardbelt{top:1%;height:52px}.awardfx.cup .awardbelt .seal,.awardfx.cup .awardbelt .seal svg{width:50px!important;height:50px!important}}
.awardfx.cup .awardbelt .strap{display:none}.awardfx.cup .awardbelt .seal{border:0;background:none;box-shadow:none;width:84px;height:84px;filter:drop-shadow(0 0 12px #ffcc53)}.awardfx.cup .awardbelt .seal svg{width:78px;height:78px;display:block}
.rs-pop .mfoot .btn{flex:1 1 100%;width:100%}
@media (min-width:980px){.rs-shelf .rgst b,.rs-shelf .rgst small{font-size:12px}.rs-shelf .rgst svg{width:52px;height:52px}.rs-slot.off i{width:52px;height:52px}}
@media (prefers-reduced-motion:reduce){.rgst.big,.rs-pop.on .rs-pic,.rs-hole{animation:none}}`;document.head.appendChild(s);}
rsCss();

/* ---------- 2) the award ceremony ---------- */
const RC_BACK={baibua:n=>`わたしが自分で、${n}の名前を彫らせてもらいました。一文字だけ手が震えて…でも、その字がいちばん好きなんです`,tabtim:n=>`タプティム、自分の顔が映るまで磨いたよ！負けた人も笑って映ってた、ははは！…ほら受け取って、${n}!`,
 alicia:n=>`今夜は、誰にも笑えって言われてないの。…これは自分で笑ってるのよ。さあ受け取って、${n}`,chaba:n=>`…他のより深く彫った。${n}の名前、消えないように`};
const RC_GIRL={kati:["happy","始めた頃、うちのジムは数えるほどの人と、古いサンドバッグひとつでした…今はリングサイドの人を数えきれません"],mali:["happy","マリ、泣いてませんよ～。…泣いてますけど、甘い涙です～"],
 rin:["happy","ここまで来られる確率は二百分の一だと、計算したことがあります。…誰も信じないでくれて、ありがとうございます"],ploy:["happy","前は、誰かに誇ってもらうために戦ってた。…今夜は自分で誇らしい。変な感じだね、悪くないけど"],fah:["happy","四地方王者はファー！…わかった、ファーとみんな！でも真ん中はファーだからね！"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"四地方王者 · シリチャイジム"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"シリチャイジム";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"四地方ムエタイ協会の古いピックアップがジムの前に止まった。あの夜の会場にいたスポーツ協会の代表が、空の木箱をひとつ抱えて降りてくる"},
 {n:"npc",who:"スポーツ協会の代表",t:"あの閉会式は、勝者の名前を誰も発表しないまま終わってしまいました。あれから、よく眠れないんです"},
 {n:"npc",who:"スポーツ協会の代表",t:all?"まず名前を彫るために、四つのトロフィーをお借りします。土曜の夜、ジムの皆さんで、リングの上へ受け取りに来てください":"まず名前を彫るために、トロフィーをお借りします。土曜の夜、ジムの皆さんで、リングの上へ受け取りに来てください"},
 {n:"npc",who:"スポーツ協会の代表",t:"今回はスポンサーなし、ナーカーの看板もなし。あるのはリングとお客さんだけです"},
 {n:"nar",bg:"hall",show:[],t:"土曜の夜、ターペー・スタジアム。満員で階段にまで人が座っている。最前列には、四つの地方の老師匠たちが並んでいた"},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"皆さん！四地方王座戦！十六の県、四人の王者、そしてまだこのリングで呼ばれていない、ひとつの名前！"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方王者は…シリチャイジム！"},
 {n:"nar",show:ours.slice(0,3),t:"ジムの全員がそろってリングに上がる。一番上のロープが押し下げられ、みんながそれをまたいでいく"},
 {n:"nar",t:"トロフィーを運んできたのは審判ではない。地方王者たちが、自分が失った杯を抱え、一人ずつ自分の手で渡しにリングへ上がってくる"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))}の杯は地元に残った。それでも王者はリングに上がって一緒に並び、次は全部そろえに来てね、と言った`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"赤コーナーに空いた椅子がひとつ。カティはそこにチャイじいさんの小さな写真を置き、リング全体が見えるように向きを直した":"赤コーナーに空いた椅子がひとつ。クルー・デーンはそこにチャイじいさんの小さな写真を置き、リング全体が見えるように向きを直した"},
 {n:"npc",who:"司会者",img:"gala_mc",t:"クルー・デーン、ひと言お願いします。…短くてもいいですよ"},
 {n:"coach",t:"…チャイじいさん、席の座り心地はどうだ"},
 {n:"nar",show:photo,t:"カメラマンが皆を手招きする。小さなジムの五人、四つの地方の四人の王者、師匠が一人、椅子がひとつ。一、二、三"},
 {n:"npc",who:"スポーツ協会の代表",t:"最後にもうひとつ。協会の栄誉の盾です。真ん中は空けてあります。印は、マネージャーさんが押してください"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"その夜遅く、盾はチャイじいさんが自分で書いた古い木の看板の横に掛けられた。看板の字は色あせているが、替えようと言う者は誰もいない"},
 {n:"coach",t:"少し傾いてるぞ"},
 {n:"nar",show:[],t:fah?"ファーがまっすぐに直すと、クルー・デーンがまた少し傾けた。「そのままでいい。古い看板と同じだ」":"誰かがまっすぐに直そうとすると、クルー・デーンが手を振った。「そのままでいい。古い看板と同じだ」"},
 {n:"nar",t:"四地方王座戦 完"},
 {n:"coach",t:"もう寝ろ。明日も朝五時だ"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`ターペー・スタジアムに、再びすべての明かりがともった。四地方王座戦 第${ed}回の1年が終わった`},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方王者は…今回もシリチャイジムです、皆さん！"},
 {n:"npc",who:"スポーツ協会の代表",t:"あの盾には、まだ場所が残っています。最初の時から、こっそり空けておきました"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"今回はぜんぜん緊張してません！…うそです。手が震えてます",mali:"マリ、今回はハンカチを二枚持ってきました～",rin:"今回は勝つと計算していました…当たって、うれしいです",ploy:"守るほうが、取りにいくより難しいね…でも、こういうのは好きだよ",fah:"ファー、また真ん中に立つって言ったでしょ！"}[id]}]:[]),
 {n:"coach",t:"よし。…明日も朝五時だ"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"四地方王者 · シリチャイジム"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"四地方王者 · シリチャイジム"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
    playScene(rcAgain(G,rgEd(G)),()=>{try{AU.startMusic("hub");}catch(e){}save();done();},{bg:"hall",look:"fight",award:aw});}});
