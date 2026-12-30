// ================= MUAY THAI MOE — Christmas event 2026 "ซานต้าค่ายศิริชัย" =================
/* v1.91.288 (Man): a Christmas event like Loy Krathong — a code brings a letter from the village school; the camp plays Santa
   for the kids' party (story scenes in the Christmas outfits), a gift-handing mini-game with three endings, a walk under the
   city lights with one girl, and a seasonal gacha machine. Event and machine run 20 Dec – 4 Jan; the code works any time.
   Cast: the five heroines + Kru Daeng in every save; Baiyok (once she is free), Pailin (once met) and Nang Tani (shrine built) join. */
const XMAS_FEST={get from(){return xmasYr()+"-12-04";},get to(){return (xmasYr()+1)+"-01-04";}}; /* v1.91.526 (Man): every real year */ /* Man (3 Dec 2026): opens 4 Dec, the day of release; the round-up still waits for 25 Dec */
/* Man (3 Dec 2026): the event opens at noon on 4 Dec, together with Coach Daeng's announcement */
const xmasBeforeNoon=()=>todayStr()===XMAS_FEST.from&&new Date().getHours()<12;
function xmasOn(){if(liveEvOff())return false;const t=todayStr();return evTest()||(t>=XMAS_FEST.from&&t<=XMAS_FEST.to&&!xmasBeforeNoon());}
/* v1.91.573 (Man, 28 Dec): "Christmas has passed, take the Santa hat off" — Kru Daeng wears it from the opening day to 25 Dec each year; the event itself still runs to 4 Jan */
function santaOn(){return xmasOn()&&todayStr()<=xmasYr()+"-12-25";}
function xmasSoon(){return !liveEvOff()&&!evTest()&&(todayStr()<XMAS_FEST.from||xmasBeforeNoon());}
const xmasOf=G=>G&&G.ev&&G.ev.xmas;
const XMAS_GIRLS=["kati","mali","rin","ploy","fah"];
/* art: <id>_xmas[_fl|_pout].webp (+ _face) — Baiyok uses npc_baiyok_xmas, Kru Daeng coach_xmas (one picture) */
function xmasArt(id,mood){const suf=["flustered","surprised"].includes(mood)?"_fl":["pout","angry","sad"].includes(mood)?"_pout":"";
  if(id==="coach")return "coach_xmas";if(id==="tani")return "npc_tani_xmas"; /* her N/R cards showed a missing picture in the box and album */if(id==="prod_B")return "npc_baiyok_xmas"+suf;
  if(XMAS_GIRLS.includes(id)||id==="pailin")return id+"_xmas"+suf;return null;}
const xmasBy=G=>!!(G&&G.F&&G.F.prod_B&&G.F.prod_B.met); /* v1.91.304 (Man): Baiyok joins the Christmas party (and the walk) once you have met her, not only after she leaves Golden Tiger */
const xmasPl=G=>!!(G.F.pailin&&G.F.pailin.met);
const xmasTani=G=>!!(G&&G.gh&&G.gh.shrine); /* ghSt lives inside ghost.js, so read the save directly */
/* the Christmas look in the profile once the tier-2 ending gave the outfits away */
const xmasDressed=id=>{const L=typeof G!=="undefined"&&xmasOf(G);return !!(L&&((L.dress&&(XMAS_GIRLS.includes(id)||(id==="prod_B"&&xmasBy(G))||(id==="pailin"&&xmasPl(G))))||(L.dp&&L.dp[id])));};
/* v1.91.326 (Man: "the outfit came in and nothing showed a dot") — newly unlocked looks wait with a dot on the People tab, her card and her “ชุด” tab */
const xmasNewLook=ids=>{G.newLook=G.newLook||{};for(const id of ids)if(G.F[id])G.newLook[id]=1;};
const XW_NEED=3;

/* ---------- code + letter ---------- */
const xmasInvite=G=>addMail(G,{kind:"event",ev:"xmas",from:"ヌット先生 · ドイホーム村の学校",title:"サンタをジムごと貸してください",
    body:"シリチャイジム マネージャー様　学校では毎年24日に、子どもたちのクリスマス会を開いています。今年はいつものサンタ（用務員のジャンおじさん）が腰を痛めてしまい、衣装を着てかがんで配ることができません。小学1年から6年まで四十人あまりが、もうほしいものを手紙に書きました。村の皆さんからの贈り物も包み終わっています。足りないのは配る人だけです。シリチャイジムの選手の試合を、地域のテレビで見ている子もたくさんいます。皆さんがサンタになって来てくださったら、きっと大喜びします。追伸：サンタの衣装は学校で用意しましたが、大人用は一着だけです。"});
function xmasRedeem(){if(!xmasOn()&&xmasSoon()){toast("このコードは12月4日の正午から使えます。お知らせはページとDiscordで");return;}
  if(xmasOf(G)){toast("このセーブではもうコードを使いました。手紙は郵便受けにあります");return;}
  G.ev=G.ev||{};G.ev.xmas={best:0,tier:0,runs:0,day:"",intro:0,walk:{},dress:0,tani:0,yr:xmasYr()};
  xmasInvite(G);
  save();AU.sfx("level");toast("ドイホーム村の学校から手紙が届いた！郵便受けを見てみよう");}
/* v1.91.526 (Man): next December the same save starts a new round — the joy gauge, its rewards and the finale can be earned again and Kru Nuch writes again; best scores, medals, outfits, hat, theme and cards stay */
function xmasYear(G){const L=xmasOf(G);if(!L||G.casual||!xmasOn())return;const y=xmasYr();if((L.yr||2026)>=y)return;L.yr=y;L.pts=0;L.fin=0;L.xw=[];L.xdec=0;L.grun=null;L.gdays=0;
  if(L.rew)for(const k of Object.keys(L.rew))if(/^t\d+$/.test(k))delete L.rew[k];
  if(G.flags){delete G.flags.xpop;delete G.flags.xpopN;}G.mail=(G.mail||[]).filter(m=>!["xmas","xtum","xrem"].includes(m.ev));xmasInvite(G);}
const xmasReady=G=>{const L=xmasOf(G);return !!L&&xmasPlay()&&L.day!==todayStr();}; /* = the first round of the day (fills the joy meter) */
/* v1.91.319 (Man): the gift game can be played again and again, like the Loy Krathong gauntlet — only the first round of the day fills the joy meter and gives the daily dust */
const xmasCan=G=>!!xmasOf(G)&&xmasPlay(); /* v1.91.580: all year (oldev.js) */
function xmasMailAct(m){const L=xmasOf(G);if(!L)return "";const T=XMAS_TIERS[L.tier-1];
  const play=!xmasPlay()?`<p class="meta center">${xmasSoon()?"クリスマスイベントは12月4日スタート":"今年のクリスマスイベントは終了しました。来てくれてありがとうございました"}</p>`
    :`<button class="btn primary" data-act="evxmas">${!L.runs?"ドイホーム村の学校へ行く":xmasReady(G)?"もう一度プレゼントを配りに行く":"もう一度配る"}</button>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">エンディング · ${t.n}</button>`).join("");
  const ex=xmasPlay()&&L.runs>0?`<div class="xmex">${!xgangOpen()?`<button class="btn" disabled>🔒 ニセサンタ包囲作戦 · ${xgNeed()}</button>`:`<button class="btn red" data-act="xgopen">${L.grun&&!L.grun.done?`🎅 ニセサンタ包囲作戦 · 第${L.grun.k+1}/9戦（続きから）`:"🎅 ニセサンタ包囲作戦 · ターペー門"}</button>`}
    <button class="btn gold" data-act="xtumopen" ${xtumReady(G)?"":"disabled"}>${xtumReady(G)?`🦌 追いかける${xthief(L).name}`:"今日はもうニセトナカイを捕まえた（明日また来よう）"}</button></div>`:"";
  return `${L.runs?`<p class="meta center">最高得点 <b class="goldt num">${L.best}</b>${T?` · ${T.n}`:""}</p>`:""}${play}${ex}
   ${L.intro?`<div class="evrep"><button class="btn sm" data-act="xmasintro">オープニングをもう一度見る</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">24日の夜のパーティー</button>`:""}${L.tier>=1?`<button class="btn sm gold" data-act="xmaswalkopen">🎄 街のイルミネーションを見に行く</button>`:""}</div>`:""}`;}

/* ---------- story ---------- */
const XL=(n,f,t,l="xmas")=>({n,f,l,t});
const XN=(t,bg)=>bg?{n:"nar",bg,t}:{n:"nar",t};
const XC=t=>({n:"coach",l:"xmas",t});
const XNPC=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
function xmasGuests(G){return XMAS_GIRLS.filter(id=>!inCamp(G,id)).map(id=>G.F[id]&&G.F[id].name).filter(Boolean);}
function xmasIntro(G){const g=xmasGuests(G);const A=[
  XN("12月24日の朝。ドイホーム村の学校から、朝早く箱が届いた。中には大人用のサンタの衣装が一着、赤い帽子が一つ、白いつけひげが一つ","camp_day"),
  ...(g.length?[XN(`${g.join(" ")}は、シリチャイジムがサンタになるとテーウおばさんから聞いて、手伝いに来てくれた。`)]:[]),
  XL("fah","happy","一着だけ！じゃあ勝負！勝った人がサンタよ！","casual"),
  XL("rin","happy","この衣装は胸囲120センチです。ぴったり着られる人は、ここに一人しかいません","casual"),
  XN("全員が一斉にクルー・デーンを見た"),
  {n:"coach",t:"断る！ワシはムエタイの先生だ。お菓子配りのおじさんじゃねえ！"},
  XL("mali","happy","でもクルー、体が大きくて、顔が怖くて、白髪で…全部条件にぴったりです～","casual"),
  XL("kati","happy","四十人以上の子どもたちがサンタを待ってるんですよ、クルー。誰も行かなかったら、今年はサンタなしになっちゃいます","casual"),
  XN("クルー・デーンは長いこと黙っていた"),
  {n:"coach",t:"…一時間だけだぞ。写真をネットに上げたやつは、山を十周だ"},
  XL("ploy","happy","…それで、私たちは何を着るの？","casual"),
  XN("テーウおばさんが、大きな袋を三つ抱えてジムの前に現れた"),
  XNPC("テーウおばさん","学校へはその格好のままでいいのよ。クルー・デーンのお手伝いだからね！この袋は、うちの姪の貸衣装屋のクリスマス衣装。今夜のジムのパーティーで着てちょうだい。先に見ちゃだめよ！"),
  XL("mali","flustered","…ずいぶん小さい袋ですね、おばさん。六着分にしては","casual")];
  if(xmasBy(G))A.push(XN("バイヨックは、鶏が鳴く頃からジムの前でプレゼントを包んでいる。テーウおばさんに連れてこられたのだ"),
    {n:"prod_B",f:"happy",t:"もう47個包んだ。1個平均2分10秒"},
    {n:"prod_B",f:"flustered",t:"…ばあちゃんはクリスマスをしたことがない。だから、どんな顔をすればいいかわからない。でも今日が24日だとは書いておいた"});
  if(xmasPl(G))A.push(XN("ベクターの黒いバンがジムの前に止まり、パイリンが段ボール箱を二つ持って降りてきた"),
    {n:"pailin",f:"happy",t:"ベクターのスポンサーからおもちゃの寄付が二箱あります。届けに来ただけです"},
    {n:"pailin",f:"flustered",t:"…今夜パーティーがあるとテーウおばさんから聞きました。残るつもりはありませんよ。プロイ、そんな目で見ないで"});
  return A;}
/* v1.91.288 (Man): no Santa outfits in front of the kids — the girls go to the school in their own clothes (only Kru Daeng wears the school's Santa suit);
   the Christmas outfits come out at the camp party that night (xmasParty), the city walk and the event bouts */
function xmasOpening(after){playScene(xmasIntro(G),()=>playScene(xmasSchool(),after,{bg:"xmas_school",look:"casual"}),{bg:"camp_day",look:"casual"});}
function xmasParty(G){const S=[XN("その夜のジム。テーウおばさんが広場の真ん中にムーガタの鍋を置き、リングの柱にはどれも電飾が巻かれた","camp_night"),
  XNPC("テーウおばさん","さあ！袋を開けていいわよ。早く着替えておいで、お肉が焦げちゃうわ！"),
  XN("十分後、全員がクリスマス衣装で出てきた"),
  XL("fah","happy","この服！この赤！ファーはこの服のために生まれてきたの！"),
  XL("rin","flustered","トナカイの角までついています…道案内はトナカイの役目だと、テーウおばさんが。褒め言葉かどうかはわかりません"),
  XL("ploy","pout","…スカートが思ったより短い。あの小さい袋だもの、当然ね"),
  XL("mali","happy","マリのはフードつきのケープです～。クリスマス版の赤ずきんちゃんですね！"),
  XL("kati","flustered","マネージャー…あんまり見ないでくださいね。こんなに短いの、着たことないんです"),
  XC("…ワシはまだサンタの服も脱いでねえ。一日中着てるんだぞ。今さら脱ぐ暇があるか")];
  if(xmasBy(G))S.push({n:"prod_B",f:"flustered",l:"xmas",t:"一着余っているとテーウおばさんに言われて、着た。…また、どんな顔をすればいいかわからない"});
  if(xmasPl(G))S.push({n:"pailin",f:"flustered",l:"xmas",t:"残るつもりはなかったのですが、テーウおばさんにバンの鍵をかけられました。…この服も、おばさんに着せられたんです"});
  S.push(XNPC("テーウおばさん","みんなきれいよ！さあ、グラスを上げて。シリチャイジムのサンタに乾杯！"));return S;}
const xmasSchool=()=>[XN("ドイホーム村の学校の講堂は、電飾と松の枝で作ったツリーで飾られていた。四十人あまりの子どもたちが、床に座って待っている","xmas_school"),
  XN("学校のサンタの衣装を着たクルー・デーンが入ってくる。シリチャイジムの女の子たちが、プレゼントの袋を持って後に続いた。前の列の子どもたちが静まり返り、一人が泣き出した"),
  XC("…ホー、ホー、ホー。ワシ…じゃねえ、サンタが来たぞ"),
  XNPC("ヌット先生","ほしいものは、子どもたちがカードに書いてくれました。一人ずつ呼ぶので、カードを見て、合う箱を渡してください。同じ物は一つもありません。取り違えないように気をつけてくださいね"),
  XL("rin","happy","四十二人にプレゼントが四十二個。お昼休みまで一時間…できます","casual")];
const xmasAgain=()=>[XN("ヌット先生からまた電話が来た。山の上の分校も、シリチャイジムのサンタに来てほしいそうだ","xmas_school"),
  XC("ホー、ホー、ホー…だんだん慣れてきちまった。誰にも言うなよ")];
const XMAS_TIERS=[{n:"全員の手に",min:250,dust:20,re:5},{n:"子どもたちの歌",min:600,dust:40,re:10},{n:"最初のグローブ",min:900,dust:60,re:15}];
const xmasTierOf=sc=>XMAS_TIERS.reduce((t,T,i)=>sc>=T.min?i+1:t,0);
/* v1.91.326 (Man: "this time it's all confusing — what did I get?") — every step names its prize up front, and the result card lists what this round gave */
const XT_REW=["🚶 女の子たちとイルミネーション散歩が解放","🎄 女の子たちのクリスマス衣装（試合用＋場面の絵）","🎁 クリスマスガチャ1回無料"];
function xmasGain(sc){const L=xmasOf(G);if(!L)return null;const k=xmasTierOf(sc),was=L.tier||0,fresh=L.day!==todayStr(),it=[];let dust=0;
  if(k>was){for(let i=was;i<k;i++){dust+=XMAS_TIERS[i].dust;if(XT_REW[i])it.push(XT_REW[i]);}}else if(k)dust=fresh?XMAS_TIERS[k-1].re:0;
  return {k,was,dust,it,fresh,next:XMAS_TIERS[k]||null};}
const XMAS_END=[
  ()=>[XN("最後のプレゼントが子どもの手に渡ったちょうどその時、お昼休みのチャイムが鳴った。二つ三つ取り違えもあったけれど、子どもたちが自分で交換して、全員にそろった","xmas_school"),
    XN("クルー・デーンの白いひげが床に落ち、教室中が大笑いになった"),
    XC("…誰も見てねえな。誰も見てねえぞ"),
    XNPC("ヌット先生","本当にありがとうございました。来年もぜひ来てくださいね。ジャンおじさんは、もうサンタを引退するそうです")],
  ()=>[XN("帰る前に、二年生が全員立ち上がり、ヌット先生が北部の言葉に直したジングルベルを歌ってくれた。最初から最後まで音が外れていたけれど、誰もやめてほしいとは思わなかった"),
    XL("fah","flustered","…ファーは泣いてない。目にゴミが入ったの。クルー・デーンのひげのゴミ","casual"),
    XNPC("テーウおばさん","（帰り道に電話で）パーティーで着たクリスマス衣装ね、姪があげるって。お正月の写真にも使えるし、試合で着てもいいわよ！")],
  ()=>[XN("小さな男の子が一人、まだ教室の後ろに座っていた。カードには鉛筆で「ムエタイのグローブがほしい。シリチャイジムのおねえさんたちみたいにつよくなりたい」と書いてある"),
    XN("プレゼントの中にグローブは一組だけ。それはもう別の子に渡してしまった"),
    XL("kati","happy","（自分の練習用グローブをかばんから出して）これ、わたしのです。三年使いました。…ちょっと待って、みんなサインしてください！","casual"),
    XN("みんながグローブにサインした。クルー・デーンの字がいちばん大きい"),
    XC("坊主、大きくなったらワシのジムに来い。月謝は取らねえ"),
    XN("その子はグローブをぎゅっと抱きしめ、何も言えないまま、入り口で待っているお母さんのところへ走っていった"),
    XL("rin","flustered","一つ計算を間違えました。今日は、仕事に数えません","casual")]];
const XMAS_SHORT=["全員に配り終えた。子どもたちはプレゼントの箱を持って教室へ走っていく","子どもたちはもう一度、シリチャイジムのサンタのために歌ってくれた。やっぱり音は外れていた","全員のほしいものがぴったり届いた。ヌット先生は手を合わせてお礼を言い続け、お昼休みを忘れてしまった"];
/* the walk under the city lights — one girl, two lines */
const XMAS_WALK={kati:[["happy","わたし、街のクリスマスのイルミネーションを見に来るの、初めてです。街の人のためのものだと思ってました…でも、きれいですね"],["flustered","マネージャー、来年も…来ていいですか？サンタの格好はしなくていいので"]],
  mali:[["happy","このツリー、マリのおうちより大きいです～。写真撮ってください、全部入るように"],["flustered","…やっぱり全部入らなくてもいいです。マネージャーが一緒に写ってくれれば"]],
  rin:[["happy","この通りの電飾はおよそ三万個です。人が歩いて隠れるので、全部は数えられませんでした"],["flustered","…いえ、あなたばかり見ていたから数えられなかったんです。データの集め方のミスです。ほかの意味はありません"]],
  ploy:[["happy","コラートには、こんな光の通りはないわ…人の多い場所には慣れてないの"],["flustered","でも、あなたの隣を歩いてると、ほかの人は目に入らない"]],
  fah:[["pout","寒すぎ！なんでサンタの服に長袖がないの！"],["flustered","…じゃあ、袖の代わりにあんたの腕を借りる。文句は禁止"]],
  prod_B:[["happy","この通りで笑っている人を、二百十人数えた"],["flustered","…二百十一人。自分を数え忘れてた"]],
  pailin:[["happy","今日は一度もタブレットを開いていません。今年初めてです"],["flustered","今日のデータは、自分で覚えておきます"]]};
/* v1.91.329 (Man): Baiyok and Pailin walk the lights (and cheer, give a finale gift) only once their relationship is open — met alone is not enough. An outfit already earned keeps her. */
const xmasRel=(G,id)=>!!(G.F[id]&&G.F[id].met&&((typeof xlOn==="function"&&xlOn(G,id))||inCamp(G,id)||((xmasOf(G)||{}).dp||{})[id]));
const xmasWalkers=G=>[...XMAS_GIRLS.filter(id=>G.F[id]&&(G.F[id].met||inCamp(G,id))), /* v1.91.303 (Man): only girls you have met walk with you (and cheer in the gift game) */...["prod_B","pailin"].filter(id=>xmasRel(G,id))];
/* v1.91.319 (Man): "after the walk, what then? so little story, and it drops you on the home screen" — each walk is now a short scene with a choice of where to go (everyone has a favourite spot), the first walk with each girl gives closeness + ✦30, walking with everyone gives a free Christmas pull, and the walk ends back on the event page */
const XW_SPOTS=[["tree","🎄 デパート前の大きなクリスマスツリー"],["cocoa","☕ お堀沿いのココアの店"],["bridge","🌉 ナワラット橋 ピン川に映る光"]];
const XW_FAV={kati:"cocoa",mali:"tree",rin:"bridge",ploy:"bridge",fah:"cocoa",prod_B:"tree",pailin:"bridge"};
const XW_RE={
 kati:{tree:[["happy","ジムの屋根二階分の高さがありますよ！ちょっとだけここに立っててもいいですか。覚えておきたいんです"]],
  cocoa:[["happy","あったかい…こんなふうにじっと座ってること、あんまりないんです。いつもならジムの周りを走ってる時間なので"],["flustered","今日はもう少しだけ座っててもいいですか、マネージャー"]],
  bridge:[["happy","光がピン川に筋になって映ってます。金色の縄跳びみたい…また練習のこと考えちゃいました。ごめんなさい"]]},
 mali:{tree:[["happy","マリを撮ってください～。ここです、ちょっと膝を曲げて…もう、またマリの頭が切れてます！"],["flustered","…でも、このぼやけた一枚が、マリはいちばん好きです"]],
  cocoa:[["happy","マシュマロが五個入ってます～。数えました。マネージャーのは四個。ずるいですね、マリ！"]],
  bridge:[["flustered","川の風が冷たいです…もうちょっとくっついて歩いてもいいですか～？風よけです、風よけ"]]},
 rin:{tree:[["happy","このツリーの玉は三色です。赤が金より十二個多い…そろっていないところが好きです"]],
  cocoa:[["happy","一杯六十五バーツ。原価から計算すると三倍です…でも、おかわりを注文します"]],
  bridge:[["happy","橋の光と水の中の光、数はぴったり同じです。こういうつり合いが好きです"],["flustered","…ここに二人立っていて、水の中の影も二人ですね"]]},
 ploy:{tree:[["happy","写真を撮る人が多すぎる。私はこの隅でいいわ…ツリーは半分しか見えないけど、あなたは全部見える"]],
  cocoa:[["happy","甘いのは飲まないの…これはあなたの分。私は一口でいい"]],
  bridge:[["happy","ここは静かでいい。水の音しか聞こえない"],["flustered","コラートでは、よくラムタコン川のほとりに座ってた…ここは似てる。違うのは、隣に人がいること"]]},
 fah:{tree:[["happy","ファー、登って上の星に触ってくる！…冗談。警備の人がこっち見てる、早く行くわよ！"]],
  cocoa:[["happy","熱い！熱い！でもおいしい！ファーはいちばん大きいの。マネージャーのおごりね！"],["flustered","…手、冷たい？一緒にカップ持ってもいいわよ。優しいんじゃないから。カップが大きいだけ"]],
  bridge:[["pout","川の風！さっきより寒いじゃない！なんでこんな所に連れてきたの！"]]},
 prod_B:{tree:[["happy","このツリーの光は七秒に一回またたく。もう三十回数えた"],["flustered","…いつもは落ち着かないから数える。今夜は、終わってほしくないから数えてる"]],
  cocoa:[["happy","ばあちゃんはお正月になると、ココアに塩をひとつまみ入れる。この店は入れない…でも、あなたと飲むと同じくらいおいしい"]],
  bridge:[["happy","橋の手すりの柱は四十八本。帰りも数える。あなたが急いでいなければ"]]},
 pailin:{tree:[["happy","高さは十二メートルほどでしょうか。目測です。測っていません…今日は感覚を使ってみます"]],
  cocoa:[["happy","プロイは甘くないのが好きで、私はとびきり甘いのが好きです。誰にも言わないでくださいね"]],
  bridge:[["happy","今夜のピン川はいつもより流れが遅いです。それとも、私の歩くのが遅くなったのでしょうか"],["flustered","答えなくていいですよ。もうわかっていますから"]]}};
const XW_DUST=30,XW_BOND=4,XW_FAVB=3;
function xmasWalkScene(id){const L=xmasOf(G),first=!(L&&L.walk[id]),W=XMAS_WALK[id],nm=G.F[id]?G.F[id].name:"";
  const pick=sp=>({t:XW_SPOTS.find(x=>x[0]===sp)[1],fx:G=>{const L=xmasOf(G);if(!L)return;const fav=XW_FAV[id]===sp;if(first){add(G,id,"bond",XW_BOND+(fav?XW_FAVB:0));G.dust=(G.dust||0)+XW_DUST;}else if(fav&&!(L.wfav||{})[id]){L.wfav=L.wfav||{};L.wfav[id]=1;add(G,id,"bond",XW_FAVB);}L.walk[id]=1;save();},
    then:[...XW_RE[id][sp].map(([f,t])=>({n:id,f,l:"xmas",t})),{n:id,f:W[1][0],l:"xmas",t:W[1][1]},
      ...(XW_FAV[id]===sp?[{n:"nar",t:"ここがお気に入りの場所みたい："+nm}]:[]),
      ...(first?[{n:"nar",t:"親密度："+nm+" アップ · 星のかけら ✦ 獲得 "+XW_DUST}]:[])]});
  return [XN("その日の夕方。チェンマイの街は通りいっぱいに明かりがともり、山から冷たい風が吹いてくる","xmas_lights"),{n:id,f:W[0][0],l:"xmas",t:W[0][1]},
    {n:"nar",t:"今夜は"+nm+"と、どこへ行こう？"},{choice:XW_SPOTS.map(([k])=>pick(k))}];}
const xmasTaniScene=()=>[XN("真夜中。バナナの木のそばの祠に、赤いサンタ帽が置かれていた。誰が置いたのか、誰も覚えていない","night"),
  XNPC("ナーン・ターニー","子どもらの歌が、ここまで聞こえてきたよ…来年は、わらわにもカードを一枚くれぬか。わらわに贈り物をねだる手紙をくれた者は、一人もおらぬのでな","tani_xmas"),
  XN("次の朝、祠の前のバナナが、一房まるごと熟していた")];
/* v1.91.326 (Man): no shrine yet? she still drops by once in the festival — a stranger under the banana leaves for a new camp,
   a few shy words for a camp that has met her (the shrine scene above still plays later if the shrine goes up in time) */
const xmasTaniPeek=G=>G.gh&&G.gh.on?[XN("真夜中。ジムのそばのバナナの茎に、赤いサンタ帽がぶら下がっていた。誰がかけたのか、誰も覚えていない","night"),
  XNPC("ナーン・ターニー","あの子らの歌が、ここまで響いてきた…盗み聞きに来たのではないよ。通りかかっただけ","tani_xmas"),
  XNPC("ナーン・ターニー","誰が置いていった帽子やら。かぶってみただけだよ…そんなに見ないでおくれ","tani_xmas"),
  XN("冷たい風が吹き抜け、バナナの葉が揺れた。気づけばそこには誰もおらず、かすかな線香の香りだけが残っていた。祠があれば、もっと長く話せたのかもしれない")]
 :[XN("その夜、ジムへ戻る道で、裏のバナナの木立から小さな鈴の音が聞こえた","night"),
  XN("バナナの葉の下に、サンタ帽をかぶった髪の長い娘が立っている。こちらを見て、ほほえんだ"),
  XNPC("バナナの木立の娘","今日の子どもらの歌、よかったねえ…ありがとうと伝えておくれ","tani_xmas"),
  XN("まばたきをすると、そこには赤い帽子がバナナの茎にかかっているだけだった"),
  {n:"coach",l:"xmas",t:"なんでバナナの木立なんか見てる？…夜はあのへんは避けておけ"}];

/* ---------- mini-game: hand each kid the gift on their card ---------- */
const XG_ITEMS=[["🧸","くまのぬいぐるみ"],["🚗","ラジコンカー"],["🥊","グローブ"],["🖍","クレヨン"],["⚽","ボール"],["📚","絵本"],["🪁","凧"],["🎸","おもちゃのギター"],["🦖","恐竜"]];
const XG_KIDS=["トンカーオちゃん 小1","プレーワーちゃん 小2","ボスくん 小3","バイトゥーイちゃん 小1","ガーイくん 小4","ムックちゃん 小2","ケンくん 小5","ナムワーンちゃん 小3","パンくん 小6","オープウンちゃん 小1","ジェダイくん 小4","カーオホームちゃん 小2","アイティムくん 小3","プーパーくん 小5"];
const XG_CHEER={kati:"すごいです！あと少し！",mali:"笑ってくれました～。次、次！",rin:"正解率がとても高いです。その調子で",ploy:"…いいわ。次",fah:"コンボ！ファーたちはすごいって言ったでしょ！",prod_B:"数えてる。連続正解中",pailin:"とても良いデータです"};
const XG={st:null,
  start(done,o){const L=xmasOf(G);this.st={hard:!!(o&&o.hard),t0:0,left:60,score:0,combo:0,best:0,served:0,miss:0,kid:null,done,over:false,cheer:null,cheerT:0,tick:null};
    let el=document.getElementById("xmg");if(!el){el=document.createElement("div");el.id="xmg";el.className="xmg";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-xg]");if(!b)return;const v=b.dataset.xg;if(v==="go")this.begin();else if(v==="end")this.finish();else this.pick(+v);};
    this.draw();try{AU.startMusic&&AU.startMusic("xmas");}catch(e){}},
  begin(){const S=this.st;S.t0=performance.now();S.phase="live";this.next();S.tick=setInterval(()=>this.step(),100);this.draw();},
  boxesFor(t){return this.st&&this.st.hard?6:t<20?3:t<40?4:5;}, /* Man (3 Dec 2026): easier — five boxes at the end, kids wait longer, picture wishes until 45 s, tiers 250/600/900 */
  next(){const S=this.st,el=performance.now()-S.t0,t=el/1000,n=this.boxesFor(t),want=Math.floor(Math.random()*XG_ITEMS.length);
    const pool=XG_ITEMS.map((_,i)=>i).filter(i=>i!==want).sort(()=>Math.random()-.5).slice(0,n-1);pool.splice(Math.floor(Math.random()*n),0,want);
    S.kid={name:XG_KIDS[Math.floor(Math.random()*XG_KIDS.length)],want,boxes:pool,text:S.hard||t>=45,pat:S.hard?Math.max(2,3.4-t*.025):Math.max(3.6,6.5-t*.04),born:performance.now(),mood:""};},
  step(){const S=this.st;if(!S||S.over)return;const now=performance.now();S.left=Math.max(0,60-(now-S.t0)/1000);
    if(S.kid&&(now-S.kid.born)/1000>S.kid.pat){S.miss++;S.combo=0;AU.sfx("miss");this.next();}
    if(S.cheer&&now>S.cheerT)S.cheer=null;
    if(S.left<=0){this.end();return;}this.tick();},
  /* every 100 ms only the clock and the kid's patience bar change — the rest is rebuilt when the kid, score or cheer changes,
     so the enter animations play once instead of restarting ten times a second */
  tick(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;const key=(S.kid?S.kid.born+S.kid.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    if(key!==S.key){S.key=key;this.draw();return;}const K=S.kid;
    const c=el.querySelector(".xmg-clock");if(c)c.textContent="⏱ "+Math.ceil(S.left);
    const b=el.querySelector(".xmg-pat");if(b&&K)b.style.setProperty("--v",Math.round(Math.max(0,1-(performance.now()-K.born)/1000/K.pat)*100)+"%");},
  pick(i){const S=this.st;if(!S||S.over||!S.kid)return;const K=S.kid,now=performance.now();
    if(K.boxes[i]===K.want){const pf=Math.max(0,1-(now-K.born)/1000/K.pat);S.combo++;S.best=Math.max(S.best,S.combo);S.served++;
      S.score+=10+Math.min(S.combo,S.hard?20:10)*2+Math.floor(pf*10);AU.sfx(S.combo%5===0?"level":"ui");
      if(S.combo%5===0){const C=xmasWalkers(G).filter(id=>XG_CHEER[id]);const id=C[Math.floor(Math.random()*C.length)]||"kati";S.cheer={id,t:XG_CHEER[id]};S.cheerT=now+1800;}
      this.next();}
    else{S.combo=0;S.score=Math.max(0,S.score-(S.hard?15:5));K.born-=1000;AU.sfx("miss");K.mood="wrong";setTimeout(()=>{if(S.kid===K)K.mood="";},300);}
    this.draw();},
  end(){const S=this.st;S.over=true;clearInterval(S.tick);S.kid=null;this.draw();},
  finish(){const S=this.st;const el=document.getElementById("xmg");if(el)el.remove();this.st=null;try{AU.startMusic("hub");}catch(e){}if(S&&S.done)S.done(S);},
  draw(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;
    if(!S.phase&&S.hard){el.innerHTML=xhIntroHTML();return;}
    if(S.over&&S.hard){el.innerHTML=xhOverHTML(S);return;}
    if(!S.phase){el.innerHTML=`<div class="xmg-card px"><h2>🎁 プレゼント配り</h2><p>子どもたちが、ほしいもののカードを持って一人ずつ歩いてくる。カードと同じ箱をできるだけ早くタップしよう</p>
      <ul class="xmg-rules"><li>連続で当てるとコンボで得点アップ</li><li>子どもは長く待てない。遅いとすねて行ってしまう</li><li>終盤のカードは文字だけ。自分で読もう</li><li>60秒</li></ul>
      <div class="xmg-tiers">${XMAS_TIERS.map((t,i)=>{const got=((xmasOf(G)||{}).tier||0)>i;return `<div class="${got?"got":""}"><b>${t.min}+ · ${t.n}</b><span>${got?`獲得済み ✓ · 日が変わればまた ✦${t.re}`:`✦${t.dust}${XT_REW[i]?" · "+XT_REW[i]:""}`}</span></div>`;}).join("")}</div>
      <button class="btn primary big" data-xg="go">配り始める！ ▸</button></div>`;return;}
    if(S.over){const k=xmasTierOf(S.score),T=XMAS_TIERS[k-1];
      el.innerHTML=`<div class="xmg-card px"><h2>${T?`🎄 ${T.n}`:"まだ配り終わっていない…"}</h2><p class="xmg-big num">${S.score}</p>
       <p class="meta">正しく配れた：${S.served}人 · 最高コンボ ${S.best} · すねた子：${S.miss}人</p>${T?"":`<p class="meta">クリアには${XMAS_TIERS[0].min}点以上が必要 · 今回は数えないので、もう一度挑戦しよう</p>`}
       ${(()=>{const R=xmasGain(S.score);if(!R||!T)return "";const got=[...(R.dust?[`✦ 星のかけら ${R.dust}`]:[]),...R.it];
         return `<div class="xmg-rew"><b>獲得</b>${got.length?got.map(x=>`<div>${x}</div>`).join(""):`<div class="meta">${R.fresh?"—":"今日の星のかけらは受け取り済み。明日また配りに来よう"}</div>`}
          ${R.next?`<small>あと${R.next.min-S.score}点で「${R.next.n}” → ${XT_REW[R.k]||"✦"+R.next.dust}</small>`:""}</div>`;})()}
       <button class="btn primary big" data-xg="end">次へ ▸</button></div>`;return;}
    const K=S.kid,fr=K?Math.max(0,1-(performance.now()-K.born)/1000/K.pat):0,[ic,nm]=K?XG_ITEMS[K.want]:["",""];
    S.key=(K?K.born+K.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    el.innerHTML=`<div class="xmg-top"><span class="num xmg-clock">⏱ ${Math.ceil(S.left)}</span><b class="num">${S.score}</b><span class="xmg-combo${S.combo>=5?" hot":""}">コンボ ×${S.combo}</span></div>
     ${K?`<div class="xmg-kid ${K.mood}"><small>${esc(K.name)}</small><div class="xmg-wish">${K.text?`<b class="xmg-txt">${nm}</b>`:`<span class="xmg-ic">${ic}</span><b>${nm}</b>`}</div><i class="xmg-pat" style="--v:${Math.round(fr*100)}%"></i></div>`:""}
     ${S.cheer?`<div class="xmg-cheer"><img src="${faceSrc(S.cheer.id,"happy","casual")}" alt=""><span>${esc(S.cheer.t)}</span></div>`:""}
     <div class="xmg-boxes n${K?K.boxes.length:0}">${K?K.boxes.map((b,i)=>`<button data-xg="${i}" aria-label="${XG_ITEMS[b][1]}"><span class="xmg-bow"></span><span class="xmg-ic">${XG_ITEMS[b][0]}</span></button>`).join(""):""}</div>`;}};

/* ---------- flow ---------- */
function xmasRun(){const L=xmasOf(G);if(!L||!xmasCan(G))return;UI.modal=null;
  const go=()=>XG.start(S=>xmasResult(S));
  if(!L.intro)xmasOpening(()=>{L.intro=1;save();go();});
  else playScene(xmasAgain(),go,{bg:"xmas_school",look:"casual"});}
function xmasResult(S){const L=xmasOf(G);if(!L)return;const k=xmasTierOf(S.score);
  if(!k){render();toast("まだ配り終わっていない。今回は数えないので、もう一度挑戦しよう");return;}
  const gw=xgangOpen(),fresh=L.day!==todayStr();if(fresh)L.gdays=xgDays(L)+1;L.runs++;L.day=todayStr();L.best=Math.max(L.best,S.score);if(fresh)xpAdd(G,Math.min(300,Math.floor(S.score/10)),"プレゼント配り");const was=L.tier;let dust=0;const msg=[];
  if(k>was){for(let i=was;i<k;i++)dust+=XMAS_TIERS[i].dust;L.tier=k;
    if(k>=3&&was<3){G.xmasFree=(G.xmasFree||0)+1;msg.push("クリスマスガチャ1回無料");}}
  else dust=fresh?XMAS_TIERS[k-1].re:0;
  if(Math.max(k,L.tier||0)>=2&&!L.dress){L.dress=1;L.dressNew=1;msg.push("クリスマス衣装");xmasNewLook(xmasWalkers(G).filter(id=>!(L.dp||{})[id]));}
  if(!gw&&xgangOpen())msg.push("🎅 ニセサンタ包囲作戦が解放！");
  G.dust=(G.dust||0)+dust;save();
  const tail0=()=>{if(!gw&&xgangOpen())toast("🎅 ニセサンタ包囲作戦が解放！");
    if(xmasTani(G)&&!L.tani){L.tani=1;save();playScene(xmasTaniScene(),rest,{bg:"night",look:"xmas"});return;}
    if(!xmasTani(G)&&!L.taniPeek&&L.runs>=2){L.taniPeek=1;save();playScene(xmasTaniPeek(G),rest,{bg:"night",look:"xmas"});return;}
    rest();};
  const rest=()=>{
    if(L.dressNew){L.dressNew=0;save();UI.modal={type:"xdress",next:k>=3};render();return;}
    if(k>=3){UI.modal={type:"xmaswalk"};}render();};
  const tail=()=>{if(!L.party){L.party=1;save();playScene(xmasParty(G),tail0,{bg:"camp_night",look:"xmas"});}else tail0();};
  if(k>was){const steps=[];for(let i=Math.max(0,was);i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,tail,{bg:"xmas_school",look:"casual"});}
  else playScene([XN(XMAS_SHORT[k-1],"xmas_school")],tail,{bg:"xmas_school",look:"casual"});}
function xmasWalkHTML(){const L=xmasOf(G);if(!L)return "";const W=xmasWalkers(G);
  const left=W.filter(id=>!L.walk[id]).length;
  return `<h2>🎄 街のイルミネーションを見に行く</h2><p class="meta">今夜は街の通りがずっとライトアップ。誰と歩く？</p>
   <ul class="xwrew"><li>💗 それぞれの子と初めて歩く：親密度アップ + ✦ ${XW_DUST}</li><li>📍 子によってお気に入りの場所がある。当たるとさらに仲良しに</li><li>🎄 全員と歩く：クリスマスガチャ1回無料${L.wall?" · 獲得済み ✓":left?` · 残り ${left}人`:""}</li></ul>
   ${L.dress?"":`<p class="xwdp">🎄 同じ子と${XW_NEED}日歩くと（1日1回）、その子のクリスマス衣装がもらえる</p>`}
   <div class="xmw">${W.map(id=>{const n=Math.min(XW_NEED,(L.wn||{})[id]||0),dd=xmasDressed(id),tdy=(L.wd||{})[id]===todayStr();
     return `<button class="px" data-act="xmaswalk" data-v="${id}">${`<img src="${faceSrc(id,"happy","xmas")}" alt="">`}<b>${esc(G.F[id].name)}</b>${L.dress?(L.walk[id]?"<small class=\"meta\">もう一緒に歩いた</small>":""):dd?"<small class=\"goldt\">衣装獲得済み ✓</small>":`<small class="${tdy?"meta":"goldt"}">デート ${n}/${XW_NEED}${tdy?" · 今日はもう歩いた":""}</small>`}</button>`;}).join("")}</div>`;}
/* v1.91.318 (Man): unlocking the girls' Christmas outfits gets its own popup that says where to change them (a toast was easy to miss) */
function xDressHTML(){const L=xmasOf(G);if(!L)return "";const one=UI.modal&&UI.modal.one,ids=one?[one]:xmasWalkers(G).slice(0,7);
  if(one){const f=G.F[one],ring=LOY_SP.includes(one);return `<h2>🎄 クリスマス衣装を獲得：${esc(f.name)}！</h2><div class="xdr"><img src="${faceSrc(one,"happy","xmas")}" alt="${esc(f.name)}"></div>
   <p>一緒にイルミネーションを見た日数：${XW_NEED}日</p><ul class="xwrew">${ring?`<li>🥊 <b>試合用の衣装</b> · プロフィール${esc(f.name)} › 「衣装」タブ › クリスマスのサンタ衣装${f.camp==="player"?"":` <small class="meta">（ジムにいる時だけ着られる）</small>`}</li>`:""}
    <li>🖼 <b>場面とプロフィールの絵</b> · プロフィールの絵の下の「クリスマス」ボタン</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall" data-v="${one}">今すぐ着る</button><button class="btn ghost" data-act="xdressok">あとで</button></div>`;}
  const go=ids.find(id=>G.F[id].camp==="player"&&LOY_SP.includes(id))||ids.find(id=>G.F[id].camp==="player")||ids[0];
  return `<h2>🎄 女の子たちのクリスマス衣装を獲得！</h2><div class="xdr">${ids.map(id=>`<img src="${faceSrc(id,"happy","xmas")}" alt="${esc(G.F[id].name)}">`).join("")}</div>
   <p>全員分がまとめて解放。着方は2通り</p>
   <ul class="xwrew"><li>🥊 <b>試合用の衣装</b> · キャラ › 選手をタップ › 「衣装」タブ › クリスマスのサンタ衣装 <small class="meta">（ジムにいるカティ、マリ、リン、プロイ、ファー）</small></li>
    <li>🖼 <b>場面とプロフィールの絵</b> · プロフィールの絵の下の「クリスマス」ボタン</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall">全員に着せる</button><button class="btn" data-act="xdressgo" data-v="${go}">一人ずつ選ぶ</button><button class="btn ghost" data-act="xdressok">あとで</button></div>`;}
Object.assign(ACT,{
  evxmas:()=>xmasRun(),
  xdressgo:d=>{const id=d.v,f=G.F[id];UI.tab="people";ACT.fighter({id,v:f&&f.camp==="player"&&f.canon&&KIT_MASK[id]?"look":undefined});ACT.plook({v:"xmas"});},
  xdressall:d=>{let n=0;for(const id of (d&&d.v?[d.v]:xmasWalkers(G))){const f=G.F[id];if(!f||!xmasDressed(id))continue;let did=0;
      if(f.camp==="player"&&LOY_SP.includes(id)&&outfitOk(G,f,"xmas")){f.outfit="xmas";did=1;}
      if(f.canon||(f.camp==="player"&&CHAMP_IDS.includes(id))||id==="prod_B"||id==="pailin"){G.pLook=G.pLook||{};G.pLook[id]="xmas";did=1;}if(id==="prod_B"||id==="pailin"){xlOutOf(id);G.xlOut[id]="xmas";}if(did&&G.newLook)delete G.newLook[id];n+=did;}
    save();toast(`🎄 クリスマス衣装に着替えた人数：${n}人 · プロフィールで元に戻せる`);ACT.xdressok();},
  xdressok:()=>{const M=UI.modal||{},nx=M.next;UI.modal=nx?{type:"xmaswalk"}:null;if(M.one){xopenHub();return;}render();},
  xmasintro:()=>{UI.modal=null;xmasOpening(()=>render());},
  xmasend:d=>{const k=+d.v;UI.modal=null;const steps=[];for(let i=0;i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,()=>render(),{bg:"xmas_school",look:"casual"});},
  xmasparty:()=>{UI.modal=null;playScene(xmasParty(G),()=>render(),{bg:"camp_night",look:"xmas"});},
  xmaswalkopen:()=>{UI.modal={type:"xmaswalk"};render();},
  xmaswalk:d=>{const L=xmasOf(G);if(!L||!XMAS_WALK[d.v]||!G.F[d.v])return;UI.modal=null;playScene(xmasWalkScene(d.v),()=>{
    {const id=d.v,td=todayStr();L.wd=L.wd||{};L.wn=L.wn||{};if(L.wd[id]!==td){L.wd[id]=td;L.wn[id]=(L.wn[id]||0)+1;}
     if(!xmasDressed(id)&&L.wn[id]>=XW_NEED){L.dp=L.dp||{};L.dp[id]=1;xmasNewLook([id]);save();UI.modal={type:"xdress",one:id};render();return;}save();}
    if(!L.wall&&xmasWalkers(G).every(id=>L.walk[id])){L.wall=1;G.xmasFree=(G.xmasFree||0)+1;save();toast("🎄 全員とイルミネーションを見た！クリスマスガチャ1回無料を獲得");}
    xopenHub();},{bg:"xmas_lights",look:"xmas"});}});

/* ---------- the Christmas gacha machine (xg:1) — 20 Dec – 4 Jan, cards stay in the album for good ---------- */
const XG_COST=30,XG_PITY=10,XG_HINT="クリスマスガチャで入手（期間 12月4日～1月4日）";
const XT=(n,f,t)=>({n,f,l:"xmas",t}),XNa=t=>({n:"nar",t}),XB=(f,t)=>({n:"prod_B",f,l:"xmas",t}),XPl=(f,t)=>({n:"pailin",f,l:"xmas",t});
Object.assign(CARDS,{
 xg_kati_r:{c:"kati",r:"R",xg:1,t:"バンデージ巻きの包み方",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("その夜のパーティーには、くじ引きのプレゼント交換があった。いちばんに包み終わったのはカティ。包み紙が箱に何重にも、ぎっちり巻かれている"),
  XT("kati","happy","試合前のバンデージと同じ巻き方です。手首に三周、拳に二周、真ん中で交差。絶対に外れません！"),
  XNa("十分後、その箱を引き当てたクルー・デーンが、歯で開けようとしていた"),
  XT("kati","flustered","…マネージャー、クルーにカッターを探してあげてください。ちょっときつく巻きすぎました")]},
 xg_mali_r:{c:"mali",r:"R",xg:1,t:"ルークトゥン風ジングルベル",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("テーウおばさんのスピーカーからジングルベルが流れた。マリは少し聴いてから、カラオケのマイクをつかんだ"),
  XT("mali","happy","ここはルークトゥンみたいに声をのばすんです～。ジンゴ～ベ～ル、ジンゴ～ベ～ル、オ～ウ～オイ～"),
  XNa("ジムのみんなが一緒に歌い、テーウおばさんは笑いすぎてムーガタの鍋の横に座り込んだ"),
  XT("mali","flustered","マネージャー、もし誰かが録画してたら、マリのお母さんには送らないでって言ってください。村のグループに載せられちゃいます")]},
 xg_rin_r:{c:"rin",r:"R",xg:1,t:"サンタはチームであるべし",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("パーティーも終わりかけ。包み紙の切れ端だらけの机で、リンが計算をしている。電卓を押すたびに、頭のトナカイの角が揺れる"),
  XT("rin","happy","世界の子どもはおよそ二十億人。一晩で配るなら、サンタは一秒に二万個以上です"),
  XT("rin","happy","結論は一つ。サンタ一人では不可能です。チームでなければ"),
  XT("rin","flustered","…私たちのジムみたいに。感動的な意味ではありません。数学的な結論です")]},
 xg_ploy_r:{c:"ploy",r:"R",xg:1,t:"帽子と二本のおさげ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("プロイが肉を取ろうとかがむたびに、サンタ帽が落ちる。帽子より二本のおさげのほうが重いのだ"),
  XT("ploy","pout","…この帽子、髪の長い人のことを考えてないわね"),
  XNa("テーウおばさんが後ろから来て、胸ポケットから赤いヘアピンを二本出し、帽子を両方のおさげに留めてくれた"),
  XT("ploy","flustered","…ありがとうございます、おばさん。コラートの母も、よくこうしてくれました")]},
 xg_fah_r:{c:"fah",r:"R",xg:1,t:"サンタのハイキック",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("パーティーの最中、サンタの技を見せろと誰かが言った。ファーがすぐに立ち上がる"),
  XT("fah","happy","よーく見てなさい！サンタ版ハイキック！"),
  XNa("ファーのサンタ帽が飛んで、ジムの前の松の木のてっぺんにすぽっと引っかかった。まるで狙ったみたいに。みんなが拍手した"),
  XT("fah","flustered","…狙ったの！星の隣に飛ばそうと思って蹴ったの！失敗だって言った人は、ヒジだからね！")]},
 xg_coach_r:{c:"coach",r:"R",xg:1,face:"coach_xmas_face",t:"予備のひげ",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("夕方ジムに戻ると、クルー・デーンはサンタの衣装をたたんで箱にしまった。でも、白いつけひげだけが箱にない"),
  {n:"coach",t:"ひげ？捨てた。あんな馬鹿げたもん、誰が取っておくか"},
  XNa("クルー・デーンが蚊取り線香に火をつけようとライターを探すと、胸ポケットから白くてふわふわの毛がひと束、顔を出した"),
  {n:"coach",t:"…来年のためだ。ジャンおじさんの腰がまだ治らねえからな。気に入ったわけじゃねえぞ"}]},
 xg_kati_sr:{c:"kati",r:"SR",xg:1,t:"ベッドの下の赤い袋",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("パーティーの前、カティの部屋の前を通ると、ドアが少し開いていた。ベッドの下の木箱から、大きな赤い布の袋がのぞいている"),
  XT("kati","flustered","あっ！マネージャー！まだ見ちゃだめです！…もう、入ってください。でも誰にも内緒ですよ"),
  XT("kati","happy","毎月、賞金を少しずつ貯めて、ジムのみんなにプレゼントを買ったんです。プロイさんには毛糸の手袋。これはわたしが編みました。リンさんには新しいノート、ファーさんにはピンクのバンデージ…"),
  XT("kati","flustered","それから、このサンタ帽は自分で縫いました。クルー・デーンにです。学校の衣装は返さなきゃいけないので…でも、片方ゆがんじゃって"),
  {choice:[{t:"「そのゆがみがいいんだよ。クルーはきっと喜ぶ」",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","ほんとですか！じゃあ縫い直しません。手作りだって、クルーにわかるように")]},
   {t:"残りを包むのを手伝う",fx:G=>add(G,"kati","bond",2),then:[XNa("カティと二人、床に座って夜の八時近くまでプレゼントを包んだ。カティのリボンはきつすぎて、一本ずつはさみで切らないといけない")]}]},
  XT("kati","flustered","…マネージャーの分は袋のいちばん下です。手探りしちゃだめですよ！")]},
 xg_mali_sr:{c:"mali",r:"SR",xg:1,t:"千羽の折り鶴",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("もう夜も遅い。パーティーはとっくに終わったのに、マリはまだジムの前のござにあぐらをかいて、鶴を一羽、また一羽と折っている"),
  XT("mali","happy","今日、学校で小さい子に折り鶴を教えたんです。楽しくて止まらなくなっちゃいました～"),
  XT("mali","pout","千羽折ると願いが一つ叶うって、小さい頃お母さんが教えてくれました。でもマリ、千羽まで折れたことないんです。いつもその前に、売りに行く花輪を作るお手伝いがあって"),
  {choice:[{t:"座って一緒に折る",fx:G=>add(G,"mali","bond",3),then:[XNa("ゆがんだ鶴を三十羽折った。マリは一羽も捨てずに、自分の鶴と同じ瓶に全部入れてくれた")]},
   {t:"今年は何をお願いするのか聞く",fx:G=>add(G,"mali","bond",2),then:[XT("mali","flustered","秘密です～。チャイヤーのお母さんの新しいおうちのこと、とだけ言っておきます…あともう一つ。聞いちゃだめです")]}]},
  XT("mali","flustered","マネージャー、今夜はマリがいちばんたくさんプレゼントをもらった気がします。どうしてでしょうね")]},
 xg_rin_sr:{c:"rin",r:"SR",xg:1,t:"計算していないカード",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("みんながムーガタの肉を奪い合っている時、リンはジムの隅の電飾の下で、手作りのカードを一枚、胸に抱えて立っていた"),
  XT("rin","flustered","…昼に、学校の子たちがクルー・デーンにカードを作っていました。真似してみたら、左右対称になりませんでした。誰にも見せるべきではありません"),
  XT("rin","happy","でも統計では、手作りのカードは市販のカードの三倍ほど長く取っておかれるそうです。だから…あなたに作りました"),
  {choice:[{t:"リンの前で開いて読む",fx:G=>add(G,"rin","bond",3),then:[XNa("中には丁寧な字で「私がいつも計算している理由を、一度も聞かないでいてくれてありがとう」と書いてあった。リンは顔をそむけ、頭の角が揺れた")]},
   {t:"あとで一人の時に開ける",fx:G=>add(G,"rin","bond",2),then:[XT("rin","happy","…正しい選択です。読んでいる時のあなたの顔を、見なくて済みます")]}]},
  XT("rin","flustered","このカードのことは、仕事の表には記録しません")]},
 xg_ploy_sr:{c:"ploy",r:"SR",xg:1,t:"コラートのクリスマス",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("プロイはデパートの前のツリーを、長いこと見上げていた。手のココアには、まだ口をつけていない"),
  XT("ploy","happy","コラートのうちには、クリスマスツリーなんてなかった。母が家の柱に巻いた電飾が一本だけ"),
  XT("ploy","pout","パイリンがバンコクへ行った年、その電飾が半分つかなくなった。誰も直さなかった"),
  {choice:[{t:"プロイに電飾を一本買う",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…部屋の前の柱に巻くわ。ツリーはなくてもいい")]},
   {t:"もう少しこのツリーを一緒に見る",fx:G=>add(G,"ploy","bond",2),then:[XNa("プロイは何も言わずにココアを飲み干した。でも、半歩だけこちらに近づいた")]}]},
  XT("ploy","flustered","今年の私の明かりは、もう消えてないわ")]},
 xg_fah_sr:{c:"fah",r:"SR",xg:1,t:"松のてっぺんの星",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("パーティーが始まる前。ジムの前の小さな松には電飾が巻かれ、足りないのはてっぺんの星だけ。ファーが金色の紙の星を持って、腰に手を当てている"),
  XT("fah","happy","こんな木のはしご、誰も押さえなくていい！ファーが一人で上る！この高さならキックでも届くし！"),
  XNa("ファーがいちばん上の段に着くと、はしごがファーと同じ方向に傾き始めた"),
  {choice:[{t:"下ではしごを押さえる",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","しっかり押さえてよ！落ちたらあんたが受け止めるの！…受け止めてほしいわけじゃないからね！")]},
   {t:"ファーを持ち上げて、下から星をつけさせる",fx:G=>add(G,"fah","bond",2),then:[XT("fah","flustered","はあ！？ちょっと！…わ、わかった、つけた！もう下ろして！今すぐ！")]}]},
  XT("fah","happy","てっぺんの星がファーで、周りの明かりがほかのみんな。うん、公平！")]},
 xg_by_sr:{c:"prod_B",r:"SR",xg:1,xlg:1,t:"ノートの24日",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("バイヨックがジムの前の階段に座って、十三冊目のノートを開いている。12月24日のページはまだ白い"),
  XB("happy","毎日、何の練習を何回したか書いてる。今日は練習してない。何を書けばいいかわからない"),
  XB("flustered","ばあちゃんが前に言ってた。数えるものがない日は、笑ってくれた人を数えなさいって"),
  {choice:[{t:"「じゃあ、今日を数えてみなよ」",fx:G=>add(G,"prod_B","bond",3),then:[XB("happy","四十二人、ヌット先生も、テーウおばさんも、ジムのみんなも…それから、あなた")]},
   {t:"ノートに一行書いてあげる",fx:G=>add(G,"prod_B","bond",2),then:[XNa("「今日、バイヨックはサンタだった」と書いた。バイヨックはそれを読んで、消さなかった")]}]},
  XB("flustered","…このページは、破かない")]},
 xg_pl_sr:{c:"pailin",r:"SR",xg:1,xlg:1,t:"データのないプレゼント",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("パイリンが銀色の紙に包んだ小さな箱を差し出した。リボンの下に、とても小さな字でプロイの名前が書いてある"),
  XPl("happy","プロイに渡してもらえますか。誰からかは言わないでください"),
  XPl("flustered","中は電飾です。母がコラートの家の柱に巻いていたのと同じような…同じ物は見つかりませんでした。ネットにもデータがなくて"),
  {choice:[{t:"「自分で渡したほうがいいよ」",fx:G=>add(G,"pailin","bond",3),then:[XPl("flustered","…来年にします。今年は、届いてくれればそれで")]},
   {t:"黙って箱を受け取る",fx:G=>add(G,"pailin","bond",2),then:[XNa("パイリンは一度だけうなずいて、振り返らずに黒いバンへ戻っていった")]}]},
  XPl("happy","メリークリスマス、シリチャイジムのマネージャーさん")]},
 xg_team_ssr:{c:"kati",r:"SSR",xg:1,t:"シリチャイジムのサンタ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("大みそかの夜。みんなはまたジムの前でムーガタの鍋を囲んだ。そばには、くじの入った赤い箱が一つ"),
  {n:"coach",l:"xmas",t:"くじ引きでプレゼント交換だ。気に入らなくても文句は言うなよ。ワシの予算は百五十だ"},
  XT("fah","happy","ファー、クルー・デーンの当てた！…バンデージ二巻き。クルー、これ練習用品でしょ、プレゼントじゃないわよ！"),
  XT("rin","happy","私はマリのです。ガラス瓶に入った乾燥ジャスミン。ラベルに「わたしたちのジムの匂い」…満点です"),
  XT("ploy","flustered","…カティのだった。手編みの毛糸の手袋。左の親指が右より少し長い。毎日使うわ"),
  XT("mali","happy","マリはリン先輩のです！練習表のノート…でも中を見たら、日曜のページが全部「お休み」って書いてあります～"),
  XT("kati","flustered","わたしはマネージャーのが当たりました…何だったかは言いません。大事にしまっておきます"),
  {n:"coach",l:"xmas",t:"ほら、もっと寄れ。ワシが撮ってやる…ワシは入らなくていい。カメラが壊れる"},
  XNa("クルー・デーンのスマホのフラッシュが光った。シリチャイジムの女の子たちの、サンタ衣装での初めての集合写真。みんなピースをしている。プロイだけは、半分くらいのピースで")]}});
Object.assign(CARD_ART,{xg_kati_sr:{f:"sr_xg_kati",at:1},xg_mali_sr:{f:"sr_xg_mali",at:1},xg_rin_sr:{f:"sr_xg_rin",at:1},xg_ploy_sr:{f:"sr_xg_ploy",at:1},xg_fah_sr:{f:"sr_xg_fah",at:2},
 xg_by_sr:{f:"sr_xg_by",at:1},xg_pl_sr:{f:"sr_xg_pl",at:1},xg_team_ssr:{f:"ssr_xg_team",at:8}});
const xmasPool=G=>Object.keys(CARDS).filter(k=>CARDS[k].xg&&cardOpen(G,k));
function xmasPull(G){const free=(G.xmasFree||0)>0;if((!xmasOn()&&!(free&&xmasPlay()))||(!free&&(G.dust||0)<XG_COST))return null;if(free)G.xmasFree--;else G.dust-=XG_COST;
  G.xgPity=(G.xgPity||0)+1;G.xgPulls=(G.xgPulls||0)+1;G.cards=G.cards||{};const pool=xmasPool(G),by=r=>pool.filter(k=>CARDS[k].r===r);
  const x=srand(G,(G.xgPity*191+G.xgPulls*13)|0),pity=G.xgPity>=XG_PITY;let r=pity?"SSR":gbRoll("xmas",x);if(r==="SSR")G.xgPity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}if(!L.length)L=by("R");if(!L.length)L=by("N");const id=L[Math.floor(srand(G,G.xgPulls*97+7)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};}
  res.xmas=1;return res;}
function xmasGachaHTML(){const all=xmasPool(G).length;if(xmasSoon())return `<div class="gacha loyg xmg-box soon"><span><b class="goldt">クリスマスガチャ</b> <small>12月4日～1月4日 · クリスマス衣装カード ${all}枚 · 星のかけらをためておこう</small></span><button class="btn sm" disabled aria-disabled="true">🔒 12月4日スタート</button></div>`;
  if(!xmasOn())return "";const own=xmasPool(G).filter(k=>(G.cards||{})[k]).length,free=G.xmasFree||0;
  return `<div class="gacha loyg xmg-box"><span><b class="goldt">クリスマスガチャ</b> <small>1月4日まで限定 · クリスマス衣装カード ${own}/${all} 種類 · SSR確定まであと ${Math.max(1,XG_PITY-(G.xgPity||0))}回${free?` · 無料 ${free}回`:""}</small></span><button class="btn sm gold" data-act="gopen" data-v="xmas">🎄 クリスマスガチャ ${free?"無料":XG_COST+"✦"}</button></div>`;}

/* ---------- v1.91.288 (Man): the Christmas Day brawl with the Gold Helmet's fake Santas + Tum the reindeer thief ----------
   Both open once the school party is done (L.runs>0). The fake Santas: three bouts in a row from 25 Dec (once a real day),
   one girl per bout, lose and the night ends. Tum: one 2-round bout once a real day for the whole festival. No injuries (ev bouts). */
const xgangFrom=()=>xmasYr()+"-12-25";
/* v1.91.319 (Man): the round-up opens after three days of handing out gifts (the 25th was too late — everyone is busy that day); the 25th still opens it for everyone */
const xgDays=L=>L?(L.gdays!=null?L.gdays:(L.runs||0)):0,xgL=()=>typeof G!=="undefined"&&G?xmasOf(G):null;
/* v1.91.319 (Man): with the gift game replayable, the round-up opens once the gifts reach the top step ("นวมคู่แรก") on at least the second day of handing out gifts — keeps a reason to come back tomorrow; the 25th opens it for everyone */
/* v1.91.474 (Man, 15 Dec): PostHog showed 13 of 17 players hand out gifts on one day only, so the round-up never opened for them — reaching the top step is enough now */
const XG_DAYS=1,xgDaysLeft=()=>Math.max(0,XG_DAYS-xgDays(xgL()));
const xgangOpen=()=>!liveEvOff()&&(evTest()||(((xgL()||{}).tier||0)>=3&&xgDaysLeft()<=0)||todayStr()>=xgangFrom());
const xgNeed=()=>((xgL()||{}).tier||0)>=3?"明日また配りに来る":"配達ランク「{t}」に到達".replace("{t}",XMAS_TIERS[2].n);
const xgangReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasPlay()&&xgangOpen();};
const xgangHot=G=>{const L=xmasOf(G);return xgangReady(G)&&L.gday!==todayStr()&&!(L.grun&&!L.grun.done);};
const xtumReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasOn()&&L.tday!==todayStr();};
const xmasHot=G=>{const L=xmasOf(G);if(!L)return false;const t=todayStr();if(L.day===t||L.gday===t)return false; /* Man: the letter stops glowing once you have played something today */return xmasReady(G)||xgangHot(G);};
/* a bout left half-way (app closed mid-fight) never reaches its callback — sweep any leftover event foes before building new ones */
const xmasSweep=G=>{for(const k of Object.keys(G.F))if(/^q_evx/.test(k))delete G.F[k];};
function xmasFoe(G,f,kind,mul,name,sprite,id,lv,tint){const K=QK[kind],target=Math.max(6,thiefBase(G,f)*mul),t=Math.min(19.5,target),rng=mulberry32((G.seed^0x5a7a)+absWeek(G)*31+lv*7);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);
  const o=baseFighter(id,{name,full:name,div:"X",camp:"quest",color:K.color,potential:t+2,a});o.vet=Math.min(12,Math.max(0,target-ovr(a)));
  o.nlsk=QSK.gang.slice(0,lv);o.sprite=sprite;if(tint!=null)o.tintHue=tint;o.kind=kind;o.grp="gang";o.lvl=campLv(G)+lv;o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
const xmasPool2=()=>{const R=roster(G).filter(f=>!f.injury);return R.length?R:roster(G);};
const xSay=(id,f,t)=>G.F[id]&&G.F[id].canon?{n:id,f,l:"xmas",t}:{n:"nar",t:`${G.F[id]?G.F[id].name:""}リングに上がる`};
/* the gang */
/* v1.91.288 (Man): the gang has been beaten before, so they don't call anyone out — they try to blend into the crowd and slip away,
   get spotted and cornered by the old city wall, and only then fight their way out. No ring: the bouts happen on the square itself.
   Man: run it like the Loy Krathong gauntlet he liked — nine helmets in Santa suits, three girls, three bouts each in a row,
   health and stamina only partly back between bouts, the next girl steps in when one falls; score tiers bronze / silver / gold (gold needs the boss). */
const XLAD=["gang1","gang1","gang2","gang2","gang3","gang3","gang4","gang6","gang5"];
const XSANTA={gang1:"ニセサンタ 赤ヘルメット",gang2:"ニセサンタ 黒ジャケット",gang3:"ニセサンタ 黒赤ヘルメット",gang4:"銀ヘルメットのサンタ",gang6:"金黒ヘルメットのサンタ",gang5:"金ヘルメットの親分（黄金サンタ）"};
const XG_TAUNT={gang1:"オレはただのサンタだって！…信じない？いいさ、捕まえられるもんなら捕まえてみな！",gang2:"サンタの服の下の革ジャンが、もう暑くて死にそうなんだよ。脱がせる気か！",
 gang3:"副団長のこの俺が逃げるわけないだろ！…さっきのは早歩きだ",gang4:"サンタ帽の下の銀ヘルメット、今夜のために一晩中磨いたんだ。パンチの跡をつけるなよ",
 gang6:"親分のところへ行くには、まず右腕の俺を倒してからだ。サンタの服を着たって優しくはならねえぞ"};
const XG_BOSS_IN=[{n:"nar",t:"子分たちは力尽きてレンガの上に座り込んだ。金ヘルメットの親分はつけひげをむしり取って投げ捨て、募金箱を脇にしっかり抱え込んだ"},
 {n:"npc",who:"金ヘルメットのボス",img:"gang5_xmas",t:"去年は川辺でてめえらのジムに負けた！今夜こそ、この箱は渡さねえぞ！"}];
const XG_TIERS=[["gold","金",1200,60,5000],["silver","お金",800,40,2000],["bronze","銅",400,20,0]];
const xgTier=(sc,boss)=>{for(const T of XG_TIERS)if(sc>=T[2]&&(T[0]!=="gold"||boss))return T;return null;};
const XGANG_REPLY={kati:"それは学校の子どもたちのお金です！今すぐ返してください！",mali:"子どものお金を取るサンタなんて、どこにいるんですか～。マリからのプレゼントは、ヒジです",
 rin:"箱に団体の登録番号がない。領収書もない。違反は三件です。もう逃げられません",ploy:"…そっちは行き止まりよ。走っても無駄",fah:"また逃げるの！広場の真ん中で、そのひげ蹴り飛ばしてやる！",
 prod_B:"あなたたちが集めたお金は数えた。三万二千四百バーツ。全部返してもらう",pailin:"データによると、本物のサンタはヘルメットをかぶりません"};
const XGANG_IN=[{n:"nar",bg:"xmas_gate",t:"土曜の夜。ターペー門の広場は、イルミネーションを見に来た人でいっぱいだ。何人ものサンタが赤い募金箱を持って歩いている。箱には「ドイホーム村の学校の子どもたちのために」とある"},
 {n:"npc",who:"テーウおばさん",t:"待ってください…ドイホーム村の学校？募金を頼んだなんて、ヌット先生は言ってませんでしたよ"},
 {n:"rin",f:"pout",l:"xmas",t:"真ん中のサンタの帽子、不自然にふくらんでいます。下に丸くて硬いものが…金色の"},
 {n:"nar",t:"そのサンタはこちらに気づくと、慌てて背を向け、帽子を目深にかぶり直して、隣のサンタに何かささやいた"},
 {n:"npc",who:"ニセサンタ",img:"gang5_xmas",t:"（小声で）シリチャイジムだ…！散れ。自然にしろ。ゆっくり歩け、走るな。普通のサンタのふりだ。ホー…ホー…"},
 {n:"nar",t:"サンタの一団は募金箱を抱えたまま、少しずつ人ごみに紛れていく。だが出口はどこも見物客でふさがっていて、とうとう城壁まで追い詰められた"},
 {n:"npc",who:"金黒ヘルメットのサンタ",img:"gang4_xmas",t:"親分！後ろは壁です！もう逃げられません！"},
 {n:"npc",who:"金ヘルメットのボス",img:"gang5_xmas",t:"…いいだろう！どうせバレたんだ！一人ずつかかれ。突破できたやつは、箱を抱えて全部持って逃げろ！"},
 {n:"coach",l:"xmas",t:"もう人だかりが輪になってやがる。リングなんざいらねえ。三人出すぞ。一人三戦だ。力尽きたら次の者が引き継げ"}];
/* later nights: the gang tries a new disguise each time, gets spotted again */
const XGANG_RE=[["ニセサンタたちは広場の別の角に移って募金中。今度はサンタ帽の上に黒いサングラス","俺様は親分じゃねえ！サングラスのサンタだ！…くそっ、またバレた！囲め！"],
 ["ニセサンタの募金箱が「ターペーの野良猫のために」に変わった。でも持っている人は、サンタ帽の下にまだヘルメットをかぶっている","猫だって飯を食うんだよ！…そんな目で見るな！かかれ！"],
 ["ニセサンタ団がまた現れた。今度は全員トナカイの格好だ","トナカイならいちばん自然だってトゥムが言ったんだ！…トゥムのやつ、だましやがったな！"],
 ["年が明けて、ニセサンタは福の神の衣装に変わった。箱は同じ。金色に塗り直してある","衣装を変えたぞ！季節も変わったぞ！なんでまだわかるんだよ！"]];
const xgangIntro=L=>{if(!L.gtry)return XGANG_IN;const R=XGANG_RE[(L.gtry-1)%XGANG_RE.length];
  return [{n:"nar",bg:"xmas_gate",t:R[0]},{n:"npc",who:"金ヘルメットのボス",img:"gang5_xmas",t:R[1]},{n:"coach",l:"xmas",t:"いつも通り三人だ。行くぞ"}];};
const XGANG_WIN=[{n:"nar",bg:"xmas_gate",t:"金ヘルメットの親分がレンガの上に倒れ、つけひげが飛んでクリスマスツリーに引っかかった。広場の人だかりから大きな拍手が起こる"},
 {n:"npc",who:"金ヘルメットのボス",img:"gang5_xmas",t:"募金箱は…持ってけ！全部持ってけ！でもヘルメットは渡さねえ！"},
 {n:"npc",who:"テーウおばさん",t:"ヌット先生には電話しておいたよ！お金は全部、学校の子どもたちみんなの靴になるんだって！"},
 {n:"coach",l:"xmas",t:"…ホー、ホー、ホー。今年のシリチャイジムのサンタは、二回も配ったな"}];
const XGANG_LOSE=[{n:"nar",bg:"xmas_gate",t:"ニセサンタ団は人だかりを突破し、募金箱を抱えて城壁の横の路地に消えた"},
 {n:"npc",who:"テーウおばさん",t:"大丈夫よ。あれっぽっちじゃヘルメット代にもならないからね。きっとまたこの広場に集めに来るわ。おばさんも一緒に張り込むよ"}];
function xgangHTML(){const L=xmasOf(G);if(!L)return "";const R=L.grun;
  const head=`<h2>🎅 ニセサンタ包囲作戦 · ターペー門</h2><p class="meta">三人で、一人3連戦。試合の間に体力は全回復しない。負けたら次の選手に交代 · 最後の相手は金ヘルメットの親分（3ラウンド） · けがなし · 全員サンタ衣装で戦う</p>`;
  const ladder=cur=>`<div class="gl">${XLAD.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}_xmas"></canvas><span><b>${i+1}. ${esc(XSANTA[k])}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"飛ばす（前の選手が敗退）":i===8?"ボス · 3ラウンド":"2ラウンド"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=xmasPool2(),P=L.gpick||[],need=Math.min(3,pool.length);
    return head+`<p><b>選手の順番を選ぶ</b> <small class="meta">（${P.length}/${need}）出場する順にタップ</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="xgpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">ジムの選手が3人未満のため、同じ選手が再び出場する（出場し直すたびに体力は満タン）</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="xgstart" ${P.length<need?"disabled":""}>包囲を始める</button><button class="btn" data-act="closeModal">あとで</button></div>
      <p class="meta">各ランクの初回報酬：ブロンズ ${XG_TIERS[2][2]}+ 星のかけら ✦ ${XG_TIERS[2][3]} · シルバー ${XG_TIERS[1][2]}+ 星のかけら ✦ ${XG_TIERS[1][3]} + ${fmt(XG_TIERS[1][4])} · 金 ${XG_TIERS[0][2]}+ かつ親分を倒す 星のかけら ✦ ${XG_TIERS[0][3]} + ${fmt(XG_TIERS[0][4])}${L.gbest?` · 自己ベスト ${L.gbest}`:""}</p>${ladder(-1)}`;}
  if(R.done){const T=xgTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">合計得点</p><p class="gsc num">${R.score}</p>${T?`<span class="pill gold">ランク${T[1]}</span>`:`<span class="pill">まだ賞に届いていない（銅 ${XG_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}<p class="meta">最高 ${L.gbest||0} · ゴールドは ${XG_TIERS[0][2]}+ かつ金ヘルメットの親分を倒すこと</p></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgretry">もう一度包囲する</button><button class="btn" data-act="closeModal">閉じる</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">得点 <b class="goldt num">${R.score}</b> · 選手 ${R.slot+1}/3 · 試合 ${R.k+1}/9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>体力 ${Math.round(R.hp)} · スタミナ ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgfight">次の試合へ：第${R.k+1}戦</button><button class="btn" data-act="xgquit">ここで終える（スコアは残る）</button></div>${ladder(R.k)}`;}
/* lines between bouts: the corner story on the first bout, each helmet's first taunt, the hand-over when the next girl steps in, the boss's own entrance */
function xgBanter(L,R,f){const S=[],kind=XLAD[R.k];R.seenK=R.seenK||{};
  if(R.k===0&&R.j===0&&!R.intro){R.intro=1;S.push(...xgangIntro(L));L.gtry=(L.gtry||0)+1;}
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"xmas",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name}が輪から下がり、タッチして交代`});
    S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"xmas",t:LOY_IN[f.id]}:{n:"nar",t:`${f.name}が輪の真ん中へ`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...XG_BOSS_IN);S.push(XGANG_REPLY[f.id]?xSay(f.id,"angry",XGANG_REPLY[f.id]):{n:"nar",t:`${f.name}答えず、ただガードを上げる`});}
    else S.push({n:"npc",who:XSANTA[kind],img:QK[kind].sprite+"_xmas",t:XG_TAUNT[kind]});}
  return S;}
function xgFoe(R,f){const kind=XLAD[R.k],id=evGang(G,R.k,f),o=G.F[id];o.sprite=QK[kind].sprite+"_xmas";o.name=o.full=XSANTA[kind];return id;}
function xgNextSlot(L,R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)xgFinish(L,R);}
function xgFinish(L,R){R.done=true;if(L.gpd!==todayStr()){L.gpd=todayStr();xpAdd(G,Math.min(250,Math.floor(R.score/6)),"ニセサンタ包囲作戦");} /* joy points once a day; replays stay free */L.gruns=(L.gruns||0)+1;L.gbest=Math.max(L.gbest||0,R.score);R.got=[];L.gtiers=L.gtiers||{};
  const T=xgTier(R.score,R.boss);
  if(T){for(const X of XG_TIERS.slice(XG_TIERS.indexOf(T)))if(!L.gtiers[X[0]]){L.gtiers[X[0]]=1;G.dust=(G.dust||0)+X[3];G.cash+=X[4];G.rep+=X[0]==="gold"?1:.3;
      R.got.push(`ランク${X[1]}初回：星のかけら ✦ +${X[3]}${X[4]?` · お金 +${fmt(X[4])}`:""}`);
      {const d=XG_MED_DEC[X[0]];if(d&&xUnlockDec(d[0],d[1]))R.got.push(`🏮 ジムの飾り「${CAMP_DECOR[d[0]].items[d[1]].name}”`);}}
    if(!R.got.length&&L.gdd!==todayStr()){L.gdd=todayStr();G.dust=(G.dust||0)+5;R.got.push("今日最初の包囲：星のかけら ✦ +5");}}
  if(R.boss)L.gwin=(L.gwin||0)+1;
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();
  const sc=R.boss?XGANG_WIN:XGANG_LOSE;R.endSeen=0;
  playScene(R.boss&&L.gwin>1?[sc[0],sc[sc.length-1]]:sc,()=>{UI.modal={type:"xmasgang"};render();},{bg:"xmas_gate",look:"xmas"});}
function xgAfter(){const L=xmasOf(G),R=L&&L.grun,F=LASTF;if(!R||!F){UI.modal={type:"xmasgang"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`KO勝ち ラウンド ${F.round}`:"判定勝ち";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="引き分け";}else txt=/KO|น็อก/.test(r.type||"")?`KO負け ラウンド ${F.round}`:"判定負け";
  R.log[R.k]={res,pts,txt};R.score+=pts;const f=G.F[R.order[R.slot]];if(f&&f.camp==="player")gainXP(G,f,res==="W"?12:4);
  if(res==="L")xgNextSlot(L,R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20);R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.k>=9)xgFinish(L,R);else if(R.j>=3)xgNextSlot(L,R);}
  save();if(!R.done){UI.modal={type:"xmasgang"};render();}}
/* Tum (green balaclava) and his little brother Tuy (red balaclava, the tougher one — same as Loy Krathong) take turns: one reindeer a night, Man's portraits and sprites */
const XTUM={name:"トゥム（トナカイ）",img:"thief_xmas",sprite:"thief_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"真夜中、ジムの裏で鈴がチリンチリンと鳴った。角が二本ある影が、赤いプレゼント袋を引きずって柵のほうへ向かっている"},
  {n:"npc",who:"テーウおばさん",t:"トゥム！！ロイクラトンの小銭さらいだけじゃ足りなくて、クリスマスはトナカイになってプレゼント泥棒かい！"},
  {n:"npc",who:"トゥム（トナカイ）",img:"thief_xmas",t:"サンタにはそりを引くトナカイがいるだろ！オレはトナカイ。だから荷物を引いてっていいんだ！返してほしけりゃついてきな！"}],
 re:[["またトゥムが来た。今度は首の鈴が三つ増えている","オレは道案内のトナカイなんだよ！この鈴は道を知らせるためで、オレが来たって知らせるためじゃねえ！"],
  ["トゥムがジムの前に立っている。紙の看板には「トナカイがプレゼントお預かりします」","運ぶのを手伝いに来たんだよ！どのサンタにだってトナカイはいるもんだろ！"],
  ["トゥムが誰かの口紅で鼻を赤く塗り直してきた","今夜のオレはルドルフ！本物の赤鼻トナカイには、いちばんでかいプレゼントだ！"],
  ["トゥムが、洗濯したてのトナカイの衣装で来た。柔軟剤のいい匂いがする","テーウおばさんに皿洗いを頼まれたから、洗ったさ！でも洗い終わったら、ついでに袋ももらうつもりだったんだ！"]],
 win:[{n:"nar",bg:"camp_night",t:"トゥムは尻もちをつき、角が片方傾いた。プレゼントの袋が転がって戻ってくる"},
  {n:"npc",who:"トゥム（トナカイ）",img:"thief_xmas",t:"…オレもプレゼントがほしかっただけだよ。今まで一度も、誰にももらったことねえんだ"},
  {n:"npc",who:"テーウおばさん",t:"はいはい！じゃあ今夜はうちらとムーガタを囲みなさい。明日は店で皿洗いを手伝って、それからちゃんとした仕事を探すんだよ！"}],
 lose:[{n:"nar",bg:"camp_night",t:"トゥムは柵を跳び越えた。途中で袋が破れ、プレゼントが路地に散らばっていく"},
  {n:"npc",who:"トゥム（トナカイ）",img:"thief_xmas",t:"あっ！オレのが！！…明日また来るからな！"},{n:"npc",who:"テーウおばさん",t:"ほとんど拾って戻せたからね。大丈夫よ"}]};
const XTUY={name:"トゥイ（トナカイ）",img:"thief2_xmas",sprite:"thief2_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"今夜もジムの裏で鈴が鳴った。でも今日のトナカイは赤い毛糸の帽子で顔を隠し、プレゼントの山の上で口に指を当てている"},
  {n:"npc",who:"テーウおばさん",t:"トゥムの弟のトゥイだね！お兄ちゃんが毎晩捕まるから、また弟が代わりに来たのかい！"},
  {n:"npc",who:"トゥイ（トナカイ）",img:"thief2_xmas",t:"しーっ…兄ちゃんは甘いんだよ。本物のトナカイは、オイラみたいに静かなのさ。腕に自信があるなら取り返しに来な！"}],
 re:[["トゥイが戻ってきた。今度は兄の袋の二倍もある緑の布袋を持っている","兄ちゃんの袋は小さいから、オイラは大きいのを持ってきた。一回で全部運べるぜ！"],
  ["トゥイが屋根から忍び込んできた。首の鈴は、鳴らないように布で包んである","今度は鈴の音なし！…なんでまたバレたんだ！あっ、角が電線に引っかかってる"],
  ["トゥイは兄のトゥムと一緒に来るはずだった。でもトゥムは、テーウおばさんの店で皿を洗っていて来なかった","兄ちゃんはもうやめたんだ！ムーガタ一皿でほだされやがって！オイラはほだされないからな！"]],
 win:[{n:"nar",bg:"camp_night",t:"トゥイはひっくり返り、赤い毛糸の帽子が目までずり落ちた。プレゼントの袋が手から離れて転がってくる"},
  {n:"npc",who:"トゥイ（トナカイ）",img:"thief2_xmas",t:"…わかったよ、降参。でもオイラにも、兄ちゃんみたいにムーガタくれる？"},
  {n:"npc",who:"テーウおばさん",t:"兄弟そろっておいで！明日は二人で皿洗いだよ！"}],
 lose:[{n:"nar",bg:"camp_night",t:"トゥイは壁を蹴って、音もなく柵を跳び越えた。プレゼントも袋半分が消えた"},
  {n:"npc",who:"トゥイ（トナカイ）",img:"thief2_xmas",t:"しーっ…オイラは兄ちゃんとは違うって言っただろ！"},{n:"npc",who:"テーウおばさん",t:"大丈夫よ。市場のほうへ走っていくのを見たからね。明日おばさんが取り返してくるわ"}]};
XTUM.line={kati:"その袋の中身、全部わたしが包んだんです！今すぐ下ろしてください！",mali:"お酒で鼻が赤いトナカイなんて、いませんよ～。袋を返してくださいね",rin:"本物のトナカイは時速80キロで走ります。あなたは十キロ以下です。逃げても無駄です",
  ploy:"…先に角を外して。折れるわよ",fah:"ニセトナカイ！角が取れるまで蹴り飛ばしてやる！",prod_B:"その袋の中身は14個。私が包んだ。下ろして",pailin:"ジムの前のカメラに全部映っていますよ"};
XTUY.line=XTUM.line;
/* nights go Tum, Tuy, Tum, Tuy… — the first visit of each plays the full set-up, later ones a new excuse */
const xthief=L=>(L.tumC||0)%2?XTUY:XTUM;
const xtumPre=L=>{const T=xthief(L),n=Math.floor((L.tumC||0)/2);if(!n)return T.pre;const R=T.re[(n-1)%T.re.length];
  return [{n:"nar",bg:"camp_night",t:R[0]},{n:"npc",who:T.name,img:T.img,t:R[1]}];};
function xtumHTML(){const L=xmasOf(G),T=L?xthief(L):XTUM,tuy=T===XTUY;return `<h2>🦌 追いかけろ：${T.name.split(" ")[0]}（トナカイ）</h2><p class="meta">2ラウンド · けがなし · 勝つとEXP、お金、星のかけら ✦（負けても残念賞の星のかけら） · 送り出した選手に合わせて強くなる${tuy?" · トゥイは兄より少し強い":""} · トゥムとトゥイが一晩ずつ交代で来る。1日1回</p>
  <div class="gpick">${xmasPool2().map(f=>`<button class="gpk" data-act="xtumgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">また今度</button></div>${L&&L.tumN?`<p class="meta">ニセトナカイを捕まえた回数：${L.tumN}回</p>`:""}`;}
function xtumGo(fid){const L=xmasOf(G);const f=G.F[fid];if(!L||!f||!xtumReady(G))return;UI.modal=null;xmasSweep(G);const T=xthief(L),tuy=T===XTUY,P0=xtumPre(L);L.tumC=(L.tumC||0)+1;L.tday=todayStr();save();
  const pre=[...P0,T.line[fid]?xSay(fid,"angry",T.line[fid]):{n:"nar",t:`${f.name}柵のほうへ追いかける`}];
  playScene(pre,()=>{const qid=xmasFoe(G,f,"gang1",tuy?THIEF_SCALE.mt:THIEF_SCALE.m,T.name,T.sprite,"q_evxtum",tuy?2:1);
    openFight2({id:"bxtum",a:fid,b:qid,week:G.week,tier:"evxmas",rounds:2,ev:1,xev:1,bg:"bg_camp_night.webp"},()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A";delete G.F[qid];
      const yr=G.season||1,xp=win?30+10*yr+(tuy?10:0):10,du=win?(tuy?7:5):1,cash=win?(tuy?500:300):0;if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;G.cash+=cash;if(win)L.tumN=(L.tumN||0)+1;(G.mail||[]).forEach(m=>{if(m.ev==="xtum"&&!m.done)m.done=true;});xpAdd(G,win?60:20,"ニセトナカイを追いかける");save();
      const rw=[cash?`お金 +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`星のかけら ✦ +${du}`].filter(Boolean).join(" · ");
      playScene([...(win?T.win:T.lose),{n:"nar",t:(win?`ニセトナカイを捕まえた：${L.tumN}回 · `:"")+rw}],()=>{AU.startMusic("hub");UI.tab="home";render();},{bg:"camp_night",look:"xmas"});});},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{
  xgopen:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;for(const k of ["gang1","gang2","gang3","gangsilver","gang4","gang5"])img(k+"_xmas_sheet.webp");if(!L.grun||L.grun.done){L.grun=null;L.gpick=[];}UI.modal={type:"xmasgang"};render();},
  xgpick:d=>{const L=xmasOf(G);if(!L)return;const P=L.gpick=L.gpick||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<Math.min(3,xmasPool2().length))P.push(d.v);render();},
  xgstart:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;const P=(L.gpick||[]).filter(id=>G.F[id]);if(!P.length)return;xmasSweep(G);
    L.grun={order:[0,1,2].map(i=>P[i%P.length]),slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};L.gday=todayStr();save();ACT.xgfight();},
  xgfight:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=xgFoe(R,f);
    const bk={id:"bxg"+R.k,a:f.id,b:qid,week:G.week,tier:"evxmas",rounds:R.k===8?3:2,ev:1,xev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_xmas_gate.webp"};
    UI.modal=null;const go=()=>openFight2(bk,xgAfter),S=xgBanter(L,R,f);save();if(S.length)playScene(S,go,{bg:"xmas_gate",look:"xmas"});else go();},
  xgquit:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;xgFinish(L,R);},
  xgretry:()=>{const L=xmasOf(G);if(!L)return;L.grun=null;L.gpick=[];render();},
  xtumopen:()=>{if(!xtumReady(G))return;for(const k of ["thief_xmas","thief2_xmas"])img(k+"_sheet.webp");UI.modal={type:"xmastum"};render();},
  xtumgo:d=>xtumGo(d.v)});
/* v1.91.288 (Man): seven more Christmas cards — 21 in the machine */
const XC2=(n,f,t)=>({n,f,l:"casual",t});
Object.assign(CARDS,{
 xg_by_r:{c:"prod_B",r:"R",xg:1,xlg:1,t:"ムーガタを数える",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("バイヨックはムーガタの鍋の横に座り、箸で肉を一枚ずつ、一直線に並べている"),
  XB("happy","一回に十二枚。同時に焼ける。ちょうど一人二枚ずつ"),
  XNa("ファーがいきなり三枚さらっていった。バイヨックは長いことファーの顔を見つめた"),
  XB("flustered","…書いておいた。ファーは私に、肉一枚の借り")]},
 xg_pl_r:{c:"pailin",r:"R",xg:1,xlg:1,t:"サンタ帽のデータ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("パイリンはパーティーの輪からちょうど三歩離れて、炭酸のコップを持ったまま飲まずに立っている"),
  XPl("happy","パーティーに来たのではありません。このジムの成績が毎月上がる理由を調べに来たんです"),
  XNa("プロイが来て、何も言わずに姉の頭にサンタ帽をかぶせ、鍋のほうへ戻っていった"),
  XPl("flustered","…一つ目のデータ。ここの人は、聞く前に行動する")]},
 xg_mali_school:{c:"mali",r:"SR",xg:1,ci:"mali_casual",face:"mali_casual_face",t:"折り鶴教室",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("プレゼントは予定より三十分早く配り終わった。ヌット先生が色紙の束を差し出す。「もう少しだけ、子どもたちと遊んでもらえませんか」"),
  XC2("mali","happy","みんな、鶴を折りましょう～。マリお姉さんはジムでいちばん上手なんですよ！"),
  {n:"npc",who:"ムックちゃん 小2",t:"おねえさん、どうしてわたしの鶴は頭が下を向いてるの？"},
  XC2("mali","flustered","あっ…その子は下を向いて虫を探してるんです！教室でいちばん働き者の鶴ですよ"),
  {choice:[{t:"まだ折れない子を手伝う",fx:G=>add(G,"mali","bond",3),then:[XNa("こちらの鶴は全部頭から突っ込んだ形になり、子どもたちに「おおきいサンタの鶴」と名づけられた。マリは涙をふくほど笑った")]},
   {t:"マリと子どもたちの写真を撮る",fx:G=>add(G,"mali","bond",2),then:[XNa("写真の中のマリは子どもたちの真ん中に座り、手いっぱいに色紙を持って、どの試合に勝った時よりも大きく笑っている")]}]},
  XC2("mali","happy","マネージャー、来年も折り鶴を教えに来たいです。プレゼントは配らなくてもいいので～")]},
 xg_kati_sr2:{c:"kati",r:"SR",xg:1,t:"クリスマスの夜のパンチ",hint:XG_HINT,bg:"xmas_gate",need:()=>false,steps:[
  XNa("ターペー門の広場。イルミネーションを見ていた人たちが足を止め、丸い輪になった。真ん中にいるのは、サンタ衣装のカティと、城壁の前に追い詰められたニセサンタ団"),
  XT("kati","flustered","マネージャー…今まで出たどの試合より、人が多いです。リングも審判もなくて、しかもわたし、この格好です"),
  XT("kati","happy","でも大丈夫です。あの箱のお金は、昨日プレゼントを配った子たちのもの。必ず取り返します"),
  {choice:[{t:"「レンガの上でも戦える。いつも通り」",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","はい！いつも通り！…スカート以外は。ハイキックはやめておきますね")]},
   {t:"カティのバンデージを巻いてあげる",fx:G=>add(G,"kati","bond",2),then:[XNa("手首に三周、拳に二周、真ん中で交差。カティがジムのみんなに教えた巻き方だ。カティは拳を握ってみて、うなずいた")]}]},
  XT("kati","happy","メリークリスマス、ニセサンタのみなさん！まず箱を下ろしてくださいね！")]},
 xg_rin_sr2:{c:"rin",r:"SR",xg:1,t:"領収書のない募金箱",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("ニセサンタを捕まえたあと、リンは赤い募金箱をお堀のそばのベンチへ運び、電卓を片手に数え始めた"),
  XT("rin","happy","三万二千四百バーツ。それとボタンが三つ、下二桁が当たっている宝くじが一枚"),
  XT("rin","pout","募金箱にボタンを入れる人がいるんですね…人間は、いちばん予測の難しいデータです"),
  {choice:[{t:"二回目を一緒に数える",fx:G=>add(G,"rin","bond",3),then:[XT("rin","flustered","…一致しました。普段は自分以外の計算を信じません。でも今回は、一致しました")]},
   {t:"温かいココアを買ってくる",fx:G=>add(G,"rin","bond",2),then:[XNa("戦いが終わってから初めて、リンは電卓を置き、両手でカップを持った")]}]},
  XT("rin","flustered","あの宝くじは学校のために換金します。いくら当たったか、気になるわけではありませんよ")]},
 xg_ploy_sr2:{c:"ploy",r:"SR",xg:1,t:"片方だけの角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("トゥムを捕まえた夜。プロイはジムの前の階段に座り、片方が折れた布の角を手にしていた"),
  XT("ploy","happy","逃げる時に落としていったの…取っておいてあげる。クリスマスの夜に、物をなくしていい人なんていない。泥棒でもね"),
  XNa("プロイの隣には、もち米と串焼きの皿が一つ。まだ誰も手をつけていない"),
  {choice:[{t:"「それ、トゥムの分？」",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…誰にもプレゼントをもらったことがないって言ってたから。情けをかけたんじゃない。ご飯が余っただけ")]},
   {t:"プロイの隣に静かに座る",fx:G=>add(G,"ploy","bond",2),then:[XNa("夜中の一時。もち米の皿が階段から消えていた。隣に置いた角も、一緒になくなっていた")]}]},
  XT("ploy","happy","来年もまた来るわね…その分も作っておく")]},
 xg_fah_sr2:{c:"fah",r:"SR",xg:1,t:"トナカイを追うサンタ",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("トナカイ姿のトゥムがプレゼント袋を引きずって、お堀沿いの光の道を逃げていく。サンタ衣装のファーがすぐ後ろを追う"),
  XT("fah","happy","待ちなさい！自分のトナカイを追いかけるサンタなんて、どの絵本にも載ってないけど、今夜はここにいるの！"),
  XNa("路地を三つ抜けたところで、トゥムは力尽きて電柱にもたれた。ファーは袋を取り返し、止まりきれずに五十メートル先まで走っていった"),
  {choice:[{t:"行き過ぎたよ、とファーに叫ぶ",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","わざと！クールダウンのランニングなの！…笑わないでよ！")]},
   {t:"追いかけて袋を持つのを手伝う",fx:G=>add(G,"fah","bond",2),then:[XT("fah","happy","いらない！ファー一人で持てる！…わかったわよ、半分ずつ。ファーが疲れてたなんて、誰にも言わないで")]}]},
  XT("fah","happy","来年はファーがトナカイね！トゥムよりずっと速いんだから！")]}});
Object.assign(CARD_ART,{xg_mali_school:{f:"sr_xg_mali_school",at:1},xg_kati_sr2:{f:"sr_xg_kati2",at:1},xg_rin_sr2:{f:"sr_xg_rin2",at:1},xg_ploy_sr2:{f:"sr_xg_ploy2",at:1},xg_fah_sr2:{f:"sr_xg_fah2",at:1}});
/* v1.91.288 (Man): a proper rarity pyramid — N 19 · R 14 · SR 13 · SSR 1 — and Nang Tani's own Christmas cards: in the machine once you have met her (gh:1), not only after the shrine — the machine is only open for the festival */
const XTN=(t,img="tani_xmas")=>({n:"npc",who:"ナーン・ターニー",img,t});
Object.assign(CARDS,{
 xg_kati_n1:{c:"kati",r:"N",xg:1,t:"余ったリボン",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("プレゼントを包み終わっても、赤いリボンが一巻き余った。カティは練習用グローブの両方に、リボンを結んだ"),
  XT("kati","happy","かわいいですよね！クリスマスグローブです！…クルー・デーンには、練習の前に外せって言われました。相手の目に入るからって")]},
 xg_kati_n2:{c:"kati",r:"N",xg:1,t:"ベッドのくつ下",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("カティがランニング用のくつ下を枕元につるしている。「映画でこうしてたんです。サンタさんがどこに入れればいいかわかるように」"),
  XT("kati","flustered","朝になったら、あめが二つとバナナが一本入ってました…誰が入れたのか、誰も白状してくれません")]},
 xg_kati_n3:{c:"kati",r:"N",xg:1,face:"kati_casual_face",t:"頭より高い箱",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("学校で、カティはプレゼントの箱を五つ重ねて運んでいる。高すぎて前が見えない"),
  {n:"kati",f:"flustered",l:"casual",t:"マネージャー、道を教えてください！左…右…あっ、これは柱です。ヌット先生じゃありません！"}]},
 xg_mali_n1:{c:"mali",r:"N",xg:1,t:"サンタ帽のジャスミン",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("マリはサンタ帽の白いふわふわに、生のジャスミンを挿した。いい香りがみんなに広がる"),
  XT("mali","happy","チャイヤーのサンタは、いい匂いじゃないとだめなんです～。赤い帽子だけだと、ちょっと何か足りなくて")]},
 xg_mali_n2:{c:"mali",r:"N",xg:1,t:"トナカイのクッキー",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("マリがテーウおばさんのオーブンでトナカイのクッキーを焼いた。出てきたのは、どれもお寺の横の犬そっくりだった"),
  XT("mali","pout","…角が溶けちゃったんです。マリが下手なわけじゃないですよ。まず食べてみてください。味は絶対トナカイです～")]},
 xg_mali_n3:{c:"mali",r:"N",xg:1,t:"チャイヤーへのビデオ通話",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("マリはくるりと回って、ビデオ通話でお母さんにサンタの衣装を見せた。画面には弟と妹、三人がぎゅうぎゅうに詰まっている"),
  XT("mali","flustered","お母さんは一言だけ、「寒くないの？」って…チャイヤーでは、冬に短いスカートで歩いてる人なんて見たことないので")]},
 xg_rin_n1:{c:"rin",r:"N",xg:1,t:"予算は百五十",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("リンはプレゼント交換の予算表を開いた。一人百五十バーツと決めてある"),
  XT("rin","pout","クルー・デーンは百五十三バーツ使っています。三バーツの超過です…請求はしません。でも記録しておきます")]},
 xg_rin_n2:{c:"rin",r:"N",xg:1,t:"眼鏡を押す角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("リンのトナカイの角のカチューシャは、三分おきにずり落ちてきて眼鏡を押す"),
  XT("rin","flustered","計りました。三分十秒ごとです。とても安定しています…少なくとも、良いデータではあります")]},
 xg_rin_n3:{c:"rin",r:"N",xg:1,t:"タイマーの電飾",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ジムのリングの電飾が、変わったリズムで光っている。三分ついて、一分消える"),
  XT("rin","happy","練習のラウンドに合わせました。シャドーをしている人に、休憩の時間がわかります…きれいで、役にも立ちます")]},
 xg_ploy_n1:{c:"ploy",r:"N",xg:1,t:"多めのココア",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("プロイが温かいココアを二杯持ってきて、目を合わせずに一杯差し出した"),
  XT("ploy","flustered","…作りすぎただけ。あなたの分も作ったわけじゃない。飲んで")]},
 xg_ploy_n2:{c:"ploy",r:"N",xg:1,t:"九十度の角",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("プロイが包んだプレゼントは、どれも紙の角が定規で測ったようにぴったりだ"),
  XT("ploy","happy","バンデージもぴんと張る。包み紙もぴんと張る…同じ原則よ")]},
 xg_ploy_n3:{c:"ploy",r:"N",xg:1,t:"コラートなまりのジングルベル",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("皿を洗いながら、プロイが小さくジングルベルを口ずさんでいる。でも最後のほうは、いつの間にかコラートの民謡になっていた"),
  XT("ploy","flustered","…母がこう歌うから、私もこう歌うの。笑わないで")]},
 xg_fah_n1:{c:"fah",r:"N",xg:1,t:"腕いっぱいの線香花火",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ファーは線香花火を持つ腕を精いっぱい伸ばし、体は四十五度に傾いて逃げている"),
  XT("fah","flustered","怖いんじゃない！火花は遠くから見るほうがきれいなの！…近いときれいじゃないんだから！")]},
 xg_fah_n2:{c:"fah",r:"N",xg:1,t:"飾りの玉は的じゃない",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("クリスマスツリーの赤い玉が三つ消えた。見つかった場所は、サンドバッグの裏だった"),
  {n:"coach",l:"xmas",t:"ファー！ツリーの飾りはキックの的じゃねえぞ！"},XT("fah","happy","だって、ちょうど首の高さにぶら下がってるんだもん、クルー！")]},
 xg_fah_n3:{c:"fah",r:"N",xg:1,t:"バイクに乗ったサンタ",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("パーティーの途中で氷がなくなった。ファーはサンタの衣装のままバイクの鍵をつかんで飛び出し、帽子は飛んで首の後ろに引っかかった"),
  XT("fah","happy","今どきのサンタはトナカイなんか使わないの！百十ccのバイクよ！")]},
 xg_coach_n:{c:"coach",r:"N",xg:1,face:"coach_xmas_face",t:"ジングルベルの着信音",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ムーガタの輪の真ん中で、クルー・デーンのスマホが鳴った。着信音はルークトゥン版のジングルベル"),
  {n:"coach",l:"xmas",t:"誰だ、ワシの着信音を変えたのは！…マリ！ワシは戻し方を知らねえぞ！"}]},
 xg_by_n:{c:"prod_B",r:"N",xg:1,xlg:1,t:"三つの鈴",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("バイヨックは、トゥムが柵を越えて逃げるのを見ながら、首の鈴の音を数えていた"),
  XB("happy","鈴が三つ。一歩で三回鳴る。どこにいるか全部わかる…急いで追わなくていい")]},
 xg_pl_n:{c:"pailin",r:"N",xg:1,xlg:1,t:"真夜中のメッセージ",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("24日の真夜中。パイリンはプロイに長いメッセージを打ち、全部消した"),
  XPl("flustered","…「.」一つだけ送りました。プロイの返事は「同じ」。どうして通じたのかわかりません。でも、通じたんです")]},
 xg_tani_n:{c:"tani",r:"N",xg:1,gh:1,face:"npc_tani_xmas_face",t:"バナナがまるごと一房",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("クリスマスの朝、ジムの裏のバナナが一房まるごと熟していた。茎には赤いリボンが結んである"),
  XTN("贈り物だよ…人間がリボンを結んでいたから、わらわも結んでみた")]},
 xg_kati_r2:{c:"kati",r:"R",xg:1,t:"夜九時のランニング",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("パーティーはまだ続いているのに、カティがいない。見つけた時、カティはサンタの衣装のまま、一人でジムの周りを走っていた"),
  XT("kati","flustered","ムーガタ三皿…月曜の体重測定までに走って消さなきゃいけないんです"),
  XNa("一緒にもう二周走った。カティは笑いすぎて足が止まった"),
  XT("kati","happy","マネージャーは四皿食べてましたよね！じゃあ、わたしより二周多く走らないと！")]},
 xg_mali_r2:{c:"mali",r:"R",xg:1,t:"最初の一枚",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ムーガタの鍋番をしているマリが、ちょうどよく焼けた最初の一枚を、誰よりも先にこちらの皿に置いてくれた"),
  XT("mali","happy","最初の一枚は、ジムでいちばん頑張ってる人のものです～"),
  XNa("なんでクルー・デーンじゃないの、とファーが聞いた"),
  XT("mali","flustered","…クルー・デーンは二枚目です！考えすぎないで、食べてください！")]},
 xg_rin_r2:{c:"rin",r:"R",xg:1,t:"チェンマイのサンタの道",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("リンは机にチェンマイの地図を広げ、赤いペンで街中をぐるりと線でつないだ"),
  XT("rin","happy","サンタが一晩でチェンマイ全部に配るなら、最短の道はこれです。出発点は私たちのジム"),
  XNa("どうしてジムから始まるのか、と聞いた"),
  XT("rin","flustered","…いちばん大事なプレゼントがここにあるからです。物流の意味で")]},
 xg_ploy_r2:{c:"ploy",r:"R",xg:1,face:"ploy_casual_face",t:"元日の朝の手袋",hint:XG_HINT,bg:"camp_day",need:()=>false,steps:[
  {n:"nar",t:"元日の朝、濃い霧。プロイはトレーニングウェアに、カティが編んだ毛糸の手袋で走りに出てきた"},
  {n:"ploy",f:"happy",l:"casual",t:"左の親指が少し長い…でも、今まででいちばん温かい"},
  {n:"nar",t:"カティは部屋の窓からこっそり見ていて、プロイが振り向くと慌てて隠れた"},
  {n:"ploy",f:"flustered",l:"casual",t:"…見えてる。隠れなくていい。ありがとう"}]},
 xg_fah_r2:{c:"fah",r:"R",xg:1,t:"角を貸して",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ファーが手を差し出しながら、リンのところへ来た"),
  XT("fah","happy","トナカイの角、貸して！今夜はファーがトナカイになって、トゥムを待ち伏せするの。トナカイがトナカイに会ったら、絶対混乱するでしょ！"),
  XT("rin","pout","彼が混乱する確率はとても低いです。ですが、あなたが私の角を折る確率はとても高いです"),
  XT("fah","flustered","…ちゃんと二本そろえて返すってば！先にトゥムにもぎ取られなければね！")]},
 xg_tani_r:{c:"tani",r:"R",xg:1,gh:1,face:"npc_tani_xmas_face",t:"メリー…なんだっけ",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("真夜中、バナナの木立から、何度も繰り返すささやき声が聞こえた"),
  XTN("メリ…メリー…クリス…もう三晩も稽古しておるのに、異国の言葉は難しいねえ"),
  XNa("ゆっくり一度言って聞かせると、バナナの葉がそっと揺れた"),
  XTN("メリークリスマス…これで合っているかえ。稽古していたことは、誰にも言わないでおくれ")]},
 xg_tani_sr:{c:"tani",r:"SR",xg:1,gh:1,face:"npc_tani_xmas_face",t:"ナーン・ターニーの初めてのカード",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("マリが小さなカードを書いて、ジムの裏のバナナの木立に置いた。「ナーン・ターニーさんは昔からここにいるのに、カードをもらったことなんてないと思うんです」"),
  XNa("夜が更けると、バナナの木に巻いた電飾が一つずつひとりでに灯った。根元に座ったナーン・ターニーは、両手でカードを持っている"),
  XTN("「ジムを見守ってくれてありがとうございます。来年もバナナが全部の房で熟しますように」…この人間の字は、バナナのように丸いねえ"),
  {choice:[{t:"「来年はみんなが一枚ずつ書くよ」",fx:G=>add(G,"mali","bond",1),then:[XTN("みんなが…では、しまう場所を探さねば。バナナの皮一枚では足りないね")]},
   {t:"プレゼントに何がほしいか聞く",then:[XTN("もう、もらったよ…昔はここに一人きりだった。今は毎日誰かが通って、毎日声をかけてくれる")]}]},
  XNa("次の朝、マリのカードはバナナの木立から消えていて、代わりに、ハートの形に折ったバナナの葉が置いてあった"),
  {n:"mali",f:"flustered",l:"xmas",t:"…マネージャー、ナーン・ターニーさんがお返事をくれました。マリ、一生大事にします～"}]}});
Object.assign(CARD_ART,{xg_tani_sr:{f:"sr_xg_tani",at:1}});

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas letter opens as an event hub — banner and countdown, the three-step track, one card per activity, shortcuts, and the replays and the letter folded away ---------- */
const XH_REW=["✦ 20 · イルミネーション散歩","✦ 40 · クリスマス衣装","✦ 60 · 無料ガチャ"];
function xmasDaysLeft(){const t=todayStr(),a=new Date(t+"T00:00:00"),b=new Date(XMAS_FEST.to+"T00:00:00");return Math.max(0,Math.round((b-a)/864e5)+1);}
/* v1.91.304 (Man): "I don't know what to do next" — a short what's-next list at the top of the hub; the walk button glows while someone is still waiting */
function xmasNextHTML(L,on){if(!on||!L.runs)return "";const R=[];const T=XMAS_TIERS[L.tier||0];
  if(xmasReady(G))R.push(`<li>🎁 今日も学校でプレゼントを配れる<button class="btn sm primary xglow" data-act="evxmas">配りに行く</button></li>`);
  const td=todayStr(),W=(L.tier||0)>=1?xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td):[];
  if(W.length)R.push(`<li>${(L.dress?"🌃 {n}を街のイルミネーションに誘える":"🌃 今日は{n}をイルミネーションに誘おう · 3日歩くとその子のクリスマス衣装がもらえる").replace("{n}",W.map(id=>esc(G.F[id].name)).join(" · "))}<button class="btn sm gold xglow" data-act="xmaswalkopen">散歩に誘う</button></li>`);
  if((G.xmasFree||0)>0)R.push(`<li>${"🎄 クリスマスガチャ無料：あと{n}回".replace("{n}",G.xmasFree)}<button class="btn sm gold xglow" data-act="gopen" data-v="xmas">引きに行く</button></li>`);
  if(T&&!xmasReady(G))R.push(`<li>${"「{t}」まであと{n}点 · もう一度配ろう".replace("{n}",Math.max(0,T.min-(L.best||0))).replace("{t}",T.n)}<button class="btn sm primary xglow" data-act="evxmas">配りに行く</button></li>`);
  if(!xgangOpen())R.push(`<li class="meta">🎅 ニセサンタ包囲作戦 · ${xgNeed()}</li>`);
  if(!R.some(x=>x.includes("xglow")))R.unshift(`<li>✅ 今日の幸せゲージは補充済み · 明日また最初のプレゼントを配りに来よう</li>`);
  return `<div class="px xhnext"><b>次は何をする？</b><ul>${R.join("")}</ul></div>`;}
function xmasHubHTML(m){const L=xmasOf(G);if(!L)return "";
  /* v1.91.326 (Man reached 900+ before the outfit reward existed and never got it): a save past the second step always holds the outfit */
  if((L.tier||0)>=2&&!L.dress){L.dress=1;xmasNewLook(xmasWalkers(G));save();setTimeout(()=>{UI.modal={type:"xdress"};render();},0);}
  else if(xfinDue(G))setTimeout(()=>xmasFinaleGo(),0);
  for(const [md,[slot,key]] of Object.entries(XG_MED_DEC))if((L.gtiers||{})[md]&&xUnlockDec(slot,key))save(); /* medals won before the decor came with them */m.read=true;const on=xmasPlay(),live=xmasOn(),soon=xmasSoon(),best=L.best||0,tier=L.tier||0,top=XMAS_TIERS[XMAS_TIERS.length-1].min;
  const pct=Math.min(100,best/top*100),nx=XMAS_TIERS[tier],dl=xmasDaysLeft();
  const ban=`<div class="xhban" style="background-image:linear-gradient(90deg,rgba(14,10,24,.92) 0%,rgba(14,10,24,.55) 55%,rgba(14,10,24,.15)),url(${ASSET+"bg_xmas_lights.webp"})">
    <div class="xhbt"><small>クリスマスイベント</small><h2>シリチャイジムのサンタ</h2><span class="xhcd">${on&&!live?"一年中遊べます":on?(evTest()&&!(todayStr()>=XMAS_FEST.from)?"🎄 テストモード · ":(dl<=1?"🎄 最終日 · ":`🎄 残り${dl}日 · `))+"12月4日～1月4日":soon?"🎄 12月4日スタート":"今年のイベントは終了しました。来てくれてありがとうございました"}</span></div>
    <div class="xhfaces">${["fah","ploy","kati","mali","rin"].map(id=>`<img src="${ASSET}${id}_xmas_face.webp" alt="">`).join("")}</div></div>`;
  const track=tier>=XMAS_TIERS.length?`<div class="xhdone px">🎁 プレゼント配り：3段階すべて達成 ✓ · 最高得点 <b class="goldt num">${best.toLocaleString()}</b></div>`:`<div class="xhtrack"><div class="xhbar"><i style="width:${pct}%"></i>${XMAS_TIERS.map((T,i)=>`<span class="xhnode ${tier>i?"on":""}" style="left:${T.min/top*100}%"><b>${tier>i?"✓":i+1}</b></span>`).join("")}</div>
    <div class="xhsteps">${XMAS_TIERS.map((T,i)=>`<div class="${tier>i?"on":""}"><b>${T.n}</b><small>${T.min}+ · ${XH_REW[i]}</small></div>`).join("")}</div>
    <p class="meta">${best?`最高得点 <b class="goldt num">${best}</b>`:"まだ配っていない"}${nx?` · あと<b class="num">${Math.max(0,nx.min-best)}</b>点で「${nx.n}”`:" · 全段階達成！"}</p></div>`;
  const card=(img,title,desc,st,stc,btn)=>`<div class="xhact"><div class="xhimg" style="background-image:url(${ASSET}${img});${/^npc_/.test(img)?"background-position:center 12%":""}"></div><div class="xhbody"><b>${title}</b><small>${desc}</small><span class="xhst ${stc}">${st}</span>${btn}</div></div>`;
  const gOpen=xgangOpen(),gRun=L.grun&&!L.grun.done,med=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]}"></i>`).join("");
  const acts0=on?`<div class="xhacts">
    ${card("bg_xmas_school.webp","🎁 学校でプレゼントを配る","60秒のミニゲーム · 何度でも遊べる · 最高得点で報酬段階が決まる · 1日の最初の1回で幸せゲージ補充",xmasReady(G)?(L.runs?"準備OK":"ここから始めよう"):"何度でも遊べる","go",`<button class="btn primary" data-act="evxmas">${!L.runs?"ドイホーム村の学校へ行く":"もう一度配りに行く"}</button>`)}
    ${card("bg_xmas_gate.webp","🎅 ニセサンタ包囲作戦","ターペー門で9連戦 · ブロンズ、シルバー、ゴールドのメダルを集めよう",!L.runs?"先に一度プレゼントを配ろう":!gOpen?`🔒 ${xgNeed()}`:gRun?`挑戦中 ${L.grun.k+1}/9`:`最高 ${L.gbest||0}`,!L.runs||!gOpen?"lock":gRun?"go":"",`<div class="xmeds">${med}</div><button class="btn red" data-act="xgopen" ${xgangReady(G)?"":"disabled"}>${gRun?"続きから":"包囲する"}</button>`)}
   </div>${xpGaugeHTML(L)}`:"";
  const own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length,all=xmasPool(G).length;
  const acts=on?xpGaugeHTML(L):"";
  const links0=`<div class="xhlinks">${on?`<button class="btn gold" data-act="gopen" data-v="xmas">🎄 クリスマスガチャ${(G.xmasFree||0)>0?` · <b>無料 ${G.xmasFree}</b>`:""}</button>`:""}<button class="btn" data-act="album">🃏 クリスマスカード ${own}/${all}</button>${L.tier>=1&&on?`<button class="btn${xmasWalkers(G).some(id=>!L.walk[id])?" gold xglow":""}" data-act="xmaswalkopen">🌃 街のイルミネーションを見に行く</button>`:""}</div>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">エンディング · ${t.n}</button>`).join("");
  const reps=L.intro?`<details class="xhmore"><summary>場面をもう一度見る</summary><div class="evrep"><button class="btn sm" data-act="xmasintro">オープニング</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">24日の夜のパーティー</button>`:""}${L.fin?`<button class="btn sm gold" data-act="xfinale">${xfinLb2()}</button>`:""}</div></details>`:"";
  const letter=m.gone?"":`<details class="xhmore" ${L.runs?"":"open"}><summary>手紙：${esc(m.from)}</summary><div class="letter px"><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></details>`;
  return `<button class="btn sm ghost mback" data-act="mail">◂ 郵便受け</button><div class="xhub">${ban}${track}${acts}${xmasTodayHTML(L,on)}<div class="xhlinks"><button class="btn" data-act="album">🃏 クリスマスカード ${own}/${all}</button></div>${letter}${reps}${m.gone?"":`<div class="mdelrow">${mailDelRow(m)}</div>`}</div>`;}

/* ---------- v1.91.326 (Man: "a harder mode people can keep replaying, best scores, rare decor as the prize — only from this quest") ----------
   Opens once the gift game reaches its top step. Six boxes from the first kid, word cards only, kids wait about half as long,
   combo counts up to ×20, a wrong box costs 15. Prizes: the starlight decor set (taken off the shop — only earned here).
   Best five scores are kept on this device. */
const XH_DEC=[[1200,"bags","xstar"],[1700,"track","xstar"],[2200,"gate","xstar"],[2600,"ring","xstar"],[3000,"vehicle","xstar"],[3400,"tree","xbells"]];
const xhOn=G=>{const L=xmasOf(G);return !!L&&(L.tier||0)>=3&&xmasPlay();};
const xhGot=G=>XH_DEC.filter(([n,s,k])=>decorOwned(G,s,k)).length;
const xhName=([n,s,k])=>CAMP_DECOR[s].items[k].name;
function xhIntroHTML(){const L=xmasOf(G),hs=L.hs||[];
  return `<div class="xmg-card px xmg-hard"><h2>🔥 プレゼント配り ハードモード</h2><p>子どもたちはもっとせっかち。カードは最初の子から文字だけ。箱はずっと6つ</p>
   <ul class="xmg-rules"><li>コンボは最大×20 · 間違えると-15点</li><li>60秒 · 何度でも遊べる</li></ul>
   <div class="xmg-tiers">${XH_DEC.map(d=>{const got=decorOwned(G,d[1],d[2]);return `<div class="${got?"got":""}"><b>${d[0].toLocaleString()}+</b><span>${got?"獲得済み ✓ · ":"🏮 "}${esc(xhName(d))}</span></div>`;}).join("")}</div>
   ${hs.length?`<div class="xmg-hs"><b>この端末の最高得点</b>${hs.map((h,i)=>`<div><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.d.slice(8)}/${h.d.slice(5,7)}</small></div>`).join("")}</div>`:""}
   <button class="btn primary big" data-xg="go">スタート！ ▸</button></div>`;}
function xhGain(sc){return XH_DEC.filter(([n,s,k])=>sc>=n&&!decorOwned(G,s,k));}
function xhOverHTML(S){const L=xmasOf(G),hs=(L.hs||[]).concat([{s:S.score,d:todayStr(),now:1}]).sort((a,b)=>b.s-a.s).slice(0,5),rank=hs.findIndex(h=>h.now)+1,g=xhGain(S.score),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k)&&S.score<n);
  return `<div class="xmg-card px xmg-hard"><h2>${rank===1&&S.score>0?"🏆 新記録！":"🔥 ハードモード"}</h2><p class="xmg-big num">${S.score.toLocaleString()}</p>
   <p class="meta">正しく配れた：${S.served}人 · 最高コンボ ${S.best} · すねた子：${S.miss}人${rank?` · 順位 ${rank}（この端末）`:""}</p>
   <div class="xmg-rew"><b>獲得</b>${g.length?g.map(d=>`<div>🏮 ${esc(xhName(d))} <small class="meta">（ジムの飾り）</small></div>`).join(""):`<div class="meta">—</div>`}
    ${nx?`<small>あと${(nx[0]-S.score).toLocaleString()}点 → ${esc(xhName(nx))}</small>`:xhGot(G)+g.length>=XH_DEC.length?`<small>星明かりの飾りは全部そろった！</small>`:""}</div>
   <div class="xmg-hs"><b>この端末の最高得点</b>${hs.map((h,i)=>`<div class="${h.now?"now":""}"><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.now?"今回":h.d.slice(8)+"/"+h.d.slice(5,7)}</small></div>`).join("")}</div>
   <button class="btn primary big" data-xg="end">次へ ▸</button></div>`;}
function xmasHard(){if(!xhOn(G))return;UI.modal=null;render();XG.start(S=>xmasHardResult(S),{hard:1});}
function xmasHardResult(S){const L=xmasOf(G);if(!L)return;L.hruns=(L.hruns||0)+1;L.hb=Math.max(L.hb||0,S.score);
  L.hs=(L.hs||[]).concat([{s:S.score,d:todayStr()}]).sort((a,b)=>b.s-a.s).slice(0,5);
  const g=xhGain(S.score);G.decorUnlocks=G.decorUnlocks||{};for(const [n,slot,key] of g){G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);}
  save();if(g.length){AU.sfx("gift");toast(`🏮 ジムの飾りを獲得：${g.map(xhName).join(" · ")} · ジム管理 › 飾りつけ で使える`);}xopenHub();}
Object.assign(ACT,{xhard:()=>xmasHard(),xtumletter:()=>{const m=(G.mail||[]).find(x=>x.ev==="xtum"&&!x.done&&!x.expired);if(m){UI.modal={type:"letter",id:m.id};render();}}});

/* ---------- v1.91.326 (Man: "I don't know what to press") — the hub becomes one list of what can be done today:
   one button per thing, a dot on what is still waiting, finished things dimmed with when they come back, the gift-step track
   folds to one line once all three steps are done ---------- */
function xmasTomorrow(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),h=Math.ceil((m-n)/36e5);return h<=1?"1時間以内にまた遊べる":`また明日遊べる（あと${h}時間）`;}
function xmasTodayHTML(L,on){if(!on)return "";const td=todayStr(),rows=[];
  const row=(o)=>rows.push(o);
  /* gifts */
  {const T=XMAS_TIERS[L.tier||0],ready=xmasReady(G);
   row({ic:"🎁",t:"学校でプレゼント配り",s:!L.runs?"ここからイベントスタート":ready?"1日の最初の1回で幸せゲージ補充"+(T?`・あと ${Math.max(0,T.min-(L.best||0))}・次は「${T.n}”`:""):T?`あと${Math.max(0,T.min-(L.best||0))}点で「${T.n}」 · 何度でも遊べる`:"今日は補充済み · "+xmasTomorrow(),
     todo:!L.runs||ready||!!T,btn:`<button class="btn primary" data-act="evxmas">${!L.runs?"学校へ行く":"配りに行く"}</button>`,cool:!ready&&!T&&L.runs});}
  if(!L.runs)return xmasRowsHTML(rows);
  if((L.pts||0)>=XP_MAX&&!L.fin)row({ic:"🎄",t:"クリスマスの夜",s:xfinDue(G)?"幸せゲージが満タン · みんながマネージャーにプレゼントを用意してくれた（クリスマスのおもしろ衣装も）":"幸せゲージが満タン · みんながマネージャーのために何か準備中…12月16日にまた来てね",todo:xfinDue(G),cool:!xfinDue(G),btn:xfinDue(G)?`<button class="btn gold" data-act="xfinale">${xfinLb()}</button>`:""});
  /* hard mode */
  if(xhOn(G)){const g=xhGot(G),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k));
   row({ic:"🔥",t:"プレゼント配り・ハードモード",s:`最高 ${(L.hb||0).toLocaleString()} · 星明かりの飾り ${g}/${XH_DEC.length}${nx?` · 次は ${nx[0].toLocaleString()}+`:" · コンプリート！"}`,todo:!!nx&&!L.hruns,btn:`<button class="btn" data-act="xhard">ハードモードに挑戦</button>`,isNew:!L.hruns});}
  /* round-up */
  {const open=xgangOpen(),run=L.grun&&!L.grun.done,meds=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]} ${T[2]}+"></i><small>${T[2]}</small>`).join(""),allMed=XG_TIERS.every(T=>(L.gtiers||{})[T[0]]),today=L.gday===td||L.gpd===td;
   row({ic:"🎅",t:"ニセサンタ包囲作戦",s:!open?`🔒 ${xgNeed()}`:run?`挑戦中 第${L.grun.k+1}/9`:`<span class="xmeds">${meds}</span>`+(L.gbest?` · 自己ベスト ${L.gbest}`:" · 9連戦でスコアを集めてメダルをもらう"),
     todo:open&&(run||!allMed||!today),isNew:open&&!L.gruns,lock:!open,btn:open?`<button class="btn red" data-act="xgopen">${run?"続きから":"包囲に行く"}</button>`:"",cool:open&&allMed&&today});}
  /* reindeer */
  /* v1.91.326 (Man: "how does catching the reindeer work? it should come by letter, like Loy Krathong") — the row only opens Aunt Taew's letter */
  if(xmasOn()){const mt=(G.mail||[]).find(m=>m.ev==="xtum"&&!m.done&&!m.expired),r=!!mt&&xtumReady(G);
   row({ic:"🦌",t:`捕まえる：${xthief(L).name.split(" ")[0]}ニセトナカイ`,s:r?"テーウおばさんから手紙が届いた · 2ラウンドの短い試合。お金、✦、幸せポイントがもらえる":"ニセトナカイはテーウおばさんの手紙で2日ごとに現れる · 次の手紙を待とう",todo:r,cool:!r,btn:r?`<button class="btn" data-act="xtumletter">手紙を開ける</button>`:""});}
  /* walk */
  if((L.tier||0)>=1){const W=xmasWalkers(G),wait=L.dress?W.filter(id=>!L.walk[id]):W.filter(id=>!xmasDressed(id)&&(L.wd||{})[id]!==td);
   row({ic:"🌃",t:"街のイルミネーションを見に行く",s:wait.length?`まだ歩いていない子：${wait.map(id=>esc(G.F[id].name)).join(" · ")}${L.dress?"":" · 3日歩くとその子の衣装"}`:L.dress?"全員と歩いた · 何度でも歩ける":"今日はもう全員と歩いた · "+xmasTomorrow(),todo:wait.length>0,cool:!wait.length,btn:`<button class="btn" data-act="xmaswalkopen">散歩に誘う</button>`});}
  /* machine */
  if(!xmasOn()){if((G.xmasFree||0)>0)row({ic:"🎰",t:"無料クリスマスカード",s:`残り ${G.xmasFree}枚`,todo:true,btn:`<button class="btn" data-act="oevcard">カードを開く</button>`});}
  else{const fr=G.xmasFree||0;row({ic:"🎰",t:"クリスマスガチャ",s:fr?`無料 ${fr}回`:`星のかけら ✦${XG_COST}で1回 · 所持 ✦${G.dust||0}`,todo:fr>0,btn:`<button class="btn" data-act="gopen" data-v="xmas">ガチャへ</button>`});}
  return xmasRowsHTML(rows);}
function xmasRowsHTML(rows){const A=rows.filter(r=>r.todo),B=rows.filter(r=>!r.todo);let first=true;
  const one=r=>{const b=r.todo&&first&&r.btn?r.btn.replace(/class="btn( [a-z]+)?"/,'class="btn primary"'):r.btn;if(r.todo&&r.btn)first=false;
    return `<div class="xtd ${r.todo?"todo":"done"} ${r.lock?"lock":""}">${r.todo?"<i class=\"tdot2\" aria-label=\"まだやっていない\"></i>":""}<span class="xtd-ic">${r.ic}</span><span class="xtd-b"><b>${r.t}${r.isNew?" <em class=\"xnew\">新！</em>":""}</b><small>${r.s}</small></span>${b||""}</div>`;};
  return `<div class="px xtoday"><h3>🎄 今日できること</h3>${A.map(one).join("")}${B.length?`<div class="xtd-sep">済み / 明日まで待つ</div>${B.map(one).join("")}`:""}</div>`;}

/* ---------- v1.91.326 (Man: "when the joy gauge is full, a special ending — a recap of the camp, and each girl gives the player a present her own way") ----------
   Plays on the night of the 25th (right away if the gauge fills later). Gifts come from whoever walks with you in the event (met girls),
   Nang Tani leaves bananas once she has woken. Reward: the holly frangipani tree (finale only) and closeness +3 with each giver. */
const xfinDay=()=>xmasYr()+"-12-16"; /* v1.91.483 (Man, 15 Dec: "people may be busy on Christmas Day") — the finale opens on 16 Dec */
const xfinDue=G=>{const L=xmasOf(G);return !!L&&!L.fin&&(L.pts||0)>=XP_MAX&&xmasPlay()&&(todayStr()>=xfinDay()||evTest());};
const XFIN_GIFT={kati:[["happy","バンデージです。自分で縫いました。手首のところに、マネージャーの名前も刺繍してあります"],["flustered","…字がちょっと曲がってます。針が言うことを聞かなくて"]],
 mali:[["happy","ジンジャークッキーです～。朝五時から焼きました。マネージャーの形のがいちばん大きいんですよ"],["happy","ひとりで全部食べちゃだめですよ。クルー・デーンにも分けてくださいね～"]],
 rin:[["happy","一年分のジムの記録ノートです。全試合と、あなたの判断のすべて"],["flustered","最後のページにまとめを書きました…私の前で開かなくていいですからね"]],
 ploy:[["pout","（顔をそむけたまま箱を差し出して）…防寒用の手袋"],["flustered","チェンマイは寒いから。風邪をひかれたら、練習の予定を組む人がいなくなる。それだけよ"]],
 fah:[["happy","ファーのがいちばん大きい！人と同じ背のくまのぬいぐるみ！"],["happy","置き場所がないなら、マネージャーの部屋に置けばいいでしょ。ファーがしょっちゅう会いに行ってあげるから"]],
 prod_B:[["happy","グローブのキーホルダー。二つ買った"],["flustered","…もう一つは私が持ってる。それだけ。意味はない"]],
 pailin:[["happy","ペンです。計算したところ、あなたは月に平均二本ペンをなくします"],["flustered","これは首からかけられます…心配しているからではありません。効率の問題です"]]};
function xmasFinale(G){const L=xmasOf(G),W=xmasWalkers(G),med=XG_TIERS.slice().reverse().filter(T=>(L.gtiers||{})[T[0]]).map(T=>T[1]),walk=W.filter(id=>L.walk[id]).length,own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length;
  const recap=[`🎁 学校でプレゼント配り ${L.runs||0}回 · 最高得点 ${(L.best||0).toLocaleString()}`,...(L.hb?[`🔥 ハードモード最高 ${L.hb.toLocaleString()}`]:[]),
    ...(L.gruns?[`🎅 ニセサンタ包囲作戦 ${L.gruns}晩${med.length?` · メダル${med.join(" ")}`:""}`]:[]),...(L.tumC?[`🦌 捕まえたニセトナカイ ${L.tumC}回`]:[]),...(walk?[`🌃 一緒にイルミネーション散歩 ${walk}人`]:[]),...(own?[`🃏 クリスマスカード ${own}枚`]:[])]; /* v1.91.483 (Man: "make it fun"): only what you did — no "0 times" lines */
  const S=[XN("ジムのクリスマスの夜。飾りの明かりがゆっくりまたたく中、クルー・デーンがみんなを広場のテーブルに集めた","camp_night"),
   XC("今年はジム中でまる一か月サンタをやったな。ワシが全部書いておいた。聞けよ"),{n:"nar",t:recap.join("\n")},
   XC("…金にならねえことで、こんなにくたくたになるジムは見たことがねえ。でもな、やった甲斐はあったと思うぞ"),
   XN("すると女の子たちが、テーブルの下に隠していた箱を、一人一つずつ取り出した")];
  for(const id of W){const g=XFIN_GIFT[id];if(!g)continue;for(const [f,t] of g)S.push({n:id,f,l:"xmas",t});S.push(...(XFIN_TEASE[id]||[]).filter(x=>W.includes(x.n)).map(x=>({...x,l:"xmas"})));}
  if(G.gh&&G.gh.on){S.push(XN("バナナの木立を冷たい風が吹き抜けた。テーブルの端に、バナナがまるごと一房置いてある。誰が持ってきたのか、誰も見ていなかった"));
    if(G.gh.shrine)S.push(XNPC("ナーン・ターニー","わらわのは、包まなくてよいね…そなたたちも、その何とかいう日、おめでとう","tani_xmas"));}
  S.push(...xfunReveal(G,W));
  S.push(XC("それからワシのは…（服の中から古いサンタ帽を出して）後ろにジムの名前を縫いつけておいた。来年はワシの代わりにお前がかぶれ"),
   {choice:[{t:"みんなありがとう。来年もまた一緒にサンタをやろう",then:[XL(W.includes("fah")?"fah":W[0]||"kati","happy","約束だからね！破った人はクルー・デーンのひげをつけるのよ！")]},
    {t:"（プレゼントをぎゅっと抱きしめて）…言葉が出てこない",then:[XL(W.includes("mali")?"mali":W[0]||"kati","happy","言わなくてもいいですよ～。マネージャーの顔に全部書いてあります")]},
    {t:"待って、誰にもプレゼントを用意してない！",nk:1,then:[XL(W.includes("kati")?"kati":W[0]||"kati","happy","いいんです…今年はもう、マネージャーからたくさんもらいましたから")]}]},
   ...xfinPhoto(G,W),...xfinMoment(G,W),
   XN("みんなで飾ったプルメリア・ホーリーの木は、その夜からジムの広場の真ん中に置かれた"),
   XN(`🎄 ジムの飾りを獲得「${CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]].name}」 · プレゼントをくれた全員との親密度 +3`));
  return S;}

/* ---------- v1.91.483 (Man, 15 Dec): "ชุดตลกคริสต์มาส" — Codex's comedy costumes (tree, snowman, reindeer, gift box, gingerbread, giant bell, penguin),
   to celebrate the friendship route and as a gentler alternative to the Santa dresses. A gift in the Christmas finale (gauge full) — the finale opens on 16 Dec;
   a letter from Kru Daeng tells every save about it, with a preview of the costumes. Worn from the "ชุด" button like the Santa outfit; portraits as the "ชุดตลก" look. */
const xfinLb=()=>"エンディングを見る",xfinLb2=()=>"クリスマスの夜";
const XFUN_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin"];
const xfunHave=G=>{try{const L=xmasOf(G);return !!(L&&L.fun);}catch(e){return false;}};
const xfunArt=id=>id==="prod_B"?"npc_baiyok_xfun":XFUN_IDS.includes(id)?id+"_xfun":null;
const xfunOk=(G,id)=>!!G&&xfunHave(G)&&XFUN_IDS.includes(id)&&!!G.F[id]&&(id!=="prod_B"||xmasBy(G))&&(id!=="pailin"||xmasPl(G));
const XFUN_LINE={kati:"クリスマスツリーです！…頭の星がちょっと小さいですけど、バランスは取れますよ。ほら、片足でも立てます",
 mali:"雪だるまはマリです～。半歩ずつしか歩けません。誰か手を引いてください",
 rin:"…トナカイの衣装です。マリが選びました。同意はしていません。でもデータによると広場の全員が笑っているので、着ることにしました",
 ploy:"プレゼントの箱。開けるの禁止、振るのも禁止…写真も禁止。ファー、スマホを下ろして",
 fah:"ジンジャークッキー！かじってもいいわよ…冗談！ほんとにかじったら殴るからね！",
 prod_B:"ペンギン。こう歩くものだと聞いた。三日練習した",
 pailin:"鐘です。一歩で三回鳴ります。数えました…プロイ、笑わないで"};
function xfunReveal(G,W){const ids=XFUN_IDS.filter(id=>W.includes(id)&&G.F[id]);if(!ids.length)return [];const has=id=>ids.includes(id),lk=xfunHave(G)||true;
  const Y=(n,f,t)=>({n,f,l:"xfun",relook:true,t});const out=[{fx:()=>{try{if(UI.scene)UI.scene.cast=[];}catch(e){}}},XC("待て、まだ終わりじゃねえ。こいつらを着替えに行かせた。今年はワシが注文して作らせたんだ"),
   XN("ジムの裏口が開いて、一人ずつ出てくる。チェンマイの誰も見たことがない衣装を着て")];
  if(has("kati"))out.push(Y("kati","happy",XFUN_LINE.kati));
  if(has("mali"))out.push(Y("mali","happy",XFUN_LINE.mali));
  if(has("kati")&&has("mali"))out.push(Y("mali","happy","カティ先輩、マリの手を引いてください～"),Y("kati","flustered","わたしも片足で立ってるんだよ！待って待って、わっ！"),XN("クリスマスツリーと雪だるまが、一緒に広場の真ん中を転がった。カティの頭の星が飛んで、カノムクロックの皿に落ちた"));
  if(has("rin"))out.push(Y("rin","pout",XFUN_LINE.rin));
  if(has("fah"))out.push(Y("fah","happy",XFUN_LINE.fah));
  if(has("rin")&&has("fah"))out.push(Y("fah","happy","リン、その角きれいね。服をかけるのに貸してよ"),Y("rin","pout","触らないでください。鈴がついています。鳴ったら、一晩中集中できなくなります"),XN("ファーが鈴をつついた。チリンチリン。リンは一言も言わず、ゆっくりと振り向いた。ファーは三歩下がった"));
  if(has("ploy"))out.push(Y("ploy","pout",XFUN_LINE.ploy));
  if(has("pailin"))out.push(Y("pailin","happy",XFUN_LINE.pailin));
  if(has("ploy")&&has("pailin"))out.push(XN("プレゼントの箱のプロイがくるりと回り、箱の角がパイリンの鐘に当たって、カーンと鳴った"),Y("pailin","happy","ちょうど三回です。最初にこっそり目を閉じた人、顔は覚えましたからね"),Y("ploy","flustered","…姉さん、数えないで"));
  if(has("prod_B"))out.push(Y("prod_B","happy",XFUN_LINE.prod_B),XN("バイヨックはよちよちとテーブルの周りを一周した。一歩ごとに、ずっと真顔のまま"+(has("fah")?" ファーは笑いすぎて椅子から落ちた":"")));
  out.push(XN("広場中が涙を流して笑った。近所の子どもたちが走ってきて柵にしがみつき、クルー・デーンはひげを震わせて笑っている"),
   XC("よし、いちばんおもしろいのは誰か、マネージャーが決めろ。勝ったやつに最後のカノムクロックをやる"));
  const pick=["mali","fah","prod_B","rin","kati","ploy","pailin"].filter(has).slice(0,3);
  out.push({choice:[...pick.map(id=>({t:XFUN_VOTE[id][0],fx:G2=>add(G2,id,"bond",2),then:[Y(id,"happy",XFUN_VOTE[id][1])]})),
   {t:"みんな同じくらいおもしろい。カノムクロックは一人一つずつ",then:[XN("全員からいっせいにブーイングが飛び、最後のカノムクロックの皿は五秒で空になった"),XC("お前は本当に、根っからのマネージャーだな。誰か一人を選んだことがねえ")]}]},
   XC("この衣装は一年中着せて遊んでいいぞ。練習で着ようが、試合で着ようが、ワシは何も言わん"),
   XN("🎁 全員の「クリスマスおもしろ衣装」を獲得 · キャラ画面の「衣装」ボタンで着替えられる"));
  return out;}
const XFUN_VOTE={kati:["転がったクリスマスツリー","わたしの勝ち！…待ってください、おもしろかったからですか？かわいかったからじゃなくて？"],
 mali:["半歩ずつ歩く雪だるま","やったー～、マリの勝ち！ごほうびは、先に着替えていいってことですよね？中がすっごく暑いんです"],
 rin:["世界一無表情なトナカイ","…この結果に異議を申し立てます。ただし、投票が公正だったことは認めます"],
 ploy:["開けてはいけないプレゼントの箱","…覚えておいて。来年は普通の服を着る"],
 fah:["かじったら殴るジンジャークッキー","ファーの勝ち！おもしろいのはファーに決まってるでしょ！…待って、それ褒めてる？"],
 prod_B:["テーブルを一周するペンギン","一位…生まれて初めて。写真の裏に書いておく"],
 pailin:["自分の音を数える鐘","計算を間違えました。プロイより三パーセントおもしろくないと思っていたのに"]};
/* small teases during the gifts (only when both are there) */
const XFIN_TEASE={rin:[{n:"mali",f:"happy",t:"最後のページには何て書いてあるんですか、リンさん"},{n:"rin",f:"flustered",t:"…白紙です。何も書いてありません"}],
 fah:[{n:"ploy",f:"pout",t:"ファーさん、あのくま、マネージャーのベッドより大きいですよ"},{n:"fah",f:"angry",t:"くまがベッドで寝て、マネージャーが床で寝ればいいの。簡単でしょ！"}]};
/* after the hat: the whole camp in one photo, still in costume */
function xfinPhoto(G,W){const has=id=>W.includes(id)&&G.F[id];const lead=has("mali")?"mali":has("kati")?"kati":W[0];if(!lead)return [];
  return [XN("解散する前に、"+G.F[lead].name+"がわらの山にスマホを立て、タイマーを十秒にした。みんなまだおもしろ衣装のままだ"),
   {n:lead,f:"happy",l:"xfun",relook:true,t:lead==="mali"?"みんな笑ってくださいね～。さん、に…":"みなさん笑ってください！さん、に…"},
   XN("フラッシュが光る"+(has("pailin")?"と同時に、パイリンの鐘が三回鳴った":"")+(has("prod_B")?" 目を閉じなかったのはバイヨックだけ":"")),
   ...(has("fah")?[{n:"fah",f:"angry",l:"xfun",relook:true,t:"誰よ、目をつぶったの！撮り直し！"},XC("もういい、ワシは疲れた。この写真がいちばんだ")]:[XC("この写真がいちばんだ。額に入れてジムに飾ろう")])];}
/* the last moment of the night goes to the one closest to you: your love, your team, or your truest friend */
const XFIN_LOVE={kati:"今年いちばんのプレゼントは、もうもらいました…あなたがここにいて、どこにも行かないことです",mali:"来年のクリスマスツリーには、大きな星を一つだけつけます。二人の星です～",
 rin:"今夜は何も書きませんでした…たまには自分で覚えておきたくて",ploy:"手がこんなに冷えてる。あげた手袋、使って…代わりに握っていてほしいなら、それでもいいけど",fah:"ファー、クリスマスなんて好きじゃない…でも今年は好き。理由はわかってるでしょ。言わせないでよ！"};
const XFIN_PACT={kati:"今年はもう、一緒にジムの明かりを消してくれる人がいます…約束、まだ有効ですからね。一緒に向こう岸まで",mali:"手首の花輪、もうしおれました？お正月に新しいのを作りますね。家族からの贈り物です～",
 rin:"私たちの取り決めはまだ有効です。いつも本当のことを言うこと…本当のことを言うと、今夜が今年いちばん楽しかったです",ploy:"明日も朝五時に一緒に走るわよ。クリスマスでも休みなし",
 fah:"一生の仲間！来年も一生の仲間だからね。勝手にいなくなるの禁止！",prod_B:"1番の写真は、まだかばんの中。今夜もう一枚撮った。2番",
 pailin:"今夜の時間を父の時計で計っていました。四時間十二分。無駄な時間は一分もありません"};
function xfinMoment(G,W){const lk=id=>xfunOk(G,id)||XFUN_IDS.includes(id)?"xfun":"xmas";
  const lov=typeof romFirst==="function"?romFirst(G):null;
  if(lov&&W.includes(lov)&&G.F[lov]){const f=G.F[lov];return [XN(`パーティーは真夜中に終わった。${f.name}はこちらの袖を引いて、二人でジムの裏へ抜け出した`,"xmas_lights"),
    XFIN_LOVE[lov]?{n:lov,f:"flustered",l:lk(lov),relook:true,t:XFIN_LOVE[lov]}:XN(`${f.name}は肩に頭をあずけた。二人とも何も言わない`),XN("ジムの明かりが遠くでまたたいている。邪魔をしないように気をつかっているみたいに")];}
  if(G.harem&&typeof hmList==="function"&&hmList(G).some(k=>W.includes(k))){const T=hmList(G).filter(k=>W.includes(k)&&G.F[k]);
    return [XN("パーティーは真夜中に終わった。マネージャーチームに引っぱられてジムの屋根に上がり、みんなで一枚の毛布にくっついて座った","xmas_lights"),
     ...T.slice(0,2).map((k,i)=>({n:k,f:i?"flustered":"happy",l:lk(k),relook:true,t:i?"毛布を全部取ったの誰よ！…もういいわ。来年もこうやって座ろうね":"寒いのに寂しくないクリスマスは、今年が初めて"}))];}
  const sw=W.filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&XFIN_PACT[k]).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(sw){const f=G.F[sw];return [XN(`みんな寝に帰った。残ったのは${f.name}だけ。広場のテーブルで、一緒にお皿を片づけている`),{n:sw,f:"happy",l:lk(sw),relook:true,t:XFIN_PACT[sw]},XN(`🤝 ${f.name}はオバルチンのカップで乾杯して、テーブルを戻すのを手伝ってくれた`)];}
  return [];}
/* the letter: every save, from the day the finale opens */
function xfunMail(G){if(!G||!G.flags||G.flags.xfunMail||todayStr()<xfinDay()||!xmasOn())return;G.flags.xfunMail=1;
  addMail(G,{kind:"event",ev:"xfun",from:"クルー・デーン",title:"クリスマスプレゼントがエンディングで待っている",
    body:"今年はジムのみんなにおもしろ衣装を注文して作らせた。クリスマスツリー、雪だるま、トナカイ、プレゼントの箱、ジンジャークッキー、鐘、ペンギン。練習でも試合でも着られるぞ。クリスマスの幸せゲージを満タンにして、ジムのクリスマスの夜を見に来い。プレゼントはそこにある · それと、ワシがこっそり撮ったおもしろ衣装パーティーの写真を、この手紙に入れておいた。カードにして全部のジムに無料でやる"});}
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xfunMail(G);}catch(e){console.error("xfun mail",e);}};}
/* v1.91.539 (Man, 24 Dec: "an invitation letter with a button"): Kru Daeng asks every story save, once, to send its camp card — quietly in the mailbox, live site only.
   The button opens the card with the send question ready. Settled once sent; the letter leaves by itself when sending closes. */
function xcardMail(G){if(!G||G.casual||G.trial||!G.flags||G.flags.xcardMail||G.flags.xshow||!xshowOn()||!((G.season||1)>1||G.week>=3))return;G.flags.xcardMail=1;
  addMail(G,{kind:"event",ev:"xcard",from:"クルー・デーン",title:"ジムを見せてくれ",
    body:"マネージャー、今年のクリスマスはみんなのジムが見たいんだ。飾りつけが途中でもかまわん、送ってくれ。見るのはスタッフだけで、どこにも投稿しない。1月5日に抽選で3つのジムを選び、クリスマスのベストジム賞をゲーム内で贈るぞ。"});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xcardMail(g||arguments[0]);}catch(e){console.error("xcard mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xcardMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xcard")return _a(m);const F=G.flags||{};
  if(F.xshow)return `<p class="meta center">カードは受け取ったぞ。結果は1月5日だ</p>`;if(!xshowOn())return `<p class="meta center">期限切れです</p>`;
  return `<button class="btn primary" data-act="xcardgo">${F.xcamp?"ジムカードを送る":"カードを送る · ✦130"}</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xcard"?"":_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&Date.now()>=XSHOW_END&&G.mail.some(m=>m.ev==="xcard"))G.mail=G.mail.filter(m=>m.ev!=="xcard");};}
{const _c=ACT.showcase;ACT.showcase=function(){ccOpt().ltr=0;return _c.apply(this,arguments);};}
ACT.xcardgo=()=>{ACT.showcase({});if(xshowOn()){const o=ccOpt();o.ask=o.ltr=1;render();}};
/* v1.91.552 (Man, 25 Dec: "a Merry Christmas letter in the game"): Kati writes just to say it — no errand, a small gift inside. Every story save gets one each Christmas (25–27 Dec, by the player's own calendar);
   it stays out of a new camp's first two weeks, signs only the people who really live here, and leaves by itself after the 27th. */
const xgrtOn=()=>{if(typeof liveEvOff==="function"&&liveEvOff())return false;const d=todayStr().slice(5);return d>="12-25"&&d<="12-27";};
function xgrtMail(G){if(!G||G.casual||G.trial||!G.flags||!xgrtOn()||!((G.season||1)>1||G.week>=3))return;const y=todayStr().slice(0,4),K=G.F&&G.F.kati;if(G.flags.xgrt===y||!K||K.camp!=="player")return;G.flags.xgrt=y;
  const who=["kati","mali","rin","ploy","fah","prod_B","pailin"].filter(id=>G.F[id]&&G.F[id].camp==="player").map(id=>G.F[id].name).concat("クルー・デーン").join(" · ");
  addMail(G,{kind:"event",ev:"xgrt",from:K.name,title:"メリークリスマス",
    body:"今日はお願いごとはありません。ただ、手紙を書きたくなったんです。\n\n今朝、ジムの前に靴下をつるしておいたら、夕方には洗っていないバンテージがぎゅうぎゅうに詰めこまれていました。犯人はまだ見つかっていません。\n\nいつもリングのそばにいてくれて、ありがとうございます。今夜はゆっくり休んで、明日からまた一緒に練習しましょう。"+"\n\n"+who});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xgrtMail(g||arguments[0]);}catch(e){console.error("xgrt mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xgrtMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xgrt")return _a(m);return m.done?`<p class="meta center">星のかけら ✦25を受け取りました</p>`:`<button class="btn primary" data-act="xgrtok" data-v="${m.id}">星のかけら ✦25を受け取る</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xgrt"?(m.done?"":"act"):_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&!xgrtOn()&&G.mail.some(m=>m.ev==="xgrt"))G.mail=G.mail.filter(m=>m.ev!=="xgrt");};}
ACT.xgrtok=d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!=="xgrt"||m.done)return;m.done=true;G.dust=(G.dust||0)+25;save();AU.sfx("level");render();};
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xfun")return xfunLetterHTML(m);}catch(e){console.error("xfun letter",e);}return _l(m);};}

/* v1.91.490 (Man, 15 Dec: "SR — give it free"): the comedy-outfit party card, art by Man (all seven in costume on the sofa) — free for every save through Kru Daeng's letter, never in a gacha box */
const XFUN_CARD="xfun_team",XF=(n,f,t)=>({n,f,l:"xfun",t});
CARDS[XFUN_CARD]={c:"kati",r:"SR",t:"おもしろ衣装パーティー",hint:"2026年のクリスマスプレゼント（クルー・デーンの手紙から）",bg:"dorm_room",need:()=>false,steps:[
  XNa("衣装の投票が終わった夜、誰もおもしろ衣装を脱ごうとしなかった。ジムの居間はそのままパーティー会場に。クルー・デーンは本棚の上にこっそりカメラを置いた"),
  XF("fah","happy","最後の骨つきチキンはファーの！ジンジャークッキーは食べる側なの、食べられる側じゃないから！"),
  XF("mali","happy","マリ、小さいジンジャークッキーをかじっちゃいました～。顔がファーさんにそっくりです"),
  XF("ploy","happy","…私を箱にしたのは誰。白状するまで腕を組んで座ってるから"),
  XF("rin","happy","（手で口を押さえながら笑って）…すみません、プロイ。笑わない計算だったんです。データが間違っていました"),
  XNa("ペンギン姿のバイヨックは、じゅうたんの真ん中で頬づえをついて寝そべっている。鐘姿のパイリンは炭酸のコップを高く掲げ、笑うたびに鐘が鳴る"),
  XF("kati","happy","みなさん、カメラを見てください！クルー・デーンが撮りますよ！"),
  {choice:[{t:"ココアのカップでみんなと乾杯する",fx:G=>["kati","mali","rin","ploy","fah"].forEach(id=>{if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",1);}),then:[XNa("カップがカチンと鳴り、パイリンの鐘も続いて鳴った。フラッシュが光った瞬間、プロイがうっかり笑った")]},
   {t:"むすっとしたプロイの写真をこっそりもう一枚撮る",fx:G=>{if(G.F.ploy)add(G,"ploy","bond",1);},then:[XF("ploy","happy","…その写真、母には送らないで…もう送ったの？じゃあいいわ。母は喜びそうだし")]}]},
  XNa("クルー・デーンはその写真を額に入れて、タイマーで撮った集合写真の隣に飾った。額の下には、曲がった字で「わしらの初めてのクリスマス」と書いてある")]};
Object.assign(CARD_ART,{[XFUN_CARD]:{f:"sr_xfun_team",at:6}});
function xfunCardGive(G){if(!G)return false;G.cards=G.cards||{};if(G.cards[XFUN_CARD])return false;G.cards[XFUN_CARD]={n:1,lv:1,wk:absWeek(G),seen:false};try{save();}catch(e){}return true;}
function xfunLetterHTML(m){m.read=true;const newCard=xfunCardGive(G);const L=xmasOf(G),got=xfunHave(G),full=!!L&&(L.pts||0)>=XP_MAX;
  const st=got?"✅ クリスマスのおもしろ衣装を獲得済み · キャラ画面の「衣装」ボタンで着替えられる":!L?"クリスマスイベントはまだ始めていない · 下のボタンで始めよう":full?"幸せゲージが満タン · クリスマスの夜の場面でプレゼントを受け取ろう":`クリスマスの幸せ ${L.pts||0} / ${XP_MAX} · 満タンにするとエンディングが見られる`;
  const mb="郵便受け",kx="クリスマス",alt="クリスマスのおもしろ衣装の見本：キャラの絵とドット絵";const btn=got?`<button class="btn" data-act="mail">◂ ${mb}</button>`:!xmasOn()?"":`<button class="btn primary" data-act="${full?"xfinale":"evxmasmail"}">${full?"エンディングを見てプレゼントをもらう":"クリスマスイベントへ"}</button>`;
  const fr="、",cardTxt=newCard?"SRカード「おもしろ衣装パーティー」がアルバムに入った。クルー・デーンからの無料プレゼント":"SRカード「おもしろ衣装パーティー」はもうアルバムにある",cardBtn="カードを見る";return `<button class="btn sm ghost mback" data-act="mail">◂ ${mb}</button><div class="letter px xfunl"><div class="lhead"><small>${fr}</small><b>${esc(m.from)}</b><small>${kx}</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>
   <div class="xfunprev"><img src="${ASSET}xfun_preview.webp" alt="${alt}" loading="lazy"></div>
   <p class="meta center">${cardTxt}</p><div class="center endbtns"><button class="btn sm gold" data-act="cardinfo" data-v="xfun_team">${cardBtn}</button></div>
   <p class="meta center">${st}</p><div class="center endbtns">${btn}</div></div><div class="mdelrow">${mailDelRow(m)}</div>`;}
Object.assign(ACT,{evxmasmail:()=>{UI.modal=null;xopenHub();}});
function xmasFinaleGo(){const L=xmasOf(G);if(!L)return;const first=!L.fin;
  if(!L.fun){L.fun=1;xmasNewLook(XFUN_IDS.filter(id=>xfunOk(G,id)));save();}
  if(first){L.fin=1;xfinQuiet(G);xUnlockDec(XFIN_DEC[0],XFIN_DEC[1]);for(const id of xmasWalkers(G))if(XFIN_GIFT[id]&&G.F[id])add(G,id,"bond",3);save();}
  UI.modal=null;playScene(xmasFinale(G),()=>{xopenHub();},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{xfinale:()=>xmasFinaleGo()});
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xmas"&&xmasOf(G))return xmasHubHTML(m);}catch(e){console.error("xmas hub",e);}return _l(m);};}

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas joy gauge, Tum/Tuy by letter, the manager's Santa hat, a Christmas camp-card theme ---------- */
const XP_TRACK=[{at:100,k:"dust",n:20,t:"星のかけら ✦ 20"},{at:250,k:"hat",t:"マネージャーのサンタ帽"},{at:450,k:"free",n:1,t:"クリスマスガチャ1回無料"},{at:700,k:"theme",t:"ジムカードのテーマ「クリスマス」"},{at:1000,k:"dust",n:80,t:"星のかけら ✦ 80"},{at:1300,k:"srpick",t:"クリスマスのSRカードを1枚選ぶ"}];
const XP_MAX=XP_TRACK[XP_TRACK.length-1].at;
const xmasRew=k=>{try{const L=xmasOf(G);return !!(L&&L.rew&&L.rew[k]);}catch(e){return false;}};
function xpAdd(G,n,why){const L=xmasOf(G);if(!L||!n)return;const was=L.pts||0;L.pts=was+n;L.rew=L.rew||{};const got=[];
  for(const T of XP_TRACK){if(was<T.at&&L.pts>=T.at&&!L.rew["t"+T.at]){L.rew["t"+T.at]=1;
    if(T.k==="dust")G.dust=(G.dust||0)+T.n;else if(T.k==="free")G.xmasFree=(G.xmasFree||0)+T.n;else if(T.k==="hat")L.rew.hat=1;else if(T.k==="theme")L.rew.theme=1;else if(T.k==="srpick")L.rew.srpick=(L.rew.srpick||0)+1;got.push(T.t);}}
  try{toast(`🎄 クリスマスの幸せ +${n}${why?` (${why})`:""}${got.length?` · 獲得 ${got.join(" · ")}`:""}`);}catch(e){}}
function xpGaugeHTML(L){const p=L.pts||0,pct=Math.min(100,p/XP_MAX*100),nx=XP_TRACK.find(T=>p<T.at),pick=(L.rew&&L.rew.srpick)||0;
  return `<div class="xhgauge"><div class="xhgh"><b>🎄 クリスマスの幸せ</b><span class="num">${p}${p<XP_MAX?` / ${XP_MAX}`:""}</span></div>
   <div class="xhbar xgbar"><i style="width:${pct}%"></i>${XP_TRACK.map(T=>`<button class="xhnode ${p>=T.at?"on":""}" style="left:${T.at/XP_MAX*100}%" data-act="xpnode" data-v="${T.at}" aria-label="${T.at}ポイント：${T.t}${p>=T.at?"（獲得済み）":""}"><b>${p>=T.at?"✓":"🎁"}</b></button>`).join("")}</div>
   <p class="meta">${nx?`あと<b class="num">${nx.at-p}</b>で ${nx.t}`:"全段階の報酬を獲得済み！"} · ${L.fin?"":"満タンで：クリスマスの夜の場面 + みんなからのプレゼント（クリスマスのおもしろ衣装） · "}${xmasOn()?"プレゼント配り、ニセサンタ包囲作戦、ニセトナカイ捕まえ（テーウおばさんの手紙）でポイントがたまる":"プレゼント配りとニセサンタ包囲作戦でポイントがたまる"}</p>
   ${pick?`<button class="btn gold" data-act="xsrpick">🎁 クリスマスのSRカードを選ぶ（${pick})</button>`:""}${G.flags&&G.flags.xbpick?`<button class="btn gold" data-act="xbpick">🏆 美しいジムの賞品カードを選ぶ</button>`:""}</div>`;}
/* the last step: the player picks one Christmas SR they do not own yet */
function xsrPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&CARDS[k].r==="SR"&&cardOpen(G,k)&&!(G.cards||{})[k]);
  return `<h2>🎁 クリスマスのSRカードを1枚選ぶ</h2><p class="meta">クリスマスの幸せゲージの最終報酬 · まだ持っていないカードだけ選べる</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xsrget" data-v="${k}" data-rarity="SR" style="--rc:${CARD_R.SR.c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>SR</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>クリスマスのSRカードは全部持っている。代わりに星のかけら ✦ 120を受け取ろう</p><div class="center endbtns"><button class="btn gold" data-act="xsrget" data-v="dust">星のかけらを受け取る</button></div>`}`;}
Object.assign(ACT,{
 xpnode:d=>{const T=XP_TRACK.find(x=>x.at===+d.v);if(T)toast(`🎁 ${T.at}ポイント：${T.t}${(xmasOf(G).pts||0)>=T.at?" · 獲得済み":""}`);},
 xsrpick:()=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;UI.modal={type:"xsrpick"};render();},
 xsrget:d=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;L.rew.srpick--;if(d.v==="dust"){G.dust=(G.dust||0)+120;save();UI.modal=null;render();toast("星のかけら ✦ +120");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v]){L.rew.srpick++;return;}G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`カードを獲得「${C.t}”`);}});
/* Tum and Tuy come by letter now, every other day while the event runs (after the first present run) */
const xdays=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);
function xtumMail(G){const L=xmasOf(G);if(!L||!xtumReady(G))return;if((G.mail||[]).some(m=>m.ev==="xtum"&&!m.done&&!m.expired))return;const t=todayStr();if(L.tmail&&xdays(L.tmail,t)<2)return;
  L.tmail=t;const T=xthief(L),tuy=T===XTUY;
  addMail(G,{kind:"event",ev:"xtum",from:"お寺の前のソムタム屋、テーウおばさん",title:tuy?"トナカイ姿のトゥイまで現れた！":"ニセトナカイがプレゼントを盗みに来た！",
    body:tuy?"マネージャーちゃん、トゥムは皿洗いする気になってくれたんだけどね、今度は弟のほうよ。赤い覆面のトゥイがトナカイの格好でジムのあたりに来てるの。お兄ちゃんより大きい袋を担いでね。女の子たちを捕まえに行かせておくれ。今日はジムの裏の柵のあたりをうろうろしてたよ":"マネージャーちゃん、灯籠の小銭をさらってたあの泥棒のトゥムがね、今年は赤鼻のトナカイの格好で、村の人のプレゼント袋を引きずってるの。ジムの裏のほうで鈴の音がしたわ。女の子たちを捕まえに行かせておくれ。取り返してくれたら、おばさんがムーガタをごちそうするよ"});}
/* v1.91.326 (Man: "a letter that reminds the player what is still waiting in the event and what it gives; the button goes to the overview") —
   at most one a real day, the old reminder is taken away when a new one comes, Tum keeps his own letter */
function xremList(G){const L=xmasOf(G),td=todayStr(),R=[];if(!L||!xmasOn()||!L.runs)return R;
  if(xmasReady(G))R.push("🎁 今日最初のプレゼント配り · 幸せゲージを補充");
  {const T=XMAS_TIERS[L.tier||0];if(T)R.push(`🎁 プレゼント配りの目標：${T.min}点 · 獲得 ✦${T.dust}${XT_REW[L.tier||0]?" · "+XT_REW[L.tier||0]:""}`);}
  if(xgangOpen()&&!(L.grun&&!L.grun.done)){const left=XG_TIERS.slice().reverse().filter(T=>!(L.gtiers||{})[T[0]]);if(left.length)R.push(`🎅 ニセサンタ包囲作戦 · ${left.map(T=>`メダル：${T[1]} ${T[2]}+ 獲得 ✦${T[3]}${T[4]?" ฿"+T[4].toLocaleString():""}`).join(" · ")}`);}
  else if(L.grun&&!L.grun.done)R.push(`🎅 ニセサンタ包囲作戦 · 途中の試合：第${L.grun.k+1}/9`);
  if((L.tier||0)>=1){const W=xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td);if(W.length)R.push(`🌃 一緒にイルミネーションを見る：${W.map(id=>G.F[id].name).join(" · ")}${L.dress?" · 親密度アップ + ✦":" · 3日歩くとその子のクリスマス衣装がもらえる"}`);}
  if(xhOn(G)){const nx=XH_DEC.find(([n,s2,k])=>!decorOwned(G,s2,k));if(nx)R.push(`🔥 プレゼント配り ハードモード ${nx[0].toLocaleString()}+ · ジムの飾りを獲得「${xhName(nx)}」（店では買えない）`);}
  if((G.xmasFree||0)>0)R.push(`🎰 クリスマスガチャ無料 ${G.xmasFree}回`);
  return R;}
/* v1.91.517 (Man): the finale has been seen = the event is done for this player. No more daily reminder from Kru Nuch, and the other Christmas letters arrive already read (still there to open and play) */
function xfinQuiet(G){const L=xmasOf(G);if(!L||!L.fin||!G.mail)return false;if(G.mail.some(m=>m.ev==="xrem"))G.mail=G.mail.filter(m=>m.ev!=="xrem");for(const m of G.mail)if(m.kind==="event"&&(m.ev==="xmas"||m.ev==="xtum"))m.read=true;return true;}
function xremMail(G){const L=xmasOf(G);if(!L||!xmasOn()||!L.runs||L.fin||L.noRem===xmasYr())return;const td=todayStr();if(L.remD===td)return;const R=xremList(G);L.remD=td;if(!R.length)return;
  G.mail=(G.mail||[]).filter(m=>m.ev!=="xrem");
  addMail(G,{kind:"event",ev:"xrem",from:"ヌット先生 · ドイホーム村の学校",title:"今日もクリスマスイベントが待っていますよ",body:"マネージャーさん、こんにちは。今日まだできることは"+R.length+"つあります\n\n"+R.map(x=>"• "+x).join("\n")+"\n\n子どもたちがシリチャイジムにお礼を言っています"});}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xrem")return `<button class="btn primary" data-act="xremgo">🎄 クリスマスイベントへ</button>`;return _a(m);};}
ACT.xremgo=()=>{const m=(G.mail||[]).find(x=>x.ev==="xrem");if(m){m.read=true;m.done=true;}xopenHub();};
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){console.error("xtum mail",e);}};}
{const _e=evSettle;evSettle=function(m){if(m&&!m.done&&m.kind==="event"&&m.ev==="xtum"&&!xtumReady(G))m.done=true;return _e(m);};}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xtum"){const L=xmasOf(G);return m.done||!L||!xtumReady(G)?`<p class="meta center">ニセトナカイを捕まえた · クリスマスの幸せがゲージに入った</p>`:`<button class="btn primary" data-act="xtumopen">🦌 追いかける：${xthief(L).name.split(" ")[0]}</button><p class="meta center">2ラウンド、けがなし · 勝つとクリスマスの幸せ +60（負け +20）</p>`;}return _a(m);};}
/* the manager's Santa hat (chibi) and the Christmas camp-card theme */

/* ---------- v1.91.29x (Man, 3 Dec 2026): the event announces itself — a one-time popup with the poster and the code, and a slim banner on the home screen ---------- */
const XMAS_CODE="XMASMOE69";
function xpopHTML(){const L=xmasOf(G),own=xmasPool(G).filter(k=>(G.cards||{})[k]).length;
  return `<div class="xpop"><img class="xpopimg" src="${ASSET+"xmas_pop.webp"}" alt="クリスマスイベントのポスター。サンタ衣装のシリチャイジムの5人">
   <h2>🎄 クリスマスイベント開催！</h2><p class="meta">シリチャイジムのサンタ · 12月4日～1月4日</p>
   <ul class="xpopl"><li>🎁 ドイホーム村の学校でプレゼント配り（何度でも遊べる）</li><li>🦌 ニセトナカイを捕まえろ · 🎅 ニセサンタ包囲作戦</li><li>🃏 クリスマスガチャのカード ${xmasPool(G).length}枚 · マネージャーのサンタ帽</li></ul>
   <div class="xpcode"><small>イベントコード</small><b>${XMAS_CODE}</b></div>
   <div class="xpbtns">${L?`<button class="btn primary" data-act="xpopgo">イベントページへ</button>`:`<button class="btn primary" data-act="xpopgo">コードを使ってイベント開始</button>`}<button class="btn gold" data-act="xpopbox">🎄 クリスマスガチャを見る</button></div>
   <button class="btn ghost sm" data-act="closeModal">あとで</button></div>`;}
/* v1.91.395 (journey test): the poster shows once per device, not once per save; the event stays in the mail and the event button */
const xpopSeen=()=>{try{localStorage.setItem("mtm_xpop_seen",String(xmasYr()));}catch(e){}};
const xpopDue=()=>{try{return !!(G&&xmasOn()&&!(G.flags&&G.flags.xpop)&&!(function(){try{const v=+localStorage.getItem("mtm_xpop_seen")||0;return v&&(v>1?v:2026)>=xmasYr();}catch(e){return null;}})()&&((G.flags&&G.flags.xpopN)||0)<3&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&UI.tab==="home"&&!newQuiet(G)&&obOpen("xpop"));}catch(e){return false;}};
/* Man (3 Dec 2026): light snow over the game while the event runs; off in scenes and fights, with reduced motion, or from Settings */
let xrDay="";
/* the v2.2 "what's new" card is the Christmas popup in the game (Rin posts the long version on Discord) */
{const _w=maybeWhatsNew;maybeWhatsNew=function(){try{const P=nextPatch();if(P&&P.id==="2.2"&&G){if(xmasOn())G.newsSeen="2.2";return;} /* before 4 Dec: keep it for later; from 4 Dec the Christmas popup takes its place */}catch(e){}return _w.apply(this,arguments);};}
function xsnowSync(){try{let el=document.getElementById("xsnow");const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on=!!G&&xmasOn()&&SETTINGS.snow!==false&&!rm;if(!on){if(el)el.remove();return;}if(el)return;
  el=document.createElement("div");el.id="xsnow";el.setAttribute("aria-hidden","true");let s="";
  for(let i=0;i<26;i++){const x=(i*37+11)%100,d=9+(i*7)%9,dl=-((i*13)%17),z=2+(i*5)%4,o=(.3+(i%4)*.12).toFixed(2);
    s+=`<i style="left:${x}%;width:${z}px;height:${z}px;opacity:${o};animation-duration:${d}s,${(d/3).toFixed(1)}s;animation-delay:${dl}s,${dl}s"></i>`;}
  el.innerHTML=s;document.body.appendChild(el);}catch(e){}}
{const _r=render;render=function(){if(xpopDue()){G.flags=G.flags||{};G.flags.xpopN=(G.flags.xpopN||0)+1; /* v1.91.325: counted as seen when it is closed or used — a tap elsewhere no longer loses it (at most 3 tries) */try{save();}catch(e){}UI.modal={type:"xpop"};}if(G&&xmasOn()){G.flags=G.flags||{};G.flags.xcc=1;const td=todayStr();if(xrDay!==td){xrDay=td;try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){}}} /* a game left open past midnight still gets the day's Tum letter */const r=_r.apply(this,arguments);xsnowSync();return r;};}
const xopenHub=()=>{G.flags=G.flags||{};if(!(xmasOf(G)&&xmasOf(G).old))G.flags.evAsk=1;if(!xmasOf(G))xmasRedeem();const m=(G.mail||[]).find(x=>x.ev==="xmas");if(m)UI.modal={type:"letter",id:m.id};else UI.modal={type:"xmhub"};render();save();};
Object.assign(ACT,{xpopgo:()=>{G.flags.xpop=1;xpopSeen();UI.modal=null;xopenHub();},xpopbox:()=>{G.flags.xpop=1;G.flags.evAsk=1;xpopSeen();UI.modal=null;if(!xmasOf(G))xmasRedeem();ACT.gopen({v:"xmas"});},xhome:()=>xopenHub(),xpopshow:()=>{UI.modal={type:"xpop"};render();}});
{const _cm=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="xpop"&&G){G.flags=G.flags||{};G.flags.xpop=1;xpopSeen();}return _cm.apply(this,arguments);};}
/* Man (3 Dec 2026): no home-screen event banner — the opening popup and the glowing letter are enough */

/* ---------- Man (3 Dec 2026): Discord camp-decorating contest (#แต่งค่ายคริสต์มาส) ----------
   Everyone who posts their camp gets XCAMP… by DM from Coach Daeng (✦130 — plain dust, because the codes arrive on 5 Jan after the Christmas box has closed).
   Coach Daeng draws 3 posters at the end: each gets a one-off XBEST… code by DM — gold frame + title on the camp card,
   and any Christmas card they pick. The bot writes only hashes of those codes to discord/xbest.json (public repo). */
const XC_SALT="siriCHAI-xmascamp";
function xcFnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function xcampCode(){return "XCAMP"+(xcFnv(XC_SALT+"|all").toString(36).toUpperCase()+"00000").slice(0,5);}
async function xbestOk(v){try{const r=await fetch("discord/xbest.json",{cache:"no-store"});if(!r.ok)return false;const j=await r.json();
  const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xbest|"+v));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  return Array.isArray(j.h)&&j.h.includes(h);}catch(e){return false;}}
function xcRedeem(v){if(!G)return false;G.flags=G.flags||{};
  if(v===xcampCode()){if(G.flags.xcamp){toast("このセーブではすでに使用済みのコードです");return true;}
    G.flags.xcamp=1;G.dust=(G.dust||0)+130;save();AU.sfx("level");toast("ジムを見せに来てくれてありがとう！星のかけら ✦ 130を獲得");return true;}
  if(/^XBEST[0-9A-Z]{6}$/.test(v)){if(G.flags.xbest){toast("このセーブでは、美しいジムの賞品を受け取り済み");return true;}
    xbestOk(v).then(ok=>{if(!ok){AU.sfx("miss");toast("このコードはまだ使えない。クルー・デーンから受け取ったばかりなら、5分ほど待ってからもう一度試そう");return;}
      G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 おめでとう！2026年クリスマスの美しいジム");});return true;}
  return false;}
{const _rc=redeemCode;redeemCode=function(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(v&&xcRedeem(v))return;return _rc.apply(this,arguments);};}
function xbPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&(CARDS[k].r==="SR"||CARDS[k].r==="SSR")&&!(G.cards||{})[k]).sort((a,b)=>(CARDS[b].r==="SSR")-(CARDS[a].r==="SSR"));
  return `<h2>🏆 2026年クリスマスの美しいジム</h2><p class="meta">ジムカードに金の枠と称号がついた · まだ持っていないクリスマスカードを1枚選ぼう</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xbget" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>${C.r}</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>クリスマスのSRとSSRカードは全部持っている。代わりに星のかけら ✦ 300を受け取ろう</p><div class="center endbtns"><button class="btn gold" data-act="xbget" data-v="dust">星のかけらを受け取る</button></div>`}`;}
/* v1.91.469 (Man, 15 Dec): players who sent their camp card from the game (privately) are in the same 5 Jan draw.
   Their prize arrives in the game: discord/xwin.json holds only SHA-256 hashes of the winning camps' ids (the repo is public). */
let xwinDone="";
async function xwinCheck(){if(typeof G==="undefined"||!G||!G.flags||!G.flags.xshow||G.flags.xbest||!G.hofId||xwinDone===G.hofId)return;if(Date.now()<Date.UTC(2027,0,4,17))return;xwinDone=G.hofId;
  try{const r=await fetch("discord/xwin.json",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xwin|"+G.hofId));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    if(!Array.isArray(j.h)||!j.h.includes(h)||G.flags.xbest)return;
    G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 おめでとう！クルー・デーンの抽選で、あなたのジムが2026年クリスマスの美しいジムに選ばれた");}catch(e){}}
setInterval(()=>{if(typeof UI!=="undefined"&&!UI.scene&&!UI.fight&&!UI.modal)xwinCheck();},20000);
Object.assign(ACT,{
 xbpick:()=>{if(G&&G.flags&&G.flags.xbpick){UI.modal={type:"xbpick"};render();}},
 xbget:d=>{if(!G.flags||!G.flags.xbpick)return;if(d.v==="dust"){G.flags.xbpick--;G.dust=(G.dust||0)+300;save();UI.modal=null;render();toast("星のかけら ✦ +300");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v])return;G.flags.xbpick--;G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`カードを獲得「${C.t}”`);}});

/* ---------- Man (3 Dec 2026): Christmas camp decor — the shop sells all of it during the event; one piece a week is free for playing the event ----------
   Man drew all 24 pieces (+ the 4 matching training yards and the event versions of the buildings); art:1 pieces show once their layer is in a/camp/. */
const XDEC={tree:{xfir:{name:"サンタのクリスマスツリー",r:"SR",price:38000,art:1},xbells:{name:"金の鐘のツリー",r:"SR",price:38000,art:1},xholly:{name:"プルメリア・ホーリー",r:"R",price:30000,art:1},xblossom:{name:"電飾の桜",r:"R",price:30000,art:1}},
 gate:{xsanta:{name:"サンタの門",r:"R",price:22000,art:1},xever:{name:"緑松と金の門",r:"R",price:22000,art:1},xcandy:{name:"キャンディの門",r:"R",price:22000,art:1},xstar:{name:"星明かりの門",r:"SR",price:32000,art:1}},
 ring:{xsanta:{name:"サンタのリング",r:"SR",price:42000,art:1},xever:{name:"緑松と金のリング",r:"SR",price:42000,art:1},xcandy:{name:"キャンディのリング",r:"SR",price:42000,art:1},xstar:{name:"星明かりのリング",r:"SR",price:52000,art:1}},
 vehicle:{xsanta:{name:"サンタの赤い車",r:"SR",price:48000,art:1},xever:{name:"緑松のミニバス",r:"SR",price:48000,art:1},xcandy:{name:"キャンディのバン",r:"SR",price:48000,art:1},xstar:{name:"星明かりのトゥクトゥク",r:"SR",price:48000,art:1}},
 track:{xsanta:{name:"サンタのランニングコース",r:"R",price:20000,art:1},xever:{name:"緑松のランニングコース",r:"R",price:20000,art:1},xcandy:{name:"キャンディのランニングコース",r:"R",price:20000,art:1},xstar:{name:"星明かりのランニングコース",r:"SR",price:28000,art:1}},
 bags:{xsanta:{name:"サンタのサンドバッグ",r:"R",price:12000,art:1},xever:{name:"緑松のサンドバッグ",r:"R",price:12000,art:1},xcandy:{name:"キャンディのサンドバッグ",r:"R",price:12000,art:1},xstar:{name:"星明かりのサンドバッグ",r:"R",price:16000,art:1}}};
for(const [slot,O] of Object.entries(XDEC))for(const [k,v] of Object.entries(O))CAMP_DECOR[slot].items[k]={...v,shop:1,xm:1};
/* v1.91.326 (Man: "is there enough camp decor in the event?") — the round-up medals and the joy-gauge finale give decor too; those pieces leave the shop */
const XG_MED_DEC={bronze:["bags","xever"],silver:["track","xever"],gold:["ring","xever"]},XFIN_DEC=["tree","xholly"];
for(const [m,[slot,key]] of Object.entries(XG_MED_DEC)){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`ニセサンタ包囲作戦 メダル：${{bronze:"銅",silver:"お金",gold:"金"}[m]}`;}
{const D=CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]];D.shop=0;D.xq="クリスマスの夜の場面（幸せゲージ満タン）";}
function xUnlockDec(slot,key){G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(G.decorUnlocks[slot].includes(key))return false;G.decorUnlocks[slot].push(key);return true;}
/* v1.91.326: the starlight set (and the golden bells tree) leave the shop — they come only from the hard gift mode (XH_DEC) */
for(const [n,slot,key] of XH_DEC){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`プレゼント配り ハードモード ${n.toLocaleString()}+ 点`;D.r="SR";}
/* colours count in the yearly camp beauty contest: santa red, evergreen green, candy cane white, starlight gold; the trees by what they look like */
{const TC={xsanta:"red",xever:"green",xcandy:"white",xstar:"gold",xfir:"green",xbells:"gold",xholly:"white",xblossom:"pink"};
 for(const [slot,O] of Object.entries(XDEC))for(const k of Object.keys(O))DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{[k]:TC[k]});}
/* a drawn piece shows once its layer for the painted camp is in a/camp/ (the build lists them in __MTM_CAMPART); a tree also needs its 8-frame sheet, leaf layer and CA_TREE entry */
const XDEC_PFX={tree:"tree_",gate:"gate_",ring:"ring_",vehicle:"car_",track:"track_",bags:"bag_"};
function xdecArt(slot,key){const L=(typeof window!=="undefined"&&window.__MTM_CAMPART)||[];if(!L.includes(XDEC_PFX[slot]+key+".webp"))return false;
  return slot!=="tree"||(L.includes("leaf_"+key+".webp")&&typeof CA_TREE!=="undefined"&&!!CA_TREE[key]);}
function decorOwned(G,slot,key){return !!(G&&G.decorUnlocks&&G.decorUnlocks[slot]&&G.decorUnlocks[slot].includes(key));}
function decorVis(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D)return false;
  if(D.art&&!xdecArt(slot,key))return false;
  if(D.xm&&!xmasOn()&&!decorOwned(G,slot,key))return false;return true;}
/* the free piece of each event week: drawn pieces first once they exist, the coded ones fill in */
const XDEC_FREE=[["bags","xsanta"],["track","xsanta"],["gate","xsanta"],["tree","xfir"],["ring","xsanta"],["vehicle","xsanta"],["bags","xcandy"],["gate","xcandy"]];
const xwk=()=>{const t=todayStr();return t<XMAS_FEST.from?0:Math.min(4,Math.floor(xdays(XMAS_FEST.from,t)/7));};
function xdecFree(G){return XDEC_FREE.filter(([s,k])=>decorVis(G,s,k)||decorOwned(G,s,k));}
function xdecClaimable(G){const L=xmasOf(G);if(!L||!xmasOn())return null;const weeks=(L.xw||[]).length,got=L.xdec||0,list=xdecFree(G);
  if(got>=weeks)return null;const nx=list.slice(got).find(([s,k])=>!decorOwned(G,s,k));return nx||null;}
{const _xa=xpAdd;xpAdd=function(G,n){const L=xmasOf(G);if(L&&n){L.xw=L.xw||[];const w=xwk();if(!L.xw.includes(w))L.xw.push(w);}return _xa.apply(this,arguments);};}
{const _xg=xpGaugeHTML;xpGaugeHTML=function(L){const h=_xg.apply(this,arguments);if(!xmasOn())return h;/* v1.91.580: the weekly free decor belongs to the real festival */const c=xdecClaimable(G),got=L.xdec||0;
  const box=c?`<div class="xdec"><span class="xdec-ic">🎁</span><span><b>今週のジムの飾り</b><small>${esc(CAMP_DECOR[c[0]].items[c[1]].name)} · 今週イベントを遊んだ人に無料</small></span><button class="btn sm gold" data-act="xdecget">受け取る</button></div>`
   :`<p class="meta xdec-line">🎄 ジムの飾りを毎週1つ無料${got?` · 受け取り済み ${got} 個`:""} · 次は来週</p>`;
  return h+box;};}
ACT.xdecget=()=>{const L=xmasOf(G),c=xdecClaimable(G);if(!L||!c)return;const [slot,key]=c;L.xdec=(L.xdec||0)+1;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];
  if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor=G.decor||{};G.decor[slot]=key;save();AU.sfx("gift");render();toast(`獲得「${CAMP_DECOR[slot].items[key].name}」 ジムに飾りつけた`);};

/* v1.91.340 (Man): Nang Tani's Christmas outfit — once per festival-time camp, leave her a present at the banana grove (or her shrine).
   Pick one of three; whichever it is, she turns up in the dream that night wearing the outfit, and wears it in dream fights during the festival. */
CAMP_ACTIONS.xm_tani_gift={get name(){return typeof G!=="undefined"&&G&&G.gh&&G.gh.shrine?"ナーン・ターニーの祠にクリスマスプレゼントを供える":"バナナの木立にクリスマスプレゼントを置く";},
  desc:"1回だけ · ナーン・ターニーへの贈り物を選ぶ · 彼女のクリスマス衣装を獲得",cost:500,
  get hidden(){try{return typeof G==="undefined"||!G||!xmasOn()||!G.gh||!G.gh.on||!!G.gh.xg;}catch(e){return true;}}};
function xtGiftScene(G){const S=G.gh,sh=!!S.shrine,give=(k,m)=>G2=>{S.xg=k;S.merit=Math.min(100,(S.merit||0)+m);S.mw=typeof gameWeek==="function"?gameWeek(G2):S.mw;};
  const dream={n:"nar",bg:"dream",t:"その夜、赤と緑の電飾が全部のバナナの木に巻かれている夢を見た"};
  return [XN(sh?"クリスマスの前の夜。小さなプレゼントの箱を持って、バナナの木立の横にあるナーン・ターニーの祠へ歩いていった。ジムの明かりは、道の半分までしか届かない":"クリスマスの前の夜。小さなプレゼントの箱を持って、ジムの裏のバナナの木立へ歩いていった。ジムの明かりは、道の半分までしか届かない","camp_night"),
    XNa("箱に何を入れよう"),
    {choice:[
      {t:"赤い紙で包んだココナッツ団子、緑のリボンつき",fx:give("khanom",3),then:[XNa("箱をバナナの根元に置くと、風もないのに葉がそっと揺れた"),dream,
        XTN("ふふ…きれいに包んだね。贈り物を開けるなんて、いつ以来だろう"),XTN("団子は少し甘すぎたけれど、全部いただいたよ。いくつ食べたかは聞かないでおくれ")]},
      {t:"金の星柄の三色の絹布",fx:give("silk",8),then:[XNa("いちばん大きなバナナの木に絹布を巻いた。星の柄が明かりを受けてきらきら光る"),dream,
        XTN("星の柄の絹布…ずいぶんきつく結んだね。わらわが逃げるとでも思うたかえ"),XTN("…これで木立でいちばんの美人だよ。ほかの木がみんな妬いておる。ふふ、ふふ")]},
      {t:"小さなサンタ帽",fx:give("hat",3),then:[XNa("サンタ帽をバナナの葉の根元に置くと、白いふわふわが風に揺れた。もう一度振り返った時には、帽子は消えていた"),dream,
        XTN("誰が置いていった帽子やら。ちょっとかぶってみただけだよ"),XTN("…そんなに見ないでおくれ！照れてなどおらぬよ！")]}]},
    XTN("この服、街の子たちがみんな着ていたから、わらわも着てみたの。気に入ったわけではないよ！着てみただけ"),
    XTN("いつかの夜、夢の中でそなたの選手と戦う時は、この服で来よう。贈り物のお返しだと思っておくれ"),
    {inject:G2=>[XNa(`🎄 ナーン・ターニーのクリスマス衣装を獲得 · 期間中、夢の試合でこの衣装を着る · ジムの功徳 +${G2.gh.xg==="silk"?8:3}`)]}];}
{const _c=ACT.campact;ACT.campact=function(d){if(d&&d.v==="xm_tani_gift"){UI.cfxIds=null;const note=doCampAction(G,d.v);if(note==null)return;UI.modal=null;save();
    playScene(xtGiftScene(G),()=>{save();render();},{bg:"camp_night",look:"casual"});render();return;}return _c.apply(this,arguments);};}
