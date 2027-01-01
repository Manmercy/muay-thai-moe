/* ================= Grandpa Chai's dream stairs (Man, 31 Dec 2026: "take everybody, then choose who boxes; 50 floors, bosses from Grandpa's memory, other fighters in between, start over every month";
   "make it fun and pretty; stars between the floors, by how well it went") =================
   Fifty rings on one winding stair, five times of Grandpa's life, ten rings each. The whole camp runs up together (the picture is src/stair.js); the player picks who boxes on each ring.
   - Health carries from ring to ring; the end of each time gives it all back. A girl who loses falls asleep. Resting gives everything back at any moment, for the price of the newest lesson.
   - Losing never sends anybody down. A new REAL month (Thai time) starts the stairs again with another order of opponents, the same for every camp.
   - Three stars a ring: won, three quarters of her health left, knocked out. They lie on the steps up to the next ring and open the chests of the month.
   - Grandpa gives one lesson of three every five rings. Outfits, titles and Grandpa's stories stay for good.
   - Strength per ring is fixed; it does not follow the player's team (Man's rule).
   State: G.dstair (G.dream belongs to the girls' own dream funds and to the hidden 12-floor version of 17 Dec, which is not read any more). */
const DR_SCHOOL={
 temple:{n:"お寺のムエタイ",d:"通常ルール"},
 kad:{n:"カートチュアック（縄巻きムエタイ）",d:"どの武器も強くなるが、両者とも疲れやすい",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"チャイヤー流",d:"ガードが固く、攻撃が入りにくい",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"コラート流",d:"大振りが重いが、疲れやすい",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"ロッブリー流",d:"よけるのがうまく、カウンターが鋭い",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"ターサオ流",d:"速いローキック",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"クラビー・クラボーン",d:"間合いが遠く、こちらのキックとヒザが入りにくい",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"相撲",d:"ロープに押しこむ。ヒザとヒジが両者とも強くなる",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 judo:{n:"柔道",d:"懐で投げる。ヒザとヒジが両者とも強くなる",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 kendo:{n:"剣道",d:"間合いが遠く、こちらのキックとヒザが入りにくい",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 capo:{n:"カポエイラ",d:"動きが読みにくく、よくかわす",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"カンフー",d:"速いカウンターパンチ",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"ボクシング",d:"パンチが重い。キックは両者とも弱くなる",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"空手",d:"一撃が重い",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"黄金時代の大舞台",d:"達人、決して折れない心",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"ムエタイ四流派",d:"ラウンドごとに流派を替える。ガードが固くカウンターが鋭い",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 mirror:{n:"心の影 ",d:"本人とまったく同じ戦い方",weak:null},
 chai:{n:"シリチャイ流",d:"じいちゃんは孫の技を全部覚えている",foe:{prep:.03,ctr:.02},weak:null}};
/* the five times: background, boss, and the people one meets on the way (name, school, style, sprite, new colour of a red kit) */
const DR_N=50,DR_SEG=10;
const DR_CH=[
 {n:"若き日のじいちゃんのお寺ムエタイ",bg:"bg_dream_1.webp",boss:["荒くれ拳のスア","kad","pressure","dr_tiger"],foes:[["棍棒拳のメーデーン","temple","power","npc1"],["ヤシの実を蹴る娘","temple","footwork","npc3"],["北寺の闘鶏","temple","pressure","rooster1"],["南寺の闘鶏","temple","counter","rooster3"],["荷車引きの母水牛","temple","inside","bull1"],["寺裏のリケー女優","temple","counter","npc4",290],["剛腕のカノムクロック売り","kad","power","npc5",130],["長太鼓の娘","temple","pressure","npc9"],["足の速い寺の子","kad","footwork","npc11"],["縁日の水牛","kad","inside","bull2"]]},
 {n:"ムエタイ四流派",bg:"bg_dream_2.webp",boss:["四流派の大師範","all4","counter","dr_fourlines"],foes:[["チャイヤーのペット師","chaiya","counter","rgp_surat"],["コラートのヒン師","korat","power","rgp_khonkaen"],["ロッブリーのトーン師","lopburi","footwork","rgp_lopburi"],["ターサオのケーオ師","thasao","pressure","rgp_uttaradit"],["鉄壁のチャイヤー門下","chaiya","inside","rgp_chumphon"],["大振りのコラート門下","korat","pressure","rgp_ubon"],["すり抜けるロッブリー門下","lopburi","counter","rgp_suphan"],["ローキックのターサオ門下","thasao","footwork","rgp_lampang"],["双ヒジのチャイヤー門下","chaiya","counter","rgp_nakhonsi"],["せっかちなコラート門下","korat","power","rgp_buriram"]]},
 {n:"異国の武術",bg:"bg_dream_3.webp",boss:["全流派のチャンピオン","kad","power","dr_allstyle"],foes:[["酔拳の姐さん","kungfu","counter","dr_drunk"],["黒帯の女侍","karate","power","dr_karate"],["巨体のヨコ水牛","sumo","inside","bull3"],["カポエイラのパウラ","capo","footwork","dr_capo"],["ボクサーのジェニー","boxing","pressure","dr_boxing"],["クラビー・クラボーンの師範","krabi","footwork","dr_krabi"],["足払いの阿妹","kungfu","footwork","dr_wushu"],["マニラの闘鶏","boxing","pressure","rooster2"],["投げっぱなし柔道娘","judo","inside","dr_judo"],["竹刀の剣士","kendo","counter","dr_kendo"]]},
 {n:"黄金時代の大舞台",bg:"bg_dream_4.webp",boss:["大舞台の王","gold","counter","dr_king"],foes:[["飛びヒザの女神","gold","inside","npc13"],["ハイキックの女王","gold","footwork","npc7"],["風を切る左","gold","power","npc9"],["天を揺るがすバックヒジ","gold","counter","npc6"],["不屈の雌獅子","gold","pressure","npc11"],["大舞台の黄金鶏","gold","counter","rooster5"],["メインの黒い赤尾","gold","footwork","rooster4"],["メインの女帝","gold","inside","npc8"],["リングサイドの人気者","gold","pressure","npc2"],["ヒット&アウェイの名人","gold","footwork","npc10",280]]},
 {n:"夢の頂",bg:"bg_dream_5.webp",boss:["若き日のチャイ","chai","pressure","dr_chai"],foes:[]}];
/* what a boss says while she waits on her ring */
const DR_BOSS_LINE={"荒くれ拳のスア":"チャイ！前は逃げやがったが、今日は孫を代わりによこしたのか","四流派の大師範":"四方のムエタイはすべてワシの中にある。どの負け方がいいか選べ",
 "全流派のチャンピオン":"中国の拳、日本の蹴り、相撲の押し。全部そろってるぞ","大舞台の王":"若いチャイが俺のリングに上がったのは一度きり。どっちが勝ったか覚えてるか","若き日のチャイ":"来たか、孫よ。じいちゃんに見せてくれ。うちのジムがどこまで来たのか","若き日のデーン":"チャイ師匠の一番弟子はここだ！会いたけりゃ俺を倒していけ！"};
/* strength per ring: a first-year camp gets stuck around ring 10, a fifth-year one around 35–40, the top is for those who can beat Ladda (checked with bots, tools/dream-bot.js) */
const DR_T=[[1,6.8],[5,9.8],[10,13.2],[15,15.4],[20,18],[30,23],[40,26.8],[49,28.8],[50,29.2]];
const drT=n=>{for(let i=1;i<DR_T.length;i++)if(n<=DR_T[i][0]){const [a,x]=DR_T[i-1],[b,y]=DR_T[i];return x+(y-x)*(n-a)/(b-a);}return DR_T[DR_T.length-1][1];};
/* Grandpa's lessons, one of three every five rings; they stay until the month ends or the camp takes a rest */
const DR_BOON={
 breath:{n:"深く息を吸え",d:"全員の体力がすぐに35%回復",ic:"s_breath",now:1},
 jab:{n:"最初のパンチを当てろ",d:"パンチ+8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"首まで蹴り上げろ",d:"キック+10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"ヒザはじいちゃんの宝物",d:"ヒザ+10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"ヒジは鋭く",d:"ヒジ+10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"かわしてから返せ",d:"カウンター率+3%",ic:"defense",fx:{ctr:.03}},
 heart:{n:"心が倒れなければ、体も倒れない",d:"最初の負けは眠らず体力25%で残る",ic:"heart",one:1},
 calm:{n:"焦るな",d:"疲労のたまり方が半分",ic:"tape",one:1},
 rice:{n:"大鍋のお粥",d:"眠っている全員が体力50%で起きる",ic:"p_bowl",now:1,need:(G,D)=>drTeam(G).some(f=>D.sl[f.id])},
 cheer:{n:"夢の応援団",d:"試合前の準備+3%",ic:"p_mic",fx:{prep:.03}},
 short:{n:"速戦速決",d:"通常の階は2ラウンドだけ",ic:"bell",one:1},
 school:{n:"同じ流派",d:"有利なスタイルの子は全攻撃+8%",ic:"g_book",one:1}};
const DR_CHEST=[[30,{coin:15}],[60,{dust:20}],[90,{coin:30}],[120,{dust:40}],[150,{coin:60}]];
const DR_MILE={20:{out:"ladder"},30:{title:"チャイじいちゃんの孫"},40:{out:"ladgold"},50:{title:"夢のリングの後継者"}};
const DR_HP2=.75,DR_TRIES=3; /* a boss keeps her wounds while up to three of ours box her one after the other */
/* Man, 31 Dec 17:30: "a fun story; let us understand Grandpa Chai better, know him better". Ten chapters he tells himself, one every five rings, one line at a time,
   told against himself: every one holds something he was wrong about. They answer the scenes of src/chai.js from his side (canon: claude/character-bible-update-2026-12-30.md, part 1).
   who: p Grandpa · s Grandma Siri · otherwise the name. The last chapter asks the player a question */
const DR_WHO={p:"チャイじいちゃん",s:"シリばあちゃん",t:"スア",k:"校長先生",a:"全流派のチャンピオン",r:"リングの王",d:"若き日のデーン",y:"若き日のチャイ",n:"記者"};
const DR_TALE={
 5:{t:"借り物のパンツ",pic:1,L:[["p","初めてリングに上がった夜、わしは十六。戦いたかったわけじゃない。人が足りなかっただけじゃ"],["p","パンツは隣の兄さんからの借り物で、二つも大きい。片手でガード、もう片手はパンツを押さえとった"],["p","相手の名はスア。水がめみたいな体でな。わしのパンツを見て笑いおった"],["p","三ラウンド目、あいつが笑うのをやめた。それでわしは倒れた"],["p","目を覚ますと、枕元におかゆが一杯。誰が置いたのか…そのときは知らんかった"]]},
 10:{t:"はじめてのおかゆ",pic:2,L:[["p","十年たって知った。あのおかゆを置いてくれたのは、スアだったんじゃ"],["t","腹の音がゴングよりうるさかったんでな。耳ざわりだったのよ"],["p","「まず飯を食え、恨むのはそれからだ」と言われた。おかげで、誰かを恨む暇は一度もなかった"],["p","その朝、古いグローブ一組を抱えて三等列車に乗った。よその土地の戦い方が見たくてな"],["p","どこへ行っても腹をすかせた者ばかり。拳より、あいつの言葉のほうをよく使ったわい"]]},
 15:{t:"柵の外のベンチ",pic:"fence",L:[["p","四流派すべてを学びたかったが、入門の金がない。だから柵にしがみついて見とった"],["p","中で蹴れば、わしも外で蹴る。バナナの木が三本折れた"],["k","初日から気づいておった。だから毎日少しずつ声を大きくして教えた"],["p","五日目、柵の外にベンチが置いてあった。誰も何も言わんかった"],["p","だから自分のジムを持ったとき、門にかんぬきは付けなかった。柵の外に誰かおるかもしれんからな"]]},
 20:{t:"もち米十九袋",pic:"mango",L:[["p","二十歳の年、負け続けて飯も食えんかった。マンゴーもち米の売り子が、一袋差し出してくれた"],["s","ツケでいいわ。勝ったら払いに来て"],["p","わしは負け続け、ツケは十九袋。ばあさんは一袋ごとに紐に結び目を作っとった"],["p","なぜ他の店で食わんのかと聞かれた。他の店は叱ってくれんからじゃ"],["p","翌年、勝った。リングの真ん中に呼んで払った。指輪でな"],["s","で、残りの十八袋は？"]]},
 25:{t:"金は友だちの腹の中",pic:3,L:[["p","金を出してくれる人がいて、年に何度も海外で試合をした。柔道、中国拳法、ボクシング、みんなと会った"],["p","終わればみんな同じように口が切れとる。だから一緒に飯を食いに行った"],["p","東京のチームは負けて飯代もなかった。わしのファイトマネーで全員に食わせた"],["p","拳の言葉は国ごとに違う。じゃが、腹の鳴る音は世界じゅう同じじゃ"],["p","家に帰ると、ばあさんに金はと聞かれた。友だちの腹の中じゃと答えた"]]},
 30:{t:"スノードーム",pic:"home",L:[["p","あの遠征で残った金で買えた土産はひとつ。スノードームじゃ"],["s","お米は火曜日からないの"],["p","そのとき初めて、首飾りがないのに気づいた。子どもの米のために質に入れたんじゃ"],["p","ばあさんは一言も責めなかった。スノードームを振って「きれいね。食べられないけど」とだけ"],["p","世界じゅうを助けて回ったのに、わが家の火曜日だけは助けられんかった"]]},
 35:{t:"もう一本のほうき",pic:"broom",L:[["p","ジムが有名になったころ、記者が来てオーナーはいるかと聞いた。わしは破れたシャツで庭を掃いとった"],["p","留守じゃと答えて、もう一本のほうきを渡した"],["n","庭を半分掃いたところで、誰と話しているのかやっと気づきました"],["p","優勝カップはどこかと聞かれた。子どもらの母親の家じゃ。パンツを洗う人が飾るもんじゃろ"],["p","謙虚な人だと記事に書かれた…本当は、カップを磨くのが面倒だっただけじゃ"]]},
 40:{t:"一生に一度の大舞台",pic:4,L:[["p","バンコクの大舞台に立ったのは一度きり。照明がまぶしくて客が見えんかった"],["p","五ラウンドが終わり、上がったのは相手の手。わしは少し長く立ちすぎた"],["p","悲しかったんじゃない。聞いとったんじゃ。最上段で、もち米売りがひとり、わしの名を叫んどった"],["p","あの夜の金だけは配れんかった。ばあさんに先に取られたからな"],["s","川沿いの土地を買っといたわ。草を刈ってきなさい"],["p","そこが、今のシリチャイジムじゃ"]]},
 45:{t:"デーンの最初の一歩",pic:"steps",L:[["p","デーンのやつは、わしが一人で賊の一味に立ちはだかったと話したがる"],["p","わしの脚が震えてランタンがちらつき、賊が何人もいると勘違いしたことは、絶対に言わん"],["p","医者は、脚は元どおりには動かんと言った。わしはミットを構えた。「なら、違う使い方をすればいい」"],["p","最初の蹴りであいつは転び、わしも転んだ。ばあさんが見に来るまで笑ったわい"],["d","どうやって恩を返せばいいかって聞いたら、師匠は「まず飯を食え」って"],["p","あいつは四十年食い続けて、まだ腹いっぱいにならん"]]},
 50:{t:"聞きそびれた人",pic:5,L:[["p","世界じゅうの人に、飯は食ったかと聞いてきた"],["p","じゃが、ボクシングをしたいかと、一度も聞かなかった者がひとりおる"],["p","十一戦九勝。わしは誇らしすぎて、あの子が一試合も好きじゃなかったことに気づかんかった"],["p","お前の父さんじゃ"],["p","今度こそ、聞くべき相手に聞こう…お前は本当に、このジムをやりたいか",[["やりたい","なら、わしは安心して眠れる"],["まだわからない","それでいい。わしも答えられたのは四十のときじゃ。ゆっくり考えろ"]]],["p","どう答えてもいい…まずは飯を食え、孫よ"]]}};
const DR_TALES=Object.keys(DR_TALE).map(Number);
const drTalePic=q=>`dream_story_${q}.webp`;
/* the first time somebody of Grandpa's past stands in the way, the two of them talk over our heads (once for good) */
const DR_TALK={
 open:[["p","おお、来たか孫よ。靴を脱げ、階段は掃いたばかりじゃ"],["p","ここは五十階。どの階にも、わしが昔出会った者がおる"],["p","わしを倒した者、飯を食わせてくれた者。一晩で両方やった者もおる"],["p","子どもらを連れて挨拶してこい。拳でな。それが一番の礼儀じゃ"]],
 dr_tiger:[["t","チャイ！あのパンツ、持ち主に返したのか！"],["p","返したとも…ちょっと破れとったがな"],["t","今日は孫をよこしたか。いいぞ！前は笑い足りなかったからな"],["p","右の拳に気をつけろよ、孫。あの味は今でも忘れられん"]],
 dr_fourlines:[["k","四方のムエタイはすべてワシの中にある。どの負け方がいいか選べ"],["p","師匠、バナナの木三本分、まだ借りたままです"],["k","帳面につけてある。孫に払ってもらおう"]],
 dr_allstyle:[["a","中国の拳、日本の蹴り、相撲の押し。フルセットだぜ！"],["p","この若いの、道場を九つ渡り歩いたそうじゃ。ひとつでも卒業したんか"],["a","…ただいま在学中です"]],
 dr_king:[["r","チャイが俺のリングに上がったのは一度きり。どっちが勝ったか覚えてるか"],["p","覚えとるとも。あの夜のファイトマネーで川沿いの土地が買えた。お前のベルトで何が買えた？"],["r","…"],["p","見たか、孫よ。負ける夜さえ間違えなければ、ジムがまるごと手に入る"]],
 dr_daeng:[["d","チャイ師匠の一番弟子はここだ！会いたけりゃ俺を倒していけ！"],["p","デーン、ヒザはもういいのか"],["d","夢の中じゃ痛くないっす、師匠！"]],
 dr_chai:[["y","来たか。うちのジムがどこまで来たか、見せてみろ"],["p","あれはわしじゃ。手加減ってものを、まだ誰にも教わっとらんころのな"],["y","孫だからこそ、本気でいく"],["p","孫よ…先に謝っておくぞ"]]};
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"この拳…じいちゃんが教えたやつじゃないか",ploy:"お前さんは、じいちゃんが手紙を出した子だな…とうとう来てくれたか",mali:"このガードの固さ、チャイヤー流だな",
 baibua:"このヒジ…じいちゃんがクアンムアンのリングで打ち合ったのと同じランナー流だ",tabtim:"長い蹴りで間合いを保つ…じいちゃんもこれで脚が青あざだらけになったもんだ",
 alicia:"重い拳と接近戦…本物のロッブリー流だ。じいちゃんはまだ覚えてるぞ",chaba:"かわしては攻め続ける…南の海風だ。じいちゃんはあそこで3晩続けてリングに上がった"};
const DR_CHAI_DEF="この技はデーンのヤツが教えたんだな";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["起きな、孫よ。ニワトリが鳴いたぞ","あの夏、お前さんがカティをどぶに落としたとき、じいちゃんは一晩じゅう笑ってたよ","ジムの帳簿はちゃんとつけるんだぞ。じいちゃんは一度もできなかった","朝ごはんも食べるんだぞ、孫よ。仕事に夢中で忘れるな","デーンのヤツはまだ頑固か？あいつのヒザを見てやってくれ","このジムはもうじいちゃんのものじゃない。お前さんのものだ",
 "体育館の屋根は左の隅が雨漏りしてるんだ。じいちゃん、直す時間がなくてな","デーンおばさんのカノムクロックは相変わらずうまいか","カティに伝えてくれ。じいちゃんはあの子を引き取ったことを一度も後悔してないって",
 "じいちゃんも昔は大一番の前に眠れなかった。恥ずかしがることはない","棚の古いグローブ、もう捨てていいぞ…いや、まだ捨てるな","おやすみ、孫よ。今夜はちょっと顔を見に来ただけだ",
 "ランタンの話をしたこと、デーンには内緒じゃぞ","あの四十組のグローブな…車のことは、まだちょっぴり惜しい","ばあさんが聞いとるぞ。残りの十八袋は誰が払うんじゃと"];


/* ---------- the state ---------- */
const drMonth=()=>{const d=hnTh();return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0");};
const drDays=()=>{const d=hnTh();return Math.max(1,Math.ceil((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-d.getTime())/864e5));};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function drS(G){const D=G.dstair=G.dstair||{best:0,paid:{},story:{},titles:[]},k=drMonth();
  if(D.k!==k){D.was=D.k&&D.fl?{fl:D.fl,st:drStars(D)}:null;Object.assign(D,{k,fl:0,st:{},hp:{},sta:{},sl:{},hu:{},bo:[],pick:null,hurt:null,ch:{},nb:0});}
  return D;}
const drStars=D=>Object.values(D.st||{}).reduce((n,s)=>n+s,0);
function drTeam(G){return ladRoster().filter(f=>f.canon||f.id==="prod_B").sort((a,b)=>ovr(b.a)-ovr(a.a));}
const drAwake=(G,D)=>drTeam(G).filter(f=>!D.sl[f.id]);
const drHp=(D,id)=>D.hp[id]==null?1:D.hp[id];
const drPart=n=>Math.min(DR_CH.length-1,Math.floor((Math.max(1,n)-1)/DR_SEG));
/* one ring; the order of the month is the same for every camp */
function drFloor(G,n){const D=drS(G),seed=[...D.k].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),ch=drPart(n),C=DR_CH[ch],i=(n-1)%DR_SEG,boss=i===DR_SEG-1;let f;
  if(boss)f=C.boss;
  else if(ch<4){const r=drRng(seed+ch*977),L=C.foes.slice();for(let q=L.length-1;q>0;q--){const w=Math.floor(r()*(q+1));[L[q],L[w]]=[L[w],L[q]];}f=L[i];}
  else if(i<4){const B=DR_CH[i].boss;f=[B[0]+"(再戦)",B[1],B[2],B[3]];}
  else if(i===4)f=["若き日のデーン","gold","pressure","dr_daeng"];
  else{const L=CANON_IDS.filter(id=>["kati","mali","rin","ploy","fah"].includes(id)&&G.F[id]),r=drRng(seed+4e3),q=Math.floor(r()*L.length),id=L[(q+i)%L.length]||"kati";f=["心の影 "+(G.F[id]||{name:"カティ"}).name,"mirror",G.F[id]?fightStyle(G.F[id]):"counter",id,null,1];}
  return {n,ch,boss,name:f[0],sch:f[1],sty:f[2],spr:f[3],hue:f[4],shade:f[5],t:+(drT(n)+(!boss&&i===4?.4:0)).toFixed(2),seed:(seed+n*7919)>>>0,ro:boss?5:3};}
const drCur=G=>{const D=drS(G);return UI.drRe&&UI.drRe<=D.fl?UI.drRe:Math.min(DR_N,D.fl+1);};
const drRo=(D,fl)=>fl.boss?5:D.bo.includes("short")?2:3;
/* a shadow of one of the girls: her own sheet, painted over with the night */
function drShade(id){const k="drsh_"+id+"_sheet.webp";if(IMGS[k])return "drsh_"+id;const s=img(spriteFile(id+"_sheet"));if(!s.complete||!s.naturalWidth)return id;
  const c=document.createElement("canvas");c.width=s.naturalWidth;c.height=s.naturalHeight;const x=c.getContext("2d");x.drawImage(s,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(30,12,66,.72)";x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="lighter";x.globalAlpha=.16;x.drawImage(s,0,0);IMGS[k]=c;return "drsh_"+id;}
/* who has a painted face: the people of Grandpa's memory, and the shadows (the girl herself, darkened) */
const DR_POR={dr_tiger:1,dr_fourlines:1,dr_allstyle:1,dr_king:1,dr_chai:1,dr_daeng:1};
const drFacePic=fl=>fl.shade?fl.spr+"_angry":DR_POR[fl.spr]?"npc_"+fl.spr:"";
const drFace=fl=>{const k=drFacePic(fl);return k?`<img class="dfa${fl.shade?" shd":""}" src="${ASSET}${k}_face.webp" alt="" onerror="this.remove()">`:"";};
function drFoe(G,D,fl,last){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;if(fl.sch==="chai"&&last&&G.F[last])sty=fightStyle(G.F[last]); /* Young Chai boxes in the style of the girl we send */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const id="q_lad_dream",o=baseFighter(id,{name:fl.name,full:fl.name,div:"X",camp:"quest",color:fl.sch==="chai"?"#c8a24a":fl.shade?"#6a4bd0":"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  o.sprite=fl.shade?drShade(fl.spr):fl.spr;if(fl.hue!=null)o.tintHue=fl.hue;
  o.fstyle=sty;o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;o.facePic=drFacePic(fl);o.lvl=powLv(o);G.F[id]=o;return id;}
function drFx(D,f,fl){const fx={dmg:{},hit:{}},S=DR_SCHOOL[fl.sch];for(const k of D.bo){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  if(D.bo.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* each school is a ring rule of the fight engine (the hook of the old tower) */
for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
TIER.dream={name:"チャイじいちゃんの夢の階段",win:0,lose:0,rep:0,off:1};

/* ---------- one bout ---------- */
const drStarOf=(win,hp,ko)=>win?1+(hp>=DR_HP2?1:0)+(ko?1:0):0;
/* the bout itself: fills in the state and says what happened; it draws nothing */
function drSettle(G,n,id,F){const D=drS(G),fl=drFloor(G,n),win=ladWin(F)==="A",hp=win?Math.max(.05,ladHp(F,"A")):0,ko=win&&ladKO(F),st=drStarOf(win,hp,ko),E={n,id,win,ko,hp,st,got:[],cards:[],spr:fl.spr};
  D.nb=(D.nb||0)+1;D.sta[id]=Math.min(40,(D.sta[id]||0)+(D.bo.includes("calm")?3:6));
  if(win){D.hp[id]=hp;D.hurt=null;const was=D.st[n]||0,t0=drStars(D);if(st>was)D.st[n]=st;E.was=was;const t1=drStars(D);
    if(n===D.fl+1){D.fl=n;E.up=1;const c=4+2*fl.ch+(fl.boss?20:0);
      if(!D.paid[n]){D.paid[n]=1;shopGain(G,"tower",c);E.got.push(["sp_coin",c]);if(fl.boss){const u=10+5*fl.ch;G.dust=(G.dust||0)+u;E.got.push(["sp_dust",u]);}}
      if(n>(D.best||0)){D.best=n;const M=DR_MILE[n];if(M){if(M.out)E.cards.push({t:"out",k:M.out});if(M.title&&!(D.titles||[]).includes(M.title)){(D.titles=D.titles||[]).push(M.title);if(!G.ptitle)G.ptitle=M.title;E.cards.push({t:"title",v:M.title});}}}
      if(fl.boss){E.boss=1;D.hp={};D.sta={};D.sl={};D.hu={};for(const f of drTeam(G))f.morale=Math.min(100,(f.morale||70)+2);}
      if(DR_TALE[n]&&!D.story["f"+n]){D.story["f"+n]=1;E.cards.unshift({t:"story",n});}
      if(n%5===0&&n<DR_N)D.pick=drDeal(G,D,n);}
    for(const [q,g] of DR_CHEST)if(t0<q&&t1>=q&&!D.ch[q]){D.ch[q]=1;if(g.coin){shopGain(G,"tower",g.coin);E.got.push(["sp_coin",g.coin,"chest"]);}if(g.dust){G.dust=(G.dust||0)+g.dust;E.got.push(["sp_dust",g.dust,"chest"]);}}}
  else{const left=F?Math.max(.05,ladHp(F,"B")):1;
    if(D.bo.includes("heart")&&!D.hu[id]){D.hu[id]=1;D.hp[id]=.25;E.held=1;}else{D.hp[id]=0;D.sl[id]=1;}
    if(fl.boss){const H=D.hurt&&D.hurt.n===n?D.hurt:{n,k:0};H.k++;H.hp=left;D.hurt=H.k>=DR_TRIES?null:H;if(!D.hurt)E.fresh=1;}
    if(!drAwake(G,D).length)E.out=1;}
  if(E.cards.length)D.show=(D.show||[]).concat(E.cards); /* kept in the save: closing the window or the game during the run does not lose them */
  if(typeof popT==="function")popT("dream_bout",{feat:"dream",floor:n,part:fl.ch+1,boss:!!fl.boss,school:fl.sch,win,stars:st,style:G.F[id]?fightStyle(G.F[id]):null,ovr:G.F[id]?+ovr(G.F[id].a).toFixed(1):null,hp_left:Math.round(hp*100),quick:!!UI.drRunning,again:!E.up&&win,lessons:D.bo.length});
  return E;}
function drFight(G,n,id,live,cb){const D=drS(G),k0=D.k,f=G.F[id],fl=drFloor(G,n);ladClean(G);const foe=drFoe(G,D,fl,id);f.__ladHp=drHp(D,id);f.__ladSta=Math.round(D.sta[id]||0);f.__ladFx=drFx(D,f,fl);if(fl.boss&&D.hurt&&D.hurt.n===n)G.F[foe].__ladHp=D.hurt.hp;
  LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;const end=F=>{LAD_RULE=null;LAD_BG=null;let E=null;try{if(drS(G).k===k0)E=drSettle(G,n,id,F);/* the real month turned during the bout: that stair is gone */else{UI.drRe=null;D.was=null;toast("新しい月、新しい階段！");}}finally{ladClean(G);}cb(E);};
  try{ladBout(id,foe,drRo(D,fl),!!live,"dream",end);}catch(e){console.error("dream",e);LAD_RULE=null;LAD_BG=null;ladClean(G);cb(null);}}
/* how strong one of ours really is: her stats, and from the second year the edge her skills give (the same measure the bout offers use). It takes a while to work out,
   so a girl nobody has measured yet counts by her stats until the small steps below are through */
const drPow=(G,f)=>ovr(f.a)+(f.vet||0)+((G.season||1)>=2&&_edge[f.id]?_edge[f.id].v:0);
function drWarm(G){if((G.season||1)<2||UI.drWarm)return;const L=drTeam(G).filter(f=>!_edge[f.id]);if(!L.length)return;UI.drWarm=1;let g=null,ch=0;const go=()=>{const t=performance.now();while(performance.now()-t<7){if(!g){const f=L.shift();if(!f||!UI.modal||UI.modal.type!=="dream"){UI.drWarm=0;if(ch&&UI.modal&&UI.modal.type==="dream"&&!UI.drEvs)render();return;}g=edgeRun(f);ch=1;}if(g.next().done)g=null;}setTimeout(go,16);};setTimeout(go,900);}
/* what that means for the player */
const drTag=d=>d<-1?["やさしい","easy"]:d<1.5?["互角",""]:d<3.5?["むずかしい","hard"]:["とても難しい","hard"];
/* who to send when nobody is chosen: whoever has the best mix of strength, health and the right style */
function drScore(G,D,fl,f){const S=DR_SCHOOL[fl.sch]||{};return drPow(G,f)+(S.weak&&fightStyle(f)===S.weak?1:0)-(1-drHp(D,f.id))*7-(D.sta[f.id]||0)*.04;}
const drBest=(G,D,fl)=>drAwake(G,D).sort((a,b)=>drScore(G,D,fl,b)-drScore(G,D,fl,a))[0]||null;
const drSel=(G,D,fl)=>{const s=UI.drSel&&G.F[UI.drSel];return s&&s.camp==="player"&&!D.sl[s.id]&&drTeam(G).some(f=>f.id===s.id)?s:drBest(G,D,fl);};
function drGo(G,live){const D=drS(G);if(UI.drBusy||D.pick)return;const n=drCur(G),fl=drFloor(G,n),f=drSel(G,D,fl);if(!f)return;UI.drBusy=1;
  const go=()=>{if(live)UI.modal=null;
  drFight(G,n,f.id,live,E=>{UI.drBusy=0;save();UI.modal={type:"dream"};if(E)drShow(E);render();});};
  const B=live&&typeof DMV!=="undefined"&&DMV[fl.spr];if(B){dmWarm(fl.spr);dmPlay(fl.spr,B.m[B.m.length-1],{intro:1,T:1750,sub:`階 ${n}`,title:fl.name,say:fl.sch==="chai"?DR_CHAI_LINE[f.id]||DR_CHAI_DEF:fl.boss?DR_BOSS_LINE[fl.name]||"":""},go);}else go();}
/* rings far below the team are run through, up to the next lesson */
const DR_EASY=2;
function drCanRun(G,D){if(D.pick||UI.drRe||D.fl>=DR_N)return false;const f=drBest(G,D,drFloor(G,D.fl+1));return !!f&&drHp(D,f.id)>=.45&&drPow(G,f)>=drFloor(G,D.fl+1).t+DR_EASY;}
function drRun(G){const D=drS(G);if(UI.drBusy||!drCanRun(G,D))return;const L=[];UI.drRunning=1;let g=0;
  while(!D.pick&&D.fl<DR_N&&g++<DR_SEG&&drCanRun(G,D)){const n=D.fl+1,f=drBest(G,D,drFloor(G,n));let E=null;drFight(G,n,f.id,false,x=>{E=x;});if(!E)break;L.push(E);if(!E.win)break;}
  UI.drRunning=0;if(typeof popT==="function")popT("dream_quick",{feat:"dream",from:L.length?L[0].n:null,to:D.fl,n:L.length});save();if(L.length)drShow(L);render();}
function drRest(G){const D=drS(G),lost=D.bo.pop()||null;D.hp={};D.sta={};D.sl={};D.hu={};D.hurt=null;if(typeof popT==="function")popT("dream_rest",{feat:"dream",floor:D.fl+1,lost});save();return lost;}
/* ---------- lessons ---------- */
function drDeal(G,D,n){const r=drRng((drFloor(G,n).seed^((G.seed||1)*2654435761))>>>0),K=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(G,D))return false;if(k==="breath"&&n%DR_SEG===0)return false;return !b.one||!D.bo.includes(k);}),o=[];while(o.length<3&&K.length)o.push(K.splice(Math.floor(r()*K.length),1)[0]);return o;}
function drTake(G,k){const D=drS(G);if(!D.pick||!D.pick.includes(k))return;if(k==="breath")for(const f of drTeam(G)){if(!D.sl[f.id])D.hp[f.id]=Math.min(1,drHp(D,f.id)+.35);}
  else if(k==="rice"){for(const id in D.sl)if(D.sl[id]){D.sl[id]=0;D.hp[id]=.5;D.sta[id]=0;}}
  else D.bo.push(k);D.pick=null;if(typeof popT==="function")popT("dream_boon",{feat:"dream",boon:k,floor:D.fl});try{AU.sfx("whup");}catch(e){}save();render();}

/* ---------- the window: the stair fills it, one small panel lies on it ---------- */
const drPic=(k,c)=>`<i class="dpi${c?" "+c:""}">${PIC(k)}</i>`;
/* cards that come after the run: a story of Grandpa's, an outfit, a title */
const drWait=G=>{const D=drS(G);if(D.show){D.show=D.show.filter(c=>c.t!=="story"||DR_TALE[c.n]);if(!D.show.length)delete D.show;}return D.show&&D.show.length?D.show.slice():null;};
function drShow(E){const L=[].concat(E);UI.drSel=null;UI.drEvs=L;stPlay(L,()=>{const l=L[L.length-1];UI.drEvs=null;UI.drCards=drWait(G);UI.drLn=0;UI.drAns=null;UI.drNote=l.win?(L.length>1?{t:"run",n:L.length,st:L.reduce((a,e)=>a+Math.max(0,e.st-(e.was||0)),0)}:null):{t:l.out?"out":l.held?"held":l.fresh?"fresh":"lost",id:l.id,n:l.n};if(l.win&&UI.drRe)UI.drRe=null;render();});}
/* the words over the run: the ring, the new time, what was won */
function drBig(E){const fl=drFloor(G,E.n),nx=E.up&&E.n<DR_N?drPart(E.n+1):fl.ch,got=E.got.map(([k,n,c])=>`<span>${c?s2Pic("sp_chestx","mid"):""}${s2Pic(k,"mid")}+${n}</span>`).join("");
  return `${E.up?E.n>=DR_N?"<b>夢の頂上だ!</b>":nx!==fl.ch?`<small>時代 ${nx+1}</small><b>${esc(DR_CH[nx].n)}</b>`:`<b>フロア ${E.n}</b>`:`<b>${E.st>(E.was||0)?"星を獲得!":"星は増えず"}</b>`}${got?`<em>${got}</em>`:""}`;}
/* Grandpa looks over the edge of the panel when it is him who speaks */
const drGp=()=>`<span class="dgp" aria-hidden="true"><img src="${ASSET}npc_puchai.webp" alt=""></span>`;
const drStarRow=(s,c)=>`<span class="dst3${c?" "+c:""}">${[0,1,2].map(i=>`<i class="${i<s?"on":""}">${PIC("star")}</i>`).join("")}</span>`;
function drChip(f,D,fl,sel){const S=DR_SCHOOL[fl.sch]||{},out=!!D.sl[f.id],hp=Math.round(drHp(D,f.id)*100),good=!out&&S.weak&&fightStyle(f)===S.weak;
  return `<button class="dch${sel?" on":""}${out?" out":""}${good?" good":""}" data-act="drsel" data-v="${f.id}" aria-pressed="${sel}" ${out?"disabled":""}><span><img src="${faceSrc(f.id,out?"sad":hp<35?"flustered":"happy")}" alt="" onerror="this.onerror=null;this.src='${faceSrc(f.id,"happy")}'">${good?`<em>有利</em>`:""}${out?`<em class="z">睡眠</em>`:""}</span><b>${esc(f.name)}</b><u class="${hp<35?"lo":hp<65?"md":""}"><s style="width:${out?0:hp}%"></s></u></button>`;}
function dreamHTML(){const D=drS(G),st=drStars(D),n=drCur(G),fl=drFloor(G,n),mv=!!UI.drEvs,top=D.fl>=DR_N&&!UI.drRe;
  if(!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&!UI.drRe){const T=D.tk||{},k=!T.open?"open":DR_TALK[fl.spr]&&(fl.boss||fl.spr==="dr_daeng")&&!T[fl.spr]?fl.spr:null;if(k){UI.drCards=[{t:"talk",k}];UI.drLn=0;UI.drAns=null;}}
  const shown=mv?UI.drEvs[0].n-1:D.fl,s0=mv?st-UI.drEvs.reduce((a,e)=>a+(e.win?Math.max(0,e.st-(e.was||0)):0),0):st;
  const head=`<div class="dst-top"><h2>${UI.drInfo?"賞品と思い出":`フロア <b>${Math.max(0,shown)}</b><small>/${DR_N}</small>`}</h2><button class="dst-st" data-act="drinfo" aria-label="賞品と星を見る">${drPic("star")}<b>${s0}</b><small>/150</small></button></div>`;
  let p="";
  if(mv)p="";
  else if(UI.drInfo)p=drInfoHTML(D,st);
  else if(UI.drCards&&UI.drCards.length)p=drCardHTML(UI.drCards[0]);
  else if(D.pick)p=`<div class="dsh pick">${drGp()}<h3>どの教えをもらう?</h3><div class="dbs">${D.pick.map(k=>{const b=DR_BOON[k];return `<button class="dbn" data-act="drtake" data-v="${k}">${drPic(b.ic,"big")}<b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}).join("")}</div></div>`;
  else if(top)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">${st>=150?"星をすべて集めました":`あと ${150-st} 個の星が残っています。階をタップして取りに戻ろう`}</p>${st>=150?"":drMissHTML(D)}<div class="dft"><button class="btn gold" data-act="closeModal">ジムに戻る</button></div></div>`;
  else{const T=drTeam(G),aw=drAwake(G,D);
    if(!T.length)p=`<div class="dsh"><p class="dn">今は戦える子がいません。けがが治るか、ジムに戻ってからまた来よう</p><div class="dft"><button class="btn gold" data-act="closeModal">ジムに戻る</button></div></div>`;
    else if(!aw.length)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">みんな眠ってしまった。ひと休みしたら続きから · 階: ${n}</p><div class="dft"><button class="btn" data-act="closeModal">ジムに戻る</button><button class="btn gold" data-act="drrest">起きた! 続ける</button></div>${drLostNote(D)}</div>`;
    else{const f=drSel(G,D,fl),S=DR_SCHOOL[fl.sch]||{},c=drTag(fl.t-drPow(G,f)),re=!!UI.drRe,run=drCanRun(G,D),had=D.st[n]||0,hu=fl.boss&&D.hurt&&D.hurt.n===n?D.hurt:null,N=UI.drNote,hurtAny=T.some(q=>D.sl[q.id]||drHp(D,q.id)<.995);
      const note=N&&N.t!=="run"&&G.F[N.id]?`<p class="dn bad">${N.t==="held"?`${esc(G.F[N.id].name)}の心は折れない。まだ戦える!`:N.t==="fresh"?`もう${DR_TRIES}人が挑戦した。ボスの体力が全回復`:`${esc(G.F[N.id].name)}は眠ってしまった。ほかの子を送ろう`}</p>`:"";
      p=`<div class="dsh"><div class="dfo">${drFace(fl)}<div><b>${fl.boss?drPic("qz_crown"):""}${esc(fl.name)}</b><small>${esc(S.n||"")}${S.weak?` · 苦手${esc(FSTYLE[S.weak]||"")}`:""} · ${drRo(D,fl)}ラウンド</small></div><span class="dcp ${c[1]}">${c[0]}</span></div>
        ${hu?`<u class="dbh"><s style="width:${Math.round(hu.hp*100)}%"></s><em>ボス体力 ${Math.round(hu.hp*100)}% · あと ${DR_TRIES-hu.k}人</em></u>`:""}
        <div class="dgo"><span class="${had>=1?"on":""}">${PIC("star")}勝利</span><span class="${had>=2?"on":""}">${PIC("star")}体力75%</span><span class="${had>=3?"on":""}">${PIC("star")}KO</span></div>${note}
        <div class="dtm" data-sk="drtm">${T.map(q=>drChip(q,D,fl,q.id===f.id)).join("")}</div>
        <div class="dft">${re?`<button class="btn" data-act="drre" data-v="0">上の階へ</button>`:hurtAny?`<button class="btn drr${UI.drRestAsk?" ask":""}" data-act="drrest">${UI.drRestAsk?`「${esc(DR_BOON[D.bo[D.bo.length-1]].n)}”?`:"休む"}</button>`:""}${run?`<button class="btn" data-act="drrun">一気に登る</button>`:`<button class="btn" data-act="drgo" data-v="sim">結果だけ</button>`}<button class="btn gold" data-act="drgo" data-v="live">試合開始!</button></div></div>`;}}
  const say=!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&DR_BOSS_LINE[fl.name]&&!UI.drHush?`<p class="dsay">${DR_BOSS_LINE[fl.name].split(" ").map(w=>`<span>${esc(w)}</span>`).join(" ")}</p>`:"";
  return `<div class="dst${mv?" mv":""}${UI.drInfo?" inf":""}"><canvas data-dst aria-hidden="true"${mv?' data-act="drskip"':""}></canvas>${head}<div class="dst-big" aria-live="polite"></div>${say}${p}</div>`;}
const drLostNote=D=>D.bo.length?`<p class="dn sm">いちばん新しい教えが消えます: ${esc(DR_BOON[D.bo[D.bo.length-1]].n)}</p>`:"";
/* rings below that still miss a star */
const drMissHTML=D=>{const L=[];for(let i=D.fl;i>=1;i--)if((D.st[i]||0)<3)L.push(i);return L.length?`<div class="dms" data-sk="drms">${L.map(i=>`<button data-act="drre" data-v="${i}" aria-label="戻るフロア ${i}"><b>${i}</b>${drStarRow(D.st[i]||0)}</button>`).join("")}</div>`:"";};
function drInfoHTML(D,st){const M=[[20,"ladder"],[40,"ladgold"]].map(([n,k])=>`<li class="${outfitOk(G,null,k)?"got":""}"><button data-act="opv" data-v="ladder,ladgold" data-i="${n===20?0:1}" aria-label="リングで見る">${`<canvas width="112" height="112" data-dro="${k}"></canvas>`}</button><b>フロア ${n}</b><small>${esc(OUTFITS[k].name)}</small></li>`).join("")+`<li class="${D.best>=DR_N?"got":""}"><span class="${D.best>=DR_N-1?"":"who"}"><img src="${ASSET}npc_dr_chai_fight.webp" alt=""></span><b>フロア ${DR_N}</b><small>${D.best>=DR_N-1?"若き日のチャイ":"頂上で待つのは?"}</small></li>`;
  return `<div class="dsh dinf"><div class="dif" data-sk="drif"><ul class="dmi">${M}</ul>
    <div class="s2ch dci"><u class="s2bar"><s style="width:${Math.min(100,Math.round(st/150*100))}%"></s></u>${DR_CHEST.map(([q,g])=>`<span class="${D.ch[q]?"got":""}" style="left:${q/150*100}%">${s2Pic(D.ch[q]?"sp_chestx":"sp_chest","mid")}<small>${q}</small><b>${s2Pic(g.coin?"sp_coin":"sp_dust")}${g.coin||g.dust}</b></span>`).join("")}</div>
    ${D.bo.length?`<h3>身につけた教え</h3><div class="dbo">${D.bo.map(k=>`<span>${drPic(DR_BOON[k].ic)}${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:""}
    ${drMissHTML(D)?`<h3>星3つがまだの階</h3>${drMissHTML(D)}`:""}
    <h3>おじいちゃんの話</h3><div class="dst5">${DR_TALES.map(n=>D.story["f"+n]?`<button data-act="drread" data-v="${n}">${drPic("g_book")}${esc(DR_TALE[n].t)}</button>`:`<span>${drPic("g_book")}到達：階 ${n}</span>`).join("")}</div>
    <p class="dn sm">ジム全員で登れます。体力は10階ごとのボスを倒すまで回復しません · 負けても下の階には落ちません · 新しい階段まで ${drDays()}日</p></div>
    <div class="dft"><button class="btn gold" data-act="drinfo">階段に戻る</button></div></div>`;}
/* a chapter or a talk, one line at a time: who speaks, what he says, on to the next */
const drLines=c=>c.t==="story"?DR_TALE[c.n].L:DR_TALK[c.k];
function drSayHTML(c){const L=drLines(c),i=Math.min(UI.drLn||0,L.length-1),l=L[i],A=l[2],an=A&&UI.drAns!=null?A[UI.drAns]:null,w=l[0],ask=A&&!an,face=w==="p"?`<img class="dfa gp" src="${ASSET}npc_puchai.webp" alt="">`:{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]?`<img class="dfa" src="${ASSET}npc_${{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]}_face.webp" alt="" onerror="this.remove()">`:"";
  return `<div class="dsl w-${w}" aria-live="polite">${face}<div><small>${esc(DR_WHO[w])}</small><p>${esc(an?an[1]:l[1])}</p></div></div><div class="dft"><span class="dsn" aria-hidden="true">${L.map((_,q)=>`<i class="${q<=i?"on":""}"></i>`).join("")}</span>${ask?A.map((q,n)=>`<button class="btn ${n?"":"gold"}" data-act="drans" data-v="${n}">${esc(q[0])}</button>`).join(""):`${i<L.length-1?`<button class="btn dsk" data-act="drcard" data-v="skip">スキップ</button>`:""}<button class="btn gold" data-act="drcard">${i<L.length-1?"続ける ▸":c.t==="talk"&&c.k!=="open"?"いざ勝負！":"登り続ける ▸"}</button>`}</div>`;}
function drCardHTML(c){if(c.t==="story"){const q=DR_TALE[c.n];return `<div class="dsh card sto"><img class="dsp" src="${ASSET}${drTalePic(q.pic)}" alt="" onerror="this.remove()"><h3><small>じいちゃんの話 ${DR_TALES.indexOf(c.n)+1}/${DR_TALES.length}</small>${esc(q.t)}</h3>${drSayHTML(c)}</div>`;}
  if(c.t==="talk")return `<div class="dsh card sto tlk">${drSayHTML(c)}</div>`;
  if(c.t==="out")return `<div class="dsh card"><div class="dop">${opvCv(c.k)}</div><h3>${esc(OUTFITS[c.k].name)}を手に入れた!</h3><p class="dn">キャラ画面の「衣装」で着られます</p><div class="dft"><button class="btn gold" data-act="drcard">やった</button></div></div>`;
  return `<div class="dsh card"><h3>ジムの新しい称号</h3><p class="dtt">${esc(c.v)}</p><div class="dft"><button class="btn gold" data-act="drcard">誇らしい</button></div></div>`;}
UPG_MODAL.dream=dreamHTML;
/* small still pictures of the two outfits */
function drThumbs(k){let left=0;document.querySelectorAll("canvas[data-dro]").forEach(c=>{if(c.__ok)return;const q=c.dataset.dro,f=G.F[opvWho(q)],s=f&&sheetFor({...f,outfit:q,camp:"player"});if(!s||s.complete===false||!(s.width||s.naturalWidth)){left=1;return;}const x=c.getContext("2d");x.clearRect(0,0,112,112);drawFrame(x,s,ROW.guard,0,56,107,106,false);c.__ok=1;});if(left&&(k||0)<40)setTimeout(()=>drThumbs((k||0)+1),150);}
Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn()){toast("1月2日オープン");return;}const D=drS(G);Object.assign(UI,{drRestAsk:0,drInfo:0,drRe:null,drSel:null,drNote:null,drLn:0,drAns:null,drCards:drWait(G),drEvs:null,drBusy:0,drHush:0});ST.ev=null;ST.cam=null;ST.free=null;if(D.was){toast(`新しい月、新しい階段! 先月の到達階: ${D.was.fl}`);D.was=null;save();}
    if(!D.seen){D.seen=1;if(typeof popT==="function")popT("dream_start",{feat:"dream",month:D.k,team:drTeam(G).length,best:D.best||0});}UI.modal={type:"dream"};render();drWarm(G);},
  drsel:d=>{UI.drSel=d.v;UI.drRestAsk=0;UI.drNote=null;ST.hopId=d.v;ST.hopT=performance.now();try{AU.sfx("ui");}catch(e){}render();},
  drgo:d=>{UI.drRestAsk=0;UI.drNote=null;drGo(G,d&&d.v==="live");},
  drrun:()=>{UI.drRestAsk=0;UI.drNote=null;drRun(G);},
  drskip:()=>{if(ST.ev)ST.ev.skip=1;},
  drtake:d=>drTake(G,d.v),
  drrest:()=>{const D=drS(G);if(D.bo.length&&!UI.drRestAsk&&drAwake(G,D).length){UI.drRestAsk=1;render();return;}UI.drRestAsk=0;UI.drNote=null;drRest(G);try{AU.sfx("whsoft");}catch(e){}render();},
  drinfo:()=>{UI.drInfo=UI.drInfo?0:1;UI.drRestAsk=0;render();if(UI.drInfo)drThumbs(0);},
  drre:d=>{UI.drRe=+d.v||null;UI.drInfo=0;UI.drSel=null;UI.drNote=null;ST.cam=null;render();},
  drread:d=>{UI.drInfo=0;UI.drLn=0;UI.drAns=null;UI.drCards=[{t:"story",n:+d.v,re:1}];render();},
  drans:d=>{UI.drAns=+d.v;const D=drS(G);D.ans=+d.v;try{AU.sfx("choose");}catch(e){}if(typeof popT==="function")popT("dream_answer",{feat:"dream",answer:+d.v});save();render();},
  drcard:d=>{const C=UI.drCards||[],q=C[0],D=drS(G);if(q&&(q.t==="story"||q.t==="talk")){const L=drLines(q),i=UI.drLn||0,ask=L.findIndex((l,n)=>n>=i&&l[2]&&!(n===i&&UI.drAns!=null));
      if(d&&d.v==="skip"&&ask>=0||i<L.length-1&&!(d&&d.v==="skip")){UI.drLn=d&&d.v==="skip"?ask:i+1;UI.drAns=null;try{AU.sfx("ui");}catch(e){}render();return;}}
    UI.drLn=0;UI.drAns=null;C.shift();if(q&&q.t==="talk"){(D.tk=D.tk||{})[q.k]=1;UI.drHush=1;save();}else if(q&&!q.re&&D.show){D.show.shift();if(!D.show.length)delete D.show;save();}UI.drCards=C.length?C:null;render();}});
/* the two outfits that belong to the stair: whoever had them from the old tower keeps them */
{const N={ladder:[20,15],ladgold:[40,50]};for(const k in N)if(OUTFITS[k]){OUTFITS[k].hint=`チャイじいちゃんの夢の階段で到達: ${N[k][0]}`;OUTFITS[k].need=G=>((G.dstair&&G.dstair.best)||0)>=N[k][0]||((G.ladder&&G.ladder.best)||0)>=N[k][1];}}
