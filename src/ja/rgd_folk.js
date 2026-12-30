/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      First to three. No new menu, stat or currency. Once won, it is done.
   3) four more chats for each regional champion.
   First edition only for the champions' lines (later editions have other names). Ships with region.js. */
const rfN=(t,x)=>Object.assign({n:"nar",t},x||{}),rfS=(id,f,t)=>({n:id,f,l:"casual",t});
/* e: entrance · r: second try · w: she lost (result card) · l: she won (result card) · aw/al: after the bout. "@" = she speaks, otherwise narrator */
const RF_CH={
 chiangrai:{e:["ケーオカーンが白い布を持ってリングに上がり、自分のコーナーの床にひざまずいて、ぴかぴかになるまで磨いた。審判は三分も待たされた","@まずはリングをきれいにしないと… そこも、ちょっと足を上げてください","審判は素直に足を上げて、拭かせてあげた"],
  r:["@また来たんですね。前の靴跡、消すのに二日もかかりましたよ"],
  w:["負けちゃいました… でも、床はまだぴかぴかです","私のヒジは清潔ですけど、あなたのパンチもきれいでしたね"],l:["汗、拭いてあげますね… 床の、ですけど","リングに上がる前に、靴を脱いでくれてありがとうございます"],
  aw:["ケーオカーンは、あの白い布を差し出した。シリチャイジムの靴跡が、ひとつ残っている","@この跡は洗いません。来年、どこに立てばいいかの目印にします"],al:["@また来てくださいね。リングを磨いて待ってます"]},
 nan:{e:["ナムプンが、セコンドを四十人連れてきた。全員、同じ舟の漕ぎ手だ。赤コーナーは、ロープが張りつめるほどぎゅうぎゅう詰めだった","ナムプンの声が小さすぎて、審判は耳を近づけないと聞こえない。それから振り返って言った。「靴がすてき、だそうです」"],
  r:["ナムプンがまた何かささやいた。審判が訳す。「会いたかった、だそうです」"],
  w:["（ひそひそ）すごく強いですね… ","（ひそひそ）漕ぎ手四十人、みんな泣いちゃいました"],l:["（ひそひそ）ごめんなさい、痛くないですか","（ひそひそ）えい… さ… えい"],
  aw:["ナムプンは勝者の耳元に長いことささやいてから、四十人の漕ぎ手のところへ戻っていった","帰りの車でみんなが何を言われたのか尋ねた。答えは「何も聞こえなかった。でも、うなずいておいた」"],al:["四十人の漕ぎ手が、敗者に拍手を送った。舟を漕ぐときのように、ぴったり同じリズムで"]},
 uttaradit:{e:["トーンディーが、つるの折れた眼鏡をかけ、柄の折れた傘を持ってリングに上がった。コーナーでは、画面の割れたスマホが動画を撮っている","@折れた物でも、まだ使えます。折れ刀のピチャイ将軍だって、勝ったんですから","そして彼女はカメラに向かって大きく笑った。光を反射するほど白い歯で"],
  r:["トーンディーが、脚の三本しかないコーナー椅子を持って戻ってきた。彼女は、びくともせずに座ってみせた"],
  w:["心はまだ折れてません！ …折れたのは椅子の脚だけです","負けても笑えます。歯は全部残ってますから"],l:["折れた刀は、片方だけで十分です","勝ちました！先に写真を撮らせてください。画面は割れてますけど、写りますよ"],
  aw:["@知ってます？将軍も昔、私と同じトーンディーって名前だったんですよ。ほかの人みたいにキンマを噛まなかったから、白い歯のトーンディーって呼ばれてたんです","@だから私、歯を一日五回磨いてます"],al:["@負けは持ち帰って直します。壊れた物は、何だって直せますから"]},
 lampang:{e:["試合の時間なのに、マーレックが来ない。アナウンサーが言った。馬車が草売りの店の前で止まり、馬が動こうとしないらしい","十分後、馬がリングのそばまで入ってきた。マーレックは馬の背から、そのままリングに飛び乗った","@すみません、お腹がすいてたみたいで …馬がですよ。私じゃなくて"],
  r:["今回、マーレックは時間どおりに来た。草を多めに買っておいたからだ"],
  w:["馬まであなたにうなずいてますから、負けてもいいです","蹴ったあと、いつもよろけちゃうんです。馬もそうなんですよ"],l:["馬がうれしくて、花輪を食べちゃいました","この蹴り方、馬に教わったんです"],
  aw:["馬が寄ってきてベルトの匂いを嗅ぎ、勝者の花輪を半分食べてしまった","@この子、あなたのこと好きみたいです。いつもは私の花輪しか食べないのに"],al:["馬は敗者の肩に、長いこと頭を預けていた。誰も動けなかった"]},
 udon:{e:["ブアデーンがあくびをしながらリングに上がる。セコンドがコーヒーを二杯持ってついてきた","@ごめんね、赤い蓮は朝に咲いて、十一時を過ぎたら閉じちゃうんだ… もう夜の八時だよ","コーヒーを二杯飲み干すと、目がぱっちり開いた"],
  r:["ブアデーンはコーヒーを四杯持ってきた。前回の倍、やる気がある"],
  w:["朝七時の試合だったら、負けなかったのになあ","もう負けたの… じゃあ、寝に行っていいよね"],l:["勝ったの？まだ夢だと思ってた","二杯目のコーヒーが、ちょうど効いてきたんだ"],
  aw:["朝起きると写真が届いていた。朝六時、赤い蓮の湖の真ん中で、舟に乗ったブアデーン。満面の笑みで、目がきらきらしている","「今度は朝に来てね、本物の赤い蓮を見せてあげる」"],al:["ブアデーンは手を振って、柱にぶつかった。もう体の半分は寝ていたからだ"]},
 khonkaen:{e:["マイケーオはリングに上がると、まっすぐ相手のところへ来て、巻き尺でムエタイパンツの腰まわりを測った","@このパンツ、裁断が曲がってるよ。試合が終わったら直してあげる","ゴングを待つあいだに、彼女は座って絣をあと二列くくった"],
  r:["@まだ前のパンツなの？マイケーオ、もう見てられないよ"],
  w:["負けてもいいけど、パンツのしわは許せない","絹糸は切れてもつなげるの。あとでまたつなぐから"],l:["こういう細かいヒザはね、目の詰まった織りって言うんだよ","ほら、パンツ直してあげる。戦ったら、面倒も見なきゃね"],
  aw:["帰る日の朝、部屋の扉の前に絣の絹のムエタイパンツが掛かっていた。腰にシリチャイジムの名前が刺しゅうしてある","きれいすぎて、誰も試合で履けなかった"],al:["マイケーオは、破れた縫い目を敗者のために縫い終えてから、ようやくリングを下りた"]},
 buriram:{e:["会場じゅうの明かりが消えた。大きな雷の音がして、気づくとサーイファーがリングの真ん中に立っていた","明かりがつくと、柱の後ろでおじさんが一人、トタン板を揺らしていた","@おじさん！ちゃんと隠れてって言ったでしょ！"],
  r:["また雷の音がした。今回は会場じゅうが、選手より先におじさんに拍手した"],
  w:["雷は同じところに二度落ちないんだよ… サーイファー、忘れてた","おじさん！負けたときの雷の音はいらないって！"],l:["ドーン！ …おじさん、一秒遅いよ","パンチだけじゃだめ。効果音もないと"],
  aw:["その夜、本当に雷が一つ鳴った。サーイファーは布を頭からかぶって、リングの横にしゃがみ込んでいた","@誰にも言わないでね… サーイファー、雷が怖いの"],al:["おじさんがトタンをうるさく鳴らしたことを謝りに来て、飴を一袋くれた"]},
 ubon:{e:["ティエントーンはとてもゆっくりリングに上がった。入場曲が二回終わるほどゆっくりと","@はじめ… まして… お会い… できて…","「うれしいです！」会場じゅうが続きを言ってあげた。ティエントーンはお礼にうなずいた …ゆっくりと"],
  r:["@また… 来…","「たんですね！」観客がすらすらと代わりに答えた"],
  w:["負け… ちゃい… ました…","きれい… です… （こちらのパンチのこと）"],l:["ゆっくり… でも… 届き… ます","ありが… （観客：とう！）"],
  aw:["ティエントーンが、小さな彫刻ろうそくを一本くれた。ライトで照らさないと見えないほど細かい模様だ","彫るのに長くかかったかと聞くと、会場の前で答え始めて、車に着くころ言い終わった。「…三… か月」"],al:["@また… 来て…","「ください！」会場じゅうが一斉に手を振った"]},
 lopburi:{e:["ジョートーンが、背中に猿を一匹くっつけてリングに上がった。誰の猿なのか、誰も知らない。ジョートーンも知らない","猿が審判の笛をひったくり、自分でラウンド開始を吹いた","@私の猿じゃないんだけど、判定は正確だよ"],
  r:["今回、審判は笛を首に二重に結んできた。猿はそれを見て、代わりに蝶ネクタイを取った"],
  w:["猿がそっちに満点の十点をつけてたよ。言い返せないね","こっちがだまされた！それ、私の技なのに"],l:["左のフェイント、右のフェイント、バナナがどこ行ったかもわかんない！","猿も拍手してるよ、ほら"],
  aw:["帰りの車で、マネージャーが車の鍵をなくした。ジョートーンはため息をついて、屋根の上の猿と話しに行った","鍵が返ってきた。ピーナッツ二袋と引き換えに"],al:["猿がバナナを半分、敗者のそばに置いて、静かに去っていった"]},
 suphan:{e:["メーマイが分厚い指南書をコーナーの柱に広げて、会場じゅうの観客に告げた","@私の最初のキックは、四十七ページにのってるの。本を持ってる人は、開いて見てね","本当に開いて見た観客が、三人いた"],
  r:["メーマイが指南書の二冊目を持ってきた。表紙には「改訂版」と書いてある"],
  w:["その技は、本にのってないの！ …先にメモさせて","最後のページに「負けたら礼をする」って書いてあるの。礼をしますね"],l:["九十二ページのとおりですね","勝ったから、イーセーオを一節歌わせてくださいね"],
  aw:["メーマイは勝者に、さっきの技をあと三回見せてほしいとお願いした。メモを取りながら、絵も描いている","@このページに、シリチャイジムの名前を書いておくわね。次の版が出たら、一冊送るから"],al:["メーマイは紙を一枚ちぎってくれた。負けた技の直し方が、最初から最後まで全部書いてある"]},
 phetchaburi:{e:["モーケーンが、カスタード菓子の皿を持ってリングに上がり、真っ先に審判のところへ行った","@先に食べませんか？本物のペッチャブリーの砂糖ですよ …わいろじゃないですよ。みんなで分けるだけです","審判は皿を長いこと見つめ、悲しそうに答えた。「糖尿病なんです」"],
  r:["モーケーンが新しい皿を持って戻ってきた。「甘さ控えめ」の札がついている。審判は涙ぐんだ"],
  w:["悲しくなんか、ないですよ… カスタード、食べます？","負けてもいいです。お菓子が全部なくなったから、勝ちってことで"],l:["ヒザ、お菓子の皿くらい重いでしょう？","勝ったからお菓子を配ります！ …審判さんは匂いだけですよ"],
  aw:["ペッチャブリーの人は、「ない」を最後につけて話す。ジムのみんなは一晩中まねをした。「食べる、ない」「眠い、ない」「負け、ない」","帰り道、クルー・デーンが、誰がお菓子を全部食べたのかと聞いた。全員が同時に答えた。「知ら、ない！」"],al:["@負けたら、糖分を足さないと。二皿持っていって"]},
 chanthaburi:{e:["マンクットがやって来て、相手のグローブを軽く叩き、耳を傾けた。果樹園でドリアンを選ぶみたいに","@うーん… 詰まった音ですね。まだ熟してません。あと二ラウンドくらいで食べごろです","彼女のコーナーには、リングの柱より高く果物の箱が積んであった"],
  r:["マンクットがもう一度グローブを叩き、驚いた顔をした。「もう熟してます！」"],
  w:["完熟ですね。私の叩き方が悪かったんです","皮は厚いはずなのに、中まで通っちゃうんですね"],l:["やっぱり、まだ熟してませんね。帰って追熟させてください","マンゴスチンの皮は、正しいところを押さえて割るんです。叩いちゃだめですよ"],
  aw:["マンクットは果物を三箱もくれた。ドリアンの一つに「木曜日、正午より前に食べること」と書いてある","木曜日の十二時半に食べた。最初から言うとおりにすればよかったと、全員が思った"],al:["@果物で打ち身は治りませんけど、おいしいですよ。一箱どうぞ"]},
 chumphon:{e:["マネージャーが焼きつくね団子を開けたとたん、口に入れる前に、手が一つさっと横切った。残ったのは串だけ","@ありがとうございます。すごくおいしい …あれ、まだもらってなかった？","ナーンヌアンは、つくねをもぐもぐしながら平気な顔でリングに上がっていった"],
  r:["今度はマネージャーがつくね団子を二本買った。ナーンヌアンは二本ともさらっていった"],
  w:["本当にさらいそこねちゃった… なぐさめに、つくねもらってもいい？","負けたら、お腹がすくんだよね"],l:["一回さらえば、判定も、つくねも、両方もらえるんだ","今日はいい風。気持ちよく飛べた"],
  aw:["ナーンヌアンが車まで見送りに来た。手には大きなするめの袋。つくね代のお返しだという","車が出てから、屋根に置いておいたもち米の袋がなくなっていることに気づいた"],al:["@一本もらっていくね …マネージャーさんのつくねだけど"]},
 surat:{e:["ナーンロムはバスタオルにくるまったままリングに上がった。見えるのは目だけ","アナウンサーが準備はいいですかと聞くと、バスタオルがうなずいた","@…はい"],
  r:["同じバスタオルがリングに上がってきた。今回は、少しだけ広く開いている"],
  w:["…お強いですね","…開いちゃいました（ガードのこと）"],l:["…閉じます","…ごめんなさい"],
  aw:["ナーンロムがバスタオルから少しずつ顔を出し、それから話し始めた","牡蠣の養殖場のこと、渡し船のこと、家の猫のこと。四十分間、止まらなかった。貝は一度開くと、なかなか閉じない"],al:["バスタオルから手が伸びて握手し、また引っ込んだ"]},
 nakhonsi:{e:["タルンは自分ではしゃべらない。あごの突き出た影絵人形を持ち上げて、代わりに話させる","@「三人がかりでも勝てやしねえよ、親分！」 …ごめんなさい。この子、口が悪くて。私はそんなこと思ってません","人形は審判まで罵り始めた。タルンは手を合わせて、一人ずつ謝って回った"],
  r:["@「また来たのか、負け犬ムエタイ！」 …ごめんなさい。本当に、ごめんなさい"],
  w:["「審判のえこひいきだ！」 …違います。判定は合ってます","「次は絶対仕返ししてやる！」 …もっと練習するってことです"],l:["「このパンチはおまけだ！」 …ごめんなさい。痛いですか？","「とっとと帰れ！」 …運転、気をつけてくださいね"],
  aw:["タルンが会場の裏に白い幕を張り、ただで影絵芝居を一幕見せてくれた。チェンマイのムエタイジムが、ナコーンの町に攻めてくる話だ","マネージャーの人形は、お腹がとても大きかった。みんなござから転げ落ちるほど笑い、マネージャーだけが笑わなかった"],al:["@「ざまあみろ！」 …ざまあみろじゃないです。すごく強かったです。この子の言うこと、聞かないでくださいね"]},
 songkhla:{e:["サミラーはリングの真ん中に横座りして、髪をとかしていた。照明がちょうど当たっている。観光客が十二人、写真を撮るために列を作った","@少し待ってくださいね。あと三人で列が終わりますから","審判も列に並んでいた。十三番目に"],
  r:["サミラーは新しいくしに替えた。写真の列は前より長くなっている"],
  w:["負けてもいいんです。でも、髪は乱れちゃだめ","今度の波は、強かったですね"],l:["髪、まだ乱れてません","ベルトを受け取る前に、髪をとかさせてくださいね"],
  aw:["@私の髪をなでると、またソンクラーに来られるんですよ …って、言われてます","ジムのみんなが黙って列に並び、髪をなでた。クルー・デーンまで"],al:["サミラーは敗者の髪を、つやが出るまでとかして、ホテルまで送ってくれた"]}};
const rfFirst=G=>rgEd(G)<=1;
const rfWho=(G,d)=>REGION.oppName(G,d);
const rfL=(G,d,L)=>(L||[]).map(t=>t[0]==="@"?{n:"npc",who:rfWho(G,d),t:t.slice(1)}:rfN(t));
const rfSt=G=>{const R=G.region;return R.folk=R.folk||{won:{},tried:{},n:{}};};
/* a province belt bout with its entrance and its after-scene */
function rfBout(b,T,cb){const G0=G,dest=b.region&&b.region.dest,C=RF_CH[dest];
  if(!C||!rfFirst(G0)||b.region.local||b.region.side||b.region.series){openFight(b,cb);return;}
  const S=rfSt(G0),n=S.n[dest]||0,bg=BGIMG["rgring_"+dest]?"rgring_"+dest:"ring";S.n[dest]=n+1;try{warm(`${ASSET}rgp_${dest}_sheet.webp`);}catch(e){}
  const after=()=>{const L=G.region&&G.region.lastRes,res=L&&L.bid===b.id?L.res:null;if(!res||res==="D"){cb();return;}
    const A=rfL(G,dest,res==="W"?C.aw:C.al);playScene(A,()=>{save();cb();},{bg,look:"casual",fig:{sheet:`rgp_${dest}_sheet.webp`,win:res!=="W"}});};
  playScene(rfL(G0,dest,n?C.r:C.e),()=>openFight(b,after),{bg,look:"fight",fig:{sheet:`rgp_${dest}_sheet.webp`}});}
/* what she says when the bout is over: in her speech bubble over the ring (v1.91.561; it used to be a row on the result card, which now has to fit one screen) */
if(typeof postBubble==="function"&&!window.__rfRes){window.__rfRes=1;const _p=postBubble;
  const wrap=function(){const t=_p.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return t;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);return U.rfSay;}catch(e){return t;}};
  postBubble=wrap;try{window.postBubble=wrap;}catch(e){}}

/* ---------- 2) four folk bouts ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"カートチュアック（縄巻きムエタイ）",ev:"ポーイのお祭り",
  ask:["バイブアが部屋の扉をノックした。手には大きな木綿の縄の束","baibua:happy:今夜、ポーイのお祭りがあるんです！昔の手縄ムエタイですよ。グローブの代わりに、手に縄を巻くんです …でも見世物なので、軽く打つだけ。本気じゃありませんから"],
  arr:["おじさんが座って、一周ずつゆっくりきつく縄を巻いてくれた。昔は一時間もかけて巻いたそうだ。見物人はご飯を二皿食べながら待てたという","baibua:happy:トーンディーさんが待ってますよ。左手の縄、相変わらず半分切れてます"],
  tip:"守れるのは二か所だけ。輪が閉じる前に、空いている金色の場所をタップしてね",hit:["当たり！縄がぱちんと鳴った","縄巻きのおじさんがうなずいた","バイブアが代わりに、トーンディーに謝っている"],miss:["空振り！縄が一周ほどけた","トーンディーが白い歯で笑った","おじさんがため息をついて、巻き直してくれた"],
  prize:"特大の豚皮スナック。腰の高さまである",
  win:{kati:"おじいちゃんが子どもの頃、こういう縄の巻き方を見せてくれたんです …最後の結び目、まだ覚えてますよ",mali:"マリの手、ミイラみたいです～！王者のミイラ！",rin:"縄を巻くのに二十三分、試合は二分。割に合います",ploy:"グローブがないと、一発ごとに考えてから打つことになる …こういうのもいいね",fah:"かっこいい！？写真撮った！？もう一回撮って！さっき目つぶってた！"},
  lose:{kati:"縄がほどけちゃいました… 片方、自分で巻いてみたんです。やってみたくて",mali:"負けちゃったのは、マリが豚皮スナックばっかり見てたからです～",rin:"縄がほどけません …はさみをください",ploy:"トーンディーは一生これをやってきたんだから。負けても恥ずかしくないよ",fah:"縄が滑ったの！ …言い訳じゃないんだからね！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"昔のムエタイ「虎の尾引き」",ev:"お寺の祭り",
  ask:["お寺の境内から、ケーンと太鼓の音がする。タプティムがマイクを持って現れた","tabtim:happy:今夜はお寺の祭りだよ！サコンナコーンの昔のムエタイがあるんだ。踊りながら、曲に合わせて打つの。虎の尾引きの技もあるよ …実況はあたし！"],
  arr:["選手二人が境内を回りながら踊った。ケーンに合わせて、三歩ずつゆっくりと。お年寄りたちも立ち上がり、列になって踊り出す","tabtim:happy:おおっと～！あちらのコーナーは、メコンの美女ティエントーン！踊りは亀みたいにゆっくりだけど、パンチは軽くないよ、みんな！"],
  tip:"太鼓に合わせて三歩タップ、四拍目で打つんだよ",tip2:"太鼓のバーに合わせてステップ！赤は虎のしっぽ、踏まないで。最後のマスでパンチ",hit:["おおっと～！まともに入った！最前列のおばあちゃんのキンマが飛んだ！","虎の尾引き、きれいすぎ！ケーンの人が音を外した！","踊りもきれい、パンチも当たる！村長がお嫁に来てくれって！"],miss:["おおっと～！空振り！空気が痛がってるよ、みんな！","一拍目のはずが、三拍目を踊ってる！","ティエントーンが動いた！ …動いてる …まだ動いてる …当たっちゃった！"],
  prize:"大きなかめのパラー。ふたは二重にぴったり",
  win:{kati:"踊りながら戦うの、ワイクルーより難しいです。でも楽しい！",mali:"マリ、踊れるようになりました～！さっきおばあちゃんに教わったんです。おばあちゃんのほうが、マリよりずっと上手でした",rin:"ケーンの拍は数えられました …足が勝手に動いたのは認めます。命令してません",ploy:"虎の尾引きは、低くして待つ …ヒザが少し文句を言ってたけど、やってよかった",fah:"ファー、踊れないから！ …さっきのは、きれいによろけただけ！"},
  lose:{kati:"タプティム先輩の実況ばっかり聞いてて… おかしくて、打てませんでした",mali:"ティエントーンさん、遅すぎて、マリ、待ってるうちに寝ちゃいました～",rin:"遅すぎて、計算が丸二秒ずれました",ploy:"落ち着いてるほうに負けた …当然だね",fah:"負けたのは、曲がよかったからだもん！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"ニッパヤシのムエタイ",ev:"縁日",blind:1,
  ask:["アリシアが、目隠しをおでこに巻いたまま部屋に入ってきた","alicia:happy:縁日にニッパヤシのムエタイがあるんです！二人とも目隠しをして、床に乾いたヤシの葉を敷きつめて、葉っぱの音で相手の場所を当てるんですって。チョンブリーのほうで大人気らしいですよ"],
  arr:["リングの床は乾いたヤシの葉だらけ。踏むたびにぱりっと鳴る。見物人がみんなで方向を教えてくれた。全員まちがっていた","alicia:happy:マンクットさんも目隠ししました …今、リングの柱を叩いてます。この柱は熟してるって"],
  tip:"目隠しで何も見えません。「カサッ」という音を聞いて、最後に鳴った側を打ってください",hit:["当たった！ …本当にマンクットさんに当たった","ぱりっ… ぱんっ！見物人が大歓声","すごく耳がいいですね！とアリシアが拍手した"],miss:["リングの柱を打った。柱は何も悪くない","審判に当たった。審判いわく、もう慣れたそうだ","マンクットとすれ違って、別々のコーナーへ行ってしまった"],
  prize:"大きなドリアン。「明日食べて」と書いてある",
  win:{kati:"目を閉じると、本当によく聞こえます。マネージャーの応援も聞こえました",mali:"マリ、審判さんに二回も抱きついちゃいました。相手だと思って～",rin:"ヤシの葉の一歩は、だいたい〇・五秒鳴ります …この競技、好きです",ploy:"見えないのもいいね。誰に見られてるか、気にしなくていいから",fah:"ファー、一発目から当てたもん！ …柱を打ったあとの一発目！"},
  lose:{kati:"リングの外まで歩いて行っちゃいました。つくね団子の屋台がありました",mali:"マリ、一ラウンドずっとマンクットさんに背中向けてたんですか～",rin:"リングの柱には、謝っておきました",ploy:"誰？リングのそばでお菓子食べてたの …ぱりぱりって、ずっとそこから聞こえてたよ",fah:"誰よ、左って言ったの！誰の左よ！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海のムエタイ",ev:"浜辺の祭り",sea:1,
  ask:["チャバーが部屋の前に黙って立っていた。手にはサラダ油の瓶","chaba:happy:…海のムエタイ。水の上の丸太に、またがる。先に落ちたら負け …この瓶、丸太に塗る。すべるように"],
  arr:["水の上に渡した丸太が一本。チャバーはとても丁寧に油を塗った。丁寧すぎるほどに","chaba:happy:…サミラーが向こう側。髪を守る帽子、三枚重ね"],
  tip:"…ボタンは一つ。光ったら押す。波が来たらしがみつく。サミラーが傾いたら殴る",tip2:"…赤と青は押す。黄色はフェイント、押しちゃダメ",hit:["サミラーが傾いた！でも、先に帽子を押さえた","丸太の下の魚が逃げていった","チャバーが一回うなずいた。とてもいい、という意味だ"],miss:["丸太がつるつるだ。誰が油を塗ったんだ …チャバーはよそを向いた","四十五度傾いた。まだ落ちない！","ちょうど波が来た。誰のせいでもない"],
  prize:"長さ二メートルのするめの束",
  win:{kati:"落ちませんでした！ …でも、丸太からどうやって降りるんですか。マネージャーさん、助けてください",mali:"サミラーさん、水に落ちても髪がきれいなままです～ずるい！",rin:"重心が低いので、バランスが取れました …小さいのにも利点がありますね",ploy:"脚で丸太を挟みすぎて、しびれちゃった …明日、誰か階段で支えてね",fah:"ファーは落ちない！ファーは落ち— （ざぶん）…ゴングのあとだから、数えない！"},
  lose:{kati:"お水、ちょうどいい温かさです …もう少しここにいてもいいですか",mali:"マリ、きれいに落ちましたよね～",rin:"ノートが濡れました。ポケットに入れたままだったのを忘れていました",ploy:"水に落ちたら、すっきりした …こういう遊び、久しぶりだな",fah:"魚がファーの足を噛んだ！ほんとだって！なんで誰も信じないの！"}}};
const rfT=(L)=>L.map(t=>{const m=/^([a-z]+):([a-z]+):([\s\S]+)$/.exec(t);return m?rfS(m[1],m[2],m[3]):rfN(t);});
function rfDue(G,T){const D=ROAD_DEST[T.dest],r=D&&D.r,X=RF_FOLK[r];if(!X||!rfFirst(G)||T.local||T.series||T.folkSeen||T.cupNight)return null;const S=rfSt(G);
  if(S.won[r]||S.tried[r]===T.abs)return null;const cid=RG_CID[r],R=G.region;if(R.joined&&R.joined[cid])return null;
  return rfBelts(G,r)>=2?{r,X}:null;}
const rfBelts=(G,r)=>Object.keys((G.region.belts||{})[r]||{}).length;
const rfRide=(G,T)=>{const P=T.party||null;return roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&(!P||P.includes(f.id))&&!(f.injury>=1));};
function rfRun(T,Q,done){const {r,X}=Q,S=rfSt(G);T.folkSeen=1;S.tried[r]=T.abs;const L=rfRide(G,T);if(!L.length){done();return;}rgTouch(G,X.cid);let pick=null;
  playScene([...rfT(X.ask),rfN(`${X.name} · 楽しい見世物試合。けがなし、戦績にも入らない · 誰を出す？`,{choice:[...L.slice(0,4).map(f=>({t:`派遣：${f.name}`,fx:()=>{pick=f.id;}})),{t:"今夜は休ませて",nk:1,then:[rfN("祭りの音楽が、夜遅くまで部屋にかすかに聞こえていた")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 勝ち！賞品は${X.prize}`:`${f.name} 負け。でも、勝ったほうより大きな拍手をもらった`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` ホテルまでみんなで笑いっぱなし · 士気 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* v1.91.573 (Man, 28 Dec: "the folk bouts, raise the pictures a little"): each region plays its own way now, on the full-height stage the other road games use. First to three, one calm tap at a time, nothing to mash
   north   corded hands: she can only cover two of three places, tap the open one
   isan    the old dance: three steps with the drum, then strike on the fourth beat
   central blindfolds on nipa leaves: tap the side that rustled last
   south   astride a greased log: hold left or right to stay up, punch when she leans */
/* 28 Dec, after playing all four (Man: "too short, make them longer and a little more fun" for the first three; the sea "confusing, make it easier"):
   first to five; from the third exchange a hit opens a second chance ("ซ้ำ!") that is pure bonus, and the corded hands come in sets of two and three;
   the sea has ONE key that lights up: a wave comes, hold on; she leans, punch. Nothing to balance. Points are kept as a score for replays */
/* v1.91.576 (Man, 28 Dec: "sea boxing doesn't read — shouldn't they be straddling it?"): the real thing is fought sitting astride a greased log. Nobody has a sitting sprite,
   so one is cut from the knee frame (thigh forward, shin hanging) without the leg she stands on; the punch and the win keep their own chest and arms on the same seat.
   h hem of the shorts · x middle of the seat · c top of the shorts · l/t where the raised leg starts · s left edge of its shin · p, w: [cut, dx, dy] of the punch and win frames */
const RF_SEAT={kati:{h:91,x:66,c:81,l:74,t:77,s:74,p:[87,5,-6],w:[82,-3.5,-1]},mali:{h:92,x:62,c:82,l:71,t:78,s:70,p:[88,2,-6],w:[83,-4.5,-1]},rin:{h:96,x:66,c:84,l:74,t:79,s:74,r:92,p:[90,1.5,-6],w:[88,-8,-4]},
 ploy:{h:93,x:66,c:83,l:75,t:75,s:75,p:[87,5,-4],w:[83,-3,0]},fah:{h:93,x:60,c:83,l:70,t:76,s:68,p:[87,-1.5,-4],w:[81,-7.5,2]},op:{h:92,x:59,c:79,l:71,t:73,s:68,p:[86,-4.5,-7],w:[82,-10.5,-3]}};
const RF_ROPE={kati:{10:[[67.5,74],[92.5,69.5]],11:[[68,65],[96,60]],12:[[69.5,66.5],[96,60]],13:[[68.5,74],[93.5,71]],30:[[68,75],[90,71]],31:[[75,75],[100.5,70.5]],32:[[111.5,66.5],[55,75.5]],33:[[64.5,75],[85,71]],52:[[33,43],[95.5,43]],53:[[99,38],[33,43]]},
 mali:{10:[[63.5,72],[86.5,70]],11:[[62,65.5],[89.5,61]],12:[[63.5,66],[88.5,61]],13:[[63.5,72.5],[86.5,71]],30:[[61.5,73],[85.5,71]],31:[[71.5,74],[97.5,69]],32:[[108,66],[54.5,75]],33:[[61,74],[85,71]],52:[[30,42.5],[91,40.5]],53:[[28.5,41],[95.5,38.5]]},
 rin:{10:[[70,77],[95.5,70.5]],11:[[68.5,73],[97.5,67.5]],12:[[70,75.5],[98,70.5]],13:[[71.5,73],[98,68.5]],30:[[74,78.5],[91.5,76.5]],31:[[74,77],[102.5,69.5]],32:[[113,67]],33:[[73,80],[92,76]],52:[[49,57],[101.5,57.5]],53:[[38.5,46],[102,44]]},
 ploy:{10:[[65,74.5],[92.5,68.5]],11:[[67.5,66.5],[95,61.5]],12:[[67.5,65.5],[94,59]],13:[[68.5,75.5],[93,69]],30:[[67.5,75.5],[90,72.5]],31:[[74.5,74.5],[99.5,70]],32:[[112,68]],33:[[65.5,76],[88,73.5]],52:[[30.5,42.5],[95.5,42.5]],53:[[99.5,38],[31.5,42.5]]},
 fah:{10:[[65,74.5],[89,69]],11:[[65.5,68.5],[92,62]],12:[[65,68],[92,62.5]],13:[[69,75],[91.5,69]],30:[[65,74.5],[87,73.5]],31:[[70,75],[96,67.5]],32:[[55.5,75],[105,63]],33:[[65.5,75.5],[86.5,71.5]],52:[[32.5,45],[95,43]],53:[[30.5,43.5],[96.5,37.5]]},
 op:{10:[[62,70],[90,71]],11:[[60,67],[90,64]],12:[[64,70],[90,67]],13:[[64,70],[91.5,68.5]],30:[[58,77],[83,76]],31:[[63,72],[97,68]],32:[[60,70],[106,64]],33:[[64,76],[89,75]],52:[[28.5,42],[96.5,46]],53:[[29.5,38],[101.5,39]]}};
Object.assign(FXN,{fktum:(D,t)=>{SV.tum(D,t,.3);SV.ting(D,t+.01,.06,1);},fkbig:(D,t)=>{SV.tum(D,t,.42);SV.ching(D,t,.12);},
 fkleaf:(D,t)=>{for(let i=0;i<5;i++)SV.n(D,t+i*.045,"bandpass",2600+i*260,1.6,.13-.015*i,.04);},fkcrisp:(D,t)=>{for(let i=0;i<3;i++)SV.n(D,t+i*.1,"highpass",5200,.7,.05,.03);},
 fkrope:(D,t)=>{SV.n(D,t,"bandpass",900,.9,.4,.07);SV.wood(D,t,.24,0);SV.tum(D,t+.02,.26);},fkcreak:(D,t)=>{SV.o(D,t,"sawtooth",150,.03,.03,.22,110);SV.wood(D,t+.1,.05,0);}});
/* v1.91.576 (Man, 28 Dec: "music, effects, sound, scenes — varied? do they fit?"): each bout has its own tune on the road-music engine, its own hit and its own miss.
   north a festival drum and a pi nae · isan the four beats of the bout ARE the song (the game reads the song's clock) · central next to nothing while you listen, a ranat when it lands · south in six, rocking like the log */
Object.assign(RMS,{
 fknorth:{bpm:126,sw:.1,v:1.55,sc:"c",vo:"plk",ch:"C C Am Am F G Am C",
  ld:"g5 . e5 . d5 e5 g5 . | a5 - g5 e5 d5 - - . | c5 . d5 e5 g5 . e5 d5 | c5 - a4 . c5 - - . | a5 . c6 a5 g5 . e5 . | g5 a5 g5 e5 d5 - - . | e5 . d5 c5 a4 . c5 d5 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if([0,3,6].includes(e))SV.tum(D,t,e?.2:.4);if(e===0)SV.kick(D,t,.4);if(e===4)SV.ching(D,t,.1);if([2,5,7].includes(e))SV.chap(D,t,.05);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.24,h*2.6);if(e%2)SV.plk(D,t,c[1+e%3],.06,.4);
   if(H>0){SV.shk(D,t,.04);if(e===2||e===6)SV.clap(D,t,.1);}if(H>1&&b%2&&e>4)SV.tum(D,t+h/2,.2);if(m){SV.reed(D,t,m[0],.13,Math.max(.18,m[1]*h*.95));if(H>1)SV.plk(D,t,m[0]+12,.08,.3);}}},
 fkisan:{bpm:92,sw:0,v:1.5,sc:"a",vo:"plk",ch:"Am Am C G Am Em G Am",
  ld:"a4 . c5 . d5 . e5 . | g5 . e5 . d5 . a4 . | c5 . d5 . e5 . g5 . | e5 . d5 . c5 . g4 . | a5 . g5 . e5 . a5 . | g5 . e5 . d5 . e5 . | d5 . e5 . g5 . d5 . | c5 . g4 . c5 . a4 .",
  f({e,b,t,h,H,D,c,m}){const S=RF_GAME.st;if(S&&S.phase==="play"&&S.c0!=null&&t<S.c0-.03){SV.wood(D,t,e%2?.05:.11,e%2===0);return;}/* counting in: no drum before the first step */if(e===0||e===2||e===4){SV.tum(D,t,.4);SV.ting(D,t+.01,.09,e===4);}if(e===6){SV.tum(D,t,.62);SV.kick(D,t,.5);SV.ching(D,t,.18);}if(e%2)SV.shk(D,t,.04);if(e===0)SV.bas(D,t,c[0],.3,h*5);if(e===6)SV.bas(D,t,c[0]+12,.26,h*1.4);
   if(e%2)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),.013,.012,h*.8));if(m){SV.plk(D,t,m[0],.24,.5);if(H>0)SV.plk(D,t+h,m[0],.1,.25);if(H>1)SV.plk(D,t,m[0]+12,.1,.3);}}},
 fkcentral:{bpm:100,sw:0,v:1.4,sc:"c",vo:"mal",ch:"C Am F G C Am G C",
  ld:"g5 a5 c6 a5 g5 e5 d5 e5 | g5 - e5 . g5 - - . | a5 g5 e5 g5 a5 c6 d6 c6 | a5 - g5 . d5 - - . | e5 g5 a5 g5 e5 d5 c5 d5 | e5 - c5 . a4 - - . | d5 e5 g5 e5 d5 c5 a4 g4 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===1)SV.o(D,t,"sine",e?64:72,H<0?.34:.2,.012,.2,44);/* a heart in the dark */if(H<0){if(b%2&&e===5)[4100,4300].forEach((f,i)=>SV.o(D,t+i*.05,"sine",f,.007,.004,.06));return;}
   if(e===0)SV.ching(D,t,.1);if(e===4)SV.chap(D,t,.08);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.26,h*2.4);if([2,5,6].includes(e))SV.tum(D,t,.2);if(e%4===2)SV.ting(D,t,.1);if(m){SV.mal(D,t,m[0],.22);SV.mal(D,t+h/2,m[0]-12,.09);if(H>1)SV.mal(D,t,m[0]+12,.1);}}},
 fksouth:{bpm:132,bar:6,sw:0,v:1.75,sc:"d",vo:"mal",ch:"Dm C Dm Am Dm F C Dm",
  ld:"d5 - f5 e5 - d5 | c5 - d5 e5 - . | f5 - a5 g5 - f5 | e5 - - a4 - . | a5 - a5 g5 - f5 | a5 - f5 c5 - f5 | g5 f5 e5 d5 e5 c5 | d5 - - d5 - .",
  f({n,e,b,t,h,H,D,c,m}){if(e===0){SV.bas(D,t,c[0],.34,h*2.4);SV.tum(D,t,.32);}if(e===3){SV.bas(D,t,c[0]+7,.22,h*2.2);SV.tum(D,t,.18);}if(e===2||e===5)SV.ting(D,t,.12,e===5);if(e===1||e===4)c.slice(1).forEach(k=>SV.ep(D,t,k,.045,h));if(e===0&&b%2===0)SV.n(D,t,"bandpass",520,.6,.07,1.5,1300,.5);/* a wave */
   if(H>0){SV.shk(D,t,.05);if(e===3)SV.clap(D,t,.12);if(e===0||e===3)SV.kick(D,t,.34);}if(m){SV.reed(D,t,m[0],.15,Math.max(.18,m[1]*h*.96));if(H>0)SV.mal(D,t,m[0]+12,.09);}}}});
for(const k of ["fknorth","fkisan","fkcentral","fksouth"]){const T=RMS[k];T.C=T.ch.split(" ").map(x=>FM_CH[x]);T.N=scP(T.ld);T.bar=T.bar||8;}
Object.assign(FXN,{
 fktiger(D,t){SV.tum(D,t,.55);SV.o(D,t,"sawtooth",210,.1,.02,.34,62);SV.n(D,t+.02,"bandpass",420,1.2,.24,.3,160,.02);SV.n(D,t,"highpass",3000,.7,.12,.05);},
 fkthud(D,t){SV.kick(D,t,.6);SV.n(D,t,"lowpass",700,.8,.4,.09);for(let i=0;i<6;i++)SV.n(D,t+.03+i*.04,"bandpass",2400+i*320,1.5,.15-.02*i,.05);},
 fkslap(D,t){SV.n(D,t,"bandpass",1900,1.1,.6,.05);SV.kick(D,t,.34);SV.n(D,t+.05,"bandpass",800,.7,.2,.24,2800,.01);for(let i=0;i<3;i++)SV.o(D,t+.09+i*.05,"sine",800+i*330,.04,.002,.05,1500);},
 fkpost(D,t){SV.n(D,t,"bandpass",700,.8,.16,.12,2200,.03);SV.wood(D,t+.13,.34,0);SV.wood(D,t+.2,.14,0);},
 fkoh(D,t){SV.n(D,t+.1,"bandpass",760,.9,.13,.7,380,.08);[300,360,430].forEach((f,i)=>SV.o(D,t+.1+i*.02,"triangle",f,.03,.07,.55,f*.72));}});
const FK_HIT={north:"fkrope",isan:"fktiger",central:"fkthud",south:"fkslap"},FK_MISS={north:"miss",isan:"miss",central:"fkpost",south:"fkcreak"};
/* v1.91.587 (Man, 29 Dec: "the easy games harder and longer, the hard ones easier"): both were 100% three stars at every level.
   Isan: no longer always one-two-three. Steps fall between the beats, some are missing, and the tiger's tail sweeps over a place where she must not step.
   South: Samila fakes. The key says so in its own colour; whoever presses then gets hit. Both are two or three points longer from level 2 on. Level 1 (the story) keeps its rules. */
const FK_STEP={/* s = step, x = the tail is there; times in beats, the punch is always on 3 */a:[[0],[1],[2]],b:[[0],[1],[1.5],[2]],c:[[0],[1.5],[2]],d:[[0],[.5],[1],[2]],e:[[0],[1],[2],[2.5]],f:[[0],[.5],[1],[1.5],[2]],g:[[0],[.5],[1.5],[2]],
 u:[[0],[1,1],[2]],v:[[0],[.5],[1,1],[2]],w:[[0],[1],[1.5],[2,1]],y:[[0,1],[1],[1.5],[2]]};
const FK_SET=[["a","a","a","b"],["a","b","c","u"],["b","c","d","e","u"],["b","d","e","f","u","v","w"],["d","e","f","g","v","w","y"]];
const RF_GAME={st:null,get NEED(){const r=this.st&&this.st.r,k=mgK();return r==="isan"||r==="south"?5+Math.ceil(k*1.6):5+k;},el(){return document.getElementById("rgfolk");},
 css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk .rmhud img{object-fit:cover;object-position:50% 12%}#rgfolk .rmhud .sp{display:grid;gap:3px;line-height:1.1}#rgfolk .rmhud .r{text-align:right;justify-items:end}#rgfolk .rmhud .sp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
#rgfolk .fkop{flex:none;width:40px;height:40px;background:#1a1230 -24px -92px/338px auto no-repeat;transform:scaleX(-1);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}#rgfolk .fpip{display:inline-flex;gap:4px}#rgfolk .fpip.lg{gap:3px}#rgfolk .fpip.lg i{width:min(9px,1.35vw)}#rgfolk .fpip i{width:min(12px,2.6vw);height:9px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}#rgfolk .fpip i.new{animation:rmst .4s steps(6) both}
#rgfolk .fkcom{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:9px;align-items:center;max-width:560px;margin:0 auto;padding:6px 10px 6px 6px;background:rgba(18,11,34,.86);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;pointer-events:none}#rgfolk .fkcom[hidden]{display:none}#rgfolk .fkcom img{width:42px;height:42px;flex:none;object-fit:cover}#rgfolk .fkcom p{margin:0;font-size:15px;line-height:1.35;min-height:2.7em;display:grid;align-items:center}
#rgfolk .rmctl .btn{touch-action:none;user-select:none;-webkit-user-select:none}#rgfolk .rmctl .btn.on{filter:brightness(1.35)}#rgfolk .rmpan:has(.rmstar) h3{padding:0 46px}@media (max-height:480px){#rgfolk .rmpan:has(.rmstar){display:flex;align-items:center;justify-content:center;gap:14px;padding:6px 54px 6px 12px;bottom:6px;min-height:46px;box-sizing:border-box}#rgfolk .rmpan:has(.rmstar) h3{padding:0;font-size:17px}#rgfolk .rmpan .rmstar i{width:24px;height:24px}}@media (max-height:560px){#rgfolk .fkcom p{min-height:0;font-size:14px}#rgfolk .fkcom img{width:32px;height:32px}}`;document.head.appendChild(s);},
 open(r,id,done){this.css();const el=RMK.shell("rgfolk"),X=RF_FOLK[r],c=document.createElement("div");c.className="fkcom";c.innerHTML=`<img src="${faceSrc(X.cid,"happy","casual")}" alt=""><p aria-live="polite"></p>`;el.querySelector(".rmst").appendChild(c);
  this.st={r,id,done,X,a:0,b:0,n:0,sc:0,cs:0,phase:"intro",txt:X.tip,dir:0,P:[],me:r==="north"||r==="south"?img(spriteFile(id+"_sheet")):sheetFor(G.F[id]),op:img(`rgp_${X.dest}_sheet.webp`)};img(X.bg);
  el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b||!this.st)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0,z:null,sc:0,cs:0});this.turn();}else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st,k=e.target.closest("[data-fk]");if(!S||S.phase!=="play")return;if(k){e.preventDefault();this.key(k.dataset.fk);}else if(e.target.closest(".rmst")){e.preventDefault();const q=RMK.q(this,".rmst").getBoundingClientRect();this.touch(e.clientX-q.left,e.clientY-q.top);}};
  el.onpointerup=el.onpointercancel=()=>{if(this.st)this.st.dir=0;};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key,m=S.r==="south"?{" ":"0",Enter:"0"}:S.r==="isan"?{" ":"0",Enter:"0"}:S.r==="north"?{ArrowUp:"0",ArrowRight:"1",ArrowDown:"2",1:"0",2:"1",3:"2"}:{ArrowLeft:"0",ArrowUp:"1",ArrowDown:"1",ArrowRight:"2",1:"0",2:"1",3:"2"};if(m[k]==null)return;e.preventDefault();if(!e.repeat)this.key(m[k]);};
   this.ku=e=>{if(this.st&&/^Arrow/.test(e.key))this.st.dir=0;};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);}
  this.st.nt=RMU.nt;RMU.nt=0;RMU.H=0;RMK.music(this.st,"rm_fk"+r);this.draw();RMK.loop(this);},
 pips(n,c){const S=this.st;return `<em class="fpip ${c}${this.NEED>9?" lg":""}" aria-label="${n}/${this.NEED}">${Array.from({length:this.NEED},(_,i)=>i).map(i=>`<i class="${i<n?"on":""}${i===n-1&&S.fresh===c?" new":""}"></i>`).join("")}</em>`;},
 say(t){const S=this.st,p=RMK.q(this,".fkcom p");S.txt=t;if(p)p.textContent=t;},
 hud(){const S=this.st;RMK.hud(this,`<img src="${faceSrc(S.id,S.mood||"happy")}" alt=""><span class="sp"><b>${esc(G.F[S.id].name)}</b>${this.pips(S.a,"a")}</span><span class="sp r"><b>${esc(rfWho(G,S.X.dest).split(" ")[0])}</b>${this.pips(S.b,"b")}</span><i class="fkop" style="background-image:url(${ASSET}rgp_${S.X.dest}_sheet.webp)"></i>`);},
 draw(){const S=this.st;if(!S)return;const X=S.X,c=RMK.q(this,".fkcom");this.hud();c.hidden=S.phase==="intro"||S.phase==="end";
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(X.name)}</h3>`+RMK.who(X.cid,"happy",mgK()&&X.tip2||X.tip)+`<p class="center meta">先に${this.NEED}点を先に取った方の勝ち</p>`);RMK.ctl(this,`<button class="btn primary" data-rf="go">スタート ▸</button>`);}
  else if(S.phase==="end"){const win=S.a>=this.NEED;RMK.pan(this,`<h3>${win?(X.sea?"ざぶん！サミラーが水に落ちた！":"勝った！"):(X.sea?"ざぶん！こっちが先に落ちた！":"今回は負け。でも、観客がもう一回と言っている")}</h3>${RMK.stars(win?S.b<2?3:S.b<this.NEED-1?2:1:0)}<div class="res"><span>${S.a} : ${S.b}</span><span>スコア ${S.sc}</span></div>`);
   RMK.ctl(this,win?`<button class="btn primary" data-rf="end">${MGR.on?"終わり ▸":"賞品をもらう ▸"}</button>`:`<button class="btn" data-rf="end">ここまで</button><button class="btn primary" data-rf="again">もう一回</button>`);}
  else{RMK.pan(this,"");const B=(L)=>L.map(([k,t,l])=>`<button class="btn" data-fk="${k}"${l?` aria-label="${l}"`:""}>${t}</button>`).join("");
   RMK.ctl(this,S.r==="north"?B([["0","上"],["1","まんなか"],["2","下"]]):S.r==="isan"?`<button class="btn primary" data-fk="0" id="fkb">太鼓に合わせてタップ</button>`:S.r==="central"?B([["0","◀ 左"],["1","まんなか"],["2","右 ▶"]]):`<button class="btn" data-fk="0" id="fkb">待って…</button>`);}},
 /* ---------- one exchange ---------- */
 turn(){const S=this.st;if(!S)return;const first=S.phase!=="play"&&S.phase!=="show";S.n++;RMU.H=S.r==="central"?-1:S.r==="south"?0:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));S.phase="play";S.t=0;S.act=null;S.fresh=null;S.mood="happy";const K=mgK(),n=S.n+K*2;
  if(S.r==="north"){const z=[0,1,2].filter(q=>q!==S.z);S.z=z[Math.floor(Math.random()*2)];S.open=0;S.wait=.28+Math.random()*.42;S.lim=Math.max(.9-.06*K,1.3-.08*(n-1));S.set=n<2?1:n<4?2:3;S.ch=0;S.feint=S.set===1&&n>=2&&Math.random()<.55;if(first)this.say("どこが空くか、よく見て…");}
  if(S.r==="isan"){S.beat=Math.max(.41,.54-.02*(n-1));S.t=-S.beat*1.4;S.c0=null;if(RMU.on()&&AU.ctx.state==="running"){/* the song starts a bar where the first step falls */RMS.fkisan.bpm=AU.tempo=60/S.beat;if(RMU.m===AU.mode){RMU.n=Math.ceil(RMU.n/8)*8+5;S.c0=AU.next+S.beat*1.5;}else S.c0=AU.next+S.beat*4;S.t=AU.ctx.currentTime-S.c0;}{let q;const L=FK_SET[Math.min(4,K)];do q=S.n<3?L[S.n-1]:L[Math.floor(Math.random()*L.length)];while(K&&S.n>2&&q===S.pq);S.pq=q;S.ps=FK_STEP[q].map(([t,x],i,A)=>({t,x:x||0,f:i%3,h:0,w:Math.min(.27-.012*K,(i?t-A[i-1][0]:9)*S.beat*.56,(i<A.length-1?A[i+1][0]-t:3-t)*S.beat*.56)}));S.need=S.ps.filter(o=>!o.x).length;}S.good=0;S.hit=[0,0,0,0,0];S.two=n>=3;S.k=-1;if(first)this.say("一歩…二歩…三歩…打つ！");}
  if(S.r==="central"){const L=Math.min(4,2+Math.floor(n/2));S.seq=[];for(let i=0;i<L;i++){let q;do q=Math.floor(Math.random()*3);while(q===S.seq[i-1]);S.seq.push(q);}S.gap=Math.max(.42-.03*K,.6-.04*(n-1));S.i=-1;S.t=-.25;S.guess=0;S.sec=0;S.rip=[];S.crisp=n>=3&&Math.random()<.6?[0,1,2].filter(q=>q!==S.seq[L-1])[Math.floor(Math.random()*2)]:-1;this.say("ヤシの葉の音を聞いて…");}
  if(S.r==="south"){if(first){S.th=0;S.ev="";S.evn=0;this.say("ボタンが光るまで待って…");}S.nx=.45+Math.random()*.6;S.hot=0;S.early=0;}
  if(first){this.draw();RMK.go(this,"ファイト！");}else{this.hud();this.lock(false);}},
 lock(v){const e=RMK.q(this,".rmctl");if(e&&this.st.r!=="south")e.querySelectorAll("button").forEach(b=>b.disabled=v);},
 touch(X,Y){const S=this.st;if(S.r==="isan")this.key("0");else if(S.r==="north"&&S.zp){let b=0,d=1e9;S.zp.forEach((p,i)=>{const q=Math.abs(p[1]-Y);if(q<d){d=q;b=i;}});this.key(String(b));}else if(S.r==="central")this.key(String(X<S.W*.36?0:X>S.W*.64?2:1));else if(S.r==="south")this.key("0");},
 key(k){const S=this.st;if(!S||S.phase!=="play")return;
  if(S.r==="north"){if(!S.open)return;/* a tap before anything is open costs nothing */S.pick=+k;if(+k===S.z&&++S.ch<S.set){const p=S.zp[S.z];this.mini(p[0]+10,p[1],`パンチ ${S.ch}!`);const o=S.z;S.z=[0,1,2].filter(q=>q!==o)[Math.floor(Math.random()*2)];S.t=0;S.lim=Math.max(.72,S.lim*.86);return;}this.grade(+k===S.z);}
  else if(S.r==="isan"){if(S.two&&S.hit[3]&&!S.hit[4]){const d=S.t-S.beat*3.5;if(d<-S.beat*.42)return;S.hit[4]=1;if(Math.abs(d)<.2)this.bonus(S.bx0,S.by0);this.grade(true);return;}const K=mgK();let o=null,od=9;for(const q of S.ps){if(q.h)continue;const d=S.t-q.t*S.beat;if(Math.abs(d)<=q.w&&Math.abs(d)<Math.abs(od)){o=q;od=d;}}
   if(o){o.h=1;const X=S.fx[o.f][0],Y=S.fx[o.f][1];if(o.x){RMK.pop(this,X,Y-34,"しっぽを踏んだ！","m");this.grade(false);return;}const a=Math.abs(od),g=a<.15-.012*K;if(g)S.good++;RMK.pop(this,X,Y-34,g?"お見事！":od>0?"少し遅い":"少し早い",g?"p":"m");RMK.sfx(g?"whrise"+S.ps.indexOf(o):"ui");if(g)RMK.burst(S,X,Y,8,["#ffd34d","#ff9a3a","#fff3b0"],120,220,.6,5);return;}
   const d=S.t-3*S.beat,a=Math.abs(d);if(S.hit[3])return;if(a>.27){if(K&&S.t>-.3*S.beat&&S.good>0){S.good--;RMK.pop(this,S.fx[1][0],S.fx[1][1]-34,"リズムずれ！","m");}return;}
   S.hit[3]=1;const ok=a<=.16-.026*K+.09*Math.min(1,S.good/S.need);if(ok&&S.two){this.mini(S.bx0,S.by0,"打て！");return;}this.grade(ok);}
  else if(S.r==="central"){if(!S.guess)return;S.pick=+k;const T=S.seq[S.seq.length-1],ok=+k===T;if(S.sec){if(ok)this.bonus(S.sp[T][0],S.sp[T][1]-60);this.grade(true);return;}if(ok&&S.n>=3){const q=S.sp[T];this.mini(q[0],q[1]-60,"当たり！");S.sec=1;S.guess=0;S.sq=[0,1,2].filter(z=>z!==T)[Math.floor(Math.random()*2)];S.st0=S.t+.34;return;}this.grade(ok);}
  else{if(S.hot>0){const ev=S.ev,q=S.hot/S.hot0;S.hot=0;if(ev==="fake"){S.oj=performance.now();S.th=-.7;RMK.pop(this,S.ax,S.ly-130,"だまされた！","m");this.grade(false);this.say("フェイントでした！黄色いボタンは押さないで");}else if(ev==="wave"){S.sc+=q>.5?40:20;S.hug=performance.now();S.nx=S.t+.5+Math.random()*.4;RMK.pop(this,S.ax,S.ly-130,q>.5?"ばっちり！":"ギリギリ！","g");RMK.sfx("rgwave");RMK.sfx("whrise2");this.say("波が過ぎた");}else if(ev==="more"){this.bonus(S.bx-20,S.ly-90);this.grade(true);}else if(S.n>=4&&Math.random()<.6){this.mini(S.bx-14,S.ly-90,"当たり！");S.ev="more";S.hot0=S.hot=.62;}else this.grade(true);}
   else if(S.hot<=0){S.early=(S.early||0)+1;S.th=(S.early%2?-1:1)*.34;S.nx=Math.max(S.nx,S.t+.45);RMK.sfx("fkcreak");RMK.pop(this,S.ax,S.ly-120,"まだだよ！","m");if(S.early>=3){S.early=0;this.grade(false);}}}},
 /* a hit inside the exchange: felt at once, the point comes with the last one */
 mini(X,Y,t){const S=this.st;S.mini=performance.now();S.mx=X;S.my=Y;S.sc+=30;RMK.pop(this,X,Y-46,t,"p");RMK.stop(this,38);RMK.punch(this,.6);RMK.sfx(FK_HIT[S.r]);RMK.sfx("whrise"+(2+(S.ch||1)*2));RMK.burst(S,X,Y,12,["#ffd34d","#fff","#ff9a3a"],240,380,.5,7);try{buzz(10);}catch(e){}},
 bonus(X,Y){const S=this.st;S.sc+=50;S.bon=1;RMK.pop(this,X,Y-70,"もう一発！+50","p big");RMK.burst(S,X,Y,20,["#ffd34d","#fff","#ff5a5a"],320,420,.7,8);RMK.sfx("whrise8");},
 grade(ok){const S=this.st;if(!S||S.phase!=="play")return;S.phase="show";S.act={ok,t:performance.now()};if(ok){S.a++;S.cs++;S.sc+=100+Math.min(5,S.cs-1)*20;}else{S.b++;S.cs=0;}S.fresh=ok?"a":"b";S.mood=ok?"happy":"surprised";S.cheer=ok?1:.45;
  const L=ok?S.X.hit:S.X.miss;this.say(L[((ok?S.a:S.b)-1)%L.length]);this.hud();this.lock(true);if(ok&&S.cs>1)RMK.pop(this,(S.W||380)/2,(S.H||560)*.3,`連続 ×${S.cs}`,"g");if(ok){RMK.punch(this,1.1);RMK.stop(this,60);}else RMK.jolt(this);RMK.sfx(ok?FK_HIT[S.r]:FK_MISS[S.r]);RMK.sfx(ok?"rgcrowd":"fkoh");if(S.r!=="isan")RMU.H=S.r==="central"?1:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));try{buzz(ok?18:8);}catch(e){}
  S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=this.NEED||S.b>=this.NEED)this.finish();else this.turn();},S.r==="central"?(ok?900:1100):ok?640:760);},
 finish(){const S=this.st,win=S.a>=this.NEED;S.phase="out";RMU.H=2;S.fin=0;S.dir=0;S.cheer=1;this.lock(true);RMK.ctl(this,"");RMK.q(this,".rmctl").innerHTML=`<button class="btn" disabled>…</button>`;if(S.X.sea)RMK.sfx("fkcreak");else RMK.sfx(win?"win":"lose");},
 skip(){},
 step(dt,now){const S=this.st;S.dt=dt;S.cheer=Math.max(0,(S.cheer||0)-dt*.8);
  if(S.phase==="out"){const f0=S.fin;S.fin+=dt;if(S.X.sea&&f0<.62&&S.fin>=.62){const x=S.a>=this.NEED?S.bx:S.ax;RMK.sfx("rgsplash");RMK.sfx("kd");RMK.burst(S,x,S.wy,46,["#e8f7ff","#9be0ff","#5fb4e0"],420,620,1.1,9);RMK.pop(this,x,S.wy-60,"ザブーン！","p big");}if(S.fin>1.35){S.phase="end";this.draw();RMK.sfx(S.a>=this.NEED?"level":"ui");}return;}
  if(S.r==="south"&&(S.phase==="play"||S.phase==="show"))this.sea(dt,now);
  if(S.phase!=="play")return;const t0=S.t;S.t+=dt;if(S.r==="isan"&&S.c0!=null){if(RMU.on()&&AU.ctx.state==="running")S.t=AU.ctx.currentTime-S.c0;else S.c0=null;}
  if(S.r==="north"){if(!S.open){if(S.t>=S.wait){S.open=1;S.t=0;RMK.sfx("tick");this.say("空いた！");}}else{if(S.feint&&S.t>.36){S.feint=false;S.z=[0,1,2].filter(q=>q!==S.z)[Math.floor(Math.random()*2)];S.t=0;RMK.sfx("tick");this.say("だましだ！場所が変わった！");}if(S.t>S.lim){S.pick=-1;this.grade(false);}}}
  else if(S.r==="isan"){const k=Math.floor(S.t/S.beat);if(S.t>=0&&k>S.k&&k<=3){S.k=k;S.bt=now;if(!RMU.on())RMK.sfx(k===3?"fkbig":"fktum");}for(const q of S.ps){if(!q.s&&S.t>=(q.t-(q.x?.5:0))*S.beat){q.s=1;if(q.x)RMK.sfx("whsweep");else if(q.t%1)RMK.sfx("fktum");}}const b=document.getElementById("fkb"),h=S.t>S.beat*2.45;if(b&&h!==S.hb){S.hb=h;b.classList.toggle("hot",h);b.textContent=h?S.two?"打って、もう一発！":"打て！":"太鼓に合わせてタップ";}if(S.two&&S.hit[3]){if(S.t>S.beat*3.5+.24)this.grade(true);}else if(S.t>S.beat*3+.3)this.grade(false);}
  else if(S.r==="central"&&S.sec){if(!S.guess&&S.t>=S.st0){const q=S.sp[S.sq];S.seq.push(S.sq);S.i=S.seq.length-1;S.guess=1;S.g0=S.t;S.rip.push({q:S.sq,t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"ガサッ！もう一発！","p");RMK.burst(S,q[0],q[1],12,["#ffd34d","#a8944a","#c9b25a"],170,320,.7,6);}if(S.guess&&S.t-S.g0>1.05)this.grade(true);}
  else if(S.r==="central"){const L=S.seq.length;if(S.i<L-1&&S.t>=S.gap*(S.i+1)){S.i++;const q=S.sp[S.seq[S.i]];S.rip.push({q:S.seq[S.i],t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"カサッ","p");RMK.burst(S,q[0],q[1],9,["#c9b25a","#a8944a","#7d6c34"],130,320,.7,6);}
   else if(S.i===L-1&&S.crisp>=0&&S.t>=S.gap*L-.12){const q=S.sp[S.crisp];S.crisp=-1;RMK.sfx("fkcrisp");RMK.pop(this,q[0],S.H-70,"ポリポリ（客がスナックを食べている）","m");}
   if(S.i===L-1&&!S.guess&&S.t>=S.gap*L-.2){S.guess=1;S.g0=S.t;this.say("どっち側？打て！");}
   if(S.guess&&S.t-S.g0>1.9){S.pick=-1;this.grade(false);}}},
 /* the log: one key, two things that light it. ev: wave (hold on) · lean (punch) · more (once more, bonus). No event is ever hidden: the picture, the word on the key and the ring say the same */
 sea(dt,now){const S=this.st;S.th=(S.th||0)*(1-3.2*dt);const b=document.getElementById("fkb");
  if(S.phase==="play"){if(S.hot>0){S.hot-=dt;if(S.hot<=0){if(S.ev==="more")this.grade(true);else if(S.ev==="fake"){S.sc+=20;S.nx=S.t+.12+Math.random()*.35;RMK.pop(this,S.bx,S.ly-130,"引っかからない！","g");RMK.sfx("whrise1");}else if(S.ev==="wave"){S.th=-.95;RMK.sfx("rgsplash");RMK.burst(S,S.ax,S.ly,30,["#e8f7ff","#9be0ff"],320,520,.9,8);this.grade(false);this.say("波にやられた！次は早くしがみついて");}else{S.oj=now;S.th=-.7;this.grade(false);this.say("打ち返された！次は早く殴って");}}}
   else if(S.t>=S.nx){S.evn++;const K=mgK();S.ev=K&&S.evn>2&&S.lastE!=="fake"&&Math.random()<.2+.06*K?"fake":S.evn===1?"lean":S.evn===2?"wave":S.last2===S.lastE&&S.lastE!=="fake"?S.lastE==="wave"?"lean":"wave":Math.random()<.42?"wave":"lean";S.last2=S.lastE;S.lastE=S.ev;S.hot0=S.hot=S.ev==="fake"?.5+Math.random()*.22:K?Math.max(.7-.04*K,1.3-.08*(S.n+K)):Math.max(.8,1.45-.07*S.n);RMU.H=1;RMK.sfx("tick");if(S.ev==="wave"){RMK.sfx("rgwave");this.say("波が来た、しがみついて！");}else if(S.ev==="fake"){RMK.sfx("whsweep");this.say("傾いたフリ！まだ押さないで！");}else this.say("サミラが傾いた！打て！");}}
  const k=S.phase==="play"&&S.hot>0?S.ev:"";if(b&&b.dataset.k!==k){b.dataset.k=k;b.textContent=k==="wave"?"しがみつけ！":k==="lean"?"パンチ！":k==="more"?"もう一発！":k==="fake"?"✕ フェイント！":"待って…";b.style.background=k==="wave"?"#2f7ad8":k==="fake"?"#ffd34d":k?"#e2343a":"";b.style.color=k==="fake"?"#2a1626":k?"#fff":"";b.classList.toggle("on",!!k&&k!=="fake");}},
 /* ---------- pictures ---------- */
 rope(){return RMK.pix("fkrope",22,20,x=>{x.fillStyle="#e9d9b0";x.beginPath();x.roundRect(2,2,18,16,6);x.fill();x.fillStyle="#fff6dc";x.fillRect(5,4,11,3);x.fillStyle="#c2a469";for(let i=0;i<4;i++)RMK.poly(x,"#c2a469",3+i*5,17,5+i*5,17,9+i*5,3,7+i*5,3);x.fillStyle="#a8844a";x.fillRect(3,15,16,2);x.fillStyle="#fff6dc";for(let i=0;i<3;i++)x.fillRect(15,4+i*4,3,2);});},
 shield(){return RMK.pix("fkshield",26,28,x=>{RMK.poly(x,"#6d6390",3,3,23,3,23,16,13,26,3,16);RMK.poly(x,"#8f84b8",5,5,13,5,13,23,5,15);x.fillStyle="#e9d9b0";RMK.poly(x,"#e9d9b0",7,8,10,8,20,18,17,19);RMK.poly(x,"#e9d9b0",19,8,16,8,6,18,9,19);});},
 foot(on){return RMK.pix("fkfoot"+(on?1:0),14,22,x=>{x.fillStyle=on?"#ffd34d":"#e8dcff";x.beginPath();x.ellipse(7,8,5,6,0,0,7);x.fill();x.beginPath();x.ellipse(7,17,3.6,4,0,0,7);x.fill();x.fillRect(5,10,5,6);for(let i=0;i<4;i++)x.fillRect(2+i*3,0,2,3);});},
/* the tail comes in from her side and lies across the mark */
 tail(x,X,Y,s,u,now){const n=9,L=74*s,x0=X+L*(1.5-u*1.05);x.globalAlpha=Math.min(1,u*2.2);for(let i=0;i<n;i++){const v=i/(n-1),z=Math.round((15-Math.abs(v-.35)*7)*s*.62),px=Math.round(x0-L*.5+v*L),py=Math.round(Y-4+Math.sin(v*5+now/90)*5*s);x.fillStyle="#2a1626";x.fillRect(px-2,py-z/2-2,Math.ceil(L/n)+4,z+4);}for(let i=0;i<n;i++){const v=i/(n-1),z=Math.round((15-Math.abs(v-.35)*7)*s*.62),px=Math.round(x0-L*.5+v*L),py=Math.round(Y-4+Math.sin(v*5+now/90)*5*s);x.fillStyle=i%2?"#2a1626":i?"#ff8a2a":"#fff1dc";x.fillRect(px,py-z/2,Math.ceil(L/n)+1,z);}x.globalAlpha=1;},
 leaf(i){return RMK.pix("fkleaf"+i,30,8,x=>{const c=[["#a8944a","#cdb867"],["#8a7a3a","#ab984e"],["#93723a","#b8924e"]][i];RMK.poly(x,c[0],1,4,8,1,24,1,29,4,24,7,8,7);x.fillStyle=c[1];x.fillRect(5,3,21,1);});},
 head(i){return RMK.pix("fkhead"+i,34,40,x=>{const c="#170e28";x.fillStyle=c;x.beginPath();x.ellipse(17,17,10,11,0,0,7);x.fill();x.beginPath();x.ellipse(17,38,16,11,0,0,7);x.fill();if(i===1){x.beginPath();x.arc(17,4,5,0,7);x.fill();}if(i===2)RMK.poly(x,c,1,14,33,14,24,3,10,3);if(i===3){x.fillRect(5,9,24,4);x.beginPath();x.ellipse(17,9,10,6,0,0,7);x.fill();}if(i===4){x.beginPath();x.ellipse(5,22,4,9,.3,0,7);x.fill();}},[64,40,78]);},
 crowd(x,W,H,now){const S=this.st,low=H<340,k=low?.62:Math.max(1,Math.min(1.7,W/360)),n=Math.ceil(W/(30*k))+1,calm=RMK.calm();for(let r=low?1:0;r<2;r++)for(let i=0;i<n;i++){const q=(i*7+r*3)%5,j=calm?0:Math.round(Math.abs(Math.sin(now/(S.cheer>0?110:430)+i*1.7+r))*(S.cheer>0?7:2)),X=(i+(r?.5:0))*30*k,Y=H+10*k-(r?0:12*k)-j;
   if(S.cheer>.25&&(i+r)%3===0){x.fillStyle="#170e28";x.fillRect(X-13*k,Y-48*k,5*k,26*k);x.fillRect(X+8*k,Y-52*k,5*k,28*k);}RMK.put(x,this.head(q),X,Y,k,{ay:1});}},
 blind(x,s,k,now){/* a pha khao ma over the eyes, its tails in the wind */const c=(X,Y,w,h,q)=>{x.fillStyle=q;x.fillRect(Math.round(X*s),Math.round(Y*s),Math.ceil(w*s),Math.ceil(h*s));},y=-79,L=k>0?-20:-22;
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)c(L+i*4,y+j*4,4,4,(i+j)%2?"#d8343a":j===1?"#fff1dc":"#8f1c2a");c(L,y-1,44,1,"#2a0f16");c(L,y+12,44,1,"#2a0f16");const w=Math.round(Math.sin(now/260)*2);for(let i=0;i<4;i++){c(k*-20-(k>0?4*(i+1):-4*i),y+4+i*3+w*(i/3),4,5,i%2?"#d8343a":"#fff1dc");c(k*-20-(k>0?4*(i+1):-4*i),y+8+i*4+w*(i/2),4,4,i%2?"#8f1c2a":"#d8343a");}},
 /* one fighter: o.w who the rope table is for, o.blind the cloth, o.tilt round (cx, py), o.leg 1 only the front leg */
 fig(x,sh,row,col,cx,fy,h,flip,o={}){const s=h/128,k=flip?-1:1;x.save();x.translate(cx,o.py!=null?o.py:fy);if(o.tilt)x.rotate(o.tilt);if(o.sq)x.scale(1+o.sq*.35,1-o.sq);if(o.py!=null)x.translate(0,fy-o.py);if(o.a!=null)x.globalAlpha=o.a;
  if(o.leg){x.beginPath();x.rect(k>0?1*s:-44*s,-37*s,43*s,46*s);x.clip();}
  drawFrame(x,sh,row,col,0,0,h,flip,o.a);const R=o.w&&RF_ROPE[o.w][`${row}${col}`];if(R)for(const [gx,gy] of R)RMK.put(x,this.rope(),(gx-64)*s*k,(gy-120.3)*s,s*.98,{f:flip});if(o.blind)this.blind(x,s,k,fkNow(o));x.restore();},
 /* the one who lost: still on her feet, but the world is turning */
 star(){return RMK.pix("fkstar",11,11,x=>{x.fillStyle="#7a4a10";x.fillRect(4,0,3,11);x.fillRect(0,4,11,3);x.fillRect(2,2,7,7);x.fillStyle="#ffd34d";x.fillRect(5,1,1,9);x.fillRect(1,5,9,1);x.fillRect(3,3,5,5);x.fillStyle="#fff6c8";x.fillRect(4,4,2,2);});},
 dizzy(f,now){const c=RMK.calm();return {sq:f*(.09+(c?0:Math.sin(now/170)*.02)),tilt:c?f*.08:f*Math.sin(now/300)*.13};},
 stars(x,X,Y,h,f,now,front){const t=RMK.calm()?0:now/420;for(let i=0;i<4;i++){const a=t+i*1.571,z=Math.sin(a);if(z>0!==front)continue;RMK.put(x,this.star(),X+Math.cos(a)*h*.27,Y+z*h*.055,h/128*(1.02+z*.18),{a:f});}},
 ring(x,X,Y,r,c,w=4){const n=28;x.fillStyle="#120c22";for(let q=0;q<2;q++){for(let i=0;i<n;i++){const a=i/n*6.283,z=q?w:w+4;x.fillRect(Math.round(X+Math.cos(a)*r-z/2),Math.round(Y+Math.sin(a)*r-z/2),z,z);}x.fillStyle=c;}},
 paint(x,W,H,now){const S=this.st,X=S.X,sea=S.r==="south",dark=S.r==="central",calm=RMK.calm(),wide=W>620,A=S.act,e=A?now-A.t:9999,out=S.phase==="out"||S.phase==="end",win=S.a>=this.NEED,fr=Math.floor(now/(calm?420:240))%4;
  const h=Math.min(H*.47,W*.72,400),s=h/128,fy=Math.round(H*(dark?.84:sea?.62:H<340?.72:.76)),P={north:{g:.82,x:.45},isan:{g:.84,x:.5},central:{g:.86,x:.5},south:{g:.6,x:.55}}[S.r],bi=img(X.bg);
  x.save();if(A&&e<260&&!calm&&!out)x.translate(Math.round(Math.sin(e/18)*4*(1-e/260)),0);
  if(bi.complete&&bi.naturalWidth){const iw=bi.naturalWidth,ih=bi.naturalHeight,gy=sea?H*.7:dark?H*.8:fy,r=Math.max(W/iw,gy/(P.g*ih)),bw=iw*r;x.imageSmoothingEnabled=true;x.drawImage(bi,(W-bw)*P.x,gy-P.g*ih*r,bw,ih*r);x.imageSmoothingEnabled=false;if(!sea){const by=gy+(1-P.g)*ih*r;if(by<H)RMK.grad(x,0,by-2,W,H-by+2,...(S.r==="north"?["#5a3a22","#2a1a1c"]:["#3d2b52","#1c1230"]));}}else RMK.grad(x,0,0,W,H,"#2a1d4a","#4a2f5a");
  RMK.grad(x,0,0,W,H,"rgba(16,10,30,.30)","rgba(16,10,30,.04)","rgba(16,10,30,.30)");
  this.amb(x,W,H,now);if(sea)this.pSea(x,W,H,now,h,s,e,out,win,fr);else if(dark)this.pDark(x,W,H,now,h,s,fy,e,out,win,fr);else this.pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide);
  RMK.parts(S,x,S.dt||.016);x.restore();},
 shade(x,X,Y,w){x.fillStyle="rgba(18,10,28,.42)";for(let i=0;i<3;i++)x.fillRect(Math.round(X-w/2+i*w*.08),Math.round(Y-3+i*3),Math.round(w-i*w*.16),3);},
 /* one spark for all four would make them the same bout: cord fibres · claws · palm leaves · sea water */
 hitFx(x,X,Y,e,flip){const S=this.st,q=e-110;if(q<0||q>720)return;const r=S.r,k=flip?-1:1,u=q/720,z=Math.max(.8,(S.H||600)/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a-w/2),Math.round(b-h/2),Math.round(w),Math.round(h));};
  if(q<70){P(X,Y,46*z,46*z,"#fff6dc");P(X,Y,64*z,20*z,"#fff6dc");P(X,Y,20*z,64*z,"#fff6dc");}
  if(r==="isan"){if(q<420)for(let j=0;j<3;j++){const g=Math.min(1,q/90),n=11;for(let i=0;i<n*g;i++){const v=i/n-.5,wd=(1-Math.abs(v)*1.7)*11*z*(1-Math.max(0,q-200)/240);if(wd<2)continue;const a=X+k*(v*74+(j-1)*20)*z,b=Y+(v*92-(j-1)*7)*z;P(a+3,b+3,wd+5,wd+5,"#2a1626");P(a,b,wd+2,wd+2,i%3===2?"#ffd34d":"#ff8a2a");}}try{pfxDraw(x,"crit-hit",X,Y,q,1.2*z,flip);}catch(_){}return;}
  const N=r==="central"?16:14,calm=RMK.calm();for(let i=0;i<(calm?6:N);i++){const a=i/N*6.283+i*.7,sp=(46+i*37%62)*z,d=sp*(1-Math.pow(1-u,2)),fall=(r==="south"?150:r==="central"?70:44)*u*u*z,a1=1-Math.max(0,u-.55)/.45;x.globalAlpha=a1;const PX=X+Math.cos(a)*d*1.15,PY=Y+Math.sin(a)*d*.9+fall-(r==="south"?46*u*z:0);
   if(r==="central")RMK.put(x,this.leaf(i%3),PX,PY,.72*z,{r:a+u*5*(i%2?1:-1),f:i%2});
   else if(r==="south"){const w=(i%3?6:9)*z*(1-u*.4);P(PX,PY,w+3,w+3,"#2f6fa8");P(PX,PY,w,w,i%4?"#bfe6ff":"#ffffff");}
   else{for(let n=0;n<4;n++)P(PX+Math.cos(a+u*4)*(n-1.5)*5*z,PY+Math.sin(a+u*4)*(n-1.5)*5*z,6*z,5*z,n%2?"#c2a469":"#fff1cc");}}
  x.globalAlpha=1;if(r==="south"&&q<360)for(let i=0;i<18;i++){const a=i/18*6.283,R=(18+q/6)*z;P(X+Math.cos(a)*R,Y+Math.sin(a)*R*.8,6,6,"rgba(232,247,255,.85)");}
  if(r==="north"&&q<300)this.ring(x,X,Y,(16+q/7)*z,"#e9d9b0",5);},
 /* what moves in each place */
 amb(x,W,H,now){const S=this.st,t=now/1000,r=S.r;if(RMK.calm())return;const z=Math.max(.7,H/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h));};
  if(r==="north")for(let i=0;i<7;i++){const v=((t*.022*(1+i%3*.35)+i*.147)%1),X=W*((i*.29+.08)%1)+Math.sin(t*.5+i)*9,Y=H*(.44-v*.5),k=(1-v*.45)*z,f=Math.sin(t*7+i*2)>0?1:0;x.globalAlpha=Math.min(1,v*8)*(1-Math.max(0,v-.8)*5);P(X-7*k,Y-10*k,14*k,16*k,"#7a2f14");P(X-5*k,Y-9*k,10*k,14*k,f?"#ffb14a":"#ff9a3a");P(X-3*k,Y,6*k,5*k,"#fff0b0");x.globalAlpha=1;}
  if(r==="isan")for(let i=0;i<14;i++){const X=W*((i*.173+.05)%1)+Math.sin(t*.7+i*2)*16,Y=H*(.3+(i*.37%1)*.5)+Math.cos(t*.9+i)*11,g=Math.max(0,Math.sin(t*1.7+i*1.9));if(g<.15)continue;x.globalAlpha=g*.35;P(X-5,Y-5,11,11,"#d9ff7a");x.globalAlpha=g;P(X-2,Y-2,4,4,"#f4ffc0");x.globalAlpha=1;}
  if(r==="central"&&(S.cheer>0||S.phase==="out"||S.phase==="end"||S.phase==="intro"))for(let i=0;i<2;i++){const T=(now+i*1900)%3800,n=Math.floor((now+i*1900)/3800);try{pfxDraw(x,"firework-burst",W*(.2+((n*37+i*53)%60)/100),H*(.13+((n*23)%14)/100),T,.7*z);}catch(_){}}
  if(r==="south")for(let i=0;i<3;i++){const X=((t*(16+i*7)+i*W*.45)%(W+90))-45,Y=H*(.16+i*.055)+Math.sin(t*1.3+i*2)*6,w=Math.sin(t*6+i)>0?1:-1,k=(3-i*.5)*z;P(X-k*3,Y-w*k,k*3,k,"#fff7ee");P(X,Y,k*1.4,k*1.3,"#fff7ee");P(X+k*1.4,Y-w*k,k*3,k,"#fff7ee");P(X+k*1.2,Y,k,k*.8,"#ff9a3a");}},
 pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide){const S=this.st,A=S.act,north=S.r==="north",sp=Math.min(W*.215,h*.52),cx=W/2;let ax=cx-sp,bx=cx+sp,ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+1)%4,ta=0,tb=0,ya=0,yb=0,dz=null;
  x.save();x.translate(cx,fy);x.scale(1,.2);const g=x.createRadialGradient(0,0,10,0,0,W*.6);g.addColorStop(0,"rgba(255,214,140,.42)");g.addColorStop(1,"rgba(255,190,110,0)");x.fillStyle=g;x.fillRect(-W,-W,W*2,W*2);x.restore();
  if(!north){/* the old dance: sway, and a hop on every beat */const w=Math.sin(now/520);bx+=w*9;if(S.phase==="play"){S.bx0=bx-h*.1;S.by0=fy-h*.44;const q=S.k>=0&&S.bt?Math.min(1,(now-S.bt)/220):1;ax+=(S.k>=0?[-6,6,0,10][Math.min(3,S.k)]:0)*s;ya=-Math.sin(q*Math.PI)*9;ra=ROW.walk;ca=Math.max(0,S.k)%4;}/* where the tail is, the mark is red and striped */
   const lo=H<340?.42:1,F=S.fx=[[cx-sp*.2,fy+20*lo],[cx+sp*.34,fy+34*lo],[cx-sp*.36,fy+48*lo]];x.fillStyle="rgba(255,226,150,.34)";for(const [p,q] of [[0,1],[1,2],[2,0]])for(let i=1;i<9;i++)x.fillRect(F[p][0]+(F[q][0]-F[p][0])*i/9-2,F[p][1]+(F[q][1]-F[p][1])*i/9-2,4,4);
   const PS=S.phase==="play"&&S.ps||[],nx=PS.find(q=>!q.h&&S.t<q.t*S.beat+q.w);F.forEach((p,i)=>{const mine=PS.filter(q=>q.f===i&&q.t<=(nx?nx.t:3)),q=mine[mine.length-1],tl=PS.find(o=>o.f===i&&o.x&&!o.h&&S.t<o.t*S.beat+.12);RMK.put(x,this.foot(!!(q&&q.h&&!q.x)),p[0],p[1],s*.62,{r:[-.2,.2,0][i],a:S.phase==="play"&&q?1:.6});if(tl)this.tail(x,p[0],p[1],s,Math.max(0,Math.min(1,1-(tl.t*S.beat-S.t)/(S.beat*1.4))),now);});}
  if(S.phase==="play"&&S.mini&&now-S.mini<230){const m=(now-S.mini)/230;ra=north?ROW.punch:ROW.knee;ca=2;ax+=14*s*(1-m);bx+=9*s*(1-m);tb=.12*(1-m);}
  if(A&&!out&&e<1050){if(A.ok){ra=north?ROW.punch:ROW.knee;ca=e<110?1:e<620?2:3;ax+=Math.min(1,e/110)*(north?14:24)*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>110){bx+=Math.min(20,(e-110)/8);tb=.16*Math.sin(Math.min(1,(e-110)/420)*Math.PI);}}
   else{rb=ROW.punch;cb=e<140?1:e<620?2:3;bx-=Math.min(1,e/140)*12*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>140){ax-=Math.min(18,(e-140)/8);ta=-.14*Math.sin(Math.min(1,(e-140)/420)*Math.PI);}}}
  if(out){const f=S.fin>9?1:Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){ra=ROW.win;ca=2+fr%2;tb=dz.tilt;rb=ROW.guard;cb=0;}else{rb=ROW.win;cb=2+fr%2;ta=dz.tilt;ra=ROW.guard;ca=0;}}
  this.shade(x,ax,fy+2,h*.5);this.shade(x,bx,fy+2,h*.5);
  if(!north&&A&&A.ok&&!out&&e<620){/* the tiger drags its tail: a low striped sweep behind the strike */const q=Math.min(1,e/300);for(let i=0;i<22;i++){const u=i/22;if(u>q)break;const X0=ax-h*.42+(bx-ax+h*.1)*u,Y0=fy-6-Math.sin(u*Math.PI)*-10-u*u*h*.34,z=Math.round(6+u*12);x.globalAlpha=Math.max(0,1-(e-300)/320)*(e<300?1:1);x.fillStyle=i%3===2?"#2a1626":i%3?"#ff9a3a":"#ffd34d";x.fillRect(Math.round(X0),Math.round(Y0),z,z);}x.globalAlpha=1;}
  const lx=win?bx:ax,ly=fy-h*.88;if(dz)this.stars(x,lx,ly,h,1,now,false);this.fig(x,S.op,rb,cb,bx,fy+yb,h,true,{w:north?"op":0,tilt:tb,sq:dz&&win?dz.sq:0});this.fig(x,S.me,ra,ca,ax,fy+ya,h,false,{w:north?S.id:0,tilt:ta,sq:dz&&!win?dz.sq:0});if(dz)this.stars(x,lx,ly,h,1,now,true);
  if(north){/* three places, two of them covered */const zx=bx-h*.27,Z=S.zp=[[zx+h*.06,fy-h*.66],[zx,fy-h*.4],[zx+h*.04,fy-h*.15]];if(S.phase==="play"||(A&&!out&&e<500))Z.forEach((p,i)=>{const op=S.open&&i===S.z;if(op){const k=S.phase==="play"?1-S.t/S.lim:0;x.fillStyle="#ffd34d";x.fillRect(p[0]-7,p[1]-7,14,14);x.fillStyle="#fff6c8";x.fillRect(p[0]-4,p[1]-4,8,8);this.ring(x,p[0],p[1],15+18*Math.max(0,k),"#ffd34d",5);}else RMK.put(x,this.shield(),p[0],p[1]+Math.round(Math.sin(now/200+i)*1.5),s*.86,{a:S.open||A?1:.75});});
   if(A&&!out&&S.pick>=0)this.hitFx(x,A.ok?Z[S.pick][0]+12:ax+h*.16,A.ok?Z[S.pick][1]:fy-h*.5,e,!A.ok);else if(A&&!out)this.hitFx(x,ax+h*.16,fy-h*.5,e,true);}
  else{if(S.phase==="play"&&S.ps){const sc=S.two&&S.hit[3],q=sc?null:S.ps.find(o=>!o.h&&!o.x&&S.t<o.t*S.beat+o.w),st=!q,p=q?S.fx[q.f]:[bx-h*.1,fy-h*.42],u=((sc?3.5:q?q.t:3)*S.beat-S.t)/S.beat,R=st?26:16;if(!(st&&S.hit[3]&&!sc)&&!(sc&&S.hit[4])){this.ring(x,p[0],p[1],R,"#fff6c8",4);if(u<1.7)this.ring(x,p[0],p[1],R+Math.max(0,u)*(st?70:44),st?"#ff7a3a":"#ffd34d",5);}}
   if(A&&!out)this.hitFx(x,A.ok?bx-h*.1:ax+h*.16,fy-h*.44,e,!A.ok);}
  this.crowd(x,W,H,now);if(!north&&S.phase==="play"&&S.ps)this.bar(x,W,H);},
 /* the bar of drums, in front of the crowd: every step where it falls, the tail in red, the punch at the end */
 bar(x,W,H){const S=this.st,cx=W/2;
     const y0=H<340?H-26:Math.round(H*.9),bw=Math.min(W*.62,250),X=t=>cx-bw/2+bw*t/3,C=(X0,w,h2,c)=>{x.fillStyle="#120c22";x.fillRect(Math.round(X0-w/2-3),Math.round(y0-h2/2-3),w+6,h2+6);x.fillStyle=c;x.fillRect(Math.round(X0-w/2),Math.round(y0-h2/2),w,h2);};x.fillStyle="#120c22";x.fillRect(Math.round(cx-bw/2),y0-4,Math.round(bw),8);
     for(const o of S.ps){if(o.x){C(X(o.t),16,16,"#8f1c2a");x.fillStyle="#fff";for(let i=0;i<4;i++){x.fillRect(Math.round(X(o.t)-6+i*3),y0-6+i*3,3,3);x.fillRect(Math.round(X(o.t)+3-i*3),y0-6+i*3,3,3);}}else C(X(o.t),16,16,o.h?"#ffd34d":S.t>o.t*S.beat+o.w?"#4a3f6b":"#8f84b8");}C(X(3),22,24,S.hit[3]?"#ffd34d":"#ff7a3a");
     const tn=Math.max(-.12,Math.min(1.05,S.t/(S.beat*3)));if(S.t>-S.beat*.6){x.fillStyle="#120c22";x.fillRect(Math.round(cx-bw/2+bw*tn)-4,y0-20,8,40);x.fillStyle="#fff";x.fillRect(Math.round(cx-bw/2+bw*tn)-2,y0-18,4,36);}},
 pDark(x,W,H,now,h,s,fy,e,out,win,fr){const S=this.st,A=S.act,cx=W/2,gy=Math.round(H*.66),oh=h*.84,sw=Math.min(W*.31,260,W/2-oh*.36),SP=S.sp=[[cx-sw,gy],[cx,gy-H*.05],[cx+sw,gy]],lit=out?1:A?Math.min(1,e/160)*(e>1350?Math.max(0,1-(e-1350)/250):1):S.phase==="intro"?.85:0,tr=S.seq?S.seq[S.seq.length-1]:2;
  for(let i=0;i<64;i++){const u=(i*37%100)/100,v=(i*61%100)/100,Y=gy-H*.07+v*(H*.27);RMK.put(x,this.leaf(i%3),u*W,Y,s*(.5+v*.4),{r:((i*53)%60-30)/60,f:i%2});}
  /* what a blindfold leaves: almost nothing, and the sound */x.fillStyle=`rgba(10,6,24,${(.84*(1-lit)).toFixed(3)})`;x.fillRect(-10,0,W+20,H);
  SP.forEach((p,i)=>{for(let j=0;j<5;j++)RMK.put(x,this.leaf((i+j)%3),p[0]+(j-2)*13*s*.5,p[1]+((j*7)%5)*2,s*.62,{r:(j-2)*.16,a:.35+.65*lit});});
  if(S.rip)for(const r of S.rip){const q=(now-r.t)/900;if(q>1)continue;const p=SP[r.q];for(let j=0;j<2;j++){const R=(q*70+j*20)*Math.max(1,s*.55),n=22;x.globalAlpha=(1-q)*.9;x.fillStyle=j?"#c9b25a":"#ffe07a";for(let i=0;i<n;i++){const a=i/n*6.283;x.fillRect(Math.round(p[0]+Math.cos(a)*R-3),Math.round(p[1]+Math.sin(a)*R*.34-3),6,5);}x.globalAlpha=1;}}
  let bx=SP[tr][0],by=SP[tr][1],rb=ROW.guard,cb=fr,yb=0,tb=0,fl=bx>=cx,dz=null;if(lit>.02){if(A&&!out){if(A.ok&&e>130){yb=0;tb=(fl?1:-1)*.2*Math.sin(Math.min(1,(e-130)/500)*Math.PI);}else if(!A.ok){rb=ROW.win;cb=2+fr%2;}}if(out){const f=Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){rb=ROW.idle;cb=0;tb=dz.tilt;}else{rb=ROW.win;cb=2+fr%2;}}
   this.shade(x,bx,by+2,oh*.5);if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,false);this.fig(x,S.op,rb,cb,bx,by+yb,oh,fl,{blind:!(out&&!win),now,tilt:tb,a:lit,sq:dz&&win?dz.sq:0});if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,true);}
  const mn=S.phase==="play"&&S.mini&&now-S.mini<300,pk=(A||mn)&&S.pick>=0?S.pick:-1,mf=pk===0;let mx=cx,ra=ROW.guard,ca=fr,my=fy;if(mn&&pk>=0){ra=ROW.punch;ca=2;mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx);my+=SP[pk][1]+8-fy;}if(A&&!out&&pk>=0&&e<1100){ra=ROW.punch;ca=e<110?1:e<700?2:3;const q=Math.min(1,e/130)*(e<700?1:Math.max(0,1-(e-700)/300));mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx)*q;my+=(SP[pk][1]+8-fy)*q;}if(out){ra=win?ROW.win:ROW.idle;ca=win?2+fr%2:0;}
  this.shade(x,mx,my+2,h*.5);if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,false);this.fig(x,S.me,ra,ca,mx,my,h*.92,mf,{blind:!(out&&win),now,a:Math.max(.62,lit),tilt:dz&&!win?dz.tilt:0,sq:dz&&!win?dz.sq:0});if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,true);
  if(A&&!out&&A.ok)this.hitFx(x,bx+(mf?1:-1)*oh*.1,by-oh*.45,e,mf);if(A&&!out&&!A.ok&&pk>=0&&e>110&&e<800)MGA.txt(x,"スカッ！",SP[pk][0],SP[pk][1]-oh*.55,24,"#c9bfe6");
  if(S.phase==="play"&&S.guess&&!calmQ())SP.forEach((p,i)=>{const b=Math.round(Math.sin(now/130+i)*3);x.fillStyle="#120c22";x.fillRect(p[0]-11,p[1]-52+b,22,12);x.fillRect(p[0]-7,p[1]-40+b,14,6);x.fillStyle="#ffd34d";x.fillRect(p[0]-8,p[1]-49+b,16,6);x.fillRect(p[0]-4,p[1]-43+b,8,6);});
  this.crowd(x,W,H,now);},
 seat(sh,id){const P=RF_SEAT[id];if(!sh||!P||sh.complete===false||!(sh.naturalWidth||sh.width))return null;if(sh._seat)return sh._seat;const u=sheetK(sh),C=128*u,c=document.createElement("canvas");c.width=C*4;c.height=C;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
  const cp=(r,q,X,Y,X2,Y2,cell,dx=0,dy=0)=>{const w=(X2-X)*u,h=(Y2-Y)*u;x.drawImage(sh,(q*128+X)*u,(r*128+Y)*u,w,h,(cell*128+X+dx)*u,(Y+dy)*u,w,h);},leg=n=>{cp(4,1,P.l,P.t,P.r||102,P.t+6,n);cp(4,1,P.l,P.t+6,102,P.h+2,n);cp(4,1,P.s,P.h+2,102,109,n);};
  cp(4,1,0,0,128,P.h+2,0);leg(0);for(const [n,f,q] of [[1,3,P.p],[2,5,P.w]]){cp(4,1,P.x-12,P.c,P.l,P.h+2,n);leg(n);cp(f,n===1?2:3,0,0,128,q[0],n,Math.round(q[1]*u)/u,q[2]);}
  leg(3);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(24,12,44,.42)";x.fillRect(C*3,0,C,C);return sh._seat=c;},
 pSea(x,W,H,now,h,s,e,out,win,fr){const S=this.st,A=S.act,t=now/1000,calm=RMK.calm(),ly=S.ly=Math.round(H*.6),wy=S.wy=Math.round(H*.76),sp=Math.min(W*.22,h*.46),ax=S.ax=W/2-sp,bx=S.bx=W/2+sp,rock=calm?0:Math.sin(t*1.1)*.012;
  const band=(Y,c)=>{x.fillStyle=c;x.fillRect(-10,Math.round(Y),W+20,H);};band(H*.69,"#3f86b8");band(H*.73,"#2f6fa8");band(H*.82,"#255a92");band(H*.92,"#1c4577");
  for(let i=0;i<34;i++){const v=(i*41%100)/100,Y=H*.7+v*H*.29,w=10+v*30,X=((i*83+t*(14+v*26)*(i%2?1:-1))%(W+80)+W+80)%(W+80)-40;x.fillStyle=i%4?"rgba(190,230,255,.55)":"rgba(255,206,150,.6)";x.fillRect(Math.round(X),Math.round(Y),Math.round(w),v>.5?4:3);}
  /* two posts hold the log over the water */for(const q of [.045,.955]){const X=Math.round(W*q);x.fillStyle="#3a2412";x.fillRect(X-10,ly-14,20,H*.32);x.fillStyle="#6b4526";x.fillRect(X-7,ly-14,14,H*.32);x.fillStyle="#8a5a30";x.fillRect(X-7,ly-14,4,H*.32);x.fillStyle="#e9d9b0";x.fillRect(X-10,ly+12,20,5);x.fillRect(X-10,ly+20,20,3);}
  let ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+2)%4,ta=(S.th||0)*.5+(S.hug&&now-S.hug<420?.22:0)+(S.hot>0&&S.ev==="wave"?.08:0),tb=calm?0:Math.sin(t*1.7+1)*.09,ya=0,yb=0,za=0,zb=0;if(S.hot>0&&S.phase==="play"&&S.ev==="fake")tb=.17+Math.sin(t*13)*.1;else if(S.hot>0&&S.phase==="play"&&S.ev!=="wave")tb=.3+Math.sin(t*22)*.02;if(S.mini&&now-S.mini<240){ra=ROW.punch;ca=2;tb=.42;}if(S.oj&&now-S.oj<420){rb=ROW.punch;cb=2;tb=-.12;}
  if(A&&!out&&e<1050){if(A.ok){ra=ROW.punch;ca=e<100?1:e<560?2:3;tb=.3+.35*Math.sin(Math.min(1,e/700)*Math.PI);}else{ta=(S.th||0)*.5+Math.sin(e/60)*.09*(1-e/1050);ra=ROW.idle;}}
  if(out){const q=Math.min(1,(S.fin||0)/.62),fall=q*q;if(win){ra=ROW.win;ca=2+fr%2;ta=0;tb=.3+fall*1.7;yb=fall*(H*.36);if(S.fin>.62)zb=1;}else{rb=ROW.win;cb=2+fr%2;tb=0;ta=-(.3+fall*1.7);ya=fall*(H*.36);if(S.fin>.62)za=1;}}
  const lg=(front)=>{x.save();x.translate(W/2,ly);x.rotate(rock);const w=W*.98,k=Math.max(8,Math.round(6.4*s));if(!front){x.fillStyle="#2a180c";x.fillRect(-w/2,-k-3,w,k*2+6);x.fillStyle="#8a5a30";x.fillRect(-w/2,-k,w,k*2);x.fillStyle="#c48a50";x.fillRect(-w/2,-k,w,Math.round(k*.55));x.fillStyle="#e8b77a";x.fillRect(-w/2,-k,w,3);x.fillStyle="#5e3a1c";x.fillRect(-w/2,Math.round(k*.6),w,Math.round(k*.4));for(let i=0;i<Math.ceil(w/58);i++){x.fillRect(-w/2+i*58+8,-1,26,3);x.fillRect(-w/2+i*58+34,-Math.round(k*.35),14,2);}/* oil */x.fillStyle="rgba(255,248,214,.75)";for(let i=0;i<6;i++){const X=((i*97+t*20)%w)-w/2;x.fillRect(X,-k+4,16,3);x.fillRect(X+20,-k+4,5,3);}}x.restore();};
  /* she sits on it: the far leg hangs behind the log, the near one in front */
  const pose=r=>r===ROW.punch?1:r===ROW.win?2:0,bob=q=>calm?0:Math.round(Math.sin(t*2.3+q)*1.2)*Math.max(1,Math.round(s)),sit=(sh,id,r,X,flip,tilt,dy,far,q)=>{const c=this.seat(sh,id),P=RF_SEAT[id];if(!c)return;const u=c.height/128,d=flip?-1:1;
   x.save();x.translate(X,ly+dy);x.rotate(tilt+rock);x.scale(d,1);if(far){x.translate(-7*s,3*s);x.rotate(calm?0:Math.sin(t*2.1+q)*.07);}else x.translate(0,Math.min(0,bob(q)));
   x.imageSmoothingEnabled=false;x.drawImage(c,(far?3:pose(r))*128*u,0,128*u,128*u,-P.x*s,(-P.h+1.5)*s-k0,h,h);x.restore();},k0=Math.max(8,Math.round(6.4*s));
  if(!za)this.shade(x,ax,wy+6,h*.4);if(!zb)this.shade(x,bx,wy+6,h*.4);
  if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,1,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,1,0);lg();if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,0,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,0,0);
  if(out&&(za||zb)){const X=zb?bx:ax,q=Math.min(1,(S.fin-.62)/.9);x.fillStyle="#e8f7ff";for(let i=0;i<16;i++){const a=i/15*Math.PI;x.fillRect(Math.round(X+Math.cos(a)*(30+q*70)-5),Math.round(wy+8-Math.sin(a)*Math.sin(q*Math.PI)*60-4),10,8);}/* she comes up again, only the head */if(q>.75){x.save();x.beginPath();x.rect(X-h*.4,wy-h*.5,h*.8,h*.5+6);x.clip();this.fig(x,zb?S.op:S.me,ROW.idle,0,X,wy+h*.62,h,!!zb);x.restore();x.fillStyle="#bfe6ff";x.fillRect(X-h*.2,wy+4,h*.4,5);}}
  if(S.hot>0&&S.phase==="play"){const u=S.hot/S.hot0,wv=S.ev==="wave",X=wv?ax+h*.02:bx-h*.06,Y=ly-h*.42;
   if(wv){/* the wave rolls in from the side of the sea and stands higher than the log when it arrives */const q=1-u,wx=ax-h*.1+(W-ax+h*.4)*u,wh=H*(.1+.2*q),z=Math.max(5,Math.round(H/90));for(let i=-9;i<=9;i++){const c=Math.cos(i/9*1.571),hh=wh*c*c,X0=wx+i*z*2.2;x.fillStyle="#2f6fa8";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),Math.ceil(hh+20));x.fillStyle="#5fb4e0";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),z*2);x.fillStyle="#fff";x.fillRect(Math.round(X0),Math.round(wy-hh-z*.6),Math.ceil(z*2.3),z);}for(let i=0;i<6;i++){x.fillStyle="#e8f7ff";x.fillRect(Math.round(wx-z*3-i*z*1.6),Math.round(wy-wh*(.96-i*.07)+Math.sin(now/60+i)*3),z,z);}}
   if(S.ev==="fake"){MGA.txt(x,"✕",X+h*.1,ly-h*.8,46,"#ffd34d");}else{this.ring(x,X,Y,18,"#fff6c8",4);this.ring(x,X,Y,18+u*46,wv?"#7ad0ff":"#ffd34d",6);}}
  if(A&&!out)if(A.ok)this.hitFx(x,bx-h*.1,ly-h*.4,e,false);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);RMU.H=0;RMU.nt=S.nt;RMK.back(S);S.done&&S.done(S.a>=this.NEED,{sc:S.sc,star:S.a>=this.NEED?S.b<2?3:S.b<this.NEED-1?2:1:0});}}};
const fkNow=o=>o.now||performance.now(),calmQ=()=>RMK.calm();

/* ---------- 3) four more chats each: the folk bouts, the province champions' group chat, small things ---------- */
const RF_CHATS={
 baibua:[
  ["rfb_group",["トーンディーさんが「北部県王者」ってLINEグループを作ったんです。五人います",["どんな話をしてるの",1,"トーンディーさん、毎日笑顔の写真を三枚送ってきます。歯が毎日白くなってて"],["ナムプンは文字も小さいの？",2,"すごく小さい字なんです！拡大しないと読めません"],["馬もグループにいるの",2,"いますよ。マーレックさんが馬のアカウントを作ったんです。アイコンは草を食べてる写真で"]],["ケーオカーンさんは毎晩、古いメッセージを消すんです。グループは清潔じゃないとって",["それで、バイブアは何を送るの",1,"ごめんなさいって送ってます …まだ何も悪いことしてないんですけど"],["仲良くやってるね",2,"はい。前はみんな怖がり合ってたのに、今はナムプリックの作り方を教え合ってます"],["そのグループに入れて",2,"トーンディーさんが、先に笑顔の写真を送ってくださいって"]]],
  ["rfb_rope",["お父さんの手縄、一組取ってあるんです。もう木みたいに硬くて",["巻いてみたら？",1,"巻いたら、ほどけなくなりました。今、親指一本で打ってます"],["お父さんは何て",2,"笑ってました。この縄、小さい頃の私のハンモックも吊ってたんですって"],["今、ほどきに行くよ",2,"…早く来てくださいね。お手洗いに行けないんです"]],["ほどけました。手に縄の跡が模様みたいに残ってて、きれいです",["痛い？",1,"痛くないです。見えない手袋をしてるみたい"],["その縄、大事にしてね",2,"はい。枕元に掛けました。お父さんのノートの隣です"],["何の模様みたい？",1,"おばあちゃんの腰巻きの模様みたい …じゃなかったら、ネーム"]]],
  ["rfb_sorry",["今日は一日「ごめんなさい」を言わないようにしてみました",["できた？",1,"七時十五分まで、もちました。サンドバッグにぶつかっちゃって"],["サンドバッグに謝ったの？",2,"サンドバッグさんは何もしてないのに、私がぶつかったんです"],["無理しなくていいよ",2,"…はい。でも、クルー・デーンが、ゴングの前に相手に謝ると、相手が困るって"]],["だから、代わりに「ありがとう」って言うことにしました。すごくいい感じです",["サンドバッグは何て？",1,"揺れて戻ってきて、私にぶつかりました。お礼を受け取ってくれたんです"],["いいね",1,"はい、今日は四十七回お礼を言いました。マリちゃんが数えてくれて"],["こちらこそ、ありがとう",2,"…はい …これは、何て返したらいいか、わかりません"]]],
  ["rfb_fog",["今朝、練習場まで霧が下りてきました。リングが全然見えません",["練習できた？",1,"できました。でも、ミットを三回蹴ってから、クルー・デーンの背中だって気づいて"],["家が恋しいの？",2,"少しだけ。実家でこんな霧の日は、お母さんがお粥を作って待っててくれるんです"],["一緒に見に行かない？",2,"はい！今、縁側にいます …たぶん縁側です。見えなくて"]],["霧が晴れました。みんな、広場の真ん中でお粥を食べてました",["誰が作ったの",2,"プロイ先輩です。お母さんの味とそっくりで。こっそり母に電話して聞いてくれたんです"],["まだある？",1,"鍋に半分あります。ふたをして、マネージャーさんの名前を書いておきました"],["クルー・デーンの背中、もう痛くない？",1,"いい蹴りだったって。点数もくれました"]]]],
 tabtim:[
  ["rft_mic",["お寺の祭りのあと、実況の仕事、もう三つも頼まれたよ！",["ギャラはいくら？",1,"パラー二かめと、ソムタム食べ放題！すぐ引き受けた！"],["試合と実況、どっちがいい？",1,"戦いながら実況しちゃだめ！？「タプティムの蹴りだよ、みんな！おおっ、タプティムくらった！」"],["ほんとにいい声だね",2,"あはは、父ちゃんも同じこと言ってた …ほんとだよ。昨日電話くれたんだ"]],["でも、ティエントーンさんからの伝言。実況が速すぎて、動きが間に合わないって",["長く話してた？",2,"その一言が十一分だよ。もち米、固くなっちゃった"],["ゆっくり実況してみたら",1,"「ティエン… トーンが… 歩いて…」だめ、あたしが先に寝ちゃう！"],["リングが恋しい？",1,"お客さんが恋しいよ。あの歓声が、耳に残ってるんだ"]]],
  ["rft_thunder",["サーイファーが夜中の二時に電話してきた。雷が鳴って眠れないって",["それで、どうしたの",2,"寝るまで、電話でモーラム歌ってあげたよ。隣の家の人も寝ちゃった"],["ほんとに雷が怖いんだ？",1,"ほんとだよ。でも誰にも言わないでね …あたし、もう七人に言っちゃったけど"],["優しいんだね",2,"ブリーラムの王者、パンチはすごいのに、心臓は米粒くらい。大好き"]],["朝になったら、トタンのおじさんが、お礼にお菓子を送ってくれたんだ",["どんなお菓子？",1,"ガラメーだよ。すごくねばねばで、ファーが半日しゃべれなかった。静かでいい！"],["あのおじさんって、結局誰なの",2,"お父さんだよ。娘を強そうに見せたくて、トタンを揺らしてるの …かわいいでしょ"],["少し取っておいてくれた？",1,"棚に取ってあるよ。「マネージャーさんの」って、棚より大きい字で書いといた"]]],
  ["rft_plara",["お寺の祭りでもらったパラーさあ… 誰かがジムの裏に動かしたんだよ。誰かなあ",["リンじゃない？",1,"当たり！リン、匂いが三十メートル届くって測ってた。地図まで作って"],["ふたはちゃんと閉めた？",1,"閉めたよ！ …今朝、アリシアが「何の香水ですか」って聞くまではね"],["白状しなよ",2,"マネージャーさんでしょ！足跡見たもん！あはは、怒ってないよ"]],["今夜は、みんなにパラー入りのソムタムを作るよ。仲良くなれるように",["アリシア、食べられる？",2,"三皿も食べたよ！そのあと、かめに一回謝ってた"],["唐辛子は何本？",1,"マネージャーさんのは二本。ファーは九本。「辛くない」って言ってたけど、目が真っ赤だった"],["楽しみに待ってるね",2,"あたしの隣に座ってね。席取ってあるから。もち米にいちばん近いとこ"]]],
  ["rft_step",["ジムの前で子どもに蹴りを教えてたら、その子がご飯の鍋を蹴っちゃった",["ご飯、こぼれた？",1,"こぼれてない！蹴りが正確すぎて、ふたがぴったり閉まったんだよ。天才！"],["教えるの、大変？",2,"大変じゃないよ。昔、父ちゃんがニン兄ちゃんにこうやって教えてた。あたし、鶏小屋の裏からこっそり見てたんだ"],["いい先生だね",2,"…昔は、あたしに教えてくれる人がいなかったから。だから、みんなに教えたいんだ"]],["その子に聞かれたんだ。「タプティムお姉ちゃん、女の人のほうが、男の人より強く蹴れる？」って",["何て答えるの？",2,"あのサンドバッグに聞いてごらんって言っといた …破れてるやつ"],["もちろんだよ",1,"でしょ！そしたらその子、動画でニン兄ちゃんに聞いたの。兄ちゃん、その子をブロックした！あはは"],["その子は運がいいね",2,"あたしも運がいいよ …教えられる練習場があるんだもん"]]]],
 alicia:[
  ["rfa_blind",["ニッパヤシのムエタイを見てから、目を閉じていろいろ試してるんです",["何をしたの",1,"お化粧です …ミントがまだ笑ってます"],["気をつけてね",2,"はい、ドアにぶつかって「サイン、いかがですか」って言っちゃいました"],["何が聞こえた？",2,"みんなの足音です。ファーは走る、プロイは足を引きずる、リンは十歩ごとに止まる …あなたは、私の部屋の前だと静かに歩くんですね"]],["誰にも顔を見られていないと、いつもよりよく動ける気がします。不思議ですね",["変じゃないよ",2,"…はい。いつもは相手より先に、カメラの数を数えてるんです"],["じゃあ、電気を消して練習する？",1,"試しました。クルー・デーンが階段から落ちました"],["顔も素敵だと思うよ",1,"お上手ですね。目隠ししてますから、あなたが赤くなってるのは見えませんよ"]]],
  ["rfa_fruit",["マンクットさんから果物が十二箱届きました。一つ一つに食べる日が書いてあります",["言うとおりにしたほうがいいよ",2,"はい。マリはランブータンを三時間早く食べて、今、後悔してます"],["こっちの分もある？",1,"ありますよ。「マネージャーさんへ。いちばん疲れた日に食べてください」。日付は書いてありません"],["リュウガンも叩くの？",1,"リンがもう三百粒叩きました。まだ規則性が見つからないそうです"]],["子どもの頃、果物を食べるのは撮影現場だけでした。プラスチックの",["本当に？",1,"本当です。一回かじりました。そのテイク、本当に使われたんですよ"],["今日は思いっきり食べて",2,"はい！マンゴスチンを食べすぎて、指が全部紫です。カメラマンさん、びっくりしますかね"],["むいてあげようか？",2,"…一つだけ、お願いします。残りは自分で練習したいんです"]]],
  ["rfa_book",["メーマイさんの新しい指南書が届きました。128ページに私の絵があります",["きれいに描けてる？",1,"蹴られたときの線画です。「やってはいけない例」って書いてあります"],["誇らしい？",2,"うれしいです！いつもは顔だけ載るのに、この本には足も載りました"],["そのページにサインして",2,"いいですよ。「直しました」って書きますね"]],["イーセーオの詩もおまけについてきました。全然読めません",["読むの、手伝おうか？",1,"ミントが読んでくれました。それからミント、二日間スパンブリーの人になってます"],["歌ってみて",2,"「あー… うぃん… おーい…」ポップスより難しいです！"],["コンサートで歌いなよ",1,"考えてるところです。イーセーオのリミックス。メーマイさんがダンサーをやりたいそうです"]]],
  ["rfa_monkey",["ジョートーンさんが遊びに来ました。そしたら、サングラスが六つ消えました",["猿？",1,"はい。今、屋根に猿が六匹います。全員、私より決まってます"],["ジョートーンは何て？",1,"「私の猿じゃない」って。猿の一匹が、彼女に手を振ってました"],["新しいのを買おうか？",2,"いいんです …でも、一緒に選びに行ってくれるなら、うれしいです"]],["猿が一匹、サングラスを返しに来ました。代わりにスマホを持って行きました",["まずいね",1,"配信してます。視聴者四万人。昨日の私の配信より多いんです"],["誰が取り返しに行ったの",2,"チャバーです。バナナを出して、二分間黙って見つめ合って、猿が降参しました"],["今、誰のスマホで話してるの",1,"ミントのです …ミントは猿の配信を見てます"]]]],
 chaba:[
  ["rfc_oil",["…台所の油、全部なくなった",["丸太に塗ったんでしょ？",2,"…ちがう …ちがわない …一本ぜんぶ"],["買ってくるよ",1,"…二本 …一本は、料理用"],["ほかに何に塗ったの",1,"…階段の手すり …すべる …まだ下りてこないで"]],["…ファー、下りるの速かった …今までで、いちばん",["ファーは大丈夫？",1,"…大丈夫 …また上って、六回すべってる"],["チャバー！",2,"…拭いた …ごめん …一段だけ、残した"],["バランスの練習？",2,"…うん …家では、舟の上でやる …ここは、舟がない。階段だけ"]]],
  ["rfc_puppet",["…タルンが、影絵の人形くれた。私に似てる",["何てしゃべるの",1,"…しゃべらない …ほんとに、私みたい"],["見せて",1,"…（無表情の人形がイカを持っている写真） …イカのほうが、顔より似てる"],["動かしてみて",2,"…動かした。人形が「マネージャーさん、やさしい」って …私じゃない。人形が言った"]],["…マリが借りてった。人形、一日中しゃべってる",["何てしゃべってるの",1,"…「チャバーはみんなが大好き」 …言っていいって、言ってない"],["本当にそうなの？",2,"…人形が言った …でも、間違ってない"],["返してもらう？",1,"…まだ、マリが遊んでていい …人形のほうが、私より話すの上手"]]],
  ["rfc_oyster",["…ナーンロムから電話 …二時間。まだ切れない",["何の話？",1,"…貝の話 …それと、別の貝の話"],["チャバーもしゃべってる？",2,"…「うん」って、百十回言った …私と話すの、楽しいって"],["切ってもいいんだよ",1,"…切れない …やっと、ふたが開いたところ"]],["…新しいジムで寂しくないかって、聞かれた",["それで、寂しい？",2,"…ここは、波みたいにうるさいって答えた …よく眠れる"],["何て答えたの？",1,"…「うん」 …寂しくないほうの、うん。あの子、聞き分けた"],["遊びにおいでって誘ったら",1,"…誘った …貝、何袋持ってくか、聞かれた"]]],
  ["rfc_hair",["…サミラーが、くしをくれた。髪がかわいそうだって",["もうとかした？",1,"…くし、折れた …髪の勝ち"],["そのままの髪でいいよ",2,"…うん …海風が、とかしてくれる"],["マリに手伝ってもらう？",1,"…マリが十四本に編んだ …イカみたい"]],["…家に帰りたかったら、人魚の髪をなでるといいって。帰れるから",["帰りたいの？",2,"…遊びに行きたい …帰りたい、じゃない …ちがう言葉"],["一緒に遊びに行く？",2,"…行く …ジムの車で …いちばん水がきれいなとこ、連れてく"],["もうなでた？",1,"…自分の髪を、なでた …今は、ここにいたい"]]]]};
if(typeof CHAT!=="undefined"&&typeof RW_CHATS!=="undefined")for(const c in RF_CHATS){CHAT[c]=CHAT[c]||[];RF_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=2+i*2,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}
