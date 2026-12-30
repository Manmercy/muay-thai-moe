// ================= MUAY THAI MOE — game guide (สารานุกรมเกม) =================
/* v1.91.201 (Man): players asked which style beats which, then Man asked for a whole in-game guide.
   Opened from Settings (pixel book) and from little "?" links next to what a chapter explains.
   A chapter is {id, t (title), ic (emoji), on (optional: shown only when true), h (returns HTML)}. */
const BOOK_PX=pxIcon([".kkkkk....kkkkk.","kwwwwwkkkkwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kwllllwkkwllllwk","kwwwwwwkkwwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kkkkkkkrrkkkkkkk",".bbbbbbrrbbbbbb.","........r......."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#e8b84a",r:"#c8283c"}).replace('class="pxi"','class="pxi bookpx"');
const STY_ORDER=["power","footwork","pressure","inside","counter"];
const STY_WHY={
  power:{w:{footwork:"下がって逃げても、まともに入る一発からは逃げきれない",pressure:"自分から前に出て重い拳にぶつかる"},l:{inside:"密着されてパンチを振り切れない",counter:"大振りした隙にカウンターをもらう"}},
  footwork:{w:{pressure:"いくら追っても追いつけず、スタミナの無駄",inside:"距離を保って、密着させない"},l:{power:"回り込んでも重い一発をもらえばおしまい",counter:"出入りを繰り返すせいでカウンターのタイミングにはまる"}},
  pressure:{w:{inside:"首相撲に入る前に押し込まれて崩される",counter:"プレッシャーでカウンターを待つ間を与えない"},l:{power:"攻め込んだ先で重い拳が待っている",footwork:"足の速い相手を追いかけてスタミナ切れ"}},
  inside:{w:{counter:"密着してカウンターの距離を消す",power:"懐に入って大振りをさせない"},l:{pressure:"組む前に押し返される",footwork:"密着まで距離を詰められない"}},
  counter:{w:{power:"大振りを待って、空いた隙にカウンター",footwork:"出入りのリズムを読んで、ぴったりカウンター"},l:{pressure:"プレッシャーをかけられて待つ間がない",inside:"密着されてカウンターの距離がない"}}};
const styChip=(a,b)=>{const e=styleEdge(a,b);return e>0?"<i class=\"stye up\">有利</i>":e<0?"<i class=\"stye dn\">不利</i>":"<i class=\"stye eq\">互角</i>";};
function styTableHTML(){const H=STY_ORDER.map(k=>`<th>${FSTYLE[k]}</th>`).join("");
  return `<div class="stytbl-w"><table class="stytbl"><tr><th>自分 ↓ · 相手 →</th>${H}</tr>${STY_ORDER.map(a=>`<tr><th>${FSTYLE[a]}</th>${STY_ORDER.map(b=>{const e=a===b?0:styleEdge(a,b);return `<td class="${a===b?"same":e>0?"w":"l"}">${a===b?"–":e>0?"勝ち":"負け"}</td>`;}).join("")}</tr>`).join("")}</table></div>`;}
function styHeroLinesA(){return CANON_IDS.filter(id=>HOME_STYLE[id]&&G&&G.F[id]).map(id=>`<b>${esc(G.F[id].name)}</b><small>${styleLines(G.F[id]).map(x=>`${esc(x.name)} → ${FSTYLE[x.st]}${x.own?"（本来の型）":""}`).join(" · ")}${OWN_FX[id]?`<br>${OWN_FX[id].n}: ${OWN_FX[id].d}`:""}</small>`);}
const gp=t=>`<p>${t}</p>`,gh=t=>`<h3>${t}</h3>`,gl=a=>`<ul class="glist">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`,gtip=t=>`<p class="gtip">💡 ${t}</p>`,
  glink=(id,t)=>`<button class="btn sm glink" data-act="guide" data-v="${id}">${t} ›</button>`;
/* v1.91.611 (Man, 30 Dec: "update the guide, with pictures, and share the parts out so it is nice to use"): every chapter has a cover from the game itself, the index is a wall of covers in five groups,
   the lists that name things show the thing, and three chapters are new: the four regions, the side arenas, friends and codes */
const gpi=k=>typeof PIC==="function"?PIC(k):"",gim=f=>`<img src="${ASSET}${f}.webp" alt="" loading="lazy">`,
  grow=a=>`<ul class="guls">${a.map(([p,t,d])=>`<li><i>${p}</i><span><b>${t}</b>${d?`<small>${d}</small>`:""}</span></li>`).join("")}</ul>`,
  /* the same list as before, "<b>name</b> · what it does", with a picture in front of each */
  gpl=(P,L)=>{const R=[],Z=[];L.forEach((x,i)=>{const m=/^<b>([\s\S]*?)<\/b>\s*[·:：]?\s*([\s\S]*)$/.exec(x);if(m&&P[i])R.push([P[i],m[1],m[2]]);else Z.push(x);});return grow(R)+(Z.length?gl(Z):"");},
  /* one frame of a sheet: file, columns, rows, column, row */
  gfr=(f,c,r,x,y,cl)=>`<i class="gspr ${cl||""}" style="background-image:url(${ASSET}${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${x/(c-1)*100}% ${y/(r-1)*100}%"></i>`;
const GUIDE=[
 {id:"week",ic:"⌛",t:"ジムの一週間",h:()=>
  gp("ゲームは1週間ずつ進む。1年は<b>52週</b>。毎週やることはこれだけ")+
  gpl([icon("train",1),icon("fights",1),gpi("p_drum"),icon("people",1),icon("home",1)],["<b>1. 練習</b> · 選手ごとに練習メニューを決める","<b>2. 試合</b> · 試合のオファーを受け、相手の映像を研究し、試合プランを立てる","<b>3. ジム活動</b> · 週に1つだけ選べる。お金になるもの、選手のためになるものがある","<b>4. キャラクター</b> · 選手を遊びに誘う、話す、プレゼントを渡す","<b>5. 週を終える</b> · 練習と試合が行われ、結果とお金の出入りを確認"])+
  gh("今年の目標")+
  gl(["第1〜20週 <b>地区大会</b> · 階級の上位4人が勝ち上がる","第21〜40週 <b>郡大会</b> · 階級の上位4人が勝ち上がる","第44週 <b>県大会準決勝</b> · 第49週 <b>県チャンピオン決定戦</b>"])+
  gh("お金に注意")+
  gp("マイナスでいられるのは少しの間だけ。−฿10,000を超えて4週続くか、−฿40,000を超えるとジムは閉鎖、ゲームオーバー")+
  gtip("「週を終える」ボタンには、まだやっていないことが表示される。迷ったら、練習を設定して試合を受け、そのまま週を終えればいい")},
 {id:"train",ic:"💪",t:"練習と映像研究",h:()=>
  gp("練習メニューは選手ごとに選べる。メニューによって伸びる能力が違う")+
  grow(Object.entries(PRESETS).map(([k,P])=>[gpi(k),P.name,P.desc]))+
  gh("強度")+
  gl(["<b>軽め</b> · 効果は少なめ、疲労も少なめ","<b>普通</b> · ほどほど","<b>ハード</b> · 効果が約40%増えるが、疲労も約50%増える"])+
  gh("疲労とケガ")+
  gl(["疲れているほど練習の効果は下がる","疲労が<b>70</b>を超えるとケガの危険。2〜3週の休養が必要","休んで疲労が抜けたら、選手は自分で元のメニューに戻る","回復室、キッチン、ハーブサウナで疲労が減る"])+
  gh("能力")+
  gp("能力値の上限は<b>20</b>。上限に近いほど伸びにくい。自分のタイプに合ったメニューほど遠くまで伸びる")+
  gh("映像研究と対策練習")+
  gl(["<b>映像研究</b> · 少しお金がかかるが、相手の弱点、有利な作戦、スタイルがわかる。情報は8週間有効","<b>対策練習</b> · 映像を見るとクルーが相手の主力武器への対策メニューを教えてくれる。試合の前の週に練習すれば、試合当日その武器が当たりにくくなる","<b>試合の準備</b> · 試合の週は軽めの練習。コンディションが上がり、対策ボーナスも保てる"])+
  gh("スパー相手")+
  gl(["選手が2人以上いれば、週に1組スパーリングを組める（自動で組むか、ペアを固定）","スパーリングは効果が大きい。息が合うほど（Lv.1〜3）効果が上がるが、疲労は少し増える","ケガ中やジムにいない選手はスパーリングできない","同じタイプで息が Lv.3 まで合ったペアは、2人とも<b>合体技</b>を覚える"])+
  gtip("試合の前の週に対策練習、試合の週に試合の準備をすれば、両方のボーナスがもらえる")},
 {id:"fight",ic:"⚔",t:"リングの上で",h:()=>
  gh("試合の前に")+
  gl([`<b>試合プラン</b> · ${Object.values(PLANS).map(P=>`${P.name} (${P.desc})`).join(" · ")}`,"<b>狙い</b> · 頭は強力だが当てにくい · ボディは相手のスタミナを削る · ローキックは相手を遅くする","映像研究をすると、クルーのおすすめプランに★がつく。迷ったらそれを選べばいい"])+
  gh("ラウンド中")+
  gl(["<b>スキル</b>は1ラウンドに1つ使える。使った技は1ラウンド休み","スキルは<b>金色ゲージ</b>のスタミナを使う。上位の技ほど多く使う。足りないと押せない","大ダメージを受けたりポイントで負けていると、<b>闘魂モード</b>に入ることがある。しばらくカウンターが強くなり、クリティカルが出やすくなる。1試合に1回"])+
  gh("インターバル")+
  gl([`<b>セコンドの指示</b> · ${Object.values(CORNER).map(C=>C.name).join(" · ")}`,"<b>コーナーマッサージ</b>（ミニゲーム）· 全部正解でスタミナ +20、3つ中2つで +10"])+
  gh("武器ごとの特徴")+
  gpl([gfr("ploy_special",4,2,0,1),gfr("mali_special",4,2,1,1),gfr("rin_special",4,2,3,0),gfr("kati_special",4,2,2,1),gfr("fah_special",4,2,1,1)],["<b>パンチ</b> · 連打。続けて当たるほど精度とポイントが上がる（<i>コンビネーション xN</i> と表示）。外してカウンターをもらうと連打は途切れる","<b>キック</b> · ポイントが大きく、相手のスタミナを削る。ハイキックはKOもあるが、スネでブロックされることも","<b>ヒザ</b> · 首相撲で最強。相手のスタミナを大きく削る。ボディへのクリティカルで相手は<i>息切れ</i>","<b>ヒジ</b> · クリティカルが最も多く最も重い。カットで医師のストップもあるが、射程は短い","<b>カウンター</b> · 相手が攻撃を外したときに返す。カウンターの能力が高いほどクリティカルが出やすい（<i>Critical!</i> と表示）。一番得意な武器で返し、クリティカルのカウンターは相手を倒せる"])+
  gh("勝ち負けの決まり方")+
  gp("KOかTKO（何度もダウン、または医師のストップ）。最終ラウンドまでいけば判定")+
  gp("試合プランと試合スタイルは別のもの")+glink("style","試合スタイルについて読む")},
 {id:"style",ic:"🥊",t:"試合スタイル · 相性",h:()=>
  gp("どの選手も5つのうち1つの<b>試合スタイル</b>を持つ。それぞれ<b>2つに勝ち、2つに負ける</b>")+
  styTableHTML()+
  gp(`<b>覚え方</b> · ${STY_ORDER.map(k=>FSTYLE[k]).join(" → ")} → ${FSTYLE.power}`)+gp("それぞれ右隣の2つに勝つ")+
  gh("有利だと何がいい？")+
  gp("有利な側は精度と回避が少し上がり、組み合わせに応じて<b>リング上で実際に何かが起きる</b>。試合中に<i>相性負け！</i>と出て何が起きたか教えてくれる")+
  gl(["<b>カウンター待ち</b>はハードパンチ/フットワークに勝つ · 相手が外すたびにカウンターをもらいやすくなる","<b>プレッシャー</b>はカウンター待ちに勝つ · ロープに詰めてほとんど返させず、普段より重く当たる","<b>接近戦</b>はカウンター待ち/ハードパンチに勝つ · 首相撲に入りやすく、組んだ中では返しにくく、大振りが振り切れない","<b>フットワーク</b>は接近戦/プレッシャーに勝つ · 前蹴りで距離を取り、相手は組みにくい。組みの外ではヒジ・ヒザが届かず、追う側がスタミナを失う","<b>ハードパンチ</b>はプレッシャー/フットワークに勝つ · 前に出てくる相手ほど重く当たり、一発でKOもある"])+
  gp("実力が同じくらいなら、有利な側が10試合中6〜8試合勝つ")+
  gh("相手のスタイルを知るには")+
  gp("まず相手の<b>映像を研究</b>すると、試合情報に <i class=\"stye up\">有利</i> <i class=\"stye dn\">不利</i> <i class=\"stye eq\">互角</i> の札が出る。不利なら、ジムの誰がその相手に有利かも教えてくれる")+
  gh("スタイルは変えられる？")+
  gp("できる。メインの選手は全員<b>5つの型すべて</b>に育てられる。スキル画面の<b>スタイル</b>ボタンで選び、その系統にポイントを十分入れよう")+
  gp("それぞれに<b>本来の型</b>が一つある。その型で戦うと秘めた力が強まり、彼女だけの戦い方が出る")+
  gl([...styHeroLinesA(),"ほかの選手は一番得意な武器でスタイルが決まる"])+
  `<details class="gmore"><summary>${"なぜ相性負けなのか見る"}</summary><div class="stywhy">${STY_ORDER.map(k=>{const W=STY_WHY[k];return `<div class="px"><b>${FSTYLE[k]}</b>${Object.keys(W.w).map(o=>`<small class="w">${"勝てる相手"} ${FSTYLE[o]} · ${W.w[o]}</small>`).join("")}${Object.keys(W.l).map(o=>`<small class="l">${"負ける相手"} ${FSTYLE[o]} · ${W.l[o]}</small>`).join("")}</div>`;}).join("")}</div></details>`+
  gh("混同しないで")+
  gl(["名前の下の<b>流派</b>（パンチ型、キック型など）· 得意な武器を表すだけ","<b>対策練習</b> · 相手の主力武器への対策。スタイルと組み合わせて使える","<b>試合プラン</b> · 試合前に選ぶ。スタイルは変わらない"])},
 {id:"skill",ic:"📜",t:"スキルと流派",h:()=>
  gl(["レベルが上がると<b>スキルポイント</b>がもらえる（メイン選手は1レベルにつき3ポイント）","メイン選手はそれぞれ、自分の古式ムエタイ流派から<b>3系統</b>のスキルツリーを持つ","前の技を上げるか、能力値が基準に届かないと取れない技もある"])+
  gh("アクティブスキルとパッシブスキル")+
  gl(["<b>アクティブスキル</b> · リングに<b>3つ</b>持っていき、ラウンド中に使う","<b>パッシブスキル</b> · 押さなくてもずっと効いている"])+
  gh("潜在能力")+
  gl(["メイン選手は潜在能力を2つ持ち、スキル画面で切り替えられる","Lv.1〜10まで上げられ、1レベル5ポイント · Lv.3で本来の強さ、その先はもう少し強くなる"])+
  gl(["ジムに入った地方王者も自分の潜在能力を2つ持つ。どれも長所と短所がある"])+
  gh("その他")+
  gl(["<b>アリシア</b>は4〜6週ごとにバンドのライブがあり、2週前に知らせてくれる。その週は彼女の試合を受けられず、練習も少なくなるが、ジムに分け前が入る","一番多く上げた系統が<b>試合スタイル</b>を決める","<b>スキルのリセット</b> · 初回は無料、以降は ฿10,000 / ฿20,000 / ฿30,000","<b>専用の必殺技</b> · 親密度♥Lv.7で解放"])+glink("style","試合スタイルについて読む")},
 {id:"career",ic:"🏆",t:"選手の道",h:()=>
  gh("ランキング表")+
  gl(["選手は<b>A級とB級</b>に分かれ、それぞれにランキング表がある","勝てば3点（はるかに格下に勝つと2点）· 格上に勝つと +1 のボーナス · 引き分けは1点","お祭りの試合、特別試合、ランキング外の試合はお金と経験値になるが、点数には入らない"])+
  gh("選手ランク")+
  gp(`${TIERS.map(t=>`${t.ic} ${t.n}`).join(" → ")}`)+gp("試合結果で上下する。格上に勝つと早く上がる")+
  gh("絶好調の二つ名")+
  gp("<b>5連勝</b>すると専用の二つ名がつき、少し強くなる。負けか引き分けで消える")+
  gtip("ときには格上との試合も受けよう。点数、名声、経験値がより多くもらえる")},
 {id:"camp",ic:"🏠",t:"ジムとお金",h:()=>
  gh("収入")+
  gl(["練習生の月謝。ジムの名声が高いほど練習生が集まる","試合のファイトマネーと勝利ボーナス","一部のジム活動とスポンサー"])+
  gh("支出")+
  gl(["毎週の選手とトレーナーの給料","ジムの維持費。設備を増やすほど高くなる","映像研究の費用、ペットのエサ代"])+
  gh("名声")+
  gp("勝利、大きな試合、宣伝活動で上がる。名声が高いと練習生が増え、いい試合のオファーが来る")+
  gl(["<b>ジムの段階</b> · 0 地区の小さなジム · 20 郡で有名 · 40 県で有名 · 60 県の優秀ジム · 80 北部じゅうで有名 · 110 四地方に名が知れる · 140 国内トップクラス","60の段階から先は、物語がそこまで進まないと名声が伸びない","段階ごとに実際の特典がある。ファイトマネーが上がる、専属スポンサーがつく、など · 上の名声の数字を押すと見られる","勝てない時期が続くと名声は少しずつ下がる。ただし60以上になれば、一度届いた段階より下には落ちない"])+
  gh("チャイじいちゃんの借金")+
  gl(["4週ごとに ฿5,000 が自動で引かれる。<b>利息なし</b>。払い続ければ2年目ごろに完済","一括で返してもいい（ジム管理画面）。名声 +2 と特別シーンがあるが、お金の節約にはならない","1年目はお金がきつい。先に練習と設備にお金を回して、余裕ができてから返そう"])+
  gh("ジムの設備")+
  gpl([gim("camp/fu_gym_1"),gim("camp/fu_recovery_1"),gim("camp/fu_classroom_1"),gim("camp/fu_video_1")],["<b>練習器具</b> · 練習の効果が上がる","<b>回復室、キッチン</b> · 疲労が早く抜け、ケガが減る","<b>講習スペース、宣伝看板</b> · 練習生が増える","<b>映像室</b> · 映像研究が半額","週や名声が基準に届くと建てられるものもある"])+
  gh("ジムの小さな出来事")+
  gl(["週によってはイベントカードが出る（雨漏り、近所の人が果物をくれた、など）。2択のものもある","新しいゲームでは、最初の数週でジムの設備が1つずつ開いていく。そのたびにクルー・デーンが教えに来る。開いたばかりのボタンには<i>NEW</i>の札"])+
  gtip("先に練習生を増やす設備を建てれば毎週お金が入る。練習を助ける設備はそのあとで")},
 {id:"heart",ic:"💖",t:"人間関係",h:()=>
  gl(["<b>親密度♥</b> · 遊びに誘う、話す、プレゼント、その子のカードを強化すると上がる","親密度が上がると特別シーンが解放される。♥Lv.7で<b>専用の必殺技</b>が解放され、闘魂モードにも入りやすくなる","<b>信頼</b> · 高いほどセコンドの指示が効く。60に届くと、負けても士気が下がりにくい","信頼はタンブン、ワイクルー、無理な練習をさせないこと、ジムが借金を抱えないことで上がる","<b>士気</b> · 高いほどパンチが正確。勝てば上がり、負ければ下がる"])+
  gtip("十分に親しくなると自然に始まる話もある。みんなと時間を過ごしてみよう")+glink("friend","友情について読む")+glink("love","恋愛について読む")},
 /* v1.91.475 (Man): the friendship route is a route of its own, decided by the player's answers — not a switch */
 {id:"friend",ic:"🤝",t:"友情 · 親友",h:()=>
  gp("一人ひとりとの関係が、必ず恋愛で終わるとは限らない。どんな形になるかは、あなたの答え次第")+
  gh("答えが関係を決める")+
  gl(["大事な場面では答えを選ぶ。彼女をドキッとさせる答えもあれば、あたたかい友達としての答えもある","彼女はあなたの答えを全部覚えている。どんな答えが多いかで、関係は少しずつその方向へ進む","一人ずつ選べる。ある子とは恋人に、別の子とは親友になってもいい"])+
  gh("分かれ道（親密度75＋信頼40）")+
  gl(["友情の方向に進むと、彼女は告白の代わりに<b>ともに歩む約束</b>をしに来る","恋愛の方向に進むと彼女は告白してくる。そこで<b>親友として大切</b>と答えることもできる","約束の場面でも、友達以上の気持ちがあると伝えられる"])+
  gh("親友になると")+
  gl(["親友だけの親密度の段階がある。<b>心の友</b>から<b>リングの相棒</b>まで","約束のときに信頼 +5 と士気 +10。ハートと必殺技はこれまで通り解放できる","<b>コーナーの相棒</b> · 親友が試合に出ると、インターバルの回復 +3、負けても経験値 +25%（恋愛ルートは別の特典）","<b>シリチャイ・ファミリー</b> · ジムに親友が3人そろうと、ジム全員の負けによる士気の低下が15%減る","彼女はもう告白してこない。気が変わったら、キャラクタータブから自分の気持ちを伝えに行ける"])+
  gtip("間違った道はない。感じたとおりに答えればいい")+glink("love","恋愛について読む")},
 {id:"love",ic:"💌",t:"恋愛 · 一途・二股・ハーレム",h:()=>
  gp("ここではルールと結果だけ。それぞれの道の物語は自分で見つけてね")+
  gh("付き合うまで")+
  gl(["親しくなって信頼も十分になると、彼女から告白してくる","受け入れて付き合うことも、断って仲のいい友達のままでいることも、親友の約束をすることもできる"])+
  gh("選べる3つの道")+
  gl(["<b>一途</b> · 一人とだけ付き合う。彼女との物語がいちばん深く、試合に出ると士気が上がる","<b>二股</b> · 何人かと同時に付き合う。新しい子は口説きにくくなり、彼女たちの間でゴタゴタが起き、一途の士気ボーナスはない","<b>ハーレム</b> · まず全員が互いを受け入れて、初めてチームとして一緒にいられる。とても時間がかかる。チーム全体の物語があるが、二人きりの話の一部はなくなる"])+
  gh("別れる")+
  gp("チャットで別れを切り出せる。彼女は傷ついてしばらくジムを離れ、その間は練習できない。のちに仲が良いままなら、また付き合えるかもしれない")+
  gtip("一途は深さ、ハーレムは広さ。チームにまとめないまま二股を続けると、どちらも得られない")},
 {id:"merit",ic:"🪷",t:"ジムの功徳とナーン・ターニー",on:()=>typeof G!=="undefined"&&!!(G&&G.gh&&G.gh.on),h:()=>
  gl(["<b>ジムの功徳</b> 0〜100 · ジム活動リストの上で確認できる","50未満だと毎週1ずつ減る · 50以上なら減らない","25未満だとナーン・ターニーがよく出て、怖さも増す"])+
  gh("タンブン（ジム活動）")+
  gl(["<b>朝の托鉢</b> ฿300 · 毎週 +6","<b>ワイクルー</b> +10（守り神の祠が必要）","<b>ジムでお坊さんに食事を</b> ฿8,000 · +16 · <b>トートパーパー</b> ฿4,000 · +12（6週あける）","<b>カティン祭</b> 出安居のあと +30 · <b>少年出家</b> 4月 +24（年1回）"])+
  gh("夢の中の幽霊")+
  gl(["選手1人が夢の中で幽霊と戦う。負けると1週間熱を出す","<b>悪霊祓い</b>を ฿6,000 で雇えば、儀式が効けばしばらく幽霊は静かになる（保証なし）"])+
  gh("ナーン・ターニーの祠")+
  gl(["2年目、出安居のあとにジムの功徳が50あれば、住職さんが助言に来る","クルー・デーンが祠の場所を探す → プレーからチーク材を取り寄せ ฿15,000 → ナーン・ターニーが夢で試す（2問正解）→ 祠を建てる ฿60,000","建てると幽霊は出なくなり、選手の疲労が毎週早く抜ける · 宝くじのヒント · <b>お供え</b> ฿300 でタンブン +4","ジムの功徳が25未満のまま3週続くと、ナーン・ターニーがすねてまた出てくる"])+
  gtip("空いている週は毎回托鉢をすれば、タンブンはゆっくり上がっていく")},
 {id:"card",ic:"🃏",t:"ガード",h:()=>
  gl(["カードは物語、親密度、<b>ガチャ</b>で手に入る","カードのランク N · R · SR · SSR（SSRがいちばんレア）","カードの物語を読み終えるとカードの絵が解放される · SSRには秘密の絵がある"])+
  gh("ガチャ")+
  gl(["1回 <b>30 ✦</b>（星のかけら）","SSR 3% · SR 22% · R 25%","30回引いてもSSRが出なければ、新しいSSRが確定"])+
  gh("ダブったカード")+
  gl(["<b>カード強化</b> · 最大Lv.3。物語が増え、カードの持ち主との親密度が少し上がる","<b>星のかけらに分解</b> · N 5 ✦ · R 10 ✦ · SR 25 ✦ · SSR 60 ✦"])+
  gtip("星のかけらは一部のジム活動でももらえる。ためておけば何度でも引ける")},
 {id:"scard",ic:"🎴",t:"サポートカード",on:()=>typeof scOn==="function"&&scOn(),h:()=>
  gl(["選手1人につき最大5枚までカードを装備できる。選手画面の<b>カード</b>タブから","枠は選手のレベルとお金で解放 · 装備には手数料、外すのは無料","本人のカードは効果 ×1.5"])+
  gh("効果")+
  gl(["<b>練習サポート</b> · カードのテーマの能力が早く伸びる。何枚でも重ねられる（最大 +20%）","<b>試合中の効果</b> · クリティカル、回避、カウンター、闘志、回復、インターバル指示 · 同じ種類は重ならず、一番強い1枚が効く"])+
  gtip("本人のカードで練習をサポートし、まだない種類の効果を足そう。<b>クルーにおまかせ</b>ボタンはそう選んでくれる")},
 {id:"region",ic:"🏆",t:"四地方",on:()=>typeof REGION_LIVE!=="undefined"&&REGION_LIVE,h:()=>
  gp("Arc 1〜3を終えてしばらくすると招待状が届き、車で全国へ試合に出かけられます")+
  grow([[gpi("p_medal"),"1. 県のベルトを4本集める","遠征して県王者に勝つ。1県につき1本"],[gpi("v_glove"),"2. 地方タイトルに挑戦","4本そろえば3戦勝負。2勝でトロフィー"],[gpi("qz_crown"),"3. カップ4つで四地方の王者","どの地方から始めてもいい"]])+
  gtip("負けても再挑戦できます。大会は3年続くので、あせらなくて大丈夫")},
 {id:"side",ic:"⚔",t:"特別リング",on:()=>typeof upgOn==="function"&&upgOn(),h:()=>
  gp("通常の日程とは別の試合で、週を使いません。ジムの準備ができると一つずつ開き、そのときに先生が教えてくれます")+
  grow([[gpi("sp_mark"),"シャドウバトル","他のプレイヤーのジムの影に挑戦、1日5回。勝つと戦印がもらえ、景品と交換できます"],[gfr("krahang_sheet",4,6,0,1),"タッグチーム・ボスレイド","4人で1体のボスに挑戦。12ラウンド以内に倒そう。週3回まで"],[gpi("star"),"マスターリーグ","2年目から毎年26〜29週。全12ステージ、星を集めて宝箱と交換"]])},
 {id:"share",ic:"💌",t:"友だち・コード・ジム自慢",h:()=>
  grow([[typeof invEnvPic==="function"?invEnvPic(1):"","友だち招待","招待状は3通、コードは1通に1つ。友だちが始めると、二人ともエフェクト付き衣装がもらえます"],[gpi("sp_ticket"),"コード入力","設定 ▸ コードとイベント。友だちのコードもDiscordのコードも使えます"],[gpi("cam"),"ジム自慢","ジムをカードにして、保存したり友だちに送ったり"]])+
  (typeof G!=="undefined"&&G&&!G.casual&&!G.trial&&!G.demo?`<button class="btn primary ginv" data-act="invopen" data-v="guide">${"招待状を開く ▸"}</button>`:"")},
 {id:"gloss",ic:"📘",t:"用語集",h:()=>`<dl class="gdl">${GLOSS.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`}
];
const guideCh=id=>GUIDE.find(c=>c.id===id&&(!c.on||c.on()));
/* v1.91.520 (Man: "open the guide with an overview: what the goal is, what the player should do — use visuals"): one picture, the year's road, the week's four steps, three things to watch */
function guideOverHTML(){if(typeof G!=="undefined"&&G&&G.casual)return "";
  const road=[[20,"ベスト4に入る","地区大会"],[40,"ベスト4に入る","郡大会"],[44,"準決勝に勝つ","県"],[49,"王座決定戦","県"]];
  const step=[["train","練習","強くなる"],["fights","試合","お金と名声を得る"],["people","人物","一緒に過ごす"],["home","週を終える","そしてまた次の週へ"]];
  return `<section class="gov"><div class="gov-pic" style="background-image:linear-gradient(180deg,rgba(18,13,31,0) 30%,rgba(18,13,31,.92)),url(${ASSET}bg_camp_day.webp)"><div class="gov-f">${["kati","mali","rin","ploy","fah"].map(id=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}</div><b>おじいちゃんの古いムエタイジムを、もう一度有名に</b><small>それぞれの夢を持つ女の子たちと一緒に</small></div>
   <h3>1年間の目標</h3><ol class="gov-road">${road.map(([w,a,b],i)=>`<li class="${i===3?"last":""}"><i>${i===3?PIX_CUP:w}</i><b>${a}</b><small>${b}</small><em>第${w}週</em></li>`).join("")}</ol>
   <h3>毎週やること</h3><ol class="gov-week">${step.map(([k,t,d],i)=>`<li>${icon(k,1)}<b>${t}</b><small>${d}</small></li>`).join("")}</ol>
   <ul class="gov-tip"><li>疲れがたまるとケガしやすい。休みも大事</li><li>毎週の給料を払える現金を残しておく</li><li>負けても終わりではない。来年また挑戦できる</li></ul></section>`;}
const PIX_CUP=pxIcon(["yyyyyyyy","y.yyyy.y","y.yyyy.y",".yyyyyy.","..yyyy..","...yy...","...yy...","..yyyy.."],{y:"#ffd34a"});
/* the covers: a place from the game and who is in it. p = portraits [file, left %, width %], s = sprites [sheet, row, left %, flipped, column], c = cards, i = one picture (focus y %) */
const G_COVER={week:{b:"bg_camp_day",s:[["mali",2,4],["kati",1,34],["rin",2,64]]},career:{i:"cg_champ_kati",y:16},train:{b:"gym3",s:[["kati",3,26,0,2]],bag:1},fight:{b:"bg_local",s:[["kati",3,14,0,2],["ploy",1,52,1]]},
  style:{b:"bg_ring_suphan",s:[["fah",1,12],["rin",4,54,1,2]]},skill:{b:"bg_final",f:["kati_special",2,1]},scard:{b:"gym5",c:["sr_g_kati_sr"],s:[["kati",3,48,0,2]]},camp:{b:"bg_camp",s:[["coach_daeng",0,36]]},
  merit:{b:"bg_temple",p:[["npc_luangpho",50,64]]},heart:{b:"bg_cafe",p:[["rin_casual",50,72]]},friend:{b:"bg_river_bike",p:[["mali_casual",30,66],["fah_casual",70,66]]},love:{b:"bg_river_night",p:[["kati_casual_flustered",50,72]]},
  card:{b:"bg_dream",c:["ssr_g_mali","ssr_g_kati","ssr_g_fah"]},region:{i:"rg_four",y:30},side:{b:"bg_final",s:[["kati",3,10,0,2],["krahang",1,52,1]]},share:{b:"bg_camp_night",e:1},gloss:{b:"bg_lecture_hall",p:[["coach",50,66]]}};
function guCover(id){const C=G_COVER[id];if(!C)return "";const U=f=>`url(${ASSET}${f}.webp)`;if(C.i)return `<span class="gcv" style="background-image:${U(C.i)};background-position:50% ${C.y}%"></span>`;
  return `<span class="gcv" style="background-image:${U(C.b)}">${(C.p||[]).map(([f,x,w])=>`<img src="${ASSET}${f==="coach"?"coach.png":f+".webp"}" alt="" loading="lazy" style="width:${w}%;left:${x-w*((STANDFIT[f]||[])[2]||.5)}%">`).join("")}${C.bag?`<img class="bag" src="${ASSET}train/bag_red.webp" alt="" loading="lazy">`:""}${(C.c||[]).map((f,i,L)=>`<i class="gcard" style="background-image:${U(f)};--i:${i-(L.length-1)/2}"></i>`).join("")}${
    (C.s||[]).map(([f,r,x,fl,c])=>`<i class="gspr${fl?" fl":""}${c!=null?"":" go"}" style="left:${x}%;background-image:${U(f+"_sheet")};--c:${c||0};--r:${r}"></i>`).join("")}${C.f?`<i class="gspr" style="left:33%;background-size:400% 200%;background-image:${U(C.f[0])};background-position:${C.f[1]/3*100}% ${C.f[2]*100}%"></i>`:""}${C.e&&typeof invEnvPic==="function"?`<span class="gcve">${[0,1,2].map(invEnvPic).join("")}</span>`:""}</span>`;}
const G_GROUP=[["はじまり",["week","career"]],["練習と試合",["train","fight","style","skill","scard"]],["ジム",["camp","merit"]],["女の子たちとカード",["heart","friend","love","card"]],["もっと先へ",["region","side","share","gloss"]]];
const guList=()=>G_GROUP.flatMap(g=>g[1]).filter(guideCh);
function guideHTML(ch){const C=ch&&guideCh(ch),back=UI.modal&&UI.modal.prev,end=`<button class="btn primary" data-act="guideclose">${back?"戻る":"閉じる"}</button>`;
  if(!C)return `<h2 class="gtitle">${BOOK_PX}ゲームガイド</h2>${guideOverHTML()}${G_GROUP.map(([t,L])=>{const K=L.map(guideCh).filter(Boolean);return K.length?`<h3 class="gsub">${t}</h3><div class="gwall">${K.map(c=>`<button data-act="guide" data-v="${c.id}">${guCover(c.id)}<b>${c.t}</b></button>`).join("")}</div>`:"";}).join("")}<div class="mfoot">${end}</div>`;
  const L=guList(),i=L.indexOf(C.id),nav=(d,l)=>`<button class="btn" data-act="guide" ${L[i+d]?`data-v="${L[i+d]}"`:"disabled"} aria-label="${l}">${d<0?"‹":"›"}</button>`;
  return `<div class="gutop">${guCover(C.id)}<h2>${C.t}</h2></div><div class="gbody">${typeof GUIDE_ART!=="undefined"&&GUIDE_ART[C.id]?GUIDE_ART[C.id]():""}${C.h().split(/(?=<h3>)/).map(x=>`<section class="gsec">${x}</section>`).join("")}</div><div class="mfoot gfoot">${nav(-1,"前の項目")}<button class="btn ghost" data-act="guide">目次</button>${nav(1,"次の項目")}${end}</div>`;}
/* the style line under the fight sheet: both styles, the edge, and who in the camp has the edge when ours doesn't */
function styMatchHTML(me,op){if(!me||!op)return "";const q=`<button class="gq" data-act="guide" data-v="style" aria-label="試合スタイルとは？">?</button>`;
  /* v1.91.517: her style is public (it was already named beside her face while this line said ???); the tape shows the numbers, the weapon, the weak point and the plan */
  const a=fightStyle(me),b=fightStyle(op),e=styleEdge(a,b);
  const alt=e>0?[]:roster(G).filter(f=>f.id!==me.id&&styleEdge(fightStyle(f),b)>0).map(f=>esc(f.name));
  return `<p class="stym">スタイル <b>${FSTYLE[a]}</b> vs <b>${FSTYLE[b]}</b> ${styChip(a,b)} ${q}${alt.length?`<small class="meta">相性有利なジムの選手${esc(op.name)}: ${alt.join(" · ")}</small>`:""}</p>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  guide:d=>{const m=UI.modal,prev=m&&m.type==="guide"?m.prev:m;UI.modal={type:"guide",ch:(d&&d.v)||null,prev};render();const b=document.querySelector(".modal .gbody,.modal .gwall");if(b&&b.closest(".modal"))b.closest(".modal").scrollTop=0;},
  guideclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();}});

/* v1.91.465 (Man: "a simple drawn picture for each guide chapter, so people can see it") — plain SVG, drawn in code */
const GA_C={bg:"#1d1530",ln:"#4a3d6b",tx:"#f3ead8",dim:"#a996bb",g:"#f2b233",r:"#e8432e",b:"#5fb0ff",gr:"#5fd68a",p:"#c38bff",o:"#ff8a3d"};
const gaT=(x,y,t,c,sz,a)=>`<text x="${x}" y="${y}" fill="${c||GA_C.tx}" font-size="${sz||11}" text-anchor="${a||"middle"}" font-family="MTM Num,Pixelify Sans,IBM Plex Sans Thai,sans-serif" font-weight="700" style="paint-order:stroke" stroke="#0c0816" stroke-width="3">${t}</text>`;
/* v1.91.466 (Man: "make it look pixel"): every shape snaps to a 4px grid with hard edges — circles become stepped pixel discs,
   lines become runs of square pixels, rounded corners go square, the frame is a chunky double pixel border */
const GA_PX=4,gaSn=v=>Math.round(v/GA_PX)*GA_PX;
function gaDisc(cx,cy,r,fill,stroke){let o="";const R=Math.max(GA_PX,gaSn(r));for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0)o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${w*2}" height="${GA_PX}" fill="${fill==="none"?"transparent":fill}"/>`;}
  if(stroke&&stroke!=="none"){for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0){o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)+w-GA_PX}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/>`;}}
    o+=`<rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)-R}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)+R-GA_PX}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/>`;}return o;}
function gaLine(x1,y1,x2,y2,c,w){const sz=(w||2)>=3?GA_PX:GA_PX/2,n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/sz));let o="";for(let i=0;i<=n;i++){const x=Math.round((x1+(x2-x1)*i/n)/sz)*sz,y=Math.round((y1+(y2-y1)*i/n)/sz)*sz;o+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`;}return o;}
const gaPix=svg=>svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="([^"]*)"(?: stroke="([^"]*)")?[^>]*\/>/g,(m,x,y,r,f,st)=>gaDisc(+x,+y,+r,f,st))
  .replace(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" stroke="([^"]*)" stroke-width="([\d.]+)"\/>/g,(m,a,b,c,d,col,w)=>gaLine(+a,+b,+c,+d,col,+w))
  .replace(/ rx="[\d.]+"/g,"");
const gaWrap=(inner,h)=>`<svg class="gart" viewBox="0 0 320 ${h||120}" role="img" aria-hidden="true" shape-rendering="crispEdges" style="width:100%;max-width:480px;display:block;margin:6px auto 12px;background:${GA_C.bg};box-shadow:0 0 0 4px #0c0816,0 0 0 8px ${GA_C.ln},0 0 0 12px #0c0816;image-rendering:pixelated">${gaPix(inner)}<rect x="0" y="0" width="320" height="4" fill="${GA_C.ln}"/><rect x="0" y="${(h||120)-4}" width="320" height="4" fill="#0c0816"/></svg>`;
const gaArrow=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=6;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-.5)} ${y2-h*Math.sin(a-.5)} L${x2-h*Math.cos(a+.5)} ${y2-h*Math.sin(a+.5)}Z" fill="${c}"/>`;};
const gaFig=(x,y,c,face)=>`<circle cx="${x}" cy="${y-30}" r="7" fill="${c}"/><line x1="${x}" y1="${y-23}" x2="${x}" y2="${y-6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x-6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x+6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-18}" x2="${x+12*face}" y2="${y-22}" stroke="${c}" stroke-width="4"/><circle cx="${x+14*face}" cy="${y-22}" r="4" fill="${c}"/>`;
const GUIDE_ART={
 week:()=>{const s=["練習","試合","活動","人物","週を終える"];return gaWrap(s.map((t,i)=>{const x=34+i*63;return `${i<4?gaArrow(x+16,50,x+45,50,GA_C.dim):""}<circle cx="${x}" cy="50" r="16" fill="${i===4?GA_C.r:GA_C.ln}" stroke="${GA_C.g}" stroke-width="2"/>${gaT(x,55,i+1,GA_C.g,13)}${gaT(x,88,t,GA_C.tx,10)}`;}).join("")+gaT(160,110,"毎週これをくり返す · 1年は52週",GA_C.dim,10));},
 train:()=>gaWrap(`${gaT(20,22,"能力",GA_C.dim,10,"start")}${[8,12,15,17,18.2,18.9].map((v,i)=>`<rect x="${20+i*22}" y="${100-v*3.6}" width="16" height="${v*3.6}" fill="${GA_C.gr}"/>`).join("")}${gaT(85,114,"20に近いほど伸びにくい",GA_C.tx,9)}
  ${gaT(190,22,"疲労",GA_C.dim,10,"start")}<rect x="190" y="38" width="110" height="14" fill="${GA_C.ln}"/><rect x="190" y="38" width="62" height="14" fill="${GA_C.o}"/><line x1="267" y1="32" x2="267" y2="58" stroke="${GA_C.r}" stroke-width="2"/>${gaT(267,72,"70でケガの危険",GA_C.r,9)}${gaT(245,100,"ハード＝よく伸びるがよく疲れる",GA_C.tx,9)}`),
 style:()=>{const K=STY_ORDER,cx=160,cy=80,R=44,P=K.map((k,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+R*Math.cos(a),cy+R*Math.sin(a),a];});
  let s="";K.forEach((k,i)=>{for(const d of [1,2]){const [x1,y1]=P[i],[x2,y2]=P[(i+d)%5],L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;s+=gaArrow(x1+ux*16,y1+uy*16,x2-ux*17,y2-uy*17,d===1?GA_C.g:"#9a7a30");}});
  return gaWrap(s+K.map((k,i)=>{const [x,y,a]=P[i],lx=cx+(R+30)*Math.cos(a),ly=cy+(R+26)*Math.sin(a)+4;return `<circle cx="${x}" cy="${y}" r="13" fill="${GA_C.ln}" stroke="${GA_C.tx}" stroke-width="1.5"/>${gaT(lx,ly,FSTYLE[k],GA_C.tx,10)}`;}).join("")+gaT(8,152,"矢印＝勝てる相手",GA_C.g,9,"start"),160);},
 skill:()=>gaWrap(`<line x1="160" y1="105" x2="160" y2="70" stroke="${GA_C.dim}" stroke-width="3"/>${[[70,GA_C.r,"系統1"],[160,GA_C.g,"系統2"],[250,GA_C.b,"系統3"]].map(([x,c,t])=>`<line x1="160" y1="70" x2="${x}" y2="40" stroke="${c}" stroke-width="3"/>${[0,1,2].map(j=>`<circle cx="${x+(j-1)*18}" cy="${30-j%2*6}" r="6" fill="${c}"/>`).join("")}${gaT(x,58,t,c,10)}`).join("")}${gaT(160,110,"レベルアップ → スキルポイント → 系統の技を上げる",GA_C.tx,9)}`),
 career:()=>{const st=["地区大会","郡大会","県","四地方"];return gaWrap(st.map((t,i)=>`<rect x="${20+i*72}" y="${92-i*20}" width="72" height="${20+i*20}" fill="${[GA_C.ln,"#5a4a80","#7a5aa0",GA_C.g][i]}"/>${gaT(56+i*72,86-i*20,t,i===3?GA_C.g:GA_C.tx,11)}`).join(""),120);},
 camp:()=>gaWrap(`<rect x="125" y="40" width="70" height="50" fill="${GA_C.ln}" stroke="${GA_C.g}"/><path d="M118 42 L160 16 L202 42Z" fill="${GA_C.r}"/>${gaT(160,72,"ジム",GA_C.tx,12)}
  ${gaArrow(20,45,115,55,GA_C.gr)}${gaT(60,36,"月謝 · 試合",GA_C.gr,9)}${gaArrow(205,55,300,45,GA_C.r)}${gaT(260,36,"給料 · 維持費",GA_C.r,9)}${gaT(160,112,"収入が支出を上回ればジムは育つ",GA_C.tx,9)}`),
 heart:()=>gaWrap([1,2,3,4,5].map(i=>{const x=30+i*44;return `<path d="M${x} ${58} c-10 -12 -22 0 -11 12 l11 11 l11 -11 c11 -12 -1 -24 -11 -12z" fill="${i<=3?GA_C.r:GA_C.ln}" stroke="${GA_C.r}"/>`;}).join("")+gaT(160,104,"話す、デート、プレゼント → 親密度が上がる → 新しいシーンが開く",GA_C.tx,10)),
 love:()=>gaWrap([[60,"一途",GA_C.r],[160,"二股",GA_C.p],[260,"ハーレム",GA_C.g]].map(([x,t,c])=>`<circle cx="${x}" cy="48" r="20" fill="none" stroke="${c}" stroke-width="3"/>${gaT(x,53,"♥",c,16)}${gaT(x,92,t,GA_C.tx,11)}`).join("")),
 merit:()=>gaWrap(`<path d="M130 78 Q160 100 190 78Z" fill="${GA_C.g}"/>${[0,1,2,3,4].map(i=>`<path d="M160 74 Q${140+i*10} ${40-Math.abs(i-2)*6} 160 ${30+Math.abs(i-2)*4}" fill="none" stroke="#ff9ec7" stroke-width="3"/>`).join("")}${gaT(160,112,"タンブン → ジムの徳がたまる",GA_C.tx,10)}`),
 card:()=>gaWrap([["R",GA_C.dim,-12],["SR",GA_C.b,0],["SSR",GA_C.g,12]].map(([t,c,a],i)=>`<g transform="rotate(${a} ${110+i*50} 70)"><rect x="${88+i*50}" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${c}" stroke-width="3"/>${gaT(110+i*50,66,t,c,12)}</g>`).join("")),
 scard:()=>gaWrap(`<rect x="60" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${GA_C.g}" stroke-width="3"/>${gaArrow(115,60,180,60,GA_C.gr)}${gaT(240,52,"練習が実る",GA_C.tx,11)}${gaT(240,70,"もっと",GA_C.gr,12)}`),
 gloss:()=>gaWrap(`<rect x="110" y="22" width="100" height="76" fill="${GA_C.ln}" stroke="${GA_C.g}"/><line x1="160" y1="22" x2="160" y2="98" stroke="${GA_C.g}"/>${[0,1,2,3].map(i=>`<line x1="120" y1="${38+i*14}" x2="150" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/><line x1="170" y1="${38+i*14}" x2="200" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/>`).join("")}`)};
