/* v1.91.582 (Man, 29 Dec: "I want the camp's girls to react to the regional girls a lot, so it feels alive; the camp's girls are always thrilled to go up-country and keep begging the manager to take them travelling;
   Baibua says กิ๋นข้าวรึยังเจ้า, สักกำบ๋อ, จะยะจะไดดี, บ่เป็นหยังเจ้า, and calls the manager อ้ายผู้จัดการเจ้า / อ้ายเจ้า; find small habits like that for the others too").
   Habits: Baibua asks everyone whether they have eaten, and apologises first · Tabtim calls people to come and eat, laughs too loud, runs out of words (เบิดคำสิเว้า) · Chaba says two syllables, has a cousin on every corner
   (southerners love tracing kin), ได้แรงอก when she is pleased, อย่าหวังเหวิด when she comforts · Alicia says เกรงใจ and takes it anyway, and her country "จ้ะแม่ จ้า" slips out.
   Sources of the words: Man (Northern), Thairath and Sanook word lists (Isan, Southern); no native speaker has read the Isan and Southern lines yet. */
/* ---------- how Baibua calls the manager: อ้าย (elder brother) / ปี้ (elder sister) + ผู้จัดการ; once they are a couple only อ้าย / ปี้. Thai only, on every screen where she speaks ---------- */
{const _n=nameCall;nameCall=function(n,t){const r=_n(n,t);if(n!=="baibua"||typeof r!=="string"||typeof G==="undefined"||!G||(window.LANG&&window.LANG!=="th"))return r;const a=(G.player||{}).gender==="f"?"お姉さん":"お兄さん";
  if(typeof isLov==="function"&&G.F.baibua&&isLov(G,"baibua"))return r.replace(/(?:อ้าย|ปี้|พี่)?ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,a);
  return r.replace(/(^|[^ก-๛]|[ก-๛])ผู้จัดการ(?!โรงแรม|รีสอร์ท|ร้าน|ธนาคาร|ค่าย)/g,(m,p,i,S)=>/(อ้าย|ปี้|พี่)$/.test(S.slice(0,i+p.length))?m:p+a+"マネージャー");};}
/* ---------- the camp's girl and the region's champion, at the hotel before the bout: [champion, girl, lines] ---------- */
const RL_MIX=[
["baibua","kati",[["baibua","カティ、ごはん、もう食べました？"],["kati","食べました！ …でも、ちまきがあるなら、まだ食べてないです"],["baibua","二束持ってきました"]]],
["baibua","kati",[["kati","バイブア！ さっきのバックエルボー、もう一回見せて！"],["baibua","もう一回ですか？ …ホテルのランプに気をつけてくださいね"],["nar","ホテルのランプは助からなかった"]]],
["baibua","mali",[["mali","バイブア、寒い～？ マリがぎゅってしてあげる"],["baibua","だ… 大丈夫です… 三枚着てます"],["mali","じゃあマリをぎゅってして～ マリは一枚だけなんです"]]],
["baibua","mali",[["mali","この巻きスカート、バイブアにすごく似合います～"],["baibua","どうしましょう… 着たら、みんな見ますか"],["mali","絶対見ますよ～ まずマリが見ます"]]],
["baibua","rin",[["rin","ホテルの前から、バイブアさんは二十三人にあいさつしました"],["baibua","ごめんなさい… その中の一つは自動販売機でした"]]],
["baibua","rin",[["baibua","リンさん、このへんに会場への近道があるんです"],["rin","地図にありません… 描いてもらえますか"],["baibua","白い水牛のところで曲がります。水牛がいなかったら、迷子です"]]],
["baibua","ploy",[["ploy","バイブア、なんでそんなに離れて歩くの"],["baibua","邪魔になると思って"],["ploy","…隣、歩いて"]]],
["baibua","ploy",[["baibua","プロイさん、ごはん、もう食べました？"],["ploy","まだ… そっちは？"],["baibua","自分に聞くのを忘れてました"]]],
["baibua","fah",[["fah","バイブア！ もっと大きく！ 聞こえない！"],["baibua","ごはん、もう食べましたかーーー！"],["fah","聞こえた！ 市場中に聞こえた！"]]],
["baibua","fah",[["fah","バイブア、一回わがまま言ってみて"],["baibua","…わたし、わがままじゃないです"],["fah","ほら！ 今わがまま言った！"]]],
["tabtim","kati",[["tabtim","カティ！ 一緒にごはん食べよう！"],["kati","さっき食べたばかりです"],["tabtim","それは前のごはん。これは次のごはん！"]]],
["tabtim","kati",[["kati","このソムタム、唐辛子何本ですか"],["tabtim","ちょっとだけ、十二本"],["kati","「ちょっと」って少しって意味じゃないんですか！"]]],
["tabtim","mali",[["mali","タプティム～ マリに踊りを教えてください"],["tabtim","手首を回して、にっこり… かわいい！ あたしの負け！"]]],
["tabtim","mali",[["tabtim","マリのカノムクロック最高！ ガイヤーンと交換しない？"],["mali","いいですよ～ カノムクロック一個につき、鶏一羽"],["tabtim","うわっ！ この店員さん、手ごわい！"]]],
["tabtim","rin",[["rin","タプティムさんの笑い声は96デシベルです"],["tabtim","じゃあこれは？ あはははは！"],["rin","…測定器が止まりました"]]],
["tabtim","rin",[["tabtim","リン、冗談言ってよ。クルーみたいな顔しないで"],["rin","これが冗談の顔です"],["tabtim","言葉が出ない…"]]],
["tabtim","ploy",[["tabtim","プロイ！ ふるさとだよ！ イサーン弁しゃべって！"],["ploy","…うまい？"],["tabtim","あたし、涙出てきた！"]]],
["tabtim","ploy",[["ploy","なんでもち米のかごを四つも背負ってるの"],["tabtim","友だちがおなかすくかもしれないから！"],["ploy","友だち何人いるの"],["tabtim","友だちの友だちの分も！"]]],
["tabtim","fah",[["fah","笑い声が大きいほうがおごり！"],["tabtim","声が大きいほうがタダでしょ！"],["nar","店主は「静かに」と頼んだあと、ラープを一皿おまけしてくれた"]]],
["tabtim","fah",[["tabtim","ファー、早く早く！ 楽団トラックが来たよ！"],["fah","トラックまで競走、負けたら皿洗い！"],["nar","二人が戻ってきたのは、楽団トラックがエンジンを切ってからだった"]]],
["chaba","kati",[["kati","チャバー姉、今日の海、きれいですか！"],["chaba","…ふうん"],["kati","どれくらいですか！"],["chaba","…いい試合"]]],
["chaba","kati",[["chaba","…カティ、早く"],["kati","何があったんですか！"],["chaba","…スナガニ"],["nar","二人はしゃがんで、三十分スナガニを見ていた"]]],
["chaba","mali",[["mali","チャバー姉～ マリに会いたかった？"],["chaba","…別に"],["mali","塩卵を二箱も持ってますよ～"],["chaba","…重い。持って"]]],
["chaba","mali",[["mali","あの人も親戚、この人も親戚。チャバー姉、親戚何人いるんですか"],["chaba","…数えたことない。日が暮れる"]]],
["chaba","rin",[["rin","チャバーさんの返事は平均三音節です"],["chaba","…二"],["rin","数字を訂正しました"]]],
["chaba","rin",[["rin","ここ、いつごろ雨が降りますか"],["chaba","…十数えて"],["nar","九まで数えたところで降ってきた"]]],
["chaba","ploy",[["nar","プロイとチャバーが並んで二十分、海を見ていた。一言もしゃべらない"],["ploy","…いい話だった"],["chaba","…ん。すっきりした"]]],
["chaba","ploy",[["chaba","…手"],["ploy","何"],["chaba","…バンテージがゆるい。巻き直した"],["ploy","…ありがと"]]],
["chaba","fah",[["fah","チャバー！ 笑って！"],["chaba","…笑ってる"],["fah","どこが！"],["chaba","…心の中で"]]],
["chaba","fah",[["fah","南部カレー対決！ 先に水飲んだほうが負け！"],["fah","水！ 水！ 水！"],["chaba","…それ、子ども用"]]],
["alicia","kati",[["kati","アリシアさん、毎日きれいですね。何時に起きてるんですか"],["alicia","四時 …but I woke up like this."],["kati","四時ですよ！"]]],
["alicia","kati",[["alicia","カティ、悪いんだけど、ライト持っててくれる？"],["kati","はい！ これくらいですか"],["alicia","もう少し高く… ごめん、もう一回"]]],
["alicia","mali",[["mali","アリシア～ マリと写真撮りましょう"],["alicia","Fine. 一枚だけよ"],["nar","四十七枚撮った。「もう一枚」と言ったのは全部アリシア"]]],
["alicia","mali",[["alicia","きゃっ！ あらまあ！ ヤモリ！"],["mali","アリシアさん、タイ語ペラペラですね～"],["alicia","…I mean, oh my god."]]],
["alicia","rin",[["alicia","Rin、私、フォロワー二百万人なんだけど"],["rin","私にはノートが十二冊あります"],["alicia","…なんで負けた気分なの"]]],
["alicia","rin",[["rin","昨日の配信で、まばたきがモールス信号で「おなかすいた」になっていました"],["alicia","…誰も気づかなかったのに"],["rin","お弁当です"]]],
["alicia","ploy",[["ploy","茂みからあんたを撮ってる人がいる"],["alicia","私のスタッフよ"],["ploy","…三つの茂み、全部に？"]]],
["alicia","ploy",[["alicia","プロイ、怖い顔のしかた教えて"],["ploy","これ、普通の顔"],["alicia","Exactly. 教えて"]]],
["alicia","fah",[["fah","お姫様！ 道ばたの食堂で食べられる？"],["alicia","おばさんに悪いし… 二皿ください。目玉焼きもつけて"],["fah","このお姫様、気に入った！"]]],
["alicia","fah",[["alicia","ファー、動画で私を追いかける人が必要なの"],["fah","本気で追いかけるよ！"],["nar","アリシア、人生最速の走り。その動画は百万回再生された"]]]];
/* the first thing one of them says in the room */
const RL_WOW={
 north:{kati:"本物の霧です！ マネージャー、つかまえてもいいですか！",mali:"涼しい～ マリ、一本目のマフラーの出番です！",rin:"ここはジムより九度低いです… 私、笑ってますよ",ploy:"土のにおいがジムと違う… いいね",fah:"ファー（空）が空より高いとこにいる！ …わかるでしょ！"},
 isan:{kati:"空がすごく広いです！ 田んぼのまわりを走ってきていいですか！",mali:"ケーンの音、聞こえますか～ マリの足が勝手に動いてます",rin:"五百メートル以内にソムタム屋が十九軒。ルートはもう組みました",ploy:"…子どものころと同じにおい",fah:"ねえ！ あそこにガイヤーン！ あっちにも！ もうだめだ！"},
 central:{kati:"古いお寺、すごくきれいです！ 仏さま全員にお参りしたいです！",mali:"タイのお菓子がいっぱい～ マリ、全部味見したいです",rin:"この町には数百年の歴史があります。私たちには四時間… 走りましょう",ploy:"川の風、いいね… もう少し座ってていい？",fah:"船！ ねえ！ ファー、船運転したい！"},
 south:{kati:"海だあ！ 服のまま飛びこんでいいですか！",mali:"海のにおい～ マリ、帰ってきました！ ついてきてください！",rin:"波は六秒に一回来ます。十分間、数えていました… 理由はありません。好きなだけです",ploy:"あいつらを見ろ。練習であんなに速く走ったことはないぞ",fah:"ファーと海、同じ色だ！ 写真撮って、早く早く！"},
 any:{kati:"ちょっとだけ散歩してきますね！ 三時間だけ！",mali:"小さいせっけんもあります～ マリ、これで八軒分集めました",rin:"観光は分刻みで計画してあります。すでに二分遅れです",ploy:"窓側のベッド、いい？ …朝を見たいから",fah:"ベッドに一番乗り！ …かたっ"}};
/* the night after the bout: hers first, then one of ours */
const RL_AFTER={W:{
 baibua:["勝ちました！ 拍手しすぎて手が真っ赤です","すごかったです… 今夜は一緒にごはん食べましょう。わたしがごちそうします"],tabtim:["最高！ 応援しすぎて声がかれちゃった！","ほら、一緒に食べよう！ 先に食べるのは選手、たくさん食べるのは応援団！"],
 chaba:["…すっきりした","…すごくよかった"],alicia:["Yes!! …じゃなくて、よかったですね","全部の角度で撮っておいたわ。悪いけど、今夜アップするから"],
 kati:["マネージャー！ 会場中がうちのジムの名前を呼んでました！","今夜は二回食べますね。勝ったぶんと、お祝いのぶん！"],mali:["勝ったから観光ですよ～ 約束しましたからね","マリ、全員とハグしました～ あとはマネージャーだけです"],
 rin:["勝率61%と計算していました… でも花火は買ってありました","二回、声を出して応援しました。証人もいます"],ploy:["…よくやった、みんな","さっき、誰よりもあんたの声が聞こえた"],fah:["言ったでしょ！ 車の中から言ってたもん！","お祝い！ お祝い！ いちばん遅くまで開いてる店どこ！"]},
 L:{baibua:["大丈夫です… もう一回。次はきっと勝てます","どうしていいかわからなくて… ちまき、食べますか"],tabtim:["気にしない！ 今日は休んで、また今度！","先に辛いソムタム食べよ。涙は唐辛子のせいにできるから"],
 chaba:["…心配ない。明日また波は来る","…痛い？ …これ、軟膏。親戚が作ってる"],alicia:["Hey. お客さん、私が勝ったときより長く拍手してたわよ","悪いけど、泣かないでね。私まで泣いちゃうから"],
 kati:["また来ましょうね。道はもう覚えました","それでも誇りに思ってます。ただ… 先にアイスが食べたいです"],mali:["負けてもおなかはすきますよね～ ごはんに行きましょう","ぎゅってしていいですか… してほしいのはマリのほうです"],
 rin:["直せる点が三つあります。全部書いておきました","今夜のデータは勝利より価値があります… 勝利も欲しかったですが"],ploy:["相手の地元で負けるのは恥じゃない… 来ないほうが恥","顔を上げろ。今日はまだ帰らないんだから"],fah:["泣いてない！ ガイヤーンの煙だってば！","このリング、覚えときなよ！ ぺちゃんこに踏みに戻ってくるから！"]}};
/* ---------- picking, so that nothing comes round before the rest has been heard ---------- */
function rlNext(G,key,L){const R=G.region,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=L.map((_,i)=>i).filter(i=>!seen.includes(i));if(!P.length){M[key]=[];P=L.map((_,i)=>i);}const i=P[Math.floor(Math.random()*P.length)];M[key].push(i);return L[i];}
const rlF=(n,t)=>n==="nar"?{n:"nar",t}:{n,f:/!$|~$|ฮ่า/.test(t)?"happy":/^…|บ่…/.test(t)?(n==="baibua"||n==="ploy"?"flustered":"happy"):"happy",l:"casual",t};
/* the hotel, before the bout: one of ours is thrilled to be there, then the champion of the region drops by (not on the day she met the camp at the petrol station) */
function rlArrive(G,T,girls){try{const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],ids=girls.map(g=>g.id).filter(i=>RL_WOW[r][i]);if(!ids.length)return [];const out=[],R=G.region,k=ids[((R.rlN=(R.rlN||0)+1))%ids.length],W=(R.rlW=R.rlW||{})[r+k]?RL_WOW.any[k]:RL_WOW[r][k];R.rlW[r+k]=1;out.push(rlF(k,W));
  if(T.fa||T.series)return out;const pool=RL_MIX.map((m,i)=>[m,i]).filter(([m])=>m[0]===cid&&ids.includes(m[1]));if(!pool.length)return out;const key="mx"+cid,M=R.rl=R.rl||{},seen=M[key]=M[key]||[];let P=pool.filter(([,i])=>!seen.includes(i));if(!P.length){M[key]=[];P=pool;}
  const [m,i]=P[Math.floor(Math.random()*P.length)];M[key].push(i);if(!(R.joined&&R.joined[cid]))out.push({n:"nar",t:RL_POP[cid]});for(const l of m[2])out.push(rlF(l[0],l[1]));return out;}catch(e){return [];}}
const RL_POP={baibua:"とても小さなノックの音。バイブアが訪ねてきた",tabtim:"本人より二分早く、タプティムの声が部屋に着いた",chaba:"振り向くと、チャバーが窓辺に座っていた。いつ入ってきたのか誰も見ていない",alicia:"ドアの前でフラッシュが光った。アリシアが来た"};
/* the first night after the bout */
function rlAfter(G,T){try{if(T.rlA||T.series)return [];T.rlA=1;const r=ROAD_DEST[T.dest].r,cid=REGION.champId[r],K=T.won?"W":"L",ids=roadRiders(G).map(f=>f.id).filter(i=>RL_AFTER[K][i]&&i!==cid&&CANON_IDS.includes(i));if(!ids.length)return [];const g=ids[Math.floor(Math.random()*ids.length)],o=[];
  o.push(rlF(cid,rlNext(G,"af"+K+cid,RL_AFTER[K][cid])));o.push({...rlF(g,rlNext(G,"af"+K+g,RL_AFTER[K][g])),f:K==="L"&&(g==="kati"||g==="mali")?"sad":K==="L"&&g==="fah"?"pout":"happy"});return o;}catch(e){return [];}}
/* ---------- "take us travelling!": now and then, when the car has stood still for a while ---------- */
const RL_BEG=[
{g:["mali","kati"],L:[["nar","カティとマリが食卓に地図を広げた。赤い丸が十七か所"],["mali","マネージャー～ 海に行きましょうよ、ね、ね、ね"],["kati","練習、全部終わりました！ …来月のぶんも！"]]},
{g:["fah","rin"],L:[["nar","ファーが朝からジムの車のボンネットに座って、下りようとしない"],["fah","どこでもいい！ この壁、もう見飽きた。壁だってファーを見飽きてる！"],["rin","長く止めておくとバッテリーが傷みます… この理由、通りますか"]]},
{g:["ploy","mali"],L:[["nar","プロイがあなたの皿の横に車の鍵を置き、黙って食事を続けた"],["ploy","…別に。どこも行きたくない。置いただけ"],["mali","プロイさん、もう荷造りしてました～ マリ見ました"]]},
{g:["fah","kati"],L:[["nar","今朝は全員、ダンベルのかわりにスーツケースを上げている"],["fah","偶然！ 重さがちょうどいいの！"],["kati","中に三日分の服も入ってます。すごい偶然です"]]},
{g:["rin","mali"],L:[["nar","練習表に誰かが書き足している。「金曜日：シーフードを食べる練習」"],["rin","マリさんの字ですが、私も賛成です"],["mali","字はリンさんに教えてもらいました～"]]},
{g:["ploy","kati"],L:[["nar","カティがサンドバッグのまわりに、よその県の絵はがきを貼っている"],["kati","蹴りながら見ると、旅行してるみたいです… ほんの少しだけ"],["ploy","…連れていってやれ。一日中ため息ついとるぞ"]]}];
const RL_YES={kati:"やった！ 車で待ってます！ …まだ着替えてなかった！",mali:"やった～！ マリ、みんなに言ってきますね！",rin:"ルートを四つ用意してあります。お選びください",ploy:"…エンジンかけて待ってる",fah:"助手席はファー！ 先に言ったもん！"},
 RL_NO={kati:"…はい。じゃあ地図は枕の下にしまっておきます",mali:"わかりました～ でも明日また聞きに来ますね",rin:"了解しました。168時間後にまたうかがいます",ploy:"…ん。じゃあ鍵、ここに置いとく",fah:"ふん！ 車の上で待ってるからね！"};
function rlBeg(G,done){try{const R=G.region,now=gameWeek(G);if(!R||G.demo||!R.gala||!R.galaDone||R.trip||typeof REGION.travelOk==="function"&&!REGION.travelOk(G)||(R.final&&!R.final.won))return false;if(R.rlTrip==null)R.rlTrip=now;const tw=REGION.tripWeek(G);if(tw!==G.week&&tw!==G.week+1)return false;
  const last=Math.max(R.rlBegAt||0,(R.nextTripAbs||RG_TRIP_GAP)-RG_TRIP_GAP,R.rlTrip);if(now-last<4||now-(R.rlBegAt||-99)<6)return false;const here=new Set(rgCampGirls(G)),L=RL_BEG.filter(b=>b.g.every(i=>here.has(i)));if(!L.length)return false;
  const b=L[(R.rlBegN=(R.rlBegN||0)+1)%L.length],w=b.g[0];R.rlBegAt=now;let go=0;
  playScene([...b.L.map(l=>rlF(l[0],l[1])),{n:"nar",t:"旅行に連れていく？",choice:[{t:"行こう！ 県を選ぶ ▸",fx:G2=>{go=1;add(G2,w,"bond",1);},then:[{n:w,f:"happy",l:"casual",t:RL_YES[w]}]},{t:"先に練習しよう",nk:1,then:[{n:w,f:"pout",l:"casual",t:RL_NO[w]}]}]}],()=>{save();done();
    if(go){let n=0;const open=()=>{if(++n>40)return;if(typeof G==="undefined"||UI.modal||UI.scene||UI.montage||UI.fight||(G.pops&&G.pops.length)){setTimeout(open,300);return;}if(!G.region.trip&&ACT.rgtravel)ACT.rgtravel({});};setTimeout(open,350);}},{bg:"camp_day",look:"casual"});return true;}catch(e){return false;}}
/* ---------- the yard: the champions talk with the camp, and the camp talks about going away (pixel.js asks for these) ---------- */
const CTALK_RG=[
 [["B","ごはん、もう食べました？"],["k","食べたよ！ もう三回も"]],
 [["B","ごはん、もう食べました？"],["c","もう五回聞かれた。腹がはち切れそうだ"]],
 [["B","ごめんなさい…"],["r","バイブアさんがサンドバッグに謝っています"]],
 [["m","バイブア～ もう一曲！"],["B","もう一回…？ はずかしいです"]],
 [["f","バイブア！ 大きな声で！"],["B","…が、がんばります"]],
 [["p","ひじ、切れてる。手当てして"],["B","大丈夫です…"]],
 [["T","ほらほら、一緒に食べよう！"],["c","まだ昼前！ 練習が先！"]],
 [["T","楽しい？"],["p","…楽しい"],["T","プロイがイサーン弁しゃべった！！"]],
 [["T","あはははは！"],["r","村中のニワトリが驚いてます"]],
 [["k","タプティム、今日は唐辛子何本"],["T","ちょっとだけ… 十一本"]],
 [["T","言葉が出ない…"],["f","タプティムが静か！ 雨が降るよ！"]],
 [["m","チャバー姉、笑ってる。マリにはわかります～"],["C","…笑ってない"]],
 [["C","…急いで"],["k","追いつけないです、チャバー姉！"]],
 [["f","チャバー、何かしゃべって！"],["C","…何か"]],
 [["C","…すっきりした"],["c","またサンドバッグが破れた！"]],
 [["r","チャバーさんが扇風機を直しました"],["C","…見ただけ。勝手に直った"]],
 [["A","すみません、扇風機を貸してもらえますか"],["f","もう三台目だよ！"]],
 [["A","Rin, am I glowing?"],["r","汗です"]],
 [["A","うん、ママ、うん…"],["k","聞こえましたよ！"],["A","No, you didn't."]],
 [["A","配信中よ、みんな笑って！"],["c","笑っとるわ！"],["A","…クルー、それ笑顔ですか"]],
 [["B","タプティム、もう少し静かにお願いします"],["T","これでもささやいてるんだよ！"]],
 [["T","チャバー、しゃべってよ！"],["C","…よ"]],
 [["A","Chaba, smile!"],["C","…笑った。昨日"]]];
const CTALK_BEG=[
 [["me",""],["m","マネージャー～ 海がマリに会いたがってます"]],
 [["me",""],["k","マネージャー！ 次はいつ車に乗れますか！"]],
 [["me",""],["f","ねえ！ どっか連れてって！ …試合でもいいから！"]],
 [["me",""],["r","ジムの車、何日も動いていません… 報告しただけです"]],
 [["me",""],["p","…荷物はできてる。誰かが聞くかと思って"]],
 [["k","北部！"],["m","南部～"],["f","両方行こう！"]],
 [["f","車、ファーが磨いといた！"],["c","なんで磨くの"],["f","きれいな車は走らせなきゃ！"]],
 [["m","プロイさん、どこに行きたいですか～"],["p","どこでも。運転してくれる人がいるなら"]],
 [["k","リンさん、わたしたち、どこまで行けますか"],["r","マネージャー次第です"]]];
window.ctalkRG=(G,mood)=>{const o=[],R=G&&G.region;if(!R||!regionOn())return o;if(R.joined&&Object.keys(R.joined).length)o.push(CTALK_RG,CTALK_RG);if(R.galaDone&&!R.trip&&mood!=="night"&&gameWeek(G)>=(R.nextTripAbs||0))o.push(CTALK_BEG);return o;};
