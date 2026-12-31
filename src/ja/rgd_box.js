/* v1.91.569 (Man, 28 Dec 2026): "what matters far more is the cards — add cards, and a machine for the four regions (it opens once you have won
   one region)". 44 cards on a machine of their own (GB.box "four"): Fah and Kru Daeng from the first day, then ten more for every regional cup —
   the champion, the camp girl from that part of the country, and the four province champions as pixel cards. Same price, odds and guarantee as the
   camp machine. Ships with region.js; pictures are switched on one by one in G4_READY when their files land in a/ (ssr_g4_x, ssr_g4_x_2, sr_g4_x). */
const G4_READY=["g4_bb_ssr","g4_bb_sr","g4_kati_ssr","g4_kati_sr","g4_tt_ssr","g4_tt_sr","g4_ploy_ssr","g4_ploy_sr","g4_al_ssr","g4_al_sr","g4_rin_ssr","g4_rin_sr","g4_cb_ssr","g4_cb_sr","g4_mali_ssr","g4_mali_sr","g4_fah_ssr","g4_fah_sr"];
{const N=t=>({n:"nar",t}),G5=(n,f,t)=>({n,f,l:"casual",t}),Q=(...L)=>({choice:L.map(([t,...then])=>({t,then}))});
const HINT={north:"四地方ガチャ（北部の王者に勝った後）",isan:"四地方ガチャ（イサーンの王者に勝った後）",central:"四地方ガチャ（中部の王者に勝った後）",south:"四地方ガチャ（南部の王者に勝った後）"};
const D={
 g4_bb_ssr:{rev:1,c:"baibua",r:"SSR",zone:"north",t:"八本の金の爪",q:"爪の舞いは、落ち着きが大事なんです …ひじも、同じですよ",bg:"phrathat",at:3,steps:[
  N("日が暮れたばかりのお寺の境内。真鍮の長い爪を八本の指につけた踊り手が、二列に並んでいる。その数、十一人。一人足りない"),
  G5("baibua","flustered","十二人目のおばさんが、お腹をこわしたそうで… みなさんに見つめられて、断りそびれました"),
  N("五分後、バイブアは列のいちばん後ろに立っていた。ピンクのティーンジョックのスカートに、耳には蘭の花"),
  N("ゆっくりの太鼓、ゆっくりの銅鑼。十二人の手が一斉に広がる。いちばんぶれないのはバイブアの手。自分の腕がどこにあるか、一瞬たりとも見失わない人の手だった"),
  N("最後のひと回りで、ひじが勝手に上がった。隣のおばさんがさっと身をかわす。観客は振り付けだと思って、境内じゅうが拍手した"),
  G5("baibua","flustered","ひじが勝手に動いたんです！…おばさん、よけるのがお上手ですね"),
  G5("baibua","happy","先生に、少し硬いって言われました… でも来年は、前の列で踊りなさいって"),
  N("金の爪を一本ずつ外して、小指だけ残すと、マネージャーの前に手を差し出した。その爪は、今にも落ちそうなほどゆるい"),
  G5("baibua","flustered","…この指だけ、きつくて。自分じゃ外せないんです"),
  Q(["そっと外してあげる",N("爪はあっさり外れた。でもバイブアは、まだ手を引っこめない"),G5("baibua","flustered","…すごく、きつかったですよね")],["「本当にきついね。じゃあ、つけておこう」",G5("baibua","flustered","つけたままでも、いいです。明日外しても …あさってでも")])]},
 g4_bb_sr:{c:"baibua",r:"SR",zone:"north",t:"四十七枚の花びら",bg:"market_morning",at:2,steps:[
  N("紙の傘を作る村。何百本もの傘が、広場いっぱいに干してある。バイブアは真っ白な傘と筆を一本もらった"),
  G5("baibua","happy","蓮を描きます。簡単ですよ、毎日見てますから"),
  N("花びらに絵の具が一滴落ちた。その上に花びらを描き足す。また一滴、また描き足す。一時間後、蓮の花びらは四十七枚になっていた"),
  G5("baibua","flustered","…咲きすぎました"),
  N("傘職人のおじさんが長いこと眺めて、売ってくれないかと聞いてきた。四十年この仕事をしてきて、こんな柄を描いた人は初めてだという"),
  G5("baibua","happy","売りません。最初の一滴は、マネージャーさんが耳元でくしゃみしたからです。だからこの傘は、半分ずつですよ")]},
 g4_bb_r:{c:"baibua",r:"R",zone:"north",t:"笑顔の値切り",bg:"night_north",at:0,steps:[
  N("歩行者天国の夜市。布のランプ、五百バーツ。バイブアは手を合わせてほほえみ、何も言わなかった"),
  {n:"npc",who:"ランプ売りの女性",t:"四百… 三百五十… じゃあ、いくらならいいの！"},
  N("バイブアはほほえんだまま、首をほんの少しだけ左にかたむけた"),
  {n:"npc",who:"ランプ売りの女性",t:"百八十！布の袋もつける！これで満足かい！"},
  G5("baibua","happy","ありがとうございます …ほかの色があるか、聞きたかっただけなんです")]},
 g4_kati_ssr:{rev:1,c:"kati",r:"SSR",zone:"north",t:"一芽二葉",q:"毎日サンドバッグを打ってる手でも、やさしくできるんですね",bg:"mountain",at:5,steps:[
  N("霧が晴れる前のメーサローン山。茶畑が段々に、見えなくなるまで続いている。赤い刺繍の木綿の上着を着たカティが、籠を背負って、ゴングを待つ構えをしていた"),
  G5("kati","happy","あのおばあちゃん、七十二歳なんです。勝負を申し込みました！三十分で、先に籠をいっぱいにしたほうが勝ちです！"),
  N("三十分後、カティの籠はあふれていた。おばあちゃんのは半分だけ。カティは両手を突き上げた"),
  {n:"npc",who:"茶畑のおばあさん",t:"あらまあ、あんたのは枝と古い葉ばっかりだよ。お茶にするのは、新芽とその隣の葉っぱ二枚だけさ"},
  G5("kati","flustered","…私、判定で完敗ですか"),
  N("籠を空にして、やり直す。今度はゆっくり手を伸ばした。サンドバッグで硬くなった指先が、新芽をひとつずつ、葉を一枚も傷つけずに摘んでいく"),
  G5("kati","happy","こんなにそっと、なんですね… この手は強いことにばかり使ってきたから、こんなにやさしくできるなんて、知りませんでした"),
  N("おばあちゃんが、二度目の籠の葉でお茶をいれてくれた。カティは最初の一杯を、両手でマネージャーに差し出した"),
  G5("kati","flustered","この一杯に、新芽が十一個入ってます。数えました… ゆっくり飲んでくださいね"),
  Q(["少しずつ飲む",N("飲み終えるころには、霧が畑まで降りていた。カティは隣で残りを数えていたけれど、三芽のところで、数えるのをやめた")],["半分、彼女に分ける",G5("kati","flustered","五芽半です！…わたしは五つで、マネージャーが六つにしてください。体、大きいですから")])]},
 g4_kati_sr:{c:"kati",r:"SR",zone:"north",t:"十七分のたまご",bg:"mountain",at:1,steps:[
  N("チェーソーン温泉。あたり一面に湯気が立っている。みんなはたまごの籠を沈めて散歩に行き、カティだけがしゃがんで見張っていた"),
  G5("kati","happy","おじさんが、十七分ぴったりだって。白身はぷるぷる、黄身はねっとり。三分一ラウンドで計ってます"),
  N("五ラウンド目、まだ瞬きをしない。通りがかりの人が足を止め、輪になって見守りはじめた"),
  G5("kati","angry","残り十秒！九！八！"),
  N("温泉じゅうの人がカウントダウンに加わった。ゼロと同時に籠が上がり、大きな拍手が起きた"),
  G5("kati","happy","これがいちばんきれいなので、マネージャーに… 割れたのは私が食べます。もともと割れたのが食べたかったんです")]},
 g4_kati_r:{c:"kati",r:"R",zone:"north",t:"知らない町のジョギング",bg:"lampang_street",at:0,steps:[
  N("知らない町の朝六時。カティは三キロのジョギングに出た。七時半になっても戻らない"),
  N("八時、野菜売りの三輪車がホテルの前に止まった。カティはキャベツの山の上に座っていた"),
  G5("kati","flustered","曲がる道を一回まちがえただけです！…そのあと、もう六回"),
  {n:"npc",who:"野菜売りの女性",t:"この子、坂を三つも押してくれたんだよ。お礼は菜っ葉ね"},
  G5("kati","happy","今日の脚トレはこれでおしまいです！マネージャー、菜っ葉三キロ、車に積めますか")]},
 g4_tt_ssr:{rev:1,c:"tabtim",r:"SSR",zone:"isan",t:"ピーターコーンの仮面の下",q:"あたしが見つからなかったら、笑い声を聞いてよ",bg:"fair_fest",at:4,steps:[
  N("ピーターコーンの行列が通りを埋めつくす。何百もの仮面、あちこちで鳴る牛の鈴。タプティムは最初の十分で行列に消えた"),
  N("マネージャーは探した。みんな仮面をつけ、みんな踊っている。タプティムらしい人は、一人もいない"),
  N("一匹のおばけが踊りながら近づき、木の剣でマネージャーの肩を二回つついて、踊りながら逃げていった"),
  N("そしてそのおばけは自分の足につまずき、行列じゅうが振り向くほど大きな声で笑った"),
  N("仮面を頭の上に押し上げる。汗で湿った赤い髪。色とりどりの端切れの衣装が、体のまわりでひらひら揺れていた"),
  G5("tabtim","happy","ばれた！？一言もしゃべらなかったのに！"),
  G5("tabtim","flustered","仮面をつけたら、誰も誰だかわからない。さみしいかなって思ってた… でも、笑い声で見つけてくれた"),
  N("もう一つの仮面をマネージャーの頭にかぶせると、行列の真ん中へ引っぱっていった"),
  G5("tabtim","happy","今度はあたしが探す番！笑っちゃだめだよ！…ほら、もう笑ってる！"),
  Q(["できるだけおばけらしく踊る",N("タプティムは二回通りすぎて、行列でただ一匹、リズムに乗れていないおばけの前で止まった"),G5("tabtim","happy","見つけた！踊れないおばけなんて、いる？")],["こっそり後ろに回る",G5("tabtim","flustered","…どこ？ 見えなくなっちゃった。…ねえ"),N("あなたはさっきの木の剣で、彼女の肩を二回つついた"),G5("tabtim","happy","びっくりしたー！…手、つないでて。もう消えちゃだめ")])]},
 g4_tt_sr:{c:"tabtim",r:"SR",zone:"isan",t:"タイヤみたいな鍋の焼き麺",bg:"night_isan",at:0,steps:[
  N("タプティムがお寺の行事の鍋を借りてきた。トラックのタイヤほど大きく、へらは櫂ほど長い"),
  G5("tabtim","happy","コラートの焼き麺は、多めに作るもんなの！ちょっとだけじゃ、おいしくないんだから！"),
  G5("ploy","pout","誰の分"),
  G5("tabtim","happy","通りかかった人の分！"),
  N("一時間後、通りかかった人の列は路地の入口まで伸びていた。バイクタクシーの人、警察官、そして明日のタプティムの対戦相手"),
  G5("ploy","flustered","…あれ、明日のあんたの相手よ"),
  G5("tabtim","happy","だってお腹すいてたんだもん！蹴り合うのは明日でいいの！")]},
 g4_tt_r:{c:"tabtim",r:"R",zone:"isan",t:"リズムのあるいびき",bg:"night_isan",at:0,steps:[
  N("計量前夜の選手宿舎。真ん中の部屋から、いびきが聞こえる。モーラムの太鼓のリズムにぴったり合っていた"),
  G5("mali","happy","よく眠れました～子守唄みたいで"),
  G5("rin","happy","録音しました。毎分百二十拍、一度もずれていません"),
  N("朝、タプティムは録音を最後まで聞いて、うなずいた"),
  G5("tabtim","happy","誰のいびき？ノリがいいじゃん！…あれ、あたしじゃないからね！")]},
 g4_ploy_ssr:{rev:1,c:"ploy",r:"SSR",zone:"isan",t:"紫の野原",q:"私の色に似てるでしょう …言って。聞きたいの",bg:"hill",at:4,steps:[
  N("朝四時十五分。プロイはもう車の横で待っていた。走りに行くと言うけれど、絹のスカートにサンダル履きだ"),
  G5("ploy","pout","軽く走るだけ… 山の上で… たまたま、花畑の近くなの。偶然"),
  N("チャイヤプーム。薄い霧が、シャムチューリップの丘を包んでいる。崖のふちまで、ずっと赤みがかった紫だ"),
  N("プロイは走らなかった。長いこと黙って、それからしゃがんだ。紫の絹のすそが、濡れた草の上に広がる"),
  N("指先でそっと花に触れて、ほほえむ。どんな対戦相手も見たことのない笑顔だった"),
  G5("ploy","flustered","…見ないで。丈夫かどうか、見てるだけ"),
  N("最初から来るつもりだったのかと聞くと、プロイはまるまる一ラウンド黙っていた"),
  G5("ploy","happy","ジムを出る前から、地図に印をつけてた。誰に聞かれても、走りに来たって言うつもりだった …でも、あなたが聞くから"),
  G5("ploy","flustered","私の色に似てるでしょう …言って。聞きたいの"),
  Q(["「似てる」",G5("ploy","flustered","…もう一回"),N("あなたはもう一度言った。プロイは崖のほうを向いて、日が昇るまでそのまま立っていた")],["「似てない。花はこんなに怖くない」",G5("ploy","pout","…車まで走って戻りなさい。今すぐ。二往復"),N("声はとても厳しい。でも耳の後ろに、紫の花びらが一枚。いつから挿してあったのかは、わからない")])]},
 g4_ploy_sr:{c:"ploy",r:"SR",zone:"isan",t:"一晩じゅう歌う凧",bg:"night_isan",at:2,steps:[
  N("ブリーラムに最初の冷たい風が吹いた。村の人たちが、日暮れにエーク凧を揚げる。先についたヤシの葉が、風に鳴って一晩じゅう歌うのだ"),
  G5("ploy","happy","私にやらせて"),
  N("プロイは両手で糸を握り、一度だけ引いた。凧はどれよりも高く上がり、糸が張りつめて、歌のキーが変わった"),
  {n:"npc",who:"凧のおじさん",t:"お嬢ちゃん、ゆるめて！凧は対戦相手じゃないよ！"},
  N("糸がぷつんと切れた。凧は歌いながら、闇の中へ消えていった"),
  G5("ploy","sad","…強すぎた"),
  N("翌朝、バイクで凧を届けてくれた人がいた。三つ先の村に落ちたらしい。おじさんは、新記録だと言った"),
  G5("ploy","happy","三つ先の村 …メモしておいて")]},
 g4_ploy_r:{c:"ploy",r:"R",zone:"isan",t:"うさぎのパジャマ",bg:"night_isan",at:0,steps:[
  N("プロイの荷物が、別のバスで行ってしまった。まだ開いている店に残っていたパジャマは一種類だけ。うさぎ柄で、フードに耳がついている"),
  G5("ploy","pout","一晩だけ。誰も見ない"),
  N("夜中の二時、火災報知器が鳴った。誰かが部屋でイカを焼いたらしい。ホテルじゅうの人が駐車場に集まった"),
  {n:"npc",who:"ホテルの従業員",t:"すみません、プロイさんですよね… 写真、いいですか"},
  G5("ploy","flustered","…耳も入れて撮って")]},
 g4_al_ssr:{rev:1,c:"alicia",r:"SSR",zone:"central",t:"カメラマンのいないタイ衣装",q:"誰も私に写真を頼まなかったんです。最高の日でした",bg:"ayutthaya",at:5,steps:[
  N("夕暮れのアユタヤ、川沿いのお寺。仏塔がオレンジ色に並び、広場はタイ衣装で写真を撮る人でいっぱいだ"),
  G5("alicia","happy","スタッフはもう帰りました。全員。頭が痛いって言ったんです …I lied."),
  N("お寺の前の店で、自分で衣装を借りてきた。青いサバイ、三百バーツ。美容師がいないから、髪はいつものまま"),
  G5("alicia","flustered","いつもは三分おきに誰かが直してくれるんです。今、曲がってますよね …このままでいいです"),
  {n:"npc",who:"観光客のおばさん",t:"お嬢さん、ちょっと写真撮ってくれない？"},
  N("アリシアは一瞬きょとんとして、それから声を上げて笑った。金色の髪いっぱいに、オレンジの光が宿る"),
  G5("alicia","happy","背筋を伸ばして、あごを引いて。Perfect! …角度のことなら任せてください。本職ですから"),
  G5("alicia","flustered","誰も私に写真を頼まないんです …今月でいちばんいい日です"),
  G5("alicia","happy","一枚だけ、撮っていいですよ。私には送らなくていいです。Keep it."),
  Q(["サバイが曲がったところを撮る",G5("alicia","flustered","今ですか！ …いいです。曲がってるほうが、きれいですし")],["スマホを下ろして、撮らない",N("アリシアは三秒、シャッターの音を待って、それから振り向いた"),G5("alicia","flustered","…目に焼きつけるんですか That's cheating.")])]},
 g4_al_sr:{c:"alicia",r:"SR",zone:"central",t:"マイクなしの舟唄",bg:"amphawa",at:4,steps:[
  N("お寺の前の運河。舟唄クラブのおばあさん八人が、アリシアを舟に誘った。拍子木が一組。マイクなし、歌詞なし"),
  G5("alicia","happy","歌は本職ですから。Easy."),
  N("八十二歳のおばあさんが即興で一節。金髪をからかい、グローブをからかい、韻をぴたりと決めた。運河じゅうが沸いた"),
  G5("alicia","flustered","…She destroyed me."),
  N("アリシアは拍子木を打って歌い返し、二度も拍を外した。おばあさんは膝を叩いて笑い、日が暮れるまで一語ずつ教えてくれた"),
  G5("alicia","happy","八十二歳に負けました。編集でごまかすこともできません …来週、リベンジに来ます")]},
 g4_al_r:{c:"alicia",r:"R",zone:"central",t:"Not Spicy",bg:"night_central",at:0,steps:[
  N("道端のゲーンパーの店。店主が、辛いのは大丈夫かと聞いた。アリシアはサングラスを外した"),
  G5("alicia","happy","Of course. 私、タイ人ですよ"),
  G5("alicia","pout","（一口目）Not spicy."),
  G5("alicia","pout","（二口目）…辛くないです"),
  N("三口目に言葉はない。テーブルの下から、水をくれと手だけが伸びてきた。顔はまだ雑誌の表紙のように美しい"),
  G5("alicia","flustered","…誰にも言わないでください。Water. Now.")]},
 g4_rin_ssr:{rev:1,c:"rin",r:"SSR",zone:"central",t:"十一時の光",q:"変数を一つだけ、忘れていました。雲です",bg:"temple",at:5,steps:[
  N("ペッチャブリーの大きな洞窟。天井の穴から光が差すのは、一日のうちほんのわずかな時間だけ。リンは太陽の角度を三ページ分計算してきた"),
  G5("rin","happy","十時五十二分です。光はちょうど広間の中央に落ちます。ここに立って、動かないでください"),
  N("十時五十二分、光は差さない。十一時五分になっても、まだ。リンは紙を何度もめくり返した"),
  G5("rin","sad","…変数を一つだけ、忘れていました。雲です"),
  N("リンは紙をたたみ、石段に腰を下ろして、眼鏡を外して拭いた。もう何も待っていなかった"),
  N("そのとき、雲が動いた。光の柱がまるごと、リンの座っている場所に落ちてくる。空気中のほこりが、彼女のまわりで金色に変わった"),
  G5("rin","flustered","…よく見えません。眼鏡が手の中なので …きれいですか"),
  N("とてもきれいだ、とマネージャーが答えた。リンは振り向いて、マネージャーが光を見ていないことに気づいた"),
  G5("rin","flustered","…その答え、記入する欄がありません"),
  Q(["彼女の手から眼鏡を取って、かけてあげる",N("リンは二回まばたきした。世界がはっきり見えて、あなたの顔も見えた。計算より、近い"),G5("rin","flustered","…十二センチ、近すぎます。下がらないでくださいね")],["「じゃあ、空欄のままで」",G5("rin","happy","空けておきます。…このページ、もう角を折ってあります")])]},
 g4_rin_sr:{c:"rin",r:"SR",zone:"central",t:"三そうにぶつかった舟",bg:"amphawa",at:1,steps:[
  N("昼前の水上マーケット。リンは櫂を手に舟に乗りこんだ。頭の中には浮力の公式。自信は九十八パーセント"),
  G5("rin","happy","左を二回こげば、舟は右に十五度曲がります"),
  N("舟は右に十五度曲がり、揚げバナナの舟にまっすぐ突っこんだ。ごつん"),
  {n:"npc",who:"揚げバナナ屋のおばさん",t:"いいのいいの！一袋買ってくれたら、おあいこよ"},
  N("十分後、コーヒーの舟と花の舟にもぶつかっていた。リンの舟には、揚げバナナとアイスコーヒーとマリーゴールドの束"),
  G5("rin","flustered","…新しいデータです。全部の舟にぶつかれば、栄養バランスのいい朝食がそろいます")]},
 g4_rin_r:{c:"rin",r:"R",zone:"central",t:"お土産リスト十五行目",bg:"market",at:0,steps:[
  N("リンは印刷してきた表のとおりにお土産を買った。十四行、十四人。予算は一バーツも狂わない"),
  G5("rin","happy","カティに干しバナナ、マリに石けん、クルー・デーンに軟膏を二つ。これで全部です"),
  G5("mali","happy","リンさんの分は？～"),
  G5("rin","flustered","…自分は、表に入れていませんでした"),
  N("その夜、表には十五行目が増えていた。マネージャーの手書きだ。隣に、新しい緑のペンが置いてある")]},
 g4_cb_ssr:{rev:1,c:"chaba",r:"SSR",zone:"south",t:"ババの衣装とドライバー",q:"…この服、また着てもいい。直すものがあるなら",bg:"night_south",at:5,steps:[
  N("プーケットの旧市街。ババの衣装のレンタル店が、首を横に振る暇もなくチャバーを引っぱりこんだ"),
  N("十分後、薄緑のレースの上着に花柄のバティック、金のブローチを三つつけて出てきた。注射を待つ人のような顔だった"),
  G5("chaba","flustered","…歩きにくい"),
  N("古い建物の前。木の窓の扉が片側だけでぶら下がり、風にきいきい鳴っている。チャバーは足を止めた"),
  N("マネージャーが何か言う前に、小さなビーズのバッグからドライバーが出てきた"),
  N("ベンチの上に立ち、赤い提灯の下で蝶番を締める。船の工場にいるみたいに真剣で、レースには染みひとつない"),
  N("家の人が窓を開けて、ばったり顔を合わせた。二人ともびっくりして、それから窓は、二十年ぶりに音もなく閉まった"),
  G5("chaba","happy","…直した"),
  G5("chaba","flustered","この服… また着てほしいなら。何か、壊しておいて"),
  Q(["近くに壊せそうなものを探す",N("店先のパラソルが、ぽきっと折れた。誰の仕業かは、わからない"),G5("chaba","flustered","…明日。また着る")],["「ただ着ればいい。何も壊れなくても」",G5("chaba","flustered","…直すもの、ない。手は、何すればいい"),N("あなたは手を差し出した。彼女は長いこと見つめて、それからドライバーを鞄にしまった")])]},
 g4_cb_sr:{c:"chaba",r:"SR",zone:"south",t:"小鳥たちのリング",bg:"market_morning",at:4,steps:[
  N("朝六時、小鳥の鳴き合わせ会場。百以上の鳥かごが並んでぶら下がり、百人以上の観客は静まり返っている。審判がいて、ラウンドがあって、ゴングもある"),
  G5("chaba","happy","…ムエタイみたい。でも、こっちのほうがいい"),
  N("どこがいいのか、とマネージャーが聞いた"),
  G5("chaba","happy","誰も、何も聞いてこない"),
  N("隣のおじさんがお茶を一杯差し出した。チャバーは受け取ってうなずく。おじさんもうなずく。二人はそのまま、四ラウンド目が終わるまで座っていた"),
  {n:"npc",who:"鳥の飼い主のおじさん",t:"この子は話し上手だねえ。楽しかったよ"},
  G5("chaba","flustered","…新しい、友だち")]},
 g4_cb_r:{c:"chaba",r:"R",zone:"south",t:"ヘアピン一本",bg:"gas_station",at:0,steps:[
  N("夜十時、人気のないガソリンスタンドで車が止まった。みんなが顔を見合わせる。便乗していたチャバーは、もうボンネットを開けていた"),
  G5("chaba","pout","…ヘアピン"),
  N("マリはヘアピンを、ファーは懐中電灯を、クルー・デーンは誰も頼んでいない助言を差し出した"),
  N("三分後、エンジンがかかった。チャバーはボンネットを閉めて、ヘアピンを返した"),
  G5("mali","happy","チャバーさん、すごい～…ヘアピン、真っ黒です"),
  G5("chaba","flustered","…新しいの、買う。花の柄。だよね")]},
 g4_mali_ssr:{rev:1,c:"mali",r:"SSR",zone:"south",t:"ひとりでに流れた筏",q:"助けが早く来すぎたら、マリ、ちょっと残念です～",bg:"reservoir",at:5,steps:[
  N("夜明け前のチアオラーン湖。霧が濃く、石灰岩の峰しか見えない。白いブラウスに青いバティックのマリが、筏の宿の扉をたたいて、日の出を見ようと誘った"),
  G5("mali","happy","この小さい筏にしましょう～静かだし、誰にも見られません"),
  N("楽しくおしゃべりして十五分。隣にあったはずの大きな筏が、どんどん小さくなっていく"),
  G5("mali","flustered","マネージャー… マリ、ちゃんと縄を結んだんですよ… こっちの筏の椅子に。桟橋じゃなくて"),
  N("櫂もない。電波もない。あるのは、マリが一人で食べようと隠していたカスタードもち米が一包みだけ"),
  N("そして霧が晴れた。岩山の間から最初の光が、湖いっぱいに広がる。水に足をひたしたマリが振り向いて、目がなくなるほど笑った"),
  G5("mali","happy","助けが早く来すぎたら、ちょっと残念かもです～"),
  N("二十分後、クルー・デーンが舟をこいで迎えに来た。すごい顔だったが、叱る前にもち米を一口くれと言った"),
  G5("mali","flustered","…縄のことは、一回だけのまちがいです。ほんとに一回だけですからね～"),
  Q(["「本当に一回だけ？」",G5("mali","flustered","…二回です。一回目はほどけなくて、結び直しました")],["最後のもち米を分けてあげる",N("ちょうどクルー・デーンが振り向いた。その一口は、助からなかった"),G5("mali","surprised","クルー～！それ、マリのひとくちです！")])]},
 g4_mali_sr:{c:"mali",r:"SR",zone:"south",t:"空飛ぶロティ",bg:"night_south",at:1,steps:[
  N("ハートヤイのホテル前のロティ屋台。店主がたたく生地は、明かりが透けるほど薄い。マリが十分も目を丸くして見ていたら、生地をひとつ渡してくれた"),
  G5("mali","happy","回して、放すんですよね～かんたんです"),
  N("一枚目は薄い。二枚目はもっと薄い。三枚目は手から離れ、屋台を飛びこえて、たまごを注文していたクルー・デーンの頭にかぶさった"),
  {n:"coach",t:"…誰だ、電気を消したのは"},
  N("並んでいた人たちが、こらえきれずに吹き出した。店主は、三十年やってきて、こんなに遠くまで飛ばした人は初めてだと言った"),
  G5("mali","flustered","ごめんなさい、先生！…それ、まだ食べられますか。もったいなくて～")]},
 g4_mali_r:{c:"mali",r:"R",zone:"south",t:"持ち主のいる貝がら",bg:"samila",at:0,steps:[
  N("マリは浜辺で、手のひらいっぱいに貝がらを拾った。いちばんきれいなのを選んで、マネージャーに差し出す"),
  G5("mali","happy","これ、あげます～この浜でいちばんきれいな模様です"),
  N("貝がらから足が六本出て、手のひらの上を歩いて逃げだした"),
  G5("mali","flustered","あっ！住んでる人がいました！ごめんなさい、ノックしませんでした！"),
  N("マリは走って元の場所にぴったり戻し、無事に海へ入っていくまで、座って見守っていた")]},
 g4_fah_ssr:{rev:1,c:"fah",r:"SSR",t:"車の屋根の虎たち",q:"ここはあんたが描いて …何でもいいけど、ファーの虎の隣にいなきゃだめ！",bg:"river_night",at:5,steps:[
  N("夜中の一時。みんなが寝静まったころ、車の屋根でごそごそ音がする。上ってみると、絵の具箱と懐中電灯を横に、ファーが寝ころんでいた"),
  G5("fah","flustered","あんた！…静かにして！上ってきたなら、寝ころんで！"),
  N("鉄の屋根に、小さな虎が並んで描いてある。傘をさす虎、ソムタムを食べる虎、舟に乗る虎。県ごとに一匹。残りはまだ空白だ"),
  G5("fah","flustered","試合した場所で、一匹ずつ描いてるの …誰も見てないよ。車の屋根なんて、誰も上ってこないし"),
  G5("fah","happy","今、あんたが見ちゃった！誰にも言わないでよ！とくに先生には。塗装代を取られるから！"),
  N("満天の星。ファーは隣に寝ころんで笑っている。銀色の髪がひと房、黄色い絵の具に染まっていた"),
  N("ファーは筆を差し出して、次の空白を指さした"),
  G5("fah","flustered","ここはあんたが描いて …何でもいいけど、ファーの虎の隣にいなきゃだめ！"),
  Q(["もう一匹、虎を描く",G5("fah","happy","これ犬？虎？！ …まあいっか。笑ってるから、合格")],["弁当を持って座る自分を描く",G5("fah","flustered","じゃあなんで弁当が二つあるの …あ、そっか"),N("ファーは二つ目の弁当箱に黄色を塗って、卵焼きだと言った")])]},
 g4_fah_sr:{c:"fah",r:"SR",t:"虎柄ナビゲーター",bg:"mountain",at:2,steps:[
  N("電波が入らない。ファーは紙の地図をつかんで助手席に座り、ナビゲーターを名乗った"),
  G5("fah","happy","左！次も左！それから… あれ、地図が逆さま！"),
  N("二時間後、道は崖の先で終わった。会場はない。あるのは雲海と、昇ってくる太陽だけ"),
  N("しばらく、誰も何も言わなかった。クルー・デーンもエンジンを切って、降りて眺めた"),
  {n:"coach",t:"…写真を撮っとけ。説教は会場に着いてから、まとめてやる"},
  G5("fah","happy","わざと連れてきたの！…半分は！もう半分は本当に迷った！")]},
 g4_fah_r:{c:"fah",r:"R",t:"お土産Tシャツ七枚重ね",bg:"market",at:0,steps:[
  N("ファーは行く先々でお土産のTシャツを買う。柄は全部同じ。違うのは県の名前だけ"),
  G5("fah","happy","全然ちがうでしょ！これは字が赤いの！これはもっと赤い！"),
  N("帰る日、鞄が閉まらない。ファーはTシャツを七枚重ね着して、着ぐるみみたいに歩いた"),
  G5("ploy","happy","…いちばん下のは、何て書いてあるの"),
  G5("fah","flustered","…忘れた！それに脱げない！あんた！袖を引っぱって！")]},
 g4_coach_r:{c:"coach",r:"R",t:"クルー・デーンは車酔いではない",face:"coach_face",bg:"gas_station",at:0,steps:[
  N("百二十七個目のカーブ。クルー・デーンは背筋を伸ばし、目を閉じて手を合わせている。もう三十分、何も言わない"),
  G5("mali","happy","先生、瞑想ですか～落ち着いてますね"),
  {n:"coach",t:"…おう …揺らす …な"},
  G5("rin","happy","脈拍百十二、顔色は薄緑です。これは瞑想ではありません"),
  N("車が止まる。クルー・デーンは堂々と茂みの裏へ歩いていき、生まれ変わった顔で戻ってきた"),
  {n:"coach",t:"土地の神様に手を合わせてきたんだ …笑ったやつは、明日十周だ！"}]},
 g4_p_chiangrai:{c:"prov",r:"N",zone:"north",t:"白い布、十二枚",pv:"chiangrai",who:RG_OPP.chiangrai,face:"rgc_chiangrai",ci:"rgc_chiangrai",bg:"rgring_chiangrai",at:0,steps:[
  N("チェンラーイから小包が届いた。きちんとたたんだ白い布が十二枚。『月に一枚』と書いた紙が入っている"),
  {n:"npc",who:RG_OPP.chiangrai,t:"そちらのリング、ほこりがすごいです。私、三晩も眠れてません"},
  {n:"coach",t:"…うちのリングは、きれいなほうだと思ってたんだがな"}]},
 g4_p_nan:{c:"prov",r:"N",zone:"north",t:"誰にも聞こえない電話",pv:"nan",who:RG_OPP.nan,face:"rgc_nan",ci:"rgc_nan",bg:"rgring_nan",at:0,steps:[
  N("ナムプンからジムに電話があった。四分間話したが、何を言っているのか誰にも聞こえなかった"),
  {n:"npc",who:RG_OPP.nan,t:"（ひそひそ）…です …ですよね"},
  N("四十人の漕ぎ手が電話口で叫んだ。「お誕生日おめでとう、だって！」その日は、誰の誕生日でもなかった")]},
 g4_p_uttaradit:{c:"prov",r:"N",zone:"north",t:"一日に二度正しい時計",pv:"uttaradit",who:RG_OPP.uttaradit,face:"rgc_uttaradit",ci:"rgc_uttaradit",bg:"rgring_uttaradit",at:0,steps:[
  N("トーンディーから掛け時計が届いた。針は折れて一本だけ。三時ちょうどで止まっている"),
  {n:"npc",who:RG_OPP.uttaradit,t:"一日に二回は合うんですよ。折れてなくても、一度も合わないものだってありますから"},
  G5("rin","happy","…この理屈、欠陥が見つかりません。掛けましょう")]},
 g4_p_lampang:{c:"prov",r:"N",zone:"north",t:"馬の駐車場",pv:"lampang",who:RG_OPP.lampang,face:"rgc_lampang",ci:"rgc_lampang",bg:"rgring_lampang",at:0,steps:[
  N("マーレックは土曜日に遊びに来る約束だった。着いたのは月曜日"),
  {n:"npc",who:RG_OPP.lampang,t:"途中で、この子がバナナ畑を見つけちゃったんです"},
  {n:"coach",t:"そこに停めて… おい！それはワシが植えたばかりの木だ！"}]},
 g4_p_udon:{c:"prov",r:"N",zone:"isan",t:"元気な四分間",pv:"udon",who:RG_OPP.udon,face:"rgc_udon",ci:"rgc_udon",bg:"rgring_udon",at:0,steps:[
  N("朝五時、ジムの電話が鳴った。相手はぱっちり目が覚めていて、とても元気だ"),
  {n:"npc",who:RG_OPP.udon,t:"もう起きた？あたし、もう十キロ走ったよ！今から試合しない？"},
  N("カティが答える前に、どさっと音がして、いびきが聞こえてきた。五時四分のことだった")]},
 g4_p_khonkaen:{c:"prov",r:"N",zone:"isan",t:"消えたジャージ",pv:"khonkaen",who:RG_OPP.khonkaen,face:"rgc_khonkaen",ci:"rgc_khonkaen",bg:"rgring_khonkaen",at:0,steps:[
  N("コーンケンからクルー・デーンに箱が届いた。中身は先月なくなった古いジャージのズボン。腰まわりがぴったりに直してある"),
  {n:"npc",who:RG_OPP.khonkaen,t:"三インチもゆるかったから。見てられなくて、持って帰って直したの"},
  {n:"coach",t:"ゆるいのは、飯を食った後に楽だからだ！"}]},
 g4_p_buriram:{c:"prov",r:"N",zone:"isan",t:"持ち運べる雷",pv:"buriram",who:RG_OPP.buriram,face:"rgc_buriram",ci:"rgc_buriram",bg:"rgring_buriram",at:0,steps:[
  N("サイファーが予告なしに遊びに来た。でも全員が気づいた。路地の入口から雷の音がしたからだ"),
  {n:"npc",who:RG_OPP.buriram,t:"おじさんが、トタン板をバイクの後ろにつけてくれたの！どこへ行っても音が出るよ！"},
  N("ついてきた警察官は、違反切符の本を長いことめくって、あきらめた。該当する項目がなかった")]},
 g4_p_ubon:{c:"prov",r:"N",zone:"isan",t:"入力中",pv:"ubon",who:RG_OPP.ubon,face:"rgc_ubon",ci:"rgc_ubon",bg:"rgring_ubon",at:0,steps:[
  N("ティエントーンからメッセージが来るらしい。画面には月曜日からずっと『入力中…』と出ている"),
  N("木曜の夕方、ついにメッセージが届いた"),
  {n:"npc",who:RG_OPP.ubon,t:"ごはん…"},
  G5("fah","angry","ごはんが何！？ファーは四日も待ってたんだからね！！")]},
 g4_p_lopburi:{c:"prov",r:"N",zone:"central",t:"猿からの手紙",pv:"lopburi",who:RG_OPP.lopburi,face:"rgc_lopburi",ci:"rgc_lopburi",bg:"rgring_lopburi",at:0,steps:[
  N("ロッブリーから封筒が届いた。手紙はない。入っていたのはバナナの皮と、二週間前になくなったジムのトイレの鍵"),
  {n:"npc",who:RG_OPP.lopburi,t:"あの猿、うちの子じゃないよ …でも、ごめんって言ってた"},
  G5("ploy","pout","…あの猿、いつうちに来たの")]},
 g4_p_suphan:{c:"prov",r:"N",zone:"central",t:"教本の七十一ページ",pv:"suphan",who:RG_OPP.suphan,face:"rgc_suphan",ci:"rgc_suphan",bg:"rgring_suphan",at:0,steps:[
  N("スパンブリーから分厚い教本が届いた。しおりは七十一ページ。そこにはシリチャイジムの全員が描かれていた"),
  {n:"npc",who:RG_OPP.suphan,t:"新しい技ですよ。その名も『シリチャイ、車に乗り遅れる』。この目で見ましたからね"},
  G5("kati","flustered","…私、本当に靴を片方だけ持ってます")]},
 g4_p_phetchaburi:{c:"prov",r:"N",zone:"central",t:"甘くない（本当に）",pv:"phetchaburi",who:RG_OPP.phetchaburi,face:"rgc_phetchaburi",ci:"rgc_phetchaburi",bg:"rgring_phetchaburi",at:0,steps:[
  N("モーケーンからお菓子が十皿届いた。ラベルが一枚ずつ違う。『甘さひかえめ』『もっとひかえめ』、最後は『甘くない』"),
  {n:"npc",who:RG_OPP.phetchaburi,t:"最後のお皿は、お砂糖を入れてませんよ …ちょっとだけ …まあ、半キロほど"},
  {n:"coach",t:"ワシは太ってない！…もう一皿くれ"}]},
 g4_p_chanthaburi:{c:"prov",r:"N",zone:"central",t:"使う前にたたく",pv:"chanthaburi",who:RG_OPP.chanthaburi,face:"rgc_chanthaburi",ci:"rgc_chanthaburi",bg:"rgring_chanthaburi",at:0,steps:[
  N("マンクットが遊びに来た。扉を三回たたき、開ける前に耳を傾けた"),
  {n:"npc",who:RG_OPP.chanthaburi,t:"音が空っぽですね。中をシロアリに食べられてます。あと二か月ってところでしょう"},
  N("二か月後、クルー・デーンが寄りかかった瞬間に扉が外れた。それ以来、ジムの全員が、何でもたたいてから使っている")]},
 g4_p_chumphon:{c:"prov",r:"N",zone:"south",t:"軽くなった冷蔵庫",pv:"chumphon",who:RG_OPP.chumphon,face:"rgc_chumphon",ci:"rgc_chumphon",bg:"rgring_chumphon",at:0,steps:[
  N("ナーンヌアンが一晩泊まった。朝、ジムの冷蔵庫に残っていたのは氷と、干しイカの大袋だけ"),
  {n:"npc",who:RG_OPP.chumphon,t:"盗んだんじゃないよ、交換したの。おいしかった！"},
  G5("rin","happy","計算しました… イカのほうが高いので、うちの黒字です")]},
 g4_p_surat:{c:"prov",r:"N",zone:"south",t:"二枚目のバスタオル",pv:"surat",who:RG_OPP.surat,face:"rgc_surat",ci:"rgc_surat",bg:"rgring_surat",at:0,steps:[
  N("ナーンロムからバスタオルが一枚届いた。手紙はない。マリがくるまってみたら、午後じゅう出てこなくなった"),
  G5("mali","flustered","…あったかいです …わかりました"),
  {n:"npc",who:RG_OPP.surat,t:"（電話で）…でしょう"}]},
 g4_p_nakhonsi:{c:"prov",r:"N",zone:"south",t:"影絵人形が電話に出る",pv:"nakhonsi",who:RG_OPP.nakhonsi,face:"rgc_nakhonsi",ci:"rgc_nakhonsi",bg:"rgring_nakhonsi",at:0,steps:[
  N("ナコーンのタルンに電話した。出たのはタルンではなかった"),
  {n:"npc",who:RG_OPP.nakhonsi,t:"「どこのジムだ！ああ、腹の出たマネージャーのとこか！」…すみません、この子が先に出ちゃって。本当にすみません"},
  N("マネージャーは電話を切ると、ジムのまわりを三周走った。理由は誰にも言わなかった")]},
 g4_p_songkhla:{c:"prov",r:"N",zone:"south",t:"ついてくる行列",pv:"songkhla",who:RG_OPP.songkhla,face:"rgc_songkhla",ci:"rgc_songkhla",bg:"rgring_songkhla",at:0,steps:[
  N("サミラーがジムに遊びに来た。練習リングで髪をとかして十分、門の前には三十二人の行列ができていた"),
  {n:"npc",who:RG_OPP.songkhla,t:"呼んだわけじゃないんですよ。どこへ行っても、列のほうから来るんです"},
  {n:"coach",t:"一人二十バーツだ！…今の、声に出てたか"}]}};
for(const k in D){const C=D[k],m=/^g4_([a-z]+)_(ssr|sr)$/.exec(k);CARDS[k]=Object.assign({rg:1,g4:1,need:()=>false,hint:HINT[C.zone]||"四地方ガチャ"},C);
  if(m&&G4_READY.includes(k)){const f=m[2]+"_g4_"+m[1];CARD_ART[k]=m[2]==="ssr"?{f,f2:f+"_2",at:C.at}:{f,at:C.at};}}}
/* ---------- the machine ---------- */
/* regions won stay won: the list is kept on the save, so a new edition (cups start over) never empties the machine */
function g4Zones(G){if(!G)return [];const S=G.g4=G.g4||{z:[],pity:0,n:0};for(const r of (G.region&&G.region.cups)||[])if(!S.z.includes(r))S.z.push(r);return S.z;}
const g4On=G=>g4Zones(G).length>0;
const g4Pool=G=>{const Z=g4Zones(G);return Object.keys(CARDS).filter(k=>{const C=CARDS[k];return C.g4&&(!C.zone||Z.includes(C.zone));});};
function g4Track(G,id,isNew){try{if(typeof track==="function")track("gacha_pull",{box:"four",rarity:CARDS[id].r,card:id,is_new:isNew,spent:GACHA_COST,dust_left:G.dust||0,cards_owned:Object.keys(G.cards||{}).length});}catch(e){}}
function g4Pull(G){if(!g4On(G)||(G.dust||0)<GACHA_COST)return null;const S=G.g4;G.dust-=GACHA_COST;S.pity=(S.pity||0)+1;S.n=(S.n||0)+1;G.cards=G.cards||{};
  const pool=g4Pool(G),by=r=>pool.filter(k=>CARDS[k].r===r),x=srand(G,(S.pity*149+S.n*11)|0),pity=S.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("four",x);if(r==="SSR")S.pity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}const id=L[Math.floor(srand(G,S.n*103+9)*L.length)];
  const o=G.cards[id];if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};g4Track(G,id,true);return {id,isNew:true};}
  g4Track(G,id,false);o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;return {id,spare:o.spare,canUp:(o.lv||1)<3};}
/* v1.91.628 (Man, 1 Jan: "it should pop up when the box opens"): once per save, on the quiet camp page after the first regional title — three cards, one line, one button.
   A camp that has already drawn from it knows; the demo and the trial never see it */
function g4NewHTML(){const Z=g4Zones(G)[0],W={SSR:0,SR:1},L=Object.keys(CARDS).filter(k=>CARDS[k].g4&&CARDS[k].zone===Z&&W[CARDS[k].r]!=null&&CARD_ART[k]).sort((a,b)=>W[CARDS[a].r]-W[CARDS[b].r]).slice(0,3),n=g4Pool(G).length;
  return `<div class="g4new"><div class="g4new-c">${L.map((k,i)=>`<i style="--i:${i-1};background-image:url(${ASSET}${CARD_ART[k].f}.webp)"></i>`).join("")}</div><h2>四地方ガチャが開きました！</h2><p>新しいカード ${n}枚が待っています</p><div class="g4new-b"><button class="btn primary" data-act="g4newgo">ガチャへ ▸</button><button class="btn" data-act="closeModal">また今度ね</button></div></div>`;}
function g4Tick(){if(typeof popQuiet!=="function"||!popQuiet()||!g4On(G)||G.g4.told)return;G.g4.told=1;try{save();}catch(e){}if(G.g4.n)return;UI.modal={type:"g4new"};render();try{AU.sfx&&AU.sfx("level");}catch(e){}try{if(typeof track==="function")track("box_open_popup",{box:"four",dust:G.dust||0});}catch(e){}}
if(typeof XMODAL!=="undefined")XMODAL.g4new=()=>({body:g4NewHTML(),foot:false});
if(typeof ACT!=="undefined")ACT.g4newgo=()=>{UI.modal=null;ACT.gopen({v:"four"});};
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{g4Tick();}catch(e){}},1500);
/* found it by herself in the album: no popup after that */
if(typeof ACT!=="undefined"&&ACT.gopen&&!ACT._g4n){ACT._g4n=1;const o=ACT.gopen;ACT.gopen=function(d){if(d&&d.v==="four"&&typeof G!=="undefined"&&G&&g4On(G))G.g4.told=1;return o.apply(this,arguments);};}
/* a cup just won: one quiet line, no letter */
if(typeof REGION!=="undefined"&&REGION.seriesResult){const o=REGION.seriesResult;REGION.seriesResult=function(G,r,p){const n=g4Zones(G).length,v=o.apply(this,arguments);
  try{const m=g4Zones(G).length;if(m>n){G.log=G.log||[];G.log.push(n?"四地方ガチャに新しいカードが10枚入りました":"四地方ガチャが開きました。カードアルバムから見られます");}}catch(e){}return v;};}
