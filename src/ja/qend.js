/* v1.91.372 (Man, 8 Dec): Quick Mode, complete — every run now ends in itself.
   · Each fighter has four endings of her own (champion / lost the final / out earlier / missed a checkpoint) that close the story her camp opened.
   · A grade G–S for the run, a Quick Mode hall of fame (every run, best per fighter, titles to collect).
   · Before a run you may pick up to two mentors from finished runs (Umamusume-style inheritance): each passes on her best weapon,
     more for more stars; a champion also passes on composure.
   · When all seven have been champions, a special scene opens in the hall.
   Loaded after casual.js; it replaces casualEnding and the old automatic "memories". */

/* ---- endings: [champion, final, lose, missed] ---- */
const QEND={
 kati:{champion:[
   {n:"nar",t:"その夜カティは、シリチャイジムの物置の壁にベルトを掛け、明かりが消えるまで長いこと眺めていた"},
   {n:"kati",f:"happy",l:"casual",t:"もう閉まるって言われてたジムに、今年は県王者がいるんですよ！"},
   {n:"nar",t:"土曜の朝、三人の女の子がジムの柵につかまって、小さな声で聞いた。「ここって、女の子も練習できますか」"},
   {n:"kati",f:"happy",l:"casual",t:"できます！このジムでは、いつだってロープを越えていいんですよ！"}],
  final:[
   {n:"nar",t:"カティはリングでは泣かなかった。グローブを棚にしまう時、ジムの裏で泣いた"},
   {n:"kati",f:"sad",l:"casual",t:"あと一試合だけだったのに…来年、またあのリングに上がります"},
   {n:"coach",t:"決勝で三回も四回も負けてから、やっと最初のベルトを手にした王者はたくさんいるわ。あんたはまだ一回目よ"},
   {n:"kati",f:"happy",l:"casual",t:"じゃあ、あと二回は負けてもいいってことですね！…冗談です。次は、絶対に取ります"}],
  lose:[
   {n:"nar",t:"今年のカティは、決勝の前に敗れた。ジムは丸二日、静かだった"},
   {n:"kati",f:"sad",l:"casual",t:"ごめんなさい、マネージャー…約束したところまで、行けませんでした"},
   {n:"nar",t:"三日目。朝五時にジムの門をいちばんに開けに来たのは、カティだった。いつもと同じように"},
   {n:"kati",f:"happy",l:"casual",t:"練習しましょう！このジムは、負けたくらいで閉まったことなんて、一度もないんですから"}],
  missed:[
   {n:"nar",t:"今年は大きな舞台に届く前に、私たちの仕事が終わってしまった"},
   {n:"kati",f:"sad",l:"casual",t:"急ぎすぎました…気持ちが先に走りすぎるって、いろんな人に言われてきたのに"},
   {n:"coach",t:"わかってるならいいのよ。来年は、正しいリズムで走りましょ"}]},
 mali:{champion:[
   {n:"nar",t:"マリは試合の衣装のまま、チャイヤーのお母さんにビデオ通話をかけた"},
   {n:"mali",f:"happy",l:"casual",t:"お母さん〜、ベルト見えますか！賞金、おばあちゃんの治療費に送りましたからね〜"},
   {n:"nar",t:"電話の向こうで弟が割り込んできた。学校のムエタイ部が、お姉ちゃんの写真を部屋の前に貼るんだって"},
   {n:"mali",f:"flustered",l:"casual",t:"顔が腫れてる写真はだめですよ！きれいなのを選んでくださいね〜！"}],
  final:[
   {n:"mali",f:"happy",l:"casual",t:"準優勝でも賞金は出ますからね…おばあちゃんのお薬代、何か月分にもなります"},
   {n:"nar",t:"帰り道、マリはずっと笑っていた。チャイヤーの家の前で車が停まると、お母さんの肩で泣き出した"},
   {n:"mali",f:"happy",l:"casual",t:"来年は、金色のを持って帰ります〜。約束です"}],
  lose:[
   {n:"nar",t:"マリはドーンサックの港に一人で座って、日が沈むまで動かなかった"},
   {n:"mali",f:"sad",l:"casual",t:"お母さんに、自慢してもらいたかったのに…今年は、だめでした"},
   {n:"nar",t:"お母さんから短いメッセージが届いた。「帰ってきてゲーンタイプラーを食べなさい。あんたがリングに上がった時から、お母さんはずっと誇らしいよ」"},
   {n:"mali",f:"happy",l:"casual",t:"お母さん、ずるいです〜。落ち込んでる時に送ってくるなんて"}],
  missed:[
   {n:"mali",f:"sad",l:"casual",t:"大きな試合に、出られもしませんでした…"},
   {n:"coach",t:"私が見てきた子の中で、いちばん粘り強いわ。今年は、間が合わなかっただけ"},
   {n:"mali",f:"happy",l:"casual",t:"じゃあ来年、マリはもっと早く走り出します〜"}]},
 rin:{champion:[
   {n:"nar",t:"リンはパソコンを開き、表の最後の行に試合の結果を打ち込むと、長いこと黙っていた"},
   {n:"rin",f:"flustered",l:"casual",t:"「優勝の確率」の欄です。年の初めに、31%と見積もりました"},
   {n:"rin",f:"happy",l:"casual",t:"この数字は直しません。そのままにしておきたいんです。計算できないこともあると、思い出せるように"},
   {n:"nar",t:"その夜、リンのチャンネルに新しい動画が上がった。題名は「#計算できない」"}],
  final:[
   {n:"rin",f:"sad",l:"casual",t:"相手が第三ラウンドの途中で作戦を変えました。私が読むのが、一拍遅れたんです"},
   {n:"rin",f:"sad",l:"casual",t:"一拍…来年は、もう遅れません"},
   {n:"coach",t:"試合の映像はもうやめて、先に寝なさい"},
   {n:"rin",f:"flustered",l:"casual",t:"…はい。睡眠も変数の一つですから"}],
  lose:[
   {n:"rin",f:"sad",l:"casual",t:"データでは、私が勝つはずでした。でも、リングに上がったのはデータではなく、私です"},
   {n:"nar",t:"リンは古い計画を全部消し、白いページを一枚だけ残して、一行書いた。「計算よりも多く練習すること」"}],
  missed:[
   {n:"rin",f:"sad",l:"casual",t:"一年の計画をとても細かく立てました。でも、年の初めに計画が崩れる場合を、考えていませんでした"},
   {n:"coach",t:"どんなにいい計画でも、リングに上がらなきゃ意味がないわ"},
   {n:"rin",f:"happy",l:"casual",t:"記録しました。教訓その一です"}]},
 ploy:{champion:[
   {n:"nar",t:"学校の体育館をジムにした、白髪の体育教師。プロイのお父さんは、審判が手を上げた瞬間にストップウォッチを押そうとして、止めるのを忘れていた"},
   {n:"ploy",f:"happy",l:"casual",t:"父さん…時計、まだ動いてるよ"},
   {n:"nar",t:"お父さんは笑い、それから客席の端を向いて目を拭いた"},
   {n:"ploy",f:"flustered",l:"casual",t:"このベルト、学校のトロフィー棚に飾らせて。子どもたちが、毎日見られるように"}],
  final:[
   {n:"ploy",f:"sad",l:"casual",t:"膝はまだ平気だよ。今日は、相手のほうが強かっただけ"},
   {n:"nar",t:"お父さんが来て肩を二回たたき、何も言わずに水を一本渡した"},
   {n:"ploy",f:"happy",l:"casual",t:"…来年ね、父さん。来年"}],
  lose:[
   {n:"ploy",f:"sad",l:"casual",t:"学校中の期待を背負って…落としちゃった"},
   {n:"coach",t:"ずっと一人で背負ってきたんでしょ。来年は、ほかの人にも持ってもらいなさい"},
   {n:"ploy",f:"happy",l:"casual",t:"…そういう助言、めったに聞かないな。ありがとうございます、先生"}],
  missed:[
   {n:"ploy",f:"sad",l:"casual",t:"動き出すのが遅かった。今年は、膝をかばってばかりいたから"},
   {n:"nar",t:"お父さんは来年の練習表を紙一枚にびっしり書いた。最初の欄には「膝を怖がるな」とあった"}]},
 fah:{champion:[
   {n:"nar",t:"ファーはおばあちゃんのバイクにベルトを積んで、ピン川沿いの木の家へ走った。おばあちゃんは昼過ぎから、門の前に座って待っていた"},
   {n:"fah",f:"flustered",l:"casual",t:"おばあちゃん！立たなくていいから！…見せに来ただけだからね。泣いてないからね！"},
   {n:"nar",t:"おばあちゃんはファーの腕の虎をなで、小さな声で言った。「うちの虎が、帰ってきたねえ」"},
   {n:"fah",f:"happy",l:"casual",t:"今日だけ泣かせて。今日だけだから！"}],
  final:[
   {n:"fah",f:"angry",l:"casual",t:"負けた！決勝で負けた！…悲しくなんかないから！腹が立ってるだけ！"},
   {n:"nar",t:"その夜、おばあちゃんがいつものように結果を聞く電話をかけてきた。ファーは長いこと黙っていた"},
   {n:"fah",f:"sad",l:"casual",t:"おばあちゃん…来年、絶対に取ってくるから。待っててよ"}],
  lose:[
   {n:"fah",f:"sad",l:"casual",t:"大事な人は、みんないなくなる…今年は、勝ちまでいなくなっちゃった"},
   {n:"coach",t:"私はまだいるわ。マネージャーもいる。誰もどこにも行かない"},
   {n:"fah",f:"flustered",l:"casual",t:"…誰も聞いてないし！でも…まあ、いいけど"}],
  missed:[
   {n:"fah",f:"angry",l:"casual",t:"まだ何も見せてないのに！不公平！"},
   {n:"coach",t:"見せたいなら、まずリングに上がらなきゃ"},
   {n:"fah",f:"flustered",l:"casual",t:"わかってるってば！来年でいいわよ！"}]},
 pailin:{champion:[
   {n:"nar",t:"ベクターのラボから、十二ページのグラフつきでお祝いのメールが届いた。パイリンは読まずに閉じた"},
   {n:"pailin",f:"happy",l:"fight",t:"今年は、全部の試合に父の時計をつけていきました。今日は、一秒も狂っていません"},
   {n:"nar",t:"パイリンが最初に送ったメッセージは、ジム宛てではなくプロイ宛てだった。「やりましたよ。もうすぐコラートに帰って、話します」"}],
  final:[
   {n:"pailin",f:"sad",l:"fight",t:"どの数字も、私が勝つと言っていました…相手が私の数字を読んでいないことを、忘れていました"},
   {n:"coach",t:"人間らしい練習に、まだ慣れてないんでしょ"},
   {n:"pailin",f:"happy",l:"fight",t:"まだ慣れません。でも、前よりずっと好きです"}],
  lose:[
   {n:"pailin",f:"sad",l:"fight",t:"どうしてモデルと結果が違うのか、ラボに聞かれるでしょう。「今年はグラフではなく、人として練習したからです」と答えます"},
   {n:"nar",t:"その夜、パイリンは父がベッドの下にしまっていた最初のグローブを取り出し、十年ぶりに練習した"}],
  missed:[
   {n:"pailin",f:"sad",l:"fight",t:"ラボは何でもくれました。時間以外は。今年は、本当に間に合いませんでした"},
   {n:"coach",t:"時間なんて誰もくれないわ。自分で取りに行くものよ"}]},
 prod_B:{champion:[
   {n:"nar",t:"バイヨックは小さなノートを開いた。最後のページに一行だけ、「目標：ベルト1本」とある"},
   {n:"prod_B",f:"flustered",l:"fight",t:"この行を線で消す…手が、消してくれない"},
   {n:"nar",t:"結局消さずに、その下に書き足した。「ばあちゃんの技で、勝った」"}],
  final:[
   {n:"prod_B",f:"sad",l:"fight",t:"決勝。判定48対47。一点差で負けた"},
   {n:"prod_B",f:"angry",l:"fight",t:"その一点、どの瞬間だったか全部見えてる。来年、取り返す"},
   {n:"coach",t:"この子、本当に何でも数えるのね"}],
  lose:[
   {n:"prod_B",f:"sad",l:"fight",t:"黄金虎では、一回負けたら、名前が名簿から消えた"},
   {n:"nar",t:"でも今年、あなたの選手名簿にあるのはバイヨックの名前だけだ。あなたはそれを消さない"},
   {n:"prod_B",f:"happy",l:"fight",t:"…ありがとう。この絵、描いて取っておく"}],
  missed:[
   {n:"prod_B",f:"sad",l:"fight",t:"試合が足りなかった。今年は、始めるのが遅かった"},
   {n:"coach",t:"試合が足りてる選手なんていないわ。もっとリングに上がりなさい"},
   {n:"prod_B",f:"happy",l:"fight",t:"覚えた。もっとリングに上がる"}]}};

/* ---- grade ---- */
const QG_RES={champion:60,final:45,semi:34,growth:22,missed:10};
const QG_CUT=[["S",95],["A",82],["B",70],["C",58],["D",46],["E",34],["G",0]];
function qRunScore(G,res,w,l){const f=G.F[casPick(G)],gain=f?Math.max(0,Math.min(20,(ovr(f.a)-8.4)*5)):0,goals=Object.keys((G.casual||{}).done||{}).length;
  return Math.round(QG_RES[res]+goals*4+gain+Math.min(12,w*1.2)-l*.5);}
const qGradeOf=sc=>QG_CUT.find(([g,c])=>sc>=c)[0];

/* ---- hall of fame (kept on this device, apart from the saves) ---- */
const QH_KEY="mtm-quick-hall";
const qHall=()=>{try{return JSON.parse(localStorage.getItem(QH_KEY)||"[]")||[];}catch(e){return [];}};
const qHallSave=H=>{try{localStorage.setItem(QH_KEY,JSON.stringify(H.slice(-200)));}catch(e){}};
const QSTARS={S:3,A:3,B:2,C:2,D:1,E:1,G:1};
const QTITLES=[
 {id:"first",t:"初めての育成完了",d:"選手を一年間育てきる",ok:H=>H.length>=1},
 {id:"champ1",t:"最初の王者",d:"初めて県王者になる",ok:H=>H.some(r=>r.res==="champion")},
 {id:"poor",t:"貧しいジムから王者へ",d:"貧しいジムの選手で優勝する",ok:H=>H.some(r=>r.res==="champion"&&QP_CAMP[r.p]&&QP_CAMP[r.p].w===0)},
 {id:"unbeaten",t:"年間無敗",d:"一度も負けずに優勝する",ok:H=>H.some(r=>r.res==="champion"&&r.l===0)},
 {id:"gradeS",t:"評価S",d:"評価Sで終える",ok:H=>H.some(r=>r.g==="S")},
 {id:"comeback",t:"雪辱の帰還",d:"一度敗れた選手で優勝する",ok:H=>H.some((r,i)=>r.res==="champion"&&H.slice(0,i).some(x=>x.p===r.p&&x.res!=="champion"))},
 {id:"three",t:"三つのジムの王者",d:"3人の選手で優勝する",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=3},
 {id:"all7",t:"七つのジムを制覇",d:"7人全員を育てる",ok:H=>new Set(H.map(r=>r.p)).size>=7},
 {id:"allchamp",t:"七本のベルト",d:"7人全員で優勝する",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7}];
const qTitlesOf=H=>QTITLES.filter(x=>x.ok(H)).map(x=>x.id);
function qHallAdd(G,res,w,l){if(G.casual.hall)return G.casual.hall;const p=casPick(G),f=G.F[p],H=qHall(),before=qTitlesOf(H);
  const sc=qRunScore(G,res,w,l),g=qGradeOf(sc),top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];
  const rng=mulberry32((G.seed^0x2c1b3c6d)>>>0),st=Math.max(1,Math.min(3,QSTARS[g]-(rng()<.35?1:0)+(g==="B"&&rng()<.25?1:0)));
  const hv=typeof qHeartOK==="function"&&qHeartOK(G)?(res==="champion"||res==="final"?"win":"lose"):"";
  const rec={id:Date.now().toString(36)+Math.floor(rng()*1e4).toString(36),p,camp:G.casual.camp,res,g,sc,w,l,o:Math.round(ovr(f.a)*10)/10,top,st,at:Date.now(),m:(G.casual.mentors||[]).map(m=>m.p),hv,bd:typeof qBond==="function"?qBond(G):0,ms:Math.round(G.casual.ms||0),wk:G.week}; /* v1.91.401: heart scene seen, bond, active play time, last week */
  try{window.MTM_STATS&&MTM_STATS.track("quick_end",{girl:p,result:res,grade:g,wins:w,losses:l,heart:hv||"none",bond:rec.bd,minutes:Math.round(rec.ms/60000),end_week:G.week,mentors:rec.m.length,choices:(G.casual.bondLog||[]).map(x=>x[1]).join(",")});}catch(e){}
  H.push(rec);qHallSave(H);try{if(typeof qlbSend==="function")setTimeout(qlbSend,0);}catch(e){} /* v1.91.404: keeps the online board current when the player joined it */const now=qTitlesOf(H),fresh=now.filter(x=>!before.includes(x));
  G.casual.hall={rec,fresh};try{save();}catch(e){}return G.casual.hall;}

/* ---- the ending ---- */
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p),semi=[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&(!c.a||c.a===p)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?(typeof qGoals==="function"?qGoals(G):QGOALS)[G.casual.fail]:null;
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth";
  const H=G.casual?qHallAdd(G,key,w,l):{rec:{g:"G",st:1},fresh:[]},g=H.rec.g;
  const title=(champ?"一年で県王者！":miss?`目標失敗： ${miss.t}`:fin?"県大会準優勝":semi?"準決勝まで進出":"育てた最初の一年")+` · 評価 ${g}`;
  const E=(QEND[p]||QEND.kati)[champ?"champion":miss?"missed":fin?"final":"lose"]||[];
  return {key,title,grade:g,steps:[
   {n:"nar",bg:qcKey(G),t:`一年の歩み：${casName(G,p)}、会場は${QGYM}：試合数 ${w+l} 試合、勝ち ${w} 負け ${l}`},
   ...E.map((s,i)=>i===0?{...s,bg:s.bg||qcHome(G)}:s),
   {n:"coach",f:"happy",bg:qcKey(G),t:"一年契約は終わりね…でも来年、契約を待ってる子がもう一人いるの。まだ暇よね、マネージャー？"},
   ...(typeof qHeartSteps==="function"?qHeartSteps(G,champ||fin):[]), /* v1.91.400: her heart epilogue when the bond is high enough */
   ...qByeSteps(G,champ||fin),
   {n:"coach",bg:qcKey(G),t:"あ、もう一つ。シリチャイっていうチェンマイの古いムエタイジムが、マネージャーを探してるの。あそこの先生、ちょっと口うるさいけど、優しいわよ"},
   {n:"coach",f:"surprised",t:"…個人的に知ってるわけじゃないからね！聞いただけ。ジムを丸ごと見てみたいなら、行ってみなさいよ"},
   {n:"nar",t:`育成結果：評価 ${g} · ${"★".repeat(H.rec.st)}${"☆".repeat(3-H.rec.st)} · クイックモードの栄誉の殿堂に記録しました${H.fresh.length?` · 新しい称号： ${H.fresh.map(id=>QTITLES.find(x=>x.id===id).t).join(", ")}`:""}`},
   {n:"nar",t:`${casName(G,p)}次の選手の先輩役になれるようになりました（新しい周回の前に選べます）`},
   {n:"nar",t:"― クイックモード 完 · ほかの選手はいつでも育てられます · 自分のジムで何人もの選手を育てながら、デートも、年をまたぐ長い物語も楽しみたいなら、シリチャイジムのストーリーモードへどうぞ ―"}]};}
/* v1.91.415 (Man: "does she say goodbye to the manager? how does Umamusume end?"): the last day of the contract.
   She goes home to her camp; if your answers stayed close to her heart she asks to sign again next year instead of saying goodbye. */
const QBYE={kati:{bye:[["nar","","契約最後の日。カティは古いグローブのかばんを肩にかけ、ジムの門の前に立っていた"],["kati","happy","シリチャイジムが待ってます。マネージャーに教わったこと、全部使いますからね"],["kati","flustered","…シリチャイの近くを通ったら、寄ってください。カオソーイ、ごちそうします"]],
  stay:[["nar","","契約最後の日。カティはジムの門の前に立っていた。かばんはまだ、地面に置いたまま"],["kati","flustered","マネージャー、契約は今日で終わりですよね"],["kati","happy","じゃあ…来年、もう一度契約してもらえませんか。今度は、もっと遠くまで連れていってほしいです！"]]},
 mali:{bye:[["nar","","バスターミナルで、マリはお土産の大きな袋をぎゅっと抱えていた"],["mali","happy","チャイヤーに帰ったら、おばあちゃんに全部の試合の話をします〜"],["mali","sad","…うちの海、きれいなんですよ。お暇な時に、遊びに来てくださいね"]],
  stay:[["nar","","バスターミナル。最終のバスはもう出てしまった。マリはまだ同じ場所に立っている"],["mali","flustered","バス、行っちゃいました。マリ、乗り忘れちゃって…本当に忘れたんですよ〜"],["mali","happy","もう一年、契約してもいいですか。おばあちゃんが、このマネージャーは絶対に逃しちゃだめだって〜"]]},
 rin:{bye:[["nar","","リンから一年分のまとめのファイルが届いた。名前は「final_v3」"],["rin","happy","データは全部そろいました。町のジムで、全部使えます"],["rin","sad","…一つだけ、持って帰れない変数があります。マネージャー、あなたです"]],
  stay:[["nar","","リンから一年分のまとめのファイルが届いた。名前は「next_year_v1」"],["rin","flustered","計算しました。もう一年契約すれば、優勝の確率は大きく上がります"],["rin","happy","…本当は、計算していません。ただ、ここにいたいだけです"]]},
 ploy:{bye:[["nar","","プロイのお父さんが、ジムの前までトラックで迎えに来た。窓辺にストップウォッチがぶら下がっている"],["ploy","happy","今年、何でも一人で背負わなくていいってわかった。ありがとう"],["ploy","happy","父さんが、学校の体育館はいつでもマネージャーを歓迎するって"]],
  stay:[["nar","","プロイのお父さんがトラックで迎えに来た。でも、プロイはまだ乗ろうとしない"],["ploy","flustered","父さんが、来年マネージャーは空いてるかって"],["ploy","happy","…私も聞きたかったんだ。来年も、契約しよう"]]},
 fah:{bye:[["nar","","ファーがおばあちゃんのバイクで、最後にジムの前へやってきた"],["fah","pout","お別れに来たんじゃないから！ロッカーの鍵を返しに来ただけ！"],["fah","sad","…おばあちゃんちの隣の長屋のジム、そんなに遠くないから。道、覚えときなさいよ"]],
  stay:[["nar","","ファーがおばあちゃんのバイクでジムの前へやってきた。手にはペンを持って"],["fah","flustered","契約が終わったって平気よ…ファーが自分で、新しくサインするから！"],["fah","happy","来年も、再来年も、何年でも。ファーはもう、どこにも行かないんだから"]]},
 pailin:{bye:[["nar","","パイリンはジムの入館証を返し、もう一度、父の時計を見せてくれた"],["pailin","happy","人の手で育てた一年は、ラボの予想よりずっといい結果になりました"],["pailin","sad","ベクターに戻らなければなりません…でも、ここでは人が人らしく練習していたこと、忘れません"]],
  stay:[["nar","","パイリンが机に契約書を二通置いた。一通にはベクターのラボのロゴがある"],["pailin","flustered","ラボから新しい契約書が来ました。まだサインしていません"],["pailin","happy","もう一通のほうにサインしたいんです。隣に、マネージャーの名前があるほうに"]]},
 prod_B:{bye:[["nar","","バイヨックが今年最後のページを開いた。「契約終了」と書いてある"],["prod_B","happy","一度も笛を吹かないでいてくれて、ありがとう"],["prod_B","sad","新しいノートの最初のページに、あなたを描く"]],
  stay:[["nar","","バイヨックが今年最後のページを開いた。「契約終了」の文字が、線で消されている"],["prod_B","flustered","自分で消した"],["prod_B","happy","来年の目標：同じマネージャー、一人…いい？"]]}};
function qByeSteps(G,title){const p=casPick(G),B=QBYE[p];if(!B)return [];const stay=typeof qHeartOK==="function"&&qHeartOK(G);
  return (stay?B.stay:B.bye).map(([n,f,t],i)=>{const s=n==="nar"?{n:"nar",t}:{n,f:f||"happy",l:"casual",t};if(i===0)s.bg=qcKey(G);return s;});}

/* ---- mentors (replace the old automatic memories) ---- */
const qMentorGain=r=>({top:r.top,v:Math.round(r.st*.25*100)/100,comp:r.res==="champion"?.3:0});
function qLegacyApply(G,f){const sel=(UI.qMentorSel||[]).map(id=>qHall().find(r=>r.id===id)).filter(Boolean).slice(0,2);UI.qMentorSel=null;
  G.casual.mentors=sel.map(r=>{const m=qMentorGain(r);f.a[m.top]=Math.min(20,(f.a[m.top]||0)+m.v);if(m.comp)f.a.comp=Math.min(20,f.a.comp+m.comp);return {p:r.p,g:r.g,st:r.st,top:m.top,v:m.v,comp:m.comp};});
  G.casual.legacy=null;}
function qLegacyHTML(){return "";}
function qmentorHTML(){const m=UI.modal,H=qHall().slice().reverse(),sel=UI.qMentorSel||[],pick=m.pick;
  const card=r=>{const g=qMentorGain(r),on=sel.includes(r.id);return `<button class="qm-c ${on?"on":""}" data-act="qmtog" data-v="${r.id}" aria-pressed="${on}"><img src="${faceSrc(r.p,"happy")}" alt=""><span class="qm-t"><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ${QRES_T[r.res]||""}</small></span><span class="qm-g"><b class="qp-g g-${r.g}">${r.g}</b><i>${"★".repeat(r.st)}</i></span><span class="qm-b">${ATTR_LABEL[g.top]||g.top} +${g.v}${g.comp?` · 冷静さ +${g.comp}`:""}</span></button>`;};
  return `<div class="qm"><h2>先輩を選ぶ</h2><p class="meta">育て終えた周回から2人まで選べます。先輩は自分の得意な武器を後輩に伝えます： ${esc(qpName(pick))} · 星が多いほど効果が大きく、王者は冷静さも伝えます</p>
   <div class="qm-list">${H.map(card).join("")}</div>
   <div class="qm-foot"><button class="btn" data-act="qmgo" data-v="0">先輩なし</button><button class="btn primary" data-act="qmgo" data-v="1">育成開始：${esc(qpName(pick))}${sel.length?` (${sel.length})`:""} ▸</button></div></div>`;}
const QRES_T={champion:"チャンピオン",final:"準優勝",semi:"準決勝",growth:"郡予選敗退",missed:"目標失敗"};


/* ---- v1.91.401 (Man): the player's own Quick Mode numbers — heart scenes, results per girl, time per run; backup to a file ---- */
const qMin=ms=>{const m=Math.max(1,Math.round(ms/60000));return m>=60?`${Math.floor(m/60)} 時間 ${m%60}分`:`${m}分`;};
const qHeartsOf=(H,id)=>[...new Set(H.filter(r=>r.p===id&&r.hv).map(r=>r.hv))];
function qStatsHTML(H){if(!H.length)return "";const timed=H.filter(r=>r.ms>60000),avg=timed.length?timed.reduce((a,r)=>a+r.ms,0)/timed.length:0,best=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),cnt=k=>H.filter(r=>r.res===k).length;
  const rows=CASUAL_IDS.map(id=>{const R=H.filter(r=>r.p===id);if(!R.length)return "";const c=k=>R.filter(r=>r.res===k).length,hv=qHeartsOf(H,id),bd=Math.max(0,...R.map(r=>r.bd||0));
    return `<tr><th>${esc(qpName(id))}</th><td>${R.length}</td><td>${c("champion")}</td><td>${c("final")}</td><td>${c("semi")+c("growth")}</td><td>${c("missed")}</td><td class="qst-h"><i class="qhv ${hv.includes("win")?"on":""}" title="勝利のハートの場面">♥</i><i class="qhv ${hv.includes("lose")?"on":""}" title="来年の約束のハートの場面">♥</i><small title="最高親密度">${bd||""}</small></td></tr>`;}).join("");
  return `<h3>あなたの記録</h3>
   <div class="qst-wrap"><table class="qst"><thead><tr><th></th><th>周</th><th>優勝</th><th>準優勝</th><th>敗退</th><th>失敗</th><th>ハート</th></tr></thead><tbody>${rows}</tbody></table></div>
   <p class="meta">ハートは一人二つ：一つ目は優勝か準優勝の周回で、二つ目は届かなかった周回で。どちらも、ほぼ毎回心に響く答えを選ぶ必要があります</p>`;}
function qHallExport(){const data=JSON.stringify({kind:"mtm-quick-stats",v:1,at:Date.now(),hall:qHall()});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=`muaythaimoe-quick-stats-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function qHallImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.kind!=="mtm-quick-stats"||!Array.isArray(d.hall))throw 0;
  const H=qHall(),ids=new Set(H.map(x=>x.id));let n=0;for(const x of d.hall)if(x&&x.id&&x.p&&!ids.has(x.id)){H.push(x);n++;}H.sort((a,b)=>(a.at||0)-(b.at||0));qHallSave(H);toast(n?`記録を読み込みました ${n} 周`:"このファイルに新しい周回はありません");render();}catch(e){toast("クイックモードの記録ファイルではありません");}};r.readAsText(file);}
if(typeof document!=="undefined")document.addEventListener("change",e=>{const el=e.target;if(el&&el.dataset&&el.dataset.act==="qhimp"&&el.files&&el.files[0]){qHallImport(el.files[0]);el.value="";}});


/* ---- v1.91.402 (Man: "make the stats colorful, something people want to share"): the manager card.
   A Thai fight-poster look — red sunburst, yellow band, stamped numbers, the girl you trained most — drawn on one 1080×1350 canvas,
   so the card on screen and the shared image are the same picture. ---- */
const QC_GC={S:"#e6a817",A:"#c8402c",B:"#b83f76",C:"#2a7d4a",D:"#2f6fb8",E:"#6758c4",G:"#7a7488"};
const qcImgs={};const qcImg=src=>qcImgs[src]||(qcImgs[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;}));
const qcPort=id=>`${ASSET}${id==="prod_B"?"npc_baiyok":id}_casual.webp`;
function qcFav(H){const n={};for(const r of H)n[r.p]=(n[r.p]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||0)[0]||"kati";}
function qcHeart(x,cx,cy,s,fill,line){x.save();x.translate(cx,cy);x.scale(s/32,s/32);x.beginPath();x.moveTo(0,10);x.bezierCurveTo(-16,-2,-14,-16,-6,-16);x.bezierCurveTo(-2,-16,0,-12,0,-9);x.bezierCurveTo(0,-12,2,-16,6,-16);x.bezierCurveTo(14,-16,16,-2,0,10);x.closePath();
  if(fill){x.fillStyle=fill;x.fill();}x.lineWidth=3;x.strokeStyle=line;x.stroke();x.restore();}
function qcFit(x,t,max,size,w){let s=size;do{x.font=`${w||800} ${s}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;s-=2;}while(x.measureText(t).width>max&&s>14);}
async function qcDraw(cv){const H=qHall();if(!H.length)return;const x=cv.getContext("2d"),W=1080,Hh=1350,fav=qcFav(H),R=H.filter(r=>r.p===fav);
  try{await Promise.all([document.fonts.load('800 80px "Chakra Petch"'),document.fonts.load('600 30px "IBM Plex Sans Thai"')]);}catch(e){}
  const [port,logo,...faces]=await Promise.all([qcImg(qcPort(fav)),qcImg(ASSET+"logo.webp"),...CASUAL_IDS.map(id=>qcImg(faceSrc(id,"happy")))]);
  const INK="#1b1530",RED="#d7263d",YEL="#ffd23f",PAPER="#fff4d6",PINK="#ff5fa2";
  x.clearRect(0,0,W,Hh);x.fillStyle=RED;x.fillRect(0,0,W,Hh);
  x.save();x.translate(330,700);for(let i=0;i<28;i++){x.rotate(Math.PI*2/28);if(i%2)continue;x.beginPath();x.moveTo(0,0);x.lineTo(1400,-90);x.lineTo(1400,90);x.closePath();x.fillStyle="#bf1d32";x.fill();}x.restore();
  x.fillStyle=YEL;x.beginPath();x.moveTo(600,150);x.lineTo(W,120);x.lineTo(W,960);x.lineTo(640,1000);x.closePath();x.fill();
  x.fillStyle="rgba(27,21,48,.16)";for(let yy=160;yy<990;yy+=22)for(let xx=620+((yy/22)%2)*11;xx<W;xx+=22){const r=Math.max(0,(xx-620)/460*5);if(r>.4){x.beginPath();x.arc(xx,yy,r,0,7);x.fill();}}
  if(port){const sc=Math.max(700/port.width,1040/port.height),w=port.width*sc,h=port.height*sc;x.drawImage(port,320-w/2,140,w,h);}
  x.fillStyle=INK;x.fillRect(0,0,W,124);if(logo){const lh=88,lw=logo.width*lh/logo.height;x.drawImage(logo,32,18,lw,lh);}
  x.fillStyle=YEL;x.textAlign="right";qcFit(x,"マネージャーカード",560,44);x.fillText("マネージャーカード",1044,62);x.fillStyle="#fff";x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText("Quick Mode",1044,100);
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),timed=H.filter(r=>r.ms>60000),fast=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const ST=[[String(H.length),"育てた周回"],[String(champ),"チャンピオンベルト"],[`${hearts}/${CASUAL_IDS.length*2}`,"ハートの場面"],[fast?qMin(fast):"–","最速クリア"]];
  ST.forEach(([v,l],i)=>{const bx=672,by=176+i*190,rot=(i%2?1.6:-1.6)*Math.PI/180;x.save();x.translate(bx+180,by+80);x.rotate(rot);
    x.fillStyle=INK;x.fillRect(-180+8,-80+8,360,160);x.fillStyle=PAPER;x.fillRect(-180,-80,360,160);x.lineWidth=6;x.strokeStyle=INK;x.strokeRect(-180,-80,360,160);
    x.fillStyle=i===1?RED:INK;x.textAlign="center";qcFit(x,v,320,v.length>5?64:88);x.fillText(v,0,18);x.fillStyle=INK;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(l,0,62);x.restore();});
  x.save();x.translate(40,930);x.rotate(-3*Math.PI/180);x.fillStyle=INK;x.fillRect(0,0,600,118);x.fillStyle=YEL;x.fillRect(0,0,14,118);
  x.textAlign="left";x.fillStyle="#fff";qcFit(x,qpName(fav),540,64);x.fillText(qpName(fav),38,64);
  const best=R.slice().sort((a,b)=>QG_CUT.findIndex(q=>q[0]===a.g)-QG_CUT.findIndex(q=>q[0]===b.g))[0];
  x.fillStyle=YEL;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(`いちばん多く育てた相棒 ${R.length} 周 最高評価 ${best?best.g:"-"}`,38,100);x.restore();
  x.fillStyle=INK;x.fillRect(0,1066,W,284);
  CASUAL_IDS.forEach((id,i)=>{const cx=96+i*148,cy=1146,r=56,mine=H.filter(q=>q.p===id),hv=qHeartsOf(H,id),ch=mine.some(q=>q.res==="champion"),img=faces[i];
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.closePath();x.fillStyle="#2a2340";x.fill();x.clip();if(img){if(!mine.length)x.filter=typeof quLocked==="function"&&quLocked(id)?"brightness(0)":"grayscale(1) brightness(.35)";x.drawImage(img,cx-r,cy-r,r*2,r*2);x.filter="none";}x.restore();
    x.lineWidth=6;x.strokeStyle=ch?YEL:mine.length?(QP_COL[id]||"#fff"):"#3a3354";x.beginPath();x.arc(cx,cy,r+2,0,7);x.stroke();
    if(ch){x.fillStyle=YEL;x.beginPath();x.arc(cx+r-6,cy-r+8,16,0,7);x.fill();x.fillStyle=INK;x.font='800 20px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(String(mine.filter(q=>q.res==="champion").length),cx+r-6,cy-r+15);}
    qcHeart(x,cx-18,cy+r+30,30,hv.includes("win")?PINK:null,hv.includes("win")?PINK:"#4a4366");qcHeart(x,cx+18,cy+r+30,30,hv.includes("lose")?PINK:null,hv.includes("lose")?PINK:"#4a4366");});
  const n={};H.forEach(r=>n[r.g]=(n[r.g]||0)+1);let gx=40;const gw=1000,gy=1272;
  QG_CUT.forEach(([g])=>{if(!n[g])return;const w=gw*n[g]/H.length;x.fillStyle=QC_GC[g];x.fillRect(gx,gy,w-4,34);if(w>40){x.fillStyle="#fff";x.font='800 24px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(`${g}×${n[g]}`,gx+w/2,gy+26);}gx+=w;});
  x.textAlign="left";x.fillStyle="#b9b2d0";x.font='500 24px "IBM Plex Sans Thai",sans-serif';x.fillText("全周回の評価",40,1336);x.textAlign="right";x.fillText("manmercy.github.io/muay-thai-moe",1040,1336);
  cv.dataset.painted="1";}
function qCardHTML(H){if(!H.length)return `<div class="qcard-empty"><b>マネージャーカード</b><span>選手を一周育てきると、あなたのカードがここに出ます</span></div>`;
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0);
  return `<figure class="qcard"><canvas width="1080" height="1350" data-qcard="1" role="img" aria-label="マネージャーカード：育成 ${H.length} 周 優勝 ${champ} 回 ハートの場面 ${hearts}位、${CASUAL_IDS.length*2}"></canvas>
   <div class="qcard-btns"><button class="btn primary qcard-share" data-act="qshare">カードを共有</button><button class="btn qcard-save" data-act="qsave">画像を保存</button><button class="btn gold qcard-lb" data-act="qlbopen">🏆 オンライン順位</button></div></figure>`;}
async function qShare(saveOnly){const cv=document.querySelector("canvas[data-qcard]");if(!cv)return;if(!cv.dataset.painted)await qcDraw(cv);
  const blob=await new Promise(r=>{try{cv.toBlob(r,"image/png");}catch(e){r(null);}});if(!blob){toast("このブラウザでは画像を保存できません");return;}
  const file=new File([blob],"muaythaimoe-manager-card.png",{type:"image/png"});try{window.MTM_STATS&&MTM_STATS.track("quick_share",{runs:qHall().length,how:saveOnly?"save":"share"});}catch(e){}
  try{if(!saveOnly&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Muay Thai Moe",text:"私のクイックモードのマネージャーカード"});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);toast("カードの画像を保存しました");}
{const _rq=render;render=function(){const out=_rq.apply(this,arguments);try{const cv=document.querySelector("canvas[data-qcard]:not([data-painted])");if(cv){cv.dataset.painted="0";qcDraw(cv);}}catch(e){}return out;};}


/* ---- v1.91.404 Quick Mode online board: the best run of each player, top 10 + your rank. Opt-in with a name; removable.
   Server: tools/worker-qlb.js (an endpoint for the existing mtm-online worker). Only the name, girl, grade, score, record and minutes go up. ---- */
const QLB_URL=()=>(typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev")+"/qlb";
const qlbId=()=>{try{let id=localStorage.getItem("mtm_qid");if(!id){const a="abcdefghijklmnopqrstuvwxyz0123456789";id="";for(let i=0;i<20;i++)id+=a[Math.floor(Math.random()*36)];localStorage.setItem("mtm_qid",id);}return id;}catch(e){return "";}};
/* v1.91.499 (Man: "show Quick Mode players' names automatically, like the story board") — everyone is on the board by default under
   their manager name (the newest story save's, or the Quick run's), unless they chose "ออกจากกระดาน" (mtm_qoff) or typed their own name */
const qlbAutoName=()=>{try{const nm=x=>String((x&&x.player&&x.player.name)||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(typeof G!=="undefined"&&G&&G.casual&&nm(G))return nm(G);const c=typeof loadSlot==="function"?loadSlot("c"):null; /* v1.91.500: Quick runs only — the story save keeps its own name */
  return nm(c)||"マネージャー "+qlbId().slice(0,4).toUpperCase();}catch(e){return "";}};
const qlbName=()=>{try{if(localStorage.getItem("mtm_qoff"))return "";return localStorage.getItem("mtm_qname")||qlbAutoName();}catch(e){return "";}};
const qlbBest=()=>{const H=qHall();return H.slice().sort((a,b)=>b.sc-a.sc||(a.ms||9e9)-(b.ms||9e9))[0]||null;};
function qlbSend(){const nm=qlbName(),b=qlbBest();if(!nm||!b||!(typeof lbLive==="function"&&lbLive()))return Promise.resolve();
  const body={id:qlbId(),name:nm,p:b.p,g:b.g,sc:b.sc,w:b.w,l:b.l,res:b.res,ms:b.ms||0,run:b.id,v:typeof VERSION!=="undefined"?VERSION:""};
  return fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(body)}).catch(()=>{});}
function qlbLoad(){if(UI.qlbBusy)return;UI.qlbBusy=true;UI.qlbErr=false;try{fetch(QLB_URL()+"?me="+qlbId()).then(r=>r.ok?r.json():null).then(j=>{UI.qlbBusy=false;if(j&&j.ok)UI.qlbData=j;else UI.qlbErr=true;render();}).catch(()=>{UI.qlbBusy=false;UI.qlbErr=true;render();});}catch(e){UI.qlbBusy=false;UI.qlbErr=true;}}
function qlbHTML(){const D=UI.qlbData,me=qlbId().slice(0,8),L=D&&D.top||[],nm=qlbName();
  const row=(r,i)=>`<li class="${r.c===me?"me":""}"><span class="hofr">${i+1}</span><img class="qlb-f" src="${faceSrc(r.p,"happy")}" alt=""><span class="hofn">${esc(r.name)}<small>${esc(qpName(r.p))} · 勝利 ${r.w} 負け ${r.l}</small></span><b class="qp-g g-${r.g}">${r.g}</b><span class="hofw lbv"><b>${r.sc}</b> 点</span></li>`;
  const list=!D?`<p class="meta">${UI.qlbErr?"今はボードに接続できません。あとでもう一度試してください":"読み込み中…"}</p>${UI.qlbErr?`<button class="btn sm" data-act="qlbretry">もう一度試す</button>`:""}`:L.length?`<ol class="hofl lbl">${L.map(row).join("")}</ol>`:`<p class="meta hofe">クイックモードの順位表にはまだ誰もいません。一番乗りになりませんか？</p>`;
  const M=D&&D.me,b=qlbBest();
  const mine=nm&&M?`<div class="hofme lbme"><span><b>あなたの順位</b><small>${esc(M.name)} · 最高の周回 ${esc(qpName(M.p))} 評価 ${M.g}</small></span><span class="lbrk">#${M.rank}<small>${M.sc} 点</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">名前を変更</button><button class="btn sm ghost qlb-off" data-act="qlboff">順位表から外れる</button></span></div>`
    :nm?`<div class="hofme lbme"><span><b>${esc(nm)}</b><small>${b?"あなたの最高の周回を送信中…":"一周育てきると、順位表に名前が載ります"}</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">名前を変更</button><button class="btn sm ghost" data-act="qlboff">順位表から外れる</button></span></div>`
    :`<div class="hofme"><span><b>順位表から外れています</b><small>いつでも戻れます。表示する名前をここに入力してください（表示されるのは名前、選手、評価、最高の周回の点数だけです）</small></span><span class="hofjoin"><input id="qlbname" maxlength="16" value="" placeholder="表示する名前" aria-label="順位表に表示する名前"><button class="btn sm primary" data-act="qlbjoin">順位表に載る</button></span></div>`;
  return `<p class="meta">各プレイヤーの最高の周回の点数（評価を決める点数と同じです）${D&&D.n?` · 全 ${D.n}人`:""}</p>${mine}<div class="hofcat lbcat">${list}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qlbjoin:()=>{const el=document.getElementById("qlbname"),v=(el&&el.value||"").replace(/[<>]/g,"").trim().slice(0,16);if(!v){toast("先に表示する名前を入力してね");return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
   try{window.MTM_STATS&&MTM_STATS.track("quick_board_join",{});}catch(e){}qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlboff:()=>{try{localStorage.removeItem("mtm_qname");localStorage.setItem("mtm_qoff","1");}catch(e){}(typeof lbLive==="function"&&lbLive()?fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({id:qlbId(),remove:true})}):Promise.resolve()).catch(()=>{}).finally(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlbren:()=>{UI.modal={type:"qname",ren:true,back:UI.modal&&UI.modal.back};render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);},
 qlbretry:()=>{UI.qlbErr=false;UI.qlbData=null;qlbLoad();render();},
 qlbopen:()=>{UI.hofQ=true;UI.qlbData=null;UI.modal={type:"hof",back:"qhall"};render();}});

/* ---- the Quick Mode hall ---- */
function qhallHTML(){const H=qHall(),T=qTitlesOf(H),byP={};for(const r of H){const b=byP[r.p]=byP[r.p]||{n:0,best:null,champ:0};b.n++;if(r.res==="champion")b.champ++;if(!b.best||QG_CUT.findIndex(x=>x[0]===r.g)<QG_CUT.findIndex(x=>x[0]===b.best))b.best=r.g;}
  const all7=new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7;
  return `<div class="qhl"><h2>クイックモードの栄誉の殿堂</h2>${qCardHTML(H)}
   <div class="qhl-girls">${CASUAL_IDS.map(id=>{const b=byP[id],lk=quLocked(id);return `<${b&&b.champ?`button data-act="qcg" data-v="${id}" aria-label="優勝祝いの絵を見る"`:"div"} class="qhl-g ${b&&b.champ?"champ":""}"><img src="${faceSrc(id,"happy")}" alt="" class="${lk?"lk":""}"><b>${lk?"???":esc(qpName(id))}</b><small>${b?`${b.n} 周 · 最高 ${b.best}${qHeartsOf(H,id).length?` · ♥${qHeartsOf(H,id).length}/2`:""}`:"まだ育てていません"}</small>${b&&b.champ?`<i class="qhl-belt" title="優勝 ${b.champ} 回">🏆${b.champ>1?"×"+b.champ:""}</i>`:""}</${b&&b.champ?"button":"div"}>`;}).join("")}</div>
   <p class="meta">カップのついた画像をタップすると、優勝祝いの絵が見られます</p>
   ${qStatsHTML(H)}
   <h3>称号 ${T.length}/${QTITLES.length}</h3>
   <div class="qhl-titles">${QTITLES.map(x=>`<div class="qhl-t ${T.includes(x.id)?"on":""}"><b>${T.includes(x.id)?"🏅 ":"🔒 "}${x.t}</b><small>${x.d}</small></div>`).join("")}</div>
   ${all7?`<button class="btn gold qhl-sp" data-act="qall7">✨ 特別な場面：七本のベルト ▸</button>`:`<p class="meta">7人全員で優勝すると、特別な場面が開きます</p>`}
   <h3>育成の記録（${H.length})</h3>
   ${H.length?`<div class="qhl-runs">${H.slice().reverse().slice(0,30).map(r=>`<div class="qhl-r"><img src="${faceSrc(r.p,"happy")}" alt=""><span><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · 勝利 ${r.w} 負け ${r.l}${r.ms?` · ${qMin(r.ms)}`:""}${r.hv?" · ♥":""}</small></span><span class="pill ${r.res==="champion"?"gold":""}">${QRES_T[r.res]||""}</span><b class="qp-g g-${r.g}">${r.g}</b></div>`).join("")}</div>`:`<p class="meta">育て終えた周回はまだありません</p>`}
   <div class="qhl-io"><button class="btn sm" data-act="qhexp">記録をファイルに保存</button><label class="btn sm">記録を読み込む<input type="file" accept=".json,application/json" data-act="qhimp" hidden></label></div>
   <div class="mfoot"><button class="btn" data-act="qhallback">戻る</button></div></div>`;}
function qAll7Steps(){return [
 {n:"nar",bg:"fair_fest",t:"年末のお寺の祭り。境内の真ん中のリングに「七本のベルト、七つのジム」と書かれた横断幕が掛かっている。クルー・デーンが腕を組んで、その前に立っていた"},
 {n:"kati",f:"happy",l:"casual",t:"本当にみんな来てくれたんですね！シリチャイ、ドーンサック、ピン川、コラート、バンコク、黄金虎、ベクター。七つ全部そろいました！"},
 {n:"mali",f:"happy",l:"casual",t:"マリ、全部のジムにチャイヤーのお菓子を持ってきました〜。取り合いになったら、先に試合ですよ"},
 {n:"rin",f:"happy",l:"casual",t:"七人、七つの型。比較表はもう作ってあります…でも、今夜は開かないほうがよさそうです"},
 {n:"ploy",f:"happy",l:"casual",t:"父さんが、来年はコラートの体育館で合同練習をしないかって"},
 {n:"fah",f:"flustered",l:"casual",t:"誰かに会いたくて来たんじゃないからね！おばあちゃんが行けって言っただけだから！"},
 {n:"pailin",f:"happy",l:"fight",t:"去年は別々のジムで、リングの反対側にいました。今年は一晩だけ、同じ側に立たせてください"},
 {n:"prod_B",f:"happy",l:"fight",t:"集合写真は毎年描いてる。王者が七人…真ん中は、毎年同じマネージャー"},
 {n:"coach",f:"surprised",t:"…なんで、あの人がここに立ってるのよ"},
 {n:"nar",t:"クルー・デーンがチョムプーに一度だけうなずき、チョムプーは腕を組んで返した。寸分たがわず、同じ構えだった"},
 {n:"coach",f:"happy",t:"聞かないで。知らなくていいの…私の小さなジムは、七人全員を王者に送り出したのよ。どの年も、やった甲斐があったわ"},
 {n:"nar",t:"その夜、七人が一緒にリングに上がった。戦うためではなく、そろってワイクルーをするために。誰も消えてほしくないと願う、お祭りの明かりの下で"}];}
if(typeof ACT!=="undefined"){const _go=ACT.casualgo;Object.assign(ACT,{
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}
  if(!(d&&d.mOk)&&qHall().length){UI.qMentorSel=[];UI.modal={type:"qmentor",pick};try{AU.sfx("ui");}catch(e){}render();return;}
  _go({v:pick});},
 qmtog:d=>{const s=UI.qMentorSel=UI.qMentorSel||[];const i=s.indexOf(d.v);if(i>=0)s.splice(i,1);else{if(s.length>=2)s.shift();s.push(d.v);}try{AU.sfx("choose");}catch(e){}render();},
 qmgo:d=>{const pick=UI.modal&&UI.modal.pick;if(!pick)return;if(d.v!=="1")UI.qMentorSel=[];const sel=UI.qMentorSel;ACT.casualgo({v:pick,mOk:1});},
 qhall:()=>{UI.modal={type:"qhall"};render();},
 qhexp:()=>qHallExport(),
 qshare:()=>{qShare(false);},
 qsave:()=>{qShare(true);},
 qhallback:()=>{UI.modal={type:"casual"};render();},
 qcg:d=>{UI.modal={type:"qcg",id:d.v};render();},
 qall7:()=>{const tmp=!G;if(tmp){G=newGame({seed:7});G.__tmp=1;}UI.modal=null;UI.title=null;try{AU.startMusic("parade");}catch(e){}playScene(qAll7Steps(),()=>{try{AU.startMusic("title");}catch(e){}if(G&&G.__tmp)G=null;UI.title="menu";UI.modal={type:"qhall"};render();},{bg:"fair_fest",look:"casual",parade:true});}});}
function qcgHTML(){const id=UI.modal.id;return `<div class="cdfull" data-act="qhall"><img src="${ASSET}cg_champ_${id}.webp" alt=""><p class="meta center">${esc(qpName(id))} · 県チャンピオン · タップで戻る</p></div>`;}
