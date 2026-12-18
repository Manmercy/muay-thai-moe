/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
const FEAT_NAME={gift:"プレゼント",staff:"チーム",fac:"強化：",dgift:"毎日のプレゼントボックス",cards:"ガード",merch:"グッズ",decor:"飾りつけ",hall:"トロフィー"};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;const w=FEAT_WK[k];if(w==null)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean))return true; /* v1.91.488: …or with the first achievement badge */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?"<i class=\"ftnew\">NEW</i>":"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","一週間ずっと子どもたちはハードな練習だった。ちょっとしたものでも、気持ちは明るくなるぞ"],["coach","キャラクター画面に「プレゼント」ボタンができた。1人につき週1回渡せる。好きなものを渡すと、普通のものより親密度がぐんと上がる"]],
 staff:[["coach","ジムの名前が知られてきた。このあたりの子どもたちがムエタイを習いたいと聞きに来ているぞ"],["coach","ジム管理画面に「チーム」タブができた。練習生を見たり、トレーナーを雇ったりできる。「アップグレード」タブではジムを1つずつ直せる。一度に全部やらなくていい"]],
 dgift:[["coach","今週から右上にプレゼントボックスが出る。1日1回受け取れる"],["coach","お金の日もあれば、アイテムの日もある。ゲームを開いたら、まず受け取っておけ"]],
 cards:[["coach","ワシはジムの大事な瞬間を写真に残すのが好きでな。それが今ではカードになった"],["coach","カードは選手に装備できて、練習の効果が上がる。それぞれの練習カードと、キャラクター画面のカードアルバムで見られる"]],
 merch:[["coach","地区の連中がシリチャイジムのTシャツはないかと聞いてくるようになったぞ、知ってたか"],["coach","ジム管理画面の「グッズ」タブで、副収入になる品物を作れる。まずは小さいものから試してみろ"]],
 decor:[["coach","じいさんのジムは少しボロいな。もう少し居心地よくしてみるか"],["coach","「デコレーション」タブで木、リング、ランニングコースを変えられる。ジムがきれいになれば、習いたい人も増える"]],
 hall:[["coach","トロフィーと賞状は全部、ワシがトロフィールームに飾っておいた"],["coach","ジム管理画面の「トロフィー」タブで、もらったものと、まだ足りない賞状を見られる"]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;}},{n:"nar",t:`クルー・デーンが古いノートを持ってやって来た · 新しく開いた：${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"うちのジムにも選手が2人になったな。一緒にスパーリングさせろ。一人でサンドバッグを蹴っても、サンドバッグは返してこんからな"},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"練習画面に「スパー相手」ボタンがある。2人の顔をタップしてペアにしろ。得意なことを教え合って早く伸びる。同じペアで長く続けると息が合ってくる"},
   {n:"coach",t:"自分で組むのが面倒なら「自動でペアを組む」を押せ。ワシが組んでやる"}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}
