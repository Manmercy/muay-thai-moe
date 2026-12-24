/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      All four share ONE timing gauge (one tap a turn, first to three). No new menu, stat or currency. Once won, it is done.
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
/* her own line on the result card, beside our fighter's */
function rfFace(d){return `<i class="rf-face" style="background-image:url(${ASSET}rgp_${d}_sheet.webp)" aria-hidden="true"></i>`;}
if(typeof resultHTML==="function"&&!window.__rfRes){window.__rfRes=1;const _r=resultHTML;
  const wrap=function(){const h=_r.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return h;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);
    const row=`<div class="ctip hersay rf-say">${rfFace(d)}<span><b>${esc(rfWho(G,d))}:</b> ${esc(U.rfSay)}</span></div>`;
    const i=h.indexOf('<ul class="insight">'),j=h.indexOf('<div class="rs3">'),k=i>=0?i:j;return k<0?h:h.slice(0,k)+row+h.slice(k);}catch(e){return h;}};
  resultHTML=wrap;try{window.resultHTML=wrap;}catch(e){}}

/* ---------- 2) four folk bouts, one gauge ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"カートチュアック（縄巻きムエタイ）",ev:"ポーイのお祭り",
  ask:["バイブアが部屋の扉をノックした。手には大きな木綿の縄の束","baibua:happy:今夜、ポーイのお祭りがあるんです！昔の手縄ムエタイですよ。グローブの代わりに、手に縄を巻くんです …でも見世物なので、軽く打つだけ。本気じゃありませんから"],
  arr:["おじさんが座って、一周ずつゆっくりきつく縄を巻いてくれた。昔は一時間もかけて巻いたそうだ。見物人はご飯を二皿食べながら待てたという","baibua:happy:トーンディーさんが待ってますよ。左手の縄、相変わらず半分切れてます"],
  tip:"矢印が左右に動く。金色のところで押そう。先に三回当てたほうが勝ち",hit:["当たり！縄がぱちんと鳴った","縄巻きのおじさんがうなずいた","バイブアが代わりに、トーンディーに謝っている"],miss:["空振り！縄が一周ほどけた","トーンディーが白い歯で笑った","おじさんがため息をついて、巻き直してくれた"],
  prize:"特大の豚皮スナック。腰の高さまである",
  win:{kati:"おじいちゃんが子どもの頃、こういう縄の巻き方を見せてくれたんです …最後の結び目、まだ覚えてますよ",mali:"マリの手、ミイラみたいです～！王者のミイラ！",rin:"縄を巻くのに二十三分、試合は二分。割に合います",ploy:"グローブがないと、一発ごとに考えてから打つことになる …こういうのもいいね",fah:"かっこいい！？写真撮った！？もう一回撮って！さっき目つぶってた！"},
  lose:{kati:"縄がほどけちゃいました… 片方、自分で巻いてみたんです。やってみたくて",mali:"負けちゃったのは、マリが豚皮スナックばっかり見てたからです～",rin:"縄がほどけません …はさみをください",ploy:"トーンディーは一生これをやってきたんだから。負けても恥ずかしくないよ",fah:"縄が滑ったの！ …言い訳じゃないんだからね！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"昔のムエタイ「虎の尾引き」",ev:"お寺の祭り",
  ask:["お寺の境内から、ケーンと太鼓の音がする。タプティムがマイクを持って現れた","tabtim:happy:今夜はお寺の祭りだよ！サコンナコーンの昔のムエタイがあるんだ。踊りながら、曲に合わせて打つの。虎の尾引きの技もあるよ …実況はあたし！"],
  arr:["選手二人が境内を回りながら踊った。ケーンに合わせて、三歩ずつゆっくりと。お年寄りたちも立ち上がり、列になって踊り出す","tabtim:happy:おおっと～！あちらのコーナーは、メコンの美女ティエントーン！踊りは亀みたいにゆっくりだけど、パンチは軽くないよ、みんな！"],
  tip:"矢印がケーンに合わせて、速くなったり遅くなったりする。金色のところで押そう",hit:["おおっと～！まともに入った！最前列のおばあちゃんのキンマが飛んだ！","虎の尾引き、きれいすぎ！ケーンの人が音を外した！","踊りもきれい、パンチも当たる！村長がお嫁に来てくれって！"],miss:["おおっと～！空振り！空気が痛がってるよ、みんな！","一拍目のはずが、三拍目を踊ってる！","ティエントーンが動いた！ …動いてる …まだ動いてる …当たっちゃった！"],
  prize:"大きなかめのパラー。ふたは二重にぴったり",
  win:{kati:"踊りながら戦うの、ワイクルーより難しいです。でも楽しい！",mali:"マリ、踊れるようになりました～！さっきおばあちゃんに教わったんです。おばあちゃんのほうが、マリよりずっと上手でした",rin:"ケーンの拍は数えられました …足が勝手に動いたのは認めます。命令してません",ploy:"虎の尾引きは、低くして待つ …ヒザが少し文句を言ってたけど、やってよかった",fah:"ファー、踊れないから！ …さっきのは、きれいによろけただけ！"},
  lose:{kati:"タプティム先輩の実況ばっかり聞いてて… おかしくて、打てませんでした",mali:"ティエントーンさん、遅すぎて、マリ、待ってるうちに寝ちゃいました～",rin:"遅すぎて、計算が丸二秒ずれました",ploy:"落ち着いてるほうに負けた …当然だね",fah:"負けたのは、曲がよかったからだもん！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"ニッパヤシのムエタイ",ev:"縁日",blind:1,
  ask:["アリシアが、目隠しをおでこに巻いたまま部屋に入ってきた","alicia:happy:縁日にニッパヤシのムエタイがあるんです！二人とも目隠しをして、床に乾いたヤシの葉を敷きつめて、葉っぱの音で相手の場所を当てるんですって。チョンブリーのほうで大人気らしいですよ"],
  arr:["リングの床は乾いたヤシの葉だらけ。踏むたびにぱりっと鳴る。見物人がみんなで方向を教えてくれた。全員まちがっていた","alicia:happy:マンクットさんも目隠ししました …今、リングの柱を叩いてます。この柱は熟してるって"],
  tip:"目隠しをすると、金色に近づくと矢印が消える。「ぱりっ」という音を聞いて、タイミングを計って押そう",hit:["当たった！ …本当にマンクットさんに当たった","ぱりっ… ぱんっ！見物人が大歓声","すごく耳がいいですね！とアリシアが拍手した"],miss:["リングの柱を打った。柱は何も悪くない","審判に当たった。審判いわく、もう慣れたそうだ","マンクットとすれ違って、別々のコーナーへ行ってしまった"],
  prize:"大きなドリアン。「明日食べて」と書いてある",
  win:{kati:"目を閉じると、本当によく聞こえます。マネージャーの応援も聞こえました",mali:"マリ、審判さんに二回も抱きついちゃいました。相手だと思って～",rin:"ヤシの葉の一歩は、だいたい〇・五秒鳴ります …この競技、好きです",ploy:"見えないのもいいね。誰に見られてるか、気にしなくていいから",fah:"ファー、一発目から当てたもん！ …柱を打ったあとの一発目！"},
  lose:{kati:"リングの外まで歩いて行っちゃいました。つくね団子の屋台がありました",mali:"マリ、一ラウンドずっとマンクットさんに背中向けてたんですか～",rin:"リングの柱には、謝っておきました",ploy:"誰？リングのそばでお菓子食べてたの …ぱりぱりって、ずっとそこから聞こえてたよ",fah:"誰よ、左って言ったの！誰の左よ！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海のムエタイ",ev:"浜辺の祭り",sea:1,
  ask:["チャバーが部屋の前に黙って立っていた。手にはサラダ油の瓶","chaba:happy:…海のムエタイ。水の上の丸太に、またがる。先に落ちたら負け …この瓶、丸太に塗る。すべるように"],
  arr:["水の上に渡した丸太が一本。チャバーはとても丁寧に油を塗った。丁寧すぎるほどに","chaba:happy:…サミラーが向こう側。髪を守る帽子、三枚重ね"],
  tip:"丸太がゆらゆら揺れる。矢印が丸太の真ん中の金色に来たら押そう。金色はだんだん狭くなる",hit:["サミラーが傾いた！でも、先に帽子を押さえた","丸太の下の魚が逃げていった","チャバーが一回うなずいた。とてもいい、という意味だ"],miss:["丸太がつるつるだ。誰が油を塗ったんだ …チャバーはよそを向いた","四十五度傾いた。まだ落ちない！","ちょうど波が来た。誰のせいでもない"],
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
  playScene([...rfT(X.ask),rfN(`${X.name} · 楽しい見世物試合。けがなし、戦績にも入らない · 誰を出す？`,{choice:[...L.slice(0,4).map(f=>({t:`派遣：${f.name}`,fx:()=>{pick=f.id;}})),{t:"今夜は休ませて",then:[rfN("祭りの音楽が、夜遅くまで部屋にかすかに聞こえていた")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 勝ち！賞品は${X.prize}`:`${f.name} 負け。でも、勝ったほうより大きな拍手をもらった`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` ホテルまでみんなで笑いっぱなし · 士気 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* one gauge for all four: a pointer sweeps the bar, one tap a turn, first to three */
const RF_GAME={st:null,
  css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk{background:#120c22}#rgfolk .mbox{gap:10px}#rgfolk canvas{display:block;width:100%;aspect-ratio:16/10;border:3px solid #6b4a32;background:#120c22;image-rendering:pixelated}
#rgfolk .fhud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;font-weight:700}#rgfolk .fhud span:last-child{text-align:right}#rgfolk .fpip{display:inline-flex;gap:3px;vertical-align:middle;margin:0 4px}#rgfolk .fpip i{width:12px;height:12px;background:#3a2f55;box-shadow:inset 0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}
#rgfolk .fbar{position:relative;height:34px;background:#2a1d3a;border:3px solid #6b4a32;overflow:hidden}#rgfolk .fbar u{position:absolute;top:0;bottom:0;background:#d99a1c;box-shadow:inset 0 0 0 3px #ffe08a;text-decoration:none}
#rgfolk .fbar b{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#fff;box-shadow:0 0 0 2px #120c22}#rgfolk .ftxt{min-height:3em;margin:0;text-align:center;display:grid;place-items:center}@media (min-width:900px) and (min-height:620px){#rgfolk .mbox{width:min(980px,94vw,calc((100dvh - 300px)*1.6))}}#rgfolk .fbig{width:100%;min-height:60px;font-size:20px;touch-action:manipulation}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgfolk");},
  open(r,id,done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgfolk";el.className="mgame";document.body.appendChild(el);}
    this.st={r,id,done,X:RF_FOLK[r],a:0,b:0,n:0,phase:"intro",txt:"",act:null};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0});this.turn();}else if(a==="end")this.close();};
    el.onpointerdown=e=>{if(e.target.closest("[data-hit]")){e.preventDefault();this.hit();}};},
  pips(n,c){return `<em class="fpip ${c}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</em>`;},
  zw(n){const S=this.st;return S.X.sea?Math.max(.17,.27-.025*n):S.X.blind?.25:Math.max(.2,.26-.015*n);},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.id],op=rfWho(G,S.X.dest).split(" ")[0];
    el.innerHTML=`<div class="mbox px"><h2>${esc(S.X.name)}</h2><div class="fhud"><span>${esc(f.name)}${this.pips(S.a,"a")}</span><small>先に3回当てたら勝ち</small><span>${this.pips(S.b,"b")}${esc(op)}</span></div>
      <canvas id="rfcv" width="640" height="400" aria-label="${esc(S.X.name)}"></canvas>
      <div class="fbar" id="rfbar"><u id="rfz"></u><b id="rfm" style="left:0"></b></div>
      <p class="ftxt" id="rftxt" aria-live="polite">${esc(S.phase==="intro"?S.X.tip:S.txt)}</p>
      ${S.phase==="intro"?`<button class="btn primary fbig" data-rf="go">はじめる ▸</button>`:S.phase==="end"?(S.a>=3?`<button class="btn primary fbig" data-rf="end">賞品を受け取る ▸</button>`:`<button class="btn primary fbig" data-rf="again">もう一回</button><button class="btn" data-rf="end">ここまでにする</button>`):`<button class="btn primary fbig" data-hit="1">パンチ！</button>`}</div>`;
    this.zone();this.loop();},
  zone(){const S=this.st,z=document.getElementById("rfz");if(!z)return;const w=this.zw(S.n);if(S.z==null)S.z=.5-w/2;z.style.left=S.z*100+"%";z.style.width=w*100+"%";},
  /* where the pointer is: isan walks unevenly like the khaen, the sea rocks like a swing */
  pos(t){const S=this.st,per=(S.X.blind?2100:S.X.sea?1900:1750)-S.n*70,u=(t/per)%2,v=u<1?u:2-u;
    if(S.r==="isan")return Math.max(0,Math.min(1,v+.09*Math.sin(v*Math.PI*4)));if(S.X.sea)return .5-.5*Math.cos(u*Math.PI);return v;},
  turn(){const S=this.st;if(!S)return;S.phase="play";const w=this.zw(S.n);S.z=S.X.sea?.5-w/2:.18+Math.random()*(.64-w);S.t0=performance.now();S.act=null;S.txt=S.X.blind?"ヤシの葉の音を聞いて…":"タイミングを待って…";S.sweep=0;this.draw();},
  loop(){const S=this.st,k=S.lk=(S.lk||0)+1;const tk=()=>{if(this.st!==S||S.lk!==k)return;const now=performance.now();
      if(S.phase==="play"){const t=now-S.t0;S.m=this.pos(t);const m=document.getElementById("rfm");if(m){m.style.left=S.m*100+"%";const w=this.zw(S.n),near=S.X.blind&&S.m>S.z-.1&&S.m<S.z+w+.1;m.style.opacity=near?0:1;if(near!==S.near){S.near=near;const tx=document.getElementById("rftxt");if(tx&&S.X.blind){tx.textContent=near?"ぱりっ… ぱりっ…":"ヤシの葉の音を聞いて…";if(near&&AU.sfx)AU.sfx("ui");}}}
        if(t>9000){this.grade(false);return;}}
      this.paint(now);requestAnimationFrame(tk);};tk();},
  hit(){const S=this.st;if(!S||S.phase!=="play"||performance.now()-S.t0<180)return;const w=this.zw(S.n);this.grade(S.m>=S.z-.012&&S.m<=S.z+w+.012);},
  grade(ok){const S=this.st;S.n++;if(ok)S.a++;else S.b++;S.phase="show";S.act={ok,t:performance.now()};const L=ok?S.X.hit:S.X.miss;S.txt=L[((ok?S.a:S.b)-1)%L.length];AU.sfx&&AU.sfx(ok?"level":"miss");
    const m=document.getElementById("rfm");if(m)m.style.opacity=1;const t=document.getElementById("rftxt");if(t)t.textContent=S.txt;this.el().querySelectorAll(".fpip").forEach((p,i)=>[...p.children].forEach((c,j)=>c.classList.toggle("on",j<(i?S.b:S.a))));
    const b=this.el().querySelector("[data-hit]");if(b)b.disabled=true;
    S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=3||S.b>=3){S.phase="end";S.txt=S.a>=3?(S.X.sea?"ざぶん！サミラーが水に落ちた！":"勝った！"):(S.X.sea?"ざぶん！こっちが先に落ちた！":"今回は負け。でも、観客がもう一回と言っている");this.draw();}else this.turn();},1350);},
  paint(now){const S=this.st,cv=document.getElementById("rfcv");if(!cv)return;const x=cv.getContext("2d"),W=640,H=400,X=S.X;x.imageSmoothingEnabled=false;const bg=img(X.bg);
    if(bg.complete&&bg.naturalWidth){const r=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*r,h=bg.naturalHeight*r;x.drawImage(bg,(W-w)/2,(H-h)/2,w,h);}else{x.fillStyle="#120c22";x.fillRect(0,0,W,H);}
    const me=sheetFor(G.F[S.id]),op=img(`rgp_${X.dest}_sheet.webp`),A=S.act,e=A?now-A.t:9999,fr=Math.floor(now/260)%4,end=S.phase==="end",win=S.a>=3;
    if(X.blind){for(let i=0;i<46;i++){const a=(i*83)%W,b=318+(i*37)%78;x.fillStyle=["#8a7a3a","#a8944a","#6f6230"][i%3];x.fillRect(a,b,44,6);x.fillStyle="#574d26";x.fillRect(a+6,b+6,30,2);}}
    let foot=372,h=250,ax=W*.36,bx=W*.64;
    if(X.sea){for(let y=300;y<H;y+=6){x.fillStyle=(y/6)%2?"#2f6fa8":"#3a82bd";x.fillRect(0,y,W,6);}for(let i=0;i<14;i++){x.fillStyle="#bfe6ff";x.fillRect((i*97+now/40)%W,312+(i*29)%80,26,3);}foot=338;ax=W*.33;bx=W*.67;}
    const rock=X.sea?Math.sin(now/420)*.03:0;let ra=ROW.guard,ca=fr,rb=ROW.guard,cb=fr,da=0,db=0,ta=0,tb=0,ya=0,yb=0;
    if(A&&e<1100&&!end){if(A.ok){ra=ROW.punch;ca=e<140?1:e<700?2:3;db=e>140?Math.min(26,(e-140)/6):0;tb=X.sea&&e>140?.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}else{rb=ROW.punch;cb=e<140?1:e<700?2:3;da=e>140?-Math.min(26,(e-140)/6):0;ta=X.sea&&e>140?-.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}}
    if(end){if(win){ra=ROW.win;rb=ROW.idle;}else{rb=ROW.win;ra=ROW.idle;}if(X.sea){if(win)yb=400;else ya=400;}}
    if(rfDance(S)&&!A){da+=Math.sin(now/500)*10;db-=Math.sin(now/500+1)*10;}
    const who=(sh,row,col,cx,flip,tilt,dy,bob)=>{x.save();x.translate(cx,foot+dy);x.rotate(tilt+rock);drawFrame(x,sh,row,col,0,0,h,flip);if(X.blind&&!end&&row!==ROW.win){const s=h/128,k=flip?-1:1;x.fillStyle="#c8283c";x.fillRect(k>0?-20*s:-24*s,-(120.3-42)*s,44*s,11*s);x.fillStyle="#8a1a2a";x.fillRect(k>0?-20*s:-24*s,-(120.3-51)*s,44*s,2*s);}x.restore();};
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#3a2412";x.fillRect(-W*.46,-13,W*.92,26);x.restore();}
    who(me,ra,ca,ax+da,false,ta,ya);who(op,rb,cb,bx+db,true,tb,yb);
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#8a5a30";x.fillRect(-W*.46,-9,W*.92,18);x.fillStyle="#c48a50";x.fillRect(-W*.46,-9,W*.92,5);x.fillStyle="#5e3a1c";for(let i=0;i<9;i++)x.fillRect(-W*.44+i*66,3,30,3);x.restore();
      if(end){const cx=win?bx:ax,q=Math.min(1,(now-(A?A.t:now)-1350)/500);x.fillStyle="#e8f7ff";for(let i=0;i<14;i++){const a=i/14*Math.PI;x.fillRect(cx+Math.cos(a)*90*Math.max(.3,q)-5,350-Math.sin(a)*70*Math.max(.3,q),10,10);}}}
    if(A&&!end&&e>120)pfxDraw(x,"crit-hit",A.ok?bx+db-40:ax+da+40,foot-h*.5,e-120,1.5,!A.ok);
    if(A&&!end&&e>120&&e<420){const cx=(A.ok?bx+db-40:ax+da+40);x.fillStyle="#fff3b0";for(let i=0;i<8;i++){const a=i/8*Math.PI*2,q=18+(e-120)/7;x.fillRect(cx+Math.cos(a)*q-5,foot-h*.5+Math.sin(a)*q-5,10,10);}}},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done(S.a>=3);}}};
const rfDance=S=>S.r==="isan";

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
