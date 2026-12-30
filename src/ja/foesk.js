/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["電柱折りキック","kick"]],jl2:[["賭場ひっくり返しヒザ","knee"],["札しまいガード"]],jl3:[["オールイン・パンチ","punch"],["胴元のポーカーフェイス"]],
 ep_n1:[["胴元総取りパンチ","punch"]],ep_n2:[["黒革パンチ","punch"]],ep_n3:[["精算ヒザ","knee"],["袖の中の札"]],ep_n4:[["窯焼きエルボー","elbow"],["ニワトリ椀ガード"]],
 ep_n5:[["倍額ギャラパンチ","punch"],["雇われ拳士の守り"]],ep_n6:[["龍の総取りパンチ","punch"],["もう一勝負"]],
 wn1:[["観覧車パンチ","punch"]],wn2:[["焼酎パンチ","punch"],["よろけても倒れない"]],wn3:[["まだら虎の飛びかかりヒザ","knee"],["三連覇の虎皮"]],
 ep_i1:[["即入会パンチ","punch"]],ep_i2:[["コーチの笛キック","kick"]],ep_i3:[["大蛇巻きヒザ","knee"],["ナーガの鱗"]],ep_i4:[["縛りの契約パンチ","punch"],["小さな但し書き"]],
 ru1:[["バーの入口パンチ","punch"]],ru2:[["ベアハッグ・ヒザ","knee"],["熊毛のコート"]],ru3:[["白熊の手","punch"],["冬の熊皮"]],
 ep_s1:[["シベリア風パンチ","punch"]],ep_s2:[["引き波ヒザ","knee"]],ep_s3:[["吹雪パンチ","punch"],["氷点下の血"]],ep_s3b:[["氷のハンマーパンチ","punch"],["雪の壁"]],
 ep_s4:[["白熊の冬眠明け","punch"],["二重の熊毛"]],
 ss1:[["ペンライト連打","punch"]],ss2:[["望遠レンズキック","kick"]],ss3:[["最前列チケット・エルボー","elbow"],["ファンダムの壁"]],
 ep_c1:[["切り抜き編集キック","kick"]],ep_c2:[["ペンライト・コンボ","punch"]],ep_c3:[["界隈追放エルボー","elbow"],["全アカブロック"]],ep_c4:[["裏アカ・エルボー","elbow"],["非公開設定"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("ジンロンの手下","jl_man");put("ナーガのスタッフ","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};

/* v1.91.618 (Man, 31 Dec: "are the lines after a fight varied and right for each part?"): all 31 of them shouted the helmet gang's lines ("who pays for my helmet!"). Each gang now speaks of its own trade, the ones with a job of their own and the five bosses have lines nobody else says */
const FOE_BUB={
 jl:{win:["胴元の総取りだ！おまえのジムはすっからかんだな","まだ賭けるか？それとも手ぶらで帰るか","この卓には座るなって言っただろ","カードを配るより楽だったぜ"],lose:["いい手だったのに、なんで負けるんだよ！","ロン兄貴に給料を引かれちまう…","革ジャンが破れた！まだローンが残ってんだぞ！","全部賭けちまった… もう一点も残ってねえ"],draw:["引き分け… 胴元が一番嫌う言葉だ"]},
 ep_n4:{win:["工場はもう閉まった。帰りな","割れた器はおまえが弁償だぞ"],lose:["夜勤手当だけじゃ… 割に合わねえ","もういい、入れ！器だけは踏むなよ"]},
 ep_n5:{win:["給料が倍なら、力も倍だ","仕事は終わった。振り込みを頼む"],lose:["これじゃ医者代にも足りねえ…","この相手なら三倍もらうべきだった。なんで誰も言わねえんだ"]},
 jl3:{win:["ハッ！明日は売却のサイン用にペンを用意しとけ","この卓の胴元は俺だ。おまえに勝ち目はねえ","スーツにしわ一つついてねえよ"],lose:["まだ終わってねえ！一回負けただけだ！","このスーツはおまえのジムより高いんだぞ！…いてっ","誰が俺のカードをすり替えた！俺が負けるわけねえ！"]},
 ep_n6:{win:["見たか、運が戻ってきたぜ","前は手加減してやったんだ。今度は全部取り返したぜ"],lose:["大ボス… 俺は精一杯やりました","もう一回！一回だけ！…ダメか？","二度も負けた… 新しいスーツも役に立たねえ"]},
 fair:{win:["今夜は祭りで一番でかいぬいぐるみをもらうぜ！","風船割りでもして遊んでな！","スア兄貴、見てますか！俺、勝ちました！"],lose:["いてて… 頭の中で観覧車が回ってる","このタンクトップ、母ちゃんが買ってくれたんだぞ！","スア兄貴！このジム、見世物なんかじゃないっすよ！","車まで下がれ！トラックの鍵、誰が持ってんだよ！"],draw:["引き分け？じゃあ射的で決着だ"]},
 wn2:{win:["一杯で勝てたぜ… ヒック","おまえが二人に見えたから、両方殴っといた"],lose:["ヒック… 床が傾いてるだけだ","俺のグラス… 俺のグラスはどこだ"]},
 wn3:{win:["三期連続だぞ、三試合じゃねえ！","女のムエタイなんて見世物だ！…くそ、疲れた"],lose:["女のムエタイなんて見世物… 誰が言った、俺か？","三期王者… 今年は休ませてもらうわ","酔いがさめた… 酔ってたときより痛え"]},
 naka:{win:["ナーガリーグは遊びじゃありませんので","移籍に興味はありませんか？申込書なら鞄にあります","報告書に書きました。このジムは基準に達していません"],lose:["…申込書が全部飛んでいった","負けたと報告書に… 上司に殺される","有望な子を探しに来たんですが、ここまでとは","おたくのジムが… なぜうちの名簿から漏れてたんだ"],draw:["報告書に「引き分け」の欄はないんですが"]},
 ep_i2:{win:["まだ笛も吹いてないぞ","うちの子どもたちは毎日これよりきつい練習をしてる"],lose:["笛が割れた…","ずっと子どもに命令してきた… 自分で戦ったことはなかった"]},
 ep_i3:{win:["蛇は巻きついたら離さない","ナーガは一試合ごとに払ってくれる。稼がせてくれて礼を言うよ"],lose:["ナーガの鱗でも防げないのか…","こんな相手と当たるなんて、契約書になかったぞ"]},
 ep_i4:{win:["誰にでも値段はあります。おたくのジムにもね","次はリングに上がる前に、小さい字まで全部お読みください"],lose:["…私が負けていいなんて、契約の何条にあるんだ","会社の指示に従っただけだ… 写真は撮らないでくれ","本社には絶対に知られるな"]},
 wb:{win:["バーは閉店だ。帰れ","熊が起きた。おまえらは逃げたほうがいい","このドアは、ジムの連中は通さない"],lose:["…海の風は思ったより強い","ボリスは負けたやつを雇わない…","十年ドアを守ってきた。通ったやつはいなかった","もういい… ドアを開けてやる"],draw:["…引き分けだ。温かいものでも飲め"]},
 ep_s1:{win:["期日に払え。そうすれば痛い目を見ない","書いておいた。シリチャイジム、未払い"],lose:["…今月は取り立てなくていい","帳簿が海に落ちた…"]},
 ep_s2:{win:["俺の船に乗れば、こうやって酔うんだ","一日中スピードボートの上に立ってる。これくらいで倒れるか"],lose:["…陸酔いだ。負けたわけじゃない","誰だ、エンジンを切ったのは…"]},
 ru2:{win:["右腕の俺で十分だ。ボリスが出るまでもない","一回抱えただけで、息もできないか"],lose:["…ボリスは見てたか？見てないと言ってくれ","ボリスの右腕が… もう上がらない"]},
 ep_s3:{win:["俺は戻った。嵐も一緒にな","前は手加減した"],lose:["また負けた… シベリアより寒い","ボリスに伝えろ… 俺は長く立っていたと"]},
 ep_s3b:{win:["新入りだが、遊びに来たんじゃない","この座は手に入れたばかりだ。返す気はない"],lose:["…初日から負けた","どうりで、この座が空いていたわけだ…"]},
 ru3:{win:["…終わりだ。金を集めてこい","熊は追わない。待つだけだ","二度と俺の時間を無駄にするな"],lose:["…俺を倒したやつは、今までいなかった","黙ってろ。バーの連中には知られるな"]},
 ep_s4:{win:["嵐は俺のものだ。この桟橋もな","…冬眠は終わりだ"],lose:["…風向きが変わった","白熊は… 暖かい海に来るべきじゃなかった","…退くんじゃない。立てないだけだ"]},
 ss:{win:["アリシア、見た？！わたしたちが守れるんだよ！","ペンライトはおもちゃじゃないんだからね","ジムのくせに、うちの推しを取らないで！"],lose:["ペンライトが折れた… 限定版なのに","その動画消して！絶対に上げないで！","ほかの界隈に知られたら、恥ずかしくて死ぬ","徹夜で並んだときより疲れた…"],draw:["引き分け？グループで投票でもする？"]},
 ss2:{win:["倒れる瞬間も撮れた。くっきりね","このレンズなら楽屋裏まで見えるよ"],lose:["わたしのレンズ！まだ十八回払いが残ってるのに！","写真が全部ブレてる… わたしの顔もブレてる"]},
 ep_c1:{win:["編集で、もっとひどく見せてあげる","この動画、百万再生は確実ね"],lose:["このテイクはボツ！撮り直し！","編集するまでもない… 本当に負けた"]},
 ep_c3:{win:["ブロックして、グループからも削除","界隈ルールその一、わたしたちの邪魔をしない"],lose:["グループが静まり返ってる… 誰も慰めてくれない","副会長、辞めさせてもらいます…"]},
 ss3:{win:["昔アマチュアで戦ってたの。言い忘れてた","三年追いかけてきた。誰にも譲ったことはない"],lose:["うそ… わたしたちを選ぶはずなのに","ブロックしないで！何でもするから、それだけは！","メガネ… 誰かわたしのメガネ見なかった？"]},
 ep_c4:{win:["このアカウントをBANしても、また新しいのを作るだけ","非公開にしてある。誰にも見つけられない"],lose:["三年間… 彼女が何を望んでるか、一度も聞かなかった","もう作れるアカウントがない…"]}};
const FOE_GRP={jl:/^(jl|ep_n)/,fair:/^wn/,naka:/^ep_i/,wb:/^(ru|ep_s)/,ss:/^(ss|ep_c)/};
/* the last three lines of each champion are kept in the save, so a three-bout series never hears the same one twice; the foes only avoid the one just said */
{const _p=postBubble,last={},CH=["baibua","tabtim","alicia","chaba"],pick=(L,seed,used)=>{const free=L.map((_,i)=>i).filter(i=>!used.includes(i)),P=free.length?free:L.map((_,i)=>i);return P[Math.abs(seed|0)%P.length];};
 postBubble=function(op,res,seed,me){const say=t=>t.replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op&&op.grp==="gang"&&FOE_SK[op.kind]){const k=op.kind,g=Object.keys(FOE_GRP).find(x=>FOE_GRP[x].test(k)),L=(FOE_BUB[k]||{})[res]||(FOE_BUB[g]||{})[res];if(L){const id=(FOE_BUB[k]&&FOE_BUB[k][res]?k:g)+res,i=pick(L,seed,[last[id]]);last[id]=i;return say(L[i]);}}
  if(op&&CH.includes(op.id)&&op.camp!=="player"&&res!=="draw"&&typeof G!=="undefined"&&G&&G.region){const L=POST_BUBBLE[op.id][res],S=G.region.bub=G.region.bub||{},k=op.id+"_"+res,u=S[k]=S[k]||[],i=pick(L,seed,u.slice(-3));u.push(i);if(u.length>3)u.shift();return say(L[i]);}
  return _p.apply(this,arguments);};}
