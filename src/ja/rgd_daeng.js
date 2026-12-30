/* ================= v1.91.577 (Man, 28 Dec 2026): side quest "the letters that never arrived" — Kru Daeng, Kru Thongbai and Saet =================
   Man's story, script draft 2 (project doc claude/kru-daeng-letters-quest.md). The first province belt → Saet phones → four provinces keep one letter each, taken on a trip there in any order → Surin.
   State: G.region.dl = {s 1 looking · 2 all four found · 3 home again, got{province:stars}, w{province:the first word read wrong}, last, b morning scene seen, v how many times somebody has spoken}
   The four letters: DL_LET and the games: rgd_letters.js. Rewards are proposals until Man gives the numbers (DL_GIVE). */
const DL_P=["nan","suphan","surat","buriram"],DL_GIVE={letter:10,end:40};
const dlQ=G=>G&&G.region&&G.region.dl||null;
const dlAt=(G,p)=>{const q=dlQ(G);return !!(q&&q.s===1&&DL_P.includes(p)&&!q.got[p]);};
const dlN=(t,x)=>Object.assign({n:"nar",t},x||{}),DL_IMG={"クルー・トーンバイ":["thong_stern","thong_shy","thong_smile"],"セート":["saet_happy","saet_sigh"]},
 dlS=(who,t,m)=>({n:"npc",who,t,img:DL_IMG[who]?DL_IMG[who][m||0]:/^(ใส|วาว|เงา|เกลี้ยง)$/.test(who)?"bald_happy":undefined}),/* m: which of her faces. The four students share one picture on purpose */
 /* his everyday clothes from the first line to the last, also while the camp is in its Christmas suits */dlC=(t,m)=>({n:"npc",who:"クルー・デーン",img:m?"coach_awkward":"coach_plain",t});
const dlPick=(...o)=>({n:"nar",t:"なんて答える？",choice:o.map(([t,then])=>({t,then:then||[]}))});
/* what the people on the trip say: the same moment, six different mouths. "_" is for a trip without any of the five; a line that starts with * is told, not said */
const DL_SAY={
 a:{kati:"わたし、何も聞いてません！…全部聞きました",mali:"マリ、誰にも言いません～ ジムのみんな以外には",rin:"秘密は四秒もちました",ploy:"…秘密を守るの、上手だね",fah:"あはは、自分で言った！ファー、この子好き！",_:"*みんな、鳥を見るふりをした"},
 b:{kati:"クルーもこんなこと書いてたんだ… わたしが照れます",mali:"「待ってるって言ってくれ」ですって～ マリ、もう一回読みたいです",rin:"三十六通、全部読めない。とても安定しています",ploy:"からかわないでおく。…二日くらい",fah:"クルーにも若い頃があったの！？うそだ！",_:"*しばらく、誰も話さなかった"},
 c:{kati:"船、呼びましょうか？わたし声大きいですよ！",mali:"マリのスマホで照らします～？…あと三パーセント",rin:"桟橋の明かりは故障。日没まで十四分です",ploy:"あのまま回らせとくの？",fah:"泳いで取ってこようか！ファー泳げるよ！",_:"*船が五周目に入った"},
 d:{kati:"玉ねぎ、ですか…",mali:"甘い玉ねぎですか～",rin:"料理中ではない。玉ねぎもない。以上です",ploy:"…どこの玉ねぎ",fah:"料理してたんだ！",_:"*みんな顔を見合わせた。玉ねぎ？"},
 e:{kati:"すごく大事な手紙なんですね。あんなに守ってるもの",mali:"ほかの子はゲームだったのに～ なんでこの子は試合なんですか",rin:"一番手が番をしてます。つまり最後の一通です",ploy:"紙一枚で、もったいぶるね",fah:"やっと戦える！…あれ、で、なんで大事な手紙なの？",_:"*この一通は、ほかより大事らしい"},
 f:{kati:"クルー、さっきまで歌ってましたよね",mali:"クルー～ 目が閉じきってませんよ～",rin:"いびきがいつもの二倍速です。寝たふりですね",ploy:"クルー。起きてるなら起きてるって言って",fah:"耳に息吹いていい！？",_:"*クルーのひざは、まだ歌に合わせて揺れている"},
 g:{kati:"クルーも逃げるんですか！",mali:"クルー、足速かったですか～",rin:"後ろに下がるなって、教わりましたけど",ploy:"…今朝、私を十キロ走らせた人がね",fah:["クルーは奥さんが怖いんだ！","coach:ファー、田んぼ一周"],_:"*クルー・デーンは天井を見上げた。外なのに"},
 h:{kati:"待ってください、ヌアンって、あのたれ耳の—",mali:"マリ、ヌアン知ってます！ヌアンは—",rin:"一枚目にはっきり書いてあります。ヌアンは—",ploy:"…誰も言ってないの？ヌアンは—",fah:["え、ヌアンって—","*ンガオがぎりぎりでファーの口をふさいだ"],_:"*ヌアンが誰か、言いかけた子がいる—"},
 i:{kati:"クルー！ガード上げて！教えてくれたじゃないですか！",mali:"クルー～ ガード！ガード！",rin:"クルー、全部がら空きです",ploy:"…本当に打たれるつもり？",fah:"クルー！よけて！よけ方わかる！？",_:"*誰かがガードと叫ぶ。デーンは動かない"},
 j:{kati:"わたし、何も言ってません！…ヌアンちゃんに会いたいなって",mali:["マリは笑いません。マリは—","*マリは枕に顔をうずめた。肩が震えている"],rin:"イヌ科の動物です。…その言葉は言ってません",ploy:"私でも、誰にも言わない",fah:"ファー、一周してくる！もう無理！",_:"*ちょうど隣の犬がほえた。誰も目を合わせられない"},
 k:{kati:"クルー、わたしに一度も話してくれませんでした",mali:"マリにティッシュください… 二枚",rin:"五時から昼まで、七時間です。…七時間も",ploy:"*プロイが皿洗いに立った。もう全部洗ってあるのに",fah:"*ファーが黙った。この旅で初めてだ",_:"*誰かが菓子皿を、そっとクルー・デーンの前へ寄せた"}};
const DL_FC={a:"surprised",b:"flustered",d:"surprised",g:"surprised",h:"surprised",i:"surprised",k:"sad"};
/* a different one of them each time, in the order they are closest */
function dlSay(k,L){const q=dlQ(G)||{};const id=L.length?L[(q.v=(q.v||0)+1)%L.length]:"_",v=DL_SAY[k][id]||DL_SAY[k]._;return (Array.isArray(v)?v:[v]).map(t=>t[0]==="*"?dlN(t.slice(1)):t.startsWith("coach:")?dlC(t.slice(6)):id==="_"?dlN(t):{n:id,f:DL_FC[k]||"happy",l:"casual",t});}
const dlRide=T=>(T?rfRide(G,T):roster(G).filter(f=>CANON_IDS.includes(f.id)&&!isAway(G,f.id))).map(f=>f.id);
const dlDust=(n,t)=>{G.dust=(G.dust||0)+n;save();toast(`${t} · 星のかけら +${n}`);};

/* ---------- d0: a strange number ---------- */
const dlCall=()=>[dlN("夜の十時半。ジムの電話が鳴る。知らない番号だ"),dlS("セート","シリチャイジムのマネージャーさん？声は小さくね。父さん、近くにいる？"),dlPick(["誰のお父さん？"],["間違い電話じゃ？"]),dlS("セート","私の父さん！クルー・デーンだよ！"),
 dlN("後ろで、カティが水の器を落とした"),{n:"kati",f:"surprised",l:"casual",t:"クルーに娘さんが！？"},dlS("セート","奥さんもいるよ。誰も言わなかった？…ああ、父さんなら「誰も聞かなかった」って言うね"),dlS("セート","私はセート。オレンジ色って意味。父さんの赤と母さんの金を混ぜたの"),
 dlS("セート","父さんと母さんは四十年、同じことで言い合ってる。父さんは、兵隊のころ毎月手紙を出したって。三十六通"),dlS("セート","母さんは、半分しか届いてないって。その半分に何が書いてあったかは、教えてくれない"),
 dlS("セート","昨日ナーンの郵便局から電話があって。宛名の読めない古い封筒があるって。…どこへ消えたか、わかった気がする"),{n:"kati",f:"flustered",l:"casual",t:"クルーの字… わたし、ミミズの絵だと思ってました"},
 dlS("セート","四通見つかったの。地方に一通ずつ。ナーン、スパンブリー、スラーターニー、ブリーラム。どうせ旅に出るんでしょ、取ってきて。父さんには内緒で"),dlC("誰と話してる"),
 dlPick(["保険の勧誘です",[dlC("もう入ってると言っとけ。両ひざにな")]],["間違い電話です",[dlC("こんな夜中に、熱心な間違い電話だな")]]),dlN("電話の向こうが少し黙って、小さく笑った。クルー・デーンにそっくりだ"),dlN("サブクエスト：届かなかった手紙 0/4・地図に封筒が出ている県へ。旅で寄ったときに受け取れる")];

/* ---------- the four provinces ---------- */
const DL_STOP={
 nan:{bg:"nan_steps",game:"DL1",in:L=>[dlN("郵便局の前に、もう誰かが待っていた。朝日が頭に反射して、目を細めるしかない"),dlS("サイ","シリチャイジムの方ですか？ソー・ロナーンジムのサイです。先生に手紙を取ってこいと言われました。言われたことは誰にも言うなとも言われました"),dlS("サイ","…"),dlS("サイ","今、言っちゃいましたね？"),...dlSay("a",L),
   dlS("郵便局員","これ、僕が生まれる前に届いたんですよ。封筒に大きく「なーんて長い別れ」って。昔の人がナーンと読んで、ナーンに送ってきた。まあ、間違ってませんね"),dlS("サイ","じゃあ勝負です。水をかついで先に坂の上に着いたら、手紙をどうぞ。うちのジムは何でもこう決めます。皿洗い当番も")],
  win:[dlS("サイ","勝ったうえに、水もいっぱい。…先生、絶対あなたを気に入ります。わたしが言ったって内緒ですよ")],lose:[dlS("サイ","あげます。もらってほしいんです。わたしが持って帰ると、すぐなくすので")],out:L=>dlSay("b",L)},
 suphan:{bg:"suphan_yard",game:"DL2",in:L=>[dlN("昼下がりの寺の庭。つるつる頭が五つ並んでいる。遠くから見ると、卵屋の店先だ"),dlS("ワーオ","トーンバイ先生に言われて来たんじゃありません"),dlN("誰も聞いてない"),dlN("この子がサイかどうか、聞いてみた"),dlS("ワーオ","ワーオです。サイのほうが頭がとがってます"),
   ...(L.includes("rin")?[{n:"rin",f:"happy",l:"casual",t:"目で測りました。違いは二ミリです"}]:[]),dlS("ワーオ","封筒は、わたしたちの誰かが持ってます。よく見ててくださいね")],
  win:[dlS("ワーオ","うちの母でさえ、学校の迎えで違う子を連れて帰ります")],lose:[dlS("ワーオ","いいですよ、あげます。スイカまでじっとしてたのに、まだ選べないんですね")],
  out:()=>[dlN("中には一枚だけ。二枚目はどこかと聞いてみた"),dlS("ワーオ","…知りません。全然知りません。先生がグローブの箱にたたんでしまってることも、知りません"),dlS("ワーオ","わたし、お先に失礼します")]},
 surat:{bg:"surat_pier",game:"DL3",in:L=>[dlN("夕方五時。桟橋の明かりが壊れている。沖で船が一そう、ぐるぐる回り、乗っている人が封筒を振っていた"),dlS("ンガオ","封筒が雨にぬれて、読めたのは「スラ」だけ。それで郵便屋さんは島の雑貨屋に届けたんです。おじさんは捨てるのも悪いからって、四十年、冷凍庫の横に貼ってます"),...dlSay("c",L),dlS("ンガオ","ちょっと待ってください"),
   dlN("ンガオが頭を日に向ける。オレンジの光が跳ねて、電柱に当たり、魚のバケツに当たり、あなたの顔に当たった"),dlS("ンガオ","…わたしたちの頭は役に立たないって、言われたことがあるんです")],
  win:[dlS("店のおじさん","新しい灯台かと思ったよ。…四つも？役場もやるねえ")],lose:[dlS("店のおじさん","暗くなって、やっと桟橋が見えた！ぐるぐる回って、油が切れるところだったよ")],
  mid:L=>[dlS("ンガオ","先生は泣いてませんよ。手紙が見つかったって聞いたとき、玉ねぎのせいだって"),...dlSay("d",L),dlS("ンガオ","玉ねぎですって。むいてもいないのに")],out:()=>[dlN("今度は、読み終えても誰も笑わなかった")]},
 buriram:{bg:"buriram_rail",bout:1,in:L=>[dlN("駅の裏に小さなリングがある。クリアンが一番上のロープに座って待っていた。封筒はモンコンに挟んである"),dlS("クリアン","サイもワーオもンガオも、甘すぎ"),dlS("クリアン","私はジムの一番手。これが欲しけりゃ、上がって取りに来て"),...dlSay("e",L),
   dlS("クリアン","最後の一通。郵便袋が汽車から落ちたの。家まであと一駅のところで。…私には読めないけど、先生は寝言で「朝五時」って言ってた")],
  win:[dlS("クリアン","持ってって。…でも、先生に一人で読ませないでね")],lose:[dlS("クリアン","まだあげない。ご飯を食べて、また上がっておいで")],out:()=>[dlN("リングの裏を汽車が通る。最後の車両が過ぎるまで待って、手紙をたたんだ")]}};
const DL_GM=()=>({DL1,DL2,DL3});
function dlRun(T,done){const p=T.dest,X=DL_STOP[p],L=dlRide(T),o={bg:X.bg,look:"casual"},read=st=>playScene((X.mid?X.mid(L):[]).concat([dlN("ぱりぱりに古びた封筒。中はクルー・デーンの字だ")]),()=>DL7.open(p,r=>{const q=dlQ(G);q.got[p]=st;q.w[p]=r.first||null;q.last=gameWeek(G);const n=Object.keys(q.got).length;dlDust(DL_GIVE.letter,`届かなかった手紙 ${n}/4`);
   if(n>=4)q.s=2;save();playScene([...X.out(L),...(n>=4?[dlS("セート","（電話）四通そろったよね？…じゃあ父さんを引っぱってきて。スリンの母さんの家。先に言っちゃだめ、車の修理を始めるから")]:[])],done,o);}),o);
 if(X.bout){playScene(X.in(L),()=>dlBout(T,X,o,()=>playScene(X.win,()=>read(3),o),done),o);return;}
 playScene(X.in(L),()=>DL_GM()[X.game].open(r=>playScene(r.win?X.win:X.lose,()=>read(r.star),o),{me:L[0]||dlMe()}),o);}
/* Kliang, number one of the camp: a real bout over three rounds, as strong as a local fighter of that week. Lose and climb in again, or leave the letter for the next visit */
function dlBout(T,X,o,won,done){const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){playScene([dlN("今日は誰も戦えない。クリアンは手を振って、ここで待ってると言った")],done,o);return;}
 let pick=null;playScene([dlN("三ラウンド、戦績なし、費用なし。誰を出す？",{choice:[...riders.slice(0,5).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),{t:"また今度",nk:1,then:[dlS("クリアン","どこにも行かないよ。うちのジムの名前は「長く待つ」って意味だから")]}]})],()=>{if(!pick){save();done();return;}
  const me=G.F[pick],inj=me.injury||0,R=G.region,n=R.dlBn=(R.dlBn||0)+1,opp=REGION.localOpp(G,"buriram",me,`dl${T.abs}_${n}`,1),f=G.F[opp];f.name="クリアン";f.full="クリアン・ソー・ロナーン";f.sprite="bald";(R.gc=R.gc||[]).push(opp);
  const b={id:`rgdl${T.abs}_${n}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r:"isan",side:1},bg:"bg_buriram_rail.webp",title:"クリアン、ソー・ロナーンジムの一番手"};
  openFight(b,()=>{me.injury=inj;const l=R.lastRes,res=l&&l.bid===b.id?l.res:null;save();if(res==="W")won();else playScene(X.lose,()=>dlBout(T,X,o,won,done),o);});},o);}

/* ---------- d3b: the envelope under your arm ---------- */
const dlMorning=()=>[dlN("夜明け前、クルー・デーンが一人で庭を掃いている。左に掃いて右足、右に掃いて左足。あなたの前で止まった"),dlC("何の封筒だ"),dlPick(["電気代です",[dlC("最近の電力会社は、ミミズみたいな字だな")]],["ファンからです",[dlC("ひどい字だ。練習しろと言っとけ")]]),dlN("三歩掃いて、もう一度、封筒を振り返った"),dlC("…この字、どこかで見たな"),{n:"kati",f:"flustered",l:"casual",t:"わたしです！わたしの字です！"},dlC("カティ、書き取り三ページ")];

/* ---------- Surin ---------- */
function dlSurin(done){const L=dlRide(null),q=dlQ(G),yard={bg:"thong_camp",look:"casual"},ring=yard,night=yard;
 const d5=[dlN("「スリンへようこそ」の看板が見えた。デーンはすぐ寝た",{bg:"farm"}),dlC("…ぐー"),...dlSay("f",L),dlC("ぐー！"),dlPick(["じゃあ、ソー・ロナーンジムに入りますね",[dlN("クルー・デーンが片目を開けた"),dlC("通り過ぎてもいいぞ。何もない。頭しかない")]],["セートさんがよろしくって",[dlC("…お前たちには電話して、父親にはなしか")]])];
 const d6=[dlN("木の門が開く。つるつる頭が四つ、まぶしく並ぶ。真ん中にもう一つ。この頭だけは笑っていない"),dlS("クルー・トーンバイ","誰だい"),dlS("セート","見えてるでしょ、母さん",1),...(G.seen&&G.seen.daeng_leave?[dlS("クルー・トーンバイ","こないだ孫の結婚式で、ずっと柱の陰に隠れてて、ワイクルーで腰を痛めたなんて言ってた人なら見たよ"),dlC("…腰は本当に痛めたんだ",1),dlS("クルー・トーンバイ","私から逃げるときにね")]:[dlS("クルー・トーンバイ","ソンクラーンに帰ると言って、どの年かは言わなかった人なら見たよ"),dlC("…車が壊れたんだ",1),dlS("クルー・トーンバイ","車は壊れても足は元気。裏口から逃げてったね")]),...dlSay("g",L),
  dlS("クルー・トーンバイ","うちに入りたきゃ、うちの子を倒してからだよ"),dlS("セート","母さん、朝の四時から料理して待ってたよ"),dlS("クルー・トーンバイ","セート！",1)];
 const d7=[dlN("机いっぱいの料理。誰も手をつけない。あなたは四通の手紙を、おひつの横に置いた"),dlN("トーンバイは長いこと見ていた。それから立って、古いグローブの箱から、たたんだ紙を一枚取り出した"),dlS("クルー・トーンバイ","三年で、届いたのはこの一枚だけ"),
  dlN("二枚目：「…すごく寒い。でも毎晩ヌアンが抱きついて寝てくれる。あったかい。ヌアンがいなきゃ、俺はだめだ。自分より先にヌアンに飯をやるけど、怒るなよ — デーン」"),...dlSay("h",L),dlS("クルー・トーンバイ","まだ話は終わってない！"),dlS("ワーオ","でも先生、一枚目に—"),dlS("クルー・トーンバイ","ワーオ！"),dlS("ワーオ","はい！"),dlS("クルー・トーンバイ","デーン、リングに上がりな"),dlC("先に飯にしないか",1),dlS("クルー・トーンバイ","上がりな"),
  dlN("彼女はグローブをはめ、彼ははめない。デーンはリングの真ん中で腕を組み、それきり動かなかった"),...dlSay("i",L),dlC("いい。これは、ずっと前からの借りだ"),dlS("セート","マネージャー、止めて。私は三十年止めてきて、もう声が出ない",1)];
 const d7e=w=>[...(w?[dlN("パンチは空中で止まった。デーンの鼻まで、あと一寸")]:[dlN("クルー・デーンは尻もちをつき、床から見上げた"),dlC("…ヌアンは犬だぞ、トーン",1),dlN("続くはずのパンチが、空中で止まった")]),dlN("四十年前。若い兵隊が簡易ベッドで丸くなり、その上で、たれ耳の犬がまるごと寝ていた",{cg:"cg_daeng_dog"}),dlN("ジム中が静まりかえる。トーンバイの頭が、あごからてっぺんまで、ゆっくり赤くなった"),dlS("クルー・トーンバイ","…知ってるよ！",1),dlN("行き場をなくしたグローブで、デーンの肩のほこりを払ってやった"),
  ...(w?[]:[dlN("それからリングを降りて、ふんわり拳バームを持って戻ってきた"),dlS("クルー・トーンバイ","じっとしてな"),dlC("最初から動いてないだろ")])];
 const bad=DL_P.map(p=>q.w[p]).find(Boolean);
 const d8=[dlN("料理はすっかり冷めた。トーンバイは誰の顔も見ずに、全部温め直した"),dlS("セート","母さん…知ってたって、いつから",1),dlS("クルー・トーンバイ","三十年ちょっと",1),dlS("セート","三十！？"),dlS("クルー・トーンバイ","父さんの軍曹が法事に来て、集合写真を見せびらかしてね。兵隊十二人と犬一匹。一人ずつ指さして、最後に犬を指して、こいつがヌアンだって",1),dlS("セート","じゃあ、なんで父さんに言わなかったの",1),dlS("クルー・トーンバイ","なんて言えばいいんだい！もう頭を剃っちまったのに！",1),
  dlN("サイ、ワーオ、ンガオ、クリアンは黙っている。でも四人の肩がそろって震えていた"),dlS("クルー・トーンバイ","「犬」って言った子は田んぼ一周！",1),...dlSay("j",L),dlS("クルー・トーンバイ","三年、寺の庭を掃いた。左に掃いて右足、右に掃いて左足。掃除でフットワークを覚えた人は初めてだと、尼さんに言われたよ"),dlPick(["クルー・デーンも、うちの庭をそうやって掃きます"],["その動き、見覚えが"]),dlS("クルー・トーンバイ","…どこで覚えたんだい"),
  dlC("おまえからだ。兵隊に行く前、家の前を掃くおまえをよく見てた",1),dlN("トーンバイは黙って、デーンの皿にカレーをもう三杯よそった"),...(bad?[dlS("クルー・トーンバイ",`で、ここを読んだのは誰だい、「${bad}」って… 私も最初はそう読んだよ`)]:[])];
 const d9=[dlN("三十六通目は最後に取ってあった。ほかの手紙より、ゆっくり読んだ",{show:[]}),dlS("クルー・トーンバイ","…朝の五時"),dlS("クルー・トーンバイ","あの朝、私は寺の庭を掃いてた。汽笛が聞こえてね。今日は時間どおりだ、なんて思ったよ"),dlN("誰もいないホーム。若い兵隊が布の鞄に腰かけ、道ばたの花を握っている。空が白み始めていた",{cg:"cg_daeng_station"}),{...dlC("昼まで待った。寝てるんだと思ってな"),cg:"cg_daeng_station"},dlN("しばらく、誰も何も言わなかった",{cg:"cg_daeng_station"}),...dlSay("k",L),dlS("セート","じゃあ、なんで帰ってこなかったの、父さん",1),
  dlC("兵隊の頃、チャイの兄貴のところの近くで撃たれたんだ。兄貴が自転車に乗せて病院まで運んでくれて、それからミットで、もう一度歩けるようにしてくれた"),dlS("クルー・トーンバイ","そんな夜中に、誰がその人を呼びに行ったのさ"),dlC("…ヌアンだ。あいつが走ってって、チャイの兄貴が起きるまで吠えた",1),dlN("クルー・トーンバイは長いこと黙っていた。それから空の茶碗にごはんをよそい、クルー・デーンの隣の空いた場所に置いた"),dlS("クルー・トーンバイ","あの子のだよ",1),
  dlC("駅に迎えがおらんかった時、思い浮かんだ門はひとつだけだった。かんぬきのない門だ"),dlC("ワシが負け続けてたころ、チャイの兄貴が毎日カオソーイを食わせてくれた。それで一年手伝った。それからもう一年。…ムエタイってのはそういうもんだ。一ラウンド終われば、また次のラウンドがある"),dlS("クルー・トーンバイ","知ってる。だから追いかけなかった"),dlS("クルー・トーンバイ","あっちの子には、あんたしかいない。うちには頭が四つもある"),
  dlPick(["月に一度。ジムから休みを出します",[dlC("…休めるのか？",1),dlS("クルー・トーンバイ","四十年目に知った")]],["トーンバイ先生も、うちに遊びに来てください",[dlS("クルー・トーンバイ","…見に行くよ。人の亭主を四十年も取ってるのは、どんなジムだい",1)]])];
 const d10=[dlN("夜明け前、クルー・デーンは一人で汽車で帰ると言った。脚を伸ばしたいそうだ",{show:[]}),dlN("ホームには、もう誰か立っていた。ジャージ姿で、重ね弁当を持って"),dlC("…見送りか",1),dlS("クルー・トーンバイ","見送りじゃない。運動だよ"),dlC("弁当箱を持って運動か"),dlS("クルー・トーンバイ","重いんだよ！",1),dlN("汽車が入ってくる。駅の時計はちょうど五時"),dlC("迎えに来るのが遅くなったね"),dlS("クルー・トーンバイ","たった四十年さ",2)];
 const end=()=>{q.s=3;if(typeof letAgain==="function")letAgain(G);q.last=gameWeek(G);dlDust(DL_GIVE.end,"クルー・デーン、家に帰る");for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+5);G.log=G.log||[];G.log.push("手紙四通を、スリンのクルー・トーンバイに届けた。四十年遅れで");save();done();};
 playScene(d5,()=>playScene(d6,()=>DL5.open(r=>playScene(r.win?[dlS("サイ","負けました、先生！"),dlS("クルー・トーンバイ","なんでうれしそうなんだい")]:[dlS("クルー・トーンバイ","入っていい。ただし皿洗いが先"),dlN("皿は四十枚。たらいは頭を洗うのと同じやつだ")],
  ()=>playScene(d7,()=>DL6.open(r2=>playScene(d7e(r2.win),()=>playScene(d8,()=>playScene(d9,()=>playScene(d10,end,{bg:"surin_station",look:"casual"}),night),night),ring)),yard),yard),{me:L[0]||dlMe()}),yard),yard);}

/* ---------- once a week at camp: the call, the morning, the road to Surin, and what came after ---------- */
function dlWeek(G,done){const R=G.region,now=gameWeek(G);if(!R||G.casual||G.demo||G.trial||(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs))return false;const q=R.dl;
 if(!q){if(R.trip||REGION.beltTotal(G)<1)return false;playScene(dlCall(),()=>{R.dl={s:1,got:{},w:{},last:now,v:0};save();done();},{bg:"camp_night",look:"casual"});return true;}
 const n=Object.keys(q.got).length;
 if(n>=3&&!q.b&&q.s<3&&now>q.last){q.b=1;playScene(dlMorning(),()=>{q.last=now;save();done();},{bg:"camp_day",look:"casual"});return true;}
 if(q.s===2&&now>q.last&&!R.trip){let go=0;playScene([dlN("四通そろった。セートから、今日は母さんの料理がやけに多い、と連絡が来た",{choice:[{t:"クルーをスリンへ連れて行く",fx:()=>{go=1;}},{t:"来週にしよう",nk:1,then:[dlN("クルー・デーンは壁の地図を長いこと見て、ひざが痛いと言った")]}]})],()=>{if(go)dlSurin(done);else{q.last=now+1;save();done();}},{bg:"camp_day",look:"casual"});return true;}
 if(q.s===3&&!q.m&&now>=q.last+4){q.m=1;addMail(G,{kind:"letter",from:"セート・ソー・ロナーンジム",title:"五通目の手紙",body:"シリチャイジムの皆さんへ\n\nプーケットの郵便局から電話があった。もう一通見つかったって。残りはまだ全国に散らばってる。通りかかったら、聞いてみてほしい。\n\n母さんが髪を伸ばし始めた。今、一センチ。サイ、ワーオ、ンガオ、クリアンは、まねするかどうか会議中。\n\n父さんのためじゃないって言ってる。寒いからだって。\n\n— セート\n\n追伸 今日は三十四度。"});save();return false;}
 if(q.s===3&&!q.vis&&now>=q.last+8&&!R.trip){q.vis=1;playScene([dlS("クルー・トーンバイ","散らかったジムだね"),dlN("そう言いながら、大きなカレー鍋を机の真ん中に置いた"),dlS("クルー・トーンバイ","やせた子だね、食べな。…デーン、あんたも"),{n:"kati",f:"happy",l:"casual",t:"トーンバイ先生、クルーは朝の五時から髪をとかしてました！"},dlC("カティ、ジムを一周"),dlS("クルー・トーンバイ","走らなくていい。そこに座ってな",2)],()=>{for(const f of roster(G)){f.morale=Math.min(100,(f.morale||0)+6);f.fatigue=Math.max(0,(f.fatigue||0)-10);}save();done();},{bg:"camp_day",look:"casual"});return true;}
 return false;}
/* the envelope on the travel map */
const dlPin=()=>pxIcon(["kkkkkkkkkkkk","kwwwwwwwwwwk","kwrwwwwwwrwk","kwwrwwwwrwwk","kwwwrwwrwwwk","kwwwwrrwwwwk","kwwwwwwwwwwk","kkkkkkkkkkkk"],{k:"#2a1626",w:"#fff3d6",r:"#d8343a"});
